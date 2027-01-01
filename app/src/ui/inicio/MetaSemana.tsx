/**
 * Meta da semana no Início (Aaron, rodadas 15 a 19 da proposta; no site em 24/12/2026): quantas questões o aluno fez
 * nesta semana (segunda a domingo), quanto falta para a meta e o ritmo por dia. A meta é a do perfil (a mesma das
 * boas-vindas e das Configurações) e troca ali mesmo: 50, 100, 150, 200 ou outro número de 1 a 999.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { atualiza } from '../../estado/loja';
import type { Estado } from '../../estado/tipos';
import { semana } from '../../logica/estatisticas';
import { ritmoDaMeta } from '../../logica/inicio';
import { diasDeEstudo } from '../../logica/perfil';
import { IcLapis, useAoVer, useSobe } from './pecas';

const OPCOES = [50, 100, 150, 200];
const CURTO = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const LONGO = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
/** altura cheia da coluna: 30 questões num dia (ou o maior dia da semana, se passar disso) */
const TETO_DIA = 30;

function juntaE(l: string[]): string { return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`; }

export function MetaSemana({ e }: { e: Estado }) {
  const agora = Date.now();
  const meta = e.perfil?.meta || 0;
  const s = semana(e, agora);
  const dow = (new Date(agora).getDay() + 6) % 7;          // segunda = 0
  const [mudando, setMudando] = useState(false);
  const [outro, setOutro] = useState('');
  const [aviso, setAviso] = useState('');
  const escolha = mudando || !meta;
  const [ref, visto] = useAoVer<HTMLElement>(0.4);
  const feitas = useSobe(s.semana, visto && !escolha);
  const sec = useRef<HTMLElement | null>(null);
  const foco = useRef<string | null>(null);
  useEffect(() => {
    if (!foco.current) return;
    const alvo = foco.current; foco.current = null;
    sec.current?.querySelector<HTMLElement>(alvo)?.focus({ preventScroll: true });
  });
  const define = (n: number) => {
    atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, meta: n } } : x));
    setMudando(false); setOutro(''); setAviso(`Meta de ${n} questões por semana.`);
    foco.current = '.mt17-muda';
  };
  const nOutro = /^\d{1,3}$/.test(outro) ? Number(outro) : 0;
  const dias = diasDeEstudo(e.perfil), r = ritmoDaMeta(meta, s.semana, dow, dias);
  const ultimo = dias[dias.length - 1], todos = dias.length === 7;   // quem não estuda todos os dias lê "por dia de estudo", sem "até": de segunda a sexta podem ser só 2 dias
  const teto = Math.max(TETO_DIA, ...s.dias);
  const rotulo = `${juntaE(s.dias.slice(0, dow + 1).map((n, i) => `${i === dow ? 'hoje' : LONGO[i]} ${n}`))} ${s.dias.slice(0, dow + 1).length === 1 && s.dias[dow] === 1 ? 'questão' : 'questões'}, de uma meta de ${meta} na semana.`;
  return (
    <section className={'m15' + (visto ? ' vivo' : '')} aria-labelledby="bm15-t" data-bloco="meta15" data-estado17={escolha ? 'escolha' : 'meta'} ref={(el) => { sec.current = el; (ref as React.MutableRefObject<HTMLElement | null>).current = el; }}>
      <h2 className="tt mp-tit" id="bm15-t">Meta <span className="t2">da semana</span></h2>
      {escolha ? (<>
        <p className="mt17-p" id="mt17-p">Quantas questões por semana?</p>
        <div className="mt17-ops" role="group" aria-labelledby="mt17-p">
          {OPCOES.map((n) => <button key={n} type="button" className="mt17-op" data-n={n} aria-pressed={n === meta} onClick={() => define(n)}>{n}</button>)}
        </div>
        <form className="mt19-outro" noValidate onSubmit={(ev) => { ev.preventDefault(); if (nOutro >= 1) define(nOutro); }}>
          <label className="so-leitor" htmlFor="mt19-campo">Outro número de questões por semana, de 1 a 999</label>
          <input className="mt19-campo" id="mt19-campo" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} autoComplete="off" placeholder="Outro (até 999)"
            value={outro} onChange={(ev) => setOutro(ev.target.value.replace(/\D/g, '').slice(0, 3))} />
          <button type="submit" className="mt19-ok" disabled={nOutro < 1}>Definir</button>
        </form>
        {meta
          ? <button type="button" className="mt17-fio mt17-cancela" onClick={() => { setMudando(false); setOutro(''); foco.current = '.mt17-muda'; }}>Cancelar</button>
          : <p className="mt17-nota">Dá para mudar quando quiser.</p>}
      </>) : (<>
        <button type="button" className="mt17-fio mt17-muda" aria-label="Mudar a meta da semana"
          onClick={() => { setMudando(true); setAviso(''); foco.current = OPCOES.includes(meta) ? '.mt17-op[aria-pressed="true"]' : '#mt19-campo'; }}><IcLapis />Mudar</button>
        <p className="mp-total"><b>{feitas.toLocaleString('pt-BR')}</b><span>de {meta.toLocaleString('pt-BR')} questões</span></p>
        <div className="mp-barra" aria-hidden="true"><i style={{ '--w': `${Math.min(100, Math.round((s.semana / meta) * 100))}%` } as CSSProperties} /></div>
        <p className="m15-frase">
          {r.falta === 0 ? 'Meta da semana batida.'
            : !r.diasRestantes ? <>{r.falta === 1 ? 'Falta' : 'Faltam'} <b>{r.falta}</b> para a meta.</>
            : r.diasRestantes === 1 ? <>{r.falta === 1 ? 'Falta' : 'Faltam'} <b>{r.falta}</b> para fechar a meta {ultimo === dow ? 'hoje' : `${ultimo < 5 ? 'na' : 'no'} ${LONGO[ultimo]}`}.</>
            : s.semana === 0 ? <>Dá uns <b>{r.porDia} por dia</b>{!todos ? ' de estudo' : r.diasRestantes < 7 ? ' até domingo' : ''}.</>
            : <>{r.falta === 1 ? 'Falta' : 'Faltam'} <b>{r.falta}</b>: uns <b>{r.porDia} por dia</b>{todos ? ' até domingo' : ' de estudo'}.</>}
        </p>
        <div className="m15-dias" role="img" aria-label={rotulo}>
          {s.dias.map((n, i) => (
            <div key={i} className={'m15-d' + (i === dow ? ' hoje' : i > dow ? ' falta' : n ? '' : ' antes17')} style={{ '--k': i } as CSSProperties}>
              <b>{i > dow || !n ? '' : n}</b><span className="m15-col"><i style={{ '--h': `${i > dow ? 0 : Math.round((n / teto) * 100)}%` } as CSSProperties} /></span><small>{i === dow ? 'hoje' : CURTO[i]}</small>
            </div>
          ))}
        </div>
      </>)}
      <p className="so-leitor" role="status">{aviso}</p>
    </section>
  );
}
