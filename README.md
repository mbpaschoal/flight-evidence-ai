# Flight Evidence AI

[Português](README.pt-BR.md) · [Open demo](https://mbpaschoal.github.io/flight-evidence-ai/) · [Silent walkthrough](docs/demo.webm) · [Case and transcript](CASE.md) · [Credits](CREDITS.md)

A legal team receives a claim about flight ON 412. The same number appears twice. Which records belong to the disputed trip?

Choose June 14 in Manaus. Expand a source, switch to UTC and compare scheduled and actual gate arrival. The connection left 25 minutes before arrival. Download the JSON and check the missing rotation record. Choose June 15 to see a cancellation. Reset returns to the first example. The legal team decides what evidence to request.

![Two fictional departures](docs/desktop.png)

## How it works

[Original synthetic inputs](cases.json) → [Python rules](engine.py) → [FastAPI or static JSON](app.py) → [React and TypeScript](main.tsx). Pages serves precomputed reports at zero cost. The local API recomputes the same pair on GET /cases.json. No live model, external flight feed, passenger information or document ingestion. Weather alone cannot explain a disruption. The report supports human review.

## Reproduce

Use Python 3.12 with system IANA time zones, Node 24 and npm 11 on macOS or Linux. Run from the repository root.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci --ignore-scripts
python -m unittest -v
npm run build
python -m uvicorn app:app --host 127.0.0.1 --port 8744 --no-access-log
```

Open [localhost](http://127.0.0.1:8744/). In a second terminal, run the following checks. To recreate the recording, run `node record.cjs` with the server running.

```sh
.venv/bin/python verify.py
npx playwright install chromium
node browser.cjs
node browser.cjs https://mbpaschoal.github.io/flight-evidence-ai/
```

[Security](SECURITY.md) · [Architecture](docs/security-architecture.md) · [Privacy](docs/data-privacy.md) · [Validation](docs/security-validation.md) · [Dependencies](DEPENDENCIES.md)
