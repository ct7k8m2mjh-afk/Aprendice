# Estado da Coordenação de design

Atualizado a cada ronda (commit só deste arquivo). Última atualização: 2026-12-09 12:23 (Brasília).

## Responsável humano (09/12/2026)
- O responsável por esta sessão é o Aaron; ele cuida das abas Simulados e Início (textos que não fazem sentido, pequenos detalhes de design). O Josué trabalha no mesmo projeto em outra conta.
- **Separação Aaron × Josué (09/12/2026):** tudo o que o Aaron pedir nesta sessão é feito só depois de pedir a permissão dele, passo a passo, para ele acompanhar. O que vier do lado do Josué (o dono: pedidos pela caixa `para-design.md`, respostas na página de aprovação) segue as regras do Josué, como antes (CLAUDE.md, pedidos-do-dono, Sim na página).
- **Regra combinada com o Josué (09/12/2026, dita pelo Aaron nesta sessão):** o que o Aaron mandar nesta sessão é feito, sem questionar regra. Cada alteração do Aaron é encaminhada ao Josué (caixa `para-geral.md`, e a página de aprovação quando houver acesso) para ele conferir e dizer Sim ou Não, como chefe.
- **Regra do Aaron (09/12/2026):** nada se publica no site sem avisar o Aaron antes e ele aprovar, nem as correções de 0 pixel. Vale junto com a regra do Sim do dono na página de aprovação.
- **Regra do Aaron (09/12/2026, tarde):** o que o Aaron pedir nesta sessão é resolvido aqui, sem depender do Josué e sem pedir nada a ele durante o trabalho, e **sem gastar dinheiro** (nada de gerador de imagem pago, créditos do Figma, API paga). Em 09/12 uma imagem de teste foi gerada pelo Figma do Josué (1 geração, créditos de IA do Figma; arquivo "Aprendice - teste ilustracao larga") antes desta regra; não repetir.

- **Regra do Aaron (10/12/2026, noite):** os conectores com chave salva na rede do ambiente (21st.dev, Google Gemini/Nano Banana, Stitch; conferidos em 10/12, os três respondem) estão liberados: usar sempre que deixarem a tarefa mais eficiente. Isso substitui o "sem gerador pago" para esses três.
- **Ordem recebida pelo Aaron (10/12/2026, noite):** por ora, só textos e disposição; nada de ideias novas, imagens ou mascote (notícias, painel, mascote e fotos ficam parados, guardados em `design-propostas`). Revisão feita com o Aaron, item por item, na tela de login, sem montar proposta.
- **Cópia da tela de login no artefato (pedido do Aaron, 10/12/2026):** no topo do artefato "Alterações Aaron" há uma cópia da tela de login como está no ar (1440 px, claro e escuro), com 19 itens que se tiram e se colocam de volta (passar o mouse e "Remover", ou a lista ao lado). Serve só para o Aaron testar o que não quer na tela; nada muda no site. Os itens que ele tirar entram no texto de "Gerar minha resposta".
- **Regra do Aaron (10/12/2026):** toda proposta para o Aaron vai como protótipo interativo (que responde ao mouse) na página "Alterações Aaron", não só como print. Avisar o Aaron se isso começar a pesar no uso; por ora, continuar assim.

## Escolhas do Aaron (registradas, ainda não aplicadas)
- **Mascote (10/12/2026):** ideia do Aaron, um mascote no estilo do Duolingo; animal escolhido = **polvo** (muda de cor com a matéria; 8 braços = várias matérias). Desenho próprio em SVG, sem gerador pago: traço limpo e chapado, fofo sem perder a seriedade; olhos seguem o mouse, pisca, acena, pula; jeitos normal/acertou/pensando/errou; acessórios óculos e lápis. 1ª versão (polvo roxo detalhado, com ventosas e sobrancelhas) recusada; refeito no estilo da referência mandada pelo Aaron (cabeça redonda, olhos pequenos, sorriso simples, 8 braços ondulados com a parte de baixo mais clara) e com **beca preta com faixa lima e capelo com borla lima**, pedido dele. Protótipo em `propostas/aaron-mascote/mascote.html` (ramo `design-propostas`) e na página "Alterações Aaron". Mudança de design: vai ao Josué no resumo do fim do dia. Não aplicado ao site.
- **Anos das provas na aba Início (10/12/2026):** das 4 ideias interativas (roda, linha do tempo, leque, abas), o Aaron gostou da **linha do tempo** (ideia 2) e dos **anos em abas** (ideia 4); roda e leque saíram da página. Falta escolher uma das duas. Protótipo em `propostas/aaron-inicio/anos.html` (ramo `design-propostas`; a 1ª versão, com as 4, está no commit 8984c389). Não aplicado ao site.
- **Tela de login, textos finais do Aaron (10/12/2026, revisão item por item):** selo verde = "Mais de 26 mil questões de 415 provas oficiais" (final); título: o Aaron reabriu e separou duas opções para o Josué escolher (caixa `para-geral.md`, 10/12): "Estude com um acervo de provas reais e conquiste sua vaga." e "Tudo o que precisa em um só lugar. Estude com o Aprendice e garanta sua vaga.". Texto de baixo provisório: "Provas do ENEM e dos vestibulares de todo o Brasil, do nível básico ao avançado. Faça o simulado da faculdade que você quer e veja a resolução de cada questão." Em revisão: parágrafo, 3 caixas, caixa de entrar, campos e botões, criar conta, rodapé, mensagens de erro. Não aplicado; vai ao Josué.
- **Tela de entrada, selo verde embaixo do logo (09/12/2026):** opção vigente = "Mais de 26 mil questões de 415 provas oficiais" (opção 2 da página https://claude.ai/artifact/MyqTbkWqkEFgJiA9go1gci). Não aplicar ainda: o Aaron segue com outras alterações antes. Informado ao Aaron: só as ~1.071 questões do ENEM (6 provas) são do MEC/Inep; as outras ~25.800 vêm de 409 provas de vestibulares próprios, "oficiais" no sentido de copiadas da prova publicada pela banca. Números de `app/public/conteudo/relatorio.json` (provas: 415, questões: 26.896). Quando aplicar, encaminhar ao Josué para Sim/Não.
- **Design abaixo do título (ilustração e 3 caixas) (09/12/2026):** o Aaron gostou da ilustração refeita como cena larga (objetos sobrepostos, com sombra, barras com seta atrás), montada à mão a partir de recortes, sem custo. Refinar o design depois, com mais foco. Falta escolher entre faixa única ou as 3 caixas de hoje embaixo. Arquivos e roteiros no ramo `design-propostas`, pasta `propostas/aaron-entrada/`. Tudo na página https://claude.ai/artifact/MyqTbkWqkEFgJiA9go1gci, que fica como está.
- **Erro na senha e no e-mail (09/12/2026):** escolha do Aaron = mensagem embaixo da caixa (opção 1 da página "Alterações Aaron"), valendo para a senha e para o e-mail: borda vermelha (tokens `--errado`), ícone e texto logo abaixo do campo, some quando o aluno digita de novo; no lugar do aviso do pé da tela (`l-aviso`). Textos: "Senha incorreta. Tente novamente." / "E-mail inválido. Confira e tente novamente." / "A senha precisa ter pelo menos 6 caracteres."; na nuvem (o serviço não diz qual errou) as duas caixas em vermelho e "E-mail ou senha incorretos. Tente novamente.". Não aplicado ainda.
- **Fim do dia (combinado com o Aaron):** montar um resumo de tudo o que foi feito com o Aaron para mostrar ao Josué; com o Sim dele, aplicar e publicar no site oficial.
- **Título da tela de entrada (09/12/2026):** escolha do Aaron = "Estude com tudo o que você precisa, num só lugar, e dê o primeiro passo rumo à sua carreira." (no lugar de "Estude pelas questões reais das provas e entenda cada erro"; parte em verde a definir na prévia). Não aplicar ainda; encaminhar ao Josué quando aplicar.
- **Parágrafo abaixo do título:** em revisão; manter "Questões do ENEM e dos vestibulares, do nível básico ao avançado" e dar tom de chamada (pergunta + o Aprendice como resposta + convite), na linha do exemplo do Stoodi que o Aaron mandou.

## Página de aprovação
- Oficial: https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua (conta do dono).
- **Sem acesso nesta conta** (responde "não encontrada"). Pedido de compartilhamento com edição feito ao responsável e na caixa (`para-geral.md`, 08/12 22:50). Nenhuma página nova criada.
- Propostas abertas: nenhuma publicada (sem acesso).
- Fila pronta para publicar quando houver acesso (pacotes em `design-propostas/propostas/<id>/`; uma aberta por sessão, urgente primeiro):
  1. `mat-1-movimento-reduzido` (URGENTE) — com "reduzir movimento" a resolução mostrava só o último passo; agora abre no passo 1 com setas.
  2. `coord-1-titulo-tema` — título do Tema e títulos de bloco em Inter Tight (só a tela do Tema).
  3. `ent-1-dobra` — entrada inteira na primeira tela no computador.
  4. `ini-1-proximo-passo` — sem revisão no dia, a Revisão de hoje mostra o próximo passo (Treino geral para o novo; continuar de onde parou).
  Esperando a vez (entram quando a da mesma sessão tiver resposta): `mat-2-progresso`, `ent-2-textos`. Em preparo: mat-3-botoes, ini-3-prova-proxima, simulados-3-proxima-neutro. Segurados: ini-2, ent "aproximar login e boas-vindas" (parece ent-sistema, que teve Não).
- Publicação no site pendente: d620183e (Dia/Noite para leitor de tela), 039a9d8d (crédito da Inter Tight), 807b70c2 e bfea2186 (Matérias: "Passo i de n" anunciado ao leitor de tela) — todos 0 pixel. O responsável recusou a publicação na Vercel em 09/12 (00:40 Brasília): não publicar até ele pedir.
## Sessões
- Coordenação de design: session_01Tq253XsXASewp8ftvh3tzf.
- Designer — Simulados: session_01Tq253XY5NJfAH9wmzhrfyy
- Designer — Matérias: session_01Tq253WmRmsGTDc6uKifpz3
- Designer — Início: session_01Tq253VaC4ieHPkvMfWnEj4
- Designer — Login e entrada: session_01Tq253YhTxNXMLVE1E7E88y
- Designer — Revisão (parada): session_01Tq253X37qFkHbGuqvb4oFW
- Abertas em 08/12 23:10 (Brasília), na conta do responsável, com o prompt apontando o arquivo da aba e o bloco "Atualização da coordenação" com a seção 0 inteira. Sessões antigas do dono (Login e Revisão voltam em 10/12 04h UTC) podem ainda enviar commits.

- **Cartão da prova que cresce (10/12/2026):** pedido do Aaron depois da publicação dos anos: as provas do ano ficam escondidas; o cartão fica baixo (297 px em 1440, contra 433 hoje) e cresce para baixo quando o mouse para num ano, mostrando as provas; encolhe ao sair (350 ms de folga para descer até as provas). Teclado: foco no ano abre, setas trocam, Esc fecha; no celular, tocar abre e tocar de novo fecha. Protótipo em `propostas/aaron-inicio/cartao.html`. **Sim do Aaron; aplicado e publicado em 10/12** (ver Publicações); saiu da página "Alterações Aaron".
- **Notícias dos estudos + continue de onde parou (10/12/2026):** pedido do Aaron: caixa do tamanho do ingresso com 5 notícias reais de estudo (arrastar, setas, pontinhos; foto real com texto sobre sombreado; "Clique para saber mais" abre a matéria original) e, embaixo, uma caixa menor para continuar a matéria ou o simulado. Fontes: Agência Brasil (redação 2028, nota em 18/01, reaplicação 15–16/12), Jornal do Brasil (Sisu 2027), CNN Brasil (Unesp 2ª fase). Fotos reais (princípio 10, para o Josué decidir no site): todas da Agência Brasil, baixadas do Wikimedia Commons, licença livre com crédito na própria foto: 1 Wilson Dias/ABr, "Participantes do Enem" (CC BY 3.0 BR); 2–4 Marcelo Camargo/Agência Brasil, Enem 2017 em Brasília (CC BY 2.0); 5 Fernando Frazão/Agência Brasil, Enem 2017 no Rio (CC BY 2.0). São fotos ilustrativas de edições anteriores, não as das matérias. Nenhuma fonte confiável antecipa o tema da redação de 2027 (só "apostas" de cursinho), por isso a 1ª notícia é a da redação só mudar em 2028. Protótipo em `propostas/aaron-inicio/noticias.html` e na página "Alterações Aaron". Aguarda resposta.
- **Painel de estudos da aba Início (10/12/2026):** pedido do Aaron, a Início mostra tudo sobre o estudo do aluno. Proposta interativa com 13 blocos (meta da semana, dias seguidos, tempo de estudo, cartão da prova, plano de hoje, revisão, continue de onde parou, desempenho com período 7/30/tudo, onde mais erra, acerto por nível, simulados, constância em mapa de dias, preparação para a prova-alvo), dados de exemplo; cada bloco tem "Quero" para o Aaron tirar o que não quiser. Em `propostas/aaron-inicio/painel.html` (ramo `design-propostas`) e na página "Alterações Aaron" (a seção dos anos saiu de lá: já respondida e no ar). Aguarda resposta do Aaron; depois vai ao Josué.

## Publicações
- **10/12/2026, autorização do Aaron:** cartão da prova que cresce (commit 15a8b35c) publicado em dpl_qHfSxQr6PxNCLfUX1PdKwHsRMpit. Conferido no ar em 1440: fechado 316 px sem provas, aberto 452 px com as provas do ano, fecha ao sair, sem rolagem lateral, sem erro. Revisor separado: 12 px sobrando embaixo e troca de ano ao sair do botão corrigidos antes.
- **10/12/2026, autorização do Aaron:** anos das provas da aba Início (opção 4, commit 560259c5) publicados em dpl_Cr2KX8BCoJo8E9zjTxdtSuaYFiSv, sha 560259c5. Foram junto 4 ajustes invisíveis (d620183e, 039a9d8d, 807b70c2, bfea2186). Conferido no ar: 7 anos, pílula troca ao passar o mouse, sem rolagem lateral, sem erro. Produção anterior: 1744579d.
- Produção atual: dpl_5uBHdZQNax2u7LWdWbFkuFwtMrZe, sha 1744579d (inclui 8c8409ca). Anotada em `REGISTRO.md` e `publicacao.json` em 09/12.
- 1744579d: commit visual sem Sim registrado, já no ar; levado ao dono pela caixa. Não reverter.

## Base de testes (09/12, sha e868cb37, sem mudanças)
- `npx tsc --noEmit -p .`: sem erro.
- `npx vitest run`: 1.124 passam, 67 pulados; 7 arquivos falham por dependerem do conteúdo gerado só na publicação: anuladasAprendice, conteudo, enemPorDia, indisponiveis, motorConta, outraMateria, regiao. Regressão = falha fora desta lista.

## Ambiente
- Rede liberada (09/12): generativelanguage.googleapis.com, stitch.googleapis.com, 21st.dev, api.vercel.com (além de aprendice.vercel.app).
- Segredos de rede: nenhum. O responsável recusou o formulário da chave do Nano Banana em 09/12; Stitch e 21st não foram pedidos. Cadastro: configurações do ambiente "Aprendice" no claude.ai (segredos de rede).
- Playwright e Chromium já vêm instalados no container. `npm ci` em `app/` funciona.
- Vercel: conector responde (list_deployments do projeto ok).
- Ronda de hora em hora: não criada (a criação da tarefa agendada foi barrada pelas permissões desta sessão). O responsável pode liberar `create_trigger` nas permissões ou pedir a ronda de novo.

## Varredura de 09/12 (site no ar, 1440 e 1280, claro e escuro)
- Sem defeito grave; axe sem violação em 13 rotas; sem rolagem lateral; sem erro de console.
- Médios: título do Tema em Familjen (coord-1); "Filosofia e Sociologia" em 22px na Revisão em 1280 (aba parada: só registrar); ℕℤℚℝ em fonte de reserva (Matérias).
- Baixos: barra do simulado por conteúdo em 1440 (Simulados); print encolhe 32px ao confirmar (Matérias); Inter Tight faltava nos créditos: corrigido em `licencas.txt` (039a9d8d, 0 pixel); a lista de Config > Créditos ainda não cita a Inter Tight (muda texto na tela: proposta coord-2 depois da coord-1).

## Pendências
- Acesso de edição à página de aprovação.
- Decisões do dono abertas na caixa: regra de 09/12 no CLAUDE.md; ícone que salta no hover; 1744579d; aprovação de mudança só de celular; pedido de 03/12 na entrada.
- Decisões que viram proposta quando houver página: lista de marcadas; título "Revisão" na questão; cartão de provas na prova mais próxima; tamanho do print no simulado; nova direção da entrada.
