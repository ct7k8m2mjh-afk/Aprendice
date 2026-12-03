# Super revisão — Filosofia e Sociologia (SR-9)

Protocolo: `PROTOCOLO.md` + `FLUXO-NOVO.md`. Agentes: `instrucoes-sr9-fs.md` (sobre `instrucoes-agentes.md`).
Ferramentas: `ferramentas/super-revisao/checa.py`, `ferramentas/resolucoes/sr3.py` (`subs fs`, `lote fs <sub> <k>`,
`leigo`, `aplica`, `final`, `registra`). Achados: `fs-achados.jsonl`. Questões já revistas: `fs-revisadas.json`.
Arquivos de trabalho (fora do git): `trabalho/`.

Total no site: 1.483 questões com resolução em 95 conteúdos (L01.1 … S08.5), na ordem de `sr3.py subs fs`; dentro do
conteúdo: ENEM, provas-alvo, demais; básico → avançado.

Programa (`checa.py fs todos`, 03/12): 1.623 resoluções, 10 com aviso (5 seta-corresponde, 3 letra errada sem
explicação — Peefb896f, P9b2d07a5, Pa8bd2834 —, 2 linha repetida); tratados no lote de cada questão.

Correção em massa (03/12): "A C diz" -> "A alternativa C diz" em 579 textos de 132 arquivos (441 questões).

CONTINUAR DE: módulo L02 — L02.1, L02.2, L02.3 gravados (leigo t2 em andamento); L02.4 no corretor; L02.5–L02.6 no professor; L02.7 montado. Crítico de tela: por módulo (L01 pendente).

## Andamento por conteúdo
| Conteúdo | Questões | Corrigidas | Achados (erro/falta/confuso) | Leigo de primeira | Crítico de tela |
|---|---|---|---|---|---|
| L01.1 | 38 | 75 correções | 0 erro de fato; faltas/confusos | 28/38 (Pfcfafa43: acerta só por eliminação após 3 tentativas) | por módulo |
| L01.2 | 7 | 15 + leigo t2 | 0/–/– | 5/7 | por módulo |
| L01.3 | 5 | 21 | 0 | 5/5 | por módulo |
| L01.4 | 2 | 7 | 0 | 2/2 | por módulo |
| L01.5 | 5 | 19 | 0 | 4/5 (2ª ok) | por módulo |
| L01.6 | 6 | 18 | 1 erro de conceito (P44390873: tarefa da ética chamada de sociologia) | 5/6 (2ª ok) | por módulo |

## Gabaritos para a coordenação (anular / errata)
- P2802a900 (UEG 2025/1, L02.6, ética helenística): gabarito oficial D mantido (coordenação, 03/12). Dois professores
  às cegas marcam D com certeza média; a E ("viver em harmonia com a natureza", tese estoica) também é característica
  da ética helenística. Gabarito definitivo não localizado (ns.ueg.br bloqueado nesta rede). Levar ao dono.

## Dados da prova para a coordenação (print/enunciado)
- P02fca86d (ENEM 2022): transcrição ilegível e lixo no fim da alternativa E. Pf9e91a39 (travessão perdido), Pdaefa4eb,
  Pede1bf5e, P8495123d, P12cf9dd9, P8d929123 ("Questão 25" colado): hifens e quebras de linha do PDF (aluno vê o print).
- Depois do conserto de acentos (d41df4d3e, 03/12): P8495123d e P12cf9dd9 ficaram boas; ainda com defeito: P02fca86d
  (fonte embaralhada, texto ilegível), Pf9e91a39 e Pede1bf5e (hífen de quebra de linha "pro-/blema",
  "interpreta-/ção"), Pdaefa4eb (texto justificado, uma palavra por linha), P8d929123 ("Questão 25" colado e uma
  palavra por linha).
- Ferramenta `sr3.py leigo`: escondia o "C" de "a.C." como se fosse letra; consertado em 03/12 (a.C./d.C. preservados).

## Leigo sem acerto pleno após 3 tentativas (avisado à coordenação)
- Pfcfafa43 (L01.1): marca a A certa, mas só por eliminação; falta a ponte "princípio ordenador" -> aproximação com a ciência.
