# Flight Evidence AI 2.1 · Manaus ↔ Guarulhos

[Demo](https://mbpaschoal.github.io/flight-evidence-ai/) · [Video](docs/demo.webm) · [Desktop](docs/archive.png) · [Mobile](docs/mobile-archive.png) · [Sources](sources.json) · [Credits](CREDITS.md)

## Investigação e alternativa textual ao vídeo

Abra Voos reais e selecione a hipótese fictícia de chegada pelo menos uma hora depois do previsto. No dia 11/01/2024, o TAM 3567 de Manaus para Guarulhos tinha chegada prevista às 06h45 e registrada às 08h27, hora de Brasília. A linha 69341 do VRA sustenta a diferença de 102 minutos. O registro não identifica aqui o instante de abertura da porta do avião.

Abra a observação de Manaus, linha 249 da NOAA. Às 06h UTC, a estação registrou 26 °C e vento de 1,5 m/s. A linha 271 em Guarulhos registrou 24 °C e 1,5 m/s às 10h UTC. A linha do tempo alterna entre UTC e a hora local de cada aeroporto. Registre a solicitação de justificativa por falta de prova. Corrija a escolha para pedir alocação e trecho anterior. Expanda o histórico, baixe o JSON e filtre por cancelamentos. No TAM 3561 de 10/01, o atraso de chegada não se aplica. A situação vem da ANAC. Sem hora de cancelamento na base, a interface preserva essa lacuna. Não há dados de rotação ou do passageiro. A causa permanece indeterminada.

O vídeo então abre Simulações, confere uma fonte, muda para UTC e baixa o relatório fictício do dia 14. Mostra o cancelamento do dia 15, troca para inglês e reinicia.

## Investigation and video equivalent

Open Real flights and select the fictional one-hour delay claim. On January 11, 2024, TAM 3567 from Manaus to Guarulhos was due at 06:45 and arrived at 08:27 Brasilia time. ANAC row 69341 supports a 102-minute difference. It does not specify a door-opening event.

Open the Manaus observation. NOAA row 249 reports 26 °C and 1.5 m/s wind at 06:00 UTC. Guarulhos row 271 reports 24 °C and 1.5 m/s at 10:00 UTC. Switch to UTC. Record an airline explanation request for missing evidence. Correct the request to assignment and prior leg. Expand the history, download the report and filter for cancellations. An arrival delay is inapplicable to the cancelled January 10 TAM 3561. ANAC gives status without a cancellation timestamp. Rotation and passenger history are missing. Cause remains undetermined. The second part opens Simulations, checks a source, switches to UTC, exports June 14, shows the June 15 cancellation, switches language and resets.

## Revisão e contraprovas · Review and counterexamples

[Desktop](docs/review.png) · [Mobile](docs/mobile-review.png) · [Independent requests](test_depth.py) · [Movement study](ROTATION.md)

|Nine simulated requests / Nove pedidos simulados|Correct links / Acertos|Wrong links / Erros|Abstentions / Sem vínculo|
|---|---:|---:|---:|
|First carrier, number and route match / Primeira ocorrência|3|5|1|
|Unique match with local day and DI / Chave completa única|5|0|4|

O QA fixou nove consultas novas sobre o mesmo arquivo, cinco com linha esperada e quatro sem correspondência. Na ordem do arquivo, retornar o primeiro voo de uma rota mistura dias e ignora o DI. A consulta exata só retorna um vínculo único. Alterar a data do GLO 9915 de 06 para 07/01 muda o resultado para ausência. A tela exige seleção explícita quando filtros combinam várias partidas. O teste compara as duas regras em Python e não mede tempo de uma equipe nem erro real de mercado.

The same nine new QA requests targeted five known rows and four missing matches. File order can select the wrong service day. Exact matching abstains on missing or duplicate keys. GLO 9915 matches January 6 locally, not January 7. The browser separately requires selecting a departure when multiple flights match. The Python comparison measures lookup behavior on this challenge set only.

Use the report as a review aid. Check operator and ticket for codeshares. Obtain the carrier’s account and supporting operational records for suspected aircraft, weather or airport restrictions. An observation does not rule out alternative explanations. Keep communication time, recorded flight events and source retrieval dates separate.

A equipe deve conferir operadora e bilhete em compartilhamento de voos. Para avaliar restrição operacional, meteorológica ou de aeronave, peça a justificativa da companhia e o registro correspondente. Horário de comunicação ao passageiro, ocorrência operacional e data de coleta são marcos diferentes. O relatório não resolve responsabilidade.

## Reproducibility · Reprodutibilidade

[Collector](collect.py) · [Matching](history.py) · [Independent check](test_real.py) · [Browser](browser.cjs)

|January 2024 · VRA N|Observed / Observado|
|---|---|
|SBEG ↔ SBGR|337 rows, 18 without schedules, 315 operated, 4 cancelled|
|ANAC unexpected / missing · indevidos / ausentes|0/319 · 0/319|
|NOAA unexpected / missing · indevidos / ausentes|0/638 · 0/638|
|Distinct station rows · boletins distintos|592|
|Accepted temperature / wind · temperatura / vento válidos|637/638 · 638/638|
|Python with original files · com originais|42/42|

A chave combina operadora ICAO, número literal, DI, trecho e data local da partida prevista. Todos os horários do VRA são interpretados em Brasília. GLO 9915 em 07/01 às 00h05 corresponde a 06/01 às 23h05 em Manaus. O algoritmo procura a observação FM-15 ou FM-16 mais próxima em até 60 minutos de cada marco previsto, pela estação correspondente. Empate favorece o horário anterior. Duas observações no mesmo instante vencedor geram lacuna. Temperatura e velocidade do vento em décimos são divididas por dez. Apenas indicadores individuais 1 e 5 são aceitos. O código 9999 é ausente. No TAM 3297 de 08/01, a temperatura da origem tem indicador 2 e fica em branco.

The key combines ICAO operator, literal number, DI, route and local scheduled departure date. Convert Brasilia times before matching. GLO 9915 on January 7 at 00:05 corresponds to January 6 at 23:05 in Manaus. Match the nearest FM-15 or FM-16 report within 60 minutes of each scheduled milestone at the correct station. Earlier wins equidistant ties. An ambiguous winning instant yields a gap. Divide tenths by ten and accept only individual quality flags 1 and 5, excluding sentinel 9999. TAM 3297 on January 8 has an origin temperature flagged 2 and withheld.

O gabarito independente releu os CSVs. Alterar uma data ou trocar uma linha meteorológica gerou, em cada teste, um vínculo indevido e um ausente. A métrica testa reprodução de associações, sem medir a veracidade dos registros, desempenho nacional ou causalidade. Uma observação pode servir a mais de um voo.

The independent oracle reread all three files. Mutating a date or an observation pointer produced one extra and one missing link in each test. The figures measure agreement with the matching rule on this extract. They do not establish ground truth, nationwide performance or cause. Different flights can share an observation.

## ON 412 · Simulações preservadas / Legacy simulations

[Demo](https://mbpaschoal.github.io/flight-evidence-ai/) · [Video](docs/demo.webm) · [Desktop](docs/timeline.png) · [Mobile](docs/mobile.png) · [Mobile timeline](docs/mobile-timeline.png)

### Simulações · segunda parte do vídeo

A partida prevista às 23h30 em Manaus ocorre às 03h30 UTC do dia seguinte. Buscar o número do voo pela data UTC poderia misturar duas viagens. A regra cruza operadora, número, origem, destino e data local programada. A linha do tempo ordena os instantes em UTC e mantém os horários originais.

1. Investigue 14 de junho de 2026. A petição menciona 30 minutos. Abra a fonte meteorológica da origem. Há tempestade em Manaus e tempo claro em Guarulhos. A janela de ±60 minutos em cada aeroporto usa o horário previsto como referência. É uma escolha para o exemplo.
2. Troque para UTC. Em 15 de junho, a chegada prevista ao portão era 07h20 e a efetiva foi 08h55. A diferença é 95 minutos. A conexão ON 813 saiu às 08h30. A ordem inviabiliza aquela transferência, sem comprovar o itinerário efetivamente seguido pelo passageiro.
3. Baixe o JSON. A cobertura de 4/5 conta petição, operação e observações dos dois aeroportos. Falta o voo anterior da aeronave. A causa permanece indeterminada.
4. Escolha a partida de 15 de junho. A alegação de operação contradiz o cancelamento. A alocação planejada e a chegada do trecho anterior têm fontes distintas. A cobertura de 5/5 mede categorias disponíveis, sem provar que a aeronave operou o voo cancelado. A causalidade continua em aberto. Mude para inglês e reinicie.

### Simulations · second part of video

Match operating carrier, flight number, airports and scheduled departure date at origin. The 23:30 departure in Manaus falls on the next UTC date at 03:30. Sorting by instant preserves the distinction between trips.

Open June 14, expand the origin weather source and switch to UTC. The ±60 minute window around each scheduled milestone provides local context. A storm at origin and clear skies at destination do not establish cause. The claim says 30 minutes. Scheduled and actual gate arrivals are 07:20 and 08:55 UTC. That is a 95-minute delay. ON 813 left at 08:30, ruling out that transfer. The passenger's eventual journey is unknown.

Download the report. Four of five categories have records, with aircraft rotation missing. Select June 15. A cancellation conflicts with the claim that the flight operated. Separate sources corroborate the planned assignment and previous arrival. Five documented categories establish neither actual use of the aircraft nor cause. Switch language and reset.

### Synthetic baseline · Medição sintética

[Independent oracle](test_acceptance.py) · [Engine tests](test_engine.py) · [Browser](browser.cjs) · [API](verify.py)

|v1.0 · two synthetic trips / duas viagens fictícias|Result / Resultado|
|---|---|
|Unexpected links / vínculos indevidos|0 / 12 accepted|
|Missing links / vínculos ausentes|0 / 12 expected|
|Injected shift and duplicate / deslocamento e duplicação simulados|2 / 13 unexpected, 1 / 12 missing|
|Python tests / testes Python|17 / 17|
|Chromium 151, PT + EN, CSS pixels|320, 390, 768, 1360|

Compare multisets of trip ID, event kind, airport and UTC instant. Source resolution is tested separately. This small, curated sample cannot estimate performance on real claims, legal outcomes or adoption.

O gabarito compara viagem, tipo de evento, aeroporto e instante UTC com multiplicidade. A resolução das fontes tem teste próprio. Os resultados valem para os dois exemplos preparados. Faltam validação com dados operacionais autorizados e avaliação de uso real.
