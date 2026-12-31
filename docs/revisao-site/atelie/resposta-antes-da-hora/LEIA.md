# Resposta antes da hora (varredura de 31/12/2026)

Pergunta feita a cada tela do computador: antes de responder, alguma coisa entrega a resposta ou elimina alternativa? Cinco leitores olharam,
cada um num grupo de telas (questão, treinos, simulados, flashcards, listas e livro), com contagem por programa nas 27.117 questões no ar; dois
conferentes tentaram derrubar cada achado no navegador.

## 1. Consertado no código (ramo `atelie-resposta-antes`)

| O que entregava | Alcance antes | Agora |
|---|---|---|
| **A questão nova piscava já corrigida** ao passar para a próxima: a letra certa dela em verde e "A resposta correta é…", por 8 a 51 ms. Tela da questão, Revisão de hoje, simulado com "Resolução após cada resposta", "Refazer erradas" e "Recomeçar" do Treino geral | 40 de 42 passagens filmadas | 0 de 42; nenhuma cor da anterior sobra nas letras da nova |
| **Nota da prova com o gabarito**, logo acima de "Começar simulado" ("as questões 86 e 87 têm gabarito A e C") | 9 questões em 8 provas (UFPR 2022 a 2026, UECE 2024.1, UFRR 2025, UFT 2024.2) | O filtro da nota (`converte.py`) tira número com letra; só essas 8 das 415 notas mudaram |
| **"Refazer", "Treinar básico", "Continuar" e "Começar"** do plano abriam a questão já corrigida, se respondida na mesma visita | todo conteúdo, nível ou tema terminado | Abrem em branco. "Continuar" segue para a próxima do conteúdo, sem reabrir a que acabou de ser feita. Anterior, Voltar e F5 continuam reabrindo corrigida |
| **Exemplo da aba Teoria que é a própria questão**, resolvida | 127 questões têm a frase ou a prova citada (126 em Português); em 47 o exemplo dá a resposta | O exemplo só aparece depois de responder, como o "Cuidado" e a linha do caderno que citam a questão |
| **Fórmula certa quase sempre na 1ª opção** ("Antes de ver: qual é a fórmula?") | 87 de 108 slides | 37, 37 e 34 vezes em cada lugar; a ordem não muda quando o slide reabre |
| **Flashcard e frase da mesma rodada** que se respondem ("Maiêutica" no cartão, `maiêutica` na frase) | de 5% (História) a 48% (Física) das rodadas sorteadas, por um critério largo de palavra igual | 0% em 400 rodadas de cada matéria; a rodada continua com 15 itens |
| **Caixa da frase do tamanho da resposta** ("artéria" ou "veia"?) | 360 de 360 frases | Todas começam com a mesma largura e crescem com o que o aluno escreve |
| Leitor de tela ainda dizia a letra certa depois de "Refazer as perguntas" no livro de Matemática | 1 pergunta por vez, na lição M10.4 | Diz "Perguntas prontas para refazer." |

Prova: `app/src/testes/respostaAntesDaHora.test.ts`.

## 2. Texto que entrega (sessões de conteúdo)

### 2.1 Teoria com a própria questão como exemplo (Português)

**Alcance conferido:** Refiz a busca e li as 38 da lista: as 38 procedem. Em quatro (P3f3c903, P1d81378, P5cebd90, P56a35fb) o exemplo entrega só metade da resposta. Em P549f3b5 o cartão que entrega é 'Discurso indireto' ('não era um pássaro'), não 'Discurso direto'. Em Pc50e81f quem entrega é o exemplo criado, não o 'Real'. O alcance é maior: a busca de 5 palavras seguidas perde citação curta. Achei mais 9 que entregam, citadas em 'faltou'. Total: pelo menos 47 de 5.147 de Português.

- por P522c76b (Unesp 2024): '…mesmo que nos custem amigos, a vida ou o sono (Unesp 2024): concessão'; gabarito C, concessão
- por P9a15f46 (Einstein 2023): 'Ele prometeu que veria o que podia fazer (Einstein 2023)'; gabarito A, veria
- por Pa5e0299 (Einstein 2023): 'Ele pede que o tio o largue (Einstein 2023)'; gabarito C, a mesma frase
- por P7a31438 (Einstein 2024): 'Não só cortava pescoços… (Einstein 2024): adição'; gabarito A, adição
- por P94b990a (Unesp 2015): 'vo-lo: vos é objeto indireto e o é objeto direto'; gabarito B
- por P0b83dd2 (Santa Casa 2024): 'contudo… equivale a não obstante'; gabarito A
- por Pb6e0c45 (Santa Casa 2025): 'tendo o tapete obstruído… : causa'; gabarito E, causa
- bio P9f037b6 (Santa Casa 2020): 'As membranas entre os dedos do embrião somem por apoptose'; gabarito D, apoptose

**Conserto:** O menor e mais seguro é por código: antes da resposta, tirar da página a linha 'Exemplo' só quando o trecho citado nela existe no texto da questão aberta (comparar sem acento e sem pontuação, com 3 palavras ou mais), e mostrá-la depois de responder. Vale também para a aba Teoria de telas/Treino.tsx. Tirar mesmo da página, não só esconder com aria-hidden, para tela e leitor dizerem o mesmo. Isso não cobre tudo. Em P9a15f46 a linha 'Como reconhecer' já diz '“Vou ver” vale “verei” e vira “veria”'. Em P549f3b5 e Pa9cccba o caderno diz 'sou → era' e 'terei → teria'. Nesses cartões, trocar os exemplos por outros verbos. A troca definitiva dos exemplos por trechos fora do banco continua valendo, e a conferência fixa deve usar 3 palavras, não 5.

O código já segura o exemplo até a resposta (parte 1). Falta o que o código não pega: em P9a15f46, P549f3b5 e Pa9cccba a linha "Como reconhecer" ou o caderno do cartão também dizem a resposta. As 47: P522c76b, P9a15f46, Pa5e0299, P7a31438, P94b990a, P0b83dd2, Pb6e0c45, Pdf25eee, P7db84a0, P9537783, P8ab796f, P045d440, Pcf69aae, P6d33a1f, P56a35fb, Pb676a24, Pbee6b4d, Pe263210, Pc50e81f, P549f3b5, P37fa4a0, P8bdc5c8, Pc70244d, P784699b, Pbe4a169, P5e27e7d, Pc7a70b2, P472e37e, Pa9fefb4, P49f378e, P3f3c903, P1d81378, P5cebd90, P81eb4f8, Pa9968ef, P9c9a643, Pbaa3d24, Pa60b4e3, Pad141a6, Pa9cccba, Pf387c35, Pda41d1f, P97b102d, P0dea6b3, P34c6f01, P60d18118, Pa177358. Em Pa5e0299, a linha do caderno "narração no presente: pede que... largue" ainda ajuda.

### 2.2 Frase para completar que já diz a resposta

**Alcance conferido:** Das 11 relatadas, 8 entregam mesmo, 2 são pistas fracas (por-k009, fis-k027) e 1 cai (por-k010). Meu programa, passado nas 360 frases, achou mais 1 clara e 1 fraca (ver 'faltou'). Total firme: 9 de 360 (2,5%).

- mat-k006 'P(doente | positivo) é o número de verdadeiros positivos dividido pelo total de ___' => positivos
- ing-k021 "A news item whose source is 'The Weather Channel' probably deals with the ___" => weather
- ing-k022 "A text that says 'Buy two, get one free!' wants the reader to ___ something" => buy
- por-k006 'Preferir pede "a", e não "do que": "Prefiro ler ___ ver televisão."' => a
- por-k009 'Hora exata leva crase: "A consulta começa ___ três horas."' => às; por-k010 'Visar... pede "a": "visa ___ melhoria"' => à
- fs-k001 'A passagem do mito ao ___...: explicar o mundo pela razão' => logos, mas 'razão' é aceita e está na frase
- fs-k011 'quando pode ser refutada pela experiência, isto é, quando é ___' => falseável, e 'refutável' é aceita
- geo-k002 'A Geografia ___, dos anos 1970, criticou a neutralidade...' => crítica; fs-k038 'Constituição ___ por ter ampliado os direitos sociais e de cidadania' => Cidadã; fis-k027 'de um meio de ___ índice de refração para outro de menor índice' => maior

**Conserto:** Reescrever só as 9 firmes, com a lente de fatos, sem mexer no fato cobrado. Em fs-k001, fs-k011 e geo-k023 há um caminho menor: tirar da lista de aceitas a palavra que a frase já diz (razão, refutável, mundiais). Atenção: 'refutável' é resposta correta em Popper; ali é melhor trocar 'refutada' na frase por outra expressão. Pôr na conferência fixa o programa que procura resposta e aceitas no texto, com lista de exceção para leitura (ing-k007, ing-k008, ing-k019, por-k036).

Também: geo-k023 ("fluxos financeiros mundiais… cidades ___", aceita "mundiais") e bio-k017 (escrever "Aa" conta como "aa").

### 2.3 Flashcard que aceita palavras da própria pergunta

**Alcance conferido:** Com o corretor real do site, 20 de 559 cartões aceitam palavras da própria pergunta. Sem os de Português em que a tarefa é apontar o termo e sem ing-d059, sobram 10 dos relatados. Achei mais 3 que não estavam na lista e confirmei no navegador (ver 'faltou'): por-d027, por-d052 e qui-d045.

- his-d071: 'Que revolução, iniciada em Portugal em 1820...' aceita 'Revolução de 1820' (Revolução do Porto)
- his-d013: 'Que revolução de 1383-85...' aceita 'Revolução de 1383' (Revolução de Avis)
- bio-d031: 'Como se chama a especiação que começa com uma barreira geográfica?' aceita 'especiação geográfica' (Especiação alopátrica)
- geo-d033: 'Como se chama a cidade que comanda fluxos (...) mundiais?' aceita 'cidade mundial' (Cidade global)
- geo-d006: 'Que meridiano é a origem das longitudes...' aceita 'meridiano de origem' (Greenwich)
- fis-d037: 'Que escala de temperatura (...) zero absoluto?' aceita 'escala absoluta' (Kelvin)
- his-d063: 'Que conferência (...) países afro-asiáticos' aceita 'conferência afro-asiática' (Conferência de Bandung)
- Os outros quatro: fs-d008 'filosofia moral' (Ética), fs-d014 'condição de guerra' (Estado de natureza), bio-d051 'mosquito da dengue' (Aedes aegypti), ing-d059 'boys' (Meninos)

**Conserto:** Mexer na pergunta, não no 'aceita': tirar um nome correto faria quem sabe errar. Em his-d071 e his-d013, tirar o ano e identificar por outro fato. Em bio-d031, '...que começa quando um rio separa a população?'. Em geo-d006, '...que passa por Londres e marca o zero das longitudes?'. Em bio-d051, tirar 'da dengue' ou passar 'mosquito da dengue' para 'quase'. Em ing-d059, não mexer.

Também: por-d027 ("substantivo"), por-d052 ("muitos candidatos na sala") e qui-d045 ("partícula de 2 prótons").

### 2.4 Descrição falada do desenho do flashcard com palavra aceita

**Alcance conferido:** 3 de 532, refeito com o corretor real: geo-d042 (caminhões), ing-d082 (propaganda), por-d026 (contra).

- geo-d042: 'Fila de três caminhões de carga numa estrada entre campos'. 'caminhões' é aceito (Rodoviário)
- ing-d082: 'Outdoor com a propaganda de um suco e um passante pensando nele'. 'propaganda' é aceito (Anúncio)
- por-d026: 'Canhão no chão apontado para cima, contra um avião ao longe'. 'contra' é aceito (Oposição)

**Conserto:** Trocar as três frases em desenhos2d.json pelas sugeridas. Passei as três novas pelo corretor e nenhum trecho é aceito, nem como 'quase'. A descrição continua dizendo o que há no desenho, então a acessibilidade não perde nada. Pôr na conferência fixa: nenhum trecho do texto alternativo pode ser aceito pelo corretor.

### 2.5 Prints da Acafe 2026: a certa sai um pouco mais clara

**Alcance conferido:** Inverno: a certa é a mais clara em 27 de 35 questões com uma alternativa destacada (58 medidas). Verão: 17 de 34 (59 medidas). Com diferença forte: 10 e 12 com a certa mais clara, contra 3 e 3 com uma errada. Dessas 22, 17 aparecem como print na tela (8 no inverno e 9 no verão); as outras 5 já aparecem como texto. Nas três outras provas da Acafe que medi, a certa não é favorecida: 14 de 36, 7 de 33 e 2 de 22.

- Pc2949a0e (inverno, q. 28): linha A mais clara que B, C e D; gabarito A
- P3f17afef (inverno, q. 35): "Apenas 3 afirmações são verdadeiras" mais clara; gabarito B
- P40523278 (inverno, q. 27): "60" mais clara; gabarito C
- Pea8b781c (verão, q. 1): linha B "O mural evoca sentimentos contraditórios..." mais clara; gabarito B
- P528aa411 (verão, q. 10): "Todas as afirmativas estão corretas" mais clara; gabarito A
- P91ff5b07 (verão, q. 23): linha D mais clara; gabarito D

**Conserto:** Igualar por programa só as linhas das alternativas dessas duas provas: esticar o contraste de cada alternativa até o ponto mais escuro e o tom médio ficarem iguais aos das outras três. Não mexe no texto nem na figura, e a questão continua fiel à prova. Conferir depois com rank.py: a certa não pode passar de cerca de 25% a 30% como a mais clara. Guardar o print original. O texto alternativo não muda.

### 2.6 Dicas que citam a letra certa

Já com a coordenação (91 casos). Os conferentes acharam por conta própria 22 dicas que citam uma única alternativa, e ela é a certa: qui Paf67083b, P2d900e47, P801606f5, Pcc856843, Pe311d2ab, P1150654f; ing P4ace9dcd, Pbd3651e4, Pa62dd17d; mat Pc696e6a2, P2ad417dd, Pfa3731af, P19f0cc4a, Pef595cc7, P52694ea1, P464fe526; por Pedef9038, P816f99bc, P6da9671b, P2566cc32, Pf2d73a78; his Pebf2cda1. Vale conferir se estão nas 91.

## 3. Decisão do dono (mudam o que ele vê ou aprovou)

Em ordem do que mais ajuda o aluno. Nada disto foi mudado.

### 3.1 Desenho do flashcard que é a própria resposta (17 fortes, fora de Inglês)

**Alcance conferido:** 24 de 476 fora de Inglês conferem como lista de suspeitos; eu separaria 17 fortes e 7 fracos. Não refiz a varredura dos 476. Vi também os 56 de Inglês: quase todos são contexto, mas ing-d009 ('twice a week', com duas bolas no calendário) mostra a resposta 'Duas vezes'.

- bio-d053: 'Que animal é o hospedeiro intermediário da esquistossomose?' com um caramujo grande desenhado. Resposta: Caramujo
- geo-d042: 'Qual modal predomina no transporte de cargas no Brasil?' com três caminhões na estrada. Resposta: Rodoviário
- fs-d055: 'Para Weber, o Estado detém o monopólio legítimo do uso de quê?' com um braço musculoso saindo do prédio do governo. Resposta: Força física
- fs-d002: 'Que elemento Tales de Mileto propôs como arché?' com uma gota d'água gigante. Resposta: Água
- mat-d024: 'Que polígono regular pavimenta o plano sozinho?' com um favo de hexágonos. Resposta: Hexágono
- his-d041: 'Que conquista política das mulheres brasileiras veio em 1932?' com uma mulher pondo o voto na urna. Resposta: Voto feminino
- fis-d063: 'Como é a direção da força magnética em relação à velocidade?' com as duas setas e o ângulo reto marcado. Resposta: Perpendicular
- qui-d006: 'Qual é a geometria da molécula de BF₃?' com a molécula trigonal plana desenhada. Resposta: Trigonal plana

**Conserto:** Levar ao dono só os 17 fortes e não mexer nos demais. Primeira saída, sem gastar: reescrever a pergunta para pedir o que o desenho não mostra (em geo-d042, perguntar outra coisa do transporte rodoviário). Segunda: trocar o desenho por uma cena do contexto, sem o objeto da resposta. Se o desenho mudar, mudar junto o texto alternativo em desenhos2d.json, que precisa continuar existindo. Nos 6 ou 7 fracos o desenho ajuda a lembrar e pode ficar.

### 3.2 Desenho do flashcard de Inglês que traduz a palavra (13 fortes)

**Alcance conferido:** Dos 20 relatados, julgo que 13 entregam mesmo: d001, d002, d009, d019, d038, d047, d049, d059, d068, d078, d079, d081 e d082. Os outros 7 (d017, d018, d048, d050, d080, d084, d089) só sugerem, e a palavra exata ainda depende do inglês. É julgamento a olho, sem contagem por programa.

- ing-d009: 'She trains twice a week', quantas vezes por semana? O desenho é uma semana de 7 quadrados com 2 bolas. Resposta: Duas vezes
- ing-d049: 'He is mean to animals', o que significa 'mean'? Homem gritando e tirando a comida do cachorro. Resposta: Cruel
- ing-d001: 'Most students failed the test', que parte foi reprovada? Três alunos tristes e um comemorando. Resposta: Maioria
- ing-d082: o que significa 'advertisement'? Um outdoor de suco. Resposta: Anúncio
- ing-d079: o que significa 'excerpt'? Um pedaço de jornal recortado com tesoura. Resposta: Trecho

**Conserto:** Levar ao dono só os 13. O menor gasto: trocar esses desenhos por outros do cenário da frase, reaproveitando peças quando der (em d009, só o menino chutando a bola, sem a agenda, recorte que se faz por programa). Mostrar o desenho só na correção mexe no cartão que ele aprovou, com o quadro à esquerda. Ao trocar, reescrever também a descrição falada, sem a resposta.

### 3.3 Revisão em slides: a frase para lembrar tem a resposta no texto de cima (255 de 1.162 slides)

**Alcance conferido:** O mesmo conjunto: 254 aqui e 255 no outro, porque um conta a descrição da foto. O total de 1.167 inclui os 5 slides de fs L06.6, conteúdo que não está no materia.json; o certo é 255 de 1.162. São 61 com 100% das palavras e 101 com 80% ou mais.

- his/H01.5#5: texto "os gregos venceram os persas... terminou com Atenas derrotada"; lacuna "Médicas: ___" = gregos × persas. Peloponeso: Atenas × Esparta
- geo/G03.2#1: texto "O vento sopra da alta para a baixa pressão"; lacuna "Vento: ___" = da alta para a baixa pressão
- his/H02.2#4: texto lista "aritmética, geometria, música, astronomia"; lacuna "Quadrivium: ___" = as mesmas quatro
- bio/B01.1#1: texto "Caudas insaturadas, dobradas, deixam a membrana mais fluida"; lacuna "Caudas dobradas e curtas: ___" = membrana mais fluida
- fs/L01.3#3: texto "o não ser não pode ser"; lacuna "O ser é; ___" = o não ser não é

**Conserto:** Fazer o conserto de código do achado irmão (não pedir a tentativa quando a tela já diz). Esconder só a legenda, sugerido aqui como conserto menor, quase não ajuda: em 228 dos 255 o texto sozinho já basta. Esconder o texto até a tentativa é o melhor para o aluno e pede o Aprovo do dono; nesse caso o texto deve sair também do leitor de tela até a resposta, e voltar depois dela.

### 3.4 "Revise seus erros" diz o nome do conteúdo antes de refazer

**Alcance conferido:** Refiz a conta com programa meu: nome do conteúdo só na certa em 363 de 7.764 questões com alternativas em texto (o relato diz 375; a diferença é o jeito de separar as palavras). Em 115 a certa tem até 4 palavras. As outras 19.353 só têm print e não dá para medir.

- por/Pf9fe85d (Einstein 2023): folha "Barroco e Arcadismo"; resposta A = barroco
- bio/P9f037b6 (Santa Casa 2020): folha "Apoptose e câncer"; resposta D = apoptose
- geo/Paefa680a (Santa Casa 2021): folha "Tempo e clima: elementos e fatores climáticos"; resposta C = clima
- fs/Pc6b55397 (ENEM 2025): folha "Ética e moral: conceitos"; resposta D = percepção de responsabilidade ética
- por/Pa8a4811c (Einstein 2022): conteúdo "Parnasianismo e Simbolismo"; resposta D = simbolista
- fs/P62949682 (Santa Casa 2022): conteúdo "migrações e xenofobia"; resposta A = xenofobia

**Conserto:** Trocar {sub} pela fonte ('Einstein 2023') em Materia.tsx:306 e tirar ', ${sub}' da descrição para o leitor de tela (291-295), que já diz a fonte. A descrição continua completa: qual questão, quando errou e quantos acertos faltam. Precisa da palavra do dono, porque ele aprovou o bloco em 16/12. Levar na mesma proposta a letra riscada da folha (ver 'faltou').

### 3.5 Lista do conteúdo mostra o conceito da questão que volta

**Alcance conferido:** 874 de 7.764 questões com alternativas em texto (11%) têm conceito que contém a certa inteira e nenhuma outra (o relato diz 879). Biologia 234, Geografia 179, Inglês 101, Filosofia e Sociologia 94, Português 83, História 76, Química 51, Física 41, Matemática 15.

- geo/Paefa680a: linha "Clima: sucessão habitual dos estados do tempo em um lugar... · volta hoje"; resposta C = clima
- bio/Pd122fa46 (Acafe 2024): "Apoptose: morte celular programada..."; resposta B = apoptose
- bio/P2b526dbd (Cederj 2022): "...é a mitose"; resposta A = Mitose
- bio/P1d8f4b0c (Cederj 2023): "Identificar o grupo de plantas avasculares: as briófitas"; resposta A = briófita
- bio/P6757d7c8 (Acafe 2022): "A pecuária é associada à emissão de metano..."; resposta C = Metano

**Conserto:** O proposto é o menor: textoDegrau(q, !!ult && !f) em Escada.tsx:208 e o mesmo em Revisao.tsx:220. O título vira a fonte enquanto a questão está na fila, e o leitor de tela continua lendo 'Errou', a fonte e a data de volta. O custo é que as erradas deixam de dizer do que tratam na lista, por isso a decisão é do dono.

### 3.6 Clicar numa das seis circuladas abre a resposta, não a rodada

**Alcance conferido:** 6 de 6 circuladas do exemplo (75 por acertar, 9 em branco). Pelo código, vale para todo resultado com mais de 6 questões por acertar.

- ENEM 2024, q. 13 (circulada): o clique mostra "Você marcou E. A resposta correta é D."
- ENEM 2024, q. 26 (circulada): "Você marcou C. A resposta correta é B."
- ENEM 2024, q. 35 (circulada): "Você marcou C. A resposta correta é D."
- ENEM 2024, q. 77 (em branco, circulada; não cliquei nela): pelo código, o clique abre a mesma correção

**Conserto:** Levar ao dono. O menor: clicar numa circulada ainda não refeita abre a rodada naquela questão; as outras casas continuam abrindo a correção, e 'Próxima' segue como está. Se mudar, o rótulo falado da casa tem de avisar (hoje diz 'Questão 13: errada, marcou E, circulada'): acrescentar 'refazer' e tirar o aria-expanded dessas casas, senão o leitor de tela anuncia que abre embaixo e a página muda. Deixar como está também é válido.

### 3.7 Teoria aberta antes da resposta mostra o nome do conteúdo

**Alcance conferido:** Refiz a contagem com programa próprio e deu igual: 165 de 24.582 questões com alternativas lidas (por 51, bio 35, geo 31, his 17, fs 14, qui 8, fis 7, mat 2) e 96 com uma só errada; 2.535 não puderam ser lidas. A mesma aba existe no Treino geral (confirmei com bio P9f037b6), mas ali só 2 das 359 questões do sorteio têm o caso (por P024f7e3 e his P71e1409e).

- bio P9f037b6 (Santa Casa 2020): cartão 'Apoptose'; gabarito D, apoptose
- bio Pbec384d9 (ENEM 2024): 'Sucessão ecológica'; gabarito B, sucessão ecológica
- por Pc786f71 (Unesp 2020): 'Parnasianismo / Simbolismo'; gabarito C, Parnasianismo
- bio Pba68aaa5 (UDESC 2024): 'Transcrição'; gabarito E, transcrição
- fis P0103b05b (UPE 2024): 'Reflexão, refração, difração e interferência'; gabarito C, interferência e difração

**Conserto:** O menor, sem mudar nada na tela: tratar a Teoria aberta antes da resposta como a Dica, gravando dica: 1 na tentativa. Assim o acerto com a teoria aberta não conta como lembrado, e a questão volta. Ainda assim é regra de estudo, então o dono decide. Esconder só o título não resolve, porque o texto do cartão repete o termo. Travar a aba até a resposta também fecha, mas muda o que o aluno vê. A acessibilidade não é afetada.

### 3.8 Nome do tema no pé da sessão de flashcards

**Alcance conferido:** Contei por programa e deu o mesmo: 15 de 559 cartões, os mesmos ids. Só na sessão de um tema. A barra aparece sem rolar em 1440x900 e 1280x800; em 1366x768 fica abaixo da dobra.

- fis-d023: 'Como se chama o produto da força pelo tempo?' com 'Impulso e quantidade de movimento' no pé. Resposta: Impulso
- fis-d022: mesmo tema. Resposta: Quantidade de movimento
- fs-d040: 'Para Durkheim, que processo a educação realiza...?' com 'Socialização' no pé. Resposta: Socialização (é o único cartão do tema)
- fs-d008: '... reflete criticamente sobre as normas morais?' com 'Ética' no pé. Resposta: Ética
- mat-d042: 'Se b^x = a, como se chama x...?' com 'Exponencial e logaritmo' no pé. Resposta: Logaritmo
- por-d070: 'A que escola literária pertence o verso...?' com 'Literatura: do Barroco ao Simbolismo' no pé. Resposta: Barroco
- Os demais: qui-d013, qui-d041, mat-d038, mat-d043, geo-d062, fs-d004, fs-d023, fs-d059, fs-d064

**Conserto:** Em FlashcardsGeral.tsx:290, mostrar nomeFiltro (o nome da matéria) no lugar de tema.nome durante a rodada inteira. Trocar só até a resposta faria o texto da barra pular a cada cartão. Muda um texto da barra aprovada, então o dono decide. O texto lido em voz alta é o mesmo da tela, então fica coberto junto.

### 3.9 "Revise seus erros" mostra a letra que ele marcou

**Alcance conferido:** Vi a letra riscada em print na Biologia. Nas outras 4 matérias do teste o mesmo bloco abriu com ctx=revisao, e o código é um só para todas. O leitor de tela também ouve 'você marcou C'.

- bio/P9f037b6: C riscada (certa é D)
- por/Pf9fe85d: D riscada (certa é A)
- geo/Paefa680a: E riscada (certa é C)
- his/P0007e774: C riscada (certa é A)

**Conserto:** Deixar como está é aceitável: o dono aprovou o desenho em 16/12. Se ele quiser fechar: quando a questão volta hoje, mostrar a fileira sem o risco e trocar, no texto falado, 'você marcou C' por 'você errou', sem apagar a frase. O risco continua no estado em que a questão ainda não abre.

## 4. Olhado e limpo

Fonte e link da questão (não levam ao gabarito), título da aba, trilha do Voltar, "Ver em texto", ordem do simulado por conteúdo, mapa do simulado, busca
(não devolve o verso do cartão), cartas de trás do leque, resposta anterior ao refazer pelo botão "Refazer do início", texto dos prints ("Gabarito:", ►).

## 5. Ficou de fora

- OCR do pé dos outros cerca de 18.700 prints: parei em 8.440 por tempo. Para eles valem a busca no texto do PDF, o programa de cor e a amostra por prova, então uma marca só em preto numa questão isolada poderia escapar. Não rodei 'Refazer do início' até o fim no navegador: conferi no código que ele esquece as respostas da visita, e o teste de reabrir em outra visita deu em branco. Não abri a questão indisponível nem o modo administrador. A lista das 38 questões de teoria é leitura minha; casos em outras palavras fora de Português podem ser mais que os 3 citados. Os arquivos banco.json e res/*.json são baixados com o gabarito antes da resposta, visível só para quem inspeciona a rede; não relatei como falha.
- Não conferi a descrição e o nome do arquivo dos desenhos dos flashcards que também aparecem no treino. Não procurei letra ou gabarito dentro do texto do print (alt) no banco inteiro, porque isso é da tela da questão. A sessão do dia (#/hoje/sessao) abre só com uma sessão antiga já salva: a tela Hoje, que a montava, não está mais em nenhuma rota, então testei com estado montado à mão. Nos slides de fórmula vi que muitas opções erradas são de outro assunto (o slide de Hooke traz P = m·g com números) e saem pelo título, mas não medi quantos. Só vi o tema claro em 1366x768. O corte de 60% das lacunas é o do próprio site; perto do corte pode haver casos discutíveis, mas os 61 com 100% das palavras não dependem dele.
- 1) Resposta riscada à mão ou em preto nos prints: só amostra visual das provas com caderno comentado ou com resposta marcada; as outras passaram só pelas medidas de cor e de tom. A medida de tom cobriu cerca de 22 mil das 26.666 questões; ficaram fora as que têm alternativas em colunas, em figura ou em tabela. 2) O piscar foi medido no Chrome sem janela deste ambiente; em outro computador o tempo muda, mas a causa no código é a mesma. 3) telas/Treino.tsx (linhas 63-72) tem o mesmo desenho de código de Questao.tsx e SimuladoExec.tsx; não medi, é de outro grupo. 4) O gabarito vai junto no prova.json e no banco.json baixados pelo navegador; só se vê inspecionando a rede, e não relatei como falha. 5) Não testei simulado começado antes de 30/12/2026, em que o código trata toda resposta marcada como já confirmada.
- Quais desenhos mostram a resposta é julgamento meu, a olho, com critério declarado e sem segunda pessoa; antes de refazer imagem, vale outra leitura das duas listas (24 e 20). Não rodei a tela 'todas em dia' com um estado de aluno próprio: li o código, que mostra só desenho e nome da matéria. Não testei o tema escuro, porque nenhum achado depende da cor. As questões de prova dentro do Treino geral ficaram fora do meu grupo.
- As contas que cruzam nome do conteúdo, tema ou conceito com a alternativa certa cobrem as 7.764 questões que têm as alternativas em texto; as outras 19.353 visíveis só têm as alternativas no print e não entraram. O critério é por palavras (radical de 6 letras): não pega sinônimo e pode ter algum falso positivo; conferi a olho cerca de 80 casos da lista. A varredura das listas usou só o filtro de região padrão (São Paulo e ENEM); as outras regiões usam o mesmo código. A aba guardada há dias foi simulada escrevendo o registro no sessionStorage, não esperando dias. Os slides foram abertos direto no slide, com o andamento gravado no estado. Não olhei o modo administrador nem os desenhos e textos alternativos dos flashcards que passam nos botões da matéria e do Início (ficam para o grupo dos flashcards). Celular e tablet fora, como pedido. Não alterei nada do projeto; scripts, estados e prints estão em (rascunho da sessão) ra/listas/.
