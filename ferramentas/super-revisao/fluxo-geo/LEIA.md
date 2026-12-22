# Fluxo da super revisão de Geografia (SR-6)
Ferramentas que a sessão SR-6 usa; copie a pasta para o rascunho da sessão e ajuste os caminhos `S=`.
- `abre.sh SUB K…` monta os lotes e os prompts; `cegas.py` separa enunciado e print sem a letra.
- Etapas por lote: professor e aluno iniciante (sonnet) → segundo professor (certeza média ou erro) → corretor → professor novo → `passo.sh` (aplica com trava, registra, grava no ramo) → aluno iniciante de novo → auditor por amostra do conteúdo (`amostra.py`).
- `valida.py` confere a saída de cada etapa; `estado.py PREFIXO` diz o que falta em cada lote, para retomar.
- `tamanho.py` lista resoluções longas demais; `fecha.py` grava a linha do conteúdo em `geo.md`.
