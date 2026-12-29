# Revisão 38 — aba Início (pro37.html) — função e programação

Alvo: `http://127.0.0.1:8998/inicio/pro37.html?jeito=a&aluno=ativo|novo`, Chromium (Playwright), 1440x900 e 1280x800, tema claro (escuro só nos estados do axe e do Tab).
Nada foi alterado fora de `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/`. Todas as provas (prints, JSON, scripts `t01`…`t25.cjs`) estão nessa pasta.
Cada achado GRAVE e MÉDIO foi reproduzido pelo menos duas vezes, em contextos de navegador novos (script `t20.cjs` é a segunda passada).

---

## ACHADOS GRAVES

### G1. Com 3 ou 4 tarefas no plano, o "x" (Tirar do plano) some do cartão; com o plano cheio o aluno não consegue mais mexer no plano com o mouse
1. O que: o botão "x" do cartão aberto fica fora da área visível do cartão. Em 1440 px, com 3 e com 4 tarefas, 0 de 44 px do botão aparecem, em todos os cartões. Em 1280 px, com 4 tarefas, aparecem só 17 de 44 px (o centro do botão cai no vão entre cartões); com 3 tarefas, 41 de 44. Com 4 tarefas o "Adicionar" também some (plano cheio), então em 1440 não sobra nenhum jeito de tirar ou trocar tarefa com o mouse. Pelo teclado o "x" ainda recebe foco, mas ao receber o navegador rola o conteúdo do cartão 80 px para o lado (o desenho da matéria fica cortado à esquerda) e ele continua deslocado depois que o foco sai.
2. Onde e passos: Início, perfil ativo ou novo. "Monte seu plano de estudos" → Matemática → um tema → "Adicionar" → outra matéria e tema → repetir até 3 (ou 4) tarefas. Olhar o canto de cima à direita do cartão aberto: não há "x". Tab até depois de "Marcar como feita": o cartão dá um tranco para a esquerda.
3. Prova: medidas de `t18.cjs`, `t19.cjs` e `t20.cjs A` — 1440/3 tarefas: cartão 276..952, "x" em 953..997; 1440/4 tarefas: cartão 756..1408, "x" em 1433..1477 (passa até da janela); `document.elementFromPoint` no centro do "x" devolve a aba do cartão vizinho, o botão "Adicionar" ou o fundo. Com 1 e 2 tarefas o "x" está inteiro (44 de 44). Prints: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s20_A_1440_3tarefas.png` (sem "x"), `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s18_plano4_1440.png` (4 tarefas, sem "x" e sem "Adicionar"), `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s18_plano1_1440.png` (1 tarefa, "x" à vista, para comparar), `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s20_A_1440_foco_no_x.png` (foco no "x": conteúdo rolado 80 px, livros cortados à esquerda).
4. Gravidade: GRAVE.
5. Causa provável e conserto: no script principal, a função `mede()` do plano calcula `--bp-l` (largura do miolo `.bp-corpo`) como se todas as colunas fechadas dividissem o espaço por `flex` (`(fila.clientWidth - g*(COLS-1)) * cresce/(cresce+COLS-1)` → 730 px em 1440, 576 px em 1280), mas o CSS da rodada 16 dá largura mínima aos cartões fechados (`min-width` 148 px em 1440, 132 px em 1280) e 124 px ao "Adicionar"; o cartão aberto real tem 676 px (3 tarefas) ou 652 px (4 tarefas). O miolo fica mais largo que o cartão (`overflow: hidden`) e o "x" (`position:absolute; right:10px` dentro do miolo) cai fora. Conserto: calcular `--bp-l` pela largura real final do cartão aberto (largura da fila menos os vãos, menos `(NT-1)` vezes a largura mínima dos fechados, menos o "Adicionar"), ou prender o "x" ao `.bp-p` em vez do `.bp-corpo`; e trocar `overflow:hidden` por `overflow:clip` no `.bp-p` para o foco não rolar o cartão.

### G2. "Marcar como feita" rouba o foco 1,5 s depois, de onde quer que o aluno esteja
1. O que: 1,5 s depois de marcar uma tarefa como feita (plano com 2 ou mais), o código abre a próxima tarefa e força o foco no "Marcar como feita" dela, mesmo que o aluno já esteja digitando em outro lugar. O que ele digita depois disso se perde; como o foco fica num botão "Marcar como feita", um Espaço ou Enter digitado nessa hora marcaria uma tarefa que ele não tocou (dedução pelo foco, não testei essa tecla). Acontece até com a busca do topo aberta (janela modal): o foco vai para um botão atrás dela.
2. Onde e passos: perfil ativo, plano com 2 tarefas. Clicar "Marcar como feita"; em seguida clicar "Mudar" na Meta da semana, clicar no campo "Outro", digitar "1", esperar 2 s, digitar "20". Ou: marcar como feita, Ctrl K, digitar "ge", esperar 2 s, digitar "netica".
3. Prova (`t08.cjs` 5c/5d e `t20.cjs B`, duas passadas iguais): campo da meta fica com "1" e o foco está em `button.pz-feito "Marcar como feita"` do outro cartão; campo da busca fica com "ge", busca ainda aberta, foco no mesmo botão, atrás do diálogo `aria-modal`.
4. Gravidade: GRAVE.
5. Causa provável e conserto: no script principal, no clique de `.pz-feito`: `setTimeout(() => { if (vivo && atual === i) { vai(j, false); $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 1500)`. Só mover o foco se, na hora, `document.activeElement` ainda for o botão clicado (ou estiver dentro do mesmo cartão); senão só trocar o cartão.

---

## ACHADOS MÉDIOS

### M1. A passagem automática do plano continua correndo por baixo da tela de destino; na volta o foco cai no `<body>`
1. O que: com uma tela de destino aberta ("Aqui será a tela de questões" etc.) o plano escondido continua trocando de cartão a cada 10 s. Ao voltar, o cartão aberto já é outro, o "Começar" que o aluno clicou está num cartão inerte e o foco vai para o `<body>` (o próximo Tab recomeça do topo).
2. Passos: plano com 2 tarefas → Enter em "Começar" → esperar 11 s na tela de destino → Enter em "Voltar ao Início".
3. Prova (`t08.cjs` e `t20.cjs C`): abriu `qui|Q02` (`atual` 1); após 11,5 s na rota `q/qui|Q02`, `__bp.estado()` = `{atual:0, prog:0.19}`; de volta: foco `BODY`, cartão aberto `mat|M01`, botão de origem dentro de `[inert]`. Voltando em menos de 10 s o foco volta certo para "Começar".
4. Gravidade: MÉDIO.
5. Causa e conserto: o laço `quadro` (requestAnimationFrame) só para com `pausado || dentro || comFoco || document.hidden || feitas.size >= NT || NT < 2`; falta parar quando a `.conteudo` do Início está `hidden` (rota diferente de ""). `foco28()` devolve o elemento guardado só se ele ainda estiver visível e fora de `[inert]`; quando não, cair no botão principal do cartão aberto em vez do `<body>`.

### M2. Logo depois da troca automática, o toque cai em outro botão (corrida do "Começar")
1. O que: o botão que estava debaixo do dedo muda de dono quando o cartão troca sozinho. Plano de 2 tarefas: toque mirando o "Começar" da tarefa aberta, chegando de 150 a 700 ms depois da troca, marca como feita a OUTRA tarefa. Plano de 4: o toque mirando "Começar" ou "Marcar como feita" reabre o cartão antigo (0 a 150 ms) ou abre o cartão de outra matéria (350 ms em diante); pela geometria, no lugar do "Marcar como feita" do cartão i fica o "Começar" do cartão i+1 depois da transição (0,65 s). Com mouse não acontece (o ponteiro em cima da fila pausa a contagem) nem com foco de teclado dentro do plano; acontece com toque (notebook com tela de toque).
2. Passos: contexto com toque, plano de 2 tarefas, esperar a troca automática e tocar no ponto onde estava o "Começar".
3. Prova (`t13b.cjs`, 15 contextos novos; `t13.cjs` para a geometria em 1440 e 1280): plano-2, toque 150/350/500/700 ms depois da troca → `feitas: ["mat|M01"]` com o aluno mirando o "Começar" de `qui|Q02`; toque a 0 ms → cai na aba do cartão antigo, nada começa.
4. Gravidade: MÉDIO (só toque; registrei porque o brief perguntou da corrida).
5. Causa e conserto: os botões vivem dentro do cartão que muda de largura e posição (`flex-grow .65s`). Conserto: pausar a passagem em `pointerdown`/`touchstart` em qualquer ponto da fila e ignorar ativação nos ~700 ms seguintes a uma troca automática; ou manter "Começar" e "Marcar como feita" numa posição fixa da fila.

### M3. Com duas ou mais provas, a aba da prova não escolhida não é alcançável pelo teclado
1. O que: as abas (`role="tab"`) usam `tabindex` alternado (escolhida 0, outras -1) mas não tratam setas, Home nem End. Quem usa teclado não consegue voltar para a outra prova. A lista do "+" também não resolve: a prova já posta aparece "(já está)" com `aria-disabled`.
2. Passos: ativo → "+" → ENEM. Tab passa por "ENEM" e vai direto ao "+"; setas na aba não fazem nada.
3. Prova (`t14.cjs a` e `t20.cjs F`): ordem do Tab depois do perfil: `ENEM`, `+`, `2025`, `2024`; depois de ←, →, Home, End o foco e a prova continuam em ENEM; `#in2-aba-unesp.tabIndex = -1`. De quebra: o painel `#in2-ingresso` tem sempre `aria-labelledby="in2-aba-unesp"` (lê "Unesp" com a ENEM na tela) e, no perfil ativo, a aba ENEM não tem `id`.
4. Gravidade: MÉDIO.
5. Conserto: tratar ArrowLeft/ArrowRight/Home/End na `.in2-abas-l` (mover foco e escolher) ou deixar todas as abas com `tabindex=0`; atualizar `aria-labelledby` do painel para a aba escolhida.

### M4. O foco não volta para onde estava em vários caminhos
1. O que e prova (`t14.cjs`, `t20.cjs D e G`, `t22.cjs`, 1440 e 1280):
   - "Continuar" (Enter) → "Voltar ao Início" (Enter): foco vai para o item "Início" do menu lateral, não para o "Continuar". Mesma coisa ao abrir algo pela busca do topo e voltar, pelo menu lateral (Matemática etc.) e pelo botão "Simulado" da prova sem simulado (UFRGS). Nos outros 7 caminhos testados (ano, Inscrição, Flashcards, Ver todas, Treinar, Começar, bandeira) o foco volta certo.
   - Esc na lista do "+" (provas): foco no `<body>`. Esc no painel "Meu perfil": foco no `<body>`.
   - Painel "Meu perfil" aberto + Tab: foco no `<body>` e o painel continua aberto; lista do "+" aberta + Tab: o foco passeia pela página com a lista aberta.
   - Aluno novo escolhendo a prova pelo teclado: ENEM, Unesp, UFPR, UFU e a busca (Enter) deixam o foco no `<body>`; Fuvest, Unicamp e UERJ levam ao botão "2027".
   - "Meu perfil" é `<a href="#/perfil">` que se comporta como botão (`aria-expanded`): Espaço não abre o painel e rola a página 787 px.
2. Gravidade: MÉDIO (o conjunto; cada item sozinho é leve).
3. Causa e conserto: (a) o clique no "Continuar" (rodada 33) é repassado para o botão antigo escondido `.nv-tecla-x` (`velho.click()`), então a rodada 28 guarda como "último" um elemento sem caixa e `foco28()` cai no menu — guardar o `.c33-vai`; para a busca, guardar o elemento que tinha foco antes de abrir a busca. (b) `fechaPerfil14()` e `fechaProvas14()` removem o painel sem devolver o foco ao botão que abriu — devolver; fechar o painel quando o foco sai dele (`focusout`). (c) depois de escolher a prova, focar sempre o mesmo alvo (a aba da prova ou o primeiro ano), mesmo quando o primeiro botão de ano está `hidden`. (d) trocar o `<a>` do perfil por `<button>`.

### M5. "Pular para o conteúdo" é invisível quando recebe o foco
1. O que: o primeiro Tab da página cai num link que não aparece (1x1 px, `clip: rect(0,0,0,0)`); para quem enxerga, o foco "some". Funciona (Enter leva a `#principal`), só não se vê.
2. Prova: `t05.cjs` (diferença de pixels com e sem foco = 0 no ativo 1440 claro, no novo 1440 claro e no ativo 1280 escuro) e `t20.cjs E` (caixa 1x1, `clip: rect(0px, 0px, 0px, 0px)`); todos os outros pontos de parada do Tab têm anel visível.
3. Gravidade: MÉDIO (regra do brief: foco de teclado visível).
4. Conserto: em `.sr:focus-visible`, tirar o `clip` e mostrar o link no canto de cima (posição fixa, fundo e anel).

### M6. A busca do topo não acha o que o próprio botão promete
1. O que: o nome do botão diz "Buscar matérias, temas, conteúdos, flashcards e provas" e o campo "Busque por conteúdos, provas…", mas: "enem", "fuvest" → "Nada encontrado."; "flashcards", "flashcard" → nada; "revisão", "revisao" → nada (e "Revisão do dia" é uma das sugestões da própria busca vazia); "simulado" lista os anos da Unesp, "simulados" (plural) → nada. Só entram matérias, temas, conteúdos e os anos da prova escolhida.
2. Passos: Ctrl K e digitar cada termo.
3. Prova: `t09.cjs` e `t20.cjs I` (duas passadas iguais); prints `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s25_busca_enem.png` e `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s25_busca_flashcards.png` ("Nada encontrado.").
4. Gravidade: MÉDIO.
5. Causa e conserto: `desenhaB` monta a lista só com matérias, `prova14 + ano + ' prova simulado'` e temas/conteúdos. Incluir as outras provas de `PROVAS28`, as abas (Flashcards, Revisão, Simulados, Estatísticas, Configurações) e a "Revisão do dia"; ou ajustar o texto do botão ao que a busca faz.

### M7. Voltar do navegador sai do protótipo; recarregar apaga tudo menos o "Continue de onde parou"
1. O que: (a) a navegação interna não mexe no endereço nem no histórico (`history.length` não muda); com uma tela de destino aberta, o Voltar do navegador sai da página. (b) F5: prova escolhida, segunda prova, data, meta, plano, tarefas feitas e tema escuro voltam ao começo; só o "Continue de onde parou" fica (sessionStorage). No aluno novo o resultado é uma tela misturada: blocos de primeira visita (escolher prova, escolher meta) junto com "Continue de onde parou — Química, Questão 3 de 10".
2. Passos: (a) menu → Simulados → Voltar do navegador. (b) novo: escolher ENEM, meta 150, pôr 2 tarefas, Começar, passar 2 questões, voltar, F5.
3. Prova: `t11.cjs` e `t20.cjs H` (`history.length` 3 → 3; depois do Voltar, endereço = página anterior); `t10.cjs` e `t20.cjs J` (novo antes: prova ENEM, meta 150, plano 2/1 feita; depois: prova `null`, meta `null`, plano vazio, Continue igual; ativo antes: Unesp+ENEM, meta 200, data posta, tema escuro; depois: só Unesp, 150, "a definir", tema claro). Prints `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s20_J_novo_recarregado.png` e `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s10_novo_recarregado.png`.
4. Gravidade: MÉDIO (é protótipo, mas o dono vai apertar Voltar e F5 ao testar).
5. Conserto: em `vai14`, `history.pushState` com a rota e ouvir `popstate`; guardar no mesmo sessionStorage da rodada 36 o estado do aluno (prova, provas, data, meta, plano, feitas, tema) ou, no mínimo, quando houver "onde36" salvo para o aluno novo, tratá-lo como já iniciado.

### M8. A data informada para uma prova aparece em todas as provas
1. O que: "Informar a data" na Unesp e trocar para ENEM ou Fuvest: a mesma data aparece como "sua data" da outra prova.
2. Prova: `t14.cjs e` e `t20.cjs K` — Unesp, ENEM e Fuvest mostram "45 semanas para a prova, em 7 de novembro de 2027 · sua data". Print `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/a/s20_K_data.png`.
3. Gravidade: MÉDIO (informação errada sobre a prova).
4. Causa e conserto: a data fica numa variável única; guardar por prova (`datas[prova]`) e redesenhar o canhoto ao trocar de aba.

### M9. Duplo clique numa matéria põe no plano um tema que o aluno não escolheu
1. O que: em "Monte seu plano de estudos", dois cliques seguidos (120 ms) no cartão da matéria: o primeiro abre a lista de temas, o segundo cai no tema que aparece debaixo do ponteiro e o adiciona ao plano.
2. Prova (`t23.cjs`, `t24.cjs`, 4 de 4 matérias testadas, 1440 e 1280): Matemática → entra "Razão e proporção"; Biologia → "Divisão celular e câncer"; Química (1280) → "Funções inorgânicas, Nox e misturas"; Filosofia e Sociologia → "Desigualdade social".
3. Gravidade: MÉDIO.
4. Conserto: ignorar cliques nos temas nos primeiros ~350 ms depois de a lista aparecer (ou enquanto durar a animação de entrada).

---

## ACHADOS LEVES

- L1. Textos da meta (ativo, `t09.cjs` e `t20.cjs P`): meta 1 → "92 de 1 questões" e, no aluno novo, "Meta de 1 questões por semana."; meta 93 → "Faltam 1: uns 1 por dia até domingo." (plural errado). O campo "Outro" aceita "1000" como 100, "1.5" como 15 e "-5" como 5, sem aviso. Causa: texto montado sem singular; campo corta para 3 dígitos e tira o que não é número.
- L2. Esc não fecha o campo da data ("Informar a data") nem as opções de "Mudar" a meta (`t20.cjs G`); nos dois há botão "Cancelar".
- L3. Contagem da data: 22 dias vira "3 semanas", 25 dias vira "4 semanas" (arredonda para cima a partir de 3,5); `t14.cjs e`. Sugestão: mostrar dias até 4 semanas ou arredondar para baixo.
- L4. Dados de amostra que não batem: todo cartão do plano e toda tela de questão aberta pela busca dizem "10 questões · 15 min" / "questão 1 de 10" (base `IT8` fixa `nq: 10, min: 15`), enquanto o "Continue" usa 18, 14, 35… para os mesmos conteúdos; a semana da meta tem "hoje" fixo na quinta enquanto a data da prova usa o dia real; na busca do topo do aluno novo, antes de escolher prova, a sugestão é "Unesp 2024 prova".
- L5. Estudo terminado continua no "Continue de onde parou" como "Questão 14 de 14" (`t10.cjs`).
- L6. `?op=a` e `?op=c` no endereço: 2 erros de página (`Cannot read properties of null (reading 'prepend')` e `(reading 'addEventListener')`) e blocos vazios; `?tela=simulados` não faz nada (chama `vai14('simulados')` antes de `tela28` existir); `#/simulados` e `#/m/mat` são ignorados (`t11.cjs`). Nenhum link da página usa esses parâmetros.
- L7. O 404 conhecido no carregamento é `/favicon.ico` (a página não tem `<link rel="icon">`; o Chromium sem tela nem pede). Achado novo ao lado: os dois `@font-face` de Literata apontam para `../fontes/literata-latin-standard-normal.woff2` e `…-italic.woff2`, que respondem 404; nada no Início usa Literata, então não é pedido hoje.
- L8. axe-core: `nested-interactive` em `.pv-janela` (`role="img"` com as 3 bandeiras focáveis `role="link"` dentro) em todos os estados do perfil ativo com o Início à vista, claro e escuro. Conserto: `role="group"` no lugar de `role="img"`. (As outras duas violações que o axe aponta são as já conhecidas: nome do botão da busca e das bandeiras.)
- L9. Busca do topo: o resto da página não fica `inert` nem `aria-hidden` com o diálogo `aria-modal` aberto (o Tab fica preso certo, mas leitor de tela alcança o fundo; foi por aí que o G2 pôs o foco atrás do diálogo). A lista do "+" declara `aria-haspopup="dialog"` e não é modal.
- L10. `canvas.pv-c3` (pista) tem `cursor: pointer` na área toda, mas só as bandeiras respondem.
- L11. Busca do plano com 1 letra não mostra nada nem avisa que precisa de 2; busca de prova com dois espaços ("SÃO  PAULO") não acha nada.
- L12. O laço de `requestAnimationFrame` do plano roda a 60 quadros por segundo o tempo todo com 2 ou mais tarefas, inclusive pausado e com a tela de destino aberta (`t07.cjs`). Não acumula; é só gasto parado.
- L13. Telas abertas pelo menu lateral a partir de "Minhas estatísticas" ganham o botão "Voltar às estatísticas" (a rota anterior só é zerada em `foco28`); Esc não sai das estatísticas.

---

## COBERTURA (o que foi testado e passou)

- Carregamento e erros: 2 perfis em 1440 e 1280, mais 28 preparos de estado — 0 `pageerror`, 0 resposta HTTP 400 ou mais, 0 pedido falho; só avisos "GPU stall due to ReadPixels" do WebGL do camaleão no Chromium sem tela.
- Inventário: 57 elementos clicáveis ou focáveis no Início parado do ativo e 54 no do novo (iguais em 1280); 19 estados do ativo e 9 do novo inventariados (`inv_*.json`).
- Mouse e teclado em cada elemento: ativo 1440 — 165 elementos, 331 ações; novo 1440 — 100 elementos, 200 ações; ativo 1280 — 160 ações, 153 com resultado idêntico ao 1440; novo 1280 — 142 ações, 137 idênticas; as diferenças restantes são do meu programa (elemento redesenhado entre o inventário e o clique) e foram refeitas à mão com mouse de verdade (`t22.cjs`), sem diferença de função. 165 navegações conferidas com o texto da tela de destino ("Você clicou em …" e o endereço): nenhum destino trocado, nenhum botão morto além dos que estão desligados de propósito (pausa com 1 tarefa ou plano completo, "Começar" de tarefa feita, "Definir" com campo vazio, "Parada anterior" na largada).
- Menu lateral (16 itens, recolher e abrir), barra do topo (busca, Ctrl K, Dia, Noite, perfil), cartão da prova (abas, "+" com 6 provas, 7 anos, data, inscrição), 12 provas do aluno novo pela busca (ITA, IME, Einstein, Santa Casa, UFRGS, UnB, UERJ, Unicamp, Fuvest, ENEM, USP→Fuvest, Unesp), "Ver a prova" e "Simulado" das provas sem simulado, "Fazer o primeiro simulado", 3 "Treinar" nos dois perfis, 3 bandeiras (mouse, Enter, Espaço), Flashcards, estatísticas (5 paradas, setas, Home, End): todos respondem e levam ao lugar certo.
- Ordem do Tab e foco visível: 53 paradas no ativo 1440 claro, 47 no novo 1440 claro, 50 no ativo 1280 escuro com plano de 4 — ordem coerente, anel visível em todas menos o "Pular para o conteúdo" (M5).
- Plano: 12 casos-limite (`t08.cjs`) — mesmo tema duas vezes (tira), tema trocado por conteúdo do mesmo tema, plano completo esconde "Adicionar", marcar todas ("4 de 4 feitas", "Plano de estudos completo."), desmarcar, tirar a aberta, a última e todas (volta a "Monte seu plano"), duplo clique em "Marcar como feita", em "Começar", no "x", num tema — sem estado quebrado.
- Buscas: 4 campos (plano, topo, prova, meta) com acento, sem acento, maiúsculas, espaços, 1 letra, 3000 caracteres e `< > & " '` com `<img onerror>` e `<script>`: nenhuma injeção (o texto do aluno nunca entra em `innerHTML`), sem rolagem lateral.
- "Continue de onde parou": 2 perfis, 4 formas de abrir um estudo (Continuar, Começar do plano, conteúdo pela busca do topo, Revisão do dia), recarregar no Início e numa tela de estudo — sempre mostra o último estudo aberto com a questão em que parou; o número da folha é igual ao do cartão e ao do `aria-label`.
- Endereço: mais de 30 variações estranhas de `jeito`, `aluno`, `onde36`, `cont33` e outras — sem erro e sem `undefined`/`NaN` na tela (fora `op=a|c`, L6).
- Redimensionar 1440→1280→1440 com 12 fluxos abertos (`t16.cjs`): estado mantido, sem rolagem lateral, painéis presos aos seus botões, posições iguais na volta.
- Dia/Noite no meio de 16 fluxos (`t15.cjs`): estado mantido e `aria-pressed` certo (o painel do perfil e a lista do "+" fecham ao clicar no botão, comportamento normal de clique fora); 11 trocas rápidas terminam coerentes.
- Temporizadores e ouvintes: 12 cenários x 30 redesenhos (`t07.cjs`) — 1 `setInterval` fixo, 0 `setTimeout` pendurado, 1 laço de rAF que não se multiplica, ouvintes só em elementos recriados, nº de nós estável.
- Código: sem ids repetidos, sem referência ARIA quebrada e sem `undefined`/`NaN`/`null`/`[object` em texto ou atributo, em 16 estados x 2 temas; `aria-current`, `aria-pressed` e `aria-expanded` acompanham o visual (fora o painel das abas, M3).
- axe-core 4.14.1 em 16 estados x claro e escuro (32 execuções): só as violações listadas em L8 e as duas já conhecidas.

## O QUE NÃO DEU PARA TESTAR

- Firefox e Safari (só Chromium); leitor de tela de verdade (só atributos e axe).
- Lighthouse e desempenho (as ferramentas do chrome-devtools estavam proibidas nesta revisão).
- `prefers-reduced-motion`: só li o código — nesse modo o roubo de foco do G2 acontece na hora (`calmo ? 0 : 1500`), não rodei.
- `jeito=b`: só carregamento sem erro; os fluxos não foram percorridos.
- Em 1280 a passada de mouse e teclado cobriu 6 estados (Início, plano de 4, meta aberta, lista do "+", e no novo Início e prova escolhida), não os 28 de 1440.
- Tempos (10 s da passagem automática, 1,5 s do G2) medidos com a máquina carregada por outros revisores: valem como ordem de grandeza.
- A página do artefato e o toque/movimento/visual ficaram com os outros revisores.
