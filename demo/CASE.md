# Same flight number, two local dates / Mesmo número, duas datas locais

[Try DEMO-01 1.3.0 / Experimente a DEMO-01 1.3.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-3/) · [English video (silent)](walkthrough-en.webm) · [Vídeo em português (sem áudio)](walkthrough.webm) · [Setup / Instalação](README.md)

## English

### The evidence a legal reviewer receives

A legal analyst has two claims for SIM 4120 from Rio Branco (SBRB) to Brasília (SBBR). One alleges an arrival delay of at least 60 minutes. The other alleges cancellation. Matching the first ticket on its UTC departure date would attach the cancellation. The lawyer would receive the wrong operation in the case file.

The quick lookup would use the flight number, route and UTC date. The simulation checks the airline, flight number, DI (a record identifier), airport pair and local departure date. It holds a match when the ticket disagrees with the submitted date. The analyst can identify the source of the correction, and the lawyer can confirm the resulting match. The review covers the operation and its times. The available evidence leaves the cause open.

### Weather timing in the synthetic queue

After correcting case 1, inspect the weather panel for both scheduled endpoints. In retrospective mode, case 1 displays fictional record 33 for SBRB at 03:50 UTC, ten minutes before departure, and record 34 for SBBR at 07:15 UTC, fifteen minutes after scheduled arrival. Switch to observations at or before the schedule. The arrival observation is no longer available under that rule. Switch back to retrospective mode. Case 2 shows record 35 at SBRB, 90 minutes before departure, as extra context because there is no match in the standard window. Its destination has no observation. Context does not fill the original gap. The display does not show when a report was published or corrected. None of these observations establishes cause.

### Description of the silent video

1. On Home, select **Open insurer queue**. The queue shows two IDs for SIM 4120. As **Analyst**, pause the synthetic feed and process the queue. Both IDs are held. Restore the feed and process again. One match is ready for review and the other has a date mismatch.
2. Case 1 shows ticket T-801 with a June 30, 2025 departure at 23:00 in Rio Branco. That is July 1 at 04:00 UTC. The submitted July 1 date points to reference 12, the cancellation from the following local day. Select June 30, cite T-801 and correct the match.
3. Reference 11 shows an arrival at 08:11 UTC against 07:00 scheduled. The result is a 71-minute delay. Observation 33 records wind at 12 km/h at 03:50 UTC at the departure airport. The screen marks the cause as undetermined and identifies the missing aircraft rotation, the record of earlier legs flown by that aircraft. Select **Up to 60 min before**. Record 34 disappears and coverage falls from 2/2 to 1/2. Return to **Retrospective ±60 min**.
4. Resend the queue. The two IDs remain. Select **Lawyer** and confirm case 1. Open case 2, for July 1 local time, and confirm reference 12. Its operation is cancelled and has no actual arrival from which to calculate a delay. Both cases show as reviewed. Record 35 is 90 minutes early. It provides context only. Coverage stays at 0/2.
5. In **Impact**, select **Optimistic**. The annual projection changes from a loss of BRL 5,400 to a net benefit of BRL 9,000. Choose **Expand** to record a decision within the exercise. Download the JSON summary for both cases and their session history, then reset to Home.

The recordings have no sound. This description follows the investigation in the video and is available as a text alternative. [W3C WCAG 2.2, prerecorded video-only content](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html)

### What the test checks

The test uses two fixed IDs, two departure dates and a single ticket-backed correction. It checks that resending retains both IDs and that the export contains reference 11 and a 71-minute delay for case 1, reference 12 and no applicable delay for case 2, and the analyst and lawyer actions. A second interruption after expansion removes both active matches and clears the decision. Restoring the feed and processing recovers both reviews. The lawyer then has to make a new decision. [Browser checks](check.cjs) · [Review on desktop](review-en-1360.png) · [Queue on a phone](queue-en-390.png)

The optimistic scenario assumes 400 eligible cases per month, 75% adoption and eight minutes saved per case after review and rework. The 480 hours over 12 months are valued at BRL 90 an hour, with half counted as usable benefit. The resulting BRL 21,600 less BRL 12,600 in costs gives BRL 9,000. That figure is a projection under these premises. The two cases test specific behavior. A real team’s accuracy, adoption and financial results have yet to be measured.

## Português

### O que chega ao advogado para revisão

Um analista jurídico recebe duas alegações sobre o SIM 4120 de Rio Branco (SBRB) a Brasília (SBBR). Uma diz que a chegada atrasou pelo menos 60 minutos. A outra relata cancelamento. Usar a data UTC da partida do primeiro bilhete anexaria o cancelamento ao caso de atraso. O advogado receberia o registro de outra operação.

Uma busca rápida usaria o número do voo, a rota e a data UTC. A regra da simulação usa a companhia, o número do voo, o DI (um identificador do registro), os aeroportos do trecho e a data de partida no local de origem. Se a data informada divergir do bilhete, o vínculo fica retido. O analista pode indicar de onde veio a correção, e o advogado pode confirmar a operação correspondente. A revisão cobre a operação e seus horários. As evidências disponíveis deixam a causa em aberto.

### Horário da meteorologia na fila sintética

Depois de corrigir o caso 1, confira no painel meteorológico os dois horários previstos. No modo retrospectivo, o caso 1 mostra o registro fictício 33 em SBRB às 03h50 UTC, dez minutos antes da partida, e o registro 34 em SBBR às 07h15 UTC, quinze minutos depois da chegada prevista. Mude para observações no horário ou antes dele. O registro da chegada deixa de atender a essa regra. Volte ao modo retrospectivo. No caso 2, o registro 35 de SBRB, 90 minutos antes da partida, aparece como contexto adicional porque não há correspondência na janela padrão. Não há observação no destino. O contexto não preenche a lacuna original. A tela não informa quando o boletim foi publicado ou corrigido. Nenhuma dessas observações determina a causa.

### Descrição do vídeo sem áudio

1. Em Início, selecione **Abrir fila da seguradora**. A fila mostra dois IDs do SIM 4120. Como **Analista**, suspenda a fonte fictícia e processe a fila. Os dois IDs ficam retidos. Restaure a fonte e processe outra vez. Um vínculo aguarda revisão e o outro tem divergência de data.
2. No caso 1, o bilhete T-801 indica partida em 30 de junho de 2025 às 23h em Rio Branco. Em UTC, são 04h de 1º de julho. A data informada, 1º de julho, aponta para a referência 12, o cancelamento do dia seguinte no horário local. Selecione 30 de junho, cite o T-801 e corrija o vínculo.
3. A referência 11 indica chegada às 08h11 UTC, com previsão para 07h. O resultado é um atraso de 71 minutos. A observação 33 registra vento de 12 km/h às 03h50 UTC no aeroporto de origem. A tela marca a causa como indeterminada e aponta a lacuna na rotação, ou seja, no registro dos trechos anteriores daquela aeronave. Selecione **Até 60 min antes**. O registro 34 sai da comparação e a cobertura passa de 2/2 a 1/2. Volte a **Retrospectiva ±60 min**.
4. Reenvie a fila. Os dois IDs são preservados. Selecione **Advogado** e confirme o caso 1. Abra o caso 2, de 1º de julho no horário local, e confirme a referência 12. O voo foi cancelado e não tem chegada realizada para calcular atraso. Os dois casos passam a constar como revisados. O registro 35 antecede a partida em 90 minutos. Ele aparece só como contexto. A cobertura continua em 0/2.
5. Em **Impacto**, selecione **Otimista**. A projeção anual passa de um saldo negativo de R$ 5.400 para um saldo positivo de R$ 9.000. Escolha **Expandir** para registrar uma decisão dentro do exercício. Baixe o resumo JSON com os dois casos e o histórico da sessão e reinicie para voltar ao Início.

As gravações não têm áudio. Esta descrição acompanha a investigação na ordem do vídeo e funciona como alternativa em texto. [WCAG 2.2 do W3C, vídeo pré-gravado sem áudio](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html)

### O que o teste confere

O teste usa dois IDs fixos, duas datas de partida e uma correção pelo bilhete. Confere se o reenvio preserva os IDs e se a exportação inclui a referência 11 e o atraso de 71 minutos para o caso 1, a referência 12 e o atraso não aplicável para o caso 2, além das ações do analista e do advogado. Uma segunda interrupção após a expansão deixa a fila sem vínculos ativos e limpa a decisão. Restaurar a fonte e processar recupera as duas revisões. O advogado precisa decidir novamente. [Teste de navegador](check.cjs) · [Revisão no desktop](review-1360.png) · [Fila no celular](queue-390.png)

O cenário otimista supõe 400 casos elegíveis por mês, 75% de adesão e oito minutos poupados por caso após revisão e retrabalho. As 480 horas em 12 meses valem R$ 90 por hora, com metade desse valor computada como benefício. Dos R$ 21.600 resultantes, subtraem-se R$ 12.600 de custos para chegar a R$ 9.000. Trata-se de uma projeção sob essas premissas. Os dois casos testam comportamentos específicos. A precisão, a adesão e o retorno financeiro de uma equipe real ainda não foram medidos.

[Manual e arquitetura / Operations and architecture](README.md) · [Histórico de versões / Release notes](../CHANGELOG.md) · [Créditos e licenças / Credits and licenses](../CREDITS.md)
