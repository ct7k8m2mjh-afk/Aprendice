# Super revisão — Física (sessão SR-4)

Roteiro: `PROTOCOLO.md` e `FLUXO-NOVO.md`; papéis dos agentes: `papeis-sr1.md` (seções PROFESSOR, ALUNO LEIGO,
CORRETOR, PROFESSOR NOVO, CRÍTICO DE TELA e "Fluxo novo"); ferramentas: `ferramentas/super-revisao/checa.py` (programa,
100% das questões), `ferramentas/super-revisao/sr.py` (`subs fis`, `lote fis <sub> <k>`, `leigo`, `leigo-confere`,
`aplica`).
Antes de começar: `cd app && python3 scripts/converte.py` (precisa de `scipy`).

Ciclo de cada lote (até 15 questões do mesmo conteúdo): programa → professor (modelo padrão) + aluno leigo (`haiku`) em
paralelo → segundo professor só com sinal de risco → corretor escreve `<lote>.patch.json` → `sr.py aplica` → professor
novo confere as mudanças → leigo novo refaz as que falharam (até 3 tentativas) → commit por conteúdo. Crítico de tela
(`sonnet`) por conteúdo.

## Andamento

| Conteúdo | Questões | Achados | Corrigidos | Questões corrigidas | Leigo: acertou de primeira | Gabarito checado |
|---|---|---|---|---|---|---|
| F01.1 | 24 | 96 | 91 | 24 | 0 de 24 (1ª); 2ª: 20 de 24; 3ª: todas, com 1 leigo-limite (P535af24c, tabela do SI) | 0 suspeito |
| F01.2 | 7 | 42 | 41 | 7 | 0 de 7 (1ª); 2ª: 4 de 7; 3ª: 6 de 7 + P9ead74d0 leigo-limite (radiano) | 1 checado (Pdf9f53fa, confirmado) |
| F01.3 | 29 | 119 | 110 | 29 | 6 de 29 (1ª); 2ª: 15 de 29; 3ª: todas, com leigo-limite de matemática do fundamental (potência, raiz) | P3ec4878b (avaliar anulação); P1ddb7e9d (preliminar, confere) |
| F01.4 | 47 | 185 | 170 | 45 | 21 de 47 (1ª); 2ª: 13 de 19 refeitas; 3ª: letras certas, faltas restantes = dedução das fórmulas relativísticas (leigo-limite) | Pdaa444fc (2º professor confirmou D); P5c3428af (definitivo A após recurso) |
| F01.5 | 61 | 240 | 219 | 57 | 27 de 60 (1ª); 2ª: letras certas em todas; faltas restantes = contas intermediárias e leis gerais (leigo-limite) | Pf32f80b2 (discutível, avaliar anulação); P621070f0 e P4bd9fa8f (confirmados com ressalva) |
| F01.6 | 24 | 96 | 81 | 23 | 2 de 24 (1ª); 2ª: letras certas em todas, 16 de 22 só com a resolução; o resto é a ferramenta (α, β viram símbolo de letra) ou outro conteúdo | 0 suspeito |
| F02.1 | 84 | 278 | 269 | 75 | 50 de 84 (1ª); 2ª: letras certas em todas, 20 de 34 só com a resolução | P677fca9e e P2236c0ac confirmados |
| F02.2 | 48 | 155 | 152 | 44 | 15 de 48 (1ª); 2ª: letras certas em todas, 28 de 33 só com a resolução; P38572747 leigo-limite (teste de alternativas) | P38572747 e Pd7d43de1 (conferem com o preliminar); Pea759879 confirmado com ressalva |
| F02.3 | 43 | 245 | 238 | 42 | 2 de 43 (1ª); 2ª: letras certas em todas, 25 de 41 só com a resolução; o resto teve 3ª correção ou é lei geral (leigo-limite) | 0 suspeito |
| F02.4 | 23 | 246 | 240 | 23 | 3 de 23 (1ª); 2ª: letras certas em todas, 15 de 20 só com a resolução; o resto já está explicado no passo (leigo-limite) | Ped0dc1fd e Ped1f3d2d com ressalva (letra oficial mantida) |
| F02.5 | 46 | 525 | 496 | 46 | 4 de 46 (1ª); 2ª: letras certas em todas, 11 de 42 só com a resolução; o resto pede a demonstração de lei geral (Torricelli, seno e cosseno), leigo-limite | Pcfc0006a (avaliar anulação); P73d3c393 (preliminar confirmado) |
| F02.6 | 48 | 474 | 461 | 48 | 30 de 48 (1ª); 2ª: letras certas em todas, 5 de 18 só com a resolução; o resto pede a origem de lei geral (v = ω × r, v²/r, 2πr), leigo-limite, ou teve 3ª correção | P6b7b7c37 com ressalva (letra oficial mantida) |
| F02.7 | 28 | 278 | 275 | 28 | 7 de 28 (1ª); 2ª: letras certas em todas, 17 de 21 só com a resolução | 0 suspeito; P411dadef confirmado (imprecisões do enunciado no alerta) |
| F03.1 | 62 | 691 | 687 | 62 | 6 de 62 (1ª); 2ª: letras certas em todas, 44 de 56 só com a resolução; 10 das 12 restantes tiveram 3ª correção | 0 suspeito; Pfbe39950 confirmado com ressalva |
| F03.2 | 47 | 339 | 337 | 47 | 10 de 47 (1ª); 2ª: letras certas em todas, 32 de 37 só com a resolução; as 5 restantes tiveram 3ª correção | 0 suspeito |
| F03.3 | 54 | 458 | 456 | 54 | 8 de 54 (1ª); 2ª: letras certas em todas, 41 de 46 só com a resolução; 3 das 5 restantes tiveram 3ª correção | Pcf8a74a9 com ressalva; Pa17874c9 depende do gabarito definitivo da URCA 2027.1; P89992279 (preliminar, confere) |
| F03.4 | 15 | 130 | 129 | 15 | 0 de 15 (1ª); 2ª: letras certas em todas, 12 de 15 só com a resolução; 2 das 3 restantes tiveram 3ª correção | P00f118ba com ressalva (oficial C mantida) |
| F03.5 | 33 | 270 | 266 | 33 | 1 de 33 (1ª); 2ª: letras certas em todas, 29 de 32 só com a resolução; 2 das 3 restantes tiveram 3ª correção | 0 suspeito |
| F03.6 | 50 | 430 | 427 | 50 | 2 de 50 (1ª); 2ª: letras certas em todas, 43 de 48 só com a resolução; 3 das 5 restantes tiveram correção depois | Pf3199817 com ressalva; Pb540af3d e P5e3c2b4d (preliminares, conferem) |
| F04.1 | 46 | 351 | 345 | 46 | 1 de 46 (1ª); 2ª: letras certas em todas, 32 de 45 só com a resolução; 7 das 13 restantes tiveram 3ª correção, o resto é hipótese que o enunciado não dá (direção da força, valor de g), dita no passo | Pb7a742d3 com ressalva; Pdfed097c (preliminar, confere) |
| F04.2 | 26 | 179 | 175 | 26 | 10 de 26 (1ª); 2ª: letras certas em todas, 12 de 16 só com a resolução; o resto é dado que o enunciado não traz (g, bola parada, molas relaxadas), dito no passo | 0 suspeito |
| F04.3 | 76 | 507 | 500 | 76 | 37 de 76 (1ª); 2ª: letras certas em todas, 30 de 39 só com a resolução; 3 das 9 restantes tiveram 3ª correção, o resto é valor de tabela ou leitura da banca | P999381f0 com ressalva; P0e5038b6, Pc5f97dfa e P535281aa (preliminares, conferem) |
| F04.4 | 39 | 256 | 256 | 39 | 19 de 39 (1ª); 2ª: letras certas em todas, 17 de 20 só com a resolução; as 3 restantes tiveram 3ª correção | todas conferem |
| F04.5 | 12 | 89 | 89 | 12 | 9 de 12 (1ª); 2ª: letras certas em todas, 2 de 3 só com a resolução; a restante teve 3ª correção | Pf6d08e44 (ITA 2022, B) depende de valores usuais que a prova não dá (c, distância Terra-Sol, sol em metade do dia); confere |
| F05.1 | 30 | 207 | 205 | 30 | 12 de 30 (1ª); 2ª: letras certas em todas, 15 de 18 só com a resolução; 2 tiveram 3ª correção, e em Pd28be92f o dado que falta está na questão anterior da prova | Pea6efa87 (preliminar, confere); Pd28be92f com print sem a massa do gato; P710ce698 (Acafe 2025) lê o ECG como corrente |
| F05.2 | 25 | 197 | 197 | 25 | 15 de 25 (1ª); 2ª: letras certas em todas, 6 de 10 só com a resolução; as 4 restantes tiveram 3ª correção | todas conferem; P43ae5aef, Pc0cd74da e Pf8042133 dependem da leitura do enunciado, dita nos passos |
| F05.3 | 27 | 206 | 204 | 27 | 14 de 27 (1ª); 2ª: letras certas em todas, 7 de 13 só com a resolução; 4 das 6 restantes tiveram 3ª correção; P55ae323d e P8963dd0f dependem de dado que a prova não dá, dito no passo | todas conferem; P55ae323d (ITA 2025) supõe o segundo carrinho parado; P8963dd0f supõe a bola de basquete muito mais pesada |
| F05.4 | 6 | 46 | 46 | 6 | 1 de 6 (1ª); 2ª: 5 de 5 só com a resolução | todas conferem |
| F06.1 | 14 | 114 | 113 | 14 | 5 de 14 (1ª); 2ª: letras certas em todas, 1 de 9 só com a resolução; 7 das 8 restantes tiveram 3ª correção (por que a área igual pede arco maior) | todas conferem |
| F06.2 | 32 | 280 | 271 | 32 | 14 de 32 (1ª); 2ª: letras certas em todas, 9 de 18 só com a resolução; o resto é constante conhecida, lei geral ou defeito do enunciado, dito no passo | Peeafb65b com defeito no enunciado (oficial B mantida, com aviso) |
| F06.3 | 22 | 187 | 185 | 22 | 8 de 22 (1ª); 2ª: letras certas em todas, 10 de 14 só com a resolução; 2 das 4 restantes tiveram 3ª correção, as outras usam valor conhecido que a prova não dá, dito no passo | todas conferem; P5ed062ee (ITA 2024) com ressalva; P886c06eb difere 1% da banca |
| F06.4 | 19 | 161 | 160 | 19 | 8 de 19 (1ª); 2ª: letras certas em todas, 8 de 11 só com a resolução; 2 das 3 restantes tiveram 3ª correção; em Pae731d37 é leitura da banca | P614466eb (Unicentro 2024, D) e Pae731d37 com ressalva, ditas nos passos |
| F07.1 | 26 | 218 | 215 | 26 | 9 de 26 (1ª, uma letra errada, Pde125d63); 2ª: letras certas em todas, 11 de 17 só com a resolução; 5 das 6 restantes tiveram 3ª correção | todas conferem; P6035f079 (URCA 2023.2, E) com ressalva |
| F07.3 | 4 | 24 | 24 | 4 | 0 de 4 (1ª); 2ª: 4 de 4 só com a resolução | todas conferem |
| F07.2 | 46 | 332 | 329 | 46 | 1 de 46 (1ª); 2ª: letras certas em todas, 35 de 45 só com a resolução; 8 das 10 restantes tiveram 3ª correção, as outras usam constantes que a prova não dá, dito no passo | todas conferem; P2ea9b0c5 (ITA 2026) exige o tubo de conexão cheio, visto na figura |
| F07.4 | 69 | 554 | 551 | 69 | 21 de 69 (1ª); 2ª: letras certas em todas, 42 de 48 só com a resolução; 4 das 6 restantes tiveram 3ª correção | todas conferem; Pb899e1ed (UDESC 2025) depende de g = 10 m/s², dito no passo |
| F07.5 | 9 | 84 | 84 | 9 | 5 de 9 (1ª); 2ª: letras certas em todas, 2 de 4 só com a resolução; as 2 restantes tiveram 3ª correção | todas conferem; Pd64fa892 (UEL 2020, E) com ressalva |
| F08.1 | 33 | 241 | 240 | 33 | 25 de 33 (1ª); 2ª: 8 de 8 só com a resolução | todas conferem; P8de70adc com texto cortado no site (urgente) |
| F08.2 | 43 | 378 | 376 | 43 | 9 de 43 (1ª); 2ª: letras certas em todas, 28 de 34 só com a resolução; 4 das 6 restantes tiveram 3ª correção; P776be270 (polegada) e P6272d008 (parte de 0 °C) dependem de dado que a prova não dá, dito no passo | todas conferem; P6272d008, Pebba8947 e Pa3b82fbd com imprecisão da prova, dita no passo |
| F08.3 | 102 | 848 | 840 | 102 | 31 de 102 (1ª); 2ª: letras certas em todas, 57 de 71 só com a resolução; 7 das 14 restantes tiveram 3ª correção, as outras usam valor conhecido ou leitura da banca, dito no passo | todas conferem; P210886d9 com ressalva; Pca5f62a3 (B) conferida; P6d5868c2 e P55d984ca (preliminares, conferem) |
| F08.4 | 47 | 392 | 389 | 47 | 7 de 47 (1ª); 2ª: 39 de 40 letras certas, 35 só com a resolução; 4 das 5 restantes tiveram 3ª correção; em P215e58ff o leigo marcou B, contra a oficial A (gabarito contestado) | P215e58ff (UFRR 2024 q32) CONTESTADO, o dono decide; as demais conferem; P42642b2d só tem preliminar (C), confere |
| F08.5 | 49 | 398 | 391 | 49 | 35 de 49 (1ª); 2ª: 13 de 14 letras certas, 6 só com a resolução; 6 das 8 restantes tiveram 3ª correção; em P78bf7103 o leigo marcou A, contra a oficial D (gabarito contestado) | P78bf7103 (Unicamp Indígena 2022 q19) CONTESTADO, o dono decide; P7af99cc3 e P1fe9a918 com ressalva; P707f333f e P9cfdd21a (preliminares, conferem) |
| F08.6 | 66 | 497 | 490 | 66 | 2 de 66 (1ª); 2ª: letras certas em todas, 58 de 64 só com a resolução; 3 das 6 restantes tiveram 3ª correção; Pa2da1a43 (premissa impossível) e Pc845e935 (constante que a prova não dá) ficam no limite, dito no passo; P03da1d67 usa lei geral explicada no passo | Pa2da1a43 (UNIRG 2022/2 q26) CONTESTADO, o dono decide; as demais conferem; P6b504a3e e P5d71170c (preliminares, conferem) |
| F08.7 | 56 | 448 | 446 | 56 | 4 de 56 (1ª); 2ª: letras certas em todas, 47 de 52 só com a resolução; 3 das 5 restantes tiveram 3ª correção; P6c5e303f (gás monoatômico que a prova não diz) e P44ac83a0 (1 atm, valor a saber) ficam no limite, dito no passo | todas conferem; P0e87de45, Pe1bf4a77 e P1be3a71f com ressalva; P04e4e918 (preliminar, confere) |
| F08.8 | 33 | 213 | 207 | 33 | 14 de 33 (1ª); 2ª: 18 de 19 letras certas, 11 só com a resolução; Paeaa0a83 (sentido da seta) errada na 2ª, refeita e certa na 3ª; 5 das 8 tiveram 3ª correção, as outras 3 usam lei geral ou trecho escondido pela ferramenta | todas mantidas; P4e91097e (ITA 2020 q15) com ressalva: dois professores marcaram C; P193cf99a com ressalva |
| F09.1 | 28 | 210 | 207 | 28 | 8 de 28 (1ª); 2ª: letras certas em todas, 17 de 20 só com a resolução; as 3 restantes tiveram 3ª correção | todas conferem; P2df8bfb5 com ressalva |
| F09.2 | 21 | 122 | 119 | 21 | 8 de 21 (1ª); 2ª: letras certas em todas, 10 de 13 só com a resolução; 2 das 3 restantes tiveram 3ª correção; P1fc9ddce depende de seguir o desenho da sala, dito no passo | todas conferem; P1fc9ddce confirmada por segundo professor; P4164d3e5 (preliminar, confere) |
| F09.3 | 38 | 255 | 224 | 38 | 8 de 38 (1ª); 2ª: letras certas em todas; as faltas que restam são convenção de sinal e leis enunciadas nos passos (leigo-limite); 1 teve 3ª correção | todas conferem |
| F09.4 | 67 | 522 | 484 | 67 | 23 de 67 (1ª); 2ª: letras certas em todas, 18 de 44 só com a resolução; o resto é tabela de ângulos notáveis ou lei enunciada no passo; 2 tiveram 3ª correção | todas conferem |
| F09.5 | 53 | 289 | 283 | 53 | 16 de 53 (1ª); 2ª: letras certas em todas, 37 de 37 só com a resolução | todas conferem; Pd79eec0b e preliminares com nota abaixo |
| F09.6 | 27 | 163 | 162 | 27 | 21 de 27 (1ª); 2ª: letras certas em todas, 6 de 6 só com a resolução | todas conferem |
| F09.7 | 12 | 69 | 69 | 12 | 8 de 12 (1ª); 2ª: letras certas em todas, 4 de 4 só com a resolução | todas conferem |
| F10.2 | 40 | 286 | 285 | 40 | 1 de 40 (1ª); 2ª: letras certas em todas, 37 de 39 só com a resolução; 1 teve 3ª correção | todas conferem |
| F10.1 | 94 | 646 | 628 | 94 | 30 de 94 (1ª); 2ª: letras certas em todas, 44 de 64 só com a resolução; as faltas que restam são potência de 10 com expoente negativo ou valor usual, dito no passo; 3 tiveram 3ª correção | todas conferem; Pc33b0c88 e P08dd210d com ressalva |
| F10.3 | 45 | 272 | 268 | 45 | 6 de 45 (1ª); 2ª: letras certas em todas, 33 de 39 só com a resolução; 2 tiveram 3ª correção, o resto é valor usual ou matemática do ITA/IME | todas conferem; Pc0e0d5a1 (ITA 2022, E) com ressalva |
| F10.4 | 5 | 37 | 35 | 5 | 0 de 5 (1ª); 2ª: letras certas em todas, 3 de 5 só com a resolução | todas conferem |
| F10.5 | 19 | 135 | 135 | 19 | 4 de 19 (1ª); 2ª: letras certas em todas, 13 de 15 só com a resolução; 2 tiveram 3ª correção | P3f17afef (Acafe 2026, B) com ressalva; as demais conferem |
| F10.6 | 37 | 279 | 279 | 37 | 0 de 37 (1ª); 2ª: letras certas em todas, 36 de 37 só com a resolução; 1 teve 3ª correção | todas conferem |
| F11.1 | 22 | 171 | 170 | 22 | 13 de 22 (1ª); 2ª: letras certas em todas, 7 de 9 só com a resolução; 1 teve 3ª correção | todas conferem |
| F11.3 | 45 | 297 | 292 | 45 | 23 de 45 (1ª); 2ª: letras certas em todas, 19 de 22 só com a resolução; o que resta é nome escondido pela ferramenta, constante conhecida ou nível ITA | todas conferem |
| F11.2 | 73 | 528 | 525 | 73 | 14 de 73 (1ª); 2ª: letras certas em todas, 35 de 59 só com a resolução; 23 tiveram 3ª correção | P10f927ec (UFAM 2023, E) anulada pelo Aprendice (dono, 30/12/2026); as demais conferem |
| F10.7 | 21 | 145 | 145 | 21 | 12 de 21 (1ª); 2ª: letras certas em todas, 8 de 9 só com a resolução; 1 teve 3ª correção | todas conferem |
| F10.8 | 36 | 258 | 258 | 36 | 4 de 36 (1ª); 2ª: letras certas em todas, 32 de 32 só com a resolução | todas conferem; Pbd5ed9e7 (UFJF 2020, E) confirmado por 2 professores |
| F11.4 | 61 | 397 | 396 | 61 | 24 de 61 (1ª); 2ª: letras certas em todas, 30 de 37 só com a resolução; 7 tiveram 3ª correção | P98399e41 (UDESC 2024.2, C) anulada pelo Aprendice (dono, 30/12/2026); as demais conferem |
| F11.6 | 90 | 570 | 564 | 90 | 26 de 90 (1ª); 2ª: letras certas em todas, 61 de 64 só com a resolução; 3 tiveram 3ª correção | todas conferem; P4de453e6 e Pc292916a com ressalva |
| F11.7 | 36 | 232 | 230 | 36 | 12 de 36 (1ª); 2ª: letras certas em todas, 21 de 24 só com a resolução; 2 tiveram 3ª correção | todas conferem; P475c2bc7 (UPE 2022) com print cortado, urgente |
| F11.8 | 12 | 69 | 68 | 12 | 9 de 12 (1ª); 2ª: letras certas em todas, 2 de 3 só com a resolução | todas conferem |
| F11.5 | 86 | 504 | 502 | 86 | 4 de 86 (1ª); 2ª: letras certas em todas, 78 de 82 só com a resolução; exceção: P8b03c753, letra errada também na 2ª, passo reescrito (3ª tentativa pedida); 4 tiveram 3ª correção | todas conferem |
| F11.9 | 35 | 242 | 241 | 35 | 8 de 35 (1ª); 2ª: letras certas em todas, 26 de 27 só com a resolução | todas conferem; P78bfe63d (UFRR 2022, D) com ressalva |
| F12.1 | 22 | 127 | 127 | 22 | 16 de 22 (1ª); 2ª: letras certas em todas, 6 de 6 só com a resolução; 1 pegadinha corrigida | todas conferem; P32811ab0 e P35c39459 com ressalva |
| F12.4 | 46 | 304 | 301 | 46 | 21 de 46 (1ª); 2ª: letras certas em todas, 22 de 25 só com a resolução; o que resta está explicado no passo | Pd9c1dfbd (UFSM, C) anulada pelo Aprendice (dono, 30/12/2026); Pd1159c8b com ressalva; as demais conferem |
| F12.2 | 64 | 455 | 450 | 64 | 0 de 64 (1ª); 2ª: letras certas em todas, 55 de 64 só com a resolução; P42817189 só acertou na 3ª tentativa; 6 tiveram 3ª correção | P37b733c8 (UEA 2021, E) anulada pelo Aprendice (dono, 30/12/2026); P2c788e44 com dados só no cabeçalho; as demais conferem |
| F12.3 | 27 | 192 | 190 | 27 | 5 de 27 (1ª); 2ª: letras certas em todas, 20 de 22 só com a resolução; 2 tiveram 3ª correção | P18fe5b0f (UECE 2022, D) anulada pelo Aprendice (dono, 30/12/2026); Pbeca3447 com ressalva; as demais conferem |
| F12.5 | 3 | 24 | 23 | 3 | 0 de 3 (1ª); 2ª: letras certas em todas, 2 de 3 só com a resolução; 1 teve 3ª correção | todas conferem |

## Para a coordenação

- **ORDEM DO DONO, 22/12/2026, todas as matérias:** "Pause TODAS AS SUPER REVISÕES, DE TODAS AS MATÉRIAS, FALA ISSO PRO SEU SUPERIOR".
  A coordenadora original está arquivada; a ordem foi passada direto às sessões de Geografia (SR-6) e Inglês (SR-8). Não abrir nem
  retomar super revisão de nenhuma matéria até o dono mandar.

- **Gabarito com ressalva, avaliar** Peeafb65b (PUC Minas 2021/2 Medicina q40, F06.2; oficial B, 200 N): o enunciado põe o corpo a
  "2R a partir da superfície" (3R do centro, cerca de 89 N, sem alternativa); os 200 N só saem com 2R contado do centro. O texto ainda diz
  que g cai "inversamente à distância" e o gráfico cai com o quadrado. Dois professores apontaram o defeito; não achamos errata (pucminas.br
  bloqueado aqui). A letra B fica, com o aviso num passo que o aluno vê.
- **Gabarito com ressalva** P614466eb (Unicentro 2024 Física 2, F06.4; oficial D, do edital definitivo): a III (Lua em órbita circular com a Terra
  no centro) só vale como hipótese do método de Aristarco; o 1º professor marcou A, o 2º marcou D. A letra fica e o passo da III diz isso.
  Ao rever, conferir a linha "Física 2" no PDF do edital (site bloqueado aqui).
- **Gabarito com ressalva** P5ed062ee (ITA 2024 q4, F06.3; B): o enunciado não dá velocidade de escape nem raio; dois professores chegam a 0,98.
- **Gabarito com ressalva** P6035f079 (URCA 2023.2 q5, F07.1; E): exige volume constante (casca rígida), que a prova não diz; dois professores: E.
- **URGENTE, PRINT CORTADO: A QUESTÃO FICA SEM SOLUÇÃO** P475c2bc7 (UPE SSA3 2022 q69, F11.7): o print perdeu os valores do eixo horizontal
  (5 Ω para 40 W e 20 Ω para 16 W, caderno oficial p. 15). Refazer o recorte pelo caderno oficial:
  https://processodeingresso.upe.pe.gov.br/processo2022/arquivos/ssa3/CADERNO-DE-PROVAS-SSA3-2DIA-29-10.pdf (site bloqueado nesta
  sessão). Até lá a resolução informa os dois valores; depois do recorte, tirar do passo a frase que fala do corte.
- **Transcrição** (F11.6; prints certos): sobras da página no fim de uma alternativa em P95868c83 (UERJ 2023, D "...chuveiro elétrico 37"),
  P2e49765a (UERJ 2025-2, "200 39") e P8aa8e5e0 (PUC-Campinas 2027, "História − Geografia"); alternativas de P2b5c93a0 (UERJ 2025-2) são
  restos dos rótulos dos gráficos.
- **URGENTE, TEXTO QUE O ALUNO VÊ, CORTADO** P8de70adc (Fatec 2025/1 q26, F08.1): a `transcricao` perdeu o fim das linhas e o dado
  "95°F"; sem ele a questão não se resolve. O `texto` e o print estão certos. Correto: "Nos Estados Unidos, uma criança está doente e sua mãe
  mede a temperatura. A temperatura registrada é de 95°F. Sabendo que a temperatura corporal normal em Celsius é aproximadamente 37°C, a
  temperatura da criança em graus Celsius é". Não estava em `transcricoes.md`. Varredura de `texto` contra `transcricao` nas 7.331 com
  transcrição: em Física é a única com falta grande; em outras matérias vale olhar P4e69fe38, P72c63bdf, P8d051273, Pa2e9bbe6, P31dcd8ee (por),
  Pdaa641db (bio) e P0df47dd7 (his), que podem só ter o texto-base em outro lugar.
- **Gabarito com ressalva** Pd64fa892 (UEL 2020 q58, F07.5; oficial E): dois professores chegam à E por eliminação; a prova pede os princípios
  do tubo de Pitot e nenhuma alternativa cita Bernoulli, o principal.
- **Gabarito conferido** Pca5f62a3 (UEA 2027 Exatas q16, F08.3; oficial B): dois professores marcaram E às cegas e, revendo, B é a mais correta: calor
  específico e calor latente são do material; a capacidade térmica (m × c) é do corpo. A letra vem do PDF de gabarito da Vunesp.
- **Gabarito com ressalva** P210886d9 (PUC Minas 2022/2 q27, F08.3; D): "a ebulição é um processo de resfriamento" só vale para o líquido que fica; dois professores: D.
- **GABARITO CONTESTADO: ANULADA PELO APRENDICE (dono, 30/12/2026)** P215e58ff (UFRR 2024 q32, F08.4; gravado A, do edital definitivo 90/23): dois professores, sozinhos, chegam à B.
  A frase de Carla (variação de temperatura inversa ao calor específico) é falsa nesse experimento: água e recipiente partem juntos de 80 °C,
  variam o mesmo tanto e têm calores específicos diferentes. Só valeria com calor e massa iguais. Uma resolução publicada também indica B e
  registra que o preliminar da banca é A (visto só no resumo da busca: ricardobastos.com.br). Conferir a letra da 32 no PDF do definitivo
  (site bloqueado aqui). A letra não foi mudada; a explicação diz em que leitura a banca aceitou a frase.
  Mesmo com o aviso, o aluno leigo marcou B na 2ª tentativa: sem justificativa física para a A, o texto não leva à letra oficial. Pela regra de 13 e 19/11/2026,
  é candidata a "Questão indisponível" ou "anulada pelo Aprendice" (listas em `app/conteudo-fonte/`); não entrei nas listas: cada caso é decisão do dono.
- **GABARITO CONTESTADO: ANULADA PELO APRENDICE (dono, 30/12/2026)** P78bf7103 (Unicamp Indígena 2022 q19, F08.5; oficial D, acima da vela por condução): dois professores, sozinhos,
  chegam à A (acima, por convecção), com certeza alta: ar quente que sobe é convecção, e o ar conduz mal. A D acerta a posição e erra o processo; só
  valeria para um objeto encostado na chama, que o enunciado não cita. Não achamos errata (site da Comvest bloqueado aqui). Mesma candidata a
  "Questão indisponível" ou "anulada pelo Aprendice". A letra não foi mudada; o texto avisa o aluno. O aluno leigo, com esse texto, marcou A na 2ª tentativa.
- **Gabarito com ressalva** P7af99cc3 (Acafe 2025 Inverno q35, F08.5; oficial C): a V (soro frio, convecção) é discutível e se choca com a IV; o 1º
  professor marcou C, com certeza média, e o 2º, D, com certeza baixa a média. A C vale lendo a V só como a troca no contato.
- **Gabarito com ressalva** P1fe9a918 (URCA 2025.1 q5, F08.5; B): dois professores: B; a prova diz "final da manhã" onde caberia o começo dela.
- **ENUNCIADO COM PREMISSA IMPOSSÍVEL: ANULADA PELO APRENDICE (dono, 30/12/2026)** Pa2da1a43 (UNIRG 2022/2 q26, F08.6; oficial A, 5%): dois professores chegam à A só tratando o vapor como
  gás de quantidade fixa (393/373). Com água fervendo, a pressão de vapor a 120 °C é cerca de 1,96 atm (96% a mais), sem alternativa; e "CNTP" é 0 °C,
  em que a água não ferve. Candidata a "anulada pelo Aprendice" ou "Questão indisponível". Antes, conferir o gabarito definitivo da UnirG por tipo de
  prova: o resumo da busca sugere uma anulação no item 26 do tipo 3, sem confirmar que é esta (indício fraco; site bloqueado aqui):
  https://www.unirg.edu.br/arquivos/documentos/Vestibular/2022-2G/UNIRG%20-%20GURUPI%2020222%20%20GabaritosDefinitivos-FORMATADO%2024%2005%202022%20.pdf
- **CONFERIR, OUTRA MATÉRIA** P2258b08b (UFRR 2024 q2, Português; gravada E): uma notícia do Estratégia diria que a questão 2 foi anulada por
  decisão judicial depois do definitivo. Só vimos o resumo da busca, e outra busca não achou a menção: é indício, não confirmação.
  https://vestibulares.estrategia.com/portal/noticias/ufrr-2024-gabarito-definitivo-e-retificado-por-decisao-judicial/
- **Fonte de dado externo** Pe5f40f5a (F08.3): a pegadinha cita a altura da barragem de Itaipu, 196 m; fonte: revista da Itaipu Binacional,
  https://www.itaipu.gov.br/sites/default/files/af_df/1702_022_atualizacao_revista_IB_2017_digital_b.pdf (visto no resultado da busca).
- **Gabarito com ressalva** P999381f0 (UFSM 2025 q9, F04.3; oficial A): a IV só é verdadeira se "trabalho" for a energia total
  gasta; I, II e III são falsas, e A é a única alternativa possível. A leitura vai no passo.
- **Gabarito com ressalva** Pb7a742d3 (UERR 2024 q38, F04.1; oficial C, certa): a A ("a variação da energia cinética é constante")
  também se defende ao pé da letra, porque a variação é zero em todo o trecho. C mantida; a resolução explica a troca.
- **Erro de física corrigido (informação)** P806713a7 (Fuvest 2026, colher na xícara, F03.6): a imagem 1 é equilíbrio instável, não
  indiferente, e na 3 o apoio é a asa da xícara. Dois professores, sozinhos, chegaram a isso pelas fotos ampliadas; a
  letra E não muda. Sem resolução publicada para comparar (site do Objetivo bloqueado nesta sessão).
- **Gabarito com ressalva** Pf3199817 (Unicentro 2027 q45, F03.6; oficial C): com 45°, a D, lida como soma de números, também
  dá o peso. C mantida; o alerta registra.
- **Preliminares conferidos** P04e4e918 (URCA 2027.1, F08.7, D), P6b504a3e e P5d71170c (IME, F08.6, D e D), P707f333f (F08.5, A), P9cfdd21a (F08.5, E), P6d5868c2 (F08.3, C), P55d984ca (F08.3, A), Pea6efa87 (UFRR 2025, F05.1, D), P535281aa (UNIRG 2027, F04.3, A), P0e5038b6 (UFT 2023.2, F04.3, A; se o definitivo trouxer B, vale o oficial), Pc5f97dfa (IME 2025, F04.3, A), Pdfed097c (UFRR 2026 q29, F04.1, D), Pb540af3d (IME 2024, A) e P5e3c2b4d (IME 2025, B): o professor, sozinho, chegou às mesmas letras.
- **PROVA INTEIRA A CONFERIR: URCA 2027.1 (`urca-2027-1`)**: a banca publicou o gabarito definitivo em 13/11/2026 (há questões
  "NULA" no 1º dia), e o `prova.json` ainda usa o preliminar. Os PDFs não abrem nesta sessão (rede bloqueada):
  https://cdn.blog.estrategiavestibulares.com.br/vestibulares/wp-content/uploads/2026/11/Gabarito-Oficial-1o-dia.pdf e
  https://www.urca.br/cev/processo-seletivo-2027-1/. Trocar as letras que mudaram e tirar as anuladas. Em Física, conferir
  primeiro Pa17874c9 (q3, F03.3): dois professores marcaram C, a letra preliminar, com ressalva (D sairia no limite do
  escorregamento).
- **Gabarito com ressalva** Pcf8a74a9 (Unitins 2024 q1, F03.3; oficial B, mantido no definitivo): os dados se contradizem (45°
  com catetos de 3 m e 4 m); B só sai com 45° e rampa de 5 m. Pela altura, v ≈ 7,7 m/s, fora das alternativas. Dois
  professores marcaram B só por isso.
- **Gabarito com ressalva** P00f118ba (UEL 2023 q20, F03.4; oficial C, 20 000 N, mantido no definitivo): C é a tração no elástico
  (lei de Hooke, leitura da justificativa da banca); a força total sobre o avião é a D. Dois professores, sozinhos,
  marcaram D. A resolução mantém C e explica a diferença.
- **Gabarito com ressalva** P6b7b7c37 (UEL 2020 q50, F02.6; oficial C): vale se, na II, "aceleração linear" for a
  tangencial (nula no MCU) e se a IV supuser velocidade linear fixa (a = v²/r). Um professor marcou C com certeza média;
  o outro, sozinho, marcou E. A resolução mantém C e diz as duas leituras. Site da UEL bloqueado nesta sessão.
- **Gabarito discutível — avaliar anulação** Pcfc0006a (PUC-Rio 2025, F02.5, canhão e bolinha; oficial E, 26 m/s): a menor
  velocidade que leva a bolinha à borda (5 m acima, a 24 m) é √(g × (H + √(H² + d²))) ≈ 17,2 m/s, que não está nas
  alternativas; com 19 m/s (C) ela já chega. 26 só vale se a borda for o ponto mais alto da trajetória, condição que o
  enunciado não traz. Dois professores, sozinhos, chegaram a isso. Site da PUC-Rio bloqueado nesta sessão.
- **Preliminar confirmado** P73d3c393 (UECE 2025.2, F02.5): dois professores, sozinhos, marcaram C, a letra preliminar.
- **Gabarito com ressalva** Ped0dc1fd (UDESC 2024.1, F02.4, queda diante da janela; oficial D, 6º andar, mantido no
  definitivo): a conta (21 m, 7 vãos de 3 m) é certa, mas D só sai com a janela do térreo a 3 m do solo, o que o
  enunciado não diz; com ela no nível do chão seria o 7º andar (A). Dois professores, sozinhos, marcaram A. A resolução
  mantém D e diz a hipótese no passo.
- **Gabarito com ressalva** Ped1f3d2d (ACAFE verão 2026, F02.4; oficial A, 8,3 m/s): A vale para distância
  percorrida/tempo (25/3); pela definição usual, Δs/Δt, seria 15/3 = 5,0 m/s (B). Dois professores, sozinhos, marcaram
  B. A resolução mantém A e diz qual definição a banca usa. Prova comentada da Acafe bloqueada nesta sessão.
- **Gabarito discutível — avaliar anulação** Pf32f80b2 (UPE 2021 SSA3 q72, F01.5, aniquilação elétron-pósitron; oficial E,
  1,2 × 10⁻² Å): E só sai pondo toda a energia do par (2·m·c²) num único fóton, λ = h/(2·m·c) ≈ 0,0121 Å, o que fere a
  conservação da quantidade de movimento (um par lento gera dois fótons). O correto, λ = h/(m·c) ≈ 0,0243 Å, não está
  nas alternativas (a D, 2,4 × 10⁻¹ Å, é dez vezes isso). Dois professores, cada um sozinho, chegaram a isso (os dois
  marcam E só pela leitura da banca). Gabarito oficial não reaberto (site da UPE bloqueado nesta sessão). A resolução
  mantém E e explica a leitura da banca.

- **Gabarito definitivo após recurso (informação)** P5c3428af (URCA 2026.1, F01.4, E = mc²): a CEV julgou procedente o
  recurso da questão 15 e mudou o gabarito para A (só a I correta). Dois professores, cada um sozinho, marcaram C (I e
  IV), lendo a IV ("c² indica o quanto de energia está associada a uma quantidade de massa") como correta. A leitura da
  banca (quem diz a energia é m·c², não c² sozinho) se sustenta; vale o definitivo. A resolução explica a leitura.
  (urca.br bloqueado nesta sessão: o documento de recursos não foi reaberto aqui.)
- **Print a recortar** Pcd6a9794 (UFU 2023 q19, F08.8): base cortada, a alternativa D (a correta) aparece pela metade.
- **Transcrição** P55dfb6e8 (UECE 2024.2, F08.8): "T**1**" e "T**2**" gravados com negrito no lugar do índice (T₁, T₂);
  quebra de linha sobrando em "com / temperaturas".
- **Gabarito com ressalva** P193cf99a (PUC Minas 2026, F08.8; oficial B): os 30% do enunciado passam do limite de Carnot
  entre 110 °C e 20 °C (23,5%); a letra não muda.
- **Transcrição** P9312c3cf (Fatec 2020, F09.1): a alternativa E traz grudados o texto de apoio e o "37"; Pb806c4e7 (UECE
  2024, F09.1): a alternativa D traz grudada a nota "H é a distância...".
- **Gabarito confirmado com ressalva** Pc0e0d5a1 (ITA 2022 q11, F10.3; oficial E): dois professores às cegas marcaram C (6,0 mm, onde as
  franjas azul e amarela coincidem). A E é a certa pela Física: somar luz de 480 nm e de 600 nm não dá verde, e a interferência não
  cria comprimento de onda. A C é o engano esperado, explicado em erradas.C. Sem pedido de anulação.
- **Gabarito confirmado com ressalva** (F10.1): Pc33b0c88 (Acafe 2024, B; micro-ondas como exemplo de ressonância não é rigoroso) e
  P08dd210d (UNIRG 2024/2, C; "inferiores a 10⁻¹¹ m" deixaria a D caber ao pé da letra). O segundo professor marcou as mesmas letras.
- **Gabarito com ressalva** P3f17afef (Acafe 2026 inverno q35, F10.5; oficial B): dois professores às cegas marcaram C, porque
  "aproximadamente uniforme" (afirmativa V) é subjetivo. A curva do cerúmen varia cerca de 17 dB, o que sustenta a V falsa e a letra B.
- **Gabarito discutível: anulada pelo Aprendice (dono, 30/12/2026)** Pd9c1dfbd (ufsm-2024 q99; oficial C), alto-falante, F12.4: dois professores às cegas marcaram E, aceitando a III ("o cone
  amplifica o som"), que é a linguagem comum. No rigor o cone irradia o som, não o amplifica, e a C oficial se sustenta. Letra mantida.
- **Gabarito com ressalva** Pd1159c8b (ufjf-pism3-2025 q22; oficial D), fogão de indução, F12.4: o 1º professor marcou B, o 2º marcou D; o enunciado não diz o que fica
  constante. Letra mantida; a ressalva está no alerta.
- **Falta dado no print** P2c788e44 (ufam-psc3-2024 q48; oficial C), F12.2/F12.3: as constantes (carga e massa do elétron, π = 3) estão no cabeçalho da prova. Sem elas a conta dá
  86 mT e o aluno não decide entre as letras; o 2º professor marcou D. A resolução informa os valores; o ideal é mostrar o cabeçalho com a questão.
- **Gabarito discutível: anulada pelo Aprendice (dono, 30/12/2026)** P18fe5b0f (uece-ead-2022 q32; oficial D): o 2º professor marcou C, porque ser ferromagnético não basta (o objeto teria de estar
  imantado) e o enunciado não diz isso. A letra oficial supõe o objeto imantado. Letra mantida, com a ressalva no passo.
- **Gabarito com ressalva** Pbeca3447 (unicentro-2026 q48; oficial A): a lei de Biot-Savart também leva ao campo do fio longo (E defensável); o 2º professor marcou A.
- **Gabarito com ressalva** P1f070e95 (aceleração "linear" no giro uniforme; oficial B): a A também valeria se "linear" fosse a tangencial. Dito no passo.
- **Avisos que o aluno não via (30/12):** o campo `alerta` não aparece na correção. Conferidos os 328 alertas que falam do enunciado, da banca ou
  da figura: em 30 o aviso essencial não estava em campo visível e foi para o passo; nos outros já estava ou não fazia falta.
- **Gabarito discutível: anulada pelo Aprendice (dono, 30/12/2026)** P10f927ec (UFAM 2023, F11.2; oficial E): dois professores às cegas marcaram B. A III diz que a
  carga positiva no ponto médio está em equilíbrio estável: só vale para desvios ao longo da reta que une as cargas, e o enunciado não
  diz isso. A E se sustenta nessa leitura; mantida, com a ressalva dita no passo e em erradas.B.
- **Gabarito suspeito: anulada pelo Aprendice (dono, 30/12/2026)** P37b733c8 (UEA SIS III 2021 q51, F12.2; oficial E): na figura a espira está
  deitada, paralela ao campo, posição em que o torque é máximo, o contrário do "nenhum efeito mecânico" do enunciado. Dois professores
  às cegas só chegam à E por eliminação, com certeza baixa; nenhuma letra é rigorosamente certa. Letra mantida.
- **Gabarito suspeito: anulada pelo Aprendice (dono, 30/12/2026)** P98399e41 (UDESC 2024.2, chuveiro, F11.4; oficial C, razão 2): dois professores às
  cegas chegam a A (razão 4), com certeza alta. A C só sai supondo a mesma potência nas duas posições, o que o enunciado contradiz
  (a resistência muda "a fim de regular a temperatura da água"). Letra mantida; a resolução explica a hipótese da banca.
- **Transcrição** P935f2531 (UFPR 2020 q33, F10.1; print certo): "T = 20 s" no texto de busca; o print diz 20 µs.
- **Gabarito com ressalva** (F11.6): P4de453e6 (Unemat 2022/2; oficial A) só fecha lendo "reduzida de um terço" como "a um terço"; ao pé da letra
  nenhuma alternativa serve (1,5P); o 2º professor também marcou A. Pc292916a (Unesp 2021; oficial B): o dígito vermelho do medidor
  poderia ser décimo (daria E), mas o visor não tem vírgula; o 2º professor marcou B. As duas leituras estão ditas nos passos.
- **Gabarito com ressalva** (redação ruim da banca; dois professores às cegas marcaram a mesma letra): P78bfe63d (ufrr-2022 q36; oficial D), "carga total" com
  unidade impressa errada nas alternativas; P32811ab0 (mackenzie-2026-3 q22; oficial C), norte magnético × norte geográfico;
  P35c39459 (uel-2020 q54; oficial D), a 1ª afirmativa pode ser lida como falando da Terra.
- **Transcrição** (F09.5; prints certos): alternativas vazias em Pb89e7458 (UEL 2020, com "22 / 27" na E) e Pc7435958 (ITA 2022, com
  resto da questão vizinha no fim); número de página grudado em P3d68b43c (UERJ 2022, D "12 36", e "66 5 cm" por 66/5 cm);
  sinais ilegíveis em P3d95b694 (UFPR 2025); frações quebradas em P2afa80e2 (UFAM 2026, B a D) e Pf55764d7 (Famerp 2024, A e E);
  letras da figura soltas em P272dcf3b (PUC-Campinas 2023).
- **Gabarito preliminar conferido** (F09.5): P7aee87b6 (UECE), P600246b2 e P4cea0727 (IME). Pd79eec0b: oficial D mantida; só fecha
  lendo "à direita" da afirmativa III como "direita". P20ee137e (UFRR 2025): anulações do definitivo não conferidas.
- **Transcrição** (F09.4; prints certos): P171eff8f (Fatec 2025) a 1ª lacuna sai "sofrem ()", sem o traço; falta o √ do índice em P8caf995d (√3), Pe8167324 (√2) e P3e48cf43 (√2);
  texto e alternativas embaralhados em P3e48cf43 e Pdd874c02; alternativas vazias em P8e7cdb06, P3e48cf43 e P861dfd20; sobra na
  alternativa E de Pc00d6225 ("Dado: índice..."), Pbcbb3398 ("#####") e Pecd60126 ("Questão 17"); n₁ e n₂ trocados por
  caracteres estranhos em Pbcbb3398.
- **Transcrição** (F09.3; prints certos): P3491c2fd (UFT 2023) frações das alternativas embaralhadas (A = R/2, B = R, C = 3R/2,
  D = 2R) e prova mostra "QUESTÃO 24", registro 56 (conferir numeração); P63e205aa (Unesp 2022) alternativas A a D vazias e E
  com letras soltas; P4ce2dde7 (Unesp 2026) faltam o v e os valores 8/11 m e 20/29 m; P5220faad (ENEM 2024) alternativas dentro
  do texto, campo vazio e "ENEM2024..." repetido no fim.
- **Transcrição** (F09.2): P3ee5e3b2 (FMABC) perdeu a fração x/y em "o valor da razão é"; Pdbc0a62d (UERR) tem os θ quebrados
  (e a figura da própria prova traz "30 ºC" no lugar de 30°); P5266e32b (PUCPR) tem V_L e V_M soltos. Os prints estão certos.
- **Gabarito com ressalva** P2df8bfb5 (UEA SIS 2027, F09.1; oficial D): a prova não diz de que lado se olha o fundo da câmara
  (por trás dá D, por dentro daria C). Dito no 1º passo.
- **Gabarito com ressalva** P4e91097e (ITA 2020 q15, F08.8; oficial E): dois professores às cegas marcaram C, tratando M1 como
  máquina real (T < 225 K, I correta). A E se sustenta porque os dados só garantem T ≤ 225 K e o enunciado não diz que a
  máquina é real nem ideal. Letra mantida; a resolução tem de mostrar as duas leituras. O dono pode decidir diferente.
- **Gabarito com ressalva** P0e87de45 (F08.7; oficial B): pela área p × V o trabalho isotérmico seria cerca de 1074 cal, não
  os 2500 cal do enunciado; a B é a única com 32 L e trabalho igual ao calor dado. Aviso no último passo.
- **Gabarito com ressalva** Pe1bf4a77 (Unifor 2025/1 q17, F08.7; oficial A): de 300 K a 900 K o gás ideal ganharia no mínimo
  2400 kJ, não 560 kJ; a A vale pelo balanço de trabalhos que a banca pede. Aviso no último passo.
- **Gabarito com ressalva** P1be3a71f (F08.7; oficial C): a frase da E também é verdadeira, mas vale para qualquer
  transformação; só a C descreve a forma adiabática do texto.
- **Gabarito confirmado com ressalva** Pdaa444fc (UEG 2024, F01.4): oficial D (2,03 anos, tempo do astronauta); as
  alternativas dizem "anos terrestres" e o tempo na Terra (4,67 anos) é a B. Segundo professor confirmou D com certeza
  alta; a resolução deixa claro que "anos terrestres" é só a unidade.

- **"÷" nas resoluções de Física (autorizado pela coordenação, 03/12):** aviso `divisao` no `checa.py` com teste
  (`test_checa.py`); **feita**: 466 campos em 244 questões (fora F01.1–F01.4, que foram pelos lotes),
  7 pacotes em `trabalho/div/`; professor novo conferiu TODOS os campos mudados: 0 refazer.
- **Agentes `haiku` tentando ferramentas proibidas:** três alunos leigos tentaram `send_message` ou `archive_session`
  mesmo com a regra na instrução; todas negadas pelo classificador, nada enviado nem arquivado. As instruções agora
  dizem "nenhuma ferramenta além de Read e Write".

- **Gabarito discutível — avaliar anulação** (coordenação leva ao dono, 03/12) P3ec4878b (UNIRG 2021, F01.3, robô; oficial D): o texto diz que o robô "girou 150° no sentido
  anti-horário"; ao pé da letra o ângulo entre os deslocamentos é 150° e o deslocamento dá cerca de 2,05 m, a IV fica
  falsa e nenhuma alternativa fecha. O dado √45 = 6,7 do próprio enunciado mostra que a banca usou 30° entre os
  vetores (cerca de 6,7 m), que dá a D. Dois professores, cada um sozinho, marcaram D e apontaram a mesma
  incoerência. Sem gabarito publicado à vista (unirg.edu.br bloqueado nesta sessão). A resolução ficou com o oficial e
  explica a leitura da banca.

## Texto da questão para a coordenação (DADO)
- **PRINT ENTREGA A RESPOSTA** P98c3728a (Acafe 2026 inverno q29, F03.2): a alternativa B, a certa, está em negrito e com
  os traços de fração em vermelho (o recorte veio da prova comentada). Recortar do caderno comum, sem comentário. Busca
  por vermelho nos prints das 12 provas da Acafe: só esta (negrito sem vermelho não foi procurado).
- PRINT, F03.2 (baixa, dá para resolver): P7e12eb0b (Unitins 2025/2 q4) com as alternativas noutra caixa e o topo do "A)"
  encostado na borda; P8285e5e2 (Cederj 2020.1 q21) corta o índice "L" da D; Pd37dd3e5 (Santa Casa 2022 q49) traz um
  pedaço do cabeçalho da questão seguinte; P2aace0af (UVA 2026.1 q39) inclui a caixa de rascunho; P15a8a17e (Unitins
  2023/1 q3) emendado com leve desalinhamento; P6fa4dff4 e P47fd047c com restos da margem à esquerda.
- PRINT, F03.3 (baixa, dá para resolver): P3f4d1d52 (ENEM 2025 q108) com restos da coluna vizinha à esquerda; P1f01dbea (UEG
  2024/2 q30) com pedaço de desenho no rodapé; Pe0573ef8 (UFU 2025 q19) corte rente à D; P6514169d (UFT 2023/2 q56) com
  a palavra "frenagem" cortada na figura.
- PRINT P86489a44 (ITA 2025 q17, F03.6): cortado embaixo, o "8" da alternativa D (3L/8) aparece pela metade; recortar de novo.
  Pb135b1d0 (Unitins 2023/2 q3) traz um resto do selo da questão seguinte (baixa).
- PRINT, F04.2 (baixa): Pe95eb0ed (UFPR 2026 q11) com uma linha cortada e duplicada no topo; P40f21c58 (PUC Minas 2022/2 q40)
  com o número da página no meio. Pf53c5ee1 (UFSM 2024 q18) diz "mesmas hipóteses" da q17 (g = 9,81 m/s²), que o print não
  mostra: falta o texto-base.
- PRINT P4a412374 (UFU 2023 q22, F04.3): corta ao meio a linha da alternativa D; recortar de novo.
- PRINT P60369b64 (UFT 2022/2 q55, F03.2): a figura D está cortada embaixo (falta o chão); dá para resolver.
- **PRINT QUE ENTREGA A RESPOSTA** P12587091 (UFPR 2022 q27, F08.7): na alternativa d, a certa, o "W" está fora do alinhamento das outras quatro.
  Visto no print. Recortar de um caderno sem marca ou realinhar a linha. Nas outras 16 de Mat, Fís e Quí da mesma prova não há esse desvio.
- **PRINT SEM DADO ESSENCIAL** Pd28be92f (UFSM 2024 q19, F05.1): falta a massa do gato (3,20 kg, dada na q18), e sem ela o
  aluno não resolve; a figura das prateleiras também está partida. Juntar o texto-base das q17 e q18 ao print.
- PRINT P764fce23 (UNEMAT, F06.1) e Pbf47f189 (FCM-MG, F08.3): a própria prova cita "Brasil Escola" como fonte do texto; o dono decide diante da regra dos sites didáticos.
- PRINT P802465a0 (F08.3): corte embaixo, a linha da alternativa E (45 °C) aparece pela metade; dá para ler, recortar de novo.
- PRINT Pf75d4bd5 (UDESC 2026 q53, F08.7): corte na base da linha da alternativa E; dá para ler, recortar com margem.
- PRINT com sobra que não atrapalha: Pbe492471 (Unitins 2022), P639d94cc (ENEM 2024), Pb8074628 (PUC Minas), P78558614 (PUC-SP 2026).
- DADO, F08.6 (texto que o aluno lê, só arrumação): P5ac100c7: "Com base nesse modelo…" e "Assinale a alternativa correta." coladas no parágrafo anterior.
- DADO, F08.7: P242afd45 (texto que o aluno lê): "Assinale a alternativa correta" colado na afirmativa V; Pfadcc166: quebra de linha a mais antes de
  "temperatura"; P44ac83a0 (Acafe 2023): texto de busca sem o grau ("70C" é 7 °C), print certo.
- DADO, F08.6: texto de busca/acessibilidade com falha, print certo: Pe3edc282 (alternativas vazias), Pfac558a1 (faltam densidade, g e a razão pedida),
  Pd61b29a7 (enunciado depois das alternativas), P164ac45d (expoentes perdidos), Pf6049394, P8ef6dbbc e P2ab1243e (frações quebradas).
- DADO, F08.5: P67004c26 (UFJF 2025): a prova não traz o comando e imprime σ = 5,7 sem o 10⁻⁸ (erro da banca, dito na resolução); Pb436a7cf: D extraída
  com trecho do portal Terra colado (print certo); P996770ff (Famerp 2022): na transcrição o 1º verso está centralizado e o 2º à esquerda.
- DADO, F08.4: P42642b2d (UFT 2023.2 q53): o texto extraído embaralha as fórmulas e traz "0,2 kg" de óleo; o print, que o aluno vê, diz 2,0 kg.
  Pc9102e30 (ITA 2026): texto e alternativas estragados; P5e423c4a, P58fc5401, P8d499ecf e P5990633d: "Dados"/"Note e adote" colado na E.
- DADO, F08.3: alternativas extraídas com sobra, print certo: P519d1b0d (D virou "25"), Pad835247 (E com os "Dados"), P5697d0ea (E termina em "p p"),
  P924deffb (E termina em "Questão 19"), Pd9b1a6af (D "340MJ", o certo é 3,40 MJ). PRINT com raspão leve: P519d1b0d e Pa143e1af.
- DADO, F07.4: texto extraído ruim, print certo: P75b4cf6a e P7db14eb1 ("Dado" colado na E), Pc4941ba7 (rótulos da figura na D),
  Pdb47aeaa, Pe59e67a2 e Pefc7ba21 (fórmulas embaralhadas), P036abe46 (setas de vetor perdidas: pelo texto a letra parece A; o certo é B).
- DADO, F07.2 e F07.3: texto extraído ruim, print certo: P5bd0176c (frações de B, D e E), P79e085fd (faltam fórmulas), Pbfd8c979 (D),
  P465a0f75 (E), P8e9a3e2d (E), P935c76f8 (caracteres estranhos), Pfe95ab06 e Pad8fe9e4 (alternativas vazias).
- DADO, F07.1: alternativas extraídas com sobra ou sem expoente, print certo: Pdd1af251 (D "0,88 41"), Pdaf523bc (D, "43" no fim),
  P606559b0 e P780f62ad (sem expoente), P4e43cb4c e Pa516b46a (símbolos quebrados).
- DADO, F06.2: alternativas extraídas embaralhadas ou com número errado, print certo: P16f8559e, P1eb72652, Pd09ea612, P602bdb09, Pa02b1056,
  Pe75e787b; "31" colado na D em Peeafb65b e P3db0ae9a.
- TELA, F05.1 a F08.5 (36 questões, claro 1440 e escuro 1280; todas abertas, com a animação rodada até o fim e o estado final de
  cada passo olhado; os quadros do meio não, e o corte no pé da folha medido por programa só no claro 1440). CÓDIGO, ALTA: a folha
  do caderno esconde o que passa dela e a roda do mouse não rola: em P30a69130 a última linha do passo 4 ficava cortada no fim, a 1440
  (texto encurtado para caber; o defeito do código continua para qualquer passo comprido). Média: em Pfa0cd764 o risco do "V cancela" cai na
  linha do passo 3; o motor risca termos que não se cancelam em P30a69130 (2M × 20²) e P0228b265 (1²). Baixa: "(", ")", "." ou ","
  separados da fração na quebra de linha (Pd227a6f5, P602bdb09, P97b333b3, Pd59979ac); frações de linhas seguidas se encostam
  (P602bdb09, alternativa A, 1280); hífen vira sinal de menos na conta; −8/6 fica apagado depois da animação (Pc5279542, 1280).
  Capturas em scratchpad tela-F05-08/. DADO corrigido: Pafefa5c8 (rótulos θ₂ e θ₃), Pdbde9dc5 (fração dentro de fração e hífen).
- TELA, F03.6 a F04.5 (29 questões, claro 1440 e escuro 1280; parte dos blocos e quadros olhada por amostra ou só no claro): nada grave. CÓDIGO, média: (1) P24553b9c passo 2, o motor risca o 0,1 e o 10
  em "0,1 × 2 × 10 = 2 N", como se cancelassem (mesmo defeito de P34d3dead); (2) número com separador de milhar ou número e unidade quebram em
  duas linhas a 1440 px ("2 | 580", "22 | 000 J", "1 000 000 | J"; Pf688b0f1, P1e680265, P2acbabe0, Pb7f80e05): usar espaço que não quebra.
  CÓDIGO, baixa: vírgula sozinha no começo da linha depois de fração (P630e88c6); barras de módulo inclinadas na letra à mão, parecem divisão
  (P630e88c6); notas cinzas das contas coladas numa lista de fragmentos (P891d270f, P1e680265); nota que repete em fração miúda a igualdade do
  texto (P86489a44 passo 8, P4bf65a1d passo 6). DADO corrigido: "o /2" em erradas e a nota de P806713a7.
- PRINT P5a880439 (Fatec 2022/2 q17, F03.1): os quadrinhos estão cortados na metade direita da página; a pergunta é
  justamente sobre o segundo quadrinho (dá para ver o foguete, mas não o título inteiro). Conferir também a q16, que usa
  o mesmo texto-base. Recortar de novo na largura toda da página.
- PRINT P6388b9ba (UFSM 2024 q20, F03.1): a figura das prateleiras foi cortada em duas metades e empilhada (P3 e P2 em cima,
  P1 e o piso embaixo). As q17 e q18 (Pf53c5ee1, F04.2) têm o mesmo defeito, conferido; a
  q19 usa a mesma figura. Recortar de novo na largura toda.
- DADO, F05.1: alternativas com sujeira de extração (o print está certo): P14c3bce4 ("0,018 42"), P9ba4fbd1 ("820000 04"),
  Pe5c9b7f8 (texto do gráfico na D); expoente perdido em P2d7a0e01, P2c8cee73, Pe0952415 e P83c5ec22.
- DADO, F03.4 e F03.5: texto extraído com alternativas embaralhadas ou vazias, com o print certo: P11abcab4, Pffb58cfd,
  P41dcc9b8, P206d268e, Pf07d2d68, Pa7bc9d31, P6756e1cf, Pf7419061 e Pc861023e (esta com uma alternativa de outra questão).
- DADO, F04.1 (o print está certo): P3c97ee28 (PUC-Rio 2020) perdeu o sinal da A (é −30); Pc77cdf2e (UFT 2023) perdeu o sinal das
  quatro alternativas e trocou 0,6 kg por "6,0"; P82cae791 (Fuvest 2021) e P5a7c4172 (UERR 2023) com texto embaralhado;
  Pb12d59bc, Pae9cf5c7 e Pa37e854b com sinais ou fórmulas truncados.
- DADO P11eeab1b (UDESC 2025.2 q52, F04.2): o texto da prova perdeu o expoente, "3,5 x 10 J"; no print é 3,5 × 10⁶ J.
- DADO P72ec84a0 (UDESC 2024.2, F02.6): no texto da prova, a afirmativa II diz "800/71"; no print é 800/π (a leitura
  automática trocou π por 71), e os números romanos I, II e III saíram "Il" e "|". O aluno vê o print, que está certo.
- DADO Pee71c40f (F02.1): no print as letras das alternativas estão trocadas ((A) 72,3; (A) 166,5; (B) 70,2; (D) 70,1); a
  ordem usada no site só é explicada no alerta, que o aluno não vê. A resolução vai dizer, no passo certo, qual
  alternativa é qual.

## Tela
- F01.1 (P36142ab8, P3cf125ad, Pfd2cd77e; 390 e 1280 px, claro e escuro): animação até o fim, frações empilhadas, sem
  rolagem lateral nem erro de console; lista do conteúdo confere (10 básicas + 14 intermediárias). Só baixas: em
  P3cf125ad o passo 1 traz uma citação longa como conta (letra à mão misturada com fonte normal) e a nota repete o texto
  (motor, já listado pela SR-1); a tirinha em print fica ilegível em 390 px sem "Ampliar" (o botão funciona).

- F01.2–F01.4 (P1305d90d, Pb2623f68, Pc0effe18, P45c771f1; 390 e 1280 px, claro e escuro): animação até o fim, sem
  rolagem lateral nem erro de console, expoentes certos, frações de números e a de Lorentz empilhadas, sem "÷".
  **Para a coordenação (motor, código):** em Pb2623f68 (F01.3) as frações de UNIDADES na conta não empilham:
  "(m/s)²", "m²/s² × kg/m³", "kg · m²/(m³ · s²)", "kg/(m · s²)" saem na linha com barra; só a fração sozinha
  "m²/s²" empilha. Vale para toda análise dimensional. Captura: scratchpad tela-F01.2-4/Pb2623f68_1280_Dia_final.png.
  Dado corrigido: linha repetida no passo 4 de Pb2623f68 (agora "kg/(m · s²) → kg · m⁻¹ · s⁻²").
- F01.5–F01.6 (Pc29e4ffa, P1e1ff85d, Pf32f80b2, Pf12b5225; 390 e 1280 px, claro e escuro): sem problema de tela
  (sem erro de console, sem rolagem lateral, frações e expoentes certos, animação até o fim).
- F02.1 (P1c86b29f, Pee71c40f, Pd1c1df71, P091885ce; 390 e 1280 px, claro e escuro): sem erro de console, rolagem
  lateral, corte ou animação travada. Só baixa: a unidade aparece duas vezes (na conta e como rótulo ao lado), o caso
  (c) do motor que a SR-1 já levou à coordenação.
- F02.2–F02.3 (Pbf755804, Pb8e04e8b, P9b349357, Pbef97dca, P5a38d1cc, P49a919f9; 1440 claro e 1280 escuro): sem erro de
  console, rolagem lateral, corte ou animação travada. Só baixas, de código: seta pendurada no fim da linha quando a conta
  quebra (Pbf755804, passo 4); o X do cabeçalho desce quando há o aviso "Gabarito do Aprendice" (P9b349357, Pbef97dca);
  fração encostada no título do passo (P9b349357, passo 4); fração larga no texto do porquê vai sozinha para outra linha
  (P5a38d1cc, passo 2); a palavra "se" sai na letra à mão no meio de texto comum (P5a38d1cc, passo 1).
- F02.4–F02.7 (P20517bb8, Pe9716302, Pde134f32, P5d472222, P0de0270a, Ped0dc1fd; 1440 claro e 1280 escuro): sem erro de
  console, rolagem lateral ou animação travada. De código: fração dentro de fração na linha da resposta certa sai com letra
  de uns 7 px, ilegível (P0de0270a; média; contornada no texto desta questão); conta larga deixa o "v" sozinho numa
  linha em 1440 px (P0de0270a, passo 4; baixa); a rolagem automática da folha corta linhas pela metade na borda de cima
  (Pe9716302 passo 4, Pde134f32 passo 5) e, no quadro final de P20517bb8, a última linha fica cortada embaixo (baixa).
- Para quem confere tela: depois do `converte.py`, reiniciar o vite; o servidor antigo devolve HTML no lugar dos arquivos
  novos e a correção aparece como "em revisão".
- F08.6–F09.4 (21 questões, 7 conteúdos; 1440 claro e 1280 escuro): sem erro de console, rolagem lateral ou animação travada. De código:
  (média) frações em linhas seguidas do texto se encostam, falta altura de linha quando há fração empilhada (P2ad6ac92, "as outras", D);
  (baixa) "(" fica sozinho no fim da linha antes de fração (P7263a3bd, E); afirmativa com T₂ ou ΔT é desenhada como conta, com "IV:" solto
  (Pb842b6e6, Pa4853a60). De dado, corrigidos por programa em toda a Física: último passo que só repetia a conta do anterior (36 questões) e
  frações que não empilhavam, como "Imp/Δv" e "|q|/m" (cerca de 85 questões).
- F09.5–F10 (21 questões; 1440 claro e 1280 escuro): sem erro de console, rolagem lateral ou animação travada; nada novo de código. De dado,
  corrigidos: fração de três andares que não empilhava (P7927a208, virou dois passos), frase no campo de conta (P12a9db97) e, em toda a Física,
  as notas ao lado das linhas que só repetiam o título do passo.
- F11 e F12 (23 questões; 1440 claro e 1280 escuro): sem erro de console, rolagem lateral ou animação travada. De código:
  (média) o marca-texto da folha cai sempre no último item do passo, mesmo quando ele é o descartado (P2ce90036, Pe7504e05, Pc4869b3f;
  contornado nos dados destas três); (média) número com espaço de milhar quebra entre linhas, "4 / 500 W" (P1944fcc1; falta espaço
  inquebrável); (baixa) "ao" sai na letra de conta no meio da frase (Paaf25064, Pbac3da11, P7a81b2b1); (baixa) a nota do passo seguinte
  aparece junto da linha anterior (P1944fcc1). De dado, corrigidos: notas iguais seguidas ao lado das linhas ficam só na primeira, em toda a Física.
- F03.1–F03.5 (P8a70f9d5, P34d3dead, P597dab55, P95e35cfe, P00f118ba, Pd2e87147; 1440 claro e 1280 escuro): sem erro de
  console, rolagem lateral ou animação travada. De código, confirmado na captura:
  **(média) o motor risca termo que não se cancela**, em P34d3dead: no passo 1, "f = µ × M × g = 0,1 × 200 × 10" sai com o 0,1
  e o 10 riscados; no passo 2, o T da equação do bloco já aparece riscado, mas só some na soma do passo 3 (e o T da carga
  não é riscado). O aluno aprende que esses termos "somem". Ver a detecção automática de cancelamento do motor.
  Baixas: P8a70f9d5 (passo 3 diz que T e M cancelam, e o quadro não risca); raiz desenhada como "√ 3", sem a barra em cima
  e com espaço (P00f118ba, P95e35cfe); unidade com duas letras diferentes, "voltas" e "rad" de forma e "/s" à mão (Pd2e87147).

## Ferramenta
- Aluno leigo (22/12), de F03.1 em diante: a demonstração de lei geral (Torricelli, 2ª lei, seno e cosseno) deixa de contar
  como falta quando a resolução escreve a fórmula em letras e diz o que é cada letra e por que se usa. Até F02.7 essas
  faltas foram registradas como "leigo-limite".
- `sr.py aplica` com `SEM_MARCA=1` (22/12): correção em massa não marca a questão como super revisada.
- 22/12: 601 explicações de alternativas erradas começavam repetindo a letra que a tela já mostra ("B sai de..."); a letra
  saiu ("Sai de...").
- `sr.py leigo` (03/12): as letras também vazavam em listas antes de ":" ("A e B: … | C: … | E: …"); corrigido junto
  com as correções da SR-5 e SR-6. Refeitos os leigos das questões que tinham letra à vista: P3cf125ad (passou) e
  Pea99d824.

- `sr.py leigo` em radioatividade: as letras viram [α], [β]..., que também são nomes de partículas; o leigo confunde.
  Sugestão a quem mantém o `sr.py`: usar outros símbolos (★, ◆...) nos conteúdos que usam letras gregas.
- `sr.py leigo`: a troca de letras por símbolo pega também letras que não são alternativa ("E = m·c²", "A partícula"):
  o leigo vê "[α] = m·c²". Não entrega a resposta, só confunde; anotado para quem mantém o `sr.py`.

## Anuladas pelo Aprendice (dono, 30/12/2026)
Dois professores novos resolveram as oito questões só pela imagem, sem ver gabarito; nenhum chegou à letra oficial em nenhuma delas:
P215e58ff (B), P78bf7103 (A), Pa2da1a43 (nenhuma), P98399e41 (A), P37b733c8 (nenhuma), P10f927ec (B), Pd9c1dfbd (E), P18fe5b0f (C).
Entraram depois, pela coordenação e com o mesmo critério: Pcfc0006a (PUC-Rio 2025), Pf32f80b2 (UPE SSA3 2021) e P3ec4878b (UNIRG 2021/1).
Motivos em `app/conteudo-fonte/anuladas-aprendice.json`; nada foi apagado, e tirar a linha devolve a questão.

### Segunda leva (30/12/2026)
A coordenação pediu o mesmo teste nas outras com ressalva. Foram 25: todas em que algum professor às cegas não tinha chegado à oficial e as de
enunciado com defeito. Dois professores novos, só pela imagem. Letras (professor 1, professor 2) contra a oficial:
- **Anuladas, 15:** Pdaa444fc (B, B; D), P5c3428af (C, C; A), Ped0dc1fd (A, A; D), Ped1f3d2d (B, B; A), P00f118ba (D, D; C), Peeafb65b (nenhuma certa),
  P614466eb (A, A; D), P4e91097e (C, C; E), Pc292916a (E, E; B), Pd1159c8b (D, B; D), P6b7b7c37 (E, E; C), P78bfe63d (A, A; D),
  Pcf8a74a9 e P4de453e6 (os dois só chegam à oficial adivinhando a intenção; como está escrito, nenhuma certa), Pbeca3447 (A e E certas).
- **Ficam, 10 (os dois na oficial):** Pca5f62a3 (B), P3f17afef (B), Pc0e0d5a1 (E), P7af99cc3 (C), Pe1bf4a77 (A), P0e87de45 (B), P193cf99a (B),
  P5ed062ee (B), Pf3199817 (C), P1f070e95 (B). Em Pe1bf4a77, P0e87de45 e P193cf99a os números são irreais, mas a resposta pedida é única.
- **Anuladas por dado faltando, 2:** P475c2bc7 (UPE) e P2c788e44 (UFAM): os cadernos não abrem nesta rede; voltam quando o print for refeito.
- P8de70adc (Fatec 2025/1 q26): a transcrição já está completa, com os 95 °F. Nada a fazer.
Estas linhas valem sobre as notas antigas de "gabarito com ressalva" acima.

### Terceira leva: os 23 alertas com ressalva séria (30/12/2026)
Lista da coordenação, tirada do campo `alerta`.
- **Só redação ou aproximação, resposta única, ficam sem novo teste (8):** Pb899e1ed, Pc7e7dfd3, P4b53d389, P2c0e1fa4, Pd6e5803f, P6c5e303f, Pebd84039, P877ce3aa.
- **Teste às cegas (15, com 2 de controle, P55917de2 e Pcfb42904):** os dois professores marcaram a letra oficial em todas e não viram defeito nas de controle.
  - **Anuladas (5):** P710ce698, Pea649ba9, Pa8ac08bb, P999381f0 (os dois: a rigor não há alternativa certa, por erro de física ou dado faltando) e P08dd210d
    (os dois: ao pé da letra, só a D cumpre o enunciado).
  - **Ficam (10):** P621070f0, Pcca211b2, Pd64fa892, Pfbe39950, Pa6cf7d38, Pdf9f53fa, P4bd9fa8f, Pc0cd74da, P2aace0af, P5f7ff111. A resposta é única. Conferido
    que o aluno vê a ressalva no passo ou na pegadinha em Pcca211b2 (sinal de A), Pd64fa892 (falta Bernoulli), Pfbe39950 (barco com o pescador),
    Pa6cf7d38 (microscópio) e Pc0cd74da (pressão total).

## CONCLUÍDA em 30/12/2026: 74 conteúdos, 2.895 questões; telas conferidas e testes do site passando
Física retomada em 30/12/2026 por ordem do dono ("Continue e nao pare ate terminar").
Arquivos de trabalho em `trabalho/` (fora do git). Se sumirem, refaça desde o `sr.py lote`.

## Gabaritos discutíveis: decisão da coordenação (30/12/2026)

Dois professores resolveram cada questão às cegas, só pela imagem da prova. Critério: `docs/coordenacao/LEIA.md`, seção 1.
Vale sobre qualquer "para o dono decidir" ou "gabarito discutível" escrito acima.

Ficam no site com a letra oficial (os dois professores chegaram a ela):

- P210886d9 (PUC Minas Medicina 2022/2 q27, D)

Anuladas pela própria banca no gabarito oficial da URCA 2027.1, de 13/11/2026: P55d984ca (questão 10 (1º dia)), P23e9cfdf (questão 15 (1º dia)), P38572747 (questão 2 (1º dia)).

## Questões que entraram no meio da revisão (30/12/2026, ordem do dono: "GARANTE QUE TODAS TERMINEM TODAS AS QUESTOES")
Feito pela SR-4, no fluxo com auditor. 3 questões: Pf96232f8 (F02.1), P807832da (F02.2) e P58d32c58 (F11.5).
Professor às cegas: todas as letras iguais à oficial. Aluno leigo (sonnet): todas certas só com a resolução. Auditor em cada resolução
inteira e outro agente nas mudanças dele: nada a refazer. Tela, 47 questões das quatro matérias: 1440 claro e 1280 escuro, sem erro de console nem
rolagem lateral; oito animações vistas do início ao fim. `falta.py` dá zero.

## Alertas antigos julgados pela regra de 30/12 (coordenação, 31/12/2026)

27 questões desta matéria com letra discutível foram resolvidas às cegas, só pela imagem, por professores que não viram a letra oficial
(dois em todas as que o primeiro errou ou achou duvidosas). Ficam 22. Anuladas 5: `P7af99cc3`, `P3f17afef`, `P193cf99a`, `Pe1bf4a77`, `P0e87de45`. Motivo de cada uma em `app/conteudo-fonte/anuladas-aprendice.json`;
vale sobre qualquer nota anterior deste arquivo que mandasse manter a oficial.
