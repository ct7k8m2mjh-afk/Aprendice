# Super revisão — Inglês (coordenação)

Protocolo: `PROTOCOLO.md`. Agentes: `instrucoes-agentes.md`. Ferramenta: `ferramentas/resolucoes/sr3.py`
(`subs ing`, `lote ing <sub> <k>`, `aplica <correcoes.json>`). Achados: `ing-achados.jsonl` (uma linha por achado).

Total no site: 2.506 questões de Inglês com resolução, em 32 conteúdos (I01.1 … I04.6), na ordem de `sr3.py subs ing`;
dentro do conteúdo: ENEM, provas-alvo, demais; nível básico → avançado.

**Como esta sessão trabalhou (23/11/2026).** Nesta sessão a ferramenta Agent não estava disponível, então os papéis de
professor, aluno, crítico de tela e professor novo foram feitos pela própria sessão, em passadas separadas (o aluno
responde cada questão antes de abrir a correção; a conferência das mudanças é uma passada à parte, contra o print).
Isso não cumpre a regra "agente separado" do PROTOCOLO: as correções gravadas aqui devem passar por um professor
novo (agente separado) na próxima sessão de Inglês. Além dos lotes, a sessão rodou varreduras automáticas nas 2.506
resoluções (formato da resposta, letras de `erradas`, palavras proibidas, emoji, tipo dos passos, citação entre aspas
contra o texto da prova, questão sem o texto-base) — resultados abaixo.

Site local para conferir: o build de `app/public/conteudo/ing` foi baixado do site no ar (é igual ao build local) e
as resoluções corrigidas foram reconstruídas das fontes com a mesma regra do `converte.py` (`provas_fonte`); as
demais 2.499 resoluções reconstruídas saíram idênticas ao site, o que confirma a regra.

INGLÊS COMPLETO em 24/12/2026: as 2.594 questões com resolução, dos 32 conteúdos, passaram pela super revisão (conferido por programa: nenhuma fora). O que falta não é revisão: 14 gabaritos discutíveis, com a letra oficial mantida e a dúvida explicada (seção "Gabaritos para a coordenação"), e classificações a rever. Questão nova de Inglês: siga `papeis-ing.md` e a seção "Molde pedido por conteúdo" de `instrucoes-ing-sr8.md`.
Histórico do que foi feito, do mais novo ao mais antigo: I01.2 completo em 24/12/2026 (86 questões, 6 lotes; I01.1, 140 questões, 10 lotes, completo em 24/12/2026), refeitos no molde de dezembro (os arquivos de trabalho não vão para o git; para refazer um lote, rode o sr3_fraco.py) (completos em 24/12/2026: I04.1, 8 questões, I04.2, 8, I04.4, 4, I04.5, 6, I04.3, 15, I04.6, 14, I01.7, 26, I03.6, 11, I03.7, 26, I03.9, 11, I01.5, 20, I02.2, 5, I03.10, 6, I01.10, 1, e I01.11, 4; I02.3, 22 questões, I02.5, 12, e I03.5, 17, completos em 24/12/2026: phrasal verbs, prefixos e sufixos e voz passiva; I03.4 completo em 24/12/2026: 2 lotes, 27 questões, o que se compara com o quê e a marca visível; I01.9 completo em 24/12/2026: 3 lotes, 38 questões, poemas e canções, versos traduzidos, sentido literal × figurado e a pista no poema; I01.6 completo em 24/12/2026: 4 lotes, 51 questões, de quem é a opinião, palavras que mostram a atitude e nome do tom traduzido; I03.3 completo em 24/12/2026: 3 lotes, 40 questões, sentido do modal naquela frase, com a pista e o teste da troca; I02.4 completo em 22/12/2026: 4 lotes, 60 questões, ao pé da letra × sentido real, com a pista do texto; I03.8 completo em 22/12/2026: 5 lotes, 71 questões, classe da palavra mostrada pela frase e termos de gramática traduzidos; Pa25a07d8 fica fora, anulada pela banca; I03.1 completo em 22/12/2026: 7 lotes, 104 questões, termo retomado, pista e teste da troca em português; I01.8 completo em 22/12/2026: 10 lotes, 138 questões, cena descrita, falas traduzidas e humor explicado; I03.2 completo em 21/12/2026: 13 lotes, 192 questões, conectivo e alternativas traduzidos, todas as provas do aluno leigo aprovadas; I02.1 completo em 21/12/2026: 18 lotes, 264 questões, resoluções refeitas do molde de 3 passos — comando e frase traduzidos, sem letra antes do último passo, cada alternativa traduzida; I01.4 completo em 21/12/2026: 12 lotes, 184 questões; prova do aluno leigo sem acesso a arquivos com respostas — refeita limpa nos lotes 6 a 8; I01.3 completo em 20/12/2026: 60 lotes no fluxo novo, sessão SR-8 — lote fraco primeiro, com `ferramentas/resolucoes/sr3_fraco.py`; professor, aluno leigo (sonnet), corretor e professor novo em agentes separados; aluno leigo novo até 3 tentativas nas que falharam; questões revistas em `ing-revisadas.json`); depois I03.4… (lista na seção "O lote fraco"); em I01.1 e I01.2, revisar a fundo as questões que não são do lote fraco

Conferência independente das 69 correções: 69 conferidas por um professor de Inglês em agente separado (23/11/2026), cada questão resolvida antes de ler a resolução, citações conferidas contra o texto e o print; 66 aprovadas sem mudança e 3 com ajuste pontual (P52c1bebc: “legalidade” → “legitimidade”; Pfafb4765: C e D falham em Maathai, e não “valem só para Pureza”, já que o texto de Phoebe também é de mãe defendendo a filha; P4f17b57a: nem todos os quadros do infográfico são de carreira). Nenhuma correção piorou a resolução anterior. Registro em `ing-achados.jsonl` (papel "professor-conferencia").

## Andamento por conteúdo
| Conteúdo | Questões | Lotes feitos | Corrigidas | Achados (erro/clareza) | Crítico de tela |
|---|---|---|---|---|---|
| ENEM (todos os conteúdos) | 30 | 2 (as 30 do ENEM) | 3 | 0/15 | P6f46b634, P261ed021: sem rolagem lateral, sem erro no console |
| I01.1 | 132 | 4 lotes completos (q 1–60) + as 33 resoluções do lote fraco nas q 61–132 | 56 (+2 da mesma prova em I01.5 e I02.1) | 0/82 | P0fea2fcf, Pf3356411, Pf0fcfc0b, Pdfb39a5b, P2364d7a9, Pca03e7e4, P6a5f762c, P1333ff78, P7d723474: sem rolagem lateral, sem erro no console; achado de texto-base (abaixo) |
| I01.2 | 78 | as 20 resoluções do lote fraco (6 do ENEM já feitas no lote ENEM) | 15 | 0/28 | Pceb4d43b, P8d782e90: sem rolagem lateral, sem erro no console |
| I01.3 (parte 1) | 30 do lote fraco (`ing-lotes/I01.3-a.*`) | professor + aluno (agentes separados) + conferência por professor novo | 29 (1 sem mudança: Pa123bbc9) | 89 achados de professor e aluno; conferência: 27 aprovadas, 2 ajustadas (P0158ca31: tirado “não há solução médica contra ela”, fato que o texto não diz; P8d52eaa9: C não “inverte o texto”, toma a frase sobre reverter a queda como causa) | P8d52eaa9, P3446a0be, Pf3232f15 em 390 e 1280 px, claro e escuro: sem rolagem lateral, sem erro no console |
| I01.3 (parte 2) | 30 do lote fraco (`ing-lotes/I01.3-b.*`) | professor + aluno (agentes separados) + conferência por professor novo | 30 | achados de professor e aluno em `ing-achados.jsonl`; conferência: 24 aprovadas, 6 ajustadas (P48e20b1d e P9d12468c: tirado “(veja o alerta)”, que remete a campo que a correção não mostra; P9d12468c: “menos que amigo” → “menos próxima que uma amizade”; Pd2c1ccca: “O autor diz” → “O texto diz”; Pafcb4ebe: o que é phrasal verb e falso cognato passou para o passo, já que `antes.simbolos` não aparece na correção; P6de0b21b e P41165513: tradução de trecho citado) | P9d12468c, Pafcb4ebe, P48e20b1d em 390 e 1280 px, claro e escuro: nada cortado, sem rolagem lateral, sem erro no console |
| I01.3 (parte 3) | 30 do lote fraco (`ing-lotes/I01.3-c.*`) | professor + aluno (agentes separados) + conferência por professor novo — feita | 30 (115 campos; lista em `I01.3-c.mudou.ids`) | achados em `ing-achados.jsonl`; P0d4050fc: “(ver o alerta)” levado para o passo; Pc9a1b06d e P9abff0e2: “break room”, “fuzzy” e “neighborhood planning unit” traduzidos no passo; conferência: 28 aprovadas, 2 ajustadas (P0d4050fc: “Should be team players” traduzido como “jogar em equipe” no passo 0 → “trabalhar em equipe”; a explicação de por que a C prevalece sobre a D foi aprovada; P030dd20f: “mais de 800 mil mortes no mundo” → o infográfico não diz de onde é o total) | P0d4050fc, P030dd20f, Pc9a1b06d em 390 e 1280 px, claro e escuro: nada cortado, sem rolagem lateral, sem erro no console |

## O lote fraco (achado principal de Inglês)
Nos 4 lotes completos de I01.1 e nos 30 do ENEM, as resoluções com problema foram quase todas de um mesmo lote da
fábrica: passo "Teste as alternativas" com porque genérico ("X é a única que confere com o trecho; A toma um detalhe
pelo todo; B traz o que o texto não diz…"), passo final "Ligue a ideia à letra X" com trecho em inglês sem aspas e sem
tradução, e respostas sem o porquê. As demais estavam certas e claras. Por isso, a partir do lote 5 de I01.1 a sessão
corrigiu as 33 resoluções desse lote nas q 61–132 (achadas por varredura) e deixou as outras para revisão a fundo.
Em todo o Inglês, 1.167 resoluções têm o passo final "Ligue … à letra" e 301 têm o porque genérico; lista em
`ing-achados.jsonl` conforme cada conteúdo for feito. O que se corrigiu em cada uma: o porque do passo de comparação
diz por que cada alternativa errada atrai e onde o texto a desmente; o passo final traz o trecho entre aspas (com
tradução quando falta); citações conferidas literalmente contra o texto da prova.
Como achar o lote fraco (varredura): algum passo com porque que contém "é a única que confere", ou com `faz` que
começa por "Ligue a ideia à letra" / "Ligue o tema à letra" / "Ligue à letra". Por conteúdo: I01.3 410, I02.1 145,
I01.4 99, I03.2 88, I01.8 63, I03.1 51, I01.1 48 (feitas), I03.8 42, I02.4 28, I03.3 23, I01.2 20, I01.6 20, I01.9 20,
I03.4 14, I02.3 12, I02.5 10, I03.5 10, I04.3 9, I04.6 8, I01.7 7, I03.6 7, I03.7 7, I03.9 6, I04.1 6, I04.2 5, outros ≤3.

## Achados que valem para o site todo (tela e conteúdo da questão)

### Resolvido em 30/12/2026: questão sem o texto, transcrição sem o texto-base e letra cortada
A lista antiga (cerca de 80 questões) foi refeita por programa e a olho. Quase todas já tinham sido completadas pela
sessão dos textos de apoio (22/12 em diante). Nesta sessão: UNIRG 2024/1 q12 (P5849ee3c) ganhou as duas imagens, que
estavam coladas no fim da q11; UEMA 2024 q20 (Pfafb4765) ganhou os outros dois textos da prova, que o comando manda
comparar. As resoluções que avisavam da falta (P5849ee3c, Pfafb4765, Pbd105de7, com o cartum, e Pcf4bf745) foram
refeitas com o que agora aparece: 16 correções, professor novo às cegas (4 de 4) e aluno leigo (4 de 4). Varredura final:
nenhuma questão de Inglês no ar aparece sem o texto ou a imagem de que depende. A lista antiga está no histórico do git.

## Varreduras automáticas (2.506 resoluções)
- Resposta fora do padrão "Alternativa X — …": 5 (todas de São Camilo 2024 2º sem.) — corrigidas.
- Passo com `tipo` inválido ("interpretar"): 2 — corrigidos. Passo `concluir` com `conta` vazia: 3 — corrigidos.
- `erradas` com letras faltando ou sobrando: 0. Resposta com letra diferente do gabarito: 0. Emoji: 0. Site didático: 0.
- Palavras proibidas nas `erradas`: 2 falsos positivos ("(talvez)" traduzindo "Perhaps"; "chutes" = pontapés).
- Citação entre aspas que não bate com o texto da questão: 268 trechos em 188 questões com palavra diferente; a
  maioria é camada de texto ruim (ligaduras, imagem, colunas). Lista em revisão nos lotes (os casos reais entram como
  achado do lote).
- Passo de comparação com "porque" genérico ("D é a única que confere com o trecho; A toma um detalhe pelo todo…"):
  301 questões (URCA 72, Santa Casa 44, UNIRG 32, Unifesp 27, Einstein 23, UEG 22…). Não dizem por que a alternativa
  errada atrai; corrigir nos lotes de cada conteúdo.

## Gabaritos para a coordenação (anular / errata)
- (nenhum para anular até aqui)
- P456c8bf7 (UFU, I01.3, lote 39): para decisão (possível anulação). Pelo texto, as afirmativas corretas são I, III e V, e nenhuma alternativa traz as três; a oficial A é a única sem afirmativa falsa. Conferido por corretor e professor novo, em agentes separados. Letra mantida; a resolução explica isso nos passos.
- Pf2aab3c7 (UFU q48, I01.3, lote 46): para decisão (possível anulação), mesmo caso de P456c8bf7. Pelo texto, I, IV e V são verdadeiras e nenhuma alternativa traz as três; a oficial D é a única sem afirmativa falsa. Conferido por professor, corretor e professor novo, em agentes separados. Letra mantida; a resolução explica nos passos.
- Pd7f07c77 (I01.3, lote 55): para decisão. O item I, ao pé da letra, é verdadeiro (o texto relata que "são consideradas"); a oficial se sustenta só por uma leitura estrita. Professor e professor novo, em agentes separados, acharam discutível. Letra mantida; explicação honesta nos passos. Alertas no mesmo lote: P41d399e2, Pbe358b37 (comando circular), Pcf34efce ("evolve" não está no texto).
- Alertas (oficial mantida, explicação honesta nos passos), lotes 40–60 de I01.3: P15c1575a, P5b4aa3dd, P88857c14, P31283777, Pce1af0bb, P19bf6730, P3d65af12, Pcb02af21, P41d399e2, Pbe358b37, Pcf34efce, P5d80bcdc, P16ab9422, P31e3bccc (a afirmação I fica muito perto do texto), P5f821d55, P0a827980.
- Alertas de I01.4 (oficial mantida, explicação honesta nos passos; arquivos `trabalho/ing-I01.4-<k>.gabarito.json`): P7012e51c, Pd57415d3, P97037dac (sustentada), P4b037f14, Pf4f536a5, P8bb130c9, Pa6f4c42d (discutível, por eliminação), Pe4b5d2f3, Pc707a5a9 (C discutível: o desmatamento da A também seguiria), P588e5f9c (C só por eliminação), Pe28d98bb (UFU 2024 q47, "bare minimums"), P533b5a89 (o professor marcou B; oficial C), P2d86f349 ("most" com 42%), P1e7f40a5 (PUCRS 2025 q3, oficial B com errata; a 3ª afirmação contradiz o texto: possível nova errata).
- Alertas de I02.1 (oficial mantida, explicação honesta nos passos): P197651ae (gasps × comoção), P6ef47deb (item I, rather × somewhat). Sustentadas após nota: Pd38f8d52, Pa7ef1efa, P72b01b02, P7730fb0a, P150c4149, Pfd40f3ca, P86220cc7, P0ffd4da8, Pbd720a42, P11f29f28, P0d3347d3, P04ee2677; Pa94844fa (gabarito do Aprendice A, confere com o preliminar).
- Classificação para a coordenação (I02.1, questões que não são de sentido da palavra): P1da72fc7 (enigma), Pc0bb8199 (siglas), P6eb41131 (informação explícita), P6a414680 (plural irregular), P0d99ceec (mista), Pbeea679b, Pc26a1a28, P0d4db2fa (tradução de frase), P33f6c703, P0ffd4da8, P38039470, Pa94844fa (lacunas), P7730fb0a (mista), P9abe3f9e (forma), P53dfd136, P66c7dfca (referência), P04ee2677 (sigla e inferência).
- Texto-base fora do print (I02.1): P76d62aa0 (UDESC 2020 q33: Text 3 só no print da q32), P0495ba7f, P7f2ab61d, P0d3347d3 (texto da q10), Pd8495172 (Thoreau só no print), Pc2bd1196 e Pf2dcb53a (texto de outra questão colado); detalhes em trabalho/ing-I02.1-<k>.dados.json.
- Alertas de I03.2 (oficial mantida, explicação honesta nos passos): P4381a971 (But + another; professor novo marcou D às cegas, oficial A), P06df49e1 (UFSM, afirmativa I imprecisa, oficial D), P74df0c1b (Santa Casa 2022 q16, given; o professor marcou D, o professor novo confirmou E às cegas), P91941880 (Due to também é gramatical, oficial B), P4ea82adc (despite tem o sentido de even though, mas não a construção, oficial E), P5b37fd67 (nota, oficial A), P97fbb5dd (UEL 2025 q4, a 1ª afirmativa só é verdadeira em sentido amplo, oficial C).
- Notas de I03.2 para a coordenação (nada foi mudado nos dados):
  - Classificação: P8809cd14 e Pc4084f4b parecem de I03.10; P44ac2344, de I01.4; Ped2eef46, P58886358, P1887aa43 e Pfe700ea9 misturam conteúdos; P5ee0e8ba e Pf6dd59c0 são de encaixe de frase ou parágrafo; Pd7928380 e P76210740 pedem a função do trecho (podem ficar).
  - Repetida: P4febe0d0 e Pa1fbd112 são a mesma questão (Unitins 2025 q49), com A e C trocadas e níveis 2 e 3.
  - Texto-base que não aparece na tela: P91941880 (só no print da q15; o aluno não consegue responder), Pd50acc6f (só em uema-paes-2021/q/055.webp), P9f252a34 (as alternativas bastam).
  - Print e transcrição: Pe42bb613 mostra o Texto 4, de outra questão; Pbae9ddb5 tem parágrafos quebrados; em Pd7ad2d69 a prova diz “line 7”, mas a expressão está na linha 8.
- Alertas de I01.8 (oficial mantida, explicação honesta na resolução): P80a2370d (Unicamp 2026 q3, oficial C; o professor e o aluno leigo marcaram D, o professor novo marcou C às cegas), Pc3122786 (oficial E; professor e professor novo marcaram C às cegas; para decisão), P06beb67a (oficial B, D com alguma base), Pd9e72516 (oficial A, D atrai), Pf6bc7804 (oficial A, D em parte), P78c261b3 (oficial B, alternativas mal redigidas), Pbd105de7 (oficial B, sem o cartum para conferir), Pe07312da, Pc96efc05 e P8ebd57a8 (só nota).
- Notas de I01.8 para a coordenação (nada foi mudado nos dados):
  - Prints a recortar de novo: P9f17ba3c (quadrinho partido, a parte de baixo está no print da q26 da Fatec 2026-1), P9bb29ddc (quadrinhos cortados ao meio), Pe78023f4 (faixa repetida), P24e9d602, Pc96efc05, P2334a72c e P869e5280 (sobras e área vazia).
  - Transcrição errada: P2b441fa2 (alternativas da questão 18 de Espanhol; na tela aparece o print, que está certo), P98ed500d (alternativas dentro do enunciado), P2a013b0a (piada colada na alternativa D), Pcf8cedcd (falta “A.”), Pe25d8909, P7c5cca33 e P21acaad0 (numeração solta); sobra colada na alternativa E em Pa52eec51, Pa5daff3e, Pc41c8dca, Pdbf49da8, P21f6c50f, P930866b9, P346ebb92 e P84a3fbc8.
  - Classificação: P08a632ac é cartaz de frase (escrita × pronúncia); P437d9e9f é meme, mas cobra vírgula; P98ed500d e P2a013b0a são piadas só de texto.
- P5ca769f5 (FCM-MG 2025 q21, I03.1, lote 2): para decisão. Professor e professor novo, este às cegas, marcaram C (They); a oficial é D (These). A D se sustenta com ressalva (these retoma os recursos na frase seguinte); fica a oficial, com a explicação honesta nos passos e em erradas.C.
- Alertas de I03.1 (oficial mantida, explicação honesta na resolução): Pddedee08 (Einstein 2026 q13, oficial C; scenery também é paisagem), Pb1676fdd (oficial D), P8ad23e86 (oficial B), Pe90809b9 (oficial A, por dedução), P2e50720b (oficial D), Pca8b7cac (UDESC, oficial A; it da linha 9 também aceita weather) e Pc381cc57 (oficial A; which também poderia retomar “the finding”, que não está nas alternativas).
- Notas de I03.1 para a coordenação:
  - Corrigido na fonte: Pfdb33c96 (Unitins 2025-1), transcrição com versos colados na mesma linha; só as quebras de linha mudaram, iguais às do print. ERRO DE TELA que sobra (código, não mexido): `blocosDoParagrafo` (`app/src/logica/transcricao.ts`) abre um espaço de estrofe antes de verso que só começa com uma palavra em negrito (“**Some** are a melody…”); deveria separar só quando o negrito ocupa a linha inteira ou atravessa linhas.
  - Print a recortar: Pec44bc4c (Unitins 2022-2 q47, traz a sobra da questão 48); P2e50720b (manchete e fonte cortadas ao meio); P44fa926a (título cortado); Pa821fcd9 (o gráfico citado no comando não aparece; não afeta a questão).
  - Texto extraído com ruído, sem efeito para o aluno (na tela aparece o print): P51420f25, Pca8b7cac, P4eedc9f0, Pa361b16b, P790505df, Pe90809b9, Pdbbf7a5f, P2af74ac6, P5ad64efb, P4332a755 e as da UERJ.
  - Classificação: Pfdb33c96 fica mais perto de I02.1; P4eedc9f0, de I03.8; Pe90809b9, de I01.4; Pc66854f2, de I01.8; P3ed7964a mistura I03.1 e I03.2.
- P288bc128 (Unicentro, I03.8, lote 2): para decisão. O gabarito definitivo é A (aposto especificativo), mas o trecho entre vírgulas não é aposto especificativo nas gramáticas; o professor novo marcou E às cegas, com certeza baixa. Nenhuma alternativa descreve bem o trecho; fica a oficial, com a explicação honesta nos passos.
- Alertas de I03.8 (oficial mantida, explicação honesta na resolução): P0f311948 (Unimontes, oficial C; o professor marcou B às cegas, o professor novo confirmou C), Pb35bd16d (oficial A; a banca chama de preposição o “as”, que ali é conjunção), P909dc42a (oficial B, só pela regra escolar de somebody), P6e84e909 (oficial D; a C é discutível pela forma reduzida), Pdca57eca (oficial A; “phrasal verb” em sentido amplo), P3106b5cb (oficial B; tag com they, aceitável). P4539c465 (Unitins 2025): a prova escreve “couches” por “coaches” em todas as opções; o aluno é avisado na resolução.
- Notas de I03.8 para a coordenação (nada foi mudado nos dados):
  - Print a recortar: P1bb5f2d0 (a linha da alternativa E aparece pela metade).
  - Texto extraído com ruído, sem efeito para o aluno (na tela aparece o print): Pd2230722, P18e42b20, P4975d109, Pda61dd50, P10616d72, P1f507ed7, P0f311948, P8ba0d7a7, P1cfbc2b0.
  - Classificação: P82ae59ef, P592acfff e P6e0e23ed ficam mais perto de I02.1; P288bc128, de I03.7; P3106b5cb (question tag), P38f4f812, Pf836e80d e P187321af (função na frase) não têm conteúdo próprio na taxonomia.
- P36144168 (Unicamp 2025 q16, I02.4, lote 3): para decisão. Professor e professor novo, os dois às cegas, marcaram C; a oficial é D. Relendo, os dois acham que a D se sustenta: a segunda fala não especifica melhor o diagnóstico, que é o que a C diz. Fica a oficial, com a explicação honesta em erradas.C.
- Alertas de I02.4 (oficial mantida, explicação honesta nos passos): P560c76dd (oficial E, tradução aproximada de play games), Pd2b81711 (oficial B, paráfrases livres dos provérbios), Pdc9a8907 (gabarito do Aprendice D; make a drawing também existe).
- Transcrições de Inglês corrigidas em 22/12/2026 (51 questões; só quebras de linha, blocos e alinhamento, iguais aos do print; um programa conferiu que nenhuma letra mudou): 39 da UECE (2020-2, 2021-1, 2022-1, 2024-1 e 2025-1), em que a primeira linha de cada parágrafo ficava centralizada e solta; Santa Casa 2021 q11 a q14, PUC-Campinas 2025 q21 e UFPR 2023 q88 (fonte colada no comando); poemas e canções com os versos soltos (ENEM 2022 q5, ENEM 2025 q3, Unicamp 2021 q19, Unitins 2023-1 q46, Famema 2025 q34 e q35).
- PARA A COORDENAÇÃO, outras matérias (não mexido, Inglês é o escopo desta sessão): o mesmo defeito das transcrições da UECE, primeira linha do parágrafo em bloco `c` seguida do resto em bloco `e` que começa por minúscula, aparece em Biologia, Filosofia e Sociologia, Geografia, História, Português e Química, quase tudo em provas da UECE (2020-2, 2020-2-f2, 2021-1, 2021-1-f2, 2022-1, 2022-1-f2, 2022-2-f2, 2023-2, 2025-2). Como achar: bloco sem quebra de linha que termina em minúscula ou vírgula, seguido de bloco com outro alinhamento que começa por minúscula. Verso e título são exceção: conferir no print.
- P2f93adf8 (UFRR 2022 q69, I01.9, lote 1): para decisão. Professor e professor novo, os dois às cegas, marcaram C (“Let your soul gravitate to the love”, o apelo que aponta a saída), os dois com certeza média; a oficial é D (“And to discriminate only generates hate”), publicada após os recursos. A pergunta é subjetiva. A letra fica, com a dúvida explicada nos passos e em erradas.C.
- P41a6e759 (Unitins 2024/1 q50, I03.5, lote 1): para decisão, a mais grave. O comando pede a frase na voz passiva, e nenhuma das cinco está: a oficial E (“had slipped by him”) é past perfect ativo. Os dois professores chegaram à E só por eliminação, com certeza baixa. O aluno leigo acerta a letra, mas só pela aparência de passiva (não há como passar: o defeito é da questão). Candidata a “Questão anulada pelo Aprendice”. A letra fica, e os passos e a resposta dizem a verdade.
- Pda679b63 (UNIRG 2023/2 q17, I04.3, lote 1): para decisão. O comando pede o que não pode substituir a palavra em negrito, e três das opções (A, B e C) falham com “in 2014”; a B e a D trazem ainda “seifed”, erro da própria prova por seized. A oficial C só vale por exclusão (os dois professores marcaram C com certeza baixa). A letra fica, com a ressalva nos passos, em erradas e na armadilha.
- P1947021f (Unicentro, I03.6, lote 1): para decisão. O fragmento traz “says”, no presente, e por isso a A também é inglês correto; a oficial é C (modelo escolar, said + recuo do tempo). O professor e o professor novo, os dois às cegas, marcaram A. Sem errata encontrada; o edital da Unicentro não abriu nesta sessão (rede).
- Alertas (oficial mantida, ressalva nos passos): P43ed4176 (I04.6; C e D também mudam um pouco o sentido), P33b01e9f (I03.7; comando ambíguo, vale a lista completa), Pc1484479 (I03.7; a oração também é objeto direto), Paf01def4 (I03.9), P8ddee84a (I01.5; ensaio de 2006 do New York Times).
- Classificação a rever (só registro): Pee16f854, Pc1484479, Pda3a4964, P712740eb e Pedc01402 (I03.7 → I03.10), Pc39ec28d (I03.6 → I03.10), P2d909429 (I04.6 → I03.5).
- Alertas de I04.1, I04.2 e I04.5 (oficial mantida, ressalva nos passos): Pafddd51d (I04.1; a C é defensável), Pdcf9f74a, P83cef341 (I04.1) e Pcb765c92 (I04.5; by + will ocorre no uso real).
- Texto extraído (só no “Ver em texto”): “Al” no lugar de “AI” (inteligência artificial) corrigido na ITA 2026 (P0ef8387b, P51420f25 e P7e397869) e na CMMG 2025/1 (12 questões); sobram um “T” no fim de Pacb8351c e um “13” em P42de7b77.
- P01b3312c (UNIRG 2021 Medicina 2021/1 – Paraíso do Tocantins q15, I01.1, lote 8): para decisão. Professor e professor novo, os dois às cegas, marcaram C (certeza baixa e média): há superstição dos moradores e o médico passa a ouvir o barulho. A oficial D se sustenta melhor, porque o texto nunca confirma o monstro. A letra fica, com a ressalva no último passo, em erradas.C e na armadilha.
- P0d18e438 (UERJ 2020 1º EQ q23, I01.1; 30/12, era a última sem resolução): print refeito do caderno oficial, com os dois textos que a questão compara. Dois professores às cegas marcaram B, a oficial, com certeza média: a D (exploração do espaço) é citada de passagem no texto em inglês; a ressalva está em `erradas.D` e no alerta. Resolução nova conferida, acertada pelo aluno leigo e relida por professor novo.
- Alertas de I01.1 (oficial mantida, ressalva nos passos ou em erradas): P0fea2fcf (a C também é verdadeira no texto), P34dcda22, Pfd4f1ecc, Pfc304523, Pfafb4765 e Pee30b7f4. Classificação: P2086b661 é de sinônimo (I02.1), Pb6fedfe9 é de detalhe (I01.3).
- Corrigido na fonte: comando de P920b94db (Unitins 2021/1 q47), que saía sem o “A” inicial e grudado na linha da fonte.
- Pceb4d43b (Unifesp 2023 q22, I01.2, lote 1): para decisão. Professor e professor novo, os dois às cegas, marcaram D (crítica à cultura centrada no ser humano), os dois com certeza média; a oficial é E, que se sustenta melhor pelo fecho do texto (“Rather, we need”). A letra fica, com a ressalva no passo 3 e em erradas.D.
- Alertas de I01.2 (oficial mantida, ressalva nos passos ou em erradas): Pe9f08669 (Famerp 2021; a E concorre), P2310708b, P90efa466 e P25cedbd1. Classificação a rever: Pedeff97b, P96a70b3e e Pd18fab48 são de gênero do texto (I01.10); P9ed0416f pergunta a função de um trecho.
- Texto extraído com ruído na UERR 2026 (código “UERR225…” em 63 questões, de várias matérias), só no “Ver em texto”.
- **Anuladas pelo Aprendice em 30/12/2026 (dono, nesta conversa: “Pode”):** P41a6e759 e P1947021f, em `app/conteudo-fonte/anuladas-aprendice.json`. As outras 14 ficam com a letra oficial e a dúvida explicada.
- Lista das 16 que foram para decisão: P7eadb039, P1e7f40a5, P456c8bf7, Pf2aab3c7, Pd7f07c77, Pc3122786, P5ca769f5, P288bc128, P36144168, P17e9e576, P2f93adf8, P41a6e759, Pda679b63, P1947021f, P01b3312c e Pceb4d43b. As mais fortes para anular: P41a6e759 (nenhuma frase está na passiva) e P1947021f (duas respostas certas).
- Alertas de I04.3: P05b85377 (UFPR 2024 q86; a A também é gramatical, a D é melhor). Classificação: Pd1b0b588 (concordância), Pdae20ea8 (opinião, I01.6) e Pd3e59c20 (mista).
- Notas de I01.7 para a coordenação: print com margem esquerda e rodapé cortados, mas legível, em P33e2163b; número ilegível no print de P42d95e13; classificação de P1fd6a1af e P6ae56311 a rever.
- Alertas de I03.5 (oficial mantida, ressalva nos passos): P2b8c1a63 (UNIRG 2023/2 q18; a A tem defeitos, mas é a melhor).
- Notas de I03.5 para a coordenação: print a recortar, P026a64cc (tira da questão seguinte no fim).
- Alertas de I02.5 (oficial mantida, ressalva nos passos): Pfc253277 (questão 50, o “s” de 1980s; B, “plural”, também é defensável: professor com certeza média e professor novo marcou B), P97f94806 (silent/silence). Classificação: P5a428c5c é, na base, de conectivos (I03.2).
- Alertas de I02.3 (oficial mantida, ressalva em erradas ou nos passos): P9bee525d (a D é discutível), P92c61f0d (loom é aproximado). P41bb4d11 (UFRR): gabarito do Aprendice igual ao preliminar; falta conferir o oficial pós-recursos (Edital 93/25).
- Alertas de I03.4 (oficial mantida, ressalva nos passos): P231febc1 (“badder” é defensável pela forma; o padrão é worse), Pa79c5b3c (“I like when…” é comum na fala; o comando pede a norma padrão), P990b127c (even no fim da frase é informal).
- Notas de I03.4 para a coordenação: classificação, P73bda996 (do de ênfase; mais perto de I03.8) e Pa79c5b3c (does de ênfase).
- Alertas de I01.9 (oficial mantida, ressalva nos passos): P80ff361e (“aproveitada”, na III, é leitura da banca), Pdc7665fc (“falsa segurança” é inferência).
- Notas de I01.9 para a coordenação: classificação, P7462f850 é de variação linguística (I01.11); texto extraído com ruído, só no “Ver em texto”: P778ddf91, Pf5aca9f5 (faltam os negritos), P2f77cee9 (sem os versos), Pd3f7be84 (traz a questão 17 junto) e P44bed809 (ilegível).
- Alertas de I01.6 (oficial mantida, ressalva honesta nos passos ou em erradas; nenhuma para decisão): P4b33eec5 (D tem apoio parcial), P3226f653, P4e0f76ee, Pca39dc9c, Pac2f0566, Pdd8c23ac, Pe7e5be36 (C tem apoio parcial), P3d7961f7 (sarcasmo leve), Pd48c6d4d. Pb031abf8 (UEMG 2022 q12): só há gabarito preliminar; os dois professores, às cegas, chegaram à mesma letra C.
- Notas de I01.6 para a coordenação: classificação, Pdca9a733 é tirinha (I01.8), P34b33557 pergunta a finalidade de perguntas retóricas (I01.2) e Pc72583da a função de um parágrafo (I03.2); print, Pe413846f com a linha da fonte cortada na emenda. Corrigido na fonte: “eager-toplease” → “eager-to-please”, como no print (Fuvest 2020, texto de P9b1d4271, P01d62837 e P72c35f2f).
- Notas de I02.4 para a coordenação: print a recortar, P006f7f3e (UFU 2026 q20, sobra “MATEMÁTICA E SUAS TECNOLOGIAS”); classificação, Pdc9a8907 e P600d1f6a (make × do) ficam mais perto de I02.1, P2930566f e P8d24905b no limite com I02.1, P1a9fec11 com I02.3 e P36144168 com I01.11.
- P17e9e576 (Unifesp 2021 q23, I03.3, lote 1): para decisão. Professor e professor novo, os dois às cegas, marcaram C (certeza); a oficial é D (possibilidade). O termo sublinhado é will, que sozinho costuma indicar previsão firme; a D se sustenta pela frase inteira (the more… the more, be inclined to, hopefully). Há resolução publicada em dudow.com.br/q/UNIFESP/2021/23 e no PDF do Curso Objetivo, mas os dois sites não abrem daqui. Fica a oficial, com a explicação honesta nos passos e em erradas.C.
- Alertas de I03.3 (oficial mantida, explicação honesta nos passos): Pfe6068b4 (oficial C; might é possibilidade, e a alternativa diz probability), Pcfc58c80 (oficial C; ought to é um pouco mais brando que must), P0b4c7bbf (oficial E; have to é mais forte que should), P35293ebd (oficial C; By 2025 é “até 2025”), Pbcb11abe (oficial A; let’s, na B, também é imperativo).
- Notas de I03.3 para a coordenação (nada foi mudado nos dados): classificação, Pbcb11abe é de imperativo, não de modais, e P68ed03c8 é caso de limite; texto extraído com ruído, só no “Ver em texto”: Pbdf2f461 (sem o sinal de grau), P062e7af3 (OCR ruim), Pcfc58c80 (alternativas fora de ordem), P704218f2 (falas da tirinha fora de ordem), P0b4c7bbf (sem as falas), P791da454, P9a56c8d0, P128db9b1, P38a58fb3 e P76c3af7b (sem o negrito que o comando pede), Pd78b4a71, P3fd670e3, P1290b1e5 e Pfe927365.
- P7eadb039 (Famema 2024 q33, I03.2, lote 2): para decisão. Professor e professor novo, este às cegas, marcaram A (“as” = já que, causa), os dois com certeza média; a oficial é B. Os dois acham que a B se sustenta com ressalva; fica a oficial, com a explicação honesta nos passos.
- NÃO é erro no site (conferido no código em 21/12/2026, vale para os `.dados.json` e achados de I01.3 a I03.2): `~~texto~~` na transcrição é a marcação de ITÁLICO e aparece em itálico (`QuestaoCartao.tsx`, "Texto com a marcação da transcrição"); e a questão que pede o termo sublinhado sem a marcação abre direto na imagem da prova, onde o sublinhado aparece (`perdeDestaque`, mesmo arquivo).
- RESOLVIDO em 22/12/2026 (autorizado pelo dono; `underlined` incluído, com teste; conferido na tela em 1280 e 1440, claro e escuro, em P74df0c1b, P88cbb1a4 e P1e748b8e): `perdeDestaque` (`app/src/logica/transcricao.ts:48`) só reconhece “sublinhad|grifad”. Questão com o comando em inglês (“the underlined word”) sem a marcação abre em texto, sem nada sublinhado; o aluno só vê o destaque se abrir a imagem da prova. Falta incluir `underlined` na expressão. 29 questões: Pb009df6d, Pa524f9a9, P318eb1e3, P0c9f95e2, Pb21d39f3, P3017e542, Paea78348, P8f80e8c4, P8002c25b, P1846c8d4, P44fa926a, P6ea9285f, P74df0c1b, P27953ad3, Pb075ff38, P668bff36, P1e748b8e, P5010a326, Pd6bbd36d, Pdca57eca, Pe8398683, P41e376fc, P29ee417f, Pe6a46907, P42afb5ef, P88cbb1a4, Pf6e0dca2, Paec19bb5, P311967e8. 
- P1e7f40a5 (PUCRS 2025 q3, I01.4, lote 12): para decisão. Professor e professor novo, cada um por conta própria, chegam a A (V – F – F): a 3ª afirmação, "Critics have recognized the wide range", contradiz "the overly narrow understanding" do texto. A oficial (B, já com errata) fica, com a explicação honesta nos passos.
- P8f321726 (Mackenzie, I01.3, lote 39): E se sustenta, mas a C também não tem apoio literal. Alerta.
- Pdbf84a9b (UNIRG 2023/2 q13, I01.3): o “rare” da D não está no texto (só a forma da vasculite de Kutcher é super-rara); D é a única que o texto não desmente. 3 tentativas do aluno leigo sem passar. Mantida; para decisão.
- Alertas (oficial defensável, explicado na resolução): P0d27a44a (URCA 2025.2 q54), P93946146, Pd1089ddd (palavra impressa “regente”), P72be7ca0 (“one of the most frequent” × “as mais comuns”).
- P0d4050fc (unirg-2022-1 q13, I01.3), para registro: D (“have knowledge of basic computer skills”) também tem apoio em
  “Must be Computer literate”. A oficial C é defensável: é o único item do anúncio escrito com should, o verbo do
  comando, e repete “Should be team players”. É polêmica de leitura, não erro de fato: não anular. A resolução explica
  isso no passo e em `erradas.D`. Não se achou errata na web; o PDF do gabarito definitivo (unirg.edu.br) não abriu
  nesta sessão (rede bloqueada).

## Pendências do dono
- Itens 1 e 2 acima (texto-base que o aluno não vê): decidir como o site mostra o texto-base das questões em grupo.

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- P5ca769f5 (FCM-MG 2025/1 q21, oficial D): os dois professores marcaram C (They), não a oficial D (These): em "These tools", these é determinante; o pronome que retoma os recursos é they.
- P7eadb039 (Famema 2024 q33, oficial B): os dois professores marcaram A (as = já que), não a oficial B (à medida que): a alta das viagens é o motivo da urgência; as duas leituras de as cabem no trecho.
- Pfd5348f6 (ITA 2024 q36, oficial B): os dois professores marcaram C, não a oficial B: o texto diz que o assassinato levou as mulheres às ruas ("The murder prompted South Korean women to come together"); o tema da B é o de outros protestos, de 2018.
- Pa6f4c42d (PUCPR Medicina 2023/1 q60, oficial A): nenhuma alternativa bate com o texto: a oficial A fala em questões psicológicas, e o texto diz "physiological" (fisiológicas).
- P3d65af12 (PUCRS 2025 q2, oficial C): os dois professores marcaram D, não a oficial C: a pergunta da D inverte o que o texto diz e fica sem resposta nele; a da C é respondida quando o texto fala em "enrich and enhance".
- P1e7f40a5 (PUCRS 2025 q3, oficial B): os dois professores chegaram a V, F, F (A), não à oficial B: a 3ª afirmativa diz que os críticos reconheceram a amplitude do gênero, e o texto fala em "overly narrow understanding".
- P48e20b1d (São Camilo 2022/1 q10, oficial A): nenhuma alternativa bate com o texto: a oficial A atribui à pandemia o gosto pelo café, e o texto o atribui à classe média em expansão.
- P7012e51c (UDESC 2025.1 q31, oficial A): nenhuma alternativa é fiel ao poema: a oficial A lê "I am innocent of similes" como comparação, e o verso nega as comparações.
- Pb35bd16d (UDESC 2025.1 q33, oficial A): nenhuma alternativa traz a sequência certa: em "as they are", "as" é conjunção, e a oficial A conta como verdadeira a afirmação que o chama de preposição.
- P31283777 (UEMA PAES 2022 q17, oficial D): dado faltando: o texto não diz quantas milhas a BeltLine já tinha; as 13 milhas da oficial D misturam duas obras diferentes (33 da BeltLine menos 20 de ciclovias).
- Pc707a5a9 (UEMA PAES 2024 q18, oficial C): duas alternativas certas: a oficial C (desertificação) e a A (desmatamento); o texto cita as duas lado a lado e não diz qual é a principal.
- P4561bf5c (UFAM PSC 2022 – 3ª etapa q14, oficial D): duas alternativas incorretas, e o comando pede uma: a oficial D e a E, que diz que a técnica "requer" luz e calor artificiais, quando o texto diz "may require".
- P2c805092 (UFPR 2021 q2, oficial B): duas alternativas certas: a oficial B e a D, porque o texto conta que ele lutou para manter vivo o amigo ("fought to keep someone alive").
- P2f93adf8 (UFRR 2022 q69, oficial D): duas respostas defensáveis (C e D), e o enunciado não dá critério para separar os dois versos.
- Pd7f07c77 (UFT 2024/1 q19, oficial D): os dois professores marcaram B, não a oficial D: a afirmativa I ("são consideradas menos eficientes") é verdadeira, porque o texto relata essa preocupação.
- P456c8bf7 (UFU 2020 q42, oficial A): nenhuma alternativa traz as afirmativas certas: I, III e V são verdadeiras, e a oficial A diz "Apenas I e III".
- Pf2aab3c7 (UFU 2020 q48, oficial D): nenhuma alternativa traz as afirmativas certas: I, IV e V são verdadeiras, e a oficial D diz "Apenas I e IV".
- P2d86f349 (UFU 2024 q41, oficial A): nenhuma alternativa é correta: a oficial A exige aceitar "most children" para 42%, que é o maior grupo, mas não a maioria.
- P01b3312c (UNIRG Medicina 2021/1 – Paraíso q15, oficial D): os dois professores marcaram C, não a oficial D: o eixo do resumo é a superstição dos moradores contra a realidade que o doutor encontra; os rótulos das alternativas são vagos.
- Pda679b63 (UNIRG Medicina 2023/2 q17, oficial C): mais de uma resposta certa: com "in 2014", o present perfect também não pode substituir took, então A, B e C servem; há ainda erro de impressão nas alternativas ("seifed").
- Pc3122786 (URCA 2025.1 q117, oficial E): os dois professores marcaram C (confiança na própria capacidade), não a oficial E: a fala é "Of course I can text and drive at the same time!", e a figura não fala de leis de trânsito.
- P909dc42a (UTFPR 2025 q17, oficial B): nenhuma alternativa é incorreta, como o comando pede: a oficial B só seria errada por uma regra escolar simplificada, porque "somebody" aparece em frase negativa no inglês real.
- P36144168 (Unicamp 2025 q16, oficial D): os dois professores marcaram C (gírias de várias classes de palavras), não a oficial D: a característica principal da nova fala é a gíria; nenhuma das duas alternativas descreve bem a finalidade da fala.
- P288bc128 (Unicentro 2023 q12, oficial A): nenhuma alternativa é correta: o trecho sublinhado ("made by the BBC and Red Bull Studios") é oração adjetiva reduzida de particípio, entre vírgulas, e não aposto especificativo (a oficial A).
- P17e9e576 (Unifesp Medicina 2021 q23, oficial D): os dois professores marcaram C (certeza), não a oficial D (possibilidade): "we will all be inclined to be" apresenta o resultado como previsão segura; possibilidade pediria may, might ou could.

Ficam no site com a letra oficial (os dois professores chegaram a ela):

- P74df0c1b (Santa Casa 2022 q16, E)
- P6e84e909 (UECE 2022.2 – 2ª fase q29, D)
- P533b5a89 (UERJ 2021 – Exame Único q15, C)
- Pe28d98bb (UFU 2024 q47, C)
- Pceb4d43b (Unifesp Medicina 2023 q22, E)
- P588e5f9c (Unifor 2026.2 q60, C)
- P0f311948 (Unimontes 2024 (PS 1/2024) q19, C)
- P9bee525d (Unitins 2021/1 q48, E)

Anuladas pela própria banca no gabarito oficial da URCA 2027.1, de 13/11/2026: Pa96f997d (questão 57 (2º dia)).

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

80 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 61. Anuladas 19: `P93946146`, `P0d4050fc`, `P15c1575a`, `P0d27a44a`, `P19bf6730`, `Pc1484479`, `P9fdc07b6`, `P31e3bccc`, `Pd1089ddd`, `P4381a971`, `P41d399e2`, `P0fea2fcf`, `Pafddd51d`, `Pe28d98bb`, `Pfc253277`, `P43ed4176`, `P197651ae`, `P2b8c1a63`, `P88857c14`. Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.
