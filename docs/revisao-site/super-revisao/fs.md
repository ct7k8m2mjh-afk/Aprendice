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

CONTINUAR DE: nada em aberto na sessão SR-9. Os itens que dependem da coordenação estão na seção "Fechamento (30/12)".

## Andamento por conteúdo
| Conteúdo | Questões | Corrigidas | Achados (erro/falta/confuso) | Leigo de primeira | Crítico de tela |
|---|---|---|---|---|---|
| L01.1 | 38 | 75 correções | 0 erro de fato; faltas/confusos | 28/38 (Pfcfafa43: acerta só por eliminação após 3 tentativas) | por módulo |
| L01.2 | 7 | 15 + leigo t2 | 0/–/– | 5/7 | por módulo |
| L01.3 | 5 | 21 | 0 | 5/5 | por módulo |
| L01.4 | 2 | 7 | 0 | 2/2 | por módulo |
| L01.5 | 5 | 19 | 0 | 4/5 (2ª ok) | por módulo |
| L01.6 | 6 | 18 | 1 erro de conceito (P44390873: tarefa da ética chamada de sociologia) | 5/6 (2ª ok) | por módulo |
| S01.1 | 38 | 68 correções | – | 29/38 | por varredura |
| S01.2 | 35 | 82 correções | – | 28/35 | por varredura |
| S01.3 | 15 | 22 correções | – | 11/15 | por varredura |
| S01.4 | 10 | 15 correções | – | 9/10 | por varredura |
| S01.5 | 45 | 88 correções | – | 35/45 | por varredura |
| S01.6 | 47 | 126 correções | – | 39/47 | por varredura |
| S01.7 | 12 | 29 correções | – | 12/12 | por varredura |
| S02.1 | 8 | 16 correções | – | 8/8 | por varredura |
| S02.2 | 8 | 19 correções | – | 4/8 | por varredura |
| S02.3 | 3 | 13 correções | – | 3/3 | por varredura |
| S02.4 | 6 | 8 correções | – | 4/6 | por varredura |
| S03.1 | 69 | 184 correções | – | 57/69 | por varredura |
| S03.2 | 5 | 12 correções | – | 5/5 | por varredura |
| S03.3 | 6 | 23 correções | – | 4/6 | por varredura |
| S03.4 | 14 | 29 correções | – | 13/14 | por varredura |
| S03.5 | 51 | 127 correções | – | 41/51 | por varredura |
| S03.6 | 12 | 26 correções | – | 8/12 | por varredura |
| S04.1 | 18 | 40 correções | – | 14/18 | por varredura |
| S04.2 | 16 | 46 correções | – | 14/16 | por varredura |
| S04.3 | 89 | 224 correções | – | 76/89 | por varredura |
| S04.4 | 61 | 128 correções | – | 56/61 | por varredura |
| S04.5 | 6 | 13 correções | – | 4/6 | por varredura |
| S04.6 | 13 | 26 correções | – | 11/13 | por varredura |
| S05.1 | 21 | 31 correções | – | 15/21 | por varredura |
| S05.2 | 30 | 47 correções | – | 23/30 | por varredura |
| S05.3 | 20 | 52 correções | – | 17/20 | por varredura |
| S05.4 | 22 | 51 correções | – | 18/22 | por varredura |
| S05.5 | 9 | 17 correções | – | 7/9 | por varredura |
| S05.6 | 22 | 48 correções | – | 16/22 | por varredura |
| S06.1 | 17 | 29 correções | – | 11/17 | por varredura |
| S06.2 | 2 | 8 correções | – | 2/2 | por varredura |
| S06.4 | 14 | 45 correções | – | 13/14 | por varredura |
| S06.5 | 10 | 23 correções | – | 9/10 | por varredura |
| S06.6 | 4 | 9 correções | – | 3/4 | por varredura |
| S07.1 | 13 | 30 correções | – | 8/13 | por varredura |
| S07.2 | 14 | 44 correções | – | 12/14 | por varredura |
| S07.3 | 9 | 38 correções | – | 7/9 | por varredura |
| S07.4 | 14 | 66 correções | – | 11/14 | por varredura |
| S07.5 | 16 | 56 correções | – | 14/16 | por varredura |
| S08.1 | 27 | 123 correções | – | 25/27 | por varredura |
| S08.2 | 8 | 28 correções | – | 6/8 | por varredura |
| S08.3 | 17 | 79 correções | – | 14/17 | por varredura |
| S08.4 | 5 | 22 correções | – | 5/5 | por varredura |
| S08.5 | 10 | 56 correções | – | 6/10 | por varredura |

## Gabaritos para a coordenação (anular / errata)
- Pf4b461c5 (UPE SSA3 2026 q37, S01.1): dois professores às cegas marcam A (endoculturação) contra o gabarito B (aculturação), certeza média; gabarito definitivo não localizado. Letra mantida; levar ao dono/anular?
- P2802a900 (UEG 2025/1, L02.6, ética helenística): gabarito oficial D mantido (coordenação, 03/12). Dois professores
  às cegas marcam D com certeza média; a E ("viver em harmonia com a natureza", tese estoica) também é característica
  da ética helenística. Gabarito definitivo não localizado (ns.ueg.br bloqueado nesta rede). Levar ao dono.

## Dados da prova para a coordenação (print/enunciado)
- Pd121a480 (UEMA 2024, L05.6): o texto da própria prova cita o site didático Mundo Educação como fonte (decisão do dono).
- Pe15e7073 (L05.5): "**Sociologia**" colado no fim da alternativa E (sobra da extração).
- P92fbf62e (L04.3): falta a lista de alternativas na transcrição; P79c7da1d ("#####" na E); P0024186d ("15" colado na D);
  P6091aa14, Pd41f77ac (uma palavra por linha); P504975ec (ligadura e "Tuskegge"). Aluno vê o print.
- P02fca86d (ENEM 2022): transcrição ilegível e lixo no fim da alternativa E. Pf9e91a39 (travessão perdido), Pdaefa4eb,
  Pede1bf5e, P8495123d, P12cf9dd9, P8d929123 ("Questão 25" colado): hifens e quebras de linha do PDF (aluno vê o print).
- Depois do conserto de acentos (d41df4d3e, 03/12): P8495123d e P12cf9dd9 ficaram boas; ainda com defeito: P02fca86d
  (fonte embaralhada, texto ilegível), Pf9e91a39 e Pede1bf5e (hífen de quebra de linha "pro-/blema",
  "interpreta-/ção"), Pdaefa4eb (texto justificado, uma palavra por linha), P8d929123 ("Questão 25" colado e uma
  palavra por linha).
- Ferramenta `sr3.py leigo`: escondia o "C" de "a.C." como se fosse letra; consertado em 03/12 (a.C./d.C. preservados).

- Pa0828cd6 (S04.4): o texto da prova diz que o Código Eleitoral é de 1934; é de 1932 (Decreto 21.076). A resolução avisa o aluno.

## Leigo sem acerto pleno após 3 tentativas (avisado à coordenação)
- Pf015575a (L04.1) e P148f6d2a (L04.2): o leigo acerta, mas só aceitando o nome que a banca dá (identidade para o que é
  não contradição; silogismo para uma generalização de uma premissa). Imprecisão da prova, registrada no alerta; leigo-limite.
- Pfcfafa43 (L01.1): marca a A certa, mas só por eliminação; falta a ponte "princípio ordenador" -> aproximação com a ciência.

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- P2802a900 (UEG 2025/1 q50, oficial D): duas respostas certas: além da oficial D (serenidade interior e prazeres contidos, o epicurismo), a E descreve o estoicismo, viver em harmonia com a natureza, que também é ética helenística.
- P99321ba3 (UFT 2023/2 q50, oficial C): nenhuma alternativa é correta: a afirmativa II é falsa, porque a transfobia é punida pela lei penal (STF, 2019), não pelo Código Civil, e não há alternativa com I, III e IV.
- P7283c45f (UPE SSA3 2020 q98, oficial C): duas alternativas certas: a oficial C (reforma agrária) e a E (moradia) são, as duas, lutas por redistribuição.
- Pf4b461c5 (UPE SSA3 2026 q37, oficial B): os dois professores marcaram A (endoculturação), não a oficial B (aculturação): o texto mostra as mulheres mantendo a crença da cultura de origem, o contrário da mudança pelo contato com a cultura nova.

Ficam no site com a letra oficial (os dois professores chegaram a ela):

- P9c49f6ab (UECE 2020.2 – 2ª fase q166, A)
- Pde589954 (UECE 2021.1 – 2ª fase q165, B)
- P6ebde10e (Unicentro 2022 q91, D)

## Sociologia: gabaritos com divergência (fluxo de 30/12)
- P5395e274 (UFSM 2026 q26, S01.5, oficial C): ANULADA pelo Aprendice (em `anuladas-aprendice.json`). Três professores às
  cegas (professor, segundo professor e auditor) marcaram B (I e III); a II admite leitura como tese falsa. A letra não muda e
  nada se apaga; a resolução ficou corrigida na fonte.
- P8ac04bd2 (UFSM 2025 q109, S01.6, oficial E = I, II e IV): professor e segundo professor às cegas marcaram B (I e IV), em
  dúvida só sobre a II (Engels "clássico"). Mantida pela exceção da seção 1 do `LEIA.md`: um fato conferível prova a II
  (o Manifesto do Partido Comunista, 1848, de Marx e Engels, descreve a concentração do capital e da propriedade em poucas
  mãos); a III é falsa (para Weber a desigualdade tem classe, status e partido, não só luta de classes). A resolução mostra isso.
- P0d5d34ee (UPE SSA3 2020 q99, S02.4, oficial B): ANULADA pelo Aprendice. Professor e segundo professor às cegas marcaram C;
  a diferença (afirmativas IV e V) depende de leitura ampla da banca, sem fato conferível. Gabarito definitivo em `prova.json`.
- P3bb3adc1 (Unicentro 2024 Vestibular · questão 95, S03.3, oficial E): ANULADA pelo Aprendice. Nenhuma alternativa certa: a banca marca F a 1ª afirmativa,
  que Durkheim afirma em Da divisão do trabalho social (livro I); professor, corretor e auditor apontaram, o auditor conferiu a obra.
- P278c9417 (UEL 2020 q56, S03.5, oficial B): professor e segundo professor às cegas marcaram D. Mantida pela exceção da seção 1
  do `LEIA.md`: a D diz que as empresas tomaram o lugar dos Estados, e um fato conferível a derruba (a reforma trabalhista foi
  feita pelo próprio Estado, Lei 13.467/2017, aprovada pelo Congresso); a UEL publicou comentário oficial ("A UEL comenta suas
  provas 2020", Sociologia). A resolução mostra isso na erradas.D e na armadilha.
- P045d8ef7 (UERJ 2024 1º EQ q59, S03.6, oficial A): ANULADA pelo Aprendice. Professor e segundo professor às cegas marcaram D;
  A (esforço braçal) e D (informalidade) descrevem, as duas, aspectos estruturais das atividades citadas.
- P4d8adffc (UPE SSA3 2024, S04.1, oficial E): o professor marcou A (certeza baixa); o segundo professor às cegas marcou E. Mantida.
- P00a0c56a (Unimontes 2024 q25, S03.1): o professor marcou B (certeza baixa); o segundo professor às cegas marcou D (oficial). Mantida.
- P05d3c1cf (S04.3, oficial C): professor e auditor às cegas marcaram C. A C diz "têm se acentuado" e os quadros trazem um ano só
  (imprecisão da banca); as outras têm erro claro de conceito. Mantida; a resolução reconhece a falta do dado.
- P06ec908f (UFPR 2020 q79, S05.1, oficial A): ANULADA pelo Aprendice. Professor e segundo professor às cegas (e o aluno leigo)
  marcaram D, que repete o que o texto de Lebrun diz (a tese de Foucault tem limites e não vale para o Terceiro Mundo).
- Pc52badcf (Unitins 2023/1 q20, S05.3, oficial A): professor e segundo professor às cegas marcaram A. As afirmativas II e III são
  objetivos da República (art. 3º), não direitos políticos em sentido estrito; leitura polêmica em que os dois chegam à oficial: mantida,
  explicada na resolução.
- P0690e67b (S05.2, eleição dos EUA de 2016, oficial C): professor e auditor às cegas marcaram C, só porque A, B e D erram no
  que o mapa mostra; as duas partes da C pedem dados que a prova não dá ("maioria absoluta no Golfo" só vale somando os estados;
  "menos populosos" só como média por estado). Mantida pela regra (os dois chegam à oficial); a resolução explica os dois sentidos.
- P68367da8 (UPE 2021 SSA3 · questão 95, S06.1, oficial C): ANULADA pelo Aprendice. Professor e segundo professor às cegas marcaram D
  (institucionalização, a rotinização do carisma de Weber); "substancialização" não é termo da sociologia dos movimentos sociais.
- P016bbe3a (S05.6, Gramsci, oficial C): professor e auditor às cegas marcaram C. Pela letra do trecho a hegemonia fica com a sociedade
  civil; a C só se sustenta pelo "Estado ampliado" de Gramsci (Cadernos do Cárcere, C6 §88). Mantida; a resolução explica a tensão.
- P74d6e0cf (Unicamp, S01.2): o auditor marcou B às cegas; o professor marcou A (oficial) com certeza alta. Mantida.
- P3002827e (Unicamp 2026 q23, S01.3, oficial D): professor e auditor às cegas marcaram D. O aluno leigo ficava entre C e D:
  a resolução agora mostra por que a C erra no final. Dado para a coordenação: o auditor achou o mesmo item na Unicamp 2025;
  conferir se o ano da prova está certo.
- P33a9d1ef (UPE SSA3 2026, S07.1, oficial D): professor e segundo professor às cegas marcaram D, com certeza média (o texto não cita
  ações interrompidas; as outras não tratam do que a questão pede). Mantida; a resolução diz isso ao aluno.
- P9b2d07a5 (UEMG 2022 q32, S01.1): estava fora do ar por falta de gabarito. A banca só publicou o preliminar (C); o definitivo não foi
  achado (busca de 30/12). Dois especialistas às cegas marcaram C, igual ao preliminar: entra com o gabarito do Aprendice.
- P66cf9396 (Unicentro 2026 q68, S08.2, oficial A): ANULADA pelo Aprendice. Professor e segundo professor às cegas marcaram E; a A atribui
  às culturas o que a frase citada diz dos meios de comunicação. Não foi possível abrir o artigo original de Santaella (rede bloqueada).
- P87fad896 (Unesp 2024 meio de ano q58, S08.3, oficial B): ANULADA pelo Aprendice. Professor e segundo professor às cegas marcaram D
  (o texto 2 leva ao fim da comunicação); a escolha pela B é de interpretação, sem fato conferível.
- P71b0da42 (Unesp 2024 q58, L03.5, oficial C) e P94d98839 (Unioeste 2021 q40, L03.5, oficial E): na auditoria de Filosofia o auditor marcou D
  às cegas nas duas; o professor tinha chegado à oficial nas duas. Mantidas.
- Pce7a583a (UFPR 2020 q65, L05.2, oficial B): o auditor marcou D às cegas; o professor tinha marcado B com certeza alta. Mantida.
- P14ca3b8e (Unitins 2022/1 q6, L06.5, oficial A): o auditor ficou entre C e A às cegas (afirmativa V ambígua); o professor marcou A. Mantida.

## Fechamento (30/12)
- `falta.py fs`: TERMINADO (1470 no ar, 0 sem revisão, 0 sem resolução, 0 à espera). Sociologia: 891 questões revisadas no fluxo novo,
  727 com o aluno leigo aprovado de primeira. Filosofia: 587 questões auditadas de novo.
- Anuladas nesta sessão: P5395e274, P0d5d34ee, P3bb3adc1, P045d8ef7, P06ec908f, P68367da8, P66cf9396, P87fad896 (motivos acima).
- P9b2d07a5 (UEMG 2022 q32) entrou no ar com o gabarito do Aprendice.
- Citações: 86 questões com aviso do `citacoes.py`, vistas uma a uma no print; 14 corrigidas, o resto é literal ou não é citação da prova.
- Letra solta ("a B erra"): corrigida em toda a matéria, com conferência.
- Telas: as 1470 questões abertas e respondidas errado em 1280 e 1440 px, claro e escuro. Um passo alto demais (P8495123d), dividido em dois.
- `checa.py`: avisos `sem-motivo` e `passo-raso` zerados nas questões no ar (98 questões, 333 textos: "Por que eu errei" agora diz o motivo de
  cada item), com conferente separado; essas 98 e a P8495123d foram abertas de novo nas 4 combinações de tela, sem defeito.
- Testes: tsc sem erro; vitest 2570 de 2570.
- Limite: a rede da sessão bloqueia a maioria das páginas; os fatos conferidos na web foram vistos nos resumos da busca (anotado por fonte).

### Para a coordenação
1. Telas da revisão em slides e da barra da questão: 11 achados em `fs-tela-30-12/achados.json`, com o print de cada um (2 altos: S₀₈.1 à vista
   em L07.4, slide 5; tabela que falta em S03.4, slide 5). Seis são de código e valem para o site todo.
2. S01.7 tem 12 questões e está sem teoria, resumo, slides e frase de apresentação.
3. Dados de prova: 145 defeitos de transcrição em `fs-achados.jsonl` (papel "dados"): lixo no fim da alternativa, hífen de quebra, texto colado.
4. Conferir o ano de P3002827e (Unicamp 2025 ou 2026) e a primeira linha de Pcfa22e94 (UECE 2021.1).
5. Procurar nas outras matérias: democracia tratada como forma justa em Aristóteles (P53ddcdf7; busca em todas: só esta) e "creio para compreender"
   atribuído a Agostinho (é de Anselmo; Pccb5a950; busca em todas: só esta).
