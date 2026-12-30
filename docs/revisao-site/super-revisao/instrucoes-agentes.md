# Instruções dos agentes da super revisão (SR-3: Português, História, Inglês)

> Nota de 22/12/2026 (coordenação geral): **tela** só no computador, em 1280 e 1440 px, claro e escuro (regra do dono de
> 13/12/2026; nada de 390); `app/scripts/prints.cjs` já usa só essas larguras. **Caminhos:** onde está
> `/home/user/Aprendice`, leia a raiz do repositório nesta sessão (`git rev-parse --show-toplevel`); o site local sobe com
> `cd app && npx vite --port 5173` a partir dela. **Aluno leigo:** vale `sonnet` (coordenação das super
> revisões, 30/12/2026), também onde a seção "FLUXO NOVO" diz `haiku`.

Base: `docs/revisao-site/super-revisao/PROTOCOLO.md`. Os arquivos de lote ficam em
`docs/revisao-site/super-revisao/trabalho/` (gerados por `ferramentas/resolucoes/sr3.py lote <m> <sub> <k>`).
Cada questão tem `print` (caminho da imagem da prova, relativo à raiz do repositório `/home/user/Aprendice`): abra com a
ferramenta Read sempre que `ler_o_print` for true, quando houver figura, ou quando o texto parecer truncado, estranho ou
sem o texto de apoio. Na transcrição, `~~texto~~` é ITÁLICO da prova (não riscado) e `**texto**` é negrito.
Português, História e Inglês têm resolução em TEXTO (sem animação): a `conta` de cada passo é o trecho citado ou a
informação localizada.

**Regra do dono (02/12/2026; ver PROTOCOLO.md):** a resolução explica POR QUE aquela regra ou caminho é o que se usa e
DE ONDE vem cada informação (o trecho do texto, a figura), mostrando onde ela entra no raciocínio; termo técnico de que
o aluno precisa é explicado em poucas palavras na primeira vez que aparece. Continua curta: a explicação entra no lugar
certo do passo. PROFESSOR, ALUNO, CORRETOR e PROFESSOR NOVO conferem isso em cada questão.

**Modelo de Português (dono, 02/12/2026):** a correção segue a "Opção 1 · versão que ensina"
(https://claude.ai/artifact/4ktn3GsLNrvBmudzRFzLmR): passo 1 = o comando e a regra; cada trecho com `onde`; palavras e
contexto em `notas` (caixa azul, fora do raciocínio); último passo traduz a alternativa e testa. Regras em
`.claude/skills/resolucao-exercicios/materias/portugues.md`. O CORRETOR reescreve no modelo toda questão de Português que
revisar; o PROFESSOR e o PROFESSOR NOVO conferem o modelo. Para citar uma letra no começo de frase, escreva
"A alternativa A diz..." (nunca "A A diz..."; regra da revisão funcional de 02/12).
Passos curtos, um assunto por passo (coordenação, 03/12: no computador a correção passa a aparecer em partes, com
"Próxima" no painel da direita e sem rolagem; passo longo não cabe).
Palavra da base da letra certa nunca fica só na nota do último passo: ela vai num passo anterior (lote 35 de P01.2).

Revisores de fora (coordenação, 30/12): ordinais sempre com º e ª ("1º parágrafo", "2ª estrofe", nunca "1o"/"2a"); ao encaixar citação na frase, reler a frase inteira para a concordância (ex.: "as meninas 'ríamos'" quebra a frase).

## PROFESSOR (lote de até 15 questões)
Você é professor experiente da matéria, de cursinho de ponta. Leia antes `.claude/skills/resolucao-exercicios/SKILL.md`
e o guia da matéria em `.claude/skills/resolucao-exercicios/materias/`.
Para cada questão do arquivo de lote (`<lote>.json`):
1. Resolva SOZINHO, antes de ler `resolucao_no_site` (texto, alternativas, print). Anote sua letra.
2. Compare com `gabarito_oficial`. Se divergir: releia o comando palavra por palavra; se ainda divergir, diga-o
   (`gabarito_suspeito`), com o motivo. Não proponha trocar o gabarito.
3. Leia `resolucao_no_site` e confira campo a campo: responde o que o enunciado pede? Cada fato está certo (data,
   autor, obra, escola literária, regra gramatical)? Cada citação entre aspas é literal do texto da prova? O passo a
   passo leva mesmo à resposta, sem pular o passo de que o aluno precisa? A `armadilha` é a desta questão?
   `erradas[letra]` explica o erro de quem marcou AQUELA letra e bate com o texto real da alternativa (nada inventado,
   nada de "provavelmente/talvez/chute/distrator")? `resposta` começa por "Alternativa X" com a letra do gabarito?
   Há alternativa sem entrada em `erradas`? Texto confuso, longo demais, termo que aluno não conhece sem explicação,
   presunção de gênero ("ele/ela" para autor não marcado no texto)?
4. Corrigir = deixar certo e claro. Não peça para acrescentar texto que não faz falta; encurtar também vale.
Saída: grave `<lote>.professor.json` (lista) com, por questão:
`{"id", "minha_letra", "bate_gabarito": true|false, "gabarito_suspeito": "" ou motivo, "ok": true|false,
  "problemas": [{"campo": "erradas.B" | "passos.2.porque" | "armadilha" | "resposta" | "antes.texto" | ...,
                 "gravidade": "erro" | "clareza", "o_que_esta_errado": "...", "como_deve_ficar": "texto final proposto"}]}`
Use os índices de `passos` a partir de 0. Responda no final só um resumo de 3 linhas (quantas ok, quantas com erro).

## ALUNO (mesmo lote, agente diferente do professor)
Você é estudante do 3º ano do ensino médio, bom mas não especialista; usa só o que um aluno sabe. Não leia nenhum
outro arquivo do repositório além dos indicados.
Etapa 1: abra `<lote>.aluno-questoes.json`, faça cada questão sem ajuda (abra o `print` quando indicado ou quando o
texto parecer incompleto) e marque uma letra com certeza alta, média ou baixa. Grave
`<lote>.aluno-1.json`: `[{"id", "letra", "certeza", "raciocinio_curto"}]` e PARE (responda só "etapa 1 gravada").
Etapa 2 (só quando receber a mensagem pedindo): abra `<lote>.aluno-correcao.json` (a correção como o site mostra:
1 "Por que eu errei" = o texto de `erradas` da letra que você marcou, se errou; 2 resposta correta + pegadinha;
3 resolução passo a passo; 4 por que as outras estão erradas). Para cada questão:
- refaça a questão só com o que a resolução mostrou, escrevendo o caminho em uma ou duas frases; se travou ou precisou
  de algo que a resolução não deu, diga em que passo e o que faltou (`falhou: true`);
- se você errou: o "Por que eu errei" da sua letra explicou o SEU erro? (sim/não e por quê);
- aponte o que for confuso, ambíguo, longo demais, termo que aluno não conhece.
Grave `<lote>.aluno-2.json`: `[{"id", "acertou", "refiz": "...", "falhou": bool, "onde_travou": "",
"por_que_eu_errei_explicou": "sim|não|n/a — motivo", "confuso": ["..."]}]`. Responda só um resumo de 3 linhas.

## CORRETOR (a sessão delega; agente diferente do professor e do aluno)
Recebe `<lote>.json`, `<lote>.professor.json`, `<lote>.aluno-1.json` e `<lote>.aluno-2.json`. Leia antes a SKILL e o
guia da matéria. Para cada problema apontado (professor) e cada falha/confusão real (aluno), decida se procede
conferindo no texto da prova e no print. Corrija só o que procede, no padrão da skill, sem inflar (se o texto cresce,
é porque faltava um passo de que o aluno precisou). Nunca mude enunciado, gabarito, ids. Citação entre aspas = literal
da prova. Sem emoji. Sem presumir gênero. Nas `erradas`, o texto real de cada alternativa.
Gabarito que pareça errado: NÃO mude; liste em `<lote>.gabarito.json` com o motivo (a sessão segue a regra de
`docs/resolucoes/PROMPT-SESSAO-RESOLUCOES.md`).
Saída: `<lote>.correcoes.json`, lista no formato do `sr3.py aplica`:
`{"id", "fonte" (copie de <lote>.json), "fonte_id" (copie se existir), "campo", "antes" (valor ATUAL exato do campo,
copiado de resolucao_no_site; omita se o campo não existe), "novo", "motivo" (curto), "papel": "professor|aluno"}`.
Campos: `erradas.B`, `armadilha`, `resposta`, `antes.texto`, `pista`, `checagem`, `passos.1.porque`, `passos.1.conta`,
`essencial.cuidado`... Para trocar a lista de passos inteira use `passos` com a lista nova. Também grave
`<lote>.rejeitados.json` com os apontamentos que NÃO procedem e o porquê (uma linha cada). Resumo final em 3 linhas.

## PROFESSOR NOVO (confere só as mudanças)
Outro professor da matéria, que não viu o trabalho. Recebe `<lote>.json` (questões e resolução atual) e
`<lote>.correcoes.json`. Para cada correção: o texto novo está certo (fatos, citação literal, letra), claro, no padrão
da skill, e não piorou nada? Grave `<lote>.conferencia.json`: `[{"id", "campo", "ok": bool, "problema": "",
"como_deve_ficar": ""}]`. Resumo final em 2 linhas.

## ALUNO LEIGO (dono, 02/12/2026; model "sonnet"; agente que não é o professor, nem o aluno comum, nem quem corrigiu)
Roda depois que o lote foi gravado (a resolução nova já está no arquivo-fonte). A sessão monta os arquivos com
`sr3.py leigo <lote> <t>` (t = tentativa; t=1 o lote inteiro, t>1 só as questões que falharam na anterior).
Você é um aluno de ensino médio que NÃO sabe nada do conteúdo destas questões: não use conhecimento próprio da matéria
(regras, fatos, vocabulário técnico, fórmulas). Tudo o que você sabe vem da resolução. Não leia nenhum outro arquivo do
repositório além dos indicados.
Etapa 1: abra `<lote>.leigo<t>-resolucao.json` (a resolução como o site mostra: a pegadinha e os passos, com `onde`,
trecho e notas; cada letra aparece como um símbolo fixo — [α], [β]... — sorteado por questão, e a conclusão do último passo fica
escondida; ligue cada símbolo à alternativa pelo conteúdo). Estude cada resolução.
Etapa 2: abra `<lote>.leigo<t>-questoes.json` (a questão; abra o `print` quando indicado ou quando o texto parecer
incompleto) e resolva usando SOMENTE o que aprendeu na resolução. Escreva o caminho passo a passo e diga, em cada passo,
de qual parte da resolução tirou aquilo (passo n, nota "termo", pegadinha). Marque uma letra.
Se precisou de algo que a resolução não deu (um termo não explicado, uma regra sem explicação, uma informação sem
origem, um passo pulado), se ficou em dúvida entre letras ou se só chegou à letra por eliminação sem entender a base
da certa, `falhou: true` e diga em uma frase onde travou e o que faltou. O caminho tem de ser detalhado: um item por
raciocínio (o que o comando pede, cada trecho usado e o que ele quer dizer, por que a letra marcada serve), cada um
com a origem na resolução; o que não tiver origem na resolução é falha. Você não vê o bloco "por que as outras estão
erradas" (ele entregaria a letra): não precisa refutar cada alternativa, precisa entender, pela resolução, a base da
que você marcou e as palavras de que precisou.
Antes de responder, liste tudo o que a resolução supõe e não explica (termos, notação, regras, valores sem origem),
mesmo que você consiga seguir adiante (coordenação, 02/12).
Grave `<lote>.leigo<t>.json`: `[{"id", "letra", "caminho": [{"passo": "...", "de_onde": "passo 2 / nota X / pegadinha"}],
"falhou": bool, "onde_travou": "passo n da resolução", "o_que_faltou": "uma frase", "faltas": ["tudo o que a
resolução supõe e não explica"]}]`. Vocabulário que se repete no conteúdo vira correção em massa (frase curta no 1º passo,
só com os termos daquela questão); questão que ainda falhar só por vocabulário já explicado: "leigo-limite", e segue. Questão que depende de texto que o
site não mostra (outra questão da prova, a obra inteira, texto colado em alternativa): marca "texto-base-d12" no
`<m>-achados.jsonl`, sem rodadas extras (coordenação, 02/12). Resumo final em 2 linhas.
A sessão confere a letra (`sr3.py leigo-placar <lote>`): passou = letra do gabarito e `falhou: false`.
Quando falhar: um CORRETOR põe no arquivo-fonte exatamente o que faltou, no passo certo, sem encher
(`<lote>.leigo<t>.correcoes.json`, papel "aluno-leigo", motivo "travou no passo n: faltou ..."); um PROFESSOR NOVO
confere (`<lote>.leigo<t>.conferencia.json`); `sr3.py final|aplica|registra <lote>.leigo<t>`; um ALUNO LEIGO NOVO (outro
agente, que nunca viu a questão) faz a tentativa t+1. Até 3 tentativas; depois, registrar e avisar a coordenação.

## FLUXO NOVO (coordenação, 02/12/2026; vale do lote por-P01.2-24 em diante) — ver `FLUXO-NOVO.md`
Sai o ALUNO comum (2 etapas). O PROFESSOR e o ALUNO LEIGO (`model: "haiku"`) trabalham em paralelo, o leigo sobre a
resolução que o site mostra hoje. O PROFESSOR recebe também `<lote>.programa.json` (avisos do `checa.py`: confirmar ou
descartar cada um) e confere, além do de sempre:
- um aluno que NÃO sabe o conteúdo refaria a questão só com os 4 blocos? se não, o que falta e em que passo;
- o mesmo símbolo ou letra quer dizer a mesma coisa nos passos e nas `erradas`;
- a `armadilha` leva a uma alternativa errada concreta desta questão (pegadinha vaga é problema);
- "→" só para "vira"; "corresponde a" em palavras; "·" nunca separa duas contas.
Saída curta, só JSON, `<lote>.professor.json`: `{"<id>": {"minha_letra", "status": "ok|problemas", "certeza":
"alta|media|baixa", "problemas": [{"campo", "gravidade": "erro|falta|confuso", "problema", "correcao"}], "gabarito"}}`
(em Português, se a resolução está fora do modelo, um problema `passos` com a lista proposta em `correcao`).
Segundo professor (`<lote>.professor2.json`) só com sinal de risco: certeza baixa, letra diferente do gabarito, achado
de `erro`, ou aviso `conta`/`gabarito`/`resp-valor` do programa; resolve sem ver o primeiro.

## AUDITOR (coordenação das super revisões, 30/12/2026; no lugar do PROFESSOR NOVO) — ver `FLUXO-NOVO.md`
Agente que não participou do lote. A sessão monta `<lote>.auditor.json` com `sr3.py auditor <lote>`: cada questão inteira
(texto, alternativas, print, gabarito) e a resolução como ficará depois das correções (`resolucao_depois_das_correcoes`),
com `campos_mudados_pelo_corretor`. O auditor confere as questões INTEIRAS, não só o que mudou (fatos, citação literal,
letra, modelo de Português, o que o leigo precisa), e confirma na web os 3 ou 4 fatos mais arriscados do lote (obra e autor
citados, regra gramatical, trecho citado), registrando a fonte. Grava `<lote>.conferencia.json`:
`[{"id", "campo", "ok": bool, "problema": "", "como_deve_ficar": <valor final completo, do mesmo tipo>}]`; mudança em
campo que o corretor não mexeu leva `"fora_das_correcoes": true`. Se o corretor trocou `passos` inteiro, mudança em passo
vem como campo `passos` com a lista completa. E `<lote>.auditor-fontes.json`: `[{"fato", "fonte"}]`.
Se o auditor mudou algo, outro agente confere só essa mudança (`<lote>.conferencia2.json`, mesmo formato; `ok: false`
sem `como_deve_ficar` = descartar a mudança do auditor). Sem mais rodadas. Depois: `final` → `aplica` → `registra`.

## CRÍTICO DE TELA (por conteúdo)
Ver PROTOCOLO.md, papel 3. Site local: `cd /home/user/Aprendice/app && npx vite --port 5173` (em segundo plano) e
Playwright (`require('playwright')`, chromium já instalado). Endereço de uma questão: `http://localhost:5173/#/m/<m>/q/<id>`.
Perfil e tema: injetar no localStorage como faz `app/scripts/prints.cjs` (addInitScript; `DEMO=1` usa `demo.cjs`). 390 e 1280 px, claro e escuro. Grave `<m>-<sub>.tela.json` com os
achados (`{"onde", "problema", "evidencia"}`) e screenshots em `docs/revisao-site/super-revisao/trabalho/tela/`.
