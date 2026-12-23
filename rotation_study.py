"""Offline coverage study. Only aggregate counts leave this process."""
import argparse
import csv
import hashlib
import io
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

from history import STATIONS, resolve_leg

RIMA_SHA = '34f84f8f96d3893eb7d2039115c68de3282fbb078078be53509529e8b0ecd5e5'
RIMA_BYTES = 33708604


def read_snapshot(path):
    with path.open('rb') as stream:
        buf = stream.read(RIMA_BYTES + 1)
    if len(buf) != RIMA_BYTES or hashlib.sha256(buf).hexdigest() != RIMA_SHA:
        raise ValueError('Not the reviewed January 2024 movement file')
    with io.StringIO(buf.decode('utf-8-sig')) as data:
        next(data)
        yield from csv.DictReader(data, delimiter=';', strict=True)


def movement_key(leg):
    return (leg['origin'], leg['destination'], leg['carrier'], leg['number'],
            datetime.fromisoformat(leg['scheduledOut']))


def study(flights, records):
    keys = Counter(movement_key(f) for f in flights)
    departures = defaultdict(list)
    movements = defaultdict(list)
    for record in records:
        airport = record['NR_AEROPORTO_REFERENCIA']
        if airport not in STATIONS:
            continue
        kind = record['NR_MOVIMENTO_TIPO']
        mark = record['NR_AERONAVE_MARCAS']
        local_zone = STATIONS[airport][-1]
        def stamp(column):
            return datetime.fromisoformat(record['DT_'+column]+'T'+record['HH_'+column]).replace(tzinfo=local_zone)
        block = stamp('CALCO')
        movements[airport,mark].append((block,kind))
        if kind == 'D':
            key = (airport,record['NR_VOO_OUTRO_AEROPORTO'],record['NR_AERONAVE_OPERADOR'],
                   record['NR_VOO_NUMERO'],stamp('PREVISTO'))
            departures[key].append((mark,block))
    counts = Counter()
    for leg in flights:
        if leg['status'] != 'operated':
            counts['cancelled'] += 1
            continue
        key = movement_key(leg)
        selected = resolve_leg(flights,leg['carrier'],leg['number'],leg['origin'],
                               leg['destination'],leg['date'],leg['di'])
        if selected is None or keys[key] != 1 or len(departures[key]) != 1:
            counts['no_unique_departure'] += 1
            continue
        mark, block = departures[key][0]
        # Narrow to apparent Brazilian registrations. No ownership lookup.
        if not re.fullmatch(r'P[PRSTU][A-Z]{3}', mark):
            counts['mark_not_selected'] += 1
            continue
        counts['unique_marked_departure'] += 1
        sequence = movements[leg['origin'],mark]
        prior = [t for t,_ in sequence if t < block]
        if not prior or sum(t == block for t,_ in sequence) != 1:
            continue
        previous = max(prior)
        if [kind for t,kind in sequence if t == previous] == ['P']:
            counts['preceding_local_arrival_candidate'] += 1
    return dict(counts)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('rima', type=Path)
    args = parser.parse_args()
    flights = json.loads(Path(__file__).with_name('archive.json').read_bytes())['flights']
    print(json.dumps(study(flights, read_snapshot(args.rima)), sort_keys=True))
