# Tarefa: as letras do site, cada uma no seu lugar fixo (`letras-fixas`)

Pedido do dono, 31/12/2026, 00h51, na página de aprovação (`rev-letra-titulos`, Aprovo, opção "A de hoje"), com duas fotos:
> "Regra de tres simples é titulo o outro é titulo da explicacao. Fica com a mesma fonte. Voce deve escolher e classificar as fontes que
> vao ser usadas no app e deixa las de modo fixos nos mesmo lugares sempre me traga opcoes"

Fotos dele: `referencias/letras-fixas/titulo.webp` ("Regra de três simples") e `titulo-da-explicacao.webp` ("Deixe as razões como estão.").

## O que ele quer
1. No caderno, os títulos ficam com a letra de hoje, a Inter Tight: o **título** da página e o **título da explicação** (a frase forte que
   abre a explicação). A mesma letra nos dois.
2. O site inteiro com uma lista curta de letras. Cada letra tem **um papel** e aparece **sempre no mesmo papel**, em todas as telas.
3. Opções para ele escolher na página de aprovação.

## Como está hoje (medido no site no ar, 24 telas, 1440 x 900)
| Papel | Onde aparece | Letra hoje |
|---|---|---|
| Nome da matéria | topo da matéria, treino, caderno | Dancing Script (fixo, dono) |
| Título da página | todas | Inter Tight, em 9 tamanhos (21 a 54) e 4 pesos |
| Título da explicação | caderno: "Deixe as razões como estão." | Inter Tight 800 |
| Título da explicação | correção: "A resposta correta é B" | Inter Tight 700 |
| Título da explicação | correção: "Por que eu errei", "Resposta correta" | Familjen Grotesk 600, 16 |
| Título da explicação | correção com print: "O valor final de i é 6." | Familjen Grotesk 600, 22 |
| Explicação | caderno | Livro Escolar (Aprovo de 30/12) |
| Explicação | correção da questão | Literata |
| Explicação | teoria em cartões, revisão em slides | Familjen Grotesk |
| Enunciado e alternativas em texto | questão, treino, simulado | Familjen Grotesk |
| Conta à mão | caderno, resolução animada, tabuleiro | Caveat, e Kalam em alguns lugares |
| Botões, menu, filtros, rótulos | todas | Familjen Grotesk, em 17 tamanhos (12 a 37) |
| Pergunta e resposta do flashcard | sessão | Inter Tight |
| Entrada (login) | login | DM Sans |

O defeito está aí: **o mesmo papel muda de letra conforme a tela** (a explicação tem três letras; o título da explicação, duas; a mão, duas).

## O que fazer
1. **Mapa dos papéis.** Confira e complete a tabela acima em todas as telas (inclusive o que só aparece depois de responder). Feche em no
   máximo 9 papéis, com nome que o dono entenda: "Título", "Título da explicação", "Explicação", "Conta", "Botões e menus"…
2. **Referências antes** (regra do dono): livro didático brasileiro e pelo menos dois produtos de estudo ou leitura que usem poucas letras com
   papel fixo. Olhe como eles separam título, título da explicação, texto e botão. Registre em `referencias/letras-fixas/LEIA.md`.
3. **Três opções do mapa inteiro**, além de "Como está hoje". Fixo em todas: Dancing Script no nome da matéria, Inter Tight no título da
   página, Livro Escolar na explicação do caderno, Caveat na conta. O que muda entre elas:
   - **A:** toda explicação em Livro Escolar (caderno, correção, teoria, slides). Título e título da explicação em Inter Tight. Enunciado e botões em Familjen.
   - **B:** a A, e o enunciado e as alternativas em texto também em Livro Escolar, como numa prova impressa.
   - **C:** a A, com o título da explicação em Livro Escolar forte, para ele não se confundir com o título da página.
   Se uma referência mostrar um caminho melhor que uma destas, troque e diga por quê. As três têm de ser diferentes à primeira vista.
4. **Tamanhos também são fixos:** um tamanho por papel (dois, no máximo, quando a janela é baixa). O título da explicação é menor que o
   título e bem maior que a explicação. Vale "o que importa é maior": prova do borrão em cada opção.

## O que não muda
Cores, espaços, posição de tudo, desenho das telas, texto. Nenhuma letra nova: o site fica com menos letras, não com mais. Texto pequeno
nunca cinza. Prova oficial em print continua print.

## Prova (sim ou não)
- Um programa lê todas as telas e lista letra, peso e tamanho por papel. Em cada opção: nenhum papel com duas letras? Nenhuma letra fora do mapa?
- Nada cortado nem quebrando pior que hoje em 1440 x 900, 1366 x 657 e 1280 x 720, claro e escuro?
- Dois avaliadores que não fizeram o trabalho olham só as telas e respondem "o que é título, o que é título da explicação, o que é
  explicação?". Acertam nas quatro telas?

## Entrega (nada vai ao site antes do Aprovo)
Pasta `docs/coordenacao/em-espera/letras-fixas/`: `LEIA.md` com a linha pronta para o `const P` (título e no máximo 2 frases) e as imagens, uma
por opção e por tela: **mapa** (uma folha só: cada papel escrito na letra dele, com o nome do papel ao lado), **caderno**, **correção da
questão**, **matéria**, **flashcard** e **escuro**. Depois do Aprovo: uma variável por papel em `base.css`, tudo passa a usar as variáveis, e um
teste que falha quando alguma tela usa letra fora do mapa.
