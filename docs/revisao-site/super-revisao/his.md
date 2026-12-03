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

CONTINUAR DE: H01.1 (4 lotes montados; professor e leigo em curso).

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) | Tela |
|---|---|---|---|---|---|---|---|

## Gabaritos para a coordenação (anular / errata)

## Texto da questão para a coordenação (DADO)

## Para a coordenação

## Pendências do dono
