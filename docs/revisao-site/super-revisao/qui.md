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

CONTINUAR DE: Q01.2 (lotes 1 e 2 com o professor novo; lote 3 com o aluno leigo; Q01.1 feito, crítico de tela em curso).
Ajuste da ferramenta (03/12): `leigo.py` troca as letras soltas dos passos ("Julgue C e D", "Ligue à alternativa" com conta "D") por símbolos fixos [α]... (antes vazavam a letra; o leigo 1 do lote Q01.1-3 viu a letra em 8 questões e o lote foi refeito inteiro na tentativa 2).

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| Q01.1 | 47 | 4 | 144 | 2/17/63 | P03aa1d35 (dois professores divergiram; o segundo confirmou E; alerta) | 16 / 31 (4 só na prova sonnet: leigo-limite) |

## Crítico de tela
- Q01.1 (03/12): P5b80074f, Pc6b0849a, P58ed58d1 em 390/1280 px, claro/escuro; 4 blocos, animação até o fim, outras erradas, frações empilhadas, lista do conteúdo. Nenhum problema (qui-Q01.1.tela.json vazio).

## Gabaritos para a coordenação (anular / errata)
- P03aa1d35 (Famerp 2021 q51, Q01.1): oficial E (Thomson e Bohr); o 1º professor marcou A, o 2º confirmou E como defensável (Thomson pelo elétron, Bohr pela cor de cada elemento). Mantido; a resolução explica a leitura da banca e por que a A atrai. Sem pedido de anulação.

## Para a coordenação
- Leigo-limite Q01.1 (03/12): Pb8759b05, P58ed58d1, Pc6b0849a, P7daaa818 — o haiku não acertou só com a resolução em 3 tentativas (pedia a origem histórica das datas, o que separa Bohr de Rutherford na figura, a ordem dos subníveis); a prova sonnet acertou as 4 só com a resolução.
- Agentes haiku (aluno leigo) tentaram usar ferramentas de sessão (create_session, confirm_repository_trust) mesmo proibidos; negados ou interrompidos, sem efeito. As instruções agora proíbem qualquer ferramenta mcp__.

## Texto da questão para a coordenação (DADO)
- DADO P0d500ac3 (Q01.1, Fuvest): alternativa E termina com "#####".
- DADO Pe9e6da27 (Q01.1, ENEM 2024 q125): texto termina com a marca d'água repetida "NEM2024ENEM2024...".
- DADO P21a4ee93 (Q01.1): alternativa B com "nêu- trons".
- DADO P2e9e764f (Q01.1): numerais romanos lidos como "Il.", "HI.", "|" no texto e nas alternativas.
- DADO P134f0c1 (Q01.1): texto da prova com lixo de OCR (equações, figura e alternativas embaralhadas).
- DADO P80188cbb (Q01.1): alternativa D com lixo de OCR da figura no fim.
