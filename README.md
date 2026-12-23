# Flight Evidence AI · DEMO-01

Two dates for the same flight number can change a delay investigation. Check tickets, recover the queue and test a legal team’s decision on two fictional claims.

[Open the separate synthetic business simulation](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [Method, limits and setup](demo/README.md) · [Credits](CREDITS.md)

[Case and video](demo/CASE.md) · [Release notes](CHANGELOG.md) · [Screenshot](demo/home-390.png) · [Português](README.pt-BR.md)

## Historical archive 2.1

[Português](README.pt-BR.md) · [Open demo](https://mbpaschoal.github.io/flight-evidence-ai/) · [Silent walkthrough](docs/demo.webm) · [Case and transcript](CASE.md) · [Credits](CREDITS.md)

## Explore the January 2024 archive

Select **Real flights**. The opening flight, TAM 3567 on January 11, reached Guarulhos 102 minutes after the scheduled arrival. Choose the fictional 60-minute hypothesis, inspect each ANAC and NOAA row, switch to UTC and download the JSON report. Filter for cancellations or reset to explore the separate simulations.

In **Human review**, choose a request and a reason, then record the review. Correct it or withdraw it. The report keeps previous entries, source rows and the original calculation. Uncommitted edits must be saved or discarded before download. Changing the claim flags the prior decision for review. Reloading or resetting erases the in-memory journal. Nothing is sent to the airline.

A filter with multiple matching departures requires an explicit choice. For example, TAM 3561 was cancelled on January 10 but operated on January 31. A cancelled flight has no measurable arrival delay. [Review and method comparison](CASE.md) · [Review screenshot](docs/review.png) · [Aggregate aircraft study](ROTATION.md)

![Historical flight and weather](docs/archive.png)

[ANAC VRA](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/voo-regular-ativo-vra/62-voo-regular-ativo-vra) and [NOAA Global Hourly](https://registry.opendata.aws/noaa-isd/) supply historical public records. The site covers 319 scheduled legs between Manaus and Guarulhos, line N. Of 337 rows, 18 lacked schedules. An independent check found all 319 expected operations and 638 weather links, with no extra links in this extract. Weather alone cannot establish a cause. No aircraft rotation or passenger history is available here. The legal team decides what to request.

## Architecture

[Python collector](collect.py) → [matching rules](history.py) → [reviewed snapshot](archive.json) → [React and TypeScript](Archive.tsx). Pages and the local [FastAPI server](app.py) serve the same frozen archive at GET /archive.json. GET /cases.json computes the two [fictional ON 412 journeys](cases.json) locally. Pages uses precomputed simulations. No live model, airline credentials, passenger documents or metered service are involved.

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

## Rebuild the evidence

With the virtual environment active, run `python collect.py` to download the three official CSVs into temporary storage and compare the result with the checked-in archive. No API key is needed. This is an explicit batch operation. Browsing the demo never triggers it. For full independent QA, save the three files in [the manifest](sources.json) under the exact keys shown there, in a directory outside this repository. Run the commands below replacing the sample path. Without FLIGHT_SOURCES one test is skipped.

A changed source must be reviewed. The collector refuses bytes that differ from the manifest. The [case study](CASE.md) explains the time and quality rules.

```sh
python collect.py --directory /path/to/csv
FLIGHT_SOURCES=/path/to/csv python -m unittest -v
```

[Security](SECURITY.md) · [Architecture](docs/security-architecture.md) · [Privacy](docs/data-privacy.md) · [Validation](docs/security-validation.md) · [Dependencies](DEPENDENCIES.md)
