import { textoFolha, type FolhasTopico } from '../../logica/folha';
import { chaveFicha } from '../../logica/revisaoLivro';
import type { TopicoGeral } from '../../logica/revisaoGeral';
import { useGanchos, type Ferr, type Ganchos } from './comum';
import { aula, PeAula } from './folha/Aula';
import { Caderno, useMesa, type Aba } from './folha/Caderno';

/** letras que cabem no botão, ao lado de "Levar para a véspera" */
const CABE = 26;
/** O nome do próximo tópico no botão: o comprido fica só com a parte antes dos dois-pontos (ou da 1.ª vírgula); se essa
 *  parte é o nome do tópico de agora, com a de depois. Vazio quando nem assim cabe. */
export function nomeCurto(t: string, atual: string): string {
  if (t.length <= CABE) return t;
  const [a, b] = t.split(': '), corta = (x: string) => (x.length <= CABE ? x : x.split(/, | — /)[0]);
  const n = b && a === atual ? corta(b.charAt(0).toUpperCase() + b.slice(1)) : corta(a);
  return n.length <= CABE ? n : '';
}

/**
 * TÓPICO SEM LIÇÃO: uma página dupla (ou duas, quando o assunto é grande) com as mesmas partes da parada. O tópico fica lido
 * quando o aluno segue adiante; as abas da direita são os tópicos do capítulo.
 */
export function Topico({ t, folhas, i, cap, area, proximo, ferr, ganchos, ir, irFolha, aoLer, marca }: {
  t: TopicoGeral; folhas: FolhasTopico; /** qual página dupla está aberta */ i: number; cap: TopicoGeral[]; area: number;
  /** o próximo tópico do livro */ proximo: TopicoGeral | null; ferr: Ferr; ganchos: React.MutableRefObject<Ganchos | null>;
  ir: (id: string | null) => void; irFolha: (i: number) => void; aoLer: () => void; marca?: string[];
}) {
  const M = useMesa(), f = folhas.folhas[i], chave = chaveFicha(t.id), ultima = i >= folhas.folhas.length - 1;
  const depois = ultima ? '' : textoFolha(folhas.folhas[i + 1].titulo);
  const nome = proximo && nomeCurto(proximo.titulo, t.titulo);
  const segue = () => { if (!ultima) { irFolha(i + 1); return; } aoLer(); ir(proximo?.id || null); };
  const pos = cap.indexOf(t);
  const volta = () => { if (i > 0) irFolha(i - 1); else if (pos > 0) ir(cap[pos - 1].id); };
  useGanchos({ avanca: (d) => { if (d > 0) segue(); else volta(); return true; }, enter: segue }, ganchos);
  const { esq, dir } = aula({ f, M, toks: marca, pe: <PeAula rotulo={!ultima ? (depois.length <= CABE ? `Continuar: ${depois}` : 'Continuar') : !proximo ? 'Voltar ao sumário' : nome ? `Próximo: ${nome}` : 'Próximo tópico'} ir={segue} naVespera={ferr.vesp.has(chave)} levar={() => ferr.levar(chave)} /> });
  const abas: Aba[] = cap.map((x, j) => ({ rot: String(j + 1), dica: x.titulo, atual: x.id === t.id, ir: () => ir(x.id) }));
  return <Caderno M={M} area={area} rotuloAbas="Tópicos do capítulo" abas={abas} troca={`${t.id}|${i}`} esq={esq} dir={dir} />;
}

/** A folha não chegou (sem internet na hora, por exemplo): a página diz isso e deixa tentar de novo. */
export function TopicoFalhou({ titulo, area }: { titulo: string; area: number }) {
  const M = useMesa();
  return <Caderno M={M} area={area} rotuloAbas="Tópicos do capítulo" abas={[]} troca="falhou" dir={null}
    esq={<><h1><span>{titulo}</span></h1><p>Esta página não abriu agora. Veja se a internet está funcionando e tente de novo.</p><p><button className="fo-lk" type="button" onClick={() => location.reload()}>Tentar de novo</button></p></>} />;
}
