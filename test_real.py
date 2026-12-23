"""QA independente da amostra histórica de janeiro de 2024."""

import csv
import json
import os
import unittest
from collections import Counter
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from pathlib import Path


ROOT = Path(__file__).parent
STATIONS = {"SBEG": "82111099999", "SBGR": "83075099999"}
OFFSETS = {"SBEG": timezone(timedelta(hours=-4)), "SBGR": timezone(timedelta(hours=-3))}
BRASILIA = timezone(timedelta(hours=-3))
UTC = timezone.utc


def rows(path, delimiter=","):
    with path.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file, delimiter=delimiter)
        for row in reader:
            yield reader.line_num, row


def anac_time(value):
    return datetime.strptime(value, "%d/%m/%Y %H:%M").replace(tzinfo=BRASILIA)


def observation_value(value, position, qc_position):
    fields = value.split(",")
    if len(fields) <= qc_position or fields[qc_position] not in {"1", "5"}:
        return None
    quantity = int(fields[position])
    return None if abs(quantity) == 9999 else quantity / 10


def observations(base, airport):
    station = STATIONS[airport]
    for line, raw in rows(base / f"{station}.csv"):
        stamp = raw.get("DATE", "")
        if not stamp.startswith(("2024-01-", "2024-02-01", "2024-02-02")):
            continue
        kind = raw["REPORT_TYPE"]
        if raw["STATION"] != station or kind not in {"FM-15", "FM-16"}:
            continue
        assert len(stamp) == 19
        temp, wind = raw["TMP"], raw["WND"]
        yield {
            "airport": airport,
            "station": station,
            "utc": datetime.fromisoformat(stamp).replace(tzinfo=UTC),
            "kind": kind,
            "temp": observation_value(temp, 0, 1),
            "wind": observation_value(wind, 3, 4),
            "row": line,
            "rawTemp": temp,
            "rawWind": wind,
        }


def closest(items, scheduled):
    if not items:
        return None
    picked = min(items, key=lambda item: (abs(item["utc"] - scheduled), item["utc"], item["row"]))
    if abs(picked["utc"] - scheduled) > timedelta(hours=1):
        return None
    if sum(item["utc"] == picked["utc"] for item in items) > 1:
        return None
    return picked


def reference(base):
    weather = {airport: list(observations(base, airport)) for airport in STATIONS}
    results = []
    excluded = 0
    for line, raw in rows(base / "vra.csv", ";"):
        origin, destination = [raw[f"Sigla ICAO Aeroporto {role}"] for role in ("Origem", "Destino")]
        if raw["Código Tipo Linha"] != "N" or {origin, destination} != set(STATIONS):
            continue
        if not raw["Partida Prevista"] or not raw["Chegada Prevista"]:
            excluded += 1
            continue
        scheduled_out = anac_time(raw["Partida Prevista"]).astimezone(OFFSETS[origin])
        scheduled_in = anac_time(raw["Chegada Prevista"]).astimezone(OFFSETS[destination])
        operated = {"REALIZADO": True, "CANCELADO": False}[raw["Situação Voo"]]
        actual_out = anac_time(raw["Partida Real"]).astimezone(OFFSETS[origin]) if operated else None
        actual_in = anac_time(raw["Chegada Real"]).astimezone(OFFSETS[destination]) if operated else None
        results.append({
            "carrier": raw["Sigla ICAO Empresa Aérea"],
            "number": raw["Número Voo"],
            "di": raw["Código DI"],
            "origin": origin,
            "destination": destination,
            "date": scheduled_out.date().isoformat(),
            "row": line,
            "scheduledOut": scheduled_out,
            "scheduledIn": scheduled_in,
            "actualOut": actual_out,
            "actualIn": actual_in,
            "delay": int((actual_in - scheduled_in).total_seconds() / 60) if operated else None,
            "status": "operated" if operated else "cancelled",
            "weather": [closest(weather[origin], scheduled_out), closest(weather[destination], scheduled_in)],
        })
    return results, excluded


def stamp(value):
    if value is None:
        return None
    date = datetime.fromisoformat(value.replace("Z", "+00:00")) if isinstance(value, str) else value
    assert date.utcoffset() is not None
    return date.isoformat()


def identity(flight):
    return tuple(flight[key] for key in ("carrier", "number", "di", "origin", "destination", "date"))


def key_records(flights):
    return Counter((identity(flight), flight["row"]) for flight in flights)


def key_weather(flights):
    return Counter(
        (identity(flight), flight["row"], end, item["station"], item["row"], stamp(item["utc"]))
        for flight in flights
        for end, item in enumerate(flight["weather"])
        if item is not None
    )


def counts(actual, expected):
    return (
        sum((actual - expected).values()), sum(actual.values()),
        sum((expected - actual).values()), sum(expected.values()),
    )


class RealArchiveAcceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.archive = json.loads((ROOT / "archive.json").read_text(encoding="utf-8"))
        cls.flights = cls.archive["flights"]

    def test_published_scope_and_dates(self):
        self.assertEqual(self.archive["period"], "2024-01")
        self.assertEqual(self.archive["line"], "N")
        self.assertIs(self.archive["synthetic"], False)
        self.assertEqual(self.archive["excludedWithoutSchedule"], 18)
        self.assertEqual(self.archive["windowMinutes"], 60)
        self.assertEqual(Counter(flight["status"] for flight in self.flights), {"operated": 315, "cancelled": 4})
        self.assertEqual(len({identity(flight) for flight in self.flights}), 319)
        for flight in self.flights:
            with self.subTest(row=flight["row"]):
                self.assertEqual({flight["origin"], flight["destination"]}, set(STATIONS))
                self.assertEqual(len(flight["weather"]), 2)
                departure = datetime.fromisoformat(flight["scheduledOut"])
                self.assertEqual(departure.date().isoformat(), flight["date"])
                self.assertEqual(departure.utcoffset(), OFFSETS[flight["origin"]].utcoffset(None))
                for index, field in enumerate(("origin", "destination")):
                    actual = flight["weather"][index]
                    if actual is None:
                        continue
                    self.assertEqual(actual["station"], STATIONS[flight[field]])
                    self.assertIn(actual["kind"], {"FM-15", "FM-16"})
                    self.assertEqual(actual["temp"], observation_value(actual["rawTemp"], 0, 1))
                    self.assertEqual(actual["wind"], observation_value(actual["rawWind"], 3, 4))
                    scheduled = datetime.fromisoformat(flight["scheduledOut" if field == "origin" else "scheduledIn"])
                    self.assertLessEqual(abs(datetime.fromisoformat(stamp(actual["utc"])) - scheduled), timedelta(hours=1))
                if flight["status"] == "cancelled":
                    self.assertEqual((flight["actualOut"], flight["actualIn"], flight["delay"]), (None, None, None))

    def test_metric_detects_reassociated_identity_and_weather(self):
        mutated = deepcopy(self.flights)
        mutated[0]["date"] = "2025-01-01"
        self.assertEqual(counts(key_records(mutated), key_records(self.flights)), (1, 319, 1, 319))
        expected = key_weather(self.flights)
        mutated = deepcopy(self.flights)
        selected = next(flight for flight in mutated if flight["weather"][0] is not None)
        selected["weather"][0] = {**selected["weather"][0], "row": -1}
        accepted = sum(expected.values())
        self.assertEqual(counts(key_weather(mutated), expected), (1, accepted, 1, accepted))

    @unittest.skipUnless(os.getenv("FLIGHT_SOURCES"), "Requires independent ANAC and NOAA files in FLIGHT_SOURCES")
    def test_frozen_oracle_against_original_files(self):
        expected, excluded = reference(Path(os.environ["FLIGHT_SOURCES"]))
        self.assertEqual((len(expected), excluded), (319, 18))
        record_metrics = counts(key_records(self.flights), key_records(expected))
        weather_metrics = counts(key_weather(self.flights), key_weather(expected))
        print(f"ANAC indevidos/aceitos e ausentes/esperados: {record_metrics}. NOAA: {weather_metrics}.")
        self.assertEqual(record_metrics, (0, 319, 0, 319))
        self.assertEqual(weather_metrics, (0, 638, 0, 638))
        by_row = {flight["row"]: flight for flight in self.flights}
        for ref in expected:
            row = ref["row"]
            actual = by_row[row]
            with self.subTest(row=row):
                for field in ("scheduledOut", "actualOut", "scheduledIn", "actualIn"):
                    self.assertEqual(stamp(actual[field]), stamp(ref[field]), field)
                for field in ("status", "delay"):
                    self.assertEqual(actual[field], ref[field], field)
                for item, expected_item in zip(actual["weather"], ref["weather"]):
                    if expected_item is None:
                        self.assertIsNone(item)
                        continue
                    for field in ("station", "kind", "temp", "wind", "rawTemp", "rawWind", "row"):
                        self.assertEqual(item[field], expected_item[field], field)


if __name__ == "__main__":
    unittest.main()
