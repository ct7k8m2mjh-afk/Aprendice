import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { IndiceProva } from '../dados/provasCompletas';

/**
 * Anos das provas no ingresso do Início (Aaron, 10/12/2026: "opção 4" da página "Alterações Aaron", autorizada por ele).
 * Uma fileira só com os anos e uma pílula lima que desliza até o ano em que o mouse para (ou o toque/teclado escolhe);
 * embaixo, as provas daquele ano entram como cartões, um depois do outro, cada um abrindo o simulado.
 * Antes: um botão por prova (até 15), com o ano e a fase escritos.
 */
export function AnosDaProva({ edicoes, rotulo }: { edicoes: IndiceProva[]; rotulo: string }) {
  const anos = [...new Set(edicoes.map((e) => e.ano))].sort((a, b) => b.localeCompare(a));
  const [ano, setAno] = useState(anos[0]);
  const atual = anos.includes(ano) ? ano : anos[0];
  const trilho = useRef<HTMLDivElement>(null);
  const espera = useRef<number>();
  const [pilula, setPilula] = useState<CSSProperties>({ opacity: 0 });

  // a pílula acompanha o ano escolhido, também quando os anos quebram linha (e se reposiciona quando a fonte carrega ou a largura muda)
  useLayoutEffect(() => {
    const t = trilho.current;
    if (!t) return;
    const mede = () => {
      const b = t.querySelector<HTMLElement>(`[data-ano="${atual}"]`);
      if (b) setPilula({ left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight, opacity: 1 });
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(t);
    document.fonts?.ready.then(mede);
    return () => ro.disconnect();
  }, [atual]);
  useEffect(() => () => window.clearTimeout(espera.current), []);

  // o mouse só troca o ano quando para nele um instante: quem leva o mouse do ano até o cartão, passando por outro ano no
  // caminho, não troca de ano sem querer. Clique, toque e teclado trocam na hora.
  const passa = (a: string) => { window.clearTimeout(espera.current); espera.current = window.setTimeout(() => setAno(a), 140); };
  const sai = () => window.clearTimeout(espera.current);
  const escolhe = (a: string, foco = false) => {
    window.clearTimeout(espera.current);
    setAno(a);
    if (foco) trilho.current?.querySelector<HTMLElement>(`[data-ano="${a}"]`)?.focus();
  };
  // setas, Home e End trocam de ano (padrão de abas do WAI-ARIA)
  const tecla = (ev: React.KeyboardEvent) => {
    const k = anos.indexOf(atual);
    const novo = ev.key === 'ArrowRight' ? (k + 1) % anos.length : ev.key === 'ArrowLeft' ? (k - 1 + anos.length) % anos.length
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? anos.length - 1 : null;
    if (novo == null) return;
    ev.preventDefault();
    escolhe(anos[novo], true);
  };

  // o ano com mais provas reserva a altura, para a página não subir e descer quando o mouse passa pelos anos
  const maior = anos.reduce((m, a) => (edicoes.filter((e) => e.ano === a).length > edicoes.filter((e) => e.ano === m).length ? a : m), anos[0]);
  return (
    <div className="in2-anos2">
      <div className="in2-anos2-trilho" ref={trilho} role="tablist" aria-label={rotulo} onKeyDown={tecla} onMouseLeave={sai}>
        <span className="in2-anos2-pilula" style={pilula} aria-hidden />
        {anos.map((a) => (
          <button key={a} type="button" role="tab" data-ano={a} id={`in2-ano-${a}`} aria-selected={a === atual} aria-controls="in2-anos2-provas"
            tabIndex={a === atual ? 0 : -1} className={'in2-anos2-ano' + (a === atual ? ' on' : '')}
            onMouseEnter={() => passa(a)} onFocus={() => escolhe(a)} onClick={() => escolhe(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="in2-anos2-area">
        <div id="in2-anos2-provas" role="tabpanel" aria-labelledby={`in2-ano-${atual}`} key={atual}>
          <Cartoes lista={edicoes.filter((e) => e.ano === atual)} />
        </div>
        {maior !== atual && <div className="in2-anos2-reserva" aria-hidden ref={(el) => el?.setAttribute('inert', '')}><Cartoes lista={edicoes.filter((e) => e.ano === maior)} /></div>}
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
