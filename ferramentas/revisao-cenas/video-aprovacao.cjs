// vídeo de perto (30 quadros por segundo, 2x), quadro a quadro, no instante exato de cada quadro. Quatro páginas gravam trechos ao mesmo tempo (PAGINAS=n muda)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { navegador, cenaPronta } = require('./pagina.cjs'), P = require('./pagina.cjs');
const [, , k, rota] = process.argv, PAG = +process.env.PAGINAS || 4;
(async () => {
  const d = path.join(__dirname, 'saida', 'q-' + k); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); let N = 0, q;
  await Promise.all(Array.from({ length: PAG }, async (_, parte) => {
    const b = await navegador(), nc = b.newContext.bind(b); b.newContext = (o) => nc({ ...o, deviceScaleFactor: 2 }); const { p } = await P.abre(b, rota, [1440, 900], 'claro'); await cenaPronta(p); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForTimeout(200);
    q = await p.evaluate(() => { const st = document.createElement('style'); st.textContent = '.fo-folha.fo-esq .fo-regra,.fo-cena-pe button{visibility:hidden!important}'; document.head.append(st); const a = document.querySelector('.fo-folha.fo-esq').getBoundingClientRect(), f = document.querySelector('.fo-figura').getBoundingClientRect(); const x = Math.round(a.x + 10), width = 648, height = 402; return { x, y: Math.round(f.bottom + 4 - height), width, height }; });
    const dur = await p.evaluate(() => __cena.linha.dur), cdp = await p.context().newCDPSession(p); N = Math.ceil(dur * 30) + 1;
    for (let i = Math.floor(N * parte / PAG); i < Math.floor(N * (parte + 1) / PAG); i++) { const t = Math.min(dur, i / 30); await p.evaluate(([x]) => { __cena.ir(x); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, [t]);
      const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { ...q, scale: 2 }, optimizeForSpeed: true }); fs.writeFileSync(path.join(d, String(i).padStart(4, '0') + '.jpg'), Buffer.from(r.data, 'base64')); }
    await b.close();
  }));
  if (fs.readdirSync(d).length !== N) throw new Error('faltou quadro');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(d, '%04d.jpg'), '-vf', 'tpad=stop_mode=clone:stop_duration=2.5,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', path.join(__dirname, 'saida', k + 'D-video.mp4')]);
  fs.rmSync(d, { recursive: true, force: true }); console.log(k, N, q, (fs.statSync(path.join(__dirname, 'saida', k + 'D-video.mp4')).size / 1e6).toFixed(2) + ' MB'); })().catch((e) => { console.error(String(e).slice(0, 500)); process.exit(1); });
