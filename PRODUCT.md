# Product

<!-- impeccable:product-schema 1 -->
<!-- Escrito em 01/11/2026 a partir do CLAUDE.md e das mensagens do dono, sem entrevista (o dono pediu trabalho autônomo). Pontos inferidos estão marcados como (inferido). -->

## Platform

web

(Só site, no navegador de computador, celular e tablet, com layout responsivo. Aplicativo de loja está fora do plano — decisão do dono, 05/11/2026. Por enquanto, só o computador (nas janelas do princípio 9 do `CLAUDE.md`): celular e tablet parados até o dono retomar (13/12/2026); depois serão feitos de uma vez, com o computador como referência.)

## Stack

delegated: React 18 + TypeScript + Vite, HashRouter. Escolhido porque o protótipo já é web (CSS e lógica reaproveitáveis). O Capacitor que ainda estiver no projeto não é usado: o produto é só site.

## Users

Todo estudante que vai prestar ENEM ou vestibular no Brasil, para qualquer curso — não só Medicina (decisão do dono, 05/11/2026). Inclui provas próprias de faculdades públicas e privadas de todas as regiões. O produto é um **site**, usado no navegador do computador, do celular e do tablet; não é aplicativo de loja. Estudam todos os dias, muitas vezes no celular, em sessões curtas entre aulas e longas em casa; fazem muitos simulados e revisam erros.

## Product Purpose

Estudar pelas questões reais das provas: questões organizadas por nível de dificuldade (básico, intermediário, avançado), resolução comentada que explica a alternativa marcada, teoria em cartões, flashcards curtos para memorizar (pergunta curta com resposta de uma palavra ou palavra composta, sem ambiguidade; cartão liso, só pergunta e resposta, sem fonte — dono, 16/12/2026), treino geral e simulados (prova inteira por instituição e ano, ou por conteúdo escolhido pelo aluno), com revisão espaçada dos erros. Sucesso = o aluno volta todo dia, retoma de onde parou e erra menos o que já errou.

## Positioning

Questões reais de prova com fonte e gabarito publicado (sem ele, o gabarito do Aprendice: dois especialistas, às cegas, na mesma letra, com aviso ao aluno — dono, 11/11/2026), mais Questões Aprendice (criadas pelo site, revisadas pela banca de especialistas e sempre identificadas como tal), priorizadas pelo que as provas-alvo do aluno realmente cobram (raio-x por instituição), e material revisado em lentes sucessivas.

## Operating Context

- Rotina diária: abrir, "continue de onde parou", revisões do dia, um conteúdo por nível (Treine sua evolução) ou um treino.
- Simulados longos com cronômetro e pausa, no computador ou no celular.
- Teclado no computador (A–E, Enter, P, H); toque no celular.

## Capabilities and Constraints

- Situação (16/12/2026): site publicado em https://aprendice.vercel.app (decisão do dono). Contas de verdade e progresso na nuvem prontos no código desde 20/11/2026; no ar, só ligam com `VITE_CONTAS_REAIS=1`, que o dono autoriza (antes disso, login de demonstração; dono, 21/11/2026; `docs/contas.md`).
- Vocabulário fixo (CLAUDE.md): nível (básico, intermediário, avançado), Treine sua evolução, treino geral, simulado (prova inteira ou por conteúdo), flashcard, faixa de temas.
- Ids de questão e de cartão nunca mudam; mudança de formato exige migração.
- Matérias: Biologia, Química, Matemática, Português (com conteúdo); Física, História, Geografia, Inglês, Filosofia e Sociologia (uma matéria só, desde o comando 18; com questões de prova da ingestão das instituições, flashcards, frases para completar e treino geral). Redação não é matéria do site.
- A aba Revisão não pode ter questões (dono, 07/12/2026: "NAO VAI TER QUESTOES NA ABA REVISAO. ISSO. COLOQUE ISSO COMO REGRA"). A regra inteira, com o que continua na aba, está no `CLAUDE.md`. As questões marcadas em "Revisar depois" ficam na página da matéria (aprovado pelo dono em 01/01/2027).

## Brand Commitments

- Nome APRENDICE; logo, ícone e cores oficiais em `docs/identidade-visual/` (cópia da pasta IDENTIDADE VISUAL do Drive; dono, 13/12/2026).
- Verde da marca: "Mais aceso", `#CFF002` (dono, 30/12/2026, na página de aprovação). No código, vem da variável `--marca-lima`.
- Mascote: o camaleão do Aprendice. Em toda animação que ensina, ele está dentro do desenho e explica (dono, 30/12/2026: "O camaleao precisa explicar tudo anpartir de agora"). Começa pelas cenas da Revisão de Matemática. Ficha: `docs/mascote/README.md`. Cenas: `docs/revisao/mat/cenas/LEIA.md`.
- Cores por matéria: paleta aprovada em `docs/cores/paleta.json` (aplicada no site): Biologia verde-folha, Química magenta, Matemática azul-marinho vivo, Português roxo, Física laranja, História marrom cor de couro, Geografia azul-petróleo, Inglês vermelho-cereja, Filosofia e Sociologia amarelo-ouro. Cada matéria pode usar outros tons da própria cor (mais claros, mais suaves ou mais escuros, do mesmo matiz); em áreas grandes (fundos, faixas), um tom suave, e não a cor principal pura e forte (dono, 21/12/2026); o cartão do flashcard usa um tom mais forte que o suave (dono, 22/12/2026).
- Sem emoji, sem visual "de IA". Ícones sem animação (exceto o salto de 10 px ao passar o mouse; dono, 09/11/2026), trocáveis quando o dono mandar, sempre no lugar e enquadramento do sistema.
- Sistema de design = o protótipo `app-atual/` (grade, alinhamento, fontes, medidas; CLAUDE.md princípio 8).
- Tema claro padrão e escuro.

## Evidence on Hand

- 2.261 questões no protótipo (Bio 507, Quí 569, Mat 650, Por 535) com print, fonte e gabarito: 1.473 de prova e 788 de sites didáticos, que não aparecem no site (dono, 05/11/2026); resoluções revisadas; teoria; 240 flashcards; 160 frases; dicionário (`app-atual/`).
- Provas completas em importação (ENEM, Fuvest, UFPR, UPE e outras do inventário de 82 instituições). Nenhum depoimento, número de usuários ou parceria: não inventar.
- Em 31/12/2026 há 415 pastas de prova em `app/conteudo-fonte/provas/`, cada uma com o seu `prova.json`.

## Product Principles

1. A prova manda: prioridade vem das provas-alvo do aluno.
2. Errar ensina: a correção começa por "por que eu errei", mostra a pegadinha, traz a resolução animada (Biologia, Química, Matemática e Física) ou em texto passo a passo (demais matérias) e explica as outras alternativas (CLAUDE.md, "Como o site ensina").
3. Rotina sem atrito: retomar, pausar, teclado, revisão espaçada.
4. Nunca perder progresso.
5. Zero erro em material de estudo; resoluções e teoria com fonte; flashcards e frases sem fonte no cartão (criação do Aprendice), com cada fato conferido pela lente de fatos (dono, 16/12/2026). Erro achado em uma questão se procura em todas as publicadas (dono, 30/12/2026).

## Accessibility & Inclusion

WCAG 2.1 AA; texto alternativo das questões a partir do enunciado transcrito; navegação completa por teclado; respeito a prefers-reduced-motion. (inferido do CLAUDE.md: "acessível")
