# Letras ao lado da imagem: defeitos achados pelos revisores da coordenação

> Consertado e no ar em 31/12/2026 (8a8a3b2db). Fica como registro.

Pedido da coordenação geral ao Ateliê (31/12/2026). Entrega revisada: `atelie-print-responder-ao-lado`, c1bbbf06a (no ramo do site desde 600d50b07; ainda não publicada). Cinco revisores independentes compararam o site de hoje (ANTES) com a entrega (NOVO), em 1366x657, 1366x768, 1440x900 e 1280x720. Três fecharam; dois ainda rodam (a medida em 120 questões e as telas que não podiam mudar). Se acharem mais alguma coisa, vem numa mensagem só.

**A entrega não vai ao ar com os itens 1 a 4.** O desenho aprovado não muda: é só fazer a tela cumprir o que o `DESIGN.md` já diz.

## O que consertar

1. **Recarregar a questão respondida muda o tamanho da imagem** (dois revisores, confirmado por um terceiro). Passos: abrir, tecla `a`, Enter, esperar 1,5 s, medir a largura de `.q-print`; F5; medir de novo.
   - `#/m/mat/q/d463edb8`, 1366x657: 347 px antes do F5, 580 depois (letra gigante). Em 1280x720 com o menu fechado: 276 para 596. Em 1366x768: 291 para 580.
   - `#/m/mat/q/2eba8a7e`, 1440x900: 430 para 624. `#/m/bio/q/P0a240e7`, 1366x657: 448 para 522, e o cartão passa a rolar.
   - `#/m/fis/q/P5a8e1671`, 1366x768: 331 para 360 (4 de 4). `#/m/qui/q/P806ca45`, 1440x900: 711 para 699. `#/m/ing/q/P0a9cb507`, 1366x657: 706 para 540 em 2 de 12 recargas.
   - Em 30 de Matemática, 1366x657: 4 aumentam (15, 44, 66 e 233 px); no ANTES, nenhuma.
   - Causa medida: na primeira chamada de `ajusta` depois do F5 a imagem ainda não está completa (`complete=false`), a escala da letra cai em 1, o bloco `if (cedeu && !mediuSem)` calcula `wAntes` com essa escala e fecha com `mediuSem = true`; quando a imagem completa, a conta não é refeita. E a conta de "como estava antes" depende de `pe.offsetHeight`, que muda com a largura do momento.
   - Regra (DESIGN.md): "quem recarrega ou volta por "Questão anterior" encontra a imagem do mesmo tamanho".

2. **Chegar por "Questão anterior" ou "Próxima" numa questão já respondida: a imagem aparece com a largura da vizinha e muda de tamanho com movimento** (dois revisores).
   - `mat 8196566b`, 1366x768: aparece com 337 px (a largura da questão seguinte) e cresce até 439 em 0,3 s. `qui P806ca45`, 1366x657: de 442 para 412.
   - `mat P870bab7`: reabre em 303 px, cresce e para em 316, não nos 338 em que ficou ao responder.
   - Esperado: a imagem já chega do tamanho em que o aluno a deixou, sem transição ao trocar de questão.

3. **Clique duplo em "Próxima questão" age na questão seguinte** (regressão; no ANTES nada acontece).
   - 1366x657, `#/m/mat/q/P94792b24`: `a`, Enter, 1,5 s, clique duplo em "Próxima questão" (intervalos de 90, 130 e 250 ms): a questão seguinte abre com a imagem ampliada por cima da tela (a lupa).
   - 1440x900, `#/m/mat/q/P47b65747`: o segundo toque cai no link "Fonte" da questão seguinte e abre o site da banca em outra aba.
   - Causa: o botão passou para o pé do cartão, e a questão nova tem a imagem ou o link da fonte nesse lugar; a trava de clique duplo só vale para o "Confirmar".
   - Regra (DESIGN.md, "Enter na questão"): o mesmo toque nunca faz duas coisas, nem o clique duplo.

4. (Mudou em 31/12/2026, 22h00 de Brasília: legível vem primeiro. Depois da resposta a imagem nunca passa de 55% da escala de leitura para baixo; se com o pé ela não cabe a 55%, o pé fica a uma rolagem curta; se nem a questão cabe, a imagem não muda de tamanho e rola. O texto abaixo é o pedido de antes.) **Depois de responder, o pé da imagem ("Ampliar" e "Fonte") some atrás da linha da resposta.**
   - `#/m/fis/q/P4bd9fa8f`, 1366x657: a imagem vai de 320 para 288 px, cede 39 px para uma linha de 80; o cartão passa a rolar 60 px e o pé inteiro fica atrás da linha.
   - Entre as que cabiam inteiras antes da resposta, em 1366x657: Física 8 de 16; Matemática 5 de 20 com o pé atrás da linha e 7 de 20 com rolagem nova ("Ver em texto" escondido). No ANTES: 2 de 14.
   - No código, o ramo `cedeu` usa `Math.min(wAntes * 0.9, ...)`; a variável `piso`, onde está o 0,5, não é lida nesse ramo. O DESIGN.md diz "a imagem inteira cede só essa altura, até 50%". Faça o código cumprir a frase (o que estava à vista antes da resposta continua à vista).

5. **Dica comprida cortada no pé do painel, sem sinal de que rola** (três revisores). 1366x657, `mat P870bab7`: a dica tem 220 px e a caixa dela 183; a última linha fica escondida. Com o aviso "Você já respondeu" em duas linhas, piora. Um revisor experimentou, só na página aberta: `flex: none` na dica, o painel rolando (`overflow-y: auto` em `.q-resp.no-painel:not(.com-texto)`) e `scrollIntoView({ block: 'nearest' })` na dica ao abrir; a dica apareceu inteira e letras e "Confirmar" continuaram à vista.

6. **A questão seguinte herda a classe `sem-respiro`** e abre sem o respiro de 6 px no topo da imagem. `#/m/mat/q/P77e8b288`: `a`, Enter, "Próxima questão" (abre `P871d0a5c` com borda 0; aberta direto tem 6 px). Em 34 de Matemática com cabeçalho cortado: 2 abrem sem respiro; no ANTES, 0 de 47. A classe só é recalculada no fim de `ajusta`, que agora sai antes em `cedeu && !inteiro`.

7. **Teste.** Nenhum teste automático cobre a regra nova. Com os consertos, entram pelo menos: F5 depois de responder mantém a largura; clique duplo em "Próxima questão" não aciona nada na questão nova; a classe `sem-respiro` não passa de uma questão para a outra.

## Já existia no ar (conserte junto se for de minutos; senão, entrega separada)
- Teoria aberta com o mouse, tecla `H`, letra e Enter: o Enter reabre a Teoria em vez de confirmar (a tecla `H` não tira o foco da aba fechada). No NOVO custa um Enter a mais e esconde as letras.

## O que passou
- Lighthouse: 100 em acessibilidade, antes e depois de responder. Confere do ramo junto: 2.927 testes.
- Função e teclado: 22 conferências sem erro (letras a–e, Enter uma vez só, Teoria e Fonte antes da resposta, riscar, lupa, tela cheia, 4 alternativas, mudar o tamanho da janela, console limpo).
- A seta "Questão anterior" na linha das letras depois de responder não é defeito: a foto aprovada mostrava a questão 1 de N, que não tem seta.

## Pronto quando (sim ou não)
- Nos passos dos itens 1 e 2, a largura da imagem difere no máximo 3 px, nas quatro janelas, em 30 questões de Matemática e 10 de cada outra matéria?
- Clique duplo em "Próxima questão" (90, 130 e 250 ms) não abre lupa nem link, nas duas janelas?
- Depois da resposta, nenhuma imagem abaixo de 55% da escala de leitura, e "Ampliar" e "Fonte" à vista em todas as que cabem com 55% ou mais?
- A dica mais comprida aparece inteira ou com rolagem visível em 1366x657?
- O seu revisor releu depois do último conserto?
