// confere, medindo, os itens que a revisão independente apontou
const { chromium } = require('playwright');
const [W, tema] = [Number(process.argv[2] || 1440), process.argv[3] || 'claro'];
const U = (op) => 'http://localhost:8942/inicio/pro6.html?op=' + op + (tema === 'escuro' ? '#noite' : '');
let falhas = 0, total = 0;
const diz = (ok, nome, extra) => { total++; if (!ok) { falhas++; } console.log((ok ? '  ok    ' : '  FALHA ') + nome + (extra !== undefined ? ' => ' + JSON.stringify(extra).slice(0, 300) : '')); };
(async () => {
  const b = await chromium.launch();
  const nova = async (op, calmo) => { const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, reducedMotion: calmo ? 'reduce' : 'no-preference' }); await p.goto(U(op), { waitUntil: 'networkidle' }); await p.waitForTimeout(500); return p; };

  // (1) opção 2: o foco das colunas fechadas pinta pixels
  { const p = await nova('b', true); await p.evaluate(() => window.__bp.pausar(true));
    const al = p.locator('#op .bp-p:not([aria-current="true"]) .bp-aba').first(); const li = p.locator('#op .bp-p:not([aria-current="true"])').first();
    const antes = await li.screenshot(); await al.focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(200);
    const naAba = await p.evaluate(() => document.activeElement.classList.contains('bp-aba'));
    const depois = await li.screenshot(); let dif = 0; for (let i = 0; i < Math.min(antes.length, depois.length); i++) if (antes[i] !== depois[i]) dif++;
    diz(naAba && dif > 200, '(1) foco visível na coluna fechada', { naAba, bytesDiferentes: dif }); await li.screenshot({ path: `r/rev2-b-${W}-${tema}-foco.png` }); await p.close(); }

  // (2) números não mostram o valor final antes de subir
  for (const op of ['a', 'b']) { const p = await nova(op, false);
    const v = await p.evaluate(() => [...document.querySelectorAll('#op [data-sobe]')].filter((n) => n.getBoundingClientRect().top > innerHeight).map((n) => n.textContent));
    diz(v.length > 0 && v.every((x) => x === '0'), `(2) opção ${op}: fora da tela, os números esperam em zero`, v);
    const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 300) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(160); } await p.waitForTimeout(1500);
    const f = await p.evaluate(() => [...document.querySelectorAll('#op [data-sobe]')].map((n) => [n.dataset.sobe, n.textContent]).filter(([a, c]) => a !== c));
    diz(f.length === 0, `(2) opção ${op}: todos chegam ao valor`, f); await p.close(); }

  // (3) opção 3: "a melhor" não empurra o nome
  { const p = await nova('c', true); await p.evaluate(() => window.__cp.vai(1)); await p.waitForTimeout(600);
    const ys = await p.evaluate(() => [...document.querySelectorAll('.cs-nome')].map((n) => Math.round(n.getBoundingClientRect().top)));
    diz(new Set(ys).size === 1, '(3) os três nomes na mesma linha', ys); await p.close(); }

  // (4) opção 1: altura da parada aberta igual nas quatro
  { const p = await nova('a', true); const hs = [];
    for (let i = 0; i < 4; i++) { if (i > 0) await p.locator('#op .ra-topo').nth(i).click(); await p.waitForTimeout(250); hs.push(await p.evaluate(() => Math.round(document.querySelector('#op .ra').getBoundingClientRect().height))); }
    diz(new Set(hs).size === 1, '(4) seção do plano com a mesma altura em cada parada', hs);
    // (8) foco depois de marcar a última
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { const e = [...document.querySelectorAll('#op .ra .pz-feito[aria-pressed="false"]')].find((x) => !x.closest('[inert]')); if (e) { e.focus(); e.click(); } }); await p.waitForTimeout(300); if (i < 3) { /* a próxima abre */ } }
    diz(await p.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && !!a.closest('#op'); }), '(8) o foco continua dentro do plano depois da 4ª', await p.evaluate(() => document.activeElement.className));
    // (9) régua soma 150
    const soma = await p.evaluate(() => [...document.querySelectorAll('.rm-s b')].map((n) => Number(n.textContent)));
    diz(soma.reduce((a, c) => a + c, 0) === 150, '(9) a régua soma 150', soma);
    // (7) botões de Treinar alinhados
    const yt = await p.evaluate(() => [...document.querySelectorAll('.rp-tecla')].map((n) => Math.round(n.getBoundingClientRect().top))), yn = await p.evaluate(() => [...document.querySelectorAll('.rp-fn')].map((n) => Math.round(n.getBoundingClientRect().top)));
    diz(new Set(yt).size === 1 && new Set(yn).size === 1, '(7) Onde falta mais alinhado', { yt, yn }); await p.close(); }

  // (5) opção 2: nome e botões no mesmo lugar em todos os cartões abertos
  { const p = await nova('b', true); await p.evaluate(() => window.__bp.pausar(true)); const ys = [];
    for (let i = 0; i < 4; i++) { await p.evaluate((i) => window.__bp.vai(i), i); await p.waitForTimeout(300); ys.push(await p.evaluate(() => { const c = document.querySelector('#op .bp-p[aria-current="true"]'), l = c.getBoundingClientRect(); const t = c.querySelector('.bp-txt'); return [Math.round(t.querySelector('.pz-mat').getBoundingClientRect().top - l.top), Math.round(t.querySelector('.pz-tecla').getBoundingClientRect().top - l.top), t.scrollHeight - t.clientHeight]; })); }
    diz(new Set(ys.map((y) => y[0])).size === 1 && new Set(ys.map((y) => y[1])).size === 1 && ys.every((y) => y[2] <= 0), '(5) nome e botão no mesmo lugar nos quatro cartões, sem estourar', ys);
    // (11) meta e resultados fecham na mesma linha
    const fim = await p.evaluate(() => [Math.round(document.querySelector('.bm-cartao').getBoundingClientRect().bottom), Math.round(document.querySelector('.br-pilha').getBoundingClientRect().bottom)]);
    diz(Math.abs(fim[0] - fim[1]) <= 1, '(11) meta e canhotos fecham na mesma linha', fim);
    // (24) pausa desligada com as quatro feitas; selo no cartão aberto
    for (let i = 0; i < 4; i++) { await p.evaluate((i) => { window.__bp.vai(i); }, i); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#op .bp-p[aria-current="true"] .pz-feito[aria-pressed="false"]').click()); await p.waitForTimeout(200); }
    diz(await p.evaluate(() => document.querySelector('#op .bp .op-pausa').disabled), '(24) pausa desligada com o plano completo');
    diz(await p.evaluate(() => { const s = document.querySelector('#op .bp-p[aria-current="true"] .bp-ok'); const r = s.getBoundingClientRect(); return getComputedStyle(s).display !== 'none' && r.width > 20 && getComputedStyle(s.parentElement).overflow === 'hidden' && r.right <= s.parentElement.getBoundingClientRect().right; }), '(24) selo de feita no cartão aberto');
    await p.locator('#op .bp').screenshot({ path: `r/rev2-b-${W}-${tema}-feitas.png` }); await p.close(); }

  // (6) e (12) opção 3: fila sem reticências e sem andar
  { const p = await nova('c', true);
    const x0 = await p.evaluate(() => Math.round(document.querySelector('.cf-fila ol').getBoundingClientRect().left));
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { const e = document.querySelector('#op .cf-cartao .pz-feito[aria-pressed="false"]'); if (e) e.click(); }); await p.waitForTimeout(250); }
    const d = await p.evaluate(() => ({ x: Math.round(document.querySelector('.cf-fila ol').getBoundingClientRect().left), corta: [...document.querySelectorAll('.cf-item small')].filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent), rot: document.querySelector('.cf-rot').textContent, fim: !document.querySelector('.cf-fim').hidden }));
    diz(d.x === x0 && d.corta.length === 0 && d.fim, '(6)(12) fila no lugar, sem reticências, aviso de plano completo', { x0, ...d });
    await p.locator('#op .cf').screenshot({ path: `r/rev2-c-${W}-${tema}-feitas.png` });
    // (14) rótulos só descem quando batem
    await p.evaluate(() => window.__cp.vai(2)); await p.waitForTimeout(500);
    for (const per of ['30', 'tudo', '7']) { await p.locator(`#cp-painel .pz-seg button[data-p="${per}"]`).click(); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const ps = [...document.querySelectorAll('.cd-pt:not([hidden])')].map((n) => ({ lado: n.dataset.lado, nivel: n.dataset.nivel, r: (() => { const g = document.createRange(); g.selectNodeContents(n.querySelector('p')); return g.getBoundingClientRect(); })() })); const bate = []; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i].r, c = ps[j].r; if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) bate.push([i, j]); } return { niveis: ps.map((x) => x.lado[0] + x.nivel).join(' '), bate }; });
      diz(r.bate.length === 0, `(14) rótulos sem colisão em ${per}`, r); }
    await p.close(); }

  // (17) movimento reduzido: hover não move
  { const p = await nova('b', true); await p.evaluate(() => window.__bp.pausar(true));
    const t = p.locator('#op .bt-tile').first(); await t.scrollIntoViewIfNeeded(); await t.hover(); await p.waitForTimeout(200);
    diz(await t.evaluate((n) => getComputedStyle(n).transform) === 'none', '(17) movimento reduzido: cartão de matéria não sobe no hover'); await p.close(); }

  console.log(`${W} ${tema}: ${total - falhas}/${total}`);
  await b.close();
})();
