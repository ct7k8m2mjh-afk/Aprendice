import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useTodasMaterias } from '../dados/conteudo';
import { MATERIAS_ATIVAS, nomeMateria } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';
import { useEstado } from '../estado/loja';
import { filaRetirada, questoesVencidas, resumoMateria } from '../logica/estatisticas';
import { agendaDe, filaDe, emDias, DIA, iniDia, SAIDA } from '../logica/revisao';
import { AgendaRevisao } from '../ui/revisao/AgendaRevisao';
import { PainelDominio } from '../ui/revisao/PainelDominio';
import { Carregando, cap, plural, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { estadoMateriaVazio } from '../estado/tipos';
import { revisoesVencidas } from '../logica/cicloRevisao';
import { fonteDaQuestao } from '../logica/numeroProva';
import { conceitoMarcada } from '../logica/escada';
import { FiltroRegiaoChips, defineFiltroRegiao, useRegiao } from '../ui/FiltroRegiao';
import { deFiltro, descreveFiltro, filtraRegiao } from '../logica/regiao';
import '../estilo/revisao.css';

type Aba = 'questoes' | 'flash' | 'conteudos' | 'marcadas' | 'dominio' | 'agenda';
const TITULOS: Record<Aba, string> = {
  questoes: 'Questões para revisar', flash: 'Flashcards', conteudos: 'Conteúdos para rever', marcadas: 'Questões marcadas',
  dominio: 'Domínio', agenda: 'Próximos dias',
};
const APOIO: Partial<Record<Aba, string>> = {
  questoes: `Volta o que você errou ou fez com dica. Com ${SAIDA} acertos em dias diferentes, sai da revisão.`,
  conteudos: 'Cada conteúdo revisado em slides volta na data marcada ao fim da revisão.',
  dominio: 'O que você domina, está aprendendo ou esqueceu, pelos acertos em dias diferentes.',
};

/** Cartazes da tela inicial da Revisão, na ordem do site: os 4 primeiros na fileira de cima (grandes), os outros 5 na de
 *  baixo. Peças: public/conteudo/revisao/<matéria>-<peça>.webp (scripts/capas.py, PECAS_REVISAO); a posição de cada uma
 *  (classes o1, o2, o3) está em estilo/revisao.css. Papel, tinta e fita: src/assets/revisao/ (scripts/arte_revisao.cjs). */
const CARTAZES: { id: MateriaId; pecas: string[] }[] = [
  { id: 'mat', pecas: ['compasso', 'piramide', 'esfera'] },
  { id: 'por', pecas: ['maquina-de-escrever', 'porta-tinta', 'caneta'] },
  { id: 'qui', pecas: ['frasco', 'cristal', 'molecula'] },
  { id: 'bio', pecas: ['microscopio', 'borboleta', 'planta'] },
  { id: 'fis', pecas: ['pendulo', 'lampada'] },
  { id: 'his', pecas: ['coluna-antiga', 'ampulheta'] },
  { id: 'geo', pecas: ['globo-terra', 'bussola'] },
  { id: 'ing', pecas: ['balao-vermelho', 'balao-rose'] },
  { id: 'fs', pecas: ['coruja', 'balanca'] },
];
const PECAS = import.meta.env.BASE_URL + 'conteudo/revisao/';

function Cartaz({ c }: { c: (typeof CARTAZES)[number] }) {
  const nome = nomeMateria(c.id);
  return (
    <article className={`rm-cz rm-${c.id} m-${c.id}`}>
      <i className="rm-arte" aria-hidden />
      <div className="rm-cena" aria-hidden>
        {c.id === 'qui' && (
          <svg className="rm-bolhas" viewBox="0 0 100 150" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <g fill="currentColor" fillOpacity=".13"><circle cx="22" cy="130" r="8" /><circle cx="50" cy="98" r="13" /><circle cx="30" cy="62" r="7" /><circle cx="66" cy="40" r="19" /><circle cx="36" cy="14" r="5" /></g>
            <path d="M17.5 127.5a5.5 5.5 0 0 1 4-3.5M42 94a9 9 0 0 1 7-6M54 35a13.5 13.5 0 0 1 10-9" />
          </svg>
        )}
        {c.pecas.map((p, i) => <img key={p} className={`rm-obj o${i + 1}`} src={`${PECAS}${c.id}-${p}.webp`} alt="" draggable={false} />)}
      </div>
      <div className="rm-cz-pe">
        <h2 className="rm-nome">{c.id === 'fs' ? <>Filosofia<br />e Sociologia</> : nome}</h2>
        <Link className="rm-btn" to={`/m/${c.id}/geral`} aria-label={`Revisar ${nome}`}>Revisar</Link>
      </div>
    </article>
  );
}

export function Revisao() {
  useTitulo('Revisão');
  const todas = useTodasMaterias();
  const e = useEstado();
  const [qs] = useSearchParams();
  const rg = useRegiao();
  if (!todas) return <div className="conteudo"><Carregando /></div>;
  const agora = Date.now();
  const ag = agendaDe(e, agora);
  const ate14 = iniDia(agora) + 14 * DIA;
  const amanha7 = iniDia(agora) + 8 * DIA;

  const porMat = todas.map((mc) => {
    const s = e.materias[mc.id] || estadoMateriaVazio();
    // pedido do dono (09/11/2026): a revisão segue o filtro de região; sem nenhuma da região, mostra todas (reserva)
    const vencTodas = questoesVencidas(mc, s, agora, ag);
    const venc = filtraRegiao(vencTodas, rg.conj).l;
    // agenda dos próximos 14 dias (pilar 2): o dia em que cada questão volta, pela regra nova
    const futuras = filtraRegiao(mc.banco.filter((q) => { const f = filaDe(s.q[q.id], ag); return f && f.vence > agora && f.vence < ate14; }), rg.conj).l
      .map((q) => filaDe(s.q[q.id], ag)!.vence)
      .concat((mc.retiradas || []).map((q) => filaRetirada(mc, s, q, ag)?.vence || 0).filter((v) => v > agora && v < ate14));
    const prox = futuras.filter((v) => v < amanha7);
    const marcadas = mc.banco.filter((q) => s.q[q.id]?.rev);
    // revisão em slides (ciclo de 5 tempos): conteúdos que voltam hoje e os que ficaram no meio
    const nomeSub = (sub: string) => mc.conteudo.modulos.flatMap((x) => x.subs).find((x) => x.id === sub)?.nome || sub;
    const conteudos = [...new Set([...revisoesVencidas(s, agora), ...Object.entries(s.revs || {}).filter(([, r]) => r.and).map(([sub]) => sub)])]
      .map((sub) => ({ sub, nome: nomeSub(sub), andamento: !!s.revs?.[sub]?.and }));
    return { mc, s, venc, outras: vencTodas.length - venc.length, prox, futuras, marcadas, conteudos, r: resumoMateria(mc, s, agora, ag) };
  });
  const totVenc = porMat.reduce((a, x) => a + x.venc.length, 0);
  // "Revisar agora" do Início (dono, 03/12/2026): abre direto as questões que vencem, uma matéria depois da outra;
  // a questão volta aqui (?seguir=1) quando a fila da matéria acaba, e a próxima matéria abre sozinha
  const seguir = qs.get('seguir');
  if (seguir != null) {
    const feitas = new Set(seguir.split(',').filter(Boolean));
    const alvo = porMat.find((x) => x.venc.length && !feitas.has(x.mc.id));
    if (alvo) return <Navigate replace to={`/m/${alvo.mc.id}/q/${alvo.venc[0].id}?ctx=revisao&seguir=${encodeURIComponent(seguir)}`} />;
    // a fila acabou: mostra a lista de questões (vazia, com o aviso), sem o ?seguir preso no endereço
    return <Navigate replace to="/revisao?aba=questoes" />;
  }
  const totOutras = porMat.reduce((a, x) => a + x.outras, 0);
  const totFlash = porMat.reduce((a, x) => a + x.r.flashVencidos, 0);
  const totMarc = porMat.reduce((a, x) => a + x.marcadas.length, 0);
  const totCont = porMat.reduce((a, x) => a + x.conteudos.length, 0);
  const futuras = porMat.flatMap((x) => x.futuras);
  const q = qs.get('aba');
  const aba = q && Object.prototype.hasOwnProperty.call(TITULOS, q) ? (q as Aba) : null;

  // Tela padrão (maquete aprovada pelo dono, 03/12/2026): os cartazes das matérias; cada "Revisar" abre a revisão
  // geral da matéria (o conteúdo teórico). As outras partes da revisão ficam nos atalhos do pé (?aba=...).
  if (!aba) {
    const ativos = CARTAZES.filter((c) => MATERIAS_ATIVAS.some((m) => m.id === c.id));
    const atalhos: [Aba, string, number | null][] = [
      ['questoes', 'Questões', totVenc], ['flash', 'Flashcards', totFlash], ['conteudos', 'Conteúdos', totCont],
      ['marcadas', 'Marcadas', totMarc], ['agenda', 'Próximos dias', null], ['dominio', 'Domínio', null],
    ];
    return (
      <div className="conteudo rm">
        <div className="rm-aq" aria-hidden />
        <div className="in2-fundo" aria-hidden />
        <div className="rm-in">
          <header className="rm-tp"><h1>Escolha uma matéria e revise.</h1></header>
          <section className="rm-fila rm-cima" aria-label="Matemática, Português, Química e Biologia">
            {ativos.slice(0, 4).map((c) => <Cartaz key={c.id} c={c} />)}
          </section>
          <section className="rm-fila rm-baixo" aria-label="Física, História, Geografia, Inglês, Filosofia e Sociologia">
            {ativos.slice(4).map((c) => <Cartaz key={c.id} c={c} />)}
          </section>
          <nav className="rm-pe" aria-label="Outras partes da revisão">
            <span className="rm-pe-r">Também na revisão</span>
            {atalhos.map(([id, nome, n]) => <Link key={id} to={`/revisao?aba=${id}`}>{nome}{n ? <b> {n.toLocaleString('pt-BR')}</b> : null}</Link>)}
            <span className="rm-pe-reg">{cap(descreveFiltro(rg.filtro, rg.minhas))} <Link to="/revisao?aba=questoes" aria-label="Trocar a região das questões">Trocar</Link></span>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="conteudo">
      <nav className="migalhas rm-volta"><Link to="/revisao"><Icone nome="esquerda" tam={16} />Voltar às matérias</Link></nav>
      <div className="titulo-pag"><div><h1>{TITULOS[aba]}</h1>{APOIO[aba] && <p className="sub">{APOIO[aba]}</p>}</div></div>

      {aba === 'agenda' && <AgendaRevisao ag={ag} hoje={totVenc} futuras={futuras} agora={agora} />}

      {aba === 'dominio' && <PainelDominio todas={todas} e={e} ag={ag} agora={agora} />}

      {aba === 'questoes' && <div className="rv-regiao"><FiltroRegiaoChips />{totOutras > 0 && (
        <p className="fr-aviso" role="status"><span>{plural(totOutras, 'questão', 'questões')} de fora {deFiltro(rg.filtro, rg.minhas)} também {totOutras === 1 ? 'volta' : 'voltam'} hoje.</span>
          <button className="link-sec" onClick={() => defineFiltroRegiao('todas')}>Ver de outras regiões</button></p>
      )}</div>}

      {aba === 'questoes' && (totVenc === 0 && !porMat.some((x) => x.prox.length) ? (
        <div className="vazio"><h3>Nenhuma questão para revisar hoje</h3><p>Quando você errar uma questão ou usar a dica, ela aparecerá aqui na data marcada.</p><Link to="/revisao" className="btn sec">Voltar às matérias</Link></div>
      ) : (
        <div className="grade g2 rv-mats">
          {porMat.filter((x) => x.venc.length || x.prox.length).map(({ mc, venc, prox, s }) => (
            <section key={mc.id} className={`bloco m-${mc.id}`}>
              <div className="cab-sec"><h2 style={{ fontSize: 19 }}><i className="ponto" style={{ marginRight: 8 }} />{nomeMateria(mc.id)}</h2>
                {venc.length > 0 && <Link to={`/m/${mc.id}/q/${venc[0].id}?ctx=revisao`} className="btn peq">Revisar {venc.length}</Link>}</div>
              {venc.slice(0, 5).map((q) => {
                const f = filaDe(s.q[q.id], ag);
                return (
                  <Link key={q.id} to={`/m/${mc.id}/q/${q.id}?ctx=revisao`} className="linha-lista">
                    <span className="etq aviso">{f && f.etapa > 0 ? `${f.etapa} de ${SAIDA} acertos` : 'Hoje'}</span>
                    <span><span className="tit" style={{ fontSize: 15 }}>{fonteDaQuestao(q)}</span><br /><span className="det">{mc.conteudo.modulos.find((x) => x.id === q.modulo)?.nome}</span></span>
                    <Icone nome="direita" />
                  </Link>
                );
              })}
              {venc.length > 5 && <p className="fraco" style={{ fontSize: 14, paddingTop: 8 }}>e mais {venc.length - 5}</p>}
              {prox.length > 0 && <p className="fraco" style={{ fontSize: 14, paddingTop: 10 }}>Próximos 7 dias: {plural(prox.length, 'questão', 'questões')}</p>}
            </section>
          ))}
        </div>
      ))}

      {aba === 'flash' && (
        <div className="grade g2">
          {/* só as matérias que já têm cartões (revisão de 19/11/2026, item 6) */}
          {MATERIAS_ATIVAS.map((m) => {
            const x = porMat.find((y) => y.mc.id === m.id);
            if (!x || !(x.mc.conteudo.flash.length + x.mc.conteudo.flashImg.length)) return null;
            return (
              <Link key={m.id} to={`/m/${m.id}/flashcards`} className={`cartao-obj m-${m.id}`}>
                <span className="mini"><Icone nome="cartas" /></span>
                <span><b>{m.nome}</b><small>{x.r.flashVencidos ? plural(x.r.flashVencidos, 'cartão para hoje', 'cartões para hoje') : 'Nada para hoje'} · {x.r.flashNovos} novos</small></span>
                <Icone nome="direita" />
              </Link>
            );
          })}
        </div>
      )}

      {aba === 'conteudos' && (totCont === 0 ? (
        <div className="vazio"><h3>Nenhum conteúdo para rever hoje</h3><p>Ao fim da revisão em slides de um conteúdo (na tela do tema), o site marca a data em que ele volta. Nesse dia, ele aparece aqui.</p></div>
      ) : (
        <div className="bloco">
          {porMat.flatMap(({ mc, conteudos }) => conteudos.map((c) => (
            <Link key={mc.id + c.sub} to={`/m/${mc.id}/revisao/${c.sub}?de=revisao`} className={`linha-lista rv-linha-cont m-${mc.id}`}>
              <span className="mini"><Icone nome={`m_${mc.id}` as NomeIcone} /></span>
              <span><span className="tit">{c.nome.charAt(0).toUpperCase() + c.nome.slice(1)}</span><br /><span className="det">{nomeMateria(mc.id)} · revisão em slides · <b className={c.andamento ? 'rv-cont-and' : 'rv-cont-hoje'}>{c.andamento ? 'continuar' : 'para hoje'}</b></span></span>
              <Icone nome="direita" />
            </Link>
          )))}
        </div>
      ))}

      {aba === 'marcadas' && (totMarc === 0 ? (
        <div className="vazio"><h3>Nenhuma questão marcada</h3><p>Use o marcador na tela da questão para guardar as que quiser rever.</p></div>
      ) : (
        <div className="bloco">
          {porMat.flatMap(({ mc, marcadas, s }) => marcadas.map((q) => {
            const f = filaDe(s.q[q.id], ag);
            return (
              <Link key={q.id} to={`/m/${mc.id}/q/${q.id}?ctx=escada`} className={`linha-lista m-${mc.id}`}>
                <span className="mini"><Icone nome="marcador" /></span>
                <span><span className="tit" style={{ fontSize: 15 }}>{fonteDaQuestao(q)}</span><br /><span className="det">{[nomeMateria(mc.id), conceitoMarcada(q, !!s.q[q.id]?.tent.length), f ? `volta ${emDias(f.vence)}` : ''].filter(Boolean).join(' · ')}</span></span>
                <Icone nome="direita" />
              </Link>
            );
          }))}
        </div>
      ))}
    </div>
  );
}
