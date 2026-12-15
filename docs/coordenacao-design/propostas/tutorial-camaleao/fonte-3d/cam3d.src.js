// Camaleão do Aprendice em 3D: modelo com esqueleto (GLB) e animação calculada a cada quadro.
// O modelo saiu das vistas do mascote adulto (docs/mascote). Aqui ele ganha vida: anda sem escorregar os pés
// (cada pé fica preso no chão enquanto o corpo passa), vira o corpo pisando no lugar, fala, pisca,
// muda de expressão, aponta, pula, e a cauda e a cabeça acompanham com atraso, como em desenho animado.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const S0 = 140;        // pixels da tela por unidade do modelo
const CHAO = 0.445;    // altura da sola no modelo
const MEIO = 0.25;     // meio do corpo (é em volta dele que o camaleão gira)
const NC = 14;         // ossos da cauda
const QUARTO = 0.34;   // de lado, ele fica um pouco virado para quem olha
const CAB_ESC = 1.07;   // cabeça um pouco maior, como no mascote
const OLHO_ESC = 1.24; // olho de torre maior, como no mascote
const INCL = 0.16;     // a câmera olha um pouco de cima
const G = Math.PI / 180;
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);
const volta = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };

// mola amortecida: leva o valor até o alvo sem tranco (z < 1 passa um pouco do ponto e volta)
function mola(m, alvo, w, dt, z = 1) {
  const f = 1 + 2 * dt * z * w, hw = dt * w * w, hhw = dt * hw, d = 1 / (f + hhw);
  const x = (f * m.x + dt * m.v + hhw * alvo) * d;
  m.v = (m.v + hw * (alvo - m.x)) * d; m.x = x; return x;
}
const M = (x = 0) => ({ x, v: 0 });

// Expressões. boca em graus (negativo fecha o sorriso, positivo abre); pCam/pFora: pálpebra do olho do lado
// de quem vê e do outro (0 aberta, 1 fechada); arco: curva do olho fechado (olho de riso);
// cabX: queixo para cima; cabZ: cabeça inclinada para quem vê; cabY: rosto virado para quem vê;
// olhoCima/olhoFrente: para onde os olhos vão; corpo: peito erguido; cauda: quanto a cauda enrola.
const EXPR = {
  neutro:      { boca: -9,    pCam: 0,   pFora: 0,   arco: .15, cabX: 0,  cabZ: 0,  cabY: 0,  olhoCima: 0,  olhoFrente: 0,  corpo: 0,   cauda: 1 },
  explicando:  { boca: -1,    pCam: 0,   pFora: 0,   arco: .15, cabX: 5,  cabZ: 5,  cabY: 14, olhoCima: 4,  olhoFrente: 0,  corpo: .35, cauda: 1 },
  pensando:    { boca: -14,   pCam: .3,  pFora: .3,  arco: .15, cabX: 12, cabZ: 9,  cabY: 4,  olhoCima: 30, olhoFrente: 16, corpo: .1,  cauda: 1.06 },
  comemorando: { boca: 14,    pCam: 1,   pFora: 1,   arco: 1,   cabX: 24, cabZ: 0,  cabY: 16, olhoCima: 0,  olhoFrente: 0,  corpo: 1,   cauda: .72 },
  piscando:    { boca: -13.5, pCam: 1,   pFora: 0,   arco: .22, cabX: 3,  cabZ: 9,  cabY: 40, olhoCima: 0,  olhoFrente: 0,  corpo: .2,  cauda: 1 },
  surpreso:    { boca: 7,     pCam: 0,   pFora: 0,   arco: .15, cabX: 8,  cabZ: 0,  cabY: 8,  olhoCima: 6,  olhoFrente: 0,  corpo: .7,  cauda: .8 },
  curioso:     { boca: -11,   pCam: 0,   pFora: 0,   arco: .15, cabX: -3, cabZ: 15, cabY: 10, olhoCima: 0,  olhoFrente: 12, corpo: -.2, cauda: 1.03 },
  feliz:       { boca: 2,     pCam: .42, pFora: .42, arco: .5,  cabX: 6,  cabZ: 4,  cabY: 14, olhoCima: 0,  olhoFrente: 0,  corpo: .4,  cauda: .95 },
};

const corTmp = new THREE.Color();
function hsv(hex) {
  const s = corTmp.set(hex).convertLinearToSRGB();
  const mx = Math.max(s.r, s.g, s.b), mn = Math.min(s.r, s.g, s.b), d = mx - mn;
  let h = 0;
  if (d > 1e-6) { if (mx === s.r) h = ((s.g - s.b) / d) % 6; else if (mx === s.g) h = (s.b - s.r) / d + 2; else h = (s.r - s.g) / d + 4; h /= 6; if (h < 0) h += 1; }
  return { h, s: mx ? d / mx : 0, v: mx };
}
function rgbDeHsv(h, s, v, out) {
  h = ((h % 1) + 1) % 1; const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), u = v * (1 - (1 - f) * s);
  const c = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i % 6]; return out.set(c[0], c[1], c[2]);
}

const GLSL_COMUM = /* glsl */`
varying vec3 vRep;
uniform vec3 uTom;
uniform vec3 uPele;
uniform vec4 uOlho;
uniform float uGrao;
float gOlho = 0.0;
float gCel = 0.0;
float gAlt = 0.0;
float gVis = 0.0;
vec3 rgb2hsv(vec3 c){ vec4 K = vec4(0., -1./3., 2./3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-10)), d / (q.x + 1e-10), q.x); }
vec3 hsv2rgb(vec3 c){ vec4 K = vec4(1., 2./3., 1./3., 3.); vec3 p = abs(fract(c.xxx + K.xyz) * 6. - K.www); return c.z * mix(K.xxx, clamp(p - K.xxx, 0., 1.), c.y); }
vec3 h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
vec2 celulas(vec3 x){ vec3 n = floor(x), f = fract(x); float d1 = 8., d2 = 8.;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 g = vec3(float(i), float(j), float(k)); vec3 r = g + h3(n + g) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; } }
  return vec2(sqrt(d1), sqrt(d2)); }
`;

// cor da pele (só o verde muda de matiz: faixas limão, pintas creme, boca e íris ficam), grão de escamas,
// olho desenhado (íris âmbar, pupila, brilho) e pálpebra que fecha em arco
const GLSL_COR = /* glsl */`
{
  vec3 c = pow(max(diffuseColor.rgb, vec3(0.)), vec3(1. / 2.2));
  vec3 h = rgb2hsv(c);
  float verde = smoothstep(.166, .196, h.x) * (1. - smoothstep(.37, .43, h.x)) * smoothstep(.12, .28, h.y);
  float rosa = (1. - smoothstep(.05, .09, h.x)) * smoothstep(.12, .22, h.y);
  // perto do verde natural as faixas guardam o tom delas; em outra cor, pele e faixas ficam do mesmo tom (as faixas, mais escuras)
  float fora = clamp(abs(uTom.x - .022) * 7., 0., 1.);            // 0 no verde natural, 1 em outra cor
  float junta = mix(1., .06, fora);
  vec3 t = vec3(fract(.217 + uTom.x + (h.x - .217) * junta), clamp(h.y * uTom.y, 0., 1.), clamp(h.z * uTom.z, 0., 1.));
  t.z = pow(t.z, 1.22) * 1.04;                                  // faixas mais fundas
  c = mix(c, hsv2rgb(t), verde);
  // rebordo do capacete, lábio e crista são creme: em outra cor de pele não podem puxar para o limão
  float creme = smoothstep(.07, .1, h.x) * (1. - smoothstep(.16, .19, h.x)) * (1. - smoothstep(.5, .62, h.y)) * smoothstep(.45, .6, h.z);
  c = mix(c, mix(vec3(dot(c, vec3(.3, .6, .1))), c, .42) * vec3(1.03, .99, .9), creme * fora);
  // pintas do flanco: creme (vieram salmão)
  float pinta = (1. - smoothstep(.09, .14, h.x)) * smoothstep(.05, .1, h.y) * (1. - smoothstep(.3, .4, h.y)) * smoothstep(.68, .8, h.z)
    * step(.1, abs(vRep.x)) * smoothstep(-.1, -.02, vRep.z) * (1. - smoothstep(.42, .5, vRep.z)) * step(-.18, vRep.y);
  c = mix(c, vec3(.93, .88, .72), pinta);
  // pés verdes como o corpo (vieram creme); o fundo da boca escurece para dentro
  float pes = (1. - smoothstep(-.41, -.33, vRep.y)) * (1. - smoothstep(.3, .46, h.y));
  c = mix(c, uPele * 1.04, pes * .94);
  float pernas = (1. - smoothstep(-.2, -.12, vRep.y)) * smoothstep(.07, .11, abs(vRep.x)) * (1. - rosa);
  float faixaP = smoothstep(.35, .8, sin(vRep.y * 52. + vRep.z * 9. + 1.2));
  c *= 1. - pernas * (.07 + .2 * faixaP * smoothstep(-.43, -.38, vRep.y));
  // boca: rosa na frente, vinho no fundo; fechada, a fresta vira a linha escura da boca
  vec3 fundoB = mix(vec3(.42, .13, .17), vec3(.93, .56, .55), smoothstep(.64, .87, vRep.z));
  c = mix(c, c * .35 + fundoB * .65, rosa);
  c = mix(c, uPele * .34, rosa * (1. - uOlho.w));
  // a sola veio escura do modelo: fica da cor da pele, um pouco mais fechada
  float sola = (1. - smoothstep(-.415, -.385, vRep.y)) * (1. - smoothstep(.22, .42, h.z));
  c = mix(c, uPele * .8, sola);
  float fq = 68.;
  float vis = 1. - smoothstep(.2, .5, length(fwidth(vRep)) * fq);
  vec2 ce = celulas(vRep * fq);
  // cada célula é uma conta: clara no meio, escura na junta
  float conta = min(1. - ce.x * ce.x * 1.9, smoothstep(.0, .2, ce.y - ce.x) * 1.15);
  gCel = (conta - .62) * vis * uGrao * (1. - rosa);
  gAlt = conta * (1. - rosa); gVis = (1. - smoothstep(.07, .2, length(fwidth(vRep)) * fq)) * uGrao;
  c *= 1. + .2 * gCel;
  vec2 pe = vec2(vRep.z - .775, vRep.y - .12);
  float r = length(pe);
  float aa = max(length(fwidth(pe)), 1e-5);
  float an = atan(pe.y, pe.x);
  float torre = step(.085, abs(vRep.x)) * smoothstep(.028, .033, r) * (1. - smoothstep(.07, .09, r));
  c = mix(c, clamp((c - .4) * 1.3 + .5, 0., 1.), torre * .5);
  c *= 1. + torre * .13 * (smoothstep(-.2, .2, cos(an * 30.)) * 2. - 1.) * (1. - smoothstep(.25, .5, aa * 300.));
  c = mix(c, max(c, uPele * .5), torre * .6);
  if (abs(vRep.x) > .085 && r < .06) {
    vec3 iris = mix(vec3(1., .86, .3), vec3(.84, .6, .12), smoothstep(.013, .027, r));
    iris *= .92 + .08 * cos(an * 36.);
    vec3 olho = mix(vec3(.015, .012, .01), iris, smoothstep(.0154 - aa, .0154 + aa, r));
    olho = mix(olho, vec3(.24, .16, .04), smoothstep(.0271 - aa, .0271 + aa, r));
    float mIris = 1. - smoothstep(.0282 - aa, .0282 + aa, r);
    float b1 = 1. - smoothstep(.0033 - aa, .0033 + aa, length(pe - vec2(-.0042, .0086)));
    float b2 = 1. - smoothstep(.002 - aa, .002 + aa, length(pe - vec2(.0046, .0098)));
    olho = mix(olho, vec3(1.), max(b1, b2));
    c = mix(c, olho, mIris);
    gOlho = mIris;
    float f = vRep.x < 0. ? uOlho.x : uOlho.y;
    float R = .0318;
    float yc = pe.y - uOlho.z * R * (1. - pe.x * pe.x / (R * R));
    float abre = (1. - f) * R * 1.04;
    float pal = smoothstep(abre - aa, abre + aa, abs(yc)) * (1. - smoothstep(R - aa, R + aa, r)) * step(.004, f);
    // pálpebra: a mesma pele, em anéis de escaminhas
    vec3 cp = uPele * (.95 + .07 * cos(r * 1150.)) * (1. + .2 * gCel);
    c = mix(c, cp, pal);
    gOlho *= 1. - pal;
    // olho fechado: arco escuro e largo, como no mascote (curvo para cima no riso, quase reto na piscada)
    float Ra = .041;
    float xa = pe.x / Ra;
    float ya = pe.y + .004 - uOlho.z * .019 * (1. - xa * xa);
    float gros = .0042 * sqrt(max(1. - xa * xa, 0.)) + .0004;
    float arcoF = (1. - smoothstep(gros, gros + 1.5 * aa, abs(ya))) * smoothstep(.72, .98, f) * step(abs(xa), 1.);
    c = mix(c, uPele * .13, arcoF);
  }
  diffuseColor.rgb = pow(c, vec3(2.2));
}
`;

function cria(canvas, tam, dados, opc = {}) {
  const BASE = opc.base || '#74B53C';
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  let pxAtual = 0, tamAtual = tam;

  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; cena.environmentIntensity = .5;
  pm.dispose();
  const zoom0 = opc.zoom || 1;
  let V = tam / 2 / (S0 * zoom0);
  const camera = new THREE.OrthographicCamera(-V, V, V, -V, -20, 20); camera.position.set(0, 0, 8);

  const g0 = new THREE.Group(), gIncl = new THREE.Group(), gGiro = new THREE.Group(), gFrente = new THREE.Group(), gM = new THREE.Group();
  cena.add(g0); g0.add(gIncl); gIncl.add(gGiro); gGiro.add(gFrente); gFrente.add(gM);
  gIncl.rotation.x = INCL; gFrente.rotation.y = Math.PI / 2;

  // luz: principal de cima e da frente (faz a sombra), contraluz que recorta a silhueta, e luz ambiente
  const luz = new THREE.DirectionalLight(0xfff4e2, 2.5); luz.position.set(-1.0, 5.2, 2.4); luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.0006; luz.shadow.normalBias = 0.02; luz.shadow.radius = 7; luz.shadow.blurSamples = 16;
  const sc = luz.shadow.camera; sc.left = -2; sc.right = 2; sc.top = 2; sc.bottom = -2; sc.near = .5; sc.far = 12; sc.updateProjectionMatrix();
  const contra = new THREE.DirectionalLight(0xfff0d8, 2.1); contra.position.set(2.2, 2.4, -3.2);
  const frente = new THREE.DirectionalLight(0xffffff, .5); frente.position.set(.6, .8, 4);
  const amb = new THREE.HemisphereLight(0xfffaf0, 0x7f8f6a, .75);
  gIncl.add(luz, luz.target, contra, contra.target, frente, frente.target, amb);

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .3, color: 0x10180a }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = 0.002; chao.receiveShadow = true; gIncl.add(chao);
  // mancha escura de contato embaixo da barriga e dos pés (gira com o corpo, some quando ele pula)
  const mkT = (f) => { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const tMancha = mkT((g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.45, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const matMancha = () => new THREE.MeshBasicMaterial({ map: tMancha, transparent: true, opacity: .3, color: 0x0c1206, depthWrite: false, toneMapped: false });
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matMancha());
  mancha.rotation.x = -Math.PI / 2; mancha.position.set(.02, .003, 0); mancha.scale.set(1.15, .62, 1); mancha.renderOrder = -1; gGiro.add(mancha);
  const manchasPe = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matMancha()); m.rotation.x = -Math.PI / 2; m.position.y = .004; m.scale.set(.2, .15, 1); m.renderOrder = -1; gFrente.add(m); return m; });

  // piso com pontinhos (só na página de ver de perto): mostra que os pés não escorregam quando ele anda
  const gMundo = new THREE.Group(); gIncl.add(gMundo);
  let piso = null;
  if (opc.piso) {
    const mk = (f) => { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); return t; };
    const pontos = mk((g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill(); });
    pontos.wrapS = pontos.wrapT = THREE.RepeatWrapping; pontos.repeat.set(26, 26); pontos.colorSpace = THREE.SRGBColorSpace;
    const borda = mk((g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#888'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    piso = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: pontos, alphaMap: borda, transparent: true, opacity: .2, color: 0x566a35, depthWrite: false, toneMapped: false }));
    piso.rotation.x = -Math.PI / 2; piso.position.y = .001; piso.renderOrder = -1; gMundo.add(piso);
  }

  const U = { uTom: { value: new THREE.Vector3(0, 1.12, .98) }, uPele: { value: new THREE.Vector3(.5, .68, .3) }, uOlho: { value: new THREE.Vector4(0, 0, .15, 0) }, uGrao: { value: 1 } };
  function preparaMaterial(m) {
    m.metalness = 0; m.metalnessMap = null; m.roughness = .82; m.envMapIntensity = .9;
    if (m.normalScale) m.normalScale.set(1.25, 1.25);
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRep;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_COMUM)
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + GLSL_COR)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(mix(roughnessFactor, .1, gOlho) - .34 * gCel, .06, 1.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 dH = vec2(dFdx(gAlt), dFdy(gAlt)) * .0052 * gVis * (1. - gOlho);
  vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition);
  vec3 R1 = cross(sY, normal), R2 = cross(normal, sX);
  float det = dot(sX, R1);
  vec3 grad = sign(det) * (dH.x * R1 + dH.y * R2);
  normal = normalize(abs(det) * normal - grad);
}`);
    };
    m.needsUpdate = true;
  }

  // ---------- esqueleto ----------
  const O = {}, ordem = [];
  let pronto = false, falhou = null;
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion(), QI = new THREE.Quaternion();
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), v7 = new THREE.Vector3();
  const EY = new THREE.Vector3(0, 1, 0), eu = new THREE.Euler(), m4 = new THREE.Matrix4(), inv = new THREE.Matrix4();
  const Qe = (x, y, z, q) => q.setFromEuler(eu.set(x, y, z, 'YXZ'));
  const fk = (d) => { const p = d.pai && O[d.pai]; if (p) { d.W.multiplyQuaternions(p.W, d.L); d.X.copy(d.P).applyQuaternion(p.W).add(p.X); } else { d.W.copy(d.L); d.X.copy(d.P); } };
  // gira o osso a partir do repouso, com o giro escrito nos eixos do modelo (x lado, y cima, z focinho)
  const gira = (d, Q) => { d.L.copy(d.L0).multiply(d.W0i).multiply(Q).multiply(d.W0); };
  // põe o osso numa orientação exata, no espaço do modelo
  const mundo = (d, Wd) => { d.L.copy(O[d.pai].W).invert().multiply(Wd); };

  const PERNAS = [
    { a: 'bracoE', b: 'antebracoE', c: 'maoE', off: 0.00, frente: true,  lado: -1 },
    { a: 'coxaD',  b: 'canelaD',    c: 'peD',  off: 0.08, frente: false, lado: 1 },
    { a: 'bracoD', b: 'antebracoD', c: 'maoD', off: 0.50, frente: true,  lado: 1 },
    { a: 'coxaE',  b: 'canelaE',    c: 'peE',  off: 0.58, frente: false, lado: -1 },
  ];
  const OLHOS = [{ n: 'olhoE', eixo: new THREE.Vector3(-1, 0, 0) }, { n: 'olhoD', eixo: new THREE.Vector3(1, 0, 0) }];

  function base(u, n, q) { v7.crossVectors(u, n); m4.makeBasis(u, n, v7); return q.setFromRotationMatrix(m4); }

  function monta(gltf) {
    const raizCena = gltf.scene; raizCena.updateMatrixWorld(true);
    raizCena.traverse((o) => {
      if (o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; preparaMaterial(o.material); }
      if (!o.isBone) return;
      const d = { b: o, pai: o.parent && o.parent.isBone ? o.parent.name : null, L0: o.quaternion.clone(), P0: o.position.clone(),
        W0: new THREE.Quaternion(), X0: new THREE.Vector3(), L: o.quaternion.clone(), P: o.position.clone(), W: new THREE.Quaternion(), X: new THREE.Vector3() };
      o.getWorldQuaternion(d.W0); o.getWorldPosition(d.X0); d.W0i = d.W0.clone().invert(); d.W.copy(d.W0); d.X.copy(d.X0);
      O[o.name] = d; ordem.push(d);
    });
    for (const p of PERNAS) {
      const A = O[p.a], B = O[p.b], Cc = O[p.c];
      p.la = A.X0.distanceTo(B.X0); p.lb = B.X0.distanceTo(Cc.X0);
      const d0 = new THREE.Vector3().subVectors(Cc.X0, A.X0).normalize();
      const k0 = new THREE.Vector3().subVectors(B.X0, A.X0); k0.addScaledVector(d0, -k0.dot(d0)).normalize();
      p.dobra = k0; const n0 = new THREE.Vector3().crossVectors(d0, k0).normalize();
      p.qa0i = base(new THREE.Vector3().subVectors(B.X0, A.X0).normalize(), n0, new THREE.Quaternion()).invert();
      p.qb0i = base(new THREE.Vector3().subVectors(Cc.X0, B.X0).normalize(), n0, new THREE.Quaternion()).invert();
      p.N = new THREE.Vector3(p.lado * (p.frente ? .2 : .215), Cc.X0.y, p.frente ? .47 : .055);
      p.pos = p.N.clone(); p.de = p.N.clone(); p.T = p.N.clone(); p.ar = false; p.u = 1; p.ult = -1; p.porFase = false; p.sobe = 0; p.inclina = 0;
    }
    for (const o of OLHOS) { o.dir = o.eixo.clone(); o.livre = o.eixo.clone(); o.prox = 0; }
    gM.add(raizCena); gM.position.set(0, CHAO, -MEIO);
    pronto = true;
  }

  const prontoP = new Promise((ok) => {
    try {
      let buf = dados;
      if (typeof dados === 'string') { const b = atob(dados), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); buf = a.buffer; }
      new GLTFLoader().parse(buf, '', (g) => { try { monta(g); ok(true); } catch (e) { falhou = e; ok(false); } }, (e) => { falhou = e; ok(false); });
    } catch (e) { falhou = e; ok(false); }
  });

  // perna com dois ossos: acha o joelho/cotovelo para o pé chegar em T
  function perna(p, T, qPe) {
    const A = O[p.a], B = O[p.b], Cc = O[p.c], pai = O[A.pai];
    const S = v1.copy(A.P0).applyQuaternion(pai.W).add(pai.X);
    const d = v2.subVectors(T, S); let L = d.length();
    const mx = (p.la + p.lb) * .998, mn = Math.abs(p.la - p.lb) + .03;
    if (L > mx) { d.multiplyScalar(mx / L); L = mx; } else if (L < mn) { d.multiplyScalar(mn / Math.max(L, 1e-5)); L = mn; }
    const dn = v3.copy(d).divideScalar(L);
    const k = v4.copy(p.dobra); k.addScaledVector(dn, -k.dot(dn));
    if (k.lengthSq() < 1e-6) { k.set(0, 0, p.frente ? -1 : 1); k.addScaledVector(dn, -k.dot(dn)); }
    k.normalize();
    const ca = lim((p.la * p.la + L * L - p.lb * p.lb) / (2 * p.la * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const u = v5.copy(dn).multiplyScalar(ca).addScaledVector(k, sa);            // direção do osso de cima
    const K = v6.copy(S).addScaledVector(u, p.la);
    const n = k.crossVectors(dn, k).normalize();                                // normal do plano da dobra
    A.W.copy(base(u, n, q1)).multiply(p.qa0i).multiply(A.W0); A.L.copy(pai.W).invert().multiply(A.W); A.X.copy(S);
    const w = dn.copy(S).add(d).sub(K).normalize();                             // direção do osso de baixo
    B.W.copy(base(w, n, q1)).multiply(p.qb0i).multiply(B.W0); B.L.copy(A.W).invert().multiply(B.W); B.X.copy(K);
    if (qPe) { Cc.W.copy(qPe).multiply(Cc.W0); Cc.L.copy(B.W).invert().multiply(Cc.W); } else { Cc.L.copy(Cc.L0); }
  }

  // ---------- estado da animação ----------
  const E = {
    ini: false, dist: 0, yaw: 0, psi: 0, vel: M(), vgiro: M(), tr: 0, ro: 0, parado: 0, t: 0, yAnt: 0, vy: 0, zoom: 0,
    x: { ...EXPR.neutro }, boca: M(-9), fala: M(), pata: M(), encara: M(), anda: M(),
    cy: M(), cp: M(), cr: M(), enr: M(1), cl: new Float32Array(NC), cv: new Float32Array(NC),
    piscaAuto: 0, proxPisca: 2, sy: M(1), lean: M(),
  };
  const corAlvo = new THREE.Color(BASE), corAgora = new THREE.Color(BASE), hb = hsv(BASE);
  const camM = new THREE.Vector3(), alvoM = new THREE.Vector3();
  let lc = -1;

  function desenha(s, dt) {
    const px = Math.min(2, (window.devicePixelRatio || 1) * (s.escala || 1) * 1.25);
    if (px !== pxAtual) { pxAtual = px; renderer.setPixelRatio(px); renderer.setSize(tamAtual, tamAtual, false); }
    if (!pronto) return;
    dt = lim(dt || .016, .001, .05); E.t += dt; const t = E.t;
    if (s.zoom && s.zoom !== E.zoom) { E.zoom = s.zoom; V = tamAtual / 2 / (S0 * s.zoom); camera.left = -V; camera.right = V; camera.top = V; camera.bottom = -V; camera.updateProjectionMatrix(); }
    if (s.incl !== undefined) gIncl.rotation.x = s.incl;
    if (s.cam) camera.position.set(s.cam.x, s.cam.y, 8);

    // ----- cor da pele -----
    corAgora.lerp(corAlvo, Math.min(1, dt * 3.2));
    const ha = hsv('#' + corAgora.getHexString());
    U.uTom.value.set(ha.h - hb.h + .022, (ha.s / hb.s) * 1.22, (ha.v / hb.v) * .93);
    rgbDeHsv(.25 + ha.h - hb.h, lim(.66 * ha.s / hb.s, 0, 1), lim(.66 * ha.v / hb.v, 0, 1), U.uPele.value);
    U.uGrao.value = s.grao === undefined ? 1 : s.grao;

    // ----- onde ele está e para onde olha -----
    const giro = s.giro || 0;
    const yaw = giro - QUARTO * Math.cos(giro) * (s.quarto === undefined ? 1 : s.quarto);
    const orb = s.orbita || 0;
    g0.rotation.z = s.rotZ || 0; gGiro.rotation.y = yaw + orb; gMundo.rotation.y = orb;
    if (!E.ini) { E.ini = true; E.dist = s.dist || 0; E.yaw = yaw; }
    const dS = lim(((s.dist || 0) - E.dist) / S0, -.25, .25); E.dist = s.dist || 0;
    const dY = lim(volta(yaw - E.yaw), -.5, .5); E.yaw = yaw;
    if (piso) { const tx = piso.material.map, k = 26 / 9; tx.offset.x += dS * Math.cos(yaw) * k; tx.offset.y += dS * Math.sin(yaw) * k; }
    const vel = mola(E.vel, dS / dt, 14, dt), vgiro = mola(E.vgiro, dY / dt, 14, dt);
    const w = lim(Math.abs(vel) / 2.3, 0, 1);                 // 0 parado, 1 correndo
    const anda = mola(E.anda, lim(Math.abs(vel) / .25 + Math.abs(vgiro) / 1.2, 0, 1), 9, dt);

    // ----- expressão -----
    const xa = EXPR[s.expr] || EXPR.neutro, ke = Math.min(1, dt * 7);
    for (const k in E.x) E.x[k] += (xa[k] - E.x[k]) * ke;
    const X = E.x;
    const fala = mola(E.fala, s.falando ? 1 : 0, 12, dt);
    const encara = mola(E.encara, s.encara || 0, 6, dt);
    const pata = mola(E.pata, s.pata || 0, 9, dt, .72);

    // ----- pulo: agacha, sobe, cai e amortece -----
    const pu = lim(s.pulo || 0, 0, 1);
    let jy = 0, estica = 1, voo = 0, qv = 0;
    if (pu > 0) {
      if (pu < .2) { jy = -.11 * Math.sin(Math.PI / 2 * pu / .2); estica = 1 - .12 * Math.sin(Math.PI / 2 * pu / .2); }
      else if (pu < .8) { qv = (pu - .2) / .6; jy = -.11 * Math.max(0, 1 - qv * 7) + .36 * 4 * qv * (1 - qv); voo = lim(jy / .05, 0, 1); estica = 1 + .09 * Math.sin(Math.PI * qv) - .12 * Math.max(0, 1 - qv * 7); }
      else { const r = (pu - .8) / .2; jy = -.085 * Math.sin(Math.PI * r); estica = 1 - .11 * Math.sin(Math.PI * r); }
    }
    const sy = mola(E.sy, estica, 30, dt, .6), sx = 1 / Math.sqrt(sy);
    gM.scale.set(sx, sy, sx); gM.position.y = CHAO * sy;

    g0.updateMatrixWorld(true);
    inv.copy(gM.matrixWorld).invert();
    camM.set(0, 0, 1).transformDirection(inv);               // de onde a câmera olha, no espaço do modelo
    if (Math.abs(camM.x) > .12) lc = camM.x < 0 ? -1 : 1;    // lado do corpo que está virado para quem vê

    // ----- passo: fase única, que avança com a distância andada e com o giro do corpo -----
    const AP = mix(.66, .46, w), ciclo = mix(.42, .88, w);
    const dpsi = Math.abs(dS) / ciclo + Math.abs(dY) / (2 * Math.PI / 4.4);
    E.psi += dpsi; const psi = E.psi;
    if (dpsi > 1e-5) { const k = Math.min(1, dt * 12); E.tr += (dS / dpsi - E.tr) * k; E.ro += (dY / dpsi - E.ro) * k; }
    else { const k = Math.min(1, dt * 7); E.tr -= E.tr * k; E.ro -= E.ro * k; }
    const movendo = dpsi / dt > .3;
    E.parado = movendo ? 0 : E.parado + dt;

    // ----- corpo -----
    for (const d of ordem) { d.L.copy(d.L0); d.P.copy(d.P0); }
    const f2 = 2 * Math.PI * psi;
    const resp = Math.sin(t * 1.75);
    const R = O.raiz;
    const baixa = .022 + .022 * anda + .014 * w;
    const yCorpo = -baixa + anda * (.014 + .012 * w) * Math.cos(2 * f2 + .4) + .005 * resp + jy + .018 * X.corpo * (1 - anda) + .012 * pata;
    E.vy = (yCorpo - E.yAnt) / dt; E.yAnt = yCorpo;
    const lean = mola(E.lean, lim(E.vel.v * .02, -.09, .09), 10, dt);          // inclina ao arrancar e ao frear
    R.P.x += anda * .012 * Math.sin(f2 + .9) + (1 - anda) * .005 * Math.sin(t * .83);
    R.P.y += yCorpo; R.P.z += lean * .1 + (1 - anda) * .008 * Math.sin(t * .83 + 1.2);
    const pitchCorpo = lean + .075 * w - .06 * X.corpo * (1 - anda) - .07 * pata + (pu > 0 ? -.16 * Math.sin(Math.PI * lim((pu - .12) / .5, 0, 1)) + .1 * Math.sin(Math.PI * lim((pu - .62) / .38, 0, 1)) : 0);
    const rolo = anda * .04 * Math.sin(f2 + .3) + lim(vgiro * .035, -.12, .12) + (1 - anda) * .012 * Math.sin(t * .83 + .6);
    gira(R, Qe(pitchCorpo, 0, rolo, q1)); fk(R);
    // a coluna ondula: quadril para um lado, ombros para o outro
    const A0 = (5 + 4 * w) * G * anda;
    const yq = A0 * Math.sin(f2 - .17 * 2 * Math.PI), yo = A0 * Math.cos(f2);
    gira(O.quadril, Qe(0, yq, 0, q1)); fk(O.quadril);
    gira(O.esp2, Qe(-.012 * resp, (yo - yq) * .5, 0, q1)); fk(O.esp2);
    gira(O.esp3, Qe(-.012 * resp + .05 * X.corpo * (1 - anda), (yo - yq) * .5, 0, q1)); fk(O.esp3);

    // ----- pernas -----
    const semChao = voo > .02;
    const iAponta = pata > .02 ? (lc < 0 ? 0 : 2) : -1;
    let noAr = 0; for (const p of PERNAS) if (p.ar) noAr++;
    let pior = -1, piorD = .055;
    for (let i = 0; i < 4; i++) {
      const p = PERNAS[i];
      const pf = psi + p.off, ci = Math.floor(pf), fr = pf - ci;
      // o chão fica parado: no referencial do corpo, o pé apoiado anda para trás e gira ao contrário
      const o = p.ar ? p.de : p.pos; o.z -= dS + MEIO; o.applyAxisAngle(EY, -dY); o.z += MEIO;
      const longe = Math.hypot(p.pos.x - p.N.x, p.pos.z - p.N.z);
      if (semChao) { p.ar = false; p.pos.copy(p.N); p.ult = ci; p.sobe = 0; p.inclina = 0; }
      else if (!p.ar) {
        if ((movendo && fr >= AP && p.ult !== ci) || longe > .25) { p.ar = true; p.u = 0; p.de.copy(p.pos); p.ult = ci; p.porFase = movendo; }
        else if (longe > piorD && i !== iAponta) { piorD = longe; pior = i; }
      }
      if (p.ar) {
        const uf = p.porFase ? (p.ult === ci ? lim((fr - AP) / (1 - AP), 0, 1) : 1) : 0;
        p.u = Math.min(1, Math.max(p.u + dt / .36, uf));
        const resta = (1 - (p.porFase && p.ult === ci ? Math.max(fr, AP) : 1)) + AP;
        const al = v1.copy(p.N); al.z -= MEIO; al.applyAxisAngle(EY, E.ro * resta * .5); al.z += MEIO + E.tr * resta * .5;
        v2.subVectors(al, p.N); v2.y = 0; const la = v2.length(); if (la > .2) al.copy(p.N).addScaledVector(v2, .2 / la);
        const e = suave(p.u), passoL = Math.hypot(al.x - p.de.x, al.z - p.de.z);
        p.pos.lerpVectors(p.de, al, e); p.pos.y = p.N.y;
        p.sobe = lim(.03 + .3 * passoL, .035, .12) * Math.pow(Math.sin(Math.PI * Math.pow(p.u, .8)), 1.15);
        p.inclina = Math.sin(2 * Math.PI * p.u) * lim(passoL * 2.2, .1, .55);
        if (p.u >= 1) { p.ar = false; p.sobe = 0; p.inclina = 0; }
      }
    }
    // parado: ajeita um pé de cada vez (ele e o da diagonal) até ficar bem apoiado
    if (!movendo && E.parado > .28 && noAr === 0 && pior >= 0 && !semChao) {
      for (const i of [pior, pior ^ 1]) { const p = PERNAS[i]; if (i === iAponta) continue;
        if (i === pior || Math.hypot(p.pos.x - p.N.x, p.pos.z - p.N.z) > .04) { p.ar = true; p.u = 0; p.de.copy(p.pos); p.porFase = false; } }
    }
    for (let i = 0; i < 4; i++) {
      const p = PERNAS[i]; const T = p.T.copy(p.pos); T.y = p.N.y + p.sobe; let qPe = Qe(p.inclina, 0, 0, q2);
      if (pu > 0) {
        // no ar: as pernas acompanham o corpo e encolhem; as da frente sobem, de festa
        const sobe = Math.max(0, jy - .015) * (p.frente ? 1.12 : mix(.74, 1.08, suave(lim(qv * 2.2, 0, 1)))) + (p.frente ? .1 : .05) * voo * Math.sin(Math.PI * qv);
        T.y += sobe; T.x += p.lado * voo * (p.frente ? .05 : .02); T.z += voo * (p.frente ? .07 : -.05);
        qPe = Qe((p.frente ? -.5 : .6) * voo, 0, 0, q2);
      }
      if (i === iAponta) {
        // aponta com a pata do lado de quem vê
        const A = O[p.a], pai = O[A.pai]; const S = v1.copy(A.P0).applyQuaternion(pai.W).add(pai.X);
        const dir = v2.set(lc * .8, .22, .62);
        if (s.alvo) { v3.copy(alvoM).sub(S).normalize(); v3.x = lc * Math.max(lc * v3.x, .45); v3.z = lim(v3.z, .1, .8); v3.y = lim(v3.y, -.1, .5); dir.lerp(v3, .5); }
        dir.normalize(); const P = v3.copy(S).addScaledVector(dir, (p.la + p.lb) * .96);
        P.y += .01 * Math.sin(t * 7) * pata;
        const kp = suave(lim(pata, 0, 1));
        T.lerp(P, kp); p.pos.copy(p.N); p.ar = false;
        qPe = q2.setFromUnitVectors(v4.set(0, 0, 1), dir); qPe.slerp(QI, 1 - kp);
      }
      perna(p, T, qPe);
      const alt = T.y - p.N.y; manchasPe[i].position.set(T.x * sx, .004, (T.z + (p.frente ? .06 : .04) - MEIO) * sx); manchasPe[i].material.opacity = .36 * lim(1 - alt / .09, 0, 1);
    }
    mancha.material.opacity = .3 * lim(1 - Math.max(0, yCorpo) / .3, .15, 1);
    chao.material.opacity = .3 * (1 - .4 * voo * Math.sin(Math.PI * qv));

    // ----- cabeça e pescoço -----
    if (s.alvo) alvoM.set(s.alvo.x / S0, -s.alvo.y / S0, 1.1).applyMatrix4(inv);
    const olhaAlvo = s.alvo ? (1 - .65 * anda) * (1 - encara) : 0;
    const dCab = v1.set(lc * .16 * (1 - anda * .5), .02, 1).normalize();     // sem alvo: para a frente, um pouco para quem vê
    if (olhaAlvo > 0) { v2.copy(alvoM).sub(v3.set(0, .1, .78)).normalize(); dCab.lerp(v2, olhaAlvo).normalize(); }
    if (encara > .01) dCab.lerp(camM, encara * .9).normalize();
    const vagaY = (1 - anda) * (1 - encara) * (1 - olhaAlvo) * (.16 * Math.sin(t * .41 + 1.3) + .07 * Math.sin(t * 1.07));
    const ty = lim(Math.atan2(dCab.x, dCab.z), -1.25, 1.25) * .78 + vagaY + lc * X.cabY * G * (1 - encara * .5) + lim(vgiro * .11, -.45, .45);
    const tp = lim(Math.atan2(dCab.y, Math.hypot(dCab.x, dCab.z)), -.45, .7) * .72 + X.cabX * G + fala * .035 * Math.sin(t * 6.3) + .02 * resp - pata * .05;
    const tr = -lc * X.cabZ * G + fala * .03 * Math.sin(t * 3.7 + 1) + (1 - anda) * .02 * Math.sin(t * .6);
    const cy = mola(E.cy, ty, 11, dt, .78), cp = mola(E.cp, tp, 11, dt, .78), cr = mola(E.cr, tr, 9, dt, .8);
    const qc = q3.copy(O.esp3.W).multiply(O.esp3.W0i);                       // quanto o peito saiu do repouso
    const segue = q4.copy(QI).slerp(qc, .45);
    mundo(O.pescoco, q1.copy(segue).multiply(Qe(-cp * .4, cy * .42, cr * .35, q2)).multiply(O.pescoco.W0)); fk(O.pescoco);
    mundo(O.cabeca, q1.copy(segue).multiply(Qe(-cp, cy, cr, q2)).multiply(O.cabeca.W0)); fk(O.cabeca);

    // boca: sorriso da expressão; falando, abre e fecha em sílabas
    const sil = lim(.5 + .5 * Math.sin(t * 15.5 + 2.2 * Math.sin(t * 4.1)), 0, 1) * (.55 + .45 * Math.sin(t * 6.1 + 1.7) ** 2);
    const boca = mola(E.boca, mix(X.boca, -10.5 + 15 * sil, fala * .92), 38, dt, .8);
    gira(O.queixo, Qe(boca * G, 0, 0, q1));

    // olhos de torre: cada um se mexe sozinho
    const qh = q3.copy(O.cabeca.W).multiply(O.cabeca.W0i).invert();
    for (const o of OLHOS) {
      const meu = o.eixo.x * lc > 0;                                            // é o olho do lado de quem vê?
      o.prox -= dt;
      if (o.prox <= 0) { o.prox = .7 + Math.random() * 2.3; const a = (Math.random() * 2 - .6) * .62, b = (Math.random() * 2 - 1) * .34;
        o.livre.set(o.eixo.x * Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); }
      const d = v1.copy(o.livre);
      const frenteO = v2.set(o.eixo.x * .82, .1 + Math.sin(X.olhoCima * G), .58 + X.olhoFrente * .02).normalize();
      d.lerp(frenteO, lim(anda * .8 + Math.abs(X.olhoCima) * .04 + Math.abs(X.olhoFrente) * .04 + fala * .5, 0, 1));
      if (olhaAlvo > 0) { v3.copy(alvoM).sub(O.cabeca.X).normalize().applyQuaternion(qh); d.lerp(v3, olhaAlvo * (v3.dot(o.eixo) > -.35 ? 1 : .35)); }
      const oc = Math.max(encara, s.olhaCamera || 0);
      if (oc > .01) { v3.copy(camM).applyQuaternion(qh); d.lerp(v3, oc * (meu || v3.dot(o.eixo) > -.2 ? 1 : .25)); }
      d.lerp(o.eixo, Math.max(o.eixo.x < 0 ? X.pCam * (lc < 0 ? 1 : 0) + X.pFora * (lc < 0 ? 0 : 1) : X.pCam * (lc < 0 ? 0 : 1) + X.pFora * (lc < 0 ? 1 : 0), 0) * .9);
      d.normalize();
      const an = Math.acos(lim(d.dot(o.eixo), -1, 1)), mxo = 50 * G;
      if (an > mxo) { v3.copy(d).addScaledVector(o.eixo, -d.dot(o.eixo)).normalize(); d.copy(o.eixo).multiplyScalar(Math.cos(mxo)).addScaledVector(v3, Math.sin(mxo)); }
      o.dir.lerp(d, Math.min(1, dt * 16)).normalize();
      gira(O[o.n], q1.setFromUnitVectors(o.eixo, o.dir));
    }
    // pálpebras: piscada e expressão
    let pisca = s.pisca;
    if (pisca === undefined) { E.proxPisca -= dt; if (E.proxPisca <= 0) { E.piscaAuto = .22; E.proxPisca = 2.4 + Math.random() * 3.6; } if (E.piscaAuto > 0) E.piscaAuto = Math.max(0, E.piscaAuto - dt); pisca = E.piscaAuto > 0 ? Math.sin(Math.PI * (1 - E.piscaAuto / .22)) : 0; }
    const pE = lc < 0 ? X.pCam : X.pFora, pD = lc < 0 ? X.pFora : X.pCam;
    U.uOlho.value.set(Math.max(pE, pisca), Math.max(pD, pisca), X.arco, lim((boca + 12.5) / 5, 0, 1));

    // ----- cauda: espiral que afrouxa andando, com atraso de ponta a ponta -----
    const enr = mola(E.enr, X.cauda * (1 - .26 * w - .06 * anda) * (1 - .4 * voo) + .03 * Math.sin(t * 1.1), 7, dt, .7);
    const e0 = -vgiro * .05 - rolo * .4, e1 = lim(-E.vy * .28, -.5, .5);
    E.cl[0] += (e0 - E.cl[0]) * Math.min(1, dt * 16); E.cv[0] += (e1 - E.cv[0]) * Math.min(1, dt * 16);
    for (let i = 1; i < NC; i++) { const k = Math.min(1, dt * (15 - .55 * i)); E.cl[i] += (E.cl[i - 1] - E.cl[i]) * k; E.cv[i] += (E.cv[i - 1] - E.cv[i]) * k; }
    let ax0 = 0, ay0 = 0, sobeC = 0;
    for (let i = 0; i < NC; i++) {
      const d = O['cauda' + (i + 1)];
      const onda = anda * (4.4 + 2.6 * w) * G * Math.sin(f2 - i * .5 + 2.6) * (1 - enr * .45) + (1 - anda) * .8 * G * Math.sin(t * .9 - i * .35);
      const ax = -(6 + 6.6 * i) * G * enr + (i === 0 ? (.16 * anda + .1 * voo) : 0) + E.cv[i] * (.05 + .012 * i);
      const ay = (i === 0 ? -yq * .7 : 0) + onda + E.cl[i] * (.1 + .02 * i);
      if (i === 0) { ax0 = ax; ay0 = ay; }
      gira(d, Qe(ax, ay, 0, q1));
    }
    // a espiral não pode afundar no chão: levanta a base da cauda até a ponta mais baixa encostar
    for (let k = 0; k < 3; k++) {
      let fundo = 0, dz = .3;
      for (let i = 0; i < NC; i++) { const d = O['cauda' + (i + 1)]; fk(d); const y = d.X.y - (.05 - .0028 * i) + CHAO; if (i > 0 && y < fundo) { fundo = y; dz = Math.max(.12, O.cauda1.X.z - d.X.z); } }
      if (fundo > -.002) break;
      sobeC += Math.atan2(-fundo, dz) * 1.05;
      gira(O.cauda1, Qe(ax0 + sobeC, ay0, 0, q1));
    }

    for (const d of ordem) { d.b.quaternion.copy(d.L); d.b.position.copy(d.P); }
    O.cabeca.b.scale.setScalar(CAB_ESC); O.olhoE.b.scale.setScalar(OLHO_ESC); O.olhoD.b.scale.setScalar(OLHO_ESC);
    renderer.render(cena, camera);
  }

  return {
    desenha, pronto: prontoP, erro: () => falhou,
    cor(hex) { corAlvo.set(hex); }, corJa(hex) { corAlvo.set(hex); corAgora.set(hex); },
    tamanho(n) { tamAtual = n; V = n / 2 / (S0 * (E.zoom || zoom0)); camera.left = -V; camera.right = V; camera.top = V; camera.bottom = -V; camera.updateProjectionMatrix(); pxAtual = 0; },
    luzes: { luz, contra, frente, amb, chao, piso },
  };
}

window.Camaleao3D = { cria, EXPR, S0 };
