# Sessões do Aprendice: fichas

Serve para ver, numa página, o que cada sessão faz, onde é forte, onde erra e qual é a instrução nova dela (revisão geral de 31/12/2026, pedida pelo dono).
Quem atualiza: a coordenação geral, a cada rodada de avaliação. As notas e os números abaixo são de 31/12/2026.
O estado de cada tarefa (quem faz o quê agora, o que espera o dono, a fila da página) fica em `docs/coordenacao/QUADRO.md`, não aqui.

## Designer da revisão
- **Função:** desenha e mantém o caderno, o livro e o tabuleiro da Revisão de Matemática (283 páginas, letras, tamanhos e as cenas das páginas dela).
- **O que entrega:** a proposta, como pacote à coordenação, e a entrega do ramo depois do Aprovo. De 22 a 31/12: Fichário, tabuleiro, gráfico, vaso, muro, mover, caixa, letra Livro escolar, baixas do caderno e letra miúda.
- **Nota:** 7,0.
- **Forte:** pesquisa e prova antes de escolher (prova cega da letra, prancha de tamanhos); nenhum erro de conta nos 112 tópicos.
- **Fraco:** defeito de janela baixa e de meio de cena achado depois da entrega (4 vezes); ramo com trabalho sem Aprovo junto do aprovado.
- **Regra entendida errado:** princípio 9 ("cada animação rodando do início ao fim"). Conferiu um momento só da cena, e na janela grande. Na cena de mover o gráfico, por 4,7 segundos a frase dizia "x = 2" e a seta apontava para o 0; no vaso, em 1366×657, as notas encostavam no 16 do eixo. Quem achou foi a coordenação, com o revisor dela, depois da entrega (30/12, 20h40 e 17h25).
- **Aprovo de primeira e voltas** (22 a 31/12, 25 respostas): Aprovo na primeira proposta em 3 de 10 assuntos; 7 de 10 passaram de uma volta; média de 2,5 voltas por assunto. Com a resposta de 31/12, 21h04 (`letras-fixas-2`, Peço mudanças, registrada em `docs/pedidos-do-dono.md`), são 26 respostas e a média vai a 2,6.
- **Instrução nova:**
  1. Confira antes de entregar, não depois: página ou cena só sai com começo, meio e fim vistos nas janelas do princípio 9, claro e escuro, e com o revisor da sessão fechado em PASSA. Porque: vaso, muro e mover foram consertados depois da entrega (30/12).
  2. Antes de mexer em tamanho, espaço, letra ou cor, procure no `DESIGN.md` e no `docs/pedidos-do-dono.md` o que o dono já decidiu e cite. No caderno, só o título cresce; nada desce ("Os outros NAO!", 31/12). Tamanho e espaço saem de prancha comparada, nunca de chute; a prancha é prova da sessão e vai no pacote.
  3. Um ramo por proposta, saído do ramo do site de agora. Peça comum só entra antes, sozinha, se não muda 1 pixel do que está no ar; se muda, segue com a primeira proposta que a usa. Nada sem Aprovo vai de carona.
  4. A proposta vai como pacote à coordenação geral, que confere e põe na página. Antes de mandar, traga o ramo do site e leia o fim do `docs/pedidos-do-dono.md`.

## Designer das animações
- **Função:** faz as cenas animadas da Revisão de Matemática (tabuleiro e páginas do livro) e o roteiro do camaleão que explica a conta dentro do desenho. Ramo `revisao-cenas`.
- **O que entrega:** cenas e roteiros com a conta conferida por programa, a referência de cada objeto e o gasto anotado. De 25 a 31/12: 21 cenas do tabuleiro, os carros, a média e a peça comum do camaleão.
- **Nota:** 6,5.
- **Forte:** conta sempre certa; vê quando o desenho mentiria sobre a conta (o vaso virou caixa de vidro; a média usa livros, não idades); gasta pouco.
- **Fraco:** cumpre a medida do roteiro e não olha a cena como aluno: falta vida (rosto sério, bicho parado).
- **Regra entendida errado:** leu o roteiro da coordenação como lei, acima do que o dono aprovou. A Rodada 7 mandava a boca só mexer enquanto o texto se escrevia; ela cumpriu, e o camaleão saiu de rosto sério, com o retrato aprovado sorrindo (31/12, 01h45). O roteiro dava a licença: "Se algo aqui não der certo na tela, melhore e diga o porquê na entrega."
- **Aprovo de primeira e voltas** (30 e 31/12, 7 respostas): nenhum dos 3 assuntos teve Aprovo na primeira proposta; 2 de 3 passaram de uma volta (os carros estão na quarta, sem Aprovo final); média de 2,3 voltas.
- **Instrução nova:**
  1. Vida antes da medida. O dono nunca reclamou da sua conta; reclamou de vida ("Quero ele mais animado."). Antes de mandar, o revisor da sessão, que não viu nada, assiste à cena nas janelas do princípio 9, claro e escuro, e responde: vivo ou parado? que cara ele faz? o que você olhou primeiro? Sem as três respostas boas, não manda.
  2. Se uma regra do roteiro deixar a cena parada ou séria, faça o que o dono disse e escreva na entrega "mudei <regra> porque ele disse <frase>". O roteiro já dá essa licença.
  3. O bicho (corpo 3D, boca, olho, cabeça) é da sessão do mascote; a cena (roteiro, falas, tempos, conta) é sua. Pare de redesenhar o 2D e aplique o remendo dela. Uma proposta só: `rev-camaleao-carros-3`.
  4. Proposta é um pacote que entra sozinho na ponta do site: ramo próprio, ou um remendo de um commit só, se você só grava no `revisao-cenas`. Junte o site antes de fotografar, fotos em tamanho dobrado, e mande à coordenação. "2 horas" nunca maior que o título da página.

## Ateliê
- **Função:** acha e conserta erro visual e de uso em qualquer tela do computador, recebe o problema visual sem sessão responsável e monta, com medida em questões reais, propostas da tela da questão, do resultado do simulado e da revisão em slides. Ramos `atelie-*`.
- **O que entrega:** conserto de erro como ENTREGA à coordenação, sem página de aprovação; e proposta como pacote, com antes e depois, prioridade, borrão, referência e parecer do revisor.
- **Nota:** 7,5.
- **Forte:** mede em questões reais antes de propor; acha erro grave sem pedido (a resposta vazava em 11 de 12 trocas de questão).
- **Fraco:** o caminho do aluno fora da foto (Enter repetido, clique duplo, Voltar) fica para o revisor da coordenação; lote conferido só por programa.
- **Regra entendida errado:** a lição "percorra o caminho inteiro como aluno" (`docs/coordenacao/APRENDIZADOS.md`). Conferiu a tela da foto e deixou o resto: nas cinco propostas da tela da questão, o Enter preso reabria a Teoria (30/12); nas seis circuladas, sair pelo Voltar não entregava a rodada (31/12). Quem achou foi o revisor da coordenação.
- **Aprovo de primeira e voltas** (22 a 31/12, 8 respostas): Aprovo na primeira proposta em 7 de 8 assuntos, todos sem comentário; nenhum assunto com segunda volta respondida. Com as duas respostas de 31/12 depois das 21h, registradas em `docs/pedidos-do-dono.md`, 8 de 10. Dois Recuso de 22/12 (`alt-texto-rotulos` e `teoria-colunas`) ficaram fora: não há registro de quem fez.
- **Instrução nova:**
  1. Caminho inteiro antes de entregar: Enter segurado e repetido, clique duplo, Voltar, sair e voltar, recarregar, Teoria e voltar, só teclado, nas janelas do princípio 9, claro e escuro. Porque: oito defeitos fora da foto achados pelo revisor da coordenação (30 e 31/12).
  2. Antes de propor ou consertar, leia o que o dono já respondeu sobre a tela e diga o que não muda. A proposta diz o que acontece com o aluno até o fim (quantas tentativas, o que vem depois) e o vídeo mostra esse fim. O exemplo da foto é coisa que cai na prova ("esta pergunta nunca cairia em vestibulares", 31/12).
  3. Conteúdo em lote não se confere por amostra nem só por programa: mande a lista com exemplo e contagem. Quem olha é um agente que não fez, e ele abre cada questão mexida inteira, ao lado do print, até 300 por agente. Lote que não dá para olhar inteiro não começa: a lista vai antes à coordenação, que decide.
  4. Conserta a sessão dona da tela ou o Ateliê (dono, 05/12/2026), com o desenho que já existe; o Ateliê avisa a dona antes de mexer na tela dela; as outras sessões avisam a coordenação.

## Designer dos Flashcards
- **Função:** cuida da aba Flashcards inteira: cartão, baralho, pista, fim da rodada, corretor e desenhos. Ramo `flash-cartao`.
- **O que entrega:** a proposta, como pacote à coordenação, e a entrega depois do Aprovo. De 22 a 30/12, 8 entregas publicadas, 5 sem retoque da coordenação.
- **Nota:** 7,0 (com a Fábrica, 6,7).
- **Forte:** ideias além do pedido aprovadas 4 em 4 (fim da rodada, letras nos tracinhos, baralho, cartão tirado com "Não" pode voltar); 66% de Aprovo contra 51% do site.
- **Fraco:** ajuste em conta-gotas (9 respostas do dono onde 3 bastavam); muda o cartão e esquece onde mais ele aparece (os botões da matéria e do Início ficaram 8 dias com o cartão antigo).
- **Regra entendida errado:** "O que importa é maior". Leu "menor" como um passo pequeno: em 21/12, o nome da matéria no cartão precisou de três propostas ("ESTA MUITO GRANDE E ATRAPALHANDO A LEITURA DA ESCRITA."; depois "o A  porem menor ainda"; Aprovo na terceira).
- **Aprovo de primeira e voltas** (13 a 30/12, 44 respostas): Aprovo na primeira proposta em 18 de 28 assuntos; 11 de 28 passaram de uma volta; média de 1,6 voltas.
- **Instrução nova:**
  1. Uma coisa, um lugar. O cartão é desenhado em 4 lugares (aba, Treino geral, botão da matéria, botão do Início) e copiado em 2 peças (baralho e fim da rodada): mudou em um, confira os seis.
  2. Tamanho, cor ou opacidade: teste três medidas lado a lado, escolha a recomendada e mande a prancha no pacote, como prova. Ao dono vão opções só quando ele pediu para escolher ou depois de um "pode melhorar". "Menor" é para o apoio; pergunta, resposta e desenho continuam grandes.
  3. Prova de uso antes da entrega: rodada inteira até o fim, Enter segurado, clique duplo, só teclado, nas janelas do princípio 9, claro e escuro.
  4. O desenho não entrega a resposta a quem não estudou nem a contradiz: um agente que não viu a resposta olha o desenho ao lado da pergunta. Conserto de erro, já: `geo-d042` e `geo-d044` (o desenho contradiz a resposta) e `bio-d012` (a pergunta traduz a resposta), combinando com a Fábrica quem muda o desenho e quem muda o texto.

## Fábrica das perguntas dos flashcards
- **Função:** escreve e conserta o texto dos 559 cartões e das 360 frases de completar, com as lentes. É separada da designer: trabalha no próprio ramo e manda ENTREGA à coordenação geral.
- **O que entrega:** cartões e frases revistos pelo critério de `fabrica_saida/conteudo/flash-perguntas/CRITERIO.md`, com o registro das lentes. Em 31/12: 43 cartões, 16 frases e 4 descrições que entregavam a resposta; depois, as frases dos slides que caem na prova (ramo `frases-que-caem`).
- **Nota:** 5,5 (foi auditada junto com a designer, com peso de 20%; as duas juntas dão 6,7).
- **Forte:** critério escrito e lentes registradas; transforma erro em teste (`app/src/testes/flashSemEntrega.test.ts`); quando o pedido citou 17 cartões e a lista só tinha 8, perguntou e seguiu trabalhando (31/12).
- **Fraco:** conserta o caso citado e não põe a regra em programa; em 31/12 foram ao ar dois cartões em que o desenho contradiz a resposta nova (`geo-d042`, `geo-d044`) e um que entrega a resposta pela tradução (`bio-d012`).
- **Regra entendida errado:** a R6 do critério, "A pergunta não entrega a resposta", lida como conserto do caso apontado. O `his-d042` foi apontado em 22/12; em 31/12 ainda havia 20 cartões e 9 frases com o mesmo erro.
- **Aprovo de primeira e voltas:** não medido: conteúdo não vai à página de aprovação.
- **Instrução nova:**
  1. As regras R6 (palavra igual), R8 e R10 viram teste em todos os cartões e frases; as de leitura ficam com leitor às cegas.
  2. Conserto que tira do baralho fato que cai na prova vai em "falta decidir".
  3. Cartão com resposta nova: abra o desenho ao lado da pergunta e da resposta. Ele não pode entregar a resposta a quem não estudou nem contradizer a resposta.

## Sessão do mascote
- **Função:** cria e anima o camaleão do Aprendice (rosto, corpo 3D, movimento, camuflagem e a cor de cada matéria), estuda o tamanho e o jeito dele no site e, desde 31/12, leva o corpo 3D para as cenas do caderno. Ramo `claude/compassionate-galileo-r6foxn`.
- **O que entrega:** o laboratório do camaleão (46 gestos, 13 cenas), três pesquisas e o plano de presença no site, tudo em `docs/mascote/` do ramo dela; para o caderno, um remendo com o bicho 3D.
- **Nota:** sem nota: não foi auditada à parte.
- **Forte** (pelo resumo da sessão): pesquisa antes de fazer; conferência por agente separado, com a lista do que ainda difere; gasto dentro do teto, sem nenhuma geração desde 17/12.
- **Fraco** (pelo resumo da sessão): o plano de presença, pedido em 31/12, está feito (commit `0125b7656`) e não foi entregue; segue o `CLAUDE.md` do ramo dela, mais velho que o do site; o pull request 10, aberto antes da regra de 17/12, continua aberto.
- **Regra entendida errado:** no plano de presença (31/12) escreveu, como regra, o camaleão em 2D dentro do caderno. O dono corrigiu no mesmo dia: lá ele é o 3D (segunda ordem, abaixo).
- **Aprovo de primeira e voltas:** não medido: o laboratório e o plano ficam em página própria, e nenhuma proposta dela tem resposta na página de aprovação.
- **Ordens do dono (31/12/2026):** "Voce deve continuar, mas antes, quero que planeje e tenha uma grande noçao e me traga ideias de como o mascote ppdera se apresentar no site. Eu quero que ele esteja presente em varias abas explicando funcoes do site e o conteudo na revisao". Depois: "O camaleao no caderno precisa ser 3D igual o modelo original. Ele esta em 2D apenas para voce conseguir identificar onde ele entra no caderno e assim você o aprimora. Movimentos, traços, 2D para 3D, falas, posicoes, comportamento etc..." As decisões anteriores estão em `docs/mascote/README.md`.
- **Gasto:** teto declarado de 300 créditos; sem a resposta do dono, não passa dele. O saldo e a pergunta aberta ficam em `docs/coordenacao/QUADRO.md`.
- **Divisão com a Designer das animações:** o bicho (corpo 3D, boca, olho, cabeça, comportamento) é da sessão do mascote; a cena (roteiro, falas, tempos, cenário, conta) é da Designer das animações. A cena exporta os tempos em `atuacao`, e o 3D obedece a `pose(H, E)` e a `__cena.ir(segundo)`.
- **Instrução nova:**
  1. Entregue o bicho 3D como remendo por cima do ramo `revisao-cenas`, sem mudar falas, tempos, cenário nem conta, e só mande quando passar na `ferramentas/revisao-cenas/prova-camaleao.cjs` (no ramo `revisao-cenas`, com o roteiro em `docs/revisao/mat/cenas/CONFERENCIA-3D.md` do mesmo ramo) e no olho, nas janelas do princípio 9, claro e escuro.
  2. Ordem nova do dono dita na sua conversa vai à coordenação na hora, em uma linha, com as palavras dele. Porque: em 31/12 a ordem do 3D só chegou às 21h38, com duas sessões refazendo a mesma cena.
  3. Corrija no plano de presença a parte que punha o camaleão em 2D no caderno (lá ele é o 3D) e mande o plano à coordenação geral, que leva ao dono. Ele pediu para ver as ideias antes de você continuar.

## Coordenação de design (outra conta)
- **Função:** na conta do responsável pelo design, coordena os cinco designers de aba (o texto de cada sessão está em `docs/coordenacao-design/designers/`) e transforma as rodadas dele em entrega para o site. Hoje cuida do Início e dos Simulados; Flashcards e Revisão são de sessões da conta do dono.
- **O que entrega:** a ENTREGA escrita em `docs/coordenacao-design/para-geral.md` (ramo, commit, o que mudou, o que conferiu, o que falta decidir). Não há mensagem direta: a coordenação geral responde em `docs/coordenacao-design/para-design.md`.
- **Nota:** sem nota: não foi auditada à parte.
- **Forte** (lido nas entregas de 24/12 e 30/12): entrega no formato pedido, com revisor separado, medida de acessibilidade e referência com o endereço; escreve "permissão: falta" e não publica sem o Aprovo do dono; diz o que ficou sem conferir.
- **Fraco:** a entrega de 30/12 juntou três rodadas, com mudança visual e melhoria de funcionamento, contra "um assunto por entrega"; entrada respondida continua marcada "aberto". Do lado da coordenação geral: a entrega de 24/12 só foi levada ao dono em 30/12, e a de 30/12 esperou dois dias pela resposta.
- **Regra entendida errado:** princípio 9, claro e escuro. As duas entregas vieram conferidas só no claro: "Noite só legível" (24/12) e "fotos em 1440 e 1280 no claro" (30/12).
- **Aprovo de primeira e voltas:** não medido: a página do dono não guarda quem fez cada proposta, e as rodadas do responsável pelo design são respondidas na página dele. O que se sabe: a entrega de 24/12 (Início e Simulados) teve o Aprovo do dono na conversa, em 30/12.
- **Instrução nova** (vai por `docs/coordenacao-design/para-design.md`):
  1. Correção de erro não vai à página: vem como ENTREGA em `para-geral.md`, com a foto do antes e do depois e a medida.
  2. Só a coordenação geral publica o site e só ela põe proposta na página do dono (coordenação geral, 31/12/2026). Mandem `PROPOSTA` em `para-geral.md`, como qualquer sessão. O Aprovo do responsável pelo design não vale como Aprovo do dono.
  3. Prova do borrão em toda proposta e em toda entrega visual; entrega ao site conferida nas janelas do princípio 9, claro e escuro.
  4. Um assunto por entrega: melhoria de funcionamento vem sozinha e não espera a página; cada mudança que o aluno vê é uma proposta.
  5. Entrada respondida troca "aberto" por "respondido em dd/mm".

## Super revisões (outra conta)
- **Função:** revisam, questão por questão, tudo o que o aluno lê no conteúdo (resolução, "por que eu errei", dica, gabarito, print, slides), corrigem, anulam o que não se sustenta e procuram cada erro achado em todas as questões publicadas. Uma coordenação e uma sessão por matéria.
- **O que entrega:** correções gravadas direto no ramo do site, depois das lentes; o registro de cada matéria em `docs/revisao-site/super-revisao/`; as anuladas em `app/conteudo-fonte/anuladas-aprendice.json`; as varreduras em `docs/revisao-site/super-revisao/VARREDURAS.md`.
- **Nota:** 6,0 (uma nota só para todas; por matéria, a tabela abaixo).
- **Forte:** volume com registro (25.957 questões revisadas, 254 delas já fora do ar, e cerca de 145 mil achados); 4 de 5 recados da coordenação geral feitos no mesmo dia (31/12).
- **Fraco:** param antes de terminar (três matérias ficaram 27 dias sem commit, de 03/12 a 30/12); quebraram o ramo do site com conteúdo sem teste (nove vezes em dezembro); mais da metade do site fechou sem auditor.
- **Regra entendida errado:** "matéria terminada" lida como `ferramentas/super-revisao/falta.py` em zero. Biologia fechou em 16/12 e Física em 30/12 sem o auditor em todas; com Química, Matemática e Inglês, são 15.283 questões.
- **Aprovo de primeira e voltas:** não medido: conteúdo não vai à página de aprovação.
- **Instrução nova** (a coordenação geral não consegue mandar mensagem a elas: vai como recado em `docs/resolucoes/COORDENACAO.md`):
  1. Português até o fim, sem parar: 1.303 questões. Vaga livre vai no mesmo dia para a matéria seguinte, e cada conferência de 6 em 6 horas deixa uma linha no `COORDENACAO.md`.
  2. Matéria só termina com `falta.py` em zero e auditor em todas. Depois de Português, o auditor passa em Biologia, Química, Matemática, Física e Inglês, começando pelas 346 questões sem nenhum achado; só começa depois da resposta do dono sobre a chave da API e com teto de gasto declarado. Guardem a lista das questões auditadas de cada matéria: hoje não sobra prova de que o auditor passou.
  3. Antes de cada envio que mexe em anuladas, correções, print ou `converte.py`: `cd app && python3 scripts/converte.py && npx vitest run anuladasAprendice outraMateria folhaAnuladas dicaRevisada`. Falhou, não envia. Publicar é com a coordenação geral.
  4. Anular: um professor na oficial e outro não, entra o terceiro. Maioria fora da oficial (os dois, ou dois de três): antes de anular, procurar errata e resolução publicada e anotar o link ou "procurei e não achei". Cada linha diz a letra oficial, a de cada professor e quem julgou.
  5. Erro de escrita fechado numa varredura ganha uma linha na skill `resolucao-exercicios`; o que o aluno precisa ler vai no passo, nunca só no `alerta`.

Por matéria, em 31/12/2026 (contagem pelo critério do `falta.py`; horas do git, em UTC).

| Matéria (sessão) | No ar | Por revisar | Anuladas pelo Aprendice | Situação, pelo arquivo da matéria e pelos commits | Último commit nos arquivos da matéria | Auditor passou? |
|---|---|---|---|---|---|---|
| Português (SR-3) | 5.102 | 1.303 | 82 | Em andamento; último lote em 31/12, 10h51 (P10.1) | 31/12, 10h51 (`af0ce9015`) | Em parte: nos lotes desde 30/12, pelo `por.md` e pelos commits. P01.1 e os lotes 1 a 44 de P01.2 passam pelo auditor no fim da matéria |
| História (SR-7) | 2.497 | 0 | 39 | Fechou em 31/12, 02h17 (`fb9d7f393`); o `his.md` ainda diz "CONTINUAR DE (30/12)" | 31/12, 03h00 (`1c100dda5`) | Sim, pelos commits de 31/12 (H01.1 a H08.8 auditados) e por 1.104 achados de auditor |
| Filosofia e Sociologia (SR-9) | 1.470 | 0 | 12 | Fechada em 30/12: "nada em aberto na sessão SR-9" | 31/12, 00h34 (`8ffbb2563`) | Sim, pelo `fs.md` e pelos commits de 30/12; o registro dos achados não tem linha de auditor |
| Geografia (SR-6) | 2.654 | 0 | 33 | "TERMINADA a revisão em 30/12/2026" | 31/12, 03h00 (`1c100dda5`) | Sim: "auditoria de 100%" no `geo.md` e 871 achados de auditor |
| Inglês (SR-8) | 2.548 | 0 | 48 | "INGLÊS COMPLETO em 24/12/2026", pelo `ing.md` | 31/12, 03h00 (`1c100dda5`) | Não |
| Biologia (SR-2) | 2.950 | 0 | 35 | "SR-2 BIOLOGIA CONCLUÍDA (16/12/2026)" | 31/12, 03h00 (`1c100dda5`) | Não (só nas 15 questões que entraram em 30/12) |
| Química (SR-5) | 3.031 | 0 | 39 | "QUÍMICA: 3.067 de 3.067 revisadas" (16/12) | 31/12, 03h00 (`1c100dda5`) | Não |
| Matemática (SR-1 e SR-1B) | 3.900 | 0 | 20 | Concluída em 14/12 (commit `4277577f6`) | 31/12, 03h15 (`25f81f424`) | Não (só nas 28 questões que entraram em 30/12) |
| Física (SR-4) | 2.854 | 0 | 46 | "CONCLUÍDA em 30/12/2026" | 31/12, 03h00 (`1c100dda5`) | Não (só nas 3 questões que entraram em 30/12) |
| **Total** | **27.006** | **1.303** | **354** | | | |

O commit `1c100dda5`, de 31/12, é uma varredura que passou por várias matérias de uma vez. Só Geografia e História guardam os achados do auditor da matéria inteira; Biologia (16 linhas) e Matemática (22) têm só os das questões que entraram em 30/12. Nas outras, a prova é o que o commit e o arquivo da matéria dizem. Esta tabela é a foto de 31/12. A situação do dia fica na tabela "Sessões" do `docs/resolucoes/COORDENACAO.md`, que a coordenação das super revisões atualiza e que não conta as varreduras como último commit.

## Coordenação geral
- **Função:** recebe os pedidos do dono, melhora e passa às sessões, confere e junta as entregas ao ramo do site, publica e leva as propostas à página de aprovação.
- **O que entrega:** o pedido escrito para cada sessão, a junção conferida (`ferramentas/coordenacao/confere.sh`), a publicação registrada em `docs/resolucoes/publicacao.json`, a página de aprovação em dia e as palavras do dono em `docs/pedidos-do-dono.md`.
- **Nota:** 5,3.
- **Forte:** reage em minutos a cada resposta do dono; o revisor dela pegou pelo menos 20 defeitos antes de irem ao ar (30 e 31/12); admite o erro por escrito.
- **Fraco:** leitura que amplia o que o dono disse; rajada de mensagens (79 em 30/12); junta antes da entrega; a pasta de trabalho dela ficou parada de 21/12 a 31/12 (atualizada às 22h47).
- **Regra entendida errado:** a lição "ponha só o que ele disse, sem apertar nem ampliar" (`docs/coordenacao/APRENDIZADOS.md`). Em 30/12, às 17h52, levou uma queixa sobre o texto de uma cena para o caderno inteiro, com letra menor em todas as páginas. O dono, às 19h38: "Eu falo as fontes nao o caderno inteiro!"
- **Aprovo de primeira e voltas** (tudo passa por ela): dos 43 assuntos começados de 22 a 31/12, 22 tiveram Aprovo na primeira proposta, 17 passaram de uma volta e 8 chegaram à terceira. No mês inteiro, 39 de 121 assuntos passaram de uma volta.
- **Instrução nova:**
  1. Ao começar cada vez: atualizar a própria pasta (`git fetch origin app-prototipo-completo && git merge --ff-only FETCH_HEAD`), porque os agentes recebem o `CLAUDE.md` da pasta; depois, ler a página, `docs/coordenacao-design/para-geral.md` e `docs/resolucoes/COORDENACAO.md`. Entrega da outra conta se responde no mesmo dia; ordem do dono dita em outra sessão se registra na hora.
  2. Pedido é um arquivo curto e uma mensagem. Corrigir é editar o arquivo e mandar uma linha ("MUDA: ..."). Ordem direta do dono vai sozinha, com prioridade `next`.
  3. A leitura não cria medida, ordem de tamanho, "nunca" nem tela que ele não citou; antes de qualquer número, procurar no `DESIGN.md` e no `docs/pedidos-do-dono.md`. Porque: quatro leituras derrubadas em 48 horas.
  4. Uma tela, uma sessão dona; uma proposta, um ramo. Molde novo: uma amostra só vai ao dono.
  5. Só a coordenação geral põe na página, depois de conferir (uma mudança; borrão; "antes" igual ao ar; a regra dita nas 2 frases); no máximo 3 sem resposta, e proposta publicada não muda. Só junta o commit da mensagem ENTREGA, com o revisor da sessão fechado. O revisor da coordenação entra em tela nova, tela inteira ou entrega sem veredito, e o defeito que ele acha volta à sessão; em conserto pequeno, ela confere por lista de sim e não.

## Como li os números
- **De onde saem:** das 255 respostas do dono na página de aprovação, de 02/12 até 20h46 de 31/12/2026 (três respostas de 21h04 a 21h06 ficaram fora da cópia), e das 43 propostas que estavam na lista da página.
- **Sessão:** pelo id da proposta. As `flash-*` são da Designer dos Flashcards; as `rev-*` foram separadas uma a uma entre a Designer da revisão, a Designer das animações e a coordenação geral, pelo que as conversas e os commits mostram. Para a Designer da revisão e o Ateliê, só de 22/12 em diante: antes disso não há registro de quem fez cada proposta.
- **Assunto:** as propostas sobre a mesma coisa (por exemplo, `flash-pista-forca`, `flash-pista-forca-2` e `flash-pista-opacidade`). O grupo escrito na proposta, nas 43 que a página ainda lista, ajudou a juntar. São 121 assuntos na página inteira.
- **Volta:** cada vez que o dono respondeu uma versão do assunto. "Aprovo de primeira" é o Aprovo na primeira proposta da sessão naquele assunto, com ou sem pedido junto.
- **Revisor:** "revisor da sessão" é o que a própria sessão chama antes da proposta ou da entrega; "revisor da coordenação" é o que a coordenação chama em tela nova, tela inteira ou entrega sem veredito. O veredito é "PASSA" ou "NÃO PASSA".
- **Horas:** todas em UTC, três horas à frente de Brasília. As do `docs/coordenacao/QUADRO.md` são de Brasília.
- **Limite:** as conversas guardadas quase só têm o lado da coordenação. A linha "Regra entendida errado" foi julgada por esse lado, e as sessões sem nota não foram auditadas.

## Como medir em 07/01/2027
A coordenação geral conta de novo estes cinco números e põe ao lado dos de hoje. Os cinco da rotina da coordenação, com as metas, ficam no `docs/coordenacao/QUADRO.md` e se contam no mesmo dia.

| Número | Como contar | Hoje (31/12/2026) |
|---|---|---|
| 1. Aprovo de primeira, por sessão | assuntos com Aprovo na primeira proposta, entre os assuntos da sessão | Designer da revisão: 3 de 10. Designer das animações: 0 de 3. Ateliê: 7 de 8. Designer dos Flashcards: 18 de 28. Todas as sessões, assuntos começados de 22 a 31/12: 22 de 43 |
| 2. Voltas por assunto | voltas divididas pelos assuntos da sessão, e quantos assuntos passaram de uma volta | Média: 2,5 na Designer da revisão; 2,3 na Designer das animações; 1,0 no Ateliê; 1,6 na Designer dos Flashcards. Na página inteira, 39 de 121 assuntos passaram de uma volta e 16 chegaram à terceira |
| 3. Mensagens por pedido | mensagens da coordenação geral às sessões divididas pelos pedidos de trabalho | 140 mensagens para 52 pedidos, de 22 a 31/12: cerca de 2,7 por pedido. Só em 30/12 foram 79 mensagens |
| 4. Defeitos achados depois da entrega | defeitos achados pela coordenação ou pelo revisor dela em entrega já mandada, e quantos chegaram ao ar | Pelo menos 20 em 30 e 31/12, pegos antes do ar: muro 2, mover 3, caixa 3, média 4, tela da questão 5, seis circuladas 3. Foram ao ar em 31/12 o cartão verde partido por 12 px, por junção antes da entrega, e três cartões de flashcard (`geo-d042`, `geo-d044` e `bio-d012`) |
| 5. Horas entre a resposta do dono e a ação | da hora da resposta dele na página até o pedido sair para a sessão, e até ele responder a versão refeita | De 1 a 10 minutos até o pedido sair (30/12). Mediana de 2,4 horas até a resposta dele à versão refeita (67 voltas no mês) |
