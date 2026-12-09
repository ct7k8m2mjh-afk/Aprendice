// Monta as opções da tela de entrada por cima do site no ar (só no navegador desta conferência) e tira os prints.
// node opcoes.cjs <saida-dir>
const { chromium } = require('playwright');
const out = process.argv[2];
const BASE = 'https://aprendice.vercel.app';

const CSS_COMUM = `
.l-ilustracao, .l-vantagens { display: none !important; }
.av { position: relative; z-index: 3; margin-top: 26px; font-family: inherit; color: var(--l-texto); }
.av * { box-sizing: border-box; }
.av-cartao { background: var(--l-painel); border: 1px solid var(--l-painel-borda); border-radius: 20px; }
.av-sub { color: var(--l-texto3); }
`;

const ICON = {
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  bar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 20v-5m5 5v-9m5 9V8m5 12V3"/></svg>',
};
const BENEF = [
  ['cal', 'Saiba o que estudar hoje', 'Pelo que cai nas suas provas e pelo que você mais erra.'],
  ['doc', 'Questões das provas oficiais', 'Com a fonte, o gabarito e a resolução comentada.'],
  ['bar', 'Veja onde você mais erra', 'Acerto por matéria, tema e nível.'],
];

const OPCOES = {
  // 1 — Prévia de uma questão sendo corrigida (o produto no lugar da ilustração)
  'op1-previa': {
    css: `
.av1 { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); gap: 22px; align-items: stretch; }
.av1-q { padding: 20px 22px; }
.av1-cab { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; color: var(--l-texto3); margin-bottom: 14px; }
.av1-cab b { color: var(--l-texto); font-weight: 600; }
.av1-l { height: 9px; border-radius: 6px; background: color-mix(in srgb, var(--l-texto) 12%, transparent); margin: 0 0 8px; }
.av1-alts { margin-top: 16px; display: grid; gap: 8px; }
.av1-alt { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 12px; border: 1px solid var(--l-painel-borda); font-size: 13.5px; }
.av1-alt i { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-weight: 700; font-size: 12px; border: 1.5px solid color-mix(in srgb, var(--l-texto) 30%, transparent); }
.av1-alt span { flex: 1; height: 8px; border-radius: 6px; background: color-mix(in srgb, var(--l-texto) 10%, transparent); }
.av1-alt.err { border-color: #c2412d; background: color-mix(in srgb, #c2412d 8%, transparent); }
.av1-alt.err i { background: #c2412d; border-color: #c2412d; color: #fff; }
.av1-alt.ok { border-color: #13804a; background: color-mix(in srgb, #13804a 8%, transparent); }
.av1-alt.ok i { background: #13804a; border-color: #13804a; color: #fff; }
.av1-lado { display: grid; gap: 12px; align-content: start; }
.av1-bloco { padding: 16px 18px; }
.av1-bloco b { display: block; font-size: 14px; margin-bottom: 6px; }
.av1-bloco p { margin: 0; font-size: 13.5px; line-height: 1.4; color: var(--l-texto3); }
.av1-bloco.err b { color: #c2412d; } .av1-bloco.ok b { color: #13804a; }
`,
    html: `<div class="av av1">
  <div class="av-cartao av1-q">
    <div class="av1-cab"><span><b>Questão de prova</b> · com a fonte</span><span>Biologia · Citologia</span></div>
    <div class="av1-l" style="width:96%"></div><div class="av1-l" style="width:88%"></div><div class="av1-l" style="width:62%"></div>
    <div class="av1-alts">
      <div class="av1-alt"><i>A</i><span style="max-width:70%"></span></div>
      <div class="av1-alt err"><i>B</i><span style="max-width:84%"></span></div>
      <div class="av1-alt ok"><i>C</i><span style="max-width:58%"></span></div>
      <div class="av1-alt"><i>D</i><span style="max-width:76%"></span></div>
    </div>
  </div>
  <div class="av1-lado">
    <div class="av-cartao av1-bloco err"><b>Por que você errou</b><p>A correção começa pela letra que você marcou.</p></div>
    <div class="av-cartao av1-bloco ok"><b>Resposta e pegadinha</b><p>A certa e a armadilha que a banca usou.</p></div>
    <div class="av-cartao av1-bloco"><b>Volta na revisão</b><p>O erro reaparece na data certa até você acertar.</p></div>
  </div>
</div>`,
  },
  // 2 — Números verdadeiros do banco, em destaque
  'op2-numeros': {
    css: `
.av2 { display: grid; gap: 0; }
.av2-n { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 24px 8px 20px; border-bottom: 1px solid var(--l-painel-borda); }
.av2-n div { padding: 0 24px; border-left: 1px solid var(--l-painel-borda); }
.av2-n div:first-child { border-left: 0; }
.av2-n strong { display: block; font: 800 46px/1 var(--titulo, 'Inter Tight'), sans-serif; letter-spacing: -.03em; }
.av2-n span { display: block; margin-top: 8px; font-size: 15px; color: var(--l-texto3); }
.av2-b { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; padding: 18px 24px 20px; }
.av2-b div { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.35; }
.av2-b svg { flex: none; width: 20px; height: 20px; color: var(--l-verde); margin-top: 1px; }
.av2-b b { display: block; } .av2-b small { display: block; margin-top: 3px; font-size: 13.5px; color: var(--l-texto3); }
`,
    html: `<div class="av av-cartao av2">
  <div class="av2-n">
    <div><strong>26.896</strong><span>questões de prova</span></div>
    <div><strong>415</strong><span>provas desde 2020</span></div>
    <div><strong>57</strong><span>instituições</span></div>
  </div>
  <div class="av2-b">${BENEF.map(([i, t, s]) => `<div>${ICON[i]}<span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>
</div>`,
  },
  // 3 — Lista limpa, sem ilustração e sem caixas
  'op3-lista': {
    css: `
.av3 { max-width: 640px; padding: 4px 24px; }
.av3 div { display: grid; grid-template-columns: 44px 1fr; gap: 16px; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--l-painel-borda); }
.av3 div:last-child { border-bottom: 0; }
.av3 i { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: var(--l-texto); color: var(--l-painel); }
.av3 svg { width: 20px; height: 20px; }
.av3 b { display: block; font-size: 17px; letter-spacing: -.01em; }
.av3 small { display: block; margin-top: 3px; font-size: 15px; color: var(--l-texto3); }
`,
    html: `<div class="av av-cartao av3">${BENEF.map(([i, t, s]) => `<div><i>${ICON[i]}</i><span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>`,
  },
  // 4 — As instituições como prova de confiança
  'op4-instituicoes': {
    css: `
.av4 { display: grid; gap: 0; }
.av4-p { padding: 20px 22px 18px; border-bottom: 1px solid var(--l-painel-borda); }
.av4-p p { margin: 0 0 14px; font-size: 15px; } .av4-p p b { font-weight: 700; }
.av4-t { display: flex; flex-wrap: wrap; gap: 8px; }
.av4-t span { padding: 7px 12px; border-radius: 999px; border: 1px solid var(--l-painel-borda); font-size: 13.5px; font-weight: 600; background: var(--l-creme); }
.av4-t span.mais { background: transparent; color: var(--l-texto); font-weight: 500; border-style: dashed; }
.av4-b { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; padding: 16px 4px 18px; }
.av4-b div { padding: 0 18px; border-left: 1px solid var(--l-painel-borda); font-size: 14px; line-height: 1.35; }
.av4-b div:first-child { border-left: 0; }
.av4-b b { display: block; } .av4-b small { display: block; margin-top: 3px; font-size: 13.5px; color: var(--l-texto3); }
`,
    html: `<div class="av av-cartao av4">
  <div class="av4-p"><p><b>Provas de 57 instituições</b>, de todas as regiões, desde 2020.</p>
    <div class="av4-t">${['ENEM', 'Fuvest', 'Unicamp', 'Unesp', 'UERJ', 'Santa Casa', 'Einstein', 'Unifesp', 'UFPR', 'PUCRS', 'UECE', 'UEA', 'Mackenzie', 'ITA'].map((n) => `<span>${n}</span>`).join('')}<span class="mais">e mais 43</span></div></div>
  <div class="av4-b">${BENEF.map(([, t, s]) => `<div><b>${t}</b><small>${s}</small></div>`).join('')}</div>
</div>`,
  },
  // 5 — Prévia do painel de desempenho (onde você mais erra)
  'op5-painel': {
    css: `
.av5 { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: 22px; align-items: stretch; }
.av5-g { padding: 20px 22px; }
.av5-g h3 { margin: 0 0 4px; font: 700 17px/1.2 var(--titulo, 'Inter Tight'), sans-serif; letter-spacing: -.01em; }
.av5-g > small { display: block; font-size: 12.5px; color: var(--l-texto3); margin-bottom: 14px; }
.av5-l { display: grid; grid-template-columns: 96px 1fr 40px; gap: 10px; align-items: center; font-size: 13.5px; margin-bottom: 9px; }
.av5-l s { display: block; height: 10px; border-radius: 6px; background: color-mix(in srgb, var(--l-texto) 10%, transparent); text-decoration: none; position: relative; overflow: hidden; }
.av5-l s::after { content: ''; position: absolute; inset: 0 auto 0 0; width: var(--w); border-radius: 6px; background: var(--c); }
.av5-l em { font-style: normal; text-align: right; font-variant-numeric: tabular-nums; color: var(--l-texto3); }
.av5-lado { display: grid; gap: 12px; align-content: start; }
.av5-x { padding: 16px 18px; }
.av5-x b { display: block; font-size: 14px; margin-bottom: 4px; } .av5-x p { margin: 0; font-size: 13.5px; line-height: 1.4; color: var(--l-texto3); }
.av5-x strong { display: block; font: 800 30px/1 var(--titulo, 'Inter Tight'), sans-serif; letter-spacing: -.02em; margin-bottom: 6px; }
`,
    html: `<div class="av av5">
  <div class="av-cartao av5-g"><h3>Onde você mais erra</h3><small>Exemplo do painel do aluno</small>
    ${[['Biologia', 78, '#3b8a3e'], ['Química', 64, '#b8327a'], ['Matemática', 52, '#2a4fb8'], ['Física', 41, '#d9741f'], ['Português', 70, '#7a46b8']].map(([n, p, c]) => `<div class="av5-l"><span>${n}</span><s style="--w:${p}%;--c:${c}"></s><em>${p}%</em></div>`).join('')}
  </div>
  <div class="av5-lado">
    <div class="av-cartao av5-x"><strong>12</strong><b>questões para revisar hoje</b><p>O que você errou volta na data certa.</p></div>
    <div class="av-cartao av5-x"><b>Questões das provas oficiais</b><p>Com a fonte, o gabarito e a resolução comentada.</p></div>
  </div>
</div>`,
  },
  // 6 — Ilustração mantida, menor e emoldurada; vantagens numa faixa só, sem caixas
  'op6-faixa': {
    css: `
.l-ilustracao { display: flex !important; min-height: 0 !important; max-height: 240px !important; margin: 14px 0 0 !important; }
.l-ilustracao .l-barras { display: none !important; }
.l-ilustracao img { max-height: 230px !important; width: auto !important; }
.av6 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 14px; padding: 16px 6px; }
.av6 div { display: flex; gap: 10px; padding: 0 18px; border-left: 1px solid var(--l-painel-borda); font-size: 14px; line-height: 1.35; }
.av6 div:first-child { border-left: 0; }
.av6 svg { flex: none; width: 20px; height: 20px; color: var(--l-verde); margin-top: 1px; }
.av6 b { display: block; } .av6 small { display: block; margin-top: 3px; font-size: 13.5px; color: var(--l-texto3); }
`,
    html: `<div class="av av-cartao av6">${BENEF.map(([i, t, s]) => `<div>${ICON[i]}<span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>`,
  },
};

const TEXTOS = [
  'ENEM e vestibulares de todas as regiões',
  'Mais de 26 mil questões de 415 provas oficiais',
  'Provas oficiais de 57 instituições, desde 2020',
  'Preparação para o ENEM e os vestibulares',
  'Estudo guiado pelas provas que você vai fazer',
];

async function abre(b, tema) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: tema === 'escuro' ? 'dark' : 'light', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(BASE + '/#/boas-vindas');
  await p.waitForSelector('.l-grade', { timeout: 30000 });
  await p.waitForSelector('.abertura', { state: 'detached', timeout: 15000 }).catch(() => {});
  if (tema === 'escuro') await p.locator('.tema-seg button').nth(1).click().catch(() => {});
  await p.mouse.move(0, 899);
  await p.waitForTimeout(1500);
  return { ctx, p };
}

module.exports = { OPCOES, CSS_COMUM };
if (require.main === module) (async () => {
  const b = await chromium.launch();
  for (const tema of ['claro', 'escuro']) {
    for (const [id, o] of Object.entries(OPCOES)) {
      const { ctx, p } = await abre(b, tema);
      await p.addStyleTag({ content: CSS_COMUM + o.css });
      await p.evaluate((html) => { const v = document.querySelector('.l-vantagens'); v.insertAdjacentHTML('afterend', html); }, o.html);
      await p.waitForTimeout(500);
      const m = await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, fim: Math.round(document.querySelector('.av').getBoundingClientRect().bottom) }));
      await p.screenshot({ path: `${out}/${id}-${tema}.jpg`, type: 'jpeg', quality: 86 });
      console.log(id, tema, JSON.stringify(m));
      await ctx.close();
    }
    if (tema === 'claro') {
      for (let i = 0; i < TEXTOS.length; i++) {
        const { ctx, p } = await abre(b, tema);
        await p.evaluate((t) => { const s = document.querySelector('.l-selo'); s.lastChild.textContent = ' ' + t; }, TEXTOS[i]);
        const r = await p.evaluate(() => { const e = document.querySelector('.l-apresenta').getBoundingClientRect(); const t = document.querySelector('.l-titulo').getBoundingClientRect(); return { x: e.x, y: 0, w: e.width, h: t.bottom + 12 }; });
        await p.screenshot({ path: `${out}/texto${i + 1}.jpg`, type: 'jpeg', quality: 88, clip: { x: Math.max(0, r.x - 20), y: 0, width: Math.min(r.w + 40, 1100), height: r.h } });
        await ctx.close();
      }
      console.log('textos ok');
    }
  }
  await b.close();
})();
