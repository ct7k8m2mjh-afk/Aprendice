/**
 * O camaleão das boas-vindas do Início (Aaron, rodadas 20 e 24 da proposta): começa camuflado na caixa, ganha cor a
 * partir do olho, acena e fica parado, piscando; um toque e ele acena de novo.
 * O mascote é o do Josué; o aceno e o laço parado são vídeos de 60 quadros por segundo (cor em cima, transparência
 * embaixo). Cada quadro novo do vídeo é desenhado pela placa de vídeo (WebGL), com a conta da camuflagem; sem ela, vale o
 * desenho ponto a ponto, a 30 por segundo. Com "reduzir movimento" ligado, fica a imagem parada.
 * Dorme fora da tela e com a aba escondida. `ligaCamaleao` devolve a função que desliga tudo (ao sair do Início).
 */
import { BASE_INICIO } from './pecas';

// medidas da imagem e da caixa (em px da imagem de 704 x 352)
const M = { w: 704, h: 352, olho: [533, 135], cw: 705.6, cx: -42.69, cy: 2.49, bt: [11.65, 2.56, 87.64, 90.62] };
const W = M.w, H = M.h, N = W * H;
// tempos (ms) e a camuflagem
const ESPERA = 450;       // camuflado, desde que aparece na tela até a cor começar a voltar
const SURGE = 900;        // a cor se espalha a partir do olho
const FUSAO = 220;        // passagem de um vídeo para o outro
const QPS = 60;           // quadros por segundo dos vídeos
const VOLTAS = 3;         // depois de tantas voltas do laço parado sem ninguém mexer, ele descansa
const PRESSA = 3.6;       // (s) daqui até o fim do laço a pose está longe da do aceno: o toque espera o laço fechar
const CORRE = 2.5;        // ...e o laço fecha um pouco mais depressa, sem dar tranco
const SEM_VIDEO = 2500;   // se o vídeo demorar mais que isso, ele aparece sem acenar e acena quando o vídeo chegar
const F0 = 0.085, FIM_F = 1.42, MOLE = 0.12, JIT = 0.0009;
const ALFA = 0.5, CLARO0 = 0.74, CLARO1 = 0.0022, LUME = 30;
const PAPEL = [237, 233, 222], TOPO = [230, 242, 156], PE = [203, 230, 59];
const OX = M.olho[0], OY = M.olho[1], MAIOR = Math.hypot(Math.max(OX, W - OX), Math.max(OY, H - OY));

type Fonte = HTMLVideoElement | Uint8ClampedArray;
interface Pintor {
  tipo: 'gl' | '2d';
  poe(de: Fonte): boolean;
  desenha(frente: number, m: number): void;
  guarda(): void;
  solta(): void;
  fundo(topo: number): void;
  aoVoltar(f: () => void): void;
}
export interface EstadoCamaleao { fase: string; visivel: boolean; descansa: boolean; semVideo: boolean; acenos: number; motor: string }

let atual: (() => EstadoCamaleao) | null = null;
/** O camaleão das boas-vindas que está na tela agora (a pista 3D espera ele descansar antes de carregar); null sem ele. */
export function estadoCamaleao(): EstadoCamaleao | null { return atual ? atual() : null; }

/* ----- o desenho pela placa de vídeo: o quadro do vídeo vira textura e a conta da camuflagem roda nela ----- */
function fazGL(tela: HTMLCanvasElement): Pintor | null {
  let gl: WebGLRenderingContext | null = null;
  try { gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); } catch { gl = null; }
  if (!gl) return null;
  const g = gl;
  const num = (x: number) => { const s = String(x); return s.includes('.') ? s : s + '.0'; };
  const cor3 = (c: number[]) => `vec3(${c.map((x) => num(Math.round((x / 255) * 100000) / 100000)).join(', ')})`;
  const VS = 'attribute vec2 p; uniform vec2 uTam; varying vec2 vUv; varying vec2 vPx;' +
    'void main() { vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); vPx = vUv * uTam - 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
  const FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'varying vec2 vUv; varying vec2 vPx; uniform sampler2D uNova; uniform sampler2D uVelha;' +
    'uniform float uFrente; uniform float uFrenteV; uniform float uMix; uniform float uTopo; uniform float uMaior; uniform vec2 uOlho; uniform vec2 uTam;' +
    `const vec3 PAPEL = ${cor3(PAPEL)}; const vec3 TOPO = ${cor3(TOPO)}; const vec3 PE = ${cor3(PE)};` +
    'vec4 cena(sampler2D s, float frente) {' +
    '  vec3 c = texture2D(s, vec2(vUv.x, vUv.y * 0.5)).rgb;' +
    '  float a = texture2D(s, vec2(vUv.x, 0.5 + vUv.y * 0.5)).r;' +
    '  if (a < 0.0225) return vec4(0.0);' +
    '  if (a > 0.978) a = 1.0;' +
    '  if (frente > 1.6) return vec4(c * a, a);' +
    '  float lum = dot(c, vec3(77.0, 150.0, 29.0)) * 0.99609375;' +
    '  float q = distance(vPx, uOlho) / uMaior;' +
    // as listras escuras ganham cor um pouco depois; perto do olho, tudo junto
    `  float t = clamp((frente - q - (140.0 - lum) * ${num(JIT)} * min(1.0, q * 9.0)) / ${num(MOLE)}, 0.0, 1.0);` +
    '  t = t * t * (3.0 - 2.0 * t);' +
    // a cor do que está atrás dele: o papel da página acima da caixa, o lima da caixa dentro dela
    '  float dentro = clamp((vPx.y - uTopo) / 5.0 + 0.5, 0.0, 1.0);' +
    '  float k = clamp((vPx.y - uTopo) / max(1.0, uTam.y - uTopo), 0.0, 1.0);' +
    '  vec3 fundo = PAPEL + (TOPO + (PE - TOPO) * k - PAPEL) * dentro;' +
    `  vec3 cam = fundo * (${num(CLARO0)} + ${num(CLARO1)} * lum);` +
    `  float ca = a * ${num(ALFA)};` +
    // a beira da cor chega um pouco mais clara
    `  float brilho = ${num(Math.round((LUME / 255) * 100000) / 100000)} * 4.0 * t * (1.0 - t);` +
    '  vec3 cor = clamp(cam + (c - cam) * t + brilho * vec3(1.0, 1.0, 0.5), 0.0, 1.0);' +
    '  float af = ca + (a - ca) * t;' +
    '  return vec4(cor * af, af);' +
    '}' +
    'void main() { vec4 n = cena(uNova, uFrente); if (uMix < 1.0) n = mix(cena(uVelha, uFrenteV), n, uMix); gl_FragColor = n; }';
  const u: Record<string, WebGLUniformLocation | null> = {};
  let vivo = false, nova = 0, fresca = false, topo = 0.12 * H, ult = { frente: F0, m: 1 }, frenteV = F0;
  let voltou: (() => void) | null = null;
  const dentro: (Fonte | null)[] = [null, null];
  const monta = () => {
    const faz = (tipo: number, txt: string) => {
      const s = g.createShader(tipo)!;
      g.shaderSource(s, txt); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || 'programa de desenho');
      return s;
    };
    const prog = g.createProgram()!;
    g.attachShader(prog, faz(g.VERTEX_SHADER, VS)); g.attachShader(prog, faz(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog) || 'programa de desenho');
    g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const p = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
    ['uNova', 'uVelha', 'uFrente', 'uFrenteV', 'uMix', 'uTopo', 'uMaior', 'uOlho', 'uTam'].forEach((n) => { u[n] = g.getUniformLocation(prog, n); });
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (let i = 0; i < 2; i++) {
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture());
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, 2 * H, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      dentro[i] = null;
    }
    g.uniform2f(u.uTam, W, H); g.uniform2f(u.uOlho, OX, OY); g.uniform1f(u.uMaior, MAIOR);
    g.viewport(0, 0, W, H); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.clearColor(0, 0, 0, 0);
    fresca = false; vivo = true;
  };
  try { monta(); } catch { return null; }
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); vivo = false; });
  tela.addEventListener('webglcontextrestored', () => { try { monta(); } catch { return; } if (voltou) voltou(); });
  const risca = () => {
    const n = fresca ? nova : 1 - nova;
    g.uniform1i(u.uNova, n); g.uniform1i(u.uVelha, 1 - n);
    g.uniform1f(u.uFrente, fresca ? ult.frente : frenteV); g.uniform1f(u.uFrenteV, frenteV); g.uniform1f(u.uMix, fresca ? ult.m : 1); g.uniform1f(u.uTopo, topo);
    g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  };
  return {
    tipo: 'gl',
    poe(de) {
      if (!vivo) return false;
      const parada = de instanceof Uint8ClampedArray;
      if (parada && dentro[nova] === de) { fresca = true; return true; }
      g.activeTexture(g.TEXTURE0 + nova);
      try {
        if (parada) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, 2 * H, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(de.buffer, de.byteOffset, de.length));
        else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, de);
      } catch { return false; }
      dentro[nova] = de; fresca = true;
      return true;
    },
    desenha(frente, m) { if (!vivo) return; ult = { frente, m }; risca(); },
    // o que está na tela vira "o de antes", para a fusão
    guarda() { if (fresca) { frenteV = ult.frente; nova = 1 - nova; fresca = false; } },
    solta() { /* a textura de antes fica guardada; não pesa */ },
    fundo(t) { topo = t; },
    aoVoltar(f) { voltou = f; },
  };
}

/* ----- o desenho ponto a ponto, para quando a placa de vídeo não está disponível ----- */
function faz2D(tela: HTMLCanvasElement, oc: CanvasRenderingContext2D): Pintor | null {
  let ct: CanvasRenderingContext2D | null = null;
  try { ct = tela.getContext('2d'); } catch { ct = null; }
  if (!ct) return null;
  const c2 = ct;
  const saida = c2.createImageData(W, H), o = saida.data;
  const dist = new Float32Array(N);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) dist[i] = Math.hypot(x - OX, y - OY) / MAIOR;
  const cxR = new Float32Array(H), cxG = new Float32Array(H), cxB = new Float32Array(H);
  let d: Uint8ClampedArray | null = null, velho: Uint8ClampedArray | null = null;
  const pinta = (frente: number) => {
    if (!d) return;
    const direto = frente > 1.6;
    for (let y = 0, i = 0; y < H; y++) {
      const br = cxR[y], bg = cxG[y], bb = cxB[y];
      for (let x = 0; x < W; x++, i++) {
        const p = i << 2;
        let a = d[(N + i) << 2];
        if (a < 6) { o[p + 3] = 0; continue; }
        if (a > 249) a = 255;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        if (direto) { o[p] = r; o[p + 1] = g; o[p + 2] = b; o[p + 3] = a; continue; }
        const lum = (r * 77 + g * 150 + b * 29) >> 8, q = dist[i];
        let t = (frente - q - (140 - lum) * JIT * Math.min(1, q * 9)) / MOLE;
        if (t >= 1) { o[p] = r; o[p + 1] = g; o[p + 2] = b; o[p + 3] = a; continue; }
        t = t <= 0 ? 0 : t * t * (3 - 2 * t);
        const m = CLARO0 + CLARO1 * lum, cr = br * m, cg = bg * m, cb = bb * m, ca = a * ALFA;
        const brilho = LUME * 4 * t * (1 - t);
        o[p] = cr + (r - cr) * t + brilho; o[p + 1] = cg + (g - cg) * t + brilho; o[p + 2] = cb + (b - cb) * t + brilho * 0.5;
        o[p + 3] = ca + (a - ca) * t;
      }
    }
  };
  const funde = (m: number) => {
    if (!velho) return;
    for (let p = 0; p < N * 4; p += 4) {
      const a1 = velho[p + 3] * (1 - m), a2 = o[p + 3] * m, af = a1 + a2;
      if (af < 1) { o[p + 3] = 0; continue; }
      o[p] = (velho[p] * a1 + o[p] * a2) / af; o[p + 1] = (velho[p + 1] * a1 + o[p + 1] * a2) / af; o[p + 2] = (velho[p + 2] * a1 + o[p + 2] * a2) / af;
      o[p + 3] = af;
    }
  };
  return {
    tipo: '2d',
    poe(de) {
      if (de instanceof Uint8ClampedArray) { d = de; return true; }
      try { oc.drawImage(de, 0, 0, W, 2 * H); d = oc.getImageData(0, 0, W, 2 * H).data; } catch { return false; }
      return true;
    },
    desenha(frente, m) { if (!d) return; pinta(frente); if (m < 1 && velho) funde(m); c2.putImageData(saida, 0, 0); },
    guarda() { velho = new Uint8ClampedArray(o); },
    solta() { velho = null; },
    fundo(topo) {
      for (let y = 0; y < H; y++) {
        const den = Math.min(1, Math.max(0, (y - topo) / 5 + 0.5)), k = Math.min(1, Math.max(0, (y - topo) / Math.max(1, H - topo)));
        const cor = [0, 1, 2].map((c) => PAPEL[c] + (TOPO[c] + (PE[c] - TOPO[c]) * k - PAPEL[c]) * den);
        cxR[y] = cor[0]; cxG[y] = cor[1]; cxB[y] = cor[2];
      }
    },
    aoVoltar() { /* não se perde */ },
  };
}

/**
 * Monta o camaleão dentro da caixa (`div.cm20`, vazia) e começa a entrada quando ela aparece na tela.
 * Devolve a função que para tudo e esvazia a caixa.
 */
export function ligaCamaleao(caixa: HTMLDivElement): () => void {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  caixa.dataset.fase = 'espera';
  caixa.style.cssText = `--cm-w:${M.cw};--cm-x:${M.cx};--cm-y:${M.cy};--cm-prop:${W} / ${H};--cm-bx:${M.bt[0]}%;--cm-by:${M.bt[1]}%;--cm-bw:${M.bt[2]}%;--cm-bh:${M.bt[3]}%`;
  const img = document.createElement('img');
  img.alt = ''; img.width = W; img.height = H; img.draggable = false;
  let tela = document.createElement('canvas');
  tela.width = W; tela.height = H; tela.setAttribute('aria-hidden', 'true');
  const bt = document.createElement('button');
  bt.type = 'button'; bt.className = 'cm20-bt'; bt.setAttribute('aria-label', 'Camaleão do Aprendice. Toque para ele acenar.');
  const video = (nome: string, laco: boolean) => {
    const v = document.createElement('video');
    v.className = 'cm20-v'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = laco; v.preload = reduz.matches ? 'none' : 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.disablePictureInPicture = true;
    for (const [ext, tipo] of [['mp4', 'video/mp4'], ['webm', 'video/webm']]) {
      const s = document.createElement('source'); s.src = `${BASE_INICIO}pista/${nome}.${ext}`; s.type = tipo; v.append(s);
    }
    return v;
  };
  const aceno = video('cm24-aceno', false), parado = video('cm24-parado', true);
  caixa.replaceChildren(img, tela, bt, aceno, parado);

  // a imagem parada, no mesmo formato dos vídeos (cor em cima, transparência embaixo)
  let oc: CanvasRenderingContext2D | null = null;
  let paradaD: Uint8ClampedArray | null = null;
  try {
    const obra = document.createElement('canvas'); obra.width = W; obra.height = 2 * H;
    oc = obra.getContext('2d', { willReadFrequently: true });
  } catch { oc = null; }
  const preparaParada = () => {
    if (!oc) return;
    oc.clearRect(0, 0, W, 2 * H); oc.drawImage(img, 0, 0, W, H);
    const d = oc.getImageData(0, 0, W, 2 * H).data;
    for (let i = 0; i < N; i++) { const a = d[(i << 2) + 3], p = (N + i) << 2; d[p] = a; d[p + 1] = a; d[p + 2] = a; d[p + 3] = 255; }
    paradaD = d;
  };

  let pintor: Pintor | null = null;
  if (oc) {
    pintor = fazGL(tela);
    if (!pintor) {
      // um quadro que já tentou a placa de vídeo não aceita outro tipo de desenho: entra um novo no lugar
      const novo = document.createElement('canvas'); novo.width = W; novo.height = H; novo.setAttribute('aria-hidden', 'true');
      tela.replaceWith(novo); tela = novo;
      pintor = faz2D(tela, oc);
    }
  }
  const TAXA = pintor && pintor.tipo === 'gl' ? QPS : 30;   // quantos quadros do vídeo por segundo viram desenho
  const medeCaixa = () => {
    if (!pintor) return;
    let topo = 0.12 * H;
    const faixa = caixa.closest('.nv-cont-faixa'), rc = tela.getBoundingClientRect();
    if (faixa && rc.height) topo = ((faixa.getBoundingClientRect().top - rc.top) / rc.height) * H;
    pintor.fundo(topo);
  };

  let morto = false;
  let fase = 'espera', frente = F0, t0 = 0, quadro = -1, suja = true, visivel = false, rodando = false;
  let fonte: HTMLVideoElement | null = null;
  let iniciou = false, acenos = 0, semVideo = false, relogio = 0, relogioCor = 0, tVisto = 0;
  let descansa = false, voltas = 0, antes = 0, pedido = false, deve = false, pinturas = 0;
  let fusao: { t0: number } | null = null, esperaFusao = false, temVelho = false, aquecendo = false;
  // onde existe, o navegador avisa cada quadro novo do vídeo que vai para a tela (um sinal a mais, além do relógio do vídeo)
  type VideoComAviso = HTMLVideoElement & { requestVideoFrameCallback?: (f: () => void) => number };
  const usaAviso = !!(pintor && pintor.tipo === 'gl' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype);
  let chegou = false;
  const ouve = (v: VideoComAviso) => {
    if (!usaAviso || !v.requestVideoFrameCallback) return;
    const ao = () => { if (morto) return; if (v === fonte) chegou = true; v.requestVideoFrameCallback!(ao); };
    v.requestVideoFrameCallback(ao);
  };
  ouve(aceno); ouve(parado);

  const poeFase = (f: string) => { fase = f; caixa.dataset.fase = f; };
  const viva = () => { if (!caixa.classList.contains('cm20-viva')) caixa.classList.add('cm20-viva'); };
  const suave = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;
  const visto = () => { if (!iniciou && visivel && caixa.classList.contains('cm20-viva')) tVisto = performance.now(); };
  const troca = (nova: HTMLVideoElement | null) => { if (pinturas && pintor) { pintor.guarda(); temVelho = true; esperaFusao = true; } fonte = nova; quadro = -1; chegou = false; suja = true; };
  const toca = (v: HTMLVideoElement, deZero: boolean): Promise<void> => {
    try { if (deZero) v.currentTime = 0; } catch { /* ainda sem dados */ }
    let pr: Promise<void> | undefined;
    try { pr = v.play(); } catch (e) { pr = Promise.reject(e); }
    return pr && typeof pr.then === 'function' ? pr : Promise.resolve();
  };
  const agenda = () => { if (!morto && !rodando && visivel && !document.hidden && pintor && !descansa) { rodando = true; requestAnimationFrame(passo); } };
  // desenha se há o que desenhar: quadro novo do vídeo, a cor andando, uma fusão em curso ou um pedido de redesenho
  const pintaSe = (agora: number, mudou: boolean) => {
    if (!pintor) return;
    let de: Fonte | null = null;
    if (fonte && fonte.readyState >= 2) {
      const tq = Math.floor(fonte.currentTime * TAXA + 0.02);
      // quadro novo: o relógio do vídeo passou para o quadro seguinte, ou o navegador avisou que pôs um quadro novo na tela
      const novo = tq !== quadro || chegou;
      if (novo || mudou || fusao || esperaFusao || suja) { de = fonte; quadro = tq; chegou = false; }
    } else if (paradaD && (mudou || suja) && !fonte) de = paradaD;
    else if (paradaD && mudou) de = paradaD;
    if (!de || !pintor.poe(de)) return;
    let m = 1;
    if (esperaFusao && temVelho) { fusao = { t0: agora }; esperaFusao = false; }
    if (fusao) {
      const k = (agora - fusao.t0) / FUSAO;
      if (k >= 1) { fusao = null; temVelho = false; pintor.solta(); } else m = k <= 0 ? 0 : k * k * (3 - 2 * k);
    }
    pintor.desenha(frente, m); suja = false; pinturas += 1;
    viva();
  };
  const comecaAceno = () => {
    try { parado.pause(); } catch { /* já parado */ }
    descansa = false; pedido = false; semVideo = false;
    troca(aceno); poeFase('aceno');
    toca(aceno, true).catch(() => { semVideo = true; vaiParado(); });
    agenda();
  };
  const vaiParado = () => {
    poeFase('parado'); frente = 9; voltas = 0; antes = 0; descansa = false;
    if (semVideo) { if (fonte) troca(null); return; }
    troca(parado);
    toca(parado, true).catch(() => { troca(null); });
  };
  function passo(agora: number) {
    rodando = false;
    if (morto || !visivel || document.hidden) return;
    let mudou = false;
    if (fase === 'surge') {
      const k = Math.min(1, Math.max(0, (agora - t0) / SURGE));
      frente = F0 + (FIM_F - F0) * suave(k); mudou = true;
      if (k === 1) {
        frente = 9;
        if (fonte === aceno && !aceno.ended) poeFase('aceno');
        else if (deve && !semVideo) { deve = false; comecaAceno(); }
        else vaiParado();
      }
    } else if (fase === 'parado' && fonte === parado) {
      const t = parado.currentTime;
      if (t + 0.5 < antes) {            // o laço fechou
        voltas += 1;
        if (pedido) { pedido = false; parado.playbackRate = 1; comecaAceno(); }
        else if (voltas >= VOLTAS) { parado.pause(); descansa = true; }   // para no começo do laço: a pose é a mesma, nada pula
      }
      antes = fonte === parado ? parado.currentTime : 0;
    }
    pintaSe(agora, mudou);
    agenda();
  }
  const aoFimDoAceno = () => { if (fase === 'aceno') { vaiParado(); agenda(); } };
  aceno.addEventListener('ended', aoFimDoAceno);
  const surge = () => {
    if (morto || fase !== 'camuflado') return;
    t0 = performance.now(); poeFase('surge');
    if (semVideo) { agenda(); return; }
    deve = false; fonte = aceno; quadro = -1; chegou = false;
    toca(aceno, true).catch(() => { semVideo = true; fonte = null; suja = true; });
    agenda();
  };
  const inicia = () => {
    if (morto || iniciou || !pintor || !paradaD || reduz.matches) return;
    iniciou = true; window.clearTimeout(relogio); window.clearTimeout(relogioCor);
    poeFase('camuflado'); frente = F0; fonte = null; suja = true; agenda();
    // a espera conta desde que ele apareceu camuflado: o tempo que o vídeo levou para chegar já vale como espera
    relogioCor = window.setTimeout(surge, Math.max(60, ESPERA - (performance.now() - (tVisto || performance.now()))));
  };
  // os vídeos só carregam de verdade quando tocam (no iPad e no iPhone): toca, pausa no começo e aí a entrada começa
  const aquece = () => {
    if (morto || aquecendo || iniciou || reduz.matches || !pintor) return;
    aquecendo = true;
    relogio = window.setTimeout(() => { if (!iniciou) { semVideo = true; inicia(); } }, SEM_VIDEO);
    toca(aceno, false).then(() => {
      if (morto || fonte === aceno) return;       // já está em cena
      aceno.pause(); try { aceno.currentTime = 0; } catch { /* segue do começo */ }
      if (!iniciou) { inicia(); return; }
      if (!semVideo) return;
      semVideo = false;                  // chegou tarde: ele já apareceu sem acenar, então acena agora
      if (fase === 'parado') comecaAceno(); else deve = true;
    }).catch(() => { semVideo = true; inicia(); });
  };
  // o toque: ele acena de novo
  const acena = () => {
    if (reduz.matches || !pintor || fase !== 'parado' || pedido) return;
    acenos += 1; semVideo = false;
    const noFim = fonte === parado && !parado.paused && parado.currentTime >= PRESSA;
    if (noFim) { pedido = true; try { parado.playbackRate = CORRE; } catch { pedido = false; } }
    if (!pedido) comecaAceno();
  };
  bt.addEventListener('click', acena);
  const desperta = () => {
    if (!descansa || fase !== 'parado' || semVideo) return;
    descansa = false; voltas = VOLTAS - 1; antes = 0;
    toca(parado, false).catch(() => { /* fica a pose parada */ }); agenda();
  };

  // dorme fora da tela (e com a aba escondida); acorda de onde parou
  const dorme = () => { [aceno, parado].forEach((v) => { if (!v.paused) { v.pause(); v.dataset.volta = '1'; } }); };
  const cont = caixa.closest('.nv-cont');
  cont?.addEventListener('pointerenter', desperta);
  const acorda = () => {
    [aceno, parado].forEach((v) => { if (v.dataset.volta) { delete v.dataset.volta; toca(v, false).catch(() => { /* segue parado */ }); } });
    visto();
    if (!iniciou) aquece();
    agenda();
  };
  let io: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; if (visivel) acorda(); else dorme(); }, { threshold: 0.35 });
    io.observe(caixa);
  } else visivel = true;
  const aoEsconder = () => { if (document.hidden) dorme(); else if (visivel) acorda(); };
  document.addEventListener('visibilitychange', aoEsconder);
  // redesenha já, mesmo descansando (a caixa mudou de tamanho, ou a placa de vídeo voltou depois de cair)
  const redesenha = () => {
    if (!pintor || !paradaD || !caixa.classList.contains('cm20-viva')) return;
    suja = true;
    if (descansa || !visivel) { const de: Fonte = fonte && fonte.readyState >= 2 ? fonte : paradaD; if (pintor.poe(de)) { pintor.desenha(frente, 1); suja = false; } } else agenda();
  };
  const aoMedir = () => { medeCaixa(); redesenha(); };
  window.addEventListener('resize', aoMedir);
  if (pintor) pintor.aoVoltar(redesenha);

  const primeira = () => {
    if (morto) return;
    if (!pintor || reduz.matches) { bt.hidden = true; return; }
    try { preparaParada(); } catch { pintor = null; bt.hidden = true; return; }
    medeCaixa();
    if (!paradaD || !pintor.poe(paradaD)) { pintor = null; bt.hidden = true; return; }
    pintor.desenha(F0, 1); suja = false; viva();
    if (visivel) acorda();
  };
  img.addEventListener('load', primeira, { once: true });
  img.src = `${BASE_INICIO}pista/cm24-inicio.webp`;

  atual = () => ({ fase, visivel, descansa, semVideo, acenos, motor: pintor ? pintor.tipo : '' });
  const meu = atual;
  return () => {
    morto = true;
    if (atual === meu) atual = null;
    window.clearTimeout(relogio); window.clearTimeout(relogioCor);
    io?.disconnect();
    document.removeEventListener('visibilitychange', aoEsconder);
    window.removeEventListener('resize', aoMedir);
    cont?.removeEventListener('pointerenter', desperta);
    bt.removeEventListener('click', acena);
    aceno.removeEventListener('ended', aoFimDoAceno);
    [aceno, parado].forEach((v) => { try { v.pause(); v.removeAttribute('src'); v.replaceChildren(); v.load(); } catch { /* já parado */ } });
    caixa.replaceChildren();
    caixa.classList.remove('cm20-viva');
  };
}
