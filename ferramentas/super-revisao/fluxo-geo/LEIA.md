# Fluxo da super revisão de Geografia (SR-6)
Ferramentas que a sessão SR-6 usa; copie a pasta para o rascunho da sessão e ajuste os caminhos `S=`.
- `abre.sh SUB K…` monta os lotes e os prompts; `cegas.py` separa enunciado e print sem a letra.
- Etapas por lote: professor e aluno iniciante (sonnet) → segundo professor (certeza média ou erro) → corretor → professor novo → `passo.sh` (aplica com trava, registra, grava no ramo) → aluno iniciante de novo → auditor por amostra do conteúdo (`amostra.py`).
- `valida.py` confere a saída de cada etapa; `estado.py PREFIXO` diz o que falta em cada lote, para retomar.
- `tamanho.py` lista resoluções longas demais; `fecha.py` grava a linha do conteúdo em `geo.md`.
- `fluxo.js` é o roteiro da ferramenta Workflow: `args.lotes` (com o que já está pronto, saída de `args.py N PREFIXO…`) ou, na segunda fase, `args.modo` `aud` (auditar) ou `fat` (conferir fatos em fonte) com `args.curtos` (saída de `args_fim.py aud|fat N`). `resumo.py TAREFA wf_…` resume um bloco que terminou.
- `letras.py PREFIXO…` lista onde o professor às cegas divergiu do gabarito; `disc.py ID… --grava` põe na lista de discutíveis de `geo.md`; `confere_aplicado.py` confere se cada correção está no arquivo-fonte.
- `varre.cjs SITE SAIDA.json largura tema ids.json [n]` abre cada questão, responde errado e confere a correção na tela (blocos, marca crua, passo mais alto que o painel, largura, console, print).
