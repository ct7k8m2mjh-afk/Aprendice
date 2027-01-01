# Quadro da coordenação geral

Quem faz o quê, o que está na página do dono, o que espera na fila e o que só ele decide. A coordenação geral atualiza este arquivo a cada resposta do dono e a cada publicação. Estado de tarefa mora só aqui: regra fica no `CLAUDE.md` e em `docs/coordenacao/LEIA.md`. As horas deste arquivo são de Brasília.

Atualizado em 01/01/2027, 05h.

CONTINUAR DE: `questoes-marcadas-casa` e `titulo-caderno-3` esperam a resposta do dono na página; `folha-caderno` com três consertos do revisor; dicas de Filosofia e Sociologia na última conferência e Biologia em leitura (Fábrica); leitura às cegas dos 532 desenhos antigos (Designer dos Flashcards, sem crédito); marca d'água de cursinho nos prints (Ateliê).

## No ar

Commit `c9179ecd5` (01/01/2027, 09h34 de Brasília). O ramo do site está à frente dele com o que a seção "Entregas esperando publicação" lista.

## Sessões

| sessão | cuida de | ramo | fazendo agora |
|---|---|---|---|
| Coordenação geral | juntar, conferir, publicar; página de aprovação; pedidos às sessões | `app-prototipo-completo` (o ramo do site) | revisão geral pedida pelo dono em 31/12 |
| Ateliê | erro visual e de uso em qualquer tela do computador; problema visual sem sessão responsável; tela da questão, correção e resultado | um ramo `atelie-...` por proposta | tudo entregue; `trecho-no-painel` é a próxima a entrar na página. **Parado até a coordenação chamar.** |
| Designer da revisão | caderno, livro e tabuleiro da Revisão de Matemática | `titulo-caderno-3`, `folha-caderno` | `titulo-caderno-3`, `folha-caderno` e `questoes-marcadas-casa` entregues e na página; espera as respostas; depois `letras-fixas-3` |
| Designer das animações | cenas da Revisão | `revisao-cenas` | espera o camaleão em 3D para montar `rev-camaleao-carros-3` |
| Designer dos Flashcards | aba Flashcards | `flash-cartao` | leitura às cegas dos 532 desenhos antigos entregue e junta (167 corrigidos). Os dois que faltavam foram gerados de novo (85,5 de 90 créditos). Livre para a próxima tarefa |
| Fábrica das perguntas | perguntas dos flashcards e, agora, as dicas das questões | `dicas-sem-resposta` | lê todas as dicas e refaz as que entregam a resposta ou dizem algo falso (`tarefas/dicas-que-entregam.md`), uma entrega por matéria. Português, História, Inglês, Geografia, Filosofia e Sociologia e Biologia no ar; Física, Química e Matemática no ar, só as suspeitas; o resto depois de 07/01. **Parada até lá; quem chama é a coordenação.** O segundo lote de flashcards vem depois |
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

- `questoes-marcadas-casa` (Designer da revisão, posta em 01/01/2027, 06h26): a questão marcada em "Revisar depois" ganha lugar na página da matéria. Com o Aprovo, juntar o ramo `questoes-marcadas-casa` (b76107437) e acertar a linha 424 do `DESIGN.md`.
- `titulo-caderno-3` (Designer da revisão, posta em 01/01/2027, 07h25): três títulos tirados de cadernos reais; recomendação B, "Cursiva grande". Com a escolha, juntar o ramo `titulo-caderno-3` (7153f319a) só com a opção escolhida, tirar as outras duas do código e resolver M06.3-1 no notebook, em que o "2" do desenho ficou 17% maior que o título.

- `folha-caderno` (Designer da revisão, posta em 01/01/2027, 09h58): tudo escrito em cima da linha. Com o Aprovo, juntar o ramo `folha-caderno` (2ba165ce0) depois de `titulo-caderno-3`, rodar `titulo_maior.cjs` e o borrão, e virar a folha em algumas páginas. A cena dos pedreiros continua com linhas vazias no pé em 1440: ver "Abertos sem data".

Sem vaga livre. Respondidas em 01/01/2027: `ideia-segunda-chance-2`, **Aprovo** (03h47), no ar; `slide-sem-olhar-2`, **Recuso** (03h49).

## Fila da página (três vagas; nesta ordem)

Ordem das vagas: 1º o que ele mandou refazer; 2º o que ele pediu e ainda não viu, ou o que destrava trabalho parado; 3º proposta de sessão, por ordem de chegada; 4º ideia da coordenação.

1. `trecho-no-painel` (Ateliê, `0fdcf3966`): pronta, com PASSA do revisor, e conferida; é a próxima a entrar.
2. `rev-camaleao-carros-3` (mascote e Designer das animações): camaleão em 3D, mais vivo, na cena dos carros. Espera o 3D.
3. `letras-fixas-3` (Designer da revisão): opções de letra do site, sem mexer em tamanho. Depois da resposta de `titulo-caderno-3`.
4. Aba Simulados da outra conta (`86d4acbbf`, rodadas 30 e 39): duas propostas.
5. Meta do dia pelos dias de estudo (pedido de 03/12/2026).
6. `alt-apagada-opcoes` (Ateliê, `af73ad5f2`): alternativas não marcadas a 45% (a escolha dele), 55% ou 65%.
7. Inglês dos flashcards (três opções); texto pequeno cinza fora do caderno; caixa "EM CONSTRUÇÃO".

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
- 41 imagens com a marca d'água de um cursinho (Famema 2023 e São Camilo): baixar à mão, na página da Vunesp, os cadernos FMMA2201 (Prova II), CUSC2301, o de 2021/1 e os de 2014 e 2015, e pôr no Drive?
- Teoria de S01.7 (12 questões sem teoria).

## Entregas esperando publicação

Já no ramo do site:
- "Ampliar" na linha de cima do cartão da questão, sempre à vista; no simulado, a questão seguinte abre do começo; a pergunta não some mais do painel; cinco questões da São Camilo escritas (Ateliê).

Pedidas ao Ateliê, sem pressa:
- 41 imagens ainda com a marca d'água de um cursinho (5 da Famema 2023 com figura e 36 da São Camilo 2014, 2015, 2021/1 e 2024/1): o caderno original só sai baixando à mão na página da Vunesp. Lista em `app/conteudo-fonte/copias-de-cursinho.json`.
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

- **Limite de uso da semana no aviso** (visto em 01/01/2027, 08h20; renova em 07/01, 01h de Brasília). Até lá a Revisão de Matemática vem na frente; leitura em volume, só do mais suspeito (`tarefas/dicas-que-entregam.md`).
- Gabarito definitivo da UFRR 2026 (72 questões; o site deles não abre daqui) e da Emescam 2022/1 (60 questões; o resultado dos recursos não está no site da Emescam nem no da Fundep). As outras sete provas já têm o oficial (01/01/2027).
- 744 Questões Aprendice (piloto de 20 de Matemática depois de Português).
- Logo da Unesp; mais visuais em Matemática e Português.
- Flashcards: 225 de 618 conteúdos sem nenhum (22% das questões). Primeiro lote, os 57 que mais caem, com a Fábrica (01/01/2027). Depois, os outros 168 e os que têm um só. Medida: `ferramentas/fabrica/flash_lacunas.py`.
- CSS sem uso de telas que saíram.
- "Volta em…": os slides prometem uma data para rever o conteúdo, e a lista "Conteúdos para rever" não tem link em nenhuma tela. Depois da Matemática.
- Cubo, cone e gráfico da Revisão ainda sem o camaleão.
- Cena dos pedreiros (M02.2) maior, para usar o pé da folha da esquerda em 1440: a gente e o muro podem crescer até 30%, mas a fila e os 60 blocos têm de continuar contando certo (`cena-muro.test.ts`). Designer das animações, depois do título aprovado: se ele for em duas linhas, sobra menos.
- Cartão de ficha do mascote (`docs/mascote/README.md`) existe nos dois ramos com o mesmo nome: a do ramo do mascote muda para `docs/mascote/FICHA.md` quando for junta.
- Prints para refazer: `P5a880439` e `P6388b9ba`. Questão `P4db2bbce`.
- `docs/resolucoes/o-que-falta.json` desatualizado.
