/**
 * Cartão da prova, no alto do Início (Aaron, rodadas 17 a 25 da proposta; no site em 24/12/2026).
 * Abas de pasta com as provas do aluno, unidas ao ingresso da prova aberta: os anos das provas anteriores (um clique
 * leva direto ao simulado), a data da prova (informada ali mesmo) e, no pé da parte verde, o site de inscrição.
 * Sem nenhuma prova escolhida, o cartão pergunta "Onde você quer passar?", com busca e as mais procuradas.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { CATALOGO } from '../../dados/provas';
import { DATAS_PROVA, type StatusData } from '../../dados/datasProvas';
import { inscricaoDe } from '../../dados/inscricaoProvas';
import type { IndiceProva } from '../../dados/provasCompletas';
import { atualiza, pegaEstado } from '../../estado/loja';
import type { Estado } from '../../estado/tipos';
import { diaDaData, diasEntre, iniDia } from '../../logica/revisao';
import { EscolhaProvas } from '../../telas/EscolhaProvas';
import { AnosDaProva } from '../AnosDaProva';
import { salvaDataProva } from '../DataProvaNoLugar';
import { EscritaSimulado } from '../EscritaSimulado';
import { Icone } from '../Icone';
import { nomeProva } from '../revisao/AgendaRevisao';
import { IcFora } from './pecas';

/* ---------- nomes ---------- */
const MASCULINAS = new Set(['enem', 'einstein', 'ita', 'ime', 'mackenzie', 'cederj']);
/** "para a Unesp", "para o ENEM"; nome com mais de uma palavra ("Unificado FGV") vira "para a prova Unificado FGV". */
export function paraAProva(id: string | null): string {
  if (!id) return 'para a sua prova';
  const nome = nomeProva(id);
  if (/\s/.test(nome) && !MASCULINAS.has(id)) return `para a prova ${nome}`;
  return `para ${MASCULINAS.has(id) ? 'o' : 'a'} ${nome}`;
}
const daProva = (id: string) => paraAProva(id).replace(/^para /, 'd').replace(/^do /, 'do ').replace(/^da /, 'da ');

const UF: Record<string, string> = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
  MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
  RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo',
  SE: 'Sergipe', TO: 'Tocantins',
};
const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

interface ProvaBusca { id: string; nome: string; onde: string; mais: string }
/** As provas do catálogo para a busca: o nome, a cidade e o estado (só um quando têm o mesmo nome) e outras palavras que acham a prova. */
function provasParaBusca(): ProvaBusca[] {
  return CATALOGO.map((p) => {
    const estado = p.uf ? UF[p.uf] || p.uf : '';
    const onde = p.id === 'enem' ? 'Todo o Brasil' : p.cidade && estado && p.cidade !== estado ? `${p.cidade}, ${estado}` : p.cidade || estado;
    return { id: p.id, nome: nomeProva(p.id), onde, mais: [p.instituicao, p.sigla, p.prova, p.banca].filter(Boolean).join(' ') };
  });
}
/** Busca de prova: primeiro o nome que começa pelo que foi digitado, depois a cidade que começa, depois o resto; até 5. */
export function buscaProvas(texto: string, provas: ProvaBusca[], max = 5): ProvaBusca[] {
  const t = semAcento(texto);
  if (!t) return [];
  const peso = (p: ProvaBusca) => (semAcento(p.nome).startsWith(t) ? 0 : semAcento(p.onde).startsWith(t) ? 1 : 2);
  return provas.filter((p) => semAcento(`${p.nome} ${p.onde} ${p.mais}`).includes(t)).map((p, i) => [peso(p), i, p] as const)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]).slice(0, max);
}
/**
 * As mais procuradas, com o nome curto da proposta. Só entram provas com simulado pronto no site: no lugar de UFRGS,
 * UFMG e UnB (sem simulado, ou fora do catálogo), a UFPR, a UFU e a Uerj.
 */
const RAPIDAS: [string, string][] = [['enem', 'ENEM'], ['fuvest', 'Fuvest'], ['unesp', 'Unesp'], ['unicamp', 'Unicamp'], ['ufpr', 'UFPR'], ['ufu', 'UFU'], ['uerj', 'Uerj']];

/* ---------- a prova aberta ---------- */
const CHAVE_ABA = 'aprendice.inicio.aba';
/** A aba aberta sobrevive ao Voltar do navegador (fica guardada nesta aba do navegador). null: nenhuma prova escolhida. */
export function useProvaAberta(alvos: string[]): [string | null, (id: string) => void] {
  const [aberta, setAbertaJa] = useState<string>(() => { try { return sessionStorage.getItem(CHAVE_ABA) || alvos[0] || ''; } catch { return alvos[0] || ''; } });
  const setAberta = (p: string) => { setAbertaJa(p); try { sessionStorage.setItem(CHAVE_ABA, p); } catch { /* sem armazenamento */ } };
  return [alvos.includes(aberta) ? aberta : alvos[0] || null, setAberta];
}

/* ---------- a data da prova ---------- */
const DATA_LONGA = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const dataLonga = (dia: number) => DATA_LONGA.format(dia).replace(/^1 de /, '1º de ');
function iso(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

/** Data da prova para o cartão: a do aluno (perfil) vale acima da tabela; só datas de hoje em diante. */
export function dataDaProva(id: string, e: Estado, agora: number): { dia: number; status: StatusData | 'sua'; rotulo: string } | null {
  const hoje = iniDia(agora);
  const doAluno = diaDaData(e.perfil?.datasProva?.[id]);
  if (doAluno != null && doAluno >= hoje) return { dia: doAluno, status: 'sua', rotulo: dataLonga(doAluno) };
  const tab = DATAS_PROVA[id];
  const d = tab ? diaDaData(tab.dia) : null;
  if (tab && d != null && d >= hoje) return { dia: d, status: tab.status, rotulo: tab.status === 'oficial' ? dataLonga(d) : tab.rotulo };
  return null;
}

function DataDaProva({ id, e, comInscricao, children }: { id: string; e: Estado; comInscricao: boolean; children?: React.ReactNode }) {
  const agora = Date.now();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const voltaFoco = useRef(false);
  const data = dataDaProva(id, e, agora);
  const dias = data ? diasEntre(agora, data.dia) : null;
  const emSemanas = dias != null && dias > 21;
  const n = dias == null ? 0 : emSemanas ? Math.round(dias / 7) : dias;
  const hoje = new Date(iniDia(agora));
  const teto = new Date(hoje); teto.setFullYear(teto.getFullYear() + 5);
  useEffect(() => {
    if (editando) campo.current?.focus();
    else if (voltaFoco.current) { voltaFoco.current = false; botao.current?.focus(); }
  }, [editando]);
  const fecha = () => { voltaFoco.current = true; setErro(''); setEditando(false); };
  const salva = (ev: React.FormEvent) => {
    ev.preventDefault();
    const v = campo.current?.value || '';
    const dia = diaDaData(v);
    // "Salvar" nunca fica mudo: sem data, ou com data fora do intervalo, o cartão diz o que falta
    if (!v || dia == null) { setErro('Escolha a data da prova.'); campo.current?.focus(); return; }
    if (dia < hoje.getTime()) { setErro('Escolha uma data de hoje em diante.'); campo.current?.focus(); return; }
    if (dia > teto.getTime()) { setErro('Escolha uma data nos próximos 5 anos.'); campo.current?.focus(); return; }
    salvaDataProva(id, v);
    fecha();
  };
  const selo = data ? (data.status === 'sua' ? 'sua data' : data.status === 'oficial' ? 'data oficial' : 'data prevista') : '';
  return (
    <div className={'in2-ing-b pz-canhoto' + (comInscricao ? ' com-ins20' : '') + (data ? ' com-data' : '') + (editando ? ' editando' : '')}>
      <div className="pz-data">
        {!editando ? (<>
          <span className="pz-data-k">Data da prova</span>
          <b className={'pz-data-v' + (data && dias !== 0 ? ' num' : '')}>{!data ? 'a definir' : dias === 0 ? 'é hoje' : n}</b>
          {data && <small className="pz-data-s">{dias === 0 ? '' : `${emSemanas ? 'semanas' : n === 1 ? 'dia' : 'dias'} para a prova, `}{data.status === 'prevista' ? `prevista para ${data.rotulo}` : `em ${data.rotulo}`}</small>}
          {data && <span className="pz-selo">{selo}</span>}
          <button ref={botao} type="button" className="pz-tecla pz-tecla-p" onClick={() => setEditando(true)}
            aria-label={`${data?.status === 'sua' ? 'Trocar' : 'Informar'} a data da prova ${nomeProva(id)}`}>{data?.status === 'sua' ? 'Trocar a data' : 'Informar a data'}</button>
        </>) : (
          <form className="pz-data-form" noValidate onSubmit={salva} onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); fecha(); } }}>
            <label htmlFor="pz-data-campo">Data da prova</label>
            <input ref={campo} type="date" id="pz-data-campo" required min={iso(hoje)} max={iso(teto)} defaultValue={e.perfil?.datasProva?.[id] || ''}
              aria-invalid={erro ? true : undefined} aria-describedby={erro ? 'pz-data-erro' : undefined} onInput={() => erro && setErro('')} />
            {erro && <small className="pz-data-erro" id="pz-data-erro" role="alert">{erro}</small>}
            <span><button type="submit" className="pz-tecla pz-tecla-p">Salvar</button><button type="button" className="pz-data-cancela" onClick={fecha}>Cancelar</button></span>
          </form>
        )}
      </div>
      {children}
    </div>
  );
}

/* ---------- janela das provas (o "+") ---------- */
/** Janela (não ocupa a tela inteira) para o aluno marcar as provas que vai fazer; cada marca já vale no perfil. */
function JanelaProvas({ e, aoFechar }: { e: Estado; aoFechar: () => void }) {
  const valor = e.perfil?.provasAlvo || [];
  const muda = (v: string[]) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, provasAlvo: v } } : x));
  // fechar (Esc, X ou clique fora) com nenhuma prova marcada devolve as provas de quando a janela abriu,
  // como o "Pronto", que fica bloqueado sem prova (revisão funcional de 15/12/2026)
  const inicial = useRef(valor);
  const fecha = useRef(aoFechar);
  fecha.current = () => {
    if (!(pegaEstado().perfil?.provasAlvo || []).length && inicial.current.length) muda(inicial.current);
    aoFechar();
  };
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') fecha.current(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  // vai para o fim da página: dentro do Início, os blocos de cima cobririam a janela
  return createPortal(
    <div className="veu" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) fecha.current(); }}>
      <div className="janela in2-janela" role="dialog" aria-modal="true" aria-labelledby="in2-jan-tit">
        <div className="cab">
          <h2 id="in2-jan-tit">Provas que você vai fazer</h2>
          <button className="btn-ic" onClick={() => fecha.current()} aria-label="Fechar"><Icone nome="fechar" /></button>
        </div>
        <div className="corpo"><EscolhaProvas valor={valor} aoMudar={muda} /></div>
        <div className="in2-jan-pe"><button type="button" className="btn" onClick={aoFechar} disabled={!valor.length}>Pronto</button></div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- sem prova: "Onde você quer passar?" ---------- */
function PerguntaProva({ aoEscolher }: { aoEscolher: (id: string, peloTeclado: boolean) => void }) {
  const provas = useMemo(provasParaBusca, []);
  const [texto, setTexto] = useState('');
  const [aberta, setAberta] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const campo = useRef<HTMLInputElement>(null);
  const uid = useId();
  const achados = useMemo(() => buscaProvas(texto, provas), [texto, provas]);
  const temTexto = !!semAcento(texto);
  const lista = aberta && temTexto && achados.length > 0;
  const nada = aberta && temTexto && !achados.length;
  const muda = (v: string) => { setTexto(v); setAberta(true); setAtivo(buscaProvas(v, provas).length ? 0 : -1); };
  const tecla = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (!lista) { setAberta(true); setAtivo(achados.length ? 0 : -1); return; }
      setAtivo((ativo + (ev.key === 'ArrowDown' ? 1 : achados.length - 1)) % achados.length);
    } else if (ev.key === 'Enter') {
      if (lista && achados[ativo]) { ev.preventDefault(); aoEscolher(achados[ativo].id, true); }
    } else if (ev.key === 'Escape') {
      if (lista || nada) { ev.stopPropagation(); setAberta(false); } else if (texto) { setTexto(''); }
    }
  };
  return (
    <div className="sp17 sp18">
      <p className="sp18-t" role="heading" aria-level={1} id="sp17-t">Onde você quer passar?</p>
      <div className="sp18-busca">
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="M13.5 13.5 18 18" /></svg>
        <input ref={campo} id="sp18-campo" type="text" role="combobox" aria-expanded={lista} aria-controls="sp18-lista" aria-autocomplete="list"
          aria-activedescendant={lista && ativo >= 0 ? `${uid}o${ativo}` : undefined}
          aria-label="Busque a prova ou a universidade" placeholder="Busque a prova ou a universidade" autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search"
          value={texto} onChange={(ev) => muda(ev.target.value)} onFocus={() => { if (texto) setAberta(true); }} onKeyDown={tecla}
          onBlur={() => window.setTimeout(() => { if (document.activeElement !== campo.current) setAberta(false); }, 160)} />
        {texto && <button type="button" className="sp18-limpa" aria-label="Limpar a busca" onClick={() => { setTexto(''); setAberta(false); campo.current?.focus({ preventScroll: true }); }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>}
        {/* tocar numa prova da lista não tira o foco do campo antes do clique */}
        <ul className="sp18-lista" id="sp18-lista" role="listbox" aria-label="Provas encontradas" hidden={!lista} onPointerDown={(ev) => ev.preventDefault()}>
          {lista && achados.map((p, i) => (
            <li key={p.id} role="option" id={`${uid}o${i}`} aria-selected={i === ativo} onPointerMove={() => { if (i !== ativo) setAtivo(i); }} onClick={() => aoEscolher(p.id, false)}>
              <b>{p.nome}</b><span>{p.onde}</span>
            </li>
          ))}
        </ul>
        {/* sem resultado a lista fecha e a frase aparece no lugar dela (uma lista sem opções confunde o leitor de tela) */}
        {nada && <p className="sp18-nada">Não achamos essa prova. Tente o nome da universidade ou da cidade.</p>}
      </div>
      <p className="so-leitor" role="status">{!temTexto || !aberta ? '' : achados.length ? `${achados.length} ${achados.length === 1 ? 'prova encontrada' : 'provas encontradas'}.` : 'Nenhuma prova encontrada.'}</p>
      <div className="sp17-lista" role="group" aria-label="Provas mais procuradas">
        {RAPIDAS.map(([id, nome]) => <button key={id} type="button" onClick={(ev) => aoEscolher(id, ev.detail === 0)}>{nome}</button>)}
      </div>
    </div>
  );
}

/* ---------- o cartão ---------- */
export function CartaoProva({ e, id, alvos, aoAbrir, indice }: {
  e: Estado; id: string | null; alvos: string[]; aoAbrir: (id: string) => void; indice: IndiceProva[] | null;
}) {
  const [janela, setJanela] = useState(false);
  const focaAnos = useRef(false);
  const pasta = useRef<HTMLDivElement>(null);
  // o foco só segue para os anos quando a escolha veio do teclado; no clique, um contorno no ano mais novo pareceria ano já escolhido
  useEffect(() => {
    if (!id || !focaAnos.current) return;
    focaAnos.current = false;
    pasta.current?.querySelector<HTMLElement>('.in2-anos2-ano, .in2-acoes a')?.focus({ preventScroll: true });
  }, [id, indice]);

  if (!id) {
    const escolhe = (p: string, peloTeclado: boolean) => {
      focaAnos.current = peloTeclado;
      atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, provasAlvo: [p] } } : x));
      aoAbrir(p);
    };
    return (
      <div className="in2-pasta sem-prova17" ref={pasta}>
        <section id="in2-ingresso" className="in2-ingresso" aria-labelledby="sp17-t">
          <div className="in2-ing-a"><PerguntaProva aoEscolher={escolhe} /></div>
          <div className="in2-ing-b pz-canhoto">
            <p className="sp17-c"><span className="nq19">A prova manda</span> <span className="nq19">no seu estudo.</span></p>
          </div>
        </section>
      </div>
    );
  }

  const nome = nomeProva(id);
  // anos de provas anteriores desta prova; cada um leva direto ao simulado daquele ano
  const edicoes = (indice || []).filter((x) => x.catalogoId === id);
  const inscricao = inscricaoDe(id);
  // setas trocam de aba e levam o foco junto (padrão de abas do WAI-ARIA)
  const teclaAba = (ev: React.KeyboardEvent) => {
    const k = alvos.indexOf(id);
    const novo = ev.key === 'ArrowRight' ? (k + 1) % alvos.length : ev.key === 'ArrowLeft' ? (k - 1 + alvos.length) % alvos.length
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? alvos.length - 1 : null;
    if (novo == null) return;
    ev.preventDefault();
    aoAbrir(alvos[novo]);
    requestAnimationFrame(() => document.getElementById(`in2-aba-${alvos[novo]}`)?.focus());
  };
  return (
    <div className="in2-pasta" ref={pasta}>
      {/* abas de verdade para o leitor de tela e o teclado (setas, Home, End); o "+" fica fora da lista de abas */}
      <div className="in2-abas">
        <div className="in2-abas-l" role="tablist" aria-label="Suas provas" onKeyDown={teclaAba}>
          {alvos.map((p) => (
            <button key={p} id={`in2-aba-${p}`} type="button" role="tab" aria-selected={p === id} aria-controls="in2-ingresso" tabIndex={p === id ? 0 : -1}
              className={'in2-aba' + (p === id ? ' on' : '')} onClick={() => aoAbrir(p)}>{nomeProva(p)}</button>
          ))}
        </div>
        <button type="button" className="in2-aba mais" aria-label="Adicionar ou trocar provas" aria-haspopup="dialog" onClick={() => setJanela(true)}>+</button>
      </div>
      {janela && <JanelaProvas e={e} aoFechar={() => setJanela(false)} />}
      <section id="in2-ingresso" className="in2-ingresso" role="tabpanel" aria-labelledby={`in2-aba-${id}`}>
        <div className="in2-ing-a">
          <span className="in2-olho">Sua prova</span>
          <h1>{nome}</h1>
          {edicoes.length > 0 ? (<>
            {/* chamada escrita à mão, que se escreve ao abrir (dono, 03/12/2026: "texto animado e diferente") */}
            <p className="in2-chamada"><span className="in2-escrita"><span className="sr">Faça um simulado</span><EscritaSimulado /></span><svg className="in2-seta" viewBox="0 0 66 56" aria-hidden><path d="M4 8 C 30 2, 52 12, 50 44" /><path d="M40 36 L 50 46 L 58 34" /></svg></p>
            <AnosDaProva key={id} catalogoId={id} nome={nome} edicoes={edicoes} rotulo={`Provas anteriores ${daProva(id)}, por ano`} />
          </>) : indice ? (
            <div className="in2-acoes"><Link to={`/provas/${id}`} className="in2-btn p">Ver a prova</Link><Link to="/simulados" className="in2-btn s">Simulado</Link></div>
          ) : null}
        </div>
        <DataDaProva key={id} id={id} e={e} comInscricao={!!inscricao}>
          {inscricao && (
            <a className="ins20" target="_blank" rel="noopener noreferrer" href={inscricao.url}>
              <b><i>{inscricao.por ? `Inscrição ${inscricao.por}` : 'Inscrição'}</i><IcFora /></b>
              <span>{inscricao.site}</span>
              <i className="ins20-sr">({nome}, abre em outra aba)</i>
            </a>
          )}
        </DataDaProva>
      </section>
    </div>
  );
}
