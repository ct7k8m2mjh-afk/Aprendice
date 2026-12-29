# Aba Simulados (simulados-mapa-r30.html?inteira=1): toque, movimento e visual

Ambiente: Playwright + Chromium sem tela, contexto com toque (`hasTouch`, sem `isMobile`), 1440x900 e 1280x800, tema claro. Pasta de trabalho: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/`. Nenhum arquivo fora dela foi alterado. Todo achado GRAVE ou MÉDIO foi reproduzido duas vezes, em contextos novos (1440 e 1280).

Linhas de código citadas: `src/css.txt` é o CSS do protótipo sem as imagens embutidas; `src/script3.txt` é o script de lógica (o da linha 858 do HTML). Os dois ficam na pasta de trabalho.

## Achados

### GRAVE

**G1. 16 dos 28 tipos de elemento tocável não mudam nada enquanto o dedo está em cima.**
- Onde: selo de estado (`.selo`), estado do mapa (`path.uf`), pino (`.pino`), matéria (`.mats button`), quantidade (`.qtd button`), ingresso (`.r-bi`), trilha (`.trilha li button`), sugestão da busca (`.sug button`), x da busca (`.busca-x`), campo de busca (`#q`), e no menu e no topo: logo, recolher menu (`.btn-ic`), item do menu (`a.item-nav`), busca do topo (`.busca-btn`), Dia/Noite (`.tema-seg button`), perfil (`a.perfil-chip`).
- Passos: abrir a página com toque, encostar o dedo em qualquer um deles e segurar. Nada muda até soltar.
- Prova: com `:active` forçado (CDP `CSS.forcePseudoState`), a comparação de 22 propriedades do elemento e dos filhos antes e depois dá "NADA" nesses 16 tipos, em 1440 (`t1-1440-padrao.txt`) e em 1280, contexto novo (`t11.cjs`). A folha de estilo tem só 8 regras `:active` (`b1.json`), todas para `.tecla`, `.liso`, `.chip/.sig/.atalho/.t-volta` e `.c-volta`. Como `button` tem `-webkit-tap-highlight-color: transparent` (`src/css.txt` linha 38), nem o brilho padrão do navegador aparece. A primeira resposta visível só chega depois de soltar o dedo: de 40 a 152 ms entre o clique e o primeiro quadro pintado (`p1-1440.txt`, `p1-1280.log`).
- Agravante que não deu para medir aqui: a página não tem nenhum ouvinte de toque (`touchstart`/`touchmove`: zero, conferido em `window`, `document` e nos 9 contêineres com ouvinte). No Safari do iPad isso costuma impedir até os `:active` que existem de aparecer no toque.
- Causa: regras `:active` escritas só para a família de teclas; o mapa responde só a `pointermove`/`pointerover` de mouse (`src/script3.txt` linhas 540 e 544 ignoram `pointerType === 'touch'`).
- Correção sugerida: dar `:active` a todos (afundar 1 a 2 px ou escurecer o fundo, com a mesma transição de 0,12 s das teclas); no mapa, acender o estado e o selo no `pointerdown`; registrar `document.addEventListener('touchstart', () => {}, { passive: true })`.

**G2. O voo do mapa roda a 13 a 31 quadros por segundo; a mesma página parada roda a 62.**
- Onde: todo toque que move o mapa: selo, estado, pino de região, seta de voltar, trilha.
- Passos: tocar no selo de SP; tocar no pino "São Paulo 10"; tocar em "Brasil" na trilha.
- Prova (`p3.cjs`, 3 rodadas por caso, contexto novo por rodada, sem freio de CPU): quadros produzidos nos 900 ms do voo, contra 56 do controle (página parada):

| Voo | 1440 (quadros / fps) | 1280 (quadros / fps) | Maior quadro |
|---|---|---|---|
| Selo SP (Brasil para o estado) | 26, 21, 22 / 29, 23, 24 | 18, 28, 23 / 19, 31, 25 | 50 a 100 ms |
| Pino São Paulo 10 (estado para a região) | 23, 22, 28 / 26, 23, 31 | 24, 20, 27 / 27, 22, 30 | 50 a 100 ms |
| Trilha Brasil (região para o Brasil) | 17, 18, 21 / 19, 20, 23 | 15, 10, 22 / 16, 10, 24 | 67 a 183 ms |
| Selo AM (estado grande) | 17, 12, 27 / 19, 13, 29 | 24, 21, 19 / 27, 23, 20 | 50 a 167 ms |
| Seta do título (estado para o Brasil) | 13, 15, 18 / 14, 16, 20 | 21, 15, 12 / 22, 16, 13 | 83 a 200 ms |

  Quase todos os quadros do voo passam de 32 ms (11 a 25 por voo). O rastro do navegador (`p2.cjs`) soma 1,70 s de rasterização por voo (382 a 467 tarefas), 65 a 92 recálculos de estilo e 19 layouts. Com CPU 4x mais lenta aparecem de 2 a 9 tarefas longas de até 189 ms por voo (`p1-1440.txt`, `p1-1280.log`). Toques sem voo (chip, ingresso, matéria, tecla) ficam em 0 ou 1 quadro acima de 32 ms.
- Ressalva: o Chromium sem tela rasteriza por software; num iPad o número absoluto deve ser melhor. A causa abaixo vale em qualquer aparelho.
- Causa: `voa()` e `aplica()` (`src/script3.txt` linhas 164 a 202) trocam, a cada quadro, o atributo `transform` de 4 grupos do SVG. O mapa tem 56 contornos com 456.743 caracteres de traçado (39.856 comandos) e `vector-effect: non-scaling-stroke`, então é redesenhado inteiro a cada quadro, sem aproveitar camada pronta. No mesmo quadro, `livre()` (linha 158) lê `#cartao.offsetWidth` duas vezes depois de escrever estilos (layout forçado), e `svg.style.setProperty('--s', ...)` (linha 171) invalida o estilo de todos os nós do mapa.
- Correção sugerida: durante o voo, animar um único `transform` CSS (translate + scale) num contêiner com `will-change: transform`, e redesenhar nítido uma vez só no fim; simplificar os contornos (a 1132x680 px um décimo dos pontos basta) ou ter dois níveis de detalhe; calcular `livre()` uma vez por voo; gravar `--s` só no fim.

**G3. Abrir ou trocar o ingresso em "Meus resultados" é um corte seco: a animação de 0,34 s escrita no CSS nunca roda.**
- Onde: `.r-bi` em `#res-area`; o mesmo vale para a seta do detalhe e para o botão `#c-ir` da ficha.
- Passos: tocar no ingresso "ENEM 2024".
- Prova: amostrando a cada quadro por 700 ms, o ingresso tem só 2 valores de `transform`: `matrix(0.9999, 0.0140, ...)` e, 79 a 88 ms depois, direto `matrix(1.035, 0, 0, 1.035, 0, -10)`, num nó novo ("NÓ NOVO / DET NOVO"); a seta do detalhe pula de 181 px para 565 px (1440) e de 155,7 px para 485 px (1280). Reproduzido em 1440 (`t5.cjs 1440`) e 1280 (`t5-1280.txt`).
- Causa: cada clique chama `pinta()` (`src/script3.txt` linhas 469 a 475), que refaz `#res-area`, `#c-corpo` e `#pinos` por `innerHTML` (`desenhaRes()` linhas 407 a 452, `pintaCartao()` linhas 331 a 346). Nó recriado não faz transição, então `transition: transform .34s, box-shadow .3s, background-color .25s` (`src/css.txt` linha 762) fica sem efeito. Pelo mesmo motivo, o chip ou a sigla que afundou no dedo volta "de estalo" ao soltar, e as transições do selo (`.15s`, `.2s`) e do pino (`.15s`) não rodam depois de um toque.
- Correção sugerida: manter os nós e só trocar atributos (`aria-checked`, classes), como o bloco "Simulado por conteúdo" já faz; refazer por `innerHTML` só quando a lista muda de verdade.

### MÉDIO

**M1. Alvos de toque abaixo de 44 px no tamanho em que o Aaron usa (0,8), e alguns já abaixo de 44 px sem redução.**
- Onde e prova (medidas de `t1-1440-padrao.txt`, `t4.txt`, `t11.cjs`): sem redução, recolher menu 34x34, Dia/Noite 64 a 76x29, perfil 108x32, item do menu 220x38, busca do topo 520x40. Todo o resto tem 44 a 52 px de altura, o que a 0,8 vira 35 a 42 px: selo (44 de toque vira 35), pino, chips de ano e de edição, matéria, trilha, setas de voltar, x da busca, "Escolher os conteúdos", "Continuar" (35); "Ver resultado" (37); sugestão da busca (38); quantidade, "Começar", "Refazer", "Ver correção", sigla (42). Só o atalho (66,5, vira 53) e o ingresso (102 a 110, vira 82 a 88) passam.
- Vãos abaixo de 8 px: itens do menu 0; Dia/Noite 2; sugestões da busca 2; chips de ano 6 a 7,7; seta do título e "Brasil" 6; em 1280, ingresso aberto e o vizinho 6,4, e pinos "ITA" e "São Paulo 10" 6,5.
- Causa: mínimo de 44 px pensado para escala 1; o menu e o topo ficaram abaixo disso.
- Correção sugerida: mínimo de 55 px na aba (44 a 0,8), ou zona de toque invisível maior (`::after` com `inset` negativo, como o selo já tem); vão mínimo de 8 px.

**M2. Selos vizinhos disputam o mesmo toque: o do Paraná perde para o de Santa Catarina na borda do próprio desenho.**
- Onde: `.selo[data-uf="PR"]` e `[data-uf="SC"]`; também ES e RJ.
- Passos: no mapa do Brasil, tocar no selo do PR pelo lado de baixo.
- Prova (`t13.cjs`, 1440 e 1280): centros de PR e SC a 38,5 px (30,8 a 0,8), zonas de toque de 44 px sobrepostas; na linha entre os dois, PR deixa de receber o toque a 15,4 px do próprio centro, sendo que o desenho tem raio de 15; SC fica com 23 px. ES e RJ: centros a 44,2 px, cada um com 22 px, sem folga nenhuma. CE e PE 49 px, SP e PR 49,9, SC e RS 50,2 (4 px livres entre as zonas).
- Estados pequenos (`t2-1440.json`, `t2-1280.json`): maior círculo livre para o dedo no DF 6 px, RJ 6 px (63 px² fora dos selos), ES nenhum ponto livre (o selo cobre tudo; chega-se pelo selo), SC 12, CE 12 a 14, AL 14, SE 14 a 17, PB 17. O DF, na prática, não se toca com o dedo.
- Causa: zona de toque fixa de 44 px (`.selo::after { inset: -7px }`, `src/css.txt` linhas 338 a 342) com selos a menos de 44 px um do outro; o último no DOM ganha a sobreposição.
- Correção sugerida: afastar os selos do Sul e do Sudeste (ou repartir a sobreposição meio a meio com `clip-path` na zona de toque); dar aos estados pequenos sem selo (DF, SE, AL, PB, RN) um ponto de toque próprio ou uma lista "outros estados".

**M3. Durante os 0,9 s do voo, toques são descartados sem resposta, e as duas setas de voltar se comportam diferente.**
- Onde: `#c-volta` (seta do cartão), pinos e mapa.
- Passos: tocar no selo de SP e, 250 ms depois, na seta de voltar do cartão: nada acontece, continua em SP. Repetir tocando na seta do título: volta ao Brasil. Tocar no selo de SP e, 500 ms depois, onde o pino "Famerp" vai aparecer: ignorado.
- Prova: `t6.cjs` em 1440 e `t6-1280.txt`: "seta de voltar DO CARTÃO: uf=SP (esperado: null)"; "seta de voltar DO TÍTULO: uf=null"; pino a 500 ms: `prova=null`. A 800 ms o pino já aceita o toque com opacidade 0, isto é, antes de ser visto.
- Causa: `if (palco.classList.contains('voando')) return;` no clique de `#c-volta` (`src/script3.txt` linha 573) e `pointer-events: none` nos pinos durante `.voando`; `#t-volta` (linha 555) não tem a guarda. Os pinos só entram com `animation-delay: .76s + i*40ms`, então cada nível do mapa custa cerca de 1,1 a 1,3 s até o próximo toque valer.
- Correção sugerida: aceitar o toque durante o voo (interromper e ir para o novo destino, como `voa()` já faz com `cancelAnimationFrame`); mesma regra para as duas setas; encurtar o voo e a entrada dos pinos.

**M4. Trocar o ano na ficha muda a altura do cartão e tira "Começar" de baixo do dedo.**
- Onde: `#cartao` nas fichas com edições em só alguns anos (UEA, Unicamp).
- Passos: abrir UEA, tocar em 2025 e depois em 2024. Abrir Unicamp, tocar em 2023 e depois em 2022.
- Prova (`t5.cjs 1440` e `t5-1280.txt`, mesmos números nas duas larguras): UEA, cartão 648 px em 2027 a 2025 e 436 px em 2024 a 2020; "Começar" vai de y=677 para y=465 (212 px). Unicamp, 436 px e, em 2022, 524 px (88 px). Fuvest (436) e ENEM (524) não mudam. A API de `layout-shift` não acusa nada porque os nós são recriados.
- Causa: o bloco "Qual prova de ..." só existe nos anos com mais de uma edição, e o cartão tem altura automática.
- Correção sugerida: reservar a altura do maior ano daquela prova (`min-height` calculada ao abrir a ficha) ou animar a altura.

### LEVE

**L1. "Ver resultado" e "Ver correção" afundam 1 px de estalo, sem transição.** `.liso { transition: filter .15s, background-color .15s }` com `.liso:active { transform: translateY(1px) }` (`src/css.txt` linhas 127 e 128): `transform` não está na transição, enquanto as teclas ao lado usam 0,12 s. Prova: `t11.cjs` ("Ver resultado (hist): :active muda transform; transição: filter, background-color"). Correção: incluir `transform .12s`.

**L2. Com mouse, o selo e o estado sobem fora de compasso, e o rótulo do estado cobre selos vizinhos.** Ao passar o mouse no selo de MG, o selo sobe 4 px num quadro só (y 485,5 para 481,5) e o estado sobe 7,3 px ao longo de uns 200 ms (`t7.cjs`). O rótulo "Rio de Janeiro, 4 vestibulares" (248x39 px) cobre os selos de GO, MG e ES. Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/fotos/f-hover.png`. Causa: `.selo.sobe { margin-top: -4px }` sem transição e com valor diferente de `.uf.tem.sobe` (`src/css.txt` linhas 300 e 342). Correção: mesmo deslocamento e mesma duração nos dois; posicionar o rótulo fora dos selos.

**L3. No toque, o nome do estado nunca aparece antes de entrar nele.** O rótulo `#rotulo-uf` só responde a mouse e a foco de teclado (`src/script3.txt` linhas 540 e 544); com o dedo, os selos mostram só o número. O mapa também não tem arrasto nem pinça próprios: arrastar em cima dele rola a página (`t6.cjs`). Correção: mostrar o rótulo no `pointerdown` do toque, ou sigla no selo.

**L4. O aviso de "Continuar" empurra tudo o que está abaixo em 63 px.** Tocar em "Continuar" em "Seus simulados" abre o aviso dentro do bloco; `#b3` cresce de 351 para 414 px e "Meus resultados" desce de y=1263 para y=1326 (documento de 1790 para 1852 px, 1440). Os avisos de "Refazer" e "Ver correção" crescem o detalhe em 52 px (1790 para 1842). Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/fotos/f-v2c.png`. O aviso de "Escolher os conteúdos" não empurra nada (tem lugar reservado). Correção: reservar o lugar ou sobrepor o aviso.

**L5. Na ficha da UEA, a lista de edições é cortada pelo rodapé e o título rola para fora.** Das 5 edições, a 4ª aparece pela metade atrás do rodapé; com o aviso de "Começar" aberto sobram 2 inteiras. Rolando a lista (76 px de curso), o nome da prova e a seta de voltar saem por cima e o texto fica cortado logo abaixo da busca, sem esmaecer. No fim do curso a rolagem passa para a página (`overscroll-behavior: auto`). Fotos: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/fotos/f-v1d.png` (3ª da 1ª fila e 1ª da 4ª fila) e `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/fotos/t6-1440-uea-rolado.png`. Correção: cabeçalho fixo no cartão, esmaecer também em cima, `overscroll-behavior: contain`.

**L6. Na busca, "PUC Minas" quebra em duas linhas.** Digitando "p", a linha da PUC Minas parte o nome em "PUC / Minas" porque o lugar ("Betim, Contagem e Poços de Caldas, MG") ocupa a largura; nas outras linhas o nome fica numa linha só. Igual em 1440 e 1280. Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/d/fotos/f-v2e.png`. Correção: `white-space: nowrap` no nome e deixar só o lugar quebrar ou encurtar.

**L7. O recado do rodapé aparece e some sem transição.** Tocar em "Noite" ou num item do menu: `#recado` passa de oculto a visível num quadro e some 2,6 s depois, também num quadro (`transition-duration: 0s`, sem animação; `t13.cjs`). Correção: 0,15 s de opacidade.

**L8. A respiração do camaleão nunca pausa, nem fora da tela.** No aluno novo, `espia-respira` (4,2 s, infinita, `src/css.txt` linha 675) gera cerca de 60 recálculos de estilo por segundo com o camaleão visível ou rolado para fora (`p2.cjs`: 90 em 1,5 s nos dois casos). Custo pequeno (6 a 27 ms por 1,5 s). Correção: pausar com `IntersectionObserver` ou `animation-play-state`.

**L9. Em aparelho com mouse e tela de toque juntos, o destaque de mouse fica preso depois do toque.** Com `(hover: hover)` verdadeiro e toque (`t8.cjs`): "Escolher os conteúdos" fica com a sombra de 4 px em vez de 3, e o item do menu fica com o fundo de destaque, até tocar em outro lugar. No iPad isso não ocorre (ver tabela).

**L10. Links do menu são arrastáveis e o título é selecionável.** Os 15 `<a>` têm `draggable` padrão e não há `-webkit-touch-callout: none`; o toque longo no título dispara `selectstart` (`t6.cjs`). No iPad, segurar um item do menu tende a abrir a prévia de link (não medido aqui).

**L11. Ao escolher a matéria, as vizinhas andam de 0,5 a 1,8 px.** O rótulo passa de peso 600 para 700 (`src/css.txt` linha 240) e alarga o botão; sem quebra de linha nem mudança de altura (`t5.cjs`). Correção: reservar a largura do negrito.

## Tabela de toque

Medidas em px a 1440 (entre parênteses, 1280 quando muda). "Efetivo a 0,8" é a altura ou o menor lado depois da redução. Hover preso depois do toque: no contexto de toque, `(hover: hover)` é falso e as 43 regras `:hover` estão todas dentro de `@media (hover: hover)`; fora dela há 0. Por isso a coluna é "não" em todas as linhas; as duas exceções em aparelho híbrido estão em L9.

| Elemento | Tem `:active`? | Transição (propriedades e duração) | Hover preso no toque? | Alvo (px) | Efetivo a 0,8 |
|---|---|---|---|---|---|
| Logo (`.marca a`) | não | nenhuma | não | 150x48 | 38 |
| Recolher menu (`.btn-ic`) | não | nenhuma | não | 34x34 | 27 |
| Item do menu (`a.item-nav`, 13) | não | nenhuma | não (híbrido: sim) | 220x38, vão 0 | 30 |
| Busca do topo (`.busca-btn`) | não | nenhuma | não | 520x40 | 32 |
| Dia/Noite (`.tema-seg button`) | não | nenhuma | não | 64 a 76x29, vão 2 | 23 |
| Perfil (`a.perfil-chip`) | não | nenhuma | não | 108x32 | 26 |
| Selo de estado (`.selo`, 15) | não | background-color .15s, color .15s, opacity .2s (não rodam após toque: nó refeito) | não | 30x30 desenhado, 44x44 de toque | 35 |
| Estado do mapa (`path.uf`) | não | fill .25s, transform .16s (só mouse) | não | maior círculo livre: DF 6, RJ 6, ES 0, SC 12, CE 12 a 14, AL 14, SE 14 a 17, PB 17, PE 18, PR 18, RN 20, SP 24, MG 40 | DF 5, RJ 5 |
| Campo de busca (`#q`) | não | nenhuma | não | 273x46 (257x46) | 37 |
| x da busca (`.busca-x`) | não | nenhuma | não | 44x44 | 35 |
| Sugestão da busca (`.sug button`) | não | nenhuma | não | 328x48 (312x48), vão 2 | 38 |
| Atalho de prova (`.atalho`) | sim: desce 2 px + sombra | transform .12s, box-shadow .12s, background-color .15s, border-color .15s | não | 312x66,5 (296x66,5) | 53 |
| Seta do título (`.t-volta`) | sim: 2 px + sombra | idem atalho | não | 44x44 redondo | 35 |
| Trilha (`.trilha li button`) | não | nenhuma | não | 60 a 153x44, vão 6 | 35 |
| Pino (`.pino`) | não | no rótulo: background-color, color, box-shadow, transform .15s (não rodam após toque) | não | 48 a 149x44 (zona 50 a 150 x 46 a 60) | 35 |
| Seta do cartão (`.c-volta`) | sim: 2 px + sombra | idem atalho | não | 44x44 redondo | 35 |
| Sigla da lista da cidade (`.sig`) | sim: 2 px + sombra | idem atalho | não | 152x52 (144x53) | 42 |
| Chip de ano (`.chip.num`) | sim: 2 px + sombra | idem atalho | não | 63 a 66x44, vão 6 a 7,7 | 35 |
| Chip de edição (`.chip`) | sim: 2 px + sombra | idem atalho | não | até 294x44 | 35 |
| Começar / Continuar da ficha (`#c-ir`) | sim: 2 px + sombra | transform .12s, box-shadow .12s | não | 312x52 (296x52) | 42 |
| Matéria (`.mats button`, 9) | não | border-color .15s, box-shadow .15s | não | 89 a 196x44 | 35 |
| Quantidade (`.qtd button`, 4) | não | background-color .15s, border-color .15s | não | 58x52 (52x52) | 42 |
| Escolher os conteúdos (`#b2-ir`) | sim: 2 px + sombra | transform .12s, box-shadow .12s | não (híbrido: sim) | 191,5x44 | 35 |
| Continuar (`.hist .tecla`) | sim: 2 px + sombra | transform .12s, box-shadow .12s | não | 100,7x44 | 35 |
| Ver resultado (`.hist .liso`) | sim: 1 px, sem transição | filter .15s, background-color .15s | não | 120x46 | 37 |
| Ingresso (`.r-bi`, 3) | não | transform .34s, box-shadow .3s, background-color .25s (nunca rodam: nó refeito) | não | 364 a 375 x 108 a 110 (313 a 323 x 102 a 104; vão 6,4) | 82 |
| Refazer as erradas (`.r-ir`) | sim: 2 px + sombra | transform .12s, box-shadow .12s | não | 269x52 | 42 |
| Ver correção (`.liso.quieto`) | sim: 1 px, sem transição | filter .15s, background-color .15s | não | 134x52 | 42 |

Gestos e atraso: meta viewport `width=device-width, initial-scale=1`; `touch-action: manipulation` só em `#mapa` (`auto` em `html`, `body` e em todos os botões); `-webkit-tap-highlight-color` transparente só em `button` (em `a`, `input`, contornos do mapa e contêineres fica `rgba(0,0,0,0.18)`); `user-select: auto` em tudo; 0 imagens; 0 listas com rolagem lateral; 0 `scroll-snap`; 0 ouvintes de `touchstart`, `touchmove` ou `wheel`.

## Cobertura

Testado e passou:
- Hover preso no toque: 43 regras `:hover`, todas dentro de `@media (hover: hover)`; 0 fora.
- Área de toque cobre o desenho: 28 tipos, 9 pontos cada, cobertura de 86% ou mais (as setas redondas dão 5 de 9 por causa dos cantos).
- Selo dentro do próprio estado: 15 de 15, nas duas larguras. Pinos sobrepostos ou fora do estado: 0 em 122 cenas (61 por largura).
- Arrasto não vira clique: 10 casos por largura (vertical sobre mapa, selo, cartão, título, matéria e ingresso; horizontal sobre mapa e ingresso; deslize de 8 px vale como clique e de 21 px não). Arrasto vertical sobre o mapa e os ingressos rola a página.
- Toques rápidos e duplos: 9 sequências por largura (duplo no selo, selo e seta do cartão, selo e seta do título, selo e pino em 5 intervalos, matéria e quantidade a 40 ms, 10 e 30 sem intervalo, ingresso 2 e 3 a 60 ms, duplo no ingresso, duplo em "Refazer"); só as de M3 falharam.
- Ouvintes não passivos de toque ou roda: 0.
- `prefers-reduced-motion`: 0 animações e 0 transições ativas; voo instantâneo (2 valores de escala, sem quadro intermediário); pinos aparecem na hora.
- Camaleão: não anda de lado (x único: 1197 em 1440, 1047 em 1280); só sobe na entrada e respira 5 px na vertical; o balão varia 0,2 px em x pela inclinação. Imagem de 460x662 exibida a 188 e 178 px de largura (sobra para tela 2x).
- Página parada (aluno ativo): nenhum trabalho de estilo, layout ou pintura; nenhum temporizador rodando.
- Contraste: 7.101 textos medidos em 1440 (mesmas cenas em 1280) contra o fundo real da foto; o menor é 5,20:1 ("Noite", 14 px); o texto branco dos selos fica entre 5,70:1 e 5,83:1; nenhum abaixo de 4,5:1.
- Fontes: só Familjen Grotesk e Inter Tight (nenhuma fonte de reserva) nas 122 cenas.
- Rolagem lateral da página: nenhuma nas 122 cenas. Texto cortado: nenhum além de L5.
- Alinhamento das bordas: palco, blocos, pilha de ingressos e detalhe começam em x=276 e terminam em x=1408 (1440) ou 1248 (1280). Folga mínima entre a caixa do título e o cartão: 176 px (1440), 32 px (1280).
- Foco de teclado visível: 24 tipos de parada do Tab com contorno de 2 px; no campo de busca e no pino o contorno vai para o contêiner e para o rótulo.
- Estados vazios (aluno novo), busca sem resultado ("zzz"), estado sem prova (DF, MS) e nomes longos (PUC Minas, Santa Casa, Anhembi Morumbi, EMESCAM, Acafe): fotografados e olhados, sem defeito além de L6.
- Sem `transition: all`; `transition: none` só sob movimento reduzido.
- Console e rede: nenhum erro e nenhuma requisição falha ao carregar esta página. O 404 conhecido é o `/favicon.ico` (conferido com `curl`); o Chromium sem tela não o pede.

Não pôde ser testado:
- iPad e Safari de verdade: só há Chromium instalado. Ficam sem medida o `:active` no toque real, o brilho cinza de toque em `a`, no mapa e nos contêineres com clique delegado, o zoom por toque duplo nos botões (que estão com `touch-action: auto`), a pinça e o menu de toque longo.
- Dedo encostado de verdade: o toque sintético do Chromium sem tela nunca liga `:active` e o toque longo de 850 ms ainda vira clique; a resposta ao dedo foi inferida por `:active` forçado.
- Ritmo do voo com placa de vídeo: aqui a rasterização é por software.
- Custo de pintura ao rolar a página: o gesto sintético de rolagem não rolou.
- Redução de 0,8 dentro da moldura da página de aprovação: os tamanhos efetivos foram calculados (x 0,8), não renderizados.
- Tema escuro: este protótipo não tem; "Noite" só mostra o recado "Esta prévia só tem o tema claro."
- Tempos: outros revisores usavam o Chromium ao mesmo tempo; cada medida foi repetida 3 vezes e os achados estão presos às causas no código.
