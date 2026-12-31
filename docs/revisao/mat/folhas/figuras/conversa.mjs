/**
 * O CAMALEÃO CONVERSA (Rodada 7; dono, 31/12/2026: "voce pode melhorar.", "tudo"). O que é igual em toda cena com o camaleão novo (bicho.mjs):
 * a hora de cada fala, a atuação (olho primeiro, depois a cabeça), a troca de cor, o balão e o bote da língua. A cena só informa o lugar, a
 * cor, a fala e o número.
 *   Fala: até 10 palavras, em duas linhas, uma por momento. É escrita em 0,9 s e fica o tempo de ler (13 letras por segundo, mais 0,2 s).
 *   Ou algo anda, ou se lê o balão, ou a conta escreve: o balão fecha antes de a língua sair, e a boca só mexe enquanto o texto é escrito; o resto do tempo ela sorri.
 */
import { largura } from './nota.mjs';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (v) => (Math.round(v * 10) / 10).toString(), r3 = (x) => Math.round(x * 1000) / 1000, suave = (p) => p * p * (3 - 2 * p);
/** segundos: escrever a fala, fechar o balão, e em que instante do momento ela começa */
export const ESCREVE = 0.9, FECHA = 0.15, COMECA = 0.25;
const letras = (s) => s.replace(/\[(?:sen|cos):([^\]]*)\]/g, '$1').trim().length;
/** o tempo que a fala fica na tela depois de escrita */
export const leitura = (s, escreve = ESCREVE) => r3(Math.max(0.5, letras(s) / 13 + 0.2 - escreve));
/** as duas linhas da fala, para o roteiro. O 1.º pedaço vai vazio: a fala entra quando ele a diz (trilha `voz`), não quando o momento começa */
export const diz = (um, dois, com = 'voz') => ['', { com: 'voz', t: um }, { com, t: ' ' + dois }];
/** a trilha `voz` no momento k (0, 1, …): ímpar = balão aberto. `antes` = a fala do momento anterior ainda está aberta; `depois` = ela espera outra trilha */
export const voz = (k, s, { antes = false, depois, apos = 0, fecha = true, fica = 0, em = ESCREVE } = {}) => [...(antes ? [{ ate: 2 * k, em: FECHA }] : []), { ate: 2 * k + 1, em, apos: antes ? 0.1 : apos, conta: leitura(s, em) + fica, ...(depois ? { depois } : {}) }, ...(fecha ? [{ ate: 2 * k + 2, em: FECHA }] : [])];
/** a fala que não espera nada sai logo no começo do momento */
const adianta = (m) => {
  const V = m.trilhas.filter((x) => x.nome === 'voz'); if (!V.length) return;
  const fechando = V[0].para % 2 === 0, fala = V.find((x) => x.para % 2 === 1), solta = m.trilhas.every((x) => x === fala || V.includes(x) || x.luz || x.a >= fala.a - 1e-9);
  const d = solta ? fala.a - COMECA : 0;
  V.forEach((x) => { const q = fechando && x === V[0] ? x.a : d; x.a = r3(x.a - q); x.b = r3(x.b - q); x.luz = true; });
  m.partes.forEach((p) => { if (p.com === 'voz') p.a = fala.a; });
};
/** começo de tudo o que é dele: cor (índice da lista de cores), olhos, sobrancelha, cabeça, corpo baixo e alegria */
const NELE = { cor: 0, ox: 0.12, oy: 0, lx: -0.2, ly: 0, osso: 2, cabeca: -2, baixa: 0, festa: 0, risco: 0 };
/** as expressões, prontas */
export const CARA = {
  pergunta: { ox: 0.12, oy: 0, lx: -0.2, ly: 0, osso: 2, cabeca: -2, baixa: 0 },
  pensa: { ox: 0.35, oy: -1, lx: 0.3, ly: -1, osso: -1, cabeca: -5, baixa: 0 },
  explica: { ox: 0.75, oy: 0.7, lx: -0.2, ly: 0, osso: 1, cabeca: 0, baixa: 0 },
  mira: { ox: 0.7, oy: 0.8, lx: 0.6, ly: 0.8, osso: 1, cabeca: 8, baixa: 3 },
};
/** acrescenta à linha do tempo a atuação: `gestos(t, k)` = [[nome da cara ou { valores }, segundo], …]; `t(nome)` acha uma trilha do momento */
export const atua = (L, gestos) => {
  const agora = { ...NELE };
  L.M.forEach((m, k) => {
    adianta(m); m.antes = { ...m.antes, ...agora };
    const livre = {}, t = (nome, n = 0) => m.trilhas.filter((x) => x.nome === nome)[n];
    for (const [g, s] of gestos(t, k).sort((a, b) => a[1] - b[1])) for (const [nome, v] of Object.entries(typeof g === 'string' ? CARA[g] : g)) {
      if (agora[nome] === v) continue; // o olho chega primeiro, a cabeça depois, o corpo por último
      const [d, em] = { cor: [0, 0.3], osso: [0.06, 0.16], cabeca: [0.1, 0.24], baixa: [0.16, 0.14], festa: [0, 0.12], risco: [0, 0.45] }[nome] || [0, 0.14], a = r3(Math.max(s + d, livre[nome] || 0)), b = r3(Math.min(a + em, m.dur));
      m.trilhas.push({ nome, de: agora[nome], para: v, a, b, reto: nome === 'cor', luz: true }); agora[nome] = v; livre[nome] = b;
    }
    m.depois = { ...m.depois, ...agora };
  });
  L.fim = { ...L.fim, ...agora }; return L;
};
/** A boca: com o balão na tela, sorri aberta e mexe enquanto o texto entra; sem balão, só fecha (`quieto`) quando ele pensa ou olha o desenho andar.
 * O que E diz do bicho, no formato de bicho.mjs. `cores` = a lista por que ele passa: 'verde', 'azul', 'laranja' ou 'meio' (cabeça laranja, cauda azul) */
export const corpo = (E, cores, quieto = false) => {
  const i = Math.floor(E.cor + 1e-9), p = E.cor - i, a = cores[i], b = cores[i + 1], pisca = p > 0 ? Math.sin(Math.PI * p) ** 2 : 0, f = (E.voz || 0) % 2, falando = f > 0 && f < 1;
  const pele = a === 'meio' ? { pele: 'laranja', nova: 'azul', meio: 1 - p } : p <= 0 ? { pele: a } : b === 'meio' ? { pele: a, nova: 'azul', meio: p } : { pele: a, nova: b, tinge: p };
  return { ...pele, fecha: a === 'meio' || b === 'meio' ? 0 : pisca, olhar: [E.ox, E.oy], longe: [E.lx, E.ly], osso: E.osso + 0.5 * E.festa, cabeca: mix(E.cabeca, -12, suave(lim(E.festa))), baixa: E.baixa, riso: E.festa >= 0.5 ? 1 : 0, boca: E.festa >= 0.5 ? 3 : falando ? [1, 2, 1, 2, 2, 1][Math.floor(f * 11) % 6] : f > 0 ? 1 : quieto ? 0 : 1 };
};

/* ---- O BALÃO ---- */
/** um traço só, com o rabinho aberto apontando para a boca. Já nasce do tamanho final e com a primeira palavra; (x, y) = o canto de cima, à direita da boca. `linhas` = duas listas de { t, cor, op } */
export const balao = (linhas, { x, y, boca, tam, abre = 1, ar = 9, lado = 14, salta = tam * 0.94 }) => {
  if (abre <= 0.02) return '';
  const w = Math.max(...linhas.map((l) => largura(l.map((p) => p.t).join(''), tam))), W = w + 2 * lado, H = 0.7 * tam + (linhas.length - 1) * salta + 0.2 * tam + 2 * ar, r = 17, P = (a, b) => `${n1(x + a)} ${n1(y + b)}`;
  const px = boca[0] + (x - boca[0]) * 0.34, py = mix(y + H * 0.62, boca[1], 0.72), d = `M${P(1, H * 0.74)}C${P(1.5, H - 4)} ${P(6, H)} ${P(r + 2, H + 0.4)}C${P(W * 0.4, H + 1.2)} ${P(W * 0.7, H - 0.4)} ${P(W - r, H)}C${P(W - 4, H - 0.4)} ${P(W + 0.4, H - 5)} ${P(W, H - r)}L${P(W - 0.6, r)}C${P(W - 0.8, 4)} ${P(W - 6, 0.2)} ${P(W - r, 0)}C${P(W * 0.66, -1)} ${P(W * 0.3, 0.8)} ${P(r, 0)}C${P(5, 0)} ${P(0, 5)} ${P(0, r)}L${P(0.4, H * 0.46)}Q${n1(mix(x, px, 0.45))} ${n1(y + H * 0.56)} ${n1(px)} ${n1(py)}Q${n1(mix(x, px, 0.35))} ${n1(mix(y + H * 0.74, py, 0.5) + 2)} ${P(1, H * 0.74)}`;
  let t = ''; linhas.forEach((l, i) => { let u = x + lado; l.forEach((p) => { const s = p.t.trimStart(), a = u + largura(p.t.slice(0, p.t.length - s.length), tam); u += largura(p.t, tam); if (p.op > 0 && s.trim()) t += `<text class="f-mao f-nota${p.cor ? ' t-' + p.cor : ''}" style="stroke:none;font-size:${n1(tam)}px${p.cor ? `;fill:var(--lv-${p.cor})` : ''}" x="${n1(a)}" y="${n1(y + ar + 0.7 * tam + i * salta)}">${s.trimEnd()}</text>`; }); });
  const s = `<path d="${d}" style="fill:var(--folha);stroke:var(--tinta);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round"/>` + t;
  return abre >= 1 ? s : `<g style="opacity:${abre.toFixed(2)}">${s}</g>`;
};
/** a fala do instante: as palavras já ditas, e quanto o balão está aberto. `M` = os momentos; o texto vem do roteiro ([sen:60] sai azul, [cos:90], laranja) */
export const falaDe = (M, E) => {
  const v = E.voz || 0, k = Math.floor(v / 2 + 1e-9), f = v - 2 * k, m = M[k]; if (f <= 0 || !m) return null;
  const partes = m.partes.filter((p) => p.t.trim()), todo = partes.filter((p) => p.com === 'voz').reduce((s, p) => s + letras(p.t), 0); let ja = 0;
  const linhas = partes.map((p) => {
    const dito = p.com === 'voz' ? lim(f) * todo : lim((E[p.com] || 0) * 1.4) * (ja + letras(p.t)), pal = [];
    for (const [, c, a, b] of p.t.trim().matchAll(/\[(sen|cos):([^\]]*)\]|([^\[]+)/g)) for (const s of (a || b).match(/\s*\S+|\s+$/g) || []) { pal.push({ t: s, cor: c, op: ja <= dito ? 1 : 0 }); if (p.com === 'voz' || E[p.com] > 0) ja += s.length; }
    if (p.com !== 'voz' && !(E[p.com] > 0)) pal.forEach((q) => { q.op = 0; });
    return pal;
  });
  return { linhas, abre: f <= 1 ? lim(f * 8 + 0.15) : lim(2 - f), k };
};

/* ---- O BOTE ---- */
/** segundos de cada parte: arma, dispara, gruda; a volta e a entrega dependem da distância, para o olho acompanhar o número */
const ARMA = 0.08, VAI = 0.1, TIRO = 1700, GRUDA = 0.07, PARA = 0.3, RECOLHE = 0.12, VEL = 300;
/** passo quase igual, macio nas pontas */
const passo = (p) => (p < 0.15 ? p * p / 0.3 : p > 0.85 ? 0.85 - (1 - p) ** 2 / 0.3 : p - 0.075) / 0.85;
const partes = (volta, leva) => [ARMA, Math.max(VAI, volta / TIRO), GRUDA, Math.max(0.2, volta / VEL), PARA, Math.max(0.24, leva / VEL), RECOLHE];
/** quanto dura o bote: `volta` = px da boca ao número; `leva` = px da boca ao lugar dele na conta */
export const dura = (volta, leva) => r3(partes(volta, leva).reduce((a, b) => a + b, 0));
/** a parte do bote em que ele já largou o número na conta */
export const largou = (volta, leva) => 1 - RECOLHE / dura(volta, leva);
/**
 * p de 0 a 1. `boca` = de onde sai; `de` = [x, y] da beirada ESQUERDA do número no desenho; `ate` = o alto dele na conta. A língua traz o número até a boca e o solta; dali ele desce sozinho para a conta, sem ela cruzar a pata. Devolve { ponta, sai, n } : a ponta da língua
 * (null = guardada), e, se ela leva o número, n = { x, y, q }, com o ponto em que ela o segura e q de 0 (letra do desenho) a 1 (parado na boca) a 2 (letra da conta)
 */
export const bote = (p, boca, de, ate, [volta, leva]) => {
  if (p <= 0 || p >= 1) return { ponta: null, n: null };
  const T = partes(volta, leva); let s = p * T.reduce((a, b) => a + b, 0), i = 0; while (i < 6 && s > T[i]) s -= T[i++];
  const u = lim(s / T[i]), e = passo(u), perto = [boca[0] + 13, boca[1] + 5], vai = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  if (i === 0) return { ponta: null, n: null };
  if (i === 1) return { ponta: vai(boca, de, passo(u)), n: null };
  if (i === 2) return { ponta: de, n: { x: de[0], y: de[1], q: 0 } };
  const a = i === 3 ? vai(de, perto, e) : i === 4 ? perto : i === 5 ? vai(perto, ate, e) : ate;
  if (i === 3) a[1] -= 11 * Math.sin(Math.PI * e); // sai por cima do original, sem tapá-lo
  return i === 6 ? { ponta: null, n: null } : { ponta: i < 5 ? a : u < 0.3 ? vai(perto, boca, u / 0.3) : null, n: { x: a[0], y: a[1], q: i === 3 ? e : i === 4 ? 1 : 1 + e } };
};
/** a língua, sempre reta e para a frente */
export const lingua = (boca, ponta) => (!ponta ? '' : `<path d="M${n1(boca[0] - 5)} ${n1(boca[1])}L${n1(ponta[0])} ${n1(ponta[1])}" style="fill:none;stroke:#3A2C24;stroke-width:4.6;stroke-linecap:round"/><path d="M${n1(boca[0] - 5)} ${n1(boca[1])}L${n1(ponta[0])} ${n1(ponta[1])}" style="fill:none;stroke:#EE8F93;stroke-width:3;stroke-linecap:round"/><path d="M${n1(ponta[0])} ${n1(ponta[1])}h.1" style="fill:none;stroke:#3A2C24;stroke-width:8;stroke-linecap:round"/><path d="M${n1(ponta[0])} ${n1(ponta[1])}h.1" style="fill:none;stroke:#EE8F93;stroke-width:6;stroke-linecap:round"/>`);
