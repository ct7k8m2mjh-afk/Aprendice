// rodada 29: custo de cada quadro da pista sem o 3D (só a cena), e do 3D na pista pequena do Início (para comparar)
const { chromium } = require('playwright');
const mede = async (p, n) => { await p.evaluate((k) => { window.__q = []; let a = performance.now(); const f = (t) => { window.__q.push(t - a); a = t; if (window.__q.length < k) requestAnimationFrame(f); }; requestAnimationFrame(f); }, n); };
const le = async (p, nome) => { const q = (await p.evaluate(() => window.__q.slice(5))).sort((a, c) => a - c); console.log(nome, 'quadros', q.length, 'mediana', q[q.length >> 1].toFixed(1), 'p95', q[Math.floor(q.length * .95)].toFixed(1)); };
(async () => {
  let b = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] });
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo&abre29=estatisticas');
  await p.waitForSelector('.es29-cena'); await p.waitForTimeout(3000);
  await mede(p, 400); await p.locator('.es29-rota button[data-p="4"]').click(); await p.waitForTimeout(5500); await le(p, 'pista nova, sem 3D:');
  await b.close();
  b = await chromium.launch();
  p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8991/inicio/pro28.html?jeito=a&aluno=ativo');
  await p.waitForTimeout(2500);
  await p.locator('.pv-todos').scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  await mede(p, 300); await p.evaluate(() => window.__pista && window.__pista.corre && window.__pista.corre()); await p.waitForTimeout(5000); await le(p, 'pista do Início (rodada 28), 3D:');
  await b.close();
})();
