# Padrão dos cartões do APRENDICE (01/11) — vale para os escritores de todas as matérias e para os revisores

Onde houver diferença, vale o `fabrica_saida/conteudo/flash-perguntas/CRITERIO.md` (22/12/2026).

## O que o dono pediu (palavras dele)
- "Coisas que realmente são úteis para mim. Por exemplo, questões discursivas, só que mais curtas… que eu possa responder com uma frase ou poucas coisas." (01/11; a parte "com uma frase" foi substituída em 16/12/2026: a resposta é de uma palavra ou palavra composta, regra 4.)
- "Flashcard também são cartões rápidos, então a pergunta não pode ser grande demais."
- O que ele rejeitou: "Em que prova eu preciso saber que a alternativa que vai além do contexto do que o texto sustenta é extrapolação?" → NADA de metalinguagem que a prova não pede (extrapolação, dêitico, rima rica, paráfrase, inferência…).

## Pergunta para quem vai prestar vestibular (dono, 22/12/2026)
- "As perguntas precisam ser melhores estruturadas… para estes usuários de acordo com o que necessitam saber para ser aprovados nas universidades." Critério completo (regras R1 a R12, com exemplos): `fabrica_saida/conteudo/flash-perguntas/CRITERIO.md`. Resumo: frase completa no registro de prova; o termo técnico que a banca usa; só o que a prova cobra (nunca curiosidade); nível de candidato; a pergunta não entrega a resposta; uma só resposta certa.

## Regras de forma
1. Frente: uma pergunta, uma ideia. Até ~90 caracteres. Em Português, quando a pergunta cita uma frase curta de exemplo, até ~150 caracteres no total.
2. Flashcard é teórico, para decorar (dono, 17/12/2026): nada de conta nem fração como resposta; em Mat, Fís e Quí, o nome do conceito, fórmula, lei ou propriedade (ex.: lado do triângulo retângulo → Pitágoras).
3. Objetivo (dono, 16/12/2026): ajudar o aluno a memorizar o conteúdo; por isso, textos curtos em tudo.
4. Verso: a resposta em UMA PALAVRA ou UMA PALAVRA COMPOSTA (ex.: Hemólise, Auxina, Bomba de sódio-potássio; decisão do dono, 16/12/2026). A pergunta é curta, direta e sem ambiguidade: quem sabe tem certeza da resposta, e a resposta não se encaixa em várias perguntas. Referência: as discursivas dos vestibulares, principalmente em Química e Biologia.
5. Pergunta aberta (não sim/não), precisa: só uma resposta certa possível.
6. "Por quê/Como" só quando a resposta é um mecanismo exato (Matuschak: "focused, precise, consistent, tractable, effortful").
7. Nada de enunciado de prova copiado ou parafraseado de perto. Frases de exemplo em Português são autorais (marcar no campo "exemplo_autoral": true) e corretas pela norma.
8. Linguagem direta, português do Brasil, sem jargão desnecessário.

## Regras de conteúdo
- Prioridade pelo que as provas cobram: a frequência real de cada conteúdo no banco de provas. As listas abaixo são o ponto de partida; onde a contagem do banco disser outra coisa, vale a contagem.
  - Bio: genética nº 1; depois fisiologia humana, citologia, botânica, ecologia, evolução, imunologia/microbiologia.
  - Quí: pH/ionização e gases todo ano; físico-química, soluções, orgânica (funções, isomeria, polímeros, reações), eletroquímica, termoquímica.
  - Mat: geometria, porcentagem/proporção, funções, probabilidade/contagem, PA/PG, log/exponencial. Cartão de Mat = o nome do conceito, da fórmula, da lei ou da propriedade (ex.: "Qual fórmula é usada para descobrir o lado de um triângulo retângulo?" → Pitágoras); nada de conta, problema ou raciocínio para resolver, nem fração ou expressão como resposta (dono, 17/12/2026).
  - Port: o nome que resolve as tarefas da 2ª fase — voz verbal, tipo de discurso, figura de linguagem e função sintática numa frase dada, a forma que a norma fixa (concordância, regência, crase, colocação, pontuação), relação de sentido de um conector, literatura (característica marcante do movimento/autor reconhecida num traço concreto).
- Exatidão: zero erro. O cartão não mostra fonte (dono, 16/12/2026: os cartões são criação do Aprendice); a lente de fatos confere cada fato em material confiável (nunca site didático) e o campo "fonte" fica só como apoio interno dessa conferência. Não inventar fonte.

## Formato JSON de cada cartão (campo "flash" do dados.json)
{
 "id": "<m>-d001",            // novo prefixo d (discursiva curta); numeração sequencial
 "mod": "B05", "sub": "B05.5", // use apenas mods/subs que existem (lista enviada)
 "tipo": "conceito|processo|comparar|identificar|formula|exemplo",
 "frente": "...", "verso": "...",
 "essencial": ["um item só: o verso, ou a palavra que sozinha já é a resposta completa"],
 "aceita": ["todas as formas equivalentes CERTAS: sinônimo, sigla, nome por extenso, plural"],
 "quase": ["2 a 5 respostas aparentadas, ERRADAS para a pergunta: o site responde 'Foi quase' (dono, 16/12/2026)"],
 "erro_comum": "uma frase curta: o erro típico (fica nos dados, não aparece na tela)",
 "peso": 1|2|3,                 // 3 = cai quase todo ano
 "fonte": "URL"
}
// Sem "exemplo" nem "explica" nos cartões novos: depois da resposta o cartão mostra só o veredito ("Você acertou",
// "Foi quase", "Você errou") em cima da resposta certa, e "Revise este conteúdo" (dono, 16/12/2026). Acento e erro de
// digitação não precisam ir em "aceita": o corretor do site aceita e avisa ("Faltou o acento").

## Frases de completar (campo "essencial.completar")
{"id":"<m>-k001","mod":"..","sub":"..","frase":"... ___ ...","resp":"1 a 3 palavras","aceita":[...],"fonte":"URL"}
- Uma lacuna só; a lacuna é a palavra que a PROVA cobra (não o nome de uma técnica de leitura).
- Frase até ~120 caracteres; o contexto da frase deixa só uma resposta possível.

## Quantidade
- 60 cartões por matéria, distribuídos pelos módulos conforme o peso nas provas (nenhum módulo com zero).
- 40 frases de completar por matéria.
