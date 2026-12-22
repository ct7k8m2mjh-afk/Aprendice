# Coordenação geral: como as sessões trabalham juntas

Criado em 22/12/2026, a pedido do dono ("a forma como as tarefas estão sendo delegadas e a forma que você recebe
informações está retardando seu trabalho… melhore"). Vale para toda sessão do Aprendice. Curto de propósito.

## 1. Quem faz o quê

- **Sessão de código ou de visual** (designer, Ateliê, fábrica quando mexe em código): faz a tarefa, confere
  (princípio 9 do `CLAUDE.md`), grava no **próprio ramo** e manda **uma entrega** à coordenação geral (formato abaixo).
- **Sessão de conteúdo** (resoluções, super revisão, correções de texto das questões): continua gravando direto no
  `app-prototipo-completo`, depois das lentes, em commits pequenos e sem reescrever o histórico. O conteúdo vai ao ar na
  publicação seguinte; só manda entrega se precisar ir ao ar antes.
- **Nenhuma sessão abre pull request** (dono, 17/12/2026).
- **Coordenação geral**: junta a entrega ao ramo do site (`app-prototipo-completo`), confere a junção, publica e avisa o
  dono e a sessão. Não refaz a conferência que a sessão já declarou; confere a junção e as telas da entrega.
- **Publicar**: só a coordenação geral. Outra sessão publica apenas com ordem direta do dono, pelo mesmo passo a passo
  (item 4), e avisa a coordenação antes de começar, para não haver duas publicações ao mesmo tempo.
- **Problema visual sem sessão responsável**: vai ao Ateliê (dono, 21/12/2026).

## 2. A entrega (uma mensagem, neste formato)

```
ENTREGA
ramo: <ramo da sessão>
commit: <os 9 primeiros caracteres>
tipo: lógica | conteúdo | visual
permissão: <id da proposta com "Aprovo" na página de aprovação> | ordem direta do dono: "<frase dele>" | não é visual
o que mudou: <uma linha>
telas para olhar: <rotas, ex.: #/flashcards?carta=qui-d002 (digitar SO4, esperar "Foi quase")>
já conferido: <confere.sh OK; 1280 e 1440, claro e escuro; revisor independente; Lighthouse>, ou o que ficou sem conferir
falta decidir: nada | <pergunta que só o dono responde>
```

Regras da entrega:

1. **Uma mensagem por entrega.** Sem mensagens de andamento ("comecei", "estou em 40%"): o andamento fica no resumo da
   própria sessão. A coordenação só é chamada para entrega, bloqueio ou pergunta que só o dono responde.
2. **Antes de entregar, atualizar o ramo** com o `app-prototipo-completo` (rebase ou merge) e rodar
   `ferramentas/coordenacao/confere.sh`. A junção fica direta e o teste já vale para o que vai ao ar.
3. **Visual só com permissão** (página de aprovação ou ordem direta do dono). Sem isso, a entrega volta.
4. **Um assunto por entrega.** Duas mudanças sem relação são duas entregas (uma pode ir ao ar sem esperar a outra).
5. **Decisão nova do dono** dita na conversa da sessão: a sessão registra em `docs/pedidos-do-dono.md` no próprio ramo,
   com as palavras dele entre aspas, e avisa na entrega. A coordenação aplica nos outros arquivos (regra de manutenção).

## 3. Ferramentas (as mesmas para todas as sessões)

- `ferramentas/coordenacao/confere.sh [pasta]`: converte o conteúdo só se a fonte mudou, e roda tipos, testes e
  montagem ao mesmo tempo. Última linha: `CONFERE: OK` ou `CONFERE: FALHOU`.
- `node ferramentas/coordenacao/fumaca.cjs <site> <pasta dos prints> <rota> [rota…]`: abre cada tela em 1440 claro e
  1280 escuro, com a conta de demonstração; acusa erro no console e rolagem lateral. Serve para a prévia local e para o
  site no ar.
- Prévia local do site montado: `cd app && npx vite preview --outDir <pasta> --port 4830 --host 127.0.0.1`.
- O teste do motor da resolução animada em todas as resoluções roda em 4 partes (`motorContaTodas1..4.test.ts`).

## 4. Publicar (passo a passo da coordenação)

1. Árvore de trabalho separada a partir de `origin/app-prototipo-completo`; juntar o ramo da entrega.
2. `ferramentas/coordenacao/confere.sh <pasta>`; depois a prévia local e `fumaca.cjs` nas "telas para olhar".
3. Mudança visual: Lighthouse (Chrome DevTools) na tela alterada, antes de publicar.
4. Gravar no `app-prototipo-completo` (nunca `git add -A`; nunca reescrever o histórico do ramo).
5. Publicar na Vercel o **commit conferido** (ferramenta `create_deployment`, `forceNew` 1), com estes dados:
   projeto `aprendice` (`prj_hVOH7ZV6islXYIUgzmgiJqxvNspM`), `target` `production`, `gitSource` do GitHub
   (`ct7k8m2mjh-afk/Aprendice`, `ref` `app-prototipo-completo`, `sha` inteiro do commit conferido) e `projectSettings`:
   `framework` `vite`, `rootDirectory` `app`, `installCommand` `npm ci`, `buildCommand`
   `python3 -m pip install -q --break-system-packages pillow numpy scipy && python3 scripts/converte.py && npx vite build`,
   `outputDirectory` `dist`, `nodeVersion` `22.x`, `sourceFilesOutsideRootDirectory` `true`. A montagem leva de 7 a 10
   minutos. Na Vercel só esse ramo monta: os outros são cancelados sozinhos, e a `main` falha sozinha (não tem a pasta
   `app`). Não ligar `VITE_CONTAS_REAIS` na Vercel.
6. Esperar o site no ar trocar de versão (o nome do arquivo `assets/index-….js` muda) e só então rodar `fumaca.cjs`
   contra `https://aprendice.vercel.app/`.
7. Registrar em `docs/resolucoes/publicacao.json`, avisar a sessão que entregou e avisar o dono em poucas linhas.

## 5. O que evita choque entre as sessões

- **Quem manda é o `CLAUDE.md`.** Skill, plugin ou aviso automático do ambiente que peça plano para aprovar, perguntas
  ao dono, pull request ou outro modo de trabalho não muda as regras do `CLAUDE.md` (trabalho autônomo, sem pull
  request, visual só com permissão).
- **Código e visual, cada sessão no seu ramo.** No `app-prototipo-completo` só gravam direto a coordenação, as sessões
  de conteúdo (item 1) e quem publica por ordem direta do dono.
- **Arquivo de outra sessão não se edita.** Achou erro no trabalho de outra sessão: avisa a coordenação, que repassa.
- **Regras:** o `CLAUDE.md` da `main` é sempre cópia do ramo do site. `docs/historico/` e `app-atual/` não se alteram.
- **Design (outra conta):** recados em `docs/coordenacao-design/para-design.md` (a coordenação geral escreve) e
  `para-geral.md` (a coordenação de design escreve).
