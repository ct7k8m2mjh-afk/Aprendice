// "mexer" de uma tela de questão: grava o que a página pede e monta um arquivo só. Antes: o vite build do LEIAME.md (dist/index.html).
// SITE=http://127.0.0.1:4886 node questao.cjs 'mat/q/P7f8a7b01' mov-nome.html
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , rota, saida] = process.argv, { SITE = 'http://127.0.0.1:4885' } = process.env, id = rota.split('/').pop();
const EST = JSON.parse(JSON.parse(fs.readFileSync(path.join(__dirname, '../aluno-exemplo.json')))['aprendice.v1']); Object.assign(EST.perfil, { nome: 'Aluno', email: 'aluno@exemplo.com' });
(async () => {
  const b = await chromium.launch(), J = {}, IM = {}, fica = new Set(), espera = [];
  for (const tema of ['claro', 'escuro']) {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage(); await p.addInitScript((s) => localStorage.setItem('aprendice.v1', s), JSON.stringify({ ...EST, pref: { ...EST.pref, tema } }));
    p.on('response', (x) => espera.push((async () => { try { const u = new URL(x.url()), t = x.headers()['content-type'] || '', m = /\/conteudo\/(.*)$/.exec(u.pathname); if (u.protocol === 'data:' || !x.ok()) return; const y = await x.body(); if (m && /json/.test(t)) J[decodeURIComponent(m[1])] = y.toString('utf8'); else if (m && /image/.test(t)) IM[decodeURIComponent(m[1])] = [t, y.toString('base64')]; else if (/image|font|woff/.test(t + u.pathname)) fica.add(crypto.createHash('md5').update(y).digest('hex')); } catch {} })()));
    await p.goto(`${SITE}/#/m/${rota}`); await p.waitForSelector('.q-resp [role=radio]', { timeout: 60000 }); await p.waitForTimeout(2500); await p.keyboard.press('a'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200); await p.keyboard.press('b'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
    for (let i = 0; i < 6 && !(await p.getByText('Próxima questão').count() > 1); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(900); } await p.context().close();
  }
  await b.close(); await Promise.all(espera); for (const [k, v] of Object.entries(J)) if (v.length > 2e5) console.log(k, (v.length / 1e6).toFixed(2), 'MB');
  // do banco fica só o conteúdo da questão, com os prints das questões do mesmo nível
  const kb = Object.keys(J).find((k) => k.endsWith('/banco.json')), L = JSON.parse(J[kb]), Q = L.find((q) => q.id === id), sub = Q.sub, nv = (q) => (q.dif <= 3 ? 1 : q.dif <= 6 ? 2 : 3), D = L.filter((q) => q.sub === sub); J[kb] = JSON.stringify(D);
  for (const q of D.filter((x) => nv(x) === nv(Q))) { const k = q.print || `${rota.split('/')[0]}/prints/${q.id}.webp`; if (IM[k]) continue; const r = await fetch(`${SITE}/conteudo/${k}`); if (r.ok) IM[k] = ['image/webp', Buffer.from(await r.arrayBuffer()).toString('base64')]; }
  let h = fs.readFileSync(path.join(__dirname, 'dist/index.html'), 'utf8');
  h = h.replace(/data:(?:image|font|application|audio|video)\/[\w.+-]+(?:;charset=[\w-]+)?;base64,([A-Za-z0-9+/=]+)/g, (s, c) => (s.length < 6000 || fica.has(crypto.createHash('md5').update(Buffer.from(c, 'base64')).digest('hex')) ? s : 'data:,'));
  const esc = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  const ini = `<script>(()=>{const J=${esc(J)},IM=${esc(IM)},E=${esc(JSON.stringify(EST))};
{const M={'aprendice.v1':E},s={getItem:k=>k in M?M[k]:null,setItem:(k,v)=>{M[k]=String(v)},removeItem:k=>{delete M[k]},clear(){},key:i=>Object.keys(M)[i]||null,get length(){return Object.keys(M).length}};for(const k of ['localStorage','sessionStorage'])try{Object.defineProperty(window,k,{value:s})}catch(e){}}
const cam=u=>{const m=/conteudo\\/([^?#]*)/.exec(String(u));return m&&decodeURIComponent(m[1])},poe=u=>{const k=cam(u);return k&&IM[k]?'data:'+IM[k][0]+';base64,'+IM[k][1]:u};
window.fetch=async u=>{const k=cam(u&&u.url||u);return k in J?new Response(J[k],{headers:{'content-type':'application/json'}}):new Response('null',{status:404})};
const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){return sa.call(this,n,this instanceof HTMLImageElement&&n==='src'?poe(v):v)};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){d.set.call(this,poe(v))}});
if(!location.hash.includes('/q/'))try{history.replaceState(null,'','#/m/${rota}')}catch(e){location.hash='#/m/${rota}'}
if(parent!==window){const n=setInterval(()=>{if(document.querySelector('.q-resp')&&!document.querySelector('.abertura')){clearInterval(n);parent.postMessage({aprendice:'pronto'},'*')}},120)}})()</script>`;
  const m = '<meta charset="UTF-8" />'; if (!h.slice(0, 400).includes(m)) throw new Error('meta'); h = h.replace(m, () => m + ini).replace(/<link[^>]+rel="(?:icon|manifest|apple-touch-icon|preload|modulepreload)"[^>]*>/g, '');
  fs.writeFileSync(path.join(__dirname, saida), h); console.log(saida, (h.length / 1e6).toFixed(2), 'MB', Object.keys(J).length, 'json', Object.keys(IM).length, 'imagens');
})().catch((e) => { console.error(e); process.exit(1); });
