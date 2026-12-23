"""Synthetic movements only. No individual records from the RIMA extract."""
import tempfile
import unittest
from pathlib import Path

from rotation_study import study, read_snapshot


LEG = dict(origin='SBEG', destination='SBGR', carrier='ZZZ', number='0001',
           status='operated', date='2024-01-03', di='0', scheduledOut='2024-01-03T23:30:00-04:00')


def event(kind, block, planned='23:30:00', mark='P'+'T'+'XXX'):
    return dict(NR_AEROPORTO_REFERENCIA='SBEG', NR_MOVIMENTO_TIPO=kind,
                NR_AERONAVE_MARCAS=mark, NR_AERONAVE_OPERADOR='ZZZ', NR_VOO_NUMERO='0001',
                NR_VOO_OUTRO_AEROPORTO='SBGR', DT_PREVISTO='2024-01-03', HH_PREVISTO=planned,
                DT_CALCO='2024-01-03', HH_CALCO=block)


class Coverage(unittest.TestCase):
    def test_unique_local_predecessor_only(self):
        departure = event('D','23:40:00')
        arrival = event('P','22:00:00')
        key = 'preceding_local_arrival_candidate'
        self.assertEqual(study([LEG],[arrival,departure])[key],1)
        for other in (arrival, event('D','23:00:00','22:55:00'),event('P','23:40:00'),departure):
            self.assertNotIn(key,study([LEG],[arrival,departure,other]))
        self.assertNotIn(key,study([LEG],[departure,event('P','22:00:00',mark='')]))

    def test_cancelled_and_ambiguous_di_never_count_as_rotation(self):
        movements = [event('D','23:40:00'),event('P','22:00:00')]
        self.assertEqual(study([{**LEG,'status':'cancelled'}],movements),{'cancelled':1})
        self.assertEqual(study([LEG,{**LEG,'di':'1'}],movements),{'no_unique_departure':2})

    def test_input_is_pinned(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'short.csv'
            path.write_bytes(b'partial')
            with self.assertRaises(ValueError):
                list(read_snapshot(path))
