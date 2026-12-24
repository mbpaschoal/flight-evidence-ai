# Credits · Créditos

Flight Evidence AI 2.1 · Maria Beatriz Paschoal, with OpenAI Codex assistance for implementation, tests and documentation. Onda 1.0 and the unchanged [six-band mark](public/mark.svg) belong to the author's portfolio. The airplane, trajectory, interface, synthetic records, code and browser recording were created for this project. No new license is granted for the author's work.

Identidade Onda aprovada por Maria Beatriz Paschoal. O Codex auxiliou na implementação, testes e documentação. Os exemplos ON 412, o traçado e a ilustração são originais deste projeto. A simulação não representa uma companhia ou ocorrência real.

## Public data · Dados públicos

[Source manifest with download URLs, byte counts, SHA-256 and terms](sources.json) · [Transformations](history.py) · [Extract](archive.json). Accessed December 23, 2026. This project is independent. No agency endorsement is implied. The agencies did not prepare this derived product.

- Agência Nacional de Aviação Civil, Brazil · [Voo Regular Ativo, January 2024 CSV](https://siros.anac.gov.br/siros/registros/diversos/vra/2024/VRA_2024_01.csv). [Official field definitions](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/voo-regular-ativo-vra/62-voo-regular-ativo-vra). Federal open data with attribution under [Decreto 8.777/2016, arts. 2 and 4, as amended](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8777.htm). Selected line N with schedules between SBEG and SBGR. Preserved operation status and row references, converted Brasilia times and calculated arrival differences.
- NOAA National Centers for Environmental Information · [Global Hourly / Integrated Surface Database](https://www.ncei.noaa.gov/products/land-based-station/integrated-surface-database), 2024 station files [Eduardo Gomes 82111099999](https://noaa-global-hourly-pds.s3.amazonaws.com/2024/82111099999.csv) and [Guarulhos 83075099999](https://noaa-global-hourly-pds.s3.amazonaws.com/2024/83075099999.csv). [NOAA Open Data Dissemination terms](https://registry.opendata.aws/noaa-isd/) permit public reuse. [Station history](https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv) and [format](https://noaaisd.blob.core.windows.net/noaa-isd/pub/data/noaa/isd-format-document.pdf) informed station and quality checks. Matched selected records, preserved TMP and WND, filtered quality flags and converted units.

O recorte histórico deriva dos três arquivos acima, consultados em 23/12/2026. O projeto converteu os horários da ANAC, calculou diferenças e vinculou temperatura e vento da NOAA por estação e horário previsto. Atribuição e condições originais acompanham o manifesto. A transformação é independente e não representa endosso das fontes.

### 2.1 · Additional sources and design influences

- Agência Nacional de Aviação Civil, Brazil · [Airport movements, January 2024](https://sistemas.anac.gov.br/dadosabertos/Operador%20Aeroportu%C3%A1rio/Dados%20de%20Movimenta%C3%A7%C3%A3o%20Aeroportu%C3%A1rias/2024/Movimentacoes_Aeroportuarias_202401.csv) · [dictionary](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/operador-aeroportuario/dados-de-movimentacao-aeroportuaria/60-dados-de-movimentacao-aeroportuaria) · [Portaria 1.017](https://pergamum.anac.gov.br/pergamum/vinculos/PA2018-1017.pdf) · [federal open data terms](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8777.htm), arts. 2 and 4. Accessed December 23, 2026. Offline matching and aggregate counts only. No registration list or raw movement file is distributed. [Method](ROTATION.md).
- [OpenRefine contributors, version 3.9.5](https://github.com/OpenRefine/OpenRefine/blob/3.9.5/LICENSE.txt), BSD-3-Clause, [history concept](https://openrefine.org/docs/manual/running). [nycflights13 v1.0.2](https://github.com/tidyverse/nycflights13/blob/v1.0.2/DESCRIPTION), Hadley Wickham, CC0, explicit aircraft identity. [CNJ InfoVOO](https://www.cnj.jus.br/infovoo-reune-dados-de-voos-para-subsidiar-demandas-judiciais-com-setor-aereo/) informed the operational context. Conceptual references only, consulted December 23, 2026. No code, records, templates or branding incorporated.

O estudo RIMA utiliza somente estatísticas derivadas para avaliar a cobertura. O histórico de revisões e a validação de alocação foram implementados para esta demonstração.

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

### DEMO-01 · Enterprise simulation / Simulação empresarial

Original ticket drawing, interface, synthetic scenarios, screenshots and silent recording created for Maria Beatriz Paschoal's portfolio with Codex assistance. Existing Onda mark and dependency versions listed above. No new third-party assets. [Runtime notices](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/licenses.txt).

References consulted on December 23, 2026 for concepts only, without copying code, templates or media. [Microsoft Playwright 1.62.1, browser contexts](https://github.com/microsoft/playwright/blob/v1.62.1/docs/src/browser-contexts.md) ([Apache-2.0](https://github.com/microsoft/playwright/blob/v1.62.1/LICENSE)) informed isolation checks. [USWDS 3.13.0, GSA](https://github.com/uswds/uswds/tree/v3.13.0/packages/usa-alert) and [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) informed status and error feedback. [HM Treasury Green Book 2026](https://www.gov.uk/government/publications/the-green-book--2/the-green-book-2026) informed scenario sensitivity. All example figures and eligibility choices are internal assumptions.

### DEMO-01 v1.1.0 · Editorial revision / Revisão editorial

Maria Beatriz Paschoal defined the project goals and approved Onda. Codex implemented the simulation, wrote the documentation, ran the tests and recorded the silent walkthroughs. The fictional tickets, interface and illustrations belong to this project. No new third-party software, footage, text or artwork was incorporated. [License notices](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-1/licenses.txt).

Maria Beatriz Paschoal definiu o objetivo e aprovou a identidade Onda. O Codex implementou a simulação, escreveu a documentação, executou os testes e gravou os percursos sem áudio. Os bilhetes fictícios, a interface e as ilustrações foram criados para este projeto. A edição mantém as licenças dos recursos já utilizados.

Consulted for editorial guidance only on December 23, 2026 / Referências editoriais consultadas em 23/12/2026, sem reprodução de conteúdo.

- [LA-BORA! gov, Linguagem simples](https://www.gov.br/servidor/pt-br/assuntos/laboragov/ferramentasdegestao/linguagem-simples/linguagem-simples) and [GOV.UK, Writing for user interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces) informed task labels and next steps after an error.
- [W3C WCAG 2.2, 1.2.1](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html) and [Microsoft Playwright 1.62.1 video documentation](https://github.com/microsoft/playwright/blob/v1.62.1/docs/src/videos.md) informed the written walkthrough and recording checks.

### DEMO-01 v1.2.0 · First visit / Primeiro acesso

Maria Beatriz Paschoal requested a clearer introduction to the investigation. Codex revised the bilingual copy, adjusted the layout and recorded new walkthroughs. The following references informed the review. No third-party material was copied or added.

Maria Beatriz Paschoal solicitou a revisão do primeiro acesso. O Codex ajustou os textos nos dois idiomas, a apresentação e as gravações. As referências abaixo orientaram a avaliação, sem incorporação de material externo.

- [GOV.UK, Using moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) and [Nielsen Norman Group, Homepage Design Principles](https://www.nngroup.com/articles/homepage-design-principles/) · purpose and task wording, consulted December 23, 2026.
- [W3C, WCAG 2.2](https://www.w3.org/TR/2024/REC-WCAG22-20241212/) and [USWDS 3.13.0](https://github.com/uswds/uswds/tree/v3.13.0) · responsive controls and keyboard access.
- [UK AI Security Institute, Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai#readme) · purpose before the example, [MIT license](https://github.com/UKGovernmentBEIS/inspect_ai/blob/d482209d573cdde116cc0f28abfb01712e91e80c/LICENSE). [Bundled notices / Avisos dos recursos distribuídos](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-2/licenses.txt).

### DEMO-01 v1.3.0 · Temporal context / Contexto temporal

Codex implemented the weather comparison for this project using fictional reports. The references below informed the design. No code, text or weather data was imported from them.

O Codex implementou a comparação meteorológica com boletins fictícios. As referências orientaram as escolhas, sem incorporação de código, textos ou dados meteorológicos.

- [pandas development team, merge_asof 2.3.3](https://github.com/pandas-dev/pandas/blob/v2.3.3/pandas/core/reshape/merge.py), [BSD-3-Clause](https://github.com/pandas-dev/pandas/blob/v2.3.3/LICENSE) · direction and tolerance / direção e tolerância.
- [NOAA Aviation Weather Center, METAR](https://aviationweather.gov/help/data/), 2026-12-24 · report times and corrections / horários e correções.
- [Bundled licenses / Licenças distribuídas](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-3/licenses.txt).
