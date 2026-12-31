# Entrega 3 do Ateliê: a frase para lembrar, nos slides da revisão (31/12/2026)

1. **O número da tecla cobria a palavra.** No slide com foto, a caixa da frase é estreita e o "1", preso no canto do botão, ficava em cima de "Não lembrei" (15 px em 1366, 9 px em 1440). Em 1280, "Não lembrei" quebrava em duas linhas e o "3" cobria "Lembrei". Agora o número fica ao lado da palavra, na mesma linha: 6 px de folga em 1280, 1366 e 1440. Imagens em `telas/`.
2. **Pergunta com uma palavra só.** 37 das 2.184 frases saíam como "Filosofia ___" ou "Elemento ___", que têm muitas respostas. A pista vai até a primeira pausa da frase ("Preconceito é ideia; ___"), para no verbo quando o resto é uma negação ("Filosofia é ___", resposta "busca, não posse") ou ganha a palavra seguinte ("Livre-arbítrio ≠ ___"). Nenhum texto mudou, só o ponto do corte. O teste lê todos os slides e não deixa voltar.
3. **O teclado perdia o lugar.** Depois do Enter, o foco voltava ao começo da página: eram 24 toques de Tab até os botões. Agora vai para as notas, depois para o slide, e no passo 3 passa sozinho para o campo da linha seguinte (o código já queria isso, mas o campo estava montado antes). Na tela, nada muda. Tecla ainda segurada da linha anterior não escreve, não confere e não encerra a revisão.
4. **Resposta curta e certa saía como "Quase".** Em "Filosofia é ___", quem escrevia "busca" recebia a sugestão "Quase", porque a conta incluía o "não posse" do fim. O contraste do fim não conta mais contra ele. É só a sugestão: a nota continua sendo do aluno.

Revisor independente, duas passadas: ele achou as frases com "não", a tecla segurada e o "Quase", acertados aqui. Detalhe que fica: em 1280, no slide com foto, os três botões têm larguras diferentes (129, 92 e 99 px), porque iguais não caberiam sem quebrar a palavra.

Nenhuma letra, cor ou tamanho mudou.

Prova do borrão (`telas/borrao-1366.jpg`), em ordem de prioridade: 1. o título; 2. a caixa com a frase certa; 3. as três notas, agora inteiras; 4. o texto de apoio. A foto pesa ao lado, como já era.
