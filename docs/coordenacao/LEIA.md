# Coordenação geral: como as sessões trabalham juntas

Criado em 22/12/2026, a pedido do dono ("a forma como as tarefas estão sendo delegadas e a forma que você recebe
informações está retardando seu trabalho… melhore"). Vale para toda sessão do Aprendice. Curto de propósito.

## 1. Quem faz o quê

- **Sessão de código ou de visual** (designer, Ateliê, fábrica quando mexe em código): faz a tarefa, confere
  (princípio 9 do `CLAUDE.md`), grava no **próprio ramo** e manda **uma entrega** à coordenação geral (formato abaixo).
- **Sessão de conteúdo** (resoluções, super revisão, correções de texto das questões): continua gravando direto no
  `app-prototipo-completo`, depois das lentes, em commits pequenos e sem reescrever o histórico. O conteúdo vai ao ar na
  publicação seguinte; só manda entrega se precisar ir ao ar antes. Antes de cada envio que mexe em anuladas, correções, print ou
  `converte.py`, rode `cd app && python3 scripts/converte.py && npx vitest run anuladasAprendice outraMateria folhaAnuladas dicaRevisada`.
  Falhou, não envia.
- **Nenhuma sessão abre pull request** (dono, 17/12/2026).
- **Coordenação geral**: junta ao ramo do site (`app-prototipo-completo`) só o commit que veio na mensagem de ENTREGA (em
  visual, com o "PASSA" do revisor da sessão; se veio sem veredito, antes entra o revisor da coordenação), roda o
  `confere.sh` na junção, confere as telas da entrega ("Um revisor por etapa", abaixo), publica e avisa o dono e a sessão.
  Defeito achado volta à sessão, numa mensagem só, com a lista. Ela só conserta ela mesma o que é de minutos e com a sessão
  parada: no ramo do site, nas duas cópias quando o arquivo tem duas, e avisa o commit. Não pede commit antes da ENTREGA.
- **Um revisor por etapa.** O da sessão, antes da proposta ou da entrega, já com as três perguntas de vida nas cenas (vivo ou
  parado? que cara ele faz? o que você olhou primeiro?). O da coordenação entra em tela nova, tela inteira ou entrega sem
  veredito; em conserto pequeno, a coordenação confere por lista de sim e não. O veredito é "PASSA" ou "NÃO PASSA".
- **Pedido do dono que chega à coordenação** (dono, 30/12/2026: "Voce nao desenha voce passa a tarefa", "Melhorando o
  prompt e o que eu peço para a outra sessao"): se é de desenho ou de tela, a coordenação não faz. Ela melhora o pedido e
  passa à sessão da área: as palavras dele, a leitura do que ele quer, a referência já buscada, o que não mudar, a prova
  de que ficou bom e o formato da entrega. Formato do pedido: seção 7.
- **Enquanto o dono não responde, a coordenação não espera parada** (dono, 30/12/2026: "Voce pode revisar mais coisas enquanto eu
  nao respondo . Me trazer novas opcoes pensar em coisas novas"): revisa o site como aluno, conserta o que não muda o visual e leva
  ideia nova à página de aprovação. Ideia só vai a ele se: muda o que o aluno faz; vem com questão real do banco e a contagem de
  quantas ela alcança; outro agente tentou derrubar e não conseguiu; e cabe numa imagem que se entende em segundos. Nunca repetida
  nem já recusada; entra na página só em vaga que sobrar (seção 4).
- **Publicar**: só a coordenação geral. Outra sessão publica apenas com ordem direta do dono, pelo mesmo passo a passo
  (seção 5), e avisa a coordenação antes de começar, para não haver duas publicações ao mesmo tempo. A coordenação das super
  revisões, que é de outra conta, avisa escrevendo a linha "publicando: quem, hora, commit" no alto de
  `docs/resolucoes/COORDENACAO.md`, e só publica com ordem direta do dono citada no `docs/resolucoes/publicacao.json`.
- **Cada tela tem uma sessão dona** (dono, 05/12/2026: "cada sessão é responsável por uma aba do site"). Ideia nova vai para a
  dona e espera na fila dela. Quem é dona de cada tela, com nome, ramo e fila: `docs/coordenacao/QUADRO.md`.
- **Quem conserta erro.** Conserta a sessão dona da tela ou o Ateliê (dono, 05/12/2026), com o desenho que já existe; o Ateliê
  avisa a dona antes de mexer na tela dela; as outras sessões avisam a coordenação. O Ateliê procura erro visual e de uso em
  qualquer tela do computador. Problema visual sem sessão responsável vai ao Ateliê (dono, 21/12/2026).
- **Dúvida não para o trabalho** (dono, 30/12/2026: "Eu nao quero que as sessoes parem de corrigir por falta da minha resposta.
  Voce que deve responde-las para ter um trabalho contimuo"): a sessão pergunta à coordenação, não ao dono, e segue com o que não
  depende da resposta. Nas super revisões, que são de outra conta, responde a coordenação delas. Dúvida de conteúdo de sessão
  desta conta vai à coordenação geral, que responde ou repassa pelos recados (seção 6); no resto, responde a coordenação geral.
  Com o dono fica só o que o `CLAUDE.md` reserva a ele: mudança visual, apagar conteúdo ou progresso, gasto acima do teto e risco
  novo de direito autoral.
- **Anular questão** (dono, 30/12/2026: "Voce sabe quando se deve anular, nao me pergunte"): não se pergunta ao dono. Dois professores
  resolvem às cegas, só pela imagem da prova. Anula-se quando há duas respostas certas ou nenhuma, ou quando o enunciado tem erro,
  dado faltando ou premissa impossível. Pela letra a que os professores chegam, são três casos:
  1. **Os dois na oficial:** a questão fica; só se anula com fato, norma ou conta que qualquer um confere. Leitura polêmica em que
     os dois chegam à letra oficial não se anula: explica-se na resolução.
  2. **Um na oficial e o outro não:** entra um terceiro professor, também às cegas.
  3. **Maioria fora da oficial** (os dois, ou dois de três): antes de anular, procurar errata, gabarito definitivo e resolução
     publicada, tentar entender por que a oficial é a certa e escrever no motivo o link ou "procurei e não achei". Não se anula
     quando um fato, uma conta ou uma medida que qualquer um pode conferir prova que a oficial está certa e é a única
     (`Pd4ca228f`, Santa Casa 2024 q40, e `Pd331313a`, UPE 2020 q86): a prova vai para a resolução.

  A super revisão da matéria anula e registra o motivo em `app/conteudo-fonte/anuladas-aprendice.json`: cada linha diz a letra
  oficial (`oficial`), a de cada professor (`professores`), o caso (`caso`), a fonte (`fonte`) e quem julgou (`decisao`); o teste
  `anuladasAprendice` recusa linha nova sem isso. A letra não se troca e nada se apaga.

- **Erro achado se procura em todas** (dono, 30/12/2026: "Precisa verificar as questoes que ja foram publicadas, isso deve ser regra. Se
  for achado algum erro que pode ter sido cometido anteriormente tem que ser revisado todas novamente para corrigilo"): quem acha um erro
  que pode se repetir avisa a sua coordenação, que põe a linha em `docs/revisao-site/super-revisao/VARREDURAS.md` e combina quem
  procura o mesmo tipo de erro em todas as questões publicadas, das nove matérias, corrige e registra. Passo a passo e situação de
  cada busca: no mesmo arquivo.

## 2. A entrega (uma mensagem, neste formato)

```
ENTREGA
ramo: <ramo da sessão>
commit: <os 9 primeiros caracteres>
tipo: lógica | conteúdo | visual
permissão: <id da proposta com "Aprovo" na página de aprovação> | ordem direta do dono: "<frase dele>" | correção de erro: <o erro; em quantas acontecia e em quantas ainda acontece> | não é visual
o que mudou: <uma linha>
telas para olhar: <rotas, ex.: #/flashcards?carta=qui-d002 (digitar SO4, esperar "Foi quase")>
já conferido: <confere.sh OK; nas janelas do princípio 9, claro e escuro>, ou o que ficou sem conferir
referência: <a pergunta exata> · <os lugares em que procurou, três ou mais> · <link e o que tirou dele; em desenho, um por objeto> | nenhuma serviu: <por quê> | o aluno não vê
prioridade e borrão: <1º, 2º, 3º; imagem do borrao.cjs> | não é visual
caminho do aluno: <Enter repetido, clique duplo, Voltar, sair e voltar, recarregar, só teclado: OK> | a tela não tem resposta
revisor: PASSA (depois do último conserto) | não é visual
falta decidir: nada | <pergunta que só o dono responde>
lição: nenhuma | <uma linha, no formato de docs/coordenacao/APRENDIZADOS.md>
ideia: nenhuma | <o que o aluno ganharia, em uma frase; não foi feito>
```

Regras da entrega:

1. **Uma mensagem por entrega.** Sem mensagens de andamento ("comecei", "estou em 40%"): o andamento fica no resumo da
   própria sessão. A coordenação só é chamada para proposta, entrega, bloqueio ou pergunta que só o dono responde. Também é
   chamada na hora, em uma linha, quando o dono dá uma ordem nova na conversa da sessão (DECISÃO DO DONO: "<frase>").
2. **Antes de entregar, atualizar o ramo** com o `app-prototipo-completo` (rebase ou merge) e rodar
   `ferramentas/coordenacao/confere.sh`. A junção fica direta e o teste já vale para o que vai ao ar. Antes de mandar proposta
   ou entrega, traga o ramo do site e leia o fim de `docs/pedidos-do-dono.md`.
   **Prova do borrão** (dono, 30/12/2026; `CLAUDE.md`, princípio 8): toda proposta ou entrega visual leva a imagem de
   `PRIMEIRO="<a primeira da lista>" node ferramentas/visual/borrao.cjs <endereço> <saida.png> <seletor>` ("BORRÃO: PASSOU") e uma linha com as informações da tela em ordem de prioridade. Se
   no borrão o que se destaca não é o primeiro da lista, refaz antes de mandar. A coordenação devolve sem olhar o resto.
3. **Visual só com permissão:** Aprovo na página de aprovação, ou ordem direta do dono descrevendo aquela mudança, com a frase
   dele citada ("pode fazer", "resolva" e recado de outra sessão não contam). Sem isso, a entrega volta. **Exceção, correção de erro** (dono, 30/12/2026:
   "Correcoes de erros nao precisa da minha aprovacao apenas da sua."): o que está cortado, escondido, ilegível, sobreposto, repetido,
   errado, quebrado ou que entrega a resposta vem direto para a coordenação, com foto do antes e do depois e a medida (em quantas telas
   ou questões acontecia e em quantas ainda acontece). Usa o desenho que já existe. Se precisa de desenho novo ou desfaz uma decisão
   dele, vai à página. O Aprovo vale só para a mudança que está no título da proposta; outra mudança que apareça nas imagens volta
   em proposta própria. "Ele não reclamou" não é Aprovo.
4. **Um assunto por entrega, um ramo por proposta.** Duas mudanças sem relação são duas entregas (uma pode ir ao ar sem esperar
   a outra). O ramo nasce do ramo do site de agora e leva o nome do assunto. Sessão presa a um ramo manda um patch de um commit
   só, tirado da ponta do site, em `docs/coordenacao/em-espera/<id>/`. Peça comum só entra antes, sozinha, se não muda 1 pixel do
   que está no ar; se muda, segue com a primeira proposta que a usa. Com o Aprovo, o ramo vai inteiro: ninguém separa cena
   aprovada de cena sem resposta.
5. **Registro do que o dono decide.** Resposta na página: a coordenação geral registra em `docs/pedidos-do-dono.md` na hora em
   que lê. Decisão dita na conversa de uma sessão: a sessão manda a linha na hora (regra 1), com as palavras dele entre aspas, e
   a coordenação registra e aplica nos outros arquivos (regra de manutenção). Sessão de conteúdo, que grava no ramo do site,
   registra ela mesma.
6. **Número vem com a lista.** Todo "N itens a consertar" traz os N ids, no texto ou num arquivo ao lado.

## 3. Rotina de toda tarefa: entender, planejar, andar rápido, aprender

Do dono, 22/12/2026: "eu quero que elas entendam o que estao fazendo se planejem para entregar algo interessante para o usuario".
Rápido aqui é tirar espera e retrabalho, nunca conferência. Conserto de minutos que não muda nenhum pixel: só os itens 1, 4 e 9.

**Antes (até 5 minutos; o plano é seu, ninguém aprova)**

1. **Atualize a sua pasta antes de começar** (`git fetch origin app-prototipo-completo && git merge FETCH_HEAD`): o `CLAUDE.md`
   que o ambiente carrega, para você e para os agentes que você abre, é o da pasta. Depois leia no
   `docs/coordenacao/APRENDIZADOS.md` "Como o dono decide", "Geral", "Falar com o dono", "Publicação e trabalho entre sessões" e a
   sua área; em visual, também "Página de aprovação" e "Design (todas as telas)". Esta lista só está escrita aqui.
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
   15 minutos no mesmo ponto: troque de caminho ou separe essa parte. Molde novo (estilo de desenho, jeito de explicar, tamanho de
   letra) vai ao dono em uma amostra só; o resto do lote espera o Aprovo dela e, enquanto isso, a sessão adianta o que não depende
   dele. A prancha (três tamanhos ou espaços lado a lado) é prova da sessão e vai no pacote; ao dono vão opções só quando ele pediu
   para escolher ou depois de um "pode melhorar".
7. **Olhada de 5 segundos, como aluno:** dá para dizer o que é e por onde começar? O mais importante é o que mais aparece? Sobra
   texto, há algo cortado, colado ou igual ao vizinho? Em conteúdo: quem errou entende por quê? Antes de mandar a proposta, teste
   cego: um agente que não fez vê só o antes e o depois, sem texto, e diz o que mudou, o que o aluno ganha, que defeito vê e que
   regra a tela segue (quantas vezes, o que acontece depois). O que ele não entender, conserte antes de mandar. Pode ser o revisor
   da sessão, desde que faça o teste cego antes de ler o pedido (um revisor por etapa: seção 1).
8. **Ideia melhor não troca o pedido** (no máximo uma por tarefa). Visual: opção ao lado, na mesma proposta, com os nomes "Como você
   pediu" e "Ideia da sessão"; é a única opção que vai ao dono sem ele pedir (as medidas da prancha ficam no pacote: item 6). Sem
   mudar nada na tela, com volta e dentro da tarefa: faça e conte. O resto: a linha `ideia:`.

**Ao terminar**

9. **Confira como mandam os princípios 9 (visual) e 3 (conteúdo):** corrija o que aparecer, reconfira só o que mudou e pare quando
   zerar. Mudou uma peça (cartão, folha, botão)? Mude junto as miniaturas e amostras dela: a miniatura é a própria peça encolhida. Depois, uma entrega só (seção 2). Em trabalho visual que não é correção de erro, a primeira volta termina com o pacote da
   proposta em `docs/coordenacao/em-espera/<id>/`, no seu ramo, e uma mensagem `PROPOSTA <id> · <ramo> · <commit>`; a coordenação
   confere e põe na página, e a entrega só sai depois do Aprovo. Correção de erro vai direto à coordenação (seção 2, regra 3). O
   que vai no pacote: `docs/design/CAMINHO.md`.
10. **Uma linha de lição, se houve o que aprender** ("nenhuma" é resposta normal). Quando o dono responder, compare com a linha
    "pedido" antes de refazer: a diferença entre o que você entendeu e o que ele quis é a lição.

**Quando o dono responde**

11. **Resposta "pode melhorar", sem dizer o quê** (dono, 22/12/2026: "voce pode melhorar"): não retoque para mandar de novo. Um
    agente que não fez aponta as três partes mais fracas; refaça essas partes e traga, numa proposta só, duas ou três versões bem
    diferentes, lado a lado, dizendo qual você recomenda. Se veio junto de um Aprovo, o aprovado vai ao ar e a versão melhor volta
    como proposta nova.
12. **Na segunda volta do mesmo assunto,** leve junto da proposta a lista de tudo o que ele já disse sobre ele, com a data; frase
    que uma mais nova desfez fica riscada.

## 4. Ferramentas (as mesmas para todas as sessões)

- `ferramentas/coordenacao/confere.sh [pasta]`: começa avisando, sem reprovar, quantos commits do ramo do site faltam, que arquivos
  o ramo muda e o que está fora do commit; depois converte o conteúdo só se a fonte mudou, e roda tipos, testes e
  montagem ao mesmo tempo. Última linha: `CONFERE: OK`. Se falhar, `CONFERE: FALHOU` com a etapa e, abaixo, os primeiros erros.
- `node ferramentas/coordenacao/fumaca.cjs <site> <pasta dos prints> <rota> [rota…]`: abre cada tela nas três janelas do
  princípio 9 (1440×900 claro, 1366×657 claro e 1280×720 escuro), com a conta de demonstração e a barra de rolagem à vista; acusa
  erro no console e rolagem lateral, e o nome do print traz a largura e a altura. Serve para a prévia local e para o site no ar.
- `ferramentas/coordenacao/ja-decidiu.sh <palavra> [outra…]`: o que o dono já disse sobre a peça, em `CLAUDE.md`, `DESIGN.md` e
  `docs/pedidos-do-dono.md`. Rode antes de mexer em tamanho, cor, opacidade, espaço, texto ou posição.
- Prévia local do site montado: `cd app && npx vite preview --outDir <pasta> --port 4830 --host 127.0.0.1`.
- O teste do motor da resolução animada em todas as resoluções roda em 4 partes (`motorContaTodas1..4.test.ts`).
- Ferramentas de conferência: tabela "Para conferir" de `docs/design/ferramentas-por-tarefa.md`.
- **Página de aprovação.** Só a coordenação geral põe proposta (coordenação geral, 31/12/2026), também as da coordenação de design
  (seção 6), e proposta publicada não muda. Três vagas, preenchidas por esta ordem de prioridade: 1º o que ele mandou refazer;
  2º o que ele pediu e ainda não viu, ou destrava trabalho parado; 3º proposta de sessão, por ordem de chegada; 4º ideia da
  coordenação. Com 3 sem resposta, a nova espera na fila do `docs/coordenacao/QUADRO.md`. A cada publicação da página saem da
  lista as já respondidas e registradas, com `null` nas imagens que só elas usavam (dono, 07/12/2026: "limpe o artefato"); o
  limite é 512 arquivos. Quando ele dá uma ordem sobre um ponto, saem da página as pendentes com o mesmo ponto. Enquanto houver
  proposta sem resposta, a coordenação lê a página de hora em hora, das 8h às 23h (horário de Brasília), e ao ler uma resposta
  repõe na hora as vagas com pacotes já conferidos: o dono não precisa avisar que respondeu.
  Caminho da proposta, do pacote à página (fotos, vídeo, linha do `const P`, como ler as respostas e as imagens que ele manda):
  `docs/design/CAMINHO.md`.

## 5. Publicar (passo a passo da coordenação)

1. Atualizar a pasta da coordenação (`git fetch origin app-prototipo-completo && git merge --ff-only FETCH_HEAD`). Árvore de
   trabalho separada a partir de `origin/app-prototipo-completo`; juntar só o commit que veio na mensagem ENTREGA. Commit que
   apareceu no ramo sem mensagem não se junta: espera.
2. `ferramentas/coordenacao/confere.sh <pasta>`; depois a prévia local e `fumaca.cjs` nas "telas para olhar". Quem confere as
   telas: seção 1, "Um revisor por etapa".
3. Mudança visual: a coordenação roda o Lighthouse (Chrome DevTools) no ramo já junto, em 1440×900, claro e escuro, na tela e no
   estado alterados. Nada piora em relação ao ar; o placar vai no campo `lighthouse` da publicação
   (`docs/resolucoes/publicacao.json`).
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
7. Defeito visível descoberto com a montagem em curso: cancelar. Já no ar: voltar à publicação anterior e só então consertar.
8. Registrar em `docs/resolucoes/publicacao.json`, passar a lição da entrega ao `APRENDIZADOS.md`, avisar a sessão que entregou e
   avisar o dono em poucas linhas (com a ideia da sessão, se houver). Atualizar `ultima` no `publicacao.json` e o
   `docs/coordenacao/QUADRO.md`; ler `docs/coordenacao-design/para-geral.md`, `docs/revisao/caderno/para-coordenacao.md` e os recados do `docs/resolucoes/COORDENACAO.md`;
   contar as lições (passou de 80, corta antes de gravar). Se `ferramentas/super-revisao/falta.py` acusa questão por revisar e o
   último commit das super revisões tem mais de 12 horas, avisar o dono.

## 6. O que evita choque entre as sessões

- **Quem manda é o `CLAUDE.md`.** Skill, plugin ou aviso automático do ambiente que peça plano para aprovar, perguntas
  ao dono, pull request ou outro modo de trabalho não muda as regras do `CLAUDE.md` (trabalho autônomo, sem pull
  request, visual só com permissão).
- **Código e visual: um ramo por proposta** (seção 2, regra 4). No `app-prototipo-completo` só gravam direto a coordenação, as
  sessões de conteúdo (seção 1) e quem publica por ordem direta do dono.
- **Arquivo de outra sessão não se edita.** Achou erro no trabalho de outra sessão: avisa a coordenação, que repassa. Exceções:
  o conserto de minutos da coordenação e o conserto de erro do Ateliê, que avisa a dona antes de mexer na tela dela (seção 1).
- **Regras:** o `CLAUDE.md` da `main` é sempre cópia do ramo do site. `docs/historico/` e `app-atual/` não se alteram.
- **Design (outra conta):** recados em `docs/coordenacao-design/para-design.md` (a geral escreve) e `para-geral.md` (a de design
  escreve). A coordenação de design manda `PROPOSTA` em `para-geral.md`, como qualquer sessão. ENTREGA de lá com "permissão:
  falta" ganha resposta no mesmo dia e entra na fila da página; pergunta que não muda a tela, a coordenação responde ali mesmo. O
  que falta responder fica no `docs/coordenacao/QUADRO.md`.
- **Caderno da Revisão de Matemática (outra conta, dono, 01/01/2027):** páginas, animações e o camaleão dentro delas. Prompt de início: `docs/revisao/caderno/PROMPT-INICIAL.md`. Recados em `docs/revisao/caderno/para-coordenacao.md` (ela escreve; é a única coisa que ela grava direto no ramo do site) e `da-coordenacao.md` (a geral escreve).
- **Super revisões (outra conta):** recados na tabela do alto de `docs/resolucoes/COORDENACAO.md`, com situação (aberto, feito
  com o commit, não dá com o motivo).

## 7. O pedido (da coordenação para a sessão)

1. **Um arquivo e uma mensagem.** O pedido é um arquivo de até 40 linhas no ramo do site (exemplo:
   `docs/design/TAREFA-letra-miuda.md`), e a mensagem só aponta para ele, com a fila inteira da sessão em ordem. Correção: edita o
   arquivo e manda uma linha ("MUDA <id>: o que cai, o que fica"). Depois de uma resposta do dono, esperar ele terminar de
   responder antes de mandar.
2. **Partes, nesta ordem:** Ele disse (as palavras dele, inteiras) · Leitura (até 3 linhas) · O que ele já decidiu sobre isto
   (`DESIGN.md`, `docs/pedidos-do-dono.md` e respostas da página, com a data) · Referência já buscada (pergunta exata, lugares e links: pedido sem ela não sai) · O que fazer (cada item cita
   a palavra dele que o pede) · Sugestão da coordenação (medidas, tempos, roteiro: a sessão pode trocar dizendo por quê) · Não
   muda: tudo o que ele não citou · Pronto quando (sim ou não) · Entrega. Lista citada vem conferida: N itens e o caminho.
3. **Só "Ele disse" é regra.** A leitura não cria medida, ordem de tamanho, "nunca", "só" nem tela que ele não citou. Uma mudança
   por proposta. Antes de mandar, um agente que não escreveu o pedido responde: "o pedido manda algo que ele não pediu?"
4. **Ordem direta do dono** que muda o que a sessão faz agora vai sozinha, curta, com a primeira linha "ORDEM DO DONO, pare e
   leia" e prioridade `next`; `now` só se a sessão está para mandar algo com o defeito.
5. **Com a proposta já na página,** só se pede conserto de defeito, e ele entra depois da resposta.
6. **O pedido não cria revisor a mais.** Vale um revisor por etapa (seção 1): nas cenas, as três perguntas de vida são do revisor
   da sessão, não de agentes à parte.
