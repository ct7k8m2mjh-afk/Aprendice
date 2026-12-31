# letras-fixas-2: o título é a maior letra do caderno

Na página de aprovação desde 31/12/2026, 20h52 UTC (ajustada às 21h02). **Sem resposta do dono: não juntar ao site.**

Pedido dele em `letras-fixas`: "Titulos que avisam o que o usuario ira estudar e que sinalizam os temas. Precisam ser os maiores no caderno e nenhum maior que eles. Aumente."

- **Título:** 58 px da folha (46,7 na tela em 1440 x 900; era 28,2). Comprido, diminui até 49; daí em diante, duas linhas. Não encolhe o desenho.
- **Regra e resposta:** até 90% do título da página (`--p1`). Os desenhos de M01.3, M06.3, M14.1 e M17.2 tinham letra maior e desceram.
- **Título novo nas três opções de letra:** `fz0` letras de hoje, `fz1` explicação de livro, `fz2` explicação e questão de livro. `antes-no-ar.jpg` é o de hoje.
- **Outros títulos de tema, medidos em 1440 x 900:** sumário 76 (o seguinte, 27), mapa do capítulo 44 (27), ficha do tabuleiro 38 (34). Já são os maiores do quadro deles.

Referências: livro do Telecurso e apostila do Anglo (`docs/revisao/mat/cenas/referencias/letra-titulos/`): o nome do assunto é a maior letra da página, e o Telecurso quebra o título em duas linhas, com espaço embaixo. No 21st, a seção da Prezi (https://21st.dev/community/sites?site=prezi.com&section=06-section) faz o mesmo em tela.

Confere: `ferramentas/visual/titulo_maior.cjs` (`MEDIDA=corpo` compara px; `FOLGA=1.09` exige folga).
Só `Caderno.tsx`, `folha.css` e os 4 desenhos têm o título novo. As letras das opções 2 e 3 ainda são só fotos (`docs/design/referencias/letras-fixas/gera.py`).
