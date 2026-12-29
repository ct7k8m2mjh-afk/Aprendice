# Ferramentas por tarefa (dono, 13/12/2026)

Regra do dono: "precisa ser usado os dois [Chrome DevTools e Nano Banana]. Façam com que as sessões usem e calculem sempre o que será melhor para determinada tarefa."

**Regra do dono (21/12/2026): o Higgsfield está liberado para gerar imagens** ("entao pode usar o higgsfield. liberado O USO DE HIGGSFIELD PARA GERAR IMAGENS"). Isso revoga a proibição de 20/12/2026, que mandava gerar só pelo plugin Nano Banana. As ilustrações continuam saindo do modelo Nano Banana 2 por um destes caminhos:
- o plugin (`.claude/skills/nano-banana-2/`, API do Gemini);
- o conector Higgsfield (modelo `nano_banana_2`).

Em 21/12/2026 a API do Gemini recusava gerar imagens por um problema de cobrança na conta do Google (erro 403), e por isso o dono liberou o Higgsfield. No mesmo dia a conta do Google voltou e o dono mandou trocar para ela ("Troca para o Google"). O caminho preferido é o plugin; o Higgsfield continua permitido. Em 22/12/2026 o plugin parou de novo, agora por falta de crédito pré-pago na conta do Google (erro 402): até ele recarregar, só o Higgsfield gera.

**Gastar pouco ao gerar (dono, 22/12/2026):** "não dá para ficar gastando créditos refazendo coisas mínimas". Em lote:
1. Primeiro, reaproveitar desenho que já existe e serve.
2. Testar 4 ou 5 imagens bem diferentes entre si, com gente, com objeto e com cena larga, e só depois mandar o resto. O que falhar no teste falharia no lote inteiro.
3. Escrever no pedido o que mais deu errado até aqui: rosto com olhos, nariz e boca (a frase "sem rosto nas coisas" apagou o rosto das pessoas); margem larga nos quatro lados; formato quadrado, com as partes uma em cima da outra em vez de lado a lado; fundo liso, sem moldura, céu ou painel; a cor do fundo proibida em roupa e objeto.
4. Defeito pequeno (cor de uma peça, linha a mais, posição das partes) se acerta por programa, sem gerar de novo. Gerar outra vez só quando a cena está errada.
5. Desenho de flashcard é ilustração gerada, e não desenho por código (dono, 22/12/2026, `flash-desenho-codigo-2`: "Faz por creditos"). O código serve para acertar a imagem pronta: mudar uma peça de lugar, refazer uma seta ou uma linha, fechar um corte.

Antes de cada tarefa visual, a sessão escolhe a ferramenta por esta tabela e diz em uma linha qual usou e por quê. Na dúvida, testa duas e fica com a que respeita melhor a identidade (cores, fontes, A do logo, giz lima). Base: testes com arquivos reais em 13/12/2026 (página "Ferramentas de design").

**Referência antes de fazer (dono, 29/12/2026):** "quando você incrementar qualquer tipo de botao ou funcionalidade nova verifique conectores como referencia 21st, nano banana" e "COLOQUE ISSO NA REGRA DE TODAS AS SESSOES. BUSCAR REFERENCIAS ANTES DE FAZER E ESPECIFIQUE OS CONECTORES". Vale para todas as sessões, antes de começar; a regra está no `CLAUDE.md`.

## Obrigatórias

| Quando | Ferramenta | Como |
|---|---|---|
| Antes de publicar qualquer mudança visual | **Chrome DevTools** (MCP `chrome-devtools`) | `lighthouse_audit` (acessibilidade, boas práticas) e gravação de desempenho (CLS, LCP) na tela alterada, em 1440×900, claro e escuro. Nada piora em relação ao que está no ar. O placar vai junto do aviso de publicação. Se o MCP não carregar, usar o Lighthouse pela linha de comando com o Chromium do ambiente. |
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
| Fontes | as do sistema (CLAUDE.md, princípio 8) | — | trocar sem aprovação |
| Tela nova inteira | desenho próprio no sistema do protótipo | — | Stitch (chave recusada, exige login Google) |

Toda mudança visual continua indo antes à página de aprovação, e só vai ao site com o Sim do dono.
