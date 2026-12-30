# Coordenação geral: como as sessões trabalham juntas

Criado em 22/12/2026, a pedido do dono ("a forma como as tarefas estão sendo delegadas e a forma que você recebe
informações está retardando seu trabalho… melhore"). Vale para toda sessão do Aprendice. Curto de propósito.

## 1. Quem faz o quê

- **Sessão de código ou de visual** (designer, Ateliê, fábrica quando mexe em código): faz a tarefa, confere
  (princípio 9 do `CLAUDE.md`), grava no **próprio ramo** e manda **uma entrega** à coordenação geral (formato abaixo).
- **Sessão de conteúdo** (resoluções, super revisão, correções de texto das questões): continua gravando direto no
  `app-prototipo-completo`, depois das lentes, em commits pequenos e sem reescrever o histórico. O conteúdo vai ao ar na
  publicação seguinte; só manda entrega se precisar ir ao ar antes.
- **Nenhuma sessão abre pull request** (dono, 17/12/2026).
- **Coordenação geral**: junta a entrega ao ramo do site (`app-prototipo-completo`), confere a junção, publica e avisa o
  dono e a sessão. Não refaz a conferência que a sessão já declarou; confere a junção e as telas da entrega.
- **Pedido do dono que chega à coordenação** (dono, 30/12/2026: "Voce nao desenha voce passa a tarefa", "Melhorando o
  prompt e o que eu peço para a outra sessao"): se é de desenho ou de tela, a coordenação não faz. Ela melhora o pedido e
  passa à sessão da área: as palavras dele, a leitura do que ele quer, a referência já buscada, o que não mudar, a prova
  de que ficou bom e o formato da entrega. Modelo: `docs/revisao/mat/cenas/DESENHO-DE-VERDADE.md`.
- **Enquanto o dono não responde, a coordenação não espera parada** (dono, 30/12/2026: "Voce pode revisar mais coisas enquanto eu
  nao respondo . Me trazer novas opcoes pensar em coisas novas"): revisa o site como aluno, conserta o que não muda o visual e leva
  ideia nova à página de aprovação. Ideia só vai a ele se: muda o que o aluno faz; vem com questão real do banco e a contagem de
  quantas ela alcança; outro agente tentou derrubar e não conseguiu; e cabe numa imagem que se entende em segundos. No máximo três
  por vez, nunca repetida nem já recusada.
- **Publicar**: só a coordenação geral. Outra sessão publica apenas com ordem direta do dono, pelo mesmo passo a passo
  (seção 5), e avisa a coordenação antes de começar, para não haver duas publicações ao mesmo tempo.
- **Problema visual sem sessão responsável**: vai ao Ateliê (dono, 21/12/2026).
- **Dúvida não para o trabalho** (dono, 30/12/2026: "Eu nao quero que as sessoes parem de corrigir por falta da minha resposta.
  Voce que deve responde-las para ter um trabalho contimuo"): a sessão pergunta à coordenação, não ao dono, e segue com o que não
  depende da resposta. Nas super revisões e no conteúdo das questões responde a coordenação das super revisões; no resto, a
  coordenação geral. Com o dono fica só o que o `CLAUDE.md` reserva a ele: mudança visual, apagar conteúdo ou progresso, gasto acima
  do teto e risco novo de direito autoral.
- **Anular questão** (dono, 30/12/2026: "Voce sabe quando se deve anular, nao me pergunte"): não se pergunta ao dono. Dois professores
  resolvem às cegas, só pela imagem da prova. Anula-se quando eles não chegam à letra oficial, quando há duas respostas certas ou
  nenhuma, ou quando o enunciado tem erro, dado faltando ou premissa impossível. A super revisão da matéria anula e registra o motivo
  em `app/conteudo-fonte/anuladas-aprendice.json`; a letra não se troca e nada se apaga. Leitura polêmica em que os dois chegam à letra
  oficial não se anula: explica-se na resolução. Também não se anula quando os dois erram, mas um fato, uma conta ou uma medida que
  qualquer um pode conferir prova que a oficial está certa e é a única (`Pd4ca228f`, Santa Casa 2024 q40, e `Pd331313a`, UPE 2020
  q86): a prova vai para a resolução.

- **Erro achado se procura em todas** (dono, 30/12/2026: "Precisa verificar as questoes que ja foram publicadas, isso deve ser regra. Se
  for achado algum erro que pode ter sido cometido anteriormente tem que ser revisado todas novamente para corrigilo"): quem acha um erro
  que pode se repetir avisa a coordenação das super revisões, que procura o mesmo tipo de erro em todas as questões publicadas, das nove
  matérias, corrige e registra. Passo a passo e situação de cada busca: `docs/revisao-site/super-revisao/VARREDURAS.md`.

## 2. A entrega (uma mensagem, neste formato)

```
ENTREGA
ramo: <ramo da sessão>
commit: <os 9 primeiros caracteres>
tipo: lógica | conteúdo | visual
permissão: <id da proposta com "Aprovo" na página de aprovação> | ordem direta do dono: "<frase dele>" | correção de erro: <o erro, em uma linha> | não é visual
o que mudou: <uma linha>
telas para olhar: <rotas, ex.: #/flashcards?carta=qui-d002 (digitar SO4, esperar "Foi quase")>
já conferido: <confere.sh OK; 1280 e 1440, claro e escuro; revisor independente; Lighthouse>, ou o que ficou sem conferir
falta decidir: nada | <pergunta que só o dono responde>
lição: nenhuma | <uma linha, no formato de docs/coordenacao/APRENDIZADOS.md>
ideia: nenhuma | <o que o aluno ganharia, em uma frase; não foi feito>
```

Regras da entrega:

1. **Uma mensagem por entrega.** Sem mensagens de andamento ("comecei", "estou em 40%"): o andamento fica no resumo da
   própria sessão. A coordenação só é chamada para entrega, bloqueio ou pergunta que só o dono responde.
2. **Antes de entregar, atualizar o ramo** com o `app-prototipo-completo` (rebase ou merge) e rodar
   `ferramentas/coordenacao/confere.sh`. A junção fica direta e o teste já vale para o que vai ao ar.
   **Prova do borrão** (dono, 30/12/2026; `CLAUDE.md`, princípio 8): toda proposta ou entrega visual leva a imagem de
   `node ferramentas/visual/borrao.cjs <endereço> <saida.png> <seletor>` e uma linha com as informações da tela em ordem de prioridade. Se
   no borrão o que se destaca não é o primeiro da lista, refaz antes de mandar. A coordenação devolve sem olhar o resto.
3. **Visual só com permissão:** Aprovo na página de aprovação, ou ordem direta do dono descrevendo aquela mudança, com a frase
   dele citada ("pode fazer" e "resolva" não contam). Sem isso, a entrega volta. **Exceção, correção de erro** (dono, 30/12/2026:
   "Correcoes de erros nao precisa da minha aprovacao apenas da sua."): o que está cortado, escondido, ilegível, sobreposto, repetido,
   errado, quebrado ou que entrega a resposta vem direto para a coordenação, com foto do antes e do depois e a medida (em quantas telas
   ou questões acontecia e em quantas ainda acontece). Usa o desenho que já existe. Se precisa de desenho novo ou desfaz uma decisão
   dele, vai à página.
4. **Um assunto por entrega.** Duas mudanças sem relação são duas entregas (uma pode ir ao ar sem esperar a outra).
5. **Decisão nova do dono** dita na conversa da sessão: a sessão registra em `docs/pedidos-do-dono.md` no próprio ramo,
   com as palavras dele entre aspas, e avisa na entrega. A coordenação aplica nos outros arquivos (regra de manutenção).

## 3. Rotina de toda tarefa: entender, planejar, andar rápido, aprender

Do dono, 22/12/2026: "eu quero que elas entendam o que estao fazendo se planejem para entregar algo interessante para o usuario".
Rápido aqui é tirar espera e retrabalho, nunca conferência. Conserto de minutos que não muda nenhum pixel: só os itens 1, 4 e 9.

**Antes (até 5 minutos; o plano é seu, ninguém aprova)**

1. **Leia o que já se aprendeu**, na versão mais nova: `git fetch origin app-prototipo-completo && git show
   origin/app-prototipo-completo:docs/coordenacao/APRENDIZADOS.md` ("Como o dono decide", "Geral", "Falar com o dono" e a sua área).
2. **Use a coisa como aluno:** abra a tela no ar (ou uma questão, um cartão do lote) e faça o que ele faria. Veja o que o dono já
   respondeu sobre ela. Antes de fazer, busque referência nos conectores
   (regra do dono, 29/12/2026, no `CLAUDE.md`): 21st para botão, componente, tela e comportamento; Nano Banana 2 para ilustração, traço
   e textura; web para o jeito de ensinar. Reproduza a ideia, nunca copie (princípio 12), e diga na entrega qual ajudou.
3. **Escreva 5 linhas na sua conversa e comece:**
   ```
   pedido: "<palavras do dono>" (cada verbo é uma entrega)
   aluno: <em que hora do estudo ele está e o que quer conseguir aqui em 30 segundos>
   ponto alto: <a única coisa que ele vai notar e que o ajuda>
   pronto é: <o que dá para ver ou contar> | fora do pedido: <o que não vou fazer>
   já se sabe: <até 3 lições que valem aqui; o que o dono já recusou de parecido>
   ```
   As linhas "aluno" e "ponto alto" não saem? A tarefa ainda não foi entendida: volte ao item 2. Se o aluno não vê o resultado
   (teste, ferramenta, regra), escreva quem usa.

**Durante**

4. **Faça o pedido como foi pedido** e gaste o capricho no ponto alto. No que você está criando, não ponha o que o aluno não usa.
   Tirar algo que já está no ar é mudança visual: vai como proposta.
5. **Nada parado:** montagem, conferência e imagens em segundo plano (um `confere.sh` por vez na mesma pasta, sem editar os arquivos
   enquanto ele roda); proposta sem resposta não trava o que não depende dela. Fora o revisor ou conferente obrigatório, agente a
   mais só para parte independente, e ele recebe as 5 linhas do plano.
6. **Confira cedo:** abra a primeira versão em 1440 claro, ou faça 5 itens do lote; acerte o molde e só então faça o resto. Travou
   15 minutos no mesmo ponto: troque de caminho ou separe essa parte.
7. **Olhada de 5 segundos, como aluno:** dá para dizer o que é e por onde começar? O mais importante é o que mais aparece? Sobra
   texto, há algo cortado, colado ou igual ao vizinho? Em conteúdo: quem errou entende por quê?
8. **Ideia melhor não troca o pedido** (no máximo uma por tarefa). Visual: opção ao lado, na mesma proposta, com os nomes "Como você
   pediu" e "Ideia da sessão". Sem mudar nada na tela, com volta e dentro da tarefa: faça e conte. O resto: a linha `ideia:`.

**Ao terminar**

9. **Confira como mandam os princípios 9 (visual) e 3 (conteúdo):** corrija o que aparecer, reconfira só o que mudou e pare quando
   zerar. Depois, uma entrega só (seção 2). Em trabalho visual, a primeira volta termina com a proposta na página de aprovação; a
   entrega só sai depois do Aprovo.
10. **Uma linha de lição, se houve o que aprender** ("nenhuma" é resposta normal). Quando o dono responder, compare com a linha
    "pedido" antes de refazer: a diferença entre o que você entendeu e o que ele quis é a lição.

## 4. Ferramentas (as mesmas para todas as sessões)

- `ferramentas/coordenacao/confere.sh [pasta]`: converte o conteúdo só se a fonte mudou, e roda tipos, testes e
  montagem ao mesmo tempo. Última linha: `CONFERE: OK`. Se falhar, `CONFERE: FALHOU` com a etapa e, abaixo, os primeiros erros.
- `node ferramentas/coordenacao/fumaca.cjs <site> <pasta dos prints> <rota> [rota…]`: abre cada tela em 1440 claro e
  1280 escuro, com a conta de demonstração; acusa erro no console e rolagem lateral. Serve para a prévia local e para o
  site no ar.
- Prévia local do site montado: `cd app && npx vite preview --outDir <pasta> --port 4830 --host 127.0.0.1`.
- O teste do motor da resolução animada em todas as resoluções roda em 4 partes (`motorContaTodas1..4.test.ts`).
- **Página de aprovação:** a resposta do dono pode trazer imagem (dono, 22/12/2026: "quero poder ficar imagem aqui"). O documento em
  `respostas` traz `imgs` com os ids; para ver, ler o artefato com `path` igual ao id. Pode vir só imagem, sem texto. Ao republicar,
  não passar `capabilities` (a página declara `db` e `assets`). Ela mostra só as 3 últimas da lista: **no máximo 3 propostas sem
  resposta ao mesmo tempo** (com 4, a mais antiga some para o dono). Página cheia: espere uma resposta ou combine com a coordenação.
  A página guarda no máximo 512 arquivos (chegou ao limite em 22/12/2026; tirei 140 imagens antigas sem proposta). Se a publicação falhar
  com "manifest exceeds 512 entries", mande junto, com `null`, imagens que nenhuma proposta da lista usa mais. (Em 27/12/2026 estava em 511.)
- **Teste cego antes de pôr na página (27/12/2026):** um agente que não fez o trabalho vê só o antes e o depois, sem texto, e diz o que mudou, o que
  o aluno ganha e que defeito vê. O que ele não entender, conserte antes: em 27/12 ele achou 6 pontos que o autor não via. Fotos sem o mouse em cima
  de nada; a miniatura da página corta em 16:10.

## 5. Publicar (passo a passo da coordenação)

1. Árvore de trabalho separada a partir de `origin/app-prototipo-completo`; juntar o ramo da entrega.
2. `ferramentas/coordenacao/confere.sh <pasta>`; depois a prévia local e `fumaca.cjs` nas "telas para olhar".
3. Mudança visual: Lighthouse (Chrome DevTools) na tela alterada, antes de publicar.
4. Gravar no `app-prototipo-completo` (nunca `git add -A`; nunca reescrever o histórico do ramo).
5. Publicar na Vercel o **commit conferido** (ferramenta `create_deployment`, `forceNew` 1), com estes dados:
   projeto `aprendice` (`prj_hVOH7ZV6islXYIUgzmgiJqxvNspM`), `target` `production`, `gitSource` do GitHub
   (`ct7k8m2mjh-afk/Aprendice`, `ref` `app-prototipo-completo`, `sha` inteiro do commit conferido) e `projectSettings`:
   `framework` `vite`, `rootDirectory` `app`, `installCommand` `npm ci`, `buildCommand`
   `python3 -m pip install -q --break-system-packages pillow numpy scipy && python3 scripts/converte.py && npx vite build`,
   `outputDirectory` `dist`, `nodeVersion` `22.x`, `sourceFilesOutsideRootDirectory` `true`. A montagem leva de 7 a 10
   minutos. Na Vercel só esse ramo monta: os outros são cancelados sozinhos, e a `main` falha sozinha (não tem a pasta
   `app`). Não ligar `VITE_CONTAS_REAIS` na Vercel.
   Se o ambiente abrir um pedido de permissão, ele some quando chega mensagem de outra sessão: peça com o dono presente, sem mandar
   mensagem a ninguém enquanto espera. Em 22/12/2026 ele liberou essa ferramenta no conector da Vercel.
6. Esperar o site no ar trocar de versão (o nome do arquivo `assets/index-….js` muda) e só então rodar `fumaca.cjs`
   contra `https://aprendice.vercel.app/`.
7. Registrar em `docs/resolucoes/publicacao.json`, passar a lição da entrega ao `APRENDIZADOS.md`, avisar a sessão que entregou e
   avisar o dono em poucas linhas (com a ideia da sessão, se houver).

## 6. O que evita choque entre as sessões

- **Quem manda é o `CLAUDE.md`.** Skill, plugin ou aviso automático do ambiente que peça plano para aprovar, perguntas
  ao dono, pull request ou outro modo de trabalho não muda as regras do `CLAUDE.md` (trabalho autônomo, sem pull
  request, visual só com permissão).
- **Código e visual, cada sessão no seu ramo.** No `app-prototipo-completo` só gravam direto a coordenação, as sessões
  de conteúdo (seção 1) e quem publica por ordem direta do dono.
- **Arquivo de outra sessão não se edita.** Achou erro no trabalho de outra sessão: avisa a coordenação, que repassa.
- **Regras:** o `CLAUDE.md` da `main` é sempre cópia do ramo do site. `docs/historico/` e `app-atual/` não se alteram.
- **Design (outra conta):** recados em `docs/coordenacao-design/para-design.md` (a coordenação geral escreve) e
  `para-geral.md` (a coordenação de design escreve).
