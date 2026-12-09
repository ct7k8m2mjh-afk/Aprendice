# ini-3-prova-proxima

- Grupo: Início
- Título: Abrir na prova mais próxima
- Texto: Ao abrir o Início, o cartão de provas já mostra a prova que chega primeiro, pela data que o aluno informou ou pela data oficial. Sem nenhuma data, continua abrindo a primeira prova escolhida.
- Situação mostrada (1440×900, claro e escuro): aluno com ENEM, Fuvest e Unicamp (nessa ordem), que informou a data da Unicamp (10 de janeiro). Antes abre no ENEM (cerca de 48 semanas); depois abre na Unicamp (cerca de 5 semanas). A Fuvest (6 de dez.) já passou e não conta.
- Rótulos: antes = "No ar"; depois = "Proposta".
- A ordem das abas não muda; clicar em outra aba continua igual.
- Código: `mudanca.patch` (Inicio.tsx: `provaMaisProxima`; teste novo `provaMaisProxima.test.ts`). Não está na branch do site.
- Conferido por dentro: 1280, 768 e 390, claro e escuro, sem rolagem lateral nem erro no console.
- Revisor independente (revisor-design): nada mais da tela muda (0 pixels contra o site no ar com a aba Unicamp clicada); teclado e leitor de tela certos; acessibilidade sem problema. Defeito achado e corrigido: no celular, com muitas provas, a aba aberta ficava fora da faixa; agora a faixa rola só para o lado até ela (computador sem diferença: 0 pixels). Também recalcula a aba se o perfil chegar depois, enquanto o aluno não escolheu outra.
