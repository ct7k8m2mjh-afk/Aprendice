# Modelo 4: Bloco de cima

**Ideia:** tirar o meio do caminho. Em vez de duas páginas, uma folha larga de bloco, presa em cima, que usa a largura toda da tela.

- **Papel:** uma folha só (até 1340px), pauta de 30px, linha a 15% da tinta (12% quase sumia), margem vermelha à esquerda. As linhas correm de ponta a ponta.
- **Encadernação:** faixa de 2 pautas no alto, na cor escura da matéria (a lombada do bloco), com o nome do capítulo; logo abaixo, a linha de picote. Sem dobra, sem sombra. Em janela baixa (1280×800, 1366×657) a lombada fica com 1 pauta e o pé fica mais baixo, para caber mais conteúdo. Ali os botões do pé têm uma altura só (34px o principal) em todas as telas, e não mudam de tamanho de uma parada para outra.
- **Folha que não cabe (só em 1366×657):** ela rola por dentro. "Ver o resto" leva até o fim do conteúdo, parando sempre num começo de linha. O texto nunca fica cortado no alto; o desenho da figura pode ficar, como em qualquer folha rolada.
- **Segundo objeto:** a régua de leitura (abaixo).
- **Como enche:** três colunas na mesma grade: (A) texto; (B) figura com os rótulos nas linhas; (C) fórmula, exemplo à mão, "Guarde" e as ações. As colunas dividem as mesmas linhas, então um parágrafo e a figura ao lado ficam na mesma altura.
- **Abas:** as abas das paradas continuam à direita.
- **Fração dentro de frase (diferença deliberada da R1 e do DESIGN, "Caderno de fórmulas"):** aqui ela ocupa duas pautas, na letra do texto: numerador acima da linha, barra em cima da linha do caderno, denominador na pauta de baixo. Na 1.ª revisão, a fração pequena (0,78em) dentro da própria pauta ficava com a barra 12px acima da linha e parecia expoente. Vale para parágrafos, "Cuidado", exemplo, tabelas e legenda da figura. Exceção: no "Guarde" (letra de 23px com marca-texto), a fração fica a 0,66em, centrada na altura do "=", como no site, e o marca-texto passa por ela inteira; em duas pautas ela romperia a faixa do marca-texto.
- **Folha cheia:** quando não sobra a pauta livre embaixo do título, o título desce para 30px (cabe na linha dele) e, no passo a passo, a pergunta volta para a linha do título.

**Ideias novas**
1. *Régua de leitura:* botão "Régua" no topo liga uma régua translúcida (lima a 22%, 1 pauta de altura) que acompanha a linha sob o mouse e anda com ↑ e ↓; Esc desliga. Os dois fios correm de ponta a ponta; o tom lima fica só na coluna em que o aluno está lendo. Ajuda a não se perder em texto longo. Em 1280, no mapa e no resumo do tópico, o botão mostra só o desenho da régua (falta lugar para o nome); nas paradas, mostra o nome.
2. *A folha vira para cima:* trocar de parada levanta a folha pelo picote (300ms; sem animação com movimento reduzido).

**Telas**
- `topico`: coluna A com título e pontos 1 a 5; B com a figura da barra de frações e o "Cuidado"; C com "Na prova" (números reais, sem link), tópicos do capítulo e botões de marcar.
- `mapa`: o caminho das paradas na largura inteira; embaixo, três colunas: resumo, antes e depois, na prova.
- `abre`: A com a pergunta e o palpite nas linhas; B com a figura; C com o que vem na parada.
- `licao`, `exemplo`: A texto; B figura; C fórmula ou exemplo e "Guarde".
