# Entrega 6 do Ateliê: a nota sugerida vale pelo que a pista pede (31/12/2026)

Nos slides da revisão, o aluno completa uma frase e o site sugere a nota (Lembrei, Quase ou Não lembrei). A conta era a proporção das palavras da resposta que ele escreveu. Dois erros vinham dela:

1. **Resposta curta e certa recebia "Não lembrei".** "RNA", para "RNA, pelos poros; o DNA fica dentro", eram 1 palavra em 6. Achado pelos professores que leram as frases de Biologia.
2. **Resposta errada com uma palavra trocada recebia "Lembrei".** "Pouca síntese de proteína", para "muita síntese de proteína". Apareceu na medida abaixo.

## A regra nova (`app/src/logica/notaFrase.ts`)

- **Lembrei:** o núcleo da resposta está lá (a primeira afirmação, sem o complemento), sem palavra estranha, sem a ordem trocada e sem dizer o contrário. Os itens de uma lista valem em qualquer ordem.
- **Quase:** veio uma parte do núcleo, ou a resposta tem palavra que o site não reconhece.
- **Não lembrei:** nada do núcleo.
- Erro de digitação vale como no flashcard (`grafia.ts`): "fosfolipideo" vale, "hipertônico" não vale por "hipotônico". Repetir a pista não atrapalha.

É só a sugestão: a nota continua sendo do aluno. Nada muda no visual nem no formato do progresso.

## A medida

Oito professores independentes, sem ver a conta do site, escreveram seis respostas de aluno para 304 frases e deram a nota de cada uma (`respostas-de-aluno.json`, 1.824 respostas). Metade serviu para ajustar a regra; a outra metade só foi aberta com a regra pronta.

| | Antes | Agora | Antes, só na metade guardada | Agora, só na metade guardada |
|---|---|---|---|---|
| Errada que recebe "Lembrei" (911) | 159 | 10 | 73 | 9 |
| Curta e certa que recebe "Lembrei" (304) | 54 | 126 | 29 | 59 |
| Curta e certa que recebe "Não lembrei" (304) | 131 | 63 | 67 | 32 |

Nas 2.184 frases dos slides:

| | Antes | Agora |
|---|---|---|
| A resposta do slide, inteira ou com a pista na frente, é "Lembrei" | 2.184 | 2.184 |
| Só a primeira afirmação da resposta é "Lembrei" | 1.578 | 2.183 |
| "Não" posto na frente da resposta ainda dá "Lembrei" (1.728) | 21 | 10 |
| Resposta de outra frase do mesmo conteúdo dá "Lembrei" (12.246 pares) | 185 | 38 |

Li as 37 que havia antes do último ajuste: quase todas são a mesma resposta repetida em dois slides ("mais agudo; afastamento: mais grave").

## O que esta conta não resolve

- **Resposta certa com outras palavras** ("quando forma os gametas", para "na meiose"): 218 de 304 recebem "Não lembrei" (antes, 245). Comparar palavras não alcança isso.
- **"Na fase S", para "Quando o DNA duplica: na interfase, antes da divisão":** nenhuma palavra em comum. A frase é que precisa mudar, por exemplo "na fase S da interfase".
- Os professores anotaram frases com pista aberta demais ("Hemólise:", "Neurônios maduros:", "Lamarck:"), em que outra resposta também é certa. A lista está em `pistas-abertas.md`.

Testes: `notaFrase.test.ts` (os exemplos, todos os slides e o piso da medida) e `revisaoSlides.test.ts`.
