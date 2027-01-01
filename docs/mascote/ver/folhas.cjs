/* Refaz as folhas de foto desta pasta (01 a 09), com o motor de verdade. Uso, da raiz do projeto:
     node docs/mascote/ver/folhas.cjs            todas, menos a 09
     node docs/mascote/ver/folhas.cjs 02 04      só estas
     SITE=http://127.0.0.1:4831 node docs/mascote/ver/folhas.cjs 09     a do caderno precisa do site montado e servido
   GUARDA=/uma/pasta guarda as fotos já tiradas, para mexer só na folha sem fotografar de novo. */
const fs = require('fs'), path = require('path');
const { abre, quadros, servidor, WEBGL, RAIZ, INTEIRO, PERTO } = require('./fotografa.cjs');
const { chromium } = require('playwright');
const CREME = '#F6F1E4', GRANDE = { largura: 1120, palco: [1200, 800], meio: 600, chao: 720 };
const ROSTO = { x: 738, y: 142, width: 392, height: 440 }, BOCA = { x: 800, y: 326, width: 330, height: 250 }, LABIO = { x: 850, y: 404, width: 244, height: 178 };
const so = process.argv.slice(2), GUARDA = process.env.GUARDA;

async function foto(nome, tira) {
  const f = GUARDA && path.join(GUARDA, nome + '.json');
  if (f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const r = await tira(); if (f) { fs.mkdirSync(GUARDA, { recursive: true }); fs.writeFileSync(f, JSON.stringify(r)); }
  return r;
}
const clica = async (p, clip) => (await p.screenshot({ type: 'png', clip })).toString('base64');
const im = (f, estilo = '') => `<img src="data:image/png;base64,${f}" style="display:block;width:100%;${estilo}">`;
const txt = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---- a folha: 1800 px de largura, letra grande ---- */
const ESTILO = `
  @font-face { font-family: 'Inter Tight'; font-weight: 100 900; src: url('/app/src/assets/fontes/inter-tight-latin-wght-normal.woff2'); }
  @font-face { font-family: 'Familjen Grotesk'; font-weight: 400 700; src: url('/app/src/assets/fontes/familjen-grotesk-latin-wght-normal.woff2'); }
  * { box-sizing: border-box; } body { margin: 0; background: ${CREME}; } p { margin: 0; }
  #folha { width: 1800px; padding: 44px 48px 48px; color: #17181C; font: 500 27px/1.3 'Familjen Grotesk', sans-serif; }
  h1 { font: 780 60px/1.05 'Inter Tight', sans-serif; letter-spacing: -.02em; margin: 0 0 10px; }
  h2 { font: 740 36px/1.15 'Inter Tight', sans-serif; letter-spacing: -.01em; margin: 34px 0 14px; }
  .sub { font-size: 28px; max-width: 1560px; margin-bottom: 26px; }
  .g { display: grid; gap: 16px; } .c { background: #FCFAF5; border: 1px solid #E4DCC8; border-radius: 16px; overflow: hidden; }
  .l { padding: 10px 16px 14px; } code { font: 700 30px/1.15 ui-monospace, 'DejaVu Sans Mono', monospace; letter-spacing: -.03em; }
  .p { font-size: 23px; line-height: 1.25; } .t { font-size: 22px; text-align: center; padding: 4px 0 8px; } ul { margin: 0; padding-left: 28px; } li { margin: 5px 0; }
  .nao { background: #FBEDE6; border-color: #EBC9B8; } .sim { background: #F2F7D5; border-color: #D5E08F; }`;
let gravador;
async function folha(nome, corpo) {
  if (!gravador) { const s = await servidor(), b = await chromium.launch({ args: WEBGL }); gravador = { s, b, site: `http://127.0.0.1:${s.address().port}` }; }
  const p = await gravador.b.newPage({ viewport: { width: 1800, height: 200 } });
  await p.goto(gravador.site + '/docs/mascote/ver/palco.html'); await p.setContent(`<base href="${gravador.site}/docs/mascote/"><style>${ESTILO}</style><div id="folha">${corpo}</div>`);
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { throw new Error('imagem que não abriu: ' + i.src.slice(0, 90)); }))); });
  const cortado = await p.evaluate(() => [...document.querySelectorAll('#folha *')].filter(e => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.style.overflow !== 'hidden' && !e.closest('svg')).map(e => e.tagName + ' ' + e.textContent.slice(0, 40)));
  if (cortado.length) console.log('AVISO, passa da caixa:', nome, cortado.slice(0, 4));
  const png = (await p.screenshot({ type: 'png', fullPage: true })).toString('base64');
  const webp = await p.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return [c.toDataURL('image/webp', 0.8).split(',')[1], i.width, i.height]; }, png);
  fs.writeFileSync(path.join(__dirname, nome + '.webp'), Buffer.from(webp[0], 'base64')); await p.close();
  console.log(nome + '.webp', webp[1] + 'x' + webp[2], Math.round(webp[0].length * 0.75 / 1024) + ' KB');
}

/* ---- 01: quem ele é ---- */
const MARCAS = [ // [nome, explicação, ponto no corpo (px de adulto-chao.png), lugar da placa (px da folha), começo do risco]
  ['Capacete alto', 'com a fileira de contas claras', [1545, 70], [800, 26], [960, 104]], ['Listras lima', 'uma sobe pelo capacete, outra contorna a bochecha', [1492, 262], [400, 60], [640, 168]],
  ['Três manchas creme', 'três, nunca quatro: a assinatura dele', [1030, 505], [110, 196], [420, 272]], ['Cauda viva', 'no ar, a ponta sempre enrolada', [215, 760], [30, 352], [120, 432]],
  ['Sobrancelha de osso', 'fileira de contas, peça dura', [1660, 318], [1290, 110], [1280, 132]], ['Olho em torre', 'raios claros e escuros, íris dourada; o globo nunca é branco', [1642, 400], [1290, 250], [1280, 272]],
  ['Boca larga', 'canto que sobe, língua rosa; sem dente', [1700, 590], [1290, 420], [1280, 442]], ['Pés em pinça', 'dois feixes de dedos que se fecham, garra curta', [1790, 800], [1290, 570], [1280, 592]],
  ['Papo serrilhado', 'nunca inflado', [1600, 712], [930, 762], [1010, 756]]];
async function f01() {
  const K = 1130 / 2034, OX = 130, OY = 130, P = ([x, y]) => [OX + x * K, OY + y * K];
  const linhas = MARCAS.map(([, , a, , [sx, sy]]) => { const [px, py] = P(a); return `<path d="M${sx} ${sy} L${px} ${py}" stroke="#17181C" stroke-width="3" fill="none"/><circle cx="${px}" cy="${py}" r="8" fill="#CFF002" stroke="#17181C" stroke-width="3"/>`; }).join('');
  await folha('01-quem-ele-e', `<h1>01 · Quem ele é</h1><p class="sub">No caderno, o cenário e os objetos são desenho 2D. <b>O camaleão é 3D: tem volume, textura de escama e luz.</b> Ele nunca vira desenho chapado.</p>
    <div class="c" style="position:relative;height:850px"><img src="imagens/adulto-chao.png" style="position:absolute;left:${OX}px;top:${OY}px;width:1130px"><svg width="1704" height="850" style="position:absolute;inset:0">${linhas}</svg>
      ${MARCAS.map(([n, e, , [x, y]]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${x > 1200 ? 395 : 400}px"><b style="font-size:30px">${n}</b><div class="p">${e}</div></div>`).join('')}</div>
    <div class="g" style="grid-template-columns:600px 1fr;margin-top:18px"><div class="c"><img src="imagens/adulto-retrato.png" style="display:block;width:100%"><div class="l p"><b>O rosto aprovado pelo dono (17/12/2026).</b> "Vamos continuar com esse. Eu amei os detalhes a textura."</div></div>
      <div class="g" style="align-content:start"><div class="c nao"><div class="l" style="padding:18px 24px 20px"><h2 style="margin:0 0 8px">Proibido</h2><ul><li>Virar desenho chapado, com contorno grosso ou sem textura.</li><li>Lápis, galho ou qualquer outro objeto, nele ou na mão: "nao coloque este lapis na cabeca derle".</li><li>Dente. Branco no olho. Mão de gente, com dedos separados.</li><li>Quarta mancha creme. Garganta inflada. Cara brava.</li><li>Pele cinza, nem de passagem, na troca de cor.</li><li>Cobrir número, conta ou texto da página.</li></ul></div></div>
      <div class="c"><div class="l" style="padding:18px 24px 20px"><h2 style="margin:0 0 10px">As vistas <span class="p" style="font-family:'Familjen Grotesk';font-weight:500;letter-spacing:0">(estudo de forma, de 17/12/2026)</span></h2><div class="g" style="grid-template-columns:1.7fr 1fr 1fr 1.6fr;align-items:end">
        ${[['1', 'de lado'], ['2', 'de frente'], ['3', 'de trás'], ['4', 'de cima']].map(([n, t]) => `<div><img src="imagens/adulto-vista-${n}.png" style="display:block;max-width:100%;max-height:250px;margin:0 auto"><p class="t">${t}</p></div>`).join('')}</div>
        <p class="p">Servem só para entender o volume do corpo. O lápis que aparece nelas saiu no mesmo dia: hoje ele anda no chão ou numa beirada do desenho. O rosto e a cor que valem são os do corpo grande e do retrato.</p></div></div></div></div>`);
}

/* ---- 02: expressões ---- */
const DIZ = { video: 'O vídeo sem ajuste. Só para comparar: não use.', simpatico: 'O rosto de todo dia.', alegre: 'Boca aberta e sorriso largo: resposta, festa.', atento: 'Pupila grande, cabeça à frente: ouve, pergunta.', rindo: 'Olho apertado de riso. Por pouco tempo.', explicando: 'Boca meio aberta, cabeça nivelada: fala.', pensando: 'Boca fechada, sobrancelha baixa. Peça o olho para cima.', surpreso: 'Olho arregalado, cabeça para trás: descobriu.', acolhendo: 'Sorriso baixo, chega perto: depois de um erro.', calmo: 'Pálpebra baixa, sorriso leve: parado.', orgulhoso: 'Cabeça alta, sorriso de boca quase fechada.', sono: 'Pálpebra caída. Só na pausa.', naoOlho: 'Recua e vira o olho. É o da senha do login.' };
async function f02() {
  const r = await foto('02', async () => {
    const c = await abre(GRANDE), saida = {};
    for (const e of await c.p.evaluate(() => Object.keys(EXPRESSOES))) { await c.p.evaluate(e => { m.expressao(e); if (e === 'pensando') m.olhaLado(-0.25, -1); else if (e === 'naoOlho') m.olhaLado(-1, 0); else m.olhaFrente(); }, e); await c.anda(1600); saida[e] = await clica(c.p, ROSTO); }
    await c.fecha(); return saida;
  });
  await folha('02-expressoes', `<h1>02 · As ${Object.keys(r).length} expressões do motor</h1><p class="sub">O rosto de base, que fica até você trocar. O nome é o que vai no código: <code>m.expressao('explicando')</code>. Os gestos e a fala somam por cima. Nesta folha todas estão paradas; em <b>pensando</b> e <b>naoOlho</b> o olho foi virado à parte, com <code>m.olhaLado()</code>.</p>
    <div class="g" style="grid-template-columns:repeat(5,1fr)">${Object.entries(r).map(([e, f]) => `<div class="c">${im(f)}<div class="l"><code>${e}</code><p class="p">${DIZ[e] || ''}</p></div></div>`).join('')}
    <div class="c sim" style="grid-column:span 2"><div class="l" style="padding:22px 24px"><h2 style="margin:0 0 10px">Na cena dos carros são 5 caras</h2><p>Pergunta, pensando, explicando, bote e comemorando (<code style="font-size:24px">RODADA-7-CAMALEAO.md</code>, seção 2). As mais próximas daqui: <b>atento</b>, <b>pensando</b>, <b>explicando</b>, o bote da língua (folha 06) e <b>alegre</b> ou <b>rindo</b>.</p>
      <p style="margin-top:12px"><b>Dá para misturar:</b><br><code style="font-size:23px">m.expressao({ ...EXPRESSOES.explicando, sobrancelha: 3 })</code></p><p style="margin-top:12px"><b>Limite:</b> só o olho de cá gira, pisca e aperta. O de lá é fixo, vem do vídeo.</p></div></div></div>`);
}

/* ---- 03: gestos ---- */
const PARTE = { cabeca: 'cabeça', avanca: 'cabeça', sobe: 'cabeça', boca: 'boca', sorriso: 'boca', sobrancelha: 'sobrancelha', palpCima: 'pálpebra', palpBaixo: 'pálpebra', pupila: 'olho', iris: 'olho', brilho: 'olho', ombro: 'braço', pulso: 'mão', cauda: 'cauda', caracol: 'cauda' };
const DE_CORPO = new Set(['convidar', 'dancar', 'tremelique', 'sacudir', 'folha', 'abanarCauda', 'enrolarCauda', 'apertarCaracol', 'espreguicar', 'aninhar', 'esquiva', 'comemorar', 'saltitar']);
async function f03() {
  const G = await foto('03-dados', async () => { const c = await abre(), d = await c.p.evaluate(() => Object.fromEntries(Object.entries(GESTOS).map(([n, g]) => [n, { dura: g.dura, quando: g.quando, calmo: !!g.calmo, sozinho: !!g.sozinho, fica: !!g.fica, faixas: Object.keys(g.faixas || {}), corpo: Object.keys(g.corpo || {}), olho: !!g.olho, treme: !!g.treme }]))); await c.fecha(); return d; });
  const nomes = Object.keys(G), fila = [...nomes], F = {};
  await Promise.all([0, 1, 2].map(async () => { let c; while (fila.length) { const n = fila.shift(); F[n] = await foto('03-' + n, async () => { c = c || await abre(); return (await quadros(c, n, { n: 6, corte: DE_CORPO.has(n) ? INTEIRO : PERTO })).quadros; }); } if (c) await c.fecha(); }));
  const POR = 7, total = Math.ceil(nomes.length / POR);
  for (let k = 0; k < total; k++) {
    const destes = nomes.slice(k * POR, (k + 1) * POR);
    await folha('03-gestos-' + (k + 1), `<h1>03 · Gestos, folha ${k + 1} de ${total}</h1><p class="sub">São ${nomes.length}. Cada tira é um gesto do começo ao fim, com o tempo de cada quadro em milésimos de segundo. No código: <code>m.gesto('${destes[0]}')</code>. No fim ele volta sozinho ao rosto de base. O texto de cada um diz quando o laboratório o usa no site; no caderno, quem manda é o roteiro da cena.</p>
      <div class="g" style="gap:12px">${destes.map(n => { const g = G[n], partes = [...new Set([...g.faixas.map(x => PARTE[x]), ...(g.olho ? ['olhar'] : []), ...(g.corpo.length || g.treme ? ['corpo'] : [])])];
        return `<div class="c g" style="grid-template-columns:392px repeat(6,1fr);gap:0;align-items:center"><div class="l" style="padding:10px 18px"><code style="font-size:33px">${n}</code> <b style="white-space:nowrap">${(g.dura / 1000).toLocaleString('pt-BR')} s</b><p class="p" style="margin:4px 0;font-size:21px">${txt(g.quando)}</p><p class="p" style="font-size:20px;color:#5E5A4E"><b>Mexe:</b> ${partes.join(', ')}.${g.fica ? ' Fica na pose.' : ''}${g.sozinho ? ' Faz sozinho na espera.' : ''}</p></div>
          ${F[n].map(q => `<div>${im(q.foto)}<p class="t" style="padding:0 0 6px;font-size:21px">${q.ms}</p></div>`).join('')}</div>`; }).join('')}</div>`);
  }
}

/* ---- 04: a boca falando ---- */
const SILABAS = ['Em', 'u', 'ma', 'ho', 'ra,', 'o', 'a', 'zul', 'an', 'dou'];
const SONS = [['m, b, p', 'fechada', { boca: 0.08 }], ['s, z, ch, j', 'quase fechada', { boca: 0.24, sorriso: 0.9 }], ['i', 'esticada', { boca: 0.42, sorriso: 1.3 }], ['e', 'meio aberta', { boca: 0.8 }], ['a', 'aberta', { boca: 1.4 }]];
async function f04() {
  const r = await foto('04', async () => {
    const c = await abre(GRANDE), q = [], sons = [];
    await c.p.evaluate(() => { m.expressao('explicando'); m.piscaSozinho = true; m.proximaPiscada = 1e12; }); await c.anda(1500);   // o desenho precisa estar vivo para a boca andar
    await c.p.evaluate(() => { semente(); m.fala('Em uma hora, o azul andou.').catch(() => {}); });
    // cada sílaba dura 132 ms: abre até 69 ms e fecha até 132; a vírgula soma 170 ms
    let t = 0; for (let i = 0; i < SILABAS.length; i++) { const ini = i * 132 + (i > 4 ? 170 : 0), par = []; for (const ms of [ini + 72, ini + (i === 4 ? 250 : 134)]) { await c.anda(ms - t); t = ms; par.push({ ms, boca: await c.p.evaluate(() => m.ctl.boca.x), foto: await clica(c.p, LABIO) }); } q.push(par); }
    await c.anda(2000);
    for (const [, , ctl] of SONS) { await c.p.evaluate(x => m.expressao({ ...EXPRESSOES.explicando, ...x }), ctl); await c.anda(1500); sons.push(await clica(c.p, BOCA)); }
    await c.fecha(); return { q, sons };
  });
  await folha('04-boca-falando', `<h1>04 · A boca falando</h1><p class="sub">O dono: "Quero que o movimento da boca seja como se estivesse realmente falando cada palavra." Esta folha mostra o que o motor do laboratório já faz e o que ainda falta.</p>
    <h2>O que <code style="font-size:34px">m.fala()</code> faz hoje: abre e fecha uma vez por sílaba</h2><div class="g" style="grid-template-columns:repeat(5,1fr)">${r.q.map((par, i) => `<div class="c"><div class="g" style="grid-template-columns:1fr 1fr;gap:2px">${par.map(x => im(x.foto)).join('')}</div><p class="t"><b style="font-size:36px">${SILABAS[i]}</b><br>${par.map(x => `${x.ms} ms, ${x.boca.toFixed(2).replace('.', ',')}`).join(' &nbsp;·&nbsp; ')}</p></div>`).join('')}</div>
    <p class="sub" style="margin:14px 0 0">À esquerda, o meio da sílaba; à direita, o fim dela. O segundo número é a abertura (0,08 fechada; 1 a do vídeo; 1,6 o máximo). Ela só fecha de verdade na vírgula e no ponto: entre as palavras, não. A abertura é sorteada, não vem do som.</p>
    <h2>As bocas que dá para pedir já, controle por controle</h2><div class="g" style="grid-template-columns:repeat(5,1fr)">${SONS.map(([s, n, ctl], i) => `<div class="c">${im(r.sons[i])}<p class="t"><b style="font-size:30px">${s}</b><br>${n}<br><span style="font-size:20px">${Object.entries(ctl).map(([k, v]) => k + ' ' + String(v).replace('.', ',')).join(', ')}</span></p></div>`).join('')}</div>
    <div class="g" style="grid-template-columns:1fr 1fr;margin-top:18px"><div class="c nao"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">O que falta no motor</h2><ul><li><b>Redonda</b> (o) e <b>bico</b> (u): não há controle de largura da boca.</li><li><b>Lábio de baixo no de cima</b> (f, v).</li><li><b>Língua em cima</b> (l, n, t, d).</li><li>Fechar entre uma palavra e outra.</li><li>Cabeça viva: na fala ela só acena no começo da frase.</li></ul></div></div>
      <div class="c sim"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">O que a cena pede</h2><p class="p" style="font-size:25px">Uma forma de boca para cada som, com o número dito por extenso (60 é "sessenta"). A lista está em <b>docs/revisao/mat/cenas/RODADA-7-CAMALEAO.md</b>, seção 0. No motor, "60" escrito em algarismo conta como uma sílaba só: escreva a fala por extenso.</p></div></div></div>`);
}

/* ---- 05: andar ---- */
async function f05() {
  const r = await foto('05', async () => {
    const c = await abre(), q = [], faz = async (s, x) => {
      await c.p.evaluate(([s, x]) => new Promise(ok => { m.passagem = 1; m.poe(x, 420); m.video.andar.pause(); m.video.andar.requestVideoFrameCallback(() => ok()); m.video.andar.currentTime = s; }), [s, x]);
      await c.p.waitForTimeout(150); await c.anda(80);
    };
    await faz(1.5, 350);
    for (let i = 0; i < 8; i++) { const s = 3.1667 * i / 8 + 0.004; await faz(s, 350); q.push({ s, foto: await clica(c.p, INTEIRO) }); }
    const k = 300 / 1120, passo = 383 * k, largo = []; await c.p.setViewportSize({ width: 1000, height: 300 }); await c.p.evaluate(() => { const e = document.getElementById('palco').style; e.width = '1000px'; e.height = '300px'; m.tamanho(300); });
    for (const [i, s] of [[0, 0.004], [0.5, 1.583], [1, 0.004]]) { await c.p.evaluate(() => m.poe(0, 0)); await faz(s, 0); await c.p.evaluate(x => m.poe(x, 250), 200 + i * passo); await c.anda(60); largo.push(await clica(c.p, { x: 0, y: 90, width: 560, height: 190 })); }
    await c.fecha(); return { q, largo };
  });
  await folha('05-andar', `<h1>05 · Andar</h1><p class="sub">Um ciclo inteiro do laço de andar: dois passos, 3,17 s na velocidade natural. Pelo motor, <code>await m.anda(1)</code> faz o ciclo em 1,9 s (ritmo 1,7) e leva o corpo junto: ele avança 34% da largura dele por ciclo.</p>
    <div class="g" style="grid-template-columns:repeat(4,1fr)">${r.q.map((x, i) => `<div class="c">${im(x.foto)}<p class="t"><b>${i + 1}</b> &nbsp;${x.s.toFixed(2).replace('.', ',')} s</p></div>`).join('')}</div>
    <h2>O mesmo ciclo, no lugar em que ele está: começo, meio e fim</h2><div class="g" style="grid-template-columns:repeat(3,1fr)">${r.largo.map((f, i) => `<div class="c">${im(f)}<p class="t">${['Começo', 'Meio: andou 17% da largura dele', 'Fim: andou 34%'][i]}</p></div>`).join('')}</div>
    <div class="g" style="grid-template-columns:1fr 1fr;margin-top:18px"><div class="c sim"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">O que olhar</h2><ul><li>A pinça abre, passa à frente e fecha no chão.</li><li>A cauda fica no ar e equilibra. A cabeça quase não balança.</li><li>O olho chega antes: mande ele olhar para onde vai, e só depois andar.</li></ul></div></div>
      <div class="c nao"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">Limites</h2><ul><li>Só anda para a frente, de lado. Para voltar, o desenho é espelhado.</li><li>É um vídeo: o passo tem um tamanho só, e o motor anda em ciclos inteiros.</li><li>O corpo avança sempre igual. O roteiro dos carros pede que ele só avance depois de a pinça fechar: isso o laço não faz.</li><li>Uma pata de trás desliza um pouco. Vem do vídeo.</li></ul></div></div></div>`);
}

/* ---- 06: a língua ---- */
const LINGUA = [[0, 'antes'], [120, 'mira: encolhe, recua a cabeça'], [186, 'dispara'], [206, 'no caminho'], [240, 'encosta e amassa a ponta'], [330, 'volta, trazendo a cópia'], [420, 'volta'], [560, 'na boca']];
async function f06() {
  const r = await foto('06', async () => {
    const c = await abre({ largura: 560, palco: [1000, 420], meio: 290, chao: 370 }), q = [];
    await c.p.evaluate(() => {
      const n = (cor, op) => { const e = document.createElement('div'); e.textContent = '60'; e.style.cssText = `position:absolute;font:700 46px 'Inter Tight',system-ui,sans-serif;color:${cor};transform:translate(-50%,-50%);opacity:${op}`; palco.appendChild(e); return e; };
      const palco = document.getElementById('palco'), ALVO = [800, 214], fica = n('#1F3FA6', 1), copia = n('#1F3FA6', 0); for (const e of [fica, copia]) { e.style.left = ALVO[0] + 'px'; e.style.top = ALVO[1] + 'px'; }
      // o exemplo de VER.md: o número de verdade fica no desenho; a língua traz uma cópia
      window.busca60 = async () => {
        let grudou = false; const segue = () => { if (!grudou) return; copia.style.left = (+m.pontaLingua.getAttribute('cx') + 34) + 'px'; copia.style.top = m.pontaLingua.getAttribute('cy') + 'px'; requestAnimationFrame(segue); };
        await m.lingua(ALVO[0] - 30, ALVO[1], { aoTocar: () => { grudou = true; copia.style.opacity = 1; segue(); } });
        grudou = false;
      };
    });
    await c.anda(600); let t = 0; await c.p.evaluate(() => { busca60().catch(() => {}); });
    for (const [ms] of LINGUA) { if (ms > t) await c.anda(ms - t); t = ms; q.push(await clica(c.p, { x: 290, y: 70, width: 600, height: 320 })); }
    await c.fecha(); return q;
  });
  await folha('06-lingua', `<h1>06 · O bote da língua</h1><p class="sub">É o movimento mais rápido dele: 0,56 s do começo ao fim. No código, <code>m.lingua(x, y, { aoTocar })</code>. Na revisão, a língua serve para levar um número do desenho para a conta: o número de verdade fica no lugar, ela traz uma cópia.</p>
    <div class="g" style="grid-template-columns:repeat(3,1fr)">${r.map((f, i) => `<div class="c">${im(f)}<p class="t"><b>${LINGUA[i][0]} ms</b> &nbsp;${LINGUA[i][1]}</p></div>`).join('')}
      <div class="c nao"><div class="l" style="padding:20px 24px"><h2 style="margin:0 0 8px">Cuidado</h2><ul class="p" style="font-size:24px"><li>Sai para a frente. Alvo atrás dele não vale: ande ou vire antes.</li><li>O balão fecha antes de a língua sair.</li><li>A ponta gruda na beirada do número, sem cobrir.</li><li>O alcance combinado é uma largura dele.</li><li><b>Ainda não está boa:</b> é um traço chapado, sem volume, que começa quadrado no canto da boca e pende no meio. O roteiro pede a língua reta.</li></ul></div></div></div>`);
}

/* ---- 07: cores ---- */
const DOS_CARROS = [['Verde', null, 'pergunta, pensa, fala dos dois'], ['Azul', { cor: '#4078C0', tons: { faixa: '#2A5594' } }, 'fala do carro azul'], ['Laranja', { cor: '#DE6E2E', tons: { faixa: '#A8431F' } }, 'fala do carro laranja']];
async function f07() {
  const P = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/cores/paleta.json'), 'utf8')).materias;
  const r = await foto('07', async () => {
    const c = await abre(), faz = async v => { await c.p.evaluate(v => m.visual(v || {}, { onda: 'direto', ms: 0 }), v); await c.anda(700); return clica(c.p, INTEIRO); }, carros = [], mat = {}, onda = [];
    for (const [, v] of DOS_CARROS) carros.push(await faz(v));
    await faz(DOS_CARROS[1][1]); await c.p.evaluate(v => { m.visual(v, { onda: 'olho', ms: 300 }); }, DOS_CARROS[2][1]); for (let i = 0; i < 4; i++) { await c.anda(i ? 80 : 40); onda.push(await clica(c.p, INTEIRO)); } await c.anda(600);
    for (const [k, d] of Object.entries(P)) mat[k] = await faz({ cor: d.principal });
    await faz(DOS_CARROS[1][1]); await c.p.evaluate(v => m.visualNaLinha(v, m.x, { sentido: 1, borda: 6, ruido: 0, frente: 0 }), DOS_CARROS[2][1]); await c.anda(700); const meio = await clica(c.p, INTEIRO);
    await c.fecha(); return { carros, mat, onda, meio };
  });
  await folha('07-cores', `<h1>07 · Cores</h1><p class="sub">A pele troca; íris, três manchas, contas do capacete e garras, não. A cor nova nasce no olho e corre até a cauda. <b>Falta:</b> os raios do olho trocam junto com a pele, e o roteiro dos carros pede que fiquem sempre lima.</p>
    <h2 style="margin-top:0">Na cena dos carros (M04.5, página 3)</h2><div class="g" style="grid-template-columns:repeat(4,1fr)">${[...DOS_CARROS.map(([n, v, q], i) => [r.carros[i], n, q, v ? `cor ${v.cor}<br>faixa ${v.tons.faixa}` : 'sem cor pedida:<br><b>m.visual({})</b>']), [r.meio, 'Meio a meio', 'os dois juntos', 'parado, com<br><b>m.visualNaLinha()</b>']].map(([f, n, q, d]) => `<div class="c">${im(f)}<p class="t" style="font-size:24px"><b style="font-size:30px">${n}</b><br>${q}<br>${d}</p></div>`).join('')}</div>
    <h2>A troca direta de azul para laranja, em 0,3 s</h2><div class="g" style="grid-template-columns:repeat(4,1fr)">${r.onda.map((f, i) => `<div class="c">${im(f)}<p class="t">${40 + i * 80} ms</p></div>`).join('')}</div>
    <h2>As nove matérias (a cor principal da paleta do site)</h2><div class="g" style="grid-template-columns:repeat(3,1fr)">${Object.entries(P).map(([k, d]) => `<div class="c">${im(r.mat[k])}<p class="t" style="font-size:24px"><b style="font-size:28px">${d.nome}</b> &nbsp;${d.principal}</p></div>`).join('')}</div>
    <div class="c" style="margin-top:18px"><div class="l" style="padding:18px 24px"><p><b>A regra:</b> a cor diz de quem ele fala. Troque direto de uma para a outra, sem passar por uma terceira que queira dizer outra coisa, e sempre antes da primeira palavra. Sem os tons pedidos à mão, o motor inventa a faixa (no azul ela sai roxa). O verde da folha é o do vídeo.</p></div></div>`);
}

/* ---- 08: o outro camaleão, com esqueleto ---- */
async function f08() {
  const r = await foto('08', async () => {
    const s = await servidor(), b = await chromium.launch({ args: WEBGL }), p = await b.newPage({ viewport: { width: 940, height: 940 } }), erros = []; p.on('pageerror', e => erros.push(e.message));
    // a página que já existe para ele (boneco.html), sem os botões
    await p.goto(`http://127.0.0.1:${s.address().port}/docs/coordenacao-design/propostas/tutorial-camaleao/boneco.html`);
    await p.addStyleTag({ content: 'body { grid-template-columns: 1fr !important; } aside, header, #vistas { display: none !important; } #palco { background: #FCFAF5 !important; }' });
    await p.evaluate(async () => { dispatchEvent(new Event('resize')); if (!window.__boneco.api || !await window.__boneco.api.pronto) throw new Error('o modelo não abriu'); });
    const giros = [], caras = [];
    for (let i = 0; i < 8; i++) { await p.evaluate(a => { __boneco.S.orbita = a; __boneco.S.incl = 0.16; }, i * Math.PI / 4); await p.waitForTimeout(3000); giros.push(await clica(p, { x: 190, y: 270, width: 560, height: 420 })); }
    for (const e of ['explicando', 'pensando', 'comemorando', 'surpreso']) { await p.evaluate(e => { __boneco.S.orbita = -0.55; __boneco.S.expr = e; __boneco.A.vista = 'rosto'; }, e); await p.waitForTimeout(9000); caras.push([e, await clica(p, { x: 90, y: 230, width: 700, height: 600 })]); }
    if (erros.length) throw new Error(erros.join(' | ')); await b.close(); s.close(); return { giros, caras };
  });
  await folha('08-modelo-com-esqueleto', `<h1>08 · O outro: o modelo com esqueleto</h1><p class="sub"><b>Não é o camaleão aprovado para o caderno.</b> É um modelo 3D de verdade (arquivo GLB, 35 ossos), feito para a proposta de tutorial e usado hoje na pista de "Meus resultados". Está aqui porque é o único que gira em qualquer ângulo.</p>
    <div class="g" style="grid-template-columns:repeat(4,1fr)">${r.giros.map((f, i) => `<div class="c">${im(f)}<p class="t"><b>${i * 45} graus</b></p></div>`).join('')}</div>
    <h2>As caras dele</h2><div class="g" style="grid-template-columns:repeat(4,1fr)">${r.caras.map(([e, f]) => `<div class="c">${im(f)}<p class="t"><b>${e}</b></p></div>`).join('')}</div>
    <div class="g" style="grid-template-columns:1fr 1fr;margin-top:18px"><div class="c sim"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">O que ele faz e o aprovado não faz</h2><ul><li>Gira, dá meia-volta, fica de frente e de costas.</li><li>Move cada pata, a coluna e os dois olhos.</li><li>Corre, pula e pisa no lugar para virar.</li><li>Página para mexer: <b>docs/coordenacao-design/propostas/<br>tutorial-camaleao/boneco.html</b></li></ul></div></div>
      <div class="c nao"><div class="l" style="padding:18px 24px"><h2 style="margin:0 0 8px">Em que ele difere do aprovado</h2><ul><li>Dedos abertos, no lugar dos pés em pinça.</li><li>O canto da boca não sobe no sorriso.</li><li>Espinhos menores e contas finas no capacete.</li><li>A textura não é a do rosto que o dono aprovou: as escamas são mais miúdas.</li></ul></div></div></div>`);
}

/* ---- 09: no caderno ---- */
const CONTA = tema => JSON.stringify({ versao: 8, perfil: { nome: 'Ana', email: 't@t.com', provasAlvo: ['enem'], meta: 50, criadoEm: 1 }, materias: {}, simulado: null, simuladosFeitos: [], treino: {}, treinoMisto: null, pref: { tema, menuFechado: false, ultimaMateria: null, regioes: null, filtroRegiao: 'minha' }, migradoDe: [], revisaoDesde: 0 });
async function f09() {
  const r = await foto('09', async () => {
    const SITE = process.env.SITE; if (!SITE) throw new Error('a folha 09 precisa de SITE=http://... (o site montado, servido)');
    const b = await chromium.launch({ args: WEBGL }), c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.6 }), saida = {};
    await c.addInitScript(t => localStorage.setItem('aprendice.v1', t), CONTA('claro'));
    for (const [n, rota, ms, clip] of [['carros', 'M04.5?p=3', 6000, { x: 42, y: 482, width: 622, height: 334 }], ['caixa', 'G20?p=2', 11500, { x: 42, y: 434, width: 622, height: 334 }]]) { const p = await c.newPage(); await p.goto(`${SITE}/#/m/mat/geral/${rota}`); await p.waitForSelector('.fo-fich h1', { timeout: 60000 }); await p.waitForTimeout(ms); saida[n] = await clica(p, clip); await p.close(); }
    await b.close();
    const d = await abre(); await d.p.addStyleTag({ content: 'html, body, #palco { background: transparent !important; }' });
    await d.p.evaluate(v => { m.expressao('explicando'); m.visual(v, { onda: 'direto', ms: 0 }); }, DOS_CARROS[2][1]); await d.anda(1500);
    saida.boneco = (await d.p.screenshot({ type: 'png', clip: INTEIRO, omitBackground: true })).toString('base64'); await d.fecha();
    return saida;
  });
  // o quadro 6 do estudo de composição (docs/revisao/mat/cenas/referencias/camaleao-7/lugar-e-tamanho.webp): o pedaço de 712 x 284 px que começa em (851, 905)
  const E = 836 / 712, quadro = dentro => `<div style="position:relative;width:836px;height:${Math.round(284 * E)}px;overflow:hidden"><img src="../revisao/mat/cenas/referencias/camaleao-7/lugar-e-tamanho.webp" style="position:absolute;left:${-851 * E}px;top:${-905 * E}px;width:${1622 * E}px">${dentro}</div>`;
  const px = n => Math.round(n * E) + 'px', anel = (x, y, w, h) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:5px dashed #C2410C;border-radius:50%"></div>`;
  const troca = `<div style="position:absolute;left:${px(72)};top:${px(137)};width:${px(168)};height:${px(94)};background:#F0E5C9"></div><img src="data:image/png;base64,${r.boneco}" style="position:absolute;left:${px(82)};top:${px(138)};width:${px(160)}">`;
  await folha('09-no-caderno', `<h1>09 · No caderno</h1><p class="sub"><b>O cenário é 2D e continua 2D. O boneco 2D de hoje só marca o lugar. No lugar dele entra o 3D.</b> O dono: "O camaleao no caderno precisa ser 3D igual o modelo original. Ele esta em 2D apenas para voce conseguir identificar onde ele entra no caderno".</p>
    <h2 style="margin-top:0">A cena dos carros (M04.5, página 3), a primeira que ganha o 3D</h2>
    <div class="g" style="grid-template-columns:1fr 1fr"><div class="c">${quadro(anel(82, 148, 208, 136))}<div class="l"><b>O estudo de hoje.</b><p class="p">Carros, casas, relógio, régua e balão são desenho 2D com contorno fino: ficam assim. O camaleão do círculo só guarda o lugar e o tamanho.</p></div></div>
      <div class="c">${quadro(troca)}<div class="l"><b>A ideia: entra o 3D.</b><p class="p">Montagem feita para esta folha, com uma foto do motor do laboratório. Não é proposta nem medida final: o encaixe de verdade (luz, sombra, tamanho, pés na mureta) é do pacote da sessão do mascote.</p></div></div></div>
    <h2>O que está no site hoje (montado em 01/01/2027)</h2>
    <div class="g" style="grid-template-columns:1fr 1fr"><div class="c">${im(r.carros)}<div class="l"><b>M04.5, página 3: ainda sem camaleão.</b><p class="p">A figura é parada. A cena nova, com os carros andando, ainda não foi ao ar.</p></div></div>
      <div class="c" style="position:relative">${im(r.caixa)}${anel(20, 4, 244, 266)}<div class="l"><b>G20, página 2: o camaleão que está no ar.</b><p class="p">A cena da caixa de bolas. É o boneco 2D, num galho. Também só marca o lugar: o dono já disse que no caderno ele é o 3D.</p></div></div></div>`);
}

(async () => {
  const T = { '01': f01, '02': f02, '03': f03, '04': f04, '05': f05, '06': f06, '07': f07, '08': f08, '09': f09 };
  for (const k of so.length ? so : Object.keys(T).filter(k => k !== '09')) { const t = Date.now(); await T[k](); console.log(k, 'em', Math.round((Date.now() - t) / 1000), 's'); }
  if (gravador) { await gravador.b.close(); gravador.s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
