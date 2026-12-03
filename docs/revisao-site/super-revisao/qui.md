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

CONTINUAR DE: crítico de tela de Q01.3 e Q01.4; conferência campo a campo dos sobrescritos (partes 1–7 feitas, 8–11 em curso, 12–18 a fazer; depois um corretor aplica as conversões incompletas e os erros apontados em trabalho/qui-sobrescrito.conf-campos-*.json); depois Q01.5.
Reteste por vazamento (coordenação, 03/12): 7 questões de Q01.1 tinham passado no leigo com a letra visível na conta/porque (P5ee17c4f, P03aa1d35, P36e183cd, Pb8759b05, P80188cbb, P58ed58d1, Pc14e15ff); refeitas com o leigo.py novo: 3 ganharam explicação (P36e183cd século XVII; P03aa1d35 descarga em gás rarefeito; P80188cbb os três domínios), todas passaram (P03aa1d35 só na prova sonnet).
Correção em massa feita (03/12, commit f573ae1f): expoentes, cargas e índices na linha → sobrescrito/subscrito em 19.222 campos de todas as resoluções de Química (menos Q01.3 e Q01.4, corrigidas no ciclo); as 1.772 trocas distintas conferidas por professores novos (3 rodadas; o programa `ferramentas/super-revisao/sobrescrito.py` foi corrigido até não sobrar troca reprovada); `checa.py` passa a avisar o padrão (tipo `sobrescrito`).
Ajuste da ferramenta (03/12): `leigo.py` troca as letras soltas dos passos ("Julgue C e D", "Ligue à alternativa" com conta "D") por símbolos fixos [α]... (antes vazavam a letra; o leigo 1 do lote Q01.1-3 viu a letra em 8 questões e o lote foi refeito inteiro na tentativa 2).

## Andamento por conteúdo
| Conteúdo | Questões | Lotes | Corrigidas (campos) | Achados erro/falta/confuso | Gabarito suspeito | Aluno leigo (de primeira / com correção) |
|---|---|---|---|---|---|---|
| Q01.4 | 54 | 4 | 211 | 1/45/142 | Pdcee2417 (gabarito discutível) | 51 / 2 (P362e29d5 só na prova sonnet: leigo-limite; Pdcee2417 sem acerto direto: a B só sai por eliminação) |
| Q01.3 | 33 | 3 | 299 | 3/53/167 | P8bd920c8 (gabarito discutível); P52a73952 confirmado | 20 / 13 (P52a73952, Pa708fdac, P68140e57, P8bd920c8 só na prova sonnet: leigo-limite) |
| Q01.2 | 44 | 3 | 198 | 5/66/77 | — | 22 / 22 (1 só na prova sonnet: leigo-limite P4a70c180) |
| Q01.1 | 47 | 4 | 153 | 2/17/63 | P03aa1d35 (dois professores divergiram; o segundo confirmou E; alerta) | 16 / 31 (5 só na prova sonnet: leigo-limite; 7 refeitas com o leigo.py novo, dd7de8e3) |

## Crítico de tela
- Q01.3 e Q01.4 (03/12): Pdd4c48bb, P52a73952, Pdcee2417, P1f92fd76 em 390/1280 px, claro/escuro; sobrescritos e subscritos (3d⁴, 4f¹⁴ 5d¹, ₁₆S³², Nd₂Fe₁₄B) desenhados certo pelo motor, frações empilhadas, animação até o fim, outras erradas, listas dos dois conteúdos. Nenhum problema (qui-Q01.3-Q01.4.tela.json vazio). 8 das 32 capturas vistas a olho; o resto por checagem automática.
- Pendência de forma em Q01.4 (professor novo): os `quadro` de várias questões (P89022179, P8a7424bc, Pc90743e9, P2f026165, Pa8675894 e outras do lote 3) ainda usam "→" como "logo" e "×" separando itens; a corrigir junto com a correção em massa de setas da matéria.
- Q01.2 (03/12): Pd553910, Pd211e716, Pfe31397 em 390/1280 px, claro/escuro; animação até o fim, frações empilhadas, nuclídeo "Pb-207 (Z = 82)" certo, lista do conteúdo ok. Os 2 achados (print de Pd211e716 e Pfe31397 sem carregar) eram do momento em que o converte.py remontava public/conteudo com o vite no ar: depois de reiniciar o vite, /conteudo/provas/.../q/055.webp e 051.webp saem como image/webp. Sem achado de código.
- Q01.1 (03/12): P5b80074f, Pc6b0849a, P58ed58d1 em 390/1280 px, claro/escuro; 4 blocos, animação até o fim, outras erradas, frações empilhadas, lista do conteúdo. Nenhum problema (qui-Q01.1.tela.json vazio).

## Gabaritos para a coordenação (anular / errata)
- GABARITO DISCUTÍVEL P8bd920c8 (ITA 2021 q65, somatório, Q01.3): oficial C (soma 9); os dois professores, cada um sozinho, chegaram a D (soma 10): a proposição (1) "a intensidade da luz depende da frequência" seria falsa pela Física usual. O oficial é defensável ("depende" não é "depende só": I = fótons por área e por tempo × h·f). Sem errata nem anulação achadas (sites do ITA e dos cursinhos fora da rede da sessão; gabarito registrado do gabarito_2021.pdf do ITA e da resolução Poliedro). Oficial mantido; a resolução explica a leitura da banca. Para o dono decidir.
- GABARITO DISCUTÍVEL Pdcee2417 (Unitins 2026 q29, Q01.4): oficial B ("o neodímio é ferromagnético"); dois professores marcaram B só por eliminação (A, C, D, E são falsas). Ao pé da letra a B contraria o fato: o neodímio metálico puro é paramagnético à temperatura ambiente (ordem antiferromagnética abaixo de ~20 K); o ferromagnetismo forte é da liga Nd₂Fe₁₄B dos ímãs. Gabarito definitivo registrado em prova.json (só a q15 anulada); PDF da Unitins e cursinhos fora da rede da sessão. Oficial mantido como "a menos errada"; a resolução explica e corrige o fato. Para o dono decidir (anular?).
- P52a73952 (UECE 2021.1, Q01.3): oficial B confirmado pelos dois professores; a resolução explica por que a banca conta 16 orbitais no 5º nível (não considera o 5g).
- P03aa1d35 (Famerp 2021 q51, Q01.1): oficial E (Thomson e Bohr); o 1º professor marcou A, o 2º confirmou E como defensável (Thomson pelo elétron, Bohr pela cor de cada elemento). Mantido; a resolução explica a leitura da banca e por que a A atrai. Sem pedido de anulação.

## Para a coordenação
- Pdcee2417 (Unitins 2026 q29, Q01.4): sem acerto do aluno leigo nem na prova sonnet: a B ("neodímio ferromagnético") só sai por eliminação, porque ao pé da letra é falsa (ver gabarito discutível). Depende da decisão do dono.
- Leigo-limite Q01.3/Q01.4 (03/12): P52a73952, Pa708fdac, P68140e57, P8bd920c8, P362e29d5 — haiku sem acerto em 3 tentativas; a prova sonnet acertou só com a resolução. P68140e57: o leigo observou que o enunciado fala dos "elementos do quarto período" e a B só vale para os metais citados; os dois professores deram B sem suspeita.
- Leigo-limite Q01.1 (03/12): Pb8759b05, P58ed58d1, Pc6b0849a, P7daaa818 e P03aa1d35 (esta depois do reteste); Q01.2: P4a70c180 — o haiku não acertou só com a resolução em 3 tentativas (pedia a origem histórica das datas, o que separa Bohr de Rutherford na figura, a ordem dos subníveis); a prova sonnet acertou as 4 só com a resolução.
- Agentes haiku (aluno leigo) tentaram usar ferramentas de sessão (create_session, confirm_repository_trust) mesmo proibidos; negados ou interrompidos, sem efeito. As instruções agora proíbem qualquer ferramenta mcp__.

## Texto da questão para a coordenação (DADO)
- DADO Q01.3 (detalhes em trabalho/qui-Q01.3-{1,2,3}.dados.json; expoentes caídos, alternativas fora de ordem ou ilegíveis, números de página colados): Pb48add23 P5c660855 Pc943c8e3 Pcc4664bf P80fbf838 P483c06db P916cad57 P75e95cda Pa708fdac Pe7c84961 Pc68c4acb P8fadb0aa P485351a6 Pba696da8 P8a5ee96d Pdb4b9713 Pe58e4c34 Pea4b5e15 Pdd4c48bb P8bd920c8 Pf669da9d.
- DADO Q01.4 (detalhes em trabalho/qui-Q01.4-{1,2,3,4}.dados.json; lixo de OCR, alternativas dentro do enunciado, "#####", expoentes achatados): Pffa7c75b P69c589f2 P5f422f8e P987539e3 Pc957e24c P5407559c P573a68f3 P04c20a30 Pb1fe7509 P401210b7 Pa3b7ce93 Pecf9d0d9 Pbb5089ea P362e29d5 P031900b2 P9a2b2718 P4b388be2 P336b21c0 P3d452da7 P2f026165.
- DADO Q01.2 (texto achatado ou quebrado; detalhes em trabalho/qui-Q01.2-{1,2,3}.dados.json): P92175c0d (Alternativas quebradas na transcrição: A vazia e B = '13 (B) N-12'. No…); Pfcef3c4d (Lacunas I–IV do enunciado viraram caracteres soltos ('I', 'II de carga…); P37c2a56c (texto_da_prova traz lixo de OCR da figura do neurônio ('g , o E) Ê ...…); P919cfdba (Sobrescritos achatados: '90Sr', '235U', '90Sr2+' (no print: ⁹⁰Sr, ²³⁵U…); Pa0c25dd (Sobrescritos achatados: '147Sm', '143Nd', 'Nd3+' (no print: ¹⁴⁷Sm, ¹⁴³…); P921e7726 (Íon quebrado em duas linhas: 'SO4\n2 –' e 'Te2–' (no print: SO₄²⁻, Te²…); Pdcf41103 (Sem campo 'alternativas'; alternativas presas no texto com símbolos qu…); Pd553910 (A linha 'Dado: ²⁰⁷₈₂Pb' do rodapé ficou colada na alternativa E ('42.…); P3a8dcce2 (Tabela da questão (Na 11 23; Ca 20 40; Fe 26 56; K 19 40) e 'Considere…); P0c15e58e (Texto começa cortado: 'iguel propôs' (no print: 'Miguel propôs').…); P4a404e80 (Representação dos nuclídeos e relações quebradas ('ZD', 'Z1E', 'A3 −Z3…); P8ee03566 (Alternativa E termina com '#####' (resto de extração); números da fórm…); Pf56d46c6 (Expoente achatado: '2,9 × 10–11g' (no print: 2,9 × 10⁻¹¹ g).…); P5d14e856 (Hifenização de quebra de linha nas alternativas A e B: 'apresen- tam'.…); P372148f (Íon fosfato quebrado em duas linhas: 'PO4\n3–' (no print: PO₄³⁻).…); P4a70c180 (Alternativas A e C com caracteres corrompidos: A termina em 'CO2 + 2H2…); Pcee2d633 (Símbolo do nuclídeo desmontado e em ordem invertida ('Dy / 66 / 164',…); P0ebb3061 (Tabela achatada: cabeçalhos I.–VI. numa coluna e nuclídeos quebrados (…); Pb553948c (Nome científico com marcação de riscado: '~~Ziziphus jujuba~~s'; no pr…); Pd211e716 (Sem campo 'alternativas'; alternativas presas no texto com as colunas…); Pe6090395 (Acentos quebrados ('combust´ıvel', 'qu´ımica', 'remov´ıvel') e hifeniz…); Pe311d2ab (Texto começa com o número '7' solto; nuclídeos achatados na alternativ…); Pfecd6ec0 (Símbolo achatado '92U235'; no print ₉₂U²³⁵ (92 subscrito à esquerda, 2…); P761286ec (Tabela (Espécie, Z, Nêutrons) achatada, um valor por linha; cargas ach…)
- DADO P0d500ac3 (Q01.1, Fuvest): alternativa E termina com "#####".
- DADO Pe9e6da27 (Q01.1, ENEM 2024 q125): texto termina com a marca d'água repetida "NEM2024ENEM2024...".
- DADO P21a4ee93 (Q01.1): alternativa B com "nêu- trons".
- DADO P2e9e764f (Q01.1): numerais romanos lidos como "Il.", "HI.", "|" no texto e nas alternativas.
- DADO P134f0c1 (Q01.1): texto da prova com lixo de OCR (equações, figura e alternativas embaralhadas).
- DADO P80188cbb (Q01.1): alternativa D com lixo de OCR da figura no fim.
