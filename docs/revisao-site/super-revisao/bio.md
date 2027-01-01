# Super revisão — Biologia (SR-2)

Protocolo: `PROTOCOLO.md`. Agentes: `instrucoes-agentes-sr2.md`. Ferramenta: `ferramentas/resolucoes/sr3.py`
(`subs bio` lista os conteúdos; `lote bio <sub> <k>` monta o lote k de 15; `aplica <correcoes.json>` grava no
arquivo-fonte). Achados: `bio-achados.jsonl`. Arquivos de trabalho (fora do git): `trabalho/`.

Total: 2.869 questões com resolução em 75 conteúdos (B01.1 … B12.10), 225 lotes de até 15, na ordem de
`sr3.py subs bio`; dentro do conteúdo: ENEM, provas-alvo, demais; nível básico → avançado.
Fluxo por lote: professor + aluno (2 etapas) → corretor (aplica) → professor novo (confere; ajustes aplicados).
Crítico de tela: um agente por tema, com 1 a 2 questões de cada conteúdo do tema.

SR-2 BIOLOGIA CONCLUÍDA (16/12/2026): os 75 conteúdos (B01.1 a B12.10) estão revisados e registrados na tabela (2 984 questões no site; a tabela soma 2 973 porque alguns conteúdos ganharam questões depois de registrados). Ciclo completo em todos: professor, aluno leigo (a partir do B05.3: 1 724 questões, 1 585 de primeira e 139 com correção, nenhuma sem acerto), corretor, professor novo e críticos de tela de todos os temas (B01 a B12), só no computador. Nenhum gabarito foi alterado; os suspeitos e os dados de questão com erro estão na lista "para a coordenação" abaixo. Fechamento: tsc sem erro, vitest 93 arquivos e 1 412 testes passando, converte sem erro.

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/clareza | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| B01.1 | 46 | 4 | 88 | 4/73 | Pe8aa4f48 (ver coordenação) | — |
| B01.3 | 36 | 3 | 63 | 3/29 | — | — |
| B01.4 | 45 | 3 | 55 | 6/39 | — | — |
| B01.5 | 27 | 2 | 28 | 1/15 | P71189cd1 | — |
| B01.6 | 18 | 2 | 20 | 5/13 | — | — |
| B02.1 | 18 | 2 | 13 | 2/3 | — | — |
| B02.2 | 28 | 2 | 24 | 0/30 | — | — |
| B02.3 | 21 | 2 | 25 | 3/18 | — | — |
| B02.4 | 22 | 2 | 41 | 2/37 | — | — |
| B02.5 | 26 | 2 | 15 | 2/11 | P05c39044 | — |
| B03.1 | 9 | 1 | 6 | 0/4 | — | — |
| B03.2 | 13 | 1 | 8 | 0/6 | — | — |
| B03.3 | 27 | 2 | 39 | 10/36 | — | — |
| B03.4 | 28 | 2 | 50 | 1/21 | — | — |
| B03.5 | 40 | 3 | 27 | 2/5 | Pf50ed6de | — |
| B03.6 | 22 | 2 | 50 | 29/16 | — | — |
| B04.1 | 21 | 2 | 30 | 2/25 | — | — |
| B04.2 | 18 | 2 | 17 | 1/11 | — | — |
| B04.3 | 32 | 3 | 21 | 1/6 | — | — |
| B04.4 | 46 | 4 | 30 | 4/4 | — | — |
| B04.5 | 15 | 1 | 22 | 8/10 | — | — |
| B05.1 | 23 | 2 | 20 | 6/14 | P73e57c18 | — |
| B05.2 | 15 | 1 | 35 | 2/17 | — | — |
| B05.3 | 31 | 2 | 47 | 2/18 | — | 29 / 2 |
| B05.4 | 19 | 2 | 21 | 2/17 | — | 19 / 0 |
| B05.5 | 31 | 2 | 29 | 1/10 | P15367bf9 (dupla leitura; coordenação) | 28 / 2 (+1 sem acerto) |
| B05.6 | 74 | 5 | 71 | 7/36 | — | 70 / 4 |
| B06.1 | 38 | 3 | 100 | 9/68 | — | 27 / 7 (+4 sem acerto) |
| B06.2 | 19 | 2 | 87 (+ vocabulário e cruzamento em massa) | 0/47 | P76e0b713 (dado ausente; coordenação) | 9 / 9 (+1 coordenação) |
| B06.3 | 36 | 3 | 129 (+ ajustes do professor novo) | 4/93 | P3d76abc5 (enunciado × heredograma; coordenação) | 25 / 11 (5 só na prova sonnet: leigo-limite) |
| B06.4 | 46 | 4 | 196 (+ ajustes do professor novo) | 4/115 | Pde86fe80 (polêmica; coordenação) | 19 / 26 (+1 sem acerto: Pde86fe80; Pb9fc3ed1 e P230a9077 só na prova sonnet) |
| B06.5 | 49 | 4 | 116 (+ ajustes do professor novo) | 1/123 | — | 38 / 11 (Pe26c7507, P0522e8a1, P18445047, Pf820a8e1, P9a5a149d só na prova sonnet: leigo-limite) |
| B06.6 | 42 | 3 | 154 (+ ajustes do professor novo) | 0/146 | — | 25 / 17 (Pfb4d9074 só na prova sonnet: leigo-limite) |
| B07.1 | 71 | 5 | 301 (+ ajustes do professor novo) | 6/156 | — | 54 / 17 (refeito com o leigo.py novo, letras escondidas, nas que tinham letra à vista) |
| B07.2 | 45 | 3 | 87 (+ ajustes do professor novo) | 6/197 | — | 35 / 10 |
| B07.3 | 33 | 3 | 67 (+ ajustes do professor novo) | 1/195 | — | 29 / 4 (Pf78be4d5 só na prova sonnet: leigo-limite) |
| B07.4 | 28 | 2 | 88 (+ ajustes do professor novo) | 0/131 | — | 7 / 21 (Pb9cf68f5 só na prova sonnet: leigo-limite) |
| B07.5 | 29 | 2 | 122 (+ ajustes do professor novo) | 6/162 | — | 2 / 27 (P8fb68205 só na prova sonnet: leigo-limite) |
| B07.6 | 33 | 3 | 147 (+ ajustes do professor novo) | 2/213 | — | 20 / 13 (Pa62a9f0 e P5a452a4e só na prova sonnet: leigo-limite) |
| B08.1 | 20 | 2 | 68 (+ ajustes do professor novo) | 2/97 | P9d249c5f (alternativas corrompidas no texto; coordenação) | 16 / 4 |
| B08.2 | 15 | 1 | 66 (+ ajustes do professor novo) | 4/76 | — | 1 / 14 (P1ae149c6, P03c11021, Pdb3a1e4e, Pb79fc4ec só na prova sonnet: leigo-limite) |
| B08.3 | 18 | 2 | 117 (+ ajustes do professor novo) | 0/55 | — | 13 / 5 |
| B08.4 | 23 | 2 | 142 (+ ajustes do professor novo) | 3/113 | — | 2 / 21 (P840795d8 só na prova sonnet: leigo-limite) |
| B08.5 | 58 | 4 | 139 (+ ajustes do professor novo) | 6/265 | — | 22 / 36 |
| B08.6 | 69 | 5 | 368 (+ ajustes do professor novo) | 0/340 | Pd884733a (atenuado × inativado; coordenação) | 45 / 23 (+1 sem acerto: Pd884733a, polêmica) |
| B08.7 | 89 | 6 | 682 (+ ajustes do professor novo) | 0/622 | — | 82 / 7 |
| B08.8 | 5 | 1 | 16 (+ ajuste do professor novo) | 0/39 | — | 5 / 0 |
| B09.1 | 47 | 3 | 136 (+ ajustes do professor novo) | 0/273 | — | 43 / 4 |
| B09.2 | 26 | 2 | 85 (+ ajustes do professor novo) | 2/174 | P184eee96 (afirmação V discutível; coordenação) | 25 / 1 |
| B09.3 | 83 | 6 | 357 (+ ajustes do professor novo) | 1/627 | — | 76 / 6 (+1 sem acerto: P335d76ba, imprecisão da banca) |
| B09.4 | 100 | 7 | 322 (+ ajustes do professor novo) | 2/531 | Pe6efc90d (leitura da banca defensável; alerta) | 91 / 9 |
| B09.5 | 44 | 3 | 297 (+ ajustes do professor novo) | 0/237 | — | 42 / 2 |
| B09.6 | 121 | 8 | 822 (+ ajustes do professor novo) | 5/735 | — | 115 / 6 |
| B09.7 | 8 | 1 | 62 | 0/53 | — | 8 / 0 |
| B10.1 | 51 | 4 | 434 (+ ajustes do professor novo) | 1/317 | — | 48 / 3 |
| B10.2 | 34 | 3 | 284 (+ ajustes do professor novo) | 1/280 | — | 33 / 1 |
| B10.3 | 37 | 3 | 148 (+ ajustes do professor novo) | 1/85 | — | 36 / 1 |
| B10.4 | 28 | 3 | 133 | 1/56 | — | 26 / 2 |
| B10.5 | 73 | 6 | 370 (+ ajustes do professor novo) | 5/306 | — | 71 / 2 |
| B11.1 | 41 | 4 | 194 (+ ajustes do professor novo) | 2/85 | Pddb3296f e P926a9365 (dados) | 37 / 4 |
| B11.2 | 101 | 8 | 248 (+ ajustes do professor novo) | 1/161 | Pd4a52feb (alerta de leitura); P1daa8136 (gabarito preliminar) | 95 / 6 |
| B11.3 | 28 | 3 | 63 (+ ajustes do professor novo) | 0/61 | — | 28 / 0 |
| B11.4 | 21 | 2 | 83 (+ ajustes do professor novo) | 0/58 | — | 20 / 1 |
| B11.5 | 69 | 6 | 243 (+ ajustes do professor novo) | 5/107 | — | 65 / 4 |
| B12.1 | 68 | 6 | 118 (+ ajustes do professor novo) | 3/115 | — | 68 / 0 |
| B12.2 | 49 | 4 | 107 (+ ajustes do professor novo) | 0/64 | Pf4bdd064 (dado) | 49 / 0 |
| B12.3 | 54 | 5 | 123 (+ ajustes do professor novo) | 1/117 | P05cbfeca (gabarito suspeito; alerta) | 53 / 1 |
| B12.4 | 58 | 5 | 204 (+ ajuste do professor novo) | 0/171 | Pc481e226 (alerta mantido) | 47 / 11 |
| B12.5 | 96 | 8 | 392 (+ ajustes do professor novo) | 0/348 | — | 92 / 4 |
| B12.6 | 141 | 11 | 606 (+ ajustes do professor novo) | 4/471 | Pe508573f (gabarito suspeito; alerta); P0417b7a0 (dado) | 138 / 3 |
| B12.7 | 24 | 2 | 46 (+ ajustes do professor novo) | 0/46 | — | 20 / 4 |
| B12.8 | 12 | 1 | 24 (+ ajustes do professor novo) | 1/23 | — | 11 / 1 |
| B12.9 | 28 | 3 | 58 (+ ajustes do professor novo) | 0/58 | — | 27 / 1 |
| B12.10 | 6 | 1 | 12 (+ ajustes do professor novo) | 0/12 | — | 6 / 0 |
| B01.2 | 8 | 1 | 8 | 1/3 | — | — |

## Questões novas em conteúdos já revisados (provas novas do Drive, 24–30/11)
`sr2.py novas bio <subs>` monta `bio-complemento-<k>`. Lote 1 (12): B01.1 ×2, B01.3, B01.4 ×2, B01.5 ×2, B02.2 ×2, B02.3, B02.5 ×2. Lote 1 feito: complemento / 12 / 1 / 8 / 0/2 / —. Rodar de novo ao fim da matéria.

## Crítico de tela por tema
- B01 (23/11): 12 questões (2 por conteúdo) em 390/1280 px, claro/escuro (48 passadas), resposta errada + animação até o fim + "outras erradas"; escada, tema, flashcards, revisão geral, slides, essencial. Nenhum problema (bio-B01.tela.json vazio).
- B02 (01/12): 11 questões em 390/1280, claro/escuro; P96f3a9da com fração empilhada. Único achado (código, site todo): aviso do React "does not recognize the fetchPriority prop" na capa da matéria (Materia.tsx) → corrigido com o atributo `fetchpriority` e teste `semAvisoReact.test.ts`.

- B03 (01/12): feito (ver achados P03983371 "×" e " · " no quadro de P16bdd393, corrigidos nos lotes).
- B04 e B05 (02/12): 14 questões corrigidas em 390/1280, claro/escuro, animação até o fim; escada, revisão, flashcards, essencial. Nenhum problema (bio-B04B05.tela.json vazio).

## Gabaritos para a coordenação (anular / errata)
- ANULAR P73e57c18 (UNIRG 2024 q19, B05.1): enunciado diz "120 pares de bases" (= 240 bases → T, C, G = 30, 90, 90, fora das alternativas); a oficial A (30, 30, 30) só sai lendo 120 como total de bases. Sem errata/anulação achada (site da UNIRG fora da rede). Resolução não reescrita.
- P19380d83 (B03.5): asserção I traz NAD+ onde o certo é NADP+; a banca julgou a I pelo conteúdo (V). Lida à letra, a I é falsa e a resposta seria D. Resolução explica o critério da banca; decidir se anula (trabalho/bio-B03.5-3.gabarito.json).
- Pf50ed6de (UFPR 2024 q29, B03.5): oficial C mantida após recurso pela D; D defensável. Resolução explica o critério da banca.

## Para a coordenação (possível dupla resposta)
- Resposta com "÷" (divisão na linha, contra a regra da fração empilhada): restam 22 em Bio, 575 em Quí, 109 em Geo (01/12); corrigidos lote a lote na super revisão.
- P05c39044 (URCA 2024.2 q46, B02.5): oficial D mantida (gabarito corrigido, não anulada); a B também é defensável. Recursos de urca.br não acessíveis desta sessão; explicado no alerta.
- P5894717e (IME 2025 q35, B02.3): sem gabarito oficial ("gabarito do Aprendice em preparação"); professor da super revisão resolveu às cegas e deu D = preliminar.
- Pe8aa4f48 (PUC-Campinas 2025): oficial B mantida; a D também tem base fisiológica (CFTR abre com ATP, cloreto a favor do gradiente). Sem errata/anulação na web; explicado no alerta. Avaliar se é caso de anular.
- P2fbd0593 e Pd14edb3a (B06.1, aluno leigo sem acerto após 3 tentativas; gabarito C, sem suspeita): a 1ª tentativa faltavam termos (Aa, heterozigoto), a 2ª a letra A confundida com o alelo (corrigido: "alternativa A"); na 3ª (modelo haiku) o leigo ainda pede a origem do genótipo da parceira (P2fbd0593) e de "albinismo é recessivo" e do 1/4 de Aa × Aa (Pd14edb3a). Avaliar se cabe mais explicação ou se o pedido excede o que a questão exige.
- P5b71ce9d e Pdde74990 (B06.1, aluno leigo haiku sem acerto após 3 tentativas; gabaritos A e D, sem suspeita): a cada tentativa o leigo pede um termo novo (alelo, heterozigoto = Aa, homozigoto dominante, combinações do cruzamento, 1/2 de cada sexo). Proposta enviada à coordenação (02/12): frase-padrão de vocabulário no 1º passo das questões de genética (correção em massa em B06).
- Genética, dado ausente no enunciado (avaliar anulação): P2fbd0593 (B06.1, a parceira não é descrita; a resolução supõe aa) e P76e0b713 (B06.2, o enunciado não diz que os pais são AaBb; a resolução apresenta como suposição da banca, que é a única que dá o gabarito 6,25%).
- Leigo-limite (02/12): Pd14edb3a, P5b71ce9d, Pdde74990, P7332b9cd — depois do vocabulário e do cruzamento em massa, o leigo haiku ainda falhava; a prova pedida pela coordenação (leigo novo sonnet, mesmas instruções) acertou as 4 só com a resolução.
- P15367bf9 (UDESC 2023.2 q22, B05.5; aluno leigo sem acerto após 3 tentativas): oficial B (totipotentes), mantida após recursos; o comando pede célula que forme "qualquer um dos tipos de célula do corpo de um adulto", e a pluripotente (E) também forma. A resolução desempata pela definição ("qualquer um dos tipos" = totipotente) e o alerta explica a dupla leitura, mas o aluno leigo não chega à B só pelo raciocínio. Avaliar se é caso de anular.
- Leigo-limite B06.3 (02/12): Pfbdd86d0, Pd6868039 (B06.3-1) e P34b04663, Pacc60053, P3c61cb00 (B06.3-3) — haiku sem acerto após 3 tentativas (pedia legenda do heredograma, notação Xᵃ, regra do E…; tudo acrescentado); a prova sonnet acertou as 5 só com a resolução.
- P3d76abc5 (FCM-MG 2024/2 q40, B06.3): o enunciado diz "recessiva ligada ao sexo", mas no heredograma II-2 e III-6 são mulheres afetadas com pai normal (impossível nessa herança) e as alternativas dão Aa a homens. Gabarito A só fecha com autossômica recessiva; mantido; a resolução avisa no passo 0 e no alerta. Avaliar anulação.
- Pd6868039 (B06.3): só pelo heredograma a recessiva ligada ao X também é compatível; a E cai porque a justificativa dela ("só acomete meninos") é falsa. Professor novo confirmou que não é gabarito suspeito.
- P89bf00ae: classificada em B06.3 (heredograma), mas o conteúdo é codominância (B06.4). Reclassificar.
- Pde86fe80 (B06.4, gabarito E): dois professores, cada um sozinho, marcaram B. A afirmativa I chama o ABO de "dois pares de genes", mas ele é um gene só, com três alelos. Pelo registro da prova, o gabarito é definitivo e a questão não foi anulada; não achei errata (o PDF oficial e os cursinhos estão bloqueados na rede desta sessão). A resolução explica como a banca leu a I. O aluno leigo não acertou após 3 tentativas. Avaliar anulação.
- Leigo-limite B06.4 (02/12): Pb9fc3ed1 e P230a9077. O haiku não acertou após 3 tentativas; a prova sonnet acertou as duas só com a resolução.
- Correção de tela de B06 pedida pela coordenação (02/12): 70 correções em 38 questões (resultado repetido 11, "fração = número" 4, quadro repetido 20, seta para parte do resultado 21); o professor novo aprovou as 70. As setas usadas como "logo" em P2d0f169a (B06.1) e Pc62c40f0 (B06.6) já saíram.
- Leigo-limite B06.6 (03/12): Pfb4d9074 — haiku sem acerto após 3 tentativas; a prova sonnet acertou só com a resolução.
- Leigo-limite B06.5 (03/12): Pe26c7507, P0522e8a1, P18445047, Pf820a8e1, P9a5a149d — haiku sem acerto após 3 tentativas; a prova sonnet acertou as 5 só com a resolução.
- Leigo e letras à vista (03/12): o leigo.py antigo deixava aparecer letras de alternativas no "faz", na conta e no porquê (corrigido pela SR-5/SR-6 e por esta sessão). B07.1 foi refeito com o leigo novo. B06: 136 das 230 questões que passaram tinham alguma letra à vista (25 com a letra certa); serão refeitas (lista em trabalho/bio-B06.refazer-leigo.txt).
- Refação do leigo no B06 com letras escondidas (03/12): 136 questões; 15 falharam (6 já conhecidas: leigo-limite ou dado). As 9 novas foram corrigidas; P2d5a53ed, P02f6b2d4 e Pe0b2296f só passaram na prova sonnet porque a máscara do leigo.py escondia letras de genes; com a máscara corrigida (b9b07427b) o haiku acertou as três.

## Texto da questão para a coordenação (DADO)
- Máscara do leigo (03/12, SR-2): o leigo.py ainda deixava ver letras de alternativas em listas de eliminação ("A: ...", "B e C: ..." quando o enunciado tinha "figura B"; "Cai C.", "Caem B e E", "Na D,", "D diz:"). Corrigido (commits de 03/12 no leigo.py), sem esconder letras que o enunciado usa como nome (paciente A, figura B). Refação de B01–B07: 65 questões aprovadas tinham alguma letra que agora se esconde; nas 18 em que aparecia a letra certa ou quase todas as erradas, o leigo refez com a máscara nova: 10 passaram direto, 8 falharam e foram corrigidas; depois da correção passaram Pf3bb5f6b, P3d2b84a9, P0baf0426, Pbf45e8a6 e Pa0fef3c0 (estas duas usavam a mesma letra para paciente/figura e alternativa: agora "paciente A", "figura B" e "alternativa X" por extenso); Pc5d409aa, P1c0d2fa2 e P9411e9c4 só na prova sonnet (leigo-limite). As outras 47 mostravam só uma ou duas letras erradas e não foram refeitas. Segunda leva (máscara de "A errada", "D é a correta", "é a C"): 7 questões refeitas; 3 passaram direto (P58a41642, Pccdd42d5, Pddd616b8); Pf820a8e1 continua leigo-limite (prova sonnet); Pd2b12c61 (ler o heredograma) e P3065760a (excreta, CO₂) corrigidas e aprovadas pelo leigo; P7dab3d4c corrigida (pais de F2.A e F2.B) e só na prova sonnet (leigo-limite). Refação encerrada.
- Máscara do aluno leigo (16/12): achados vazamentos de letra ("A E dá", "Elimina A, C e E" com C lido como carbono, "a D erra", lista mista "[◆3], C, [◆4]", "Marcar D ou E"); leigo.py corrigido e varredura em todos os lotes aprovados: 8 questões mostravam a letra certa (Pbf8e4733, P9189c450, P0eaf87df, Pf25b1acb, P9a283a6e, P8a709b07, P2cd81158, Pe25e2616) e foram refeitas pelo leigo com a máscara nova: todas passaram. Efeito colateral conhecido: letras de bases (A, C) e antígenos (A, B, D) às vezes viram símbolo; o leigo resolveu mesmo assim.
- Crítico de tela do B12 (16/12, só computador: 1280 e 1440, claro e escuro): 10 questões (uma por conteúdo), tema, escada, teoria, flashcards e revisão; sem erro de console, rolagem lateral, animação travada, fração na linha nem botão morto. Correções de texto de resolução em P396521ba, P4ce35657, P5ce6e374, Pa3f060cc, P00f3826a e Pa96bb2d9. Para a coordenação (dado, visual ou código, sem mudança feita): prints da PUC Minas (P225884bf e a questão seguinte, B12.6) trazem pedaços de molduras de outras questões; vão vazio de cerca de 200 px na coluna do enunciado em 1440 quando o print é baixo; letra repetida entre a bolinha e o texto ("B não confere") em parte das questões; dois conteúdos do B12 sem frase-resumo na tela do tema; filtro de região diferente entre a tela do tema (ENEM) e a escada (São Paulo e ENEM); faixa de temas repetida 4 vezes no texto da página (leitor de tela lê 48 itens); em 1440 a animação apaga o passo anterior e só o último fica visível no fim. Detalhes em trabalho/bio-B12.tela.json.
- Crítico de tela do B11 (16/12, só computador: 1280 e 1440, claro e escuro): 8 questões; animações completas, contas de Hardy-Weinberg conferem com fração empilhada, sem erro de console nem rolagem lateral. Correções de texto de resolução em P10c70f1f, P0029bca1 e P19773542 (ver abaixo). Para a coordenação (conteúdo de revisão ou código, sem mudança feita): o slide 3 da revisão em slides de B11.4 ("A equação de Hardy-Weinberg") traz no quadro a linha "2n ⇒ 2^23 = 8 388 608", que é conta da meiose; o número "6 000" do enunciado de P10c70f1f quebra a linha entre "6" e "000" em 1440 px (falta espaço sem quebra); "Santa Casa 2020" indisponível entra na contagem da escada de B11.4 (o aluno não consegue completar); dois blocos "Por que as outras estão erradas" na página em 1440 px (um oculto, de outro layout); alternativa E cortada na coluna do enunciado em 1440 px com a correção aberta. Detalhes em trabalho/bio-B11.tela.json.
- Crítico de tela do B10 (16/12, só computador: 1280 e 1440, claro e escuro): 7 questões; animações completas, sem erro de console nem rolagem lateral. Corrigido: Pdd340436 (erradas com letra solta como sujeito; a explicação da C falava em "lixeira aberta" quando a alternativa diz "bem fechada"; pegadinha refeita). Para a coordenação (código ou visual, sem mudança feita): nas animações de Pbb5c76bd, Pdf2a6ace e P5d9ca93e, linhas do mesmo passo saem com formatos diferentes (marcador de texto corrido x rótulo e caixa); passo final "alternativa X" em barra verde com marca-texto só na metade, diferente das caixas amarelas (P72d804d7, P5d9ca93e, Pdd340436); em 1440 px os pontos do paginador quase tocam o botão "Próxima questão" (P72d804d7); revisão por slides de B10.1 e B10.4 "em preparação"; escada B10.1 com filtro "São Paulo e ENEM" mostra o nível Avançado vazio. O servidor local de testes precisa ser reiniciado depois do converte (entregava index.html no lugar dos JSON). Detalhes em trabalho/bio-B10.tela.json.
- Crítico de tela do B09 (16/12, só computador: 1280 e 1440, claro e escuro): 9 questões, tema, escada, revisão, flashcards e treino; animações completas (16 a 27 s), sem rolagem lateral, erro de console, fração na linha nem linha repetida. Nenhuma correção de conteúdo. Para a coordenação (código ou visual, sem mudança feita): em Pf491b58d (1440 px) a alternativa D fica cortada no cartão do enunciado depois de responder (rolagem interna); contagem "4 questões" na escada B09.1 contra "questão 8 de 47" na questão aberta por link (mesmo caso do B08); animações de B09.1 e B09.2 só com chips de texto, sem pirâmide nem cadeia desenhada (desenho fica para quando o dono mandar); tela de abertura cobre a página por cerca de 5 s no servidor local; flashcards sem opção de treinar só um tema; revisão essencial do B09 "em preparação". Detalhes em trabalho/bio-B09.tela.json e trabalho/tela/b09-*.
- Crítico de tela do B08 (16/12, só computador: 1280 e 1440, claro e escuro): 9 questões, lista, teoria, flashcards e revisão; animações completas, sem rolagem lateral, erro de console, fração na linha nem botão morto. Corrigido: P5c42b8d1 repetia o rótulo "2º desenho:" no passo 1. Para a coordenação (código ou conteúdo, sem mudança feita): questão aberta com ?ctx=escada mostra "59 de 69" no cabeçalho (P4a6eb7fd) enquanto a escada do B08.6 com o filtro do perfil mostra 22; as setas do carrossel da faixa de temas cobrem parte do primeiro e do último cartão em 1280 px (visual: depende do dono); revisão em slides e revisão essencial do B08 só "em preparação"; B08.8 sem flashcard. Detalhes e prints em trabalho/bio-B08.tela.json e trabalho/tela/b08-*.
- Crítico de tela do B07 (03/12): 9 questões em 390 e 1280, claro e escuro, sem erro de console nem rolagem lateral; animações completas. Corrigido: Pbf45e8a6 escrevia "VEF1/CVF" com barra na linha (agora "razão entre VEF1 e CVF"). Para a coordenação: o rodapé "Fonte" da questão (.q-pf-t) tem scrollWidth > clientWidth em todas as questões (texto longo cortado com reticências, ex.: "© Vunesp · UEA 2027 · Conhecimentos Espe..."): confirmar se o corte com reticências é o desejado. A tela Revisão tem a arte dos cartões passando da borda sem rolagem lateral (decorativo; sem problema visível).
- Pe6efc90d (B09.4, URCA 2026 q55, gabarito C): o professor marcou D (o gráfico lembra exclusão competitiva); a leitura da banca é defensável e o alerta explica. Não foi possível conferir o gabarito definitivo (urca.br bloqueado na rede da sessão). Coordenação confere.
- P335d76ba (B09.3, UECE 2023.1 q61, gabarito C): "as bactérias fixadoras transformam o nitrogênio atmosférico em amônia e nitrato" é impreciso (o nitrato vem da nitrificação). A resolução e o alerta explicam; a C é a única que não troca o nome das etapas. O aluno leigo (tentativa 2) registrou falha porque a C só se sustenta como "melhor resposta": sem acerto limpo por imprecisão da banca (coordenação).
- P184eee96 (B09.2, Unitins 2025/1 q9, gabarito definitivo C): a afirmação V ("pequena fração perdida como calor na respiração") é discutível para a Floresta Amazônica do enunciado (a respiração das plantas gasta mais da metade). Não achamos errata nem anulação. A resolução chega à C eliminando I e IV (as únicas falsas sem discussão) e o alerta explica a V; gabarito mantido. Coordenação decide se vale aviso de polêmica.
- Pd884733a (B08.6): o gabarito oficial (alternativa A) chama a vacina da gripe de "vírus atenuado"; a vacina usada no Brasil é de vírus inativado (a atenuada, em spray nasal, existe em outros países). Gabarito mantido; a resolução e o alerta explicam (coordenação decide se vale aviso de polêmica). O aluno leigo (sonnet, tentativa 2) chegou à A, mas registrou falha porque a resolução manda marcar "atenuado" sabendo que a vacina brasileira é inativada: sem acerto limpo por causa da polêmica, como a Pde86fe80.
- DADO P22ce6376 (B08.6): o comando da questão cita um "gráfico" que não está no print nem na prova; a resolução não inventa o gráfico e o alerta registra a falta (coordenação).
- DECISÃO DO DONO (16/12/2026): as 8 questões abaixo (gabaritos suspeitos P05cbfeca e Pe508573f, gabarito só preliminar P1daa8136 e erros de dado P054601b (na lista pelo id da prova, P6b4d28eb), Pddb3296f, P926a9365, P0417b7a0 e Pf4bdd064) aparecem no site como anuladas, igual a Química: entraram em app/conteudo-fonte/anuladas-aprendice.json (saem do estudo; no simulado da prova inteira, só "Anulada" no lugar do número).
- P0417b7a0 (B12.6): no print a alternativa "E) I, II, III e IV" existe, mas falta na transcrição das alternativas (dado; coordenação).
- Pe508573f (B12.6, UECE 2022, gabarito oficial C): GABARITO SUSPEITO. O professor acha a afirmativa I correta e marcaria D; a explicação "por generalizar" não tem justificativa publicada da banca. Gabarito mantido, com alerta. Coordenação confere (gabarito definitivo da UECE).
- P05cbfeca (B12.3, Unimontes 2020, gabarito oficial C): GABARITO SUSPEITO. O professor marcou A: na figura, III tem parede grossa e uniforme com cavidade pequena (padrão do esclerênquima) e o colênquima parece ser o II. Gabarito mantido; resolução pela leitura da banca, com alerta de figura ambígua. Coordenação confere (gabarito definitivo ou prova sonnet).
- Pf4bdd064 (B12.2): a questão cita uma "informação" de um texto que não aparece no enunciado do site; a resolução ganhou alerta. Conferir na prova se falta o texto-base (dado; coordenação).
- P1daa8136 (B11.2, UECE): só gabarito preliminar (D); já tem alerta de questão discutível. Pela regra do gabarito preliminar (dois especialistas independentes batendo com o preliminar), coordenação confere se a questão segue no ar.
- Pddb3296f (B11.1): o começo do enunciado está colado no fim da alternativa E (dado; coordenação).
- P926a9365 (B11.1): falta o campo de alternativas; elas só aparecem dentro do texto da prova (dado; coordenação).
- P054601b (B10.4, Fatec 2020): os textos I e II estão colados na alternativa E (erro de transcrição apontado pelo professor; ver trabalho/bio-B10.4-*.professor.json). Conferir a camada de texto da prova (dado; coordenação).
- P9d249c5f (B08.1): o texto das alternativas no site está corrompido ("IL, IIev."); no print: A) I, II e V; B) III, IV e V; C) II, III, IV e V; D) I, III e V; E) I, II e IV. Conferir a camada de texto da prova (dado; coordenação).
- P410fee23 (B07.2): alternativa D traz um "28" a conferir com a prova (ver trabalho/bio-B07.2-2.rejeitados.json).
- DADO P40d9ac92 (B06.4): "f" solto no fim da alternativa D ("…genótipo Aa f"); pelo print termina em "Aa".
- DADO P2fbd0593 (B06.1): "#####" no fim da alternativa E (não está na prova); ver trabalho/bio-B06.1-2.dados.json.
- DADO B04.4 (trabalho/bio-B04.4-{1,2,3}.dados.json): P50d4c94e (rótulos da figura na E), P885a8ef9, P741cd655, P2cf1e5c1 (alternativas dentro do enunciado), Pdfdb7ef7, P426fe963, P042315a, P0c046a1 (acentos e hifens quebrados).
- DADO P8bd774aa (B04.5): alternativa C com "eduzem".
- DADO P03983371 e P523fcc3e (B03.5): ver trabalho/bio-B03.5-2.dados.json e bio-B03.5-3.dados.json.
- DADO B03.4 (ver trabalho/bio-B03.4-{1,2}.dados.json): P4cb3286 ("micro- -organismos"; "05" no fim da E), Pca55b5f5 (linha repetida; "07" no fim da E), Pc226b9ab (texto de apoio colado na E), P3e631920 (alternativas dentro do enunciado, sobras de OCR).
- DADO P97ede54c (B02.5): alternativa D veio "hemoglobina 36".
- DADO P05c39044 (B02.5): acentos e hifenização quebrados no texto e nas alternativas.
- DADO P6d033b55 (B02.3): lixo da figura no texto da alternativa D e quebra de linha depois do "I.".
- DADO P96f3a9da (B02.2): alternativa E e enunciado divergem do print (ver trabalho/bio-B02.2-2.dados.json: E = "Gorduras 2,8").
- DADO P76073a1 (B02.2): alternativa E deve ser "308." pelo print.
- DADO Pe4ae932a (B02.1): versos quebrados de forma diferente do print.
- DADO P9c02b2ee (B02.1, URCA): acentos e hifenização quebrados no texto.
- DADO P6d956a1f (B01.5): enunciado começa com "m" em vez de "Em".
- DADO P7f365563 (B01.4): alternativa D aparece como "a mitocôndria.ii".
- DADO Pf34120b0 (Unespar 2024): alternativa E traz a legenda da figura colada ("planta de mimosa imperturbada planta de mimosa quando tocada"); pelo print termina em "aumentando sua turgidez."

## Pendências do dono

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Anuladas pelo Aprendice (em `app/conteudo-fonte/anuladas-aprendice.json`; saem na próxima publicação):

- Pe3e796c5 (Acafe Verão 2023 q48, oficial B): nenhuma alternativa é correta: a síndrome de Guillain-Barré, da oficial B, não é genética nem causa paralisia cerebral.
- P5524b961 (FCM-MG 2023/1 q29, oficial B): nenhuma alternativa é correta: o teste de BRCA1 e BRCA2 mostra predisposição hereditária; ele não confirma o câncer, como diz a oficial B.
- P3d76abc5 (FCM-MG 2024/2 q40, oficial A): premissa impossível: o enunciado diz que a característica é recessiva ligada ao sexo, mas a figura mostra pai não afetado com filha afetada; a herança só pode ser autossômica, e com a premissa do enunciado nenhuma alternativa serve.
- P9dc233e7 (FCM-MG 2025/1 q36, oficial D): nenhuma alternativa responde ao comando: a vida longa do mosquito, da oficial D, é característica fixa da espécie e não explica o aumento de casos.
- Pe8aa4f48 (PUC-Campinas 2025 q64, oficial B): duas alternativas verdadeiras: a oficial B e a D, porque o canal CFTR abre com ATP e o cloreto passa a favor do gradiente, por transporte passivo.
- P15367bf9 (UDESC 2023.2 q22, oficial B): duas respostas certas: as células pluripotentes (E) são, por definição, as que originam qualquer tipo de célula do corpo, e o enunciado não traz o dado (anexos embrionários) que separaria as totipotentes (B, a oficial).
- Pc5816e4d (UFJF PISM 2026 – Módulo III q11, oficial B): duas alternativas certas: a oficial B (milho Bt) e a C, que também descreve organismo com genes de outra espécie, como o enunciado define.
- P73e57c18 (UNIRG Medicina 2024/1 q19, oficial A): nenhuma alternativa é correta: 120 pares de bases são 240 bases, e com 30 de adenina sobram 30 de timina, 90 de citosina e 90 de guanina; a oficial A (30, 30, 30) só vale para 120 bases ao todo.
- Pe0af6a3b (URCA 2024.2 q49, oficial C): nenhuma alternativa traz o processo real: a creatina entra no músculo junto com sódio e cloreto, por um transportador próprio (transporte ativo secundário); a bomba de sódio e potássio da oficial C só mantém o gradiente.
- P4b99f826 (Unitins 2022/2 q7, oficial B): nenhuma alternativa traz o conjunto certo: a afirmativa II também é verdadeira (a água pura tem zero moléculas orgânicas, sempre menos que a célula), e a oficial B diz "apenas III e V".
- Pde86fe80 (Unitins 2023/1 – Caderno 2 q6, oficial E): a oficial E (I e IV) aceita a afirmativa I, que está errada: o sistema ABO depende de um só par de genes (com três formas alélicas na população), não de "dois pares de genes"; só a IV é verdadeira, letra B.
- P184eee96 (Unitins 2025/1 q9, oficial C): nenhuma alternativa traz só as afirmativas certas (II e III): a V, incluída na oficial C, diz que os produtores perdem só uma pequena fração da energia na respiração, e na floresta tropical essa perda é grande; a IV ainda tem erro de redação ("apenas uma grande fração").
- P71189cd1 (Unitins 2025/1 – Caderno 2 q8, oficial D): os dois professores marcaram A, não a oficial D: a função do complexo golgiense está certa na A, e a D dá membrana dupla aos tilacoides, que têm membrana simples.

Ficam no site com a letra oficial (os dois professores chegaram a ela, salvo nota):

- P1ba4d126 (Acafe Inverno 2023 q47, C): o segundo professor confirmou a C; o primeiro só por eliminação; o alerta da resolução já explica que as sudoríparas do suor salgado são merócrinas.
- P2fbd0593 (Fuvest 2027 q61, C)
- P37a68aae (Santa Casa 2022 – demais cursos q35, E)
- P637fd0ad (UDESC 2025.1 q18, E)
- P5cea29bf (UFAM PSC 2020 – 3ª etapa q35, A): a I e a IV dependem da definição adotada; o alerta já explica.
- P111d3092 (UFAM PSC 2021 – 3ª etapa q34, C)
- P76e0b713 (UFJF PISM 2023 – Módulo III q14, C)

## Questões que entraram no meio da revisão (30/12/2026, ordem do dono: "GARANTE QUE TODAS TERMINEM TODAS AS QUESTOES")
Feito pela SR-4, no fluxo com auditor. 15 questões: 14 sem revisão (B01.4 a B05.6) e P5894717e (IME 2025 q35), que ganhou o gabarito do Aprendice: dois especialistas às cegas marcaram D, igual ao preliminar.
Professor às cegas: todas as letras iguais à oficial. Aluno leigo (sonnet): todas certas só com a resolução. Auditor em cada resolução
inteira e outro agente nas mudanças dele: nada a refazer. Tela, 47 questões das quatro matérias: 1440 claro e 1280 escuro, sem erro de console nem
rolagem lateral; oito animações vistas do início ao fim. `falta.py` dá zero.

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

11 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 2. Anuladas 9: `Pf9c1cdfa`, `P9a36f22d`, `Pa4b41ede`, `P2a291665`, `Pd9bfe9fd`, `Pd884733a`, `Pd4a52feb`, `Pc481e226`, `Pe6efc90d`. Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.
