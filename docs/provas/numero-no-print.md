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

Campos novos do mapa: `pw`/`ph` (corte do pé), `e`/`d` (faixa coberta nos lados), todos em fração do print; quando o traço lateral ocupa só parte da altura, `e`/`d` vêm como [largura, começo, fim], para a tampa não cobrir a letra da alternativa na outra parte (URCA). `cw`/`ch` e `m` podem vir juntos.

Resultado: 23.133 prints no mapa (14.111 cortes e 8.942 tampas; 4.080 com traço na beira tratado). Uns 240 prints soltos foram resolvidos um a um. Saíram 6 tampas da UFT que escondiam o número dentro da instrução ("QUESTÕES de 01 a 03"). Conferidos a olho cerca de 2.300 prints. Continuam aparecendo: o número dentro da instrução e o número no meio do print de texto compartilhado (menos UERJ e UNICENTRO, onde ele também some).
