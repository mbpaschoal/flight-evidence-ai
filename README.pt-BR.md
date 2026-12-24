# Flight Evidence AI · DEMO-01 1.3.0

Se o cancelamento de 1º de julho for anexado ao caso de 30 de junho, o registro de um atraso de 71 minutos fica de fora da análise. Nesta simulação no navegador, o analista jurídico confere dois bilhetes do SIM 4120, recupera a fila após uma falha na fonte e passa os vínculos para revisão de um advogado.

[Abrir a simulação](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-3/) · [English](README.md) · [Estudo e vídeo](demo/CASE.md#português)

## Experimente o cenário da seguradora

1. Escolha **Abrir fila da seguradora**. Como **Analista**, suspenda a fonte e processe a fila. Os dois casos ficam retidos. Restaure a fonte e processe os mesmos dois IDs.
2. No caso 1, confira o bilhete T-801. A partida de Rio Branco em 30 de junho às 23h no horário local equivale a 1º de julho às 04h UTC. Selecione 30 de junho como data local da partida, cite o bilhete e corrija o vínculo.
3. Como **Advogado**, confirme cada vínculo. A referência 11 sustenta a alegação de atraso. A referência 12 confirma o cancelamento no caso 2. A causa dos dois eventos permanece indeterminada. A meteorologia é contexto. O horário de observação não comprova quando o registro ficou disponível.
4. Na fila, compare a meteorologia retrospectiva com observações no horário previsto ou antes dele. Confira a hora UTC e a distância de cada observação. Se não houver vínculo na janela padrão, uma observação anterior de mais de 60 e até 120 minutos aparece como contexto adicional. Ela não preenche a lacuna original. Depois, em **Impacto**, teste o cenário **Otimista** e decida se vale expandir, corrigir ou interromper o ensaio. Baixe o resumo JSON com as duas alegações e o histórico da sessão antes de reiniciar.

O exercício roda no navegador sem cadastro nem instalação. A fonte, os bilhetes, os papéis e as projeções financeiras são fictícios. Confirmar um vínculo registra a revisão da evidência do voo. A causa e eventual direito do passageiro continuam em aberto.

[Manual, arquitetura e instalação local](demo/README.md#português) · [Fila no celular](demo/queue-390.png) · [Histórico de versões](CHANGELOG.md) · [Créditos e licenças](CREDITS.md)

## Decisões do projeto

Maria Beatriz Paschoal aprovou o sistema visual Onda e exigiu revisão humana dos vínculos e um limite explícito para conclusões sobre a causa. O Codex implementou a simulação, escreveu a documentação e executou os testes.

## Edições anteriores

- [DEMO-01 1.2.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-2/) · [Código e documentação](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01-v1-2)
- [DEMO-01 1.1.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-1/) · [Código e documentação](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01-v1-1)
- [DEMO-01 1.0.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [Código e documentação](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01)
- [Consulta de voos históricos 2.1](https://mbpaschoal.github.io/flight-evidence-ai/) · [Dados, método e instalação do FastAPI](https://github.com/mbpaschoal/flight-evidence-ai/blob/main/README.pt-BR.md)
