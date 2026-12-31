// Pranchas do plano: o camaleão do laboratório (mesmo motor) em cima das fotos reais do site, 1440 x 900.
// Uso: node pranchas.js [nome ...]   (sem nome = todas)
const { chromium } = require('playwright');
const MAT = '#1F3FA6', QUI = '#C2188B', LIMA = '#A6BD22';
const P = [
  { nome: 'flash_olho', foto: 'flash_limpo', larg: 130, x: 935, y: 212, lado: 1, olhoSo: true, fundo: '#A9C9F5' },
  { nome: 'flash', foto: 'flash_limpo', larg: 130, x: 935, y: 212, lado: 1, rosto: 'explicando', fala: 'Responda com uma palavra. Eu confiro na hora.', onde: 'costas', largBalao: 250, olha: 'frente' },
  { nome: 'simulados', foto: 'simulados_sem', larg: 160, x: 372, y: 748, lado: 1, rosto: 'explicando', fala: 'Toque no seu estado. Eu mostro as provas de lá.', onde: 'cima', largBalao: 226, olhaPara: [700, 560] },
  { nome: 'materia', foto: 'mat', larg: 190, x: 660, y: 294, lado: 1, cor: MAT, rosto: 'explicando', fala: 'Escolha um tema. Ou treine o que mais cai.', onde: 'frente', largBalao: 250, olha: 'frente' },
  { nome: 'tema', foto: 'tema_sem', larg: 160, x: 1290, y: 596, lado: -1, cor: MAT, rosto: 'explicando', fala: 'Comece no básico. As questões sobem de nível com você.', onde: 'frente', largBalao: 270, olha: 'frente' },
  { nome: 'questao_antes', foto: 'questao_antes', larg: 140, x: 1180, y: 560, lado: -1, olhoSo: true, fundo: '#FBFAF7' },
  { nome: 'questao_depois', foto: 'questao_depois', larg: 140, x: 1180, y: 792, lado: -1, rosto: 'acolhendo', lingua: [1058, 636] },
  { nome: 'menu', foto: 'materias', larg: 120, x: 98, y: 833, lado: 1, rosto: 'simpatico', fala: 'Dúvida nesta tela? Me chame.', onde: 'cima', largBalao: 172, olha: 'frente' },
  { nome: 'revisao', foto: 'revisao', larg: 130, x: 1062, y: 187, lado: 1, cor: QUI, rosto: 'explicando', fala: 'Aqui eu explico a matéria, página por página.', onde: 'cima', largBalao: 390, teto: 64, olha: 'frente' },
];
const quais = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1560, height: 1500 }, deviceScaleFactor: 2, colorScheme: 'light' });
  p.on('pageerror', e => console.log('ERRO', String(e.stack || e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8765/lab3/index.html#materia', { waitUntil: 'load' });
  await p.waitForFunction(() => window.laboratorio && window.laboratorio.m && window.laboratorio.m.pronto, null, { timeout: 90000 });
  await p.waitForTimeout(2500);
  for (const q of P) {
    if (quais.length && !quais.includes(q.nome)) continue;
    const info = await p.evaluate(async q => {
      const { m } = window.laboratorio;
      const vez = m.novaVez();                       // cancela o roteiro da cena que estava tocando
      m.paraGesto(); m.cala(); m.fechaBalao(); m.paraDeAndar(); m.defineVida(false); m.piscaSozinho = false;
      if (m.desenhoLingua) m.desenhoLingua.style.display = 'none';
      await new Promise(r => setTimeout(r, 340));   // o balão anterior termina de fechar antes do novo
      document.getElementById('zonas').innerHTML = '';
      document.querySelectorAll('.palco > :not(.tela):not(.zonas):not(.mascote-moldura):not(.mascote-balao)').forEach(el => { el.style.display = 'none'; });
      document.querySelectorAll('.mascote-balao').forEach(el => { el.style.display = ''; });
      document.querySelectorAll('.tapa-plano').forEach(el => el.remove());
      const a = document.getElementById('tela-a'), b2 = document.getElementById('tela-b');
      await new Promise((ok, ruim) => { a.onload = ok; a.onerror = ruim; a.src = '/plano_telas/' + q.foto + '.png'; });
      a.classList.add('viva'); a.classList.remove('embaixo'); b2.classList.remove('viva', 'embaixo');
      const palco = document.getElementById('palco');
      for (const [x, y, w, h, cor] of (q.tapa || [])) { const d = document.createElement('div'); d.className = 'tapa-plano'; Object.assign(d.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', background: cor, zIndex: 2 }); palco.appendChild(d); }
      m.acorda && m.acorda();
      m.tetoDoBalao = q.teto;
      m.corte(null); m.tamanho(q.larg); m.vira(q.lado); m.poe(q.x, q.y); m.relevoOlho = 0; m.olhoDePerto(0, true);
      m.expressao(q.rosto || 'simpatico');
      if (q.olhoSo) {
        await m.visual({ camuflado: true, sombra: 0 }, { onda: 'direto', ms: 0 });
        m.relevoOlho = 1.4; m.olhoDePerto(26, true); m.olhaFrente();
      } else {
        await m.visual(q.cor ? { cor: q.cor } : {}, { onda: 'direto', ms: 0 });
        if (q.olhaPara) m.olhaPara(...q.olhaPara); else m.olhaFrente();
      }
      m.assenta(); m.redesenha();
      if (q.fala) m.diz(q.fala, { fica: 600000, onde: q.onde || 'cima', largura: q.largBalao, calado: true }).catch(() => {});
      if (q.lingua) m.lingua(q.lingua[0], q.lingua[1], { fica: 600000 }).catch(() => {});
      await new Promise(r => setTimeout(r, 1800));
      m.assenta(); m.redesenha();
      await new Promise(r => setTimeout(r, 500));
      const c = m.caixa(), r = palco.getBoundingClientRect(), bal = document.querySelector('.mascote-balao:not([hidden])');
      const rb = bal ? bal.getBoundingClientRect() : null;
      return { caixa: [c.x, c.y, c.w, c.h].map(Math.round), boca: m.ondeBoca().map(Math.round), olho: m.ondeOlho().map(Math.round), e: r.width / 1440, px: r.x, py: r.y,
        balao: rb ? [(rb.x - r.x) / (r.width / 1440), (rb.y - r.y) / (r.width / 1440), rb.width / (r.width / 1440), rb.height / (r.width / 1440)].map(Math.round) : null };
    }, q);
    console.log(q.nome, JSON.stringify(info));
    await p.screenshot({ path: `pranchas/${q.nome}.png`, clip: { x: info.px, y: info.py + (await p.evaluate(() => 0)), width: 1440 * info.e, height: 900 * info.e } });
  }
  await b.close();
})().catch(e => { console.error('FALHOU', String(e.stack || e).slice(0, 600)); process.exit(1); });
