# folha-caderno: a folha escrita em cima da pauta

Pedido do dono (página, `titulo-caderno`, 31/12/2026): "Veja que tem um espaco sobrando nas ultimas linhas. Você desperdiçaria linhas de um caderno se fosse um humano? Nao." Tarefa: `docs/coordenacao/tarefas/folha-caderno.md`, com os seis consertos pedidos na amostra de 10 páginas.
**Quem põe na página é a coordenação, depois de `titulo-caderno-3`. Não juntar ao site antes do Aprovo.** Ramo `folha-caderno`.

Linha para o fim de `const P` (fotos `fcA-*` e `fcD-*` desta pasta, em `img/`):

```json
{"id": "folha-caderno", "grupo": "Revisão de Matemática: caderno", "titulo": "Tudo escrito em cima da linha", "texto": "Hoje o texto e as contas flutuam entre as linhas. Agora tudo assenta na pauta, os passos ganham uma linha entre eles e a folha usa o espaço que sobrava.", "antes": "fcA", "depois": "fcD", "rotA": "No ar hoje", "rotD": "Na linha", "telas": [["pc", "Caderno"], ["conta", "Conta com cinco passos"], ["tabela", "Tabela e desenho"], ["raiz", "Contas com raiz"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Referência: como se organizam as linhas e a conta num caderno de verdade? · cadernos de professora, guia de universidade e a pesquisa da coordenação, fotos abertas por mim · passos em linhas seguidas e resultado marcado, blocos com uma linha vazia: https://mathequalslove.net/adding-and-subtracting-polynomials-notes/ ; uma linha vazia entre passos, número na margem e iguais na mesma coluna: https://www.colorado.edu/amath/appm-homework-style-guide ; título, caixa com a pauta passando por trás: https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg

Recomendo juntar por cima de `titulo-caderno-3`: os dois mexem na folha da esquerda. Na junção, rodar de novo `titulo_maior.cjs`, porque o desenho cresce.

## O que muda
- **Uma linha por linha.** Texto, passo, conta e tabela ocupam linhas inteiras; a fração ocupa duas, com o traço em cima da pauta.
- **Exemplo.** Uma linha vazia depois do título, do enunciado e de cada passo; o motivo na altura da conta; igual embaixo de igual só dentro do passo, a no máximo 48 px da margem.
- **Caixas.** A cor deixa a pauta aparecer, e a borda fica sempre a 10 px da tinta, em cima e embaixo.
- **Desenho.** Cresce até 40% com o que sobra; a letra de dentro não muda de tamanho.
- **Folha cheia** (quase sempre na janela de notebook): apertar tudo na pauta ficou pior de ler que hoje (primeira volta do revisor). Então o exemplo vira um cartão colado por cima da pauta, com linhas próprias e o mesmo espaço depois do enunciado e entre todos os passos, o maior que couber; a tabela da regra, a mesma coisa. Se ainda faltar, o subtítulo entra na linha do texto e, em último caso, a resposta grande diminui, como já acontece hoje. É diferente da ordem de aperto da tarefa, e por isso.
- **Não muda:** o tamanho das letras da folha, os textos, a ordem, as cores. Só na janela de notebook, os nomes de dentro do desenho acompanham o tamanho dele, como já era (em 20 páginas sobem mais de 2 px).

## Medido nas 283 páginas
| | 1440 x 900 | 1366 x 657 | 1280 x 720 |
|---|---|---|---|
| Textos que assentam na linha (fora os cartões, que têm linhas próprias) | 5948 de 5950 | 4298 de 4299 | 5570 de 5576 |
| Caixas com a borda entre 10 e 14 px da tinta (909) | todas | todas | todas |
| Letra, ou traço de raiz, que encosta na linha de cima | 0 | 0 | 0 |
| Folha que passa do pé | 0 | 0 | 0 |
| Linhas vazias no pé, esquerda e direita | 3,6 e 3,4 | 0,4 e 0,4 | 1,0 e 1,6 |
| Desenhos que cresceram · diminuíram | 259 · 0 | 181 · 5 (até 9%) | 253 · 2 (até 6%) |

Os que diminuíram: M11.1-2, M10.5-3, G30-2, M01.4-3, M02.4-1 (1366); G12-3, M09.5-2 (1280). A linha da tabela deles passou a caber inteira na pauta.

Conferidor do livro, 7 janelas: 1981 telas, nenhum defeito.

Medem: `ferramentas/visual/pauta.cjs` e `caixas.cjs`; `app/scripts/confere_folhas.cjs` foi adaptado à pauta nova.
**A página que o dono citou (M02.2):** à esquerda, o pé continua com linhas vazias em 1440, porque a cena dos pedreiros tem tamanho próprio e não cresce. Quem ocupa esse espaço é o título em duas linhas (`titulo-caderno-3`).
**Não fiz:** o bilhete e as contas de dentro dos desenhos continuam fora da pauta (são do desenho).
