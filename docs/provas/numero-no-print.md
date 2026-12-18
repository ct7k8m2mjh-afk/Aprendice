# Número da questão no print (dono, 07/12/2026)

"O número da questão aparece apenas nos simulados da prova inteira; nas questões feitas a partir da aba Matérias não aparece no print o número da questão."

Como foi feito (refazer quando entrarem provas novas):
1. `python3 app/scripts/numero-print/ocr.py app <saida.jsonl>` — lê com o Tesseract (português) o topo de cada print do banco (precisa de `apt-get install -y tesseract-ocr tesseract-ocr-por` e `pip install pytesseract`). Retoma de onde parou.
2. `python3 app/scripts/numero-print/classifica.py app <saida.jsonl> app/conteudo-fonte/provas/numero-print.json` — decide corte do cabeçalho ("QUESTÃO 12" numa linha só) ou tampa sobre o número ("12. Leia…"), com a cor do fundo. Só age com a palavra "questão" no singular no começo da linha, com a faixa da matéria em maiúsculas ("QUESTÕES DE 16 A 30") ou com o número no começo da 1ª linha; nunca dentro de instrução ("responda às questões 9 e 10"). UERJ e 3 prints irregulares ficam de fora (lista no script).
3. `python3 app/scripts/numero-print/folha.py app <mapa.json> <pasta> [n por prova]` — folhas de conferência (área escondida em vermelho). Conferir com revisor separado e checar que nenhuma palavra do enunciado fica acima do corte ou sob a tampa.
4. O `converte.py` leva o mapa ao banco (`np`); o site esconde fora do simulado (`ImgPrint`).

Resultado em 07/12/2026: 26.984 prints lidos; 6.940 cortes e 9.569 tampas; 10.475 sem número detectado (ficam como estão).
