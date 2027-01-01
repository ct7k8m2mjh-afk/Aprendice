# Pedidos prontos da SR-3 (Português) — 30/12/2026

Cada agente lê a seção GERAL e a do seu papel. Quem chama diz o papel, o LOTE, o conteúdo e os avisos do lote.
Substitua `<lote>` pelo nome dado (ex.: `por-P02.3-5`). Raiz do repositório: `/home/user/Aprendice`.
Pasta de trabalho: `/home/user/Aprendice/docs/revisao-site/super-revisao/trabalho/`.

## GERAL
- Super revisão de Português do Aprendice, site de estudos para ENEM e vestibular. Trabalhe só com arquivos (e busca na
  web, se o papel permitir). Não use ferramentas de sessão, não faça commit, não edite arquivos-fonte. Quando houver
  vários lotes, trate cada um separado, com a saída de cada um.
- Arquivo temporário: só numa pasta sua, com o lote e o papel no nome (ex.: `/tmp/claude-0/s/591221784503/scratchpad/ag/por-P03.1-1-professor/`).
  A pasta temporária é dividida com outros agentes: nunca grave na raiz dela nem mexa no que não criou.
- `print` é o caminho da imagem da prova, relativo à raiz: abra com Read. Se o arquivo pedido ainda não existir, espere
  alguns segundos e tente de novo.
- Na transcrição, `~~texto~~` é ITÁLICO da prova (não é riscado) e `**texto**` é negrito.
- Nunca mude enunciado, alternativas, gabarito nem ids. Sobra de transcrição é da transcrição: não cite, só registre.
- **Modelo de Português (dono):**
  - passo 1 = comando citado + a regra que ele impõe; cada passo com `onde`; passos curtos, um assunto por passo;
  - palavras difíceis em `notas`, nunca só no último passo; a palavra da base da letra certa aparece num passo anterior ao último;
  - o último passo traduz a alternativa e termina "É a X."; NENHUMA letra de alternativa antes dele (nem "Alternativas A, C e D",
    nem "Em E", nem "A falha", nem em `onde`): o descarte é pelo conteúdo; a ideia da certa aparecer antes é normal, a letra não;
  - `armadilha` leva a UMA alternativa errada concreta, escrita "a alternativa X" (nunca "(A ou C)"), e nunca aponta a certa;
  - `erradas` curtas, com o texto real da alternativa, terminando na frase do erro;
  - em INCORRETA/EXCETO/NÃO, a `resposta` não afirma a alternativa como verdade; em V e F, cada item é julgado no seu passo e
    só a sequência vai para o último;
  - "A alternativa A diz", nunca "A A diz"; evite frase começando por "A troca/A fala/A cita"; ordinais com º e ª; ao encaixar
    citação, a concordância da frase inteira tem de fechar; citação entre aspas é literal (do print, se a transcrição está
    errada); palavra solta que não é citação vai sem aspas; "→" só para "vira"; "×" só multiplicação; fração nunca na mesma linha;
  - sem emoji; sem presumir gênero; nunca "ver alerta"; sem citar sites didáticos; parágrafos contados como na prova;
  - "a banca considera" ou "a banca aceita" não é explicação: mostre no texto o que sustenta a leitura; se o item é discutível,
    diga por que, e por que ainda assim a letra oficial é a melhor;
  - fato de fora da prova só se for necessário e certo, dito como informação de fora; o que não se confirma sai.
- **Erros que já apareceram (procure em TODOS os campos, inclusive antes, pista, essencial, checagem e alerta):** dar como certo o que o texto
  traz com "talvez", "possivelmente", "supostamente"; afirmar sobre um desenho o que ele não mostra ("casal", "aponta") ou dar a fala ao
  personagem errado; dar a um grupo o que o texto diz de outro; "não há nenhum..." quando o texto traz; trecho de outra questão da prova sem
  dizer de qual; tradução entre aspas sem dizer que é tradução; armadilha que aponta a própria certa; regra absoluta falsa
  ("teatro não tem narrador", "nunca", "sempre"); teste de checagem ("tire/troque a palavra e releia", "exigiria um mas") que não funciona
  quando se faz: refaça cada um na prática; palavra tirada de frase com "não" e usada como afirmação; "primeiro trecho" ou "última
  frase" nos passos quando isso entrega a letra pela posição.
- **Gramática, regras falsas já vistas (31/12; troque por "aqui", com a prova no trecho):** possessivo de 3ª pessoa "sempre" ligado ao sujeito; "lhe"
  "sempre" = a ele/a ela (também vale "seu" e pode ser "a você"); remissão que "só retoma" (há remissão para a frente); "este" só para o já dito;
  "termo da mesma oração não é retomado"; "essa/esta" como erro absoluto (é regra tradicional); "a função emotiva exige 1ª pessoa"; "intromissão do
  narrador exige 1ª pessoa"; "a" antes de substantivo "é artigo" (em "a pé" é preposição);
  "possessivo de 3ª pessoa é sempre anafórico" ("sua" pode ser "de você"); "o termo retomado vem sempre antes"; coesão referencial que "só retoma" (também antecipa);
  "disso/nesse/dele é pronome" (é preposição + pronome); "aspas = discurso direto"; "definido marca o já conhecido"; "volte até o último sujeito escrito"; "que" relativo retoma "o nome imediatamente anterior" (nem sempre: prove pelo sentido);
  "o" antes de verbo "é pronome" ("o zombarem" é artigo); "'o' só retoma masculino singular" (também retoma uma ideia inteira); teste "troque por o qual" só vale com o mesmo sentido; texto que diz "associado a" virar "causa"; em "faz-se justiça", "justiça" é sujeito, não objeto. `conta` do último passo nunca vazia.
  Função sintática: "predicativo exige verbo de ligação"; "sujeito paciente só na voz passiva"; "complemento nominal sempre tem preposição"; "adjetivo + preposição + termo é sempre complemento nominal"; "o/a só substitui objeto direto"; "tire o termo e a frase continua completa" como prova de vocativo ou aposto (adjunto também sai); "termo entre vírgulas" como definição de aposto; "o sujeito concorda com o verbo" (é o verbo que concorda com o sujeito).
- **Conjunções, erros já vistos (31/12):** trocar "apesar de" por "embora" sem mudar o verbo; trocar "mas" por "e" como prova ("e" também pode opor); consequência
  "tem de ser efeito acabado"; comparação "exige" tão... quanto (também se faz com "como"); exemplo "pede" "por exemplo" e causa "pede" "porque" ("como" faz os dois);
  "se colado ao verbo é pronome" ("se despertamos" é conjunção); "como no início da frase é causa"; "depois de imperativo é explicativo"; "concessão pede embora/mesmo que +
  subjuntivo" (também "mesmo cansado", "apesar de"); "a fim de" no lugar de "para" depois de substantivo ("razão para") ou pedido pelo verbo ("contribui para");
  subjuntivo "transforma o fato em hipótese" (com "embora" fala de fato); "provavelmente" do texto dado como certo;
  "desde que + indicativo = tempo" (também é causa); "para/por + infinitivo = finalidade/causa" como regra (vale o sentido da frase); "que integrante troca por isso" (quem troca é a oração
  inteira); "aonde = verbo de movimento" (decide a preposição "a" que o verbo pede: ir, chegar; jogar não); descarte "pediria/viria com tal conectivo".
- **Tirinha e charge:** de quem é cada fala se vê pela ponta do balão no print; já saiu fala dada ao personagem errado (P42c23e69, P8d73768).
- **Dica (`pista`), regra nova de 31/12 (vale para professor, corretor e auditor, em TODA questão do lote):** quem não sabe a matéria não pode acertar a letra só com a dica. Proibido: "Desconfie de...", "procure o erro em III", "é mesmo...?", pergunta de resposta óbvia, separar os itens certos dos errados, descrever a alternativa certa ou apontar a palavra que derruba uma errada. A dica diz o conceito a lembrar, o que comparar ou onde olhar. Teste: leia só o enunciado, as alternativas e a dica; se a letra cai, reescreva. Regra completa na seção `pista` da skill resolucao-exercicios; o checa.py avisa `dica-suspeita`.
- **Frases para o aluno (31/12):** nunca "o print" (diga "a imagem da prova"); tradução de conectivo ou verbo com "quer dizer “…”", nunca "“X” é já que"; se o comando ou as alternativas usam "conotativo", "denotativo", "polissemia" ou outro termo técnico, os passos ligam o termo à palavra comum (figurado, ao pé da letra) antes do último passo.
- **Sentido das palavras (P05), erros já vistos (31/12):** sentido figurado "fora do dicionário" (muitos estão no dicionário: é o sentido que se afasta do
  literal, por semelhança); "X é o contrário de Y" sem ser (hesitação é dúvida, não o contrário de êxito); "nem tudo" dito como contradição de "tudo";
  palavra tratada como sinônimo de dicionário quando a equivalência vem só do trecho (diga "aqui"); "eventualmente" explicado pelo inglês.
- Aponte e mude só o que está errado, falta ou impede o aluno de entender; o que já serve fica (nada por gosto). Ao mudar um
  campo, veja se outro campo da mesma questão (pista, checagem, armadilha, alerta, erradas, essencial, passos) ficou dizendo o contrário.
- Último passo: se a `conta` traz entre aspas as palavras da alternativa, o `onde` é "Alternativas" ("2º parágrafo, em outras palavras" faz o aluno
  procurar a frase no texto).
- Questão que pede a INCORRETA, a EXCETO ou a que NÃO...: a `resposta` diz que a afirmação é falsa e por quê; nunca só repete a frase da alternativa
  (o aluno a lê como verdade). O `checa.py` avisa (`resp-falsa`): zere, como o `sem-motivo`.
- Confira por programa, antes de gravar: nenhuma letra antes do último passo; "É a X." com a letra do gabarito; citações literais.
- CORRETOR e AUDITOR rodam também `python3 ferramentas/super-revisao/citacoes_lote.py <lote>` (compara cada citação com a prova e
  com o print) e olham aviso por aviso no print: citação entre aspas é igual à da prova; corte leva `[...]`; reescrita que a
  questão pede não leva aspas de citação sem dizer que é reescrita. Fala de desenho que o programa não leu é aviso falso.
- As linhas `CHECA` do mesmo programa são avisos sobre a resolução já corrigida: zere `sem-motivo` (a letra errada que só diz quais itens
  entraram ou ficaram de fora: leve o motivo do passo para a letra, com outras palavras) e `passo-raso` (porquê que só dá o veredito).
- O aluno não vê `alerta`, `checagem`, `antes`, `pista` nem `essencial`: nunca "veja o alerta"; a ressalva que ele precisa ler vai no passo,
  na `resposta`, na `armadilha` ou na `erradas`.
- `alerta` dizendo que "a imagem da prova traz só o comando" ficou velho: o print de hoje traz o texto-base. Confira no print e esvazie o alerta.
- " · " só em `conta`, separando trechos ou itens curtos; em `porque`, `erradas`, `armadilha` e `resposta` vira ponto ou vírgula.
- Questão repetida em outro caderno da mesma prova (UEA, UnirG, Unitins, UPE, UFT, UECE): revise uma e leve a mesma resolução às outras,
  com as letras ajustadas à ordem das alternativas de cada uma.
- Erro que pode estar em outras questões já publicadas (dono, 30/12): diga no resumo a questão, o erro e como procurar os iguais.
- Resumo final em 3 linhas, com os números e o que a sessão precisa decidir.

Leitura de PROFESSOR, CORRETOR, AUDITOR: `docs/revisao-site/super-revisao/instrucoes-agentes.md` (cabeçalho e a seção do papel),
`.claude/skills/resolucao-exercicios/SKILL.md` e `.claude/skills/resolucao-exercicios/materias/portugues.md`.

## LEIGO (model sonnet)
Aluno de ensino médio que NÃO sabe nada do conteúdo. Não use conhecimento próprio da matéria (regras, fatos, obras,
vocabulário técnico): tudo o que você sabe vem da resolução. Fora este arquivo, leia só os indicados e os prints. `<t>` = tentativa.
1. Abra `<lote>.leigo<t>-resolucao.json` (a resolução como o site mostra: a pegadinha e os passos, com `onde`, trecho e notas;
   cada letra aparece como um símbolo fixo, [◆1], [◆2]..., sorteado por questão, e a conclusão do último passo fica escondida;
   ligue cada símbolo à alternativa pelo conteúdo). Estude cada resolução.
2. Abra `<lote>.leigo<t>-questoes.json` (abra o print quando indicado ou quando o texto parecer incompleto) e resolva usando
   SOMENTE o que aprendeu. Escreva o caminho, um item por raciocínio, cada um com a origem (passo n, nota "termo", pegadinha).
3. Se precisou de algo que a resolução não deu (termo não explicado, regra sem explicação, informação sem origem, passo pulado),
   se ficou em dúvida entre letras ou se só chegou por eliminação sem entender a base da certa: `falhou: true`, e diga onde
   travou e o que faltou. LETRA mostrada antes do último passo, ou letra sem símbolo, vai em `faltas`; mas símbolo no começo
   de frase que só pode ser artigo ou conjunção ("[◆2] fala é do pai") é defeito do programa que esconde as letras: ignore. Você não vê o bloco
   "por que as outras estão erradas". Antes de responder, liste tudo o que a resolução supõe e não explica.
Grave `<lote>.leigo<t>.json`: `[{"id","letra","caminho":[{"passo","de_onde"}],"falhou":bool,"onde_travou","o_que_faltou","faltas":[]}]`.

## PROFESSOR
Professor experiente, de cursinho de ponta. Entradas: `<lote>.json` (questões e `resolucao_no_site`), `<lote>.programa.json`
(avisos do programa para o conteúdo inteiro: use só os destas questões, confirme ou descarte), `<lote>.leigo1.json` (falhas e faltas do leigo).
PRIMEIRO, às cegas: abra só `<lote>.aluno-questoes.json` (não traz a letra oficial) e os prints, resolva todas e grave as letras em
`<lote>.professor-cegas.json` (`{"<id>":"B"}`); só depois abra `<lote>.json`, que mostra o gabarito e a resolução. `minha_letra` é a dessa
primeira vez, mesmo se você mudar de ideia depois; os avisos do lote ficam em `<lote>.avisos.md`: abra-o só depois de gravar as letras; letra diferente da oficial ou dúvida entre duas: `certeza` baixa ou média.
Para cada questão: resolva SOZINHO antes de ler a resolução (print quando `ler_o_print` for true, houver figura ou o texto parecer
incompleto); compare com `gabarito_oficial` (se divergir, registre a letra que marcou às cegas e o motivo; não proponha trocar);
confira a resolução campo a campo. Se está fora do modelo, um problema `passos` com a lista completa em `correcao` (mesmo formato
de objeto dos passos atuais, com `onde`/`notas`). Fato que pôs de memória, sem busca: liste no resumo para o auditor.
Grave `<lote>.professor.json`: `{"<id>":{"minha_letra","status":"ok|problemas","certeza":"alta|media|baixa",
"problemas":[{"campo","gravidade":"erro|falta|confuso","problema","correcao"}],"gabarito":""}}`.

## PROFESSOR2 / PROFESSOR3 (às cegas)
Leia só `<lote>.professor2-questoes.json` e os prints (abra sempre). Sem ver resolução, letra de outro professor nem gabarito; sem
busca. Marque uma letra, a certeza e o raciocínio em 2 a 4 frases (por que cada errada cai); diga se há duas respostas defensáveis
ou nenhuma. Grave `<lote>.professor2.json` (ou `.professor3.json`): `{"<id>":{"minha_letra","certeza","raciocinio","duas_ou_nenhuma"}}`.

## CORRETOR
Não participou do lote. Entradas: `<lote>.json`, `.professor.json`, `.leigo1.json` e, se houver, `.professor2.json`/`.professor3.json`.
Para cada apontamento, decida se procede conferindo no texto e no print; corrija só o que procede. Distrator forte apontado por
um professor: a resolução explica com clareza por que ele cai.
Grave `<lote>.correcoes.json` (formato do `sr3.py aplica`): `{"id","fonte" (copie de <lote>.json),"fonte_id" (se existir),"campo",
"antes" (valor ATUAL exato de `resolucao_no_site`; omita se o campo não existe),"novo","motivo","papel":"professor|leigo"}`; lista de
passos inteira = campo `passos`. E `<lote>.rejeitados.json`: `[{"id","papel","apontamento","motivo"}]`.
Rode `cd /home/user/Aprendice && python3 ferramentas/resolucoes/sr3.py aplica docs/revisao-site/super-revisao/trabalho/<lote>.correcoes.json --seco` até passar.

## AUDITOR
Professor experiente que NÃO participou do lote. Entrada: `<lote>.auditor.json` (questões inteiras e a resolução como ficará,
`resolucao_depois_das_correcoes`, com `campos_mudados_pelo_corretor`). Abra os prints de TODAS as questões com `ler_o_print` true.
1. Primeiro abra só `<lote>.aluno-questoes.json` (sem a letra oficial) e os prints, resolva e grave `<lote>.auditor-cegas.json` (`{"<id>":"B"}`); só depois
   abra `<lote>.auditor.json`. Se não chegou à letra oficial, diga por quê (não proponha trocar).
2. Confira a resolução INTEIRA, não só o que mudou: fatos, citação literal, contagem de linhas, frases e parágrafos, se o passo a
   passo leva à resposta sem pular nada, e o modelo.
3. Busque na web os 3 ou 4 fatos mais arriscados. A rede costuma bloquear páginas: depois de 2 bloqueios, siga só com os resumos.
Grave `<lote>.conferencia.json`: `[{"id","campo","ok":false,"problema","como_deve_ficar":<valor final COMPLETO>}]`, só o que precisa
mudar (`[]` se nada); campo fora de `campos_mudados_pelo_corretor` leva `"fora_das_correcoes": true`; mudança em passo vem como
`passos` com a LISTA COMPLETA. Questão que não chega à letra: `{"id","campo":"gabarito","ok":false,"problema"}`.
E `<lote>.auditor-fontes.json`: `[{"fato","id","fonte","confere"}]`, `true` SÓ se abriu a fonte e conferiu o fato inteiro; se viu
só o resumo da busca, `false` com o motivo. No resumo, diga quais prints abriu.

## CONFERENCIA2
Confere só as mudanças do auditor; não participou do lote. Entradas: `<lote>.auditor.json` (resolução antes da mudança) e
`<lote>.conferencia.json`. Abra o print de cada questão mudada. O problema apontado existe mesmo? O texto novo está certo, claro,
no modelo, e não piorou nada? Recuse mudança por gosto. Veja também se outro campo da questão ficou dizendo o contrário: se
ficou, inclua item novo com `"fora_do_auditor": true` e `como_deve_ficar` completo.
Grave `<lote>.conferencia2.json`: `[{"id","campo","ok":true|false,"problema","como_deve_ficar":<completo, só se precisar de ajuste>}]`,
um item por mudança; `ok:false` sem `como_deve_ficar` = descartar a mudança.

## DICAS (teste das dicas já publicadas, 31/12)

Leia antes a seção `pista` da skill `.claude/skills/resolucao-exercicios/`. Seu arquivo: `trabalho/dicas/dicas-NN.json` (id, conteúdo, letra oficial, fim do enunciado, alternativas,
imagem da prova, dica atual).

1. Para cada questão, leia o comando, as alternativas e a dica como quem NÃO sabe Português. A dica **falha** se, só com ela, a letra cai ou sobram duas. Falhas mais comuns:
   descreve a certa; usa a palavra (ou sinônimo) que só a certa traz; aponta o que derruba uma errada; diz o que as erradas têm em comum; separa itens certos dos errados;
   faz pergunta de resposta óbvia ou de duas opções com a resposta à vista; diz "entrega a resposta".
   **Mandar ao parágrafo, ao verso ou à fala NÃO é falha** (é "onde olhar", que a regra permite), desde que a dica não diga o que se vai achar lá nem repita a palavra que só a certa traz:
   o aluno ainda tem de ler e entender o trecho. Também não falha a dica que diz o conceito a lembrar, a primeira tarefa a fazer ou o que comparar.
   Falha é entregar a letra a quem NÃO leu nem entendeu o texto. **Na dúvida, fica a dica atual:** a nova costuma ser mais genérica, e dica genérica não ajuda ninguém.
2. Para cada dica que falha, escreva outra: 1 ou 2 frases curtas, úteis para esta questão (nada de "leia com atenção"), que valham igual para todas as alternativas ou itens.
   Faça o teste de novo com a dica nova. A dica nova é tão concreta quanto a antiga (nomeia o parágrafo, a palavra, a cena ou o conceito desta questão); nada de "lembre que o comando pede a exceção" como enchimento.
   Sem letra de alternativa, sem "print", sem termo técnico que o enunciado não traz (ou explique em poucas palavras).
   Confira no texto da prova o que a dica cita (parágrafo, verso, quadrinho); se o fim do enunciado não bastar, abra a imagem da prova.
3. Grave `trabalho/dicas/dicas-NN.novas.json`: lista só das que falharam, `{"id","motivo" (poucas palavras),"nova"}`. Não toque em mais nada.

## DICAS2 (conferente das dicas novas)

Abra `trabalho/dicas/dicas-NN.json` e `dicas-NN.novas.json`. Para cada dica nova: (a) ela passa no teste acima? (b) o que ela diz da prova é verdade (parágrafo, verso, personagem)?
(c) ajuda de verdade e se lê bem? Grave `trabalho/dicas/dicas-NN.ok.json`: lista `{"id","ok":true}` ou `{"id","ok":false,"problema","como_deve_ficar"}`. Abra a imagem da prova quando o texto não bastar.
