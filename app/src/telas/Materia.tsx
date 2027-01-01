import { useRegiao } from '../ui/FiltroRegiao';
import { filtraTema, questoesTreinoGeral } from '../logica/regiao';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useEffect, useId, useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { urlCapa, useMateria, type MateriaCarregada } from '../dados/conteudo';
import { CAIXA_CAPA } from '../dados/capas';
import { MATERIAS, ORDEM_MENU, materia as infoMateria } from '../dados/materias';
import { useEstado, useMateriaEstado } from '../estado/loja';
import { cartoesAtivos, progressoEscada, resumoMateria } from '../logica/estatisticas';
import { feita, ultimaResposta } from '../logica/respostas';
import { agendaDe, diasEntre, SAIDA, type Agenda } from '../logica/revisao';
import { conteudoMarcada, esqueceSessao, marcadasDe, rotaMarcadas } from '../logica/marcadas';
import { resumoErros, type ErroAluno } from '../logica/resumoErros';
import { folhaErros } from '../logica/folhaErros';
import { Anel, Barra, Carregando, plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { ArteTreinoMateria, CirculoMateria } from '../ui/IconeMateria';
import { IcTema } from '../ui/IconeTema';
import { ProgressoMateria } from '../ui/ProgressoMateria';
import { COPIAS_CICLO, propsCopia, useRoloHorizontal } from '../ui/rolo';
import type { Letra, MateriaId } from '../dados/tipos';
import { fonteDaQuestao } from '../logica/numeroProva';
import { rotuloNaFila } from '../logica/escada';
import { previasFlash } from '../logica/previasFlash';
import { linkFlash } from '../logica/sessaoFlash';
import { PalcoCartoes } from '../ui/CartaoVitrine';
import { cap } from '../ui/comum';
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
            Flashcards é um botão grande, com os cartões da matéria passando dentro dele (aprovado em 13/12); ele chama a
            aba Flashcards, já na matéria, que é onde se estuda (dono, 30/12/2026).
            "Revise seus erros" fica ao lado dele (aprovado em 16/12/2026), na cor da matéria quando há questão para hoje. */}
        <nav className="mat-grandes em-par" aria-label={`Flashcards e revisão dos erros de ${info.nome}`}>
          {nFlash > 0 && (
          <Link to={linkFlash(m)} className="grande-item">
            <span className="grande-txt">
              <b className="grande-tit">Flashcards</b>
              <span className="grande-p">Responda com uma palavra e memorize cada conteúdo.</span>
              <span className="grande-pe">
                <span className="grande-seta" aria-hidden><Icone nome="direita" /></span>
                <span className="grande-num">{r.flashVencidos ? `${r.flashVencidos} para revisar hoje` : !r.flashNovos ? (!cartoesAtivos(mc, s).length ? 'Sem cartões' : 'Tudo em dia') : plural(r.flashNovos, 'cartão novo', 'cartões novos')}</span>
              </span>
            </span>
            <PreviasFlash mc={mc} />
          </Link>
          )}
          <BotaoErros key={mc.id} mc={mc} s={s} ag={agendaDe(e)} />
          <BlocoMarcadas mc={mc} s={s} />
        </nav>
      </div>
      )}
    </div>
  );
}

/** Questões marcadas em "Revisar depois" (dono, 07/12/2026: fora da aba Revisão). Referência: as fitas adesivas que o estudante cola na borda do
 *  livro, com a ponta colorida para fora e o assunto escrito na parte clara. Cada fita é uma questão e abre nela; o título e a seta abrem a lista.
 *  Sem nenhuma marcada, o bloco não existe. */
const FITAS = 3;
function BlocoMarcadas({ mc, s }: { mc: MateriaCarregada; s: EstadoMateria }) {
  const l = useMemo(() => marcadasDe(mc, s), [mc, s]);
  useEffect(esqueceSessao, []);
  const nomeSub = useMemo(() => new Map(mc.conteudo.modulos.flatMap((x) => x.subs.map((c) => [c.id, c.nome] as const))), [mc]);
  if (!l.length) return null;
  return (
    <section className="grande-item mc-bloco" aria-labelledby="mc-tit">
      <Link to={rotaMarcadas(mc.id)} className="mc-lista">
        <b className="grande-tit" id="mc-tit">Questões marcadas</b>
        <span className="grande-pe"><span className="grande-seta" aria-hidden><Icone nome="direita" /></span><span className="grande-num">{l.length === 1 ? '1 para rever' : `${l.length} para rever`}</span></span>
      </Link>
      <ul className="mc-folha">
        {l.slice(0, FITAS).map((q) => {
          const eq = s.q[q.id], sub = conteudoMarcada(q, eq, nomeSub.get(q.sub));
          return <li key={q.id}><Link to={`/m/${mc.id}/q/${q.id}?ctx=marcadas`} className="mc-fita" title={sub || undefined}><b>{fonteDaQuestao(q)}</b>{sub && <span>{sub}</span>}</Link></li>;
        })}
      </ul>
    </section>
  );
}

/** dias da semana, como no gráfico do Meu progresso */
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Bloco "Revise seus erros" da matéria (aprovado pelo dono em 16/12/2026: "a folha com o número no fundo", sumindo para baixo).
 *  Pedido do dono: manter o desenho da folha de prova do estado sem erros e pôr o número de erros, em vermelho, enorme e
 *  apagado, ao lado do título, como parte do fundo do cartão. A folha mostra um erro real do aluno: o conteúdo, quando
 *  errou ou volta, a fileira de letras com a letra que ele marcou riscada em vermelho e "Sua" embaixo, como na tela da
 *  questão, e os acertos que faltam para sair da revisão; a letra certa nunca aparece. Com questão para hoje o bloco fica
 *  na cor da matéria e abre a questão da folha; sem nenhuma, fica calmo e só informa (as erradas não se abrem fora da
 *  data: dono, 07/12). */
function BotaoErros({ mc, s, ag }: { mc: MateriaCarregada; s: EstadoMateria; ag: Agenda }) {
  const agora = Date.now();
  // quem vem da correção ("Conta como errada e fica em Revise seus erros") chega com o bloco à vista, e não no alto da página
  const veio = (useLocation().state as { ver?: string } | null)?.ver === 'erros';
  useEffect(() => { if (veio) requestAnimationFrame(() => document.querySelector('.er-bloco')?.scrollIntoView({ block: 'center' })); }, [veio]);
  const er = useMemo(() => resumoErros(mc, s, Date.now(), ag), [mc, s, ag]);
  const nomeSub = useMemo(() => new Map(mc.conteudo.modulos.flatMap((x) => x.subs.map((c) => [c.id, c.nome] as const))), [mc]);
  const vazio = er.emRevisao === 0;
  const cheio = !!er.primeira;
  const { erro: erroFolha, folhaId, substituta } = useMemo(() => folhaErros(er), [er]);
  const qf = folhaId ? mc.porId.get(folhaId) : undefined;
  const [anima] = useState(() => !vazio && podeAnimar(mc.id)); // o bloco ganha key por matéria: troca de matéria remonta
  useEffect(() => { if (anima) marcaAnimado(mc.id); }, [anima, mc.id]);

  // o nome do conteúdo; quando ele é a resposta da questão ("Barroco"), a fonte no lugar (logica/escada.ts)
  const sub = qf ? rotuloNaFila(qf, 1, cap(nomeSub.get(qf.sub) || qf.sub), true) : '';
  const letras = qf ? LETRAS_ALT.filter((l) => l in qf.alts) : [];
  const fileira = letras.length ? letras : LETRAS_ALT;
  const letra = erroFolha?.letra; // null: em branco no simulado; undefined: nenhuma letra a mostrar
  const quando = vazio ? 'exemplo' : !erroFolha ? ''
    : erroFolha.dica ? 'acertou com dica' : !erroFolha.hoje ? voltaEm(diasEntre(agora, erroFolha.vence), erroFolha.vence)
      : erroFolha.letra === undefined ? 'na revisão' : errouHa(diasEntre(erroFolha.ts, agora)); // sem letra a mostrar (gabarito trocado): não diz que errou
  const marcou = (x: ErroAluno | null) => (!x ? 'no lugar de uma questão retirada' : x.letra === null ? 'deixada em branco' : x.letra ? `você marcou ${x.letra}` : x.dica ? 'acertou com dica' : 'na revisão');
  const fonte = qf ? fonteDaQuestao(qf) : '', qual = sub === fonte ? fonte : `${fonte}, ${sub}`;
  // acertos espaçados que a questão da folha já tem para sair (a substituta ainda não foi respondida: não mostra)
  const acertos = vazio ? 0 : erroFolha ? erroFolha.acertos : null;
  const faltam = er.proxima !== null ? diasEntre(agora, er.proxima) : 0;
  const principal = vazio ? 'Nenhum erro na revisão'
    : cheio ? (er.hoje === 1 ? '1 questão volta hoje' : `${er.hoje} questões voltam hoje`)
      : `Em dia: a próxima volta ${faltam <= 1 ? 'amanhã' : `em ${faltam} dias`}`;
  const apoio = vazio ? `Com ${SAIDA} acertos em dias diferentes, a questão sai da revisão`
    : `${er.emRevisao} em revisão` + (er.superadas > 0 ? ` · ${er.superadas} ${er.superadas === 1 ? 'já superada' : 'já superadas'}` : '');
  // o número do fundo: quantas questões erradas estão na revisão (o mesmo "N em revisão" do pé)
  const numero = er.emRevisao;
  // o que a folha mostra, dito ao leitor de tela (ela fica aria-hidden); o nome do bloco sai do texto visível
  const faltaSair = acertos === null ? '' : `; ${SAIDA - acertos === 1 ? 'falta 1 acerto' : `faltam ${SAIDA - acertos} acertos`} para sair da revisão`;
  const descricao = vazio
    ? `A questão que você errar volta aqui na data certa, até você acertar ${SAIDA} vezes em dias diferentes.`
    : (cheio ? `Abre a primeira: ${qual}${erroFolha ? `, ${quando}` : ''}` : `A próxima, ${qual}, volta ${faltam <= 1 ? 'amanhã' : `em ${faltam} dias`}`)
      + (marcou(erroFolha) === quando ? '' : `; ${marcou(erroFolha)}`) + faltaSair + '.'; // "acertou com dica" uma vez só
  const idTit = useId();
  const classe = 'grande-item er-bloco' + (cheio ? ' er-cheio' : ' er-calmo') + (vazio ? ' er-vazio' : '');

  const miolo = (
    <>
      <span className={'er-num' + (numero >= 100 ? ' er-num-3' : '')} aria-hidden>{numero}</span>
      <span className="er-cab"><b className="grande-tit" id={idTit}>Revise seus erros</b></span>
      <span className={'er-folha' + (vazio ? ' er-exemplo' : '') + (anima ? ' er-anima' : '')} aria-hidden>
        {/* o assunto: o conteúdo da questão (no exemplo, o convite) e, à direita, quando errou ou volta */}
        <span className="er-l1">
          {vazio ? <b className="er-l1-t">A questão que você errar aparece aqui</b>
            : <b className="er-l1-t"><i className="ponto-sub" /><span>{sub}</span></b>}
          {quando && <span className="er-etq">{quando}</span>}
        </span>
        <span className="er-linha-l">
          <span className="er-letras">
            {fileira.map((l) => {
              const sua = vazio ? l === 'C' : l === letra;
              return <span key={l} className={'er-l' + (sua ? ' er-sua' : '')}>{l}{sua && <Risco />}</span>;
            })}
          </span>
          {letra === null && <span className="er-branco">Em branco</span>}
          {acertos !== null && (
            <span className="er-saida">
              <span className="er-bolas">{Array.from({ length: SAIDA }, (_, i) => <i key={i} className={i < acertos ? 'cheia' : undefined} />)}</span>
              <span className="er-saida-rot">Para sair</span>
            </span>
          )}
        </span>
        {substituta && <span className="er-nova">No lugar de uma questão retirada</span>}
      </span>
      <span className="grande-pe">
        {cheio && <span className="grande-seta" aria-hidden><Icone nome="direita" /></span>}
        <span className="grande-num er-total">{principal}<small>{apoio}</small></span>
      </span>
      <span className="sr">{descricao}</span>
    </>
  );
  return cheio && folhaId
    ? <Link to={`/m/${mc.id}/q/${folhaId}?ctx=revisao`} className={classe}>{miolo}</Link>
    : <div className={classe} role="group" aria-labelledby={idTit}>{miolo}</div>;
}

const LETRAS_ALT: Letra[] = ['A', 'B', 'C', 'D', 'E'];
const errouHa = (d: number) => (d <= 0 ? 'errou hoje' : d === 1 ? 'errou ontem' : `errou há ${d} dias`);
const voltaEm = (k: number, d: number) => (k <= 1 ? 'volta amanhã' : k < 7 ? `volta ${SEMANA[new Date(d).getDay()]}` : `volta ${new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`);

/** traço de caneta sobre a letra marcada, deitado para não correr junto da perna do A (que riscado parecia "Ⱥ") */
function Risco() {
  return <svg className="er-risco" viewBox="0 0 30 30" aria-hidden><path d="M4 21 L26 9" pathLength={1} /></svg>;
}

/* a letra se risca uma vez por sessão em cada matéria (e nunca com "reduzir movimento"); o estado final já está no HTML */
function podeAnimar(m: string): boolean {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem('er-riscado-' + m) !== '1';
  } catch { return false; }
}
function marcaAnimado(m: string) { try { sessionStorage.setItem('er-riscado-' + m, '1'); } catch { /* sem armazenamento: só não marca */ } }

/** Os cartões de verdade, encolhidos, dentro do botão Flashcards (ui/CartaoVitrine.tsx). */
function PreviasFlash({ mc }: { mc: MateriaCarregada }) {
  const itens = useMemo(() => previasFlash(mc.conteudo.flash).map((c) => ({ m: mc.id, c })), [mc]);
  return <PalcoCartoes key={mc.id} itens={itens} />;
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
  const feitoAbc = abc.filter((id) => feita(s.q[id])).length;
  const feitoComp = mc.conteudo.essencial.completar.filter((c) => s.flash[c.id]).length;
  const feitoFlash = [...mc.conteudo.flash, ...mc.conteudo.flashImg].filter((c) => s.flash[c.id]).length;
  // quantidade de questões só nos conteúdos (CLAUDE.md, vocabulário; revisão 20/11, matérias 1): o contador de questões
  // mostra as feitas e a barra, nunca "x de N"
  // acertos (última resposta certa): quarta linha de cada contador, como no protótipo
  const ultFlashOk = (id: string) => { const h = s.flash[id]?.hist; return !!h?.length && h[h.length - 1].v === 'a'; };
  const okAbc = abc.filter((id) => ultimaResposta(s.q[id])?.ok).length;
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
