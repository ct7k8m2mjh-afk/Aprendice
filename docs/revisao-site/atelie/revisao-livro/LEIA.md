# Revisão em livro (Matemática): estrutura aprovada pelo dono

Decisão do dono na página de aprovação (13/12/2026): **Sim** para "O livro com mapa e aula em passos" (`rev-estrutura-unificada`).
Antes disso (12/12): Sim para o livro aberto, a aula em passos e o mapa do capítulo; Não para o laboratório e o caderno ("textos").
Comentário dele sobre o mapa: os textos estavam parecidos demais e não deixavam claro por onde começar a leitura.

## O que é
- Entrada: mapa do capítulo com um único ponto de partida ("Começar pelo começo"); paradas só com número e título.
- Lição: livro em página dupla; a pergunta primeiro, um parágrafo por vez, figura animada na página ao lado, exemplo escrito à mão passo a passo.
- Fecho de cada parada: "Guarde", "Cuidado", "Entendi" ou "Ainda não" (pintam o mapa).
- "Errei uma questão" acende o caminho até a parada da dúvida. Fim: "Confira se entendeu" e "Folha de véspera".

## No site (13/12/2026)
Levada ao site em Matemática: `/m/mat/geral` abre o livro (as outras matérias continuam na tela de tópicos). O capítulo "Ciclo trigonométrico e arcos" (M10.4) está completo; os outros 112 tópicos abrem no mesmo livro com o resumo da revisão geral. Só computador (1280 e 1440). Ainda não publicado no link público.
- Código: `app/src/telas/RevisaoLivro.tsx`, `app/src/ui/revisao-livro/`, `app/src/estilo/livro.css`, regras em `app/src/logica/revisaoLivro.ts`; testes em `app/src/testes/revisaoLivro.test.ts`.
- Conteúdo em dados: `docs/revisao/mat/licoes/M10.4.json`, formato em `docs/revisao/FORMATO-LICAO.md`.
- Extras aprovados pelo dono em 13/12/2026 e já no site: marca-texto do aluno (vai para a Folha de véspera) e o palpite escrito na pergunta (volta no fecho). Não entram: "Só 5 minutos" (Não) e o mapa da matéria inteira (aprovado, com desenho novo a propor).

- Decisão aberta para o dono: tela inteira sem o menu do site (como o protótipo; é o padrão) ou o livro dentro da casca, com o menu à vista. A segunda está pronta para comparar, só pelo endereço: `/m/mat/geral?menu=1`.

## Protótipo (referência visual)
`prototipo/v2-unificada/index.html` (abre por file://) com o kit em `prototipo/kit/`:
`conteudo.js` (lição M10.4, Ciclo trigonométrico e arcos, conferida pela lente de fatos em 12/12), `ciclo.js` (figura animada), `indice.js` (índice real de `docs/revisao/mat/geral.json`), `base.css`.

## Pendências
- Lacunas de conteúdo do capítulo apontadas pela lente de fatos: redução e côngruos em radianos com exemplo; caminho de volta (valor → ângulos); simetrias (arco negativo, suplementares, complementares); tangente no ciclo; secante, cossecante e cotangente; uso de −1 ≤ sen x ≤ 1; arcos em radianos sem π; aplicações de comprimento de arco.
- Pergunta aberta na página de aprovação: o fundo padrão (`fundo-padrao`).
- Só computador foi desenhado e feito; celular e tablet ficam para quando o dono retomar (regra "Só computador, por enquanto").
- Lições dos outros 112 tópicos de Matemática: a escrever, cada uma passando pelas lentes (princípio 3).

## Decisões de 13/12/2026 (página de aprovação)
- Livro em **tela inteira** (sem o menu lateral do site): `rev-livro-menu`, escolha "Tela inteira". O modo alternativo `?menu=1` foi só para a comparação e sai do código.
- Mapa da matéria inteira: desenho **Tabuleiro** (`rev-mapa-materia`, escolha "Tabuleiro"). Protótipo em `prototipo-tabuleiro/t2-tabuleiro/index.html` (kit em `prototipo-tabuleiro/kit/`: `materia.js` agrupa os capítulos em 6 áreas, une os nomes repetidos do índice e faz a busca). O progresso do protótipo é de exemplo; no site vem do progresso real do aluno.
- Extras: marca-texto e palpite entram (Sim); "Só 5 minutos" não entra (Não, "está confuso").
