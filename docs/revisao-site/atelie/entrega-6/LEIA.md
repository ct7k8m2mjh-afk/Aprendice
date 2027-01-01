# Entrega 6 do Ateliê: a nota sugerida vale pelo que a pista pede (31/12/2026)

Nos slides da revisão, o aluno completa uma frase e o site sugere a nota (Lembrei, Quase ou Não lembrei). A conta era a proporção das palavras da resposta que ele escreveu. Dois erros vinham dela:

1. **Resposta curta e certa recebia "Não lembrei".** "RNA", para "RNA, pelos poros; o DNA fica dentro", eram 1 palavra em 6. Achado pelos professores que leram as frases de Biologia.
2. **Resposta errada com uma palavra trocada recebia "Lembrei".** "Pouca síntese de proteína", para "muita síntese de proteína". Apareceu na medida abaixo.

## A regra nova (`app/src/logica/notaFrase.ts`)

- **Lembrei:** o núcleo da resposta está lá (a primeira afirmação, sem o complemento), sem palavra estranha, trocada de lugar ou negada. Os itens de uma lista valem em qualquer ordem; numa lista de quatro ou mais, pode faltar um.
- **Quase:** veio uma parte, ou há palavra que o site não reconhece.
- **Não lembrei:** quase nada da resposta.
- Erro de digitação vale como no flashcard (`grafia.ts`), mas palavra vizinha não: "fosfolipideo" vale, "menoridade" não vale por "maioridade". Para isso a tela passa à regra as palavras do tema.
- Número e fórmula contam inteiros: 25% não é 0,25%, "E=h·f" é "E = h · f".
- Repetir a pista, começar com "R:" e escrever sem acento não atrapalham.

É só a sugestão: a nota continua sendo do aluno. Nada muda no visual nem no formato do progresso.

## A medida

Professores independentes, sem ver a conta do site, escreveram respostas de aluno e deram a nota de cada uma (`respostas-de-aluno.json`). O primeiro conjunto (304 frases, 1.824 respostas) serviu para fazer a regra. Um revisor independente tentou quebrá-la com outras 99 frases, e a regra foi corrigida. O conjunto final (140 frases, 840 respostas) foi escrito depois, com a regra já fechada: é o número que vale.

| | Conjunto final, antes | Conjunto final, agora | Primeiro conjunto, antes | Primeiro conjunto, agora |
|---|---|---|---|---|
| Errada que recebe "Lembrei" | 87 de 420 | 6 | 159 de 911 | 3 |
| Curta e certa que recebe "Lembrei" | 20 de 140 | 51 | 54 de 304 | 119 |
| Curta e certa que recebe "Não lembrei" | 72 de 140 | 30 | 131 de 304 | 63 |

Nas 2.184 frases dos slides:

| | Antes | Agora |
|---|---|---|
| A resposta do slide, inteira ou com a pista na frente, é "Lembrei" | 2.184 | 2.184 |
| Só a primeira afirmação da resposta é "Lembrei" | 1.578 | 2.183 |
| "Não" posto na frente da resposta ainda dá "Lembrei" (1.728) | 21 | 0 |
| Resposta de outra frase do mesmo conteúdo dá "Lembrei" (12.246 pares) | 185 | 30 |

Os 30 que restam são quase todos a mesma resposta repetida em dois slides ("mais agudo; afastamento: mais grave"). A frase de outro slide do mesmo conteúdo que traz só uma parte passou a dar "Quase" mais vezes (538 para 901).

## O que esta conta não resolve

- **Resposta certa com outras palavras** ("quando forma os gametas", para "na meiose"): cerca de três em cada quatro recebem "Não lembrei" (106 de 140; antes, 115). Comparar palavras não alcança isso.
- **Troca só no segundo fato, ou "só" por "também"**: ainda passa às vezes.
- **"Na fase S", para "na interfase, antes da divisão"**: nenhuma palavra em comum.
- Os professores anotaram frases com pista aberta demais ("Hemólise:", "Lamarck:"), em que outra resposta também é certa. A lista está em `pistas-abertas.md`.

Testes: `notaFrase.test.ts` (os exemplos, todos os slides e o piso da medida) e `revisaoSlides.test.ts`.
