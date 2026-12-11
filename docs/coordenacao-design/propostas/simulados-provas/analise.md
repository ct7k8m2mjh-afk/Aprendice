# Escolha de prova e ano: análise das 5 opções e a opção 6 (11/12/2026)

Pedido do Aaron, pela Coordenação de design. Nada disto está no site: são propostas.

## Resumo

- **1ª: Opção 2 (dois passos: instituição, depois o ano).** É a única que fica do mesmo tamanho qualquer que seja o número de provas: a página tem 1.239 px com 57 ou com 500 instituições, porque a lista rola por dentro. Mostra o nome de cada edição sem passar o mouse e vira duas telas no celular sem perder nada.
- **2ª: Opção 3 (cartões iguais que abrem).** É a que melhor mostra num olhar o que existe e o que o aluno já fez: a linha do tempo de cada cartão diz quais anos há e quais ele já fez, sem abrir nada. No celular, os cartões só empilham.
- **Opção 6 (recomendada):** a estrutura da 2, com a linha do tempo da 3 em cada instituição da lista. Os anos viram abas com um indicador que desliza. Cada prova mostra o que cai, por matéria, nas cores da paleta. A página fica com 1.004 px, sempre.
- **Descartadas:** a 1 (tabela) quebra no celular e esconde o nome das edições; a 4 (busca com filtros) é uma lista de 415 linhas, longa sem busca e que não cabe no celular; a 5 (primeiro o ano) separa os anos de uma mesma instituição, então o aluno não compara 2023 com 2024 da sua prova.

## Como foi medido

Tudo em 1440×900, com os dados reais (415 provas de 57 instituições, `dados.js`), por um roteiro automático igual para todas (`/tmp` da sessão: `medir.cjs`, `medir2.cjs`). O aluno de exemplo vai prestar em São Paulo e tem Fuvest e ENEM como provas-alvo. A tela no ar foi medida com uma conta nova, que vê as 56 instituições.

- **Cliques até a configuração do simulado:** toque em instituição, ano ou edição mais "Começar simulado". Digitar na busca conta à parte.
- **Rolagem:** quanto a página desce até a prova aparecer.
- **Itens antes da prova:** quantos nomes de instituição e botões de prova vêm antes dela, na ordem de leitura. Serve de teto para o tempo de procura: com cerca de 0,25 s por item (uma fixação do olho), 370 itens dão até 90 s e 20 itens, cerca de 5 s. É uma estimativa do pior caso, não um cronômetro.
- **Celular:** conferido por dentro, em 390 px. Não vai ao dono.

### Números

| | No ar hoje | 1 Tabela | 2 Dois passos | 3 Cartões | 4 Busca e filtros | 5 Ano primeiro | **6 Recomendada** |
|---|---|---|---|---|---|---|---|
| Altura da página, sua região | 4.666 px¹ | 1.741 | **1.239** | 1.833 | 3.033² | 1.353 | **1.004** |
| Altura da página, todas as regiões | 4.666 px | 4.351 | **1.239** | 3.950 | 3.033² | 3.567 | **1.004** |
| Fuvest 2025 (sua prova): cliques | 1³ | 2 | 2 | 2 | 2 | 2 | 3⁴ |
| Unicamp 2024 (sua região): cliques | 1³ | 2 | 3 | 3 | 4 | 3 | 4⁴ |
| Unicamp 2024: rolagem | ~2.900 px | 841 | 0⁵ | 933 | 7.093 | 453 | 0⁵ |
| Unicamp 2024: itens antes (teto de procura) | 370 (~90 s) | 104 (~26 s) | 22 (~6 s) | 21 (~5 s) | 119 (~30 s) | 31 (~8 s) | **19 (~5 s)** |
| UEA 2026 Biológicas (outra região): busca + cliques | busca + 1 | 1 + 3 | 1 + 3 | 1 + 3 | 1 + 2 | 1 + 3 | 1 + 4 |
| Nome da edição (1ª fase, Biológicas…) escrito sem passar o mouse | não ("2026 I…V") | não (só abrindo o ano) | sim | sim (abrindo o cartão) | sim | sim | sim |
| 2024 de duas instituições na mesma posição | não (até 764 px de diferença) | sim (0 px) | não se aplica | sim (linha do tempo) | não se aplica | não se aplica | sim (linha do tempo) |
| O que já fez, na 1ª tela | 0 marcas⁶ | 3 | 1 | 3 | 2 | 2 | 3 na lista e mais no painel |
| Celular (390 px) | já existe | pede 600 px: rolagem lateral | 2 telas | empilha | tabela pede 1.003 px | faixa de anos rola | sem versão de celular (regra de 11/12) |

1. A conta nova não tem região; quem tem região vê menos cartões, mas a grade é a mesma.
2. Mostra 40 provas e um botão "Mostrar mais".
3. Hoje o botão do ano leva direto à configuração. Nas propostas há a barra "Começar simulado", que confirma o nome da prova, as questões e o tempo. No site, o toque na edição pode levar direto à configuração, e todas as opções perdem 1 clique.
4. Na opção 6 o ano aberto é o mais recente; o ano de 2025 pede a aba. Quando o ano já é o aberto, são 2 cliques (Fuvest 2027).
5. A lista de instituições rola por dentro, sem mover a página.
6. A conta nova não tem nada feito; na tela no ar, o "feito" aparece como uma porcentagem no botão do ano.

## A tela de hoje: o que está errado

- 56 cartões encaixados em colunas, com alturas de 1 a 22 anos: a página tem 4.666 px e 409 botões de ano.
- O mesmo ano fica em lugar diferente em cada cartão (o 2024 da Fuvest em x=499, o da Unicamp em x=1.263): não dá para comparar.
- Os romanos não dizem o que é cada prova. "UEA 2026 I, II, III, IV, V" são Biológicas, Exatas, Humanas, Conhecimentos Gerais e SIS; só o título do link conta.
- Não há hierarquia nem grupos por região. Achar a Unicamp 2024 pede passar por até 370 itens.

## As 5 opções, uma a uma

### 1ª: Opção 2, dois passos
- **Por que é a melhor:** cada decisão aparece sozinha (primeiro a instituição, depois a prova), então o aluno nunca lê 409 botões. A página não cresce com o banco (1.239 px com 57 instituições ou com 500), que é o que importa com 415 provas e subindo. Cada edição aparece com nome, questões e tempo. No celular, a lista e o painel viram duas telas, o padrão que o aluno já conhece.
- **Defeito:** não mostra, na lista, quais anos cada instituição tem nem o que o aluno já fez nelas; só se vê abrindo uma por uma (1 marca de "feita" na primeira tela). Instituições com muitas provas (UEA, 22) deixam o painel longo.

### 2ª: Opção 3, cartões iguais que abrem
- **Por que é boa:** a linha do tempo de cada cartão mostra em 8 traços os anos que existem e o que o aluno já fez (3 marcas na primeira tela). Todos os cartões têm a mesma altura, então acaba o "encavalado". No celular, só empilham.
- **Defeito:** a página ainda cresce com o banco (1.833 px na região e 3.950 em todas) e o painel aberto empurra os cartões de baixo. Até abrir o cartão, os anos não são clicáveis.

### Descartada: Opção 1, tabela prova × ano
- **Bom:** a melhor para comparar anos (0 px de diferença) e ver o que já fez.
- **Por que não:** no celular, 8 colunas de anos pedem 600 px (rolagem lateral em 390). O nome das edições fica escondido até abrir o ano ("2 provas"), o mesmo problema dos romanos. Cada ano novo é uma coluna a mais numa linha que já está no limite (8 colunas de ~104 px em 1.132 px). E são 104 itens antes da Unicamp 2024.

### Descartada: Opção 4, busca com filtros
- **Bom:** é a mais rápida para quem já sabe o nome (busca + 2 cliques) e a única que filtra por pública ou particular e pelo que já fez.
- **Por que não:** sem busca, é uma lista de 415 linhas. A Unicamp 2024 fica a 7.093 px e pede 4 cliques em "Mostrar mais". A tabela de 6 colunas pede 1.003 px no celular. Não mostra a instituição como unidade: o aluno lê "Fuvest 2027, Fuvest 2026…" linha por linha.

### Descartada: Opção 5, primeiro o ano
- **Bom:** a tela mais calma (1.353 px na região) e uma pergunta por vez.
- **Por que não:** o aluno pensa primeiro na escola, não no ano. Para achar a sua prova, escolhe um ano antes, e ver todos os anos da Fuvest pede 8 trocas de ano. Não compara 2023 com 2024 da mesma instituição. Em "Todas", volta a 3.567 px.

## Opção 6, recomendada (`opcao-6.html`)

Parte da opção 2 e junta o melhor da 3, com as referências do 21st.dev que a coordenação mandou (só estrutura e comportamento, nada de código nem estilo). O que mudou em relação à opção 2:

1. **Linha do tempo na lista** (da opção 3 e do "mapa de calor"). Cada instituição tem 8 traços, de 2027 a 2020, na mesma ordem das abas do painel: cinza onde há prova; verde onde o aluno fez, mais escuro quanto melhor a nota (uma cor só, 4 tons, com a legenda "nota" no alto da lista); âmbar onde começou. A nota também é dita em texto (no rótulo do item e no cartão da prova): a cor nunca é o único código. Na lista inteira se vê o que existe e o que o aluno já fez, sem abrir nada, que era o defeito da 2.
2. **Abas de ano no painel** ("abas que deslizam" e "seletor de semana"). No lugar da lista comprida de anos, uma faixa com todos os anos da instituição. O fundo da aba escolhida desliza até o ano novo (240 ms); embaixo de cada ano, um ponto por prova, no tom da nota se feita ou em âmbar se começada. Setas do teclado, Home e End trocam o ano. Cabem 8 anos em 1280 sem cortar. A página fica em 1.004 px para qualquer instituição, inclusive a UEA com 22 provas.
3. **O que cai, por matéria, com as cores da paleta.** Cada prova traz uma barra com a parte de cada matéria (Matemática 10, Português 18, Química 11…), na ordem do menu, na cor principal de cada matéria (`docs/cores/paleta.json`), com o nome e o número escritos ao lado. Os números vêm da classificação de cada questão (`prova.json`), o mesmo critério do resultado do simulado; todas as 415 provas têm. É informação que o aluno usa para escolher entre provas do mesmo ano.
4. **ENEM em três escolhas, como no site hoje:** 1º dia (Linguagens e Humanas, 90 questões, 5 h 30), 2º dia (Natureza e Matemática, 87, 5 h) e os dois dias (177, 10 h 30), cada um com a sua barra do que cai.
5. **O que já fez com progresso.** A prova feita mostra "feita" e a barra de acertos em verde ("64% de acertos"); a começada, a barra em âmbar ("30 de 72 respondidas").
6. **Filtro com contagem** ("pílulas com contagem"): "Minha região 19 · Todas 57". A busca procura pelo começo das palavras ("rio" acha Rio Preto, não "Universitário") e volta a lista para o topo.
7. **Movimento** (entre 160 e 300 ms, curva de saída suave, sem ícone animado):
   - o painel entra com 8 px de subida ao trocar de instituição;
   - o indicador do ano desliza;
   - as provas do ano entram uma depois da outra (no máximo 60 ms de atraso);
   - a barra "o que cai" e a barra de acertos crescem da esquerda (300 ms);
   - a barra "Começar simulado" sobe em 280 ms e desce em 180 ms, e troca o texto com um esmaecimento ao mudar de prova ("barra de ação").

   Com "reduzir movimento", sobra só uma troca de opacidade de 160 ms, e a faixa de anos não rola suave.
8. **Celular:** fora desta proposta (regra do Aaron, 11/12/2026: por enquanto, só computador). Na primeira versão, a lista e o painel viravam duas telas sem rolagem lateral em 390 px; esse trecho foi retirado.
9. **Teclado e leitor de tela:** a lista é uma parada só do Tab (as setas sobem e descem). Só uma frase curta é anunciada ao trocar de instituição, não o painel inteiro. O texto selecionado tem a cor da marca.

Não usado: o "cartão que expande no lugar". A opção 3 já testa essa ideia, e ela faz a página crescer e empurrar as instituições de baixo.

Cor sem arco-íris: as cores das matérias só aparecem na barra "o que cai" e na legenda; verde (em tons, pela nota) e âmbar só para feita e começada; lima só no que é do aluno (etiqueta "sua prova", barra de escolha). O resto continua no creme e na tinta do sistema.

Custo: quando o ano não é o mais recente, a 6 pede 1 clique a mais que a 2 (a aba do ano). Em troca, a página fica curta e igual para qualquer instituição. Se no site o toque na prova levar direto à configuração (nota 3), a Fuvest 2027 fica a 1 clique, como hoje.

## Conferência

- 1440 e 1280, claro e escuro: sem rolagem lateral e sem erro no console nas 6 opções.
- axe (WCAG 2 A e AA): nenhum problema nas 6, nos dois temas.
- Celular: medido só na comparação das 5 opções (pedido anterior da coordenação); a opção 6 não traz versão de celular (regra do Aaron, 11/12/2026).
- **Revisão independente da opção 6** (agente revisor, que não fez o trabalho). Achados corrigidos:
  - abas de ano cortadas em 1280: agora cabem;
  - título de região deixando o nome de baixo aparecer por trás: agora tem fundo sólido;
  - seta que se mexia ao passar o mouse (ícone não anima): agora parada;
  - título da prova em cinza: agora em tinta;
  - animações acima de 320 ms: agora até 300 ms, com no máximo 60 ms de atraso;
  - barra "Começar simulado" tapando o pé da lista: a lista ganhou espaço embaixo;
  - busca que não voltava ao topo e achava pedaços de palavra;
  - título da instituição de 40 px: agora 32 px, o título de tela do sistema;
  - etiquetas e chips fora das medidas do sistema: agora 14 px, canto 8, e chip de 14,5 px;
  - textos de 12 a 13,5 px: agora 14 px;
  - barras na cor de texto da matéria: agora na cor principal;
  - linha do tempo em ordem contrária às abas: agora as duas vão de 2027 a 2020;
  - `div` dentro de `button` e o painel inteiro anunciado a cada troca;
  - falta do título escondido "Simulados";
  - ENEM sem 1º e 2º dia;
  - quadriculado do fundo e topo diferentes do site no ar (linha embaixo do topo, ícone de busca de 17 px).
- **Ficou como está, de propósito:** as fontes vêm do Google Fonts, porque o arquivo precisa abrir sozinho; no site são as do próprio site. A lista só fica inteira na tela de 1280×800 depois de rolar um pouco a página, porque no site o convite e "Pouco tempo hoje?" continuam acima dela.
