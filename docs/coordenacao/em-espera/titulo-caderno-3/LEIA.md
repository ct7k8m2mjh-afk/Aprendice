# titulo-caderno-3: três títulos, cada um tirado de um caderno de verdade

Pedido do dono (página, `titulo-caderno`, 31/12/2026, 22h22): "Ocupar duas linhas misturar a fonte atual com a fonte original do aprendice para fazer um titulo mais dinamico e ocupar um pouco mais espaco do caderno." E em 01/01/2027: "Se voce precisa saber como organizar e fazer titulos em um caderno, voce deve pesquisar exatamente isso."
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.** Ramo `titulo-caderno-3`.

Linha para o fim de `const P` (fotos `t3<opção>-<tela>.jpg` desta pasta, em `img/`):

```json
{"id": "titulo-caderno-3", "grupo": "Revisão de Matemática: caderno", "titulo": "Título tirado de cadernos de verdade", "texto": "Três jeitos de misturar a letra atual com a cursiva do Aprendice, cada um copiado do gesto de um caderno real. Escolha um.", "opcoes": [["t3Z", "No ar hoje"], ["t3A", "Palavra forte e faixa"], ["t3B", "Cursiva grande"], ["t3C", "Cursiva em cima"]], "telas": [["pc", "Caderno"], ["duas", "Duas palavras"], ["longo", "Título comprido"], ["uma", "Uma palavra"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Recomendo a B: é a que mais ocupa a folha e a que tem mais movimento. A A é a mais discreta.

Referência: como se faz o título de uma página num caderno bonito? · a pesquisa da coordenação (tutoriais brasileiros, lettering, cadernos de Tóquio) e onze fotos abertas por mim · a palavra forte com faixa (https://i.ytimg.com/vi/_kxhfNK4NxM/maxres3.jpg), a cursiva grande e a cursiva em cima (https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg). O que cada uma deu:
- **A**, "QUÍMICA / radiação": palavra preta forte, cursiva fina embaixo e a faixa de marcador na mesma linha dela. https://i.ytimg.com/vi/_kxhfNK4NxM/maxres3.jpg . Em mais dois cadernos a faixa também vem ao lado, e comprida: https://i.ytimg.com/vi/XGpxX3qfbJI/maxresdefault.jpg e https://i.ytimg.com/vi/Os6RB-_lw4A/maxresdefault.jpg . Por isso ela nunca tem menos de quatro linhas de largura: curta, parecia um tracinho.
- **B**, "Tutorial de / Lettering": a reta em cima e a cursiva com o dobro dela embaixo, na capa de https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg . O "de" pequeno e reto antes da cursiva vem de "marketing / de conteúdo", https://i.ytimg.com/vi/MzWPAZHBNv8/maxresdefault.jpg . A foto HAND / Lettering da Staedtler não abriu para mim; usei estas duas, que dizem o mesmo.
- **C**, "Circulação / fetal": a cursiva azul com sombra em cima e a palavra pequena logo embaixo, com o texto na linha seguinte. https://i.ytimg.com/vi/uSL9CQNT4uc/maxresdefault.jpg

## Medido nas 283 páginas
| | 1440 x 900 | 1366 x 657 | 1280 x 720 |
|---|---|---|---|
| Em duas linhas, A · B · C (antes, na proposta retirada: 269 · 20 · 135) | 275 · 274 · 278 | 168 · 170 · 187 | 212 · 215 · 227 |
| Linhas do título que se tocam, título que sai da folha ou encosta no texto | 0 | 0 | 0 |
| Desenho que diminuiu | 0 | 0 | 0 |
| Outra letra que mudou de tamanho (27.000 textos, na B) | 0 | 0 | 0 |

- **As bases:** cada letra assenta 1 px acima da linha 1, 2, 3 ou 4 da pauta, nas três janelas (`folha/titulo.ts`, `baseDaLinha`).
- **Janela baixa:** o título usa o vazio entre a tabela e o desenho. Onde nem assim cabe, as duas letras ficam lado a lado na linha 1.
- **Palavra de ligação:** na B fica reta e pequena; na A a cursiva inteira é pequena; na C vai na reta.
- **"bijetora":** o i ganhou um respiro antes do j, e os pingos não parecem mais trema.
- **Verde:** no escuro a faixa e o risco baixam para 60% e ficam abaixo do contraste da cursiva (5,6 contra 5,9).
- **Borrão:** passou nas três (`borrao.jpg`).
- **Ver as três:** `/?tit=A`, `?tit=B` ou `?tit=C` antes do `#`. Com a escolha, saem as outras duas do código.

## Diferente da tarefa, e por quê
- **Os 9 títulos que saíam da folha na C:** resolvidos passando palavra para a linha de baixo ("Par ordenado / e produto cartesiano").
- **C em "O que é logaritmo" e parecidos:** a cursiva grande fica com a palavra fraca ("O que é"). É o ponto fraco da C.
- **M06.3-1, na A:** o 2 gigante do desenho continua maior que o título. Nas outras duas, o título é a maior letra em todas as páginas.
