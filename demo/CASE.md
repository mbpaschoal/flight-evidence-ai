# Same flight number, different dates / Mesmo número, datas diferentes

[Open DEMO-01 / Abrir DEMO-01](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [Silent video / Vídeo sem áudio](walkthrough.webm) · [Setup / Instalação](README.md) · [Release notes / Versões](../CHANGELOG.md)

## English · Case and video description

A legal analyst sees two SIM 4120 requests. Assigning the first ticket to the UTC departure date would attach a cancellation from another day. The exercise asks whether a review team can recover the right records and make a defensible pilot decision.

The video opens the insurer scenario. The analyst pauses the fictional feed. Processing leaves both IDs on hold. After restoring and processing, one match is ready for review. The other needs a correction. Ticket T-801 shows June 30 at 23:00 in Rio Branco, equivalent to July 1 at 04:00 UTC. For SIM 4120, DI 0, Rio Branco (SBRB) to Brasília (SBBR), the UTC date alone would select record 12. The ticket mismatch blocks that link. The analyst chooses June 30, cites the ticket and corrects the match. The arrival is 08:11 UTC against 07:00 scheduled, a 71-minute delay. Record 11 shows the delay. Observation 33 reports wind at 12 km/h at 03:50 UTC. Aircraft rotation is missing and the cause remains undetermined.

The analyst replays the same IDs. The lawyer confirms the first match and then checks the July 1 local departure. It was cancelled. No arrival delay applies. Both cases are now reviewed. In Impact, the optimistic preset changes the projected annual balance from −BRL 5,400 to +BRL 9,000. The lawyer selects expansion within the simulation, downloads a summary and resets. No request goes to a carrier.

## Português · Estudo e descrição do vídeo

Um analista jurídico recebe dois pedidos sobre o SIM 4120. Usar a data UTC da partida do primeiro bilhete associaria o pedido ao cancelamento de outro dia. A equipe precisa recuperar os registros certos antes de decidir se vale ampliar o piloto.

O vídeo abre o cenário da seguradora. O analista suspende a fonte fictícia. Ao processar, os dois IDs ficam retidos. Depois da restauração e do processamento, um vínculo aguarda revisão e o outro exige correção. O bilhete T-801 indica 30 de junho às 23h em Rio Branco, equivalente a 1º de julho às 04h UTC. Para o SIM 4120, DI 0, de Rio Branco (SBRB) a Brasília (SBBR), só a data UTC apontaria o registro 12. A divergência com o bilhete bloqueia o vínculo. O analista seleciona 30 de junho, cita o bilhete e corrige o vínculo. O voo chegou às 08h11 UTC, 71 minutos depois das 07h previstas. O registro 11 mostra o atraso. A observação 33 informa vento de 12 km/h às 03h50 UTC. Falta a rotação da aeronave e a causa permanece indeterminada.

O analista reenvia os mesmos IDs. O advogado confirma o primeiro vínculo e verifica a partida de 1º de julho no horário local. Houve cancelamento e o atraso de chegada não se aplica. Com os dois casos revisados, o cenário otimista em Impacto altera o saldo anual projetado de −R$ 5.400 para +R$ 9.000. O advogado escolhe expandir a simulação, baixa o resumo e reinicia. Nenhum pedido é enviado à companhia.

## Evidence and limits / Evidências e limites

The automated test below includes a second outage and recovery beyond the video. O teste automatizado abaixo inclui nova interrupção e recuperação fora do vídeo.

| Check / Verificação | Result / Resultado |
|---|---|
| Fixed fictional sample / Amostra fictícia fixa | 2 IDs, 2 dates / datas, 1 correction / correção |
| Repeat submission / Reenvio | 2/2 IDs retained / preservados |
| New outage after expansion / Nova falha após expansão | 0/2 active matches, decision cleared / vínculos ativos, decisão invalidada |
| Restore and replay / Restaurar e reenviar | 2/2 reviewed, new decision required / revisados, nova decisão necessária |

[Automated browser check](check.cjs) · [Desktop](home-1360.png) · [Celular](queue-390.png). Two examples test behavior, not population accuracy. The positive scenario assumes 400 cases/month, 75% adoption, 8 net minutes saved, BRL 90/hour and 50% conversion of positive capacity. BRL 21,600 hypothetical benefit less BRL 12,600 annual cost gives BRL 9,000. No financial benefit or adoption was observed.

Os dois exemplos verificam comportamento. Não estimam precisão populacional. A hipótese favorável usa 400 casos/mês, adesão de 75%, ganho líquido de 8 minutos, R$ 90/h e conversão de metade da capacidade positiva. Benefício hipotético de R$ 21.600 menos custo anual de R$ 12.600 resulta em R$ 9.000. Não houve medição de ganho financeiro ou adoção.

## Architecture / Arquitetura

[React state and matching](App.tsx) → [annual calculation](Cost.tsx) → browser JSON download. The tab holds only the current simulated session. A role switch changes the available actions. It provides no authentication. The six static files include the application, CSS, HTML, local font, mark and license notices.

[Estado e vínculos](App.tsx) → [cálculo anual](Cost.tsx) → download JSON local. A aba guarda a sessão simulada. Trocar de papel altera as ações disponíveis sem autenticar uma pessoa. A recuperação usa os mesmos exemplos na memória. Não restaura banco de dados. O [arquivo histórico 2.1](../CASE.md) é separado.
