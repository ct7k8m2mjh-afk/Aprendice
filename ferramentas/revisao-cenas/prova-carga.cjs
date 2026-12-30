/**
 * A página espera as imagens da cena? Troca, só no navegador do teste, a cena M05.2 por uma com imagem (nada muda nos arquivos):
 * demorada (a história espera), faltando (fica a figura pronta, parada) e sem imagem (começa como sempre).   node prova-carga.cjs
 */
const { navegador, abre } = require('./pagina.cjs'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), IMG = path.join(R, 'app/public/ilustracoes/flash2d/bio-d004.webp');
const res = [], ok = (n, c, d = '') => { res.push(c); console.log(`${c ? 'ok  ' : 'RUIM'} ${n}${d ? ': ' + d : ''}`); };
const caso = async (b, imagem) => {
  const { p, erros } = await abre(b, 'M01.1', [1440, 900], 'claro'); let pedida = 0, chegou = 0; await p.emulateMedia({ reducedMotion: 'no-preference' });
  if (imagem) {
    await p.route(/vivas\/M05\.2\.mjs/, async (r) => { const t = await (await r.fetch()).text(); return r.fulfill({ contentType: 'text/javascript', body: t.replace(/export const desenho = /, `export const pecas = ['prova/a'];\nconst antes_ = `) + `\nexport const desenho = (H, E = linha.fim) => '<g transform="translate(560 60)"><image class="f-img" href="ilustracoes/cenas/prova/a.webp" x="-40" y="-40" width="80" height="80"/></g>' + antes_(H, E);` }); });
    await p.route('**/ilustracoes/cenas/prova/a.webp', async (r) => { pedida ||= Date.now(); if (imagem === 'falta') return r.fulfill({ status: 404, body: '' }); await new Promise((f) => setTimeout(f, 900)); chegou = Date.now(); return r.fulfill({ contentType: 'image/webp', body: fs.readFileSync(IMG) }); });
  }
  await p.evaluate(() => { location.hash = '/m/mat/geral/M05.2?p=1'; }); await p.waitForSelector('.fo-cena'); return { p, erros, quando: () => [pedida, chegou] };
};
(async () => { const b = await navegador();
  await Promise.all([
    (async () => { const { p, erros, quando } = await caso(b, 'demora'); await p.waitForFunction(() => window.__cena?.r.t > 0, null, { timeout: 15000 }); const [, c] = quando(); ok('imagem demorada: a história só começa depois de ela chegar', c > 0, `imagem em ${c - quando()[0]} ms`); await p.waitForTimeout(400); ok('a imagem está pintada na cena', await p.evaluate(() => { const i = document.querySelector('.fo-cena image'); return !!i && i.getBoundingClientRect().width > 40; })); ok('sem erro na página', !erros.length, erros[0]); })(),
    (async () => { const { p } = await caso(b, 'falta'); await p.waitForTimeout(3000); const s = await p.evaluate(() => ({ des: document.querySelector('.fo-cena>svg>g').innerHTML.length, cena: !!window.__cena, pe: getComputedStyle(document.querySelector('.fo-cena-pe')).visibility })); ok('imagem que não existe: fica a figura pronta, parada, sem botão', s.des > 100 && !s.cena && s.pe === 'hidden'); })(),
    (async () => { const { p, erros } = await caso(b, null); await p.waitForFunction(() => window.__cena?.r.t > 0.3, null, { timeout: 15000 }); ok('cena sem imagem: toca como antes', !(await p.locator('.fo-cena image').count()) && !erros.length, erros[0]); })(),
  ]); await b.close(); const r = res.filter((x) => !x).length; console.log(r ? `${r} RUINS` : `TUDO CERTO (${res.length})`); process.exit(r ? 1 : 0); })().catch((e) => { console.error(String(e).slice(0, 500)); process.exit(1); });
