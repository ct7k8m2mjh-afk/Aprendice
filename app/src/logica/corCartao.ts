import { contraste, mistura } from './contraste';
import type { Veredito } from './correcao';

/**
 * PROPOSTA (chave temporária "cor=materia", logica/proposta.ts): o cartão do flashcard na cor da matéria dele, não no
 * lima (ordem do dono, 17/12/2026: "A COR DO FLASH CARD TEM QUE SER A COR DA MATÉRIA"). O cartão é o mesmo nos dois
 * temas, como o lima. Tudo calculado aqui a partir da paleta aprovada (docs/cores/paleta.json), por contraste:
 *   texto      creme (#FCFAF5) ou tinta (#2B2722), o que tiver mais contraste com a principal (nunca branco nem preto
 *              puros; todas as nove passam de 4,5:1, o teste corCartao confere)
 *   fraco      o texto um pouco apagado, só até onde ainda dá 4,5:1 (letra pequena)
 *   folha      a faixa de baixo (campo, Corrigir, Não sei; "Curtiu"): o fundo suave claro da matéria; no tema escuro um
 *              pouco mais da principal (o cartão é o mesmo, a faixa só acompanha o tom do escuro, como no lima)
 *   res        a cor de cada resultado (faixa, anel e círculo do ícone): o verde, o âmbar e o vermelho do site, escurecidos
 *              (cartão claro) ou clareados (cartão escuro) no menor passo que chega a 3:1 contra a principal. A LETRA do
 *              resultado fica na cor do texto do cartão (o verde ou o vermelho sobre a cor da matéria não seria legível
 *              em todas); a cor do resultado fica no círculo do ícone, na faixa do alto e no anel.
 *   grafia     o vermelho de "Faltou o acento." e do trecho que faltou na palavra certa: o mesmo ajuste, 3:1 (texto grande).
 *              Nos cartões escuros ele clareia até virar rosa (o vermelho vivo não chega a 3:1 em Química, Português e
 *              Geografia); por isso a chave "aviso" leva ao dono duas saídas:
 *   grafiaFolhaC/E  (aviso=a) o vermelho do site (#B3261E) sobre a faixa clara de baixo, tema claro e escuro (≥ 4,5:1)
 *   grafiaMarca    (aviso=c) a letra que faltou nos cartões escuros: o vermelho do site sobre um marca-texto creme (≥ 4,5:1)
 *   ic         o círculo do ícone do resultado no verde, âmbar ou vermelho do site, sem clarear (o fio da cor do texto em
 *              volta dele dá o contraste com o cartão; assim certo e errado não viram dois tons pastel parecidos)
 *   botao      o botão do próximo dentro do cartão: tinta nos cartões claros, creme nos escuros (contorno visível)
 */
export const CREME = '#FCFAF5';
export const TINTA = '#2B2722';
const ALVO_TEXTO = 4.5;
const ALVO_GRANDE = 3;

export interface CorCartao {
  fundo: string; texto: string; fraco: string; escuro: boolean;
  folhaClaro: string; folhaEscuro: string; fio: string;
  grafia: string; grafiaFolhaC: string; grafiaFolhaE: string; grafiaMarca: string; botao: string; botaoTx: string; quadro: string; quadroTx: string;
  res: Record<Veredito, { f: string; g: string; ic: string; icg: string }>;
}

/** A cor base, escurecida (cartão claro) ou clareada (cartão escuro) no menor passo que chega ao alvo contra o fundo. */
export function tomContra(base: string, fundo: string, escuro: boolean, alvo = ALVO_GRANDE): string {
  if (contraste(base, fundo) >= alvo) return base;
  const extremo = escuro ? '#FFFFFF' : '#000000';
  for (let k = 2; k <= 100; k += 2) {
    const c = mistura(extremo, k / 100, base);
    if (contraste(c, fundo) >= alvo) return c;
  }
  return escuro ? CREME : TINTA;
}

/** a letra de mais contraste sobre a cor */
const letraSobre = (cor: string) => (contraste(cor, CREME) >= contraste(cor, TINTA) ? CREME : TINTA);

const cache = new Map<string, CorCartao>();
export function corDoCartao(principal: string, fundoClaro: string): CorCartao {
  const k = principal + fundoClaro;
  const c0 = cache.get(k);
  if (c0) return c0;
  const texto = letraSobre(principal);
  const escuro = texto === CREME;
  let fraco = texto;
  for (const a of [0.8, 0.85, 0.9, 0.95]) { const f = mistura(texto, a, principal); if (contraste(f, principal) >= ALVO_TEXTO) { fraco = f; break; } }
  const res = {} as CorCartao['res'];
  for (const [v, base] of [['certo', '#0A7550'], ['quase', '#C98A00'], ['errado', '#B3302A']] as [Veredito, string][]) {
    const f = tomContra(base, principal, escuro);
    res[v] = { f, g: letraSobre(f), ic: base, icg: letraSobre(base) };
  }
  const folhaEscuro = mistura(principal, 0.24, fundoClaro);
  const out: CorCartao = {
    fundo: principal, texto, fraco, escuro,
    folhaClaro: fundoClaro, folhaEscuro,
    fio: mistura(texto, 0.5, principal),
    grafia: tomContra('#B3261E', principal, escuro),
    grafiaFolhaC: tomContra('#B3261E', fundoClaro, false, ALVO_TEXTO), grafiaFolhaE: tomContra('#B3261E', folhaEscuro, false, ALVO_TEXTO),
    grafiaMarca: tomContra('#B3261E', CREME, false, ALVO_TEXTO),
    botao: escuro ? CREME : TINTA, botaoTx: escuro ? TINTA : CREME,
    quadro: escuro ? principal : fundoClaro, quadroTx: escuro ? CREME : TINTA,
    res,
  };
  cache.set(k, out);
  return out;
}
