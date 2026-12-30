import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { acertaPergunta, coresCartao, Leque, Palco } from './Cartoes';
import { comFracoes } from './Fracao';
import { Icone } from './Icone';

/* O cartão de verdade, encolhido, dentro dos botões "Flashcards" da matéria e do Início (dono, 30/12/2026: "O flash card
   precisa ser igual como realmente é no botão"). As mesmas peças, classes e cores do cartão da aba (ui/Cartoes.tsx e
   estilo/flashcard.css), no tamanho de lá e reduzidas por escala: quando o cartão muda, este muda junto (o teste
   cartaoVitrine.test.ts compara os dois). Só para olhar: o botão inteiro é um link, então aqui não há campo nem botão. */

export type ItemVitrine = { m: MateriaId; c: Flashcard };
/** quantos cartões passam (a volta inteira está no CSS: N_VITRINE × 5 s) */
export const N_VITRINE = 5;

export function CartaoVitrine({ m, c, leque, desenho = true }: ItemVitrine & { /** as matérias dos próximos cartões */ leque: MateriaId[]; /** já pode carregar o desenho */ desenho?: boolean }) {
  const cartao = useRef<HTMLDivElement>(null), perg = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const f = () => { if (cartao.current && perg.current) acertaPergunta(cartao.current, perg.current); };
    f();
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) f(); });
    addEventListener('resize', f);
    return () => { vivo = false; removeEventListener('resize', f); };
  }, [c.id]);
  return (
    <div className="fcard-mesa fcard-mesa-leque">
      <Leque ms={leque} />
      <div ref={cartao} className="fcard fcard-tom fcard-com-nome fcard-n fcard-frente" style={coresCartao(m)}>
        <i className="fcard-fio" />
        <span className="fcard-nome">{(infoMateria(m) || MATERIAS[0]).nome}</span>
        <div className="fcard-topo">
          <div ref={perg} key={c.id} className="fcard-perg">{comFracoes(c.frente)}</div>
          {desenho ? <Palco m={m} c={c} parado escala={0.34} /> : DESENHOS_2D[c.id] && <figure className="fcard-faixa fcard-2d" />}
        </div>
        <div className="fcard-baixo fcard-caixa">
          <span className="fcard-cx-rot">Sua resposta</span>
          <span className="fcard-linha fcard-cx-campo">Digite a palavra…</span>
          <div className="fcard-cx-acoes">
            <span className="fcard-cx-enviar fcard-cx-vazio">Enviar resposta</span>
            <span className="fcard-cx-pista"><Icone nome="lampada" tam={16} />Pedir pista</span>
            <span className="fcard-cx-gab">Ver gabarito</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** O palco do botão: os cartões passam um de cada vez, com a troca do cartão da aba (o da frente sai na diagonal e o próximo
 *  sobe do leque). Para com o ponteiro ou o foco no botão; com movimento reduzido, fica o primeiro. Os desenhos só
 *  carregam quando o botão chega perto da tela, o primeiro antes dos outros; o lugar deles já está reservado. */
export function PalcoCartoes({ itens }: { itens: ItemVitrine[] }) {
  const palco = useRef<HTMLDivElement>(null), cena = useRef<HTMLDivElement>(null);
  const [perto, setPerto] = useState(0); // 0: longe; 1: o primeiro desenho; 2: todos
  useLayoutEffect(() => {
    const p = palco.current, e = cena.current;
    if (!p || !e) return;
    // o cartão e as pontas do leque cabem inteiros no palco, com uma folga pequena
    const f = () => {
      const w = e.offsetWidth, h = e.offsetHeight;
      if (w && h) e.style.setProperty('--fv-s', String(+Math.min(p.clientWidth / (w * 1.045), p.clientHeight / (h * 1.17)).toFixed(4)));
    };
    f();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null;
    ro?.observe(p); ro?.observe(e);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    const p = palco.current;
    if (!p || typeof IntersectionObserver === 'undefined') { setPerto(2); return; }
    const io = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { setPerto(1); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(p);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (perto !== 1) return;
    const t = setTimeout(() => setPerto(2), 1500);
    return () => clearTimeout(t);
  }, [perto]);
  const vez = Array.from({ length: itens.length ? N_VITRINE : 0 }, (_, i) => itens[i % itens.length]);
  return (
    <div className="grande-palco fv-palco" ref={palco} aria-hidden>
      <div className="fcard-area fv-cena" ref={cena}>
        {vez.map((x, i) => (
          <div key={i} className="fv-vez" style={{ '--i': i } as CSSProperties}>
            <CartaoVitrine {...x} leque={[1, 2, 3].map((k) => vez[(i + k) % vez.length].m)} desenho={perto > (i ? 1 : 0)} />
          </div>
        ))}
      </div>
    </div>
  );
}
