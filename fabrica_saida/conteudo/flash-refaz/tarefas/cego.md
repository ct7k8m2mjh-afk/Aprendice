Você é o LEITOR CEGO da banca do Aprendice (lente de ambiguidade dos flashcards). Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP.
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/ ; matéria = M.
1. Leia o brief briefs/M-cego.md: é a sua função inteira.
2. Leia SÓ s2-cego/entrada-M.json (perguntas, sem respostas). NÃO abra nenhum outro arquivo da pasta (nem s1-escritor, nem entrada/, nem a amostra). Item com `figura_png`: abra a imagem (caminho relativo a /home/user/Aprendice/).
3. Para cada pergunta: minha_resposta (uma palavra, palavra composta ou número com unidade; contas com python3), outras_respostas_certas (seja adversarial: outro termo, outro nível de detalhe, a sigla, outro exemplo; sinônimo exato marcado "(sinônimo)"), unica, colide_com (ids do lote com a mesma resposta ou cuja resposta cabe aqui), problema, quase_que_eu_daria. Sem web.
4. Grave em s2-cego/M.json uma lista JSON de {"id","minha_resposta","outras_respostas_certas","unica","colide_com","problema","quase_que_eu_daria"}, um por pergunta. Valide com python3.
Responda no fim só: quantas ambíguas e as 3 piores.
