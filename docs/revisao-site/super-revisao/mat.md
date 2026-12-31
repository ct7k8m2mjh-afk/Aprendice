# Super revisão — Matemática (sessão SR-1)

Roteiro: `PROTOCOLO.md`; papéis dos agentes: `papeis-sr1.md`; ferramenta: `ferramentas/super-revisao/sr.py`
(`subs mat` dá a ordem; `lote mat <sub> <k>` monta o lote; `aplica <patch>` grava no arquivo-fonte).
Resolução antiga do protótipo (552 questões de Mat): a correção vai para `app/conteudo-fonte/correcoes-res/mat.json`
(o `converte.py` aplica por cima; `app-atual/` não se altera).

Ciclo de cada lote (até 15 questões do mesmo conteúdo): professor + aluno (etapa 1) em paralelo → aluno etapa 2 →
corretor escreve `<lote>.patch.json` → `sr.py aplica` → professor novo confere as mudanças → (refaz) → commit por
conteúdo. Crítico de tela por conteúdo.

## Andamento (conteúdo: lotes, questões, achados, correções)

| Conteúdo | Achados | Corrigidos | Questões corrigidas | Gabarito checado |
|---|---|---|---|---|
| M01.1 | 32 | 30 | 15 | 0 |
| M01.2 | 58 | 52 | 21 | 2 |
| M01.3 | 67 | 65 | 18 | 1 |
| M01.4 | 91 | 88 | 31 | 0 |
| M01.5 | 32 | 27 | 12 | 0 |
| M02.1 | 98 | 90 | 34 | 2 |
| M02.2 | 159 | 142 | 51 | 2 |
| M02.3 | 66 | 61 | 23 | 0 |
| M02.4 | 64 | 59 | 19 | 0 |
| M02.5 | 43 | 40 | 17 | 0 |
| M03.1 | 300 | 283 | 103 | 0 |
| M03.2 | 123 | 119 | 42 | 0 |
| M03.3 | 20 | 18 | 9 | 0 |
| M03.4 | 66 | 58 | 20 | 0 |
| M03.5 | 17 | 17 | 8 | 0 |
| M03.2-M04.2 | 1 | 0 | 0 | 0 |
| M04.1 | 25 | 22 | 9 | 1 |
| M04.2 | 101 | 93 | 30 | 0 |
| M04.3 | 415 | 386 | 81 | 1 |
| M04.4 | 421 | 356 | 40 | 0 |
| M04.5 | 559 | 499 | 97 | 0 |
| M05.1 | 182 | 156 | 41 | 0 |
| M05.2 | 547 | 505 | 132 | 0 |
| M05.3 | 309 | 292 | 43 | 0 |
| M05.4 | 244 | 243 | 37 | 0 |
| M05.5 | 510 | 489 | 55 | 0 |
| M06.1 | 328 | 324 | 40 | 0 |
| M06.2 | 506 | 495 | 51 | 0 |
| M06.3 | 725 | 706 | 76 | 0 |
| M06.4 | 251 | 247 | 27 | 0 |
| M06.5 | 407 | 400 | 46 | 0 |
| M07.1 | 362 | 358 | 55 | 0 |
| M07.2 | 454 | 447 | 50 | 0 |
| M07.3 | 668 | 650 | 72 | 0 |
| M07.4 | 307 | 302 | 43 | 0 |
| M08.1 | 291 | 284 | 33 | 0 |
| M08.2 | 214 | 210 | 24 | 0 |
| M08.3 | 460 | 449 | 61 | 0 |
| M08.4 | 128 | 122 | 20 | 1 |
| M08.5 | 630 | 626 | 73 | 0 |
| M08.6 | 166 | 160 | 23 | 0 |
| M09.1 | 308 | 300 | 39 | 0 |
| M09.2 | 19 | 19 | 1 | 0 |
| M09.3 | 320 | 316 | 43 | 1 |
| M09.4 | 96 | 91 | 13 | 0 |
| M09.5 | 220 | 210 | 33 | 0 |
| M09.6 | 65 | 61 | 9 | 0 |
| M10.1 | 889 | 858 | 96 | 1 |
| M10.2 | 134 | 132 | 11 | 0 |
| M10.3 | 260 | 255 | 26 | 1 |
| M10.4 | 644 | 632 | 68 | 0 |
| M10.5 | 561 | 552 | 71 | 0 |
| M11.1 | 613 | 596 | 79 | 0 |
| M11.2 | 412 | 405 | 56 | 1 |
| M11.3 | 454 | 440 | 52 | 0 |
| M11.4 | 230 | 228 | 24 | 0 |
| M11.5 | 497 | 480 | 56 | 0 |
| M11.6 | 228 | 228 | 26 | 0 |
| M11.7 | 87 | 86 | 7 | 0 |
| M11.8 | 73 | 71 | 6 | 0 |
| M14.1 | 898 | 873 | 98 | 0 |
| M14.2 | 934 | 927 | 102 | 0 |
| M14.3 | 115 | 106 | 14 | 0 |
| M14.4 | 232 | 230 | 31 | 0 |
| M14.5 | 31 | 29 | 2 | 0 |
| M15.1 | 454 | 450 | 47 | 1 |
| M15.2 | 488 | 477 | 52 | 0 |
| M15.3 | 72 | 72 | 11 | 0 |
| M16.1 | 799 | 782 | 96 | 0 |
| M16.2 | 456 | 451 | 48 | 0 |
| M17.1 | 421 | 411 | 56 | 0 |
| M17.2 | 222 | 221 | 24 | 0 |

Conteúdos completos e no ramo: todo o tema M01 (M01.1 a M01.5) todo o tema M02 (M02.1 a M02.5), M03.1 (137 questões), M03.2 (52), M03.3 (16), M03.4 (26), M03.5 (12), M04.1 (12), M04.2 (34), M04.3 (85), M04.4 (40), M04.5 (98) e M05.1 (42), M05.2 (133), M05.3 (43), M05.4 (37), M05.5 (55): todo o tema M05; M06.1 (40), M06.2 (51), M06.3 (76), M06.4 (27), M06.5 (46): todo o tema M06; M07.1 (55), M07.2 (50), M07.3 (72), M07.4 (41): todo o tema M07; M08.1 (33), M08.2 (24), M08.3 (61), M08.4 (20), M08.5 (73), M08.6 (23): todo o tema M08; M09.1 (38), M09.2 (1), M09.3 (43), M09.4 (13), M09.5 (33), M09.6 (9): todo o tema M09; M10.1 (96), M10.2 (11), M10.3 (26), M10.4 (68), M10.5 (70): todo o tema M10; M11.1 (79), M11.2 (55), M11.3 (52), M11.4 (24), M11.5 (56), M11.6 (26), M11.7 (7), M11.8 (6): todo o tema M11 e toda a faixa da SR-1 (M06.2–M11.8); da redivisão: M14.1 (98), M14.2 (102), M14.3 (14), M14.4 (31), M14.5 (2), M15.1 (47), M15.2 (52), M15.3 (11), M16.1 (95), M16.2 (48), M17.1 (56), M17.2 (24). Gabaritos suspeitos checados: todos
confirmados (oficial vale; ponto sutil no `alerta`). Crítico de tela: M01.1 em andamento.

## Aluno leigo (dono, 02/12/2026; a partir de M03.2)

| Conteúdo | Questões | Acertou de primeira só com a resolução | Precisaram de correção | Tentativas até passar |
|---|---|---|---|---|
| M03.2 | 52 | 48 | 4 (Pc4620d6, P3c20b144, P16f1af45, P77a45ea1) | todas passaram com o leigo novo |
| M03.3 | 16 | 16 | 0 | — |
| M03.4 | 26 | 25 | 1 (P707dd352: faltava a fórmula de Bhaskara e por que fica o sinal +) | passou na 2ª tentativa |
| M03.5 | 12 | 12 | 0 | — |
| M04.1 | 12 | 10 | 2 (Pd91e2943: origem do 5x/7 e conta com denominador 14; P2314defd: soma 25/28 sem a conta) | passaram na 2ª tentativa |
| M04.2 | 34 | 33 | 1 (P2d3ccf64: faltava de onde vem o ângulo de cosseno √2/2) | passou na 2ª tentativa |
| M04.3 | 85 | 53 | 32 (lotes 1–4: 12; lotes 5–6, fluxo novo com o leigo listando todas as faltas: 20) | 1ª correção: 6 passaram na 2ª tentativa, 1 na 3ª; 3 tentativas sem fechar 100%: P8ac49b8b, P7a0c133, P4f6a7acf (regra de isolar a letra), 5 do lote 5 e 6 do lote 6 (detalhes de clareza; última correção feita e conferida por professor novo, sem 4º leigo) |
| M04.4 | 40 | 2 | 38 (fluxo novo; o leigo lista todas as faltas) | 2ª tentativa: 11 de 38 passaram; 3ª: nenhuma das restantes fechou 100% — última correção feita e conferida por professor novo (sem 4º leigo); pré-requisitos de outros conteúdos registrados como leigo-limite |
| M04.5 | 98 (6 texto-base-d12) | 22 | 76 | 2ª tentativa: lotes 4 e 7 fecharam todas; lote 3: 8 de 9 (P8be84563 fechou com a última correção); lote 5: as 3 restantes passaram na 3ª; lote 6: na 3ª, 13 de 14 (Pd49e94f9 trava só em juntar 8m − 7m: leigo-limite). Na 2ª tentativa do lote 6 o arquivo do leigo ainda mostrava o texto da alternativa certa e letras entre parênteses; o `sr.py leigo` passou a esconder isso (e "é a X"), e a 3ª foi refeita nas 14 |
| M05.1 | 42 (5 texto-base-d12) | 35 | 7 | todas passaram na 2ª tentativa |
| M05.2 | 133 (5 texto-base-d12) | 103 | 30 | 2ª tentativa: 26 de 30 passaram; as 4 restantes (Pb47ee1c2, P6f867693, P9ef140ad, 996afd55) travam só em conta básica de fração ou em isolar a letra: leigo-limite. Fluxo com professor novo conferindo cada lote; a partir do lote 3 as correções dele entram pelo `junta-revisao.py` |
| M05.3 | 43 | 38 | 5 | todas passaram na 2ª tentativa; leituras de gráfico corrigidas pelo print em b3b7d1ec, P6aa45c0e, E9840101 e na pegadinha de E2126cba |
| M05.4 | 37 | 28 | 9 | 2ª tentativa: 1 de 9 fechou 100%; as 8 restantes acertaram a letra e travaram em conta básica (√4 = 2, menos com menos, fatorar, dividir fração) ou no valor da resposta que o teste esconde (Pae2a006f já escreve 1/4 = 25/100 = 0,25): leigo-limite, sem 3ª tentativa. Erro de conteúdo achado pelo professor novo: notas do quadro de P71648cd4 trocadas (corrigido) |
| M05.5 | 55 (1 texto-base-d12) | 35 | 20 | 2ª tentativa: 15 de 19 passaram; as 4 restantes acertaram a letra e travaram em conta básica (somar frações, isolar a letra) ou no valor que o teste esconde: leigo-limite. Erro de conteúdo corrigido: pegadinha de Pbffcd60f (trocar a ordem da composição não muda o ponto médio). Alerta de gabarito do Aprendice posto em Pe3c7103d e P5ba993c0 (só gabarito preliminar) |
| M06.1 | 40 | 34 | 6 | 2ª tentativa: 5 de 6 passaram; Pd6e06d7a (ITA) usa derivada, fora do ensino médio: leigo-limite. O professor novo tirou 4 origens inventadas nas erradas (Pc97d2e5a, faccb8b7, Pf4f0d440, P929fa4b4) |
| M06.2 | 51 | 35 | 16 | todas passaram na 2ª tentativa (lote 1: 6 de 6; lote 2: 5 de 5; lote 3: 5 de 5). O professor novo achou a pegadinha errada de P8375d611 (levava à alternativa certa) e notas do quadro trocadas em Pecb6fc10 (corrigidas) |
| M06.3 | 76 (5 texto-base-d12) | 54 | 22 | todas passaram na 2ª tentativa. O professor novo mandou refazer 19 questões, quase todas por erradas com "engano mais perto" que não chega ao valor da alternativa (voltaram ao teste direto) e por pegadinhas ligadas à letra errada (P466ce997). Para a coordenação: a pegadinha de P75749361 diz que a estimativa 0,515 leva à alternativa C, mas 0,515 fica mais perto da alternativa B (a certa); nenhum engano de sistema achado em python chega a outra letra. No arquivo do leigo, o "E" que abre frase antes de número sai mascarado como [?] (só no teste, o site está certo) |
| M06.4 | 27 | 26 | 1 | P53727ca4 acertou a letra na 2ª tentativa, mas o arquivo do leigo2 não trazia o enunciado (falha do fluxo, não da resolução, que foi conferida): leigo-limite. O professor novo mandou refazer 10 questões, todas por erradas com "engano mais perto" que não chega ao valor |
| M06.5 | 46 | 37 | 9 | todas passaram na 2ª tentativa. O professor novo mandou refazer 27 questões pelo mesmo motivo; P9e4c4002 ficou com pegadinha sem letra (nenhuma letra errada tem origem que se confira). Frase-chave com "÷" trocada por fração em P5eee62f8 e P15be0a68. Do M06.2 ao M06.5 o leigo da 2ª tentativa recebeu só a resolução, sem o enunciado; corrigido para os próximos (agora abre o aluno.json) |
| M07.1 | 55 | 40 | 15 | 2ª tentativa (agora com o enunciado): 14 de 15 passaram; P1c36ab78 acerta a letra e trava só em tg 30° e tg 60° (ângulos notáveis, pré-requisito de trigonometria): leigo-limite. Professor novo: 3 questões com letra solta ("Quem marca D") |
| M07.2 | 50 | 26 | 24 | todas passaram na 2ª tentativa. Professor novo: 10 questões (";" entre contas, letra solta, termo geral sem dizer quem é a₁ e q, pegadinha sem letra em Pa072675c e P617019ba) |
| M07.3 | 72 | 56 | 16 | todas passaram na 2ª tentativa. Professor novo: 4 questões (pegadinha de Pad96ee0b levava à alternativa certa; origem inventada em P57974eaa; texto repetido; origem errada em P7626aec2). Para a coordenação: Pb78d02f3 com pegadinha sem letra (nenhum engano chega a 5, 9 ou 11) |
| M07.4 | 41 | 40 | 1 | passou na 2ª tentativa. Professor novo: 15 questões, a maioria "·" e "÷" em antes, checagem, caminhos e essencial (fora das partes revisadas pelo corretor) e pegadinhas que levavam a valor fora das alternativas (P390a0500, P4636f3d2) ou com fato falso (Pf42d49e8). Para a coordenação: P1fdc78bb com pegadinha que chega a 8, fora das alternativas |
| M08.1 | 33 | 30 | 3 | 2ª tentativa: 44b8a69e passou; Pb2f49d3e e P240f3760 acertam a letra e travam só em seno e cosseno de 30°, 60° e 120° (pré-requisito de trigonometria): leigo-limite. Professor novo: pegadinhas de P559a812f (motivo inventado) e P822bf167 (valor fora das alternativas); P2a454691 com letra solta |
| M08.2 | 24 | 16 | 8 | 2ª tentativa: 7 de 8 passaram; Pb41adae acerta a letra e trava só em sen 30° (pré-requisito): leigo-limite |
| M08.3 | 61 | 39 | 22 | 2ª tentativa: 19 de 21 passaram; P9160dc50 (só o valor escondido pelo teste) e Pb91c0777 (sen e cos de 30°, pré-requisito) acertam a letra: leigo-limite. Pb39d9452 passou na 3ª, depois de explicar os desvios de 45° e 135° da fita. Erros de conteúdo achados pelo professor novo: P44e0710d somava um pedaço de outro lado (TB em AB); P99bad5b9 dizia arredondar 2,866 para 2,8; P1f23be48 sem a conta da metade. Para a coordenação: Pc2b30c10 com pegadinha sem letra |
| M08.4 | 20 | 19 | 1 | passou na 2ª tentativa. Gabarito preliminar de P7b9b3e8f confirmado pelo professor e pelo corretor (python), com o alerta do gabarito do Aprendice; Pe9220ef7 e Pe9cd1f75 também ganharam o alerta |
| M08.5 | 73 | 62 | 11 | todas passaram na 2ª tentativa. Erros de conteúdo achados pelo professor novo: Pec20b2f6 dizia que a regra dos produtos só vale com E no cruzamento das diagonais (vale com E em qualquer ponto de uma diagonal); Eaa64e21 com origem incoerente; P3e949e9a com pegadinha que dizia não levar a letra nenhuma (leva à alternativa A); Pe5498342 com erradas.B contradizendo a pegadinha |
| M08.6 | 23 | 18 | 5 | todas passaram na 2ª tentativa; em 7005b0e9, 007e3626 e eba0e6af o leigo chegou ao valor certo da alternativa (22 280, R$ 35,00 e 28) mas não pôde ligar ao símbolo, porque a resolução só nomeia letras erradas: contadas como aprovadas |
| M09.1 | 38 | 29 | 9 | todas passaram na 2ª tentativa. Professor novo: origens forçadas em P8358bdd0 e P234dadcd (nenhum engano real chega a 46; a pegadinha aponta √37, fora das alternativas) e título de passo sem conta em b4eadbcb |
| M09.2 | 1 | 0 | 1 | passou na 2ª tentativa |
| M09.3 | 43 | 32 | 11 | todas passaram na 2ª tentativa. Professor novo: pegadinhas sem letra (P88ac1a22, P122af27d, Pf68bd2d6, esta com engano real 4√3 × 2√3 = 8 que leva à alternativa C) |
| M09.4 | 13 | 10 | 3 | 2ª tentativa: as 3 (Paa32e410, Pd690e202, P74b085b9) acertam a letra e travam só em pré-requisitos (Pitágoras, sen 30°, área do triângulo, soma dos ângulos): leigo-limite. Professor novo: Paa32e410 explicava a alternativa D por um caminho que a resolução não usa |
| M09.5 | 33 | 19 | 14 | todas passaram na 2ª tentativa. Professor novo: P606311bb citava uma tabela que não existe; P72fb3c16 punha o ângulo externo em D (é em O); pegadinhas sem letra em P7f8f605f, Pbbb6027f, Pe375fc3b |
| M09.6 | 9 | 9 | 0 | — (letras soltas em P71d9432a corrigidas pelo professor novo) |
| M10.1 | 96 | 49 | 47 | 2ª tentativa: 43 de 47 passaram; P95be1d90, P5034c35b, P3f580d08 e P3589710e acertam a letra e travam só porque o teste esconde o valor final, que é também o valor do ângulo notável escrito no passo (45°, √3, 30°): leigo-limite (o site mostra o valor). Professor novo: posição da vaga da moto errada em P7573dc94; pegadinhas sem letra em Pc8a632c1 (corrigida); para a coordenação, P6d3a7f73, P54759b13, 11b1e878 e Pa7779ff8 sem engano real que leve a letra errada |
| M10.2 | 11 | 11 | 0 | — (professor novo: pegadinha de Pa9eb23da citava a alternativa B numa forma diferente da prova) |
| M10.3 | 26 | 14 | 12 | todas passaram na 2ª tentativa. Professor novo: P2b37326b sem a origem do 3/4 e do sinal de cos 60° |
| M10.4 | 68 | 25 | 43 | 2ª tentativa: 42 de 43 passaram; Pf2f01bff passou na 3ª, depois de dois passos novos que leem no ciclo onde sen x ≥ 1/2 e cos x ≥ −1/2 e mostram a interseção. Professor novo: pegadinhas com origem errada em Pdde3119a (a conta dá −0,49, não −1) e P947f7dc9 (o engano é trocar o sinal de 2a); muitos ";" entre contas e "·" em antes, checagem, caminhos e essencial |
| M10.5 | 70 | 55 | 15 | todas passaram na 2ª tentativa. Professor novo: Pbb6c4644 com pegadinha que precisava dos dois enganos para chegar à alternativa B; "·" na resposta de Peb50d44c; letras soltas em Pb3ca7386 e Pbe0989e0 |
| M11.1 | 79 | 68 | 11 | 2ª tentativa: 10 de 11 passaram; P4c7b1707 acerta a letra e trava em montar a planificação do sólido sem desenho (a figura está só no print): leigo-limite. Erros de conteúdo achados pelo professor novo: E0110b96 (ignorar o bico dá o triângulo FAI, 6,5 cm², não 7,5) e Pfb3a39b9 (a face de diagonal 4√2 é mesmo 4 × 4; o erro é só a 3ª aresta) |
| M11.2 | 55 | 41 | 14 | todas passaram na 2ª tentativa (em Pe71f8909, Pb5244b7b, Pf4ccc24 e 3a7ec1ed o leigo chegou ao valor da alternativa certa, mas a resolução só nomeia letras erradas: contadas como aprovadas). Professor novo: origem inventada em P11300aec; para a coordenação, P1c5351e6 com pegadinha que chega a 150 cm³, fora das alternativas |
| M11.3 | 52 | 33 | 19 | 2ª tentativa: 18 de 19 passaram (Pa902ec20 com o valor certo, R$ 1.024,00); P1cd8f9be (octaedro em coordenadas) acerta a letra e trava em pré-requisitos (lei dos cossenos, cos 120°, ponto a um terço do segmento): leigo-limite. Professor novo: P86af0b7d usava a mesma letra para medidas de cones diferentes (agora R e G no cone maior) |
| M11.4 | 24 | 11 | 13 | todas passaram na 2ª tentativa (P92b356cf, P5596b367 e 34d15a77 com o valor da alternativa certa; a resolução só nomeia letras erradas). Professor novo: P90014aad com fórmula do antes que o passo não usa mais |
| M11.5 | 56 | 55 | 1 | passou na 2ª tentativa. Erro de conteúdo achado pelo professor novo: pegadinha de P5c77d4f2 (o engano descrito dá 167, não 152); frase sem fonte em Pc01c9b7e tirada |
| M11.6 | 26 | 23 | 3 | 2ª tentativa: 2 de 3; P937aad4b acerta a letra e só pede a origem da fórmula do volume da esfera (fórmula do conteúdo, dita no passo): leigo-limite |
| M11.7 | 7 | 3 | 4 | 2ª tentativa: 3 de 4; P38d0f2f7 acerta a letra e trava em cos 30° (pré-requisito e valor escondido pelo teste): leigo-limite |
| M11.8 | 6 | 3 | 3 | todas passaram na 2ª tentativa |
| M14.1 | 98 | 80 | 18 | todas passaram na 2ª tentativa (P0fb72b0 com o valor da alternativa certa, 8). Erros de conteúdo achados pelo professor novo: P98772a9d ("17/3 dá 5 e sobra 2"; agora 3 × 5 = 15, sobra 2); P9bee9d68 (os dois rótulos de baixo do gráfico estão errados, não trocados, e o espaçamento só é igual de 20k a 80k); Pf5400384 (a alternativa E compara mediana com média); erradas que não seguiam o caminho da pegadinha em P17de0d9, P9476593a, P28ce2c08 |
| M14.2 | 102 | 101 | 1 | passou na 2ª tentativa. Professor novo: origem da alternativa D de P42d7c7f3 refeita pela figura (6 + 2 = 8 de 20); P2e3fd58f sem a 5ª fonte não renovável; Pdfcfe2a2 justificava a 5ª proposição com a contagem da 4ª; P37bafd0 com pegadinha na divisa entre as alternativas A e B. Gabarito preliminar de P7f949635 (PUC-Campinas 2027): o corretor pôs um alerta dizendo "dois especialistas independentes" e o professor novo o tirou; a SR-1 pôs o alerta do princípio 2 sem essa afirmação (letra C igual ao preliminar) |
| M14.3 | 14 | 13 | 1 | passou na 2ª tentativa |
| M14.4 | 31 | 31 | 0 | — (professor novo: pegadinha de P66d1f7b sem letra concreta) |
| M14.5 | 2 | 2 | 0 | — (professor novo: letra solta em P81eae4ef) |
| M15.1 | 47 | 39 | 8 | 2ª tentativa: 7 de 8; P860ab6f3 acerta a letra e depende das matrizes de partida, que estão só no print: leigo-limite. Professor novo: letras soltas e "A A é falsa" (matriz A e alternativa A) em P2b7ef1ad; "B" do vetor lido como alternativa em P981b38f7 |
| M15.2 | 52 | 46 | 6 | todas passaram na 2ª tentativa. Professor novo: erradas que começavam com "Sai de" sem o valor (P741209bd, P8023d3f6, Pb602a48f); Δ = b² − 4ac com a letra a já usada (P520ce2ed); para a coordenação, P41b96343, Pd7ef2066 e P2daf5ace com pegadinha sem letra (nenhum engano chega às erradas) |
| M15.3 | 11 | 9 | 2 | todas passaram na 2ª tentativa (P6b132fc8 com pegadinha sem letra, para a coordenação) |
| M16.1 | 95 | 73 | 22 | todas passaram na 2ª tentativa (7 de M16.1-3 com o valor da alternativa certa; a resolução só nomeia letras erradas). Erros de conteúdo achados pelo professor novo: P5f3139b2 (dizia que nos outros trios de primos a menor distância é 6, e chamava 79, 83, 89 de maiores; o trio maior é 83, 89, 97); P27a6dbe5 (o engano citado dá 7/4, não 7/2); quadro de P3a63a4c7 sem x = ±1; Q e q trocados em Pf9f83343; para a coordenação, P9a461e6b e P107cbeb1 com pegadinha sem letra |
| M16.2 | 48 | 30 | 18 | 2ª tentativa: 17 de 18; P837e8ec4 acerta a letra e trava em cos 30°, sen 30° e racionalizar (pré-requisitos): leigo-limite. Erros de conteúdo achados pelo professor novo: Bhaskara sem o 2a no denominador em Pf670fe9d; "é 25 vezes" e "é 100 vezes" onde as razões passam um pouco (Pc31f4b5e) |
| M17.1 | 56 | 56 | 0 | — (professor novo: passo que faltava na pegadinha de P0a5f6e62; raciocínio circular em Ed396d93; cores por extenso em Pab4fa232) |
| M17.2 | 24 | 20 | 4 | todas passaram na 2ª tentativa (professor novo: conta sem a lista de antes em c1a7a6af) |

Nota M03.2: na 2ª tentativa de P3c20b144 e P16f1af45 o leigo novo travou no passo final porque a ferramenta escondia
o passo de conclusão inteiro (onde estava a explicação acrescentada). Corrigido no `sr.py leigo` (esconde só o
resultado); na 3ª, com o passo visível, as duas passaram sem nova mudança no texto.

Vazamento de letra no arquivo do aluno leigo (avisos da coordenação, 03/12, SR-5 e SR-6, e achados desta sessão): o `sr.py leigo` passou a esconder também o texto da alternativa certa (só como número inteiro), a letra entre parênteses, "é a X", "Teste B", "Julgue C e D", "Só C", listas "A, C e D", o rótulo "E: ..." e, quando a questão não usa letras como rótulo, toda letra A–E solta no faz, porque e pegadinha. Refeitos pelo leigo os 22 casos de M03.4 a M05.1 em que a letra aparecia: todos acertaram a letra; só P4bc298c5 (M04.3) pediu algo de fora (sentido de eixo e de ponto (x, y): leigo-limite).

## Tela (crítico por conteúdo)

- M01.1 (Pf4d505e1, Pf4d505e1, Ped0907b5): 4 blocos completos e animação até o fim em 390/1280, claro/escuro, sem
  rolagem lateral nem erro no console. Dado corrigido: colchetes em volta de frações empilhadas (Pf4d505e1).
- **Para a coordenação (código do motor, vale o site todo; mexe no visual, por isso não mudei sem o dono):**
  (a) o destaque do resultado final sai deslocado quando o resultado é um número isolado no fim da linha (Ped0907b5,
  passo "Raiz", "5"); (b) quando o passo não tem `nota`, o motor mostra o `faz` como nota ao lado da conta, repetindo
  o título do passo (Ped0907b5, todos os passos; Pf4d505e1 mostra "resposta" solto).

- M01.2–M02.1 (Pca1bc478, P4f95738b, Pa320b1c6, Pd4293f24, P4a86ac3f): sem rolagem lateral, animação até o fim.
  Dados corrigidos: linha quase repetida (P4a86ac3f) e linha fora do passo (Pd4293f24).
  **Para a coordenação (motor):** (c) quando a conta termina com unidade ("374 dentes", "7 434 milhares de km²"), a
  unidade volta como nota solta ao lado ("374 dentes   dentes"); (d) no celular, cadeia longa com "→" quebra deixando a
  seta pendurada no fim da linha. Só do build local (não do site no ar): banco.json de outras matérias e ícone do tema
  não carregam no `npx vite`.

- M02.2–M03.1 (Pb77f6c1a, P10df5805, P19d0e8df, P2c50d86b, P38dc082): 4 blocos completos, sem rolagem lateral.
  Dados corrigidos: linhas de conta repetidas (P10df5805, P2c50d86b) e três contas numa linha (P2c50d86b, agora " | ").
  O resto são os casos de motor já listados (unidade repetida como nota, seta pendurada no celular).

## M02.2: pendências do teste do fluxo novo (coordenação, 02/12)

Dos 32 itens "so-fluxo-novo" de `teste-m022-pendencias.json`, conferidos na versão de hoje: **29 ainda valiam**
(corrigidos; professor novo aprovou as 18 questões) e **3 já estavam resolvidos** pela revisão anterior. Questões com
"falta" corrigida: P8a2e4afb, P68065288, Pb77f6c1a, Pb57bcca8 — o aluno leigo novo acertou as 4 só com a resolução
(P68065288 e Pb57bcca8 refeitas porque a ferramenta deixava o valor final à mostra; corrigido no `sr.py leigo`).

## Dado da questão para a coordenação

- **texto-base-d12 (M04.5)**: o texto da questão no site perde algo que a resolução usa (a resolução foi corrigida
  sem depender disso; o dado da questão não muda na super revisão): Pdca78976 (fração 5/8 aparece "8 / 5" em duas
  linhas), 99dc3b22 (perde as frações 1/5, 1/12 e 1/6), P2a0f79c0 (omite a raiz: pede p + q + 14 em vez de
  √(p + q + 14); p, q, n com "~~"), P3ed98f2e (alternativa D com resto da figura e comando truncado), Pd4ed1f8a (reação
  sem a seta), P0b6da5de (alternativas vazias no arquivo).

- **M05.1**: alternativas com sobra da leitura do PDF (Fatec "0,lx", UERJ "273 01"; P28b460fc, P6d33ecfd, a83fc151, Pead1bbe6) e texto-base-d12 em P1fd24030, P9f5603b7, Pf04ea7af (alternativas quebradas ou fórmula só no print), Pc6167e4e (fração 193/500 da C deslocada para a E), P1b2f9a26 (tabela ilegível no texto). Dado da questão: limpeza no banco pela coordenação.

- Pd91e2943 (M04.1, urca-2024-2): o texto da alternativa E traz sobra do cabeçalho da página ("42 QUÍMICA - 31 A 45");
  deve ficar só "42". É dado da questão (não muda na super revisão); limpeza no banco pela coordenação.

## Quadro (03/12)

- O motor acrescenta à animação toda linha do `quadro` que não casa com uma conta dos passos. Depois da revisão, 222 questões já revisadas tinham 366 linhas antigas assim; um professor separou: 365 saíram (repetiam ou contradiziam as contas revisadas), 1 ficou (P7b775975, conjunto-solução da IV, que os passos não escrevem). A checagem `ferramentas/super-revisao/quadro-sobra.ts` roda depois de cada lote; o corretor alinha o quadro ao mudar uma conta.
- Erro desta sessão, já consertado: ao juntar as correções do professor novo de M05.2 lotes 7 e 8, a instrução em prosa ("Tirar a última linha...") entrou no lugar do `quadro` de Pea5563ac, P1bd95271, P5340d731 e P5e621c84 e de um passo de Pea5563ac, o que quebraria a animação delas. Os quatro quadros ficaram vazios (os passos têm a conta) e o passo foi refeito; varredura em todos os arquivos de resolução: nenhum outro campo com tipo errado. O `junta-revisao.py` agora recusa correção que não tenha o formato do campo.

## Segurança dos agentes

- 03/12: o aluno leigo (haiku) do lote mat-M05.2-9 tentou abrir uma sessão (`create_session`), apesar da linha "Não use ferramentas de sessão..." no pedido. A permissão foi negada e nada foi criado; o próprio agente relatou. A saída dele foi conferida (13 letras certas, só o arquivo pedido gravado).

## Conferências pedidas pela coordenação

- 02/12, auditoria por amostra de M04.3 (3 questões vistas em 390 px): corrigidas e conferidas por professor novo —
  Ec0c9aa5 (erradas.A: de onde sai o 2 192), P1ca8c20 (erradas.A com o raciocínio de quem marca A; título do passo 4;
  a origem do 12 é a menos ruim encontrada), P902970aa (a conta termina no que se pede; notas no lugar).

- 02/12: `git diff 4c6d0c991 -- app-atual/mat` sai vazio: o `sr.py` da SR-1 nunca gravou em `app-atual/` (questões
  antigas vão para `app/conteudo-fonte/correcoes-res/mat.json`).

## Correção em massa para a coordenação

- **Aluno leigo no limite (3 tentativas), M04.3:** P8ac49b8b, P7a0c133 e P4f6a7acf acertaram a letra nas 3
  tentativas, mas o leigo ainda pede a regra de isolar a letra ("2c = 10 → c = 10/2": o que multiplica passa
  dividindo). As passagens já estão escritas na conta, uma por linha. É vocabulário de álgebra que se repete no
  conteúdo inteiro: proposta de correção em massa (uma frase curta no 1º passo em que se isola a letra) ou de
  registrar como "leigo-limite".

- **"÷" nas contas da animação**: 618 passos em 478 questões das provas (todas as matérias com conta) ainda escrevem a
  divisão como "a ÷ b" (ex.: Pb57bcca8, "288 ÷ 12"), contra a regra "fração sempre empilhada" do CLAUDE.md. O
  `checa.py` não avisa esse caso. A troca não é mecânica em todos (precedência em "a ÷ b × c"), por isso proponho
  um aviso `divisao` no `checa.py` e a correção em massa com professor novo por amostra, como manda o FLUXO-NOVO.
  Nos lotes que revisei, os professores já trocam caso a caso.

- **Conjunto com barra dentro da conta** (`{x ∈ ℝ | x ≤ 2}`): o motor lê " | " como separador de contas e parte o
  conjunto em duas linhas. Corrigido em P7a78de46 (a forma com a barra foi para o `porque`); há mais 2 contas assim nas
  provas. Proposta: o `checa.py` avisar " | " entre chaves.

- **"Não confere" nas erradas** (regra nova da coordenação, 02/12): nos conteúdos já revisados (M01.1–M04.4) há 851
  explicações de alternativa errada com "não confere" (de 2 818); M04.3 tem 137, M03.1 136, M04.2 75. Nem todas estão
  erradas (às vezes não há caminho plausível), mas cada uma precisa dizer o engano que chega perto. Plano: correção em
  massa por conteúdo (corretor reescreve com o raciocínio; professor novo confere amostra de 10), depois de fechar M04.

- **"→ alternativa X" no fim da conta** (achado dos professores novos em M05.2, 03/12): a seta ali não é transformação e a letra da alternativa entra na animação. Em todo o banco (todas as matérias) há 2 646 passos assim, um por questão. Na SR-1 passou a ser corrigido nos lotes novos (a conta termina no valor; a letra vai para o porque). Proposta: troca em massa pela coordenação (tirar " → alternativa X" da conta e pôr "Alternativa X." no porque quando ele não a cita).

## Tela M03.2–M04.2 (P3c20b144, Pf487aaeb, P707dd352, P4a797269, P2ea2843, f1019154, P2d3ccf64)

As 7 questões em 390 e 1280 px, claro e escuro, animação até o fim: sem erro no console, sem rolagem lateral, sem
fração na linha. Dados (corrigidos): linha de conta repetida em P707dd352; espaço duplo em P2ea2843.
**Para a coordenação (motor, mexe no visual):** (e) "10 000" quebra no espaço dos milhares no fim da linha; (f) ponto
final da frase cai sozinho na linha seguinte depois de fração; (g) conta longa no celular parte o destaque amarelo em
dois pedaços; (h) rótulo em letra de imprensa colado à conta à mão na mesma linha. Só do build local: o `vite` não
enxerga pastas criadas depois que subiu (reiniciar o servidor depois do `converte.py`).

- **Tipo de passo fora da lista** ("aplicar" em 100 passos e "interpretar" em 23, em todas as matérias): o site não
  usa o `tipo` dos passos para desenhar, então não aparece para o aluno; nos lotes revisados os corretores trocam caso a
  caso. Proposta: aviso no `checa.py` e troca em massa (aplicar → calcular; interpretar → localizar).

## Tela M04.3–M04.5 (P8ac49b8b, P7a0c133, 62a68f59, Pd165ca0c, P25d6d5ac, Pd122f0a5, P8be84563, P0b926498, Pd49e94f9)

- **alta, P0b926498**: na tela, as linhas antigas do `quadro` ("I: d = 10 → n ≥ 285/25 ...") entram de novo depois das contas dos passos 2–4 (cada loja aparece duas vezes). Causa: o motor acrescenta à animação toda linha do quadro que não casa com uma conta dos passos, e a revisão corrigiu os passos sem mexer no quadro. Rodando `montaRoteiro` em node sobre as 602 questões revisadas com quadro: 222 acrescentam 377 linhas. Um professor separa as que repetem ou ficaram velhas (saem do quadro) das que acrescentam algo certo (ficam); depois, a mesma checagem entra no fim de cada lote.
- **média**: a `nota` do quadro repete o título do passo ou fica solta abaixo da conta em 390 px (P8ac49b8b, P25d6d5ac, Pd122f0a5, P8be84563).
- **baixa**: em 390 px a linha longa quebra no meio da expressão (Pd122f0a5: "L(x) − 8" / "> 0 em ..."); a animação de 62a68f59 passa de 70 s a 1×.
Sem erro de console, sem rolagem lateral, nenhuma fração na linha.

## Tela M05 (Pc65e3c9c, Pea5563ac, P0b6da88b, E2126cba, b3b7d1ec, P71648cd4, Pe2b5f045, P593a0f85, P5ba993c0)

- **média, Pe2b5f045** (motor): fração cujo numerador é um módulo (`|T_F − 50|/18`) sai na linha, não empilhada. O dado está certo (a/b); o motor não trata `|…|` como numerador. Fica para a coordenação.
- **baixa**: E2126cba, sobreposição passageira na troca do passo 2 para o 3; Pea5563ac, "12 000" quebra no meio da linha em 390 px; dígitos 7 e 9 parecidos na letra à mão.
- Sem rolagem lateral, sem erro de console, sem animação travada e sem linha antiga do quadro voltando (o conserto do quadro funcionou na tela). O aviso de gabarito do Aprendice aparece em P5ba993c0.

## Tela M06 (Pd6e06d7a, P8375d611, Pecb6fc10, P515fd1c, P75749361, P466ce997, P53727ca4, P92cfd74e, P9e4c4002, P5eee62f8; só computador, 1280 e 1440, claro e escuro)

Nenhum problema de conteúdo; todos são do motor ou da tela e ficam para a coordenação (mudança visual pede o dono):
- **média, motor:** expoente composto sai cru com "^" (P8375d611: `3^(2 × (−3/2))`, também no "Por que eu errei"); fração dentro do expoente fica na linha (P515fd1c: `x^4/6`, `8^1/6`, `2^1/2`).
- **média, tela:** em P515fd1c o denominador `2√2` de uma fração empilhada no "Por que eu errei" cobre a linha de baixo; em 1440 a barra "Ampliar / Fonte" do print alto fica atrás da fileira de alternativas.
- **baixa:** título "Calcule y/x" encosta no numerador da conta (P92cfd74e); índice da raiz cúbica solto ("3 √x²", P515fd1c); quebra de linha entre base e expoente (P515fd1c); recorte do print de P8375d611 pega o começo da questão seguinte; 7 e 9 da letra à mão parecem "?" (P466ce997, P9e4c4002).
- Sem rolagem lateral, sem erro de console, sem animação travada, sem linha antiga do quadro voltando e sem "÷" na tela.

## Tela M07 (P1c36ab78, P6ceda328, Pdd1871fa, P617019ba, Pa9b678ee, Pad96ee0b, P045b696e, P4c191973, P4636f3d2, P31a319ce; só computador, 1280 e 1440, claro e escuro)

- **alta, motor:** P31a319ce, passo 1: o risco que cancela o k! sai como uma diagonal que atravessa o título do passo, e o k! do numerador fica sem risco. Para a coordenação.
- **média, motor/tela:** log com base decimal (Pa9b678ee): "log_0,95" aparece cru no quadro, e nos textos o índice pega só o 1º dígito ("log₀,95"), também nas erradas D e E. Para a coordenação (o dado escreve log_0,95 como as outras questões).
- **média, conteúdo, corrigido:** Pad96ee0b escrevia "número de termos/2" na linha; agora "metade do número de termos" (antes.texto e passos.1.porque).
- **baixa:** expoente encostado no parêntese (Pa9b678ee); destaque amarelo deslocado do número (P4636f3d2, P4c191973); índice k em outra fonte (P045b696e); 7 da letra à mão parece "?"; quebras irregulares no enunciado de Pdd1871fa; o resumo da lista de M07.2 usa "·" (não vem de res/).
- Sem erro de console, rolagem lateral, animação travada ou "÷"; os 4 blocos abrem em todas.

## Tela M08 (P44e0710d, P99bad5b9, P1f23be48, Pb39d9452, P822bf167, Pcccde0b4, Pec20b2f6, Eaa64e21, P3e949e9a, 7005b0e9; só computador, 1280 e 1440, claro e escuro)

- **média, motor:** P822bf167, passo 5: o risco que cancela o √2 cai sobre a barra da fração 3/√2. Para a coordenação.
- **média, conteúdo, corrigido:** P822bf167 escrevia "base × altura/2" na linha (antes, fórmula, porque e nota do quadro); agora "metade de base × altura".
- **baixa:** motor risca o 1² de (π × 1²)/2 em P1f23be48 como se cancelasse; L maiúsculo da letra à mão parece "(" (P3e949e9a); o 11 passa sobre o título durante a animação (passageiro); em 1440 a coluna estreita quebra as cadeias de conta deixando "→" sozinha no fim da linha (P822bf167, Pb39d9452); a lista de M08.3 tem duas linhas "ENEM 2024" sem número da questão.
- Sem erro de console, rolagem lateral, "÷", "·" ou animação travada.

## Tela M09 (P8358bdd0, b4eadbcb, P234dadcd, Pbbc2921b, Pad3d4234, Pf68bd2d6, Paa32e410, P74b085b9, P72fb3c16, P71d9432a; só computador, 1280 e 1440, claro e escuro)

- **média, conteúdo, corrigido:** P71d9432a escrevia "cima-direita", e o motor desenha o hífen como sinal de menos; agora "acima à direita" (contas e quadro). Pad3d4234 tinha "oposto/adjacente" e "adjacente/hipotenusa" na linha nas notas do quadro; agora "tangente de Â" e "cosseno de Â".
- **média, tela (para a coordenação):** o cartão do print tem rolagem interna sem sinal e esconde alternativas (P234dadcd mostra só A e B em 1280, só A em 1440); em 1440 a coluna estreita faz frações empilhadas do texto encostarem nas linhas vizinhas (Pf68bd2d6, Pad3d4234); no quadro à mão, o expoente de CC''² bate nas aspas (P234dadcd); no Resumo e Pegadinha da lista de M09.4, "·" nas fórmulas à mão e fórmula colada na palavra seguinte ("a · me c²") — vem do resumo do conteúdo, não de res/.
- **baixa:** marca-texto do resultado curto e deslocado; 7 da letra à mão parece "?"; 4 colado no radical (4√3); traço da raiz solto em ℓ√2 (resumo de M09.1); "Transformações geométricas" sem frase de descrição na lista do tema.
- Sem erro de console, rolagem lateral ou animação travada.

## Tela M10 (P7573dc94, Pa9eb23da, P2b37326b, P95be1d90, P3589710e, Pdde3119a, P947f7dc9, Pf2f01bff, Peb50d44c, Pbb6c4644; só computador, 1280 e 1440, claro e escuro)

- **alta, motor (para a coordenação):** Pa9eb23da, "4√2(√3 + 3)/3" sai desenhado errado: o 2 sai de baixo da raiz e vai para o numerador (na animação, na resposta e na pegadinha). O dado está certo; o motor lê mal raiz seguida de parêntese.
- **alta, letra à mão (para a coordenação):** o L maiúsculo da fonte manuscrita sai igual a "(" ("a = (/2" em P3589710e); o J (joule) sai igual a "]" (Pbb6c4644).
- **média, conteúdo, corrigido:** "·" na resposta e na checagem de Pbb6c4644 (agora "×"); notas "oposto/adjacente" de P95be1d90 (agora "tangente de α em AOH" e "tangente de β em COH").
- **média, motor:** fração dentro de parênteses na conta fica na linha ("1 + ab/d²", P3589710e); o risco que cancela 5/6 cai na barra (P95be1d90); "y = a + b · sen(cx)" na lista do tema (resumo, não vem de res/).
- **baixa:** marca-texto deslocado; frações coladas no passo 5 de Pf2f01bff; "sin" em letra de texto no meio da conta à mão (Pdde3119a); em 1440, conta quebrada com a linha de baixo começando por "−", "+" ou "=".
- Sem erro de console, rolagem lateral, animação travada ou botão sem resposta.

## Tela M11 (E0110b96, Pfb3a39b9, P86af0b7d, Pdc929384, E4bb3dab, P5c77d4f2, P90014aad, Pde4102b, P937aad4b, P38d0f2f7; só computador, 1280 e 1440, claro e escuro)

- **alta, conteúdo, corrigido:** P90014aad usava "l" (L minúsculo) para a aresta, e na letra de texto e na letra à mão ele se lê como 1 ("0,144l" vira 0,1441); agora "ℓ" em todos os campos, como no resto do banco.
- **alta, letra à mão (para a coordenação):** o L maiúsculo à mão sai igual a "(" (ponto L em E4bb3dab: "CL" vira "C("; litros em Pfb3a39b9: "48000 L" vira "48000 (") — já apontado nas telas M10 e M08.
- **média, conteúdo, corrigido:** frações na linha em P38d0f2f7 (conta reescrita como área(ABCD) = área(A′B′C′D′) × cos 30°, quadro alinhado), Pdc929384 ("altura/base" virou "a altura dividida pela base") e P937aad4b (erradas.B por extenso).
- **média, para a coordenação:** "·" no resumo das listas M11.1 e M11.3 (não vem de res/); o motor não risca π, r² e r que se cancelam em P937aad4b; em 1440 o print largo de P90014aad fica com letras de cerca de 9 px.
- **baixa:** barra da raiz solta no resumo; título do passo colado na conta; "→" sobrando no fim da linha; letra de texto misturada com letra à mão; marca-texto fora do lugar; 7 e G à mão parecidos com "?" e 6; expoente encostado; quebra entre número e unidade.
- Sem erro de console, rolagem lateral, animação travada ou "÷".

## Tela M15–M17 (P2b7ef1ad, P5303d68f, P981b38f7, P520ce2ed, P8023d3f6, P5f3139b2, P3a63a4c7, Pf670fe9d, P837e8ec4, c1a7a6af, Ed396d93, Pab4fa232; só computador, 1280 e 1440, claro e escuro)

- **alta, dado da questão (para a coordenação):** Ed396d93 aparece só em texto (figura=False), e a conta ALBERT + EINSTEIN = 90697875, que o enunciado manda analisar, some; deveria sair como print.
- **alta, motor e tela (para a coordenação):** o motor não desenha matriz nem determinante: P5303d68f escreve as matrizes como listas na linha ([[2, 3], [4, 5]]) e P520ce2ed e Pf670fe9d dão as linhas do determinante só no texto; em 1440 a conta longa de P520ce2ed passa da borda e é cortada.
- **média, conteúdo, corrigido:** P5f3139b2 escrevia p1, p2, p3 sem índice ("p1x²" parece p × 1 × x²); agora p₁, p₂, p₃ em todos os campos e no quadro. Pf670fe9d tinha "|D|/2" na linha; agora "metade de |D|".
- **média, para a coordenação:** print de P520ce2ed recortado rente à alternativa e; destaque amarelo na última linha e não no melhor trio (P5f3139b2); L à mão como "(" e 7 parecido com 9 (Ed396d93, c1a7a6af — na lista em linguagem de programação de c1a7a6af, "−2 1" parece "−21", mas a notação é a da prova); resumos de M15.1 e M16.1 com "·", "÷" e fórmula colada na palavra seguinte.
- **baixa:** mistura de letra à mão e digitada no mesmo quadro; título do cabeçalho quebrando em 1280; destaque do resultado quase invisível no tema escuro.
- Sem erro de console, rolagem lateral ou animação travada.

## Tela M14 (P98772a9d, P9bee9d68, Pf5400384, 89d39359, P42d7c7f3, P2e3fd58f, P7f949635, P37bafd0, P66d1f7b, Pb4d9b463; só computador, 1280 e 1440, claro e escuro)

- **alta, regra do aviso (para a coordenação):** P7f949635 (gabarito só preliminar) tem o alerta do princípio 2 no campo `alerta`, mas o aviso "Gabarito do Aprendice" não aparece na tela: o `converte.py` só marca `gabFonte = 'aprendice'` quando a prova não tem gabarito nenhum (`gabarito_aprendice` sem `gab`). Vale para todas as questões de gabarito preliminar das duas sessões (ex.: P7b9b3e8f, Pe9220ef7, Pe9cd1f75, Pe3c7103d, P5ba993c0). Decidir se o aviso também aparece para gabarito preliminar.
- **média, para a coordenação:** 7 e 9 da letra à mão parecem "?" (89d39359, resultado 9 da mediana); print de P42d7c7f3 com texto de cerca de 7 px; recorte do print de P98772a9d pega o título da página seguinte.
- **baixa:** fórmula da média no resumo de M14.1 minúscula; fonte do print cortada com reticências (P2e3fd58f); numerador da fração encostado no título do passo; número e unidade quebrando de linha em 1440 (89d39359).
- Sem erro de console, rolagem lateral, animação travada, fração na linha, "÷" ou "·".

## Testes no fim (14/12)

- `src/testes/fracaoPassada10.test.ts` conferia o motor com o texto de verdade de algumas resoluções. Os casos de Matemática que a super revisão reescreveu (P146f445c, P466ce997, P84c242f6, P38be2c42, P1aee808c, P5be7ca9e, P12681577, Pc9132e4a) foram atualizados pela SR-1 depois de conferir que a regra de cada teste continua valendo (sem linha repetida, nada depois da conclusão, um jogador por linha).
- **Para a coordenação (não é Matemática):** continuam falhando 5 testes de Química e Física, com texto mudado pelas sessões dessas matérias: quí P988a6ce2 (linhas do quadro depois da conclusão "…: B" — parece sobra de quadro de verdade), quí Pdeb86dd5 (o passo 1 tinha 6 linhas, agora 2), quí Pf90acda4 ("→ alternativa A" virou ": alternativa A"), quí P16af84a2 (linha do item I no passo 1 e linha depois da conclusão) e `numeroDeMassa.test.ts` (quí Pd7109aee com "235U" na linha). A SR-1 não mexe nessas matérias.

## Gabarito para a coordenação (anular / errata)

- **anular** E109d981 (M02.1; questão antiga do protótipo): ao pé da letra o enunciado dá 365 pares (teto de 1 200 valendo para as mortas, 40% de vivas), que não está entre as alternativas; o oficial C (205) só sai torcendo o teto para o total ou lendo os 40% como vivas sobre mortas. Conferido por dois professores (corretor e professor novo). A resolução ficou com o oficial e o alerta, à espera da decisão.

## Resumo do andamento de Matemática (03/12, fim do tema M05)

- Concluídos e no ramo: M01 a M05 inteiros (M01.1–M01.5, M02.1–M02.5, M03.1–M03.5, M04.1–M04.5, M05.1–M05.5). Em andamento: M06.1 (3 lotes). Faltam M06.2 em diante, até M17.2.
- Fluxo desde M05.2: professor + aluno leigo → corretor (alinha o quadro) → professor novo (confere cada mudança, roda o motor) → `junta-revisao.py` → aplica → `quadro-sobra.ts` → commit; 2º aluno leigo nas que falharam.
- Correções de ferramenta nesta etapa: máscara do aluno leigo (letra solta, listas, "Só C", texto da alternativa certa, número só inteiro, artigo "A"/conjunção "E" preservados); `quadro-sobra.ts` (365 linhas antigas tiradas de 222 questões); `junta-revisao.py` (recusa correção fora do formato do campo, depois do erro em 4 quadros, já consertado).
- Para decidir (13/12): "Quem marca C …" nas erradas aparece cerca de 880 vezes no banco de Matemática, inclusive em conteúdos já revisados; a regra pede "Quem marca a alternativa C". Troca em massa pela coordenação, quando nenhuma sessão estiver gravando em resolucoes-mat.json.
- Para decidir (14/12): "·" como sinal de vezes ainda aparece cerca de 9 000 vezes em 1 128 questões de Matemática, quase tudo em campos de apoio (antes, checagem, caminhos, essencial, resposta) que o corretor não toca; os professores novos acham e trocam por "×" lote a lote. Troca em massa "·" → "×" pela coordenação, quando nenhuma sessão estiver gravando.
- Para decidir: troca em massa de "→ alternativa X" na conta (2 646 passos no banco todo); "não confere" nas erradas dos conteúdos revisados antes de 02/12; diferença entre motor em node e tela em P0b926498 (tela M04.3–M04.5); dados de questão (alternativas com sobra de PDF, texto-base-d12) listados acima.

## Resumo final da Matemática (14/12/2026)

- **Tudo revisado:** as 3 914 questões de Matemática, nos 84 conteúdos de M01.1 a M17.2. SR-1: M01–M11, M14, M15, M16 e M17 (3 130 questões); SR-1B (sessão aberta pela SR-1 a pedido do dono, 13/12): M12.1–M13.9 (784 questões, registro em `mat-b.md`).
- **Achados:** SR-1, 21 904 achados em `mat-achados.jsonl` (21 175 corrigidos, o resto leigo-limite, texto-base-d12 ou descartado com motivo); SR-1B, 5 249 em `mat-b-achados.jsonl` (4 914 corrigidos). Nenhuma letra de gabarito mudou. Gabaritos preliminares levaram o alerta do princípio 2 (ver "Tela M14" sobre o aviso na tela).
- **Fluxo de cada lote (até 15 questões):** professor e aluno leigo (sonnet) → corretor (patch, quadro alinhado, motor) → professor novo (confere só as mudanças; `junta-revisao.py`) → `sr.py aplica` → `quadro-sobra.ts` (só sobrou P7b775975, conhecida) → commit → 2ª e, se preciso, 3ª tentativa do aluno leigo (com o enunciado a partir de M07) → crítico de tela por tema, só no computador (1280 e 1440, claro e escuro).
- **Aluno leigo:** a contagem por conteúdo está na tabela "Aluno leigo". O que sobrou trava só em pré-requisito de outro conteúdo (valores de ângulos notáveis, Pitágoras, conta básica), no valor que o teste esconde, ou em figura que está só no print: leigo-limite, listado questão por questão.
- **Erros de conteúdo achados pelos professores novos** (pegadinhas que levavam à letra certa ou a valor fora das alternativas, origens inventadas nas erradas, contas e leituras de figura erradas): corrigidos e listados por conteúdo na tabela "Aluno leigo".
- **Para a coordenação (detalhes nas seções acima):** troca em massa de "·" por "×" (cerca de 9 000 ocorrências em campos de apoio) e de "Quem marca X" por "Quem marca a alternativa X" (cerca de 880); "→ alternativa X" no fim da conta em todo o banco (2 646 passos); aviso do gabarito do Aprendice para gabarito preliminar; motor (matriz e determinante, raiz seguida de parêntese, fração com parênteses ou módulo, riscos de cancelamento, log de base decimal); letra à mão (L, J, l, 7 e 9); prints recortados ou ilegíveis em 1440; figura ausente de Ed396d93; pegadinhas sem letra onde nenhum engano chega às erradas.
- **Fechamento:**
  - `npx tsc --noEmit`: sem erro.
  - `npx vitest run`: 1 369 passam e 5 falham, todos de Química e Física (ver "Testes no fim"); os testes de Matemática que fixavam texto antigo foram atualizados depois de conferir as regras.
  - `python3 app/scripts/converte.py`: rodou sem erro; Mat com 3 915 questões no índice.
- Ferramentas novas da SR-1: `junta-revisao.py` (junta as correções do professor novo no patch, com checagem de tipo), `junta-conflito.py` (resolve conflito de git entre sessões questão por questão), `quadro-sobra.ts` (acha linha de quadro que o motor acrescentaria).

## Divisão do trabalho (13/12, pedido do dono)

Matemática foi dividida em duas sessões, sem sobreposição:
- **SR-1 (esta)**: M06.2 a M11.8 (1 365 questões). Registro aqui (`mat.md`, `mat-achados.jsonl`).
- **SR-1B (segunda sessão, "SR-1B — Super revisão Matemática M12.1–M17.2", aberta em 13/12)**: M12.1 a M17.2 (1 364 questões). Registro em `mat-b.md` e `mat-b-achados.jsonl`; não escreve em `mat.md` nem em `mat-achados.jsonl`.
- Ferramentas (`sr.py`, `checa.py`, `junta-revisao.py`, `quadro-sobra.ts`) e `papeis-sr1.md` só a SR-1 altera; a SR-1B pede a mudança anotando em `mat-b.md` (seção "Para a SR-1"). `quadro-sobra.ts` lê os dois arquivos de achados.
- Cada sessão faz commit e push logo depois de cada `aplica` (janela curta), com `git add` só dos arquivos-fonte, do seu registro e dos seus achados; `git pull --rebase` antes do push. Se o rebase der conflito, `git rebase --abort`, espera um minuto e tenta de novo; se continuar, anota no registro e para aquele lote.
- No fim, a SR-1 junta o resumo das duas no `mat.md`.

- **Redivisão (14/12):** a SR-1 terminou a faixa dela (M06.2–M11.8) enquanto a SR-1B fechou M12.1 e M12.3. A SR-1 assumiu, do fim para o começo, M17.2, M17.1, M16.2, M16.1, M15.3, M15.2 e M15.1 (registro aqui e em mat-achados.jsonl). A SR-1B fica com M12.2 até M14.5 e foi avisada por mensagem.
- **Redivisão 2 (14/12):** a SR-1 assumiu também o tema M14 inteiro (M14.1–M14.5), confirmado pela SR-1B, que não tinha tocado nele. A SR-1B fica com M12.1–M13.9.

## CONTINUAR DE: nada (Matemática concluída pela SR-1 e pela SR-1B; pendências da coordenação listadas no resumo final)
Arquivos de trabalho em `trabalho/` (fora do git). Se sumirem, refaça desde o `sr.py lote`.

Coordenação (03/12, pedido do dono): a SR-1 fica só com Matemática até o fim; Física passou para a SR-4 e Filosofia e
Sociologia para a SR-9.

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- Pe60e889f (Famerp 2020 q75, oficial C): nenhuma alternativa é correta: são 294.528 pares sem ordem (ou 589.056 com ordem); a oficial C, 392.448, conta com ordem os pares da mesma cor e sem ordem os de cores diferentes.
- Pf829ea0b (Mackenzie 2022/2 q34, oficial B): nenhuma alternativa responde ao comando: a probabilidade de morar em bairro próximo e não usar transporte é 90 em 1000, ou 9%; a oficial B, um terço, é a probabilidade condicional.
- Pb9eee94f (PUC-Campinas 2027 q27, oficial D): dados impossíveis: a conta dá y = 4π + 1, cerca de 13,57, mas o enunciado diz que os números estão em ordem crescente, o que exige y entre 16 e 20.
- P6b132fc8 (Santa Casa 2023 q77, oficial C): dado errado no enunciado: a matriz inversa impressa não é a inversa da matriz dada; resolvendo o sistema, a soma é 67/118, que não está nas alternativas, e a oficial C, 50/59, só sai com a matriz errada.
- P1c5351e6 (URCA 2024.2 q28, oficial A): dados impossíveis: raio e altura que cumprem a relação dada passam os dois de 3 cm, e a área total seria de pelo menos 381 cm², nunca os 50 cm² do enunciado.
- P4db2bbce (URCA 2025.1 q23, oficial E): nenhuma alternativa é correta: o cosseno pedido é 3 sobre raiz de 10, cerca de 0,949; a oficial E vale 0,894, que é o cosseno de outro ângulo da figura.

Ficam no site com a letra oficial (os dois professores chegaram a ela, salvo nota):

- Pd0e11906 (FMJ 2021 q13, A)
- P6184f6e8 (PUCPR Medicina 2024/1 q33, D)
- Pbf412c45 (UTFPR 2025 q47, B)
- P12681577 (Unifor 2026.1 q13, C): a letra depende de ler os 30% sobre a área acumulada; o alerta já explica.
- P0ef1d70b (Unitins 2025/1 q15, D)

## Questões que entraram no meio da revisão (30/12/2026, ordem do dono: "GARANTE QUE TODAS TERMINEM TODAS AS QUESTOES")
Feito pela SR-4, no fluxo com auditor. 28 questões (M01.1 a M04.3 e M15.1). P17aea30d (UFRR 2022 q13) não tinha resolução: escrita e auditada. **O print dela não mostra a alternativa E (cos 2x)**; a resolução diz o que ela é. Refazer o recorte quando o caderno abrir.
Professor às cegas: todas as letras iguais à oficial. Aluno leigo (sonnet): todas certas só com a resolução; em Pfeeddf12 faltava explicar o logaritmo, já corrigido. Auditor em cada resolução
inteira e outro agente nas mudanças dele: nada a refazer. Tela, 47 questões das quatro matérias: 1440 claro e 1280 escuro, sem erro de console nem
rolagem lateral; oito animações vistas do início ao fim. `falta.py` dá zero.
De código, sem correção (já conhecidos): marca-texto no último item da lista, mesmo quando não é o resultado (P5c534dc5, Pc2408d84); frações de linhas
seguidas quase se encostando (Pf2a416ee, Pc6b5295b); valor quebrado entre linhas, "R$ / 1 078,00" (P7fbbf1b9); palavra comum em letra de conta ("anos", "dia").

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

5 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 0. Anuladas 5: `P4a7315ba`, `Pe5e60c08`, `P3096b9d8`, `Pdb5c0ef7`, `P712b3cc3` (`E109d981` no banco). Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.

## Prints sem a figura ou o texto (coordenação, 31/12/2026)

Consertadas: `Pd0eeda35` (UFSM 2023 q56, com a tabela e o dado da questão anterior no alto) e `P6a37d19` (Unesp 2021 q57, com o texto comum às
questões 56 e 57). Fora do ar até o print ser refeito com o caderno: `d6e49c70`, `b4a718ae` (Fatec 2017 q4 e q30), `ddea88c2` e `bb65cd86`
(Fatec 2018/2 q30 e q31).
