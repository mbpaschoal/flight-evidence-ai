# Credits · Créditos

Flight Evidence AI 2.0 · Maria Beatriz Paschoal, with OpenAI Codex assistance for implementation, tests and documentation. Onda 1.0 and the unchanged [six-band mark](public/mark.svg) belong to the author's portfolio. The airplane, trajectory, interface, synthetic records, code and browser recording were created for this project. No new license is granted for the author's work.

Identidade Onda aprovada por Maria Beatriz Paschoal. O Codex auxiliou na implementação, testes e documentação. Os exemplos ON 412, o traçado e a ilustração são originais deste projeto. A simulação não representa uma companhia ou ocorrência real.

## Public data · Dados públicos

[Source manifest with download URLs, byte counts, SHA-256 and terms](sources.json) · [Transformations](history.py) · [Extract](archive.json). Accessed December 23, 2026. This project is independent. No agency endorsement is implied. The agencies did not prepare this derived product.

- Agência Nacional de Aviação Civil, Brazil · [Voo Regular Ativo, January 2024 CSV](https://siros.anac.gov.br/siros/registros/diversos/vra/2024/VRA_2024_01.csv). [Official field definitions](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/voo-regular-ativo-vra/62-voo-regular-ativo-vra). Federal open data with attribution under [Decreto 8.777/2016, arts. 2 and 4, as amended](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8777.htm). Selected line N with schedules between SBEG and SBGR. Preserved operation status and row references, converted Brasilia times and calculated arrival differences.
- NOAA National Centers for Environmental Information · [Global Hourly / Integrated Surface Database](https://www.ncei.noaa.gov/products/land-based-station/integrated-surface-database), 2024 station files [Eduardo Gomes 82111099999](https://noaa-global-hourly-pds.s3.amazonaws.com/2024/82111099999.csv) and [Guarulhos 83075099999](https://noaa-global-hourly-pds.s3.amazonaws.com/2024/83075099999.csv). [NOAA Open Data Dissemination terms](https://registry.opendata.aws/noaa-isd/) permit public reuse. [Station history](https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv) and [format](https://noaaisd.blob.core.windows.net/noaa-isd/pub/data/noaa/isd-format-document.pdf) informed station and quality checks. Matched selected records, preserved TMP and WND, filtered quality flags and converted units.

O recorte histórico deriva dos três arquivos acima, consultados em 23/12/2026. O projeto converteu os horários da ANAC, calculou diferenças e vinculou temperatura e vento da NOAA por estação e horário previsto. Atribuição e condições originais acompanham o manifesto. A transformação é independente e não representa endosso das fontes.

## Distributed · Distribuição

[Full notices in the demo](https://mbpaschoal.github.io/flight-evidence-ai/licenses.txt) · [Offline copy](docs/licenses.txt) · [Build check](licenses.cjs)

- Meta Platforms, Inc. and affiliates · [React](https://www.npmjs.com/package/react/v/19.3.1) and [React DOM](https://www.npmjs.com/package/react-dom/v/19.3.1) 19.3.1, [Scheduler](https://www.npmjs.com/package/scheduler/v/0.28.0) 0.28.0. MIT. Production modules bundled and minified into app.js. No source modifications.
- Public Sans Project Authors · [Public Sans](https://github.com/uswds/public-sans) via [Fontsource Variable 5.2.7](https://www.npmjs.com/package/@fontsource-variable/public-sans/v/5.2.7). SIL OFL 1.1. The Latin upright WOFF2 is copied unchanged as public.woff2.

[Versioned inventory](DEPENDENCIES.md) · [npm lock](package-lock.json) · [Python pins](requirements.txt). Development tools and Python packages are installed separately. No browser binaries or server dependencies are shipped to visitors. FFmpeg n7.0.1, Playwright build 1011, FFmpeg contributors, [LGPL-2.1-or-later](https://ffmpeg.org/legal.html), encodes the silent WebM via Playwright. Only the original recording is included.

## Conceptual references · Referências informativas

Consulted December 23, 2026. These references informed design and methods. The historical data sources and transformations are listed separately above. Referências de consulta, sem incorporação de interfaces ou código.

- [USWDS 3.13.0, GSA](https://designsystem.digital.gov/components/process-list/) and [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) informed ordered evidence, focus and reflow.
- [IANA time zones](https://www.iana.org/time-zones), [Python Software Foundation zoneinfo](https://docs.python.org/3.12/library/zoneinfo.html) and [IETF RFC 9557](https://www.rfc-editor.org/info/rfc9557/) informed instant and zone checks. Separate fields are used.
- [NOAA Aviation Weather Center](https://aviationweather.gov/data/api/), [US BTS](https://transtats.bts.gov/ot_delay/ot_delaycause1.asp) and [IATA connection time](https://www.iata.org/en/publications/manuals/station-standard-minimum-connecting-time-mct/) informed station context and limits of inference. No commercial connection tables used.
- [W3C PROV-DM](https://www.w3.org/TR/prov-dm/) and [IETF RFC 8259](https://datatracker.ietf.org/doc/html/rfc8259) informed source IDs and JSON export.


### Implementation references · Referências de implementação

Consulted December 23, 2026 for concepts only. No code, datasets or templates taken from these repositories.

- [vcasadei, anac-data](https://github.com/vcasadei/anac-data) · source manifests and separation of data rights from code licensing.
- [Openair Project, worldmet](https://github.com/openair-project/worldmet) · station-based observation selection.
- [CKAN contributors, resource view](https://github.com/ckan/ckan/blob/master/ckan/templates/package/resource_read.html) · displaying provenance and downloadable resources.
- [tidyverse, nycflights13](https://github.com/tidyverse/nycflights13/blob/main/man/flights.Rd) · time and origin in flight-weather matching.
- [Suerdo, pontualidade-aviacao-brasileira](https://github.com/Suerdo/pontualidade-aviacao-brasileira) · compared time conventions and followed the ANAC dictionary.
