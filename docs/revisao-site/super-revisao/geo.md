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

ORDEM DO DONO (22/12): "realize todas sem parar e depois publique": terminar todos os conteúdos de Geografia (até G13.2) sem pedir confirmação e então publicar no ar.
RETOMADA em 30/12/2026 por ordem do dono ("Comtinue e nao pare ate terminar"); tinha ficado pausada desde 22/12.
TERMINADA a revisão em 30/12/2026: 2.684 questões em todas as etapas. Segunda fase feita: auditoria de 100% (G01.1 a G13.2), fatos conferidos em fonte de G06.3 a G10.1 (o resto teve busca na própria auditoria), textos acima de 385 palavras enxugados e refeitos pelo aluno iniciante, passos altos demais divididos. Telas de todas as questões conferidas (1280 escuro e 1440 claro) e PUBLICADA em 30/12/2026 (commit f2b0f694b). CONTINUAR DE: nada; só as pendências de "Para a coordenação".

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| G01.1 | 48 | 4 | 165 | 0/30/74 | — | 19 / 20 (+9 leigo-limite por dado de atlas) |
| G01.2 | 41 | 3 | 127 (+15 ponto de milhar) | 3/39/95 | — | 28 / 12 (+1 leigo-limite: P3a2ed006) |
| G01.3 | 35 | 3 | 100 | 1/43/70 | — | 18 / 17 |
| G01.4 | 35 | 3 | 93 | 2/22/35 | — | 26 / 8 (+1 leigo-limite: P2132b9f0, máscara do teste) |
| G01.5 | 6 | 1 | 23 | 1/14/14 | — | 2 / 1 (+3 leigo-limite após 4 tentativas) |
| G01.6 | 50 | 4 | 131 | 1/31/78 | — | 37 / 12 (+1 leigo-limite por dado de atlas: P4b9220af) |
| G01.7 | 28 | 2 | 87 | 0/18/36 | — | 21 / 5 (+2 leigo-limite: P15b9f110 leitura da banca; P471370ae, aceito pela coordenação em 03/12) |
| G02.1 | 17 | 2 | 37 | 0/12/19 | 2 gabarito discutível (P7c3d1af6, Pca41f424; com a coordenação para o dono) | 13 / 2 (+2 leigo-limite, alternativa certa imprecisa: P7c3d1af6 "acima de 6 000 ºC"; Pca41f424 litosfera sem o topo do manto) |
| G02.2 | 56 | 4 | 148 | 9/59/79 | — (P16abe17c D com certeza média; alerta já registra) | 39 / 16 (+1 leigo-limite: P0d656121, aceito pela coordenação em 03/12) |
| G02.3 | 35 | 3 | 123 | 8/27/58 | — (Pdf903d58 C com certeza média; a banca trata a bauxita como sedimentar) | 33 / 2 |
| G02.4 | 55 | 4 | 202 | 7/57/103 | — (P58f8d037 A com certeza média; o alerta registra) | 50 / 5 |
| G02.5 | 30 | 2 | 189 | 11/109/76 | — (Pc6512b1e B com certeza média: a E é discutível) | 28 / 2 |
| G02.6 | 43 | 3 | 307 | 48/99/88 | — | 37 / 6 (em P71dc0341 a falha é a máscara do teste) |
| G03.1 | 37 | 3 | 258 | 5/84/129 | — (P963cbeda C com certeza média dos dois professores, às cegas) | 35 / 2 |
| G03.2 | 47 | 3 | 272 | 19/96/108 | — | 46 / 1 |
| G03.3 | 23 | 2 | 157 | 8/53/61 | P355297ff D discutível (dois professores marcaram B às cegas); alerta explica | 22 / 1 |
| G03.4 | 11 | 1 | 104 | 23/20/33 | P077a472a B discutível (dois marcaram C às cegas); alerta explica | 10 / 1 |
| G03.5 | 32 | 2 | 206 | 14/65/92 | — | 30 / 2 |
| G03.6 | 50 | 4 | 353 | 20/123/109 | Pb8514046 B discutível (dois marcaram C às cegas); alerta explica | 47 / 3 (Pb60cb8d1: leigo-limite, a alternativa certa da prova lista CO e SO2 entre os gases principais) |
| G04.1 | 37 | 3 | 248 | 10/106/91 | — | 36 / 1 |
| G04.2 | 29 | 2 | 175 | 7/87/67 | — | 27 / 2 |
| G04.3 | 8 | 1 | 56 | 0/19/21 | — | 8 / 0 |
| G04.4 | 21 | 2 | 179 | 16/49/74 | — | 20 / 1 |
| G04.5 | 16 | 1 | 125 | 0/43/44 | Pd4c8ba61 C mantida; a região citada é imprecisa (a área fica além das 200 milhas), alerta explica | 15 / 1 |
| G05.1 | 60 | 4 | 343 | 13/114/135 | — (Pd7ff9c98 E: o 1º professor marcou D às cegas, o 2º confirmou a E) | 58 / 2 |
| G05.2 | 15 | 1 | 84 | 9/35/37 | — | 14 / 1 |
| G05.3 | 23 | 2 | 140 | 5/59/74 | — | 18 / 5 (P61b0a5dd: leigo-limite, máscara do teste escondeu o nome do país) |
| G05.4 | 60 | 4 | 337 | 21/130/146 | — | 55 / 5 |
| G06.1 | 36 | 3 | 214 | 7/69/102 | P8968ace3 C discutível (oficial mantida, alerta explica) | 35 / 1 |
| G06.2 | 56 | 4 | 386 | 21/124/155 | P049cc1d2 E discutível (oficial mantida, alerta explica) | 55 / 1 |
| G06.3 | 62 | 4 | 353 | 46/123/127 | P2ab6f5de A e Pcbd6ccdb E discutíveis (oficial mantida, alerta explica) | 58 / 4 |
| G06.4 | 22 | 2 | 98 | 7/24/57 | — | 21 / 1 |
| G06.5 | 25 | 2 | 162 | 26/57/74 | — | 24 / 1 |
| G06.6 | 26 | 2 | 189 | 11/63/77 | — | 26 / 0 |
| G07.1 | 40 | 3 | 221 | 0/93/95 | P6cbbac45 B discutível (oficial mantida, alerta explica) | 38 / 2 |
| G07.2 | 34 | 3 | 174 | 5/72/92 | P04bcb0e4 C discutível (oficial mantida, alerta explica) | 29 / 5 |
| G07.3 | 32 | 2 | 169 | 10/56/63 | Pdee25eed B e Pf2f395bf B discutíveis (oficial mantida, alerta explica) | 30 / 2 |
| G07.4 | 70 | 5 | 401 | 39/156/168 | P003f65f8 D e Pa85a142d A discutíveis (oficial mantida, alerta explica) | 62 / 8 |
| G07.5 | 35 | 3 | 238 | 7/62/114 | Pd45143b0 A discutível (oficial mantida, alerta explica) | 33 / 2 |
| G08.1 | 21 | 2 | 155 | 7/45/54 | P1177d57f B discutível (oficial mantida, alerta explica) | 19 / 2 |
| G08.2 | 18 | 2 | 107 | 2/46/43 | — | 17 / 1 |
| G08.3 | 72 | 5 | 483 | 40/176/192 | P2ec6c1a3 A discutível (oficial mantida, alerta explica) | 67 / 5 |
| G08.4 | 27 | 2 | 147 | 7/60/52 | P2ccc6710 A discutível (oficial mantida, alerta explica) | 23 / 4 |
| G08.5 | 23 | 2 | 171 | 10/72/60 | P035f3269 A discutível (oficial mantida, alerta explica) | 22 / 1 |
| G08.6 | 15 | 1 | 63 | 14/11/37 | P1638399d A discutível (oficial mantida, alerta explica) | 14 / 1 |
| G09.1 | 25 | 2 | 164 | 14/52/70 | — | 25 / 0 |
| G09.2 | 10 | 1 | 62 | 2/20/23 | — | 10 / 0 |
| G09.3 | 42 | 3 | 324 | 24/69/136 | — | 40 / 2 |
| G09.4 | 27 | 2 | 193 | 6/70/80 | — | 26 / 1 |
| G09.5 | 34 | 3 | 241 | 12/70/117 | Pd40bb8e7 B discutível (oficial mantida, alerta explica) | 33 / 1 |
| G09.6 | 41 | 3 | 281 | 22/73/127 | Pf99bdc98 E discutível (oficial mantida, alerta explica) | 41 / 0 |
| G10.1 | 115 | 8 | 755 | 29/247/331 | Peec6f587 C e Pe9cc7515 C discutíveis (oficial mantida, alerta explica) | 109 / 6 |
| G10.2 | 69 | 5 | 467 | 28/153/244 | Pb1991949 A discutível (oficial mantida, alerta explica) | 63 / 6 |
| G10.3 | 80 | 5 | 619 | 27/223/275 | P5cbe9c3a D discutível (oficial mantida, alerta explica) | 75 / 5 |
| G10.4 | 27 | 2 | 175 | 18/68/84 | — | 25 / 2 |
| G10.5 | 98 | 7 | 704 | 47/218/306 | Pd331313a A e Pecb14576 E discutíveis (oficial mantida, alerta explica) | 97 / 1 |
| G10.6 | 29 | 2 | 165 | 12/41/74 | P24573c2c B discutível (oficial mantida, alerta explica) | 28 / 1 |
| G10.7 | 28 | 2 | 206 | 4/52/74 | Pc6b81824 C discutível (oficial mantida, alerta explica) | 27 / 1 |
| G10.8 | 47 | 3 | 313 | 23/87/146 | — | 47 / 0 |
| G11.1 | 18 | 2 | 111 | 2/29/46 | — | 18 / 0 |
| G11.2 | 23 | 2 | 138 | 9/41/51 | — (P2cc67f01 C: certeza baixa dos dois) | 23 / 0 |
| G11.3 | 35 | 3 | 226 | 14/77/85 | — (P5b97aa7b C: o 2º professor marcou B com certeza média) | 35 / 0 |
| G11.4 | 24 | 2 | 152 | 11/48/60 | — | 24 / 0 |
| G11.5 | 14 | 1 | 88 | 10/30/44 | — | 13 / 1 |
| G11.6 | 45 | 3 | 264 | 31/64/104 | — (Pe5eff651 D: certeza baixa dos dois) | 45 / 0 |
| G11.7 | 9 | 1 | 60 | 9/23/17 | — | 9 / 0 |
| G12.1 | 46 | 3 | 290 | 25/91/101 | — | 44 / 2 |
| G12.2 | 69 | 5 | 360 | 13/113/153 | — | 68 / 1 |
| G12.3 | 24 | 2 | 156 | 14/48/63 | P12f00d36 C discutível (oficial mantida, alerta explica) | 22 / 2 |
| G12.4 | 38 | 3 | 274 | 15/77/123 | — | 33 / 5 |
| G12.5 | 21 | 2 | 143 | 3/52/37 | — | 21 / 0 |
| G12.6 | 14 | 1 | 90 | 2/27/44 | — | 14 / 0 |
| G13.1 | 50 | 4 | 203 | 14/85/105 | Pdfbdfbc5 C discutível (oficial mantida, alerta explica) | 48 / 2 |
| G13.2 | 20 | 2 | 95 | 4/30/55 | — | 20 / 0 |

Depois do fechamento (30/12): P8468a4fb (URCA 2027.1 q60 do 1º dia, G04.1), que tinha ficado fora das revisadas, passou pelo fluxo completo e pela auditoria, sem pendência.

## Anuladas pelo Aprendice (30/12/2026)
Critério (`docs/coordenacao/LEIA.md`, seção 1): anula quando dois professores às cegas, só pela imagem, não chegam à letra oficial, quando há duas respostas certas ou nenhuma, ou quando o enunciado tem erro ou dado faltando. A letra não se troca e nada se apaga: a questão sai do site e volta se a linha sair de `anuladas-aprendice.json`, onde está o motivo por extenso.
31 anuladas: 29 das 38 da lista de discutíveis e 2 do pente-fino das 34 ressalvas.

| questão | prova | por quê |
|---|---|---|
| P16abe17c | UERR 2023 · questão 64 | gabarito contra os fatos |
| Pdee25eed | UDESC 2024 Verão 2024.1 · questão 92 | nenhuma resposta certa |
| P1177d57f | UECE 2026 2026.1 – 1ª fase · questão 38 | gabarito não se sustenta pela leitura da prova |
| P035f3269 | UEL 2024 1ª fase · questão 48 | gabarito contra os fatos |
| P003f65f8 | Cederj 2023 2023.2 · questão 20 | duas respostas certas |
| P2ec6c1a3 | UPE 2023 SSA3 · questão 88 | duas respostas certas |
| Pa85a142d | Unitins 2020 Vestibular 2020/1 · questão 23 | gabarito não se sustenta pela leitura da prova |
| Peec6f587 | UFJF 2023 PISM III · questão 31 | duas respostas certas |
| Pd45143b0 | UEMA 2026 PAES · questão 29 | duas respostas certas |
| P12f00d36 | UFU 2022 1ª fase · questão 29 | gabarito não se sustenta pela leitura da prova |
| P1638399d | Fuvest 2027 1ª fase · questão 44 | nenhuma resposta certa |
| P355297ff | UNIRG 2026 Medicina 2026/1 · questão 43 | duas respostas certas |
| Pd40bb8e7 | Santa Casa 2026 Medicina · questão 37 | gabarito contra os fatos |
| P2ab6f5de | UFPR 2020 1ª fase · questão 72 | gabarito contra os fatos |
| P8968ace3 | São Camilo 2020 1º semestre · questão 13 | duas respostas certas |
| P6cbbac45 | UPE 2021 SSA3 · questão 92 | duas respostas certas |
| P1cf35e0d | UERR 2025 · questão 67 | gabarito contra os fatos |
| Pe9cc7515 | UEMA 2021 PAES · questão 18 | gabarito não se sustenta pela leitura da prova |
| Pdfbdfbc5 | UERJ 2024 1º Exame de Qualificação · questão 53 | duas respostas certas |
| P24573c2c | UFU 2022 1ª fase · questão 30 | nenhuma resposta certa |
| Pb8514046 | Unitins 2025 Vestibular 2025/2 · questão 24 | gabarito não se sustenta pela leitura da prova |
| P2ccc6710 | PUC Minas 2025 Medicina 2025/1 · questão 17 | gabarito contra os fatos |
| Pc6b81824 | UFPR 2020 1ª fase · questão 74 | nenhuma resposta certa |
| P0188451a | Unitins 2020 Vestibular 2020/1 · questão 17 | gabarito contra os fatos |
| Pcbd6ccdb | UPE 2024 SSA3 · questão 97 | gabarito não se sustenta pela leitura da prova |
| Pecb14576 | Fuvest 2023 1ª fase · questão 52 | duas respostas certas |
| Pf99bdc98 | PUCPR 2026 Medicina 2026/1 · questão 48 | enunciado com erro ou dado faltando |
| P049cc1d2 | UDESC 2025 Verão 2025.1 · questão 96 | gabarito contra os fatos |
| P077a472a | FMABC 2023 · questão 35 | gabarito contra os fatos |
| Pafbe7680 | Famema 2022 · questão 24 | três respostas certas (pede a incorreta; D e E também contrariam a tabela) |
| Pc6512b1e | FMJ 2021 · questão 26 | duas respostas certas (relevo e vegetação) |

Mantidas da lista de discutíveis (9):
- Os dois professores chegaram à letra oficial; a ressalva fica explicada na resolução: P7c3d1af6, Pb1991949, P04bcb0e4, Pd4c8ba61, P5cbe9c3a, Pf2f395bf, Pca41f424.
- Pd331313a (UPE 2020 SSA3 q86): às cegas não fecharam na oficial, mas há prova de fato: a afirmativa 3 é falsa, porque Camarões não fica nos Grandes Lagos. A resolução explica.
- Pd4ca228f (Santa Casa 2024 q40): três professores marcaram D às cegas, mas a medida dos mapas dá razão à C. No D os paralelos são igualmente espaçados (cilíndrica equidistante, não conforme); no C os raios seguem a estereográfica polar, que é conforme. A resolução ensina essa armadilha.
- A coordenação conferiu as duas nas imagens em 30/12 e confirmou: ficam (exceção escrita em `docs/coordenacao/LEIA.md`, seção 1). A Pc6512b1e (FMJ) segue anulada: os dois professores apontaram duas certas.

Pente-fino das 34 com ressalva séria no alerta: 18 ficam sem novo teste (redação imprecisa, resposta única, professores já na letra oficial); 16 foram às cegas com 2 questões de controle (as duas acertadas): 14 ficam e 2 foram anuladas. Ficam: P785654ae, Pabc60caf, P25690525, Pf4f68cc1, P7b0a1301, P89f346e0, Pc159040a (três marcaram A; um achou a B também certa), P3d04a6ff, P3d13e8bf, P9688242b, P1e59caca, P2e82ddd2, Peb94e0d6, Pda434a60.

## Gabaritos para a coordenação
- RESOLVIDO em 30/12 (ver "Anuladas pelo Aprendice", acima). Lista original de discutíveis: P355297ff (UNIRG 2026 q43, D), P077a472a (FMABC 2023 q35, B), Pb8514046 (Unitins 2025/2 q24, B), P7c3d1af6 (São Camilo 2023, A), Pca41f424 (C), Pd4c8ba61 (UEA 2027, C), P8968ace3 (São Camilo 2020/1 q13, C), P049cc1d2 (UDESC 2025/1 q46 da prova, 96 no site, E; dois marcaram A às cegas com certeza alta, a mais frágil da lista; gabarito pós-recursos não achado na web), P2ab6f5de (UFPR 2020 q72, A), Pcbd6ccdb (UPE SSA3 2024, E), P6cbbac45 (UPE SSA3 2021, B), P1177d57f (UECE 2026/1 q38, B) P2ec6c1a3 (UPE SSA3 2023, A), P04bcb0e4 (UFPR 2025 q44, C), Pdee25eed (UDESC 2024/1 q92, B), Pf2f395bf (FMABC 2024 q36, B), P003f65f8 (Cederj 2023/2 q20, D), Pa85a142d (Unitins 2020/1 q23, A), Pd45143b0 (UEMA 2026 q29, A), P2ccc6710 (PUC Minas 2025/1 q17, A), P035f3269 (UEL 2024 q48, A; a afirmativa III é aceita em linguagem comum) e P1638399d (Fuvest 2027 q44, A; comando mal casado com a alternativa), Pd40bb8e7 (Santa Casa 2026 q37, B), Pf99bdc98 (E; o enunciado não dá o critério e dois marcaram C), Peec6f587 (C) e Pe9cc7515 (UEMA 2021 q18, C), Pb1991949 (UFJF 2020 PISM III q 31, A), Pd331313a (UPE 2020 SSA3 q 86, A), P5cbe9c3a (PUC-Rio 2024 Grupo 4 q 37, D), P0188451a (Unitins 2020 Vestibular 2020/1 q 17, B), Pecb14576 (Fuvest 2023 1ª fase q 52, E), P24573c2c (UFU 2022 1ª fase q 30, B), Pc6b81824 (UFPR 2020 1ª fase q 74, C), P12f00d36 (UFU 2022 1ª fase q 29, C), Pdfbdfbc5 (UERJ 2024 1º Exame de Qualificação q 53, C), P1cf35e0d (UERR 2025 q 67, B), P16abe17c (UERR 2023 q 64, D).

## Texto da questão para a coordenação (DADO)
- G02.6 (22/12): Pfb08161b (UFU 2023 q30) com o print cortado na última linha da alternativa D e o texto da D também sem o fim; P18c4344c com transcrição ilegível (OCR, D ilegível, sem campo de alternativas); Pf68c5b54 sem as lacunas "________" no comando.
- G02.5 (22/12): P49a54d3a com "brasilescola.uol.com.br" (crédito da figura) colado na alternativa E; P97932ec3 sem as lacunas; P03aa13ff com alternativas fora de ordem; P54082a4c sem campo de alternativas; P5f9260fc com número 126 no site e 06 na prova.
Lista completa, questão por questão, em `geo-achados.jsonl` (linhas com `"papel": "dados"`); a pasta trabalho/ não vai para o repositório.
- G02.4 (22/12, trabalho/geo-G02.4-{1,2,3,4}.dados.json): número da questão no site diferente do caderno em P90f23c41 (97 × 47), Pc8e4ae26 (127 × 07), P364ff9d8 (26 × 05), P20bba7bf (89 × 29) e P6a2ed6b7 (79 × 19), parece numeração em sequência; alternativas coladas no enunciado em Pc53f75e7 e P16514a88; P20bba7bf com "i" solto no fim da E; o resto é OCR e hífen de quebra.
- G01.5–G01.6: P81e90aee (texto de apoio uma palavra por linha); P429ffc1d (marca-d'água), Pd6a88abb (lixo de OCR), P19a8ff3e (rótulos de eixo soltos); P8f65633e, P70c0ff2f, Pdae6f7cd, P67b9c6d2 (texto colado na alternativa D); P40909f45 (mapa lido como letras; prova numera 44, cadastro 94); Pd85eb625 (alternativas da transcrição deslocadas; no site aparece só o print); P9533d95d (texto da prova é de outra questão, alternativas vazias); P8ec8e857 (alternativa C termina em "dinâmico. o.").
- G01.4: P1e1d1033 (Fuvest 2021 q14: texto é lixo de OCR, sem alternativas); P3b234e43 ("Questão 36" colado no fim da E); P75210926 ("gran- des" na B).
- P5164f742 (G01.3, URCA): "Bras´ılia" e hífens do PDF; Pf6a0fc35 (G01.3, UEMG): alternativa D com o texto do mapa colado ("Berlim Rio de Janeiro São Paulo Nova").
- P63bf1f6d (G01.1): alternativa E com o texto da rosa dos ventos colado ("N NE ENE ... NNW = North-northwest"); o certo é só "Sudoeste e Sul-sudoeste."
- Pb6a86179 e Pf4285800 (G01.1): alternativas sem campo próprio (só dentro do texto da prova) e comando com uma palavra por linha.
- P7733f2cb (G01.1, UERR): texto da prova começa com lixo de OCR ("e / Questão 20 / <UERR225001A05E2636>").

## Para a coordenação
- Santa Casa 2024 q40 (Pd4ca228f), RESOLVIDO em 30/12: era a única questão de Geografia no ar sem resolução. Resolução nova gravada, medida nos cinco mapas, conferida, lida pelo aluno iniciante e auditada; entra no ar na próxima publicação.
- Dados da prova (30/12): nas duas Unitins 2023 (P9de89e24 e Pae619982) a legenda do mapa da própria prova está com as cores trocadas (a armadilha avisa); número da questão no site diferente do print em P6f871e61 (UDESC, 96 × 46), P14651913 (45 × 35) e Pe74245dc (24 × 03).
- GABARITO OFICIAL DA UFRR 2025 EXISTE (30/12): o site guarda a prova toda só com gabarito preliminar ("gab": null em ufrr-2025/prova.json) e o alerta diz que a banca não publicou o oficial. O auditor achou na web o Edital 97/24-CPV da UFRR (13/12/2024) com o definitivo (questão 42 = E, igual ao preliminar; leitura do PDF por posição, a confirmar). Trocar o preliminar pelo oficial na prova inteira e tirar o aviso; vale olhar também a UFRR 2026. Não alterado aqui (dado da prova, todas as matérias).
- ACHADO VISUAL PARA O ATELIÊ (22/12, vale para o site todo; não alterado aqui): na correção em 1440 px, os pontos de página (`.pg-pontos`) ficam no centro e o botão da direita (`.pg-pe .btn`, "Ver a resolução", "Próxima questão") encosta neles; com 7 partes ou mais o último ponto some debaixo do botão. Ver em `#/m/geo/q/P777cec7c`, respondendo B. Em 1280 px não acontece.
- Tela G02.4–G02.6 (22/12, 10 questões, 1280 e 1440 px, claro e escuro): os 4 blocos certos, sem erro no console, sem rolagem lateral, sem marca crua, frações empilhadas. Na teoria em cartões de G02 há "→" e "×" soltos no texto ("crosta → manto…", "erosão × sedimentação").
- Enxugamento (22/12): 32 resoluções de G01.1 a G02.3 tinham passado de 420 palavras visíveis nas rodadas do leigo haiku. Reescritas em cerca de 325 palavras (170 correções, 3 lotes geo-enxuto), conferidas por professor novo; leigo sonnet acertou as 32 (em P471370ae a falha apontada é a máscara do teste). Vale medir o mesmo nas outras matérias.
- Tela G01.4–G02.3 (22/12, 14 questões, 1280 e 1440 px, claro e escuro): os 4 blocos certos, sem erro no console, sem rolagem lateral, sem marca crua. Revisão por conteúdo (G01.4 a G02.3) e essencial (G01, G02) seguem "em preparação"; a linha Fonte do print é cortada com reticências quando longa (o texto inteiro está na aba Fonte). Print alto "abre rolado" conferido à mão: não procede, abre no início e é legível.
- Marcas `**` e `~~` na resolução (22/12): o site só converte essas marcas no texto da prova; em passos, erradas, resposta e armadilha saem cruas. Geografia limpa (13 questões). No build de 22/12 restam: por 10 questões, bio 7, ing 2, fs 1.
- Gabarito preliminar (22/12): P35967412 (A), Pd0dc35db (B) e P71971982 (B) resolvidas às cegas por especialista sem acesso a letra nenhuma; batem com o preliminar.
- P3a2ed006 (Unespar 2023 q46, G01.2): a escala gráfica não traz medida; a redução só sai estimando o tamanho da barra no papel (a resolução usa a folha de cerca de 21 cm). O haiku não aceita a estimativa; a prova sonnet acertou. Leigo-limite (depende de medida da figura).
- Tela G01.1–G01.2 (03/12, trabalho/geo-G01.1-G01.2.tela.json): (1) "5 000 cm / 1 250" com milhar por espaço quebrava a fração empilhada; conteúdo de Geo corrigido (ponto de milhar, 15 campos), o motor pode tratar "d ddd" como um número; (2) Revisão mostra "Questões 0 / Conteúdos 0" ao lado de "4 questões voltam". Enviados à coordenação.
- Leigo-limite G01.1 (revisto a pedido da coordenação, 03/12): as 10 marcadas antes voltaram à correção nos passos em que o haiku travou (localizar ponto pelas coordenadas, o que fazer com os dados de voo, por que as outras não servem); 2 passaram com o haiku. As 8 restantes (P045279bf, P3af906c1, P4c6fa416, P2346bc9c, Pc668b928, Pcf48cf9d, Pb6a86179, P37a9146c) e P818d9658 (refeita após o vazamento de letra do leigo.py) só falham porque o haiku pede a origem de fatos de atlas que a resolução já dá; a prova sonnet acertou todas. A coordenação aceitou "leigo-limite (dado de atlas)" com duas condições: o fato escrito no passo em que é usado, com o valor exato, e dito como dado que a prova espera que o aluno saiba ou leia no mapa. Conferido nas 9: 1 já cumpria, 8 corrigidas (23 campos; valores conferidos pelo professor novo, trópicos em 23°26′).
- leigo.py (03/12): mesmo depois do 1edfb9e5, as letras vazavam na conta e no porque ("As alternativas A, C e D", "derruba B e C", rótulo "E: ..."); ampliado. 7 questões de G01 que tinham passado com letra visível foram refeitas (6 passaram; P818d9658 corrigida).

## Questões que entraram no meio da revisão (30/12/2026, ordem do dono: "GARANTE QUE TODAS TERMINEM TODAS AS QUESTOES")
Feito pela SR-4, no fluxo com auditor. P77e99026 (UECE 2025.2 q76, G10.1) ganhou o gabarito do Aprendice: dois especialistas às cegas marcaram B, igual ao preliminar.
Professor às cegas: todas as letras iguais à oficial. Aluno leigo (sonnet): todas certas só com a resolução. Auditor em cada resolução
inteira e outro agente nas mudanças dele: nada a refazer. Tela, 47 questões das quatro matérias: 1440 claro e 1280 escuro, sem erro de console nem
rolagem lateral; oito animações vistas do início ao fim. `falta.py` dá zero.

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

7 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 5. Anuladas 2: `P04bcb0e4`, `Pd4c8ba61`. Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.
