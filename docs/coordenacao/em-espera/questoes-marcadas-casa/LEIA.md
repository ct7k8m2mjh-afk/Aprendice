# questoes-marcadas-casa: onde ficam as questões marcadas em "Revisar depois"

Hoje o aluno marca a questão e não há nenhum caminho na tela até ela. Ordem do dono (07/12/2026): "NAO VAI TER QUESTOES NA ABA REVISAO." Por isso a lista precisa de outro lugar.
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.**

Referência: como o estudante marca uma questão para rever e a encontra de novo no livro, no caderno e nos sites de questões? · papelaria (fotos de fita em livro), sites de questões e a prova digital do SAT, 21st · a fita fica colada na página, com a parte clara por cima do papel, e a ponta colorida para fora, em tons da mesma cor, uma embaixo da outra https://www.clothandpaper.com/blogs/news/how-to-use-c-p-matchstick-spotlight-page-flags
- No Gran Cursos, a marcada se acha num lugar só, "Meus Marcadores", e sai do caderno quando o aluno acerta sem dúvida (tirei: um lugar só, e quem tira a marca é o aluno) https://blog.grancursosonline.com.br/caderno-de-questoes-personalizado/
- Na prova digital do SAT, o marcador fica na questão e um menu mostra as marcadas e leva a qualquer uma (tirei: clicar na fita já abre a questão) https://bluebook.collegeboard.org/students/tools
- "Bookmark Toggle List": o marcador fica na própria linha e desliga ali (tirei: tirar a marca sem abrir a questão) https://21st.dev/@cnippet-dev/components/v-toggle-11

Linha para o fim de `const P` (fotos `qmA-*` e `qmD-*` desta pasta, em `img/`):

```json
{"id": "questoes-marcadas-casa", "grupo": "Página da matéria", "titulo": "Um lugar para as questões marcadas", "texto": "Hoje a questão marcada em \"Revisar depois\" some. Agora ela fica na página da matéria, como uma fita colada no livro, e um clique abre de novo.", "antes": "qmA", "depois": "qmD", "rotA": "No ar hoje", "rotD": "Com o lugar novo", "telas": [["pc", "Página da matéria"], ["marcar", "Ao marcar"], ["lista", "A lista"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Na tela "A lista", o "antes" é a lista antiga, que só abre para quem digita o endereço.

## Como funciona
- **Cliques até a lista:** um, da página da matéria; dois, de qualquer tela (a matéria no menu e a seta). Até uma das três últimas marcadas, o mesmo, direto na fita.
- **0 marcadas:** o bloco não aparece. **3:** três fitas. **Muitas** (fotos com 39): as três últimas e "39 para rever"; a lista separa pelo que houve da última vez.
- **Ao marcar:** hoje só muda a cor do ícone. Agora aparece ao lado, por 3 segundos, "Guardada na página de Matemática".
- **Na lista:** primeiro as que errou, depois as que faltam responder, por fim as que acertou. Em cada uma, a prova e o conteúdo (só depois de respondida, e nunca quando o nome dele entrega a resposta). Sem o nome do tema: em 35 questões ele é a própria resposta ("Iluminismo", "Guerra Fria"). O marcador tira a marca ali mesmo, e a linha fica até sair da tela, para poder voltar atrás.
- **Aberta pela lista**, a questão anda pelas marcadas ("1 de 3") e o Voltar retorna à lista.
- **Dados:** nada se perde. A marcação nova guarda também a data (`revEm`, opcional), para a última vir primeiro; as antigas ficam no fim.
- **Endereço antigo** (`/revisao?aba=marcadas`): leva à matéria com mais marcadas; sem nenhuma, às matérias.
- **Prioridade:** 1º "Questões marcadas", 2º quantas há para rever, 3º qual prova. Borrão: `borrao.jpg`.
