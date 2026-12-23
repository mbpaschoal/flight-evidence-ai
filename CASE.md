# ON 412 · 1.0

[Demo](https://mbpaschoal.github.io/flight-evidence-ai/) · [Video](docs/demo.webm) · [Desktop](docs/timeline.png) · [Mobile](docs/mobile.png) · [Mobile timeline](docs/mobile-timeline.png)

## Caso e alternativa textual ao vídeo

A partida prevista às 23h30 em Manaus ocorre às 03h30 UTC do dia seguinte. Buscar o número do voo pela data UTC poderia misturar duas viagens. A regra cruza operadora, número, origem, destino e data local programada. A linha do tempo ordena os instantes em UTC e mantém os horários originais.

1. Investigue 14 de junho de 2026. A petição menciona 30 minutos. Abra a fonte meteorológica da origem. Há tempestade em Manaus e tempo claro em Guarulhos. A janela de ±60 minutos em cada aeroporto usa o horário previsto como referência. É uma escolha para o exemplo.
2. Troque para UTC. Em 15 de junho, a chegada prevista ao portão era 07h20 e a efetiva foi 08h55. A diferença é 95 minutos. A conexão ON 813 saiu às 08h30. A ordem inviabiliza aquela transferência, sem comprovar o itinerário efetivamente seguido pelo passageiro.
3. Baixe o JSON. A cobertura de 4/5 conta petição, operação e observações dos dois aeroportos. Falta o voo anterior da aeronave. A causa permanece indeterminada.
4. Escolha a partida de 15 de junho. A alegação de operação contradiz o cancelamento. A rotação está documentada, mas 5/5 mede categorias disponíveis. A causalidade continua em aberto. Mude para inglês e reinicie.

## Case and video equivalent

Match operating carrier, flight number, airports and scheduled departure date at origin. The 23:30 departure in Manaus falls on the next UTC date at 03:30. Sorting by instant preserves the distinction between trips.

Open June 14, expand the origin weather source and switch to UTC. The ±60 minute window around each scheduled milestone provides local context. A storm at origin and clear skies at destination do not establish cause. The claim says 30 minutes. Scheduled and actual gate arrivals are 07:20 and 08:55 UTC. That is a 95-minute delay. ON 813 left at 08:30, ruling out that transfer. The passenger's eventual journey is unknown.

Download the report. Four of five categories have records, with aircraft rotation missing. Select June 15. A cancellation conflicts with the claim that the flight operated. Rotation is available, yet full coverage of the claim, operation, two weather stations and rotation still leaves cause undetermined. Switch language and reset.

## Measurement · Medição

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
