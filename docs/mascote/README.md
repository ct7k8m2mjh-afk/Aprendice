# Mascote do Aprendice: o camaleão

**Estado: proposta de personagem, só em imagem (13/12/2026).** Ainda não está no site e ainda não tem nome. A animação só começa com aprovação expressa do dono.

**Em revisão.** O dono pediu um rosto mais adulto, inteligente e extrovertido. O rosto novo está na prancha 5 (ver "A nova cara"). As pranchas 1 a 4 ainda mostram a versão anterior, o filhote.

Comece pelas cinco pranchas em `pranchas/`:

1. `prancha-1-personagem.png` — quem ele é, parte por parte
2. `prancha-2-rosto-e-olhar.png` — retrato e seis expressões
3. `prancha-3-corpo-e-poses.png` — três vistas e seis poses
4. `prancha-4-cor-e-camuflagem.png` — a pele em cada matéria, a pele conforme o humor e a camuflagem
5. `prancha-5-nova-cara.png` — o rosto novo (adulto), quatro expressões e o corpo inteiro

## A nova cara (13/12/2026)

**O que o dono pediu.** Mais personalidade: um rosto mais adulto, inteligente, simpático, alegre e extrovertido, que se reconheça como o camaleão do Aprendice. Depois, vendo as primeiras tentativas, decidiu duas coisas:

1. **Nada inventado no corpo.** A ponta de lápis no capacete foi descartada ("ficou feio"). O que chama a atenção é o animal ser autêntico, sendo ele mesmo, sem modificação no corpo.
2. **Expressões mais fortes e olhar mais marcante.**

**Como ficou.** Um jovem adulto: o veterano que já passou no vestibular e gosta de explicar. A personalidade vem só do que o animal tem:

| Traço | O que é | De onde vem |
|---|---|---|
| Olhar raiado | Raios finos de escamas, claros e escuros, em volta da janela do olho; íris âmbar com aro mais escuro | É o desenho natural da pálpebra do camaleão. Leva o olhar de quem vê direto para a íris |
| Sobrancelha de osso | A crista óssea sobre cada olho. É osso: não se move | O camaleão não tem sobrancelha de pelo; a crista faz esse papel |
| Sorriso aberto | A boca bem aberta, com os lábios marcados | A boca larga da espécie |
| Listras lima | No padrão (o retrato) são duas: uma sobe pelo capacete, outra fica na bochecha (`#D8DA45`, medida no retrato) | O camaleão-do-iêmen adulto tem listras amarelas de verdade |
| Corpo de adulto | Cabeça menor em relação ao corpo, tronco mais longo | Deixa de valer a licença "capacete de adulto em corpo de filhote" |

**A marca do Aprendice nele.** As listras amarelo-lima são vizinhas da lima do logo (`#B6D312`, o risco de giz embaixo da palavra Aprendice). Proposta: elas e os raios claros do olho ficam lima em todas as matérias, enquanto a pele troca de cor. Assim ele tem uma marca que é do Aprendice e também é do animal. Isto ainda não foi feito por programa (hoje a troca de cor leva as faixas junto com a pele, como na prancha 4); se o dono quiser, a listra também pode ir para a lima exata do logo. No retrato os lábios também saíram em lima; isso fica para decidir junto com as expressões.

**Continuam iguais:** olhos em torre sem branco, pés em pinça, cauda em espiral, as três manchas creme, o lápis como galho e a troca de cor por matéria.

**O que é final e o que é estudo na nova cara.**

| Imagem | Estado |
|---|---|
| `adulto-retrato.png` | Padrão do rosto novo. |
| `adulto-exp-1..4.png` (Explicando, Pensando, Comemorando, Piscando) | Estudo. Geradas antes do retrato, numa folha só. Diferenças para o retrato: não têm os raios em volta do olho, o brilho do olho é outro e a íris não tem o aro escuro; o capacete muda de formato e de número de faixas e, no Explicando e no Comemorando, tem riscos claros que lembram letras; as listras mudam de lugar e de tom; o papo é mais amarelo; as contas da crista e a textura da pele variam; a narina é um anel saliente; os espinhos da nuca são menores; no Comemorando aparecem dentes; no Piscando há espinhos dos dois lados do pescoço. Em três delas (Explicando, Pensando e Piscando) o gerador desenhou branco em volta da íris, que não é do animal: um retoque (`retoque_olho.py`) fechou a pálpebra em volta da íris, com a pele da própria pálpebra; da íris muda só a fileira de pixels de fora, do lado onde havia branco, e a beirada antiga da abertura ficou como uma dobra a mais. |
| `adulto-corpo.png` | Estudo. Gerado antes do retrato: sem os raios em volta do olho, com as listras em amarelo-ouro e com uma garra só em cada metade da pinça erguida. O olho também saiu com branco em volta da íris; o branco foi pintado de verde, e o contorno dele também aparece como uma dobra da pálpebra. |

Falta refazer as expressões e o corpo no padrão do retrato, com expressões mais fortes, e depois levar o personagem novo para as pranchas 1 a 4 (herói, cores, camuflagem, poses). Isso depende de gerar imagens novas (ver "Próximos passos").

## O que é final e o que é estudo (versão filhote, pranchas 1 a 4)

| Padrão final do personagem | Estudo de direção (mostra a ideia; será refeito) |
|---|---|
| `heroi.png` (corpo inteiro) | As seis expressões (`exp-1..6.png`) |
| `retrato.png` (rosto) | As três vistas (`vista-1..3.png`) |
| `pose-4.png` (Alcançando) | As poses `pose-1, 2, 3, 5 e 6` |
| Todas as variações de cor, de humor e de camuflagem (`heroi-*.webp`) | |

O herói, o retrato e a pose Alcançando foram gerados um a um e saíram iguais entre si. As expressões, as vistas e as outras poses foram geradas em folhas com vários desenhos de uma vez; nessas o gerador escorregou para um traço mais de desenho animado. A primeira revisão independente apontou: olho maior, faixas pintadas no capacete, pés com dedos separados em vez de pinça, manchas em número errado, papo espinhoso no Surpreso, boca séria nas vistas e língua errada no bote. Essas imagens servem para aprovar a **ideia** de cada expressão e pose. Para ficarem no padrão do herói, precisam ser geradas de novo, uma a uma (ver "Próximos passos").

## Quem ele é

Um **camaleão-do-iêmen** (*Chamaeleo calyptratus*), a espécie do capacete alto. A anatomia é a do animal de verdade, e é isso que dá autenticidade: olhos em torre, pés em pinça, cauda que agarra, pele de grânulos. Na forma, a licença do desenho é uma só: capacete de adulto em corpo de filhote, de cabeça grande e corpo curto (no animal, o capacete só fica alto assim depois de adulto).

**Personalidade na versão filhote** (a da nova cara está em "A nova cara"). Paciente, atento e curioso. Anda devagar e não tem pressa: um olho na questão, o outro no aluno. É tímido no começo (fica camuflado na tela) e aparece quando tem algo a dizer. Nunca zomba do erro. A alegria dele é ver um erro antigo virar acerto.

**Por que um camaleão combina com o site.** Ele muda de cor como o site muda de cor a cada matéria; ele some e reaparece, então pode estar presente sem atrapalhar o estudo; e o jeito do animal (lento, observador, bote certeiro) é o jeito de estudar que o Aprendice ensina.

## O que nunca muda (a ficha dele)

A ficha abaixo é a da versão filhote. Na nova cara mudam três linhas: os olhos ganham os raios da pálpebra, e a íris, um aro mais escuro; o capacete passa a ter faixas pintadas (a listra lima e faixas verde-escuras); e a boca passa a abrir no sorriso.

| Parte | Como é | Para que serve na expressão |
|---|---|---|
| Olhos | Em torre: um cone de pálpebra escamada com uma janela redonda, íris âmbar e pupila preta. **Não existe branco no olho.** Cada olho gira sozinho. | É o principal: a direção de cada torre e a abertura da janela dizem o que ele sente. |
| Capacete | Alto e pontudo, com três cristas marcadas por uma fileira fina de contas claras. Sem faixas pintadas. | A silhueta que só ele tem. |
| Boca | Larga, com a linha subindo no canto (meio sorriso). | Abre no contente e no bote. |
| Papo | Mais claro que o corpo, com uma crista serrilhada na linha do meio. | Infla quando ele se assusta. |
| Dorso | Crista de pontinhas claras, da nuca à cauda. | — |
| Pés | Em pinça: dois feixes de dedos que abraçam o galho. **Nunca uma mão com dedos separados.** | Agarram o lápis; abrem para alcançar. |
| Cauda | Preênsil, enrolada em espiral. | Agarra o galho; desenrola para andar. |
| Pele | Grânulos finos, acabamento fosco. | Muda com o humor (abaixo). |
| Galho | Um **lápis amarelo** sextavado, com anel de metal e borracha rosa. | A mesa de estudo no lugar da floresta. Ele sempre está no lápis. |

### Camadas de cor

| Camada | Cor (mediana medida em `heroi.png`) | Muda com a matéria? |
|---|---|---|
| Pele | verde-lima `#9AB33D` (a pele entre as faixas) | Sim: é a camada que troca |
| Faixas verticais | o mesmo tom, mais escuro `#5D7D24` | Acompanham a pele em qualquer cor |
| Três manchas em linha (as "reticências") | creme `#E0CEA3` | Não: a troca de cor não toca nelas |
| Íris | âmbar `#A27634`, pupila preta | Não: ficam visíveis mesmo camuflado |
| Garras | cor de osso (cinza-creme, sem verde) | Não. O contorno de cada garra do herói e da pose Alcançando foi marcado à mão (`GARRAS`, em `cores.py`), para o programa nunca confundir garra com pele |
| Lápis | amarelo, anel de metal, borracha rosa | Não |

As três manchas são a assinatura do personagem: três pontos em linha, como reticências, de quem ainda está pensando na resposta.

## Rosto: as seis expressões

Estas são as expressões da versão filhote. Camaleão não tem sobrancelha de pelo nem branco no olho. Ele fala com o que tem: a direção de cada torre, a abertura da janela do olho, a boca, o papo, a inclinação da cabeça e a cor da pele.

| Imagem | Expressão | Como se lê | Onde entraria no site |
|---|---|---|---|
| `exp-1.png` | Focado | Os dois olhos miram o mesmo ponto, como antes do bote | Enquanto o aluno resolve a questão |
| `exp-2.png` | Curioso | Cabeça inclinada, um olho no aluno e o outro lá em cima | Começo de um tema novo |
| `exp-3.png` | Contente | Queixo erguido e boca aberta | Acerto; revisão do dia concluída |
| `exp-4.png` | Surpreso | Olhos bem abertos, os dois para a frente, e boca entreaberta | A pegadinha da questão |
| `exp-5.png` | Em dúvida | Cada olho para um lado, cabeça inclinada | A pergunta de certeza |
| `exp-6.png` | Dormindo | Olhos fechados em fenda e pele pálida | Simulado em pausa; tela parada |

## Corpo: três vistas e seis poses

Vistas: `vista-1.png` (de lado), `vista-2.png` (de frente), `vista-3.png` (de costas, em três quartos).

| Imagem | Pose | O comportamento do animal | Onde entraria no site |
|---|---|---|---|
| `pose-1.png` | Passo lento | O andar lento e balançado, uma pata de cada vez | Passando para a próxima questão |
| `pose-2.png` | Escondido | Vai para trás do galho, se achata e espia com um olho só | Camuflado; espiando de trás de um cartão |
| `pose-3.png` | O bote | Ancorado pela cauda, os dois olhos no alvo, língua esticada | Pega a pegadinha; busca o cartão de revisão |
| `pose-4.png` | Alcançando | De pé, com a cauda enrolada no lápis, buscando o próximo galho com as pinças | Terminou um nível do conteúdo; vai para o próximo |
| `pose-5.png` | Dormindo | Deitado no lápis, cauda bem enrolada, pele pálida | Pausa; nada para revisar hoje |
| `pose-6.png` | Orgulhoso | Sentado alto, peito para a frente, queixo erguido | Um erro antigo virou acerto |

## Cor: matéria, humor e camuflagem

Fora das matérias ele é verde-lima. Dentro de cada matéria, a pele assume a cor da matéria. As cores são as da paleta aprovada pelo dono em 05/11/2026 e já aplicada no site (`docs/cores/paleta.json`, na branch do site, `app-prototipo-completo`), na ordem das listas do site. O `CLAUDE.md` desta branch ainda cita as cores antigas do protótipo (Matemática verde-água, Português amarelo); o `CLAUDE.md` da branch do site já traz a paleta nova, e foi ela que valeu aqui.

| Matéria | Cor | Imagem |
|---|---|---|
| Matemática | `#1F3FA6` (no tema escuro, `#6B93F6`) | `heroi-mat.webp`, `heroi-matesc.webp` |
| Português | `#8A3FD1` | `heroi-por.webp` |
| Química | `#D31A8D` | `heroi-qui.webp` |
| Biologia | `#3FA535` | `heroi-bio.webp` |
| Física | `#F27700` | `heroi-fis.webp` |
| História | `#75451D` | `heroi-his.webp` |
| Geografia | `#0F6E7A` | `heroi-geo.webp` |
| Inglês | `#AC002A` | `heroi-ing.webp` |
| Filosofia e Sociologia | `#E8B616` | `heroi-fs.webp` |

Na prancha 4, o código embaixo de cada nome é a cor principal da matéria, a que vai para a pele. O nome está na cor de texto que o site usa no tema claro: em seis matérias é a própria cor principal; em Biologia (`#138404`), Física (`#B2580D`) e Filosofia e Sociologia (`#8C6C02`) é um tom mais escuro, porque a cor principal não dá leitura em texto sobre fundo claro.

A troca de cor **não é uma imagem nova gerada para cada matéria**: é a mesma imagem, e um programa (`ferramentas/cores.py`) troca só a camada da pele, com as faixas junto. Olhos, manchas, garras e lápis ficam iguais. Por isso o personagem é exatamente o mesmo nas nove matérias, e qualquer cor nova sai na hora.

**A pele também fala.** O camaleão de verdade muda de cor conforme o humor, para se comunicar, e conforme a temperatura, para se aquecer ou esfriar. O personagem usa a parte do humor, dentro de qualquer matéria, pelo mesmo programa: `heroi-contente.webp` (clareia e puxa para o amarelo), `heroi-alerta.webp` (as faixas escurecem), `heroi-palido.webp` (empalidece, como o animal ao dormir).

**Camuflagem** (`heroi-camu-qui.webp`, `heroi-camu-matesc.webp`, `heroi-olhos.webp`): a pele vai para a cor do fundo da tela até quase sumir, e as manchas e as garras somem junto: ficam na mesma cor do corpo camuflado, como parte da silhueta. O lápis não é retocado; ele aparece inteiro onde o corpo não passa na frente. Só os dois olhos âmbar e o lápis entregam onde ele está. Três momentos, na prancha 4: camuflado, aparecendo, presente. A camuflagem é calculada para a cor do fundo onde ele estiver, claro ou escuro; nas pranchas, o fundo suave de cada matéria. Isto é licença do personagem: o animal de verdade não imita o fundo.

## Ideias de interação (para quando a animação for aprovada)

Nada disto foi feito. São ideias para o dono escolher.

1. **Camuflado até ter algo a dizer.** No canto da tela ficam só o lápis e os dois olhos. Quando há um recado (revisão do dia, erro que voltou, nível novo), a cor dele sobe do fundo até a cor da matéria.
2. **Um olho no aluno, outro na questão.** Uma torre acompanha o cursor (ou o toque) e a outra aponta para a alternativa em foco: só um camaleão pode fazer isso.
3. **A língua pega a pegadinha.** Na correção, o bote dele marca a armadilha da questão.
4. **Passo lento entre questões.** Ele atravessa o lápis enquanto a próxima questão entra.
5. **A cor acompanha a matéria.** Ao trocar de matéria, a pele muda junto com o fundo do site.
6. **Dorme na pausa.** Simulado pausado ou tela parada: ele empalidece e fecha os olhos; acorda ao primeiro toque.
7. **Espia de trás do cartão.** No flashcard, antes de virar, aparece só meio rosto.
8. **A cauda conta o progresso.** A espiral desenrola conforme o treino avança.
9. **Orgulho só pelo que importa.** A pose de orgulho fica reservada para o erro antigo que virou acerto.

Regras para qualquer uma delas: ele nunca cobre a questão, nunca interrompe quem está respondendo, nunca zomba do erro, dá para desligar, e respeita a opção "reduzir movimento" do aparelho.

## Nome

Ainda sem nome; a escolha é do dono. Sugestões: **Tino** ("ter tino" é ter acerto e bom senso), **Giz** (o verde-lima "giz" que já é o detalhe da marca), **Reti** (das reticências que ele leva no corpo), **Dice** (de Aprendice), **Léo** (de camaleão).

## O que tem nesta pasta

| Pasta | Conteúdo |
|---|---|
| `pranchas/` | As cinco pranchas de apresentação (PNG, 2000 px de largura). |
| `imagens/` | As imagens com fundo transparente. Versão filhote: `heroi.png`, `retrato.png`, `vista-1..3.png`, `exp-1..6.png`, `pose-1..6.png` e as variações do herói (`heroi-*.webp`). Nova cara: `adulto-retrato.png`, `adulto-corpo.png`, `adulto-exp-1..4.png`. |
| `originais/` | As imagens como saíram do gerador (fundo cinza, sem tratamento). Guardar: são a fonte. Uma exceção: `adulto-corpo-recortado.png` é o corpo inteiro da nova cara já recortado e limpo, a base de onde `nova_cara.py` parte. |
| `estudos/` | O caminho até aqui: a primeira rodada (boneco, filme, massinha), descartada por ser genérica; as tentativas descartadas da segunda rodada; e a terceira rodada, da nova cara (`rodada3-*`): o primeiro retrato com as listras lima e os dois caminhos descartados pelo dono (ponta de lápis no capacete e aros nos olhos). |
| `ferramentas/` | `cores.py` (troca de cor, humor, camuflagem e limpeza de recorte), `recorte_por_cor.py` (recorte dos bustos da nova cara pela cor do fundo), `retoque_olho.py` (tira o branco do olho que o gerador desenha, fechando a pálpebra em volta da íris), `nova_cara.py` (refaz as imagens da nova cara a partir dos originais), `pranchas.html` + `render.js` (montam as pranchas), `fontes/`. |
| `prompts.md` | O texto exato que gerou cada imagem final, da versão filhote e da nova cara. |

Para refazer as variações do herói: `python3 cores.py` dentro de `ferramentas/` (precisa de `numpy`, `scipy` e `pillow`). Para refazer as imagens da nova cara (retrato, expressões e corpo inteiro): `python3 nova_cara.py` (precisa também de `scikit-image`); cada uma parte sempre do original, então pode ser rodada de novo à vontade. Para refazer as pranchas: `node render.js` na mesma pasta (precisa do Playwright).

## Como foi feito

- **Geração.** As imagens-base foram geradas por IA no Figma (modelo `gpt-image-2.5-sunburst`; um estudo com `gemini-3.1-flash-image`), só a partir de texto, sem nenhuma imagem de referência. Arquivo no Figma: https://www.figma.com/design/a39ojhhqaUuAvIHDS7ymoV
- **Gasto.** É um recurso pago: cada imagem consome créditos de IA do plano do Figma do dono. Foram **16 imagens** (4 na primeira rodada, 12 na segunda); 6 viraram as imagens de `originais/` e 10 ficaram em `estudos/`. O teto declarado no começo era de cerca de 10 imagens e foi ultrapassado na segunda rodada. Na terceira rodada, a da nova cara (13/12/2026), foram mais **9 imagens**, em dois lotes: o primeiro, com teto declarado de 8, foi usado inteiro (3 retratos de caminhos diferentes: risco lima, ponta de lápis e aros; mais 3 imagens da versão com ponta de lápis, descartada pelo dono; e o corpo e a folha de quatro expressões sem ela); o segundo, aberto para o pedido de expressões mais fortes, com teto de 6, parou na primeira imagem (o retrato), porque a geração seguinte foi barrada pela trava de gasto do ambiente. Das 9, 3 estão em `originais/` e 6 em `estudos/`. **Total até aqui: 25 imagens.** Qualquer geração nova depende de autorização do dono.
- **Recorte e limpeza** (por programa): o fundo foi tirado com `rembg` e depois limpo com `limpa()` em `cores.py`. O recorte automático escurece a cor de todo pixel semitransparente; a limpeza recupera a cor verdadeira, tira o cinza do fundo misturado na borda (inclusive na ponta de madeira e no grafite do lápis), fecha os brilhos dos olhos e o anel do lápis que ficavam vazados, remove as sobras de fundo entre as pinças, fecha o fio claro que sobrava entre as voltas da cauda, dá a cada pixel da borda a cor do pixel sólido logo ali dentro (para não sobrar fio claro em fundo escuro, inclusive na borda do olho de trás) e suaviza a borda do recorte. Onde o recorte automático errou de um jeito que nenhuma regra geral resolve, houve retoque pontual, conferido ampliado um a um: vãos de fundo que ficaram opacos (entre o corpo e a cauda, no centro da espiral, entre a cauda e a mão), pedaço do anel de metal comido, ciscos claros e uma sobra ao lado do lápis na pose Escondido. As expressões foram cortadas retas na base, sem o esfumado do recorte automático. Na nova cara, o recorte automático falhou nos bustos (comeu o pescoço e a boca do retrato e os ombros de duas expressões); o retrato e as quatro expressões foram recortados pela cor do fundo cinza (`recorte_por_cor.py`), e só o corpo inteiro usou o recorte automático com a limpeza. O critério do recorte por cor saiu de medidas: o cinza do fundo não tem cor nenhuma, e as partes claras do personagem que encostam nele (espinhos creme do papo, contas do capacete, brilho do focinho) têm um pouco de cor; por isso é fundo só o que é cinza sem cor, tem a luminosidade do fundo e está ligado à borda da imagem. Na folha de expressões, cada busto é separado sozinho (as pontas dos capacetes de baixo invadem a fileira de cima) e a base é cortada reta. Onde o fundo entra em cunha entre os espinhos do papo (retrato e Comemorando), o halo claro do fundo pega um pouco da cor dos espinhos e escapava desse critério; nessas caixas, o que é quase sem cor e está colado ao fundo também é recortado. Os quatro bustos saem com a mesma altura (a do mais curto, contada do topo), para ficarem lado a lado na mesma escala em que o gerador os desenhou. **Retoques da nova cara**, conferidos ampliados em fundo claro e escuro. Os do retrato, das expressões e os mais recentes do corpo inteiro estão em `nova_cara.py` e se refazem rodando o programa; os três primeiros passos do corpo inteiro (recorte automático, limpeza e o globo creme do olho pintado de verde) foram feitos antes de o programa existir e estão guardados prontos em `originais/adulto-corpo-recortado.png`. Nas expressões, o branco em volta da íris (nos olhos da frente de três delas e nos olhos de trás do Explicando e do Pensando) saiu fechando a pálpebra em volta da íris (`retoque_olho.py`): cada pixel do branco recebe a pele da pálpebra que está do outro lado da beirada, copiada espelhada, no tamanho original e com as escamas dela; a sombra que a pálpebra fazia sobre o branco continua no lugar, e os pixels mistos da borda trocam só a parte de branco que têm. A pele copiada é só a pele verde da pálpebra; o que ainda sobra claro e sem verde colado ao remendo (bege, cáqui) recebe a pele verde ao lado, e os pixels meio transparentes do contorno ficam com a cor do corpo. A pupila, os brilhos e o âmbar ficam como estão; da íris muda só a fileira de pixels de fora, do lado onde havia branco, porque ali o âmbar vinha misturado com o branco (medido: de 28 a 36 pixels por olho, nenhum a 2 px ou mais para dentro da íris). Fora da íris mudam o branco e a faixa estreita em volta dele (quase toda a até 2 px; onde havia sobra clara ou pixel de contorno, até 4,5 px, medido), e a beirada antiga da abertura fica como uma dobra a mais da pálpebra. Dois caminhos anteriores foram abandonados: esticar a pálpebra até a íris deixava riscos e entalhes, e alongar a íris até a beirada do branco deixava estrias e o olho em forma de amêndoa. Ainda nas expressões, dois retoques pequenos: os calombos claros no canto da boca do Explicando, que lembravam dentes, receberam a cor do fundo escuro da boca, lida logo acima e ao lado deles (a ponta da língua e o brilho dela ficam); e um brilho branco na fenda do olho fechado de trás do Comemorando recebeu a cor da vizinhança. No retrato, duas cunhas marrom-acinzentadas entre a íris e a pálpebra viraram dobra verde, junto com o resto bege da ponta delas (o aro escuro da íris, que encosta nas cunhas, fica de fora pela luminosidade); a luz de recorte quase branca que o gerador pôs por fora da beirada do capacete, dos espinhos das costas e do focinho, e que em fundo escuro virava um fio branco em volta do personagem, foi cortada: a faixa de 3 a 4 px fica transparente e o contorno passa a ser o das próprias contas e espinhos, que têm cor e ficam inteiros, com os brilhos deles. A profundidade do corte é medida em cada ponto do contorno e as falhas curtas são fechadas com a dos vizinhos, para a linha não deixar dentinhos; na beirada nova, os pixels de passagem ficam com a cor da peça logo atrás. As sobras de fundo cinza no vão entre os espinhos das costas saem no mesmo passo. (A primeira tentativa, pintar a faixa com a cor da peça, foi abandonada: deixava uma faixa oliva lisa no lugar das contas e um fio claro dentro dos espinhos.) E a ponta do capacete, que o gerador encostou na borda de cima da imagem, ganhou 3 linhas vazias em cima e deixou de terminar em corte seco. No corpo inteiro: a cor do original voltou às contas do capacete e das cristas e à beirada da mão sobre o lápis, que a limpeza do recorte automático tinha borrado por dentro; o contorno marrom do globo do olho virou dobra verde da pálpebra; o olho de trás foi recortado de novo pela cor do fundo, com a cor de cada pixel da borda descontada do fundo misturado nele; o fio creme de 1 px que ainda sobrava por fora do traço marrom, num trecho do contorno desse olho, foi cortado como a luz de recorte do retrato, e o contorno ali passou a ser o traço marrom; os fios claros entre as voltas da cauda foram fechados e os pontinhos de brilho sobre os vincos da espiral, apagados; a ponta do grafite e a base do anel de metal, peças cinza sobre fundo cinza que o recorte automático deixava em degraus, foram recortadas de novo pela luminosidade do original: só as duas fileiras de pixels junto do fundo podem ficar meio transparentes, cada uma na medida em que está entre o claro do fundo ao lado e o tom da peça logo atrás dela, e o brilho da peça fica opaco (a base do anel acompanha o original, que já tem meio pixel de ondulação); e dois furos de 1 px meio transparentes no meio do corpo, um deles numa conta do capacete, foram fechados. No olho da frente do corpo inteiro o fechamento da pálpebra por cópia espelhada não foi usado (o globo creme já vinha pintado de verde na base guardada); ele continua com a dobra, declarada como estudo.
- **Cor** (por programa): igualação do tom de verde entre as imagens (o gerador entrega um verde um pouco diferente a cada vez), garras em tom de osso (no herói e na pose Alcançando, com o contorno de cada garra marcado à mão), troca por matéria, humor e camuflagem.
- **Revisão.** Revisores independentes (outros agentes, que não fizeram o trabalho) conferiram imagens, pranchas e textos, em rodadas. A primeira rodada separou o que é padrão final do que é estudo. A segunda apontou defeitos de acabamento, todos corrigidos por programa, sem gerar imagem nova: fio claro e furos na espiral da cauda, franja cinza na ponta do lápis, anel do lápis e brilho do olho vazados, borda serrilhada, olho de trás incompleto na imagem só dos olhos, contorno em volta das manchas e base esverdeada das garras nas trocas de cor, manchas e garras que não sumiam na camuflagem, e setas da prancha 1 fora do alvo. A terceira ampliou cada imagem nos dois temas e apontou o que restava, também corrigido sem gerar imagem nova: garras que pegavam a cor da matéria nas trocas de cor, remendo rosa no lápis das camuflagens, serrilhado onde o pé passa na frente do lápis, textura perdida na pele pálida do Dormindo, defeitos de recorte em sete estudos, fio claro em volta do recorte em fundo escuro (inclusive no olho de trás), fio cinza nas bordas das pranchas, a seta das manchas e a do sorriso, fileiras de altura diferente na prancha 4 e textos que não batiam com as imagens. A quarta confirmou esses pontos e listou acertos finos, corrigidos em seguida: rótulos da prancha 4 fora da fonte dos títulos, uma sobra de fundo no estudo Em dúvida, a sombra entre o anel e o corpo do lápis pegando a cor da matéria, um aro claro de 1 px em volta do olho na camuflagem, garras virando placa lisa na camuflagem, base tracejada do lápis no Passo lento, borda do lápis do herói em degraus, lápis das poses em alturas diferentes na prancha 3 e a medida das cores da tabela "Camadas de cor". A quinta não achou defeito grave e listou acertos pequenos, também corrigidos: rótulos das setas da prancha 1 fora da fonte dos títulos, uma palavra sozinha na última linha do cartão de cores, um arco vazado em cima da cauda no Dormindo, a fresta entre o braço e a barriga que virava entalhe na base do Em dúvida, a borda de cima do lápis tracejada no Passo lento, um cisco na cauda do Escondido, pixels claros entre as pontas do papo e entre os feixes da mão do herói, o contorno do olho em degraus na camuflagem e o alinhamento do lápis do Alcançando com os vizinhos na prancha 3 (agora pela base do lápis). Uma confirmação curta, por outro agente, checou esses acertos um a um; o que ela ainda apontou (o alinhamento do Alcançando, o contorno do olho no tema claro, o vinco do Dormindo, a sombra do Em dúvida e a folga da cauda do Dormindo no cartão) também foi ajustado. **Na nova cara (prancha 5)**, uma revisão independente listou 28 defeitos e 6 suspeitas, corrigidos sem gerar imagem nova: branco em volta da íris em três expressões e no corpo inteiro; recorte que comia as partes claras da borda (focinho, espinhos do papo, contas do capacete) e cortava as pontas dos capacetes na folha de expressões; fio claro na cauda e olho de trás manchado no corpo inteiro; quadro do retrato fora do centro e com a borda sumindo atrás da imagem; setas do sorriso e do olho de trás fora do alvo; rótulos menores que os da prancha 1; legendas desalinhadas, linhas órfãs e cartões com espaço vazio; e textos que não batiam com a imagem (a crista que subia e descia, "em pé", "mão"). Ficaram como estão, por já virem assim do gerador: um risco amarelado na testa do corpo inteiro e um ponto escuro na pálpebra dele. Uma segunda revisão independente da prancha 5 listou mais 27 defeitos e 8 suspeitas, também tratados sem gerar imagem nova: branco ainda à mostra nos olhos de trás de duas expressões e marcas do primeiro retoque nos olhos da frente (o retoque foi refeito por outro método); duas cunhas marrons no olho do retrato; contorno engrossado no olho de trás do corpo inteiro; sobras claras entre os espinhos do papo; ponta do capacete do retrato em corte seco; bustos em escalas diferentes; a linha de baixo da prancha, que tinha cartões e medidas que não existem nas pranchas 1 a 4 (a prancha foi reorganizada só com os componentes delas: ficha, cartão de texto, cartão de imagem e nota); o ponto do rótulo do sorriso em cima da língua; palavras quebradas e linhas órfãs; e diferenças entre os estudos e o retrato que a prancha não declarava (agora estão na nota). Um ponto não foi alterado, com o motivo: o quadro do retrato não casa com as colunas de baixo porque é o herói centrado com rótulos dos dois lados, como na prancha 1. Uma terceira revisão independente da prancha 5 confirmou a estrutura, as medidas, os rótulos e os textos e listou 13 defeitos e 8 suspeitas, tratados sem gerar imagem nova: nos olhos retocados, a íris alongada tinha estrias, emendas e forma de amêndoa, e nos olhos de trás o retoque apagava a beirada da pálpebra (o método foi trocado: agora a pálpebra fecha em volta da íris, que fica do tamanho e do formato em que foi desenhada); franja branca no contorno do retrato em fundo escuro; contas do capacete borradas, ponta do grafite e base do anel de metal em degraus e pontinhos claros na cauda do corpo inteiro; restos claros entre os espinhos do papo do Comemorando e na ponta de uma cunha do olho do retrato; o "No site" do cartão Corpo inteiro mais baixo que os outros; o Comemorando apertado no cartão; os rótulos da direita 3 unidades mais longe do quadro que os da esquerda; Antes e Agora em escalas diferentes; diferenças dos estudos que a nota não citava (íris sem o aro escuro, narina em anel, espinhos da nuca menores); e frases deste arquivo que não batiam com o que o programa faz. Uma quarta revisão independente conferiu esses 13 pontos: 8 estavam resolvidos e 5 não, quatro deles porque o conserto tinha criado um defeito novo. Tudo foi refeito sem gerar imagem nova: o retoque das cunhas do retrato comia dois trechos do aro escuro da íris (agora o aro fica de fora e voltou a ser o do original); a luz de recorte do retrato, que tinha sido pintada com a cor da peça, apagava as contas da beirada do capacete e deixava um fio claro dentro dos espinhos (agora é cortada); sobras de fundo cinza no vão entre os espinhos das costas; uma faixa bege no olho de trás do Explicando e um fio cáqui no do Pensando (o retoque passou a copiar só pele verde); o fio creme do olho de trás do corpo inteiro, que tinha virado borda marrom-alaranjada; franja clara e fenda na ponta do grafite em fundo escuro; os calombos do canto da boca do Explicando, que continuavam à mostra; um furo de 1 px numa conta do capacete do corpo inteiro; a frase "a íris não foi tocada", que não era verdade (a fileira de fora da íris muda; o texto agora diz quanto); a nota da prancha, que dava a íris sem aro escuro também ao corpo inteiro; uma regra de estilo sem efeito; e os cartões da linha de baixo da prancha 5, que tinham painel e imagem maiores que os da prancha 2 (voltaram às mesmas medidas: painel de 244 e imagem de 226). Ficam como estão, declarados: na linha do meio da prancha 5, as duas colunas de 250 px do Antes e do Agora e as larguras de 94% e 84,7% das imagens, que existem só ali, para os dois retratos aparecerem na mesma escala; e a base do anel de metal do lápis, que no original do gerador já tem meio pixel de ondulação.
- As pranchas usam as cores, as fontes e as medidas do site (papel creme quadriculado, cartões lisos com borda de 1 px e canto 14, Inter Tight nos títulos, Familjen Grotesk nos textos, nome da matéria em Dancing Script, matérias na ordem das listas do site).

## Limites desta etapa

- **Não é um modelo 3D.** São imagens. A igualdade do personagem entre uma imagem e outra vem da descrição fixa (`prompts.md`) e da igualação de cor. Entre o herói, o retrato e a pose Alcançando ela é boa; em detalhes pequenos (número de pontas da crista, desenho exato das faixas, tamanho do lápis em relação ao corpo) ainda há variação.
- **Estudos fora do padrão.** Estão listados em duas tabelas: a da nova cara (em "A nova cara", trecho "O que é final e o que é estudo na nova cara") e a da versão filhote ("O que é final e o que é estudo (versão filhote, pranchas 1 a 4)").
- **Tamanho.** O herói, o retrato e a pose Alcançando têm cerca de 1000 px. Na nova cara, o retrato tem 918 × 1027 px e o corpo inteiro 941 × 950 px; as quatro expressões são estudos de 339 a 387 px de largura por 453 px de altura. Os estudos da versão filhote são menores: as expressões têm de 380 a 470 px de largura, as poses de 200 a 630 px, e as vistas cerca de 790 px de altura. Servem para aprovar a ideia, não para uso grande no site.
- **Contraste em duas matérias.** Em Filosofia e Sociologia (pele amarela) e em Física (pele laranja), a íris âmbar e o lápis amarelo ficam próximos da cor da pele e se destacam menos. Se o dono quiser, dá para escurecer um pouco a íris só nessas duas.
- **Animação.** Para animar com qualidade (virar a cabeça, andar, enrolar a cauda), o caminho é um modelo 3D de verdade feito a partir destas pranchas, ou um gerador que aceite a imagem dele como referência. Isso tem custo e só começa com aprovação do dono.

## Direito de uso

- A imagem de referência enviada pelo dono é de um camaleão de desenho que lembra muito um personagem de filme conhecido (o Pascal, de "Enrolados", da Disney). Ela foi usada só como direção de clima (camaleão verde, 3D, simpático, num galho).
- O mascote do Aprendice **não parte daquele desenho**: foi construído do zero a partir da espécie real, com marcas próprias que o identificam: capacete alto de três cristas, olhos em torre sem branco, pele de grânulos com faixas, as três manchas em linha e o lápis como galho. A nova cara, adulta, fica ainda mais longe dele, e também não parte de nenhum outro camaleão de filme: é a espécie real, sem roupa nem acessório. Todos os textos de geração pedem um personagem original, não baseado em nenhum personagem existente.
- Imagem gerada por IA: vale conferir os termos de uso comercial do Figma AI e, antes de lançar o mascote como marca, fazer uma busca de marcas parecidas. A decisão de publicar é do dono.

## Próximos passos (dependem do dono)

1. Dizer se o rosto novo (prancha 5) é o caminho, ou o que mudar nele.
2. Autorizar a geração que falta para fechar a nova cara: até **6 imagens** no Figma (uma folha com seis expressões mais fortes, o corpo inteiro com o olhar raiado, e até 4 repetições se alguma sair fora da ficha).
3. Com o rosto aprovado, autorizar a rodada que leva o personagem novo para as pranchas 1 a 4: expressões, poses e vistas refeitas uma a uma, em tamanho cheio (cerca de 18 imagens, como já estava previsto para a versão filhote). As cores por matéria, o humor e a camuflagem saem por programa, sem gerar imagem.
4. Escolher o nome.
5. Escolher quais ideias de interação entram no site.
6. Só então planejar a animação.
