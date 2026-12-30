/**
 * Confere as folhas do livro de revisão no navegador: o que passa da folha, o que sai da caixa, o que sai da pauta, texto da
 * figura fora do desenho ou em cima de outro, e letra que a fonte não tem. Lê os arquivos de docs/revisao direto (não precisa
 * rodar revisao.py), com o site aberto em modo de desenvolvimento.
 *   node scripts/confere_folhas.cjs [--fotos <pasta>] [--tema escuro] [--telas 1440x900,1280x800] <M01.1 | M10.4 | todas> ...
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '../../docs/revisao/mat'), URL0 = process.env.SITE || 'http://localhost:5199';
const arg = process.argv.slice(2), op = (n, d) => { const i = arg.indexOf('--' + n); if (i < 0) return d; const v = arg[i + 1]; arg.splice(i, 2); return v; };
const fotos = op('fotos', ''), tema = op('tema', 'claro'), telas = op('telas', '1440x900,1280x800,1366x657,1440x789,1366x768,1280x720,1920x945').split(',').map((x) => x.split('x').map(Number));
const ler = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const temLicao = fs.readdirSync(path.join(RAIZ, 'licoes')).map((f) => f.slice(0, -5)), temFolha = fs.readdirSync(path.join(RAIZ, 'folhas')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const ids = arg.includes('todas') ? [...temLicao, ...temFolha] : arg;
/** roda na página */
function mede() {
  // o texto só do leitor de tela não ocupa lugar: sai da medida
  const st = document.createElement('style'); st.textContent = '.fo-mesa .sr{display:none!important}'; document.head.append(st);
  const P = [], fich = document.querySelector('.fo-fich'), k = +fich.style.zoom || 1, baixa = fich.classList.contains('fo-baixa'), prio = fich.classList.contains('fo-prio');
  const nome = (e) => ((e.textContent || '').trim().slice(0, 34) || e.className.baseVal || e.className);
  for (const f of fich.querySelectorAll('.fo-folha')) {
    if (f.scrollHeight > f.clientHeight + 1) P.push(`passa da folha ${f.classList.contains('fo-esq') ? 'esquerda' : 'direita'}: ${f.scrollHeight - f.clientHeight}px a mais`);
    const pe = f.querySelector('.fo-pe');
    if (pe && pe.lastElementChild && pe.lastElementChild.getBoundingClientRect().right > f.getBoundingClientRect().right - 20 * k) P.push('os botões do pé não cabem');
    if (pe) { const ant = pe.previousElementSibling; if (ant && !ant.classList.contains('fo-figura') && ant.getBoundingClientRect().bottom > pe.getBoundingClientRect().top + 3 * k) P.push('o texto encosta nos botões do pé'); }
    const topo = (e) => (e.getBoundingClientRect().top - f.getBoundingClientRect().top) / k;
    for (const [s, al] of [['p,h2,.fo-cuid,.fo-duas a,.fo-grupo a,.fo-figura', 2], [baixa ? '.fo-ex li' : prio ? '.fo-ex li,.fo-tab tr' : '.fo-ex li,.fo-tab tr,.fo-regra.fo-quadro tr', 27]]) for (const e of f.querySelectorAll(s)) { if (e.closest('.fo-cena') && !e.matches('.fo-figura') || e.dataset.justo !== undefined || e.previousElementSibling?.dataset?.justo !== undefined) continue; const d = ((topo(e) - al) % 30 + 30) % 30; if (d > (prio ? 2 : 1.6) && d < (prio ? 28 : 28.4)) P.push(`fora da pauta (${d.toFixed(1)}): ${nome(e)}`); }
  }
  fich.querySelectorAll('.fo-conta,.fo-regra .fo-g,.fo-regra .fo-t,.fo-regra .fo-n,h1,td,th,.fo-ex li>span,.fo-duas a').forEach((e) => { const m = e.closest('.fo-ex,.fo-tab,.fo-regra,.fo-folha').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); if (b.right > m.right - 4 * k) P.push(`sai da caixa (${Math.round((b.right - m.right) / k)}px): ${nome(e)}`); });
  fich.querySelectorAll('.fo-ex li').forEach((l) => { const s = l.children[1], c = l.children[2]; if (!s || !c) return; if (s.offsetHeight > l.offsetHeight + 2 || c.offsetHeight > l.offsetHeight + 4) P.push(`passo apertado (${s.offsetHeight} e ${c.offsetHeight} em ${l.offsetHeight}): ${nome(s)}`); if (s.offsetHeight > (prio ? 78 : 70)) P.push(`passo com mais de 3 linhas: ${nome(s)}`); });
  // a figura: nomes dentro do desenho e sem se cobrirem
  const svg = fich.querySelector('.fo-figura svg');
  if (svg) {
    const s = svg.getBoundingClientRect(), fo = svg.closest('.fo-folha').getBoundingClientRect(), ts = [...svg.querySelectorAll('text')].map((t) => ({ t, b: t.getBoundingClientRect() }));
    for (const { t, b } of ts) { if (b.left < fo.left + 8 * k || b.right > fo.right - 8 * k || b.top < s.top - 14 * k || b.bottom > Math.min(s.bottom + 24 * k, fo.bottom - 6 * k)) P.push(`figura: "${nome(t)}" sai do desenho`); }
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].b, b = ts[j].b, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 3 * k && h > 9 * k && !(ts[i].t.matches('.f-nota') && ts[j].t.matches('.f-nota'))) P.push(`figura: "${nome(ts[i].t)}" em cima de "${nome(ts[j].t)}"`); }
    const g = svg.querySelector('g').getBoundingClientRect(); if (g.bottom > s.bottom + 24 * k || g.top < s.top - 16 * k) P.push('figura: o desenho passa da altura dela');
  } else P.push('sem figura');
  // nenhum texto cinza (dono, 30/12/2026): a cor medida tem de ser a tinta ou uma cor de verdade
  if (prio) {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return cv.getImageData(0, 0, 1, 1).data; };
    const tinta = rgb(getComputedStyle(fich).color), fundo = rgb(getComputedStyle(fich.querySelector('.fo-folha')).backgroundColor), it = document.createTreeWalker(fich, NodeFilter.SHOW_TEXT), ja = new Set();
    for (let n; (n = it.nextNode());) { const e = n.parentElement; if (!n.data.trim() || ja.has(e)) continue; ja.add(e); const s = getComputedStyle(e), svg = e instanceof SVGElement, r = document.createRange(); r.selectNodeContents(n); if (!r.getBoundingClientRect().width || +s.opacity === 0 || s.visibility === 'hidden') continue;
      const c = rgb(svg ? s.fill : s.color), sat = Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]), d = (a) => Math.max(Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1]), Math.abs(c[2] - a[2])); if (sat < 28 && d(tinta) > 26 && d(fundo) > 40) P.push(`letra cinza (${c[0]},${c[1]},${c[2]}): ${nome(e)}`); }
  }
  const saida = { k: +k.toFixed(3), fig: svg ? svg.closest('.fo-figura').offsetHeight : 0, livre: (() => { const f = fich.querySelector('.fo-esq'), u = f.lastElementChild; return Math.round((f.getBoundingClientRect().bottom - u.getBoundingClientRect().bottom) / k); })(), P };
  st.remove(); return saida;
}
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ reducedMotion: 'reduce', deviceScaleFactor: 1 }), pg = await c.newPage();
  // PRIO=1: os tamanhos por importância (rev-prioridade-caderno); LETRA=2: a segunda letra das explicações (rev-letra-explicacao)
  if (process.env.PRIO) await pg.addInitScript((l) => { localStorage.setItem('fo-prio', '1'); if (l) localStorage.setItem('fo-letra', l); }, process.env.LETRA || '');
  await pg.addInitScript((t) => { localStorage.setItem('aprendice.v1', JSON.stringify({ versao: 8, perfil: { nome: 'Teste', email: 't@t.com', provasAlvo: ['enem'], meta: 50, criadoEm: 1 }, pref: { tema: t, menuFechado: false, ultimaMateria: null, regioes: null }, materias: {} })); }, tema);
  await pg.route('**/conteudo/mat/revisao/{folhas,licoes}/*.json', (r) => { const m = /(folhas|licoes)\/([^/]+)\.json/.exec(r.request().url()), f = path.join(RAIZ, m[1], decodeURIComponent(m[2]) + '.json'); return fs.existsSync(f) ? r.fulfill({ contentType: 'application/json', body: fs.readFileSync(f, 'utf8') }) : r.continue(); });
  await pg.route('**/conteudo/mat/revisao/indice.json', async (r) => { const x = await (await r.fetch()).json(); r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...x, licoes: temLicao, folhas: temFolha }) }); });
  let ruins = 0; const erros = []; pg.on('pageerror', (e) => erros.push(String(e)));
  for (const id of ids) {
    const lic = temLicao.includes(id), n = lic ? ler(path.join(RAIZ, 'licoes', id + '.json')).blocos.length : ler(path.join(RAIZ, 'folhas', id + '.json')).folhas.length;
    const pags = lic ? ['', ...Array.from({ length: n }, (_, i) => 's' + (i + 1))] : Array.from({ length: n }, (_, i) => (i ? String(i + 1) : ''));
    for (const [w, h] of telas) {
      await pg.setViewportSize({ width: w, height: h });
      for (const p of pags) {
        await pg.goto(`${URL0}/#/m/mat/geral/${id}${p ? '?p=' + p : ''}`);
        if (tema === 'escuro') await pg.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
        await pg.waitForSelector('.fo-fich', { timeout: 20000 }).catch(() => {});
        await pg.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))); await document.fonts.ready; await new Promise((r) => setTimeout(r, 120)); });
        const r = await pg.evaluate(mede).catch((e) => ({ P: ['não abriu: ' + String(e).slice(0, 200)] }));
        if (r.P.length) ruins++;
        console.log(`${r.P.length ? 'RUIM' : 'ok  '} ${id}${p ? ' ' + p : ''} ${w}x${h} figura ${r.fig}px, sobra ${r.livre}px na esquerda${r.P.map((x) => '\n     - ' + x).join('')}`);
        if (fotos) { fs.mkdirSync(fotos, { recursive: true }); await pg.screenshot({ path: path.join(fotos, `${id}${p ? '-' + p : ''}-${w}${h === 900 ? '' : 'x' + h}${tema === 'escuro' ? '-escuro' : ''}.png`) }); }
      }
    }
  }
  if (erros.length) console.log('ERROS NA PÁGINA:', [...new Set(erros)].join('\n'));
  console.log(ruins ? `${ruins} tela(s) com problema` : 'TUDO CERTO');
  await b.close(); process.exit(ruins || erros.length ? 1 : 0);
})();
