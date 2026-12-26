# Revisão independente: Fichário com respiro (molde m2c), 22/12/2026

Conferido: as 6 telas em 1440x900 e 1280x800, claro e escuro (24 prints vistos um a um), a figura animada do início ao fim e o texto contra `docs/revisao/mat/licoes/M10.4.json`. Nada foi alterado no repositório. Sem indicação de tema, o defeito aparece nos dois.

## O teste dos 5 segundos
| Tela | Dá para dizer o conteúdo? | O maior é o mais importante? | Respira? |
|---|---|---|---|
| licao | Sim | Sim | Sim |
| licao8 | Sim | Sim | Sim, mas os espaços agrupam errado |
| exemplo | Sim | Sim | Sim; em 1280 o último passo fica apertado |
| mapa | Sim, e "Continuar na parada 5" é claro | Sim | Sim |
| abre | Não: o título tem 16px em cinza | A pergunta é o maior, mas falta o assunto | Sim |
| topico | O assunto, sim; por onde começar, não | Não: cinco ideias iguais, e a única caixa colorida é a do erro | A esquerda está cheia e a direita, vazia |

## Altos
- **A1** · topico · 1440 e 1280 · falta a caixa do mais importante que a R11 pede. As cinco ideias têm o mesmo peso e a única cor está no "Cuidado", ou seja, na conta errada. É a tela da queixa `rev-caderno-3`. Correção: caixa azul logo abaixo do título com "Somar" e a conta em 50px; o resto, menor. (01)
- **A2** · abre · 1440 e 1280 · o título "Por que existe o ciclo" está em 16px cinza; a R11 pede título grande no alto. Repete a queixa `rev-caderno-4`. Correção: título de 32 a 36px, como nas outras telas, e a pergunta na caixa em 30px. (02)
- **A3** · topico e exemplo · 1440 e 1280 · a barra da fração à mão está 9px abaixo do "=", do "+" e do "−". Em −√3/2, o "3" encosta na barra, o pé da raiz a atravessa e o "−" fica a 3px dela. Correção: alinhar a barra ao meio do "=", deixar 3px entre número e barra e 6px depois do "−". (03)
- **A4** · licao · 1280 · a fórmula fica a 4px do alto da caixa, com 17px embaixo (em 1440, 36 e 17). A linha em branco de dentro da caixa some na janela menor. Correção: a caixa com respiro próprio, fora da rotina de folga. (04)
- **A5** · topico (folha direita, 8 pautas vazias seguidas) e abre (folha direita, 7) · 1440 · o limite é 5. Correção: no topico, passar a dízima e a porcentagem para a direita; na abre, figura maior ou pergunta e figura mais abaixo. (01, 02)

## Médios
- **M1** · licao8 1440 (50px acima, 13 abaixo) e abre 1280 (12 acima, 51 abaixo) · caixa desequilibrada. Correção: a mesma folga em cima e embaixo. (05, 06)
- **M2** · licao, exemplo e topico · 1440 e 1280 · espaços desiguais entre ideias iguais (exemplo 1280: 3, 2 e 1 linhas; exemplo 1440: 3, 3 e 2; licao: 2, 2 e 1; topico 1440: 2, 1, 1 e 1). A sobra vai para os primeiros espaços (`app.js`, linha 684). Correção: só aumentar se couber em todos. (09)
- **M3** · licao8 · 1440 e 1280 · as fórmulas de α ficam a 2 linhas do passo 1 e a 1 linha do passo 2, e parecem ser do passo 2. Correção: 1 linha antes e 2 depois. (05)
- **M4** · licao8 e exemplo · 1440 e 1280 · a legenda da figura tem quatro dados, dois deles sem uso ali (5π/3 rad e cos = 1/2); em 1280, "cos = 1/2" cai sozinho na segunda linha. O valor sai em cinza e só o nome em cor. Correção: "300°, espelho 60°, sen = −√3/2", com o valor na cor. (07)
- **M5** · topico · 1440 e 1280 · somar tem conta sem nome; multiplicar e dividir têm nome sem conta. Correção: nome e conta nos três.
- **M6** · topico · 1440 e 1280 · fato: "Some com denominador comum (MMC)" embaixo de (ad + bc)/bd. bd é sempre um denominador comum, mas nem sempre é o MMC: em 1/4 + 1/6, bd é 24 e o MMC é 12. Já vinha dos dados. Correção: "b · d sempre serve de denominador comum; com o MMC a conta fica menor."
- **M7** · licao8 · 1440 e 1280 · fato: faltou a condição do M10.4, "para um ângulo θ entre 0° e 360°". Sem ela, 510° (2.º quadrante) daria α = −330°. Correção: pôr a condição na explicação do passo 1.
- **M8** · licao · 1440 e 1280 · o "Por quê?" pula o passo que explica: cosseno é cateto adjacente sobre hipotenusa, e seno, oposto sobre hipotenusa. A R10 pede esse ponto à vista. Correção: incluir a frase, em duas linhas.
- **M9** · topico · 1440 e 1280 · "Marcar como lido" e "Marcar para rever" contrariam o espírito da R9 (um botão só, para andar; lido ao chegar ao fim). O `AJUSTE.md` os manteve de propósito, então a decisão é do dono. Correção sugerida: "Próximo: Potências e radicais".
- **M10** · todas · 1440 e 1280 · letras dos títulos mais juntas que o sistema: −0,035em contra −0,022em do `DESIGN.md`; em "o ângulo vai só até 90°" as palavras quase colam. Correção: −0,022em (em 1280, título de 32px para caber).
- **M11** · mapa · 1280 · a figura perde o θ e o segundo y, mas mantém o arco. Correção: figura um pouco maior ou, no mapa, só o ciclo, P, sen e cos. (08)

## Baixos
- **B1** · mapa · "Errei uma questão" perdeu a frase que dizia o que faz. Correção: "Errei uma questão: o que rever?". (10)
- **B2** · exemplo e licao8 · "espelho" é ora o ângulo, ora o ponto; "o espelho vai até o eixo deitado" confunde. Correção: "Cuidado: meça o ângulo até o eixo deitado" e "P e o ponto espelho".
- **B3** · topico · "são o mesmo número" → "são três jeitos de escrever o mesmo número"; "Dízima periódica é racional" → "Toda dízima periódica vira fração"; "10 partes, que é 5/6" → "10 de 12 partes = 5/6".
- **B4** · licao8 · 1280 · "pode mudar." sobra sozinho na segunda linha. Correção: quebrar antes de "Só o sinal pode mudar.". (07)
- **B5** · topico e mapa · a linha da pauta atravessa os botões cinza. Correção: fundo opaco. (10)
- **B6** · licao, licao8 e topico · a seta da caixa não diz o que faz e parece "abrir em outra janela". Correção: "Levar para a véspera" escrito, pequeno.
- **B7** · licao e mapa · tracejado cinza por cima da barra azul do y; "x" longe da barra laranja; "A" aparece sem uso. Correção: tirar o tracejado e o "A", aproximar o "x". (11)
- **B8** · mapa · "Antes, você precisa saber": seis itens em duas colunas irregulares e sem cara de link. Correção: uma ordem só e a cor da matéria nos links. (10)
- **B9** · topico · os textos da barra ficam cerca de 5px abaixo do meio dos quadrinhos; a linha de 1/4 não entra na soma mostrada. Correção: centralizar e tirar a linha de 1/4 ou usá-la na porcentagem. (12)
- **B10** · topico · o traço da dízima está cerca de 4px à esquerda do 3. Correção: centralizar.
- **B11** · exemplo e licao8 · depois do "°" à mão falta espaço ("180°−", "150°="). Correção: o mesmo espaço dos outros sinais.

## O que está certo
- Contraste: o menor é 4,86:1 no claro (laranja do cosseno) e 5,07:1 no escuro ("y" da figura). O axe não apontou violação; o contraste, que ele não conseguiu julgar por causa da pauta, foi medido no fundo real, em 1440.
- Nenhuma rolagem lateral, texto cortado ou erro no console. Os títulos ficam em uma linha.
- Os textos seguem a pauta. Mapa e caixa do "Cuidado" do exemplo estão equilibrados.
- As três contas do exemplo, as fórmulas de α (com a condição do M7), a tangente e a legenda de 300° conferem com o M10.4.
- A animação da abre e da licao8 termina parada (em cerca de 9 e 6 segundos).
- Saíram o cabeçalho de três quadros, as etiquetas, o número antes do título e "A seguir neste capítulo".
