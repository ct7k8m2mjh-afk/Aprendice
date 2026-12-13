import { useEffect, useMemo, useRef, useState } from 'react';
import type { Completar, Flashcard, MateriaId } from '../dados/tipos';
import { confereCompletar, criaCorretor, type Correcao, type Veredito } from '../logica/correcao';
import { corrigeComIA } from '../logica/ia';
import { agendaDe, quandoVolta } from '../logica/revisao';
import { pegaEstado } from '../estado/loja';
import { atualizaMateria, useMateriaEstado } from '../estado/loja';
import { urlFlashImg, EH_PREVIA } from '../dados/conteudo';
import { Icone } from './Icone';
import { comFracoes, MateriaDoTexto } from './Fracao';
import { Protecao } from './Protecao';

export type Nota = 'a' | 'q' | 'e';

const corretores = new Map<string, ReturnType<typeof criaCorretor>>();
export function corretorDe(m: MateriaId, cartoes: Flashcard[]) {
  let c = corretores.get(m);
  if (!c) { c = criaCorretor(cartoes); corretores.set(m, c); }
  return c;
}

const TIPO: Record<string, string> = { conceito: 'Conceito', formula: 'Fórmula', identificar: 'Como identificar', comparar: 'Comparação', processo: 'Processo', exemplo: 'Exemplo', imagem: 'Com imagem' };

const HESITA_TXT = 'As ideias essenciais estão aí, mas você escreveu com dúvida. Por isso a sugestão é Quase: confirme se sabia mesmo.';
const HESITA = /\b(acho|talvez|chutei|chute|esqueci|n[aã]o (lembro|sei|tenho certeza))\b/i;
function cap1(x: string) { const t = String(x).trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
/** fonte do cartão (regra do dono: material de estudo sempre com fonte; protótipo, fonteCartao) */
function linkFonte(f?: string) {
  const mu = String(f || '').match(/https?:\/\/[^\s·]+/); if (!mu) return null;
  return { url: mu[0], dom: mu[0].replace(/^https?:\/\/(www\.)?/, '').split('/')[0] };
}

/** título do veredito do flashcard (protótipo: Certo, Quase, Ainda não; "Parece certo" quando a resposta tem dúvida) */
function titVer(v: Veredito, hesita: boolean) { return v === 'certo' ? (hesita ? 'Parece certo' : 'Certo') : v === 'quase' ? 'Quase' : 'Ainda não'; }

function rotuloVer(v: Veredito) { return v === 'certo' ? 'Parece certo' : v === 'quase' ? 'Quase' : 'Não bateu'; }

export function Gosto({ m, id, tipo, mod }: { m: MateriaId; id: string; tipo?: string; mod?: string }) {
  const s = useMateriaEstado(m);
  const g = s.flg[id]?.g;
  const vota = (v: 1 | -1) => atualizaMateria(m, (x) => ({ ...x, flg: { ...x.flg, [id]: { g: v, tipo, mod, ts: Date.now() } } }));
  return (
    <div className="gosto">
      <span>Curtiu este cartão?</span>
      <button className="chip" aria-pressed={g === 1} onClick={() => vota(1)}>Sim</button>
      <button className="chip" aria-pressed={g === -1} onClick={() => vota(-1)}>Não</button>
      <small className="fraco">{g === -1 ? 'Ele sai das próximas sessões.' : g === 1 ? 'Anotado.' : '“Não” tira o cartão das próximas sessões.'}</small>
    </div>
  );
}

export function BotoesNota({ aoNotar, sugestao, rec, foca }: { aoNotar: (n: Nota) => void; sugestao?: Nota | null; rec?: Parameters<typeof quandoVolta>[0]; foca?: boolean }) {
  // teclas 1, 2 e 3 só levam o foco ao botão (Errei, Quase, Acertei); quem confirma é o aluno, com Enter ou clique.
  // Antes a tecla já gravava a nota e pulava o cartão sem o aluno escolher (dono, 01/12).
  const grupo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      // campo já corrigido fica só de leitura: aí 1, 2 e 3 valem (antes o foco preso no campo travava o teclado; revisão 02/12)
      const editavel = (alvo?.tagName === 'INPUT' || alvo?.tagName === 'TEXTAREA') && !(alvo as HTMLInputElement).readOnly;
      if (editavel || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = ({ '1': 'e', '2': 'q', '3': 'a' } as Record<string, Nota>)[e.key];
      if (!n) return;
      e.preventDefault();
      grupo.current?.querySelector<HTMLButtonElement>(`.nota.n-${n}`)?.focus();
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  // depois da correção o foco vai ao botão sugerido: Enter confirma, Tab troca (o campo some e o foco não cai no começo da página)
  useEffect(() => {
    if (!foca || !grupo.current) return;
    const g = grupo.current;
    (g.querySelector<HTMLButtonElement>('.nota.sugerida') || g.querySelector<HTMLButtonElement>('.nota'))?.focus({ preventScroll: true });
    // se os botões ficaram abaixo da dobra, sobe a tela o bastante para eles aparecerem, sem esconder o veredito atrás da barra
    const ver = g.closest('.flashcard')?.querySelector('.fc-veredito');
    const falta = g.getBoundingClientRect().bottom + 24 - innerHeight;
    if (falta > 0 && ver) {
      const max = ver.getBoundingClientRect().top - 132;
      scrollBy({ top: Math.max(0, Math.min(falta, max)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }, [foca]);
  return (
    <div className="notas" role="group" aria-label="Como foi" ref={grupo}>
      <span className="fraco notas-pq">Como foi? Você decide.<small>Teclas 1, 2 e 3 escolhem · Enter confirma</small></span>
      {([['e', 'Errei', 1], ['q', 'Quase', 2], ['a', 'Acertei', 3]] as [Nota, string, number][]).map(([n, t, k]) => (
        <button key={n} className={'nota n-' + n + (sugestao === n ? ' sugerida' : '')} onClick={() => aoNotar(n)}>
          {sugestao === n && <i className="nota-sug">sugerido</i>}<b>{t}</b><small>{quandoVolta(rec, n, Date.now(), agendaDe(pegaEstado()))}</small><kbd>{k}</kbd>
        </button>
      ))}
    </div>
  );
}


type PropsFlash = Parameters<typeof FlashcardCartao>[0];
/** Flashcard com proteção: uma falha de desenho num cartão não derruba a sessão inteira (dados.md, item 1). */
export function FlashcardView(p: PropsFlash) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir este cartão."><FlashcardCartao {...p} /></Protecao></MateriaDoTexto.Provider>;
}
export function CompletarView(p: Parameters<typeof CompletarCartao>[0]) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir esta frase."><CompletarCartao {...p} /></Protecao></MateriaDoTexto.Provider>;
}

/** Flashcard: pergunta curta no estilo das discursivas; o aluno escreve, o app corrige (local ou IA simulada) e ele confirma. */
function FlashcardCartao({ m, c, todos, aoNotar, usarIA = true, tema, conteudo }: { m: MateriaId; c: Flashcard; todos: Flashcard[]; aoNotar: (n: Nota, origem: string) => void; usarIA?: boolean;
  /** nome do tema e do conteúdo do cartão: faixa no topo do cartão (sistema do protótipo) */ tema?: string; conteudo?: string }) {
  const s = useMateriaEstado(m);
  const corrige = useMemo(() => corretorDe(m, todos), [m, todos]);
  const [resp, setResp] = useState('');
  const [fase, setFase] = useState<'pergunta' | 'corrigindo' | 'verso'>('pergunta');
  const [cor, setCor] = useState<Correcao | null>(null);
  const [origem, setOrigem] = useState('local');
  const inp = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { setResp(''); setFase('pergunta'); setCor(null); setTimeout(() => inp.current?.focus(), 30); }, [c.id]);

  const corrigir = async (naoSei = false) => {
    if (!naoSei && !resp.trim()) { inp.current?.focus(); return; }
    if (naoSei) { setCor(null); setOrigem('nao-sei'); setFase('verso'); return; }
    if (usarIA) {
      setFase('corrigindo');
      const r = await corrigeComIA(c, resp, corrige);
      setCor(r); setOrigem(r.origem);
    } else { setCor(corrige(c, resp)); setOrigem('local'); }
    setFase('verso');
  };
  // resposta com dúvida ("acho que…") não recebe Acertei sugerido: acerto no chute conta como não sabido (Método, pilar 3; protótipo)
  const hesita = !!cor && cor.veredito === 'certo' && HESITA.test(resp);
  const sug: Nota | null = cor ? (cor.veredito === 'certo' ? (hesita ? 'q' : 'a') : cor.veredito === 'quase' ? 'q' : 'e') : origem === 'nao-sei' ? 'e' : null;
  const img = c.img ? (EH_PREVIA ? null : urlFlashImg(m, c.img)) : null;

  return (
    <article className="flashcard folha">
      {tema ? (
        <div className="fc-faixa">
          <i className="ponto-sub" aria-hidden />
          <span className="fc-faixa-nm"><b>{tema}</b>{conteudo && <span>{conteudo}</span>}</span>
          <span className="fc-faixa-tg">
            <span className="etq">{TIPO[c.tipo || (c.img ? 'imagem' : '')] || 'Flashcard'}</span>
            {!s.flash[c.id]?.hist?.length && <span className="etq cor">Novo</span>}
          </span>
        </div>
      ) : <div className="fc-topo"><span className="etq cor">{TIPO[c.tipo || (c.img ? 'imagem' : '')] || 'Flashcard'}</span></div>}
      {img && <img className="fc-img" src={img} alt="" />}
      <h2 className="fc-frente">{comFracoes(c.frente)}</h2>
      {fase !== 'verso' && <><label className="fc-lab" htmlFor={'fc-' + c.id}><Icone nome="caneta" tam={17} /> Escreva a resposta com suas palavras</label>
      <textarea id={'fc-' + c.id} ref={inp} className="fc-resp" rows={3} value={resp} readOnly={fase !== 'pergunta'} placeholder="Escreva aqui o que você lembra"
        onChange={(e) => setResp(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (fase === 'pergunta') corrigir(); } }} /></>}
      {fase === 'pergunta' && (
        <div className="fc-acoes fc-acoes-ini">
          <button className="btn fc-corr" onClick={() => corrigir()}><Icone nome="check" /> Corrigir</button>
          <button className="btn sec" onClick={() => corrigir(true)}>Não sei: ver a resposta</button>
          <span className="fc-tecla fraco">Enter corrige · Shift + Enter pula linha</span>
        </div>
      )}
      <p className="sr" aria-live="polite">{fase === 'verso' ? (cor ? `${titVer(cor.veredito, hesita)}. ${hesita ? HESITA_TXT : cor.comentario}` : 'Resposta-modelo aberta.') : ''}</p>
      {fase === 'corrigindo' && <p className="fc-corrigindo fraco" role="status"><span className="giro-p" /> Corrigindo…</p>}
      {fase === 'verso' && (() => {
        const v: Veredito | 'nao' = cor ? cor.veredito : 'nao';
        const tit = v === 'nao' ? 'Resposta' : titVer(v, hesita);
        const ic = v === 'certo' ? 'check' : v === 'quase' ? 'alvo' : v === 'nao' ? 'olho' : 'fechar';
        const com = v === 'nao' ? 'Sem problema: leia a resposta-modelo com calma. Este cartão volta ainda hoje, para você tentar de novo.'
          : hesita ? HESITA_TXT : cor!.comentario;
        const fonte = linkFonte(c.fonte);
        return (
        <div className="fc-verso">
          <div className={'fc-veredito fc-ver v-' + v}>
            <p className="fc-ver-cab"><Icone nome={ic as never} tam={28} /><b>{tit}</b>{v !== 'nao' && <small>Correção automática: confira você</small>}</p>
            <p className="fc-ver-com">{com}</p>
            {cor && cor.faltou.length > 0 && cor.veredito !== 'certo' && <p className="fc-ver-falta"><b>O que faltou:</b> {cor.faltou.map((x, k) => <span key={k}>{k ? ' · ' : ''}{comFracoes(cap1(x))}</span>)}</p>}
          </div>
          <div className={'fc-cmp' + (resp.trim() ? '' : ' so')}>
            {resp.trim() && <div className="fc-sua"><span>Sua resposta</span><p>{resp.trim()}</p></div>}
            <div className="fc-modelo"><span>Resposta-modelo</span><p>{comFracoes(c.verso)}</p></div>
          </div>
          {c.erro_comum && v !== 'certo' && <p className="fc-cuid"><b>Cuidado</b>{comFracoes(c.erro_comum)}</p>}
          {(fonte || c.credito) && (
            <p className="fc-fonte"><Icone nome="livro" tam={16} /><span>{fonte ? <>Fonte: <a href={fonte.url} target="_blank" rel="noopener noreferrer">{fonte.dom}<span className="sr"> (abre em outra aba)</span></a></> : null}{fonte && c.credito ? ' · ' : ''}{c.credito ? `Imagem: ${c.credito}` : ''}</span></p>
          )}
          <Gosto m={m} id={c.id} tipo={c.tipo || (c.img ? 'imagem' : 'conceito')} mod={c.mod} />
          <BotoesNota aoNotar={(n) => aoNotar(n, origem)} sugestao={sug} rec={s.flash[c.id]} foca />
        </div>
        );
      })()}
    </article>
  );
}

/** Frase para completar: uma lacuna, conferida localmente. */
function CompletarCartao({ m, c, aoNotar }: { m: MateriaId; c: Completar; aoNotar: (n: Nota, origem: string) => void }) {
  const s = useMateriaEstado(m);
  const [resp, setResp] = useState('');
  const [ver, setVer] = useState<Veredito | null>(null);
  const [naoSei, setNaoSei] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { setResp(''); setVer(null); setNaoSei(false); setTimeout(() => inp.current?.focus(), 30); }, [c.id]);
  const [a, b] = c.frase.split('___');
  const larg = Math.max(6, Math.min(26, c.resp.length + 3));
  const corrigir = (ns = false) => {
    if (!ns && !resp.trim()) { inp.current?.focus(); return; }
    setNaoSei(ns); setVer(ns ? 'errado' : confereCompletar(c, resp));
  };
  return (
    <article className="flashcard folha completar">
      <div className="fc-topo"><span className="etq cor">Complete a frase</span></div>
      <p className="cz-frase">
        {comFracoes(a)}
        <input ref={inp} className={'cz-in' + (ver ? (ver === 'certo' ? ' ok' : ver === 'quase' ? ' qs' : ' er') : '')} style={{ width: `${larg}ch` }}
          value={resp} readOnly={!!ver} onChange={(e) => setResp(e.target.value)} aria-label="Palavra que falta"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!ver) corrigir(); } }} />
        {b !== undefined && comFracoes(b)}
      </p>
      {!ver && (
        <div className="fc-acoes">
          <button className="btn sec" onClick={() => corrigir(true)}>Não sei: ver a resposta</button>
          <button className="btn" onClick={() => corrigir()}>Corrigir</button>
        </div>
      )}
      {ver && (
        <div className="fc-verso">
          <div className={'fc-veredito v-' + ver}>
            <b>{naoSei ? 'Resposta' : rotuloVer(ver)}</b>
            <p>A palavra é <b>{c.resp}</b>{(() => { const outras = (c.aceita || []).filter((x) => x.trim().toLowerCase() !== c.resp.trim().toLowerCase()); return outras.length ? ` (também vale: ${outras.join(', ')})` : ''; })()}.</p>
          </div>
          <Gosto m={m} id={c.id} tipo="completar" mod={c.mod} />
          <BotoesNota aoNotar={(n) => aoNotar(n, naoSei ? 'nao-sei' : 'local')} sugestao={ver === 'certo' ? 'a' : ver === 'quase' ? 'q' : 'e'} rec={s.flash[c.id]} />
        </div>
      )}
    </article>
  );
}
