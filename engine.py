"""Build evidence reports from the original, synthetic Flight Evidence AI corpus."""

import json
import re
from collections import defaultdict
from dataclasses import asdict, dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

CASES_PATH = Path(__file__).with_name("cases.json")
WEATHER_WINDOW = timedelta(minutes=60)
ORIGIN_EVENTS = {"departure_scheduled", "cancellation", "rotation"}
DESTINATION_EVENTS = {"arrival_scheduled", "arrival_actual", "connection_departure"}
EVENT_KINDS = ORIGIN_EVENTS | DESTINATION_EVENTS | {"weather"}
LOCAL_TIME = re.compile(
    r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[+-][0-9]{2}:[0-5][0-9]"
)


@dataclass(frozen=True)
class FlightIdentity:
    carrier: str
    number: str
    origin: str
    destination: str
    date: str

    def __post_init__(self):
        if not (
            re.fullmatch(r"[A-Z0-9]{2,3}", self.carrier)
            and re.fullmatch(r"[1-9][0-9]{0,3}[A-Z]?", self.number)
            and re.fullmatch(r"[A-Z]{3}", self.origin)
            and re.fullmatch(r"[A-Z]{3}", self.destination)
            and self.origin != self.destination
            and date.fromisoformat(self.date).isoformat() == self.date
        ):
            raise ValueError("Invalid operating flight identity")


def require_text(value, field):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing or invalid {field}")
    return value


def require_labels(value):
    if not isinstance(value, list) or len(value) != 2:
        raise ValueError("Expected Portuguese and English text")
    return [require_text(label, "source or event label") for label in value]


def require_source(source_id, sources):
    source_id = require_text(source_id, "source")
    if source_id not in sources:
        raise ValueError(f"Unknown source {source_id}")
    return source_id


def zone(name):
    try:
        return ZoneInfo(require_text(name, "IANA time zone"))
    except ZoneInfoNotFoundError as error:
        raise ValueError(f"Unknown IANA time zone {name}") from error


def normalize_time(local, zone_name):
    if not isinstance(local, str) or not LOCAL_TIME.fullmatch(local) or local.endswith("-00:00"):
        raise ValueError("Expected local timestamp with an explicit offset")
    original = datetime.fromisoformat(local)
    instant = original.astimezone(timezone.utc)
    zoned = instant.astimezone(zone(zone_name))
    if (
        zoned.replace(tzinfo=None) != original.replace(tzinfo=None)
        or zoned.utcoffset() != original.utcoffset()
    ):
        raise ValueError("Local timestamp and IANA zone disagree")
    return instant


def require_event(raw, sources):
    kind = require_text(raw.get("kind"), "event kind")
    if kind not in EVENT_KINDS:
        raise ValueError(f"Unknown event kind {kind}")
    src = require_source(raw.get("source"), sources)
    airport = require_text(raw.get("airport"), "airport")
    if not re.fullmatch(r"[A-Z]{3}", airport):
        raise ValueError("Invalid event airport")
    instant = normalize_time(raw.get("local"), raw.get("zone"))
    event = {
        "kind": kind,
        "local": raw["local"],
        "utc": instant.isoformat().replace("+00:00", "Z"),
        "zone": raw["zone"],
        "airport": airport,
        "label": require_labels(raw.get("label")),
        "source": src,
    }
    if kind == "connection_departure":
        event["leg"] = require_text(raw.get("leg"), "connection leg")
    elif kind == "rotation":
        event["aircraft"] = require_text(raw.get("aircraft"), "aircraft reference")
        event["previousLeg"] = require_text(raw.get("previousLeg"), "previous flight leg")
    return event, instant


def collect_sources(entries):
    sources = {}
    for entry in entries:
        source_id = require_text(entry.get("id"), "source ID")
        if source_id in sources:
            raise ValueError(f"Duplicate source ID {source_id}")
        sources[source_id] = require_labels(entry.get("label"))
    return sources


def minutes(delta):
    value = delta.total_seconds() / 60
    return int(value) if value.is_integer() else value


def contradiction(claim, arrival, cancellation):
    kind = claim.get("kind")
    value = claim.get("value")
    if kind == "arrival_delay" and type(value) is int and value >= 0:
        claim_label = [f"A chegada ao portão atrasou {value} min.", f"Gate arrival was {value} min late."]
        if arrival is not None and arrival != value:
            return claim_label, [
                f"A alegação registra {value} min. Os horários de chegada ao portão indicam {arrival:g} min de diferença.",
                f"The claim states {value} min. The gate arrival times differ by {arrival:g} min.",
            ], True
    elif kind == "operated" and value is True:
        claim_label = ["O voo operou como previsto.", "The flight operated as scheduled."]
        if cancellation:
            return claim_label, [
                "A alegação diz que o voo operou. O registro operacional informa cancelamento.",
                "The claim states that the flight operated. The operational record shows a cancellation.",
            ], True
    else:
        raise ValueError("Unsupported claim")
    return claim_label, [
        "Nenhuma contradição demonstrada pelos registros disponíveis.",
        "The available records do not establish a contradiction.",
    ], False


def compile_flight(spec, identity, candidates, sources):
    origin_zone = require_text(spec.get("originZone"), "origin zone")
    destination_zone = require_text(spec.get("destinationZone"), "destination zone")
    zone(origin_zone)
    zone(destination_zone)
    airport_zones = {identity.origin: origin_zone, identity.destination: destination_zone}
    claim = spec["claim"]
    claim_source = require_source(claim.get("source"), sources)
    itinerary = spec["connection"]
    if itinerary is not None:
        leg = require_text(itinerary.get("leg"), "itinerary connection leg")
        itinerary_source = require_source(itinerary.get("source"), sources)

    fixed = {}
    observations = []
    excluded = []
    for event, instant in candidates:
        kind = event["kind"]
        airport = event["airport"]
        reason = ""
        if airport_zones.get(airport) != event["zone"]:
            reason = "airport_or_zone"
        elif kind in ORIGIN_EVENTS and airport != identity.origin:
            reason = "airport_or_zone"
        elif kind in DESTINATION_EVENTS and airport != identity.destination:
            reason = "airport_or_zone"
        elif kind == "connection_departure" and (itinerary is None or event["leg"] != leg):
            reason = "connection_leg"
        if reason:
            excluded.append({"source": event["source"], "reason": reason})
        elif kind == "weather":
            observations.append((event, instant))
        elif kind in fixed:
            raise ValueError(f"Ambiguous {kind} for flight {spec['id']}")
        else:
            fixed[kind] = event, instant

    try:
        planned_out, departure = fixed["departure_scheduled"]
        _, planned_arrival = fixed["arrival_scheduled"]
    except KeyError as error:
        raise ValueError(f"Missing scheduled event for flight {spec['id']}") from error
    if planned_out["local"][:10] != identity.date:
        raise ValueError(f"Scheduled origin date does not match flight identity {spec['id']}")
    if planned_arrival <= departure:
        raise ValueError(f"Scheduled arrival must follow departure for flight {spec['id']}")

    weather = defaultdict(list)
    for event, instant in observations:
        airport = event["airport"]
        anchor = departure if airport == identity.origin else planned_arrival
        if abs(instant - anchor) <= WEATHER_WINDOW:
            weather[airport].append((event, instant))
        else:
            excluded.append({"source": event["source"], "reason": "weather_window"})

    arrived = fixed.get("arrival_actual")
    cancelled = fixed.get("cancellation")
    if arrived and cancelled:
        raise ValueError(f"Arrival and cancellation coexist for flight {spec['id']}")
    rotation = fixed.get("rotation")
    observed_outcome = arrived or cancelled
    if rotation and observed_outcome and rotation[1] > observed_outcome[1]:
        excluded.append({"source": rotation[0]["source"], "reason": "rotation_after_operation"})
        del fixed["rotation"]
        rotation = None
    connecting_departure = fixed.get("connection_departure")

    delay = minutes(arrived[1] - planned_arrival) if arrived else None
    connection = minutes(connecting_departure[1] - arrived[1]) if arrived and connecting_departure else None
    claim_label, finding, disagrees = contradiction(claim, delay, cancelled)
    time_order = [*fixed.values(), *weather[identity.origin], *weather[identity.destination]]
    events = [event for event, _ in sorted(time_order, key=lambda item: (item[1], item[0]["source"]))]
    basis = list(dict.fromkeys([
        claim_source,
        *([itinerary_source] if itinerary is not None else []),
        *(event["source"] for event in events),
    ]))
    coverage_basis = {
        "claim": [claim_source],
        "operation": [observed_outcome[0]["source"]] if observed_outcome else [],
        "origin_weather": [event["source"] for event, _ in weather[identity.origin]],
        "destination_weather": [event["source"] for event, _ in weather[identity.destination]],
        "rotation": [rotation[0]["source"]] if rotation else [],
    }
    gaps = [category for category, ids in coverage_basis.items() if not ids]
    coverage = len(coverage_basis) - len(gaps)
    gaps.append("causation")
    findings = {
        "delay": [fixed["arrival_scheduled"][0]["source"], arrived[0]["source"]] if arrived else [],
        "connection": [itinerary_source, arrived[0]["source"], connecting_departure[0]["source"]] if connection is not None else [],
        "contradiction": [claim_source],
    }
    if disagrees:
        findings["contradiction"].extend(findings["delay"] if claim["kind"] == "arrival_delay" else [cancelled[0]["source"]])

    return {
        "id": spec["id"],
        "flight": f"{identity.carrier} {identity.number}",
        "route": f"{identity.origin} → {identity.destination}",
        "date": identity.date,
        "identity": asdict(identity),
        "claim": claim_label,
        "claimSource": claim_source,
        "events": events,
        "sources": {source_id: sources[source_id] for source_id in dict.fromkeys([
            *basis, *(record["source"] for record in excluded)
        ])},
        "basis": basis,
        "findings": findings,
        "delay": delay,
        "connection": connection,
        "rotation": bool(rotation),
        "coverage": coverage,
        "coverageBasis": coverage_basis,
        "gaps": gaps,
        "contradiction": finding,
        "contradictionDetected": disagrees,
        "status": "arrived" if arrived else "cancelled" if cancelled else "unknown",
        "cause": "undetermined",
        "excluded": excluded,
    }


def build(path=CASES_PATH):
    """Build the report atomically, using the complete operating-flight key."""
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    sources = collect_sources(data["sources"])
    flights = {}
    ids = set()
    for spec in data["flights"]:
        identity = FlightIdentity(**spec["identity"])
        case_id = require_text(spec.get("id"), "case ID")
        if case_id in ids or identity in flights:
            raise ValueError("Duplicate flight or case identity")
        flights[identity] = spec
        ids.add(case_id)

    candidates = defaultdict(list)
    seen = set()
    for record in data["records"]:
        identity = FlightIdentity(**record["flight"])
        event, instant = require_event(record, sources)
        signature = (identity, event["kind"], event["airport"], instant, event.get("leg"), event["source"])
        if signature in seen:
            raise ValueError(f"Duplicate record from source {event['source']}")
        seen.add(signature)
        if identity in flights:
            candidates[identity].append((event, instant))

    return [
        compile_flight(spec, identity, candidates[identity], sources)
        for identity, spec in flights.items()
    ]
