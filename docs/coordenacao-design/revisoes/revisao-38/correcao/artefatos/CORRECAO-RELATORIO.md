# Correção da moldura das duas páginas de artefato (rodada 38)

Pasta: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-art/`

Resultado em uma linha: 16 correções feitas e provadas, 2 não feitas de propósito (A16 e A18, só informadas), visual da moldura igual ao de antes nos 32 estados comparados, 0 `pageerror` e 0 `console.error`.

## Como foi entregue

- `r38.py` lê os originais de `fix-art/base/` e grava no lugar de verdade; cada troca é por texto exato com `assert` de uma ocorrência só. Rodar duas vezes dá o mesmo resultado (conferido por md5 em 21 arquivos: 0 diferentes).
- `r38.css` (2 linhas) e `r38.js` (198 linhas) são inseridos por `r38.py`, logo antes do primeiro `<script>` de cada `index.html`, como `<style id="r38-css">` e `<script id="r38-js">`.
- Arquivos alterados: `pagina/index.html`, `rev38/sim/index.html` e 17 quadros de comparação (`pagina/inicio-pro16.html` a `inicio-pro37.html`). Os outros `inicio-pro*.html` foram regravados idênticos. Nenhuma tela de dentro foi tocada (`pagina/inicio/*.html`, `rev38/sim/simulados-mapa-*.html`).
- Testes: `t38.cjs` (partes `resp`, `tirar`, `vista`, `quadros`, `copias`, `visual`), `t38_peso.cjs` (`parado`, `rolar`, `pulo`) e `t38_3d.cjs`. Resultados em `t38-*.json` e `t38-*.log`; capturas em `shots/`.
- Os dois servidores que subi para o antigo (8996 e 8995) foram derrubados pelo pid. 8998 e 8999 continuam no ar, já com os arquivos corrigidos.

**Atenção para a coordenação:** `r38.py` reconstrói os arquivos a partir de `base/`. Se for rodado de novo depois que a seção da rodada 38 entrar no `index.html`, ele apaga essa seção. Para rodar de novo, ou atualize `base/`, ou rode o programa da seção nova depois dele.

## 1. Correções

"Falha no antigo / passa no novo" foi medido com o banco de mentira (funciona, recusa, não responde, ausente), nas duas páginas, salvo onde está dito.

| Nº | Situação | Como | Teste que prova |
|---|---|---|---|
| A1 | Feita | Ajudante único `window.__r38.cria` para as 25 propostas com resposta do Início e as 7 de Simulados. O comentário é gravado 600 ms depois de parar de digitar e ao sair da caixa, junto com a resposta marcada. Enquanto há texto por gravar, o aviso que já existe diz "Comentário ainda não salvo."; depois, "Resposta salva no artefato." | `t38.cjs resp`, A1: antigo falha, novo passa, nas duas páginas |
| A2 | Feita, onde a rodada já tinha a regra | "Peço mudanças" ou "Recuso" com a caixa vazia: nada é gravado, o resumo não muda, o foco vai para a caixa e o aviso diz "Escreva o porquê para salvar.". Ao escrever, grava (A1). Vale para 18 das 25 propostas do Início e para as 7 de Simulados. Ficaram de fora as 7 antigas do Início que nunca tiveram essa regra (rodadas 14, 9, 8, 7, 6, "novo visual" e "Início profissional") | `resp`, A2: antigo gravava "Recuso" vazio e punha no resumo; novo não |
| A3 | Feita | O limite de 8 s agora vale também para a gravação (`Promise.race`). Passando disso, aparece o mesmo aviso de falha que já existia | `resp`, A3: antigo ficava em "Salvando…" para sempre; novo mostra o aviso em menos de 9,5 s |
| A4 | Feita | Ao recarregar, resposta e comentário voltam na hora do que está guardado no navegador, sem esperar o banco. O banco é consultado depois e vence se for diferente e mais novo. Se só existe no navegador, o aviso diz isso (frase que já existia) e a página grava de novo sozinha quando o banco responde. Digitar antes da restauração não impede a opção marcada de voltar | `resp`, A4_naHora (em 350 ms), A4_aviso, A4_reenvia: antigo falha nos três; novo passa |
| A5 | Confirmada | Trocar "Peço mudanças" por "Aprovo" grava o que está na caixa naquele momento e não apaga o texto | `resp`, A5: passa no novo. No cenário que consegui montar, o antigo também passava |
| A6 | Feita | "Gerar minha resposta" lista todas as propostas a partir dos mesmos dados do resumo do topo, mais os comentários de cada uma. O texto antigo só entra se alguma proposta antiga foi mexida. O botão e as frases de abertura não mudaram | `resp`, A6: o antigo não trazia as rodadas novas e trazia escolhas que ninguém fez; o novo traz a resposta e o comentário certos |
| A7 | Feita | Em Simulados, o aviso do topo (`#estado-salvo`) acompanha a última gravação de qualquer proposta | `resp`, A7: antigo ficava em "ainda não salvo"; novo mostra "salvo" |
| A8 | Feita | Depois de tirar uma proposta, toques em qualquer "Tirar da página" são ignorados por 700 ms | `tirar`, A8: no antigo o toque duplo tirava duas propostas; no novo, uma. 800 ms depois o botão volta a funcionar |
| A9 | Feita | `scroll-margin-top` de todas as seções é igual à altura real da barra, medida por JS e guardada na variável `--r38-barra`, atualizada no `resize` e quando o resumo muda de tamanho. A barra não foi tocada | `tirar` em 1280 e 1440: no antigo o título parava em 150 px (ou 0) com a barra indo até 172 px; no novo, o título para exatamente onde a barra acaba (172 em 1280, 151 em 1440, 68 em Simulados) |
| A10 | Feita no Início; não aplicada em Simulados | Ver números abaixo | `t38_peso.cjs`, `t38_3d.cjs`, `t38.cjs quadros`, `copias`, `vista` |
| A11 | Feita | "Só o antes" e "Só o depois" agora escondem a outra tela sem esvaziá-la | `vista`, A11: no antigo a tela voltava para o tema claro; no novo continua no escuro |
| A12 | Feita em parte | Rodada 36: tocar num exemplo só rola a página se o cartão "Continue de onde parou" não estiver inteiro à vista. O sinal de "carregando" não foi posto: o quadro não tem nenhum aviso pronto para reaproveitar (vai para a lista de design) | `vista`, A12: no antigo a página andava 113 px com o cartão já visível; no novo, 0 px. Com o cartão fora da vista, continua levando até ele |
| A13 | Feita | `:hover` de `.tira-btn`, `.tiradas button`, `.pro-grupos button` e `.vit-l button` só vale com `(hover: hover)`. Nenhum `:active` novo | `tirar`, A13, em aparelho de toque: no antigo a cor mudava e ficava; no novo não muda. Com mouse o realce continua |
| A14 | Confirmada (resolvida pelo A4) | O cartão da resposta marcada volta com a borda de marcado ao recarregar | `resp`, A14_borda: antigo falha, novo passa |
| A15 | Feita | A busca por `#r30-cartoes` só roda se o elemento existir | Conferido no código; 0 erro no console de Simulados em todos os testes |
| A16 | Não feita (só informar) | Não criei arquivo. `inicio/pro13.html` não existe. O único arquivo que entende os parâmetros `tit=icone` e `pista=3d` é `inicio/pro14.html`. O "antes" certo é, provavelmente, `inicio/pro14.html?jeito=a&tit=icone&pista=3d` (a mesma tela com o título no estilo anterior). Não tenho como ter certeza só pelo código | — |
| A17 | Feita | O resumo de Simulados mostra "Aprovo" e "Recuso" como estão escritos | `resp`, A17: antigo "aprovo", novo "Aprovo" |
| A18 | Não feita | A primeira linha do `index.html` do Início traz um segundo documento com CSS que afeta o desenho (fundo, fonte, `[hidden]`) e parece ser a casca do próprio artefato. Tirar não é seguro | — |

### A10 em números (Início, 1440 x 900, medido sozinho na máquina)

| Medida | Antes | Depois |
|---|---|---|
| Página parada no topo, uso do fio principal | 81,2 / 83,1 / 84,1 %, mediana **83,1 %** | 11,6 / 9,8 / 10,3 / 7,3 %, mediana **10,1 %** |
| Documentos vivos com a página parada no topo | 132 quadros, 17 telas de 1 MB | 37 quadros, 1 tela de 1 MB |
| Layouts por segundo, parada | 124 a 135 | 0 |
| Depois de descer as 41 seções e voltar: telas de 1 MB vivas | 38 | pico de 6 ao descer; 1 no topo |
| Avisos "Too many active WebGL contexts" | 37 e 40 (duas rodadas) | **0** |
| Parada no topo depois de rolar tudo | 99,6 % | 17,5 % (com 2 propostas carregadas) |
| Memória de JS depois de rolar tudo | 145,8 MB | 30,1 MB |
| 3D da 1ª proposta depois de voltar | 2 pontos desenhados (nada) | 1433 pontos desenhados (o camaleão aparece) |
| Página pula ao esvaziar um quadro | não se aplica | **0 px** em `scrollY`, altura da página, posição de 8 seções e altura do quadro, em 1440 e em 1180 com toque |

Observações sobre esses números:

- Na primeira tarefa medi 97,5 % no antigo, com a máquina mais carregada. Hoje o antigo deu 83 %.
- A meta "abaixo de 15 % parado no topo" foi atingida ao abrir (10,1 %). Depois de rolar tudo ficou em 17,5 %, porque a 1ª e a 2ª propostas estavam carregadas; o que roda ali são as animações das telas de dentro, que não toquei.
- Nos primeiros 15 a 25 s depois de abrir a página ainda é pesada: as 4 cópias de tela ("tirar e colocar itens") carregam ao abrir, para o resumo e o "Gerar minha resposta" saberem o que foi tirado, e são esvaziadas 12 s depois de prontas.

Como o A10 funciona:

- Um só controle na página de fora cuida de 30 quadros. O endereço só é posto quando o quadro está a 1,5 tela; a mais de 3 telas ele volta para `about:blank` com a altura travada; ao voltar, recarrega no mesmo endereço e a trava sai.
- Proposta tirada da página nunca carrega; "Desfazer" e "Trazer de volta" recarregam na mesma altura (2475 px antes e depois).
- Escolha que muda a tela de dentro (testado na rodada 29) é reaplicada quando o quadro volta, sem gravar de novo (0 gravações a mais).
- As cópias de tela guardam o que foi tirado antes de esvaziar: resumo e "Gerar minha resposta" saíram iguais no antigo e no novo, inclusive depois de recarregar.
- O polvo da proposta "Mascote" era o que mais pesava depois de aberto (com ele rodando, a página parada ia de 10 % para 41 %). Longe da tela a animação dele é só pausada; o quadro continua carregado e volta a andar ao chegar perto.
- Dentro dos quadros de comparação (16 a 37), o `setInterval(ajusta, 1200)` saiu; a altura segue por `ResizeObserver` e `load`. Provado: ao montar o plano (2154 para 2205 px), abrir a tela de Flashcards (1330 px) e voltar (2205 px), a altura acompanhou igual ao antigo.

O que ficou de fora do A10, de propósito:

- **Simulados:** não apliquei. A página já ficava em 0 % parada, e as alturas dos quadros dependem de uma medição que poderia pegar o documento vazio.
- **Quadros "opções", "notícias" e "painel" do Início:** guardam escolhas só dentro deles; continuam como estavam.
- **Quadros antigos** (`inicio-pro.html`, `-antes-r4`, `-v1-copia`, 5 a 9): ainda têm `setInterval(ajusta, 1500)`, e o `inicio-pro25.html` tem outro relógio. Só rodam enquanto a proposta está perto da tela.
- **O que se perde ao esvaziar:** o que foi feito dentro do quadro e não é resposta (vista "Só o antes", largura, exemplo escolhido na rodada 36, tema da tela de dentro) volta ao padrão quando o quadro passa de 3 telas de distância e retorna.

### Trechos alterados perto do topo (para a seção nova da rodada 38)

**Início (`pagina/index.html`)**
- Linha 81: `<iframe id="op37-quadro" ...>` trocou `src="inicio-pro37.html"` por `data-r38-src="inicio-pro37.html"`. O mesmo em 26 quadros (`opNN`, `novo`, `pro`, `ad`). É a única mudança no HTML da primeira seção.
- A barra e o resumo (`.barra`, `.escolha-resumo`) não mudaram: as linhas 60 a 80 são idênticas às do original.
- Linhas 791 a 795: entraram `<style id="r38-css">` e `<script id="r38-js">`, antes do primeiro `<script>`.
- No script da rodada 37: o corpo de `op37Salva` virou `const op37Ctl = window.__r38.cria({...}); const op37Salva = () => op37Ctl.salva();` e o bloco de restauração virou `op37Ctl.repoe(37, (d) => {...});`.

**Simulados (`rev38/sim/index.html`)**
- HTML das seções e da barra: sem mudança.
- Linhas 513 a 517: os mesmos `<style>` e `<script>`.
- No script da rodada 30: `grava` e a restauração passaram para `ctl.salva()` e `ctl.repoe(30, ...)`, mais a proteção do `#r30-cartoes`.

**Para a seção nova:**
- O quadro pode vir com `data-r38-src="inicio-pro38.html"` (carrega só ao chegar perto) ou com `src` normal (carrega ao abrir e passa a ser esvaziado quando fica longe). O id precisa ser `op38-quadro`.
- O bloco de resposta deve usar o padrão novo (`window.__r38.cria` e `.repoe(38, ...)`), copiando o da rodada 37 já corrigido. Se copiar o corpo antigo de `opNNSalva`, a proposta nova fica sem A1 a A5.
- `r38.py` só corrige os quadros que estavam em `base/`. Um `inicio-pro38.html` novo precisa receber à parte as trocas A10 (o relógio), A11 e A13.

## 2. Prova do visual

- 32 estados comparados, antigo contra novo, ponto a ponto: 2 páginas, 2 larguras (1440 x 900 e 1280 x 800), 8 estados cada (topo; começo e bloco de resposta das 3 primeiras seções; fim da página). Rodado de novo sobre os arquivos finais.
- Congelado nos dois lados, do mesmo jeito: `reducedMotion: 'reduce'` e todos os `iframe` com `visibility: hidden` (as telas de dentro continuam carregando e dando altura ao quadro). Mouse parado no canto.
- **30 estados: 0 ponto diferente.**
- **2 estados com diferença, só de ruído:** fim da página de Simulados em 1280 (30 pontos) e fim da página do Início em 1440 (15 pontos), todos com diferença de 1 nível de cor em 255, nos cantos arredondados dos cartões. Medi o ruído: o mesmo arquivo antigo, capturado duas vezes, difere de si mesmo em até 47 pontos por até 2 níveis. Acima do ruído: 0 ponto, nos 32 estados.
- A única mudança visível de propósito é a do A9: ao chegar por âncora, a seção para logo abaixo da barra (no Início em 1440 isso é 1 px mais baixo que antes; em 1280, 22 px; em Simulados, 68 px). As capturas não chegam por âncora, então não pegam isso.
- Regressão: 0 `pageerror` e 0 `console.error` em todas as partes dos testes, nas duas páginas.

## 3. PRECISA DE DESIGN (não fiz)

1. **Barra fixa ocupa 23 % da tela no Início.** Sugestão: resumo recolhido numa linha, que abre ao tocar.
2. **Botão "Claro/Escuro" do topo não muda as propostas novas.** Sugestão: ou passa a valer para todas, ou sai.
3. **Escala do quadro, "Tamanho real" e antes/depois lado a lado.** Sugestão: empilhar o antes e o depois quando a largura não dá.
4. **Ordem do Tab (59 toques até a primeira resposta).** Sugestão: um atalho "ir para a resposta" no começo de cada seção.
5. **Botões da moldura sem resposta ao toque (`:active`).** Sugestão: usar o mesmo afundado dos botões do site.
6. **Linha "Escolher" com 31 px e cartão que não marca ao tocar.** Sugestão: o cartão inteiro marcar a opção.
7. **Frases de abertura desatualizadas.** Sugestão: reescrever para as rodadas de hoje.
8. **Botões "Mostrar" que ficam apertados.** Sugestão: voltar ao normal depois de mostrar.
9. **Palco de 1280 preso à esquerda.** Sugestão: centralizar.
10. **Textos repetidos na rodada 37.** Sugestão: cortar a repetição.
11. **Rodada 36 sem sinal enquanto a tela de dentro recarrega (resto do A12).** Sugestão: um aviso curto "Carregando…" no quadro.
12. **Documento duplo no começo do `index.html` do Início (A18).** Sugestão: decidir junto com quem publica o artefato, porque a casca parece vir de lá.
13. **Título "Alterações simulado aron".** É o nome do artefato; não toquei.

## 4. O que não deu para testar

- **Safari de iPad de verdade.** Tudo foi medido no Chromium do Playwright. O caminho para navegador sem âncora de rolagem foi simulado desligando a âncora: 0 px de desvio no momento em que a tela é pintada. Se a posição for lida no meio do mesmo quadro, antes do acerto, aparece um desvio de até 108 px que não chega a ser pintado. Em Safari real isso não foi visto.
- **Banco do artefato de verdade.** `window.claude` não existe aqui; A1 a A7 foram provados com o banco de mentira.
- **Respostas antigas guardadas só no navegador** (formato de antes desta correção): aparecem com o aviso "só neste navegador", mas não são reenviadas sozinhas ao banco, porque não dá para saber se são mais novas que o que está lá. Não testei com dados reais antigos.
- **3D:** a contagem de pontos desenhados depende do momento da animação (ao abrir deu 32 no antigo e 162 no novo). O número firme é o de avisos do navegador: 37 a 40 antes, 0 depois.
- **Tempos:** outras sessões usavam a máquina (carga entre 2 e 6 em 4 núcleos). Os percentuais são indicativos; a diferença de 83 % para 10 % é muito maior que a variação entre rodadas.
- **Auditoria do Chrome DevTools (Lighthouse):** não rodei, por instrução da tarefa (só Playwright).
