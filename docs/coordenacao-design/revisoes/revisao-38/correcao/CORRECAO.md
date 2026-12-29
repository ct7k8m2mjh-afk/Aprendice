# Rodada 38 — CORREÇÃO (depois da revisão)

O designer (Aaron) leu a revisão e respondeu, palavra por palavra:

> "Claude, pode ajustar tudo já. Só vou te pedir uma coisa com cuidado. Não altere mais nada em relação a design, tá? Os ajustes que você for fazer, faça ajustes só necessários, entendeu? O que você viu aí que é necessário. O que você precisar fazer em relação a design, você me avisa, tá?"

## A regra que manda em tudo: O VISUAL NÃO MUDA

Critério objetivo, que você vai PROVAR com teste: **com a tela parada (sem dedo, sem mouse em cima, sem foco de teclado), a tela corrigida é idêntica, pixel a pixel, à tela de antes**, em 1440x900 e 1280x800, no tema claro, em todos os estados que a correção não conserta de propósito. Nada de mexer em cor, fonte, tamanho, espaçamento, posição, canto, sombra, texto de interface, ícone, ordem dos blocos ou altura de bloco.

O que É permitido (correção necessária):
1. **Erro de programação / de comportamento**: lógica, foco, corrida, dado errado calculado pela tela, proteção contra dado inesperado, acessibilidade de código (aria, tabindex) sem efeito visual.
2. **Consertar o que já estava desenhado e não funcionava**: um botão que deveria estar visível e está cortado; uma animação que já está escrita no CSS e nunca roda; uma transição que não inclui a propriedade que o `:active` muda (o botão "estala").
3. **Resposta ao toque**: só com o padrão de "apertado" que a MESMA tela já usa em botões da mesma família (ex.: se as teclas descem 2 px em .12s, a tecla irmã que não reage ganha exatamente isso; se os cartões fazem scale .97, o cartão irmão ganha exatamente isso). Mesmo valor, mesma duração, mesma curva. Nunca inventar um efeito novo. Em repouso nada muda.
4. `-webkit-tap-highlight-color: transparent` e `touch-action: manipulation` nos botões/links que têm (ou passam a ter) `:active`.
5. Regras de `:hover` que valem no toque: neutralizar SÓ quando `matchMedia('(hover: none)')` é verdadeiro (com mouse, nada muda em nada).
6. Erro de português em texto (singular/plural, regência) — só a palavra errada.
7. Tema escuro: só legibilidade de texto ilegível (trocar a cor do texto), nada mais.

O que NÃO é para fazer (é design; fica numa lista "PRECISA DE DESIGN" no seu relatório, com sua sugestão em uma linha):
- aumentar botão, alvo de toque ou vão; reservar altura para a tela não pular; mover selo/pino; mostrar texto novo no cartão; mostrar botão que hoje está escondido; quebrar/encurtar texto; mudar duração de animação que já roda; qualquer coisa que mude a tela em repouso.
- Na dúvida se é design: NÃO faça, e ponha na lista.

Também fora: celular/tablet (layout), tema escuro além da legibilidade, mudar dado de prova que exige decisão do dono (ex.: ano 2027), inventar dado (ex.: tempo correto de uma prova), histórico do navegador/recarregar (isso é do site de verdade, não do protótipo).

## Como entregar

- NÃO edite o arquivo original. Escreva um programa Python `r38.py` na sua pasta, que lê o original e grava o arquivo novo, fazendo cada troca por texto exato com `assert` (o trecho antigo existe exatamente 1 vez), como: `def troca(s, a, b): assert s.count(a) == 1, a[:60]; return s.replace(a, b)`. CSS novo e JS novo em arquivos `r38.css` e `r38.js` na sua pasta, inseridos pelo `r38.py`. Rodar `r38.py` duas vezes dá o mesmo resultado. Comente no código, em português, o porquê de cada correção (uma linha).
- Nunca rode expressão regular pesada sobre o HTML de 1 MB (tem imagens em base64): use `str.find`/`index`.
- Cada correção com o seu número da lista abaixo (C1, C2…) no comentário e no relatório.
- Teste `t38.cjs` (Playwright, `NODE_PATH=$(npm root -g) node t38.cjs`, tempo limite generoso): (a) um teste por correção, que FALHA no arquivo antigo e PASSA no novo; (b) regressão: os fluxos principais continuam funcionando, 0 `pageerror`, 0 `console.error`; (c) **prova do visual**: capturas em repouso do antigo e do novo, comparadas pixel a pixel (use `pixelmatch`/`pngjs` instalados na sua pasta, ou compare os buffers PNG), em 1440 e 1280, em pelo menos 10 estados; animações que rodam sozinhas atrapalham a comparação: congele-as nos dois lados do mesmo jeito (`page.emulateMedia({ reducedMotion: 'reduce' })` e/ou esperar o fim, esconder `canvas` WebGL e vídeo nos dois lados) e diga o que congelou. Toda diferença tem de ser explicada por uma correção da lista.
- Só Playwright. Não use as ferramentas chrome-devtools. Não instale navegador. Não publique nada, não toque em artefato, não faça commit. Não mexa fora da sua pasta, a não ser o arquivo de saída indicado na sua tarefa.
- Se uma correção da lista se mostrar arriscada ou exigir mexer no visual, NÃO force: deixe de fora e explique.
- Relatório final em português do Brasil, em `<sua pasta>/CORRECAO-RELATORIO.md`, e o mesmo texto como resposta: (1) tabela das correções: número | feito / não feito | como | teste que prova; (2) resultado da prova do visual (quantos estados, quantos pixels diferentes, quais diferenças e por quê); (3) lista PRECISA DE DESIGN; (4) o que não deu para testar. Sem enfeite, números exatos, e diga claramente o que falhou.
