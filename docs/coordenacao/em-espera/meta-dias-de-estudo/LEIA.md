# meta-dias-de-estudo

**Título:** A meta do dia pelos dias em que você estuda
**Texto:** O aluno marca os dias em que estuda, no cadastro e no painel do nome. A meta do dia passa a ser a da semana dividida por esses dias.

Linha pronta do `const P`:

```json
{"id":"meta-dias-de-estudo","grupo":"Cadastro e perfil","titulo":"A meta do dia pelos dias em que você estuda","texto":"O aluno marca os dias em que estuda, no cadastro e no painel do nome. A meta do dia passa a ser a da semana dividida por esses dias.","antes":"mdeA","depois":"mdeD","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Cadastro"],["perfil","Painel do nome"],["note","Notebook"],["escuro","Escuro"]]}
```

- **Pedido do dono (03/12/2026, `ini-rev-dia`, Sim):** "se o usuario escolheu fazer 50 questoes por semana deve ser feito o calculo e dividir isso pela quantidade de dias que o usuario escolheu estudar."
- **A regra:** por dia = meta da semana ÷ dias escolhidos, arredondado para cima. Com 50 por semana: 10 por dia em 5 dias; 8 na semana toda.
- **Quem já tem conta** continua com os 7 dias até mudar. O número dele sobe no máximo 1, pelo arredondamento para cima (150 por semana: de 21 para 22).
- **No Início só mudam números e palavras** (`inicio.png`, de cima para baixo: no ar; proposta com a semana toda; 5 dias; dia livre). Em dia que não é de estudo: 0, "dia livre", e a seta continua abrindo a fila. O "dia livre" aparece também no Plano de estudos. Na Meta da semana, o que falta se divide pelos dias de estudo que restam, e a frase passa a dizer "por dia de estudo" (sem "até domingo"). No último dia de estudo ela diz "Faltam N para fechar a meta hoje"; isso vale também no domingo de quem estuda a semana toda e ainda não fez nenhuma questão na semana, que hoje lê "por dia até domingo" no próprio domingo.
- **O último dia não desliga:** quem tenta lê "Ligue outro dia antes de desligar este." em cima dos botões (cadastro) ou embaixo (painel).
- **Painel em janela baixa** (até 700 px de altura): os respiros ficam menores, para "Sair da conta" continuar à vista.
- **Guardado na conta:** acompanha o aluno em outro computador e não passa para outra pessoa no mesmo navegador. Sem mudança no banco.
- **Prioridade:** cadastro: 1. a pergunta; 2. a meta; 3. os dias; 4. "Começar a estudar". `borrao.jpg`: `BORRÃO: PASSOU`. No painel, a meta escolhida continua a mais forte, e os dias ligados são mais leves.
- Fotos em tamanho dobrado: `mdeA-*` do site no ar e `mdeD-*` deste ramo, em 01/01/2027, com sábado e domingo desligados. `inicio.png`: 1440 × 900, tamanho simples.
- **Referência:** como um aplicativo de estudo ou de hábito pergunta em quais dias da semana a pessoa vai estudar? · Habitify: toca nos dias, na parte "Repeat" do hábito, https://intercom.help/habitify-app/en/articles/12395893-good-habit-setting-repeat · Aprova Total: pergunta quantas horas por dia e em quais dias estuda, https://aprovatotal.com.br/lp/plano-de-estudos/ · 21st, "Weekly Availability": dias com três letras, marcado e desmarcado bem diferentes, https://21st.dev/@cnippet-dev/components/v-checkbox-11. Os dois primeiros só pelo resumo da busca: ao abrir, a do Habitify deu erro 404 e a do Aprova Total recusou a leitura automática.
- **Não mexi:** na Meta da semana, o sábado e o domingo continuam com a coluna tracejada mesmo para quem não estuda nesses dias (é desenho do Início).
- **Revisor independente:** PASSA em 01/01/2027, depois de duas rodadas (1440 × 900, 1366 × 657 e 1280 × 720, claro e escuro; 26 combinações de meta e dias). Os três detalhes que sobraram foram acertados e medidos depois.
- **Não conferido:** conta real na nuvem com dois aparelhos (só o código e os testes) e Lighthouse.
