"""Independent counterexamples for rotation and historical flight selection."""

import json
import unittest
from collections import Counter
from copy import deepcopy
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path

import history
from test_acceptance import build_from, load_corpus


@dataclass(frozen=True)
class Request:
    carrier: str
    number: str
    origin: str
    destination: str
    date: str
    di: str
    row: int | None
    status: str | None = None


# Real source rows checked in the VRA CSV. Requests are QA simulations.
REQUESTS = (
    Request("GLO", "1630", "SBGR", "SBEG", "2024-01-01", "0", 33720, "operated"),
    Request("TAM", "3561", "SBEG", "SBGR", "2024-01-31", "0", 84212, "operated"),
    Request("TAM", "3561", "SBEG", "SBGR", "2024-01-10", "0", 68546, "cancelled"),
    Request("GLO", "9915", "SBEG", "SBGR", "2024-01-06", "9", 37419, "operated"),
    Request("TOT", "9101", "SBGR", "SBEG", "2024-01-02", "2", 85600, "cancelled"),
    Request("TOT", "9102", "SBEG", "SBGR", "2024-01-03", "2", None),
    Request("TOT", "9102", "SBEG", "SBGR", "2024-01-02", "0", None),
    Request("GLO", "9915", "SBEG", "SBGR", "2024-01-07", "9", None),
    Request("XXX", "9000", "SBGR", "SBEG", "2024-01-01", "0", None),
)


def keys(request):
    return request.carrier, request.number, request.origin, request.destination, request.date, request.di


def baseline(flights, request):
    fields = ("carrier", "number", "origin", "destination")
    return next((flight for flight in flights if tuple(flight[field] for field in fields) == keys(request)[:4]), None)


def classify(result, request):
    if result is None:
        return "abstention"
    return "correct" if (result["row"], result["status"]) == (request.row, request.status) else "error"


class HistoricalSelectionDepth(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.flights = json.loads(Path(__file__).with_name("archive.json").read_text(encoding="utf-8"))["flights"]

    def test_compare_selection_with_new_requests(self):
        simple, full = Counter(), Counter()
        for request in REQUESTS:
            with self.subTest(request=request):
                simple[classify(baseline(self.flights, request), request)] += 1
                result = history.resolve_leg(self.flights, *keys(request))
                full[classify(result, request)] += 1
                if request.row is None:
                    self.assertIsNone(result)
                else:
                    self.assertEqual((result["row"], result["status"]), (request.row, request.status))
                if request.row == 37419:
                    self.assertEqual(result["scheduledOut"], "2024-01-06T23:05:00-04:00")
        self.assertEqual(simple, {"correct": 3, "error": 5, "abstention": 1})
        self.assertEqual(full, {"correct": 5, "abstention": 4})
        print(f"9 pedidos simulados. Primeira ocorrência {dict(simple)}. Identidade completa {dict(full)}.")

    def test_duplicate_full_identity_abstains(self):
        request = REQUESTS[0]
        result = history.resolve_leg(self.flights, *keys(request))
        self.assertIsNotNone(result)
        duplicate = {**result, "row": -1}
        self.assertIsNone(history.resolve_leg([duplicate, *self.flights], *keys(request)))


class RotationDepth(unittest.TestCase):
    def setUp(self):
        self.corpus = load_corpus()
        self.flight = next(flight for flight in self.corpus["flights"] if flight["id"] == "15")

    def assert_unsubstantiated(self, corpus):
        report = next(item for item in build_from(corpus) if item["id"] == "15")
        self.assertFalse(report["rotation"])
        self.assertIn("rotation", report["gaps"])
        self.assertEqual(report["coverageBasis"]["rotation"], [])
        self.assertEqual(report["findings"]["rotation"], [])
        self.assertIsNone(report["rotationEvidence"])
        self.assertFalse(any(event["kind"] == "rotation" for event in report["events"]))
        self.assertEqual(report["cause"], "undetermined")

    def test_positive_case_requires_two_sourced_records(self):
        report = next(item for item in build_from(self.corpus) if item["id"] == "15")
        self.assertTrue(report["rotation"])
        self.assertEqual(report["rotationEvidence"]["status"], "planned_assignment")
        self.assertCountEqual(report["findings"]["rotation"], ("allocation-15", "rot-15"))
        self.assertTrue(all(source in report["sources"] for source in report["findings"]["rotation"]))
        self.assertEqual(report["cause"], "undetermined")

    def test_prior_arrival_without_assignment_is_insufficient(self):
        self.flight.pop("rotationAssignment")
        self.assert_unsubstantiated(self.corpus)

    def test_independent_identity_mismatches_are_rejected(self):
        for scenario in ("aircraft", "previous_leg", "assigned_leg", "prior_chronology", "same_source"):
            with self.subTest(scenario=scenario):
                corpus = deepcopy(self.corpus)
                assignment = next(flight for flight in corpus["flights"] if flight["id"] == "15")["rotationAssignment"]
                arrival = next(row for row in corpus["records"] if row["kind"] == "rotation")
                if scenario == "aircraft":
                    assignment["aircraft"] = "FIC-Z99"
                elif scenario == "previous_leg":
                    assignment["previousFlight"]["number"] = "999"
                elif scenario == "assigned_leg":
                    assignment["flight"]["date"] = "2026-06-14"
                elif scenario == "same_source":
                    assignment["source"] = arrival["source"]
                else:
                    departure = datetime.fromisoformat(arrival["previousDeparture"]["local"])
                    arrival["previousDeparture"]["local"] = (departure + timedelta(days=1)).isoformat()
                self.assert_unsubstantiated(corpus)


if __name__ == "__main__":
    unittest.main()
