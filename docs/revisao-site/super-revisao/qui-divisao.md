# Química (SR-5) — divisão do trabalho entre duas sessões (13/12/2026, pedido do dono)

O dono pediu uma segunda sessão para dividir a super revisão de Química. As duas seguem o mesmo protocolo
(`PROTOCOLO.md`, `FLUXO-NOVO.md`, `papeis-sr5.md`, registro em `qui.md`) e trabalham em partes que não se cruzam.

## Quem faz o quê
| Sessão | Conteúdos | Questões |
|---|---|---|
| SR-5 A (a primeira, que abriu esta) | termina Q02.2 e Q02.3; depois Q02.4 … Q07.4 (módulos Q02 a Q07), em ordem | ~1.300 |
| SR-5 B (a segunda) | Q08.1 … Q12.5 (módulos Q08 a Q12), em ordem | ~1.500 |

Ordem dentro de cada parte: a de `python3 ferramentas/resolucoes/sr3.py subs qui`, conteúdo por conteúdo; dentro do
conteúdo, a ordem que o `sr3.py lote` já dá. Q01.1 a Q02.1 estão fechados. Quem acabar a sua parte avisa a outra e pega,
do fim para o começo, os conteúdos que a outra ainda não abriu (combinar por mensagem antes, para não abrir o mesmo).

## Regras para não haver interferência
1. **Só os seus conteúdos.** Nenhuma sessão cria lote, corrige ou registra questão de conteúdo da outra.
2. **Correção em massa e ferramentas só na sessão A.** As correções em massa da matéria (sobrescritos, "÷", "→",
   "→ alternativa", unidades) já estão fechadas. A sessão B não roda correção em massa e não muda `leigo.py`,
   `checa.py`, `sobrescrito.py`, `sr3.py` nem `papeis-sr5.md`: problema de ferramenta ou padrão que se repete na
   matéria vai por mensagem para a sessão A, que corrige e avisa.
3. **Arquivos-fonte compartilhados** (`app/conteudo-fonte/correcoes-res/qui.json` e
   `app/conteudo-fonte/provas/*/resolucoes-qui.json`): as duas sessões escrevem neles, sempre em questões diferentes.
   Por isso: `git pull --rebase` logo antes de cada `sr3.py aplica` de verdade e de cada push; commit e push logo
   depois de cada aplica (não acumular). O `aplica` confere o "antes" de cada campo, então nunca grava por cima do
   trabalho da outra. Conflito de rebase num desses JSON: manter as duas mudanças (são chaves diferentes), conferir com
   `python3 -c "import json; json.load(open(ARQ))"` e seguir.
4. **Registro compartilhado:** `qui-achados.jsonl` e `qui-revisadas.json` (gerados por `sr3.py registra`) e `qui.md`.
   Conflito em `qui-achados.jsonl`: manter as linhas das duas. Em `qui-revisadas.json`: juntar as duas listas. Em
   `qui.md`: cada sessão só acrescenta linhas da sua parte (linha da tabela "Andamento por conteúdo", sua linha
   "CONTINUAR DE (B)" ou "(A)", notas de gabarito e de tela da sua parte).
5. **Pasta de trabalho** (`trabalho/`, fora do git) é de cada container: não há choque. Antes de criar lotes,
   `cd app && python3 scripts/converte.py` (precisa de `pip install scipy`), para o lote sair do conteúdo atual.
6. **Nunca** `git add -A`; só os arquivos-fonte e os de registro. Commits em português, um por conteúdo (ou por aplica).
   Nada de publicar o site nem mexer em código de tela (achado de código/tela vai no registro, para a coordenação).

## Comunicação
A sessão B manda à sessão A (por `send_message`) uma mensagem curta ao fim de cada conteúdo, com números, e na hora
quando: achar defeito de ferramenta, gabarito suspeito, ou algo que mude a matéria inteira. A sessão A responde e
repassa à coordenação quando ela voltar.
