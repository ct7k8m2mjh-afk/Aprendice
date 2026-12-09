# Estado — Designer Login e entrada

Atualizado: 2026-12-09 (primeiro turno).

## Feito
- Ambiente pronto: `npm ci`, `converte.py` (não alterou nenhum arquivo versionado; logo intacto), Playwright ok, `git push --dry-run` ok.
- Base de testes (com conteúdo gerado): `tsc` sem erro; `vitest` 1.301 passam, 4 falham, todas em `fracaoPassada10` (conhecida, conteúdo de outra sessão).
- Página de aprovação: ArtifactData responde "sem acesso" nesta conta (igual à coordenação).
- Fluxo inteiro percorrido no ar e em build local (iguais): abertura, entrar, criar conta, senha curta, "Esqueceu sua senha?", provas-alvo, ritmo, Início. 1440/1280/768/390, claro e escuro. Sem erro no console, sem rolagem lateral, formulário à vista em 768 e 390.
- axe (contexto limpo, 1280, claro e escuro, 6 estados): só `label-content-name-mismatch` (sério) nos botões Dia/Noite (`TemaSeg`, em `ui/Casca.tsx`, arquivo da coordenação).

## Propostas abertas
- Nenhuma. Esperando a direção da coordenação.

## Ideias guardadas (não fazer sem pedido)
- Computador: em 1440×900 e 1280×800 as três vantagens ficam cortadas na dobra (página rola 37 e 103 px).
- Computador: "questões reais de prova" aparece 3 vezes e "cada erro" 2 vezes no primeiro olhar.
- Computador: login (botão verde, DM Sans) e boas-vindas (botão tinta) parecem dois sites.
- Só tablet (768): a seta verde da ilustração passa por cima do texto de apresentação. Regra 4.3: guardado.
- Compartilhado: a abertura segura a entrada ~2,3 s em toda visita (um clique pula, mas nada diz isso).
- `EscolhaProvas` (coordenação): lista começa por ENEM e depois Uece, UEA, URCA (ordem por nº de questões, não pela região do aluno).

## Armadilhas novas
- No computador o tema não segue o sistema (padrão claro, decisão do dono); para o escuro, clicar no 2º botão de `.tema-seg`. Em 390 segue o aparelho.
- Build local ocupa 2,6 GB: apagar sempre.
