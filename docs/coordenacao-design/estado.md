# Estado da Coordenação de design

Atualizado a cada ronda (commit só deste arquivo). Última atualização: 2026-12-08 23:20 (Brasília).

## Página de aprovação
- Oficial: https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua (conta do dono).
- **Sem acesso nesta conta** (responde "não encontrada"). Pedido de compartilhamento com edição feito ao responsável e na caixa (`para-geral.md`, 08/12 22:50). Nenhuma página nova criada.
- Propostas abertas: nenhuma publicada por esta coordenação. A sair na próxima publicação: `simulados-2-titulo-barra` (Sim em 07/12, já no ar).

## Sessões
- Coordenação de design: session_01Tq253XsXASewp8ftvh3tzf.
- Designer — Simulados: session_01Tq253XY5NJfAH9wmzhrfyy
- Designer — Matérias: session_01Tq253WmRmsGTDc6uKifpz3
- Designer — Início: session_01Tq253VaC4ieHPkvMfWnEj4
- Designer — Login e entrada: session_01Tq253YhTxNXMLVE1E7E88y
- Designer — Revisão (parada): session_01Tq253X37qFkHbGuqvb4oFW
- Abertas em 08/12 23:10 (Brasília), na conta do responsável, com o prompt apontando o arquivo da aba e o bloco "Atualização da coordenação" com a seção 0 inteira. Sessões antigas do dono (Login e Revisão voltam em 10/12 04h UTC) podem ainda enviar commits.

## Publicações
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

## Pendências
- Acesso de edição à página de aprovação.
- Decisões do dono abertas na caixa: regra de 09/12 no CLAUDE.md; ícone que salta no hover; 1744579d; aprovação de mudança só de celular; pedido de 03/12 na entrada.
- Decisões que viram proposta quando houver página: lista de marcadas; título "Revisão" na questão; cartão de provas na prova mais próxima; tamanho do print no simulado; nova direção da entrada.
