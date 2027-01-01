# Quadro da coordenação geral

Quem faz o quê, o que está na página do dono, o que espera na fila e o que só ele decide. A coordenação geral atualiza este arquivo a cada resposta do dono e a cada publicação. Estado de tarefa mora só aqui: regra fica no `CLAUDE.md` e em `docs/coordenacao/LEIA.md`. As horas deste arquivo são de Brasília.

Atualizado em 01/01/2027, 00h35.

CONTINUAR DE: pôr na página `titulo-caderno-2` (Designer da revisão), a última vaga; publicar o que está junto assim que chegar o conserto do teclado e do clique duplo nos slides (Ateliê, no revisor). O ramo do site em `cdd4ce5c1` já passou no confere (2.975 testes), na lista de imagens, na fumaça e no Lighthouse (100).

## No ar

Commit `8a8a3b2db` (31/12/2026, 23h25 de Brasília). O ramo do site está à frente dele com o que a seção "Entregas esperando publicação" lista.

## Sessões

| sessão | cuida de | ramo | fazendo agora |
|---|---|---|---|
| Coordenação geral | juntar, conferir, publicar; página de aprovação; pedidos às sessões | `app-prototipo-completo` (o ramo do site) | revisão geral pedida pelo dono em 31/12 |
| Ateliê | erro visual e de uso em qualquer tela do computador; problema visual sem sessão responsável; tela da questão, correção e resultado | um ramo `atelie-...` por proposta | teclado e clique duplo dos slides; descrição das fotos dos slides |
| Designer da revisão | caderno, livro e tabuleiro da Revisão de Matemática | `titulo-caderno`, `letras-fixas` | `titulo-caderno-2`; depois termina a ordem de 07/12 (aba Revisão sem questões) |
| Designer das animações | cenas da Revisão | `revisao-cenas` | espera o camaleão em 3D para montar `rev-camaleao-carros-3` |
| Designer dos Flashcards | aba Flashcards | `flash-cartao` | parada: entregou os desenhos e o guia em 31/12 |
| Fábrica das perguntas | perguntas dos flashcards e frases de memória dos slides | `frases-que-caem` | parada: entregou as frases e o corretor em 01/01 |
| Mascote (conversa do dono) | o camaleão: desenho, 3D, movimentos e falas | `claude/compassionate-galileo-r6foxn` | camaleão em 3D da cena dos carros; plano do mascote nas abas |
| Super revisões (outra conta) | resoluções e textos dos slides | grava direto no ramo do site | recados em `docs/resolucoes/COORDENACAO.md` |
| Coordenação de design (outra conta) | Início e Simulados | `claude/brave-lovelace-ri1go2` | recados em `docs/coordenacao-design/para-design.md` e `para-geral.md` |

Quem é dona de cada tela (ideia nova e redesenho vão para ela; erro, ela ou o Ateliê):

| tela | dona |
|---|---|
| Início e Simulados | coordenação de design (outra conta) |
| Aba Flashcards, e o cartão onde ele aparecer | Designer dos Flashcards |
| Revisão de Matemática: caderno, livro e tabuleiro | Designer da revisão |
| Cenas da Revisão (roteiro, falas, tempos, conta) | Designer das animações |
| O camaleão (corpo, rosto, movimento) | sessão do mascote |
| Questão, correção, resultado do simulado e revisão em slides | Ateliê |
| As outras (matérias, Teoria, busca, configurações) | sem sessão própria: erro vai ao Ateliê; redesenho, só com pedido do dono |

A função de cada sessão, o que ela entrega bem e o que precisa mudar: `docs/coordenacao/sessoes.md`.

## Na página, esperando o dono

- `slide-sem-olhar-2` (Ateliê, `8dcd76b88`): completar a frase do slide sem o texto à vista. Na página desde 01/01/2027, 00h.
- `ideia-segunda-chance-2` (Ateliê, `37f80187c`): errou, ganha uma dica e só mais uma tentativa; conta como errada. Na página desde 01/01/2027, 00h31. Se vier o Aprovo: confere completo, DESIGN.md e a frase dele no CLAUDE.md.

## Fila da página (três vagas; nesta ordem)

Ordem das vagas: 1º o que ele mandou refazer; 2º o que ele pediu e ainda não viu, ou o que destrava trabalho parado; 3º proposta de sessão, por ordem de chegada; 4º ideia da coordenação.

1. `titulo-caderno-2` (Designer da revisão): título em duas linhas, com a letra atual e a cursiva, e as linhas do pé usadas. Tarefa: `docs/coordenacao/tarefas/titulo-caderno-2.md`.
2. `rev-camaleao-carros-3` (mascote e Designer das animações): camaleão em 3D, mais vivo, na cena dos carros. Espera o 3D.
3. `letras-fixas-3` (Designer da revisão): opções de letra do site, sem mexer em tamanho. Depois de `titulo-caderno-2`.
4. `questoes-marcadas-casa` (Designer da revisão): o aluno marca "Revisar depois" e não tem como achar a lista. Levantamento de 31/12/2026: nenhuma tela leva a ela. Antes sai, como entrega, o resto da ordem de 07/12/2026 ("Questões para revisar", "Próximos dias" e "Domínio" fora da aba Revisão).
5. Aba Simulados da outra conta (`86d4acbbf`, rodadas 30 e 39): duas propostas.
6. Meta do dia pelos dias de estudo (pedido de 03/12/2026).
7. `alt-apagada-opcoes` (Ateliê, `af73ad5f2`): alternativas não marcadas a 45% (a escolha dele), 55% ou 65%.
8. Inglês dos flashcards (três opções); texto pequeno cinza fora do caderno; caixa "EM CONSTRUÇÃO".
9. Ideia da coordenação: não realçar "Não lembrei" quando o site não reconheceu o que o aluno escreveu. Agora com prova: de 100 respostas certas ditas com outras palavras, 28 a 34 recebem "Não lembrei" (duas provas cegas, 01/01/2027). Sinônimo não resolve. Tela do Ateliê.

## O que só o dono decide (perguntas curtas, na conversa)

Feitas em 31/12/2026, sem resposta ainda:
1. O repositório no GitHub está público: qualquer pessoa vê as provas, os documentos internos e as frases dele. Fecha ou fica aberto? Nos documentos há também primeiros nomes de pessoas da equipe. Há ainda 6 pull requests abertos (#1, #3, #10, #14, #16, #19) e 87 ramos antigos para limpar.
2. As resoluções novas passam também pelo auditor, como na super revisão, mesmo ficando mais lentas? Muda a regra dele de 11/11/2026 ("sem rodadas extras").
3. Abrir conversas novas para a Designer da revisão e para a Designer dos Flashcards (as atuais estão compridas, lentas e caras)?

Na fila, uma de cada vez:
- Resolução animada da questão: o botão Tocar/Pausar fica? (A ordem "sem pausa" de 29/12 foi aplicada na Revisão.)
- Gasto da sessão do mascote com imagens: cerca de 190 créditos; restam 108,5 de 300.
- Chave da API: criar uma nova ou continuar tudo aqui no Claude (dono, 20/11/2026: "ignora API, faça aqui no Claude").
- 165 questões em que a própria prova cita Brasil Escola e parecidos: ficam?
- Print da Unesp 2022 com a marca de um cursinho: fica?
- Teoria de S01.7 (12 questões sem teoria).
- Questões dentro do conteúdo da Revisão: o fim dos slides lista as que o aluno errou, a revisão geral abre o treino e a essencial traz uma Questão Aprendice. A regra de 07/12/2026 ("NAO VAI TER QUESTOES NA ABA REVISAO") vale para elas também?

## Entregas esperando publicação

Já no ramo do site:
- Seis desenhos de flashcard que entregavam a resposta (`0c58c5ca5`, 1,5 crédito).
- Clicar num botão com o mouse e responder pelo teclado confirma a resposta (`9b8fea70c`).
- 88 frases dos slides que pediam o que o texto não diz (`b859d3196`); as 2.184 foram varridas.
- Corretor das frases dos slides (`da046df41`): número, símbolo, sigla e sinônimo valem; em 960 respostas, certas aceitas de 422 para 450 de 480 e erradas aceitas de 11 para 5.
- Em uma coluna, recarregar ou voltar não muda mais o tamanho da imagem da questão respondida (`9800cefdb`): 17 de 189 antes, 0 agora.
- Cinco ferramentas que avisam (`97390a0db`), sem efeito no site.

Pedidas, para a próxima:
- Ateliê, erro sem pressa: na revisão em slides, o Enter não confirma com o foco num botão; no simulado, o anel do mouse passa para a questão seguinte. Clique duplo nos slides ("Confirmar" e "Não lembro: mostrar"). Descrição das 203 fotos dos slides, conferida contra a imagem.

## Da outra conta, sem resposta fechada

- Coordenação de design: entrega `86d4acbbf` (aba Simulados), esperando desde 30/12. Resposta em `docs/coordenacao-design/para-design.md`.
- Super revisões: seis textos de slide errados e cinco apontados pela Fábrica e pelos professores, na tabela de recados de `docs/resolucoes/COORDENACAO.md`.

## Revisão geral de 31/12/2026: o que falta

| onda | o quê | quem | até |
|---|---|---|---|
| 1 | Regras e documentos acertados: `CLAUDE.md`, `LEIA.md`, `APRENDIZADOS.md`, `DESIGN.md`, revisor, skills, briefs, canais das outras contas, fichas das sessões | coordenação geral | 31/12 (feita) |
| 2 | Cada sessão lê a sua ficha e faz a sua tarefa de `docs/coordenacao/tarefas/`: `documentos-das-cenas.md` (as duas designers da Revisão), `documento-dos-flashcards.md` (Designer dos Flashcards e Fábrica), `revisao-sem-questoes.md` (Designer da revisão) | as sessões | 03/01 |
| 3 | Lições que viram programa: `docs/coordenacao/tarefas/ferramentas-que-avisam.md` | Ateliê | feita em 01/01 |

Em 07/01/2027 a coordenação conta de novo os cinco números do fim de `docs/coordenacao/sessoes.md` e diz ao dono se melhorou.

## Abertos sem data

- Gabarito definitivo da UFRR 2026 (72 questões; o site deles não abre daqui) e da Emescam 2022/1 (60 questões; o resultado dos recursos não está no site da Emescam nem no da Fundep). As outras sete provas já têm o oficial (01/01/2027).
- 224 prints com o número no meio.
- 744 Questões Aprendice (piloto de 20 de Matemática depois de Português).
- Logo da Unesp; mais visuais em Matemática e Português.
- Lacunas de flashcards: Biologia (proporções F2 de epistasia e ligação, zoologia, rim e ADH), Química (polímeros de condensação, Le Châtelier com temperatura, estrutura com imagem), Matemática (leitura de gráfico e tabela), Português (expressão idiomática, união de orações, literatura contemporânea).
- CSS sem uso de telas que saíram.
- "Volta em…": os slides prometem uma data para rever o conteúdo, e a lista "Conteúdos para rever" não tem link em nenhuma tela. Depois da Matemática.
- Cubo, cone e gráfico da Revisão ainda sem o camaleão.
- Cartão de ficha do mascote (`docs/mascote/README.md`) existe nos dois ramos com o mesmo nome: a do ramo do mascote muda para `docs/mascote/FICHA.md` quando for junta.
- Prints para refazer: `P5a880439` e `P6388b9ba`. Questão `P4db2bbce`.
- `docs/resolucoes/o-que-falta.json` desatualizado.
