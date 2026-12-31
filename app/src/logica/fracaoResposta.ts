import { especie, partesFracao, type ParteFracao } from './fracao';

/**
 * Fração da RESPOSTA (o que o aluno guarda, na maior letra da correção; 30/12/2026): "ab/(1 − a)", "xz/5", "Rgm/2", "ve/vp",
 * "[COCℓ₂] / [CO][Cℓ₂]" ficavam na linha. Dentro de uma frase, letra sobre letra pode ser unidade, sigla ou "ou", e logica/fracao.ts
 * deixa na linha o que não dá para garantir. A resposta é curta, quase sempre só a fórmula: aqui, em Matemática, Física e Química,
 * empilha também letra, produto de letras e concentração. Ficam na linha: unidade ("J/(kg·K)"), espécie ("Zn/Cu"), palavra
 * ("rosa/vermelha", "e/ou") e "x ∈ ℝ / x < 1".
 * `frase`: a explicação da correção ("Por que eu errei", "A pegadinha", os porquês dos passos), que é texto corrido: número, espaço e
 * letra é quantidade com unidade ("2 μSv/h", "200 S/cm"), e fica na linha.
 */
const UNIDADES = new Set(('ms ns m s g h L l J N W V A K C F H T B t u kg km cm mm dm nm mg ng pg mL dL min mol cal kcal Gcal kJ MJ kN kW MW kWh Pa kPa MPa atm bar rad eV '
  + 'MN mN μN MeV keV GeV Sv mSv μSv µSv μA mA μV MV kV mV Hz kHz MHz GHz cd lm lx Mb MB GB ha hab ano dia mês bit litro pés Mol').split(' '));
const MIUDO = /[²³⁰¹⁴-⁹⁺⁻₀-₉ₐ-ₜ]/, LETRA = /[A-Za-zα-ωΔ∆Φπℏℓ]/, FECHA: Record<string, string> = { ')': '(', ']': '[' }, ABRE: Record<string, string> = { '(': ')', '[': ']' };

/** até onde vai o termo colado à barra, para um lado: letras, números, expoentes, raiz, parênteses inteiros e "·" ou "." entre letras */
function anda(s: string, i: number, d: 1 | -1): number {
  const par = d === 1 ? ABRE : FECHA;
  for (;;) {
    const c = s[i];
    if (c === undefined) return i;
    if (par[c]) {
      let k = i, fundo = 0;
      do { if (s[k] === c) fundo++; else if (s[k] === par[c]) fundo--; k += d; } while (fundo && s[k] !== undefined);
      if (fundo) return i;
      i = k;
    } else if (LETRA.test(c) || MIUDO.test(c) || /[\d√_'’′]/.test(c)
      || (c === ',' && /\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1] || '')) || (/[·.]/.test(c) && LETRA.test(s[i - 1] || '') && LETRA.test(s[i + 1] || ''))) i += d;
    else return i;
  }
}
const nomes = (x: string) => x.replace(/_[A-Za-z0-9]+/g, '#').split(/[^A-Za-zÀ-ÖØ-öø-ÿα-ωΔ∆Φπℏℓ#]+/).filter(Boolean);
const soUnidade = (x: string) => !/[₀-₉ₐ-ₜ]/.test(x) && nomes(x).every((n) => UNIDADES.has(n));
const concentracao = (x: string) => /^(?:\[[^[\]]+\][²³⁴⁰¹⁵-⁹]*)+$/.test(x);

/** concentração em porcentagem (massa por volume) e nomes de isômeros: a barra não divide */
const NOTACAO = /^(?:[mpv]\/[mpv]|R\/S|S\/R|E\/Z|Z\/E|D\/L|M\/s|S\/c?m)$/i;
const PALAVRA = /[a-zà-öø-ÿ]{3,}|^[A-Z]{3,}$/;
/** pressão, volume, temperatura e mols com índice ("P1V1/V2"): não são fósforo e vanádio */
const GASES = /^(?=.*\d)(?:[PVTn]\d?){1,3}$/;
/** o que vem embaixo numa unidade ("10m/s", "5g/L") */
const POR_UNIDADE = /^\(?(?:s|h|min|[mdk]?L|l|k?g|mol|[cdk]?m|K|°?C|N|J|dia|ano|hab)[²³]?(?![A-Za-z])/;
const FUNCAO = /(?:^|[^A-Za-z])(?:sen|cos|tg|ln|log)[₀-₉]*$/; // "1/ln 2": o de baixo continua depois do espaço
/** a barra está dentro de um expoente ou índice ("e^(−x²/2)"): quem desenha o expoente cuida dela */
function noExpoente(s: string, i: number): boolean {
  for (let k = i - 1, fundo = 0; k > 0; k--) { if (s[k] === ')') fundo++; else if (s[k] === '(' && fundo-- === 0) { if (/[\^_]/.test(s[k - 1])) return true; fundo = 0; } }
  return false;
}

function naResposta(s: string, materia: string, frase: boolean): ParteFracao[] {
  const out: ParteFracao[] = [];
  let ult = 0;
  for (const m of s.matchAll(/ ?\/ ?/g)) {
    const sep = m[0], barra = m.index!;
    let b = anda(s, barra + sep.length, 1);
    let a = anda(s, barra - 1, -1) + 1;
    if (a < ult || a >= barra || b <= barra + sep.length) continue;
    if (s[a - 1] === '^' || noExpoente(s, barra)) continue;
    if (s[b] === '^') b = s[b + 1] === '(' ? anda(s, b + 1, 1) : b + (/^\^[−-]?[\dA-Za-z]+/.exec(s.slice(b))?.[0].length || 0);
    let n = s.slice(a, barra);
    const d = s.slice(barra + sep.length, b), conc = concentracao(n) && concentracao(d);
    if (sep !== '/' && !conc) continue;
    if (/[A-Za-zÀ-ÿ\d]/.test(s[b] || '') || /[A-Za-zÀ-ÿ\d]/.test(s[a - 1] || '')) continue; // termo que não foi lido inteiro
    if (!conc) {
      const lados = [...nomes(n), ...nomes(d)];
      // "2mg/A": o número colado nas letras é coeficiente (com unidade, há um espaço); "m/(mnp)": letras juntas no parêntese são um produto
      const produto = (/^\d+(?:,\d+)?[A-Za-z]/.test(n) && !POR_UNIDADE.test(d)) || /^\([a-zA-Z]{2,4}\)$/.test(d);
      if (!lados.length || (!produto && soUnidade(n) && soUnidade(d)) || (/^\((.+)\)$/.test(d) && soUnidade(n) && UNIDADES.has(d.slice(1, -1))) || nomes(n).some((x) => PALAVRA.test(x)) || (!produto && nomes(d).some((x) => PALAVRA.test(x))) || FUNCAO.test(d) || /^(?:e|ou)$/i.test(n) || /^(?:e|ou)$/i.test(d)) continue;
      if (materia === 'qui' && ((especie(n, true) && especie(d, true) && !(GASES.test(n) && GASES.test(d))) || NOTACAO.test(`${n}/${d}`.replace(/[()]/g, '')))) continue;
      // o número escrito antes, com espaço, multiplica a letra: "2 CGmM/B²", "√5 x²/5"
      const coef = /(?:^|[\s(=])((?:\d+(?:,\d+)?)?(?:√\d+)? )$/.exec(s.slice(ult, a));
      if (coef && coef[1].trim() && frase && !coef[1].includes('√')) continue;
      if (coef && coef[1].trim()) { a -= coef[1].length; n = s.slice(a, barra); }
    }
    if (a > ult) out.push({ t: 'txt', v: s.slice(ult, a) });
    const inteiro = (x: string) => x[0] === '(' && fechaNoFim(x);
    const pn = inteiro(n), pd = inteiro(d);
    out.push({ t: 'frac', n: pn ? n.slice(1, -1) : n, d: pd ? d.slice(1, -1) : d, orig: s.slice(a, b), sep, ...(pn ? { pn } : {}), ...(pd ? { pd } : {}) });
    ult = b;
  }
  if (ult < s.length || !out.length) out.push({ t: 'txt', v: s.slice(ult) });
  return out;
}
/** o parêntese que abre o termo é o mesmo que o fecha: "(a + b)", e não "(a)(b)" */
function fechaNoFim(x: string): boolean {
  let fundo = 0;
  for (let i = 0; i < x.length; i++) { if (x[i] === '(') fundo++; else if (x[i] === ')' && !--fundo) return i === x.length - 1; }
  return false;
}

export function fracoesDaResposta(texto: string, materia?: string, frase = false): ParteFracao[] {
  const ps = partesFracao(texto, materia);
  return materia && /^(?:mat|fis|qui)$/.test(materia) ? ps.flatMap((p) => (p.t === 'txt' && p.v.includes('/') ? naResposta(p.v, materia, frase) : [p])) : ps;
}
