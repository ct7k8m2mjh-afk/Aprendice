# Super revisão — Química (SR-5)

Protocolo: `PROTOCOLO.md` e `FLUXO-NOVO.md`. Agentes: `instrucoes-agentes-sr2.md` (professor, aluno leigo, corretor,
professor novo, crítico de tela) e `orquestrador-sr3.md` (ciclo). Ferramentas: `ferramentas/super-revisao/checa.py`
(programa, 100% das questões), `ferramentas/resolucoes/sr3.py` (`subs qui`, `lote qui <sub> <k>`, `aplica`, `final`,
`registra`), `ferramentas/resolucoes/leigo.py` (`prepara`, `confere`, `registra`). Achados: `qui-achados.jsonl`.
Arquivos de trabalho (fora do git): `trabalho/`.

Total: 3.067 questões com resolução em 62 conteúdos (Q01.1 … Q12.5), na ordem de `sr3.py subs qui`; dentro do
conteúdo: ENEM, provas-alvo, demais; nível básico → avançado.
Fluxo por lote (FLUXO-NOVO): programa → professor (padrão) + aluno leigo (haiku) em paralelo → segundo professor só com
sinal de risco → corretor (`aplica --seco`) → professor novo (confere o que mudou) → `final` + `aplica` → leigo novo
refaz as que falharam (até 3 tentativas; depois prova com leigo sonnet) → registro. Crítico de tela (sonnet) por conteúdo.

CONTINUAR DE: Q01.1 (lotes 1 a 4 montados; lotes 1 e 2 com professor e aluno leigo).

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|

## Crítico de tela

## Gabaritos para a coordenação (anular / errata)

## Para a coordenação

## Texto da questão para a coordenação (DADO)
