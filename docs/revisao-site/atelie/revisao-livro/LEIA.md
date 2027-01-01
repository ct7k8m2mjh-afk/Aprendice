# Revisão em livro (Matemática): estrutura aprovada pelo dono

> **Aviso de 31/12/2026.** Os 113 tópicos de Matemática estão escritos: 112 em folhas (283 páginas, `docs/revisao/mat/folhas/`) e M10.4 em lição (`docs/revisao/mat/licoes/M10.4.json`). As linhas abaixo que falam nos "outros 112 tópicos" são registro de 13/12/2026. O que vale hoje na Revisão: `docs/revisao/LEIA.md`.

Decisão do dono na página de aprovação (13/12/2026): **Sim** para "O livro com mapa e aula em passos" (`rev-estrutura-unificada`).
Antes disso (12/12): Sim para o livro aberto, a aula em passos e o mapa do capítulo; Não para o laboratório e o caderno ("textos").
Comentário dele sobre o mapa: os textos estavam parecidos demais e não deixavam claro por onde começar a leitura.

## O que é
- Entrada: mapa do capítulo com um único ponto de partida ("Começar pelo começo"); paradas só com número e título.
- Lição: livro em página dupla; a pergunta primeiro, um parágrafo por vez, figura animada na página ao lado, exemplo escrito à mão passo a passo.
- Fecho de cada parada: "Guarde", "Cuidado", "Entendi" ou "Ainda não" (pintam o mapa). (Dono, 21/12/2026: saem "Entendi" e "Ainda não", e o progresso vira "parada lida"; regra R9 em `fichario/PLANO.md`. Os dois continuam no site até o Fichário ser montado.)
- "Errei uma questão" acende o caminho até a parada da dúvida. Fim: "Confira se entendeu" e "Folha de véspera".

## No site (13/12/2026)
Levada ao site em Matemática: `/m/mat/geral` abre o livro (as outras matérias continuam na tela de tópicos). O capítulo "Ciclo trigonométrico e arcos" (M10.4) está completo; os outros 112 tópicos abrem no mesmo livro com o resumo da revisão geral. Só computador (1280 e 1440). No link público desde 15/12/2026.
- Código: `app/src/telas/RevisaoLivro.tsx`, `app/src/ui/revisao-livro/`, `app/src/estilo/livro.css`, regras em `app/src/logica/revisaoLivro.ts`; testes em `app/src/testes/revisaoLivro.test.ts`.
- Conteúdo em dados: `docs/revisao/mat/licoes/M10.4.json`, formato em `docs/revisao/FORMATO-LICAO.md`.
- Extras aprovados pelo dono em 13/12/2026 e já no site: marca-texto do aluno (vai para a Folha de véspera) e o palpite escrito na pergunta (volta no fecho). Não entra: "Só 5 minutos" (Não). O mapa da matéria inteira entrou com o desenho Tabuleiro (abaixo).

- Entrada pela aba Revisão (comando do dono, 16/12/2026): o botão "Revisar" da matéria que tem livro abre direto no tabuleiro "A matéria inteira" (`/m/<m>/geral/materia`), para o aluno ver de cima tudo o que precisa revisar; as matérias sem livro seguem na revisão geral de antes.
- Tela inteira, sem o menu do site (decisão do dono, 13/12/2026). O modo de comparação `?menu=1` saiu do código.
- **A matéria inteira (tabuleiro)** em `/m/mat/geral/materia`: `telas/MateriaInteira.tsx`, `ui/revisao-livro/Tabuleiro.tsx`, regras em `logica/materiaInteira.ts` (áreas, união dos nomes do índice, progresso, casa atual, busca), testes em `app/src/testes/materiaInteira.test.ts`. Capítulos e tópicos = o índice da revisão (o mesmo do sumário). Progresso real: tópico estudado = "Marcar como lido" no resumo ou lição com todas as paradas em "Entendi"; casa atual = a do último tópico aberto no livro (sem histórico, a primeira). Acesso: botão "A matéria inteira" no topo do livro, ao lado de "Sumário do livro", no mapa do capítulo, no resumo de tópico sem lição e no sumário (o protótipo do mapa do capítulo não tinha esse acesso; ficou no lugar simétrico ao "Voltar ao capítulo" do tabuleiro).
  - Diferenças do protótipo: o topo é o do livro (migalha com a seta "‹ Revisão", busca à direita em 1280); o 6.º tom de área ficou um pouco mais escuro no claro (#1A6CBF no lugar de #1E78D2) e o número da casa começada puxa para a tinta, para o contraste de 4,5:1; nomes compridos de capítulo no centro descem de tamanho e quebram em duas linhas (o protótipo só mostrou Trigonometria) e o botão "Continuar em" quebra junto; a casa atual fora do lado direito leva o peão dentro da casa (cima e baixo) ou à direita dela (lado esquerdo); em 1366×657 a mesa fica mais justa e cabe sem cortar (o protótipo cortava o pé); os tópicos da carta são links (abrem o tópico no livro) e a busca casa por palavra inteira ou começo de palavra, como o sumário.

## Protótipo (referência visual)
`prototipo/v2-unificada/index.html` (abre por file://) com o kit em `prototipo/kit/`:
`conteudo.js` (lição M10.4, Ciclo trigonométrico e arcos, conferida pela lente de fatos em 12/12), `ciclo.js` (figura animada), `indice.js` (índice real de `docs/revisao/mat/geral.json`), `base.css`.

## Pendências
- Lacunas de conteúdo do capítulo apontadas pela lente de fatos: redução e côngruos em radianos com exemplo; caminho de volta (valor → ângulos); simetrias (arco negativo, suplementares, complementares); tangente no ciclo; secante, cossecante e cotangente; uso de −1 ≤ sen x ≤ 1; arcos em radianos sem π; aplicações de comprimento de arco.
- Fundo (resolvido em 13/12/2026): o dono recusou `fundo-padrao` e aprovou `fundo-a`, opção fA2 (`DESIGN.md`, "Fundo de todas as abas").
- Só computador foi desenhado e feito; celular e tablet ficam para quando o dono retomar (regra "Só computador, por enquanto").
- Lições dos outros 112 tópicos de Matemática: a escrever, cada uma passando pelas lentes (princípio 3).

## Decisões de 13/12/2026 (página de aprovação)
- Livro em **tela inteira** (sem o menu lateral do site): `rev-livro-menu`, escolha "Tela inteira". O modo alternativo `?menu=1` foi só para a comparação e saiu do código (13/12/2026).
- Mapa da matéria inteira: desenho **Tabuleiro** (`rev-mapa-materia`, escolha "Tabuleiro"). Protótipo em `prototipo-tabuleiro/t2-tabuleiro/index.html` (kit em `prototipo-tabuleiro/kit/`: `materia.js` agrupa os capítulos em 6 áreas, une os nomes repetidos do índice e faz a busca). O progresso do protótipo é de exemplo; no site vem do progresso real do aluno.
- Extras: marca-texto e palpite entram (Sim); "Só 5 minutos" não entra (Não, "está confuso").
