---
name: APRENDICE
description: Site de estudo para vestibulares pelas questões reais das provas, com fundo no tom da matéria (creme fora delas) e uma cor por matéria.
---

# Design System: APRENDICE

Versão compacta (09/11/2026). Texto longo anterior: `docs/historico/2026-11-09-antes-da-compactacao/DESIGN.md`. **Se este arquivo divergir do código, vale o código** (`app/src/estilo/*.css`, `app/src/dados/materias.ts`); se divergir do protótipo, vale o protótipo e corrige-se aqui.

## Regras de base
- Sistema = protótipo `app-atual/` (`design/materia.css`, `fontes.css`, `shell.html`); ver: `PUBLICAR=1 python3 design/gera_design.py` em `app-atual/`. Sistema, não conteúdo: telas e matérias novas seguem o sistema.
- Reproduzir referência, nunca copiar (princípio 12). Exceção: login segue a referência própria (Aprendice_Login_Pacote), com o painel e as vantagens na folha creme (o botão Google fica escondido até o dono criar as credenciais do Google; contas de verdade, 20/11/2026) (#FCFAF5 / #24201A, nunca branco), tema escuro e Dia/Noite no alto à direita; no celular e no tablet (≤930px) o formulário vem logo depois do logo, à vista sem rolar, e a apresentação desce (mesmas peças); textos no mínimo do sistema (16 / 13,5px). Ilustração pintada no escuro dentro de um cartão creme. Recados do serviço de contas (link enviado, link vencido) ocupam o lugar do subtítulo do painel; erros vão no aviso flutuante; rodapé do painel: o que é guardado + link "Privacidade". Modo administrador: o que é oculto para o aluno aparece com a etiqueta `etq aviso` "oculto para o aluno" (componentes existentes, sem estilo novo); como funciona em `docs/contas.md`.
- Conferir em 390, 768, 1280, 1440 px, claro e escuro (princípio 9).
- **Celular poupa rolagem (regra do dono, 28/11/2026):** no celular, tudo é dimensionado de forma proporcional e visível para caber o máximo possível por tela (mais de um item por tela, ícones, textos e espaços menores que no computador), para o aluno rolar o mínimo. Vale para todas as telas e para tudo o que for feito daqui em diante.
  - **Menos informação no celular, mais compacta (decisão d02 do dono, 02/12/2026):** "no celular, deixar como está. Precisamos reduzir o tanto de informações no celular de forma a reduzir a rolagem da tela. As informações precisam ser menores e mais compactas." No celular não se acrescenta bloco novo a uma tela sem tirar ou encolher outro (por isso a faixa de temas não entrou na capa do Treino geral); o que já existe fica menor e mais junto (letra, ícone, espaço entre itens e espaço interno dos cartões no mínimo do sistema), e o que é secundário sai ou fica atrás de um toque.
- Clima "mesa de estudo": fundo nunca neutro (véu da cor da matéria; creme fora das matérias, decisão do dono 19/11/2026), cartões levemente tingidos com borda 1px, sombra neutra discreta; cor da matéria só no que é da matéria; fora dela, grafite `neutro-c`. Claro é o padrão; escuro troca superfícies e clareia as cores das matérias.
- Proibido: emoji, ícone de glifo, rótulo-chamada (kicker) acima de título, brilho/sombra colorida, cor de matéria fora do escopo `.m-<id>`, verde/vermelho/âmbar fora de certo/errado/aviso, hexadecimal de matéria direto no CSS.

## Cores
- **Cor da marca (dono, 29/11/2026):** Tinta `#2B2722` (no escuro, creme `#E9E3D8`) no logo (com um risco de giz lima embaixo da palavra: forma feita à mão, mais cheia no começo e fina no fim, borda irregular e falhas de giz; `RISCO` e `FiltroGiz` em `ui/comum.tsx`, só no logo do menu lateral; dono, 03/12/2026. Na abertura do site o "Aprendice" é escrito em cursiva cheia e ligada, letra por letra, e em seguida a mão risca a barra da esquerda para a direita em 430 ms; o logo voa até o menu na cor do destino e os dois se cruzam num fade de 150 ms; `ui/Abertura.tsx`), no menu, nos botões principais e nos destaques fora das matérias; um único detalhe em lima `#B6D312` (sublinhado do logo, ponto, selo), nunca como texto no creme. Dentro de uma matéria vale a cor da matéria. Fonte: `docs/cores/paleta.json` → `marca`.
- **Início em destaque no menu (dono, 29/11/2026):** a barra inteira do Início é uma tecla em relevo bem discreto na cor da marca (degradê suave de tinta, brilho fino no alto, sombra de 1px; creme no escuro), com o ícone junto e um pontinho lima no fim, que fica aceso mesmo com outra aba aberta (dono, 03/12/2026); na barra do celular, a bolha do ícone vira a mesma tecla (`.nav-destaque` em `estilo/app.css`).

### Base (`base.css`, claro / escuro)
| Token | Claro | Escuro | Uso |
|---|---|---|---|
| papel / folha / folha2 / malha / linha / borda2 | ver "Superfícies" abaixo | | fundo, cartão, blocos internos, etiquetas neutras, bordas |
| campo-borda | #878A93 | #666A74 | campos e alternativas (3:1) |
| tinta / lapis / fraco | #17181C / #585B64 / #62656F | #EDEEF1 / #A3A6B0 / #8C8F99 | texto principal / apoio / metadado |
| neutro (`--c`,`--t`,`--p` fora de matéria) | #2B2D33 (ink #FFFFFF) | #D9DBE0 (ink #0C0D10) | grafite |
| `--s` fora de matéria | tinta 7% sobre a folha | tinta 3% sobre a folha | |
| certo / certo-bg | #0A7550 / #E2F6EE | #2FD39A / #0F2A22 | só certo |
| errado / errado-bg | #B3302A / #FCEAE7 | #FF7B6B / #2E1714 | só errado |
| aviso / aviso-bg | #8A6200 / #FBF1DA | #F5C451 / #2A2312 | só aviso, pegadinha, pausa |
| cad-papel / cad-tinta / cad-borda / cad-caneta | #FBF7EA / #1C2F74 / #E6DCC0 / #C0392B | #1C1B18 / #EFE8CF / #34312A / #FF8A7A | caderno (conta à mão) |
| lado (menu) | = folha | folha 70% + papel 30% | |
| verde-marca | #1A8038 | #4CC46E | marca (nunca ao lado do verde de Bio) |
| cad-marca (marca-texto) | #FFE36E | rgba(255,214,90,.28) | resultado da conta |

Sombras: `--sombra` 0 1px 2px rgba(21,25,51,.05), 0 8px 22px rgba(21,25,51,.06) (escuro: fio interno 3% + 0 8px 24px preto .22); `--sombra-alta` 0 2px 6px .08, 0 18px 48px .14 (escuro .5); `--sombra-folha` 0 1px 2px .04 (escuro nenhuma); `--sombra-tema` 0 1px 2px .04, 0 10px 26px -18px .22. Foco de campo: anel 3px de `--c` a 22% + borda `--t`. Seleção: `inset 0 0 0 1px` na cor do estado. Borda primeiro: sombra nunca substitui a borda.

### Superfícies: fundo nunca neutro (decisão do dono, 19/11/2026; `base.css`, bloco "SUPERFÍCIES")
Regra: **o fundo e os cartões nunca são branco nem preto.** Dentro de uma matéria (`.casca.em-materia`, rotas `/m/<id>`) o fundo ganha um véu da cor principal dela (`--p`); fora das matérias (início, simulados, revisão, perfil, busca, entrada), creme quente. Cartão sempre levemente tingido. Proporções **fixas**, iguais nas nove matérias, calibradas para dar exatamente os valores aprovados de Biologia.

| Token | Claro | Escuro |
|---|---|---|
| papel (fundo), fora das matérias | #F5F0E6 | #1A1712 |
| folha (cartão), fora das matérias | #FCFAF5 | #24201A (café) |
| papel, em matéria | `color-mix(in srgb, var(--p) 8%, #FDFBFA)` | `color-mix(in srgb, var(--p) 10%, #0A0B0E)` |
| folha, em matéria | `color-mix(in srgb, var(--p) 2.5%, #FFFEFC)` | `color-mix(in srgb, var(--p) 11%, #121417)` |
| folha2 | folha 30% + papel 70% | tinta 4% sobre a folha |
| linha / borda2 | tinta 11% / 18% sobre a folha | tinta 7% / 13% sobre a folha |
| malha | tinta 7% sobre a folha | tinta 3% sobre a folha |

Resultado por matéria (papel / folha):

| Matéria | Claro | Escuro |
|---|---|---|
| Biologia | #EEF4EA / #FAFCF7 | #0F1A12 / #17241A |
| Química | #FAE9F1 / #FEF8F9 | #1E0C1B / #271524 |
| Matemática | #EBECF3 / #F9F9FA | #0C101D / #131927 |
| Português | #F4ECF7 / #FCF9FB | #171022 / #1F192B |
| Física | #FCF0E6 / #FFFBF6 | #21160D / #2B1F14 |
| História | #F2ECE8 / #FCF9F6 | #151110 / #1D1918 |
| Geografia | #EAF0F0 / #F9FAF9 | #0A1519 / #121E22 |
| Inglês | #F7E7E9 / #FDF8F7 | #1A0A11 / #231219 |
| Filosofia e Sociologia | #FBF5E8 / #FEFCF6 | #201C0F / #2A2617 |

Contraste (19/11/2026, todas as matérias e o creme, nos dois temas): tinta ≥ 13,0:1, lapis ≥ 5,7:1, fraco ≥ 4,7:1 em fundo e cartão; cor da matéria (`--t`) ≥ 4,65:1 no cartão e ≥ 4,18:1 no fundo (Química clara; passa 3:1 de texto grande e ícone; texto pequeno na cor da matéria fica nos cartões). Exceções que continuam: o print da questão é a página da prova (papel branco dela; o quadro em volta segue o cartão); o caderno da resolução animada é `cad-papel`; os círculos dos ícones continuam claros no escuro.

> **22/11/2026 (dono): título da matéria em destaque no escuro.** Faixa do título no escuro quase neutra (tom suave da
> matéria a 22% → 12% sobre a folha, contorno de 1 px na cor) e o título em Dancing Script 22% mais claro que a letra da
> matéria. Contraste medido nas 9 matérias: escuro 7,1 a 10,1; claro 4,8 a 8,4.

> **22/11/2026 (dono): equilíbrio de cor na matéria** ("não padronizar tudo e botar tudo rosa; tem que haver equilíbrio").
> A cor da matéria fica no título (Dancing Script), no item ativo do menu, no progresso, nos destaques e nos botões. O
> resto é neutro: círculo dos ícones de tema em cinza-claro neutro (`icones-tema.css`), faixa do título com o tom suave
> da matéria a 45% sobre a folha, capa do Treino geral da matéria em `--folha` com filete de 4 px na cor da matéria
> (`telas.css`), e no escuro os cartões da matéria com 5% da cor (antes 11%).

> **22/11/2026 (dono): fundo neutralizado.** O véu da matéria no fundo da página (`--papel` em `.casca.em-materia`) caiu de
> 8% para 3% da cor principal no claro e de 10% para 4% no escuro, para as cores das abas, ícones e botões não se
> confundirem com o fundo. Os cartões (`--folha`) não mudaram. Os valores aprovados de Biologia citados acima valiam até
> esta data.

### Folha de caderno: o fundo de todas as telas (pedido do dono, 20/11/2026; `base.css`, bloco "FOLHA DE CADERNO")
"A ref é a folha de um caderno": o fundo (`--papel`) é papel quadriculado, e os cartões e ícones (`--folha`, lisos) ficam
por cima, destacados. Só CSS, sem imagem.
- Grade: quadrado de 48 px (`--quadro-passo`; "quadriculado aberto", dono, 27/11/2026), linha de 1 px em `--quadro` = azul misturado ao próprio `--papel`
  (claro: `#3F7FD6` 6%; escuro: `#8DB4E2` 4%). Por ser mistura com o fundo, acompanha o creme de fora e o véu de cada
  matéria, nos dois temas.
- Margem: linha vertical de 2 px em `--margem` (rosa `#E2487E` 22% no claro; `#EE6E9A` 16% no escuro (22/11)), no fundo da coluna
  principal (`.principal`), no meio do espaço livre à esquerda do `.conteudo` (`--pag-x` × 0,5, somado à sobra quando o
  conteúdo fica centralizado em telas largas); vai da barra do topo até o pé (a barra do topo, quase opaca, fica lisa).
- Gráficos com linhas de referência finas (Início, "Seu desempenho por matéria") ficam sobre papel liso (`--papel`),
  para não se confundirem com a grade.
- Aplicada em `body` e `.casca.em-materia`. Regra de manutenção: o `body` usa `background-color` (a forma abreviada
  `background` apagaria a grade). Barras fixas semitransparentes (topo, navegação da questão) ficam praticamente lisas por cima da folha.
- Nada de animação; textos diretamente sobre o fundo mantêm contraste AA (a linha é fina e clara).
- **Texto na grade (dono, 27/11/2026; `estilo/grade-texto.css` + `ui/gradeTexto.ts`, variante compacta aprovada).** No celular (≤700px), título que quebra fica com duas linhas por quadrado, como o texto (dono, 27/11/2026). O texto de apoio logo abaixo do título desce 6px a mais (dono, 28/11/2026). Navegador sem `text-box` (Firefox, Chrome antigo): `gradeTexto.ts` mede o espaço acima das maiúsculas e abaixo da base e compensa, para o texto ficar igual em todos os navegadores (dono, 28/11/2026).
  "Textos que estão sem base terão o fundo como a base deles": o texto que fica direto sobre a folha (fora de cartões e
  folhas, cujo interior não muda) é organizado como num caderno quadriculado.
  - **Grade ancorada na coluna de conteúdo:** a grade é desenhada no `.principal`; a linha vertical passa pela borda
    esquerda do `.conteudo` (também centralizado em telas largas), e a primeira linha horizontal fica meia linha (24 px)
    abaixo da barra do topo, onde o conteúdo começa (`.conteudo` com 24 px em cima).
  - **Título** (da tela, de seção, nome da matéria na tela do tema): uma linha por quadrado (entrelinha 48 px), com a base
    das letras sentada na linha do quadro.
  - **Texto** (apoio, migalhas, frase da região, nota solta): duas linhas por quadrado (entrelinha 24 px); a 1ª linha
    senta no meio do quadrado (linha não desenhada) e a 2ª na linha do quadro. Título e texto começam sempre numa linha
    desenhada; o apoio de duas linhas ocupa o quadrado logo abaixo do título.
  - **O texto começa na linha vertical** do quadriculado (no Perfil, o nome começa dois quadrados depois do avatar: 64 + 32 px).
  - **Blocos e cartões** começam na linha do quadro ou na meia linha (24 px), a pelo menos 8 px do que vem antes
    (`gradeTexto.ts` mede a tela e ajusta só a margem de cima de cada bloco).
  - Técnica: `text-box: trim-both cap alphabetic` + `padding-top: calc(passo - 1cap)`; a caixa do texto ocupa passos
    inteiros e termina na base da última linha. Telas de questão e treino (sem `.conteudo`) e o interior dos cartões
    ficam como estão.

### Matérias (paleta do dono, `docs/cores/paleta.json`; `materias.ts`, conferido por `unificacao.test.ts`)
| Matéria (id) | Principal `--p` | Texto claro `--t` | Texto escuro | Fundo claro `--s` | Fundo escuro | Sobre principal | Botão claro `--c`/`--ink` |
|---|---|---|---|---|---|---|---|
| Biologia (bio) verde-folha | #3FA535 | #138404 | #51A948 | #E3FCE0 | #173613 | #17181C | #138404 / branco |
| Química (qui) magenta | #D31A8D | #D31A8D | #F65BB0 | #FFEEF5 | #471D33 | #FFFFFF | #D31A8D / branco |
| Matemática (mat) azul-marinho | #1F3FA6 | #1F3FA6 | #6B93F6 | #EEF4FF | #1D2C51 | #FFFFFF | #1F3FA6 / branco |
| Português (por) roxo | #8A3FD1 | #8A3FD1 | #B679FC | #F6F0FF | #35244A | #FFFFFF | #8A3FD1 / branco |
| Física (fis) laranja | #F27700 | #B2580D | #F27700 | #FFF0E8 | #482206 | #17181C | #F27700 / #17181C |
| Geografia (geo) azul-petróleo | #0F6E7A | #0F6E7A | #59A0AB | #DCFAFF | #00353B | #FFFFFF | #0F6E7A / branco |
| História (his) marrom couro | #75451D | #75451D | #B77B4C | #FFF0E6 | #472302 | #FFFFFF | #75451D / branco |
| Inglês (ing) vermelho-cereja | #AC002A | #AC002A | #FE3E3A | #FFEFEF | #4B1D1F | #FFFFFF | #AC002A / branco |
| Filosofia e Sociologia (fs) amarelo-ouro | #E8B616 | #8C6C02 | #E8B616 | #FFF3D5 | #3B2B00 | #17181C | #E8B616 / #17181C |

- Escopo `.m-<id>` (injetado por `EstiloMaterias`); ao entrar na matéria a casca ganha `.em-materia .m-<id>` e o site inteiro assume a cor (menu, abas, onda, anel, título, botões, barras, faixa).
- No escuro: `--c` = `--t` = texto escuro, `--ink` #17181C. `--sv` = 13% de `--c` sobre a folha; `--sv2` = 7%.
- Uso: `--p` barras, anéis, pontos; `--t` todo texto colorido (nunca `--c`); `--s` etiqueta do tema ativo, item ativo do menu, fundos de destaque; `--c`/`--ink` botão. Trilho de barra neutro (`linha`). fs no claro: barra amarela com contorno 1px no tom de texto.
- Azul "todas as matérias" (só no Início, não é cor de matéria): `--misto-a` #E3EBFB/#18233D, `--misto-b` #EEF3FD/#131B2E, `--misto-borda` #D3DFF7/#26324F, `--misto-btn` #12306F/#9DB7F6 (letra #FFFFFF/#0C0D10), `--misto-t` #1C3FC4/#A8C0FF.

## Tipografia
Guia do dono `docs/fontes/Guia-tipografico-APRENDICE.pdf`. Fontes servidas pelo site (`app/src/assets/fontes/*.woff2`, OFL; `@font-face` em `base.css`); papéis em `tipografia.css` (carregado por último). Uma fonte por papel; nunca peso < 400 em texto. **Títulos em Inter Tight** (`--titulo`; referência do dono, 02/12/2026): título da tela, título de bloco, o nome da prova e os números grandes do Início; textos seguem em Familjen Grotesk; o nome da matéria segue em Dancing Script.

| Papel (variável) | Fonte | Peso | Celular (≤700) | Computador (>700) | Entrelinha |
|---|---|---|---|---|---|
| Título da matéria (`--fs-materia`) | Dancing Script | 700 | 42px | 54px; 62px ≥1700; 70px ≥2200 | 1.05 |
| Título da tela (`--fs-tela`) | **Inter Tight** (dono, 02/12/2026) | 800 | 25px | 32px | 1.15, -0.022em |
| Seção/bloco (`--fs-secao`) | **Inter Tight** | 700 | 19px | 21px | 1.2 |
| Tema e conteúdo (`--fs-tema`) | Familjen | 600 | 15px | 17px | 1.3 |
| Texto (`--fs-texto`) | Familjen | 400 | 16px | 16px | 1.5 |
| Secundária (`--fs-info`) | Familjen | 400 | 13.5px | 14px | 1.4 |
| Explicação da correção e teoria (`--fs-expl`) | Literata | 400 | 16.5px | 17px | 1.6 |
| Conta à mão (`--fs-mao` / `--fs-mao-grande`) | Caveat | 500 | 21 / 24px | 24 / 26px | 1.35–1.55 |
| Botão (`--fs-botao`) | Familjen | 600 | 15px | 15px | 1 |
| Login | DM Sans | — | só na tela de entrada | | |

- Dancing Script: só o nome da matéria (máx. 2 palavras, nunca < 24px). Caveat: só conta e fórmula do caderno. Literata: só texto longo da correção e da teoria.
- Rótulos/etiquetas: 600 no tamanho secundário; caixa alta só em rótulos curtos (áreas 13px 0.08em, "SUA RESPOSTA"). Números de tempo/placar/porcentagem tabulares.

### Fração, notação e conta × texto (`logica/fracao.ts`, `notacao.ts`, `ui/Fracao.tsx`, `ui/maoGlifos.tsx`, `ui/Formula.tsx`; testes `fracao`, `notacao`, `motorConta`, `indiceMenor`)
- **Fração sempre empilhada** (`'frac'` desligado): barra 1,5px na cor do texto, 0,86em; em texto corrido 0,8em sem abrir a entrelinha. Vale para "/", "÷" e " / " ("6√5/5" = (6√5) sobre 5). Ficam na linha: datas, unidades ("km/h"), pares ("A/a"), versos, alternativas ("A / B"). Texto original escondido para leitor de tela.
- **Conta por extenso na explicação empilha como na conta** (decisão d11 do dono, 02/12/2026: "se for conta em explicação, use embaixo do outro, pois na conta será usado um embaixo do outro"; `contasPorExtenso`, teste `contaPorExtenso`): em Mat, Fís e Quí, a razão nomeada ("razão carga/massa", "relação carga/massa", "razão lucro/custo", "a razão B/A é comprimento/tempo²", "Velocidade seria comprimento/tempo"), a divisão por extenso numa igualdade ("= trabalho que falta ÷ ritmo novo", "n = 7,2 × 10¹⁷ átomos ÷ 6,0 × 10²³ átomos/mol"), o "ao quadrado ÷" ("x ao quadrado ÷ C = K") e a razão entre parênteses ("(distância ao vértice ÷ h)²") empilham com o nome inteiro em cima e embaixo. Unidade e par de "ou" continuam na linha.
- **Nuclídeo não é fração**: "207/82 Pb" vira índices à esquerda (massa em cima, Z embaixo, 0,62em), só quando o de baixo é o Z do símbolo.
- **Notação**: "10^−2", "SO4^2−" sobem; "V_R", "h_{máx}", "a1", "s2" descem; fórmula química com índice e carga automáticos só quando todos os símbolos são elementos. Em Física, maiúscula com um algarismo ("R1", "V2", "E0") também desce; nas outras matérias "G1", "T3", "C4" são nomes e ficam. Não viram índice: "2x", "3a", unidade depois de número ("50 m2") e códigos de dois algarismos ("M04", "Q01").
- **Índice e expoente menores que a letra** (dono, 27/11/2026: "o caractere que será substituído por algum valor deve ser maior que o caractere que é usado embaixo dele como sigla"): na letra à mão (Caveat: resolução animada, caderno, fórmulas, conta no texto) 58% da letra, índice com `top` .4em e expoente −.7em (na medida da letra pequena); no texto (Familjen, Literata) 60%, .34em / −.64em. Índice e expoente na mesma letra ("v₀²") ficam um em cima do outro. Os números pequenos do Unicode ("v₀", "10⁻⁹", "Xᴴ"), que a Familjen e a Literata não têm, saem em `<sub>`/`<sup>` na letra do texto (`miudos`; o caractere dos dados fica no documento).
- **Sinais à mão do tamanho das letras** (dono, 27/11/2026: "todos os caracteres devem estar alinhados e ser do mesmo tamanho"): o que a Caveat não tem (Δ, √, setas, ≈ ≤ ≥ ≠ ∞, letras gregas, ℓ) é desenhado em traço de caneta 6,5 (`ui/maoGlifos.tsx`) pelas medidas da Caveat: linha de base y 84 de 100, Δ na altura da maiúscula (0,62em), seta e "≈" no eixo do "=", gregas minúsculas na altura do x. Vale na resolução animada, no caderno da teoria (item de fórmula) e nas fórmulas LaTeX (`Formula`, inclusive revisões em slides); a seta do vetor é desenhada logo acima da letra (mais baixa sobre letra sem haste).
- **Conta dentro de texto e de título** (dono, 27/11/2026, opção B; `comContasMarcadas`, `.mt`): no título, no texto e no "Cuidado" do cartão de teoria e no nome e frase do conteúdo do tema, a expressão ("s × t", "v = λ · f", "ax² + bx + c = 0", "Δs", "Δ ≥ 0") sai na letra à mão do caderno (Caveat 600, 1,3em, `cad-tinta`, sem abrir a entrelinha), com os sinais desenhados, e não quebra no meio. Variável sozinha na frase ("eixo t") fica no texto.
- **Conta × texto** (`contaEhTexto`, `comecaComConta`; regras detalhadas no código e nos testes): em Por, Ing, His, Geo e fs a "conta" de um passo é sempre texto; nas outras, trecho citado, frase e frase explicativa com poucas expressões são texto; linha que **começa** com conta (ou tem equação de seta entre fórmulas) continua Caveat. Texto sai em Familjen 400 16px sobre `folha2` com fio de 3px à esquerda. Fração dentro de citação da prova entre aspas fica na linha, como a banca escreveu (`trechosCitacao`; dono, 23/11/2026).

## Formas e medidas
- Cantos (`base.css`): `--r-item` 9 (menu), `--r-p` 10, `--r-ctl` 11 (botões, campos), 12 (alternativas, blocos internos), 13 (botão grande), `--r` 14 (folhas), `--r-bloco` 16, `--r-dest` 18 (destaques), pílula 20; etiqueta 8. Borda 1px em superfícies, 1.5px em controles de escolha.
- Espaços: 4, 8, 12, 16, 22 (bloco), 28 (grade/seção). Curva `--curva` cubic-bezier(.2,.7,.2,1).
- Página: `--pag-max` 1440px, padding 22/32/48 (14/16/32 até 700; +68px das abas no celular; o topo do `.conteudo` passa a 24px, meia linha da grade: "Texto na grade"); `--pag-estreita` 880px (escada). **≥1700px: 1680px, margem 40px; ≥2200px: 1920px, margem 48px** (todas as abas). Telas de uma coluna usam a coluna das outras (título no mesmo x).
- Breakpoints: 2200, 1700 (telas grandes), 1250, 1180 (menu → trilho), 1101 de área útil (questão em 2 colunas), 1100, 900, 700 (margens 16px), 640 (abas do celular), 520, 480, 420.

## Componentes

### Botões
| Tipo | Altura | Canto | Padding | Cor |
|---|---|---|---|---|
| Primário | 46px | 11 | 0 20 | `--c`/`--ink`, sombra 1px |
| Pequeno | 38px | 10 | | |
| Grande | 56px | 13 | 0 30 | |
| Capa do treino geral | 66px, mín. 380px (largura toda até 899) | 16 | 16 40 | |
| Secundário | 46px | 11 | 0 20 | tinta a 7% (hover 11%), sem borda |
| Fantasma | 46px | 11 | 0 12 | transparente, `lapis`; hover `folha2` |
| Perigo | 46px | 11 | | `errado`, letra branca |
| Ícone | 40×40 | 11 | | folha, borda 1px; marcado `--c` + `--sv` |
Hover brilho +5%; pressionar desce 1px; foco contorno 2px `--t` afastado 2px; desabilitado 45%.

### Outros
- **Campo**: 48px, canto 12, borda `campo-borda`, rótulo 600 acima; foco borda `--t` + anel 3px. Erro em bloco `errado-bg`.
- **Chip**: pílula 20, borda `linha`, `lapis` 500 14.5px (entrelinha 1.2), padding 7/14; selecionado fundo `tinta`, letra `papel`.
- **Alvo de toque** (≤700px ou toque): 44×44 mínimo; controle menor (chip, link "Trocar", migalha, botão pequeno, sanfona, Dia/Noite, setas, cronômetro) ganha uma área invisível centrada de 44px (`::before`), sem mudar o desenho.
- **Etiqueta**: canto 8, 13px 600; neutra `malha`/`lapis`, da matéria `--sv`/`--t`, semânticas `*-bg`/cor.
- **Folha/cartão**: `folha`, borda 1px `linha`, canto 14 (18 nos destaques), padding 20–22 (14–18 compactos); sem sombra por padrão; clicável: hover `borda2` + sobe 1px. Destaque da matéria: lavagem diagonal de `--c` 14–16% até 70% da largura, borda com 30% de `--c`.
- **Ícones de interface**: Lucide, traço 1.75, 18–22px, sem preenchimento.

## Casca
- **Menu lateral** (>1180px): 244px, fundo `lado`, borda 1px, `--sombra-lado`; padding 18/12/12. Logo 150×48; botão recolher 34px (canto 9). Itens 38px, padding 9/12, canto 9, ícone 20px a 12px do texto, 15px 500 `lapis` (nome longo quebra em 2 linhas, nunca cortado); hover tinta 4%; ativo 600 `tinta` sobre tinta 7% (na matéria: `--s` e `--t`). Grupo: 14px 500 `fraco`, ponto 6px, padding 16/12/5. Rodapé: meta da semana (anel 44px, padding 9/12/7; "0 de 150", "meta da semana", "hoje 0 · ontem 0") e Configurações. Onda verde e pontilhado no pé, nunca cortados. **As nove matérias ficam visíveis, uma embaixo da outra, todas iguais, sem o grupo "Outras matérias"** (dono, 27/11/2026), na ordem Matemática, Português, Química, Biologia, Física, História, Geografia, Inglês, Filosofia e Sociologia (`ORDEM_MENU` em `dados/materias.ts`, confirmada pelo dono; é a ordem de TODAS as listas de matérias do site: `MATERIAS_ATIVAS`, Início, Desempenho, Matérias do celular, Simulados, Revisão). Para caber: até 880px de altura, itens de 34px e respiros do logo e do grupo menores; até 800px, rodapé e meta mais justos; abaixo disso só a lista (Início, matérias e Estudo) rola por dentro, com as pontas esmaecidas, e logo, meta da semana e Configurações ficam sempre à vista. Ícones das matérias no menu: Lucide de traço (História = ampulheta, Filosofia e Sociologia = balança, Inglês = idiomas).
- **Trilho** (641–1180px e menu recolhido): 64px, padding 14/8, itens 40px (36px em tela de até 900px de altura, para as nove matérias caberem), só ícones, mesma lista e ordem do menu; botão de 34px esconde/mostra (preferência salva no navegador).
- **Menu no estudo**: continua visível na questão, treino, flashcards e simulado; some só em "Tela cheia" (Esc sai).
- **Tema no celular e no tablet** (dono, 27/11/2026): segue o tema do aparelho; o seletor Dia/Noite só aparece no computador (`TEMA_DO_APARELHO` em `ui/Casca.tsx`: ≤640px ou tela de toque); nas Configurações, no celular, a frase "No celular e no tablet, o tema segue o do aparelho." no lugar das opções.
- **Topo**: 61px + linha 1px (57px até 640), padding 0 28 (0 12), 14px entre peças. Busca até 520px (mín. 200), 40px, canto 10, ícone 17px, `Ctrl K` só >1180; até 640 a busca tem 44px mín. e quebra em 2 linhas (15px, 1.2), sem reticências. Resultados: cada grupo uma vez, na ordem do melhor resultado, com os flashcards sempre depois de matérias, temas e conteúdos; singular e plural casam (`logica/busca.ts`). O texto do campo promete só o que a busca acha (matérias, temas, conteúdos, flashcards e provas; questões não). Esc fecha com o foco em qualquer lugar da janela. Dia/Noite segmentado (padding 3, canto 10, botões 6/11 canto 7, 14px 500; rótulos somem ≤900). Perfil: avatar 32px `tinta` + nome 15px 500 (nome some ≤900; perfil vai para as abas ≤640).
- **Abas do celular** (≤640): 68px, 5 destinos, botão 56px, pílula 56×32 (canto 16) com ícone 22px, rótulo 12px 500; ativa tinta 9%.

## Telas

### Início (`telas/Inicio.tsx`, `inicio.css`; redesenho montado com o dono em 01–02/12/2026)
- Página lisa, montada aos poucos com o dono. Sem quadriculado (só nas telas de estudo), sem botões de matéria (estão no menu).
- **Fundo**: monograma "A" cursivo em relevo seco (sem tinta, só luz e sombra) pela área do conteúdo, fixo, e o nome "Aprendice" em relevo maior no centro da aba, com um respiro sem "A" em volta. Imagens em `assets/inicio/` (miolo transparente, uma versão clara e uma escura). `.in2-fundo`.
- **Prova em destaque**: abas de pasta com as provas-alvo do cadastro (a aberta se funde ao ingresso, com a curva de baixo em espaço próprio, sem a vizinha cobrir; o "+" abre a janela "Provas que você vai fazer", no meio da tela, com busca e filtro por região; cada prova marcada vira uma aba; dono, 02/12/2026) e o ingresso em tinta: "Sua prova em destaque", nome e ano (ano em lima), "Treinar só <prova>" (sessão só com questões dessa prova) e "Fazer um simulado". Canhoto lima picotado: semanas até a prova (dias, quando faltam 3 semanas ou menos) e o selo "previsto", "oficial" ou "sua data", com a fonte. Datas em `dados/datasProvas.ts`; a data do aluno (perfil) vale acima. Sem data: "a definir" e "Informar a data".
- **Faça um simulado** (dono, 03/12/2026): no ingresso, no lugar de "Treinar só <prova>", os anos das provas anteriores (do mais novo ao mais antigo), cada um abre o simulado daquele ano (`.in2-anos`). Acima, "Faça um simulado" à mão (Caveat, lima) que se escreve ao abrir, ganha um traço, pisca 2 vezes e fica completa, com uma seta à mão apontando para os anos (`.in2-chamada`, `.in2-seta`). Sem simulados da prova: "Ver a prova" e "Simulado". Textos curtos: "Sua prova", sem frase de apoio; "tudo em dia"; "Seu desempenho".
- **Revisão de hoje** (sem título): número grande com marca-texto lima, "Revisar agora" logo ao lado, e as revisões dos próximos 7 dias em barras.
- **Seu desempenho por matéria** (modelo D2, dono, 02/12/2026): período 7 dias, 30 dias, Tudo; três números em colunas (questões feitas com "+N nesta semana", acerto com a variação do mês, dias seguidos) e, embaixo, as 9 matérias em barras inteiras com a cor, o acerto e o número de questões. **Dias seguidos** ficam aqui (a pílula dourada do topo saiu): número na cor do texto com um feixe de luz clara que passa devagar a cada 8 s (`.in2-d2-dias`; sem movimento com `prefers-reduced-motion`).
- **Aba Desempenho removida** (dono, 02/12/2026: "esta aba deve ser deletada"): `/desempenho` leva ao Início; saiu do Perfil e da busca.
- Números: `logica/inicio.ts`, `logica/estatisticas.ts`, `logica/revisao.ts`.

### Matéria
- **Capa da matéria** (`CapaMateria` em `telas/Materia.tsx`; capas do dono `docs/capas/<m>/REF-CLARO|REF-ESCURO.png`): faixa 3:1 com altura 120–300px (`--H`), canto 18, fundo em degradê na cor da matéria no claro (100°, `--p` 10% → 18% em 45% → 34% sobre `--folha`: claro atrás do título, mais forte atrás da arte, para a arte não sumir — dono, 28/11/2026) (escuro com leve degradê no alto à esquerda); cabeçalho à esquerda (nome em Dancing Script, pode quebrar só aqui; sem frase de apoio — "N temas · questões reais…" saiu da capa e do topo de todas as abas da matéria, dono, 27/11/2026; o anel de acerto continua); arte à direita = um WebP por matéria montado por `app/scripts/capas.py` a partir das peças PNG (originais intactos), caixa em `src/dados/capas.ts`; ≤520px arte até 100px de altura. **Reflexo no vidro** (dono, 29/11/2026, substitui o "sem sombra de chão" de 09/11): cada objeto reflete numa base de vidro, espelhado na linha onde toca o vidro (coluna a coluna; base reta, aresta ou ponto de contato, definido peça a peça em `CONTATO` de `scripts/capas.py`), fosco (45% da saturação), 32% de opacidade no contato e sumindo em 30% da altura da peça; base redonda (frasco, lâmpada, ampulheta, globo, coruja) reflete reto a partir do ponto de contato, sem deformar (dono, 29/11: "reflexo esticado"); sombra fina de contato; peças que flutuam refletem a partir do chão da cena. A arte encolhe o necessário para o reflexo caber.
- Depois: faixa de temas; **Treino geral + Meu progresso** lado a lado; atalhos (continuar, flashcards, revisão, simulados; colunas mín. 230px, uma ≤700). A folha das áreas (temas por área, com ícone e círculo de progresso) saiu de todas as matérias (dono, 03/12/2026: "essas informações podem ser deletadas em todas as matérias"); os temas ficam só na faixa do topo.
- **Treino geral (capa)**: arte à direita (em cima ≤899); 3 contadores (Questões de prova, Completar a frase, Flashcards; até 170px, ~170×102, 4 linhas, gap 10, padding 10/12, canto 12, barra 4px); botão 66px mín. 380px; "15 itens por rodada…" 8px abaixo. Arte 170px (150 ≤1250; some entre 1101 e 1500; 240×190 ≤700).
- **Meu progresso** (`.mp`, `telas.css`): grade 1,75fr : mín. 300px (>1100; empilha ≤1100; só ele quando não há treino); padding 18/22, canto 18, borda `linha`; título 700 17px com fio embaixo; total 34–42px 700 + 15px ("N questões resolvidas", sem o total da matéria); barra 10px segmentada (gap 3); legenda 14px com ponto 10px; números 24px 700 + 14px (gap 22); gráfico de colunas 64px de altura, colunas até 22px em `--p` a 55% (hoje `--p` cheio), rótulos 12px 500, legenda 13px; ≤700 padding 18/18/20.
- **Faixa de temas**: cartões 196px (216 ≥1700; 232 ≥2200; 150 ≤640), gap 14, padding 8/8/18, canto 16, `--sombra-tema`; área do ícone 128px (100 ≤640) com ícone 112px; nome 2 linhas fixas (2,6em), nunca cortado: se pediria 3, o cartão alarga de 10 em 10px (`--ft-w`, medido em `FaixaTemas`); barra 4px no pé; hover sobe 2px. Atual: borda `--p` 60% + anel 3px. Compacta (dentro de tema/conteúdo): 150px, padding 4/4/16, área 84px, ícone 76px. Rola com encaixe, roda do mouse (para baixo = direita). **Computador com mouse: ciclo infinito** (dono, 27/11/2026; `ui/rolo.ts`): com o cursor sobre a faixa a roda gira só a faixa, nunca a página; depois do último tema vem o primeiro (cópias da lista com `aria-hidden`/`tabIndex -1`), as setas também ciclam e ficam sempre à vista; toque e celular como antes. "Suas matérias" do Início não cicla (`semCiclo`). Na faixa, máscara 64px, setas 40px na altura do centro do ícone (nunca sobre o nome).
- **Folha das áreas**: removida (dono, 03/12/2026). As áreas continuam nos dados (`areas`), usadas nos flashcards.

### Tema
"‹ Todos os temas" (padding 8/10/8/4); capa do tema (padding 28/30, 20/18 ≤700; canto 18; lavagem): ícone 100px a 22px do texto (74px até 420px: o celular reduz, decisão do dono 20/11/2026), "Tema N de M · Matéria", título `--fs-tela`, números em % ("x% feito · acerto y% · K conteúdos"); 3 barras por nível (Básico, Intermediário, Avançado; gap 18, barra 8px, % à direita); ações a 24px: Começar (60px, canto 14, padding 16/34), "K conteúdos · do mais fácil ao mais difícil", "Teoria em cartões · N" (46px, canto 11; largura toda ≤700), "Revisão" (abre a essencial). "O que você vai encontrar" (padding 18/22/10, canto 16): ponto 8px `--p` + nome + resumo + "feitas/total" + barra 6px + seta (conteúdo praticado com a reserva de todas as regiões leva a linha `--fs-info` `fraco` "De outras regiões: nenhuma questão … neste conteúdo"); pé com tema anterior/próximo.
- **Quantidade de questões só nos conteúdos** (CLAUDE.md, vocabulário): a matéria e o tema mostram o progresso em % e barras, nunca "N questões" nem "x de N"; o número de questões aparece na lista de conteúdos, na Escada e na busca.

### Questão
- Barra 52px presa no topo da área: "‹ Voltar", ícone da matéria, "Matéria · Tema · nível · N de M" com progresso 2px; ajuda de teclado; cronômetros TOTAL e QUESTÃO (28px, canto 8); pausa 32px; Tela cheia. O texto da barra usa até 2 linhas em qualquer largura (nunca reticências) e 3 linhas mais juntas (1,15) até 700px; até 900px em `--fs-info`. 701–900: os rótulos TOTAL/QUESTÃO ficam em cima do tempo (cronômetro 38px), "Voltar" fica só a seta e a ajuda de teclado sai; 701–1240: sai o nome da matéria (fica o ícone); ≤700 saem os rótulos; ≤520 saem o ícone, a palavra "Voltar" (fica a seta) e o nome da matéria (e Tela cheia no simulado) — ou seja, o nome da matéria aparece só de 521 a 700px e acima de 1240px; ≤420 sai o tempo total (decisões do dono de 20/11/2026).
- Cartão único (padding 16/16/0, 14 ≤700; canto 18): etiquetas + marcador 36px; print (imagem da prova, papel branco dela; quadro na cor do cartão, canto 12) com "Ampliar" + fonte; no escuro brilho 0,88. Largura do print (`useLarguraPrint`, >700px): estreita e centra quando print + A–E + Confirmar cabem sem ficar < 90% do natural; máx. 1,3× (1,05× quando medido pelas linhas, ~25px por linha); mín. 320px.
- Resposta presa ao pé: "SUA RESPOSTA" + 5 letras 50px (canto 12, gap 10, borda 1.5px; ≤700 de borda a borda acima das abas, sem rótulo); certeza segmentada 36px; Dica; Confirmar 54px mín. 180 canto 13. Selecionada: borda `--c`, fundo `--c` 11%, anel 3px; riscada 60% tachada; com texto viram linhas empilhadas. Depois: "Correta"/"Sua", anterior (40px) e Próxima.
- Painel Resolução · Teoria · Fonte (abas 45px, corpo 16/20/20): embaixo até 1100px de área útil; ≥1101 à direita (1,45 : 1 mín. 360; >1280 de área 1,55 : 1 mín. 380), preso e rolando por dentro. Conteúdos relacionados em 2 colunas (1 até 420px) com ponto 8px na altura da 1ª linha, nomes inteiros, compactos (decisão d13 do dono, 02/12/2026: "reduza esta informação, está muito espaçada"): título 16px a 4px da lista, nome em `--fs-info` 1,3, linha com padding 5/6 e sem espaço entre linhas (toque ≥ 28px), bloco a 18px do de cima (linha divisória a 12px).
- **Simulado**: mesmo cartão; folha de respostas embaixo; ≤520 contador numa linha 14px. Lista: folha por instituição (canto 16), linhas com ícone 56px (44 ≤640), sem a lista de matérias da prova (o aluno já sabe o que cai; dono, 27/11/2026).
  - **Correção ao lado** (dono, 27/11/2026): no modo "Resolução após cada resposta", no computador (resposta ao lado do print), a correção vem logo abaixo das letras, na mesma coluna, que alarga para 460px; o print fica preso no alto enquanto a correção rola. No celular a correção continua embaixo do cartão.
  - **Questão inteira na tela** (dono, 27/11/2026): o print diminui até caber na altura da tela (piso: 40% da escala de leitura; 30% com a resposta ao lado), nunca cresce além de 1,3× (1,05× medido). No simulado no computador (≥1101px, print sem alternativas em texto, "forma 2"), a resposta vai para uma coluna de 300px à direita (`.q-lado-a-lado`), presa no alto; print + resposta centrados juntos, o topo na largura toda. Resposta embaixo: no computador ela não encolhe abaixo de 760px. Celular sem mudança.
  - **Topo da questão no simulado de prova inteira** (dono, 27/11/2026, "forma A"; `CabQuestaoSim` em `telas/SimuladoExec.tsx`, `.q-cab-sim` em `sistema.css`): no lugar das etiquetas de número e de fonte (a fonte já está no título do simulado e no pé do print), número num quadradinho 36px (canto 10, `--sv`, 700 15px `--t-texto`); ao lado "Matéria · tema · conteúdo": só a matéria em destaque (600 `--t-texto`), tema e conteúdo padronizados em `lapis` 400. Computador e tablet (>700px): tudo numa linha, 15px; celular: duas linhas ("Matéria · tema" / conteúdo), 14px; nome inteiro, quebra de linha sem reticências (dono, 27/11/2026); vale também na questão aberta no resultado. A matéria é a da classificação da questão, nunca a área impressa na prova ("Conhecimentos gerais"); o resultado conta "Por matéria" do mesmo jeito.
  - **Vários simulados em andamento** (dono, 27/11/2026; regras em `logica/simuladosAndamento.ts`, dado opcional `Estado.simuladosPendentes`, sem mudar a versão): começar outro simulado nunca fica bloqueado; o aberto vai para os pendentes, pausado, com respostas, marcações, posição e tempo. Na tela Simulados, seção "Em andamento N" (`.sec-tit`) no fim da tela, depois das provas (dono, 03/12/2026; antes ficava no alto), um cartão `.andamento` por simulado (relógio 22px, título 600, "N de M respondidas · tempo usados · começado em dd/mm" `--fs-info`; embaixo, a 8px, barra 6px (até 320px) com "x% concluído" 14px 600 `tinta` ao lado, 12px; x = respondidas ÷ total, arredondado — dono, 27/11/2026, forma B; botão pequeno "Continuar"), 10px entre cartões; some quando não há nenhum. Prova já começada: na configuração o botão vira "Continuar simulado" e as opções de correção e cronômetro ficam travadas com as do começo (a escolhida nítida, a outra a 55%; sem clique). No cartão, cada informação fica inteira numa linha (quebra só no "·"). Quem abre (Começar ou Continuar) volta direto para a questão. Nada se apaga: o pendente só sai ao ser entregue; na nuvem, os pendentes dos aparelhos são unidos (a cópia mais adiantada vence).
  - **Folha de respostas** (dono, 27/11/2026): respondida nunca na cor da matéria. Modo "Resolução após cada resposta": verde (`certo-bg`/`certo`) se acertou, vermelho (`errado-bg`/`errado`) se errou, legenda "certa · errada · para revisar". Modo "Como na prova": cinza neutro (tinta 9% sobre a folha, borda `borda2`) até entregar; as cores aparecem no resultado.
- **Aba Simulados** (dono, 03/12/2026; `telas/Simulados.tsx`, regras em `logica/simuladoConvite.ts`, blocos `sm2-*` e `sm3-*` em `sistema.css`): sem título visível (h1 só para leitor de tela); abas com base (`.sm2-abas`). **Acima de 700px, a aba abre com o convite** (aprovado pelo dono em 03/12/2026; `.sm3-convite`): quadro em tinta, igual nos dois temas, com a próxima prova do aluno (a mais recente que ele ainda não fez por inteiro; nome em creme e ano em lima, Inter Tight 800 de 54px), a frase que diz por que é essa, as partes com questões e tempo reais (`.sm3-parte`: no ENEM, 1º dia, 2º dia e prova inteira, a escolhida em creme; prova sem dias, um quadro só com a fase e o tempo que o simulado dá de verdade: a duração oficial quando a prova está completa no site, senão questões no ar x tempo oficial por questão; regra única em `tempoTotalDaProva`, a mesma do cronômetro) e, 22px abaixo, o botão em lima com letra tinta (`.sm3-comecar`, 56px: Começar, Continuar ou Refazer, conforme o que o aluno já fez; Continuar retoma direto o simulado parado) com duas linhas de apoio ao lado. À direita, a 57px do topo da coluna, o caderno (`.sm3-b`): as provas da instituição, barra em lima com quantas foram feitas e, em cada casa, a porcentagem de acertos (com o sinal de certo), "a próxima", "começada", "falta 1 dia" ou "a fazer"; fechado, tem no máximo 2 linhas de 3 (com mais de 6 provas, 5 e a casa "+N ver todas"; a prova do convite nunca fica escondida), para o quadro não crescer com o número de provas (362px em 1440; 341px quando a instituição tem até 3 provas, uma linha só de casas). Cada casa abre a prova na parte certa (a escolhida, a que está em andamento ou o dia que falta). Com mais de uma prova-alvo, o quadro passa de uma para a outra a cada 8 s (bolinhas `.sm2-pontos`; para com o mouse em cima, com o foco dentro, de vez depois de qualquer clique ou tecla no quadro; não roda em tela de toque nem com movimento reduzido). Quem não escolheu prova-alvo recebe o convite do ENEM. Quadro estreito (container query no `.sm3-convite`): de 861 a 1000px úteis (1280 com o menu aberto), questões e tempo em duas linhas e a frase de apoio embaixo do botão; de 561 a 860px (tablet), o caderno desce para baixo do convite, sempre em 3 colunas, a 28px do botão, questões e tempo voltam a uma linha, a frase de apoio fica ao lado do botão e o título cai para 44px e, com mais de 3 provas-alvo, as bolinhas ganham uma linha só delas; até 560px úteis, as partes ficam uma embaixo da outra e a frase de apoio volta para baixo do botão (o caderno, a 28px dela); no toque, bolinhas e setas com 44px de alvo. Abaixo do quadro, a 22px, a faixa "Pouco tempo hoje?" (`.sm3-curto`, na folha, fora da linha do quadriculado) leva ao simulado por conteúdo; depois, o título "Outras faculdades" ("Outras provas" quando a grade tem o ENEM; "Resultado da busca" na busca; busca sem resultado: o aviso ocupa a largura toda) com a busca e o segmento "Minha região | Todas" na mesma linha (até 900px, o título em cima e os dois embaixo), e as faculdades em cartões menores, por colunas de 300px (3 no computador, no máximo 4), com o nome inteiro (nada cortado; h3 abaixo do título da grade; no texto de apoio de cada ano, a mesma duração do convite, `duracaoDaProva`), anos em ordem decrescente e I, II, III quando o ano tem mais de uma prova; pé com "Todas as N faculdades" e, por último, "Em andamento". **Até 700px (celular) nada disso vale:** fica o quadro em tinta de antes, com os anos numa linha e o rodízio de 5 s (`.sm2-card.minha`), a busca abaixo e os cartões por colunas de 430px; o celular é uma entrega à parte. Prova feita = simulado da prova entregue (a inteira, ou os dois dias do ENEM, com os acertos somados); "refazer erradas" não conta. Em "Por conteúdo", temas fechados em 2 colunas com caixa de marcar o tema inteiro (`.sm2-temas`) e a região numa linha com "Trocar".
- **Simulado por conteúdo** (dono, 11/11/2026; aba "Por conteúdo" em Simulados, `EscolhaConteudo`, rota `/simulados/conteudo?m=&c=&n=`): chips das matérias (ponto na cor), filtro de região; folha por tema como a lista de provas (`.sim-grupo`, título `--fs-secao`, "Marcar o tema" como link sublinhado igual ao "Trocar" da região); linha de conteúdo `.sc-sub` com caixa de marcar 18px, `.ponto-sub` da matéria, nome `--fs-info` (600 quando marcado) e quantidade 14px `lapis` à direita (embaixo ≤700); barra fixa no pé `.sc-barra` (folha, canto 18, sombra da folha) com chips 10/20/30/45, resumo 14px e "Montar simulado". Configuração e prova iguais ao simulado de prova inteira; resultado "Por conteúdo". Montar e resultado na cor da matéria (anel, barras e pontinhos; no escuro barra e ponto em `--c`), o de prova inteira fica neutro (dono, 23/11/2026; `classeCorSimulado`).

### Correção em 4 blocos (`ui/Resolucao.tsx`, `correcao.css`)
Veredito ("Você marcou B. A resposta é A." + a origem do gabarito: "Gabarito oficial publicado", "Gabarito de resolução publicada" ou "Gabarito do Aprendice: a banca não publicou gabarito oficial"), depois, nesta ordem, blocos canto 12 padding 16/18, título Familjen 600 16px, texto Literata `--fs-expl` 1.6:
1. **Por que eu errei** — `res.erradas[marcada]`, fundo `errado-bg`, título `errado`; some se acertou.
2. **Resposta correta** — `res.resposta` (600 17px) em `certo-bg`; dentro, **A pegadinha** (`res.armadilha`) em `aviso-bg`.
3. **Resolução animada**.
4. **Por que as outras estão erradas** — `<details>` fechado; letra em quadrado 28px; não repete a do bloco 1.
Outros campos de `res/` não aparecem; sem resolução, aviso "em revisão"; fonte no pé.

**Resolução de Português: trilha (aprovada pelo dono, 02/12/2026; modelo "Opção 1 · versão que ensina",
https://claude.ai/artifact/4ktn3GsLNrvBmudzRFzLmR).** No bloco 3, título "Refaça a questão em N passos"; passos numa
trilha (número em círculo 28px na cor da matéria, fio 2px entre eles; o último em `--certo`); "faz" Familjen 600 16px;
o trecho (`conta`) num cartão `--folha` borda 1px canto 10, com a etiqueta `onde` (11px 600 caixa alta, cor da matéria);
`porque` em Literata; `notas` (palavra ou contexto, fora do raciocínio) numa caixa azul `--nota-bg` canto 10 com o
círculo "i" 22px (`--nota-i`), texto Familjen 14px `--nota`. As outras matérias de texto seguem a lista numerada.

### Resolução animada (motor único: `logica/motorConta.ts`, `ui/motorAnima.ts`, `ui/ResolucaoAnimada.tsx`)
- Dados: `res.quadro` ou `res.passos` (número em círculo 28px; "faz" 600 16px; "porque" Literata). Caderno `cad-papel`, grade 24px, canto 14, passos tracejados; conta Caveat 500 `--fs-mao-grande` (`--fs-mao` ≤480). Sinais que a Caveat não tem (√ → ≈ ≤ ≥ ≠ Δ π, gregas…) em traço de caneta, do tamanho das letras (`ui/maoGlifos.tsx`; ver "Fração, notação e conta × texto"). **Contas sentadas na grade** (dono, 27/11/2026): a base de cada linha de conta à mão desce (ou sobe, se faltar até 9px) até a linha da grade de 24px (`assentaNaGrade`, medido antes de animar).
- Marca-texto `cad-marca` no resultado (após o último =, ≈ ou →, até 36 caracteres) ou no `destaque`, casando termo inteiro.
- Quebra de linha só após seta, vírgula, ponto e vírgula, dois-pontos, conjunção ou antes de "=" do meio; nunca dentro de parênteses nem antes do último "=".
- Antes: faixa "Assistir resolução" (botão 13/22, sem sombra), "N passos, escritos à mão na sua frente", "Ver sem animação". Tocando: barra presa em `top: --topo + 60px` (z 14) com Tocar/Pausar, anterior, próximo, velocidade 0,75/1/1,5/2× (salva em `ra-vel`), "Passo i de n" (i/n ≤480), Pular para o final, Recomeçar (botões 36px canto 9). Espaço toca/pausa, ← → mudam de passo (sem mudar de questão). Reduzir movimento: estado final direto.
- **Conta** (Mat; conta de Fís/Quí): termo atravessa o "=" em arco (`cad-caneta`) trocando o sinal; fator passa dividindo/multiplicando; multiplicação cruzada na diagonal; cancelamento riscado (2px, −12°); resultado com pulo só se a conta conferir. Mesma letra, halo do papel.
- **Processo** (Bio, Quí, Fís): reação, fluxo, cadeia, pares, contraste, etapas (ponto 9px, fio 1,5px); peças canto 9, borda 1,5px. Humanas e Português: texto. DOM final = texto dos dados (`motorConta.test.ts`).

### Outras telas
- **Degrau da Escada** (`logica/escada.ts`, teste `escada`): antes de responder, o título é a fonte ("Fuvest 2024 · questão 12"); o `conceito` só aparece depois que o aluno respondeu aquela questão (com a fonte embaixo), para não entregar a resposta. Migalha termina no nome do conteúdo.
- Nada cortado: objetivo do degrau e nome da instituição (provas-alvo do Perfil) quebram de linha, sem reticências. Desempenho: as duas colunas terminam juntas. Treino de matéria sem questões leva à matéria com o aviso "em preparação".

### Provas e faculdades
- Cartão da prova: no lugar de "N provas completas", os anos com simulado em `etq ok` (`logica/anos.ts`: anos seguidos viram "2020 a 2027"; com falta, "2020 a 2022 · 2024 a 2026"); página da prova sem a lista de matérias nos simulados (dono, 27/11/2026).

### Filtro de região (pedido do dono, 09/11/2026; `ui/FiltroRegiao.tsx`, `logica/regiao.ts`, `estilo/regiao.css`)
- Regiões de prática: Nacional (ENEM), **São Paulo (separado)**, Sudeste (RJ, MG, ES), Sul, Nordeste, Norte, Centro-Oeste. Cada questão do banco tem `rg`/`uf` (gerados por `converte.py: marca_regioes`).
- **Região das minhas provas**: automática pelas provas-alvo (todas de SP → São Paulo; mistura → as regiões delas; o ENEM entra sempre junto) ou escolhida à mão (`pref.regioes`, estado v6). Seletor no Perfil e no "Trocar" do filtro.
- **Chips** "Minha região · Todas as regiões · <cada região>" (chip do sistema: pílula 20, 14.5px 500, 7/14; selecionado tinta/papel; compacto 5/12 14px nos treinos) no topo do conteúdo (Escada, abaixo do título), do tema (antes da capa), da revisão (aba Questões) e dos treinos (abaixo da barra, só antes da 1ª questão e no fim da rodada; trocar refaz a rodada). Embaixo, frase 14px `lapis` "Minha região: **São Paulo e ENEM**, pelas suas provas-alvo." + "Trocar" (600, sublinhado). Filtro vale para o site inteiro (`pref.filtroRegiao`).
- ≤700px: os chips ficam numa linha só, rolando por dentro (sangram até a borda, a página não rola para o lado).
- **Aviso** (região com menos de 5 questões ali): faixa `aviso-bg`/`aviso`, canto 12, padding 10/14, 14px, com "Ver de outras regiões (N)". Região sem nenhuma questão: a lista vira a de todas as regiões, com o aviso; nível sem questão da região treina com as de outras regiões ("N questões de outras regiões"). Nunca sem questão.
- **Critério único de contagem** (`filtraTema` em `logica/regiao.ts`, teste `contagemRegiao`): cada conteúdo pratica com a sua lista filtrada (com a reserva de todas as regiões quando não há nenhuma da região), e o tema é a soma dessas listas; o % da matéria, a barra da faixa de temas, o tema, a lista de conteúdos e o aviso usam essa mesma conta. Contagens dos conteúdos (lista do tema, Escada, busca, "Continue de onde parou") seguem o filtro. Provas e faculdades e Simulados abrem em "Minha região", com o chip São Paulo.

### Flashcards
- Lista: capa lavada com números (revisar hoje / novos / firmes; gap 28, mín. 76; descem ≤700), Começar 60px; "Área" (chips 48px, ícone 28px) e "Tema" em lista (ícone 36px, barra 6px).
- Sessão: cartão até 920px centrado, padding 30/40/34 (18/16/20 ≤640), canto 20; faixa do tema (ponto 8px, padding 8/12, canto 12); caixa de resposta mín. 118px; Corrigir 52px, "Não sei", atalho de teclado (some no toque). O mesmo cartão no treino geral.
- **Teoria em cartões** (`CartaoTeoriaView` em `telas/Tema.tsx`): `**trecho**` dos dados sai em negrito 600 (`comNegrito`); caixa de aviso única ("Erro que mais derruba" e "Cuidado") em `aviso-bg`, Familjen `--fs-texto`; figura na largura do cartão (até 640px; até 700px de tela sai do recuo e ocupa a largura da folha do cartão, fio só em cima e embaixo) e abre ampliada ao toque na mesma lupa do print (`Lupa` com `figura`: até 1200px no computador; no celular o dobro da largura, rolando; dono 23/11/2026), cada figura uma vez só no tema, legenda `--fs-info` com o crédito sem jargão técnico ("Desenho do Aprendice", com ícones ou dados de terceiros quando a licença pede; `logica/legendaFigura.ts`; o registro técnico fica em `figuras.json`).
- Caderno de fórmulas ("No caderno" e caderno do cartão; dono, 27/11/2026: "o texto precisa estar alinhado com as linhas do caderno"): papel creme, canto 10, pauta a cada 1,5 × `--fs-mao` (36px no computador, 31,5px no celular; tinta 14%) desenhada na linha de base da Caveat: cada linha de texto senta na pauta. O item em frase (Familjen 16px) tem pauta própria, mais baixa, na medida da letra do texto (1,5 × `--fs-texto` = 24px), linha curta (até 46 letras de largura; a pauta continua de borda a borda) e cada ponto da explicação numa linha própria, com 7px de respiro antes: depois de ";", depois de ":" que fecha uma frase (3 palavras ou mais) e antes da seta da consequência (`logica/caderno.ts`; decisão d09 do dono, 02/12/2026: "fazer linhas menores, visando que a letra é menor, e dar espaço a outros pontos"). A pauta é de cada item, não da folha. Fração no item de fórmula ocupa exatamente duas pautas: numerador sentado na pauta, barra sobre ela, denominador logo abaixo da barra; o item seguinte volta à pauta. Fração dentro de frase ("½ dos meninos") fica pequena (0,78em) dentro da própria pauta. Uma letra por lista (a da maioria), com exceção: frase com mais de 8 palavras e sem sinal de conta fica em Familjen mesmo numa lista de fórmulas (`fraseLongaSemConta`; dono, 23/11/2026).

### Revisão em slides e revisão essencial (`revisao.css`, `telas/RevisaoSlides.tsx`, `ui/revisao/`)
- **5 tempos** no topo (pílulas `--r-p`, padding 8/10, número 24px; atual em `--sv`/`--t` com número `--c`; ≤900 só o atual mostra o nome).
- **Slide**: padding 22/26/24, canto 18, `--sombra-tema`; título `--fs-tela`; texto Literata `--fs-expl`; destaque com fio 3px `--p` sobre `--sv2`; fórmula em `cad-papel` Caveat `--fs-mao-grande`; com visual e ≥860px de largura útil, 2 colunas (gap 28). Palco do visual: padding 12/14/14, `folha2`, controles 32px. Fotos só com crédito visível.
- "Lembrar sem olhar": caixa tracejada 1.5px `--p` 55% sobre `--sv2`; opções canto 12. Navegação: pontos 8px (atual 22px `--p`; marcados com anel `aviso`); ≤520 botões só ícone 46px.
- **Essencial** (8–12 telas por tema): termômetro (peso em 3 traços 16×6px `--p`), mapa mental, uma tela por conteúdo (pontos 8px `--p`, pegadinha em `aviso-bg`, "Aprofundar" fechado), Questão Aprendice (alternativas 34px + texto, canto 12), conexões. Teclado ← → e Esc.
- **Mapa mental** (componente do sistema): <640px em coluna (eixo 2px `--p`, nós canto 14 borda 1.5px sobre `--sv2`); ≥640px radial, altura 460–560px, centro em pílula `--c`/`--ink` (máx. 220px), nós 150–210px em `folha`, ramos 2,5px `--p` desenhados em 0,7s, ligações tracejadas 5/5.

### Revisão geral da matéria (comando 37; `telas/RevisaoGeral.tsx`, `estilo/geral.css`, regras em `logica/revisaoGeral.ts`)
- Rota `/m/<m>/geral` (fs: `/m/fs/geral/filosofia` e `/sociologia`, chips Filosofia | Sociologia na capa, o atual como chip selecionado). Entradas: atalho "Revisão geral" (ícone lista) na matéria — também quando ainda não há questões — e aba "Revisão geral" na Revisão (cartões por matéria, fs em dois).
- Topo como as telas da matéria: `CabMateria` (nome em Dancing Script na cor da matéria), "‹ Todos os temas" (como no Tema), capa `.tp-capa` (lavagem da matéria, canto 18) com título `--fs-tela` "Revisão geral" (fs: "de Filosofia"/"de Sociologia"), apoio `--fs-texto` `lapis` até 72ch, números `.tp-stat` (lidos · marcados). Busca: rótulo 600 `--fs-botao` acima, campo 48px canto 12 borda `campo-borda` (texto `--fs-texto`), lupa 18px a 14px, botão limpar 36px canto `--r-item`, ajuda `--fs-info` `fraco`; até 720px de largura; foco borda `--t` + anel 3px. Enter abre o melhor resultado; Esc limpa.
- Corpo: lista | tópico, grade `minmax(300px,1fr) : 1.55fr`, gap 28 (>900px); tópico preso no alto (`top: --topo + 16px`) e rolando por dentro. ≤900px um de cada vez: lista, ou tópico com "‹ Todos os tópicos" (o tópico sobe para o alto ao abrir).
- Lista (folha `.tp-bloco`): chips Todos · Não lidos · Marcados; capítulo em caixa alta `--fs-info` 600 0.08em `--t`; tópico = ponto `.ponto-sub` 8px `--p` + nome `--fs-tema` 600 (sem ícone), padding 12 (12/8 ≤700), canto 12, fio `linha` entre itens; atual (só o tópico aberto por `?t=`; no computador a lista rola até ele) `--sv2` com contorno 1px `--p` 45% e nome em `--t`; marcados/lidos com ícone 16px (marcador, check) em `--t`; termo achado em `<mark>` `--p` 26%.
- Tópico (folha): etiqueta do capítulo (`.etq.cor`) + "N de M" `--fs-info`; título `--fs-tela` 700; subtemas com ponto 8px em `--fs-info` (link para o conteúdo); pontos em Familjen `--fs-expl` 1.55 com ponto 8px `--p` (gap 12); fórmulas pelo renderizador do site (fração empilhada, Caveat); pegadinha `.es-pegadinha` (`aviso-bg`); caixa de imagem: imagem do dono (canto 12, borda `linha`); sem ela, nada aparece (material incompleto não vai ao ar, revisão de 19/11/2026 — vale também para o Resumo do conteúdo). Ações: "Marcar como lido" (primário; depois "Lido", secundário em `--sv`/`--t`) e "Marcar para rever" (secundário); largura toda ≤520. Anterior/Próximo (`.tp-viz`) com fio em cima; em coluna ≤520.
- Sem animação em nenhuma matéria (texto, fórmula e imagem); só o fundo de hover/foco.

### Agenda e painel de domínio (comando 24, fase 2; `ui/revisao/AgendaRevisao.tsx`, `ui/revisao/PainelDominio.tsx`, `estilo/dominio.css`, regras em `logica/revisao.ts` e `logica/dominio.ts`)
- **Regra**: errou, chutou ou usou dica → a questão entra na revisão e volta amanhã; cada acerto na data marcada é um acerto espaçado (escala 1, 3, 7 dias); **sai depois de 3 acertos espaçados** (`SAIDA`). Erro com certeza vem primeiro na fila. Com a data da próxima prova-alvo (`perfil.datasProva`, estado v7), o intervalo vira o menor entre a escala e uma fração do que falta (30% até 30 dias, 7,5% a partir de 365, log no meio), nunca depois da véspera. Flashcards e revisão em slides encurtam do mesmo jeito. Migração v6→v7: até `revisaoDesde` vale a regra antiga (a etapa antiga vira os acertos; o dia marcado não muda).
- **Desempenho**: sem o bloco "Como você erra" (dono, 27/11/2026); apoio "Onde você acerta e onde erra.".
- **Agenda** (topo da Revisão, todas as abas): folha `.bloco`, grade texto | gráfico (1fr : 300–420px, gap 16/28; empilha ≤1100). Título `--fs-secao` 700 ("ENEM em 2 de dezembro de 2026" ou "Sua agenda de revisão"); apoio `--fs-info` `lapis`, máx. 62ch; botão secundário pequeno "Trocar a data"/"Informar a data da prova" (largura toda ≤520) leva a `/perfil#datas-prova`. Gráfico de 14 dias (7 ≤520, e a legenda conta os mesmos 7): colunas 64px em trilho tinta 5% (canto 4), barra até 22px em `--p` 55% sobre a folha, hoje `--p` cheio (como o "Meu progresso"); número 12px 600 em cima; dia da semana + data 12px; dia da prova em `aviso-bg` com contorno `aviso` e rótulo "Prova"; dias depois da prova a 45%.
- **Aba Domínio**: resumo (folha canto 18, padding 22/28): Domina · Aprendendo · Esqueceu em 30–40px 700 com ponto 10px (rótulo `--fs-info`), "No dia da prova" (média de R = e^(−t/S) no dia, supondo as revisões já marcadas feitas até a véspera — `projetaAte`; só com data) como número secundário 24px `lapis`, separado por fio a 28px; barra 10px empilhada das questões feitas (gap 3); legenda `--fs-info`. Por matéria (`.m-<id>`): nome `--fs-secao` 700 com ponto, números com ponto 8px (14px 600), previsão em `--t`; temas em `<details>` (linha padding 12/4, gap 16, fio `linha`, seta em traço 1.75px), nome `--fs-tema` 600, barra 6px (120–220px) e números em coluna de 136px; conteúdos com `ponto-sub`, 15px, "ainda não feito" `fraco` `--fs-info`. Espaços só da escala (8/12/16/22/28). Cores: domina `--p` (escuro `--t`), aprendendo `--p` 42% sobre a folha (escuro `--t` 62%), esqueceu `aviso`. ≤700: barra desce para a 2ª linha.
- **Perfil · Datas das provas**: uma linha por prova-alvo (nome `--fs-tema` 600 + instituição `--fs-info`; campo de data 48px canto 12, borda `campo-borda`, 220px; empilha ≤520); frase "A agenda conta a partir de …: faltam N dias."
- **Revisão geral em destaque** (dono, 11/11/2026): no topo da Revisão, antes da agenda, folha `.rv-geral-dest` no desenho do destaque da tela Hoje (canto 18, 22px 28px; título `--fs-secao`, apoio `--fs-info` `lapis` até 72ch, botão grande "Abrir a revisão geral" à direita, 100% ≤700) e chips das 9 matérias com o ponto na cor, cada um abre `/m/<m>/geral`. Some na própria aba Revisão geral.
- Abas da Revisão: Questões · Flashcards · Marcadas · Conteúdos · Domínio · Revisão geral (≤700: uma linha que rola por dentro, sem a aba "Revisão geral" enquanto o destaque está na tela; linha da questão com o título em cima e a etiqueta embaixo). Etiqueta da questão vencida: "Errou com certeza" (`err`), "N de 3 acertos" ou "Vencida" (`aviso`).

### Hoje e Escudo TRI (comando 24, fase 3; `telas/Hoje.tsx`, `estilo/hoje.css`, regras em `logica/hoje.ts`)
- **Aba arquivada (dono, 29/11/2026: "esta aba é desnecessária"):** saiu do menu e do botão da Revisão; `/hoje` leva ao Início. O código e a regra do plano do dia continuam (o Início usa `planoHoje`), e uma sessão já aberta ainda termina em `/hoje/sessao`. As regras abaixo ficam como registro.
- **Regra da ordem**: cada conteúdo (subtema) com algo a fazer recebe nota = (0,15 + 0,85 × peso relativo) × (0,2 + fraqueza) × (0,2 + risco) (× 1,5 com fácil errada no Escudo). **Peso** = fatia das questões de cada prova-alvo no banco que são do conteúdo, média entre as provas-alvo com ≥ 20 questões (`catalogoDaQuestao` em `dados/provas.ts`); sem nenhuma, a frequência no banco da região. **Fraqueza** (memória da fase 2): esqueceu 1, errou e não acertou 0,8 (+0,2 com certeza), 1–2 acertos espaçados 0,4, domina 0. **Risco**: 1 − R(hoje); errada por último 1; vencida no mínimo 0,5. Nunca estudado: fraqueza 0,5 e risco 0,6. Questões de cada conteúdo, nesta ordem: fáceis erradas (Escudo), vencidas (erro com certeza primeiro), esquecidas, até 3 novas (mais fáceis primeiro; só em conteúdo novo ou com fraqueza ≥ 0,3). Tudo pelo filtro de região, com reserva.
- **Sessão**: 15, 25 ou 40 min (`pref.minutosHoje`, padrão 25); tempo por questão = mediana do aluno (60–360 s; sem 10 respostas, 180 s); no máximo 6 por conteúdo. Fica salva em `sessaoHoje` (campo opcional, sem mudar a versão; refaz no dia seguinte) e roda em `/hoje/sessao` pelo mesmo componente do Treino geral (`RodadaQuestoes`).
- **Tela**: título `--fs-tela` + apoio; chips de região; folha da sessão (canto 18, padding 22/28, 18 ≤700): título `--fs-secao` 700 (abaixo do `h1` da página) "N questões · cerca de M min", apoio `--fs-info`, "Tempo de hoje" + chips (selecionado tinta/papel); botão grande Começar/Continuar (mín. 220px; largura toda ≤700; vai para baixo ≤900). **Escudo TRI** (só com ENEM nas provas-alvo): folha canto 18; ícone escudo 22px em quadrado 40px tinta 7% canto 11; título `--fs-secao`; botão secundário "Revisar as fáceis (N)" (um só botão principal na tela: Começar); números 30px 700 (24px em 3 colunas ≤700, alinhados no alto) — fáceis erradas em `errado`, feitas, conteúdos com o básico garantido (≥ 3 fáceis feitas e nenhuma errada); lista com ponto 8px, "N erradas de K fáceis feitas" e etiqueta `aviso` "Acertou a difícil e errou a fácil". **A ordem de hoje**: folha, linhas com número em círculo 28px (`--sv`/`--t`; fora da sessão tinta 6%/`lapis`), ponto 8px + nome `--fs-tema` 600, "Matéria · Tema · x% das questões das suas provas", motivos em etiquetas (fáceis erradas `aviso`, errou com certeza `err`, voltam hoje, esquecidas, ainda não estudado, "Cai muito…" da matéria), à direita "N questões / cerca de M min"; separador "Se sobrar tempo". Rodapé "Como a ordem é feita".
- Acesso: menu (grupo Estudo, primeiro item, ícone calendário) e botão "O que estudar hoje" no título da Revisão (celular).

## Ícones e ilustrações
- **Ícones de tema** (fonte: `docs/icones/<m>/<id>-<nome>.png`, intactos; onde entram: `docs/icones/ONDE-USAR.md`): `app/scripts/converte.py` + `icones_tema.py` geram `public/conteudo/<m>/ic/<id>.webp` (320px, WebP q84, 8–29 KB, fundo apagado, objeto 100% opaco, sem franja, até 88% do raio) e `src/dados/iconesTema.ts`. Todas as 9 matérias (B01–B12, Q01–Q12, M01–M17, P01–P12, F01–F12, G01–G12, H01–H08, I01–I04, L01–L08 e S01–S08); únicos ícones de tema do site.
- Círculo claro (`IcTema`, `icones-tema.css`) do tamanho do lugar: faixa 112px, compacta 76px, capa do tema 100px (74px até 420px), filtros dos flashcards 36/28px, busca 32px. Gradiente do branco a `--s` (escuro: #F1F3EF com 14% de `--p`); o ladrilho de trás sai.
- **Sem sombra em nenhum ícone** (09/11): `box-shadow: none` nos círculos (`.ic-tema`, `.circ-mat`), `filter: none` nas artes (`.ilu-mat`, `.ic-materia`, `.capa-ilu`, `.bv-ilus`, `.in-cont-arte`); capas sem sombra de chão (`SEM_SOMBRA` em `capas.py`).
- **Hover/foco** (09/11): o ícone **salta 10px para cima** (scale 1.04) e fica no alto enquanto o mouse estiver em cima; nos pequenos (filtros, áreas, busca) 4px. Transição 0,38s cubic-bezier(.34,1.56,.64,1). Só em aparelho com mouse (`hover: hover`) ou foco pelo teclado; toque sem efeito; reduzir movimento: sem salto.
- **Ícone da matéria** (`ui/IconeMateria.tsx`): um objeto das peças das capas, `public/conteudo/capas/ic-<m>.webp` (320px) por `scripts/capas.py`.
- **Subtema sem ícone**: ponto `.ponto-sub` 8px em `--p`, 8px antes do nome, centrado na primeira linha (lista do tema, "Teoria desta questão", relacionados, faixa do flashcard, busca).
- Sem animação nos ícones (princípio 8). Ilustração nunca recortada em círculo à força: `object-fit: contain`.

## Corrigido na compactação (09/11/2026, texto antigo × código)
- Título da matéria: era 36/44px; o código usa 42/54px (62 ≥1700, 70 ≥2200).
- Telas grandes: era 1880px/44px e 2280px/56px; o código usa 1680px/40px (≥1700) e 1920px/48px (≥2200).
- "inicio-max 1560px, 12 colunas": não existe mais; o Início usa `--pag-max`.
- Ícones: saíram a sombra dos círculos, o contorno, o "cresce 6% e sobe 3px" e a sombra de contato das capas e dos ícones de matéria (commit ed144a47, decisão de 09/11). Com "reduzir movimento" não há mais contorno de 2px (fica anulado pelo `box-shadow: none`).
- Rótulo do grupo do menu: o código usa 14px 500 (o texto também dizia 13.5px 600).
- Faixa de temas: a altura do cartão vem do conteúdo (o texto antigo dizia 204 e 210px).


## Resolução por matéria (dono, 09/11/2026)
- Animada pelo motor único: bio, qui, mat, fis.
- Texto passo a passo (`.cor-texto`, lista numerada; trecho citado em itálico com fio à esquerda na cor da matéria): por, geo, his, ing, fs.

- **Revisão das questões por matéria (dono, 28/11/2026):** cartão de cada matéria na cor forte da matéria (degradê `--p` 92% → 76% com preto), nome e ponto em branco, botão "Revisar N" branco com letra na cor da matéria; cada prova é uma forma clara (`--folha`, canto 12) dentro do cartão.
- **Faixa sem ciclo ("Suas matérias", Início):** com mouse, no fim da faixa a roda fica travada enquanto o cursor está sobre ela; fora dela, a página rola (dono, 28/11/2026).
