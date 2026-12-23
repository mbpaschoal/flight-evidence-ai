# Validation · Validação

[verify.py](../verify.py) checks the nine static files and loopback contract. GET returns matching reports, POST returns 405, an unlisted host returns 400 and the source module and API docs return 404. The file markers are a limited safeguard.

[browser.cjs](../browser.cjs) verifica requisições, armazenamento, paridade do download e recuperação de rede ou fonte ausente. [QA](../test_acceptance.py) testa referências, datas, rota e cobertura. [Resultados](../CASE.md). Recorte histórico e simulações, sem certificação de segurança ou acessibilidade.

[Ingestion tests](../test_collect.py) cover redirects, file size, source integrity and manifest consistency. [Archive tests](../test_history.py) cover ambiguity and quality. [Independent QA](../test_real.py) compares selected records with the original CSVs when FLIGHT_SOURCES is configured. Browser tests also replace the response locally to check integrity failure and retry.

2.1 checks two independent synthetic evidence roles, rejects inconsistent allocation and tests report corrections. Both JSON fetches use build-time integrity. [Movement checks](../test_rotation_study.py) exercise ties, intervening departures and input mismatch. [New cases](../test_depth.py) include same-number services and missing matches.
