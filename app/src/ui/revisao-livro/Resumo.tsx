import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { urlRevisao } from '../../dados/revisao';
import type { MateriaId } from '../../dados/tipos';
import { escolheImagem, type TopicoGeral } from '../../logica/revisaoGeral';
import { chaveFicha, divideItens, rotaLivro } from '../../logica/revisaoLivro';
import { k } from './comum';
import { folga, PA, todos, um } from './fichario/folga';
import { AcaoVespera, Cab, Clipe, Fichario, IcCerto, L, Mat, PontoFrase, useMedidas, V1, type Aba, type Ferr } from './fichario/pecas';
import { FIGURAS_TOPICO } from './figuras/topico';

/**
 * TÓPICO SEM LIÇÃO ESCRITA: abre no mesmo fichário, com o que já existe na revisão geral (docs/revisao/<m>/geral.json):
 * os pontos, a figura quando houver e a ficha "Cuidado", que o aluno pode levar para a véspera. Sem passos e sem
 * conteúdo novo. "Lido" e "marcado para rever" são os mesmos da revisão geral (EstadoMateria.geral).
 * Com figura na folha direita, os pontos ficam na esquerda (os que não couberem continuam na direita); sem figura, eles se
 * dividem pelas duas folhas (metade e o resto; a divisão é medida, para nenhum ponto ficar cortado). Com poucos pontos, o
 * espaço entre eles cresce, sem faixa vazia de mais de 5 pautas.
 * Sem "Cai na prova" (R8) e sem link para questões: a revisão é só conteúdo (dono, 11/11 e 07/12/2026).
 */
export function Resumo({ m, materia, area, t, cap, outros, lido, marc, onLido, onMarc, ferr, aoAbrir }: {
  m: MateriaId; materia: string; area: number; t: TopicoGeral; /** os tópicos do capítulo, na ordem do livro */ cap: TopicoGeral[];
  /** os tópicos de outro capítulo, para o fim do capítulo não deixar a folha vazia, e o rótulo da lista */ outros?: { rotulo: string; topicos: TopicoGeral[] } | null;
  lido: boolean; marc: boolean; onLido: () => void; onMarc: () => void; ferr: Ferr; aoAbrir: (id: string) => void;
}) {
  const M = useMedidas();
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { setFalhou(false); }, [t.imagem.img]);
  const img = escolheImagem(t.imagem, falhou), Desenho = FIGURAS_TOPICO[t.id], temFigura = !!img || !!Desenho;
  const N = t.pontos.length, iCap = cap.findIndex((x) => x.id === t.id), seguintes = cap.slice(iCap + 1, iCap + 6);

  // 1.º desenho: todos os pontos na esquerda, só para medir; depois, a divisão medida
  const chave = [t.id, M.w, M.h, M.vez, img || '', falhou].join('|');
  const [div, setDiv] = useState({ chave: '', corte: N });
  const pronto = div.chave === chave, corte = pronto ? div.corte : N;
  const raizRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (pronto) return;
    const raiz = document.querySelector<HTMLElement>('.lv .lv-fich');
    const [e, d] = raiz ? todos('.folha', raiz) : [];
    const pts = e && um('.pts', e), rolaE = e && um('.rola', e), rolaD = d && um('.rola', d), contD = d && um('.cont', d);
    if (!pts || !rolaE || !rolaD || !contD) return;
    const alt = todos('.pt', pts).map((li) => Math.round(li.getBoundingClientRect().height / PA));
    const livreE = Math.floor((rolaE.clientHeight - 8 - (pts.getBoundingClientRect().top - rolaE.getBoundingClientRect().top)) / PA) - 1;
    const fixoD = [...contD.children].filter((x) => !/lv-(opc|folga|enche)\b/.test(x.className)).reduce((a, x) => a + (x as HTMLElement).offsetHeight, 0);
    const livreD = Math.floor((rolaD.clientHeight - parseFloat(getComputedStyle(contD).paddingTop) - 8 - fixoD) / PA) - 2;
    // a folha esquerda recebe pontos até o branco dela caber nos vãos (no máximo 5 pautas em cada um: antes do primeiro
    // ponto, entre um e outro e no fim)
    let c = divideItens(alt, livreE, livreD, temFigura);
    const soma = (n: number) => alt.slice(0, n).reduce((x, y) => x + y, 0);
    while (c < N && livreE + 1 - soma(c) > 4 * (c + 1) && soma(c + 1) <= livreE) c++;
    setDiv({ chave, corte: c });
  });

  const ponto = (p: string, i: number) => <li className="lv-pt" key={i}><L><span className="lv-t-ptn">{i + 1}</span></L><PontoFrase p={p} /></li>;
  const viz = (x: TopicoGeral, n: number) => (
    <Link className="lv-vz" to={rotaLivro(m, x.id)}><L><span className="lv-t-vzn">{n}</span></L><L><span className="lv-t-vzt">{x.titulo}</span></L></Link>
  );
  const chaveF = chaveFicha(t.id);
  const esq = (
    <>
      {/* título comprido demais para o cabeçalho: só a parte antes dos dois-pontos (o título inteiro vem logo abaixo) */}
      <Cab materia={materia} cap={t.capitulo} top={t.titulo.length > 60 ? t.titulo.split(':')[0] : t.titulo} baixa={M.baixa} />
      <L c="tit"><span className={k('t-h1', t.titulo.length > 30 && 'longo')}>{t.titulo}</span></L>
      <V1 />
      <ol className="lv-pts" data-folga={Math.max(1, corte - 1)}>{t.pontos.slice(0, corte).map(ponto)}</ol>
      <div className="lv-enche" />
    </>
  );
  const dir = (
    <>
      {corte < N && <><ol className="lv-pts" start={corte + 1} data-folga={Math.max(1, N - corte - 1)}>{t.pontos.slice(corte).map((p, i) => ponto(p, corte + i))}</ol><V1 data-respiro="" /></>}
      {Desenho && !img && <Desenho descricao={t.imagem.descricao} />}
      {img && <figure className="lv-rs-fig"><img src={urlRevisao(m, img)} alt={t.imagem.descricao} onLoad={() => setDiv((a) => ({ ...a, chave: '' }))} onError={() => setFalhou(true)} /></figure>}
      {temFigura && <V1 data-respiro="" />}
      {t.pegadinha && (
        <aside className={k('ficha justa', ferr.vesp.has(chaveF) && 'levada')} data-ficha={chaveF} aria-label="Ficha: cuidado">
          <Clipe />
          <L c="rel"><span className="lv-t-rot lv-err">Cuidado</span><AcaoVespera chave={chaveF} f={ferr} /></L>
          <L><Mat t={t.pegadinha} /></L>
        </aside>
      )}
      <V1 data-respiro="" />
      {seguintes.map((x, j) => (
        <div className="lv-opc" data-resp={1} data-cadeia="viz" key={x.id}>{j === 0 && <L><span className="lv-t-rot">A seguir neste capítulo</span></L>}{viz(x, cap.indexOf(x) + 1)}</div>
      ))}
      {/* fim do capítulo: se a folha ainda ficar vazia, os primeiros tópicos do capítulo seguinte (ou, no último, os de antes) */}
      {outros && outros.topicos.slice(0, 5).map((x, j) => (
        <div className="lv-opc" data-resp={1} data-cadeia="viz2" data-se-vazio="" key={x.id}>{j === 0 && <>{seguintes.length > 0 && <V1 />}<L><span className="lv-t-rot">{outros.rotulo}</span></L></>}{viz(x, j + 1)}</div>
      ))}
      <div className="lv-enche" data-espalha="" />
      <footer className="lv-pe"><div className="lv-acoes" data-livre="">
        <button type="button" className={k('bt-ir', lido && 'feito')} aria-pressed={lido} onClick={onLido}>{lido ? <><IcCerto />Lido</> : 'Marcar como lido'}</button>
        <button type="button" className="lv-bt-2" aria-pressed={marc} onClick={onMarc}>{marc ? 'Marcado para rever' : 'Marcar para rever'}</button>
      </div></footer>
    </>
  );
  const aoMedir = (raiz: HTMLElement) => { raizRef.current = raiz; todos('.folha', raiz).forEach((f) => folga(f, { M })); };
  const abas: Aba[] = cap.map((x, i) => ({ rot: String(i + 1), dica: x.titulo, atual: x.id === t.id, ir: () => aoAbrir(x.id) }));
  return (
    <Fichario M={M} pronto={pronto} aoMedir={aoMedir} area={area} rotuloAbas="Tópicos do capítulo" troca={t.id} esq={esq} dir={dir}
      abas={abas} />
  );
}
