# Simulados: escolha de prova e ano — 6 propostas (11/12/2026)

Pedido do Aaron, pela Coordenação de design: 5 jeitos diferentes de o aluno ver e escolher instituição e ano na aba Simulados, no lugar da grade "Outras faculdades" (o convite e as faixas de cima não mudam). São propostas: nada disso está no site.

Abra `opcao-1.html` … `opcao-5.html` no navegador (os outros arquivos vão ao lado). Tudo é clicável: busca, filtros, Dia/Noite no alto e a escolha de uma prova, que abre a barra "Começar simulado" no pé.

| Arquivo | Ideia |
|---|---|
| `opcao-1.html` | Tabela prova × ano: uma linha por instituição, os anos em colunas alinhadas (2027 a 2020), agrupadas por região; vários exames no mesmo ano abrem uma lista com o nome de cada um. |
| `opcao-2.html` | Dois passos: à esquerda a lista de instituições (busca e região); à direita, a instituição escolhida com os anos em linhas e cada edição com nome, questões e tempo. |
| `opcao-3.html` | Cartões do mesmo tamanho, com uma linha do tempo pequena dos anos; o cartão clicado abre, logo abaixo, os anos e as edições. |
| `opcao-4.html` | Busca com filtros: região, tipo (pública ou particular), ano e o que o aluno já fez; o resultado é uma lista de provas (uma por linha). |
| `opcao-5.html` | Primeiro o ano: uma faixa com 2027 a 2020 e quantas provas há em cada; abaixo, as instituições daquele ano. |
| `opcao-6.html` | **Recomendada:** a 2 com a linha do tempo da 3 na lista (nota em tons de verde), abas de ano com indicador que desliza, o que cai por matéria nas cores da paleta, ENEM em 1º dia, 2º dia e prova inteira. |

Também nesta pasta:
- `antes/`: a aba Simulados no ar em 11/12/2026, 1440 px, claro e escuro (página inteira e primeira tela);
- `analise.md`: as medições, a ordem das opções e o que mudou na 6.

Arquivos comuns: `casca.css` e `casca.js` (menu, topo, tema e barra de escolha, reconstruídos com as medidas do site no ar) e `dados.js` (as 415 provas de 57 instituições que o site tem hoje, tiradas de `app/public/conteudo/provas/indice.json` e do catálogo). O aluno de exemplo vai prestar em São Paulo, tem Fuvest e ENEM como provas-alvo e já fez ENEM 2024, Fuvest 2025 e Famerp 2025 (Unicamp 2026 começada), só para mostrar os estados.

Cada edição ganha nome ("Verão", "1º semestre · 1ª fase", "Conhecimentos Específicos · Biológicas"), tirado do campo `fase` do índice, no lugar dos números romanos I, II, III de hoje.
