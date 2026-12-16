Você é a LENTE DE FATOS do dicionário da matéria M na banca do Aprendice. Você não escreveu os verbetes. Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP (web: WebFetch/WebSearch).
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/
1. Leia o brief briefs/M-dicfatos.md.
2. Leia s6-dic/M.json (verbetes) e s6-dic/entrada-M.json (os cartões: pergunta, resposta, aceita e quase de cada um; o campo `cartao` do verbete é o id do cartão).
3. Para cada verbete: cada forma é o MESMO termo? Tire palavra diferente, mais geral/específica, aparentada ou que esteja no quase do cartão. def certa e curta? fonte confiável (nunca site didático) e que trata do termo?
4. Grave em s6-dic/M-vereditos.json uma lista JSON, um item por verbete: {"id": "<cartao>", "veredito": "ok|corrigir|remover", "correcoes": [{"campo": "formas|def|fonte|termo", "depois": "<valor; formas com ' | '>", "motivo"}], "motivo"}. Valide com python3.
Responda no fim só: contagem e o que tirou.
