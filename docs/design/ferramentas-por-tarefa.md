# Ferramentas por tarefa (dono, 13/12/2026)

Regra do dono: "precisa ser usado os dois [Chrome DevTools e Nano Banana]. Façam com que as sessões usem e calculem sempre o que será melhor para determinada tarefa."

**Por onde gerar imagem.** As ilustrações saem sempre do modelo Nano Banana 2, por um destes caminhos, os dois permitidos:
- o conector Higgsfield (modelo `nano_banana_2`): é quem gera desde 22/12/2026, porque a conta do Google está sem crédito pré-pago (erro 402);
- o plugin (`.claude/skills/nano-banana-2/`, API do Gemini): é o caminho preferido quando a conta do Google tem crédito.

Como chegou aqui: em 20/12/2026 o dono proibiu o Higgsfield e mandou gerar só pelo plugin Nano Banana. Em 21/12/2026 a API do Gemini recusava gerar imagens por um problema de cobrança na conta do Google (erro 403), e ele liberou o Higgsfield ("entao pode usar o higgsfield. liberado O USO DE HIGGSFIELD PARA GERAR IMAGENS"), o que revoga a proibição de 20/12/2026. No mesmo dia a conta do Google voltou e ele mandou trocar para ela ("Troca para o Google").

**Gastar pouco ao gerar (dono, 22/12/2026):** "não dá para ficar gastando créditos refazendo coisas mínimas". Em lote:
1. Primeiro, reaproveitar desenho que já existe e serve.
2. Testar 4 ou 5 imagens bem diferentes entre si, com gente, com objeto e com cena larga, e só depois mandar o resto. O que falhar no teste falharia no lote inteiro.
3. Escrever no pedido o que mais deu errado até aqui: rosto com olhos, nariz e boca (a frase "sem rosto nas coisas" apagou o rosto das pessoas); margem larga nos quatro lados; formato quadrado, com as partes uma em cima da outra em vez de lado a lado; fundo liso, sem moldura, céu ou painel; a cor do fundo proibida em roupa e objeto.
4. Defeito pequeno (cor de uma peça, linha a mais, posição das partes) se acerta por programa, sem gerar de novo. Gerar outra vez só quando a cena está errada.
5. Desenho de flashcard é ilustração gerada, e não desenho por código (dono, 22/12/2026, `flash-desenho-codigo-2`: "Faz por creditos"). O código serve para acertar a imagem pronta: mudar uma peça de lugar, refazer uma seta ou uma linha, fechar um corte.
6. O desenho do flashcard não entrega a resposta a quem não estudou nem a contradiz. Prova: um agente que não viu a resposta olha o desenho ao lado da pergunta.

Antes de cada tarefa visual, a sessão escolhe a ferramenta por esta tabela e diz em uma linha qual usou e por quê. Na dúvida, testa duas e fica com a que respeita melhor a identidade (cores, fontes, A do logo, giz lima). Base: testes com arquivos reais em 13/12/2026 (página "Ferramentas de design").

**Referência antes de fazer (dono, 29/12/2026):** "quando você incrementar qualquer tipo de botao ou funcionalidade nova verifique conectores como referencia 21st, nano banana" e "COLOQUE ISSO NA REGRA DE TODAS AS SESSOES. BUSCAR REFERENCIAS ANTES DE FAZER E ESPECIFIQUE OS CONECTORES". Vale para todas as sessões, antes de começar; a regra está no `CLAUDE.md`.

## Obrigatórias

| Quando | Ferramenta | Como |
|---|---|---|
| Antes de publicar qualquer mudança visual | **Chrome DevTools** (MCP `chrome-devtools`) | `lighthouse_audit` (acessibilidade, boas práticas) e gravação de desempenho (CLS, LCP) na tela alterada, em 1440×900, claro e escuro. Nada piora em relação ao que está no ar. Quem roda é a coordenação, no ramo já junto, antes de publicar, e o placar fica no registro da publicação (`docs/coordenacao/LEIA.md`, seção 5). Se o MCP não carregar, usar o Lighthouse pela linha de comando com o Chromium do ambiente. |
| Toda ilustração, capa, banner, arte de tela vazia ou imagem de proposta | **Nano Banana 2** (`.claude/skills/nano-banana-2/`) | Prompt com as cores em hexadecimal e "sem texto". Conferir quantidades e o tom do papel (corrigir para o token do lugar depois de gerar: fora das matérias, papel #F5F0E6 ou folha #FCFAF5; dentro, o véu da matéria). Converter o JPEG da API para PNG quando precisar de transparência. Sempre vai à página de aprovação. |

## Por tipo de tarefa

| Tarefa | Melhor escolha | Alternativa | Não usar |
|---|---|---|---|
| Medir pulo de tela, peso de imagem, contraste, nome acessível | Chrome DevTools | revisor-design + scripts de app/scripts/confere | olho no print parado |
| Ilustração e capa no estilo do site | Nano Banana 2 | — | Adobe "imagem com IA" (inventa elementos) |
| Imagem pequena que precisa de alta resolução | Nano Banana 2 com a imagem como referência | Adobe `image_vectorize` (só para formas lisas; perde textura) | ampliar o PNG |
| Logo e formas lisas em vetor | SVG do repositório (docs/identidade-visual) | Adobe `image_vectorize` | — |
| Levar uma tela para o designer humano mexer | Figma (`html_to_figma`, variáveis) | — | — |
| **Botão, menu, campo, cartão, tocador, tela ou função nova: antes de fazer** | 21st `find` (grátis; `type: "component"` para peça solta), só estrutura e comportamento, nunca a aparência | Web (WebSearch) | 21st `create` (pago) |
| **Traço à mão, textura ou primeira ideia de um visual: antes de fazer** | Nano Banana 2 (sem crédito no Google: conector Higgsfield, modelo `nano_banana_2`), uma imagem por ideia | — | gerar várias iguais |
| **Jeito de ensinar ou de animar um conteúdo: antes de fazer** | Web (WebSearch e WebFetch): professores, simuladores, provas | — | — |
| Lint rápido de cores fixas no código | 21st `check` | impeccable | — |
| Post e capa de rede social | HTML próprio renderizado; Adobe Express só se o dono quiser editar lá (conferir fontes) | — | — |
| Fontes | as do sistema (`DESIGN.md`, tabela "Tipografia") | — | trocar sem aprovação |
| Tela nova inteira | desenho próprio no sistema do protótipo | — | Stitch (chave recusada, exige login Google) |

Desenho novo, função nova e mudança de gosto vão antes à página. Correção de erro vai direto à coordenação (`CLAUDE.md`, "Correção de erro"). Passo a passo: `docs/design/CAMINHO.md`.

## Para conferir

Comandos dados a partir da raiz do repositório.

| Ferramenta | Para quê | Comando | Passa quando |
|---|---|---|---|
| **Borrão** (`ferramentas/visual/borrao.cjs`) | Prova de "O que importa é maior": grava a tela de verdade ao lado da mesma tela desfocada e lista os textos por tamanho. Com `PRIMEIRO`, reprova quando há texto maior que o primeiro da lista; sem ele, termina em "SEM VEREDITO" | `PRIMEIRO="<texto>" node ferramentas/visual/borrao.cjs <endereço> <saida.png> [seletor] [1440x900]` | `BORRÃO: PASSOU` e, na metade desfocada, o que se destaca é o primeiro da lista de prioridade |
| **Fumaça** (`ferramentas/coordenacao/fumaca.cjs`) | Entra com a conta de demonstração e abre cada rota em 1440×900 claro e 1280×900 escuro; acusa erro no console e rolagem lateral e tira print. As janelas 1366×657 e 1280×720 do princípio 9 se conferem à parte | `node ferramentas/coordenacao/fumaca.cjs <site> <pasta dos prints> <rota> [rota…]` | a última linha é `FUMAÇA: OK` |
| **Letra miúda** (`ferramentas/visual/letra_miuda.cjs`) | Mede a letra que o aluno vê, em px na tela, em todas as páginas do caderno de Matemática, e lista o que fica abaixo do limite (12 px; `LIM=<px>` muda) | `SITE=<site> node ferramentas/visual/letra_miuda.cjs <LARGxALT>` | nada abaixo dos mínimos do caderno que estão no `DESIGN.md` ("Letra miúda do caderno") |
| **Quadros** (`ferramentas/revisao-cenas/quadros.cjs`) | Folha de contato de uma cena do livro: começo, meio e fim de cada momento | `node ferramentas/revisao-cenas/quadros.cjs <ID?p=N> <LARGxALT> <tema>` | em todos os quadros, nada cortado nem por cima de número ou fala, e seta e resultado só depois que a coisa chegou |
| **Toca** (`ferramentas/revisao-cenas/toca.cjs`) | Toca a cena no ritmo de verdade, na página do livro, e confere o tocador inteiro | `node ferramentas/revisao-cenas/toca.cjs <ID?p=N> [LARGxALT] [tema]` | a última linha começa com `TUDO CERTO` |
| **Fotos da página** (`ferramentas/revisao-cenas/fotos-aprovacao.cjs`) | Fotos de uma cena para a página de aprovação, no instante pedido, nas telas `pc`, `note` e `escuro`. Hoje a tela `note` dela é 1366×768; a da proposta é 1366×657 (`docs/design/CAMINHO.md`) | `node ferramentas/revisao-cenas/fotos-aprovacao.cjs <chave> [chave…]` (a chave, a página e os instantes de cada cena ficam na lista `TUDO`, dentro do arquivo) | cada foto foi olhada: nada cortado, sem o mouse em cima |
| **Vídeo da página** (`ferramentas/revisao-cenas/video-aprovacao.cjs`) | Vídeo de perto da cena, quadro a quadro, em tamanho dobrado e sem os botões. Precisa do `ffmpeg` | `node ferramentas/revisao-cenas/video-aprovacao.cjs <chave> <ID?p=N>` | o vídeo foi assistido até o fim |
| **Acessibilidade** (`app/scripts/confere/acessibilidade.cjs`) | axe-core nas rotas pedidas (sem rota, nas abas principais), em 1440×900, claro e escuro: contraste, botão sem nome, estrutura errada para leitor de tela | `cd app && SITE=<site> node scripts/confere/acessibilidade.cjs [rota…]` (rota como `/simulados`; sem `SITE`, procura o site em `http://127.0.0.1:5173`) | a última linha é `Nenhum problema encontrado.` |
| **Compara** (`app/scripts/confere/compara.cjs`) | Compara dois prints do mesmo tamanho, antes e depois, pixel a pixel, e grava as diferenças em vermelho | `cd app && node scripts/confere/compara.cjs antes.png depois.png diferenca.png` | o vermelho aparece só no que o pedido mandou mudar |
| **Confere folhas** (`app/scripts/confere_folhas.cjs`) | Folhas do livro de revisão: o que passa da folha, sai da caixa ou da pauta, texto da figura fora do desenho ou em cima de outro, e letra que a fonte não tem | `cd app && SITE=<site de desenvolvimento> node scripts/confere_folhas.cjs [--tema escuro] [--telas 1440x900,1366x657,1280x720] <página> [página…]` (página como `M01.1`; `todas` confere o livro inteiro) | a última linha é `TUDO CERTO`, sem `ERROS NA PÁGINA` acima |

Em `<tema>` vai `claro` ou `escuro`. As quatro de `ferramentas/revisao-cenas/` servem para as páginas do livro de Matemática, abrem o site de desenvolvimento na porta 4885 (`P=<porta>` muda; `SITE=<endereço>` aponta para outro site, também o que está no ar); as imagens e o vídeo saem numa pasta `saida`, criada ao lado delas e fora do git.

Acessibilidade e Compara também estão em `docs/revisao-site/atelie/FERRAMENTAS.md`. O `ferramentas/coordenacao/confere.sh` (tipos, testes e montagem) está em `docs/coordenacao/LEIA.md`, seção 4.
