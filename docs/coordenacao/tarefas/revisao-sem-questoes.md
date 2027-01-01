# Tarefa: a aba Revisão sem questões (Designer da revisão)

Da coordenação geral, 31/12/2026. Começa depois da resposta de `titulo-caderno`.

**Ele disse (07/12/2026):**
- "NAO VAI TER QUESTOES NA ABA REVISAO. ISSO. COLOQUE ISSO COMO REGRA"
- "NA ABA REVISAO TERA APENAS O CONTEUDO TEORICO E FLASH CARDS PARA AJUDAR NA MEMORIZACAO DOS CONTEUDOS"
- "AS questoes para revisar devem ficar no inicio e serem abertas diretamente da pagina do inicio. a ABA REVISAO tem outra funcionalidade e nao refazer questoes erradas."

**Leitura:** a ordem é dele e descreve a mudança. Não foi aplicada porque no mesmo dia ele parou a aba; em 13, 21 e 26/12 ele retomou a Revisão.

**Hoje:** `app/src/telas/Revisao.tsx` ainda responde por "Questões para revisar", "Questões marcadas", "Domínio" e "Próximos dias" (`?aba=`). O remendo antigo (`docs/revisao-site/atelie/pendente-revisao-so-teoria.patch`) não aplica mais: serve só de leitura.

**O que fazer:**
1. Listar por onde o aluno chega hoje a cada uma das quatro partes (links, busca, endereço digitado).
2. Ver onde cada uma já vive fora da Revisão: as vencidas, no Início ("Revisão de hoje"); os erros, no "Revise seus erros" da matéria.
3. O que já tem outro lugar sai da aba e o endereço antigo leva ao lugar novo: é ordem direta dele, vem como ENTREGA.
4. O que ficaria sem lugar nenhum (o provável é "Questões marcadas") não sai antes de ter casa: isso é desenho novo, vem como PROPOSTA.

**Não muda:** os cartazes, o livro, o tabuleiro, a revisão em slides, o "Confira" do livro (aprovado em 13/12/2026) e os dados do aluno: nenhuma marcação, erro ou data se perde.

**Pronto quando:** nenhuma questão abre a partir da aba Revisão; nenhum link ou resultado da busca cai em tela vazia; o aluno acha as marcadas em até dois cliques; o estado salvo de antes continua igual; conferido nas janelas do princípio 9.
