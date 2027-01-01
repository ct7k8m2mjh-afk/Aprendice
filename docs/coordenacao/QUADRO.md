# Quadro da coordenação geral

Quem faz o quê, o que está na página do dono, o que espera na fila e o que só ele decide. A coordenação geral atualiza este arquivo a cada resposta do dono e a cada publicação. Estado de tarefa mora só aqui: regra fica no `CLAUDE.md` e em `docs/coordenacao/LEIA.md`. As horas deste arquivo são de Brasília.

Atualizado em 31/12/2026, 22h33.

CONTINUAR DE: receber a ENTREGA do Ateliê (`atelie-print-consertos`), a única que falta; juntar, conferir e publicar tudo de uma vez; pôr `ideia-segunda-chance-2` e `slide-sem-olhar-2` na página.

## No ar

Commit `dc1445d0d` (31/12/2026). O ramo do site (`app-prototipo-completo`) está à frente dele com o que a seção "Entregas esperando publicação" lista.

## Sessões

| sessão | cuida de | ramo | fazendo agora |
|---|---|---|---|
| Coordenação geral | juntar, conferir, publicar; página de aprovação; pedidos às sessões | `app-prototipo-completo` (o ramo do site) | revisão geral pedida pelo dono em 31/12 |
| Ateliê | erro visual e de uso em qualquer tela do computador; problema visual sem sessão responsável; tela da questão, correção e resultado | um ramo `atelie-...` por proposta | último conserto de `atelie-print-consertos`: depois da resposta a imagem nunca fica abaixo de 55% da escala de leitura |
| Designer da revisão | caderno, livro e tabuleiro da Revisão de Matemática | `titulo-caderno`, `letras-fixas` | `titulo-caderno-2`; depois termina a ordem de 07/12 (aba Revisão sem questões) |
| Designer das animações | cenas da Revisão | `revisao-cenas` | espera o camaleão em 3D para montar `rev-camaleao-carros-3` |
| Designer dos Flashcards | aba Flashcards | `flash-cartao` | `docs/coordenacao/tarefas/documento-dos-flashcards.md`, parte dela |
| Fábrica das perguntas | perguntas dos flashcards e frases de memória dos slides | `frases-que-caem` | `docs/coordenacao/tarefas/documento-dos-flashcards.md`, parte dela |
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

Nada. `titulo-caderno` respondida em 31/12, 22h22: Peço mudanças; volta como `titulo-caderno-2`.

## Fila da página (três vagas; nesta ordem)

Ordem das vagas: 1º o que ele mandou refazer; 2º o que ele pediu e ainda não viu, ou o que destrava trabalho parado; 3º proposta de sessão, por ordem de chegada; 4º ideia da coordenação.

1. `titulo-caderno-2` (Designer da revisão): título em duas linhas, com a letra atual e a cursiva, e as linhas do pé usadas. Tarefa: `docs/coordenacao/tarefas/titulo-caderno-2.md`.
2. `ideia-segunda-chance-2` (Ateliê): errou, ganha uma dica e só mais uma tentativa; depois conta como errada. Pacote pronto. Entra depois da próxima publicação, porque o "antes" tem de ser o site no ar.
3. `slide-sem-olhar-2` (Ateliê, `atelie-slide-lembrar` `4ffc1011f`): completar a frase sem o texto à vista. Pacote pronto. Entra depois da próxima publicação, pelo mesmo motivo.
4. `rev-camaleao-carros-3` (mascote e Designer das animações): camaleão em 3D, mais vivo, na cena dos carros. Espera o 3D.
5. `letras-fixas-3` (Designer da revisão): opções de letra do site, sem mexer em tamanho. Depois de `titulo-caderno-2`.
6. `questoes-marcadas-casa` (Designer da revisão): o aluno marca "Revisar depois" e não tem como achar a lista. Levantamento de 31/12/2026: nenhuma tela leva a ela. Antes sai, como entrega, o resto da ordem de 07/12/2026 ("Questões para revisar", "Próximos dias" e "Domínio" fora da aba Revisão).
7. Aba Simulados da outra conta (`86d4acbbf`, rodadas 30 e 39): duas propostas.
8. Meta do dia pelos dias de estudo (pedido de 03/12/2026).
9. `alt-apagada-opcoes` (Ateliê, `af73ad5f2`): alternativas não marcadas a 45% (a escolha dele), 55% ou 65%.
10. Inglês dos flashcards (três opções); texto pequeno cinza fora do caderno; caixa "EM CONSTRUÇÃO".
11. Ideia da coordenação: não realçar "Não lembrei" quando o site não reconheceu nada do que o aluno escreveu.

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
- Frases de memória dos slides de Biologia, Inglês, História, Geografia, Física, Filosofia e Sociologia: pedem o que a prova cobra (`4f51eb83d` e `d185d0218`).
- Nota sugerida mais justa nos slides (`cfd21443a`).
- Alternativas não marcadas de volta a 45% (`33c0cd1d4`).
- Nota sugerida que reconhece a resposta curta (`e9426891f`): em 480 respostas erradas escritas de propósito, "Lembrei" caiu de 345 para 11.
- Gabarito oficial em sete provas (`59479d6c9` e `8e8a76a0a`): 362 questões perdem o aviso "Gabarito do Aprendice"; três anuladas pela banca saem.
- Cartão `bio-d012` e testes do critério dos flashcards (`a83596f70`).
- Letras ao lado da imagem (`c1bbbf06a`), aprovada pelo dono, com seis defeitos achados pelos revisores da coordenação: lista em `docs/coordenacao/em-espera/print-responder-ao-lado/defeitos-dos-revisores.md`. Só publica com o conserto.

Esperando a ENTREGA:
- `atelie-print-consertos` (Ateliê): os defeitos da lista acima. Recarregar, voltar, clique duplo e dica passaram na prova da coordenação; falta a imagem não ficar ilegível depois da resposta. Segura a publicação.

## Da outra conta, sem resposta fechada

- Coordenação de design: entrega `86d4acbbf` (aba Simulados), esperando desde 30/12. Resposta em `docs/coordenacao-design/para-design.md`.
- Super revisões: seis textos de slide errados e cinco apontados pela Fábrica e pelos professores, na tabela de recados de `docs/resolucoes/COORDENACAO.md`.

## Revisão geral de 31/12/2026: o que falta

| onda | o quê | quem | até |
|---|---|---|---|
| 1 | Regras e documentos acertados: `CLAUDE.md`, `LEIA.md`, `APRENDIZADOS.md`, `DESIGN.md`, revisor, skills, briefs, canais das outras contas, fichas das sessões | coordenação geral | 31/12 (feita) |
| 2 | Cada sessão lê a sua ficha e faz a sua tarefa de `docs/coordenacao/tarefas/`: `documentos-das-cenas.md` (as duas designers da Revisão), `documento-dos-flashcards.md` (Designer dos Flashcards e Fábrica), `revisao-sem-questoes.md` (Designer da revisão) | as sessões | 03/01 |
| 3 | Lições que viram programa: `docs/coordenacao/tarefas/ferramentas-que-avisam.md` | Ateliê | 07/01 |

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
- Cartões para consertar: `geo-d042` e `geo-d044` (o desenho contradiz a resposta: Designer dos Flashcards) e 15 em que a pergunta traduz a resposta (Fábrica, lista em `fabrica_saida/conteudo/flash-perguntas/leitura-traducao.json`).
- 127 notas de pista aberta nos slides, do Ateliê para a Fábrica: `docs/revisao-site/atelie/entrega-6/pistas-abertas.md`.
- Cartão de ficha do mascote (`docs/mascote/README.md`) existe nos dois ramos com o mesmo nome: a do ramo do mascote muda para `docs/mascote/FICHA.md` quando for junta.
- Prints para refazer: `P5a880439` e `P6388b9ba`. Questão `P4db2bbce`.
- `docs/resolucoes/o-que-falta.json` desatualizado.
