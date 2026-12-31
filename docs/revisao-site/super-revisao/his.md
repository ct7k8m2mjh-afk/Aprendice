# Super revisão — História (SR-7)

Protocolo: `PROTOCOLO.md` e `FLUXO-NOVO.md`. Agentes: `instrucoes-agentes.md` (seções PROFESSOR, ALUNO LEIGO, CORRETOR,
PROFESSOR NOVO e FLUXO NOVO). Ferramentas: `ferramentas/super-revisao/checa.py` (programa, 100% das questões) e
`ferramentas/resolucoes/sr3.py` (`subs his`, `lote his <sub> <k>`, `leigo <lote> <t>`, `leigo-placar`, `aplica`,
`final`, `registra`). Achados: `his-achados.jsonl`. Questões já revistas: `his-revisadas.json`. Trabalho (fora do git):
`trabalho/`.

Total no site (03/12/2026): 2.532 questões de História com resolução, em 72 conteúdos (H01.1 … H08.8), na ordem de
`sr3.py subs his`; dentro do conteúdo: ENEM, provas-alvo, demais; nível básico → avançado. Resolução em texto (sem
animação): a `conta` de cada passo é o trecho citado ou a informação localizada.

Fluxo de cada lote (fluxo novo, 02/12): `checa.py` → professor (modelo padrão) + aluno leigo (`haiku`) em paralelo →
segundo professor só com sinal de risco → corretor (`.correcoes.json`; `aplica --seco`) → professor novo
(`.conferencia.json`) → `final` → `aplica` → `registra` → leigo novo nas que falharam (até 3 tentativas) → commit.
Crítico de tela (`sonnet`) por conteúdo.

CONTINUAR DE (30/12): H02.1 e H02.2 fechados (commitados; tela conferida). H02.3 (28) e H02.4 (18) fechados
(auditados; leigo fechou todas; P3c640aa5 com ressalva do leigo sobre a ordem do batismo, já no alerta).
H02.5 (37) fechado (auditado; leigo fechou todas; Pb7e64c43 anulada). H02.6 (48) fechado (auditado; leigo fechou todas). H02.7 (33) fechado (auditado; leigo fechou todas); H02.8 (28) fechado (auditado; leigo fechou todas); H02.9 (40) fechado (auditado; leigo fechou todas). H03.1 (71) fechado (auditado; P1a2ce454 anulada; leigo fechou todas, menos P7636c995). H03.2 (31) fechado (auditado; P7191635b anulada; leigo fechou todas); H03.3 (19) fechado (auditado; P3af6a54d anulada; leigo fechou todas). H03.4 (20) fechado (auditado; leigo fechou todas). H03.6 (13) e H03.7 (30) fechados (auditados; Pe42eec00 anulada; leigo fechou todas). H03.5 (85) fechado (auditado; Pb1506373 anulada; leigo fechou todas). H03.8 (37) fechado (auditado; P0238205b anulada; leigo fechou todas). H03.9 (19) e H04.1 (15) fechados (auditados; leigo fechou todas). H04.2 (39) e H04.3 (24) fechados (auditados; leigo fechou todas). H04.4 (26) fechado (auditado; leigo fechou todas); H04.5 (34) fechado (auditado; leigo fechou todas); H04.6 (21) e H04.7 (14) fechados (auditados; P0cecd7e4 anulada; leigo fechou todas); H04.8 e H04.9 fechados (auditados; P5660bcdb anulada; leigo fechou todas). H05.1 (17) e H05.2 (39) fechados (auditados; P2b636d46 e Pfe4894eb anuladas; leigo fechou todas). H05.3 (87) e H05.4 (22) fechados (auditados; P5ee4abd4 anulada; leigo fechou todas). H05.5 (51) fechado (auditado; leigo fechou todas). H05.6 (74) fechado (auditado; P0b8f78ef anulada; leigo fechou todas, menos P565bd443). H05.7 (86) fechado (auditado; leigo fechou todas). H05.8 (110) fechado (auditado; leigo fechou todas). H05.9 (34), H05.10 (55) e H05.11 (44) fechados (auditados; P8a180327, P93b5d002, Pacd2249d e Pc5b18c12 anuladas; leigo fechou todas). H06.1 (4), H06.2 (22), H06.3 (4), H06.4 (38), H06.5 (8) e H06.6 (65) fechados (auditados; Pc5080929 anulada; leigo fechou todas). H06.7 (36), H06.8 (25), H06.9 (12) e H06.10 (24) fechados (auditados; Pc7461707, P4fd822b0 e Pd9f80367 anuladas; leigo fechou todas). H07.1 (55), H07.2 (30), H07.3 (24) e H07.4 (18) fechados (auditados; P10ce909f anulada; leigo fechou todas). H07.5 (54) auditado e aplicado (falta leigo 2); H07.6 a H08.3 no professor; H08.4 e H08.5 passaram no leigo 1; lotes de H08.6 a H08.8 prontos. O "por que eu errei" sem motivo das já revisadas até 30/12, 20h UTC, ficou com a coordenação (31/12).
Depois: H03.2 em diante, na ordem de `sr3.py subs his`. No fim da matéria: (a) frases que negam ou generalizam em H02–H04: já relidas pela coordenação (30/12), não refazer; avisos de `citacoes.py` em H01–H05.5 conferidos no print (30/12: 65 questões, 32 corrigidas; o erro comum era citação aparada sem [...] em `armadilha`, `erradas` e `passos.conta`); (b) auditoria de H01.1–H02.2 (H01.1-1aud e
-2aud já auditados; falta conferente e aplicar). Anuladas no intervalo: P27384f69, Pe49c4e55, P4837704b, Pd3f20a6e, Pb7e64c43, P1a2ce454, P3af6a54d, P7191635b, P570c434c, Pe42eec00, Pb1506373, P0238205b, P0cecd7e4, P5660bcdb, P2b636d46, Pfe4894eb, P5ee4abd4, P0b8f78ef, P8a180327, P93b5d002, Pacd2249d, P584945ce, Pe84ae329, Pd944fb65, Pc5b18c12, Pc7461707, P4fd822b0, Pc5080929, Pd9f80367, P10ce909f, P70be0644, P3cf2f137, Pd9e37ff8.
Rota da lista do conteúdo no site: `#/m/his/escada/<sub>`.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) | Tela |
|---|---|---|---|---|---|---|---|
| H01.1 | 54 | 4 | 75 em 42 questões (+ 8 nas tentativas 2 do leigo, + 2 da tela) | 6/27/12 (professor) | — (as 54 batem; 3 com segundo professor) | 34 / 18 (+1 sem acerto: P4c116c6c; +1 texto-base-d12: P98e5918b) | feito (abaixo) |
| H01.3 | 31 | 3 | 55 em 28 questões | 1 erro de resolução (P75587b84, com segundo professor) + 6 DADO | P27384f69 (alternativa oficial imprecisa; coordenação) | 20 / 10 (+1 sem acerto: P27384f69; P5a07d52f e P761aa8ea refeitas por letra visível) | feito (abaixo) |
| H01.4 | 6 | 1 | 23 em 6 questões | 2 DADO (URCA) | — (as 6 batem) | 1 / 4 (+1 sem acerto: P39d662a6) | feito (abaixo) |
| H01.5 | 52 | 4 | 111 em 49 questões | 1 erro de fato (Pbe77f8e3: "1.700 anos" → cerca de 1.500) + 10 DADO | gabaritos discutíveis com alerta: P500e9b93, P8e312166, P996b021b, P8bc6ca9b, Pbe77f8e3 | 19 / 32 (+1 sem acerto: Pbe77f8e3) | feito (abaixo) |
| H01.6 | 25 | 2 | 33 em 25 questões | 1 erro de fato (P4d9d0aea: Liga do Peloponeso é do séc. VI a.C.) + 2 DADO | gabaritos discutíveis com alerta: P668e60a1, P13706c1d, P03b7cbfa | 13 / 12 | feito (abaixo) |
| H01.7 | 28 | 2 | 47 em 28 questões | 4 de fato corrigidos pelo professor novo (Gracos, Troia, D de Pc914a57f, A de Pb519f8c1) + 1 DADO (Pee77f1bd) | gabaritos discutíveis com alerta: Padf39945, P41a80e47 | 21 / 4 (+3 sem acerto: Padf39945, P41a80e47, P36b72538) | feito (acima) |
| H01.8 | 42 | 3 | 106 em 42 questões | 0 erro de fato nos campos visíveis + 8 DADO | gabaritos discutíveis com alerta: P93ea5ea1 (gabarito do Aprendice C, D defensável), Pe49c4e55, P1104c005, P90d95b73, P7591887e, Pcca4a29f | 33 / 9 | feito (abaixo) |
| H01.2 | 17 | 2 | 39 em 14 questões | 0 erro de resolução (2 DADO) | — (as 17 batem) | 13 / 4 (P1d1e1407 refeita: letra visível no arquivo do leigo) | feito (abaixo) |

## Gabaritos para a coordenação (anular / errata)
- Gabaritos discutíveis de H01.5 (letra oficial mantida, com `alerta` explicando a ressalva e o critério da banca;
  segundo professor confirmou a letra nas três primeiras): P500e9b93 (UECE: a 3ª só é falsa por chamar a Ápela de
  "órgão mais importante"), P8e312166 (UDESC: III "vivência pública" das mulheres e "fóruns" da IV discutíveis),
  P996b021b (UEL: III atribui à democracia a passagem do mito à filosofia, nascida antes em Mileto), P8bc6ca9b e
  Pbe77f8e3 (letra oficial com imprecisão; vence por eliminação). Pbe77f8e3: aluno leigo sem acerto após 3 tentativas.
- P27384f69 (UDESC 2025.1 q79, H01.3, gabarito A): a A afirma que entre os hebreus a escravidão era "apenas" de
  estrangeiros capturados em guerras e que a Lei Mosaica proibia escravizar hebreus; pela própria Lei Mosaica o hebreu
  podia servir até seis anos (Êxodo 21) e o estrangeiro podia ser comprado, não só capturado. A A só vence por
  eliminação (B, C, D, E têm erros maiores). Professor e segundo professor marcaram A; o aluno leigo não fechou em
  3 tentativas por essa contradição. **Gabarito discutível** (coordenação, 03/12): mantém A, com alerta na resolução
  explicando a ressalva (Êxodo 21) e por que a A ainda é a melhor; a coordenação leva ao dono.

## Texto da questão para a coordenação (DADO)
- **Acentos quebrados da transcrição (defeito em série; o site mostra o texto quebrado nas questões só de texto):**
  Peca4dcb4 (cerca de 100 acentos soltos: "hist´orica", "tradic¸˜ao"; começa com "**/2027.1)"), P0349fc92, Pa6818bab
  (também hifenização partida), P24f3e64e, P27bb3191, Pcd0e3476, Pf93b19b5, P23aa3e12, P51654770 ("´ı" no lugar de
  "í"); P9432fbb0 (hifens invisíveis); Pa161d86b e P98e5918b (ligadura "ﬁ"). Proposta: correção em massa das
  transcrições de História (`´ı`→`í`, `c¸˜a`→`çã`, `ˆe`→`ê`, ligaduras), conferindo no print.
- P14d028f2 (H01.1): o texto-base ("A História Ambiental é o estudo..." e a fonte, com o endereço tinyurl) está colado
  no fim da alternativa E e falta antes do comando (crítico de tela: confirmado em 390 e 1280 px).
- P9bdc6813 (H01.1): o texto começa com "~~istorien~~"; no print é "Historien".
- P780d149d (H01.1): transcrição ilegível (duas colunas misturadas; alternativas truncadas).
- P528cec33 (H01.3): enunciado sem o "é:" final e com quebras de linha no meio das frases; P75587b84 (H01.3): "( )" soltos em linha própria.
- P65a0e0b5 (H01.2): a fonte e os rótulos do mapa estão colados na alternativa E da transcrição (no print a E está certa).
- P93c1a220 (H01.2, URCA): acentos quebrados e hifens de fim de linha ("di-versidade") no "Ver em texto".
- P86995d55 e P9d2b6d00 (H01.1): linha de lixo "AA" depois do número da questão.
- Não procedem (registrados no jsonl como "para a coordenação" por engano do corretor): P33d35acd, Paef22cf0,
  Pacf48244, P3865415b — `~~texto~~` é a marca do itálico da prova, não tachado.

- H02.4–H02.5 (30/12): P6aba63f1 (lixo de OCR da figura; "Mussa |" por "Mussa I"; "reaise"); P3e22293e (PUC-SP 2024 q28:
  texto-base e comando ilegíveis, outra codificação, e lixo no fim da E); Pbaeb7f5f ("{49}" no início; título sem
  itálico); P56831bbb (falta negrito de EXCETO e itálico de jacqueries); Pa4d89432, P25144b6a, P807888c6 (número da
  questão ou fonte colados no fim da E); P6952446b, P3cdeb992, Pec6eec3b (hifenização de fim de linha); Pc43e047f
  (Unifor 2027 q39: conferir o fim da E no print; e o texto-base da própria prova cita o Brasil Escola como fonte, com
  nome e link: o CLAUDE.md proíbe o nome no site — decisão da coordenação/dono).

- H02.6 (30/12): Pb3cbd71c (texto_da_prova é OCR ilegível da imagem (letras soltas antes da legenda); o print está correto); Pf5419ff3 (alternativa D quebrada em uma palavra por linha na transcrição ("meditação, / que / propõe ...")); P012a65d7 (alternativa E com lixo de OCR no fim: "aumento do poder religioso. p ç p ,"); P60b96ab8 (Alternativa E termina com "Questão 29" colado (número da questão do rodapé)); P7eb9dc77 (Alternativa D com hifenização de quebra de linha: "Anti- guidade"); Pa422edc5 (Comando perdeu as lacunas: "é o , caracterizado pela ." (no print há espaços em branco a preencher)); P5d3ce9ce (Sem campo de alternativas: as sequências A–E ("A V – V – V." ...) estão coladas no fim do texto da prova; o qu).

- H02.8 (30/12): Pff700ee0 (transcrição com sobra de OCR: linhas "25" e "AA" soltas antes do comando, e hifenização quebrada nas); P6efc279d (a transcrição (e o print) começam com "26.", numeração da seção da prova; no banco é a questão 146); Pa5cc07f3 (alternativas A–D coladas no texto da prova ("A ( ) ..."), sem o campo de alternativas separado; "Utr); Pea782e5c (alternativas A–E coladas no texto da prova, sem o campo de alternativas separado; afirmativas marcad); Pc4391c21 (a transcrição começa com "37", número diferente da questão 47 do banco; hifenização quebrada na E ("); P8009cbcc (hifenização quebrada na E ("monar- quia")).

- H02.9 (30/12): P9ccb02e4 (alternativa E traz colado o crédito do mapa ("Fonte das Informações: FERRÃO, J. E. M. ... p.287. 14"); P04342443 (alternativa E termina com letra solta "Í" (sobra de OCR)).

- H03.1 (30/12): P01c156ca (texto_da_prova com as alternativas coladas ao enunciado e restos de OCR das bolinhas ("OQ"); Pef480692 (o print traz "Questão 32", e a prova registra questão 82 (numeração do caderno diferente)); P3a53ef8f (o print traz "Questão 31", e a prova registra questão 81; afirmativas com parênteses e pal); Pbe7addf0 (o print traz "Questão 31", e a prova registra questão 81; na alternativa B, "Túpac Amaru I); Pa152c438 (alternativas com hifenização de fim de linha do PDF ("étni- cos", "po- vos", "missioná- ri); P7636c995 (alternativas com hifenização de fim de linha do PDF ("confis- são", "ma- loqueiros", "Para); P074a4eef (texto com palavras quebradas em linhas soltas pelo OCR ("Plantavam / feijão / milho / abób); P025c2f3f (texto_da_prova ilegível: OCR misturou as alternativas com lixo ("períoJo", ":04R", "o reco); P1386025f (o print traz o número 36, e a prova registra questão 46); P78758ae0 (o texto traz "05. (URCA 2026.1/2026.2)", e a prova registra questão 65; alternativas com h); P557ab4c5 (o texto traz "04. (URCA/2023.2)", e a prova registra questão 64; alternativas com hifeniza); P5d32eaf2 (aspas trocadas por caracteres errados na alternativa C e na E ("―aculturados‖", "―pagãos‖"); Pef43343b (texto e afirmativas com hifenização de fim de linha ("fragmen- tada", "obje- tivo") e parê).

- H03.2 (30/12): Pcf08bd36 (Texto da prova com uma palavra por linha (quebras de linha da extração do PDF)); Peee700d4 (Início do texto com uma palavra por linha ("A / historiografia / aponta / que / as")); P44574d84 (Trechos do texto com uma palavra por linha (quebras da extração do PDF)); P42f68376 (Trechos do texto e da referência com uma palavra por linha (quebras da extração do PDF)); P353f79da (O texto começa com "01", mas a questão é a 41 da prova).

- H03.3 (30/12): P7738d1b5 (Número da questão diferente do print: o lote diz "questão 49", o print mostra "39"); P1d0d3a3a (Número da questão diferente do print: o lote diz "questão 51", o print mostra "41"); P8f4c8b9e (Número da questão diferente do print: o lote diz "questão 53", o print mostra "43").

- H03.5 a H03.7 (30/12): P4352f909 (Alternativa D termina com o número da página colado: "valorizar a ação de protag); P88af7158 (Alternativa C com hifenização de quebra de linha: "liber- tos"); Pa97a030a (O print traz "Questão 35"; o número no site é 85); P24d733ed (Alternativa E com OCR ruim ("XVil e XVilltornou") e texto de outra questão colad); Pfa0f1de0 (Código da prova colado no texto: "<UERR225001A06E3419>"); P9b82071a (Alternativas com restos de OCR do caderno: "()" e "( )" no início de A a E, ")" ); P87b53c3b (Hifenização do caderno colada nas alternativas: "agricul- tura" (A) e "escravi- ); Pa2a8a40c (Transcrição misturada com a questão vizinha (garrafa de água, palitos): o início); Pd57ac2bf (Tabela transcrita célula por célula, uma por linha (sem colunas); a questão apar); Pc3900118 (A legenda da imagem do caderno ("Bolsa de mandinga anexada ao processo da Inquis).

- H03.5 (lotes 4–6) e H03.8 (30/12): P4479c526 (Alternativas com hifenização de quebra de linha colada: "devi- do", "A); P35859e30 (Enunciado com uma palavra por linha ("Quando/olhamos/para/as/atividade); P10e610b5 (Alternativa E termina com "Questão 05" colado (texto da prova seguinte); P852c8d24 (Alternativa D com hifenização colada: "caracterizou- se"); P3059d2cb (Texto começa com "Questão 29" e o código "<UERR225001A06E3419>"; alter); P9c49abe9 (Número "11" solto no meio do texto); P4710e411 (Número "19" solto no começo do texto); Pc9662f92 (Referência com marcas quebradas: "G**~~.~~ A escrita da história~~.~~*); P1bfb4b17 (Alternativa C quebrada em uma palavra por linha; texto começa com "Que); Pc3fc2b51 (Texto começa com "08. (URCA/2025.1)" e uma palavra por linha; hifeniza); P1f1ead42 (Número "25" solto no começo; trecho "sua/aquarela/\"Mercado/de/Escravo); P67db3874 (Número "47" no texto (a questão é a 57 no banco) e eixos do gráfico tr); P497c1019 (Alternativas com hifenização colada ("monopó- lio", "autoriza- do", "e); P211b8904 (Texto começa com "47." e a imagem de Debret não está descrita na trans); P2b123cac (Número "25" solto no começo do texto (a questão é a 105)); Pe86f6a27 (Alternativa B quebrada em uma palavra por linha; texto começa com "Que); Pfcf6493c (Texto começa com "20." colado); P547bfde3 ("Questão 29." no texto; trecho "África/onde/se/inicia/a/epopeia/de/Zam); P3478fd03 (Texto começa com "11. (URCA/2024.2)"; hifenização colada ("desta- cado); P71e8bb6a (Texto começa com "20." solto); P1821cbb0 (Comando com marcas misturadas "**__CORRETA__**"); Pbeb70eb7 (Número "13" solto no começo (a questão é a 53); hifenização colada ("m); P90f80efd ("Questão 38" no texto; nota de rodapé com "escrevendo e. 1660" (erro d); P72d3989f (Referência com marcas quebradas: "**CIDADE, Hermani (org.), ~~Padre Vi); P10921f4c (Texto começa com "20. (URCA/2023.1)"; hifenização colada ("im- plantad); Pacade06f (Duplicata de P5e323375: a mesma questão da Unitins 2025/1 em dois cade); P8d8f2397 (Transcrição do comando quebrada com uma palavra por linha ("Assinale /); Pa01c94e7 (Transcrição com uma palavra por linha ("Sobre\n\na\n\nmineração..."), ).

- H03.9 a H04.2 (30/12): Pb1c95b28 (texto_da_prova com quebras de linha soltas no primeiro parágrafo (uma ); P8a4f5a5c (alternativa E termina com lixo de OCR: "... das províncias açucareiras); P77a2032b (afirmativa III com quebras de linha soltas ("planejada / com / meses /); P64ea0e18 (Alternativas B e D com hífen de quebra de linha colado: "repú- blica",); P7792a79f (Alternativa D termina com o número da página/questão colado: "continui); Pc4ce7e60 (Alternativa B com hífen de quebra de linha colado: "devi- do"); Pc5d21772 (Referência com negrito partido: "**História do B**rasil" (deveria ser ); P6abebe4a (Alternativas A, B, D e E com hífen de quebra de linha colado: "consti-).

- H04.3 a H04.5 (30/12): Pafca298d (Transcrição: o começo da alternativa D ("Pedro I até a maioridade de s); P75103e07 (Transcrição das alternativas com lixo de leitura: A termina em ", . E").

- H05.3 (30/12): P003f84d9 (texto_da_prova com lixo de OCR no lugar da imagem do jornal (linhas como "O di drTrRCUR", "[izeram"); a manchete legível no print é "A ESQUADRA REVOLTADA"); Pf8885b3c (OCR: "Laklanô" no texto e nas alternativas (o print traz "Laklanõ"); alternativa D começa com "(/)"; alternativa E com "Aexpansão"; URL da fonte truncada ("https:/Awnww...")); Pd1752603 (Texto com hifenização de fim de linha ("Bra-sil", "de-mandas") e o comando quebrado uma palavra por linha ("Baseando-se / nos / processos..."); começa com "11. (URCA/2025.1)", numeração do caderno diferente da questão 71); Pb7378fc5 (Alternativa B com "auto- gestão" (hífen de quebra de linha)); P5ad8b766 (Alternativa E termina com "Questão 11" colado (cabeçalho da página)); Pe574f7dc (texto_da_prova só tem o comando; os dois textos de apoio (o da Guerra de Canudos e o trecho de "Os Sertões") estão colados no fim da alternativa E, com o número "48" no meio); P9f67596c (Texto com lixo de OCR ("a", "a", "<PREF_PORTO_VELHO201001A01E3731>") e alternativas dentro do texto, sem o campo de alternativas separado); Pd4fe60c3 (Alternativas sem letra no texto ("apenas I." ... "I, II e III." seguidas de "c b a e d" soltas); a legenda da foto e a fonte aparecem depois delas; itens marcados com "I →"); Pfbdb1a7b (Começa com "09. (URCA/2024.2)" e tem hífens de quebra de linha nas alternativas ("con- flituosos", "oligar- quias", "ins- tigou")); Pb3447b6a (Texto com palavras quebradas uma por linha ("malária, / tifo, / cólera...", "Desmentindo o / apelido / de / Soneca")); Pb523ee24 (Texto da prova saiu do OCR cortado em duas colunas: frases truncadas, alternativas misturadas ao texto e sem o campo de alternativas separado. O print está íntegro); Peb44e7d6 (Alternativas dentro do texto ("A O futebol..."), sem o campo de alternativas separado; texto com quebras de linha do PDF); Pa09ac127 (Começa com "07. (URCA 2025.2/2026.1)" e tem hífens de quebra de linha no texto e nas alternativas ("Mag- dalena", "ro- marias", "bus- car")); Pa0c7851e (Começa com "11. (URCA/2023.2)" e tem hífens de quebra de linha nas afirmativas ("trabalhado- res", "au- mentos", "poli- cial")); Peb351bac (Texto começa com "QUESTÃO 03", numeração diferente da questão 35 do registro).

- H05.5 (30/12): P7b56a7af (A transcrição começa no meio do trecho: falta a primeira linha do print, "Numa época em que a ideia comunista fermentava no mundo, a igreja temia pelo seu futuro no país, mas". A resolução cita essa frase, que está no print); Pe50a66b1 (O enunciado (e o print) diz que em 2023 o lançamento da pedra fundamental de 1933 completa 80 anos; são 90. É erro da própria prova, explicado no alerta; não mudar o texto); Pdda90aea (Na transcrição, as alternativas saíram sem letra, fora de ordem e antes de "Está(ão) correta(s)". Pelo print: A apenas I; B apenas II; C apenas I e II; D apenas I e III; E I, II e III); Pb92520e7 (Na transcrição, as cinco opções saíram sem letra. Pelo print, a ordem é A, B, C, D e E, igual à do texto); P0aaf4a9a (alternativas com "bellhooks"; o print traz "bell hooks").

- H05.6 (30/12): Pb0cadf39 (quebra de linha virou hífen com espaço: "galinhas- verdes" e "a-acao- integralista" no texto da prova); Pa2151467 (palavra partida por quebra de linha nas alternativas: encar- nava); Pfa459935 (palavra partida por quebra de linha nas alternativas: exer- cício); P4c5e1cd7 (a alternativa B traz "empesas" e o enunciado traz "politico" sem acento; o print é igual (erro da própria prova)); P3d076fa7 (o quadro da prova (Área | Medida implementada) está colado no fim da alternativa E; no print ele vem antes do comando); P50bada83 (a questão está sem o campo alternativas (as cinco aparecem no enunciado, sem a letra); no print elas têm A a E. O print traz "QUESTÃO 17", e o site, questão 37); Pa926f126 (o título do gráfico, na própria prova, diz "em toneladas", mas os valores são de milhares de toneladas; o aviso entrou em alerta); Pe2aa9658 (palavra partida por quebra de linha nas alternativas: ressal- tando); Pa926f126 (palavra partida por quebra de linha nas alternativas: es- teira, var- guista); Pbfea5816 (palavra partida por quebra de linha nas alternativas: aboli- ção, manifesta- ções).

- H05.6 (30/12): Pffe0b184 (OCR da imagem misturado ao enunciado e às alternativas ("k E N", "Ordem e Progresso Ds |", "Pátria e Deus )", "Trabalho e Justiça (4 di] | VAR nad" e o lixo na alternativa E, que também recebeu a legenda da figura). No print, as alternativas são limpas e a legenda vem depois delas); P47ace0c4 (Alternativa D com o número da questão e a legenda da figura colados: "reestruturação da legislação trabalhista 52 Manchete de A Manhã, 25 de novembro de 1935 cafehistoria.com.br").

- H05.7 (30/12): P2e6cc708 (Alternativas coladas no texto_da_prova, com marcadores de OCR no lugar das letras ("OQ", "O", "Q")); Pdd9cd3d2 (Texto quebrado uma palavra por linha ("Numa / sociedade / em / transição,") e alternativas coladas no texto_da_prova, com marcadores de OCR no lugar das letras ("OQ", "Q&", "OG")); P66a3db79 (O texto e o print trazem "Questão 34"; o banco registra questão 84); P4941fa9e (Hifenização de fim de linha: "tecnolo- gia" na alternativa D, "estran- geiros" na alternativa E, "Jusce-/lino" no texto); P9642f448 (Hifenização de fim de linha: "inves- timentos" na alternativa A, "re- formas" na alternativa E; no texto, "de-/veria" e "Es-/tado"); Pf48974a5 (Hifenização de fim de linha no texto: "produ-/ção"); Pb75bcff6 (Lixo colado no fim da alternativa D ("59 Obras da rodovia Acre-Brasília, julho/1960 exposicoesvirtuais.an.gov.br Juscelino Kubitschek em palestra [...] cpdoc.fgv.br."): são as legendas das fotos. A D deve ser só "garantir investimentos estrangeiros"); Pabe4f1bb (Hifenização de fim de linha na alternativa E: "apli- cação"); Pa817d3f5 (Texto quebrado uma palavra por linha ("industrial, / um / estado / de / espírito")); P5f41c83b (Alternativa E com aspa solta no começo ("“intensificação") e hifenização "mu- danças"); P555ba23e (O texto e o print trazem o número 39; o banco registra questão 159); P940564f9 (Texto quebrado uma palavra por linha ("áreas / para / receberem / investimentos")); P4e6b7954 (Texto quebrado uma palavra por linha ("naturais / do / país, / foi / criada")).

- H05.7 (30/12): Pcb464d8e (O print mostra a questão com o número 24; a ficha diz questão 64); Pfd27c6f3 (A transcrição da alternativa D termina com um "v" solto ("indústria alimentícia. v"), que não está no print); P167056c7 (Hífens de quebra de linha ficaram dentro das alternativas: "la- tifúndio" (A) e "es- tradas" (E). O número no print é 12; a ficha diz questão 72); Pd605d3ce (O print mostra a questão com o número 13; a ficha diz questão 73); Pfca66a50 (O print mostra a questão com o número 49; a ficha diz questão 59); Pf241c9d8 (O print mostra a questão com o número 08; a ficha diz questão 88); P818b7e93 (A transcrição tem o código "<UERR225001A06E3419>" no começo, que não aparece no print).

- H05.8 (30/12): P259ec564 (O print mostra a questão com o número 04; a ficha diz questão 64); P4bbb971d (O print mostra a questão com o número 05; a ficha diz questão 65); P4c5162d1 (O print mostra a questão com o número 40; a ficha diz questão 50); P11aa5c77 (O print mostra a questão com o número 13; a ficha diz questão 73); Pa508256b (O print mostra a questão com o número 45; a ficha diz questão 55); P0b23e977 (O print mostra a questão com o número 05; a ficha diz questão 37); P4d9c9952 (O print mostra a questão com o número 14; a ficha diz questão 74); P96d44051 (texto_da_prova com texto de outra questão misturado e letras soltas (OCR); as alternativas B, D e E estão incompletas ou fora de ordem. O print está legível); Pa6aca721 (O print mostra a questão com o número 19; a ficha diz questão 39); P8f0d9861 (O print mostra a questão com o número 19; a ficha diz questão 39); Pb8698094 (O print mostra a questão com o número 18; a ficha diz questão 38); Pb8698094 (A alternativa D termina com "o - - o", sobra de leitura que não está no print); P8322be6c (texto_da_prova com uma palavra por linha; no print o texto é corrido); P14f1f469 (O print mostra a questão com o número 13; a ficha diz questão 73); Pef3e768d (O print mostra a questão com o número 20; a ficha diz questão 100); P346a7226 (O texto e o print começam com sobra da questão anterior: "Paul Rey (1867-1952). Haensel und Gretel (João e Maria)").

- H05.8 (30/12): P8912d600 (transcrição repete a letra de cada alternativa ("A\nA Incorporação...")); Pa6b67212 (transcrição (OCR) com alternativas coladas: "PSDBe PMDB", "ARENAe MDB", "Cc.", "PMDBePT", "PCBePDT", e texto-base quebrado em linhas soltas; o print está certo); P537916b8 (OCR nas alternativas: "AFUNAIfoicriada" (print: A FUNAI foi criada) e "O SNlera" (print: O SNI era); sobra "( )" no começo das alternativas); Pd80bfe52 (OCR na alternativa E: "1985, coma eleição" (print: com a eleição); sobra "( )" no começo das alternativas); Pc56060a6 (alternativa C com hífen de quebra de linha: "go- verno" (print: governo)); P4be173f8 (alternativa E com hífen de quebra de linha: "devi- do" (print: devido)); P3b330829 (transcrição com ordem trocada: o quadro da imagem (Art. 5º e boletim do tempo) ficou colado no fim da alternativa D; no print a alternativa D termina em "limitação do estatismo"); P35a8f322 (transcrição diz "TEXTO 1"; o print diz "TEXTO 4". O "4" ficou solto no fim da alternativa E; sobra "( )" no começo das alternativas); P7dcfbf25 (transcrição "no 5"; print "nº 5". Hífen de quebra de linha na alternativa E ("desestabi- lização")); Pa22b1315 (transcrição "no 5"; print "nº 5". Hífens de quebra de linha nas alternativas A, B e E ("mi- litar", "re- gime", "au- mentar")); P63ffdd79 (a fala da charge não está na transcrição (só no print): "SE NÓS TIVÉSSEMOS ELIMINADO AQUELES COMUNISTAS SUBVERSIVOS, HOJE NÃO HAVERIA ESSE PREJUÍZO COM INDENIZAÇÕES..."); Peeb2cc42 (as falas e os rótulos da charge não estão na transcrição (só no print): "QUE GRACINHA... COMO É MESMO QUE VAI SE CHAMAR?", "ESTADO DE EMERGÊNCIA...", "AI-5", "ARENA"); P9fc841d1 (transcrição: o número da questão e a legenda da foto ("55 Povo indígena Krenak expulso da terra e confinado em fazenda (Foto de 1987)") ficaram colados na alternativa D; no print ela termina em "estrutura produtiva"); Paf87a4a6 (hífen de quebra de linha na alternativa A: "flexibi- lização" (print: flexibilização)); P82b55df4 (crédito da foto e número da questão ("brasil.elpais.com, 12/07/2020", "47") soltos no começo da transcrição); Pff62b980 (transcrição (OCR) muito quebrada: lixo do mapa da questão vizinha no texto ("| Observe o mapa com dados de 2020:", "50% A A ralis nasE"), e a tabela das alternativas embaralhada; o print está certo); P7d45ec3a (transcrição com o OCR ilegível da capa de O Globo no meio do enunciado; sobra "( )" no começo das alternativas; o print está certo); P53c09aff (transcrição com as alternativas partidas ao meio (primeiro as metades esquerdas, depois as direitas) e sem as letras; o print está certo); P2dba41a2 (hífens de quebra de linha nas alternativas C, D e E ("ado- ção", "es- tudantes", "gru- po")); P3fe8eeba (hífen de quebra de linha na alternativa D ("repri- mindo")); P83f030f1 (aspas da citação transcritas como travessões duplos ("―" e "‖")).

- H05.9 (30/12): Pcebbeaa5 (O print mostra a questão com o número 36; a ficha diz questão 78); Pcebbeaa5 (A alternativa E termina com sobra de legenda da figura: "CILDO MEIRELES: PROJETO CÉDULAS". No print, isso é legenda, fora da alternativa); P8919824e (O print mostra a questão com o número 38; a ficha diz questão 80); P5e6a2358 (O print mostra a questão com o número 35; a ficha diz questão 77); P7e10a3b9 (O print mostra a questão com o número 14; a ficha diz questão 74); Pe1e64307 (O print mostra a questão com o número 13; a ficha diz questão 73).

- H05.10 (30/12): P2afd5302 (O print mostra a questão com o número 39; a ficha diz questão 81); P459a23f3 (O print mostra a questão com o número 40; a ficha diz questão 82); P459a23f3 (A alternativa E termina com sobra de legenda da figura: "Fonte: Maria Quitéria, 1ª edição, 1977. Fonte: Cartaz do MFPA, 1975.". No print, isso é legenda, fora da alternativa); Pc74525bb (A alternativa D termina com "Adaptado de memorialdademocracia.com.br.", que no print é a fonte do texto de apoio).

- H05.10 (30/12): P24248d43 (transcrição com lixo de OCR lido da foto ("E v", "mant NM", "Dl =", "FR NSVaET|s"...) no enunciado e no fim das alternativas; o print está certo); P263ad5b1 (alternativa D termina com sobra do print: "autodeterminação 55 Foto: Beto Ricardo/ISA"); P2e3b6b73 (hífen de quebra de linha nas alternativas ("popu- lar", "emprega- da", "de- cisões", "realiza- ção", "elei- ções"); as faixas da charge não estão na transcrição); P60634235 (hífen de quebra de linha nas alternativas ("movi- mentos", "an- seios", "socie- dade")); P01107c5e (transcrição com palavras coladas: "terrasjáocupadas" (print: terras já ocupadas); sobra "( )" no começo das alternativas; no print a questão é a 34 (no site, 84)); Pc39f8589 (alternativas ficaram dentro do texto da prova, com linha de traços no fim); Pb262ec79 (transcrição do texto da prova ilegível (fonte trocada, letras embaralhadas); a alternativa E termina com sobra "Questão 29 j p p"; o print está certo); P28c95709 (transcrição quebrada em linhas soltas, "aojudiciário" colado e alternativas com lixo de OCR ("V-F>V>-F-F") dentro do texto; no print a questão é a 39 (no site, 89)); Pde30a850 (sobra "( )" no começo das alternativas; no print a questão é a 39 (no site, 89)); P51481fdb (no print a questão é a 14 (no site, 74); hífens de quebra de linha no texto); P1902617d (aspas da prova viraram "―" e "‖" na transcrição); Pddd52559 (aspas da prova viraram "―" e "‖" na transcrição (texto e alternativa A)); P81903d53 (hífen de quebra de linha nas alternativas ("brasi- leiros", "agroin- dústrias", "majo- ritárias")); P31fdd24f (transcrição embaralhada: as alternativas vêm cortadas em pedaços soltos no texto da prova; no print a questão é a 20 (no site, 40)); P11c94947 (texto da afirmativa I quebrado em uma palavra por linha; o print está certo); P130b046a (texto da afirmativa I quebrado em uma palavra por linha; o print está certo); Pff20eb83 ("Supremo Tribunal Federal" solto no enunciado e no fim da alternativa B: a sobra está no próprio print da prova); P8b793634 (no print a questão é a 06 (no site, 38)); P9baba01e (no print a questão é a 15 (no site, 75); hífens de quebra de linha no texto); Pacd2249d (no print a questão é a 13 (no site, 73); hífens de quebra de linha no texto).

- H05.11 (30/12): P7617c3c9 (hífens de quebra de linha nas alternativas ("gover- no", "cul- tura"); o print está certo); P9d4c0412 (alternativa D com o número da questão colado no fim ("previdenciárias 57"); o print está certo); Pb5baf94c (hífens de quebra de linha nas alternativas ("universi- dades"); o print está certo); P77851fa7 (no print a questão é a 30 (no site, 150)); P51f8b8c6 (as legendas das duas imagens foram coladas no fim da alternativa D; o print está certo); P92d4d666 (hífens de quebra de linha nas alternativas ("ocor- rido", "du- rante"); o print está certo); P041bc12b (letras soltas na transcrição ("infl ação", "confi rmada"); o print está certo); Pe20d5372 (no print a questão é a 20 (no site, 40)); Pb18f76f9 (no print a questão é a 08 (no site, 68); hífens de quebra de linha no texto e nas alternativas); P412d643e (no print a questão é a 15 (no site, 75); hífens de quebra de linha no texto; "Apena a" e "as afirmativa I" são erros do próprio print); P039991ab ("social- democracia" com espaço de quebra de linha; o print está certo); Pe9bd541a (no print a questão é a 14 (no site, 74); hífens de quebra de linha no texto); P89de5677 (no print a questão é a 15 (no site, 75); hífens de quebra de linha no texto); P228abbb6 (no print a questão é a 14 (no site, 74); hífens de quebra de linha no texto); P688e252a (letras soltas na transcrição ("naç ão", "raç ão", "organizaç ão"); no print a questão é a 20 (no site, 40)); Pd65eda09 (no print a questão é a 05 (no site, 37)); Pfbc0a92d (palavras do artigo 225 quebradas uma por linha ("dentro / de / condições"); o print está certo); P9bef017a (palavras do enunciado quebradas uma por linha; o print está certo); P9b1ca9ff (palavras do enunciado quebradas uma por linha; o print está certo).

- H06.1 (30/12): P3b8a6c9a (Transcrição quebrada: uma palavra por linha no começo do Texto I, "Carlos |" no lugar de "Carlos I", "Texto Il" e letras soltas ("OQ", "O", "Q") no lugar das letras das alternativas; sem o campo de alternativas).

- H06.2 (30/12): P1489799d (O lote diz "questão 49"; o print mostra "09". E a questão não tem o campo de alternativas transcrito (só no print)); P6395d7ee (O lote diz "questão 92"; o print mostra "5" (numeração por disciplina). Transcrição com hifenização de quebra de linha ("es- querda", "sé- culo")); P9ccf514e (O lote diz "questão 64"; o print mostra "4" (numeração por disciplina). Transcrição com hifenização de quebra de linha ("con- traste", "bo- emia")).

- H06.4 (30/12): P95421a36 (Alternativas com hifenização de quebra de linha colada: "aprova- ção", "domí- nio"); P1ef2b953 (Alternativa D com hifenização de quebra de linha colada: "polí- tica"); P0024aa6c (No print, a linha "participaram de várias jornadas populares, como as de 9" sai cortada embaixo, na emenda das duas partes; dá para ler, mas o recorte precisa de alguns pixels a mais); P13aa64dc (A questão só tem texto e não tem transcrição limpa nem o campo de alternativas (só o OCR do print, com restos como "Voodoo")).

- H06.4 (30/12): Pe9fb1fd3 (Alternativa E com o crédito da imagem colado: "Disponível em https://aventurasnahistoria.uol.com. br/noticias/galeria/queda-da-bastilha.phtml. Acesso em: 20 nov. de 2020." No print, o crédito fica embaixo da figura); Pa293e803 (Alternativa E com o cabeçalho da seção seguinte colado: "Questões de 42 a (Sociologia)"; ele também aparece no rodapé do print); Pa921aa1d (Texto da prova com quebra de linha no meio da frase do artigo 6º ("ser / a / mesma / para / todos"); no print a frase é corrida: "Ela tem de ser a mesma para todos, quer seja protegendo, quer seja punindo."); Pf9b340d1 (Texto com hífen de quebra de linha colado: "pas- sou", "Comer- cial", "iluminis- tas"; e o texto começa com "38" solto, que é o número impresso no caderno (a prova está registrada como questão 48)).

- H06.5 (30/12): Pbdfa7bf1 (As alternativas (A a E) estão dentro do texto da prova, sem o campo de alternativas separado, e o texto começa com o número "11", que é o da questão no caderno).

- H06.6 (30/12): Pdc9ed57e (Alternativa B com hifenização de quebra de linha colada: "imigran- tes"); P5c1517e6 (A questão só tem texto e não tem o campo de alternativas separado (as letras estão dentro do texto da prova)); Pf5a819cf (Alternativas com hifenização de quebra de linha colada: "trabalhado- res", "pre- cariedade", "relaciona- vam-se", "envolvi- dos", "Lu- dismo", "permi- tiria", "movi- mento", "nor- teia", "produ- ção", "mu- lheres"); Pdcc23378 (Alternativa A com espaço depois do hífen: "Grã- Bretanha"); P568b095c (Alternativas com hifenização de quebra de linha colada: "produtivi- dade", "propri- etário", "pro- cesso"); Pafd66737 (Texto da prova com uma palavra por linha (quebra herdada do PDF)); P2bf48a88 (O print mostra "25" e "→" depois do número de cada afirmativa; a questão não tem o campo de alternativas separado (o mesmo em Pbc853c6d e P00f72def)).

- H06.6 (30/12): Pe11d629a (Alternativas com hifenização de quebra de linha colada: "britâ- nico" (B), "manufa- turas" (D), "eco- nomias" (E)); P9c2fe247 (O texto da prova no site traz o código solto "<UERR225001A08E0052>", que não aparece no print. As letras das alternativas estão dentro do texto (sem campo de alternativas separado)); P4b44f115 (Sem campo de alternativas separado (as letras estão dentro do texto da prova)).

- H06.7 (30/12): Pec591f3b (Texto da prova com restos de OCR no lugar das letras das alternativas ("Q", "Q&", "O"), palavras quebradas em linhas soltas e "quea" no lugar de "que a"; as alternativas estão dentro do texto, sem campo separado); P6cd51d82 (Alternativa D com texto das legendas colado no fim: "continuidade do supremacismo 56 Alexandre Dumas Gérard Depardieu em cena no filme L'autre Dumas". No print é só "continuidade do supremacismo").

- H06.8 (30/12): P2b7e9cab (Alternativa E termina com uma letra solta que não está no print: "comunidades rurais igualitárias. A").

- H06.9 (30/12): Pe5451482 (Transcrição com aspas trocadas por sinais estranhos ("―Me lembra 1848" e "revolução‖"); no print são aspas comuns).

- H06.10 (30/12): P72034c91 (Transcrição: as alternativas A a D estão coladas no enunciado (sem lista própria) e sobrou uma linha de traços da divisória da prova no fim do texto); P64cc1873 (Transcrição do mapa embaralhada ("51 o ESTADO ESTADO", "NOSSA ILHA" repetido, "É. U.A." no lugar de "E.U.A."); o print está correto).

- H07.1 (30/12): P1ee49138 (alternativas da transcrição com "ï" no lugar do travessão ("globalismo ï discriminação"; no print é "globalismo – discriminação") e com o número da questão colado no fim da D ("miscigenação 60")); Pb018889f (na referência do texto falta o nome da autora: o print traz "Oyèrónkẹ́ Oyěwùmí. A invenção das mulheres..." e a transcrição ficou "( A invenção das mulheres..."); Pdf688eef (na referência do texto falta o nome da autora: o print traz "Oyèrónkẹ́ Oyěwùmí. A invenção das mulheres..." e a transcrição ficou "( A invenção das mulheres..."); Pc0e9d957 (texto da prova com OCR quebrado: mistura linhas da questão ao lado (Lei Áurea), letras soltas ("OQ", "OO", "OA", "80") e alternativas A e B incompletas; no print a questão está inteira e legível); P61f9c977 (número da questão colado no fim da alternativa E ("século XX. 17")).

- H07.2 (30/12): P1f4ec178 (a alternativa D da transcrição arrasta o número da questão ("50") e as legendas do quadrinho; no print, a alternativa é só "modernização da corrida armamentista"); P874fff5e (letra solta "T" no fim da alternativa D ("não sentem medo. T"); no print a frase termina em "medo."); Pb4e6e2fb ("N ÃO" com espaço no enunciado (no print é "NÃO") e hífens de fim de linha no meio das palavras ("Trinchei- ras", "con- flito", "domi- nada")); Pc089a227 (quebras de linha soltas no enunciado ("agressividade / aumentou / gradativamente. / As / principais"); no print o texto é corrido); P519df942 (a questão não tem o campo de alternativas: as quatro letras estão dentro do texto da prova).

- H07.3 (30/12): Pbcdbe179 (alternativa E da transcrição com a legenda e a fonte do cartaz coladas no fim ("O Encouraçado Potemkin (1925). Sergei Eisentein. Disponível em: ..."); no print a E termina em "liderança política."); Pad982e90 (transcrição com o texto justificado quebrado palavra por palavra (uma palavra por linha); no print são parágrafos corridos); P5504fb5b (transcrição com letras e sinais soltos da coluna vizinha entre o enunciado e o título do texto ("m", ".", "-", "s", "e"...); no print são restos cortados da borda esquerda, fora do texto).

- H07.4 (30/12): Pf8ff9580 (transcrição da charge com lixo de OCR: anos errados ("ANOS 2004 A 2043", "ANO 2044"; no print são "AÑOS 2009 A 2013" e "AÑO 2014"), "ISALIMOS A FLOTE!" (é "¡SALIMOS A FLOTE!") e linhas soltas ("nó", "+ 4", "e", "O", "Sã", "LN"...); o link também saiu quebrado ("131 4696689.html")); P08af0ec1 (transcrição com trechos justificados quebrados palavra por palavra ("de / Valores / de / Nova / York."); no print é texto corrido); Pfc71e6a7 (transcrição com trecho justificado quebrado palavra por palavra ("lançou / um / programa / de / recuperação"); no print é texto corrido).

- H07.5 (30/12): Pab248969 (Transcrição com OCR ruim: palavras soltas em linhas separadas ("décadas / do / século XX / teve"), letras das alternativas coladas ou trocadas ("(AJA Tropa", "(DJAs") e sem o campo de alternativas separado. No print está certo); Pa3d7ffcb (A legenda da imagem ("O Portador da tocha. Arno Brecker, 1938. Disponível em...") está colada no fim da alternativa E); Pf3a99ef0 (A referência das imagens ("Patrícia I. Vieira. Georgetown University... Feitiço do Império (1940)") está colada no fim da alternativa E); Padda0ad0 (Hífens de quebra de linha no meio das palavras ("histó-ria", "Jor-nal", "determi-nava", "en- volvia")); P722f5110 (Hífens de quebra de linha nas alternativas ("euro- peu", "regi- mes", "internaciona- lista", "ale- mães")); P4615b271 (Hífen de quebra de linha na alternativa A ("partici- pação")); P4217fce0 (Número: o site diz "questão 83", e o print traz "Questão 33" (conferir se é a numeração corrida dos dois dias). Transcrição com OCR ruim: "—  X —" no lugar do sigma (Σ), "Osímbolo", "Anaué" (no print, "Anauê!"), parênteses soltos, e sem o campo de alternativas separado); P78ffb068 (Número: o site diz "questão 70", e o print traz "10." (conferir se é a numeração corrida do caderno). Hífens de quebra de linha no meio das palavras); Pba50059a (Número: o site diz "questão 72", e o print traz "12." (conferir a numeração corrida). Hífens de quebra de linha no meio das palavras ("atin- gia", "por- tanto")); P78d6529f (Número: o site diz "questão 36", e o print traz "Questão 16" (conferir a numeração corrida). As alternativas aparecem sem as letras A a E na transcrição); P9ab24582 (Transcrição com palavras soltas em linhas separadas ("movimento / nazista / para / descartar")); Pa7073c00 (Número: o site diz "questão 40", e o print traz "Questão 20" (conferir se é a numeração corrida do caderno). A transcrição começa com letras soltas da coluna ao lado ("e / s / s / , / -"), que também aparecem no canto do print); P46e6218a (A transcrição começa com letras soltas e o código interno da banca ("a / a / Questão 36 / <UERR225001A08E0052>")); P7b8f9587 (Transcrição com palavras soltas em linhas separadas ("abarcou / um / conjunto / variado / e")).

## Para a coordenação

- UFRR 2026 (31/12): o aviso "a banca não publicou gabarito oficial" não é exato: o oficial existe (Edital 93/25-CPV), mas o site da UFRR não abriu daqui para conferir (nota em prova.json). Vale para todas as questões dessa prova.
- Questão duplicada no banco: Pacade06f (Unitins 2025/1, caderno 2, q19) e P5e323375 (caderno 1, q20) são a mesma questão (texto, alternativas, gabarito C e resolução iguais). Nada foi apagado; as duas foram revisadas.
- P7636c995 (UEL 2024, H03.1, gabarito E): professor e auditor chegaram à E às cegas, mas a E traz detalhes que o mapa não confirma ("seis reduções", Tibagi); fica com alerta. Aluno leigo só fecha por eliminação (tentativa 2).
- H01.7, aluno leigo sem acerto após 3 tentativas: Padf39945 e P41a80e47 (gabaritos discutíveis, já com alerta) e P36b72538 (afirmativa IV).
- P39d662a6 (H01.4, gabarito D): aluno leigo sem acerto após 3 tentativas.
- P4c116c6c (H01.1, gabarito A, sem suspeita): aluno leigo sem acerto após 3 tentativas (marcou A, mas pede a ligação
  entre a mudança de clima e a peste da alternativa A, que é conhecimento de História pedido pelo comando).
- P98e5918b (H01.1, texto-base-d12): a afirmativa III depende de outro trecho do ensaio de Ginzburg, que a questão não
  mostra; sem rodadas extras.
- Tela (H01.1): em 390 px o print de P86995d55 fica numa caixa de altura fixa com rolagem interna (gravidade baixa);
  a lista de questões do conteúdo não foi percorrida (o crítico não achou a rota; `#/m/his/escada/H01.1` abre a capa).

## Crítico de tela
- H02.3 a H02.6 (30/12): 8 questões e 4 listas em 1280 e 1440 px, claro e escuro: sem marca crua, "→" ou "·" fora da
  regra, texto cortado, rolagem lateral nem erro no console. Achados de tela para a coordenação (média): (1) a 1440 px
  aparece "resolução em revisão pela banca" enquanto a resolução ainda carrega, sem estado de carregamento;
  (2) P6aba63f1 a 1440 px no escuro: caixa do print vazia (a 1280 o print aparece).
- H02.1 e H02.2 (30/12): Pcc43938f, P61886c50, P263a9bfb, Pd0d00db1, P89dee0cd e mais uma, e as listas H02.1/H02.2, em
  1280 e 1440 px, claro e escuro: sem marca crua, sem rolagem lateral, sem erro no console. Achados de tela para a
  coordenação: (1) P89dee0cd: print numa caixa de altura fixa que corta na alternativa D, com a E escondida e sem sinal
  de rolagem (média); (2) Pcc43938f: títulos de livros em itálico nas alternativas e sem itálico em "Por que eu errei"
  e "Resposta correta" (baixa); (3) 1440 px: a correção em carrossel deixa um espaço vazio grande entre o conteúdo e
  os botões (baixa).
- H01.2 (03/12): P65a0e0b5, Pf572ea95, P93c1a220 em 390 e 1280 px, claro e escuro: 4 blocos certos, sem rolagem
  lateral nem erro no console. Achados de tela para a coordenação: (1) lista `#/m/his/escada/H01.2` mostra 11
  questões (6 básicas, 5 intermediárias), mas o conteúdo tem 17 no banco (8 de nível 2–3, 9 de nível 4–5) e o cabeçalho
  da questão diz "de 17"; (2) ícone do bloco "Por que as outras estão erradas" aparece como glifo estranho ("┘");
  (3) print do mapa de P65a0e0b5 pequeno no celular (só com "Ampliar").
- H01.8 (03/12): P93ea5ea1, Pe49c4e55, Pccf6fc8c, P55193d39 e lista em 390 e 1280 px, claro e escuro: sem rolagem
  lateral, sem erro no console; aviso de gabarito do Aprendice só em P93ea5ea1. Novos: print de P93ea5ea1 com emenda
  visível no meio da alternativa B (média; DADO/print); aviso de gabarito do Aprendice aparece duas vezes na mesma
  questão (baixa; tela).
- H01.6 e H01.7 (03/12): P668e60a1, P4cfe0e9a, P03b7cbfa, P8cd8c019, Padf39945, Pb92348ea e listas em 390 e 1280 px,
  claro e escuro: 4 blocos na ordem, sem rolagem lateral nem erro no console. Novos: P4cfe0e9a (390 px) alternativas
  dentro do print quase ilegíveis sem "Ampliar" (média; mesmo caso dos prints largos); P8cd8c019: alternativas A–D
  aparecem duas vezes, no print e nos botões (baixa).
- H01.4 e H01.5 (03/12): P7a8224ed, P39d662a6, P500e9b93, P54e7a65d, Pc5ff978c e listas H01.4/H01.5 em 390 e
  1280 px, claro e escuro: 4 blocos certos, sem rolagem lateral, texto cortado nem erro no console. Achados novos de
  tela: (1) tema escuro a 1280 px: item "História" ativo no menu lateral com contraste quase nulo (laranja-escuro
  sobre areia); (2) a 1280 px o print ocupa ~230 px de um cartão de ~700 px, texto miúdo e fonte truncada
  ("CEV-URCA · URCA 20…"); (3) listas com rótulos inconsistentes (banca/ano em uns, título da questão em outros).
- H01.3 (03/12): P75587b84, P528cec33, P26944151 em 390 e 1280 px, claro e escuro: 4 blocos certos, sem rolagem lateral
  nem erro no console. Lista `#/m/his/escada/H01.3` mostra 30 (10 + 19 + 1) e a questão diz "de 31": o crítico liga a
  diferença ao filtro "Minha região" (provável também em H01.2; conferir se é o comportamento esperado). Print de
  P26944151 ilegível em 390 px sem "Ampliar" (média; mesmo caso de P65a0e0b5).
- H01.1 (03/12): P86995d55, P14d028f2, Peca4dcb4 em 390 e 1280 px, claro e escuro, letra errada marcada, 4 blocos e
  "outras erradas" abertos: sem rolagem lateral, sem erro no console. Achados: P14d028f2 e Peca4dcb4 (DADO, acima);
  P86995d55 `erradas.D/E` confusas (corrigidas, professor novo conferiu); caixa do print em 390 px (acima).

## Pendências do dono

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- P27384f69 (UDESC 2025.1 q79, oficial A): nenhuma alternativa é correta; a oficial A diz que a Lei Mosaica proibia a escravização de hebreus, mas ela regulava a servidão por dívida de hebreus, com libertação no sétimo ano.
- P881983dc (UECE 2020.2 – 2ª fase q151, oficial A): a oficial A exige como verdadeira a 2ª afirmativa (Njoya teria evitado que Bamun sucumbisse aos britânicos), mas os britânicos tomaram Fumban em dezembro de 1915; o trecho da prova não permite julgar as afirmativas, e os dois professores se dividiram entre A e C.
- Pe49c4e55 (UEG 2025/2 q40, oficial E): os dois professores marcaram D, não a oficial E: o Concílio de Niceia (325) não criou a Igreja nem marca o seu início histórico, que é anterior.

- P4837704b (PUCPR Medicina 2024/1 q47, oficial D): anulada pela SR-7 (30/12): a D exige a III verdadeira ("a partir do século XVI"), mas a transmissão da medicina islâmica ao Ocidente começou nos séculos XI e XII; dois de três professores às cegas marcaram B.

- Pd3f20a6e (URCA 2024.2 q62, oficial D): anulada pela SR-7 (30/12): o comando pede o primeiro império do ouro, Gana (B); os dois professores às cegas marcaram B.

- Pb7e64c43 (Acafe 2023 Verão q51, pede a incorreta, oficial A): anulada pela SR-7 (30/12): a D também é incorreta (ratos e pulgas como transmissores só no fim do século XIX); o professor às cegas marcou D.

- P1a2ce454 (URCA 2025.2/2026.1 q62, H03.1, oficial E): anulada pela SR-7 (30/12): a E exige a II verdadeira (descimento como "deslocamento forçado"), mas o descimento era em tese voluntário; os dois professores às cegas marcaram B.

- P3af6a54d (UFSM 2025 · questão 35, H03.3, oficial B): anulada pela SR-7 (30/12): os dois professores às cegas marcaram D; a B generaliza o que o texto não sustenta.

- P7191635b (UFSM 2024 q33, H03.2, oficial E): anulada pela SR-7 (30/12): a afirmativa I (porcos "preteridos") é exagerada; dois especialistas às cegas marcaram E e dois marcaram D: duas alternativas defensáveis.

- P570c434c (UFSM 2024 q27, H03.1, oficial D; estava no ar sem resolução): anulada pela SR-7 (30/12): as afirmativas I e IV trazem restrições que não se confirmam; o especialista às cegas marcou B e o auditor não chegou à D. A resolução escrita fica no arquivo-fonte.

- Pe42eec00 (Acafe 2023 Verão q56, H03.7, oficial B): anulada pela SR-7 (30/12): a B diz que a Espanha governava a Holanda; os dois professores às cegas marcaram C.

- Pb1506373 (UERJ 2026 2º EQ q60, H03.5, oficial D): anulada pela SR-7 (30/12): os dois professores às cegas marcaram B.

- P0238205b (UEG 2026/1 q32, H03.8, oficial B): anulada pela SR-7 (30/12): os dois professores às cegas marcaram E; o excerto não sustenta a B.

- P0cecd7e4 (UVA 2024.1 q16, H04.7, oficial C): anulada pela SR-7 (30/12): dois de três professores às cegas marcaram A; a C erra ao dizer que os três aliados tiveram presidentes militares logo depois (o Brasil seguiu monarquia até 1889).

- P5660bcdb (PUC-Rio 2025 G4 q53, H04.8, oficial E): anulada pela SR-7 (30/12): duas alternativas verdadeiras (A e E), apontadas pelos dois professores às cegas. Número no print: 43.

- P2b636d46 (UERR 2023 q62, H05.2, oficial D): anulada pela SR-7 (30/12): nenhuma alternativa rigorosamente correta (a seringueira é sangrada, não derrubada); professores às cegas não chegaram à D com segurança.

- Pfe4894eb (URCA 2023.1 q75, H05.2, oficial E): anulada pela SR-7 (30/12): B e E defensáveis; professores às cegas divididos (B e E).
- Pc7461707 (URCA 2024.2 · questão 67, H06.7, oficial E): anulada pela SR-7 (31/12): pede nação sul-americana e a E é do México; nenhuma alternativa atende.
- P4fd822b0 (Unitins 2023.2 · questão 24, H06.8, oficial E): anulada pela SR-7 (31/12): A e E são corretas na teoria marxista.
- Pc5080929 (Unitins 2023.2 · questão 21, H06.6, oficial D): anulada pela SR-7 (31/12): os dois professores às cegas marcaram E; a afirmativa IV, que a D exclui, é verdadeira.
- Pd9f80367 (UPE SSA3 2023 · questão 78, H06.9, oficial E): anulada pela SR-7 (31/12): os dois professores às cegas marcaram D; o texto não traz o dado que sustentaria a E.
- P10ce909f (UEG 2022.2 · questão 42, H07.2, oficial A): anulada pela SR-7 (31/12): os dois professores às cegas marcaram C; a A chama de continental um império marítimo.
- P70be0644 (UFPR 2020 · questão 19, H08.1, oficial A): anulada pela SR-7 (31/12): a A dá a África do Sul do apartheid como neutra; nenhuma alternativa fica certa.
- P3cf2f137 (Acafe 2023 verão · questão 50, H08.1, oficial C): anulada pela SR-7 (31/12): os dois professores às cegas marcaram A; afirmativas ambíguas.
- Pd9e37ff8 (Unitins 2021.2 · questão 20, H08.1, oficial E): anulada pela SR-7 (31/12): a sequência certa (V, V, F, V, F) não existe entre as alternativas.
- Pc5b18c12 (UPE 2023 SSA3 · questão 82, H05.11, oficial D): anulada pela SR-7 (31/12): depende de fato fora da prova, não confirmado; os dois professores às cegas marcaram E.
- P584945ce (FEMA 2020 q14, H08.2, oficial D): anulada pela SR-7 (30/12): C e D são incorretas.
- Pe84ae329 (Cederj 2024.1 q27, H08.5, oficial B): anulada pela SR-7 (30/12): a B fala em "privatização" onde houve nacionalização.
- Pd944fb65 (UPE SSA3 2025 q44, H08.4, oficial E): anulada pela SR-7 (30/12): depende de reportagem que a prova não traz.
- Pacd2249d (URCA 2025.1 q73, H05.10, oficial C): anulada pela SR-7 (30/12): só a II é falsa e nenhuma alternativa traz I, III, IV e V; A e C igualmente defensáveis.
- P8a180327 (URCA 2024.2 q72, H05.10, oficial D): anulada pela SR-7 (30/12): os dois professores às cegas marcaram E (Collor); Tancredo não foi eleito pelo voto direto nem tomou posse.
- P93b5d002 (UNIRG 2024.1 q50, H05.10, oficial B): anulada pela SR-7 (30/12): a B data de 1863 a proposta de Taunay, deputado só a partir de 1872; nenhuma alternativa fica certa.
- P0b8f78ef (URCA 2025.1 q72, H05.6, oficial D): anulada pela SR-7 (30/12): a D exclui a afirmativa III, que está certa; os dois professores às cegas marcaram A.
- P5ee4abd4 (Cederj 2023.1 q28, H05.3, oficial C): anulada pela SR-7 (30/12): o comando pede planos do Rio capital e a C cita o Plano Doxiadis, posterior a Brasília; os dois professores às cegas marcaram B.

Ficam no site com a letra oficial (os dois professores chegaram a ela, salvo nota):

- Pd80d090e (H05.8, E): um professor às cegas marcou B (certeza baixa) e o auditor, E (alta); a B cai porque a mistura obrigatória é de 1931 e foi ampliada em 1938; a E está incompleta na prova.
- P7d45ec3a (H05.8, C): os dois marcaram C; a alternativa chama Darcy Ribeiro de "então reitor", mas em abril de 1964 era chefe da Casa Civil; alerta na resolução.
- P565bd443 (UEG 2024.1 q42, H05.6, A): professor e auditor às cegas marcaram A (certeza média); o nome histórico, Política da Boa Vizinhança, não está nas alternativas, e o aluno leigo só chega à letra por associação (3 tentativas).
- Pe37d8e26 (H07.4, D): professor e auditor às cegas marcaram D (certeza baixa e média); o "apenas" da afirmativa IV exagera; explicado no passo e no alerta.
- Pb4e6e2fb (URCA 2023.2 q70, H07.2, D): professor e auditor às cegas marcaram D com certeza alta; a E exagera ao dizer que a Alemanha foi proibida de ter Marinha (foi reduzida); alerta na resolução.
- P7178ae37 (Acafe 2023, H06.6, C): professor e auditor às cegas marcaram C com certeza baixa; a D (queda de mortes por medicina e vacinas) também disputa; julgada nos passos.
- P412d643e (H05.11, C): os dois professores às cegas marcaram A; fica porque um fato conferível prova a C: a Embraer foi vendida em 7/12/1994, no governo Itamar, e isso derruba a afirmativa I.
- Pecc26875 (URCA 2024.1 q72, H08.1, E): os dois professores às cegas marcaram E com certeza alta; o Plano Colombo era da Comunidade Britânica, imprecisão que não muda a letra; explicar no texto quando o H08.1 for revisado.
- P2998bf6c (UPE SSA3 2022, H05.3, C): dois de três às cegas marcaram C (certeza baixa e média) e um, A; o "todos" do comando depende do artigo citado; alerta na resolução.
- P5f462b9c (Unitins, H05.2, B): professor e auditor às cegas marcaram B; a E (descentralização administrativa) também descreve o regime; alerta na resolução.
- P78151718 (Unespar 2025 G1 q38, H05.2, D): os dois professores às cegas marcaram D; a D fala em "valorização da moeda" e o texto de Celso Furtado, em depreciação cambial; alerta na resolução.

- Pc4ce7e60 (Famerp 2023, H04.2, B): dois de três professores às cegas marcaram B com certeza alta (pico de 1829 e queda até 1831 no gráfico); fica sem ressalva maior.

- Pe722b678 (URCA 2024.2 q65, H03.7, D): dois de três professores às cegas marcaram D; a afirmativa II erra o ano do Rio Grande do Norte (dezembro de 1633, não 1634), e a C seria defensável por isso; alerta na resolução.

- P246b7251 (Mackenzie 2022/2 q52, H03.5, E): dois de três professores às cegas marcaram E; a própria E traz 22,5 milhões de escravizados, acima da estimativa atual (cerca de 12,5 milhões embarcados); alerta na resolução.

- Pad1cae3c (UFT 2023/2 q17 da tarde, H07.7): só há gabarito preliminar (D); dois especialistas às cegas marcaram D → entra com o gabarito do Aprendice (`gabarito_aprendice` na resolução; aviso no site).

- P5a87d16d (H03.4, C): os dois professores às cegas marcaram C (certeza baixa); a IV erra o rei (D. João III) e a causa do Governo-Geral, e a V tem anacronismo (café e cacau no século XVI); a C é a única sem a IV; alerta na resolução.

- Ped7cb4b3 (URCA 2023.1 q65, H03.1, A) e P2a3c0693 (URCA 2023.1 q64, H03.1, B): dois de três professores às cegas chegaram à oficial; em P2a3c0693 a afirmativa III (Tabajara vindos do litoral da Bahia) é duvidosa (a bibliografia aponta Pernambuco e Paraíba), mas a B é a única alternativa possível; alerta na resolução.


- Pa24ab15c (Acafe 2024, H02.9, C): professor e auditor marcaram C; a A também se defende em parte; alerta na resolução.

- P2b911fbb (Unicentro 2027 q66, H02.9, D): dois de três professores às cegas marcaram D; a A é defensável se a III ("Américas") for lida como restrita; alerta na resolução.
- P044f569e (PUCPR 2023/2 q47, H02.9, B): dois de três professores às cegas marcaram B; a A é defensável pela data do Estado da Índia (1505); alerta na resolução.

- P9ec0f024 (UERR 2024, H02.7, E): professor e auditor, às cegas, marcaram E; a B é defensável em parte (Lutero manteve batismo e ceia); alerta na resolução.
- P68cc4949 (UEG 2022, H02.7, B): professor e auditor marcaram B; o enunciado põe o Concílio de Constança "na Suíça" (Constança fica na Alemanha), sem mudar a resposta; alerta na resolução.

- P03b7cbfa (FMJ 2023 q31, E)
- Padf39945 (Famema 2026 q26, C)
- P13706c1d (Fatec 2026/1 q19, E)
- P044f569e (PUCPR Medicina 2023/2 q47, B): os dois marcaram a B; um deles acha frágeis a I e a III; o alerta já explica a data do Estado da Índia e a mortalidade.
- P36b72538 (PUCRS 2025 q58, D)
- P668e60a1 (São Camilo 2025/2 q11, E)
- P8e312166 (UDESC 2024.2 q82, A)
- P90d95b73 (UDESC 2026.1 q81, E)
- P1104c005 (UECE 2023.2 q28, C)
- P22d4899d (UECE 2024.1 q28, B)
- P500e9b93 (UECE 2026.1 q23, C)
- P41a80e47 (UEG 2024/1 q40, B)
- P996b021b (UEL 2024 q34, A)
- P7591887e (UFPR 2025 q47, D)
- Pbe77f8e3 (UFRR 2024 q47, A)
- P93ea5ea1 (UFRR 2025 q47, C)
- P8bc6ca9b (UFT 2022/2 q33, C)
- Pcca4a29f (URCA 2023.2 q62, C)
- H02.3 (SR-7, 30/12; dois professores às cegas na letra oficial): Pf3010891 (UECE 2023.1 q28, B), P81b78b91 (Acafe 2023 q55, D; o enunciado põe a ocupação árabe da Península Ibérica no século VII, foi em 711, alerta), P65e0aa02 (UDESC 2026.2 q82, D; a D exagera o "amplo apoio popular" à iconoclastia, alerta), P313991d1 (UEMA 2021 q14, E), Pb661d6e4 (UEG 2025/1 q43, C; o mapa não se liga à resposta).
- H02.4: P3c640aa5 (PUCPR 2025/2 q43, D; a III troca a ordem: Mvemba a Nzinga foi batizado em 1491, antes da disputa de 1506; alerta).
- P78151718 (Unespar 2025 q38, D)
