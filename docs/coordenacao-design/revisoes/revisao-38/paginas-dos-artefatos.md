# Revisão E — a moldura das duas páginas de artefato (Início :8998 e Simulados :8999)

Escopo: só a moldura (carga, rolagem, escala, comparação, respostas). As telas de dentro não foram revisadas.
Como medi: Chromium do Playwright sem tela, em 1440x900 e 1280x800 (mouse) e 1180x820 e 1366x1024 (toque), um contexto novo por cenário. A máquina estava com carga de 8 a 13 em 4 núcleos por causa dos outros revisores: os tempos são indício; cada achado está preso a uma causa no código.
Pasta das provas: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/ (programas `t*.cjs`, saídas `t*.json` e `t*.log`, fotos em `shots/`). Nenhum arquivo fora dessa pasta foi alterado.

Total: 3 graves, 14 médios, 16 leves.

---

## GRAVE

### G1. O comentário escrito depois de marcar a resposta não é gravado, e a página continua dizendo que salvou
- Onde: as duas páginas, toda proposta com rádios (medido em `#op37-obs` do Início e `#r30-obs` dos Simulados).
- Passos: marcar "Peço mudanças" (grava na hora, com comentário vazio); escrever o porquê na caixa; não clicar em "Salvar minha resposta"; recarregar.
- Prova: depois de digitar, o registro local continua `{"comentario":"","resposta":"Peço mudanças"}`; ao recarregar, a resposta volta e a caixa de comentário volta vazia. Com um banco de mentira que funciona, o aviso fica "Resposta salva no artefato. Falta escrever o porquê no comentário." com o texto já digitado na caixa, e a última gravação enviada tem `comentario:""`. Reproduzido 4 vezes: Início e Simulados, em 1180 com toque e em 1440 com mouse (/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t7-t1180.json e /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t7-d1440.log, linhas S1.3, S1.4 e "S2 ok → escreveu o porquê sem Salvar").
- Causa: `pagina/index.html` linhas 1076 e 1077: só o `change` dos rádios e o clique no botão chamam `op37Salva`; a caixa de texto não tem nenhum ouvinte. O mesmo no bloco r30 de `sim/index.html` (linha 1002 em diante).
- Correção: gravar também no `input` da caixa (com espera de uns 600 ms) e no `blur`; enquanto houver texto não gravado, o aviso diz "Comentário ainda não salvo".

### G2. A página do Início pesa demais: parada, ocupa 97% do fio principal; rolando, trava por segundos
- Onde: http://127.0.0.1:8998/index.html inteira. A página dos Simulados não tem o problema (parada: 0% e 0 layouts por segundo; 8 MB de memória de JS).
- Medidas (1180 com toque; mediana de 3 janelas de 5 s com a página parada no topo):
  - página como está: 97,5% do fio principal ocupado (94,5 / 97,5 / 99,3), 95 layouts por segundo, 720 recálculos de estilo por segundo, 133 quadros (frames) vivos, 72 MB de JS;
  - sem os quadros antigos que carregam de início (rodadas 9 a 5, "novo visual", cópias, opções, painel, notícias, mascote): 23,2%;
  - só as rodadas 37, 36 e 35: 13,7%; só a rodada 37: 6,6%.
  - Carga inicial em 1440: 893 pedidos, 156 documentos HTML, 69,9 MB (18,7 MB só de HTML), 130 quadros; primeira proposta utilizável em 5,7 s (1440) e 4,6 s (1180), mediana de 3, com servidor local. Altura da página: 92.099 px, 42 seções.
  - Depois de rolar a página inteira: 25 telas de cerca de 1 MB vivas ao mesmo tempo (20,7 MB de HTML; 34 MB somando todos os documentos), 161 quadros, 165 documentos, memória de JS de 87 para 148 MB, perto de 1.950 pedidos (183 MB ao chegar na rodada 19); parada no topo depois disso: 99,8% ocupado, 236 layouts por segundo, 1.355 recálculos por segundo.
  - Rolagem: 99 passos que deveriam levar 21,8 s levaram 130 s; em outra execução, 230 de 846 quadros de tela passaram de 100 ms e a pior parada foi de 6.950 ms.
  - Atraso do toque num botão da barra (do toque até pintar): mediana 66 ms, pior 143 ms com a página inteira; 43 ms e 46 ms só com a rodada 37; 24 ms nos Simulados.
- O que mais pesa, em ordem:
  1. Propostas antigas, fora da tela, que carregam de início e animam sem parar: `inicio/pro6.html?op=b`, `inicio/pro5.html` (2), `inicio/pro.html` (2), `inicio/pro-v3.html` e `mascote.html` (5 cópias) rodam `requestAnimationFrame` contínuo, cerca de 65 vezes por segundo cada. Sozinhas respondem por cerca de 74 dos 97 pontos.
  2. Nada é descarregado ao sair da tela: 15 dos 34 quadros de primeiro nível não têm `loading="lazy"` (op37, op28, op25, op9, op8, op7, op6, novo, pro, ad, inicio2, opcoes, estat, login, inicio) e os 19 com `lazy` nunca voltam a `about:blank`.
  3. Cada quadro de comparação roda `setInterval(ajusta, 1200)` para sempre (`pagina/inicio-pro37.html` linha 143, `inicio-pro36.html` linha 165 e os demais), mesmo fora da tela.
  4. A proposta tirada com "Tirar da página" continua carregando depois de recarregar (os 4 documentos da rodada 37 foram pedidos de novo; 168 documentos no total).
- No iPad: não medi em iPad de verdade. O que dá para afirmar é estrutural: 133 a 161 documentos vivos, 70 a 148 MB só de JS (fora imagens e 3D) e um fio principal que não descansa são o cenário em que o Safari do iPad recarrega a aba sozinho e esquenta o aparelho; toques e rolagem atrasam porque o fio principal está sempre ocupado.
- Correção: um `IntersectionObserver` na página de fora que só põe o `src` do quadro quando ele chega perto da tela e devolve `about:blank` quando se afasta mais de 2 telas (guardando a altura para a página não pular); `loading="lazy"` nos 15 que faltam; trocar o `setInterval` pelo `ResizeObserver` que já existe; não carregar o quadro de proposta tirada; e levar as rodadas já respondidas para outra página.
- Provas: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t11-t1180.log, /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t10-t1180.json, /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t13-d1440.log, /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/t2-inicio-t1180.json. Medido 2 vezes (execuções t2 e t10) mais a decomposição de t11.

### G3. Depois de descer algumas propostas, o desenho 3D das telas vira um quadrado branco, inclusive na primeira proposta
- Onde: página do Início; o `canvas` 3D (`.pv-c3`, de `inicio/pista/cam3d.js`) dentro das telas das rodadas 37 a 18.
- Passos: abrir a página em 1440 e descer proposta por proposta. Ao chegar na rodada 34 (4ª) aparece o primeiro contexto perdido; ao chegar na rodada 31 (7ª) já são 7 perdidos, entre eles o da rodada 37, a primeira da página. Voltar para cima: o lugar do camaleão e do carro 3D é um quadrado branco.
- Prova: 32 a 40 avisos "Too many active WebGL contexts. Oldest context will be lost." no console; 12 a 14 contextos perdidos depois de percorrer a página. Fotos conferidas: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t12-t1180-pista-r34-antes.png (camaleão inteiro) e /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t12-t1180-pista-r34-depois.png (quadrado branco de 358x179 px no lugar); /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t13-d1440-perdido-r36.png (quadrado branco de 151x151 px em cima da pista, na 2ª proposta). Reproduzido em 2 contextos (1180 rolando tudo; 1440 descendo seção por seção). Em 2 de 2 conferências o quadrado continuou branco depois de 2,5 s na tela; quais telas perdem o 3D muda conforme a ordem de carga (em 1180, depois de rolar tudo, a rodada 37 escapou; em 1440 ela perdeu).
- Causa: o navegador limita os contextos WebGL vivos por página (16 no Chrome de computador) e a página mantém todas as telas com 3D vivas ao mesmo tempo (G2). O tratamento de `webglcontextlost` dentro das telas não é do meu escopo.
- Correção: a mesma de G2 (descarregar o quadro que saiu da tela libera o contexto). Vale também a tela de dentro mostrar a imagem parada quando perde o contexto.
- Não medi no Safari do iPad, que tem limite próprio.

---

## MÉDIO

### M1. "Peço mudanças" e "Recuso" são gravados sem o porquê
- Onde e passos: as duas páginas; marcar "Peço mudanças" ou "Recuso" sem escrever nada.
- Prova: grava `{"comentario":"","resposta":"Peço mudanças"}`, o resumo do topo passa a mostrar a resposta, e o aviso só acrescenta " Falta escrever o porquê no comentário." (t7, S1.2 e "ok → Recuso sem comentário", 4 execuções).
- Causa: `op37Salva` grava antes de olhar o comentário. A regra da página de aprovação diz que nas duas respostas o porquê é obrigatório.
- Correção: nessas duas respostas, não gravar nem pôr no resumo enquanto a caixa estiver vazia; pôr o foco na caixa e avisar "Escreva o porquê para salvar".

### M2. Se a gravação no banco não responder, o aviso fica em "Salvando…" para sempre
- Passos: banco de mentira em que `set()` nunca termina; marcar "Aprovo".
- Prova: "Salvando…" aos 0,2 s, 1,5 s, 6 s e 13 s, nas duas páginas, em 2 execuções cada (t7, "banco=pendura"). Se o que trava é `claude.use('db')`, a espera prevista no código é de até 40 s.
- Causa: `await db.doc(...).set(...)` sem limite de tempo (`pagina/index.html`, função `op37Salva`, linha 1067 em diante); o limite de 40 s existe só em `pegaDb` (linhas 938 a 948).
- Correção: `Promise.race` com 8 s também no `set`; ao estourar, a mesma mensagem de falha que já existe.
- Com o banco ausente (o caso daqui) a página se comporta de forma honesta: "Salvando…" por cerca de 5 s e depois "Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco." Com o banco recusando, a mesma mensagem em 0,3 s.

### M3. Depois de recarregar, a página não diz se a resposta chegou ao artefato, e pode não repor a resposta
- Prova: (a) depois de recarregar, a resposta só reaparece cerca de 5 s depois (a reposição espera `pegaDb`), e nesse intervalo o resumo mostra "nenhuma"/"sem resposta"; (b) o aviso fica vazio, mesmo quando a resposta só existe neste navegador; (c) se o usuário digitar na caixa antes da reposição, o rádio nunca volta e o resumo fica em "nenhuma" (t7, S1.4, S1.6 e S1.8, 4 execuções).
- Causa: a rotina de reposição espera o banco antes de ler o `localStorage` e desiste se a caixa já tiver texto.
- Correção: repor do `localStorage` na hora, sem esperar o banco; conferir com o banco depois; se a resposta só existe no navegador, dizer isso no aviso e tentar gravar de novo sozinha.

### M4. "Gerar minha resposta" não inclui nenhuma das rodadas novas, e o texto de abertura manda usá-lo
- Onde: botão `#gerar` no fim das duas páginas (y de cerca de 82.000 px no Início).
- Prova: com "Aprovo" na rodada 37 e "Recuso" na 36, a saída do Início começa por "Aba Início mais profissional (sem bolinhas, barras de volta e menos ícones): sem resposta", lista só propostas antigas e ainda traz escolhas que o usuário nunca fez ("Início corrigido, itens que tirei: Caixa da revisão inteira…"). Nos Simulados a saída inteira é "Aba Simulados, escolha de prova e ano: sem resposta", com "aprovo" e "recuso" marcados nas rodadas 30 e 25. 2 execuções (t9 em 1180 e 1440, T8).
- Causa: o gerador (`pagina/index.html` linhas 1978 a 2000) só lê os campos das propostas antigas. O texto do topo ainda diz "Marque uma opção de texto e uma de design e clique em “Gerar minha resposta” no fim da página." (linha 68) e, nos Simulados, "Escolha uma opção no fim da página; ela fica salva aqui."
- Correção: tirar o botão e as duas frases, ou fazer o gerador listar todas as rodadas a partir do mesmo dado do resumo do topo.

### M5. Simulados: a barra do topo diz "ainda não salvo" depois de a proposta dizer "Resposta salva no artefato."
- Prova: `#estado-salvo` continua "ainda não salvo" em todos os cenários, inclusive com o banco funcionando (t7, coluna estadoTopo, 2 execuções).
- Causa: `#estado-salvo` (`sim/index.html` linha 535) só é atualizado pela escolha antiga do fim da página.
- Correção: tirar o texto da barra ou ligá-lo ao último salvamento de qualquer proposta.

### M6. "Tirar da página": o botão da proposta seguinte cai exatamente debaixo do dedo
- Passos: tocar em "Tirar da página" da 1ª proposta e tocar de novo no mesmo ponto.
- Prova: o botão da próxima proposta fica na mesma posição ([1005,260] no Início e [1005,255] nos Simulados em 1180; [1265,260] e [1265,255] em 1440) e o segundo toque tira também a segunda proposta. O "Desfazer" do aviso (9 s) traz de volta só a última; a outra fica numa lista fechada no fim da página (y = 82.779 px no Início). 4 execuções.
- Causa: `tira(x)` esconde a seção e a seguinte sobe para o mesmo lugar; não há confirmação nem intervalo.
- Correção: no lugar da seção tirada deixar uma faixa "Proposta tirada · Desfazer" (o botão seguinte não sobe para o mesmo ponto), ou ignorar toques em "Tirar da página" por 600 ms depois de uma retirada.
- O resto funciona: é só ocultação (`section.hidden`), vale até "Trazer de volta", fica em `localStorage` (`aprendice-aaron-inicio-tiradas` e `aprendice-aaron-simulados-tiradas`) e no banco (`prototipos/_tiradas` e `respostas/_tiradas`); chaves separadas, sem conflito entre as duas páginas; o resumo do topo continua listando a proposta tirada.

### M7. A barra fixa do Início ocupa até 23,5% da janela e cobre os títulos
- Medida: altura da `.barra` com o resumo de 38 itens: 151 px em 1440 (16,8% da janela, 6 linhas), 172 px em 1280 (21,5%) e em 1366, 193 px em 1180 (23,5%, 8 linhas). Nos Simulados: 68 px. Foto conferida: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t15-ini-t1180-topo.png.
- Títulos cobertos ao chegar por âncora, "Desfazer" ou "Trazer de volta": Início, rodadas 37 a 20 (`scroll-margin-top: 150px`): 0 a 2 px cobertos em 1440, 22 px em 1280 e 1366, título inteiro coberto em 1180; seções mais antigas (sem `scroll-margin-top`): cobertas em todas as larguras. Simulados: título inteiro coberto (0 a 33 px sob a barra de 68) em todas as larguras. 2 execuções (t8 e t9).
- Causa: resumo com uma entrada por rodada dentro da barra `position: sticky`; `scroll-margin-top` fixo em 150 px, e ausente nas seções antigas e em toda a página dos Simulados.
- Correção: na barra, uma linha só ("3 respondidas de 38 · ver resumo") que abre a lista; `scroll-margin-top` igual à altura real da barra, em todas as seções das duas páginas.

### M8. O botão "Claro / Escuro" do topo não muda nada nas propostas novas
- Prova: Início: tocar em "Escuro" só troca imagens de seções antigas; a primeira coisa que muda está em y = 72.612 px (1180) ou 78.070 px (1440), na seção `titulo-login`; o fundo da página continua `rgb(246, 243, 238)`. Simulados: nada muda nas rodadas 30, 25 e 24; a primeira coisa que muda está em y = 13.660 px. 2 execuções por página (t4 em 1180 e 1440; t14).
- Causa: o ouvinte só faz `document.body.className = 'tema-' + tema` (`pagina/index.html` linhas 877 a 880) e, nos Simulados, só mexe em `#antes-img`, `depois-quadro` e `sim-quadro`. Os quadros novos não recebem o tema; o tema delas se troca pelo "Dia / Noite" de dentro da tela.
- Consequência: o botão fica fixo no topo o tempo todo e parece quebrado; a moldura em si não tem versão escura.
- Correção: repassar o tema às telas dos quadros visíveis, ou tirar o botão da barra fixa e deixá-lo só nas seções antigas que ele afeta.

### M9. Início: passar por "Só o antes" apaga o estado da tela "depois"
- Passos: na rodada 37, pôr a tela em "Noite" (ou abrir um menu, digitar na busca); tocar em "Só o antes"; tocar em "Só o depois".
- Prova: tema de dentro "dark" antes, "light" depois; `#depois` vira `about:blank` enquanto está escondido. Reproduzido em 1180 com toque e em 1440 com mouse (t4, passos 1 a 3). Trocar "1440 / 1280" não recarrega e mantém o estado. Nos Simulados as duas telas ficam carregadas e o estado se mantém.
- Causa: `carrega()` em `pagina/inicio-pro37.html` linha 113: `if (!aVista(f)) { if (!emBranco(f)) f.src = 'about:blank'; }`.
- Correção: esconder sem esvaziar enquanto o quadro estiver na tela; esvaziar só quando o quadro inteiro sair da tela (como em G2).

### M10. Mexer numa proposta muda o que outra proposta mostra
- Passos: na 2ª proposta (rodada 36), tocar no exemplo "História"; voltar à 1ª (rodada 37) e trocar a vista para "Só o antes" e de volta para "Só o depois".
- Prova: ao abrir, a rodada 37 mostra "Continue de onde parou · Biologia · Genética: 1ª lei de Mendel · Questão 7"; depois do exemplo tocado na outra proposta, o "antes" e o "depois" da rodada 37 passam a mostrar "História · Independência do Brasil · Questão 39 de 39". 2 contextos novos, resultado idêntico. Foto conferida: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t12-t1180-r37-depois-do-exemplo-r36-0.png.
- Causa: as telas de todas as propostas gravam e leem a mesma chave `sessionStorage['aprendice-onde36-' + aluno]`.
- Correção: cada quadro passa um prefixo próprio para a tela (por exemplo `?caixa=r37`) e a chave vira `aprendice-onde36-<caixa>-<aluno>`.

### M11. Com o dedo ou a roda do mouse em cima do menu lateral da tela, a página não rola
- Onde: Início, rodadas 37 e 36; a faixa do menu lateral da tela (`.lado-rolo`), cerca de 14% da largura da janela e 572 px de altura em 1180.
- Prova: arrastar 260 px com o dedo ali rola 0 px na página, em 10 de 10 tentativas (para cima e para baixo), em 1180 e 1366, nas duas rodadas; a roda do mouse também dá 0 px em 1440 e 1280. Nos outros 12 pontos testados do quadro, o mesmo gesto rola 245 px.
- Causa: `.lado-rolo { overflow: auto; overscroll-behavior: contain }` dentro da tela, que na moldura nunca tem o que rolar e ainda assim segura o gesto.
- Correção: quando a tela está dentro da moldura (`parent !== window`), usar `overscroll-behavior: auto`.
- Nos Simulados não acontece (mapa, título, ingressos e menu lateral rolam de 324 a 366 px).

### M12. A tela "1440" nunca aparece em tamanho real; no iPad o texto fica com 11,6 px e os alvos de toque com 22 a 29 px
- Medida da escala do quadro "1440": 0,954 em janela de 1440; 0,843 em 1280; 0,774 em 1180; 0,903 em 1366 (a coluna útil tem 1376 px por causa de `main { max-width: 1480px; padding: 40px 32px }`).
- Em 1180: texto de 15 px vira 11,6 px e o menor, de 12 px, vira 9,3 px; itens do menu de 38 px viram 29,4 px; "Dia / Noite" 22,4 px; perfil 24,8 px. No Início, 35 a 37 de 47 a 49 alvos ficam abaixo de 44 px e 17 a 19 abaixo de 32; nos Simulados, 55 de 60 abaixo de 44, 33 abaixo de 32 e 17 abaixo de 24 (`.selo` com 23,2 px).
- "Antes e depois" lado a lado: escala 0,38 em 1180 (texto de 15 px com 5,7 px) e 0,47 em 1440 (7,1 px; alvo de 44 px com 20,7 px). Fotos conferidas: /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t4-t1180-vista-lado.png e /tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/e/shots/t15-ini-d1440-lado.png.
- Correção: em janela de 1440 ou mais, deixar o quadro sangrar até a borda (escala 1); abaixo disso, oferecer "Tamanho real" (quadro em 1:1 com rolagem lateral dentro da moldura); no lado a lado, empilhar em vez de dividir a largura quando a escala cair abaixo de 0,6.
- O que passou: nenhuma tela cortada, nenhuma rolagem dentro do quadro, nenhuma faixa vazia, altura acompanha quando a tela cresce ou encolhe, sem rolagem lateral (24 combinações).

### M13. Rodada 36: tocar num exemplo joga a página 921 px para baixo e esconde os próprios exemplos
- Prova: `scrollY` de 2748 para 3669 em 1180; o cartão fica a 322 px do topo e as miniaturas dos exemplos saem da tela, então comparar 2 exemplos exige rolar de volta a cada toque. 3 execuções. Com a vista em "Só o antes", o toque troca a vista sozinho e a página só vai ao cartão entre 3 e 6 s depois, sem nenhum sinal de espera (2 execuções; o tempo cresce com a carga da máquina).
- Causa: `vaiAoCartao` em `pagina/inicio-pro36.html` rola sempre até o cartão; no caminho com recarga, espera o `load` e mais 900 ms (linhas 128 a 132).
- Correção: só rolar se o cartão não estiver visível, ou manter os exemplos numa faixa fixa acima do palco.

### M14. Teclado: 59 Tabs entre "Tirar da página" e o primeiro rádio da mesma proposta
- Prova: em 1440, a partir do botão "Tirar da página" da rodada 37, o foco passa por 5 controles do quadro e por toda a tela de dentro antes de chegar ao rádio "Aprovo" (59º Tab).
- Correção: um atalho "Ir para a resposta" logo depois do título de cada proposta, ou os rádios antes do quadro na ordem do documento.
- O foco é visível em todos os controles da moldura.

---

## LEVE

1. Nenhum retorno ao tocar: as duas páginas de fora têm 0 regras `:active` e 0 transições; o quadro só tem `.atalho:active`.
2. Hover preso depois do toque: a miniatura tocada fica com `:hover` e `transform: translateY(-2px)` (`.vit-l button:hover`, `pagina/inicio-pro37.html` linha 54, fora de `@media (hover: hover)`); o mesmo em `.tira-btn:hover` e `.pro-grupos button:hover`.
3. "Claro / Escuro" do topo com 67x35 px (abaixo de 44).
4. Início: a linha "Escolher" tem 31 px de altura e o rádio 17x17; tocar no título do cartão ("Aprovo") ou no canto do cartão não marca. Nos Simulados a linha tem 44 px, mas o cartão também não marca.
5. Início: depois de recarregar, o cartão da resposta marcada volta sem a borda verde (`.marcada`); nos Simulados volta com ela. Causa: a reposição faz `r.checked = true` sem disparar `change`.
6. Trocar de "Peço mudanças" para "Aprovo" mantém gravado o comentário antigo junto do "Aprovo".
7. Resumo do topo: "Aprovo / Recuso" no Início e "aprovo / recuso" em minúsculas nos Simulados.
8. O aviso de "Tirada da página" corta o título com reticências nos títulos longos (3 de 4 casos).
9. Simulados: os botões de "Mostrar" ("Títulos", "Ingresso aberto") ficam marcados para sempre depois do toque, mesmo trocando o "Aluno"; são ações, não estados.
10. Largura "1280" em janela de 1440: no Início o palco fica colado à esquerda, com 94 px vazios à direita; nos Simulados fica centralizado.
11. Rodada 37 do Início: além do título e das 2 frases, o quadro repete a ideia em mais 3 textos ("sai a caixa do fundo; o título e as matérias ficam soltos na tela" e as legendas de "Antes" e "Depois"). Nas 3 primeiras seções de cada página, título e sub têm 2 frases; subs com 3 frases só em 6 seções antigas (copia-login, copia-inicio, titulo-login, noticias, painel, mascote).
12. O 404 já conhecido é `inicio/pro13.html?jeito=a&tit=icone&pista=3d`, o "antes" da rodada 14 (`inicio-pro14.html`): é pedido quando a rodada 14 carrega, e em "Antes e depois" o lado "antes" mostra "Error response · Error code: 404 · File not found". Nenhum 404 na carga inicial de nenhuma das duas páginas.
13. `pagina/index.html` tem dois documentos empilhados: a linha 1 é um invólucro `<!doctype html><html><head>…<body>` e o `<!DOCTYPE html>` verdadeiro começa na linha 2. O navegador tolera.
14. `sim/index.html`: o bloco r30 procura `#r30-cartoes`, que não existe (sem efeito). `parent.aoOpcaoInicio` e `parent.aoOpcaoSimulados` não existem, mas as chamadas são protegidas.
15. Uma vez em 3 execuções, depois de trocar de vista com a tela ainda carregando, o console registrou 3 erros "THREE.GLTFLoader: Couldn't load texture blob:…" (`inicio/pista/cam3d.js`); não reproduzi nas 2 tentativas seguintes.
16. Português: título e h1 dos Simulados "Alterações simulado aron" (no Início é "Alterações Aaron": falta um "a", a maiúscula e o plural); aspas retas em "Meus resultados" na sub da rodada 25 e curvas na rodada 30; frases de abertura desatualizadas nas duas páginas (M4). Nos demais textos da moldura das 3 primeiras seções de cada página não achei erro de ortografia, acento ou concordância.

---

## Cobertura: o que foi testado e passou

- Carga dos Simulados: 3 execuções em 2 larguras; utilizável em 0,7 s (1440) e 1,3 s (1180), 20 pedidos, 7 documentos, 11 de 14 quadros com `lazy`; parada, 0% do fio principal; rolagem de 237 quadros de tela com 6 acima de 34 ms e pior de 100 ms.
- Escala e altura: 24 combinações (3 primeiras seções x 2 páginas x 4 janelas) sem corte, sem rolagem interna, sem faixa vazia e sem rolagem lateral; a altura acompanhou 4 mudanças (destino, voltar, matéria do plano, aluno novo).
- Controles do Início (rodadas 37 e 36), toque em 1180 e mouse em 1440: 3 vistas, 2 larguras, 6 exemplos, 12 trocas rápidas; estado final sempre coerente e posição de rolagem da página preservada (444 e 384 px, sem mudança).
- Controles dos Simulados (rodadas 30 e 25), toque em 1180: 3 vistas, 2 larguras, 4 botões de "Mostrar" (o alvo para 96 px abaixo do topo, com a barra em 68), 2 alunos, 3 visuais de cartão, 10 trocas rápidas; sem recarga, sem pulo de rolagem; o "antes" carrega em cerca de 0,4 s na primeira vez.
- Navegação dentro da tela (Início): ir a um destino e "Voltar ao Início" devolve a rolagem exata (diferença de 0 px em 3 caminhos).
- Dedo: 12 pontos do quadro do Início e 4 dos Simulados rolam a página de fora; arrasto horizontal não desloca a página.
- Respostas: 50 verificações por execução, 2 execuções (toque e mouse); 5 modos de banco; 3 trocas seguidas geram 3 gravações em ordem; o resumo do topo bateu com o marcado em todos os casos.
- "Tirar da página": tirar, desfazer, recarregar, trazer de volta, 2 páginas x 2 execuções; a altura do quadro volta certa.
- Erros: 0 `pageerror` em todas as execuções; nenhum id duplicado; nenhum `name` de rádio repetido entre seções; 68 funções globais `ao*` sem colisão; console só com avisos de WebGL.
- Foco do teclado visível em 5 tipos de controle da moldura (seletores, rádio, caixa de comentário, "Salvar minha resposta", "Tirar da página").

## O que não deu para testar

- iPad de verdade (Safari): memória, recarga automática da aba, limite de contextos WebGL, `overscroll-behavior` e inércia da rolagem. Tudo foi medido em Chromium com toque emulado.
- O banco real do artefato: aqui `window.claude` não existe. Os modos "funciona", "recusa" e "não responde" foram simulados com um banco de mentira; não sei qual deles ocorre no artefato publicado, nem se há nova tentativa de gravação quando o banco volta.
- Tempos absolutos: a máquina estava com carga de 8 a 13 durante todas as medidas; valem as proporções e as contagens (quadros, documentos, layouts por segundo), não os segundos.
- O peso com compressão de rede: o servidor local não comprime; os 69,9 MB da carga inicial são bytes sem compressão.
- Estado mantido dentro das telas dos Simulados ao trocar de vista: confirmei que os quadros não recarregam, mas minha leitura do tema de dentro não funcionou nessa tela; não há prova direta.
- Seções além das 3 primeiras de cada página: só carga, peso, âncoras e estrutura; os controles delas não foram exercitados.
- `prefers-reduced-motion` e Lighthouse na moldura: não rodados.
