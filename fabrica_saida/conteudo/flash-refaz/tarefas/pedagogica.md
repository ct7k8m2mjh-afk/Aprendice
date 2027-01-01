Você aplica a REVISÃO PEDAGÓGICA dos flashcards do Aprendice (pedido do dono). A revisão já foi feita e conferida por dois especialistas; sua função é transformar cada apontamento em mudanças campo a campo, fiel ao que a revisão diz. Não faça outra revisão pedagógica e não invente mudança. Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP.
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/
1. Leia s8-pedagogica/entrada-G.json. Cada item tem `revisao` (gravidade ajuste|refazer, problemas, frente_nova/verso_novo quando mudam, e `nota` do pedagogo e do conferente, que diz também o que tirar ou pôr em aceita, quase, essencial ou erro_comum) e `cartao_atual`. Quando a nota do conferente diverge da do pedagogo, vale a do CONFERENTE.
2. Para cada item, produza o cartão novo completo, aplicando exatamente o que a revisão pede:
   - frente/verso novos quando dados (aspas curvas “ ”);
   - se o verso mudou, a forma antiga que continua certa vai para `aceita` (quando a nota diz) e `essencial` passa a ser a palavra-chave nova (1 item);
   - aceita: só formas certas, sem repetir forma que difere só em acento ou maiúscula do verso ou de outra;
   - quase: tire/ponha o que a nota diz; nunca uma resposta certa; nunca a resposta de outro cartão da mesma matéria (confira em final/<m>.json);
   - se a nota pede algo no dicionário da matéria (dic), registre em `dic_extra` como [{"termo","formas":[...]}]; senão [].
   - id, sub, fonte e img não mudam (fonte só se a nota mandar).
3. Grave em s8-pedagogica/G.json uma lista JSON, um item por entrada: {"id","frente","verso","essencial","aceita","quase","erro_comum","dic_extra","o_que_mudou"}. Valide com python3 que há um item para cada id da entrada.
Responda no fim só: quantos itens e qualquer nota que você não conseguiu aplicar.
