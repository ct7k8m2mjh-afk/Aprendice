import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { anelTabuleiro, casaDaArea, linhaEstado, topicoParaAbrir, type AreaMateria, type CasaMateria, type MateriaInteira } from '../../logica/materiaInteira';
import { k, Seta } from './comum';
import { Cena } from './Cena';
import { CENAS_MAT } from './cenas/mat';

const Check = () => <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.6 5.4l2.3 2.3 4.5-5.2" /></svg>;
/** o peão da casa atual (lima com contorno escuro nos dois temas) */
const Peao = () => (
  <svg className="lv-peao" viewBox="0 0 46 62" aria-hidden="true">
    <ellipse cx="24" cy="56" rx="17" ry="4.6" fill="rgba(10,11,14,.32)" />
    <path d="M23 4a10 10 0 0 1 6.3 17.8c1.3.6 2.2 1.5 2.2 2.6 0 1-.9 1.8-2.2 2.4L34.4 46c2.8 1.1 4.6 2.7 4.6 4.5C39 54.1 31.8 57 23 57S7 54.1 7 50.5c0-1.8 1.8-3.4 4.6-4.5l5.1-19.2c-1.3-.6-2.2-1.4-2.2-2.4 0-1.1.9-2 2.2-2.6A10 10 0 0 1 23 4Z" fill="var(--lv-lima)" stroke="#17181C" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M27.6 8.4a7.6 7.6 0 0 1 1.5 10.4M29.2 29.5l4.3 16.2c2 .9 3.2 2 3.6 3.2" fill="none" stroke="#17181C" strokeOpacity=".2" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M17.6 10.6a7 7 0 0 1 4.6-2.9M16.4 43l2.2-8.4" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** as casas entram uma a uma só na primeira vez que o tabuleiro abre nesta visita ao site */
let jaEntrou = false;

/** degrau de letra do nome do capítulo na carta: o nome comprido desce um ou dois degraus (estilo/tabuleiro.css) */
const tamNome = (n: string) => (n.length > 22 ? 'longo' : n.length > 13 ? 'medio' : null);
/** letras da palavra mais comprida do nome: com a cena na carta, a coluna do nome é estreita e a letra se ajusta a ela */
const maiorPalavra = (n: string) => Math.max(8, ...n.split(/\s+/).map((p) => p.length));

export interface TabuleiroProps {
  mi: MateriaInteira;
  nomeMateria: string;
  /** casa em foco (a carta mostra os tópicos dela) e o tópico achado pela busca, se houver */
  foco: CasaMateria;
  achado: string | null;
  /** a carta acabou de trocar (anima a entrada); a primeira carta aparece sem animar */
  troca: number;
  /** casas que ficam acesas enquanto a busca filtra (null = sem filtro) */
  filtro: Set<number> | null;
  /** o aluno já abriu algum tópico do livro ou marcou algum como lido (o botão diz "Continuar"; sem histórico, "Começar") */
  comecou: boolean;
  rotaTopico: (id: string) => string;
  rotaContinuar: string;
  onFoca: (c: CasaMateria, topico?: string | null) => void;
  /** o que o botão da casa atual diz, quando não é "Começar" nem "Continuar" */ rotulo?: string | null;
}

/**
 * O TABULEIRO da matéria inteira: as casas, todas do mesmo tamanho, contornam o centro no sentido do relógio
 * (logica/materiaInteira.anelTabuleiro); cada área tem um tom da cor da matéria; a barra de cada casa tem um pedaço por
 * tópico; o peão fica na casa atual. No centro, o nome da matéria, as áreas e uma carta só: a do capítulo em foco, com
 * os tópicos e o botão principal. As setas ← e → andam pelas casas (e levam a carta junto). Só a casa em foco entra na
 * ordem do Tab (as outras ficam com tabIndex -1): um Tab sai das casas e vai para as áreas e a carta.
 */
export function Tabuleiro({ mi, nomeMateria, foco, achado, troca, filtro, comecou, rotaTopico, rotaContinuar, onFoca, rotulo }: TabuleiroProps) {
  const tabRef = useRef<HTMLDivElement>(null);
  const atual = mi.atual;
  const anel = useMemo(() => anelTabuleiro(mi.casas.length), [mi.casas.length]);
  const [entra] = useState(() => !jaEntrou);
  useEffect(() => { jaEntrou = true; }, []);
  const cena = CENAS_MAT[foco.nome];
  /* a área com o mouse em cima: as casas das outras apagam (classe, e não :has(), para a animação da cena não refazer o estilo da mesa) */
  const [sobre, setSobre] = useState<number | null>(null);
  /* com a abertura do site na frente, a entrada fica parada e começa quando ela sai */
  const [espera, setEspera] = useState(() => !!document.querySelector('.abertura:not(.sai)'));
  useEffect(() => {
    if (!espera) return;
    let id = 0;
    const ve = () => { if (document.querySelector('.abertura:not(.sai)')) id = requestAnimationFrame(ve); else setEspera(false); };
    id = requestAnimationFrame(ve);
    return () => cancelAnimationFrame(id);
  }, [espera]);
  /* na abertura, o peão chega andando pelas duas casas de antes: mede onde elas estão em relação à casa atual */
  useEffect(() => {
    if (!entra || !atual || atual.n < 3) return;
    const el = (n: number) => tabRef.current?.querySelector<HTMLElement>(`.lv-casa[data-n="${n}"]`);
    const a = el(atual.n), peao = a?.querySelector<SVGElement>('.lv-peao');
    if (!a || !peao) return;
    /* a casa atual está ampliada (--tb-sobe) e o peão anda dentro dela: a distância é dividida pela ampliação */
    const sobe = parseFloat(getComputedStyle(a).getPropertyValue('--tb-sobe')) || 1;
    const de = (n: number) => { const c = el(n); return c ? [(c.offsetLeft - a.offsetLeft) / sobe, (c.offsetTop - a.offsetTop) / sobe] : [0, 0]; };
    const [x1, y1] = de(atual.n - 2), [x2, y2] = de(atual.n - 1);
    peao.style.setProperty('--x1', x1 + 'px'); peao.style.setProperty('--y1', y1 + 'px');
    peao.style.setProperty('--x2', x2 + 'px'); peao.style.setProperty('--y2', y2 + 'px');
    peao.classList.add('lv-anda');
    /* se a casa de antes está na linha de cima, o salto é baixo (estilo/tabuleiro.css, .lv-rente) */
    if (anel.vagas[atual.n - 2].lin === 1) peao.classList.add('lv-rente');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const casa = (c: CasaMateria): ReactNode => {
    const v = anel.vagas[c.n - 1];
    const canto = v.lin === 1 ? (v.col === 1 ? 'q1' : v.col === anel.cols ? 'q2' : null) : v.lin === anel.lins ? (v.col === anel.cols ? 'q3' : v.col === 1 ? 'q4' : null) : null;
    return (
      <button key={c.n} type="button" data-n={c.n} className={k('casa', 'ar' + c.area.n, 'l-' + v.lado, canto, c.estado, c.atual && 'atual', c.n === foco.n && 'sel', filtro && filtro.has(c.n) && 'acha')}
        style={{ gridColumn: v.col, gridRow: v.lin, ['--i' as string]: c.n - 1 }} tabIndex={c.n === foco.n ? 0 : -1} aria-label={`${c.n} ${c.nome}. ${linhaEstado(c)}`} aria-pressed={c.n === foco.n}
        onClick={() => onFoca(c, null)}>
        {c.atual && <Peao />}
        <b className="lv-cs-n" aria-hidden="true">{c.n}</b>{' '}
        <span className="lv-cs-nm" aria-hidden="true">{c.nome}</span>
        <span className="lv-cs-pp" aria-hidden="true">{c.topicos.map((t, i) => <i key={i} className={t.feito ? 'lv-f' : undefined} />)}</span>
        {c.estado === 'ok' && !c.atual && <span className="lv-cs-ok" aria-hidden="true"><Check /></span>}
      </button>
    );
  };

  const teclas = (e: TeclaReact<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const al = e.target as HTMLElement;
    if (!al.classList?.contains('lv-casa')) return;
    const i = +al.dataset.n! - 1, n = mi.casas.length;
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    e.preventDefault(); focaCasa(j + 1); onFoca(mi.casas[j], null);
  };

  /** leva o foco do teclado para o botão de uma casa (a casa continua montada: só a carta é remontada na troca) */
  const focaCasa = (n: number) => tabRef.current?.querySelector<HTMLButtonElement>(`.lv-casa[data-n="${n}"]`)?.focus();

  const pe = useMemo(() => topicoParaAbrir(foco), [foco]);
  const area = (a: AreaMateria): ReactNode => {
    const total = a.casas.reduce((s, c) => s + c.total, 0), feitos = a.casas.reduce((s, c) => s + c.feitos, 0);
    const c = casaDaArea(a);
    return (
      <li key={a.n}>
        <button type="button" className={k('area', 'ar' + a.n, a === foco.area && 'on')} aria-pressed={a === foco.area}
          onClick={() => { if (c) onFoca(c, null); }} onMouseEnter={() => setSobre(a.n)} onMouseLeave={() => setSobre(null)}>
          <span className="lv-ar-b" aria-hidden="true"><i style={{ width: `${total ? (100 * feitos) / total : 0}%` }} /></span>
          <span className="lv-ar-n">{a.nome}</span>
          <span className="sr">: {feitos} de {total} tópicos estudados</span>
        </button>
      </li>
    );
  };

  return (
    <div className={k('tabu', filtro && 'filtrando', entra && 'entra', espera && 'espera', sobre !== null && 'so' + sobre)} ref={tabRef} onKeyDown={teclas} style={{ ['--cols' as string]: anel.cols, ['--lins' as string]: anel.lins }}>
      <nav className="lv-anel" aria-label="Capítulos, na ordem de estudo">
        {mi.casas.map(casa)}
        {anel.vagas.slice(mi.casas.length).map((v, i) => <span key={'v' + i} className="lv-vaga" aria-hidden="true" style={{ gridColumn: v.col, gridRow: v.lin }} />)}
      </nav>

      <div className="lv-centro">
        <header className="lv-cab">
          <h1 className="lv-nome"><span className="sr">A matéria inteira: </span>{nomeMateria}</h1>
          <ul className="lv-areas" aria-label="Áreas da matéria">{mi.areas.map(area)}</ul>
        </header>

        <article key={troca} className={k('carta', 'ar' + foco.area.n, foco.total > 6 && 'muitos', troca > 0 && 'troca', cena && 'tem-cena')} aria-live="polite" aria-labelledby="lv-carta-t">
          <p className="lv-ct-cab">{foco.area.nome}<span className="sr">, casa {foco.n}</span></p>
          <div className="lv-ct-corpo">
            <div className="lv-ct-esq">
              {!cena && <span className="lv-ct-num" aria-hidden="true">{foco.n}</span>}
              <h2 id="lv-carta-t" className={k(tamNome(foco.nome))} style={{ ['--pl' as string]: maiorPalavra(foco.nome) }}>{foco.nome}</h2>
              <p className="lv-est">{foco.atual ? <>Você está aqui. <span className="lv-junto">{linhaEstado(foco).slice('Você está aqui. '.length)}</span></> : linhaEstado(foco)}</p>
              <p className="lv-ct-pe">
                {foco.atual
                  ? <Link className="lv-bt-ir" to={rotaContinuar}>{rotulo || (comecou ? 'Continuar' : 'Começar')}<Seta /></Link>
                  : <>
                    {pe && <Link className="lv-bt-ir" to={rotaTopico(pe.id)}>Abrir capítulo<Seta /></Link>}
                    {atual && <button type="button" className="lv-lk" aria-label={cena ? `Voltar para onde estou: ${atual.nome}` : undefined} onClick={() => { onFoca(atual, null); focaCasa(atual.n); }}>{cena ? 'Voltar para onde estou' : `Voltar para ${atual.nome}`}</button>}
                  </>}
              </p>
            </div>
            {cena && <Cena cena={cena} espera={entra && troca === 0 ? (atual && atual.n >= 3 ? 2.3 : 1.2) : 0.25} />}
            <ol>
              {foco.topicos.map((t) => (
                <li key={t.t.id}>
                  <Link className={k('tp', t.feito && 'feito', t.aqui && 'aqui', t.t.id === achado && 'achado')} to={rotaTopico(t.t.id)}>
                    <span className="lv-tp-m" aria-hidden="true"><Check /></span>
                    <span><span className="lv-tp-t">{t.t.titulo}</span>{t.feito && <span className="sr"> (estudado)</span>}{t.aqui && <small>Você parou aqui</small>}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </article>
      </div>
    </div>
  );
}

/** Um trecho de texto com as palavras achadas marcadas (sem acento, palavra inteira; logica/revisaoLivro.realca). */
export function Marcado({ partes }: { partes: { t: string; marca: boolean }[] }) {
  return <>{partes.map((x, i) => (x.marca ? <mark key={i}>{x.t}</mark> : <Fragment key={i}>{x.t}</Fragment>))}</>;
}
