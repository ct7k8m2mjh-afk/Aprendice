# folha-caderno: a folha escrita em cima da pauta

Pedido do dono (página, `titulo-caderno`, 31/12/2026): "Veja que tem um espaco sobrando nas ultimas linhas. Você desperdiçaria linhas de um caderno se fosse um humano? Nao." Tarefa: `docs/coordenacao/tarefas/folha-caderno.md`, com os seis consertos pedidos na amostra de 10 páginas.
**Quem põe na página é a coordenação, depois de `titulo-caderno-3`. Não juntar ao site antes do Aprovo.** Ramo `folha-caderno`.

Linha para o fim de `const P` (fotos `fcA-*` e `fcD-*` desta pasta, em `img/`):

```json
{"id": "folha-caderno", "grupo": "Revisão de Matemática: caderno", "titulo": "Tudo escrito em cima da linha", "texto": "Hoje o texto e as contas flutuam entre as linhas. Agora tudo assenta na pauta, os passos ganham uma linha entre eles e a folha usa o espaço que sobrava.", "antes": "fcA", "depois": "fcD", "rotA": "No ar hoje", "rotD": "Na linha", "telas": [["pc", "Caderno"], ["conta", "Conta com cinco passos"], ["tabela", "Tabela e desenho"], ["raiz", "Contas com raiz"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Referência: como se organizam as linhas e a conta num caderno de verdade? · cadernos de professora, guia de universidade e a pesquisa da coordenação, fotos abertas por mim · passos em linhas seguidas e resultado marcado, blocos com uma linha vazia: https://mathequalslove.net/adding-and-subtracting-polynomials-notes/ ; uma linha vazia entre passos, número na margem e iguais na mesma coluna: https://www.colorado.edu/amath/appm-homework-style-guide ; título, caixa com a pauta passando por trás: https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg

## O que muda
- **Uma linha por linha.** Texto, passo, conta e tabela ocupam linhas inteiras; a fração ocupa duas, com o traço em cima da pauta.
- **Exemplo.** Uma linha vazia depois do título, do enunciado e de cada passo; o motivo na altura da conta; igual embaixo de igual só dentro do passo, a no máximo 48 px da margem.
- **Caixas.** A cor deixa a pauta aparecer, e a borda fica sempre a 10 px da tinta, em cima e embaixo.
- **Desenho.** Cresce até 40% com o que sobra; a letra de dentro não muda de tamanho.
- **Folha cheia** (janela de notebook), nesta ordem, só até caber: a linha do enunciado, a dos passos (entra um risco fino), o subtítulo na linha do texto, e a tabela vira um cartão colado, com linhas próprias e iguais.
- **Não muda:** o tamanho das letras, os textos, a ordem, as cores.

## Medido nas 283 páginas
NUMEROS

Medem: `ferramentas/visual/pauta.cjs` e `caixas.cjs`; `app/scripts/confere_folhas.cjs` foi adaptado à pauta nova.
**Não fiz:** o bilhete e as contas de dentro dos desenhos continuam fora da pauta (são do desenho).
