# Como o conteúdo do livro de revisão é organizado (22/12/2026)

## O pedido do dono
Recusou o molde "com mais espaço" (`rev-fichario-respiro`, 22/12/2026), com um recorte da lição "Seno e cosseno são coordenadas":
> "Muito espaco entre as linhas. ESTA CONFUSO! ESTUDE COMO ORGANIZER TODO O CONTEUDO ANTES DE FAZER O DESING. VOCE PARECE QUE NAO ESTA ENTENDENDO, GARANTA ISSO"

As outras recusas dele dizem a mesma coisa por outros lados:
- "textos que estao muitos semlhantes [...] sem saber como comecar a leitura e por onde" (`rev-estrutura-4`);
- "voce precisa aumentar o que ralmente é importante. e diminuir o que é escrita complementar" (`rev-caderno-3`);
- "nao consigo entender qual é o conteudo olhando sem forcar" (`rev-caderno-4`);
- "o texto fica muito junto e confuso" (`rev-caderno-5`).

## O que estava errado
1. **O espaço era tratado como enfeite.** As rodadas anteriores mudaram distâncias. O que confundia era não haver partes: frases soltas, uma embaixo da outra, sem dizer o que era ideia, regra, exemplo ou aviso.
2. **A linha estava larga demais para a letra.** 16,5px em linha de 32px dá 1,94. O recomendado vai de 1,20 a 1,45, e livros medidos usam 1,33 (Dante) e 1,5 (Descomplica).
3. **Faltava conteúdo.** Dos 113 tópicos de `geral.json`, nenhum tem frase de ideia nem exemplo resolvido: são listas de 3 a 8 pontos e uma pegadinha. Em "Frações e decimais", a regra de somar, a de dividir, a dízima e a porcentagem vinham na mesma lista, como se fossem a mesma coisa.

## A folha: sempre as mesmas partes, na mesma ordem
Uma página dupla por assunto. **À esquerda o aluno entende; à direita ele usa.**

| Lado | Parte | O que é | Limite |
|---|---|---|---|
| Esquerda | **Título** | o nome do assunto | 1 linha |
| | **A ideia** | o que é, em frases curtas | 2 frases, até 4 linhas |
| | **A regra** | a fórmula, a tabela para decorar ou a frase para guardar | uma caixa azul, a única da folha |
| | **A figura** | a ideia desenhada, com os nomes em cima do que eles nomeiam | 1 |
| Direita | **Por quê** ou **tabela** | de onde vem a regra, ou os casos dela | 3 linhas, ou 1 tabela |
| | **Exemplo** | uma pergunta e os passos numerados: à esquerda o que fazer, à direita a conta | 2 a 4 passos |
| | **Um caso a mais** (só se cair em prova) | por exemplo, a tangente e o ângulo negativo | 2 linhas |
| | **Cuidado** | o erro que mais acontece | 1 frase |

**Regras de escrita**
- Toda palavra nova é explicada na primeira vez que aparece.
- O que é passo nunca fica no "Cuidado": quem lê com pressa pula o aviso.
- Nenhuma conta salta uma passagem: `(3/5)²` aparece antes de `9/25`, e `9x = 3` antes de `3/9`.
- A figura e o exemplo usam os mesmos números da regra (a barra de 6 partes para 1/2 + 1/3).

**Regras de espaço**
- Letra de 21px em linha de 30px (1,43). Nenhuma linha vazia entre o título de uma parte e o texto dela; uma linha entre uma parte e outra.
- Tudo anda na grade da pauta: o texto e os nomes dos desenhos sentam na linha, o eixo do ciclo cai numa linha, e os fios das tabelas e dos passos coincidem com ela. O próprio molde confere isso (`window.PASSA`).
- A resposta de cada exemplo é marcada num tom suave da matéria.
- A folha da direita começa na linha do título.
- O livro inteiro é desenhado numa medida só e encolhe por igual na janela baixa. A arrumação é a mesma em qualquer janela.

## A lição do ciclo: 11 paradas em 3 grupos
| Grupo | Paradas |
|---|---|
| **Medir o ângulo** | 1 Por que existe o ciclo · 2 Grau e radiano · 3 Comprimento do arco |
| **Ler o seno e o cosseno** | 4 Como o ciclo é montado · 5 Seno e cosseno são coordenadas · 6 O sinal em cada quadrante · 7 Os ângulos para saber de cor |
| **Calcular qualquer ângulo** | 8 Redução ao 1.º quadrante · 9 Do valor para o ângulo · 10 Arcos de mais de uma volta · 11 A relação fundamental |

"Do valor para o ângulo" era o fim da parada 8, onde os alunos do teste mais travaram; virou parada própria (id novo: `inverso`). Os ids das outras não mudam.

## Os outros 112 tópicos
Todos têm folha desde 22/12/2026: de uma a três páginas duplas cada um, com as mesmas partes.
- **O que se aproveitou:** os pontos de `geral.json` viraram a regra e a tabela; a pegadinha virou o "Cuidado".
- **O que se escreveu:** a ideia, o exemplo resolvido e a figura.
- **Tópico com assuntos demais** se divide; nunca se aperta.

## A ordem de estudo
Bia, aluna do teste, deu 4 para "sei por onde começar a ler" no livro (dentro da página, sabia): "Áreas básicas" era o último do capítulo, Pitágoras vinha depois de Triângulos, e havia capítulos de nome quase igual. O índice foi reordenado:
- a sequência é a das áreas e casas do tabuleiro, e dentro de cada capítulo o básico vem antes do que depende dele (ângulos e Pitágoras antes de triângulos e áreas; equações antes de funções; função do 2.º grau antes das inequações dela; volumes básicos primeiro; as médias juntas);
- os 30 capítulos continuam 30, com nomes que não se confundem: "Teoria dos conjuntos" (era "Teoria elementar dos conjuntos"), "Equações e sistemas" (era "Função do 1.º e do 2.º grau", que só tinha equações), "Análise combinatória", "Fatorial e binômio de Newton" e "Probabilidade" (eram três nomes misturados), "Polinômios", "Equações polinomiais" e "Números complexos", "Pirâmide regular e inscrições" (era "Corpos redondos");
- os ids dos tópicos não mudam: o progresso do aluno continua valendo.

## A pesquisa que sustenta
- **Ordem:** Dante (PNLD 2018, vol. 3), Descomplica, OpenStax e Third Space Learning põem a regra com a figura primeiro, depois os passos e o exemplo, e o erro comum no fim. O material de revisão da escola Tibshelf (Reino Unido) usa definição, dica e exemplo na mesma linha.
- **Palavra perto da figura:** venceu em 9 de 9 testes (d = 0,82). **Cortar o que não ajuda:** 18 de 19 (d = 0,86). **Sinalizar o que importa, com poucos sinais:** 26 de 28 (d = 0,70) (Mayer).
- **Exemplo resolvido em Matemática:** g = 0,48 em 55 estudos (Barbieri e outros, 2023).
- **Entrelinha:** 1,20 a 1,45 (Butterick); 1,8 piorou a compreensão percebida (Rello, Pielot e Marcos, 2016).
- **Anotação de Matemática:** pular uma linha entre ideias (Millersville); título com a fórmula, o que ela é e os exemplos embaixo (Utah State).
- Não foi possível abrir Iezzi, Paiva, Poliedro, Bernoulli, SAS, Khan Academy e CGP.

## Como foi conferido (22/12/2026)
- **Alunos simulados**, só com as folhas: Nina e Beto responderam as 37 perguntas da primeira versão (Nina deixou metade de uma). O que travou virou correção: "ciclo" e "ponto P" explicados na primeira folha, passo que estava no "Cuidado", contas que pulavam passagem. Rita, aluna nova, respondeu as 43 da versão seguinte e deu 7 para "entendi de primeira" e 8 para "sei por onde começar"; os pontos dela (radianos, raiz, moda empatada, x² = 5x) também foram corrigidos. **As últimas trocas ainda não passaram por aluno.** Nenhum teste simulado prova que todo aluno real vai entender.
- **Lente de fatos**, três passadas: contas, tabelas e figuras certas por programa; a primeira passada apontou 24 pontos (4 erros de frase, 12 condições que faltavam e 8 conteúdos que a prova cobra e tinham se perdido, como seno e cosseno de −1 a 1, radiano sem π e resposta em radianos); a segunda, 7; a terceira, 3 trocas literais. Todos foram tratados. Depois dela entraram "Para achar o ângulo: θ = L/r" e a nova forma do exemplo da parada 1, também aprovados pela lente.
- **Revisor de design**, duas passadas: 26 itens e depois 8; os de gravidade alta foram corrigidos. Ficou de fora, de propósito, a linha vazia entre as duas frases da ideia, porque o dono pediu menos espaço.
- **Telas:** as 16 folhas cabem e ficam na pauta em 1440×900, 1280×800, 1366×657 e 1920×1080; no escuro, em 1440×900.

### Os 112 tópicos (22/12/2026)
- **Cinco alunos simulados** leram as fotos das páginas e responderam questões reais do banco **antes** de ver o gabarito; só valia o que a página ensina. Fora ficaram as questões cujo texto veio estragado ou que dependiam de figura.

| Aluno | Tópicos | Questões válidas | Resolveu só com a página | "Entendi de primeira" | "Sei por onde começar" |
|---|---|---|---|---|---|
| Júlia | números, proporção, finanças | 38 | 27 | 7,5 | 9 |
| Caio | trigonometria, contagem, estatística | 40 | 32 | 8 | 9 |
| Bia | geometria plana, funções | 33 | 23 | 8 | 4 (a ordem do livro; ver acima) |
| Lara | logaritmos, polinômios, espacial | 36 | 25 | 8 | 8 |
| Davi | ciclo, analítica, matrizes | 17 | 10 | 8 | 9 |

- **O que travou virou correção:** palavras que a página usava sem explicar (denominador, abscissa, ordenada, origem, tangente, concêntricas), passos que faltavam (de onde vem o 60°, como achar onde a reta corta os eixos), exemplos que só mostravam o caso fácil e páginas novas onde faltava base ("A ordem das contas", "Montar a função", "Diagonal e altura por Pitágoras", "Soma e produto", "Achar um ângulo pelos senos"). As notas da tabela são de antes das correções.
- **Reteste (22/12/2026):** Tainá e Igor, alunos novos, refizeram só as 37 questões em que os cinco primeiros tinham travado por falha da página: **33 saíram só com as páginas** (Tainá 20 de 21, Igor 13 de 16), todas com a letra do gabarito. Notas: 8 e 8 para "entendi de primeira", 7 e 7 para "sei por onde começar" (o que falta é a ligação entre tópicos: a página usa coisa de outra e nem sempre diz qual). Três acertos provam menos, porque a página usa números parecidos com os da questão. Das quatro travas que sobraram, uma ganhou texto (quadrado inclinado), uma ganhou o 45° da diagonal, e duas dependem de página que vem depois no livro (esfera no cone) ou de um passo pouco comum (achar o outro fator).
- Aluno simulado não prova que todo aluno real vai entender.
- **Lente de fatos**, cinco conferentes, contas refeitas por programa: nenhuma conta errada; as frases falsas e as condições que faltavam foram corrigidas, e o que mudou bastante voltou para a lente.
- **Medição:** `node app/scripts/confere_folhas.cjs todas` em 1440×900, 1280×800 e 1366×657, claro e escuro.

**Molde:** `prototipo/organizado/` (`index.html?t=mapa|p1…p11|topico|grau2|pitagoras|media`, `&tema=escuro`). Na página de aprovação: `rev-fichario-organizado`.
