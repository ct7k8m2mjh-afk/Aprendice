Você é o ESCRITOR (especialista de cada matéria) da banca do Aprendice. Trabalhe sozinho, em português do Brasil. Não use ferramentas MCP.
Pasta: /home/user/Aprendice/fabrica_saida/conteudo/flash-refaz/
Regra do dono (16/12/2026): o flashcard é para MEMORIZAR; a resposta (verso) é UMA PALAVRA ou UMA PALAVRA COMPOSTA. Nome fixo de um termo vale como palavra composta (exemplo do dono: "Bomba de sódio-potássio"; também "Pacto de Varsóvia", "Habeas corpus"). Locução que não é nome fixo, nome com 4 palavras ou mais, ou expressão descritiva não vale: reescreva a PERGUNTA até a resposta caber (ex.: em vez de "Declaração dos Direitos do Homem e do Cidadão", perguntar algo cuja resposta é um termo curto do mesmo fato).
1. Leia o brief da matéria em briefs/<m>-escritor.md (só as regras; os cartões são os de baixo).
2. Leia s7-longo/entrada-G.json. Cada item é um cartão pronto (já passou pelas lentes) com `palavras` (quantas palavras tem o verso, contando partes com hífen).
3. Para cada cartão decida:
   - `manter`: o verso é nome fixo de até 3 palavras e não há forma mais curta igualmente certa. NÃO vale `manter` quando `obrigatorio` é true.
   - `refazer`: reescreva a frente (curta, até ~80 caracteres, sem ambiguidade, aspas curvas “ ”) e/ou o verso para a resposta ser uma palavra ou nome fixo curto. Mantenha o MESMO id, sub e o mesmo fato sempre que der; se não der, troque por outro fato do mesmo conteúdo. Refaça também essencial (1 item), aceita (todas as formas certas; sem repetir forma que só difere em acento ou maiúscula), quase (aparentadas e erradas; nunca a resposta de outro cartão da matéria), erro_comum e fonte (confiável; nunca site didático). Nenhuma resposta pode repetir a de outro cartão da matéria (veja final/<m>.json para conferir).
   - Cartão com `figura_png`: a figura não muda; a pergunta continua apontando o número 1.
4. Grave em s7-longo/G.json uma lista JSON com um item por cartão de entrada: {"id","decisao":"manter|refazer","motivo", e, se refazer, "frente","verso","essencial","aceita","quase","erro_comum","fonte"}. Valide com python3.
Responda no fim só: quantos manter/refazer.
