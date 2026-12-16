import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CATALOGO, provaPorId } from '../dados/provas';
import { useIndiceProvas, type IndiceProva } from '../dados/provasCompletas';
import { atualiza, useEstado } from '../estado/loja';
import { chaveAndamento, emAndamento, retomaSimulado } from '../logica/simuladosAndamento';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { Barra, Carregando, formataTempo, plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { FiltroRegiaoChips, useRegiao } from '../ui/FiltroRegiao';
import { useMateria } from '../dados/conteudo';
import { MATERIAS_ATIVAS } from '../dados/materias';
import { filtraRegiao } from '../logica/regiao';
import { ORDEM_PARTES, PARTES_ENEM, QTDS_CONTEUDO, entraNoSimuladoConteudo, type ParteEnem } from '../logica/simulados';
import { acaoDaParte, comRomanos, duracaoDaProva, fraseDoConvite, gruposDoConvite, horasMinutos, linhasDoCaderno, marcaDoCaderno, montaConvite, notaDoBotao, parteDoCaderno, questoesDaParte, rodizioAtivo, rotuloDoBotao, semAcento, sidDaParte, situacaoDaProva, tempoDaProva, tituloDaGrade } from '../logica/simuladoConvite';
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
/** Colunas encaixadas (sem buraco entre um cartão baixo e o de baixo; dono, 03/12/2026) com a ordem alfabética da
 *  esquerda para a direita: cada cartão, na ordem, vai para a coluna mais baixa naquele momento (a mais à esquerda no
 *  empate), então a 1ª linha é A, B, C e as colunas terminam quase na mesma altura (auditoria de 07/12/2026; com colunas
 *  do CSS a ordem descia a 1ª coluna inteira, A a P, antes de subir para a 2ª). O HTML fica na ordem alfabética (leitor
 *  de tela e Tab seguem a mesma ordem); só a posição é calculada. */
function GradeColunas({ min, max, gap, children }: { min: number; max: number; gap: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const calc = () => {
      const W = el.clientWidth;
      const n = Math.max(1, Math.min(max, Math.floor((W + gap) / (min + gap))));
      const w = (W - gap * (n - 1)) / n;
      const kids = [...el.children] as HTMLElement[];
      for (const k of kids) k.style.width = `${w}px`;
      const alt = new Array<number>(n).fill(0);
      kids.forEach((k) => { const c = alt.indexOf(Math.min(...alt)); k.style.transform = `translate(${Math.round(c * (w + gap))}px, ${alt[c]}px)`; alt[c] += k.offsetHeight + gap; });
      el.style.height = `${Math.max(0, Math.max(...alt) - gap)}px`;
    };
    el.classList.add('pos');
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    for (const k of el.children) ro.observe(k);
    return () => ro.disconnect();
  });
  return <div className="sm2-grade" ref={ref}>{children}</div>;
}

/** Atalho no alto para voltar ao simulado parado (dono, 07/12/2026): o mais recente em andamento e Continuar; com mais de um,
 *  leva aos outros no fim da tela. Caixa verde-lima sem borda e só "03/90 respondidas" (dono, 08/12/2026). */
function VoltaAndamento({ s, mais }: { s: SimuladoAndamento; mais: number }) {
  const nav = useNavigate();
  const continua = () => { atualiza((x) => retomaSimulado(x, chaveAndamento(s))); nav('/simulado/agora'); };
  const feitas = Object.keys(s.resp).length;
  return (
    <div className="sm-volta" role="group" aria-label="Simulado em andamento" data-gt-livre="">
      <Icone nome="relogio" tam={22} />
      <p><b>{s.titulo}</b><span className="num">{'\u00a0· '}<span>{String(feitas).padStart(2, '0')}/{s.itens.length} respondidas</span></span>
        {mais > 0 && <> · <button type="button" className="sm-volta-mais" onClick={() => document.getElementById('sim-and')?.scrollIntoView({ block: 'start' })}>{mais === 1 ? 'mais 1 em andamento' : `mais ${mais} em andamento`}</button></>}</p>
      <button type="button" className="btn" onClick={continua}>Continuar <Icone nome="direita" /></button>
    </div>
  );
}
/** onde a busca da lista de provas procura: sigla, nome completo, banca, cidade/UF, título, ano e fase */
function textoBusca(x: IndiceProva): string {
  const c = provaPorId(x.catalogoId);
  return semAcento([x.escola, x.titulo, x.ano, x.fase, x.banca, c?.instituicao, c?.sigla, c?.prova, c?.cidade, c?.uf].filter(Boolean).join(' '));
}

/** As provas do aluno num quadro só, em tinta (dono, 03/12/2026): com mais de uma, o quadro passa de uma para a outra a
 *  cada 5 s ("suas provas"), com bolinhas para escolher; para ao passar o mouse, ao focar e para quem prefere menos
 *  movimento. Com uma só, fica parado ("sua prova"). */
function DestaqueProvas({ grupos, feitos }: { grupos: [string, IndiceProva[]][]; feitos: SimuladoFeito[] }) {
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
                  const sit = situacaoDaProva(ed, feitos);
                  const feito = sit.estado === 'nova' ? null : sit;
                  const det = `${plural(ed.questoes, 'questão', 'questões')}${ed.duracao_horas ? ` · ${String(ed.duracao_horas).replace('.', ',')} h` : ''}`;
                  return (
                    <span key={ed.id} role="listitem" className="sm2-li"><a tabIndex={vez ? undefined : -1} href={`#/simulados/prova/${encodeURIComponent(ed.id)}`} className={'sm2-ano' + (feito ? ' feito' : '')}
                      title={feito ? `${ed.titulo} · feito: ${feito.acertos} de ${feito.total}` : `${ed.titulo} · ${det}`}>
                      <b className="num">{ed.ano}</b>{romano && <small>{romano}</small>}
                      {feito && feito.pct !== null && <i className="num">{feito.pct}%</i>}
                      <span className="sr">{`: ${ed.titulo}, ${det}${feito ? `, feito: ${feito.acertos} de ${feito.total}` : ''}`}</span>
                    </a></span>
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

/** Tela larga (acima de 700px): tablet e computador. O convite dos Simulados só existe aqui; até 700px a aba fica como
 *  estava (dono, 02/12/2026: "no celular, deixar como está"; o celular é uma entrega à parte). */
function useTelaLarga(): boolean {
  const q = '(min-width: 701px)';
  const [larga, setLarga] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const mq = matchMedia(q);
    const f = () => setLarga(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return larga;
}

/** de quanto em quanto tempo o convite passa para a próxima prova-alvo. Mais devagar que o quadro antigo (5 s): aqui
 *  há frase, partes, botão e caderno para ler (revisão de 03/12/2026) */
const TROCA_CONVITE_MS = 8000;

/** O convite (aprovado pelo dono em 03/12/2026): a aba abre com a próxima prova do aluno, as partes com questões e
 *  tempo, um botão para começar e, ao lado, o caderno com todas as provas e a nota das que ele já fez. Com mais de uma
 *  prova-alvo, o quadro passa de uma para a outra sozinho; para com o mouse em cima, com o foco dentro, de vez depois
 *  que o aluno mexe em qualquer coisa do quadro, e nem começa em tela de toque (sem mouse não há como segurar, e o
 *  botão trocaria de prova embaixo do dedo) ou para quem prefere menos movimento. Regras em logica/simuladoConvite. */
function ConviteProvas({ grupos, feitos, andamentos }: { grupos: [string, IndiceProva[]][]; feitos: SimuladoFeito[]; andamentos: SimuladoAndamento[] }) {
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [sobre, setSobre] = useState(false);
  const [foco, setFoco] = useState(false);
  const [mexeu, setMexeu] = useState(false);
  const [escolhas, setEscolhas] = useState<Record<string, ParteEnem>>({});
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  const cadernos = useRef<Record<string, HTMLUListElement | null>>({});
  const [recemAberto, setRecemAberto] = useState<{ escola: string; foco: number } | null>(null);
  const n = grupos.length;
  useEffect(() => {
    const menosMovimento = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const toque = !!window.matchMedia?.('(hover: none)').matches;
    if (!rodizioAtivo({ n, sobre, foco, mexeu, toque, menosMovimento })) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), TROCA_CONVITE_MS);
    return () => window.clearInterval(t);
  }, [n, sobre, foco, mexeu]);
  // "ver todas" some ao ser usado: o foco vai para a primeira prova que apareceu, para o teclado e o leitor de tela
  // continuarem dali
  useEffect(() => {
    if (!recemAberto) return;
    cadernos.current[recemAberto.escola]?.querySelectorAll<HTMLElement>('a')[recemAberto.foco]?.focus();
    setRecemAberto(null);
  }, [recemAberto]);
  const atual = Math.min(i, n - 1);
  const catAtual = provaPorId(grupos[atual][1][0].catalogoId);
  return (
    <section className={'sm3-convite' + (n > 3 ? ' muitas' : '')} aria-label={n > 1 ? 'Suas próximas provas' : 'Sua próxima prova'} aria-roledescription={n > 1 ? 'carrossel' : undefined}
      style={{ '--sm3-n': n > 1 ? n : 0 } as CSSProperties}
      onMouseEnter={() => setSobre(true)} onMouseLeave={() => setSobre(false)} onPointerDown={() => setMexeu(true)} onKeyDown={() => setMexeu(true)}
      onFocus={() => setFoco(true)} onBlur={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) setFoco(false); }}>
      <div className="sm2-lado">
        {n > 1 && <span className="sm2-pontos" role="group" aria-label="Escolher a prova">
          {grupos.map(([g], k) => <button key={g} type="button" aria-label={g} aria-pressed={k === atual} onClick={() => { setI(k); setMexeu(true); }} />)}
        </span>}
        {catAtual && <Link className="sm2-sobre" to={`/provas/${catAtual.id}`} aria-label={`Sobre a prova ${grupos[atual][0]}`} title="Sobre a prova"><Icone nome="direita" tam={18} /></Link>}
      </div>
      {/* todas as provas ocupam o mesmo lugar e só a da vez aparece: o quadro tem sempre a altura da maior e não pula */}
      <div className="sm3-pilha">
        {grupos.map(([escola, l], k) => {
          const c = montaConvite(l, feitos, andamentos);
          if (!c) return null;
          const vez = k === atual;
          const tab = vez ? undefined : -1;
          const parte = c.parte ? escolhas[escola] || c.parte : null;
          const acao = acaoDaParte(c.ed, parte, c.sit, andamentos);
          const rotulo = rotuloDoBotao(acao, parte);
          const endereco = (id: string, pt: ParteEnem | null) => `/simulados/prova/${encodeURIComponent(id)}${pt ? `?parte=${pt}` : ''}`;
          // continuar retoma direto o simulado parado, como a lista "Em andamento" (sem passar pela tela de configuração)
          const parado = acao === 'continuar' ? andamentos.find((s) => s.sid === sidDaParte(c.ed, parte)) : undefined;
          const nota = notaDoBotao(acao, c.ed);
          const total = c.caderno.length;
          const { linhas, escondidas, inicio } = linhasDoCaderno(c, !!abertos[escola]);
          return (
            <div key={escola} className={'sm3-vez' + (vez ? ' on' : '')} aria-hidden={!vez}>
              <div className="sm3-a">
                {/* o nome dito ao leitor de tela é o título da prova ("Unesp 2026/2"); na tela, ano e romano ficam colados */}
                <h2 aria-label={c.ed.titulo}>{escola} <span>{c.ed.ano}</span>{c.romano && <small>{c.romano}</small>}</h2>
                <p className="sm3-porque num">{fraseDoConvite(c)}</p>
                {parte ? (
                  <fieldset className="sm3-partes">
                    <legend className="sr">Qual parte?</legend>
                    {ORDEM_PARTES.map((pt) => {
                      const info = PARTES_ENEM[pt];
                      return (
                        <label key={pt} className={'sm3-parte' + (pt === parte ? ' sel' : '')}>
                          <input type="radio" className="sr" name={'sm3-parte-' + c.ed.id} tabIndex={tab} checked={pt === parte}
                            onChange={() => { setEscolhas((x) => ({ ...x, [escola]: pt })); setMexeu(true); }} />
                          <b>{pt === 'inteira' ? info.nome : info.dia}</b>
                          <span>{pt === 'inteira' ? info.dia : info.nome}</span>
                          {/* questões e tempo: numa linha quando cabe; em quadro estreito, uma embaixo da outra (nunca partido no meio) */}
                          <small className="num"><span>{plural(questoesDaParte(c.ed, pt), 'questão', 'questões')}</span><span>{info.tempo}</span></small>
                        </label>
                      );
                    })}
                  </fieldset>
                ) : (
                  // prova sem dias: um quadro só, sem escolha, com a fase (é ela que o I, II... do título resume) e o
                  // tempo que o simulado vai dar de verdade (regra em tempoTotalDaProva: a duração oficial com a prova completa,
                  // senão questões no ar x tempo oficial por questão)
                  <div className="sm3-partes">
                    <p className="sm3-parte fixa">
                      <b>{c.ed.fase.trim() || 'Prova inteira'}</b>
                      <small className="num"><span>{plural(c.ed.questoes, 'questão', 'questões')}</span><span>{horasMinutos(tempoDaProva(c.ed).seg)}</span></small>
                    </p>
                  </div>
                )}
                <div className="sm3-ir">
                  {parado
                    ? <button type="button" className="sm3-comecar" tabIndex={tab} onClick={() => { atualiza((x) => retomaSimulado(x, chaveAndamento(parado))); nav('/simulado/agora'); }}>{rotulo} <Icone nome="seta" tam={20} /></button>
                    : <Link className="sm3-comecar" to={endereco(c.ed.id, parte)} tabIndex={tab}>{rotulo} <Icone nome="seta" tam={20} /></Link>}
                  <p className="sm3-nota">{nota[0]}<br />{nota[1]}</p>
                </div>
              </div>
              <div className="sm3-b">
                <div className="sm3-b-cab"><b>{escola === 'ENEM' ? 'Provas do ENEM' : 'Provas anteriores'}</b><span className="num">{c.feitas} de {total} {total === 1 ? 'feita' : 'feitas'}</span></div>
                <Barra valor={c.feitas / total} rotulo={`${c.feitas} de ${plural(total, 'prova feita', 'provas feitas')}`} />
                <ul className="sm3-anos" ref={(el) => { cadernos.current[escola] = el; }}>
                  {linhas.map((x) => {
                    const m = marcaDoCaderno(x, c);
                    // a prova do convite abre na parte escolhida ao lado; as outras, na parte em andamento ou no dia que falta
                    const pt = x.ed.id === c.ed.id ? parte : parteDoCaderno(x, andamentos);
                    return (
                      <li key={x.ed.id}>
                        <Link tabIndex={tab} to={endereco(x.ed.id, pt)}
                          className={'sm3-ano' + (m.certo ? ' feito' : '') + (x.ed.id === c.ed.id ? ' agora' : '')} title={x.ed.titulo}>
                          <b className="num">{x.ed.ano}{x.romano && <i>{x.romano}</i>}</b>
                          <small className="num">{m.certo && <Icone nome="check" tam={13} />}{m.texto}</small>
                          <span className="sr">{`: ${x.ed.titulo}, ${m.fala}`}</span>
                        </Link>
                      </li>
                    );
                  })}
                  {escondidas > 0 && (
                    <li>
                      <button type="button" className="sm3-ano sm3-mais" tabIndex={tab} aria-label={`Ver todas as ${total} provas`}
                        onClick={() => { setAbertos((x) => ({ ...x, [escola]: true })); setRecemAberto({ escola, foco: inicio ? 0 : linhas.length }); setMexeu(true); }}>
                        <b className="num">+{escondidas}</b><small>ver todas</small>
                      </button>
                    </li>
                  )}
                </ul>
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
  const larga = useTelaLarga();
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
  // tela larga (convite, dono 03/12/2026): quem ainda não escolheu prova-alvo recebe o convite do ENEM, a prova de
  // todo mundo (como o Início), e o ENEM sai da grade de baixo para não aparecer duas vezes
  const doConvite = gruposDoConvite(destaque, eds);
  const enemPadrao = larga && doConvite.enemPadrao;
  const convites = doConvite.grupos;
  const semAlvo = (gs: typeof ordemGrupos) => gs.filter(([, l]) => !alvo.has(l[0].catalogoId) && !(enemPadrao && l[0].catalogoId === 'enem'));
  const todosGrupos = () => { const g = new Map<string, IndiceProva[]>(); for (const ed of eds) { const l = g.get(ed.escola) || []; l.push(ed); g.set(ed.escola, l); }
    for (const l of g.values()) l.sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase)); return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])); };
  // região sem outras provas: a grade mostra as de todas as regiões, para nunca ficar vazia
  const grade = termos.length ? ordemGrupos : (semAlvo(ordemGrupos).length ? semAlvo(ordemGrupos) : semAlvo(todosGrupos()));

  // o número da aba é o de provas que a aba mostra (antes contava só as da região, 6, com 75 faculdades na tela;
  // auditoria de 07/12/2026): as do quadro de cima (sem busca) mais as da grade
  const somaEds = (gs: [string, IndiceProva[]][]) => gs.reduce((a, [, l]) => a + l.length, 0);
  const nProvas = somaEds(grade) + (termos.length ? 0 : somaEds(larga ? convites : destaque));
  // a prova parada que o convite já oferece para continuar não se repete na faixa
  const edConvite = larga && convites.length ? montaConvite(convites[0][1], feitos, andamento)?.ed : null;
  const voltar = andamento.filter((x) => !(edConvite && (x.sid === 'prova:' + edConvite.id || x.sid.startsWith('prova:' + edConvite.id + ':'))));
  return (
    <div className={'conteudo' + (larga ? ' sm3' : '')}>
      {/* sem título nem frase de apoio na tela (dono, 03/12/2026: "o título não precisa estar ali"); o menu já diz onde
          o aluno está. O h1 fica só para leitores de tela */}
      <h1 className="sr">Simulados</h1>

      <div className="abas sm2-abas" role="group" aria-label="Seções dos simulados">
        <button aria-pressed={aba === 'prova'} onClick={() => setQs({}, { replace: true })}>Provas <small>{nProvas}</small></button>
        <button aria-pressed={aba === 'conteudo'} onClick={() => setQs({ aba: 'conteudo' }, { replace: true })}>Por conteúdo</button>
        <button aria-pressed={aba === 'historico'} onClick={() => setQs({ aba: 'historico' }, { replace: true })}>Histórico <small>{feitos.length}</small></button>
      </div>

      {aba === 'prova' && (
        <>
          {/* as provas do aluno primeiro; a busca vem abaixo delas (dono, 03/12/2026) */}
          {/* tela larga: o convite (próxima prova, partes, botão e caderno) e o atalho para o simulado curto; até
              700px, o quadro de antes, sem mudança */}
          {larga
            ? convites.length > 0 && <ConviteProvas grupos={convites} feitos={feitos} andamentos={andamento} />
            : destaque.length > 0 && <DestaqueProvas grupos={destaque} feitos={feitos} />}
          {voltar.length > 0 && <VoltaAndamento s={voltar[0]} mais={voltar.length - 1} />}
          {larga && eds.length > 0 && (
            <div className="sm3-curto" data-gt-livre="">
              <Icone nome="cronometro" tam={22} />
              <p><b>Pouco tempo hoje?</b> Monte um simulado de {QTDS_CONTEUDO[0]} a {QTDS_CONTEUDO[QTDS_CONTEUDO.length - 1]} questões, só com os conteúdos que você escolher.</p>
              <Link className="btn sec" to="/simulados?aba=conteudo">Montar por conteúdo</Link>
            </div>
          )}
          {eds.length > 0 && (
            <div className="sm2-topo">
              {larga && <h2>{tituloDaGrade(termos.length > 0, grade)}</h2>}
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
            <>{grade.length > 0 && <GradeColunas min={larga ? 300 : 430} max={larga ? 4 : 99} gap={larga ? 14 : 16}>
              {grade.map(([escola, l]) => {
                const cat = provaPorId(l[0].catalogoId);
                const minha = false;
                return (
                  <section key={escola} className={'sm2-card' + (minha ? ' minha' : '')} aria-label={escola}>
                    <div className="sm2-cab">
                      <div className="sm2-nome">{larga ? <h3>{escola}</h3> : <h2>{escola}</h2>}{cat && cat.instituicao !== escola && <small>{cat.instituicao}</small>}</div>
                      {minha && <span className="sm2-selo">sua prova</span>}
                      {cat && <Link className="sm2-sobre" to={`/provas/${cat.id}`} aria-label={`Sobre a prova ${escola}`} title="Sobre a prova"><Icone nome="direita" tam={18} /></Link>}
                    </div>
                    <div className="sm2-anos" role="list">
                      {comRomanos(l).map(({ ed, romano }) => {
                        // feito: a prova inteira ou um dos dias do ENEM (regra em logica/simuladoConvite)
                        const sit = situacaoDaProva(ed, feitos);
                        const feito = sit.estado === 'nova' ? null : sit;
                        // em tela larga, a duração é a mesma que o convite mostra (até 700px o texto fica como era)
                        const det = larga ? `${plural(ed.questoes, 'questão', 'questões')} · ${duracaoDaProva(ed)}`
                          : `${plural(ed.questoes, 'questão', 'questões')}${ed.duracao_horas ? ` · ${String(ed.duracao_horas).replace('.', ',')} h` : ''}`;
                        return (
                          <span key={ed.id} role="listitem" className="sm2-li"><a href={`#/simulados/prova/${encodeURIComponent(ed.id)}`} className={'sm2-ano' + (feito ? ' feito' : '')}
                            title={feito ? `${ed.titulo} · feito: ${feito.acertos} de ${feito.total}` : `${ed.titulo} · ${det}`}>
                            <b className="num">{ed.ano}</b>{romano && <small>{romano}</small>}
                            {feito && feito.pct !== null && <i className="num">{feito.pct}%</i>}
                      <span className="sr">{`: ${ed.titulo}, ${det}${feito ? `, feito: ${feito.acertos} de ${feito.total}` : ''}`}</span>
                          </a></span>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </GradeColunas>}
              {!grade.length && <div className="sm2-grade"><div className="vazio pb-vazio"><h3>Nenhuma prova encontrada</h3><p>Tente outro nome ou outro ano.</p></div></div>}
            </>
          )}
          {!eds.length && (
            <div className="vazio" style={{ paddingTop: 12 }}>
              <h3>Não foi possível carregar as provas</h3>
              <p>Verifique sua conexão e recarregue a página.</p>
            </div>
          )}
          {/* "Em preparação" saiu (dono, 03/12/2026: "esta info não precisa"); fica só o link para todas as faculdades */}
          <p className="sm2-pe">
            <span />
            <Link to="/provas">Todas as {CATALOGO.length} faculdades</Link>
          </p>
        </>
      )}

      {aba === 'conteudo' && <EscolhaConteudo />}


      {aba === 'historico' && (
        feitos.length ? (
          <div className="bloco">
            {feitos.map((f) => (
              <Link key={f.ts} to={`/simulado/resultado/${f.ts}`} className="linha-lista sim-hist">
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
                  <label className="sm2-tema-marca"><input type="checkbox" checked={todos} ref={(el) => { if (el) el.indeterminate = marcados > 0 && !todos; }} aria-label={`Marcar o tema ${mod.nome}`}
                    onChange={() => setSel((x) => { const y = new Set(x); subs.forEach((s) => (todos ? y.delete(s.id) : y.add(s.id))); return y; })} /></label>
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
