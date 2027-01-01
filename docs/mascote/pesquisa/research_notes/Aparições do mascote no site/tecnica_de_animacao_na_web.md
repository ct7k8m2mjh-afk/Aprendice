# Técnica de animação na web para um personagem animado interativo (estado em dezembro de 2026)

Notas de pesquisa feitas em 21/12/2026. Ponto de partida considerado: um PNG em alta resolução com transparência e dois loops de vídeo pré-renderizados (parado e andando), 24 quadros por segundo, com transparência. Alvo: site no computador, em Chrome, Edge, Firefox e Safari. Cada afirmação traz o link de onde saiu; o que veio só de resumo de busca, de fonte única ou de fonte interessada (fabricante) está marcado. Nomes de API e citações ficam no idioma original.

Aviso sobre versões: várias fontes de 2026 citam números altos de versão (Chrome 157, Firefox 159 e 162). Registrei os números e as datas como as fontes dão; não conferi no calendário oficial de lançamentos de cada navegador.

## 1. Vídeo com transparência na web em 2026 (VP9/AV1 WebM com alfa, HEVC com alfa, "stacked alpha")

### Takeaway
Não existe um único arquivo de vídeo com alfa que toque nativamente nos quatro navegadores: o caminho nativo ainda é o par WebM VP9+alfa (Chrome, Edge, Firefox) e HEVC+alfa (Safari). A técnica "stacked alpha" (cor em cima, máscara de alfa embaixo, juntadas num shader WebGL) em AV1, com HEVC de reserva, é a recomendação mais bem documentada: no exemplo medido ficou com 460 kB contra 1,1 MB (VP9) e 3,4 MB (HEVC nativo), e de quebra entrega um canvas WebGL onde dá para recolorir e camuflar o personagem.

### Cited Findings

**Suporte nativo por navegador**
- VP9 com alfa em WebM funciona em Chrome e Firefox; no exemplo do autor o arquivo ficou com 1,1 MB — [Jake Archibald, "Video with alpha transparency on the web" (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- O Chrome toca alfa em WebM (VP8/VP9) desde a versão 31 — [developer.chrome.com, "Alpha transparency in Chrome video"](https://developer.chrome.com/blog/alpha-transparency-in-chrome-video/) (via resumo de busca)
- Safari: "Safari supports VP9, but it doesn't support VP9 with transparency." — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/). Relatos em fórum descrevem o WebM com alfa aparecendo com fundo preto no Safari — [fórum Babylon.js, "Transparent Video"](https://forum.babylonjs.com/t/transparent-video/47736)
- O bug do WebKit "VP9 with transparency plays back incorrectly" (aberto em 26/06/2024) está **RESOLVED FIXED**: a correção foi ligada a um pull request em 13/05/2026 e o commit entrou no ramo principal em 10/11/2026. A página **não diz em qual versão do Safari** a correção sai; o campo de versão cita Safari Technology Preview, e em 28/10/2026 um usuário ainda relatou problema ao rolar a página com um vídeo vertical (774x1000) — [WebKit Bugzilla 275908](https://bugs.webkit.org/show_bug.cgi?id=275908)
- HEVC com alfa é o caminho do Safari; foi apresentado pela Apple na WWDC 2019 (iOS 13 e macOS Catalina) — [Apple WWDC19, sessão 506](https://developer.apple.com/videos/play/wwdc2019/506/). No exemplo do autor o HEVC nativo com alfa ficou com 3,4 MB e "The HEVC must appear first" na ordem dos `<source>`; o alfa é "an Apple extension to the format" — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- Não encontrei nenhuma fonte dizendo que Chrome ou Edge tocam HEVC **com alfa**; decodificar HEVC por hardware no Chromium não prova suporte a alfa — [guia comunitário de HEVC no Chromium](https://fr.github.com/StaZhu/enable-chromium-hevc-hardware-decoding) (via resumo de busca)
- AV1 não tem alfa no vídeo; só o contêiner AVIF acrescenta. AVIF animado em `<img>` foi o menor nativo (504 kB), mas no Safari "It looks a real mess, and its horrendously slow", Chrome e Firefox têm dificuldade de chegar a 60 quadros por segundo, e `<img>` animado não tem pausa, controle, `<source>` de reserva nem bufferização — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- No celular (fora do alvo principal): "Chrome Android gets the alpha channel wrong" (corrigido no Canary na época do artigo) e "Playback often stalls on Firefox for Android" — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)

**Técnica "stacked alpha"**
- O vídeo é codificado com o dobro da altura: metade de cima com a cor, metade de baixo com o alfa em tons de cinza; "a WebGL fragment shader can be used to efficiently apply the bottom half as a mask to the top half". O shader lê a cor em `vec2(x, y * 0.5)` e o alfa em `0.5 + y * 0.5` (canal `.r`) — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- Tamanhos no exemplo do autor (resolução e duração não informadas no artigo): AV1 empilhado 460 kB (cerca de 58% menor que o VP9 de 1,1 MB e 86% menor que o HEVC nativo de 3,4 MB); a metade do alfa acrescenta só 8 kB; HEVC empilhado 1,14 MB (66% menor que o HEVC nativo) — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- Quem usa cada arquivo: AV1 é "used by Chrome, Firefox, and Safari on iPhone 15 Pro or M3 MacBook Pro & newer"; HEVC para o Safari nos demais aparelhos (o Safari só decodifica AV1 com hardware) — [README do `stacked-alpha-video`](https://github.com/jakearchibald/stacked-alpha-video)
- Existe um componente pronto: `<stacked-alpha-video>`, "A ~2 kB web component for rendering video with transparency, efficiently", licença Apache-2.0. Ele envolve um `<video autoplay crossorigin muted playsinline loop>` com dois `<source>` (`video/mp4; codecs=av01.0.08M.08.0.110.01.01.01.1` e `video/mp4; codecs=hvc1.1.6.H120.b0`); o `<video>` interno fica `display: none` e continua sendo o controle de reprodução. As funções de baixo nível são exportadas em `stacked-alpha-video/gl-helpers`: `setupGLContext(canvas)`, `setPremultipliedAlpha(ctx, true)`, `drawVideo(ctx, video)` — [README do `stacked-alpha-video`](https://github.com/jakearchibald/stacked-alpha-video)
- Como usa um `<video>` de verdade para baixar, "it can also start fetching before JS loads" — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)

**Codificação (ffmpeg)**
- Cadeia de filtros: converter para `yuva444p`, `split`, `alphaextract` e `vstack`. AV1: `libaom-av1`, `-crf 45`, `-cpu-used 3` (não descer abaixo de 3), `-pix_fmt yuv420p`, duas passadas, `-movflags +faststart`. HEVC: `libx265`, `-crf 30`, `-preset veryslow`, `-tag:v hvc1` (precisa de CRF bem mais baixo que o AV1). Comandos completos no README — [README do `stacked-alpha-video`](https://github.com/jakearchibald/stacked-alpha-video); [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)
- VP9 nativo para comparação: `libvpx-vp9`, `-crf 45`, `-b:v 0`, duas passadas. HEVC nativo com alfa só no macOS (`hevc_videotoolbox`, `-alpha_quality`), e o autor diz que o resultado do ffmpeg é ruim e cerca do dobro do tamanho do Apple Compressor — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)

**Armadilhas de cor e pré-multiplicação**
- Se a borda transparente ficar escura demais, é porque a cor veio pré-multiplicada pelo alfa: usar o atributo `premultipliedalpha` ou desfazer na codificação com `unpremultiply=inplace=1` — [README do `stacked-alpha-video`](https://github.com/jakearchibald/stacked-alpha-video)
- Faixa limitada (16–235 em vez de 0–255) economiza cerca de 15% mas pode criar degraus em degradês; o Chrome tem bugs com faixa completa; a saída sugerida é formato de 10 bits (`yuva444p10le` na entrada, `yuv444p10le` na saída) — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)

**Reprodução automática**
- A mídia pode tocar sozinha se pelo menos uma condição valer; a que interessa: "The audio is muted or its volume is set to 0". O bloqueio "is not applied to `<video>` elements when the source media does not have an audio track, or if the audio track is muted" — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- "It is strongly recommended that you use the `autoplay` attribute whenever possible"; `playsinline` é "required for autoplay in Safari"; `play()` devolve uma `Promise` que rejeita com `NotAllowedError` quando o navegador bloqueia — tratar esse caso mostrando o quadro parado — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- No Firefox, `media.block-autoplay-until-in-foreground` é `true` por padrão: aba em segundo plano não começa a tocar até vir para a frente — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)

**Sincronizar o canvas com os quadros do vídeo**
- `requestVideoFrameCallback()` dispara quando um quadro do vídeo vai para o compositor, na "lesser rate between the video's rate and the browser's rate" (vídeo de 25 quadros por segundo em tela de 60 Hz: 25 chamadas por segundo). Suporte: Chrome 83, Edge 83, Firefox 132 (29/10/2024), Safari 15.4 (14/03/2022) — [web.dev, rVFC](https://web.dev/articles/requestvideoframecallback-rvfc); [caniuse](https://caniuse.com/mdn-api_htmlvideoelement_requestvideoframecallback)
- É "best effort": o callback roda na thread principal e pode chegar um vsync atrasado; o elemento de vídeo não garante busca exata por quadro, e para isso a página indica WebCodecs — [web.dev, rVFC](https://web.dev/articles/requestvideoframecallback-rvfc)
- WebCodecs (`VideoDecoder`): Firefox no computador desde a 130; Safari 26.0 em diante com suporte completo (16.4 a 18.7 parcial); sem suporte no Firefox para Android — [caniuse, WebCodecs](https://caniuse.com/webcodecs) (via resumo de busca)

**Custo de mandar vídeo para textura**
- O Safari tem histórico de regressões nesse caminho: "REGRESSION (Safari 15): WebGL Video Texture Performance Regression" e "Major WebGL video texture performance regression in iOS 14 beta" — [WebKit 231031](https://bugs.webkit.org/show_bug.cgi?id=231031); [WebKit 216250](https://bugs.webkit.org/show_bug.cgi?id=216250). A causa citada é cair do caminho por hardware para conversão em software.
- No Chrome, um exemplo de vídeo do three.js mediu 0,7 ms na etapa `texImage2D` — [fórum Unity](https://discussions.unity.com/t/video-player-render-to-texture-performance-issue-in-webgl-on-chrome/756187) (relato, não medição formal)

**Emenda do loop**
- Há relatos de pequena travada no ponto de reinício com o atributo `loop`: a Mozilla mantém um pedido aberto de "seamless looping" e um usuário relata "slight lag when restarting" no Firefox que não ocorre no Chrome — [Bugzilla 1498733](https://bugzilla.mozilla.org/show_bug.cgi?id=1498733); [suporte Mozilla](https://support.mozilla.org/ar/questions/1351425) (via resumo de busca). No Safari do iPhone com HLS, a Mux achou travada no início da 3ª volta e contornou reiniciando por script — [Mux (2021)](https://mux.com/blog/mobile-safari-hls-bug-with-short-form-looping-videos)

### Inferences
- Para este projeto, "stacked alpha" é o caminho mais forte porque resolve três coisas de uma vez: um par de arquivos (AV1 + HEVC) cobre os quatro navegadores, o arquivo é menor, e o personagem já nasce dentro de um shader WebGL — o mesmo shader pode recolorir, camuflar, dissolver e desenhar o olho (seções 3 e 4). Com vídeo nativo num `<video>` solto, a recoloração por código fica limitada a filtros CSS.
- Não contar com WebM com alfa no Safari em dezembro de 2026: a correção entrou no código do WebKit em novembro de 2026, mas não há confirmação de versão publicada, e usuários de versões anteriores continuarão sem ela por anos.
- O vídeo tem 24 quadros por segundo, então a textura só precisa ser reenviada 24 vezes por segundo (no `requestVideoFrameCallback`), enquanto o shader pode redesenhar a cada quadro da tela (60 ou 120 Hz) para animar cor, dissolução e olho com fluidez usando a última textura.
- Como os loops são curtos, vale considerar decodificar todos os quadros uma vez e guardar em texturas (atlas ou uma textura por quadro): elimina a travada da emenda do loop, a imprecisão de busca do `<video>` e a dependência de `playbackRate`, e permite controlar o quadro por código. O custo é memória (ver seção 2).
- No Safari em Macs sem decodificador AV1 por hardware, o arquivo de reserva HEVC empilhado é o que toca; por isso os dois arquivos são obrigatórios, não opcionais.

### Gaps
- Não achei em qual versão do Safari a correção de VP9 com alfa (bug 275908) chega ao público.
- Não achei medição formal e recente (2026) do custo de vídeo para textura em cada navegador; só relatos em rastreadores de bugs, vários antigos.
- Não confirmei o estado de HEVC com alfa no Chromium (nenhuma fonte encontrada, a favor ou contra).
- Os tamanhos citados (460 kB etc.) são de um único vídeo de exemplo sem resolução informada; o ganho real para os nossos loops precisa ser medido.
- Não pesquisei a política de autoplay específica do Chrome e do Safari além do guia da MDN (que aponta para as páginas de cada um).

## 2. Rive, Lottie, sprite sheet, vídeo ou 3D em tempo real para um mascote interativo

### Takeaway
Para um personagem que já existe como render 3D, vídeo (seção 1) e sprite sheet reaproveitam os quadros prontos com o visual exato; Rive dá a melhor interatividade (máquina de estados, osso e malha sobre imagem, seguir o ponteiro), mas exige reanimar o personagem à mão a partir de camadas recortadas; 3D em tempo real exige o modelo e o esqueleto, que não temos. Lottie é o menos adequado para personagem com volume.

### Cited Findings

**Rive**
- Tamanho do runtime web (página atualizada em janeiro de 2026, compressão brotli -9): `canvas-lite` 707 KB sem compressão e 222 KB comprimido; `canvas` 1728 KB e 567 KB; `webgl2` 2179 KB e 648 KB. "The majority of the size is the WASM library" — [Rive docs, runtime sizes](https://rive.app/docs/runtimes/runtime-sizes.md)
- `@rive-app/canvas-lite` tem a mesma API do `canvas`, mas sem os motores de texto, layout, áudio e scripting — [npm `@rive-app/canvas-lite`](https://npmjs.com/package/@rive-app/canvas-lite) (via resumo de busca)
- A própria Rive afirma arquivos 10 a 15 vezes menores que o Lottie JSON equivalente, com um exemplo de 240 KB recriado em 16 KB (fonte interessada) — [Rive, "Rive as a Lottie alternative"](https://rive.app/blog/rive-as-a-lottie-alternative). Outro caso citado: um Lottie de cerca de 24 KB virando cerca de 2 KB — [Callstack](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation)
- Imagem raster pode ser deformada: "Add a mesh to a raster image, then bind its vertices to one or more bones. Weighted vertices allow the image to bend and stretch smoothly." — [Rive docs, bones](https://rive.app/docs/editor/manipulating-shapes/bones) (via resumo de busca); há importação de PSD e deformação por malha — [Rive blog](https://rive.app/blog/new-features-released-mesh-deformation-and-psd-support)
- Seguir o ponteiro é recurso nativo da máquina de estados, com o listener "Pointer Move" (exemplo oficial: avatar 2.5D) — [Rive marketplace, avatar com pointer tracking](https://rive.app/marketplace/2911-6075-rive-2-25d-avatar-with-pointer-tracking/)
- Duolingo (blog próprio, 10/11/2022): dez personagens, mais de 20 formatos de boca por personagem; "The State Machine's powerful system is what allowed this project to be feasible on a grand scale."; o app usa os tempos do áudio para acionar a máquina de estados; um único arquivo de runtime é entregue aos engenheiros — [Duolingo blog](https://blog.duolingo.com/world-character-visemes)
- A Rive relata que a personagem da videochamada do Duolingo tem boca, expressões e câmera dirigidas pela máquina de estados, com transições misturadas em tempo de execução em vez de pré-animadas (fonte interessada) — [Rive blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life). O Duolingo contrata "creative technologists" para a lógica avançada de máquina de estados — [Rive blog, julho de 2024](https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff)
- Preço: a página oficial lista exportar `.riv` no plano gratuito com tela de abertura da Rive; planos pagos exportam sem ela. As fontes divergem sobre nomes e valores dos planos pagos (US$ 9 por assento por mês em sites de terceiros; US$ 32 no trecho da página oficial) — [Rive pricing](https://rive.app/pricing); [Rive docs, exporting](https://rive.app/docs/editor/exporting) (conferir antes de decidir)

**Lottie / dotLottie**
- O player web oficial (`dotlottie-web`) é um núcleo Rust + WASM sobre o motor ThorVG, com renderizadores por software, WebGL2 e WebGPU — [GitHub LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web); [LottieFiles blog](https://lottiefiles.com/blog/working-with-lottie-animations/hardware-accelerated-lottie-on-the-web-dotlottie-web-now-ships-webgl-webgpu)
- Máquinas de estado existem no formato `.lottie`: estados, transições, interações e entradas ficam no arquivo e o player executa — [LottieFiles docs, state machines](https://docs.lottiefiles.com/en/runtimes/distributions/js/v0.x/interactivity/state-machines)
- Tamanho do runtime: as fontes da própria LottieFiles divergem — cerca de 500 KB comprimido de WASM baixado de CDN — [LottieFiles docs, core concepts](https://docs.lottiefiles.com/en/runtimes/distributions/js/v0.x/core-concepts.md) — contra cerca de 150 KB — [lottiefiles.com/dotlottie](https://lottiefiles.com/dotlottie)
- A LottieFiles responde que o `.lottie` compacta JSON e recursos e que o ecossistema é mais aberto (fonte interessada) — [LottieFiles, "LottieFiles or Rive"](https://lottiefiles.com/blog/working-with-lottie-animations/lottiefiles-or-rive)

**Sprite sheet (quadros em atlas)**
- Limites no Safari do iPhone: canvas de no máximo 16.777.216 pixels de área — [pqina.nl](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/); limite histórico de 4096 x 4096 no iOS, com pedido de 2024 para subir a 8192 x 8192 — [WebKit 230855](https://bugs.webkit.org/show_bug.cgi?id=230855); [WebKit 271002](https://bugs.webkit.org/show_bug.cgi?id=271002); e há um teto de memória total de canvas (relatos de 224 MB a 384 MB conforme a versão) — [pqina.nl](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/)
- A alternativa "imagem animada" (AVIF em `<img>`) não serve para personagem interativo: sem controle de reprodução, lenta no Safari — [Jake Archibald (2024)](https://jakearchibald.com/2024/video-with-transparency/)

**3D em tempo real (three.js / glTF)**
- Para personagem animado, a compressão Draco não mexe em trilhas de animação nem em morph targets; Meshopt comprime animação e é o indicado para malhas animadas — [Needle Engine docs](https://needle.gitbook.io/needle-engine/documentation/how-to-guides/optimization/index); [guia de otimização de GLB](https://app.cinevva.com/guides/optimize-glb-for-web)
- Peso dos decodificadores, segundo um guia de terceiros: WASM do Draco do three.js 286 KB mais 58 KB de invólucro (719 KB na versão só JavaScript); KTX2 reduz principalmente memória de GPU, não o download; texturas de personagem limitadas a 1024 ou 2048 px — [guia de otimização de GLB](https://app.cinevva.com/guides/optimize-glb-for-web)
- WebGPU (artigo de 25/11/2025): Chrome e Edge desde a 113; Firefox 141 no Windows e 145 no macOS (só Apple Silicon com macOS Tahoe 26); Safari 26; Linux, Android e Macs Intel no Firefox ainda em andamento — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)

### Inferences
- O que seria preciso para refazer o personagem em cada formato (síntese minha, a partir das fontes acima):

| Caminho | O que precisa ser produzido | Peso típico a baixar | Interatividade | Risco principal |
|---|---|---|---|---|
| Vídeo "stacked alpha" | Só recodificar os dois loops que já existem | Centenas de kB por loop + ~2 kB de código | Trocar de clipe, velocidade, shader por cima | Emenda do loop; transições entre clipes precisam ser planejadas |
| Sprite sheet em WebGL | Extrair os quadros dos loops para um atlas | Maior que vídeo (imagens sem compressão entre quadros) | Controle exato de quadro, shader por cima | Memória: largura x altura x 4 bytes por quadro |
| Rive | Recortar o PNG em camadas (corpo, membros, partes do olho), montar ossos e malhas, reanimar parado e andando, montar máquina de estados | Runtime 222 a 648 KB comprimido + arquivo `.riv` com as imagens | A melhor: estados, mistura, seguir ponteiro nativo | Trabalho manual de animador; o volume 3D fica "chapado" na textura (2.5D) |
| Lottie | O mesmo recorte em camadas, sem o mesmo apoio a osso e malha | Runtime de 150 a 500 KB (fontes divergem) | Máquina de estados existe, menos madura para personagem | Pior encaixe para personagem com volume |
| 3D em tempo real | Modelo 3D, esqueleto, materiais e animações (não temos; só os renders) | Biblioteca 3D + decodificadores + modelo | Total: qualquer ângulo, olho girando de verdade, qualquer taxa de quadros | Custo mais alto; o visual pode não bater com o render original |

- Conta de memória para sprite sheet (cálculo meu): um quadro de 512 x 512 em RGBA ocupa 1 MiB descomprimido; 48 quadros ocupam 48 MiB; um atlas de 4096 x 4096 guarda 64 quadros de 512 x 512 e ocupa 64 MiB. Em resolução maior o custo sobe com o quadrado do lado.
- O caso Duolingo mostra que Rive compensa quando há muitos estados combináveis (dezenas de bocas vezes poses). Para um mascote com poucos clipes e o visual de render 3D como identidade, o ganho é menor e o custo de reanimar é alto.
- Uma combinação possível: manter os loops pré-renderizados como corpo e fazer só o olho (e talvez sobrancelha ou piscada) como camada desenhada por código — pega a fidelidade do render e a interatividade onde ela importa.

### Gaps
- Não achei o tamanho atual da biblioteca three.js comprimida nem um total medido para "personagem animado + decodificadores".
- Não confirmei se o runtime da Rive permite trocar a cor de uma imagem raster em tempo de execução (para camuflagem); as fontes lidas só tratam de deformação.
- Não confirmei, com fonte, que o Lottie não tem ossos e malha sobre imagem; é conhecimento geral meu.
- Os números de "10 a 15 vezes menor" vêm da própria Rive; não achei medição independente.
- Não achei fonte independente e recente sobre quem mais usa cada tecnologia em mascotes de sites além do Duolingo.

## 3. Shaders para camuflar e revelar; dá para ler a página atrás do canvas?

### Takeaway
Em dezembro de 2026 nenhum navegador deixa um canvas ler os pixels da página que está atrás dele de forma que funcione nos quatro: HTML-in-Canvas é só Chromium (estável no Chrome 157) e desenha apenas filhos do próprio canvas; `backdrop-filter` com filtro SVG só funciona no Chromium; `element()` só no Firefox. A camuflagem que funciona em todos é a "falsa": o código já sabe a cor do fundo da página e a entrega ao shader, que troca a cor do personagem por ela em OKLab mantendo a luminância como relevo, e revela com dissolução por ruído.

### Cited Findings

**Ler a página atrás do canvas — o que existe de fato**
- HTML-in-Canvas: "Chrome 157 marks the official stable release of the HTML-in-Canvas API" (post de 26/10/2026). Usa `content="drawable"` no `<canvas>`, atributo `drawable` nos filhos, `drawElementImage()` no contexto 2D, `updateElementGeometry()` para WebGL/WebGPU e evento `paint`. Já há integrações: `THREE.HTMLTexture`, `BABYLON.HtmlTexture`, `HTMLSource` no PixiJS v8.19.0+. A página não cita outros navegadores — [developer.chrome.com, HTML-in-Canvas](https://developer.chrome.com/blog/html-in-canvas)
- Só dá para desenhar descendentes do canvas marcados como `drawable` ("An exception is thrown if `drawElementImage()` is called with an element without the `drawable` attribute"); conteúdo de outra origem, cores do sistema, links visitados e marcas de corretor ortográfico não são pintados; ainda é "a living explainer" no WICG, não um padrão; rolagem e animação em thread separada ainda não são suportadas — [WICG/html-in-canvas](https://github.com/WICG/html-in-canvas)
- Histórico: teste de origem do Chrome 148 ao 150, depois estendido; os nomes mudaram entre o teste e a versão estável (o teste usava `layoutsubtree`, `texElementImage2D`, `copyElementImageToTexture`) — [developer.chrome.com, origin trial](https://developer.chrome.com/blog/html-in-canvas-origin-trial); [blink-dev](https://groups.google.com/a/chromium.org/g/Blink-dev/c/t_nGEmJ_v4s) (via resumo de busca). A Microsoft listou o mesmo teste no Edge com fim em 20/10/2026 — [Edge origin trials](https://developer.microsoft.com/en-us/microsoft-edge/origin-trials/trials/a297467e-0030-4c4c-8739-48e130026c03)
- `backdrop-filter: url(#filtro-svg)` (efeito de refração com `feDisplacementMap`): funciona no Chromium; no WebKit o bug "backdrop-filter: url(#some-svg-filter) doesn't work with SVG filters like feDisplacementMap" continua **NEW** (aberto em 21/09/2022, última alteração em 05/09/2026), com pull requests abertos em julho e setembro de 2026 e nenhum commit registrado — [WebKit 245510](https://bugs.webkit.org/show_bug.cgi?id=245510). No Firefox há bug aberto dizendo que `backdrop-filter` ainda não aceita grafos de filtro SVG — [Bugzilla 1808785](https://bugzilla.mozilla.org/show_bug.cgi?id=1808785). Um exemplo público relata travamento do Chrome com certa montagem de `feDisplacementMap` — [CodePen](https://codepen.io/chriskirknielsen/pen/xbbbRKZ) (via resumo de busca)
- `element()` do CSS (usar um elemento vivo como imagem): suportado só no Firefox (desde a versão 4, com prefixo `-moz-element()`); Chrome, Edge e Safari não suportam — [caniuse](https://caniuse.com/css-element-function); [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/-moz-element)

**Recursos de CSS que funcionam nos quatro navegadores**
- `mix-blend-mode` é Baseline "Widely available", disponível em todos desde janeiro de 2020 — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode)
- Definições da especificação: `luminosity` — "Creates a color with the luminosity of the source color and the hue and saturation of the backdrop color."; `color` — "Creates a color with the hue and saturation of the source color and the luminosity of the backdrop color."; `soft-light` — "Darkens or lightens the colors, depending on the source color value."; `multiply` — "The source color is multiplied by the destination color and replaces the destination." Aplicar um modo diferente de `normal` "must establish a new stacking context" — [W3C Compositing and Blending Level 1](https://www.w3.org/TR/compositing-1/)
- `mask-image` sem prefixo: Baseline desde dezembro de 2023 (Chrome 120 em diante sem prefixo) — [MDN](https://developer.mozilla.org/docs/Web/CSS/mask-image); [caniuse](https://caniuse.com/mdn-css_properties_mask-image)
- `oklch()` é Baseline "Widely available" desde maio de 2023; a sintaxe relativa (`oklch(from <cor> l c h)`) entrou no Chrome 119 — [MDN, oklch()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch); [developer.chrome.com](https://developer.chrome.com/blog/css-relative-color-syntax)

**Revelar por dissolução com ruído**
- Um ruído (Perlin) decide quais fragmentos somem: descarta-se o fragmento cujo ruído está abaixo do progresso e pinta-se de cor de borda os que estão logo acima; a faixa do controle de progresso (`uProgress`) deve passar um pouco dos limites do ruído para dissolver por completo e para voltar por completo; brilho na borda com passada de bloom — [Codrops, 17/02/2025](https://tympanus.net/codrops/2025/02/17/implementing-a-dissolve-effect-with-shaders-and-particles-in-three-js/) (via resumo de busca)
- Variante com dois `smoothstep`: um para a máscara "fica/some" e outro deslocado pela largura da borda, gerando uma faixa estreita de brilho que segue a frente de dissolução; `smoothstep` em vez de `step` suaviza o serrilhado — [GameDev.net ShaderLab](https://gamedev.net/shaderlab/14-sprite-dissolve-effect/) (via resumo de busca)

**Recolorir em espaço perceptual (OKLab / OKLCH)**
- A conversão para OKLab espera sRGB **linearizado** (faixa 0 a 1); textura em sRGB precisa ter a curva de gama desfeita antes — [docs.rs, crate oklab](https://docs.rs/oklab/1.1.0) (via resumo de busca)
- Há implementações prontas em GLSL publicadas como gists (conteúdo não aberto por mim) — [gist 1](https://gist.github.com/akella/059d9877b90f966c9181ffa2bc5ffd65); [gist 2](https://gist.github.com/mattdesl/5612a41e5d69246f2b807ca1f272807d)

### Inferences
- Receita de camuflagem que funciona nos quatro navegadores (síntese minha): o site conhece o próprio fundo (cor de tema via `getComputedStyle`, ou a mesma imagem de fundo). O shader recebe essa cor como `uniform`, converte o pixel do personagem para OKLab, e mistura conforme um controle `camo` de 0 a 1: os canais de cor (a, b) vão para os da página; a luminosidade vai para a da página **mais** uma pequena parcela da variação de luminosidade do personagem. Esse resto de luminância é o "relevo falso": o personagem vira um alto-relevo na cor da página. Com `camo = 1` e relevo zero, ele some; a revelação é animar `camo` e o limiar da dissolução.
- A conta de cor deve ser feita com a cor não pré-multiplicada e em luz linear, pré-multiplicando de novo só na saída; caso contrário as bordas escurecem (mesmo problema descrito na seção 1).
- Versão só com CSS, sem shader: `mix-blend-mode: luminosity` no personagem faz exatamente "luminosidade do personagem + matiz e saturação do fundo", lendo o fundo real por baixo, em todos os navegadores. Limite: sobre fundo branco ou cinza o resultado é o personagem em cinza (não some), porque o fundo não tem matiz; para sumir de verdade é preciso também achatar o contraste (por exemplo `filter: grayscale(1) contrast(...)` com `soft-light`) ou usar o shader.
- Refração "de verdade" do fundo (lente distorcendo o texto da página) não é viável nos quatro navegadores em 2026. Dá para fingir quando o fundo é liso ou é um padrão conhecido: o shader distorce uma cópia desse fundo, não a página real. Com HTML-in-Canvas daria para fazer de verdade só no Chromium e só se o conteúdo a distorcer fosse filho do canvas — mudança grande de arquitetura para um ganho restrito a um motor.
- O efeito "antes de aparecer fica só o olho" encaixa nessa receita: corpo com `camo = 1` (invisível ou só relevo tênue) e a camada do olho desenhada por cima sem camuflagem; a revelação parte do olho, usando a distância ao olho como parte do limiar da dissolução.
- Rotação de matiz por `filter: hue-rotate()` não é perceptualmente uniforme (opera numa matriz RGB); a rotação em OKLCH mantém claridade e croma. Isso é conhecimento geral; a busca não trouxe fonte.

### Gaps
- Não achei posição pública da Mozilla ou da Apple sobre implementar HTML-in-Canvas; o explicador só menciona "unique implementation challenges in Gecko".
- Não confirmei se o Edge estável já traz HTML-in-Canvas (só achei a página do teste de origem).
- Não abri os gists de OKLab em GLSL para conferir as matrizes; conferir contra o texto original do autor do OKLab antes de usar.
- Não achei fonte sobre custo de desempenho de `mix-blend-mode` sobre vídeo ou canvas.
- Não pesquisei técnicas de WebGPU específicas; nada do que foi levantado exige WebGPU, e WebGL2 cobre os quatro navegadores.

## 4. Olho seguindo o cursor em personagem 2D

### Takeaway
O padrão consolidado é: vetor do centro do olho até o cursor, limitado a um raio máximo, e a pupila ou íris deslocada por esse vetor com suavização. Para parecer esfera em vez de adesivo deslizando, o deslocamento é feito num shader que trata o olho como esfera falsa; em Rive isso é recurso nativo ("Pointer Move").

### Cited Findings
- Técnica base: pegar o centro de cada olho pela caixa do elemento, calcular o ângulo com `Math.atan2`, e limitar a distância com um `maxDistance` e `Math.hypot`, para a pupila nunca sair do globo — [CodePen de exemplo](https://codepen.io/vanessadavo/pen/wBoaRjb) (via resumo de busca)
- Variante em canvas: `Math.cos` e `Math.sin` do ângulo para posicionar a pupila num raio fixo — [CodePen](https://codepen.io/adammarcwilliams/pen/yZLQOe); explicação da trigonometria com suavização por GSAP — [Paradigma Digital](https://en.paradigmadigital.com/dev/cursor-tracking-gsap-bringing-mouse-movement-life/); versões didáticas em canvas e SVG — [DEV, canvas](https://dev.to/codeguppy/eyes-follow-the-mouse-pointer-5cl4); [DEV, SVG](https://dev.to/anomaly3108/make-svg-follow-cursor-using-css-and-js-2okp)
- Em shader, o padrão é receber a direção do olhar como `uniform`, convertê-la para o espaço local e limitar o deslocamento a limites de movimento — [Godot Shaders, olho estilo anime](https://godotshaders.com/shader/anime-style-eyes-procedural-anime-eye-shader/). Versão mais física: tratar o olho como esfera, refratar o raio na córnea e cruzar com o plano da íris para obter as coordenadas da íris — [Godot Shaders, "Refractive Procedural Eye"](https://godotshaders.com/shader/eye/) (ambos via resumo de busca; são shaders de motor de jogo, a ideia é portável para GLSL do WebGL)
- Em Rive: listener "Pointer Move" na máquina de estados (exemplo oficial de avatar 2.5D) — [Rive marketplace](https://rive.app/marketplace/2911-6075-rive-2-25d-avatar-with-pointer-tracking/); olho montado com ossos e restrições seguindo o cursor — [Rive marketplace, eye roll](https://rive.app/marketplace/20345-38249-interactive-eye-roll-animation-cursor-follower/); tutorial descrevendo "Target" + "Hit Area" ligada como listener de pointer move — [Medium, tutorial de mago em Rive](https://medium.com/all-by-design/animating-the-wizard-from-magician-design-with-rive-48c3c1ba7f3e)

### Inferences
- Fórmula prática (síntese): `d = cursor − centroDoOlho`; `dist = hypot(d)`; `direção = normalize(d)`; `deslocamento = direção × min(dist × ganho, raioMáximo)`. Aplicar com mola ou interpolação a cada quadro, nunca direto, para o olho ter peso e não tremer com o ruído do mouse.
- Esfera falsa em shader (síntese): dentro da máscara circular do olho, deslocar a textura da íris pelo vetor do olhar multiplicado por um fator que cai perto da borda (por exemplo raiz de 1 menos o quadrado da distância ao centro) e achatar a íris na direção do deslocamento. Assim a íris "dá a volta" na esfera em vez de escorregar, e a sombra e o brilho do globo ficam parados.
- Com corpo em vídeo pré-renderizado, o olho precisa ser uma camada separada: ou os loops são renderizados sem íris (só o globo), ou o olho é coberto por um olho desenhado por código cuja posição acompanha a cabeça em cada quadro (uma pequena tabela de posição do olho por quadro, extraída uma vez). Isso também viabiliza o estado "só o olho visível".
- Acabamento que dá vida: piscadas em intervalos irregulares, micro-movimentos quando o cursor está parado, olhar que "desiste" e volta ao centro após inatividade, pupila dilatando ao se aproximar. No celular não há cursor: usar o último toque, a rolagem ou um alvo interno.

### Gaps
- Não achei um exemplo público, em WebGL, de olho 2D com rotação de esfera falsa aplicado sobre sprite ou vídeo; as fontes são de motores de jogo.
- Não pesquisei a frequência de eventos `pointermove` nem `getCoalescedEvents()`; não deve ser gargalo, mas não tem fonte aqui.
- Os exemplos em CodePen vieram por resumo de busca; não abri o código de cada um.

## 5. Deixar loops pré-renderizados de 24 quadros por segundo mais suaves

### Takeaway
Interpolar por IA (RIFE 4.25 é o padrão recomendado pelo próprio projeto) funciona e é gratuito, mas o erro típico aparece justamente em membros finos e movimento rápido (fantasma, borda tremendo), e nenhuma das ferramentas trata o canal alfa. Dobrar para 48 não casa com telas de 60 Hz; se for interpolar, o alvo coerente é 60 quadros por segundo, com revisão quadro a quadro — e, se houver como, renderizar de novo na taxa final é melhor que interpolar.

### Cited Findings

**Ferramentas**
- Practical-RIFE: modelo mais novo listado 4.26 (21/09/2024); "Currently, it is recommended to choose 4.25 by default for most scenes."; sobre o 4.25, "It seems that the anime scenes have been significantly improved."; requisito "python <= 3.11"; licença MIT. Uso: `inference_video.py --multi=2 --video=video.mp4` (dobra), `--multi=4`, `--img=input/` para sequência de PNG, `--scale=0.5` para resolução alta, `--exp` (multiplica por 2 elevado a exp), `--fps`, `--montage` (lado a lado com o original). O README não trata de canal alfa nem dá números de velocidade — [GitHub hzwer/Practical-RIFE](https://github.com/hzwer/Practical-RIFE)
- FILM (Google Research): implementação em TensorFlow 2 voltada a movimento grande ("FILM transforms near-duplicate photos into a slow motion footage"); exige GPU NVIDIA com CUDA 11.2.1 e cuDNN 8.1.0, Python 3.9; `--times_to_interpolate` controla as subdivisões; licença Apache-2.0; o repositório "was archived by the owner on Oct 14, 2025. It is now read-only", com última mudança em 28/11/2022 — [GitHub google-research/frame-interpolation](https://github.com/google-research/frame-interpolation)
- `minterpolate` do ffmpeg: interpolação clássica por compensação de movimento, sem GPU; os defeitos típicos são erros de fluxo óptico com bordas "borradas em bolha" ao redor dos objetos, e é lento — [lista ffmpeg-user, jan/2021](https://ffmpeg.org/pipermail/ffmpeg-user/2021-January/051615.html). No relatório do desenvolvedor do filtro, só o método de busca `epzs` ficou utilizável; os outros geravam defeitos demais — [lista ffmpeg-devel, ago/2016](https://lists.ffmpeg.org/pipermail/ffmpeg-devel/2016-August/198268.html) (ambos via resumo de busca)

**Defeitos conhecidos**
- O próprio artigo do RIFE reconhece que métodos baseados em fluxo deixam defeitos nas bordas de movimento — [arXiv 2011.06294](https://arxiv.org/abs/2011.06294). Um estudo de 2025 com RIFE em basquete relata que os membros dos jogadores ficam com fantasma, a bola borra e as bordas de movimento oscilam — [arXiv 2511.11644](https://arxiv.org/pdf/2511.11644v1) (via resumo de busca; domínio diferente, sintoma igual)
- Em animação 2D, a pesquisa cita destruição de linhas e manchas fantasmas como os problemas a resolver — [arXiv 2111.12792 (ECCV 2022)](https://arxiv.org/abs/2111.12792); traços finos com muito movimento entre quadros "frequently result in blurring and artifacts" — [arXiv 2408.09131](https://arxiv.org/html/2408.09131v1) (ambos via resumo de busca)
- Num relato de usuário do Practical-RIFE, versões mais novas tinham menos defeitos, mas os que sobravam eram piores (personagem piscando em quadros alternados) — [issue 34](https://github.com/hzwer/Practical-RIFE/issues/34) (via resumo de busca)
- Há forte rejeição de animadores e críticos à interpolação por IA de animação para 60 quadros por segundo (texto de opinião) — [AV Club](https://www.avclub.com/ai-brained-sickos-who-upscale-anime-to-60-fps-need-to-be-stopped)

**Cadência na tela e `playbackRate`**
- Mostrar 24 quadros por segundo em tela de 60 Hz é o caso clássico de trepidação: como 60 não é múltiplo de 24, um quadro fica três atualizações na tela e o seguinte duas — [Fora Soft, judder](https://www.forasoft.com/learn/video-quality/articles-vqm/judder-stutter-frame-rate-artifacts) (via resumo de busca)
- O navegador apresenta quadros de vídeo na menor taxa entre a do vídeo e a da tela — [web.dev, rVFC](https://web.dev/articles/requestvideoframecallback-rvfc)
- Há relatos de engasgo ao mexer em `playbackRate`: no iPad, velocidades altas ficam "incredibly jerky" — [WebKit 208095](https://bugs.webkit.org/show_bug.cgi?id=208095); outros relatos citam pequena pausa (cerca de 90 ms) no Safari ao alterar a velocidade durante a reprodução e congelamentos no Firefox (via resumo de busca de rastreadores de bugs; relatos individuais, alguns antigos)

### Inferences
- Aritmética de cadência (cálculo meu): em tela de 60 Hz, 24 quadros por segundo dá o padrão irregular 3-2; **48 também fica irregular** (cada quadro dura 1,25 atualização: padrão 2-1-1-1); 30 e 60 ficam regulares. Em 120 Hz, 24, 30, 40 e 60 ficam regulares; 48 não. Portanto dobrar 24 para 48 só resolve em telas de 144 Hz ou 240 Hz; para a maioria (60 Hz) o alvo certo é 60.
- Ir de 24 para 60 significa que só 1 em cada 5 quadros finais é original; os outros 4 são inventados (em 2x, metade é original). O risco de defeito em braços e pernas sobe na mesma proporção. Caminho prático com RIFE: `--multi=5` (gera 120) e ficar com um quadro sim, um não.
- Como nenhuma ferramenta lida com alfa, o fluxo seguro é interpolar a cor sobre um fundo liso e a máscara de alfa como um segundo vídeo em tons de cinza, com o mesmo modelo, e conferir se as bordas das duas saídas coincidem. No formato "stacked alpha" as duas metades podem até ser interpoladas no mesmo quadro empilhado, mas isso precisa ser testado.
- Recomendação de processo: gerar a versão interpolada com `--montage`, revisar quadro a quadro mãos, pés e contornos finos, e manter só se não houver fantasma visível; ciclos de caminhada (movimento periódico, sem cortes) são dos casos mais favoráveis. Se a ferramenta que gerou os loops conseguir entregar 60 quadros por segundo direto, isso é preferível a interpolar.
- `playbackRate` não cria quadros: abaixo de 1 cada quadro fica mais tempo na tela (a 0,5 o loop de 24 vira 12 por segundo, visivelmente travado); acima de 1 fica mais rápido e fluido até o limite da tela. Para "movimentos rápidos e fluidos", a rapidez deve vir do deslocamento por código (seção 6) e de clipes pensados para isso, não de câmera lenta. No andar, casar a velocidade do clipe com a velocidade do deslocamento evita o pé "patinando".
- Com os quadros em textura e o índice controlado por código, dá para misturar dois quadros vizinhos no shader (transição cruzada) nos momentos lentos; é barato, mas produz fantasma em movimento rápido — usar só como último recurso.

### Gaps
- Não achei comparação controlada (lado a lado, com medição) entre RIFE, FILM e `minterpolate` em animação de personagem com transparência.
- Não achei documentação de sucessores do RIFE posteriores a 2024 no repositório lido; pode haver modelos mais novos em outros projetos que não pesquisei.
- Não há requisito de GPU nem velocidade no README do Practical-RIFE; precisa ser testado na máquina disponível.
- Não achei fonte normativa sobre como cada navegador agenda quadros com `playbackRate` diferente de 1.

## 6. Movimento dirigido por código: molas, curvas, orçamento de quadro e custo

### Takeaway
Para movimento "rápido e fluido" e que pode ser interrompido pelo usuário a qualquer momento, mola calculada em JavaScript é melhor que curva de tempo fixa: ela herda a velocidade do movimento anterior. Curvas `linear()` no CSS imitam a mola e rodam no compositor, mas "batem na parede" quando interrompidas. O personagem deve se mover só com `transform` e `opacity`, caber em 16,7 ms por quadro (8,3 ms em 120 Hz) e parar de desenhar quando sai da tela ou a aba fica oculta.

### Cited Findings

**Mola versus curva de tempo**
- `cubic-bezier()` só faz curvas simples; `linear()` aproxima molas e quiques com muitos pontos. Suporte: Chrome 113, Edge 113, Firefox 112 — [developer.chrome.com, linear()](https://developer.chrome.com/docs/css-ui/css-linear-easing-function) (via resumo de busca). Está em todos os navegadores principais desde dezembro de 2023, com cerca de 88% de suporte em outubro de 2025 — [Josh W. Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)
- Limites da mola em CSS: precisa de duração fixa ("we can't model a zero-friction spring"); ao ser interrompida, a versão CSS "turns around instantly, as though it hit a wall", enquanto a mola em JavaScript leva em conta o movimento atual do elemento. São comuns molas com mais de 40 pontos; três molas grandes somaram cerca de 1,3 kB comprimido ao CSS — [Josh W. Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)
- Padrão de reserva: guardar a curva numa variável CSS com um Bézier de reserva e sobrescrever dentro de `@supports (animation-timing-function: linear(0, 1))`. Ferramentas: Linear() Easing Generator e Easing Wizard — [Josh W. Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)
- O guia do Chrome diz que o CSS ainda precisa de duração fixa, ao contrário da física em JavaScript (duração derivada de massa e rigidez), e sugere uma biblioteca como Motion quando a fidelidade física importa — [developer.chrome.com, physics-based easing](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/physics-based-easing) (via resumo de busca)
- Motion: mola definida por `visualDuration` e `bounce` (de -1 a 1; "0 is no bounce (critically damped), and 1 is extremely bouncy"); o `animate` é construído sobre a Web Animations API para aproveitar aceleração por hardware, e converte molas em `linear()` para propriedades como x, y, escala, rotação e opacidade — [motion.dev, spring](https://motion.dev/docs/spring); [motion.dev, WAAPI](https://motion.dev/docs/improvements-to-the-web-animations-api-dx) (via resumo de busca; as fontes divergem sobre se a mola com `visualDuration` herda a velocidade do movimento interrompido — conferir na documentação atual)
- GSAP é gratuito, incluindo os plugins antes pagos (SplitText, MorphSVG), desde 30/04/2025; a licença proíbe uso em ferramenta que concorra com o construtor visual da Webflow — [Webflow blog](https://webflow.com/blog/gsap-becomes-free); [licença padrão do GSAP](https://gsap.com/community/standard-license/). GSAP com ScrollTrigger pesa cerca de 46 KB comprimido — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)

**Orçamento de quadro e propriedades baratas**
- A 60 quadros por segundo cada quadro tem 16,7 ms; os navegadores animam barato duas propriedades, `transform` e `opacity`; animações CSS e Web Animations costumam rodar na thread do compositor — [web.dev, "Why are some animations slow?"](https://web.dev/articles/animations-overview)
- Promover o elemento que se move com `will-change` ou `translateZ`, mas sem exagero: "layers require memory and management" — [web.dev, compositor-only properties](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count) (via resumo de busca)
- Regra prática de terceiros: dos 16 ms, o navegador gasta cerca de 6 ms, sobrando cerca de 10 ms para o código da página (outra fonte estima 12 ms) — [LogRocket](https://blog.logrocket.com/?p=32789) (fonte secundária; tratar como ordem de grandeza)

**Desenhar fora da thread principal**
- `OffscreenCanvas`: marcado pela MDN como Baseline desde março de 2023, mas o Safari 16.4 só trazia o contexto 2D; WebGL em worker só a partir do Safari 17 e exige macOS Sonoma, iOS 17 ou iPadOS 17 (relato de que o Safari 17.1 no macOS 13 não suporta). Fazer a detecção de WebGL **dentro** do worker — [MDN](https://developer.mozilla.org/docs/Web/API/OffscreenCanvas); [caniuse](https://caniuse.com/offscreencanvas); [WebKit 183720](https://bugs.webkit.org/show_bug.cgi?id=183720) (via resumo de busca)

**Parar quando ninguém vê**
- O guia do Chrome recomenda o evento `contentvisibilityautostatechange` para interromper trabalho caro de canvas quando o navegador deixa de renderizar o elemento, e `IntersectionObserver` como substituto para navegadores sem esse evento, o que também economiza bateria — [developer.chrome.com, efficient background processing](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/efficient-background-processing) (via resumo de busca)
- Padrão usual: `requestAnimationFrame` para o laço, `IntersectionObserver` para pausar quando o elemento sai da tela e `visibilitychange` para troca de aba — [tutorial Umbraco](https://community.umbraco.com/docs/tutorials/foundations/intersection-observer-paused-animation/); o mesmo padrão em 3D — [fórum Babylon.js](https://forum.babylonjs.com/t/stop-render-loop-when-canvas-is-no-longer-in-browser-viewport/39970)

### Inferences
- Em tela de 120 Hz o orçamento cai para 8,3 ms por quadro (1000 dividido por 120). O laço do personagem deve usar o tempo real entre quadros (delta), nunca assumir 60 Hz, senão ele anda em dobro de velocidade em telas rápidas.
- Divisão de trabalho sugerida: (a) deslocamento, escala e rotação do personagem pela página com `transform` no elemento do canvas, dirigidos por mola em JavaScript (interrompível, herda velocidade) — é isso que dá a sensação de "rápido e fluido" mesmo com o desenho interno a 24 quadros por segundo; (b) o que acontece dentro do personagem (cor, dissolução, olho) no shader; (c) `linear()` no CSS só para efeitos que não são interrompidos (entrada de balão de fala, por exemplo).
- Truques de animação que reforçam a fluidez sem custo: esticar e achatar levemente com `scale` no sentido do movimento, antecipação curta antes de disparar, e ultrapassar o alvo com mola pouco amortecida.
- Com um único canvas pequeno (do tamanho do personagem) e um shader simples, o custo de GPU é baixo; o que gasta bateria é manter o laço rodando sem necessidade. Quando o personagem está parado e camuflado, dá para baixar o laço para poucos quadros por segundo ou parar e só acordar com movimento do mouse.
- `OffscreenCanvas` em worker não é necessário para um personagem só; fica como recurso se a thread principal estiver carregada pelo resto do site. Dado o suporte irregular no Safari, deve ser opcional, com retorno ao canvas normal.

### Gaps
- Não achei fonte da MDN sobre a redução de `requestAnimationFrame` em abas em segundo plano; é comportamento conhecido, sem link aqui.
- Não achei medições de consumo de bateria ou CPU comparando vídeo, canvas WebGL e Rive para um mascote.
- A versão exata do Safari que trouxe `linear()` não apareceu nas fontes lidas (só "dezembro de 2023").
- Não comparei o tamanho das bibliotecas Motion e GSAP com fonte primária.

## 7. Scroll-driven animations e View Transitions em 2026

### Takeaway
As duas tecnologias chegaram aos três motores entre 2025 e 2026: animações dirigidas por rolagem (Chrome e Edge 115, Safari 26, Firefox 159 em outubro de 2026, segundo uma única fonte) e transições entre páginas (mesma página: Baseline desde 14/10/2025; entre documentos: Baseline desde 08/12/2026 com o Firefox 162). Como são recentes, entram como melhoria progressiva, atrás de `@supports` e de detecção, com o personagem funcionando sem elas.

### Cited Findings

**Scroll-driven animations**
- O Firefox 159 saiu em 27/10/2026 com as animações dirigidas por rolagem ligadas por padrão, "closing the last major engine gap and promoting the feature to Baseline"; no mesmo dia `animation-timeline`, `scroll()` e `view()` passaram a "Baseline newly available". O recurso ficava atrás da preferência `layout.css.scroll-driven-animations.enabled` desde a versão 111. Chrome e Edge: versão 115 (julho de 2023). Safari: versão 26 (setembro de 2025) — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations) (fonte única para o dado do Firefox)
- `scroll()` acompanha um contêiner de rolagem de 0% a 100%; `view()` acompanha um elemento atravessando a área visível; linhas do tempo nomeadas (`scroll-timeline-name`, `view-timeline-name`) deixam um elemento pai dirigir animações nos descendentes — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)
- Armadilhas: declarar `animation-timeline` **depois** da abreviação `animation`, senão não tem efeito; o Firefox precisa de `animation-duration` diferente de zero para aplicar a animação numa linha do tempo de rolagem; proteger com `@supports (animation-timeline: scroll())` — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)
- Desempenho: "scroll-driven animations run on the compositor thread, which keeps motion smooth even under main-thread pressure", ao contrário de ouvir o evento de rolagem — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)
- Relatos de agências citados no artigo sugerem que o CSS nativo substitui cerca de 80 a 90% dos usos simples do ScrollTrigger; para fixar elementos e sequências complexas o GSAP continua recomendado — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)

**View Transitions na mesma página**
- Baseline "Newly available" desde 14/10/2025: Chrome 111 (07/03/2023), Edge 111 (13/03/2023), Safari 18 (16/09/2024), Firefox 144 (14/10/2025) — [web-features explorer, view-transitions](https://web-platform-dx.github.io/web-features-explorer/features/view-transitions)
- `document.startViewTransition(updateCallback)` com a propriedade `view-transition-name` cria a transição; o Firefox 144 também trouxe `view-transition-class`, `view-transition-name: match-element` e o seletor `:active-view-transition`; os "view transition types" **não** entraram na implementação inicial do Firefox — [web.dev, out/2025](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)

**View Transitions entre documentos (navegação de uma página para outra)**
- Baseline "Newly available" desde 08/12/2026: Chrome 126 (11/06/2024), Edge 126 (13/06/2024), Safari 18.2 (11/12/2024), Firefox 162 (08/12/2026) — [web-features explorer, cross-document](https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions); a tabela do Chrome confirma Firefox 162 e Safari 18.2 — [developer.chrome.com, cross-document](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document). Capturas do caniuse vistas na busca ainda mostravam o Firefox 144 a 161 como "partial support" — [caniuse](https://caniuse.com/cross-document-view-transitions)
- As duas páginas precisam aderir com `@view-transition { navigation: auto; }` ("both participating pages need to opt-in"); "Cross-document view transitions are limited to **same-origin navigations** only", sem redirecionamento por outra origem no caminho; navegação pela barra de endereço, favoritos e recarregar ficam de fora — [developer.chrome.com, cross-document](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)
- O navegador "takes snapshots of elements that have a unique `view-transition-name` on both the old and new page" e pareia os de mesmo nome; o Chrome desiste da transição se a navegação demorar mais de 4 segundos (`TimeoutError`) — [developer.chrome.com, cross-document](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)
- Eventos `pageswap` (na página antiga, antes do último quadro) e `pagereveal` (na nova, antes da primeira renderização): Chrome e Edge 124, Firefox 162, Safari 18.2. `<link rel="expect" blocking="render" href="#id">` segura a primeira renderização até o elemento existir, mas "By default, avoid using `blocking=render`" — [developer.chrome.com, cross-document](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)
- Transições entre documentos e animações por rolagem foram áreas de foco do Interop 2026 — [Mozilla Hacks, "Launching Interop 2026"](https://hacks.mozilla.org/?p=48246) (via resumo de busca)

### Inferences
- Personagem reagindo à rolagem: `view()` para ele "notar" cada seção (espiar pela borda de um cartão quando o cartão entra na tela), `scroll()` para ligar o progresso da página a uma propriedade (por exemplo o nível de camuflagem ou a posição numa trilha). Como roda no compositor, só serve para `transform` e `opacity` do elemento; para dirigir o shader pela rolagem ainda é preciso ler a posição em JavaScript a cada quadro.
- Personagem viajando entre páginas: dar ao elemento do personagem o mesmo `view-transition-name` nas duas páginas faz o navegador animar posição e tamanho de uma para a outra, sem JavaScript. No `pageswap` dá para gravar pose, quadro e direção (por exemplo em `sessionStorage`) e no `pagereveal` restaurar, para a animação continuar de onde parou.
- Cuidado: durante a transição o que aparece são capturas; um vídeo ou canvas dentro do elemento pode aparecer congelado no lado da página antiga. Convém fazer a troca de página num momento de pose neutra ou com o personagem camuflado. Isso não foi confirmado nas fontes lidas.
- Em dezembro de 2026 o Firefox com suporte a transição entre documentos tem semanas de vida, e o de rolagem tem dois meses: muita gente ainda estará em versão anterior. O site deve funcionar igual sem os dois (o personagem simplesmente reaparece na nova página com uma entrada própria).
- Em site de página única (rotas trocadas por JavaScript), a transição na mesma página (`document.startViewTransition`) já cobre o caso e tem suporte mais antigo.

### Gaps
- O dado "Firefox 159, 27/10/2026" para animações por rolagem vem só do InfoQ; não conferi na MDN nem no caniuse. As datas citadas para Firefox 159 e 162 (seis semanas de diferença para três versões) sugerem um ciclo de lançamento mais curto que o histórico; não verifiquei.
- Não achei, nas páginas lidas, confirmação sobre o comportamento de `<video>` e `<canvas>` vivos dentro das capturas da transição.
- Não pesquisei `animation-range`, a API `ScrollTimeline` em JavaScript nem polyfills.
- Não achei exemplo público de personagem que atravessa páginas com View Transitions.

## 8. `prefers-reduced-motion` e acessibilidade de movimento

### Takeaway
Com "reduzir movimento" ligado no sistema, o personagem deve aparecer parado (o PNG) ou com transição simples, sem loop, sem perseguir o cursor e sem viagens pela tela; e, independentemente dessa preferência, qualquer movimento que comece sozinho e dure mais de 5 segundos ao lado de outro conteúdo precisa de um controle visível para pausar ou esconder (WCAG 2.2.2).

### Cited Findings
- WCAG 2.2.2 (nível A): "For any moving, blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it." Uma animação que só para enquanto o foco está nela não conta como mecanismo de pausa — [W3C, Understanding SC 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide)
- "A user may set display preferences to reduce motion"; "Even a small amount of motion on the screen can trigger dizziness, blurred vision, or worse."; "If it's not essential, consider removing all movement---even micro-movements---from the element." — [web.dev, Learn Accessibility: motion](https://web.dev/learn/accessibility/motion)
- Mesmo animações mais curtas que o limite de 5 segundos "should be approached with caution"; para quem prefere menos movimento, dar "exclusive control over animations" com botões de tocar e pausar; considerar deixar o controle desligado por padrão — [web.dev, Learn Accessibility: motion](https://web.dev/learn/accessibility/motion)
- Números: "By age 40, over 35% of adults will have experienced some form of vestibular dysfunction."; cerca de 3% das pessoas com epilepsia têm fotossensibilidade; evitar mais de três piscadas em um segundo — [web.dev, Learn Accessibility: motion](https://web.dev/learn/accessibility/motion)
- Vídeo deveria ser por adesão do usuário, não automático — [Primer, motion and animation](https://primer.style/accessibility/design-guidance/motion-and-animation) (via resumo de busca). Num exemplo com Lottie, `autoplay` e `loop` são desligados quando há pedido de redução, e mantém-se um botão de tocar e pausar — [DEV](https://dev.to/fazalshah/lottie-animations-and-accessibility-prefers-reduced-motion-aria-and-best-practices-51fo) (via resumo de busca)
- Existe também o critério 2.3.3, Animation from Interactions (nível AAA), sobre animação disparada por interação — [W3C, Understanding SC 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions) (apareceu na busca; não li o texto)
- Para animações por rolagem, o conselho é envolver os efeitos em `@media (prefers-reduced-motion: reduce)`; um comentário citado descreve o uso pesado como "nauseating" — [InfoQ, dez/2026](https://infoq.com/news/2026/12/firefox-159-scroll-animations)
- Respeitar a preferência em todas as animações com mola ou curva — [Josh W. Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)

### Inferences
- Tabela de comportamento sugerida (síntese minha) para quando `prefers-reduced-motion: reduce` estiver ativo:

| Recurso | Comportamento normal | Com movimento reduzido |
|---|---|---|
| Loops de vídeo (parado, andando) | Tocam sozinhos, sem som | Não tocam; mostra o PNG ou o primeiro quadro |
| Entrada camuflada (só o olho, depois revela) | Dissolução animada | Aparição por esmaecimento curto de opacidade, ou já visível |
| Olho seguindo o cursor | Contínuo, com mola | Desligado, ou só reage a clique |
| Deslocamento pela página | Molas, quiques, esticar e achatar | Sem viagem; aparece direto no destino |
| Reação à rolagem | Ligada à rolagem | Desligada |
| Transição entre páginas | Personagem viaja | Corte seco ou esmaecimento |

- A leitura da preferência precisa existir em dois lugares: no CSS (`@media (prefers-reduced-motion: reduce)`) e no JavaScript (`matchMedia('(prefers-reduced-motion: reduce)')`, ouvindo mudança), porque o vídeo, o shader e as molas são dirigidos por código e o CSS sozinho não os alcança.
- Além da preferência do sistema, o site deve ter o próprio controle visível e lembrado (por exemplo "mascote: animado, discreto, desligado"), porque muita gente não conhece a opção do sistema e porque a regra dos 5 segundos vale para todos. Um mascote que fica em loop ao lado de questões de prova se enquadra nela.
- Para um site de estudo, o movimento do personagem concorre com a leitura: fora de momentos de transição (entrar, comemorar acerto, mudar de tela), o estado de repouso deveria ser quase parado mesmo sem a preferência ligada. O olho seguindo o cursor é movimento iniciado pelo usuário, de baixa amplitude, e é o mais defensável para manter.
- Evitar piscadas rápidas na dissolução e no brilho de borda (limite de três por segundo).

### Gaps
- Não li o texto do critério 2.3.3 nem achei orientação específica do W3C para personagens que seguem o cursor.
- Não confirmei com fonte a forma recomendada de desligar transições entre documentos sob movimento reduzido.
- A página do web.dev tem exemplos de código em quadros incorporados que não consegui ler; os trechos de `matchMedia` acima são conhecimento geral.
- Não achei pesquisa com usuários sobre mascotes animados em sites de estudo e seu efeito em atenção ou enjoo.
