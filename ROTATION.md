# Aircraft continuity · Continuidade de aeronave

[ANAC source and reuse terms](CREDITS.md) · [Offline code](rotation_study.py) · [Synthetic controls](test_rotation_study.py)

|January 2024 · SBEG ↔ SBGR · VRA N|Count|
|---|---:|
|Scheduled legs / Etapas previstas|319|
|Cancelled, excluded / Canceladas, excluídas|4|
|Operated / Realizadas|315|
|No unique matching departure / Sem partida única correspondente|3|
|Unique departure with selected registration / Partida única com matrícula selecionada|312|
|Candidate previous local landing / Pouso local anterior candidato|311|

## Como reproduzir

Baixe o CSV de movimentos da ANAC de janeiro de 2024 indicado nos créditos para uma pasta externa. Com Python 3.12 e os fusos do sistema, execute o comando abaixo. O arquivo de 33.708.604 bytes precisa coincidir com o SHA-256 registrado no código. A saída contém somente contagens.

```sh
python rotation_study.py /path/to/Movimentacoes_Aeroportuarias_202401.csv
python -m unittest test_rotation_study test_depth
```

O VRA usa horário de Brasília. O RIMA usa hora local. Para cada voo realizado, exija uma única partida com aeroporto, outro aeroporto, operadora, número literal e hora prevista correspondentes. O DI distingue voos no VRA e não está no CSV de movimentos. Chaves reduzidas ambíguas ficam fora. O filtro aceita apenas marcas com cinco letras iniciadas por PP, PR, PS, PT ou PU.

Para essa matrícula e aeroporto, procure o último movimento anterior ao descalço pela hora local de calço ou descalço. Exija pouso e instantes únicos. Empate, partida intermediária ou fronteira sem histórico impedem o vínculo. O número de movimentos candidatos não é uma taxa de acerto. O CSV público não apresenta COD_RIMA. Escalas técnicas, desvios, lacunas e atrasos de reporte impedem confirmar a sequência integral. Não equiparamos toque, calço e chegada do VRA. A demonstração mantém a rotação real em aberto.

## Reproduction and limits

Save the January airport movement CSV linked in the credits outside the repository. Run the commands above. The offline check pins size and digest and prints counts only.

Match operated VRA flights converted from Brasilia time to a single local RIMA departure by airport pair, operator, literal number and scheduled time. Reject ambiguous reduced keys because DI is unavailable in the movement CSV. Keep five-letter marks starting with PP, PR, PS, PT or PU. Within each airport and mark, require a unique departure block time and a unique previous local movement recorded as a landing by block time. An intervening departure or tie prevents a link.

These are candidates, not verified rotations or a measure of accuracy. The public file lacks COD_RIMA. Missing reports, month boundaries, technical stops and diversions can obscure continuity. Touchdown, block time and VRA arrival are distinct. No individual movement or registration is added to a case. Causation remains open.
