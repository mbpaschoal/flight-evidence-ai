# Flight Evidence AI

[English](README.md) · [Abrir demonstração](https://mbpaschoal.github.io/flight-evidence-ai/) · [Vídeo sem áudio](docs/demo.webm) · [Caso e transcrição](CASE.md) · [Créditos](CREDITS.md)

Uma equipe jurídica recebe uma petição sobre o voo ON 412. O número aparece em duas datas. Quais registros pertencem à viagem contestada?

Abra 14 de junho em Manaus. Expanda uma fonte, alterne para UTC e compare a chegada prevista ao portão com a efetiva. A conexão saiu 25 minutos antes da chegada. Baixe o JSON e confira a lacuna de rotação. Selecione 15 de junho para verificar o cancelamento. Reiniciar volta ao primeiro exemplo. A equipe jurídica decide quais provas solicitar.

![Linha do tempo com fonte e contradição](docs/timeline.png)

## Funcionamento

[Entradas fictícias](cases.json) → [regras Python](engine.py) → [FastAPI ou JSON estático](app.py) → [React e TypeScript](main.tsx). O site gratuito oferece resultados pré-calculados. A API local refaz os cálculos em GET /cases.json. Não há modelo ao vivo, consulta a companhias, dados de passageiros ou leitura de documentos. O clima isolado não explica a ocorrência. A conclusão exige revisão humana.

## Reprodução

Use Python 3.12 com fusos IANA do sistema, Node 24 e npm 11 no macOS ou Linux. Execute na raiz do repositório.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci --ignore-scripts
python -m unittest -v
npm run build
python -m uvicorn app:app --host 127.0.0.1 --port 8744 --no-access-log
```

Abra [a versão local](http://127.0.0.1:8744/). Em outro terminal, execute os testes abaixo. Para refazer o vídeo, use `node record.cjs` com o servidor ligado.

```sh
.venv/bin/python verify.py
npx playwright install chromium
node browser.cjs
node browser.cjs https://mbpaschoal.github.io/flight-evidence-ai/
```

[Segurança](SECURITY.md) · [Arquitetura](docs/security-architecture.md) · [Privacidade](docs/data-privacy.md) · [Validação](docs/security-validation.md) · [Dependências](DEPENDENCIES.md)
