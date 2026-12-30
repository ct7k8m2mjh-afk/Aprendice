/**
 * Prova no navegador de verdade: a peça ilustrada (figuras/ilustra.mjs) aguenta ser redesenhada 60 vezes por segundo, como a página faz
 * (innerHTML a cada quadro), sem piscar e sem perder o ritmo? Usa desenhos que já estão no site, só como teste.
 *   node prova-imagem.cjs [quantas peças paradas]
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), PUB = path.join(R, 'app/public/'), QT = +process.argv[2] || 60;
const FL = fs.readdirSync(PUB + 'ilustracoes/flash2d').filter((f) => f.endsWith('.webp')).slice(0, 8), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 760, height: 460 } }), erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.route('http://prova/**', (r) => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>body{margin:0;background:#FAFAFB}</style><svg width="700" height="420"><g id="g"></g></svg>' });
    if (u === '/ilustra.mjs') return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(R, 'docs/revisao/mat/folhas/figuras/ilustra.mjs'), 'utf8') });
    const m = /cenas\/prova\/(\d+)\.webp$/.exec(u); return r.fulfill({ contentType: 'image/webp', body: fs.readFileSync(PUB + 'ilustracoes/flash2d/' + FL[m[1]]) }); });
  await p.goto('http://prova/');
  const cdp = await p.context().newCDPSession(p), fotos = []; cdp.on('Page.screencastFrame', async (f) => { fotos.push(f.data); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  const roda = p.evaluate(async (QT) => {
    const M = await import('/ilustra.mjs'), g = document.getElementById('g'); window.__i = await Promise.all([...Array(8).keys()].map((k) => { const i = new Image(); i.src = `ilustracoes/cenas/prova/${k}.webp`; return i.decode().then(() => i); }));
    const des = (t) => { let o = ''; for (let k = 0; k < QT; k++) o += M.ilustra('prova/' + (k % 8), { x: 40 + 42 * (k % 15), y: 30 + 42 * Math.floor(k / 15), w: 40, h: 40 }); const q = (t % 2) / 2; return o + M.ilustra('prova/1', { ...M.anda([80, 330], [600, 330], q, 60), w: 90, h: 90, gira: 360 * q }) + M.enche('prova/2', { x: 350, y: 380, w: 70, h: 70 }, q); };
    g.innerHTML = des(0); await new Promise((r) => setTimeout(r, 300)); window.__vai = 1; const dt = [], custo = []; let a = 0, t0 = performance.now();
    await new Promise((fim) => { const f = (n) => { if (a) dt.push(n - a); a = n; const c = performance.now(); g.innerHTML = des((n - t0) / 1000); custo.push(performance.now() - c); if (n - t0 < 6000) requestAnimationFrame(f); else fim(); }; requestAnimationFrame(f); });
    const o = (x, k) => x.sort((u, v) => u - v)[Math.floor(x.length * k)]; return { quadros: dt.length, meio: o(dt, 0.5), p95: o(dt, 0.95), custo: o(custo, 0.95) };
  }, QT);
  await p.waitForFunction(() => window.__vai); await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 }); const r = await roda; await cdp.send('Page.stopScreencast');
  // nas fotos do que foi pintado, a parte parada tem de ser sempre a mesma: um quadro com peça faltando fica diferente
  const S = fs.mkdtempSync(path.join(require('os').tmpdir(), 'prova-')); fotos.forEach((f, i) => fs.writeFileSync(`${S}/${String(i).padStart(4, '0')}.png`, Buffer.from(f, 'base64')));
  const saida = execFileSync('python3', ['-c', `import sys,glob\nfrom PIL import Image,ImageChops\nF=sorted(glob.glob(sys.argv[1]+'/*.png'));h=int(sys.argv[2])\nA=Image.open(F[len(F)//2]).convert('L').crop((0,0,700,h));print(len(F),sum(1 for f in F if (ImageChops.difference(A,Image.open(f).convert('L').crop((0,0,700,h))).getextrema()[1]>40)), A.getextrema()[0])`, S, String(Math.min(190, 8 + 42 * Math.ceil(QT / 15)))]).toString().trim().split(' ').map(Number);
  fs.rmSync(S, { recursive: true }); await b.close();
  const ok = !erros.length && saida[1] === 0 && saida[2] < 200 && r.p95 < 25; console.log(`${QT + 2} peças: ${r.quadros} quadros, intervalo do meio ${r.meio.toFixed(1)} ms, 95% até ${r.p95.toFixed(1)} ms, montar cada um custa até ${r.custo.toFixed(1)} ms; ${saida[0]} fotos do que foi pintado, ${saida[1]} com peça faltando`, erros.join(' '), ok ? 'TUDO CERTO' : 'RUIM'); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
