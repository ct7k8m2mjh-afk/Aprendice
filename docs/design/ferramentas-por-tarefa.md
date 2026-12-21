# Ferramentas por tarefa (dono, 13/12/2026)

Regra do dono: "precisa ser usado os dois [Chrome DevTools e Nano Banana]. Façam com que as sessões usem e calculem sempre o que será melhor para determinada tarefa."

**Regra do dono (21/12/2026): o Higgsfield está liberado para gerar imagens** ("entao pode usar o higgsfield. liberado O USO DE HIGGSFIELD PARA GERAR IMAGENS"). Isso revoga a proibição de 20/12/2026, que mandava gerar só pelo plugin Nano Banana. As ilustrações continuam saindo do modelo Nano Banana 2 por um destes caminhos:
- o plugin (`.claude/skills/nano-banana-2/`, API do Gemini);
- o conector Higgsfield (modelo `nano_banana_2`).

Em 21/12/2026 a API do Gemini recusava gerar imagens por um problema de cobrança na conta do Google (erro 403), e por isso o dono liberou o Higgsfield. No mesmo dia a conta do Google voltou e o dono mandou trocar para ela ("Troca para o Google"). O caminho preferido é o plugin; o Higgsfield continua permitido.

Antes de cada tarefa visual, a sessão escolhe a ferramenta por esta tabela e diz em uma linha qual usou e por quê. Na dúvida, testa duas e fica com a que respeita melhor a identidade (cores, fontes, A do logo, giz lima). Base: testes com arquivos reais em 13/12/2026 (página "Ferramentas de design").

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
| Ideias de comportamento (flashcards, sequência, teclado) | 21st `find` (grátis), só estrutura, nunca a aparência | — | 21st `create` (pago) |
| Lint rápido de cores fixas no código | 21st `check` | impeccable | — |
| Post e capa de rede social | HTML próprio renderizado; Adobe Express só se o dono quiser editar lá (conferir fontes) | — | — |
| Fontes | as do sistema (CLAUDE.md, princípio 8) | — | trocar sem aprovação |
| Tela nova inteira | desenho próprio no sistema do protótipo | — | Stitch (chave recusada, exige login Google) |

Toda mudança visual continua indo antes à página de aprovação, e só vai ao site com o Sim do dono.
