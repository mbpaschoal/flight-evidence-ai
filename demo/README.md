# Flight Evidence AI · DEMO-01

[Open the simulation / Abrir simulação](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [2.1](https://mbpaschoal.github.io/flight-evidence-ai/) · [Video / Vídeo](walkthrough.webm) · [Case and video description / Estudo e descrição](CASE.md) · [Credits / Créditos](../CREDITS.md)

## English

Two tickets for SIM 4120 share the route but have different local departure dates. The legal team needs to establish which operation belongs to each claim before assessing whether to expand a fictional pilot.

1. Choose Insurer. As analyst, pause the feed and process the queue. Restore it and process the same IDs. Ticket T-801 says June 30 at 23:00 in Rio Branco. That is July 1 at 04:00 UTC. The second ticket is for July 1 **local time**.
2. Correct the first date using T-801. Replay twice. Check evidence 11 for the 71-minute arrival delay and 12 for the cancellation. No delay is applicable to the cancelled operation. No aircraft rotation or established cause is available.
3. As lawyer confirm both matches. Under Impact compare the base and optimistic assumptions. At 400 cases/month, 75% adoption and eight minutes saved per case, the projected 12-month net value is BRL 9,000. Pause the feed again to see why financial upside alone cannot authorize expansion. Adjust or stop the exercise, export JSON and reset.

![Fictional queue](queue-1360.png)

## Português

Dois bilhetes do SIM 4120 têm a mesma rota, com partidas em datas locais diferentes. A equipe jurídica precisa identificar qual operação corresponde a cada pedido antes de avaliar a expansão de um piloto fictício.

1. Escolha Seguradora. Como analista, suspenda a fonte e processe a fila. Restaure a fonte e processe os mesmos IDs. No T-801, 30 de junho às 23h em Rio Branco corresponde a 1º de julho às 04h UTC. O segundo bilhete é de 1º de julho **no horário local**.
2. Corrija a primeira data pelo T-801 e reenvie duas vezes. Confira o atraso de 71 minutos na referência 11 e o cancelamento na 12. No cancelamento, o atraso não se aplica. Falta rotação e a causa permanece indeterminada.
3. Como advogado, confirme os vínculos. Em Impacto, compare o cenário base e o otimista. Com 400 casos por mês, 75% de adesão e oito minutos poupados por caso, o saldo hipotético em 12 meses é R$ 9 mil. Suspenda novamente a fonte para conferir o bloqueio da expansão mesmo com retorno positivo. Escolha corrigir ou interromper, exporte em JSON e reinicie.

[Início no celular](home-390.png) · [Revisão](review-390.png) · [Custos](impact-390.png)

## Method and limits / Método e limites

The browser matches company, number, DI, ordered airports and local date against two bundled fictional records. A conflicting ticket prevents a match. Review attaches to a case revision. Recovery replays fixed records in memory. A changed decision input clears the current decision. A replay with unchanged evidence retains existing reviews. These are scripted examples with working calculations. There is no live airline service, real user authentication, storage isolation guarantee, AI inference or server restore. Downloads stay on the device after reset. Static hosting may receive normal page requests. External links leave this demo.

A aba compara empresa, número, DI, aeroportos e data local com duas operações inventadas. O bilhete divergente impede a confirmação. A revisão pertence à versão do pedido. A recuperação reprojeta os mesmos dados em memória. Alterar premissas ou retirar uma revisão invalida a decisão vigente. O reenvio idêntico mantém as revisões. Papéis e recuperação são simulados. Não há autenticação, consulta real, IA ao vivo ou restauração de servidor. Entradas não são transmitidas. A hospedagem recebe requisições normais de página. Links externos saem da demo. Downloads permanecem no dispositivo.

Annual net hours / Horas líquidas anuais = 12 × casos mensais × fração de adesão × minutos líquidos por caso ÷ 60. Positive time is valued at BRL 90/hour with 50% conversion. Added work counts in full. Annual cost includes setup plus twelve monthly charges. ROI is undefined at zero cost. Custos iniciais incluem implantação, integração e treinamento. Recorrência inclui manutenção, supervisão e suporte. Minutos líquidos incluem revisão e retrabalho. As premissas são fictícias. Nenhum ganho humano foi medido.

## Optional local setup / Instalação local opcional

From the repository root on the demo-01 branch, use Node 24, npm 11 and Python 3.12. A partir da raiz, execute os comandos abaixo. The historical FastAPI service has [separate setup instructions](../README.pt-BR.md). O exercício local de banco de dados é separado e não acompanha o pacote web.

```sh
npm ci
npx --no-install tsc --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --jsx react-jsx demo/App.tsx
node demo/build.cjs
python3 -m http.server 8759 --bind 127.0.0.1 --directory dist-demo
```

In a second terminal with Playwright Chromium installed / Em outro terminal com Chromium do Playwright instalado

```sh
node demo/check.cjs http://127.0.0.1:8759/demo-01/
```

The local build serves only the new directory. On Pages the historical site remains at the parent URL. O link para a versão histórica depende da raiz publicada.
