// Qual quadro do vídeo cada quadro da tela enxerga? Vídeo de prova com o número do quadro escrito no brilho.
// Compara: desenhar a cada quadro da tela  x  desenhar só quando o navegador avisa (requestVideoFrameCallback).
const { chromium } = require('playwright');
const arquivo = process.argv[2] || 'conta60.mp4', QPS = +(process.argv[3] || 60);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8971/inicio/pista/cm24-inicio.webp');
  const r = await p.evaluate(async ({ arquivo, QPS }) => {
    document.body.innerHTML = '';
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.src = '/_prova/' + arquivo;
    v.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:0';
    document.body.append(v);
    const c = document.createElement('canvas'); c.width = 8; c.height = 8; const x = c.getContext('2d', { willReadFrequently: true });
    let aviso = false; const ao = () => { aviso = true; v.requestVideoFrameCallback(ao); }; v.requestVideoFrameCallback(ao);
    await v.play();
    await new Promise((ok) => setTimeout(ok, 1200));
    const le = () => { x.drawImage(v, 0, 0, 8, 8); return Math.round(x.getImageData(4, 4, 1, 1).data[0] * 219 / 255 / 4); };
    const vistos = [], avisados = [], relogio = [];
    await new Promise((ok) => { const t0 = performance.now(); const laco = (agora) => { const q = le(); vistos.push(q); avisados.push(aviso); relogio.push(Math.floor(v.currentTime * QPS + 0.02) % 50); aviso = false; if (agora - t0 < 5000) requestAnimationFrame(laco); else ok(); }; requestAnimationFrame(laco); });
    const conta = (seq) => { const h = {}; let n = 0; for (let i = 1; i < seq.length; i++) { const d = ((seq[i] - seq[i - 1]) % 50 + 50) % 50; h[d] = (h[d] || 0) + 1; if (d) n += 1; } return { quadros_diferentes_por_s: Math.round(n / 5 * 10) / 10, avancos: h }; };
    // A: desenha a cada quadro da tela -> a sequência é a dos quadros vistos
    // B: desenha só quando o aviso chegou -> entre avisos repete o último desenhado
    const b = []; let ult = vistos[0]; vistos.forEach((q, i) => { if (avisados[i]) ult = q; b.push(ult); });
    // C: desenha quando o relógio do vídeo muda de quadro (o jeito da rodada 20)
    const cc = []; let ur = -1; ult = vistos[0]; vistos.forEach((q, i) => { if (relogio[i] !== ur) { ult = q; ur = relogio[i]; } cc.push(ult); });
    return { telas: vistos.length, a_cada_tela: conta(vistos), so_com_aviso: conta(b), pelo_relogio: conta(cc), avisos: avisados.filter(Boolean).length };
  }, { arquivo, QPS });
  console.log(arquivo, JSON.stringify(r));
  await b.close();
})();
