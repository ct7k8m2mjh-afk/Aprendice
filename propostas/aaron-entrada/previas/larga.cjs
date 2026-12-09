// Prévia: ilustração refeita em faixa larga, com os textos escolhidos pelo Aaron.
const { chromium } = require('playwright'); const fs = require('fs');
const { OPCOES, CSS_COMUM } = require('./opcoes.cjs');
const out = process.argv[2];
const IMG = 'data:image/webp;base64,' + fs.readFileSync(__dirname + '/fig/cena-larga.webp').toString('base64');
const SELO = 'Mais de 26 mil questões de 415 provas oficiais';
const TIT = 'Estude com tudo o que você precisa, num só lugar, <em>e dê o primeiro passo rumo à sua carreira.</em>';
const LEAD = 'Já escolheu a faculdade que você quer? Então treine com o Aprendice: questões do ENEM e dos vestibulares, do nível básico ao avançado, e saia na frente na disputa pela vaga. Crie sua conta e comece hoje!';
const TIPO = `
.l-titulo { font-size: clamp(32px, 3vw, 46px) !important; line-height: 1.1 !important; max-width: 640px !important; margin-top: 30px !important; text-wrap: balance !important; }
.l-titulo em { white-space: normal !important; margin-top: 4px; }
.l-titulo em::after { bottom: -14px !important; }
.l-lead { margin-top: 34px !important; max-width: 590px !important; line-height: 1.6 !important; }
.l-ilustracao { display: block !important; flex: none !important; min-height: 0 !important; max-height: none !important; margin: 26px 0 0 !important; }
.l-ilustracao .l-barras { display: none !important; }
.l-figura { width: 100% !important; max-width: none !important; height: auto !important; max-height: none !important; padding: 0 !important; filter: none !important; background: none !important; border-radius: 0 !important; }
[data-theme='dark'] .tela-login .l-figura { background: none !important; padding: 0 !important; }
.l-ilustracao { margin-top: 20px !important; }
`;
const faixa = OPCOES['op6-faixa'];
const VARS = {
  'l1-faixa': { css: CSS_COMUM.replace('.l-ilustracao, .l-vantagens { display: none !important; }', '.l-vantagens { display: none !important; }') + faixa.css.split('\n').filter((l) => l.startsWith('.av6')).join('\n') + '.av { margin-top: 20px !important; }', html: faixa.html },
  'l2-caixas': { css: '.l-vantagens { margin-top: 10px !important; } .l-ilustracao { margin-top: 14px !important; }', html: '' },
};
async function abre(b, tema) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('https://aprendice.vercel.app/#/boas-vindas');
  await p.waitForSelector('.l-grade', { timeout: 30000 });
  await p.waitForSelector('.abertura', { state: 'detached', timeout: 15000 }).catch(() => {});
  if (tema === 'escuro') await p.locator('.tema-seg button').nth(1).click().catch(() => {});
  await p.mouse.move(0, 899); await p.waitForTimeout(1500);
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch();
  for (const tema of ['claro', 'escuro']) for (const [id, o] of Object.entries(VARS)) {
    const { ctx, p } = await abre(b, tema);
    await p.addStyleTag({ content: TIPO + o.css });
    await p.evaluate(([s, t, l, html, img]) => {
      document.querySelector('.l-selo').lastChild.textContent = ' ' + s;
      document.querySelector('.l-titulo').innerHTML = t;
      document.querySelector('.l-lead').textContent = l;
      const f = document.querySelector('.l-figura'); f.removeAttribute('width'); f.removeAttribute('height'); f.src = img;
      if (html) document.querySelector('.l-vantagens').insertAdjacentHTML('afterend', html);
    }, [SELO, TIT, LEAD, o.html, IMG]);
    await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)]; }; return { sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, lead: r('.l-lead'), fig: r('.l-figura'), av: r('.av'), cx: r('.l-vantagens'), painel: r('.l-painel') }; });
    console.log(id, tema, JSON.stringify(m));
    await p.screenshot({ path: `${out}/${id}-${tema}.jpg`, type: 'jpeg', quality: 86 });
    await ctx.close();
  }
  await b.close();
})();
