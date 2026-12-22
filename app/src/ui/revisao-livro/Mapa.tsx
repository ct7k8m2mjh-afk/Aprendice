import { Link } from 'react-router-dom';
import { proximaParada, temProgresso, textoPuro, type RefTopico } from '../../logica/revisaoLivro';
import { k, useGanchos, useLivro } from './comum';
import { apoioDe } from './fichario/apoio';
import { folga, todos, um } from './fichario/folga';
import { Cab, Clipe, Fichario, IcDuvida, IcSeta, L, LT, PontosAntes, SoLeitor, useMedidas, V1, type Aba } from './fichario/pecas';

/**
 * MAPA DO CAPÍTULO (as duas folhas de abertura). À esquerda, o caminho das paradas, uma por linha, com UM ponto de
 * partida (o anel lima e o botão principal); a parada lida fica com a bola cheia e a próxima diz "você parou aqui".
 * À direita, a ficha do capítulo: o resumo, o que é preciso saber antes (com as fórmulas que a lição usa, se couberem) e o
 * que vem depois; no pé, "Errei uma questão", que acende o caminho até a parada da dúvida.
 * Sem datas, sem contagem e sem "Cai na prova" (R8).
 */
export function Mapa() {
  const Lv = useLivro();
  const { licao, vista, rota, reler } = Lv;
  const B = licao.blocos, N = B.length;
  const M = useMedidas();
  const ap = apoioDe(licao.id);

  const quizFeito = vista.quiz.length > 0 && vista.quiz.every((x) => x != null);
  const prox = proximaParada(vista, licao);
  const iReler = reler ? B.findIndex((b) => b.id === reler) : -1;
  // a parada que o botão principal abre: a que o aluno vai reler, a da dúvida ou a próxima; com tudo lido, o Confira
  const pad = iReler >= 0 ? iReler : rota !== null ? rota : prox;
  const abre = (i: number) => Lv.ir(i >= N ? 'confira' : 's' + (i + 1));
  useGanchos({ avanca: () => false, enter: () => abre(pad) }, Lv.ganchos);

  let rotulo: string, extra: { t: string; f: () => void } | null = null;
  if (pad >= N) rotulo = quizFeito ? 'Ver o resultado do Confira' : 'Confira';
  else if (iReler === pad) { rotulo = `Reler a parada ${pad + 1}`; extra = { t: 'Agora não', f: () => Lv.defineReler(null) }; }
  else if (rota === pad) { rotulo = `Ir direto à parada ${pad + 1}`; extra = { t: 'Limpar o caminho', f: () => Lv.defineRota(null) }; }
  else rotulo = temProgresso(vista) ? `Continuar na parada ${pad + 1}` : 'Começar pelo começo';

  const item = (x: RefTopico) => { const r = Lv.rotaTopico(x.id); return <L c="item" key={x.id}>{r ? <Link to={r}>{x.titulo}</Link> : <span>{x.titulo}</span>}</L>; };
  const expl = 'O mapa acende o caminho até a parada da sua dúvida.';
  const btErrei = <button className="lv-bt-2" type="button" data-livre="" aria-haspopup="dialog" aria-describedby={M.baixa ? 'lv-expl' : undefined} onClick={Lv.abreDuvida}><IcDuvida />Errei uma questão</button>;

  const esq = (
    <>
      <Cab materia={Lv.materia} cap={licao.capitulo} top={licao.titulo} baixa={M.baixa} />
      <L c="tit"><span className="lv-t-h1">{licao.titulo}</span></L>{M.baixa && <V1 />}
      <div className="lv-opc" data-pri={0}><L><span className="lv-t-sub">{licao.resumo_curto || licao.resumo}</span></L></div>
      <nav className="lv-cam" aria-label="As paradas do capítulo">
        <svg className="lv-cam-svg" aria-hidden="true" />
        {B.map((b, i) => {
          const ok = !!vista.lida[b.id], vez = i === pad, luz = rota !== null && i <= rota;
          const est = rota === i ? 'sua dúvida se resolve aqui' : iReler === i ? 'reler esta parte' : i === prox && !ok ? 'você parou aqui' : '';
          return (
            <button key={b.id} type="button" className={k('no', ok && 'ok', vez && 'vez', luz && 'luz')} style={{ ['--bx' as string]: `${i % 2 ? 30 : 0}px` }} onClick={() => abre(i)}>
              <i className="lv-bola" />
              <L><span className="lv-t-non">{i + 1}</span></L>
              <L c="sem-quebra rel"><span className="lv-t-nom">{textoPuro(b.titulo)}</span>{ok && <SoLeitor>, lida</SoLeitor>}</L>
              <L><span className="lv-t-est">{est}</span></L>
            </button>
          );
        })}
        <button type="button" className={k('no fim', pad >= N && 'vez', quizFeito && 'ok')} style={{ ['--bx' as string]: `${N % 2 ? 30 : 0}px` }} onClick={() => abre(N)}>
          <i className="lv-bola" /><L /><L><span className="lv-t-nom">Confira</span></L><L />
        </button>
      </nav>
      {pad < N && <div className="lv-opc" data-resp={1}><V1 /><L><span className="lv-t-rot lv-cor">Parada {pad + 1}: a pergunta</span></L><LT c="perg" t={B[pad].pergunta} span="t-it" /></div>}
      <div className="lv-enche" />
      <footer className="lv-pe"><div className="lv-acoes" data-livre="">
        <button className="lv-bt-ir" type="button" onClick={() => abre(pad)}>{rotulo}<IcSeta /></button>
        {extra && <button className="lv-lk" type="button" onClick={extra.f}>{extra.t}</button>}
      </div></footer>
    </>
  );
  // ficha do capítulo: em "Antes você precisa saber", cada tópico com os pontos que a lição usa (entram por ordem, se
  // ainda sobrarem as duas pautas em branco da ficha e a de antes do pé)
  const dir = (
    <>
      <aside className="lv-ficha" aria-label="Ficha do capítulo">
        <Clipe />
        <L><span className="lv-t-rot lv-cor">Ficha do capítulo</span></L>
        <p className="lv-l">{licao.resumo}</p>
        {(licao.antes?.length || 0) > 0 && (
          <>
            <V1 c="folga" data-par="ficha" />
            <L><span className="lv-t-rot">Antes você precisa saber</span></L>
            {licao.antes!.map((x, j) => (ap.mapa[x.id] && Lv.ferr.topico(x.id)
              ? <div className="lv-item-c" key={x.id}>{item(x)}<div className="lv-opc" data-pri={j + 1} data-resp={3}><PontosAntes e={ap.mapa[x.id]} f={Lv.ferr} pri={7} resp={3} /></div></div>
              : item(x)))}
          </>
        )}
        {(licao.depois?.length || 0) > 0 && <><V1 c="folga" data-par="ficha" /><L><span className="lv-t-rot">Depois vem</span></L>{licao.depois!.map(item)}</>}
      </aside>
      <V1 data-pe-inteiro="" />
      <div className="lv-enche" />
      <footer className="lv-pe">
        {M.baixa
          ? <div className="lv-acoes lv-errei-l"><div className="lv-el-bt" data-livre="">{btErrei}</div><L c="el-ex" id="lv-expl"><span className="lv-t-peq">{expl}</span></L></div>
          : <div className="lv-acoes lv-alto">{btErrei}<p className="lv-l" style={{ flex: 1, minWidth: 0 }}><span className="lv-t-peq">{expl}</span></p></div>}
      </footer>
    </>
  );
  const aoMedir = (raiz: HTMLElement) => {
    todos('.folha', raiz).forEach((f) => folga(f, { M }));
    // janela baixa: a explicação de "Errei uma questão" só fica na linha se couber inteira; senão vira dica do botão
    const ex = um('.errei-l .el-ex', raiz), bt = um('.errei-l button', raiz);
    if (ex && bt) { ex.classList.remove('lv-fora'); const fora = ex.scrollWidth > ex.clientWidth + 1; ex.classList.toggle('lv-fora', fora); bt.title = fora ? expl : ''; }
    // caminho: uma linha em zigue-zague por trás das bolas; o trecho já lido vai na cor da matéria, o da dúvida em lima
    const cam = raiz.querySelector('.lv-cam-svg');
    if (cam) {
      const nos = todos('.cam .no', raiz), c = nos.map((no) => [parseFloat(no.style.getPropertyValue('--bx')) + 15, no.offsetTop + 17]);
      const tem = (e: Element, x: string) => e.classList.contains('lv-' + x);
      cam.innerHTML = nos.map((no, i) => (i ? `<path class="${tem(no, 'luz') ? 'lv-luz' : tem(nos[i - 1], 'ok') && (tem(no, 'ok') || tem(no, 'vez')) ? 'lv-ok' : ''}" d="M${c[i - 1][0]} ${c[i - 1][1]}L${c[i][0]} ${c[i][1]}"/>` : '')).join('');
    }
  };
  const abas: Aba[] = Lv.spreads.map((x, j) => ({
    rot: x.aba, dica: x.bloco ? textoPuro(x.titulo) : undefined, txt: !x.bloco, atual: x.id === 'mapa', lida: !!x.bloco && !!vista.lida[x.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => Lv.ir(x.id),
  }));
  return <Fichario M={M} aoMedir={aoMedir} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abas} troca="mapa" esq={esq} dir={dir} />;
}
