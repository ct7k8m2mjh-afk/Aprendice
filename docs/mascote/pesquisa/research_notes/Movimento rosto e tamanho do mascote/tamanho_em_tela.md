# Tamanho em tela do mascote e tamanho mínimo para o rosto e a expressão ficarem legíveis

Como ler estas notas. Cada item traz uma etiqueta que diz de onde vem o número:

- **[ESTUDO]** resultado de pesquisa científica publicada.
- **[DOC]** documentação oficial de produto, norma ou sistema de design (é regra da casa, não é evidência de que funciona melhor).
- **[MEDIDO]** medição feita por mim nesta pesquisa, em 24/12/2026: página pública aberta sem conta no Chrome 158 sem interface, janela de 1280 × 800, 1440 × 900 e 390 × 844 px, densidade 1; tamanho lido do elemento na página (`getBoundingClientRect`) e conferido na captura de tela. Onde diz "aprox.", o valor foi lido na captura, com erro de cerca de 5 px.
- **[PRÁTICA]** convenção de mercado, sem estudo por trás.
- **[OPINIÃO]** opinião de autor ou de fabricante.
- **(resumo do buscador)** o número apareceu no resumo da busca, mas a página não abriu para conferência (erro 403 ou redirecionamento). Tratar como não confirmado.

Tudo aqui vale para site visto em computador hoje (2026), salvo aviso. Os estudos de percepção usam rostos humanos de frente; não achei estudo com personagem animal de perfil. As medidas do camaleão (seções "Inferências") foram tiradas do arquivo do projeto `docs/mascote/animacao/parado.png` (1120 × 592 px), não da web.

## 1. Tamanhos medidos ou documentados de mascotes e assistentes em tela

### Takeaway
Nos produtos medidos, o personagem que fala ao lado do conteúdo tem de 77 a 150 px de largura (6% a 12% da largura de uma tela de 1280 px), o mascote de página vazia ou de erro tem cerca de 200 px, e o de abertura tem de 420 a 550 px (33% a 43% da largura, cerca de metade da altura). Os assistentes históricos de canto cabiam em um quadro de 124 × 93 a 128 × 128 px, e os botões de canto de hoje medem 48 a 64 px.

### Cited Findings

Assistentes históricos de computador

- [DOC] A documentação do Microsoft Agent fixa o quadro do personagem: "Frame size should typically be no larger than 128 x 128 pixels." e justifica: "The 128 x 128 frame size makes reasonable tradeoffs with the space the character will occupy on the screen. Your application can scale a character at run time." — [Animations, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/animations)
- [DOC] Na mesma página: a animação típica tem cerca de 14 quadros "so that it plays for no more than six seconds", para o personagem parecer atento ao usuário; cada quadro dura no mínimo 10 centésimos de segundo; a animação de retorno à pose neutra tem 2 a 4 quadros. — [Animations, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/animations)
- [DOC] Regras de desenho para o tamanho pequeno, na mesma página: evitar suavizar a borda de fora ("your character may appear on top of a variety of colors"), evitar "gaps or single-pixel elements and details", e "Two-dimensional characters with simple shapes and features can sometimes be as effective as (or more effective than) highly rendered characters." — [Animations, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/animations)
- [MEDIDO, em arquivo de terceiros] Tamanho do quadro de cada personagem nos mapas de sprites do projeto comunitário clippy.js (cópia dos personagens originais; não é documento da Microsoft): Clippy 124 × 93 px; Links, Genius, F1 e Rocky 124 × 93; Merlin e Genie 128 × 128; Rover 80 × 80; Peedy 160 × 128; Bonzi 200 × 160. Campo `framesize` de cada `agent.js`. — [clippy.js, agents/Clippy/agent.js](https://raw.githubusercontent.com/clippyjs/clippy.js/master/agents/Clippy/agent.js)
- O Assistente do Office surgiu no Office 97; no Office 2000 passou a usar o Microsoft Agent e os personagens deixaram de ficar "enclosed within a boxed window"; veio desligado por padrão no Office XP e foi retirado no Office 2007. A crítica citada é de comportamento ("intrusive and annoying", interrompia e não ajustava a dica à situação), não de tamanho; Alan Cooper chamou o rosto de "annoying interloper". — [Office Assistant, Wikipedia](https://en.wikipedia.org/wiki/Office_Assistant)

Personagem que fala ao lado do conteúdo (medido)

- [MEDIDO] Duolingo, fluxo de boas-vindas no navegador, tela "Hi there! I'm Duo!": o corpo verde de Duo mede 150 × 136 px, sozinho no centro da tela (11,7% da largura e 17% da altura em 1280 × 800). A caixa do desenho mede 216 × 162 px. As pupilas têm 15 px de largura e 23 a 27 px de altura. — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO] Mesmo fluxo, telas de pergunta com lista de opções: Duo fica no alto à esquerda da coluna de conteúdo, com o corpo em 77 × 87 px (caixa de 140 × 105 px, com a sombra). São 6% da largura e 10,9% da altura em 1280 × 800. As pupilas têm 9 × 15 px. Os cartões de opção ao lado medem 364 × 76 px, com ícones de 40 × 40 px. — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO] Primeira questão da primeira lição, sem conta ("Which one of these is 'cat'?"): não há mascote na tela. A coluna da questão tem cerca de 600 px, os três cartões de resposta medem cerca de 194 × 252 px e a única ilustração de personagem está dentro dos cartões (cerca de 140 px). Vi só esse tipo de questão. — [duolingo.com/lesson](https://www.duolingo.com/lesson)
- [MEDIDO, aprox.] GitHub, página de erro 404: a cena inteira mede 790 × 269 px em 1280 e em 1440; o Octocat ocupa cerca de 185 × 225 px (14,5% da largura e 28% da altura em 1280 × 800) e fala por um balão de cerca de 252 × 135 px. — [github.com, página 404](https://github.com/this-page-does-not-exist-404-test)

Página vazia, erro e abertura (medido)

- [MEDIDO] Duolingo, página de erro 404: a coruja mede 200 × 203 px em 1280 e em 1440 (15,6% e 13,9% da largura; 25,3% e 22,5% da altura) e 135 × 137 px em 390 (34,6% da largura). — [duolingo.com/errors/404.html](https://www.duolingo.com/errors/404.html)
- [MEDIDO] Duolingo, página inicial: a ilustração de abertura (Duo com outros personagens) mede 424 × 424 px em 1280 e em 1440 (33,1% e 29,4% da largura; 53% e 47,1% da altura) e 273 × 273 px em 390 (70% da largura; 32,3% da altura). Dentro dela, Duo ocupa cerca de 170 × 130 px. As ilustrações das seções abaixo medem 530 × 530 px no computador e 345 × 345 px no celular. O logotipo fixo do topo mede 179 × 42 px. — [duolingo.com](https://www.duolingo.com/)
- [MEDIDO] TunnelBear, página inicial: o urso de abertura mede 550 × 408 px em 1280 (43% da largura; 51% da altura) e 340 × 252 px em 390 (87,2% da largura; 29,9% da altura). É um recorte: só o topo da cabeça, os olhos e uma pata aparecem por trás da borda da seção. — [tunnelbear.com](https://www.tunnelbear.com/)
- [MEDIDO] Discord, página inicial em 1280: o personagem Wumpus mede 176 × 138 px (13,8% da largura; 17,2% da altura) e a figura humana ao lado, 156 × 222 px. — [discord.com](https://discord.com/)

Personagem e botão de canto (medido)

- [MEDIDO] TunnelBear: na barra de aviso de cookies, presa ao rodapé, o urso aparece como busto dentro de um círculo de 100 × 100 px, no canto de baixo à esquerda (7,8% da largura e 12,5% da altura em 1280 × 800); a barra tem cerca de 112 px de altura. — [tunnelbear.com](https://www.tunnelbear.com/)
- [MEDIDO] Botões de conversa presos ao canto de baixo à direita, em 1280 × 800: Intercom 48 × 48 px, a 20 px das bordas; Zendesk 64 × 64 px, a 16 px; tawk.to 64 × 60 px, a 20 px. — [intercom.com](https://www.intercom.com/), [zendesk.com](https://www.zendesk.com/), [tawk.to](https://www.tawk.to/)
- [DOC] (resumo do buscador) Intercom: no computador, a margem do botão pode ser de 20 px ou mais; valores abaixo de 20 px são ignorados; o botão padrão não pode ser aumentado; no celular a posição é fixa. — [Messenger FAQs, Intercom](https://www.intercom.com/help/en/articles/6612597-messenger-faqs)

Tamanhos de ilustração nos sistemas de design (regra da casa)

- [DOC] GitLab Pajamas define quatro quadros: grande 288 × 288 px (divulgar função nova), médio 144 × 144 px (página vazia e erro), pequeno ou "spot" 72 × 72 px (faixas e pouco espaço), extra pequeno 36 × 36 px (peça de uma composição maior). — [Illustration, GitLab Pajamas](https://design.gitlab.com/product-foundations/illustration)
- [DOC] Atlassian, componente de página vazia: largura do texto de 464 px (padrão) ou 304 px (estreito); "This component is optimized for spot illustrations."; "Don't resize spot heroes or other larger illustrations to fit a smaller space."; a ilustração é opcional e deve sair quando há outros visuais competindo na tela ou quando o espaço é pequeno demais. — [Empty state, Atlassian Design](https://atlassian.design/components/empty-state/usage)
- [DOC] IBM Carbon: pictograma (desenho maior que ícone) tem "the minimum being 48px"; "Don't use pictograms as a replacement for UI icons". — [Pictograms, Carbon](https://carbondesignsystem.com/elements/pictograms/usage/)
- [DOC] (resumo do buscador) SAP Fiori: ilustração L de 160 × 160 px para diálogos, S de 128 × 128 px para cartões médios, XS de 45 × 45 px para pouco espaço vertical. — [UX Illustrations, SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/visual/ux-illustrations)
- [DOC] (resumo do buscador) Salesforce Lightning, página vazia: recipiente de 366 px ou mais leva ilustração de 304 px de largura; de 256 a 365 px, ilustração de 184 px; nos menores, nenhuma. — [Empty State, Salesforce](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-empty-state.html)
- [DOC] (resumo do buscador) Sprout Social Seeds: ilustração de página vazia recomendada em 400 × 240 px; conteúdo com no máximo 400 px de largura. — [Empty state, Seeds](https://seeds.sproutsocial.com/components/empty-state/usage/)

### Inferences

Parte da tela ocupada (área do elemento dividida pela área da janela de 1280 × 800 px; conta minha sobre os números acima):

| Lugar | Exemplo | Tamanho (px) | Parte da área |
|---|---|---|---|
| Botão de canto | Intercom | 48 × 48 | 0,2% |
| Botão de canto | Zendesk | 64 × 64 | 0,4% |
| Ao lado do balão, tela de pergunta | Duo pequeno | 77 × 87 | 0,7% |
| Busto no canto | urso do TunnelBear | 100 × 100 | 1,0% |
| Sozinho no centro, falando | Duo grande | 150 × 136 | 2,0% |
| Personagem na cena de abertura | Wumpus do Discord | 176 × 138 | 2,4% |
| Erro 404 | coruja do Duolingo | 200 × 203 | 4,0% |
| Erro 404 | Octocat do GitHub | 185 × 225 | 4,1% |
| Abertura | ilustração do Duolingo | 424 × 424 | 17,6% |
| Abertura | urso do TunnelBear | 550 × 408 | 21,9% |

- O quadro do Clippy (124 × 93 px) ocuparia 2,4% de uma tela de 800 × 600 e 1,5% de uma de 1024 × 768 (conta minha; não achei fonte para a resolução típica da época). O quadro de 128 × 128 do Microsoft Agent daria 2,1% em 1024 × 768. Ou seja, o assistente de canto mais criticado da história ocupava de 1,5% a 2,4% da tela, a mesma faixa do Duo que fala sozinho no centro. O tamanho não era o problema dele.
- Formam-se quatro degraus de tamanho, cada um com cerca de duas a cinco vezes a área do anterior: canto (0,2% a 1%), ao lado do conteúdo (0,7% a 2,4%), página vazia ou erro (cerca de 4%), abertura e comemoração (18% a 22%).
- Para as telas do site (menu lateral de 240 px, sobram 1040 px de conteúdo em 1280 e 1200 px em 1440), os degraus equivalem a: canto 48 a 100 px; ao lado de um balão 77 a 150 px; página vazia, erro ou login 144 a 304 px; abertura e comemoração 424 a 550 px. São faixas observadas, não regra provada.
- Os sistemas de design ligam o tamanho ao recipiente e não à tela (Salesforce e SAP citam a largura do cartão ou do diálogo). Isso combina com o site, que mostra o conteúdo em cartões.

### Gaps
- Não medi telas internas que exigem conta (trilha do Duolingo, fim de lição, comemoração de sequência, questão com personagem e balão). A comemoração só tem os números das páginas de abertura como aproximação.
- Não achei documento oficial com o tamanho em tela do Assistente do Office 97 nem do BonziBuddy; os números vêm dos mapas de sprites de um projeto comunitário.
- Não confirmei em fonte primária o tamanho do botão flutuante do Material 3 (aparece como 56 dp e 96 dp em fontes secundárias) nem os valores de SAP, Salesforce e Sprout (as páginas bloquearam o acesso).
- Não achei guia de marca que publique tamanho em tela de mascote dentro do produto (Duolingo, Mailchimp, Reddit, Discord). O site de design do Duolingo hoje redireciona para o blog.
- Não medi produtos brasileiros de estudo com mascote.

## 2. Tamanho mínimo para um rosto e uma emoção ficarem legíveis

### Takeaway
Em rostos humanos, a alegria é a emoção que mais resiste ao tamanho pequeno: ainda é reconhecida em 98% das vezes com o rosto reduzido a 20 px de largura por 30 px de altura, e cai para 70% com 10 × 15 px; tristeza, raiva, medo e nojo se perdem bem antes. Na prática dos produtos, o menor personagem que fala tem pupila de 9 px e olho de cerca de 17 px de largura, e a regra do emoji exige que o desenho se distinga em 18 × 18 px.

### Cited Findings

Quantos pixels o rosto precisa ter

- [ESTUDO] Du e Martinez (2011), "The resolution of facial expressions of emotion", Journal of Vision 11(13):24. Fotos de rosto "cropped around the face" em cinco resoluções: 240 × 160, 120 × 80, 60 × 40, 30 × 20 e 15 × 10 pixels (altura × largura), todas mostradas no mesmo tamanho na tela, "5.3° horizontally and 8° vertically". Acerto por emoção (acaso em cerca de 14%):

| Resolução (altura × largura) | Alegria | Surpresa | Tristeza | Raiva | Medo | Nojo | Neutro |
|---|---|---|---|---|---|---|---|
| 240 × 160 | 0,99 | 0,93 | 0,71 | 0,63 | 0,49 | 0,53 | 0,88 |
| 120 × 80 | 0,99 | 0,89 | 0,79 | 0,75 | 0,56 | 0,48 | 0,86 |
| 60 × 40 | 0,99 | 0,95 | 0,70 | 0,58 | 0,50 | 0,44 | 0,88 |
| 30 × 20 | 0,98 | 0,88 | 0,39 | 0,49 | 0,44 | 0,26 | 0,72 |
| 15 × 10 | 0,70 | 0,55 | 0,11 | 0,16 | 0,12 | 0,11 | 0,53 |

  — [Du & Martinez 2011, PMC3702732](https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732)
- [ESTUDO] Conclusões do mesmo artigo: o reconhecimento "is only impaired in practice when the image resolution goes below 20 × 30 pixels"; na resolução mais baixa "recognition is no longer possible"; alegria e surpresa são as únicas que nunca são confundidas de forma consistente com outras; tristeza e raiva pioram à medida que a resolução cai; medo e nojo são mal reconhecidos em qualquer resolução. — [Du & Martinez 2011, PMC3702732](https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732)
- [ESTUDO] (resumo do buscador) Trabalho seguinte dos mesmos autores: alegria e surpresa são reconhecidas depois de exposições muito curtas, de 10 a 20 ms, mesmo em baixa resolução. — [PMC3604912](https://pmc.ncbi.nlm.nih.gov/articles/PMC3604912)
- [ESTUDO] Sinha, Balas, Ostrovsky e Russell (2006), "Face Recognition by Humans: Nineteen Results All Computer Vision Researchers Should Know About" (Proceedings of the IEEE 94(11); texto lido na versão preliminar "20 results"): Harmon e Julesz "found high recognition accuracies even with images containing just 16x16 blocks"; Yip e Sinha (2002) "found that subjects can recognize more than half of an unprimed set of familiar faces with image resolutions of merely 7x10 pixels, and recognition performance reaches ceiling level at a resolution of 19x27 pixels". Isso é reconhecer quem é (identidade), não a emoção. — [Sinha et al., versão preliminar](https://cs.utexas.edu/users/grauman/courses/spring2007/395T/papers/sinha_20results.pdf)
- [ESTUDO] No mesmo artigo, resultado 5: "Of the different facial features, eyebrows are amongst the most important for recognition." Motivos dados: "eyebrows appear to be very important for conveying emotions and other nonverbal signals" e "Because they tend to be relatively high-contrast and large facial features, eyebrows can survive substantial image degradations." — [Sinha et al., versão preliminar](https://cs.utexas.edu/users/grauman/courses/spring2007/395T/papers/sinha_20results.pdf)
- [ESTUDO] (resumo do buscador; autoria não conferida na página, o identificador aponta para Costen, Parker e Craw em Perception & Psychophysics) A identificação de rostos apoia-se numa faixa de "approximately 8-16 cycles per face". — [DOI 10.3758/BF03213093](https://doi.org/10.3758/BF03213093)

Tamanho na tela (ângulo visual)

- [ESTUDO] (resumo do buscador; texto completo fechado) Guo (2013), "Size-Invariant Facial Expression Categorization and Associated Gaze Allocation within Social Interaction Space", Perception 42(10): variando o tamanho do rosto para imitar distâncias "from arm's length to 5 m", o acerto e o tempo de resposta ficaram iguais em todos os tamanhos; nos rostos menores o olhar faz menos paradas, mais longas, e se concentra no centro do rosto. — [Guo 2013, SAGE](https://journals.sagepub.com/doi/abs/10.1068/p7552)
- [DOC] O px de CSS é definido por ângulo visual: "The reference pixel is the visual angle of one pixel on a device with a device pixel density of 96dpi and a distance from the reader of an arm's length."; "a reading distance of 71 cm (28 inches) results in a reference pixel of 0.26 mm". — [CSS Values and Units 4, W3C](https://www.w3.org/TR/css-values-4/#reference-pixel)

Emoji, avatar e ícone

- [DOC] O Unicode exige, em toda proposta de emoji, imagens "in two sizes: 18×18 and 72×72 pixels", porque "The small size of the images aids in illustrating if the image is distinctive enough at typical emoji sizes." — [Guidelines for Submitting Unicode Emoji Proposals](https://unicode.org/emoji/proposals.html)
- [DOC] Avatares do GitHub Primer: "Avatars start at 16px and increment by base-4 until 32px", depois de 8 em 8 até 48 px; "64px is the largest size in this scale"; o padrão é 20 px. — [Avatar, Primer](https://primer.style/product/components/avatar/)
- [DOC] Avatar do Fluent (componente React, lido no sistema CoreAI da Microsoft): tamanhos 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120 e 128 px; padrão 32. — [Avatar, CoreAI design system](https://microsoft.github.io/coreai-design-system/components/Avatar/)
- [DOC] Atlassian: o menor avatar tem 16 px e serve para metadado e menus suspensos; os grandes ficam para títulos de página e diretório de pessoas. — [Avatar, Atlassian Design](https://atlassian.design/components/avatar/examples)
- [DOC] Material Symbols: "Optical sizes range from 20dp to 48dp."; tamanho preferido de 24 px; "the stroke weight (thickness) changes as the icon size scales" para o desenho parecer o mesmo em cada tamanho. — [Material Symbols guide, Google Fonts](https://developers.google.com/fonts/docs/material_symbols)
- [MEDIDO] Menor personagem falante medido (Duo nas telas de pergunta): corpo de 77 × 87 px, pupila de 9 × 15 px, olho de cerca de 17 × 24 px (aprox.). No Duo grande (150 × 136 px): pupila de 15 px de largura, olho de cerca de 33 × 44 px (aprox.). — [duolingo.com/welcome](https://www.duolingo.com/welcome)

### Inferences

Como ler o estudo de Du e Martinez. As fotos foram mostradas sempre com 5,3° × 8°. Pelo px de referência do CSS (0,26 mm a 71 cm, o que dá cerca de 0,0213° por px, conta minha), isso equivale a cerca de 250 × 375 px de CSS. O estudo mede quanta informação o rosto precisa ter, não o menor tamanho em que ele pode ser mostrado. Para o menor tamanho só achei o estudo de Guo, que não viu perda dentro da distância de conversa. Se "rosto a 5 m" quer dizer um rosto real de 14 a 16 cm de largura (suposição minha), isso dá 1,6° a 1,8°, cerca de 75 a 86 px de CSS de largura à distância de leitura.

Pisos que saem dos estudos (rosto humano de frente):

- Abaixo de 10 × 15 px de rosto: nem alegria se lê bem (70%).
- 20 × 30 px de rosto: alegria (98%) e surpresa (88%) se leem; neutro cai para 72%; as emoções negativas viram ruído.
- 40 × 60 px de rosto: todas as emoções chegam ao nível que têm na foto grande.
- Identidade ("é ele") resiste mais: chega ao teto com 19 × 27 px.

Consequência para o rosto simpático: como alegria é a expressão que mais resiste ao tamanho pequeno, o rosto "feliz, disposto a ensinar" pode ser a expressão padrão em qualquer tamanho. Reações de erro, dúvida ou susto só devem ser usadas com o rosto grande; no tamanho pequeno elas se confundem entre si e precisam de apoio do corpo ou do balão.

Medidas do camaleão no quadro original (lidas por mim em `parado.png`, 1120 × 592 px, com grade de 20 px; erro de 3 a 5 px):

- Corpo inteiro (parte visível): 921 × 531 px, ou 82% da largura e 90% da altura do quadro.
- Cabeça, da ponta do capacete ao queixo e da nuca à ponta do focinho: cerca de 246 × 329 px. A cabeça tem 27% da largura do corpo.
- Bloco do rosto (olho e boca, sem o capacete): cerca de 230 × 195 px.
- Torre do olho (o cone com escamas em raio): cerca de 80 px de diâmetro. Íris: cerca de 31 px. Pupila: cerca de 19 px.
- Boca aberta (parte rosa): cerca de 103 px de largura por até 55 px de altura. Linha do sorriso, do canto à ponta do focinho: cerca de 195 px.
- Centro do olho em (858, 215) e da boca em (905, 312), segundo `laboratorio/mascote.js`: o olho fica a 77% da largura e 36% da altura do quadro; a boca, a 81% e 53%.

Quanto sobra do rosto em cada tamanho, mostrando o corpo inteiro (largura do quadro em px de CSS):

| Largura do quadro | Corpo | Bloco do rosto | Torre do olho | Íris | Pupila | Boca aberta |
|---|---|---|---|---|---|---|
| 1120 | 921 × 531 | 230 × 195 | 80 | 31 | 19 | 103 |
| 800 | 658 × 379 | 164 × 139 | 57 | 22 | 14 | 74 |
| 560 | 461 × 266 | 115 × 98 | 40 | 16 | 10 | 52 |
| 420 | 345 × 199 | 86 × 73 | 30 | 12 | 7 | 39 |
| 320 | 263 × 152 | 66 × 56 | 23 | 9 | 5 | 29 |
| 240 | 197 × 114 | 49 × 42 | 17 | 7 | 4 | 22 |
| 200 | 164 × 95 | 41 × 35 | 14 | 6 | 3 | 18 |
| 160 | 132 × 76 | 33 × 28 | 11 | 4 | 3 | 15 |
| 120 | 99 × 57 | 25 × 21 | 9 | 3 | 2 | 11 |
| 96 | 79 × 46 | 20 × 17 | 7 | 3 | 2 | 9 |

- O camaleão é um bicho comprido de cabeça pequena: a torre do olho tem só 8,7% da largura do corpo. Duo é quase só rosto. Para o olho do camaleão ficar do tamanho do olho do Duo pequeno (17 px), o corpo inteiro precisa de um quadro de 240 px; para igualar o Duo grande (33 px), cerca de 460 px.
- Piso do corpo inteiro com rosto ainda legível como "feliz", pelos estudos: quadro de cerca de 100 px (bloco do rosto com 20 px). Piso pela prática dos produtos: quadro de cerca de 240 px. Recomendo usar o segundo, porque o personagem é de perfil e tem textura realista, e os estudos usam rosto de frente.
- Piso do corpo inteiro para as emoções além da alegria: quadro de cerca de 200 a 290 px (bloco do rosto com 40 a 60 px).
- Ele não tem sobrancelha, que é o traço que mais resiste à redução. O que faz esse papel no desenho atual é a crista clara de escamas em arco sobre o olho e a linha clara do lábio: são os dois traços de maior contraste do rosto. A inclinação da crista e a curva do lábio são o que ainda se enxerga quando a pupila some. Hipótese a testar no laboratório.
- Em tela de densidade 1, o px de CSS (cerca de 1,3 minuto de arco à distância de leitura) já está perto do limite da visão normal, que costuma ser dado como 1 minuto de arco (dado geral, sem fonte nesta pesquisa). Por isso os pisos acima valem em px de CSS: a tela de densidade 2 deixa o desenho mais liso, mas não torna legível um olho de 4 px.

### Gaps
- Não achei estudo sobre o tamanho mínimo para ler expressão em personagem não humano, em personagem de perfil, nem em render 3D com textura.
- Não achei os tamanhos exatos (em graus) usados por Guo (2013); o texto completo é fechado.
- Não achei estudo que meça legibilidade de emoji ou avatar por tamanho; os números de emoji e avatar são regra de quem publica, não evidência.
- A faixa de 8 a 16 ciclos por rosto veio do resumo do buscador; não li o artigo.
- Não achei guia da Apple (HIG) com tamanho mínimo de rosto ou avatar.

## 3. Nível de detalhe: corpo inteiro, busto, só o olho

### Takeaway
As marcas não encolhem o mascote inteiro: trocam de desenho por faixa de tamanho. Abaixo de cerca de 48 px usam uma silhueta ou só a cabeça; de cerca de 77 a 150 px usam um personagem que é quase só rosto ou um busto; o corpo inteiro com cenário aparece de 200 px para cima. Para o camaleão, que tem cabeça pequena, isso dá três enquadramentos: só o olho (16 a 48 px), busto (64 a 200 px) e corpo inteiro (quadro de 240 px ou mais).

### Cited Findings
- [DOC] GitHub separa logotipo de mascote: "Don't use our illustration, mascots or Mona as a substitute for the logo."; a silhueta (Invertocat) "represents our mascot, the Octocat" e pode aparecer sozinha "in GitHub-owned environments or where the brand is already clearly established". — [Logo, GitHub Brand Toolkit](https://brand.github.com/foundations/logo)
- [MEDIDO] No próprio site do GitHub a silhueta do topo mede 32 × 32 px no computador e 24 × 24 px no celular; o Octocat ilustrado, de corpo inteiro, só aparece com cerca de 185 × 225 px, na página de erro. — [github.com, página 404](https://github.com/this-page-does-not-exist-404-test)
- [DOC] As peças oficiais do robô do Android oferecidas para baixar são só a cabeça: os arquivos se chamam `android-head_3D` e `android-head_flat`. — [Brand guidelines, Android Developers](https://developer.android.com/distribute/marketing-tools/brand-guidelines)
- [MEDIDO] Duolingo usa três desenhos de Duo conforme o tamanho: no logotipo fixo do topo (179 × 42 px), uma silhueta chapada, de uma cor, com os olhos vazados; nas telas de pergunta (77 × 87 px), um Duo que é quase só cabeça, com olhos grandes; na abertura (424 × 424 px), corpo inteiro em cena com outros personagens. — [duolingo.com](https://www.duolingo.com/), [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [OPINIÃO] (resumo do buscador) Sobre o ícone do aplicativo do Duolingo: "a closely cropped profile of his beaky face has also been used for the Duolingo app icon". — [Creative Bloq, 2019](https://creativebloq.com/news/duolingos-redesigned-mascot-is-a-hoot)
- [MEDIDO] TunnelBear usa dois recortes: busto em um círculo de 100 px no canto, e "espiando" na abertura (550 × 408 px, só o topo da cabeça, os olhos e uma pata). Em nenhum dos dois o urso aparece de corpo inteiro. — [tunnelbear.com](https://www.tunnelbear.com/)
- [DOC] GitLab define um desenho por faixa (288, 144, 72 e 36 px), cada uma com seu uso. — [Illustration, GitLab Pajamas](https://design.gitlab.com/product-foundations/illustration)
- [DOC] Atlassian proíbe encolher o desenho grande: "Don't resize spot heroes or other larger illustrations to fit a smaller space." — [Empty state, Atlassian Design](https://atlassian.design/components/empty-state/usage)
- [DOC] Carbon separa ícone de pictograma: o pictograma tem "the minimum being 48px" e não substitui o ícone. — [Pictograms, Carbon](https://carbondesignsystem.com/elements/pictograms/usage/)
- [DOC] Material Symbols muda a espessura do traço conforme o tamanho óptico (20 a 48 dp), em vez de só escalar. — [Material Symbols guide, Google Fonts](https://developers.google.com/fonts/docs/material_symbols)
- [DOC] Unicode: o desenho precisa se distinguir em 18 × 18 px, tamanho típico de emoji. — [Unicode Emoji Proposals](https://unicode.org/emoji/proposals.html)
- [DOC] Microsoft Agent: evitar "gaps or single-pixel elements and details" no personagem pequeno. — [Animations, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/animations)

### Inferences

Três enquadramentos tirados do mesmo vídeo (recortes do quadro de 1120 × 592 px; nenhum render novo e nenhuma parte inventada):

| Enquadramento | Recorte no quadro original | Onde usar | Tamanho na tela | O que se lê |
|---|---|---|---|---|
| Só o olho | cerca de 110 × 110 px em volta da torre do olho | marca pequena no menu, ao lado de um título, indicador de "ele está aqui" | 16 a 48 px | presença e direção do olhar; nenhuma emoção |
| Busto | cerca de 300 × 360 px (capacete, olho, boca, começo do pescoço) | ao lado de um balão, dentro de cartão, canto da tela | 64 a 200 px de altura | sorriso, piscada, boca falando |
| Corpo inteiro | quadro todo | página vazia, erro, login, fim de sessão, comemoração | quadro de 240 a 560 px de largura | gesto do corpo, cauda, braço, andar |

Quanto sobra do rosto no busto (recorte de 300 × 360 px; altura na tela em px de CSS):

| Altura do busto | Torre do olho | Íris | Pupila | Boca aberta |
|---|---|---|---|---|
| 48 | 11 | 4 | 3 | 14 |
| 64 | 14 | 6 | 3 | 18 |
| 76 | 17 | 7 | 4 | 22 |
| 96 | 21 | 8 | 5 | 27 |
| 128 | 28 | 11 | 7 | 37 |
| 150 | 33 | 13 | 8 | 43 |
| 200 | 44 | 17 | 11 | 57 |

- Um busto de 76 px de altura dá ao camaleão o mesmo olho do Duo pequeno (17 px); um busto de 150 px, o do Duo grande (33 px). A faixa de 96 a 128 px é o ponto de equilíbrio para falar ao lado de um balão.
- Só o olho: com 24 px, a torre fica com 17 px e a pupila com 4 px; com 16 px, a pupila fica com menos de 3 px. Abaixo de 24 px o olho vira um ponto: ainda marca presença, mas não mostra para onde olha.
- Limiares propostos, por coerência com os pisos da seção 2: trocar de corpo inteiro para busto quando o quadro disponível for menor que 240 px de largura; trocar de busto para só o olho quando a altura disponível for menor que 64 px. A troca deve seguir a largura do recipiente (cartão, menu, coluna), como fazem Salesforce e SAP, não a largura da tela.
- Cuidado com a textura realista: as escamas têm poucos pixels no quadro original e, muito reduzidas, tendem a virar ruído ou cintilar no vídeo. Nos tamanhos pequenos o que identifica o personagem é a silhueta (capacete, torre do olho, cauda enrolada) e as faixas de cor, não a escama. Hipótese minha, a conferir em tela.
- O exemplo do TunnelBear mostra um quarto enquadramento que não custa nada: o personagem grande e cortado pela borda de um cartão ou da seção ("espiando"). O rosto fica grande sem o corpo ocupar a tela.

### Gaps
- Não achei guia de marca que publique o limiar em px em que o mascote troca de corpo inteiro para cabeça. Os limiares acima vêm de medições e de contas, não de regra publicada.
- Não achei estudo que compare busto e corpo inteiro quanto à simpatia ou à leitura da expressão.
- A frase sobre o ícone do Duolingo vem de site de notícias de design, não do Duolingo.

## 4. Proporção entre o personagem e o conteúdo ao lado

### Takeaway
Nos exemplos medidos, o balão tem de 0,4 a 0,6 vez a altura do personagem, de 176 a 290 px de largura, uma ou duas linhas de texto e fica a 20 a 25 px dele, com a ponta voltada para a boca. Para o que fica preso na tela, o único limite com pesquisa de consumidor por trás é o dos anúncios fixos: mais de 30% da tela é rejeitado. As queixas registradas sobre assistentes antigos são de interrupção e de distração, não de tamanho.

### Cited Findings

Balão de fala (medido)

- [MEDIDO] Duolingo, Duo sozinho no centro: balão de uma linha com 176 × 51 px, acima do personagem (150 × 136 px), com ponta de cerca de 15 px para baixo; cerca de 25 px entre a base do balão e o topo da cabeça. Balão de duas linhas: 280 × 75 px, cerca de 30 letras por linha. Texto com cerca de 17 a 19 px (aprox.). — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO] Duolingo, tela de pergunta: balão de 290 × 52 px à direita de Duo (corpo de 77 × 87 px), alinhado à altura do rosto, ponta de cerca de 13 px para a esquerda; cerca de 20 px entre o corpo e a ponta do balão. No celular (390 px) o mesmo balão quebra em duas linhas e fica com 192 × 76 px; Duo não muda de tamanho. — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO, aprox.] GitHub, página 404: balão de cerca de 252 × 135 px com três linhas de texto de cerca de 26 px, à esquerda do Octocat (cerca de 185 × 225 px), com a ponta na altura da boca. — [github.com, página 404](https://github.com/this-page-does-not-exist-404-test)
- [DOC] Microsoft Agent: a largura do balão é definida em letras por linha no editor do personagem (esta parte, pelo resumo do buscador); o personagem só fala no último quadro de uma animação ("A character cannot speak while animating"); o usuário pode mudar a fonte e desligar o balão ("you cannot assume that the word balloon's state remains constant because the user can turn the word balloon off"). — [Animations](https://learn.microsoft.com/en-us/windows/win32/lwef/animations), [Characters](https://learn.microsoft.com/en-us/windows/win32/lwef/characters), [The Balloon Object, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/the-balloon-object)
- [DOC] Microsoft Agent, sobre a boca: "A character may appear less intelligent, likable, or honest if its mouth movement is not reasonably synced with its speech." O editor previa sete posições de boca. — [Animations, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/animations)
- [PRÁTICA] (resumo do buscador) Largura máxima de dica flutuante em sistemas de design: 240 px no Carbon (dica interativa) e no sistema de Tallinn; 272 px no ServiceTitan; 280 px no Mesa; 320 px no da Toyota. — [Tooltip, Carbon](https://carbondesignsystem.com/components/tooltip/style/)

Quanto da tela um elemento preso pode ocupar

- [ESTUDO, sobre anúncios] O padrão Better Ads, que saiu de pesquisa com consumidores, reprova o anúncio fixo grande no computador: "this static, immobile sticky ad takes up more than 30% of the screen's real estate". Também reprova anúncio que surge por cima do conteúdo e vídeo que toca som sozinho. — [About desktop ad experiences, Google](https://support.google.com/webtools/answer/7129127?hl=en), [Initial Better Ads Standards, IAB](https://www.iab.com/news/coalition-better-ads-releases-initial-better-ads-standards-desktop-mobile-web-north-america-europe)
- [OPINIÃO de especialistas] Nielsen Norman Group sobre cabeçalho fixo: ele deve ocupar "the smallest amount of space that still provides appropriately readable text"; exemplos de proporção entre conteúdo e moldura: "a 13:1 content-to-chrome ratio" (bom) contra "a miserly 2:1" (ruim); "Animation is often disruptive, distracting, and annoying for users, so aim to use it only minimally"; quando houver entrada animada, "a slide-in animation that is roughly 300–400ms long"; o fixo precisa ser opaco e não pode cobrir o conteúdo. — [Sticky Headers: 5 Ways to Make Them Better, NN/g](https://www.nngroup.com/articles/sticky-headers/)
- [DOC] WCAG 2.2, critério 2.4.11 (nível AA): "When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content."; conteúdo persistente "such as a chat window" pode falhar. — [Understanding SC 2.4.11, W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- [MEDIDO] Margem dos botões de canto: 16 a 20 px das bordas. — [intercom.com](https://www.intercom.com/), [zendesk.com](https://www.zendesk.com/)

Queixas sobre assistentes antigos

- O Assistente do Office foi criticado como "intrusive and annoying"; interrompia e não ajustava a ajuda à situação; Alan Cooper atribuiu o erro a uma leitura errada da pesquisa de Nass e Reeves e disse que o rosto virou um "annoying interloper" que tirava o usuário da tarefa. Nenhuma das críticas citadas fala do tamanho. — [Office Assistant, Wikipedia](https://en.wikipedia.org/wiki/Office_Assistant)
- [ESTUDO] (resumo do buscador; fontes secundárias) Reeves e colegas: pessoas mostradas em imagem maior recebem mais atenção, e imagens maiores aumentam a excitação. — [Stanford News Service, 1992](https://news.stanford.edu/pr/92/921101Arc2045.html)

### Inferences
- Proporções observadas, para usar como ponto de partida: altura do balão de uma linha igual a 0,4 a 0,6 vez a altura do personagem; largura do balão de 1,2 a 3,8 vezes a largura do personagem (o personagem pequeno leva balão proporcionalmente mais largo); no máximo duas linhas ao lado de conteúdo e três em página de erro; espaço de 20 a 25 px entre o corpo e o balão, com 13 a 15 px de ponta.
- Largura do balão: 176 a 290 px medidos, e 240 a 320 px nas dicas flutuantes dos sistemas de design. Com texto de 17 a 19 px isso dá cerca de 30 a 36 letras por linha. Duas linhas somam cerca de 60 a 70 letras: é o tamanho de fala que cabe.
- No celular, quem cede é o balão (quebra de linha), não o personagem.
- O camaleão olha para a direita e a boca fica a 81% da largura e 53% da altura do quadro. O lugar natural dele é à esquerda do que comenta, com o balão à direita e a ponta na altura da boca, como o Duo nas telas de pergunta. Com o personagem à direita do conteúdo, ele fica de costas para o que comenta, a menos que a imagem seja espelhada. Espelhar não cria parte nova no corpo, mas troca de lado as três manchas claras; decisão de desenho.
- Balão acima do personagem (Duo sozinho no centro) só funciona quando ele está sozinho; ao lado de conteúdo, o balão vai para o lado em que ele olha.
- Teto de tamanho para personagem preso à tela: o dado dos anúncios (30% da tela) é um teto de rejeição, não uma meta. Os exemplos reais de canto ficam entre 0,2% e 2,4% da área. Um camaleão de corpo inteiro com quadro de 240 px (corpo de 197 × 114 px) ocupa 2,2% de uma tela de 1280 × 800; um busto de 100 × 120 px, 1,2%.
- Como a imagem maior atrai mais atenção, o tamanho é o botão de volume do personagem: pequeno onde o aluno lê e resolve, grande onde a tarefa acabou. Isso bate com a ausência de mascote na tela de questão medida no Duolingo.
- Se o personagem ficar preso a um canto, a margem de 16 a 20 px e a regra de não cobrir o item em foco (2.4.11) pedem que a página reserve esse espaço, por exemplo com respiro no fim da rolagem.

### Gaps
- Não achei estudo que varie o tamanho de um assistente ou mascote na tela e meça incômodo, distração ou aprendizado. Uma busca devolveu a informação de que, em um estudo de rastreamento do olhar (Louwerse e colegas, Applied Cognitive Psychology), os participantes olharam para o agente 56% do tempo embora ele ocupasse cerca de um quarto da tela; não consegui confirmar esses dois números no artigo. Não usar sem conferir.
- Não achei regra publicada de proporção entre personagem e balão em interface; os números são medidos em três telas de dois produtos.
- Não achei os valores padrão de letras por linha do balão do Microsoft Agent.
- Não li a tese de Luke Swartz ("Why People Hate the Paperclip"); a Wikipedia a cita sem resumir.
- Os achados de Reeves vêm de fontes secundárias e de um comunicado de 1992, e tratam de vídeo de pessoas em telas grandes, não de personagem pequeno em página.

## 5. Comportamento responsivo

### Takeaway
Nos produtos medidos, o personagem que acompanha o conteúdo tem tamanho fixo em px e fica preso à coluna de conteúdo, não à borda da tela: o Duo das telas de pergunta mede os mesmos 77 × 87 px em 390, 1280 e 1440 px de largura. Só as ilustrações grandes encolhem no celular, para cerca de 60% a 65% do tamanho do computador, e entre 1280 e 1440 nada muda de tamanho.

### Cited Findings
- [MEDIDO] Duolingo, fluxo de boas-vindas: a caixa de Duo mede 216 × 162 px (centro) e 140 × 105 px (tela de pergunta) nas três larguras testadas, 390, 1280 e 1440 px. Como parte da largura da tela, o Duo pequeno passa de 9,7% (1440) e 10,9% (1280) para 35,9% (390). — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO] No mesmo fluxo, Duo fica preso ao canto de cima à esquerda da coluna de conteúdo: a caixa começa em x = 122 px em 1280 e em x = 202 px em 1440; acompanha a coluna centralizada, não a borda da janela. No celular o balão quebra em duas linhas (192 × 76 px) e as opções passam de duas colunas para uma. — [duolingo.com/welcome](https://www.duolingo.com/welcome)
- [MEDIDO] Ilustrações grandes do Duolingo: abertura de 424 px (1280 e 1440) para 273 px (390), ou 64%; seções de 530 px para 345 px, ou 65%; coruja do erro 404 de 200 px para 135 px, ou 68%. — [duolingo.com](https://www.duolingo.com/), [duolingo.com/errors/404.html](https://www.duolingo.com/errors/404.html)
- [MEDIDO] GitHub, erro 404: a cena tem 790 × 269 px fixos em 1280 e em 1440 e passa a acompanhar a largura no celular (374 × 127 px em 390, 95,9% da largura). — [github.com, página 404](https://github.com/this-page-does-not-exist-404-test)
- [MEDIDO] TunnelBear: o urso de abertura vai de 550 × 408 px (43% da largura em 1280) para 340 × 252 px (87% da largura em 390). — [tunnelbear.com](https://www.tunnelbear.com/)
- [DOC] (resumo do buscador) Intercom: no celular a posição do botão é fixa no canto de baixo à direita e os ajustes de alinhamento e margem são ignorados. — [Messenger FAQs, Intercom](https://www.intercom.com/help/en/articles/6612597-messenger-faqs)
- [DOC] (resumo do buscador) Salesforce escolhe o tamanho da ilustração pela largura do recipiente (366 px ou mais, 256 a 365 px, menor) e não pela largura da tela. — [Empty State, Salesforce](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-empty-state.html)
- [DOC] O posicionamento por âncora do CSS permite prender um elemento a outro: "anchor-positioned elements can then have their size and position set based on the size and location of the anchor elements to which they are bound", com posições alternativas quando o elemento sairia da tela. — [CSS anchor positioning, MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning)
- Situação do recurso nos navegadores, com fontes em conflito: o Safari 26 passou a ter em setembro de 2025; no Firefox, uma tabela marca suporte parcial a partir da versão 147 e outra, suporte completo a partir da 151; uma página de abril de 2026 ainda classifica o recurso como de disponibilidade limitada. — [CSS Anchor Positioning, Can I use](https://caniuse.com/css-anchor-positioning), [New to the web platform in September, web.dev](https://web.dev/blog/web-platform-09-2025), [Anchor Positioning, Adobe](https://shadow-dom-css.adobe.com/features/anchor-positioning)

### Inferences
- Regra observada: tamanho fixo por lugar, não proporcional à tela. Entre 1280 e 1440 px nenhum dos personagens medidos muda de tamanho; o que muda é a posição, porque a coluna de conteúdo é centralizada.
- Para o site: definir o tamanho do camaleão por lugar (canto, balão, cartão, página vazia, comemoração) e pela largura do recipiente, e mantê-lo igual em 1280 e 1440. Para o celular, mais adiante: manter o tamanho do busto e deixar o balão quebrar; reduzir o corpo inteiro para cerca de 65% (um quadro de 420 px vira cerca de 270 px, e o rosto ainda fica acima do piso de 240 px).
- Prender o personagem ao componente (o cartão, o campo, o ícone com que ele interage) é o que os exemplos fazem. Para o camaleão, que "olha" para ícones e caminha entre eles, a posição tem de ser calculada a partir do elemento alvo. O posicionamento por âncora do CSS resolve o caso parado (balão preso ao personagem, personagem preso ao cartão), mas em dezembro de 2026 ainda pede caminho alternativo por causa do Firefox; para o movimento entre alvos, a posição já vem do programa.
- Com 768 px de largura (tablet), sem menu lateral aberto, valem os tamanhos de computador para busto e balão; não medi essa largura.

### Gaps
- Não medi larguras intermediárias (768 e 1024 px) nem telas maiores que 1440 px.
- Não achei texto de nenhum produto explicando por que o personagem tem tamanho fixo; a regra é observada, não declarada.
- A situação do posicionamento por âncora nos navegadores não ficou clara; conferir as tabelas antes de usar.

## 6. Nitidez e peso

### Takeaway
O vídeo de 1120 px basta para mostrar o corpo inteiro com nitidez até 560 px de CSS em tela de densidade 2 e dá conta dos três enquadramentos propostos; o que está sobrando é peso, porque os laços atuais (1,4 a 5,4 MB cada) são maiores que metade de uma página típica (2,65 MB). Gravar o laço na largura em que ele aparece corta o peso mais depressa que a área: no teste, de 3,1 MB em 1120 px para 0,63 MB em 560 px e 0,13 MB em 280 px.

### Cited Findings

Resolução de origem e densidade da tela

- [PRÁTICA, com teste da empresa] (resumo do buscador; a página original bloqueou o acesso) O Twitter passou a limitar as imagens a densidade 2 em janeiro de 2019: em tela acima de 2x, escolhe a imagem como se a tela fosse 2x; no exemplo, economia de 38% de dados e 32% de tempo. — [Capping image fidelity on ultra-high resolution devices, X Engineering](https://blog.x.com/engineering/en_us/topics/infrastructure/2019/capping-image-fidelity-on-ultra-high-resolution-devices)
- [OPINIÃO de desenvolvedor, com medição própria] Relato do mesmo caso: imagens carregam "roughly 33% faster" usando "1/3rd less data, and with no visible quality change"; ao aplicar o teto em uma loja, "image weight reduction of 45%" (de 1,7 MB para 949 kB em um iPhone 11 Pro). — [Capping image fidelity to 2x, Andrea Verlicchi](https://www.andreaverlicchi.eu/blog/capping-image-fidelity-2x-minimize-loading-time)
- [DOC] MDN, WebGL: "A common (and easy) way to trade off quality for speed is rendering into a smaller back buffer, and upscaling the result."; usar `canvas.width = width * devicePixelRatio` pode gerar moiré com densidades não inteiras, comuns no Windows e com zoom; o modo confiável é pedir ao navegador o tamanho exato em pixels do aparelho com `ResizeObserver` e `device-pixel-content-box`. — [WebGL best practices, MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)

Vídeo com fundo transparente

- [OPINIÃO de engenheiro, com medição em um clipe] Jake Archibald (2024), mesmo clipe em cada formato: VP9 com transparência nativa, 1,1 MB (Chrome e Firefox); HEVC com transparência nativa, 3,4 MB (Safari); AVIF animado, 504 kB, mas "struggles to hit 60fps even on an ultra high-end laptop"; AV1 "empilhado" (cor em cima, transparência embaixo, unidas por shader), 460 kB; HEVC empilhado como reserva, 1,14 MB. A metade de transparência acrescenta cerca de 8 kB. — [Video with alpha transparency on the web](https://jakearchibald.com/2024/video-with-transparency/)
- [DOC] (resumo do buscador) No Chrome, a transparência do VP9 é decodificada em um segundo contexto de codec, separado da cor. — [Chromium code review 1561703002](https://codereview.chromium.org/1561703002)
- [OPINIÃO de fabricante] (resumo do buscador) Equipe do Edge: decodificar VP9 por software pode gastar 20% mais energia em vídeo de 1080p e até 80% mais em 2160p. — [Microsoft Edge Blog](https://blogs.windows.com/msedgedev/?p=14923)
- [DOC] MDN, WebGL: "Most texture uploads from DOM elements will incur a processing pass that will temporarily switch GL Programs internally, causing a pipeline flush."; enviar vídeo por `texSubImage` pode ser mais lento que por `texImage`, medir antes; liberar o contexto com `WEBGL_lose_context` quando não for mais usado; tratar o evento `webglcontextlost`. — [WebGL best practices, MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)

Peso típico e tetos conhecidos

- [ESTUDO de medição] HTTP Archive, Web Almanac 2024 (dados de outubro de 2024): página mediana com 2.652 KB no computador e 2.311 KB no celular; vídeo por página, no computador, 194 KB na mediana, 875 KB no percentil 75 e 2.835 KB no percentil 90; JavaScript mediano de 620 KB; imagens medianas de 1.054 KB nas páginas iniciais. — [Page Weight, Web Almanac 2024](https://almanac.httparchive.org/en/2024/page-weight)
- [DOC] O Chrome descarrega um anúncio "pesado" quando ele "Uses more than 4 megabytes of network bandwidth", ocupa a linha principal "for more than 15 seconds in any 30 second window" ou "for more than 60 seconds in total". — [Heavy Ad Intervention, Chrome for Developers](https://developer.chrome.com/blog/heavy-ad-interventions)
- [OPINIÃO de fabricante] (resumo do buscador) A Rive afirma que o Duolingo reduziu o peso das animações em 15 vezes ao trocar de formato; não achei o dado no blog do Duolingo. — [Rive as a Lottie alternative, Rive](https://rive.app/blog/rive-as-a-lottie-alternative)

Carregar tarde e pausar fora da tela

- [DOC] web.dev: `preload="none"` serve "to prevent browsers from preloading any video data"; `poster` ocupa o lugar enquanto o vídeo carrega; para vídeo que toca sozinho, tirar o `autoplay` e ligá-lo por `IntersectionObserver` quando entra na tela; "`playsinline` is necessary for autoplaying to occur in iOS". — [Lazy loading video, web.dev](https://web.dev/articles/lazy-loading-video)
- [DOC] Chrome: "Muted autoplay is always allowed." — [Autoplay policy in Chrome](https://developer.chrome.com/blog/autoplay)
- [DOC] Chrome 58 no Android: vídeo mudo com o atributo `autoplay` "will be paused when off screen and resumed when back in view"; "This only applies to videos that are declared as `autoplay` but not videos that start playing with `play()`." — [Media updates in Chrome 58](https://developer.chrome.com/blog/media-updates-in-chrome-58)

### Inferences

Arquivos do projeto hoje (lidos no disco):

| Arquivo | Quadro | Quadros por segundo | Peso |
|---|---|---|---|
| `animacao/parado.webm` | 1120 × 592 | 24 | 1,84 MB |
| `animacao/andar.webm` | 1120 × 592 | 24 | 2,61 MB |
| `animacao/parado-60.webm` | 1120 × 592 | 60 | 4,04 MB |
| `animacao/andar-60.webm` | 1120 × 592 | 60 | 5,41 MB |
| `laboratorio/midia/parado.webm` e `.mp4` | 1120 × 1184 (cor em cima, transparência embaixo) | 60 | 1,51 MB e 1,43 MB |
| `laboratorio/midia/andar.webm` e `.mp4` | 1120 × 1184 (cor em cima, transparência embaixo) | 60 | 2,21 MB e 1,37 MB |

- O laboratório já usa o vídeo "empilhado" (quadro de altura dobrada, VP9 e H.264), a mesma técnica que Jake Archibald recomenda.
- Comparação: os laços de 60 quadros por segundo com transparência nativa (4,0 e 5,4 MB) estão no nível ou acima do teto de 4 MB que o Chrome usa para chamar um anúncio de pesado; os dois laços do laboratório somam 2,8 a 3,7 MB, mais que a página mediana inteira (2,65 MB) e no nível ou acima do percentil 90 de vídeo por página (2,8 MB).

Teste meu: o laço parado de 60 quadros por segundo regravado em seis larguras, com a mesma qualidade (VP9 com transparência, `-crf 32`, ffmpeg; decodificação por software em uma linha de execução, em servidor). É segunda geração de um vídeo já comprimido e um clipe só, e o tempo inclui abrir o programa (o que pesa nos tamanhos pequenos): vale a proporção, não o valor absoluto.

| Largura do quadro | Pixels por quadro | Peso | Peso relativo | Tempo de decodificação por quadro |
|---|---|---|---|---|
| 1120 × 592 | 663 mil | 3.149 KB | 100% | 3,2 ms |
| 840 × 444 | 373 mil | 1.603 KB | 51% | 2,0 ms |
| 560 × 296 | 166 mil | 629 KB | 20% | 0,9 ms |
| 420 × 222 | 93 mil | 305 KB | 10% | 0,6 ms |
| 280 × 148 | 41 mil | 126 KB | 4% | 0,4 ms |
| 200 × 106 | 21 mil | 70 KB | 2% | 0,3 ms |

- O peso cai mais depressa que a área: metade da largura dá um quinto do peso, não um quarto. O tempo de decodificação acompanha mais ou menos a área. O custo do shader na tela também acompanha o número de pixels da tela de desenho.
- Nitidez com o vídeo atual de 1120 px: o corpo inteiro fica nítido até 1120 px de CSS em densidade 1, 560 px em densidade 2 e 373 px em densidade 3. Com o teto de densidade 2 (prática do Twitter), 560 px de CSS é o maior tamanho nítido do corpo inteiro; coincide com o degrau de abertura e comemoração (424 a 550 px).
- Busto: o recorte tem cerca de 300 × 360 px no original, logo fica nítido até cerca de 150 × 180 px de CSS em densidade 2. Os bustos propostos (64 a 150 px de altura) cabem nisso; um busto de 200 px de altura em densidade 2 já aparece levemente ampliado (pediria 400 px e há 360). Um busto grande, de página inteira, não fica nítido sem um render novo.
- Só o olho: o recorte tem cerca de 110 px no original e fica nítido até 55 px de CSS em densidade 2, o que cobre a faixa de 16 a 48 px.
- Proposta de arquivos por degrau (a medir com o material real): um laço em 1120 px só para o degrau grande (quadro de 420 a 560 px de CSS); um em 560 px para o degrau médio (240 a 320 px); o busto e o olho como recortes do laço, ou gravados à parte em cerca de 360 px de altura. Pelo teste, o laço de 560 px pesa cerca de um quinto do de 1120 px.
- Orçamento sugerido, por comparação com a mediana de 194 KB de vídeo por página e com o percentil 75 de 875 KB: o personagem pequeno, que pode aparecer em muitas telas, abaixo de cerca de 200 KB por laço; o grande, que aparece em momentos raros, abaixo de cerca de 900 KB, carregado só quando a tela pede. São metas minhas, não norma.
- A imagem parada (`parado.png`, 0,53 MB) serve de `poster` e de versão para quem pede menos movimento. O vídeo deve ser carregado só quando o personagem entra na tela e pausado quando sai; no computador o navegador não faz isso sozinho (a pausa automática documentada é do Chrome no Android e só para o atributo `autoplay`), então o programa precisa pausar o vídeo e parar o desenho do shader.
- No canvas, limitar a densidade a 2 e pedir o tamanho exato em pixels do aparelho evita desenhar pixels que o olho não distingue e evita o moiré nas escamas em telas do Windows com escala de 125% ou 150%.

### Gaps
- Não medi o custo real no navegador (uso de processador e de placa de vídeo com o vídeo transparente e o shader em cada tamanho). Os tempos acima são de decodificação por software em servidor e servem só para comparar tamanhos.
- Não achei fonte que diga se o Chrome usa a placa de vídeo para decodificar a parte transparente do VP9.
- Não achei orçamento de peso publicado para animação decorativa em sistema de design ou em guia de desempenho; os tetos citados são de anúncios (Chrome) e de medianas da web.
- Não testei AV1 empilhado no material do projeto; os números de Jake Archibald são de um clipe dele, sem dimensões declaradas.
- A página original do Twitter não abriu; os números vêm do resumo da busca e de um relato de terceiro.
- Não achei número primário de peso das animações de personagem do Duolingo.

## 7. Acessibilidade ligada ao tamanho

### Takeaway
Se o mascote for clicável, a área de clique precisa ter no mínimo 24 × 24 px de CSS (nível AA), mesmo quando o desenho for menor; 44 × 44 px é o alvo recomendado para controles importantes. Como o laço parado dura 5 segundos e se repete, ele cai na regra de movimento automático com mais de cinco segundos ao lado de outro conteúdo, que exige um modo de pausar, parar ou esconder (nível A).

### Cited Findings
- [DOC] WCAG 2.2, critério 2.5.8, Tamanho do alvo (mínimo), nível AA: "The size of the target for pointer inputs is at least 24 by 24 CSS pixels", com exceções. Espaçamento: um alvo menor passa se um círculo de 24 px de diâmetro centrado nele não tocar outro alvo nem o círculo de outro alvo pequeno. Outras exceções: função disponível em outro controle da página que cumpra o critério; alvo dentro de uma frase; controle do próprio navegador; apresentação essencial. O texto recomenda mirar 44 × 44 px (critério 2.5.5, nível AAA) em controles importantes. — [Understanding SC 2.5.8, W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [OPINIÃO de especialistas] NN/g: alvo de toque de "a minimum of 1cm × 1 cm" e texto de "approximately 16pt" em elemento fixo. — [Sticky Headers, NN/g](https://www.nngroup.com/articles/sticky-headers/)
- [DOC] WCAG 2.2, critério 1.4.11, Contraste não textual, nível AA: contraste de pelo menos 3:1 para "Parts of graphics required to understand the content". Não se aplica a gráfico decorativo ("for aesthetic purposes that does not require the user to see or understand it"), a gráfico cuja informação também está em texto visível, nem a logotipos ("Logos are exempted from contrast requirements"). — [Understanding SC 1.4.11, W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [DOC] WCAG 2.2, critério 2.2.2, Pausar, parar, esconder, nível A: para informação que se move, pisca ou rola e que "(1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it", salvo se o movimento for essencial. Motivo: "Moving content can also be a severe distraction for some people."; "Five seconds was chosen because it is long enough to get a user's attention". — [Understanding SC 2.2.2, W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [DOC] WCAG 2.2, critério 2.3.3, Animação por interação, nível AAA: "Motion animation triggered by interaction can be disabled, unless the animation is essential"; reações do sistema vestibular incluem "dizziness, nausea and headaches"; a orientação é aproveitar o recurso de reduzir movimento do sistema (consulta `prefers-reduced-motion`). — [Understanding SC 2.3.3, W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [DOC] WCAG 2.2, critério 2.4.11, Foco não encoberto (mínimo), nível AA: o item em foco pelo teclado não pode ficar "entirely hidden due to author-created content"; rodapé fixo, cabeçalho fixo, diálogo não modal e janela de conversa são os casos típicos; para conteúdo que o usuário pode arrastar, vale a posição inicial. — [Understanding SC 2.4.11, W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- [DOC] WCAG 2.2, critério 1.4.13, Conteúdo em foco ou ao passar o ponteiro, nível AA: conteúdo extra que aparece assim deve poder ser dispensado sem tirar o ponteiro ou o foco, deve permitir que o ponteiro passe por cima sem sumir e deve ficar visível até o gatilho sair, o usuário dispensar ou a informação deixar de valer. — [Understanding SC 1.4.13, W3C](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- [DOC] Microsoft Agent já previa que o usuário desliga o balão e muda a fonte dele, e que o aplicativo não pode contar com o balão visível. — [Characters, Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/lwef/characters)

### Inferences
- Marca pequena do olho no menu (16 a 24 px): se for clicável, a área de clique precisa de 24 × 24 px, ou de 24 px livres até o item de menu vizinho. Com o desenho em 16 px, basta aumentar a área clicável sem aumentar o desenho.
- Busto ou corpo clicável: 44 × 44 px de área é o alvo; os bustos propostos (64 px ou mais) já passam.
- O laço parado (5 s, repetindo) e o de andar (3,17 s, repetindo), mostrados ao lado de conteúdo, entram no critério 2.2.2, que é de nível A. É preciso um controle para pausar ou esconder o mascote, ou então ele se mexe por menos de cinco segundos e para. A preferência de reduzir movimento do sistema não substitui esse controle.
- A camuflagem (pele pintada com os tons da página) é, por definição, baixo contraste. Isso só é aceitável enquanto o mascote for decorativo: nada que o aluno precise saber pode depender de enxergá-lo. Quando ele fala, a informação está no texto do balão, que precisa do contraste de texto normal (não pesquisei aqui o critério de contraste de texto).
- Balão que surge ao passar o ponteiro ou ao focar o mascote precisa fechar com Esc, aguentar o ponteiro por cima e não sumir sozinho (1.4.13). Balão que surge por conta própria, como fala do personagem, não entra nesse critério, mas não pode cobrir o item em foco (2.4.11).
- Personagem preso a um canto não pode cobrir por inteiro um botão ou campo em foco: reservar o espaço na página, ou tirá-lo do caminho quando o foco chega perto.
- Com zoom do navegador, o mascote cresce junto. Com tamanho por recipiente e troca de enquadramento (seção 3), ele passa a busto sozinho quando o espaço aperta; a conferir em 200% de zoom.

### Gaps
- Não achei orientação de acessibilidade específica para mascote ou personagem animado; os critérios acima são gerais e a aplicação ao mascote é leitura minha.
- Não pesquisei o critério de contraste de texto (1.4.3) nem o de reorganização em tela estreita (1.4.10).
- Não achei dado sobre quantos usuários ligam a preferência de reduzir movimento.
- Não achei tamanho mínimo de alvo no guia da Apple em fonte que abrisse para conferência.
