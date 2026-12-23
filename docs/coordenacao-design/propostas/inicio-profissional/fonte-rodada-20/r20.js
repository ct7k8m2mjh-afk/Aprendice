/* Rodada 20 (23/12/2026, pedido do Aaron):
   1. o site de inscrição da prova escolhida, num cupom no pé da parte verde do cartão da prova;
   2. o camaleão das boas-vindas começa camuflado na caixa, ganha cor a partir do olho e dá um aceno.
   O mascote é o do Josué (ainda proposta); o aceno foi gerado a partir da mesma imagem dele. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const raiz = document.documentElement;
  if (!raiz.classList.contains('r20')) return;
  const pasta = $('.in2-pasta');

  /* ---------- 1. inscrição: o site oficial de cada prova (conferidos em 23/12/2026) ---------- */
  // prova: [site que aparece, endereço, quem faz a inscrição quando não é a própria instituição]
  const INSCRICAO = {
    'ENEM': ['enem.inep.gov.br', 'https://enem.inep.gov.br/participante'],
    'Fuvest': ['fuvest.br', 'https://www.fuvest.br'],
    'Unesp': ['vunesp.com.br', 'https://www.vunesp.com.br', 'pela Vunesp'],
    'Unicamp': ['comvest.unicamp.br', 'https://www.comvest.unicamp.br'],
    'UFRGS': ['vestibular.ufrgs.br', 'https://vestibular.ufrgs.br'],
    'UFMG': ['ufmg.br', 'https://www.ufmg.br/cursos/formas-de-ingresso/ingresso-em-graduacao/'],
    'UnB': ['cebraspe.org.br', 'https://www.cebraspe.org.br', 'pelo Cebraspe'],
    'UERJ': ['vestibular.uerj.br', 'https://www.vestibular.uerj.br'],
    'UFPR': ['nc.ufpr.br', 'https://www.nc.ufpr.br'],
    'UFSC': ['coperve.ufsc.br', 'https://coperve.ufsc.br'],
    'UEL': ['cops.uel.br', 'https://www.cops.uel.br'],
    'UECE': ['cev.uece.br', 'https://www.cev.uece.br'],
    'UFRR': ['cpv.ufrr.br', 'https://cpv.ufrr.br'],
    'Santa Casa': ['vunesp.com.br', 'https://www.vunesp.com.br', 'pela Vunesp'],
    'Einstein': ['vunesp.com.br', 'https://www.vunesp.com.br', 'pela Vunesp'],
    'Famema': ['vunesp.com.br', 'https://www.vunesp.com.br', 'pela Vunesp'],
    'São Camilo': ['vunesp.com.br', 'https://www.vunesp.com.br', 'pela Vunesp'],
    'ITA': ['vestibular.ita.br', 'https://vestibular.ita.br'],
    'IME': ['ime.eb.mil.br', 'https://www.ime.eb.mil.br'],
  };
  const ARTIGO = { ENEM: 'o', Einstein: 'o', ITA: 'o', IME: 'o' };
  const canhoto = pasta && $('.pz-canhoto', pasta);
  let ultima = null;
  if (canhoto) {
    const link = document.createElement('a');
    link.className = 'ins20'; link.id = 'ins20'; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.hidden = true;
    link.innerHTML = '<b><i id="ins20-rot">Inscrição</i><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 3H3v10h10V9.5M9.5 3H13v3.5M13 3 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></b><span id="ins20-site"></span><i class="ins20-sr" id="ins20-mais"></i>';
    canhoto.appendChild(link);
    const poe = () => {
      const nome = $('h1[data-item="prova-nome"]', pasta);
      const prova = pasta.classList.contains('sem-prova17') || !nome ? '' : nome.textContent.trim();
      if (prova === ultima) return;
      ultima = prova;
      const d = INSCRICAO[prova];
      link.hidden = !d; canhoto.classList.toggle('com-ins20', !!d);
      if (!d) { link.removeAttribute('href'); return; }
      link.href = d[1]; $('#ins20-site', link).textContent = d[0];
      $('#ins20-rot', link).textContent = d[2] ? 'Inscrição ' + d[2] : 'Inscrição';
      // para o leitor de tela, o nome é o que está escrito e mais: de qual prova e que abre em outra aba
      $('#ins20-mais', link).textContent = `(${prova}, abre em outra aba)`;
    };
    new MutationObserver(poe).observe(pasta, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true, characterData: true });
    poe();
  }
  window.__r20 = { inscricao: INSCRICAO, prova: () => ultima };

  /* ---------- 2. o camaleão: camuflado, aparece e acena ---------- */
  const M = /*CM20*/null/*FIM-CM20*/;
  if (!M) return;
  const W = M.w, H = M.h, N = W * H;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  // tempos (ms) e a camuflagem
  const ESPERA = 1500;      // parado e camuflado, antes de a cor voltar
  const SURGE = 1700;       // a cor se espalha a partir do olho
  const FUSAO = 170;        // passagem de um vídeo para o outro
  const SOME = 420;         // a cor recua até o olho (botão "ver de novo")
  const QPS = 24;           // quadros por segundo dos vídeos
  const VOLTAS = 3;         // depois de tantas voltas do laço parado sem ninguém mexer, ele descansa
  const PRESSA = 3.6;       // (s) daqui até o fim do laço a pose está longe da do aceno: o toque espera o laço fechar
  const SEM_VIDEO = 2500;   // se o vídeo demorar mais que isso, ele aparece sem acenar e acena quando o vídeo chegar
  const F0 = 0.085, FIM_F = 1.42, MOLE = 0.12, JIT = 0.0009;
  const ALFA = 0.5, CLARO0 = 0.74, CLARO1 = 0.0022, LUME = 30;
  const PAPEL = [237, 233, 222], TOPO = [230, 242, 156], PE = [203, 230, 59];

  const cont0 = $('.nv-cont');
  const caixa = document.createElement('div');
  caixa.className = 'cm20'; caixa.dataset.fase = 'espera';
  caixa.style.cssText = `--cm-w:${M.cw};--cm-x:${M.cx};--cm-y:${M.cy};--cm-prop:${W} / ${H};--cm-bx:${M.bt[0]}%;--cm-by:${M.bt[1]}%;--cm-bw:${M.bt[2]}%;--cm-bh:${M.bt[3]}%`;
  caixa.innerHTML = `<img src="pista/cm-inicio.webp" alt="" width="${W}" height="${H}" draggable="false"><canvas width="${W}" height="${H}" aria-hidden="true"></canvas><button type="button" class="cm20-bt" aria-label="Camaleão do Aprendice. Toque para ele acenar."></button>`;
  const img = $('img', caixa), tela = $('canvas', caixa), bt = $('button', caixa);
  const video = (nome, laco) => {
    const v = document.createElement('video');
    v.className = 'cm20-v'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = laco; v.preload = reduz.matches ? 'none' : 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.disablePictureInPicture = true;
    v.innerHTML = `<source src="pista/${nome}.mp4" type="video/mp4"><source src="pista/${nome}.webm" type="video/webm">`;
    return v;
  };
  const aceno = video('cm-aceno', false), parado = video('cm-parado', true);
  caixa.append(aceno, parado);

  let ct = null, oc = null, saida = null, o = null;
  try {
    ct = tela.getContext('2d');
    const obra = document.createElement('canvas'); obra.width = W; obra.height = 2 * H;
    oc = obra.getContext('2d', { willReadFrequently: true });
    saida = ct.createImageData(W, H); o = saida.data;
  } catch (e) { ct = null; }

  // distância de cada ponto ao olho (0 no olho, 1 no canto mais longe)
  const dist = new Float32Array(N);
  { const ox = M.olho[0], oy = M.olho[1], maior = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) dist[i] = Math.hypot(x - ox, y - oy) / maior; }
  // a cor do que está atrás dele, linha a linha: o papel da página acima da caixa, o lima da caixa dentro dela
  const cxR = new Float32Array(H), cxG = new Float32Array(H), cxB = new Float32Array(H);
  const medeCaixa = () => {
    let topo = 0.12 * H;
    const faixa = caixa.closest('.nv-cont-faixa'), rc = tela.getBoundingClientRect();
    if (faixa && rc.height) topo = (faixa.getBoundingClientRect().top - rc.top) / rc.height * H;
    for (let y = 0; y < H; y++) {
      const dentro = Math.min(1, Math.max(0, (y - topo) / 5 + 0.5)), k = Math.min(1, Math.max(0, (y - topo) / Math.max(1, H - topo)));
      const cor = [0, 1, 2].map((c) => PAPEL[c] + (TOPO[c] + (PE[c] - TOPO[c]) * k - PAPEL[c]) * dentro);
      cxR[y] = cor[0]; cxG[y] = cor[1]; cxB[y] = cor[2];
    }
  };

  // um quadro: `d` traz a cor em cima e o alfa embaixo; `frente` diz até onde a cor de verdade já chegou
  const pinta = (d, frente) => {
    const direto = frente > 1.6;
    for (let y = 0, i = 0; y < H; y++) {
      const br = cxR[y], bg = cxG[y], bb = cxB[y];
      for (let x = 0; x < W; x++, i++) {
        const p = i << 2;
        let a = d[(N + i) << 2];
        if (a < 6) { o[p + 3] = 0; continue; }
        if (a > 249) a = 255;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        if (direto) { o[p] = r; o[p + 1] = g; o[p + 2] = b; o[p + 3] = a; continue; }
        const lum = (r * 77 + g * 150 + b * 29) >> 8, q = dist[i];
        // as listras escuras ganham cor um pouco depois; perto do olho, tudo junto
        let t = (frente - q - (140 - lum) * JIT * Math.min(1, q * 9)) / MOLE;
        if (t >= 1) { o[p] = r; o[p + 1] = g; o[p + 2] = b; o[p + 3] = a; continue; }
        t = t <= 0 ? 0 : t * t * (3 - 2 * t);
        const m = CLARO0 + CLARO1 * lum, cr = br * m, cg = bg * m, cb = bb * m, ca = a * ALFA;
        const brilho = LUME * 4 * t * (1 - t);                 // a beira da cor chega um pouco mais clara
        o[p] = cr + (r - cr) * t + brilho; o[p + 1] = cg + (g - cg) * t + brilho; o[p + 2] = cb + (b - cb) * t + brilho * 0.5;
        o[p + 3] = ca + (a - ca) * t;
      }
    }
  };
  let velho = null, fusao = null, esperaFusao = false;
  const funde = (agora) => {
    const m = (agora - fusao.t0) / FUSAO;
    if (m >= 1) { fusao = null; velho = null; return; }
    for (let p = 0; p < N * 4; p += 4) {
      const a1 = velho[p + 3] * (1 - m), a2 = o[p + 3] * m, af = a1 + a2;
      if (af < 1) { o[p + 3] = 0; continue; }
      o[p] = (velho[p] * a1 + o[p] * a2) / af; o[p + 1] = (velho[p + 1] * a1 + o[p + 1] * a2) / af; o[p + 2] = (velho[p + 2] * a1 + o[p + 2] * a2) / af;
      o[p + 3] = af;
    }
  };
  const leVideo = (v) => { oc.drawImage(v, 0, 0, W, 2 * H); return oc.getImageData(0, 0, W, 2 * H).data; };
  let paradaD = null;   // a imagem parada, no mesmo formato dos vídeos
  const preparaParada = () => {
    oc.clearRect(0, 0, W, 2 * H); oc.drawImage(img, 0, 0, W, H);
    const d = oc.getImageData(0, 0, W, 2 * H).data;
    for (let i = 0; i < N; i++) d[(N + i) << 2] = d[(i << 2) + 3];
    paradaD = d;
  };

  let fase = 'espera', frente = F0, t0 = 0, quadro = -1, fonte = null, suja = true, visivel = false, rodando = false;
  let iniciou = false, acenos = 0, semVideo = false, relogio = 0;
  let descansa = false, voltas = 0, antes = 0, pedido = false, deve = false, pinturas = 0;
  const poeFase = (f) => { fase = f; caixa.dataset.fase = f; };
  const viva = () => { if (!caixa.classList.contains('cm20-viva')) caixa.classList.add('cm20-viva'); };
  const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const troca = (nova) => { if (o) { velho = new Uint8ClampedArray(o); esperaFusao = true; } fonte = nova; quadro = -1; suja = true; };
  const toca = (v, deZero) => {
    try { if (deZero) v.currentTime = 0; } catch (e) { /* ainda sem dados */ }
    let pr = null; try { pr = v.play(); } catch (e) { pr = Promise.reject(e); }
    return pr && pr.then ? pr : Promise.resolve();
  };
  const agenda = () => { if (!rodando && visivel && !document.hidden && ct && !descansa) { rodando = true; requestAnimationFrame(passo); } };
  function passo(agora) {
    rodando = false;
    if (!visivel || document.hidden) return;
    let mudou = false;
    if (fase === 'surge') {
      const k = Math.min(1, (agora - t0) / SURGE);
      frente = F0 + (FIM_F - F0) * suave(k); mudou = true;
      if (k === 1) {
        frente = 9;
        if (fonte === aceno && !aceno.ended) poeFase('aceno');
        else if (deve && !semVideo) { deve = false; comecaAceno(); }
        else vaiParado();
      }
    } else if (fase === 'some') {
      const k = Math.min(1, (agora - t0) / SOME);
      frente = FIM_F - (FIM_F - F0) * suave(k); mudou = true;
      if (k === 1) { frente = F0; poeFase('espera'); iniciou = false; aquecendo = false; if (visivel) aquece(); }
    } else if (fase === 'parado' && fonte === parado) {
      const t = parado.currentTime;
      if (t + 0.5 < antes) {            // o laço fechou
        voltas += 1;
        if (pedido) { pedido = false; parado.playbackRate = 1; comecaAceno(); }
        else if (voltas >= VOLTAS) { parado.pause(); descansa = true; }   // para no começo do laço: a pose é a mesma, nada pula
      }
      antes = fonte === parado ? parado.currentTime : 0;
    }
    let d = null;
    if (fonte && fonte.readyState >= 2) { const tq = Math.floor(fonte.currentTime * QPS + 0.02); if (tq !== quadro || mudou || fusao || suja) { d = leVideo(fonte); quadro = tq; } }
    else if (paradaD && (mudou || suja) && !fonte) d = paradaD;
    else if (paradaD && mudou) d = paradaD;
    if (d) {
      pinta(d, frente);
      if (esperaFusao && velho) { fusao = { t0: agora }; esperaFusao = false; }
      if (fusao) funde(agora);
      ct.putImageData(saida, 0, 0); suja = false; pinturas += 1;
      viva();
    }
    agenda();
  }
  const comecaAceno = () => {
    try { parado.pause(); } catch (e) { /* já parado */ }
    descansa = false; pedido = false; semVideo = false;
    troca(aceno); poeFase('aceno');
    toca(aceno, true).catch(() => { semVideo = true; vaiParado(); });
    agenda();
  };
  const vaiParado = () => {
    poeFase('parado'); frente = 9; voltas = 0; antes = 0; descansa = false;
    if (semVideo) { if (fonte) troca(null); return; }
    troca(parado);
    toca(parado, true).catch(() => { troca(null); });
  };
  aceno.addEventListener('ended', () => { if (fase === 'aceno') vaiParado(); });
  const surge = () => {
    if (fase !== 'camuflado') return;
    t0 = performance.now(); poeFase('surge');
    if (semVideo) return;
    deve = false; fonte = aceno; quadro = -1;
    toca(aceno, true).catch(() => { semVideo = true; fonte = null; suja = true; });
  };
  const inicia = () => {
    if (iniciou || !ct || !paradaD || reduz.matches) return;
    iniciou = true; clearTimeout(relogio);
    poeFase('camuflado'); frente = F0; fonte = null; suja = true; agenda();
    setTimeout(surge, ESPERA);
  };
  // os vídeos só carregam de verdade quando tocam (no iPad e no iPhone): toca, pausa no começo e aí a entrada começa
  let aquecendo = false;
  const aquece = () => {
    if (aquecendo || iniciou || reduz.matches || !ct) return;
    aquecendo = true;
    relogio = setTimeout(() => { if (!iniciou) { semVideo = true; inicia(); } }, SEM_VIDEO);
    toca(aceno, false).then(() => {
      if (fonte === aceno) return;       // já está em cena
      aceno.pause(); try { aceno.currentTime = 0; } catch (e) { /* segue do começo */ }
      if (!iniciou) { inicia(); return; }
      if (!semVideo) return;
      semVideo = false;                  // chegou tarde: ele já apareceu sem acenar, então acena agora
      if (fase === 'parado') comecaAceno(); else deve = true;
    }).catch(() => { semVideo = true; inicia(); });
  };
  // o toque: ele acena de novo
  const acena = () => {
    if (reduz.matches || !ct || fase !== 'parado' || pedido) return false;
    acenos += 1; semVideo = false;
    const noFim = fonte === parado && !parado.paused && parado.currentTime >= PRESSA;
    if (noFim) { pedido = true; try { parado.playbackRate = 4; } catch (e) { pedido = false; } }
    if (!pedido) comecaAceno();
    return true;
  };
  bt.addEventListener('click', acena);
  const desperta = () => {
    if (!descansa || fase !== 'parado' || semVideo) return;
    descansa = false; voltas = VOLTAS - 1; antes = 0;
    toca(parado, false).catch(() => {}); agenda();
  };

  // dorme fora da tela (e com a aba escondida); acorda de onde parou
  const dorme = () => { [aceno, parado].forEach((v) => { if (!v.paused) { v.pause(); v.dataset.volta = '1'; } }); };
  if (cont0) cont0.addEventListener('pointerenter', desperta);
  const acorda = () => {
    [aceno, parado].forEach((v) => { if (v.dataset.volta) { delete v.dataset.volta; toca(v, false).catch(() => {}); } });
    if (!iniciou) aquece();
    agenda();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; if (visivel) acorda(); else dorme(); }, { threshold: 0.35 }).observe(caixa);
  } else visivel = true;
  document.addEventListener('visibilitychange', () => { if (document.hidden) dorme(); else if (visivel) acorda(); });
  addEventListener('resize', () => { medeCaixa(); suja = true; agenda(); });

  // entra no banner das boas-vindas, no lugar da imagem que estava lá (ela fica guardada, escondida)
  const cont = $('.nv-cont');
  const monta = () => {
    const faixa = cont && cont.classList.contains('bv18') ? $('.nv-cont-faixa', cont) : null, velha = faixa && $('.bv18-cm', faixa);
    if (!velha) return;
    if (!velha.classList.contains('cm20-fora')) velha.classList.add('cm20-fora');   // sem repetir: cada escrita acordaria o observador
    if (caixa.parentNode !== faixa) { velha.after(caixa); medeCaixa(); suja = true; }
  };
  const primeira = () => {
    if (!ct || reduz.matches) { bt.hidden = true; return; }
    try { preparaParada(); } catch (e) { ct = null; bt.hidden = true; return; }
    medeCaixa(); pinta(paradaD, F0); ct.putImageData(saida, 0, 0); suja = false; viva();
    if (visivel) acorda();
  };
  if (cont) {
    new MutationObserver(monta).observe(cont, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    monta();
    if (img.complete && img.naturalWidth) primeira(); else img.addEventListener('load', primeira, { once: true });
  }

  // para ver a entrada de novo (botão da página de comparação) e para os testes
  window.reveCamaleao20 = () => {
    if (!ct || !paradaD || reduz.matches || !caixa.isConnected) return false;
    [aceno, parado].forEach((v) => { try { v.pause(); v.playbackRate = 1; } catch (e) { /* nada */ } delete v.dataset.volta; });
    clearTimeout(relogio); descansa = false; pedido = false; deve = false; semVideo = false;
    if (visivel && !document.hidden && (fase === 'parado' || fase === 'aceno')) {
      troca(null); frente = FIM_F; t0 = performance.now(); poeFase('some'); agenda();
      return true;
    }
    iniciou = false; aquecendo = false; fusao = null; velho = null; esperaFusao = false; fonte = null; frente = F0; poeFase('espera');
    pinta(paradaD, F0); ct.putImageData(saida, 0, 0);
    if (visivel) aquece();
    return true;
  };
  window.__cm20 = {
    estado: () => ({ fase, frente: Math.round(frente * 1000) / 1000, acenos, semVideo, visivel, descansa, pedido, voltas, pinturas, viva: caixa.classList.contains('cm20-viva'),
      fonte: fonte === aceno ? 'aceno' : fonte === parado ? 'parado' : 'imagem', tempo: fonte ? Math.round(fonte.currentTime * 1000) / 1000 : 0,
      video: fonte ? fonte.currentSrc.split('/').pop() : '' }),
    ponto: (x, y) => (ct ? [...ct.getImageData(x, y, 1, 1).data] : null),
    medidas: M,
  };
})();
