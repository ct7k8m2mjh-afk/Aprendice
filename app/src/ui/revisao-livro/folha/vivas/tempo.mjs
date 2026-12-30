/**
 * O TEMPO DAS CENAS do livro de revisão: a figura da página em que a matemática acontece (app/src/ui/revisao-livro/folha/
 * FiguraCena.tsx). Quem escreve a cena dá só a frase, o que acende, o que se move e quanto dura cada movimento. Quando cada
 * momento começa, quanto espera, quando a frase troca e quanto a cena dura SAEM DA CONTA, com os números daqui.
 *   roteiro = {
 *     comeco: { tampa: 0, aTampa: 0, soma: 0 },             // todo valor que muda, com o valor do primeiro quadro
 *     momentos: [
 *       { fala: 'A tampa levanta.', luz: { aTampa: 1 }, move: { tampa: { ate: 90, em: 1.1 } } },
 *       { fala: ['As 6 faces', { com: 'soma', t: ' somam {total} cm².' }], luz: { aFaces: 1 }, move: { soma: { ate: 1, em: 0.5 } } },
 *     ],
 *   }
 * `fala`  uma frase, ou pedaços: `{ com: 'soma', t }` entra quando a trilha `soma` começa a andar (o lugar dele já fica
 *         guardado). `{total}` vira o valor de numeros().total. Vale **negrito**, [sen:azul] e [cos:terracota].
 * `luz`   acende com a frase, no segundo 0, em 0,25 s, e apaga sozinha quando o momento seguinte começa (a do último fica).
 * `sai`   ['nomes', 'conta']: o que deixa a tela no segundo 0 (0,25 s, volta ao valor do começo). O nome antigo sai antes de o novo entrar.
 * `move`  { ate: valor final, em: segundos, apos: atraso, depois: 'outra trilha', reto: true = ritmo constante }. O atraso
 *         conta de quando o movimento do momento começa (já depois da espera) ou, com `depois`, de quando a outra acaba.
 *         Uma lista [{…}, {…}] move a mesma trilha mais de uma vez: cada item sai quando o anterior acaba.
 *         `conta: true` = a trilha escreve uma conta: quem vem `depois` dela espera RESPIRO, e o fim do momento espera RESPIRO_FIM
 *         (um número no lugar do true = os segundos de respiro, para o termo que ainda não fecha a conta).
 *         `giro: true` = uma volta inteira, que pode durar até GIRO.
 *
 * O RITMO (dono, 29/12/2026: "Os movimentos quando nao te se introduz texto devem ser mais rapidos"; "deixar a conta sendo feita
 * mais devagar"; "não consigo acompanhar as contas"): o que só se move, sem frase nova nem conta, anda depressa, em até SOLTO; a
 * conta anda devagar e fica parada na tela, pronta, antes de qualquer outra coisa acontecer.
 */
export const LETRAS = 38, MOMENTOS = [4, 8], CENA = 50;
export const SOLTO = 0.8, GIRO = 1.8, RESPIRO = 1.6, RESPIRO_FIM = 2.2;
/** frase e luz entram em 0,25 s; a espera é letras ÷ 24 (de 0,6 a 1,3 s); no fim, 0,8 s parado; no mínimo letras ÷ 13 na tela */
export const ACENDE = 0.25, LER = 24, ESPERA = [0.6, 1.3], PARADA = 0.8, TELA = 13;
/** no arrasto, o tempo parado pesa um quarto; o passo do relógio por quadro nunca passa de 0,05 s */
export const ENCOLHE = 0.25, PASSO = 0.05;

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), r3 = (x) => Math.round(x * 1000) / 1000;
/** peça que muda de lugar: sai devagar e chega devagar */
export const suave = (p) => p * p * (3 - 2 * p);
/** a frase sem as marcas, como se lê */
export const limpa = (f) => f.replace(/\[(?:sen|cos|r|n):([^\]]*)\]/g, '$1').replace(/\*\*|\$/g, '');
/** número escrito como na folha: −4 · 0,5 · 1 250 */
export const br = (x) => { if (typeof x !== 'number') return String(x); const [i, d] = String(Math.round(Math.abs(x) * 1e6) / 1e6).split('.'); return (x < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+$)/g, i.length > 3 ? '\u2009' : '') + (d ? ',' + d : ''); };
export const espera = (letras) => Math.round(100 * lim(letras / LER, ...ESPERA)) / 100;

export function monta({ comeco, momentos }, numeros = {}) {
  const N = typeof numeros === 'function' ? numeros() : numeros, agora = { ...comeco }, M = [];
  const erro = (k, s) => { throw new Error(`momento ${k + 1}: ${s}`); };
  let ini = 0, acesas = [];
  momentos.forEach((m, k) => {
    const troca = (s) => s.replace(/\{([^{}]+)\}/g, (_, n) => (n in N ? br(N[n]) : erro(k, `{${n}} não está em numeros()`)));
    const falas = (Array.isArray(m.fala) ? m.fala : [m.fala]).map((p) => (typeof p === 'string' ? { t: troca(p) } : { com: p.com, t: troca(p.t) }));
    if (falas[0].com) erro(k, 'o primeiro pedaço da frase entra no segundo 0: não leva "com"');
    const antes = { ...agora }, trilhas = [], acaba = {}, folga = {};
    const poe = (nome, ate, a, b, op) => {
      if (!(nome in comeco)) erro(k, `"${nome}" não está no começo`);
      if (typeof ate !== 'number' || !(b > a)) erro(k, `"${nome}": falta o valor final ou a duração`);
      if (a < (acaba[nome] ?? 0) - 1e-9) erro(k, `"${nome}" sai antes de o movimento anterior dela acabar`);
      trilhas.push({ nome, de: agora[nome], para: ate, a: r3(a), b: r3(b), ...op }); agora[nome] = ate; acaba[nome] = b;
    };
    // a luz: a de antes apaga, a de agora acende (se a mesma peça continua na vez, ela não pisca)
    const luz = Array.isArray(m.luz) ? Object.fromEntries(m.luz.map((n) => [n, 1])) : m.luz || {};
    for (const n of acesas) if (!(n in luz) && agora[n] !== comeco[n]) poe(n, comeco[n], 0, ACENDE, { luz: true });
    for (const [n, v] of Object.entries(luz)) if (agora[n] !== v || !(n in comeco)) poe(n, v, 0, ACENDE, { luz: true });
    for (const n of m.sai || []) poe(n, comeco[n], 0, ACENDE, { luz: true });
    acesas = Object.keys(luz);
    // o movimento espera a leitura do que já está escrito
    const e = espera(limpa(falas.filter((p) => !p.com).map((p) => p.t).join('')).length);
    for (const [nome, v] of Object.entries(m.move || {})) {
      let de = e;
      for (const x of Array.isArray(v) ? v : [v]) {
        if (x.depois != null) { if (!(x.depois in acaba)) erro(k, `"${nome}" vem depois de "${x.depois}", que ainda não andou neste momento`); de = Math.max(e, acaba[x.depois] + (folga[x.depois] || 0)); }
        const a = de + (x.apos || 0), respiro = x.conta === true ? RESPIRO : x.conta || 0;
        if (!respiro && !falas.some((p) => p.com === nome) && x.em > (x.giro ? GIRO : SOLTO) + 1e-9) erro(k, `"${nome}" anda sem texto novo durante ${x.em} s: o que só se move leva até ${SOLTO} s (${GIRO} s com giro: true)`);
        poe(nome, x.ate, a, a + x.em, { reto: !!x.reto, ...(respiro ? { conta: respiro } : {}) }); folga[nome] = respiro; de = a + x.em + respiro;
      }
    }
    if (!trilhas.length) erro(k, 'frase sem nada que se mova ou acenda');
    const partes = falas.map((p) => { if (!p.com) return { t: p.t, a: 0 }; const x = trilhas.find((y) => y.nome === p.com && !y.luz); if (!x) erro(k, `o pedaço "${p.t}" entra com "${p.com}", que não anda neste momento`); return { t: p.t, a: x.a, com: p.com }; });
    const letras = (p) => limpa(p.t).length, fala = limpa(falas.map((p) => p.t).join('')).trim();
    const dur = Math.ceil(100 * Math.max(...trilhas.map((x) => x.b + (x.conta ? Math.max(PARADA, x.conta >= RESPIRO ? RESPIRO_FIM : x.conta) : PARADA)), fala.length / TELA, ...partes.map((p) => p.a + letras(p) / TELA)) - 1e-6) / 100;
    M.push({ k, fala, partes, espera: e, dur, ini: r3(ini), fim: r3(ini + dur), trilhas, antes, depois: { ...agora } });
    ini = r3(ini + dur);
  });
  const L = { M, dur: r3(ini), fim: { ...agora } };
  L.faixas = faixas(L); L.mao = L.faixas.reduce((s, f) => s + (f.t1 - f.t0) * f.p, 0);
  return L;
}
/** o momento do instante t: ini <= t < fim (o último guarda também o instante final) */
export const momentoEm = (L, t) => { let k = L.M.length - 1; while (k > 0 && t < L.M[k].ini) k--; return k; };
/** tudo o que se vê no instante t, função só de t: a frase, os pedaços dela com a opacidade e os valores do desenho */
export function estado(L, t) {
  t = lim(t, 0, L.dur);
  const k = momentoEm(L, t), m = L.M[k], s = t - m.ini, E = { ...m.antes };
  for (const x of m.trilhas) if (s > x.a) { const p = lim((s - x.a) / (x.b - x.a)); E[x.nome] = p >= 1 ? x.para : x.de + (x.para - x.de) * (x.reto ? p : suave(p)); }
  return { k, fala: m.fala, pedacos: m.partes.map((p) => ({ t: p.t, op: lim((s - p.a) / ACENDE) })), E };
}
/** ‹: quem está no meio volta ao começo do momento; quem está no começo vai ao anterior. ›: o começo do próximo (ou o fim) */
export const volta = (L, t) => { const k = momentoEm(L, t); return t - L.M[k].ini > PARADA || k === 0 ? L.M[k].ini : L.M[k - 1].ini; };
export const avanca = (L, t) => L.M[momentoEm(L, t)].fim;
/** o momento k com tudo no lugar, parado ("reduzir movimento") */
export const pronto = (L, k) => (k >= L.M.length - 1 ? L.dur : L.M[Math.max(0, k)].fim - 1e-6);
/** quem para no instante em que a frase ainda está acendendo fica com ela inteira */
export const assenta = (L, t) => { const m = L.M[momentoEm(L, t)]; return t < L.dur ? Math.max(t, m.ini + ACENDE) : t; };
/** onde há movimento (peso 1) e onde o desenho espera (peso 0,25) */
function faixas(L) {
  const o = [];
  for (const m of L.M) {
    const a = m.trilhas.filter((x) => !x.luz).map((x) => [m.ini + x.a, m.ini + x.b]).sort((p, q) => p[0] - q[0]); let t = m.ini;
    const poe = (ate, p) => { if (ate > t + 1e-9) { o.push({ t0: t, t1: ate, p }); t = ate; } };
    for (const [x, y] of a) { poe(x, ENCOLHE); poe(y, 1); }
    poe(m.fim, ENCOLHE);
  }
  return o;
}
/** O ARRASTO: saindo de t, a mão anda `d` da história (−1 a 1). As esperas e paradas passam quatro vezes mais depressa. */
export function arrasta(L, t, d) {
  let x = d * L.mao; for (const f of L.faixas) x += (lim(t, f.t0, f.t1) - f.t0) * f.p;
  if (x <= 0) return 0;
  for (const f of L.faixas) { const w = (f.t1 - f.t0) * f.p; if (x <= w) return f.t0 + x / f.p; x -= w; }
  return L.dur;
}
