# titulo-caderno-3: três títulos, cada um tirado de um caderno de verdade

Pedido do dono (página, `titulo-caderno`, 31/12/2026, 22h22): "Ocupar duas linhas misturar a fonte atual com a fonte original do aprendice para fazer um titulo mais dinamico e ocupar um pouco mais espaco do caderno." E em 01/01/2027: "Se voce precisa saber como organizar e fazer titulos em um caderno, voce deve pesquisar exatamente isso."
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.** Ramo `titulo-caderno-3`.

Linha para o fim de `const P` (fotos `t3<opção>-<tela>.jpg` desta pasta, em `img/`):

```json
{"id": "titulo-caderno-3", "grupo": "Revisão de Matemática: caderno", "titulo": "Título tirado de cadernos de verdade", "texto": "Três jeitos de misturar a letra atual com a cursiva do Aprendice, cada um com o jeito de um caderno real. Escolha um.", "opcoes": [["t3Z", "No ar hoje"], ["t3A", "Palavra forte e faixa"], ["t3B", "Cursiva grande"], ["t3C", "Cursiva em cima"]], "telas": [["pc", "Caderno"], ["duas", "Duas palavras"], ["longo", "Título comprido"], ["uma", "Uma palavra"], ["note2", "Notebook, duas linhas"], ["note", "Notebook, sem espaço"], ["escuro", "Escuro"]]}
```

Recomendo a B: é a que mais ocupa a folha e a que tem mais movimento. A A é a mais discreta.

Referência: como se faz o título de uma página num caderno bonito? · a pesquisa da coordenação (tutoriais brasileiros, lettering, cadernos de Tóquio) e onze fotos abertas por mim · a palavra forte com faixa (https://i.ytimg.com/vi/_kxhfNK4NxM/maxres3.jpg), a cursiva grande e a cursiva em cima (https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg). O que cada uma deu:
- **A**, "QUÍMICA / radiação": palavra preta forte, cursiva fina embaixo e a faixa de marcador na mesma linha dela. https://i.ytimg.com/vi/_kxhfNK4NxM/maxres3.jpg . Em mais dois cadernos a faixa também vem ao lado, e comprida: https://i.ytimg.com/vi/XGpxX3qfbJI/maxresdefault.jpg e https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg . Ela nunca passa da largura da palavra em cursiva, para o verde não vencer a palavra, e some onde sobraria só um tracinho (título comprido numa linha só).
- **B**, "Tutorial de / Lettering": a reta em cima e a cursiva com o dobro dela embaixo, na capa de https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg . O "de" pequeno e reto antes da cursiva vem de "marketing / de conteúdo", https://i.ytimg.com/vi/MzWPAZHBNv8/maxresdefault.jpg . A foto HAND / Lettering da Staedtler não abriu para mim; usei estas duas, que dizem o mesmo.
- **C**, "Circulação / fetal": a cursiva azul com sombra em cima e a palavra pequena logo embaixo, com o texto na linha seguinte. https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg

## Medido nas 283 páginas
| | 1440 x 900 | 1366 x 657 | 1280 x 720 |
|---|---|---|---|
| Em duas linhas, A · B · C (antes, na proposta retirada: 269 · 20 · 135) | 252 · 268 · 252 | 93 · 96 · 93 | 163 · 172 · 163 |
| Menor respiro do ponto mais baixo do título (perna ou risco) até o texto, em px da tela, A · B · C | 15 · 12 · 15 | 15 · 12 · 15 | 14 · 12 · 14 |
| Menor distância da letra mais alta até a borda da folha, A · B · C | 11 · 10 · 11 | 11 · 11 · 11 | 11 · 11 · 11 |
| Linhas do título que se tocam, título que sai da folha ou encosta no texto | 0 | 0 | 0 |
| Desenho que diminuiu | 0 | 0 | 0 |
| Outra letra que mudou de tamanho (27.000 textos, na B) | 0 | 0 | 0 |

- **As bases:** cada letra assenta 1 px acima da linha 1, 2, 3 ou 4 da pauta, nas três janelas (`folha/titulo.ts`, `baseDaLinha`).
- **Janela baixa:** duas linhas só onde sobram duas pautas sem encolher desenho nem tabela (a tabela acima diz em quantas). Nas outras, as duas letras ficam lado a lado na linha 1, com respiro até o texto: na janela de notebook são 176 das 283, nas três misturas (14 em 1440; 105 ou 106 em 1280). Foto `note2`: Porcentagem simples, em duas linhas; `note`: Regra de três simples, sem espaço. Os títulos de uma palavra só (14 a 17 páginas) ficam grandes, sozinhos.
- **Palavra de ligação** ("de", "e", "o que é"): reta e pequena na B e na C, também no meio da cursiva ("30°, 45° e 60°", "Regra de três"); na A a cursiva inteira é pequena.
- **"bijetora":** o i ganhou um respiro antes do j, e os pingos não parecem mais trema.
- **Verde:** no escuro a faixa e o risco baixam para 60% e ficam abaixo do contraste da cursiva (5,6 contra 5,9).
- **Borrão:** passou nas três (`borrao.jpg`).
- **Ver as três:** `/?tit=A`, `?tit=B` ou `?tit=C` antes do `#`. Com a escolha, saem as outras duas do código.

## Diferente da tarefa, e por quê
- **Onde o título se parte:** nos dois-pontos ("Matriz: / linhas e colunas"), sem separar o nome do adjetivo e sem mudar o sentido ("Distância / de ponto a reta", "Total menos / os casos ruins").
- **C em "O que é logaritmo":** o começo fraco fica pequeno em cima, e a cursiva leva o assunto. Nos outros, a cursiva vem em cima, e a segunda linha tem uma pauta inteira.
- **Título menor que outra letra:** em 283 páginas, no máximo três por opção e por janela. M06.3-1 (o "2" gigante do desenho), nas três opções em 1366 e na A nas outras; M01.3-1 e M14.1-1 na A (até 2%); M14.1-1 na B, em 1280 (1%); M08.4-1 e M08.5-1 na C, em 1280 (até 6%). Ali o respiro de 10 px até a borda e o acento não deixam a letra crescer mais.
- **Risco da B por trás da perna:** em "função", "trapézio" e "bissetrizes" o risco passa por trás da perna da letra. A tarefa pedia sem cruzar; cortado, ele marcava a palavra errada ou virava um tracinho.

Revisor independente: A, B e C passam (01/01/2027, terceira volta).
