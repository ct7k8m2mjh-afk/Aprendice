// fotos da página de aprovação: "antes" no site no ar, "depois" no site de desenvolvimento, no instante pedido
const fs = require('fs'), path = require('path'), { navegador, abre, cenaPronta } = require('./pagina.cjs'), I = path.join(__dirname, 'saida');
const EST = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'aluno-exemplo.json')))['aprendice.v1'];
const TUDO = { nce: ['G20?p=2', { pc: 12.9, note: 25.15, escuro: 999 }, [2.4, 8.8, 12.9, 999]], nc2: ['M04.5?p=3', { pc: 999, note: 23.6, escuro: 999 }, [4.35, 11, 19, 999]], nm2: ['M14.1', { pc: 999, note: 28.4, escuro: 999 }, [6.5, 19, 28.4, 999]], ncu: ['M11.1?p=2', { pc: 6.4, note: 8.2, escuro: 28.4 }, [3.7, 8.2, 13.4, 28.4]], npa: ['M05.2?p=1', JSON.parse(process.env.NPA || '{"pc":20,"note":12,"escuro":999}'), JSON.parse(process.env.NPAP || '[5,14,30,999]')], nco: ['M11.3?p=2', JSON.parse(process.env.NCO || '{"pc":2,"note":14,"escuro":999}'), JSON.parse(process.env.NCOP || '[2,10,16,999]')], nvv: ['M05.3?p=2', { pc: 6, note: 20.9, escuro: 20.9 }, [4.6, 11.8, 17.4, 20.9]],
  nvc: ['G20?p=2', { pc: 8.2, note: 18.6, escuro: 45.3 }, [8.2, 13, 18.6, 45.3]],
  nvx: ['G20?p=2', { pc: 8.25, note: 28.6, escuro: 99 }, [8.08, 8.4, 9.6, 99]],
  nvm: ['M02.2?p=1', { pc: 7.58, note: 25.12, escuro: 42.7 }, [3.2, 7.58, 18.4, 42.7]], nvw: ['M05.3?p=3', { pc: 14.2, note: 23.6, escuro: 99 }, [14.2, 18.8, 23.6, 99]], nvn: ['M02.2?p=1', { pc: 6.8, note: 24.9, escuro: 49.7 }, [2.4, 6.5, 24.9, 49.7]], nvq: ['M05.3?p=3', { pc: 12.5, note: 18.8, escuro: 23.6 }, [2, 6.4, 18.8, 23.6]],
  nvp: ['M05.3?p=3', JSON.parse(process.env.NVP || '{"pc":12.5,"note":18.8,"escuro":23.6}'), JSON.parse(process.env.NVPP || '[2,6.4,18.8,23.6]')] };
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
