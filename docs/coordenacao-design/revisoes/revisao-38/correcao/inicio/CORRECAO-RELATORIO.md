# Correção da aba Início (rodada 38): relatório

**Arquivo novo:** `/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina/inicio/pro38.html` (1.026.241 bytes), servido em `http://127.0.0.1:8998/inicio/pro38.html?jeito=a&aluno=ativo|novo`. O `pro37.html` não foi tocado (md5 `5e952893d726ae4bec9e9b771e1596a7`, 999.772 bytes).

**Como foi gerado:** `r38.py` lê o pro37 e faz 27 trocas por texto exato, cada uma com `assert` de "existe 1 vez"; insere `r38.css` e `r38.js`. Rodado duas vezes, dá o mesmo arquivo (md5 `f5067ea5aac8f59943eed366517acf3a` nas duas).

**Aviso sobre o ponto de inserção:** o trecho `</style><div class="casca">` **não existe** no pro37 (0 vezes): a rodada 37 pôs o programa da classe `r37` entre os dois. Usei o trecho real, que existe 1 vez (`</style><script>document.documentElement.classList.add('r37');</script><div class="casca">`): o CSS novo entra antes dele e a classe `r38` logo depois da `r37`.

**Resultado em números**

- Correções: 18 de 18 feitas; a C16b só em parte (só os itens do menu lateral tinham um irmão claro para copiar; o resto está na lista de design).
- Teste por correção (`t38.cjs corr`): 28 testes; **os 28 falham no antigo e passam no novo**.
- Regressão (`t38.cjs reg`): 114 de 114 checagens passam; **0 erro de página e 0 erro no console**.
- Bateria da rodada 37 apontada para o pro38 (sem a parte da página do artefato): **80 de 80 passam**, 0 erros (no pro37, a mesma bateria: 80 de 80).
- Bateria da rodada 36 apontada para o pro38 (idem): **68 de 68 passam**, 0 erros (no pro37: 68 de 68). O teste do `onde36` continua passando.
- Prova visual (`t38.cjs vis`): 80 comparações (40 estados x 2 larguras): **66 idênticas ponto a ponto, 14 com diferença explicada por uma correção (C1 ou C17), 0 fora do esperado**. Uma das 80 precisou ser repetida (detalhe na seção 2).

---

## 1. Tabela das correções

| nº | feito? | como | teste que prova (antigo falha, novo passa) |
|---|---|---|---|
| **C1** "x" cortado | feito | A conta antiga do miolo (`--bp-l`) fica igual. Quando o miolo passaria do cartão aberto (3 e 4 tarefas), `mede()` grava a largura real do cartão em `--bp-l38` (fileira menos vãos, "Adicionar" e cartões fechados com a largura mínima deles) e o CSS usa esse valor **só no cartão aberto**. `.bp-p` passa de `overflow: hidden` para `clip` (o foco no "x" não rola mais o miolo). Largura dos cartões: igual. Cartões fechados: iguais ponto a ponto. Só no jeito a. | C1: 8 casos (1 a 4 tarefas, 1440 e 1280). Antigo falha em 4 (3 e 4 tarefas: "x" 3 a 69 px para fora, clique não pega, título cortado em 1440 com 4, miolo rola 56 e 80 px com o foco). Novo: 8 de 8; "x" inteiro, a 11 px do alto e da direita do cartão, clique de mouse de verdade tira a tarefa, rolagem 0. Com 1 e 2 tarefas, posição igual à de antes (45 e 14 px em 1440; 67 e 34 em 1280). |
| **C2** foco roubado | feito | No atraso de 1,5 s (e no modo calmo), o foco só vai para o cartão seguinte se ainda estiver no botão clicado ou dentro do mesmo cartão. | C2: marcar como feita, abrir a meta, digitar "1", esperar 1,9 s, digitar "20". Antigo: campo fica "1" e o foco vai para "Marcar como feita". Novo: campo "120", foco no campo; se o foco fica no botão, ele acompanha a troca. |
| **C3** toque duplo | feito | Um ouvinte de clique na janela: o 2º toque (dedo ou mouse) a menos de 350 ms e a até 40 px do 1º, quando o botão tocado sumiu e no lugar há **outro** botão, é ignorado. O 1º toque nunca é barrado. Não vale para clique vindo do teclado (Enter no campo da data continua salvando) nem de programa. O mesmo botão redesenhado no lugar (mesma classe e mesmo nome, fora os números) aceita toques seguidos; o "x" nunca conta como o mesmo. | C3, em 1440 e 1280: matéria→tema (Biologia e Inglês), "x" com 2 tarefas, Flashcards→"Voltar ao Início", "Informar a data"→"Salvar", "Cancelar" da data→"Informar a data", "Mudar"→"Cancelar". Antigo falha nos 7; novo passa nos 7. Também: toque 450 ms depois vale; três toques seguidos em "Passar para a questão" valem. |
| **C4** passagem automática no toque | feito (a, b, c, d) | (a) dedo na fileira zera a contagem e segura até soltar. (b) a troca automática carimba a hora; toque de verdade em Começar, Marcar como feita, aba ou "x" nos 700 ms seguintes é ignorado. (c) a passagem não anda com o Início escondido nem com o plano fora da tela. (d) ligar "reduzir movimento" com a tela aberta pausa. A passagem não foi desligada. | C4a (toque pelo protocolo do Chrome): contagem 0,30 → com o dedo 0,00 → 1,5 s depois de soltar 0,15 (antigo: 0,30 → 0,30 → 0,45). C4b: toque 150 e 500 ms depois da troca é ignorado; passada a janela, vale (antigo: os dois abrem a tarefa errada). C4c: 11,5 s na tela de destino, cartão 1→1 e contagem parada (antigo 1→0). C4d: `pausado` passa a true (antigo false). |
| **C5** foco | feito (a, b, c, d, e) | (a) r38.js guarda o botão que tirou o aluno do Início e `foco28` devolve o foco a ele (Continuar; busca do topo → a lupa; menu lateral → o item; "Simulado" de prova sem simulado). Botão guardado escondido ou travado: vai para o botão principal do cartão aberto do plano, depois o Continuar; nunca fica no vazio. (b) Esc no "Meu perfil" e na lista do "+" devolve o foco a quem abriu; Tab para fora e foco em outro lugar fecham. (c) 1º acesso pelo teclado: foco no primeiro ano que aparece (ou na aba da prova). (d) setas, Home e End movem e escolhem a aba; `aria-labelledby` do painel segue; toda aba tem `id`. (e) "Meu perfil": `role="button"`, `aria-haspopup`, Espaço abre sem rolar. | C5a: 5 caminhos (antigo: foco no "Início" do menu em 4 e no vazio em 1). C5b: 5 casos. C5c: ENEM, Unesp, UFPR, Fuvest e busca "UFRGS" (antigo: vazio em 4 de 5). C5d: 7 checagens (antigo: abas novas sem `id`, setas não fazem nada). C5e: antigo rola a página 787 px e não abre. |
| **C6** data por prova | feito | r38.js guarda a data de cada prova (pelo nome no cartão) e repõe ao trocar de aba; trocar de prova com o campo aberto fecha o campo. | C6: Unesp com 7/11/2027; Fuvest e ENEM "a definir"; ENEM com 14/11; de volta à Unesp, 7/11 (antigo: a data vaza para todas). Conferido também no 1º acesso. |
| **C7** busca do topo | feito | A lista ganha: anos das outras provas ("enem" traz 6, "fuvest" 8), provas sem ano, Flashcards, Revisão, Revisão do dia, Simulados (singular e plural), Configurações e Minhas estatísticas (esta só para quem já tem resultado). Destinos: os mesmos dos botões da tela; resultado de outra prova abre a tela dela sem criar aba nem trocar a prova do aluno. Mesmo desenho de linha. | C7: 12 buscas que davam "Nada encontrado" (ou só a Unesp) passam a achar; "unesp", "matemática" e "mendel" continuam iguais; abrir "ENEM 2024" mostra a tela do ENEM 2024 e a prova da tela continua Unesp. |
| **C8** textos da meta | feito | Singular: "de 1 questão", "Falta 1: 1 por dia até domingo.", "Dá 1 por dia.", "Meta de 1 questão por semana.". Campo "Outro": o que foi digitado fica como está (limite de 6 caracteres); se não for inteiro de 1 a 999, "Definir" fica desligado. | C8: 11 checagens. Antigo: "92 de 1 questões", "Faltam 1: uns 1 por dia", "1000"→100, "1.5"→15, "-5"→5. Novo: tudo certo; 150 e 7 continuam valendo; meta 150 dá os mesmos textos de antes. |
| **C9** Esc | feito | Esc dentro do campo da data aciona o "Cancelar" dele; Esc dentro da meta aberta aciona o "Cancelar" dela (os dois já devolviam o foco). | C9: 3 casos (data; meta; meta com número digitado, que não é gravado). Antigo: nada fecha. |
| **C10** `?op=a`, `?op=c`, `?tela=simulados` | feito | Opção que não existe mais abre a tela normal (antes: tela vazia e 2 erros). `?tela=simulados` já era ignorado sem erro e continua assim (não liguei a abertura direta). | C10: 4 endereços, 0 erro e tela inteira em todos (antigo: 2 erros e tela vazia em `op=a` e `op=c`). |
| **C11** pista | feito | `role="img"` → `role="group"`, mesmo nome. | C11: axe `nested-interactive` 1 → 0; nome mantido; 3 bandeiras alcançáveis. |
| **C12** busca aberta | feito | Ao abrir, os outros blocos da página ficam `inert`; ao fechar (Esc, clique fora ou abrir um resultado), voltam. | C12: página travada só com a busca aberta; foco volta à lupa; 4 passos de Tab ficam na busca. |
| **C13** estatísticas | feito | Quem sai das estatísticas pelo menu lateral, barra do alto, busca ou perfil encontra "Voltar ao Início"; pela bandeira da pista continua "Voltar às estatísticas". | C13: pelo menu, "Voltar ao Início" (antigo: "Voltar às estatísticas"); pela bandeira, "Voltar às estatísticas". |
| **C14** laços | feito | O laço do plano só pede quadros enquanto anda e religa sozinho. A conferência das bandeiras (1,2 s) só roda com a pista na tela. Nada visível muda. | C14, quadros por segundo do laço do plano: andando 60; pausado 60 → 0; plano fora da tela 11 → 0; tela de destino aberta 60 → 0; volta sozinho. Relógio de 1,2 s no alto da página: 1 → 0; com a pista na tela: 1. Bandeiras no teclado: 3 de 3. |
| **C15** chave do "Continue" | feito | A chave leva `location.pathname`, o `id` do quadro e o do quadro pai (com `try/catch`). A cópia guardada na página de fora também passou a ser por chave (`parent.__estados38[CHAVE]`); a variável única `parent.__estado36`, que era por onde vazava, não é mais usada. | C15: página de teste com 2 quadros da mesma tela. Mudar o quadro A e recarregar o B: antigo, B mostra o estudo do A; novo, B fica como estava e A guarda o seu. Sozinha (fora de quadro) continua guardando. Bateria da rodada 36: 68 de 68. |
| **C16** toque | a feito; **b em parte**; c feito; d feito | (a) transição do que o `:active` já muda: Começar, Continuar e Treinar ganham `transform .12s ease` (a duração das outras teclas); "Início" do menu, `transform` e `box-shadow` em `.2s` (a do item); provas do 1º acesso, `transform .15s`; "Voltar" das estatísticas, `transform` e `box-shadow` `.12s` (como "Ver todas"). (b) **só os itens do menu lateral**: copiam o irmão "Início" do menu (descer 1 px), com a mesma `.2s`. (c) só em aparelho sem mouse, cada regra `:hover` fora de `@media (hover: hover)` é levada para dentro de um, pelo CSSOM, respeitando vírgulas dentro de `:is()`, `:not()`, `:has()`. (d) `touch-action: manipulation` em todos os botões e links; `-webkit-tap-highlight-color: transparent` só nos que têm "apertado" próprio (regra 4 da ordem). | C16a: 6 botões sem `transform` na transição → com; mouse segurado no Começar: aos 40 ms ainda não chegou (0 px), no fim está a 1 px (antigo: 1 px já aos 40 ms, de estalo). C16b: item do menu apertado desce 1 px e volta. C16c: toque emulado, 184 regras `:hover` soltas → 0; com mouse, 184 e nenhuma mexida. C16d: estilos calculados. |
| **C17** tema escuro | feito | Só a cor da letra, para `#17181C` (a do tema claro): "Boas-vindas ao Aprendice", "Ver todas" e "Fazer o primeiro simulado" (mesmo botão claro, mesmo defeito). Tema claro: nenhuma regra nova vale. | C17: contraste 1,0:1 → 15,3:1 ("Ver todas"), 1,1:1 → 13,6:1 ("Boas-vindas"), 1,0:1 → 15,3:1 ("Fazer o primeiro simulado"). |
| **C18** menu lateral | feito | Sem nada para rolar, o menu ganha `overscroll-behavior-y: auto`. Só o eixo vertical: soltar os dois eixos mudava o serrilhado de 2 ícones do menu (27 pontos), e assim fica igual ponto a ponto. | C18: arrasto de dedo de 160 px começando no menu: página rola 0 px no antigo e 190 px no novo. |

Além dos testes por correção, comparei as transições calculadas de todos os tipos de botão (47 a 62 por estado, 6 estados), antigo x novo: só mudam os botões da C16a e o `overflow` do cartão do plano (C1). Com "reduzir movimento", nenhuma transição de botão difere. O miolo do cartão do plano (C1) ganhou a largura na transição, com duração 0: a opacidade continua com os tempos de antes (0,15 s ao fechar; 0,45 s com 0,3 s de espera ao abrir), conferido quadro a quadro numa troca de cartão.

**Consequências que aparecem na tela (todas dentro do que a lista pedia):**

1. **C1, título longo com 4 tarefas em 1440:** o título "Sistema nervoso, hormônios, imunidade e reprodução" cabia em 1 linha indo até a borda (por baixo do lugar do "x"); agora quebra em 2 linhas e as etiquetas "10 questões · 15 min" descem 22 px. Os botões não saem do lugar. Em 1280 esse título já quebrava.
2. **C7:** as linhas novas da busca trazem, no texto pequeno da direita, "prova", "aba", "tela" ou "14 questões". "aba" e "tela" são palavras novas na interface; se o designer quiser outras, é trocar 2 palavras.
3. **C16a:** a sombra do "Início" do menu, quando muda de estado, passa a mudar em 0,2 s em vez de trocar de estalo.

---

## 2. Prova visual (tela parada, ponto a ponto, antigo x novo)

**Congelado, igual nos dois lados:** "reduzir movimento" ligado (`reducedMotion: 'reduce'`, que para as animações e a passagem automática), `canvas` da pista 3D e vídeos escondidos, cursor de texto escondido, mouse fora da tela, foco tirado do botão, rolagem no alto, foto da página inteira 3,5 s depois da preparação. Controle: antigo x antigo dá 0 ponto diferente.

**40 estados x 2 larguras (1440x900 e 1280x800) = 80 comparações.** Resultado: **66 idênticas (0 ponto diferente), 14 com diferença explicada, 0 fora do esperado.**

Estados: Início (aluno ativo e 1º acesso); temas de Matemática; busca do plano com e sem resultado; plano com 1, 2, 3 e 4 tarefas; 4 tarefas com os títulos mais longos; 2 tarefas com uma feita; meta aberta; meta 200; lista do "+"; duas provas; busca do topo aberta, com resultado e sem resultado; "Meu perfil" aberto; campo da data aberto; data informada; tela de destino (questões, matéria, simulado 2024); Minhas estatísticas; menu recolhido; 1º acesso com Unesp, com ENEM e completo; jeito b (vazio, montando, com 3 e com 4 tarefas); toque emulado (ativo, plano com 2, 1º acesso); tema escuro (ativo, 1º acesso, 1º acesso com prova, plano com 2).

**Diferenças, todas explicadas:**

| estado | 1440 | 1280 | o que é |
|---|---|---|---|
| plano com 3 tarefas | 1.568 pontos | 1.417 | **C1**: só o "x", que entrou no cartão (em 1440 foi de x=1273 para 1217; em 1280, de 1087 para 1073) |
| plano com 4 tarefas | 1.568 | 1.922 | **C1**: só o "x" (1440: 1433 → 1353; 1280: 1231 → 1193) |
| 4 tarefas, títulos longos | 13.822 | 1.922 | **C1**: o "x" e, em 1440, o título em 2 linhas e as etiquetas 22 px abaixo (consequência 1) |
| escuro, aluno ativo | 464 | 466 | **C17**: letra de "Ver todas" |
| escuro, plano com 2 | 464 | 466 | **C17**: letra de "Ver todas" |
| escuro, 1º acesso | 6.686 | 5.105 | **C17**: letra de "Boas-vindas ao Aprendice" |
| escuro, 1º acesso com prova | 7.822 | 6.239 | **C17**: "Boas-vindas ao Aprendice" e "Fazer o primeiro simulado" |

Em cada uma, o programa confere que **todos** os pontos diferentes caem dentro do cartão aberto do plano (C1) ou das caixas dos dois textos (C17). Os outros estados, inclusive plano com 1 e 2 tarefas, jeito b e toque emulado, são idênticos.

**Uma leitura que não se repetiu (fica registrada, sem explicação):** na rodada completa, a 1ª foto de "plano com 4 tarefas" em 1440 deu 4.767 pontos, 3.199 a mais que o "x", na região do ícone do cartão fechado da Revisão. O programa repete a comparação quando acha ponto fora do lugar esperado; na repetição deu 1.568 (só o "x"), que é o número da tabela. Rodei esse mesmo estado mais 4 vezes no arquivo entregue (1.568 nas 4, sem repetição) e tirei 8 fotos de controle (4 do antigo, 4 do novo): 0 ponto diferente no cartão da Revisão entre as 8. Não sei dizer qual das duas fotos da 1ª tentativa saiu diferente (elas foram substituídas pelas da repetição); o programa agora registra isso quando repetir.

**Duas diferenças que apareceram no caminho e foram eliminadas** (ficam registradas porque mudaram a forma da correção):

- C18, primeira versão (soltar os dois eixos da rolagem): 27 pontos de serrilhado em 2 ícones do menu, em todos os estados. Resolvido soltando só o eixo vertical: 0.
- C1, primeira versão (encolher o miolo de todos os cartões): em 1280 com 4 tarefas, 2.608 pontos no ícone do cartão fechado da Revisão (o miolo escondido mais estreito mudava o desenho da sombra do ícone). Resolvido aplicando a largura nova só ao cartão aberto: 0.

Fotos das diferenças (antigo, novo e mapa): `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-inicio/fotos/` (3 arquivos por estado com diferença).

---

## 3. PRECISA DE DESIGN (não fiz; uma linha de sugestão em cada)

Da lista "não fazer":

1. **Alvos de toque pequenos e colados** (itens do menu com 38 px e 0 px entre eles; anos da prova 82x42 a 4 px; "Cancelar" da data 64x28; "Meu perfil" 108x32; recolher menu 34x34). Sugestão: área de toque invisível de 44 px no mínimo e 8 px de vão, sem mudar o desenho do botão.
2. **Tela que pula** (54 px ao abrir uma matéria, 62 na busca do plano, 112 ao escolher a prova no 1º acesso). Sugestão: reservar a altura do bloco do plano para o maior estado.
3. **Dia/Noite some no toque.** Sugestão: mostrar também no toque, ou pôr a troca dentro de "Meu perfil".
4. **"Pular para o conteúdo" invisível.** Sugestão: aparecer no alto da tela ao receber o foco do teclado.
5. **Dois cartões fechados da mesma matéria ficam iguais.** Sugestão: uma segunda linha pequena com o tema, ou o número da tarefa.
6. **"Filosofia e Sociologia" encosta nas bordas em 1280.** Sugestão: quebrar em 2 linhas só nesse cartão.
7. **Número da meta treme ao contar.** Sugestão: algarismos de largura fixa (`tabular-nums`) e largura mínima no número.
8. **Estudo terminado continua no "Continue de onde parou".** Sugestão: na última questão, o cartão passar a dizer "Concluído" e oferecer o próximo tema.
9. **Arredondamento das semanas.** Sugestão: arredondar para baixo e, com menos de 2 semanas, mostrar dias.
10. **"10 questões · 15 min" igual em todas as tarefas** (dado de amostra). Sugestão: decidir o número real por tema, ou tirar as etiquetas até existir o dado.
11. **Cena 3D montada dentro do toque** (meta 200 e "Ver todas"). Sugestão: mostrar o "apertado" primeiro e montar a cena no quadro seguinte (mexe em animação que já roda).
12. **Histórico do navegador e recarregar.** Sugestão: o "voltar" do navegador voltar ao Início e o recarregar manter a tela; é decisão de produto.

Aparecidos nesta correção:

13. **C16b, botões sem "apertado" e sem irmão claro na mesma família** (nada inventado): logo; recolher menu; busca do topo; "Meu perfil"; abas das provas e "+"; anos da prova; "Ver a prova" / "Simulado"; "Mudar" e "Cancelar" da meta; "Matérias" (voltar); limpar busca; pausar; "x" de tirar do plano; cartão fechado do plano; "Adicionar"; linhas das listas (provas, busca, perfil); "Cancelar" da data; botão da camaleoa. Sugestão: escolher um "apertado" por família (botões de texto: descer 1 px; cartões: escurecer 4%; ícones redondos: o fundo que já têm no hover).
14. **"Início" do menu apertado** ganha uma sombra de tecla antiga (já era assim; não mexi). Sugestão: usar só o 1 px, como os outros itens agora.
15. **Tema escuro, "Minhas estatísticas":** o canto claro do cartão continua claro e o fim do subtítulo cai em cima dele (achado do outro revisor; não é cor de letra de botão, então ficou fora da C17). Sugestão: escurecer o brilho do canto no tema escuro.
16. **Palavras "aba" e "tela" nas linhas da busca (C7)** e **título em 2 linhas com 4 tarefas em 1440 (C1)**: feitos porque a correção pedia; aviso para o designer conferir.

---

## 4. O que não pude testar

- **iPad e Safari de verdade:** não há WebKit instalado. O `:active` com o dedo, o hover preso e o clarão cinza foram provados por estilo calculado, por mouse segurado e por Chromium com toque emulado; a C16c foi provada contando as regras no CSSOM, não vendo o dedo.
- **Toque em 1280:** no toque emulado a página se desenha sempre com 1440 de largura (as fotos de toque pedidas em 1280 saíram com 1440). Em toque, só há 1 largura provada.
- **Lighthouse e auditoria do DevTools:** proibidos nesta tarefa (só Playwright).
- **Página de aprovação (artefato):** as partes das baterias 36 e 37 que abrem a página do artefato ficaram de fora (16 chamadas de checagem por largura na 37 e 18 na 36). A C15 foi provada com uma página de teste de 2 quadros, não com a página de aprovação de verdade.
- **Leitor de tela de verdade:** conferi papéis, nomes e atributos (`role`, `aria-labelledby`, `aria-expanded`, `inert`), não a fala.
- **Tema escuro:** só os 4 estados acima, e só a C17.
- **Celular e tablet:** fora, pela regra.
- **`?tela=simulados`:** continua ignorado (sem erro); não foi ligado.
- **A leitura de 4.767 pontos que não se repetiu** (seção 2): não consegui reproduzir nem dizer de qual arquivo veio.
- **C4b** cobre só a troca automática (10 s). A troca 1,5 s depois de "Marcar como feita" foi pedida pelo aluno e não bloqueia toques.

Nenhum teste ficou falhando no arquivo entregue.

---

## 5. Arquivos

Pasta `/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-inicio/`:

- `r38.py` (gera o pro38), `r38.css`, `r38.js`: cada correção comentada em português, com o número.
- `t38.cjs` (testes por correção), `t38-reg.cjs` (regressão), `t38-vis.cjs` (prova visual), `estados.cjs` (preparação dos estados).
- `t37-em-38.cjs` e `t36-em-38.cjs`: as baterias das rodadas 37 e 36 apontadas para o pro38.
- Saídas da rodada final, todas sobre o arquivo entregue: `corr.log`, `reg.log`, `vis.log`, `vis.json`, `t37.log`, `t36.log`, `fotos/`; repetições do estado de 4 tarefas: `vis-plano.log`, `vis-p4-1.log`, `vis-p4-2.log`, `vis-p4-3.log`; controle das 8 fotos: `e24.cjs`.

Para rodar de novo: `cd` na pasta, `python3 r38.py`, depois `NODE_PATH=$(npm root -g) node t38.cjs corr` (cerca de 18 min), `reg` (4 min) e `vis` (28 min).

Nada foi publicado, nenhum artefato foi tocado, nenhum commit foi feito. Fora da pasta, só o `pro38.html` foi escrito.
