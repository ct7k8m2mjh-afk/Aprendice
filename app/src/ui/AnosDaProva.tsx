import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { IndiceProva } from '../dados/provasCompletas';

/**
 * Anos das provas no ingresso do Início (Aaron, 10/12/2026: "opção 4" da página "Alterações Aaron", autorizada por ele).
 * Uma fileira só com os anos e uma pílula lima que desliza até o ano em que o mouse para (ou o toque/teclado escolhe).
 * Cartão que cresce (Aaron, 10/12/2026, autorizado por ele): as provas ficam escondidas e o ingresso fica baixo; quando o
 * mouse para num ano, o ingresso cresce para baixo e as provas daquele ano entram como cartões, um depois do outro; ao
 * tirar o mouse, ele encolhe. Teclado: o foco num ano abre, setas trocam, Esc fecha. Toque: tocar abre, tocar de novo fecha.
 * Antes: um botão por prova (até 15); depois, as provas do ano mais recente sempre à mostra, com a altura reservada.
 */
const FOLGA_SAIDA = 350;   // tempo para levar o mouse do ano até as provas (ou de volta) sem o cartão fechar
const DURACAO = 500;       // a altura anima em 0,5 s (igual ao CSS)

export function AnosDaProva({ edicoes, rotulo }: { edicoes: IndiceProva[]; rotulo: string }) {
  const anos = [...new Set(edicoes.map((e) => e.ano))].sort((a, b) => b.localeCompare(a));
  const [ano, setAno] = useState<string | null>(null);         // null = fechado
  const atual = ano && anos.includes(ano) ? ano : null;
  const [visto, setVisto] = useState<string | null>(null);     // o ano cujas provas estão desenhadas (ficam durante o fechamento)
  const [altura, setAltura] = useState(0);
  const [assentado, setAssentado] = useState(false);           // terminou de abrir: nada mais fica cortado (cartão que sobe no hover, anel de foco)
  const trilho = useRef<HTMLDivElement>(null);
  const dentro = useRef<HTMLDivElement>(null);
  const espera = useRef<number>();
  const fechar = useRef<number>();
  const fim = useRef<number>();
  const atualRef = useRef<string | null>(null);
  atualRef.current = atual;
  const toque = useRef({ e: false, estavaAberto: false });
  const [pilula, setPilula] = useState<CSSProperties>({ opacity: 0 });
  const eraFechado = useRef(true);

  // a pílula acompanha o ano escolhido, também quando os anos quebram linha (e se reposiciona quando a fonte carrega ou a largura muda);
  // ao abrir a partir do fechado, ela aparece no lugar, sem deslizar de onde estava antes
  useLayoutEffect(() => {
    const t = trilho.current;
    if (!t) return;
    if (!atual) { setPilula((p) => ({ ...p, opacity: 0 })); eraFechado.current = true; return; }
    const mede = () => {
      const b = t.querySelector<HTMLElement>(`[data-ano="${atual}"]`);
      if (!b) return;
      setPilula({ left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight, opacity: 1, ...(eraFechado.current ? { transition: 'opacity .2s' } : {}) });
      eraFechado.current = false;
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(t);
    document.fonts?.ready.then(mede);
    return () => ro.disconnect();
  }, [atual]);

  // a área das provas cresce até a altura delas (e acompanha a largura); ao fechar, volta a zero e só então some
  useLayoutEffect(() => {
    window.clearTimeout(fim.current);
    if (atual) {
      setVisto(atual);
      setAssentado(false);
      const d = dentro.current;
      // offsetHeight não conta o deslocamento da animação de entrada dos cartões (scrollHeight contava e sobravam 12 px)
      const mede = () => setAltura(d ? d.offsetHeight : 0);
      mede();
      fim.current = window.setTimeout(() => setAssentado(true), DURACAO);
      if (!d) return;
      const ro = new ResizeObserver(mede);
      ro.observe(d);
      return () => ro.disconnect();
    }
    setAssentado(false);
    setAltura(0);
    fim.current = window.setTimeout(() => setVisto(null), DURACAO);
  }, [atual, visto]);
  useEffect(() => () => { [espera, fechar, fim].forEach((r) => window.clearTimeout(r.current)); }, []);

  const abre = (a: string) => { window.clearTimeout(espera.current); window.clearTimeout(fechar.current); setAno(a); };
  const fecha = () => { window.clearTimeout(espera.current); window.clearTimeout(fechar.current); setAno(null); };
  // o mouse só abre/troca o ano quando para nele um instante: quem leva o mouse do ano até o cartão, passando por outro ano
  // no caminho, não troca de ano sem querer. Clique, toque e teclado abrem na hora.
  const passa = (a: string) => {
    window.clearTimeout(espera.current); window.clearTimeout(fechar.current);
    espera.current = window.setTimeout(() => setAno(a), atualRef.current ? 140 : 90);
  };
  const entra = () => window.clearTimeout(fechar.current);
  const sai = () => { window.clearTimeout(espera.current); fechar.current = window.setTimeout(() => setAno(null), FOLGA_SAIDA); };
  const clica = (a: string) => {
    // no celular não há mouse: tocar no ano aberto fecha (o foco do toque já abriu, por isso vale o estado de antes do toque)
    const t = toque.current;
    toque.current = { e: false, estavaAberto: false };   // um Enter depois (teclado no tablet) não herda o toque
    if (t.e && t.estavaAberto) fecha(); else abre(a);
  };
  // setas, Home e End trocam de ano (padrão de abas do WAI-ARIA); Esc fecha
  const tecla = (ev: React.KeyboardEvent) => {
    if (ev.key === 'Escape') {
      if (!atual) return;
      ev.stopPropagation();
      // se o foco estava num cartão que vai sumir, ele volta para o ano
      trilho.current?.querySelector<HTMLElement>(`[data-ano="${atual}"]`)?.focus({ preventScroll: true });
      fecha();
      return;
    }
    if (!(ev.target as HTMLElement).matches('.in2-anos2-ano')) return;
    const k = Math.max(0, anos.indexOf(atual ?? anos[0]));
    const novo = ev.key === 'ArrowRight' ? (k + 1) % anos.length : ev.key === 'ArrowLeft' ? (k - 1 + anos.length) % anos.length
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? anos.length - 1 : null;
    if (novo == null) return;
    ev.preventDefault();
    trilho.current?.querySelector<HTMLElement>(`[data-ano="${anos[novo]}"]`)?.focus();
  };
  const perdeFoco = (ev: React.FocusEvent) => { if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) fecha(); };

  // passar por cima e sair valem só para o mouse: no toque, o "sair" chega logo depois de levantar o dedo e fecharia o cartão
  const mouse = (ev: React.PointerEvent) => ev.pointerType === 'mouse' || ev.pointerType === 'pen';
  const foco = atual ?? anos[0];
  return (
    <div className={'in2-anos2' + (atual ? ' aberto' : '')} onPointerEnter={(ev) => mouse(ev) && entra()} onPointerLeave={(ev) => mouse(ev) && sai()} onKeyDown={tecla} onBlur={perdeFoco}>
      <div className="in2-anos2-trilho" ref={trilho} role="tablist" aria-label={rotulo} onPointerLeave={(ev) => mouse(ev) && window.clearTimeout(espera.current)}>
        <span className="in2-anos2-pilula" style={pilula} aria-hidden />
        {anos.map((a) => (
          <button key={a} type="button" role="tab" data-ano={a} id={`in2-ano-${a}`} aria-selected={a === atual} aria-expanded={a === atual}
            aria-controls="in2-anos2-provas" tabIndex={a === foco ? 0 : -1} className={'in2-anos2-ano' + (a === atual ? ' on' : '')}
            onPointerEnter={(ev) => mouse(ev) && passa(a)} onPointerLeave={(ev) => mouse(ev) && window.clearTimeout(espera.current)} onFocus={() => abre(a)}
            onPointerDown={(ev) => { toque.current = { e: ev.pointerType === 'touch', estavaAberto: atualRef.current === a }; }}
            onClick={() => clica(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className={'in2-anos2-area' + (assentado ? ' assentada' : '')} style={{ height: altura }} ref={(el) => { if (el) { if (atual) el.removeAttribute('inert'); else el.setAttribute('inert', ''); } }}>
        {visto && (
          <div id="in2-anos2-provas" className={'in2-anos2-dentro' + (atual ? '' : ' saindo')} role="tabpanel" aria-labelledby={`in2-ano-${visto}`} ref={dentro} key={visto}>
            <Cartoes lista={edicoes.filter((e) => e.ano === visto)} />
          </div>
        )}
      </div>
    </div>
  );
}

function Cartoes({ lista }: { lista: IndiceProva[] }) {
  return (
    <ul className="in2-anos2-provas">
      {lista.map((ed, i) => {
        const { nome, edicao } = partes(ed);
        // "84 questões · 4 h" fica junto, para o "4 h" não sobrar sozinho numa linha
        const itens = [edicao, `${ed.questoes} questões${ed.duracao_horas ? ` · ${ed.duracao_horas} h` : ''}`].filter(Boolean);
        return (
          <li key={ed.id} style={{ '--k': i } as CSSProperties}>
            <Link to={`/simulados/prova/${encodeURIComponent(ed.id)}`} className="in2-anos2-prova">
              <span><span className="sr">Simulado {ed.titulo}: </span><b>{nome}</b><small>{itens.map((x, k) => <span key={k}>{k > 0 && ' · '}<span className="in2-anos2-junto">{x}</span></span>)}</small></span>
              <i aria-hidden><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></i>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Nome do cartão e edição: "2022.1 – 2ª fase" vira "2ª fase" + "2022.1"; sem fase (ENEM), "Prova completa". */
function partes(ed: IndiceProva): { nome: string; edicao: string } {
  const m = /^(\d{4}(?:\.\d)?)\s+–\s+(.+)$/.exec(ed.fase);
  if (m) return { nome: m[2], edicao: m[1] };
  return { nome: ed.fase || 'Prova completa', edicao: '' };
}
