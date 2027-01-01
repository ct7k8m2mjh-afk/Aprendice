# Quadro da coordenação geral

Quem faz o quê, o que está na página do dono, o que espera na fila e o que só ele decide. A coordenação geral atualiza este arquivo a cada resposta do dono e a cada publicação. Estado de tarefa mora só aqui: regra fica no `CLAUDE.md` e em `docs/coordenacao/LEIA.md`. As horas deste arquivo são de Brasília.

Atualizado em 01/01/2027, 05h.

CONTINUAR DE: `titulo-caderno-3` e `folha-caderno` (Designer da revisão) vão para a página, que está vazia; os 56 flashcards novos, com desenho, prontos para publicar; leitura às cegas dos desenhos antigos (Designer dos Flashcards, sem crédito); leitura de todas as dicas (Fábrica). A página tem 497 dos 512 arquivos: ao pôr a próxima proposta, tirar na mesma chamada as 24 fotos `img/t2*`, da proposta retirada, e as das duas respondidas.

## No ar

Commit `8e9de9bc1` (01/01/2027, 04h45 de Brasília). O ramo do site está à frente dele com o que a seção "Entregas esperando publicação" lista.

## Sessões

| sessão | cuida de | ramo | fazendo agora |
|---|---|---|---|
| Coordenação geral | juntar, conferir, publicar; página de aprovação; pedidos às sessões | `app-prototipo-completo` (o ramo do site) | revisão geral pedida pelo dono em 31/12 |
| Ateliê | erro visual e de uso em qualquer tela do computador; problema visual sem sessão responsável; tela da questão, correção e resultado | um ramo `atelie-...` por proposta | `atelie-fatec-escritas-2`, uma entrega só: link da fonte das questões que trocaram de print, 34 da Fatec escritas e o negrito do enunciado e das alternativas à vista |
| Designer da revisão | caderno, livro e tabuleiro da Revisão de Matemática | `titulo-caderno-3`, `folha-caderno` | `titulo-caderno-3` no revisor (três títulos tirados de cadernos de verdade); depois `folha-caderno`: seis consertos nas dez páginas e as 283 (resposta em `tarefas/folha-caderno.md`); depois a ordem de 07/12 (aba Revisão sem questões) e `letras-fixas-3` |
| Designer das animações | cenas da Revisão | `revisao-cenas` | espera o camaleão em 3D para montar `rev-camaleao-carros-3` |
| Designer dos Flashcards | aba Flashcards | `flash-cartao` | os 56 desenhos do lote estão prontos, aprovados e no ramo do site (82,5 de 90 créditos). Agora: leitura às cegas dos 532 desenhos antigos ("o que você vê em dois segundos?"), para achar leitura maliciosa, objeto trocado ou fato errado; conserto por programa, e lista com custo do que só sai gerando de novo |
| Fábrica das perguntas | perguntas dos flashcards e, agora, as dicas das questões | `dicas-sem-resposta` | lê as 24.800 dicas que ninguém leu e refaz as que entregam a resposta (`tarefas/dicas-que-entregam.md`), uma entrega por matéria, Português primeiro. Os 56 cartões novos esperam os desenhos; o segundo lote vem depois |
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

Nada: as três vagas estão livres. Respondidas em 01/01/2027: `ideia-segunda-chance-2`, **Aprovo** (03h47), junto ao ramo do site; `slide-sem-olhar-2`, **Recuso** (03h49).

## Fila da página (três vagas; nesta ordem)

Ordem das vagas: 1º o que ele mandou refazer; 2º o que ele pediu e ainda não viu, ou o que destrava trabalho parado; 3º proposta de sessão, por ordem de chegada; 4º ideia da coordenação.

1. `titulo-caderno-3` (Designer da revisão): três títulos tirados de cadernos reais. Tarefa pronta: `tarefas/titulo-caderno-3.md`. Pesquisa: `docs/revisao/mat/referencias-caderno/LEIA.md`.
2. `folha-caderno` (Designer da revisão): as linhas da folha organizadas como num caderno de verdade. Tarefa: `tarefas/folha-caderno.md`.
3. `rev-camaleao-carros-3` (mascote e Designer das animações): camaleão em 3D, mais vivo, na cena dos carros. Espera o 3D.
4. `letras-fixas-3` (Designer da revisão): opções de letra do site, sem mexer em tamanho. Depois da resposta de `titulo-caderno-3`.
5. `questoes-marcadas-casa` (Designer da revisão): o aluno marca "Revisar depois" e não tem como achar a lista. Levantamento de 31/12/2026: nenhuma tela leva a ela. Antes sai, como entrega, o resto da ordem de 07/12/2026 ("Questões para revisar", "Próximos dias" e "Domínio" fora da aba Revisão).
6. Aba Simulados da outra conta (`86d4acbbf`, rodadas 30 e 39): duas propostas.
7. Meta do dia pelos dias de estudo (pedido de 03/12/2026).
8. `alt-apagada-opcoes` (Ateliê, `af73ad5f2`): alternativas não marcadas a 45% (a escolha dele), 55% ou 65%.
9. Inglês dos flashcards (três opções); texto pequeno cinza fora do caderno; caixa "EM CONSTRUÇÃO".

## O que só o dono decide (perguntas curtas, na conversa)

Feitas em 31/12/2026, sem resposta ainda:
1. Respondida em 01/01/2027: o repositório no GitHub **fica aberto por enquanto** ("Nao vou fechar por enquanto. Continue seu trabalho"). Não perguntar de novo; quem fecha é ele, na tela do GitHub (a ferramenta daqui não muda essa configuração). Se um dia fechar: o Vercel só publica, de repositório privado, commit de quem tem acesso ao projeto lá (vercel.com/docs/git), e os nossos são assinados por "Claude"; o commit de publicação terá de sair com a conta dele do GitHub (endereço noreply), como em `7d22b76ca`, ainda sem teste. Continuam à espera de limpeza 6 pull requests abertos (#1, #3, #10, #14, #16, #19) e 87 ramos antigos.
2. As resoluções novas passam também pelo auditor, como na super revisão, mesmo ficando mais lentas? Muda a regra dele de 11/11/2026 ("sem rodadas extras").
3. Abrir conversas novas para a Designer da revisão e para a Designer dos Flashcards (as atuais estão compridas, lentas e caras)?
4. Respondida em 01/01/2027: o teto dos desenhos dos flashcards novos vai a 90 créditos ("Pode usar os creditos.").

Na fila, uma de cada vez:
- Resolução animada da questão: o botão Tocar/Pausar fica? (A ordem "sem pausa" de 29/12 foi aplicada na Revisão.)
- Gasto da sessão do mascote com imagens: cerca de 190 créditos; restam 108,5 de 300.
- Chave da API: criar uma nova ou continuar tudo aqui no Claude (dono, 20/11/2026: "ignora API, faça aqui no Claude").
- 165 questões em que a própria prova cita Brasil Escola e parecidos: ficam?
- Print da Unesp 2022 com a marca de um cursinho: fica?
- Teoria de S01.7 (12 questões sem teoria).

## Entregas esperando publicação

Já no ramo do site:
- 56 flashcards novos, com os desenhos (`4d1c40148` e a soma dos textos): 48 conteúdos que não tinham nenhum cartão passam a ter. Onze cartões antigos perdem um item de `quase`, que virou resposta de cartão novo.
- Cinco questões da Fatec que eram print passam a aparecer escritas (`910b33f83`).
- Três questões saem do ar porque a banca anulou ou aceitou duas letras: Famema 2022 nº 4, Fuvest 2024 (prova V) nº 48 e Fatec 2018/2 nº 34. Conferidas pela coordenação nos gabaritos oficiais. Vão junto os créditos da Fatec e da Vunesp em Configurações (`748759e6e`).
- Dicas de Português: 4.738 lidas, 1.931 que entregavam a resposta refeitas (`0d1640756`). História lida, na última conferência; Inglês começou. A amostra cega da coordenação (360) trocou mais 27 e achou um erro novo, a dica falsa: ver `VARREDURAS.md`.

Pedidas ao Ateliê, sem pressa:
- Prints tirados da resolução de cursinho: 399 trocados pelo caderno original (no ar em 01/01). Faltam: o link da fonte dessas questões, que ainda leva ao PDF do cursinho; 85 da Fatec (das só de texto, 5 já escritas e 34 na próxima entrega); 14 sem caderno achado (Famema 2022 e 2023, Fuvest 2023 e 2024).
- Cadernos que os sites recusam: UEMA 2020 e 2026, UFRR 2022 (cinco questões com print incompleto; dá para responder em todas).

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
- 744 Questões Aprendice (piloto de 20 de Matemática depois de Português).
- Logo da Unesp; mais visuais em Matemática e Português.
- Flashcards: 225 de 618 conteúdos sem nenhum (22% das questões). Primeiro lote, os 57 que mais caem, com a Fábrica (01/01/2027). Depois, os outros 168 e os que têm um só. Medida: `ferramentas/fabrica/flash_lacunas.py`.
- CSS sem uso de telas que saíram.
- "Volta em…": os slides prometem uma data para rever o conteúdo, e a lista "Conteúdos para rever" não tem link em nenhuma tela. Depois da Matemática.
- Cubo, cone e gráfico da Revisão ainda sem o camaleão.
- Cartão de ficha do mascote (`docs/mascote/README.md`) existe nos dois ramos com o mesmo nome: a do ramo do mascote muda para `docs/mascote/FICHA.md` quando for junta.
- Prints para refazer: `P5a880439` e `P6388b9ba`. Questão `P4db2bbce`.
- `docs/resolucoes/o-que-falta.json` desatualizado.
