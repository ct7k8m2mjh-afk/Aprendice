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
- **Página de aprovação (02/12/2026):** "porque não está organizado no artefato? faça disso uma regra." Toda proposta visual, amostra ou opção vai na página de aprovação (https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua): uma por vez, antes (no ar) e depois, claro, escuro e celular, Sim/Não e comentário; nada de prints soltos na conversa. Regra no `CLAUDE.md` (Trabalho autônomo).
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
