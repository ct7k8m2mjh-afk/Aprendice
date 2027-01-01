# Desenho de verdade nas animações (pedido do dono, 30/12/2026)

> **Registro; a regra de hoje está em `docs/revisao/FORMATO-LICAO.md`.** Quem põe proposta na página do dono é só a coordenação geral.

**Estado (30/12, 17h):** vaso e "frase ao lado do que muda" com Aprovo. Muro, caixa e mover com Peço mudanças: faça a [rodada 2](#rodada-2-respostas-de-3012-17h), no fim deste arquivo. As partes 1 a 4 continuam valendo como estilo.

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

---

# Rodada 2 (respostas de 30/12, 17h)

| Proposta | O que ele disse |
|---|---|
| `rev-desenho-muro` | "voce precisa fazer as pessoas trocarem de lugar na fila e seguir a realidade. O que eu digo sobre realista é voce fazer os movimentos e seguir os movimentos/sequencia de cada dessnhos de  acordo com o mundo real" |
| `rev-desenho-caixa` | "Coloque um mascote camaleao fazendo isso. Pode fazer ele de forma simples e depois nos aprimoramos." |
| `rev-desenho-mover` | "Esta bom porem esta muito espacado novamente. Voce tem que testas com varios tipos de tamanhos espacos etc" (foto das linhas "Menos na frente: / vira para baixo") |

## A regra que ele explicou: realista é o MOVIMENTO, não o traço
O traço é 2D. O que segue o mundo real é o que acontece: quem faz, em que ordem e com que peso. Vale para todas as cenas.
1. **Nada se mexe sozinho.** Cada coisa que anda tem quem a leve: o bloco vai na mão do pedreiro, a bola vai na língua do camaleão, o livro passa de um amigo para o outro.
2. **A ordem é a da vida.** Antes de animar, veja um vídeo ou fotos reais da ação e escreva em `OBJETOS-2.md` a sequência em 6 a 10 passos, do jeito que acontece. A cena segue essa lista.
3. **Peso.** Tudo começa devagar, acelera e freia; anda em arco, não em linha reta; o pesado demora mais; o que cai bate e assenta.
4. **Contato.** Pé plantado não desliza; o objeto na mão acompanha a mão; bola apoia em bola.
5. **Nada aparece nem some do nada.** Quem chega entra andando; quem sai vai embora andando; o que se usa vem de algum lugar.
6. **Quem espera também vive.** A fila anda um lugar, alguém muda o peso de perna. Um movimento principal por vez; o resto é discreto.
**Prova:** um agente que só vê o vídeo escreve a sequência que viu; ela tem de bater com a sua lista, sem "de repente".
Peso, arcos e tempo: https://www.evl.uic.edu/aej/527/papers/lasseter.pdf

## 1. Espaço entre as linhas (primeiro, porque trava a publicação do vaso)
Terceira vez que ele reclama. Não chute um número: **teste e compare.**
- Monte uma prancha com a mesma nota na cena real, no tamanho real da tela: três tamanhos de letra (linha de cima 24, 26 e 28; a de baixo de 1,1 a 1,2 vez) por quatro entrelinhas (0,68, 0,75, 0,82 e 0,9 da letra de baixo). Doze quadros, no claro e no escuro.
- Faça com quatro frases difíceis: "Parte larga: / sobe devagar" (perna do g), "Menos na frente: / vira para baixo", "Mais 2 dentro: / 2 à esquerda" (acento), "Um pedreiro, um dia: / 1 bloco" (vírgula).
- Escolha a mais junta em que nenhuma letra encosta e a nota se lê como um bloco só. Um agente de fora escolhe sem saber a sua; se der diferente, olhem de novo.
- Mesma prancha para número e unidade e para rótulo e número ("azuis / 3", "pedreiros / 6", "f(x) + 2" e a nota embaixo).
- O valor vira constante única em `nota.mjs`, com teste, e vale para todas as cenas.
- Guarde a prancha em `referencias/prancha-espacos.jpg`, para ninguém voltar a chutar.

## 2. Mover (M05.3 p.3)
"Esta bom": a cena fica igual. Só aplique o espaço novo na nota, entre a fórmula e a nota, e entre as contas ("2 − 2 = 0") e o eixo. Volta como `rev-desenho-mover-2`.

## 3. Muro (M02.2 p.1): a fila anda
Referência da obra: https://www.jlconline.com/how-to/foundations/block-laying-basics_o?o=1 e https://www.lowes.com/n/how-to/laying-block (massa, bloco, batidinha, próximo; fiada de cima só depois da de baixo, com meio bloco de defasagem). Veja também um vídeo de gente levando bloco.
Sequência de um dia, em tempo real no primeiro:
1. o primeiro da fila vai até o muro com o bloco, com passo de quem leva peso;
2. abaixa, põe a massa, assenta e dá a batidinha;
3. volta por trás e entra no **fim da fila**, pegando outro bloco na pilha;
4. enquanto isso, **a fila inteira anda um lugar**;
5. o próximo já está saindo; quando os seis assentaram, a folhinha vira o dia.
Do segundo dia em diante, o mesmo rodízio acelerado, sem trocar a ordem. Os blocos saem de uma pilha que diminui. O muro sobe da ponta para o meio, fiada por fiada.
"Dois vão embora": deixam o bloco na pilha, acenam, viram e saem andando; a fila fecha o buraco. O segundo muro é outro igual, no terreno ao lado: muro pronto não se desfaz.
A conta não muda: 6 · 10 = 60, 60 sobre 4 = 15 dias. Volta como `rev-desenho-muro-2`.

## 4. Caixa (G20 p.2): quem tira as bolas é o camaleão
- **É o mascote do Aprendice, não um camaleão qualquer.** Oficial no ramo `claude/compassionate-galileo-r6foxn`, em `docs/mascote/` (imagens `adulto-*`, `direcao-de-movimento.md`); resumo em `referencias/mascote-oficial.jpg`; no site, ele acena no Início.
- **Versão 2D simples**, no traço dos flashcards: capacete alto com a listra lima, olho em torre com íris âmbar e sem branco, corpo verde com faixas, as três manchas creme, cauda em caracol, pés em pinça. Sem lápis e sem roupa. Ele disse "simples e depois nos aprimoramos": acerte a silhueta e o jeito de se mover; detalhe de pele fica para depois.
- **Tamanho:** ele já reclamou do mascote grande; de 110 a 160 px, ao lado da caixa, sem competir com a conta.
- **Como ele pega: com a língua,** que é o que o animal faz. Olho vira para a caixa; a cabeça acompanha; ele fecha o olho (sorteio é sem olhar); a língua sai num estalo e volta mais devagar com a bola grudada na ponta (o animal: cerca de 20 ms para lançar, 330 ms para recolher, https://pmc.ncbi.nlm.nih.gov/articles/PMC4900812); a bola balança com o peso; ele vira e solta na bandeja, a bola rola e para. Abre o olho e vê a cor.
- "Ela não volta": a bola fica na bandeja, e os números embaixo da caixa mudam quando ela sai. Entre um caso e outro, ele devolve as bolas à caixa, também com a língua ou empurrando a bandeja.
- A mão sai da cena. Contas iguais. Volta como `rev-desenho-caixa-2`.

## Ordem e entrega
1. Espaço no vaso (ramo `vaso-publicar`, a partir de 84451fab9): mande o commit na hora, a publicação espera por ele.
2. Mover. 3. Muro. 4. Caixa. Cada uma vai à página assim que fica pronta.
Troque as propostas antigas pelas novas na página. Teto desta rodada: 40 créditos. Antes de mandar cada uma, as provas de sim ou não da primeira parte e a prova da sequência.
Cubo, cone, gráfico e `rev-espacos-caderno` esperam estas quatro.

---

# Rodada 3 (resposta de 30/12, 17h40, a `rev-desenho-mover-2`)

> "Eu quero que ensine a equeacao e a resolucao porque voce esta indicando papel VEGETAL”????? o espacamento esta bom entre as linhas porem continua com o ERRO de TAMANHOS DE TEXTOS MUITO GRANDES E IGUAIS. Percebe que isso sera passado ao aluno em uma tela de computador entao nao precisa serGRANDE"

**O que fica:** a entrelinha da nota (0,82) está aprovada. Não mexa mais nela.
**O que muda:** a cena ensina a equação, e as letras ficam menores e com tamanhos diferentes.

## A regra que ele explicou: quem ensina é a equação
O aluno abriu a página para aprender `f(x − 2)`, e a frase falava de papel vegetal. O objeto virou o assunto.
- **Objeto só entra quando o problema fala dele** (água e torneira, muro e pedreiros, caixa e bolas). Assunto abstrato (função, equação, polinômio, logaritmo) não ganha objeto inventado: o desenho é o gráfico e a conta.
- **Toda frase diz o que se faz na conta**, e não o que se faz com o desenho. Proibido: "copie", "papel", "lápis", "risque".
- **A resolução aparece inteira**, linha por linha, do jeito que um professor faz no quadro: escreve a equação, troca o x, resolve, marca o ponto, repete, e só então liga os pontos.
- Vale também para muro e caixa: o pedreiro e o camaleão mostram, mas quem fica na tela no fim é a conta resolvida.

## 1. Mover (M05.3 p.3), de novo, sem papel e sem lápis: `rev-desenho-mover-3`
Quatro equações, uma de cada vez; a que está sendo ensinada tem a conta ao lado. O número sai do gráfico e vai para a conta, o resultado volta e vira o ponto novo (peça `viaja`, já pronta).

| Equação | A resolução na tela | O que se vê no gráfico |
|---|---|---|
| `f(x) = x²` | x = 1: 1² = 1 | marca (0, 0), (1, 1) e (−1, 1), depois a curva passa por eles |
| `f(x) + 2` | 1² + 2 = 3 | o ponto (1, 1) sobe 2 e para em (1, 3); os outros sobem os mesmos 2; a curva vai junto |
| `(x − 2)²` | x − 2 = 0, o −2 atravessa o igual e vira +2, x = 2 | o vértice anda de 0 até 2 |
| `(x + 2)²` | x + 2 = 0, x = −2 | o vértice anda de 0 até −2 |
| `−x²` | −(1²) = −1 | o ponto (1, 1) desce até (1, −1); a curva vira |

- A passagem do termo pelo igual é a mesma do "Assistir resolução" do site: o termo anda e troca o sinal.
- Frase curta por momento, falando da conta: "Soma fora: a altura sobe 2." "Zera o parêntese: x = 2."
- A curva tracejada de `x²` fica parada no fundo, para comparar.
- **Prova do cego:** quem só viu o vídeo responde "por que `(x − 2)²` vai para a direita?". A resposta tem de ser "porque o parêntese dá 0 em x = 2". Se não for, refaça.

## 2. Tamanho das letras do caderno: `rev-tamanhos-caderno` (substitui `rev-espacos-caderno`)
**Medido na M05.3, em 1440 × 900:** título 36; subtítulo 22; texto 21; regra da tabela 21; fórmulas embaixo dos gráficos 21; pergunta do exemplo 21; aviso 20; passos 18; rótulos do desenho 18; conta à mão 28,5; nota 26 e 30. São sete papéis diferentes entre 18 e 22 px: por isso parecem todos iguais. A pauta é de 30 px.

**Ponto de partida, para testar, não para copiar** (o texto de curso do Duolingo no computador fica perto de 16):

| Papel | Hoje | Testar |
|---|---|---|
| Título da página | 36 | 28 a 32 |
| Subtítulo | 22 | 18 a 19 |
| Texto | 21 | 16 a 17 |
| Tabela: cabeçalho / linha | 16,5 / 21 | 13 / 15 a 16 |
| Pergunta do exemplo | 21 | 16 a 17, mais forte |
| Passo do exemplo | 18 | 14 a 15 |
| Conta à mão | 28,5 | 21 a 23 (é a que mais importa: a maior depois do título) |
| Nota do desenho | 26 e 30 | 18 e 21 |
| Rótulo e número do eixo | 18 | 13 a 14 |

- **Cada papel com um tamanho que se distingue do vizinho** (pelo menos 1,15 vez), e no máximo seis tamanhos na página. O olho deve achar, nesta ordem: título, conta, texto, detalhe.
- **A pauta acompanha:** se o texto encolhe e a linha continua em 30, o caderno volta a ficar espalhado. Mantenha a proporção de hoje (30 ÷ 21 = 1,43), que ele aprovou: texto 17 pede pauta de 24 ou 25.
- **O espaço que sobrar é do desenho e da conta**, não de texto novo. Não estique a página para preencher.
- **Nada abaixo de 13 px**, e contraste de leitura no claro e no escuro.
- **Prancha antes de propor:** a mesma página (M05.3 p.2 e p.3) em três escalas, lado a lado, no tamanho real de 1440 × 900 e em 1366 × 657. Guarde em `referencias/prancha-tamanhos.jpg`. Um agente de fora diz qual lê melhor, sem saber a sua.
- **Tokens, não números soltos:** os tamanhos entram num lugar só do `folha.css` (e de `ferramentas.mjs`, para os desenhos), com teste que falha se uma página usar outro. Passe `confere_folhas.cjs` nas 75 folhas: nada cortado, nenhuma folha com metade vazia.
- **Na página de aprovação:** três opções lado a lado na mesma proposta, com o antes; título e uma frase.

## 3. Muro e caixa
Já saem com a nota em 18 e 21 e os rótulos em 14, sem esperar a escala do caderno, e com a conta resolvida na tela até o fim.

## Ordem e entrega
1. `rev-desenho-mover-3`. 2. `rev-tamanhos-caderno`. 3. `rev-desenho-muro-2`. 4. `rev-desenho-caixa-2`. Cada uma vai à página assim que fica pronta, sem esperar as outras. Sem gerar imagem para o mover (não há objeto). O resto do teto da Rodada 2 continua valendo.
Tire da página o que já tem resposta, menos as três últimas decisões (a página faz isso sozinha).

---

# Rodada 4: o que importa é maior (resposta de 30/12, 19h38, a `rev-tamanhos-caderno`)

> "Eu falo as fontes nao o caderno inteiro! Voce deve organizar e entender quais infrmacoes tem prioridade deixando as com uma fonte maior que as outras para chamar mais atencao. Isso ja foi dito milhares de vez por mim e ate agora você nao aprendeu!"

**O erro foi do pedido da coordenação, na Rodada 3:** falava em letra menor, e tudo diminuiu junto, até o caderno. Esqueça aquela tabela.

**Como ler:** a tarefa não é tamanho, é **prioridade**. O aluno abre a página na véspera da prova e, em três segundos, o olho dele tem de cair no que ele precisa guardar. O resto está ali para quem quiser entender por quê, em letra pequena.

## O que se vê hoje (medido em 30/12, no ar)
Na M06.3 p. 2 há **15 tamanhos de letra**, e quase todos colados (36, 33, 30, 28,5, 25,5, 22, 21, 20, 18,5, 18…). Desfocando a página, sobram o título, o desenho e o botão "Continuar". A regra e a resposta somem.

## A prioridade de cada bloco (os blocos das 75 folhas são sempre estes)
(Registro de 30/12/2026. O título mudou em 31/12: é o maior texto da página. Os tamanhos de hoje estão no `DESIGN.md`, "A letra e os tamanhos do caderno".)
| Nível | O que é | Bloco | Letra |
|---|---|---|---|
| **1. Guardar** | a regra ou a fórmula; a resposta do exemplo | `regra`, última conta do `exemplo` | a maior da página: 38 a 44 |
| **2. Fazer** | as contas do exemplo; a pergunta; o erro que derruba | contas e pergunta do `exemplo`, a frase-chave do `cuidado` | 22 a 26 |
| **3. Achar** | o título da página | `titulo` | 28 a 30: ele localiza, não ensina, e não pode vencer a regra |
| **4. Entender** | explicação, passo a passo em palavras, blocos do lado | `ideia`, `porque`, `mais`, texto dos passos, resto do `cuidado` | 16 a 17 |
| **5. Rótulo** | cabeçalho da tabela, nome dos eixos, botões de apoio | `cab`, rótulos, "Levar para a véspera" | 13 a 14 |

- **Só estes cinco tamanhos na página**, cada um pelo menos 1,25 vez o de baixo. A diferença tem de se ver sem régua.
- **Dentro da regra também há prioridade.** "sobe k (e f(x) − k desce k)": o que se guarda é **sobe**; o parêntese é apoio. "Uma dobra, a outra cai pela metade. Vire uma das razões": o que se guarda é **vire uma razão**. Marque no dado da folha qual é a palavra forte, em vez de adivinhar no estilo.
- **O caderno não muda:** mesma moldura, mesma largura, mesma altura, em todas as janelas. Quem muda são as letras.
- **Como num caderno de verdade:** a letra comum ocupa uma linha da pauta; o que é importante ocupa duas. Com a pauta em 24 ou 25, o texto de 16 a 17 fica junto (ele já aprovou essa proporção) e a regra de 40 cabe em duas linhas, sem quebrar o alinhamento. Teste também com a pauta de 30, se ficar melhor.
- **O espaço que o texto de apoio libera é da regra, da resposta e do desenho.** Não sobra buraco e não entra texto novo.
- O botão "Continuar" fica menor e mais calmo que a regra: hoje ele vence a página inteira.

## Amostra: três páginas, uma proposta só (`rev-prioridade-caderno`)
Ele pediu que nós decidamos ("Voce deve organizar e entender quais infrmacoes tem prioridade"): **não leve opções**, leve uma versão bem decidida, com o antes.
1. **M06.3 p. 2, Propriedades do logaritmo.** Guardar: as três igualdades. Resposta: 1,08.
2. **M05.3 p. 3, Mover e virar o gráfico.** Guardar: fora do parêntese, sobe ou desce; dentro, vai para o lado contrário. Resposta: (−3, −2).
3. **M02.2 p. 1, Regra de três.** Guardar: inversa, vire uma razão. Resposta: 15 dias.
Telas: as três páginas em 1440 claro, uma no escuro, uma em janela de notebook. Título: "O que importa ficou maior". Texto: uma frase.

## Prova, antes de mandar (sem ela, a coordenação devolve)
1. `node ferramentas/visual/borrao.cjs <endereço> <saida.png> ".fo-mesa"`: no lado desfocado, a primeira coisa que o olho acha é a regra; a segunda, a resposta. Cinco tamanhos, todos se distinguem.
2. **Três segundos:** um agente de fora vê a página reduzida a um quarto, uma vez só, e responde "o que tenho de guardar?". Se responder outra coisa, refaça.
3. A moldura do caderno mede o mesmo que no ar, em 1280, 1366 e 1440.
4. Nada cortado e nada abaixo de 13 px, claro e escuro.

Depois do Aprovo, as outras 72 folhas recebem a palavra forte marcada uma a uma, com conferente: isso é com a coordenação.

## Rodada 5 (30/12/2026, 21h27): a letra das explicações, e o camaleão que explica

### A. A letra das explicações (URGENTE, Designer — revisão)
**O dono, em `rev-prioridade-caderno` (Peço mudanças):** "Busque referencias de fontes urgente. Esta esta com cara de ia e esta estragando tudo. Digo os textos pequenos explicativos cinza. Horriveis"

**Leitura da coordenação.** A ordem de importância ficou certa: título, regra, conta e resposta não têm reparo e não mudam. O que estraga é o texto pequeno que explica: letra sem serifa de aplicativo (Familjen Grotesk), fina, cinza (`--lapis`), entre letras fortes. Essa mistura (letra "grotesk" + texto miúdo cinza) é a marca mais citada de tela feita por IA. Num caderno de verdade a explicação tem a tinta da caneta; num livro de escola, a tinta preta do livro. Nunca cinza.

**Onde troca:** o parágrafo de abertura, a frase pequena dentro da regra, a legenda da fórmula, o texto dos passos, "Por que…", o resto do "Cuidado", os rótulos e os cabeçalhos dos quadros, os nomes dentro do desenho e "Levar para a véspera". Só no caderno da Revisão; o resto do site não muda.

**Referência antes de desenhar (com foto e endereço, na pasta `referencias/`):** pelo menos seis, reais: três livros de escola ou apostilas (como o parágrafo que explica convive com a fórmula) e três cadernos de aluno ou de professor de verdade, fotografados. Pontos de partida já achados:
- letra clássica de livro didático: Century Schoolbook e Bembo, https://creativebloq.com/design/fonts-typography/the-best-fonts-for-books ;
- letra ao lado de fórmula: https://type.today/en/journal/mathfonts e https://chalkdustmagazine.com/blog/is-there-a-perfect-maths-font/ ;
- o que dá cara de IA: https://www.925studios.co/blog/ai-slop-design-tells ;
- caderno impresso de Matemática: a série "Big Fat Notebook" (Workman), https://www.hachettebookgroup.com/titles/workman-publishing/everything-you-need-to-ace-math-in-one-big-fat-notebook/9780761160960 (veja as páginas de dentro);
- 21st, Handwritten Response: https://21st.dev/@crafterui/components/handwritten-response .

**Três caminhos, cada um com a melhor letra que você achar para ele** (licença livre, arquivo no próprio site, com ã, ç, é, ², ³, −, ×, ·, √, ≈, ≤):
1. **Livro de escola:** serifa de livro didático, da família da Century Schoolbook.
2. **Letra de caderno:** letra de forma à mão, firme e fácil de ler em 17 px. Tem de ser outra mão, diferente da Caveat da conta, para a conta continuar sendo a estrela.
3. **Letra de professor:** sem serifa, mas desenhada para ensinar a ler, com a, g, l e 1 inconfundíveis. Nada de grotesk de aplicativo.
Teste pelo menos quatro letras por caminho na página real antes de escolher; guarde a prancha dos testes.

**Cor:** a mesma tinta do texto principal. O texto pequeno fica menos importante pelo tamanho, nunca por ser cinza. Vale no claro e no escuro.

**Tamanho:** cada letra tem altura própria; acerte para o texto parecer do tamanho de hoje (a letra "x" com a mesma altura), sem aumentar a página.

**Prova de sim ou não**
1. Recorte só os textos pequenos, sem título nem conta, e mostre a um agente que não viu nada: "isto saiu de um livro, de um caderno ou de um site feito por IA?". "Site feito por IA" ou "de um aplicativo" é NÃO.
2. `borrao.cjs`: a regra e a resposta continuam sendo o que sobra.
3. Nenhum texto do caderno em cinza (meça a cor na tela, não no código).
4. Em 1366 × 657 e 1280 × 720 dá para ler sem esforço, e nada passa da folha.

**Entrega:** uma proposta com as três opções lado a lado (`opcoes`), nas mesmas páginas (Logaritmo, Mover o gráfico, Regra de três), em 1440, janela de notebook e escuro, mais uma foto de perto do texto pequeno: é nela que ele vai decidir. Diga na frase qual você escolheria e por quê. Nome: `rev-letra-explicacao`.

### B. O camaleão explica (Designer — animações da Revisão)
**O dono, em `rev-desenho-caixa-2` (Aprovo):** "Eu quero que o camaleao explique"

A cena aprovada vai ao ar como está (a coordenação cuida). Em cima dela, a proposta nova `rev-camaleao-explica`: quem ensina é ele.
- **Leitura:** hoje a frase aparece escrita ao lado e o camaleão só pega as bolas. Agora a frase é a fala dele: sai dele, ele olha para o aluno quando fala e aponta para o número de que está falando (com a mão, o rabo ou a língua), na hora em que esse número muda na conta.
- **A fala ensina a conta**, não narra o desenho: "Tirei uma azul: sobram 2 azuis em 4", e não "olha eu pegando a bola". Uma ideia por fala, curta, no máximo duas linhas, e a conta continua sendo a maior letra.
- **É o mascote oficial** (seção 4 deste arquivo e `docs/mascote/` do ramo `claude/compassionate-galileo-r6foxn`): mesmas cores e proporções. As peças prontas da cena estão no ramo `revisao-motor-imagem` (`camaleao.mjs`, `bote.mjs`, `G20-2.mjs`).
- **Ele tem rosto:** olhos que se movem cada um para um lado (como o bicho de verdade), pálpebra, boca que fala. Entre uma fala e outra ele continua vivo (dono, 31/12/2026: "Quero ele mais animado.").
- **Referência antes:** três personagens que explicam em desenho 2D (como o balão nasce da boca, para onde o personagem olha, quanto tempo a fala fica) e dois vídeos de camaleão de verdade (olho, mão, língua).
- **Sem som**, sem pausa, com "Assistir de novo"; "reduzir movimento" mostra a figura final com a última fala.
- **Prova de sim ou não:** quem vê só o vídeo, sem o texto da página, diz de onde saiu cada número da conta e responde "quem explicou?" com "o camaleão".
- Só nesta cena por enquanto. Se tiver Aprovo, a coordenação pergunta ao dono se ele explica também as outras.

## Rodada 6 (30/12/2026, 21h43): o camaleão é o professor das cenas (Designer — animações da Revisão)
**O dono, em `rev-desenho-carros-2` (Peço mudanças):** "Eu quero que o camaleao explique m. Voce precisa estudar forma de colocar no mapa explicando de forma natural e original do app."
**E em `rev-desenho-caixa-2` (Aprovo), 16 minutos antes:** "Eu quero que o camaleao explique"

**E em `rev-desenho-media-2` (Aprovo), 21h59:** "O camaleao precisa explicar tudo anpartir de agora". Vale para toda animação que ensina; a média aprovada vai ao ar e ganha o camaleão junto com as outras.

**Leitura da coordenação.** Pediu a mesma coisa em duas cenas: não é um enfeite numa delas, é o jeito de o Aprendice ensinar. "No mapa" é dentro do desenho (a estrada, a régua, o gráfico), e não ao lado, como um apresentador num canto. "Natural": ele faz o que um camaleão faz. "Original do app": ninguém mais explica assim, e quem vê reconhece o Aprendice. Isto substitui a parte B da Rodada 5 e vale para a regra "objeto só entra quando o problema fala dele": o camaleão não é objeto, é quem ensina.

**Antes de desenhar, estude** `docs/mascote/README.md` e `docs/mascote/direcao-de-movimento.md` (ramo `claude/compassionate-galileo-r6foxn`): é a ficha do personagem, com o que o dono já decidiu. Dali valem: no chão, sem lápis nem objeto; só gestos do animal; olho antes da cabeça, cabeça antes do corpo; pequeno (ele reclamou do tamanho: 140 px ou menos ao lado de conteúdo); nunca cobre conteúdo. Depois, três referências de personagem que ensina **dentro** do diagrama, com o que cada uma ensina a você, e dois vídeos do animal andando num galho.

**O jeito dele de explicar (ponto de partida; melhore com o estudo).** Quatro gestos que só um camaleão tem, cada um com um significado que não muda de uma cena para outra:
1. **Muda de cor para dizer de quem está falando.** Fala do carro azul, a pele fica azul; do laranja, laranja; do total, volta ao verde dele. O aluno liga a fala ao desenho sem precisar de seta. É o gesto mais original que ele tem.
2. **Anda pelo desenho, com os pés nele.** Na régua dos 300 km, na linha do eixo, na borda da mesa: ele vai até a parte de que fala e agarra ali. Não flutua nem aparece do nada.
3. **Leva o número com a língua.** O número que hoje viaja sozinho do desenho para a conta vai grudado na ponta da língua. Vale a regra: nada se mexe sozinho.
4. **Um olho no aluno, outro no número.** Os olhos dele giram separados: é natural dele, e diz ao aluno para onde olhar.
A fala é escrita à mão, sai dele (rabinho curto até a boca), uma ideia por vez, e ensina a conta. A boca diz cada palavra, e entre as falas ele continua vivo (dono, 31/12/2026).

**Nos carros:** ele está na régua embaixo da estrada. A cada hora, percorre um pedaço azul (60) ou laranja (90) e muda de cor junto; quando os carros se encontram, ele está no ponto do encontro; leva o 60, o 90 e o 300 para a equação. A conta e o "2 horas" continuam sendo as maiores letras, e o carro continua sendo do problema: o camaleão não toma o lugar dele. **Na caixa:** os mesmos quatro gestos; ele já tira as bolas com a língua.

**Prova de sim ou não**
1. Quem vê só o vídeo diz de onde saiu cada número, e responde "quem explicou?" com "o camaleão".
2. Tampe a fala: pela cor e pelo lugar dele, dá para saber de que carro ele está falando?
3. Tire o camaleão: a explicação perde alguma coisa? Se não perde, ele está enfeitando.
4. Borrão: a resposta e a conta ainda ganham dele.
5. Ele nunca cobre número, carro nem conta, e nada passa por cima da fala.
6. Troque a cabeça dele pela de outro bicho: a cena ainda funcionaria igual? Se sim, falta originalidade.

**Entrega:** primeiro os carros, com uma versão decidida, e a caixa com o mesmo jeito, na mesma aba (`rev-camaleao-carros` e `rev-camaleao-caixa`). Título e no máximo 2 frases. Teto: 30 créditos. Se tiver Aprovo, vira o molde de todas as cenas.

## Rodada 7 (31/12/2026): o camaleão melhor em tudo
O dono, sobre o camaleão explicando os carros: "Peço mudanças", "voce pode melhorar.", "tudo". O pedido completo, com o roteiro, as medidas e as provas, está em `RODADA-7-CAMALEAO.md`. Começa pelos carros; caixa, média e as outras cenas esperam o Aprovo.
