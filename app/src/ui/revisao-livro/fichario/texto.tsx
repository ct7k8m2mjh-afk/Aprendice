/**
 * FICHÁRIO: o texto da lição pronto para a pauta. O texto é desenhado uma vez pelo `TextoLicao` (negrito, fração empilhada,
 * raiz, marca-texto do aluno) e vira HTML; depois ganha o acabamento do protótipo aprovado (m2b/app.js, `texto`):
 * - nenhuma conta parte no fim da linha: cada expressão inteira ("cos θ = 0", "α = θ − 180°", "−4/5") fica numa caixa
 *   que não quebra, e o "e" ou o "ou" que vem logo antes dela vai junto;
 * - o par de coordenadas, como (−1, 0), também não se parte;
 * - "≈", que nenhuma fonte do site tem, sai desenhado no traço da letra;
 * - o milhar ("1 110°") vem com o espaço fino sem quebra (U+202F), que as fontes do site não têm: na tela vai o espaço
 *   fino que elas têm (U+2009), com o número inteiro numa caixa que não quebra.
 * As palavras não mudam: o texto corrido continua igual ao de `textoPuro`, e as posições do marca-texto valem.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { fatiasDaConta } from '../../../logica/revisaoLivro';
import { TextoLicao } from '../TextoLicao';

const ATOMO = /^<span class="(?:frac lv-fr|lv-rz)/;

/** Frações e raízes (spans aninhados) viram um caractere só; as outras marcas viram barreiras. `V` é uma letra sozinha da
 *  conta (x, θ, α), nunca a de um sinal escrito em HTML ("&lt;"). */
const XP = (() => {
  const N = '(?:\\d+(?:,\\d+)?(?:\u202F\\d{3})*(?:°|π)?|\\d*kπ|π)', V = '(?:(?<!&[a-z]{0,6})[a-zA-Zθαπ](?![a-zA-Zà-úθα]))', FN = '(?:sen|cos|tg)²?',
    AT = '[\\uE000-\\uE0FF]', PAR = '\\((?:[^()\\uE100-\\uE8FF]){1,32}\\)²?', PAL = '(?:[a-zà-ú]+²)',
    UN = '(?: (?:rad|cm|raios?))?',
    ATOM = `(?:−?(?:${FN} (?:${N}|${V}|${AT})|${PAR}|${AT}|${N}|${V}|${PAL})²?${UN})`,
    OP = ' (?:=|\\+|−|·|≈|≠|&lt;|≤|&gt;|≥) ';
  const EXPR = new RegExp(`(?:(?:e|ou) )?${ATOM}(?:${OP}${ATOM})+|−${AT}`, 'g');
  // fora de uma conta, a função e o ângulo também ficam juntos ("cos 210°", "sen x")
  const FNA = new RegExp(`(?<![a-zà-ú])${FN} (?:${N}|${V}|${AT})`, 'g');
  return (h: string): string => {
    const at: string[] = [], bar: string[] = [];
    let t = '';
    for (let i = 0; i < h.length;) {
      if (h[i] === '<' && ATOMO.test(h.slice(i, i + 28))) {
        const re = /<\/?span\b[^>]*>/g; re.lastIndex = i;
        let d = 0, j = h.length;
        for (let m = re.exec(h); m; m = re.exec(h)) { d += m[0][1] === '/' ? -1 : 1; if (!d) { j = re.lastIndex; break; } }
        at.push(h.slice(i, j)); t += String.fromCharCode(0xE000 + at.length - 1); i = j; continue;
      }
      if (h[i] === '<') { const j = h.indexOf('>', i) + 1; bar.push(h.slice(i, j)); t += String.fromCharCode(0xE100 + bar.length - 1); i = j; continue; }
      t += h[i++];
    }
    // as barreiras primeiro (uma conta já protegida também vira barreira, e ela leva frações e raízes dentro)
    const volta = (x: string) => x.replace(/[\uE100-\uE8FF]/g, (c) => bar[c.charCodeAt(0) - 0xE100]).replace(/[\uE000-\uE0FF]/g, (c) => at[c.charCodeAt(0) - 0xE000]);
    t = t.replace(EXPR, (m) => {
      const pe = m.match(/^(?:e|ou) /), pre = pe ? pe[0] : '', corpo = m.slice(pre.length);
      const partes = corpo.split(' = ').map((x, k) => `<span class="lv-xc">${k ? '= ' : ''}${x}</span>`);
      bar.push(`<span class="lv-xp">${pre}${partes.join(' ')}</span>`);
      return String.fromCharCode(0xE100 + bar.length - 1);
    });
    t = t.replace(FNA, (m) => `<span class="lv-nw">${m}</span>`);
    return volta(volta(t));
  };
})();
/** par de coordenadas, como (−1, 0) ou (cos θ, sen θ) */
const semQuebraPar = (h: string) => h.replace(/\([^()<>]{1,16}, [^()<>]{1,16}\)(?![^<]*>)/g, (m) => `<span class="lv-nw">${m}</span>`);
const sinais = (h: string) => h.replace(/( ?)≈(?=( ?))(?![^<]*>)/g, (_, antes: string, depois: string) => `${antes}<span class="lv-aprox${antes && depois ? ' lv-entre' : ''}" role="img" aria-label="aproximadamente"><span>≈</span></span>`);
const milhar = (h: string) => h.replace(/(\d+)\u202F(\d{3})(?![^<]*>)/g, '<span class="lv-nw">$1<span class="lv-mil">\u2009</span>$2</span>');
/** o número de um passo no meio do parágrafo ("1)") vai junto da primeira palavra: não fica sozinho no fim da linha */
const numPasso = (h: string) => h.replace(/<b>\d\)<\/b> [^\s<]+/g, (m) => `<span class="lv-nw">${m}</span>`);
const acabamento = (h: string) => milhar(sinais(semQuebraPar(XP(numPasso(h)))));

const memo = new Map<string, string>();
function guarda(k: string, faz: () => string): string {
  let h = memo.get(k);
  if (h === undefined) { if (memo.size > 4000) memo.clear(); h = faz(); memo.set(k, h); }
  return h;
}

export interface OpTexto {
  /** marca-texto do aluno: trechos [começo, fim) do texto corrido */ faixas?: [number, number][];
  /** palavras da busca a destacar */ toks?: string[];
  /** trechos em negrito além dos marcados no texto */ fortes?: string[];
  /** só este trecho do texto */ recorte?: [number, number];
}
/** O texto da lição em HTML, pronto para uma linha da pauta. */
export function htmlLicao(t: string, o: OpTexto = {}): string {
  return guarda(JSON.stringify(['t', t, o.faixas || 0, o.toks || 0, o.fortes || 0, o.recorte || 0]),
    () => acabamento(renderToStaticMarkup(<TextoLicao t={t} marca={o.toks} fortes={o.fortes} faixas={o.faixas} recorte={o.recorte} />)));
}
/** O mesmo texto na letra à mão (fórmula da ficha, célula da tabela, resposta do exemplo). */
export function htmlMao(t: string): string {
  return guarda('m' + t, () => `<span class="lv-mao">${milhar(renderToStaticMarkup(<TextoLicao t={t} mao />))}</span>`);
}
/** A conta do exemplo à mão, em pedaços, um por igualdade ("a = b = c" vira "a", "= b", "= c"): o risco acha o número
 *  dentro do pedaço certo. */
export function htmlConta(conta: string): string {
  return guarda('c' + conta, () => `<span class="lv-mao">${fatiasDaConta(conta).map((x) => `<span class="lv-sg">${milhar(renderToStaticMarkup(<TextoLicao t={x} mao />))}</span>`).join(' ')}</span>`);
}

/** um elemento com o HTML do texto (o React não mexe dentro dele) */
export function Html({ h, c, tag: Tag = 'span', ...resto }: { h: string; c?: string; tag?: 'span' | 'p' | 'div' } & Record<string, unknown>) {
  return <Tag className={c} dangerouslySetInnerHTML={{ __html: h }} {...resto} />;
}
