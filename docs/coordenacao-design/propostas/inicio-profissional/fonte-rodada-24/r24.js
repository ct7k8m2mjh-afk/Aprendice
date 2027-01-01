  /* ---------- 2. o camaleão: camuflado, aparece e acena ----------
     Rodada 24 (24/12/2026, pedido do Aaron: "mais fluido" e "mais rápido para sair do invisível e acenar").
     O desenho dele é o mesmo. O que mudou:
       - os vídeos têm 60 quadros por segundo (os quadros do meio foram criados por programa a partir dos 24 originais);
       - cada quadro novo do vídeo é desenhado no mesmo quadro da tela em que chega, pela placa de vídeo (WebGL);
         sem ela, vale o desenho ponto a ponto da rodada 20, a 30 por segundo;
       - a espera camuflado caiu de 1,5 s para 0,45 s (contada desde que ele aparece), a cor volta em 0,9 s em vez de 1,7 s,
         o aceno perdeu o trecho parado do começo e toca 15% mais depressa. */
  const M = /*CM20*/null/*FIM-CM20*/;
  if (!M) return;
  const W = M.w, H = M.h, N = W * H;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  // tempos (ms) e a camuflagem
  const ESPERA = 450;       // camuflado, desde que aparece na tela até a cor começar a voltar
  const SURGE = 900;        // a cor se espalha a partir do olho
  const FUSAO = 220;        // passagem de um vídeo para o outro
  const SOME = 380;         // a cor recua até o olho (botão "ver de novo")
  const QPS = 60;           // quadros por segundo dos vídeos
  const VOLTAS = 3;         // depois de tantas voltas do laço parado sem ninguém mexer, ele descansa
  const PRESSA = 3.6;       // (s) daqui até o fim do laço a pose está longe da do aceno: o toque espera o laço fechar
  const CORRE = 2.5;        // ...e o laço fecha um pouco mais depressa, sem dar tranco
  const PATA = 0.667;       // (s do vídeo do aceno) quando a pata começa a subir; medido em faz24.py, serve aos testes
  const SEM_VIDEO = 2500;   // se o vídeo demorar mais que isso, ele aparece sem acenar e acena quando o vídeo chegar
  const F0 = 0.085, FIM_F = 1.42, MOLE = 0.12, JIT = 0.0009;   // a camuflagem e a beira da cor são as da rodada 20, sem tirar nem pôr
  const ALFA = 0.5, CLARO0 = 0.74, CLARO1 = 0.0022, LUME = 30;
  const PAPEL = [237, 233, 222], TOPO = [230, 242, 156], PE = [203, 230, 59];
  const OX = M.olho[0], OY = M.olho[1], MAIOR = Math.hypot(Math.max(OX, W - OX), Math.max(OY, H - OY));

  const cont0 = $('.nv-cont');
  const caixa = document.createElement('div');
  caixa.className = 'cm20'; caixa.dataset.fase = 'espera';
  caixa.style.cssText = `--cm-w:${M.cw};--cm-x:${M.cx};--cm-y:${M.cy};--cm-prop:${W} / ${H};--cm-bx:${M.bt[0]}%;--cm-by:${M.bt[1]}%;--cm-bw:${M.bt[2]}%;--cm-bh:${M.bt[3]}%`;
  caixa.innerHTML = `<img src="pista/cm24-inicio.webp" alt="" width="${W}" height="${H}" draggable="false"><canvas width="${W}" height="${H}" aria-hidden="true"></canvas><button type="button" class="cm20-bt" aria-label="Camaleão do Aprendice. Toque para ele acenar."></button>`;
  const img = $('img', caixa), bt = $('button', caixa);
  let tela = $('canvas', caixa);
  const video = (nome, laco) => {
    const v = document.createElement('video');
    v.className = 'cm20-v'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = laco; v.preload = reduz.matches ? 'none' : 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.disablePictureInPicture = true;
    v.innerHTML = `<source src="pista/${nome}.mp4" type="video/mp4"><source src="pista/${nome}.webm" type="video/webm">`;
    return v;
  };
  const aceno = video('cm24-aceno', false), parado = video('cm24-parado', true);
  caixa.append(aceno, parado);

  // a imagem parada, no mesmo formato dos vídeos (cor em cima, transparência embaixo)
  let oc = null, paradaD = null;
  try {
    const obra = document.createElement('canvas'); obra.width = W; obra.height = 2 * H;
    oc = obra.getContext('2d', { willReadFrequently: true });
  } catch (e) { oc = null; }
  const preparaParada = () => {
    oc.clearRect(0, 0, W, 2 * H); oc.drawImage(img, 0, 0, W, H);
    const d = oc.getImageData(0, 0, W, 2 * H).data;
    for (let i = 0; i < N; i++) { const a = d[(i << 2) + 3], p = (N + i) << 2; d[p] = a; d[p + 1] = a; d[p + 2] = a; d[p + 3] = 255; }
    paradaD = d;
  };

  /* ----- o desenho pela placa de vídeo: o quadro do vídeo vira textura e a conta da camuflagem roda nela ----- */
  const fazGL = () => {
    let gl = null;
    try { gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return null;
    const num = (x) => { const s = String(x); return s.includes('.') ? s : s + '.0'; };
    const cor3 = (c) => `vec3(${c.map((x) => num(Math.round(x / 255 * 100000) / 100000)).join(', ')})`;
    const VS = 'attribute vec2 p; uniform vec2 uTam; varying vec2 vUv; varying vec2 vPx;' +
      'void main() { vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); vPx = vUv * uTam - 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
    const FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
      'varying vec2 vUv; varying vec2 vPx; uniform sampler2D uNova; uniform sampler2D uVelha;' +
      'uniform float uFrente; uniform float uFrenteV; uniform float uMix; uniform float uTopo; uniform float uMaior; uniform vec2 uOlho; uniform vec2 uTam;' +
      `const vec3 PAPEL = ${cor3(PAPEL)}; const vec3 TOPO = ${cor3(TOPO)}; const vec3 PE = ${cor3(PE)};` +
      'vec4 cena(sampler2D s, float frente) {' +
      '  vec3 c = texture2D(s, vec2(vUv.x, vUv.y * 0.5)).rgb;' +
      '  float a = texture2D(s, vec2(vUv.x, 0.5 + vUv.y * 0.5)).r;' +
      '  if (a < 0.0225) return vec4(0.0);' +
      '  if (a > 0.978) a = 1.0;' +
      '  if (frente > 1.6) return vec4(c * a, a);' +
      '  float lum = dot(c, vec3(77.0, 150.0, 29.0)) * 0.99609375;' +                     // 0 a 255, como na conta ponto a ponto
      '  float q = distance(vPx, uOlho) / uMaior;' +
      // as listras escuras ganham cor um pouco depois; perto do olho, tudo junto
      `  float t = clamp((frente - q - (140.0 - lum) * ${num(JIT)} * min(1.0, q * 9.0)) / ${num(MOLE)}, 0.0, 1.0);` +
      '  t = t * t * (3.0 - 2.0 * t);' +
      // a cor do que está atrás dele: o papel da página acima da caixa, o lima da caixa dentro dela
      '  float dentro = clamp((vPx.y - uTopo) / 5.0 + 0.5, 0.0, 1.0);' +
      '  float k = clamp((vPx.y - uTopo) / max(1.0, uTam.y - uTopo), 0.0, 1.0);' +
      '  vec3 fundo = PAPEL + (TOPO + (PE - TOPO) * k - PAPEL) * dentro;' +
      `  vec3 cam = fundo * (${num(CLARO0)} + ${num(CLARO1)} * lum);` +
      `  float ca = a * ${num(ALFA)};` +
      `  float brilho = ${num(Math.round(LUME / 255 * 100000) / 100000)} * 4.0 * t * (1.0 - t);` +   // a beira da cor chega um pouco mais clara
      '  vec3 cor = clamp(cam + (c - cam) * t + brilho * vec3(1.0, 1.0, 0.5), 0.0, 1.0);' +
      '  float af = ca + (a - ca) * t;' +
      '  return vec4(cor * af, af);' +
      '}' +
      'void main() { vec4 n = cena(uNova, uFrente); if (uMix < 1.0) n = mix(cena(uVelha, uFrenteV), n, uMix); gl_FragColor = n; }';
    const u = {};
    let vivo = false, nova = 0, fresca = false, topo = 0.12 * H, ult = { frente: F0, m: 1 }, frenteV = F0, aoVoltar = null;
    const dentro = [null, null];
    const monta = () => {
      const faz = (tipo, txt) => { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'programa de desenho'); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, faz(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, faz(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'programa de desenho');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      ['uNova', 'uVelha', 'uFrente', 'uFrenteV', 'uMix', 'uTopo', 'uMaior', 'uOlho', 'uTam'].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      for (let i = 0; i < 2; i++) {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, 2 * H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        dentro[i] = null;
      }
      gl.uniform2f(u.uTam, W, H); gl.uniform2f(u.uOlho, OX, OY); gl.uniform1f(u.uMaior, MAIOR);
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
      fresca = false; vivo = true;
    };
    try { monta(); } catch (e) { return null; }
    tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); vivo = false; });
    tela.addEventListener('webglcontextrestored', () => { try { monta(); } catch (e) { return; } if (aoVoltar) aoVoltar(); });
    const risca = () => {
      const n = fresca ? nova : 1 - nova;
      gl.uniform1i(u.uNova, n); gl.uniform1i(u.uVelha, 1 - n);
      gl.uniform1f(u.uFrente, fresca ? ult.frente : frenteV); gl.uniform1f(u.uFrenteV, frenteV); gl.uniform1f(u.uMix, fresca ? ult.m : 1); gl.uniform1f(u.uTopo, topo);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    return {
      tipo: 'gl',
      poe(de) {
        if (!vivo) return false;
        if (de === paradaD && dentro[nova] === paradaD) { fresca = true; return true; }
        gl.activeTexture(gl.TEXTURE0 + nova);
        try {
          if (de === paradaD) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, 2 * H, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(de.buffer, de.byteOffset, de.length));
          else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, de);
        } catch (e) { return false; }
        dentro[nova] = de; fresca = true;
        return true;
      },
      desenha(frente, m) { if (!vivo) return; ult = { frente, m }; risca(); },
      guarda() { if (fresca) { frenteV = ult.frente; nova = 1 - nova; fresca = false; } },   // o que está na tela vira "o de antes", para a fusão
      solta() { /* a textura de antes fica guardada; não pesa */ },
      fundo(t) { topo = t; },
      ponto(x, y) {
        if (!vivo) return null;
        risca();
        const b = new Uint8Array(4); gl.readPixels(x, H - 1 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b);
        const a = b[3]; return a ? [Math.round(b[0] * 255 / a), Math.round(b[1] * 255 / a), Math.round(b[2] * 255 / a), a] : [0, 0, 0, 0];
      },
      aoVoltar(f) { aoVoltar = f; },
    };
  };

  /* ----- o desenho ponto a ponto (rodada 20), para quando a placa de vídeo não está disponível ----- */
  const faz2D = () => {
    let ct = null;
    try { ct = tela.getContext('2d'); } catch (e) { ct = null; }
    if (!ct || !oc) return null;
    const saida = ct.createImageData(W, H), o = saida.data;
    const dist = new Float32Array(N);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) dist[i] = Math.hypot(x - OX, y - OY) / MAIOR;
    const cxR = new Float32Array(H), cxG = new Float32Array(H), cxB = new Float32Array(H);
    let d = null, velho = null;
    const pinta = (frente) => {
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
          let t = (frente - q - (140 - lum) * JIT * Math.min(1, q * 9)) / MOLE;
          if (t >= 1) { o[p] = r; o[p + 1] = g; o[p + 2] = b; o[p + 3] = a; continue; }
          t = t <= 0 ? 0 : t * t * (3 - 2 * t);
          const m = CLARO0 + CLARO1 * lum, cr = br * m, cg = bg * m, cb = bb * m, ca = a * ALFA;
          const brilho = LUME * 4 * t * (1 - t);
          o[p] = cr + (r - cr) * t + brilho; o[p + 1] = cg + (g - cg) * t + brilho; o[p + 2] = cb + (b - cb) * t + brilho * 0.5;
          o[p + 3] = ca + (a - ca) * t;
        }
      }
    };
    const funde = (m) => {
      for (let p = 0; p < N * 4; p += 4) {
        const a1 = velho[p + 3] * (1 - m), a2 = o[p + 3] * m, af = a1 + a2;
        if (af < 1) { o[p + 3] = 0; continue; }
        o[p] = (velho[p] * a1 + o[p] * a2) / af; o[p + 1] = (velho[p + 1] * a1 + o[p + 1] * a2) / af; o[p + 2] = (velho[p + 2] * a1 + o[p + 2] * a2) / af;
        o[p + 3] = af;
      }
    };
    return {
      tipo: '2d',
      poe(de) {
        if (de === paradaD) { d = paradaD; return true; }
        try { oc.drawImage(de, 0, 0, W, 2 * H); d = oc.getImageData(0, 0, W, 2 * H).data; } catch (e) { return false; }
        return true;
      },
      desenha(frente, m) { if (!d) return; pinta(frente); if (m < 1 && velho) funde(m); ct.putImageData(saida, 0, 0); },
      guarda() { velho = new Uint8ClampedArray(o); },
      solta() { velho = null; },
      fundo(topo) {
        for (let y = 0; y < H; y++) {
          const den = Math.min(1, Math.max(0, (y - topo) / 5 + 0.5)), k = Math.min(1, Math.max(0, (y - topo) / Math.max(1, H - topo)));
          const cor = [0, 1, 2].map((c) => PAPEL[c] + (TOPO[c] + (PE[c] - TOPO[c]) * k - PAPEL[c]) * den);
          cxR[y] = cor[0]; cxG[y] = cor[1]; cxB[y] = cor[2];
        }
      },
      ponto(x, y) { return [...ct.getImageData(x, y, 1, 1).data]; },
      aoVoltar() { /* não se perde */ },
    };
  };

  // "?cm24=2d" força o desenho ponto a ponto (para conferir o caminho de reserva)
  let pintor = null;
  if (oc) {
    if (!/[?&]cm24=2d(&|$)/.test(location.search)) pintor = fazGL();
    if (!pintor) {
      // um quadro que já tentou a placa de vídeo não aceita outro tipo de desenho: entra um novo no lugar
      const novo = document.createElement('canvas'); novo.width = W; novo.height = H; novo.setAttribute('aria-hidden', 'true');
      tela.replaceWith(novo); tela = novo;
      pintor = faz2D();
    }
  }
  const TAXA = pintor && pintor.tipo === 'gl' ? QPS : 30;   // quantos quadros do vídeo por segundo viram desenho
  const medeCaixa = () => {
    if (!pintor) return;
    let topo = 0.12 * H;
    const faixa = caixa.closest('.nv-cont-faixa'), rc = tela.getBoundingClientRect();
    if (faixa && rc.height) topo = (faixa.getBoundingClientRect().top - rc.top) / rc.height * H;
    pintor.fundo(topo);
  };

  let fase = 'espera', frente = F0, t0 = 0, quadro = -1, fonte = null, suja = true, visivel = false, rodando = false;
  let iniciou = false, acenos = 0, semVideo = false, relogio = 0, relogioCor = 0, tVisto = 0;
  let descansa = false, voltas = 0, antes = 0, pedido = false, deve = false, pinturas = 0;
  let fusao = null, esperaFusao = false, temVelho = false;
  // onde existe, o navegador avisa cada quadro novo do vídeo que vai para a tela (um sinal a mais, além do relógio do vídeo)
  const usaAviso = !!(pintor && pintor.tipo === 'gl' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype);
  let chegou = false, avisos = 0;
  const ouve = (v) => {
    if (!usaAviso) return;
    const ao = () => { if (v === fonte) { chegou = true; avisos += 1; } v.requestVideoFrameCallback(ao); };
    v.requestVideoFrameCallback(ao);
  };
  ouve(aceno); ouve(parado);

  const poeFase = (f) => { fase = f; caixa.dataset.fase = f; };
  const viva = () => { if (!caixa.classList.contains('cm20-viva')) caixa.classList.add('cm20-viva'); };
  const suave = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
  const visto = () => { if (!iniciou && visivel && caixa.classList.contains('cm20-viva')) tVisto = performance.now(); };
  const troca = (nova) => { if (pinturas) { pintor.guarda(); temVelho = true; esperaFusao = true; } fonte = nova; quadro = -1; chegou = false; suja = true; };
  const toca = (v, deZero) => {
    try { if (deZero) v.currentTime = 0; } catch (e) { /* ainda sem dados */ }
    let pr = null; try { pr = v.play(); } catch (e) { pr = Promise.reject(e); }
    return pr && pr.then ? pr : Promise.resolve();
  };
  const agenda = () => { if (!rodando && visivel && !document.hidden && pintor && !descansa) { rodando = true; requestAnimationFrame(passo); } };
  // desenha se há o que desenhar: quadro novo do vídeo, a cor andando, uma fusão em curso ou um pedido de redesenho
  const pintaSe = (agora, mudou) => {
    let de = null;
    if (fonte && fonte.readyState >= 2) {
      const tq = Math.floor(fonte.currentTime * TAXA + 0.02);
      // quadro novo: o relógio do vídeo passou para o quadro seguinte, ou o navegador avisou que pôs um quadro novo na tela.
      // (Medido: só com o aviso perdem-se quadros que já estavam prontos; com os dois sinais, nenhum fica para trás.)
      const novo = tq !== quadro || chegou;
      if (novo || mudou || fusao || esperaFusao || suja) { de = fonte; quadro = tq; chegou = false; }
    } else if (paradaD && (mudou || suja) && !fonte) de = paradaD;
    else if (paradaD && mudou) de = paradaD;
    if (!de || !pintor.poe(de)) return;
    let m = 1;
    if (esperaFusao && temVelho) { fusao = { t0: agora }; esperaFusao = false; }
    if (fusao) {
      const k = (agora - fusao.t0) / FUSAO;
      if (k >= 1) { fusao = null; temVelho = false; pintor.solta(); } else m = k <= 0 ? 0 : k * k * (3 - 2 * k);
    }
    pintor.desenha(frente, m); suja = false; pinturas += 1;
    viva();
  };
  function passo(agora) {
    rodando = false;
    if (!visivel || document.hidden) return;
    let mudou = false;
    if (fase === 'surge') {
      const k = Math.min(1, Math.max(0, (agora - t0) / SURGE));
      frente = F0 + (FIM_F - F0) * suave(k); mudou = true;
      if (k === 1) {
        frente = 9;
        if (fonte === aceno && !aceno.ended) poeFase('aceno');
        else if (deve && !semVideo) { deve = false; comecaAceno(); }
        else vaiParado();
      }
    } else if (fase === 'some') {
      const k = Math.min(1, Math.max(0, (agora - t0) / SOME));
      frente = FIM_F - (FIM_F - F0) * suave(k); mudou = true;
      if (k === 1) { frente = F0; poeFase('espera'); iniciou = false; aquecendo = false; tVisto = performance.now(); if (visivel) aquece(); }
    } else if (fase === 'parado' && fonte === parado) {
      const t = parado.currentTime;
      if (t + 0.5 < antes) {            // o laço fechou
        voltas += 1;
        if (pedido) { pedido = false; parado.playbackRate = 1; comecaAceno(); }
        else if (voltas >= VOLTAS) { parado.pause(); descansa = true; }   // para no começo do laço: a pose é a mesma, nada pula
      }
      antes = fonte === parado ? parado.currentTime : 0;
    }
    pintaSe(agora, mudou);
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
  aceno.addEventListener('ended', () => { if (fase === 'aceno') { vaiParado(); agenda(); } });
  const surge = () => {
    if (fase !== 'camuflado') return;
    t0 = performance.now(); poeFase('surge');
    if (semVideo) { agenda(); return; }
    deve = false; fonte = aceno; quadro = -1; chegou = false;
    toca(aceno, true).catch(() => { semVideo = true; fonte = null; suja = true; });
    agenda();
  };
  const inicia = () => {
    if (iniciou || !pintor || !paradaD || reduz.matches) return;
    iniciou = true; clearTimeout(relogio); clearTimeout(relogioCor);
    poeFase('camuflado'); frente = F0; fonte = null; suja = true; agenda();
    // a espera conta desde que ele apareceu camuflado: o tempo que o vídeo levou para chegar já vale como espera
    relogioCor = setTimeout(surge, Math.max(60, ESPERA - (performance.now() - (tVisto || performance.now()))));
  };
  // os vídeos só carregam de verdade quando tocam (no iPad e no iPhone): toca, pausa no começo e aí a entrada começa
  let aquecendo = false;
  const aquece = () => {
    if (aquecendo || iniciou || reduz.matches || !pintor) return;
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
    if (reduz.matches || !pintor || fase !== 'parado' || pedido) return false;
    acenos += 1; semVideo = false;
    const noFim = fonte === parado && !parado.paused && parado.currentTime >= PRESSA;
    if (noFim) { pedido = true; try { parado.playbackRate = CORRE; } catch (e) { pedido = false; } }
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
    visto();
    if (!iniciou) aquece();
    agenda();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; if (visivel) acorda(); else dorme(); }, { threshold: 0.35 }).observe(caixa);
  } else visivel = true;
  document.addEventListener('visibilitychange', () => { if (document.hidden) dorme(); else if (visivel) acorda(); });
  // redesenha já, mesmo descansando (a caixa mudou de tamanho, ou a placa de vídeo voltou depois de cair)
  const redesenha = () => {
    if (!pintor || !paradaD || !caixa.classList.contains('cm20-viva')) return;
    suja = true;
    if (descansa || !visivel) { const de = fonte && fonte.readyState >= 2 ? fonte : paradaD; if (pintor.poe(de)) { pintor.desenha(frente, 1); suja = false; } } else agenda();
  };
  addEventListener('resize', () => { medeCaixa(); redesenha(); });
  if (pintor) pintor.aoVoltar(redesenha);

  // entra no banner das boas-vindas, no lugar da imagem que estava lá (ela fica guardada, escondida)
  const cont = $('.nv-cont');
  const monta = () => {
    const faixa = cont && cont.classList.contains('bv18') ? $('.nv-cont-faixa', cont) : null, velha = faixa && $('.bv18-cm', faixa);
    if (!velha) return;
    if (!velha.classList.contains('cm20-fora')) velha.classList.add('cm20-fora');   // sem repetir: cada escrita acordaria o observador
    if (caixa.parentNode !== faixa) { velha.after(caixa); medeCaixa(); suja = true; }
  };
  const primeira = () => {
    if (!pintor || reduz.matches) { bt.hidden = true; return; }
    try { preparaParada(); } catch (e) { pintor = null; bt.hidden = true; return; }
    medeCaixa();
    if (!pintor.poe(paradaD)) { pintor = null; bt.hidden = true; return; }
    pintor.desenha(F0, 1); suja = false; viva();
    if (visivel) acorda();
  };
  if (cont) {
    new MutationObserver(monta).observe(cont, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    monta();
    if (img.complete && img.naturalWidth) primeira(); else img.addEventListener('load', primeira, { once: true });
  }

  // para ver a entrada de novo (botão da página de comparação) e para os testes
  window.reveCamaleao20 = () => {
    if (!pintor || !paradaD || reduz.matches || !caixa.isConnected) return false;
    [aceno, parado].forEach((v) => { try { v.pause(); v.playbackRate = 1; } catch (e) { /* nada */ } delete v.dataset.volta; });
    clearTimeout(relogio); clearTimeout(relogioCor); descansa = false; pedido = false; deve = false; semVideo = false;
    if (visivel && !document.hidden && (fase === 'parado' || fase === 'aceno')) {
      troca(null); frente = FIM_F; t0 = performance.now(); poeFase('some'); agenda();
      return true;
    }
    iniciou = false; aquecendo = false; fusao = null; temVelho = false; esperaFusao = false; pintor.solta(); fonte = null; frente = F0; poeFase('espera');
    if (pintor.poe(paradaD)) pintor.desenha(F0, 1);
    tVisto = performance.now();
    if (visivel) aquece();
    return true;
  };
  window.__cm20 = {
    estado: () => ({ fase, frente: Math.round(frente * 1000) / 1000, acenos, semVideo, visivel, descansa, pedido, voltas, pinturas, viva: caixa.classList.contains('cm20-viva'),
      fonte: fonte === aceno ? 'aceno' : fonte === parado ? 'parado' : 'imagem', tempo: fonte ? Math.round(fonte.currentTime * 1000) / 1000 : 0,
      video: fonte ? fonte.currentSrc.split('/').pop() : '', motor: pintor ? pintor.tipo : '', aviso: usaAviso, avisos, rodada: 24 }),
    ponto: (x, y) => (pintor ? pintor.ponto(x, y) : null),
    medidas: { ...M, pata: PATA, qps: QPS },
  };
})();
