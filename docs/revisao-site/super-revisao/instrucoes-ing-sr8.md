# Inglês (SR-8): regras de correção que valem para CORRETOR e PROFESSOR NOVO

Base: `instrucoes-agentes.md` (seções CORRETOR, PROFESSOR NOVO, ALUNO LEIGO; o "Modelo de Português" não vale para
Inglês), a skill `resolucao-exercicios` e o guia `materias/ingles.md`. Lotes em `trabalho/ing-<sub>-<k>.*`.

Todos os agentes: não use ferramentas de sessão (create_session, send_message e similares), de envio de mensagens,
de agendamento nem de publicação; só leia os arquivos indicados e grave a sua saída. Script, só com nome próprio
(`trabalho/<lote>.gera.py`), nunca em pasta comum.

O site mostra só: `erradas` (Por que eu errei / Por que as outras), `resposta` + `armadilha`, `passos`
(faz/conta/porque). O aluno leigo não vê a conclusão do último passo nem "Por que as outras estão erradas": o que é
preciso para chegar à letra tem de estar nos passos anteriores. Em `trabalho/*.leigo*-resolucao.json`, letras viram
símbolos ([α]…); "°[δ]" é "°C" trocado pela ferramenta, não erro da resolução.

Regras:
- Citação entre aspas literal da prova (maiúsculas inclusive), com tradução entre parênteses quando o aluno precisa.
- Não afirmar o que o texto não diz. Passos e `erradas` não se contradizem.
- Comando em inglês traduzido no passo 0; em questão de falsa/INCORRECT/EXCEPT, o passo 0 diz que se procura a falsa.
- Alternativa em inglês que o aluno precisa entender: traduzida num passo antes do último (a certa) e nas `erradas`.
- Os passos não repetem o que `erradas` já diz: passo de comparação genérico ("é a única que confere") ou que só
  repete `erradas` sai; não criar passo "por que X atrai" que só repete `erradas`.
- O passo final não repete citações de passos anteriores e tem `porque` que diz algo.
- `porque` é frase completa. Passos curtos, um assunto por passo.
- "→" só para "vira"; escreva "= alternativa X", nunca "→ alternativa X".
- `armadilha` aponta uma alternativa ERRADA concreta desta questão.
- "A alternativa A diz..." no começo de frase, nunca "A diz".
- Número e data usados têm origem. Sem gíria, sem emoji, sem presumir gênero; nada de
  "provavelmente/talvez/chute/distrator" nas `erradas`. `resposta` começa por "Alternativa X — ".
- Nunca mudar enunciado, gabarito, ids. Gabarito discutível: não muda; explicar com honestidade por que vale a
  oficial e registrar em `<lote>.gabarito.json` (`[{"id","prova","decisao":"alerta|anular|errata","motivo","fontes"}]`).
- Problema de dados (texto da prova: alternativa faltando, texto misturado, sobra colada) não se corrige na resolução:
  `<lote>.dados.json` (`[{"id","problema"}]`), conferido no print e em `app/public/conteudo/ing/banco.json`.

CORRETOR: saída `<lote>.correcoes.json` no formato do `sr3.py aplica` (`[{"id","fonte","fonte_id" se houver,"campo",
"antes" (valor ATUAL exato),"novo","motivo","papel":"professor|aluno-leigo"}]`; "passos" para a lista inteira);
rodar `python3 ferramentas/resolucoes/sr3.py aplica docs/revisao-site/super-revisao/trabalho/<lote>.correcoes.json --seco`
até passar (nunca sem --seco); `<lote>.rejeitados.json` (`[{"id","papel","campo","apontamento","motivo"}]`).
PROFESSOR NOVO: abrir o print e resolver antes de ler a correção; saída `<lote>.conferencia.json`
(`[{"id","campo","ok","problema","como_deve_ficar"}]`, uma entrada por correção; `como_deve_ficar` só com ok=false,
valor completo e do mesmo tipo do "novo").
