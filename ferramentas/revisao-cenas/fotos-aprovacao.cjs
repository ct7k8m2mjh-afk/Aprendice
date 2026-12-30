// fotos da página de aprovação: "antes" no site no ar, "depois" no site de desenvolvimento, no instante pedido
const fs = require('fs'), path = require('path'), { navegador, abre, cenaPronta } = require('./pagina.cjs'), I = path.join(__dirname, 'saida');
const EST = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'aluno-exemplo.json')))['aprendice.v1'];
const TUDO = { ncu: ['M11.1?p=2', { pc: 6.4, note: 8.2, escuro: 28.4 }, [3.7, 8.2, 13.4, 28.4]], npa: ['M05.2?p=1', JSON.parse(process.env.NPA || '{"pc":20,"note":12,"escuro":999}'), JSON.parse(process.env.NPAP || '[5,14,30,999]')], nco: ['M11.3?p=2', JSON.parse(process.env.NCO || '{"pc":2,"note":14,"escuro":999}'), JSON.parse(process.env.NCOP || '[2,10,16,999]')], ...Object.fromEntries([['nvv', 'lado'], ['nf2', 'alto'], ['nf3', 'papel']].map(([k, e]) => [k, ['M05.3?p=2&frase=' + e, { pc: 6, note: 20.9, escuro: 20.9 }, [4.6, 11.8, 17.4, 20.9]]])) };
const C = Object.fromEntries(process.argv.slice(2).map((k) => [k, TUDO[k]]));
const T = { pc: [1440, 900, 'claro'], note: [1366, 768, 'claro'], escuro: [1440, 900, 'escuro'] };
const icone = async () => {};
const vai = async (p, t) => { await p.evaluate((x) => __cena.ir(x), t); await icone(p, t >= await p.evaluate(() => __cena.linha.dur) - .01); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };
const caixa = (p) => p.evaluate(() => { document.querySelectorAll('.fo-folha.fo-esq .fo-regra').forEach((e) => { e.style.visibility = 'hidden'; }); const a = document.querySelector('.fo-folha.fo-esq').getBoundingClientRect(), f = document.querySelector('.fo-figura').getBoundingClientRect(); const x = a.x + 10, width = 648, height = width * 435 / 705; return { x, y: f.bottom + 4 - height, width, height }; });
(async () => { const b = await navegador(); await Promise.all(Object.entries(C).map(async ([k, [rota, ts, passos]]) => {
  for (const [v, [w, h, tema]] of Object.entries(T)) {
    { const { p, c } = await abre(b, rota, [w, h], tema); await cenaPronta(p); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForTimeout(200); await vai(p, ts[v]); await p.screenshot({ path: `${I}/${k}D-${v}.jpg`, quality: 88 });
      if (v === 'pc') { const q = await caixa(p), F = []; for (const t of passos) { await vai(p, t); F.push((await p.screenshot({ clip: q })).toString('base64')); }
        const g = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })).newPage(); await g.setContent(`<style>body{margin:0;background:#D3D6E3;display:grid;grid-template-columns:1fr 1fr;gap:10px;height:900px;box-sizing:border-box;padding:10px}div{overflow:hidden;border-radius:8px;background:#FAFAFB url() center;display:grid;place-items:center}img{width:100%;height:100%;object-fit:cover}</style>` + F.map((x) => `<div><img src="data:image/png;base64,${x}"></div>`).join('')); await g.waitForTimeout(200); await g.screenshot({ path: `${I}/${k}D-passos.jpg`, quality: 86, scale: 'css' }); }
      await c.close(); }
  } })); await b.close(); console.log(fs.readdirSync(I).length); })().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
