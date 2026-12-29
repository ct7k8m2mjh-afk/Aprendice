// Rodada 38, moldura das páginas de artefato: um teste por correção (falha no antigo, passa no novo), regressão e prova do visual.
// uso: NODE_PATH=$(npm root -g) node t38.cjs <parte>   partes: resp | tirar | vista | visual   (o peso fica em t38_peso.cjs)
const { chromium } = require('playwright');
const fs = require('fs');
const parte = process.argv[2] || 'resp';
const V = { antigo: { ini: 'http://127.0.0.1:8996/index.html', sim: 'http://127.0.0.1:8995/index.html' }, novo: { ini: 'http://127.0.0.1:8998/index.html', sim: 'http://127.0.0.1:8999/index.html' } };
const R = {}; const ERROS = [];
const diz = (k, v) => { R[k] = v; console.log(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))); };
const SO_AQUI = 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
// banco de mentira: o modo fica em localStorage.__modo (ok | rejeita | pendura | nenhum) e pode mudar entre recargas
const MOCK = () => {
  let modo = 'nenhum'; try { modo = localStorage.getItem('__modo') || 'nenhum'; } catch (e) { return; } if (modo === 'nenhum') return;
  const KEY = '__mockdb', le = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  window.__setLog = [];
  const db = { doc: (p) => ({
    set: (v) => { window.__setLog.push({ p, v: JSON.parse(JSON.stringify(v)) });
      if (modo === 'rejeita') return new Promise((_, no) => setTimeout(() => no(new Error('Failed to fetch')), 300));
      if (modo === 'pendura') return new Promise(() => {});
      return new Promise((ok) => setTimeout(() => { const o = le(); o[p] = v; localStorage.setItem(KEY, JSON.stringify(o)); ok(); }, 150)); },
    get: () => { if (modo === 'rejeita') return Promise.reject(new Error('Failed to fetch')); if (modo === 'pendura') return new Promise(() => {}); const o = le(); return Promise.resolve({ exists: p in o, data: () => o[p], metadata: { fromCache: false } }); },
    onSnapshot: (ok, no) => { if (modo === 'rejeita') { setTimeout(() => no(new Error('x')), 100); return () => {}; } if (modo === 'pendura') return () => {}; const o = le(); setTimeout(() => ok({ exists: p in o, data: () => o[p], metadata: { fromCache: false } }), 50); return () => {}; },
  }) };
  window.claude = { use: () => Promise.resolve(db) };
};
const CFG = {
  ini: { sec: '#inicio-r37', sec2: '#inicio-r36', radio: 'ico37', obs: '#op37-obs', estado: '#op37-estado', resumo: '#r-iop37', doc: 'prototipos/inicio-op2-37', rot: 'Início, rodada 37', bloqueia: ['**/inicio/pro*.html*', '**/editor.html*', '**/painel.html*', '**/noticias.html*', '**/mascote.html*', '**/inicio-opcoes.html*', '**/antes-depois.html*'] },
  sim: { sec: '#aj-r30', sec2: '#aj-r25', radio: 'r30', obs: '#r30-obs', estado: '#r30-estado', resumo: '#r-r30', doc: 'respostas/simulados-ajustes-30', rot: 'Títulos e ingresso', bloqueia: ['**/simulados-mapa*.html*', '**/simulados-blocos.html*', '**/simulados-opcoes.html*', '**/simulados-provas/**'] },
};
const ouve = (page, rot) => { page.on('pageerror', (e) => ERROS.push(rot + ' pageerror: ' + String(e.message).slice(0, 160))); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|GL Driver|WebGL/.test(m.text())) ERROS.push(rot + ' console.error: ' + m.text().slice(0, 160)); }); };

// ---------------------------------------------------------------- A1 a A7, A14, A17
async function resp(browser, versao, qual) {
  const c = CFG[qual], o = {};
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(MOCK); for (const b of c.bloqueia) await ctx.route(b, (r) => r.abort());
  const page = await ctx.newPage(); ouve(page, versao + ' ' + qual);
  const abre = async (modo) => { if (modo) await page.evaluate((m) => localStorage.setItem('__modo', m), modo); await page.goto(V[versao][qual], { waitUntil: 'domcontentloaded' }); };
  const le = () => page.evaluate((c) => { const rs = [...document.querySelectorAll('input[name=' + c.radio + ']')], m = rs.find((x) => x.checked), t = document.getElementById('estado-salvo'); const sets = (window.__setLog || []).filter((x) => x.p === c.doc).map((x) => x.v);
    return { marcado: m ? m.value : '', estado: document.querySelector(c.estado).textContent, resumo: document.querySelector(c.resumo).textContent, obs: document.querySelector(c.obs).value, borda: !!document.querySelector(c.sec + ' .op.marcada input:checked'), topo: t ? t.textContent : null, sets, ultimo: sets[sets.length - 1] || null, foco: document.activeElement && document.activeElement.id }; }, c);
  const marca = (v) => page.locator(`${c.sec} label.marcar:has(input[value="${v}"])`).click();
  const obs = page.locator(c.obs);
  await abre(); await abre('ok'); await page.waitForTimeout(600);
  // A1: o comentário escrito depois de marcar é gravado sozinho
  await marca('Aprovo'); await page.waitForTimeout(700);
  await obs.click(); await page.keyboard.type('Gostei do titulo.'); const a1a = await le(); await page.waitForTimeout(1700); const a1b = await le();
  o.A1 = a1a.estado === 'Comentário ainda não salvo.' && a1b.ultimo && a1b.ultimo.comentario === 'Gostei do titulo.' && a1b.estado === 'Resposta salva no artefato.';
  o.A7_topo = a1b.topo; o.A17_resumo = a1b.resumo;
  // A5: ao trocar a resposta, o comentário gravado é o que está na caixa
  await obs.fill(''); await page.waitForTimeout(1500);
  // A2: "Recuso" sem o porquê não é gravado nem vai para o resumo; o foco vai para a caixa
  await marca('Recuso'); await page.waitForTimeout(1200); const a2a = await le();
  await page.keyboard.type('Nao gostei da cor.'); await page.waitForTimeout(1700); const a2b = await le();
  o.A2 = !a2a.sets.some((s) => s.resposta === 'Recuso') && a2a.resumo.toLowerCase() === 'aprovo' && a2a.estado === 'Escreva o porquê para salvar.' && a2a.foco === c.obs.slice(1) && a2b.ultimo.resposta === 'Recuso' && a2b.ultimo.comentario === 'Nao gostei da cor.' && a2b.resumo.toLowerCase() === 'recuso';
  o.A2_detalhe = { semPorque: { gravouRecuso: a2a.sets.some((s) => s.resposta === 'Recuso'), resumo: a2a.resumo, estado: a2a.estado, foco: a2a.foco }, comPorque: a2b.ultimo };
  await obs.fill('Nao gostei da cor.'); await page.waitForTimeout(1500); // o mesmo texto na caixa nos dois lados (no antigo o foco não foi para a caixa no passo do A2)
  await marca('Peço mudanças'); await page.waitForTimeout(900); const a5 = await le();
  // A5: escreve mais um pouco e troca logo para "Aprovo": grava o que está na caixa naquele momento, e a caixa não é apagada
  await obs.click(); await page.keyboard.press('End'); await page.keyboard.type(' Mais.'); await marca('Aprovo'); await page.waitForTimeout(1300); const a5b = await le();
  o.A5 = a5.ultimo.resposta === 'Peço mudanças' && a5.ultimo.comentario === a5.obs && a5b.ultimo.resposta === 'Aprovo' && a5b.ultimo.comentario === 'Nao gostei da cor. Mais.' && a5b.obs === 'Nao gostei da cor. Mais.';
  o.A5_detalhe = { gravado: a5b.ultimo && a5b.ultimo.comentario, naCaixa: a5b.obs };
  await marca('Recuso'); await page.waitForTimeout(900);
  // A4 e A14: sem banco, a resposta volta na hora ao recarregar (com a borda de marcado), mesmo digitando logo; e o aviso diz que só está no navegador
  await abre('nenhum'); await page.waitForTimeout(500); await marca('Recuso'); await page.waitForTimeout(6500);
  await abre('nenhum'); await obs.click(); await page.keyboard.type('x'); await page.waitForTimeout(350); const a4a = await le(); await page.waitForTimeout(7000); const a4b = await le();
  o.A4_naHora = a4a.marcado === 'Recuso' && a4a.resumo.toLowerCase() === 'recuso';
  o.A14_borda = a4a.borda;
  o.A4_aviso = a4b.marcado === 'Recuso' && a4b.estado === SO_AQUI;
  o.A4_detalhe = { em350ms: { marcado: a4a.marcado, resumo: a4a.resumo, borda: a4a.borda }, em7s: { marcado: a4b.marcado, estado: a4b.estado, obs: a4b.obs } };
  // A4: quando o banco volta, a página grava de novo sozinha
  await abre('ok'); await page.waitForTimeout(2500); const a4c = await le();
  o.A4_reenvia = !!a4c.ultimo && a4c.ultimo.resposta === 'Recuso' && a4c.estado === 'Resposta salva no artefato.';
  // A3: gravação que não responde não fica em "Salvando…" para sempre
  await abre('pendura'); await page.waitForTimeout(500); await marca('Aprovo'); await page.waitForTimeout(2000); const a3a = await le(); await page.waitForTimeout(7500); const a3b = await le();
  o.A3 = a3a.estado === 'Salvando…' && a3b.estado === SO_AQUI; o.A3_detalhe = [a3a.estado, a3b.estado];
  // A6: "Gerar minha resposta" traz a proposta nova, com a resposta e o comentário, e nada que o usuário não escolheu
  await abre('ok'); await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('gerar').click()); await page.waitForTimeout(500);
  const saida = await page.evaluate(() => document.getElementById('saida').textContent); const fim = await le();
  o.A6 = saida.includes(c.rot + ': ' + fim.resumo) && fim.resumo !== 'nenhuma' && fim.resumo !== 'sem resposta' && saida.includes(fim.obs) && !saida.includes('itens que tirei');
  o.A6_saida = saida.slice(0, 260).replace(/\n/g, ' | ');
  await ctx.close(); return o;
}

// ---------------------------------------------------------------- A8, A9, A13
async function tirar(browser, versao, qual) {
  const c = CFG[qual], o = {};
  const W = +(process.argv[3] || 1280); const ctx = await browser.newContext({ viewport: { width: W, height: W === 1440 ? 900 : 800 } }); for (const b of c.bloqueia) await ctx.route(b, (r) => r.abort());
  const page = await ctx.newPage(); ouve(page, versao + ' ' + qual);
  await page.goto(V[versao][qual], { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500);
  // A9: ao chegar por âncora, o título da seção não fica debaixo da barra fixa
  const ancora = (sel) => page.evaluate(async (sel) => { document.querySelector(sel).scrollIntoView(); await new Promise((r) => setTimeout(r, 400)); const h = document.querySelector(sel + ' h2').getBoundingClientRect(), b = document.querySelector('.barra').getBoundingClientRect(); return { tituloDe: Math.round(h.top), barraAte: Math.round(b.bottom) }; }, sel);
  const a9 = [await ancora(c.sec2), await ancora('main > section:nth-of-type(' + (qual === 'ini' ? 30 : 8) + ')')];
  o.A9 = a9.every((x) => x.tituloDe >= x.barraAte); o.A9_detalhe = a9;
  // A13: sem mouse (hover: none), passar por cima do botão não muda a cor dele
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  const b1 = page.locator(c.sec + ' .tira-btn'); const corDe = (pg) => pg.locator(c.sec + ' .tira-btn').evaluate((e) => getComputedStyle(e).borderColor + '|' + getComputedStyle(e).color);
  { // aparelho de toque (hover: none): contexto próprio
    const ctx2 = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true }); for (const bl of c.bloqueia) await ctx2.route(bl, (r) => r.abort());
    const p2 = await ctx2.newPage(); ouve(p2, versao + ' ' + qual + ' toque'); await p2.goto(V[versao][qual], { waitUntil: 'domcontentloaded' }); await p2.waitForTimeout(1200);
    const semHover = await p2.evaluate(() => matchMedia('(hover: none)').matches);
    const antes = await corDe(p2); const bb2 = await p2.locator(c.sec + ' .tira-btn').boundingBox(); await p2.mouse.move(bb2.x + 20, bb2.y + 20); await p2.waitForTimeout(400);
    const sobre = await corDe(p2), emHover = await p2.locator(c.sec + ' .tira-btn').evaluate((e) => e.matches(':hover'));
    o.A13 = semHover && emHover && antes === sobre; o.A13_detalhe = { semHover, emHover, antes, sobre }; await ctx2.close(); }
  { const antes = await corDe(page); await b1.hover(); await page.waitForTimeout(400); o.A13_comMouseContinuaRealcando = (await corDe(page)) !== antes; await page.mouse.move(5, 5); await page.waitForTimeout(300); }
  // A8: dois toques seguidos no mesmo ponto tiram uma proposta só
  const bb = await b1.boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  const fora = () => page.evaluate(() => [...document.querySelectorAll('main > section[hidden]')].filter((s) => s.id !== 'tiradas').map((s) => s.id));
  await page.mouse.click(x, y); await page.waitForTimeout(150); await page.mouse.click(x, y); await page.waitForTimeout(300); const f1 = await fora();
  await page.waitForTimeout(800); await page.mouse.click(x, y); await page.waitForTimeout(300); const f2 = await fora();
  o.A8 = f1.length === 1; o.A8_detalhe = { depoisDoToqueDuplo: f1, depoisDe800msOutroToque: f2.length };
  // regressão: Desfazer e Trazer de volta continuam funcionando
  await page.locator('.tira-aviso button').click(); await page.waitForTimeout(300); const f3 = await fora();
  await page.evaluate(() => { document.querySelector('#tiradas details').open = true; }); await page.locator('#tiradas [data-volta]').first().click(); await page.waitForTimeout(400); const f4 = await fora();
  o.reg_desfazer_trazer = f3.length === f2.length - 1 && f4.length === f3.length - 1;
  await ctx.close(); return o;
}

// ---------------------------------------------------------------- A10 (altura sem relógio), A11, A12, com as telas de dentro
async function vista(browser, versao) {
  const o = {};
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { const si = window.setInterval; window.__ints = 0; window.setInterval = function (f, ms) { window.__ints++; return si.apply(this, arguments); }; });
  const page = await ctx.newPage(); ouve(page, versao + ' vista');
  await page.goto(V[versao].ini, { waitUntil: 'domcontentloaded' });
  const pronto = (n) => page.waitForFunction((n) => { try { const A = document.getElementById('op' + n + '-quadro').contentDocument; const vis = [...A.querySelectorAll('.palco iframe')].filter((f) => f.offsetParent); return vis.length && vis.every((d) => d.contentDocument.readyState === 'complete' && !!d.contentDocument.querySelector('.conteudo-wrap') && typeof d.contentWindow.__rota14 === 'function'); } catch (e) { return false; } }, n, { timeout: 120000 });
  await pronto(37); await page.waitForTimeout(3000);
  const Q = page.frameLocator('#op37-quadro'), D = Q.frameLocator('#depois');
  const med = () => page.evaluate(() => { const q = document.getElementById('op37-quadro'), A = q.contentDocument, f = A.getElementById('depois'); let docH = null, tema = null; try { const d = f.contentDocument; docH = Math.ceil(d.querySelector('.conteudo-wrap').getBoundingClientRect().bottom + f.contentWindow.scrollY); tema = d.documentElement.dataset.theme || ''; } catch (e) {} return { quadroH: q.offsetHeight, corpoH: Math.ceil(A.body.getBoundingClientRect().height), fH: f.offsetHeight, docH, tema, scrollY: Math.round(scrollY), href: (() => { try { return f.contentWindow.location.href.replace(/^.*\//, ''); } catch (e) { return ''; } })() }; });
  o.relogiosNoQuadro = await page.frames().find((f) => /inicio-pro37\.html/.test(f.url())).evaluate(() => window.__ints);
  // A10: a altura do quadro acompanha a tela de dentro sem o relógio: montar o plano, abrir uma tela de destino, voltar
  const m0 = await med();
  await page.evaluate(() => { const q = document.getElementById('op37-quadro'); scrollTo(0, q.getBoundingClientRect().top + scrollY + 700); }); await page.waitForTimeout(400);
  await D.locator('button.s9-m.m-mat').click(); await page.waitForTimeout(1500); const m1 = await med();
  await D.locator('a.grande-item.fl15').click(); await page.waitForTimeout(2500); const m2 = await med();
  await D.locator('button, a', { hasText: /Voltar ao Início/ }).first().click(); await page.waitForTimeout(2500); const m3 = await med();
  const justo = (m) => m.fH === Math.max(900, m.docH) && Math.abs(m.quadroH - m.corpoH - 4) <= 1;
  o.A10_altura = justo(m0) && justo(m1) && justo(m2) && justo(m3) && m2.quadroH < m1.quadroH && m3.quadroH === m1.quadroH && m1.quadroH !== m0.quadroH;
  o.A10_altura_detalhe = [m0, m1, m2, m3].map((m) => [m.quadroH, m.fH, m.docH]);
  // A11: ir a "Só o antes" e voltar não apaga o que foi feito na tela "depois"
  await D.locator('button', { hasText: /^Noite$/ }).first().click(); await page.waitForTimeout(400); const t0 = (await med()).tema;
  await Q.locator('#vista button[data-v="antes"]').click(); await page.waitForTimeout(2500);
  await Q.locator('#vista button[data-v="depois"]').click(); await page.waitForTimeout(600); await pronto(37); await page.waitForTimeout(1500); const t1 = (await med()).tema;
  o.A11 = t0 === 'dark' && t1 === 'dark'; o.A11_detalhe = [t0, t1];
  // A12: rodada 36, com o cartão já à vista, tocar num exemplo não rola a página
  await page.evaluate(() => document.getElementById('inicio-r36').scrollIntoView()); await pronto(36); await page.waitForTimeout(3000);
  const Q6 = page.frameLocator('#op36-quadro');
  const cartao = () => page.evaluate(() => { const q = document.getElementById('op36-quadro'), f = q.contentDocument.getElementById('depois'), c = f.contentDocument.querySelector('.nv-cont'), s = f.getBoundingClientRect().width / f.offsetWidth, base = q.getBoundingClientRect().top + f.getBoundingClientRect().top, r = c.getBoundingClientRect(); return { topo: Math.round(base + r.top * s), pe: Math.round(base + r.bottom * s), texto: c.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), scrollY: Math.round(scrollY) }; });
  let k = await cartao(); await page.evaluate((d) => scrollBy(0, d), k.topo - 420); await page.waitForTimeout(500); k = await cartao();
  await Q6.locator('#ex button[data-i="3"]').dispatchEvent('click'); await page.waitForTimeout(1500); const k2 = await cartao();
  o.A12 = k2.scrollY === k.scrollY && k2.texto !== k.texto; o.A12_detalhe = { antes: k, depois: k2 };
  // e com o cartão fora da vista, continua levando até ele
  await page.evaluate(() => { const q = document.getElementById('op36-quadro'); scrollTo(0, q.getBoundingClientRect().top + scrollY - 200); }); await page.waitForTimeout(500); const k3 = await cartao();
  if (k3.pe > 900 || k3.topo < 151) { await Q6.locator('#ex button[data-i="1"]').click(); await page.waitForTimeout(1500); const k4 = await cartao(); o.reg_exemplo_leva_ao_cartao = k4.scrollY !== k3.scrollY && k4.topo >= 150 && k4.pe <= 900; } else o.reg_exemplo_leva_ao_cartao = 'cartão já estava à vista em 1440: não se aplica';
  await ctx.close(); return o;
}

// ---------------------------------------------------------------- prova do visual: moldura em repouso, antigo x novo
async function visual(browser) {
  const { PNG } = require('pngjs'); const pixelmatch = require('pixelmatch');
  const out = [];
  for (const [w, h] of [[1440, 900], [1280, 800]].filter((x) => !process.argv[3] || String(x[0]) === process.argv[3])) for (const qual of ['ini', 'sim'].filter((x) => !process.argv[4] || x === process.argv[4])) {
    const fotos = {};
    for (const versao of ['antigo', 'novo']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      const page = await ctx.newPage(); ouve(page, versao + ' ' + qual + ' visual');
      await page.goto(V[versao][qual], { waitUntil: 'domcontentloaded' });
      // só a moldura: as telas de dentro ficam invisíveis nos dois lados (elas continuam carregando e dando a altura ao quadro)
      await page.addStyleTag({ content: 'iframe { visibility: hidden !important; } html { scroll-behavior: auto !important; }' });
      const secs = await page.evaluate(() => [...document.querySelectorAll('main > section')].filter((s) => !s.hidden).slice(0, 3).map((s, i) => { s.dataset.t38 = String(i); return s.id; }));
      const estavel = async () => { let ant = '', iguais = 0; for (let i = 0; i < 90 && iguais < 4; i++) { const a = await page.evaluate(() => [...document.querySelectorAll('main > section')].map((s) => Math.round(s.getBoundingClientRect().top + scrollY)).join(',') + '|' + document.documentElement.scrollHeight); iguais = a === ant ? iguais + 1 : 0; ant = a; await page.waitForTimeout(700); } return iguais >= 4; };
      const estados = [['topo', () => scrollTo(0, 0)], ['secao1-inicio', () => { const s = document.querySelector('[data-t38="0"]'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 200); }], ['secao1-resposta', () => { const s = document.querySelector('[data-t38="0"]'); scrollTo(0, s.getBoundingClientRect().bottom + scrollY - innerHeight + 40); }],
        ['secao2-inicio', () => { const s = document.querySelector('[data-t38="1"]'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 200); }], ['secao2-resposta', () => { const s = document.querySelector('[data-t38="1"]'); scrollTo(0, s.getBoundingClientRect().bottom + scrollY - innerHeight + 40); }],
        ['secao3-inicio', () => { const s = document.querySelector('[data-t38="2"]'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 200); }], ['secao3-resposta', () => { const s = document.querySelector('[data-t38="2"]'); scrollTo(0, s.getBoundingClientRect().bottom + scrollY - innerHeight + 40); }],
        ['fim', () => scrollTo(0, document.documentElement.scrollHeight)]];
      for (const [nome, vai] of estados) {
        // chega ao estado, espera a página parar de mudar de altura e chega de novo (as alturas dos quadros se ajustam ao carregar)
        for (let i = 0; i < 3; i++) { await page.evaluate(vai); await page.waitForTimeout(500); const ok = await estavel(); await page.evaluate(vai); await page.waitForTimeout(400); if (ok) break; }
        await page.mouse.move(2, 2);
        const arq = `${__dirname}/shots/v-${qual}-${w}-${nome}-${versao}.png`; await page.screenshot({ path: arq }); (fotos[nome] = fotos[nome] || {})[versao] = arq;
      }
      await ctx.close();
    }
    for (const nome of Object.keys(fotos)) {
      const a = PNG.sync.read(fs.readFileSync(fotos[nome].antigo)), b = PNG.sync.read(fs.readFileSync(fotos[nome].novo));
      // ruído medido: o MESMO arquivo antigo, capturado duas vezes, difere em até 47 pontos por até 2 níveis de cor (serrilhado dos cantos arredondados);
      // por isso contam-se os pontos diferentes (qualquer diferença) e, à parte, os que diferem por mais de 2 níveis em algum canal
      let dif = -1, forte = -1, maior = 0; if (a.width === b.width && a.height === b.height) { dif = 0; forte = 0; for (let i = 0; i < a.data.length; i += 4) { const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])); if (d) { dif++; if (d > 2) forte++; if (d > maior) maior = d; } }
        if (forte) { const d = new PNG({ width: a.width, height: a.height }); pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0 }); fs.writeFileSync(`${__dirname}/shots/v-${qual}-${w}-${nome}-DIF.png`, PNG.sync.write(d)); } }
      out.push({ estado: `${qual} ${w} ${nome}`, pontosDiferentes: dif, maiorDiferencaDeCor: maior, pontosAcimaDoRuido: forte }); console.log(`visual ${qual} ${w} ${nome}: ${dif} pontos diferentes (maior diferença ${maior} de 255); acima do ruído: ${forte}`);
    }
  }
  return out;
}

// ---------------------------------------------------------------- A10: tudo que conversa com os quadros continua funcionando
async function quadros(browser, so) {
  const o = {};
  if (!so) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.addInitScript(MOCK);
  const page = await ctx.newPage(); ouve(page, 'novo quadros');
  await page.goto(V.novo.ini, { waitUntil: 'domcontentloaded' }); await page.evaluate(() => localStorage.setItem('__modo', 'ok')); await page.goto(V.novo.ini, { waitUntil: 'load' }); await page.waitForTimeout(15000);
  const est = (id) => page.evaluate((id) => document.getElementById(id).dataset.r38 || 'novo', id);
  const todos = await page.evaluate(() => window.__r38.estadoQuadros());
  o.aoAbrir = { cheios: todos.filter((x) => x.endsWith(':cheio')).map((x) => x.split('-')[0]), vazios: todos.filter((x) => x.endsWith(':vazio')).map((x) => x.split('-')[0]), nuncaCarregados: todos.filter((x) => x.endsWith(':novo')).length };
  // proposta tirada longe da tela nunca carrega; ao voltar para a página, carrega quando se chega nela
  await page.evaluate(() => document.querySelector('#inicio-r31 .tira-btn').click()); await page.waitForTimeout(300);
  await page.evaluate(() => document.getElementById('inicio-r30').scrollIntoView()); await page.waitForTimeout(3500);
  const tirada = { escondida: await page.evaluate(() => document.getElementById('inicio-r31').hidden), quadro: await est('op31-quadro'), vizinha: await est('op30-quadro') };
  await page.evaluate(() => { document.querySelector('#tiradas details').open = true; document.querySelector('#tiradas [data-volta]').click(); }); await page.waitForTimeout(400);
  await page.evaluate(() => document.getElementById('inicio-r31').scrollIntoView()); await page.waitForTimeout(4000);
  o.tirada_nunca_carrega = tirada.escondida && tirada.quadro === 'novo' && tirada.vizinha === 'cheio' && (await est('op31-quadro')) === 'cheio'; o.tirada_detalhe = tirada;
  // proposta carregada e tirada: o quadro esvazia; com "Desfazer" volta a carregar, na mesma altura
  const h0 = await page.evaluate(() => document.getElementById('op31-quadro').offsetHeight);
  await page.locator('#inicio-r31 .tira-btn').click(); await page.waitForTimeout(1200); const vazio = await est('op31-quadro');
  await page.locator('.tira-aviso button').click(); await page.waitForTimeout(9000);
  const h1 = await page.evaluate(() => document.getElementById('op31-quadro').offsetHeight);
  o.desfazer_recarrega = vazio === 'vazio' && (await est('op31-quadro')) === 'cheio' && h1 === h0; o.desfazer_detalhe = { vazio, h0, h1 };
  // escolha que muda a tela de dentro (rodada 29, link de inscrição): continua valendo depois que o quadro esvazia e volta
  await page.evaluate(() => document.getElementById('inicio-r29').scrollIntoView());
  const pressionado = () => page.evaluate(() => { try { const b = document.getElementById('op29-quadro').contentDocument.querySelector('#ins button[aria-pressed="true"]'); return b ? b.dataset.i : null; } catch (e) { return null; } });
  await page.waitForFunction(() => { try { return typeof document.getElementById('op29-quadro').contentWindow.mostraIns29 === 'function'; } catch (e) { return false; } }, null, { timeout: 60000 }); await page.waitForTimeout(3000);
  await page.locator('#inicio-r29 label.marcar:has(input[name="iin29"][value="Faixa escura"])').click(); await page.waitForTimeout(1500); const p0 = await pressionado();
  const sets0 = await page.evaluate(() => window.__setLog.length);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(2500); const longe = await est('op29-quadro');
  await page.evaluate(() => document.getElementById('inicio-r29').scrollIntoView());
  await page.waitForFunction(() => { try { return typeof document.getElementById('op29-quadro').contentWindow.mostraIns29 === 'function'; } catch (e) { return false; } }, null, { timeout: 60000 }); await page.waitForTimeout(4500);
  const p1 = await pressionado(), sets1 = await page.evaluate(() => window.__setLog.length);
  o.escolha_volta_para_a_tela = p0 === 'b' && longe === 'vazio' && p1 === 'b' && sets1 === sets0; o.escolha_detalhe = { antes: p0, longe, depois: p1, gravacoesAMais: sets1 - sets0 };
  await ctx.close(); }
  // sem a âncora de rolagem do navegador (Safari do iPad): quadro de cima que carrega e muda de altura não empurra o que está na tela
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await ctx2.addInitScript(() => { window.__r38SemAncora = true; });
  const p2 = await ctx2.newPage(); ouve(p2, 'novo sem âncora'); await p2.goto(V.novo.ini, { waitUntil: 'domcontentloaded' }); await p2.addStyleTag({ content: 'html, body, * { overflow-anchor: none !important; }' }); await p2.waitForTimeout(3000);
  const topo = (id) => p2.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  await p2.evaluate(() => document.getElementById('inicio-r28').scrollIntoView()); await p2.waitForTimeout(6000);
  // sobe até o começo da seção 29: o quadro da 30, logo acima e nunca carregado, entra no alcance, carrega e muda de altura
  const alt0 = await p2.evaluate(() => ['op29-quadro', 'op30-quadro'].map((i) => document.getElementById(i).offsetHeight));
  // a posição é lida a cada mudança de altura dos quadros de cima, depois do acerto da página e antes de o navegador pintar (é o que o olho vê), e de novo no fim
  await p2.evaluate(() => { const s = document.getElementById('inicio-r29'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 300); const t0 = Math.round(s.getBoundingClientRect().top); window.__pior = 0; window.__n = 0; window.__t0 = t0;
    const ro = new ResizeObserver(() => { window.__pior = Math.max(window.__pior, Math.abs(Math.round(s.getBoundingClientRect().top) - t0)); window.__n++; }); ['op30-quadro', 'op31-quadro', 'op32-quadro'].forEach((i) => ro.observe(document.getElementById(i))); });
  await p2.waitForTimeout(12000); const pior = await p2.evaluate(() => Math.max(window.__pior, Math.abs(Math.round(document.getElementById('inicio-r29').getBoundingClientRect().top) - window.__t0))), quadrosPintados = await p2.evaluate(() => window.__n);
  const alt1 = await p2.evaluate(() => ['op29-quadro', 'op30-quadro'].map((i) => document.getElementById(i).offsetHeight));
  o.sem_ancora_nao_empurra = pior <= 1 && (alt1[0] !== alt0[0] || alt1[1] !== alt0[1]); o.sem_ancora_detalhe = { maiorDesvioPx: pior, mudancasDeAlturaVistas: quadrosPintados, alturasAntes: alt0, alturasDepois: alt1 };
  await ctx2.close(); return o;
}

// ---------------------------------------------------------------- A10: as cópias de tela (tirar e colocar itens) continuam alimentando o resumo e o "Gerar minha resposta"
async function copias(browser, versao) {
  const o = {};
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.addInitScript(MOCK);
  const page = await ctx.newPage(); ouve(page, versao + ' copias');
  await page.goto(V[versao].ini, { waitUntil: 'domcontentloaded' }); await page.evaluate(() => localStorage.setItem('__modo', 'ok')); await page.goto(V[versao].ini, { waitUntil: 'load' }); await page.waitForTimeout(4000);
  const resumo = () => page.evaluate(() => document.querySelector('.escolha-resumo').textContent.replace(/\s+/g, ' ').trim());
  o.resumo_ao_abrir = await resumo();
  await page.evaluate(() => document.getElementById('login-quadro').scrollIntoView());
  await page.waitForFunction(() => { try { const w = document.getElementById('login-quadro').contentWindow; return !!(w.estadoEditor && w.estadoEditor() && w.document.querySelector('.linha input')); } catch (e) { return false; } }, null, { timeout: 90000 }); await page.waitForTimeout(2500);
  await page.frameLocator('#login-quadro').locator('.linha input').nth(1).click({ force: true }); await page.waitForTimeout(2500);
  const item = await page.evaluate(() => document.getElementById('login-quadro').contentWindow.estadoEditor().tirados.join('; '));
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(16000);
  o.login_no_resumo = await page.evaluate(() => document.getElementById('r-login').textContent);
  o.login_quadro = await page.evaluate(() => { const f = document.getElementById('login-quadro'); try { return f.contentWindow.location.href.replace(/^.*\//, ''); } catch (e) { return '?'; } });
  await page.evaluate(() => document.getElementById('gerar').click()); await page.waitForTimeout(500);
  const saida = await page.evaluate(() => document.getElementById('saida').textContent);
  o.gerar_linhas_das_copias = saida.split('\n').filter((l) => /itens que tirei/.test(l)).map((l) => l.slice(0, 110)); o.item_tirado = item;
  o.gerar_traz_o_item = !!item && saida.includes('Tela de login, itens que tirei: ' + item) || (!!item && saida.split('\n').some((l) => /login/i.test(l) && l.includes(item)));
  // recarregar: a cópia volta com o item tirado e o resumo mostra
  await page.goto(V[versao].ini, { waitUntil: 'load' }); await page.waitForTimeout(20000);
  o.depois_de_recarregar = { login_no_resumo: await page.evaluate(() => document.getElementById('r-login').textContent), resumo_igual: (await resumo()) };
  await ctx.close(); return o;
}

(async () => {
  const browser = await chromium.launch();
  if (parte === 'resp') for (const qual of ['ini', 'sim']) { const a = await resp(browser, 'antigo', qual), n = await resp(browser, 'novo', qual); for (const k of Object.keys(n)) diz(`${qual} ${k}`, { antigo: a[k], novo: n[k] }); }
  if (parte === 'tirar') for (const qual of ['ini', 'sim']) { const a = await tirar(browser, 'antigo', qual), n = await tirar(browser, 'novo', qual); for (const k of Object.keys(n)) diz(`${qual} ${k}`, { antigo: a[k], novo: n[k] }); }
  if (parte === 'vista') { const qual = process.argv[3] || 'novo'; const n = await vista(browser, qual); for (const k of Object.keys(n)) diz(`${qual} ${k}`, n[k]); }
  if (parte === 'quadros') { const n = await quadros(browser, process.argv[3]); for (const k of Object.keys(n)) diz(`novo ${k}`, n[k]); }
  if (parte === 'copias') { const a = await copias(browser, 'antigo'), n = await copias(browser, 'novo'); for (const k of Object.keys(n)) diz(k, { antigo: a[k], novo: n[k], igual: JSON.stringify(a[k]) === JSON.stringify(n[k]) }); }
  if (parte === 'visual') diz('visual', await visual(browser));
  diz('erros (pageerror e console.error)', ERROS);
  fs.writeFileSync(`${__dirname}/t38-${parte}${process.argv[3] ? '-' + process.argv[3] : ''}${process.argv[4] ? '-' + process.argv[4] : ''}.json`, JSON.stringify(R, null, 1));
  await browser.close();
})().catch((e) => { console.log('FALHOU', String(e.stack || e).slice(0, 1200)); fs.writeFileSync(`${__dirname}/t38-${parte}-falha.json`, JSON.stringify(R, null, 1)); process.exit(1); });
