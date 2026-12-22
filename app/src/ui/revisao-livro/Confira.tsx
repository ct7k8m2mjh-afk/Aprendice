import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { textoPuro, type PerguntaConfira } from '../../logica/revisaoLivro';
import { k, useGanchos, useLivro } from './comum';
import { apoioDe } from './fichario/apoio';
import { folga, todos, um, type FiguraViva, type InfoFigura } from './fichario/folga';
import { Cab, Fichario, IcCerto, IcErrado, IcSeta, L, LT, useMedidas, V1, type Aba } from './fichario/pecas';
import { Html, htmlLicao } from './fichario/texto';

const LETRAS = 'ABCD';

/** No resultado, as pautas em branco entre as perguntas ficam todas iguais: a maior delas, se couber em todas; se nem uma
 *  por pergunta couber, nenhuma. */
function nivela(f: HTMLElement) {
  const vs = todos('.cf-item .v1', f), en = um('.enche', f);
  if (!vs.length || !en) return;
  const h = vs.map((e) => e.offsetHeight), mx = Math.max(...h), falta = h.reduce((a, x) => a + mx - x, 0);
  if (falta <= en.getBoundingClientRect().height + .5) vs.forEach((e) => { e.style.height = mx + 'px'; e.style.display = ''; });
  else if (h.some((x) => !x)) vs.forEach((e) => { e.style.display = 'none'; });
}

/**
 * CONFIRA: uma pergunta por vez, no mesmo fichário. À esquerda, a pergunta e as alternativas, nas linhas da folha. À
 * direita, antes de responder, a figura fica livre para o aluno pensar com ela, sem mostrar nenhum valor; depois, a
 * resposta e o porquê, a figura fazendo o movimento da pergunta e a parada de onde ela vem. No fim, o porquê de cada
 * pergunta, as partes a reler e o "Guarde" das paradas de onde as perguntas vieram.
 * Sem contadores, sem placar e sem dica de teclado escrita (R8); as teclas A a D respondem e → e Enter seguem.
 */
export function Confira() {
  const Lv = useLivro();
  const M = useMedidas();
  const { licao } = Lv, Q = licao.confira, quiz = Lv.vista.quiz, B = licao.blocos;
  const [pos, setPos] = useState(() => { const i = quiz.findIndex((x) => x == null); return i < 0 ? { qi: Q.length - 1, fim: true } : { qi: i, fim: false }; });
  const { qi, fim } = pos;
  const peRef = useRef<HTMLElement>(null), focaPe = useRef(false);
  const iB = (id: string) => B.findIndex((b) => b.id === id);
  const relerDe = (x: PerguntaConfira) => { Lv.defineReler(x.bloco); Lv.defineRota(null); Lv.ir('mapa'); };
  const refaz = () => { Lv.refaz(); setPos({ qi: 0, fim: false }); };
  const x = Q[qi], r = quiz[qi], resp = r != null;
  const ap = apoioDe(licao.id).confira, mov = ap?.mov[qi], cenaParada = B[iB(x.bloco)].cena;

  /* a figura: livre (parada em 0°) antes da resposta; depois, na cena da parada, com o movimento da pergunta */
  const viva = useRef<FiguraViva>({ atual: null, chave: '' }), qiFig = useRef(qi);
  if (qiFig.current !== qi || fim) { viva.current.atual?.para(); viva.current = { atual: null, chave: '' }; qiFig.current = qi; }
  useEffect(() => () => { viva.current.atual?.para(); }, []);
  const comFig = !fim && !!ap && !!mov;
  const figura: InfoFigura | null = !comFig ? null : resp
    ? { cena: cenaParada, folhaB: false, chave: qi + 'R', angEx: null, op: { angs: mov.map((g) => g[0]) }, mov }
    : { cena: ap.cena, folhaB: false, chave: qi + 'P', angEx: 0, op: {}, mov: null };
  const aoMedir = (raiz: HTMLElement) => { const [e, d] = todos('.folha', raiz); if (e) folga(e, { M }); if (d) { folga(d, { M, figura, viva: viva.current }); nivela(d); } };
  const blocoFig = comFig && (
    <div className="lv-fig-c lv-rel">
      <L c="dica-fig"><span className="lv-t-peq">{resp ? 'Arraste o ponto P para testar.' : ap.dica}</span></L>
      {resp && <button className="lv-mini-bt" type="button" data-livre="" onClick={() => viva.current.atual?.toca(mov)}>Tocar de novo</button>}
      <div data-fig="" />
    </div>
  );

  const responde = (j: number): boolean => {
    if (fim || quiz[qi] != null || j < 0 || j >= Q[qi].alts.length) return false;
    Lv.responde(qi, j); focaPe.current = true;
    Lv.fala((j === Q[qi].certa ? 'Certo. ' : `Errado. A resposta é a ${LETRAS[Q[qi].certa]}. `) + textoPuro(Q[qi].porque));
    return true;
  };
  const avanca = (d: 1 | -1): boolean => {
    if (fim) { if (d < 0) { setPos({ qi: Q.length - 1, fim: false }); return true; } return false; }
    if (d > 0) {
      if (quiz[qi] == null) return true;
      if (qi < Q.length - 1) setPos({ qi: qi + 1, fim: false }); else { setPos({ qi, fim: true }); focaPe.current = true; }
      return true;
    }
    if (qi > 0) { setPos({ qi: qi - 1, fim: false }); return true; }
    return false;
  };
  useLayoutEffect(() => {
    if (!focaPe.current) return;
    const bt = peRef.current?.querySelector<HTMLButtonElement>('.lv-bt-ir');
    if (bt) { focaPe.current = false; bt.focus({ preventScroll: true }); }
  });
  useGanchos({
    avanca,
    enter: () => { if (fim) peRef.current?.querySelector<HTMLButtonElement>('.lv-bt-ir')?.click(); else avanca(1); },
    tecla: (e) => { const j = 'abcd'.indexOf(e.key.toLowerCase()); return e.key.length === 1 && j >= 0 ? responde(j) : false; },
  }, Lv.ganchos);

  const cab = <><Cab materia={Lv.materia} cap={licao.capitulo} top={licao.titulo} baixa={M.baixa} /><L c="tit"><span className="lv-t-h1">Confira</span></L><V1 /></>;
  const abas: Aba[] = Lv.spreads.map((sp, j) => ({
    rot: sp.aba, dica: sp.bloco ? textoPuro(sp.titulo) : undefined, txt: !sp.bloco, atual: sp.id === 'confira', lida: !!sp.bloco && !!Lv.vista.lida[sp.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => Lv.ir(sp.id),
  }));
  const marca = (ok: boolean) => <span className={k('cf-m', ok ? 'ok' : 'er')} role="img" aria-label={ok ? 'Certa' : 'Errada'}>{ok ? <IcCerto /> : <IcErrado />}</span>;
  let esq, dir;
  if (fim) {
    const errada = Q.find((q, i) => quiz[i] !== q.certa);
    esq = (
      <>
        {cab}
        <L><span className="lv-t-h2">{errada ? 'Releia as partes indicadas e refaça.' : 'Tudo certo.'}</span></L>
        <V1 />
        <p className="lv-l"><span className="lv-t-sub">A Folha de véspera junta o que guardar de cada parada em uma página.</span></p>
        <V1 data-respiro="" />
        {/* o que guardar das paradas de onde as perguntas vieram, como na Folha de véspera */}
        <ol className="lv-vp-lista">
          {B.map((b, i) => (Q.some((q) => q.bloco === b.id) ? (
            <li key={b.id} className="lv-vp-item">
              <L><span className="lv-t-ptn">{i + 1}</span></L>
              <div>
                <L c="sem-quebra"><button className="lv-vp-tit" type="button" onClick={() => Lv.ir('s' + (i + 1))} aria-label={`${textoPuro(b.titulo)}: abrir a parada ${i + 1}`}>{textoPuro(b.titulo)}</button></L>
                <Html tag="p" c="lv-l" h={`<span class="lv-t-ant">${htmlLicao(b.guarde, { fortes: b.guarde_forte })}</span>`} />
                <V1 c="folga" />
              </div>
            </li>
          ) : null))}
        </ol>
        <div className="lv-enche" data-espalha="" />
        {/* com erro, o botão principal leva de volta à primeira parada errada; a Folha de véspera fica como segunda opção */}
        <footer className="lv-pe" ref={peRef}><div className="lv-acoes" data-livre="">
          {errada
            ? <><button className="lv-bt-ir" type="button" onClick={() => relerDe(errada)}>Reler a parada {iB(errada.bloco) + 1}<IcSeta /></button><button className="lv-bt-2" type="button" onClick={() => Lv.ir('vespera')}>Folha de véspera</button></>
            : <button className="lv-bt-ir" type="button" onClick={() => Lv.ir('vespera')}>Abrir a Folha de véspera<IcSeta /></button>}
          <button className="lv-lk" type="button" onClick={refaz}>Refazer</button>
        </div></footer>
      </>
    );
    dir = (
      <>
        <ol className="lv-cf-lista">
          {Q.map((q, j) => {
            const ok = quiz[j] === q.certa;
            return (
              <li key={j} className="lv-cf-item">
                <L>{marca(ok)}</L>
                <div><LT tag="p" t={q.p} /><LT tag="p" t={q.porque} />{!ok && <L><button className="lv-lk" type="button" data-livre="" onClick={() => relerDe(q)}>Reler a parada {iB(q.bloco) + 1}: {textoPuro(B[iB(q.bloco)].titulo)}</button></L>}{j < Q.length - 1 && <V1 c="folga" />}</div>
              </li>
            );
          })}
        </ol>
        <div className="lv-enche" data-espalha="" />
      </>
    );
  } else {
    const ok = r === x.certa, origem = B[iB(x.bloco)];
    esq = (
      <>
        {cab}
        <LT c="perg-g" t={x.p} span="t-enun" />
        <V1 data-respiro="" />
        <div className="lv-alts" role="group" aria-label="Alternativas da pergunta">
          {x.alts.map((a, j) => (
            <button key={j} type="button" className={k('alt', resp && (j === x.certa ? 'certa' : j === r ? 'errada' : 'apagada'))} disabled={resp} aria-keyshortcuts={LETRAS[j]} onClick={() => responde(j)}>
              <L c="exn"><span className="lv-t-exn">{LETRAS[j]}</span></L>
              <LT tag="p" t={a} />
              {resp && j === x.certa && <span className="sr"> (resposta certa)</span>}{resp && j === r && j !== x.certa && <span className="sr"> (sua resposta)</span>}
            </button>
          ))}
        </div>
        <div className="lv-enche" data-espalha="" />
      </>
    );
    dir = (
      <>
        {!resp ? <><p className="lv-l"><span className="lv-t-sub">Responda ao lado. A resposta e o porquê aparecem aqui.</span></p><V1 data-respiro="" />{blocoFig}</> : (
          <>
            <L><span className={k('t-h2', ok ? 'certo' : 'errado')}>{ok ? 'Certo.' : `Não é a ${LETRAS[r!]}. É a ${LETRAS[x.certa]}.`}</span></L>
            <V1 c={M.baixa ? 'folga' : undefined} data-pri={2} />
            <LT tag="p" t={x.porque} />
            <V1 data-respiro="" />
            {blocoFig}
            {comFig && <V1 data-respiro="" />}
            <L><span className="lv-t-rot">Esta pergunta vem da parada {iB(x.bloco) + 1}</span></L>
            <L><button className="lv-lk lv-forte" type="button" data-livre="" onClick={() => relerDe(x)}>Reler: {textoPuro(origem.titulo)}</button></L>
          </>
        )}
        <div className="lv-enche" data-espalha="" />
        {resp && <footer className="lv-pe" ref={peRef}><div className="lv-acoes" data-livre="">
          <button className="lv-bt-ir" type="button" onClick={() => avanca(1)}>{qi < Q.length - 1 ? 'Próxima pergunta' : 'Ver o resultado'}<IcSeta /></button>
        </div></footer>}
      </>
    );
  }
  return <Fichario M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abas} troca={`confira|${qi}|${fim}`} aoMedir={aoMedir} esq={esq} dir={dir} />;
}
