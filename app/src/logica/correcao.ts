/**
 * Correção local de respostas escritas (flashcards e frases para completar), sem IA.
 * Portada do protótipo (app-atual/design/materia.js, versão de 01/11) sem mudar o comportamento:
 * compara números pelo VALOR (sinal, fração, vírgula decimal, milhar, %, π, potência, raiz, notação científica),
 * tolera plural e um erro de digitação no meio da palavra, e detecta inversão de sentido ("de A para B").
 * Antes dela vem a grafia (grafia.ts, dono 16/12/2026): resposta certa com acento, hífen ou letra errada conta como certa,
 * com aviso; resposta aparentada (campo quase do cartão) vale "Foi quase"; a palavra digitada que é outro termo da
 * matéria (sulfito por sulfato, mitose por meiose) dá "errado".
 * Tolerar grafia, nunca palavra diferente (revisão dos 559 cartões, 22/12/2026): a palavra que só diz a categoria ("lei",
 * "ciclo") e a que já está na pergunta não aproximam da resposta; "não" e "menos" soltos não são resposta; fórmula é
 * comparada inteira; "é ..." e "o nome é ..." na frente não atrapalham.
 * No cartão de resposta curta (uma palavra, palavra composta ou número com unidade) o comentário é só o veredito
 * ("Você acertou.", "Foi quase.", "Você errou.") ou o aviso da grafia: a tela mostra o veredito em cima da resposta certa,
 * sem explicação (dono, 16/12/2026).
 */
import type { Completar, Flashcard } from '../dados/tipos';
import { comparaGrafia, criaVocab, materiaDoVocab, mesmaPalavra, noVocab, outrosTermos, sufixoTrocado, type Grafia, type Vocab } from './grafia';
import { antonimos, NEGACOES, OPOSTO, PARES } from './prefixos';
import { fimMuda, MATERIAS_COM_IRMAS } from './palavrasIrmas';

/** prefixos de sentido oposto: a lista mora em prefixos.ts e continua exportada daqui */
export { NEGACOES, OPOSTO, PARES };

export type Veredito = 'certo' | 'quase' | 'errado';
/** grafia: a resposta conta como certa, mas foi escrita com acento, hífen ou letra errada (o que marcar num tom da matéria; logica/corCartao.ts, letraDe) */
export interface Correcao { veredito: Veredito; faltou: string[]; comentario: string; grafia?: Grafia }

interface Num { v: number; pc: boolean; pi: boolean; dec: number }

const STOP: Record<string, 1> = {};
('de do da dos das o os as um uma uns umas e ou que se em no na nos nas num numa para pra por pelo pela pelos pelas com sem ao aos ' +
  'a é eh igual ser sao sua seu suas seus isso esse essa este esta ele ela eles elas lhe muito como quando onde qual quais ja tambem so entao porque pois logo ha tem')
  .split(' ').forEach((w) => { STOP[w] = 1; });
/** sinais de relação: o "igual" que vem deles ("x = 2") não pesa na resposta-modelo */
const RELACAO = /[=≠≥≤<>]/;
const NUMS: Record<string, string> = { zero: '0', um: '1', uma: '1', dois: '2', duas: '2', tres: '3', quatro: '4', cinco: '5', seis: '6', sete: '7', oito: '8', nove: '9', dez: '10', metade: '1 2', dobro: '2' };

export function nums(s: string): Num[] {
  let t = ' ' + String(s || '').replace(/[º°]/g, ' ').replace(/−|–/g, '-').replace(/\bmenos\s+(?=\d)/gi, '-') + ' ';
  // milhar com ponto, um ou vários ("1.000", "3.600.000"; "0.001" continua decimal), e com espaço ("10 000": só espaço
  // seguido de exatamente 3 dígitos, depois de um número de até 3 dígitos que não começa por 0; "10 20" continua dois números)
  t = t.replace(/(^|[^\d])(\d+)((?:\.\d{3})+)(?!\d)/g, (m, p: string, a: string, g: string) => (/^0+$/.test(a) ? m : p + a + g.replace(/\./g, '')))
    .replace(/(^|[^\d.,])([1-9]\d{0,2})((?:[   ]\d{3})+)(?!\d)/g, (_m, p: string, a: string, g: string) => p + a + g.replace(/\D/g, ''))
    .replace(/(\d),(\d)/g, '$1.$2');
  // π como valor (conferência dos cartões de uma palavra, 16/12/2026): "π/2", "3π/4" viram um número com π; o π sozinho
  // ("4 − π") vale 1π, com o sinal da frente. Antes o π sem número na frente se perdia e "4 − π" passava por "4%".
  const CALCPI: number[] = [];
  t = t.replace(/(\d+(?:\.\d+)?)?\s*(?:π|(?<![a-z])pi(?![a-z]))\s*\/\s*(\d+(?:\.\d+)?)(?![\d.])/gi, (m, a: string | undefined, d: string) => {
    const dv = parseFloat(d);
    return dv ? ' @' + (CALCPI.push((a ? parseFloat(a) : 1) / dv) - 1) + '@ ' : m;
  }).replace(/([-+]?)\s*(?<![\d.]\s*)(π|(?<![a-z])pi(?![a-z]))/gi, (_m, sg: string, p: string) => ' ' + sg + '1' + p);
  const CALC: number[] = [];
  const SUPM: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  t = t.replace(/(\d+(?:[.,]\d+)?)\s*[x×·*.]\s*10\s*(?:\^\s*(-?\d+)|([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))/g, (_m, a: string, e1?: string, e2?: string) => {
    const e = e1 != null ? e1 : (e2 || '').split('').map((ch) => SUPM[ch]).join('');
    return ' #' + (CALC.push(parseFloat(a.replace(',', '.')) * Math.pow(10, parseInt(e, 10))) - 1) + '# ';
  });
  const SUP: Record<string, number> = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  t = t.replace(/(\d+(?:\.\d+)?)\s*(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, a: string, ng: string, e: string) => {
    let n = 0; for (let i = 0; i < e.length; i++) n = n * 10 + SUP[e[i]]; if (ng) n = -n;
    return ' #' + (CALC.push(Math.pow(parseFloat(a), n)) - 1) + '# ';
  }).replace(/(\d+(?:\.\d+)?)\s*\^\s*(-?\d+)/g, (_m, a: string, e: string) => ' #' + (CALC.push(Math.pow(parseFloat(a), parseInt(e, 10))) - 1) + '# ');
  t = t.replace(/\s*\braiz\s*(?:quadrada\s*)?(?:de\s*)?(?=\d)/gi, '√').replace(/(\d)raiz\s*(?:de\s*)?(?=\d)/gi, '$1√');
  t = t.replace(/(\d+(?:\.\d+)?)?\s*√\s*\(?\s*(\d+(?:\.\d+)?)\s*\)?/g, (_m, a: string | undefined, b: string) => ' ' + ((a ? parseFloat(a) : 1) * Math.sqrt(parseFloat(b))).toFixed(9) + 'R ');
  const out: Num[] = [];
  t = t.replace(/(-?)\s*#(\d+)#/g, (_m, sg: string, k: string) => { out.push({ v: (sg ? -1 : 1) * CALC[+k], pc: false, pi: false, dec: 99 }); return ' '; })
    .replace(/(-?)\s*@(\d+)@/g, (_m, sg: string, k: string) => { out.push({ v: (sg ? -1 : 1) * CALCPI[+k], pc: false, pi: true, dec: 99 }); return ' '; });
  const re = /([^\w.]|[a-z)\]])(\s*)([-+]?)\s*(\d+(?:\.\d+)?)(R)?(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:\s*(%|pi\b|π))?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const colado = /[a-z)\]]/i.test(m[1]) && !m[2];
    if (colado && !m[3]) continue; // dígito colado em letra (Na2SO4, CH3): índice, não número
    let v = parseFloat(m[4]);
    if (m[6]) { const d = parseFloat(m[6]); if (!d) continue; v = v / d; }
    const bin = /[a-z)\]]/i.test(m[1]);
    if (m[3] === '-') v = -v;
    if (bin && m[3] === '+') v = Math.abs(v);
    const suf = (m[7] || '').toLowerCase();
    out.push({ v, pc: suf === '%', pi: suf === 'pi' || suf === 'π', dec: m[5] ? 99 : (m[4].split('.')[1] || '').length });
    re.lastIndex = m.index + m[0].length;
  }
  return out;
}

export function mesmoNum(a: Num, b: Num): boolean {
  if (a.pi !== b.pi) return false;
  const eq = (x: number, y: number) => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x));
  const dA = a.dec == null ? 99 : a.dec, dB = b.dec == null ? 99 : b.dec;
  if (a.pc === b.pc && Math.min(dA, dB) >= 1 && Math.min(dA, dB) <= 3 && Math.max(dA, dB) >= 5) {
    const r = Math.min(dA, dB);
    if (Math.abs(a.v - b.v) <= 0.5 * Math.pow(10, -r) + 1e-9) return true;
  }
  if (a.pc === b.pc) return eq(a.v, b.v);
  const p = a.pc ? a : b, q = a.pc ? b : a; // 25% = 0,25 = 25
  return eq(p.v / 100, q.v) || eq(p.v, q.v);
}

const contemNums = (alvo: Num[], resp: Num[]) => alvo.every((x) => resp.some((y) => mesmoNum(x, y)));

/** fórmula química sem índice subscrito nem marcas de escrita ("H₂SO₄", "H_2SO_4" → "H2SO4"), em maiúsculas */
function formulaLimpa(t: string): string {
  return t.trim().replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/[_{}^\s]/g, '').toUpperCase();
}
/** A resposta é o fim de uma fórmula aceita, faltando o começo: "SO4" para "H2SO4" (o ânion sem o hidrogênio), "HCO3"
 *  para "NaHCO3". Só vale para forma aceita que é fórmula com índice (tem número e só símbolos de elemento), com pelo
 *  menos 3 caracteres digitados e metade da fórmula, começando num símbolo de elemento. O começo da fórmula não entra
 *  ("H2S" para "H2SO4" é outro ácido), nem outra fórmula inteira ("H2SO3"). */
export function formulaPelaMetade(resp: string, formas: string[]): boolean {
  const r = formulaLimpa(resp);
  if (r.length < 3 || !/^[A-Z0-9()]+$/.test(r) || !/[A-Z]/.test(r)) return false;
  return formas.some((f) => {
    const cru = f.trim().replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/[_{}^\s]/g, '');
    if (!/\d/.test(cru) || !/^(?:[A-Z][a-z]?\d*|[()]\d*)+$/.test(cru)) return false;
    const x = cru.toUpperCase(), i = x.length - r.length;
    return i > 0 && r.length * 2 >= x.length && x.endsWith(r) && /[A-Z(]/.test(cru[i]);
  });
}

/** Fórmula química com índice ou ligação ("H₂SO₄", "CH₂=CH₂", "CH₃COO−Na⁺"), numa escrita só: sem índice subscrito, espaço,
 *  marca de escrita nem o traço de ligação simples (CH₃–OH = CH₃OH), em maiúsculas; null se a forma não é fórmula. */
const SOBRESCRITO: Record<string, string> = { '⁺': '+', '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
function formulaCrua(t: string): string {
  return String(t || '').trim().replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/ₙ/g, 'n').replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => SOBRESCRITO[d])
    .replace(/[‐‑–—−]/g, '-').replace(/[_{}^\s]/g, '');
}
const mesmaFormula = (x: string) => x.replace(/-(?=[A-Z([])/gi, '').toUpperCase();
export function ehFormula(t: string): boolean {
  const cru = formulaCrua(t);
  return /[A-Z]/.test(cru) && /\d|[-=≡]/.test(cru) && /^(?:[A-Z][a-z]?\d*|[()[\]]\d*|[-=≡+·])+n?$/.test(cru);
}

export function norm(s: string): string {
  s = String(s || '').replace(/[º°]/g, ' graus ').replace(/π/g, ' pi ').replace(/√/g, ' raiz ').replace(/(^|[\s([])-(?=[\dπ√(])/g, '$1 menos ');
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/≠/g, ' diferente ').replace(/≥|>=/g, ' maior igual ').replace(/≤|<=/g, ' menor igual ').replace(/>/g, ' maior ').replace(/</g, ' menor ')
    .replace(/=/g, ' igual ').replace(/−|\s-\s/g, ' menos ').replace(/[·×*]/g, ' vezes ').replace(/\+/g, ' mais ').replace(/\^/g, ' elevado ').replace(/\//g, ' sobre ').replace(/→/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/** comIgual: a palavra "igual" pesa (cartão em que ela é resposta, "fica igual"; 16/12/2026). true: só o "igual" escrito
 *  (na resposta-modelo, o "igual" de um sinal, "x = 2", não pesa); 'sempre': também o do sinal (na resposta do aluno, onde
 *  "Q cedido = Q recebido" diz o mesmo que "calor cedido igual ao recebido"). Fora desses cartões continua palavra vazia,
 *  como no protótipo. */
function toks(s: string, guardaLetra?: boolean, comIgual?: boolean | 'sempre'): string[] {
  const l = norm(s).split(' ').filter(Boolean).map((w) => NUMS[w] || w).join(' ').split(' ');
  const igual = comIgual === 'sempre' || (!!comIgual && !RELACAO.test(s));
  const f = l.filter((w) => !STOP[w] || (guardaLetra && w.length === 1) || (igual && w === 'igual'));
  return f.length ? f : l.filter(Boolean);
}

export function lev1(a: string, b: string): boolean {
  if (a[0] !== b[0] || a.slice(-3) !== b.slice(-3)) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, dif = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++dif > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return dif + (a.length - i) + (b.length - j) <= 1;
}

function prefixoOposto(w: string, k: string) { return PARES.some(([a, b]) => (w.startsWith(a) && k.startsWith(b) && w.slice(a.length) === k.slice(b.length)) || (w.startsWith(b) && k.startsWith(a) && w.slice(b.length) === k.slice(a.length))); }
export function oposto(w: string, k: string) { const m1 = OPOSTO.exec(w), m2 = OPOSTO.exec(k); return !!((m1 && m1[2] === k) || (m2 && m2[2] === w)) || prefixoOposto(w, k); }
const NEGA = /^(nao|nunca|nem|jamais|sem)$/;
/** Palavras da resposta que vêm logo depois de uma negação ("não é hipotônico", "nunca entra"): até 2 palavras adiante. */
function negadas(s: string): Set<string> {
  const w = norm(s).split(' ').filter(Boolean), out = new Set<string>();
  w.forEach((x, i) => { if (NEGA.test(x)) for (let j = i + 1; j <= i + 3 && j < w.length; j++) if (w[j].length >= 4) out.add(w[j]); });
  return out;
}
const QUEBRA = /^(mas|porem|e|pois|porque|entao|logo)$/;
/** Como negadas, mas a negação vale só dentro da oração: "aumenta, não fica igual" nega "fica" e "igual"; "não muda, fica
 *  igual" nega só "muda"; "não aumenta, fica constante" nega só "aumenta" (16/12/2026). */
function negadasNaOracao(s: string): Set<string> {
  const out = new Set<string>();
  String(s || '').split(/[,;.:!?()]+/).forEach((pedaco) => {
    let w: string[] = [];
    const fecha = () => { w.forEach((x, i) => { if (NEGA.test(x)) for (let j = i + 1; j <= i + 3 && j < w.length; j++) if (w[j].length >= 4) out.add(w[j]); }); w = []; };
    norm(pedaco).split(' ').filter(Boolean).forEach((x) => { if (QUEBRA.test(x)) fecha(); else w.push(x); });
    fecha();
  });
  return out;
}
/** a frase tem negação: "não" (também "ñ", "n" e o "noa" digitado errado), "nunca", "nem", "jamais", "sem", "falta de",
 *  "ausência de" */
const NEGA_FORMA = /^(nao|n|noa|nunca|nem|jamais|sem)$/;
const temNegacao = (s: string) => { const n = norm(s); return n.split(' ').some((x) => NEGA_FORMA.test(x)) || /\b(falta|ausencia) de\b/.test(n); };

/** Palavras que, sozinhas, não dizem nada: "não" e "menos" soltos davam "certo" em "A menos que" (22/12/2026) */
const VAZIAS = new Set('nao n noa nunca nem jamais sem menos mais ou se e que a o as os de do da dos das por para ate ser so mesmo'.split(' '));
/** A resposta só tem palavras vazias e não é uma forma do cartão: não é resposta. Vale a forma sem o "que" do fim ("a não
 *  ser" para "a não ser que") ou com ele a mais ("até que" para "Até"). A forma inteira já deu certo antes, na grafia. */
function soVazias(resp: string, formas: string[]): boolean {
  const nr = norm(resp), w = nr.split(' ').filter(Boolean);
  if (!w.length || !w.every((x) => VAZIAS.has(x))) return false;
  return !formas.some((f) => { const nf = norm(f); return nf === nr || nf + ' que' === nr || (w.length > 1 && nf === nr + ' que'); });
}
/** Palavras que abrem muitos nomes ("lei de...", "ciclo de...", "segunda lei..."): dizem a categoria, não qual é. Sozinhas,
 *  ou com outro nome ("lei de Newton" onde o quase é "lei de Faraday"), não aproximam da resposta (22/12/2026). A lista vale
 *  sempre; as palavras comuns de cada matéria somam a ela, contadas nos próprios cartões e no dicionário (criaCorretor). */
const GENERICAS = new RegExp('^(' + ('leis?|ciclos?|cadeias?|solucao|solucoes|sistemas?|formulas?|equacao|equacoes|relacao|relacoes|teoremas?|principios?|constantes?|'
  + 'velocidades?|forcas?|energias?|cartas?|artigos?|politicas?|poder|poderes|revolucao|revolucoes|tratados?|guerras?|meios?|acidos?|movimentos?|efeitos?|processos?|'
  + 'modelos?|regras?|concilios?|ligacao|ligacoes|pontos?|camadas?|periodos?|numeros?|funcao|funcoes|taxas?|graus?|teorias?|metodos?|conferencias?|planos?|estados?|'
  + 'primeir[oa]s?|segund[oa]s?|terceir[oa]s?|quart[oa]s?') + ')$');
/** a palavra digitada é a certa muito mal escrita ("boeilee" por "Boyle"): mais da metade igual, com a mesma primeira
 *  letra; com outra primeira letra, só um tropeço ("rebs", "rKebs" por "Krebs"). Fórmula e número (também o romano, "Pedro I" e "Pedro II") não entram. */
const ROMANO = /^[ivxlcdm]+$/;
function parecida(w: string, k: string, folga = 0.45): boolean {
  if (w.length < 2 || k.length < 3 || /\d/.test(w + k) || (ROMANO.test(w) && ROMANO.test(k))) return false;
  const D = Array.from({ length: w.length + 1 }, (_x, i) => Array.from({ length: k.length + 1 }, (_y, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= w.length; i++) for (let j = 1; j <= k.length; j++) {
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (w[i - 1] === k[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && w[i - 1] === k[j - 2] && w[i - 2] === k[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
  }
  const d = D[w.length][k.length];
  return d <= 1 || (w[0] === k[0] && d <= folga * Math.max(w.length, k.length));
}
/** as mesmas letras, com o espaço no lugar errado ("funçã olinear") */
const semEspaco = (x: string) => norm(x).replace(/ /g, '');

/** outros: duas palavras que são termos diferentes da matéria (vocabulário da grafia) não casam por aproximação */
function casa(w: string, set: Record<string, 1>, outros?: (x: string, y: string) => boolean): boolean {
  if (set[w]) return true;
  for (const k in set) {
    if (oposto(w, k) || (outros && outros(w, k))) continue;
    if (w.length >= 5 && k.length >= 5 && lev1(w, k)) return true;
    if (Math.min(w.length, k.length) >= 4 && Math.abs(w.length - k.length) <= 2 && (k.indexOf(w) === 0 || w.indexOf(k) === 0)) return true;
    if (w.length >= 6 && k.length >= 6) { let p = 0; while (p < w.length && w[p] === k[p]) p++; if (p >= 6 && p >= 0.8 * Math.min(w.length, k.length)) return true; }
  }
  return false;
}

function invertida(frase: string, seq: string[]): boolean {
  const m = norm(frase).match(/\b(?:de|do|da|dos|das)\s+(.+?)\s+(?:para|pra|pro|ao|a|ate)\s+(?:o\s+|a\s+|os\s+|as\s+)?(.+)$/);
  if (!m) return false;
  const x = toks(m[1])[0], y = toks(m[2])[0];
  if (!x || !y || x === y) return false;
  let px = -1, py = -1;
  seq.forEach((w, i) => { const u: Record<string, 1> = { [w]: 1 }; if (px < 0 && casa(x, u)) px = i; if (py < 0 && casa(y, u)) py = i; });
  return px >= 0 && py >= 0 && py < px;
}

/** Cartão de resposta curta (dono, 16/12/2026): uma ideia só (essencial com até 1 item), dita numa palavra, palavra
 *  composta ou número com unidade (até 4 palavras de conteúdo no verso). Nele, cada forma aceita é uma resposta inteira. */
function cartaoCurto(c: Flashcard): boolean { return (c.essencial || []).length <= 1 && toks(c.verso).filter((w) => !/^\d+$/.test(w) && !CONTA.has(w)).length <= 4; }

/** a matéria pelo id do cartão ("bio-p03" -> "bio") */
function materiaDe(id?: string): string | undefined {
  const m = /^([a-z]+)-/.exec(String(id || ''));
  return m && MATERIAS_COM_IRMAS.includes(m[1]) ? m[1] : undefined;
}
function materiaDosCartoes(cartoes: Flashcard[]): string | undefined {
  const conta: Record<string, number> = {};
  cartoes.forEach((c) => { const m = materiaDe(c.id); if (m) conta[m] = (conta[m] || 0) + 1; });
  return Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0];
}

/** verbos de estado que dizem o mesmo numa resposta curta ("fica igual" = "permanece igual" = "continua igual") */
const ESTADO = ['fica', 'permanece', 'continua'];
/** palavras que podem sobrar numa resposta curta sem mudar o que ela diz ("o nome é", "chama-se", "it is the") */
const ENCHE = new Set(('fica ficam permanece permanecem continua continuam mantem chama chamam chamado chamada chamados chamadas denominado '
  + 'denominada conhecido conhecida nome resposta seria sera foi era ocorre acontece the an it is are of to in on at for').split(' '));
/** palavras de conta que não são unidade ("3,6 × 10^6") */
const CONTA = new Set('vezes elevado sobre mais menos igual raiz x graus pi'.split(' '));
const RESPOSTA_CURTA = { certo: 'Você acertou.', quase: 'Foi quase.', errado: 'Você errou.' } as const;
/** palavra de unidade (já normalizada por toks): símbolo curto (g, mg, L, mL, mol, Hz, pH) ou o nome por extenso */
const UNIDADE = /^([a-z]{1,3}|ph|poh|mmhg|kpa|kcal|ohms?|litros?|mililitros?|gramas?|miligramas?|quilogramas?|quilos?|metros?|centimetros?|milimetros?|quilometros?|segundos?|minutos?|horas?|kelvin|celsius|joules?|calorias?|mols?|watts?|volts?|amperes?|newtons?|pascals?|atmosferas?)$/;

/** grandeza de cada unidade, para separar a unidade trocada da mesma grandeza ("2 km" por "2 m": quase) da outra grandeza
 *  ("R$ 200" por "200 min": errado) */
const GRANDEZA: [string, RegExp][] = [
  ['tempo', /^(h|min|s|seg|horas?|minutos?|segundos?|dias?|semanas?|mes|meses|anos?)$/],
  ['comprimento', /^(m|km|cm|mm|metros?|quilometros?|centimetros?|milimetros?)$/],
  ['massa', /^(g|kg|mg|t|gramas?|quilogramas?|quilos?|miligramas?|toneladas?)$/],
  ['volume', /^(l|ml|litros?|mililitros?)$/],
  ['dinheiro', /^(reais|real|dolar|dolares)$/],
];
function grandezas(s: string): Set<string> {
  const out = new Set<string>();
  if (/R\$|US\$/.test(s)) out.add('dinheiro');
  toks(s, true).forEach((w) => GRANDEZA.forEach(([g, re]) => { if (re.test(w)) out.add(g); }));
  return out;
}
/** expressão com variável ("(x − 3)/2", "2x + 1"); o x entre dois números é o sinal de vezes ("3 x 4") */
function expressao(s: string): boolean {
  const t = String(s || '').replace(/\d\s*x\s*(?=\d)/gi, '0');
  return /(^|[^\p{L}])[xy](?!\p{L})/iu.test(t) && /[-−+*/×·^]/.test(t.replace(/^\s*[xy]\s*=/i, ''));
}

/** Cria o corretor de flashcards de uma matéria (o peso das palavras depende do conjunto de cartões). O vocabulário da
 *  grafia junta verso, essencial, aceita e quase dos cartões de resposta curta, os termos curtos dos outros cartões, o
 *  dicionário da matéria (termo e formas), se vier, e as palavras-irmãs da matéria (palavrasIrmas.ts). A matéria vem do id
 *  dos cartões ("bio-p03"), ou do terceiro parâmetro. */
export function criaCorretor(cartoes: Flashcard[], dic?: { termo?: string; formas?: string[] }[], materia?: string) {
  const mat = materia ?? materiaDosCartoes(cartoes);
  const DF: Record<string, number> = {};
  let NDOC = 0;
  cartoes.forEach((c) => {
    NDOC++;
    const vis: Record<string, 1> = {};
    toks(c.frente + ' ' + c.verso + ' ' + (c.essencial || []).join(' ')).forEach((w) => { if (!vis[w]) { vis[w] = 1; DF[w] = (DF[w] || 0) + 1; } });
  });
  const peso = (w: string) => Math.log(1 + NDOC / (1 + (DF[w] || 0)));

  // vocabulário das travas: os versos longos ficam de fora ("este", "libera"), e os termos curtos dos cartões de frase
  // (essencial, aceita) só barram quando digitados iguais, porque muitos são palavras comuns ("forma" não pode barrar
  // "florma", erro de digitação de "floema")
  const termos: string[] = [], soExatos: string[] = [];
  const curtoTermo = (x: string, max: number) => norm(x).split(' ').filter(Boolean).length <= max;
  cartoes.forEach((c) => {
    if (cartaoCurto(c)) termos.push(c.verso, ...(c.essencial || []), ...(c.aceita || []), ...(c.quase || []));
    else soExatos.push(...(c.essencial || []).filter((x) => curtoTermo(x, 3)), ...(c.aceita || []).filter((x) => curtoTermo(x, 2)), ...(c.quase || []).filter((x) => curtoTermo(x, 2)));
  });
  (dic || []).forEach((d) => termos.push(d.termo || '', ...(d.formas || [])));
  const vocab = criaVocab(termos, mat, soExatos, (dic || []).map((d) => [d.termo || '', ...(d.formas || [])]));
  const outros = (x: string, y: string) => outrosTermos(vocab, x, y);
  const pt = mat === 'por';

  // palavras comuns da matéria: a primeira palavra de três ou mais nomes diferentes nos cartões e no dicionário ("retículo
  // liso", "retículo rugoso", "retículo sarcoplasmático"). Contar nos dados acompanha os cartões novos sem mexer aqui.
  const abre = new Map<string, Set<string>>();
  const conta = (x?: string) => { const w = toks(x || ''); if (w.length > 1 && w[0].length >= 4) { const l = abre.get(w[0]); if (l) l.add(w[1]); else abre.set(w[0], new Set([w[1]])); } };
  cartoes.forEach((c) => { if (cartaoCurto(c)) [c.verso, ...(c.aceita || []), ...(c.quase || [])].forEach(conta); });
  (dic || []).forEach((d) => [d.termo, ...(d.formas || [])].forEach(conta));
  const generica = (w: string) => GENERICAS.test(w) || (abre.get(w)?.size || 0) >= 3;

  function cobre(frase: string, set: Record<string, 1>, comIgual?: boolean) {
    const guarda = /[<>=≠≥≤^/+·×0-9]/.test(frase), t = toks(frase, guarda, comIgual);
    let tot = 0, ok = 0;
    t.forEach((w) => { const p2 = peso(w); tot += p2; if (casa(w, set, outros)) ok += p2; });
    return tot ? ok / tot : 0;
  }
  /** a mesma palavra, a menos de gênero, número e grafia tolerada (com as travas); em Português, gênero e número contam */
  const memoEstrito = new Map<string, boolean>();
  function estrito(w: string, k: string): boolean {
    if (w === k) return true;
    const chave = w + '|' + k;
    let x = memoEstrito.get(chave);
    if (x === undefined) {
      x = (!pt && mesmaPalavra(w, k)) || (w.length >= 4 && comparaGrafia(w, [k], vocab).casa !== 'nao');
      memoEstrito.set(chave, x);
    }
    return x;
  }

  // "é hemólise", "uma hemólise", "o nome é lei de Lenz": o que abre a frase não é parte da resposta (antes, o "é" e o "uma"
  // contavam como palavra a mais e a resposta certa dava "errado"; 22/12/2026 e 01/01/2027). Só vale quando melhora: "foi
  // realizado" pode ser a forma do cartão. Em Português o verbo e o artigo podem ser a resposta ("É proibida", "À escola"):
  // lá só sai a abertura inteira ("o nome é"), a não ser no cartão de termo (verso de 5 letras ou mais, nenhuma forma começando por "à", "é", "são" ou "não").
  const FRASE = pt ? /^\s*(?:o nome|a resposta)\s+(?:é|eh|e)\s+(?=\S)/i
    : /^\s*(?:(?:o nome|a resposta|isso|chama-se|chamam-se|se chama|se chamam)\s+)?(?:(?:é|eh|são|foi|foram)\s+)?(?=\S)/i;
  const ARTIGO = /^\s*(?:(?:é|eh|são|era|eram)\s+)?(?:(?:o|a|os|as|um|uma)\s+)?(?=\S)/i;
  const podeArtigo = (c: Flashcard) => !pt || (norm(c.verso).length >= 5 && !formasCurtas(c).some((f) => /^\s*(?:às?|é|são|não)\s/i.test(f)));
  const semAbertura = (c: Flashcard, resp: string) => { const s = resp.replace(FRASE, ''); return podeArtigo(c) ? s.replace(ARTIGO, '') : s; };
  const ORDEM: Record<Veredito, number> = { errado: 0, quase: 1, certo: 2 };
  // a resposta certa com um complemento tirado da própria pergunta ("parede celular da bactéria", "mecenato no Renascimento"):
  // forma aceita + preposição + só palavras que estão na pergunta = certo (coordenação, 01/01/2027; antes, 71 de 495 davam
  // "errado"). Palavra de conteúdo, negação ou número que não está na pergunta não ganha perdão, e o quase do cartão vale antes.
  const LIGA = /^(?:d[aeo]s?|n[ao]s?|nums?|numas?|em|entre|com|por|pel[ao]s?|para|aos?|às?)$/i;
  function comComplemento(c: Flashcard, resp: string): Correcao | null {
    const w = resp.trim().split(/\s+/), alvos = formasCurtas(c);
    if (w.length < 3 || comparaGrafia(resp, c.quase || [], vocab).casa !== 'nao') return null;
    const daFrente = toks(c.frente, true);
    const naPergunta = (x: string) => daFrente.some((k) => x === k || mesmaPalavra(x, k) || estrito(x, k));
    for (let i = w.length - 2; i >= 1; i--) {
      if (!LIGA.test(w[i])) continue;
      const comeco = w.slice(0, i).join(' '), resto = w.slice(i + 1).join(' ');
      if (temNegacao(resto) || !toks(resto, true).every((x) => STOP[x] || naPergunta(x)) || toks(resto).every((x) => STOP[x])) continue;
      if (nums(comeco).length && toks(resto, true).some((x) => UNIDADE.test(x))) continue;
      const g = comparaGrafia(comeco, alvos, vocab, { foco: c.essencial && c.essencial.length ? c.essencial : [c.verso], pergunta: pt ? [c.frente, ...(c.quase || [])].join(' ') : undefined });
      if (g.casa !== 'nao') return certoGrafia(g.grafia);
    }
    return null;
  }
  return function corrige(c: Flashcard, resp: string): Correcao {
    const r = corrigeUma(c, resp);
    if (r.veredito === 'certo' || !cartaoCurto(c)) return r;
    const inteira = String(resp || ''), semAbre = semAbertura(c, inteira);
    const comp = comComplemento(c, inteira) || (semAbre && semAbre !== inteira ? comComplemento(c, semAbre) : null);
    if (comp) return comp;
    if (!semAbre || semAbre === resp || semAbre === String(resp).trim()) return r;
    const r2 = corrigeUma(c, semAbre);
    return ORDEM[r2.veredito] > ORDEM[r.veredito] ? r2 : r;
  };

  function corrigeUma(c: Flashcard, resp: string): Correcao {
    const curto = cartaoCurto(c);
    // no cartão de resposta curta, cada forma aceita é uma resposta inteira; nos outros (os cartões antigos, de frase ou
    // de várias ideias), a forma aceita cobre só uma ideia essencial e continua com a correção de sempre
    const alvos = curto ? formasCurtas(c) : [c.verso];
    // 1) a resposta certa, igual ou com a grafia tolerada (acento, hífen, letra): certo, com o aviso
    const g = comparaGrafia(resp, alvos, vocab, { foco: c.essencial && c.essencial.length ? c.essencial : [c.verso], pergunta: pt ? [c.frente, ...(c.quase || [])].join(' ') : undefined });
    if (g.casa !== 'nao') return certoGrafia(g.grafia);
    if (curto) {
      // 1b) fórmula química: comparada inteira ("CH₂ = CH₂", "ch3oh")
      const fr = mesmaFormula(formulaCrua(resp));
      if (fr && alvos.some((a) => ehFormula(a) && mesmaFormula(formulaCrua(a)) === fr)) return certoGrafia();
      // 1c) só palavras vazias ("não", "menos", "ou não"): não é resposta, salvo quando é o próprio quase do cartão
      if (soVazias(resp, alvos)) {
        const v: Veredito = (c.quase || []).some((q) => norm(q) === norm(resp)) ? 'quase' : 'errado';
        return { veredito: v, faltou: [], comentario: RESPOSTA_CURTA[v] };
      }
    }
    // 2) resposta aparentada (quase do cartão): "Foi quase"
    if (ehQuase(c, resp)) return { veredito: 'quase', faltou: [], comentario: RESPOSTA_CURTA.quase };
    // 2b) fórmula química pela metade ("SO4" para "H₂SO₄": é o íon sulfato, não o ácido): "Foi quase", nunca "certo"
    if (curto && formulaPelaMetade(resp, alvos)) return { veredito: 'quase', faltou: [], comentario: RESPOSTA_CURTA.quase };
    // 3) a palavra digitada é outro termo da matéria (trava da grafia): no cartão curto é "errado", sem passar pela
    //    aproximação da correção antiga (citocina por citosina, éteres por éster); o tropeço de uma letra num nome
    //    composto ("Lei dos sens"), que não é termo nenhum, vale "Foi quase"
    if (curto && g.trava) { const v: Veredito = malEscrita(resp, alvos, true) ? 'quase' : 'errado'; return { veredito: v, faltou: [], comentario: RESPOSTA_CURTA[v] }; }
    // 4) a correção de sempre
    const r = corrigeIdeias(c, resp, curto);
    if (curto) {
      const f = refinaCurto(c, resp, r);
      // Português: a grafia recusou o acento (sobra, troca, ou falta onde o acento é a gramática: "tem" por "têm", "a" por
      // "à"); a correção de ideias, que ignora acento, não pode devolver "certo" (conferência, 16/12/2026)
      if (pt && f.veredito === 'certo' && acentoRecusado(resp, alvos)) return { veredito: 'errado', faltou: [], comentario: RESPOSTA_CURTA.errado };
      // a forma certa mal escrita além da tolerância, num nome composto em que outra palavra veio certa ("Reforma
      // garária", "Médiag eométrica"): "Foi quase", mesmo quando a palavra que veio certa é só a categoria
      if (f.veredito === 'errado' && malEscrita(resp, alvos)) return { veredito: 'quase', faltou: [], comentario: RESPOSTA_CURTA.quase };
      return f;
    }
    if (r.veredito === 'certo' && pt && flexaoErrada(resp, [c.verso, ...(c.essencial || []), ...(c.aceita || [])])) {
      return { veredito: 'quase', faltou: r.faltou, comentario: 'Sua resposta tem parte do essencial. Compare com a resposta-modelo: se você disse o mesmo com outras palavras, marque Acertei.' };
    }
    if (r.veredito === 'certo') {
      // cartão de várias ideias: se a resposta é uma forma aceita escrita com acento ou letra errada, vai o aviso
      const g2 = comparaGrafia(resp, c.aceita || [], vocab, pt ? { pergunta: [c.frente, ...(c.quase || [])].join(' ') } : undefined);
      if (g2.casa === 'grafia' && g2.grafia && g2.grafia.tipos.length) return { ...r, grafia: g2.grafia };
    }
    return r;
  }

  /** as formas do cartão curto, com o verbo de estado trocado ("fica igual" também vale "permanece igual") */
  function formasCurtas(c: Flashcard): string[] {
    const formas = [c.verso, ...(c.aceita || [])], out = [...formas];
    formas.forEach((f) => {
      const m = /^(fica|permanece|continua)\s+(.+)$/i.exec(f.trim());
      if (m) ESTADO.forEach((e) => { if (e !== m[1].toLowerCase()) out.push(e + ' ' + m[2]); });
    });
    return out;
  }

  /** o mesmo nome composto, palavra por palavra, com pelo menos uma igual e as outras com um tropeço; outro termo da matéria,
   *  oposto, antônimo ou sufixo de nomenclatura trocado não é tropeço. Também vale com o espaço fora do lugar ("Médiag
   *  eométrica"). justo: só uma letra, em palavra que não é do vocabulário. Em Português, a letra que muda pode ser o próprio
   *  conteúdo do cartão: não entra. */
  function malEscrita(resp: string, formas: string[], justo = false): boolean {
    if (pt || nums(resp).length) return false;
    const R = toks(resp);
    const tropeco = (w: string, k: string) => !outros(w, k) && !oposto(w, k) && !antonimos(w, k) && !sufixoTrocado(k, w) && !fimMuda(w, k)
      && !(justo && noVocab(vocab, w)) && parecida(w, k, justo ? 0 : 0.3);
    return formas.some((f) => {
      const F = toks(f);
      if (F.length < 2) return false;
      if (semEspaco(f) === semEspaco(resp)) return true;
      return R.length === F.length && R.some((w, i) => estrito(w, F[i])) && R.every((w, i) => estrito(w, F[i]) || tropeco(w, F[i]));
    });
  }

  /** "Foi quase": a resposta é uma forma quase (com a grafia tolerada), o mesmo número (pelo valor) e unidade de uma forma
   *  quase, ou tem as palavras de uma forma quase com uma a mais, a menos ou trocada ("respiração", "respiração aeróbica",
   *  "fazer a respiração celular" para o quase "respiração celular"). A palavra comum que abre a forma ("lei", "ciclo") não
   *  é a principal: com outro nome ("lei de Newton" para o quase "lei de Faraday") é outra resposta; o nome próprio dela
   *  basta ("Krebs" para "ciclo de Krebs"). */
  function ehQuase(c: Flashcard, resp: string): boolean {
    const quase = (c.quase || []).filter(Boolean);
    if (!quase.length) return false;
    if (comparaGrafia(resp, quase, vocab).casa !== 'nao') return true;
    const nR = nums(resp);
    if (nR.length) {
      return quase.some((q) => { const nq = nums(q); return nq.length === nR.length && contemNums(nq, nR) && unidadesBatem(resp, [q], c); });
    }
    if (temNegacao(resp) && !quase.some(temNegacao)) return false;
    const daPergunta = toks(c.frente);
    const R = toks(resp).filter((w) => !ENCHE.has(w)), certas = toks([c.verso, ...(c.aceita || []), ...(c.essencial || [])].join(' '));
    if (!R.length) return false;
    // só repetir palavras da pergunta ("Que linfócitos") não aproxima
    const soPergunta = !pt && R.every((x) => daPergunta.some((k) => estrito(x, k)));
    return quase.some((q) => {
      const Q = toks(q);
      if (!Q.length) return false;
      const sobra = R.filter((x) => !Q.some((y) => estrito(x, y))), falta = Q.filter((y) => !R.some((x) => estrito(x, y)));
      // a mais: a resposta tem a forma quase e até 2 palavras, que não são a resposta certa ("produção de energia pela
      // respiração celular" é certo, não quase)
      if (semEspaco(q) === semEspaco(resp)) return true;
      const comum = generica(Q[0]), proprias = comum && Q.length === 2 ? nomesProprios(q).filter((x) => x.length >= 3 && !daPergunta.some((k) => estrito(x, k))) : [];
      if (!falta.length && sobra.length <= 2 && (!sobra.length || !Q.every(generica)) && !sobra.some((x) => certas.some((y) => estrito(x, y)))) return true;
      // a menos: parte da forma quase, com a palavra principal dela ("respiração", "retículo")
      if (!sobra.length && !soPergunta && R.some((x) => (GENERICAS.test(Q[0]) ? proprias.some((k) => estrito(x, k)) : estrito(x, Q[0])))) return true;
      // trocada: a palavra principal e uma palavra diferente ("respiração aeróbica")
      if (comum && sobra.length && sobra.length === falta.length && sobra.length < Q.length) return sobra.every((x, i) => parecida(x, falta[i], 0.3));
      return !comum && Q.length >= 2 && R.some((x) => estrito(x, Q[0])) && sobra.length <= 1 && falta.length <= 1 && !sobra.some((x) => certas.some((y) => estrito(x, y)));
    });
  }

  /** as palavras de unidade da resposta (o que não é número nem conta) estão todas numa das formas com o mesmo número.
   *  As palavras da pergunta podem sobrar na resposta, menos a unidade quando o cartão diz a unidade da resposta: em
   *  "50 mg em 5 mL, em g/L?" (resposta "10 g/L"), "10 mg/L" não vale certo só porque mg e L estão na pergunta. */
  function unidadesBatem(resp: string, formas: string[], c: Flashcard): boolean {
    const resto = (f: string) => toks(f, true).filter((w) => !/^\d+$/.test(w) && !STOP[w] && !CONTA.has(w) && !ENCHE.has(w));
    const comUnidade = [c.verso, ...(c.aceita || []), ...(c.essencial || []), ...formas].some((f) => nums(f).length && resto(f).some((w) => UNIDADE.test(w)));
    const permitidas = toks(c.frente).filter((w) => !(comUnidade && UNIDADE.test(w))).concat([...ENCHE]);
    const U = toks(resp, true).filter((w) => !/^\d+$/.test(w) && !STOP[w] && !CONTA.has(w) && !permitidas.some((k) => estrito(w, k)));
    return formas.some((f) => { const F = toks(f, true); return U.every((w) => F.some((k) => estrito(w, k))); });
  }

  /** Cartão curto, depois da correção de ideias: a resposta que traz a palavra essencial com outra palavra de conteúdo
   *  ("agente redutor", "tráfico de drogas", "ligada ao Y", "2 km" para "2 m") não é "certo". Outra palavra que é termo
   *  conhecido, oposto, letra ou número solto dá "errado"; palavra desconhecida ao lado de uma certa dá no máximo "quase";
   *  no número com a unidade errada, "quase". */
  function refinaCurto(c: Flashcard, resp: string, r: Correcao): Correcao {
    let v = r.veredito;
    const fim = (x: Veredito): Correcao => ({ veredito: x, faltou: [], comentario: RESPOSTA_CURTA[x] });
    if (v === 'errado') return fim(v);
    const formas = [c.verso, ...(c.aceita || []), ...(c.essencial || [])];
    const nR = nums(resp);
    // conferência dos cartões de uma palavra (16/12/2026): a resposta curta tem um valor. Número a mais que não é de
    // nenhuma forma do cartão nem da pergunta ("4 − π" para "4%": o π é outro valor) e expressão com variável quando a
    // resposta é um número ("(x − 3)/2" para "2") são outra resposta
    if (nR.length) {
      const conhecidos = ([] as Num[]).concat(...formas.map(nums), nums(c.frente));
      if (nR.some((y) => !conhecidos.some((x) => mesmoNum(x, y)))) return fim('errado');
    }
    if (expressao(resp) && !formas.some(expressao)) return fim('errado');
    const comNumero = formas.filter((f) => { const nf = nums(f); return nR.length && nf.length === nR.length && contemNums(nf, nR); });
    if (comNumero.length) {
      if (unidadesBatem(resp, comNumero, c)) return fim(v);
      // unidade de outra grandeza ("R$ 200" para "200 min"): errado; da mesma ("2 km" para "2 m") ou desconhecida: quase
      const gR = grandezas(resp), gF = new Set(comNumero.flatMap((f) => [...grandezas(f)]));
      return fim(gR.size && gF.size && ![...gR].some((g) => gF.has(g)) ? 'errado' : 'quase');
    }
    if (pt && flexaoErrada(resp, formas)) v = 'quase';
    const qi = formas.some((x) => !RELACAO.test(x) && /(^| )igual( |$)/.test(norm(x)));
    const negadasR = negadasNaOracao(resp);
    const permitidas = toks(c.frente).concat(...(c.quase || []).map((q) => toks(q)));
    const tokF = toks(formas.join(' '), true, qi);
    const R = toks(resp, true, qi ? 'sempre' : false).filter((w) => !NEGA_FORMA.test(w) && !negadasR.has(w) && !ENCHE.has(w) && !CONTA.has(w));
    // palavra que só diz a categoria ("lei", "energia") não conta como parte da resposta; se uma forma do cartão é só ela
    // ("Escala", "Tempo"), conta. As comuns só nesta matéria ("retículo", "linfócitos") contam: são resposta incompleta.
    const soComum = formas.map((f) => toks(f, true, qi)).filter((t) => t.every((x) => GENERICAS.test(x)));
    const pesa = (w: string) => !GENERICAS.test(w) || soComum.some((t) => t.some((k) => estrito(w, k)));
    const daPergunta = pt ? [] : toks(c.frente);
    let casou = false, comum = false, disse = false;
    const fora: string[] = [];
    R.forEach((w) => {
      const nova = !daPergunta.some((k) => estrito(w, k));
      if (tokF.some((k) => estrito(w, k))) { if (pesa(w)) { casou = true; if (nova) disse = true; } else comum = true; return; }
      if (!permitidas.some((k) => estrito(w, k))) fora.push(w); else if (nova && !GENERICAS.test(w)) disse = true;
    });
    if (!fora.length) {
      // só a categoria ou palavras da própria pergunta ("Que lei", "energia de"): não chega a "Foi quase". Uma forma do
      // cartão inteira dentro da resposta ("o nome é Escala") não é isso
      const inteira = formas.some((f) => { const t = toks(f, false, qi); return t.length > 0 && t.every((k) => R.some((w) => estrito(w, k))); });
      return fim(v === 'quase' && R.length && !disse && !inteira ? 'errado' : v);
    }
    // com outro nome depois da categoria ("lei de Coulomb" para "Lei de Boyle"), só aproxima se for o nome mal escrito, ou
    // a forma certa com o espaço fora do lugar
    if (!casou && ((comum && fora.some((w) => tokF.some((k) => !GENERICAS.test(k) && parecida(w, k)))) || formas.some((f) => semEspaco(f) === semEspaco(resp)))) casou = true;
    // outro termo conhecido (que não é a mesma palavra da resposta em outro gênero ou número), oposto, antônimo, letra ou
    // número solto: é outra resposta
    const forte = fora.some((w) => w.length <= 3 || /^\d/.test(w) || tokF.some((k) => oposto(w, k) || antonimos(w, k))
      || (noVocab(vocab, w) && !tokF.some((k) => mesmaPalavra(w, k))));
    return fim(forte || !casou ? 'errado' : 'quase');
  }

  function corrigeIdeias(c: Flashcard, resp: string, curto: boolean): Correcao {
    const ess = c.essencial && c.essencial.length ? c.essencial : [c.verso];
    // "igual" é resposta neste cartão ("fica igual" para "Constante"): aí ele pesa, e "fica maior" não cobre "fica igual"
    // (antes, palavra vazia, sobrava só "fica"; 16/12/2026). Na resposta do aluno o "igual" do sinal também vale.
    const qi = [c.verso, ...ess, ...(c.aceita || [])].some((x) => !RELACAO.test(x) && /(^| )igual( |$)/.test(norm(x)));
    let seq = toks(resp, true, qi ? 'sempre' : false);
    const set: Record<string, 1> = {};
    seq.forEach((w) => { set[w] = 1; });
    let sc = ess.map((x) => cobre(x, set, qi));
    const contra = ess.concat(c.aceita || []).some((x) => invertida(x, seq));
    // fórmula em pedaços ("CH₂=CH₂" vira "ch2 igual ch2") não é comparada palavra a palavra: "CH2" cobria tudo (22/12/2026)
    const formulaInteira = mesmaFormula(formulaCrua(resp));
    const emPedacos = (a: string) => curto && ehFormula(a) && norm(a).includes(' ') && !formulaInteira.includes(mesmaFormula(formulaCrua(a)));
    (c.aceita || []).forEach((a) => {
      if (emPedacos(a) || cobre(a, set, qi) < 0.75) return;
      const ta = toks(a, false, qi);
      let melhor = -1, mv = 0;
      ess.forEach((x, i) => { const tx: Record<string, 1> = {}; toks(x, false, qi).forEach((w) => { tx[w] = 1; }); const o = ta.filter((w) => casa(w, tx, outros)).length; if (o > mv) { mv = o; melhor = i; } });
      if (melhor < 0) { if (ess.length === 1) melhor = 0; else ess.some((_x, i) => { if (sc[i] < 0.7) { melhor = i; return true; } return false; }); }
      if (melhor >= 0) sc[melhor] = 1;
    });
    if (cobre(c.verso, set, qi) >= 0.8) sc = sc.map(() => 1);
    if (contra) sc = ess.map((x, i) => (invertida(x, seq) || ess.length === 1 ? 0 : sc[i]));
    const cob: number[] = sc.map((s) => (s >= 0.7 ? 1 : s >= 0.34 ? 0.5 : 0));
    const media = cob.reduce((a, b) => a + b, 0) / cob.length;
    const faltou = ess.filter((_x, i) => cob[i] < 1);
    // negação: a resposta nega um termo essencial que a resposta-modelo afirma ("o meio NÃO é hipotônico") — não pode
    // passar por certa (revisão funcional, 02/12/2026). No cartão curto, a negação vale só na oração dela ("não aumenta,
    // fica constante" nega só "aumenta"; 16/12/2026).
    const negR = curto ? negadasNaOracao(resp) : negadas(resp), negM = negadas(ess.join(' ') + ' ' + c.verso);
    const termosM: Record<string, 1> = {};
    toks(ess.join(' ')).forEach((w) => { if (w.length >= 4) termosM[w] = 1; });
    let negou = [...negR].some((w) => !negM.has(w) && casa(w, termosM, outros));
    // cartão de resposta curta: negar uma forma aceita também não passa ("aumenta, não fica igual" para "Constante"), nem
    // deixar de fora a negação que todas as formas têm ("disjunção" para "Não disjunção"; "falta de disjunção", "ñ" e o
    // "noa" digitado errado contam como negação); 16/12/2026
    if (curto) {
      const formas = [c.verso, ...(c.aceita || [])], negF: Record<string, 1> = {}, termosF: Record<string, 1> = {};
      formas.concat(ess).forEach((x) => negadasNaOracao(x).forEach((w) => { negF[w] = 1; }));
      formas.forEach((x) => toks(x, false, qi).forEach((w) => { if (w.length >= 4) termosF[w] = 1; }));
      if ([...negR].some((w) => !casa(w, negF, outros) && casa(w, termosF, outros))) negou = true;
      if (formas.every(temNegacao) && !temNegacao(resp)) negou = true;
    }
    // resposta de uma ou duas palavras soltas para uma resposta-modelo longa: no máximo "quase"
    const curta = seq.length <= 2 && toks(c.verso).length >= 6;
    let v: Veredito = contra || negou ? 'errado' : media === 1 ? (curta ? 'quase' : 'certo') : media >= 0.4 ? 'quase' : 'errado';
    let nR = nums(resp), numErr = false;
    const canon = (x: string) => String(x || '').toLowerCase().replace(/[−–]/g, '-').replace(/[·×*]/g, '').replace(/\s+/g, '').replace(/^.*=/, '').replace(/,/g, '.');
    const expr = ess.some((x) => /\d/.test(x) && /(^|[^a-z])[xy]([^a-z]|$)/i.test(x) && /[-−+/]/.test(x));
    if (expr && /\d/.test(resp)) {
      const cr = canon(resp.replace(/\([^()]*[a-zà-ú]{3,}[^()]*\)/gi, ''));
      const okE = ess.concat(c.aceita || []).some((x) => { const cx = canon(x); return cx && (cx === cr || cr.indexOf(cx) === 0); });
      if (okE) v = 'certo'; else { v = 'errado'; numErr = true; }
      nR = [];
    }
    if (nR.length) {
      const nE = nums(ess.join(' '));
      // no cartão curto cada forma aceita é uma resposta inteira: vale qualquer uma ("≈ 0,86" para "4 − π")
      const alvosN = [nE].concat((c.aceita || []).map(nums).filter((x) => x.length && (curto || x.length >= nE.length))).filter((x) => x.length);
      if (alvosN.length) {
        const conhecidos = ([] as Num[]).concat(nums(c.verso), ...alvosN);
        const bate = alvosN.some((x) => contemNums(x, nR));
        const sobra = nR.some((y) => !conhecidos.some((x) => mesmoNum(x, y)));
        const essNum = ess.every((x) => norm(x).replace(/\d+|\b(pi|raiz|graus|menos|sobre|vezes|mais|elevado|igual|x|y)\b|\s/g, '').length <= 3);
        const soBons = nR.every((y) => conhecidos.some((x) => mesmoNum(x, y)));
        if (!bate) { if (soBons) { if (v === 'certo' || v === 'errado') v = 'quase'; } else { v = 'errado'; numErr = true; } }
        else if (sobra) { if (v === 'certo') v = 'quase'; }
        else if (essNum) v = 'certo';
        else if (v === 'errado') v = 'quase';
      }
    }
    seq = [];
    const comentario = numErr ? 'O número da sua resposta não confere com o da resposta-modelo. Compare e decida.'
      : negou ? 'Sua resposta nega uma ideia que a resposta-modelo afirma. Compare com a resposta-modelo e decida.'
      : contra ? 'Parece que a sua resposta inverte o sentido (de onde para onde). Compare com a resposta-modelo e decida.'
        : v === 'certo' ? 'Sua resposta traz as ideias essenciais. Compare com a resposta-modelo e confirme.'
          : v === 'quase' ? 'Sua resposta tem parte do essencial. Compare com a resposta-modelo: se você disse o mesmo com outras palavras, marque Acertei.'
            : 'As ideias essenciais não apareceram na sua resposta. Compare com a resposta-modelo: se você disse o mesmo com outras palavras, marque Acertei.';
    return { veredito: v, faltou, comentario };
  }
}

/** nomes próprios dentro de uma forma do cartão, sem o começo dela: "ciclo de Krebs" -> krebs; "Lei de Terras" -> terras */
function nomesProprios(q: string): string[] { return q.split(/\s+/).slice(1).filter((w) => /^\p{Lu}/u.test(w)).flatMap((w) => toks(w)); }

/** Português: a resposta traz uma palavra da resposta-modelo em outra flexão ("vendida" por "vendidas", "aprovada" por
 *  "aprovado", "seje" por "seja", "funcione" por "funciona"): concordância e modo verbal são o conteúdo do cartão */
function flexaoErrada(resp: string, formas: string[]): boolean {
  const F = new Set(formas.flatMap((f) => norm(f).split(' ').filter(Boolean)));
  return norm(resp).split(' ').filter((w) => w.length >= 3 && !F.has(w)).some((w) => [...F].some((k) => {
    if (k.length < 3) return false;
    let p = 0;
    while (p < w.length && p < k.length && w[p] === k[p]) p++;
    return p >= 3 && p >= Math.max(w.length, k.length) - 2;
  }));
}

/** uma palavra da resposta é a de uma forma do cartão a menos do acento (e só dele): "tem" para "Eles têm" */
function acentoRecusado(resp: string, formas: string[]): boolean {
  const palavras = (x: string) => String(x || '').normalize('NFC').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  const sem = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const F = formas.flatMap(palavras);
  return palavras(resp).some((w) => !F.includes(w) && F.some((x) => sem(x) === sem(w)));
}

/** certo pela grafia: o comentário é só o aviso ("Faltou o acento."), sem repetir o veredito; sem aviso quando é igual (ou
 *  só faltou artigo) */
function certoGrafia(g?: Grafia): Correcao {
  if (g && g.tipos.length) return { veredito: 'certo', faltou: [], comentario: g.aviso, grafia: g };
  return { veredito: 'certo', faltou: [], comentario: RESPOSTA_CURTA.certo };
}

function igualSimples(s: string) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.;:!?,]+$/, ''); }

/** vocabulário só com as palavras-irmãs da matéria, para quando a frase de completar vem sem vocabulário */
const VOCAB_PADRAO = new Map<string, Vocab>();
function vocabPadrao(materia?: string): Vocab | undefined {
  if (!materia) return undefined;
  let v = VOCAB_PADRAO.get(materia);
  if (!v) { v = criaVocab([], materia); VOCAB_PADRAO.set(materia, v); }
  return v;
}

/** Confere a lacuna de uma frase para completar, com a grafia (acento, hífen, letra errada contam como certo, com aviso).
 *  vocab: o da matéria, para as travas da grafia (criaVocab); sem ele, valem as palavras-irmãs da matéria do id da frase.
 *  A palavra digitada que é outro termo (trava) dá "errado". Em Português, certo só pela grafia: a flexão e o acento são o
 *  conteúdo da frase ("haviam", "àquele", "por que"), e a aproximação da correção antiga não vale. */
export function confereCompletarDet(c: Completar, r: string, vocab?: Vocab): { veredito: Veredito; grafia?: Grafia } {
  const materia = materiaDoVocab(vocab) ?? materiaDe(c.id);
  const vb = vocab ?? vocabPadrao(materia);
  const alvos = [c.resp, ...(c.aceita || [])];
  const g = comparaGrafia(r, alvos, vb, { materia });
  if (g.casa !== 'nao') return g.grafia && g.grafia.tipos.length ? { veredito: 'certo', grafia: g.grafia } : { veredito: 'certo' };
  if (g.trava) return { veredito: 'errado' };
  const veredito = confereCompletar(c, r);
  if (materia === 'por' && veredito === 'certo') return { veredito: 'errado' };
  return { veredito };
}

/** Confere a lacuna de uma frase para completar. */
export function confereCompletar(c: Completar, r: string): Veredito {
  const alvos = [c.resp].concat(c.aceita || []), nr = norm(r), sr = igualSimples(r);
  let quase = false;
  const ok = alvos.some((a) => {
    if (igualSimples(a) === sr) return true;
    const na = norm(a);
    if (!na || !nr) return false;
    if (na === nr) return true;
    const nA = nums(a), nRr = nums(r);
    if (nA.length || nRr.length) return !!(nA.length && nA.length === nRr.length && contemNums(nA, nRr));
    const pa = na.replace(/(es|s)\b/g, ''), pr = nr.replace(/(es|s)\b/g, '');
    if (pa === pr) return true;
    if (na.length >= 6 && nr.length >= 6 && Math.abs(na.length - nr.length) <= 2 && (na.indexOf(nr) === 0 || nr.indexOf(na) === 0) && !/ /.test(na + nr)) return true;
    if (na.length >= 5 && !/(^| )\S( |$)/.test(na) && !/(^| )\S( |$)/.test(nr) && lev1(na, nr)) return true;
    if (nr.length >= 4 && ((' ' + na + ' ').indexOf(' ' + nr + ' ') >= 0 || (' ' + nr + ' ').indexOf(' ' + na + ' ') >= 0)) quase = true;
    return false;
  });
  return ok ? 'certo' : quase ? 'quase' : 'errado';
}
