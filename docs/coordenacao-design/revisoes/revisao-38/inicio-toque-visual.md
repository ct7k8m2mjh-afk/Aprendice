# Revisão 38 — aba INÍCIO (pro37.html): toque, movimento e visual

Tela: `http://127.0.0.1:8998/inicio/pro37.html?jeito=a&aluno=ativo` (e `aluno=novo`). Arquivo lido: `/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina/inicio/pro37.html` (as linhas citadas são dele). Pasta de trabalho, com programas, medidas e fotos: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/`. Nenhum arquivo fora dela foi alterado.

Como li o toque: Chromium com `hasTouch` em 1440x900 e 1280x800 (nele valem `hover: none` e `pointer: coarse`, como no iPad). **Limite importante:** neste Chromium o toque sintético não liga `:active` nem deixa `:hover` preso, e não há WebKit instalado. Por isso, o que digo sobre "resposta ao toque" e "hover preso" vem de (a) estado forçado por `CSS.forcePseudoState` com as mídias de toque ativas e (b) leitura das regras do CSS; o comportamento do Safari do iPad não foi visto.

Resumo: 1 grave, 9 médios, 10 leves.

---

## GRAVE

### G1. O botão "x" (Tirar do plano) fica fora do cartão quando o plano tem 3 ou 4 tarefas
- **Onde:** `.bp-p[aria-current='true'] .bp-tira9`, plano montado.
- **Passos:** Início (aluno ativo) → tocar em Matemática → um tema → "Adicionar" → outra matéria e tema, até ter 3 (ou 4) tarefas → procurar o "x" no cartão aberto.
- **Prova (cada cartão como atual, com a passagem pausada, contexto novo a cada caso):**

| Largura | Tarefas | Cartão aberto | Corpo (`--bp-l`) | "x" | Resultado |
|---|---|---|---|---|---|
| 1440 | 1 | 996 px | 960 | dentro | ok |
| 1440 | 2 | — | 831 | dentro | ok |
| 1440 | 3 | 676 px | 730 | x=[953, 997], borda do cartão em 952 | **todo fora, não recebe toque** (3 de 3 cartões) |
| 1440 | 4 | 652 px | 730 | 25 px além da borda | **invisível, não recebe toque** (4 de 4) |
| 1280 | 3 | 564 px | 576 | x=[799, 843], borda em 840 | 3 px cortados, ainda toca |
| 1280 | 4 | 540 px | 576 | 27 px cortados | sobra uma lasca; o centro não recebe toque |

  Fotos: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-plano3p-1440.png` (3 tarefas, sem "x"), `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-planoLongo-1440.png` (4 tarefas, sem "x"), `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-planoLongo-1280.png` (lasca cinza na borda direita do cartão de Química). Com 1 tarefa o "x" aparece (`/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-planoFeito-1440.png`).
- **Efeito:** com o plano cheio (4) o "Adicionar" some; sem o "x", o aluno não consegue mais trocar nada no plano, nem com o mouse. O título também passa da borda (em 4 tarefas, caixa do título até 937 e cartão até 928): título longo pode cortar.
- **Causa:** linha 7914, `mede()` calcula `--bp-l` supondo que cada cartão estreito ocupa 1 parte do flex; mas a linha 6633 dá `min-width: 148px` aos estreitos (132 px em 1280, linha 6653) e a 6634 dá `flex: 0 0 124px` ao "Adicionar". O cartão aberto fica mais estreito que o corpo (linha 5438, `width: var(--bp-l)`), e o `overflow: hidden` do cartão (5426) corta a direita.
- **Correção:** calcular `--bp-l` com as larguras reais (`fila.clientWidth − vãos − soma dos estreitos e do "Adicionar"`), ou prender o "x" ao `li` em vez de ao `.bp-corpo`.

---

## MÉDIO

### M1. Vários botões não respondem ao toque, e outros respondem "seco" (queixa central)
- **Sem nenhuma regra `:active`** (estilo idêntico com o dedo embaixo; 0 propriedades mudam com `:active` forçado): logo; recolher menu (`.btn-ic`); itens do menu (`.item-nav`, menos o Início); busca do topo (`.busca-btn`); "Meu perfil"; aba da prova e "+" (`.in2-aba`); **os 7 anos da prova (`.in2-anos2-ano`)**; **o botão verde de Continuar (`button.c33`; só a faixa em volta reage)**; "Mudar" e "Cancelar" da meta; "Matérias" (`.s9-volta`); limpar busca; pausar (`.op-pausa`); **"x" do plano**; abas estreitas do plano (`.bp-aba`); "Adicionar"; itens do menu "+" da prova (`.pr14 button`); resultados da busca do topo (`.b14-res button`); menu do perfil; "Cancelar" da data; camaleão de boas-vindas.
- **Com `:active`, mas sem transição na propriedade que muda (o botão "estala")**: "Começar" e "Treinar" (`.pz-tecla-mat`: o `:active` muda `transform`, a transição é só `filter .15s`, linha do `html.r15 … .pz-tecla`); Início do menu (`transform` e sombra; transição só de fundo e cor); chips de prova do 1º acesso (`.sp17-lista button`); "Início" da tela de estatísticas (`.es29-volta`, sem transição).
- **Brilho cinza padrão do toque:** `-webkit-tap-highlight-color` continua no padrão (`rgba(0,0,0,.18)`) em tudo, menos em `.cm20-bt` (linha 6783) e `button.c33` (7184). No iPad isso é o retângulo cinza que pisca por cima de cartões de canto arredondado.
- **Quem está certo, para comparar:** cartões de matéria (`.s9-m`: `:active` scale .97 em .08 s e volta em .28 s), temas (`.s9-t`), "Informar a data", opções da meta, "Ver todas".
- **Passos:** tocar e segurar cada um dos botões acima.
- **Correção:** uma regra geral de toque para `button, a, [role=button]` da tela: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `:active { transform: scale(.97) }` com `transition: transform .1s` na ida e .2 s na volta; nos da lista "seco", incluir `transform` e `box-shadow` na transição.

### M2. Regras de `:hover` fora de `@media (hover: hover)`: no iPad o botão tocado fica "levantado"
- **Onde (todas valem com `hover: none`; mudam transform, sombra ou fundo):** `.s9-m:hover` antiga (sobe 3 px, sombra, o objeto 3D sobe 5 px e gira −4°); `.s9-t:hover` (sobe 2 px); `html.r33 .nv-cont-faixa:hover:has(.c33)` (sobe 3 px, camaleão gira 3°, papel se move, adesivo cresce 1,06); `.pz-tecla:hover` (sobe 1 px e sombra); `.pz-tecla-p:hover`; `.mt17-op:hover` (fica lima); `.sp17-lista button:hover` (fica lima); `.in2-aba:hover`; `.ins20:hover`; `.pv-todos:hover`; `.bp-tira9:hover`; `.bp-mais9 button:hover`; `.bp-aba:hover`; `.mt17-fio:hover`; `.s9-volta:hover`; `.s9-limpa:hover`; `.btn-ic:hover`; `.busca-btn:hover`; `.pr14 button:hover`; `.b14-res button:hover`; `.pp14 button:hover`; `.mt19-ok:hover`; `.es29-seta:hover`, `.es29-volta:hover`.
- **Certas (dentro da mídia):** `.item-nav:hover` (linha 235), `.grande-item:hover`, as regras novas da r37 (linha 7423). O problema é que as antigas de `.s9-m`/`.s9-t` continuam valendo ao lado das novas.
- **Prova:** com `:hover` forçado e mídia de toque, esses elementos mudam as propriedades listadas (coluna "hover preso" da tabela). No Chromium o hover não ficou preso depois do toque (medido a 50 e 650 ms); no Safari do iPad o `:hover` fica até tocar em outro lugar, e isso **não pude ver aqui**.
- **Efeito provável:** a opção de meta fica lima e o cartão de matéria fica levantado depois do toque, e o `:active` parece não "voltar".
- **Correção:** pôr todas essas regras dentro de `@media (hover: hover) and (pointer: fine)`.

### M3. Toque duplo no cartão de matéria põe no plano um tema que o aluno não escolheu
- **Onde:** `button.s9-m` → `button.s9-t`.
- **Passos:** Início (ativo) → tocar duas vezes seguidas (150 ou 320 ms) em Química.
- **Prova:** em 8 de 10 cartões o segundo toque cai num tema recém-desenhado no mesmo lugar: Química → `qui|Q03` ("Funções inorgânicas, Nox…"), Biologia → `bio|B04`, Física → `fis|F09`, História → `his|H06`, Inglês → `ing|I04`, Matemática → `mat|M02`/`M06`, Português → `por|P03`, Filosofia (320 ms) → `fs|S08`. Geografia e Revisão não. Repetido em 1440 e 1280, contextos novos.
- **Mesma família (200 ms entre toques):** "x" com 2 tarefas **tira as duas**; "x" com 1 tarefa → o 2º toque abre Biologia; "Informar a data" → o 2º toque cai em "Salvar"; "Mudar" → "Cancelar" (abre e fecha); "Cancelar" da data → "Informar a data"; cartão Flashcards → o 2º toque cai no "Voltar ao Início" da tela de destino e o aluno volta sem ver nada.
- **Causa:** `desenha()` (linhas 7710–7734) troca a grade no mesmo lugar e os botões novos já aceitam clique durante a entrada (`r37-chega`, 0,28 s).
- **Correção:** ignorar cliques por ~350 ms depois de redesenhar (ou `pointer-events: none` enquanto a entrada roda).

### M4. A passagem automática do plano não para no toque e mexe os alvos de lugar
- **Onde:** `.bp-fila`, plano com 2 a 4 tarefas.
- **Passos:** montar plano com 3 tarefas, não tocar em nada por 30 s; depois tocar no título do cartão aberto.
- **Prova:** troca de cartão a cada 10 s (mudanças em 9,2 s, 19,3 s, 29 s). Depois do toque no cartão, `__bp.estado()` continua `pausado:false, dentro:false` e a troca seguinte veio 0,8 s depois. Em cada troca os cartões andam de lado: `li.bp-p` 32–35 px, objeto 3D 16 px (salto de layout 0,06–0,09 por troca), por 0,65 s.
- **Causa:** a pausa é só de mouse (linhas 7918–7920: `pointerenter`/`pointerleave`; no toque o `pointerleave` vem logo depois de soltar). A linha 7948 também não olha `prefers-reduced-motion`.
- **Efeito:** no iPad o "Começar" e o "Marcar como feita" trocam de tarefa sob o dedo; o aluno pode começar a tarefa errada.
- **Correção:** no toque, pausar ao tocar no cartão (ou não passar sozinho quando `hover: none`); nunca trocar com o dedo na tela.

### M5. Alvos de toque pequenos (abaixo de 44 px na tela do iPad, a 0,8)
- **Já abaixo de 44 px em 1440:** recolher menu 34x34 (27x27 a 0,8); itens do menu 219x38 (36 no menu recolhido; 34–36 em 1280) **com 0 px entre eles**; busca do topo 520x40; "Meu perfil" 108x32; **anos da prova 82x42, a 3,6–4,6 px um do outro**; "Cancelar" da data 64x28; "Esc" 39x24; itens do menu "+" 202x39 a 1,8 px; resultados da busca do topo com 1,4–2,4 px entre eles.
- **Com 44–54 px (viram 35–43 a 0,8):** "Informar a data" 144x44; "Inscrição pela Vunesp" 195x44; "Mudar" 90x44; "Treinar" 80x44; pausar 44x44; "x" 44x44; limpar busca 44x44; "Marcar como feita" 177x44; "Matérias" 116x44; "Salvar" 81x44; "Ver todas" 116x46; "+" da prova 46x46; aba da prova 86x52; "Começar" 133x50; "Definir" 84x50; setas das estatísticas 50x50; chips de prova (altura 44, vãos de 7 px).
- **Correção:** altura mínima de 56 px nos botões desta tela (dá 45 px a 0,8), ou área de toque maior por `::after` com `inset` negativo; vãos de 8 px ou mais entre anos e entre itens do menu.

### M6. Dia/Noite some em aparelho de toque
- **Onde:** `.tema-seg` no topo. Linha 333: `@media (max-width: 640px), (hover: none) and (pointer: coarse) { .tema-seg, .cfg-tema-escolha { display: none !important; } }`.
- **Prova:** contexto de toque em 1440 → `display: none`; contexto de mouse → `flex`, 151x35. Foto de toque: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/e7-plano4-vp.png`.
- **Efeito:** no iPad não há como ver o tema escuro por esta tela.
- **Correção:** tirar a parte `(hover: none) and (pointer: coarse)` da regra, deixando só a largura.

### M7. Tema escuro: dois textos ilegíveis
- **"Boas-vindas ao Aprendice" (1º acesso):** texto `rgb(237,238,241)` sobre a faixa clara; 1,0:1 no "Boas-vindas" e 1,22:1 no "ao Aprendice" (mínimo 3:1). Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-novo-1440-escuro.png`.
- **Botão "Ver todas":** texto `rgb(237,238,241)` sobre `rgb(245,242,235)`; 1,04:1 (mínimo 4,5:1). Igual em 4 estados medidos. Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-planoLongo-1440-escuro.png`.
- **Passos:** `aluno=novo` (e `ativo`) → Noite.
- **Causa provável:** a cor do texto segue o tema e o fundo desses dois blocos ficou fixo claro. **Correção:** cor de texto fixa escura nos dois (ou fundo escuro).

### M8. A tela pula quando o seletor de matérias muda de estado
- **Prova (posição do bloco Flashcards + Meta; altura total da página):** abrir Matemática: desce 54 px (y 643→697; página 1762→1816; em 1280, 1731→1785); voltar a Matérias: sobe 54; buscar "gen": desce 62; escolher o tema: sobe 40; plano montado fica 14 px maior que a grade. Filosofia, Português e Física não pulam (cabem na altura da grade). Fotos: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-inicio-1440.png` e `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-temas-1440.png`.
- **1º acesso:** tocar em "Unesp" empurra tudo 112 px (`.bp-caixa9` y 508→620), de uma vez. Na carga do 1º acesso há um salto de 0,057 aos 0,6 s (`.bp-caixa9` sobe 78 px, a faixa da prova muda de 296 para 236 px de altura); CLS de carga 0,080 (aluno ativo: 0,007).
- **Causa:** as alturas mudam sem transição e sem altura reservada. **Correção:** reservar no seletor a altura do maior estado (17 temas de Matemática), ou animar a altura; no 1º acesso, pintar a faixa da prova já na altura final.

### M9. "Escolher 200" na Meta e "Ver todas" travam (indício; confirmar no iPad)
- **Prova (mediana de 3, sozinho):** Meta → 200: 1,8 s até assentar, 15 de 15 quadros acima de 32 ms, pior quadro 704 ms, tarefas longas de até 819 ms. "Ver todas": 1º quadro em 78 ms e depois tarefas longas de 2,9 a 5,7 s. 1º acesso → "Unesp": 1º quadro só aos 148 ms, tarefa longa de 133–141 ms.
- **Causa estrutural (perfil de CPU):** em Meta → 200 há compilação de programa WebGL no meio da interação (`getProgramInfoLog` 134 ms, `cam3d.js`); em "Unesp", 204 ms em `getPointAtLength` (a pista é montada na hora). O WebGL aqui roda por software, então os segundos estão exagerados; a ordem das coisas (montar a cena 3D dentro do toque) é real.
- **Correção:** montar e aquecer a cena 3D fora do toque (depois do 1º quadro, em `requestIdleCallback`), e guardar os pontos do caminho em vez de medir de novo.

---

## LEVE

- **L1. Animações de propriedade de layout:** `.bp-p { transition: flex-grow .65s }` (5424–5427) refaz o layout a cada quadro; com CPU 4x, "abrir outro cartão" teve 13 de 27 quadros acima de 32 ms (pior 128 ms), "marcar como feita" 17 de 115 (pior 222 ms), "tirar do plano" 14 de 33. Também `left/top/width` na pílula dos anos (2990), `width .9s` na barra da meta, `height .7s` nas colunas da semana, `stroke-dasharray 1s` na rosca, e `z-index` dentro de `@keyframes r15-fp-passa` (6251). Sugestão: largura fixa com `transform`, ou trocar de cartão por opacidade.
- **L2. Trabalho com a tela parada:** com plano montado, `requestAnimationFrame` a 60/s para sempre (7945–7954), inclusive pausado e com o plano fora da tela; `setInterval(bandeiras, 1200)` (9533) em todas as telas; baralho de Flashcards (`r15-fp-passa`, 20 s, infinito, 4 cartões + 12 textos) rodando fora da tela; camaleão de boas-vindas desenha 60 quadros WebGL/s por cerca de 22 s e para; camaleão da pista corre uma vez (cerca de 11 s) e não repete ao voltar (3 visitas medidas). Sugestão: parar o laço do plano quando pausado ou fora da tela (IntersectionObserver).
- **L3. Movimento reduzido:** todas as transições e animações CSS param (0 sobrando), vídeo pausado, pista parada. Sobram: a passagem automática do plano continua trocando a cada 10 s (troca seca) com rAF a 60/s; no 1º acesso um laço rAF a 60/s roda sem desenhar nada.
- **L4. Durações diferentes entre botões irmãos:** teclas .12 s; cartão de matéria .28 s; tema .22 s; aba da prova .15 s (só fundo); ano .25 s (só cor); opções da meta .12 s; faixa do Continuar .25 s; muitos sem transição (ver tabela). Não há `transition: all`. `transition: none` só aparece dentro de `prefers-reduced-motion` e em `.bp-caixa9:not(.pc15)` (r37), sem efeito visível.
- **L5. Menu lateral não deixa a página rolar:** arrastar o dedo na vertical começando no menu não rola nada (`.lado-rolo` com `overflow: auto` sem conteúdo sobrando e `overscroll-behavior: contain`, linha 245). Sugestão: `overscroll-behavior: auto` quando não há o que rolar.
- **L6. Duas tarefas da mesma matéria ficam iguais:** os cartões estreitos mostram só o objeto e "Português"; com dois temas de Português não dá para saber qual é qual (`/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-planoLongo-1440.png`).
- **L7. 1280: "Filosofia e Sociologia" encosta nas bordas do cartão:** texto de x=1068 a 1243 num cartão de 1063 a 1247 (5 e 4 px de respiro; nos outros sobram 40 px ou mais). Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-inicio-1280.png`.
- **L8. Tema escuro, "Minhas estatísticas":** o canto de cima à direita continua claro e o fim do subtítulo ("…nesta pista.") cai em cima dele (`/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/b/fotos/c-novo-1440-escuro.png`).
- **L9. Número da Meta treme ao contar:** o texto ao lado do "92" anda de x=1075 a 1101 durante a contagem. Sugestão: `font-variant-numeric: tabular-nums` e largura mínima.
- **L10. Só no mouse:** a luz do arco da rosca em "Sua preparação" acende com `pointerenter` (8068); no toque só pisca. É enfeite; nenhuma função da tela depende de hover (5 regras `:hover` que revelam algo; nenhuma é função do Início).

Não vi de novo o recurso 404 na carga: em 2 cargas (ativo e novo) nenhuma resposta com erro.

---

## Tabela do toque (1440; tamanho a 0,8 = como chega ao dedo no iPad)

"hover preso" = existe regra `:hover` fora de `@media (hover: hover)` que muda o elemento (risco no iPad; não visto em WebKit).

| Elemento | Tem `:active`? | Transição | Hover preso? | Alvo (px) | A 0,8 |
|---|---|---|---|---|---|
| Logo | não | nenhuma | não | 150x48 | 120x38 |
| Recolher menu `.btn-ic` | não | nenhuma | sim (cor) | 34x34 | 27x27 |
| Início do menu | sim (transform, sombra) | só fundo e cor .2s (seco) | não | 219x38 | 175x30 |
| Itens do menu `.item-nav` | não | fundo e cor .2s | não | 219x38 | 175x30 |
| Busca do topo | não | nenhuma | sim (borda) | 520x40 | 416x32 |
| Meu perfil | não | nenhuma | não | 108x32 | 86x26 |
| Aba da prova | não | fundo .15s | sim | 86x52 | 69x42 |
| "+" da prova | não | fundo .15s | sim (fundo) | 46x46 | 37x37 |
| Anos (7) | não | cor .25s | não | 82x42 | 66x34 |
| Informar a data | sim | transform, sombra .12s | sim | 144x44 | 115x35 |
| Salvar (data) | sim | .12s | sim | 81x44 | 65x35 |
| Cancelar (data) | não | nenhuma | não | 64x28 | 51x22 |
| Inscrição pela Vunesp | sim (fundo) | fundo .16s | sim (seta anda) | 195x44 | 156x35 |
| Faixa "Continue de onde parou" | sim (transform) | transform, sombra .25s | sim (sobe 3 px) | 1132x134 | 906x107 |
| Botão verde do Continuar `button.c33` | não | nenhuma | não | 230x80 | 184x64 |
| Buscar assunto (campo) | — | nenhuma | não | 280x48 | 224x38 |
| Limpar busca | não | nenhuma | sim | 44x44 | 35x35 |
| Cartão de matéria `.s9-m` (10) | sim (scale .97) | transform, sombra .28s; ida .08s | sim (regra antiga) | 218x124 | 175x99 |
| Tema `.s9-t` | sim (scale .98) | .22s; ida .08s | sim (regra antiga) | 277x56 | 222x45 |
| "Matérias" (voltar) | não | nenhuma | sim (sombra) | 116x44 | 93x35 |
| Pausar a passagem | não | nenhuma | não | 44x44 | 35x35 |
| Aba estreita do plano | não | opacidade .3s | sim (objeto) | 146x270 | 117x216 |
| Começar | sim (transform) | só filter .15s (seco) | sim (brilho) | 133x50 | 106x40 |
| Marcar como feita | sim (só o círculo) | botão: nenhuma; círculo .12–.18s | sim | 177x44 | 141x35 |
| "x" Tirar do plano | não | sombra .2s | sim (fundo) | 44x44 | 35x35 |
| Adicionar | não | borda, cor, fundo .25s | sim | 124x272 | 99x218 |
| Cartão Flashcards | sim (só a seta) | transform, borda .2s | não (regra dentro da mídia) | 706x302 | 565x242 |
| Mudar (meta) | não | nenhuma | sim (fundo) | 90x44 | 72x35 |
| Cancelar (meta) | não | nenhuma | sim | 84x44 | 67x35 |
| Opções da meta 50–200 | sim | transform, sombra .12s | sim (fica lima) | 82x70 | 66x56 |
| Outro (campo) | — | nenhuma | sim (borda) | 264x50 | 211x40 |
| Definir | sim | .12s | não | 84x50 | 67x40 |
| Ver todas | sim | transform, sombra .12s | sim (fundo) | 116x46 | 92x37 |
| Treinar (3) | sim (transform) | só filter .15s (seco) | sim (brilho) | 80x44 | 64x35 |
| Chips de prova (1º acesso) | sim (transform) | fundo, borda, cor .15s (seco) | sim (fica lima) | altura 44 | 35 |
| Campo da prova (1º acesso) | — | nenhuma | não | 484x54 | 387x43 |
| Camaleão de boas-vindas | não | nenhuma | não | 329x170 | 263x136 |
| Itens do menu "+" da prova | não | nenhuma | sim | 202x39 | 162x31 |
| Resultados da busca do topo | não | nenhuma | sim | 622x43–63 | 498x34 |
| Menu do perfil | não | nenhuma | sim | — | — |
| Tela de destino: Voltar ao Início | sim | .12s | sim | 185x56 | 148x45 |
| Estatísticas: Início | sim | nenhuma (seco) | sim | 90x46 | 72x37 |
| Estatísticas: setas | sim | transform .12s | sim | 50x50 | 40x40 |

Em 1280 mudam: cartão de matéria 186x124, tema 237x56, itens do menu 34–36 de altura, opções da meta 69x68, aba estreita 130x270, Outro 206x48, Definir 84x48; o resto é igual.

Área de toque (9 pontos por elemento): só os cantos arredondados não respondem; a única sobreposição é limpar busca sobre o campo, que é o esperado.

---

## Tempos (mediana de 3, cada um sozinho; CPU normal / 4x mais lenta)

| Interação | Toque → 1º quadro diferente | Duração | Quadros > 32 ms | Salto de layout |
|---|---|---|---|---|
| Tocar numa matéria | 18 / 51 ms | 561 / 587 ms | 1 / 2 | 54 px |
| Voltar a Matérias | 20 / 49 ms | 588 / 598 ms | 3 / 2 | 54 px |
| Escolher tema (monta o plano) | 25 / 86 ms | 880 / 1014 ms | 2 / 5 | 40 px |
| Passagem automática | — | 796 / 823 ms | 3 / 3 | cartões 32–35 px |
| Pausar | 14 / 24 ms | imediato | 0 / 0 | 0 |
| Abrir outro cartão do plano | 17 / 32 ms | 779 / 952 ms | 0 / 13 | cartões 32–35 px |
| Marcar como feita | 15 / 60 ms | 2298 / 2565 ms | 0 / 17 | idem |
| Tirar do plano | 15 / 77 ms | 812 / 1002 ms | 0 / 14 | 0 |
| Adicionar | 23 / 19 ms | 655 / 897 ms | 4 / 9 | 14 px |
| Meta: Mudar | 21 / 159 ms | 1044 / 971 ms | 0 / 5 | 0 |
| Meta: escolher 200 | 10 / 93 ms | 1802 / 1777 ms | 15 / 12 | 0 |
| Prova: "+" | 14 / 62 ms | 330 / 384 ms | 0 / 3 | 0 |
| Prova: tocar num ano | 15 / 69 ms | 264 / 343 ms | 0 / 2 | 0 |
| Informar a data | 21 / 55 ms | imediato | 0 / 2 | 0 |
| Continuar | 27 / 117 ms | 282 / 410 ms | 1 / 2 | 0 |
| Voltar ao Início | 29 / 110 ms | 612 / 779 ms | 3 / 7 | 0 |
| Flashcards | 33 ms | 351 ms | 3 (tarefa longa 74–123 ms) | 0 |
| Ver todas | 78 ms | — | tarefas longas 2,9–5,7 s | 0 |
| Recolher o menu | 21 ms | imediato (sem transição) | 1 | conteúdo anda 180 px de uma vez |
| Noite (mouse) | 21 ms | 403 ms | 2 | 0 |
| 1º acesso: escolher a prova | 148 ms | — | 4 | 112 px |

Do toque ao clique: 2 a 11 ms (sem atraso de 300 ms). Tempos são indício: outros revisores usavam o Chromium ao mesmo tempo e o WebGL daqui é por software.

---

## O que foi testado e passou

- Arrastar o dedo na vertical começando em 15 elementos (cartão de matéria, Continuar, anos, Flashcards, Meta, campo de busca, tema, cartão do plano, aba estreita, camaleão, opção da meta, pista, Ver todas, Treinar): a página rola 145–168 px por 160 px de arrasto, sem clique, sem mudar rota nem plano, sem selecionar texto. 15 de 15.
- Arrastar na horizontal nos mesmos lugares: sem rolagem lateral e sem clique. Não há lista de rolagem horizontal no Início.
- Rolagem lateral da página: 0 px em 24 estados em 1440 e 16 em 1280.
- Ouvintes: nenhum `touchstart`/`touchmove`; um `wheel` não passivo só na cena das estatísticas (9825), que só segura o gesto horizontal.
- Imagens dentro de botões: 20 de 20 com `draggable=false` e `user-drag: none` (10 também com `pointer-events: none`).
- Toque duplo sem efeito indevido: "+" da prova, ano, botão do Continuar, Ver todas, Treinar, recolher menu, busca do topo, perfil, chips de prova, opções da meta, "Matérias", tema, Adicionar, Começar, aba do plano (15 casos). Zoom da página ficou em 1.
- Contraste no tema claro: 111 a 130 textos por estado, em 9 estados em 1440 e 6 em 1280, medido contra o pixel real de fundo: nenhum abaixo de 4,5:1 (o menor foi 4,75:1, nome "Física" no cartão); a única leitura baixa foi o baralho de Flashcards no meio da troca de cartão, com o texto ainda aparecendo (passageiro).
- Fontes: Inter Tight, Familjen Grotesk e Dancing Script carregadas; nomes de matéria em Dancing Script, títulos em Inter Tight, interface em Familjen Grotesk; nenhuma fonte reserva em uso.
- Imagens: nenhuma quebrada, nenhuma esticada, todas com pelo menos 1,5x a resolução exibida.
- Alinhamento: todos os blocos do Início começam em x=276 e terminam em x=1408 (1247 em 1280); as duas colunas de baixo em 982,4 e 1004,4; 22 px entre todos os blocos; os 10 cartões de matéria com o mesmo canto (18 px), sombra, borda e altura (124 px).
- Texto cortado: nenhum texto visível cortado nos 24 estados (os avisos do programa eram textos só para leitor de tela e corpos escondidos dos cartões fechados).
- Estados vazios vistos em foto: busca sem resultado ("Nada encontrado."), 1º acesso, plano completo ("Plano de estudos completo.").
- Movimento reduzido: 0 transições e 0 animações CSS sobrando nos 3 estados medidos (o que sobra está em L3).
- Recursos da carga: 0 com erro em 2 cargas.

## O que NÃO pude testar

- **Safari do iPad (WebKit):** não há WebKit instalado e a regra proíbe instalar. Ficaram sem ver: o `:active` de verdade com o dedo, o hover preso depois do toque (M2), o brilho cinza do toque, o menu de segurar o dedo em imagem e em link, e o atraso de toque com a página aberta fora do artefato (`<meta viewport width=1440>` fixo; dentro do artefato a página-mãe usa `touch-action: manipulation`).
- **Segurar o dedo (toque longo):** o Chromium sem cabeça não disparou seleção de texto nem menu de contexto por toque sintético.
- **Taxa de quadros real e GPU:** o WebGL aqui roda por software; quadros e tarefas longas das cenas 3D (camaleões, pista, estatísticas) não valem como número do iPad.
- **Aba escondida:** não medi se os laços param com a aba em segundo plano (o código do plano olha `document.hidden`, linha 7948, mas continua pedindo quadros).
- **Página do artefato com o iframe em escala 0,8:** fora do meu escopo; os tamanhos "a 0,8" são conta, não medida no iframe.
- **Data salva na prova:** o estado não montou no meu programa (o campo de data não aceitou o preenchimento automático); a tela com a data preenchida não foi fotografada.
- **Tema escuro:** só legibilidade, em 6 estados em 1440; não conferi 1280.
