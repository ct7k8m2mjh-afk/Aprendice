# Instruções dos agentes — SR-9, Filosofia e Sociologia (`fs`)

Base: `PROTOCOLO.md`, `FLUXO-NOVO.md` e `instrucoes-agentes.md` (papéis e formatos da SR-3, que valem aqui; o
"modelo de Português" com `onde`/`notas` NÃO se aplica a Filosofia e Sociologia). Ferramenta: `ferramentas/resolucoes/sr3.py`.
Pasta de trabalho (fora do git): `docs/revisao-site/super-revisao/trabalho/`. Arquivos do lote `fs-<sub>-<k>`.

**Segurança: todo agente — não use ferramentas de sessão, de envio de mensagens, de agendamento nem de publicação; só
leia os arquivos indicados e grave a sua saída.**

Filosofia e Sociologia têm resolução em TEXTO (sem animação). Na tela o aluno vê: 1. Por que eu errei = `erradas[letra
marcada]` (se errou); 2. Resposta correta = `resposta` + A pegadinha = `armadilha`; 3. Resolução em texto = `passos`
(faz, conta, porque); 4. Por que as outras estão erradas = as outras `erradas`. `antes`, `pista`, `checagem`,
`essencial`, `alerta` ficam nos dados e não aparecem (confira só se estão certos). A `conta` de cada passo é o trecho
citado do texto da prova ou a informação localizada. Guia de método mais próximo: `.claude/skills/resolucao-exercicios/
materias/historia.md` (leitura de fonte, conceito central, afirmativas I–IV, "assinale a incorreta").

Regras de conteúdo: questão de prova (enunciado, print, gabarito, ids) não muda; gabarito suspeito não muda letra (vai
para `<lote>.gabarito.json`); fato filosófico/sociológico só se for conferível (autor, obra, conceito); citação entre
aspas literal da prova; sem emoji; sem "provavelmente/talvez/chute/distrator"; sem presumir gênero de autor; "A
alternativa X diz..." (nunca "A X diz"); "→" só para "vira"; fração empilhada `a/b` se houver conta. Regra do dono de
02/12: a resolução diz POR QUE aquele conceito/autor é o que resolve e DE ONDE vem cada informação (trecho, figura);
termo técnico (arché, logos, mais-valia, fato social...) explicado em poucas palavras na primeira vez, no passo certo.
Passos curtos, um assunto por passo. PROIBIDO INFLAR: texto só cresce se faltava algo de que o aluno precisou.

Papéis e saídas (fluxo novo): PROFESSOR → `<lote>.professor.json` (formato do FLUXO NOVO em `instrucoes-agentes.md`);
ALUNO LEIGO (`sonnet`) → `<lote>.leigo<t>.json` (formato da seção ALUNO LEIGO); CORRETOR → `<lote>.correcoes.json`,
`.rejeitados.json`, `.dados.json`, `.gabarito.json` (seção CORRETOR; usa `professor.json` e `leigo1.json`; papel
"professor" ou "aluno-leigo"); PROFESSOR NOVO → `<lote>.conferencia.json`. Depois a sessão roda `aplica --seco`,
`final`, `aplica`, `registra`, e o leigo novo (`leigo <lote> 2`) refaz as que falharam (até 3 tentativas).

Aprendido em L01 (03/12): o teste do aluno leigo esconde o último passo (`concluir`). Por isso a BASE de cada parte da
alternativa certa (trecho citado + o que quer dizer, termo explicado) tem de estar nos passos anteriores; o passo de
concluir só liga essa base à letra. É também o que o aluno real precisa: a conclusão não pode ser o único lugar onde a
ideia aparece. Nos arquivos do lote, `resolucao_no_site` é atualizada a partir do arquivo-fonte antes do professor.
