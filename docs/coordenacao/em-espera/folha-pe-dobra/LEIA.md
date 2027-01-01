# folha-pe-dobra: correção de erro (parte 1 de `tarefas/folha-caderno.md`)

Dois defeitos da folha do caderno, na Revisão. Não vai à página (dono, 30/12/2026: "Correcoes de erros nao precisa da minha aprovacao apenas da sua.").

| | antes | depois |
|---|---|---|
| Linhas 30 e 31 do pé direito apagadas, com toquinhos na borda | em toda página (é uma regra só de estilo) | em nenhuma das 12 páginas fotografadas, claro e escuro |
| Dobra que some entre as folhas (1366 x 657) | em toda página (é uma regra só de estilo) | em nenhuma das 12 páginas fotografadas, claro e escuro |

- O pé perdeu o fundo que tapava a pauta: as linhas vão até a borda e passam por trás do botão, como no papel. Em 1440 x 900, 1366 x 657 e 1280 x 720 o botão não muda de lugar; em janelas de outra altura ele anda até 12 px para a linha não cortar "Levar para a véspera" (`sobePe`, em `app/src/logica/folha.ts`, com teste em todas as alturas).
- A dobra passa a ter 1 px de tela em qualquer janela.
- Referência: por onde passa a pauta num caderno de verdade? Ela vai de borda a borda até a última linha, e o que se cola por cima não a apaga em volta: o quadro "key terms" de https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg, a folha de https://i.ytimg.com/vi/_kxhfNK4NxM/maxres3.jpg e a de https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg.
- Fotos: `antes-*.jpg` e `depois-*.jpg`, página dos pedreiros.
