const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const L of [1440, 1280]) { const p = await b.newPage({ viewport: { width: L, height: 900 } });
  await p.goto('http://127.0.0.1:8994/inicio/pro33.html?jeito=a&aluno=novo'); await p.waitForTimeout(2500);
  console.log(L, JSON.stringify(await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const g = e.getBoundingClientRect(), c = getComputedStyle(e); return [Math.round(g.left), Math.round(g.width), Math.round(g.height), c.fontSize, c.fontWeight, c.lineHeight, c.textAlign]; };
    const medir = (s, t) => { const e = document.querySelector(s), a = e.textContent; const sp = document.createElement('span'); sp.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(e).font + ';letter-spacing:' + getComputedStyle(e).letterSpacing; sp.textContent = t; document.body.appendChild(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return Math.round(w); };
    return { t: r('#sp17-t'), sp17: r('.sp17'), corpo: r('.in2-ing-a'), campo: r('#sp18-campo'), busca: r('.sp18-busca'), c: r('.sp17-c'), can: r('.pz-canhoto'), cHtml: document.querySelector('.sp17-c').parentElement.outerHTML.slice(0, 300), ing: r('.in2-ingresso'),
      tit: ['Onde você quer passar?', 'Selecione seu vestibular', 'Selecione sua prova', 'Defina sua prova-alvo', 'Selecione a prova desejada', 'Qual prova você vai prestar?', 'Selecione a prova que vai prestar'].map((t) => [t, medir('#sp17-t', t)]),
      verde: ['A prova manda', 'O estudo segue', 'o vestibular', 'selecionado.', 'O conteúdo', 'é priorizado', 'conforme a prova.', 'Questões', 'e simulados', 'seguem essa prova.', 'pela prova escolhida.'].map((t) => [t, medir('.sp17-c', t)]),
      ph: ['Digite o nome do vestibular ou da universidade', 'Digite o nome da prova ou da universidade'].map((t) => [t, medir('#sp18-campo', t)]) }; }))); await p.close(); }
  await b.close();
})();
