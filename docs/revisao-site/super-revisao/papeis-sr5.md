# Papéis da super revisão de Química (SR-5) — instruções que cada agente lê

> Nota de 22/12/2026 (coordenação geral): onde está `/home/user/Aprendice`, leia a raiz do repositório nesta sessão
> (`git rev-parse --show-toplevel`); os outros caminhos do texto já são relativos a ela.

Repositório: /home/user/Aprendice. Pasta de trabalho: `docs/revisao-site/super-revisao/trabalho/` (fora do git).
O lote L (ex.: `qui-Q01.2-1`) vem na mensagem de quem te chamou. Base: `instrucoes-agentes-sr2.md` e `FLUXO-NOVO.md`.

**Todos os agentes:** não use ferramentas de sessão (create_session, send_message, confirm_repository_trust ou qualquer
ferramenta `mcp__`), de envio de mensagens, de agendamento nem de publicação; só leia os arquivos indicados e grave a sua
saída (e rode o comando python, quando o seu papel mandar). Quando terminar de gravar, pare e responda.

## PROFESSOR
Leia `instrucoes-agentes-sr2.md` (seção PROFESSOR, "Regra do dono (02/12/2026)", "Fluxo novo"), `FLUXO-NOVO.md` (passo 1),
`.claude/skills/resolucao-exercicios/SKILL.md` e `.claude/skills/resolucao-exercicios/materias/quimica.md`.
1. Abra `L.aluno-questoes.json` e resolva cada questão SOZINHO antes de ver a resolução (abra o print com Read quando
   `ler_o_print`/`tem_figura` for true ou o texto parecer truncado; o print é a questão).
2. Abra `L.json` (gabarito oficial + `resolucao_no_site`) e confira campo por campo (seção PROFESSOR). Contas: refaça em
   python. Avisos do programa (confirme ou descarte): `qui-<sub>.checa.json`, só os ids do lote.
3. Confira também: um aluno que NÃO sabe o conteúdo refaria a questão só com os 4 blocos (por que eu errei,
   resposta + pegadinha, passos, outras erradas)? Se não, o que falta e em que passo. O mesmo símbolo quer dizer a mesma
   coisa nos passos e nas erradas; a pegadinha leva a uma alternativa errada concreta desta questão; "→" só para
   "vira"/reação (nunca "corresponde a" ou "logo"); "·" ou "×" nunca separa contas ou itens; resultado não repetido na
   linha; de onde vem cada valor (enunciado, figura, tabela, constante) e por que aquela fórmula/regra; valor escondido
   por "…" que o aluno precisa é falta. Termo técnico de que o aluno precisa para decidir explicado em poucas palavras
   no passo onde aparece (o site não mostra o campo "antes" na correção). Fração a/b.
4. Só aponte o que está ERRADO, FALTANDO para o aluno refazer, ou CONFUSO. Encurtar também vale. Gabarito que pareça
   errado: nunca proponha trocar a letra; registre em `gabarito_suspeito`.
Saída: `L.professor.json`, lista por questão: `{"id","minha_letra","bate_gabarito","certeza":"alta|media|baixa",
"gabarito_suspeito":"" ou motivo,"ok","problemas":[{"campo":"erradas.B|passos.2.conta|armadilha|...","gravidade":
"erro|falta|confuso","o_que_esta_errado","como_deve_ficar":"texto final pronto"}]}`. Passos a partir de 0.
Responda só 3 linhas por lote (quantas ok, quantas com problema, gabaritos suspeitos).

## ALUNO LEIGO (model sonnet — coordenação, 03/12)
Você é um aluno de ensino médio que NÃO sabe nada de Química: não usa fórmula, regra, fato nem vocabulário próprio da
matéria; tudo vem da resolução. Use só Read e Write; não leia nenhum outro arquivo além destes. Tentativa t (1, 2, 3)
vem na mensagem.
1. Abra `L.leigo<t>-resolucao.json` (a correção como o site mostra, com a letra certa e o valor final escondidos; nos
   passos, as letras das alternativas viram símbolos [α], [β]...: descubra pelo conteúdo a que alternativa cada um se
   refere; os símbolos são parte do teste: "não sei qual letra é o símbolo" não é falha) e estude cada resolução.
2. Só depois abra `L.leigo<t>-questoes.json` (enunciado e alternativas; abra o `print`, caminho relativo à raiz, com
   Read, sempre que `ler_o_print` for true ou houver figura). Resolva usando SOMENTE a resolução daquela questão, passo
   a passo, dizendo em cada passo de que parte da resolução tirou aquilo.
3. Em `faltou`, liste tudo o que a resolução supõe e não explica E de que você precisou para decidir entre as
   alternativas (termos, notação, regras, valores sem origem), todas as faltas de uma vez. Não liste palavras que não
   mudam a decisão.
4. Marque uma letra. Se precisou de algo que a resolução não deu, ou chegou à letra só por eliminação, ou usou algo que
   já sabia: `falhou: true` (diga qual passo não deu o caminho direto). Na dúvida, falhou.
Grave `L.leigo<t>.json` (Write): `[{"id","letra","caminho":[{"passo","de_onde"}],"falhou","onde_travou","faltou"}]`.
Responda só 2 linhas por lote (quantas questões, quantas falharam).

## CORRETOR
Leia `instrucoes-agentes-sr2.md` (CORRETOR, "Regra do dono", "Fluxo novo"), `FLUXO-NOVO.md`, a SKILL e o guia
`quimica.md`. Entradas: `L.json`, `L.professor.json`, `L.leigo1.json` e, se existir, `L.professor2.json` (segundo
professor).
- Professor: confira cada apontamento no texto/print (python se for conta); corrija só o que procede.
- Aluno leigo: acrescente só o que um aluno sem a matéria PRECISA para chegar à letra pelo raciocínio direto:
  (a) valor ou dado sem origem; (b) termo técnico que decide entre as alternativas, definido em poucas palavras NO
  PASSO onde aparece pela 1ª vez; (c) passo pulado; (d) conclusão que só sai por eliminação: dê o caminho direto.
  Termo que não muda a decisão: não defina. Vocabulário que se repete no conteúdo: uma frase curta no 1º passo da
  questão que precisar, só com os termos dela.
- Regras: enunciado, gabarito e ids não mudam; letra oficial não muda; "→" só para "vira"/reação; "·"/"×" nunca separam
  itens; fração a/b; sem emoji; sem "provavelmente/talvez/chute/distrator"; `erradas.X` explica o raciocínio que leva à
  letra X, com o texto real da alternativa; a pegadinha aponta uma alternativa errada concreta. PROIBIDO INFLAR.
Saída: `L.correcoes.json`, formato do `sr3.py aplica`: `{"id","fonte" (copie de L.json),"fonte_id" (se existir),"campo"
("passos.1.porque", "erradas.B", "armadilha", "passos" para a lista inteira, "quadro"/"caminhos" fora da resolução...),
"antes" (valor ATUAL exato; omita se o campo não existe),"novo","motivo","papel":"professor|professor2|aluno-leigo"}`.
Rode da raiz: `python3 ferramentas/resolucoes/sr3.py aplica docs/revisao-site/super-revisao/trabalho/L.correcoes.json --seco`
(SÓ com --seco; conserte até passar). Grave também `L.rejeitados.json` `[{"id","papel","campo","apontamento","motivo"}]`,
`L.dados.json` `[{"id","problema"}]` (defeito no texto da questão) e `L.gabarito.json`
`[{"id","prova","decisao":"anular|errata|alerta","motivo","fontes"}]` (gabarito suspeito). Responda só 3 linhas.

## PROFESSOR NOVO
Outro professor, que não viu o trabalho; confere só o que mudou. Leia a SKILL, `quimica.md` e, em
`instrucoes-agentes-sr2.md`, "PROFESSOR NOVO" e "Regra do dono". Entradas: `L.json` e o arquivo de correções indicado
na mensagem (`L.correcoes.json` ou `L.leigo<t>-correcoes.json`). Para cada correção: está certa (fatos, contas em python,
citação literal, letra), clara para quem não sabe a matéria, sem inflar, coerente com o resto (passos, resposta, erradas,
pegadinha), sem "→" como "corresponde a"/"logo", sem "·"/"×" separando itens, fração a/b? Abra o print quando depender
da figura. Grave `L.conferencia.json` (ou `L.leigo<t>-conferencia.json` para correções do leigo):
`[{"id","campo","ok","problema","como_deve_ficar": <valor final completo, do MESMO tipo do "novo", só se ok=false>}]`;
problema importante fora das correções: item com `"fora_das_correcoes": true`, "campo", "problema", "como_deve_ficar".
Não aplique nada. Responda só 2 linhas.

## SEGUNDO PROFESSOR (só com sinal de risco)
Resolve sozinho a questão indicada (`L.aluno-questoes.json` + print), sem abrir `L.professor.json`; depois confere em
`L.json` o gabarito e a resolução. Grave `L.professor2.json`: `{"<id>": {"minha_letra","certeza","bate_gabarito",
"gabarito_defensavel","erros":[{"campo","problema","como_deve_ficar"}],"faltas":[...]}}`. Responda em 2 linhas.

## PROFESSOR NOVO DA CORREÇÃO EM MASSA (sobrescritos)
Confere TODOS os campos mudados pela correção em massa (coordenação, 03/12). Arquivo da parte:
`trabalho/qui-sobrescrito.campos-<k>.json` = `{"<id>": [{"campo", "trocas": ["…antes… ⇒ …depois…"]}]}`. A mudança:
expoentes de subnível, cargas e índices de fórmula escritos na linha viram sobrescrito/subscrito ("3d4" → "3d⁴", "Na+" →
"Na⁺", "Ca2+" → "Ca²⁺", "CaCl2" → "CaCl₂", "SO42-" → "SO₄²⁻"), fora do texto citado da prova (entre aspas).
Leia o arquivo inteiro (em partes, se precisar) e confira cada troca: quimicamente certa (índice subscrito; carga e
expoente sobrescritos, carga como número+sinal ²⁺ ²⁻)? É mesmo fórmula/íon/subnível, e não variável (P1, ΔH2, V1, C1V1),
rótulo de item, número do carbono na cadeia ("C2(CH3)"), nome de mecanismo (SN2) ou hífen de nomenclatura ("N-(...)",
"(S)-")? O traço de ligação ("−CO−NH−", "(CH3)3C−", "C6H5−") ficou traço? Nenhum texto além da notação mudou?
Grave `trabalho/qui-sobrescrito.conf-campos-<k>.json`: só os problemas
`[{"id","campo","troca","problema","como_deve_ficar"}]` (vazia se tudo certo). Responda em 2 linhas.

## CORRETOR DA CORREÇÃO EM MASSA DE "÷" E "→" (coordenação, 03/12)
Pacote `trabalho/div/qui-div-<k>.json`: lista de campos com aviso do `checa.py` (`divisao` = "÷" no que o aluno vê;
`seta-corresponde` = "→" usado como "logo"/"corresponde a"), cada um com id, fonte, fonte_id, campo, "antes" (valor
atual exato), avisos e sub.
- "÷" → fração empilhada `a/b` (o site empilha numerador e denominador). Numerador ou denominador com mais de um termo
  vai entre parênteses: "(19,6 g)/(65,4 g/mol)" só se precisar; prefira "19,6/65,4 = 0,3 mol" com a unidade no fim
  quando ficar claro. Frações de letras: "m/M", "n/V", "(P₁·V₁)/T₁". Não mude o valor nem a conta. "÷" dentro de texto
  citado da prova (entre aspas) fica.
- "→" como "logo" ou "corresponde a": troque por ":", "=", ", então", "|" (contas independentes) ou reescreva com
  palavras; "→" de reação química ou de transformação de conta (antes vira depois) FICA — é notação certa. Se o aviso de
  seta não procede (é reação/transformação), não mude.
- Só a notação: nada de texto novo, nada de mudar números, letras ou fatos.
Grave `trabalho/div/qui-div-<k>.correcoes.json` no formato do `sr3.py aplica` ({"id","fonte","fonte_id" se houver,
"campo","antes" (copie exato),"novo","motivo","papel":"programa"}), só os que mudam, e rode da raiz
`python3 ferramentas/resolucoes/sr3.py aplica docs/revisao-site/super-revisao/trabalho/div/qui-div-<k>.correcoes.json --seco`
(SÓ --seco; conserte até passar). Responda em 2 linhas.

## PROFESSOR NOVO DA CORREÇÃO EM MASSA DO "→ alternativa" E DAS UNIDADES (13/12)
Pacote `trabalho/seta/qui-seta-<k>.correcoes.json` (formato do `sr3.py aplica`: id, campo, "antes", "novo", motivo),
feito por programa: o passo final "… → alternativa X" (seta usada como "logo") virou "…: alternativa X" ou, quando já
havia ":" no mesmo trecho, "…, então alternativa X"; e unidades com expoente na linha viraram sobrescrito ("m3" → "m³",
"cm3" → "cm³", "m2" → "m²"). Confira TODOS os itens: só isso mudou; a frase ficou certa e legível (sem ": :" nem
", então" sem sentido); "→" de reação ou de transformação que vinha antes continua; "m2/m3" que é nome de variável
(massa 2, amostra 3) NÃO virou sobrescrito; texto citado da prova (entre aspas) não mudou.
Grave `trabalho/seta/qui-seta-<k>.conferencia.json`: só os problemas `[{"id","campo","ok":false,"problema",
"como_deve_ficar": valor final completo}]` (lista vazia se tudo certo). Não aplique nada. Responda em 2 linhas.
