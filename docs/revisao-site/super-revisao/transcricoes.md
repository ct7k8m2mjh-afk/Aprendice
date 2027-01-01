# Super revisão — transcrições (sessão SR-T)

> **Aviso de 31/12/2026.** Registro de 03/12/2026. Não é estado de hoje. Os números do Resumo e a coluna "status" são os daquele dia.

Lista única dos defeitos no TEXTO DA PROVA (enunciado e alternativas transcritos) anotados pelas 9 sessões de matéria
(`<m>-achados.jsonl`, papel "dados" e afins, e as seções DADO dos `<m>.md`), mais os achados pela varredura da SR-T.
Cada correção foi feita contra o print oficial e conferida por um agente separado (lente de fatos), lote a lote.
Gerado por `gera_md.py` da SR-T; status atualizado a cada lote.

Onde fica: **vê** = questão com `transcricao` (o aluno lê o texto); **print** = questão sem transcrição (o aluno vê o
print; o `texto` é o que os revisores leem); **antigo** = banco do protótipo (correção em
`app/conteudo-fonte/correcoes-enun/<m>.json`, aplicada pelo `converte.py`; `app-atual/` não muda).

Resumo: a fazer: 436; corrigido: 115; para a coordenação: 73; não procede: 5; conferido: 2.

## Questões com transcrição (o aluno vê o texto) — 197

| id | matéria | prova | defeito apontado | status |
|---|---|---|---|---|
| Pbb641934 | bio | enem-2025 q102 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("e") | corrigido e conferido (lote A3) — tirado o 'e' solto do início |
| P5291672b | bio | enem-2025 q103 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("e") | corrigido e conferido (lote A3) — tirado o 'e' solto do início; fonte num bloco à direita |
| Pe4ae932a | bio | famerp-2025 q41 | DADO Pe4ae932a (B02.1): versos quebrados de forma diferente do print. | corrigido e conferido (lote A6) — versos separados como no print (1º e 2º verso da água eram colados), num bloco só |
| P8bd774aa | bio | pucpr-2026-2 q13 | DADO P8bd774aa (B04.5): alternativa C com "eduzem". | conferido, sem mudança (lote A8) — conferido: "eduzem" na alternativa C está assim no próprio print da prova (erro da banca); a transcrição fica fiel, sem mudança |
| P13b77c53 | bio | uel-2020 q13 | varredura SR-T: enun[4] = '7 / 27': número solto (de questão, página ou linha?) | a fazer |
| Pe9417f30 | bio | uel-2020 q23 | varredura SR-T: alts.E termina com ' taxonômica de gênero. 11 / 27' | a fazer |
| P4158b5d8 | bio | uel-2020 q46 | varredura SR-T: enun[2] = '21 / 27': número solto (de questão, página ou linha?) | a fazer |
| P09c95692 | bio | unirg-2026-2 q23 | varredura SR-T: enun[0] = '12': número solto (de questão, página ou linha?) | a fazer |
| P3a192c9a | bio | unirg-2027-1 q19 | varredura SR-T: enun[0] = '14': número solto (de questão, página ou linha?) | a fazer |
| Pa3ece9c8 | bio | unirg-2027-1 q22 | varredura SR-T: enun[0] = '15': número solto (de questão, página ou linha?) | a fazer |
| Pbee99e73 | bio | unitins-2021-1 q6 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("ntes da construção de análises") | corrigido e conferido (lote A2) — restaurado o "A" de "Antes" no início |
| P11441b08 | bio | unitins-2021-1 q7 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("evido à pandemia instaurada pe") | corrigido e conferido (lote A2) — restaurado o "D" de "Devido" no início |
| P6d956a1f | bio | unitins-2021-1 q8 | DADO P6d956a1f (B01.5): enunciado começa com "m" em vez de "Em". | corrigido e conferido (lote A2) — restaurado o "E" de "Em" no início |
| P34f7cb9b | bio | unitins-2021-1 q9 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("s tecidos epiteliais são estru") | corrigido e conferido (lote A2) — restaurado o "O" de "Os" no início |
| P6561f79a | fis | unirg-2026-2 q27 | varredura SR-T: enun[0] = '13': número solto (de questão, página ou linha?) | a fazer |
| P2236c0ac | fis | unirg-2027-1 q26 | varredura SR-T: enun[0] = '16': número solto (de questão, página ou linha?) | a fazer |
| Pb02e8119 | fis | unitins-2021-1 q4 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("urante a aula de Física sobre ") | corrigido e conferido (lote A2) — restaurado o "D" de "Durante" no início |
| P922cc49f | fis | urca-2027-1 q14 | varredura SR-T: alts.A termina com 'trica é medida em amp`ere (A);'; acento solto em amp`ere | a fazer |
| Pfbd9e645 | fs | enem-2023 q69 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("a") | corrigido e conferido (lote A3) — tirado o 'a' solto do início; fonte à direita |
| Pf4b8b572 | fs | enem-2025 q74 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("e a a") | corrigido e conferido (lote A3) — tirado o lixo 'e a a'; fonte à direita |
| Pe15e7073 | fs | puccampinas-2027 q46 | "**Sociologia**" colado no fim da alternativa E | corrigido e conferido (lote A8) — tirado o título de seção "Sociologia" colado na alternativa E (transcrição e texto); citação em itálico vira um parágrafo só, separado do "Considere o trecho.", como no print |
| Pe3eb7dc9 | fs | uece-2020-2-f2 q162 | texto_da_prova junta o endereço da fonte e o comando sem quebra: "http://br.egroups.com/group/acropolis.A passagem acima...". | corrigido e conferido (lote A7) — endereço da fonte separado do comando (estavam colados); fonte alinhada à direita com o endereço em linha própria; tirada a quebra no meio da alternativa C |
| Pda3435fa | fs | uece-2020-2-f2 q165 | Afirmações do V/F quebradas em uma linha por frase (camada de texto em coluna); precisa reorganizar como a banca. | corrigido e conferido (lote A7) — afirmações do V/F, antes quebradas linha a linha e centralizadas, viraram um parágrafo cada com o ( ) na frente, como no print |
| P66032bfe | fs | uece-2020-2-f2 q169 | alternativas B e D com quebra de linha no meio da frase | corrigido e conferido (lote A7) — tiradas as quebras de linha no meio das alternativas B e D; fonte (quebrada em 2 parágrafos) virou um parágrafo alinhado à direita |
| Pf86cfc23 | fs | uece-2022-1-f2 q171 | alternativa A com quebra de linha no meio da frase | corrigido e conferido (lote A7) — tirada a quebra no meio da alternativa A; citação sem quebras soltas e separada da fonte; fonte num parágrafo só, alinhada à direita |
| P85d5d25e | fs | uece-2022-1-f2 q174 | alternativa B com quebra de linha no meio da frase | corrigido e conferido (lote A7) — tirada a quebra no meio da alternativa B; fonte alinhada à direita como no print |
| Pbe1cc6ce | fs | uel-2020 q28 | varredura SR-T: alts.A termina com 's I e II são corretas. 13 / 27' | a fazer |
| Pd31ca3cd | fs | uel-2020 q43 | alternativa B termina com número de página da prova: "20 / 27" | corrigido e conferido (lote A7) — tirado o número de página '20 / 27' da alternativa B (e do texto, com o '43'/'AA' soltos); fonte num parágrafo só |
| Pd121a480 | fs | uema-paes-2024 q34 | o texto-base da própria prova (UEMA 2024) cita como fonte mundoeducacao.uol.com.br (site didático); enunciado não muda, mas o dono decide se o nome do site pode aparecer (regra dos | para a coordenação: o texto-base da própria prova (UEMA 2024) cita como fonte mundoeducacao.uol.com.br (site didático); transcrição mantida fiel à prova; o dono decide se o nome do site pode aparecer (regra dos sites didáticos, 05/11/2026) Também: o print está cortado n |
| Pbd73cdac | fs | unioeste-2021 q48 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("ciais nas sociedades modernas.") | corrigido e conferido (lote A6) — removida a linha "ciais nas sociedades modernas." (sobra da questão anterior); "proceco" mantido, está assim no print |
| P7f87c73b | fs | unirg-2026-2 q54 | varredura SR-T: enun[0] = '22': número solto (de questão, página ou linha?) | a fazer |
| P345f0bd6 | fs | unitins-2020-1 q20 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("bservando as ideias dos pensad") | corrigido e conferido (lote A1) — letra inicial restaurada (“Observando”) conferida no print; fonte alinhada à direita |
| P6f958ce9 | geo | enem-2023 q49 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("**a**") | corrigido e conferido (lote A3) — tirado o '**a**' solto; 'TEXTO II' separado da fonte do Texto I; fontes à direita, fonte do Texto II num bloco só |
| P75966e70 | geo | enem-2023 q53 | Letra solta '~~d~~' no início do texto_da_prova. | corrigido e conferido (lote A3) — tirado o '~~d~~' solto do início; fonte alinhada à direita como no print |
| Pb509094e | geo | unirg-2026-2 q43 | varredura SR-T: enun[0] = '18': número solto (de questão, página ou linha?) | a fazer |
| P974dbead | geo | unirg-2026-2 q46 | varredura SR-T: enun[0] = '19': número solto (de questão, página ou linha?) | a fazer |
| Pa050ec5b | geo | unirg-2027-1 q46 | varredura SR-T: enun[0] = '23': número solto (de questão, página ou linha?) | a fazer |
| P88d177c7 | geo | unirg-2027-1 q48 | varredura SR-T: enun[0] = '24': número solto (de questão, página ou linha?) | a fazer |
| P5d05a805 | geo | unitins-2020-1 q10 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("s terremotos, ou sismos, são c") | corrigido e conferido (lote A1) — letra inicial restaurada (“Os”) conferida no print |
| P0188451a | geo | unitins-2020-1 q17 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("hamados de colônias ou de naçõ") | corrigido e conferido (lote A1) — letra inicial restaurada (“Chamados”) conferida no print; fonte alinhada à direita como no print |
| Pb5cb0b0f | geo | unitins-2020-1 q21 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("lgumas regiões do Brasil passa") | corrigido e conferido (lote A1) — letra inicial restaurada (“Algumas”) conferida no print; fonte num bloco alinhado à direita (referência e “Disponível em” em linhas próprias) |
| P73394f7f | geo | unitins-2020-1 q22 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("iante do aumento dos focos de ") | corrigido e conferido (lote A1) — letra inicial restaurada (“Diante”) conferida no print; fonte num bloco alinhado à direita |
| P731a1347 | geo | unitins-2020-1 q24 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("om o agravamento da crise migr") | corrigido e conferido (lote A1) — letra inicial restaurada (“Com”) conferida no print; fonte num bloco alinhado à direita |
| Pa9ebd6fa | geo | unitins-2020-1 q25 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("participação da mulher na popu") | corrigido e conferido (lote A1) — letra inicial restaurada (“A”) conferida no print |
| P73705dde | geo | unitins-2020-1 q8 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("estiagem é um dos desastres na") | corrigido e conferido (lote A1) — letra inicial restaurada (“A”) conferida no print |
| P5f0dd41f | geo | unitins-2020-1 q9 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("s vulcões são aberturas na sup") | corrigido e conferido (lote A1) — letra inicial restaurada (“Os”) conferida no print |
| P1188ccb4 | geo | unitins-2021-1 q23 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("m 2020, ocorreram eleições mun") | corrigido e conferido (lote A2) — restaurado o "E" de "Em" no início |
| P0618a067 | geo | urca-2027-1 q78 | OCR com acentos soltos ("topogr´afica", "relac¸˜ao", "cartogr´afica", "distˆancia", "´e") e início truncado "/2027.1)". | corrigido e conferido (lote A8) — acentos e início "/2027.1)" já estavam corrigidos; enunciado passa a negrito, como no print |
| P9e4b11be | his | enem-2023 q80 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("a") | corrigido e conferido (lote A3) — tirado o 'a' solto do início; fonte num bloco à direita |
| Pacdd153c | his | enem-2025 q73 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("a e a") | corrigido e conferido (lote A3) — tirado o lixo 'a e a'; fonte num bloco à direita |
| P14d028f2 | his | fatec-2025-2 q26 | texto-base colado na E | corrigido e conferido (lote A8) — texto-base e fonte tirados do fim da alternativa E e postos antes do comando (fonte à direita), como no print; texto reordenado e sem "Questão 26" |
| P3865415b | his | fempar-2026 q27 | Entrevista inteira marcada como tachado (~~ ~~); no print está em itálico. | não procede (~~ é itálico da prova) |
| P9d1d2aab | his | fmj-2025 q26 | Título da obra (História da Guerra do Peloponeso) transcrito como tachado (~~ ~~); deve ser itálico. | corrigido e conferido (lote A8) — defeito não procede (~~ é a marca de itálico do projeto; o título já está em itálico); só a fonte passa a alinhada à direita, como no print |
| P528cec33 | his | uece-2021-1 q27 | sem o 'é:' final e com quebras de linha no meio das frases | corrigido e conferido (lote A7) — tiradas as quebras no meio das frases e o '( )' em linha própria; o 'é:' final NÃO foi acrescentado: o print da prova termina em 'de cima para baixo,' (falha da própria banca) |
| P75587b84 | his | uece-2025-1 q28 | '( )' soltos em linha própria | corrigido e conferido (lote A7) — '( )' na mesma linha da afirmação, como no print; tiradas as quebras no meio das frases ('da\negípcia', 'no\ndesenvolvimento') |
| Peefa95fe | his | ueg-2024-2 q11 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("https://portal.lygiaclark.org.") | corrigido e conferido (lote A7) — tirado o endereço do acervo Lygia Clark (fim da legenda da figura da questão anterior, cortado no topo do print) e 'Questão 11'; a questão não depende dessa figura |
| P33d35acd | his | uel-2023 q23 | Título da canção (Samba e amor) transcrito como tachado (~~ ~~); no print está em itálico. | não procede (~~ é itálico da prova) |
| P8bc6ca9b | his | uft-2022-2 q33 | Comando transcrito sem o "por:" final (no print: "é marcada por:"); "poleis" aparece como tachado (~~ ~~), no print está em itálico. | corrigido e conferido (lote A8) — comando ganha o "por:" final e vira parágrafo próprio; "poleis" já estava em itálico (~~ = itálico), só o ponto final da alternativa A sai do itálico |
| Pacf48244 | his | ufu-2023 q33 | Palavra 'podium' marcada como tachado (~~podium~~) na transcrição; conferir a formatação no print. | não procede (~~ é itálico da prova) |
| Paef22cf0 | his | ufu-2025 q35 | Palavra 'In' marcada como tachado (~~In~~) na transcrição; conferir a formatação no print. | não procede (~~ é itálico da prova) |
| P2c7a825b | his | unirg-2026-2 q15 | varredura SR-T: enun[0] = '9': número solto (de questão, página ou linha?) | a fazer |
| P6ab72dc7 | his | unirg-2026-2 q49 | varredura SR-T: enun[0] = '20': número solto (de questão, página ou linha?) | a fazer |
| Peeefc789 | his | unirg-2026-2 q52 | varredura SR-T: enun[0] = '21': número solto (de questão, página ou linha?) | a fazer |
| Pdbe4787c | his | unirg-2027-1 q51 | varredura SR-T: enun[0] = '25': número solto (de questão, página ou linha?) | a fazer |
| P73090088 | his | unirg-2027-1 q54 | varredura SR-T: enun[0] = '26': número solto (de questão, página ou linha?) | a fazer |
| Pea60ec71 | his | unitins-2020-1 q16 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("s potências europeias, a parti") | corrigido e conferido (lote A1) — letra inicial restaurada (“As”) conferida no print |
| P56237d79 | his | unitins-2020-1 q18 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("autoridade não é necessária à ") | corrigido e conferido (lote A1) — letra inicial restaurada (“A”) conferida no print; fonte num bloco só, alinhada à direita |
| P9bdc6813 | his | unitins-2021-1 q19 | transcrição com '~~istorien~~' | corrigido e conferido (lote A2) — "~~istorien~~" -> "~~Historien~~" (itálico, como no print); resto conferido |
| Peca4dcb4 | his | urca-2027-1 q67 | transcrição com acentos quebrados | corrigido e conferido (lote A8) — acentos já estavam corrigidos; texto-base volta a ser um parágrafo só (sem quebra antes de "Entretanto") e o comando vira parágrafo próprio, como no print |
| Pdca57eca | ing | acafe-2025-verao q21 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P0fea2fcf | ing | acafe-2026-inverno q15 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print (+ comando separado em 2 parágrafos como no print) |
| P9e215314 | ing | acafe-2026-inverno q17 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pf1e9932a | ing | acafe-2026-inverno q18 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P38e23de8 | ing | acafe-2026-inverno q19 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido (lote A5): transcrição retirada, o site mostra o print fiel — o texto-base (Text 2) é o anúncio de 1907 em imagem, com a transcrição ao lado: questão com figura passa a mostrar o print fiel |
| P9479f13e | ing | acafe-2026-inverno q20 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido (lote A5): transcrição retirada, o site mostra o print fiel — o texto-base (Text 2) é o anúncio de 1907 em imagem, com a transcrição ao lado: questão com figura passa a mostrar o print fiel |
| P8e0f1e6c | ing | acafe-2026-inverno q21 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido (lote A5): transcrição retirada, o site mostra o print fiel — o texto-base (Text 2) é o anúncio de 1907 em imagem, com a transcrição ao lado: questão com figura passa a mostrar o print fiel |
| P720a6387 | ing | cederj-2020-1 q57 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P82033e67 | ing | cederj-2020-1 q58 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P822f7a73 | ing | cederj-2020-1 q59 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pc3329622 | ing | cederj-2022-2 q44 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P22a52db2 | ing | cederj-2022-2 q45 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pf5d540d9 | ing | cederj-2023-1 q43 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P5193e474 | ing | cederj-2023-1 q44 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pa8195da1 | ing | cederj-2023-1 q45 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pf7da726a | ing | cederj-2024-1 q43 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P283de0e7 | ing | cederj-2024-1 q45 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| P9d3ec10c | ing | cederj-2025-1 q44 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pbdc86abd | ing | cederj-2025-1 q45 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pd0f594c1 | ing | cederj-2025-2 q43 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print (+ 'main theme' sublinhado como no print) |
| P181d5b60 | ing | cederj-2025-2 q45 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A5) — texto-base completado a partir da camada de texto, conferido contra o print |
| Pa123bbc9 | ing | mackenzie-2027-1 q10 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base PAHO incluído (título e subtítulo centrados em negrito-itálico, texto em itálico com undermining/staggering/surge/assessment em negrito, 6 itens com marcador, fonte em negrito); o logotipo  |
| P91941880 | ing | puccampinas-2027 q16 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pb8f8d9ee | ing | puccampinas-2027 q18 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pc04834dd | ing | puccampinas-2027 q20 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P0495ba7f | ing | puccampinas-2027 q21 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P8d782e90 | ing | pucrio-2024 q1 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| P84d06cbf | ing | pucrio-2024 q10 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| Pc2062609 | ing | pucrio-2024 q2 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| Pe4ced206 | ing | pucrio-2024 q3 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| P003efde3 | ing | pucrio-2024 q4 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| P7316b7a6 | ing | pucrio-2024 q5 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| P152a9843 | ing | pucrio-2024 q6 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| Pfde01aa0 | ing | pucrio-2024 q7 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| Pd63c81dc | ing | pucrio-2024 q8 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| P701f2d3c | ing | pucrio-2024 q9 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido e conferido (lote A4) — texto-base 'Smart buildings' (título, 12 parágrafos numerados como no print, itálico em The Republic, fonte) incluído antes do comando; comando e alternativas conferidos com o print |
| Pcbb2a2aa | ing | uece-2025-2 q78 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe4d0db1b | ing | uece-2025-2 q79 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pfe6f376c | ing | uece-2025-2 q80 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P2a5d9564 | ing | uece-2025-2 q81 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P47d12c7d | ing | uece-2025-2 q83 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pc8920343 | ing | uece-2025-2 q84 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P09cadc2b | ing | uece-2025-2 q85 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P52d5be57 | ing | uece-2026-1 q78 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P45b10618 | ing | uece-2026-1 q79 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P8e288415 | ing | uece-2026-1 q80 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P6ca01ffd | ing | uece-2026-1 q81 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P2924ee9f | ing | uece-2026-1 q82 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pcf4bf745 | ing | uece-2026-1 q83 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P523134b9 | ing | uece-2026-1 q84 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P97fbb5dd | ing | uel-2025 q4 | a transcrição mostrada no site traz só o comando e as alternativas; o texto-base, que está no print, não aparece (o print fica atrás de "Ver a questão original") | corrigido (lote A4): transcrição retirada, o site mostra o print fiel — o texto-base tem foto (girassol) e fórmula com índices (X n+2 = X n+1 + X n) que a transcrição não reproduz; a transcrição antiga também estava quebrada (afirmativas partidas, sem o negrito da prova): |
| P415f0b80 | ing | uema-paes-2021 q10 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pc019f662 | ing | uema-paes-2021 q12 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe3f188ad | ing | uema-paes-2021 q53 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pdb725a03 | ing | uema-paes-2021 q54 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pd50acc6f | ing | uema-paes-2021 q56 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe3636adf | ing | uema-paes-2021 q9 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pbd105de7 | ing | uema-paes-2022 q16 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P9abff0e2 | ing | uema-paes-2022 q18 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P5ccce71c | ing | uema-paes-2024 q16 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Paba1ff99 | ing | uema-paes-2024 q17 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P315368d9 | ing | ufrr-2026 q65 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P6b2fc5e3 | ing | ufrr-2026 q66 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P4ace9dcd | ing | unespar-2023 q1 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe92ce2de | ing | unespar-2023 q4 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P8b6eb94c | ing | unirg-2026-2 q11 | txt/I01.3.json (unirg-2026-2, q11): sobra colada "8" (número da página do caderno) entre a fonte e o comando. Print 011.webp mostra o 8 só no pé da página. | corrigido e conferido (lote A7) — tirado o '8' (número de página) da transcrição e do texto; comando e 'TEXTO 4' separados; os dois últimos parágrafos e a fonte, que estavam colados num item, viraram itens próprios |
| P60fe5b0e | ing | unirg-2026-2 q7 | varredura SR-T: enun[0] = '6': número solto (de questão, página ou linha?) | a fazer |
| Pcb53a7f9 | ing | unirg-2026-2 q8 | varredura SR-T: enun[0] = '6': número solto (de questão, página ou linha?) | a fazer |
| P5f9736ce | ing | unirg-2027-1 q7 | varredura SR-T: enun[7] = '9': número solto (de questão, página ou linha?) | a fazer |
| P28b8e97a | ing | unitins-2020-1 q46 | unitins-2020-1 q46: a transcrição perdeu a primeira letra do comando (“e acordo com o texto…”, falta o “D” de “De”) | corrigido e conferido (lote A1) — letra inicial restaurada (“De”) conferida no print; espaço antes de “Acesso” na fonte |
| Pd55daa4f | ing | unitins-2021-1 q46 | unitins-2021-1 q46: a transcrição perdeu a primeira letra do comando (“s ‘mudanças geracionais’…”, falta o “A” de “As”) | corrigido e conferido (lote A2) — fonte separada do comando; restaurado o "A" de "As"; hífen de quebra tirado da URL |
| P310548cd | ing | unitins-2023-1-c2 q49 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("**cotland Just Showed How Easy") | corrigido e conferido (lote A2) — conferido: o próprio print traz "cotland" (sem o S), mantido igual à prova; título unido e centralizado, fonte numa linha à direita |
| Pb70ea6a8 | mat | enem-2024 q146 | "~~L~~" e "~~C~~" no texto da prova. | corrigido e conferido (lote A3) — conferido: L e C estão em itálico no print, o ~~L~~/~~C~~ da transcrição está certo; só tirada a marca d'água ENEM do texto bruto |
| Pd1e19170 | mat | enem-2024 q165 | varredura SR-T: enun[2] = '60': número solto (de questão, página ou linha?); enun[5] = '4': número solto (de questão, página ou linha?) | a fazer |
| Pe8796694 | mat | enem-2025 q141 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("e e a a") | corrigido e conferido (lote A3) — tirado o lixo 'e e a a' do início |
| P5f4e255f | mat | enem-2025 q175 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("a e") | corrigido e conferido (lote A3) — tirado o lixo 'a e' do início |
| Pdca78976 | mat | fmabc-2022 q71 | Transcrição mostra a fração 5/8 como '8\n5'. | para a coordenação: texto-base está em outra questão (estrutural) |
| P63736155 | mat | santacasa-2021 q75 | varredura SR-T: enun[1] = '16': número solto (de questão, página ou linha?) | a fazer |
| P0d650926 | mat | uea-2027 q49 | varredura SR-T: enun[1] = '3': número solto (de questão, página ou linha?); enun[3] = '2': número solto (de questão, página ou linha?) | a fazer |
| P43274d81 | mat | uea-sis3-2027 q41 | varredura SR-T: enun[1] = '20': número solto (de questão, página ou linha?) | a fazer |
| Paf4cb129 | mat | unemat-2022-2 q17 | varredura SR-T: alts.E termina com 'R$ 180,00. **RASCUNHO**' | a fazer |
| P2a0f79c0 | mat | unifor-2027-1 q13 | O texto do site omite a raiz (pede p + q + 14) e marca p, q, n com "~~". | para a coordenação: texto-base está em outra questão (estrutural) |
| P02b74b39 | por | cederj-2020-1 q4 | varredura SR-T: enun[9] = '5': número solto (de questão, página ou linha?) | a fazer |
| P2bfc3a6a | por | cederj-2020-1 q5 | varredura SR-T: enun[9] = '5': número solto (de questão, página ou linha?) | a fazer |
| P7ea629d0 | por | cmmg-2024-2 q1 | transcrição junta os versos em 7 linhas | corrigido e conferido (lote A6) — poema em 14 versos num bloco só; título separado; instrução no topo como no print; comando num parágrafo só |
| Pda32c491 | por | enem-2023 q18 | Transcrição começa com '~~a~~' solto (itálico de um caractere sem sentido) antes de 'TEXTO I'. | corrigido e conferido (lote A3) — tirado o '~~a~~' solto; poemas refeitos como no print (Texto I numa estrofe, Texto II em duas estrofes, um verso por linha); fontes à direita |
| Pa8e29064 | por | enem-2024 q18 | aluno: comando cortado na transcrição | corrigido e conferido (lote A3) — fonte (2 linhas, à direita) e comando separados; comando inteiro num parágrafo |
| Pf0ed3428 | por | enem-2024 q38 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("pessoas com suas malas") | corrigido e conferido (lote A3) — início em minúscula procede do original (poema começa 'pessoas'); poema virou uma estrofe com um verso por linha; fonte à direita |
| Pd032cecc | por | enem-2025 q13 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("a e a a e e a") | corrigido e conferido (lote A3) — tirado o lixo 'a e a a e e a'; fonte separada em 2 linhas à direita (faltava espaço antes de 'Acesso') |
| P550aebdf | por | enem-2025 q21 | aluno: 'a a / a e' no início | corrigido e conferido (lote A3) — tirado o lixo 'a a / a e' do início; fonte alinhada à direita |
| Pac340d13 | por | famema-2025 q2 | tirar as linhas em branco do poema | corrigido (lote A6): transcrição retirada, o site mostra o print fiel — fábula em bloco único de 19 versos; fonte alinhada à direita, como no print / SR-T: o print tem recuos de verso (fábula em versos deslocados) que a transcrição não reproduz: transcrição retirada, o si |
| P5cbbe59a | por | famerp-2026 q3 | o soneto “Tortura” está com linha em branco depois de cada verso; no print são 4 estrofes (4, 4, 3 e 3 versos), com linha em branco só entre as estrofes. | corrigido e conferido (lote A6) — soneto em 4 estrofes (4, 4, 3, 3), como no print |
| Pfe7009f6 | por | fuvest-2020 q37 | Estrofes coladas na transcrição. | corrigido e conferido (lote A6) — título separado e poema em duas estrofes de seis versos, como no print |
| P53eb2828 | por | mackenzie-2026-1 q7 | inserir a linha em branco entre as estrofes | corrigido e conferido (lote A6) — poema em duas estrofes (9 + 3 versos); título à parte; comando separado da afirmação III |
| P474a411a | por | puccampinas-2027 q17 | texto-base ausente:  | para a coordenação: o texto-base em inglês (scoping review sobre T2DM) não está no print desta questão; está na q15 (print q/015.webp); além disso a questão é de Inglês e está classificada em Português P01.2 |
| Pa65cc39c | por | puccampinas-2027 q2 | A questão (PUC-Campinas 2027, q. 2) aparece só com o comando e as alternativas: falta o texto-base “A era da facilidade” (Calligaris), que está na questão 1 (P567a40b3) e serve às  | para a coordenação: o texto-base "A era da facilidade" (Calligaris) não está no print desta questão; está na q1 (P567a40b3) e serve às q1 a 8 |
| P3e12f486 | por | uea-2021 q1 | “desde a infância” vem do romance (texto-base-d12) | para a coordenação: texto-base está em outra questão (estrutural) |
| P0987d5eb | por | uea-2025-exa q36 | versos emendados na transcrição | corrigido e conferido (lote A6) — poema em 12 versos numa estrofe só, como no print |
| P57ae526e | por | ueg-2021-2 q13 | versos colados | corrigido e conferido (lote A6) — poema em 11 versos, um por linha, numa estrofe só |
| P2a798bcf | por | uema-paes-2020 q13 | varredura SR-T: enun[2] = '1': número solto (de questão, página ou linha?); enun[3] = '5': número solto (de questão, página ou linha?) | a fazer |
| Pf8427473 | por | uerj-2020-1 q15 | conto “Cena antiga” não aparece na questão (texto-base-d12) | para a coordenação: texto-base está em outra questão (estrutural) |
| P65667e3b | por | uft-2024-1 q14 | Os fragmentos de 'Aramides Florença', 'Lia Gabriel' e 'Maria Cora' (textos de apoio) aparecem antes, junto da questão 12 da prova (uft-2024-1), e não estão no texto nem no print de | para a coordenação: os fragmentos de apoio (Aramides Florença, Lia Gabriel, Maria Cora) não estão no print desta questão; estão junto das q12-13 da prova uft-2024-1 |
| P4b81dbef | por | ufu-2025 q63 | Negrito fora de lugar na referência: “TELLES, L. F**. Invenção e memória**.” (no print, o título do livro em destaque). | corrigido e conferido (lote A6) — negrito da referência só no título do livro |
| Pc5375f39 | por | unemat-2022-2 q30 |  | não procede (~~ é itálico da prova) |
| P667c4785 | por | unemat-2024-1 q31 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("campa") | corrigido e conferido (lote A7) — 'campa' não é lixo: é o título do poema (minúsculo no print). Corrigido: faltava o verso '*' antes do '+'; versos agrupados numa estrofe (um verso por linha), título separado; fonte numa linha só |
| P0e3b9197 | por | unesp-2020 q10 | Versos colados na transcrição: "Mas que venho a estranhar, se estão presentes Meus males, com que tudo degenera!"; no print são dois versos. | corrigido e conferido (lote A6) — último terceto em três versos; itálico do título na alt. B unificado |
| P6bf138e1 | por | unesp-2024-2 q11 | Transcrição do soneto com versos colados: “Encantado e aumentando o próprio encanto, Tereis notado...” e “Que eu, por mim, não conheço coisas tristes, Que mais aflijam...”; no prin | corrigido e conferido (lote A6) — versos 2-3 e 7-8 separados, como no print |
| P5fefba9d | por | unesp-2026 q41 | Versos colados na transcrição: "Quando eu saí de casa trouxe muita mágoa Isso há mais ou menos seis anos atrás [...]" e "Diz que o rosto dele é parecido com o meu É, diz..."; no pr | corrigido e conferido (lote A6) — versos colados separados, como no print |
| P2d94eff4 | por | unesp-2026-2 q60 | Transcrição junta dois versos numa linha: "Será que é tempo que lhe falta pra perceber? Será que temos esse tempo pra perder?"; no print são versos separados. | corrigido e conferido (lote A6) — versos separados como no print (inclusive "Calma" e "de alma" em linhas próprias) |
| P95246c76 | por | unicamp-2021 q8 | Transcrição: o link da fonte está quebrado em pedaços ("...fernanda-young-sent" / "encia-" / "cafonice-detesta-arte...") e o comando "Essa releitura do significado de “cafona” sali | corrigido e conferido (lote A6) — link da fonte reunido numa linha; nota *cafona e comando viraram parágrafos separados, como no print |
| P01712596 | por | unicamp-2025 q41 | Duas falas fundidas numa linha: “– Nesse caso não importa por onde você vá – disse o Gato. – ...conquanto que eu chegue a algum lugar – acrescentou Alice como explicação.”; no prin | corrigido e conferido (lote A6) — fala de Alice separada da do Gato; cada fala/parágrafo um bloco; títulos do livro em itálico; fonte em parágrafo próprio |
| P5eba24dd | por | unioeste-2021 q14 | aluno: avisar o erro 'a simples a presença' da alternativa A | corrigido e conferido (lote A6) — alt. A "a simples presença"; capitular "Estamos"; título centralizado à parte; parágrafos e intertítulos separados como no print; instrução 08 a 14 num parágrafo |
| Pde1125e4 | por | unirg-2026-2 q18 | varredura SR-T: enun[0] = '10': número solto (de questão, página ou linha?) | a fazer |
| P025157d5 | por | unirg-2027-1 q17 | varredura SR-T: enun[0] = '13': número solto (de questão, página ou linha?) | a fazer |
| P37973dc4 | por | unitins-2020-1 q41 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("eia e analise o fragmento a se") | corrigido e conferido (lote A1) — letra inicial restaurada (“Leia”) conferida no print; fonte alinhada à direita |
| Pa7a58868 | por | unitins-2020-1 q42 | O texto começa por “eia com atenção” (no print: “42 - Leia com atenção”, falta o “L”) e a alternativa B termina em “corretas.l” (no print: “I e II estão corretas.”, o “l” sobra). C | corrigido e conferido (lote A1) — letra inicial restaurada (“Leia”) conferida no print; 24 versos numa estrofe só (como no print); alternativa B sem o “l” sobrando; URL da fonte sem espaço |
| Pffcc2693 | por | unitins-2020-1 q43 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("eia e analise com atenção o te") | corrigido e conferido (lote A1) — letra inicial restaurada (“Leia”) conferida no print; “Texto 1” em parágrafo próprio; fontes num bloco alinhado à direita (negrito de “Quaresm” mantido como no print) |
| Pd4acbde0 | por | unitins-2020-1 q44 | Comando começa com 'om base' (falta o 'C' de 'Com base'); confira no print. | corrigido e conferido (lote A1) — letra inicial restaurada (“Com”) conferida no print; poema reorganizado em 5 estrofes (um verso por linha), fontes alinhadas à direita como no print |
| Pac2099a2 | por | unitins-2021-1 q43 | Transcrição junta a fonte ao comando e perde o 'E' de 'Em': 'Editora Aguilar, 1994 m relação ao soneto'. Falta separar a fonte e escrever 'Em relação'. | corrigido e conferido (lote A2) — fonte separada do comando ("Em relação"); soneto em 4 estrofes, um verso por linha |
| P8cfa08ec | por | unitins-2021-1 q45 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("obre a vida e as obras de Lima") | corrigido e conferido (lote A2) — restaurado o "S" de "Sobre" no início |
| Pca73002b | por | unitins-2024-2 q40 | transcrição: A transcrição da letra junta versos numa mesma linha (“Enquanto seu discurso ‘tá pronto na internet Prenderam o neguinho...”, “Pro terror de vocês (preto demais, preto | corrigido e conferido (lote A2) — letra com um verso por linha (versos colados separados), em itálico como no print; compositores numa linha à direita |
| P4ef6447c | por | unitins-2025-1-c2 q45 | Transcrição junta versos do poema numa mesma linha (versos 3–5 e 6–7); no print cada verso está em sua linha. Também quebra a referência em 'p.\n\n161'. | corrigido e conferido (lote A2) — um verso por linha como no print; referência numa só linha alinhada à direita |
| Pc59cba33 | por | upe-ssa3-2024 q5 | falta o Texto 3 na transcrição | corrigido e conferido (lote A6) — texto-base (apresentação + Texto 3 de Clara dos Anjos + referência) incluído, conferido contra o print |
| Pb553948c | qui | uerr-2021 q29 | Nome científico com marcação de riscado: '~~Ziziphus jujuba~~s'; no print é itálico, 'Ziziphus jujubas'. | conferido, sem mudança (lote A7) — conferido: o defeito apontado não procede — '~~' é a marca de itálico do projeto, e no print só 'Ziziphus jujuba' está em itálico (o 's' final é redondo); resto idêntico ao print |
| Pbf8a2c7d | qui | unirg-2026-2 q36 | varredura SR-T: enun[0] = '16': número solto (de questão, página ou linha?) | a fazer |
| P7b11e4fd | qui | unitins-2020-1 q29 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("o ano de 1987, na cidade de Go") | corrigido e conferido (lote A1) — letra inicial restaurada (“No”) conferida no print; fonte alinhada à direita |
| P5e069cf1 | qui | unitins-2021-1 q26 | varredura SR-T: início do texto sem a letra capitular ou com lixo de OCR ("ma porção limitada de matéria ") | corrigido e conferido (lote A2) — restaurado o "U" de "Uma" no início |
| P0c15e58e | qui | unitins-2021-1 q27 | Texto começa cortado: 'iguel propôs' (no print: 'Miguel propôs'). | corrigido e conferido (lote A2) — restaurado o "M" de "Miguel" no início |

## Questões sem transcrição (texto que os revisores leem) — 417

| id | matéria | prova | defeito apontado | status |
|---|---|---|---|---|
| P885a8ef9 | bio | acafe-2021-verao q47 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P7f365563 | bio | cederj-2021-2 q8 | DADO P7f365563 (B01.4): alternativa D aparece como "a mitocôndria.ii". | a fazer |
| P96f3a9da | bio | fatec-2023-2 q36 | DADO P96f3a9da (B02.2): alternativa E e enunciado divergem do print (ver trabalho/bio-B02.2-2.dados.json: E = "Gorduras 2,8"). | a fazer |
| Pca55b5f5 | bio | fatec-2023-2 q7 | DADO B03.4 (ver trabalho/bio-B03.4-{1,2}.dados.json): P4cb3286 ("micro- -organismos"; "05" no fim da E), Pca55b5f5 (linha repetida; "07" no fim da E), Pc226b9ab (texto de apoio col | a fazer |
| Pc226b9ab | bio | fatec-2026-2 q1 | DADO B03.4 (ver trabalho/bio-B03.4-{1,2}.dados.json): P4cb3286 ("micro- -organismos"; "05" no fim da E), Pca55b5f5 (linha repetida; "07" no fim da E), Pc226b9ab (texto de apoio col | a fazer |
| P2fbd0593 | bio | fuvest-2027 q61 | Transcrição da alternativa E termina com '#####'. | a fazer |
| P9d249c5f | bio | puccampinas-2024 q34 | P9d249c5f (B08.1): o texto das alternativas no site está corrompido ("IL, IIev."); no print: A) I, II e V; B) III, IV e V; C) II, III, IV e V; D) I, III e V; E) I, II e IV. Conferi | a fazer |
| P6d033b55 | bio | pucrs-2022 q47 | DADO P6d033b55 (B02.3): lixo da figura no texto da alternativa D e quebra de linha depois do "I.". | a fazer |
| P03983371 | bio | udesc-2024-1 q16 | DADO P03983371 e P523fcc3e (B03.5): ver trabalho/bio-B03.5-2.dados.json e bio-B03.5-3.dados.json. | a fazer |
| P426fe963 | bio | uea-2027-bio q5 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P410fee23 | bio | uerj-2023 q28 |  | a fazer |
| P97ede54c | bio | uerj-2025-1 q36 | DADO P97ede54c (B02.5): alternativa D veio "hemoglobina 36". | a fazer |
| P3e631920 | bio | uerr-2026 q41 | DADO B03.4 (ver trabalho/bio-B03.4-{1,2}.dados.json): P4cb3286 ("micro- -organismos"; "05" no fim da E), Pca55b5f5 (linha repetida; "07" no fim da E), Pc226b9ab (texto de apoio col | a fazer |
| P2cf1e5c1 | bio | ufjf-pism3-2020 q12 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P741cd655 | bio | ufjf-pism3-2024 q11 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| Pf34120b0 | bio | ufrr-2025 q19 | DADO Pf34120b0 (Unespar 2024): alternativa E traz a legenda da figura colada ("planta de mimosa imperturbada planta de mimosa quando tocada"); pelo print termina em "aumentando sua | a fazer |
| Pc955258e | bio | ufu-2024 q7 |  | a fazer |
| P50d4c94e | bio | unifor-2026-2 q27 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P40d9ac92 | bio | unirg-2026-1 q19 |  | a fazer |
| P05c39044 | bio | urca-2024-2 q46 | DADO P05c39044 (B02.5): acentos e hifenização quebrados no texto e nas alternativas. | a fazer |
| P9c02b2ee | bio | urca-2024-2 q48 | DADO P9c02b2ee (B02.1, URCA): acentos e hifenização quebrados no texto. | a fazer |
| P523fcc3e | bio | urca-2025-1 q47 | DADO P03983371 e P523fcc3e (B03.5): ver trabalho/bio-B03.5-2.dados.json e bio-B03.5-3.dados.json. | a fazer |
| Pdfdb7ef7 | bio | urca-2025-3 q60 | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| Pee71c40f | fis | unemat-2025-1 q6 | - DADO Pee71c40f (F02.1): no print as letras das alternativas estão trocadas ((A) 72,3; (A) 166,5; (B) 70,2; (D) 70,1); a   ordem usada no site só é explicada no alerta, que o alun | a fazer |
| Pa974fbf0 | fs | fuvest-2025 q44 | texto_da_prova começa com "{44}" (sobra da extração do número da questão) | a fazer |
| P79c7da1d | fs | fuvest-2025 q7 | alternativa E traz lixo de extração: "Apelo à ignorância. #####" | a fazer |
| Pf9e91a39 | fs | puccampinas-2026 q43 | alternativas transcritas sem o travessão do print ("Transição – o assombro..." virou "Transição  o assombro...") | a fazer |
| P02fca86d | fs | pucsp-2024 q21 | texto_da_prova ilegível (fonte com codificação quebrada na extração do PDF): o verbete de Abbagnano e o comando aparecem como caracteres trocados; a alternativa E tem lixo no fim ( | a fazer |
| P2f4a676c | fs | pucsp-2024 q22 | texto_da_prova ilegível (codificação de fonte quebrada); o texto certo está só no print. Recopiar da camada de texto da prova. | a fazer |
| P5144d109 | fs | pucsp-2025 q21 | alternativa E com resto de extração no fim: "preponderância da acumulação material. , j p p" | a fazer |
| P6bb09505 | fs | pucsp-2025 q22 | alternativa E termina com lixo de extração: "p , p ç p" | a fazer |
| Pe0a965b8 | fs | uece-2022-1 q68 | Alternativa D transcrita com espaço no meio da palavra: "pré- socráticas" (no print: "pré-socráticas"). | a fazer |
| P983e8400 | fs | uel-2023 q45 | Alternativa E termina com "R A S C U N H O" (texto do rodapé da prova colado na alternativa); a legenda da figura ("aulasdeﬁsica.com") também entrou no texto; ligaduras "ﬁ" no text | a fazer |
| P12cf9dd9 | fs | uema-paes-2020 q32 | texto_da_prova com quebras de linha do print no meio das frases ("em sala\nde aula", "identificar o seu\npragmatismo") | a fazer |
| P0024186d | fs | uerj-2027-1 q15 | alternativa D traz o número da questão colado: "silogismo 15" | a fazer |
| P92fbf62e | fs | ufsm-2023 q17 | texto_da_prova sem campo "alternativas" e com as letras fora de ordem (c b a e d); pelo print: a falsa analogia, b apelo à autoridade, c falsa dicotomia, d petição de princípio, e  | a fazer |
| P23ad9168 | fs | ufsm-2026 q46 | Hífens moles (U+00AD) no meio das palavras ao longo do texto e das afirmativas. | a fazer |
| P6091aa14 | fs | uft-2022-1 q47 | texto_da_prova com palavras quebradas uma por linha ("avanços / tecnocientíficos. / Uma / dessas..."); conferir a transcrição contra o print | a fazer |
| Pdaefa4eb | fs | uft-2024-2 q33 | texto_da_prova com quebras de linha da justificação do print ("períodos,\nconhecidos\ncomo\n...") | a fazer |
| Pd41f77ac | fs | unemat-2022-2 q19 | texto_da_prova com palavras quebradas uma por linha ("(Portugueses, / Franceses, / etc.)", "a / uma / cordialidade..."); conferir a transcrição contra o print | a fazer |
| P8d929123 | fs | unemat-2024-1 q25 | texto_da_prova inclui o cabeçalho "Questão 25" e as quebras de linha da justificação do print ("Le\nmonde\ndiplomatique\nBrasil\n[on\nline]"); título do artigo sem negrito e "on li | a fazer |
| Pf40be018 | fs | unesp-2026-2 q55 | Alternativa C com "funda- mentos" (hífen de quebra de linha mantido). | a fazer |
| Ped4338bf | fs | unespar-2023 q50 | Aspas do texto de Nietzsche viraram "―" e "‖" (caracteres errados na extração). | a fazer |
| P3682c147 | fs | unicamp-2025 q22 | Hífens moles (U+00AD) seguidos de espaço em "inteligên­ cia" (alternativa B) e "sen­sato"/"Re­pública" no texto. | a fazer |
| P601cedc4 | fs | unicentro-2022 q35 | Texto começa com "2" (número do caderno/página) e tem ligaduras "ﬁ" ("aﬁrmativas"). | a fazer |
| P22eb1e70 | fs | unicentro-2026 q36 | alternativa B com hifenização quebrada: "cida- dãos" | a fazer |
| Pede1bf5e | fs | unicentro-2027 q34 | alternativa B transcrita com hífen de quebra de linha: "interpreta- ção" (no print: "interpretação") | a fazer |
| P504975ec | fs | unicentro-2027 q36 | texto_da_prova com ligaduras tipográficas ("síﬁlis", "aﬁrmativas", "justiﬁca") e "Tuskegge" na fonte; buscas e citações não batem com o texto normal | a fazer |
| Pef097a7a | fs | unicentro-2027 q39 | Texto começa com "6" (número da página) e tem ligaduras "ﬁ". | a fazer |
| P8495123d | fs | unioeste-2021 q36 | Alternativas B, C e E no texto transcrito com hífen invisível (soft hyphen) e espaço no meio das palavras: "temá­ ticas", "esfe­ ras", "divin­ dade", "cau­ salidade". O print está  | a fazer |
| Pfb47dcf8 | fs | unioeste-2021 q38 | texto_da_prova tem hífens de quebra de linha invisíveis ("pensa­mento", "da­quilo", "COR­RETA") | a fazer |
| Pbebdc0c9 | fs | upe-ssa3-2020 q35 | texto da alternativa E traz colado o crédito e o texto de Buzzi | a fazer |
| P99303158 | fs | upe-ssa3-2020 q42 | alternativas sem campo 'alternativas' separado: estão coladas no texto_da_prova | a fazer |
| P99c39a3f | fs | upe-ssa3-2021 q40 | alternativas sem campo 'alternativas' separado: estão coladas no texto_da_prova ("a) Filosofia. b) Ciência...") | a fazer |
| P58a95d4a | fs | upe-ssa3-2022 q37 | texto da prova com aspas trocadas por "―" e "‖" (erro de extração) | a fazer |
| Pf1852230 | fs | upe-ssa3-2024 q38 | sinopse do filme no texto_da_prova com uma palavra por linha ("No / longa-metragem / Um / ato..."): reorganizar | a fazer |
| P852bea94 | fs | utfpr-2024 q29 | texto_da_prova com uma palavra por linha ("condições / históricas / políticas..."): reorganizar em parágrafo | a fazer |
| Pdae6f7cd | geo | acafe-2026-verao q63 | alternativa D traz colado o texto da figura: "América Europa África Ásia Oceania Anderson de Andrade Pimentel / Arquivo da Editora" | a fazer |
| P1612c186 | geo | einstein-2022-2-enf q23 | Hifenização da quebra de linha nas alternativas: 'convecti- vas' (B), 'escul- tores' (C) e 'rota- ção' (E). | a fazer |
| P5d464e16 | geo | enem-2020 q67 | Alternativa E com a palavra partida: 'metamorfi smo'. | a fazer |
| P6c7bd1b6 | geo | enem-2024 q46 | Marca d'água '2024ENEM2024ENEM...' colada no fim do texto_da_prova. | a fazer |
| P429ffc1d | geo | enem-2024 q83 | Transcrição termina com a marca-d'água repetida “ENEM2024ENEM2024...” colada depois da alternativa E. | a fazer |
| P63bf1f6d | geo | fatec-2026-2 q51 | alternativa E com o texto da rosa dos ventos colado ("N NE ENE ... NNW = North-northwest"); o certo é só "Sudoeste e Sul-sudoeste." | a fazer |
| P6d02425d | geo | fmabc-2024 q40 | Hifenização da quebra de linha nas alternativas: 'norte- -americana' (A) e 'norte-america- na' (C). | a fazer |
| P1e1d1033 | geo | fuvest-2021 q14 | texto_da_prova é OCR do print (lixo da figura: "EN", "Va", "MEM", "(DJA" no lugar de "(D) A") e o campo alternativas está ausente; transcrever o enunciado e as alternativas A-E a p | a fazer |
| P3f0462ac | geo | fuvest-2026 q27 | A alternativa E termina com '#####' solto. | a fazer |
| P8ec8e857 | geo | pucrio-2020 q37 | Alternativa C transcrita com resto de OCR: "dinâmico. o."; no print oficial é "somente a segunda expressa um fator espacial dinâmico." | a fazer |
| P24f85c57 | geo | pucsp-2024 q26 | O texto do banco está corrompido. | a fazer |
| P37bd1c8e | geo | santacasa-2021 q36 | Hifenização da quebra de linha na alternativa E: 'oceâ- nica'. | a fazer |
| P40909f45 | geo | udesc-2024-1 q94 | texto_da_prova traz o OCR do mapa como texto solto (letras e símbolos sem sentido) e numera "Questão 44" (questão 94 no cadastro) | a fazer |
| Pd6a88abb | geo | udesc-2025-1 q98 | Transcrição traz lixo de OCR dos rótulos do mapa (“À o HA, UA Vias é mA E y ns ... dd fu º”) entre o comando e a fonte. | a fazer |
| P81e90aee | geo | ueg-2021-1 q46 | texto_da_prova com quebras de linha no meio da frase do texto de apoio ("apresentam\nno\nmapa;\nquanto\nmenor\na\ndeclividade"), vindas da justificação da prova; juntar as palavras | a fazer |
| P0ffba7f4 | geo | ueg-2022-2 q48 | (nenhum) cabeçalho '- 5 - 4 - 3 - 2' solto no texto | a fazer |
| Pea9b6cc5 | geo | uel-2021 q26 | Letras soltas "AA" no começo do texto da questão e ligadura "ﬁ" em "ﬁgura". | a fazer |
| Pd85eb625 | geo | uema-paes-2021 q17 | transcrição das alternativas deslocada | a fazer |
| Pf6a0fc35 | geo | uemg-2024 q31 | alternativa D com texto do mapa colado: 'Berlim Rio de Janeiro São Paulo Nova' (deve terminar em 'segunda-feira.'). | a fazer |
| P19a8ff3e | geo | uerj-2021 q47 | Transcrição começa pelos rótulos soltos dos eixos (180°, 120°W ... 180°) e não traz o título “Distribuição da população mundial (2000)”. | a fazer |
| P67b9c6d2 | geo | uerj-2023 q47 | alternativa D traz colado o número da questão: "Cristianismo 47" | a fazer |
| P9533d95d | geo | uerj-2024-2 q8 | texto_da_prova traz o texto-base longo da UERJ ("O que é a vida?") e alternativas vazias; a questão é respondida pelos quatro mapas do print. | a fazer |
| Pb6a86179 | geo | uerr-2024 q64 | alternativas sem campo próprio: as letras A a E estão só dentro do texto da prova; e o comando tem uma palavra por linha ("De / acordo / com / as ...") | a fazer |
| Pf4285800 | geo | uerr-2025 q65 | alternativas sem campo próprio (estão no texto da prova) e o comando tem palavras quebradas uma por linha | a fazer |
| P7733f2cb | geo | uerr-2026 q20 | texto_da_prova começa com lixo de OCR: "e\n\nQuestão 20\n<UERR225001A05E2636>" antes do enunciado; tirar ("onde o passa" é literal da prova). | a fazer |
| P8f65633e | geo | unicamp-2024 q33 | rodapé de Física colado à alternativa D | a fazer |
| Pc2751045 | geo | unicamp-2025 q1 | hifens de quebra e texto da figura colado na D | a fazer |
| P70c0ff2f | geo | unicamp-2027 q55 | alternativa D traz colado "(Elaboração: Comvest, 2026.)" | a fazer |
| P1d290ef8 | geo | unicentro-2023 q58 | Ligadura "ﬁ" (cartográﬁca, Fotograﬁa) no texto e na alternativa C; número "7" solto no início. | a fazer |
| P3b234e43 | geo | unifor-2027-1 q36 | 'Questão 36' colado no fim da alternativa E | a fazer |
| P8fe6f43a | geo | unirg-2025-2 q48 | Texto quebrado uma palavra por linha ("agropecuários / e / a / construção...", "Mapa / 1 / – / Representar..."), por justificação do PDF. | a fazer |
| P17cc9b5e | geo | urca-2023-1 q85 | OCR com acentos soltos ("poss´ıvel", "superf´ıcie", "cent´ımetros") e hifenização colada na alternativa C ("po- dem"). | a fazer |
| P5164f742 | geo | urca-2023-2 q83 | OCR: alternativa C com 'Bras´ılia' (deve ser 'Brasília'); D e E com hifenização da prova colada ('me- nos', 'me- ridiano'); enunciado com quebras de linha e hifens do PDF ('Gre-\ne | a fazer |
| P75210926 | geo | urca-2023-2 q84 | alternativa B com hifenização de quebra de linha: "gran- des" deveria ser "grandes" | a fazer |
| P4dca70ac | geo | urca-2024-1 q83 | OCR com acento solto: "poss´ıvel" (enunciado), "t´ıtulo" (alternativa A) e hífen de quebra de linha "ne- cessidade" (alternativa D). | a fazer |
| P26944151 | his | acafe-2024-verao q56 | print ilegível em 390 px sem 'Ampliar' | a fazer |
| P65a0e0b5 | his | fatec-2024-2 q1 | Alternativa E da transcrição traz colados a fonte e os rótulos do mapa ("Fonte dos dados: <http://tinyurl.com/yc26bf4v> ... OCEANO ÍNDICO"); no print ela termina em "como única for | a fazer |
| P87f16df6 | his | fuvest-2021 q43 |  | a fazer |
| P9874f5dd | his | pucsp-2024 q31 |  | a fazer |
| Peea946f2 | his | pucsp-2025 q29 |  | a fazer |
| P8e312166 | his | udesc-2024-2 q82 |  | a fazer |
| P86995d55 | his | uel-2020 q34 | texto_da_prova tem a linha de lixo "AA" depois do número da questão (34) | a fazer |
| P9d2b6d00 | his | uel-2022 q20 | texto_da_prova tem a linha de lixo "AA" depois do número da questão (20) | a fazer |
| P780d149d | his | uerr-2023 q55 | Texto da prova ilegível: OCR misturou duas colunas (trechos de outra questão sobre o regime militar) e as alternativas estão truncadas ("inctufa sociedades 1IN pirâmides"). | a fazer |
| Pbe77f8e3 | his | ufrr-2024 q47 | juntar as linhas da transcrição | a fazer |
| Pad0a7b11 | his | ufrr-2026 q47 |  | a fazer |
| P27f2f2eb | his | ufsm-2023 q1 | reordenar o enunciado e as alternativas | a fazer |
| Pa161d86b | his | unicentro-2023 q61 | ligadura "ﬁ" no lugar de "fi" ("aﬁrmativas", "ﬁguras", "reﬂexão") | a fazer |
| P98e5918b | his | unicentro-2027 q61 | ligadura "ﬁ" no lugar de "fi" ("aﬁrmativas", "especiﬁcamente", "inﬁnitesimais") | para a coordenação: texto-base está em outra questão (estrutural) |
| P9432fbb0 | his | unioeste-2022 q33 | hifens invisíveis e quebras de palavra no texto e nas alternativas ("mistifi­cado", "sen­ tidos", "atual­ mente") | a fazer |
| Pee77f1bd | his | unitins-2025-1-c2 q17 |  | a fazer |
| Pc8976cf3 | his | unitins-2026-2 q18 | Afirmativa III transcrita com uma palavra por linha (justificação do print); o texto está correto. | a fazer |
| P8a91b68d | his | urca-2023-1 q61 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtico", "eg´ıpcia") e hifenização de fim de linha no meio das palavras ("as- sociado"); o print está corre | a fazer |
| Pa6818bab | his | urca-2023-1 q62 | texto e alternativas com acentos quebrados ("dom´ınio", "per´ıodo", "esp´ırito", "n´ıvel") e hifenização partida ("manifesta- se", "ci- dadãos", "religi- osas") | a fazer |
| P27bb3191 | his | urca-2023-1 q63 | Transcrição com acento solto antes do i ("per´ıodos", "of´ıcios", "imprescind´ıvel"). | a fazer |
| Paad031fa | his | urca-2023-2 q61 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtico", "eg´ıpcia") e hifenização de fim de linha no meio das palavras ("as- sociado"); o print está corre | a fazer |
| P7a8224ed | his | urca-2024-1 q61 | transcrição quebrada | a fazer |
| P87301c55 | his | urca-2024-1 q62 | Transcrição com acento quebrado ("caracter´ısticas", "pol´ıtica", "fam´ılias"), uma palavra por linha no início ("Dentre / as / ...") e hifenização de fim de linha. | a fazer |
| P23aa3e12 | his | urca-2024-1 q63 | Transcrição com acento solto antes do i ("destru´ıda", "constru´ıram", "Dispon´ıvel"). | a fazer |
| Pf61514a6 | his | urca-2024-2 q63 | Transcrição com acentos quebrados ('per´ıodo', 'ru´ınas') e ligaduras ('ﬂerta', 'aﬁrmativas'); 'Pnix' em itálico no print. ('púbicas' está assim no original.) | a fazer |
| Pc932c434 | his | urca-2025-2 q61 | transcrição quebrada e itálicos | a fazer |
| P68b28ee5 | his | urca-2025-2 q62 | Transcrição com acento quebrado ("pol´ıtico", "caracter´ıstica", "per´ıodo", "d´ıvidas") e hifenização de fim de linha ("gran- des", "prisio- neiros"). | a fazer |
| P37da58c7 | his | urca-2025-3 q61 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtico", "eg´ıpcia") e hifenização de fim de linha no meio das palavras ("as- sociado"); o print está corre | a fazer |
| P9c82830c | his | urca-2026-1 q61 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtica") e hifenização de fim de linha no meio das palavras ("invi- abiliza"); o print está correto. | a fazer |
| Pc66456d2 | his | urca-2026-1 q62 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtico", "eg´ıpcia") e hifenização de fim de linha no meio das palavras ("as- sociado"); o print está corre | a fazer |
| P9b0c274c | his | urca-2026-1 q63 | Transcrição com acentos quebrados ('pol´ıtica', 'poss´ıvel') e quebras de linha palavra a palavra na afirmativa I; o print está correto. | a fazer |
| Pcd0e3476 | his | urca-2026-1 q66 | Transcrição com acento solto antes do i ("pol´ıtica", "decl´ınio", "per´ıodo"). | a fazer |
| Pf93b19b5 | his | urca-2026-1 q67 | Transcrição com acento solto antes do i ("cont´ınua", "acess´ıveis", "ra´ızes"). | a fazer |
| P51654770 | his | urca-2026-1 q73 | Transcrição com acento solto antes do i ("indiv´ıduos", "pol´ıticas"). | a fazer |
| P93c1a220 | his | urca-2027-1 q61 | Acentos quebrados e hifenização da extração no enunciado e nas alternativas: "f´ısica", "dispon´ıveis", "homin´ıdeos", "fenot´ıpica", "constitu´ıam", "atribu´ıam", "de- monstra", " | a fazer |
| P006a92fb | his | urca-2027-1 q62 | Transcrição com acentos quebrados do PDF ("´ı" no lugar de "í", ex.: "pol´ıtico", "eg´ıpcia") e hifenização de fim de linha no meio das palavras ("as- sociado"); o print está corre | a fazer |
| P0349fc92 | his | urca-2027-1 q65 | texto_da_prova com acentos quebrados ("C´ıcero", "ind´ıcios", "indiv´ıduos", "poss´ıvel") | a fazer |
| P24f3e64e | his | urca-2027-1 q68 | texto e alternativas com acentos quebrados ("C´ıcero", "munic´ıpios", "t´ıtulos", "pol´ıtica") | a fazer |
| Pc5ff978c | his | utfpr-2024 q19 | Enunciado e afirmativa I com quebras de linha palavra a palavra e linha em branco no meio da I; a citação está em itálico no print. | a fazer |
| Pe7d63db6 | ing | cmmg-2023-1 q54 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P82492451 | ing | cmmg-2023-1 q55 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pb9cf5129 | ing | fatec-2024-2 q46 | prova.json (fatec-2024-2, q46): alternativa E termina com " 46" colado (número da questão/página). No print, E é "O Sistema Métrico também é conhecido atualmente como Sistema Inter | a fazer |
| P51534535 | ing | fmj-2025 q32 | hifenização em C e E | a fazer |
| Pdb7dcaa7 | ing | ita-2020 q31 | txt/I01.3.json (ita-2020, q31): numerais “IH.” e “HI.” (II e III), “a IA.” (a I.A.); alternativas ilegíveis (“A()Tel.”, “B( )JLHelTl.”, “C( JH IMelV.”, “D( )LH IV.”, “E ( )HelV.”;  | a fazer |
| P088d8f13 | ing | ita-2020 q33 | txt/I01.3.json (ita-2020, q33): erros de leitura que não estão no print 033.webp: “Tf there” (If there), “George Orwels 1984” (George Orwell’s 1984), “/...]” ([...]), “Oceania”s” ( | a fazer |
| Pcc592f5b | ing | ita-2020 q35 | txt/I01.3.json (ita-2020, q35): mesmo texto com os erros da q33 (“Tf there”, “Orwels”, “/...]”, “Oceania”s”), mais “aobra 1984” (a obra 1984) na alternativa B e alternativas quebra | a fazer |
| P33a53902 | ing | ita-2020 q39 | txt/I01.3.json (ita-2020, q39): fonte quebrada uma palavra por linha e “for A. 1.” (no print: “for A. I.”); “Questão / 39” partido; “users!” (no print: users’) na alternativa B; al | a fazer |
| Pe803e787 | ing | pucrio-2027 q3 | txt/I01.3.json (pucrio-2027, q3): início do texto com uma palavra por linha ("While / thinking / of..."); números de linha/parágrafo soltos ("1 2 3 4 5", "6 7") e o número da quest | a fazer |
| Pe091555d | ing | pucsp-2024 q38 | Comando corrompido e sobra colada na E. | a fazer |
| P76d62aa0 | ing | udesc-2020-1 q33 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P49ea17ab | ing | udesc-2020-1 q34 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe5b4512d | ing | udesc-2020-1 q35 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P0ed25cb6 | ing | udesc-2023-2 q36 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P26eaa6ca | ing | udesc-2024-1 q30 | Refazer o texto da questão 30 a partir do print. | a fazer |
| Pf0fcfc0b | ing | udesc-2024-2 q35 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pd2a1071b | ing | udesc-2025-1 q32 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P7fb59ce4 | ing | udesc-2025-2 q31 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pab875f4b | ing | uema-paes-2024 q19 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P3ade0003 | ing | uema-paes-2026 q16 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pf9f6acdc | ing | uerr-2023 q15 | prova.json (uerr-2023, q15) e banco: texto_da_prova misturado com colunas de outras questões (leitura errada da página) e sem alternativas; banco com enun/alts vazios. Print 015.we | a fazer |
| P8dfbe03d | ing | uerr-2026 q11 | alternativas vazias e coladas no enunciado | a fazer |
| P0c3bf8a5 | ing | uerr-2026 q13 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P55313d02 | ing | uerr-2026 q14 | UERR 2026 q14 (mesma prova, fora deste lote): mesmo defeito; o print q/014.webp começa pelo texto do macaco, e a questão é sobre o texto do Buckingham Palace (q/012.webp). | a fazer |
| P806de7bc | ing | uerr-2026 q15 | pôr o texto do Buckingham Palace na questão | a fazer |
| P538dca25 | ing | uerr-2026 q17 | txt/I01.3.json (uerr-2026, q17): sobra colada “<UERR225001A03E2014>” logo abaixo de “Questão 17”; não está no print 017.webp. | a fazer |
| P9e4fe442 | ing | ufrr-2024 q71 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pffee7437 | ing | ufrr-2026 q72 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| P1a7344c6 | ing | ufsm-2025 q78 | texto_da_prova (app/public/conteudo/ing/txt/I01.3.json e prova.json da UFSM 2025): números de linha da prova (01, 05, 10, 15, 20, 25, 30, 35, 40) soltos e fora do lugar (ex.: "20\n | a fazer |
| P62ca9403 | ing | unespar-2023 q3 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pa3a4d893 | ing | unicentro-2026 q11 | comando cortado em "De acordo com o texto, assinale " | a fazer |
| P66871c84 | ing | unimontes-2025 q19 | texto_da_prova (app/public/conteudo/ing/txt/I01.3.json e prova.json da Unimontes 2025) e o print começam com o Texto 2 (trecho de Victor Hugo, "História de um crime", P1/P2) e a in | a fazer |
| P5849ee3c | ing | unirg-2024-1 q12 | o print desta questão não traz o texto em que ela se baseia (está no print de outra questão ou só no PDF); no site o aluno não consegue responder | para a coordenação: texto-base está em outra questão (estrutural) |
| Pb1949dea | ing | unirg-2026-1 q10 | txt/I01.3.json (unirg-2026-1, q10): trechos com uma palavra por linha ("In / a / 12-week / clinical..." e "rigorous / studies / of..."), leitura errada de texto justificado. | a fazer |
| P2dc0dce0 | ing | unirg-2026-1 q7 | "W" colado na alternativa D | a fazer |
| P4a6b6941 | ing | unitins-2024-2 q46 | prova.json (unitins-2024-2, q46): alternativa E traz colado o cabeçalho da página ("Trash or Recycling? Why Plastic Keeps Us Guessing. Did you know..."). No print, E é só "de mater | a fazer |
| Pfb092c60 | ing | urca-2027-1 q111 | hifenização colada na alternativa A | a fazer |
| Pf9999775 | ing | urca-2027-1 q113 | "Pac´ıfico" e "superf´ıcie" com acento quebrado | a fazer |
| Pe12dbaa8 | ing | urca-2027-1 q114 | "Pac´ıfico" e hifenização colada | a fazer |
| Pa96f997d | ing | urca-2027-1 q117 | hifenização colada nas alternativas A, B e C | a fazer |
| Pa7a072e6 | ing | utfpr-2025 q16 | txt/I01.3.json (utfpr-2025, q16): “quantum / computing / and / help / provide / safer” uma palavra por linha (justificação do PDF lida errado); “16.” solto no início. Print 016.web | a fazer |
| P0a08186d | mat | acafe-2022-verao q26 | Texto da alternativa D com sobra da figura. | a fazer |
| P0b6da5de | mat | cederj-2025-2 q31 | Alternativas vazias no arquivo. | para a coordenação: texto-base está em outra questão (estrutural) |
| P1fd24030 | mat | cederj-2025-2 q32 | As alternativas no texto do site saem quebradas (frações em linhas separadas). | para a coordenação: texto-base está em outra questão (estrutural) |
| P92753dba | mat | einstein-2022-2-enf q50 | O print traz a tabela periódica inteira abaixo da questão; a alternativa E no texto termina em "Classificação Periódica". | a fazer |
| P8c8fd819 | mat | enem-2024 q167 | Alternativas vazias nos dados. | a fazer |
| P1b2f9a26 | mat | famerp-2025 q72 | A tabela não se lê no texto do site. | para a coordenação: texto-base está em outra questão (estrutural) |
| Pe30eda94 | mat | fatec-2023-1 q8 | texto da alternativa E contaminado com o enunciado no banco | a fazer |
| Pc6167e4e | mat | fatec-2024-2 q23 | A fração 193/500 da alternativa C sai fora do lugar no texto do site ("500 193" na E). | para a coordenação: texto-base está em outra questão (estrutural) |
| P05c095b9 | mat | fatec-2026-2 q14 | Texto da alternativa E traz lixo da tabela ('t 0 1 5 A 0 8 20'). | a fazer |
| P1ba3ca09 | mat | ime-2024 q1 | Texto perdeu as barras de complementar. | a fazer |
| P97355a6e | mat | puccampinas-2021 q32 | O print corta o numerador da fração. | a fazer |
| P3c5d3eb4 | mat | puccampinas-2026 q23 | None | a fazer |
| P132a3b00 | mat | pucminas-2023-1 q45 | Alternativa D traz '34' (número de página do caderno). | a fazer |
| P3ed98f2e | mat | pucminas-2025-1 q42 | Alternativa D com resto da figura ("20 metros. 10 metros x metros") e comando truncado; o lado 10 m só está na figura. | para a coordenação: texto-base está em outra questão (estrutural) |
| P55aefd19 | mat | pucminas-2026-1 q43 | Texto da alternativa D traz '15 29' (número da página). | a fazer |
| P6d33ecfd | mat | pucsp-2025 q4 | Alternativa E com lixo de leitura ('ç p , j p p'). | para a coordenação: texto-base está em outra questão (estrutural) |
| Pc22ec9ed | mat | udesc-2025-1 q5 | Alternativas vazias nos dados e enunciado com OCR quebrado. | a fazer |
| P8a2e4afb | mat | ueg-2023-1 q19 | 'Três quartos' ambíguo; 2 litros de tinta não usados. | a fazer |
| Pe50b9019 | mat | uema-paes-2022 q49 | Alternativas do banco deslocadas em relação ao print (A junta A e B, B tem o texto de C, C o de D, D o de E, E vazia); conferido no print: é real. | a fazer |
| Pf04ea7af | mat | uerj-2024-1 q32 | Alternativas no texto do site como "5 2", "7 2". | para a coordenação: texto-base está em outra questão (estrutural) |
| P8e600f71 | mat | uerj-2025-1 q6 | Texto da alternativa com '06' colado | a fazer |
| Pead1bbe6 | mat | uerj-2025-2 q1 | '273 01' com lixo de leitura. | para a coordenação: texto-base está em outra questão (estrutural) |
| Pc1b28bcd | mat | uerj-2025-2 q29 | Texto da alternativa com '29' colado | a fazer |
| P0e73d981 | mat | uerj-2026-1 q29 | Texto da alternativa com '29' colado | a fazer |
| P28b460fc | mat | uft-2024-1 q31 | Alternativas aparecem como '30  a' (a = 30). | para a coordenação: texto-base está em outra questão (estrutural) |
| P63c1b7f7 | mat | unemat-2026-1 q13 | 'X' maiúsculo na alternativa C. | a fazer |
| P9f5603b7 | mat | unesp-2021-exh q89 | A expressão P = 1 + 9h/400 só está no print. | para a coordenação: texto-base está em outra questão (estrutural) |
| Pd4ed1f8a | mat | unicamp-2021 q32 | A reação no texto-base não tem a seta (o print tem). | para a coordenação: texto-base está em outra questão (estrutural) |
| P750e358a | mat | unicamp-indigena-2021 q36 | Enunciado escreve 'b² − 4aa'. | a fazer |
| P089bb956 | mat | unifor-2026-2 q14 | "Ampliadas" e alternativas 1:n. | a fazer |
| Pdfcd347b | mat | upe-ssa3-2023 q19 | Texto da alternativa E colado com o quadro e a citação do blog (erro de extração). | a fazer |
| Pd91e2943 | mat | urca-2024-2 q30 | Alternativa E traz lixo do cabeçalho ('42 QUÍMICA - 31 A 45'). | a fazer |
| P92216371 | por | acafe-2021-verao q4 | As alternativas não estão separadas em `alternativas`: ficam dentro do texto, entre linhas de tracejado ('-----'); a URL da fonte tem 'cai-0-djunho' (quebra de linha da prova). | a fazer |
| P8d435cdb | por | acafe-2023-inverno q5 | O sublinhado de 'Portanto' (que a alternativa D cita como 'palavra sublinhada') não aparece na transcrição; só no print. | a fazer |
| Pc362efb5 | por | acafe-2023-verao q5 | A alternativa D termina com a referência 'Disponível em: https://www.sindicatocp.org.br/... Acesso em 18 ago 2022.', que no print é o crédito do Texto 1, não parte da alternativa;  | a fazer |
| P3810b8af | por | acafe-2024-inverno q10 | Números de linha (1 a 13) transcritos em linhas soltas entre as linhas do Texto 4; a legenda do Texto 5 aparece repetida no fim ('Me curei da DENGUE com:' / 'Dengue: fake news...') | a fazer |
| P3c834c10 | por | acafe-2024-verao q7 | Transcrição sem o infográfico (só a referência); o texto do quadro está só no print. | a fazer |
| P652ff7d7 | por | acafe-2025-inverno q1 | Números de linha do Texto 1 aparecem soltos depois de cada linha, deslocados em uma posição em relação ao print (no print, o número vem antes da linha). | a fazer |
| Pea8b781c | por | acafe-2026-verao q1 |  | a fazer |
| Pff18ceea | por | acafe-2026-verao q4 | Os números de linha (1 a 24) ficam intercalados como linhas próprias entre as linhas do texto, quebrando a leitura; retirar ou pôr à margem como na prova. | a fazer |
| P672d4bc8 | por | cederj-2023-1 q1 | Transcrição tem números soltos ('5 0 5 01') antes do parágrafo 'Leandro Roque de Oliveira...' (numeração de linhas e da questão da prova). | a fazer |
| Pd0dff388 | por | einstein-2021 q8 | Números das notas de rodapé colados às palavras ('Adônis1', 'volucres2', 'Apolo3', 'Inscientes4') e cabeçalho 'QUESTÃO 08' no texto. | a fazer |
| Pd3295201 | por | einstein-2021-2-enf q3 | Alternativa A com hífen de quebra de linha: 'imprevisí- vel'. | a fazer |
| P85033ae6 | por | enem-2021 q21 | aluno: transcrição quebrada | a fazer |
| P7a86eb5d | por | enem-2024 q32 | aluno: transcrição com 'ENEM2024' repetido | a fazer |
| Pf07435bc | por | enem-2025 q31 | aluno: poema só no print | a fazer |
| P144d0dbb | por | enem-2025 q9 | Transcrição traz os números de linha 1 a 45 empilhados, um por linha, entre o subtítulo e o texto da crônica. | a fazer |
| P53cae572 | por | famerp-2023 q7 | Hifens invisíveis (U+00AD) dentro de palavras ('sobre­tudo', 'f­azendo', 'e­spantando', 'r­egião', 'o­utros', 'e­stranho'), hifens de quebra de linha e número da nota colado à pala | a fazer |
| P2771d625 | por | fatec-2020-1 q3 | Alternativa E termina com '03' solto ('nesses períodos. 03'): resto da numeração da prova na transcrição. | a fazer |
| P3de676ca | por | fatec-2024-2 q26 | Início da transcrição duplicado: 'Leia uma passagem da obra', 'O Livro dos Abraços', ', de Eduardo Galeano, escritor uruguaio que' e 'retratou a América Latina...' aparecem duas ve | a fazer |
| P58229dce | por | fatec-2026-1 q53 | Alternativa E termina com 'Questão 53' grudado (cabeçalho da prova colado na transcrição). | a fazer |
| P5bf12e24 | por | fmabc-2023 q1 | Alternativas com espaço dentro da palavra ('correçã o', 'posiçã o', 'situaçã o') e hífen de quebra de linha ('con- flito'); números das notas colados às palavras ('flux1', 'comenos | a fazer |
| P9889395d | por | fmabc-2023 q10 | Transcrição com espaço dentro da palavra: “descriçã o”, “admiraçã o”, “relaçã o” (comando e alternativas A e D); no print está sem espaço. | a fazer |
| Pe8c914eb | por | fmabc-2023 q3 | Comando com “relaçã o” e “situaçã o” (no print, “relação” e “situação”); o texto está em Unicode decomposto (acentos como caracteres combinantes), o que atrapalha busca e cópia. | a fazer |
| P1ad910b7 | por | fmabc-2025 q1 | Hifenização do layout na apresentação e no conto (“Os pas-/sarinhos”, “retirar-/-se”, “orva-/lho” etc.). | a fazer |
| P78b9c673 | por | fmj-2020 q6 | o texto da prova no site junta as estrofes; o print tem 8 estrofes de 6 versos | a fazer |
| Pa72e72fa | por | fuvest-2022 q24 | Transcrição começa com o número da questão ('24') solto antes do poema. | a fazer |
| Pbfa7a31a | por | fuvest-2025 q10 | Alternativa E termina com “#####” (lixo de extração). | a fazer |
| Pe96d3de9 | por | fuvest-2027 q8 | OCR de texto justificado: “cultura / escrita. / À / revelia / dos / contemporâneos / que” e “letradas / floresciam / nos / mais / diversos / espaços. / Os” saem com uma palavra por | a fazer |
| Pc937c585 | por | mackenzie-2026-1 q2 | Texto II só na imagem | a fazer |
| Pc02ba2c3 | por | mackenzie-2026-1 q3 | Espaço dentro das palavras no Texto I e na alternativa A ('informaçã o', 'açã o', 'relaçõ es', 'criaçã o', 'descodificaçã o', 'multissignificaçã o', 'manifestaçã o'); número '11' s | a fazer |
| Pae577754 | por | mackenzie-2026-2 q3 | Transcrição do Texto I abre com os números de linha 01 a 22 soltos, antes do texto, e a letra do Texto II tem versos com linhas em branco duplicadas; números de linha devem acompan | a fazer |
| P09ee1ed4 | por | mackenzie-2027-1 q1 | Texto III com palavras partidas pela extração: “funçã o”, “aquisiçã o”, “combinaçõ es” (no print, “função”, “aquisição”, “combinações”). | a fazer |
| Pb089dc62 | por | mackenzie-2027-1 q2 | Mesmo Texto III da questão 1: “funçã o”, “aquisiçã o”, “combinaçõ es” (no print, sem o espaço). | a fazer |
| P9ba197f5 | por | puccampinas-2023 q5 | Transcrição da alternativa E com palavras coladas: “sea nossa” e “desdobrandoe”; no print está “se a nossa” e “desdobrando e”. | a fazer |
| P88887a06 | por | puccampinas-2024 q1 | Texto-base (comum às questões 1 a 3 da PUC-Campinas 2024: P88887a06, Pdf5f2d07, Ped8b845a): “subordinadoa ele” (no print, “subordinado a ele”); “monoteistas” sem acento (no print,  | a fazer |
| Pdf5f2d07 | por | puccampinas-2024 q2 | Mesmo texto-base de P88887a06 (mesmos defeitos) e, na alternativa E, “sema existência” (no print, “sem a existência”). | a fazer |
| Ped8b845a | por | puccampinas-2024 q3 | Mesmo texto-base de P88887a06 (mesmos defeitos). | a fazer |
| Pd8a14ba6 | por | puccampinas-2026 q1 | Transcrição perdeu o travessão em 'ganhe um valor novo  o de lugar de resistência' (sobra espaço duplo) e mantém hifens de quebra de linha ('na-/da', 'de-/cente', 'cruel-/dade'). | a fazer |
| P2457d5e2 | por | puccampinas-2026 q3 | o travessão foi perdido em “ganhe um valor novo  o de lugar” (print: “valor novo – o de lugar”); a transcrição mantém as quebras de linha do print com hífen de partição (“na-/da”,  | a fazer |
| Pa7c36ebc | por | puccampinas-2026 q4 | mesmo texto de P2457d5e2: travessão perdido em “valor novo  o de lugar” e quebras com hífen de partição (“cruel-/dade”). | a fazer |
| P293f6de3 | por | puccampinas-2027 q3 | mostrar o texto “A era da facilidade” junto da questão 3 | para a coordenação: texto-base está em outra questão (estrutural) |
| P451e53d4 | por | pucsp-2024 q40 | texto_da_prova ilegível (fonte com codificação quebrada); conferir se o site mostra o print | a fazer |
| Pddbaf0b2 | por | pucsp-2024 q47 | professor e aluno: transcrição ilegível e lixo na alternativa E | a fazer |
| Pae20f183 | por | pucsp-2024 q50 | poema de Drummond ilegível na transcrição; alternativa E termina com lixo | a fazer |
| P1b846dc3 | por | pucsp-2025 q41 | Lixo de transcrição na alternativa E. | a fazer |
| P7f67c09f | por | pucsp-2025 q42 | Transcrição embaralhada: o comando (“A obra visual da artista Silvana Mendes...”) e as fontes aparecem colados depois da alternativa E, com lixo de OCR (“p ç p , j p p”); a obra (T | a fazer |
| Pd6e38683 | por | pucsp-2025 q46 | Transcrição da alternativa E termina com lixo de OCR (", j p p"); "coraçõ es" vem partido; o poema perdeu as quebras de estrofe (4/4/3/3) que o print mostra. | a fazer |
| P2f2c8bc1 | por | pucsp-2025 q48 | Transcrição: o trecho de Capitães da Areia (de “Eles furtavam” até a fonte) e lixo de OCR (“Questão 48 q q p , p , p”) estão colados no fim da alternativa E; o texto_da_prova tem s | a fazer |
| P8532034b | por | pucsp-2026 q40 | lixo de extração na alternativa E | a fazer |
| P434af917 | por | santacasa-2026 q1 | a transcrição tem 4 hifens invisíveis (U+00AD) no meio de palavras: “i­ntitulado”, “a­ssume” (alternativa C), “c­adáver”, “m­elhor”. | a fazer |
| P10912a6c | por | udesc-2020-1 q41 | afirmativa V depende do livro inteiro (texto-base-d12) | para a coordenação: texto-base está em outra questão (estrutural) |
| P56aea9e8 | por | udesc-2024-1 q40 | Transcrição: “12. Ed.” na referência (no print, “1ª. Ed.”); “levandoo leitor” na alternativa B (no print, “levando o leitor”); linha 11 partida em pedaços (“de um / lado, / lembra- | a fazer |
| P3124ab41 | por | udesc-2024-1 q42 | alternativas com lixo de OCR e sem campo de alternativas | a fazer |
| Pebd38424 | por | udesc-2024-1 q43 | banco sem o campo alternativas; texto_da_prova com OCR quebrado ("Cc.", "Aleitura", "avó"); conferir se o site mostra o print | a fazer |
| P54279fd0 | por | udesc-2024-1 q50 | Transcrição com OCR ruim: rótulos das proposições (“/-”, “l-”, “Hl-”) e das alternativas (“afirmativas / e V”, “/, Ille V”). No print: I, II, III e alternativa D = “I, III e V”. A  | a fazer |
| P4d051390 | por | udesc-2024-2 q44 | numeração das proposições e alternativas errada; perderam-se os sublinhados de que III e IV dependem | a fazer |
| P497ef33d | por | udesc-2024-2 q49 | “Il” no lugar de “II” | a fazer |
| P23d99f05 | por | udesc-2024-2 q50 | Erros de OCR conferidos no print (udesc-2024-2/q/050.webp): “comoa” (como a), “Naúltima” (Na última), “segundoo” (segundo o); o número de linha “05.” e o “10.” soltos no meio do te | a fazer |
| P528b41db | por | udesc-2025-1 q44 | Transcrição com defeitos de OCR: sequências das alternativas ilegíveis (“A()F-F>-V>OV—V” etc.; no print: A F–F–V–V–V, B F–F–V–V–F, C V–V–F–V–V, D V–F–F–F–F, E F–V–F–V–F), “Aleitura | a fazer |
| Pf9f9aee8 | por | udesc-2025-1 q49 | Erros de OCR conferidos no print: 'queimadoe' (queimado e), 'cnamado' (chamado), 'mãose' (mãos e), 'relaçãoà' (relação à); números romanos lidos como '/.', 'Il.', 'Il.' (I., II., I | a fazer |
| Pa54f4d18 | por | udesc-2025-2 q47 | sublinhar talhe e trigueiro na transcrição | a fazer |
| P84907ee4 | por | udesc-2026-1 q42 | “figueirón” (linha 9) está em itálico no print; a transcrição perdeu o itálico. | a fazer |
| Pda52244a | por | udesc-2026-2 q39 | banco sem o campo alternativas; texto_da_prova com OCR da charge ("Ea", "DXAd") e sequências quebradas ("AC)", "F-F-V>-V-V"); conferir se o site mostra o print | a fazer |
| Pa141ebdf | por | udesc-2026-2 q46 | o Texto 11 está quebrado palavra por palavra em várias linhas (“pescadores,” / “verdureiros,” / “leiteiros,” / “gente” ...); no print é um parágrafo corrido de 4 linhas (só a linha | a fazer |
| P50ba6795 | por | udesc-2026-2 q49 | “substitui” no lugar de “substituiu” | a fazer |
| P6276f58b | por | uea-2027-exa q28 | A transcrição perde o sublinhado de "manias já extintas" no enunciado (o print mostra o sublinhado); o comando fala em "expressão sublinhada". | a fazer |
| P297d57f8 | por | uea-2027-hum q28 | A transcrição perde o sublinhado de "manias já extintas" no enunciado (o print mostra o sublinhado); o comando fala em "expressão sublinhada". | a fazer |
| Pe63ae6e1 | por | uece-2021-1 q3 | Números de linha (01 a 125) transcritos em blocos soltos, separados do texto; 'ex-excravizada' e 'Sojouner' estão assim no print da prova (não é erro de transcrição). | a fazer |
| P07040929 | por | uece-2024-2 q2 | Os números de linha (01 a 23) aparecem soltos num bloco antes dos versos, separados deles; retirar ou alinhar com os versos como na prova. | a fazer |
| P45441d7f | por | ueg-2022-1 q12 | Erro da própria prova: a legenda data "A lição de anatomia do dr. Tulp", de Rembrandt, como 1682; a pintura é de 1632. Não muda a resposta. | a fazer |
| P140c06a3 | por | ueg-2022-2 q31 | Gabarito B (UEG 2022/2, q31) só se sustenta em parte pela letra: o tema aborto está nos versos (“É crime o aborto / Mas não o é o roubo de um bilhão”), mas “saúde pública” não está | a fazer |
| Pefe45cb8 | por | ueg-2025-1 q10 | Texto de apoio cortado em 'os movimentos sociais e o meio' (continua na página seguinte da prova, fora do print); texto da Questão 10 transcrito com uma palavra por linha no trecho | a fazer |
| P336ce387 | por | ueg-2025-2 q5 | Números de linha (01 a 49) soltos em blocos antes de cada parágrafo, separados do texto; no print ficam à esquerda de cada linha. | a fazer |
| P789b2ec7 | por | uerj-2020-1 q14 | O conto "Cena antiga" (Marina Colasanti), texto-base da questão, não está no print nem na transcrição desta questão (q/014.webp tem só o comando e as alternativas); ele está no pri | a fazer |
| P88dd1905 | por | uerj-2021 q11 | Na transcrição, o fragmento do romance (“Saiu e andou. [...] ao encontro de Ricardo Coração dos Outros.” e a indicação “TERCEIRA PARTE · V – A Afilhada”) ficou colado ao fim da alt | a fazer |
| P90da0468 | por | uerj-2022 q11 | Alternativa D transcrita como “satisfação – alegria – surpresa 11”: o “11” é o número da questão (“questão 11”, em destaque à esquerda no print), colado na última alternativa. O te | a fazer |
| P43905199 | por | uerj-2023 q11 | Transcrição começa com o número da questão ('11') solto. | a fazer |
| P76ae27a9 | por | uerj-2024-1 q15 | Número da questão (“15”) solto no texto, depois do cabeçalho. | a fazer |
| P6a249566 | por | uerj-2024-2 q13 | Número da questão (“13”) solto no texto, depois do cabeçalho. | a fazer |
| Pb8871946 | por | uerj-2024-2 q22 | estrofes numa linha só, com título e ano colados | a fazer |
| Paf802a9d | por | uerj-2025-1 q1 | Alternativa D com lixo de OCR: “a ciência sempre comprova a ficção 01”. | a fazer |
| P69059e08 | por | uerj-2025-1 q11 | aluno: falta resumo da crônica 'O Falcão' para ligar a metáfora ao tema | a fazer |
| P695a04e3 | por | uerj-2025-1 q13 | Alternativa D com lixo de OCR: “convicção de infidelidade 13” (o “13” é o número da questão). | a fazer |
| P81fafc63 | por | uerj-2025-1 q15 | texto-base-d12: a questão depende da crônica “A aliança” inteira, que a prova não traz; fontes do texto (contobrasileiro.com.br, blogspot, celpebrasnapratica.com) bloqueadas nesta  | para a coordenação: texto-base está em outra questão (estrutural) |
| P19faff2d | por | uerj-2025-1 q16 | “16” no fim da alternativa D | a fazer |
| P2ab3c022 | por | uerj-2025-1 q18 | “18” no fim da alternativa D | a fazer |
| Paa9f22da | por | uerj-2025-1 q20 | tirar o “20” solto da D | a fazer |
| P5fbdc504 | por | uerj-2025-2 q11 | Alternativa D com o número da questão colado: 'pregar a tolerância 11' (no print, só 'pregar a tolerância'). | a fazer |
| Pbf97fd48 | por | uerj-2025-2 q9 | tirar o “09” solto da D | a fazer |
| P5179be0c | por | uerj-2026-1 q12 | alternativa D transcrita como “rejeição da humanidade 12”: o “12” é o número da questão colado; no print a D é “rejeição da humanidade”. | a fazer |
| P9121aa48 | por | uerj-2026-1 q13 | alternativa D transcrita como “potencialidade 13”: o “13” é o número da questão colado. | a fazer |
| P98887eb2 | por | uerj-2026-1 q15 | alternativa D transcrita como “intelectual e prática 15”: o “15” é o número da questão colado. | a fazer |
| Pe26b8580 | por | uerj-2026-1 q16 | Alternativa D termina com '16' grudado ('invisibilidade 16'): número da questão na prova. | a fazer |
| P8bdd7f35 | por | uerj-2026-1 q19 | alternativa D transcrita como “exploração dos trabalhadores 19”: o “19” é o número da questão colado. | a fazer |
| P20c56c6b | por | uerj-2026-1 q22 | tirar o “22” solto da D | a fazer |
| Pc79978a2 | por | uerj-2026-1 q3 | Alternativa D termina com '03' grudado ('reconhecimento das vitórias passadas 03'); o texto tem números de verso soltos ('5', '10', '15', '20') depois da fonte, separados dos verso | a fazer |
| P9b46e5aa | por | uerj-2026-2 q14 | alternativa D transcrita como “crítica, mas controlam o comportamento alheio 14”: o “14” é o número da questão colado. | a fazer |
| P86699aa6 | por | uerj-2026-2 q16 | alternativa D transcrita como “avareza e desprendimento 16”: o “16” é o número da questão colado. | a fazer |
| Pfce65b8d | por | uerj-2026-2 q17 | Alternativa D termina com '17' grudado ('ambiguidade 17'): número da questão na prova. | a fazer |
| Pba6a6687 | por | uerj-2026-2 q20 | Alternativa D termina com '20' grudado ('progressivamente 20'): é o número da questão na prova, não faz parte da alternativa. | a fazer |
| Pb3077cdb | por | uerj-2026-2 q7 | A transcrição começa com o texto de outra questão ('Filosofia e ciência, juntas desde a Antiguidade', de Marcelo Viana) e números de linha soltos ('5 10 15 20 25 30 07') antes da r | a fazer |
| Pb5b840b7 | por | uerj-2027-1 q13 | Alternativa D termina com '13' grudado depois de '(p. 154)': número da questão na prova. | a fazer |
| P4f117446 | por | uerr-2023 q1 | texto_da_prova é OCR misturado com outra coluna da prova (palavras soltas, 'Msgs Tooo', 'Espaçolivre', alternativas de outra questão) e quebrado palavra por palavra; alternativas n | a fazer |
| P9d77bf0a | por | uerr-2023 q9 | texto_da_prova é OCR misturado com a coluna de Inglês da prova (frases em inglês, 'need visualization', alternativas de outra questão) e com falhas ('liberdade expressão', 'pawart' | a fazer |
| Pcc47daa1 | por | ufam-psc3-2020 q3 | OCR de texto justificado: no 2º parágrafo, “Durante / a / expedição, / Alfinger / mostrou-se / extremamente / cruel / com / os / índios. / O / alemão” sai com uma palavra por linha | a fazer |
| P3e44a3a9 | por | ufjf-pism3-2023 q6 | Alternativas sem letra na transcrição (campo alternativas vazio): no print são A a E, na ordem em que aparecem no texto. Na D, a prova escreve “grão-Tupã” e “dalém”, diferente do p | a fazer |
| P476d1428 | por | ufjf-pism3-2024 q1 | Erro da própria prova: a fonte dá "Pequeno Manual Antirracista" (Companhia das Letras) como de 2009; o livro é de 2019. Não muda a resposta. | a fazer |
| Pd557d698 | por | ufjf-pism3-2025 q4 |  | a fazer |
| Pa495eb5e | por | ufjf-pism3-2026 q1 | Transcrição (texto e alternativas) com acentos quebrados ('n˜ao', 'entende o que ´e', 'S ´O') e palavras uma por linha; refazer a partir do PDF. | a fazer |
| P44bdad8c | por | ufjf-pism3-2026 q4 | Transcrição (texto e alternativas) com acentos quebrados de extração LaTeX ('n˜ao', 'cr´ıtica', 'INTELIG ˆENCIA') e palavras uma por linha; refazer a partir do PDF. | a fazer |
| P21c85b2f | por | ufpr-2025 q56 | Transcrição perde os negritos do texto da prova ("senso comum", "embranquecimento", "construção do estado", "imaginário popular", "estereótipo", "representatividade na política", " | a fazer |
| P1ecda1b2 | por | ufsm-2026 q115 | Os números de linha da prova (01, 05, 10 ... 50) e um “35” solto aparecem no meio do texto, entre “Esse é outro alerta do estudo do” e “Fórum Econômico Mundial”, e entre a fonte e  | a fazer |
| P0bc50493 | por | uft-2022-2 q1 | “tornam-se / um / desafio / para / as / mulheres” sai uma palavra por linha; juntar como no print (uft-2022-2/q/001.webp). | a fazer |
| Pff4c0a02 | por | uft-2022-2 q2 | Palavras uma por linha por causa do texto justificado: “científico, / tornam-se / um / desafio / para / as / mulheres”. | a fazer |
| Pbda7cb2c | por | uft-2024-2 q1 | Palavras uma por linha por causa do texto justificado: “pessoas / desde / os / primórdios / da / civilização, / quando”. | a fazer |
| P37429d64 | por | uft-ead-2022-2 q2 | Texto I com palavras uma por linha por causa do texto justificado (“Neste / cenário, / os / professores...”, “Sustentado: aprendizagem / híbrida / caracterizada / por”); o mesmo te | a fazer |
| Peb4d9751 | por | unesp-2021 q10 | Números das notas colados às palavras ('canho-/neio1', 'icozeiros2', 'palmató-/rias3') e cabeçalho 'QUESTÃO 10' no texto; hifens de quebra de linha. | a fazer |
| P7dd06019 | por | unesp-2021 q3 | Transcrição mantém o cabeçalho 'QUESTÃO 03' e hifens de quebra de linha ('con-/to-prefácio', 'ori-/gem'). | a fazer |
| P140dc113 | por | unesp-2022 q3 | Números das notas colados às palavras ('esbatido1', 'desoras2', 'avantesma3', 'folhas4') e cabeçalho 'QUESTÃO 03'; hifens de quebra de linha. | a fazer |
| P8db968e4 | por | unesp-2024 q7 | Alternativa E com hifenização do layout: “carac- teriza” (deve ser “caracteriza”). | a fazer |
| Pe01c24b5 | por | unesp-2024-2 q4 | Hifens invisíveis (U+00AD) dentro de palavras (“e­xplicar”, “i­nconscientemente”, “Terr­a”, “e­xtinguindo”, “outra­s”, “g­aláxia”, “c­omeço”, “v­amos c­onhecer”, “s­obre”, “i­nsign | a fazer |
| P9b9c1417 | por | unesp-2025 q2 | “guardavam-no corno a uma relíquia” está assim no print (erro da prova, por “como”); os números de nota aparecem colados (“Luanda2”, “19753”). | a fazer |
| P0c8edf94 | por | unesp-2026 q13 | Hifens de quebra de linha no texto ('à pri-/meira', 'en-/saio', 're-/colhimento', 'promove-/ram', 'as-/sistimos', 'indepen-/dente', 'margina-/lidade'); cabeçalho 'QUESTÃO 13' e dat | a fazer |
| P40426eb3 | por | unesp-2026 q8 | Números das notas colados às palavras ('estio1', 'rasto2', 'Kronos3'); cabeçalho 'QUESTÃO 08'. | a fazer |
| Pd0cf355a | por | unicamp-2024 q12 | Hifens invisíveis (U+00AD) dentro de palavras (“feli­zes”, “ar­dor”, “verdadei­ramente”, “Gaze­ta”) e espaço dentro da palavra nas alternativas (“aspira­ ções”, “relati­ vas”); cab | a fazer |
| P5e44e05d | por | unicamp-2025 q38 | A transcrição só traz a legenda do último quadrinho; as falas dos quadros 1 a 3 (“VOCÊ SABE COM QUEM ESTÁ FALANDO?”, “SABE QUANTO DINHEIRO EU TENHO?”, “QUEM SÃO OS MEUS AMIGOS?”, “ | a fazer |
| P113c4c47 | por | unicamp-indigena-2021 q7 | A apresentação do rap ('Leia a seguir alguns trechos de um rap gravado pelos Brô MC's...') está quebrada em linhas de uma ou duas palavras (diagramação em coluna da prova); juntar  | a fazer |
| Pd7b6b7bb | por | unifesp-2021 q7 | Alternativas com hífen de quebra de linha: C 're- lacionada' e E 'globaliza- do'. | a fazer |
| Pb5f72855 | por | unifesp-2022 q9 | Hifens de quebra de linha no texto ('informáti-/ca', 'pri-/meiro', 'ter-/ceiro', 'tecno-/científica', 'in-/teiramente', 'con-/seguem', 'Alexan-/dre', 'preceden-/te') e cabeçalho 'Q | a fazer |
| P1e99a136 | por | unifesp-2026 q1 | “pelo ingenuidade” (alternativa D) está assim no print da prova: não é erro de transcrição, não corrigir. A transcrição perdeu as linhas em branco entre as estrofes (8 tercetos e o | a fazer |
| P711ef4e8 | por | unitins-2025-1-c2 q32 | Hífen invisível (soft hyphen) partindo palavras nas alternativas e no comando: “instantâ­ neos”, “di­ retas”, “ge­ ração” (no print, inteiras). | a fazer |
| Pb960d3b1 | por | unitins-2025-1-c2 q34 | No 6º parágrafo, “podem / ser / capturados / e / compartilhados” sai uma palavra por linha, e “as plataformas” fica separado de “sociais” por linha em branco; juntar as linhas como | a fazer |
| P73fe6826 | por | unitins-2026-1-c2 q32 | “Embora / todos / os / países / precisem” sai uma palavra por linha; juntar como no print (unitins-2026-1-c2/q/032.webp). | a fazer |
| P58694482 | por | unitins-2026-2 q38 | Alternativa B com hífen invisível de quebra de linha ('reco­ nhecendo', 'ris­ cos'); texto com uma palavra por linha em vários trechos. | a fazer |
| P8b787438 | por | upe-ssa3-2020 q6 | Transcrição com aspas trocadas por '―' e '‖' no canto das feministas ('companheira me ajuda...'); devem ser aspas normais. | a fazer |
| P5347b6e9 | por | upe-ssa3-2022 q4 | Transcrição com aspas trocadas por '―' e '‖' (erro de codificação da camada de texto do PDF) nas falas de Kiko Afonso e Letícia Bartholo; devem ser aspas normais. | a fazer |
| P11e474d3 | por | upe-ssa3-2023 q11 | Alternativa D: “dor n o é amargura./Minha tristeza n o tem pedigree” (falta o “ã” de “não” duas vezes; conferir no print). | a fazer |
| P59e81ce0 | por | upe-ssa3-2024 q7 | mostrar no site os Textos 2 e 3 junto desta questão | para a coordenação: texto-base está em outra questão (estrutural) |
| P5cf13123 | por | upe-ssa3-2025 q10 | transcrição com a questão 9 e o Texto 12 colados | a fazer |
| P224be698 | por | upe-ssa3-2025 q13 | texto_da_prova vazio: questão só de texto (Texto 14 de Krenak + comando) que, pelo princípio 1, deveria aparecer transcrita, com o itálico de "Futuro ancestral" e "Estamos cambiand | a fazer |
| P6d4b7224 | por | upe-ssa3-2025 q14 | cortar o enunciado depois da alternativa e) da 14 | a fazer |
| P8588adac | por | upe-ssa3-2025 q4 | texto_da_prova é a página inteira (questões 1 a 5) em OCR embaralhado; conferir se o site mostra o print da questão 4 | a fazer |
| P2a07a74b | por | upe-ssa3-2025 q5 | professor e aluno: transcrição com colunas misturadas e lixo nas alternativas A e E | a fazer |
| Pcf95d726 | por | upe-ssa3-2025 q7 | deixar no enunciado só os Textos 6 a 8 e a questão 7 | a fazer |
| Peb774f87 | por | upe-ssa3-2025 q8 | texto_da_prova com OCR ruim e trechos de outras questões (questão 7, Texto 10 grudado na alternativa E); usar o print. | a fazer |
| P05f0be51 | por | upe-ssa3-2026 q11 | as falas da charge (“SE ELEITO, VOU INVESTIGAR A FUNDO...”, “MAS NÃO MUITO...”) só estão no print; a transcrição do texto teórico tem quebras palavra por palavra. | a fazer |
| P0445f0c3 | por | urca-2023-2 q93 | Transcrição com acentos separados e quebras do OCR: “AGRONEG ÓCIO”, “HIDREL ÉTRICAS”, “ind´ıgenas”, “fam´ılias”, “caracter´ıstica”, “agr´ıcola”, “in´ıcio”, “cont´ınua”, “Dispon´ıve | a fazer |
| P61c18cc3 | por | urca-2023-2 q94 | Mesmo texto da questão 93 (URCA 2023.2), com os mesmos defeitos de OCR (“ind´ıgenas”, “fam´ılias”, “agr´ıcola”...); na alternativa E, “di- reitos” partido (no print, “direitos”). | a fazer |
| P52ac527f | por | utfpr-2026 q5 |  | a fazer |
| P80fbf838 | qui | acafe-2023-verao q36 | referência "Adaptado de BBC NEWS Brasil..." colada no fim da alternativa D; expoentes da alternativa B na linha | a fazer |
| P8a5ee96d | qui | cederj-2023-2 q41 | uma palavra por linha no comando; distribuição da III sem sobrescritos | a fazer |
| P761286ec | qui | cederj-2026-1 q42 | Tabela (Espécie, Z, Nêutrons) achatada, um valor por linha; cargas achatadas ('Rb+', 'Sr+2', 'Se-2'). | a fazer |
| P2f026165 | qui | cederj-2026-2 q39 | texto_da_prova tem lixo de OCR ("s\ns\n\"\n%\ne\ne\ne\no\na\nm") entre a fonte e o comando; afirmativa V com expoentes na linha ("1s2 2s1"; no print, 1s² 2s¹). | a fazer |
| P4a70c180 | qui | cmmg-2022-1 q31 | caracteres corrompidos em A e C | a fazer |
| P031900b2 | qui | cmmg-2025-1 q43 | texto_da_prova traz o lixo de OCR do gráfico (eixos e rótulos soltos); tirar o bloco do gráfico (fica no print) e corrigir "nucleossintese"/"nucleossíintese" para "nucleossíntese". | a fazer |
| Pe9e6da27 | qui | enem-2024 q125 | texto_da_prova termina com a marca d'água repetida 'NEM2024ENEM2024...' (resto de extração). | a fazer |
| P919cfdba | qui | famerp-2023 q52 | Sobrescritos achatados: '90Sr', '235U', '90Sr2+' (no print: ⁹⁰Sr, ²³⁵U, ⁹⁰Sr²⁺). | a fazer |
| P5c660855 | qui | famerp-2024 q53 | carga quebrada: "carbonato (CO3\n2–)"; alternativas sem índices/expoentes (Li2CO3, 1s2) | a fazer |
| P573a68f3 | qui | famerp-2026 q52 | Número de massa na linha: "90Sr" deve ser ⁹⁰Sr. | a fazer |
| P3a8dcce2 | qui | fatec-2023-2 q41 | Tabela da questão (Na 11 23; Ca 20 40; Fe 26 56; K 19 40) e 'Considere que' colados na alternativa E; texto de apoio duplicado ('Considere a imagem...' duas vezes) e números soltos | a fazer |
| P921e7726 | qui | fmabc-2022 q64 | Íon quebrado em duas linhas: 'SO4\n2 –' e 'Te2–' (no print: SO₄²⁻, Te²⁻). | a fazer |
| P5f422f8e | qui | fmabc-2023 q62 | Números de massa escritos na linha ("90Sr", "137Cs" devem ser ⁹⁰Sr e ¹³⁷Cs) e "localizaçã o" partido; tabela da prova achatada em linhas soltas. | a fazer |
| Pffa7c75b | qui | fuvest-2021 q81 | Texto da prova com OCR do meme quebrado ("Enira nús", "cdiuínia", "4]"); alternativa A com "fazer om A; A ligação covalente ... fazer a a ligação iônica". Deve ficar: "O meme ao la | a fazer |
| P0d500ac3 | qui | fuvest-2025 q20 | Alternativa E termina com '#####' (resto de extração) em app/conteudo-fonte/provas/fuvest-2025/prova.json e app/public/conteudo/qui/txt/Q01.1.json; o print não tem isso. | a fazer |
| P8ee03566 | qui | fuvest-2026 q67 | Alternativa E termina com '#####' (resto de extração); números da fórmula fora de subscrito ('C44H69NO12Ca]2+'). | a fazer |
| P401210b7 | qui | fuvest-2027 q55 | Alternativa E termina com "#####"; retirar. | a fazer |
| P4a404e80 | qui | ime-2021 q34 | Representação dos nuclídeos e relações quebradas ('ZD', 'Z1E', 'A3 −Z3 = NÉ poss´ıvel aﬁrmar', 'nucl´ıdeos'); no print, ᴬ_Z D, ᴬ¹_Z₁ E, _Z₂ G^A, ᴬ²_Z J, _Z₃ L^A₃ e cinco relações e | a fazer |
| P8bd920c8 | qui | ita-2021 q65 | alternativas fora de ordem dentro do texto ("A ( ) 3. C ( ) 9. E ( ) 12. B ( ) 6. D ( ) 10."), sem campo próprio de alternativas | a fazer |
| Pd211e716 | qui | ita-2023 q55 | Sem campo 'alternativas'; alternativas presas no texto com as colunas intercaladas (A com D, B com E). No print: A) X: 1/8, 3/16 e 1/4; Y: 1/16, 3/32 e 1/8 / B) X: 1/8, 3/16 e 1/4; | a fazer |
| Pfcef3c4d | qui | puccampinas-2022 q24 | transcrição quebrada | a fazer |
| P37c2a56c | qui | puccampinas-2024 q33 | texto_da_prova traz lixo de OCR da figura do neurônio ('g , o E) Ê ... REDANÇÃA ... DIDO'); a figura deve ficar só no print. | a fazer |
| P92175c0d | qui | puccampinas-2027 q60 | transcrição quebrada | a fazer |
| Pea4b5e15 | qui | pucrio-2024 q33 | alternativas com expoentes na linha (3d12, 4s0 ...) | a fazer |
| P362e29d5 | qui | pucrs-2022 q37 | texto_da_prova perdeu a lacuna ("os elementos dos grupos ." deve ser "dos grupos _________."), o negrito de s, p, d, f e tem hífens de quebra ("Inter­\nnacional", "ta­\nbela"). | a fazer |
| Pc68c4acb | qui | pucrs-2023 q37 | texto termina em "respectivamente, ." (lacuna virou ponto) e perdeu sobrescritos (Na+, K+, 1s2...) | a fazer |
| P4b388be2 | qui | pucrs-2026 q38 | alternativas B e D com hífen de quebra no meio da palavra: "ten­ dência", "eletrone­ gatividade" (texto da prova: "as­ sociados", "neurodege­ nerativas", "alu­ mínio"). | a fazer |
| Pdcf41103 | qui | udesc-2024-1 q72 | Sem campo 'alternativas'; alternativas presas no texto com símbolos quebrados ('Al**', 'Br!', 'AB*', 'AI', 'Alt', 'Cc.'). No print: Al³⁺ e Br¹⁻, alternativas A–E separadas. | a fazer |
| P69c589f2 | qui | udesc-2024-1 q76 | Alternativas A a E dentro do texto da prova (sem campo próprio), com "A. ()" e "Cc."; separar conforme o print. | a fazer |
| Pb1fe7509 | qui | udesc-2025-1 q66 | Alternativa A com "iodo (l)" (L minúsculo) no lugar de "iodo (I)". | a fazer |
| P04c20a30 | qui | udesc-2025-2 q69 | Equações das proposições I e III cortadas ("SiO2 ) + 2 CO(g)", "Si(s) + 3 HC 3(g) + H2(g)", "o HC é o agente redutor") e expoentes na linha ("[Ne]3s23p2"). Deve ficar: I: SiO₂(s) + | a fazer |
| P2e9e764f | qui | udesc-2026-2 q71 | OCR: numerais romanos lidos como “Il.”, “HI.”, “/”, “Ile Ill” no texto e nas alternativas | a fazer |
| Pb48add23 | qui | uea-2023-bio q14 | texto perdeu o sobrescrito: "termina em 3d4" (no print, 3d⁴) | a fazer |
| P21a4ee93 | qui | uea-2026 q74 | Alternativa B com hifenização de quebra de linha: 'nêu- trons'. | a fazer |
| P483c06db | qui | uece-2020-2-f2 q114 | distribuições do enunciado sem sobrescrito (1s2 2s2 2p6 3s2) | a fazer |
| P987539e3 | qui | uece-2020-2-f2 q120 | Expoente na linha na alternativa D: "np5" deve ser np⁵. | a fazer |
| Pcc4664bf | qui | uece-2022-2-f2 q103 | índice e expoente perdidos: "48Cd112" (no print, ₄₈Cd¹¹²) | a fazer |
| Pc957e24c | qui | uece-2024-2 q51 | Expoentes na linha na afirmação 2: "4d105p6" deve ser 4d¹⁰ 5p⁶. | a fazer |
| Pcee2d633 | qui | ueg-2026-2 q38 | símbolo desmontado | a fazer |
| Pa708fdac | qui | uel-2022 q6 | lixo de extração no texto: "AA" no início e "Vestibular UEL 2022" antes do comando | a fazer |
| P5407559c | qui | uerj-2021 q40 | Índices na linha: "C55H72O5N4Mg" deve ser C₅₅H₇₂O₅N₄Mg. | a fazer |
| Pc943c8e3 | qui | uerj-2026-2 q37 | número da página colado na alternativa D: "7s 37" | a fazer |
| P3d452da7 | qui | uerr-2025 q34 | campo alternativas vazio (null): as alternativas A a E estão dentro de texto_da_prova; separar em "alternativas" e tirar do texto. | a fazer |
| P75e95cda | qui | ufpr-2025 q21 | carga e expoentes na linha: Fe13+, 3s2 3p1 | a fazer |
| P916cad57 | qui | ufpr-2026 q21 | alternativas com expoentes na linha (1s2 2s1 ...) | a fazer |
| P485351a6 | qui | ufrr-2022 q55 | alternativas ilegíveis: expoentes colados ("[Xe]4f145d106s1"); texto com uma palavra por linha | a fazer |
| Pa3b7ce93 | qui | ufrr-2023 q56 | Expoentes na linha no texto: "1s2 2s2 2p6 3s2 3p2" deve ser 1s² 2s² 2p⁶ 3s² 3p². | a fazer |
| Pf56d46c6 | qui | unesp-2026 q70 | Expoente achatado: '2,9 × 10–11g' (no print: 2,9 × 10⁻¹¹ g). | a fazer |
| Pfecd6ec0 | qui | unespar-2024 q30 | Símbolo achatado '92U235'; no print ₉₂U²³⁵ (92 subscrito à esquerda, 235 sobrescrito à direita). | a fazer |
| P80188cbb | qui | unicamp-2026 q66 | alternativa D com lixo de OCR da figura no final (“H H H H H H C C O O2 + ... Progresso da Reação + +”); hífens de quebra “com­ binação” | a fazer |
| Pdb4b9713 | qui | unicentro-2023 q84 | alternativas com expoentes na linha (1s2 2s2 ...) | a fazer |
| Pdd4c48bb | qui | unicentro-2024 q84 | alternativas perderam índice e expoente: "13Aℓ27", "16S32" (no print, ₁₃Aℓ²⁷, ₁₆S³²) | a fazer |
| Pe311d2ab | qui | unicentro-2026 q85 | Texto começa com o número '7' solto; nuclídeos achatados na alternativa C ('127 53 I e 131 53 I'; no print ¹²⁷₅₃I e ¹³¹₅₃I) e carga achatada na B ('Ca2+'; no print Ca²⁺). | a fazer |
| Pecf9d0d9 | qui | unirg-2020-1 q48 | texto_da_prova com expoente solto: "o 5d 7"; no print é 5d⁷. | a fazer |
| Pe58e4c34 | qui | unirg-2023-1 q34 | distribuição do enunciado sem sobrescritos (1s2 2s2 2p6 ... 4s1 3d10) | a fazer |
| P336b21c0 | qui | unirg-2023-2 q33 | ligaduras quebradas na camada de texto: "HatcheƩ", "uƟlidades", "İsicas", "respecƟvamente" (devem ser Hatchett, utilidades, físicas, respectivamente). | a fazer |
| P8fadb0aa | qui | unitins-2022-2 q29 | distribuição do enunciado quebrada: expoentes "2 2 6 2 3" em linhas separadas antes de "1s 2s 2p 3s 3p" (no print, 1s² 2s² 2p⁶ 3s² 3p³) | a fazer |
| Pe7c84961 | qui | unitins-2025-1-c2 q30 | "98oC" (98 °C) e "extre­\n\nmamente" partido em dois parágrafos; "cátion Na+" sem sobrescrito | a fazer |
| Pbb5089ea | qui | unitins-2026-1 q28 | texto_da_prova com quebras de linha palavra por palavra ("estudo\naprofundado\nde\npropriedades") e linha em branco entre as afirmativas I e II; juntar em texto corrido. | a fazer |
| P5d14e856 | qui | urca-2023-1 q33 | Hifenização de quebra de linha nas alternativas A e B: 'apresen- tam'. | a fazer |
| Pe6090395 | qui | urca-2024-2 q31 | Acentos quebrados ('combust´ıvel', 'qu´ımica', 'remov´ıvel') e hifenização de quebra de linha ('com- bustível', 'fu- turo', 'apresenta- se', 'pe- quena') no texto e nas alternativa | a fazer |
| Pba696da8 | qui | urca-2024-2 q37 | frações quebradas nas alternativas B e C: "0, 1, 1 2 e 1, 5" (no print, 0, 1, 1/2 e 1,5) | a fazer |
| P0ebb3061 | qui | urca-2027-1 q35 | Tabela achatada: cabeçalhos I.–VI. numa coluna e nuclídeos quebrados ('37\n17Cl−', '40\n18Ar'...); no print, tabela de uma linha com ³⁷₁₇Cl⁻, ⁴⁰₁₈Ar, ³⁹₁₉K⁺, ⁴⁰₂₀Ca²⁺, ⁶⁰₂₇Co, ⁶⁰₂₈ | a fazer |
| P9a2b2718 | qui | utfpr-2025 q39 | texto_da_prova com quebras de linha palavra por palavra ("alguns\nelementos\npareciam", "perceberam,\nentão,\nque\na\norganização"); juntar em texto corrido. | a fazer |
| Pf669da9d | qui | utfpr-2026 q26 | "2He, 16S" e "1s1 2s1", "S-2" sem índices/sobrescritos | a fazer |

## Banco antigo (protótipo) — 17

| id | matéria | prova | defeito apontado | status |
|---|---|---|---|---|
| P042315a | bio |  | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P0c046a1 | bio |  | DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P0 | a fazer |
| P4cb3286 | bio |  | DADO B03.4 (ver trabalho/bio-B03.4-{1,2}.dados.json): P4cb3286 ("micro- -organismos"; "05" no fim da E), Pca55b5f5 (linha repetida; "07" no fim da E), Pc226b9ab (texto de apoio col | a fazer |
| P76073a1 | bio |  | DADO P76073a1 (B02.2): alternativa E deve ser "308." pelo print. | a fazer |
| d6e49c70 | mat |  | Print sem o gráfico de rendimentos; valores só no alerta. | a fazer |
| P9c5f235 | mat |  | Lixo de extração "#####" no texto da alternativa E. | a fazer |
| 06592d5b | mat |  | Cores das flores (roxa/magenta vs rosa) podem confundir a contagem. | a fazer |
| 99dc3b22 | mat |  | Transcrição perde as frações 1/5, 1/12 e 1/6. | a fazer |
| a83fc151 | mat |  | '– 0,lx' com letra l. | a fazer |
| 2812cd36 | mat |  | Alternativas vazias nos dados (só no print). | a fazer |
| P7ee3116 | por |  | O print (app/public/conteudo/por/prints/P7ee3116.webp) traz só o comando e as alternativas; o excerto citado no comando fica em outra página da prova Fatec 2019 e não aparece para  | a fazer |
| Pb70c234 | por |  | texto_da_prova traz só o comando, sem o trecho de "Pai contra mãe" (Machado de Assis); o trecho só aparece no print. | a fazer |
| Pfb586d7 | por |  | Notas 2 a 5 (ruço, selim, ratão, caiporismo) são de trechos de outras questões e não aparecem no texto desta; alternativa D com hífen de quebra de linha ('interessa- da'). | a fazer |
| P134f0c1 | qui |  | texto_da_prova é lixo de OCR (equações, figura e alternativas embaralhadas, duas colunas misturadas); sem campo alternativas | a fazer |
| Pa0c25dd | qui |  | Sobrescritos achatados: '147Sm', '143Nd', 'Nd3+' (no print: ¹⁴⁷Sm, ¹⁴³Nd, Nd³⁺). | a fazer |
| Pd553910 | qui |  | A linha 'Dado: ²⁰⁷₈₂Pb' do rodapé ficou colada na alternativa E ('42. Dado: 207 82 Pb'). | a fazer |
| P372148f | qui |  | Íon fosfato quebrado em duas linhas: 'PO4\n3–' (no print: PO₄³⁻). | a fazer |

