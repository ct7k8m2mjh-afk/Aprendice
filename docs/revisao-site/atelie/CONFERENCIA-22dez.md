# Conferência da varredura de 22/12 (commit bf4b1dab9)

Feita pela coordenação geral com 6 conferentes separados e uma contraprova para cada parte (22/12/2026). Tipos, 1.750
testes e montagem passaram. A versão **não foi ao ar**: os itens [bloqueia] escondem ou mudam dado da questão.

Ordem para acertar: 1) todos os [bloqueia]; 2) os [consertar]; 3) as notas, só se forem rápidas. Os ids de todos os casos
estão em `CONFERENCIA-22dez.json`, ao lado. Os caminhos `conf-atelie/…` e `img/…` são da máquina da coordenação e não
existem na sua.

## Parte: prints

### [bloqueia] UEL: o corte do topo esconde texto do enunciado em 3 prints feitos de duas partes

- Quantos: 3 prints
- Prova: As três não tinham corte no ar. (1) provas/uel-2020/q/046.webp (bio P4158b5d8), cw 0.27986: somem 'Com relação à evolução humana, algumas espécies de hominídeos que precederam o Homo sapiens, estão relacionadas a seguir. I. Homo habilis'; a tela começa no item II e sobra '21 / 27'. Esta tem transcrição: o defeito aparece ao abrir a questão original. (2) provas/uel-2023/q/059.webp (geo P7a10b428), cw 0.27741: somem 'Leia o texto a seguir. Uma floresta de fósseis de árvores com cerca de 290 milhões de anos foi descoberta em Ortigueira, Paraná. Em novembro de 2018, foi identificado o grupo'. (3) provas/uel-2025/q/009.webp (his Pcd1b6fd0), cw 0.09784: some 'Analise o mapa a seguir.'. Imagens: img/susp1-00.png e img/nav1.png. Causa provável: em bordas.py, topo() repete até 3 vezes e desce até o traço que separa as duas partes.

- Contraprova: Refiz os 3 com o mapa do ar e com o novo. As três não tinham entrada em 863af4583 e o enunciado aparecia inteiro; agora ele some (imagens verif-prints/a1.png e a2.png). uel-2020/046 é cortada em 164 px: some o enunciado até 'I. Homo habilis' e sobra '21 / 27'. uel-2023/059 é cortada em 167 px: some 'Leia o texto a seguir. Uma floresta de fósseis...'. uel-2025/009 é cortada em 59 px: some 'Analise o mapa a seguir.'. Só a 046 tem transcrição; nas outras duas o print é o que o aluno vê. Olhei por amostra de cada tipo os 6.806 cortes novos ou mudados e não achei outro que esconda linhas de enunciado, fora estes 3 e os 2 da UEL em duas colunas.
- Conserto: app/conteudo-fonte/provas/numero-print.json, só cw/ch (manter pw, ph, e): uel-2020/q/046 cw 0.05461 ch 0.05298; uel-2025/q/009 cw 0.04975 ch 0.01854; uel-2023/q/059 cw 0.0515 ch 0.01805 (y=31). O y=25 proposto na 059 está errado: a caixa do número vai até y=28 e sobraria o traço de baixo. Testado em verif-prints/fix.png. Depois rodar o converte.py, que leva o mapa ao banco (np).

### [bloqueia] UEL 2020: em print de duas colunas o corte do topo esconde a primeira linha da alternativa b

- Quantos: 2 prints
- Prova: provas/uel-2020/q/017.webp (por P12897a2a), cw 0.029: some 'b) O Expressionismo evidenciava a decomposição e a frag-' e a coluna direita começa em 'mentação das formas geométricas'. provas/uel-2020/q/036.webp (his Pa70a6cd7), cw 0.029: some 'b) Sob o domínio dos carolíngios ocorreu uma separação' e a coluna começa em 'entre o poder temporal e o poder espiritual.'. No ar não havia corte. Imagens: img/susp1-00.png e img/nav1.png. A busca por texto na outra coluna nos 7.390 cortes novos ou mudados só achou estes dois.

- Contraprova: Confirmado em verif-prints/a3.png. Nos dois prints a 1ª linha da coluna direita vai de y=7 a 23 e o corte novo é em y=29. Na 017 some 'b) O Expressionismo evidenciava a decomposição e a frag-'; na 036 some 'b) Sob o domínio dos carolíngios ocorreu uma separação'. No ar não havia entrada, e nenhuma das duas tem transcrição. Não achei outro caso igual.
- Conserto: numero-print.json: trocar cw/ch por tampa só na coluna esquerda. uel-2020/q/017 = {"m":[0,0,0.47,0.08383]}; uel-2020/q/036 = {"m":[0,0,0.47,0.10035]}. Caixa e risco acabam em x=452 e a coluna b começa em x=521 (de 1000). Testado em fix.png.

### [bloqueia] ITA 2026 nº 7: a tampa lateral apaga o colchete direito da matriz da alternativa D

- Quantos: 1 print
- Prova: provas/ita-2026/q/007.webp (mat P981b38f7). Antes {cw 0.03116, ch 0.07949}; agora também d [0.02915, 0.51795, 0.90769]. O fecho ']' e o ponto final da matriz D somem; A, B e C continuam com o fecho. O programa tomou o colchete por traço de coluna. Imagens: img/zoom1-00.png e img/nav1.png.

- Contraprova: Confirmado em verif-prints/b1.png. No ar a matriz D fecha com ']' e ponto final; na versão nova os dois somem, e A, B e C continuam fechadas. O campo d é novo, porque o mapa do ar só tinha cw/ch. É conta que perde caractere.
- Conserto: numero-print.json, provas/ita-2026/q/007.webp: tirar o campo d e deixar {ch 0.07949, cw 0.03116}, como no ar.

### [bloqueia] CEDERJ 2026-2 nº 16: a tampa lateral apaga uma linha de campo da figura

- Quantos: 1 print
- Prova: provas/cederj-2026-2/q/016.webp (fis Pdd0d1a75). Entrou d [0.02627, 0.125, 0.73355]. A figura do campo elétrico uniforme tinha 6 linhas com seta e passa a ter 5, com um pedacinho da ponta da seta solto à direita. Imagens: img/zoom1-00.png e img/nav1.png.

- Contraprova: Confirmado em verif-prints/b2.png. No ar a figura tem 6 linhas de campo com seta; na versão nova tem 5, e sobra um pedacinho da ponta da seta à direita. O campo d é novo. Olhei uma a uma as tampas laterais curtas (cur0 a cur4.png): só esta e a do ITA apagam conteúdo de figura ou de conta; as outras com defeito são lados de quadro.
- Conserto: numero-print.json, provas/cederj-2026-2/q/016.webp: tirar o campo d e deixar só o m.

### [consertar] Instrução da banca escondida: 'Leia os quadrinhos para responder às questões 16 e 17.'

- Quantos: 2 prints
- Prova: provas/fatec-2022-2/q/016.webp (ing P9bb29ddc, cw 0.062, ch 0.0469) e /017.webp (fis P5a880439, cw 0.062, ch 0.05996). No ar a faixa cinza com a instrução aparecia inteira; agora some. Os quadrinhos continuam visíveis e a questão segue respondível, por isso não marquei como bloqueio, mas é texto da prova, e docs/provas/numero-no-print.md diz que a instrução continua aparecendo. Imagens: img/susp1-00.png e susp1-01.png.

- Contraprova: Confirmado em verif-prints/b3.png. As duas entradas não existiam no ar, e a faixa cinza com a instrução aparecia inteira. Rodei a função topo() de bordas.py: a regra 'enfeite' tomou a faixa cinza por barra do cabeçalho, em dois passos (0 a 36 e 36 a 62). O quadrinho continua inteiro e a questão segue respondível, por isso não bloqueia. Contraria docs/provas/numero-no-print.md, que manda manter a instrução.
- Conserto: numero-print.json: apagar as entradas provas/fatec-2022-2/q/016.webp e /017.webp.

### [consertar] O número, que estava coberto no ar, volta cortado ao meio no topo do print

- Quantos: 3 prints
- Prova: provas/enem-2024/q/113.webp (qui Paa0812df): tampa m até y 0.02166 trocada por corte ch 0.01795; aparece a metade de baixo de 'QUESTÃO 113'. provas/enem-2022/q/049.webp (geo P1865c379): tampa até 0.02437 trocada por corte ch 0.0172; aparece meio 'QUESTÃO 49'. provas/unirg-2020-1/q/030.webp: tampa até 0.0412 trocada por corte ch 0.03246; aparece meio 'QUESTÃO 30'. Imagens: img/nav1.png e img/par2-00.png.

- Contraprova: Confirmado nos 3 (verif-prints/b4.png): no ar a tampa cobria o número inteiro e agora aparece a metade de baixo de 'QUESTÃO 113', 'QUESTÃO 49' e 'QUESTÃO 30'. Causa exata: bordas.py linha 254 tira a tampa quando m[3] <= ch + .01, uma folga de 1% da altura (16 px em print de 1616 px); os 3 caem nessa folga. Achei mais 1 do mesmo tipo, bem mais fraco: enem-2020/q/007 mostra só a pontinha das letras (2 px). Na unirg-2020-1/q/016 também sobra um resto, mas no ar o '16' aparecia inteiro, então não piorou.
- Conserto: numero-print.json: enem-2024/q/113 cw 0.0669 ch 0.02351; enem-2022/q/049 cw 0.0653 ch 0.02509; unirg-2020-1/q/030 cw 0.06082 ch 0.04245; enem-2020/q/007 cw 0.04554 ch 0.024 (manter pw/ph); aproveitar unirg-2020-1/q/016 cw 0.06104 ch 0.04234. Em app/scripts/numero-print/bordas.py:254, tirar o '+ .01'. Testado em fix.png.

### [consertar] O corte do topo leva o traço de cima do quadro da questão, que fica aberto

- Quantos: 62 prints (45 da FATEC + 17)
- Prova: No ar o quadro aparecia fechado; agora tem os lados e a base, sem o lado de cima. Faixa arredondada 'Leia o texto para responder às questões...': fatec-2025-2 (24 prints, ex. q/001, q/046) e fatec-2026-1 (21, ex. q/052), todas entradas novas com cw de cerca de 0,011. Quadro da citação: unirg-2022-2 q/043, 044, 045, 046, 048, 050. Quadro do texto: ufrr-2025 q/004, 005 e ufrr-2026 q/003, 006. Moldura de figura, gráfico ou quadrinho: unicamp-2021-exh q/018, 065, 066; ufsm-2026 q/112; pucrio-2020 q/018; enem-2023 q/001; unirg-2024-2 q/045. Imagens: img/par1-00.png, img/par3-00.png, img/tg-00.png. O texto está inteiro.

- Contraprova: Real, mas a lista muda: saem 4 e entram 8. As 45 da FATEC se confirmam (24 em 2025-2 e 21 em 2026-1; vi 4 e as demais por programa). Confirmam-se também as 6 da unirg-2022-2, as 3 da unicamp-2021-exh, ufsm-2026/112, pucrio-2020/018, enem-2023/001 e unirg-2024-2/045: 58 prints (c1 a c5.png). DERRUBADAS as 4 da UFRR (2025 q/004 e 005; 2026 q/003 e 006): o traço é a moldura da página da prova, passa além do risco da coluna, vai até a beira e não tem lado de baixo; tirá-lo é o objetivo da varredura (e0.png, e1.png). Faltaram 8 na lista: borda de cima das tabelas ueg-2025-2/q/014, ueg-2026-2/q/018 e uerr-2026/q/070, da caixa 'Atmosfera' em ufu-2021/q/077, do mapa em uel-2021/q/035 e dos quadros uerj-2021/q/053, q/057 e uerj-2025-1/q/050 (m1.png, m2.png, n1.png). Nenhum texto some. Total: 66 prints.
- Conserto: numero-print.json. FATEC: apagar as 45 entradas (cw de 0.008 a 0.0112; na 2026-1/q/026 isso devolve também o lado esquerdo do quadro). Voltar cw/ch do ar em unirg-2022-2 q/043, 044, 045, 046, 048, 050, enem-2023/q/001, ueg-2025-2/q/014, ueg-2026-2/q/018 e ufu-2021/q/077. Tirar cw/ch e manter m nas 3 da UERJ. Novos cw/ch: unicamp-2021-exh q/018 0.06089/0.0413, q/065 0.06089/0.02619, q/066 0.06273/0.03531; ufsm-2026/q/112 0.09208/0.01838; pucrio-2020/q/018 0.04788/0.03167; unirg-2024-2/q/045 0.12105/0.08042; uel-2021/q/035 0.027/0.0359; uerr-2026/q/070 0.0885/0.06579. Na UFRR não mexer. Na origem, a regra 'risco' de bordas.py:68-72 foi feita para a caixa do número da UEL e roda em todas as provas: limitar a '/uel-'.

### [consertar] A tampa lateral apaga o lado do quadro da própria questão

- Quantos: 6 prints
- Prova: provas/upe-ssa3-2025/q/006.webp (e e d: o quadro do poema 'Evocação do Recife' perde os dois lados); provas/upe-ssa3-2020/q/040.webp (d: quadro da citação de Sartre); provas/fuvest-2020/q/002.webp (d: quadro 'Note e adote'); provas/unirg-2022-1-paraiso/q/001.webp (d: quadro do texto); provas/pucsp-2025/q/025.webp (e: borda esquerda da caixa creme do texto); provas/ueg-2025-1/q/010.webp (d: quadro da questão). No ar os quadros estavam fechados. Imagens: img/zoom1-01.png e img/zoom2-00.png. Nenhuma letra some.

- Contraprova: Os 6 se confirmam (verif-prints/d0 a d5.png): no ar os quadros estavam fechados e na versão nova ficam abertos de um lado, ou dos dois na upe-ssa3-2025/006. Nenhuma letra some. Achei mais 1: uva-2026-1/q/038 perde o lado esquerdo da caixa em branco embaixo das alternativas (h2.png). Total: 7 prints. Correção ao conserto proposto: na pucsp-2025/025 sai só o e; o d cobre a tira amarela da página e deve ficar.
- Conserto: numero-print.json: tirar e e d de upe-ssa3-2025/q/006; tirar d de upe-ssa3-2020/q/040, fuvest-2020/q/002, unirg-2022-1-paraiso/q/001 e ueg-2025-1/q/010; tirar só o e de pucsp-2025/q/025 (manter d 0.008) e de uva-2026-1/q/038. Na origem, em bordas.py lado() (linha 130), não cobrir o traço cujas duas pontas encostam em linha horizontal.

### [nota] Restos do cabeçalho no topo depois do corte (melhor que no ar, mas ainda visível)

- Quantos: 30 da UEL + 7 pontas de letra ou ícone + os da FATEC com cabeçalho repetido (vi 6, não contei todos)
- Prova: UEL: sobra o fundo da caixinha do número em 30 prints (ex. uel-2020/001, 003, 011; uel-2021/001; uel-2022/001; uel-2023/021; uel-2026/055). UERR 2024 nº 54 e 2025 nº 64: sobra o pé do ícone e das letras. UNIRG 2020-1 nº 16 e 38 e ENEM 2020 nº 7, 22 e 26: sobra a pontinha do Q. FATEC (ex. 2020-1 nº 49, 2022-2 nº 44, 2023-1 nº 22, 2023-2 nº 3 e 45, 2024-2 nº 48): o print traz o cabeçalho repetido e uma das duas metades continua à mostra. Imagens: img/par1-00.png, img/par2-00.png, img/par4-00.png.

- Conserto sugerido: Descer o corte alguns pixels nestes prints, até a primeira linha em branco.

**Conferido:** Mapa inteiro (23.133 entradas) por programa: 0 chaves sem print, 0 valores fora de 0..1, nenhuma caixa invertida, nenhum campo desconhecido, e cw/ch e pw/ph batem entre si nas entradas novas ou mudadas (diferença menor que 1,5 px). Em todas as 10.941 entradas novas ou mudadas desde 863af4583 (6.630 novas + 4.311 mudadas) medi a tinta escondida por região, as letras e traços que atravessam a borda, os acentos escondidos (0 perdidos) e o que estava coberto no ar e reapareceu.

Olhei as imagens assim:
- Cortes do topo (7.390 novos ou mudados): agrupados por prova e desenho do cabeçalho. Vi todos os grupos com menos de 5 prints e 3 de cada grupo maior (1.585 faixas), mais os 200 com duas ou mais linhas no corte e os 206 com traço grande cruzando a borda. Um segundo programa procurou, nos 7.390, texto em outra coluna ou em linha extra.
- Tampas novas do número: todas as 1.408, uma a uma; nenhuma cobre letra do enunciado.
- Laterais e/d (1.424 prints): por programa procurei tinta fora do traço, traço solto no meio do print e linhas encostando; olhei os 88 com tinta fora do traço, os 196 mais arriscados e os 32 com traço solto.
- Cortes do pé (2.976): por programa todos; olhei 185 dos 186 com algo além de traço. Só saem traço, começo do cabeçalho seguinte e número da folha.
- Fundo colorido: nenhuma tampa nova de número deixa caixa branca sobre cor.

Os 7 casos que bloqueiam, os 3 do número reexposto e uma das 2 faixas da FATEC 2022-2 foram vistos também no Chrome, com cópia do HTML e do CSS do ImgPrint. No banco já convertido o corte está em `np`; nos 7 que bloqueiam o aluno vê o print direto em 6, e na UEL 2020 nº 46 (tem transcrição) só ao abrir a questão original.

Imagens em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/prints/img/ (nav1.png = antes e depois no navegador).

**Sem conferir:** - As 12.192 entradas iguais às do ar: só validei valores e existência do print, não olhei.
- Nos grupos grandes de cabeçalho idêntico (5.983 prints) olhei 3 por grupo; o resto foi só por programa.
- Laterais de provas com traço repetido (cerca de 1.200, sobretudo URCA, UFRR e ENEM): só por programa.
- Texto muito claro (diferença menor que 60 do papel) escondido pelo corte pode escapar da medição.
- Sem OCR (Tesseract não está instalado): não li as palavras escondidas por programa.
- Não abri o site real, nem a lupa, nem o tema escuro; usei cópia do HTML e do CSS em bloco de 620 px, não em 1280 e 1440 px.
- Os 6 prints da UFT que saíram do mapa: não abri.


## Parte: textos

### [bloqueia] PUCRS 2022: apareceu o número "200320032003" dentro do poema de Cecília Meireles

- Quantos: 1 questão (procurei o mesmo erro em todas as provas: só esta)
- Prova: P29b7cb00 (pucrs-2022, questão 55, Português), app/conteudo-fonte/provas/pucrs-2022/prova.json:1328. No ar: "...os duzentos homens [vivos.". Versão nova: "...os duzentos homens\n200320032003[vivos.". O código do espaço largo (U+2003) foi gravado como algarismos. O print mostra só "[vivos." (imagem em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/textos/img/pucrs-2022-055.png). O aluno leria o número no meio do verso.

- Contraprova: Refeito por programa e desenhado com o componente do próprio site. P29b7cb00 (questão 55, por, P01.3): no ar (863af4583) o parágrafo termina em "...os duzentos homens [vivos."; na versão nova sai "...os duzentos homens<br/>200320032003[vivos.". O print da prova mostra só "[vivos." recuado à direita. A tela abre no texto transcrito, e o print fica atrás de um botão (QuestaoCartao.tsx, EnunciadoQuestao), então o aluno vê o número direto, no meio do verso. Isso muda conteúdo de questão de prova. Procurei "200320032003" em todo o repositório (git grep): só existe nessa linha. As outras três quebras da mesma questão ([festa, [esta... e [pretas.) têm o espaço U+2003 certo.
- Conserto: app/conteudo-fonte/provas/pucrs-2022/prova.json, linha 1328: trocar "\n200320032003[vivos." por "\n" + três caracteres U+2003 + "[vivos." (no JSON pode ser \u2003\u2003\u2003). Depois converter o conteúdo de novo, porque a cópia em app/public (provas/pucrs-2022/prova.json e por/txt/P01.3.json) já está com o erro.

### [consertar] FAMERP 2026: dois versos da música viraram uma linha só

- Quantos: 1 questão (único verso que virou prosa entre as 851)
- Prova: P10bb10d2 (famerp-2026, questão 19, Inglês), app/conteudo-fonte/provas/famerp-2026/prova.json:571. No ar: "How can I help you? Please let me try to" e, na linha de baixo, "I can heal the pain that you're feeling inside". Versão nova: "How can I help you? Please let me try to I can heal the pain that you're feeling inside". O print mostra dois versos (/tmp/claude-0/s/693918806323/scratchpad/conf-atelie/textos/img/famerp-2026-017.png). A questão 17 (Pebeee756), com a mesma música, ficou certa.

- Contraprova: Confirmado. P10bb10d2 (questão 19, ing): no ar eram dois parágrafos, "How can I help you? Please let me try to" e "I can heal the pain that you're feeling inside"; na versão nova é um só. O print mostra dois versos, e a questão 17 (Pebeee756), com a mesma música, continua com os dois separados. Procurei por programa outras linhas curtas juntadas em todas as provas alteradas: das 51 junções, as demais são referência, prosa ou item quebrado pelo PDF. Este é o único verso juntado. Nenhuma letra se perdeu, só a quebra do verso.
- Conserto: app/conteudo-fonte/provas/famerp-2026/prova.json, linha 571: voltar a dois blocos {"a":"e"}, um com "How can I help you? Please let me try to" e outro com "I can heal the pain that you’re feeling inside", como na questão 17. Converter de novo.

### [consertar] UFPR 2021 e Unicentro 2026: o comando perdeu o negrito da prova

- Quantos: 2 questões
- Prova: Ao separar a referência, o "**" que abria o negrito ficou no fim dela, e o comando ficou só com o que fecha. P42a0c447 (app/conteudo-fonte/provas/ufpr-2021/prova.json:427): "...desprendimento.shtml.) **" e depois "Assinale a alternativa que preenche corretamente as lacunas na ordem em que aparecem no texto.**". P9704da6b (app/conteudo-fonte/provas/unicentro-2026/prova.json:1342): "...Acesso em: 14 jul. 2025.) **" e depois "O trecho da notícia acima evidencia...**". O site reinicia o negrito a cada parágrafo (TextoBanca, QuestaoCartao.tsx:65), então o comando sai em letra normal; no print e no ar está em negrito.

- Contraprova: Confirmado com o componente do site. No ar o comando saía em negrito (<b>Assinale a alternativa...</b> e <b>O trecho da notícia acima evidencia...</b>); na versão nova sai em letra normal, porque o "**" que abria ficou no fim da referência e TextoBanca recomeça a marcação a cada parágrafo. Nos dois prints (ufpr-2021/q/012.webp e unicentro-2026/q/059.webp) o comando está em negrito. Os asteriscos não aparecem na tela e nenhuma palavra se perdeu. Contei os "**" e "~~" sem par nas 853 transcrições alteradas: só estas duas questões (P42a0c447 e P9704da6b) pioraram.
- Conserto: app/conteudo-fonte/provas/ufpr-2021/prova.json: na linha 427, tirar o " **" do fim (terminar em "shtml.)"); na linha 431, começar com "**Assinale a alternativa...". app/conteudo-fonte/provas/unicentro-2026/prova.json: na linha 1342, tirar o " **" do fim (terminar em "14 jul. 2025.)"); na linha 1346, começar com "**O trecho da notícia acima...". Converter de novo.

### [consertar] "Enem" e "ENEM" misturados na mesma frase

- Quantos: 4 textos
- Prova: A troca pegou só parte das palavras; no ar era tudo "Enem". docs/revisao/fs/S05.json:455: "Uece, UEPG, UEL, Unesp e Enem. Básico: ... num texto (ENEM 2024)". docs/revisao/geo/G05.json:794: "UFRGS, UEL e Enem. Do básico ... exportação (ENEM 2017)". app/conteudo-fonte/catalogo-vestibulares.json, provas[50]: "notas do ENEM 2026 (Prosel)... 5 áreas do Enem"; provas[58]: "notas do ENEM 2026; elimina quem faltar a um dia do Enem". As duas últimas aparecem na tela de Provas (Provas.tsx:118).

- Contraprova: Confirmado nos 4 textos, e a versão nova é que criou a mistura: no ar não havia nenhum texto com as duas grafias juntas em docs/revisao nem no catálogo, e agora há exatamente estes 4. Todos aparecem para o aluno: os dois de revisão são slides "Como cai na prova" (S05.2 e G05.4, já em app/public), e os dois do catálogo saem na ficha da prova (Provas.tsx:118; Uncisal e Uepa). É só grafia, sem erro de conteúdo: é o mais leve dos quatro achados e não impede a publicação.
- Conserto: Trocar o "Enem" que sobrou por "ENEM" em: docs/revisao/fs/S05.json:455 ("Unesp e Enem."), docs/revisao/geo/G05.json:794 ("UEL e Enem."), app/conteudo-fonte/catalogo-vestibulares.json:1942 ("5 áreas do Enem") e :2238 ("um dia do Enem"). Converter de novo por causa dos dois de revisão. Opcional: outras fichas do catálogo ainda dizem só "Enem" (linhas 184, 548, 2101, 2285, 2310, 2348, 2454, 2496 e 2568), mas isso já estava no ar.

### [nota] Biologia: "x" e "×" misturados na mesma linha

- Quantos: 1 linha, 2 lugares
- Prova: docs/revisao/bio/geral.json:886: "Monocotiledôneas × eudicotiledôneas: 1 x 2 cotilédones; flor trímera × pentâmera; ... pólen com 1 x 3 aberturas". No ar era tudo "x".

- Conserto sugerido: Trocar os dois "x" que sobraram por "×".

### [nota] Referência partida: começo à esquerda e resto à direita

- Quantos: 1 nova e 7 que já existiam
- Prova: Criado agora em 1 questão: Pa060cac1 (upe-ssa3-2026, q30): "BRASIL DE FATO. Jaider Esbell... São Paulo, 3 nov. 2021." à esquerda e "Disponível em: ..." à direita. Outras 7 já estavam partidas no ar e continuam: Pf18d817b, P88ca12c0, Pb62b4895, P34dc6545, Pc18ffed9, P80e2c423 e P4e3211a7 (nesta, a primeira linha está centralizada).

- Conserto sugerido: Juntar o começo da referência ao parágrafo da direita.

### [nota] confere_transcricao.py não pega os erros que esta entrega criou

- Quantos: 4 questões que passaram sem aviso
- Prova: Rodei o programa na versão nova: 14 suspeitas, e nenhuma aponta P29b7cb00, P10bb10d2, P42a0c447 nem P9704da6b. Ele também não olha as alternativas (só transcricao.enun, linha 41), e foi em alternativas que estavam os "11 / 27" e "13 / 27" da UEL 2020.

- Conserto sugerido: Acrescentar três regras: "**" ou "~~" em número ímpar no parágrafo; algarismos colados em "["; e a mesma leitura nas alternativas.

**Conferido:** Tudo por programa, HEAD bf4b1dab9 contra 863af4583, lido do git.

PROVA.JSON: 239 provas, 898 questões mudadas (26.984 no total).
- Só mudaram 3 campos: transcricao.enun em 851 questões, transcricao retirada em 42, texto em 4 (só o espaço em ".Acesso"), e transcricao.alts em 2 (saiu "11 / 27" e "13 / 27", que são número de página). Id, ordem, gabarito, ano, número, fonte, print e dados do topo: nenhuma mudança.
- Sem espaços e quebras, dos 851 enunciados: 686 iguais; 131 mudam só marca de negrito ou itálico; 34 mudam caractere. Julguei os 34: 33 são conserto (número de página ou de linha solto, "( )" que faltava na UEL, lacuna que faltava na CEDERJ 2020 q9, "04 de maio", "Dispon/ponível", lixo do PDF no ENEM 2025). 1 é erro (PUCRS, abaixo).
- Olhei 11 desses casos ou vizinhos no print, e os consertos batem.
- Espaço criado ou tirado entre letras: 98 casos, todos lidos, todos certos.
- Quebras de linha: li as cerca de 430 juntadas ou separadas fora das referências. Rodei também a função do site que junta linhas (logica/transcricao.ts) nas duas versões. Só 1 verso virou prosa (FAMERP).
- Referência à direita: li os 568 parágrafos novos. Nenhum engoliu comando nem pedaço do texto.
- As 42 sem transcrição: em pelo menos 40 falta fração, potência, índice, matriz ou figura no texto, então o print é o certo. Os 42 prints existem e estão no mapa que esconde o número.

DOCS/REVISAO: 61 arquivos, 383 textos.
- 372 são só "Enem" para "ENEM" ou "x" para "×".
- Os outros 11, lidos um a um, estão certos: "nucleotídeo = nucleosídeo + fosfato" (faltava a palavra), "a arché", "lógos", título "Números primos e quantidade de divisores" (bate com o conteúdo do tópico), ponto e vírgula na fórmula do Renascimento.
- Nenhum erro de fato ou de português. Os títulos de SUBTEMAS.json e dos geral.json continuam iguais entre si.

CONVERTE.PY (linha 1365): certo. As 412 chaves novas do mapa (bio 78, qui 92, mat 219, por 23) batem com questões sem o campo print, e o arquivo de imagem existe em todas.

CONFERE_TRANSCRICAO.PY: roda, só lê, e aponta 14 suspeitas na versão nova. As que olhei são de antes ou alarme falso.

**Sem conferir:** - Não abri as telas no navegador: o efeito foi visto nos dados e na função que monta o texto.
- Não comparei com o print todas as 851 questões, só 16 prints escolhidos pelo risco. As outras foram comparadas com a versão no ar, não com a prova.
- Não conferi se a posição do corte do número (numero-print.json) está certa em cada print; só que a entrada existe para os 42 prints e as 412 questões do protótipo.
- Não rodei converte.py nem os testes.
- Não vi com clareza o motivo de retirar a transcrição da UECE 2025-1 P456ceb69 (bio). Sem dano: ela abre no print.


## Parte: contas

### [bloqueia] "Ver em texto" apaga os valores das tabelas e gráficos da questão

- Quantos: 338 questões de Mat, Quí, Fís e Bio (3.063 números apagados) e 27 de Geo e His, todas sem transcrição, ou seja, com o botão visível
- Prova: app/src/logica/textoDoPrint.ts:20: t.replace(/(?:^\d{1,3}\n+){3,}/gm, '') tira qualquer sequência de 3 ou mais linhas só com número, achando que é numeração de linha. Confirmado na tela, nas duas versões:
- Pd094acfe (enem-2020, 167). No ar: "Internet / Mensalidade escolar / Mesada do filho / 120 / 700 / 400 / No início do ano...". Novo: "Internet / Mensalidade escolar / Mesada do filho / No início do ano...". Os três gastos somem e a questão fica sem dados.
- P54c5ccca (einstein-2020, 40): some a tabela inteira das lâmpadas (1 2 300 4, 2 4 120 5, 3 8 50 4).
- Pca1e3c82 (cederj-2021-2, 34): somem 24, 32 e 18 alunos.
- P51b8a045 (enem-2020, 150): sobra só parte da tabela dos fósseis.
- P4f4a2c94 (einstein-2026, 29): somem 40, 36, 4 e 2 (% de diminuição da massa).
O mesmo texto vai para o texto alternativo do print (leitor de tela), e a regra vale também no simulado. O print continua certo. Imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/img/t-Pd094acfe-velho.png e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/img/t-Pd094acfe-novo.png. Lista completa: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/tab.json

- Contraprova: Não consegui derrubar. No ar (863af4583) o textoAlternativo mostrava q.enun cru, então a perda é toda da versão nova. Rodei a função nova nas 27.624 questões publicadas. Pd094acfe perde 120, 700 e 400 (também vi na tela). P54c5ccca perde os 12 valores das lâmpadas, Pca1e3c82 perde 24, 32 e 18, e P4f4a2c94 perde 40, 36, 4 e 2. P51b8a045 perde metade da tabela. Também achei em História (Pd57ac2bf, tabela do tráfico) e Geografia (Pd86e18e2, matriz de transportes). Pela minha conta, 361 questões visíveis de Mat, Fís, Quí e Bio perdem sequências que não são numeração 1-2-3 nem 5-10-15; somando eixos e tabelas do tipo 0-1-2-3, chega a 428. O número do outro conferente (338) é até conservador. A regra também vale no simulado. O print continua certo.
- Conserto: app/src/logica/textoDoPrint.ts:20. Trocar o '' por uma função que só tira a sequência quando ela é numeração de linha: 5, 10, 15, 20... (4 ou mais, com ou sem o 1 antes) em qualquer matéria, porque textos da UERJ entram em Mat, Fís, Quí e Bio com essa numeração; ou 1, 2, 3... com 10 linhas ou mais, só em por e ing. O resto fica como está. Versão pronta e testada em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-contas/fix.ts (função semNumeracao). Com ela, as tabelas citadas voltam inteiras, as questões exatas que perdem 3 ou mais números caem de 428 para 37 (as que olhei são numeração de linha da UERJ) e os 8 testes de numeroPrint.test.ts passam.

### [bloqueia] A regra que tira o número da questão apaga um dado do enunciado igual ao número dela

- Quantos: 7 questões visíveis: Pde5cfc3a, P2f241b19, P05212435, Pdeec308a, Pa1a1b644, Pc4bcdc47 e P5ba993c0. Mais 2 com transcrição (P68ed03c8, P349c0c54), em que some o número de um item da lista, só no texto alternativo.
- Prova: app/src/logica/textoDoPrint.ts:26 procura o número da questão em qualquer começo de linha dos primeiros 200 caracteres, mesmo depois de já ter tirado "QUESTÃO n" na linha 24.
- Pde5cfc3a (udesc-2024-2, 7). No ar: "centro em O / e / raio / 7. Uma segunda circunferência". Novo: "centro em O / e raio / Uma segunda circunferência". O raio 7 some (confirmado na tela).
- P2f241b19 (pucrio-2024-g2, 17): "Considere o número irracional / 17 / 7 / E =" vira "Considere o número irracional / 7 / E =".
- P05212435 (uft-2023-2, 28): "18 / ,1 / 028 / ,1" vira "18 / ,1 / ,1". Some o 028 do dado 1,028.

- Contraprova: Confirmado, e no ar o dado aparecia. Pde5cfc3a (questão 7): "centro em O / e / raio / 7. Uma segunda circunferência" perde o "7.", ou seja, o raio. P05212435 (28) perde o 028 de 1,028 e P2f241b19 (17) perde o 17 da expressão. Pdeec308a, Pa1a1b644, Pc4bcdc47 e P5ba993c0 também perdem um número da fórmula. Alcance pequeno: 7 questões visíveis (mais Pd67a6de6, que perde o rótulo 1 de uma figura). Nas 4 últimas a fórmula já saía embaralhada no ar; o caso claro é o raio 7. Pela regra combinada (esconde dado da questão) bloqueia, e o conserto é na mesma função do achado 1.
- Conserto: app/src/logica/textoDoPrint.ts:24 e 26. (a) Guardar se a linha 24 já tirou "QUESTÃO n"; se tirou, a linha 26 só age na posição 0. (b) Na linha 26, trocar (?=\n) por (?=\n\s*["“(A-ZÀ-Ú]), para não tirar número seguido de outro número, sinal ou raiz. Testado em fix.ts: raio 7, 17 e 028 voltam.

### [consertar] Palavras com hífen de verdade ficaram coladas no "Ver em texto"

- Quantos: pelo menos 142 palavras em 125 questões visíveis, mais 27 trechos de endereço, de cerca de 25 mil junções feitas
- Prova: app/src/logica/textoDoPrint.ts:38. A lista de exceções (PRONOME, PREFIXO) não cobre os compostos. No ar aparecia a palavra com hífen e quebra de linha; no novo:
- P3421f363 (pucminas-2023-1, 7): "norma-/padrão" vira "normapadrão"
- P3373d657 (uece-2021-1-f2, 169): "livre-/arbítrio" vira "livrearbítrio"
- Pbec180b8 (ufrr-2022, 9): "eu-/lírico" vira "eulírico"
- Pcf84ad25 (fuvest-2025, 67): "célula-/tronco" vira "célulatronco"
- P1894ebdc (urca-2025-1, 84): "mapa-/múndi" vira "mapamúndi"
- P0d99d4a0 (pucminas-2026-1, 11): "impedindo-/o" vira "impedindoo"
- P09ee1ed4 (mackenzie-2027-1, 1): "Baseando-/nos" vira "Baseandonos"
- P3b1cd45f (fatec-2023-1, 53): "mestre-de-/açúcar" vira "mestre-deaçúcar"
Endereços da internet também perdem o hífen: "nucleares-na-/ucrania" vira "nucleares-naucrania".
Lista: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/hif.json

- Contraprova: Confirmado; no ar a palavra tinha o hífen e a quebra de linha. Reproduzi normapadrão, livrearbítrio, eulírico, mapamúndi, impedindoo, Baseandonos, mestre-deaçúcar e naucrania, e achei também dipolodipolo (P33b490cc) e científicoinformacional (Pf564041). Das 17.613 junções visíveis, 135, em 118 questões, juntam palavras que o próprio banco escreve com hífen; há mais algumas que o banco só traz uma vez ("solução-padrão", "íon-sódio"). Uma correção: Pcf84ad25 não está no banco publicado, só no simulado Fuvest 2025; no banco a mesma questão é Pb9e81f8. É menos de 1% das junções, e o print está certo.
- Conserto: app/src/logica/textoDoPrint.ts:34-36. (1) Na linha 34, trocar [^${LETRA}] por [^-${LETRA}]: não cola quando o pedaço já tem hífen antes (mestre-de-, técnico-científico-, concluir-se-, endereços). Conserta cerca de 177 casos e deixa 33 junções certas como estavam no ar. (2) Não colar quando o resto é o, a, os ou as, nem nos/te depois de -ndo ou -ou. (3) Lista fechada dos cerca de 75 compostos medidos no banco (constante COMPOSTO em fix.ts). Testado: os 11 exemplos ficam certos.

### [consertar] Conta comprida quebra em lugar ruim na teoria

- Quantos: 22 contas quebradas em 1280 px e 18 em 1440 px; no ar, nenhuma quebrava dentro do trecho marcado (embora o resto da expressão quebrasse no texto)
- Prova: A conta com mais de 26 caracteres ganhou .mt-longa (white-space: normal), que quebra em qualquer espaço e depois de fração. Medido no navegador:
- M16.2: "... + (3/2" no fim de uma linha e ")i" sozinho na seguinte; no ar cabia inteira. Imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/img/z-M16-0-novo.png e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/img/z-M16-0-velho.png
- M06.3: "log 10 − log" / "4 ≈ 1 − 0,60", com o log longe do 4
- Q07.1: "Q = 500 ×" / "1 × 10 = 5 000 cal"; no ar "Q = 500 × 1 × 10 = 5" não quebrava
- Q08.5 em 1440: "10⁻³" / "mol/L"
- M07.3: "2 + 6 +" / "18 + 54"; no ar não quebrava

- Contraprova: Real, mas menor do que o relatado. Medi os 4.432 textos de teoria de Mat, Quí, Fís, Bio e Geo no navegador, nas duas versões: quebram 22 contas em 1280 e 18 em 1440, como dito. Mas boa parte já quebrava no ar. Caem dois exemplos: M06.3 ("log 10 − log / 4") e Q08.5 ("10⁻³ / mol/L") quebravam no mesmo lugar no ar. Ficaram piores 9 contas em 1280 e 6 em 1440 que no ar cabiam inteiras. Exemplos: M16.2 com ")i" sozinho na linha, M05 "800 − / 300", M07 "2 + 6 + / 18 + 54", Q07 "500 × / 1 × 10". Há também Q08 em 1440, com a raiz separada do que está dentro dela ("√ / (1,8 × 10⁻⁶)"). Em troca, o número de milhar que o ar partia ("J = 2 / 000") ficou inteiro. Imagem no ar, nova e consertada lado a lado: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-contas/comp.png
- Conserto: app/src/ui/Fracao.tsx:88 e app/src/estilo/tipografia.css:236. Na conta longa, dividir p.v com split(/ (?=[=≈→⇌] )/), pôr cada pedaço em <span className="mt-p"> com um espaço comum entre eles, e no CSS somar .mt-longa .mt-p { white-space: nowrap; }. Montei uma cópia com isso: em 1280 e 1440 todas as quebras passaram a cair antes de =, ≈, → ou ⇌. Conferi que nada estoura a largura só nos temas M05, M16 e Q08; falta conferir os outros. Como muda o visual, olhar o resultado antes de publicar.

### [consertar] Instrução fica cortada: "responda às questões 13 e"

- Quantos: 18 questões visíveis
- Prova: Também em app/src/logica/textoDoPrint.ts:26. A linha "14." que termina a frase da instrução é tirada como se fosse o número da questão:
- P3feaad50 (pucminas-2023-1, 14): "para responder às questões 13 e / 14." vira "para responder às questões 13 e"
- P94c7cc57 (uel-2020, 7): "responda às questões 6 e / 7." vira "... questões 6 e"
- P9ae153ac (uft-2023-2, 21): "para responder a QUESTÃO / 21." vira "... a QUESTÃO"

- Contraprova: Confirmado; no ar a frase vinha inteira. P3feaad50 ("questões 13 e / 14."), P94c7cc57 ("6 e / 7.") e P9ae153ac ("a QUESTÃO / 21.") terminam no ar. Contei 18 questões visíveis pela linha 26. Há mais 3 pela linha 24, que o outro conferente não viu: P0be8debc, P684c79aa e Pe195e941 ("para responder a / questão 43."). Não muda dado da questão, só deixa a instrução pela metade.
- Conserto: app/src/logica/textoDoPrint.ts:26 (e 24). Não tirar o número quando o texto antes dele termina em e, a, ao, à, às, and, to ou QUESTÃO/QUESTÕES/QUESTIONS (função instrucao em fix.ts). Testado: as três frases voltam inteiras. Na linha 24 o teste cobre só "questão" em minúscula (P684c79aa); para P0be8debc e Pe195e941, aceitar também a maiúscula quando a linha de cima termina em "responder a", "responder à" ou "base à".

### [consertar] Conserto de "fi" separado cola nomes em inglês

- Quantos: 10 questões visíveis, mais 2 com transcrição ("Safi reflects")
- Prova: app/src/logica/textoDoPrint.ts:21 junta toda palavra terminada em "fi" ou "fl" com a seguinte. "BFI funding" vira "BFIfunding" em pucrs-2022, questões 1 a 8 e 10 (ex.: P5ee0e8ba). "Molefi Kete" vira "MolefiKete" em Pd1adcdb7 (uema-paes-2026, 34). As outras cerca de 440 junções dessa regra e da de "çã o" estão certas.

- Contraprova: Confirmado: "BFI funding" vira "BFIfunding" em 9 questões visíveis da PUCRS 2022 (ex.: P5ee0e8ba) e "Molefi Kete" vira "MolefiKete" em Pd1adcdb7; "Safi reflects" só em 2 com transcrição. No ar estava certo. Listei as 260 junções da regra do "fi/fl": só essas três palavras estão erradas; as outras (confissão, Teflon, tetrafluoroeteno) estão certas.
- Conserto: app/src/logica/textoDoPrint.ts:21. Trocar /^wifi$/i por /^(?:wifi|bfi|safi|molefi)$/i. Testado: "BFI funding" volta.

### [nota] Recado da escada pede questões que já acabaram quando o nível tem só 1 ou 2

- Quantos: 250 dos 617 conteúdos têm algum nível com 1 ou 2 questões
- Prova: app/src/logica/nivel.ts:75-78. Básico com 2 questões, as 2 feitas e certas, e intermediário 4 de 9 certas: "Bom desempenho no nível atual. Faça também as do nível básico, que ainda têm poucas respostas suas." Não há mais o que fazer naquele nível, e o recado nunca sai. No ar o recado também era errado ("Avance para o nível básico").

- Conserto sugerido: Contar como faltando só o nível em que feitas < total.

### [nota] Restos de conta marcada pela metade, que já existiam no ar

- Quantos: 4 casos entre 445 contas distintas; nenhum é piora
- Prova: - M10.4: "Então sen [2x = 2 · 3/5 · 4/5 = 24/25]", com o "sen" na letra do texto
- M06.3: "[log 12 = 2] [log 2 + log 3 ≈ 1,08]", em dois pedaços
- Q12.2 cuidado: em "e o =CH₂ vira CO₂", o artigo "o" sai na letra à mão
- Q05.3: "100 mL de NaCl [1 mol/L + 300 mL] de NaCl"

### [nota] Caderno G13.2 ficou com dois itens iguais em formatos diferentes

- Quantos: 1 das 7 linhas que mudaram, em 2.339
- Prova: app/src/logica/caderno.ts:32. Novo: "quantitativa (anos 1950): modelos;" numa linha só, e o item irmão "crítica (anos 1970):" / "Milton Santos, Lacoste" em duas. No ar os dois quebravam depois dos dois-pontos. Nenhum texto se perde.

### [nota] Dois detalhes do "Ver em texto"

- Quantos: 1 questão no primeiro caso; 103 no segundo (ITA e UFJF)
- Prova: - P547bfde3 (unemat-2022-2, 29): a numeração da primeira parte do texto sai ("1 – O Arena conta a história" vira "O Arena conta a história"), mas "2 –" e "3 –" ficam.
- O número continua aparecendo fora do simulado quando "Questão 20. No contexto..." vem depois do texto de apoio (ex.: P2d69f829, ita-2020, 20). No ar já aparecia.

**Conferido:** Rodei as funções novas e as antigas (extraídas de HEAD e de 863af4583 para a minha pasta) sobre os textos reais.

1) Contas marcadas (partesExpressao, comContasMarcadas, desenhaFracoes): 3.602 textos da teoria das 9 matérias (nome do conteúdo, frase, título, oque, identificar, exemplo, cuidado), com e sem a matéria no contexto.
- Nenhuma letra ou sinal sumiu, repetiu ou trocou de ordem, nem no texto do documento nem no desenho.
- As frações empilhadas são exatamente as mesmas em todos os textos.
- Li uma a uma as contas marcadas de Bio, Quí, Mat, Fís e Geo. Nenhuma frase comum virou conta nova; saíram da letra à mão os falsos positivos antigos ("de −70", "e −73", "C=C").
- Pela minha checagem automática, textos com conta partida no meio caíram de 110 para 21. Quase todos os que sobraram têm só um rótulo em palavra antes do "=" e já eram assim.

2) comFracoes e quebra de linha (nq): 1.045.404 textos distintos por matéria (teoria, flashcards, resoluções do banco e das provas, revisões). A única diferença entre as versões é o span que não quebra; o mais longo tem 19 caracteres.

3) caderno.ts: 2.339 linhas. Mudaram 7 e nenhuma perdeu texto.

4) nivel.ts: 512 combinações dos três níveis, comparadas com a versão antiga.

5) Tempo das expressões regulares: pior caso real de 11 ms na conta, 9 ms no texto do print e 57 ms no comFracoes. Dez textos montados para travar não travaram.

6) textoDoPrint: 29.245 textos de print (416 provas mais o banco antigo). Nenhuma letra some em nenhum deles; o que some são números e hífens (achados abaixo).

7) No navegador, com as duas versões montadas na minha pasta: teoria e lista de conteúdos de Mat, Quí, Fís, Geo e Bio em 1280 e 1440 px, tema claro. Sem conta saindo do cartão, sem rolagem lateral e sem erro de página. O "Ver em texto" foi aberto em 5 questões, nas duas versões.

Programas, listas e imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/contas/

**Sem conferir:** - Tema escuro da letra das contas.
- Fórmulas em LaTeX: em Formula.tsx só li a mudança (entra a classe "cola"); não medi o efeito na tela.
- Imagens dos cartões: olhei de perto só M02, M07 e Q07 e alguns recortes de M01, M07 e M16; o resto da teoria foi medido por programa.
- Quebra de verso em poema ou canção fora de Português e Inglês: não medi. A regra junta linhas de 30 letras ou mais.
- Mais 335 pares de palavra com hífen não têm ocorrência no resto do material para comparar. Alguns parecem hífen de verdade ("livre-docência", "côncavo-convexas", "solução-padrão"), então o total de palavras coladas é um mínimo.
- As 113 questões de Bio, Quí, Fís e Mat em que sumiu uma sequência de passo 1 ou 5 (eixo de gráfico, calendário ou numeração de linha) não foram separadas uma a uma e ficaram fora da contagem do primeiro achado.
- textoIncompleto: não avaliei a qualidade, porque nenhuma tela usa a função ainda.


## Parte: figuras

### [consertar] Figuras centrais saíram do site porque a regra de palavras não as reconhece, às vezes com vaga sobrando no cartão certo

- Quantos: 8 casos claros, entre 87 títulos que saíram do site (Bio 28, Quí 42, Mat 17); o caso 8 ainda aparece em outro tema
- Prova: Conferido em rep.json e perdidas.txt; Tema.tsx linhas 126 e 134. Causas: a regra só conta palavras de 4 letras ou mais (pH, HIV, CFC, DNA não contam), não junta singular e plural (cone/cones, base/bases) e descarta a figura com nota 0.
(1) Q08 'Escala de pH com exemplos': no ar em Hidrólise de sais; agora em nenhum cartão, e 'pH e pOH' ficou só com a estrutura de Lewis do H₃O⁺ e uma vaga livre (prova-Q08.png).
(2) M11 'Cone circular reto: raio r, altura h e geratriz g': saiu de 'Pirâmides e cones', que agora mostra duas figuras de pirâmide, embora o exemplo do cartão seja um cone com geratriz (prova-M11.png).
(3) M17 'Conversão de 13 para a base 2 por divisões sucessivas': saiu de 'Bases e algoritmos', cujo exemplo é justamente '13 em binário... 1101'; entrou um segundo fluxograma.
(4) M14 'Curva normal: 68,27% a ±1σ...': saiu de 'Desvio padrão', que tem vaga.
(5) M16 'Plano de Argand-Gauss: z = 3 + 4i, módulo 5': saiu de 'Números complexos', que traz o exemplo |3 + 4i| = 5.
(6) M11 'Paralelepípedo retângulo: dimensões a, b, c e diagonal d': saiu de 'Prismas', cujo exemplo é uma caixa-d'água e que traz V = a·b·c.
(7) B08 'Principais hormônios humanos' (tabela com T₃/T₄, PTH, adrenalina, cortisol): em nenhum cartão, e 'Tireoide, adrenais e cálcio' ficou sem figura.
(8) B10 'Ciclo do HIV': saiu de 'Infecções sexualmente transmissíveis', que tem vaga (continua em B12).

- Contraprova: Refiz a prova com uma cópia minha das duas regras, tirada do git, sobre o conteúdo convertido de pub, e os 8 casos se confirmam. Os números batem: 87 títulos saíram (Bio 28, Quí 42, Mat 17). A maioria é troca boa; estes 8 são perda real em relação ao ar.

- Nota 0, com vaga sobrando: 'Escala de pH com exemplos' ('pH e pOH' tem 1 vaga), 'Curva normal' ('Desvio padrão' tem 1 vaga) e 'Ciclo do HIV' (IST tem 1 vaga; a figura continua em B12, por isso é o caso mais leve).
- Perderam a vaga pelo limite de 2 figuras: Cone (nota 4), 13 para a base 2 (nota 2), Argand 3 + 4i (nota 3, empatada com 'Forma polar') e Paralelepípedo (nota 1).
- 'Principais hormônios humanos' tem nota 1 em 'Tireoide, adrenais e cálcio', mas o cartão de Hipófise tem nota 2. A regra só aceita o topo ou nota 4 para cima, e a tabela some com Tireoide vazia.

Correção à causa apontada: em 5 dos 8 casos não é que a regra 'não reconhece' a figura, é o limite de 2 ou a exigência de topo. Contar siglas e plurais não resolveria todos.
- Conserto: app/src/telas/Tema.tsx, depois da linha 118 (dentro de FIGURA_DO_CARTAO), acrescentar 8 linhas:
'Escala de pH com exemplos': 'pH e pOH',
'Cone circular reto: raio r, altura h e geratriz g': 'Pirâmides e cones',
'Conversão de 13 para a base 2 por divisões sucessivas': 'Bases e algoritmos',
'Curva normal: 68,27% a ±1σ, 95,45% a ±2σ, 99,73% a ±3σ': 'Desvio padrão',
'Plano de Argand-Gauss: z = 3 + 4i, módulo 5 e argumento θ': 'Números complexos',
'Paralelepípedo retângulo: dimensões a, b, c e diagonal d': 'Prismas',
'Principais hormônios humanos: glândula, hormônio e efeito': 'Tireoide, adrenais e cálcio',
'Ciclo do HIV (retrovírus) no linfócito T CD4': 'Infecções sexualmente transmissíveis',

Simulei nos dados: as 8 entram no cartão certo. Só cedem lugar a planificação da pirâmide, o prisma triangular, o segundo fluxograma e 'Forma polar'; nenhum outro cartão muda. Não mexer na regra de palavras.

### [consertar] Ícone sem rótulo tomou o lugar de figura que explica

- Quantos: 3 cartões (4 ícones)
- Prova: B07 'Absorção, fígado e pâncreas': no ar tinha 'Vilosidade intestinal: capilares, vaso quilífero e microvilosidades', o assunto da primeira frase do cartão; agora mostra só os desenhos soltos 'Fígado' e 'Pâncreas' (prova-B07.png). O título de uma palavra do ícone vale nota 6; a vilosidade, nota 3.
B07 'Néfron e formação da urina': saiu 'Sistema urinário: rins, ureteres, bexiga e uretra' e entrou 'Néfron (ícone)', ao lado do esquema do néfron que já estava lá.
B10 'Nematoides parasitas': saiu a tabela 'Verminoses: agente e via de entrada' e entrou o desenho solto 'Ascaris lumbricoides'.

- Contraprova: Confirmado nos 3 cartões, e no ar os três tinham a figura explicativa.

- 'Absorção, fígado e pâncreas': Vilosidade tem nota 3; os ícones Fígado e Pâncreas têm nota 6 cada. A primeira frase do cartão é sobre as vilosidades.
- 'Néfron e formação da urina': Sistema urinário tem nota 4 (rins, ureteres, bexiga, uretra); 'Néfron (ícone)' tem nota 6, ao lado do esquema do néfron que já estava lá.
- 'Nematoides parasitas': a tabela 'Verminoses: agente e via de entrada' tem nota 0 e fica fora; o ícone 'Ascaris lumbricoides' entra com nota 1.

No terceiro cartão a causa não é a nota do ícone, é a nota 0 da tabela. Por isso a regra sugerida (ícone só entra quando sobra vaga) não traria a tabela de volta.

Procurei outros casos: 'Neurônio (ícone)', 'Cogumelo' e 'Pâncreas' em Insulina também entraram, mas não tiraram do cartão figura que ele precisasse.
- Conserto: app/src/telas/Tema.tsx, depois da linha 118, em FIGURA_DO_CARTAO:
'Vilosidade intestinal: capilares, vaso quilífero e microvilosidades': 'Absorção, fígado e pâncreas',
'Sistema urinário: rins, ureteres, bexiga e uretra': 'Néfron e formação da urina',
'Verminoses: agente e via de entrada': 'Nematoides parasitas',

Simulado: as três voltam. Absorção fica com Vilosidade + Fígado, Néfron com o esquema + Sistema urinário, e Nematoides com o ciclo da ascaridíase + a tabela.

### [consertar] Figuras que saíram de um cartão certo ou aproximado para um que não fala delas

- Quantos: 9 figuras em 6 temas
- Prova: P02 'Estrutura do texto dissertativo-argumentativo (4 parágrafos)': de 'Tipos de argumento' para 'Analogia como argumento'.
P03 'Gêneros jornalísticos, pirâmide invertida...': de 'Notícia' (que explica o lide) para 'Editorial', por uma palavra em comum ('jornal').
P11 'Linha do tempo das escolas literárias' e 'Origens: Trovadorismo, Humanismo, Classicismo': de 'Barroco' para 'Tópicos clássicos' (carpe diem, fuga da cidade).
P08 'Análise sintática de uma oração em árvore' e 'Termos essenciais...': saíram de 'Sujeito simples, composto e oculto', que ficou sem figura, para 'Complemento nominal × adjunto' e 'Indeterminado × sem sujeito'.
B12 'Plantas C3, C4 e CAM': de 'Estômatos e transpiração' para 'Hormônios vegetais', só pela palavra 'planta'.
B12 'Ciclo de vida da angiosperma e dupla fecundação': de 'Alternância de gerações' para 'Tecidos vegetais', só pela palavra 'endosperma'.
Q12 'Dióxido de nitrogênio': foi para 'Camada de ozônio' pela palavra 'radical', enquanto o CFC-12, de que o cartão fala, saiu do site.

- Contraprova: Real em parte: as mudanças de cartão aconteceram, mas só 5 figuras de Português pioram de fato em relação ao ar.

Piora:
- P02, dissertativo-argumentativo em 'Analogia como argumento', com vaga em 'Tipos de argumento'.
- P03, gêneros jornalísticos: a figura traz a pirâmide invertida e o lide, assunto de 'Notícia', que tem vaga. 'Editorial' também aparece nela, então é impreciso, não absurdo.
- P08: 'Sujeito simples, composto e oculto' ficou sem figura. A árvore mostra 'Sujeito simples', mas não mostra complemento nominal. 'Termos essenciais...', que tem um quadro 'Complemento nominal × adjunto adnominal', foi parar em 'Indeterminado × sem sujeito'.
- P11, linha do tempo em 'Tópicos clássicos' só pela palavra 'tempo'.

Não piora:
- P11 'Origens' em 'Tópicos clássicos' é aceitável: o quadro de Classicismo fala da imitação dos clássicos. No Barroco também não era o cartão dela.
- B12: 'Hormônios vegetais' e 'Tecidos vegetais' já tinham no ar uma figura alheia cada (estômato e partes da flor). Estômatos e Alternância ganharam figuras melhores, e C3/C4/CAM agora está no cartão certo em B03.
- Q12 'Camada de ozônio' tinha no ar SO₂ e SO₃, as duas erradas; agora tem o ozônio e só o NO₂ sobra. O CFC-12 estava em 'Chuva ácida'.
- Conserto: app/src/telas/Tema.tsx, depois da linha 118, em FIGURA_DO_CARTAO:
'Estrutura do texto dissertativo-argumentativo (4 parágrafos)': 'Tipos de argumento',
'Gêneros jornalísticos, pirâmide invertida e gêneros multimodais': 'Notícia',
'Análise sintática de uma oração em árvore (sujeito, predicado, complementos, adjuntos)': 'Sujeito simples, composto e oculto',
'Termos essenciais, integrantes e acessórios da oração': 'Complemento nominal × adjunto',
'Linha do tempo das escolas literárias (Trovadorismo ao Contemporâneo), proporcional': 'Barroco',

Opcional, melhora e não regressão: 'CFC-12 (diclorodifluorometano)': 'Camada de ozônio' (sai o NO₂).

Simulado: todas caem no cartão certo, P03 'Exposição × argumentação' não muda, e 'Quinhentismo, Barroco e Arcadismo' continua no Barroco. B12 fica como está.

### [consertar] Sólidos de Matemática no escuro: arestas tracejadas e linhas de h, r, g e m quase somem sobre a face azul-clara

- Quantos: 12 figuras de M11 (cerca de 54 linhas); 8 delas aparecem hoje em cartões: cilindro, cubo, esfera, pirâmide, prisma hexagonal, prisma triangular, sólido composto e tronco de cone
- Prova: figuraEscura.ts linha 433 clareia todas as linhas (#2F3A8F vira #A1AFFF, e verde, âmbar e vermelho sobem de tom), mas as faces continuam azul-claras. Contraste medido da linha sobre a face, no ar e na versão nova:
- Esfera, metade de trás do equador: 3,48 para 1,16 (a legenda diz 'metade de trás tracejada').
- Cone, base escondida: 4,11 para 1,16.
- Pirâmide, arestas escondidas: 2,61 para 1,21; apótema g: 2,10 para 1,12; m: 1,78 para 1,28; h: 1,76 para 1,32.
- Tronco de cone, base escondida: 3,82 para 1,24.
- Cilindro com cone: 4,46 para 1,07.
Imagens com claro, no ar e novo lado a lado: folhas/mat-s-101-00.png e folhas/mat-s-105-00.png. As letras ficaram boas; o problema é só das linhas.

- Contraprova: Desenhei as duas versões e medi traço a traço nas figuras de M11. As arestas escondidas caem muito sobre face clara (ar → novo): esfera 3,15 → 1,33; cone 2,90 → 1,44; pirâmide 2,63 → 1,21; tronco de cone 2,78 → 1,46; sólido composto 2,61 → 1,27. Na esfera a legenda diz 'metade de trás tracejada'. Das 43 linhas tracejadas, 22 pioraram.

Duas correções ao achado:
- Sobre face escura a versão nova melhorou: prisma 1,07 → 3,20, tetraedro 1,48 → 2,26. No conjunto a figura também ficou melhor que no ar, porque letras e fórmulas voltaram a ser lidas.
- As linhas coloridas perdem contraste (h da pirâmide 1,77 → 1,31; g 2,11 → 1,12), mas continuam distinguíveis pela cor. O que quase some são as arestas escondidas.

O conserto sugerido, voltar à cor de origem, traria de volta 1,07 no prisma e 1,27 na pirâmide.
- Conserto: app/src/logica/figuraEscura.ts, uma linha nova depois da 484 (const h = hex6(c);):
if (h === '#2F3A8F' && /stroke-dasharray="7 6"/.test(a)) { mudou = true; return '#FFFFFF'; }

A aresta escondida passa a branco, com a opacidade que já tem. Testei numa cópia: muda exatamente os 12 sólidos de M11 e nada mais em Mat, Quí e Por. O menor contraste das arestas escondidas sobe de 1,21 para 1,93, e todas ficam acima da versão nova atual.

Não pintar de branco as tracejadas coloridas: a legenda do cubo cita 'verde' e 'vermelho'. As linhas h, r, g e m podem ficar como estão.

Imagem do conserto: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-figuras/fixmat.png

### [consertar] Realce amarelo de Biologia ficou apagado em duas figuras cuja legenda diz 'em amarelo'

- Quantos: 2 das 5 figuras atingidas (B02); as duas aparecem em cartões
- Prova: A regra nova [style*="fill:#F5B83C"]{opacity:.45} (figuraEscura.ts linha 61) vale para toda forma amarela. No ATP o realce já era 50% transparente e caiu para cerca de 22%: as ligações da legenda '(em amarelo: ligações fosfoanidrido)' viraram um marrom quase igual ao fundo. No 'Ácido graxo saturado × insaturado (cis)', a 'dupla cis (amarelo)' ficou oliva-escura. Nas duas, o realce antigo não escondia letra. Imagem com o ar à esquerda e o novo à direita: prova-amarelo.png. Nas outras três (dissacarídeos, ligação peptídica, triglicerídeo) a mudança ajuda, porque a letra do átomo voltou a ser lida.

- Contraprova: Confirmado no arquivo e na imagem. No ATP as fitas já têm fill-opacity 0.5, e a regra nova multiplica por 0,45, o que dá cerca de 22%. No ácido graxo a única fita amarela cai de 100% para 45% e a 'dupla cis (amarelo)' fica oliva. As duas aparecem em cartões na versão nova: ATP em B02 e B03, ácido graxo em 'Lipídios'.

Ressalva: no ATP o realce do ar deixava os dois O das ligações com pouco contraste, então ali a mudança também ajuda um pouco a letra. A perda é clara no ácido graxo e moderada no ATP.

Nas outras três (dissacarídeos, ligação peptídica, triglicerídeo) a regra nova ajuda e deve ficar. São justamente as que têm elipse amarela atrás da letra; ATP e ácido graxo não têm nenhuma.
- Conserto: app/src/logica/figuraEscura.ts, linha 61, trocar o seletor por:
`svg:has(ellipse[style*="fill:#F5B83C" i]) [style*="fill:#F5B83C" i]{opacity:.45}`

Testei no Chromium numa cópia: ATP e ácido graxo voltam ao amarelo do ar, e a ligação peptídica continua como na versão nova. Aplicar os 45% só à elipse deixaria a fita em dois tons nas outras três.

Imagem: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-figuras/fixbio.png

### [nota] A cor de cartão usada na conta não é a do site

- Quantos: Todas as 157 de Mat e 44 de Por, de forma muito leve
- Prova: cartaoEscuro() (figuraEscura.ts linha 498) mistura 11% da cor da matéria; o cartão real usa 5% (base.css linha 103). Medido no navegador em Por: #181620 no cartão contra #1F192B no painel da figura. Em Português o painel aparece um tom mais claro que o cartão; em Matemática é o contorno das letras. A diferença é de 1,03 a 1,05 para 1 e o painel tem borda, então quase não se nota. O contraste do texto não piora, porque o cartão real é mais escuro.

- Conserto sugerido: Trocar 0.11 por 0.05 em cartaoEscuro para o painel e o contorno sumirem de vez.

### [nota] Cartões que perderam a única figura e falavam dela em parte

- Quantos: 4 dos 33 cartões que ficaram sem figura; a maior parte dos demais tinha figura que não era do assunto
- Prova: M14 'Média aritmética' ficou sem figura: 'Média, mediana e moda num gráfico' e o histograma foram os dois para 'Mediana e moda'. M03 'Juros simples' ficou sem 'Juros simples × compostos', que foi para 'Juros compostos'. P08 'Transitividade' ficou sem 'Transitividade verbal e tipos de predicado', que foi para 'Tipos de predicado'. P11 'Arcadismo' ficou sem 'Quinhentismo, Barroco e Arcadismo', que foi para 'Barroco'. Nos quatro a figura continua no mesmo tema, em cartão que também fala dela.

- Conserto sugerido: Se quiser, no empate dar preferência ao cartão que ainda não tem figura.

**Conferido:** FIGURAS NO ESCURO. Gerei com a função nova a versão escura de todas as figuras únicas: Mat 157, Quí 294, Por 44 e Bio 217 (712). Todas as 495 de Mat, Quí e Por ganharam versão escura.
- Por programa, nas 495: nenhum texto nem atributo do desenho mudou, só cores.
- Contraste de cada texto medido no Chromium sobre a cor real do cartão no escuro (17 a 18 mil trechos nas 4 matérias, versão nova contra a do ar). Abaixo de 4,5:1, Mat caiu de 3.321 para 3 trechos, Quí de 2.276 para 235 e Por de 581 para 37. Os 37 de Por são só o fim de uma figura comprida que ficou fora da captura; olhei a figura e está legível. Os de Quí são letras brancas dentro das bolinhas de átomo ou da escala de pH, iguais ao que está no ar.
- Olhei em folhas de contato todas as 495, com claro e escuro lado a lado na maior parte; 126 moléculas de Quí vi só no escuro (nelas só a letra da legenda mudou).
- Nenhuma letra sumiu, nenhum fundo branco sobrou, e as legendas que citam cor continuam certas em Mat, Quí e Por, fora os defeitos relatados nos achados.
- Contraste das linhas sem preenchimento: 847 em Mat, 1.471 em Quí e 38 em Por.
- Tempo de conversão por tema: no máximo cerca de 160 ms.

FIGURA POR CARTÃO. Rodei a função antiga e a nova nos 53 temas com figura (518 cartões) e refiz com o conteúdo final do build: resultado igual.
- Mudaram de cartão: 155 figuras (Bio 59, Quí 38, Mat 33, Por 25).
- Por título, saíram do site e entraram: Bio 28 e 13, Quí 42 e 33, Mat 17 e 19, Por 0 e 0.
- Cartões sem figura caíram: Bio 15 para 12, Quí 32 para 30, Mat 19 para 15, Por 138 para 131. Ficaram sem figura 33 cartões que tinham; ganharam 49.
- No geral melhorou muito: Carboidratos, Lipídios, Replicação, Sistema ABO, Reações orgânicas, Polímeros, Retas paralelas e Ângulos agora mostram a figura certa.
- Confirmei no build novo, no navegador a 1280 px, os temas Por P01, Mat M11, Bio B07 e Quí Q08, sem erro de JavaScript.

Provas gravadas em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/figuras/: folhas/ (folhas de contato), rep.txt e rep.json (cartão antigo e novo de cada figura), perdidas.txt (figuras que saíram, com a nota em cada cartão), prova-B07.png, prova-M11.png, prova-Q08.png, prova-amarelo.png.

**Sem conferir:** - As figuras de Biologia no escuro: conferi só o que mudou nelas (o realce amarelo, em 5 figuras) e o contraste do texto por programa; não olhei as 217 uma a uma.
- No site montado abri só 4 dos 53 temas, a 1280 px e no escuro. Não abri a 1440 px, e a captura do tema claro saiu escura, então o claro foi visto só nas folhas de contato.
- Não abri a lupa da figura; só li o código dela.
- A pertinência de cada figura ao cartão foi julgada pelo título da figura e pelo texto do cartão. Li o texto inteiro só dos cerca de 60 cartões mais suspeitos.


## Parte: telas-claro

### [bloqueia] "Ver em texto" apaga os números de tabelas e quadros da questão

- Quantos: 619 questões perdem um bloco de números que não é numeração de linha (1,2,3 / 5,10,15 / de 3 em 3), de 19.695 com "Ver em texto": Matemática 224, Inglês 116, Português 105, Física 54, Química 53, Biologia 30, Geografia 25, História 8, Filosofia e Sociologia 4. Parte é número de eixo de gráfico, parte é tabela. Lista em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/perdas.json
- Prova: app/src/logica/textoDoPrint.ts:20: t.replace(/(?:^\d{1,3}\n+){3,}/gm, '') foi feito para tirar a numeração das linhas do texto, mas apaga qualquer sequência de 3 ou mais linhas só com número. Confirmado no navegador, nas duas versões.
- mat/P8d415aec (ENEM 2023). No ar: "Gasto calórico (cal/h) / 248 / 764 / 356 / 492 / O dia da semana...". Na nova: "Gasto calórico (cal/h) / O dia da semana...".
- mat/Pce4b9008 (ENEM 2022). O quadro de pontos dos 5 jogadores ficou só com "I / II / III / IV / V", sem nenhum dos 20 valores.
Pelo programa, também: mat/P4c3df23b (ENEM 2025, área e produtividade somem), mat/P4188717 (Unesp 2024: somem 820, 195, 215, 350, 400 e 480 e sobra só o total 2 460) e mat/P7adc0334 (ENEM 2023, vendas 80/90/100 e 190/170/150).
O print acima continua completo e certo. Mas o texto oferecido ao aluno, que também é o texto alternativo para leitor de tela, sai com a questão impossível de resolver. No ar os números aparecem.
Imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/novo/tx-P8d415aec.png e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/ar/tx-P8d415aec.png (o mesmo com Pce4b9008).

- Contraprova: Não consegui derrubar. Rodei a função nova sobre os 19.695 textos de questões com "Ver em texto". No ar (863af4583, QuestaoCartao.tsx, textoAlternativo) o texto saía de q.enun sem filtro, e o arquivo textoDoPrint.ts nem existia. O defeito é só da versão nova.

Provas refeitas:
- P8d415aec: somem 248 / 764 / 356 / 492.
- Pce4b9008: somem os 20 pontos, ficam só I a V.
- P4c3df23b: somem 200/220/250/250/200 e 40/30/45/45/50.
- P4188717: somem 820 a 480 e fica o total 2 460.
- P7adc0334: some a tabela inteira e sobra a linha "l ll".

Quantidade: 1.358 questões têm algum bloco apagado. Em boa parte é mesmo numeração de linha (Português e Inglês). Em cerca de 450 é dado com certeza: Mat 220, Ing 56, Fís 50, Quí 50, Bio 26, Geo 21, Por 20, His 6, FS 1. Os 619 do achado são um teto: contam também numeração com o número da página no fim (5, 10, 15, 4).

O print continua completo, mas o texto do botão e o texto para leitor de tela escondem dado da questão. O conserto é de uma linha.
- Conserto: app/src/logica/textoDoPrint.ts:20. Trocar o replace direto por uma função que só apaga quando é numeração de linha:

t = t.replace(/(?:^\d{1,3}\n+){3,}/gm, (b) => { const n = b.trim().split(/\n+/).map(Number), d = n.slice(1).map((v, i) => v - n[i]), meio = d.length > 2 ? d.slice(1, -1) : d; return /^(por|ing|fs)$/.test(materia || '') && d[0] > 0 && [1, 3, 5].includes(meio[0]) && meio.every((v) => v === meio[0]) ? '' : b; })

O primeiro e o último número podem fugir do passo (1, 5, 10… e o número da página no fim).

Testei no banco inteiro: 552 questões recuperam os números, entre elas as 5 citadas. A numeração de linha continua saindo em cerca de 860 questões de Por/Ing/FS. Em 81 dessas matérias o bloco fica na tela, como no ar.

Acrescentar P8d415aec e Pce4b9008 em app/src/testes/numeroPrint.test.ts. Teste pronto da regra: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-telas-claro/tdp2.ts e t2.mjs.

### [consertar] Alguns prints encolheram até a letra ficar difícil de ler sem "Ampliar"

- Quantos: Por cálculo: 655 prints encolhem mais de 15%, quase todos ainda legíveis. 31 passam a ter menos de 10 px entre linhas, e 12 deles menos de 9,5 px. Os 12: P1d60f07c, P74fd44f2, Pbc70c1d1, Pb1d1de7d, Pa945ddc7, Pd03251dc, P2a35fc65, P2930bc81, Pc8d6ab67, P72e11862, P1b817e99, P545730fa.
- Prova: app/src/ui/QuestaoCartao.tsx:145: quando a medida da linha é descartada, passo vira 0 e a escala 1. Em imagem de 1000 px de largura, o piso de 40% passa a ser 400 px, sem levar em conta que a letra desses prints é miúda.
Medido no navegador:
- bio/P1d60f07c (UFPR 2026): largura de 624 para 400 px, distância entre linhas de 12,5 para cerca de 8 px.
- qui/Pb1d1de7d (UEL 2023): de 624 para 400 px, de 13,9 para 8,9 px.
- fis/P2930bc81 (UFU 2020): de 624 para 400 px, de 14,5 para 9,3 px.
- mat/P72e11862 (PUC-Rio 2026): de 624 para 421 px, de 13,9 para 9,4 px.
Em P72e11862 a primeira linha também fica colada no topo e o canto arredondado come a ponta do S de "Sejam".
Imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/m2-0.png, /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/m2-1.png, /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/escala0.png e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/pucrio-corte.png (esquerda no ar, direita nova).

- Contraprova: Confirmado no navegador, 1440 x 900. Comparei a versão nova com a mesma versão sem o descarte da medida, que reproduz a regra do ar. Não abri o site no ar.

Largura no ar e na nova:
- P1d60f07c: 624 para 400 px.
- Pb1d1de7d: 624 para 400 px.
- P2930bc81: 624 para 400 px.
- P72e11862: 624 para 421 px.
- P74fd44f2: 529 para 409 px.
- Pbc70c1d1: 600 para 400 px.

A causa é a apontada: passo = 0 em QuestaoCartao.tsx:145 leva a escala a 1 e o piso a 40% de 1000 px. A letra fica com 8 a 9,4 px entre linhas, e o piso da regra equivale a 10 px. O canto comendo a ponta do S de "Sejam" em P72e11862 também se confirma.

Dois atenuantes:
- Letra desse tamanho já existe no ar: pela minha medida, cerca de 190 prints têm menos de 9,5 px entre linhas. A nova acrescenta entre 12 e 44, conforme o método.
- O encolhimento faz parte da regra de a questão caber sem rolar. Entre os 2.327 prints com medida descartada, os que precisam rolar caem de 1.216 para 817.

Por isso não bloqueia.

O conserto proposto (usar d2) não resolve. Simulado nos 2.327, d2 deixa 57 prints abaixo de 9,5 px, contra 65 hoje, e não melhora P72e11862, Pa945ddc7, P74fd44f2 nem Pc8d6ab67.
- Conserto: app/src/ui/QuestaoCartao.tsx, três trocas:
1. Linha 145: trocar passo = 0 por passo = -1 (medida descartada).
2. Em useLarguraPrint: esc = passo > 0 ? Math.max(0.55, Math.min(1.9, 25 / passo)) : 1.
3. No piso: Math.min(alvo, (lado ? 0.3 : passo < 0 ? 0.5 : 0.4) * nw).

Testei no navegador nos 6 prints acima: todos ficam com 500 px de largura, e em P72e11862 o S deixa de ser cortado. Por cálculo, os 12 casos listados voltam a 10 px ou mais entre linhas. Entre os descartados, os que têm menos de 9,5 px caem de 65 para 23 (no ar são 20). Os que precisam rolar ficam em 912, ainda menos que os 1.216 do ar.

Imagem (no ar, nova, conserto): /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-telas-claro/lado-pr.png

### [consertar] Teoria: 37 figuras a menos, entre elas desenhos importantes, enquanto ícones soltos ganharam lugar

- Quantos: De 537 para 500 figuras à vista nos 53 temas; 21 temas ficam com menos figuras e 2 com mais. Listas em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/figs-ar.json e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/figs-novo.json
- Prova: app/src/telas/Tema.tsx:134-137 (figurasPorCartao): figura sem palavra em comum com o cartão, ou que chega quando o cartão já tem 2, não aparece em lugar nenhum. Comparei a tela de teoria dos 53 temas nas duas versões.
- bio/B07 (de 19 para 15): somem "Sistema digestório", "Vilosidade intestinal", "Sistema respiratório", "Coração em corte frontal", "Sistema ABO", "Sistema urinário" e "Rim". No cartão "Absorção, fígado e pâncreas" entram só os desenhos soltos "Fígado" e "Pâncreas". O cartão "ADH e aldosterona" fica sem figura.
- bio/B01: some "Célula animal com organelas rotuladas" (entra a comparação procarionte, animal e vegetal).
- bio/B08: somem "Principais hormônios humanos" e "Sistemas reprodutores".
- bio/B04: some o cariótipo da trissomia do 21.
- bio/B12: somem "Bacteriófago: ciclo lítico e lisogênico" e "Cinco reinos".
O encaixe em geral melhorou: por exemplo, "Carboidratos" deixou de mostrar a membrana e "Áreas compostas" ganhou as áreas hachuradas.
Imagens: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/ar/rl-bio07-inteira.png e /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/novo/rl-bio07-inteira.png.

- Contraprova: Confirmado por programa, com a função do ar e a nova sobre as mesmas figuras: 537 no ar, 500 na nova, 21 temas com menos. Os números batem com os da tela.

Em B07 (19 para 15) somem Sistema digestório, Vilosidade intestinal, Sistema respiratório, Coração em corte frontal, Sistema ABO, Sistema urinário e Rim. "Absorção, fígado e pâncreas" fica só com os desenhos Fígado e Pâncreas, e "ADH e aldosterona" fica sem figura. Os casos de B01, B04, B08 e B12 também se confirmam.

A causa está em app/src/telas/Tema.tsx, figurasPorCartao: a figura sem palavra em comum com o cartão (n > 0) ou que chega com o cartão cheio é descartada, mesmo havendo vaga em outro cartão do mesmo conteúdo. "Rim" nunca casa, porque só contam palavras de 4 letras ou mais.

Das figuras que sumiram, 37 cabem em cartão do mesmo conteúdo que ficou com vaga. As demais só trocaram de lugar com outra, e muitas trocas melhoraram o encaixe.

Atenuante: no ar já ficavam de fora 312 das 849 figuras. É perda de ilustração, não erro de conteúdo, por isso não bloqueia.
- Conserto: app/src/telas/Tema.tsx, em figurasPorCartao, logo antes do return:

unicas.forEach((f, k) => { const i = usadas.has(k) ? -1 : cartoes.findIndex((c, x) => f.subs.includes(c.sub) && out[x].length < 2); if (i >= 0) { usadas.add(k); out[i].push(k); } });

Testei: volta a 537 figuras no total.

Só isso não traz de volta Sistema digestório e Vilosidade, e deixa o ABO em "Vasos e pressão arterial". Fixar também em FIGURA_DO_CARTAO, com o título completo da figura:
- Sistema digestório… → Digestão química
- Vilosidade intestinal… → Absorção, fígado e pâncreas
- Sistema respiratório… → Ventilação e hematose
- Sistema ABO… → Sangue e coagulação
- Sistema urinário… → ADH e aldosterona
- Rim → ADH e aldosterona
- Célula animal (eucarionte)… → Comparação entre células

Com as duas mudanças, B07 volta a 19 figuras, cada uma no cartão do seu assunto. Só o Coração em corte frontal continua fora, porque o cartão já tem o esquema do coração.

Teste em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/verif-telas-claro/figs2.ts e figs2.mjs.

### [nota] Escada: a linha do título e o cartão "Treine sua evolução" se contradizem

- Quantos: Com o filtro inicial ENEM, por cálculo, 301 de 360 conteúdos não vão do básico ao avançado e mostram a contradição.
- Prova: #/m/mat/escada/M08.6: o subtítulo agora diz "21 questões reais · do básico ao intermediário" e, logo abaixo, o cartão continua com "Do básico ao avançado: você identifica em que nível tem mais dificuldade." (app/src/telas/Escada.tsx:111 e :122). No ar as duas linhas diziam o mesmo. Imagem: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/16-escada.png

- Conserto sugerido: Trocar a frase do cartão por uma que não cite níveis, por exemplo "Do mais fácil ao mais difícil: você identifica em que nível tem mais dificuldade."

### [nota] Vão antes do ponto depois de conta à mão que termina em π

- Quantos: Só incomoda à vista quando a conta termina em π: vi 2 casos no tema M08. Nas outras contas dos 3 temas medidos o vão é de 2,6 px.
- Prova: #/m/mat/tema/M08?aba=teoria, cartão "Círculo e setor": aparece "= 6π ." e "= 16π .", com espaço visível antes do ponto; no ar "16π." saía colado. A folga à direita de .mt dobrou (0,06em para 0,12em, app/src/estilo/tipografia.css:234): o vão antes da pontuação foi de 1,3 para 2,6 px em toda conta, e no π fica maior. A fórmula em linha ganhou a regra "cola" para isso; a .mt não. Imagem: /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/telas-claro/lado/pontua.png (em cima no ar, embaixo a nova).

- Conserto sugerido: Aplicar à .mt a mesma regra da fórmula em linha: sem folga à direita quando o texto seguinte começa por ponto, vírgula, dois-pontos ou parêntese.

**Conferido:** Versão nova (http://127.0.0.1:4830) contra o site no ar, em 1440x900 no claro, com contas de demonstração.

O QUE FOI CONFERIDO
- 19 rotas pedidas, com foto da tela e da página inteira. A revisão geral foi a de História (#/m/his/geral).
- 17 rotas extras, mais o login e o tema de Biologia B07: teoria de outras matérias, abas de conteúdo, revisão geral e essencial de Física, #/provas/enem, #/provas/ufpr, simulado por conteúdo, #/materias e #/revisao.
- 4 questões respondidas nas duas versões (Geografia, Física, Matemática e História), com "Ver em texto", "Ampliar" e todas as partes da correção.
- Sorteio de 90 questões aberto nas duas versões para medir o print.
- Por programa: tamanho dos 26.984 prints, 6.806 cortes de topo novos ou mudados, "Ver em texto" das 19.695 questões que aparecem como print e as figuras de teoria dos 53 temas.

RESULTADO GERAL
- Nenhum erro no console das 19 rotas pedidas, nenhuma rolagem lateral, nenhuma imagem quebrada e nenhuma sobreposição nas fotos olhadas.
- Os prints das 6 questões pedidas ficaram certos: o número e os riscos sumiram e o texto está inteiro.
- Simulados, Provas, Flashcards, treino de Física, #/materias, #/revisao e simulado por conteúdo ficaram idênticos ao que está no ar.
- Os títulos de tela que estavam em Familjen passaram a Inter Tight (tema, revisão geral, página não encontrada). Continuam em Familjen, como já estavam no ar: o h1 "Simulados", o h1 das telas de questão e os títulos dos cartões de teoria.

MUDANÇAS QUE O DONO VAI NOTAR
Têm cara de design (cabe aprovação dele, ou confirmar que só cumprem decisão anterior):
1. Anel de "% de acerto" no topo da matéria: o trilho passou de cinza claro para um tom da cor da matéria.
2. Teoria: a conta inteira do "Exemplo" e do "Cuidado" agora vai na letra à mão azul (antes só pedaços). Segue a decisão de 27/11, mas muda bastante o texto.
3. "No caderno": a lista de abertura em História, que vi, e em Inglês, Geografia e Filosofia, segundo o CSS, ganhou pauta e tinta azul (era texto preto sem linhas). Em Física, os itens com fórmula ganharam pauta e ficaram mais altos.
4. Figuras da teoria trocaram de cartão e algumas saíram (ver achado).

Correções de defeito (não precisam de aprovação):
5. Títulos do tema, da revisão geral, da revisão essencial e da página não encontrada em Inter Tight, mais pesados (decisão de 02/12).
6. Prints sem número, sem faixa colorida e sem riscos da página; muitos mudaram de tamanho.
7. "Ver em texto" em parágrafos corridos.
8. Fonte do print quebra em duas linhas em vez de terminar em reticências.
9. Menu do Início não desce mais 8 px.
10. Bolinhas da correção espaçadas por igual.
11. "Em preparação" centrado no cartão.
12. Risco do login só embaixo de "erro".
13. Tabela "Seu desempenho" alinhada, cerca de 10 px mais alta.
14. Escada com a faixa de níveis real.

OBSERVAÇÃO SOBRE A COMPARAÇÃO
O site no ar foi publicado às 02:24 e a base 863af4583 é das 03:28. Por isso alguma diferença de texto de resolução (por exemplo a pegadinha de Pe6d94f51, agora com 4 partes) vem da super revisão já juntada antes, e não desta entrega.

**Sem conferir:** - Tema escuro e 1280 px (outra parte da conferência).
- Simulado em andamento, com o print com número e a resposta ao lado, e o resultado do simulado.
- "Seu desempenho", "Meu progresso" e o aviso por nível com conta cheia de respostas: só vi contas novas, com tudo em zero.
- Resolução animada rodando do início ao fim: vi só o cartão "Assistir resolução".
- Etiqueta "Prova-alvo" na lista de provas e o cartão do livro na revisão em foco: mudaram no CSS, não fotografei.
- Prints: dos 26.984, só 97 foram abertos no navegador; o resto foi por cálculo. A medida da letra na tela é estimada pela distância entre linhas de outros prints da mesma prova.
- "Ver em texto": li o antes e depois de 5 questões e confirmei 2 no navegador. Não separei, nas 619, quais perderam número de tabela e quais perderam só número de eixo de gráfico.
- Figuras: contei e comparei os títulos nos 53 temas, mas não julguei uma a uma se o cartão novo é o melhor.


## Parte: telas-escuro

### [consertar] Teoria em cartões: 87 figuras que estão no ar deixam de aparecer, e parte delas é a figura do próprio assunto do cartão

- Quantos: 87 figuras distintas saem (Matemática 17, Química 42, Biologia 28) e 65 entram. Figuras mostradas: Matemática 141 para 138, Química 151 para 139, Biologia 193 para 173. 33 cartões que tinham figura ficam sem nenhuma. Das 119 retiradas, contadas por tema, em 47 havia vaga em cartão do mesmo conteúdo. Em Português nenhuma figura some.
- Prova: Causa: app/src/telas/Tema.tsx:134 (figurasPorCartao) descarta a figura cujo título não repete palavra do cartão, mesmo com vaga, e o limite de 2 deixa passar a menos útil. Rodei a função nova e a antiga sobre todos os temas e conferi as legendas na tela em B01, B07 e M09.
- Matemática M11, 'Pirâmides e cones': no ar = 'Cone circular reto: raio r, altura h e geratriz g' + pirâmide; na nova = pirâmide + 'Planificação da pirâmide'. O cone sumiu, e o exemplo do cartão é de um cone (lado/96-mat-M11-p1.png).
- Biologia B07, 'Absorção, fígado e pâncreas': 'Vilosidade intestinal' e 'Enzimas digestivas' deram lugar às figuras soltas 'Fígado' e 'Pâncreas'.
- B07, 'Néfron e formação da urina': 'Sistema urinário' deu lugar a 'Néfron (ícone)'. 'ADH e aldosterona' ficou sem figura.
- Também saem: 'Célula animal com organelas rotuladas', 'Sistema digestório', 'Sistema respiratório', 'Partes da flor', 'Escala de pH com exemplos', 'Baricentro', 'Incentro' e 'Ortocentro'.
Imagens: leg-ar-bio-tema-B07.png e leg-nova-bio-tema-B07.png. Lista completa em figs.json.

- Contraprova: Os números batem. Refiz a conta com programa próprio (função do ar e a nova sobre os mesmos dados; figuras.json e materia.json não mudaram entre 863af4583 e HEAD).
- Saem 87 figuras distintas: Matemática 17, Química 42, Biologia 28.
- Figuras mostradas: 141 para 138, 151 para 139 e 193 para 173.
- 33 cartões que tinham figura ficam sem nenhuma. Em 47 das 119 retiradas havia vaga em cartão do mesmo conteúdo.

Mas o achado está exagerado. A maior parte das retiradas é correção, porque no ar a figura estava no cartão errado: membrana em 'Carboidratos', Baricentro em 'Ângulos e paralelas', fluxograma em 'Soma da PG', Ureia em 'Carboidratos', 'Partes da flor' em 'Tecidos vegetais'. Baricentro, Incentro e Ortocentro não são defeito. O relato também omite o saldo: 49 cartões ganham figura e 33 perdem, ou seja, 330 cartões com figura contra 314 no ar.

O defeito real é menor: figuras do próprio assunto que no ar estavam no cartão certo, ou têm lugar certo vago, e somem.
- Matemática M11, 'Pirâmides e cones': sai o cone (o exemplo do cartão é um cone de raio 3 e altura 4) e entra a planificação da pirâmide. Conferi na imagem conf-atelie/escuro1280/lado/96-mat-M11-p1.png.
- Biologia B07, 'Absorção, fígado e pâncreas': sai 'Vilosidade intestinal', assunto da primeira frase do cartão, e ficam 'Fígado' e 'Pâncreas'.
- B07, 'Digestão química': sai 'Sistema digestório'.
- B07, 'Néfron e formação da urina': sai 'Sistema urinário' e entra 'Néfron (ícone)'. 'ADH e aldosterona' fica sem figura, embora exista a figura 'Néfron: ... ação do ADH e da aldosterona'.
- B01: 'Célula animal com organelas' some, com vaga em 'Lisossomo e peroxissomo'.
- B08: 'Principais hormônios humanos' some, com 'Tireoide, adrenais e cálcio' vazio.
- Q08: 'Escala de pH' some, com vaga em 'pH e pOH'.

Não bloqueia: nenhum texto nem questão muda.
- Conserto: Arquivo app/src/telas/Tema.tsx, dois ajustes. Não preencher vaga com figura de nota zero, como o conferente sugeriu: isso traria de volta as figuras no cartão errado.

1) Em FIGURA_DO_CARTAO (linhas 97-119), acrescentar:
- 'Cone circular reto: raio r, altura h e geratriz g': 'Pirâmides e cones'
- 'Sistema digestório: tubo digestório e glândulas anexas (esquema frontal)': 'Digestão química'
- 'Vilosidade intestinal: capilares, vaso quilífero e microvilosidades': 'Absorção, fígado e pâncreas'
- 'Sistema urinário: rins, ureteres, bexiga e uretra': 'Néfron e formação da urina'
- 'Néfron: filtração, reabsorção, secreção; ação do ADH e da aldosterona': 'ADH e aldosterona'
- 'Escala de pH com exemplos': 'pH e pOH'

2) Em figurasPorCartao, depois do laço que preenche 'out' (linhas 136-137), rodar uma segunda passada só nas vagas, com todos os pares de nota maior que zero ainda não usados, na mesma ordem.

Testei numa cópia (conf-atelie/verif-escuro/conserto3.ts). Mudam só 13 cartões, todos para melhor ou neutros. O caso mais fraco é o cariótipo da trissomia, que entra em 'Gametogênese'. Matemática vai a 139 figuras, Química a 142, Biologia a 178, e Português fica em 50.

### [consertar] Figuras de Português no escuro: ícones, barras e bolinhas ficaram apagados sobre o painel que virou escuro

- Quantos: 4 figuras de Português, cerca de 50 formas
- Prova: Causa: app/src/logica/figuraEscura.ts:479-485 mantém a cor de origem em toda forma com opacidade. O painel mudou de branco para escuro, mas essas formas não clarearam. Contraste com o painel (no ar, painel branco, para a nova):
- 'Pronomes demonstrativos' (P07): pessoa e livro azuis 5,1 para 2,4; livro roxo 5,2 para 2,4 (c5.png).
- 'Oração adjetiva restritiva × explicativa' (P09, P10): bolinhas roxas 4,6 para 2,3; verdes 3,7 para 2,9.
- 'Paratexto: partes de uma página de notícia' (P01, P03): barras de 3,0 a 3,8 para 2,0 a 2,6 (lado/92-por-P01-p1.png).
- 'Linha do tempo das escolas literárias' (P11, P12): faixas de 2,2 a 2,6 para 1,6 a 2,0.
Os textos dessas figuras estão bons.

- Contraprova: Confirmado por medida e por imagem. No ar essas figuras apareciam no tema escuro com o painel branco. Na nova, o painel vira #1F192B e trocaPar (figuraEscura.ts:479-485) mantém a cor de origem em toda forma com opacidade.

Contraste da forma com o painel, no ar e na nova:
- Pronomes demonstrativos: azul 5,08 para 2,45; roxo 5,16 para 2,41.
- Oração adjetiva: roxo 4,64 para 2,28; verde 3,72 para 2,88.
- Paratexto: barras de 3,02 a 3,76 para 2,02 a 2,58; montanha da foto 2,77 para 1,74.
- Linha do tempo: faixas de 2,17 a 2,58 para 1,65 a 1,95.

São 4 das 44 figuras de Português e 49 formas coloridas. As outras 40 não têm o problema.

É defeito pequeno: nada some, as bolinhas e as faixas têm contorno claro, os rótulos estão na cor certa e nenhum texto fica abaixo de 4,5:1. No conjunto a figura melhorou, sem o quadro branco no escuro. Em Matemática e Química formas parecidas também ficam abaixo de 3:1, mas a cor delas já era essa sobre o mesmo cartão escuro no ar, então não é piora desta versão.
- Conserto: Arquivo app/src/logica/figuraEscura.ts, função trocaPar. Antes do svg.replace (depois da linha 'let mudou = false;'):

const painel = /<rect x="1" y="1"[^>]*rx="20" fill="#FFFFFF"/.test(svg);

E trocar a linha 'const transp = ...' por:

const forte = painel && !texto && [...a.matchAll(/\b(?:fill-)?opacity="([\d.]+)"/gi)].reduce((n, x) => n * +x[1], 1) >= 0.5;
const transp = !texto && !forte && /\b(fill-)?opacity=/i.test(a);

Testei numa cópia (conf-atelie/verif-escuro/figCons.ts). O painel existe nas 44 figuras de Português e em nenhuma de Matemática (157) ou Química (294). Mudam só as 4 figuras citadas, os textos abaixo de 4,5:1 continuam em zero e as formas sobem para 4,4 a 6,3; a montanha da foto vai a 3,5 e as faixas da linha do tempo a cerca de 3,0 a 3,4. Imagens lado a lado (ar, nova, conserto) em conf-atelie/verif-escuro/x1.png a x4.png; olhei x1, x3 e x4.

### [nota] Sobrou o tom fechado ao lado do novo em três lugares

- Quantos: 3 lugares: 9 matérias no cartão do Treino geral; Flashcards nas matérias de cor fechada; correção das matérias de texto
- Prova: Nenhum piorou em relação ao ar; agora destoam das barras claras vizinhas.
1) Faixas laterais do cartão 'Treino geral' (app/src/estilo/telas.css:124, --p), na tela da matéria e em #/m/<matéria>/treino. Contraste com o cartão: Matemática 2,0; História 2,3; Inglês 2,4; Geografia 3,0; Português 3,2 (lado/03-mat-inteira.png, lado/05-ing-inteira.png).
2) Flashcards, bolinha do 'Próximo: Português' no rodapé (app/src/telas/FlashcardsGeral.tsx:190, paleta.principal): #8A3FD1 sobre #2B2722 = 2,6:1 (lado/16-flash.png).
3) Correção em texto, risco ao lado da citação (app/src/estilo/correcao.css:258, --p a 45%): cerca de 1,3:1 em História e Inglês, ao lado do número que agora ficou claro (lado/54-cor-geo-Pba25ce11-inteira.png).

- Conserto sugerido: No escuro, usar --c nas faixas do Treino geral e no risco da citação, e o tom de texto escuro da paleta na bolinha do 'Próximo'. É mudança de cor: passa pelo Aprovo do dono se não estiver coberta pela aprovação desta entrega.

### [nota] Sólidos de Matemática no escuro: as linhas de medida clarearam junto e se destacam menos sobre a face lilás

- Quantos: Medido em 2 sólidos de M11 (cilindro e pirâmide). Os outros com linha sobre face clara usam a mesma troca; não medi um a um.
- Prova: M11, app/src/logica/figuraEscura.ts (PAR_ESCURO aplicado ao traço). Contraste da linha com a face (no ar para a nova):
- pirâmide: g 2,1 para 1,1; m 1,8 para 1,3; h 1,8 para 1,3.
- cilindro: r no topo 1,8 para 1,3.
Ainda se distinguem pela cor (rosa, verde, amarelo) e as letras ficaram mais legíveis que no ar. Imagem: f-solidos.png (no ar à esquerda, nova no meio e à direita).

- Conserto sugerido: Manter a cor escura de origem nos traços que passam por cima das faces claras.

### [nota] Conta à mão no meio da frase: três detalhes de espaço e de letra

- Quantos: Vi 2 casos de fração colada, 1 de frase com duas letras e 1 de parênteses
- Prova: 1) Fração no fim da conta seguida de palavra fica quase colada: '−b/a e têm produto' (M04, 'Soma e produto das raízes', c6.png) e '(1/2)³ = 1/8 do volume' (M11, 'Troncos e sólidos compostos', f3.png). Causa: app/src/estilo/tipografia.css:238-239 zera a folga também quando vem palavra, não só pontuação.
2) Na mesma frase de M04, −b/a sai na letra à mão e c/a na letra do texto (no ar, as duas saíam na do texto).
3) M10, 'Identidades e arco duplo': em '(sen x + cos x)²' o miolo ficou à mão e os parênteses e o ² na letra do texto. No ar era tudo na mesma letra (lado/94-mat-M10-p1.png).
Nenhum caractere se perdeu nos trechos vistos.

- Conserto sugerido: Aplicar a regra de folga zero só quando o próximo caractere for pontuação, como já é feito em .fm-em-linha.cola. Incluir na conta o parêntese com expoente que contém sen ou cos.

**Conferido:** Nada bloqueia a publicação: comparei 87 telas da versão nova (127.0.0.1:4830) com o que está no ar, 1280x800, tema escuro, com o mesmo progresso nas duas (3.174 respostas em 9 matérias).

Telas fotografadas (janela e página inteira):
- Todas as rotas pedidas; o tema de Português com figura foi P07, mais P01, P09 e P11.
- Folha do simulado ENEM 2024 com 2 respostas e resultado de um simulado por conteúdo.
- 16 correções, 14 delas com resposta errada, e 7 em tela cheia.
- Mapas dos temas, escadas, revisão geral, revisão em slides, revisão em livro e perfil.

Medido por programa em cada tela, nova contra no ar:
- 0 rolagem lateral, 0 erro de console na nova, 0 texto novo cortado ou fora do cartão e 0 texto novo abaixo do contraste mínimo.
- Figuras de Matemática, Química e Português no escuro (495 figuras, 14.867 textos): nenhum texto abaixo de 3:1.
- Largura do print em 77 questões: nenhuma encolhe depois que a tela assenta.

Barras, pontos e linhas de progresso no tom claro: ficou bom e coerente.
- Início, faixa de temas, cartão do tema, "O que você vai encontrar", Treino geral, escada, linha do topo da questão, pontos da revisão e abas usam agora o mesmo tom.
- Contraste do preenchimento com o trilho: 3,7:1 ou mais no Início e 3,9:1 ou mais nas outras telas.
- Sobraram poucos lugares com o tom fechado, descritos nos achados.

Também melhoraram em relação ao ar:
- "Noite" e "Minha região" marcados aparecem no escuro.
- As figuras de Matemática deixaram de ser borrão e os painéis de Português deixaram de ser brancos.
- Os dias do gráfico não se tocam mais e os botões "Treinar" ficaram alinhados.
- O cabeçalho da questão cabe em uma linha.
- O print de Pe6d94f51 está sem o número e o de E5938146 está sem a tarja azul.

As imagens lado a lado (esquerda = no ar, direita = nova) estão em /tmp/claude-0/s/693918806323/scratchpad/conf-atelie/escuro1280/lado/.

**Sem conferir:** - 1440 px e tema claro (fora desta parte).
- Animações rodando: as fotos foram tiradas com movimento reduzido.
- Prints um a um: vi cerca de 15 e só medi a largura em 77. Riscos laterais, letra da alternativa coberta e "Ver em texto" não foram conferidos aqui.
- Temas de teoria: vi 13 na tela. A distribuição das figuras foi conferida por programa em todos, e as legendas na tela em Biologia B01 e B07 e Matemática M09.
- Revisão em slides: só a capa e a primeira questão. Os pontos de passagem entre slides (.rv-pontos, .rv-linha) continuam no tom fechado no código, mas não os vi na tela.
- Painel de domínio (dominio.css) e login no escuro.
- Folha de simulado com certo/errado preenchido em prova inteira: só vi o resultado de um simulado de 2 questões.
