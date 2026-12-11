/**
 * Filtro de região onde o aluno pratica (pedido do dono, 09/11/2026). Chips "Minha região · Todas as regiões · <cada
 * região>" e, logo abaixo, a frase com a região das provas dele e o "Trocar", que abre o seletor da região das minhas
 * provas. O filtro escolhido vale para o site inteiro (pref.filtroRegiao): Escada, tema, treinos e revisão.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { cap } from './comum';
import { Icone } from './Icone';
import { CATALOGO } from '../dados/provas';
import { atualiza, useEstado } from '../estado/loja';
import {
  REGIOES_PRATICA, deFiltro, descreveFiltro, ehFiltro, minhasRegioes, regioesDasProvas, regioesDoFiltro, nomeRegiao,
  type FiltroRegiao, type Filtrado, type RegiaoId,
} from '../logica/regiao';
import type { Estado } from '../estado/tipos';

export interface Regiao {
  filtro: FiltroRegiao;
  minhas: RegiaoId[];
  /** regiões que passam no filtro (null: todas) */
  conj: Set<RegiaoId> | null;
  /** a região do aluno vem das provas-alvo (não foi escolhida à mão) */
  automatica: boolean;
}

export function regiaoDoEstado(e: Pick<Estado, 'pref' | 'perfil'>): Regiao {
  const filtro = ehFiltro(e.pref.filtroRegiao) ? e.pref.filtroRegiao : 'minha';
  const minhas = minhasRegioes(e.pref, e.perfil?.provasAlvo || [], CATALOGO);
  return { filtro, minhas, conj: regioesDoFiltro(filtro, minhas), automatica: !(e.pref.regioes && e.pref.regioes.length) };
}

export function useRegiao(): Regiao {
  const e = useEstado();
  return useMemo(() => regiaoDoEstado(e), [e.pref, e.perfil]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function defineFiltroRegiao(f: FiltroRegiao) {
  atualiza((x) => ({ ...x, pref: { ...x.pref, filtroRegiao: f } }));
}

/** Região das minhas provas escolhida à mão; null volta ao automático (pelas provas-alvo). */
export function defineMinhasRegioes(l: RegiaoId[] | null) {
  atualiza((x) => ({ ...x, pref: { ...x.pref, regioes: l && l.length ? l : null, filtroRegiao: 'minha' } }));
}

/** Os chips do filtro + a frase da região do aluno com o seletor. aoMudar: além de gravar (ex.: refazer a rodada). */
export function FiltroRegiaoChips({ aoMudar, compacto }: { aoMudar?: (f: FiltroRegiao) => void; compacto?: boolean }) {
  const r = useRegiao();
  const [abrir, setAbrir] = useState(false);
  const muda = (f: FiltroRegiao) => { if (f === r.filtro) return; defineFiltroRegiao(f); aoMudar?.(f); };
  return (
    <div className={'fr-regiao' + (compacto ? ' compacto' : '')}>
      <div className="chips fr-chips" role="group" aria-label="Questões de qual região">
        <button className="chip" aria-pressed={r.filtro === 'minha'} onClick={() => muda('minha')}>Minha região</button>
        <button className="chip" aria-pressed={r.filtro === 'todas'} onClick={() => muda('todas')}>Todas as regiões</button>
        {REGIOES_PRATICA.map((x) => (
          <button key={x.id} className="chip" aria-pressed={r.filtro === x.id} onClick={() => muda(x.id)}>{x.curto}</button>
        ))}
      </div>
      <p className="fr-frase">
        <span>{r.minhas.length
          ? <>Minha região: <b>{descreveFiltro('minha', r.minhas)}</b>{r.automatica ? ', pelas suas provas-alvo' : ''}.</>
          : <>Escolha suas provas-alvo ou sua região para praticar com questões das provas que você vai prestar.</>}</span>
        <button className="link-sec fr-trocar" aria-expanded={abrir} onClick={() => setAbrir(!abrir)}>{abrir ? 'Fechar' : 'Trocar'}</button>
      </p>
      {abrir && <SeletorMinhaRegiao aoMudou={() => aoMudar?.('minha')} />}
    </div>
  );
}

/** Seletor da "região das minhas provas": automático (pelas provas-alvo) ou as regiões marcadas à mão. */
export function SeletorMinhaRegiao({ aoMudou, semTitulo }: { aoMudou?: () => void; semTitulo?: boolean }) {
  const e = useEstado();
  const r = useRegiao();
  const auto = regioesDasProvas(e.perfil?.provasAlvo || [], CATALOGO);
  const marcadas = new Set(r.automatica ? [] : r.minhas);
  const alterna = (id: RegiaoId) => {
    const n = new Set(marcadas);
    n.has(id) ? n.delete(id) : n.add(id);
    defineMinhasRegioes(REGIOES_PRATICA.map((x) => x.id).filter((x) => n.has(x)));
    aoMudou?.();
  };
  return (
    <div className="fr-seletor" role="group" aria-label="Região das minhas provas">
      {!semTitulo && <p className="fr-seletor-tit">Onde você vai prestar a prova?</p>}
      <div className="chips">
        <button className="chip" aria-pressed={r.automatica} onClick={() => { defineMinhasRegioes(null); aoMudou?.(); }}>
          Pelas provas-alvo{auto.length ? ` (${auto.map((x) => nomeRegiao(x)).join(', ')})` : ''}
        </button>
        {REGIOES_PRATICA.map((x) => (
          <button key={x.id} className="chip" aria-pressed={marcadas.has(x.id)} onClick={() => alterna(x.id)}>{x.curto}</button>
        ))}
      </div>
      <p className="fr-nota">Pode marcar mais de uma. As questões do ENEM entram sempre junto com a sua região.</p>
    </div>
  );
}

/** Aviso discreto quando a região tem poucas (ou nenhuma) questões aqui, com "ver de outras regiões". */
/** `semNumero`: no tema (e na matéria) a quantidade de questões não aparece (CLAUDE.md: "Quantidade de questões aparece só
 *  nos conteúdos"; revisão de 20/11/2026, matérias 1): "Poucas questões … neste tema" e "Ver de outras regiões". */
export function AvisoRegiao({ f, onde = 'neste conteúdo', aoVerOutras, semNumero, livre }: { f: Pick<Filtrado<unknown>, 'daRegiao' | 'total' | 'reserva' | 'poucas'> & { subsReserva?: number }; onde?: string; aoVerOutras?: () => void; semNumero?: boolean; /** fora do alinhamento da grade (ui/gradeTexto.ts: data-gt-livre) */ livre?: boolean }) {
  const r = useRegiao();
  if (!r.conj || (!f.reserva && !f.poucas)) return null;
  const nome = deFiltro(r.filtro, r.minhas);
  const ver = () => { defineFiltroRegiao('todas'); aoVerOutras?.(); };
  return (
    <p className="fr-aviso" role="status" data-gt-livre={livre ? '' : undefined}>
      <span>{f.reserva
        ? <>Ainda não há questões {nome} {onde}. Mostrando as de todas as regiões.</>
        : <>{semNumero ? 'Poucas questões' : <>Só {f.daRegiao === 1 ? '1 questão' : `${f.daRegiao} questões`}</>} {nome} {onde}.{f.subsReserva ? ' Nos conteúdos sem nenhuma, você pratica com as de outras regiões.' : ''}</>}</span>
      {!f.reserva && <button className="link-sec" onClick={ver}>Ver de outras regiões{semNumero ? '' : ` (${f.total - f.daRegiao})`}</button>}
    </p>
  );
}

/** Celular (proposta 5, aprovada pelo dono em 02/12/2026): na tela do conteúdo, a fileira de chips vira um botão só,
 *  "Região: <escolhida> ▾", que abre a lista com as mesmas opções (e a frase da região do aluno com o "Trocar").
 *  Lista acessível: aria-expanded no botão, setas/Home/End para andar, Enter ou espaço para escolher; Esc, toque fora e
 *  o foco saindo (Tab) fecham. No computador o botão não aparece (estilo/telas.css); lá continuam os chips. */
export function FiltroRegiaoBotao({ aoMudar }: { aoMudar?: (f: FiltroRegiao) => void }) {
  const r = useRegiao();
  const [aberto, setAberto] = useState(false);
  const [trocar, setTrocar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const opcoes: { f: FiltroRegiao; nome: string; nota?: string }[] = [
    { f: 'minha', nome: 'Minha região', nota: r.minhas.length ? cap(descreveFiltro('minha', r.minhas)) : undefined },
    { f: 'todas', nome: 'Todas as regiões' },
    ...REGIOES_PRATICA.map((x) => ({ f: x.id as FiltroRegiao, nome: x.curto })),
  ];
  const rotulo = r.filtro === 'todas' ? 'Todas' : r.filtro === 'minha' ? cap(descreveFiltro('minha', r.minhas)) : nomeRegiao(r.filtro);
  const fecha = (foco = true) => { setAberto(false); setTrocar(false); if (foco) botao.current?.focus(); };
  const escolhe = (f: FiltroRegiao) => { if (f !== r.filtro) { defineFiltroRegiao(f); aoMudar?.(f); } fecha(); };
  const itens = () => Array.from(lista.current?.querySelectorAll<HTMLElement>('[role="option"]') || []);
  useEffect(() => {
    if (!aberto) return;
    // a lista rola por dentro e termina antes da barra de abas de baixo (fixa no celular)
    const pop = lista.current?.parentElement;
    if (pop) {
      const abas = document.querySelector<HTMLElement>('nav.tabs');
      const limite = abas && getComputedStyle(abas).position === 'fixed' ? abas.getBoundingClientRect().top : innerHeight;
      pop.style.maxHeight = `${Math.max(220, Math.floor(limite - pop.getBoundingClientRect().top - 8))}px`;
    }
    (itens().find((x) => x.getAttribute('aria-selected') === 'true') || itens()[0])?.focus();
    const fora = (ev: PointerEvent) => { if (!raiz.current?.contains(ev.target as Node)) fecha(false); };
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); fecha(); } };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps
  // "Trocar" abre o seletor embaixo da lista: rola a lista até ele ficar à vista (revisão de design, 07/12/2026)
  useEffect(() => {
    if (trocar) raiz.current?.querySelector<HTMLElement>('.rg-pop .fr-seletor')?.scrollIntoView?.({ block: 'nearest' });
  }, [trocar]);
  const teclas = (ev: React.KeyboardEvent) => {
    const l = itens();
    const i = l.indexOf(document.activeElement as HTMLElement);
    const vai = (k: number) => { ev.preventDefault(); l[(k + l.length) % l.length]?.focus(); };
    if (ev.key === 'ArrowDown') vai(i + 1);
    else if (ev.key === 'ArrowUp') vai(i < 0 ? l.length - 1 : i - 1);
    else if (ev.key === 'Home') vai(0);
    else if (ev.key === 'End') vai(l.length - 1);
  };
  const abreComTecla = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); setAberto(true); }
  };
  return (
    <div className="rg-menu" data-gt-fora="" ref={raiz} onBlur={(ev) => { if (aberto && !raiz.current?.contains(ev.relatedTarget as Node | null)) fecha(false); }}>
      <button ref={botao} type="button" className="chip rg-bt" aria-haspopup="listbox" aria-expanded={aberto} aria-controls="rg-lista"
        aria-label={`Região das questões: ${rotulo}`} onClick={() => (aberto ? fecha() : setAberto(true))} onKeyDown={abreComTecla}>
        Região: <b>{rotulo}</b><Icone nome={aberto ? 'cima' : 'baixo'} tam={16} />
      </button>
      {aberto && (
        <div className="rg-pop">
          <div id="rg-lista" ref={lista} className="rg-lista" role="listbox" aria-label="Questões de qual região" onKeyDown={teclas}>
            {opcoes.map((o) => (
              <button key={o.f} type="button" role="option" aria-selected={r.filtro === o.f} tabIndex={-1} className="rg-op" onClick={() => escolhe(o.f)}>
                <span className="rg-op-txt">{o.nome}{o.nota && <small>{o.nota}</small>}</span>
                {r.filtro === o.f && <Icone nome="check" tam={16} />}
              </button>
            ))}
          </div>
          <p className="rg-frase">
            <span>{r.minhas.length
              ? <>Minha região: <b>{descreveFiltro('minha', r.minhas)}</b>{r.automatica ? ', pelas suas provas-alvo' : ''}.</>
              : <>Escolha suas provas-alvo ou sua região para praticar com as provas que você vai prestar.</>}</span>
            <button type="button" className="link-sec fr-trocar" aria-expanded={trocar} onClick={() => setTrocar(!trocar)}>{trocar ? 'Fechar' : 'Trocar'}</button>
          </p>
          {trocar && <SeletorMinhaRegiao semTitulo aoMudou={() => aoMudar?.('minha')} />}
        </div>
      )}
    </div>
  );
}
