# As letras do site, cada uma com um papel (`letras-fixas`, 31/12/2026)

## O mapa (9 papéis, 5 letras)
| Papel | Letra e tamanho | Hoje |
|---|---|---|
| Nome da matéria | Dancing Script | igual |
| Título grande (abre a aba) | Inter Tight, 88 no "Flashcards" (tamanho escolhido pelo dono) e 52 nos outros | 4 tamanhos: 88, 76, 62 e 52 |
| Título da página | Inter Tight 800, 32 | 5 tamanhos: 36, 32, 30, 28 e 24 |
| Título da explicação | Inter Tight 800, 28; frase com mais de 48 letras, 23. Janela com até 760 px de altura: 22 e 18 | Inter Tight e Familjen |
| Título do bloco ("Por que eu errei", "Exemplo", "Meus dados") | Inter Tight 700, 18 (16 na janela baixa) | Inter Tight e Familjen |
| Explicação | Livro Escolar, 17 (16 na correção, na janela baixa), sempre na tinta | Livro Escolar, Literata e Familjen |
| Enunciado e alternativas em texto | A: Familjen 16. B: Livro Escolar 16 | Familjen 16 (no caderno, Livro Escolar) |
| Conta | Caveat | igual |
| Botões, menus e rótulos | Familjen, 16 e 14; 12 só nos dias do gráfico | Familjen, 23 tamanhos, de 9,6 a 37 |

A opção C (título da explicação em Livro Escolar) saiu antes de ir à página: o dono já tinha dito "Fica com a mesma fonte".

Saem a Literata e a DM Sans (esta, só no login, que não aparece nas telas da proposta).

Correção da tabela da tarefa: a conta não tem duas letras. A Kalam entra só no "L" e no "π", que a Caveat não tem bons; o resto é Caveat.

Fora do mapa, de propósito: números grandes de progresso (0, 73, 44), a pergunta do flashcard (Inter Tight, 42, já aprovada), os nomes dentro dos desenhos e o logo.

## Referências
| De onde | Letra e degraus, medidos na página |
|---|---|
| `openstax.jpg`, https://openstax.org/books/college-algebra-2e/pages/2-2-linear-equations-in-one-variable (livro de matemática) | uma letra; título 32, título da explicação 24, texto e menu 16 |
| `mathigon.jpg`, https://mathigon.org/course/triangles/introduction (curso) | uma letra; título 40, texto e menu 18 |
| `brilliant.jpg`, https://brilliant.org/wiki/linear-equations/ (curso) | uma letra; 30, 24, 20 e 16 |
| Livro Bianchini e apostila do Anglo, `docs/revisao/mat/cenas/referencias/letra-titulos/` | título numa letra lisa ou de letreiro, texto em letra de livro |

O que ensinaram: poucos degraus, sempre os mesmos; e, no livro brasileiro, o que chama é uma letra e o que se lê é outra. As fotos são de terceiros: ficam só aqui.

## Provas
- **Medida:** 41 telas hoje; 22 telas em cada opção, 1440 x 900 claro. Nenhuma Literata nem DM Sans nas opções. Ainda sobram tamanhos fora do mapa em cantos que esta prova não cobre (12, 13,5, 15): entram na aplicação.
- **Dois avaliadores de fora**, sem saber qual era qual, com o caderno e a questão corrigida. "Parece o mesmo produto?": B 8,5 e 8,5; A 7 e 7; C 7 e 6; hoje 4 e 4. Os dois puseram B, A, C e hoje, nessa ordem. Acharam título da explicação, explicação e enunciado em todas; na tela da questão, ficaram em dúvida sobre qual é o título, em todas, inclusive na de hoje.
- **Depois da prova** mudaram: a pergunta do exemplo e a frase forte do "Cuidado" seguem o papel delas; enunciado de volta a 16, para as cinco alternativas caberem; na C, frase longa em 21. Não foi refeita.
- **Janelas:** caderno e questão corrigida vistos em 1366 x 657 e 1280 x 720; escuro, na questão corrigida.

- **A pegadinha cabe junto da resposta?** 60 questões (10 de cada: Mat, Bio, Quí, Por, His, Fís), respondidas errado, em 1366 x 657. A pegadinha nunca vai para outra parte: ela é da mesma peça da resposta. Mas a peça pode ser maior que a parte, e aí é preciso rolar para ler o fim: hoje em 22 das 60; na A e na B, em 14. Sem a medida da janela baixa, seriam 31. Programa: `partes.cjs`.

## Para aplicar a escolhida
Uma variável por papel em `base.css`; as telas passam a usar só elas; um teste falha com letra ou tamanho fora do mapa; medir as 283 páginas do caderno. `gera.py` tem as regras de cada opção, `mede.cjs` abre as telas de `telas.cjs`, injeta a opção e lista letra, tamanho e peso; `mapa.cjs` faz a folha. Os caminhos precisam ser acertados.
