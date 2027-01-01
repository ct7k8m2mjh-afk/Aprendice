# Modelo 1: Caderno de espiral

**Ideia:** o caderno universitário de espiral que todo aluno conhece, bem desenhado.

- **Papel:** pauta de 30px (texto 17px com altura de linha 30px), linha a 12% da tinta. Margem vermelha vertical a 72px da borda esquerda de cada página, como num caderno de verdade (o vermelho do "Cuidado" do site, a 35%). Na margem ficam só os números dos pontos e das paradas e as marcas do aluno.
- **Meio:** as duas páginas separadas por 28px de mesa. Uma espiral de arame duplo em vetor cruza esse vão: um elo por pauta (os elos seguem a mesma grade de 30px), com o furo de cada lado. Traço nítido, dois tons, sem sombra.
- **Segundo objeto:** a figura vem numa etiqueta de papel quadriculado presa por uma tira de fita creme translúcida no canto de cima, à esquerda (longe dos rótulos; o lima fica só para o que é para guardar). Os rótulos da figura sentam nas linhas da página, não nas da etiqueta.
- **Como enche:** depois do conteúdo, **"Suas anotações"** até o pé da folha: as linhas que sobram são do aluno. O bloco entra sempre com uma linha livre em cima, o rótulo e pelo menos 2 linhas para escrever; quando sobram 3 linhas ou menos, elas ficam como respiro dos títulos ("Guarde", "Cuidado"). É um bloco só por página dupla: começa na esquerda e a direita continua as mesmas linhas. "Na prova" (os números reais de questões, só como informação, sem botão) fica no tópico, no mapa e na abertura de cada parada; nos outros passos, só onde a página sobra muito (10 linhas livres ou mais), para não se repetir em toda página. Na janela baixa (1366×657), a abertura não tem "Na prova": ele só caberia encolhendo a figura demais.
- **Marca-texto longe dos botões:** o bloco lima ("Guarde", "Para lembrar") tem sempre uma linha livre entre ele e os botões do pé. Quando a página da esquerda não tem essa linha, o "Guarde" fecha a página da direita (embaixo da figura ou do exemplo) e o "Cuidado" fica à esquerda; o "Para lembrar" só entra onde cabe com essa linha.
- **Contas no texto:** uma expressão nunca se parte no fim da linha ("sen 1 110°", "sen θ = fração = y" vão inteiras para a linha de baixo). Na conta à mão, a raiz é justa: o traço de cima fica logo acima dos algarismos e não encosta no texto da linha de cima.
- **"Guarde" de duas frases** que não cabe numa linha quebra entre as frases ("Ângulo é giro." ⏎ "O ciclo calcula seno e cosseno de qualquer giro.").

**Ideias novas**
1. *Suas anotações:* clicar numa linha livre e escrever; o texto senta na pauta, quebra de linha em linha e fica salvo (no protótipo, `localStorage`).
2. *O parágrafo se escreve:* no passo a passo, o parágrafo novo aparece da esquerda para a direita, linha por linha, como se fosse escrito (até 600ms por linha; sem animação com movimento reduzido).

**Telas**
- `topico`: esquerda com capítulo, título (2 pautas), pontos 1 a 3 e a figura da barra de frações na etiqueta; direita com pontos 4 e 5, "Cuidado", "Na prova" (números só como informação), "Suas anotações" e os botões "Marcar como lido / para rever".
- `mapa`: o caminho das 10 paradas desenhado sobre a pauta, nomes nas linhas; embaixo, o resumo do capítulo, "Antes você precisa saber" e "Na prova".
- `abre`: a pergunta grande (cada linha em 2 pautas) e o palpite escrito direto nas linhas; à direita a figura na etiqueta e o que vem nesta parada.
- `licao` e `exemplo`: texto à esquerda, figura e conta à mão à direita; "Guarde" com o marca-texto lima sobre a linha (na linha com frações, o marca-texto pinta as frações inteiras, num bloco só).
