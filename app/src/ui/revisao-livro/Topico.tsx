import { textoFolha, type FolhasTopico } from '../../logica/folha';
import { chaveFicha } from '../../logica/revisaoLivro';
import type { TopicoGeral } from '../../logica/revisaoGeral';
import { useGanchos, type Ferr, type Ganchos } from './comum';
import { aula, PeAula } from './folha/Aula';
import { Caderno, useMesa, type Aba } from './folha/Caderno';

/** letras que cabem no botão, ao lado de "Levar para a véspera" */
const CABE = 26;
/** O nome do próximo tópico no botão: do comprido fica só a parte antes dos dois-pontos. Vazio quando nem assim cabe (ou
 *  quando essa parte é o nome do tópico de agora): o botão diz "Próximo tópico". */
export function nomeCurto(t: string, atual: string): string {
  const n = t.length <= CABE ? t : t.split(/: | — /)[0];
  return n.length <= CABE && n !== atual ? n : '';
}

/** O botão que leva ao próximo tópico (no último do livro, ao sumário). */
export function rotuloProximo(prox: string | undefined, atual: string): string {
  if (!prox) return 'Voltar ao sumário';
  const n = nomeCurto(prox, atual);
  return n ? `Próximo: ${n}` : 'Próximo tópico';
}

/**
 * TÓPICO SEM LIÇÃO: uma página dupla (ou duas, quando o assunto é grande) com as mesmas partes da parada. O tópico fica lido
 * quando o aluno segue adiante; as abas da direita são os tópicos do capítulo.
 */
export function Topico({ t, folhas, i, cap, area, proximo, ferr, ganchos, ir, irFolha, aoLer, marca, lidos, fimDoCapitulo, rotuloFim }: {
  /** acabou o capítulo: para onde o fim leva */ fimDoCapitulo?: () => void;
  /** o que o botão diz quando não há capítulo adiante */ rotuloFim?: string;
  /** tópicos já estudados: a aba deles fica mais cheia, como a da parada lida */ lidos?: (id: string) => boolean;
  t: TopicoGeral; folhas: FolhasTopico; /** qual página dupla está aberta */ i: number; cap: TopicoGeral[]; area: number;
  /** o próximo tópico do livro */ proximo: TopicoGeral | null; ferr: Ferr; ganchos: React.MutableRefObject<Ganchos | null>;
  ir: (id: string | null) => void; irFolha: (i: number) => void; aoLer: () => void; marca?: string[];
}) {
  const M = useMesa(), f = folhas.folhas[i], chave = chaveFicha(t.id), ultima = i >= folhas.folhas.length - 1;
  const muda = !proximo || proximo.capitulo !== t.capitulo; // acabou o capítulo
  const depois = ultima ? '' : textoFolha(folhas.folhas[i + 1].titulo);
  const segue = () => { if (!ultima) { irFolha(i + 1); return; } aoLer(); if (fimDoCapitulo && muda) fimDoCapitulo(); else ir(proximo?.id || null); };
  const pos = cap.indexOf(t);
  const volta = () => { if (i > 0) irFolha(i - 1); else if (pos > 0) ir(cap[pos - 1].id); };
  useGanchos({ avanca: (d) => { if (d > 0) segue(); else volta(); return true; }, enter: segue }, ganchos);
  const { esq, dir } = aula({ f, M, toks: marca, pe: <PeAula rotulo={!ultima ? (depois.length <= CABE ? `Continuar: ${depois}` : 'Continuar') : proximo && muda ? 'Próximo capítulo' : !proximo && rotuloFim ? rotuloFim : rotuloProximo(proximo?.titulo, t.titulo)} ir={segue} naVespera={ferr.vesp.has(chave)} levar={() => ferr.levar(chave)} /> });
  const abas = abasDoCapitulo(cap, t.id, lidos, ir);
  return <Caderno M={M} area={area} rotuloAbas="Tópicos do capítulo" abas={abas} troca={`${t.id}|${i}`} esq={esq} dir={dir} />;
}

/** A folha ainda está vindo: o caderno continua na tela, só com o nome do tópico (sem isso, o menu do site aparece por um instante). */
export function FolhaAbrindo({ t, cap, area, lidos }: { t: TopicoGeral; cap: TopicoGeral[]; area: number; lidos?: (id: string) => boolean }) {
  const M = useMesa();
  return <Caderno M={M} area={area} rotuloAbas="Tópicos do capítulo" abas={abasDoCapitulo(cap, t.id, lidos)} troca="abrindo" dir={null} esq={<h1><span>{t.titulo}</span></h1>} />;
}

/** as abas da direita: os tópicos do capítulo (capítulo de um tópico só não tem aba) */
const abasDoCapitulo = (cap: TopicoGeral[], atual: string, lidos?: (id: string) => boolean, ir?: (id: string) => void): Aba[] =>
  (cap.length < 2 ? [] : cap.map((x, j) => ({ rot: String(j + 1), dica: x.titulo, atual: x.id === atual, lida: !!lidos?.(x.id), ir: () => ir?.(x.id) })));

/** A folha não chegou (sem internet na hora, por exemplo): a página diz isso e deixa tentar de novo. */
export function TopicoFalhou({ titulo, area }: { titulo: string; area: number }) {
  const M = useMesa();
  return <Caderno M={M} area={area} rotuloAbas="Tópicos do capítulo" abas={[]} troca="falhou" dir={null}
    esq={<><h1><span>{titulo}</span></h1><p>Esta página não abriu agora. Veja se a internet está funcionando e tente de novo.</p><p><button className="fo-lk" type="button" onClick={() => location.reload()}>Tentar de novo</button></p></>} />;
}
