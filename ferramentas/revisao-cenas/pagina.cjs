/** abre uma página do livro no site de desenvolvimento, lendo as folhas direto de docs/revisao (usado por quadros.cjs e toca.cjs) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const DOCS = require('path').join(__dirname, '../../docs/revisao/mat'), SITE = process.env.SITE || `http://127.0.0.1:${process.env.P || 4885}`; // SITE=https://… fotografa o que está no ar
const EST = JSON.parse(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'aluno-exemplo.json')))['aprendice.v1']);
exports.navegador = () => chromium.launch();
/** `reduz`: abre com "reduzir movimento" (sem a abertura do site, figura pronta) */
exports.abre = async (b, rota, [w, h], tema, { reduz = true, espera = true } = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduz ? 'reduce' : 'no-preference' }), p = await c.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|WebSocket/.test(m.text())) erros.push(m.text().slice(0, 300)); });
  await p.routeWebSocket(() => true, () => {}); // outro agente salvando um arquivo não recarrega a página no meio da prova
  await p.addInitScript((s) => localStorage.setItem('aprendice.v1', s), JSON.stringify({ ...EST, pref: { ...EST.pref, tema: tema === 'escuro' ? 'escuro' : 'claro' } }));
  if (!process.env.SITE) await p.route('**/conteudo/mat/revisao/{folhas,licoes}/*.json', (r) => { const m = /(folhas|licoes)\/([^/]+)\.json/.exec(r.request().url()), f = path.join(DOCS, m[1], decodeURIComponent(m[2]) + '.json'); if (!fs.existsSync(f)) return r.continue(); let t = fs.readFileSync(f, 'utf8');
    // FIG_DE=M11.1:2 põe a figura (e a cena) da página 2 da M11.1 em todas as folhas: serve para provar o tocador numa página que tem "Assistir"
    if (process.env.FIG_DE && m[1] === 'folhas') { const [id, n] = process.env.FIG_DE.split(':'), fig = JSON.parse(fs.readFileSync(path.join(DOCS, 'folhas', id + '.json'), 'utf8')).folhas[n - 1].fig, d = JSON.parse(t); d.folhas.forEach((x) => { x.fig = fig; }); t = JSON.stringify(d); }
    return r.fulfill({ contentType: 'application/json', body: t }); });
  await p.goto(`${SITE}/#/m/mat/geral/${rota}`); await p.waitForSelector('.fo-bt-ir', { timeout: 30000 });
  if (espera) { await p.waitForFunction(() => !document.querySelector('.abertura')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); }
  if (tema === 'escuro' && !(await p.evaluate(() => document.documentElement.dataset.theme === 'dark'))) throw new Error('não ficou escuro');
  return { p, c, erros };
};
exports.cenaPronta = (p) => p.waitForFunction(() => window.__cena, null, { timeout: 15000 });
