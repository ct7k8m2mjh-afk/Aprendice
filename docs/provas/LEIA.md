# Provas: o que é vivo, o que parou e o que é retrato

Índice de 31/12/2026. Antes de baixar ou procurar uma prova, olhe `app/conteudo-fonte/provas/`: é a lista de verdade (415 pastas de prova em 31/12/2026, cada uma com o seu `prova.json`).

## Vivos (ganharam linha em dezembro de 2026)
- `prints-refeitos.md`: prints refeitos do PDF oficial. Última linha em 31/12/2026.
- `numero-no-print.md`: como o número da questão sai do print e as conferências feitas. Última mudança em 22/12/2026.

## Parados (continuam valendo, sem linha nova desde novembro de 2026)
- `gabaritos-corrigidos.md` (até 12/11/2026) e `reclassificacoes.md` (até 20/11/2026): toda letra trocada e toda troca de conteúdo ganham linha neles. O que ainda falta lançar neles está na tabela de recados de `docs/resolucoes/COORDENACAO.md`.
- `origem-vunesp.md` (até 12/11/2026) e `ORIGEM-DRIVE-saocamilo-santacasa-unesp.md` (até 27/11/2026): de onde veio cada caderno e cada gabarito.
- `baixar-a-mao.md` (até 13/11/2026) e `ARTEFATO-PROVAS.md` (19/11/2026): a lista que o dono marca e como manter o artefato "Provas para baixar".
- `nivel-tri.md` (11/11/2026): como o nível das questões do ENEM sai da dificuldade oficial do INEP.

## Retratos (situação de um dia; não é estado de hoje)
- `cobertura.md`: 09 a 11/11/2026.
- `inventario-privadas.md`, `inventario-publicas-1.md` e `inventario-publicas-2.md`: levantamento de 05 e 06/11/2026.
- `lote2-pendencias.md` e `formatos-pendentes.md`: 06/11/2026.
- `triagem-questoes-site.md`: 06 a 13/11/2026. São as questões de sites didáticos, que não aparecem no site.
- `faltantes-por-ano.md`: rodada de 11 e 12/11/2026.
- `recorte-borda-enem-2026-12-07.md`: 07/12/2026.

Os arquivos `.json` desta pasta são lidos por programas: `app/scripts/converte.py` lê `triagem-questoes-site.json`, que é gerado por `app/scripts/triagem_site.py`; este lê os três `inventario-*.json`.
