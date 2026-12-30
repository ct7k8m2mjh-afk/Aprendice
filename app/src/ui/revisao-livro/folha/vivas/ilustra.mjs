/**
 * PEÇA ILUSTRADA: um desenho de verdade (imagem com fundo transparente) dentro da cena. Serve a qualquer estilo: aqui só há posição,
 * giro, tamanho e recorte; a arte vem pronta do arquivo. Cada objeto que se mexe sozinho é uma imagem separada.
 * Os arquivos ficam em app/public/ilustracoes/cenas/<cena>/<peça>.webp. Arte nova ganha nome novo (o navegador guarda a antiga).
 * A cena que usa imagem exporta `pecas` (os nomes): a página só começa a história com todas carregadas (FiguraCena.tsx), e os testes
 * conferem que cada arquivo existe, que nenhuma imagem cobre número ou nome e que nada pula (quadro.ts, queixasDeImagem).
 */
export const PASTA = 'ilustracoes/cenas/';
export const arquivo = (nome) => `${PASTA}${nome}.webp`;
const n2 = (x) => (Math.round(x * 100) / 100).toString(), lim = (x) => Math.max(0, Math.min(1, x));
/**
 * Põe a imagem `nome` ("muro/tijolo") no desenho.
 *   x, y    onde cai o apoio dela            w, h   o tamanho, em px do desenho (na proporção do arquivo)
 *   px, py  o apoio, em fração da imagem (0,5 e 0,5 = o meio; 0,5 e 1 = os pés). É em volta dele que ela gira e vira
 *   gira    graus, no sentido do relógio      sx, sy  1 = normal; -1 = virada (de 1 a -1 em sy, a folha vira de cabeça para baixo)
 *   op      0 a 1                             corte   { x0, x1, y0, y1 }: a parte que aparece, em fração (0 a 1)
 */
export const ilustra = (nome, { x, y, w, h, px = 0.5, py = 0.5, gira = 0, sx = 1, sy = 1, op = 1, corte = {} }) => {
  const { x0 = 0, x1 = 1, y0 = 0, y1 = 1 } = corte, a = lim(x0), b = lim(x1), c = lim(y0), d = lim(y1);
  if (op <= 0.01 || b - a < 0.001 || d - c < 0.001 || !sx || !sy) return '';
  const img = (ix, iy) => `<image class="f-img" href="${arquivo(nome)}" x="${n2(ix)}" y="${n2(iy)}" width="${n2(w)}" height="${n2(h)}" preserveAspectRatio="none"/>`, X = -px * w, Y = -py * h;
  // o recorte é uma janelinha com a imagem atrás: sem `id`, para duas peças iguais na mesma página não se atrapalharem
  const miolo = a === 0 && b === 1 && c === 0 && d === 1 ? img(X, Y) : `<svg x="${n2(X + a * w)}" y="${n2(Y + c * h)}" width="${n2((b - a) * w)}" height="${n2((d - c) * h)}" overflow="hidden" style="overflow:hidden">${img(-a * w, -c * h)}</svg>`;
  return `<g transform="translate(${n2(x)} ${n2(y)})${gira ? ` rotate(${n2(gira)})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${n2(sx)} ${n2(sy)})` : ''}"${op < 0.999 ? ` style="opacity:${op.toFixed(2)}"` : ''}>${miolo}</g>`;
};
/** ENTRAR: a peça chega ao lugar dela vindo de (dx, dy) e fica nítida na primeira metade do caminho. p de 0 a 1 */
export const entra = (nome, o, p, { dx = 0, dy = -14 } = {}) => { const q = 1 - (1 - lim(p)) ** 3; return ilustra(nome, { ...o, x: o.x + dx * (1 - q), y: o.y + dy * (1 - q), op: (o.op ?? 1) * lim(p * 2) }); };
/** ANDAR: o ponto do caminho de `de` até `ate` ([x, y]); `alto` = quanto ele sobe no meio (o tijolo que passa por cima dos outros) */
export const anda = (de, ate, p, alto = 0) => { const q = lim(p); return { x: de[0] + (ate[0] - de[0]) * q, y: de[1] + (ate[1] - de[1]) * q - 4 * alto * q * (1 - q) }; };
/** ENCHER por recorte: a peça cheia aparece por cima da vazia. `lado`: de onde ela começa ('baixo', 'cima', 'esq', 'dir') */
export const enche = (nome, o, p, lado = 'baixo') => { const q = lim(p); return ilustra(nome, { ...o, corte: lado === 'baixo' ? { y0: 1 - q } : lado === 'cima' ? { y1: q } : lado === 'esq' ? { x1: q } : { x0: 1 - q } }); };
/** POSE: qual das imagens (o braço em cima, o braço embaixo) aparece; `voltas` = quantas vezes a lista inteira se repete em p de 0 a 1 */
export const pose = (nomes, p, voltas = 1) => nomes[Math.min(nomes.length * voltas - 1, Math.floor(lim(p) * nomes.length * voltas)) % nomes.length];
/** as imagens que um desenho pede */
export const imagensDe = (svg) => [...new Set([...svg.matchAll(/<image [^>]*href="([^"]+)"/g)].map((m) => m[1]))];
