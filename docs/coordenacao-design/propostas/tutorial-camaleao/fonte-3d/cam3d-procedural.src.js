// Camaleão do Aprendice em 3D (three.js). Modelo montado por código a partir das vistas do mascote
// (docs/mascote: frente, lado e costas): corpo alto e estreito, capacete, olhos de torre, cauda em espiral,
// três pintas creme, crista de contas. Nada é imagem: tudo é malha 3D com luz de verdade.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (a, n) => ((a % n) + n) % n;
const EIXO_Y = V(0, 1, 0), EIXO_Z = V(0, 0, 1);

/* interpola pares [u, a, b] */
function chaves(tab) {
  return (u) => {
    for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) {
      const p = tab[i - 1], q = tab[i]; let t = (u - p[0]) / (q[0] - p[0]); t = t * t * (3 - 2 * t);
      return [p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    }
    const l = tab[tab.length - 1]; return [l[1], l[2]];
  };
}

/* tubo de seção oval ao longo de uma curva no plano x–y: corpo e cauda */
function tubo(curva, n, raio, seg, crista, fechaFim) {
  const pos = [], uv = [], idx = [], quadros = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curva.getPointAt(u), t = curva.getTangentAt(u);
    const nx = t.y, ny = -t.x, [ry, rz] = raio(u);
    quadros.push({ p, nx, ny, ry, rz, u });
    for (let j = 0; j <= seg; j++) {
      const f = j / seg * Math.PI * 2, c = Math.cos(f), s = Math.sin(f);
      const r = ry * (1 + crista * Math.pow(Math.max(0, c), 10));
      pos.push(p.x + nx * r * c, p.y + ny * r * c, rz * s); uv.push(u, j / seg);
    }
  }
  const W = seg + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) {
    const a = i * W + j, b = a + W;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  if (fechaFim) { // ponta fechada
    const p = curva.getPointAt(1); const c = pos.length / 3; pos.push(p.x, p.y, 0); uv.push(1, .5);
    for (let j = 0; j < seg; j++) idx.push(n * W + j, c, n * W + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // costura (j = 0 e j = seg são o mesmo ponto): iguala as normais
  const nor = g.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const a = i * W, b = a + seg;
    const x = nor.getX(a) + nor.getX(b), y = nor.getY(a) + nor.getY(b), z = nor.getZ(a) + nor.getZ(b), l = Math.hypot(x, y, z) || 1;
    nor.setXYZ(a, x / l, y / l, z / l); nor.setXYZ(b, x / l, y / l, z / l);
  }
  return { g, quadros };
}

/* a forma da cabeça: uma esfera esticada no focinho e puxada para cima e para trás no capacete */
function cabecaP(dx, dy, dz) {
  let x = dx * 24, y = dy * 15, z = dz * 15.5;
  if (dx > 0) { const k = dx * dx; x *= 1 + .16 * dx; y *= 1 - .30 * k; z *= 1 - .34 * k; }
  if (dy > 0) {
    const w = Math.pow(dy, 2.1);
    y += 37 * w; x -= 13 * w; z *= 1 - .8 * Math.pow(dy, 1.35);
  } else { y *= 1.12; z *= 1 + .06 * (-dy); }
  return V(x, y, z);
}
const dirEsf = (lon, lat) => { const c = Math.cos(lat); return [Math.cos(lon) * c, Math.sin(lat), Math.sin(lon) * c]; };
const BOCA = (lon) => Math.asin(-.25 + .085 * (1 - Math.cos(lon)));   // linha da boca: sobe um pouco para trás (sorriso)
function cabecaLL(lon, lat) { const d = dirEsf(lon, lat); return cabecaP(d[0], d[1], d[2]); }
function normalLL(lon, lat) {
  const e = .01, a = cabecaLL(lon + e, lat).sub(cabecaLL(lon - e, lat)), b = cabecaLL(lon, lat + e).sub(cabecaLL(lon, lat - e));
  const n = a.cross(b).normalize(); const p = cabecaLL(lon, lat);
  if (n.dot(p) < 0) n.negate(); return n;
}
/* metade de cima (parte = 1) ou queixo (parte = -1): o que passa da linha da boca vira o céu/assoalho da boca */
function geoCabeca(parte) {
  const NL = 72, NA = 48, pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= NA; i++) {
    const lat = Math.PI / 2 - i / NA * Math.PI;
    for (let j = 0; j <= NL; j++) {
      const lon = j / NL * Math.PI * 2 - Math.PI, m = BOCA(lon);
      const fora = parte > 0 ? lat < m : lat > m;
      let p, n;
      if (!fora) { p = cabecaLL(lon, lat); n = normalLL(lon, lat); }
      else {
        const q = lim(Math.abs(lat - m) / .9, 0, 1), r = cabecaLL(lon, m);
        p = V(r.x * (1 - q) + 2 * q, r.y, r.z * (1 - q));
        n = q < .06 ? normalLL(lon, m) : V(0, -parte, 0);
      }
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(j / NL, i / NA);
    }
  }
  const W = NL + 1;
  for (let i = 0; i < NA; i++) for (let j = 0; j < NL; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); return g;
}

/* texturas pintadas em canvas: tons de cinza que multiplicam a cor da pele (assim ele troca de cor na hora) */
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function texPele(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  pinta(x, w, h);
  // escamas: bolinhas em colmeia
  const r = rnd(7);
  for (let yy = 0, k = 0; yy < h + 6; yy += 5.2, k++) for (let xx = (k % 2) * 3; xx < w + 6; xx += 6) {
    const l = r();
    x.fillStyle = l > .5 ? `rgba(255,255,235,${(.05 + .10 * (l - .5)).toFixed(3)})` : `rgba(20,40,10,${(.05 + .12 * (.5 - l)).toFixed(3)})`;
    x.beginPath(); x.arc(xx, yy, 2.1, 0, 7); x.fill();
    x.strokeStyle = 'rgba(15,30,8,.10)'; x.lineWidth = .6; x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.flipY = false; return t;
}
function texRelevo(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#555'; x.fillRect(0, 0, w, h);
  for (let yy = 0, k = 0; yy < h + 6; yy += 5.2, k++) for (let xx = (k % 2) * 3; xx < w + 6; xx += 6) {
    const g = x.createRadialGradient(xx, yy, 0, xx, yy, 2.8); g.addColorStop(0, '#fff'); g.addColorStop(1, '#555');
    x.fillStyle = g; x.beginPath(); x.arc(xx, yy, 2.8, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function cria(canvas, tam) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!renderer.getContext()) return null;
  } catch (e) { return null; }
  const S = tam / 2;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const cena = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-S, S, S, -S, -800, 800); camera.position.set(0, 0, 400); camera.lookAt(0, 0, 0);
  try { const pm = new THREE.PMREMGenerator(renderer); cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .55; } catch (e) {}
  cena.add(new THREE.HemisphereLight(0xffffff, 0x6f7a50, .55));
  const chave = new THREE.DirectionalLight(0xfff6e2, 2.3); chave.position.set(-160, 300, 330); cena.add(chave);
  const contra = new THREE.DirectionalLight(0xdfe9ff, 1.1); contra.position.set(120, 160, -320); cena.add(contra);
  const enche = new THREE.DirectionalLight(0xffffff, .45); enche.position.set(260, -40, 240); cena.add(enche);

  /* ---------- materiais ---------- */
  const relevo = texRelevo(512, 256);
  const mapaCorpo = texPele(1024, 512, (x, w, h) => {
    // costas mais escuras, barriga clara e amarelada (v = 0 e 1 no alto; .5 embaixo)
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#b9bfae'); g.addColorStop(.22, '#d4d8c6'); g.addColorStop(.5, '#fffbd8'); g.addColorStop(.78, '#d4d8c6'); g.addColorStop(1, '#b9bfae');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // faixas verticais escuras, mais fortes nas costas, sumindo na barriga
    const fz = x.createLinearGradient(0, 0, 0, h);
    fz.addColorStop(0, 'rgba(44,78,30,.62)'); fz.addColorStop(.34, 'rgba(44,78,30,.50)'); fz.addColorStop(.46, 'rgba(44,78,30,0)'); fz.addColorStop(.54, 'rgba(44,78,30,0)'); fz.addColorStop(.66, 'rgba(44,78,30,.50)'); fz.addColorStop(1, 'rgba(44,78,30,.62)');
    x.fillStyle = fz;
    [.14, .34, .54, .74, .93].forEach((u, i) => {
      const cx = u * w, l = (i % 2 ? 52 : 70);
      x.beginPath(); x.moveTo(cx - l / 2, 0);
      for (let yy = 0; yy <= h; yy += 16) x.lineTo(cx - l / 2 + 7 * Math.sin(yy * .035 + i), yy);
      for (let yy = h; yy >= 0; yy -= 16) x.lineTo(cx + l / 2 + 7 * Math.sin(yy * .03 + i * 2), yy);
      x.closePath(); x.fill();
    });
  });
  const mapaCauda = texPele(1024, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#bcc2b0'); g.addColorStop(.5, '#f4f2cf'); g.addColorStop(1, '#bcc2b0');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(44,78,30,.52)';
    for (let u = .03; u < 1; u += .066) x.fillRect(u * w, 0, w * .032, h);
  });
  const mapaCabeca = texPele(1024, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c2c8b4'); g.addColorStop(.45, '#d6dac8'); g.addColorStop(.62, '#f6f3cf'); g.addColorStop(1, '#fffbd8');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // duas faixas escuras no capacete (dos dois lados)
    x.fillStyle = 'rgba(38,66,26,.5)';
    [.20, .80].forEach(u => { x.beginPath(); x.ellipse(u * w, h * .16, w * .035, h * .17, 0, 0, 7); x.fill(); });
  });
  const cor0 = new THREE.Color('#74B53C');
  const mats = [];
  const pele = (mapa, rep) => {
    const m = new THREE.MeshStandardMaterial({ color: cor0.clone(), map: mapa || null, bumpMap: relevo, bumpScale: 1.1, roughness: .58, metalness: 0 });
    m.userData.f = mapa ? 1 : .84; mats.push(m); return m;
  };
  const mCorpo = pele(mapaCorpo), mCauda = pele(mapaCauda), mCabeca = pele(mapaCabeca), mLiso = pele(null), mPerna = mLiso;
  const mCreme = new THREE.MeshStandardMaterial({ color: '#EADFB2', roughness: .6 });
  const mLima = new THREE.MeshStandardMaterial({ color: '#DCE04A', roughness: .5, emissive: '#3a3c00', emissiveIntensity: .25 });
  const mBoca = new THREE.MeshStandardMaterial({ color: '#B5505C', roughness: .5 });
  const mEscuro = new THREE.MeshStandardMaterial({ color: '#1c3310', roughness: .7 });
  const mIris = new THREE.MeshStandardMaterial({ color: '#D8922E', roughness: .18, metalness: .05, emissive: '#5a3406', emissiveIntensity: .35 });
  const mPupila = new THREE.MeshStandardMaterial({ color: '#050505', roughness: .08 });
  const mBrilho = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  /* ---------- hierarquia ---------- */
  const g0 = new THREE.Group(), gIncl = new THREE.Group(), gGiro = new THREE.Group(), gCorpo = new THREE.Group();
  cena.add(g0); g0.add(gIncl); gIncl.add(gGiro); gGiro.add(gCorpo);
  gIncl.rotation.x = .2; gGiro.position.y = 4;

  // sombra no chão
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.scale.set(170, 46, 1); s.position.set(-6, .4, 0); s.renderOrder = -1; gGiro.add(s); }

  // corpo
  const cCorpo = new THREE.CatmullRomCurve3([V(44, 43, 0), V(28, 45, 0), V(8, 46, 0), V(-12, 45, 0), V(-30, 41.5, 0), V(-46, 37.5, 0)]);
  const rCorpo = chaves([[0, 11, 9.5], [.2, 18.5, 13], [.47, 24.5, 16.5], [.74, 20.5, 14], [1, 9.2, 7.6]]);
  const corpo = tubo(cCorpo, 56, rCorpo, 40, .10, false);
  gCorpo.add(new THREE.Mesh(corpo.g, mCorpo));
  // cauda (grupo próprio, para balançar)
  const cCauda = new THREE.CatmullRomCurve3([V(-41, 38.6, 0), V(-53, 38, 0), V(-67, 36.5, 0), V(-79, 30.5, 0), V(-85, 19.5, 0), V(-82, 8.5, 0), V(-72, 4, 0), V(-62.5, 8.5, 0), V(-61, 17, 0), V(-66.5, 20.5, 0), V(-71.5, 17, 0), V(-69, 13, 0)]);
  const rCauda = chaves([[0, 9.6, 7.6], [.22, 6.8, 6.2], [.6, 4.6, 4.4], [1, 1.5, 1.5]]);
  const cauda = tubo(cCauda, 110, rCauda, 20, .04, true);
  const PIVO_CAUDA = V(-41, 38.6, 0);
  cauda.g.translate(-PIVO_CAUDA.x, -PIVO_CAUDA.y, 0);
  const gCauda = new THREE.Group(); gCauda.position.copy(PIVO_CAUDA); gCauda.add(new THREE.Mesh(cauda.g, mCauda)); gCorpo.add(gCauda);

  // crista de contas nas costas e começo da cauda
  const conta = new THREE.SphereGeometry(1, 10, 8);
  function contas(lista, pai, mat) {
    const im = new THREE.InstancedMesh(conta, mat || mCreme, lista.length), d = new THREE.Object3D();
    lista.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.scale.set(c[3], (c[4] || c[3]), c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    pai.add(im); return im;
  }
  { const l = []; for (let i = 3; i < corpo.quadros.length - 1; i += 2) { const q = corpo.quadros[i]; const r = q.ry * 1.10; l.push([q.p.x + q.nx * r, q.p.y + q.ny * r, 0, 1.9, 2.5]); } contas(l, gCorpo);
    const lc = []; for (let i = 2; i < 34; i += 3) { const q = cauda.quadros[i]; const r = q.ry * 1.04; lc.push([q.p.x + q.nx * r - PIVO_CAUDA.x, q.p.y + q.ny * r - PIVO_CAUDA.y, 0, 1.5, 1.9]); } contas(lc, gCauda);
    // contas da garganta e da barriga (crista de baixo)
    const lb = []; for (let i = 2; i < 30; i += 3) { const q = corpo.quadros[i]; lb.push([q.p.x - q.nx * q.ry, q.p.y - q.ny * q.ry, 0, 1.3]); } contas(lb, gCorpo); }
  // três pintas creme de cada lado
  [[.34, 62], [.47, 58], [.60, 61]].forEach(([u, graus]) => [1, -1].forEach(lado => {
    const q = corpo.quadros[Math.round(u * 56)], f = graus * Math.PI / 180;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mCreme);
    m.position.set(q.p.x + q.nx * q.ry * Math.cos(f), q.p.y + q.ny * q.ry * Math.cos(f), lado * (q.rz * Math.sin(f) - .2));
    m.scale.set(4.1, 3.2, 1.1); m.rotation.x = -lado * .42; gCorpo.add(m);
  }));

  /* ---------- cabeça ---------- */
  const PESCOCO = V(40, 46, 0), CENTRO = V(11, 6, 0);
  const gCabeca = new THREE.Group(); gCabeca.position.copy(PESCOCO); gCabeca.scale.setScalar(1.14); gCorpo.add(gCabeca);
  const gCranio = new THREE.Group(); gCranio.position.copy(CENTRO); gCabeca.add(gCranio);
  gCranio.add(new THREE.Mesh(geoCabeca(1), mCabeca));
  const EIXO_BOCA = cabecaLL(Math.PI * .72, BOCA(Math.PI * .72)); EIXO_BOCA.z = 0;
  const gQueixo = new THREE.Group(); gQueixo.position.copy(EIXO_BOCA); gCranio.add(gQueixo);
  { const q = geoCabeca(-1); q.translate(-EIXO_BOCA.x, -EIXO_BOCA.y, 0); gQueixo.add(new THREE.Mesh(q, mCabeca)); }
  // dentro da boca (aparece quando ele fala)
  { const ceu = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mBoca); ceu.scale.set(18, 1.6, 9.5); ceu.position.set(6, -3.6, 0); gCranio.add(ceu);
    const ling = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({ color: '#E2848C', roughness: .45 })); ling.scale.set(13, 2.2, 6.5); ling.position.set(9 - EIXO_BOCA.x, -1.6 - EIXO_BOCA.y, 0); gQueixo.add(ling); }
  // linha da boca (lábio) e narinas
  [1, -1].forEach(lado => { const pts = []; for (let l = 0; l <= 2.15; l += .1) pts.push(cabecaLL(lado * l, BOCA(l)).multiplyScalar(1.006));
    gCranio.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .55, 6), mEscuro));
    const n = new THREE.Mesh(conta, mEscuro); n.position.copy(cabecaLL(lado * .2, .13)); n.scale.setScalar(.75); gCranio.add(n); });
  // contas: aresta da frente do capacete (do focinho ao pico), aresta de trás e a borda sobre os olhos
  { const l = [];
    for (let a = .16; a <= 1.5; a += .075) { const p = cabecaLL(0, a); l.push([p.x, p.y, 0, 1.45]); }
    for (let a = 1.62; a <= 2.75; a += .085) { const d = [Math.cos(a), Math.sin(a), 0], p = cabecaP(d[0], d[1], d[2]); l.push([p.x, p.y, 0, 1.55]); }
    [1, -1].forEach(lado => { for (let k = 0; k <= 13; k++) { const t = k / 13, lon = lado * (.42 + 1.75 * t), lat = .40 + .5 * Math.sin(t * Math.PI) * .55 + .12 * t; const p = cabecaLL(lon, lat); l.push([p.x, p.y, p.z, 1.05]); } });
    contas(l, gCranio); }
  // risco lima no capacete e na bochecha
  [1, -1].forEach(lado => {
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(cabecaLL(lado * (2.05 - .25 * t), .50 + .62 * t).multiplyScalar(1.012)); }
    gCranio.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.25, 6), mLima));
    const p2 = []; for (let k = 0; k <= 6; k++) { const t = k / 6; p2.push(cabecaLL(lado * (1.9 - .9 * t), -.05 - .10 * Math.sin(t * Math.PI)).multiplyScalar(1.01)); }
    gCranio.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p2), 20, .9, 6), mLima));
  });
  // olhos de torre: cada um gira sozinho
  const olhos = [1, -1].map(lado => {
    const base = cabecaLL(lado * 1.02, .12), eixo = V(.30, .10, lado).normalize();
    const g = new THREE.Group(); g.position.copy(base).addScaledVector(eixo, -2.6); gCranio.add(g);
    const giro = new THREE.Group(); g.add(giro);
    const torre = new THREE.Mesh(new THREE.SphereGeometry(11.6, 32, 24), mLiso); torre.scale.set(1, 1, .84); giro.add(torre);
    [[9.6, 4.0], [8.0, 6.4]].forEach(([r, z]) => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, .5, 6, 36), mEscuro); a.position.z = z; a.material = mLiso; a.scale.z = .8; giro.add(a); });
    const bola = new THREE.Group(); bola.position.z = 5.6; giro.add(bola);
    bola.add(new THREE.Mesh(new THREE.SphereGeometry(6.3, 28, 20), mIris));
    const pup = new THREE.Mesh(new THREE.SphereGeometry(3.7, 20, 16), mPupila); pup.position.z = 3.2; pup.scale.z = .85; bola.add(pup);
    const br = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), mBrilho); br.position.set(-2.0, 2.3, 5.7); bola.add(br);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(6.2, .8, 8, 36), mEscuro); aro.position.z = 7.3; giro.add(aro);
    return { g, giro, bola, repouso: eixo.clone(), q0: new THREE.Quaternion().setFromUnitVectors(EIXO_Z, eixo), lado, atual: eixo.clone() };
  });

  /* ---------- pernas ---------- */
  const L1 = 22, L2 = 22;
  const PERNAS = [
    { hx: 24, hz: 10, pz: 13, fase: 0, frente: true },
    { hx: 24, hz: -10, pz: -13, fase: .5, frente: true },
    { hx: -28, hz: 10.5, pz: 13, fase: .54, frente: false },
    { hx: -28, hz: -10.5, pz: -13, fase: .04, frente: false },
  ];
  const gPernas = new THREE.Group(); gGiro.add(gPernas);
  for (const p of PERNAS) {
    p.coxa = new THREE.Mesh(new THREE.CapsuleGeometry(4.1, L1, 6, 14), mPerna); p.canela = new THREE.Mesh(new THREE.CapsuleGeometry(3.3, L2, 6, 14), mPerna);
    p.pe = new THREE.Group();
    const dedo = new THREE.CapsuleGeometry(2.35, 5.2, 5, 10);
    const a = new THREE.Mesh(dedo, mLiso), b = new THREE.Mesh(dedo, mLiso);
    a.rotation.set(0, -.35 * Math.sign(p.pz), Math.PI / 2 - .12); a.position.set(4.2, -.4, 1.6 * Math.sign(p.pz));
    b.rotation.set(0, -.35 * Math.sign(p.pz), Math.PI / 2 + .12); b.position.set(-4.2, -.4, -1.6 * Math.sign(p.pz));
    p.pe.add(a, b, new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 10), mLiso));
    gPernas.add(p.coxa, p.canela, p.pe);
  }
  const tA = V(), tB = V(), tC = V(), tD = V(), qT = new THREE.Quaternion();
  function osso(m, a, b) { m.position.copy(a).add(b).multiplyScalar(.5); tD.copy(b).sub(a).normalize(); m.quaternion.setFromUnitVectors(EIXO_Y, tD); }
  function ik(quadril, pe, dica, joelho) {
    tA.copy(pe).sub(quadril); let d = tA.length(); const max = L1 + L2 - .6;
    if (d > max) { pe.copy(quadril).addScaledVector(tA, max / d); tA.copy(pe).sub(quadril); d = max; }
    tA.multiplyScalar(1 / d);
    const c = lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), s = Math.sqrt(1 - c * c);
    tB.copy(dica).addScaledVector(tA, -dica.dot(tA)).normalize();
    joelho.copy(quadril).addScaledVector(tA, L1 * c).addScaledVector(tB, L1 * s);
  }

  /* ---------- estado e desenho ---------- */
  const K = 1.16;
  const corAlvo = cor0.clone(), corAgora = cor0.clone();
  const E = { cabY: 0, cabZ: 0, boca: 0, quarto: .25, olhoPisca: 0 };
  const quadril = V(), pe = V(), joelho = V(), dica = V(), alvoM = V(), alvoL = V(), dirL = V();
  let largura = 0;

  function desenha(s, dt) {
    const px = Math.min(2, (window.devicePixelRatio || 1) * (s.escala || 1) * 1.25);
    const w = Math.round(tam * px);
    if (w !== largura) { largura = w; renderer.setPixelRatio(1); renderer.setSize(w, w, false); }
    // cor da pele: muda devagar
    corAgora.lerp(corAlvo, Math.min(1, dt * 3.2));
    for (const m of mats) m.color.copy(corAgora).multiplyScalar(m.userData.f);

    g0.rotation.z = s.rotZ; g0.scale.setScalar(s.k || K);
    // de lado ele fica um pouco virado para quem olha; parado e falando, vira mais
    const querQuarto = s.amp > .3 ? .24 : (s.falando ? .72 : .5);
    E.quarto += (querQuarto - E.quarto) * Math.min(1, dt * 3);
    const giro = s.giro - E.quarto * Math.cos(s.giro);
    gGiro.rotation.y = giro;
    const frenteCam = -Math.sin(giro);          // 1 = de frente para quem olha
    const ladoCam = Math.cos(giro) >= 0 ? 1 : -1; // qual lado do corpo está virado para a câmera (z local)

    const bob = s.amp * 1.4 * Math.cos(4 * Math.PI * s.fase);
    const balanco = (1 - s.amp) * 1.5 * Math.sin(s.t * 1.15);
    const pulo = s.pulo > 0 ? 11 * Math.sin(Math.PI * s.pulo) : 0;
    const bx = balanco, by = bob + pulo + (1 - s.amp) * .6 * Math.sin(s.t * 2.1);
    gCorpo.position.set(bx, by, 0);
    gCorpo.rotation.z = s.amp * .025 * Math.sin(2 * Math.PI * s.fase) + s.pata * .05;
    gCorpo.rotation.x = s.amp * .05 * Math.sin(2 * Math.PI * s.fase);
    gCauda.rotation.y = s.amp * .22 * Math.sin(2 * Math.PI * s.fase + 1) + (1 - s.amp) * .10 * Math.sin(s.t * .8);
    gCauda.rotation.z = (1 - s.amp) * .05 * Math.sin(s.t * .6) - s.pulo * .2;

    // pernas: no apoio o pé fica parado no chão; no passo ele sobe e vai para a frente
    const PASSO = s.passo, APOIO = .6;
    for (const p of PERNAS) {
      const ph = mod(s.fase + p.fase, 1); let fx, fy, inc = 0;
      if (ph < APOIO) { const u = ph / APOIO; fx = p.hx + PASSO / 2 - PASSO * u; fy = 0; }
      else { const u = (ph - APOIO) / (1 - APOIO), e = u * u * (3 - 2 * u); fx = p.hx - PASSO / 2 + PASSO * e; fy = 11 * Math.sin(Math.PI * u); inc = .35 * Math.sin(Math.PI * u); }
      const nx = p.hx + (p.frente ? 4 : -4);
      fx = nx + s.amp * (fx - nx); fy *= s.amp; inc *= s.amp;
      let fz = p.pz;
      if (p.frente && Math.sign(p.pz) === ladoCam && s.pata > .01) { fx += s.pata * 16; fy += s.pata * 30; fz += s.pata * 7 * ladoCam; inc -= s.pata * .7; }
      quadril.set(p.hx + bx * .8, 31 + by, p.hz); pe.set(fx, fy + 3.1, fz);
      dica.set(p.frente ? -1 : 1, .35, Math.sign(p.pz) * .42);
      ik(quadril, pe, dica, joelho);
      osso(p.coxa, quadril, joelho); osso(p.canela, joelho, pe);
      p.pe.position.copy(pe); p.pe.rotation.set(0, 0, inc);
    }

    // cabeça: vira para quem olha quando fala; acena de leve
    const paraCam = Math.atan2(-Math.cos(giro), -Math.sin(giro));  // giro do pescoço que aponta o focinho para a câmera
    const quanto = s.amp > .3 ? .10 : (s.falando ? .62 : .34);
    const alvoY = lim(Math.atan2(Math.sin(paraCam), Math.cos(paraCam)), -1.15, 1.15) * quanto * (1 - Math.abs(frenteCam) * .6);
    E.cabY += (alvoY - E.cabY) * Math.min(1, dt * 4);
    gCabeca.rotation.y = E.cabY;
    gCabeca.rotation.z = (1 - s.amp) * .03 * Math.sin(s.t * .9) + s.pata * .10 + s.amp * .03 * Math.sin(4 * Math.PI * s.fase + 1) + (s.falando ? .03 * Math.sin(s.t * 6) : 0);
    gCabeca.rotation.x = -E.cabY * .12 * ladoCam * 0;
    E.boca += ((s.fala * (.5 + .5 * Math.abs(Math.sin(s.t * 12)))) - E.boca) * Math.min(1, dt * 18);
    gQueixo.rotation.z = -E.boca * .30;

    // olhos: um olha para a parte do site que ele mostra, o outro para quem está vendo
    g0.updateMatrixWorld(true);
    for (const o of olhos) {
      const perto = o.lado === ladoCam || Math.abs(frenteCam) > .75;
      if (s.amp >= .5) dirL.set(.78, .02 + .1 * Math.sin(s.t * 1.7 + o.lado), o.lado * .62).normalize();   // andando: olha para a frente
      else {
        o.g.getWorldPosition(alvoM);
        if (s.alvo && !(perto && s.falando)) alvoM.set(s.alvo.x, -s.alvo.y, 80); else alvoM.z += 600;
        alvoL.copy(alvoM); gCranio.worldToLocal(alvoL);
        dirL.copy(alvoL).sub(o.g.position).normalize();
      }
      const ang = o.repouso.angleTo(dirL), maxA = 1.22;
      if (ang > maxA) dirL.copy(o.repouso).lerp(dirL, maxA / ang).normalize();
      o.atual.lerp(dirL, Math.min(1, dt * 7)).normalize();
      o.giro.quaternion.setFromUnitVectors(EIXO_Z, o.atual);
      const f = s.pisca;                       // a pele fecha em volta da íris
      o.bola.scale.setScalar(1 - .92 * f); o.bola.position.z = 5.6 - 4.6 * f;
    }
    renderer.render(cena, camera);
  }
  return { desenha, cor(hex) { corAlvo.set(hex); }, corJa(hex) { corAlvo.set(hex); corAgora.set(hex); } };
}
window.Camaleao3D = { cria };
