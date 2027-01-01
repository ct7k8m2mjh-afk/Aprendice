# O protótipo (`app-atual/`)

Mapa do protótipo de 4 matérias (o que há em cada pasta e arquivo de `app-atual/` e o tamanho do banco dele), tirado do `CLAUDE.md` em 31/12/2026, palavra por palavra; o protótipo não se altera.

## O protótipo atual (`app-atual/`)
- `bio/ qui/ mat/ por/` — uma matéria cada:
  - `dados.json` — `banco` (questões: id, escola, ano, n, banca, enun, alts, gab, modulo, sub, dif, degrau, conceito, pista, url, tipo prova|site (em Mat também texto|imagem), fase), `teoria` (módulos e cartões de teoria), `nomesub` (conteúdos), `glossario` (Mat não tem), `areas`, `flash`, `flash_img` (Por não tem), `essencial.abc` (questões do treino geral), `essencial.completar` (frases), `dic`, `alias`.
  - `res/<sub>.json` — resoluções por conteúdo (chave = id da questão): `antes, pista, passos[{faz,conta,porque,tipo}], resposta, checagem, erradas, armadilha, alerta, essencial, img` (print webp base64).
  - `img/<mod>.json` figuras · `vis/` imagens de resolução (Mat não tem essa pasta) · `ic.json` ícones · `capa-tg.webp` arte do Treino geral.
  - `app.js`, `head.html`, `body.html` — código base de cada matéria.
- `design/` — camada principal: `materia.js` (escadas, treino geral, flashcards, correção local de respostas por valor numérico, simulados, revisão espaçada, sincronização), `materia.css`, `shell.html` (casca: menu, início, busca), `gera_design.py` (monta os `index.html`; `PUBLICAR=1` para a versão publicada).
- `design/icones_real/` — ícones 3D (módulo: 53; conteúdo: 257) e o pipeline que os gera.
- `app-atual/*.py` — integração de questões e cartões (`integra_*.py`, `dados_util.py`; caminhos absolutos do ambiente antigo, ajustar antes de usar).
- `app-atual/conteudo_fonte/` — fonte editável dos flashcards e frases (já integrados no dados.json).
- `docs/` — `pedidos-do-dono.md` e `comandos-do-dono.md` (leia primeiro), `pesquisa/` (mapa de 352 discursivas reais, padrão dos cartões), `historico/` (briefs, revisões e auditorias que geraram o conteúdo atual). Raio-x completos de provas (Santa Casa, Einstein, ENEM) estão no Project "ESTUDOS" do claude.ai.

Banco do protótipo: Bio 507 · Quí 569 · Mat 650 · Por 535 questões (concentradas em SP: Fuvest, Unesp/Vunesp, Santa Casa, Einstein, São Camilo, Famema, listas públicas); 60 flashcards + 40 frases por matéria. Em Mat, 40 são do ENEM (05/11/2026): conteúdos novos "áreas básicas" (M08.6) e "volumes básicos" (M11.6), lista em `docs/geometria-basica-enem.md` — já no site (Mat → "áreas de figuras simples, unidades e escala" e "volume, capacidade em litros e escala", nomes no site desde 20/11/2026).

Nota de 31/12/2026: o "leia primeiro" do mapa é da época do protótipo. O `docs/comandos-do-dono.md` é registro antigo (a nota no topo dele diz que boa parte da situação parou em novembro de 2026); as decisões que valem estão em `docs/pedidos-do-dono.md` e no `CLAUDE.md`.

## Pendências herdadas do protótipo (vão para o QUADRO.md)
Saíram da última seção do `CLAUDE.md` em 31/12/2026, copiadas palavra por palavra. A fila fica em `docs/coordenacao/QUADRO.md`.

- Pendências herdadas: logo da Unesp; mais visuais em Mat e Por; lacunas de flashcards — Bio (proporções F2 de epistasia/ligação, zoologia, rim/ADH), Quí (polímeros de condensação, Le Châtelier com temperatura, estrutura com imagem), Mat (leitura de gráfico/tabela), Por (expressão idiomática, união de orações, literatura contemporânea).
