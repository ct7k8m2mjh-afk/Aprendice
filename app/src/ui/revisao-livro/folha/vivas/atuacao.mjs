/**
 * O TEMPO E A ATUAÇÃO DO CAMALEÃO, sem desenho nenhum (separado em 31/12/2026: o corpo dele passa a ser o 3D do laboratório do mascote; dono: "O camaleao
 * no caderno precisa ser 3D igual o modelo original"). Este arquivo não importa nada: qualquer corpo, 2D ou 3D, usa o mesmo roteiro.
 *   fala(texto)    a fala som por som e palavra por palavra, em segundos (nomes dos sons em SONS)
 *   CARA, busca    para onde ele olha, a cabeça e o corpo em cada expressão
 *   atua(L, …)     põe isso na linha do tempo da cena
 *   vivo, aceno    o que ele faz sozinho (respira, pisca, balança) e o que a cabeça faz com cada palavra
 *   bote(p, …)     por onde a ponta da língua passa e quando larga o número
 *   momentos(L, …) a cena inteira em lista, em milésimos de segundo
 * O desenho 2D (formas da boca, balão, língua) está em conversa.mjs.
 */
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, r3 = (x) => Math.round(x * 1000) / 1000, suave = (p) => p * p * (3 - 2 * p);
/** os sons que a boca faz: vogais, M (m, b, p: lábios fechados), F (f, v: o lábio de baixo encosta no de cima), L (l, n, t, d: a língua sobe), S (s, z, ch, j) e fecha (entre palavras) */
export const SONS = ['A', 'E', 'I', 'O', 'U', 'M', 'F', 'L', 'S', 'fecha'];
/** segundos: fechar o balão, e em que instante do momento a fala começa */
export const FECHA = 0.15, COMECA = 0.25;
const letras = (s) => s.replace(/\[(?:sen|cos):([^\]]*)\]/g, '$1').trim().length;

/* ---- DO TEXTO PARA OS SONS ---- */
/** o número como se diz: 150 → cento e cinquenta; `fem` = duas, uma */
const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'], DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
export const porExtenso = (n, fem = false) => {
  const e = (a, b) => (b ? `${a} e ${porExtenso(b, fem)}` : a);
  if (n >= 1000) { const m = Math.floor(n / 1000), k = n % 1000; return `${m > 1 ? porExtenso(m, fem) + ' ' : ''}mil${k ? (k < 100 || k % 100 === 0 ? ' e ' : ' ') + porExtenso(k, fem) : ''}`; }
  if (n >= 100) return n === 100 ? 'cem' : e(CT[Math.floor(n / 100)], n % 100);
  return n >= 20 ? e(DZ[Math.floor(n / 10)], n % 10) : fem && n === 1 ? 'uma' : fem && n === 2 ? 'duas' : UN[n];
};
/** o que se diz de uma palavra escrita: números, unidades e letras soltas */
const DITO = { km: 'quilômetros', 'km/h': 'quilômetros por hora', h: 'horas', t: 'tê', x: 'xis', y: 'ípsilon', cm: 'centímetros', m: 'metros', kg: 'quilos', '+': 'mais', '=': 'é igual a', '−': 'menos', '·': 'vezes' };
const dita = (p, prox = '') => {
  const s = p.toLowerCase().replace(/[.,?!;…"“”()]+$/g, '').replace(/^["“(]+/, ''), n = /^(\d[\d\u2009]*)(?:,(\d+))?(.*)$/.exec(s);
  if (n) return porExtenso(+n[1].replace(/\D/g, ''), /^(horas?|vezes|faces|partes)/.test(prox.toLowerCase())) + (n[2] ? ' vírgula ' + porExtenso(+n[2]) : '') + (n[3] ? ' ' + (DITO[n[3]] || n[3]) : '');
  return DITO[s] || s;
};
const LETRA = { a: 'A', á: 'A', â: 'A', ã: 'A', à: 'A', e: 'E', é: 'E', ê: 'E', i: 'I', í: 'I', y: 'I', o: 'O', ó: 'O', ô: 'O', õ: 'O', u: 'U', ú: 'U', w: 'U', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', l: 'L', n: 'L', t: 'L', d: 'L', s: 'S', z: 'S', ç: 'S', x: 'S', j: 'S' }, VOGAL = /[aáâãàeéêiíyoóôõuú]/;
/** quanto cada som dura, em relação a uma vogal */
const PESO = { A: 1, E: 0.95, I: 0.85, O: 1, U: 0.85, M: 0.6, F: 0.55, L: 0.45, S: 0.5 }, VAO = 0.55, VIRGULA = 1.6, SOM = 0.093;
/** os sons de uma palavra, na ordem, com quantas sílabas ela tem */
export const sons = (p) => {
  const s = p.replace(/[^a-záâãàéêíóôõúüç]/g, '').replace(/ch|sh/g, 'x').replace(/lh/g, 'li').replace(/nh/g, 'ni').replace(/qu(?=[eéêií])|gu(?=[eéêií])/g, 'k').replace(/c(?=[eéêií])/g, 's').replace(/g(?=[eéêií])/g, 'j').replace(/rr/g, 'r').replace(/ss|sc(?=[ei])/g, 's'), o = [];
  [...s].forEach((q, i) => {
    let f = LETRA[q]; const fim = i === s.length - 1 || (i === s.length - 2 && s.endsWith('s')), ant = s[i - 1] || '';
    if (q === 'm' && (i === s.length - 1)) f = null; // "em", "um": a boca não fecha
    if (q === 'n' && i < s.length - 1 && !VOGAL.test(s[i + 1])) f = null; // nasal: quem fala é a vogal
    if (i > 0 && fim && q === 'o' && !VOGAL.test(ant)) f = 'U'; if (i > 0 && fim && q === 'e' && !VOGAL.test(ant)) f = 'I'; // tempo → tempu, grande → grandi
    if (f && o.at(-1)?.f !== f) { const vogal = VOGAL.test(q), cola = vogal && VOGAL.test(ant) && /[iuoe]/.test(q); o.push({ f, d: PESO[f] * (cola ? 0.7 : 1), nova: vogal && !cola }); }
    else if (VOGAL.test(q) && !VOGAL.test(ant) && o.length) o.push({ f, d: PESO[f], nova: true });
  });
  if (o.length && !o.some((x) => x.nova)) o.at(-1).nova = true;
  return o;
};
const ditas = new Map();
/** a fala inteira, som por som: { dur: segundos, sons: [{ f, a, b }], pal: [{ t, a, b, silabas, num }], silabas, pergunta } — tempos em segundos */
export const fala = (texto) => {
  if (ditas.has(texto)) return ditas.get(texto);
  const T = texto.replace(/\[(?:sen|cos):([^\]]*)\]/g, '$1').trim().split(/\s+/), S = [], pal = []; let t = 0;
  T.forEach((p, i) => {
    const a = t, W = dita(p, T[i + 1]).split(' '); let silabas = 0;
    W.forEach((w, j) => { const x = sons(w); x.forEach((q, k) => { const d = q.d * SOM * (k === x.length - 1 ? 1.15 : 1); S.push({ f: q.f, a: t, b: t + d, w: i }); t += d; if (q.nova) silabas++; }); if (j < W.length - 1) { S.push({ f: 'fecha', a: t, b: t + 0.4 * SOM, w: i }); t += 0.4 * SOM; } });
    pal.push({ t: p, a, b: t, silabas, num: /\d/.test(p) });
    if (i < T.length - 1) { const d = (/[,.;!?]$/.test(p) ? VIRGULA : VAO) * SOM; S.push({ f: 'fecha', a: t, b: t + d, w: -1 }); t += d; }
  });
  const o = { dur: r3(t), sons: S, pal, silabas: pal.reduce((s, p) => s + p.silabas, 0), pergunta: /\?\s*$/.test(texto) }; ditas.set(texto, o); return o;
};
/* ---- A LINHA DO TEMPO ---- */
/** segundos para dizer a fala */
export const falando = (s) => fala(s).dur;
/** o tempo que a fala fica na tela depois de dita */
export const leitura = (s, escreve = falando(s)) => r3(Math.max(0.6, letras(s) / 13 + 0.2 - escreve));
/** as duas linhas da fala, para o roteiro. O 1.º pedaço vai vazio: a fala entra quando ele a diz (trilha `voz`), não quando o momento começa */
export const diz = (um, dois, com = 'voz') => ['', { com: 'voz', t: um }, { com, t: ' ' + dois }];
/** a trilha `voz` no momento k (0, 1, …): ímpar = balão aberto. `antes` = a fala do momento anterior ainda está aberta; `depois` = ela espera outra trilha */
export const voz = (k, s, { antes = false, depois, apos = 0, fecha = true, fica = 0, em = falando(s) } = {}) => [...(antes ? [{ ate: 2 * k, em: FECHA }] : []), { ate: 2 * k + 1, em, reto: true, apos: antes ? 0.1 : apos, conta: leitura(s, em) + fica, ...(depois ? { depois } : {}) }, ...(fecha ? [{ ate: 2 * k + 2, em: FECHA }] : [])];
/** a fala que não espera nada sai logo no começo do momento */
const adianta = (m) => {
  const V = m.trilhas.filter((x) => x.nome === 'voz'); if (!V.length) return;
  const fechando = V[0].para % 2 === 0, fala = V.find((x) => x.para % 2 === 1), solta = m.trilhas.every((x) => x === fala || V.includes(x) || x.luz || x.a >= fala.a - 1e-9);
  const d = solta ? fala.a - COMECA : 0;
  V.forEach((x) => { const q = fechando && x === V[0] ? x.a : d; x.a = r3(x.a - q); x.b = r3(x.b - q); x.luz = true; });
  m.partes.forEach((p) => { if (p.com === 'voz') p.a = fala.a; });
};
/** começo de tudo o que é dele: cor (índice da lista de cores), olhos, sobrancelha, cabeça, corpo baixo e alegria */
const NELE = { cor: 0, ox: 0, oy: 0, lx: 0, ly: 0, osso: 1.6, cabeca: 0, baixa: 0, festa: 0, risco: 0, vira: 1, recuo: 0, pulo: 0, vida: 0 };
/** as expressões, prontas. `aluno` olha para quem assiste: é a de quem fala. As outras olham para o desenho */
export const CARA = {
  aluno: { ox: 0, oy: 0, lx: 0, ly: 0, osso: 1.6, cabeca: 0, baixa: 0, vira: 1 },
  pensa: { ox: 0.3, oy: -1, lx: 0.3, ly: -1, osso: -0.6, cabeca: -7, baixa: 0, vira: 1 },
  explica: { ox: 0.45, oy: 1, lx: 0.4, ly: 1, osso: 0.6, cabeca: 11, baixa: 0, vira: 0 },
  mira: { ox: 0.7, oy: 0.8, lx: 0.6, ly: 0.8, osso: 1, cabeca: 8, baixa: 3, vira: 0 },
};
/** o bote inteiro, para a cena não repetir: vira para o número, recua, avança e volta. `x` = a trilha da língua */
export const busca = (x) => [['mira', x.a - 0.28], [{ recuo: 1 }, x.a - 0.24], [{ recuo: -0.7 }, x.a + 0.05], [{ recuo: 0 }, x.a + 0.45]];
/** acrescenta à linha do tempo a atuação: `gestos(t, k)` = [[nome da cara ou { valores }, segundo], …]; `t(nome)` acha uma trilha do momento */
export const atua = (L, gestos) => {
  const agora = { ...NELE };
  L.M.forEach((m, k) => {
    adianta(m); m.antes = { ...m.antes, ...agora };
    const livre = {}, t = (nome, n = 0) => m.trilhas.filter((x) => x.nome === nome)[n];
    for (const [g, s] of gestos(t, k).sort((a, b) => a[1] - b[1])) for (const [nome, v] of Object.entries(typeof g === 'string' ? CARA[g] : g)) {
      if (agora[nome] === v) continue; // o olho chega primeiro, a cabeça depois, o corpo por último
      const [d, em] = { cor: [0, 0.3], osso: [0.06, 0.16], cabeca: [0.1, 0.24], baixa: [0.16, 0.14], festa: [0, 0.12], risco: [0, 0.45], vira: [0.05, 0.2], recuo: [0, 0.16], pulo: [0, 1.1] }[nome] || [0, 0.14], a = r3(Math.max(s + d, livre[nome] || 0)), b = r3(Math.min(a + em, m.dur));
      m.trilhas.push({ nome, de: agora[nome], para: v, a, b, reto: nome === 'cor' || nome === 'pulo', luz: true }); agora[nome] = v; livre[nome] = b;
    }
    m.trilhas.push({ nome: 'vida', de: m.ini, para: m.fim, a: 0, b: m.dur, reto: true, luz: true }); agora.vida = m.fim;
    m.depois = { ...m.depois, ...agora };
  });
  L.fim = { ...L.fim, ...agora }; return L;
};
/** as piscadas da cena inteira: de 2 a 4 s entre uma e outra, às vezes duas seguidas */
const PISCA = (() => { const o = []; let t = 1.7, i = 0; while (t < 90) { o.push(t); if (i % 4 === 2) o.push(t + 0.26); t += 2.1 + ((i * 7) % 5) * 0.43; i++; } return o; })();
export const sobe = (x, a, b, c) => suave(lim((x - a) / b)) * (1 - suave(lim((x - a - b) / c)));
/** o que o corpo faz sozinho no segundo v: respira, balança a cauda, troca o peso, pisca */
export const vivo = (v, M) => ({ sopro: Math.sin(v * 2.1), cauda: 3 + 5.2 * Math.sin(v * 2.35) + 2.6 * Math.sin(v * 3.9 + 1), dx: 1.5 * Math.sin(v * 1.45), cabeca: 0.9 * Math.sin(v * 1.9 + 0.6), pisca: M.some((m) => Math.abs(v - m.fim) < 0.1) ? 0 : Math.max(0, ...PISCA.filter((p) => !M.some((m) => Math.abs(p - m.fim) < 0.2 || m.trilhas.some((x) => x.nome === 'vira' && Math.abs(p - m.ini - x.a) < 0.9))).map((p) => (Math.abs(v - p) < 0.085 ? Math.cos((v - p) / 0.085 * Math.PI / 2) : 0))) });
/** as palavras em que ele acena: as que têm número; sem número, a mais comprida */
export const acenadas = (F) => { const N = F.pal.filter((p) => p.num); return N.length ? N : [F.pal.reduce((x, y) => (y.silabas > x.silabas ? y : x))]; };
/** o que a cabeça faz com a fala: acena na palavra com número (sem número, na mais comprida) e inclina na pergunta. Graus */
export const aceno = (F, s) => {
  let g = 0;
  for (const p of acenadas(F)) g += -2.5 * sobe(s, p.a - 0.16, 0.1, 0.12) + 7.5 * sobe(s, p.a - 0.02, 0.13, 0.3);
  return g - (F.pergunta ? 8 * suave(lim((s - F.dur * 0.45) / 0.35)) : 3.5 * sobe(s, F.dur * 0.3, 0.3, 0.5));
};
/** a fala que ele está dizendo: { F, s: segundo da fala, solta: 1 com o balão aberto, 0 fechado } */
export const noBalao = (M, E) => {
  const v = E.voz || 0, k = Math.floor(v / 2 + 1e-9), f = v - 2 * k, m = M[k], ultima = k === M.length - 1; if (f <= 0 || !m) return null;
  const junta = (com) => fala(m.partes.filter((p) => p.t.trim() && (p.com === 'voz') === com).map((p) => p.t.trim()).join(' ')), outra = m.partes.find((p) => p.t.trim() && p.com !== 'voz');
  if (outra && E[outra.com] > 0) { const F = junta(false); return { F, s: E[outra.com] * F.dur + (E[outra.com] >= 1 ? 1 : 0), solta: lim(2 - f), ultima }; }
  const F = junta(true); return { F, s: f < 1 ? f * F.dur : F.dur + 1, solta: lim(2 - f), ultima };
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

/* ---- A CENA EM LISTA ---- */
const ms = (s) => Math.round(s * 1000), JEITO = ['ox', 'oy', 'lx', 'ly', 'vira', 'cabeca', 'osso', 'baixa', 'recuo', 'pulo', 'festa'];
/**
 * A linha do tempo L em dados puros, em milésimos desde o começo da cena. `cores` = as cores por que ele passa; `lugar` = [[trilha, de, para], …], o km do
 * focinho; `botes` = { trilha: { numero, voo: [px da boca ao número, px da boca à conta] } }. Cada momento:
 *   fala    { texto, pergunta, silabas, ini, fim, palavras: [{ t, ini, fim, silabas, num }], sons: [{ som, ini, fim }], acenos: [{ palavra, em }] }; `em` = o ponto mais baixo do aceno
 *   aluno   [[ini, fim], …]: quando os dois olhos e a cabeça estão no aluno
 *   gestos  [{ que, ini, fim, de, para }]: ox, oy (olho de cá) e lx, ly (olho de lá), de -1 a 1, 0 = no aluno; vira 0 de lado, 1 de frente; cabeca em graus;
 *           osso = sobrancelha; baixa = corpo baixo, px; recuo 1 recua, -0.7 avança; pulo: cada inteiro é um pulo; festa 1 = alegria
 *   cor     [{ ini, fim, de, para }]
 *   anda    [{ ini, fim, de, para }], em km
 *   lingua  [{ numero, ini, dispara, gruda, puxa, naBoca, leva, solta, fim }]: `solta` = o número já está na conta
 */
export const momentos = (L, { cores, lugar = [], botes = {} }) => L.M.map((m, k) => {
  const T = m.trilhas.filter((x) => x.b > x.a), quando = (x) => ({ ini: ms(m.ini + x.a), fim: ms(m.ini + x.b) }), da = (nome) => T.filter((x) => x.nome === nome), P = { palavras: [], sons: [], acenos: [] };
  let pergunta = false, silabas = 0;
  for (const com of new Set(m.partes.filter((p) => p.t.trim()).map((p) => p.com))) {
    const F = fala(m.partes.filter((p) => p.t.trim() && p.com === com).map((p) => p.t.trim()).join(' ')), x = da(com).find((q) => com !== 'voz' || q.para % 2 === 1), em = (s) => ms(m.ini + x.a + s / F.dur * (x.b - x.a));
    pergunta ||= F.pergunta; silabas += F.silabas;
    P.palavras.push(...F.pal.map((p) => ({ t: p.t, ini: em(p.a), fim: em(p.b), silabas: p.silabas, num: p.num }))); P.sons.push(...F.sons.map((q) => ({ som: q.f, ini: em(q.a), fim: em(q.b) }))); P.acenos.push(...acenadas(F).map((p) => ({ palavra: p.t, em: em(p.a + 0.11) })));
  }
  // no aluno: os quatro valores do olhar em 0 e a cabeça de frente; muda só no começo ou no fim de um gesto
  const G = ['ox', 'oy', 'lx', 'ly', 'vira'], corte = [...new Set([0, m.dur, ...G.flatMap((g) => da(g).flatMap((x) => [x.a, x.b]))])].sort((a, b) => a - b), aluno = [];
  const vale = (g, s) => { const x = da(g).filter((q) => q.a <= s).at(-1); return !x ? m.antes[g] : s < x.b ? NaN : x.para; };
  corte.slice(1).forEach((b, i) => { const a = corte[i], s = (a + b) / 2; if (G.every((g) => vale(g, s) === (g === 'vira' ? 1 : 0))) { if (aluno.at(-1)?.[1] === ms(m.ini + a)) aluno.at(-1)[1] = ms(m.ini + b); else aluno.push([ms(m.ini + a), ms(m.ini + b)]); } });
  return {
    momento: k + 1, ini: ms(m.ini), fim: ms(m.fim), fala: { texto: m.fala, pergunta, silabas, ini: P.sons[0].ini, fim: P.sons.at(-1).fim, ...P }, aluno,
    gestos: JEITO.flatMap((g) => da(g).map((x) => ({ que: g, ...quando(x), de: x.de, para: x.para }))).sort((a, b) => a.ini - b.ini), cor: da('cor').map((x) => ({ ...quando(x), de: cores[x.de], para: cores[x.para] })),
    anda: lugar.flatMap(([nome, de, para]) => da(nome).map((x) => ({ ...quando(x), de, para }))),
    lingua: Object.entries(botes).flatMap(([nome, { numero, voo }]) => da(nome).map((x) => { let s = m.ini + x.a; const [arma, vai, gruda, puxa, para, leva] = partes(...voo).map((d) => ms(s += d)); return { numero, ...quando(x), dispara: arma, gruda: vai, puxa: gruda, naBoca: puxa, leva: para, solta: leva }; })),
  };
});
