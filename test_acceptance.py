"""Independent acceptance oracle for the two original synthetic trips."""

import json
import unittest
from collections import Counter
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

import engine


EXPECTED_TIMELINES = {
    "14": (
        ("weather", "MAO", "2026-06-15T03:05:00+00:00"),
        ("departure_scheduled", "MAO", "2026-06-15T03:30:00+00:00"),
        ("weather", "GRU", "2026-06-15T07:00:00+00:00"),
        ("arrival_scheduled", "GRU", "2026-06-15T07:20:00+00:00"),
        ("connection_departure", "GRU", "2026-06-15T08:30:00+00:00"),
        ("arrival_actual", "GRU", "2026-06-15T08:55:00+00:00"),
    ),
    "15": (
        ("rotation", "MAO", "2026-06-16T01:50:00+00:00"),
        ("cancellation", "MAO", "2026-06-16T02:55:00+00:00"),
        ("weather", "MAO", "2026-06-16T03:05:00+00:00"),
        ("departure_scheduled", "MAO", "2026-06-16T03:30:00+00:00"),
        ("weather", "GRU", "2026-06-16T07:00:00+00:00"),
        ("arrival_scheduled", "GRU", "2026-06-16T07:20:00+00:00"),
    ),
}

EXPECTED_FINDINGS = {
    "14": {
        "connection": ["itinerary-14", "actual-in-14", "conn-out-14"],
        "contradiction": ["claim-14", "sch-in-14", "actual-in-14"],
        "delay": ["sch-in-14", "actual-in-14"],
        "rotation": [],
    },
    "15": {
        "connection": [],
        "contradiction": ["claim-15", "cancel-15"],
        "delay": [],
        "rotation": ["allocation-15", "rot-15"],
    },
}


def event_key(event):
    observed = datetime.fromisoformat(event["utc"].replace("Z", "+00:00"))
    if observed.utcoffset() is None:
        raise AssertionError("UTC timestamp must have an explicit offset")
    return event["kind"], event["airport"], observed.astimezone(timezone.utc).isoformat()


def association_counts(reports):
    expected = Counter(
        (case_id, *event)
        for case_id, events in EXPECTED_TIMELINES.items()
        for event in events
    )
    actual = Counter(
        (report["id"], *event_key(event))
        for report in reports
        for event in report["events"]
    )
    return (
        sum((actual - expected).values()),
        sum(actual.values()),
        sum((expected - actual).values()),
        sum(expected.values()),
    )


def load_corpus():
    return json.loads(Path(__file__).with_name("cases.json").read_text(encoding="utf-8"))


def build_from(corpus):
    with TemporaryDirectory() as temp_dir:
        path = Path(temp_dir) / "modified.json"
        path.write_text(json.dumps(corpus, ensure_ascii=False), encoding="utf-8")
        return engine.build(path)


class FlightAcceptance(unittest.TestCase):
    def setUp(self):
        self.reports = engine.build()

    def test_independent_association_oracle(self):
        false_positive, accepted, false_negative, expected = association_counts(self.reports)
        print(f"Associações indevidas {false_positive}/{accepted}. Esperadas ausentes {false_negative}/{expected}.")
        self.assertEqual((false_positive, accepted, false_negative, expected), (0, 12, 0, 12))
        self.assertEqual(Counter(report["id"] for report in self.reports), {"14": 1, "15": 1})
        for report in self.reports:
            with self.subTest(case=report["id"]):
                self.assertEqual(tuple(map(event_key, report["events"])), EXPECTED_TIMELINES[report["id"]])
                self.assertEqual(report["flight"], "ON 412")
                self.assertEqual(report["route"], "MAO → GRU")
                self.assertEqual(report["date"], f"2026-06-{report['id']}")
                for event in report["events"]:
                    expected_zone, offset_hours = {
                        "MAO": ("America/Manaus", -4),
                        "GRU": ("America/Sao_Paulo", -3),
                    }[event["airport"]]
                    local = datetime.fromisoformat(event["local"])
                    self.assertEqual(event["zone"], expected_zone)
                    self.assertEqual(local.utcoffset(), timedelta(hours=offset_hours))
                    self.assertEqual(local.astimezone(timezone.utc).isoformat(), event_key(event)[2])
                departure = next(event for event in report["events"] if event["kind"] == "departure_scheduled")
                local = datetime.fromisoformat(departure["local"])
                self.assertEqual(local.date().isoformat(), report["date"])
                self.assertNotEqual(local.astimezone(timezone.utc).date(), local.date())

    def test_outcomes_and_source_resolution(self):
        corpus = load_corpus()
        source_labels = {source["id"]: source["label"] for source in corpus["sources"]}
        source_by_event = {
            (row["flight"]["date"], row["kind"], row["airport"], row["local"]): row["source"]
            for row in corpus["records"]
        }
        by_day = {report["id"]: report for report in self.reports}
        self.assertEqual((by_day["14"]["delay"], by_day["14"]["connection"]), (95, -25))
        self.assertEqual(by_day["14"]["status"], "arrived")
        self.assertIs(by_day["14"]["rotation"], False)
        self.assertEqual((by_day["15"]["delay"], by_day["15"]["connection"]), (None, None))
        self.assertEqual(by_day["15"]["status"], "cancelled")
        self.assertIs(by_day["15"]["rotation"], True)
        for report in self.reports:
            with self.subTest(case=report["id"]):
                self.assertEqual(report["cause"], "undetermined")
                self.assertEqual(report["coverage"], 4 if report["id"] == "14" else 5)
                self.assertEqual(len(report["claim"]), 2)
                self.assertEqual(len(report["contradiction"]), 2)
                self.assertTrue(all(report["contradiction"]))
                self.assertIs(report["contradictionDetected"], True)
                self.assertTrue(report["basis"])
                self.assertIn(report["claimSource"], report["sources"])
                self.assertEqual(report["claimSource"], f"claim-{report['id']}")
                self.assertEqual(report["findings"], EXPECTED_FINDINGS[report["id"]])
                for supporting_sources in report["findings"].values():
                    self.assertTrue(set(supporting_sources).issubset(report["basis"]))
                self.assertCountEqual(
                    report["coverageBasis"]["rotation"],
                    ["allocation-15", "rot-15"] if report["rotation"] else [],
                )
                self.assertEqual("rotation" in report["gaps"], not report["rotation"])
                self.assertIn("causation", report["gaps"])
                for event in report["events"]:
                    key = report["date"], event["kind"], event["airport"], event["local"]
                    self.assertEqual(event["source"], source_by_event[key])
                for source_id in (*report["basis"], *(event["source"] for event in report["events"])):
                    self.assertIn(source_id, report["sources"])
                    self.assertEqual(len(report["sources"][source_id]), 2)
                    self.assertTrue(all(report["sources"][source_id]))
                    self.assertEqual(report["sources"][source_id], source_labels[source_id])
        encoded = json.dumps(self.reports, ensure_ascii=False).encode("utf-8")
        self.assertIn("MAO → GRU".encode("utf-8"), encoded)
        self.assertEqual(json.loads(encoded), self.reports)

    def test_association_metric_counts_pair_shift_and_duplicates(self):
        first, second = sorted(self.reports, key=lambda report: report["id"])
        extra = first["events"][0]
        shifted = {**second, "events": [*second["events"], extra, extra]}
        incomplete = {**first, "events": first["events"][1:]}
        self.assertEqual(association_counts([incomplete, shifted]), (2, 13, 1, 12))

    def test_same_number_wrong_identity_contains_no_accepted_link(self):
        for field, value in (("carrier", "XX"), ("date", "2026-06-13"), ("destination", "GIG")):
            with self.subTest(field=field):
                corpus = load_corpus()
                distractor = deepcopy(next(row for row in corpus["records"] if row["kind"] == "weather"))
                distractor["flight"][field] = value
                corpus["records"].append(distractor)
                self.assertEqual(association_counts(build_from(corpus)), (0, 12, 0, 12))

    def test_weather_wrong_station_or_outside_window_contains_no_accepted_link(self):
        variants = (
            ("airport", "GIG", "airport_or_zone"),
            ("local", "2026-06-15T01:00:00-03:00", "weather_window"),
        )
        for field, value, expected_reason in variants:
            with self.subTest(field=field):
                corpus = load_corpus()
                distractor = deepcopy(next(
                    row for row in corpus["records"]
                    if row["kind"] == "weather" and row["airport"] == "GRU"
                    and row["flight"]["date"] == "2026-06-14"
                ))
                distractor[field] = value
                source = {"id": "qa-weather", "label": ["Observação sintética de QA", "Synthetic QA observation"]}
                distractor["source"] = source["id"]
                corpus["records"].append(distractor)
                corpus["sources"].append(source)
                reports = build_from(corpus)
                self.assertEqual(association_counts(reports), (0, 12, 0, 12))
                report = next(report for report in reports if report["id"] == "14")
                self.assertIn({"source": source["id"], "reason": expected_reason}, report["excluded"])
                self.assertEqual(report["sources"].get(source["id"]), source["label"])
                self.assertNotIn(source["id"], report["basis"])

    def test_unrelated_connection_leg_contains_no_accepted_link(self):
        corpus = load_corpus()
        distractor = deepcopy(next(row for row in corpus["records"] if row["kind"] == "connection_departure"))
        distractor["leg"] = "unrelated-test-leg"
        corpus["records"].append(distractor)
        self.assertEqual(association_counts(build_from(corpus)), (0, 12, 0, 12))

    def test_unresolved_source_and_duplicate_catalog_id_fail_closed(self):
        with self.subTest("unresolved source"):
            corpus = load_corpus()
            corpus["records"][0]["source"] = "qa-missing-source"
            with self.assertRaises(ValueError):
                build_from(corpus)
        with self.subTest("duplicate source ID"):
            corpus = load_corpus()
            corpus["sources"].append(deepcopy(corpus["sources"][0]))
            with self.assertRaises(ValueError):
                build_from(corpus)

    def test_offset_incompatible_with_origin_zone_fails_closed(self):
        corpus = load_corpus()
        departure = next(row for row in corpus["records"] if row["kind"] == "departure_scheduled")
        departure["local"] = datetime.fromisoformat(departure["local"]).replace(tzinfo=timezone.utc).isoformat()
        with self.assertRaises(ValueError):
            build_from(corpus)


if __name__ == "__main__":
    unittest.main()
