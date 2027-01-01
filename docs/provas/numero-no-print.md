# Número da questão no print (dono, 07/12/2026)

"O número da questão aparece apenas nos simulados da prova inteira; nas questões feitas a partir da aba Matérias não aparece no print o número da questão."

Como foi feito (refazer quando entrarem provas novas):
1. `python3 app/scripts/numero-print/ocr.py app <saida.jsonl>` — lê com o Tesseract (português) o topo de cada print do banco (precisa de `apt-get install -y tesseract-ocr tesseract-ocr-por` e `pip install pytesseract`). Retoma de onde parou.
2. `python3 app/scripts/numero-print/classifica.py app <saida.jsonl> app/conteudo-fonte/provas/numero-print.json` — decide corte do cabeçalho ("QUESTÃO 12" numa linha só) ou tampa sobre o número ("12. Leia…"), com a cor do fundo. Só age com a palavra "questão" no singular no começo da linha, com a faixa da matéria em maiúsculas ("QUESTÕES DE 16 A 30") ou com o número no começo da 1ª linha; nunca dentro de instrução ("responda às questões 9 e 10"). UERJ e 3 prints irregulares ficam de fora (lista no script).
3. `python3 app/scripts/numero-print/folha.py app <mapa.json> <pasta> [n por prova]` — folhas de conferência (área escondida em vermelho). Conferir com revisor separado e checar que nenhuma palavra do enunciado fica acima do corte ou sob a tampa.
4. O `converte.py` leva o mapa ao banco (`np`); o site esconde fora do simulado (`ImgPrint`).

Resultado em 07/12/2026: 26.984 prints lidos; 6.940 cortes e 9.569 tampas; 10.475 sem número detectado (ficam como estão).

## 2ª passada (varredura de 22/12/2026)
A leitura do topo inteiro deixava escapar cabeçalho em branco sobre cor (Famema, Fatec, FMABC, UFSM), número sozinho na linha (Fuvest 2023 a 2027, PUC-Rio, UEL) e os prints antigos do protótipo (Objetivo: número grande com um traço embaixo). Nos cabeçalhos coloridos (Einstein, UEA, Famerp) a tampa deixava uma tarja vazia.

`app/scripts/numero-print/cabecalho.py` acha a faixa do cabeçalho pela imagem, lê só ela (normal e com as cores invertidas) e corta no branco logo abaixo. Rodar em partes e juntar:
1. `python3 app/scripts/numero-print/cabecalho.py app app/conteudo-fonte/provas/numero-print.json parte0.json 0/4` (0/4 a 3/4 ao mesmo tempo, com `OMP_THREAD_LIMIT=1`; retoma de onde parou).
2. O mesmo com `--prototipo` para os prints das questões sem o campo `print` (`public/conteudo/<m>/prints`; chave `<m>/prints/<id>.webp`, que o `converte.py` também aplica).
3. Conferir as faixas que serão cortadas (nenhuma linha do enunciado) e juntar: `python3 app/scripts/numero-print/cabecalho.py app <mapa> --junta <mapa> parte0.json parte1.json …`.

Resultado: 20.117 prints no mapa (11.595 cortes e 8.522 tampas); tarjas vazias caíram de 1.366 para 109. Conferidas a olho as 4.865 faixas novas. Continuam aparecendo, por não serem o número da questão no topo: instrução ("responda às questões 29 e 30"), número no meio de print de texto compartilhado e a UERJ (resolvida na 3ª passada).

## 3ª passada e traços da página da prova (varredura de 22/12/2026)
A 2ª passada só aceitava número igual ao `n` da questão. Continuavam com o número à mostra as provas em que a numeração recomeça (UNICENTRO, PUC-Rio, UFT, CMMG, UECE 2ª fase), as de cabeçalho desenhado (UERR, UNIRG, PUC-SP, UEMA 2026, UNESPAR) e a UERJ. Também sobravam na beira do print os traços da página da prova: o que separa uma questão da outra (FMJ, PUC-Campinas, UEL, Einstein…), o que separa as colunas (URCA, UFRR, ENEM…), o enfeite ao lado do número (ENEM 2020 a 2024, UEMA) e o número da folha (PUC Minas).

1. `python3 app/scripts/numero-print/modelos.py app saida.json` acha o número pelo desenho do cabeçalho de cada prova, sem ler; `modelos.py app --junta saida.json` põe no mapa.
2. `python3 app/scripts/numero-print/bordas.py app 0/4 parte0.json` (até 3/4; duas partes por vez) acha os traços soltos na beira; `bordas.py app --junta parte0.json …` põe no mapa. Moldura, tabela e figura da questão ficam: o traço delas encosta no conteúdo (IME, UDESC e UERJ trazem a questão ou o texto num quadro: os lados não se mexem). Rodar sempre depois do passo 1.
3. Conferir como vai aparecer (cortes e tampas aplicados), um print de cada prova pelo menos.
4. `python3 app/scripts/numero-print/sobras.py app --acha sobras.json`, conferir e `--junta sobras.json`: ver "Sobras nos lados", abaixo. Depois, `bordas.py app --junta` (sem partes) para os acertos à mão valerem por último.
5. `python3 app/scripts/numero-print/confere_escondido.py app parte0.jsonl 0/4` (até 3/4, ao mesmo tempo) e depois `--resumo parte*.jsonl`: ver "Conferência em todos os prints", abaixo.

Campos novos do mapa: `pw`/`ph` (corte do pé), `e`/`d` (faixa coberta nos lados), todos em fração do print; quando o traço lateral ocupa só parte da altura, `e`/`d` vêm como [largura, começo, fim], para a tampa não cobrir a letra da alternativa na outra parte (URCA). `cw`/`ch` e `m` podem vir juntos.

Resultado: 23.133 prints no mapa (14.111 cortes e 8.942 tampas; 4.080 com traço na beira tratado). Uns 240 prints soltos foram resolvidos um a um. Saíram 6 tampas da UFT que escondiam o número dentro da instrução ("QUESTÕES de 01 a 03"). Conferidos a olho cerca de 2.300 prints. Continuam aparecendo: o número dentro da instrução e o número no meio do print de texto compartilhado (menos UERJ e UNICENTRO, onde ele também some).

## Conferência em todos os prints (22/12/2026)
A conferência por amostra deixou passar 87 prints com defeito: enunciado cortado em 5 da UEL, colchete da matriz (ITA 2026 nº 7), linha de campo da figura (CEDERJ 2026-2 nº 16), instrução da FATEC, lados e topo de quadros e o número cortado ao meio. Desde então:
- **`acertos.json`**: valores conferidos a olho, print por print (`null` = print sem corte nenhum). O `bordas.py app --junta` aplica este arquivo por último, então rodar os programas de novo não desfaz a correção.
- **`confere_escondido.py`**: lê (Tesseract) o que o site esconde em **todos** os prints do mapa e procura palavra que não seja do cabeçalho, letra partida pela linha do corte, figura ou letra sob a tampa do lado, lado de quadro ou colchete. O `--resumo` lista só o que precisa de olho. A primeira leitura leva cerca de 1 hora; as seguintes leem só o que mudou.
- `bordas.py`: a regra do risco da caixa do número vale só para a UEL; a tampa do número só sai quando o corte cobre ele inteiro; traço com as duas pontas em linha deitada é lado de quadro e fica.

Resultado da primeira leitura: 23.084 prints no mapa (14.067 cortes e 8.942 tampas). Nenhuma palavra do enunciado escondida: os 250 avisos do programa foram olhados um a um (são o cabeçalho, o risco e a margem da página). Limites conhecidos: o número continua dentro da instrução ("questões 40 e 41"); os prints da UEMA 2026 nº 4, 5 e 23 vieram com meia linha repetida do PDF e os da São Camilo 2014 nº 35, com borrão (refazer o print, não o mapa).

## Prints refeitos e sobras nos lados (22/12/2026, 2ª entrega)
- **Prints partidos ao meio**: 484 questões foram recortadas de novo do PDF oficial (`docs/provas/prints-refeitos.md`). Print refeito muda de tamanho, então a entrada dele no mapa tem de ser recalculada: `ocr.py` → `classifica.py` → `cabecalho.py` → `modelos.py` → `bordas.py` só para esses prints (numa pasta com links para eles), folha com todos e acerto à mão do que sobrar.
- **Sobras nos lados** (`sobras.py`): o `bordas.py` só via o risco que ocupa quase o print todo. Este acha o risco em pedaços (print montado de duas partes) e as letras da coluna vizinha cortadas na beira, que aparecem no mesmo lugar em 4 prints ou mais da prova: 656 prints.
- Ficam, por enquanto: a moldura da página em parte da Unitins e da UFRR, os quadros da própria questão (UERJ, UDESC, UNIRG, IME) e a faixa creme da PUC-SP. O número no meio do print foi resolvido na 3ª rodada, abaixo.

## Número no meio do print e emendas (22/12/2026, 3ª rodada)
Pedido da coordenação geral: 69 prints com risco da coluna vizinha e cerca de 170 com o número depois do texto de apoio. Procurando em todos os prints, eram bem mais: 1.176 com sobra e 5.400 com o número no meio.

1. `python3 app/scripts/numero-print/emendas.py app --acha emendas.json` e `--junta emendas.json`: o que sobrou no meio do print montado de dois pedaços (risco entre as colunas de um lado só, risco deitado do pé da página, letras da coluna vizinha). O rodapé da página ("14 / 27", "Vestibular UEL 2021") e o papel em branco depois do último risco viram corte do pé.
2. `python3 app/scripts/numero-print/meio.py app --le parte0.jsonl 0/3` (até 2/3 ao mesmo tempo, `OMP_THREAD_LIMIT=1`; cerca de 1 hora; retoma de onde parou), depois `--acha meio.json parte*.jsonl` e `--junta meio.json`: o número depois do texto de apoio. Acha pelo desenho do cabeçalho da própria prova (etiquetas coloridas) e, quando não há etiqueta, pela leitura. O que sai com "duvida" no motivo é número solto no texto ("18 cm", linha 20) ou caso raro: olhar um a um antes de juntar.
3. `python3 app/scripts/numero-print/materia.py app`: a linha da matéria no topo da CMMG.
4. `python3 app/scripts/numero-print/moldura.py app --acha moldura.json` e `emendas.py app --junta moldura.json`: o quadro que a folha desenha em volta de cada coluna (UFRR, Unemat, Unitins), o risco de ponta a ponta no meio do print (CMMG, PUCPR) e o fim da folha depois da última linha (risco, vazio, logotipo, título da matéria seguinte). Vale só para as provas listadas no programa; as figuras, tabelas e quadros que chegam perto da beira estão na lista `FICA`, vistos um a um. Prova nova com moldura: pôr na lista, gerar as folhas e olhar antes de juntar.
5. `bordas.py app --junta` sem partes, para os acertos à mão valerem por último.
6. `confere_escondido.py` (lê o que some) e `confere_tampas.py` (mede, em meio minuto: palavra do enunciado sob a tampa do número e tinta sob a tampa extra).
7. **Olhar as folhas com outro par de olhos.** Barra de fração, linha de tabela, base de figura e lado de quadro são riscos retos: nenhum programa distingue do risco da página. A primeira revisão independente achou 70 tampas em cima deles, que os programas deram como certas; a segunda, sobre os 876 prints mudados, achou tampas raspando o alto das letras na emenda da Unitins e linhas cortadas ao meio na UFRR (refeitas do PDF).

Campo novo do mapa: `x`, lista de tampas brancas `[x0, y0, x1, y1]` em fração do print, além da tampa do número (`m`). O site desenha as duas do mesmo jeito.

Cinco conferências que valem repetir quando entrar prova nova:
- **Questões irmãs** (mesmo texto de apoio): a parte de cima tem de ser igual até o número. Foi assim que apareceu a UEG 2025-2 nº 13 com metade da foto.
- **Faixa repetida na emenda**: as linhas logo acima de um branco aparecem de novo logo abaixo dele. Restavam 13: Unitins 2024-2 nº 31 a 40, Fatec 2025-2 nº 56 e 57 e UEG 2025-2 nº 12, refeitas do PDF.
- **Meia folha vazia**: print em que nenhuma linha de texto passa do meio da largura foi recortado com a coluna vizinha em branco, e o texto aparece com metade do tamanho. Eram 18, refeitos do PDF (Fatec 2020-1, UFSM 2023 e 2026, Unifor 2026-2, Unitins 2025 e 2026-2).
- **Linha cortada ao meio na emenda**: linha baixa, de borda reta, com vazio depois dela. Eram 5, na UFRR 2022 e 2026.
- **Primeira palavra do enunciado**: a tampa do número ia até a palavra colada nele ("Questão 7. No", "19. A"). Eram 18 (ITA, UFJF, UFAM, UPE, Unitins 2021-1), várias já no ar.

Resultado: 27.742 prints no mapa (14.436 cortes do alto, 14.420 tampas do número, 3.307 cortes do pé e 1.550 prints com tampa extra). Continua aparecendo, de propósito, o número dentro da instrução ("Leia o texto para responder às questões 56 e 57").

## Conferência de 22/12/2026 (sexta rodada)
Cinco verificações por programa que valem repetir depois de cortar ou refazer prints:
- **Fiapo e letra raspada**: olhar a primeira e a última linha de pontos do print já cortado. Uma faixa de até 5 pontos seguida de branco é sobra do cabeçalho (sobe o corte); tinta que continua do lado escondido é letra raspada (devolve o corte).
- **Risco solto na lateral**: linha vertical fina, sem os cantos da caixa, é pedaço da moldura da coluna. Se ela encosta nas letras, não tampar: refazer com `refaz_print.py --sem-moldura`.
- **Caderno com a resposta marcada** (Unicentro 2026, por exemplo): refazer sempre com `--sem-vermelho` e conferir que as alternativas ficaram da mesma cor.
- **Letras no prumo**: num print montado de dois pedaços, as letras de A a E têm de começar na mesma margem; a alternativa que cai sozinha na outra coluna não pode entregar nada. O `recorta.py` alinha os pedaços pela moldura da coluna e avisa "letras das alternativas fora do prumo" quando passam de 1% da largura (`fora_do_prumo`).
- **Resto claro de marca-texto**: a olho nu não aparece; forçar o contraste das alternativas (cor vezes 20) e procurar a letra que tem mais cor que as outras (PUCPR).

## Prints do protótipo e sobras de página (01/01/2027, sétima rodada)
Achado em 31/12/2026: `Pbe4a169` (Português, PDF do Objetivo) mostrava "11" no meio do print. Causa: o `meio.py` só lê os prints das provas completas (campo `print`); os do protótipo, sem esse campo, nunca tinham passado pela busca do número no meio. Procurando em todos:
1. `python3 app/scripts/numero-print/prototipo.py app --acha proto.json`, olhar e `--junta proto.json`: acha o número pelo desenho de cada coleção antiga (número grande com traço do Objetivo, etiqueta laranja e "27." da São Camilo, "QUESTÃO 173" do ENEM). 217 prints.
2. Sete prints de prova completa que a leitura não pegou: PUC-Rio 2027 nº 45 a 48 e UEG (Medicina 2025-2 nº 5, Medicina 2026-1 nº 5, 2026-1 nº 12). Achados comparando com o texto do PDF (`prova.json`, campo `texto`: o número numa linha só, depois de 12 palavras ou mais). Dos 298 avisos desse cruzamento, vistos um a um, só estes eram verdadeiros.
3. Sobras de página, acertadas à mão no `acertos.json` (351 prints): número da folha no meio (PUC Minas, 23) e no alto (UEG 2023-1, 7); beirada da caixa da questão seguinte no pé (PUC Minas, 47); caixa de rascunho vazia (UVA 2026-1, 13); título da matéria seguinte (UFJF 2026, URCA 2024-2, PUC-SP 2024); selo, logotipo ou risco no pé (Santa Casa 2022, UERJ 2023 e 2024-2, UEMA, UFJF 2025, Unespar, Fatec 2025-2, Unitins, UnirG); barra do cabeçalho (UFSM); rodapé do Objetivo com página em branco (9 de Matemática); tracinho, barra e risco em pé que eram moldura do número (UERJ 2020-1 e 2022, 120; UERJ 2023, 11; UFJF 2026, 10); pedaço do logotipo no pé (UEG Medicina 2026-1, 5); caixa da questão seguinte (CMMG 2024-2, 3); faixas "Língua Inglesa" e "Redação" (CEDERJ 2020-1 nº 57 a 60) e "Linguagens Inglês" (UERJ 2020-1, 2024-1 e 2024-2, 14); tampa velha que escondia dois nomes do texto depois de o print ser refeito (UFT 2022-1 nº 8).
   Regra: o risco fino de margem a margem entre o texto de apoio e a pergunta é da prova e fica; barra ou tracinho que era moldura do número sai.
4. Prints refeitos: do PDF, 2 com a figura cortada e colada torta (UEG) e 4 do protótipo; da própria imagem, 2 com a segunda linha do texto cortada e repetida na emenda (UEMA 2026 nº 4 e 5). Lista em `docs/provas/prints-refeitos.md`.
5. `acertos.json` igualado ao mapa em 6 prints que já tinham sido refeitos: um `--junta` traria de volta os cortes velhos.

Cinco buscas novas que valem repetir quando entrar prova: **figura rasgada** (vão branco com a mesma tinta dos dois lados, depois de procurar o deslocamento: nos dois casos da UEG, 98% e 100% de tinta igual), **bloco pequeno sozinho** perto do meio ou do canto (número da folha) e **último bloco do print separado por um vão maior que os outros** (sobra do pé); **tinta encostada na beira do print** nos quatro lados, e barra cheia no quarto de baixo; **linha repetida na emenda** (o fim de uma linha igual ao começo da seguinte). Nos prints no ar, figura rasgada só havia nas duas da UEG, e linha repetida, nas duas da UEMA. Corte do pé calculado por programa engoliu a alternativa e) em 2 de 12 tentativas, e duas tampas do lado comeram letras: todo corte novo se olha antes de gravar. O `confere_tampas.py` agora avisa (LADO) quando a beira da tampa do lado passa no meio de uma letra, e mede também os prints do protótipo.

Print refeito pede tampa nova: a medida do mapa é fração da imagem, e a velha cai em outro lugar.

O teste `numeroNoMapa.test.ts` recusa print novo que não passou pelo mapa; os 17 sem número nenhum, vistos a olho, estão listados nele. Ficam para outra rodada: a caixa de instrução da CMMG, partida em duas na montagem, e prints de coluna única com metade da folha em branco (Unioeste 2021).
