# Para o dono decidir (revisão final, 21/11/2026)

> Nota de 22/12/2026: registro de 21/11; quase tudo já foi respondido pelo dono. Em 23/11, os itens 1, 4, 8, 9 e 10 foram aprovados e aplicados, e as questões do item 3 ficam no site (`docs/resolucoes/COORDENACAO.md`, "Decisões do dono no painel"). Em 02/12, a faixa do item 2 não entrou e as divisões do item 11 passaram a empilhar (`DESIGN.md`, decisões d02 e d11), e a figura do item 7 foi redesenhada (`app/scripts/figura_glicose.py`, decisão d07). Sem resposta registrada: 5 (gabaritos definitivos, ainda pendentes) e 6 (tons no escuro, já aplicados). Proposta visual nova vai só pela página de aprovação e só no computador (`CLAUDE.md`, "Página de aprovação" e "Só computador, por enquanto").

Mudanças visuais novas sugeridas pelos revisores. Nada disto foi aplicado.

1. **Resultado do simulado por conteúdo na cor da matéria** (questao-correcao N8). Hoje a tela de montar o simulado
   por conteúdo já usa a cor da matéria, mas o resultado (anel do percentual, barras e pontinhos de "Por conteúdo")
   fica preto e cinza. Recomendação: **sim** — pôr o resultado na cor da matéria, como a tela de montar; o simulado de
   prova inteira (várias matérias) continua neutro.

2. **Faixa de temas na capa do Treino geral** (materias N4). A regra "faixa de temas sempre no topo da matéria" sugere
   pôr a faixa compacta (como nos flashcards) na capa do Treino geral; mas essa capa foi aprovada por você assim em
   20/11 e o treino geral mistura todos os temas. Recomendação: **pôr a faixa compacta**, para todas as telas da matéria
   ficarem iguais no topo.

3. **10 questões da São Camilo sem número da questão** (dados N3; detalhes em `dados-correcoes.md`). O rótulo falso
   ("PDF") já foi corrigido. O número não foi inventado: os cadernos de 2014 e 2015 não estão no repositório e a rede
   desta sessão não abre `saocamilo-sp.br` nem `vestibulares.estrategia.com`; as de 2021 e 2022 não estão nos cadernos
   que temos (devem ser de outra edição). Para fechar: liberar um desses dois endereços na rede do ambiente ou pôr os
   cadernos no repositório. Decisão sua: a bio P113600a tem como link um post de blog da Estratégia — recomendação:
   **tirar do ar** até ser ligada ao caderno oficial (princípio 1 pede prova, ano, número e link).

4. **Figuras da teoria pequenas no celular** (materias-2 R4). No celular as figuras aparecem com cerca de 256 px de
   largura (221 px em 768); frações e números pequenos dentro delas ficam difíceis de ler. Recomendação: **a figura
   ocupa a largura da folha no celular e abre ampliada ao toque** (a mesma lupa que já existe para o print da questão).

5. **Gabarito definitivo já publicado, ainda não aplicado** (dados-2 R3; passo a passo em `dados-correcoes.md`).
   ime-2024 (39 questões), ime-2025 (39), ufrr-2025 (68) e ufrr-2026 (69) estão no ar com o gabarito do Aprendice, mas
   a banca já publicou o definitivo. A rede desta sessão bloqueia `editais.ufrr.br`, `ime.eb.mil.br` e o arquivo da
   internet; a nota da prova agora diz a verdade ("publicado, ainda não conferido pelo Aprendice"). Para fechar:
   liberar esses dois endereços na rede do ambiente ou pôr os 4 arquivos no repositório. Recomendação: **liberar e
   aplicar antes de abrir aos alunos** (questão anulada pela banca pode estar no ar).

6. **Aviso: tons do texto das figuras de Bio no tema escuro ficaram um pouco mais claros** (passada-3 N2, já aplicado
   por ser falha de acessibilidade). O texto das figuras ficava com contraste de 3,2:1 sobre a etiqueta colorida (o
   mínimo é 4,5:1). Para corrigir, só no tema escuro, os tons das letras clarearam um pouco (vermelho `#F26F84`, cinza
   `#A4AAC4`, azul `#74B7F2`, lilás `#D0A3FD`) e 16 etiquetas em 6 figuras ficaram um pouco mais opacas. O menor
   contraste agora é 4,61:1. O tema claro não mudou. Se preferir outro ajuste, é só dizer: dá para voltar ao tom
   anterior e escurecer o fundo da etiqueta.

7. **Figura da α/β-glicose (Bio B02)**: as linhas do anel passam encostadas no "O" e no "3", nos dois temas. É assim
   no desenho original. Recomendação: **redesenhar a figura** com as letras afastadas das linhas.

8. **½ inclinado em textos sem outra fração** (questao-correcao-2 R4). Onde o texto já tem fração empilhada, ½, ¼ e ⅛
   agora empilham junto. Nos cerca de 180 textos sem nenhuma outra fração (ex.: "NO + ½ O2", "½ · 70 · v²") o ½
   continua como caractere inclinado. Recomendação: **empilhar sempre**, pela regra "fração sempre empilhada".

9. **Frase longa à mão no "No caderno" da Teoria** (materias-3 T3). Com a regra "uma letra por lista" (a da maioria),
   algumas frases inteiras saem em Caveat (ex.: mat M02 "inversa: dobrando uma, a outra cai à metade…"), o que deixa a
   leitura mais lenta no celular. Recomendação: **exceção para frase longa sem sinal de conta** (acima de ~8 palavras),
   que fica em Familjen Grotesk mesmo numa lista de fórmulas.

10. **Citação da prova com fração** (questao-correcao-3 S7): em his P78979201, a citação "tentei T2/D3" aparece
    empilhada, embora a banca a escreva na linha. Recomendação: **citação entre aspas da prova fica como a banca
    escreveu, na linha**.

11. **Divisões por extenso que ficam na linha de propósito** (questao-correcao-6 Z4): "razão carga/massa", "razão
    lucro/custo", "a razão B/A é comprimento/tempo", "trabalho que falta ÷ ritmo novo", "x ao quadrado ÷ C". O
    detector não consegue saber com segurança onde o nome de cima começa; empilhar errado mostraria outra conta.
    Nenhuma mostra valor errado. Recomendação: **deixar na linha** (ou reescrever essas frases da resolução com "=").
