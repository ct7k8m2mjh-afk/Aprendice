import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { MateriaCarregada } from '../../dados/conteudo';
import type { ProvaCompleta } from '../../dados/provasCompletas';
import type { Estado, SimuladoAndamento, SimuladoFeito } from '../../estado/tipos';
import { atualiza } from '../../estado/loja';
import { ehRodadaDireta, filaDeRefazer, POR_VEZ, proximaRodada, refeitasDe, respostasDaRodada, rodadasDe, type Refeita } from '../../logica/refazer';
import { planoRefazer, REFAZER } from '../../logica/simulados';
import { abreSimulado, andamentoDaProva } from '../../logica/simuladosAndamento';
import { Icone } from '../Icone';

/** O que o botão de refazer abre agora, e o que já foi refeito neste resultado (logica/refazer.ts). */
export interface Rodada {
  ids: string[];
  /** a caneta circula as questões da rodada (há mais de seis para refazer) */
  circula: boolean;
  /** já existe uma rodada começada e não terminada: o botão continua dela, e `ids` são as que faltam responder nela */
  comecada: boolean;
  /** a rodada ficou pela metade: já tem resposta, e ainda falta alguma */
  metade: boolean;
  refeitas: Map<string, Refeita>;
  /** as questões da última rodada entregue, na ordem da prova, e se a caneta as tinha circulado; quantas rodadas já houve */
  ultima: string[];
  ultimaCirculada: boolean;
  feitas: number;
  /** a prova não carregou: sem ela não dá para escolher nem abrir as questões */
  semProva: boolean;
}

export function useRodada(e: Estado, f: SimuladoFeito | undefined, prova: ProvaCompleta | null | undefined, todas: MateriaCarregada[] | null): Rodada | null {
  const { simuladosFeitos, simulado, simuladosPendentes } = e;
  return useMemo(() => {
    const daProva = f?.itens[0]?.p;
    // ao trocar de resultado sem recarregar, a prova anterior ainda está na mão por um instante: ela não serve para este
    if (!f || !todas || (daProva && (prova === undefined || (prova && prova.id !== daProva)))) return null;
    const rodadas = rodadasDe(f.ts, simuladosFeitos), refeitas = refeitasDe(rodadas);
    const naProva = new Map((prova?.questoes || []).map((q) => [q.id, q]));
    const doItem = new Map(f.itens.map((x) => [x.id, x]));
    const gab = (id: string) => { const x = doItem.get(id); return x?.p ? naProva.get(id)?.gab : todas.find((mc) => mc.id === x?.m)?.porId.get(id)?.gab; };
    const peso = (id: string) => {
      const x = doItem.get(id)!;
      if (x.p) { const q = naProva.get(id); return q?.gab ? { nivel: q.nivel || 99, trib: q.tri?.b, semResolucao: !q.res } : undefined; }
      const q = x.m ? todas.find((mc) => mc.id === x.m)?.porId.get(id) : undefined;
      return q?.gab && !q.indisponivel ? { nivel: q.dif || 99 } : undefined;
    };
    const ultima = rodadas[rodadas.length - 1];
    const base = {
      refeitas, feitas: rodadas.length, ultima: ultima ? ultima.itens.map((x) => x.id) : [],
      ultimaCirculada: !!ultima && ultima.total === POR_VEZ && filaDeRefazer(f.itens, refeitasDe(rodadas.slice(0, -1)), peso).length > POR_VEZ,
      semProva: !!daProva && !prova,
    };
    const agora = proximaRodada(f.itens, filaDeRefazer(f.itens, refeitas, base.semProva ? () => ({ nivel: 99 }) : peso));
    if (base.semProva) return { ...base, ...agora, circula: false, comecada: false, metade: false };
    const aberta = andamentoDaProva({ simulado, simuladosPendentes }, f.sid.split(REFAZER)[0] + REFAZER + f.ts);
    if (aberta) {
      const dadas: Map<string, Refeita> = ehRodadaDireta(aberta) ? respostasDaRodada(aberta, gab) : new Map(), ids = aberta.itens.map((x) => x.id), faltam = ids.filter((id) => !dadas.has(id));
      const metade = dadas.size > 0 && faltam.length > 0;
      return { ...base, refeitas: new Map([...refeitas, ...dadas]), ids: metade ? faltam : ids, circula: ehRodadaDireta(aberta) && agora.circula, comecada: true, metade };
    }
    return { ...base, ...agora, comecada: false, metade: false };
  }, [f, prova, todas, simuladosFeitos, simulado, simuladosPendentes]);
}

/** Abre a rodada direto na questão, com a correção depois de cada resposta (ou retoma a que já tinha começado). */
export function abreRodada(f: SimuladoFeito, ids: string[]): void {
  const so = new Set(ids);
  const { sid, titulo, itens } = planoRefazer({ ...f, itens: f.itens.filter((x) => so.has(x.id)) }, 180);
  const s: SimuladoAndamento = { sid, titulo, modo: 'treino', itens, resp: {}, marcadas: [], i: 0, limiteSeg: null, usadoSeg: 0, iniciadoEm: Date.now(), pausado: false };
  atualiza((x) => abreSimulado(x, s));
}

/* ---------- a caneta ---------- */
/** Seis voltas de caneta, cada uma com o seu jeito: começam e terminam em lugares diferentes, passam do começo e nunca
 *  são uma elipse certinha. O quadro é 68 x 66: a casa (52 x 54) mais 8 px de cada lado e 6 px em cima e embaixo. */
const VOLTAS = [
  'M50 7C32 -1.6 8 5 3.4 28C.4 51 19 64.6 39 62.8C59 60.8 66.6 45 64.6 28C62.4 10.6 45 2 24 6.6',
  'M6 41C-.6 22 12 3.4 34 3.2C56 3 67.4 20 64.6 39C61.8 57 44 65 26 62.4C10 59.6 1.4 46 5.4 30C7.4 22 11.6 15.4 18 10.8',
  'M60.6 47C68.4 27 58 5.4 36 3.2C15.6 1.6 1.2 17 3 36C5 55 21.6 64.8 40 62.6C52 61 61.4 53 64 41.4C65.4 34 64.8 28 62.4 21.6',
  'M29 59.4C9 57 -1.6 37 5.6 19.8C13.4 4 34.6 -.6 50.6 7.2C66.4 15.4 69.4 36.4 59 50.6C49 63.6 26 67.4 9.4 52.6',
  'M36 3.6C15 2.6 1.8 17 3.2 35.4C4.8 54.4 21.6 64 38.6 62.4C56.6 60.4 66.6 45 64.8 27.6C63 12.6 48.6 4.4 34.8 5.8C30 6.4 25.6 7.8 21.4 10.4',
  'M63 24C58.4 6.6 33.6 -.4 16.6 8.6C.8 18 -.4 43 13 55.4C28 67.6 53.4 62.6 62 45.4C67.8 31 61.4 13.6 44 5.4',
];
const GIROS = [-3, 0, 3, 0, 3, -3];

/** O círculo à mão em volta da casa. `k`: o lugar dela na rodada (qual volta e em que ordem a caneta passa). */
export function Circulo({ k }: { k: number }) {
  return (
    <svg className="gq-circ" viewBox="0 0 68 66" preserveAspectRatio="none" aria-hidden="true" focusable="false" style={{ '--k': k, transform: `rotate(${GIROS[k % 6]}deg)` } as CSSProperties}>
      <path d={VOLTAS[k % 6]} pathLength={1} />
    </svg>
  );
}
export function Visto() { return <span className="gq-visto" aria-hidden="true"><Icone nome="check" tam={12} /></span>; }

/* A caneta desenha só na primeira vez que o aluno vê aquela rodada, neste aparelho; nas voltas, os círculos já estão lá. */
const CHAVE = 'ap-circulos-vistos';
function vistos(): string[] { try { const l = JSON.parse(localStorage.getItem(CHAVE) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } }
function marcaVisto(c: string) { try { localStorage.setItem(CHAVE, JSON.stringify([...vistos().filter((x) => x !== c), c].slice(-40))); } catch { /* sem armazenamento */ } }
const semMovimento = () => typeof matchMedia === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * O andamento da animação: `viradas` = quantas casas da última rodada já ficaram com a resposta nova; `fase`: "espera"
 * (a grade ainda sem os círculos novos), "desenha" (a caneta passando) e "pronta".
 * Primeira vez no resultado: 0,8 s com a grade em cor cheia, e a caneta passa. Na volta de uma rodada: as casas refeitas
 * viram uma a uma e a caneta circula as próximas.
 */
export function useCaneta(ts: number, r: Rodada): { fase: 'espera' | 'desenha' | 'pronta'; viradas: number } {
  // sem círculo e sem rodada feita, ou a última foi das antigas (todas as erradas de uma vez): nada para animar
  const nada = (!r.circula && !r.feitas) || r.ultima.length > POR_VEZ;
  const [ini] = useState(() => ({ chave: `${ts}:${r.feitas}`, pula: nada || semMovimento() || vistos().includes(`${ts}:${r.feitas}`), n: r.feitas ? r.ultima.length : 0 }));
  const [fase, setFase] = useState<'espera' | 'desenha' | 'pronta'>(ini.pula ? 'pronta' : 'espera');
  const [viradas, setViradas] = useState(ini.pula ? Infinity : 0);
  useEffect(() => {
    if (ini.pula) return;
    marcaVisto(ini.chave);
    const t: ReturnType<typeof setTimeout>[] = [];
    for (let k = 1; k <= ini.n; k++) t.push(setTimeout(() => setViradas(k), 300 + k * 160));
    const comeca = ini.n ? 300 + ini.n * 160 + 340 : 800;
    t.push(setTimeout(() => { setViradas(Infinity); setFase('desenha'); }, comeca));
    t.push(setTimeout(() => setFase('pronta'), comeca + 1700));
    return () => t.forEach(clearTimeout);
  }, [ini]);
  return { fase, viradas };
}
