// Arte pintada da aba Revisão (maquete aprovada pelo dono, 03/12/2026): o papel rasgado com a tinta e a fita de cada
// cartaz e a aquarela do fundo. Tudo é desenhado aqui com filtros SVG (ruído, deslocamento, desfoque) e FOTOGRAFADO
// uma vez, com fundo transparente, para o site mostrar só imagens prontas (filtro SVG ao vivo trava a rolagem).
//
// Como rodar (na pasta app/; precisa de playwright e de python3 com pillow, os mesmos dos outros scripts):
//   node scripts/arte_revisao.cjs              -> grava os cartazes em src/assets/revisao/ (versionado)
//   node scripts/arte_revisao.cjs aquarela     -> só a aquarela (claro e escuro), que saiu do site (DESIGN.md, .rm-aq)
// Saída: cartaz-<matéria>-<claro|escuro>.webp (18), os únicos que o site usa. A aquarela só é gerada se for pedida.
// As cores vêm de docs/cores/paleta.json. As medidas abaixo são as da maquete numa janela de 1440 x 900.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');

const APP = path.resolve(__dirname, '..');
const SAIDA = path.join(APP, 'src/assets/revisao');
const PALETA = JSON.parse(fs.readFileSync(path.resolve(APP, '../docs/cores/paleta.json'), 'utf8')).materias;
const so = process.argv[2] || 'cartazes';

// ---------- texturas pintadas (ruído em data-URI): guache, pincelada, grão do papel ----------
const tx = ({ w = 600, h = 600, bf, oct = 3, seed = 1, rgb = [1, 1, 1], k = 1.6, o = 0.55, rot = 0 }) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${bf}' numOctaves='${oct}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 ${k} ${-o}'/></filter>${rot ? `<rect x='-60%' y='-60%' width='220%' height='220%' filter='url(#f)' transform='rotate(${rot} ${w / 2} ${h / 2})'/>` : `<rect width='100%' height='100%' filter='url(#f)'/>`}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, "'")}")`;
};
const TX = {
  nuvem: tx({ bf: '.006 .009', oct: 4, seed: 7, k: 2.2, o: 0.85 }),
  sombra: tx({ bf: '.007 .01', oct: 4, seed: 41, rgb: [0.08, 0.05, 0.02], k: 2.2, o: 0.9 }),
  pincel: tx({ w: 900, h: 600, bf: '.0035 .034', oct: 3, seed: 5, k: 2.6, o: 1.08 }),
  diag: tx({ w: 700, h: 700, bf: '.0018 .016', oct: 3, seed: 12, rgb: [0.1, 0.06, 0.02], k: 2.6, o: 1.08, rot: -58 }),
  diag2: tx({ w: 700, h: 700, bf: '.002 .02', oct: 3, seed: 33, k: 2.4, o: 1.06, rot: -38 }),
  grao: tx({ w: 300, h: 300, bf: '.85', oct: 2, seed: 3, rgb: [0.1, 0.07, 0.03], k: 1.2, o: 0.42 }),
  papel: tx({ w: 300, h: 300, bf: '.7', oct: 2, seed: 14, rgb: [0.35, 0.25, 0.12], k: 0.42, o: 0.16 }),
};

// ---------- cartazes ----------
// fileira de cima (grandes, com fita) e de baixo (pequenos); giro: só o papel e a tinta giram, o texto fica reto no site
const GRANDE = { w: 268, h: 392, pe: 115, nome: 42, linhas: 1, m: 7 };
const PEQUENO = { w: 214, h: 204, pe: 87, nome: 29, linhas: 1, m: 7 };
const CARTAZES = [
  { id: 'mat', t: GRANDE, i: 1, giro: -0.6, fita: { x: 64, g: 3 } },
  { id: 'por', t: GRANDE, i: 2, giro: 0.4, fita: { x: 40, g: -2.5, w: 68 } },
  { id: 'qui', t: GRANDE, i: 3, giro: -0.3, fita: { x: 52, g: 2 } },
  { id: 'bio', t: GRANDE, i: 4, giro: 0.6, fita: { x: 22, g: -4 } },
  { id: 'fis', t: PEQUENO, i: 1, giro: 0.5 },
  { id: 'his', t: PEQUENO, i: 2, giro: -0.5 },
  { id: 'geo', t: PEQUENO, i: 3, giro: 0.4 },
  { id: 'ing', t: PEQUENO, i: 4, giro: -0.6 },
  { id: 'fs', t: { ...PEQUENO, pe: 108, nome: 25, linhas: 2 }, i: 5, giro: 0.4 },
];
/** Folga em volta do cartaz na foto (sombra do papel e fita): o CSS do site usa o mesmo número (--rm-folga). */
const FOLGA = 30;

const cssCartazes = (escuro) => `
  html, body { margin: 0; background: transparent; }
  body { --papel: ${escuro ? '#3A352C' : '#F7F0E0'}; --fita: ${escuro ? '#A99C7C' : '#E9DDBF'}; --esc: ${escuro ? '13%' : '0%'};
    --sombra: ${escuro ? '0 1px 1px rgba(0, 0, 0, .3), 0 18px 28px -16px rgba(0, 0, 0, .85)' : '0 1px 1px rgba(40, 28, 14, .12), 0 18px 26px -16px rgba(40, 28, 14, .5)'}; }
  .palco { position: relative; padding: ${FOLGA}px; display: inline-block; }
  .cz { position: relative; width: var(--w); height: var(--h);
    --cz0: color-mix(in srgb, var(--p) 88%, #1E150B);
    --cz: color-mix(in srgb, var(--cz0), #0E0A06 var(--esc));
    --cz-claro: color-mix(in srgb, var(--p) 56%, #FFF4DE);
    --cz-escuro: color-mix(in srgb, var(--p) 64%, #140D06); }
  .cz-bio { --cz0: color-mix(in srgb, var(--p) 86%, #10200C); --cz-claro: color-mix(in srgb, var(--p) 62%, #F4FFD9); --cz-escuro: color-mix(in srgb, var(--p) 38%, #0C1A08); --f2: .93; }
  .cz-fis { --cz0: color-mix(in srgb, var(--p) 72%, #4A1C02); --cz-escuro: color-mix(in srgb, var(--p) 40%, #2E1002); --f2: .92; }
  .cz-fs { --cz0: color-mix(in srgb, var(--p) 66%, #4A3204); --cz-escuro: color-mix(in srgb, var(--p) 30%, #2A1C02); --f2: .93; }
  .cz-ing { --cz-claro: color-mix(in srgb, var(--p) 34%, #FFD9CF); }
  .cz-qui { --cz-claro: color-mix(in srgb, var(--p) 40%, #FFE6F0); }
  .cz-por { --cz0: color-mix(in srgb, var(--p) 84%, #1E150B); }
  .papel { position: absolute; inset: 0; border-radius: 3px; filter: url(#corte); transform: rotate(var(--giro));
    background: ${TX.papel} 0 0 / 240px, var(--papel); box-shadow: var(--sombra); }
  .tinta { position: absolute; inset: 7px 7px 8px 6px; border-radius: 10px 5px 12px 4px; overflow: hidden; filter: url(#borda); transform: rotate(var(--giro));
    background: ${TX.grao} 0 0 / 260px, var(--cz); }
  .tinta::before, .tinta::after, .px { content: ''; position: absolute; display: block; inset: 0; }
  .tinta::before { background: ${TX.pincel} 0 0 / 1100px 700px, ${TX.nuvem} 30% 20% / 620px; opacity: .13; }
  .tinta::after { background: ${TX.sombra} 70% 80% / 560px; opacity: .2; }
  .px { background: ${TX.diag} 50% 50% / cover no-repeat, ${TX.diag2} 50% 50% / cover no-repeat; opacity: .17; }
  .par .px { transform: scaleX(-1); } .tri .px { transform: scaleY(-1); }
  .par .tinta::before { background-position: 60% 40%, 80% 70%; }
  .f { position: absolute; display: block; filter: url(#mancha); }
  .f1 { left: -18%; top: -12%; width: 86%; height: 56%; border-radius: 58% 42% 55% 45%; background: var(--cz-claro); opacity: .34; }
  /* demão escura atrás do nome: é ela que dá o contraste da letra creme */
  .f2 { left: -22%; bottom: calc(var(--pe) - var(--nome) - 40px); width: 144%; height: calc(var(--nome) + 98px); border-radius: 50%; background: var(--cz-escuro); opacity: var(--f2, .88); }
  .par .f1 { left: 30%; top: -8%; }
  .cz-qui .f1 { left: 2%; top: 22%; width: 80%; height: 46%; opacity: .36; }
  .cz-ing .f1 { left: -12%; top: -16%; width: 112%; height: 70%; opacity: .72; }
  .fita { position: absolute; top: -11px; left: var(--fx); width: var(--fw, 84px); height: 24px; background: ${TX.papel} 0 0 / 180px, var(--fita);
    transform: rotate(var(--fg)); filter: url(#giz); box-shadow: 0 1px 1px rgba(40, 28, 14, .12); }
`;
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
  <filter id="corte" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="borda" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="3" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="mancha" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="giz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`;
const htmlCartaz = (c) => {
  const { t } = c; const cl = `cz cz-${c.id}${c.i % 2 === 0 ? ' par' : ''}${c.i % 3 === 0 ? ' tri' : ''}`;
  const st = `--p:${PALETA[c.id].principal};--w:${t.w}px;--h:${t.h}px;--pe:${t.pe}px;--nome:${t.nome * t.linhas}px;--giro:${c.giro}deg`;
  const fita = c.fita ? `<i class="fita" style="--fx:${c.fita.x}%;--fg:${c.fita.g}deg${c.fita.w ? `;--fw:${c.fita.w}px` : ''}"></i>` : '';
  return `<div class="palco" id="p-${c.id}"><div class="${cl}" style="${st}"><i class="papel"></i><div class="tinta"><i class="px"></i><i class="f f1"></i><i class="f f2"></i></div>${fita}</div></div>`;
};

// ---------- aquarela do fundo ----------
// Pedido do dono (03/12/2026): "uma tinta se desfazendo, não uma mancha muito forte; o fundo não pode destacar mais que
// os ícones". Poucas áreas, bem diluídas: cada uma é uma forma larga que o ruído deforma, desfoca e "lava" (a água leva
// a tinta de uns cantos), sem anel de pigmento na borda e sem respingo. Tela de 1352 x 839 = o miolo da página
// (1132 x 839 na janela de 1440 x 900) com 120 px de sobra à esquerda e 100 à direita (o CSS usa as mesmas frações).
const AQ = { w: 1352, h: 839, x0: 120 };
// cx, cy, rx, ry no miolo; cor: matéria (nunca a do cartaz vizinho); f: quanto de tinta (1 = normal)
const MANCHAS = [
  { cor: 'geo', cx: 1010, cy: 120, rx: 250, ry: 150, g: -8, f: 1 },
  { cor: 'fs', cx: 360, cy: 96, rx: 330, ry: 62, g: -3, f: .9 },
  { cor: 'qui', cx: 40, cy: 360, rx: 170, ry: 190, g: 12, f: .9 },
  { cor: 'bio', cx: 470, cy: 532, rx: 330, ry: 74, g: 2, f: 1 },
  { cor: 'fis', cx: 930, cy: 520, rx: 250, ry: 70, g: -4, f: .95 },
  { cor: 'por', cx: 130, cy: 760, rx: 260, ry: 100, g: 5, f: .9 },
  { cor: 'mat', cx: 1010, cy: 770, rx: 250, ry: 90, g: -5, f: .85 },
];
const filtroAq = (i) => { const s = 7 + i * 13; return `
  <filter id="aq${i}" filterUnits="userSpaceOnUse" x="0" y="0" width="${AQ.w}" height="${AQ.h}" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".0042 .006" numOctaves="3" seed="${s}" result="n1"/>
    <feDisplacementMap in="SourceGraphic" in2="n1" scale="150" xChannelSelector="R" yChannelSelector="G" result="d1"/>
    <feTurbulence type="fractalNoise" baseFrequency=".017 .022" numOctaves="4" seed="${s + 3}" result="n2"/>
    <feDisplacementMap in="d1" in2="n2" scale="70" xChannelSelector="G" yChannelSelector="R" result="d2"/>
    <feGaussianBlur in="d2" stdDeviation="15" result="corpo"/>
    <feGaussianBlur in="d2" stdDeviation="3.2" result="veio"/>
    <feTurbulence type="fractalNoise" baseFrequency=".0055 .008" numOctaves="4" seed="${s + 11}" result="n3"/>
    <feColorMatrix in="n3" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -.72" result="agua"/>
    <feComposite in="corpo" in2="agua" operator="in" result="lavado"/>
    <feComponentTransfer in="veio" result="veio2"><feFuncA type="linear" slope=".55"/></feComponentTransfer>
    <feComposite in="veio2" in2="agua" operator="in" result="veio3"/>
    <feMerge><feMergeNode in="lavado"/><feMergeNode in="veio3"/></feMerge>
  </filter>`; };
const htmlAquarela = (escuro) => {
  const cor = (m) => escuro ? PALETA[m].texto_tema_escuro : PALETA[m].principal;
  const op = escuro ? 0.27 : 0.3;
  return `<!doctype html><html><body style="margin:0;background:transparent"><svg id="aq" xmlns="http://www.w3.org/2000/svg" width="${AQ.w}" height="${AQ.h}" viewBox="0 0 ${AQ.w} ${AQ.h}" style="display:block">
  <defs>${MANCHAS.map((_, i) => filtroAq(i)).join('')}
  ${MANCHAS.map((m, i) => `<radialGradient id="g${i}"><stop offset="0" stop-color="${cor(m.cor)}" stop-opacity="1"/><stop offset=".55" stop-color="${cor(m.cor)}" stop-opacity=".8"/><stop offset="1" stop-color="${cor(m.cor)}" stop-opacity=".25"/></radialGradient>`).join('')}</defs>
  ${MANCHAS.map((m, i) => `<g filter="url(#aq${i})" opacity="${(op * m.f).toFixed(3)}"><ellipse cx="${m.cx + AQ.x0}" cy="${m.cy}" rx="${m.rx}" ry="${m.ry}" fill="url(#g${i})" transform="rotate(${m.g} ${m.cx + AQ.x0} ${m.cy})"/></g>`).join('\n  ')}
  </svg></body></html>`;
};

// ---------- foto e conversão ----------
// escala < 1: a aquarela é toda desfocada, então vai com metade dos pontos (o CSS estica)
const webp = (png, alvo, q, escala = 1) => execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
e = float(sys.argv[4])
if e != 1:
    im = im.convert('RGBa').resize((round(im.width * e), round(im.height * e)), Image.LANCZOS).convert('RGBA')
im.save(sys.argv[2], 'WEBP', quality=int(sys.argv[3]), alpha_quality=85, method=6)
`, png, alvo, String(q), String(escala)]);

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arte-revisao-'));
  const browser = await chromium.launch();
  let total = 0;
  const grava = (png, nome, q, escala) => { const alvo = path.join(SAIDA, nome); webp(png, alvo, q, escala); const t = fs.statSync(alvo).size; total += t; console.log(nome, Math.round(t / 1024) + ' KB'); };
  for (const tema of ['claro', 'escuro']) {
    const escuro = tema === 'escuro';
    if (so !== 'aquarela') {
      const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
      await page.setContent(`<!doctype html><html><head><style>${cssCartazes(escuro)}</style></head><body>${DEFS}${CARTAZES.map(htmlCartaz).join('')}</body></html>`);
      await page.waitForTimeout(400);
      for (const c of CARTAZES) {
        const png = path.join(tmp, `cz-${c.id}-${tema}.png`);
        await (await page.$('#p-' + c.id)).screenshot({ path: png, omitBackground: true });
        grava(png, `cartaz-${c.id}-${tema}.webp`, 86);
      }
      await page.close();
    }
    if (so !== 'cartazes') {
      const page = await browser.newPage({ viewport: { width: AQ.w, height: AQ.h }, deviceScaleFactor: 1 });
      await page.setContent(htmlAquarela(escuro));
      await page.waitForTimeout(400);
      const png = path.join(tmp, `aq-${tema}.png`);
      await (await page.$('#aq')).screenshot({ path: png, omitBackground: true });
      grava(png, `aquarela-${tema}.webp`, 82, 0.6);
    }
  }
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('total', Math.round(total / 1024) + ' KB em', SAIDA);
})();
