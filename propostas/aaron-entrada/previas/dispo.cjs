// Prévias de disposição da coluna da esquerda com os textos escolhidos pelo Aaron.
const { chromium } = require('playwright');
const { OPCOES, CSS_COMUM } = require('./opcoes.cjs');
const out = process.argv[2];
const SELO = 'Mais de 26 mil questões de 415 provas oficiais';
const TIT = 'Estude com tudo o que você precisa, num só lugar, <em>e dê o primeiro passo rumo à sua carreira.</em>';
const LEAD = 'Já escolheu a faculdade que você quer? Então treine com o Aprendice: questões do ENEM e dos vestibulares, do nível básico ao avançado, e saia na frente na disputa pela vaga. Crie sua conta e comece hoje!';
const TIPO = `
.l-titulo { font-size: clamp(32px, 3vw, 46px) !important; line-height: 1.1 !important; max-width: 640px !important; margin-top: 30px !important; text-wrap: balance !important; }
.l-titulo em { white-space: normal !important; margin-top: 4px; }
.l-titulo em::after { bottom: -14px !important; }
.l-lead { margin-top: 34px !important; max-width: 590px !important; line-height: 1.6 !important; }
.av { margin-top: 36px !important; }
`;
const VARS = {
  'd1-lista': { ...OPCOES['op3-lista'], extra: '' },
  'd2-previa': { ...OPCOES['op1-previa'], extra: '.av1-alt { padding: 6px 10px !important; } .av1-alts { margin-top: 12px !important; gap: 7px !important; } .av1-q { padding: 18px 20px !important; } .av1-bloco.ok b { color: var(--l-verde) !important; }' },
  'd3-ilustracao': { ...OPCOES['op6-faixa'], extra: '.l-ilustracao { max-height: 200px !important; margin-top: 26px !important; } .l-ilustracao img { max-height: 190px !important; } .av { margin-top: 18px !important; }' },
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
    await p.addStyleTag({ content: CSS_COMUM + o.css + TIPO + o.extra });
    await p.evaluate(([s, t, l, html]) => {
      document.querySelector('.l-selo').lastChild.textContent = ' ' + s;
      document.querySelector('.l-titulo').innerHTML = t;
      document.querySelector('.l-lead').textContent = l;
      document.querySelector('.l-vantagens').insertAdjacentHTML('afterend', html);
    }, [SELO, TIT, LEAD, o.html]);
    await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, selo: Math.round(r('.l-selo').top), tit: [Math.round(r('.l-titulo').top), Math.round(r('.l-titulo').bottom)], lead: [Math.round(r('.l-lead').top), Math.round(r('.l-lead').bottom)], av: [Math.round(r('.av').top), Math.round(r('.av').bottom)], painel: [Math.round(r('.l-painel').top), Math.round(r('.l-painel').bottom)] }; });
    console.log(id, tema, JSON.stringify(m));
    await p.screenshot({ path: `${out}/${id}-${tema}.jpg`, type: 'jpeg', quality: 86 });
    await ctx.close();
  }
  await b.close();
})();
