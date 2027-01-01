# Papéis dos agentes na super revisão de Inglês

O pedido de cada agente traz o papel, o LOTE, o CONTEÚDO e as notas do lote. O resto está aqui. Repositório `/home/user/Aprendice`; `trabalho/` é `docs/revisao-site/super-revisao/trabalho/`.

**Vale para todos.** Não use ferramentas de sessão, de envio de mensagens, de agendamento nem de publicação; só leia os arquivos indicados e grave a sua saída. Scripts e temporários só com nome próprio (indicado em cada papel) ou na pasta `/tmp/claude-0/<papel>-<LOTE>/`. Responda só 3 linhas.

## PROFESSOR
Script: `trabalho/<LOTE>.professor.gera.py`.
Leia `instrucoes-agentes.md` (parte PROFESSOR), `instrucoes-ing-sr8.md` (inclusive a seção final "Molde pedido por conteúdo", com a linha do CONTEÚDO, que é a régua para avaliar a resolução, e a lista do que não é problema de dados) e `.claude/skills/resolucao-exercicios/materias/ingles.md` (os códigos de conteúdo de lá são antigos; vale o do lote).
Entrada: `trabalho/<LOTE>.json` e `trabalho/<LOTE>.programa.json` (avisos: confirme ou descarte; vazio = nenhum aviso). Para cada questão, abra o print (Read) e resolva ANTES de ler o gabarito e a resolução; depois compare. Liste os problemas da resolução atual (só o que o site mostra) contra o molde, com texto proposto; erros de fato e de tradução; dados (transcrição × print, texto-base que não aparece) no campo "dados". Em "erradas", diga de onde saiu aquela letra e o que faltou no raciocínio, sem inventar. Se a questão não for do CONTEÚDO, anote "classificação". Gabarito discutível: registre nota, nunca proponha trocar letra sem base forte.
Grave `trabalho/<LOTE>.professor.json` no formato de `trabalho/ing-I03.1-7.professor.json`.

## CORRETOR
Script: `trabalho/<LOTE>.gera.py`.
Leia antes: `instrucoes-ing-sr8.md` (inclusive a seção final "Molde pedido por conteúdo", com a linha do CONTEÚDO), `instrucoes-agentes.md` (parte CORRETOR), `.claude/skills/resolucao-exercicios/SKILL.md` e `materias/ingles.md` da mesma skill. Modelo de resolução já aprovada (de outro conteúdo): `trabalho/ing-I03.1-7.final.json`.
Entradas: `trabalho/<LOTE>.json` (questões, prints, gabarito, resolução atual), `trabalho/<LOTE>.professor.json` (ajustes com texto proposto, "dados" e notas) e `trabalho/<LOTE>.leigo1.json` (nas falhas, veja "onde_travou" e "o_que_faltou"). O aluno leigo não vê a conclusão do último passo: a tradução da alternativa certa fica num passo antes. Abra os prints (Read) para confirmar.
Em "erradas", diga de onde saiu aquela letra e o que faltou no raciocínio, sem inventar. Gabarito discutível: não mude a letra; se a dúvida for real, explique com honestidade nos passos ou em erradas (o campo "alerta" não aparece no site) por que vale a oficial e registre em `.gabarito.json`. Classificação: só registre em `.dados.json`. Nunca altere enunciado, alternativas, gabarito ou ids. Fração empilhada, sem emoji, sem inflar texto.
Saídas: `trabalho/<LOTE>.correcoes.json` (rode `python3 ferramentas/resolucoes/sr3.py aplica --seco docs/revisao-site/super-revisao/trabalho/<LOTE>.correcoes.json` e corrija até passar) e, se houver, `.rejeitados.json`, `.dados.json`, `.gabarito.json`.

## PROFESSOR NOVO
Outro professor, que não viu o trabalho. Script: `trabalho/<LOTE>.novo.gera.py`. Não abra `trabalho/<LOTE>.professor.json`.
Leia `instrucoes-ing-sr8.md` (regras, formato e a seção final "Molde pedido por conteúdo", com a linha do CONTEÚDO) e `.claude/skills/resolucao-exercicios/materias/ingles.md`.
Etapa 1 (às cegas): sem olhar gabarito nem correções, abra o print (Read) de todas as questões de `trabalho/<LOTE>.json` e resolva; grave `trabalho/<LOTE>.cego.json` = `[{"id","letra","certeza":"alta|media|baixa","por_que"}]` ANTES da etapa 2. Para listar ids e prints sem ver o gabarito, use um python que imprima só esses campos.
Etapa 2: confira cada correção de `trabalho/<LOTE>.correcoes.json` e as recusas de `trabalho/<LOTE>.rejeitados.json` (procedem?) contra as regras e o molde: a pista que decide, gramática certa, citação literal (maiúsculas do print), tradução, letra; erradas sem origem inventada; clara, curta, honesta; não piorou nada; um aluno que não sabe inglês refaria a questão só com os passos antes do último (o campo "alerta" não aparece no site)? Quando a sua letra às cegas for diferente ou a certeza não for alta, diga num campo "gabarito_veredito" se a letra oficial se sustenta.
Confira também os campos que o site mostra e que não foram mudados (inclusive se a "resposta" traduz a alternativa certa): se houver problema, registre com `"fora_das_correcoes": true` e `como_deve_ficar`. Leia a resolução atual na fonte (`app/conteudo-fonte/provas/<prova>/resolucoes-ing.json`), não em `app/public`.
Grave `trabalho/<LOTE>.conferencia.json` (uma entrada por correção, com `como_deve_ficar` quando precisar de ajuste). Problema de dados (transcrição, print) não entra na conferência com `como_deve_ficar`: diga na resposta final.

## LEIGO
Aluno que não sabe inglês (roda sempre em sonnet). `N` é a tentativa (1, 2 ou 3), indicada no pedido.
Leia por inteiro a parte "ALUNO LEIGO" de `instrucoes-agentes.md` e siga-a. NÃO abra nenhum outro arquivo de `trabalho/` além dos dois abaixo (outros trazem respostas). Se ainda não existirem, espere 30 segundos.
Etapa 1: leia só `trabalho/<LOTE>.leigoN-resolucao.json` (a letra está escondida por símbolos [◆1]…[◆5], que NÃO seguem a ordem A–E; a "pegadinha" descreve o ERRO comum, não a resposta) e estude.
Etapa 2: só depois, leia `trabalho/<LOTE>.leigoN-questoes.json` e responda cada questão usando apenas o que a resolução ensinou, sem saber inglês. Escolha a letra e confira que a letra gravada é a da alternativa que você escolheu.
Critério de falha (`falhou: true`): escolher por semelhança de palavras ou por eliminação sem tradução; a resolução mostrar uma letra A–E visível; a alternativa certa aparecer em inglês sem tradução na resolução; ficar em dúvida entre duas letras. Traduzir a alternativa correta antes do último passo NÃO é falha. Um "A", "D" ou "E" que é artigo, conjunção, unidade, sigla ou parte de palavra não é letra vazada.
Grave `trabalho/<LOTE>.leigoN.json`: uma lista JSON, um objeto por questão: `{"id": "...", "letra": "X", "caminho": [{"passo": "...", "de_onde": "passos da resolução"}], "falhou": true/false, "onde_travou": "", "o_que_faltou": "", "faltas": []}`. Em "faltas", só o que faltou naquela questão, específico.
