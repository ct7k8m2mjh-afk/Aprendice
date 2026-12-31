# A letra dos títulos do caderno (`rev-letra-titulos`, 31/12/2026)

O dono: "esta, porem procure outras fontes para os titulos maiores". Vale para o que hoje está em Inter Tight dentro do caderno: título da página, regra em destaque, "Exemplo", "Por que virar" e os números dos passos. A conta à mão e o risco verde não mudam.

## Referências reais (livros e apostilas brasileiros)
| Foto | De onde | Título e texto |
|---|---|---|
| `livro-aritmetica-elementar.jpg` | https://archive.org/details/aritmetica-elementar-ilustrada | título em Clarendon gorda, texto em letra escolar: parentes próximas |
| `apostila-anglo.jpg` | https://archive.org/details/anglo-apostila-zero-math | título de letreiro, inclinado; o texto é a mesma família da letra aprovada (Century Schoolbook) |
| `livro-telecurso.jpg` | https://archive.org/details/MatemticaEnsinoFundamentalTelecurso2000 | título em lisa clássica (tipo Optima), texto com serifa |
| `livro-bianchini.jpg` | https://archive.org/details/MatemticaBianchini | título em Gill Sans, texto com serifa |

As fotos são de terceiros: ficam só aqui, como referência, e não vão ao site.

## Prova cega (dois avaliadores, a letra de hoje misturada; "de onde saiu esta página?")
| Letra | Respostas | Mesmo livro que o texto (0 a 10) | Resultado |
|---|---|---|---|
| Inter Tight (hoje) | site feito por IA, site feito por IA | 3 e 3 | controle |
| **Besley 800** (Clarendon) | livro, livro | 10 e 10 | 1º lugar dos dois |
| **Linux Biolinum Bold** (tipo Optima) | livro, livro | 7 e 7 | 2º dos dois |
| Gillius ADF Bold (tipo Gill) | livro, apostila | 6 e 6 | 3º; o sinal de menos sai curto |
| **Overlock Black Italic** (letreiro) | apostila, caderno | 6 e 5 | 4º; o "V" parecia "U" |
| Merienda 800 | caderno, caderno | 5 e 4 | enfeitada demais nas fórmulas |
| Carter One | apostila, aplicativo | 4 e 3 | infantil |

Foram para a página as três em negrito. Depois da prova: na Overlock, V, v, W e w passaram a ser os da versão reta, inclinados; a Biolinum ficou um pouco mais firme e menos larga.

## Medido (283 páginas, claro, 1440 x 900, 1366 x 657 e 1280 x 720)
- Letreiro: nada passa da folha.
- Clarendon e lisa: 2 páginas para apertar ao aplicar, a regra comprida da M01.4 e a tabela da M11.6 em 1366 x 657.
- No borrão, o título e a regra continuam sendo o que salta nas três.

## Para aplicar a escolhida
`--titulo` dentro de `.lv .fo-fich.fo-prio` (`folha.css`), com a fonte recortada (todos os acentos, e a Livro Escolar atrás para π √ ≠ ≤ ≥), o ajuste de tamanho e o espaço entre letras de `titulos.cjs`; acertar as 2 páginas; medir as sete janelas, claro e escuro. Licenças: Besley e Overlock, SIL OFL 1.1 (versão modificada pede outro nome); Linux Biolinum, GPL com exceção de fonte ou SIL OFL.
