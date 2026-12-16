# Como cada flashcard de uma palavra é feito e conferido (amostra 16/12/2026)

Amostra: 10 cartões de Física e 10 de História, escolhidos nos temas que mais caem no banco (Fís: Eletricidade 4,
Termologia 3, Cinemática 2, Ondas 1; His: República 4, Colônia 2, Idade Média 2, Guerra Fria 2), começando pelos
de maior peso. Resultado: `final.json` (20 cartões refeitos, 1 trocado por outro do mesmo conteúdo, 0 removidos).

## Passo a passo
1. **Escritor** (especialista da matéria): reescreve o cartão com o mesmo id. Pergunta curta (todas ficaram entre 27
   e 83 caracteres), resposta de uma palavra, palavra composta ou número com unidade. Cartão que não cabe numa
   palavra é trocado por outro do mesmo conteúdo; se nem assim, sai.
2. **Lente de fatos** (outro agente): responde à pergunta ANTES de ver o verso, refaz cada conta, confere datas e
   nomes, abre a fonte e completa as formas aceitas.
3. **Lente didática + lente de ambiguidade** (outro agente): corta o que não ajuda a memorizar e tenta achar uma
   segunda resposta certa para cada pergunta. Achou duas (his-d007: "terra"; his-d015: "açúcar") e as perguntas foram
   reescritas.
4. **Lente de fatos de novo** em tudo que mudou: além de reler, testou cada resposta no corretor local do site com a
   resposta certa e com os erros típicos, e tirou formas aceitas que deixavam um erro passar.

## Formato (o mesmo de hoje; só o conteúdo muda)
`id, mod, sub, tipo, peso` iguais · `frente` = pergunta · `verso` = só a resposta · `essencial` = [a palavra] ·
`aceita` = formas equivalentes certas · `erro_comum` = uma frase curta · `exemplo` só quando ajuda · `fonte`.

## No lote completo
Mesmas etapas, pela API em Batches (escritor Sonnet, lentes Opus), com teto de US$ 25 e o gasto registrado em
`fabrica_saida/gastos.csv`. A amostra rodou com agentes do Claude Code porque este ambiente não tem a chave da API.
