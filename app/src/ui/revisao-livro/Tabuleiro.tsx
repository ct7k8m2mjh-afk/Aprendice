import { Fragment, useMemo, useRef, type KeyboardEvent as TeclaReact, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { linhaCentro, linhaEstado, topicoParaAbrir, type AreaMateria, type CasaMateria, type MateriaInteira } from '../../logica/materiaInteira';
import { k, Seta } from './comum';

/** seta curta ao lado do nome de cada território (aponta o sentido das casas) */
const SetaT = () => <svg viewBox="0 0 15 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4" /></svg>;
const Check = () => <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.6 5.4l2.3 2.3 4.5-5.2" /></svg>;
/** o peão da casa atual (lima com contorno escuro nos dois temas, como o protótipo) */
const Peao = () => (
  <svg className="lv-peao" viewBox="0 0 46 62" aria-hidden="true">
    <ellipse cx="25" cy="55" rx="17" ry="5" fill="rgba(10,11,14,.3)" />
    <path d="M23 4a10 10 0 0 1 6.3 17.8c1.3.6 2.2 1.5 2.2 2.6 0 1-.9 1.8-2.2 2.4L34.4 46c2.8 1.1 4.6 2.7 4.6 4.5C39 54.1 31.8 57 23 57S7 54.1 7 50.5c0-1.8 1.8-3.4 4.6-4.5l5.1-19.2c-1.3-.6-2.2-1.4-2.2-2.4 0-1.1.9-2 2.2-2.6A10 10 0 0 1 23 4Z" fill="var(--lv-lima)" stroke="#17181C" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M17.5 10.5a7 7 0 0 1 4.5-2.7M15.5 44.5c2 .8 4.6 1.3 7.5 1.3" fill="none" stroke="#17181C" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** peso de uma casa na largura do lado: cresce com o número de tópicos (a casa atual ganha um pouco mais) */
const pesoCasa = (c: CasaMateria) => 11 + c.total + (c.atual ? 5 : 0);
/** nome comprido (mais de 22 letras): na casa atual de cima ou de baixo, a casa ganha mais largura (estilo/livro.css),
 *  para o nome caber em até três linhas e não descer (ou subir) até a trilha de pontos */
const nomeLongo = (c: CasaMateria) => c.atual && c.nome.length > 22;

/** marcas de transferidor na arte do centro (só enfeite) */
function ticos(): string {
  let t = '';
  for (let g = 0; g < 360; g += 10) {
    const r = (g * Math.PI) / 180, l = g % 30 === 0 ? 14 : 7;
    t += `M${(430 + 215 * Math.cos(r)).toFixed(1)} ${(270 + 215 * Math.sin(r)).toFixed(1)}L${(430 + (215 + l) * Math.cos(r)).toFixed(1)} ${(270 + (215 + l) * Math.sin(r)).toFixed(1)}`;
  }
  return t;
}
const TICOS = ticos();

/** degrau de letra do nome da casa atual no centro: o nome comprido desce um ou dois degraus (estilo/livro.css) */
const tamNome = (n: string) => (n.length > 22 ? 'longo' : n.length > 14 ? 'medio' : null);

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
  rotaTopico: (id: string) => string;
  rotaContinuar: string;
  onFoca: (c: CasaMateria, topico?: string | null) => void;
}

/**
 * O TABULEIRO da matéria inteira: as casas contornam a mesa (no sentido do relógio), agrupadas em territórios por área;
 * o peão fica na casa atual; no centro, "Você está em" e o botão principal; a carta mostra os tópicos da casa em foco.
 * As setas ← e → andam pelas casas (e focam a carta nelas). Só a casa em foco entra na ordem do Tab (as outras ficam
 * com tabIndex -1): um Tab sai das casas e vai para "Continuar" e para a carta.
 */
export function Tabuleiro({ mi, nomeMateria, foco, achado, troca, filtro, rotaTopico, rotaContinuar, onFoca }: TabuleiroProps) {
  const tabRef = useRef<HTMLDivElement>(null);
  const A = mi.areas;
  const atual = mi.atual;

  const casa = (c: CasaMateria): ReactNode => (
    <button key={c.n} type="button" data-n={c.n} className={k('casa', c.estado, c.atual && 'atual', nomeLongo(c) && 'nm-longo', c.n === foco.n && 'sel', filtro && filtro.has(c.n) && 'acha')}
      style={{ ['--w' as string]: pesoCasa(c) }} tabIndex={c.n === foco.n ? 0 : -1} aria-label={`Casa ${c.n}: ${c.nome}. ${linhaEstado(c)}`} aria-pressed={c.n === foco.n}
      onClick={() => onFoca(c, null)}>
      {c.atual && <Peao />}
      <span className="lv-cs-pp" aria-hidden="true">{c.topicos.map((t, i) => <i key={i} className={t.feito ? 'lv-f' : undefined} />)}</span>
      <span className="lv-cs-tx" aria-hidden="true"><b className="lv-cs-n">{c.n}</b><span className="lv-cs-nm">{c.nome}</span></span>
    </button>
  );
  const territorio = (a: AreaMateria | undefined): ReactNode => a && (
    <div key={a.n} className={k('terr', 'ar' + a.n)} style={{ ['--peso' as string]: a.casas.reduce((s, c) => s + 11 + c.total, 0) }}>
      <p className="lv-terr-n">{a.nome}<SetaT /></p>
      <div className="lv-terr-c">{a.casas.map(casa)}</div>
    </div>
  );
  // casas de cada lado, para o rótulo do leitor de tela ("Casas 1 a 11")
  const faixa = (as: (AreaMateria | undefined)[]) => {
    const cs = as.flatMap((a) => a?.casas || []);
    return cs.length ? `Casas ${cs[0].n} a ${cs[cs.length - 1].n}` : 'Casas';
  };

  const teclas = (e: TeclaReact<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = [...(tabRef.current?.querySelectorAll<HTMLButtonElement>('.lv-casa') || [])].sort((x, y) => +x.dataset.n! - +y.dataset.n!);
    const i = bs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
    e.preventDefault(); bs[j].focus(); onFoca(mi.casas[j], null);
  };

  /** leva o foco do teclado para o botão de uma casa (a casa continua montada: só a carta é remontada na troca) */
  const focaCasa = (n: number) => tabRef.current?.querySelector<HTMLButtonElement>(`.lv-casa[data-n="${n}"]`)?.focus();

  const pe = useMemo(() => topicoParaAbrir(foco), [foco]);
  const legenda = (
    <p className="lv-legs" aria-label="Como ler o tabuleiro">
      <span className="lv-leg"><i className="lv-l-ok" />Completo</span>
      <span className="lv-leg"><i className="lv-l-meio" />Começado</span>
      <span className="lv-leg"><i />Por fazer</span>
      <span className="lv-leg"><b className="lv-l-pp" />1 tópico</span>
    </p>
  );

  return (
    <div className={k('tabu', filtro && 'filtrando')} ref={tabRef} onKeyDown={teclas}>
      <nav className="lv-lado lv-l-cima" aria-label={faixa([A[0], A[1]])}>{territorio(A[0])}{territorio(A[1])}</nav>
      <nav className="lv-lado lv-l-dir" aria-label={faixa([A[2]])}>{territorio(A[2])}</nav>
      <nav className="lv-lado lv-l-baixo" aria-label={faixa([A[3], A[4]])}>{territorio(A[3])}{territorio(A[4])}</nav>
      <nav className="lv-lado lv-l-esq" aria-label={faixa([A[5]])}>{territorio(A[5])}</nav>

      <div className="lv-centro">
        <svg className="lv-arte" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="430" cy="270" r="215" /><circle cx="430" cy="270" r="148" />
            <path d="M150 270H760M430 20V520" /><path d="M430 270L616 162.6V270Z" /><path d="M472 270A42 42 0 0 0 466.4 249" />
            <path d="M215 270 430 55l215 215-215 215Z" />
          </g>
          <path d={TICOS} fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>

        <section className="lv-onde" aria-labelledby="lv-onde-t">
          <p className="lv-nome">{nomeMateria}</p>
          <h1 id="lv-onde-t" className={k(tamNome(atual?.nome || ''))}><small>Você está em</small>{atual?.nome}</h1>
          <p className="lv-est">{linhaCentro(mi)}</p>
          {atual && <Link className="lv-bt-ir" to={rotaContinuar}>Continuar em {atual.nome}<Seta /></Link>}
          {legenda}
        </section>

        <article key={troca} className={k('carta', 'ar' + foco.area.n, foco.total > 6 && 'muitos', troca > 0 && 'troca')} aria-live="polite" aria-labelledby="lv-carta-t">
          <p className="lv-ct-cab"><span>{foco.area.nome}</span><b>Casa {foco.n}</b></p>
          <h2 id="lv-carta-t">{foco.nome}</h2>
          <p className="lv-est">{linhaEstado(foco)}</p>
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
          {!foco.atual && atual && (
            <p className="lv-ct-pe">
              {pe && <Link className="lv-bt-2" to={rotaTopico(pe.id)}>Abrir capítulo</Link>}
              <button type="button" className="lv-lk" onClick={() => { onFoca(atual, null); focaCasa(atual.n); }}>Voltar para {atual.nome}</button>
            </p>
          )}
        </article>
      </div>
    </div>
  );
}

/** Um trecho de texto com as palavras achadas marcadas (sem acento, palavra inteira; logica/revisaoLivro.realca). */
export function Marcado({ partes }: { partes: { t: string; marca: boolean }[] }) {
  return <>{partes.map((x, i) => (x.marca ? <mark key={i}>{x.t}</mark> : <Fragment key={i}>{x.t}</Fragment>))}</>;
}
