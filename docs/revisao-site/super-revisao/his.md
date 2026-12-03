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

CONTINUAR DE: H01.2 (2 lotes; professor e leigo em curso). H01.1 fechado.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) | Tela |
|---|---|---|---|---|---|---|---|
| H01.1 | 54 | 4 | 75 em 42 questões (+ 8 nas tentativas 2 do leigo, + 2 da tela) | 6/27/12 (professor) | — (as 54 batem; 3 com segundo professor) | 34 / 18 (+1 sem acerto: P4c116c6c; +1 texto-base-d12: P98e5918b) | feito (abaixo) |

## Gabaritos para a coordenação (anular / errata)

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
- P86995d55 e P9d2b6d00 (H01.1): linha de lixo "AA" depois do número da questão.
- Não procedem (registrados no jsonl como "para a coordenação" por engano do corretor): P33d35acd, Paef22cf0,
  Pacf48244, P3865415b — `~~texto~~` é a marca do itálico da prova, não tachado.

## Para a coordenação
- P4c116c6c (H01.1, gabarito A, sem suspeita): aluno leigo sem acerto após 3 tentativas (marcou A, mas pede a ligação
  entre a mudança de clima e a peste da alternativa A, que é conhecimento de História pedido pelo comando).
- P98e5918b (H01.1, texto-base-d12): a afirmativa III depende de outro trecho do ensaio de Ginzburg, que a questão não
  mostra; sem rodadas extras.
- Tela (H01.1): em 390 px o print de P86995d55 fica numa caixa de altura fixa com rolagem interna (gravidade baixa);
  a lista de questões do conteúdo não foi percorrida (o crítico não achou a rota; `#/m/his/escada/H01.1` abre a capa).

## Crítico de tela
- H01.1 (03/12): P86995d55, P14d028f2, Peca4dcb4 em 390 e 1280 px, claro e escuro, letra errada marcada, 4 blocos e
  "outras erradas" abertos: sem rolagem lateral, sem erro no console. Achados: P14d028f2 e Peca4dcb4 (DADO, acima);
  P86995d55 `erradas.D/E` confusas (corrigidas, professor novo conferiu); caixa do print em 390 px (acima).

## Pendências do dono
