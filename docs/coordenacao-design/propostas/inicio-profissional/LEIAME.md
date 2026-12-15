# Aba Início com cara mais profissional (proposta do Aaron, 15/12/2026)

Proposta, não é o site. Está na página de aprovação do Aaron (artefato "Alterações Aaron",
https://claude.ai/artifact/MyqTbkWqkEFgJiA9go1gci), na primeira proposta da página, com antes e depois,
claro e escuro, 1440 e 1280. Só entra no site com o Sim do Josué.

## O que o Aaron pediu
Manter os blocos que ele escolheu para o Início (cartão da prova, continue de onde parou, plano de hoje,
meta da semana, seus simulados, seu desempenho, preparação para a prova) e tirar a cara de "feito por IA":
mais elementos de estudo, mais 3D, mais imagem, mais cor das matérias, bordas e sombras trabalhadas, interativo.

## O que mudou em cada bloco
- **Cartão da prova:** mesmo cartão em tinta com canhoto lima. Ganhou uma mesa de objetos 3D do dono
  (livros, globo, frasco, compasso, lâmpada, ampulheta) que acompanham o mouse, anos em forma de tecla que
  afunda e abre a prova do ano, e no canhoto um calendário 3D com a data: ao informar, mostra as semanas que
  faltam (dias, com 3 semanas ou menos) e o selo "sua data", como manda o DESIGN.md.
- **Continue de onde parou:** véu verde da Biologia, a célula 3D grande, "Biologia" em Dancing Script e a
  posição como bolinhas de cartão-resposta (questão 7 de 18).
- **Plano de hoje:** três peças lado a lado, na ordem (1º, 2º, 3º escritos à mão), cada uma com o objeto 3D e a
  cor da matéria; a revisão mostra o número em marca-texto lima ("14 questões para revisar"); a bolinha marca
  como feito e a contagem "0 de 3" acompanha.
- **Meta da semana:** anel e pilares em relevo por dia, as caixas tracejadas dos dias que faltam com a nota
  "20 por dia" à mão; alvo 3D.
- **Seus simulados:** cada simulado é uma tira de papel com a nota escrita à mão e circulada; cronômetro 3D.
- **Seu desempenho:** três números em caixas rebaixadas, troca de período com fundo que desliza, barras em
  relevo com a arte de cada matéria.
- **Preparação para a Unesp:** virou um cartão-resposta em folha de caderno, uma bolinha por tema (72 no
  total, 45 preenchidas); "Onde falta mais" ao lado acende a linha da matéria.

Os números são os mesmos do "antes" (dados de exemplo), com uma correção de conta: o "antes" diz
"faltam 58: 15 por dia até domingo", mas com 3 dias restantes dá uns 20 por dia; a proposta mostra 20.

## Revisão independente (15/12/2026)
Um revisor que não fez o trabalho conferiu em 1440 e 1280, claro e escuro. Apontou 1 defeito grave (anel de
foco do teclado sumia no canhoto lima), 9 médios e alguns leves; foram corrigidos: foco no padrão do sistema
(2 px, afastado 2 px), texto dos botões com contraste de 4,8:1 ou mais, sombras coloridas trocadas por sombra
neutra, etiquetas repetidas reduzidas, textos que quebravam ou vazavam em 1280, foco que se perdia ao salvar
a data, rótulo duplicado no formulário da data.

**Ficou como está, para o dono saber:** a tela ficou mais alta (2.759 px contra 2.013 px do antes, em 1440).
Com isso, os botões do Plano de hoje ficam abaixo da primeira tela (no antes, o primeiro aparecia sem rolar);
o botão "Continuar" segue na primeira tela.

## Onde a proposta sai do DESIGN.md de hoje (para o Josué decidir)
- Cartões com sombra em camadas (o DESIGN.md pede cartão sem sombra por padrão e "borda primeiro"); cantos de
  22 px (o sistema usa 14 e 18).
- Botões em relevo, com base de 4 px, que afundam 3 px ao apertar (o sistema: cor chapada, desce 1 px);
  alturas 44/50/36 (o sistema: 46/56/38).
- Objetos 3D com sombra no chão e que se mexem: os do cartão da prova seguem o mouse e os demais giram um
  pouco no hover (a regra de ícones diz "sem animação" e sem sombra).
- 7 objetos novos, fora das matérias, nas cores da marca (lima, tinta e creme).
- Caveat em notas à mão (notas dos simulados circuladas, "1º/2º/3º", "a melhor", "20 por dia"); o sistema
  reserva a Caveat para contas e fórmulas.
- Lima em mais de um detalhe por tela (anel, pilar de hoje, bolinhas de feito, dias seguidos).
- Título de bloco em 26 px/800 (o sistema: 21 px/700; o antes já usa 24/800).
- "Sua prova" e "Data da prova" deixam de ser em maiúsculas espaçadas; os botões perdem a seta.
- O ano abre um painel com "Fazer este simulado" (no DESIGN.md o ano abre direto o simulado).
- Revisão no Plano de hoje como cartão com objeto e botão (no DESIGN.md: número em marca-texto com seta);
  dias seguidos como sete bolinhas (no DESIGN.md: feixe de luz).

## Arquivos
- `fonte/main.html`, `mesa.html`, `ingresso-fim.html`: o conteúdo novo da aba.
- `fonte/pro.css`, `fonte/pro.js`: estilos e interações.
- `fonte/monta.py`: junta o conteúdo novo com a casca do site (menu, topo, fundo) copiada de
  `inicio/corrigido.html` do artefato e gera `inicio/pro.html`. Os caminhos apontam para a pasta de trabalho
  da sessão; ajustar antes de rodar.
- `fonte/corta.py`: recorta o fundo das imagens geradas (rembg + preenchimento dos miolos claros).
- `objetos-novos/`: os 7 objetos gerados no Nano Banana 2 (PNG recortado e o texto do pedido de cada um):
  cronômetro, alvo, prancheta, cartão-resposta com lápis, calendário, gráfico de barras e fichas de revisão.
  As referências de estilo foram `docs/capas/historia/AMPULHETA.png`, `matematica/ABACO.png` e
  `fisica/LAMPADA.png`. A prancheta foi gerada e não entrou na tela.
- As peças 3D das matérias vêm de `docs/capas/` (artes do dono) e de `app/public/conteudo/capas/ic-*.webp`.

## Custo
7 imagens no Nano Banana 2 (1K). Nenhum outro serviço pago.
