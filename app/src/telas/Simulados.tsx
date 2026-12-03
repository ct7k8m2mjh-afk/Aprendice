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
import { faixasDeAnos } from '../logica/anos';
import { REGIOES_PRATICA, deFiltro, descreveFiltro, ehFiltro, regiaoDaProva, regiaoDaQuestao, regioesDoFiltro, type FiltroRegiao } from '../logica/regiao';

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
  // digitar abre os grupos que batem (e o aluno ainda pode fechar cada um); apagar a busca volta ao normal
  const setBusca = (v: string) => {
    const n = new URLSearchParams(qs);
    const ws = semAcento(v).split(/\s+/).filter(Boolean);
    if (v) n.set('q', v); else n.delete('q');
    if (ws.length) n.set('g', [...new Set(achadas(ws).map((x) => x.escola))].join('|')); else n.delete('g');
    setQs(n, { replace: true });
  };
  const andamento = emAndamento(e);
  const feitos = [...e.simuladosFeitos].sort((a, b) => b.ts - a.ts);

  // agrupa por instituição; dentro, do ano mais recente ao mais antigo
  const grupos = new Map<string, typeof lista>();
  for (const ed of lista) { const l = grupos.get(ed.escola) || []; l.push(ed); grupos.set(ed.escola, l); }
  for (const l of grupos.values()) l.sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase));
  const ordemGrupos = [...grupos.entries()].sort((a, b) => (a[0] === 'ENEM' ? -1 : b[0] === 'ENEM' ? 1 : a[0].localeCompare(b[0])));
  // grupos abertos (?g=, nomes separados por "|"): sem escolha, abre o primeiro; a busca abre os que batem (setBusca)
  const gUrl = qs.get('g');
  const abertos = new Set(gUrl === null ? (ordemGrupos[0] ? [ordemGrupos[0][0]] : []) : gUrl.split('|').filter(Boolean));
  const alterna = (g: string) => { const y = new Set(abertos); y.has(g) ? y.delete(g) : y.add(g); const n = new URLSearchParams(qs); n.set('g', [...y].join('|')); setQs(n, { replace: true }); };

  return (
    <div className="conteudo">
      <div className="titulo-pag"><div><h1>Simulados</h1><p className="sub">{aba === 'conteudo'
        ? 'Questões reais de prova dos conteúdos que você escolher, da mais fácil à mais difícil, com cronômetro e resultado por conteúdo.'
        : aba === 'historico' ? 'Os simulados que você já entregou, com o resultado e a correção de cada um.'
        : 'Provas inteiras, com todas as matérias e o tempo oficial. Escolha a instituição e o ano.'}</p></div></div>

      {/* simulados começados e não entregues (dono, 27/11/2026, "forma 1"): no alto, antes das abas; some quando não há */}
      {andamento.length > 0 && (
        <section className="sim-andamento" aria-labelledby="sim-and">
          <h2 id="sim-and" className="sec-tit">Em andamento <small className="fraco num">{andamento.length}</small></h2>
          {andamento.map((x) => <LinhaAndamento key={chaveAndamento(x)} s={x} />)}
        </section>
      )}

      <div className="abas" role="group" aria-label="Seções dos simulados">
        <button aria-pressed={aba === 'prova'} onClick={() => setQs({}, { replace: true })}>Provas <small>{lista.length}</small></button>
        <button aria-pressed={aba === 'conteudo'} onClick={() => setQs({ aba: 'conteudo' }, { replace: true })}>Por conteúdo</button>
        <button aria-pressed={aba === 'historico'} onClick={() => setQs({ aba: 'historico' }, { replace: true })}>Histórico <small>{feitos.length}</small></button>
      </div>

      {aba === 'prova' && (
        <>
          {eds.length > 0 && (
            <div className="chips fr-chips" style={{ marginTop: 16, marginBottom: 20 }}>
              <button className="chip" aria-pressed={so === 'alvo'} onClick={() => setSo('alvo')}>Minhas provas-alvo{daAlvo.length ? ` (${daAlvo.length})` : ''}</button>
              {rg.minhas.length > 0 && <button className="chip" aria-pressed={so === 'minha'} onClick={() => setSo('minha')} title={descreveFiltro('minha', rg.minhas)}>Minha região</button>}
              <button className="chip" aria-pressed={so === 'todas'} onClick={() => setSo('todas')}>Todas as regiões ({eds.length})</button>
              {REGIOES_PRATICA.map((r) => <button key={r.id} className="chip" aria-pressed={so === r.id} onClick={() => setSo(r.id)}>{r.curto}</button>)}
              <Link to="/perfil#provas-alvo" className="chip"><Icone nome="config" tam={15} /> Mudar provas-alvo</Link>
            </div>
          )}
          {eds.length > 0 && !termos.length && ehFiltro(so) && so !== 'todas' && !daRegiao.length && <p className="miolo" style={{ marginBottom: 16 }}>Ainda não há prova completa {deFiltro(so, rg.minhas)}. Mostrando todas as regiões.</p>}
          {eds.length > 0 && !termos.length && so === 'alvo' && !daAlvo.length && <p className="miolo" style={{ marginBottom: 16 }}>Suas provas-alvo ainda não têm prova completa. Mostrando todas.</p>}
          {eds.length > 0 && (
            <div className="bloco sim-folha pb-folha">
              <label className="ep-busca pb-busca"><Icone nome="busca" /><span className="sr">Buscar prova</span>
                <input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar instituição ou ano" /></label>
              {ordemGrupos.map(([escola, l]) => {
                const cat = provaPorId(l[0].catalogoId);
                const aberto = abertos.has(escola);
                const idG = 'pb-g-' + semAcento(escola).replace(/[^a-z0-9]+/g, '-');
                return (
                  <section key={escola} className="pb-grupo" aria-label={escola}>
                    <button type="button" className="pb-inst" aria-expanded={aberto} aria-controls={idG} onClick={() => alterna(escola)}>
                      <span className="pb-nome"><b>{escola}</b>{cat && <small>{cat.instituicao}{l[0].banca ? ` · banca ${l[0].banca}` : ''}</small>}</span>
                      <span className="pb-n num">{plural(l.length, 'prova', 'provas')} · {faixasDeAnos(l.map((x) => x.ano))}</span>
                      <Icone nome={aberto ? 'cima' : 'baixo'} className="sim-seta" />
                    </button>
                    {aberto && (
                      <div className="pb-aberto" id={idG}>
                        {l.map((ed) => {
                          // feito: a prova inteira ou um dos dias (ENEM por dia), o mais recente
                          const feito = feitos.find((x) => x.sid === 'prova:' + ed.id || x.sid.startsWith('prova:' + ed.id + ':'));
                          return (
                            <Link key={ed.id} to={`/simulados/prova/${encodeURIComponent(ed.id)}`} className="pb-ano">
                              <b className="cs-titulo">{ed.titulo}</b>
                              <span className="pb-info">
                                {feito && <span className="etq ok num">Feito · {feito.acertos} de {feito.total}</span>}
                                <span className="num">{plural(ed.questoes, 'questão', 'questões')}{ed.duracao_horas ? ` · ${String(ed.duracao_horas).replace('.', ',')} h` : ''}</span>
                              </span>
                              <Icone nome="direita" className="sim-seta" />
                            </Link>
                          );
                        })}
                        {cat && <div className="pb-sobre"><Link className="link-sec" to={`/provas/${cat.id}`}>Sobre a prova <Icone nome="direita" tam={16} /></Link></div>}
                      </div>
                    )}
                  </section>
                );
              })}
              {!ordemGrupos.length && <div className="vazio pb-vazio"><h3>Nenhuma prova encontrada</h3><p>Tente outro nome ou outro ano.</p></div>}
            </div>
          )}
          {!eds.length && (
            <div className="vazio" style={{ paddingTop: 12 }}>
              <h3>Não foi possível carregar as provas completas</h3>
              <p>Verifique sua conexão e recarregue a página.</p>
            </div>
          )}
          <section className="bloco sim-folha secao" aria-labelledby="sim-prep">
            <div className="sim-grupo-cab"><div><h2 id="sim-prep">Em preparação</h2><p className="fraco">Provas que ainda não estão disponíveis como simulado, com o motivo.</p></div></div>
            {PROVAS_EM_PREPARO.map((p) => (
              <Link key={p.titulo} to={`/provas/${p.catalogoId}`} className="sim-linha prep">
                <span className="sim-ic" aria-hidden><Icone nome="relogio" tam={24} /></span>
                <span className="sim-txt"><b>{p.titulo}</b><span>{p.motivo}</span></span>
                <span className="sim-etq" />
                <Icone nome="direita" className="sim-seta" />
              </Link>
            ))}
          </section>
          <p className="fraco" style={{ fontSize: 14, marginTop: 28 }}>Catálogo com {CATALOGO.length} vestibulares de todo o Brasil em <Link to="/provas">Provas e faculdades</Link>.</p>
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
        {MATERIAS_ATIVAS.map((x) => <button key={x.id} className={`chip m-${x.id}`} aria-pressed={m === x.id} onClick={() => { setM(x.id); setSel(new Set()); }}><i className="ponto" />{x.nome}</button>)}
      </div>
      <div style={{ marginTop: 12 }}><FiltroRegiaoChips /></div>
      {!mc ? <Carregando /> : (
        <div className={`bloco sim-folha m-${m}`} style={{ marginTop: 16 }}>
          {mc.conteudo.modulos.map((mod) => {
            const subs = mod.subs.filter((x) => conta.get(x.id));
            if (!subs.length) return null;
            const todos = subs.every((x) => sel.has(x.id));
            return (
              <section key={mod.id} className="sim-grupo sc-tema" aria-label={mod.nome}>
                <div className="sim-grupo-cab">
                  <div><h2>{cap(mod.nome)}</h2></div>
                  <button type="button" className="link-sec" onClick={() => setSel((x) => { const y = new Set(x); subs.forEach((s) => (todos ? y.delete(s.id) : y.add(s.id))); return y; })}>{todos ? 'Desmarcar o tema' : 'Marcar o tema'}</button>
                </div>
                {subs.map((x) => (
                  <label key={x.id} className={'sc-sub' + (sel.has(x.id) ? ' sel' : '')}>
                    <input type="checkbox" checked={sel.has(x.id)} onChange={() => troca(x.id)} />
                    <span className="ponto-sub" aria-hidden />
                    <span className="sc-sub-nome">{cap(x.nome)}</span>
                    <span className="sc-sub-n num">{plural(conta.get(x.id) || 0, 'questão', 'questões')}</span>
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
