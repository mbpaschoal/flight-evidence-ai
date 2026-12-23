# Flight Evidence AI · DEMO-01

Duas datas para o mesmo número de voo podem mudar a análise de um atraso. Confira os bilhetes, recupere a fila e teste a decisão da equipe jurídica em dois casos fictícios.

[Abrir a simulação empresarial separada](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [Método, limites e instalação](demo/README.md) · [Créditos](CREDITS.md)

[Estudo e vídeo](demo/CASE.md) · [Versões](CHANGELOG.md) · [Captura](demo/home-390.png) · [English](README.md)

## Consulta histórica 2.1

[English](README.md) · [Abrir demonstração](https://mbpaschoal.github.io/flight-evidence-ai/) · [Vídeo sem áudio](docs/demo.webm) · [Caso e transcrição](CASE.md) · [Créditos](CREDITS.md)

## Consulte o histórico de janeiro de 2024

Abra **Voos reais**. O voo inicial, TAM 3567 de 11 de janeiro, chegou a Guarulhos 102 minutos depois do previsto. Selecione a hipótese fictícia de atraso de pelo menos uma hora, abra as fontes da ANAC e da NOAA, alterne para UTC e baixe o relatório JSON. Filtre por cancelamentos ou reinicie para explorar as simulações separadas.

Em **Revisão humana**, escolha uma ação e um motivo e registre a revisão. Você pode corrigir ou retirar o pedido. O relatório mantém as versões anteriores, as linhas de origem e o cálculo original. Antes de baixar, salve ou descarte a edição. Trocar a hipótese sinaliza que a decisão precisa ser revista. Reiniciar ou recarregar apaga o histórico da aba. Nada é enviado à companhia.

Quando o filtro encontra várias partidas, escolha uma delas. O TAM 3561 foi cancelado em 10 de janeiro e operou em 31 de janeiro. O atraso de chegada não se aplica ao cancelamento. [Revisão e comparação](CASE.md) · [Tela de revisão](docs/review.png) · [Estudo agregado de aeronaves](ROTATION.md)

![Horários e meteorologia da viagem](docs/archive.png)

Os dados públicos vêm do [VRA da ANAC](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/voo-regular-ativo-vra/62-voo-regular-ativo-vra) e do [Global Hourly da NOAA](https://registry.opendata.aws/noaa-isd/). Entre Manaus e Guarulhos, a linha N tinha 337 registros, dos quais 18 sem previsão foram excluídos. A verificação independente confirmou os 319 voos e 638 vínculos meteorológicos esperados, sem associações adicionais nesse recorte. O clima isolado não prova a causa. Faltam rotação e histórico do passageiro. A equipe jurídica decide quais provas solicitar.

## Arquitetura

[Coletor Python](collect.py) → [regras de associação](history.py) → [recorte verificado](archive.json) → [React e TypeScript](Archive.tsx). O Pages e o [FastAPI local](app.py) servem o mesmo arquivo histórico em GET /archive.json. A rota GET /cases.json calcula os dois [casos fictícios ON 412](cases.json) localmente. No Pages, as simulações são pré-calculadas. Não há modelo ao vivo, credenciais de companhias, documentos pessoais ou serviço cobrado por uso.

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

## Refazer a integração

Com o ambiente virtual ativo, execute `python collect.py`. O comando baixa os três CSVs oficiais em diretório temporário e compara o resultado com o arquivo publicado. A coleta é explícita e dispensa chave de API. Navegar pelo site não a inicia. Para rodar o QA completo, salve os arquivos do [manifesto](sources.json) fora do repositório com os nomes exatos das três chaves. Substitua o caminho de exemplo abaixo. Sem FLIGHT_SOURCES, um teste é pulado.

Se a fonte mudar, o coletor recusa o arquivo até nova revisão. Veja as regras de horário e de qualidade no [estudo de caso](CASE.md).

```sh
python collect.py --directory /path/to/csv
FLIGHT_SOURCES=/path/to/csv python -m unittest -v
```

[Segurança](SECURITY.md) · [Arquitetura](docs/security-architecture.md) · [Privacidade](docs/data-privacy.md) · [Validação](docs/security-validation.md) · [Dependências](DEPENDENCIES.md)
