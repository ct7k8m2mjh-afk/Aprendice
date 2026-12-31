# Varreduras: erro achado em uma questão se procura em todas as publicadas

Regra do dono (30/12/2026): "Precisa verificar as questoes que ja foram publicadas, isso deve ser regra. Se for achado algum erro que pode
ter sido cometido anteriormente tem que ser revisado todas novamente para corrigilo".

## O que fazer quando aparece um erro

1. Pergunte: o mesmo erro pode estar em outras questões? (A causa costuma ser do processo: um programa, um modelo de frase, um fato decorado
   errado, um corte de print.) Se for só daquela questão, corrija e siga.
2. Se pode, avise a coordenação das super revisões no fim do lote, com a questão, o erro e como procurar os iguais. Não pare o lote.
3. A coordenação procura em **todas** as questões publicadas, das nove matérias, revisadas ou não: por programa quando der, por leitor quando
   não der. Cada suspeita é confirmada por outro agente antes de mudar o texto.
4. O que dá para achar por programa entra em `ferramentas/super-revisao/` e roda em todo lote dali em diante (`checa.py`, `citacoes.py`).
5. Registre na tabela abaixo. Varredura só fecha quando as nove matérias foram lidas; o que ficou de fora vai escrito.

Antes de publicar, a coordenação roda os dois programas em tudo e relê uma amostra das que mudaram. Tipo de erro novo na amostra vira varredura.

## Registro

| Erro (de onde veio) | Como se procura | Situação |
|---|---|---|
| "1o parágrafo", "2a estrofe" (Português, 30/12) | `checa.py`, aviso `ordinal` | Fechada em 30/12: 0 nas nove matérias |
| Dois-pontos seguidos em ": Conhecimento de História:" (30/12) | `checa.py`, aviso `dois-pontos` | Fechada em 30/12: 0 nas nove matérias |
| Conserto gravado no arquivo que o site não lê (408 questões têm dois) | comparar o texto no conteúdo montado | Fechada em 30/12: 0 |
| Fato errado em frase que nega ou generaliza ("nunca", "qualquer", "não existe"), nas resoluções já no ar (tráfico, ouro, voto, ímã, expoente zero…) | leitor separa cada frase; conferente confirma na web; os casos iguais por programa | Fechada em 30/12 nas matérias já revisadas: cerca de 200 questões corrigidas, nenhuma letra mudou. As de Português e História que ainda não foram revisadas entram na revisão normal |
| Descrição de figura que não bate com a imagem da prova | dois leitores com o print aberto | Fechada em 30/12: 30 descrições corrigidas na primeira leva e as de Biologia, Química, Inglês e Física na segunda |
| Trecho entre aspas diferente do texto da prova | `citacoes.py`; 1.178 questões julgadas com o print aberto | Fechada em 30/12: cerca de 200 trechos iguais ao da prova; outros 28 já tinham sido refeitos pelas sessões |
| Print que mostra texto de outra questão | texto de apoio repetido em questões vizinhas da mesma prova | Fechada em 30/12: URCA 2024.2 q36 a q38 e Unimontes 2025 q18 e q19 |
| Print sem a última alternativa, ou corte do pé que a esconde | leitura automática do pé dos 26.503 prints e, de novo, dos 3.698 que têm corte no pé; os casos duvidosos vistos na imagem | Fechada em 31/12: só `P17aea30d` (UFRR 2022 q13), já conhecida. Na UEMA 2026, q42 e q52 têm a última linha cortada ao meio, mas dá para ler |
| Sobra no pé do print (página em branco, "RASCUNHO", marca-d'água, logotipo) | programa: mancha clara depois da última linha escrita | Fechada em 31/12: 16 prints acertados (8 em 30/12 e 8 em 31/12) |
| "A banca aceita", "a banca considera" no lugar do motivo; "o texto não fala disso" quando fala; pegadinha que só cita a letra certa (Português, SR-3) | 715 questões separadas por programa, lidas por professor; cada troca conferida por outro | Fechada em 31/12 nas revisadas: 66 textos corrigidos; os outros dois padrões não tinham erro |
| "Veja o alerta": o aluno não vê o campo alerta | `checa.py`, aviso `campo-oculto` | Fechada em 31/12, menos as de História não revisadas (com a SR-7) |
| Gabarito oficial que os próprios textos da resolução contradizem | nas varreduras de cima; dois professores às cegas, só pela imagem | 31/12: 8 julgadas; 4 anuladas (`Pf50ed6de`, `Pbde452a9`, `P05c39044`, `P2c2d0d84`) e 4 mantidas, com a explicação no texto. Também em 31/12: `P5a87d16d` anulada (nenhuma certa) e `P3600081b` mantida, com o aviso de que o lítio-7 é estável. A SR-7 (História) e a SR-3 (Português) anularam outras pelo mesmo critério |
| Dica (`pista`) que cita a alternativa certa antes de o aluno responder ("Na B, complete o quadrado…"; ex.: `Pdcd08974`, `P7f9cd484`). Achado do Ateliê, 31/12 | por programa: a letra do gabarito na dica, lida questão por questão; depois `checa.py`, aviso `dica-letra` (letra que é ponto, matriz ou gráfico pode ficar) | Fechada em 31/12 pela coordenação geral: 92 suspeitas lidas nas nove matérias, 60 dicas refeitas (um professor escreve, outro confere) e 32 mantidas, em que a letra é ponto, reta, matriz ou figura |
| Resolução quase vazia: "Três etapas.", "Correta.", "Erradas." (revisão geral, 30/12; ex.: `P7b301a6a`, `P69f22d9e`) | por programa: soma do `porque` dos passos menor que 60 letras; lista em `achados-30dez.json`, `porque_curto`; depois `checa.py`, aviso `passo-raso` | Fechada em 31/12 nas oito matérias desta coordenação: as que sobram no aviso são contas curtas de Matemática, já completas. Filosofia e Sociologia com a SR-9; História não revisada com a SR-7 |
| "Por que eu errei" que só diz quais números entraram ou ficaram de fora, sem o motivo (questões de I, II, III e V/F; ex.: `Pf16c20c3` letra E, `Pcb943fc7` letra C). O motivo já está nos passos da mesma questão: leve-o ao texto da letra | por programa; lista em `achados-30dez.json`, `errei_sem_motivo` (a contagem à mão estimou cerca de 860 explicações; o programa pega só as mais óbvias); depois `checa.py`, aviso `sem-motivo` | Fechada em 31/12: cerca de 1.500 textos refeitos em cerca de 750 questões já publicadas, cada um conferido por outro professor. Filosofia e Sociologia com a SR-9; Português e História não revisadas entram na revisão normal |
| "·" separando ideias em Biologia, onde se lê como vezes (História, SR-7) | programa: "·" entre palavras em `conta` | Fechada em 31/12: 134 linhas de Biologia passam a ter um item por linha. Em Matemática, Física e Química o "·" é sinal de vezes mesmo; em Português, separa itens de lista e fica |
| Fala da tirinha dada ao personagem errado; frase absoluta sobre a obra inteira ("a peça mais alta", "todos na fala de"); teste "troque a palavra" que não funciona (Português, SR-3) | por programa (tirinha, charge ou balão com verbo de fala; "sempre", "nunca", "único" perto de livro, poema ou narrador; "troque", "tire", "substitua"), lidas por professor com o print aberto | Fechada em 31/12: 621 questões lidas, 21 textos corrigidos em 14. As de Português ainda não revisadas entram na revisão normal |
| Mesma questão em dois cadernos com respostas diferentes | programa: alternativas e enunciado iguais, comparando o texto da resposta | Fechada em 31/12: 124 pares, todas as respostas batem; nenhuma questão anulada tem gêmea no ar |
| Aviso "a banca não publicou gabarito oficial" em prova que tem gabarito definitivo | lista das provas com `gab_fonte` aprendice, conferida na web | **Aberta**: falso em pelo menos IME 2024 e 2025, UFRR 2026, UnirG 2023/1 e UFT 2023/2 (cerca de 270 questões). A letra delas já foi confirmada por dois professores; falta ler o definitivo, que a rede da sessão não abre |
| Texto da prova com sobra do PDF ("{67}", "AA", "10 / 27", "―caimbé‖", letras soltas), 145 avisos da SR-9 em Filosofia e Sociologia | programa nas nove matérias: 7.242 questões em texto (o que o aluno lê) e 13.068 em "Ver em texto" (opcional, embaixo do print) | Fechada em 31/12: as 7.242 estão limpas; no "Ver em texto", cerca de 400 com sobra passaram para menos de 40, corrigidas em `textoDoPrint.ts` com teste, sem perder letra da prova em nenhum dos 27.623 textos |
| Motivo trocado por "a banca considera", "o gabarito toma" nas nove matérias (não só em Português) | programa separa todo texto com "banca" ou "gabarito" (463 questões); professor lê, outro confere | Fechada em 31/12: 77 questões com o motivo no lugar; 50 títulos de passo "Ligue ao gabarito" viraram "Chegue à alternativa" |
| Texto que venceu: "hoje", "atualmente", "ainda não" sobre dado que muda (SR-7, História) | programa separa; professor confere o fato na web e põe a data da prova | Fechada em 31/12, com a maior parte em Geografia |
| Erro da própria prova (data, nome, sigla) que o aluno não ficava sabendo, porque só estava no campo `alerta` | leitura de todos os alertas; o aviso vai para o passo em que o dado aparece | Fechada em 31/12: cerca de 105 avisos agora aparecem no passo |
| Descrição da figura diferente da figura (`Pb0bae23`, `Pc66b793`…) | professor compara a descrição com o print | Fechada em 31/12: 10 corrigidas |
| Sigla lida como fórmula ("COP30" com 30 pequeno, "H1N1") | código `app/src/logica/notacao.ts`, com teste | Fechada em 31/12 no código; vai ao ar na próxima publicação |
| Último passo sem motivo; marcação crua no texto | `checa.py`, avisos `fim-vazio` e `marca-crua` | Fechada em 31/12: zero no ar nas matérias prontas |
| "Primeira frase", "última frase" citadas no lugar errado | programa confere com o texto da prova | Fechada em 31/12: 90 citações, todas certas |
| Print sem um dado da questão anterior, montagem torta ou sobra de rodapé | leitura do print inteiro | 31/12: consertados `Pf53c5ee1` e `Pd28be92f` (UFSM 2024 q18 e q19), `Pe78023f4` (UEG 2026) e `P8cb07e86` (Cederj 2022). `P035e3f0` saiu do ar: falta o sublinhado que a pergunta cita. **Abertos**, à espera do caderno oficial, que a rede da sessão não abre: `P17aea30d`, `P24cf47ff`, `P4a6ee173`, `Pf175ce0d`, `P39098eda`, `Ped566d04`, `P4c3f8680`, `P8a92fa5` (dá para responder em todas) |
| Letra oficial discutível mantida com alerta antes da regra de 30/12 | as 161 que nunca tinham passado por professores às cegas, das nove matérias, resolvidas só pela imagem; segundo professor em toda dúvida | Fechada em 31/12: 47 anuladas e 114 mantidas, com a explicação na resolução |
| Conversão parava quando a anulada era questão antiga do banco sem a prova completa (`P3af4242`) | `converte.py`, `marca_anuladas_aprendice`, com teste | Fechada em 31/12 |

Alarmes falsos do `checa.py`, para não gastar leitura: `divisao` e `sobrescrito` (o site já desenha a fração empilhada e o número pequeno),
`seta-corresponde` em equação química, `conta` quando há letra depois do número ("160 − 80 = 4 × a") e `dica-letra` quando a letra é ponto,
matriz ou elemento.
| "Por que eu errei" que só diz quais itens entraram ou ficaram de fora ("Inclui a 2, falsa, e deixa de fora a 1"), sem o motivo (Português, SR-3, 31/12) | `checa.py`, aviso `sem-motivo`; a partir de 31/12 ele vê também os itens com número ("a 2", "as 3 e 4"), que passavam | **Aberta**: 191 textos ainda no ar (Filosofia e Sociologia 111, quase todos em S01.5; Português 33; História 16; Inglês 10; Geografia 7; Biologia 6; Física 3; Química 3; Matemática 2). Em Português, zerado até P04.2; o resto sai quando o conteúdo passar pelo lote |
| "Derrubado o item, sobram só A e C" com a letra errada (P00a115b0, Português, 31/12) | programa: letras que sobram comparadas com os itens de cada alternativa | Fechada em 31/12: 133 frases em 2.531 questões das nove matérias; só a P00a115b0 estava errada (sai no lote P04.2-12) |
