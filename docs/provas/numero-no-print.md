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

Resultado: 20.117 prints no mapa (11.595 cortes e 8.522 tampas); tarjas vazias caíram de 1.366 para 109. Conferidas a olho as 4.865 faixas novas. Continuam aparecendo, por não serem o número da questão no topo: instrução ("responda às questões 29 e 30"), número no meio de print de texto compartilhado e a UERJ.

Traço que sobrava (22/12/2026): em 303 prints da Einstein e da UEA o corte parava em cima do traço colorido do cabeçalho, que ficava solto no topo da questão. `python3 app/scripts/numero-print/traco.py app --grava` desce o corte até o branco embaixo dele; rodar depois do passo 3 quando entrar prova nova dessas bancas.
