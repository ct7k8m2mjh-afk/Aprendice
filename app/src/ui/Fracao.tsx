import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { ehFracaoUnicode, partesFracao, type ParteFracao } from '../logica/fracao';
import { fracoesDaResposta } from '../logica/fracaoResposta';
import { partesNotacao } from '../logica/notacao';
import { miudos, trechoMao } from './maoGlifos';

/**
 * Mostra o texto com as frações empilhadas (numerador, barra, denominador), montadas pelo layout (guia tipográfico),
 * e com expoente, índice e fórmula química de verdade (logica/notacao.ts: "10^−2", "V_R", "H2SO4", "H+").
 * Divisão com "÷" ou "/" entre espaços também empilha (comando 20). Notação de nuclídeo ("207/82 Pb") sai como
 * índices antes do símbolo, sem barra.
 * O texto não muda: o sinal escrito ("/", " ÷ ", "^", "_") e os parênteses que o layout tira continuam no documento,
 * escondidos, para leitor de tela, copiar e colar e testes.
 */
export function comFracoes(texto: string, inteira = false, titulo = false, mao = false): ReactNode {
  if (mao) return <NaMao.Provider value><TextoComFracoes texto={texto} inteira={inteira} titulo={titulo} /></NaMao.Provider>;
  return <TextoComFracoes texto={texto} inteira={inteira} titulo={titulo} />;
}

/** O texto está na letra à mão (Caveat: item de fórmula do "No caderno"). Os sinais que a Caveat não tem (Δ, setas, √,
 *  letras gregas, números pequenos) saem desenhados no traço da caneta, na altura das letras vizinhas (ui/maoGlifos.tsx),
 *  como na resolução animada; antes vinham de outra fonte, maiores e fora da linha (pedido do dono, 27/11/2026). */
const NaMao = createContext(false);

/* Conta dentro de texto e de título (dono, 27/11/2026, opção B): "o usuário não consegue distinguir o que é conta e o
   que é texto". A expressão ("s × t", "v = λ · f", "ax² + bx + c = 0", "Δs", "Δ ≥ 0") vai num <span class="mt"> na letra à
   mão do caderno (Caveat, tinta do caderno; tipografia.css), com os sinais desenhados, e não quebra no meio. */
const OP = '[×=+−·÷<>≤≥≠≈]', OPF = '[×=+−·÷<>≤≥≠≈/]';
/* Varredura de 22/12/2026: a conta não pode mudar de letra no meio. O número leva os espaços de milhar ("25 000 000") e a
   unidade que o segue ("500 mL", "0,8 g/cm³", "4 cm"); a letra leva o parêntese da função ("f(x)", "g(3)"), e um parêntese
   só de conta ("(x − 1)²") faz parte dela. A fração no meio da conta ("d = m/V") também vai na letra dela, empilhada; a
   fração sozinha ("a/b"), sem outro sinal, continua no texto. Palavra curta ("ou", "em", "de") não é letra de conta. */
const ESP = '[ \\u00a0\\u202f\\u2009]';
const MIUDO = '(?:[₀-₉⁰-⁹²³¹ⁿ⁻⁺ᵃ-ᶻᵥˣʸ]+|\\^(?:\\([^()\\n]{1,14}\\)|[−-]?[\\dA-Za-z]+(?:,\\d+)?)|_(?:\\{[^{}\\n]{1,14}\\}|[A-Za-z0-9]{1,4}))*';
const NAO_LETRA = '(?![A-Za-zÀ-ÿ\\d])';
const UN1 = '(?:°C|(?:k|c|m|d|M|G|h|µ|μ|n)?(?:m|g|L|J|W|V|A|N|Pa|Hz|mol|cal|C)|h|min|s|K|atm|rad)(?:[²³]|⁻[¹²³])?';
const UNIDADE = `(?:%|°(?!C)|${ESP}?${UN1}(?:[/·]${UN1})*${NAO_LETRA})`;
const NUMERO = `(?:\\d{1,3}(?:${ESP}\\d{3})+(?!\\d)|\\d+)(?:,\\d+)?`;
const CURTA = '(?!(?:ou|em|de|do|da|no|na|os|as|se|ao|um|eu|me|te|já|só|já|en|in|an|ol|al|il)(?![A-Za-zÀ-ÿ]))';
// um parêntese dentro do outro também é da conta ("−40/(2 · (−1))"); o colchete é a concentração ("[H⁺]", "k[A]ᵃ[B]ᵇ")
const DENTRO = `\\((?![^()]*[A-Za-zÀ-ÿ]{4})(?:[^()\\n;:?]|\\([^()\\n;:?]{1,14}\\)){1,28}\\)${MIUDO}`;
const COLCHETE = `(?:\\[(?![^\\[\\]]*[a-zà-ÿ]{3})[^\\[\\]\\n;:?]{1,28}\\]${MIUDO})+`;
// módulo ("|2x − 1| = 5"): colado nas barras, para não pegar barra que separa itens
const MODULO = '\\|(?! )(?![^|]*[A-Za-zÀ-ÿ]{4})[^|\\n;:?]{1,20}(?<! )\\|';
const RAIZ = `√(?:${NUMERO}|[A-Za-z]|${DENTRO})`;
const LETRA = `(?:(?:sen|cos|tg|√)[²³]?|log(?:[₀-₉]+|_[A-Za-z0-9]+)?)(?:${DENTRO}|${COLCHETE}| (?:${NUMERO}°?[a-zα-ω]?|[A-Za-zα-ω])${NAO_LETRA})|(?:[A-Z][₀-₉]){2,3}|${CURTA}[ΔΣ√]?[A-Za-zα-ωΩΔλℓ]{1,2}°?${MIUDO}(?:'(?=\\s?[+−·=×÷)]))?(?:${DENTRO}|${COLCHETE}|${RAIZ})?`;
const TOK = `[−+√]?(?:…|${DENTRO}(?:${DENTRO}|[A-Za-z]${NAO_LETRA})?|${COLCHETE}|${MODULO}|${LETRA}|${NUMERO} (?:sen|cos|tg|log)(?:[²³]|[₀-₉]+)? (?:${NUMERO}°?[a-zα-ω]?|[A-Za-zα-ω])${NAO_LETRA}|${NUMERO}(?:${RAIZ}|${UNIDADE}|${DENTRO}|[A-Za-zα-ω]{0,2}${MIUDO}(?:${DENTRO}|${UNIDADE}|${RAIZ})?)…?|R\\$ ?${NUMERO})`;
/* reação química inteira ("CH₄ + 2 O₂ → CO₂ + 2 H₂O"): dos dois lados da seta só há fórmulas, com coeficiente, carga e estado */
const SUBST = '(?:(?:\\d{1,2}|[½⅓¼⅔¾]|\\d/\\d) )?(?:[A-Z][a-z]?[₀-₉]*|e(?=⁻)|\\((?:[A-Z][a-z]?[₀-₉]*)+\\)[₀-₉]*|(?<=[A-Za-z₀-₉])[=–≡](?=[A-Z]))+[⁰¹²³⁴-⁹⁺⁻]*(?:\\((?:g|l|s|aq|v)\\))?';
const RE_REACAO = `(?:${SUBST}(?: \\+ ${SUBST})* ?(?:→|⇌) ?${SUBST}(?: \\+ ${SUBST})*)`;
// sinal com espaço dos dois lados ou de nenhum: em "10 L e −73 °C" o menos é do número, não liga "e" a "73"
// e " =CH₂" depois de palavra é a ligação dupla da estrutura
const SINAL = `(?: ${OPF} |${OPF}|[=≈≠≤≥<>] ?| [=≈≠≤≥<>](?![A-Z\\s]))`;
// parêntese só de conta com expoente ou sob a raiz ("(sen x + cos x)²", "√(a + b)"), sozinho na frase
const SO_CONTA = '\\((?![^()]*[A-Za-zÀ-ÿ]{4})[^()\\n;:?]{3,28}\\)', PAR_EXP = `(?:${SO_CONTA}[²³ⁿ]|√${SO_CONTA})`;
const RE_EXPR = new RegExp(`(?<![\\wÀ-ÿ/]|\\+ )${RE_REACAO}(?![\\wÀ-ÿ₀-₉⁰-⁹⁺⁻–])|(?<![\\wÀ-ÿ/])(?:${TOK}(?:${SINAL}${TOK})+|${PAR_EXP}|Δ[A-Za-z]*|(?:\\d*π)?(?!m[²³])[A-Za-z][²³ⁿ](?:/\\d+)?)(?![\\wÀ-ÿ$⁺⁻])`, 'gu');
/** expressão matemática dentro de uma frase: precisa de um operador entre termos curtos, ou de um Δ, ou de "x²" */
export function partesExpressao(s: string): { v: string; conta: boolean }[] {
  const out: { v: string; conta: boolean }[] = [];
  let ult = 0;
  RE_EXPR.lastIndex = 0;
  for (let m = RE_EXPR.exec(s); m; m = RE_EXPR.exec(s)) {
    // conta precisa de uma letra ou de um sinal ("2 + 3" entre números também é conta); palavra sozinha não é
    // e só "/" não basta: "a/b", "km/h" e "1998/99" ficam no texto
    // ligação dupla de uma estrutura ("O=O", "CH₂=CH–CH₃") não é igualdade
    if (/^[A-Z(][A-Za-z₀-₉()]*(?:=[A-Z(][A-Za-z₀-₉()]*)+$/.test(m[0])) continue;
    if (!/[→⇌]/.test(m[0]) && !new RegExp(OP).test(m[0]) && !/^(?:Δ|(?:\d*π)?[A-Za-z][²³ⁿ](?:\/\d+)?$)/.test(m[0])) continue;
    if (m.index > ult) out.push({ v: s.slice(ult, m.index), conta: false });
    out.push({ v: m[0], conta: true });
    ult = m.index + m[0].length;
  }
  if (ult < s.length) out.push({ v: s.slice(ult), conta: false });
  return out;
}
/** texto do cartão com as contas na letra à mão: a conta é separada ANTES das frações, dos índices e dos expoentes, para ir
 *  inteira na mesma letra (antes "d = m/V" ficava metade em cada letra) */
// "sen 30°" não se parte no fim da linha (fora de fração, que já não quebra)
const SENO = /(?<![/÷]\s?)\b(sen|cos|tg) (?=[\d,]+°(?!\s*[/÷]))/g;
const SEM_CONTA = new Set(['por', 'ing', 'his']);
function TextoComContas({ texto, titulo }: { texto: string; titulo?: boolean }) {
  const materia = useContext(MateriaDoTexto);
  const maiusc = useContext(IndiceMaiusculo) || materia === 'fis';
  // matéria de texto não tem conta: "UK × US" e "sujeito + verbo" ficam na letra da frase
  if (materia && SEM_CONTA.has(materia)) return <>{desenhaFracoes(texto, materia, false, titulo, false, maiusc)}</>;
  const partes = partesExpressao(texto);
  // trava: separar a conta não pode mudar nenhuma fração ("16√3/4" não vira 16√(3/4), "N/C" depois do número é unidade)
  const frs = (v: string) => partesFracao(v, materia, false, titulo).flatMap((f) => (f.t === 'frac' ? [f.n + '|' + f.d] : f.t === 'nuc' ? [f.a + '!' + f.z] : []));
  if (partes.some((p) => p.conta) && frs(texto).join('\n') !== partes.flatMap((p) => frs(p.v)).join('\n')) {
    return <>{desenhaFracoes(texto, materia, false, titulo, false, maiusc)}</>;
  }
  const quantas = (v: string) => partesFracao(v, materia, false, titulo).filter((f) => f.t !== 'txt').length;
  // as passagens da conta comprida ("Q = 500 × 1 × 10", "= 5 000 cal"; a letra do começo não fica sozinha); se separar mudar alguma fração ("a/sen A = b/sen B"), ela fica inteira
  const passagens = (v: string) => { const l = v.split(/(?<!^.{1,4}) (?=[=≈→⇌] )/); return quantas(v) === l.reduce((n, x) => n + quantas(x), 0) ? l : [v]; };
  const desenha = (v: string) => desenhaFracoes(v.replace(SENO, '$1\u00a0'), materia, false, titulo, true, maiusc);
  // parêntese aberto antes da conta ("(π = 3)") não fica sozinho no fim da linha
  const abre = (i: number) => !!partes[i]?.conta && !!partes[i - 1] && !partes[i - 1].conta && partes[i - 1].v.endsWith('(');
  const marca = (p: { v: string }, i: number) => {
    const longa = p.v.length > 26;
    // "cola": termina em fração ou em π e vem pontuação: sem folga antes dela (nas outras a letra à mão, inclinada, já ocupa a folga)
    const cola = /^[.,;:!?)]/.test(partes[i + 1]?.v || '') && (/π$/.test(p.v) || partesFracao(p.v, materia, false, titulo).at(-1)?.t === 'frac');
    // conta comprida passa para a linha de baixo só antes de "=", "≈" ou seta: cada passagem fica inteira (22/12/2026)
    return <span key={i} className={'mt' + (longa ? ' mt-longa' : '') + (cola ? ' cola' : '')}><NaMao.Provider value>{longa
      ? passagens(p.v).map((q, j) => <Fragment key={j}>{j > 0 && ' '}<span className="mt-p">{desenha(q)}</span></Fragment>)
      : desenha(p.v)}</NaMao.Provider></span>;
  };
  return <>{partes.map((p, i) => (p.conta
    ? (abre(i) && p.v.length <= 26 ? <span key={i} className="nq">({marca(p, i)}</span> : marca(p, i))
    : <Fragment key={i}>{desenhaFracoes(abre(i + 1) && partes[i + 1].v.length <= 26 ? p.v.slice(0, -1) : p.v, materia, false, titulo, false, maiusc)}</Fragment>))}</>;
}
/** texto com as contas marcadas (título e texto do cartão de teoria) */
export function comContasMarcadas(texto: string, titulo = false): ReactNode {
  return <TextoComContas texto={texto} titulo={titulo} />;
}
/** Matéria do texto mostrado (revisão de 21/11/2026, dados R1): nas matérias de texto (Português, História, Geografia,
 *  Filosofia e Sociologia, Inglês) a barra entre números fora de conta é data, lei ou período, não fração. A tela da
 *  matéria e a correção da questão dizem qual é; fora delas vale a regra geral. */
export const MateriaDoTexto = createContext<string | undefined>(undefined);

/** Física (pedido do dono, 27/11/2026): grandeza maiúscula com índice escrito sem "_" ("R1", "V2", "E0") também tem o
 *  índice menor e mais baixo. Vale quando a matéria do texto é Física (MateriaDoTexto) ou a tela diz (teoria de Física). */
export const IndiceMaiusculo = createContext(false);

function TextoComFracoes({ texto, inteira, titulo }: { texto: string; inteira?: boolean; titulo?: boolean }) {
  const materia = useContext(MateriaDoTexto);
  const maiusc = useContext(IndiceMaiusculo) || materia === 'fis';
  return <>{desenhaFracoes(texto, materia, inteira, titulo, useContext(NaMao), maiusc)}</>;
}

/** A correção (a resposta grande e, com `frase`, as explicações): empilha também a fração de letras ("ab/(1 − a)"), que numa frase ficaria na linha (logica/fracaoResposta.ts) */
export function FracoesDaResposta({ texto, frase }: { texto: string; frase?: boolean }) {
  const materia = useContext(MateriaDoTexto);
  return <>{desenhaFracoes(texto, materia, false, false, false, useContext(IndiceMaiusculo) || materia === 'fis', fracoesDaResposta(texto, materia, frase))}</>;
}

/** `titulo`: o texto é o título do passo (passada 10 C3: "Calcule T/V em cada ponto" empilha) */
function desenhaFracoes(texto: string, materia?: string, inteira = false, titulo = false, mao = false, maiusc = false, partes = partesFracao(texto, materia, inteira, titulo)): ReactNode {
  if (partes.length === 1 && partes[0].t === 'txt') return comNotacao(texto, mao, maiusc);
  return partes.map((p, i) => p.t === 'txt' ? <Fragment key={i}>{comNotacao(p.v, mao, maiusc)}</Fragment> : p.t === 'nuc' ? (
    // nuclídeo: número de massa em cima e número atômico embaixo, à esquerda do símbolo, sem barra
    <span key={i} className="nuc">
      <span className="nuc-a">{p.a}</span><span className="sr">/</span><span className="nuc-z">{p.z}</span><span className="sr"> </span>
    </span>
  ) : <Fracao key={i} p={p} />);
}

/** fração empilhada; numerador e denominador podem ter outra fração dentro ("(x ÷ 6) ÷ (1 − x²)") */
export function Fracao({ p, n, d, className = 'frac', props }: {
  p: Extract<ParteFracao, { t: 'frac' }>; n?: ReactNode; d?: ReactNode; className?: string; props?: Record<string, unknown>;
}) {
  // fração do Unicode ("½"): os algarismos desenhados ficam fora do texto, que continua o caractere dos dados
  // (revisão de 21/11/2026, questão-correção 2 R4)
  if (ehFracaoUnicode(p.orig)) return (
    <span className={className} {...props}>
      <span className="frac-n" data-p="n" aria-hidden="true">{n ?? p.n}</span>
      <span className="frac-d" data-p="d" aria-hidden="true">{d ?? p.d}</span>
      <span className="sr">{p.orig}</span>
    </span>
  );
  return (
    <span className={className} {...props}>
      {p.pn && <span className="sr">(</span>}
      <span className="frac-n" data-p="n">{n ?? <TextoComFracoes texto={p.n} inteira />}</span>
      {p.pn && <span className="sr">)</span>}
      <span className="sr">{p.sep ?? '/'}</span>
      {p.pd && <span className="sr">(</span>}
      <span className="frac-d" data-p="d">{d ?? <TextoComFracoes texto={p.d} inteira />}</span>
      {p.pd && <span className="sr">)</span>}
    </span>
  );
}

/** expoente, índice e fórmula química (o sinal escrito fica escondido). Fração dentro do expoente ou do índice
 *  ("(½)^(t/6)", "2^(t/20)", "log₁/₂ x") também sai empilhada, pequena (revisão de 21/11/2026, matérias-2 R1). */
export function comNotacao(s: string, mao = false, maiusc = false): ReactNode {
  const ps = partesNotacao(s, maiusc);
  if (ps.length === 1 && ps[0].t === 'txt') return comFracaoMiuda(s, mao);
  return ps.map((p, i) => {
    if (p.t === 'txt') return <Fragment key={i}>{comFracaoMiuda(p.v, mao)}</Fragment>;
    const temFrac = p.v.includes('/') && partesFracao(p.v).some((x) => x.t === 'frac');
    const v = temFrac ? comFracoes(p.v, false, false, mao) : mao ? trechoMao(p.v, `n${i}`) : p.v;
    const cls = temFrac ? ' nt-frac' : '';
    return (
      <Fragment key={i}>
        {p.pre && <span className="sr">{p.pre}</span>}
        {p.t === 'sup' ? <sup className={'nt-sup' + cls}>{v}</sup> : <sub className={'nt-sub' + cls}>{v}</sub>}
        {p.pos && <span className="sr">{p.pos}</span>}
      </Fragment>
    );
  });
}

// fração escrita com algarismos já sobrescritos ou subscritos do Unicode ("log₁/₂ x", "t₁/₂", "x¹/²")
const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const RE_FRAC_MIUDA = /([₀-₉]+)\/([₀-₉]+)|([⁰¹²³⁴-⁹]+)\/([⁰¹²³⁴-⁹]+)/g;
const algarismos = (x: string) => [...x].map((c) => String(Math.max(SUBS.indexOf(c), SUPS.indexOf(c)))).join('');

/** "₁/₂" vira índice com a fração empilhada. O texto do documento continua o dos dados ("₁/₂", escondido para leitor
 *  de tela, copiar e colar e testes); os algarismos desenhados vêm do CSS (atributo data-v), fora do texto. */
function comFracaoMiuda(s: string, mao = false): ReactNode {
  if (!/[₀-₉⁰-⁹¹²³]\/[₀-₉⁰-⁹¹²³]/.test(s)) return semQuebraNaRelacao(s, mao);
  const out: ReactNode[] = [];
  let ult = 0;
  RE_FRAC_MIUDA.lastIndex = 0;
  for (let m = RE_FRAC_MIUDA.exec(s); m; m = RE_FRAC_MIUDA.exec(s)) {
    const sub = m[1] != null;
    const n = algarismos(sub ? m[1] : m[3]), d = algarismos(sub ? m[2] : m[4]);
    if (m.index > ult) out.push(semQuebraNaRelacao(s.slice(ult, m.index), mao));
    const Tag = sub ? 'sub' : 'sup';
    out.push(
      <Fragment key={m.index}>
        <Tag className={(sub ? 'nt-sub' : 'nt-sup') + ' nt-frac'} aria-hidden="true">
          <span className="frac"><span className="frac-n frac-v" data-v={n} /><span className="frac-d frac-v" data-v={d} /></span>
        </Tag>
        <span className="sr">{m[0]}</span>
      </Fragment>,
    );
    ult = m.index + m[0].length;
  }
  if (ult < s.length) out.push(semQuebraNaRelacao(s.slice(ult), mao));
  return out;
}

/** Relação curta ("q < 0", "Q > 0", "x ≤ 2", "v = 0") não quebra no meio da linha (revisão de 21/11/2026, 4ª passada T4:
 *  "q <" ficava no fim de uma linha e o "0" ia para a seguinte). O texto não muda: só um <span> que não quebra. */
/* Também não quebram (varredura de 22/12/2026: "100 / 000 cm", "1 : 25 / 000", "3,8 × / 10⁻²⁴", "0,8 / m", "- / ion"): número com
   espaço de milhar, escala, potência de dez, número com a unidade e sufixo com hífen. */
const UNID_TX = '(?:km|cm|mm|m|kg|mg|g|mL|L|mol|kJ|J|kcal|cal|N|W|V|A|kPa|Pa|atm|Hz|K|°C|h|min|s)[²³]?(?![A-Za-zÀ-ÿ\\d])';
const RE_RELACAO = new RegExp('(?<![^\\s(])([^\\s()]{1,8}) ([<>=≤≥≠≈]) ([^\\s()]{1,8})(?=$|[\\s,;.:)])'
  + `|(?<![\\d,.])(?:\\d+ : )?\\d{1,3}(?: \\d{3})+(?!\\d)(?: ${UNID_TX})?|(?<![\\d,.])\\d+ : \\d+|\\d+(?:,\\d+)? × 10(?!\\d)|(?<![\\d,.])\\d+(?:,\\d+)? ${UNID_TX}`
  + '|(?<![^\\s(,;+/])-[a-zà-ÿ]{2,}', 'g');
const TEM_JUNTO = /[<>=≤≥≠≈×:]|\d \S|-[a-zà-ÿ]/;
function semQuebraNaRelacao(s: string, mao = false): ReactNode {
  const tx = (x: string, k: string): ReactNode => (mao ? <Fragment key={k}>{trechoMao(x, k)}</Fragment> : <Fragment key={k}>{miudos(x, k)}</Fragment>);
  if (!TEM_JUNTO.test(s)) return tx(s, 'm');
  const out: ReactNode[] = [];
  let ult = 0;
  RE_RELACAO.lastIndex = 0;
  for (let m = RE_RELACAO.exec(s); m; m = RE_RELACAO.exec(s)) {
    if (m.index > ult) out.push(tx(s.slice(ult, m.index), `a${m.index}`));
    out.push(<span key={`r${m.index}`} className="nq">{tx(m[0], `b${m.index}`)}</span>);
    ult = m.index + m[0].length;
  }
  if (!out.length) return tx(s, 'm');
  if (ult < s.length) out.push(tx(s.slice(ult), 'z'));
  return out;
}

/** Texto com negrito marcado por **…** (cartões de teoria de Português; revisão de 19/11/2026, item 2): o trecho sai em
 *  <b>, o resto pelas frações e notação de sempre. Os ** ficam nos dados; asterisco solto (sem par) continua texto. */
export function comNegrito(texto: string, marca = false): ReactNode {
  const f = (v: string) => (marca ? comContasMarcadas(v) : comFracoes(v));
  if (!texto.includes('**')) return f(texto);
  const ps = texto.split(/\*\*(.+?)\*\*/);
  return ps.map((v, i) => (i % 2 ? <b key={i} className="negrito">{f(v)}</b> : <Fragment key={i}>{f(v)}</Fragment>));
}
