"""Reproduce the frozen release from three public files. No network on import."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile
from urllib.request import build_opener, HTTPRedirectHandler

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / 'sources.json'
BASE = 'https://noaa-global-hourly-pds.s3.amazonaws.com/2024/'
URLS = {
    'vra.csv': 'https://siros.anac.gov.br/siros/registros/diversos/vra/2024/VRA_2024_01.csv',
    '82111099999.csv': BASE + '82111099999.csv',
    '83075099999.csv': BASE + '83075099999.csv',
}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError('Redirect refused')


def verified(data, source):
    if len(data) != source['bytes'] or hashlib.sha256(data).hexdigest() != source['sha256']:
        raise ValueError('Source differs from the reference snapshot. Review required.')
    return data


def fetch(name, source):
    if source['url'] != URLS[name] or not 0 < source['bytes'] <= 32_000_000:
        raise ValueError('Invalid source or size')
    with build_opener(NoRedirect()).open(URLS[name], timeout=90) as response:
        if response.status != 200 or response.geturl() != URLS[name]:
            raise ValueError('Unexpected response')
        return verified(response.read(source['bytes'] + 1), source)


def snapshot(directory):
    from history import compile_archive
    manifest = json.loads(MANIFEST.read_text(encoding='utf8'))
    if set(manifest) != set(URLS):
        raise ValueError('Incomplete source set')
    with tempfile.TemporaryDirectory() as temp:
        for name, source in manifest.items():
            if source['url'] != URLS[name]:
                raise ValueError('Unknown URL')
            if directory:
                with (directory / name).open('rb') as f:
                    data = verified(f.read(source['bytes'] + 1), source)
            else:
                data = fetch(name, source)
            (Path(temp) / name).write_bytes(data)
        flights = compile_archive(Path(temp))
    if len(flights) != 319 or len({f['id'] for f in flights}) != 319:
        raise ValueError('Unexpected operating set')
    return dict(schemaVersion='2.0', synthetic=False, sources=manifest,
                period='2024-01', line='N', excludedWithoutSchedule=18,
                windowMinutes=60, flights=flights)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--directory', type=Path, help='Local copies of the three pinned inputs')
    parser.add_argument('--write', action='store_true', help='Replace snapshot after validation')
    args = parser.parse_args()
    archive = ROOT / 'archive.json'
    result = json.dumps(snapshot(args.directory), ensure_ascii=False, sort_keys=True,
                        allow_nan=False, separators=(',', ':')).encode() + b'\n'
    if args.write:
        with tempfile.NamedTemporaryFile(dir=ROOT, delete=False) as f:
            f.write(result)
        Path(f.name).replace(archive)
    elif result != archive.read_bytes():
        raise SystemExit('Archive mismatch')
    print('Verified 3 source files and 319 flights', hashlib.sha256(result).hexdigest())
