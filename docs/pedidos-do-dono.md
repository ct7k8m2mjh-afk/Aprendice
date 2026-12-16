# Decisões do dono que valem hoje

Uma linha por decisão, com a data. Só a versão mais nova de cada regra; o que já está escrito no `CLAUDE.md` não se repete aqui. Situação das tarefas: `docs/comandos-do-dono.md`. Registro completo anterior: `docs/historico/2026-11-09-antes-da-compactacao/pedidos-do-dono.md`.

**Já no `CLAUDE.md` (ver lá):** site e não aplicativo; público = todo vestibulando, qualquer curso; trabalho autônomo; regra de manutenção; publicar quando uma aba inteira mudar; Questões Aprendice; banca por matéria e lentes; direitos decididos pelo dono; reproduzir, nunca copiar (exceção: `app-atual/` é o sistema); sistema de design = protótipo; ícones sem animação, ícones novos substituem os antigos, subtema com pontinho; correção em 4 blocos; resolução animada e fração empilhada; 788 questões de sites fora; 40 questões ENEM de geometria; Redação fora; Método Aprendice de Revisão (`docs/estrategia-revisao.md`).

## Produto e banco
- 05/11 — Banco de provas só de múltipla escolha; dissertativas de 2ª fase ficam fora e serão feitas pelo Claude depois, por comando do dono.
- 05/11 — Filosofia e Sociologia são uma matéria só (`fs`), sem mudar ids, com migração do progresso.
- 06/11 — Treino geral do Início: questões reais de qualquer matéria, sorteadas e misturadas, sem sequência e sem escolher matéria, com a correção em 4 blocos; não substitui o Treino geral de cada matéria.

## Conteúdo e direitos
- 05/11 — Login: ilustração pintada do pacote Aprendice_Login_Pacote com uso autorizado.
- 06/11 — Revisão escrita com nossas palavras a partir dos livros PV (Poliedro) enviados pelo dono: cada capítulo lido inteiro, revisado em lentes, dentro dos temas existentes (ids não mudam). Formato: `docs/revisao/FORMATO.md`.
- 06/11 — Imagens que ajudem a entender (obras, fotos, mapas, gravuras) autorizadas na revisão; registrar origem (página, autor, licença ou acervo) e mostrar o crédito; preferir licença livre quando houver equivalente. "Tiradentes esquartejado" (H03.9) liberada.
- 06/11 — Conteúdo novo proposto em `pendencias` das revisões NÃO vira id no site sem o dono.
- 06/11 — A revisão complementa a teoria do site; não substitui os cartões nem altera a teoria sem o dono.
- 06/11 — Revisão é revisão, não aula: formato essencial do Revisaí de Matemática (8–12 telas por tema; slides completos só em "Aprofundar", fechado). Especificação: `docs/revisao/FORMATO-ESSENCIAL.md`.
- 06/11 — Química: R = 62,4 mmHg·L/(mol·K) na teoria (onde o enunciado der 62,3, a resolução segue o enunciado).
- 19/11 — Flashcards e frases para completar não podem ter como fonte o site didático Toda Matéria (todamateria.com.br), além de Brasil Escola, Mundo Educação, Prepara Enem e InfoEscola: a fonte passa a ser livro aberto, universidade, governo, sociedade científica ou prova oficial que sustente o texto do cartão (o texto não muda).

## Design, cores e fontes
- 03/11 — Cores das matérias bem distintas entre si, como um caderno de cada cor.
- 03/11 — Formas decorativas (onda verde do menu) nunca aparecem cortadas.
- 05/11 — Paleta aprovada (`docs/cores/paleta.json` + PDF): Biologia verde-folha, Química magenta, Matemática azul-marinho vivo, Português roxo, Física laranja, História marrom couro, Geografia azul-petróleo, Inglês vermelho-cereja, Filosofia e Sociologia amarelo-ouro; ao entrar na matéria o site inteiro assume a cor dela. Valores: `DESIGN.md`.
- 05/11 — Guia tipográfico aprovado (`docs/fontes/Guia-tipografico-APRENDICE.pdf`, fontes em `docs/fontes/fontes/`): Dancing Script no título da matéria, Familjen Grotesk na interface, Literata na explicação da correção, Caveat nas contas, DM Sans só no login.
- 06/11 — Título da matéria maior e páginas mais largas em telas grandes (valores em `DESIGN.md`).
- 19/11 — Fundo nunca neutro (preto ou branco), escolha "Tom da matéria": véu leve da cor da matéria no fundo (Biologia claro #EEF4EA, cartão #FAFCF7; escuro #0F1A12, cartão #17241A), creme fora das matérias (claro #F5F0E6 / cartão #FCFAF5; escuro #1A1712 / cartão #24201A); cartões sempre levemente tingidos. Tokens: `DESIGN.md`, "Superfícies".

## Ícones e capas
- 03/11 — Desenho do ícone cientificamente certo; resolução máxima, nada borrado em tela cheia; recorte nunca corta o objeto; sem fundo branco em volta.
- 06/11 — Ícones de tema das 9 matérias aprovados, em `docs/icones/<matéria>/` (nome = id do tema): objeto INTEIRO dentro de um círculo claro; vão na faixa de temas pelo id (não na ordem/grade de `exemplo-faixa-de-temas.png`, que mostra só o visual). Onde entram: `docs/icones/ONDE-USAR.md`.
- 06/11 — Pontinho do subtema: 8 px na cor principal da matéria, como o do menu do protótipo.
- 06/11 — Capas e ícones vêm do Drive (APRENDICE → ICONES, uma pasta por matéria, e CAPAS); capas em `docs/capas/<matéria>/` (`docs/capas/LEIA.md`); ícone novo que chegar vai para `docs/icones/<matéria>/` com a origem registrada.
- 06/11 — Aba Início reproduz `docs/referencias/aba-principal/ref-aba-principal-em-cima.png` e `-em-baixo.png`.
- 09/11 — **Nenhum ícone tem sombra** (círculos, artes das matérias, capas). Ao passar o mouse, o ícone **salta 10 px para cima e fica no alto** enquanto o mouse estiver em cima (substitui o "cresce ~6% e sobe levemente" de 06/11 e a regra antiga de sombra dos ícones 3D).
- 09/11 — **Revisão curta por subtema com caixa de imagem** (comando 35): resumos curtos de cada subtema (só o essencial para quem revisa); em cada um, uma caixa de imagem com a escrita do que ilustrar. O dono gera as imagens e envia ao Code depois. Sem texto desnecessário.

## Referências guardadas
Tudo o que o dono envia (texto, imagem, prancha) tem uso e fica registrado com data.
- `docs/referencias/menu-lateral.webp` (03/11) — ícones de linha do menu.
- `docs/referencias/tela-inicial.webp` (03/11) — onda e pontilhado no pé do menu; a tela inicial em si foi substituída pela aba Início de 06/11.
- Pranchas de 02–03/11 em `app/conteudo-fonte/materias/ic/pranchas/` — só arquivo; os ícones delas saíram do site (ícones novos de 06/11).

- 09/11/2026: resolução animada (vídeo) só em Biologia, Química, Matemática e Física; Português, Geografia, História, Inglês e Filosofia e Sociologia têm resolução em texto, com imagem da web só se necessária (com crédito).
- 09/11/2026: baixar provas só a partir de 2020; anos anteriores não são necessários (vale também para o ENEM).
- 09/11/2026: não comprar provas (UFRGS fica fora). Provas da banca Vunesp são essenciais: buscar cópias públicas em outros sites (cursinhos, portais), registrando a origem; o dono decide os direitos.
- 09/11/2026: todo prompt de agente ou sessão nova é revisado antes de enviar: direto ao ponto, uma tarefa clara por agente, só o contexto necessário (apontar arquivos em vez de copiar), restrições e critério de pronto explícitos, sem retrabalho; poucos agentes, só quando a tarefa justificar, para economizar tokens e limite de uso.
- 10/11 — **Dar acesso ao Code às provas de São Camilo, Santa Casa e Unesp.** Mapa dos arquivos no Drive em `docs/provas/ORIGEM-DRIVE-saocamilo-santacasa-unesp.md`. Santa Casa: sem PDF no Drive, o dono precisa enviar.
- 10/11/2026: parar a busca de provas bloqueadas; o dono baixa à mão depois (lista em artefato; pasta APRENDICE/PROVAS-MANUAIS no Drive). Foco total no material que já temos.
- 10/11 — **Matemática: usar o livro Revisaí – Matemática como base principal** da revisão. Feito: `docs/revisao/mat/resumos.json` (80 subtemas M01–M17, mesmo formato do comando 35, com caixa de imagem; lista em `IMAGENS-PARA-GERAR.md`). Livro lido até a p. 112 (M10–M12 conferidos contra o livro). Sem equivalente no livro: M17.1 (lógica), M03.5, M04.5, M02.3 (densidade). As cônicas (elipse, hipérbole, parábola) estão no livro mas não têm subtema no site.
- 10/11 — **Publicar as revisões (resumos) no site já, sem imagens:** o espaço da figura mostra 'EM CONSTRUÇÃO' até o dono mandar as imagens. Vale para todas as matérias com resumos.json (comando 35).
- 10/11 — **Revisão geral por matéria + revisão completa em cada subtema:** a revisão geral é a base (todo o conteúdo do livro, pesquisável por tema, ex.: parábolas); o subtema encaixa os tópicos que a prova cobra naquele ponto (cônicas vão para onde o site coloca as questões de parábola/elipse/hipérbole). Feito para Matemática (`docs/revisao/mat/geral.json`); falta nas demais matérias.
- 10/11 — **Revisão geral em todas as matérias:** `geral.json` criado em bio, fis, fs, geo, his, ing, qui (a partir dos resumos atuais, ainda sem o livro-texto) e mat (completo, livro Revisaí). Falta: Português (nenhuma revisão), temas de Bio (B03, B05–B08, B10, B12), Geo (G01, G02), His (H08 em diante), e conferir o resto contra o livro de cada matéria.
- 10/11 — Matemática concluída: livro lido por inteiro (pp. 4–112), incluindo isometrias e divisão de segmento (G31, G32); 112 tópicos na revisão geral.

- 10/11 22h16 — **Caixa de imagem das revisões:** em vez de só 'EM CONSTRUÇÃO', escrever **EM CONSTRUÇÃO... (o que será colocado: <descrição da imagem>)**. Substitui a regra de não mostrar a descrição. Aplicar em todas as matérias com resumos.json e geral.json.
- 11/11/2026: QUALQUER alteração de design precisa da permissão do dono antes. O cartão Treino geral fica como está (na super revisão, autorizadas só propostas para as bordas).
- 11/11/2026: resoluções na sessão Fable com poucos agentes: o resolvedor confere a si mesmo (gabarito oficial, contas por programa, certeza absoluta de cada frase) e UM conferente por lote faz fatos+didática numa passada, reconferindo só o que foi corrigido. Sem rodadas extras; na dúvida, a questão fica pendente. Nada inventado.

## 11/11/2026 — divisão do trabalho de questões
- Dono: "Você irá pegar as questões, colocá-las no site e ranqueá-las por dificuldade. O Fable irá resolver as questões e fazer as animações." Nenhuma das duas sessões refaz o que a outra já fez (`ferramentas/resolucoes/lote.py` pula o que tem resolução aprovada ou está nos pendentes do Fable).
- Nível do ENEM pela dificuldade oficial do INEP (TRI): `docs/provas/nivel-tri.md`.
- Nada vai ao ar sem a permissão do dono (11/11/2026, enquanto ele estiver fora): a rotina das 2 horas só confere; publicar quando ele pedir.
- Simulado por conteúdo (11/11/2026): o aluno escolhe a matéria, os conteúdos e a quantidade; muda a regra "só prova inteira" do CLAUDE.md.
- Revisão geral (11/11/2026): o botão estava pequeno demais; precisa de destaque na aba Revisão, porque ali o aluno tem o conteúdo para responder todas as questões ("certifique-se disso").
- Revisão (11/11/2026): "toda questão do site precisa ter, na revisão, o conteúdo do assunto que ela trata". A revisão é só conteúdo (sem questões). Autorizado escrever o que falta a partir de livro didático e buscar na web para complementar (fontes confiáveis, com o link registrado), sempre com conferente separado.
- Publicação das resoluções (11/11/2026): "para não ter muitas interferências, publique as questões a cada 500 resolvidas". Controle em docs/resolucoes/publicacao.json; a rotina de hora em hora confere, testa e publica.
- Gabarito do Aprendice (11/11/2026): "voce nescessariamente precisa do gabarito da prova?" → "Sim, pode fazer isso. Tambem podera buscar as resolucoes na web." Questão de prova sem gabarito publicado (ou só com o preliminar) entra quando dois especialistas, às cegas, chegam à mesma letra (e à do preliminar, se houver), com o aviso "Gabarito do Aprendice: a banca não publicou gabarito oficial"; anulada continua fora; quem resolve pode buscar gabaritos e resoluções publicadas na web, registra a fonte e não copia o texto. Aplicado no CLAUDE.md (princípio 2 e seção de resoluções).
- Sessões de resolução (12/11/2026): "Vamos dividir a sessao do fable em tres chats [...] Uma cuida de quimica e biologia a outra cuida de fisica e matematica, uma outra cuida de geografia." E: UERJ 2021 q13–18 (letra de "The Boxer", direito autoral) indisponíveis no site; a sessão de Inglês travada no filtro foi trocada por uma nova.
- Esteira de resolução (12/11/2026): enquanto o conferente revisa um lote, a sessão já resolve o próximo; correções do lote anterior entram depois que o lote em andamento termina e vão ao conferente junto com ele ("assim não ficam parados nem o resolvedor nem o revisor"). Aplicado no prompt das sessões e no lote.py (`proximo --novo`, até 2 lotes abertos).
- Divergências (12/11/2026): antes de marcar divergência, checar na web errata/gabarito definitivo e resoluções publicadas; se a web confirma o gabarito oficial, a sessão entende o porquê e resolve com ele. Aplicado no prompt das sessões e no lote.py (campo nota_gabarito); as 20 divergências abertas passam por essa checagem.
- Divergências, regra final (12/11/2026): questão só sai do site se a anulação pela banca for confirmada; errata só com a alteração oficial confirmada. Fora disso vale o gabarito oficial, e é preciso achar e explicar por que ele é o certo (inclusive ao conferente). Questão fora do ar não aparece ao aluno (não há aviso de "indisponível"), então o site não parece incompleto.

## 13/11/2026 — questões de outra matéria
- Dono: "As questões que os revisores reconheceram como outra matéria não ficam disponíveis nos temas das matérias. Ficam disponíveis só no simulado da prova inteira (o aluno escolhe a prova e faz o simulado completo; ali aparecem todas as questões). Em Filosofia e Sociologia, História, Química, Física, Português, Matemática, Geografia, Biologia e Inglês só aparecem questões dessas matérias."
- Como ficou: questão cuja matéria real não é nenhuma das 9 (Artes, Educação Física...) entra em `app/conteudo-fonte/outra-materia.json` (id -> matéria real, prova e motivo). O `converte.py` a marca (`outraMateria`, pendente "outra matéria: <nome>"): sai de temas, conteúdos, contagens, treinos, Treine sua evolução, treino geral, revisão, busca e simulado por conteúdo, e continua no simulado da prova inteira na posição e no número originais. Nada é apagado; ids e progresso não mudam. Questão de uma das 9 que está na matéria errada é reclassificada, não entra na lista.
- Marcadas na primeira passada: 135 (105 de Artes, 30 de Educação Física): P82bbfc0a (UEG 2026/2 q11), 3 de Educação Física apontadas pelos revisores de Biologia (UECE) e 131 das 171 de S01.5, separadas pelo enunciado (as de Filosofia e Sociologia continuam).
- Segunda passada (coordenação, 13/11): critério = a matéria é a do conhecimento que a questão cobra, não o tema do texto. Dos blocos de Educação Física e Artes (UECE q63–67, Unespar) e de 3 casos em dúvida, mais 21 foram para a lista (17 de Educação Física, 4 de Artes; total 156); 14 ficaram nas matérias (ex.: sistemas energéticos e sarcopenia em Biologia, intensidade do som em Física, Pedro Américo em História); 5 para reclassificar (lista em `docs/resolucoes/COORDENACAO.md`).

## 13/11/2026 — decisões enviadas pelo painel
- **Questão anulada pelo Aprendice:** "Questão anulada pelo Aprendice" para a questão cujo gabarito oficial contradiz os fatos ou cujo enunciado oficial tem erro, dado faltando ou premissa impossível. Vale como uma anulada pela banca: fica fora do site (temas, conteúdos, treinos, treino geral, revisão, busca, simulado por conteúdo) e, no simulado da prova inteira, conta como anulada. Lista única em `app/conteudo-fonte/anuladas-aprendice.json` (id -> prova, motivo, decisão), lida pelo `app/scripts/converte.py`; o prova.json publicado ganha `fora.anuladas_aprendice` (números). Nada é apagado da fonte e os ids não mudam. Aplicada a 12 questões: Fema 2022 q13 (Pc90de958), FMABC 2022 q16 (Pd7fbdc3f), Mackenzie 2026/2 q11 (P855bb53e), Unifor 2026.2 Medicina q01 (Pb1863457) e, pelo mesmo critério, Unitins 2020 q11 (Pe5a5d0ab) e q14 (Pb024ee4d), Fema 2021 q9 (P88f37147), URCA 2025.1 q2 (P7f440cd0), Unitins 2024/1 q2 (P525706b9), PUC Minas 2026 q32 (Pcc7ef326), UEMG 2022 q48 (Pd1c0ef9d) e URCA 2027.1 q6 (Pc520853b). Saíram das pendências/divergências de `docs/resolucoes/registro-*.json` para a chave `anuladas_aprendice`, com "anulada pelo Aprendice (dono, 13/11)".
- **FAI** = Centro Universitário de Adamantina (confirmado pelo dono).
- **Letras de música e fotos de imprensa** em questões (ex.: UERJ 2021 q4 "Morro Velho", "Lucro", Le Monde Diplomatique com foto de Sebastião Salgado): uso autorizado para fins educacionais, mantendo a fonte registrada. As UERJ 2021 q13–q18 (letra de "The Boxer"), retidas em 12/11 por direito autoral, voltaram ao site (campo `direitos` no prova.json registra a origem).
- **Provas anteriores a 2020 podem ser apagadas:** nenhum arquivo de prova ou print anterior a 2020 existia no projeto fora de `app-atual/` (que não se altera). Da lista de provas a baixar da triagem saíram ENEM 2003, 2004, 2008, 2018 e ENEM PPL 2017 (10 questões de site, que viram Questão Aprendice; os ids continuam na tabela de retiradas, para o progresso). Ficaram, por terem questões no site com id em uso (27 do ENEM em Matemática, M08.6 e M11.6, do banco antigo): ENEM 2009, 2010, 2012, 2013, 2014, 2015, 2016, 2017 e 2019.
- **Teste da fábrica pela API:** o dono não vai fazer.
- **Página de aprovação (02/12/2026):** "porque não está organizado no artefato? faça disso uma regra." Toda proposta visual, amostra ou opção vai na página de aprovação (https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua): uma por vez, antes (no ar) e depois, claro, escuro e celular (celular retirado em 07/12/2026: só computador), Sim/Não e comentário; nada de prints soltos na conversa. Regra no `CLAUDE.md` (Trabalho autônomo).
- **Só computador por enquanto (02/12/2026):** "Eu quero trabalhar apenas no visual do site em PC agora. Celular é só quando eu falar." Propostas, prints e conferências visuais só no computador (claro e escuro) até o dono pedir o celular.
- **Textos do site curtos (03/12/2026):** "você precisa mudar a forma como escreve as informações para o site, são estranhas, muito ao pé da letra; podem até ser encurtadas ou nem existir às vezes." Textos de tela curtos, naturais, só o que ajuda; nada de explicar o óbvio.
- **Questões sortidas (03/12/2026):** pedido e depois cancelado pelo dono ("esqueça questões sortidas").
- **Papel do Ateliê (05/12/2026):** "cada sessão é responsável por uma aba do site. você é responsável pelos detalhes que os outros designs deixaram passar, como correções visuais." O Ateliê varre o site (computador, claro e escuro) atrás de defeitos visuais que escaparam das sessões donas de cada aba (corte, desalinhamento, sobreposição, contraste, espaço quebrado, inconsistência com o DESIGN.md) e corrige. Correção de defeito vai direto (trabalho autônomo); o que mudar o visual aprovado vai antes à página de aprovação. Avisar a coordenadora quando a correção cair numa aba de outra sessão. **Correções o Ateliê faz e publica (dono, 07/12/2026):** depois de conferir, publicar no link público sem esperar outra sessão, e avisar o dono.

## 07/12/2026 — Página de aprovação sempre limpa
"limpe o artefato, eu quero que quando já está decidido tal alterações o artefato seja limpo e atualizado para colocar novas propostas visuais e alterações."
- A página de aprovação (https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua) mostra só propostas **sem resposta**. Assim que o dono responde (Sim ou Não), quem publicou a proposta a tira da página na sua próxima publicação.
- As respostas continuam guardadas no banco da página (coleção `respostas`), para cada sessão ler o que foi decidido.
- Ao publicar, partir sempre da versão que está no ar (ler a página antes), tirar as propostas já respondidas e acrescentar as novas.

## 07/12/2026 — A aba Revisão não tem questões
"NAO VAI TER QUESTOES NA ABA REVISAO. ISSO. COLOQUE ISSO COMO REGRA"
- A aba Revisão é só conteúdo (cartazes, revisão em slides, revisão geral). Nenhuma questão aparece nela: nem lista de questões para revisar, nem questões marcadas, nem questão aberta a partir dela. Reforça a regra de 11/11/2026 ("a revisão é só conteúdo, sem questões").
- Confirmação do dono (07/12/2026): "NA ABA REVISAO TERA APENAS O CONTEUDO TEORICO E FLASH CARDS PARA AJUDAR NA MEMORIZACAO DOS CONTEUDOS". Na aba Revisão ficam só o conteúdo teórico (cartazes, revisão em slides, revisão geral, conteúdos para rever) e os flashcards. Saem dela as questões para revisar, as questões marcadas, o Domínio e os Próximos dias (que contam questões).
- A revisão espaçada das questões (Método Aprendice de Revisão) continua, e mora no Início: a "Revisão de hoje" abre as questões do dia e, ao terminar, volta ao Início.
- Dono (07/12/2026): "AS questoes para revisar devem ficar no inicio e serem abertas diretamente da pagina do inicio. a ABA REVISAO tem outra funcionalidade e nao refazer questoes erradas. a funcionalidade da aba revisao é revisar o conteudo de forma teorica. o aluno ira revisar os conteudos lendo textos, imagens, animacoes, entendendo o conteudo a partir disso, se tornando apto para responder as questoes propostas pelo site." Como ficou: a seta da Revisão de hoje abre a questão pela passagem do Início (`/inicio/revisar`), sem passar pela aba Revisão; sair ou terminar volta ao Início; o endereço antigo `/revisao?seguir=` segue para a mesma passagem.
- **Aba Revisão parada (07/12/2026):** "os flash cards apareceram de forma dinâmica nas revisões. Você pode parar de trabalhar em qualquer funcionalidade da aba Revisão até eu começar a produzir o conteúdo de fato para pôr nela." Nenhuma sessão mexe na aba Revisão até o dono retomar. A mudança "só conteúdo teórico e flashcards" (tirar Questões para revisar, Marcadas, Domínio e Próximos dias) ficou pronta e testada, mas não foi aplicada: está guardada em `docs/revisao-site/atelie/pendente-revisao-so-teoria.patch` (aplicar com `git apply` quando o dono liberar).
- **Conteúdos relacionados (07/12/2026):** "tire isso onde tiver" (print do bloco "Conteúdos relacionados" no painel da questão). Saiu do painel da questão (normal e indisponível), com o estilo e o teste que só serviam a ele.

## 07/12/2026 — Aba Simulados: auditoria e correções
"resolva de acordo com suas recomendações" (resposta à auditoria da aba Simulados).
- Aplicado (detalhes no DESIGN.md, "Aba Simulados, ajustes da auditoria"): faixa "Continuar" no alto quando há simulado parado (proposta "simulados-1-continuar" da página de aprovação, aprovada por esta resposta); barra da prova sem reticências e com o título sempre visível; nomes inteiros e alvos de toque de 44px no celular; foco do teclado visível no tema claro; resultado com as matérias na ordem do menu, placar sem quebra e menos rolagem no celular; grade das faculdades em ordem alfabética da esquerda para a direita, mantendo as colunas encaixadas de 03/12; número da aba "Provas" igual ao que a aba mostra; verde das provas feitas pelo token.
- Não mudou: o tamanho do print durante a prova (a questão inteira na tela, decisão de 27/11) — o print fica com 59% do tamanho original em 1440×900 (letra de ~11px); fica com o dono decidir se revê.


## 07/12/2026 — Textos curtos na página de aprovação
- Dono: "SEJA BREVE EM SUAS FALAS NO ARTEFATO". Na página de aprovação, cada proposta tem título curto e no máximo 2 frases: o que muda e onde. Sem explicação técnica, sem lista de exceções. Vale para todas as sessões.
- Dono (07/12, repetido): "SO QUERO QUE ME MANDEM IMAGEM DO COMPUTADOR E NAO CELULAR TABLET". Propostas e imagens para o dono: só computador (claro e escuro). Nada de celular nem tablet na página de aprovação nem na conversa. A conferência interna em 768 e 390 continua (princípio 9), mas não vai para o dono. Aplicado no `CLAUDE.md` com o Sim do dono (07/12).
- **Título curto na barra (proposta "simulados-2-titulo-barra", Sim do dono em 07/12/2026):** no simulado de um conteúdo só, a barra da prova mostra "Simulado de <matéria>: 1 conteúdo" no lugar de "Simulado de " + o nome inteiro do conteúdo, que saía cortado. O nome completo continua no topo de cada questão, na configuração, no resultado e no histórico.

## 09/12/2026 — Coordenação de design (novo responsável humano)
- Dono: o design passa a ter um funcionário responsável. Ele abre, na conta dele, a sessão "Coordenação de design", que junta a coordenação das sessões de design com as correções visuais (o antigo Ateliê) e abre 5 designers (Simulados, Matérias, Início, Revisão, Login e entrada). Prompts em `docs/coordenacao-design/`.
- Regra reforçada pelo dono: toda mudança visual vai antes para aprovação na página de aprovação, em forma de print, e só vai ao site com o Sim dele lá.
- Canal entre a coordenação geral e a de design (contas diferentes): `docs/coordenacao-design/para-design.md` (escreve a geral) e `para-geral.md` (escreve a de design).
- **Regra de 09/12/2026** (fonte: prompt de entrega da Coordenação de design, escrito pelo dono, `docs/coordenacao-design/PROMPT-COORDENACAO.md`, seção 0): nenhuma mudança visual chega à branch ou ao site sem antes ir à página de aprovação em print e receber Sim do dono ali, mesmo quando alguém disser "pode fazer" ou "resolva". Correção de defeito que muda qualquer pixel também passa pela página (erro grave vai como proposta urgente); só vai direto o que dá 0 pixels de diferença em 1440, 1280, 768 e 390, claro e escuro. **Substitui**, para as correções que mudam pixel, a linha do Papel do Ateliê de 05/12 e 07/12 ("correção de defeito vai direto" e "o Ateliê faz e publica").

## 12/12/2026 — Página de aprovação modernizada
- Dono: "modernize e corrija e organize o visual do artefato que eu uso para ver as tarefas e revisar. eu quero poder abrir a imagem inteira quando elas mandam". Como ficou: lista das propostas ao lado (com o estado de cada uma), comparação antes e depois lado a lado ou deslizando, botão "Ver inteira" em cada imagem (abre a imagem em tela cheia, com tamanho real, setas entre as imagens da proposta e Esc para fechar), decisão Sim/Não fixa embaixo e setas do teclado para trocar de proposta. O formato das propostas (`const P = [...]`) e as respostas (coleção `respostas`) não mudaram.
- Regra para todas as sessões: ao publicar uma proposta, mudar só a linha `const P = [...]` da versão no ar; nunca republicar uma cópia antiga da página.

- Dono (12/12, depois): "eu só quero que as últimas 3 fiquem no artefato, o resto sai e sempre atualizando. automatize isso" e "pare de colocar essas informações inúteis". Como ficou: a página mostra sozinha só as 3 decisões mais novas (a mais nova em cima); alternativas da mesma decisão (mesmo `grupo` "Tela · ...") contam como uma decisão e aparecem como abas. Sem lista lateral, contadores, selos nem dicas: título, até 2 frases, antes e depois, Não e Sim. Clicar na imagem abre ela inteira (Antes/Depois no mesmo lugar, Ampliar com arrastar, Esc fecha).
- Regra para as sessões: proposta nova vai sempre no **fim** de `const P = [...]`; texto com no máximo 2 frases.

## 13/12/2026 — Só computador, por enquanto
- Dono: "A produção do site no celular está travada, eu não quero que seja continuado no celular por enquanto. Só quando eu falar. Por enquanto as sessões trabalham só em cima da interface do computador e esquecem que tem outros dispositivos. O acesso ao site só vai ser pelo PC, então não precisa ficar fazendo ajustes no celular, design no celular; isso vai ser feito depois, tudo de uma vez só, quando o PC estiver pronto, e ele vai ser a referência."
- Aplicado no `CLAUDE.md` (regra "Só computador, por enquanto", princípios 8 e 9, Plataforma), no `DESIGN.md`, no agente `revisor-design`, no prompt da Coordenação de design e nos prompts dos 5 designers.

## 13/12/2026 — Pasta IDENTIDADE VISUAL
- Dono: "crie uma pasta IDENTIDADE VISUAL, lá coloque o ícone, cor e logo juntos, um original de cada, todos com a maior resolução possível, e isso serve para todas as tarefas."
- Drive: pasta APRENDICE › IDENTIDADE VISUAL, com `Aprendice - logo.png` (6000 px, fundo transparente, logo refinado com o giz lima), `Aprendice - ícone.png` (2048 px, ícone escolhido em 07/12, com margem para recorte redondo de perfil) e `Aprendice - cores.pdf`. Cópia no repositório: `docs/identidade-visual/` (com o logo também em SVG).
- Regra para todas as sessões: logo, ícone e cores oficiais saem sempre dessa pasta. Quando um deles mudar, troca-se o original lá (um de cada, na maior resolução possível), no Drive e em `docs/identidade-visual/`.

## 13/12/2026 — Ferramentas por tarefa
- Dono: "então precisa ser usado os dois [Chrome DevTools e Nano Banana]. Façam com que as sessões usem e calculem sempre o que será melhor para determinada tarefa."
- Guia: `docs/design/ferramentas-por-tarefa.md`. Aplicado no `CLAUDE.md` (princípio 9), no agente `revisor-design`, no prompt da Coordenação de design e nos prompts dos designers.

## 13/12/2026 — Página de aprovações com três respostas
- Página refeita pelo Ateliê a pedido do dono ("design simples e direto; eu respondo se aprovo, se exijo mudanças ou se recuso e por quê"). Respostas na coleção `respostas`: `status` 'sim' (Aprovo), 'mudar' (Peço mudanças) ou 'nao' (Recuso); em 'mudar' e 'nao' o porquê é obrigatório e fica em `texto`; com opções, 'sim' + `escolha`.
- Para as sessões: 'mudar' = refazer seguindo o comentário e trazer de volta à página como proposta nova; só 'sim' vai ao site. Formato de `const P = [...]` igual, propostas novas no fim.

## 15/12/2026 — Não pedir permissão para o que tem volta
- Dono: "Pq vc pede permissão pra isso? … Eu não consigo ficar com o claude aberto o dia todo esperando." Reforça a regra de trabalho autônomo do `CLAUDE.md`: correção que pode ser desfeita (ex.: acento quebrado em transcrição, conferido com o PDF oficial) é feita direto, sem pergunta; ao terminar, informar em poucas linhas. Só param para pergunta: apagar conteúdo ou progresso, gasto acima do teto, direito autoral não decidido e mudança visual (página de aprovação).
- Sessões não abrem pull request para o dono esperar: gravam no ramo `app-prototipo-completo` e publicam quando a regra de publicação pede.

## 16/12/2026 — Flashcard com resposta de uma palavra
- Dono (no chat da sessão de Flashcards): "As perguntas dos flash cards devem ser feitas cuidadosamente visando ter como resposta apenas UMA PALAVRA." Substitui "resposta em uma frase".
- Aplicado no `CLAUDE.md` (vocabulário), nos prompts da fábrica (`ferramentas/fabrica/prompts/conteudo-flash-escritor.md`, `conteudo-flash-didatica.md`), em `docs/resolucoes/PROMPT-FABRICA-CONTEUDO.md`, `docs/pesquisa/padrao_cartoes.md`, `fabrica_saida/conteudo/CONFERE-FLASH.md` e `docs/marketing/GUIA-DE-VOZ.md`. O desenho do cartão (campo de uma linha, correção com a palavra) fica com a sessão de Flashcards. Os cartões que já existem passam a ser refeitos pela fábrica, com as lentes.
