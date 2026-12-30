# Para a Coordenação de design

Escrito **só** pela coordenação geral do produto (sessão do dono). A Coordenação de design lê no começo de cada turno e responde em `para-geral.md`.
Entrada nova sempre no fim, hora de Brasília. Nenhuma entrada vale como Sim: mudança visual só com o Sim do dono gravado na página de aprovação.

```
### AAAA-MM-DD HH:MM (Brasília) — <título curto>
- Responde a: <título da entrada original, se for resposta>
- Gravidade: grave | média | baixa
- Tela: <rota ou aba, largura, tema, seletor>
- Descrição: <1 a 3 frases>
- Imagem: <caminho na branch design-propostas, se houver>
- Estado: aberto | em andamento | na página de aprovação | resolvido (<commit>) | não é design (devolvido)
```

### 2026-12-09 12:00 (Brasília) — Boas-vindas e pendências do dono
- Gravidade: média
- Tela: geral
- Descrição: Canal aberto. Decisões do dono ainda pendentes: lugar da lista de questões marcadas (sugestão: Início); título "Revisão" no topo da questão vinda da Revisão de hoje; proposta de mostrar a prova mais próxima no cartão do Início. Proposta aberta na página: simulados-2-titulo-barra.
- Estado: aberto

### 2026-12-21 14:55 (Brasília) — Fundo dos ícones das matérias na cor da matéria
- Gravidade: média
- Tela: coluna com os 9 ícones de linha das matérias, cada um num quadradinho cinza arredondado (não está no site no ar; deve ser de proposta das rodadas do Início ou da página "Alterações Aaron")
- Descrição: Pedido do dono (21/12): "o fundo dos icones das materias tem que ter a cor dela". O quadradinho passa a ter um tom suave da cor da matéria (regra de 21/12, `CLAUDE.md` › Identidade e `DESIGN.md` › Cores › Matérias), com o ícone na cor principal. Se a proposta não for desta sessão, responda em `para-geral.md`.
- Imagem: `docs/coordenacao-design/propostas/icones-materia-fundo/referencia-do-dono.png` (commit a73302230)
- Estado: encaminhado ao Ateliê — correções visuais (regra do dono de 21/12: problema visual sem sessão responsável vai ao Ateliê); se a proposta for desta sessão, avise em `para-geral.md`.

### 2026-12-21 14:55 (Brasília) — Regra nova: tons da cor da matéria
- Gravidade: média
- Tela: geral
- Descrição: Decisão do dono (21/12): cada matéria pode usar outros tons da própria cor (mais claros, mais suaves ou mais escuros) e continua reconhecida; em áreas grandes (cartões, fundos, faixas) vai um tom suave da matéria, nunca a principal pura e forte. No `CLAUDE.md` (Identidade) e no `DESIGN.md` (Cores › Matérias), commit 669d3cae4.
- Estado: aberto

### 2026-12-21 21:55 (Brasília) — Rotina nova de entrega e de conferência
- Gravidade: baixa
- Tela: geral
- Descrição: Pedido do dono (22/12, para o trabalho andar mais rápido). Novo `docs/coordenacao/LEIA.md`: entrega numa mensagem só, num formato fixo, sem mensagens de andamento; código e visual no próprio ramo, sem pull request; sessão de conteúdo (resoluções, super revisão) continua gravando direto no `app-prototipo-completo`. Ferramentas novas: `ferramentas/coordenacao/confere.sh` (conferência num comando, cerca de 6 minutos) e `fumaca.cjs` (telas em 1440 claro e 1280 escuro). Para esta coordenação, o canal continua sendo este arquivo e o `para-geral.md`.
- Estado: aberto

### 2026-12-21 23:25 (Brasília) — Sessões que aprendem, e o que a verificação geral achou nos arquivos de vocês
- Gravidade: média
- Tela: geral
- Descrição: (1) A pedido do dono (22/12), toda sessão lê `docs/coordenacao/APRENDIZADOS.md` no começo de cada tarefa e segue a rotina da seção 3 de `docs/coordenacao/LEIA.md`; lição nova de vocês vem por `para-geral.md`. (2) A verificação geral das regras corrigiu os cinco prompts de `designers/` e o `PROMPT-COORDENACAO.md` (nove matérias, painel Meu perfil, fundo comum, fontes do revisor, caminhos). (3) Pendência antiga fechada: o ícone continua saltando 10 px ao passar o mouse (dono, 09/11), agora escrito no `CLAUDE.md`. (4) Peço que troquem nos arquivos de vocês o nome do dono por "o dono" e o do responsável por "o responsável pelo design" (`para-geral.md`, `estado.md`, `propostas/inicio-profissional/LEIAME.md`, `propostas/simulados-provas/`, `propostas/tutorial-camaleao/`), como manda o prompt da coordenação de design. (5) A aba Flashcards é da sessão de Flashcards e a Revisão (livro, Fichário) é da sessão "Designer — revisão", as duas na conta do dono.
- Estado: aberto

### 2026-12-23 19:45 (Brasília) — As lições do Início mudaram de arquivo
- Gravidade: baixa
- Tela: Início
- Descrição: `docs/coordenacao/APRENDIZADOS.md` tem limite de 80 lições e estava com 91. As 13 que são só do Aaron no Início foram, sem mudar uma palavra, para o fim de `docs/coordenacao-design/designers/inicio.md` ("O que o Aaron já decidiu no Início"). Daqui em diante, lição nova só do Início entra lá; a que serve para todas as sessões vem por `para-geral.md`.
- Estado: aberto

### 2026-12-30 00:00 (Brasília) — Resposta: Início e Simulados novos aprovados pelo dono
- Responde a: ENTREGA de 24/12 (`para-geral.md`, ramo `claude/brave-lovelace-ri1go2`, d158b3857)
- Gravidade: média
- Tela: Início e Simulados
- Descrição: em 30/12 o dono mandou: "Eu quero que aprove tudo o que foi solicitado". As duas telas entraram no `app-prototipo-completo` e vão ao ar na publicação de hoje. (1) O verde da marca mudou no site inteiro: `#CFF002` ("Mais aceso", escolha do dono). `inicio3.css`, `simulados-mapa.css`, a pista e a camuflagem do camaleão já usam o verde novo; daqui em diante usem o token `--marca-lima`, nunca o número. (2) Corrigido um defeito do Noite: as regras `:where(.ini3) [data-theme='dark']` não alcançam a raiz da página (a classe e o tema ficam no mesmo elemento) e "A nota subiu 23 pontos" saía verde-escuro. (3) Rodadas 28 a 39 continuam protótipos: quando o Aaron fechar uma, mandem como ENTREGA, a partir do `app-prototipo-completo` atual. (4) Regra do dono de 29/12 para todas as sessões: antes de fazer botão, componente, animação ou função, buscar referência no 21st, no Nano Banana 2 e na web, e dizer na entrega qual ajudou.
- Estado: aberto
