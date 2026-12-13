import { useRegiao } from '../ui/FiltroRegiao';
import { filtraTema, questoesTreinoGeral } from '../logica/regiao';
import { Link, useParams } from 'react-router-dom';
import { useEffect, useLayoutEffect, useMemo, type CSSProperties, type ReactNode } from 'react';
import { urlCapa, useMateria, type MateriaCarregada } from '../dados/conteudo';
import { CAIXA_CAPA } from '../dados/capas';
import { MATERIAS, ORDEM_MENU, materia as infoMateria } from '../dados/materias';
import { useEstado, useMateriaEstado } from '../estado/loja';
import { progressoEscada, resumoMateria } from '../logica/estatisticas';
import { agendaDe, diasEntre, SAIDA, type Agenda } from '../logica/revisao';
import { resumoErros } from '../logica/resumoErros';
import { Anel, Barra, Carregando, plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { ArteTreinoMateria, CirculoMateria } from '../ui/IconeMateria';
import { IcTema } from '../ui/IconeTema';
import { ProgressoMateria } from '../ui/ProgressoMateria';
import { COPIAS_CICLO, propsCopia, useRoloHorizontal } from '../ui/rolo';
import type { MateriaId } from '../dados/tipos';
import { previasFlash } from '../logica/previasFlash';
import { comFracoes } from '../ui/Fracao';
import type { EstadoMateria } from '../estado/tipos';
import { composicaoRodada, descreveTreino } from '../logica/rodadaTreino';
import { AtalhosGeral } from './RevisaoGeral';

/** prioridade de rede da arte da capa. O React 18 não conhece `fetchPriority` (avisa no console): vai o atributo HTML
 * em minúsculas, que o navegador entende igual (super revisão, 01/12/2026). */
const FETCH_ALTA = { fetchpriority: 'high' } as Record<string, string>;

export function ListaMaterias() {
  useTitulo('Matérias');
  return (
    <div className="conteudo">
      <div className="titulo-pag"><div><h1>Matérias</h1><p className="sub">Todas as matérias do ENEM e dos vestibulares.</p></div></div>
      <div className="grade g2">
        {[...MATERIAS].sort((a, b) => (ORDEM_MENU.indexOf(a.id) + 1 || 99) - (ORDEM_MENU.indexOf(b.id) + 1 || 99)).map((m) => ( /* ordem do menu (dono, 27/11/2026) */
          <Link key={m.id} to={`/m/${m.id}`} className={`linha-mat m-${m.id}` + (m.ativa ? '' : ' inativa')}>
            <CirculoMateria m={m.id} tam={56} />
            <span><b>{m.nome}</b><small>{m.ativa ? m.descricao : 'Em preparação. As questões chegam com as provas completas.'}</small></span>
            <Icone nome="direita" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Linha de apoio do cabeçalho: número de temas e, se a matéria ainda não tem questões, "questões em preparação"
 *  (o mesmo texto em todas as telas da matéria; nunca "questões reais" numa matéria sem questão). */

/** Cabeçalho de toda tela da matéria (sistema do protótipo): nome em Dancing Script na cor da matéria e a linha de apoio. */
export function CabMateria({ m, nome, sub, titulo = true, children }: { m: MateriaId; nome: string; sub?: string; titulo?: boolean; children?: ReactNode }) {
  return (
    <div className="mat-cab">
      <div className="mat-cab-txt">
        {titulo ? <h1 className="tit-mat">{nome}</h1> : <Link to={`/m/${m}`} className="tit-mat">{nome}</Link>}
        {sub && <p className="mat-sub num">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Capa da matéria (comando 32 do dono): faixa larga (3:1 nas referências REF-CLARO/REF-ESCURO de docs/capas/), fundo suave
 *  da paleta, objetos à direita (montados por scripts/capas.py, na posição e com a sombra da referência) e, à esquerda,
 *  o cabeçalho da matéria (título em Dancing Script). A caixa da arte vem de dados/capas.ts, em frações da referência. */
export function CapaMateria({ m, nome, sub, children }: { m: MateriaId; nome: string; sub?: string; children?: ReactNode }) {
  const url = urlCapa(m);
  const cx = CAIXA_CAPA[m];
  const vars = cx ? { '--cl': cx[0], '--ct': cx[1], '--cr': cx[2], '--cb': cx[3] } as CSSProperties : undefined;
  return (
    <div className="capa-mat-env">
      <header className={'capa-mat' + (url && cx ? ' com-arte' : '')} style={vars}>
        <CabMateria m={m} nome={nome} sub={sub}>{children}</CabMateria>
        {url && cx && <img className="cm-arte" src={url} alt="" decoding="async" {...FETCH_ALTA} />}
      </header>
    </div>
  );
}

/** Faixa de temas: sempre no topo da matéria (vocabulário do produto). Compacta dentro de um tema ou conteúdo. */
export function FaixaTemas({ mc, s, atual, compacta = false }: { mc: MateriaCarregada; s: EstadoMateria; atual?: string; compacta?: boolean }) {
  // rolagem lateral, roda do mouse (girar para baixo anda para a direita) e setas: ui/rolo.ts
  // no computador com mouse, ciclo infinito: a lista é desenhada mais COPIAS_CICLO vezes (cópias fora do leitor e do Tab)
  const { rolo, bordas, mede, anda, ciclo } = useRoloHorizontal(mc.id);
  const rg = useRegiao();
  // Todos os cartões têm a mesma altura (ícone + duas linhas de nome), em todas as matérias. O nome nunca é cortado:
  // o cartão cujo nome pediria 3 ou mais linhas fica mais largo, de 10 em 10 px, até caber em duas.
  const ajusta = () => {
    const r = rolo.current; if (!r) return;
    const itens = [...r.querySelectorAll<HTMLElement>('.ft-item')];
    for (const it of itens) it.style.removeProperty('--ft-w');
    for (const it of itens) {
      const n = it.querySelector<HTMLElement>('.ft-nome'); if (!n) continue;
      const lh = parseFloat(getComputedStyle(n).lineHeight) || 20;
      const linhas = () => { const rg = document.createRange(); rg.selectNodeContents(n); return Math.round(rg.getBoundingClientRect().height / lh); };
      const base = it.getBoundingClientRect().width;
      let w = base;
      while (linhas() > 2 && w < base * 2) { w += 10; it.style.setProperty('--ft-w', `${w}px`); }
      // cartão alargado: mais 10 px de respiro, para a linha mais longa não encostar na borda
      if (w > base) it.style.setProperty('--ft-w', `${w + 10}px`);
    }
    mede();
  };
  useLayoutEffect(() => {
    ajusta();
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) ajusta(); });
    addEventListener('resize', ajusta);
    return () => { vivo = false; removeEventListener('resize', ajusta); };
  }, [mc.id, compacta]);
  useEffect(() => {
    const el = rolo.current?.querySelector<HTMLElement>('.ft-item.atual');
    // sem animação: a rolagem suave era interrompida pelo alinhamento da grade e o tema atual ficava fora da tela (revisão 02/12)
    // faixa em pílulas (tela do conteúdo no celular, proposta 5): o tema atual fica no começo da faixa, não no meio
    const r = rolo.current;
    const pilula = !!el && getComputedStyle(el).flexDirection === 'row';
    if (el && r) r.scrollTo({ left: pilula ? el.offsetLeft - r.offsetLeft - parseFloat(getComputedStyle(r).paddingLeft) : el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2, behavior: 'instant' });
    mede();
  }, [atual]);
  return (
    <nav className={'faixa-temas' + (compacta ? ' compacta' : '') + (bordas.e ? ' fe' : '') + (bordas.d ? ' fd' : '')} aria-label="Faixa de temas">
      {bordas.e && <button className="ft-seta esq" onClick={() => anda(-1)} aria-label="Temas anteriores"><Icone nome="esquerda" /></button>}
      <div className="ft-rolo" ref={rolo} onScroll={mede}>
        {Array.from({ length: ciclo ? COPIAS_CICLO + 1 : 1 }, (_, k) => mc.conteudo.modulos.map((mod) => {
          const p = progressoEscada(questoesDoTema(mc, mod.id, rg.conj), s);
          return (
            <Link key={`${k}-${mod.id}`} to={`/m/${mc.id}/tema/${mod.id}`} className={'ft-item' + (atual === mod.id ? ' atual' : '')} aria-current={atual === mod.id && !k ? 'page' : undefined} {...propsCopia(k)}>
              <span className="ft-ic"><IcTema m={mc.id} tema={mod.id} tam={compacta ? 76 : 112} /></span>
              <span className="ft-nome">{mod.nome}</span>
              <Barra valor={p.total ? p.feitas / p.total : 0} rotulo={`Progresso em ${mod.nome}`} />
            </Link>
          );
        }))}
      </div>
      {bordas.d && <button className="ft-seta dir" onClick={() => anda(1)} aria-label="Próximos temas"><Icone nome="direita" /></button>}
    </nav>
  );
}

/** As questões de prática de um tema pelo filtro de região (soma das listas de cada conteúdo, logica/regiao.ts: filtraTema). */
export function questoesDoTema(mc: MateriaCarregada, modId: string, conj: Parameters<typeof filtraTema>[2]) {
  const mod = mc.conteudo.modulos.find((x) => x.id === modId);
  return mod ? filtraTema(mod.subs.map((x) => x.id), (id) => mc.porSub.get(id) || [], conj).l : [];
}

function EmPreparacao({ m }: { m: MateriaId }) {
  const info = infoMateria(m)!;
  useTitulo(info.nome);
  return (
    <div className={`conteudo m-${m}`}>
      <CapaMateria m={m} nome={info.nome} sub={info.descricao} />
      <section className="bloco preparo">
        <span className="preparo-ic" aria-hidden><Icone nome="camadas" tam={28} /></span>
        <h2>Questões em preparação</h2>
        <p className="miolo">
          {`As questões de ${info.nome} chegam com as provas completas, cada uma com fonte (prova, ano, número e link) e gabarito.`}
        </p>
        <ol className="preparo-passos">
          <li><b>Provas completas</b><span>ENEM e vestibulares de todas as regiões, diretamente das provas oficiais.</span></li>
          <li><b>Gabarito conferido</b><span>Oficial, quando a banca publica; sem ele, o Gabarito do Aprendice, sempre com aviso.</span></li>
          <li><b>Resolução revisada</b><span>Conferida com a fonte e revisada pela banca do Aprendice.</span></li>
        </ol>
        <div className="preparo-acoes">
          <Link to="/provas" className="btn sec">Ver o catálogo de provas</Link>
          <Link to="/simulados" className="btn fantasma">Simulados disponíveis <Icone nome="direita" /></Link>
        </div>
      </section>
    </div>
  );
}

export function Materia() {
  const { m } = useParams() as { m: MateriaId };
  const info = infoMateria(m);
  const mc = useMateria(info?.ativa ? m : null);
  const s = useMateriaEstado(m);
  const e = useEstado();
  const rg = useRegiao();
  useTitulo(info?.nome || 'Matéria');
  if (!info) return <div className="conteudo vazio"><h3>Matéria não encontrada</h3><Link to="/materias" className="btn sec">Ver matérias</Link></div>;
  if (!info.ativa) return <EmPreparacao m={m} />;
  if (!mc) return <div className="conteudo"><Carregando /></div>;

  const r = resumoMateria(mc, s, Date.now(), agendaDe(e));
  const nFlash = mc.conteudo.flash.length + mc.conteudo.flashImg.length;
  const temTreino = temTreinoGeral(mc, rg.conj);

  const vazia = mc.banco.length === 0;
  const acertoPct = r.feitas ? Math.round((r.acertos / r.feitas) * 100) : 0;

  const erFaixa = new URLSearchParams(location.hash.split('?')[1] || '').get('er') === '2';
  return (
    <div className={`conteudo m-${m}`}>
      <CapaMateria m={m} nome={info.nome}>
        <div className="mat-anel"><Anel valor={r.feitas ? r.acertos / r.feitas : 0} tam={58} espessura={6}>{acertoPct}%</Anel><span className="fraco">de acerto<br />{r.feitas ? plural(r.feitas, 'questão feita', 'questões feitas') : 'nenhuma questão feita'}</span></div>
      </CapaMateria>

      <FaixaTemas mc={mc} s={s} />

      {vazia && (
        <section className="bloco preparo">
          <span className="preparo-ic" aria-hidden><Icone nome="camadas" tam={28} /></span>
          <h2>Questões de {info.nome} em preparação</h2>
          <p className="miolo">Os temas já estão disponíveis. As questões chegam com as provas completas, cada uma com fonte (prova, ano, número e link), gabarito e nível de dificuldade.</p>
          <div className="preparo-acoes"><Link to="/simulados" className="btn sec">Ver simulados</Link></div>
        </section>
      )}
      {/* revisão geral (comando 37): visível mesmo antes das questões chegarem */}
      {vazia && <nav className="mat-atalhos mat-atalhos-geral" aria-label={`Revisão de ${info.nome}`}><AtalhosGeral m={m} /></nav>}

      {!vazia && (
      <div className={'mat-topo' + (temTreino ? '' : ' sem-capa')}>
        <div className={'mat-duo' + (temTreino ? '' : ' so-prog')}>
        {temTreino && (
        <CapaTreinoGeral mc={mc} s={s} conj={rg.conj} />
        )}
        <ProgressoMateria mc={mc} s={s} />
        </div>
        {/* Atalhos da matéria (dono, 12 e 13/12/2026): a barra de quatro atalhos saiu; ficam Flashcards e a revisão dos erros.
            Flashcards é um botão grande, com prévias dos cartões da matéria passando dentro dele (aprovado em 13/12).
            A revisão dos erros segue como estava na barra até o desenho novo dela ser aprovado. */}
        {/* PROPOSTA (página de aprovação, 13/12/2026): "Revise seus erros" com mais informação, em duas posições:
            ?er=1 ao lado do Flashcards, ?er=2 em faixa inteira embaixo (só neste ramo de proposta) */}
        <nav className={'mat-grandes' + (erFaixa ? '' : ' em-par')} aria-label={`Flashcards e revisão dos erros de ${info.nome}`}>
          {nFlash > 0 && (
          <Link to={`/m/${m}/flashcards`} className="grande-item">
            <span className="grande-txt">
              <b className="grande-tit">Flashcards</b>
              <span className="grande-p">Responda com suas palavras e memorize cada conteúdo.</span>
              <span className="grande-pe">
                <span className="grande-seta" aria-hidden><Icone nome="direita" /></span>
                <span className="grande-num">{r.flashVencidos ? `${r.flashVencidos} para revisar hoje` : plural(r.flashNovos, 'cartão novo', 'cartões novos')}</span>
              </span>
            </span>
            <PreviasFlash mc={mc} />
          </Link>
          )}
          <BotaoErros mc={mc} s={s} ag={agendaDe(e)} faixa={erFaixa} />
        </nav>
      </div>
      )}
    </div>
  );
}

/** dias da semana, como no gráfico do Meu progresso */
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Botão "Revise seus erros" da matéria (PROPOSTA de 13/12/2026): quantas questões voltam hoje, a agenda dos próximos
 *  7 dias, os conteúdos com mais erros e quantas estão em revisão. Sem erro nenhum, explica como a revisão funciona.
 *  Com questões para hoje, o botão já abre a primeira delas na revisão; sem nenhuma, só informa. */
function BotaoErros({ mc, s, ag, faixa }: { mc: MateriaCarregada; s: EstadoMateria; ag: Agenda; faixa: boolean }) {
  const er = useMemo(() => resumoErros(mc, s, Date.now(), ag), [mc, s, ag]);
  const nomeSub = useMemo(() => new Map(mc.conteudo.modulos.flatMap((x) => x.subs.map((c) => [c.id, c.nome] as const))), [mc]);
  const vazio = er.emRevisao === 0;
  const max = Math.max(1, ...er.dias.map((x) => x.n));
  const faltam = er.proxima !== null ? diasEntre(Date.now(), er.proxima) : 0;
  const lista = er.conteudos.slice(0, faixa ? 3 : 2);
  const classe = 'grande-item er' + (faixa ? ' er-faixa' : '') + (vazio ? ' er-vazio' : '');
  const miolo = (
    <>
      <span className="er-cab">
        <b className="grande-tit">Revise seus erros</b>
        {vazio ? <span className="grande-p">O que você errar volta aqui na data certa, até você acertar.</span>
          : er.hoje > 0 ? <span className="er-hoje"><b className="num">{er.hoje}</b><span>{er.hoje === 1 ? 'questão volta hoje' : 'questões voltam hoje'}</span></span>
            : <span className="er-hoje em-dia"><b>Em dia</b><span>A próxima volta {faltam <= 1 ? 'amanhã' : `em ${faltam} dias`}</span></span>}
      </span>
      {vazio ? (
        <span className="grande-palco er-passos" aria-hidden>
          <span><i>1</i>Você erra uma questão</span>
          <span><i>2</i>Ela volta na data certa</span>
          <span><i>3</i>Com {SAIDA} acertos em dias diferentes, sai</span>
        </span>
      ) : (
        <>
          <span className="grande-palco er-semana" role="img" aria-label={`Questões que voltam nos próximos 7 dias: ${er.dias.map((x) => x.n).join(', ')}`}>
            <span className="er-rot">Próximos 7 dias</span>
            <span className="er-cols" aria-hidden>
              {er.dias.map((x, i) => (
                <span key={x.d} className={'er-col' + (i === 0 ? ' hoje' : '')}>
                  <b className="num">{x.n || ''}</b>
                  <i style={{ height: x.n ? `${Math.max(16, (x.n / max) * 100)}%` : 3 }} />
                  <small>{i === 0 ? 'hoje' : SEMANA[new Date(x.d).getDay()]}</small>
                </span>
              ))}
            </span>
          </span>
          <span className="er-onde">
            <span className="er-rot">Conteúdos com mais erros</span>
            {lista.map((c) => (
              <span key={c.sub} className="er-linha" title={nomeSub.get(c.sub) || c.sub}><i className="ponto-sub" aria-hidden /><span>{nomeSub.get(c.sub) || c.sub}</span><b className="num">{c.n}</b></span>
            ))}
          </span>
        </>
      )}
      <span className="grande-pe">
        {er.primeira && <span className="grande-seta" aria-hidden><Icone nome="direita" /></span>}
        <span className="grande-num er-total">
          {vazio ? 'Nenhum erro na revisão' : plural(er.emRevisao, 'questão em revisão', 'questões em revisão')}
          {er.superadas > 0 && <small>{plural(er.superadas, 'erro já superado', 'erros já superados')}</small>}
        </span>
      </span>
    </>
  );
  // as questões erradas se revisam a partir do Início e nunca pela aba Revisão (dono, 07/12/2026): com questão para hoje,
  // o botão abre a primeira dela nesta matéria; sem nenhuma, só informa (não é link)
  return er.primeira
    ? <Link to={`/m/${mc.id}/q/${er.primeira}?ctx=revisao`} className={classe}>{miolo}</Link>
    : <div className={classe + ' er-parado'}>{miolo}</div>;
}

function PreviasFlash({ mc }: { mc: MateriaCarregada }) {
  const previas = useMemo(() => previasFlash(mc.conteudo.flash, mc.conteudo.modulos), [mc]);
  if (!previas.length) return <span className="grande-palco fp-vazio" aria-hidden><DesenhoPilha /></span>;
  return (
    <span className="grande-palco fp-palco" aria-hidden>
      {previas.map((x, i) => (
        <span className="fp-cartao" key={i} style={{ ['--i' as string]: i } as CSSProperties}>
          <span className="fp-tema"><i className="ponto-sub" /><span>{x.tema}</span></span>
          <span className="fp-frente">{comFracoes(x.c.frente)}</span>
          <span className="fp-resp"><Icone nome="caneta" tam={14} />Sua resposta</span>
        </span>
      ))}
    </span>
  );
}

/** Pilha de cartões desenhada na cor da matéria: entra no botão de Flashcards quando a matéria não tem pergunta curta para a prévia. */
function DesenhoPilha() {
  return (
    <svg className="grande-des" viewBox="0 0 72 72" aria-hidden>
      <rect x="14" y="10" width="40" height="50" rx="7" transform="rotate(-12 34 35)" fill="var(--p)" stroke="none" opacity=".28" />
      <rect x="18" y="11" width="40" height="50" rx="7" transform="rotate(-3 38 36)" fill="var(--p)" stroke="none" opacity=".55" />
      <rect x="22" y="13" width="40" height="50" rx="7" transform="rotate(7 42 38)" fill="var(--folha)" stroke="var(--p)" strokeWidth="2.5" />
      <g transform="rotate(7 42 38)" stroke="var(--p)" strokeWidth="3" strokeLinecap="round">
        <path d="M30 27h24" /><path d="M30 36h17" opacity=".55" /><path d="M30 45h21" opacity=".55" />
      </g>
    </svg>
  );
}

/** quantas questões, frases e flashcards a matéria tem para o treino geral (na região do aluno) */
function contaTreino(mc: MateriaCarregada, conj: Parameters<typeof questoesTreinoGeral>[2]) {
  const abc = questoesTreinoGeral(mc.conteudo.essencial.abc, mc.banco, conj);
  return { abc, nAbc: abc.length, nComp: mc.conteudo.essencial.completar.length, nFlash: mc.conteudo.flash.length + mc.conteudo.flashImg.length };
}
export function temTreinoGeral(mc: MateriaCarregada, conj: Parameters<typeof questoesTreinoGeral>[2]): boolean {
  const { nAbc, nComp, nFlash } = contaTreino(mc, conj);
  return nAbc + nComp + nFlash > 0;
}

/** Capa do Treino geral (protótipo: .ad-tg). Na página da matéria é um link que já começa o treino; na tela própria do
 *  treino (`/m/<m>/treino`, revisão de 19/11/2026, matérias 27; aprovado pelo dono em 20/11) é a abertura, com o botão. */
export function CapaTreinoGeral({ mc, s, conj, aoComecar }: { mc: MateriaCarregada; s: EstadoMateria; conj: Parameters<typeof questoesTreinoGeral>[2]; aoComecar?: () => void }) {
  const m = mc.id;
  const e = useEstado();
  const info = infoMateria(m)!;
  const tg = e.treino[m];
  const { abc, nAbc, nComp, nFlash } = contaTreino(mc, conj);
  // questões do treino geral na região do aluno (+ ENEM), as mesmas que a rodada sorteia (logica/regiao.ts)
  // contadores da capa do treino geral (protótipo: .ad-tg-n) e a composição de uma rodada (logica/rodadaTreino.ts: 6 questões, 4 frases, 5 flashcards; sem frases e flashcards, mais questões)
  const feitoAbc = abc.filter((id) => s.q[id]?.tent.length).length;
  const feitoComp = mc.conteudo.essencial.completar.filter((c) => s.flash[c.id]).length;
  const feitoFlash = [...mc.conteudo.flash, ...mc.conteudo.flashImg].filter((c) => s.flash[c.id]).length;
  // quantidade de questões só nos conteúdos (CLAUDE.md, vocabulário; revisão 20/11, matérias 1): o contador de questões
  // mostra as feitas e a barra, nunca "x de N"
  // acertos (última resposta certa): quarta linha de cada contador, como no protótipo
  const ultFlashOk = (id: string) => { const h = s.flash[id]?.hist; return !!h?.length && h[h.length - 1].v === 'a'; };
  const okAbc = abc.filter((id) => { const t = s.q[id]?.tent; return !!t?.length && t[t.length - 1].ok; }).length;
  const okComp = mc.conteudo.essencial.completar.filter((c) => ultFlashOk(c.id)).length;
  const okFlash = [...mc.conteudo.flash, ...mc.conteudo.flashImg].filter((c) => ultFlashOk(c.id)).length;
  const { q: nRq, c: nRc, f: nRf } = composicaoRodada(nAbc, nFlash, nComp), porRodada = nRq + nRc + nRf;
  const rotulo = tg && tg.i > 0 && tg.i < tg.it.length ? `Retomar (${tg.i + 1} de ${tg.it.length})` : 'Começar treino';
  const miolo = (
    <>
          <span className="capa-txt">
            {aoComecar ? <h1>Treino geral de {info.nome}</h1> : <h2>Treino geral de {info.nome}</h2>}
            <span className="capa-p">{tg && tg.i > 0 && tg.i < tg.it.length ? 'Seu treino está salvo onde você parou. ' : ''}{descreveTreino(nAbc, nComp, nFlash)}</span>
            <span className="tg-nums">
              {([['Questões de prova', feitoAbc, nAbc, okAbc], ['Frases a completar', feitoComp, nComp, okComp], ['Flashcards', feitoFlash, nFlash, okFlash]] as [string, number, number, number][]).filter(([, , n]) => n > 0).map(([t, f, n, ok]) => (
                <span key={t} className="tg-n"><i>{t}</i><b className="num">{f}<small>{t === 'Questões de prova' ? (f === 1 ? ' feita' : ' feitas') : ` de ${n}`}</small></b><span className="barra" aria-hidden><i style={{ width: `${n ? (f / n) * 100 : 0}%` }} /></span><small className="num">{f ? plural(ok, 'acerto', 'acertos') : '\u00a0'}</small></span>
              ))}
            </span>
            {aoComecar
              ? <button type="button" className="btn btn-capa" onClick={aoComecar}><Icone nome="alvo" /> {rotulo}</button>
              : <span className="btn btn-capa"><Icone nome="alvo" /> {rotulo}</span>}
            <span className="tg-comp num">{porRodada === nRq ? `${plural(nRq, 'questão', 'questões')} por rodada` : `${porRodada} itens por rodada: ${[nRq && plural(nRq, 'questão', 'questões'), nRc && plural(nRc, 'frase', 'frases'), nRf && plural(nRf, 'flashcard', 'flashcards')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' e $1')}`}</span>
          </span>
          <ArteTreinoMateria m={m} className="capa-ilu" />
    </>
  );
  return aoComecar
    ? <section className="capa-tg capa-tg-tela" aria-label={`Treino geral de ${info.nome}`}>{miolo}</section>
    : <Link to={`/m/${m}/treino?comecar=1`} className="capa-tg">{miolo}</Link>;
}
