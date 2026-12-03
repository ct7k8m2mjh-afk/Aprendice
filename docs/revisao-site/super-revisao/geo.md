# Super revisão — Geografia (SR-6)

Protocolo: `PROTOCOLO.md` e `FLUXO-NOVO.md`. Agentes: `instrucoes-agentes-sr2.md` (Geografia = resolução em TEXTO).
Ferramentas: `ferramentas/resolucoes/sr3.py` (`subs geo`, `lote geo <sub> <k>`, `aplica`, `final`, `registra`),
`ferramentas/resolucoes/leigo.py` (aluno leigo), `ferramentas/super-revisao/checa.py` (programa, 100% das questões).
Achados: `geo-achados.jsonl`. Arquivos de trabalho (fora do git): `trabalho/`. Questões revisadas: `geo-revisadas.json`.

Total: 2.685 questões com resolução em 75 conteúdos (G01.1 … G13.2), na ordem de `sr3.py subs geo`; dentro do
conteúdo: ENEM, provas-alvo, demais; nível básico → avançado.
Ciclo por lote (até 15): programa → professor (modelo padrão) + aluno leigo (haiku) em paralelo → segundo professor
só com sinal de risco → corretor (aplica --seco) → professor novo → aplica final → leigo novo nas que falharam (até 3
tentativas; depois, prova com leigo sonnet: acertou = "leigo-limite") → registro e commit. Crítico de tela (sonnet)
por conteúdo.

Programa em toda a matéria (03/12): 2.687 questões, 87 com aviso: seta-corresponde 88, campo-oculto 7, erradas 3,
conta 1 (corrigidos lote a lote).

CONTINUAR DE: G01.2 (lotes 1 a 3 em curso); G01.1 feito, falta só o crítico de tela.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| G01.1 | 48 | 4 | 105 | 0/30/74 | — | 19 / 19 (+10 leigo-limite) |

## Gabaritos para a coordenação

## Texto da questão para a coordenação (DADO)
- P63bf1f6d (G01.1): alternativa E com o texto da rosa dos ventos colado ("N NE ENE ... NNW = North-northwest"); o certo é só "Sudoeste e Sul-sudoeste."
- Pb6a86179 e Pf4285800 (G01.1): alternativas sem campo próprio (só dentro do texto da prova) e comando com uma palavra por linha.
- P7733f2cb (G01.1, UERR): texto da prova começa com lixo de OCR ("e / Questão 20 / <UERR225001A05E2636>").

## Para a coordenação
- Leigo-limite G01.1 (haiku sem acerto após 3 tentativas; a prova sonnet acertou só com a resolução): P045279bf, P3af906c1, Pef817d1b, P4c6fa416, P2346bc9c, P9b42495f, Pc668b928 (lote 1), Pcf48cf9d (lote 2), Pb6a86179, P37a9146c (lote 3). O haiku pede a razão de fatos básicos (por que janeiro é verão no sul, onde fica cada estado no mapa); o que a questão exigia foi acrescentado.
