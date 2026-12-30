# A letra das explicações (`rev-letra-explicacao`, 30/12/2026)

O dono, em `rev-prioridade-caderno`: "Busque referencias de fontes urgente. Esta esta com cara de ia e esta estragando tudo. Digo os textos pequenos explicativos cinza. Horriveis"

## Referências reais
| Foto | De onde | O que ensinou |
|---|---|---|
| `livro-1-algebra-1907.jpg` | https://archive.org/details/highschoolalgebr00slaurich (domínio público) | letra de livro escolar com serifa, preta, do tamanho da conta |
| `livro-2-matematica-moderna-1972.jpg` | https://archive.org/details/matematica-moderna-fundamental-5o.-volume-1972 | apostila brasileira; serifa quadrada, tinta preta |
| `livro-3-praticando-matematica.jpg` | https://archive.org/details/livro-de-matematica-alvaro-andrini-8-ano-pdf-leonardoportal | explicação preta; o destaque vem da caixa e da cor, nunca do cinza |
| `caderno-1-fracoes.jpg` | https://mathequalslove.net/complex-fractions-notes/ | a definição é escrita com caneta mais grossa |
| `caderno-2-racionais.jpg` | https://mathequalslove.net/adding-and-subtracting-rational-expressions-notes/ | uma explicação curta ao lado de cada passo |
| `caderno-3-funcoes.jpg` | https://dept.swccd.edu/mcarey/M250/Lecture%20notes/M250%2001.1%20handwritten%20lecture%20notes.pdf | o termo importante é sublinhado |
| `caderno-4-equacoes.jpg` | https://www.cs.cmu.edu/~me/811/notes/handouts.html | texto e conta na mesma caneta |

As fotos são de terceiros: ficam só aqui, como referência, e não vão ao site.
Os quatro cadernos são de professores; nenhum é comprovadamente de aluno.

## Prova cega (só o texto pequeno: livro, caderno, aplicativo ou site feito por IA?)
| Letra | Respostas | Resultado |
|---|---|---|
| Familjen Grotesk (a recusada) | site | controle |
| **TeX Gyre Schola** (Century Schoolbook livre) | livro, livro | passou |
| **Alegreya Sans** | livro, livro, livro | passou |
| Patrick Hand | aplicativo | não |
| Architects Daughter | site feito por IA | não |
| Gloria Hallelujah (3 versões; nas 2 últimas, 3 desenhos por letra) | caderno, caderno, aplicativo, site feito por IA, aplicativo | não |
| Andika | aplicativo | não |
| Averia Sans Libre | aplicativo | não |
| Arvo | site, aplicativo | não |

Depois da prova, nas duas que passaram só mudaram os expoentes (maiores) e, na Alegreya, os números de altura cheia dentro do desenho e o espaço entre palavras.

Letra à mão num parágrafo inteiro é reconhecida como fonte pronta; por isso o caminho 2 não foi para a página.

## Como ficou
- Letra trocada em todo o texto do caderno que era Familjen Grotesk (também a pergunta do exemplo e o botão, para a folha não ter quatro letras) e nos nomes do desenho. Título, regra, conta e resposta iguais.
- Mesma altura do "x" de antes (`size-adjust`); nenhum texto cinza, medido na tela; ² e ³ cerca de 20% maiores.
- Conferido em 1440 x 900 claro e escuro, 1366 x 657 e 1280 x 720: nada passa da folha.
- Licenças: Schola, GUST Font License (`fonts-texgyre`); Alegreya Sans, SIL OFL 1.1 (`@fontsource/alegreya-sans`).
- `fontes.cjs` tem os ajustes de cada letra; os programas rodavam na pasta de trabalho da sessão e os caminhos precisam ser acertados.

## Preparado para as duas letras (30/12/2026, à espera da escolha)
- **A escolha é uma linha:** `--letra` em `app/src/estilo/folha.css`. Os ajustes de cada letra estão dentro dos arquivos dela (`faz_letras.py`).
- **Para ver:** no site de desenvolvimento, `localStorage['fo-prio'] = 1`; com `localStorage['fo-letra'] = 2`, a segunda letra. Fora do desenvolvimento nada muda.
- **Para medir:** `PRIO=1 LETRA=1|2 node app/scripts/confere_folhas.cjs`. Agora ele também acusa letra cinza, pela cor na tela.
- **Quando ele escolher:** trocar `--letra`, apagar os arquivos e o teste da outra letra e tornar `PRIO` permanente (`Caderno.tsx`, `html.ts`, `figuras/M02.2.mjs`, `figuras/G20-2.mjs`).
- **Não juntar este ramo ao site antes disso:** os textos da M02.2 já estão na arrumação nova e, com os tamanhos de hoje, passam da folha em 1366 x 657.
