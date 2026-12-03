import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { CATALOGO, PROVAS_EM_PREPARO, provaPorId } from '../dados/provas';
import { useIndiceProvas, type IndiceProva } from '../dados/provasCompletas';
import { atualiza, useEstado } from '../estado/loja';
import { chaveAndamento, emAndamento, retomaSimulado } from '../logica/simuladosAndamento';
import type { SimuladoAndamento } from '../estado/tipos';
import { Barra, Carregando, formataTempo, plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { FiltroRegiaoChips, useRegiao } from '../ui/FiltroRegiao';
import { useMateria } from '../dados/conteudo';
import { MATERIAS_ATIVAS } from '../dados/materias';
import { filtraRegiao } from '../logica/regiao';
import { QTDS_CONTEUDO, entraNoSimuladoConteudo } from '../logica/simulados';
import type { MateriaId } from '../dados/tipos';
import { descreveFiltro, regiaoDaProva, regiaoDaQuestao, regioesDoFiltro, type FiltroRegiao } from '../logica/regiao';

/** Um simulado em andamento (aberto ou pendente; dono, 27/11/2026): título, informações, barra com o % concluído
 *  (respondidas / total) e Continuar. */
function LinhaAndamento({ s }: { s: SimuladoAndamento }) {
  const nav = useNavigate();
  const continua = () => { atualiza((x) => retomaSimulado(x, chaveAndamento(s))); nav('/simulado/agora'); };
  const feitas = Object.keys(s.resp).length;
  const pct = s.itens.length ? Math.round((feitas / s.itens.length) * 100) : 0;
  return (
    <button type="button" className="andamento folha" onClick={continua}>
      <Icone nome="relogio" tam={22} />
      <span><b>{s.titulo}</b><small className="fraco num and-info"><span>{feitas} de {s.itens.length} respondidas</span> · <span>{formataTempo(s.usadoSeg)} usados</span> · <span>começado em {new Date(s.iniciadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span></small>
        {/* quanto já foi feito: barra + "% concluído" (dono, 27/11/2026, forma B) */}
        <span className="and-prog"><Barra valor={feitas / (s.itens.length || 1)} rotulo={`${pct}% concluído`} /><span className="and-pct num">{pct}% concluído</span></span></span>
      <span className="btn peq">Continuar</span>
    </button>
  );
}
/** texto sem acento e em minúsculas, para a busca */
const semAcento = (t: string) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** onde a busca da lista de provas procura: sigla, nome completo, banca, cidade/UF, título, ano e fase */
function textoBusca(x: IndiceProva): string {
  const c = provaPorId(x.catalogoId);
  return semAcento([x.escola, x.titulo, x.ano, x.fase, x.banca, c?.instituicao, c?.sigla, c?.prova, c?.cidade, c?.uf].filter(Boolean).join(' '));
}

/** Ano com mais de uma prova (dono, 03/12/2026): no lugar do nome da fase, I, II, III... A ordem vem do número que a
 *  fase traz ("2026/1", "2º semestre"), de Verão (I) e Inverno (II), ou, sem isso, da ordem alfabética da fase. */
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function ordemFase(ed: IndiceProva): number {
  const f = semAcento(ed.fase.replace(ed.ano, ''));
  const n = /(\d+)/.exec(f);
  return n ? Number(n[1]) : f.includes('verao') ? 1 : f.includes('inverno') ? 2 : 50;
}
/** provas de uma instituição: ano mais novo primeiro; no mesmo ano, I antes de II; devolve o romano de cada uma */
function comRomanos(l: IndiceProva[]): { ed: IndiceProva; romano: string | null }[] {
  const ord = [...l].sort((a, b) => b.ano.localeCompare(a.ano) || ordemFase(a) - ordemFase(b) || a.fase.localeCompare(b.fase));
  return ord.map((ed) => { const doAno = ord.filter((x) => x.ano === ed.ano); return { ed, romano: doAno.length > 1 ? ROMANOS[doAno.indexOf(ed)] || String(doAno.indexOf(ed) + 1) : null }; });
}

/** As provas do aluno num quadro só, em tinta (dono, 03/12/2026): com mais de uma, o quadro passa de uma para a outra a
 *  cada 5 s ("suas provas"), com bolinhas para escolher; para ao passar o mouse, ao focar e para quem prefere menos
 *  movimento. Com uma só, fica parado ("sua prova"). */
function DestaqueProvas({ grupos, feitos }: { grupos: [string, IndiceProva[]][]; feitos: { sid: string; acertos: number; total: number }[] }) {
  const [i, setI] = useState(0);
  const [parado, setParado] = useState(false);
  const n = grupos.length;
  useEffect(() => {
    if (n < 2 || parado || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 5000);
    return () => window.clearInterval(t);
  }, [n, parado]);
  const atual = Math.min(i, n - 1);
  const catAtual = provaPorId(grupos[atual][1][0].catalogoId);
  return (
    <section className="sm2-card minha" aria-label={n > 1 ? 'Suas provas' : 'Sua prova'} aria-roledescription={n > 1 ? 'carrossel' : undefined}
      onMouseEnter={() => setParado(true)} onMouseLeave={() => setParado(false)} onFocus={() => setParado(true)} onBlur={() => setParado(false)}>
      <div className="sm2-lado">
        {n > 1 && <span className="sm2-pontos" role="group" aria-label="Escolher a prova">
          {grupos.map(([g], k) => <button key={g} type="button" aria-label={g} aria-pressed={k === atual} onClick={() => setI(k)} />)}
        </span>}
        {catAtual && <Link className="sm2-sobre" to={`/provas/${catAtual.id}`} aria-label={`Sobre a prova ${grupos[atual][0]}`} title="Sobre a prova"><Icone nome="direita" tam={18} /></Link>}
      </div>
      {/* todas as provas ocupam o mesmo lugar e só a da vez aparece: o quadro tem sempre a altura da maior e não pula */}
      <div className="sm2-pilha">
        {grupos.map(([escola, l], k) => {
          const cat = provaPorId(l[0].catalogoId);
          const vez = k === atual;
          return (
            <div key={escola} className={'sm2-vez' + (vez ? ' on' : '')} aria-hidden={!vez}>
              <div className="sm2-nome"><h2>{escola}</h2>{cat && cat.instituicao !== escola && <small>{cat.instituicao}</small>}</div>
              <div className="sm2-anos" role="list">
                {comRomanos(l).map(({ ed, romano }) => {
                  const feito = feitos.find((x) => x.sid === 'prova:' + ed.id || x.sid.startsWith('prova:' + ed.id + ':'));
                  const det = `${plural(ed.questoes, 'questão', 'questões')}${ed.duracao_horas ? ` · ${String(ed.duracao_horas).replace('.', ',')} h` : ''}`;
                  return (
                    <Link key={ed.id} role="listitem" tabIndex={vez ? undefined : -1} to={`/simulados/prova/${encodeURIComponent(ed.id)}`} className={'sm2-ano' + (feito ? ' feito' : '')}
                      title={feito ? `${ed.titulo} · feito: ${feito.acertos} de ${feito.total}` : `${ed.titulo} · ${det}`} aria-label={`${ed.titulo}, ${det}${feito ? `, feito: ${feito.acertos} de ${feito.total}` : ''}`}>
                      <b className="num">{ed.ano}</b>{romano && <small>{romano}</small>}
                      {feito && <i className="num">{Math.round((feito.acertos / feito.total) * 100)}%</i>}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Simulados() {
  useTitulo('Simulados');
  const indice = useIndiceProvas();
  const e = useEstado();
  const [qs, setQs] = useSearchParams();
  const aba = qs.get('aba') === 'historico' ? 'historico' : qs.get('aba') === 'conteudo' ? 'conteudo' : 'prova';
  // pedido do dono (09/11/2026): abre na região das provas do aluno (+ ENEM); "Minhas provas-alvo" continua como opção
  const rg = useRegiao();
  // o filtro fica no endereço (?r=): voltar de uma prova devolve a mesma lista (revisão 02/12)
  const so = (qs.get('r') as 'alvo' | FiltroRegiao | null) || (rg.minhas.length ? 'minha' : 'todas');
  // escolher uma região tira a busca (com busca, a lista procura em todas as regiões)
  const setSo = (v: 'alvo' | FiltroRegiao) => { const n = new URLSearchParams(qs); n.set('r', v); if (n.has('q')) { n.delete('q'); n.delete('g'); } setQs(n, { replace: true }); };
  const alvo = useMemo(() => new Set(e.perfil?.provasAlvo || []), [e.perfil?.provasAlvo]);
  // só provas inteiras, com todas as matérias
  const eds: IndiceProva[] = useMemo(() => indice || [], [indice]);
  if (!indice) return <div className="conteudo"><Carregando /></div>;

  const daAlvo = eds.filter((x) => alvo.has(x.catalogoId));
  const conj = so === 'alvo' ? null : regioesDoFiltro(so, rg.minhas);
  const regiaoEd = (x: IndiceProva) => { const c = provaPorId(x.catalogoId); return c ? regiaoDaProva(c) : regiaoDaQuestao({ escola: x.escola }); };
  // prova sem região conhecida não entra em "Minha região" nem numa região escolhida (revisão de 19/11/2026, casca 14)
  const daRegiao = conj ? eds.filter((x) => { const r = regiaoEd(x); return !!r && conj.has(r); }) : eds;
  // nunca sem prova: região sem simulado ainda mostra todos (com aviso)
  const listaFiltro = so === 'alvo' ? (daAlvo.length ? daAlvo : eds) : daRegiao.length ? daRegiao : eds;
  // busca (proposta 4, dono 02/12/2026): instituição, nome completo, banca, ano ou fase; com algo digitado procura em
  // todas as regiões (como em Provas e faculdades). Fica no endereço (?q=), como o filtro.
  const busca = qs.get('q') || '';
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  const achadas = (ws: string[]) => eds.filter((x) => { const t = textoBusca(x); return ws.every((w) => t.includes(w)); });
  const lista = termos.length ? achadas(termos) : listaFiltro;
  const setBusca = (v: string) => { const n = new URLSearchParams(qs); if (v) n.set('q', v); else n.delete('q'); n.delete('g'); setQs(n, { replace: true }); };
  const andamento = emAndamento(e);
  const feitos = [...e.simuladosFeitos].sort((a, b) => b.ts - a.ts);

  // agrupa por instituição; dentro, do ano mais recente ao mais antigo
  const grupos = new Map<string, typeof lista>();
  for (const ed of lista) { const l = grupos.get(ed.escola) || []; l.push(ed); grupos.set(ed.escola, l); }
  for (const l of grupos.values()) l.sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase));
  // provas-alvo primeiro, depois o ENEM, depois em ordem alfabética
  const peso = (escola: string, l: typeof lista) => (alvo.has(l[0].catalogoId) ? 0 : escola === 'ENEM' ? 1 : 2);
  const ordemGrupos = [...grupos.entries()].sort((a, b) => peso(a[0], a[1]) - peso(b[0], b[1]) || a[0].localeCompare(b[0]));
  // as provas do aluno ficam no quadro de cima (uma por vez); a grade mostra as outras. Com busca, a grade mostra tudo
  const gruposAlvo = new Map<string, IndiceProva[]>();
  for (const ed of daAlvo) { const l = gruposAlvo.get(ed.escola) || []; l.push(ed); gruposAlvo.set(ed.escola, l); }
  for (const l of gruposAlvo.values()) l.sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase));
  const destaque = [...gruposAlvo.entries()].sort((a, b) => (e.perfil?.provasAlvo || []).indexOf(a[1][0].catalogoId) - (e.perfil?.provasAlvo || []).indexOf(b[1][0].catalogoId));
  const semAlvo = (gs: typeof ordemGrupos) => gs.filter(([, l]) => !alvo.has(l[0].catalogoId));
  const todosGrupos = () => { const g = new Map<string, IndiceProva[]>(); for (const ed of eds) { const l = g.get(ed.escola) || []; l.push(ed); g.set(ed.escola, l); }
    for (const l of g.values()) l.sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase)); return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])); };
  // região sem outras provas: a grade mostra as de todas as regiões, para nunca ficar vazia
  const grade = termos.length ? ordemGrupos : (semAlvo(ordemGrupos).length ? semAlvo(ordemGrupos) : semAlvo(todosGrupos()));

  return (
    <div className="conteudo">
      {/* sem título nem frase de apoio na tela (dono, 03/12/2026: "o título não precisa estar ali"); o menu já diz onde
          o aluno está. O h1 fica só para leitores de tela */}
      <h1 className="sr">Simulados</h1>

      <div className="abas sm2-abas" role="group" aria-label="Seções dos simulados">
        <button aria-pressed={aba === 'prova'} onClick={() => setQs({}, { replace: true })}>Provas <small>{lista.length}</small></button>
        <button aria-pressed={aba === 'conteudo'} onClick={() => setQs({ aba: 'conteudo' }, { replace: true })}>Por conteúdo</button>
        <button aria-pressed={aba === 'historico'} onClick={() => setQs({ aba: 'historico' }, { replace: true })}>Histórico <small>{feitos.length}</small></button>
      </div>

      {aba === 'prova' && (
        <>
          {/* as provas do aluno primeiro; a busca vem abaixo delas (dono, 03/12/2026) */}
          {destaque.length > 0 && <DestaqueProvas grupos={destaque} feitos={feitos} />}
          {eds.length > 0 && (
            <div className="sm2-topo">
              <label className="ep-busca sm2-busca"><Icone nome="busca" /><span className="sr">Buscar prova</span>
                <input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar instituição ou ano" /></label>
              <div className="sm2-seg" role="group" aria-label="Quais provas">
                {rg.minhas.length > 0 && <button type="button" aria-pressed={!termos.length && (so === 'minha' || so === 'alvo')} onClick={() => setSo('minha')} title={descreveFiltro('minha', rg.minhas)}>Minha região</button>}
                <button type="button" aria-pressed={!termos.length && so !== 'alvo' && so !== 'minha'} onClick={() => setSo('todas')}>Todas</button>
              </div>
            </div>
          )}
          {/* cada instituição num cartão com os anos em botões: um clique abre o simulado (dono, 03/12/2026, "cara
              própria"). As provas do aluno vêm primeiro, em tinta, como o ingresso do Início */}
          {eds.length > 0 && (
            <div className="sm2-grade">
              {grade.map(([escola, l]) => {
                const cat = provaPorId(l[0].catalogoId);
                const minha = false;
                return (
                  <section key={escola} className={'sm2-card' + (minha ? ' minha' : '')} aria-label={escola}>
                    <div className="sm2-cab">
                      <div className="sm2-nome"><h2>{escola}</h2>{cat && cat.instituicao !== escola && <small>{cat.instituicao}</small>}</div>
                      {minha && <span className="sm2-selo">sua prova</span>}
                      {cat && <Link className="sm2-sobre" to={`/provas/${cat.id}`} aria-label={`Sobre a prova ${escola}`} title="Sobre a prova"><Icone nome="direita" tam={18} /></Link>}
                    </div>
                    <div className="sm2-anos" role="list">
                      {comRomanos(l).map(({ ed, romano }) => {
                        // feito: a prova inteira ou um dos dias (ENEM por dia), o mais recente
                        const feito = feitos.find((x) => x.sid === 'prova:' + ed.id || x.sid.startsWith('prova:' + ed.id + ':'));
                        const det = `${plural(ed.questoes, 'questão', 'questões')}${ed.duracao_horas ? ` · ${String(ed.duracao_horas).replace('.', ',')} h` : ''}`;
                        return (
                          <Link key={ed.id} role="listitem" to={`/simulados/prova/${encodeURIComponent(ed.id)}`} className={'sm2-ano' + (feito ? ' feito' : '')}
                            title={feito ? `${ed.titulo} · feito: ${feito.acertos} de ${feito.total}` : `${ed.titulo} · ${det}`} aria-label={`${ed.titulo}, ${det}${feito ? `, feito: ${feito.acertos} de ${feito.total}` : ''}`}>
                            <b className="num">{ed.ano}</b>{romano && <small>{romano}</small>}
                            {feito && <i className="num">{Math.round((feito.acertos / feito.total) * 100)}%</i>}
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
              {!grade.length && <div className="vazio pb-vazio"><h3>Nenhuma prova encontrada</h3><p>Tente outro nome ou outro ano.</p></div>}
            </div>
          )}
          {!eds.length && (
            <div className="vazio" style={{ paddingTop: 12 }}>
              <h3>Não foi possível carregar as provas</h3>
              <p>Verifique sua conexão e recarregue a página.</p>
            </div>
          )}
          {/* "Em preparação" virou uma linha discreta no pé (dono, 03/12/2026) */}
          <p className="sm2-pe">
            <span>Em preparação: {PROVAS_EM_PREPARO.map((p, i) => <span key={p.titulo}>{i > 0 && ' · '}<Link to={`/provas/${p.catalogoId}`} title={p.motivo}>{provaPorId(p.catalogoId)?.sigla || p.titulo.split(' ')[0]}</Link></span>)}</span>
            <Link to="/provas">Todas as {CATALOGO.length} faculdades</Link>
          </p>
        </>
      )}

      {aba === 'conteudo' && <EscolhaConteudo />}


      {aba === 'historico' && (
        feitos.length ? (
          <div className="bloco">
            {feitos.map((f) => (
              <Link key={f.ts} to={`/simulado/resultado/${f.ts}`} className="linha-lista">
                <span className={'etq ' + (f.acertos / f.total >= 0.7 ? 'ok' : f.acertos / f.total >= 0.5 ? 'aviso' : 'err')}>{Math.round((f.acertos / f.total) * 100)}%</span>
                <span><span className="tit">{f.titulo}</span><br /><span className="det num">{new Date(f.ts).toLocaleDateString('pt-BR')} · {f.acertos} de {f.total} · {formataTempo(f.seg)}</span></span>
                <Icone nome="direita" />
              </Link>
            ))}
          </div>
        ) : <div className="vazio"><h3>Nenhum simulado entregue ainda</h3><p>Ao entregar um simulado, o resultado aparece aqui, com o desempenho por matéria.</p></div>
      )}
      {/* simulados começados e não entregues: embaixo das provas, como o último bloco da tela (dono, 03/12/2026;
          antes ficava no alto, antes das abas); some quando não há */}
      {andamento.length > 0 && (
        <section className="sim-andamento sim-andamento-pe" aria-labelledby="sim-and">
          <h2 id="sim-and" className="sec-tit">Em andamento <small className="fraco num">{andamento.length}</small></h2>
          {andamento.map((x) => <LinhaAndamento key={chaveAndamento(x)} s={x} />)}
        </section>
      )}
    </div>
  );
}

/** Simulado por conteúdo (pedido do dono, 11/11/2026): matéria, conteúdos e quantidade; questões reais de prova. */
function EscolhaConteudo() {
  // a escolha sobrevive a ir e voltar (Voltar do navegador, migalha): guardada na aba do navegador (revisão 02/12)
  const salvo = useMemo(() => { try { return JSON.parse(sessionStorage.getItem('ap-sim-conteudo') || 'null') as { m: MateriaId; sel: string[]; n: number } | null; } catch { return null; } }, []);
  const ultimaM = useEstado().pref.ultimaMateria as MateriaId | undefined;
  // sem escolha guardada, abre na última matéria estudada (antes abria sempre em Biologia; revisão 02/12)
  const mUrl = useSearchParams()[0].get('m') as MateriaId | null;
  // aberto de dentro de uma matéria (?m=), já começa nela (revisão de caminhos, 02/12)
  const [m, setM] = useState<MateriaId>((mUrl && MATERIAS_ATIVAS.some((x) => x.id === mUrl) ? mUrl : null) || salvo?.m || (MATERIAS_ATIVAS.some((x) => x.id === ultimaM) ? ultimaM! : 'bio'));
  const [sel, setSel] = useState<Set<string>>(new Set(salvo?.sel || []));
  const [n, setN] = useState<number>(salvo?.n || 20);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [verRegiao, setVerRegiao] = useState(false);
  useEffect(() => { try { sessionStorage.setItem('ap-sim-conteudo', JSON.stringify({ m, sel: [...sel], n })); } catch { /* sem armazenamento */ } }, [m, sel, n]);
  const mc = useMateria(m);
  const rg = useRegiao();
  const nav = useNavigate();
  const conta = useMemo(() => {
    const c = new Map<string, number>();
    if (mc) for (const q of filtraRegiao(mc.banco.filter(entraNoSimuladoConteudo), rg.conj).l) c.set(q.sub, (c.get(q.sub) || 0) + 1);
    return c;
  }, [mc, rg.conj]);
  const total = [...sel].reduce((a, s) => a + (conta.get(s) || 0), 0);
  const troca = (s: string) => setSel((x) => { const y = new Set(x); y.has(s) ? y.delete(s) : y.add(s); return y; });
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const monta = () => nav(`/simulados/conteudo?m=${m}&c=${encodeURIComponent([...sel].sort().join(','))}&n=${n}`);
  return (
    <div className="sc-conteudo">
      <div className="chips fr-chips" role="group" aria-label="Matéria" style={{ marginTop: 16 }}>
        {MATERIAS_ATIVAS.map((x) => <button key={x.id} className={`chip m-${x.id}`} aria-pressed={m === x.id} onClick={() => { setM(x.id); setSel(new Set()); setAbertos(new Set()); }}><i className="ponto" />{x.nome}</button>)}
      </div>
      {/* a região fica numa linha; os botões só aparecem ao clicar em "Trocar" (dono, 03/12/2026: enxugar) */}
      <p className="sm2-regiao">Provas: <b>{descreveFiltro(rg.filtro, rg.minhas)}</b> <button type="button" className="link-sec" aria-expanded={verRegiao} onClick={() => setVerRegiao((v) => !v)}>{verRegiao ? 'Fechar' : 'Trocar'}</button></p>
      {verRegiao && <div style={{ marginTop: 8 }}><FiltroRegiaoChips /></div>}
      {!mc ? <Carregando /> : (
        /* temas em duas colunas, fechados: o tema inteiro se marca na caixa do cabeçalho; clicar no nome abre os
           conteúdos (dono, 03/12/2026: a lista passava de 3 telas) */
        <div className={`sm2-temas m-${m}`}>
          {mc.conteudo.modulos.map((mod) => {
            const subs = mod.subs.filter((x) => conta.get(x.id));
            if (!subs.length) return null;
            const marcados = subs.filter((x) => sel.has(x.id)).length;
            const todos = marcados === subs.length;
            const aberto = abertos.has(mod.id);
            const nQ = subs.reduce((a, x) => a + (conta.get(x.id) || 0), 0);
            return (
              <section key={mod.id} className={'sm2-tema' + (aberto ? ' aberto' : '') + (marcados ? ' sel' : '')} aria-label={mod.nome}>
                <div className="sm2-tema-cab">
                  <input type="checkbox" checked={todos} ref={(el) => { if (el) el.indeterminate = marcados > 0 && !todos; }} aria-label={`Marcar o tema ${mod.nome}`}
                    onChange={() => setSel((x) => { const y = new Set(x); subs.forEach((s) => (todos ? y.delete(s.id) : y.add(s.id))); return y; })} />
                  <button type="button" className="sm2-tema-bt" aria-expanded={aberto} onClick={() => setAbertos((x) => { const y = new Set(x); y.has(mod.id) ? y.delete(mod.id) : y.add(mod.id); return y; })}>
                    <b>{cap(mod.nome)}</b>
                    <span className="num">{marcados ? `${marcados} de ${subs.length}` : plural(nQ, 'questão', 'questões')}</span>
                    <Icone nome={aberto ? 'cima' : 'baixo'} tam={18} />
                  </button>
                </div>
                {aberto && subs.map((x) => (
                  <label key={x.id} className={'sc-sub' + (sel.has(x.id) ? ' sel' : '')}>
                    <input type="checkbox" checked={sel.has(x.id)} onChange={() => troca(x.id)} />
                    <span className="ponto-sub" aria-hidden />
                    <span className="sc-sub-nome">{cap(x.nome)}</span>
                    <span className="sc-sub-n num">{conta.get(x.id) || 0}</span>
                  </label>
                ))}
              </section>
            );
          })}
        </div>
      )}
      <div className="sc-barra folha" role="group" aria-label="Montar simulado">
        <div className="sc-qtd"><span className="fraco">Questões</span>
          {QTDS_CONTEUDO.map((k) => <button key={k} type="button" className="chip" aria-pressed={n === k} onClick={() => setN(k)}>{k}</button>)}
        </div>
        <span className="fraco num sc-resumo">{sel.size ? `${plural(sel.size, 'conteúdo', 'conteúdos')} · ${plural(Math.min(n, total), 'questão', 'questões')}${total < n ? ` (só há ${total} nestes conteúdos${rg.conj ? ' na região escolhida' : ''})` : ''}` : 'Marque um ou mais conteúdos'}</span>
        <button type="button" className="btn" disabled={!sel.size} onClick={monta}>Montar simulado <Icone nome="direita" /></button>
      </div>
    </div>
  );
}
