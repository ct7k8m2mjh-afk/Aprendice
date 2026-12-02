import { anteriorE } from '../logica/historico';
import { faixasDeAnos } from '../logica/anos';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';
import { useTodasMaterias } from '../dados/conteudo';
import { CATALOGO, PROVAS_EM_PREPARO, REGIOES, campoLegivel, escolasComQuestoes, provaPorId } from '../dados/provas';
import { useIndiceProvas } from '../dados/provasCompletas';
import { atualiza, useEstado } from '../estado/loja';
import { norm } from '../logica/correcao';
import { plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { useRegiao } from '../ui/FiltroRegiao';
import { descreveFiltro, regiaoDaProva, regioesDoFiltro, type FiltroRegiao } from '../logica/regiao';
import { leFonte } from '../logica/fonteTexto';
import { ehSiteDidatico } from '../logica/origemLink';

const INGRESSO: Record<string, string> = { vestibular_proprio: 'Vestibular próprio', enem_sisu: 'ENEM/Sisu', enem_nota: 'Nota do ENEM', seriado: 'Seriado' };

export function Provas() {
  useTitulo('Provas e faculdades');
  const todas = useTodasMaterias();
  const e = useEstado();
  const nQ = useMemo(() => (todas ? escolasComQuestoes(todas) : new Map<string, number>()), [todas]);
  const indiceL = useIndiceProvas();
  // anos com simulado de cada prova (dono, 27/11/2026: no lugar de "N provas completas"; anos seguidos viram "2020 a 2027")
  const anosSim = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const x of indiceL || []) { const s = m.get(x.catalogoId) || new Set<string>(); s.add(x.ano); m.set(x.catalogoId, s); }
    return new Map([...m].map(([k, s]) => [k, faixasDeAnos(s)]));
  }, [indiceL]);
  // pedido do dono (09/11/2026): abre na região das provas do aluno (+ ENEM); São Paulo separado do Sudeste
  const rg = useRegiao();
  // busca, região e rede ficam no endereço: Voltar (do navegador ou da migalha) devolve a lista como estava (revisão 02/12)
  const [qs, setQs] = useSearchParams();
  const regiao = (qs.get('r') as FiltroRegiao | null) || (rg.minhas.length ? 'minha' : 'todas');
  const rede = qs.get('rede') || '';
  const t = qs.get('q') || '';
  const poe = (k: string, v: string) => { const n = new URLSearchParams(qs); if (v) n.set(k, v); else n.delete(k); setQs(n, { replace: true }); };
  const setRegiao = (v: FiltroRegiao) => poe('r', v);
  const setRede = (v: string) => poe('rede', v);
  const setT = (v: string) => poe('q', v);
  // com algo digitado, a busca procura em todas as regiões (antes "fuvest" em "Minha região" não achava nada)
  const conj = t.trim() ? null : regioesDoFiltro(regiao, rg.minhas);
  const alvo = new Set(e.perfil?.provasAlvo || []);
  const lista = CATALOGO.filter((p) => (!conj || conj.has(regiaoDaProva(p)!)) && (!rede || p.rede === rede) && (!t || norm([p.prova, p.instituicao, p.sigla, p.cidade, p.uf, p.banca].join(' ')).includes(norm(t))));
  const porReg = REGIOES.map((r) => ({ r: r.nome, l: lista.filter((p) => regiaoDaProva(p) === r.id) })).filter((x) => x.l.length);

  return (
    <div className="conteudo">
      <div className="titulo-pag"><div><h1>Provas e faculdades</h1><p className="sub">{CATALOGO.length} vestibulares de todas as regiões, com banca, formato e fonte. Escolha suas provas-alvo e o site prioriza por elas.</p></div></div>
      <div className="ep-filtros" style={{ marginBottom: 20 }}>
        <label className="ep-busca"><Icone nome="busca" /><span className="sr">Buscar</span><input value={t} onChange={(ev) => setT(ev.target.value)} placeholder="Buscar faculdade, cidade, estado ou banca" /></label>
        <div className="chips fr-chips">
          {rg.minhas.length > 0 && <button className="chip" aria-pressed={regiao === 'minha'} onClick={() => setRegiao('minha')} title={descreveFiltro('minha', rg.minhas)}>Minha região</button>}
          <button className="chip" aria-pressed={regiao === 'todas'} onClick={() => setRegiao('todas')}>Todas as regiões</button>
          {REGIOES.map((r) => <button key={r.id} className="chip" aria-pressed={regiao === r.id} onClick={() => setRegiao(r.id)}>{r.curto}</button>)}
          <span style={{ width: 8 }} />
          <button className="chip" aria-pressed={rede === 'publica'} onClick={() => setRede(rede === 'publica' ? '' : 'publica')}>Públicas</button>
          <button className="chip" aria-pressed={rede === 'privada'} onClick={() => setRede(rede === 'privada' ? '' : 'privada')}>Privadas</button>
        </div>
      </div>
      {porReg.map(({ r, l }) => (
        <section key={r} className="secao" style={{ marginTop: 24 }}>
          <h2 className="sec-tit">{r} <span className="fraco" style={{ fontWeight: 500, fontSize: 15 }}>{l.length}</span></h2>
          <div className="grade g3">
            {l.map((p) => (
              <Link key={p.id} to={`/provas/${p.id}`} className="cartao-prova">
                <div className="cp-cab"><b>{p.prova}</b>{alvo.has(p.id) && <span className="etq cor">Prova-alvo</span>}</div>
                <small>{p.instituicao}</small>
                <small className="fraco">{[p.cidade, p.uf, p.banca && 'banca ' + p.banca].filter(Boolean).join(' · ')}</small>
                <div className="cp-pe">
                  <span className="etq">{p.rede === 'publica' ? 'Pública' : p.rede === 'privada' ? 'Privada' : 'Rede a verificar'}</span>
                  {anosSim.get(p.id)
                    ? <span className="etq ok num cp-anos" title="Anos disponíveis como simulado">{anosSim.get(p.id)}</span>
                    : <span className={'etq' + (nQ.get(p.id) ? ' ok' : '')}>{nQ.get(p.id) ? `${nQ.get(p.id)} questões` : 'questões em preparação'}</span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      {!porReg.length && <div className="vazio"><h3>Nenhuma prova encontrada</h3><p>Tente outro nome ou tire algum filtro.</p></div>}
      <p className="fraco" style={{ fontSize: 14, marginTop: 28 }}>Dados do ciclo 2027 levantados em fontes oficiais (editais e sites das bancas) em 01/11/2026. Itens ainda não confirmados no edital aparecem sinalizados em cada prova.</p>
    </div>
  );
}

export function ProvaDetalhe() {
  const { id } = useParams() as { id: string };
  const nav = useNavigate();
  const p = provaPorId(id);
  const e = useEstado();
  useTitulo(p?.prova || 'Prova');
  const indice = useIndiceProvas();
  const eds = useMemo(() => (indice || []).filter((x) => x.catalogoId === id).sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase)), [indice, id]);
  if (!p) return <div className="conteudo vazio"><h3>Prova não encontrada</h3><Link className="btn sec" to="/provas">Catálogo</Link></div>;
  const alvo = e.perfil?.provasAlvo.includes(p.id);
  const alterna = () => atualiza((x) => x.perfil ? ({ ...x, perfil: { ...x.perfil, provasAlvo: alvo ? x.perfil.provasAlvo.filter((y) => y !== p.id) : [...x.perfil.provasAlvo, p.id] } }) : x);
  const f = p.formato;
  const fontesFicha = [...new Set(p.fontes)].filter((u) => !leFonte(u).links.some((l) => ehSiteDidatico(l.url)));
  const linhas: [string, string | number | null | undefined][] = [
    ['Banca', p.banca], ['Rede', p.rede === 'publica' ? 'Pública' : p.rede === 'privada' ? 'Privada' : null],
    ['Ingresso', p.ingresso.map((x) => INGRESSO[x] || x).join(', ')], ['Fases', f?.fases], ['Questões objetivas', f?.questoes_objetivas],
    ['Discursivas', typeof f?.discursivas === 'number' ? f.discursivas : f?.discursivas], ['Duração', f?.duracao_horas ? `${f.duracao_horas} h` : null], ['Dias de prova', f?.dias],
    ['Matérias', f?.materias?.join(', ')],
  ];
  return (
    <div className="conteudo estreito">
      <nav className="migalhas"><Link to="/provas" onClick={(ev) => { if (anteriorE('/provas')) { ev.preventDefault(); nav(-1); } }}>Provas e faculdades</Link><Icone nome="direita" tam={14} /><span>{p.prova}</span></nav>
      <div className="titulo-pag prova-cab">
        <div><h1>{p.prova}</h1><p className="sub">{p.instituicao}{p.sigla && p.sigla !== p.prova ? ` (${p.sigla})` : ''} · {[p.cidade, p.uf].filter(Boolean).join(', ') || p.regiao}</p></div>
        <button className={'btn' + (alvo ? ' sec' : '')} onClick={alterna} aria-pressed={!!alvo}>{alvo ? <><Icone nome="check" /> Prova-alvo</> : 'Adicionar às provas-alvo'}</button>
      </div>
      <section className="bloco">
        <dl className="ficha">
          {linhas.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {f?.observacao && <p className="miolo" style={{ marginTop: 14 }}>{f.observacao}</p>}
        {!p.verificado || p.a_verificar.length ? (
          <p className="aviso-linha"><Icone nome="info" tam={16} /> <span>{p.verificado ? 'Conferido no edital, exceto: ' : 'Ainda a conferir no edital: '}{p.a_verificar.map(campoLegivel).join('; ') || 'formato da prova'}.</span></p>
        ) : null}
        {/* fonte de site didático não aparece (CLAUDE.md; revisão de 20/11/2026, dados 3) */}
        {fontesFicha.length > 0 && <p className="fontes">Fontes: {fontesFicha.map((u, i) => { const f = leFonte(u); const l = f.links[0]; if (!l) return <span key={i}>{f.texto}</span>;
          // mesmo site duas vezes (ex.: página e edital): o segundo ganha o número, para não parecerem o mesmo link (revisão 02/12)
          const rep = fontesFicha.slice(0, i).filter((x) => leFonte(x).links[0]?.site === l.site).length;
          return <a key={i} href={l.url} target="_blank" rel="noreferrer noopener">{rep ? `${l.site} (${rep + 1})` : l.site}</a>; })}</p>}
      </section>
      <section className="secao">
        <h2 className="sec-tit">Simulados desta prova</h2>
        {eds.length ? (
          <div className="grade g3">
            {eds.map((ed) => (
              <Link key={ed.id} to={`/simulados/prova/${encodeURIComponent(ed.id)}`} className="cartao-sim">
                <b className="cs-titulo">{ed.titulo}</b>
                <span className="num">{plural(ed.questoes, 'questão', 'questões')} · prova completa</span>
              </Link>
            ))}
          </div>
        ) : PROVAS_EM_PREPARO.find((x) => x.catalogoId === p.id) ? <p className="miolo">{PROVAS_EM_PREPARO.find((x) => x.catalogoId === p.id)!.motivo}</p> : <p className="miolo">Os simulados desta prova entram quando a prova inteira estiver no site{p.provas_anteriores ? <> (<a href={p.provas_anteriores} target="_blank" rel="noreferrer noopener">provas anteriores na fonte oficial</a>)</> : ''}.</p>}
      </section>
    </div>
  );
}
