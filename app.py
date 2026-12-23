"""Serve separate historical and simulated datasets. Build Pages from the same function."""
import json
import hashlib
import base64
from pathlib import Path
from shutil import copyfile

from fastapi import FastAPI, Response
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

from engine import build

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
app = FastAPI(openapi_url=None, docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=['localhost', '127.0.0.1'])


def reports():
    return {'schemaVersion': '1.0', 'synthetic': True, 'cases': build()}


def simulation_bytes():
    return json.dumps(reports(), ensure_ascii=False, indent=2).encode()


@app.get('/cases.json')
def simulations():
    return Response(content=simulation_bytes(), media_type='application/json')


@app.get('/archive.json')
def archive():
    return Response(content=archive_bytes(), media_type='application/json')


def archive_bytes():
    data = (ROOT / 'archive.json').read_bytes()
    if hashlib.sha256(data).hexdigest() != '00c49bfbc79d8a868fa700ac69c46db160dbae920b775a06f45f601f7b18d9ed':
        raise ValueError('Snapshot differs from reviewed release')
    return data


if __name__ == '__main__':
    DIST.mkdir(exist_ok=True)
    data = archive_bytes()
    (DIST / 'archive.json').write_bytes(data)
    digest = base64.b64encode(hashlib.sha256(data).digest()).decode()
    examples = simulation_bytes()
    checksum = base64.b64encode(hashlib.sha256(examples).digest()).decode()
    html = (ROOT / 'public/index.html').read_text(encoding='utf8').replace('SIM_DIGEST', checksum)
    (DIST / 'index.html').write_text(html.replace('ARCHIVE_DIGEST', digest), encoding='utf8')
    for name in ('style.css', 'mark.svg'):
        copyfile(ROOT / 'public' / name, DIST / name)
    (DIST / 'cases.json').write_bytes(examples)
    (DIST / '.nojekyll').touch()
else:
    app.mount('/', StaticFiles(directory=DIST, html=True))
