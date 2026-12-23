import copy
import json
import tempfile
import unittest
from pathlib import Path

from engine import CASES_PATH, build, normalize_time


class EngineTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(CASES_PATH.read_text(encoding="utf-8"))

    def process(self):
        with tempfile.TemporaryDirectory() as folder:
            sample = Path(folder) / "cases.json"
            sample.write_text(json.dumps(self.data, ensure_ascii=False), encoding="utf-8")
            return build(sample)

    def add_observation(self, source, new_id, **updates):
        event = copy.deepcopy(next(record for record in self.data["records"] if record["source"] == source))
        event.update(source=new_id, **updates)
        self.data["sources"].append({"id": new_id, "label": ["Controle sintético", "Synthetic control"]})
        self.data["records"].append(event)
        return event

    def test_two_operating_days_have_disjoint_sources(self):
        first, second = self.process()
        self.assertEqual(first["flight"], second["flight"])
        self.assertNotEqual(first["identity"], second["identity"])
        self.assertFalse(set(first["sources"]) & set(second["sources"]))
        self.assertEqual([len(first["events"]), len(second["events"])], [6, 6])
        self.assertEqual(first["events"][1]["utc"], "2026-06-15T03:30:00Z")
        for case in (first, second):
            instants = [event["utc"] for event in case["events"]]
            self.assertEqual(instants, sorted(instants))
            for event in case["events"]:
                self.assertIn(event["source"], case["sources"])
            self.assertEqual(case["cause"], "undetermined")
            self.assertTrue(case["contradictionDetected"])

    def test_delay_connection_and_cancellation_are_independent_findings(self):
        first, second = self.process()
        self.assertEqual((first["delay"], first["connection"], first["coverage"]), (95, -25, 4))
        self.assertEqual(first["findings"]["contradiction"], ["claim-14", "sch-in-14", "actual-in-14"])
        self.assertEqual(first["findings"]["connection"], ["itinerary-14", "actual-in-14", "conn-out-14"])
        self.assertEqual(first["gaps"], ["rotation", "causation"])
        self.assertIsNone(second["delay"])
        self.assertIsNone(second["connection"])
        self.assertEqual(second["status"], "cancelled")
        self.assertEqual(second["coverage"], 5)
        self.assertEqual(second["findings"]["contradiction"], ["claim-15", "cancel-15"])
        self.assertEqual(second["gaps"], ["causation"])

    def test_wrong_route_or_operating_day_cannot_supply_observation(self):
        other_route = self.add_observation("met-mao-14", "other-route")
        other_route["flight"]["destination"] = "CGH"
        other_date = self.add_observation("met-mao-14", "other-date")
        other_date["flight"]["date"] = "2026-06-13"
        self.assertEqual(self.process(), build())

    def test_wrong_station_weather_window_and_itinerary_leg_are_excluded(self):
        self.add_observation("met-mao-14", "wrong-station", airport="BEL")
        self.add_observation("met-mao-14", "too-early", local="2026-06-14T22:29:00-04:00")
        self.add_observation("conn-out-14", "wrong-leg", leg="ON 814 / GRU → REC / 2026-06-15")
        first, _ = self.process()
        self.assertEqual(first["excluded"], [
            {"source": "wrong-station", "reason": "airport_or_zone"},
            {"source": "wrong-leg", "reason": "connection_leg"},
            {"source": "too-early", "reason": "weather_window"},
        ])
        for excluded in first["excluded"]:
            self.assertNotIn(excluded["source"], first["basis"])
            self.assertIn(excluded["source"], first["sources"])
        self.assertEqual(first["connection"], -25)

    def test_missing_or_unknown_event_source_fails_report(self):
        row = self.data["records"][0]
        del row["source"]
        with self.assertRaisesRegex(ValueError, "source"):
            self.process()
        row["source"] = "unknown"
        with self.assertRaisesRegex(ValueError, "Unknown source"):
            self.process()

    def test_duplicate_source_and_duplicate_event_fail_report(self):
        self.data["sources"].append(self.data["sources"][0])
        with self.assertRaisesRegex(ValueError, "Duplicate source"):
            self.process()
        self.data["sources"].pop()
        self.data["records"].append(self.data["records"][0])
        with self.assertRaisesRegex(ValueError, "Duplicate record"):
            self.process()

    def test_same_phase_with_different_sources_fails_as_ambiguous(self):
        self.add_observation("actual-in-14", "conflicting-actual", local="2026-06-15T05:58:00-03:00")
        with self.assertRaisesRegex(ValueError, "Ambiguous arrival_actual"):
            self.process()

    def test_schedule_origin_date_is_part_of_identity(self):
        departure = self.data["records"][1]
        departure["local"] = "2026-06-15T23:30:00-04:00"
        with self.assertRaisesRegex(ValueError, "Scheduled origin date"):
            self.process()

    def test_cancelled_rotation_describes_planning_and_has_two_sources(self):
        report = self.process()[1]
        self.assertEqual(report["status"], "cancelled")
        self.assertEqual(report["rotationEvidence"]["status"], "planned_assignment")
        self.assertEqual(report["findings"]["rotation"], ["allocation-15", "rot-15"])
        self.assertEqual(report["coverageBasis"]["rotation"], report["findings"]["rotation"])
        self.assertTrue(set(report["findings"]["rotation"]) <= set(report["sources"]))

    def test_rotation_rejects_reused_source_even_if_tagged_as_assignment(self):
        baseline = self.data
        for reused in ("claim-15", "met-mao-14"):
            with self.subTest(source=reused):
                self.data = copy.deepcopy(baseline)
                self.data["flights"][1]["rotationAssignment"]["source"] = reused
                source = next(entry for entry in self.data["sources"] if entry["id"] == reused)
                source["role"] = "planned_rotation_assignment"
                report = self.process()[1]
                self.assertFalse(report["rotation"])
                self.assertEqual(report["findings"]["rotation"], [])
                self.assertEqual(report["cause"], "undetermined")
                self.assertIn({"source": "rot-15", "reason": "rotation_nonindependent_source"}, report["excluded"])

    def test_rotation_rejects_catalog_entry_without_role(self):
        baseline = self.data
        for source_id in ("allocation-15", "rot-15"):
            with self.subTest(source=source_id):
                self.data = copy.deepcopy(baseline)
                source = next(entry for entry in self.data["sources"] if entry["id"] == source_id)
                del source["role"]
                report = self.process()[1]
                self.assertFalse(report["rotation"])
                self.assertEqual(report["findings"]["rotation"], [])
                self.assertIn("rotation", report["gaps"])

    def test_rotation_fails_closed_when_two_independent_sources_do_not_agree(self):
        mutations = {
            "missing": lambda spec, record: spec.pop("rotationAssignment"),
            "same-source": lambda spec, record: spec["rotationAssignment"].update(source=record["source"]),
            "aircraft": lambda spec, record: record.update(aircraft="DEMO-02"),
            "current-flight": lambda spec, record: spec["rotationAssignment"]["flight"].update(date="2026-06-14"),
            "prior-flight": lambda spec, record: record["previousFlight"].update(number="308"),
            "airport": lambda spec, record: self.change_prior_airport(spec, record),
            "inversion": lambda spec, record: record["previousDeparture"].update(local="2026-06-15T23:00:00-03:00"),
            "overlap": lambda spec, record: record.update(local="2026-06-15T23:10:00-04:00"),
            "late-allocation": lambda spec, record: spec["rotationAssignment"].update(local="2026-06-15T23:10:00-04:00"),
        }
        baseline = self.data
        for reason, mutate in mutations.items():
            with self.subTest(reason=reason):
                self.data = copy.deepcopy(baseline)
                spec = self.data["flights"][1]
                prior = next(entry for entry in self.data["records"] if entry["kind"] == "rotation")
                mutate(spec, prior)
                report = self.process()[1]
                self.assertFalse(report["rotation"])
                self.assertIsNone(report["rotationEvidence"])
                self.assertEqual(report["findings"]["rotation"], [])
                self.assertIn("rotation", report["gaps"])
                self.assertEqual(report["cause"], "undetermined")
                self.assertNotIn("rotation", {event["kind"] for event in report["events"]})

    @staticmethod
    def change_prior_airport(spec, record):
        spec["rotationAssignment"]["previousFlight"]["destination"] = "GRU"
        record["previousFlight"]["destination"] = "GRU"
        record["previousLeg"] = "ON 309 / BSB → GRU / 2026-06-15"

    def test_local_zone_offset_must_match_and_distinguishes_dst_fold(self):
        self.data["records"][0]["local"] = "2026-06-14T23:05:00-03:00"
        with self.assertRaisesRegex(ValueError, "IANA zone disagree"):
            self.process()
        with self.assertRaises(ValueError):
            normalize_time("2025-03-09T02:30:00-05:00", "America/New_York")
        first = normalize_time("2025-11-02T01:30:00-04:00", "America/New_York")
        second = normalize_time("2025-11-02T01:30:00-05:00", "America/New_York")
        self.assertEqual((second - first).total_seconds(), 3600)


if __name__ == "__main__":
    unittest.main()
