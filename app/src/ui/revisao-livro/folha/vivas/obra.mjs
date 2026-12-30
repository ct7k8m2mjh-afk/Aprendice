/**
 * A OBRA (M02.2 p. 1): quem faz o quê, e quando. A sequência é a da vida (OBJETOS-2.md): o primeiro da fila leva o bloco até o muro, abaixa,
 * assenta, bate, volta por trás, pega outro bloco na pilha e entra no fim da fila, que já andou um lugar. Depois do segundo dia o rodízio é
 * o mesmo, acelerado: ninguém mais espera, e cada um vai da pilha ao muro uma vez por dia.
 * Aqui só há contas de tempo e de lugar; quem risca a gente é pedreiro.mjs.
 */
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (p) => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
/** o ritmo do andar: arranca, segue e freia. Devolve [quanto do caminho andou, 0 a 1 de embalo] */
const andar = (p, r = 0.16) => { p = lim(p); const v = 1 / (1 - r), s = p < r ? v * p * p / (2 * r) : p > 1 - r ? 1 - v * (1 - p) ** 2 / (2 * r) : v * (p - r / 2); return [s, lim(Math.min(p, 1 - p) / r)]; };
export const FIADA = 10, FIADAS = 6, TOTAL = FIADA * FIADAS, BW = 19, BH = 12;
/** o palco, em px do desenho: a fila (o primeiro lugar e a distância), a pilha e o canto do muro */
export const PALCO = { fila: 213, passo: 33, pilha: 268, muro: 311 };
const ESQ = PALCO.pilha - 36, DIR = PALCO.pilha + 29; // onde se fica para pegar um bloco: de um lado ou do outro da pilha
export const lugarDoBloco = (i) => { const f = Math.floor(i / FIADA), k = i % FIADA; return { f, k, x: PALCO.muro + (k + 0.5) * BW + (f % 2) * BW / 2, h: (f + 0.5) * BH }; };
const NA_MAO = 0.45; // o ponto do gesto de pegar em que o bloco passa da pilha para a mão: a pilha perde um na mesma hora
const VIRA = 0.035; // o tempo de dar meia-volta, no acelerado
const emPe = (i) => lugarDoBloco(i).x - 21, vaga = (k) => PALCO.fila - k * PALCO.passo;
/** a ordem dos blocos: em cada fiada, das pontas para o meio */
const ORDEM = Array.from({ length: TOTAL }, (_, j) => { const f = Math.floor(j / FIADA), k = j % FIADA; return f * FIADA + (k % 2 ? FIADA - 1 - (k >> 1) : k >> 1); });
/** quem põe qual bloco em cada dia: todo bloco se apoia nos de baixo, e quem foi longe ontem vai perto hoje */
const reparte = (n) => {
  const dias = [], perms = [[]]; for (let i = 0; i < n; i++) perms.splice(0, perms.length, ...perms.flatMap((p) => Array.from({ length: n }, (_, v) => v).filter((v) => !p.includes(v)).map((v) => [...p, v])));
  const posto = new Set(), apoia = (b, tem) => { const { f, k } = lugarDoBloco(b); if (!f) return true; const d = f % 2 ? [k, k + 1] : [k - 1, k]; return d.filter((v) => v >= 0 && v < FIADA).every((v) => tem.has((f - 1) * FIADA + v)); };
  for (let d = 0; d < TOTAL / n; d++) {
    const hoje = ORDEM.slice(d * n, d * n + n); let melhor = null, nota = Infinity;
    for (const p of d ? perms : [Array.from({ length: n }, (_, i) => i)]) {
      const tem = new Set(posto); let ok = true, pior = 0, soma = 0;
      p.forEach((v, i) => { if (!ok) return; if (!apoia(hoje[v], tem)) ok = false; tem.add(hoje[v]); const l = emPe(hoje[v]) - DIR + (d ? emPe(dias[d - 1][i]) - DIR : 0); pior = Math.max(pior, l); soma += l * l; });
      if (ok && pior * 1e6 + soma < nota) { nota = pior * 1e6 + soma; melhor = p; }
    }
    dias.push(melhor.map((v) => hoje[v])); hoje.forEach((b) => posto.add(b));
  }
  return dias;
};
/** a pilha tem os 60 blocos à vista: 3 colunas de 5, com 4 de fundo, os de trás um pouco para cima e para a direita. Sai primeiro o da frente, de cima. `n` = o lugar do bloco, de 0 (o último a sair) a 59 */
const FUNDO = 4;
export const lugarNaPilha = (n) => { const v = Math.floor(n / FUNDO), tras = FUNDO - 1 - (n % FUNDO); return { x: PALCO.pilha - 4 + (1 - (v % 3)) * BW + tras * 2.2, h: (Math.floor(v / 3) + 0.5) * BH + tras * 2, tras }; };

/**
 * A agenda de um muro. `quem` = as pessoas, na ordem da fila; `comBloco` = já começam com o bloco na mão; `tempo` = os ritmos.
 * Devolve { trechos: { pessoa: [...] }, postos: [[tempo, bloco]], pegos: [tempo], dias: [fim de cada dia], fim, volta }.
 */
export const agenda = ({ quem, comBloco, tempo }) => {
  const n = quem.length, plano = reparte(n), D = TOTAL / n, T = Object.fromEntries(quem.map((i) => [i, []])), postos = [], pegos = [], dias = [];
  // 1. quando cada bloco assenta: enquanto há fila, conta a hora em que cada um sai dela; depois, um bloco atrás do outro no mesmo ritmo
  const hora = plano.map(() => []), sai0 = plano.map(() => []); let t = 0, fila = 0;
  for (let d = 0; d < D; d++) for (let r = 0; r < n; r++) {
    if (d < tempo.dias) { fila += tempo.entre(d, r); if (d) fila = Math.max(fila, hora[d - 1][r] + tempo.sai(d - 1, r) + (emPe(plano[d - 1][r]) - DIR) / tempo.volta(d - 1, r) + 0.24 + (DIR - vaga(1)) / tempo.fila + 0.12); if (d) fila = Math.max(fila, Math.max(...hora[d - 1]) + 0.42 - (emPe(plano[d][r]) - vaga(0)) / tempo.vai(d, r) - tempo.poe(d, r)); sai0[d][r] = fila; hora[d][r] = fila + (d === 0 && !comBloco ? 0.26 : 0) + (emPe(plano[d][r]) - (d === 0 && !comBloco ? ESQ : vaga(0))) / tempo.vai(d, r) + tempo.poe(d, r); }
    else { // o dia dura o que a pessoa que mais anda precisa, sem correr mais do que `corre`
      const dia = 2 * VIRA + tempo.pega + tempo.sai(d, r) + tempo.poe(d, r) + Math.max(...plano[d].map((b, i) => emPe(b) + emPe(plano[d - 1][i]) - 2 * DIR)) / tempo.corre;
hora[d][r] = Math.max(hora[d - 1][r] + dia, r ? hora[d][r - 1] + 0.5 * dia / n : Math.max(...hora[d - 1]) + 0.55 * dia); // a turma assenta junta e o dia acaba com um respiro
    }
  }
  hora.forEach((l, d) => { l.forEach((h, r) => postos.push([h, plano[d][r]])); dias.push(Math.max(...l)); }); postos.sort((x, y) => x[0] - y[0]);
  const fim = dias.at(-1);
  // 2. quem está na fila e quando sai dela
  const saidas = []; // [tempo, vez]
  const naFila = (v, s) => { let k = 0; for (const [a, w] of saidas) if (w < v) k += 1 - suave(lim((s - a - 0.05 * (v - w - 1)) / 0.42)); return k; };
  const poe = (i, o) => { T[i].push(o); return o.b; };
  quem.forEach((i, r) => { saidas.push([sai0[0][r], r]); });
  const vez = []; // as passagens pela fila: { i, v, de, ate }
  quem.forEach((i, r) => vez.push({ i, v: r, de: -1, ate: saidas[r][0] }));
  // 3. o caminho de cada um, dia a dia
  const pende = [];
  for (let d = 0; d < D; d++) for (let r = 0; r < n; r++) {
    const i = quem[r], b = plano[d][r], x = emPe(b), chega = hora[d][r] - tempo.poe(d, r);
    if (d === 0) { let a = saidas[r][0], x0 = vaga(naFila(r, a)); if (!comBloco) { pegos.push(a + 0.26 * NA_MAO); a = poe(i, { tipo: 'pega', a, b: a + 0.26, x0, x1: ESQ, lado: 1 }); x0 = ESQ; } poe(i, { tipo: 'leva', a, b: chega, x0, x1: x }); }
    poe(i, { tipo: 'poe', a: chega, b: hora[d][r] + tempo.sai(d, r), t: hora[d][r], x, bloco: b, massa: tempo.massa(d, r) });
    const sai = hora[d][r] + tempo.sai(d, r);
    if (d === D - 1) { pende.push({ i, r, sai, x }); continue; }
    const prox = plano[d + 1][r], x2 = emPe(prox), chega2 = hora[d + 1][r] - tempo.poe(d + 1, r), v = d * n + n + r;
    // há fila amanhã? então ele entra no fim dela
    const pega = 0.24, ate = sai + (x - DIR) / tempo.volta(d, r), parte = sai0[d + 1][r];
    if (parte !== undefined) pende.push({ i, r, v, d, sai, x, ate, pega, parte, x2, chega2 });
    else { const livre = chega2 - sai, pg = tempo.pega, k = (livre - pg - 2 * VIRA) / ((x - DIR) + (x2 - DIR)), m = chega2 - pg - Math.max(0.095, VIRA + (x2 - DIR) * k); // quem vai perto também precisa de tempo para dar a meia-volta
      poe(i, { tipo: 'volta', a: sai, b: m, x0: x, x1: DIR }); pegos.push(m + pg * NA_MAO); poe(i, { tipo: 'pega', a: m, b: m + pg, x0: DIR, x1: DIR, lado: -1 }); poe(i, { tipo: 'leva', a: m + pg, b: chega2, x0: DIR, x1: x2 }); }
    if (pende.length && pende.at(-1).v === v) saidas.push([parte, v]);
  }
  for (const p of pende.filter((q) => q.v !== undefined)) { // volta, pega e entra no fim da fila
    poe(p.i, { tipo: 'volta', a: p.sai, b: p.ate, x0: p.x, x1: DIR }); pegos.push(p.ate + p.pega * NA_MAO); const a = poe(p.i, { tipo: 'pega', a: p.ate, b: p.ate + p.pega, x0: DIR, x1: DIR, lado: -1, fica: -1 });
    let e = a + 1; for (let k = 0; k < 30; k++) e = a + (DIR - vaga(naFila(p.v, e))) / tempo.fila; poe(p.i, { tipo: 'entra', a, b: e, x0: DIR, x1: vaga(naFila(p.v, e)), leva: true });
    vez.push({ i: p.i, v: p.v, de: e, ate: p.parte }); poe(p.i, { tipo: 'leva', a: p.parte, b: p.chega2, x0: vaga(naFila(p.v, p.parte)), x1: p.x2 });
  }
  let ultimo = fim; for (const p of pende.filter((q) => q.v === undefined)) { const b = p.sai + (p.x - vaga(p.r)) / tempo.fim; poe(p.i, { tipo: 'entra', a: p.sai, b, x0: p.x, x1: vaga(p.r), leva: false }); vez.push({ i: p.i, v: 1e6 + p.r, de: b, ate: Infinity, fixo: p.r }); ultimo = Math.max(ultimo, b); }
  for (const i of quem) T[i].sort((a, b) => a.a - b.a);
  return { quem, T, vez, naFila, postos, pegos: pegos.sort((a, b) => a - b), dias, fim, volta: ultimo + 0.25, comBloco, n };
};

/** onde está cada um no tempo `s` da agenda: a pose para pedreiro.mjs e o bloco que ele segura ({ dx, h, op }) */
export const poses = (A, s) => A.quem.map((i, r) => {
  const q = A.vez.filter((v) => v.i === i && s >= v.de && s <= v.ate).at(-1);
  if (q) {
    const k = q.fixo ?? A.naFila(q.v, s), k0 = q.fixo ?? A.naFila(q.v, s - 0.02), anda = lim((k0 - k) * PALCO.passo / 0.02 / 40), g = q.de > 0 ? lim((s - q.de) / 0.14) : 1, tem = q.fixo === undefined && (A.comBloco || q.v >= A.n);
    const giro = vira(-1, 1, g), peso = Math.sin(s * 1.7 + r * 1.9);
    return { i, x: vaga(k), y: mix(3, 8, g), vira: giro.vira, passo: -k * 2, d: PALCO.passo / 2, alto: anda, desce: 0.2 + 0.2 * peso, inclina: 0.8 * peso + 3 * anda, ...(tem ? segurando(giro.leva) : {}) };
  }
  const o = A.T[i].findLast((e) => s >= e.a) || A.T[i][0], p = lim((s - o.a) / (o.b - o.a)), v = Math.abs((o.x1 ?? o.x) - (o.x0 ?? o.x)) / (o.b - o.a);
  if (o.tipo === 'leva' || o.tipo === 'volta' || o.tipo === 'entra') {
    const rapido = lim((v - 200) / 250), [e, emb] = andar(p, mix(0.2, 0.1, rapido)), L = Math.abs(o.x1 - o.x0), N = Math.max(1, Math.round(L / mix(25, 35, rapido))), frente = o.tipo === 'leva' ? 1 : -1, tem = o.tipo === 'leva' || o.leva, tg = Math.min(0.5, 0.13 / (o.b - o.a));
    const giro = frente < 0 ? vira(o.tipo === 'entra' && o.leva ? -1 : 1, -1, p / tg) : vira(o.x0 === DIR ? -1 : 1, 1, p / tg), y = frente < 0 ? mix(o.tipo === 'entra' && o.leva ? 3 : 8, 3, lim(p * 4)) : mix(o.x0 === DIR ? 3 : 8, 8, lim(p * 4));
    return { i, x: mix(o.x0, o.x1, e), y, vira: giro.vira, passo: e * N, d: L / N, alto: emb, desce: tem ? 1.5 : 0, inclina: (tem ? -2 : 3) * emb + 8 * rapido * emb, ...(tem ? segurando(giro.leva) : {}) };
  }
  if (o.tipo === 'pega') { // estende os braços até o bloco de cima da pilha e traz para a barriga
    const quando = A.pegos.reduce((a, b) => (Math.abs(b - (o.a + o.b) / 2) < Math.abs(a - (o.a + o.b) / 2) ? b : a), Infinity), resta = 60 - (A.comBloco ? A.n : 0) - A.pegos.filter((x) => x < quando).length, topo = lugarNaPilha(Math.max(0, resta - 1)), anda = o.x0 !== o.x1 ? suave(lim(p / 0.4)) : 1, x = mix(o.x0, o.x1, anda), alto0 = Math.abs(topo.x - o.x1), curto = o.b - o.a < 0.1 ? Math.min(1, 34 / Math.hypot(alto0 - 17, topo.h - 46)) : 1, alto = mix(17, alto0, curto), ht = mix(46, topo.h, curto), vai = suave(lim(p / 0.45)), vem = suave(lim((p - 0.45) / 0.55)), k = vai * (1 - vem), B = curto * lim((52 - topo.h) / 45);
    const dx = mix(mix(17, alto, vai), 17, vem), h = mix(mix(46, ht, vai), 46, vem);
    return { i, x, y: 5, vira: o.lado, passo: anda * (o.x0 !== o.x1 ? 1 : 0), d: Math.max(8, Math.abs(o.x1 - o.x0)), alto: anda < 1 ? 1 : 0, desce: 1.5 + 13 * B * k, inclina: 36 * B * k + 6 * k, mao: [dx - 7, -h + 4], maoTras: [dx + 8, -h + 4], ...(p >= NA_MAO ? { bloco: { dx, h } } : {}) };
  }
  // assenta: (massa), abaixa com o bloco, solta, bate de leve e levanta
  const { f, h } = lugarDoBloco(o.bloco), B = lim((58 - h) / 52), dur = o.t - o.a, M = o.massa ? 0.46 : 0, u = lim((s - o.a) / dur), chao = 13; // o bloco apoia na linha do chão, 8 acima da sola
  const abaixa = suave(lim(u / (M || 0.01) * 2.2)), desce = (dur < 0.1 ? (v) => v : suave)(lim((u - M) / ((dur < 0.1 ? 1 : 0.86) - M))), sobe = suave(lim((s - o.t - (o.b - o.t) * 0.35) / ((o.b - o.t) * 0.65))), k = (o.massa ? Math.max(abaixa * 0.86, desce) : desce) * (1 - sobe), solto = s >= o.t;
  const alvo = { dx: 21, h: h + 8 }, dx = mix(17, alvo.dx, desce), hh = mix(o.massa ? mix(46, Math.max(alvo.h + 24, 34), abaixa) : 46, alvo.h, desce), base = { i, x: o.x, y: 8, vira: 1, passo: 0, d: 20, alto: 0, desce: 1.5 + (dur < 0.1 ? 11 : 15) * B * k, inclina: 46 * B * k };
  if (o.massa && u < M) { const c = lim((u / M - 0.35) / 0.65), mx = mix(8, 32, 0.5 - 0.5 * Math.cos(c * 2 * Math.PI) ); return { ...base, mao: abaixa < 0.35 ? [mix(10, -5, abaixa / 0.35), mix(-42, -36, abaixa / 0.35)] : [mix(-5, mx, (abaixa - 0.35) / 0.65), mix(-36, -13 - h + BH / 2, (abaixa - 0.35) / 0.65)], maoTras: [dx + 6, -hh + 5], ...(abaixa > 0.33 ? { colher: { g: 18 } } : {}), bloco: { dx: dx - 2, h: hh, atras: true }, massa: { p: c, bloco: o.bloco } }; }
  if (!solto) return { ...base, mao: [dx - 7, -hh + 4], maoTras: [dx + 8, -hh + 4], bloco: { dx, h: hh }, ...(o.massa ? { massa: { p: 1, bloco: o.bloco } } : {}) };
  const w = lim((s - o.t) / (o.b - o.t)), bate = o.b - o.t > 0.3 && w < 0.5 ? Math.abs(Math.sin(w * 4 * Math.PI)) : 0, larga = suave(lim(w * 1.6));
  return { ...base, mao: [mix(dx - 5, 7, larga * (w > 0.5 ? 1 : 0.2)), mix(-alvo.h - 9 - 7 * bate, -20 - 22 * sobe, w > 0.5 ? suave((w - 0.5) * 2) : 0)], maoTras: [mix(dx + 6, 9, larga), mix(-alvo.h - 6, -24 - 14 * sobe, larga)], ...(o.massa && w < 0.55 ? { colher: { g: -50 } } : {}) };
});
/** virar o corpo: estreita, passa para o outro lado e abre; o que ele segura passa pela frente da barriga (`leva`), sem pular */
export const vira = (de, para, p) => { p = lim(p); const v = mix(de, para, p), c = Math.sign(v || para) * Math.max(0.82, Math.abs(v)); return { vira: c, leva: v / c }; };
const segurando = (k) => ({ mao: [10 * k, -42], maoTras: [25 * k, -42], bloco: { dx: 17 * k, h: 46 } });
/** quantos blocos há na pilha no tempo s */
export const naPilha = (A, s) => TOTAL - (A.comBloco ? A.n : 0) - A.pegos.filter((t) => s >= t).length;
/** OS RITMOS, em segundos e px por segundo. `dias` = em quantos dias ainda há fila; `entre` = o tempo entre uma saída da fila e a outra; `corre` = a velocidade no acelerado; `pega` = quanto leva para pegar o bloco, no acelerado */
export const TEMPO6 = { dias: 2, entre: (d, r) => (d ? (r ? 0.2 : 0.4) : r === 0 ? 0.05 : r === 1 ? 2.62 : 0.32), corre: 680, pega: 0.05, poe: (d, r) => (d > 1 ? 0.05 : d ? 0.2 : r ? 0.36 : 1.45), sai: (d, r) => (d > 1 ? 0.015 : d ? 0.08 : r ? 0.16 : 0.42), massa: (d, r) => !d && !r, vai: (d, r) => (d ? 390 : r ? 250 : 118), volta: (d) => (d ? 420 : 300), fila: 330, fim: 560 };
export const TEMPO4 = { dias: 1, entre: (d, r) => (r ? 0.3 : 0.05), corre: 680, pega: 0.05, poe: (d) => (d ? 0.045 : 0.2), sai: (d) => (d ? 0.015 : 0.08), massa: () => false, vai: () => 390, volta: () => 420, fila: 330, fim: 560 };
