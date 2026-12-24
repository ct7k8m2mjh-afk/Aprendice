/* Mascote do Aprendice: o motor que faz o camaleão aparecer numa página.

   O corpo vem de dois vídeos (parado e andando, 60 quadros por segundo). Cada vídeo traz, em cima, a cor e,
   embaixo, a transparência em tons de cinza; este programa junta as duas metades e, ponto a ponto:
     - pinta a pele com três tons (o da pele, o das faixas escuras e o das partes claras), com um degradê da
       cabeça à cauda e um furta-cor que acompanha as escamas; a conta é feita no espaço de cor OKLab;
     - camufla de dois jeitos: pintado com os tons da página (ele continua ali, quase invisível) ou sumido
       (o corpo fica transparente e pode sobrar só o relevo dele, bem fraco);
     - desenha o olho de cá a partir de uma imagem separada (midia/olho.png): ele gira, pisca e continua à
       vista mesmo com o corpo sumido;
     - faz o visual novo entrar em onda, a partir do olho ou de uma linha da tela.
   A posição, o pulo, a língua e os saltos do olho são contas feitas aqui, a cada quadro da tela.

   Uso:
     import { Mascote } from './mascote.js';
     const m = new Mascote(palco, { midia: 'midia/', largura: 420 });
     await m.carrega();
     m.poe(900, 430);                                   // ponto do chão embaixo do meio do corpo, em px do palco
     m.visual({ camuflado: true }, { ms: 0 });          // sumido: só o olho
     await m.visual(m.comoFundo('#24201A'), { onda: 'olho', ms: 600 });     // pintado com os tons da página
     await m.visual({ cor: '#3FA535' }, { onda: 'olho', ms: 1100 });        // a cor da matéria
*/

export const L_QUADRO = 1120;
export const A_QUADRO = 592;
const ANCORA_X = 560;          // meio do quadro: o ponto do chão que serve de âncora fica embaixo dele
const RAIO_MAXIMO = 980;       // do olho até a ponta da cauda, com folga (px do quadro)

const VERTICE = `
attribute vec2 a;
varying vec2 v;
void main() { v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENTO = `
precision highp float;
varying vec2 v;
uniform sampler2D uA, uB, uOlho, uFluxo;
uniform vec2 uRes;
uniform float uPassagem;       // 0 = laço parado, 1 = laço andando
uniform vec2 uE;               // centro da torre do olho (px do quadro)
uniform vec3 uTorre;           // raio da torre, raio da íris, metade do lado da imagem do olho
uniform vec2 uOlhar;           // para onde o olho gira: lados e cima/baixo (radianos)
uniform float uPisca;          // 0 aberto, 1 fechado
uniform vec3 uPele;            // pele média do desenho: L, C, h (radianos)
uniform vec3 uBaseX, uBaseY;   // os três tons de cada visual, em OKLab: o da pele,
uniform vec3 uFaixaX, uFaixaY; //   o das faixas escuras
uniform vec3 uLuzX, uLuzY;     //   e o das partes claras (papo, risca do capacete, raios do olho)
uniform vec4 uPX, uPY;         // pinta, relevo, clareia, croma
uniform vec4 uQX, uQY;         // desvio de matiz, visível, relevo do corpo sumido, pinta tudo (não só a pele)
uniform vec4 uRX, uRY;         // sombra, degradê, furta-cor, leque de matiz
uniform vec4 uOnda;            // tipo, centro x, centro y, raio (ou posição da linha)
uniform vec3 uOndaB;           // largura da borda, tamanho do ruído, sentido da linha
uniform float uMistura;
uniform vec3 uPulso;           // raio, largura, força
uniform float uFrente;         // brilho na frente da onda
uniform float uTempo;
uniform float uRelevoOlho;     // com o corpo sumido, quanto do relevo da torre do olho continua à vista

float sstep(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gam(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 oklab(vec3 srgb) {
  vec3 l = lin(srgb);
  vec3 m = vec3(0.4122214708 * l.r + 0.5363325363 * l.g + 0.0514459929 * l.b,
                0.2119034982 * l.r + 0.6806995451 * l.g + 0.1073969566 * l.b,
                0.0883024619 * l.r + 0.2817188376 * l.g + 0.6299787005 * l.b);
  m = pow(max(m, 0.0), vec3(1.0 / 3.0));
  return vec3(0.2104542553 * m.x + 0.7936177850 * m.y - 0.0040720468 * m.z,
              1.9779984951 * m.x - 2.4285922050 * m.y + 0.4505937099 * m.z,
              0.0259040371 * m.x + 0.7827717662 * m.y - 0.8086757660 * m.z);
}
vec3 deoklab(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  vec3 k = vec3(l * l * l, m * m * m, s * s * s);
  return clamp(gam(vec3(4.0767416621 * k.x - 3.3077115913 * k.y + 0.2309699292 * k.z,
                        -1.2684380046 * k.x + 2.6097574011 * k.y - 0.3413193965 * k.z,
                        -0.0041960863 * k.x - 0.7034186147 * k.y + 1.7076147010 * k.z)), 0.0, 1.0);
}
float sorte(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sorte(i), sorte(i + vec2(1.0, 0.0)), f.x), mix(sorte(i + vec2(0.0, 1.0)), sorte(i + vec2(1.0, 1.0)), f.x), f.y);
}

// um laço: em cima a cor multiplicada pela transparência, embaixo a transparência
vec2 naCor(vec2 p) { vec2 q = p / uRes; return vec2(q.x, clamp(q.y, 0.75 / uRes.y, 1.0 - 0.75 / uRes.y) * 0.5); }
vec4 laco(sampler2D s, vec2 p) {
  vec2 q = p / uRes;
  float dentro = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
  vec2 t = naCor(p);
  float a = clamp((texture2D(s, t + vec2(0.0, 0.5)).g - 0.02) / 0.96, 0.0, 1.0);
  return vec4(texture2D(s, t).rgb, a) * dentro;
}
// o grão das escamas: quanto este ponto é mais claro (ou mais escuro) que os vizinhos
float grao(sampler2D s, vec2 p, vec4 c) {
  if (c.a < 0.92) return 0.0;
  float m = 0.25 * (texture2D(s, naCor(p + vec2(2.6, 0.0))).g + texture2D(s, naCor(p - vec2(2.6, 0.0))).g +
                    texture2D(s, naCor(p + vec2(0.0, 2.6))).g + texture2D(s, naCor(p - vec2(0.0, 2.6))).g);
  return clamp((c.g - m) * 11.0, -1.0, 1.0);
}

// a cor de um ponto num dos dois visuais (devolve cor multiplicada pela transparência)
//   k = (é pele, é faixa escura, é parte clara, é sombra no chão);  corpo = (0 cabeça .. 1 cauda, 0 dorso .. 1 patas)
vec4 visual(vec3 rgb, float a, vec3 lch, vec4 k, vec2 corpo, float fino, vec3 base, vec3 faixa, vec3 luz,
            vec4 P, vec4 Q, vec4 R, float brilho, float torre) {
  float peso = mix(k.x, 1.0, Q.w);
  // a cor dele mesmo: o leque afasta um do outro os tons que a pele já tem
  float hn = uPele.z + (lch.z - uPele.z) * R.w + Q.x;
  float Ln = clamp(uPele.x + P.z + brilho + (lch.x - uPele.x) * P.y, 0.03, 0.985);
  float Cn = lch.y * P.w * (1.0 + 0.35 * R.z * max(fino, 0.0)) * (1.0 - 0.4 * sstep(0.9, 0.98, Ln));
  vec3 natural = vec3(Ln, Cn * cos(hn), Cn * sin(hn));
  // pintado: cada parte da pele recebe o seu tom; o degradê puxa a cauda para o tom das faixas e as patas
  // para o tom claro; o furta-cor dá o tom claro ao alto de cada escama e o das faixas ao vão entre elas
  float wf = clamp(k.y + R.y * 0.5 * corpo.x * (1.0 - k.z) + R.z * 0.6 * max(-fino, 0.0), 0.0, 1.0);
  float wl = clamp(k.z + R.y * 0.32 * corpo.y * (1.0 - k.y) + R.z * max(fino, 0.0), 0.0, 1.0);
  float Lt = base.x + (faixa.x - base.x) * k.y + (luz.x - base.x) * k.z;
  vec2 ab = mix(mix(base.yz, faixa.yz, wf), luz.yz, wl);
  float Lref = 0.585 - 0.122 * k.y + 0.125 * k.z;          // claridade média de cada parte, no desenho
  float Cref = 0.114 - 0.019 * (k.y + k.z);
  float L2 = clamp(Lt + P.z + brilho + (lch.x - Lref) * P.y, 0.04, 0.985);
  float kc = mix(1.0, pow(clamp(lch.y / Cref, 0.3, 1.8), 0.8), k.x) * P.w * (1.0 - 0.5 * sstep(0.88, 0.98, L2) * (1.0 - Q.w));
  float cs = cos(Q.x), sn = sin(Q.x);
  vec3 pintado = vec3(L2, vec2(cs * ab.x - sn * ab.y, sn * ab.x + cs * ab.y) * kc);
  vec3 cor = mix(rgb, deoklab(mix(natural, pintado, P.x)), peso);
  float aa = a * mix(1.0, R.x, k.w);
  // sumido: o corpo fica transparente; o que era mais claro que a pele média vira um fio de luz,
  // o que era mais escuro vira um fio de sombra
  float e = (lch.x - uPele.x) * max(Q.z, uRelevoOlho * torre);
  vec4 sumido = (e > 0.0 ? vec4(vec3(e), e) : vec4(0.0, 0.0, 0.0, -e)) * a;
  return mix(sumido, vec4(cor * aa, aa), Q.y);
}

void main() {
  vec2 uv = vec2(v.x, 1.0 - v.y);
  vec2 p = uv * uRes;

  // corpo: um laço, ou a passagem de um para o outro (cada um puxado em direção ao outro)
  vec4 c;
  float fino = 0.0;
  if (uPassagem <= 0.001) { c = laco(uA, p); fino = grao(uA, p, c); }
  else if (uPassagem >= 0.999) { c = laco(uB, p); fino = grao(uB, p, c); }
  else {
    vec2 f = (texture2D(uFluxo, uv).rg - 0.5) * 80.0;
    c = mix(laco(uA, p - uPassagem * f), laco(uB, p + (1.0 - uPassagem) * f), uPassagem);
  }
  float a = c.a;
  vec3 rgb = clamp(c.rgb / max(a, 0.004), 0.0, 1.0);

  // olho de cá: a torre é desenhada da imagem dela e girada como uma meia esfera. O giro é inteiro no meio
  // e vai a zero na borda, então a base da torre não sai do lugar e nada do lado de trás aparece.
  float janela = 0.0;
  vec2 d = p - uE;
  float rt = uTorre.x;
  float rr = length(d);
  if (rr < rt) {
    vec2 q = d / rt;
    float r2 = dot(q, q);
    float z = sqrt(max(1.0 - r2, 0.0));
    float lados = uOlhar.x * z, cima = uOlhar.y * z;
    vec3 s = vec3(q, z);
    float cp = cos(cima), sp = sin(cima);
    s = vec3(s.x, cp * s.y - sp * s.z, sp * s.y + cp * s.z);
    float cl = cos(lados), sl = sin(lados);
    s = vec3(cl * s.x - sl * s.z, s.y, sl * s.x + cl * s.z);
    vec2 t = s.xy * rt;
    // piscar: a pele de cima e a de baixo deslizam até fechar a abertura
    float abre = uTorre.y + 2.5;
    float vao = uPisca * sqrt(max(abre * abre - t.x * t.x, 0.0));
    float alto = 0.86 * rt;
    float av = abs(t.y);
    if (av < alto) t.y = (t.y < 0.0 ? -1.0 : 1.0) * (vao + av * (alto - vao) / alto);
    vec4 o = texture2D(uOlho, (t + uTorre.z) / (2.0 * uTorre.z));
    float linha = uPisca * (1.0 - sstep(0.5, 1.9, av)) * step(abs(t.x), abre);
    o.rgb *= 1.0 - 0.32 * linha;
    float cobre = 1.0 - sstep(rt - 2.5, rt - 0.5, rr);
    rgb = mix(rgb, o.rgb, cobre);
    fino *= 1.0 - cobre;
    janela = cobre * (1.0 - sstep(uTorre.y + 0.8, uTorre.y + 2.4, length(t)));
  }

  vec3 lab = oklab(rgb);
  vec3 lch = vec3(lab.x, length(lab.yz), atan(lab.z, lab.y));
  float graus = mod(degrees(lch.z) + 360.0, 360.0);
  // pele: todo o verde, do amarelo-esverdeado do papo ao verde fundo das faixas
  float pele = sstep(91.0, 98.0, graus) * (1.0 - sstep(150.0, 165.0, graus)) * sstep(0.03, 0.06, lch.y);
  pele *= 1.0 - sstep(0.72, 0.78, lch.x) * (1.0 - sstep(0.06, 0.085, lch.y));    // as manchas creme não mudam
  vec4 k = vec4(pele, sstep(133.0, 145.0, graus) * pele, (1.0 - sstep(104.0, 118.0, graus)) * pele * sstep(0.055, 0.085, lch.y),
                (1.0 - sstep(0.03, 0.12, lch.x)) * (1.0 - janela));
  vec2 corpo = vec2(clamp((uE.x - p.x) / 800.0, 0.0, 1.0), clamp((p.y - uE.y - 40.0) / 250.0, 0.0, 1.0));

  // onda: onde vale o visual novo (Y) e onde ainda vale o de antes (X)
  float n = (ruido(p / 26.0 + uTempo * 0.21) - 0.5) * 2.0 * uOndaB.y + (ruido(p / 7.0) - 0.5) * 0.7 * uOndaB.y;
  float m = uMistura, frente = 0.0;
  if (uOnda.x > 0.5) {
    // 1: o novo nasce no centro e cresce; 2: o novo vem de fora e fecha no centro; 3: uma linha em pé que passa
    float onde = uOnda.x > 2.5 ? (p.x - uOnda.w) * uOndaB.z + n : distance(p, uOnda.yz) + n - uOnda.w;
    m = sstep(-uOndaB.x, uOndaB.x, onde);
    if (uOnda.x < 1.5) m = 1.0 - m;
    frente = uFrente * exp(-pow(onde / (uOndaB.x * 1.6 + 1.0), 2.0));
  }
  float brilho = frente + uPulso.z * exp(-pow((distance(p, uE) - uPulso.x) / uPulso.y, 2.0));
  float torre = 1.0 - sstep(uTorre.x * 0.92, uTorre.x * 1.5, rr);

  vec4 x = visual(rgb, a, lch, k, corpo, fino, uBaseX, uFaixaX, uLuzX, uPX, uQX, uRX, brilho * uQX.y, torre);
  vec4 y = visual(rgb, a, lch, k, corpo, fino, uBaseY, uFaixaY, uLuzY, uPY, uQY, uRY, brilho * uQY.y, torre);
  vec4 sai = mix(x, y, m);
  gl_FragColor = mix(sai, vec4(rgb * a, a), janela);      // íris, pupila e brilho: sempre à vista
}`;

// ---------- cor ----------
const M1 = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]];
const M2 = [[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]];
const GRAU = Math.PI / 180;

/** '#RRGGBB' para [L, C, h em radianos] (OKLCH). */
export function hexParaLch(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const lms = M1.map(l => Math.cbrt(l[0] * rgb[0] + l[1] * rgb[1] + l[2] * rgb[2]));
  const lab = M2.map(l => l[0] * lms[0] + l[1] * lms[1] + l[2] * lms[2]);
  return [lab[0], Math.hypot(lab[1], lab[2]), Math.atan2(lab[2], lab[1])];
}
const paraLab = ([L, C, h]) => [L, C * Math.cos(h), C * Math.sin(h)];

/**
 * Os dois tons que acompanham uma cor: o das faixas escuras e o das partes claras.
 * Com `ricos`, as partes claras puxam o matiz para o lado do amarelo (onde a cor fica naturalmente mais
 * clara) e as faixas para o lado oposto, mais fundo: rosa ganha faixas roxas e luzes coral, azul ganha
 * faixas anil e luzes turquesa. Sem `ricos`, os três tons têm o mesmo matiz (uma cor só).
 */
export function tonsDe([L, C, h], ricos = true) {
  if (!ricos) return { faixa: [L - 0.122, C * 0.84, h], luz: [Math.min(L + 0.125, 0.94), C * 0.84, h] };
  const d = ((((100 * GRAU - h) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;     // caminho mais curto até o amarelo
  const perto = Math.abs(d) < 22 * GRAU;                                                       // a cor já é um amarelo
  const hl = perto ? h + 14 * GRAU : h + Math.sign(d) * Math.min(Math.abs(d), 38 * GRAU);
  const hf = perto ? h - 34 * GRAU : h - Math.sign(d) * 30 * GRAU;
  return {
    faixa: [Math.max(L - 0.135, 0.17), C * (L < 0.5 ? 1.0 : 0.96), hf],
    luz: [Math.min(L + 0.15, 0.93), C * (L < 0.5 ? 1.08 : 0.94), hl],
  };
}

// ---------- curvas e molas ----------
export const curva = {
  reta: t => t,
  sai: t => 1 - (1 - t) ** 3,                                   // rápido no começo, pousa devagar
  entra: t => t * t * t,
  vai: t => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2),
  estalo: t => 1 - (1 - t) ** 5,
};

class Mola {
  constructor(valor, rigidez = 210, freio = 17) { this.x = valor; this.alvo = valor; this.v = 0; this.k = rigidez; this.c = freio; }
  passo(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    for (let i = 0; i < n; i++) { this.v += (-this.k * (this.x - this.alvo) - this.c * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
  parada() { return Math.abs(this.x - this.alvo) < 1e-4 && Math.abs(this.v) < 1e-3; }
}

export class Cancelado extends Error { constructor() { super('cancelado'); this.name = 'Cancelado'; } }

/* Um visual completo. Cada chamada de visual() parte daqui: o que não for dito volta ao padrão. */
const VISUAL_PADRAO = {
  cor: null,            // '#RRGGBB' da pele; null = o verde dele
  tons: null,           // { faixa: '#..', luz: '#..' } para escolher os dois tons à mão; null = pela regra de tonsDe
  fundo: null,          // '#RRGGBB' da página: pinta o corpo inteiro com os tons dela (camuflagem pintada)
  camuflado: false,     // true = sumido (corpo transparente)
  relevoCamuflado: 0,   // sumido: quanto do relevo continua à vista (0 a 1)
  visivel: 1,           // opacidade do corpo pintado
  relevo: 1, clareia: 0, croma: 1, matiz: 0,
  sombra: 1,            // a sombra no chão
  degrade: null, furtaCor: null, leque: null,     // null = conforme maisTons
};

export class Mascote {
  /**
   * @param {HTMLElement} palco  elemento posicionado onde o mascote vive; as medidas são em px desse elemento
   * @param {{midia?: string, largura?: number}} opcoes
   */
  constructor(palco, { midia = 'midia/', largura = 420 } = {}) {
    this.palco = palco;
    this.midia = midia;
    this.largura = largura;
    this.x = 0; this.y = 0; this.lado = 1;
    this.nitidez = Math.min(window.devicePixelRatio || 1, 2);
    this.discreto = false;                 // sem laço, sem seguir o cursor, sem viagem pela tela
    this.maisTons = true;                  // três tons, degradê e furta-cor; false = uma cor só
    this.camera = 1;                       // 1 = tempo normal; 4 = câmera lenta, quatro vezes mais devagar
    this.vez = 0;                          // muda a cada coreografia nova; as esperas antigas são canceladas
    this.pronto = false;

    this.moldura = document.createElement('div');
    this.moldura.className = 'mascote-moldura';
    this.moldura.setAttribute('aria-hidden', 'true');
    Object.assign(this.moldura.style, { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'visible' });
    this.corpo = document.createElement('div');
    Object.assign(this.corpo.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', transformOrigin: '0 0', willChange: 'transform' });
    this.tela = document.createElement('canvas');
    Object.assign(this.tela.style, { position: 'absolute', display: 'block' });
    this.corpo.appendChild(this.tela);
    const ns = 'http://www.w3.org/2000/svg';
    this.desenhoLingua = document.createElementNS(ns, 'svg');
    Object.assign(this.desenhoLingua.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', overflow: 'visible' });
    this.tiraLingua = document.createElementNS(ns, 'path');
    this.pontaLingua = document.createElementNS(ns, 'ellipse');
    this.brilhoLingua = document.createElementNS(ns, 'ellipse');
    this.tiraLingua.setAttribute('fill', '#C4706B');
    this.pontaLingua.setAttribute('fill', '#B85F5C');
    this.brilhoLingua.setAttribute('fill', 'rgba(255,255,255,.34)');
    this.desenhoLingua.append(this.tiraLingua, this.pontaLingua, this.brilhoLingua);
    this.desenhoLingua.style.display = 'none';
    this.moldura.append(this.corpo, this.desenhoLingua);
    palco.appendChild(this.moldura);

    // movimento do corpo
    this.molaAltura = new Mola(1, 260, 15);      // achata e estica (1 = normal)
    this.molaSobe = new Mola(0, 230, 17);        // sobe e desce (px do quadro)
    this.molaInclina = new Mola(0, 200, 18);     // graus
    this.opacidade = 1;

    // visual
    this.vx = { ...VISUAL_PADRAO };
    this.vy = { ...VISUAL_PADRAO };
    this.onda = null;
    this.pulsoAtual = null;
    this.relevoOlho = 0;                     // 0 a 1: a torre do olho em relevo, mesmo com o corpo sumido

    // olho
    this.olho = { lados: 0, cima: 0, de: [0, 0], para: [0, 0], t0: 0, ms: 1, decide: 0 };
    this.modoOlhar = 'frente';               // 'frente' | 'cursor' | 'ponto' | 'livre' | 'parado'
    this.pontoOlhar = [0, 0];
    this.ponteiroXY = null; this.ponteiroQuando = -1e9; this.cursorAte = 0;
    this.pisca = 1;                          // começa fechado
    this.piscaSozinho = false;
    this.proximaPiscada = 0;

    // laços
    this.passagem = 0;
    this.quadro = { parado: 0, andar: 0 };
    this.andando = null;
    this.descansando = false;
    this._quadroTela = this._quadroTela.bind(this);
    this._visivel = true;
    this._aoMudarAba = () => { this._visivel = !document.hidden; if (this._visivel && this.pronto) this._pede(); };
    document.addEventListener('visibilitychange', this._aoMudarAba);
  }

  // ---------- preparo ----------
  async carrega() {
    const gl = this.tela.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false }) ||
               this.tela.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return this._semDesenho();
    this.gl = gl;
    const dados = await fetch(this.midia + 'dados.json').then(r => r.json());
    this.dados = dados;
    this.fps = dados.quadros_por_segundo;
    this.pes = dados.linha_dos_pes;
    this.raioTorre = dados.parado.raio_da_torre;
    this.raioIris = dados.parado.raio_da_iris;
    this.pele = [dados.pele.L, dados.pele.C, dados.pele.h * GRAU];

    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('mascote: ' + gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('mascote: ' + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const onde = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(onde);
    gl.vertexAttribPointer(onde, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    for (const nome of ['uA', 'uB', 'uOlho', 'uFluxo', 'uRes', 'uPassagem', 'uE', 'uTorre', 'uOlhar', 'uPisca', 'uPele',
      'uBaseX', 'uBaseY', 'uFaixaX', 'uFaixaY', 'uLuzX', 'uLuzY', 'uPX', 'uPY', 'uQX', 'uQY', 'uRX', 'uRY',
      'uOnda', 'uOndaB', 'uMistura', 'uPulso', 'uFrente', 'uTempo', 'uRelevoOlho']) this.u[nome] = gl.getUniformLocation(prog, nome);
    gl.uniform1i(this.u.uA, 0); gl.uniform1i(this.u.uB, 1); gl.uniform1i(this.u.uOlho, 2); gl.uniform1i(this.u.uFluxo, 3);
    gl.uniform2f(this.u.uRes, L_QUADRO, A_QUADRO);
    gl.uniform3f(this.u.uPele, this.pele[0], this.pele[1], this.pele[2]);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    const textura = (unidade) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unidade);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 0, 0]));
      return t;
    };
    this.tex = { parado: textura(0), andar: textura(1), olho: textura(2), fluxo: textura(3) };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    const imagem = async (arquivo, unidade) => {
      const fonte = await this._busca(arquivo, 'image/png');
      return new Promise(resolve => {
        const im = new Image();
        im.onload = () => {
          try {
            gl.activeTexture(gl.TEXTURE0 + unidade);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
            resolve(im);
          } catch (e) { resolve(null); }
        };
        im.onerror = () => resolve(null);                // sem a imagem da passagem, a troca de laço vira mistura simples
        im.src = fonte;
      });
    };
    const olho = await imagem('olho.png', 2);
    this.meioOlho = olho ? olho.naturalWidth / 2 : 64;
    await imagem('passagem.png', 3);

    this.video = {};
    this.primeiro = {}; this._chegou = {};
    const webm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
    const fontes = {};
    await Promise.all(['parado', 'andar'].map(async nome => {
      fontes[nome] = await this._busca(nome + (webm ? '.webm' : '.mp4'), webm ? 'video/webm' : 'video/mp4');
    }));
    await Promise.all(['parado', 'andar'].map(nome => new Promise((resolve, reject) => {
      const vd = document.createElement('video');
      vd.muted = true; vd.loop = true; vd.playsInline = true; vd.preload = 'auto';
      vd.setAttribute('playsinline', ''); vd.setAttribute('muted', '');
      vd.src = fontes[nome];
      this.video[nome] = vd;
      const unidade = nome === 'parado' ? 0 : 1;
      const sobe = (tempo) => {
        if (this._semLeitura) return;
        try {
          gl.activeTexture(gl.TEXTURE0 + unidade);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vd);
        } catch (e) {                                    // o navegador não deixou ler o vídeo: para de tentar
          this._semLeitura = true;
          console.error('mascote: não consegui ler o vídeo no desenho', e);
          return;
        }
        if (!this.primeiro[nome]) { this.primeiro[nome] = true; if (this._chegou[nome]) this._chegou[nome](); }
        const antes = this.quadro[nome];
        this.quadro[nome] = tempo * this.fps;
        if (nome === 'andar' && this.andando) this._passoDoAndar(antes, this.quadro[nome]);
        this._pede();
      };
      if (vd.requestVideoFrameCallback) {
        const cada = (agora, meta) => { sobe(meta.mediaTime); vd.requestVideoFrameCallback(cada); };
        vd.requestVideoFrameCallback(cada);
      } else {
        let ultimo = -1;
        const cada = () => { if (vd.readyState >= 2 && vd.currentTime !== ultimo) { ultimo = vd.currentTime; sobe(ultimo); } this._semRvfc = requestAnimationFrame(cada); };
        cada();
      }
      vd.addEventListener('loadeddata', () => { if (!vd.requestVideoFrameCallback) sobe(0); resolve(); }, { once: true });
      vd.addEventListener('error', () => reject(new Error('mascote: não abri o vídeo ' + nome)), { once: true });
      vd.load();
    })));
    // o primeiro quadro de cada laço precisa estar na placa de vídeo antes de aparecer
    for (const nome of ['parado', 'andar']) {
      const vd = this.video[nome];
      const chegou = this.primeiro[nome] ? Promise.resolve() : new Promise(r => { this._chegou[nome] = r; });
      try { await vd.play(); } catch (e) { /* sem reprodução automática: fica o primeiro quadro */ }
      await Promise.race([chegou, new Promise(r => setTimeout(r, 2500))]);
      if (nome === 'andar') { vd.pause(); vd.currentTime = 0; }
    }
    this.pronto = true;
    this._mede();
    this._pede();
    return this;
  }

  /**
   * O endereço de um arquivo do mascote para usar em imagem, vídeo e textura. Baixa o arquivo e devolve um
   * endereço local (blob:), que o navegador sempre deixa ler no desenho; se não der, devolve o endereço direto.
   */
  async _busca(arquivo, tipo) {
    const url = this.midia + arquivo;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(String(r.status));
      const dados = await r.arrayBuffer();
      const local = URL.createObjectURL(new Blob([dados], { type: tipo }));
      (this._locais = this._locais || []).push(local);
      return local;
    } catch (e) { return url; }
  }

  _semDesenho() {
    // sem WebGL: fica a imagem parada, sem troca de cor nem camuflagem
    const im = document.createElement('img');
    im.src = this.midia + 'parado.png'; im.alt = '';
    Object.assign(im.style, { position: 'absolute', display: 'block' });
    this.tela.replaceWith(im); this.tela = im; this.semGl = true; this.pronto = true;
    this.dados = { linha_dos_pes: 530.4, quadros_por_segundo: 60, avanco_por_quadro_px: 2.0164, parado: { quadros: 300, olho: [[858, 215]], boca: [[905, 312]] }, andar: { quadros: 190, olho: [[858, 215]], boca: [[905, 312]] } };
    this.pes = this.dados.linha_dos_pes; this.fps = 60; this.raioTorre = 40; this.raioIris = 14.75;
    this.pele = [0.56, 0.11, 128.7 * GRAU];
    this._mede(); this._pede();
    return this;
  }

  /** Três tons, degradê e furta-cor (true) ou uma cor só (false). */
  defineTons(sim) { this.maisTons = !!sim; this._pede(); }
  /** Pede um desenho novo depois de mudar uma propriedade à mão (opacidade, relevoOlho, pisca). */
  redesenha() { this._pede(); }
  /** Avisa de quanto o palco está ampliado na tela, para o desenho sair nítido. */
  defineNitidez(fator) { this.nitidez = Math.max(0.5, Math.min(fator, 3)); if (this.pronto) { this._mede(); this._pede(); } }
  /** Câmera lenta: 1 = tempo normal, 4 = quatro vezes mais devagar. */
  defineCamera(fator) {
    this.camera = Math.max(1, fator);
    if (this.video) { this.video.parado.playbackRate = 1 / this.camera; if (this.andando) this.video.andar.playbackRate = this.andando.ritmo / this.camera; }
  }

  _mede() {
    const k = this.largura / L_QUADRO;
    const alt = this.largura * A_QUADRO / L_QUADRO;
    Object.assign(this.tela.style, { width: this.largura + 'px', height: alt + 'px', left: (-ANCORA_X * k) + 'px', top: (-this.pes * k) + 'px' });
    if (this.semGl) return;
    const w = Math.max(64, Math.min(L_QUADRO, Math.round(this.largura * this.nitidez)));
    const h = Math.round(w * A_QUADRO / L_QUADRO);
    if (this.tela.width !== w || this.tela.height !== h) { this.tela.width = w; this.tela.height = h; this.gl.viewport(0, 0, w, h); }
  }

  // ---------- coreografia ----------
  novaVez() { this.vez += 1; return this.vez; }
  confere(vez) { if (vez !== undefined && vez !== this.vez) throw new Cancelado(); }
  espera(ms, vez) {
    return new Promise((resolve, reject) => setTimeout(() => (vez !== undefined && vez !== this.vez ? reject(new Cancelado()) : resolve()), ms * this.camera));
  }
  /** Leva um número de `de` até `para` em `ms`, chamando passo(valor) a cada quadro da tela. */
  anima(de, para, ms, forma, passo, vez) {
    return new Promise((resolve, reject) => {
      if (ms <= 0) { passo(para); this._pede(); return resolve(); }
      const t0 = performance.now();
      const cada = () => {
        if (vez !== undefined && vez !== this.vez) return reject(new Cancelado());
        const t = Math.min(1, (performance.now() - t0) / (ms * this.camera));
        passo(de + (para - de) * (forma || curva.vai)(t));
        this._pede();
        if (t < 1) requestAnimationFrame(cada); else resolve();
      };
      cada();
    });
  }

  poe(x, y) { this.x = x; this.y = y; this._pede(); }
  tamanho(largura) { this.largura = largura; if (this.pronto) this._mede(); this._pede(); }
  vira(lado) { this.lado = lado < 0 ? -1 : 1; this._pede(); }
  /**
   * Só aparece o que estiver dentro desta área do palco (para sair de trás de um cartão). Aceita um retângulo
   * { x, y, w, h } ou uma lista de pontos [[x, y], ...] quando a borda tem recortes. null tira o corte.
   */
  corte(area) {
    if (!area) { this.moldura.style.clipPath = ''; return; }
    const pontos = Array.isArray(area) ? area : [[area.x, area.y], [area.x + area.w, area.y], [area.x + area.w, area.y + area.h], [area.x, area.y + area.h]];
    this.moldura.style.clipPath = `polygon(${pontos.map(p => `${p[0]}px ${p[1]}px`).join(', ')})`;
  }

  /** Um ponto do quadro (px do vídeo) em px do palco. */
  noPalco(fx, fy) {
    const k = this.largura / L_QUADRO;
    return [this.x + this.lado * (fx - ANCORA_X) * k, this.y + (fy - this.pes - this.molaSobe.x) * k];
  }
  _laco() { return this.passagem > 0.5 ? 'andar' : 'parado'; }
  _doQuadro(campo) {
    const nome = this._laco();
    const lista = this.dados[nome][campo];
    const q = ((Math.round(this.quadro[nome]) % lista.length) + lista.length) % lista.length;
    return lista[q];
  }
  ondeOlho() { const e = this._doQuadro('olho'); return this.noPalco(e[0], e[1]); }
  ondeBoca() { const b = this._doQuadro('boca'); return this.noPalco(b[0], b[1]); }
  /** O retângulo do corpo no palco (sem a sombra), para saber se o ponteiro está em cima dele. */
  caixa() {
    const [x0, y0] = this.noPalco(this.lado > 0 ? 60 : 1075, 18);
    const [x1, y1] = this.noPalco(this.lado > 0 ? 1075 : 60, 545);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  contem(x, y, folga = 0) { const c = this.caixa(); return x >= c.x - folga && x <= c.x + c.w + folga && y >= c.y - folga && y <= c.y + c.h + folga; }

  // ---------- visual: cor, estado da pele e camuflagem ----------
  /** O visual de agora (uma cópia), para mudar só um detalhe: m.visual({ ...m.atual(), clareia: 0.04 }). */
  atual() { return { ...(this.onda ? this.vy : this.vx) }; }
  /**
   * Um visual de camuflagem pintada: o corpo inteiro com os tons da página.
   * `fundo` é a cor da página embaixo dele; `tons` pode trazer { faixa, luz } com outras cores da mesma tela
   * (a de um cartão vizinho, a de destaque). `contraste` é quanto do relevo dele sobra (0 = some de vez).
   */
  comoFundo(fundo, { tons = null, contraste = 0.3, opacidade = 1, sombra = 0.3 } = {}) {
    return { fundo, tons, relevo: contraste, visivel: opacidade, sombra, degrade: 0.2, furtaCor: 0.3 };
  }
  /**
   * Muda o visual. `novo` diz o visual inteiro (o que faltar volta ao padrão): cor, tons, fundo, camuflado,
   * relevoCamuflado, visivel, relevo, clareia, croma, matiz, sombra, degrade, furtaCor, leque.
   * `como.onda`: 'olho' (o visual novo nasce no olho e se espalha), 'recolhe' (vem da cauda e fecha no olho)
   * ou 'direto' (tudo junto). Para a cor que muda ao cruzar uma linha da tela, ver visualNaLinha.
   */
  async visual(novo, { onda = 'olho', ms = 1100, borda = 46, ruido = 34, frente = 0.05, forma, vez } = {}) {
    if (this.onda) this._fechaOnda();
    this.vy = { ...VISUAL_PADRAO, ...novo };
    if (this.semGl) { this.vx = this.vy; this.tela.style.opacity = this.vy.camuflado ? 0 : this.vy.fundo ? 0.25 : 1; return; }
    if (this.discreto && onda !== 'direto') { onda = 'direto'; ms = Math.min(ms, 260); }
    if (ms <= 0) { this.vx = this.vy; this._pede(); return; }
    const tipo = { direto: 0, olho: 1, recolhe: 2 }[onda] ?? 1;
    const estado = { tipo, borda, ruido, sentido: 1, x: 0, frente, t: 0, r: 0 };
    this.onda = estado;
    const alcance = RAIO_MAXIMO + borda + ruido;
    try {
      await this.anima(0, 1, ms, forma || (tipo === 2 ? curva.vai : curva.sai), t => {
        estado.t = t;
        estado.r = tipo === 1 ? -borda - ruido + t * alcance : tipo === 2 ? (1 - t) * alcance - borda - ruido : 0;
      }, vez);
    } finally {
      if (this.onda === estado) this._fechaOnda();
    }
  }
  _fechaOnda() { this.vx = this.vy; this.onda = null; this._pede(); }
  /**
   * O visual novo vale do outro lado da linha em pé que fica em `x` (px do palco): enquanto ele anda, a cor
   * muda no ponto do corpo que está cruzando a linha. `sentido` +1: o novo fica à direita da linha.
   * Termina sozinho quando o corpo inteiro passou.
   */
  visualNaLinha(novo, x, { sentido = 1, borda = 26, ruido = 22, frente = 0.06 } = {}) {
    if (this.onda) this._fechaOnda();
    this.vy = { ...VISUAL_PADRAO, ...novo };
    if (this.semGl || this.discreto) { this.vx = this.vy; this._pede(); return; }
    this.onda = { tipo: 3, borda, ruido, sentido, x, frente, t: 0, r: 0 };
    this._pede();
  }

  /** Um clarão que corre do olho até a cauda (comemoração curta). */
  async pulso({ forca = 0.11, ms = 620, largura = 90, vez } = {}) {
    if (this.semGl || this.discreto) return;
    const p = { r: 0, largura, forca };
    this.pulsoAtual = p;
    try { await this.anima(0, 1, ms, curva.sai, t => { p.r = -largura + t * (RAIO_MAXIMO + 2 * largura); p.forca = forca * (1 - t * t); }, vez); }
    finally { if (this.pulsoAtual === p) this.pulsoAtual = null; this._pede(); }
  }

  /** Os números que o desenho precisa para um visual. */
  _numeros(v) {
    const ricos = this.maisTons;
    let pinta = 0, tudo = 0, base = this.pele, tons = null;
    if (v.fundo) {
      pinta = 1; tudo = 1;
      base = hexParaLch(v.fundo);
      const claro = base[0] > 0.6;
      tons = {
        faixa: v.tons && v.tons.faixa ? hexParaLch(v.tons.faixa) : [base[0] + (claro ? -0.05 : 0.045), base[1], base[2]],
        luz: v.tons && v.tons.luz ? hexParaLch(v.tons.luz) : [base[0] + (claro ? 0.022 : 0.09), base[1], base[2]],
      };
    } else if (v.cor) {
      pinta = 1;
      base = hexParaLch(v.cor);
      tons = tonsDe(base, ricos);
      if (v.tons && v.tons.faixa && ricos) tons.faixa = hexParaLch(v.tons.faixa);
      if (v.tons && v.tons.luz && ricos) tons.luz = hexParaLch(v.tons.luz);
    } else tons = { faixa: base, luz: base };
    const ou = (valor, rico, simples) => (valor === null || valor === undefined ? (ricos ? rico : simples) : valor);
    return {
      base: paraLab(base), faixa: paraLab(tons.faixa), luz: paraLab(tons.luz),
      P: [pinta, v.relevo, v.clareia, v.croma * (pinta || !ricos ? 1 : 1.06)],
      Q: [v.matiz * GRAU, v.camuflado ? 0 : v.visivel, v.relevoCamuflado, tudo],
      R: [v.sombra, ou(v.degrade, 1, 0), ou(v.furtaCor, 0.6, 0), ou(v.leque, 1.32, 1)],
    };
  }

  // ---------- olho ----------
  /** O ponteiro andou (px do palco). O olho só segue no modo 'cursor'. */
  ponteiro(x, y) { this.ponteiroXY = [x, y]; this.ponteiroQuando = performance.now(); if (this.modoOlhar === 'cursor') this._pede(); }
  /** Segue o ponteiro por alguns segundos e depois sossega olhando para a frente. */
  olhaCursor(segundos = 6) { this.modoOlhar = 'cursor'; this.cursorAte = performance.now() + segundos * 1000 * this.camera; this._pede(); }
  olhaPara(x, y) { this.modoOlhar = 'ponto'; this.pontoOlhar = [x, y]; this.olho.decide = 0; this._pede(); }
  olhaLivre() { this.modoOlhar = 'livre'; this._pede(); }
  olhaFrente() { this.modoOlhar = 'frente'; this.olho.decide = 0; this._pede(); }
  olhaParado() { this.modoOlhar = 'parado'; }
  async abreOlho(ms = 170, vez) { await this.anima(this.pisca, 0, this.discreto ? 0 : ms, curva.sai, v => { this.pisca = v; }, vez); }
  async fechaOlho(ms = 130, vez) { await this.anima(this.pisca, 1, this.discreto ? 0 : ms, curva.vai, v => { this.pisca = v; }, vez); }
  async piscada(vez) {
    if (this.pisca > 0.5 || this.discreto) return;
    await this.anima(0, 1, 80, curva.vai, v => { this.pisca = v; }, vez);
    await this.anima(1, 0, 150, curva.sai, v => { this.pisca = v; }, vez);
  }

  _anguloPara(x, y) {
    const [ex, ey] = this.ondeOlho();
    const k = this.largura / L_QUADRO;
    const dx = (x - ex) * this.lado, dy = y - ey;
    const alcance = 150 + 260 * k;                       // a que distância o olho já está todo virado
    return [0.62 * Math.tanh(dx / alcance), 0.5 * Math.tanh(dy / alcance)];
  }
  _olhoPasso(agora) {
    const o = this.olho;
    let quer = null, pausa = [120, 200];
    if (this.modoOlhar === 'cursor' && agora > this.cursorAte) this.modoOlhar = 'frente';
    if (this.discreto || this.modoOlhar === 'frente') quer = [0, 0];
    else if (this.modoOlhar === 'ponto') quer = this._anguloPara(this.pontoOlhar[0], this.pontoOlhar[1]);
    else if (this.modoOlhar === 'cursor') {
      // segue o ponteiro; se ele fica parado, o olho volta para a frente
      if (this.ponteiroXY && agora - this.ponteiroQuando < 2600 * this.camera) quer = this._anguloPara(this.ponteiroXY[0], this.ponteiroXY[1]);
      else quer = [0, 0];
    } else if (this.modoOlhar === 'livre') {
      if (agora >= o.decide) { quer = [(Math.random() * 2 - 1) * 0.58, (Math.random() * 2 - 1) * 0.34]; pausa = Math.random() < 0.45 ? [120, 200] : [800, 1200]; }
    }
    if (quer && agora >= o.decide) {
      const dist = Math.hypot(quer[0] - o.para[0], quer[1] - o.para[1]);
      if (dist > 0.05) {                                  // salto: rápido, e depois uma pausa
        o.de = [o.lados, o.cima]; o.para = quer; o.t0 = agora;
        o.ms = this.discreto ? 1 : (70 + 60 * Math.min(1, dist / 0.8)) * this.camera;
        o.decide = agora + o.ms + (pausa[0] + Math.random() * (pausa[1] - pausa[0])) * this.camera;
      } else if (this.modoOlhar === 'livre') o.decide = agora + 200;
    }
    const t = Math.min(1, (agora - o.t0) / o.ms);
    const e = curva.estalo(t);
    o.lados = o.de[0] + (o.para[0] - o.de[0]) * e;
    o.cima = o.de[1] + (o.para[1] - o.de[1]) * e;
    let vivo = t < 1 || this.modoOlhar === 'livre' || this.modoOlhar === 'cursor';
    if (this.piscaSozinho && !this.discreto && this.pisca < 0.01 && agora >= this.proximaPiscada) {
      this.proximaPiscada = agora + (2600 + Math.random() * 3800) * this.camera;
      this.piscada(this.vez).catch(() => {});
    }
    if (this.piscaSozinho && !this.discreto) vivo = true;
    return vivo;
  }

  // ---------- corpo ----------
  /** O laço parado para (nada mais se mexe sozinho) ou volta a respirar. */
  descansa() { this.descansando = true; if (this.video) this.video.parado.pause(); this.piscaSozinho = false; if (this.modoOlhar === 'livre' || this.modoOlhar === 'cursor') this.olhaParado(); }
  acorda() {
    this.descansando = false;
    if (this.video && !this.discreto && !this.andando) this.video.parado.play().catch(() => {});
    this._pede();
  }
  defineDiscreto(sim) {
    this.discreto = !!sim;
    if (!this.video) return;
    if (this.discreto) { this.video.parado.pause(); this.video.andar.pause(); this.passagem = 0; this.andando = null; } else if (!this.descansando) this.video.parado.play().catch(() => {});
    this._pede();
  }
  /** Um pulinho no lugar: achata, estica e pousa. */
  quica(forca = 1) { if (this.discreto) return; this.molaAltura.v -= 2.4 * forca; this.molaSobe.v += 260 * forca; this._pede(); }
  /** Encolhe um instante (preparo antes de um gesto). */
  async encolhe(ms = 150, vez) {
    if (this.discreto) return;
    this.molaAltura.alvo = 0.955; this.molaInclina.alvo = -1.6; this._pede();
    await this.espera(ms, vez);
    this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this._pede();
  }

  /**
   * Anda `ciclos` ciclos inteiros do laço (cada ciclo são dois passos) para o lado em que está virado.
   * O lugar dele na tela segue o quadro do vídeo, então os pés não escorregam. `ritmo` acelera o laço.
   */
  async anda(ciclos = 1, { ritmo = 1.7, vez } = {}) {
    const k = this.largura / L_QUADRO;
    const total = this.dados.andar.quadros * this.dados.avanco_por_quadro_px * k * ciclos;
    if (this.semGl || this.discreto) {                    // sem viagem: some, muda de lugar e volta
      await this.anima(this.opacidade, 0, 180, curva.vai, v => { this.opacidade = v; }, vez);
      this.x += this.lado * total;
      await this.anima(0, 1, 220, curva.vai, v => { this.opacidade = v; }, vez);
      return;
    }
    const vd = this.video.andar;
    const x0 = this.x;
    let fim;
    const acabou = new Promise(r => { fim = r; });
    this.andando = { x0, k, ciclos, voltas: 0, fim, total, ritmo };
    vd.currentTime = 0; vd.playbackRate = ritmo / this.camera;
    try { await vd.play(); } catch (e) { /* segue: o lugar só anda se o vídeo andar */ }
    this.anima(this.passagem, 1, 200, curva.vai, v => { this.passagem = v; }, vez).catch(() => {});
    try {
      await Promise.race([acabou, new Promise((_, rej) => { this._cancelaAndar = () => rej(new Cancelado()); })]);
      this.confere(vez);
    } catch (e) {
      vd.pause(); this.andando = null;
      throw e;
    }
    vd.pause(); vd.currentTime = 0;
    this.andando = null;
    this.x = x0 + this.lado * total;
    if (!this.descansando) { this.video.parado.currentTime = 0; this.video.parado.play().catch(() => {}); }
    await this.anima(1, 0, 230, curva.vai, v => { this.passagem = v; }, vez);
  }
  _passoDoAndar(antes, agora) {
    const a = this.andando;
    if (!a) return;
    const n = this.dados.andar.quadros;
    if (agora < antes - n / 2) a.voltas += 1;             // o laço deu a volta
    if (a.voltas >= a.ciclos) { this.x = a.x0 + this.lado * a.total; a.fim(); return; }
    this.x = a.x0 + this.lado * (a.voltas * n + agora) * this.dados.avanco_por_quadro_px * a.k;
  }
  /** Interrompe um andar que está no meio (a coreografia mudou). */
  paraDeAndar() { if (this._cancelaAndar) this._cancelaAndar(); if (this.video) this.video.andar.pause(); this.andando = null; this.passagem = 0; }

  // ---------- língua ----------
  /**
   * Bote da língua até o ponto (x, y) do palco: prepara, dispara em 3 quadros, encosta e recolhe.
   * `aoTocar` é chamado no instante em que a ponta encosta.
   */
  async lingua(x, y, { aoTocar, vez } = {}) {
    if (this.semGl || this.discreto) { if (aoTocar) aoTocar(); return; }
    const k = this.largura / L_QUADRO;
    this.olhaPara(x, y);
    this.molaAltura.alvo = 0.96; this.molaInclina.alvo = -1.4; this._pede();
    await this.espera(170, vez);
    this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this.molaInclina.v += 26;
    this.desenhoLingua.style.display = 'block';
    const desenha = (t, aperta = 0) => {
      const [bx, by] = this.ondeBoca();
      const tx = bx + (x - bx) * t, ty = by + (y - by) * t;
      const comp = Math.hypot(tx - bx, ty - by) || 1;
      const nx = -(ty - by) / comp, ny = (tx - bx) / comp;
      const barriga = Math.min(26, comp * 0.07) * (1 - t * 0.6);             // a língua pende um pouco no meio
      const mx = (bx + tx) / 2, my = (by + ty) / 2 + barriga;
      const g0 = 13 * k, g1 = 8.5 * k;                                         // meia grossura na boca e perto da ponta
      const d = `M ${bx + nx * g0} ${by + ny * g0} Q ${mx + nx * (g0 + g1) / 2} ${my + ny * (g0 + g1) / 2} ${tx + nx * g1} ${ty + ny * g1} ` +
                `L ${tx - nx * g1} ${ty - ny * g1} Q ${mx - nx * (g0 + g1) / 2} ${my - ny * (g0 + g1) / 2} ${bx - nx * g0} ${by - ny * g0} Z`;
      this.tiraLingua.setAttribute('d', d);
      const ang = Math.atan2(ty - by, tx - bx) * 180 / Math.PI;
      const rp = 19 * k;
      this.pontaLingua.setAttribute('cx', tx); this.pontaLingua.setAttribute('cy', ty);
      this.pontaLingua.setAttribute('rx', rp * (1.25 - 0.45 * aperta)); this.pontaLingua.setAttribute('ry', rp * (0.92 + 0.5 * aperta));
      this.pontaLingua.setAttribute('transform', `rotate(${ang} ${tx} ${ty})`);
      this.brilhoLingua.setAttribute('cx', tx - rp * 0.25); this.brilhoLingua.setAttribute('cy', ty - rp * 0.32);
      this.brilhoLingua.setAttribute('rx', rp * 0.42); this.brilhoLingua.setAttribute('ry', rp * 0.2);
      this.brilhoLingua.setAttribute('transform', `rotate(${ang} ${tx} ${ty})`);
    };
    try {
      await this.anima(0.04, 1, 52, curva.sai, t => desenha(t), vez);                 // ida: um estalo
      if (aoTocar) aoTocar();
      await this.anima(0, 1, 70, curva.sai, t => desenha(1, Math.sin(t * Math.PI)), vez);   // encosta e amassa a ponta
      await this.anima(1, 0.04, 270, curva.vai, t => desenha(t), vez);               // volta: puxada pelo músculo
    } finally {
      this.desenhoLingua.style.display = 'none';
    }
    this.molaAltura.v -= 0.9;
  }

  // ---------- desenho ----------
  _pede() {
    if (this._pedido || !this.pronto || !this._visivel) return;
    this._pedido = requestAnimationFrame(this._quadroTela);
  }
  _quadroTela(agora) {
    this._pedido = 0;
    const dt = Math.min(0.05, (agora - (this._ultimo || agora)) / 1000) / this.camera;
    this._ultimo = agora;
    let vivo = this._olhoPasso(agora);
    this.molaAltura.passo(dt); this.molaSobe.alvo = 0; this.molaSobe.passo(dt); this.molaInclina.passo(dt);
    if (this.molaSobe.x < 0) { this.molaSobe.x = 0; this.molaSobe.v = Math.abs(this.molaSobe.v) * 0.18; }
    if (!this.molaAltura.parada() || !this.molaSobe.parada() || !this.molaInclina.parada()) vivo = true;

    const k = this.largura / L_QUADRO;
    const sy = this.molaAltura.x, sx = 1 / Math.sqrt(Math.max(sy, 0.2));
    this.corpo.style.transform = `translate(${this.x}px, ${this.y - this.molaSobe.x * k}px) rotate(${this.molaInclina.x * this.lado}deg) scale(${this.lado * sx}, ${sy})`;
    this.corpo.style.opacity = this.opacidade;
    if (this.semGl) { if (vivo) this._pede(); return; }

    const gl = this.gl, u = this.u;
    const e = this._doQuadro('olho');
    gl.uniform1f(u.uPassagem, this.passagem);
    gl.uniform2f(u.uE, e[0], e[1]);
    gl.uniform3f(u.uTorre, this.raioTorre, this.raioIris, this.meioOlho);
    gl.uniform2f(u.uOlhar, this.olho.lados, this.olho.cima);
    gl.uniform1f(u.uPisca, this.pisca);
    const poe = (v, lado) => {
      const n = this._numeros(v);
      gl.uniform3fv(u['uBase' + lado], n.base); gl.uniform3fv(u['uFaixa' + lado], n.faixa); gl.uniform3fv(u['uLuz' + lado], n.luz);
      gl.uniform4fv(u['uP' + lado], n.P); gl.uniform4fv(u['uQ' + lado], n.Q); gl.uniform4fv(u['uR' + lado], n.R);
    };
    poe(this.vx, 'X');
    poe(this.onda ? this.vy : this.vx, 'Y');
    const o = this.onda;
    if (o && o.tipo === 3) {
      const fx = ANCORA_X + (o.x - this.x) / (this.lado * k);          // a linha do palco, em px do quadro
      const s = o.sentido * this.lado;
      if ((s > 0 && fx < -80) || (s < 0 && fx > L_QUADRO + 80)) { this._fechaOnda(); return this._pede(); }   // já passou inteiro
      gl.uniform4f(u.uOnda, 3, 0, 0, fx);
      gl.uniform3f(u.uOndaB, o.borda, o.ruido, s);
      gl.uniform1f(u.uFrente, o.frente);
    } else if (o && o.tipo > 0) {
      gl.uniform4f(u.uOnda, o.tipo, e[0], e[1], o.r);
      gl.uniform3f(u.uOndaB, o.borda, o.ruido, 1);
      gl.uniform1f(u.uFrente, o.frente * Math.sin(Math.PI * Math.min(1, o.t * 1.15)));
    } else {
      gl.uniform4f(u.uOnda, 0, 0, 0, 0);
      gl.uniform3f(u.uOndaB, 1, 0, 1);
      gl.uniform1f(u.uFrente, 0);
    }
    gl.uniform1f(u.uMistura, o ? o.t : 0);
    const p = this.pulsoAtual;
    gl.uniform3f(u.uPulso, p ? p.r : -9999, p ? p.largura : 1, p ? p.forca : 0);
    gl.uniform1f(u.uTempo, agora / 1000);
    gl.uniform1f(u.uRelevoOlho, this.relevoOlho);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (vivo || o || p) this._pede();
  }

  destroi() {
    this.novaVez();
    this.pronto = false;
    cancelAnimationFrame(this._pedido); cancelAnimationFrame(this._semRvfc);
    document.removeEventListener('visibilitychange', this._aoMudarAba);
    if (this.video) for (const vd of Object.values(this.video)) { vd.pause(); vd.removeAttribute('src'); vd.load(); }
    for (const local of this._locais || []) URL.revokeObjectURL(local);
    this.moldura.remove();
  }
}
