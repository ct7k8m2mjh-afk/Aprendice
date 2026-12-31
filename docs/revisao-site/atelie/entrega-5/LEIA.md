# Entrega 5 do Ateliê: a nota sugerida na frase para completar (31/12/2026)

Nos slides da revisão, o aluno completa uma frase e o site sugere a nota (Lembrei, Quase ou Não lembrei). A sugestão errava em dois casos:

1. **Singular e plural contavam como palavras diferentes.** "Não tem célula", para "não é formado por células", saía como "Quase". Agora sai "Lembrei".
2. **Quem escrevia o contrário recebia "Lembrei".** "É formado por células", para "não é formado por células", agora sai "Quase", e o aluno compara com a resposta.

Vale a afirmação principal: quem escreve a resposta certa e acrescenta um contraste ("vem de outra célula, não do nada") continua com "Lembrei", e o "não" que já está na pista pode ser repetido.

É só a sugestão: a nota continua sendo do aluno. Nada muda na tela nem no formato do progresso.

Conferido nos 1.167 slides que pedem uma frase: a resposta como está no slide, com ou sem a pista na frente, sempre sai como "Lembrei", e nenhuma dessas respostas perdeu a nota que tinha. Testes em `revisaoSlides.test.ts`.

Separado da proposta `slide-sem-olhar-2` a pedido da coordenação: correção de erro não espera o Aprovo do texto que some.
