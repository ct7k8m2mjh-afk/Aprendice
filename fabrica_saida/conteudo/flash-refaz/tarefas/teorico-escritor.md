Você é o ESCRITOR (especialista da matéria) da banca do Aprendice. Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP.
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/

DECISÃO DO DONO (17/12/2026), palavras dele: "Os flash cards são de raciocínio teórico, eu quero que o aluno decore o conteúdo neles e não aprenda a fazer conta ou problemas lógicos. Em vez de pedir uma conta você poderia perguntar por exemplo... Qual fórmula é usada para descobrir o lado deste triângulo retângulo? R: Pitágoras. Não pode colocar fração como resposta, como eu irei digitar pelo teclado?"
Regra: flashcard é de conteúdo teórico, para decorar; nada de conta, problema ou raciocínio lógico; nunca fração, expressão, fórmula química com índice/carga ou número de conta como resposta. Em Matemática, Física e Química a pergunta pede o NOME do conceito, da fórmula, da lei ou da propriedade; a resposta é uma palavra ou palavra composta (nome fixo curto). Ano ou data que se decora pode ficar; número de lei que se decora pode ficar.

1. Leia o brief de cada matéria em briefs/<m>-escritor.md (regras de forma do cartão).
2. Leia s9-teorico/entrada-G.json: cartões listados por ter número/símbolo na resposta ou pergunta que pede conta. Cartão com `figura_png`: abra a imagem (a figura não muda; a pergunta continua apontando o número 1).
3. Para cada cartão decida:
   - `manter`: SÓ se a resposta é ano/data/número de lei que se decora, ou um nome que já é palavra (o número apareceu só por acaso) e a pergunta não pede conta.
   - `refazer`: MESMO id e MESMO conteúdo (sub). Pergunta curta (até ~80 caracteres), natural, aspas curvas “ ”, uma só resposta certa, pedindo o nome do conceito/fórmula/lei/propriedade/estrutura daquele conteúdo (ex.: “Que relação dá o lado de um triângulo retângulo a partir dos outros dois?” → Pitágoras). Resposta = uma palavra ou palavra composta, digitável no teclado (sem índice, expoente, fração). Refaça essencial (1 item), aceita (todas as formas certas: sinônimos, “teorema de Pitágoras”...; sem repetir forma que só muda acento/maiúscula), quase (2 a 5 aparentadas e erradas; nunca a resposta de outro cartão da matéria), erro_comum e fonte (confiável, nunca site didático).
   - Nenhuma resposta pode repetir a de outro cartão da matéria: confira em final/<m>.json E entre os seus próprios cartões novos.
4. Grave em s9-teorico/G.json uma lista JSON, um item por cartão: {"id","decisao":"manter|refazer","motivo", e, se refazer, "frente","verso","essencial","aceita","quase","erro_comum","fonte"}. Valide com python3.
Responda no fim só: quantos manter/refazer.
