# Modelo 1: Caderno de espiral

**Ideia:** o caderno universitário de espiral que todo aluno conhece, bem desenhado.

- **Papel:** pauta de 30px (texto 17px com altura de linha 30px), linha a 12% da tinta. Margem vermelha vertical a 72px da borda de fora de cada página (o vermelho do "Cuidado" do site, a 35%). Na margem ficam só os números dos pontos e das paradas e as marcas do aluno.
- **Meio:** as duas páginas separadas por 28px de mesa. Uma espiral de arame duplo em vetor cruza esse vão: um elo por pauta (os elos seguem a mesma grade de 30px), com o furo de cada lado. Traço nítido, dois tons, sem sombra.
- **Segundo objeto:** a figura vem numa etiqueta de papel quadriculado presa por uma tira de fita. Os rótulos da figura sentam nas linhas da página, não nas da etiqueta.
- **Como enche:** depois do conteúdo, "Na prova" (os números reais de questões do conteúdo, só como informação, sem botão) e, até o pé da folha, **"Suas anotações"**: as linhas que sobram são do aluno.

**Ideias novas**
1. *Suas anotações:* clicar numa linha livre e escrever; o texto senta na pauta, quebra de linha em linha e fica salvo (no protótipo, `localStorage`).
2. *O parágrafo se escreve:* no passo a passo, o parágrafo novo aparece da esquerda para a direita, linha por linha, como se fosse escrito (até 600ms por linha; sem animação com movimento reduzido).

**Telas**
- `topico`: esquerda com capítulo, título (2 pautas) e pontos 1 a 3; direita com pontos 4 e 5, "Cuidado", a figura da barra de frações na etiqueta, "Na prova", "Suas anotações" e os botões "Marcar como lido / para rever".
- `mapa`: o caminho das 10 paradas desenhado sobre a pauta, nomes nas linhas; embaixo, o resumo do capítulo, "Antes você precisa saber" e "Na prova".
- `abre`: a pergunta grande (cada linha em 2 pautas) e o palpite escrito direto nas linhas; à direita a figura na etiqueta e o que vem nesta parada.
- `licao` e `exemplo`: texto à esquerda, figura e conta à mão à direita; "Guarde" com o marca-texto lima sobre a linha.
