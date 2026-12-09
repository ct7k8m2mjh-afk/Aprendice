const { chromium } = require('playwright');
const out = process.argv[2];
const SELO = 'Mais de 26 mil questões de 415 provas oficiais';
const TIT = 'Estude com tudo o que você precisa, num só lugar, <em>e dê o primeiro passo rumo à sua carreira.</em>';
const LEAD = 'Já escolheu a faculdade que você quer? Então treine com o Aprendice: questões do ENEM e dos vestibulares, do nível básico ao avançado, e saia na frente na disputa pela vaga. Crie sua conta e comece hoje!';
async function abre(b, tema, w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('https://aprendice.vercel.app/#/boas-vindas');
  await p.waitForSelector('.l-grade', { timeout: 30000 });
  await p.waitForSelector('.abertura', { state: 'detached', timeout: 15000 }).catch(() => {});
  if (tema === 'escuro') await p.locator('.tema-seg button').nth(1).click().catch(() => {});
  await p.mouse.move(0, h - 1); await p.waitForTimeout(1500);
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch();
  for (const tema of ['claro', 'escuro']) for (const [nome, depois] of [['antes', false], ['depois', true]]) {
    const { ctx, p } = await abre(b, tema, 1440, 900);
    if (depois) {
      await p.addStyleTag({ content: '.l-titulo em { white-space: normal !important; } .l-titulo { text-wrap: balance !important; }' });
      await p.evaluate(([s, t, l]) => {
        document.querySelector('.l-selo').lastChild.textContent = ' ' + s;
        document.querySelector('.l-titulo').innerHTML = t;
        document.querySelector('.l-lead').textContent = l;
      }, [SELO, TIT, LEAD]);
      await p.waitForTimeout(400);
    }
    const m = await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, tit: document.querySelector('.l-titulo').getBoundingClientRect().height, lead: document.querySelector('.l-lead').getBoundingClientRect().height }));
    console.log(nome, tema, JSON.stringify(m));
    await p.screenshot({ path: `${out}/${nome}-${tema}.jpg`, type: 'jpeg', quality: 86 });
    await ctx.close();
  }
  await b.close();
})();
