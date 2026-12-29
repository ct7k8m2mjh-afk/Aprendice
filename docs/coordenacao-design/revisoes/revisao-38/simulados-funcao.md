# Revisão 38 — aba SIMULADOS — função e programação

Arquivo revisado: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/sim/simulados-mapa-r30.html` (servido em `http://127.0.0.1:8999/simulados-mapa-r30.html?inteira=1`).
Larguras: 1440x900 e 1280x800. Perfis que o código aceita: `aluno=ativo` (padrão) e `aluno=novo`. Tema: só o claro existe nesta prévia.
Fotos e programas de teste: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/` (fotos em `fotos/`). Nenhum arquivo fora dessa pasta foi alterado.
"Linha N" = linha do arquivo HTML revisado. Todo achado GRAVE e MÉDIO foi reproduzido duas vezes, a segunda em contexto de navegador novo (`t15-reconf.cjs`), nas duas larguras.

Resumo: 2 graves, 8 médios, 19 leves. Zero erro de console, zero requisição falha, zero vazamento de temporizador.

---

## GRAVE

### G1. Com o ENEM aberto, 15 selos de estado invisíveis continuam no Tab, sem foco visível, e o Enter tira o aluno do ENEM
- **Onde / como repetir:** abrir a página, clicar no atalho "ENEM" (em "Suas provas"). Dar Tab a partir do botão "Voltar" da trilha: as 15 paradas seguintes são os selos dos estados (RR, AM, MA...), que estão invisíveis. Apertar Enter em qualquer uma.
- **Prova:** medido nas duas larguras: 15 selos com `opacity: 0`, `pointer-events: none`, `tabIndex 0`, `visibility: visible`, expostos ao leitor de tela. Sequência de Tab: `Voltar → SELO RR (opacidade 0) → SELO AM → SELO MA`. Enter no selo invisível: estado passa de `prova=ENEM` para `uf=MA, prova=null` (o cartão do ENEM some e o mapa voa para o Maranhão). Foto com o foco no selo invisível, sem nenhum anel na tela: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t15-1440-enem-foco-selo.png`.
- **Causa provável:** CSS linha 323, `.palco.enem .selo { opacity: 0; pointer-events: none; }` esconde só para o olho e para o mouse.
- **Correção sugerida:** trocar por `visibility: hidden` (sai do Tab e do leitor de tela, e ainda aceita transição), ou pôr `tabindex="-1"` e `aria-hidden="true"` nos selos enquanto `st.prova === 'ENEM'`.

### G2. Buscar "PUC-SP" e apertar Enter abre a PUC-Campinas
- **Onde / como repetir:** campo "Busque a prova, a cidade ou o estado", digitar `PUC-SP` (ou `puc sp`, ou `PUC São Paulo`) e Enter.
- **Prova:** nas duas larguras, em contextos novos: estado final `uf=SP, prova=PUC-Campinas`, título do cartão "PUC-Campinas". A lista mostra "PUC-Campinas · Campinas, SP" em primeiro e "PUC-SP · Sorocaba, SP" em segundo. `pucsp` (sem separador) responde "Não achamos essa prova.".
- **Causa provável:** linhas 1161 a 1163. O pedaço "sp" casa com a UF de qualquer prova paulista (`o.palavras` inclui a UF), então as duas PUCs passam no filtro; o desempate olha só o primeiro pedaço ("puc", igual nas duas) e cai na ordem alfabética.
- **Correção sugerida:** antes do desempate alfabético, pôr na frente a prova cuja sigla sem acento e sem separador é igual ao texto digitado sem separador (`pucsp` = `PUC-SP`); e aceitar a sigla colada (`pucsp`, `pucrio`).

---

## MÉDIO

### M1. O ano 2027 aparece em 15 instituições, e a Fuvest (prova do aluno) já abre em 2027
- **Onde / como repetir:** clicar no atalho "Fuvest". Também em Fempar, FMJ, Mackenzie, PUC Minas, PUC-Campinas, PUC-Rio, Santa Casa, UEA, UERJ, Unicamp, Unicentro, Unifor, UNIRG e URCA.
- **Prova:** chips na tela: `2027* 2026 2025 2024 2023 2022 2021 2020` (o asterisco é o marcado); botão "Começar Fuvest 2027"; "79 questões · 5 h". Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t15-1440-fuvest-2027.png`.
- **Por que é defeito:** a regra do produto diz provas de 2020 a 2026. O dado usa o ano de ingresso nos vestibulares (Fuvest 2027 = prova aplicada no fim de 2026) e o ano de aplicação no ENEM (o mais novo é ENEM 2025, não há 2026). São dois critérios de ano na mesma tela.
- **Causa provável:** linha 915, `anos = [...new Set(o.eds.map(e => e.ano))].sort().reverse()` sem limite, e o padrão é `o.anos[0]`.
- **Correção sugerida:** decidir um critério só (ano de aplicação ou ano de ingresso) e aplicar aos dois; se for ano de aplicação, converter o rótulo dos vestibulares; se a regra 2020–2026 valer para o rótulo, filtrar na linha 915.

### M2. ENEM 2021 e 2022 mostram "1º dia · 91 questões" e "2º dia · 88"
- **Onde / como repetir:** abrir ENEM, escolher 2022 (ou 2021), "1º dia".
- **Prova (duas larguras):** 2025: 90 | 87 | 177. 2024: 90 | 89 | 179. 2023: 90 | 89 | 179. **2022: 91 | 88 | 179. 2021: 91 | 88 | 179.** 2020: 90 | 88 | 178. Um dia do ENEM tem no máximo 90 questões.
- **Causa provável:** linha 892 (`DIA = { d1: [por, ing, his, geo, fs], d2: [mat, qui, bio, fis] }`) e 943–944: o dia é montado pela matéria em que cada questão foi classificada, não pelo número da questão. Uma questão do 2º dia classificada como matéria de humanas vai para o 1º.
- **Correção sugerida:** dividir pelo número da questão (1–90 e 91–180) e descontar as anuladas em cada dia.

### M3. Em ano com uma prova só, o cartão esconde qual prova é, e uma prova parcial aparece como "a" prova da instituição
- **Onde / como repetir:** Amazonas → Manaus → UEA → 2024.
- **Prova:** cartão mostra "UEA · 2024 · 36 questões · 5 h · Começar", botão "Começar UEA 2024", sem grupo "Qual prova". No dado, a única edição de 2024 é "Conhecimentos Específicos – Biológicas" (36 questões de Biologia, Química e Português). Mesmo caso: UEA 2022 e 2023 (36 e 35 questões); UEA 2020 = "SIS – Prova de Acompanhamento III"; Unifesp 2026 = "Medicina – Misto" (25 questões, só Português e Inglês); UFJF 2024 = "PISM III"; UPE 2024 = "SSA3"; Unimontes 2020 = "PAES 3ª etapa"; Unespar = "Grupo I"; PUC-Rio = "Grupo 4". Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t15-1280-uea-2024.png`.
- **Causa provável:** linha 958 (`detalhe: doAno.length > 1 ? nomes[i] ... : ''`) e linha 1177 (o grupo de edições só é desenhado quando `s.doAno.length > 1`).
- **Correção sugerida:** quando a edição tem nome de fase, área ou grupo, mostrar esse nome mesmo sendo a única do ano (no texto de informação, no rótulo do botão e na nota).

### M4. Buscar com o ano não acha nada
- **Onde / como repetir:** digitar `enem 2024`, `fuvest 2025`, `2025`, `unicamp 2ª fase` ou `enem 1 dia`.
- **Prova (duas larguras):** todos respondem "Não achamos essa prova. Tente o nome da universidade, da cidade ou do estado."
- **Causa provável:** linha 1161 exige que todo pedaço digitado case com o começo de uma palavra do nome, da cidade ou do estado; ano e fase não estão em `o.palavras`.
- **Correção sugerida:** tratar pedaço de 4 dígitos entre os anos da prova como filtro de ano (abrir a prova já naquele ano); ignorar pedaços que não mudam o resultado ("dia", "fase").

### M5. "Começar", "Continuar", "Refazer as erradas", "Ver correção" e "Escolher os conteúdos" não levam a lugar nenhum; a escolha de conteúdos não existe
- **Onde / como repetir:** abrir a Fuvest e clicar em "Começar"; ou escolher matéria e quantidade no Simulado por conteúdo e clicar em "Escolher os conteúdos".
- **Prova:** a URL não muda, nenhuma página abre, aparece só a frase "Aqui o simulado começa: Fuvest 2027, 79 questões, 5 h." (e as equivalentes "Aqui o simulado continua...", "Aqui você escolhe os conteúdos: Física, 20 questões.", "Aqui você refaz as 15 questões que errou."). 427 edições e partes testadas nas duas larguras: todas respondem só com a frase.
- **Causa provável:** declarado no código como prévia ("não abre a prova").
- **Consequência para esta revisão:** não deu para testar o que o pedido listou: nenhum conteúdo marcado, todos marcados, trocar de matéria depois de marcar, quantidade maior que as questões disponíveis, começar um simulado e voltar. A regra do produto (um ou mais conteúdos, 10/20/30/45) só está coberta na parte de matéria e quantidade.

### M6. "Meus resultados" quebra com dados diferentes do exemplo fixo
Só existe um conjunto de exemplo (3 resultados: 81%, 72%, 64%) e nenhum parâmetro para mudar. Para testar os casos-limite, a resposta do servidor foi alterada em trânsito, trocando só a constante `FEITAS` (linhas 1245–1248); o arquivo original não foi tocado. Programa: `t13-ingressos.cjs`.
- **a) Tela inteira em branco** quando um resultado é de prova com menos de 2 matérias de 4 ou mais questões (existem no banco: `fema-2020` e `fema-2021`, 23 questões). Erro: `TypeError: Cannot read properties of undefined (reading 'nome')`; `data-pronto` nunca é marcado. Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t13-prova-de-23-quest-es-Fema-2022-.png`. Causa: linha 1304 usa `r.piores[1].nome` sem conferir; linha 1261 filtra `m.total >= 4`.
- **b) Nota 0%: "NaN de 10" em todas as matérias e todas as barras cheias.** Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t13-nota-0-bloco.png`. Causa: linha 1255, `x * certas / soma` com `soma = 0`.
- **c) Com mais de 3 resultados, "Ver resultado" do 4º em diante não abre nada.** Com 6 resultados, clicar em "Ver resultado" de Unicamp 2025 e de UFPR 2025 no histórico: o detalhe continua em "Famerp 2025", o botão do histórico fica `aria-pressed="true"` para um resultado que não está na tela e o foco cai no `<body>`. Causa: linha 1276, `if (!tres.some(f => f[0] === st.res)) { st.res = tres[0][0]; ... }` desfaz a escolha.
- **d) Nota 100%:** botão "Refazer as 0 erradas" e a frase "Suas matérias mais fracas: Matemática e Português." com tudo em 100%.
- **e) 1 errada:** "Refazer as 1 erradas" e nota "Aqui você refaz as 1 questões que errou." (botão nas linhas 1284 e 1299, nota na linha 1471; sem singular).
- **Passou:** 1 resultado ("O seu primeiro resultado.", sem selo "a melhor"), 2 resultados com nota caindo (sem a frase "A nota subiu"), empate na melhor (o selo fica só no mais novo), "subiu 1 ponto" no singular, prova com 2 matérias (Unifesp 2025).
- **Correção sugerida:** proteger `soma === 0`; montar a frase das matérias fracas com 0, 1 ou 2 nomes e escondê-la em 100%; esconder "Refazer" com 0 erradas e tratar o singular; quando o resultado pedido no histórico não está entre os 3 ingressos, mostrar o detalhe dele mesmo assim.

### M7. Com zoom do navegador em 125% (e em 110% na janela de 1280) a página ganha rolagem lateral
- **Onde / como repetir:** janela de 1440 com zoom 125% (largura útil 1152 px), ou de 1280 com zoom 110% (1164 px) ou 125% (1024 px).
- **Prova:** `scrollWidth` 1180 contra `clientWidth` 1152, 1164 e 1024 (sobra de 28, 16 e 156 px). Em 1024 px o cartão da prova fica cortado na borda direita da janela (chips de ano depois de "2025" e o botão "Começar" pela metade): foto `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t10-1280a125-Fuvest.png`. Em 1152 px os selos do Paraná ("8") e de Santa Catarina ("2") se encostam no mapa do Brasil: foto `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t10-1440a125-Brasil.png`. Por medida (sem foto própria): na PUC Minas, em 1152 e 1024 px, a caixa do cartão cruza a da placa do título.
- **Passou:** 1440, 1280 e 1309 px (1440 a 110%), 12 estados cada, sem problema.
- **Causa provável:** CSS linha 43, `body { min-width: 1180px }`; as únicas consultas de largura são `max-width: 1360px`.
- **Correção sugerida:** baixar o piso para 1024 px e estreitar o cartão e o menu abaixo de 1180, ou aceitar o piso por escrito (o celular e o tablet estão parados, mas o zoom acontece no computador).

### M8. UFT EaD 2022: 30 questões em 9 horas
- **Onde / como repetir:** Tocantins → Palmas → UFT → 2022 → segunda prova.
- **Prova:** edição `uft-ead-2022-2`: "30 questões · 9 h".
- **Causa provável:** o tempo foi copiado da prova de dois dias da mesma instituição.
- **Correção sugerida:** corrigir o tempo no dado; na conta de minutos por questão das 415 edições, esta é a única fora da faixa (18 min por questão; a seguinte é a Unifesp, com 9,6; a menor é a UFSM, com 2,3).

---

## LEVE

1. **Roraima pelo teclado perde o foco.** Enter no selo "Roraima": foco vai para o `<body>` (nas duas larguras; nos outros 14 estados vai para o primeiro ponto). Causa: linha 1400, `focaDepois` pega o primeiro `.pino`, que em Roraima está com a classe `.fora` (`visibility: hidden`) antes do voo. Correção: `$('.pino:not(.fora)', camada)` ou focar depois do voo.
2. **Sugestão velha fica na tela.** Buscar `ufu` e clicar na Bahia (estado sem prova): o campo esvazia e `st.busca = ''`, mas a linha "UFU · Uberlândia, MG" e o X continuam no cartão. Foto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t09-1440-busca-velha.png`. Causa: linhas 1339–1341, o ramo "estado sem prova" chama `apagaBusca()` e só `pintaMapa()`. Correção: chamar `pinta()` (ou `pintaCartao()`).
3. **Recarregar apaga tudo e o Voltar do navegador sai da tela.** Prova, ano, matéria, quantidade e ingresso escolhido voltam ao padrão; `history.length` não cresce em nenhum passo; não há `localStorage`, `sessionStorage` nem `hash`. Correção: guardar o estado na URL (`#uf=SP&prova=Fuvest&ano=2025`) com `pushState`.
4. **Redimensionar com o painel aberto perde o foco.** 1440 → 1280 → 1440 com cartão aberto: os pontos voltam exatamente ao lugar (passou), mas o foco de teclado cai no `<body>`. Causa: linhas 1474–1475, o `ResizeObserver` redesenha os pontos sem devolver o foco.
5. **Clicar com o mouse num selo de estado deixa o foco no `<body>`** (o selo clicado some). Quem alterna mouse e teclado recomeça o Tab do topo.
6. **Itens que só mostram aviso:** "Recolher menu" não recolhe; a busca do topo mostra "Ctrl K" e não há atalho; "Noite" responde "Esta prévia só tem o tema claro."; logo, Início, 9 matérias, Revisão, Configurações e "Meu perfil" respondem "Nesta prévia, só a aba Simulados funciona." (19 itens, mouse e Enter, duas larguras; o aviso some sozinho em cerca de 2,7 s e tem `role="status"`).
7. **Tab pula a página no modo `inteira=1`.** O menu fica com a altura da página (1790 px em 1440; 1824 em 1280) e "Configurações" fica em y = 1740 / 1774: o Tab depois de "Revisão" rola a página 890 / 1024 px para baixo e o Tab seguinte volta ao topo. Sem `inteira=1` o menu tem a altura da janela e isso não acontece.
8. **Estado sem prova, pela busca, recebe a mensagem errada.** `bahia` ou `acre` → "Não achamos essa prova. Tente o nome ... do estado"; clicando no mapa a mensagem é "Ainda não temos provas da Bahia.". Causa: linha 1158 só olha os estados de `porUf`.
9. **Ordem e detalhes da busca:** `pr` lista Famerp (Rio Preto) e Mackenzie (Presbiteriana) antes das provas do Paraná; texto só de símbolos (`' & < > "`, `%`, `.*`) mostra o cartão padrão com o X visível; sugestão sem cidade mostra o nome do estado no lugar ("Einstein · São Paulo" ao lado de "Fuvest · São Paulo, SP"); Home e End não fazem nada na lista; a lista não tem papel de `listbox` nem região viva; Esc com a busca aberta e o foco fora do palco não limpa a busca.
10. **Chips de edição só com número romano.** Unesp 2024, 2025 e 2026: "I | II Meio de ano"; Unicamp 2022: "I | II Vestibular Indígena"; a nota diz "prova I". Unitins 2025 vem na ordem "Caderno 2 | Todos os Câmpus".
11. **Cidade do ponto no mapa.** PUC-SP está em Sorocaba (sede em São Paulo); UEG em Itumbiara (sede em Anápolis); PUC Minas em Betim com "Betim, Contagem e Poços de Caldas, MG" (sede em Belo Horizonte). Os 57 pontos caem dentro do estado certo (conferido por geometria, `t14-mapa.cjs`).
12. **Cartão longo perde o cabeçalho.** UEA 2027 em 1280: ao escolher a última edição e clicar em "Começar", o cartão rola sozinho e o nome da prova e a seta de voltar saem da vista; a linha "36 questões · 5 h" some enquanto a nota aparece (`.c-pe.com-nota .c-info { display: none }`). Fotos: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t08-1280-prova-uea.png` e `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/fotos/t08-1280-prova-uea-ultima-nota.png`.
13. **Anos faltando sem explicação na tela (dado):** Famema sem 2023; Fatec 2021; Fempar 2022–2025; Mackenzie 2023–2025; PUC-Rio 2021–2022; PUCRS 2024; UDESC 2021–2022; UEMA 2023 e 2025; UEMG 2023; UERR 2022; UFJF 2021; Unicentro 2025; Unimontes 2021–2023; ENEM sem 2026. Nenhum ano repetido em nenhuma prova.
14. **Português:** "Ainda não temos provas do Mato Grosso do Sul." e "do Mato Grosso" (linha 1333; o usual é "de Mato Grosso do Sul" e "de Mato Grosso").
15. **Nome acessível diferente do texto visível nos pontos agrupados** (axe, regra `label-content-name-mismatch`, 2 nós no estado de SP, 1 em zona, cidade e prova, nas duas larguras). Nó: `button.pino.grupo[data-g]`, texto visível "São Paulo9" (sem espaço entre nome e número), nome acessível "São Paulo 9 vestibulares, sua prova". Correção: pôr um espaço entre o `<b>` e o `<em>` (linha 1147).
16. **Texto sem escape no HTML (só dado fixo hoje):** `h.nome` e `x.titulo` entram em `innerHTML` sem `esc()`. O texto digitado pelo aluno nunca chega a `innerHTML` (ver cobertura).
17. **Dado interno:** `fema-2020` tem `ano` 2021 e `fema-2021` tem `ano` 2022 (não aparece na tela, mas o id não bate com o ano).
18. **Só de mouse:** o desenho de cada estado no SVG responde ao clique (linha 1399) e não entra no Tab. Os 15 estados com prova têm o selo como equivalente de teclado; os 12 sem prova não têm equivalente, então o aviso "Ainda não temos provas..." só existe para quem usa mouse (e a busca responde outra coisa, leve 8).
19. **CSS sem uso:** as regras `.pop` e `.pop li` (com `cursor: pointer`) não têm nenhum elemento correspondente na página.

---

## Sobre o que já era conhecido
- **O recurso 404 ao carregar:** nas minhas execuções (Chromium sem interface) não houve nenhuma resposta 400 ou maior. A página não tem `<link rel="icon">` e não pede nenhum arquivo além das duas fontes (200). `http://127.0.0.1:8999/favicon.ico` devolve 404: é o candidato, pedido sozinho pelo navegador com interface. Não observado diretamente.
- Nome acessível do botão de busca do topo: o axe não acusou violação nesta página (0 em `button-name`).

---

## Cobertura: o que foi testado e passou

**Erros (todas as execuções, duas larguras, dois perfis, mais `cartoes=1|2|3|9` e `aluno=xyz`):** 0 `pageerror`, 0 `console.error/warn`, 0 requisição falha, 0 resposta 400 ou maior. 0 id repetido. Nenhum NaN, undefined ou null na tela com os dados de exemplo.

**Inventário de clicáveis (mouse, Enter e Espaço em cada um):** 60 elementos no estado base (ativo, 1440), 51 (novo, 1280), 11 no estado de SP, 11 na zona de SP, 7 no Ceará, 20 no cartão da Unesp, 19 no da Fuvest, 29 no do ENEM, 24 com sugestões de busca, 17 com busca vazia. Mouse, Enter e Espaço dão o mesmo resultado em todos, fora os achados G1 e leves 1 e 5. Todo clicável focável é `button`, `a` ou `input`; o único alvo de clique que não é botão é o desenho de cada estado no SVG (leve 18).

**Teclado:** ordem de Tab lógica nas duas larguras (fora o leve 7); todo ponto de parada com `:focus-visible` e contorno visível (o campo de busca usa a borda do invólucro); setas dão a volta nos 4 grupos de rádio; Esc sete vezes a partir da Fuvest volta um nível por vez devolvendo o foco em cada passo; Esc devolve o foco ao selo nos 15 estados.

**Provas (57 instituições, 313 anos, 427 edições e partes clicadas, cada uma com "Começar", em 1440 e 1280):** anos na tela iguais ao dado, sem repetição; `aria-checked` e `tabindex` corretos em anos e edições; rótulo do botão e nota com "Escola Ano"; "N questões · tempo" igual ao dado; soma por matéria igual ao total em todas as edições; cartão nunca sai do palco; botão e nota sempre visíveis; ENEM sempre com 1º dia, 2º dia e Prova inteira. Contagens da tela batem: 15 estados com prova, soma dos selos 57, 415 edições.

**Mapa:** 27 estados com nome e posição corretos; centro de cada estado dentro do próprio desenho; os 57 pontos dentro do estado certo; clicar em 12 estados sem prova mostra "Ainda não temos provas..." por 4 s e restaura a dica.

**Busca (cerca de 65 termos):** acento, caixa, espaços extras e hífen equivalentes; 1 letra dá 7 linhas mais "E mais N. Continue digitando."; nada achado dá a mensagem; `< > & " '` e `<img onerror>`: 0 diálogo, 0 nó injetado, variável de teste intacta; Enter abre a primeira sugestão; setas percorrem a lista e voltam ao campo; Esc e X limpam e restauram o cartão aberto.

**Simulado por conteúdo:** sem matéria → "Escolha a matéria primeiro." com foco na primeira matéria; 9 matérias × 4 quantidades = 36 combinações corretas (uma marcada por grupo, nota com matéria e quantidade); a nota some ao mudar.

**Resultados e histórico (dados de exemplo):** certas + erradas = total; porcentagens batem (65 de 80 = 81%; 129 de 179 = 72%; 58 de 90 = 64%); soma por matéria bate; "a melhor" no 81%; `aria-checked` e `aria-pressed` sincronizados; "Ver resultado" rola e leva o foco ao ingresso; ENEM 2025 1º dia = "Continuar" (ativo) e "Começar" (novo); perfil novo mostra os dois estados vazios.

**Robustez:** 3 rodadas de cerca de 42 interações (126 ao todo), com `setTimeout`, `setInterval`, `requestAnimationFrame` e `addEventListener` embrulhados: temporizadores vivos 0, intervalos 0, quadros pendentes 0, ouvintes 53 → 53, 1 `ResizeObserver`, nós 402 → 404, nenhuma animação infinita. Clique duplo no selo, segundo selo durante o voo (ignorado), ponto durante o voo (ignorado), 6 "voltar" seguidos, 10 "Começar" seguidos (1 nota): sem estado quebrado.

**Janela:** sem rolagem lateral em 1440 e 1280; redimensionar 1440 → 1280 → 1440 com painel aberto devolve os pontos à posição exata; "Noite" com cartão e nota abertos não muda o estado; `prefers-reduced-motion`: o voo é pulado (estado final 80 ms depois do clique, 0 animação rodando).

**axe-core 4.14.1 (instalado na minha pasta), 17 estados × 2 larguras = 34 execuções, tema claro:** base ativo, base novo, estado SP, zona SP, cidade SP, Unesp com nota, UEA, ENEM com nota, prova de um ano só, busca com sugestões, busca vazia, falta de matéria, nota do conteúdo, nota do resultado, nota do histórico, aviso do menu, aviso do "Noite". Única violação: a do leve 15. Contraste: o axe deixou 54 a 115 nós como "não avaliados" por causa dos fundos com imagem; minha conta própria em 10 estados, só para textos sobre fundo liso, não achou nenhum abaixo de 4,5:1 (3:1 em texto grande).

## O que NÃO deu para testar
- **Tema escuro:** não existe nesta prévia (o botão "Noite" só mostra aviso). Nada foi verificado no escuro, inclusive o axe.
- **Escolha de conteúdos do simulado por conteúdo** e **começar um simulado e voltar:** as telas não existem (M5).
- **Ingressos com 0, 1 ou muitos resultados e notas 0% / 100% na página como entregue:** só com o dado de exemplo trocado em trânsito (M6). O perfil `novo` cobre o caso de 0 resultado.
- **Filtros:** a aba não tem filtro além da busca e do mapa.
- **Leitor de tela real e zoom real do navegador:** o zoom foi emulado por largura útil menor com densidade de pixels maior; o leitor de tela foi avaliado só pelo código e pelo axe.
- **O 404 conhecido:** não apareceu no navegador sem interface (ver acima).
- **Tempos exatos de animação:** a máquina estava com carga alta (outras revisões rodando ao mesmo tempo); nenhum achado depende de tempo medido, todos estão ancorados em causa de código.
