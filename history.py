"""Compile the bounded January 2024 ANAC and NOAA public-data archive."""

import csv
import re
from bisect import bisect_left
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

BRASILIA = ZoneInfo("America/Sao_Paulo")
STATIONS = {
    "SBEG": ("82111099999", "EDUARDO GOMES INTERNATIONAL, BR", "-3.038611", "-60.049721", ZoneInfo("America/Manaus")),
    "SBGR": ("83075099999", "GUARULHOS, BR", "-23.432075", "-46.469511", BRASILIA),
}
VRA_COLUMNS = (
    "Sigla ICAO Empresa Aérea", "Número Voo", "Código DI", "Código Tipo Linha",
    "Sigla ICAO Aeroporto Origem", "Sigla ICAO Aeroporto Destino",
    "Partida Prevista", "Partida Real", "Chegada Prevista", "Chegada Real", "Situação Voo",
)
NOAA_COLUMNS = ("STATION", "DATE", "LATITUDE", "LONGITUDE", "NAME", "REPORT_TYPE", "TMP", "WND")
OBSERVATION_KINDS = {"FM-15", "FM-16"}
ACCEPTED_QUALITY = {"1", "5"}
WINDOW = timedelta(hours=1)
NOAA_EMPTY = "9999"
TIMESTAMP_LAYOUT = "%d/%m/%Y %H:%M"
UTC_LAYOUT = "%Y-%m-%dT%H:%M:%S"
TEMP_FORMAT = re.compile(r"[+-][0-9]{4},[0-9A-Z]")
WIND_FORMAT = re.compile(r"[0-9]{3},[0-9A-Z],[0-9A-Z],[0-9]{4},[0-9A-Z]")


def selected_rows(path, columns, delimiter):
    with path.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.reader(source, delimiter=delimiter, strict=True)
        names = next(reader, [])
        if len(names) != len(set(names)) or not set(columns).issubset(names):
            raise ValueError(f"Unexpected schema in {path.name}")
        positions = [names.index(name) for name in columns]
        while True:
            line = reader.line_num + 1
            try:
                row = next(reader)
            except StopIteration:
                break
            except csv.Error as error:
                raise ValueError(f"Invalid CSV at {path.name}:{line}") from error
            if not row:
                continue
            if len(row) != len(names):
                raise ValueError(f"Wrong column count at {path.name}:{line}")
            yield line, tuple(row[index] for index in positions)


def iso_input(value, layout):
    parsed = datetime.strptime(value, layout)
    if parsed.strftime(layout) != value:
        raise ValueError("Invalid timestamp format")
    return parsed


def parse_vra(value):
    return iso_input(value, TIMESTAMP_LAYOUT).replace(tzinfo=BRASILIA)


def validated_identity(carrier, number, di):
    return (
        re.fullmatch(r"[A-Z]{3}", carrier)
        and re.fullmatch(r"[A-Z0-9]{1,5}", number)
        and re.fullmatch(r"[A-Z0-9]", di)
    )


def load_flights(directory):
    flights = []
    seen = set()
    for line, fields in selected_rows(directory / "vra.csv", VRA_COLUMNS, ";"):
        carrier, number, di, service, origin, destination, std, atd, sta, ata, raw_status = fields
        if service != "N" or {origin, destination} != set(STATIONS):
            continue
        if not std and not sta:
            continue
        if not (std and sta and validated_identity(carrier, number, di)):
            raise ValueError(f"Invalid scheduled flight or identity at vra.csv:{line}")

        scheduled_out = parse_vra(std)
        scheduled_in = parse_vra(sta)
        if (scheduled_out.year, scheduled_out.month) != (2024, 1):
            continue
        if scheduled_in <= scheduled_out:
            raise ValueError(f"Invalid scheduled chronology at vra.csv:{line}")

        if raw_status == "REALIZADO" and atd and ata:
            status = "operated"
            actual_out, actual_in = parse_vra(atd), parse_vra(ata)
            if actual_in <= actual_out:
                raise ValueError(f"Invalid observed chronology at vra.csv:{line}")
        elif raw_status == "CANCELADO" and not atd and not ata:
            status = "cancelled"
            actual_out = actual_in = None
        else:
            raise ValueError(f"Inconsistent operation status at vra.csv:{line}")

        origin_zone, destination_zone = STATIONS[origin][-1], STATIONS[destination][-1]
        operational_day = scheduled_out.astimezone(origin_zone).date().isoformat()
        flight_id = "-".join((carrier, number, di, origin, destination, operational_day))
        if flight_id in seen:
            raise ValueError(f"Ambiguous flight identity at vra.csv:{line}")
        seen.add(flight_id)
        flights.append({
            "id": flight_id,
            "carrier": carrier,
            "number": number,
            "di": di,
            "origin": origin,
            "destination": destination,
            "date": operational_day,
            "status": status,
            "scheduledOut": scheduled_out.astimezone(origin_zone).isoformat(),
            "actualOut": actual_out.astimezone(origin_zone).isoformat() if actual_out else None,
            "scheduledIn": scheduled_in.astimezone(destination_zone).isoformat(),
            "actualIn": actual_in.astimezone(destination_zone).isoformat() if actual_in else None,
            "delay": (actual_in - scheduled_in) // timedelta(minutes=1) if actual_in else None,
            "row": line,
        })
    return flights


def decode_weather(raw_temp, raw_wind):
    if not TEMP_FORMAT.fullmatch(raw_temp) or not WIND_FORMAT.fullmatch(raw_wind):
        raise ValueError("Invalid NOAA temperature or wind encoding")
    temperature, temp_quality = raw_temp.split(",")
    _, _, _, speed, wind_quality = raw_wind.split(",")
    return (
        int(temperature) / 10 if temperature[1:] != NOAA_EMPTY and temp_quality in ACCEPTED_QUALITY else None,
        int(speed) / 10 if speed != NOAA_EMPTY and wind_quality in ACCEPTED_QUALITY else None,
    )


def load_weather(directory, airport, earliest, latest):
    station, name, lat, lon, _ = STATIONS[airport]
    path = directory / f"{station}.csv"
    observations = defaultdict(list)
    for line, fields in selected_rows(path, NOAA_COLUMNS, ","):
        incoming_station, utc, latitude, longitude, incoming_name, kind, raw_temp, raw_wind = fields
        if (incoming_station, incoming_name, latitude, longitude) != (station, name, lat, lon):
            raise ValueError(f"Unexpected NOAA station metadata at {path.name}:{line}")
        instant = iso_input(utc, UTC_LAYOUT).replace(tzinfo=timezone.utc)
        if kind not in OBSERVATION_KINDS or not earliest <= instant <= latest:
            continue
        temp, wind = decode_weather(raw_temp, raw_wind)
        observations[instant].append({
            "station": station,
            "utc": utc + "Z",
            "kind": kind,
            "temp": temp,
            "wind": wind,
            "row": line,
            "rawTemp": raw_temp,
            "rawWind": raw_wind,
        })
    return sorted(observations), observations


def nearest_weather(instant, timeline, observations):
    index = bisect_left(timeline, instant)
    neighbors = timeline[max(0, index - 1):index + 1]
    if not neighbors:
        return None
    winner = min(neighbors, key=lambda time: (abs(time - instant), time))
    if abs(winner - instant) > WINDOW or len(observations[winner]) != 1:
        return None
    return observations[winner][0]


def compile_archive(directory: Path):
    """Join approved fields by airport and scheduled time without inferring cause."""
    flights = load_flights(directory)
    if not flights:
        raise ValueError("No in-scope flights in the VRA file")
    anchors = [
        (
            datetime.fromisoformat(flight["scheduledOut"]).astimezone(timezone.utc),
            datetime.fromisoformat(flight["scheduledIn"]).astimezone(timezone.utc),
        )
        for flight in flights
    ]
    earliest = min(out for out, _ in anchors) - WINDOW
    latest = max(incoming for _, incoming in anchors) + WINDOW
    weather = {airport: load_weather(directory, airport, earliest, latest) for airport in STATIONS}
    for flight, (departure, arrival) in zip(flights, anchors):
        flight["weather"] = [
            nearest_weather(departure, *weather[flight["origin"]]),
            nearest_weather(arrival, *weather[flight["destination"]]),
        ]
    return sorted(flights, key=lambda flight: (flight["date"], flight["id"]))


def resolve_leg(flights, carrier, number, origin, destination, date, di):
    """Return a single exact match or abstain. Date is local to scheduled origin."""
    fields = ('carrier', 'number', 'origin', 'destination', 'date', 'di')
    key = (carrier, number, origin, destination, date, di)
    matches = [leg for leg in flights if tuple(leg[field] for field in fields) == key]
    return matches[0] if len(matches) == 1 else None
