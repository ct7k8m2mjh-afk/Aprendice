# Tarefas das cenas da Revisão de Matemática

## O que vale hoje (31/12/2026)

- **Primeiro os carros.** Nenhuma cena nova antes do Aprovo de `rev-camaleao-carros-3`, com o camaleão em 3D (`RODADA-7-CAMALEAO.md`). Depois, a caixa e a média, e então as outras.
- **Cena de tipo novo vai sozinha ao dono.** As do mesmo tipo só depois do Aprovo dela, em grupos de até três.
- **A sessão não põe nada na página do dono.** Ela manda o pacote à coordenação geral, que confere e põe.
- **Tudo o que está em "Registro", mais abaixo, já foi feito ou respondido.** Dali continua valendo a entrega 3: a lista das próximas cenas e a regra de onde saem os números.

## Dívida das cenas no ar

O dono, em 30/12/2026: "O camaleao precisa explicar tudo anpartir de agora". Nenhuma cena no ar tem ainda o camaleão explicando. Cada uma ganha o dele depois do Aprovo dos carros.

| Cena | Página | O que falta |
|---|---|---|
| `G20-2`, a caixa de bolas | G20 p.2 | Ele já tira as bolas com a língua, mas não fala: a frase aparece ao lado |
| `M14.1`, a média | M14.1 p.1 | O camaleão |
| `M02.2`, o muro | M02.2 p.1 | O camaleão |
| `M11.1-2`, o cubo que se abre | M11.1 p.2 | O camaleão; a frase ainda fica no pé da figura |
| `M11.3-2`, o cone | M11.3 p.2 | O camaleão; a frase ainda fica no pé da figura |
| `M05.2`, o gráfico | M05.2 p.1 | O camaleão; a frase ainda fica no pé da figura |
| `M05.3-2`, o vaso | M05.3 p.2 | O camaleão |
| `M05.3-3`, mover o gráfico | M05.3 p.3 | O camaleão |
| As cenas do tabuleiro | os capítulos | O camaleão; os carros dizem antes se o molde serve no espaço delas |

## Registro: as tarefas de 30/12/2026

Ordem do dono, na coordenação geral, em 30/12: "Voce deve mandar essad tarefas para o designer revisao". Quem faz é o designer da Revisão; a coordenação geral confere a junção e publica. Nada de pull request.

**Base:** ramo `revisao-mat-acontece` (já traz o motor, as três cenas, este guia e as ferramentas). Junte nele `marca-acesa` (verde no caderno e os 18 desenhos) e `app-prototipo-completo`. Trabalhe num ramo novo a partir daí: `revisao-figuras`.
**Ler antes:** `CLAUDE.md`, `docs/coordenacao/APRENDIZADOS.md`, `docs/revisao/FORMATO-LICAO.md` (Ritmo), e nesta pasta `GUIA.md` (molde, peças, fotos, testes), `CONTRATO.md` e `PLANO.md` (seção 7). Onde o contrato fala em pausar, não vale mais: a figura tem um botão só, "Assistir de novo" (dono, 29/12).
**Ferramentas:** `ferramentas/revisao-cenas/` (servidor: `cd app && npx vite --port 4885`). `toca.cjs` e `sabota-*.mjs` são de antes de a pausa sair e de o ritmo mudar: acerte antes de usar.

### O que o dono respondeu (página de aprovação, 30/12)
| Proposta | Resposta |
|---|---|
| `rev-mexe2-cubo` | Aprovo |
| `rev-mexe2-cone` | Aprovo |
| `rev-mexe2-grafico` | Peço mudanças: "Você precisa tirar o numero do grafico, mesmo com a linha nao consigo compreender muito bem de onde os numeros da equacao vieram" |
| `rev-caderno-verde` | Aprovo, escolha "Pequenos espaços" (`ca1` = `data-caderno="1"`), com os 18 desenhos |
| `marca-verde-aceso` | Aprovo, escolha "Mais aceso" (`mv2` = #CFF002). A marca no site inteiro é da coordenação geral; você só usa `--marca-lima` |

### Entrega 1: pôr no ponto de publicar o que teve Aprovo (primeiro, é rápido)
1. **Verde no caderno:** fica só a opção 1, definitiva e sem atributo: risco de giz embaixo do título e a resposta sublinhada à mão. Apague do `folha.css` e do `Caderno.tsx`/`Aula.tsx` tudo o que é da 2 e da 3 (números rabiscados, `fo-mr`) e a palavra AMOSTRA. Não mexa em `app.css`, `fundo.css`, `inicio.css`, `comum.tsx`, `logo-path.ts` nem `Abertura.tsx`: essa parte (`data-verde`) é da coordenação geral.
2. **Cubo e cone:** como foram aprovados, sem mudar o que se vê. Rode agora a bateria pesada: vitest inteiro (em partes ao mesmo tempo), sabotagem, `toca.cjs`, `confere_folhas.cjs` nas seis janelas, claro e escuro, e o revisor separado.
3. **Gráfico (M05.2) fica fora desta entrega:** no ramo da entrega 1, a página 1 da M05.2 continua com a figura parada que está no ar.
4. **Tabuleiro sem pausa:** as animações do tabuleiro ainda têm botão de pausar (`.lv-cn-de`). Troque pelo "Assistir de novo", com o mesmo gesto e a mesma seta da figura (avisei o dono de que o Aprovo valeria para elas também).
5. **Registro:** `DESIGN.md` ("Figura que se mexe" e o verde no caderno), `FORMATO-LICAO.md`, `docs/pedidos-do-dono.md`.

### Entrega 2: o gráfico de novo, na página de aprovação
**Como ler o pedido:** "tirar o número do gráfico" é o número **sair do gráfico e entrar na conta**, à vista. Hoje o 2 acende no eixo e aparece aceso na conta, mas ninguém o vê ir de um lugar ao outro.
- O x **descola do eixo e viaja** até cada lugar do x na conta (o número do eixo fica lá, apagado, para se ver de onde saiu). Um número por vez, sem pressa.
- O resultado **viaja de volta**: sai da conta e vira a altura do ponto no gráfico.
- As raízes 1 e 5 descem do gráfico e entram na fração (1 + 5 sobre 2); o 3 sai da fração e vai ao eixo de simetria. O + 5 da função vai até o ponto c = 5.
- **Menos contas, mais claras:** hoje são sete x em 50 s, e não sobra tempo. Faça devagar só três ou quatro (por exemplo 0, 1 e 3) e traga os outros pontos juntos. Nenhum número pode surgir do nada.
- Mantenha o que ele já aceitou: o tipo do gráfico explicado (expoente 1 reta, 2 parábola), a conta devagar e o que só se move rápido.
- A viagem do número é peça comum: ponha em `ferramentas.mjs` (uma função), com teste, porque as próximas cenas usam. Vale como conta no ritmo (`conta: true`), e o nome anda até 12 px por quadro.
- **Prova do cego antes de publicar:** um agente que não conhece a cena vê só o vídeo e responde de onde veio cada número de cada conta. Se errar um, refaça.

### Entrega 3: as próximas cenas
As 20 do `PLANO.md`, seção 7, na ordem, com a regra nova de todas: **todo número de uma conta sai, à vista, do desenho, e aparece primeiro nele (ou nos dois ao mesmo tempo), nunca primeiro na conta.** Como vão ao dono: "O que vale hoje", no alto.

**Referência antes de fazer** (regra do dono, 29/12): 21st, Nano Banana 2 e web, com uma linha na entrega dizendo qual ajudou.
