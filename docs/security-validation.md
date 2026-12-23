# Validation · Validação

[verify.py](../verify.py) checks the eight static files and loopback contract. GET returns matching reports, POST returns 405, an unlisted host returns 400 and the source module and API docs return 404. The file markers are a limited safeguard.

[browser.cjs](../browser.cjs) verifica requisições, armazenamento, paridade do download e recuperação de rede ou fonte ausente. [QA](../test_acceptance.py) testa referências, datas, rota e cobertura. [Resultados](../CASE.md). Escopo sintético, sem certificação de segurança ou acessibilidade.
