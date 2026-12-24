// Conferências extras da rodada 24: movimento reduzido (imagem parada, sem baixar vídeo), o motor 3D que entra quando o
// camaleão descansa, o caminho de reserva (desenho ponto a ponto) e os pedidos de rede da entrada.
const { chromium } = require('playwright');
const U = 'http://127.0.0.1:8972/inicio/pro25.html?jeito=a&aluno=novo';
let ok = 0, falhou = 0;
const t = (nome, cond, det) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, det === undefined ? '' : JSON.stringify(det)); } };
(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    const vp = { width: W, height: Math.round(W * 900 / 1440) };
    { // movimento reduzido
      const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); const p = await c.newPage(); const pedidos = [], erros = [];
      p.on('request', (r) => pedidos.push(r.url().split('/').pop())); p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      await p.goto(U, { waitUntil: 'load' }); await p.waitForTimeout(3500);
      const r = await p.evaluate(() => { const c = document.querySelector('.cm20'), i = c.querySelector('img'), k = c.querySelector('canvas'), bt = c.querySelector('.cm20-bt'); return { img: i.complete && i.naturalWidth > 0 && getComputedStyle(i).visibility === 'visible' && i.getClientRects().length > 0, src: i.getAttribute('src'), tela: getComputedStyle(k).display, bt: bt.hidden, e: window.__cm20.estado(), vez: window.__vez24 || '' }; });
      t(`${W} movimento reduzido: aparece a imagem parada, sem desenho animado e sem área de toque`, r.img && r.src === 'pista/cm24-inicio.webp' && r.tela === 'none' && r.bt === true && r.e.fase === 'espera' && r.e.pinturas === 0, r);
      t(`${W} movimento reduzido: nenhum vídeo é baixado`, !pedidos.some((x) => /\.(mp4|webm)/.test(x)), pedidos.filter((x) => /cm/.test(x)));
      t(`${W} movimento reduzido: o motor 3D não fica esperando uma entrada que não vai acontecer`, /^sem entrada /.test(r.vez), r.vez);
      t(`${W} movimento reduzido: sem erros`, erros.length === 0, erros.slice(0, 3));
      await c.close();
    }
    { // a entrada normal: o que é pedido à rede, e o motor 3D quando ele descansa
      const c = await b.newContext({ viewport: vp }); const p = await c.newPage(); const pedidos = [], erros = [];
      p.on('request', (r) => pedidos.push(r.url().split('/').pop().split('?')[0])); p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      await p.goto(U, { waitUntil: 'load' });
      await p.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 30000 }); await p.waitForTimeout(1500);
      const cm = pedidos.filter((x) => /^cm/.test(x));
      t(`${W}: a tela pede só os arquivos novos do camaleão (nenhum da rodada 20)`, cm.includes('cm24-inicio.webp') && cm.includes('cm24-aceno.mp4') && cm.includes('cm24-parado.mp4') && !cm.some((x) => /^cm-(aceno|parado|inicio)/.test(x)) && !cm.some((x) => /\.webm/.test(x)), cm);
      t(`${W}: até aqui o motor 3D da pista não foi pedido nem começou`, !pedidos.some((x) => /cam3d|camaleao-modelo/.test(x)) && await p.evaluate(() => !window.__vez24), pedidos.filter((x) => /cam3d|modelo/.test(x)));
      const desc = await p.waitForFunction(() => window.__cm20.estado().descansa, null, { timeout: 25000 }).then(() => true, () => false);
      const veio = await p.waitForFunction(() => !!document.querySelector('.pv-c3'), null, { timeout: 25000 }).then(() => true, () => false);
      const fim = await p.evaluate(() => ({ vez: window.__vez24, e: window.__cm20.estado(), lateral: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
      t(`${W}: quando o camaleão descansa (três voltas do laço) o motor 3D da pista entra`, desc && veio && /^descansou /.test(fim.vez) && fim.e.descansa, fim);
      // descansando, um toque ainda faz acenar
      await p.locator('.cm20-bt').click(); await p.waitForTimeout(600);
      const e2 = await p.evaluate(() => window.__cm20.estado());
      t(`${W}: descansando, o toque faz acenar`, e2.fase === 'aceno' && e2.acenos === 1 && e2.tempo > 0.2, e2);
      t(`${W}: sem rolagem lateral e sem erros`, fim.lateral <= 0 && erros.length === 0, [fim.lateral, erros.slice(0, 3)]);
      await c.close();
    }
    { // o caminho de reserva: desenho ponto a ponto, a 30 por segundo
      const c = await b.newContext({ viewport: vp }); const p = await c.newPage(); const erros = [];
      p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      await p.goto(U + '&cm24=2d', { waitUntil: 'load' });
      await p.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 30000 }); await p.waitForTimeout(800);
      const c0 = await p.evaluate(() => window.__cm20.estado().pinturas); await p.waitForTimeout(2000);
      const e = await p.evaluate(() => ({ ...window.__cm20.estado(), corpo: window.__cm20.ponto(380, 170), fora: window.__cm20.ponto(20, 20) }));
      t(`${W} reserva (sem placa de vídeo): o camaleão aparece inteiro e corre a cerca de 30 por segundo`, e.motor === '2d' && e.fase === 'parado' && e.corpo[3] === 255 && e.fora[3] === 0 && (e.pinturas - c0) / 2 >= 24 && (e.pinturas - c0) / 2 <= 33, [e, (e.pinturas - c0) / 2]);
      await p.locator('.cm20-bt').click(); await p.waitForTimeout(500);
      t(`${W} reserva: o toque faz acenar`, (await p.evaluate(() => window.__cm20.estado())).fase === 'aceno');
      t(`${W} reserva: sem erros`, erros.length === 0, erros.slice(0, 3));
      await c.close();
    }
  }
  console.log(`${ok} passaram, ${falhou} falharam`);
  await b.close();
  process.exit(falhou ? 1 : 0);
})();
