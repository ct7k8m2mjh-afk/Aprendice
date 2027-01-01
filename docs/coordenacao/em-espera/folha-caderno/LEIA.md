# folha-caderno: a folha escrita em cima da pauta

Pedido do dono (página, `titulo-caderno`, 31/12/2026): "Veja que tem um espaco sobrando nas ultimas linhas. Você desperdiçaria linhas de um caderno se fosse um humano? Nao." Tarefa: `docs/coordenacao/tarefas/folha-caderno.md`, com os seis consertos pedidos na amostra de 10 páginas.
**Quem põe na página é a coordenação, depois de `titulo-caderno-3`. Não juntar ao site antes do Aprovo.** Ramo `folha-caderno`.

Linha para o fim de `const P` (fotos `fcA-*` e `fcD-*` desta pasta, em `img/`):

```json
{"id": "folha-caderno", "grupo": "Revisão de Matemática: caderno", "titulo": "Tudo escrito em cima da linha", "texto": "Hoje o texto e as contas flutuam entre as linhas. Agora tudo assenta na pauta, os passos ganham uma linha entre eles e a folha usa o espaço que sobrava.", "antes": "fcA", "depois": "fcD", "rotA": "No ar hoje", "rotD": "Na linha", "telas": [["pc", "Caderno"], ["conta", "Conta com cinco passos"], ["tabela", "Tabela e desenho"], ["raiz", "Contas com raiz"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Referência: como se organizam as linhas e a conta num caderno de verdade? · cadernos de professora, guia de universidade e a pesquisa da coordenação, fotos abertas por mim · passos em linhas seguidas e resultado marcado, blocos com uma linha vazia: https://mathequalslove.net/adding-and-subtracting-polynomials-notes/ ; uma linha vazia entre passos, número na margem e iguais na mesma coluna: https://www.colorado.edu/amath/appm-homework-style-guide ; título, caixa com a pauta passando por trás: https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg

Recomendo juntar por cima de `titulo-caderno-3`: os dois mexem na folha da esquerda. Na junção, rodar de novo `titulo_maior.cjs`, porque o desenho cresce. Rodar também o borrão (hoje a regra, 50, é maior que o título, 35, em M09.4; quem resolve é o título) e virar a folha em algumas páginas, porque os dois mexem na esquerda.

## O que muda
- **Uma linha por linha.** Texto, passo, conta e tabela ocupam linhas inteiras; a fração ocupa duas, com o traço em cima da pauta.
- **Exemplo.** Uma linha vazia depois do título, do enunciado e de cada passo; o motivo na altura da conta; igual embaixo de igual só dentro do passo, a no máximo 48 px da margem.
- **Caixas.** A cor deixa a pauta aparecer, e a borda fica sempre a 10 px da tinta, em cima e embaixo.
- **Desenho.** Cresce até 40% com o que sobra; a letra de dentro fica quase igual (até 1 px em 1280). O nome escrito em cima de uma linha de medida, de seta ou de lado continua no mesmo ponto dela, e a linha abre um vão para ele; o desenho não cresce se isso levar um nome para cima de uma linha ou colar duas formas.
- **Folha cheia** (quase sempre na janela de notebook): apertar tudo na pauta ficou pior de ler que hoje (primeira volta do revisor). Então o exemplo vira um cartão colado por cima da pauta, com linhas próprias e o mesmo espaço depois do enunciado e entre todos os passos, o maior que couber; a tabela da regra, a mesma coisa. Se ainda faltar, o subtítulo entra na linha do texto e, em último caso, a resposta grande diminui, como já acontece hoje. É diferente da ordem de aperto da tarefa, e por isso.
- **Não muda:** o tamanho das letras da folha (fora as folhas mais cheias do notebook, listadas abaixo), os textos, a ordem, as cores. Só na janela de notebook, os nomes de dentro do desenho acompanham o tamanho dele, como já era (em 20 páginas sobem mais de 2 px).

## Medido nas 283 páginas
| | 1440 x 900 | 1366 x 657 | 1280 x 720 |
|---|---|---|---|
| Textos que assentam na linha (fora os cartões, que têm linhas próprias) | 5948 de 5950 | 4190 de 4191 | 5527 de 5533 |
| Caixas com a borda entre 10 e 14 px da tinta (909) | todas | todas | todas |
| Letra, traço de raiz ou risco verde que encosta na linha vizinha | 0 | 0 | 0 |
| Página que muda conforme o caminho (virar a folha, ida e volta, redimensionar; 2777 chegadas) | 0 | 0 | 0 |
| Nome do desenho que corta ou encosta numa linha, hoje: 134, 176 e 172; passou a encostar | 0 | 0 | 0 |
| Folha que passa do pé | 0 | 0 | 0 |
| Linhas vazias no pé, esquerda e direita | 3,6 e 3,4 | 0,4 e 0,4 | 1,0 e 1,6 |
| Desenhos que cresceram · diminuíram | 256 · 0 | 181 · 2 (7%) | 248 · 2 (até 6%) |

Os que diminuíram no tamanho: G30-2 (mesma largura, 14% mais baixo) e M01.4-3 (7%) em 1366; G12-3 (6%) e M09.5-2 (3%) em 1280. Outros 19 em 1366 e G07-3 e M02.3-1 em 1280 ficam mais largos e um pouco mais baixos; os que mais baixam são G06-3 (16% mais baixo, 18% mais largo), M06.4-1 (12% e 24%) e, em 1280, G07-3 (11% e 12%).

Como cada folha da direita ficou na janela de notebook (1366), das 283: 143 na pauta; 113 com o exemplo em cartão, sem mais nada; 27 também com o subtítulo dentro da linha do texto. Dessas, 10 com a resposta grande menor (G01-1, G07-1, G08-2, G09-2, G27-3, G28-2, G31-1, M04.1-2, M05.2-1, M06.4-1). Hoje são 9. Em cinco delas (G01-1, G08-2, G09-2, G28-2, G31-1) a conta também fica menor que hoje, de 24,7 para 21,8 px; em outras quatro ela aumenta. Em 1440 e 1280, nenhuma diminui a resposta.

Conferidor do livro, 7 janelas: 1981 telas, nenhum defeito.

Medem: `ferramentas/visual/pauta.cjs` e `caixas.cjs`; `app/scripts/confere_folhas.cjs` foi adaptado à pauta nova.
**A página que o dono citou (M02.2):** à esquerda, o pé continua com linhas vazias em 1440, porque a cena dos pedreiros tem tamanho próprio e não cresce. Quem ocupa esse espaço é o título em duas linhas (`titulo-caderno-3`).
**Não fiz:** o bilhete e as contas de dentro dos desenhos continuam fora da pauta (são do desenho).
