"""Compare the running loopback server with the exact Pages package."""
import json
from pathlib import Path
from http.client import HTTPConnection
from app import reports

dist = Path('dist')
assets = {'archive.json','index.html','style.css','app.js','mark.svg','public.woff2','cases.json','licenses.txt','.nojekyll'}
assert {file.name for file in dist.iterdir()} == assets
assert not any(file.is_symlink() for file in dist.iterdir())
for file in dist.iterdir():
    assert all(token not in file.read_bytes() for token in (
        b'/Users/', b'PRIVATE KEY', b'ghp_', b'github_pat_', b'00-learning', b'AGENTS.md'))
client = HTTPConnection('127.0.0.1', 8744, timeout=5)
for method,path,status,headers in [
    ('GET','/archive.json',200,{}), ('POST','/archive.json',405,{}),
    ('GET','/sources.json',404,{}), ('GET','/cases.json',200,{}), ('POST','/cases.json',405,{}),
    ('GET','/cases.json',400,{'Host':'invalid.example'}),
    ('GET','/docs',404,{}), ('GET','/engine.py',404,{})]:
    client.request(method,path,headers=headers)
    response = client.getresponse()
    assert response.status == status, (path,response.status)
    data = response.read()
    if status == 200 and path == '/archive.json':
        assert data == Path('archive.json').read_bytes() == (dist/'archive.json').read_bytes()
    elif status == 200:
        assert json.loads(data) == reports() == json.loads((dist/'cases.json').read_text())
    print(method,path,status)
client.close()
