# Movimento expressivo do mascote: princípios, tempos, estados, técnica de recorte e comportamento real de camaleão

Notas de pesquisa (consulta em 24/12/2026). Cada afirmação tem a fonte ao lado. Marcação usada em todos os itens:

- **[estudo]** = medição ou experimento publicado.
- **[primária]** = documentação oficial, código-fonte ou texto do próprio autor da técnica.
- **[prática]** = convenção de ofício, tutorial ou opinião de profissional (não é medição).
- **[trecho]** = só consegui ler o trecho devolvido pela busca; a página não abriu (403/404/503 ou verificação de navegador). Tratar como não conferido.

Conversões usadas: 24 quadros por segundo = 41,7 ms por quadro; 30 qps = 33,3 ms por quadro. Toda conversão de quadros para milissegundos está em "Inferences", nunca em "Cited Findings".

Avisos de público e aparelho: as fontes do Duolingo descrevem aplicativo de celular (Android, iOS e Web); os tokens do Material são de Android; Carbon é web de escritório (computador); os estudos de piscar e de aceno de cabeça foram feitos com adultos. Nenhuma fonte usada aqui é sobre crianças pequenas.

---

## 1. Princípios de animação que importam para um mascote pequeno na tela: o que significam na prática e quais números os profissionais usam

### Takeaway
Os princípios são consenso de ofício e quase não vêm com números; os poucos números confiáveis são: a escala de "quantos intermediários" de Thomas e Johnston (que liga duração ao significado de um movimento de cabeça), um exemplo de aula com antecipação / ultrapassagem / assentamento em 24 qps, os parâmetros de mola do Material e da Apple, e dois artigos que transformam antecipação, continuação e amassar-esticar em um filtro ou curva de um parâmetro só. Porcentagens de amassar-esticar e atrasos em quadros entre partes do corpo não apareceram em fonte confiável.

### Cited Findings

**Tempo e significado (timing)**
- **[prática, fonte clássica citada por terceiros]** Thomas e Johnston (*The Illusion of Life*, p. 64) mostram que os mesmos dois desenhos extremos de uma cabeça mudam de significado conforme o número de intermediários: nenhum = "hit by a tremendous force"; 1 = atingido por tijolo ou frigideira; 2 = "nervous tic, a muscle spasm"; 3 = desviando do tijolo; 4 = ordem seca ("Get going!"); 5 = "more friendly, 'Over here' 'Come on-- hurry'"; 6 = vê algo que deseja; 7 = "tries to get a better look at something"; 8 = procura algo na prateleira; 9 = "appraises, considering thoughtfully"; 10 = "stretches a sore muscle". — [blog de estudantes que reproduz a página do livro](https://principlesofanimationuwe2010.blogspot.com/2010/11/timing-initial-research.html); os itens 0 a 4 também aparecem em [Full Frontal, "Animation fundamentals: timing and spacing"](https://fullfrontal.moe/animation-fundamentals-timing-and-spacing/)
- **[prática]** Animação tradicional é filmada a 24 qps; "em uns" = 1 desenho por quadro, "em dois" = 12 desenhos novos por segundo, "em três" = 8; uns e dois são "full animation", abaixo disso é "limited animation". O mesmo artigo mostra que espaçamento largo entre desenhos lê como movimento súbito e enérgico, e espaçamento apertado como nuance e realismo, mesmo com a mesma cadência. — [Full Frontal](https://fullfrontal.moe/animation-fundamentals-timing-and-spacing/)
- **[prática]** Em jogos, velocidade comunica peso: "posing a character with arm recoiled then outstretched gives a faster punch over 2 frames than it does over 5"; segurar a pose depois do golpe deixa o jogador ver o resultado. — [Jonathan Cooper, trecho de *Game Anim* em Game Developer, 13/05/2019](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)

**Antecipação, ultrapassagem (overshoot) e assentamento (settle)**
- **[trecho, prática]** Exemplo de aula em 24 qps para uma ação simples: partindo do quadro 1, antecipação no quadro 7, ultrapassagem no 11, assentamento no 19. É um exemplo, não regra. — [Lynda / LinkedIn Learning, "21 Foundations of Animation: Overshoot & settle"](https://origin-www.lynda.com/3D-Animation-tutorials/Overshoot-settle/2811343/2923305-4.html)
- **[prática]** Antecipação prepara o espectador para a ação; em jogos é curta nos movimentos do jogador (resposta) e mais longa nos ataques de inimigos ("telegraphing"), justamente para dar tempo de reagir. Sem números. — [Cooper, *Game Anim*](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- **[trecho, prática]** Antecipação pode ser sutil: um pequeno piscar antes de virar a cabeça já conta como antecipação. — [Animation Mentor, página sobre antecipação](https://www.animationmentor.com/?p=39141)
- **[primária, artigo revisado]** Antecipação = "the object pulls back a bit before going forward"; ultrapassagem com oscilação = o objeto passa do ponto B e volta, "often referred to as follow through". O modelo de curva de tempo proposto tem três parâmetros (antecipação, ponto médio, número de quiques) e sugere fixar a constante de decaimento em 1/4, "which gives a snappy 22% loss per bounce". — [Arnie Cachelin (Apple), "Kinematic Timing Curves: Cartoon Physics with Ease", JCGT 11(3), 2022](https://jcgt.org/published/0011/03/02/paper.pdf)
- **[primária, artigo SIGGRAPH]** O "Cartoon Animation Filter" soma ao movimento original uma versão suavizada e invertida da sua segunda derivada (aceleração); a antecipação e a continuação aparecem sozinhas, vindas dos lóbulos negativos do filtro (o mesmo "anel" que um filtro de nitidez produz em imagem). O usuário só escolhe a força A; a largura do filtro é ajustada automaticamente a partir de uma janela de 32 quadros. Nos exemplos de captura de movimento os autores usaram A = 3 em todos. O filtro roda em tempo real e a força pode variar para refletir a energia do personagem. — [Wang, Drucker, Agrawala, Cohen, "The Cartoon Animation Filter", SIGGRAPH 2006 (PDF)](https://grail.cs.washington.edu/wp-content/uploads/2015/08/wang-2006-tca.pdf)

**Amassar e esticar (squash and stretch)**
- **[prática]** Significa exagerar o movimento deformando o personagem mantendo o volume aproximadamente constante; muitos motores de jogo evitam escala de ossos e fingem o efeito alongando membros nas poses rápidas. Sem números. — [Cooper, *Game Anim*](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- **[primária]** No Cartoon Animation Filter, amassar e esticar saem do mesmo filtro aplicado com pequenos deslocamentos de tempo diferentes para cada vértice do contorno: os pontos da frente "antecipam" a aceleração e os de trás atrasam. — [Wang et al. 2006](https://grail.cs.washington.edu/wp-content/uploads/2015/08/wang-2006-tca.pdf)

**Continuação e ação sobreposta (follow-through / overlapping)**
- **[prática, material de ensino]** "In the movement of a complex object different parts of the object move at different times and different rates"; "Heavier parts lag farther and stop slower"; sobrepor = "to start a second action before the first action has completely finished", o que evita "dead time between actions". — [SIGGRAPH Education, HyperGraph, "Follow Through and Overlapping Action"](https://education.siggraph.org/static/HyperGraph/animation/character_animation/principles/follow_through.htm)
- **[prática]** Em jogos, a continuação é o que vende peso; o motor deve deixar marcar o quadro em que o controle volta ao jogador, para a continuação terminar sem ser cortada. — [Cooper, *Game Anim*](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- **[trecho, primária de ferramenta]** A ajuda do Figma sobre deslocar animações diz que não há um valor único correto de deslocamento: depende da duração de cada animação e do número de partes. — [Figma Help](https://help.figma.com/hc/en-us/articles/41239278373271)

**Aceleração e desaceleração (slow in / slow out), arcos, ação secundária, exagero, apelo**
- **[prática]** Slow in/out descreve aceleração e desaceleração; objetos pesados pedem mais, mas a resposta imediata é prioridade em jogo, então o peso costuma ir para a continuação. Arcos: quase todo movimento natural segue arco. Ação secundária: movimentos de apoio (expressão facial, cansaço) em camada sobre a ação principal, possíveis graças a animação aditiva e parcial. Exagero: tornar "hyper-real" (segurar mais o ápice de um salto), mantendo coerência no projeto inteiro. Apelo: silhueta clara e pose simples e legível. — [Cooper, *Game Anim*](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- **[primária]** Qualquer curva de tempo padrão de interface já embute o slow in/out; as curvas "Anticipate", "Overshoot" e "AnticipateOvershoot" do Android têm um parâmetro de tensão, e o Qt traz 30 curvas prontas. — [Cachelin, JCGT 2022](https://jcgt.org/published/0011/03/02/paper.pdf)

### Inferences
- **Escala de Thomas e Johnston em milissegundos** (supondo desenho em uns a 24 qps; N intermediários = N+1 intervalos de 41,7 ms; se o livro contava em dois, dobrar): 0 = 42 ms; 1 = 83; 2 = 125; 3 = 167; 4 = 208; 5 = 250; 6 = 292; 7 = 333; 8 = 375; 9 = 417; 10 = 458 ms. Leitura prática para a cabeça do mascote: abaixo de cerca de 170 ms o giro lê como susto, tique ou pancada; cerca de 210 ms é ordem seca; cerca de 250 ms já é convite amigável; 290 a 330 ms é interesse/curiosidade; 380 a 460 ms é ponderação ou espreguiçar.
- **Exemplo da aula em milissegundos**: antecipação 6 quadros = 250 ms; ação principal 4 quadros = 167 ms; assentamento 8 quadros = 333 ms; total 750 ms. Proporção aproximada 1/3 preparo, 2/9 ação, 4/9 assentamento: a ação em si é a parte mais curta e o assentamento a mais longa.
- **Para gestos gerados por programa**, as duas fontes acadêmicas dão caminhos diretos: (a) escrever cada gesto como uma curva simples de A para B e passar pelo filtro de Wang et al. com uma força única por "nível de energia" (calmo, animado, comemoração), o que dá antecipação e continuação coerentes em todas as partes sem ajustar gesto por gesto; (b) usar uma curva de tempo com três números (antecipação, ponto médio, quiques) como a de Cachelin. As duas rodam em tempo real.
- **Amassar-esticar no recorte**: aplicar o mesmo sinal com um pequeno atraso por parte (a cabeça antes, a ponta da cauda por último) é a versão de recorte do "deslocamento de tempo por vértice" de Wang et al.; não exige deformar a textura das escamas, o que protege o realismo exigido pelo dono.
- Exagero precisa de um teto por causa do personagem "adulto, inteligente": o trecho do Duolingo sobre a Lily (pergunta 4) mostra que exagerar a expressão quebra a personalidade definida.

### Gaps
- Não encontrei fonte confiável com **porcentagem de ultrapassagem** recomendada para personagem; só exemplos de interface em páginas sem autoridade (por isso não foram usados).
- Não encontrei fonte confiável com **porcentagem de amassar-esticar** (os livros clássicos falam em manter volume, sem número).
- Não encontrei número confiável de **atraso em quadros entre a parte que lidera e a que segue** (cabeça, braço, cauda); as fontes tratam como ajuste de olho.
- Não consegui ler o texto de *The Animator's Survival Kit* nem de *Timing for Animation* (só sumário); a regra de "quantos quadros uma pose precisa ficar parada para ser lida" ficou sem fonte.
- A página da IBM sobre princípios clássicos aplicados a interface (https://www.ibm.com/design/language/animation/classic-principles) veio truncada e não pôde ser lida.

---

## 2. Tempos de interface versus tempos de personagem (durações, curvas, molas com rigidez e amortecimento) e até onde um gesto pode ser rápido sem deixar de ser lido

### Takeaway
As diretrizes de interface convergem em 100 a 500 ms para movimento funcional e reservam o movimento "expressivo" (mais longo, com ultrapassagem) para momentos raros e importantes; nenhuma delas dá tempos específicos para personagem. Molas são o padrão atual porque continuam a velocidade em curso, o que permite interromper um gesto sem tranco; os valores oficiais de amortecimento vão de 1,0 (sem ultrapassagem) a 0,6 (ultrapassagem visível).

### Cited Findings

**Durações de interface**
- **[prática com base em pesquisa de usabilidade]** "the duration of most animations should be in the range of 100–500 ms"; cerca de 100 ms "feels immediate"; mudanças grandes de tela 200 a 300 ms; 400 ms é "a very slow animation, to be used only for big movements across large screens"; "At 500ms, animations start to feel like a real drag for users". Entrar leva um pouco mais que sair (exemplo: 300 ms para aparecer, 200 a 250 ms para sumir). "the more frequent the animation, the more subtle and shorter you'll want it to be." Movimento linear parece artificial; padrão de entrada é ease-out. — [Page Laubheimer, Nielsen Norman Group, 09/02/2020](https://www.nngroup.com/articles/animation-duration/)
- **[primária]** Material (Android): 16 tokens de duração — curtos 50, 100, 150, 200 ms; médios 250, 300, 350, 400; longos 450, 500, 550, 600; extra longos 700, 800, 900, 1000 ms; a duração cresce com a área ou a distância percorrida. Curvas: padrão cubic-bezier(0.2, 0, 0, 1); padrão desacelerar (0, 0, 0, 1); padrão acelerar (0.3, 0, 1, 1); enfatizada desacelerar (0.05, 0.7, 0.1, 1); enfatizada acelerar (0.3, 0, 0.8, 0.15). — [Material Components for Android, docs/theming/Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- **[primária]** Carbon (IBM, web): 70 ms (botões), 110 ms (fades), 150 ms (pequenas expansões, deslocamento curto), 240 ms (expansões, toasts), 400 ms (expansões grandes, avisos importantes), 700 ms (escurecer o fundo). Curvas "produtivas" e "expressivas": padrão (0.2, 0, 0.38, 0.9) e (0.4, 0.14, 0.3, 1); entrada (0, 0, 0.38, 0.9) e (0, 0, 0.3, 1); saída (0.2, 0, 1, 0.9) e (0.4, 0.14, 1, 1). Movimento produtivo é para quando o usuário precisa se concentrar na tarefa; expressivo é para "occasional, significant moments" e deve ser reservado para não atrapalhar o fluxo. — [Carbon Design System, Motion](https://carbondesignsystem.com/elements/motion/overview/)

**Molas (rigidez e amortecimento)**
- **[primária]** Material, esquema padrão (razão de amortecimento / rigidez): espacial rápida 0,9 / 1400 (componentes pequenos); espacial padrão 0,9 / 700 (painéis que cobrem parte da tela); espacial lenta 0,9 / 300 (tela inteira); efeitos (cor e opacidade, que não devem ultrapassar) 1 / 3800, 1 / 1600, 1 / 800. Escolhe-se a velocidade pelo tamanho ou distância da animação. — [Material Components for Android, Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- **[primária, código]** Material 3 Expressive (Compose), esquema expressivo: espacial rápida 0,6 / 800; espacial padrão 0,8 / 380; espacial lenta 0,8 / 200; efeitos continuam em 1,0 (3800, 1600, 800). — [androidx, ExpressiveMotionTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt)
- **[primária]** Apple: "Springs are the only type of animation that maintains continuity both for static cases and cases with an initial velocity"; dois parâmetros, duração percebida e "bounce" (de -1,0 a 1,0). "A bounce of 0 feels like a smooth, gradual change"; cerca de 0,15 "doesn't feel very bouncy yet"; com 0,3 "you do start to feel some noticeable bounciness"; "you should be cautious about using values higher than around 0.4, since they may feel too exaggerated for a UI element". Ordem de ajuste: primeiro a duração, depois o bounce. Bounce faz sentido quando se quer algo "a little more playful" ou mais físico; na dúvida, bounce 0. Conversão: massa 1, rigidez = (2π ÷ duração)². — [Apple, WWDC23, "Animate with springs"](https://developer.apple.com/videos/play/wwdc2023/10158/)
- **[primária]** Molas e osciladores obrigam o desenvolvedor a controlar a duração do quique por tentativa e erro, porque a duração de assentamento depende de todos os parâmetros físicos; por isso o autor propõe uma curva fechada com duração fixa. — [Cachelin, JCGT 2022](https://jcgt.org/published/0011/03/02/paper.pdf)

**Rápido demais para ser lido**
- **[prática, fonte clássica]** Com dois intermediários ou menos, um giro de cabeça lê como pancada ou tique, não como gesto intencional; a partir de quatro lê como ordem, e de cinco como convite amigável. — [Thomas e Johnston, via blog](https://principlesofanimationuwe2010.blogspot.com/2010/11/timing-initial-research.html)
- **[estudo]** Em 43 adultos, piscadas de 7 e 9 quadros (vídeo a 30 qps) foram avaliadas como igualmente naturais e as de 11 e 13 quadros como menos naturais; para o personagem de desenho a duração preferida foi 7 quadros, para o fotorrealista 9. — [Trutoiu, Carter, Matthews, Hodgins, "Modeling and Animating Eye Blinks", ACM TAP 2011 (PDF Disney Research)](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf)

### Inferences
- **Ultrapassagem teórica para cada amortecimento oficial** (fórmula padrão de resposta ao degrau de sistema de segunda ordem, exp(−πζ/√(1−ζ²)); cálculo meu): ζ = 0,9 dá 0,15% (imperceptível); ζ = 0,8 dá 1,5%; ζ = 0,6 dá 9,5%. Ou seja, o teto "expressivo" do Material equivale a passar cerca de 10% do alvo.
- **Tempo até o primeiro pico** (supondo massa 1, como no Compose; cálculo meu): 0,6 / 800 = 0,14 s; 0,8 / 380 = 0,27 s; 0,8 / 200 = 0,37 s; 0,9 / 1400 = 0,19 s; 0,9 / 700 = 0,27 s; 0,9 / 300 = 0,42 s. Esses valores caem na mesma faixa da escala de Thomas e Johnston para gesto intencional (210 a 460 ms), o que permite usar as molas oficiais como ponto de partida para cabeça, braço e corpo.
- Pela regra do Carbon e do NN/g, o mascote é movimento "expressivo": cabe em momentos raros e significativos (acerto, fim de sessão, boas-vindas) e não deve competir com a tarefa. O que acontece o tempo todo (respirar, piscar) precisa ser curto e sutil ("the more frequent... the more subtle and shorter").
- O teto de 500 ms do NN/g vale para animação que **bloqueia** a tarefa (transição de tela). Um gesto de mascote ao lado do conteúdo não bloqueia; portanto pode durar mais (aceno de cabeça real dura 0,8 a 1,7 s, pergunta 6), desde que possa ser interrompido.
- Usar molas (e não curvas de duração fixa) nas partes do recorte resolve a interrupção: se o aluno clica no meio de um gesto, o novo alvo parte da posição e velocidade atuais, sem tranco (argumento da Apple).
- Piscada: 7 a 9 quadros a 30 qps = 233 a 300 ms; acima de 367 ms começa a parecer artificial ou sonolenta.

### Gaps
- Nenhuma diretriz consultada (Material, Carbon, NN/g, Apple) traz **tempos específicos para personagem ou ilustração**; todas tratam de componentes de interface. A página de movimento das Human Interface Guidelines da Apple não foi lida (li a palestra oficial sobre molas).
- Não encontrei estudo que meça o **limite de velocidade em que um gesto de mascote deixa de ser compreendido**; o que existe é a escala de ofício de Thomas e Johnston e o estudo de piscadas.
- A fórmula de amortecimento da Apple apareceu de forma duvidosa na transcrição; registrei só a de rigidez.

---

## 3. Comportamentos de "vida" em repouso (idle): respiração, troca de peso, piscar, dardos de olho, micro-movimentos de cabeça e intervalos aleatórios

### Takeaway
A receita comum em produtos reais é: uma base contínua feita de senoides lentas com períodos que não se encaixam (respiração e balanço de cabeça), piscadas disparadas em intervalo aleatório com fechamento rápido e abertura mais lenta (cerca de 0,3 s no total), e comportamentos raros sorteados com intervalo mínimo e máximo. Piscar simétrico e linear é percebido como menos natural.

### Cited Findings

**Respiração e balanço**
- **[primária, código]** O exemplo oficial do Live2D monta a "respiração" como soma de senoides: valor = deslocamento + pico × sen(2π × tempo ÷ ciclo), somado ao parâmetro com um peso. Valores do exemplo (deslocamento, pico, ciclo em segundos, peso): ângulo X da cabeça 0; 15; 6,5345; 0,5 — ângulo Y 0; 8; 3,5345; 0,5 — ângulo Z 0; 10; 5,5345; 0,5 — ângulo X do corpo 0; 4; 15,5345; 0,5 — parâmetro de respiração 0,5; 0,5; 3,2345; 1. — [CubismWebSamples, lappmodel.ts](https://raw.githubusercontent.com/Live2D/CubismWebSamples/develop/Samples/TypeScript/Demo/src/lappmodel.ts) e [CubismWebFramework, cubismbreath.ts](https://raw.githubusercontent.com/Live2D/CubismWebFramework/develop/src/effect/cubismbreath.ts)
- **[primária]** Faixas padrão desses parâmetros: ângulos da cabeça de −30 a 30; rotação do corpo de −10 a 10; respiração de 0 a 1. — [Live2D, Standard Parameter List](https://docs.live2d.com/en/cubism-editor-manual/standard-parameter-list/)
- **[trecho, primária de ferramenta]** No Adobe Character Animator o comportamento "Breathe" escala uma alça entre "Min Scale" e "Max Scale" a uma taxa de "Breaths per Minute"; "Auto Blink" tem "Blinks per Minute", "Randomness" (0% = intervalos regulares) e "Blink Duration" em milissegundos. Valores padrão não obtidos. — [Adobe, Behaviors: body (auto-animating)](https://helpx.adobe.com/adobe-character-animator/using/behaviors/body--auto-animating-.html)

**Piscar**
- **[primária, código]** Live2D: fechar 0,1 s, fechado 0,05 s, abrir 0,15 s; a próxima piscada é sorteada em tempo_atual + aleatório × (2 × 4,0 − 1,0), isto é, entre 0 e 7 s depois. — [CubismWebFramework, cubismeyeblink.ts](https://raw.githubusercontent.com/Live2D/CubismWebFramework/develop/src/effect/cubismeyeblink.ts)
- **[estudo]** Em vídeo de alta velocidade (300 qps) de três atores, a piscada humana é fortemente assimétrica: "The down phase, when the lid closes, is short in duration and achieves a high velocity with fast accelerations. The up phase lasts longer and decelerates more slowly." As taxas médias variaram muito entre pessoas: 8,2, 27,0 e 6,6 piscadas por minuto. No teste de percepção, o perfil tirado de dados humanos foi o mais natural, seguido de ease-in/out assimétrico, ease-in/out simétrico, linear assimétrico e, por último, linear simétrico. Os livros de animação recomendam piscada simétrica, o que contraria o dado humano. — [Trutoiu et al. 2011](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf)
- **[estudo, citado no mesmo artigo]** Frequência e duração da piscada comunicam estado: fechamento e reabertura mais longos estão associados a sonolência; a taxa sobe em tarefas difíceis como cálculo mental. — [Trutoiu et al. 2011](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf)
- **[prática]** Receita de animador (em quadros): piscada normal = fechar 2, fechado 1, abrir 3; rápida = fechar 2, abrir 3 (ansiedade, raiva); longa = fechar 3, fechado 2, abrir 4 (giros longos de cabeça e mudança de pensamento). Quando piscar: em giro rápido de cabeça ("would almost always get us to blink"), em mudança de pensamento, e depois de um olhar fixo longo para "keep things alive". — [Bloop Animation, "4 Blinks Every Animator Should Know", 30/06/2013](https://www.bloopanimation.com/blinking-animation/)
- **[trecho, prática]** Animation Mentor (Natasha Krinsky): 3 a 5 quadros para descer, pausa breve, 2 a 4 para abrir; a pálpebra de cima faz a maior parte do movimento. — [Animation Mentor, tutorial de piscadas](https://www.animationmentor.com/blog/tutorial-animate-blinks-eye-movement/)
- **[trecho, primária]** O SmartBody (USC) pisca automaticamente em intervalo entre 4 e 8 segundos, com mínimo e máximo ajustáveis. — [SmartBody, Configuring Blinking](https://smartbody.ict.usc.edu/HTML/documentation/SB/Configuring-Blinking_9306335.html)
- **[trecho, prática de baixa autoridade]** Guia de personagem falante: piscar a cada 4 a 7 s em repouso e a cada 2 a 4 s em conversa; fechar em cerca de 80 ms, manter 50 a 100 ms, abrir em cerca de 150 ms; piscada dupla ocasional com 200 a 400 ms de intervalo. — [Abratabia, facial animation](https://www.abratabia.com/ai-talking-characters/facial-animation.php)

**Dardos de olho (sacadas)**
- **[prática]** Dardo de olho de animador: em geral 3 quadros (posição inicial, um quadro de transição, posição final); mudar o ponto de interesse: 3 a 4 quadros. Padrões: esquerda-direita (conversa), cima-baixo (medir alguém), triângulo (entrar em um lugar novo). — [Bloop Animation](https://www.bloopanimation.com/blinking-animation/)
- **[trecho, estudo]** Em humanos, o tempo de reação sacádico fica entre 180 e 220 ms em média e o intervalo mínimo entre sacadas vai de 50 a 100 ms. — [Lee, Badler, Badler, "Eyes Alive", SIGGRAPH 2002](https://www.cis.upenn.edu/~badler/papers/EyesAlive.pdf)
- **[trecho, primária]** Os padrões de sacada do SmartBody vêm do "Eyes Alive" e separam três modos (escutando, falando, pensando), com chance de olhar mútuo de 75%, 41% e 20% e limite de magnitude de 10, 12 e 12 graus. Unidades dos intervalos não confirmadas. — [SmartBody, Configuring Eye Saccades](https://smartbody.ict.usc.edu/HTML/documentation/SB/Configuring-Eye-Saccades_20709915.html)
- **[trecho, prática de baixa autoridade]** Micro-sacadas procedurais: novo desvio a cada 200 a 600 ms dentro de ±2 graus, chegando em cerca de 50 ms e segurando. — [Abratabia](https://www.abratabia.com/ai-talking-characters/facial-animation.php)

**Não parecer laço**
- **[prática]** Um padrão fixo ("2 swish, 1 yawn, repeat") é percebido rápido pelo olho. Receita: contar laços e sortear o comportamento raro a cada 2 a 5 laços; sortear também o intervalo entre comportamentos (2 a 4 s no exemplo, em vez de 3 s fixos); reagendar com um temporizador novo a cada vez; usar sorteio com pesos (por exemplo, espreguiçar mais provável logo depois de bocejar). — [dev.to, "Programming natural idle character animations"](https://dev.to/arkfuldodger/programming-natural-idle-character-animations-4l0g)
- **[primária]** Lily (Duolingo): 8 animações de cabeça e 8 de corpo combinam em "over 64 variations of neutral movements"; gestos sorteados evitam laços repetitivos; "subtle head bobs" evitam o ar robótico. — [Rive Blog, "Duolingo's AI-powered video call brings Lily to life"](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- **[primária]** Personagens do Duolingo em repouso: acenos de cabeça, piscadas e movimento de sobrancelha. — [Duolingo Blog, 10/11/2022](https://blog.duolingo.com/world-character-visemes)
- **[primária]** No Rive, "Randomize Exit" escolhe entre transições de saída por peso (pesos 3 e 1 = 75% e 25%). — [Rive Docs, Transitions](https://rive.app/docs/editor/state-machine/transitions.md)
- **[primária]** No Live2D, quando nenhum movimento está tocando, o exemplo sorteia um movimento do grupo "Idle" com a prioridade mais baixa. — [CubismWebSamples, lappmodel.ts](https://raw.githubusercontent.com/Live2D/CubismWebSamples/develop/Samples/TypeScript/Demo/src/lappmodel.ts)

### Inferences
- **Períodos que não se encaixam**: os ciclos do exemplo Live2D (3,2345; 3,5345; 5,5345; 6,5345; 15,5345 s) não têm múltiplo comum curto, então a soma nunca repete de forma visível. É a maneira mais barata de tirar a cara de laço de um vídeo de 5 s: somar ao vídeo duas ou três senoides lentas de cabeça e corpo com períodos "quebrados".
- **Amplitudes do exemplo** (pico × peso): cabeça X ±7,5, Y ±4, Z ±5 em escala de ±30 (13% a 25% do curso); corpo ±2 em escala de ±10 (20%). O parâmetro de respiração completa um ciclo a cada 3,23 s, cerca de 18,5 por minuto. Isso é calibrado para busto humano de anime; para um camaleão adulto e calmo, usar o mesmo desenho com amplitudes menores e ciclos mais longos é hipótese minha, sem fonte.
- **Piscada em milissegundos**: Live2D soma 0,30 s; Disney aponta 233 a 300 ms como o mais natural; Bloop (supondo 24 qps) dá 250 ms na normal e 375 ms na longa. As três fontes convergem: 230 a 300 ms, fechando em cerca de 1/3 do tempo e abrindo em 1/2 ou mais. A piscada atual do mascote deve ser conferida contra isso (fechar mais rápido do que abrir, nunca linear simétrica).
- **Intervalo entre piscadas**: 0 a 7 s (Live2D), 4 a 8 s (SmartBody), 4 a 7 s em repouso e 2 a 4 s em conversa (guia), com pessoas reais variando de 6,6 a 27 por minuto. Faixa segura de partida: sorteio entre 2 e 8 s, mais frequente quando ele "fala".
- **Dardo de olho** de 3 quadros = 125 ms a 24 qps; mudar o ponto de interesse = 125 a 167 ms. O olho do camaleão em torre já existe no motor; estes tempos servem como partida para o giro curto da torre.
- **Três camadas de repouso**: (1) contínua (senoides + o vídeo), (2) periódica aleatória (piscar, dardo de olho), (3) rara sorteada com pesos e intervalo mínimo (espreguiçar, bocejar, olhar em volta, enrolar a cauda). É a mesma estrutura do Live2D (respiração + piscada + grupo Idle) e da Lily (8 × 8).

### Gaps
- Não encontrei fonte confiável sobre **troca de peso** (weight shift) com números para personagem em repouso.
- Não encontrei palestra ou artigo de jogos com números de **respiração de personagem em repouso**; o que há de concreto é o código do Live2D.
- Os valores padrão do Adobe Character Animator (respirações e piscadas por minuto) não puderam ser lidos (página devolveu 403).
- O PDF do "Eyes Alive" não abriu (redirecionamento); a fórmula de duração da sacada e as tabelas por modo ficaram sem conferência direta.
- Frequência de piscar e de respirar de **camaleão real** não foi buscada nesta rodada (olhos foram tema da rodada anterior).

---

## 4. Máquinas de estados de gestos e animação em camadas ou aditiva (Rive, Spine, Live2D, Lottie, motores de jogo)

### Takeaway
Todas as ferramentas chegam ao mesmo desenho: uma base em laço, camadas simultâneas por região do corpo (boca separada do corpo, cabeça separada do corpo), disparos únicos com prioridade, e transições com mistura curta (0,1 a 0,2 s nos exemplos; 1 s é o padrão conservador do Live2D). A regra de conflito é sempre "a última camada aplicada vence" naquela propriedade, e camada aditiva só funciona se houver uma base definindo a mesma propriedade.

### Cited Findings

**Rive**
- **[primária]** "A layer plays one state at a time. To play more than one animation at once, add more layers." Conflito: "When two layers animate the same property, the layer lower in the list wins." — [Rive Docs, Layers](https://rive.app/docs/editor/state-machine/layers)
- **[primária]** Toda camada começa com Entry, Any State e Exit. "Transitions out of the Any State can happen from whatever state the layer is in." Tipos de estado: único (uma linha do tempo), mistura 1D (mistura linhas do tempo por um número só) e aditivo (várias linhas do tempo sobrepostas, cada uma com quantidade de 0 a 100). — [Rive Docs, States](https://rive.app/docs/editor/state-machine/states.md)
- **[primária]** Transições: duração padrão zero (o exemplo da página usa 0,2 s); "Exit Time" em tempo ou porcentagem (100% = espera a linha do tempo terminar); interpolação linear por padrão, com cúbica disponível; "Pause Source When Exiting" congela o estado de origem durante a transição; "Allow exit during transition" controla se a máquina pode sair de uma transição antes de terminar (é o mecanismo de interrupção); "Randomize Exit" sorteia a saída por peso. — [Rive Docs, Transitions](https://rive.app/docs/editor/state-machine/transitions.md)

**Duolingo (casos reais em Rive; aplicativo de celular e web)**
- **[primária]** Cada personagem tem estados de pose geral e estados só de boca; "Mouth states run at the same time as the body states" e misturam pela mesma máquina. Mais de 20 formas de boca ("a set of 20+ mouths"), cada personagem com a sua versão. Depois da resposta, o personagem vai para um estado final que reage a certo ou errado; se o aluno termina antes da fala, o personagem para de falar a tempo. — [Duolingo Blog, "World character visemes", 10/11/2022](https://blog.duolingo.com/world-character-visemes)
- **[primária]** Lily: "The Rive State Machine drives Lily's mouth positions, facial expressions, camera movements, and all other animations"; cabeça e corpo em pranchetas aninhadas para se moverem de forma independente; transições geradas pela máquina, não animadas à mão para cada reação; arquivo final abaixo de 1 MB. Reações descritas: inclinar-se para a frente quando intrigada, franzir a testa pensando, semicerrar os olhos ou balançar a cabeça quando confusa, erguer a sobrancelha e assentir quando impressionada. Atraso de processamento vira atuação: "it looks like she's pondering what you said". A personalidade limita a expressão: abrir demais os olhos fazia o público perguntar por que ela parecia tão feliz. — [Rive Blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)

**Spine**
- **[primária]** "the track animations are applied in order, starting with the lowest track number"; a trilha de cima sobrepõe a de baixo no que ela anima, e o alfa da trilha de cima controla a mistura com as de baixo (exemplo: mancar proporcional ao dano). Misturas: padrão 0,1 no exemplo, andar-para-pular 0,2, andar-para-atirar 0; `setAnimation` troca na hora, `addAnimation` enfileira; para sair de uma trilha com mistura usa-se uma "empty animation" (o exemplo usa 1,5). Trilha limpa sem isso deixa o esqueleto na pose em que estava. (A página não declara a unidade dos valores.) — [Esoteric Software, Applying Animations](http://esotericsoftware.com/spine-applying-animations)
- **[trecho, fórum oficial]** Mistura aditiva (`MixBlend.add`) soma os valores à pose em vez de substituir; exige chaves em trilha inferior para cada propriedade somada, senão o valor cresce a cada quadro; padrão sugerido: uma animação de "reset" em trilha baixa e as aditivas acima. — [Fórum Spine, "Trouble animating with tracks and MixBlend.add"](https://ja.esotericsoftware.com/forum/d/17207-trouble-animating-with-tracks-and-mixblend_add)

**Live2D**
- **[primária, código]** Prioridades do exemplo: nenhuma 0, repouso 1, normal 2, forçada 3; a forçada pula a checagem de reserva; as outras passam por uma reserva que pode recusar a reprodução. — [CubismWebSamples, lappdefine.ts](https://raw.githubusercontent.com/Live2D/CubismWebSamples/develop/Samples/TypeScript/Demo/src/lappdefine.ts) e [lappmodel.ts](https://raw.githubusercontent.com/Live2D/CubismWebSamples/develop/Samples/TypeScript/Demo/src/lappmodel.ts)
- **[primária]** Entrada e saída com fade em segundos; "If none is specified, the default value of 1 second is set"; pode haver fade por parâmetro. Ao iniciar um movimento novo, os que estão tocando começam a sair pelo próprio tempo de saída. Para tocar movimentos ao mesmo tempo usam-se vários gerenciadores, evitando o mesmo parâmetro nos dois, porque "the parameters of the last updated motion will take effect". No laço, o modo V2 (padrão) interpola o fim com o começo; o V1 não. — [Live2D Cubism SDK Manual, Motion](https://docs.live2d.com/en/cubism-sdk-manual/motion/)
- **[primária, código]** Ordem do quadro no exemplo: carregar parâmetros salvos, aplicar o movimento (ou sortear um de repouso se nada toca), salvar, e só então rodar os atualizadores registrados na montagem do modelo (entre eles respiração e boca), que agem por cima do movimento. A ordem interna entre esses atualizadores não aparece no arquivo lido. — [CubismWebSamples, lappmodel.ts](https://raw.githubusercontent.com/Live2D/CubismWebSamples/develop/Samples/TypeScript/Demo/src/lappmodel.ts)

**Motor de jogo (Unity)**
- **[primária]** Camadas servem para "managing complex state machines for different body parts"; modo Override substitui as camadas anteriores, Additive soma; máscara define em que partes do corpo a camada atua (exemplo: arremessar só com o tronco enquanto anda). "For additive blending to be successful, the animation on the additive layer must contain the same properties as the previous layers." — [Unity Manual, Animation Layers](https://docs.unity.com/en-us/engine/current/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines/animation-layers)
- **[prática]** Ação secundária em jogos é feita com animação aditiva e parcial sobre a ação principal. — [Cooper, *Game Anim*](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)

### Inferences
- **Arquitetura que serve ao motor atual** (vídeo + shader + recorte): tratar o vídeo como a "trilha 0" (base em laço) e cada controle do recorte (cabeça, mandíbula, braço, cauda, corpo, torre do olho, pálpebra) como um parâmetro numérico, à maneira do Live2D. Em cima:
  1. Camada contínua aditiva (senoides de respiração e balanço).
  2. Camada de olhos (piscar e dardos), independente de tudo.
  3. Camada de boca (fala), independente do corpo, como no Duolingo.
  4. Camada de gesto (um gesto por vez), com prioridade repouso menor que normal menor que forçada.
  5. Camada de reação imediata (olhar para o cursor ou para o ícone), que soma por cima.
- **Regra de conflito única**: última camada vence por parâmetro (Rive, Live2D e Spine concordam). Aditivo sempre sobre uma base que define o mesmo parâmetro (Spine, Unity), o que no recorte significa: todo parâmetro tem valor de repouso explícito a cada quadro antes das somas, senão o valor "escorrega".
- **Interromper um gesto**: três padrões aparecem nas fontes — recusar o novo se a prioridade for menor (Live2D), cruzar em 0,1 a 0,2 s (Spine, Rive), ou sair por um estado vazio com mistura (Spine). Com molas por parâmetro (pergunta 2), a interrupção fica contínua sem estado extra.
- **Volta ao repouso**: nunca cortar; misturar de volta. O padrão de 1 s do Live2D é o teto conservador; 0,2 s é o piso dos exemplos.
- **Variedade barata**: combinar poucos gestos de cabeça com poucos de corpo de forma independente (8 × 8 = 64 na Lily). Com 5 controles de recorte, 4 variações por controle já dão centenas de combinações de repouso.
- **Latência como atuação**: qualquer espera do sistema (carregar questão, corrigir resposta) pode ser coberta pelo gesto de "pensar", como na Lily.

### Gaps
- **Lottie**: não pesquisado a fundo nesta rodada; não trago afirmação sobre máquinas de estado no Lottie por falta de fonte lida.
- Não encontrei fala técnica (GDC) lida na íntegra sobre animação aditiva procedural; o que está aqui vem de documentação oficial e do trecho do livro de Cooper.
- A página de referência da API do Spine sobre `MixBlend.add` e "hold previous" não foi lida; o que há é trecho de fórum.

---

## 5. Recorte, marionete e deformação de malha em personagem raster: pivôs, pesos, deformação livre, limites de rotação, mandíbula de perfil e paralaxe

### Takeaway
As ferramentas de referência separam duas operações: rotação rígida em torno de um pivô (inclinar a cabeça, "ângulo Z") e deformação de grade (virar a cabeça, "ângulos X e Y"), com paralaxe criada por partes separadas que se deslocam em quantidades diferentes. A convenção de curso é ±30 unidades para a cabeça e ±10 para o corpo; não achei número medido de "quantos graus antes de quebrar", nem técnica documentada para mandíbula em vista de perfil.

### Cited Findings

**Live2D (grade de deformação e rotação)**
- **[primária]** Parâmetros padrão: ângulos X, Y e Z da cabeça de −30 a 30; rotação do corpo X, Y, Z de −10 a 10; abrir olho 0 a 1; globo ocular X e Y de −1 a 1; forma da boca de −1 (zangada) a 1 (sorriso); abrir boca 0 a 1; respiração 0 a 1; braços de −30 a 30; mão de −10 a 10. "To rotate a head more than -30 to 30, set -45 to 45, etc." — [Live2D, Standard Parameter List](https://docs.live2d.com/en/cubism-editor-manual/standard-parameter-list/)
- **[primária]** "Warp deformers are used for XY" (virar a cabeça); a inclinação (ângulo Z) é feita com deformador de rotação. Divisões de grade sugeridas: contorno 2 × 3; partes altas 2 × 3, partes largas 3 × 2; olhos 3 × 3; boca 3 × 2; sobrancelhas 2 × 2. Cada parâmetro recebe três chaves (mínimo, repouso, máximo) e as diagonais são geradas por "Auto Generate 4 Corners". — [Live2D, tutorial "Adding XY Facial Movement"](https://docs.live2d.com/en/cubism-editor-tutorials/xy/)
- **[primária]** Profundidade: "it is better to make each part individually to create parallax and deform it three-dimensionally"; deformar "with an awareness of perspective so that it is slightly thinner in the back and wider in the front". Cuidados: o deformador pai não pode ser menor que o filho; olhar o movimento, não só a forma parada ("The trick is not to make adjustments by looking only at the resulting horizontal shape"); pontos de controle em volta do olho e nos cantos da boca. — [Live2D, tutorial XY](https://docs.live2d.com/en/cubism-editor-tutorials/xy/)
- **[primária]** Sem deformadores, três posições em X vezes três em Y já exigem 27 formas desenhadas para uma única sobrancelha; a grade existe para evitar isso. — [Live2D, tutorial XY](https://docs.live2d.com/en/cubism-editor-tutorials/xy/)

**Spine (malha com pesos)**
- **[primária]** "Weights let you bind the vertices of a mesh to bones." Método: testar os pesos em uma animação de teste; dar 100% aos vértices dos dois extremos do movimento e equilibrar os do meio; para dobra suave, metade dos vértices 100% em um osso, metade no outro, e suavizar a faixa central; em rosto ou membro, levar o osso além do curso necessário ("the extreme limit") para revelar defeitos; dividir a malha em fatias do fundo para a frente quando se quer profundidade. Preferir pesos a chaves de deformação: cada chave guarda posição de todos os vértices (exemplo da página: 40 × 100 × 4 = 16.000 posições). — [Esoteric Software, "Mesh weight workflows"](https://esotericsoftware.com/blog/Mesh-weight-workflows)
- **[trecho, fórum oficial]** Em rigs de virar a cabeça, levar o osso de controle longe demais faz o rosto começar a distorcer; a recomendação da comunidade é combinar pesos para o giro principal com deformação limitada nos vértices de borda, e montar boca e olhos antes de aplicar o falso 3D. Sem número de graus. O trecho de busca não diz de qual tópico vem cada frase; os tópicos devolvidos foram — [Fórum Spine, "Head turn + shearing in 2.5D"](https://ko.esotericsoftware.com/forum/d/14781-editor-video-head-turn--shearing-in-25d) e [Fórum Spine, "Newbie trying to understand deformation and 3D meshes"](https://fr.esotericsoftware.com/forum/d/9718-newbie-trying-to-udnerstand-deformation-and-3d-meshes)

**After Effects (pinos de marionete)**
- **[trecho, primária]** O primeiro pino divide a área em malha de triângulos; mover pinos deforma mantendo a malha "as rigid as possible"; pinos de goma ("Starch") enrijecem partes para distorcerem menos; pinos de sobreposição definem o que fica na frente quando a deformação cruza partes; usar o mínimo de pinos, porque excesso de restrição destrói a deformação natural. — [Adobe, "Animating with Puppet tools"](https://helpx.adobe.com/after-effects/using/animating-puppet-tools.html)

**Deformação por atraso (sem malha manual)**
- **[primária]** Aplicar o filtro de movimento com atraso de tempo diferente em cada vértice produz amassar-esticar e torção automáticos (a bola amassa, o objeto torce em antecipação e continuação). — [Wang et al., SIGGRAPH 2006](https://grail.cs.washington.edu/wp-content/uploads/2015/08/wang-2006-tca.pdf)

### Inferences
- **Mapa direto para o mascote em 3/4 de perfil**:
  - Inclinar a cabeça (ângulo Z) = rotação rígida em torno do pivô na base do pescoço. É a operação mais segura sobre textura de escamas, porque não estica a imagem.
  - Virar a cabeça em direção à tela ou para longe (ângulo X) = deformação de grade de baixa resolução (2 × 3 ou 3 × 3) com as partes da frente deslocando mais que as do fundo. Em um render realista, é a operação de maior risco: distorce o padrão de escamas e o capacete. Manter curso pequeno.
  - Olhar para cima ou para baixo (ângulo Y) = em vista de perfil vira quase rotação pura no pivô do pescoço, portanto barata.
- **Limite prático**: a única referência numérica é a convenção ±30 do Live2D (com extensão para ±45 em modelos preparados) e a regra de teste do Spine (levar ao extremo e olhar onde quebra). Proposta: construir cada controle com curso de laboratório maior que o de uso, medir em que valor a costura aparece em 390 a 1440 px, e fixar o curso de uso em uma fração desse valor. O número exato tem de sair do teste, não de fonte.
- **Costuras**: a faixa de transição entre a parte que gira e a que fica (pescoço, ombro do braço, base da cauda) é o "meio suavizado" do método do Spine: peso 100% de cada lado e rampa suave no meio. No shader isso é uma máscara de peso com gradiente, não um corte duro.
- **Paralaxe de recorte**: separar em camadas com deslocamento proporcional à profundidade (braço da frente desloca mais que o corpo, corpo mais que a cauda de trás) dá a ilusão de volume em movimentos pequenos de corpo inteiro, sem deformar textura.
- **Enrijecer o que não pode deformar**: olho, capacete e mão equivalem aos pinos de goma do After Effects — ficam com peso rígido dentro da região que deforma.
- **Mandíbula em perfil**: por analogia com o fantoche de boca (pergunta 6), tratar como rotação rígida da mandíbula inferior em torno de um pivô no canto da boca, com o interior da boca desenhado por baixo. Isto é dedução minha; não achei fonte que documente a técnica.
- **Cauda**: cadeia de segmentos com atraso crescente até a ponta (deslocamento de tempo por segmento, como no filtro de Wang et al.) produz enrolar e desenrolar com continuação natural.

### Gaps
- Não encontrei **número medido de graus** que uma cabeça pode girar em 2D antes de quebrar; só a convenção de curso do Live2D e relatos de fórum sem número.
- Não encontrei **nenhuma fonte sobre mandíbula ou boca em vista de perfil** para personagem de recorte.
- Não li os artigos de base de deformação de imagem (as-rigid-as-possible, mínimos quadrados móveis); o que há é a descrição da Adobe.
- A documentação da Adobe sobre densidade e expansão da malha de marionete não foi confirmada (página devolveu 403; só trecho de busca).
- Não achei caso documentado de recorte procedural aplicado **sobre vídeo pré-renderizado** (todas as fontes partem de arte em camadas).

---

## 6. Rir, falar sem sincronia labial, assentir, escutar e pensar com poucos controles

### Takeaway
Rir é um "tranco" repetido sobre um caminho suave, com ombros e corpo inteiro; falar sem sincronia labial é um ciclo fechado-aberto-fechado por sílaba (e bons manipuladores pulam sílabas); assentir tem tipos com função diferente (curto para "continue", longo para "concordo", longo com subida inicial para "entendi agora"); pensar e escutar se resolvem com inclinação de cabeça, aproximação e olhar.

### Cited Findings

**Rir**
- **[prática, material de curso]** O riso é um "stagger": "a jerking action along a smooth path of action". Em cada "ha" o abdômen contrai no "H" e relaxa no "A"; depois de cada "ha" "the shoulders bob up and down"; o caminho geral pode ser descendente com um tranco para cima a cada "ha"; pode haver uma inspiração depois de alguns "ha" (o exemplo fala no quinto). Pede torção e inclinação de cabeça e ombros, amassar-esticar e o corpo inteiro participando; primeiro se traça o caminho geral, depois os trancos. O tempo é ditado pelo áudio; sem número de quadros por "ha". — [Brian Lemay, lição "Laugh"](https://brianlemay.com/Pages/animationschool/animation/4thsemesteranimation/02laugh/laugh.html)
- **[trecho, prática]** Sorriso e riso usam os mesmos músculos e o contexto define a atuação: um riso de surpresa precisa de linha de base, momento de reconhecimento e só então a reação. — [Animation Mentor, sobre animar felicidade](https://www.animationmentor.com/?p=39168)

**Falar sem sincronia labial**
- **[primária, artigo]** Em fantoche de boca, "each syllable of the speech must match a closed-open-closed segment of mouth movement"; alinhar o vídeo do fantoche à fala por esse critério aumentou a credibilidade percebida em relação a métodos simples. — [Fried e Agrawala, "Puppet Dubbing", 2019](https://arxiv.org/abs/1902.04285)
- **[trecho, prática]** Guia de manipulação: a boca abre nas vogais e fecha nas consoantes, uma abertura por sílaba. O trecho de busca não identifica qual dos dois guias devolvidos traz a frase — [WonderHowTo, "Make a puppet lip synch"](https://puppetry-arts.wonderhowto.com/how-to/make-puppet-lip-synch-309219) ou [guia de manipulação de fantoches no Scribd](https://www.scribd.com/document/550626417/guide-to-puppetry-20-1-6c)
- **[trecho, prática]** Um bom manipulador não abre a boca em toda sílaba e ainda assim parece falar; "how are" pede um movimento só. — [blog Puppet Muse, 12/12/2012](https://puppetmuse.blogspot.com/2012/12/pondering-master-puppeteer-and-puppet.html?m=1)
- **[primária]** Quando existe áudio com tempos de fonema, o Duolingo troca formas de boca (mais de 20) em uma camada de boca paralela ao corpo; prioridade declarada: que as formas "looked believable when animated". — [Duolingo Blog](https://blog.duolingo.com/world-character-visemes)
- **[primária]** No Live2D a fala usa um único parâmetro "abrir boca" (0 a 1) mais "forma da boca" (−1 a 1, sorriso no positivo). — [Live2D, Standard Parameter List](https://docs.live2d.com/en/cubism-editor-manual/standard-parameter-list/)

**Assentir e escutar**
- **[estudo; adultos, diálogos de escuta atenta em japonês com avatar]** Três tipos de aceno anotados: curto (amplitude pequena), longo (amplitude grande, sem subida inicial) e longo com subida inicial. Acenos ocuparam 25,9% do tempo do ouvinte (8,9%, 12,4% e 4,4%). Tabela: curto 3502,4 s em 4227 ocorrências; longo 4883,5 s em 3446; longo com subida 1762,0 s em 1008; sem aceno 29092,0 s. Aceno junto de resposta de continuidade ("uhum") tem amplitude menor; junto de avaliação ou resposta com conteúdo tem amplitude maior; a subida inicial "is regarded to reflect a cognitive shift in the listener". O sistema que varia os tipos superou o método convencional em naturalidade e atenção percebida. — [Kato, Inoue, Lala, Ochi, Kawahara, ICMI 2025 (arXiv 2507.23298)](https://arxiv.org/pdf/2507.23298)
- **[trecho, estudo]** Acenos rápidos (acima de 1,5 Hz) e lentos (abaixo de 1,5 Hz) funcionam como sinais diferentes em conversa a dois. — [Falk, preprint 2023 (Goldsmiths)](https://eprints-gro.gold.ac.uk/34329/1/head_nods_falk_preprint_2023.pdf)
- **[primária]** Lily escuta inclinando-se para a frente e movendo as sobrancelhas; demonstra aprovação erguendo a sobrancelha e assentindo. — [Rive Blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)

**Pensar**
- **[primária]** Lily pensa franzindo a testa e "ponderando" durante atrasos de processamento; confusão = semicerrar os olhos ou balançar a cabeça. — [Rive Blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- **[prática]** Piscar marca mudança de pensamento ("realizing something or finding a solution"); a piscada longa serve para isso. — [Bloop Animation](https://www.bloopanimation.com/blinking-animation/)
- **[prática, fonte clássica]** Nove intermediários em um movimento de cabeça leem como "appraises, considering thoughtfully". — [Thomas e Johnston, via blog](https://principlesofanimationuwe2010.blogspot.com/2010/11/timing-initial-research.html)

### Inferences

**Duração média de cada aceno** (tempo total ÷ ocorrências da tabela de Kato et al.; cálculo meu): curto 0,83 s; longo 1,42 s; longo com subida 1,75 s. Frequência: 8681 acenos em cerca de 654 minutos = cerca de 13 por minuto de escuta. Uso no mascote: aceno curto enquanto o aluno lê ou digita ("estou acompanhando"), longo depois de resposta certa, longo com subida inicial no "ah, entendi" depois de ver a resolução.

**Fala em balão sem áudio**: gerar um ciclo fechado-aberto-fechado por sílaba do texto do balão, pulando parte das sílabas átonas (regra dos manipuladores) e variando a abertura (sílaba tônica abre mais). A cabeça dá um pequeno acento nas palavras fortes e a boca fecha nas pausas de pontuação. A taxa de sílabas por segundo tem de ser ajustada no laboratório: não achei fonte para ela.

**Vocabulário de partida (proposta minha, a calibrar no laboratório; não é evidência).** Tempos derivados da escala de Thomas e Johnston a 24 qps (T&J), da proporção do exemplo de aula 250 / 167 / 333 ms (aula), dos acenos de Kato et al. (Kato), das piscadas (Disney, Live2D, Bloop) e do comportamento real de camaleão (pergunta 7). Onde está "sem fonte", o número é só um chute inicial.

| Gesto | Partes do recorte | Tempos de partida | De onde vem |
|---|---|---|---|
| 1. Respirar (contínuo) | corpo (escala leve), cabeça | senoides de 3 a 16 s com períodos quebrados | Live2D |
| 2. Piscar | pálpebra (já existe) | 230 a 300 ms; fechar em 1/3, abrir em 1/2; sorteio a cada 2 a 8 s | Disney, Live2D, Bloop |
| 3. Dardo de olho | torre do olho (já existe) | 125 a 170 ms; segurar antes do próximo | Bloop |
| 4. Olhar em volta | torre do olho, depois cabeça | olho primeiro (125 ms), cabeça 290 a 330 ms, piscada no meio do giro | Bloop, T&J; camaleão contente "constantly scanning" |
| 5. Cumprimentar | braço erguido, cabeça | recuo 170 a 250 ms; 2 a 3 balanços de 250 a 290 ms; assentar 330 ms | T&J ("more friendly"), aula |
| 6. Acenar de longe | braço, corpo | igual ao 5 com amplitude maior e corpo acompanhando | T&J, aula |
| 7. Assentir curto ("continue") | cabeça | cerca de 0,8 s, amplitude pequena | Kato |
| 8. Assentir longo ("isso!") | cabeça, corpo leve | cerca de 1,4 s, amplitude grande | Kato |
| 9. "Ah, entendi" | cabeça sobe e depois desce | cerca de 1,75 s com subida inicial | Kato |
| 10. Inclinar a cabeça (curioso) | cabeça (rotação no pescoço) | ida 290 a 330 ms; segurar; volta 420 a 460 ms | T&J ("tries to get a better look") |
| 11. Aproximar-se (escutando) | corpo inteiro, cabeça | 330 a 420 ms; segurar enquanto o aluno age | Lily; T&J |
| 12. Pensar | cabeça inclinada, olho desviado, piscada longa | ida 420 ms; segurar pelo tempo da espera; piscada de 375 ms ao "achar" | T&J ("considering thoughtfully"), Bloop, Lily |
| 13. Apontar (ícone, botão) | olho, cabeça, braço | olho 125 ms; cabeça 250 ms; braço: recuo 170 a 250, ida 170 a 210, assentar 330 ms | Bloop, T&J, aula; ordem olho-cabeça-braço sem fonte |
| 14. Falar | mandíbula, cabeça | um ciclo fechado-aberto-fechado por sílaba, pulando átonas; taxa sem fonte | Puppet Dubbing, manipuladores |
| 15. Rir | mandíbula, cabeça, corpo, braço | 3 a 5 trancos sobre um arco suave; inspiração no fim; duração por tranco sem fonte | Lemay |
| 16. Comemorar | corpo, braço, cauda, cor | recuo 250 ms; subida 170 ms com ultrapassagem de até cerca de 10%; assentar 330 a 450 ms | aula; molas expressivas do Material |
| 17. Dançar | corpo inteiro (balanço), cauda | balanço para frente e para trás; período sem fonte | balanço real de camaleão (pergunta 7) |
| 18. Tomada dupla (double take) | cabeça, olho | olhar, desviar (250 ms), voltar rápido (125 a 170 ms), segurar | T&J (rápido lê como susto) |
| 19. Espreguiçar | corpo, braço, cauda desenrola | 460 ms ou mais por fase; raro | T&J ("stretches a sore muscle") |
| 20. Bocejar | mandíbula, olhos fecham | lento; raro (a cada 2 a 5 laços de repouso); curto para não ler como ameaça | dev.to; cuidado da pergunta 7 |
| 21. Tímido | cabeça baixa e de lado, cauda enrola | 330 a 420 ms; segurar pouco; sem escurecer a cor | T&J; cauda enrolada é postura de repouso |
| 22. Orgulhoso | cabeça erguida, peito, capacete alto | 330 ms; segurar 1 s; sem inflar a garganta | T&J; cuidado da pergunta 7 |
| 23. Encorajar depois de erro | aproximar, aceno curto, braço abre | 420 ms de aproximação, depois aceno de 0,8 s; nada rápido, nada escuro | T&J, Kato; submissão é escura no animal |
| 24. Enrolar e desenrolar a cauda | cauda (segmentos com atraso) | 420 a 460 ms; ponta chega por último | cauda preênsil e enrolada no repouso |
| 25. Balanço de folha ao andar | corpo inteiro | frente e trás durante a caminhada; período sem fonte | "leaf walking" (pergunta 7) |

### Gaps
- Não encontrei **tempo em quadros para cada "ha" do riso** nem duração de recuperação depois do riso.
- Não encontrei fonte para a **taxa de sílabas por segundo** adequada a boca de fantoche sem áudio, nem para "acentos de cabeça" na fala com número.
- Não encontrei **amplitude em graus** dos tipos de aceno (o artigo de Kato et al. classifica por "amplitude pequena ou grande" sem publicar os graus no trecho lido).
- A ordem "olho primeiro, depois cabeça, depois corpo" é convenção de ofício muito repetida, mas **não localizei fonte** nesta rodada.
- O estudo de aceno é com adultos japoneses em conversa falada; a transferência para aluno brasileiro lendo e clicando é suposição.

---

## 7. Como camaleões reais se movem de forma expressiva e o que dá para exagerar sem trair o animal

### Takeaway
O repertório real do camaleão-de-iêmen dá gestos autênticos para emoção positiva (balanço do corpo, rolar a cabeça, esfregar o queixo, enrolar e desenrolar a cauda, varrer o ambiente com os olhos, clarear a cor), mas os sinais mais chamativos do animal são de ameaça ou de doença: boca escancarada, garganta inflada, corpo achatado de lado, pata dianteira erguida, cor escura, olhos fechados de dia. A pose de repouso atual (boca aberta e mão erguida) coincide com dois sinais de defesa do animal.

### Cited Findings

**Postura de animal tranquilo**
- **[prática, criador especialista]** Camaleão contente: "He is relaxed, but alert"; varre o ambiente o tempo todo, tem pegada firme; "The tail can be tightly coiled under him or being used as balance in the branches." — [Bill Strand, Chameleon Academy, "Chameleon Behavior"](https://chameleonacademy.com/chameleon-behavior-)
- **[enciclopédia]** "Their tail allows them to grip and hold onto branches and other surfaces." Capacete de cerca de 5 cm nos maiores adultos; macho de 43 a 61 cm do focinho à ponta da cauda. — [Wikipedia, "Veiled chameleon"](https://en.wikipedia.org/wiki/Veiled_chameleon)

**Sinais de ameaça e defesa (o que evitar como "simpatia")**
- **[prática, criador especialista]** Sinais de animal que se sente ameaçado: cores mais vivas (avisar o intruso), corpo achatado (parecer maior), garganta inflada ("puffed-out gular"), mandíbulas escancaradas ("gaping") e pata dianteira erguida ("a protective position"). — [Bill Strand, Chameleon Academy](https://chameleonacademy.com/chameleon-behavior-)
- **[divulgação científica com o autor do estudo]** Em disputas entre machos, o animal "flattens his body into a sort of walking billboard, turns sideways and sways to display warning colors"; a cor neutra é verde e marrom; "The males signal submission by turning a dark brownish color"; agressão = listras amarelas nos lados e na cabeça. — [Inside Science (AIP)](https://www.aip.org/inside-science/for-aggressive-chameleons-color-changes-outshine-camouflage)
- **[divulgação pelo próprio pesquisador]** Machos com listras mais brilhantes são os que mais avançam; os de cabeça mais brilhante e que mudam de cor mais rápido vencem mais; as disputas incluem "head-butting, lunging, biting", mas muitas terminam sem contato. — [Russell Ligon, The Conversation](https://theconversation.com/colourful-language-chameleons-talk-tough-by-changing-shade-21543)
- **[trecho, estudo]** O estudo original lista assobio ("hissing"), enrolar a cauda e balançar ("rocking") entre os comportamentos de disputa de machos. — [Ligon e McGraw 2013, Biology Letters (PMC3871380)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3871380)
- **[estudo]** Comportamentos codificados como agressivos em laboratório: "lateral body displays, gaping, and lunging at the other chameleon"; "juveniles were never aggressive". — [estudo de biotremores, Integrative and Comparative Biology 63(2), 2023](https://academic.oup.com/icb/article/63/2/498/7208015)

**Sinais de doença (o que evitar como "calma" ou "sono")**
- **[prática, criador especialista]** "The most obvious sign of trouble is eyes closed during the day"; olhos fundos são sinal de alerta; cores escuras junto com isso indicam problema; focinho apontado para cima ou boca aberta para respirar indica necessidade de veterinário. — [Bill Strand, Chameleon Academy](https://chameleonacademy.com/chameleon-behavior-)
- **[enciclopédia, citando o Zoológico Nacional Smithsonian]** O animal tende a escurecer bastante quando estressado. — [Wikipedia, "Veiled chameleon"](https://en.wikipedia.org/wiki/Veiled_chameleon)

**Corte (repertório social positivo)**
- **[enciclopédia, citando Kelso e Verrell 2002 e Diaz et al. 2015]** O macho faz "head rolls" e "chin rubs"; a corte inclui "lateral body flattening, body swaying, and tail curling"; ele se aproxima, cutuca a fêmea com o queixo e vibra. — [Wikipedia, "Veiled chameleon"](https://en.wikipedia.org/wiki/Veiled_chameleon)
- **[trecho, zoológico]** "The male then displays to her by rolling his head or rubbing chins." — [Perth Zoo](https://perthzoo.wa.gov.au/animal/veiled-chameleon)
- **[trecho, zoológico]** O macho se aproxima de lado, em exibição completa, com passos balançados e trêmulos, infla o corpo, sacode a cabeça e desenrola a cauda. — [Toronto Zoo](https://www.torontozoo.com/animals/Veiled%20chameleon)
- **[registro bibliográfico]** O estudo de referência sobre a corte é Kelso e Verrell, "Do male veiled chameleons, Chamaeleo calyptratus, adjust their courtship displays in response to female reproductive status?", Ethology 108(6): 495–512, 2002. — [repositório da Washington State University](https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/Do-male-veiled-chameleons-Chamaeleo-calyptratus/99900548384701842)

**Vibrações**
- **[estudo]** O camaleão-de-iêmen produz vibrações curtas pelo corpo: "hoots" com média de 136,3 Hz e 0,15 s, "mini-hoots" 125,5 Hz e 0,15 s, "rumbles" 109,5 Hz e 0,27 s. Elas se concentram em encontros macho-macho e macho-fêmea (337 de 398, 84,7%) e depois do contato visual; quase não ocorrem sem exibição visual. A bolsa da garganta foi proposta como amplificador. — [Integrative and Comparative Biology 63(2), 2023](https://academic.oup.com/icb/article/63/2/498/7208015)

**Balanço ao andar ("andar de folha")**
- **[prática, texto de especialista sem experimento]** Ao andar em galho sem folhas ou no chão, onde se sentem expostos, os camaleões se movem "very strange dancing-like and shaking there and back to imitate a leaf in the wind". — [Petr Nečas, "The Language of Chameleons: Leaf Walking", Archaius 1(2): 24–26, 2020](https://zenodo.org/records/4085001/files/Archaius%201%203%2024-26%20chameleon%20language.pdf)
- **[trecho, artigo acadêmico]** A explicação de imitar folha é "a common, but not well described or proven explanation"; o comportamento segue pouco estudado em condições naturais e experimentais. — [artigo em core.ac.uk](https://core.ac.uk/download/478779918.pdf)

**Sacudir e balançar a cabeça**
- **[trecho, estudo; espécie não confirmada no trecho]** Tabela de comportamentos descreve o "headshake" do macho como sacudidas curtas, rápidas e discretas de um lado para o outro, em geral com cor viva e corpo comprimido lateralmente. — [tabela em PMC1626215](https://pmc.ncbi.nlm.nih.gov/articles/PMC1626215/table/tbl1)

### Inferences
- **Alerta sobre a pose atual**: o laço de repouso tem boca aberta em sorriso e uma mão dianteira erguida. No animal, boca escancarada e pata dianteira erguida são sinais de defesa, e boca aberta para respirar é sinal de doença. Para quem conhece o bicho, a soma pode ler como "estressado". Formas de manter a simpatia sem esse ruído (hipóteses a testar): boca fechada ou só entreaberta no repouso, abrindo apenas ao falar e ao rir, por pouco tempo; mão erguida em movimento (aceno, apontar) em vez de parada no ar; nunca juntar boca aberta com garganta inflada, corpo achatado de lado ou cor escurecendo.
- **Gestos autênticos e positivos para exagerar**:
  - Balanço para frente e para trás ao entrar andando e como base da "dança" (é o movimento mais reconhecível do animal).
  - Rolar a cabeça e esfregar o queixo (gestos de corte) como carinho, comemoração ou "vem cá".
  - Cauda enrolada firme no repouso; desenrolar como contrapeso ao esticar o braço ou o corpo; enrolar de volta ao assentar.
  - Olhos varrendo o ambiente como estado normal de atenção (o motor já gira a torre do olho).
  - Clarear a cor para energia e aproximação (com a ressalva de que, no animal, brilho também é desafio).
- **O que não usar para emoção negativa leve**: escurecer a cor (é estresse ou submissão), fechar os olhos por muito tempo de dia (é doença), focinho para cima (problema respiratório). Para "erro do aluno", a resposta do mascote deve ser aproximação e aceno lento, com a cor da matéria intacta.
- **Orgulho e comemoração sem virar ameaça**: usar altura do capacete e da cabeça, não inflar a garganta nem achatar o corpo de lado.
- **Tremor curto do corpo** (0,15 a 0,27 s) é autêntico em contexto social e poderia virar um "arrepio de animação" de comemoração; é hipótese, e no animal acompanha exibição de dominância ou corte.
- **Ritmo geral**: os textos descrevem um animal de alcance lento e deliberado com rajadas rápidas (língua, bote, sacudida de cabeça). Isso casa com o perfil "adulto, inteligente": base lenta e gestos pontuais nítidos, em vez de agitação constante.

### Gaps
- Não consegui ler o texto integral de **Ligon e McGraw 2013** (verificação de navegador) nem de **Kelso e Verrell 2002** (só o registro bibliográfico); a descrição da corte vem de segunda mão (Wikipedia e zoológicos).
- Não encontrei fonte revisada sobre **balançar a cabeça para cima e para baixo (head bob)** no camaleão-de-iêmen; só páginas de criadores sem autoridade, por isso não entrou.
- Não encontrei **medidas de tempo** (segundos, frequência) do balanço ao andar, do rolar de cabeça ou do enrolar da cauda.
- Não encontrei descrição sobre **movimento ou função do capacete** como sinal (ele é osso fixo; só a altura da cabeça muda).
- A explicação de "imitar folha ao vento" **não é comprovada**; usar como inspiração de movimento, não como fato biológico em texto para o aluno.
- As páginas da Chameleon Academy sobre cada comportamento isolado (saudação do camaleão, inflar a garganta, achatar o corpo) não foram lidas; só a página índice.
