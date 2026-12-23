import csv
import json
import tempfile
import unittest
from pathlib import Path

from history import NOAA_COLUMNS, VRA_COLUMNS, compile_archive


class ArchiveTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.directory = Path(folder.name)
        self.flight = (
            "TAM", "0412", "0", "N", "SBEG", "SBGR",
            "15/01/2024 00:30", "15/01/2024 01:30", "15/01/2024 04:30", "15/01/2024 06:05", "REALIZADO",
        )
        self.cancelled = (
            "TAM", "0412", "0", "N", "SBEG", "SBGR",
            "16/01/2024 00:30", "", "16/01/2024 04:30", "", "CANCELADO",
        )

    def write(self, name, header, rows, delimiter=","):
        with (self.directory / name).open("w", encoding="utf-8", newline="") as handle:
            writer = csv.writer(handle, delimiter=delimiter)
            writer.writerow([*header, "UNUSED"])
            writer.writerows([*row, "narrative excluded from archive"] for row in rows)

    def vra(self, *rows):
        self.write("vra.csv", VRA_COLUMNS, rows, ";")

    def noaa(self, airport, *rows):
        if airport == "SBEG":
            station, lat, lon, name = "82111099999", "-3.038611", "-60.049721", "EDUARDO GOMES INTERNATIONAL, BR"
        else:
            station, lat, lon, name = "83075099999", "-23.432075", "-46.469511", "GUARULHOS, BR"
        self.write(f"{station}.csv", NOAA_COLUMNS, [
            (station, instant, lat, lon, name, kind, temperature, wind)
            for instant, kind, temperature, wind in rows
        ])

    def test_distinct_operating_days_iana_timezone_conversion_and_cancellation(self):
        self.vra(self.flight, self.cancelled)
        self.noaa("SBEG", ("2024-01-15T03:00:00", "FM-15", "+0260,1", "130,1,N,0031,5"))
        self.noaa("SBGR", ("2024-01-15T07:30:00", "FM-15", "+0190,1", "140,1,N,0021,1"))
        first, second = compile_archive(self.directory)
        self.assertNotEqual(first["id"], second["id"])
        self.assertEqual((first["date"], second["date"]), ("2024-01-14", "2024-01-15"))
        self.assertEqual(first["scheduledOut"], "2024-01-14T23:30:00-04:00")
        self.assertEqual(first["actualIn"], "2024-01-15T06:05:00-03:00")
        self.assertEqual(first["delay"], 95)
        self.assertEqual(first["row"], 2)
        self.assertEqual(first["weather"][0], {
            "station": "82111099999", "utc": "2024-01-15T03:00:00Z", "kind": "FM-15",
            "temp": 26.0, "wind": 3.1, "row": 2, "rawTemp": "+0260,1", "rawWind": "130,1,N,0031,5",
        })
        self.assertEqual(first["weather"][1]["station"], "83075099999")
        self.assertEqual(second["status"], "cancelled")
        self.assertIsNone(second["delay"])
        self.assertIsNone(second["actualOut"])
        self.assertIsNone(second["actualIn"])
        self.assertNotIn("narrative excluded", json.dumps(first))

    def test_tie_uses_earlier_observation_and_rejects_non_metar(self):
        self.vra(self.flight)
        self.noaa(
            "SBEG",
            ("2024-01-15T04:00:00", "FM-16", "+0260,1", "130,1,N,0031,1"),
            ("2024-01-15T03:30:00", "OTHER", "+0660,1", "130,1,N,0031,1"),
            ("2024-01-15T03:00:00", "FM-15", "+0250,5", "130,1,N,0031,1"),
        )
        self.noaa("SBGR", ("2024-01-15T06:29:59", "FM-15", "+0260,1", "130,1,N,0031,1"))
        origin, destination = compile_archive(self.directory)[0]["weather"]
        self.assertEqual(origin["utc"], "2024-01-15T03:00:00Z")
        self.assertIsNone(destination)

    def test_window_endpoint_sentinels_and_quality_flags(self):
        self.vra(self.flight)
        self.noaa("SBEG", ("2024-01-15T02:30:00", "FM-15", "+9999,1", "130,1,N,0031,2"))
        self.noaa("SBGR", ("2024-01-15T07:00:00", "FM-16", "-0020,5", "130,1,N,9999,1"))
        first, second = compile_archive(self.directory)[0]["weather"]
        self.assertIsNone(first["temp"])
        self.assertIsNone(first["wind"])
        self.assertEqual(second["temp"], -2.0)
        self.assertIsNone(second["wind"])

    def test_simultaneous_nearest_reports_are_ambiguous(self):
        self.vra(self.flight)
        self.noaa(
            "SBEG",
            ("2024-01-15T03:30:00", "FM-15", "+0260,1", "130,1,N,0031,1"),
            ("2024-01-15T03:30:00", "FM-16", "+0300,1", "130,1,N,0031,1"),
            ("2024-01-15T03:00:00", "FM-15", "+0250,1", "130,1,N,0031,1"),
        )
        self.noaa("SBGR")
        self.assertEqual(compile_archive(self.directory)[0]["weather"], [None, None])

    def test_wrong_station_coordinates_and_malformed_csv_fail(self):
        self.vra(self.flight)
        self.noaa("SBGR")
        self.write("82111099999.csv", NOAA_COLUMNS, [
            ("82111099999", "2024-01-15T03:30:00", "-3.000001", "-60.049721",
             "EDUARDO GOMES INTERNATIONAL, BR", "FM-15", "+0260,1", "130,1,N,0031,1"),
        ])
        with self.assertRaisesRegex(ValueError, "station metadata"):
            compile_archive(self.directory)
        with (self.directory / "82111099999.csv").open("w", encoding="utf-8") as handle:
            handle.write(",".join(NOAA_COLUMNS) + '\n"82111099999')
        with self.assertRaisesRegex(ValueError, "Invalid CSV"):
            compile_archive(self.directory)

    def test_duplicate_identity_fails_but_di_distinguishes(self):
        self.vra(self.flight, self.flight)
        self.noaa("SBEG")
        self.noaa("SBGR")
        with self.assertRaisesRegex(ValueError, "Ambiguous flight identity"):
            compile_archive(self.directory)
        self.vra(self.flight, (*self.flight[:2], "2", *self.flight[3:]))
        self.assertEqual({"0", "2"}, {record["di"] for record in compile_archive(self.directory)})

    def test_outside_scope_and_missing_schedules_are_excluded(self):
        without_schedule = (*self.flight[:6], "", self.flight[7], "", *self.flight[9:])
        international = (*self.flight[:3], "I", *self.flight[4:])
        late_date = (*self.flight[:6], "01/02/2024 00:30", "01/02/2024 00:30",
                     "01/02/2024 04:30", "01/02/2024 06:05", "REALIZADO")
        self.vra(without_schedule, international, late_date, self.flight)
        self.noaa("SBEG")
        self.noaa("SBGR")
        self.assertEqual(compile_archive(self.directory)[0]["row"], 5)
        self.assertEqual(len(compile_archive(self.directory)), 1)


if __name__ == "__main__":
    unittest.main()
