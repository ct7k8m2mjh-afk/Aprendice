# Super revisão — Português (SR-3)

Protocolo: `PROTOCOLO.md`. Agentes: `instrucoes-agentes.md`. Ferramenta: `ferramentas/resolucoes/sr3.py`
(`subs por` lista os conteúdos; `lote por <sub> <k>` monta o lote k de 15; `aplica <correcoes.json>` grava no arquivo-fonte).
Achados: `por-achados.jsonl` (uma linha por achado). Arquivos de trabalho (fora do git): `trabalho/`.

Total: 4.987 questões com resolução em 57 conteúdos (P01.1 … P12.5), na ordem de `sr3.py subs por`;
dentro do conteúdo: ENEM, provas-alvo, demais; nível básico → avançado.

Escopo (coordenação, 03/12): esta sessão (SR-3) fica só com Português até o fim; História passou para a SR-7 e Inglês
para a SR-8.

CONTINUAR DE (30/12): (pedidos prontos dos agentes em `briefs-sr3.md`) P01.1 concluído; P01.2 concluído: lotes 1–63 gravados (45–63 com auditor); P01.3 concluído (lotes 1–2); P01.4 concluído (lotes 1–7, todos com auditor); P01.5 concluído (lotes 1–2, com auditor); P02.1 concluído (lotes 1–7, com auditor; P873b8ebc anulada); P02.2 concluído (lotes 1–6, com auditor; P5ee38996 anulada); P02.3 concluído (lotes 1–10, com auditor; anuladas Pfddef24, P9b1ac10d, P28e5307c, P9c900cd9, Pfeb43531); P02.4 concluído (lote 1, com auditor); P03.1 concluído (lotes 1–5, com auditor; anuladas P2118aaac, P26c0caa4, Pd6c6e867); P03.2 concluído (lotes 1–4, com auditor; anulada Pb36032ab); P03.3 concluído (lotes 1–7, com auditor; anuladas P6426a7ce, Pd233a30a, Pd8730ba0, P6eec4f23, Pcca988f3, P475ac5e3); P03.4 concluído (lotes 1–2, com auditor; anulada P797e3ecf); P03.5 concluído (lotes 1–3, com auditor; anulada P0d7c1401); P03.6 concluído (lote 1, com auditor); P04.1 concluído (lotes 1–12, com auditor; anuladas Pd78ad963 e P274d8db7); P04.2 concluído (lotes 1–12, todos com auditor; anuladas Pb9f2caa5, P2cc3cc81, P3af4242 e P60ca4a9a); P04.3 concluído (lotes 1–3, com auditor); P04.4 concluído (lotes 1–2, com auditor); P05.1 concluído (lotes 1–12, com auditor; anuladas P0a64f502, Pc6fcb2d6 e P5160e589); P05.2 concluído (lotes 1–9, com auditor); P05.3 concluído (lotes 1–2, com auditor); P05.4 concluído (lotes 1–9, com auditor); P06.1 concluído (lotes 1–8, com auditor); P06.2 concluído (lotes 1–10, com auditor; anulada P9968c26b); P06.3 concluído (lotes 1–5, com auditor; anuladas P2944a113, P11236429, P473df78f e P8e4105a5); P06.4 concluído (lote 1, com auditor); P07.1 concluído (lotes 1–5, com auditor; anuladas P1d77848c, P5f3a4267, P321659fd e P39829085); P07.2 concluído (lotes 1–4, com auditor); P07.3 concluído (lotes 1–6, com auditor; anuladas P6590c34a, P29bf9ea0, P353b7f79 e Pe5823603, que era o lote 6 inteiro); P07.4 concluído (lotes 1–9, com auditor; anuladas Peb2b74c9, P92561b2b, P790339ab e Pb08c46eb); P07.5 concluído (lote 1, com auditor); P08.1 concluído (lotes 1–4, com auditor; anulada P168a9b4d); P08.2 concluído (lotes 1–3, com auditor); P08.3 concluído (lotes 1–3, com auditor; anulada Pfa1c5157); P08.4 concluído (lotes 1–2, com auditor); P09.1 concluído (lotes 1–2, com auditor); P09.2 concluído (lotes 1–2, com auditor; P8fcbd41d já anulada); P09.3 concluído (lotes 1–2, com auditor); P09.4 concluído (lotes 1–7, com auditor; anulada Pa30da85d); P09.5 concluído (lotes 1–2, com auditor; anulada Pf7c5bfb4); P10.1 em andamento (lotes 1 a 3 gravados; anuladas Pd573bc25 e Pae752153); lote 64 de P01.2 gravado com auditor; conversão ao modelo concluída (`modelo` diz "nada a
converter"). Lotes 45–48 remontados em 30/12 (o disco da sessão se perdeu antes de gravá-los). Fluxo de 30/12: professor +
leigo (sonnet) → professor2 só com risco → corretor → AUDITOR (`sr3.py auditor <lote>`, confere as questões inteiras e
confirma na web 3–4 fatos) → conferência só do que o auditor mudou → `final`/`aplica`/`registra` → commit → leigo novo nas
falhas. As já revisadas de P01.1 e P01.2 passam pelo auditor no fim da matéria. Questões já revistas: `por-revisadas.json`
(`sr3.py lote por <sub> 0` monta o próximo lote só com questões fora dessa lista).
Para avisar à coordenação no fim de P02.3 (varredura): `pista` que cita a alternativa certa pela letra (Ped82bfe2, "Na C, o homem..."; procurar "na/em/alternativa + letra" no campo `pista`: 76 casos nas nove matérias, com falsos positivos; o aluno não vê esse campo hoje). Citação que corta a ressalva do autor (P378759c6: o texto diz "possivelmente", a resolução dava como certo; corrigida): busca feita em 30/12 nas nove matérias com `ferramentas/super-revisao/ressalvas.py`, 41 suspeitas; as 11 mais fortes foram lidas e nenhuma muda o sentido do texto. Também: característica de um grupo dada a outro (P14df1d9); texto que afirma o que o desenho não mostra (Pe43f435d "casal", P1c2ec5d5 "aponta"); tradução entre aspas como se fosse da prova (Peddeaf8c, tirinha em inglês); trecho de outra questão citado sem dizer de onde vem (Pde39b2df, P568b0e0a); armadilha que aponta a própria certa (Pe485b2a6).
Para corrigir quando o lote chegar: "teatro não tem narrador" dito como regra é falso (há peças com narrador; o certo é "em geral"): P1b326e19 (P12.2), P17796ec6, P7e7c5d63 e P915be104 (P03.1). Para o fim da matéria (auditor dos lotes antigos): letra de alternativa antes do último passo em P6bd0fd04, P140c06a3, P6ab9c2aa, Pfad119bc, P3be9f7e6, P64b41e89, P478d6869, P4cd29465, P325b7896, Pbe222619 e Pb9b2f8ca; procurar as iguais por programa em P01.1 e P01.2. Ressalva só no `alerta`, que o aluno não vê: busca de 31/12 nos conteúdos revisados, 63 questões; 43 lidas por corretor e conferente (lotes `por-alerta-1` e `-2`), 20 eram detalhe.
Avisado à coordenação em 31/12 (fim de P03.3): marco temporal definido só com "ocupavam", sem "ou já disputavam" (Pfb62d3c, corrigida): em outras matérias, Geografia Pa6af89a6; História P89de5677, P01107c5e, P7832d079 e P818b7e93 (P818b7e93 num passo que o aluno vê). Descrição de desenho inventada ou com palavra trocada (P6426a7ce, Pbb37a0c): em Matemática e Química do protótipo há 43 enunciados com descrição entre colchetes, por conferir com o print.
"Por que eu errei" que troca os itens da letra (P58095ae0, em V e F): `ferramentas/super-revisao/itens_erradas.py` (itens I, II, III) e `vf_erradas.py` (V e F) comparam a explicação com a sequência de cada letra; em 31/12, nas nove matérias, 1.334 questões de itens e 331 de V e F lidas, nenhum erro (5 avisos lidos, todos falsos). Só leem alternativas em texto; não acham explicação incompleta. Para o PDF ou o texto: P96f017a5 (transcrição embaralhada) e P9e1ba1e9 (alternativas são cinco charges).
" · " fora de `conta` (pergunta de História, 31/12): só 6 casos em Português, quase todos separando versos (o certo é " / "); P7e160618 (P01.5) corrigida; faltam, em P12.2, P2c107b92, Pc0d25531, Pa465f678 e P95df5ee3. "Por que eu errei" sem o motivo: 16 letras de 14 questões já revisadas corrigidas em 31/12 (`checa.py`, aviso `sem-motivo`), com conferente separado.
Citação entre aspas simples com palavra pulada (P9eda50f6): `citacoes.py` não lia aspas simples; agora lê. Busca de 30/12 nas nove matérias: 541 avisos (420 em Português); os 276 mais parecidos com a prova foram lidos pelo trecho e quase todos são reescrita pedida pela questão ou explicação de termo; os de conteúdo ainda não revisado são vistos no lote de cada questão.
"Gênero textual" explicado como "tipo de texto" confunde gênero com tipo textual (o certo: forma de texto que se reconhece pela finalidade e pelo formato, como notícia ou receita): Pd032cecc (P05.4), Pc89902e2 e P9c1af0da (P03.2); P9998aa36 (P01.4) corrigida em 30/12.
Repetidas (para a coordenação, 30/12; `python3 ferramentas/super-revisao/repetidas.py` lista todas): 75 questões aparecem mais de uma vez no treino da matéria, 63 em Português (ing 6, bio 3, geo 2, his 1); 46 são da UEA 2025, 2026 e 2027 (cadernos de Exatas, Biológicas e Humanas com a mesma questão, só com as alternativas em outra ordem), às vezes em conteúdos diferentes (ex.: P6fdd3f40 em P08.3 e P0eaf7990 em P09.3). Só foram comparadas questões com alternativas de texto. Nada foi tirado.
Direitos (para o dono): o print de P8a92fa5 (Unesp 2022) tem marca d'água do Objetivo; o Texto 8 da UDESC (Pda751756) cita o Brasil Escola como fonte do próprio texto da prova (a resolução não cita o site).
Print cortado (para a coordenação): P8a92fa5 (Unesp 2022 2ª fase q10, print do protótipo: falta a última linha da alternativa E, com o número do parágrafo; a resposta é a B, inteira; refazer pelo PDF oficial da Vunesp, bloqueado nesta sessão); ufu-2026/q/003.webp (P24cf47ff), a última linha da alternativa D sai cortada ao meio.
Consertado em 30/12: UPE SSA3 2025 q1–q5, q7–q15 (texto gravado por página, com questões vizinhas; agora cada questão traz só os textos que cita) e UERJ 2021 q10. Mesmo defeito, em outras matérias: fmj-2021 q41–q43, q45, q47 (Inglês) e unicentro-2027 q16 (Sociologia).
Transcrição estragada (para a coordenação): Pae58632e (UDESC 2026.2 q37: "32 e 1º pessoas" na alternativa D; o print traz "3ª e 1ª"), P37fa4a0 (a prova diz "escravos fugidios"; a transcrição, "fugidos"), Pe1b796a7 (quadro da Wikipédia colado na alternativa D), P05099dcf e P586838ea (sobra colada na alternativa E), P568b0e0a e P378759c6 (número colado na alternativa D); P5736856e (Unifor 2025/1 q48, "Questão 48" colado na alternativa E), P25a625a3 ("conformista 21" na alternativa D); P930b3687 (PUC-SP 2024 q44, texto ilegível; P28dd1ccf e P5eb62821 com número da questão colado na alternativa D); P87b60c52 e Pf06032f2 (P01.4; texto quebrado, comando ilegível), P376996c7 (texto do box colado na alternativa D), P8a92fa5 (alternativa E cortada em "nos quais ninguém pensa"); Peb774f87 (UPE; texto de outras questões), P695a04e3, Paf802a9d, Pbfa7a31a
(resíduos "13", "01", "#####" nas alternativas), P2f2c8bc1 (trecho de Capitães da Areia colado na alternativa E),
P54279fd0 (números romanos e grifo perdidos), P789b2ec7 (UERJ: o conto "Cena antiga" falta no print e no texto; só
aparece na questão 13, P8d051273), Pead22660 e P476d1428 (alternativas sem letra no texto transcrito), P88dd1905 (trecho do romance colado na
alternativa D e ausente do texto).
Roteiro de orquestração: `orquestrador-sr3.md` (a sessão principal orquestra; subagente não tem a ferramenta Agent).
Regras da coordenação: no máximo 4 agentes ao mesmo tempo (3 + a sessão); ALUNO e CRÍTICO DE TELA com model "sonnet";
cada agente pode pegar 2 lotes.

Fluxo de cada lote (`sr3.py`): `lote` → professor (`.professor.json`) + aluno em 2 etapas (`.aluno-1/2.json`) →
corretor (`.correcoes.json`, `.rejeitados.json`, `.dados.json`, `.gabarito.json`) → `aplica --seco` → professor novo
(`.conferencia.json`) → `final` (usa o texto do professor novo onde ele reprovou) → `aplica` → `registra` → commit →
ALUNO LEIGO (dono, 02/12; vale do lote m4 de P01.1 em diante): `sr3.py leigo <lote> 1` → `leigo-placar` → quem falhou:
corretor + professor novo (`<lote>.leigo1.*`) → `final/aplica/registra <lote>.leigo1` → `leigo <lote> 2` (aluno leigo novo),
até 3 tentativas.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes feitos | Corrigidas | Achados (erro/clareza) | Crítico de tela |
|---|---|---|---|---|---|
| P01.1 | 245 | 1–15 de 17 | 465 correções | ver jsonl | feito (ver acima) |
| P01.2 | 947 | ver por-revisadas.json | ver jsonl | ver jsonl | — |

## Gabaritos para a coordenação (anular / errata)

## Dados da prova para a coordenação (não se altera print/enunciado nesta revisão)
- Pa65cc39c (PUC-Campinas 2027 q2): o texto-base "A era da facilidade" (está na q1, P567a40b3) falta no print e na
  transcrição desta questão; sem ele não dá para resolver. Refazer o print com `ferramentas/ingestao/refaz_print.py`.
- Pa65cc39c é questão "só de texto" no site: o aluno vê o enunciado curto e as alternativas, o print fica recolhido em
  "Ver a questão original" e a resolução cita um texto que ele não vê (crítico de tela, 23/11). Achado mais sério de P01.1.
  O mesmo vale para P65667e3b (UFT 2024 q14, textos de apoio nas q12–13) e P7ee3116 (Fatec 2019: excerto fora do print).
- Transcrições com lixo (Pd557d698 acentos "N˜ao", P85033ae6, P8532034b, P224be698 vazia, P9d77bf0a/P4f117446 com outra
  coluna, P7ea629d0 versos juntados): o aluno vê o PRINT; o defeito só aparece em "Ver em texto (leitor de tela, busca)".
  Lista completa: `por-achados.jsonl`, papel "dados".
- P474a411a (questão de Inglês classificada em Português, P01.2; texto-base só na q15 da prova): reclassificar para
  Inglês e resolver o texto-base. P8588adac, P451e53d4, Pebd38424, Pda52244a, Pea8b781c: transcrição ilegível ou com
  crédito de figura colado na alternativa (o aluno vê o print; o defeito aparece em "Ver em texto").
- P71f75092 (UDESC 2020.1 q45, "obra inteira"): o desfecho do livro (Falma morta) não foi confirmado em fonte; a
  resolução foi reescrita sem depender dele, mas a 1ª, 2ª e 4ª afirmações pedem conferir a obra (`antes.texto` ainda cita
  o desfecho; não aparece no site).
- Erros da própria prova (só registro): P45441d7f legenda dá Rembrandt 1682 (é 1632); P476d1428 fonte dá o "Pequeno
  Manual Antirracista" como 2009 (é 2019).

## Crítico de tela — P01.1 (23/11)
Correção em 4 blocos certa (errando de propósito), itálico da prova certo (Pc5375f39), sem erro de console e sem rolagem
lateral em 390 e 1280, claro e escuro. Observação: aberta pelo endereço direto, a barra mostra a posição no tema
("2 de 80"); dentro do conteúdo mostra a fila do conteúdo. Questão pendente (P25dfface, gabarito do Aprendice em preparação)
não aparece no site e saiu dos lotes (`sr3.py` agora ignora pendentes). Revisão, flashcards e teoria: não percorridos.

## Pendências do dono

## Aluno leigo (dono, 02/12/2026)
Por conteúdo: quantas questões o aluno leigo acertou de primeira (só com a resolução) e quantas precisaram de correção.

| Conteúdo | Questões testadas | De primeira | Precisaram de correção | Sem acerto após 3 tentativas |
|---|---|---|---|---|
| P01.1 (lote m4) | 15 | 11 | 4 (todas passaram na 2ª tentativa) | 0 |
| P01.2 (lote 17) | 15 | 15 | 0 | 0 |
| P01.1 (lote m5) | 15 | 15 | 0 | 0 |
| P01.2 (lote 18) | 15 | 15 | 0 | 0 |
| P01.1 (lote m6) | 15 | 15 | 0 | 0 |
| P01.1 (lote m7) | 15 | 15 | 0 | 0 |
| P01.2 (lote 19) | 15 | 15 | 0 | 0 |
| P01.1 (lote m8) | 15 | 14 | 1 (passou na 2ª tentativa) | 0 |
| P01.1 (lote m9) | 15 | 15 | 0 | 0 |
| P01.2 (lote 20) | 15 | 15 | 0 | 0 |
| P01.1 (lote m10) | 15 | 15 | 0 | 0 |
| P01.2 (lote 21) | 15 | 15 | 0 | 0 |
| P01.1 (lote m11) | 15 | 15 | 0 | 0 |
| P01.2 (lote 22) | 15 | 15 | 0 | 0 |
| P01.2 (lote 24, fluxo novo) | 15 | 14 | 1 (passou na 3ª tentativa) | 0 |
| P01.2 (lote 23) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.1 (lote m12) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 25, fluxo novo) | 15 | 13 | 2 (Pcc475e04 passou na 2ª; P56aea9e8 sem acerto pleno, ver abaixo) | 1 |

P56aea9e8 (Udesc, "Da praia", Rubem Braga): depois de 3 tentativas o aluno leigo marca a B (certa) só por eliminação, porque a
parte "solidão urbana" da alternativa vem do resto da crônica, que a prova não traz. Avisado à coordenação.

## Texto-base incompleto (marca "texto-base-d12", decisão d12 do dono; coordenação implementa)
Questões em que o professor ou o leigo dependem de texto que o site não mostra: P56aea9e8, Pa65cc39c, P65667e3b, P789b2ec7, P2f2c8bc1, P88dd1905, Pc59cba33, P3c834c10, P4e788ad1, P80ebf01d, P036ef1d4.
Daqui em diante, questão nessa situação recebe a marca sem rodadas extras do leigo.
| P01.2 (lote 26, fluxo novo) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.1 (lote m13) | 15 | 14 | 1 (P614d7f14 sem acerto pleno: questão discutível, ver por-achados) | 1 |
| P01.1 (lote m14) | 15 | 15 | 0 | 0 |
| P01.2 (lote 27, fluxo novo) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.1 (lote m15) | 15 | 14 | 1 (Pdb124d8b: acerta a A; após 2 rodadas resta só vocabulário, posto em nota — leigo-limite) | 0 |
| P01.2 (lote 28, fluxo novo) | 15 | 10 | 5 (passaram na 2ª tentativa; Pa54f4d18 e Pb325f77c são texto-base-d12) | 0 |
| P01.2 (lote 29, fluxo novo) | 15 | 14 | 1 (passou na 2ª tentativa) | 0 |
| P01.2 (lote 30, fluxo novo) | 15 | 10 | 5 (passaram na 2ª tentativa; P293f6de3 é texto-base-d12) | 0 |
| P01.1 (lote m16) | 15 | 15 | 0 | 0 |
| P01.1 (lote m17) | 3 | 3 | 0 | 0 |
| P01.2 (conversão m1) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m2) | 15 | 14 | 1 (Pdf15d3fb passou na 2ª tentativa) | 0 |
| P01.2 (conversão m3) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m4) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m5) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m6) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m7) | 15 | 14 | 1 (Pc886c37f passou na 3ª tentativa) | 0 |
| P01.2 (conversão m8) | 15 | 14 | 1 (P328410d4 passou na 2ª tentativa) | 0 |
| P01.2 (conversão m9) | 15 | 15 | 0 | 0 |
| P01.2 (conversão m10) | 15 | 13 | 2 (P474a411a texto-base-d12; P138bebb9 sem acerto pleno após 3 tentativas — “há milênios” não está nos textos, questão discutível) | 1 |
| P01.1 (lote 18, fluxo novo; reteste após o modelo) | 9 | 8 | 1 (P3d7fe2bd: texto-base-d12, sem rodadas extras) | 0 |
| P01.2 (lote 31, fluxo novo) | 15 | 10 | 5 (P1441e1f2 passou na 2ª; P10912a6c e P3e12f486 texto-base-d12; P9c59e0ee passou na 3ª; Pc176f9c9 sem acerto pleno após 3 tentativas: questão discutível, ver por-achados) | 1 |
| P01.2 (lote 32, fluxo novo) | 15 | 14 | 1 (P7d5d2b55 passou na 2ª tentativa) | 0 |
| P01.2 (lote 33, fluxo novo) | 15 | 15 | 0 (P0e0d44d7 é texto-base-d12) | 0 |
| P01.2 (lote 34, fluxo novo) | 15 | 14 | 1 (P01712596 passou na 2ª tentativa; P6a249566, Pab919692, Pb8871946 e P4b81dbef são texto-base-d12) | 0 |
| P01.2 (lote 35, fluxo novo) | 15 | 10 | 5 (4 passaram na 2ª tentativa; Pfb586d7 na 3ª) | 0 |
| P01.2 (lote 36, fluxo novo) | 15 | 8 | 7 (4 passaram na 2ª; Pbc9765c e P09352eb1 na 3ª — Pbc9765c com gabarito discutível; Pe56c17db texto-base-d12) | 1 |
| P01.2 (lote 37, fluxo novo) | 15 | 14 | 1 (Pa18ed6ca passou na 2ª tentativa) | 0 |
| P01.2 (lote 38, fluxo novo) | 15 | 15 | 0 (Pe96d3de9 com gabarito discutível; 4 texto-base-d12) | 1 |
| P01.2 (lote 39, fluxo novo) | 15 | 15 | 0 (P803806ac e P0445f0c3 com gabarito discutível) | 2 |
| P01.2 (lote 40, fluxo novo) | 15 | 14 | 1 (Paaf334fc passou na 2ª tentativa; Pa7a58868 texto-base-d12) | 0 |
| P01.2 (lote 41, fluxo novo) | 15 | 14 | 1 (P0be8debc passou na 2ª tentativa) | 0 |
| P01.2 (lote 42, fluxo novo) | 15 | 14 | 1 (P3373e7cf sem acerto pleno após 3 tentativas: a B extrapola o texto, questão discutível) | 1 |
| P01.2 (lote 43, fluxo novo) | 15 | 13 | 2 (passaram na 2ª tentativa; P92847288 e P9e46b252 com gabarito discutível) | 2 |
| P01.2 (lote 44, fluxo novo) | 15 | 11 | 4 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 45, fluxo de 30/12, com auditor) | 15 | 14 | 1 (P29e9a656 passou na 2ª; P2fc68023 e P5d2ae0b5 texto-base-d12) | 0 |
| P01.2 (lote 46, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 47, fluxo de 30/12, com auditor) | 15 | 15 | 0 | 0 |
| P01.2 (lote 48, fluxo de 30/12, com auditor) | 15 | 15 | 0 | 0 |
| P01.2 (lote 49, fluxo de 30/12, com auditor) | 15 | 14 | 1 (Pab81cab4: a letra vazou no teste; passou na 2ª; P5bc8e4d7 anulada) | 1 |
| P01.2 (lote 50, fluxo de 30/12, com auditor) | 15 | 13 | 2 (Pafeeb46b passou na 2ª; P4cd29465 teve a letra vazada na 1ª e na 2ª e passou na 3ª) | 0 |
| P01.2 (lote 51, fluxo de 30/12, com auditor) | 15 | 14 | 1 (P1870753d passou na 2ª) | 0 |
| P01.2 (lote 52, fluxo de 30/12, com auditor) | 15 | 12 | 3 (Pd5ab7316 e Pf8906165 passaram na 2ª; P9ebdbfd2 anulada) | 1 |
| P01.2 (lote 53, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 54, fluxo de 30/12, com auditor) | 15 | 12 | 3 (passaram na 2ª tentativa; P4d921ea9 anulada) | 1 |
| P01.2 (lote 55, fluxo de 30/12, com auditor) | 15 | 12 | 3 (P0bb5f278 e P23221f2e passaram na 2ª; P3ed58df5 anulada) | 1 |
| P01.2 (lote 56, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 57, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 58, fluxo de 30/12, com auditor) | 15 | 15 | 0 | 0 |
| P01.2 (lote 59, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 60, fluxo de 30/12, com auditor) | 15 | 15 | 0 | 1 (Pc219e9fe anulada) |
| P01.2 (lote 61, fluxo de 30/12, com auditor) | 15 | 11 | 4 (3 passaram na 2ª; P9e52cccb anulada) | 1 |
| P01.2 (lote 62, fluxo de 30/12, com auditor) | 15 | 13 | 2 (passaram na 2ª tentativa) | 0 |
| P01.2 (lote 63, fluxo de 30/12, com auditor) | 15 | 14 | 1 (Pd3e768dd passou na 2ª) | 0 |
| P01.3 (lote 1, fluxo de 30/12, com auditor) | 15 | 8 | 7 (a resposta aparecia antes do último passo; passaram na 2ª, depois da correção) | 0 |
| P01.3 (lote 2, fluxo de 30/12, com auditor) | 12 | 8 | 4 (idem; passaram na 2ª) | 0 |

## À espera de gabarito (SR-3, 30/12/2026)

- P1555f957, P25dfface e P64c597c1 (EMESCAM 2022/1 q56, q59, q60): sem gabarito definitivo publicado; dois especialistas às cegas e o preliminar deram C, A e C. Entram com o gabarito do Aprendice.
- UFRR 2026 (decisão da coordenação, 30/12, pela busca na web sobre o Edital 93/25-CPV; PDF não lido): q2 (P65edf099) e q9 (P2b2aa288) anuladas pela banca; q4 (Pe24503bc) teve o gabarito alterado (letra nova não conhecida): dois especialistas às cegas marcaram A e A, diferente do preliminar C; entra com o gabarito do Aprendice A (resolução a escrever).
- P5a9beefb (UFT 2023/2, P03.1): o alerta diz que a banca não publicou gabarito; o definitivo da UFT saiu em 15/05/2023 e ainda não foi lido (site bloqueado nesta sessão). Se for lido, vale o oficial e o alerta muda (o mesmo para as outras questões da UFT 2023.2).
- P298602be (UFT 2023.2 q14): definitivo publicado em 15/05/2023, ainda não lido; especialistas A e A, preliminar B: anulada pelo Aprendice.
- Sem resolução escrita (lote por-extra-1, 30/12): Pe24503bc (UFRR q4, A), P888a1ba3 (UDESC 2020.1, B) e Pe350965f (UNIRG 2021.1, C) receberam resolução e passaram pelo auditor. **Pendentes, sem resolução no site:** P448cc999 (PUCPR 2026.2, novela "Viver é prejudicial à saúde", de Jamil Snege) e Pd7b11d0e (UNIRG 2020.1, crônica sobre a felicidade): a letra oficial (B e D) não se explica só com o que a prova mostra, e a web não confirmou os fatos do livro (quem é Harry, Joana, Lucimara, Marcelo e o prefeito; o que a crônica diz da felicidade). Para fechar: ler a novela e o livro, ou liberar imperiossagrados.medium.com na rede da sessão.

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- P61c34dfc (ENEM 2020 q21, oficial B): os dois professores marcaram A, não a oficial B: a canção reúne teatro, música, artesanato, literatura, dança, personagens históricos e artistas, como diz a A, e a B também descreve o texto.
- P6433066d (Fempar Medicina 2027 q4, oficial D): os dois professores marcaram E, não a oficial D: a vírgula pedida separa termos de mesma função, como em "purgantes, injeções"; na D ela marca um verbo omitido.
- Pdee43955 (Fuvest 2025 q82, oficial D): os dois professores não chegaram à oficial D: nem Rubião nem Gonçalo se empenham em superar o atraso do país; Estratégia e Poliedro também contestaram a letra, e a Fuvest a manteve.
- P802f008c (ITA 2023 q14, oficial B): os dois professores marcaram D, não a oficial B, e a resolução do Curso Objetivo também indica D: as aspas em "hora dele" separam a fala da personagem da voz do narrador.
- P614d7f14 (PUC Minas Medicina 2022/2 q2, oficial A): nenhuma alternativa traz a tese do texto (o gasto militar deveria ir para alimentação, saúde e educação); a oficial A é só um dado usado no argumento.
- Pca55c5af (UDESC 2023.2 q40, oficial C): os dois professores marcaram A, não a oficial C: em "a que não nasceu ainda", o "a" é pronome demonstrativo e núcleo do termo, não adjunto adnominal, e por isso a afirmativa V é falsa.
- Pd5c729d0 (UDESC 2024.2 q48, oficial B): nenhuma alternativa traz a sequência certa (F, F, V, V, V): a oficial B conta como falsa a 3ª proposição, que é a crítica central da crônica.
- P9c59e0ee (UECE 2020.2 – 2ª fase q10, oficial C): os dois professores marcaram B, não a oficial C: a 2ª estrofe do poema termina em ilusionismo e "mais nada", o contrário da beleza simples de que fala a C.
- P33da8687 (UECE 2020.2 – 2ª fase q8, oficial B): os dois professores não chegaram à oficial B: ela conta como catacrese "o correio andou arisco", que é personificação; só a afirmativa I é segura, e não há essa alternativa.
- P8fcbd41d (UECE 2021.1 – 2ª fase q17, oficial C): os dois professores marcaram D, não a oficial C: em "Entender essa dinâmica é o primeiro passo", a oração é o sujeito (subjetiva), e a D a chama de predicativa.
- P21c3fe9b (UECE 2022.2 – 2ª fase q11, oficial B): os dois professores marcaram A, não a oficial B: as aspas em "muito robustos" marcam a fala de outra pessoa, a pesquisadora citada.
- P803806ac (UEG 2024/1 q11, oficial C): os dois professores marcaram B (dualidade), não a oficial C (redundância): a obra põe em par a hora da razão e a hora do coração.
- P873b8ebc (UECE 2023.2 q2, oficial B): dois de três professores às cegas marcaram D (I, II e III corretas); o QConcursos também lista D: conferir o gabarito gravado contra o Comunicado 51/2023-CEV (site bloqueado nesta sessão).
- P5ee38996 (ENEM 2020 q34, oficial A): dois de três professores às cegas marcaram D (memória); o texto sustenta as duas leituras.
- Pfddef24 (Einstein 2020 q4, oficial A; na lista de anuladas com o id da prova, P0b641732; SR-3, 30/12): dois de três professores às cegas marcaram D (ofensiva), e o outro marcou A em dúvida com a D.
- P9b1ac10d (UEMA PAES 2020 q5, oficial C; SR-3, 30/12): nenhum dos três professores às cegas chegou à C (B, B e A); o texto sustenta mais de uma leitura.
- P28e5307c (Unitins 2021/2 q35, oficial C; SR-3, 30/12): dois de três professores às cegas marcaram E; a II cita o CadÚnico, que não está na charge.
- P9c900cd9 (UEG 2021/2 q10, oficial D; SR-3, 30/12): dois de três professores às cegas marcaram B; a devoração da ave só existe na pintura, não no poema.
- Pfeb43531 (UFSM 2026 q74, oficial A; SR-3, 30/12): dois de três professores às cegas marcaram B; as três afirmativas podem ser verdadeiras, e V, V, V não está entre as alternativas.
- P2118aaac (UEG 2026/1 q13, oficial A; SR-3, 30/12; questão de artes que está em P03.1): os dois professores marcaram D; a prova não define "suporte" no sentido estrito que a A pede.
- P26c0caa4 (UECE 2020.2 q3, oficial A; SR-3, 30/12): dois de três professores às cegas marcaram B (argumentativa); só os três primeiros versos do poema narram.
- Pd6c6e867 (UEG 2026/2 q5, oficial C; SR-3, 30/12): os dois professores às cegas marcaram D (expositiva); o texto expõe estudos e hipóteses de pesquisadores.
- Pee47b572 (UFSM 2026 q90, P10.2; SR-3, 30/12): duas certas, A e C; os dois professores às cegas concordam.
- Pb36032ab (Unimontes 2024 q5, P03.2, oficial A; SR-3, 31/12): nenhuma alternativa inteiramente certa, segundo os dois professores às cegas (um marcou D, o outro A com certeza baixa).
- P6426a7ce (ENEM 2021 q43, P03.3, oficial D, confirmada em resoluções publicadas; SR-3, 31/12): dois de três professores marcaram B; o texto sustenta as duas leituras.
- Pd233a30a (Acafe 2026 Inverno q9, P03.3, oficial D; SR-3, 31/12): os dois professores marcaram C, a única que trata dos movimentos, como o comando pede.
- Pd8730ba0 (Unicamp 2020 1ª fase q67, P03.3, oficial B, confirmada em resoluções publicadas; SR-3, 31/12): os dois professores marcaram D e A; o "mesmo sendo" da B não opõe as ideias, e a A também se apoia no texto.
- P6eec4f23 (UFSM 2026 q32, P03.3, oficial A; SR-3, 31/12): os dois professores marcaram C (I e III); a III, sobre "relação implícita de conclusão", é ambígua.
- Pcca988f3 (PUC Minas 2024/1 Medicina q5, P03.3, oficial A; SR-3, 31/12): os dois professores marcaram B (I, II e IV); a III e a IV são discutíveis. O gabarito foi mantido como está no `prova.json` (o PDF da PUC não abre daqui para reler).
- P475ac5e3 (PUC Minas 2025/1 Medicina q15, P03.3, oficial B; SR-3, 31/12): os dois professores marcaram C; pelo gráfico a I é falsa (2006 perto de 250 mil focos; 2004 com desmatamento alto) e a IV também; nenhuma alternativa traz só II e III.
- P797e3ecf (UECE 2022.1 q7, P03.4, oficial A; SR-3, 31/12): três professores às cegas marcaram A, D e D; a terceira pessoa é traço de linguagem, e nada no texto decide a favor da A.
- P0d7c1401 (URCA 2023.2 q95, P03.5, oficial D; SR-3, 31/12): os dois professores marcaram C, com certeza baixa; a frase informa e opina ao mesmo tempo.
- Pd78ad963 (UECE 2020.2 q11, P04.1, oficial A, definitiva; SR-3, 31/12): os dois professores marcaram D; a afirmação III, sobre as predicações, é defensável.
- P274d8db7 (Unitins 2023/1 c2 q39, P04.1, oficial C; SR-3, 31/12): os dois professores marcaram E; a II é verdadeira pela gramática usual (oração sujeito de "é preciso").
- Pb9f2caa5 (UFU 2023 1ª fase q50, P04.2, oficial D; SR-3, 31/12): os dois professores marcaram A (conclusão); "assim é que" aceita "portanto".
- P2cc3cc81 (UFU 2020 1ª fase q55, P04.2, oficial A; SR-3, 31/12): os dois professores marcaram C (explicação); os dois-pontos aceitam "isto é" e "portanto".
- P3af4242 (Einstein 2023 meio do ano q8, P04.2, oficial E; SR-3, 31/12): os dois professores marcaram A (oposição); "mas que limpe os peixes" aceita as duas leituras.
- P60ca4a9a (UFT EaD 2022/2 q7, P04.2, oficial D; SR-3, 31/12): os dois professores marcaram B; o "como" da III dá exemplo de desafio, não o modo de lidar com ele.
- P0a64f502 (UECE 2022.1 2ª fase q18, P05.1, oficial A; SR-3, 31/12): dois professores às cegas marcaram B (revolta); "apelo" só se apoia em "reivindicações".
- Pc6fcb2d6 (PUC Minas Medicina 2023/1 q5, P05.1, oficial C; SR-3, 31/12): dois professores às cegas marcaram D; o item IV (burla = zombaria) está certo e nenhuma alternativa traz II, III, IV e V.
- P5160e589 (UFSM 2023 q65, P05.1, oficial E; SR-3, 31/12): os dois professores às cegas marcaram B e D; D e E têm a mesma forma e as duas cabem.
- Confirmadas, não anuladas (31/12): P7dffd0b2 (PUC Minas Medicina 2022/2 q12, oficial B; a A é defensável para quem aceita "este" na retomada) e P28e29367 (Acafe 2025 Verão q2, oficial A): os dois professores às cegas chegaram à oficial; a ressalva está num campo visível.
- Confirmada, não anulada: Pe96d3de9 (Fuvest 2027 q8, oficial D): os dois professores às cegas marcaram D com certeza alta.
- P71b86b2c (UEMA PAES 2021 q7, oficial D): duas alternativas defensáveis: o "Senão" do poema vale "do contrário", que a gramática classifica como alternância (E), e a oficial é a D, adversidade.
- P92847288 (UFT 2024/1 q2, oficial A): pede a alternativa incorreta e há duas: a A (oficial) e a C, porque o texto diz que a contradição e o conflito são justamente negados ao velho.
- P0445f0c3 (URCA 2023.2 q93, oficial B): duas respostas defensáveis: a oficial B (irrigação da fazenda) e a D (diminuição dos leitos dos rios), e o texto não diz qual delas afeta a comunidade citada.
- P750336e1 (URCA 2025.2 q94, oficial A): duas alternativas certas: a oficial A descreve bem o sufixo -al, e a E descreve bem o sufixo -ção.
- P56cd835f (URCA 2025.2 q98, oficial E): duas alternativas certas: a oficial E e a A trazem, as duas, a classe correta de todas as palavras; e duas palavras da E ("ainda" e "sem") nem aparecem no trecho.
- Pc176f9c9 (Unifesp Medicina 2020 q2, oficial B): nenhuma alternativa bate com o texto: a oficial B atribui aos brasileiros a máscara da polidez, e o autor diz que o convívio brasileiro é "justamente o contrário da polidez".

- P5bc8e4d7 (PUCPR Medicina 2025/2 q3, oficial B; SR-3, 30/12): dois de três professores às cegas marcaram A, não a oficial B: o texto diz que a Caderneta "apresenta baixa adesão ou escassez de informações", e a B chama a Caderneta, ferramenta de coleta, de aspecto a cuidar.

- P9ebdbfd2 (Unitins 2021/2 q40, oficial E; SR-3, 30/12): dois de três professores às cegas marcaram D (I e II): a III chama de "elogio falso" o eufemismo "Marrom"; E e D foram vistas como defensáveis.

- P4d921ea9 (PUCPR Medicina 2023/1 q4, oficial B; SR-3, 30/12): os dois professores às cegas marcaram A: o exemplo do militar que espera os tártaros "que nunca chegam" ilustra a inutilidade do preparo sem fim.

- P3ed58df5 (UFSM 2024 q60, oficial E; SR-3, 30/12): dois de três professores às cegas marcaram A; a leitura mais segura (V, F, V, F) não está entre as alternativas.

- Pc219e9fe (PUC Minas Medicina 2024/1 q14, oficial C; SR-3, 30/12): dois de três professores às cegas marcaram D: a afirmativa I erra a época das epidemias (o texto diz 1850 e 1855).

- P9e52cccb (PUC Minas Medicina 2027/1 q9, oficial C; SR-3, 30/12): enunciado com erro: a III põe o "assim" na segunda estrofe, e ele está na primeira; lida como está, só I e IV são corretas e não há essa alternativa.

Ficam no site com a letra oficial (os dois professores chegaram a ela, salvo nota):

- Pa718264f (Cederj 2025.1 q1, A)
- P3373e7cf (Fatec 2023/1 q23, B)
- Pbc9765c (Fuvest 2019 q60, C)
- Pe96d3de9 (Fuvest 2027 q8, D)
- P138bebb9 (Mackenzie 2026/2 – julho q3, A)
- P31e2fbca (PUC Minas Medicina 2027/1 q15, A)
- P266a38b3 (PUC-Campinas 2022 q7, A)
- P6bd0fd04 (UDESC 2025.1 q43, C): a C é a única sequência possível; o alerta já explica a ironia da 1ª proposição.
- P9e46b252 (UFSM 2025 q105, A)
- P4cd29465 (UFAM 2026 PSC 3ª etapa q11, E), P5779b76b (Unifor 2026/2 q31, E) e P7d418719 (Unifor 2026/1 q48, D): os dois professores chegaram à oficial, com certeza média (SR-3, 30/12); a resolução explica o ponto discutível.
- Pbba3bb2e (UFSM 2026 q67, B), P1870753d (Unitins 2020/1 q34, B) e Pd5ab7316 (Unitins 2021/1 q32, C): os dois professores chegaram à oficial (SR-3, 30/12). Em Pbba3bb2e a prova diz "brain fog" onde a palavra de Oxford 2024 foi "brain rot"; em P1870753d a afirmativa I põe Itabira no Vale do Aço (fica no Quadrilátero Ferrífero); nenhuma das duas muda a resposta.
- P478d6869 (UEMA 2022, E) e P993eb9a9 (Unitins 2022/1, D): os dois professores chegaram à oficial, com certeza média (SR-3, 30/12); em P993eb9a9 a afirmativa II fala em "vida atarefada", que o texto não cita; a resolução explica a leitura da banca.
- Pc9911ec9 (UFSM 2023 q62, B): dois de três professores às cegas chegaram à oficial (o primeiro marcou C) (SR-3, 30/12); a resolução explica por que a C é mais fraca.
- P6b71b6f7 (UVA 2025.1 q2, A) e P6ca850ea (Unicentro 2026 q1, C): os dois professores chegaram à oficial, com certeza média (SR-3, 30/12); em P6ca850ea a III fala em "inclusão digital", que o texto só cita no último parágrafo; a resolução explica a leitura da banca.
- P9efb2f59 (UFT 2024/2 q12, D), Pa04f1e0d (UFSM 2024 q115, D), Pe5678a5c (UNIRG 2024/1 q14, B) e P3dcf698d (Fatec 2025/1 q25, A): os dois professores chegaram à oficial (SR-3, 30/12); em P9efb2f59 a A ("campo de fartura") também força o poema, e em Pa04f1e0d a 1ª afirmativa é discutível; a resolução explica a leitura da banca.
- P6fc623d9 (PUC Minas q2, D) e Paf8093b5 (PUC Minas q9, D): os dois professores chegaram à oficial, com certeza média (SR-3, 30/12); a resolução explica a leitura da banca.
- Pd2b080d9 (Unitins q33, B), Pf0dda522 (Unitins q39, D) e P1c5b534d (PUC Minas q8, A): os dois professores chegaram à oficial, com certeza média (SR-3, 30/12); em Pf0dda522 a IV fala de "sobrenome dos seus ancestrais africanos", que o texto não traz; a resolução explica a leitura da banca. P56418163 (Unespar 2024 q5, C) e P6b791c1d (UEMA 2024 q2, E): os dois professores chegaram à oficial, com certeza média; a resolução explica a leitura da banca. P1c5b534d não é texto-base-d12: o print traz o artigo citado.


Varredura "última frase" (31/12, SR-3): citação chamada de "última frase" comparada por programa com o fim do texto da prova; 48 conferidas, 3 erradas (P3e6070cb e P2e08b381 corrigidas; P39a9875a no lote P03.3-6). "×" entre palavras ("EUA × URSS") é uso normal de "contra" e fica.
Varredura "aonde" e "pois" (31/12, SR-3): 11 questões dizem que "aonde" só cabe com verbo de movimento (regra certa; o que decide é a preposição "a" pedida pelo verbo) e nenhuma chega a conclusão errada por isso; o "pois" conclusivo depois do verbo também está certo em todas. Nada a corrigir. Varredura "o narrador" em obra narrada por mulher (31/12): nenhum erro além da P4ae843fa, já corrigida.
Varredura "valor da conjunção por lista ou modo verbal" (31/12, SR-3): "pediria/viria com tal conectivo", "x + infinitivo/subjuntivo = tal valor" e "integrante = troca por isso" aparecem em P04.2, P05.1, P07.3, P09.4, P09.5 e, soltos, em outros conteúdos. Em P04.1 (já concluído) os 13 casos são de concordância e estão certos. Os demais se corrigem quando o conteúdo passar pelos lotes: P09.4 (76 e 37 casos), P07.3 (17), P05.1 (8) são os que mais têm. Nos descartes, conferir se o motivo não vale também para a certa.
Varredura "derrubado o item, sobram só X e Y" (31/12, SR-3): letras que sobram comparadas por programa com os itens de cada alternativa, nas nove matérias; 2.531 questões de itens, 133 frases, as 7 suspeitas lidas uma a uma. Só a P00a115b0 (P04.2-12) estava errada. Varredura "teste de troca que não cabe na frase" ("até cabe", "inverta e ligue com portanto"): só a P42c9ac27, já corrigida.
"A banca aceita / considera" no lugar do motivo (31/12, SR-3): é sinal de gabarito frágil. Ao chegar ao conteúdo, estas passam sempre pelo segundo professor às cegas, mesmo com certeza alta do primeiro: P274d8db7 (P04.1); P79dc7e0d, P60ca4a9a (P04.2); P82a63834 (P06.2); P5f3a4267 (P07.1); P6590c34a, P29bf9ea0 (P07.3); Pb08c46eb, P790339ab, Pd0c15c82 (P07.4); P02caec3c, P63d92a20 (P08.2); P0199c0d6 (P09.1); P8fcbd41d (P09.2); P1567874b (P09.3); P29abc03e (P10.1); P58c59c76 (P10.2); P6433066d, P21c3fe9b (P10.4); Pdee43955, P74156835 (P11.3); Pa6118fa9, Pf018cf73 (P12.2); P51656a46, Pab54c75b (P12.4); Pec0e8500, P52289eb6, P949ea6dd, Pe1eedff9, Pb356686d, Pab349a22 (P12.5). Nas outras matérias a mesma busca acha 69 em Biologia, 40 em Química, 39 em Geografia, 38 em Inglês, 34 em História, 25 em Física, 9 em Filosofia e Sociologia e 7 em Matemática (avisar à coordenação no fim de P03.3). "É verdadeira para a banca" (31/12): P949ea6dd (P12.5) também vai ao segundo professor; Pa6118fa9 já está na lista.
Mais erros para avisar no fim de P03.3: detalhe de roupa ou pose que o desenho não mostra; "esta/essa" como erro absoluto; estereótipo igualado a discriminação; "paródia da figura 1" quando a fonte indica outro autor; metade tratada como maioria; "muito diferentes" para números próximos.
- Transcrição: P75c821ff (FCM-MG 2026/2 q1), a citação de Samira Chalhub ficou colada à alternativa D; no print ela vem antes do comando. Pf215e1af, "dea leitura" na E (o print traz "de a leitura").
Letra antes do último passo (31/12, para o fim da matéria, junto com a auditoria dos lotes antigos): além das treze já listadas, letra solta com verbo em P1dfe86fe, P29faacb1, P26ae941, P1441e1f2, P33ccf877, Pef4a4a77, Pe96d3de9, Pc4f7af3a, Pca55c5af, P54279fd0, P4d340142, Pa994657f, Pf95343fa, P95279c02, P45f9692b, P576ffa6e, P5779b76b, Pb2a9430c, Pc0f9bd52. Refazer a busca nas revisadas: `[B-E] (conta|tem|diz|fala|traz|troca|cita|inverte|mostra|cai)` e letra entre parênteses, em `porque` e `conta`, fora o último passo.
- Campo de apoio (fim da matéria): P71f75092 (P01.2), `antes.formulas` traz "antes de substantivo = artigo" como regra; em "a pé" é preposição.
- Print cortado (para a coordenação, no fim de P04.1): P035e3f0 (Einstein 2027 q7, print do protótipo): a alternativa E para em "pendor acentuado", e o sublinhado do "o" não aparece em nenhuma alternativa, nem no print nem no texto. Refazer pelo PDF oficial, bloqueado nesta sessão. Pelo sentido, a B (oficial) é a única que retoma. Busca por última alternativa com aspas abertas nas nove matérias (31/12): só esta e a P8a92fa5, já registrada.
- Regra falsa "coesão sequencial exige conectivo" (31/12): conferir ao chegar em Pa58f8354, Pd0e4e26d, P120d2264 e P6ca5459d. "Que relativo retoma o nome imediatamente anterior" como regra: P3175dcda (P07.2), Pf3a25c8 (P08.1), P342158a9 (P05.1). "Antes de verbo é pronome": Pca564b4c (P07.2), e só em campo de apoio P71f75092 e Pf9f9aee8 (P01.2).
- Regra falsa "o verbo não aceita lhe" (31/12): conferir ao chegar em Pff6997f8 (P07.2, `erradas.C`); decide o sentido no trecho. `resp-falsa` (questão que pede a errada): P6590c34a, P471ccc53, P03f5ab01, Pf6a9c1c1, P1004d869, P80155240, Pa6118fa9, Pc0d25531, P1497ea08, P705bc8d5, Pc267c6c6.
- Sinal × no lugar de "contra" (31/12; o aluno pode ler "vezes"): para o fim da matéria, com a auditoria dos lotes antigos. Em P01 a P04 são 205 campos que o aluno vê, quase todos o `onde` "Alternativa × texto" de P01.2 (troca por programa: "Alternativa e texto"); nos outros, escrever "e", "contra" ou "·" conforme a frase. Fica quando a própria prova usa ×. Nos conteúdos novos o lote já tira.
- Armadilha que descreve a própria certa, sem levar a uma errada (busca por programa, 31/12; acertar na auditoria dos lotes antigos de P01.2): Pc4f7af3a, P48bdaab1, P5d2ae0b5, Pca349e24, Pb269f53f. Nas ainda não revisadas há 42, vistas no lote de cada uma.
Preconceito do personagem dito como fato (Pf23d181b, `erradas.A`, corrigida): busca por programa de 31/12 em Português, História, Filosofia e Sociologia, Geografia, Inglês e Biologia (povo ou gênero perto de adjetivo depreciativo), cerca de 90 trechos lidos; nenhum outro caso, todos dizem de quem é a ideia.
- Alerta que contesta o número do parágrafo: conferir no print ao chegar em Paecc91c (P10.5; a frase parece estar mesmo no 3º, então o alerta é falso) e P50c8490 (P05.1).
- Para a coordenação (fim de P04.2): História Pec1882ac cita "o trecho em destaque", e a transcrição mostrada ao aluno não traz a marca; conferir com o print. Em Português, nenhuma (as da UECE mostram o print).

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

7 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 5. Anuladas 2: `P9efb2f59`, `P9e46b252`. Fora do ar até o print ser refeito: `P035e3f0`. Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.

## Prints sem o texto (coordenação, 31/12/2026)

`P996fe42` (Fatec 2017 q53) aparece agora escrita, com o poema de Camilo Pessanha que faltava no print. `P7ee3116` (Fatec 2019 q54) saiu do ar até
o print ser refeito com o caderno: falta o excerto com que as alternativas são comparadas.

Varredura "sentido de dicionário" como sinônimo de literal (31/12, SR-3): o sentido figurado também está no dicionário; o que o define é afastar-se do literal. Corrigidas P2c96e244 (P01.2) e Pf1c764d2 (P02.2), já publicadas; em P05.2 se corrige nos lotes. Conferir ao chegar em P06.1 (Pf4ed647, P2bfc3a6a, P675d48a3, P37b980c4, Pb69670cb, P2d1bf76e), P10.4 P13e12fa2, P11.3 P98d53c6f e P12.3 P7281ff56. Varredura "alerta diz que a imagem não traz o texto", nas nove matérias: 9 avisos; ver no print em P05.2 P2572656 (já falso, sai no lote 1) e P10.5 P2d6face4.
- Pca5faab8 (UEA SIS III 2021 q4, D): dois professores às cegas marcaram A (31/12, SR-3), lendo "diabruras" como literal; mantida porque Dicio e Infopédia registram "travessura" como sentido figurado de "diabrura" (o próprio é "coisa do diabo"), o que faz da D a única certa. Letra conferida com as vizinhas da mesma prova. P7694627c (UERJ 2023 q5, D) e Pb5c026a5 (UFPR 2023 q38, E): o segundo professor chegou à oficial.
Varredura "mesmo oposto, logo sinônimas", "quase oposto", "a certa e a última" e "a banca lê" (31/12, SR-3): busca por programa de P01 a P05.1, 12 trechos lidos; os errados (Pcf9da0b3, Pbb0e58da, Pe5f88260, Pbddde95d) estão nos lotes 11 e 12 de P05.1, já com a correção escrita; os demais estão certos. P60ca4a9a está anulada.
- "Sujeito é quem pratica a ação" como regra (31/12, SR-3): Pd50af532 (P04.2, `pista`) corrigida; conferir ao chegar em P07edcbd1 (P07.2, `armadilha`). Nas de voz verbal (P10.5) a frase está certa. P49df2716 (Unicamp 2024 q1, B): o segundo professor chegou à oficial.
- Para a coordenação (fim de P05.1): "ver em texto" de cerca de 200 questões da UERJ e da Fatec termina com o número da questão solto ("monossemia / 02", Pa7775b08); a limpeza de `app/src/logica/textoDoPrint.ts` só tira o número do começo. O print está certo.
- P93149ca1 (UFPR 2024 q55, A): dois professores às cegas chegaram à oficial, com certeza baixa e média, e o auditor marcou E; fica com ressalva no `alerta` (SR-3, 31/12), por causa do "que", que também retoma pessoa; a resolução explica por que a E é mais fraca.
Varredura "aposto é o trecho entre vírgulas" (31/12, SR-3): 9 trechos visíveis lidos; nos já revisados (P04.2) a frase está certa. Conferir em P08.2 Pc22356b1 e P09.5 P5ab9fe1f, que concluem só pela vírgula.
Varredura "ruminar", "explica a anterior" e adjetivo + advérbio em -mente (31/12, SR-3): os trechos já revisados estão certos; nada a corrigir.
Varreduras de 31/12 (SR-3): "o print" no texto do aluno (6 corrigidas em P01.2 e P04.1: "imagem da prova"); denotativo como "de dicionário" (P1db6e224 corrigida); tradução colada com "é" ("“Visto que” é porque"), corrigidas P64759565 e Pacef573d; "linguagem simples" em texto com palavra rara: nenhuma errada nos já revisados.
Varredura "é figurado/é literal sem motivo" nas `erradas` e exemplo nosso com `onde` "Texto" (31/12, SR-3): P01 a P05.1 sem erro (as 21 contas sem aspas descrevem imagem ou forma).
- Alerta velho "a imagem da prova traz só o comando" (31/12, SR-3): ver no print se já traz o texto ao chegar em P05.3 Pa9968ef, P05.4 Pf387c35 e P558ee20, P07.3 Pffef164 e P11.4 P996fe42 (esta já aparece escrita, com o poema); P05.2 Pc397fe0 sai no lote 5.
- P509f75a0 (UNIRG 2022/2 q6, D): os dois professores chegaram à oficial, com certeza média (SR-3, 31/12); a resolução explica por que a B é mais fraca, com ressalva no `alerta`. P4f6eedd5 (UFAM 2021 PSC 3 q1, C): os dois chegaram à oficial; o 3º item é discutível, mas os itens 1, 4 e 5 bastam.
- Pb65050f0 (UFRR 2025 q2, A) e P42c23e69 (FMJ 2026 q1, C): os dois professores chegaram à oficial (SR-3, 31/12), com certeza média de um deles; a resolução explica o ponto discutível.
- "A banca considera / lê / aceita" no `alerta` (31/12, SR-3), para o segundo professor às cegas ao chegar: P1c725250 (P07.1), P412ef7f6 (P07.4), P61659fe2 (P08.2), Pfa1c5157 (P08.3), P8fcbd41d (P09.2), P6b0de6c9 (P09.4), P662ddbaa (P10.5), P56ae2c5b (P11.2), Pe20cf3d6 e P99c320e9 (P11.3), P2bdcdbb3 (P11.5), Pc74c08a5 (P12.1), Pca7bff31 e P24c2f49f (P12.3), P3118ba74 (P12.4), P7db7b109 e Pe175e161 (P12.5). Nos já revisados, as de P01 a P04 passaram pelos dois professores.
- P2352cfa6 (Unitins 2024/2 q36, A) e P081d6272 (Unifor 2027/1 q45, D): os dois professores chegaram à oficial, com certeza média (SR-3, 31/12). Na P2352cfa6 o print não mostra os "termos em destaque" do comando: refazer o print pelo caderno, se houver destaque (para a coordenação, no fim de P05.2).
Varredura "o único verso/trecho" na `pista` e "perde a graça" na `checagem` (31/12, SR-3): P01 a P05.2, 13 lidas; só a Pd91a71a9 e a P0c09d112 estavam erradas, corrigidas no lote.
- Varredura "`pista` que cita só os itens da certa" (31/12, SR-3), nas nove matérias: 8 lidas; entrega a resposta só a Matemática P21fdf9e7 (M16.2: "na I, recupere z1 e z2; nas outras, procure um par que cumpra as hipóteses", o que diz que só a I vale). Para a coordenação, no fim de P05.2. Conferir ao chegar em P10.1 P90635394.
- P6917334 (Unesp 2024-2 q6, C): os dois professores chegaram à oficial, com certeza média (SR-3, 31/12); a resolução explica por que a A é mais fraca.
- P6d30281a (Anhembi Morumbi 2022 q5, E): "de boca cheia" = com orgulho é uso comum no Brasil; não achado em dicionário aberto (a Infopédia só traz "dizer à boca cheia" = publicamente). A leitura sai do texto ("alardear o seu garbo") e bate com a oficial.
- P1ee544c2 (P05.3): a transcrição embaralha as letras e não tem as alternativas em campo próprio; o aluno vê a imagem. Varredura "a frase seguinte/anterior", "logo depois" na `checagem` (31/12, SR-3): P01 a P05.2, cerca de 90 lidas, nenhuma com erro à vista; a posição foi conferida no print pelos auditores.
Varredura "o mais forte vem depois do mas / não X, mas Y" (31/12, SR-3): P7db3120c (P01.2, `armadilha`) corrigida; Peb6dcebb no lote 2 de P05.3.
- Pda4203d8 (ENEM 2020 q19, C): dois de três professores às cegas chegaram à oficial (o segundo marcou B) (SR-3, 31/12); letra conferida em Descomplica e Anglo; fica com ressalva no `alerta`. P8406d77f (ENEM 2020 q9, A) e P20003939 (ENEM 2024 q11, E): os dois professores chegaram à oficial.
- P94f4e26a (Acafe 2025 q6, B): os dois professores chegaram à oficial, com certeza média e baixa (SR-3, 31/12), por causa da A; fica com ressalva no `alerta`. P34790f42 (UPE SSA3 2026 q2, E): os dois chegaram à oficial.
- Pa2679eb4 (Acafe 2025 inverno q6, C) e P73feb951 (UnirG 2020/1 q6, A): os dois professores chegaram à oficial (SR-3, 31/12); a primeira com certeza média e ressalva no `alerta`.
Varredura "voz passiva = a frase começa por quem recebe a ação" (31/12, SR-3): a posição não define; corrigida a P0868a3d4 (P04.2, nota). Teste das dicas publicadas (regra de 31/12): 15 partes de 120 em `trabalho/dicas/`; parte 1 gravada (64 de 120 reescritas e conferidas).
- P0c439a8a (Unitins 2023/2 q35, A) e P51a0b358 (FMJ 2027 q7, B): os dois professores chegaram à oficial (SR-3, 31/12). Na P0c439a8a a 2ª afirmação fala em "segunda pessoa do caso reto" e o texto não traz "tu"; a A é a única sequência que acerta os outros cinco itens; ressalva no `alerta`.
Ordem (coordenação, 31/12): as partes 3 a 15 do teste das dicas publicadas ficam para depois de zerar as questões sem super revisão; a parte 2 termina.
Lotes que não tinham chegado ao site (achado de 31/12, 05h30): P04.2-7, P04.2-9 e P05.4-6 estavam no controle como gravados, mas o `sr3.py aplica` parou por causa de uma frase mudada por outra sessão e nada entrou. Gravados agora (218 correções) e conferidos no site gerado. O `grava.sh` passou a parar com aviso e a comparar o site com o lote (`nosite.py`); conferidos os 135 lotes com `final.json`: nenhum outro faltando. O aluno leigo relê as falhas desses três.
- Pff9d13a6 (FCM-MG 2023/2 q2, A), P811bae63 (UFSM 2024 q23, E), Pdc4c051b (Fempar 2026 q9, C) e P1619b7e0 (Unitins 2020/1 q38, E): os dois professores chegaram à oficial (SR-3, 31/12), a maioria com certeza média; a resolução explica o ponto discutível. Print da P1619b7e0 sem o "destaque" dos verbos de que fala a III (para a coordenação).
- Pa2c5401c (ENEM 2021 q41, D): dois de três professores às cegas chegaram à oficial (o segundo marcou C); o terceiro avisou que tinha lembrança vaga da letra, mas a justificativa sai do texto (1º verso e fecho) e bate com Descomplica e Assaad, que publicam D; mantida com ressalva no `alerta` (SR-3, 31/12). P60da47bf (UFPR 2021 q9, B): os dois professores chegaram à oficial.
Varredura "de dicionário" como sinônimo de literal, segunda volta (31/12, SR-3): agora também em `antes` e `essencial`; 13 questões de P01 a P05 corrigidas. Fica onde a prova traz um verbete.
Varredura "passo N" citado fora dos passos (31/12, SR-3), nas nove matérias: cerca de 60 lidas, comparadas com o passo; só a P2f0afb16 (P05.4) estava errada, corrigida no lote.
- Print da P704392f2 (UEMA PAES 2026 q4): meia linha do texto introdutório repetida (para a coordenação).
Varredura "comparação exige conectivo" (31/12, SR-3), nas questões de Português: a frase é falsa como regra ("parece", "é maior que" também comparam). P06.1 Pd0e4e26d e P72c63bdf vão no lote 4; conferir ao chegar em P09.4 Pd083131e e P12.5 P120d2264. "Parágrafo anterior/seguinte" na checagem: 20 lidas, sem erro à vista.
- P63008e79 (UFU 2025 q53, A): os dois professores às cegas chegaram à oficial, com certeza média (SR-3, 31/12); a D disputa por "nova era", mas o texto fala em "capítulos" e não sustenta ruptura.
Transcrição (31/12, SR-3): na Pf5b95e48 a E traz colado o enunciado da questão seguinte; na P28433228 a E termina com o link da imagem (para a coordenação).
- P991f680d (P06.1, B): os dois professores às cegas chegaram à oficial, com certeza média (SR-3, 31/12); o assíndeto da C existe no trecho, e a resolução explica por que ele não é o que a C descreve.
Varredura "antítese = opostos na mesma frase" (31/12, SR-3): os opostos podem estar em frases ou versos diferentes. Corrigidas P61ea787b (P02.3) e P811754e2 (P04.4); conferir no lote Pae8fd1b8 e Pcf2bf6a9 (P06.2). "Do dicionário" como literal: faltava a Pc937c585 (P01.2), corrigida.
Varredura "letra antes do último passo" em P01 a P05 (31/12, SR-3): achadas por programa e corrigidas P2118aaac (P03.1), P9a1c1947 e P56bd4868 (P01.2).
Varredura de termo ofensivo ("mais favelado") e de "expressão popular" sem fonte (31/12, SR-3): só a armadilha da P7af7153d (P06.1) ofendia, corrigida no lote 8; nas outras, "favelado" é a palavra da própria Carolina Maria de Jesus ou o nome do grupo no texto. As expressões chamadas de populares em P01 a P05 são registradas de uso corrente.
- P06.2: Pac82a898, Pdbf9f996 e Pfd7a4600 são a mesma questão (UEA 2025); Pceb45e2a (Einstein) e P7def962 (Santa Casa) só têm as mesmas figuras nas alternativas, não são repetidas.
- P528aa411 (P06.2, A): os dois professores às cegas chegaram à oficial, um com certeza média e o outro baixa (SR-3, 31/12). Ponto discutível: a III chama de antítese o que a tira só deixa pressuposto (a lealdade do cão). Fica com ressalva visível no `alerta`. Pfa97e375 (P06.2, C): os dois chegaram à oficial, com certeza média.
- P4065093d (P06.1, C): os versos do comando atribuídos a "O operário em construção" não foram achados na busca; a resolução cita só o que a prova traz (só registro, SR-3, 31/12).
Varredura "pleonasmo = repetição à toa" (31/12, SR-3): pode ser de propósito, para reforçar. Corrigidas P5e74fc4 (P03.3) e Pad337701 (P05.2); conferir no lote Pa7ab2ea e P2c0af68d (P06.2).
Varredura "o print", segunda volta (31/12, SR-3): agora também em `alerta`, `antes`, `essencial` e `caminhos`; 11 questões de P01 a P05 corrigidas. De P06.2 em diante sai no lote (cerca de 45).
- P1d81378 (B) e P506f37e1 (A), P06.2: os dois professores às cegas chegaram à oficial (o segundo com certeza alta), SR-3, 31/12.
"A banca chama de…" no lugar do motivo (31/12, SR-3): ao chegar, segundo professor às cegas também em P0959d706 e Pf3869bae (P06.2), P476a392d (P06.3), P25d65c0e (P08.3) e Pa29aef12 (P09.4). As de P01 a P06.1 já passaram pelo auditor.
- Pf3869bae (P06.2, Unicamp 2021 q10, A): dois de três professores às cegas chegaram à oficial (o primeiro marcou C); mantida com ressalva no `alerta` (SR-3, 31/12): o som do trem está só no ritmo do verso repetido. P74219026 (A): os dois chegaram à oficial.
- Pf3869bae: com o auditor, as leituras às cegas ficaram 2 a 2 (C, A, A, C). Mantida porque a C põe a alusão na expectativa de vida, que o texto diz às claras, com número. Apoio externo à oficial A: Daniela Guedes (Literafro/UFMG) chama "tem gente com fome" de onomatopeia do trem (visto no resumo da busca).
- P2d40e6fc (P06.2): "sinagoga" = cabeça vem do contexto ("me bota isso na cabeça"); a busca não achou dicionário; a nota diz "aqui".
- Leigo t=2 de P06.2-1 (7 questões): a primeira leitura não valeu (abriu a tentativa anterior); refeita por outro aluno, sem falhas (31/12).
- P9f722886 (P06.2, Mackenzie, D): os dois professores às cegas chegaram à oficial, com certeza média; a definição de apóstrofe da afirmação II ("elementos não humanos") é incompleta, e isso fica no `alerta` (SR-3, 31/12).
Varredura "ironia não tem marca" (31/12, SR-3): regra falsa, porque aspas e negrito podem marcar a ironia. Corrigida Pfddef24 (P02.3); P9d95463a e Pf49f3f6b (P06.2) vão no lote 8.
- Pb4c5c4c0 (B) e Pb2efb20d (D), P06.2: os dois professores às cegas chegaram à oficial, com certeza média (SR-3, 31/12). Ressalva visível: na Pb4c5c4c0 o item 3 ("não quer definir") é discutível, mas não muda a letra; na Pb2efb20d "doce" e "salgado" também são metáfora.
- P0959d706 (D), Pe970146b (A), Pff10eaf9 (D) e P82a63834 (E), P06.2: os dois professores às cegas chegaram à oficial (SR-3, 31/12). Ressalva visível em Pff10eaf9 (ironia e hipérbole dependem de interpretação), P0959d706 ("paradoxo" em sentido amplo) e Pe970146b.
- P9968c26b (P06.2, Unespar 2026 q15, oficial B): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram A; gabarito conferido no edital.
- Pe00e4e52 (P06.2, UNEMAT 2023/2 q33, A): dois de três professores às cegas chegaram à oficial (o primeiro marcou D), com certeza baixa; mantida, com a ressalva no passo e na resposta (SR-3, 31/12).
Alertas x passos (31/12, SR-3): o aluno não vê o `alerta`. Conferidas as questões de P01 a P06.2 com alerta de ponto discutível ou erro da prova: a ressalva está no passo, na resposta ou na alternativa; faltavam P2fff7cec (idade de Álvares de Azevedo) e P39650422 (século de Michelangelo), corrigidas.
- P2f797d39 (P06.3, UECE 2024, D): os dois professores às cegas chegaram à oficial, com certeza média; o pleonasmo (A) é o distrator forte, e isso vai no passo (SR-3, 31/12). A transcrição não traz o negrito de "mas sim variável" (para a coordenação).
- P2944a113 (P06.3, Fuvest 2027 q6, oficial E): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram A; nenhum fato do poema prova a oficial.
- P473df78f (P06.3, URCA 2024.2 q93, oficial A): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram B; nenhum fato do verso prova a oficial.
- Peb92d285 (P06.3, UEMA 2022 q9, A): os dois professores às cegas chegaram à oficial (certeza média); "profético" vale pelo tom bíblico de promessa, e isso vai no passo (SR-3, 31/12).
- P8e4105a5 (P06.3, UVA 2026.1 q2, oficial A): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram B; a anadiplose da oficial não se confirma na frase.
- Pfb341f53 (P06.3, UNIRG 2024/2 q15, C): os dois professores às cegas chegaram à oficial, com certeza média; a repetição de palavras, que é o que mais se nota, não está entre as opções, e isso vai no passo (SR-3, 31/12).
- P11236429 (P06.3, UEL 2025 q40, oficial C): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores e o auditor, às cegas, marcaram E; a II só é falsa se "nas três primeiras estrofes" quiser dizer "em cada uma".

- P476a392d (P06.3, D) e P48da3d8c (P06.4, UFU 2024 q60, A): os dois professores às cegas chegaram à oficial (SR-3, 31/12). Na P48da3d8c a contagem decide: rimas pobres são 3 de 6, e a D cai; na A só há um par toante, e isso vai no passo. Na P476a392d "trocadilho" vale em sentido amplo (jogo de palavras), dito no passo.
- P1d77848c (P07.1, UNIRG Medicina 2023/2 q4, oficial B): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram A; "até" = "inclusive" não é preposição.
- P5f3a4267 (P07.1, UDESC 2024.1 q41, oficial C): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram A, e a 2ª afirmação, dada como V na oficial, é falsa (o -er já está em "conhecer").
- P321659fd (P07.1, UDESC 2026.1 q38, oficial C): ANULADA pelo Aprendice (SR-3, 31/12). Duas certas: a B também se sustenta (as quatro palavras são paroxítonas); os dois professores às cegas marcaram B.
Regras falsas de classe de palavra (31/12, SR-3), para conferir ao chegar: "artigo só acompanha substantivo" (P7e0dc85 e Pd8062d3, P07.2; P0e9508eb, P07.4; "adjunto adnominal só acompanha substantivo", Pe5ffb28b, P08.2); "antes de verbo o a é preposição" (Pd18f488b, P07.2; pode ser pronome: "a apresentei"); "se o a vira o, era artigo" (o pronome também vira "o": P7876893e, P07.2); "em adjetivo composto só o último varia" (há surdos-mudos); "só o advérbio não flexiona". Nas já revisadas (P01 a P06) não aparecem.
- P6932f6b3 (UECE 2024.1 q10, P07.4), mantida em B (SR-3, 31/12): às cegas, A (média), B (média) e B (auditor); "metaforizar" e "metaforizada" existem, então o des- entrou por último. Pf375be33 (C) e Pd8571326 (A), P07.4: os três às cegas na oficial, com a ressalva dita ao aluno no passo e na resposta. P4d4cf3a5 (E, P07.3) e Pf1d252ef (A, P07.3): idem.
- "Não existe artigo antes de pronome de tratamento" (31/12, SR-3): falso (a senhora, a senhorita). Conferir ao chegar em P936f204 (P10.2). "Adjunto adnominal só acompanha substantivo": Pa5b3d396 (P08.3).
- Número de linha da resolução diferente do da prova (31/12, SR-3): Pf3a25c8 (P08.1, sai no lote). Varredura por programa nas de comando com linhas: conferir P0dd63f3c e Pb641b438 ao chegar em P10.5.
- "Só o mais-que-perfeito marca anterioridade" (31/12, SR-3): falso, o perfeito também marca. Conferir ao chegar em P5c7363f6 e P4cd05789 (P10.5). "Condição exige hipótese, com se e subjuntivo": P7a31438 (P09.1).
- "Aonde só com verbo de movimento" (31/12, SR-3): decide a preposição "a" que o verbo pede (chegar a, ir a). Conferir ao chegar em Pe3a458c8 (P10.1), Pffc4c289, Pbb635f00 e P1e5bb34b (P10.2). Item de I a V que não aparece em nenhum passo: Pd3b2a6d7 (P08.4, falta a IV). "O relativo retoma o nome imediatamente anterior" dado como regra: Pf3a25c8 (P08.1).
- P888a1ba3 (B) e P67d1976d (E), P07.1: os dois professores às cegas chegaram à oficial (SR-3, 31/12). Na P888a1ba3 a 5ª proposição depende do livro; o passo diz isso com todas as letras (31/12: a releitura do leigo travou aqui; a web não traz fonte sobre os temas do livro).
- P39829085 (P07.1, UFT 2022.1 q5, oficial C): ANULADA pelo Aprendice (SR-3, 31/12). Os dois professores às cegas marcaram A; "Assim" = "desse jeito", e não conclusão.
- P5307102f (P07.1, UFSM 2024 q25, C) e P1c725250 (P07.1, UFSM 2026 q45, A): os dois professores às cegas chegaram à oficial (SR-3, 31/12). Na P5307102f a III vale se "sempre" for lido como advérbio de tempo em sentido amplo; o passo diz isso. P030417fb (P07.1, UFRR 2026 q5): só há gabarito preliminar (D); os dois professores às cegas chegaram à D, como manda a regra do preliminar.
- P6590c34a (UDESC 2023.2 q38, P07.3): ANULADA (SR-3, 31/12). Pede a incorreta, e a A (oficial) e a D são as duas falsas; às cegas: A com certeza baixa, D, D.
- P29bf9ea0 (Unitins 2021/1 q33, P07.3): ANULADA (SR-3, 31/12). Dois professores às cegas em C com certeza alta; a oficial D aceita a I, que o cartaz não sustenta.
- Pe5823603 (PUCRS 2022 q26, P07.3): ANULADA (SR-3, 31/12). Dois professores às cegas em D (certeza baixa e média); a oficial B depende de ler “concretização” como fato já acontecido.
- P353b7f79 (UFSM 2023 q60, P07.3): ANULADA (SR-3, 31/12). Dois professores às cegas em E, com certeza média; a oficial B depende de medir o apagar, que não está no trecho citado.
- Peb2b74c9 (UECE 2022.2 q19, P07.4): ANULADA (SR-3, 31/12). Nenhuma alternativa inteiramente certa; dois professores às cegas em A com certeza baixa; a oficial D chama de aglutinação e de síncope o que é perda no final (apócope).
- P92561b2b (UFRR 2024 q1, P07.4): ANULADA (SR-3, 31/12). Dois professores às cegas em D (média e alta); a oficial B, aglutinação, não mostra a perda de som que o nome pede. P412ef7f6 (Unitins 2022/1 q33, P07.4): mantida em B; os dois às cegas na oficial, com a ressalva dita ao aluno.
- P790339ab (UFAM PSC 3 2022 q5, P07.4): ANULADA (SR-3, 31/12). Pede a incorreta, e B (oficial) e E são as duas incorretas; às cegas: E, B, B, os três dizendo que as duas se defendem. P34f77b18 (URCA 2025.2 q103, P07.4): mantida em A; dois às cegas na oficial com certeza média.
- Pb08c46eb (PUC Minas Med 2023/1 q10, P07.4): ANULADA (SR-3, 31/12). Só a II é verdadeira e não há essa alternativa; dois professores às cegas em B, com certeza baixa. Mantidas do mesmo lote, com a ressalva dita ao aluno: Pd0c15c82 (E), P03ddc5df (D) e P0f64c16f (B), todas com os dois às cegas na oficial. Transcrição: em P0f64c16f o texto traz "E ele for" e a imagem, "E ele flor".
- P168a9b4d (Unitins 2022/1 Medicina q35, P08.1): ANULADA (SR-3, 31/12). Dois professores às cegas em C (certeza média e baixa); C e D dependem de como se lê "protege os omissos" na afirmação I. Mantidas de P08.1, com a ressalva dita ao aluno: P4c317881 (A), Pbee6b4d (A), P10908775 (A) e Pb2f84ba3 (D); de P07.5, P72d7b23a (B).
Regras falsas (31/12, SR-3), também para conferir ao chegar: "se cabe um substantivo no lugar, a palavra é substantivo"; "antes de infinitivo o a só pode ser preposição"; trocar "ainda está" por "continua" para provar advérbio.
- P08.2, mantidas com a ressalva dita ao aluno (SR-3, 31/12), todas com dois professores às cegas na oficial: Pf8465fe0 (D) e Pa26662c2 (A), "lhe" de posse, que umas gramáticas chamam de objeto indireto e outras de adjunto adnominal; P9464020f (C); P02caec3c (A), a II é discutível e a IV é falsa com certeza; P63d92a20 (B), a II é imprecisa e a III é falsa com certeza; P61659fe2 (A), "os" retoma "os seus membros".
- Pfa1c5157 (UTFPR 2026 verão q6, P08.3): ANULADA (SR-3, 31/12). Oficial D (objeto direto de fitam); dois professores às cegas em A, com certeza baixa; a vírgula separa o verbo da expressão e mais de uma leitura se defende.
Regras falsas de função sintática (31/12, SR-3), procuradas em P01.1 a P08.4 e só achadas nos lotes em correção: "sujeito paciente só existe na voz passiva"; "predicativo exige verbo de ligação" (há predicativo do objeto e na voz passiva); "complemento nominal sempre tem preposição" (o pronome átono pode fazer esse papel); "adjetivo + preposição + termo é sempre complemento nominal"; "o pronome a só substitui objeto direto"; "tire o termo e a frase continua completa" como prova de vocativo ou aposto (adjunto também sai); "termo entre vírgulas" como definição de aposto. Conferir ao chegar em P360657c (P10.1), que diz "o sujeito concorda com o verbo" (é o verbo que concorda com o sujeito) e em P56a35fb (P09.2).
- P08.4, mantidas com a ressalva dita ao aluno (SR-3, 31/12), com dois professores às cegas na oficial: P0fd12c5b (UECE 2022 q8, C): a rigor o item III é voz passiva, a C sai porque I e II são falsas; P25e7edc (Einstein 2027 q5, E); Pacbad98f (UFT 2023 q8, C); Pd3b2a6d7 (E, sem afirmativa IV); P2ac4cca7 (UEMA 2022 q10, C).
- Segundo professor já feito (31/12) nas de P09.1, P09.2, P09.3 e P09.4 que dependiam da leitura da banca; todas na oficial, menos Pa30da85d (UEMG 2024 q3, P09.4): oficial A (causal), segundo professor em B (condicional), as duas defensáveis; falta o primeiro. P9d2e2766 (Unitins 2025 q37): na oficial D, com certeza baixa (o "deles" sem antecedente no trecho).
- Para o fim da matéria (31/12, SR-3): em P01.2 (e 1 em P01.1), cerca de 65 passos citam letra antes do último ("É a base da C", "B e E erram..."), porque são de antes da regra; conferir junto com a passada do auditor nos lotes antigos.
- P09.1, mantidas com a ressalva dita ao aluno (SR-3, 31/12), dois professores às cegas na oficial: Pba3b443 (Famema 2022 q1, E), P138303c6 (UNIRG 2021 q5, A), P7a998496 (Unitins 2023 q41, B), P0199c0d6 (Unitins 2021 q35, D), P3fb24164 (URCA 2023 q98, D) e o trio da UEA 2025 q30 (alternativa × consequência).
- Dicas de P04.2 e P05.1 que oferecem a lista de sentidos com a certa dentro (rever primeiro, no teste das dicas publicadas): Pcfb01e1, Pe6439b04, P04171a5c, Pb67d0124, Pe7b22dca, P42c9ac27 (P04.2) e Pc9749c57 (P05.1).
- P09.3, mantidas com a ressalva dita ao aluno (SR-3, 31/12), dois às cegas na oficial: Pd983e4b (Unesp 2015 q4, C), Pbe78587e (Unitins 2023 q40, B), P1567874b (Unicentro 2022 q5, B; a IV é discutível), Pbd7a066a (Unitins 2024 q33, A), P8548c613 (URCA 2025 q92, C), P6f5bd809 (UEL 2026 q20, D). Para a coordenação: a UEL 2026 pode ter tido fase única, e o banco diz "1ª fase" (só resumo de busca, não confirmado).
- P09.4, mantidas com a ressalva dita ao aluno (SR-3, 31/12), dois às cegas na oficial: Pe7445b41 (Einstein 2021 q8, A), Pa29aef12 (São Camilo 2023 q3, B) e P06f1dc8f (UEA 2025 q5, E): "enquanto" é de tempo, fora das opções; proporção é a que cabe.
- Pa30da85d (UEMG 2024 q3, P09.4): ANULADA (SR-3, 31/12). Oficial A (causal); dois professores às cegas em B (condicional), com certeza baixa; as duas se defendem.
- Pf7c5bfb4 (UEMA 2020 q3, P09.5): ANULADA (SR-3, 31/12). Oficial A (oposição); dois professores às cegas em B (condição), certezas média e baixa.
- P09.4: P16498cf5 (Fuvest 2020 q45, A), P5c5bec96 (Unifesp 2022 q11, D) e Pe65a3ca2 (UECE 2022 q7, C) mantidas com a ressalva dita ao aluno; dois às cegas na oficial.
- Segundo professor já feito (31/12) em P09.5, P10.1 e P10.2. Divergem da oficial, esperando o primeiro: Pf7c5bfb4 (UEMA 2020 q3, P09.5: oficial A, segundo em B, certeza baixa) e Pd573bc25 (PUCPR 2025 q1, P10.1: oficial C, segundo em A, certeza baixa). Na oficial, mas com outra alternativa forte: Pae752153 (P10.1: A e E também certas pela norma), P58c59c76 (P10.2: A), Pfc7e7bec (P10.1: C), P29abc03e (P10.1: D), P03f5ab01 (P10.2: D), P926db462 (P10.2: D).
- Segundo professor já feito (31/12) nas de P09.5, P10.3 e P10.4, todas na oficial: P3dc8c4d (C) e P9a9d4215 (C; rival D), P09.5; P058f0e5e (C) e Pd90fb03e (D), P10.3; Pf6a9c1c1 (A), P237cd376 (A, média), Pc56a1298 (D), Pf83944f7 (E, média; rival B), P350c1868 (E, baixa; rival B) e Pee7ebaca (E), P10.4. Só Pf83944f7 e P350c1868 dependem de a vírgula ser obrigatória ou recomendada.
- P09.4, mantidas com a ressalva dita ao aluno (SR-3, 31/12): P9d2e2766 (Unitins 2025 q37, D: dois de três às cegas na oficial, o auditor em B; "deles" sem antecedente no trecho), P6b0de6c9 (FMJ 2025 q2, B), P2d642508 (Unitins 2025 q33, B), Pbbd3645d (UFRR 2026 q8, D, só preliminar), Pe9ada4bf (UEG 2026 q10, A), Pb7630586 (UFT 2023 q3, D, só provisório), P92ca0805 (UNIRG 2027 q4, B, gabarito do Aprendice), Pf9dc9932 (UFPR 2024 q60, A), P94bbf871 (Unifesp 2025 q4, A), Pbc3dc571 (Unitins 2026 q40, A).
- P09.5, mantidas com a ressalva dita ao aluno (SR-3, 31/12), dois às cegas na oficial: P3dc8c4d (Famema 2022 q4, C), Pceff9886 (Fempar 2027 q1, E), Pb393c286 (UFJF 2023 q3, A), Pe843ed5a (UNIRG 2026 q6, C), P9a9d4215 (UNIRG 2022 q4, C).
- Pd573bc25 (PUCPR 2025 q1, P10.1): ANULADA (SR-3, 31/12). Oficial C; dois professores às cegas em A (certezas média e baixa); as duas se defendem.
- P10.1, mantidas com a ressalva dita ao aluno (SR-3, 31/12), dois às cegas na oficial: P23ac9507 (Acafe 2022 q6, C, só preliminar), P05b68427 (Acafe 2022 q7, A, só preliminar), P471ccc53 (UDESC 2023 q49, B) e Pe61d4293 (UECE 2025 q6, B; rival A).
- Pae752153 (URCA 2025.2 q37, P10.1): ANULADA (SR-3, 31/12). Os dois às cegas marcaram a oficial C, mas disseram que A e E também estão corretas pela norma: mais de uma resposta certa (regra da coordenação).
