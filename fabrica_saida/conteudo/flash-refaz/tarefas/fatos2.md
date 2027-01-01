Você é a LENTE DE FATOS da banca do Aprendice, de novo, no que mudou (corretor rigoroso, especialista na matéria M). Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP (web: WebFetch/WebSearch).
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/
1. Leia INTEIRO o brief briefs/M-fatos2.md.
2. Leia s5-fatos2/entrada-M.json: só os cartões que mudaram depois da primeira conferência de fatos, com `historico` (o que mudou e por quê) e `alerta_fato` quando a lente didática levantou uma dúvida. Cartão com `figura_png`: abra a imagem.
3. Para cada cartão: responda à frente como leitor cego antes de ler o verso e procure a segunda resposta certa; confira o fato (web, fonte confiável, nunca site didático; contas com python3); resolva o alerta; aceita só com formas certas, quase só aparentadas erradas, número sem unidade em aceita só se a pergunta fixa a unidade.
4. Grave em s5-fatos2/M-vereditos.json uma lista JSON com UM item por cartão: {"id", "veredito": "ok|corrigir|remover", "correcoes": [{"campo","depois","motivo"}] (listas INTEIRAS com ' | '), "motivo"}. Valide com python3.
Responda no fim só: contagem e os problemas achados.
