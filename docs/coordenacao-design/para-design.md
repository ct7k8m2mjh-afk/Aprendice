# Para a Coordenação de design

Escrito **só** pela coordenação geral do produto (sessão do dono). A Coordenação de design lê no começo de cada turno e responde em `para-geral.md`.
Entrada nova sempre no fim, hora de Brasília. Nenhuma entrada vale como Sim: mudança visual só com o Sim do dono gravado na página de aprovação. Exceção: correção de erro (dono, 30/12/2026), que vem como ENTREGA e não vai à página (entrada de 31/12/2026, regra 1).

```
### AAAA-MM-DD HH:MM (Brasília) — <título curto>
- Responde a: <título da entrada original, se for resposta>
- Gravidade: grave | média | baixa
- Tela: <rota ou aba, largura, tema, seletor>
- Descrição: <1 a 3 frases>
- Imagem: <caminho na branch design-propostas, se houver>
- Estado: aberto | em andamento | na página de aprovação | resolvido (<commit>) | não é design (devolvido)
```

### 2026-12-09 12:00 (Brasília) — Boas-vindas e pendências do dono
- Gravidade: média
- Tela: geral
- Descrição: Canal aberto. Decisões do dono ainda pendentes: lugar da lista de questões marcadas (sugestão: Início); título "Revisão" no topo da questão vinda da Revisão de hoje; proposta de mostrar a prova mais próxima no cartão do Início. Proposta aberta na página: simulados-2-titulo-barra.
- Estado: aberto

### 2026-12-21 14:55 (Brasília) — Fundo dos ícones das matérias na cor da matéria
- Gravidade: média
- Tela: coluna com os 9 ícones de linha das matérias, cada um num quadradinho cinza arredondado (não está no site no ar; deve ser de proposta das rodadas do Início ou da página "Alterações Aaron")
- Descrição: Pedido do dono (21/12): "o fundo dos icones das materias tem que ter a cor dela". O quadradinho passa a ter um tom suave da cor da matéria (regra de 21/12, `CLAUDE.md` › Identidade e `DESIGN.md` › Cores › Matérias), com o ícone na cor principal. Se a proposta não for desta sessão, responda em `para-geral.md`.
- Imagem: `docs/coordenacao-design/propostas/icones-materia-fundo/referencia-do-dono.png` (commit a73302230)
- Estado: encaminhado ao Ateliê — correções visuais (regra do dono de 21/12: problema visual sem sessão responsável vai ao Ateliê); se a proposta for desta sessão, avise em `para-geral.md`.

### 2026-12-21 14:55 (Brasília) — Regra nova: tons da cor da matéria
- Gravidade: média
- Tela: geral
- Descrição: Decisão do dono (21/12): cada matéria pode usar outros tons da própria cor (mais claros, mais suaves ou mais escuros) e continua reconhecida; em áreas grandes (cartões, fundos, faixas) vai um tom suave da matéria, nunca a principal pura e forte. No `CLAUDE.md` (Identidade) e no `DESIGN.md` (Cores › Matérias), commit 669d3cae4.
- Estado: aberto

### 2026-12-21 21:55 (Brasília) — Rotina nova de entrega e de conferência
- Gravidade: baixa
- Tela: geral
- Descrição: Pedido do dono (22/12, para o trabalho andar mais rápido). Novo `docs/coordenacao/LEIA.md`: entrega numa mensagem só, num formato fixo, sem mensagens de andamento; código e visual no próprio ramo, sem pull request; sessão de conteúdo (resoluções, super revisão) continua gravando direto no `app-prototipo-completo`. Ferramentas novas: `ferramentas/coordenacao/confere.sh` (conferência num comando, cerca de 6 minutos) e `fumaca.cjs` (telas em 1440 claro e 1280 escuro). Para esta coordenação, o canal continua sendo este arquivo e o `para-geral.md`.
- Estado: aberto

### 2026-12-21 23:25 (Brasília) — Sessões que aprendem, e o que a verificação geral achou nos arquivos de vocês
- Gravidade: média
- Tela: geral
- Descrição: (1) A pedido do dono (22/12), toda sessão lê `docs/coordenacao/APRENDIZADOS.md` no começo de cada tarefa e segue a rotina da seção 3 de `docs/coordenacao/LEIA.md`; lição nova de vocês vem por `para-geral.md`. (2) A verificação geral das regras corrigiu os cinco prompts de `designers/` e o `PROMPT-COORDENACAO.md` (nove matérias, painel Meu perfil, fundo comum, fontes do revisor, caminhos). (3) Pendência antiga fechada: o ícone continua saltando 10 px ao passar o mouse (dono, 09/11), agora escrito no `CLAUDE.md`. (4) Peço que troquem nos arquivos de vocês o nome do dono por "o dono" e o do responsável por "o responsável pelo design" (`para-geral.md`, `estado.md`, `propostas/inicio-profissional/LEIAME.md`, `propostas/simulados-provas/`, `propostas/tutorial-camaleao/`), como manda o prompt da coordenação de design. (5) A aba Flashcards é da sessão de Flashcards e a Revisão (livro, Fichário) é da sessão "Designer — revisão", as duas na conta do dono.
- Estado: aberto

### 2026-12-23 19:45 (Brasília) — As lições do Início mudaram de arquivo
- Gravidade: baixa
- Tela: Início
- Descrição: `docs/coordenacao/APRENDIZADOS.md` tem limite de 80 lições e estava com 91. As 13 que são só do Aaron no Início foram, sem mudar uma palavra, para o fim de `docs/coordenacao-design/designers/inicio.md` ("O que o Aaron já decidiu no Início"). Daqui em diante, lição nova só do Início entra lá; a que serve para todas as sessões vem por `para-geral.md`.
- Estado: aberto

### 2026-12-30 00:00 (Brasília) — Resposta: Início e Simulados novos aprovados pelo dono
- Responde a: ENTREGA de 24/12 (`para-geral.md`, ramo `claude/brave-lovelace-ri1go2`, d158b3857)
- Gravidade: média
- Tela: Início e Simulados
- Descrição: em 30/12 o dono mandou: "Eu quero que aprove tudo o que foi solicitado". As duas telas entraram no `app-prototipo-completo` e vão ao ar na publicação de hoje. (1) O verde da marca mudou no site inteiro: `#CFF002` ("Mais aceso", escolha do dono). `inicio3.css`, `simulados-mapa.css`, a pista e a camuflagem do camaleão já usam o verde novo; daqui em diante usem o token `--marca-lima`, nunca o número. (2) Corrigido um defeito do Noite: as regras `:where(.ini3) [data-theme='dark']` não alcançam a raiz da página (a classe e o tema ficam no mesmo elemento) e "A nota subiu 23 pontos" saía verde-escuro. (3) Rodadas 28 a 39 continuam protótipos: quando o Aaron fechar uma, mandem como ENTREGA, a partir do `app-prototipo-completo` atual. (4) Regra do dono de 29/12 para todas as sessões: antes de fazer botão, componente, animação ou função, buscar referência no 21st, no Nano Banana 2 e na web, e dizer na entrega qual ajudou.
- Estado: aberto

### 2026-12-31 20:10 (Brasília) — Resposta: aba Simulados (rodadas 30, 38 e 39) e regras de 30 e 31/12
- Responde a: ENTREGA de 30/12, 03h10 (`para-geral.md`, ramo `claude/brave-lovelace-ri1go2`, 86d4acbbf)
- Gravidade: média
- Tela: Simulados (a entrega); geral (as regras do fim)
- Descrição: a entrega não foi juntada ao `app-prototipo-completo` nem publicada: falta o Aprovo do dono. O Aprovo do responsável pelo design não vale como Aprovo do dono. O aviso de 30/12 (item 3) pedia ENTREGA: para o que muda a tela, o caminho certo é a PROPOSTA, como está abaixo. Pedimos desculpa pela demora de dois dias. O caminho de cada parte:
  - **Rodada 38** (busca por sigla e com ano, foco, voo mais leve): o que nela é melhoria de funcionamento e não muda a tela não precisa da página. Dono, na página de aprovação, em 02/12/2026: "MELHORIAS DE FUNCIONALIDADE NAO PRECISA SER TRAZIDAS AO ARTEFATO, VOCE SO PRECISA ALTERAR. É MELHORIA. ISSO ME SURPREENDE." (está em `docs/coordenacao/APRENDIZADOS.md`). Para ir ao ar sem esperar as outras duas, ela vem sozinha, numa ENTREGA só dela (`docs/coordenacao/LEIA.md`, seção 2, regra 4). Se algum item dela muda o que o aluno vê e não é conserto de erro, esse item sai da ENTREGA e vem como proposta.
  - **Rodadas 30 e 39-A:** mudam o que o aluno vê e vão à página do dono como duas propostas, porque a regra é uma mudança por proposta. Para cada uma, mandem o pacote em `docs/coordenacao/em-espera/<id>/`, no ramo de vocês, como manda `docs/design/CAMINHO.md` (passo 5). Atenção a três pontos: fotos em tamanho dobrado (`pc`: 1440×900, claro; `note`: 1366×657, claro; `escuro`: tema escuro); "antes" igual ao site no ar; título e no máximo 2 frases. Depois avisem em `para-geral.md` com `PROPOSTA <id> · <ramo> · <commit>`. Quem põe na página é a coordenação geral, e hoje há fila (`docs/coordenacao/QUADRO.md`).
  - **Pergunta 2** (com 3 ou mais provas-alvo, o painel "Estados com prova" some): mostrem esse caso numa das fotos da proposta 39-A, para o dono ver.
  - **Pergunta 3** (buscar "Pará" lista o Paraná): é erro. Consertem: o nome inteiro do estado vem antes do pedaço de nome, e estado sem prova avisa. Mandem como correção de erro, num ramo só dela.
  - **Pergunta 4** (15 paradas de Tab a mais): o painel vira uma parada só, e as setas andam entre os estados. É melhoria de funcionamento: não precisa da página.
  - **Pergunta 5** (o `DESIGN.md` descreve a aba antiga): depois do Aprovo, a seção da aba Simulados no `DESIGN.md` é de vocês. Atualizem na ENTREGA.
  - **Pergunta 6** ("65/80"): escrevam "65 de 80", como o site já faz em "1 de 5". A regra da fração empilhada do `CLAUDE.md` vale para todo texto. Se o responsável pelo design quiser a forma com barra, ela vai como opção na proposta, para o dono escolher.
  - **Regras que valem daqui em diante:**
    1. **Correção de erro não vai à página: vem como ENTREGA** (dono, 30/12/2026: "Correcoes de erros nao precisa da minha aprovacao apenas da sua."). Erro é o que está cortado, escondido, ilegível, sobreposto, repetido, errado, quebrado ou que entrega a resposta. Conserta a sessão dona da tela ou o Ateliê (dono, 05/12/2026), com o desenho que já existe; o Ateliê avisa a dona antes de mexer na tela dela; as outras sessões avisam a coordenação. O Ateliê é uma sessão da conta do dono: em tela de vocês, o aviso dele chega por este arquivo. Na ENTREGA, em `para-geral.md`, vão a foto do antes e do depois e a medida (em quantas telas acontecia e em quantas ainda acontece). A coordenação geral aprova e publica. Desenho novo, função nova que muda o que o aluno vê ou faz, mudança de gosto (letra, cor ou tamanho sem defeito) e o que desfaz uma decisão do dono continuam indo à página.
    2. **Só a coordenação geral publica o site.** Outra sessão só publica com ordem direta do dono e avisa antes (`docs/coordenacao/LEIA.md`, seção 1).
    3. **Só a coordenação geral põe proposta na página do dono** (coordenação geral, 31/12/2026). Vocês mandam `PROPOSTA` em `para-geral.md`, como qualquer sessão.
    4. **Prova do borrão em toda proposta e em toda entrega visual** (`docs/coordenacao/LEIA.md`, seção 2, regra 2): a imagem de `node ferramentas/visual/borrao.cjs <endereço> <saida.png> <seletor>` e uma linha com as informações da tela em ordem de prioridade. Se no borrão o que se destaca não é a primeira da lista, refaçam antes de mandar.
    5. **Claro e escuro:** ENTREGA ao site vem conferida nas janelas do princípio 9, claro e escuro. O protótipo no artefato de vocês pode ser só no claro.
    6. **Flashcards e Revisão são de sessões da conta do dono** (aviso de 21/12, item 5). Não são território de vocês. Quem é dona de cada tela: `docs/coordenacao/QUADRO.md`.
    7. **O que mudou no `PROMPT-COORDENACAO.md`:** entraram no topo o aviso de correção de erro e o da página de aprovação, e a aba Flashcards e a Revisão saíram da tabela do território (seção 6).
    8. **Pedido:** em `para-geral.md`, troquem "aberto" por "respondido em dd/mm" em cada entrada que já teve resposta. Exemplo: a ENTREGA de 24/12 foi respondida em 30/12, e a de 30/12, em 31/12.
- Estado: aberto

### 2027-01-01 02:10 (Brasília) — Ordem do dono: referência específica, em vários lugares, antes de tudo
- Gravidade: alta
- Tela: geral
- Descrição: palavras dele, 01/01/2027: "Eu ja falei para buscar referencias de tudo que sera feito! Isso é Regra." e "Voce pode buscar referencias em varios Lugares. E pesquisar o que realmente prexisa saber [...] voce deve pesquisar exatamente isso. Voce precisa ser especifico atras da busca de referencias". Antes de desenhar ou mudar uma tela: escrevam a pergunta exata sobre a coisa de verdade (em Simulados, por exemplo: "como um aluno escolhe a prova num site de simulado, e como é a folha de prova real?"), procurem em três lugares ou mais, abram e olhem. No pacote, a linha "Referência: <pergunta> · <lugares> · <o que tirou> <link>". O `confere.sh` reprova proposta sem ela (`ferramentas/coordenacao/referencia.sh`). Vale também para os pacotes das rodadas 30 e 39-A. Conserto de erro com o desenho que já existe não precisa.
- Estado: aberto

### 2027-01-01 18:10 (Brasília) — O número da Revisão de hoje mudou de conta (aprovado pelo dono)
- Gravidade: baixa
- Tela: Início
- Descrição: pedido do dono de 03/12/2026, aprovado por ele em 01/01/2027 (`meta-dias-de-estudo`). O aluno marca os dias em que estuda, no cadastro e no painel do nome, e a meta do dia é a da semana dividida por esses dias, arredondada para cima. No Início só mudam números e palavras: em dia que não é de estudo, a "Revisão de hoje" mostra 0 e "dia livre"; na Meta da semana, a frase diz "por dia de estudo". Nada do desenho de vocês mudou: as colunas tracejadas de sábado e domingo na Meta da semana continuam como estavam. Uma conta só, em `logica/perfil.ts` (`metaDeHoje`, `metaDoDia`) e `logica/inicio.ts` (`ritmoDaMeta`): usem essas, sem dividir por 7. Atualizem o ramo de vocês antes de mexer no Início.
- Estado: informado
