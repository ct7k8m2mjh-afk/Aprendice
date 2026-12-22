# Estado — Designer Início

Atualizado: 2026-12-09 (Brasília). Sessão: session_01Tq253VaC4ieHPkvMfWnEj4.

## Feito
- Primeiro turno: leitura obrigatória, ambiente pronto (npm ci, converte.py sem mexer em arquivo versionado, tsc sem erro), envio testado (`push --dry-run` ok).
- Uso real do Início no ar e na build local: conta nova, conta com histórico (187 respostas em 3 semanas, 61 vencidas), véspera da prova (data do aluno amanhã); 1440 e 1280 claro/escuro, 768 e 390 por dentro. Sem rolagem lateral, console sem erro.
- `/inicio/revisar` percorrido até o fim (5 questões, mat → bio) e volta a `#/`: ok.
- `acessibilidade.cjs /` na build local: nenhum problema.
- Base dos testes (com conteúdo gerado pelo converte.py): tsc sem erro; vitest 1.301 passam, 4 falham, todos em `fracaoPassada10` (falha conhecida).
- Leitura curta enviada à coordenação.

## Página de aprovação
- ArtifactData em YXDSWvB8uX5SJZXvydZaua: "no such artifact or no access" (igual à coordenação). Nada publicado.

## Propostas abertas
- 22/12, rodada 13 (Aaron sobre a rodada 12: "não gostei. Faz de novo... mais uma opção assim 2D e eu quero uma opção 3D com o modelo de camaleão que você já tinha usado antes"): no topo de "Alterações Aaron" (versão 46), a pista refeita em duas opções, trocadas por botão no quadro. 2D: ilustração no traço dos flashcards que passa enquanto o camaleão (4 poses desenhadas a partir do modelo 3D) corre. 3D: cenário de massinha com o camaleão 3D do tutorial (`cam3d.js` + `camaleao-modelo.js`, WebGL) seguindo o asfalto; sem WebGL aparece um aviso e as bandeiras ficam prontas. Corre uma vez e para; com "reduzir movimento", tudo pronto e parado. Arquivos: `inicio-pro13.html`, `inicio/pro13.html`, `inicio/pista/*`. Resposta (2D, 3D ou nenhuma + jeito do título) em `prototipos/inicio-op2-13`. Imagens: Nano Banana 2 pelo Higgsfield, 6 imagens, 12 créditos (teto declarado: 40); o plugin do Google falhou por falta de crédito na conta (RESOURCE_EXHAUSTED). Conferido em 1440 e 1280, claro e escuro, corrida natural do início ao fim e depois de trocar de modo. Nada no site nem no ramo.
- 22/12, rodada 12 (pedido direto do Aaron): no topo de "Alterações Aaron" (versão 45), "Meus resultados" volta ao Início como pista de corrida em 2D (traço dos flashcards): o camaleão (redesenhado em 2D a partir do 3D do tutorial) corre uma vez, levanta uma bandeirinha com a nota de cada simulado e para antes da chegada (a prova-alvo); clique nele = pulo; outro camaleão espia a caixa do plano e segue o mouse com os olhos. Com "reduzir movimento": tudo pronto e parado. Arquivos: `inicio-pro12.html`, `inicio/pro12.html`. Resposta (pista + jeito do título) em `prototipos/inicio-op2-12`. A tela Simulados da prévia continua com os bilhetes e o desempenho. Nada no site nem no ramo.
- 22/12, rodada 11 (pedido direto): resposta da rodada 10 = Opção A (matéria e depois o tema, na tela inicial), gravada em `prototipos/inicio-op2-10`; a proposta passa a usar só a A. Nova proposta no topo de "Alterações Aaron" (versão 44): fundo oficial do site (`fundo.css`: fibra, aguada lima, "A" no canto) sem o nome "Aprendice" no meio; títulos em 3 jeitos para escolher (com ícone, em dois tons, com serifa Literata — a serifa troca a fonte dos títulos, que o CLAUDE.md fixa em Inter Tight: só com o Sim do dono); "Seu desempenho" e "Meus resultados" saem do Início para uma tela Simulados na prévia (juntar depois com "Alterações simulado Aaron"). Resposta em `prototipos/inicio-op2-11`. A seção da rodada 10 saiu da página (respondida).
- 22/12 (pedido direto nesta sessão): no artefato "Alterações Aaron" (MyqTbkWqkEFgJiA9go1gci, versão 43) entrou no topo a proposta "Aba Início: títulos dentro das caixas e ícones menores" (`inicio-pro10.html` + `inicio/pro10.html`, a partir da rodada 9): títulos de Continue, Plano, Meta e Preparação dentro das caixas; ícones das matérias 74→46 px; caixa Continuar mais baixa; "Meus resultados" sai do Início (vai para Simulados, a trabalhar depois). Resposta guardada em `prototipos/inicio-op2-10`. Nada no site nem na branch.
- Regra de 11/12 (coordenação): só computador (1440 e 1280, claro e escuro) em propostas, protótipos, conferências e revisões; nada de 390/768 nem @media de celular; o que já existe de celular fica como está. Aplicado: o @media de celular saiu do patch da ini-1 (design-propostas f55adb59); a ini-3 não tem @media (a rolagem da faixa de abas só age quando as abas não cabem).
- Ordem da coordenação (09/12): não montar pacotes novos; esperar a página de aprovação.
- `ini-1-proximo-passo` — pronta em `design-propostas/propostas/ini-1-proximo-passo/` (commit 6d1f0639), esperando a página de aprovação. Inclui a porta ao Treino geral para o aluno novo (parte da ini-2). Código só no patch (`mudanca.patch`); nada na branch do site. Com o Sim: aplicar o patch + atualizar DESIGN.md (Início, Revisão de hoje) no mesmo commit.
- `ini-3-prova-proxima` — pronta em `design-propostas/propostas/ini-3-prova-proxima/`; entra na página só depois da resposta à ini-1. Código só no patch (inclui o teste `provaMaisProxima.test.ts`).
- `ini-2-treino-geral` (porta para quem já estuda): em espera, a coordenação decide depois da resposta à ini-1.
- Item futuro (coordenação, 09/12): prova sem data na tabela aparece sem ano no título ("Unicamp"); a Unicamp lista "2027" entre os anos de simulado e quebra em muitas linhas.
- Registrados, sem mexer: destino de "Dias seguidos" (coordenação pergunta ao dono); "1 de 3" e menu acendendo Revisão em /inicio/revisar (decisão pendente 2).

## Ideias guardadas (não fazer sem ordem)
- Aluno novo / sem revisão: o Início não diz o que fazer hoje (0, "tudo em dia", seta leva à aba Revisão). `ondeParou()` existe em `Inicio.tsx` e não é usado.
- Treino geral do Início (`/treino-geral`, pedido de 06/11) sem nenhuma porta no site.
- "Dias seguidos" e a seta sem revisão levam a `/revisao` (aba só de teoria desde 07/12).
- Em `/inicio/revisar` o menu acende "Revisão" e o topo diz "Revisão · ... 1 de 3" (por matéria, não do total do dia). Liga-se à decisão pendente do título.
- Véspera: o Início ainda empurra revisão longa (47 min de 61) sem modo véspera.
- Só celular (regra 4.3): 390, "Filosofia e Sociologia" cortado em "Sociolo" no Seu desempenho. 768: tema segue claro com o aparelho no escuro (casca, não é meu).

## Decisões do dono pendentes
1. Lugar da lista de questões marcadas (sugestão: Início).
2. Título "Revisão" no topo da questão vinda da Revisão de hoje.
3. Cartão de provas abrir na prova mais próxima.

## Armadilhas novas
- Estado injetado no teste precisa do `estadoMateriaVazio()` completo, senão o Início quebra (`Object.values` de undefined). Só no teste; nenhum aluno real tem esse formato.
- Conta nova tem região pela prova-alvo: para criar fila vencida no teste, use questões da região certa (`nac` para ENEM).
