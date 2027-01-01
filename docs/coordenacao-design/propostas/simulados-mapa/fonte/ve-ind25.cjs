/* Confere o index do artefato com a proposta da rodada 25, servido em 8962. */
const { chromium } = require('playwright');
(async () => {
  const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r25/fotos/';
  const b = await chromium.launch(); let ok = 0; const ruins = [];
  const t = (nome, cond, extra) => { if (cond) ok++; else ruins.push(nome + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); };
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto('http://127.0.0.1:8962/index.html'); await p.waitForTimeout(2800);
  const med = () => p.evaluate(() => { const q = document.getElementById('r25-quadro'), c = document.getElementById('r25-depois-caixa'), d = q.contentDocument; return { quadro: [q.offsetWidth, q.offsetHeight], caixa: [c.clientWidth, c.clientHeight], corpo: Math.ceil(d.body.getBoundingClientRect().height), rolaDentro: d.documentElement.scrollHeight > d.documentElement.clientHeight + 2, lateral: document.documentElement.scrollWidth > innerWidth }; });
  let m = await med(); console.log('inicio', JSON.stringify(m));
  t('a proposta nova é a primeira da página', await p.evaluate(() => document.querySelector('main section, body section').id === 'aj-r25'), await p.evaluate(() => document.querySelector('section').id));
  t('o quadro tem a altura do conteúdo, sem rolagem por dentro nem lateral', Math.abs(m.quadro[1] - m.corpo) <= 2 && !m.rolaDentro && !m.lateral && m.quadro[0] === 1440, m);
  t('botão "Tirar da página" na proposta nova', await p.evaluate(() => !!document.querySelector('#aj-r25 .tira-cab .tira-btn')));
  t('a tela da rodada 24 só carrega quando aparece', await p.evaluate(() => document.getElementById('r24-quadro').getAttribute('loading') === 'lazy'));
  const fr = p.frames().find((f) => f.url().includes('simulados-mapa-r25'));
  const pos = async (sel) => { const s = await fr.$eval(sel, (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); const q = await p.$eval('#r25-quadro', (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.width / x.offsetWidth]; }); return [q[0] + s[0] * q[2], q[1] + s[1] * q[2]]; };
  await p.screenshot({ path: F + 'ind-0.png' });
  /* Mostrar: ingressos */
  await p.click('#r25-mostra [data-m="ingressos"]'); await p.waitForTimeout(1500);
  t('"Ingressos" rola até os resultados', await p.evaluate(() => scrollY > 300), await p.evaluate(() => scrollY));
  await p.screenshot({ path: F + 'ind-1.png' });
  let c = await pos('.r-bi[data-r="enem-2024"]'); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(500);
  t('toque num ingresso dentro do quadro abre o detalhe', await fr.evaluate(() => document.querySelector('.r-det .r-nome').textContent === 'ENEM 2024'));
  /* Mostrar: camaleão */
  await p.click('#r25-mostra [data-m="camaleao"]'); await p.waitForTimeout(1800);
  t('"Camaleão" troca para o aluno novo e marca o botão', await fr.evaluate(() => !!document.querySelector('.espia2')) && (await p.getAttribute('#r25-aluno [data-a="novo"]', 'aria-pressed')) === 'true');
  m = await med(); t('aluno novo: quadro acompanha a altura', Math.abs(m.quadro[1] - m.corpo) <= 2 && !m.rolaDentro, m);
  await p.screenshot({ path: F + 'ind-2.png' });
  /* visuais dos cartões */
  for (const n of ['2', '3', '1']) { await p.click(`#r25-cartoes [data-c="${n}"]`); await p.waitForTimeout(200); t('visual ' + n, (await fr.evaluate(() => document.documentElement.dataset.cartoes)) === n); }
  await p.click('#r25-larg [data-w="1280"]'); await p.waitForTimeout(600); m = await med();
  t('1280: quadro com 1280 e altura do conteúdo', m.quadro[0] === 1280 && Math.abs(m.quadro[1] - m.corpo) <= 2 && !m.lateral, m);
  await p.click('#r25-larg [data-w="1440"]');
  /* lado a lado */
  await p.click('#r25-vista [data-v="lado"]'); await p.waitForTimeout(3500);
  const lado = await p.evaluate(() => { const a = document.getElementById('r25-quadro-a'), n = document.getElementById('r25-quadro'); return { antesVisivel: !document.getElementById('r25-antes').hidden, carregou: !!(a.contentWindow && a.contentWindow.__mapa21), antesAluno: a.contentWindow.__mapa21.estado().aluno, antesVelho: !!a.contentDocument.querySelector('.espia'), antesNovo: !!a.contentDocument.querySelector('.espia2'), depoisNovo: !!n.contentDocument.querySelector('.espia2'), lateral: document.documentElement.scrollWidth > innerWidth }; });
  t('lado a lado: o antes carrega no mesmo aluno, com o camaleão antigo; o depois, com o novo', lado.antesVisivel && lado.carregou && lado.antesVelho && !lado.antesNovo && lado.depoisNovo && !lado.lateral, lado);
  await p.evaluate(() => document.getElementById('r25-lado').scrollIntoView({ block: 'start' })); await p.waitForTimeout(400); await p.screenshot({ path: F + 'ind-3.png' });
  await p.click('#r25-mostra [data-m="ingressos"]'); await p.waitForTimeout(1800);
  t('lado a lado, ingressos: antes com o cartão antigo, depois com 3 ingressos', await p.evaluate(() => { const a = document.getElementById('r25-quadro-a').contentDocument, n = document.getElementById('r25-quadro').contentDocument; return !!a.querySelector('.r-nota') && !a.querySelector('.r-bi') && n.querySelectorAll('.r-bi').length === 3; }));
  await p.screenshot({ path: F + 'ind-4.png' });
  await p.click('#r25-vista [data-v="depois"]');
  /* resposta */
  await p.click('input[name=r25][value="Peço mudanças"]'); await p.waitForTimeout(600);
  const barra = (await p.textContent('.barra')).replace(/\s+/g, ' ');
  t('a linha do alto mostra a resposta', /Camaleão e ingressos: peço mudanças/.test(barra), barra.slice(0, 120));
  t('avisa que falta o porquê', /Falta escrever o porquê/.test(await p.textContent('#r25-estado')), await p.textContent('#r25-estado'));
  await p.reload(); await p.waitForTimeout(2600);
  t('a resposta volta depois de recarregar (guardada no navegador)', (await p.evaluate(() => (document.querySelector('input[name=r25]:checked') || {}).value)) === 'Peço mudanças');
  await p.evaluate(() => localStorage.clear());
  /* tirar e trazer de volta a proposta nova */
  await p.reload(); await p.waitForTimeout(2200);
  await p.click('#aj-r25 .tira-btn'); await p.waitForTimeout(400);
  t('"Tirar da página" esconde a proposta nova', await p.evaluate(() => document.getElementById('aj-r25').hidden));
  await p.evaluate(() => { const d = document.querySelector('#tiradas details'); if (d) d.open = true; }); await p.click('#tiradas [data-volta]'); await p.waitForTimeout(900);
  t('"Trazer de volta" mostra de novo, com a tela no tamanho certo', await p.evaluate(() => !document.getElementById('aj-r25').hidden && document.getElementById('r25-quadro').offsetHeight > 800));
  await p.evaluate(() => localStorage.clear());
  await p.evaluate(() => document.getElementById('aj-r24').scrollIntoView()); await p.waitForTimeout(3000);
  t('a rodada 24 carrega ao rolar até ela', await p.evaluate(() => { const q = document.getElementById('r24-quadro'); return q.offsetHeight > 800 && !!q.contentWindow.__mapa21; }));
  t('sem erros na página', erros.length === 0, erros.slice(0, 3));
  console.log(`index: ${ok}/${ok + ruins.length}`); ruins.forEach((r) => console.log('  FALHOU', r.slice(0, 500)));
  await b.close();
})();
