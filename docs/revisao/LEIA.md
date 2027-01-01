# Revisão: o que existe hoje e o que ler

Leia antes de mexer em qualquer coisa da Revisão. Os caminhos sem pasta partem daqui, de `docs/revisao/`.

## Hoje
- **Só Matemática tem livro, tabuleiro e cenas.** O **livro** é o caderno de páginas duplas. O **tabuleiro** é a tela "A matéria inteira", com uma casa e uma animação curta por capítulo. A **cena** é a figura da página do livro em que a matemática acontece.
- **As outras matérias têm os formatos de novembro:** a revisão em slides (Biologia, Física, Geografia, História, Inglês, Filosofia e Sociologia), a revisão essencial (Química, 3 temas) e a revisão geral em tópicos (todas; em Português, só ela).
- **Uma revisão de cada vez (dono, 26/12/2026):** "primeiro eu quero que voce trabalhe na revisao de matematica. Quanto estiver PERFEITO E COM MINHA ORDEM voce podera começar outras revisoes." Livro ou tabuleiro de outra matéria, só com a ordem dele.
- **Os formatos de novembro só recebem conserto de erro.** O dono recusou a mudança de função nos slides em 01/01/2027: "A revisao entra diretamente na aba de revisao na materia biologia. Não é criada uma nova. A revisao de biologia ainda nao foi iniciada e não sera ate minha ordem". A revisão de cada matéria nasce na aba Revisão, na vez dela. Uma ordem do dono vale para os slides (31/12/2026): a frase que o aluno completa de memória tem de ser o que a prova cobra (`FORMATO.md`, "Convenções").
- Quem é dona de cada tela e o que está aberto: `docs/coordenacao/QUADRO.md`.

## A aba Revisão não pode ter questões (dono, 07/12/2026)
Nas palavras dele: "NAO VAI TER QUESTOES NA ABA REVISAO. ISSO. COLOQUE ISSO COMO REGRA"

A aba só pode ter conteúdo teórico (texto, imagem, animação) e a entrada dos flashcards. O "Confira" do livro de Matemática, aprovado em 13/12/2026, continua. A regra inteira está no `CLAUDE.md`. As questões marcadas em "Revisar depois" ficam na página da matéria (aprovado pelo dono em 01/01/2027).

## O que ler para cada tarefa
| Tarefa | Leia | Para que serve |
|---|---|---|
| Página do caderno | `FORMATO-LICAO.md` | A regra de hoje do livro: partes da página, como escrever, marcas do texto, figura, cena, lição com paradas e conferência |
| Cena e camaleão | `mat/cenas/LEIA.md` e `docs/mascote/VER.md` | Ordem de leitura da pasta das cenas e o que nela é só registro; o camaleão em fotos, gestos e movimento. O que o dono decidiu dele: `docs/mascote/README.md` |
| Conta do caderno | `caderno/PROMPT-INICIAL.md` | O trabalho da conta que cuida só do caderno de Matemática, e os recados entre ela e a coordenação geral |
| Tópicos, busca e sumário | `<matéria>/geral.json` | Os tópicos de cada matéria. `valida_geral.py` confere o formato; `INTEGRACAO-SITE.md`, seção 7a, diz como chegam ao site |
| Resumo de cada conteúdo | `RESUMOS-LEIA.md` | Formato de `<matéria>/resumos.json` e como a imagem do resumo entra no site |

## Os outros arquivos da pasta
| Arquivo | Para que serve |
|---|---|
| `mat/folhas/<ID>.json` e `mat/folhas/figuras/` | As páginas do livro de Matemática e o desenho de cada uma. As cenas e as peças comuns delas também ficam em `figuras/` |
| `mat/licoes/M10.4.json` | A única lição com mapa, paradas e Confira (Ciclo trigonométrico) |
| `mat/cenas/` | Pedidos, guia, peças e referências das cenas |
| `FORMATO.md` | Formato de novembro: os slides de `<matéria>/<TEMA>.json` |
| `FORMATO-ESSENCIAL.md` | Formato de novembro: a revisão essencial (campo `essencial`; hoje só Química tem) |
| `<matéria>/LEIA.md` | Situação dos temas de cada matéria em novembro (não há em Matemática nem em Português) |
| `bio/justificativas.json` e `frases-sem-justificativa.json` | A questão real que apoia cada frase de completar nova, e a lista das frases antigas ainda não revistas, que só pode diminuir |
| `SUBTEMAS.md`, `SUBTEMAS.json` e `por/subtemas.json` | Catálogo de temas, subtemas e tópicos. É retrato de 12/11/2026: a fonte atual é o `geral.json` de cada matéria |
| `INTEGRACAO-SITE.md` e `ERROS-GERAL.md` | Como a revisão geral foi levada ao site em novembro e os problemas de conteúdo achados nessa passagem |
| `IMAGENS-PARA-GERAR.md` | O que ilustrar em cada conteúdo, para a imagem do resumo |
| `PEDIDOS-MOTOR.md` | Pedidos da revisão em slides ao motor de animação |
| `COBERTURA-GERAL.md` e os três `AUDITORIA-COBERTURA-*.md` | Só registro (11/11/2026): cada conteúdo com questão no site ligado a um tópico da revisão geral, e o que foi acrescentado onde a revisão não ensinava o que as questões cobram |
| `REVISAO-DA-REVISAO.md` e `AUDITORIA-DESIGN-GERAL.md` | Só registro: as três lentes nos `geral.json` e a auditoria de design da tela "Revisão geral" |
