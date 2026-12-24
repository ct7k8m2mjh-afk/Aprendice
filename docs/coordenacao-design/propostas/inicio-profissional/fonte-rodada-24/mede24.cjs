// Mede o camaleão das boas-vindas: quanto tempo leva cada fase desde que ele aparece, e a regularidade da pintura.
// Uso: node mede24.cjs <pagina (pro20|pro24)> <largura> <tempo em que a pata sobe, em s do vídeo do aceno> <quadros por segundo do vídeo>
const { chromium } = require('playwright');
const [pagina, largS, sobeS, qpsS] = process.argv.slice(2);
const larg = +largS || 1440, sobe = +sobeS, QPS = +qpsS;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: larg, height: Math.round(larg * 900 / 1440) } });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.addInitScript(() => {
    const a = window.__am = { t: [], f: [], q: [], n: [], fonte: [] };
    const laco = (agora) => {
      const c = window.__cm20;
      if (c) { const e = c.estado(); a.t.push(agora); a.f.push(e.fase); a.q.push(e.tempo); a.n.push(e.pinturas); a.fonte.push(e.fonte + (e.viva ? '' : '?')); }
      requestAnimationFrame(laco);
    };
    requestAnimationFrame(laco);
  });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Performance.enable');
  const gasto = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics; const v = (n) => m.find((x) => x.name === n).value; return { tarefa: v('TaskDuration'), script: v('ScriptDuration') }; };
  await p.goto('http://127.0.0.1:8971/inicio/' + pagina + '.html?jeito=a&aluno=novo');
  // a primeira entrada sofre com o que a página inteira carrega; a medida limpa é a entrada repetida, com a página já assentada
  await p.waitForFunction(() => window.__cm20 && window.__cm20.estado().fase === 'parado', null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  const primeira = await p.evaluate(() => { const a = window.__am, i = a.fonte.findIndex((x) => !x.endsWith('?')), t0 = a.t[i]; const q = (c) => { const k = a.t.findIndex((_, j) => j >= i && c(j)); return k < 0 ? null : Math.round(a.t[k] - t0); };
    return { desenho_apareceu_ms_desde_o_carregamento: Math.round(t0), cor_comeca: q((j) => a.f[j] === 'surge'), aceno_termina: q((j) => a.f[j] === 'parado') }; });
  await p.evaluate(() => { const a = window.__am; a.t.length = 0; a.f.length = 0; a.q.length = 0; a.n.length = 0; a.fonte.length = 0; window.reveCamaleao20(); });
  await p.waitForFunction(() => window.__cm20.estado().fase === 'aceno', null, { timeout: 20000 });
  const g0 = await gasto(); await p.waitForTimeout(2000); const g1 = await gasto();
  await p.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 20000 });
  await p.waitForTimeout(600);
  const g2 = await gasto(); await p.waitForTimeout(3000); const g3 = await gasto();
  await p.waitForTimeout(3200);
  const r = await p.evaluate(({ sobe, QPS }) => {
    const a = window.__am, n = a.t.length;
    const prim = a.f.findIndex((x) => x === 'espera' || x === 'camuflado');          // voltou a ficar camuflado
    const t0 = a.t[prim];
    const quando = (cond) => { const i = a.t.findIndex((_, k) => k >= prim && cond(k)); return i < 0 ? null : Math.round(a.t[i] - t0); };
    const fases = {
      cor_comeca: quando((k) => a.f[k] === 'surge'),
      cor_completa: quando((k) => a.f[k] === 'aceno' || (a.f[k] === 'parado')),
      pata_sobe: quando((k) => a.fonte[k] === 'aceno' && a.q[k] >= sobe),
      aceno_termina: quando((k) => a.f[k] === 'parado'),
    };
    // pinturas: a cada quadro da tela em que o contador andou
    const trecho = (fase) => {
      const ts = [], qs = [];
      for (let k = prim + 1; k < n; k++) if (a.f[k] === fase && a.f[k - 1] === fase && a.n[k] !== a.n[k - 1]) { ts.push(a.t[k]); qs.push(Math.round(a.q[k] * QPS)); }
      const d = [], pulo = { repetido: 0, um: 0, dois: 0, mais: 0 };
      for (let i = 1; i < ts.length; i++) {
        const dt = ts[i] - ts[i - 1]; if (dt > 400) continue;
        d.push(dt);
        const dq = qs[i] - qs[i - 1]; if (dq <= 0) pulo.repetido += 1; else if (dq === 1) pulo.um += 1; else if (dq === 2) pulo.dois += 1; else pulo.mais += 1;
      }
      if (!d.length) return null;
      const m = d.reduce((x, y) => x + y, 0) / d.length, dp = Math.sqrt(d.reduce((x, y) => x + (y - m) * (y - m), 0) / d.length);
      const h = {}; d.forEach((x) => { const c = Math.round(x / (1000 / 60)); h[c] = (h[c] || 0) + 1; });
      return { pinturas: d.length + 1, por_segundo: Math.round(10000 / m) / 10, intervalo_medio_ms: Math.round(m * 10) / 10, desvio_ms: Math.round(dp * 10) / 10,
        maior_ms: Math.round(Math.max(...d) * 10) / 10, em_quadros_da_tela: h, avanco_do_video: pulo };
    };
    // a tela: intervalo entre quadros da tela (para saber se a própria página engasgou)
    const dt = []; for (let k = prim + 1; k < n; k++) dt.push(a.t[k] - a.t[k - 1]);
    const longos = dt.filter((x) => x > 25).length;
    // os quadros da própria tela durante o aceno e o laço
    const telaEm = (fase) => { const x = []; for (let k = prim + 1; k < n; k++) if (a.f[k] === fase && a.f[k - 1] === fase) x.push(a.t[k] - a.t[k - 1]); const m = x.reduce((u, v) => u + v, 0) / (x.length || 1); return { por_segundo: Math.round(10000 / m) / 10, acima_de_25ms: x.filter((v) => v > 25).length, de: x.length }; };
    fases.tela_no_aceno = telaEm('aceno'); fases.tela_no_parado = telaEm('parado');
    return { fases, aceno: trecho('aceno'), parado: trecho('parado'), tela: { quadros: dt.length, acima_de_25ms: longos, maior_ms: Math.round(Math.max(...dt)) } };
  }, { sobe, QPS });
  r.processador = { aceno_pct: Math.round((g1.tarefa - g0.tarefa) / 2 * 100), aceno_script_pct: Math.round((g1.script - g0.script) / 2 * 100),
    parado_pct: Math.round((g3.tarefa - g2.tarefa) / 3 * 100), parado_script_pct: Math.round((g3.script - g2.script) / 3 * 100) };
  r.primeira_entrada = primeira;
  r.estado = await p.evaluate(() => window.__cm20.estado());
  r.erros = erros;
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
