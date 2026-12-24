# Flight Evidence AI · DEMO-01 1.3.0

[Open simulation / Abrir simulação](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-3/) · [English](#english) · [Português](#português) · [Case and video / Estudo e vídeo](CASE.md) · [Credits / Créditos](../CREDITS.md)

## English

### Run the investigation

1. Choose **Open insurer queue** to start with 400 eligible cases a month, or **Open law firm queue** for 40. The workload is a financial assumption. Both scenarios use the same two fictional claims.
2. As **Analyst**, select **Pause feed** and **Process queue**. Check that both IDs stay on hold. Select **Restore feed**, then **Process queue** to retrieve the records.
3. In case 1, the submitted date points to the cancellation from the following local day. Read ticket T-801, select June 30, 2025 as the local departure date and cite the ticket under **Evidence for the correction**. Select **Correct match**. Use **Resend queue** to verify that you still have two IDs. The second case has a separate ticket for July 1 local time.
   In case 1, switch from **Retrospective ±60 min** to **Up to 60 min before**. The later observation drops out. Switch back and open case 2 to see [context outside coverage](review-en-1360.png). The JSON field `weatherReview` stores the selected mode and both cases. A held case has no weather anchors.

4. As **Lawyer**, select **Confirm match** on each case. Review the scheduled and actual arrival for reference 11 and the cancellation in reference 12. The cancelled flight has no actual arrival, so its arrival delay is unavailable. If you withdraw a review, check the case again before recording a new decision.
5. In **Impact**, compare **Base** with **Optimistic**, or edit the assumptions. With valid assumptions, the lawyer can choose **Adjust** or **Stop**. **Expand** also needs two reviewed matches, an available feed, positive volume and adoption, at least six net minutes saved per case and a nonnegative 12-month balance. These thresholds belong to the exercise.
6. Use **Download JSON summary** to save both claims, their current evidence, the session history and the decision. If a premise is invalid, the export omits the assumptions and the calculation. To repeat the exercise, select **Reset**. This clears the session and leaves the downloaded file on your device.

### Read the result

The matching rule uses carrier, flight number, DI (an identifier used to distinguish flight records), departure and arrival airports in order, and the scheduled departure date at the origin. A unique record also has to agree with the ticket. The screen keeps the original submitted date and records the ticket-backed correction. A review belongs to the resulting case revision. Arrival time supports or contradicts the delay claim. Weather is retrospective context. Compare the nearest observation within 60 minutes with observations at or before the scheduled time. A separate, earlier record more than 60 and up to 120 minutes before a time is displayed only if the strict window is empty. It does not replace that gap. Each distance is signed and measured against the scheduled UTC instant. A timestamp does not prove when a report became available. With no record of the aircraft's preceding legs, cause stays undetermined.

To see why a positive projection is insufficient, pause the feed after choosing **Expand**. The simulation withholds both matches and clears the decision. Restore and process the queue. The same reviews return, and the lawyer must make a new decision. Editing assumptions or withdrawing a review also clears a recorded decision.

The model multiplies monthly cases by 12, adoption and net minutes per case, then divides by 60 for annual hours. It values an hour at BRL 90, credits half the positive capacity and counts added work in full. Subtract setup and twelve monthly charges for the net balance. At zero cost the return-on-investment percentage is undefined. A payback estimate requires a positive monthly margin. The amounts are exercise inputs. Adoption and savings were never measured in a real team.

### Architecture and privacy

[React and TypeScript](App.tsx) hold the cases, match status, reviews and session history in tab memory. [The cost model](Cost.tsx) recalculates with each change. **Download JSON summary** creates a browser file with both claim IDs and a record of the session actions. Switching roles changes the controls offered in the exercise. Everyone can switch roles. Recovery reuses the bundled examples in memory.

The [static build](build.cjs) serves HTML, JavaScript, CSS, the Onda mark, a local font and license notices. The application uses no live feed, AI inference, server recovery or accounts. It stores no session state after reload and sends no exercise inputs. Static hosting receives ordinary requests for these files. External links open resources outside the exercise. Treat downloads as local files you manage.

The [historical 2.1 archive](https://mbpaschoal.github.io/flight-evidence-ai/) is a separate product route. Its [code and FastAPI instructions](https://github.com/mbpaschoal/flight-evidence-ai/tree/main) cover the ANAC VRA and NOAA snapshot.

## Português

### Execute a investigação

1. Escolha **Abrir fila da seguradora** para começar com 400 casos elegíveis por mês ou **Abrir fila do escritório** para começar com 40. O volume é uma premissa financeira. Os dois cenários usam as mesmas duas alegações fictícias.
2. Como **Analista**, selecione **Suspender fonte** e **Processar fila**. Confira se os dois IDs continuam retidos. Selecione **Restaurar fonte** e **Processar fila** para recuperar os registros.
3. No caso 1, a data informada aponta para o cancelamento do dia seguinte no horário local. Leia o bilhete T-801, selecione 30 de junho de 2025 como data local da partida e cite o bilhete em **Fonte da correção**. Selecione **Corrigir vínculo**. Em **Reenviar fila**, confira se continuam os mesmos dois IDs. O outro caso tem um bilhete próprio de 1º de julho no horário local.
   No caso 1, mude de **Retrospectiva ±60 min** para **Até 60 min antes**. A leitura posterior sai da comparação. Volte ao modo inicial e abra o caso 2 para ver o [contexto fora da cobertura](review-1360.png). No JSON, `weatherReview` registra o modo e os dois casos. Um caso retido fica sem horários para comparar.

4. Como **Advogado**, selecione **Confirmar vínculo** em cada caso. Confira a previsão e o horário de chegada na referência 11 e o cancelamento na referência 12. O voo cancelado não tem chegada realizada, então o atraso na chegada não se aplica. Se retirar uma revisão, confira o caso novamente antes de registrar outra decisão.
5. Em **Impacto**, compare **Base** com **Otimista** ou edite as premissas. Com premissas válidas, o advogado pode escolher **Corrigir** ou **Interromper**. **Expandir** também exige dois vínculos revisados, fonte disponível, volume e adesão positivos, ganho líquido de pelo menos seis minutos por caso e saldo de 12 meses igual ou superior a zero. Esses limites pertencem ao exercício.
6. Use **Baixar resumo JSON** para guardar as duas alegações, as evidências disponíveis, o histórico da sessão e a decisão. Se alguma premissa for inválida, a exportação omite as premissas e o cálculo. Para repetir o exercício, selecione **Reiniciar**. A sessão é apagada e o arquivo baixado permanece no dispositivo.

### Interprete o resultado

A regra busca companhia, número do voo, DI (um identificador para distinguir registros de voo), aeroportos de partida e chegada na ordem do trecho e data da partida prevista no local de origem. Um registro único ainda precisa concordar com o bilhete. A tela conserva a data informada e registra a correção com base no bilhete. A revisão pertence à versão corrigida do caso. A hora de chegada sustenta ou contraria a alegação de atraso. A meteorologia é contexto retrospectivo. Compare a observação mais próxima, até 60 minutos, com observações no horário previsto ou antes dele. Um registro anterior de mais de 60 e até 120 minutos só aparece separado quando a janela estrita está vazia. Ele não substitui essa lacuna. A distância tem sinal e usa o instante UTC previsto. O horário da observação não comprova quando o boletim ficou disponível. Sem histórico dos trechos da aeronave, a causa continua indeterminada.

Para ver por que uma projeção positiva não basta, suspenda a fonte depois de selecionar **Expandir**. A simulação retém os vínculos e limpa a decisão. Restaure e processe a fila. As mesmas revisões voltam, mas o advogado precisa decidir novamente. Editar premissas ou retirar uma revisão também limpa a decisão registrada.

O cálculo multiplica os casos mensais por 12, pela fração de adesão e pelos minutos líquidos por caso. A divisão por 60 dá o total de horas por ano. A hora vale R$ 90 no exercício, que considera metade da capacidade liberada e o custo integral de trabalho adicional. O saldo desconta a implantação e doze parcelas de recorrência. Com custo zero, o percentual de retorno é indefinido. A estimativa de prazo de retorno exige margem mensal positiva. Os valores são premissas do exercício. Adesão e economia de tempo nunca foram medidas numa equipe real.

### Arquitetura e privacidade

[React e TypeScript](App.tsx) mantêm os casos, vínculos, revisões e histórico na memória da aba. [O modelo de custos](Cost.tsx) recalcula a cada alteração. **Baixar resumo JSON** cria um arquivo no navegador com os dois IDs e o registro das ações. Trocar de papel altera os controles disponíveis no exercício. Qualquer pessoa pode trocar de papel. A recuperação reaplica os exemplos carregados na memória.

[A compilação estática](build.cjs) serve HTML, JavaScript, CSS, a marca Onda, uma fonte local e avisos de licenças. A aplicação funciona sem fonte ao vivo, inferência de IA, recuperação de servidor ou usuários cadastrados. A sessão termina ao recarregar a página e as entradas do exercício ficam no navegador. A hospedagem recebe as requisições normais desses arquivos. Links externos levam a recursos fora do exercício. Os downloads ficam sob sua gestão no dispositivo.

A [consulta de voos históricos 2.1](https://mbpaschoal.github.io/flight-evidence-ai/) tem rota própria. O [código e as instruções do FastAPI](https://github.com/mbpaschoal/flight-evidence-ai/blob/main/README.pt-BR.md) tratam do recorte ANAC VRA e NOAA.

## Reproduce locally / Reproduza localmente

Use branch `demo-01-v1-3`, Node 24, npm 11 and Python 3.12. Run the commands from the repository root. The HTTP server exposes the demo files on your machine.

Use a branch `demo-01-v1-3`, Node 24, npm 11 e Python 3.12. Execute os comandos na raiz do repositório. O servidor HTTP permite abrir a demonstração no navegador da sua máquina.

```sh
npm ci
npx --no-install tsc --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --jsx react-jsx demo/App.tsx
node demo/build.cjs
python3 -m http.server 8761 --bind 127.0.0.1 --directory dist-demo
```

Open [the local simulation](http://127.0.0.1:8761/demo-01-v1-3/). For browser checks and capture, keep the server running and use a second terminal. The capture commands regenerate the screenshots and silent walkthroughs in Portuguese and English in this directory.

Abra [a simulação local](http://127.0.0.1:8761/demo-01-v1-3/). Para testar no navegador e gravar, mantenha o servidor ligado e use outro terminal. Os comandos de captura geram novamente as imagens e os vídeos sem áudio em português e inglês neste diretório.

```sh
npx playwright install chromium
node demo/check.cjs http://127.0.0.1:8761/demo-01-v1-3/
node demo/capture.cjs
node demo/capture.cjs --en
node demo/capture.cjs --video
node demo/capture.cjs --video --en
```

[Browser test / Teste de navegador](check.cjs) · [Playwright 1.62.1](https://github.com/microsoft/playwright/tree/v1.62.1) · [Video recording guide / Guia de gravação](https://playwright.dev/docs/videos)
