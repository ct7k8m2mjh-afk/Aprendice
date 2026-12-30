# Desenho de verdade nas animações (pedido do dono, 30/12/2026)

Quem faz: a sessão "Designer — revisão". A coordenação geral melhora o pedido, passa a tarefa, confere, junta e publica; ela não desenha.

## O problema, nas palavras dele
- "Eu ja pedi para buscar referencias de tudo que for feito. Esta pessimo os desenhos das animaçoes. Eu quero 2D com cores e desenhos realistas que parecem fazer parte de um caderno. NAO desenhe apenas riscos e cores eu quero DESENHO REAL"
- Correção dele, no mesmo dia, e é a que vale: **"Nao é realista. É 2D"**
- "Por exemplo: voce ira precisa desenhar uma agua, pesquisa referencia desenho agua 2D, e assim adiante para tudo o que voce precisa"
- Vaso: "Eu quero que o desenho da agua e as ilustrações pareca de fato o que é. A agua precisa parecer agua e nao um risco e cor azul subindo"
- Carros, sobre a frase no pé da figura: "O lugar onde esta este texto esta pessimo voce deve estudar lugates melhores para colocar ele e a fonte esta péssima também, nao chama atencao"
- Muro: "O design do texto explicatico esta pessimo" · Média: "Você consegue melhorar?"

**Leitura:** o que reprovou foi o desenho de esquema (retângulo pintado, linha azul, silhueta chapada, quadradinho cinza) e a frase pequena no rodapé. A conta e o ritmo não foram criticados: ficam como estão. O que ele quer é **ilustração 2D colorida**, com cada coisa desenhada como ela é, e não um render nem um desenho realista.

## O estilo já existe e já foi aprovado por ele: os desenhos dos flashcards
Veja `referencias/estilo-2d-aprovado.jpg` (garrafa enchendo um cubo de água, jarra e copo, carros na estrada, tijolos, moedas). São 532 no ar, em `app/public/ilustracoes/flash2d/`, com os prompts em `app/conteudo-fonte/desenhos-flash/*.txt`.
- Contorno fino marrom-escuro #2B2722 em volta de toda forma; cores chapadas; no máximo um tom de sombra e um brilho por peça; nada de textura de aquarela, lápis, foto ou 3D.
- A água de lá é o ponto de partida: azul-claro #8FD0F2 ou parecido, superfície mais clara em elipse com contorno, jato com contorno e curva.
- Referências de estilo que o dono mandou em dezembro, para passar como `image_references` (só estilo, princípio 12): 4a398828-3155-49b2-97a7-3654df31a540, c731d636-b1de-473d-a33a-1a7ee0950ad2, e963e5dd-ef58-4026-9f40-30a0964f0a15.
- **Com cara de caderno:** o desenho nasce na folha pautada, sem quadro nem fundo próprio, com o contorno levemente à mão.

## O que entregar agora: só o vaso (M05.3 p.2)
Uma animação completa, no estilo novo, que sirva de molde para as outras. As outras cinco cenas esperam o Aprovo do vaso.

### 1. Referência por objeto, antes de desenhar
Uma linha por objeto em `OBJETOS-2.md`: objeto · o que pesquisou · link do que viu · o que tirou dali · como vai se mexer. Sem linha, não se desenha.
Objetos do vaso: água parada, superfície da água, jato caindo, respingo e bolhas, vidro, torneira de metal, papel do caderno, a nota escrita à mão.
- **Onde ver imagem daqui:** Pinterest, pelo Playwright (`https://br.pinterest.com/search/pins/?q=torneira%20com%20agua%20desenho%202d%20colorido`; esconda por script os elementos `position: fixed`, que são o convite de cadastro; não crie conta). Essa busca mostra bem o jato 2D: contorno, duas ou três faixas de azul, linhas de brilho e a poça com respingos. Bing, DuckDuckGo, Freepik, Vecteezy, Pixabay e Openverse não abriram.
- **Já achado, água em movimento:** https://lesterbanks.com/2020/01/animating-the-perfect-water-splash-frame-by-frame/ e http://www.cad.zju.edu.cn/home/jhyu/Papers/CartoonWater_07.pdf (jato, ondas e respingo quadro a quadro).
- **Já achado, a frase:** https://21st.dev/@xevrion/components/xevrion-arrow-callout e https://21st.dev/@crafterui/components/handwritten-response (nota à mão com seta e palavra marcada); https://u.osu.edu/multimedialearning/sample-page/4-the-spatial-contiguity-principle (texto ao lado do que muda ensina mais que legenda no pé).
Reproduzir, nunca copiar (princípio 12).

### 2. O desenho
- **Medida certa:** uma **caixa de vidro** com a mesma profundidade em cima e embaixo, vista de frente, só com um fio de profundidade na borda e no fundo. A parte de baixo tem o dobro da largura da de cima, e assim as bases ficam 50 e 25 cm² à vista. As duas têm 8 cm de altura. Vaso redondo com o dobro da largura teria 4 vezes a base, e a figura mentiria. É um vaso só, sem fundo de vidro entre as partes: a água passa livre.
- **Água azul nas duas partes.** A cor laranja fica só na linha, na conta e no nome "rápido": água laranja não parece água.
- **Luz sempre de cima, à esquerda;** peça virada para o outro lado é desenhada de novo, não espelhada.
- **Tema escuro:** o contorno escuro some na folha escura. Use a solução que o dono já aprovou nos flashcards, o fio claro fino por fora do desenho (`app/src/ui/Desenho2D.tsx`). Prove uma peça nas duas folhas, no tamanho real, antes de gerar as outras.
- **Lista de peças, tamanhos, camadas e referências abertas:** `OBJETOS.md`, da sessão de animações (ramo `revisao-cenas`, a62be765a). Onde ela fala em lápis, vale o estilo 2D daqui.
- **Peças separadas, com fundo transparente:** torneira; vaso vazio (vidro de trás e vidro da frente); vaso cheio, com a mesma composição. A água sobe por recorte do vaso cheio, com a borda em onda e a elipse da superfície por cima; o nível no desenho e o ponto no gráfico têm a mesma altura em todo quadro (teste).
- **Vida:** o jato engrossa ao abrir e afina ao fechar; respingo e anéis onde ele bate; a superfície balança e se acalma quando a torneira fecha; poucas bolhas subindo.
- **No caderno:** as linhas da pauta passam atrás do desenho; no tema escuro, sem moldura branca em volta.
- **Gerar imagem:** conector Higgsfield, modelo `nano_banana_2` (2 créditos por imagem 2k); a chave do Google está sem crédito. Teto: 60 créditos. Nos prompts, nada de nome, projeto ou e-mail; nenhum texto dentro da imagem. Guarde cada prompt ao lado da peça. Peças do site em webp, a cena inteira abaixo de 400 KB.

### 3. A frase que explica
Sai do rodapé. Pesquise e traga três soluções diferentes de lugar E de letra, todas no vaso animado, por exemplo: nota grande à mão ao lado da parte que muda, com um traço até ela; frase grande no alto da figura, com a palavra-chave em giz verde; papel preso na folha que troca a cada momento. Em todas: 26 px ou mais, até 6 palavras, uma ideia por vez, contraste 4,5, sem cobrir o desenho nem o gráfico, e dá para ler antes de a próxima entrar.

### 4. Não mudar
Conta, ritmo, "Assistir de novo" sem pausa, número primeiro no gráfico e depois na conta (ou junto), fração empilhada, cor da matéria nas contas. Só computador, claro e escuro. Nada de emoji nem cara de IA.

## Prova antes de mandar (sim ou não)
1. Tire o texto de um quadro do meio e mostre a um agente que não conhece a cena: ele diz "água enchendo um vaso de vidro debaixo de uma torneira"?
2. Ponha ao lado de `referencias/estilo-2d-aprovado.jpg`: parece do mesmo desenhista? Não pode parecer esquema nem desenho realista.
3. O nível da água bate com o gráfico em todo quadro?
4. A frase é a primeira coisa lida em cada momento, sem procurar?
5. Olhou claro e escuro, 1280 e 1440, no começo, no meio e no fim?
Um "não" refaz, sem mandar.

## Entrega
Página de aprovação, duas propostas novas no fim, título e no máximo 2 frases cada:
- `rev-desenho-vaso`: antes (`nvaD`, o que ele viu) e depois, com o vídeo.
- `rev-desenho-frase`: três lugares e letras lado a lado (`opcoes`), cada um com o seu vídeo.
Tire da página `rev-cena-caixa` e `rev-cena-mover`, que ainda estão no desenho antigo. Ler a versão no ar antes, mudar só `const P = [...]`. Código no ramo `revisao-cenas-lote1`; nada vai ao site antes do Aprovo. Avise a coordenação geral com o commit, os créditos gastos e a referência que mais ajudou.

**Pare e pergunte à coordenação** se passar do teto de créditos ou se o estilo exigir mudar a página do caderno. No mais, decida sozinho.

## Depois do Aprovo
O estilo escolhido vira regra em `DESIGN.md` e `FORMATO-LICAO.md` e vale para muro, caixa e mover ("Designer — revisão"), carros e média ("Designer — animações da Revisão"), e depois para cubo, cone e gráfico, que já estão no ar, como propostas novas.
