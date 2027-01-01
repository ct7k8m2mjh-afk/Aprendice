import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as KeyboardEventReact } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { saiDaConta } from '../estado/conta';
import { baixaProgresso } from '../estado/copia';
import { atualiza, useEstado } from '../estado/loja';
import { pegaConta, sair, useConta, type Sincronia } from '../estado/sessao';
import { semana } from '../logica/estatisticas';
import { andamentoMeta, diasDeEstudo, estadoDaConta, limpaNome, pedeConfirmacaoAoSair, textoRitmo } from '../logica/perfil';
import { DiasEstudo, ULTIMO_DIA } from './DiasEstudo';
import { Icone } from './Icone';

/**
 * Meu perfil no topo (dono, 12/12/2026: "vamos tirar esta aba de meu perfil e colocar ela em um pequeno quadrado que
 * aparecerá se o usuário clicar em cima do nome de usuário dele"; "use apenas informações sobre o perfil pessoal").
 * O nome do aluno, com uma seta, abre um painel pequeno logo abaixo, ligado ao nome por uma ponta. De cima para baixo:
 * - o nome e o e-mail, em leitura; o lápis abre a edição do nome (Salvar ou Enter grava; Cancelar ou Esc desfaz);
 * - onde o progresso fica guardado (neste navegador, com "Baixar uma cópia", ou na conta, com o estado do envio);
 * - a meta de questões por semana: quantas desde segunda, a barra, as opções e os dias de estudo (gravam no clique) e o ritmo por dia;
 * - Configurações e Sair da conta (na conta, pede confirmação se ainda há progresso que não subiu).
 * O e-mail não se edita aqui: no modo local ele é a chave da conta guardada no aparelho (estado/conta.ts).
 * Fecha com Esc, clique fora, foco saindo, troca de tela e novo clique no nome. Fechar nunca grava; um nome em edição
 * fica guardado (só em memória) e volta ao reabrir. Provas-alvo e datas ficam no Início; excluir a conta, em Configurações.
 */
export function MenuPerfil() {
  const e = useEstado();
  const p = e.perfil;
  const loc = useLocation();
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState<string | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => { setAberto(false); }, [loc.pathname]);
  useEffect(() => {
    if (!aberto) return;
    const fora = (ev: PointerEvent) => { if (!raiz.current?.contains(ev.target as Node)) setAberto(false); };
    // Esc em camadas: a confirmação de sair e a edição do nome consomem o próprio Esc (stopPropagation no painel)
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); setAberto(false); botao.current?.focus(); } };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);
  // a largura do grupo da direita (Dia/Noite + este botão) vai para o topo, que reserva o mesmo espaço dos dois lados
  // e mantém a busca no centro com qualquer nome (estilo/app.css, --topo-dir)
  const tem = !!p;
  useLayoutEffect(() => {
    const grupo = raiz.current?.parentElement;
    const topo = grupo?.closest<HTMLElement>('.topo');
    if (!grupo || !topo || !botao.current || typeof ResizeObserver === 'undefined') return;
    const mede = () => {
      let ini = Infinity, fim = -Infinity;
      for (const f of Array.from(grupo.children) as HTMLElement[]) {
        if (!f.offsetWidth) continue;
        const r = f.getBoundingClientRect();
        ini = Math.min(ini, r.left); fim = Math.max(fim, r.right);
      }
      if (fim > ini) topo.style.setProperty('--topo-dir', Math.ceil(fim - ini) + 'px');
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(botao.current);
    return () => { ro.disconnect(); topo.style.removeProperty('--topo-dir'); };
  }, [tem]);
  if (!p) return null;
  const nome = limpaNome(p.nome || '') || 'Estudante';
  const primeiro = nome.split(' ')[0];

  return (
    <div className="mpf" ref={raiz} onBlur={(ev) => { if (ev.relatedTarget && !raiz.current?.contains(ev.relatedTarget as Node)) setAberto(false); }}>
      <button ref={botao} type="button" className="perfil-chip" aria-haspopup="dialog" aria-expanded={aberto} aria-controls="mpf-painel"
        title={nome} onClick={() => setAberto(!aberto)}>
        <span className="avatar" aria-hidden>{nome.trim().charAt(0).toUpperCase()}</span>
        <span className="nome">{primeiro}</span><span className="sr">, meu perfil</span>
        <Icone nome="baixo" tam={16} className="mpf-seta" />
      </button>
      {aberto && <Painel aoFechar={() => setAberto(false)} rascunho={rascunho} setRascunho={setRascunho} />}
    </div>
  );
}

const METAS = [70, 100, 150, 200, 300];

/** Liga por 2 s (retornos "Salvo", "Cópia baixada", o certo no lápis). */
function useAviso(): [boolean, () => void] {
  const [ligado, setLigado] = useState(0);
  useEffect(() => {
    if (!ligado) return;
    const t = setTimeout(() => setLigado(0), 2000);
    return () => clearTimeout(t);
  }, [ligado]);
  return [ligado > 0, () => setLigado((n) => n + 1)];
}

function useOnline(): boolean {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const muda = () => setOnline(navigator.onLine !== false);
    window.addEventListener('online', muda);
    window.addEventListener('offline', muda);
    return () => { window.removeEventListener('online', muda); window.removeEventListener('offline', muda); };
  }, []);
  return online;
}

/** Verdadeiro quando o envio à conta passa de 3 s (antes disso a faixa continua em "salvo", sem piscar). */
function useEnviandoDemorado(sinc: Sincronia): boolean {
  const [demorado, setDemorado] = useState(false);
  useEffect(() => {
    setDemorado(false);
    if (sinc !== 'enviando') return;
    const t = setTimeout(() => setDemorado(true), 3000);
    return () => clearTimeout(t);
  }, [sinc]);
  return demorado;
}

function Painel({ aoFechar, rascunho, setRascunho }: { aoFechar: () => void; rascunho: string | null; setRascunho: (s: string | null) => void }) {
  const e = useEstado();
  const p = e.perfil!;
  const nav = useNavigate();
  const conta = useConta();
  const online = useOnline();
  const demorado = useEnviandoDemorado(conta.sinc);
  const est = estadoDaConta(conta, online, demorado);
  const nome = limpaNome(p.nome || '') || 'Estudante';
  const email = conta.fase === 'local' ? p.email : conta.email || p.email;
  const meta = p.meta || 150, dias = diasDeEstudo(p);
  const and = andamentoMeta(semana(e).semana, meta, new Date().getDay() === 1);

  const editando = rascunho !== null;
  const [erro, setErro] = useState(false);
  const [nomeOk, avisaNome] = useAviso();
  const [copiado, avisaCopia] = useAviso();
  const [metaOk, avisaMeta] = useAviso();
  const [viva, setViva] = useState('');
  const [recusou, setRecusou] = useState(false);   // tentou desligar o último dia: a frase do ritmo dá lugar ao aviso
  const [confirma, setConfirma] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const editar = useRef<HTMLButtonElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const sairBtn = useRef<HTMLButtonElement>(null);
  const ficar = useRef<HTMLButtonElement>(null);
  const ops = useRef<(HTMLButtonElement | null)[]>([]);
  const selecionaTudo = useRef(false);
  const focoNoLapis = useRef(false);
  const focoNoSair = useRef(false);

  // ao abrir, o foco vai ao primeiro controle: o campo (se havia um nome em edição) ou o lápis
  useEffect(() => { (rascunho !== null ? campo.current : editar.current)?.focus(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // entrar e sair da edição leva o foco junto
  useEffect(() => {
    if (editando && selecionaTudo.current) { selecionaTudo.current = false; campo.current?.focus(); campo.current?.select(); }
    if (!editando && focoNoLapis.current) { focoNoLapis.current = false; editar.current?.focus(); }
  }, [editando]);
  useEffect(() => {
    if (confirma) ficar.current?.focus();
    else if (focoNoSair.current) { focoNoSair.current = false; sairBtn.current?.focus(); }
  }, [confirma]);
  // a frase da faixa é anunciada quando muda com o painel aberto
  const textoEst = est?.texto || '';
  const ultimoEst = useRef(textoEst);
  useEffect(() => { if (textoEst !== ultimoEst.current) { ultimoEst.current = textoEst; if (textoEst) setViva(textoEst); } }, [textoEst]);

  const abreEdicao = () => { selecionaTudo.current = true; setErro(false); setRascunho(nome); };
  const fechaEdicao = () => { focoNoLapis.current = true; setErro(false); setRascunho(null); };
  const salvaNome = () => {
    const n = limpaNome(rascunho || '');
    if (!n) { setErro(true); campo.current?.focus(); return; }
    if (n !== p.nome) {
      atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, nome: n } } : x));
      avisaNome();
      setViva('Nome salvo');
    }
    fechaEdicao();
  };
  const teclaCampo = (ev: KeyboardEventReact<HTMLInputElement>) => {
    if (ev.key === 'Enter') { ev.preventDefault(); salvaNome(); }
    else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaEdicao(); }
  };

  const baixa = () => {
    if (copiado) return;
    baixaProgresso();
    avisaCopia();
    setViva('Cópia do progresso baixada');
  };

  const mudaMeta = (n: number) => {
    setRecusou(false);
    if (n === meta) return;
    atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, meta: n } } : x));
    avisaMeta();
    setViva(`Meta salva: ${n} questões por semana`);
  };
  const mudaDias = (d: number[]) => {
    atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, dias: { d, em: Math.max(Date.now(), (x.perfil.dias?.em || 0) + 1) } } } : x));   // sempre depois da escolha anterior, mesmo com o relógio de outro aparelho adiantado
    setRecusou(false);
    avisaMeta();
    setViva(`Dias salvos. ${textoRitmo(meta, d.length)}`);
  };
  const teclaMeta = (ev: KeyboardEventReact<HTMLDivElement>) => {
    const i = Math.max(0, METAS.indexOf(meta));
    const k = ev.key;
    let j = -1;
    if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i + METAS.length - 1) % METAS.length;
    else if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % METAS.length;
    else if (k === 'Home') j = 0;
    else if (k === 'End') j = METAS.length - 1;
    if (j < 0) return;
    ev.preventDefault();
    mudaMeta(METAS[j]);
    ops.current[j]?.focus();
  };

  const saiDeVez = () => {
    if (pegaConta().fase === 'local') { atualiza(saiDaConta); nav('/boas-vindas'); return; }
    setConfirma(false);
    setSaindo(true);
    void sair().then(() => nav('/boas-vindas'));
  };
  const pedeSair = () => {
    if (saindo) return;
    if (pedeConfirmacaoAoSair(conta, demorado)) setConfirma(true);
    else saiDeVez();
  };
  const fechaConfirma = () => { focoNoSair.current = true; setConfirma(false); };

  return (
    <div id="mpf-painel" className="mpf-painel" role="dialog" aria-labelledby="mpf-tit">
      <div className="mpf-corpo">
        <section className="mpf-id">
          {!editando ? (
            <div className="mpf-id-cab">
              <div>
                <h2 id="mpf-tit" className="mpf-nome">{nome}</h2>
                {(email || conta.papel === 'admin') && (
                  <p className="mpf-email">
                    {email && <span>{email}</span>}
                    {conta.papel === 'admin' && <span className="etq">Admin<span className="sr">: você vê o conteúdo oculto para alunos, marcado com etiqueta</span></span>}
                  </p>
                )}
              </div>
              <button ref={editar} type="button" className="btn-ic mpf-editar" aria-label="Editar nome" title="Editar nome" onClick={abreEdicao}>
                {nomeOk ? <Icone nome="check" tam={18} className="mpf-ok" /> : <Icone nome="caneta" tam={18} />}
              </button>
            </div>
          ) : (
            <div className="mpf-edicao">
              <h2 id="mpf-tit" className="sr">{nome}</h2>
              <div className="campo">
                <label htmlFor="mpf-nome">Seu nome</label>
                <input ref={campo} id="mpf-nome" value={rascunho} maxLength={80} autoComplete="name" enterKeyHint="done"
                  aria-invalid={erro || undefined} aria-describedby={erro ? 'mpf-nome-erro' : undefined}
                  onChange={(ev) => { setRascunho(ev.target.value); if (erro) setErro(false); }} onKeyDown={teclaCampo} />
                {erro && <small id="mpf-nome-erro" className="mpf-erro">Escreva seu nome.</small>}
              </div>
              <div className="mpf-nome-bts">
                <button type="button" className="btn fantasma peq" onClick={fechaEdicao}>Cancelar</button>
                <button type="button" className="btn peq" onClick={salvaNome}>Salvar</button>
              </div>
            </div>
          )}

          {est && (
            <div className="mpf-estado" data-aviso={est.aviso || undefined}>
              <Icone nome={est.icone} tam={18} className={'mpf-estado-ic ' + est.tipo} />
              <p>{est.texto}</p>
              {est.acao === 'baixar' && (
                <button type="button" className={'mpf-estado-acao' + (copiado ? ' feito' : '')} aria-disabled={copiado || undefined} onClick={baixa}>
                  {copiado ? <><Icone nome="check" tam={15} /> Cópia baixada</> : 'Baixar uma cópia'}
                </button>
              )}
            </div>
          )}
        </section>

        <section className="mpf-meta">
          <div className="mpf-meta-cab">
            <span id="mpf-meta-tit" className="mpf-rot">Meta de questões por semana</span>
            <span className="mpf-salvo">{metaOk && <><Icone nome="check" tam={15} /> Salvo</>}</span>
          </div>
          <div className="mpf-and">
            <span className="num"><b>{and.feitas.toLocaleString('pt-BR')}</b> de {meta.toLocaleString('pt-BR')} {and.sufixo}</span>
            {and.batida
              ? <span className="mpf-batida"><Icone nome="check" tam={15} /> Meta batida</span>
              : <span className="mpf-falta num">faltam {and.falta.toLocaleString('pt-BR')}</span>}
          </div>
          <div className={'mpf-barra' + (and.batida ? ' batida' : '')} aria-hidden="true"><i style={{ width: `${and.fracao * 100}%` }} /></div>
          <div className="mpf-meta-ops" role="radiogroup" aria-labelledby="mpf-meta-tit" aria-describedby="mpf-meta-ritmo" onKeyDown={teclaMeta}>
            {METAS.map((n, i) => (
              <button key={n} ref={(el) => { ops.current[i] = el; }} type="button" className="chip num" role="radio" aria-checked={meta === n}
                aria-label={`${n} questões por semana`} tabIndex={meta === n || (!METAS.includes(meta) && i === 0) ? 0 : -1} onClick={() => mudaMeta(n)}>{n}</button>
            ))}
          </div>
          <span id="mpf-dias-tit" className="mpf-rot mpf-dias-rot">Dias de estudo</span>
          <DiasEstudo dias={dias} aoMudar={mudaDias} aoRecusar={() => { setRecusou(true); setViva(ULTIMO_DIA); }} rotulo="mpf-dias-tit" />
          <p id="mpf-meta-ritmo" className={'mpf-ritmo' + (recusou ? ' aviso' : '')}>{recusou ? ULTIMO_DIA : textoRitmo(meta, dias.length)}</p>
        </section>

        <section className="mpf-acoes">
          <Link to="/config" className="linha-lista" onClick={aoFechar}><Icone nome="config" tam={20} /><span className="tit">Configurações</span><Icone nome="direita" className="mpf-chev" /></Link>
          {!confirma ? (
            <button ref={sairBtn} type="button" className="linha-lista mpf-sair" disabled={saindo} onClick={pedeSair}>
              <Icone nome="sair" tam={20} /><span className="tit">{saindo ? 'Saindo…' : 'Sair da conta'}</span>
            </button>
          ) : (
            <div className="mpf-sair-conf" role="group" aria-labelledby="mpf-sair-txt"
              onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaConfirma(); } }}>
              <p id="mpf-sair-txt">Parte do progresso ainda não chegou à sua conta. Ele fica guardado neste navegador e sobe quando você entrar de novo aqui.</p>
              <div className="mpf-nome-bts">
                <button ref={ficar} type="button" className="btn sec peq" onClick={fechaConfirma}>Ficar</button>
                <button type="button" className="btn fantasma peq" onClick={saiDeVez}>Sair mesmo assim</button>
              </div>
            </div>
          )}
        </section>
        <p className="sr" role="status" aria-live="polite">{viva}</p>
      </div>
    </div>
  );
}
