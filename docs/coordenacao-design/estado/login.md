# Estado — Designer Login e entrada

Atualizado: 2026-12-09 (rodada 3).

## Feito
- Ambiente pronto: `npm ci`, `converte.py` (não alterou nenhum arquivo versionado; logo intacto), Playwright ok, `git push --dry-run` ok.
- Base de testes (com conteúdo gerado): `tsc` sem erro; `vitest` 1.301 passam, 4 falham, todas em `fracaoPassada10` (conhecida, conteúdo de outra sessão).
- Página de aprovação: ArtifactData responde "sem acesso" nesta conta (igual à coordenação).
- Fluxo inteiro percorrido no ar e em build local (iguais): abertura, entrar, criar conta, senha curta, "Esqueceu sua senha?", provas-alvo, ritmo, Início. 1440/1280/768/390, claro e escuro. Sem erro no console, sem rolagem lateral, formulário à vista em 768 e 390.
- axe (contexto limpo, 1280, claro e escuro, 6 estados): só `label-content-name-mismatch` (sério) nos botões Dia/Noite (`TemaSeg`, em `ui/Casca.tsx`, arquivo da coordenação).

## Propostas abertas
- `ent-1-dobra` (1ª da fila): pacote pronto em `design-propostas:propostas/ent-1-dobra/` (commit 17d54582). Só `login.css`, regra para computador com tela baixa (≥1101 px de largura e ≤960 px de altura): a ilustração ocupa a altura que sobra (piso 150 px), o gráfico de barras acompanha a figura, e até 820 px de altura os espaços verticais da apresentação diminuem. Revisor: 2 rodadas, nada alto; 0 pixel em 1920×1080, 1280×1024, 1100×800, 768 e 390. Fica: 1110×720 ainda rola 7 px (aceito). Esperando a página de aprovação.
- `ent-2-textos` (2ª da fila): pacote pronto em `design-propostas:propostas/ent-2-textos/` (commit b093c67a). Só textos de `Login.tsx`: selo "de todas as regiões", apresentação, 1º e 2º cartões, faixa do painel. Revisor: 2 rodadas, frases conferidas contra o código. Fica: em 768 "você / marcou." (só tablet). Esperando a página de aprovação.
- Segurado pela coordenação: aproximar login e boas-vindas (parece `ent-sistema`, que teve Não).

## Ideias guardadas (não fazer sem pedido)
- Computador: "Saiba o que estudar / hoje" quebra com palavra sozinha em 1280–1440 (já no ar).
- 1101–1200 px: títulos das vantagens começam em alturas diferentes (já no ar).
- Computador: em 1440×900 e 1280×800 as três vantagens ficam cortadas na dobra (página rola 37 e 103 px).
- Computador: "questões reais de prova" aparece 3 vezes e "cada erro" 2 vezes no primeiro olhar.
- Computador: login (botão verde, DM Sans) e boas-vindas (botão tinta) parecem dois sites.
- Só tablet (768): a seta verde da ilustração passa por cima do texto de apresentação. Regra 4.3: guardado.
- Compartilhado: a abertura segura a entrada ~2,3 s em toda visita (um clique pula, mas nada diz isso).
- `EscolhaProvas` (coordenação): lista começa por ENEM e depois Uece, UEA, URCA (ordem por nº de questões, não pela região do aluno).

## Regra nova (Aaron, 11/12, via coordenação)
- Por enquanto, nada de celular nem tablet: propostas, conferências e revisões só em 1440 e 1280, claro e escuro. Não conferir em 390 nem 768, não acrescentar @media de celular. O que já existe de celular fica como está.
- As ideias guardadas "só tablet" (seta em 768, "você / marcou." em 768) ficam paradas.

## Armadilhas novas
- O revisor-design usa o servidor de desenvolvimento já aberto; não mexa no CSS enquanto ele roda.
- A seta das barras usa unidades de contêiner (`cqw`/`cqh`) na regra da dobra: a ilustração tem `container-type: size`.
- No computador o tema não segue o sistema (padrão claro, decisão do dono); para o escuro, clicar no 2º botão de `.tema-seg`. Em 390 segue o aparelho.
- Build local ocupa 2,6 GB: apagar sempre.
