# Rodada 38 · aba Simulados · correção sem mudar o visual

Arquivo novo: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/sim/simulados-mapa-r38.html` (md5 `bad4530da808a604b087c93475f33746`), servido em http://127.0.0.1:8999/simulados-mapa-r38.html?inteira=1
Original intacto: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/sim/simulados-mapa-r30.html` (md5 `9530cf57aa689650cc2136e65548321f`, o mesmo do começo).
Pasta de trabalho: `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/` com `r38.py` (trocas de texto exato com `assert`; rodado 2 vezes, mesmo md5), `r38.css`, `r38.js`, `t38.cjs` (testes por correção + regressão + chama a prova do visual), `visual.cjs` (prova do visual), `t-voo.cjs` (voo), `t-busca.cjs` (busca antes e depois), `varre.cjs` + `varre-compara.cjs` (57 instituições).
Nada foi publicado, nenhum commit, nada fora da pasta além do arquivo de saída. O repositório está sem alteração.

Resultado em uma linha: 15 correções feitas e provadas (falham no arquivo antigo, passam no novo), 2 só relatadas (S16, S17); regressão sem falha; prova do visual com 144 comparações e 0 diferença. (S7 entrou numa segunda passada, com a contagem conferida pela coordenação.)

## 1. Tabela das correções

| Nº | Situação | Como foi feito | Teste que prova (`t38.cjs`) |
|---|---|---|---|
| S1 | feito | A sigla colada entra nas palavras da prova ("pucsp"); a prova cujo nome é igual ao digitado ("PUC-SP", "puc sp", "PUC São Paulo") vem primeiro na lista. | Antigo: PUC-SP, puc sp, PUC São Paulo + Enter abriam a PUC-Campinas; pucsp, pucrio, pucminas não achavam nada. Novo: os 3 primeiros e "pucsp" abrem a PUC-SP, "pucrio" a PUC-Rio, "pucminas" a PUC Minas. |
| S2 | feito | Pedaço de 4 dígitos que é ano daquela prova filtra e abre a prova nesse ano; "dia", "fase", "1", "2ª" não zeram mais o resultado. Usa as mesmas linhas de sugestão. | Antigo: "enem 2024", "fuvest 2025" e "2025" davam 0 linha. Novo: "enem 2024" abre ENEM com 2024 marcado; "fuvest 2025" abre Fuvest 2025; "2025" mostra 7 linhas + "E mais 40", todas com 2025 (47 provas têm 2025); "unicamp 2ª fase", "enem 1 dia", "enem 1º dia", "fuvest 2 fase" dão 1 linha cada. |
| S3 | feito, por outro caminho | Com o ENEM aberto os 15 selos recebem `inert` e `tabindex="-1"` (o programa os recria a cada pintura). NÃO usei `visibility: hidden`: ele muda 1.806 pontos da placa do título (salto de até 46 em 255), porque o navegador passa a desenhar a placa em outra camada. Com `inert`, 0 ponto de diferença. A saída e a volta dos selos continuam em corte seco, como já eram (medido quadro a quadro no arquivo antigo). | Antigo: 15 selos alcançáveis, 15 na árvore do leitor de tela, 40 Tabs caíram em RR, AM, MA, CE, PE. Novo: 0 alcançáveis, 0 na árvore, nenhum Tab cai em selo; ao voltar, os 15 estão de volta no Tab. |
| S4 | feito para ingresso, chips e pontos; não feito para os selos | A tela deixou de recriar o que continua nela: troca só atributos, classes e o conteúdo que mudou. Ingressos (3 de 3 nós mantidos), chips de ano, edição e dia, pontos do mapa dentro do mesmo estado. O pé do cartão (informação + Começar) continua sendo recriado: reaproveitado, o navegador desenhava o texto do "Começar" 1 px abaixo em 1280 px. Selos ficaram de fora (item 1 da lista). | Antigo: 0 nó mantido, 0 transição depois do toque, corte seco. Novo: ingresso com `transform`, `box-shadow` e `background-color` rodando, 60 ms depois do toque ainda no meio do caminho; chips de ano e de dia com `background-color` e `border-color`; ponto com `background-color` e `box-shadow`. |
| S5 | feito | Tirada a trava "está voando" da seta do cartão. O voo é interrompido por `voa()`, como na seta do título. Duração do voo e entrada dos pontos iguais. | Clique na seta do cartão 250 ms depois do selo de SP. Antigo: termina em SP. Novo: termina no Brasil. |
| S6 | feito, ganho pequeno | A área livre é calculada 1 vez por voo; `--s` só é gravado no quadro em que há estado levantado (quem usa esse número) e sempre no último quadro. | `--s` por voo: 23 → 2 (ida), 20 → 1 (volta). Leituras da largura do cartão: 50 → 5 e 42 → 3. Igualdade dos quadros e peso: ver seção 2. |
| S7 | feito | Tabela fixa `ENEM_DIA38` com a contagem por dia dos 6 anos (2020: 90 + 88; 2021: 90 + 89; 2022: 90 + 89; 2023: 90 + 89; 2024: 90 + 89; 2025: 90 + 87), contada pelo número da questão em `/home/user/Aprendice/app/conteudo-fonte/provas/enem-<ano>/prova.json`. Usada só em `partesEnem`, onde o dia era somado por matéria; ano fora da tabela continua na soma por matéria. Frases, tempos (5 h 30 e 5 h) e prova inteira iguais. Nenhum id nem outro dado mexido. | Antigo: 2021 e 2022 mostram 91 \| 88. Novo: os 6 anos mostram a tabela; prova inteira igual à do antigo em 6 de 6 anos (178, 179, 179, 179, 179, 177, com "10 h 30"); só 2021 e 2022 mudaram. |
| S8 | feito | Frase das fracas com 0, 1 ou 2 nomes; divisão protegida (0%); 4º resultado em diante abre o detalhe; 100% sem botão de refazer e sem a frase; singular com 1 errada; lista vazia não quebra a página. | Antigo: com uma prova de 23 questões a página não abria; 0% mostrava "NaN de 10"; o 5º resultado mostrava o detalhe da Famerp e o foco ia para o `<body>`; 100% mostrava "Refazer as 0 erradas"; "Refazer as 1 erradas". Novo: tudo certo; com os dados de exemplo, "Refazer as 15 erradas" e "Suas matérias mais fracas: Química e Matemática." como antes. |
| S9 | feito | O foco pedido para o primeiro ponto visível é refeito quando o voo acaba; o redimensionamento guarda o ponto focado; clique do mouse em selo ou estado leva o foco ao primeiro ponto com `focus({ preventScroll: true })`. | Antigo: Enter em Roraima, redimensionar e clique do mouse deixavam o foco no `<body>`. Novo: foco em "Boa Vista 2" com anel de teclado; 1440→1280→1440 mantém o foco no ponto; com mouse, foco no ponto, `:focus-visible` falso, contorno "none". |
| S10 | feito | Estado sem prova redesenha o cartão quando havia busca. | "ufu" + clique na Bahia. Antigo: 1 linha de sugestão e o X na tela. Novo: 0 linha, X escondido, cartão "Suas provas". |
| S11 | feito | Busca que casa com exatamente 1 estado sem prova usa a mesma frase do mapa. | "bahia" → "Ainda não temos provas da Bahia."; "acre" → "do Acre."; "zzzz" continua "Não achamos essa prova." |
| S12 | feito | MT e MS saíram da lista do "do". | Os 12 estados sem prova conferidos: AC do, AL de, AP do, BA da, MS de, PA do, PB da, PI do, RN do, RO de, SE de, DF do. Só o MS estava errado na tela (MT tem prova, a frase não aparece). |
| S13 | feito | Um espaço no texto entre o nome e o número. Não muda nenhum ponto da tela (caixa flex; prova do visual). | Antigo: "Campinas4", "São Paulo10", 2 violações no axe. Novo: "Campinas 4", "São Paulo 10", 0 violação. |
| S14 | feito | `esc()` em `h.nome` e `x.titulo`. | Nome com `<u>`: antigo criava 1 elemento `<u>` no histórico e 1 no recado do Começar; novo cria 0 e mostra o texto. |
| S15 | feito em parte (ver abaixo) | a) `.liso` ganhou `transform .12s ease` na transição. b) e c) abaixo. | a) antigo corte seco, novo no meio do caminho 40 ms depois; b) e c) medidos abaixo. |
| S16 | não mexi | CSS morto `.pop` fica como está. | — |
| S17 | só relato | `fema-2021` tem `ano: '2022'` e `fema-2020` tem `ano: '2021'` (o id leva o ano da aplicação, o campo leva o do processo seletivo). Ids não mudam. | — |

### S15b, os 16 tipos sem resposta ao toque

| Tipo | O que ganhou | De quem copiou |
|---|---|---|
| matéria, quantidade, linha da sugestão, X da busca, degrau da trilha | descem 1 px em .12s | `.liso:active` (botão liso da mesma tela). Não usei os 2 px das teclas porque esses 5 não têm a sombra de degrau que as teclas recolhem. Trocar para 2 px é mudar um número em `r38.css`. |
| ponto do mapa | ao apertar, a etiqueta fica com as cores do destaque | a regra de mouse do próprio ponto (`.pino:not(.sel):hover .p-cx`) |
| selo e estado do mapa | o dedo acende estado + selo e mostra o rótulo; apaga ao soltar, ao virar rolagem ou ao clicar | as regras `.sobe` que o mouse e o teclado já usam |
| ingresso | NÃO feito | sem irmão claro (item 2 da lista) |
| campo de busca | NÃO feito | campo de texto, sem irmão |
| logo, recolher menu, item do menu, busca do topo, Dia/Noite, perfil | NÃO feito | a casca não tem nenhum "apertado" nesta tela (item 3 da lista) |

Medido: os 5 botões lisos passam de `none` para `matrix(1, 0, 0, 1, 0, 1)` apertados e voltam a `none`; ponto apertado sem mouse em cima vai de `rgb(252, 250, 245)` para a cor do destaque e volta; dedo em MG acende 1 estado + 1 selo + rótulo "Minas Gerais 6 vestibulares" e sobra 0 aceso ao soltar.

S15c: `-webkit-tap-highlight-color: transparent` no campo, no mapa, nos contornos e nas 7 áreas com clique delegado (10 de 10 conferidos); `touch-action: manipulation` em `button`, `a` e `[role='radio']`; 1 ouvinte de `touchstart` no documento (antes 0). Não tirei o clarão dos links da casca: eles não têm `:active` (regra 4 do CORRECAO.md).

## 2. Prova do visual

Comando: `NODE_PATH=$(npm root -g) node visual.cjs`. Página inteira, comparação ponto a ponto, sem tolerância.

| Largura | Modo | Estados | Iguais na 1ª foto | Iguais numa das 5 fotos | Diferentes |
|---|---|---|---|---|---|
| 1440 | parado | 36 | 33 | 3 | 0 |
| 1280 | parado | 36 | 34 | 2 | 0 |
| 1440 | com movimento | 36 | 33 | 3 | 0 |
| 1280 | com movimento | 36 | 33 | 3 | 0 |

144 comparações, 0 com diferença (rodada final, já com o S7). Nenhum dos 36 estados cai no ENEM 2021 ou 2022 por dia (os três estados do ENEM na prova são de 2025 e de 2023), então o S7 não aparece na prova do visual.

Os 36 estados: os 14 pedidos (base ativo, base novo, estado SP, zona de Campinas, cidade de Campinas, ficha Fuvest, ENEM, UEA, busca "uf", busca "zzzz", simulado por conteúdo com Matemática e 30, ingressos 1, 2 e 3, aviso do Começar) e mais 22 depois de toque: ano trocado na Unicamp, na Fuvest e na UEA, edição trocada, 2º dia e 2023 no ENEM, saída do ENEM, depois do X da busca, MG, ponto aberto e volta, aviso da Bahia, falta a matéria, recados dos blocos 2, 3 e 4, "Ver resultado" pelo histórico, aluno novo no Paraná.

O que foi congelado, igual nos dois lados:
- "parado": `prefers-reduced-motion: reduce` (nada anima, o voo é pulado).
- "com movimento": espera toda animação e transição terminar; a respiração do camaleão (única que não para) é pausada no instante 0.
- Mouse em (1, 1), rolagem no topo.
- Antes da foto, `will-change` dos selos e pontos é desligado e religado: o navegador guarda o desenho deles feito num instante qualquer do voo e o mesmo arquivo saía diferente dele mesmo (até 38.876 pontos).

Por que 5 fotos por estado: o Chromium desenha os degradês dos chips do cartão com 1 ou 2 níveis de diferença (em 255) de uma vez para outra no MESMO arquivo. Medido: arquivo novo contra ele mesmo, 74 pontos de salto 2; arquivo antigo contra ele mesmo depois de repintar, 96 pontos de salto 2. Cada estado é fotografado 5 vezes de cada lado, com repintura entre as fotos, e conta como igual quando uma foto do antigo é idêntica a uma do novo. Os 11 casos que não bateram na 1ª foto estão todos entre os estados em que o próprio arquivo varia de uma foto para outra (fichas da UEA e da Fuvest, zona de Campinas, MG; lista no fim de `t38.log`). Com 3 fotos, numa das rodadas, um estado da UEA em 1440 não achou par (16 pontos, salto 2, num estado em que o mesmo arquivo varia até 39 pontos); por isso subi para 5.

Duas diferenças reais apareceram no caminho (na primeira passada) e foram corrigidas antes do resultado acima:
1. `visibility: hidden` nos selos: 1.806 pontos na placa do título com o ENEM aberto. Troquei por `inert` (S3).
2. Texto do "Começar" 1 px abaixo em 1280 px na UEA depois de trocar a edição (459 pontos, salto 194). O pé do cartão voltou a ser recriado (S4).

Voo (S6), `t-voo.cjs`:
- Igualdade, com o relógio do voo controlado por mim e as transições do CSS desligadas nos dois lados: 62 quadros de 7 voos (ida a SP, zona, volta, volta ao Brasil, mouse sobre um estado no meio do voo, mouse entrando no quadro 450, voo interrompido aos 300 ms), em 1440 e 1280. 62 de 62 idênticos nas duas larguras (foto ponto a ponto + a posição gravada em cada camada, selo e ponto); 8 quadros têm estado levantado; `--s` igual no fim. Em 20 quadros o foco está em outro lugar, de propósito (S9), sem anel.
- Peso, relógio de verdade, 3 rodadas, 2 vezes. A máquina NÃO estava livre (carga média 4,2 a 4,7, outras sessões rodando Chromium), então não reproduzi os 37 e 28 quadros da referência.

| Medição | Parado | Ida ao selo de SP, antigo → novo | Volta ao Brasil, antigo → novo |
|---|---|---|---|
| 1ª vez, quadros por rodada | 56 | 26, 26, 31 → 31, 32, 30 | 18, 18, 23 → 24, 24, 21 |
| 2ª vez, quadros por rodada | 56 | 21, 21, 20 → 25, 23, 30 | 16, 19, 12 → 24, 17, 17 |
| recálculos de estilo por voo (1ª vez) | | 46, 48, 58 → 37, 38, 36 | 41, 41, 51 → 32, 31, 29 |
| layouts por voo (1ª vez) | | 27, 26, 32 → 31, 32, 30 | 39, 38, 46 → 28, 28, 25 |

Leitura honesta: o voo ganhou de 1 a 6 quadros na mediana (ida 26 → 31 e 21 → 25; volta 18 → 24 e 16 → 17), e na volta os layouts caíram de 2 por quadro para pouco mais de 1. Continua longe dos 56 quadros: o peso que sobra é o navegador redesenhar o mapa inteiro a cada quadro, e isso só sai com a reescrita por transform CSS (fora desta rodada). Numa das rodadas do `t38.cjs`, com a máquina mais carregada, o novo desenhou menos quadros que o antigo (24 contra 28), e na última empatou na ida (23 e 23): a contagem de quadros aqui é ruidosa.

Busca (`t-busca.cjs`), 124 termos e 25 Enter, antes e depois: 81 iguais, 43 mudaram, todos explicados por S1 (10), S2 (13) e S11 (20). Dos cerca de 67 termos do teste da revisão, mudaram 9: as 3 grafias da PUC-SP, bahia/Acre/acre, "enem 2024", "fuvest 2025", "2025".

Varredura das 57 instituições, 313 anos, 427 edições, em 1440 e 1280: 33.660 valores comparados em cada largura, 8 diferentes, todos do S7: ENEM 2021 e 2022, 1º e 2º dia, na linha de informação ("91 questões · 5 h 30" → "90 questões · 5 h 30"; "88 questões · 5 h" → "89 questões · 5 h") e no recado do Começar ("…1º dia, 91 questões, 5 h 30." → "…90 questões…"; "…2º dia, 88 questões, 5 h." → "…89 questões…").

Regressão: 31 conferências dos fluxos principais em cada largura, antigo e novo: tudo passou. Última rodada inteira do `t38.cjs`: S1 a S15 provados (S7 incluído), saída 0. Erros de página e de console somados em todos os testes: antigo 0, novo 0.

## 3. Lista PRECISA DE DESIGN / DECISÃO DO DONO

Achados desta rodada:
1. **Selos ao abrir e fechar o ENEM.** O CSS declara `opacity .2s`, mas ela nunca roda: a animação de entrada segura a propriedade. Hoje é corte seco e deixei assim. Sugestão: decidir se devem esmaecer em .2s.
2. **Ingresso sem "apertado".** Sugestão: descer 2 px pela propriedade `translate`, como as teclas.
3. **Casca sem "apertado"** (logo, recolher menu, item do menu, busca do topo, Dia/Noite, perfil). Sugestão: decidir uma vez para todas as abas; a aba Início também não tem.
4. **Botões lisos com 1 px.** Se o designer preferir os 2 px das teclas, é um número.
5. **Ano digitado não aparece na linha da sugestão.** "enem 2024" mostra "ENEM · Brasil inteiro" e abre em 2024. Sugestão: mostrar o ano na linha.
6. **"enem 2 dia" não abre já no 2º dia.** Só deixou de zerar o resultado. Sugestão: abrir no dia digitado.
7. **"Meus resultados" com dado fora do exemplo.** Nota 100%: o detalhe fica sem a frase e sem a linha que a separa das barras. Resultado fora dos 3 ingressos: o detalhe aparece sem ingresso aceso e sem a seta. Com mais de 3 resultados o subtítulo diz "Os últimos 3" e "subiu 17 pontos desde o primeiro" comparando com o 3º. Sugestão: desenhar esses três casos.
8. **Respiração do camaleão fora da tela.** Não fiz (era opcional). Sugestão: pausar quando o bloco sai da tela.
9. **Voo por transform CSS.** Fora desta rodada; é o que falta para o voo ficar liso.

Itens que a tarefa mandou não fazer, mantidos como estão:
10. Ano 2027 nas listas (critério de ano é decisão do dono).
11. Nome da fase ou área quando o ano tem uma prova só (texto novo no cartão).
12. "Começar" que sobe ao trocar de ano ou edição (reservar altura). Medido na UEA em 1280: o botão vai de y 677 para y 472,8.
13. Selos que disputam o toque e estados pequenos.
14. Alvos de toque e vãos.
15. Zoom de 125% e `min-width`.
16. UFT com 30 questões em 9 h (não inventar o tempo).
17. Cidade do ponto da PUC-SP, UEG e PUC Minas.
18. "PUC Minas" em duas linhas na sugestão.
19. Lista de edições da UEA cortada.
20. Aviso de "Continuar" que empurra 63 px.
21. Recado do rodapé sem transição.
22. Botões Começar, Continuar e Refazer que só mostram frase (é prévia).
23. Recarregar e Voltar do navegador.

## 4. O que não deu para testar

- iPad e Safari de verdade. O toque foi simulado no Chromium: `PointerEvent` de toque fabricado para o mapa e `:active` forçado pelo protocolo do navegador para o ponto. O efeito do ouvinte de `touchstart` no Safari e o fim do clarão cinza não foram vistos num aparelho.
- Leitor de tela de verdade (VoiceOver, NVDA). Conferi a árvore de acessibilidade do Chromium e o axe.
- Quadros do voo com a máquina livre (ver seção 2).
- Tema escuro, celular e tablet: fora do pedido, não abri.
- Auditoria do Chrome DevTools (Lighthouse): proibida nesta tarefa.
- `Começar`, `Continuar` e `Refazer` de verdade: na prévia só mostram a frase.

## Depois da reconferência independente (coordenação de design, 29/12/2026)

- O revisor de toque (que não fez a correção) achou uma mudança de aparência: tocar ou clicar na ÁREA de um estado, como
  primeiro gesto da visita, acendia o anel de foco no primeiro ponto, coisa que a tela antiga não mostrava. A parte do S9
  que mandava o foco ao ponto nesse caso foi retirada de `r38.py`; o teste S9 de `t38.cjs` passou a exigir "sem anel".
- Conferido de novo: primeiro toque e primeiro clique na área de MG, MT, AM e RS, e no selo dos mesmos estados, em 1440
  e 1280: 32 comparações de página inteira, 0 diferença (`conferencia/anel.cjs` e `anel-selo.cjs`).
- `t38.cjs` final: S1 a S5 e S7 a S15 provados, regressão sem falha, 0 erro de página.
- md5 final de `simulados-mapa-r38.html`: 7ec9cb24d8d4bd5e6d40fee67b2f582d.
- Fica para o Aaron decidir (não é cópia do "apertado" de um irmão, é o destaque do mouse reaproveitado no dedo): com o
  dedo encostado, o estado e o selo acendem como com o mouse, e o ponto do mapa inverte as cores.
