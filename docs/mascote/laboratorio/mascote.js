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

   Por cima do vídeo ele é uma marionete: o programa de desenho move a cabeça (gira, avança, sobe), abre e
   fecha a boca, levanta o canto do sorriso e a sobrancelha, desliza as pálpebras, aumenta a pupila, gira o
   braço erguido no ombro e no pulso, e balança e enrola a cauda. Nada é desenhado de novo: cada ponto da tela
   busca a cor num ponto do vídeo, e as medidas de onde ficam a cabeça, a boca e as juntas vêm de
   midia/dados.json (campo `boneco`, medido por ferramentas/boneco.py) e de midia/boneco.png (as regiões).
   Cada controle da marionete é uma mola (CONTROLES); o rosto de base é uma expressão (EXPRESSOES); os gestos
   (gestos.js) somam por cima e voltam sozinhos.

   Uso:
     import { Mascote } from './mascote.js';
     const m = new Mascote(palco, { midia: 'midia/', largura: 190 });
     await m.carrega();
     m.poe(900, 430);                                   // ponto do chão embaixo do meio do corpo, em px do palco
     m.visual({ camuflado: true }, { ms: 0 });          // sumido: só o olho
     await m.visual(m.comoFundo('#24201A'), { onda: 'olho', ms: 600 });     // pintado com os tons da página
     await m.visual({ cor: '#3FA535' }, { onda: 'olho', ms: 1100 });        // a cor da matéria
     m.expressao('simpatico');                          // o rosto de todo dia
     m.defineVida(true);                                // pequenos gestos sozinho enquanto espera
     await m.gesto('oi');                               // um gesto do vocabulário
     await m.diz('Bora revisar o que caiu ontem?');     // fala com balão, a boca mexendo
*/

import { GESTOS, gestoDeEspera } from './gestos.js';

export const L_QUADRO = 1120;
export const A_QUADRO = 592;
const ANCORA_X = 560;          // meio do quadro: o ponto do chão que serve de âncora fica embaixo dele
const RAIO_MAXIMO = 980;       // do olho até a ponta da cauda, com folga (px do quadro)
const FOLGA = 40;              // faixa a mais em cima do quadro, para a ponta do capacete não ser cortada quando a cabeça sobe
const ALTURA_DO_BALANCO = 260; // o balanço do corpo vale nesta altura acima do chão (mais ou menos o meio das costas)

const VERTICE = `
attribute vec2 a;
varying vec2 v;
void main() { v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

/* As medidas da marionete, escritas como o programa de desenho precisa. Sem medidas, tudo fica no lugar. */
function medidasDoBoneco(b) {
  const n = x => Number(x).toFixed(4);
  const par = p => `${n(p[0])}, ${n(p[1])}`;
  const curva = coef => coef.slice(1).reduce((conta, k) => `(${conta}) * t + ${n(k)}`, n(coef[0]));
  if (!b) {
    const zero = '0.0, 0.0';
    return { pivo: zero, canto: zero, eixo: '1.0, 0.0', comp: '1.0', sorriso: zero, sobrancelha: zero, ombro: zero, pulso: '1.0, 0.0', base: zero, caracol: zero, cima: '0.0', baixo: '0.0' };
  }
  const ang = b.boca.graus * Math.PI / 180;
  return {
    pivo: par(b.pivo_da_cabeca), canto: par(b.boca.canto), eixo: par([Math.cos(ang), Math.sin(ang)]), comp: n(b.boca.comprimento),
    sorriso: par(b.sorriso), sobrancelha: par(b.sobrancelha), ombro: par(b.ombro), pulso: par(b.pulso),
    base: par(b.base_da_cauda), caracol: par(b.caracol), cima: curva(b.boca.labio_de_cima), baixo: curva(b.boca.labio_de_baixo),
  };
}

/* O programa de desenho. `B` traz as medidas da marionete (dados.json, campo `boneco`), que entram como números fixos. */
const fragmento = (B) => `
precision highp float;
varying vec2 v;
uniform sampler2D uA, uB, uOlho, uFluxo;
uniform sampler2D uBoneco;     // as regiões da marionete: vermelho cabeça, verde braço erguido, azul cauda
uniform vec2 uRes;
uniform vec4 uCab;             // onde a cabeça está neste quadro do vídeo, em relação ao primeiro quadro do laço parado
uniform vec4 uCabMais;         // o que o programa acrescenta: giro (radianos), avanço e subida (px), sem uso
uniform vec4 uRosto;           // abertura da boca (1 = a do vídeo), sorriso, sobrancelha (px), brilho do olho
uniform vec4 uPalpebra;        // pálpebra de cima, pálpebra de baixo (0 aberta, 1 fechada), pupila e íris (1 = as do vídeo)
uniform vec4 uMembros;         // giro do ombro, do pulso, da cauda e do caracol da ponta (radianos)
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
uniform float uLupa;           // lente no olho: quantas vezes a torre do olho aparece aumentada (1 = sem lente)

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
  // o terceiro número puxa a leitura meio passo para a versão mais nítida do quadro (só vale quando há versões reduzidas)
  float a = clamp((texture2D(s, t + vec2(0.0, 0.5), -0.5).g - 0.02) / 0.96, 0.0, 1.0);
  return vec4(texture2D(s, t, -0.5).rgb, a) * dentro;
}
// o grão das escamas: quanto este ponto é mais claro (ou mais escuro) que os vizinhos
float grao(sampler2D s, vec2 p, vec4 c) {
  if (c.a < 0.92) return 0.0;
  float m = 0.25 * (texture2D(s, naCor(p + vec2(2.6, 0.0))).g + texture2D(s, naCor(p - vec2(2.6, 0.0))).g +
                    texture2D(s, naCor(p + vec2(0.0, 2.6))).g + texture2D(s, naCor(p - vec2(0.0, 2.6))).g);
  return clamp((c.g - m) * 11.0, -1.0, 1.0);
}

// ---------- marionete: de que ponto do vídeo vem cada ponto do desenho ----------
const vec2 PIVO = vec2(${B.pivo});          // em volta de que ponto a cabeça gira
const vec2 CANTO = vec2(${B.canto});        // onde a abertura da boca começa
const vec2 EIXO = vec2(${B.eixo});          // direção da boca, do canto até a ponta da frente
const float COMP = ${B.comp};               // comprimento da boca
const vec2 SORRISO = vec2(${B.sorriso});
const vec2 SOBRANCELHA = vec2(${B.sobrancelha});
const vec2 OMBRO = vec2(${B.ombro});
const vec2 PULSO = vec2(${B.pulso});
const vec2 BASE = vec2(${B.base});          // onde a cauda sai do corpo
const vec2 CARACOL = vec2(${B.caracol});    // centro do caracol da ponta da cauda
float labioCima(float t) { return ${B.cima}; }      // distância de cada lábio ao eixo da boca, ao longo dela
float labioBaixo(float t) { return ${B.baixo}; }

vec2 gira(vec2 p, vec2 c, float ang) { float s = sin(ang), k = cos(ang); vec2 d = p - c; return c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); }
vec2 paraCabeca(vec2 p) { vec2 d = p - uCab.zw; return vec2(uCab.x * d.x + uCab.y * d.y, uCab.x * d.y - uCab.y * d.x) / dot(uCab.xy, uCab.xy); }
vec2 daCabeca(vec2 h) { return vec2(uCab.x * h.x - uCab.y * h.y, uCab.y * h.x + uCab.x * h.y) + uCab.zw; }

// cauda: balança inteira em volta da base (quanto mais longe da base, mais anda) e enrola o caracol da ponta
vec2 cauda(vec2 p) {
  float t = texture2D(uBoneco, p / uRes).b;
  if (t <= 0.0) return p;
  vec2 q = gira(p, BASE, -uMembros.z * t * sstep(25.0, 190.0, distance(p, BASE)));
  return gira(q, CARACOL, -uMembros.w * t * (1.0 - sstep(26.0, 60.0, distance(q, CARACOL))));
}

// o que do quadro é braço erguido: a região pintada, menos o que é cabeça (a franja do papo passa por cima do braço)
float ehBraco(vec2 q) {
  return texture2D(uBoneco, q / uRes).g * (1.0 - sstep(0.0, 0.6, texture2D(uBoneco, paraCabeca(q) / uRes).r));
}

// braço erguido: gira no ombro e dobra a mão no pulso
vec2 braco(vec2 p) {
  vec2 q = gira(p, OMBRO, uMembros.x * sstep(8.0, 45.0, distance(p, OMBRO)));
  vec2 ante = normalize(PULSO - OMBRO);
  vec2 m = gira(q, PULSO, uMembros.y * sstep(-8.0, 12.0, dot(q - PULSO, ante)));
  return gira(q, PULSO, uMembros.y * sstep(-8.0, 12.0, dot(m - PULSO, ante)));
}

// rosto, nas medidas da cabeça: sobrancelha, sorriso e abertura da boca
vec2 rosto(vec2 h) {
  vec2 e = (h - SOBRANCELHA) / vec2(44.0, 17.0);
  h.y += uRosto.z * exp(-0.5 * dot(e, e));
  vec2 s = h - SORRISO;
  h += uRosto.y * vec2(2.0, 7.0) * exp(-dot(s, s) / 1568.0);
  if (uRosto.x != 1.0) {
    // a boca é uma lente entre o lábio de cima e o de baixo. Fechar a boca é achatar a lente: o lábio de baixo
    // sobe, o queixo sobe junto e o movimento morre no vão antes do braço
    vec2 nor = vec2(-EIXO.y, EIXO.x);
    vec2 d = h - CANTO;
    float u = dot(d, EIXO), w = dot(d, nor);
    float t = clamp(u / COMP, 0.0, 1.0);
    float vc = labioCima(t), vb = labioBaixo(t);
    float alt = max(vb - vc, 0.0) * sstep(-4.0, 7.0, u);
    if (w > vc && alt > 0.5) {
      float sobe = (1.0 - uRosto.x) * alt;
      float vb2 = vb - sobe;
      if (w < vb2) w = vc + (w - vc) * (vb - vc) / max(vb2 - vc, 0.6);
      else w += sobe * (1.0 - sstep(6.0, 150.0, w - vb2));     // largo o bastante para a pele nunca dobrar
      h = CANTO + u * EIXO + w * nor;
    }
  }
  return h;
}

// cabeça: gira, avança e sobe além do que o vídeo já faz; no pescoço o peso cai aos poucos e a pele estica
vec2 cabeca(vec2 p) {
  vec2 h0 = paraCabeca(p);
  float w = texture2D(uBoneco, h0 / uRes).r;
  if (w <= 0.0) return p;
  vec2 desl = vec2(uCabMais.y, -uCabMais.z);
  vec2 h = h0;
  for (int i = 0; i < 4; i++) {            // o peso depende de onde o ponto veio: algumas voltas bastam para acertar
    h = gira(h0 - desl * w, PIVO, -uCabMais.x * w);
    w = texture2D(uBoneco, h / uRes).r;
  }
  // o rosto (boca que fecha, sorriso, sobrancelha) só busca desenho de onde também é cabeça: sem isso a boca
  // fechada trazia o alto da mão para o ar, abaixo do queixo
  vec2 r = rosto(h);
  return daCabeca(mix(h, r, min(w, texture2D(uBoneco, r / uRes).r)));
}

// o corpo num ponto do quadro: um laço, ou a passagem de um para o outro (cada um puxado em direção ao outro)
vec4 corpoEm(vec2 q) {
  if (uPassagem <= 0.001) return laco(uA, q);
  if (uPassagem >= 0.999) return laco(uB, q);
  vec2 f = (texture2D(uFluxo, q / uRes).rg - 0.5) * 80.0;
  return mix(laco(uA, q - uPassagem * f), laco(uB, q + (1.0 - uPassagem) * f), uPassagem);
}
float graoEm(vec2 q, vec4 c) {
  if (uPassagem <= 0.001) return grao(uA, q, c);
  if (uPassagem >= 0.999) return grao(uB, q, c);
  return 0.0;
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

// pupila e íris maiores (ou menores): o desenho do olho estica do centro para fora e a pele em volta cede
vec2 olhoMaior(vec2 t) {
  float ki = uPalpebra.w, r = length(t);
  float ri = uTorre.y, rp = 0.59 * ri, rb = 0.82 * uTorre.x;
  float ri2 = ri * ki, rp2 = min(rp * uPalpebra.z * ki, 0.92 * ri2);
  float rs = r < rp2 ? r * rp / rp2 : r < ri2 ? rp + (r - rp2) * (ri - rp) / (ri2 - rp2) : r < rb ? ri + (r - ri2) * (rb - ri) / (rb - ri2) : r;
  return t * (rs / max(r, 0.001));
}

void main() {
  vec2 uv = vec2(v.x, 1.0 - v.y);
  vec2 tela = vec2(uv.x * uRes.x, uv.y * (uRes.y + ${FOLGA}.0) - ${FOLGA}.0);     // o ponto do desenho (a tela tem uma folga em cima do quadro)
  if (uLupa > 1.001) {
    // lente no olho: com ele pequeno e o corpo sumido, o olho sozinho seria um pontinho. Em volta do olho o desenho
    // sai aumentado; um pouco além da torre o aumento cai aos poucos até nada, sem emenda.
    vec2 ol = daCabeca(gira(paraCabeca(uE), PIVO, uCabMais.x) + vec2(uCabMais.y, -uCabMais.z));
    vec2 dl = tela - ol;
    float r1 = 1.1 * uTorre.x * uLupa;
    tela = ol + dl * mix(1.0 / uLupa, 1.0, sstep(r1, r1 + 1.2 * uTorre.x * uLupa, length(dl)));
  }
  vec2 p = cabeca(tela);                       // o ponto do vídeo que aparece ali

  vec4 c = corpoEm(p);
  float fino = graoEm(p, c);
  if (abs(uMembros.z) + abs(uMembros.w) > 0.00005) {
    // a cauda é uma camada à parte: sai do lugar em que está no vídeo e entra girada. Só entra o que é da região
    // dela, para a pata de trás e a sombra do chão não subirem junto
    float some = texture2D(uBoneco, p / uRes).b;
    c *= 1.0 - some; fino *= 1.0 - some;
    vec2 pc = cauda(tela);
    float tc = texture2D(uBoneco, pc / uRes).b;
    vec4 cru = corpoEm(pc);
    vec4 cc = cru * tc;
    float cabe = clamp((1.0 - c.a) / max(cc.a, 0.0001), 0.0, 1.0);
    fino += graoEm(pc, cru) * tc * cabe;
    c += cc * cabe;
  }
  if (abs(uMembros.x) + abs(uMembros.y) > 0.00005) {
    // o braço erguido também: sai do lugar e entra girado, por trás da cabeça
    float some = ehBraco(p);
    // quando o braço desce, o trecho junto do ombro (debaixo do papo) fica onde está e o braço girado entra por
    // baixo dele: sem isso abriria uma fresta de fundo entre o papo e o braço
    if (uMembros.x < 0.0) some *= sstep(70.0, 95.0, distance(p, OMBRO));
    c *= 1.0 - some; fino *= 1.0 - some;
    vec2 pb = braco(tela);
    float tb = ehBraco(pb);
    vec4 cru = corpoEm(pb);
    vec4 cb = cru * tb;
    float cabe = clamp((1.0 - c.a) / max(cb.a, 0.0001), 0.0, 1.0);
    fino += graoEm(pb, cru) * tb * cabe;
    c += cb * cabe;
  }
  float a = c.a;
  vec3 rgb = clamp(c.rgb / max(a, 0.004), 0.0, 1.0);

  // olho de cá: a torre é desenhada da imagem dela. Ela é um cone com a pupila na ponta: quando o olho vira, a
  // ponta desliza até o ponto c e cada anel do desenho vai atrás na proporção da altura dele (u: 0 na ponta, 1 na base,
  // que não sai do lugar). Assim o desenho nunca estica mais que o dobro e nada do lado de trás aparece.
  float janela = 0.0;
  vec2 d = p - uE;
  d = vec2(uCab.x * d.x + uCab.y * d.y, uCab.x * d.y - uCab.y * d.x) / dot(uCab.xy, uCab.xy);   // a torre gira com a cabeça
  float rt = uTorre.x;
  float rr = length(d);
  if (rr < rt) {
    vec2 q = d / rt;
    vec2 c = 0.86 * sin(uOlhar);
    vec2 dq = q - c;
    float cd = dot(c, dq), c2 = dot(c, c);
    float u = clamp((cd + sqrt(cd * cd + (1.0 - c2) * dot(dq, dq))) / (1.0 - c2), 0.0, 1.0);
    vec2 t = (q - c * (1.0 - u)) * rt;
    // de lado, a pupila e a íris aparecem um pouco mais estreitas. Vale só para o desenho do olho: as pálpebras
    // são medidas antes, para a borda delas não entortar junto
    vec2 dir = vec2(1.0, 0.0);
    float estreita = 0.0;
    if (c2 > 0.000001) { dir = c / sqrt(c2); estreita = (1.0 / sqrt(1.0 - c2) - 1.0) * 1.2 * (1.0 - sstep(0.35, 0.9, u)); }
    // pálpebras: a pele de cima e a de baixo deslizam por cima do olho, cada uma até a sua borda. A de baixo
    // sobe em arco (mais alta no meio): é o olho de quem sorri. Piscar fecha as duas. A borda é macia (a pele e
    // o olho se misturam em pouco mais de um ponto) e a pálpebra de cima deixa uma sombra curta no olho.
    float ki = uPalpebra.w;
    float abre = (uTorre.y + 2.5) * ki;
    float x1 = t.x / abre;
    float vao = abre * sqrt(max(1.0 - x1 * x1, 0.0));
    float alto = 0.86 * rt;
    float fc = max(uPisca, uPalpebra.x), fb = max(uPisca, uPalpebra.y);
    float eb = clamp(abre * (1.0 - 1.15 * fb) + 0.28 * abre * x1 * x1, -vao, vao);
    float ec = clamp(-abre * (1.0 - 1.15 * fc) + 0.30 * abre * x1 * x1, -vao, vao);
    // quando as duas pálpebras se encontram a emenda fecha: a pele cobre tudo e só a linha marca o vinco
    // (sem isso sobrava uma fresta preta, do olho de baixo, bem na emenda)
    float junta = 1.0 - sstep(0.0, 1.8, eb - ec);
    if (ec > eb) { float meio = 0.5 * (ec + eb); ec = meio; eb = meio; }
    float linha = 0.0, napele = 0.0, sombra = 0.0;
    vec2 tp = t;                                 // de onde a pele da pálpebra tira o desenho dela
    if (abs(x1) < 1.0) {
      float desceu = sstep(0.0, 2.5, ec + vao), subiu = sstep(0.0, 2.5, vao - eb);
      linha = max(subiu * (1.0 - sstep(0.4, 1.8, abs(t.y - eb))), desceu * (1.0 - sstep(0.4, 1.8, abs(t.y - ec))));
      sombra = desceu * (1.0 - sstep(0.0, 5.0, t.y - ec));
      if (t.y > eb - 0.9 * (1.0 - junta) && t.y < alto) {
        tp.y = vao + (max(t.y, eb) - eb) * (alto - vao) / (alto - eb);
        napele = mix(sstep(-0.9, 0.9, t.y - eb), 1.0, junta);
      } else if (t.y < ec + 0.9 && t.y > -alto) {
        tp.y = -vao - (ec - min(t.y, ec)) * (alto - vao) / (alto + ec);
        napele = mix(sstep(-0.9, 0.9, ec - t.y), 1.0, junta);
      }
    }
    float rp2 = min(0.59 * uTorre.y * uPalpebra.z * ki, 0.92 * uTorre.y * ki);
    vec2 te = t + estreita * dot(t, dir) * dir;
    vec2 brilho2 = te - rp2 * vec2(-0.40, -0.44);
    float luz = uRosto.w * (1.0 - napele) * exp(-dot(brilho2, brilho2) / (0.085 * rp2 * rp2));
    vec2 ta = olhoMaior(te);
    vec4 o = texture2D(uOlho, (ta + uTorre.z) / (2.0 * uTorre.z));
    o.rgb *= 1.0 - 0.2 * sombra;
    float visto = 1.0 - sstep(uTorre.y + 0.8, uTorre.y + 2.4, length(ta));
    if (napele > 0.0) {
      vec2 tb = olhoMaior(tp + estreita * dot(tp, dir) * dir);
      o = mix(o, texture2D(uOlho, (tb + uTorre.z) / (2.0 * uTorre.z)), napele);
      visto = mix(visto, 1.0 - sstep(uTorre.y + 0.8, uTorre.y + 2.4, length(tb)), napele);
    }
    o.rgb *= 1.0 - 0.3 * linha;
    o.rgb = mix(o.rgb, vec3(1.0), luz);
    float cobre = 1.0 - sstep(rt - 2.5, rt - 0.5, rr);
    rgb = mix(rgb, o.rgb, cobre);
    fino *= 1.0 - cobre;
    janela = cobre * visto;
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
    float onde = uOnda.x > 2.5 ? (tela.x - uOnda.w) * uOndaB.z + n : distance(p, uOnda.yz) + n - uOnda.w;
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

/*
 * Os controles da marionete. `neutro` é o valor em que o desenho fica igual ao vídeo; `de` e `ate` são os limites
 * em que o desenho continua bom; `mola` é [rigidez, freio]: quanto mais rígida, mais rápida; com pouco freio ela
 * passa um pouco do ponto e volta (é isso que dá vida à cauda e ao braço).
 */
export const CONTROLES = {
  cabeca:      { neutro: 0, de: -9, ate: 9, mola: [420, 26], rotulo: 'cabeça (graus; + abaixa o focinho)' },
  avanca:      { neutro: 0, de: -12, ate: 16, mola: [420, 26], rotulo: 'cabeça para a frente (px)' },
  sobe:        { neutro: 0, de: -12, ate: 14, mola: [420, 26], rotulo: 'cabeça para cima (px)' },
  boca:        { neutro: 1, de: 0.08, ate: 1.6, mola: [900, 42], rotulo: 'abertura da boca (1 = a do vídeo)' },
  sorriso:     { neutro: 0, de: -0.6, ate: 1.3, mola: [170, 23], rotulo: 'sorriso (canto da boca)' },
  sobrancelha: { neutro: 0, de: -4, ate: 6, mola: [460, 27], rotulo: 'sobrancelha (px)' },
  palpCima:    { neutro: 0, de: 0, ate: 1, mola: [620, 36], rotulo: 'pálpebra de cima' },
  palpBaixo:   { neutro: 0, de: 0, ate: 1, mola: [200, 26], rotulo: 'pálpebra de baixo (olho que sorri)' },
  pupila:      { neutro: 1, de: 0.7, ate: 1.5, mola: [260, 24], rotulo: 'pupila' },
  iris:        { neutro: 1, de: 0.9, ate: 1.25, mola: [260, 24], rotulo: 'íris' },
  brilho:      { neutro: 0, de: 0, ate: 0.9, mola: [300, 28], rotulo: 'brilho do olho' },
  ombro:       { neutro: 0, de: -3, ate: 30, mola: [320, 21], rotulo: 'braço erguido (graus; + levanta)' },
  pulso:       { neutro: 0, de: -32, ate: 32, mola: [360, 17], rotulo: 'mão (graus)' },
  cauda:       { neutro: 0, de: -3, ate: 12, mola: [110, 9], rotulo: 'cauda (graus; + levanta)' },
  caracol:     { neutro: 0, de: -45, ate: 45, mola: [70, 7], rotulo: 'caracol da cauda (graus)' },
};
/*
 * Enquadramentos: o corpo inteiro só mostra o rosto de 160 px de largura para cima (em tela comum; em tela de alta
 * definição, de 96 px), porque a cabeça é um quarto do bicho. No site ele tem de 110 a 190 px de corpo inteiro; onde
 * o rosto precisa ser lido em pouco espaço entra o busto (a cabeça numa janela, 64 px) e, menor ainda, só o olho. As medidas são em px do quadro do vídeo: o centro e o lado da janela.
 */
/* O pulo foi afinado com ele a 320 px de largura (1 a 2 px na tela). No tamanho do site ele é menor: abaixo de 320 px
   o pulo sobe na tela o mesmo que subiria a 320, para não sumir. */
const PISO_DO_PULO = 320 / 1120;
/* A língua também: com ele menor que 220 px de largura ela tem a grossura que teria a 220, para não virar um fio. */
const PISO_DA_LINGUA = 220 / 1120;
/* As peças do rosto: por cima de um rosto que já abre a boca (o alegre), o gesto pede menos delas com `forcaDoRosto`,
   para a soma ficar abaixo do limite de cada controle; o braço, a cauda e o corpo continuam com a força inteira. */
const ROSTO_DO_GESTO = new Set(['cabeca', 'avanca', 'sobe', 'boca', 'sorriso', 'sobrancelha', 'palpCima', 'palpBaixo']);
export const ENQUADRAMENTOS = {
  busto: { cx: 878, cy: 200, lado: 384, segue: false, rotulo: 'busto (a cabeça)' },
  olho:  { cx: 858, cy: 215, lado: 116, segue: true, rotulo: 'só o olho' },
};
const ROSTO_DO_VIDEO = Object.fromEntries(Object.entries(CONTROLES).map(([nome, d]) => [nome, d.neutro]));

/*
 * Expressões: o rosto de base. Cada uma diz só o que muda em relação ao vídeo; o que não disser fica no neutro.
 * `simpatico` é o rosto de todo dia: boca entreaberta num sorriso leve, olho que sorri junto, pupila maior e brilho
 * no olho. A boca aberta do vídeo (`alegre`) fica para a sequência de acertos e a festa de fim de bloco, por até
 * 4 s (o riso e a fala abrem a boca por conta deles): assim, abrir a boca quer dizer alguma coisa. Sorriso largo parado o tempo todo é lido como falso (ver a pesquisa em docs/mascote/pesquisa).
 */
export const EXPRESSOES = {
  video:      {},
  simpatico:  { boca: 0.34, palpBaixo: 0.28, pupila: 1.24, iris: 1.07, brilho: 0.62, sorriso: 0.6, sobrancelha: 1.2 },
  alegre:     { boca: 1, palpBaixo: 0.4, pupila: 1.26, iris: 1.07, brilho: 0.7, sorriso: 0.85, sobrancelha: 1.8, cabeca: -1.5 },
  atento:     { boca: 0.3, palpBaixo: 0.12, pupila: 1.32, iris: 1.08, brilho: 0.7, sorriso: 0.4, sobrancelha: 3.2, cabeca: -1.5, avanca: 5 },
  rindo:      { boca: 1.34, palpBaixo: 0.72, palpCima: 0.18, pupila: 1.18, iris: 1.06, brilho: 0.5, sorriso: 1.15, sobrancelha: 2.2, cabeca: -2 },
  explicando: { boca: 0.5, palpBaixo: 0.2, pupila: 1.22, iris: 1.07, brilho: 0.62, sorriso: 0.6, sobrancelha: 2.4, cabeca: -1 },
  pensando:   { boca: 0.14, palpBaixo: 0.1, palpCima: 0.16, pupila: 1.1, iris: 1.05, brilho: 0.55, sorriso: 0.2, sobrancelha: -1.5, cabeca: -3 },
  surpreso:   { boca: 1.2, pupila: 0.86, iris: 1.16, brilho: 0.75, sorriso: 0.1, sobrancelha: 5.5, cabeca: -2.5, avanca: -6 },
  acolhendo:  { boca: 0.2, palpBaixo: 0.15, palpCima: 0.1, pupila: 1.2, iris: 1.06, brilho: 0.55, sorriso: 0.35, sobrancelha: 1, cabeca: 0, avanca: 4 },
  calmo:      { boca: 0.2, palpBaixo: 0.3, palpCima: 0.14, pupila: 1.2, iris: 1.06, brilho: 0.5, sorriso: 0.5, sobrancelha: 0.6, cabeca: 1 },
  orgulhoso:  { boca: 0.22, palpBaixo: 0.42, palpCima: 0.1, pupila: 1.2, iris: 1.07, brilho: 0.66, sorriso: 0.95, sobrancelha: 2, cabeca: -4, sobe: 3 },
  sono:       { boca: 0.14, palpBaixo: 0.3, palpCima: 0.62, pupila: 1.1, iris: 1.04, brilho: 0.25, sorriso: 0.25, sobrancelha: -1, cabeca: 3.5 },
  naoOlho:    { boca: 0.25, palpBaixo: 0.3, palpCima: 0.5, pupila: 1.1, iris: 1.04, brilho: 0.3, sorriso: 0.45, cabeca: -2, avanca: -6 },
};

/** Até onde a língua vai, em larguras dele: é o que as cenas chamam de caminho curto. */
export const ALCANCE_DA_LINGUA = 1;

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
  constructor(palco, { midia = 'midia/', largura = 190 } = {}) {
    this.palco = palco;
    this.midia = midia;
    this.largura = largura;
    this.x = 0; this.y = 0; this.lado = 1;
    this.nitidez = Math.min(window.devicePixelRatio || 1, 2);
    this.discreto = false;                 // sem laço, sem seguir o cursor, sem viagem pela tela
    this.desligado = false;                // nada toca e nada é desenhado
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
    // a vitrine fica parada no palco e é ela que recorta a janela do busto e do olho (ver enquadra):
    // o corpo pula e balança por trás sem a janela sair do lugar
    this.vitrine = document.createElement('div');
    Object.assign(this.vitrine.style, { position: 'absolute', inset: '0' });
    this.vitrine.appendChild(this.corpo);
    this.moldura.append(this.vitrine, this.desenhoLingua);
    palco.appendChild(this.moldura);

    // movimento do corpo
    this.molaAltura = new Mola(1, 260, 19.5);    // achata e estica (1 = normal); passa 9% do ponto
    this.molaSobe = new Mola(0, 230, 17);        // sobe e desce (px do quadro)
    this.molaLupa = new Mola(1, 150, 24.5);      // a lente do olho sozinho (vezes): chega sem passar do ponto
    this.molaInclina = new Mola(0, 200, 18);     // graus
    this.molaLado = new Mola(0, 300, 21);        // balança para a frente e para trás sem tirar os pés do lugar (px do quadro, no meio das costas)
    this.opacidade = 1;
    this.giro = 1;
    this.areaDoOlhar = null;                     // raio (px do palco) em que o olho segue o ponteiro; null = uma vez e meia a largura dele (ver raioDoOlhar)
    this.tremor = null;                          // um vai e vem direto, sem mola, pedido por um gesto (ver `treme` em gestos.js)

    // marionete: cada controle é uma mola. O valor que ela persegue é a soma do rosto de base (a expressão),
    // do gesto que estiver tocando e dos pequenos movimentos de quem está vivo.
    this.ctl = {};
    for (const [nome, d] of Object.entries(CONTROLES)) this.ctl[nome] = new Mola(d.neutro, d.mola[0], d.mola[1]);
    this.rosto = { ...ROSTO_DO_VIDEO };          // a expressão de base; ver expressao()
    this.doGesto = {};                           // o que o gesto do momento soma a cada controle
    this.vida = {};                              // o que os pequenos movimentos somam
    this.voz = {};                               // o que a fala soma (a boca que mexe, a cabeça que marca as palavras)
    this.bote = {};                              // o que o bote da língua soma
    this.vivo = false;                           // pequenos gestos sozinhos, de tempos em tempos; ver defineVida()
    this.roteiros = 0;                           // quantos roteiros de cena estão em andamento: enquanto houver um, nenhum trejeito de espera
    this.proximaVida = 0;
    this.falando = null;
    this.tetoDoBalao = undefined;                // y mínimo do balão no palco; a cena escreve quando há algo no alto da tela (a busca do site)

    // visual
    this.vx = { ...VISUAL_PADRAO };
    this.vy = { ...VISUAL_PADRAO };
    this.onda = null;
    this.pulsoAtual = null;
    this.relevoOlho = 0;                     // 0 a 1: a torre do olho em relevo, mesmo com o corpo sumido

    // olho
    this.olho = { lados: 0, cima: 0, de: [0, 0], para: [0, 0], t0: 0, ms: 1, decide: 0 };
    this.modoOlhar = 'frente';               // 'frente' | 'cursor' | 'ponto' | 'angulo' | 'livre' | 'espera' | 'parado'
    this.pontoOlhar = [0, 0];
    this.ponteiroXY = null; this.ponteiroQuando = -1e9; this.cursorAte = 0;
    this._piscaVez = 0;                      // quem mexeu na pálpebra por último (ver o par get/set pisca)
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
    this.boneco = dados.boneco || null;            // sem as medidas da marionete, o desenho fica igual ao vídeo

    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fragmento(medidasDoBoneco(this.boneco))]]) {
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
    for (const nome of ['uBoneco', 'uCab', 'uCabMais', 'uRosto', 'uPalpebra', 'uMembros',
      'uA', 'uB', 'uOlho', 'uFluxo', 'uRes', 'uPassagem', 'uE', 'uTorre', 'uOlhar', 'uPisca', 'uPele',
      'uBaseX', 'uBaseY', 'uFaixaX', 'uFaixaY', 'uLuzX', 'uLuzY', 'uPX', 'uPY', 'uQX', 'uQY', 'uRX', 'uRY',
      'uOnda', 'uOndaB', 'uMistura', 'uPulso', 'uFrente', 'uTempo', 'uRelevoOlho', 'uLupa']) this.u[nome] = gl.getUniformLocation(prog, nome);
    gl.uniform1i(this.u.uA, 0); gl.uniform1i(this.u.uB, 1); gl.uniform1i(this.u.uOlho, 2); gl.uniform1i(this.u.uFluxo, 3);
    gl.uniform1i(this.u.uBoneco, 4);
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
    this.tex = { parado: textura(0), andar: textura(1), olho: textura(2), fluxo: textura(3), boneco: textura(4) };
    gl.activeTexture(gl.TEXTURE0 + 4);              // enquanto a imagem das regiões não chega: nenhuma região
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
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
    this.temBoneco = !!(this.boneco && await imagem('boneco.png', 4));

    this.video = {};
    this.primeiro = {}; this._chegou = {};
    // só o WebGL 2 aceita versões reduzidas de uma imagem com estas medidas; no WebGL 1 o desenho pequeno fica como era
    this._reducoes = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    this._comReducao = {};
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
          if (this._reducoes) {                            // versões menores do quadro: sem elas o desenho pequeno chuvisca
            gl.generateMipmap(gl.TEXTURE_2D);
            if (!this._comReducao[nome]) { this._comReducao[nome] = true; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
          }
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
        const cada = () => { if (!this.desligado && vd.readyState >= 2 && vd.currentTime !== ultimo) { ultimo = vd.currentTime; sobe(ultimo); } this._semRvfc = requestAnimationFrame(cada); };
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

  async _semDesenho() {
    // sem WebGL: fica a imagem parada, sem troca de cor nem camuflagem
    const im = document.createElement('img');
    im.src = this.midia + 'parado.png'; im.alt = '';
    Object.assign(im.style, { position: 'absolute', display: 'block' });
    this.tela.replaceWith(im); this.tela = im; this.semGl = true; this.boneco = null; this.temBoneco = false;
    this.dados = { linha_dos_pes: 530.4, quadros_por_segundo: 60, avanco_por_quadro_px: 2.0164, parado: { quadros: 300, olho: [[858, 215]], boca: [[905, 312]] }, andar: { quadros: 190, olho: [[858, 215]], boca: [[905, 312]] } };
    this.pes = this.dados.linha_dos_pes; this.fps = 60; this.raioTorre = 40; this.raioIris = 14.75;
    this.pele = [0.56, 0.11, 128.7 * GRAU];
    this._mede();
    // só fica pronto com a imagem decodificada: um retrato tirado antes disso sairia em branco
    try { await im.decode(); } catch (e) { /* a imagem não abriu: segue sem ela */ }
    this.pronto = true;
    this._mede(); this._pede();
    return this;
  }

  /** Três tons, degradê e furta-cor (true) ou uma cor só (false). */
  defineTons(sim) { this.maisTons = !!sim; this._pede(); }
  /**
   * O olho de perto: com o corpo sumido e ele no tamanho do site, a torre do olho teria uns 13 px e viraria um
   * pontinho. Uma lente mostra a torre com `diametro` px do palco (no máximo 2,6 vezes maior); `olhoDePerto(0)` tira
   * a lente, e o olho volta ao tamanho dele em cerca de um terço de segundo. Com `ja`, troca na hora.
   */
  olhoDePerto(diametro = 0, ja = false) {
    const natural = 2 * this.raioTorre * this.largura / L_QUADRO;
    this.molaLupa.alvo = diametro > natural ? Math.min(2.6, diametro / natural) : 1;
    if (ja) { this.molaLupa.x = this.molaLupa.alvo; this.molaLupa.v = 0; }
    this._pede();
  }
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
    const folga = this.semGl ? 0 : FOLGA;
    const alt = this.largura * (A_QUADRO + folga) / L_QUADRO;
    Object.assign(this.tela.style, { width: this.largura + 'px', height: alt + 'px', left: (-ANCORA_X * k) + 'px', top: (-(this.pes + folga) * k) + 'px' });
    if (this.semGl) return;
    const w = Math.max(64, Math.min(L_QUADRO, Math.round(this.largura * this.nitidez)));
    const h = Math.round(w * (A_QUADRO + FOLGA) / L_QUADRO);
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

  poe(x, y) { if (this.recorte) { this.recorte.x = x; this.recorte.y = y; } else { this.x = x; this.y = y; } this._pede(); }
  tamanho(largura) { this.largura = largura; if (this.pronto) this._mede(); this._pede(); }
  vira(lado) { this.lado = lado < 0 ? -1 : 1; this._pede(); }
  /** Vira para o outro lado num giro rápido (o corpo afina, troca de lado e abre de novo), em vez de trocar num corte. */
  async viraPara(lado, { ms = 220, vez } = {}) {
    lado = lado < 0 ? -1 : 1;
    if (lado === this.lado) return;
    if (this.discreto || this.semGl) { this.vira(lado); return; }
    try {
      await this.anima(1, 0.06, ms / 2, curva.entra, v => { this.giro = v; }, vez);
      this.lado = lado;
      await this.anima(0.06, 1, ms / 2, curva.sai, v => { this.giro = v; }, vez);
    } finally { this.giro = 1; this._pede(); }
  }
  /**
   * Só aparece o que estiver dentro desta área do palco (para sair de trás de um cartão). Aceita um retângulo
   * { x, y, w, h } ou uma lista de pontos [[x, y], ...] quando a borda tem recortes. null tira o corte.
   */
  corte(area) {
    if (!area) { this.moldura.style.clipPath = ''; return; }
    const pontos = Array.isArray(area) ? area : [[area.x, area.y], [area.x + area.w, area.y], [area.x + area.w, area.y + area.h], [area.x, area.y + area.h]];
    this.moldura.style.clipPath = `polygon(${pontos.map(p => `${p[0]}px ${p[1]}px`).join(', ')})`;
  }

  /**
   * Um retrato parado: desenha o mascote agora, na largura pedida, e devolve a imagem (um <canvas> com o tamanho
   * já marcado). `qual` recorta o busto ou o olho; aí `largura` é o lado da janela. É o desenho de verdade naquele
   * tamanho, não uma foto grande encolhida. Só funciona com o corpo inteiro à vista (sem janela ligada).
   */
  retrato(largura, qual) {
    const e = qual ? ENQUADRAMENTOS[qual] : null;
    const antes = this.largura;
    this.largura = e ? L_QUADRO * largura / e.lado : largura;
    this._mede();
    if (this._pedido) { cancelAnimationFrame(this._pedido); this._pedido = 0; }     // senão cada retrato abriria mais um laço de desenho
    this._quadroTela(performance.now());
    const k = this.tela.width / L_QUADRO, folga = this.semGl ? 0 : FOLGA;
    const c = document.createElement('canvas');
    try {
      if (e) {
        let fx = e.cx, fy = e.cy;
        if (e.segue) { const o = this._doQuadro('olho'); [fx, fy] = this._comCabeca(o[0], o[1]); }
        const lado = Math.max(1, Math.round(e.lado * k));
        // sem WebGL a tela é a imagem parada: o recorte de origem é em px da imagem original, não da largura na tela
        const kf = this.semGl ? (this.tela.naturalWidth || L_QUADRO) / L_QUADRO : k;
        const ladoF = Math.max(1, Math.round(e.lado * kf));
        c.width = lado; c.height = lado;
        c.getContext('2d').drawImage(this.tela, Math.round((fx - e.lado / 2) * kf), Math.round((fy + folga - e.lado / 2) * kf), ladoF, ladoF, 0, 0, lado, lado);
        c.style.width = largura + 'px'; c.style.height = largura + 'px';
      } else {
        c.width = this.tela.width || 1; c.height = this.tela.height || 1;
        c.getContext('2d').drawImage(this.tela, 0, 0, c.width, c.height);
        c.style.width = largura + 'px'; c.style.height = (largura * (A_QUADRO + folga) / L_QUADRO) + 'px';
      }
    } catch (erro) { /* o navegador não deixou copiar o desenho: o retrato fica em branco */ }
    this.largura = antes; this._mede(); this._pede();
    return c;
  }

  /**
   * Mostra só um pedaço dele numa janela: 'busto' (a cabeça) ou 'olho' (só o olho, que fica sempre no centro).
   * `tamanho` é o lado da janela em px do palco; depois disso, poe(x, y) leva o CENTRO da janela para (x, y).
   * `redondo: false` dá uma janela de cantos arredondados; `fundo: false` tira o disco de trás. null volta ao
   * corpo inteiro (chame tamanho() e poe() de novo).
   */
  enquadra(qual, { tamanho = 96, redondo = true, fundo = true } = {}) {
    if (!qual) {
      this.recorte = null; this.vitrine.style.clipPath = '';
      if (this.fundoDaJanela) this.fundoDaJanela.hidden = true;
      this._pede();
      return;
    }
    const e = ENQUADRAMENTOS[qual];
    if (!e) throw new Error('mascote: não conheço o enquadramento ' + qual);
    const antes = this.recorte;
    this.recorte = { qual, ...e, tamanho, redondo, x: antes ? antes.x : this.x, y: antes ? antes.y : this.y };
    this.largura = L_QUADRO * tamanho / e.lado;
    if (!this.fundoDaJanela) {
      this.fundoDaJanela = document.createElement('div');
      this.fundoDaJanela.className = 'mascote-janela';
      Object.assign(this.fundoDaJanela.style, { position: 'absolute', left: '0', top: '0' });
      this.moldura.insertBefore(this.fundoDaJanela, this.vitrine);
    }
    this.fundoDaJanela.hidden = !fundo;
    this.fundoDaJanela.dataset.forma = redondo ? 'redonda' : 'cantos';
    this.fundoDaJanela.dataset.qual = qual;
    if (this.pronto) this._mede();
    this._pede();
  }
  /** Põe a janela no lugar: leva o corpo para trás dela e recorta a vitrine. Chamado a cada desenho. */
  _poeRecorte() {
    const j = this.recorte, k = this.largura / L_QUADRO, r = j.tamanho / 2;
    let fx = j.cx, fy = j.cy;
    if (j.segue) { const e = this._doQuadro('olho'); [fx, fy] = this._comCabeca(e[0], e[1]); }
    this.x = j.x - this.lado * (fx - ANCORA_X) * k;
    this.y = j.y - (fy - this.pes) * k;
    this.vitrine.style.clipPath = j.redondo
      ? `circle(${r}px at ${j.x}px ${j.y}px)`
      : `inset(${j.y - r}px calc(100% - ${j.x + r}px) calc(100% - ${j.y + r}px) ${j.x - r}px round ${r * 0.44}px)`;
    const f = this.fundoDaJanela;
    if (f && !f.hidden) Object.assign(f.style, { width: j.tamanho + 'px', height: j.tamanho + 'px', transform: `translate(${j.x - r}px, ${j.y - r}px)`, opacity: this.opacidade });
  }

  /** Um ponto do quadro (px do vídeo) em px do palco. */
  noPalco(fx, fy) {
    const k = this.largura / L_QUADRO;
    return [this.x + this.lado * (fx - ANCORA_X + this.molaLado.x * (this.pes - fy) / ALTURA_DO_BALANCO) * k, this.y + (fy - this.pes) * k - this.molaSobe.x * Math.max(k, PISO_DO_PULO)];
  }
  _laco() { return this.passagem > 0.5 ? 'andar' : 'parado'; }
  _doQuadro(campo) {
    const nome = this._laco();
    const lista = this.dados[nome][campo];
    const q = ((Math.round(this.quadro[nome]) % lista.length) + lista.length) % lista.length;
    return lista[q];
  }
  /** Onde a cabeça está neste quadro do vídeo: [a, b, tx, ty], em relação ao primeiro quadro do laço parado. */
  _cabecaDoQuadro() {
    const de = (nome) => {
      const lista = this.dados[nome].cabeca;
      if (!lista) return [1, 0, 0, 0];
      return lista[((Math.round(this.quadro[nome]) % lista.length) + lista.length) % lista.length];
    };
    if (this.passagem <= 0.001) return de('parado');
    if (this.passagem >= 0.999) return de('andar');
    const a = de('parado'), b = de('andar'), t = this.passagem;
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  /** Um ponto da cabeça no vídeo (px do quadro) levado para onde a marionete pôs a cabeça. */
  _comCabeca(fx, fy) {
    if (!this.temBoneco) return [fx, fy];
    const [a, b, tx, ty] = this._cabecaDoQuadro(), n = a * a + b * b;
    const dx = fx - tx, dy = fy - ty;
    let hx = (a * dx + b * dy) / n, hy = (a * dy - b * dx) / n;                 // nas medidas da cabeça
    const [px, py] = this.boneco.pivo_da_cabeca, ang = this.ctl.cabeca.x * GRAU;
    const s = Math.sin(ang), k = Math.cos(ang), rx = hx - px, ry = hy - py;
    hx = px + k * rx - s * ry + this.ctl.avanca.x; hy = py + s * rx + k * ry - this.ctl.sobe.x;
    return [a * hx - b * hy + tx, b * hx + a * hy + ty];
  }
  ondeOlho() { const e = this._doQuadro('olho'); return this.noPalco(...this._comCabeca(e[0], e[1])); }
  ondeBoca() { const b = this._doQuadro('boca'); return this.noPalco(...this._comCabeca(b[0], b[1])); }
  /** A ponta do capacete e a mão erguida, no palco: para pôr um balão de fala ou saber para onde ele aponta. */
  ondeTopo() { return this.noPalco(...this._comCabeca(845, 17)); }
  ondeMao() { return this.noPalco(955, 430 - 2.4 * this.ctl.ombro.x); }
  /** O retângulo do corpo no palco (sem a sombra), para saber se o ponteiro está em cima dele. */
  caixa() {
    if (this.recorte) { const j = this.recorte, r = j.tamanho / 2; return { x: j.x - r, y: j.y - r, w: j.tamanho, h: j.tamanho }; }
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
    this.confere(vez);                       // um roteiro vencido não troca a cor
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
  /**
   * O olhar de quem espera: fica para a frente e, a cada 2 a 8 s, dá uma olhada curta para um lado e volta.
   * Com `desvia`, começa pela olhada: é como ele larga o olhar do aluno depois de responder.
   */
  olhaEspera(desvia = false) { this.modoOlhar = 'espera'; this.olho.fora = !desvia; this.olho.decide = 0; this._pede(); }
  /** Volta ao olhar de espera que a cena escolheu em olharDeEspera ('cursor', 'livre' ou 'frente'); sem escolha, a espera viva. */
  olhaDeEspera() {
    const q = this.olharDeEspera;
    if (q === 'cursor') this.olhaCursor(2 + 6 * Math.random()); else if (q === 'livre') this.olhaLivre(); else if (q === 'frente') this.olhaFrente(); else this.olhaEspera();
  }
  /** Até que distância do olho (px do palco) ele segue o ponteiro: perto dele, não a tela inteira. */
  raioDoOlhar() { return this.areaDoOlhar || 1.5 * (this.recorte ? Math.max(160, 2 * this.recorte.tamanho) : this.largura); }
  /** O ponteiro está perto e se mexeu há pouco? Depois de 7 s seguidos sendo seguido, ele desiste até o ponteiro parar ou sair. */
  _ponteiroPerto(agora) {
    if (!this.ponteiroXY || agora - this.ponteiroQuando >= 2600 * this.camera) { this._segueDesde = 0; return null; }
    const [ex, ey] = this.ondeOlho(), d = Math.hypot(this.ponteiroXY[0] - ex, this.ponteiroXY[1] - ey);
    if (d >= this.raioDoOlhar()) { this._segueDesde = 0; return null; }
    if (!this._segueDesde) this._segueDesde = agora;
    if (agora - this._segueDesde > 7000 * this.camera) return null;
    return d;
  }
  olhaParado() { this.modoOlhar = 'parado'; }
  /** Vira o olho para um lado fixo: `lados` de -1 (para trás) a 1 (para a frente), `cima` de -1 (para cima) a 1 (para baixo). */
  olhaLado(lados, cima) { this.modoOlhar = 'angulo'; this.anguloOlhar = [0.62 * Math.max(-1, Math.min(1, lados)), 0.5 * Math.max(-1, Math.min(1, cima))]; this.olho.decide = 0; this._pede(); }
  /**
   * Lê uma linha da tela, de (x0, y) a (x1, y): o olho anda em paradas e saltos, com uma voltinha no meio,
   * como quem lê. Serve para ele acompanhar o título de um cartão ou a primeira linha da correção.
   */
  async le(x0, y, x1, { vez, paradas = 5, parada = 240 } = {}) {
    this.confere(vez);
    if (this.discreto) { this.olhaPara((x0 + x1) / 2, y); return; }
    // a voltinha de quem relê cai no meio da linha, nunca na última parada: a leitura termina sempre em x1
    const passo = (x1 - x0) / Math.max(1, paradas - 1), volta = paradas >= 4 ? Math.min(paradas - 2, Math.round(paradas * 0.6)) : -1;
    for (let i = 0; i < paradas; i++) {
      this.olhaPara(x0 + passo * i, y);
      await this.espera(parada, vez);
      if (i === volta) { this.olhaPara(x0 + passo * (i - 0.6), y); await this.espera(parada * 0.8, vez); }
    }
    this.olhaPara(x1, y);
  }
  /* A pálpebra (0 aberta, 1 fechada). Cada vez que alguém a põe num valor, passa a ser o dono dela: uma
     piscada antiga, ainda no meio, para de escrever. `_olhoFechado` marca o olho fechado de propósito: fechaOlho
     liga, abreOlho desliga (e também quem põe a pálpebra à mão, como as cenas fazem ao recomeçar), e enquanto
     vale a piscada sozinha não começa. */
  get pisca() { return this._pisca; }
  set pisca(v) { this._pisca = v; this._piscaVez = (this._piscaVez || 0) + 1; this._olhoFechado = false; }
  async abreOlho(ms = 170, vez) { this.confere(vez); this._olhoFechado = false; const meu = ++this._piscaVez; await this.anima(this._pisca, 0, this.discreto ? 0 : ms, curva.sai, v => { if (this._piscaVez === meu) this._pisca = v; }, vez); }
  async fechaOlho(ms = 130, vez) { this.confere(vez); this._olhoFechado = true; const meu = ++this._piscaVez; await this.anima(this._pisca, 1, this.discreto ? 0 : ms, curva.vai, v => { if (this._piscaVez === meu) this._pisca = v; }, vez); }
  async piscada(vez) {
    this.confere(vez);
    if (this._pisca > 0.5 || this.discreto || this._olhoFechado) return;   // de olho fechado de propósito (dormindo), não pisca
    const meu = ++this._piscaVez, dona = () => this._piscaVez === meu;
    try {
      await this.anima(0, 1, 80, curva.vai, v => { if (dona()) this._pisca = v; }, vez);      // fecha depressa
      await this.espera(40, vez);                                                             // um instante fechada
      await this.anima(1, 0, 140, curva.sai, v => { if (dona()) this._pisca = v; }, vez);     // abre mais devagar: 260 ms no total
    } finally {
      if (dona() && this._pisca !== 0) { this._pisca = 0; this._pede(); }   // cancelada no meio: o olho não fica fechado
    }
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
    if (this.modoOlhar === 'cursor' && agora > this.cursorAte) { if (this.vivo || this.piscaSozinho) this.olhaEspera(true); else this.modoOlhar = 'frente'; }
    // no modo discreto o olho não segue o ponteiro nem passeia; um olhar mandado pela cena vale como pose, num salto só
    if (this.modoOlhar === 'frente' || (this.discreto && this.modoOlhar !== 'ponto' && this.modoOlhar !== 'angulo')) quer = [0, 0];
    else if (this.modoOlhar === 'ponto') quer = this._anguloPara(this.pontoOlhar[0], this.pontoOlhar[1]);
    else if (this.modoOlhar === 'angulo') quer = this.anguloOlhar;
    else if (this.modoOlhar === 'cursor') {
      // segue o ponteiro só perto dele (raioDoOlhar) e por até 7 s seguidos; com o ponteiro em cima do olho ele
      // encara o aluno em vez de tremer; se o ponteiro para, sai de perto ou insiste, o olho volta para a frente
      quer = [0, 0];
      const d = this._ponteiroPerto(agora);
      if (d !== null && d > 16 + 46 * this.largura / L_QUADRO) quer = this._anguloPara(this.ponteiroXY[0], this.ponteiroXY[1]);
    } else if (this.modoOlhar === 'livre') {
      // o olho solto do camaleão que varre o lugar: um salto, uma parada de 0,3 a 2,3 s, outro salto
      if (agora >= o.decide) { quer = [(Math.random() * 2 - 1) * 0.58, (Math.random() * 2 - 1) * 0.34]; pausa = Math.random() < 0.4 ? [300, 600] : [1100, 2300]; }
    } else if (this.modoOlhar === 'espera') {
      // parado vivo: olha para a frente e, a cada 2 a 8 s, dá uma olhada curta para um lado e volta
      if (agora >= o.decide) {
        if (o.fora) { quer = [0, 0]; pausa = [2000, 8000]; } else {
          // a olhada tem piso (0,30 a 0,58 para um dos lados): menor que isso não se vê no tamanho do site e,
          // perto do centro, o salto nem acontecia e a espera dobrava
          const a = 0.3 + Math.random() * 0.28, s = Math.random() < 0.5 ? -1 : 1;
          quer = [s * a, (Math.random() * 2 - 1) * 0.26]; pausa = [380, 760];
        }
        o.fora = !o.fora;
      }
    }
    if (quer && agora >= o.decide) {
      const dist = Math.hypot(quer[0] - o.para[0], quer[1] - o.para[1]);
      if (dist > 0.05) {                                  // salto: rápido, e depois uma pausa
        o.de = [o.lados, o.cima]; o.para = quer; o.t0 = agora;
        o.ms = this.discreto ? 1 : (70 + 60 * Math.min(1, dist / 0.8)) * this.camera;
        // no modo discreto não há pausa depois do salto: se o corpo muda de lugar logo em seguida, o olhar mandado
        // pela cena se refaz no próximo desenho em vez de ficar no ângulo do lugar antigo
        o.decide = agora + o.ms + (this.discreto ? 0 : (pausa[0] + Math.random() * (pausa[1] - pausa[0])) * this.camera);
      } else if (this.modoOlhar === 'livre') o.decide = agora + 200;
      else if (this.modoOlhar === 'espera') o.decide = agora + (pausa[0] + Math.random() * (pausa[1] - pausa[0])) * this.camera;
    }
    const t = Math.min(1, (agora - o.t0) / o.ms);
    const e = curva.estalo(t);
    o.lados = o.de[0] + (o.para[0] - o.de[0]) * e;
    o.cima = o.de[1] + (o.para[1] - o.de[1]) * e;
    // no modo discreto o olho não passeia nem segue o ponteiro: não há por que redesenhar a mesma imagem a cada quadro
    let vivo = t < 1 || (!this.discreto && (this.modoOlhar === 'livre' || this.modoOlhar === 'cursor' || this.modoOlhar === 'espera'));
    // de olho fechado de propósito (fechaOlho) não há piscada sozinha: ela tomaria a pálpebra e reabriria o olho
    if (this.piscaSozinho && !this.discreto && !this._olhoFechado && this.pisca < 0.01 && agora >= this.proximaPiscada) {
      this.proximaPiscada = agora + (3300 + Math.random() * 1700) * this.camera;      // de 12 a 18 piscadas por minuto
      this.piscada(this.vez).catch(() => {});
    }
    if (this.piscaSozinho && !this.discreto) vivo = true;
    return vivo;
  }

  // ---------- rosto e gestos ----------
  /**
   * O rosto de base. `qual` é o nome de uma expressão (ver EXPRESSOES) ou um objeto com os controles que mudam.
   * As molas levam o rosto até lá; os gestos somam por cima e, quando acabam, o rosto volta para a expressão.
   */
  expressao(qual) {
    const e = typeof qual === 'string' ? EXPRESSOES[qual] : qual;
    if (!e) throw new Error('mascote: não conheço a expressão ' + qual);
    this.nomeDaExpressao = typeof qual === 'string' ? qual : 'à mão';
    this.rosto = { ...ROSTO_DO_VIDEO, ...e };
    this._pede();
  }
  /** Leva todos os controles ao lugar na hora, sem mola (para fotos e para o modo discreto). */
  assenta() {
    for (const nome in this.ctl) { const m = this.ctl[nome], d = CONTROLES[nome]; m.alvo = Math.max(d.de, Math.min(d.ate, this.rosto[nome] + (this.doGesto[nome] || 0))); m.x = m.alvo; m.v = 0; }
    for (const m of [this.molaAltura, this.molaSobe, this.molaInclina, this.molaLado, this.molaLupa]) { m.x = m.alvo; m.v = 0; }
    this._pede();
  }

  /**
   * Toca um gesto da lista GESTOS (gestos.js). Um gesto novo toma o lugar do que estiver tocando.
   * `forca` aumenta ou diminui o tamanho do movimento. No modo discreto não há gesto.
   */
  async gesto(nome, { vez, forca = 1, forcaDoRosto = forca, calado = false } = {}) {
    const g = GESTOS[nome];
    if (!g) throw new Error('mascote: não conheço o gesto ' + nome);
    this.confere(vez);                       // um roteiro vencido não derruba o gesto do roteiro novo
    if (this.semGl || this.discreto || !this.temBoneco) return;
    const meu = this._gestoVez = (this._gestoVez || 0) + 1;
    const meuAinda = () => this._gestoVez === meu;
    this.doGesto = {};
    this._soltaCorpo();
    this.tremor = null;
    this.gestoTocando = nome;
    if (this.aoGesto && !calado) this.aoGesto(nome);
    const molas = { altura: this.molaAltura, inclina: this.molaInclina, lado: this.molaLado };
    const neutro = { altura: 1, inclina: 0, lado: 0 };
    // todos os acontecimentos do gesto, em ordem de tempo
    const lista = [];
    for (const [ctl, pontos] of Object.entries(g.faixas || {})) for (const [t, valor, rampa] of pontos) lista.push({ t, ctl, valor: valor * (ROSTO_DO_GESTO.has(ctl) ? forcaDoRosto : forca), rampa: rampa || 0 });
    for (const [parte, pontos] of Object.entries(g.corpo || {})) for (const [t, valor, rampa] of pontos) lista.push({ t, corpo: parte, valor, rampa: rampa || 0 });
    for (const [t, onde] of g.olho || []) lista.push({ t, olho: onde });
    for (const t of g.pisca || []) lista.push({ t, pisca: true });
    for (const t of g.luz || []) lista.push({ t, luz: true });
    for (const tr of g.treme || []) lista.push({ t: tr.de || 0, treme: tr });
    lista.sort((a, b) => a.t - b.t);
    // o relógio é o do começo do gesto: se a máquina atrasa um quadro, o acontecimento seguinte não atrasa junto
    const inicio = performance.now();
    const ate = async t => { const falta = t - (performance.now() - inicio) / this.camera; if (falta > 0) await this.espera(falta, vez); else this.confere(vez); };
    let inteiro = false;
    try {
      for (const a of lista) {
        await ate(a.t);
        if (!meuAinda()) return;
        if (a.ctl) {
          if (a.rampa > 0) this.anima(this.doGesto[a.ctl] || 0, a.valor, a.rampa, curva.vai, v => { if (meuAinda()) this.doGesto[a.ctl] = v; }, vez).catch(() => {});
          else this.doGesto[a.ctl] = a.valor;
        } else if (a.corpo === 'pulo') this.quica(a.valor * forca);
        else if (a.corpo) {
          const mola = molas[a.corpo], para = neutro[a.corpo] + (a.valor - neutro[a.corpo]) * forca;
          if (a.rampa > 0) this.anima(mola.alvo, para, a.rampa, curva.vai, v => { if (meuAinda()) mola.alvo = v; }, vez).catch(() => {});
          else mola.alvo = para;
        } else if (a.olho) this._olhaPorNome(a.olho);
        else if (a.pisca) this.piscada(vez).catch(() => {});
        else if (a.luz) this.pulso({ vez }).catch(() => {});
        else if (a.treme) this.tremor = { ...a.treme, t0: performance.now(), forca };
        this._pede();
      }
      await ate(g.dura);
      inteiro = true;
    } finally {
      if (meuAinda()) {
        // um gesto com `fica` termina na pose e fica nela (aninhado para dormir) até o próximo gesto ou paraGesto()
        if (g.fica && inteiro) {
          // a pose final é gravada aqui, do último ponto de cada faixa e de cada parte do corpo: com a aba
          // escondida as rampas param no meio do caminho e a trava de baixo não as deixa chegar ao fim
          for (const a of lista) {
            if (a.ctl) this.doGesto[a.ctl] = a.valor;
            else if (a.corpo && a.corpo !== 'pulo') molas[a.corpo].alvo = neutro[a.corpo] + (a.valor - neutro[a.corpo]) * forca;
          }
        } else { this.doGesto = {}; this._soltaCorpo(); }
        this.tremor = null; this.gestoTocando = null; this._pede();
        this._gestoVez += 1;                 // uma rampa atrasada (aba escondida, quadro preso) não escreve depois do fim
      }
    }
  }
  _soltaCorpo() { this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this.molaLado.alvo = 0; }
  _olhaPorNome(onde) {
    if (Array.isArray(onde)) this.olhaLado(onde[0], onde[1]);
    else if (onde === 'aluno') this.olhaFrente();
    else if (onde === 'cima') this.olhaLado(-0.25, -1);
    else if (onde === 'baixo') this.olhaLado(0.5, 1);
    else if (onde === 'frente') this.olhaLado(1, 0.1);
    else if (onde === 'tras') this.olhaLado(-1, 0);
    else if (onde === 'alvo') { if (this.modoOlhar !== 'ponto') this.olhaLado(1, 0.1); }   // fica onde a cena mandou olhar; sem alvo, olha para a frente
    else if (onde === 'mao') this.olhaLado(0.9, 0.95);
    else if (onde === 'livre') this.olhaDeEspera();
  }
  /** Para o gesto que estiver tocando e devolve o corpo ao rosto de base. */
  paraGesto() { this._gestoVez = (this._gestoVez || 0) + 1; this.doGesto = {}; this._soltaCorpo(); this.tremor = null; this.gestoTocando = null; this._pede(); }

  /**
   * Mexe a boca como quem fala o texto: abre em cada sílaba, fecha entre as palavras e para nas vírgulas e nos
   * pontos; a cabeça marca o começo de cada frase. `aCadaPalavra(i)` avisa a hora de mostrar a palavra i.
   * Devolve quando a fala acaba. No modo discreto não há boca mexendo: avisa todas as palavras de uma vez.
   */
  async fala(texto, { vez, aCadaPalavra, silaba = 132, pressa } = {}) {
    this.confere(vez);
    const palavras = String(texto).split(/\s+/).filter(Boolean);
    const mostra = (i) => { if (aCadaPalavra) aCadaPalavra(i); };
    if (this.semGl || this.discreto || !this.temBoneco) { palavras.forEach((_, i) => mostra(i)); return; }
    const minha = this.falando = {};
    const minhaAinda = () => this.falando === minha;
    // o relógio da fala é um só: guarda a hora de tela em que cada trecho acaba, e uma espera que atrasa não empurra
    // as seguintes. Cada trecho entra na velocidade da câmera daquele instante: trocar a câmera no meio não mexe no que já passou
    let alvo = performance.now();
    const ate = (ms) => { alvo += ms * this.camera; return this.espera(Math.max(0, alvo - performance.now()) / this.camera, vez); };
    try {
      let comeco = true;
      for (let i = 0; i < palavras.length; i++) {
        if (!minhaAinda()) return;                 // calada no meio: não anuncia mais palavra nem mexe no rosto
        const p = palavras[i];
        const silabas = Math.max(1, (p.match(/[aeiouáéíóúâêôãõàü]+/gi) || []).length);
        if (pressa && pressa()) { for (let j = i; j < palavras.length; j++) mostra(j); break; }   // o aluno pediu o texto inteiro
        mostra(i);
        if (comeco) { this.voz.cabeca = 2.4; this.voz.sobrancelha = 1.6; comeco = false; }
        for (let s = 0; s < silabas; s++) {
          if (!minhaAinda()) return;
          this.voz.boca = 0.82 + Math.random() * 0.4 - this.rosto.boca;   // aberta: perto da boca do vídeo, um pouco mais ou um pouco menos
          await ate(silaba * 0.52);
          if (!minhaAinda()) return;
          this.voz.boca = 0.14 + Math.random() * 0.14 - this.rosto.boca;  // quase fechada
          this.voz.cabeca = 0; this.voz.sobrancelha = 0;
          await ate(silaba * 0.48);
        }
        if (!minhaAinda()) return;
        const fim = /[.!?…]$/.test(p), pausa = /[,;:]$/.test(p);
        if (fim || pausa) { this.voz.boca = 0.2 - this.rosto.boca; await ate(fim ? 300 : 170); comeco = fim; }
      }
    } finally {
      if (minhaAinda()) { this.voz = {}; this.falando = null; this._pede(); }
    }
  }
  /** Para a fala no meio. */
  cala() { this.falando = null; this.voz = {}; this._pede(); }

  /**
   * Fala com balão: o texto aparece palavra por palavra enquanto a boca mexe, fica o tempo de ler e some.
   * O balão é um elemento do palco (classe `mascote-balao`), anunciado por leitores de tela. `fica` é o tempo
   * na tela depois da última palavra; por padrão, 1 s mais 0,08 s por letra, no mínimo 3 s, e o relógio para
   * enquanto o ponteiro está em cima do balão. Clicar no balão mostra o texto inteiro (com o foco nele, Enter ou
   * Espaço fazem o mesmo). `gesto` toca junto.
   * `onde`: 'cima' (em cima da cabeça, puxado para a frente), 'costas' (em cima, puxado para trás) ou 'frente'
   * (na frente do focinho; com janela de busto, ao lado dela). Se não couber acima do teto (a borda do palco
   * ou `tetoDoBalao`), sai de cima: vai para a frente do focinho ou para o lado da janela. `largura` estreita
   * o balão (px).
   * No modo discreto o balão aparece inteiro, sem a boca mexer. `calado: true` faz o mesmo em qualquer modo
   * (o texto entra inteiro e a boca não mexe). `aoFimDaFala` é chamado uma vez, quando o texto terminou de
   * entrar e a boca parou: dali em diante só o balão continua na tela, pelo tempo de leitura.
   */
  async diz(texto, { vez, fica, gesto, onde = 'cima', largura, aoFimDaFala, calado = false } = {}) {
    this.confere(vez);                       // um roteiro vencido não põe balão na tela
    const palavras = String(texto).split(/\s+/).filter(Boolean);
    const b = this._balao || (this._balao = this._criaBalao());
    const minha = this._balaoVez = (this._balaoVez || 0) + 1;
    b.texto.textContent = '';
    const partes = palavras.map((p, i) => { const s = document.createElement('span'); s.textContent = p + (i < palavras.length - 1 ? ' ' : ''); s.className = 'mascote-balao-palavra'; b.texto.appendChild(s); return s; });
    b.caixa.setAttribute('aria-label', String(texto));
    b.onde = onde;
    b.caixa.style.maxWidth = largura ? largura + 'px' : '';
    b.caixa.hidden = false;
    this._poeBalao();
    b.caixa.dataset.aberto = 'sim';
    let inteiro = false;
    b.caixa.onclick = () => { inteiro = true; };
    try {
      if (gesto) this.gesto(gesto, { vez }).catch(() => {});
      if (calado) { this.cala(); partes.forEach(el => { el.dataset.dita = 'sim'; }); }   // cala também uma fala anterior que ainda estivesse mexendo a boca
      else await this.fala(texto, { vez, pressa: () => inteiro, aCadaPalavra: i => { partes[i].dataset.dita = 'sim'; } });
      if (aoFimDaFala && this._balaoVez === minha) aoFimDaFala();
      // tempo para ler: 1 s mais 0,08 s por letra, no mínimo 3 s, contado só com o texto inteiro à vista;
      // o relógio para enquanto o ponteiro está em cima do balão ou o foco do teclado está nele
      let resta = fica === undefined ? Math.max(3000, 1000 + 80 * String(texto).length) : fica;
      // fechado antes da hora (fechaBalao, ou outro balão por cima), a espera termina ali
      while (resta > 0 && this._balaoVez === minha) { const passo = Math.min(100, resta); await this.espera(passo, vez); if (!b.caixa.matches(':hover, :focus-visible')) resta -= passo; }
    } finally {
      if (this._balaoVez === minha) { this._largaFocoDoBalao(); b.caixa.dataset.aberto = 'nao'; setTimeout(() => { if (this._balaoVez === minha) b.caixa.hidden = true; }, 240); }
    }
  }
  /** Tira o balão da tela na hora. */
  fechaBalao() { this._balaoVez = (this._balaoVez || 0) + 1; if (this._balao) { this._largaFocoDoBalao(); this._balao.caixa.dataset.aberto = 'nao'; this._balao.caixa.hidden = true; } this.cala(); }
  /** O balão vai sair com o foco do teclado nele: avisa a página (`aoFecharBalaoComFoco`), para o foco não ficar solto. */
  _largaFocoDoBalao() {
    if (!this._balao || !this._balao.caixa.contains(document.activeElement)) return;
    const antes = this._focoAntesDoBalao;
    if (antes && antes.isConnected && antes.getAttribute('aria-disabled') !== 'true') antes.focus({ preventScroll: true });
    else if (this.aoFecharBalaoComFoco) this.aoFecharBalaoComFoco();
  }
  _criaBalao() {
    const caixa = document.createElement('div');
    caixa.className = 'mascote-balao'; caixa.hidden = true;
    caixa.setAttribute('role', 'status'); caixa.setAttribute('aria-live', 'polite');
    // o teclado também chega ao balão: com o foco nele, Enter ou Espaço valem o clique (mostra o texto inteiro)
    caixa.tabIndex = 0;
    caixa.addEventListener('focus', e => { if (e.relatedTarget) this._focoAntesDoBalao = e.relatedTarget; });
    caixa.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); caixa.click(); } });
    const texto = document.createElement('p'); texto.className = 'mascote-balao-texto'; texto.setAttribute('aria-hidden', 'true');
    const bico = document.createElement('span'); bico.className = 'mascote-balao-bico'; bico.setAttribute('aria-hidden', 'true');
    caixa.append(texto, bico);
    this.palco.appendChild(caixa);
    return { caixa, texto, bico, onde: 'cima' };
  }
  /** Põe o balão perto da cabeça, do lado para onde ele olha, sem sair do palco, sem passar do teto e sem cobrir o rosto. */
  _poeBalao() {
    const b = this._balao;
    if (!b || b.caixa.hidden) return;
    const k = this.largura / L_QUADRO;
    const [tx, ty] = this.ondeTopo(), [bx, by] = this.ondeBoca();
    const larg = b.caixa.offsetWidth, alt = b.caixa.offsetHeight;
    const lp = this.palco.clientWidth || 1e9, ap = this.palco.clientHeight || 1e9;
    // o teto do balão: a borda do palco ou, quando a cena avisa (tetoDoBalao), o que há no alto da tela (a busca do site)
    const teto = this.tetoDoBalao ?? 8;
    let x, y, bico;
    if (this.recorte) {                              // ao lado da janela, do lado para onde ele olha (ou em cima dela)
      const j = this.recorte, r = j.tamanho / 2;
      // ao lado da janela: na frente, ou atrás com 'costas'; se não couber, do outro lado
      const poeAoLado = l => { x = l > 0 ? j.x + r + 17 : j.x - r - 17 - larg; bico = l > 0 ? 'esquerda' : 'direita'; };
      const aoLado = lado => { poeAoLado(lado); if (x < 8 || x + larg > lp - 8) poeAoLado(-lado); y = j.y - alt / 2; };
      if (b.onde === 'cima') {
        x = j.x - (this.lado > 0 ? larg * 0.24 : larg * 0.76); y = j.y - r - alt - 15; bico = 'baixo';
        if (y < teto) aoLado(this.lado);             // não cabe em cima: vai para o lado, senão cobriria a própria janela
      } else aoLado(b.onde === 'costas' ? -this.lado : this.lado);
      x = Math.max(8, Math.min(lp - larg - 8, x)); y = Math.max(teto, Math.min(ap - alt - 8, y));
      if (b.x !== x || b.y !== y || b.bicoEm !== bico) {
        b.x = x; b.y = y; b.bicoEm = bico;
        b.caixa.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        b.caixa.dataset.bico = bico;
        b.bico.style.setProperty('--onde', (bico === 'baixo' ? Math.max(18, Math.min(larg - 18, j.x - x)) : Math.max(14, Math.min(alt - 14, j.y - y))) + 'px');
      }
      return;
    }
    // na frente do focinho, na altura do olho
    const naFrente = () => { x = this.lado > 0 ? bx + 150 * k : bx - 150 * k - larg; y = by - alt * 0.7; bico = this.lado > 0 ? 'esquerda' : 'direita'; };
    // em cima da cabeça, puxado para a frente (ou para as costas, com `onde: 'costas'`)
    const emCima = () => { const para = b.onde === 'costas' ? -this.lado : this.lado; x = tx + para * 60 * k - (para > 0 ? larg * 0.28 : larg * 0.72); y = ty - alt - 18 * k - 10; bico = 'baixo'; };
    // atrás da cabeça, por cima das costas: o último recurso, que cobre o corpo mas nunca o rosto
    const atras = () => { x = this.lado > 0 ? tx - 70 * k - larg : tx + 70 * k; y = by - alt * 0.7; bico = this.lado > 0 ? 'direita' : 'esquerda'; };
    const cabeDeLado = () => x >= 8 && x + larg <= lp - 8;
    // em cima da cabeça ele cabe abaixo do teto ou, faltando até 12 px, descendo até o teto, desde que o pé do
    // balão continue acima da crista (2 px de folga); mais que isso, sai de cima
    const cabeEmCima = () => { if (y >= teto) return true; if (teto - y <= 12 && teto + alt <= ty - 2) { y = teto; return true; } return false; };
    if (b.onde === 'frente') { naFrente(); if (!cabeDeLado()) { emCima(); if (!cabeEmCima()) atras(); } }
    else { emCima(); if (!cabeEmCima()) { naFrente(); if (!cabeDeLado()) atras(); } }
    x = Math.max(8, Math.min(lp - larg - 8, x)); y = Math.max(teto, Math.min(ap - alt - 8, y));
    if (b.x !== x || b.y !== y || b.bicoEm !== bico) {
      b.x = x; b.y = y; b.bicoEm = bico;
      b.caixa.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      b.caixa.dataset.bico = bico;
      const px = bico === 'baixo' ? Math.max(18, Math.min(larg - 18, tx + this.lado * 70 * k - x)) : Math.max(14, Math.min(alt - 14, by - 26 * k - y));
      b.bico.style.setProperty('--onde', px + 'px');
    }
  }

  /**
   * Liga ou desliga a vida de quem espera: de tempos em tempos ele faz sozinho um trejeito pequeno (olha em
   * volta, enrola a cauda, balança como folha; nunca um gesto social, que só vale como resposta), e a ponta
   * da cauda nunca fica dura. Nada disso toca por cima de
   * um gesto pedido, da fala ou do andar. É para tela leve (Início, capa da matéria, menu): ao lado de conteúdo
   * de estudo ele não faz trejeito nenhum e vira imagem parada (ver descansa).
   */
  defineVida(sim) {
    const agora = performance.now();
    this.vivo = !!sim;
    this.vidaDesde = agora;                       // a tela começou agora: os primeiros 30 s são os mais animados
    this.brincouEm = -1e9;
    this.proximaVida = agora + (5000 + Math.random() * 3000) * this.camera;
    if (!sim) this.vida = {};
    this._pede();
  }
  /** O aluno brincou com ele (clicou nele, achou onde estava): por mais 30 s voltam os trejeitos curtos. */
  brincou() {
    const agora = performance.now();
    this.brincouEm = agora;
    if (this.vivo) this.proximaVida = Math.min(this.proximaVida, agora + (5000 + Math.random() * 5000) * this.camera);
  }
  /** A cabeça acompanha o ponteiro junto com o olho (quando o olho está seguindo o ponteiro). */
  defineCabecaNoPonteiro(sim) { this.cabecaNoPonteiro = !!sim; if (!sim) { this.vida.cabeca = 0; this.vida.avanca = 0; } this._pede(); }
  _vidaPasso(agora) {
    if (this.discreto || this.semGl || !this.temBoneco) return false;
    let vivo = false;
    // a cabeça vai atrás do ponteiro: para cima e para baixo, e um pouco para a frente
    if (this.cabecaNoPonteiro && this.modoOlhar === 'cursor' && !this.gestoTocando && this._ponteiroPerto(agora) !== null) {
      const [ex, ey] = this.ondeOlho(), k = this.largura / L_QUADRO;
      this.vida.cabeca = 5.5 * Math.tanh((this.ponteiroXY[1] - ey) / (200 + 220 * k));
      this.vida.avanca = 7 * Math.tanh((this.ponteiroXY[0] - ex) * this.lado / (260 + 320 * k));
      vivo = true;
    } else if (this.vida.cabeca || this.vida.avanca) { this.vida.cabeca = 0; this.vida.avanca = 0; }
    if (!this.vivo) return vivo;
    // a ponta da cauda respira: um vai e vem lento e pequeno, que nunca para
    const s = agora / 1000 / this.camera;
    // com o balão na tela, cauda e braço ficam quietos: só uma coisa importante acontece por vez
    const balao = !!(this._balao && !this._balao.caixa.hidden);
    const quieto = this.andando || this.gestoTocando || this.falando || balao ? 0 : 1;
    this.vida.caracol = quieto * (5.5 * Math.sin(s * 1.9) + 2.5 * Math.sin(s * 3.1 + 1));
    this.vida.cauda = quieto * (1.1 + 1.1 * Math.sin(s * 1.3 + 0.6));
    // a mão erguida também: parada no ar ela parece ameaça (é sinal de defesa no bicho de verdade)
    this.vida.pulso = quieto * (4.5 * Math.sin(s * 1.55 + 2.0) + 2.0 * Math.sin(s * 2.7));
    this.vida.ombro = quieto * (1.4 * Math.sin(s * 1.05 + 0.4));
    // trejeito de espera só depois de 4 s de sossego: nunca no meio de um roteiro, de uma troca de cor, da língua,
    // da fala ou da camuflagem, nem colado no fim de um deles
    const ocupado = this.roteiros > 0 || this.andando || this.gestoTocando || this.falando || balao || this.descansando
      || this.onda || this.bote.avanca || this.opacidade < 1 || this.vy.camuflado || this.vy.fundo;
    if (ocupado) { this.proximaVida = Math.max(this.proximaVida, agora + 4000 * this.camera); return true; }
    if (this.pisca > 0.5) { this.proximaVida = Math.max(this.proximaVida, agora + 400 * this.camera); return true; }   // nem no meio de uma piscada
    if (agora < this.proximaVida) return true;
    // pausa viva em dois ritmos. Nos primeiros 30 s da tela, e por 30 s depois de o aluno brincar com ele, um
    // trejeito curto (menos de 1 s) a cada 5 a 10 s; depois, só um maior (1 a 2 s) a cada 15 a 30 s. Entre um e
    // outro ele respira, pisca e dá uma olhada. Nunca o mesmo trejeito duas vezes seguidas.
    const animado = agora - Math.max(this.vidaDesde || 0, this.brincouEm || 0) < 30000 * this.camera;
    this.proximaVida = agora + (animado ? 5000 + Math.random() * 5000 : 15000 + Math.random() * 15000) * this.camera;
    // na janela do busto ou do olho só aparecem cabeça e olho: trejeito só de cauda não entra no sorteio
    const nome = gestoDeEspera(Math.random(), { curtos: animado, menos: this.ultimoDeEspera, soCabeca: !!this.recorte });
    this.ultimoDeEspera = nome;
    if (nome) this.gesto(nome, { vez: this.vez }).catch(() => {});
    return true;
  }

  // ---------- corpo ----------
  /** O laço parado para (nada mais se mexe sozinho) ou volta a respirar. */
  descansa() { this.descansando = true; if (this.video) this.video.parado.pause(); this.piscaSozinho = false; if (this.modoOlhar === 'livre' || this.modoOlhar === 'cursor' || this.modoOlhar === 'espera') this.olhaParado(); }
  acorda() {
    this.descansando = false;
    if (this.video && !this.discreto && !this.andando && !this.desligado) this.video.parado.play().catch(() => {});
    this._pede();
  }
  /** Desligado: nada toca e nada é desenhado (é a terceira posição do botão do aluno). */
  defineDesligado(sim) {
    this.desligado = !!sim;
    if (this.desligado) {
      this.paraGesto(); this.vivo = false; this.vida = {}; this.piscaSozinho = false;
      if (this.video) for (const vd of Object.values(this.video)) vd.pause();
      if (this._pedido) { cancelAnimationFrame(this._pedido); this._pedido = 0; }
    } else this.acorda();
  }
  defineDiscreto(sim) {
    this.discreto = !!sim;
    if (this.discreto) { this.paraGesto(); this.vida = {}; this.voz = {}; this.bote = {}; }
    if (!this.video) return;
    if (this.discreto) { this.video.parado.pause(); this.video.andar.pause(); this.passagem = 0; this.andando = null; } else if (!this.descansando && !this.desligado) this.video.parado.play().catch(() => {});
    this._pede();
  }
  /** Um pulinho no lugar: achata, estica e pousa. */
  quica(forca = 1) { if (this.discreto) return; this.molaAltura.v -= 2.4 * forca; this.molaSobe.v += 260 * forca; this._pede(); }
  /** Encolhe um instante (preparo antes de um gesto). */
  async encolhe(ms = 150, vez) {
    this.confere(vez);
    if (this.discreto) return;
    this.molaAltura.alvo = 0.955; this.molaInclina.alvo = -1.6; this._pede();
    try { await this.espera(ms, vez); }
    finally { this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this._pede(); }   // cancelado no meio, o corpo volta
  }

  /**
   * Anda `ciclos` ciclos inteiros do laço (cada ciclo são dois passos) para o lado em que está virado.
   * O lugar dele na tela segue o quadro do vídeo, então os pés não escorregam. `ritmo` acelera o laço.
   */
  async anda(ciclos = 1, { ritmo = 1.7, vez } = {}) {
    const k = this.largura / L_QUADRO;
    const total = this.dados.andar.quadros * this.dados.avanco_por_quadro_px * k * ciclos;
    if (this.semGl || this.discreto) {                    // sem viagem: some, muda de lugar e volta
      try {
        await this.anima(this.opacidade, 0, 180, curva.vai, v => { this.opacidade = v; }, vez);
        this.x += this.lado * total;
        await this.anima(0, 1, 220, curva.vai, v => { this.opacidade = v; }, vez);
      } finally { this.opacidade = 1; this._pede(); }     // cancelado no meio, ele não fica invisível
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
  /** O caminho da língua é curto quando vai da boca até o ponto (x, y) do palco sem passar de uma largura dele. */
  linguaAlcanca(x, y) { const [bx, by] = this.ondeBoca(); return Math.hypot(x - bx, y - by) <= ALCANCE_DA_LINGUA * this.largura; }
  /**
   * Bote da língua até o ponto (x, y) do palco: prepara, dispara em 3 quadros, encosta e recolhe.
   * `aoTocar` é chamado no instante em que a ponta encosta. `fica` segura a ponta no lugar (para apontar).
   */
  async lingua(x, y, { aoTocar, fica = 0, vez } = {}) {
    this.confere(vez);
    if (this.semGl || this.discreto) { if (aoTocar) aoTocar(); return; }
    const k = this.largura / L_QUADRO;
    this.olhaPara(x, y);
    const desenha = (t, aperta = 0) => {
      const [bx, by] = this.ondeBoca();
      const tx = bx + (x - bx) * t, ty = by + (y - by) * t;
      const comp = Math.hypot(tx - bx, ty - by) || 1;
      const nx = -(ty - by) / comp, ny = (tx - bx) / comp;
      const barriga = Math.min(26, comp * 0.07) * (1 - t * 0.6);             // a língua pende um pouco no meio
      const mx = (bx + tx) / 2, my = (by + ty) / 2 + barriga;
      const kl = Math.max(k, PISO_DA_LINGUA);
      const g0 = 13 * kl, g1 = 8.5 * kl;                                       // meia grossura na boca e perto da ponta
      const d = `M ${bx + nx * g0} ${by + ny * g0} Q ${mx + nx * (g0 + g1) / 2} ${my + ny * (g0 + g1) / 2} ${tx + nx * g1} ${ty + ny * g1} ` +
                `L ${tx - nx * g1} ${ty - ny * g1} Q ${mx - nx * (g0 + g1) / 2} ${my - ny * (g0 + g1) / 2} ${bx - nx * g0} ${by - ny * g0} Z`;
      this.tiraLingua.setAttribute('d', d);
      const ang = Math.atan2(ty - by, tx - bx) * 180 / Math.PI;
      const rp = 19 * kl;
      this.pontaLingua.setAttribute('cx', tx); this.pontaLingua.setAttribute('cy', ty);
      this.pontaLingua.setAttribute('rx', rp * (1.25 - 0.45 * aperta)); this.pontaLingua.setAttribute('ry', rp * (0.92 + 0.5 * aperta));
      this.pontaLingua.setAttribute('transform', `rotate(${ang} ${tx} ${ty})`);
      this.brilhoLingua.setAttribute('cx', tx - rp * 0.25); this.brilhoLingua.setAttribute('cy', ty - rp * 0.32);
      this.brilhoLingua.setAttribute('rx', rp * 0.42); this.brilhoLingua.setAttribute('ry', rp * 0.2);
      this.brilhoLingua.setAttribute('transform', `rotate(${ang} ${tx} ${ty})`);
    };
    let inteira = false;
    try {
      // mira: o corpo encolhe, a cabeça recua e a boca quase fecha; no bote a cabeça vai junto e a boca abre
      this.molaAltura.alvo = 0.96; this.molaInclina.alvo = -1.4;
      this.bote = { avanca: -8, cabeca: 2, boca: -0.5, palpBaixo: 0.2, pupila: 0.12 }; this._pede();
      await this.espera(170, vez);
      this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this.molaInclina.v += 26;
      this.bote = { avanca: 13, cabeca: -2, boca: 0.9 };
      this.desenhoLingua.style.display = 'block';
      await this.anima(0.04, 1, 52, curva.sai, t => desenha(t), vez);                 // ida: um estalo
      if (aoTocar) aoTocar();
      await this.anima(0, 1, 70, curva.sai, t => desenha(1, Math.sin(t * Math.PI)), vez);   // encosta e amassa a ponta
      if (fica > 0) await this.anima(0, 1, fica, curva.vai, () => desenha(1), vez);         // fica apontando (segue a boca, que respira)
      await this.anima(1, 0.04, 270, curva.vai, t => desenha(t), vez);               // volta: puxada pelo músculo
      inteira = true;
    } finally {                                    // cancelada em qualquer ponto, até na mira: o corpo e o rosto voltam
      this.desenhoLingua.style.display = 'none';
      this.bote = {};
      this.molaAltura.alvo = 1; this.molaInclina.alvo = 0; this._pede();
    }
    if (inteira) this.molaAltura.v -= 0.9;
  }

  // ---------- desenho ----------
  _pede() {
    if (this._pedido || !this.pronto || !this._visivel || this.desligado) return;
    this._pedido = requestAnimationFrame(this._quadroTela);
  }
  _quadroTela(agora) {
    this._pedido = 0;
    const dt = Math.min(0.05, (agora - (this._ultimo || agora)) / 1000) / this.camera;
    this._ultimo = agora;
    let vivo = this._olhoPasso(agora);
    this.molaAltura.passo(dt); this.molaSobe.alvo = 0; this.molaSobe.passo(dt); this.molaInclina.passo(dt);
    if (this.molaSobe.x < 0) { this.molaSobe.x = 0; this.molaSobe.v = Math.abs(this.molaSobe.v) * 0.18; }
    this.molaLado.passo(dt);
    if (this.discreto) { this.molaLupa.x = this.molaLupa.alvo; this.molaLupa.v = 0; } else this.molaLupa.passo(dt);
    if (!this.molaLupa.parada()) vivo = true;
    if (!this.molaAltura.parada() || !this.molaSobe.parada() || !this.molaInclina.parada() || !this.molaLado.parada()) vivo = true;
    if (this._vidaPasso(agora)) vivo = true;
    for (const nome in this.ctl) {
      const mola = this.ctl[nome], d = CONTROLES[nome];
      mola.alvo = Math.max(d.de, Math.min(d.ate, this.rosto[nome] + (this.doGesto[nome] || 0) + (this.vida[nome] || 0) + (this.voz[nome] || 0) + (this.bote[nome] || 0)));
      if (this.discreto) { mola.x = mola.alvo; mola.v = 0; } else mola.passo(dt);
      if (!mola.parada()) vivo = true;
    }

    const k = this.largura / L_QUADRO;
    // tremor: um vai e vem direto, sem mola (a mola engoliria um ciclo tão curto). No corpo vale pelo menos 2 px da tela.
    // (O pulo tem um piso parecido, o PISO_DO_PULO: com ele pequeno, sobe na tela o que subiria com 320 px de largura.)
    let tremeX = 0; const tremeCtl = {};
    const tr = this.tremor;
    if (tr && !this.discreto) {
      const t = (agora - tr.t0) / this.camera;
      if (t >= tr.ms) this.tremor = null;
      else if (t >= 0) {
        const osc = Math.sin(2 * Math.PI * t / tr.ciclo) * Math.min(1, t / 50) * Math.min(1, (tr.ms - t) / 110) * (tr.forca || 1);
        if (tr.corpo) tremeX = osc * Math.max(2, tr.corpo * k);
        for (const nome in tr.ctl || {}) tremeCtl[nome] = osc * tr.ctl[nome];
        vivo = true;
      }
    }
    if (this.recorte) this._poeRecorte();
    const sy = this.molaAltura.x, sx = 1 / Math.sqrt(Math.max(sy, 0.2));
    // o balanço entorta o corpo a partir do chão: os pés ficam no lugar e o alto do corpo vai e vem, como folha
    const entorta = -Math.atan(this.molaLado.x / ALTURA_DO_BALANCO) * this.lado / GRAU;
    this.corpo.style.transform = `translate(${this.x + tremeX}px, ${this.y - this.molaSobe.x * Math.max(k, PISO_DO_PULO)}px) rotate(${Math.max(-2, Math.min(2, this.molaInclina.x)) * this.lado}deg) skewX(${entorta}deg) scale(${this.lado * sx * this.giro}, ${sy})`;
    this.corpo.style.opacity = this.opacidade;
    if (this.semGl) { if (this._balao && !this._balao.caixa.hidden) this._poeBalao(); if (vivo) this._pede(); return; }

    const gl = this.gl, u = this.u;
    const e = this._doQuadro('olho');
    gl.uniform1f(u.uPassagem, this.passagem);
    if (this._balao && !this._balao.caixa.hidden) this._poeBalao();
    const cab = this._cabecaDoQuadro(), ct = this.ctl, tem = this.temBoneco ? 1 : 0;
    const lim = (nome) => Math.max(CONTROLES[nome].de, Math.min(CONTROLES[nome].ate, ct[nome].x + (tremeCtl[nome] || 0)));
    const solto = (1 - this.passagem) * tem;                // andando, o braço e a cauda são os do vídeo
    gl.uniform4f(u.uCab, cab[0], cab[1], cab[2], cab[3]);
    gl.uniform4f(u.uCabMais, lim('cabeca') * GRAU * tem, lim('avanca') * tem, lim('sobe') * tem, 0);
    gl.uniform4f(u.uRosto, tem ? lim('boca') : 1, lim('sorriso') * tem, lim('sobrancelha') * tem, lim('brilho'));
    gl.uniform4f(u.uPalpebra, lim('palpCima'), lim('palpBaixo'), lim('pupila'), lim('iris'));
    gl.uniform4f(u.uMembros, lim('ombro') * GRAU * solto, lim('pulso') * GRAU * solto, lim('cauda') * GRAU * solto, lim('caracol') * GRAU * solto);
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
    gl.uniform1f(u.uLupa, Math.max(1, this.molaLupa.x));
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
    this.fechaBalao();
    if (this._balao) { this._balao.caixa.remove(); this._balao = null; }
    this.moldura.remove();
  }
}
