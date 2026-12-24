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

## Molde pedido por conteúdo (sessão SR-8, 21/12/2026)
Vale para CORRETOR e PROFESSOR NOVO, além das regras acima. O site mostra só `erradas`, `resposta` + `armadilha` e `passos`.
- **Em todos:** comando traduzido (ou explicado, se já vem em português); frase do texto citada literal (maiúsculas, lacunas e aspas do print) e traduzida; alternativa certa citada e traduzida antes do último passo, sem letra; nenhuma letra A–E nos passos antes do último, nem como rótulo; último passo termina em "= alternativa X", com um "porque" que diz algo; "→" só para "vira"; cada alternativa errada traduzida em `erradas`, com o motivo concreto; armadilha com uma letra errada concreta, a que mais atrai; frase não começa por letra solta nem por citação em minúscula; nunca trocar a maiúscula ou a minúscula da prova dentro das aspas para começar a frase: escrever “A alternativa diz “…””; entre aspas só o que está na prova; nada que o texto não diz; nenhuma citação de texto que o aluno não vê; sem presumir gênero; sem repetir em um passo o que outro já disse.
- **I03.2 (conectivos):** mostrar as duas ideias que o conectivo liga e a relação entre elas pelo sentido, não só dar o nome; na primeira vez, dizer o nome da relação em palavras simples (concessão = uma coisa acontece apesar da outra; contraste = as ideias se opõem); se a alternativa traz o nome em inglês (contrast, concession, explanation), traduzir; conectivo de mais de um sentido (while, since, as, yet, still, once): dizer o sentido naquele trecho; se a construção decide (although + oração × despite + nome), mostrar.
- **I01.8 (tirinha, cartum, charge e meme):** um passo diz o que a imagem mostra e o que importa nela (quem está, o que faz, expressão, o que muda de um quadro para o outro), só o que se vê no print, conferido nele; fala ou legenda decisiva citada literal, com quem fala, e traduzida; se há humor, ironia ou crítica, dizer com clareza o que se esperava, o que acontece e por que isso é engraçado ou crítico (jogo de palavras: os dois sentidos da palavra, traduzidos); ligar isso à alternativa certa traduzida. Não atribuir ao autor intenção que o quadrinho não mostra. Se a pergunta é só de vocabulário ou gramática sobre a tirinha, vale o molde do conteúdo dela.
- **I03.1 (referência: it, they, this, which…):** traduzir a palavra perguntada naquele trecho (it = ele/ela, para coisa; they/them/their = eles, delas…; which/that/who = que; one/ones = um deles; the former/the latter = o primeiro/o último); citar e traduzir o trecho de antes (ou de depois), onde está o termo retomado; dar a pista que decide (singular ou plural, pessoa ou coisa, o sentido da frase); fazer o teste da troca: a frase traduzida com o termo no lugar da palavra; dizer por que o nome mais próximo, quando é a pegadinha, não serve. “It” sem referente (it is important to…): dizer que é só sujeito gramatical.
- **I03.8 (classes de palavras: substantivo, adjetivo, pronome, preposição…):** citar e traduzir a frase inteira onde está a palavra; dizer o que ela faz ali (dá nome a algo = substantivo; caracteriza um nome = adjetivo; diz ação ou estado = verbo; diz como, quando ou quanto = advérbio; fica no lugar de um nome = pronome; liga um nome ao resto da frase = preposição) e a pista visível (posição na frase, artigo antes, terminação -ly, -ing, -tion…); explicar o nome da classe em palavras simples, traduzindo o nome em inglês (noun, adjective, adverb…); nunca decidir só pela terminação quando a palavra tem mais de uma classe: mostrar pela frase. Preposição: dizer o sentido naquele trecho e, se for combinação fixa (depend on, good at), dizer que é fixa e traduzir. Questão que compara várias palavras: fazer uma por uma, com tradução.
- **I02.4 (expressões idiomáticas e provérbios):** citar a frase inteira onde está a expressão e traduzi-la pelo sentido; mostrar a tradução ao pé da letra e o sentido real, dizendo qual é qual (“ao pé da letra: … ; quer dizer: …”); apontar no texto a pista que confirma o sentido; se existir expressão equivalente em português, dar (só se for mesmo equivalente); alternativa certa citada e traduzida, ligada ao sentido real; quando a pegadinha é a leitura ao pé da letra, dizer isso. Não inventar origem ou história da expressão. Provérbio: tradução e a situação em que se usa, ligada à do texto.
- **I03.3 (modais e grau de certeza: can, could, may, might, must, should, would…):** citar e traduzir a frase inteira com o modal; dizer o sentido dele NAQUELA frase em palavras simples (habilidade, permissão, possibilidade, obrigação, conselho, dedução, hipótese) e a pista que decide, porque o mesmo modal muda de sentido (can = saber fazer / poder / ser possível; must = ter de / só pode ser); se a questão é de grau de certeza, pôr os modais em ordem, do mais fraco ao mais forte (might / may / could → should → must / will), com tradução; traduzir o nome da classe quando vier em inglês (ability, obligation, advice, likelihood); fazer o teste da troca em português quando a pergunta é de substituição. Modal + have + particípio (should have done): dizer que fala do passado e o que isso quer dizer. Não afirmar regra absoluta que o uso desmente. Na primeira vez em que usar a palavra “modal”, explicar (verbo que acompanha outro e muda o sentido dele: pode, deve, teria de).
- **Termo em negrito ou sublinhado nas alternativas** (“the boldfaced expression”): dizer que só ele conta e qual é o do trecho certo, com tradução; se outra alternativa tem a ideia pedida fora do destaque, explicar por que não serve (P0f5a0592).
- **Armadilha** escrita de modo que não pareça conselho: “Quem marca X se engana: …” ou “O erro é marcar X, …”.
- **Dados que NÃO são problema (não registrar):** `~~texto~~` na transcrição é itálico no site; sublinhado ausente na transcrição, quando o comando fala do termo sublinhado, porque o site abre essa questão na imagem da prova (desde 22/12/2026 vale também para o comando em inglês, “underlined”).
