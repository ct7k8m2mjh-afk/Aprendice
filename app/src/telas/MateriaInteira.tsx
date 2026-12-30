import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact } from 'react';
import { materia as infoMateria } from '../dados/materias';
import { carregaLicao, useGeral, useIndiceRevisao } from '../dados/revisao';
import { toleraErro, usePalavras } from '../dados/palavrasDeVerdade';
import type { MateriaId } from '../dados/tipos';
import { atualizaMateria, useEstado, useMateriaEstado } from '../estado/loja';
import { agrupaPorCapitulo } from '../logica/revisaoGeral';
import { agrupaEmAreas, areasDe, buscaMateria, caminhoCurto, capitulosCurtos, montaMateria, topicoParaContinuar, type CasaMateria } from '../logica/materiaInteira';
import { paginaParada, paradaDaPagina, realca, rotaLivro, rotaSumario, trocaCurto } from '../logica/revisaoLivro';
import { defineTema, usaTema } from '../ui/Casca';
import { useTitulo } from '../ui/comum';
import { IcoSep, SetaE, useCobreCasca } from '../ui/revisao-livro/comum';
import { Marcado, Tabuleiro } from '../ui/revisao-livro/Tabuleiro';
import { RevisaoGeralTela } from './RevisaoGeral';
import '../estilo/livro.css';
import '../estilo/tabuleiro.css';

/** As paradas de cada tópico com lição em passos (para saber se a lição está toda lida). */
function useParadas(m: MateriaId, ids: readonly string[] | undefined): Record<string, string[]> | null {
  const chave = (ids || []).join('|');
  const [x, setX] = useState<{ k: string; p: Record<string, string[]> } | null>(null);
  useEffect(() => {
    if (!ids) return;
    let vivo = true;
    Promise.all(ids.map((id) => carregaLicao(m, id).then((l) => [id, l ? l.blocos.map((b) => b.id) : []] as const)))
      .then((pares) => { if (vivo) setX({ k: m + chave, p: Object.fromEntries(pares) }); });
    return () => { vivo = false; };
  }, [m, chave]); // eslint-disable-line react-hooks/exhaustive-deps
  return x && x.k === m + chave ? x.p : null;
}

/**
 * A MATÉRIA INTEIRA (/m/mat/geral/materia): o tabuleiro aprovado pelo dono em 13/12/2026 (`rev-mapa-materia`, "Tabuleiro").
 * Capítulos e tópicos = o índice da revisão (o mesmo do sumário do livro), agrupados em áreas por logica/materiaInteira.ts;
 * progresso real do aluno (lido no resumo, paradas lidas); a casa atual é a do último tópico aberto no livro.
 * Tela inteira por cima da casca, como o livro; a migalha "Revisão" volta ao site.
 */
export function MateriaInteiraTela() {
  const { m } = useParams() as { m: MateriaId };
  const info = infoMateria(m);
  const dados = useGeral(info?.ativa ? m : null);
  const ind = useIndiceRevisao(info?.ativa ? m : null);
  const est = useMateriaEstado(m);
  const escuro = usaTema();
  const paradas = useParadas(m, ind?.licoes);
  const defs = areasDe(m);

  const ag = useMemo(() => (dados && defs ? agrupaEmAreas(agrupaPorCapitulo(dados.topicos), defs) : null), [dados, defs]);
  const provas = useEstado().perfil?.provasAlvo;
  /** "Tenho pouco tempo": as casas que mais caem nas provas do aluno, quando ele liga (nulo = todas); sem contagem, o botão não existe */
  const curto = useMemo(() => caminhoCurto(dados, est.livro, provas || []), [dados, est.livro, provas]);
  const temCurto = useMemo(() => !!capitulosCurtos(dados?.caiu, provas || []), [dados, provas]);
  const mi = useMemo(() => (ag && paradas ? montaMateria(ag, { geral: est.geral, livro: est.livro, paradas, curto }) : null), [ag, paradas, est.geral, est.livro, curto]);
  /** o aluno acabou de terminar este capítulo no livro: a casa dele se completa e o peão anda até a próxima */
  const loc = useLocation(), nav = useNavigate();
  const [acabou] = useState(() => ((loc.state || {}) as { acabou?: string }).acabou || null);
  // a festa é uma vez só: recarregar a tela ou voltar pelo navegador não a repete
  useEffect(() => { if (acabou) nav(loc.pathname + loc.search, { replace: true, state: null }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useTitulo(`A matéria inteira · Revisão de ${info?.nome || ''}`);

  const [focoN, setFocoN] = useState<number | null>(null);
  const [achado, setAchado] = useState<string | null>(null);
  const [achadoPag, setAchadoPag] = useState(0); // a página do tópico achado que trata do que foi buscado
  const [troca, setTroca] = useState(0);
  const [q, setQ] = useState('');
  const [resAberto, setResAberto] = useState(false);
  const [sel, setSel] = useState(-1);
  // depois de escolher um resultado da busca, o foco do teclado vai para o que foi escolhido (o tópico achado na carta ou a casa)
  /** o link "Tenho pouco tempo" é redesenhado ao ser apertado: o foco do teclado volta para ele */
  const focaLk = useRef(false);
  const focaDepois = useRef<{ n: number; top: string | null } | null>(null);
  const buscaRef = useRef<HTMLInputElement>(null), resRef = useRef<HTMLDivElement>(null), mainRef = useRef<HTMLDivElement>(null);

  const palavras = usePalavras(!!q);
  const r = useMemo(() => (mi ? buscaMateria(mi, q, toleraErro([palavras])) : null), [mi, q, palavras]);
  const toks = r?.toks || [];
  const filtro = r && r.ativa ? r.conj : null;
  const itens = r ? [...r.casas.slice(0, 4).map((c) => ({ c, top: null as string | null, pag: 0 })), ...r.topicos.slice(0, 6).map((x) => ({ c: x.casa, top: x.top.t.id, pag: x.pag }))] : [];
  const mostraRes = resAberto && !!filtro;

  const pronto = !!info && !!mi;
  useCobreCasca(pronto);

  const foca = (c: CasaMateria, top: string | null = null, pag = 0) => { setFocoN(c.n); setAchado(top); setAchadoPag(pag); setTroca((t) => t + 1); };
  const fecha = () => { setResAberto(false); setSel(-1); };
  /** liga e desliga "Tenho pouco tempo"; a carta vai para onde o peão fica */
  const aoCurto = () => {
    atualizaMateria(m, (x) => ({ ...x, livro: trocaCurto(x.livro, !curto) }));
    setFocoN(null); setAchado(null); setTroca((t) => t + 1); focaLk.current = true;
  };
  const escolhe = (i: number) => {
    const it = itens[i]; if (!it) return;
    fecha(); setQ(''); focaDepois.current = { n: it.c.n, top: it.top }; foca(it.c, it.top, it.pag);
  };
  // a carta é remontada a cada troca: o foco só pode ir para ela depois de desenhada
  useEffect(() => {
    if (focaLk.current) { focaLk.current = false; mainRef.current?.querySelector<HTMLElement>('.lv-ct-pe [aria-pressed]')?.focus({ preventScroll: true }); return; }
    const f = focaDepois.current; if (!f) return;
    focaDepois.current = null;
    const raiz = mainRef.current;
    const alvo = (f.top && raiz?.querySelector<HTMLElement>('.lv-carta .lv-tp.lv-achado')) || raiz?.querySelector<HTMLElement>(`.lv-casa[data-n="${f.n}"]`);
    alvo?.focus();
  }, [troca]);
  const teclaBusca = (e: TeclaReact<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (itens.length) { setResAberto(true); setSel((s) => (s + 1) % itens.length); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (itens.length) { setResAberto(true); setSel((s) => (s - 1 + itens.length) % itens.length); } }
    else if (e.key === 'Enter') { if (mostraRes && itens.length) { e.preventDefault(); escolhe(Math.max(sel, 0)); } }
    else if (e.key === 'Escape') { e.preventDefault(); if (mostraRes) fecha(); else { setQ(''); buscaRef.current?.blur(); } }
  };
  // o item escolhido com as setas fica à vista na lista
  useEffect(() => { if (sel >= 0) resRef.current?.querySelector(`#lv-mi-r${sel}`)?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  // "/" leva à busca, de qualquer lugar da tela
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const al = e.target as HTMLElement;
      if (e.key === '/' && !al.matches?.('input,textarea,select')) { e.preventDefault(); buscaRef.current?.focus(); buscaRef.current?.select(); }
    };
    document.addEventListener('keydown', f);
    return () => document.removeEventListener('keydown', f);
  }, []);

  if (!info) return <div className="conteudo vazio"><h3>Matéria não encontrada</h3><Link to="/materias" className="btn sec">Ver matérias</Link></div>;
  if (dados === null) return <RevisaoGeralTela />;
  if (!mi) return <div key="lv" className="lv lv-mi"><header className="lv-topo" /></div>; // a tela do livro, vazia: nunca o menu do site no meio

  const foco = (focoN && mi.casas[focoN - 1]) || mi.atual || mi.casas[0];
  if (!foco) return <RevisaoGeralTela />;
  const cont = topicoParaContinuar(mi, curto);
  const ult = est.livro?.ult?.id;
  // o botão da casa atual diz para onde leva: ao capítulo seguinte ou, com tudo estudado, de volta ao começo do mesmo
  const tudo = mi.casas.every((c) => c.estado === 'ok' || (!!curto && !curto.has(c.nome))), nCont = cont ? mi.casas.find((c) => c.topicos.some((t) => t.t.id === cont.id))?.n : undefined;
  const rotulo = tudo ? 'Reler o capítulo' : !nCont || !mi.atual || nCont === mi.atual.n ? null : nCont > mi.atual.n ? 'Próximo capítulo' : 'Capítulo que falta';
  const temUlt = !!ult && mi.casas.some((c) => c.topicos.some((t) => t.t.id === ult));

  return (
    // key: sem ela o React reaproveitava o <div className="conteudo"> do "Carregando" (dentro da coluna do site) e a raiz
    // saltava da coluna para a janela inteira já pintada (CLS de 0,17 no Lighthouse); com a key a raiz nasce na tela inteira
    <div key="lv" className="lv lv-mi" onClick={(e) => { if (!(e.target as HTMLElement).closest('.lv-busca')) fecha(); }}>
      <a className="sr" href="#lv-conteudo" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Ir para o conteúdo</a>
      <header className="lv-topo">
        <nav className="lv-trilha" aria-label="Você está em">
          <Link to="/revisao" className="lv-volta" title="Voltar à aba Revisão"><SetaE />Revisão</Link>
          <IcoSep />
          <Link to={rotaSumario(m)} className="lv-nome" title={`Sumário do livro de ${info.nome}`}>{info.nome}</Link>
          <IcoSep />
          <span className="lv-fim" aria-current="page">A matéria inteira</span>
        </nav>
        <div className="lv-busca" role="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
          <input ref={buscaRef} type="search" autoComplete="off" spellCheck={false} placeholder="Buscar capítulo ou tópico" aria-label={`Buscar capítulo ou tópico de ${info.nome}`}
            role="combobox" aria-expanded={mostraRes} aria-controls="lv-mi-res" aria-autocomplete="list" aria-activedescendant={mostraRes && sel >= 0 ? `lv-mi-r${sel}` : undefined} value={q}
            onChange={(e) => { setQ(e.target.value); setSel(-1); setResAberto(true); }} onFocus={() => setResAberto(true)} onKeyDown={teclaBusca} />
          <kbd aria-hidden="true">/</kbd>
          {mostraRes && r && (
            <div id="lv-mi-res" className="lv-res" role="listbox" aria-label="Resultados da busca" ref={resRef}>
              {!r.casas.length && !r.topicos.length && <p className="lv-res-vazio">Nada com “{r.q}”. Tente outra palavra, como radiano ou juros.</p>}
              {r.casas.length > 0 && <p className="lv-res-g" role="presentation">Capítulos</p>}
              {r.casas.slice(0, 4).map((c, i) => (
                <button key={'c' + c.n} id={`lv-mi-r${i}`} type="button" className="lv-res-i" role="option" aria-selected={sel === i} onClick={() => escolhe(i)}>
                  <span className="lv-n">{c.n}</span><b><Marcado partes={realca(c.nome, toks)} /></b><small>{c.area.nome}</small>
                </button>
              ))}
              {r.topicos.length > 0 && <p className="lv-res-g" role="presentation">Tópicos</p>}
              {r.topicos.slice(0, 6).map((x, j) => {
                const i = Math.min(r.casas.length, 4) + j;
                return (
                  <button key={'t' + x.top.t.id} id={`lv-mi-r${i}`} type="button" className="lv-res-i lv-rtop" role="option" aria-selected={sel === i} onClick={() => escolhe(i)}>
                    <span className="lv-n">{x.casa.n}</span><b><Marcado partes={realca(x.top.t.titulo, toks)} /></b>
                    <small>{x.casa.nome}{x.termo && <> · <Marcado partes={realca(x.termo, toks)} /></>}</small>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="lv-ferr">
          {temUlt && !acabou
            ? <Link className="lv-bt" to={rotaLivro(m, ult, paginaParada(est.livro, ult, paradas?.[ult]))}>Voltar ao capítulo</Link>
            : <Link className="lv-bt" to={rotaSumario(m)}>Sumário do livro</Link>}
          <button type="button" className="lv-bt lv-bt-tema" aria-label="Trocar entre tema de dia e de noite" onClick={() => defineTema(escuro ? 'claro' : 'escuro')}>{escuro ? 'Dia' : 'Noite'}</button>
        </div>
      </header>

      {/* div, não <main>: a tela já fica dentro do <main id="principal"> da casca (uma região principal só para o leitor de tela) */}
      <div id="lv-conteudo" className="lv-main" tabIndex={-1} ref={mainRef}>
        <Tabuleiro mi={mi} nomeMateria={info.nome} foco={foco} achado={achado} troca={troca} filtro={filtro} comecou={temUlt || mi.total.feitos > 0}
          rotaTopico={(id) => rotaLivro(m, id, id === achado ? paradaDaPagina(achadoPag) : id === ult ? paginaParada(est.livro, id, paradas?.[id]) : {})} rotaContinuar={tudo && mi.atual ? rotaLivro(m, mi.atual.topicos[0].t.id) : cont ? rotaLivro(m, cont.id, paginaParada(est.livro, cont.id, paradas?.[cont.id])) : rotaSumario(m)} onFoca={foca} rotulo={rotulo} curto={curto} aoCurto={temCurto ? aoCurto : undefined} acabou={acabou} />
      </div>
    </div>
  );
}
