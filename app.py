"""Serve only the fixed, synthetic corpus. Build Pages from the same function."""
import json
from pathlib import Path
from shutil import copyfile

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

from engine import build

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
app = FastAPI(openapi_url=None, docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=['localhost', '127.0.0.1'])


@app.get('/cases.json')
def reports():
    return {'schemaVersion': '1.0', 'synthetic': True, 'cases': build()}


if __name__ == '__main__':
    DIST.mkdir(exist_ok=True)
    for name in ('index.html', 'style.css', 'mark.svg'):
        copyfile(ROOT / 'public' / name, DIST / name)
    (DIST / 'cases.json').write_text(json.dumps(reports(), ensure_ascii=False, indent=2), encoding='utf8')
    (DIST / '.nojekyll').touch()
else:
    app.mount('/', StaticFiles(directory=DIST, html=True))
