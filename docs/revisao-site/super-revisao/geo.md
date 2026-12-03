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

CONTINUAR DE: G01.2 lote 3 (professor novo) e G01.3 lote 1 (leigo, 2º professor); G01.1 e G01.2 lotes 1-2 feitos; crítico de tela de G01.1-G01.2 a fazer.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| G01.1 | 48 | 4 | 142 | 0/30/74 | — | 19 / 20 (+9 leigo-limite por dado de atlas) |

## Gabaritos para a coordenação

## Texto da questão para a coordenação (DADO)
- P63bf1f6d (G01.1): alternativa E com o texto da rosa dos ventos colado ("N NE ENE ... NNW = North-northwest"); o certo é só "Sudoeste e Sul-sudoeste."
- Pb6a86179 e Pf4285800 (G01.1): alternativas sem campo próprio (só dentro do texto da prova) e comando com uma palavra por linha.
- P7733f2cb (G01.1, UERR): texto da prova começa com lixo de OCR ("e / Questão 20 / <UERR225001A05E2636>").

## Para a coordenação
- Leigo-limite G01.1 (revisto a pedido da coordenação, 03/12): as 10 marcadas antes voltaram à correção nos passos em que o haiku travou (localizar ponto pelas coordenadas, o que fazer com os dados de voo, por que as outras não servem); 2 passaram com o haiku. As 8 restantes (P045279bf, P3af906c1, P4c6fa416, P2346bc9c, Pc668b928, Pcf48cf9d, Pb6a86179, P37a9146c) e P818d9658 (refeita após o vazamento de letra do leigo.py) só falham porque o haiku pede a origem de fatos de atlas que a resolução já dá; a prova sonnet acertou todas. A coordenação aceitou "leigo-limite (dado de atlas)" com duas condições: o fato escrito no passo em que é usado, com o valor exato, e dito como dado que a prova espera que o aluno saiba ou leia no mapa. Conferido nas 9: 1 já cumpria, 8 corrigidas (23 campos; valores conferidos pelo professor novo, trópicos em 23°26′).
- leigo.py (03/12): mesmo depois do 1edfb9e5, as letras vazavam na conta e no porque ("As alternativas A, C e D", "derruba B e C", rótulo "E: ..."); ampliado. 7 questões de G01 que tinham passado com letra visível foram refeitas (6 passaram; P818d9658 corrigida).
