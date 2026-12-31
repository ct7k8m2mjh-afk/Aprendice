// proposta "Errou? Tente mais uma vez": fotos (antes e depois) e vídeo de 9 s, quadro a quadro.
// ANTES=http://127.0.0.1:4885 DEPOIS=http://127.0.0.1:4886 node segunda-chance.cjs fotos|video   (DEPOIS = site com o codigo.patch aplicado)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const EST = JSON.parse(JSON.parse(fs.readFileSync(path.join(__dirname, 'aluno-exemplo.json')))['aprendice.v1']), SAI = path.join(__dirname, 'saida');
const { ANTES = 'http://127.0.0.1:4885', DEPOIS = 'http://127.0.0.1:4886' } = process.env, MAT = 'mat/q/P7f8a7b01', BIO = 'bio/q/Pfa044d59';
const abre = async (b, site, rota, [w, h], tema, o = {}) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce', ...o })).newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.addInitScript((s) => localStorage.setItem('aprendice.v1', s), JSON.stringify({ ...EST, perfil: { ...EST.perfil, nome: 'Aluno' }, pref: { ...EST.pref, tema } }));
  if (o.relogio) await p.clock.install({ time: new Date('2026-12-30T12:00:00') });
  await p.goto(`${site}/#/m/${rota}`); await p.waitForSelector('.q-resp [role=radio]', { timeout: 60000 }); await p.waitForTimeout(2500); await p.evaluate(() => document.fonts.ready); return p;
};
const fotos = async (b) => {
  for (const [nome, site, rota, tela, tema] of [['scA-pc', ANTES, MAT, [1440, 900], 'claro'], ['scA-note', ANTES, MAT, [1366, 768], 'claro'], ['scA-escuro', ANTES, MAT, [1440, 900], 'escuro'], ['scA-note-escuro', ANTES, MAT, [1366, 768], 'escuro'],
    ['scD-pc', DEPOIS, MAT, [1440, 900], 'claro'], ['scD-note', DEPOIS, MAT, [1366, 768], 'claro'], ['scD-escuro', DEPOIS, MAT, [1440, 900], 'escuro'], ['scD-note-escuro', DEPOIS, MAT, [1366, 768], 'escuro'],
    ['scD-bio', DEPOIS, BIO, [1440, 900], 'claro'], ['scD-bio-escuro', DEPOIS, BIO, [1440, 900], 'escuro']]) {
    const p = await abre(b, site, rota, tela, tema); await p.keyboard.press('a'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(SAI, nome + '.jpg'), type: 'jpeg', quality: 88 }); console.log(nome); await p.context().close();
  }
};
const video = async (b) => {
  const p = await abre(b, DEPOIS, MAT, [1440, 900], 'claro', { reducedMotion: 'no-preference', relogio: true }), FPS = 30, d = path.join(SAI, 'sc-quadros'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d);
  await p.keyboard.press('a'); await p.clock.runFor(900); await p.waitForTimeout(400);
  const meio = async (s) => { const q = await p.locator(s).first().boundingBox(); return [q.x + q.width * 0.62, q.y + q.height * 0.62]; }, CONF = await meio('.btn-conf'), C = await meio('.q-bolhas .alt:nth-child(3)');
  await p.evaluate(() => { const i = document.createElement('i'); i.id = 'cursor'; i.innerHTML = '<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2v20l5.2-4.8 3.6 8 3.6-1.6-3.6-7.8H18z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'; i.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none'; document.body.append(i); window.__ini = new Map(); });
  const area = await p.evaluate(() => { const a = document.querySelector('.q-resp').closest('.cartao, .q-cartao, article, section')?.getBoundingClientRect(), l = document.querySelector('#q-lado').getBoundingClientRect(); return { esq: a ? a.left : 270, l: [l.left, l.top, l.right, l.bottom] }; });
  const x0 = Math.round(area.esq - 12), y0 = Math.round(area.l[1] - 12), clip = { x: x0, y: y0, width: 2 * Math.floor((area.l[2] + 12 - x0) / 2), height: 2 * Math.floor((area.l[3] + 12 - y0) / 2) }; console.log('recorte', clip);
  const s = (q) => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, entre = (a, b2, q) => [a[0] + (b2[0] - a[0]) * s(q), a[1] + (b2[1] - a[1]) * s(q)];
  const onde = (t) => (t < 4.2 ? CONF : t < 5 ? entre(CONF, C, (t - 4.2) / 0.7) : t < 5.2 ? C : entre(C, CONF, (t - 5.2) / 0.5)), toques = [[0, 'conf'], [5, 'C'], [5.8, 'conf']], N = 9 * FPS;
  for (let i = 0; i < N; i++) {
    const t = i / FPS; await p.clock.runFor(1000 / FPS);
    while (toques.length && t >= toques[0][0]) { const [, o] = toques.shift(); await p.locator(o === 'C' ? '.q-bolhas .alt:nth-child(3)' : '.btn-conf').first().click(); await p.clock.runFor(40); await p.mouse.move(5, 5); }
    const [x, y] = onde(t), aperta = [0, 5, 5.8].some((k) => t >= k && t < k + 0.12) ? 0.86 : 1;
    await p.evaluate(([x, y, k, t]) => { document.getElementById('cursor').style.transform = `translate(${x}px,${y}px) scale(${k})`; for (const a of document.getAnimations()) { if (!(a.timeline instanceof DocumentTimeline)) continue; if (!window.__ini.has(a)) { window.__ini.set(a, t); a.pause(); } const f = (t - window.__ini.get(a)) * 1000, fim = a.effect?.getComputedTiming().endTime ?? 0; if (f >= fim) a.finish(); else a.currentTime = f; } }, [x, y, aperta, t]);
    await p.screenshot({ path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92, clip });
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(d, '%04d.jpg'), '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', path.join(SAI, 'scD-video.mp4')]); fs.rmSync(d, { recursive: true, force: true });
};
(async () => { const b = await chromium.launch(); await (process.argv[2] === 'video' ? video(b) : fotos(b)); await b.close(); })().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
