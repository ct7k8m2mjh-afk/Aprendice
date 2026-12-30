import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { acertaPergunta, coresCartao, Leque, Palco, reduzMovimento } from './Cartoes';
import { desenhoPronto } from './Desenho2D';
import { comFracoes } from './Fracao';
import { Icone } from './Icone';

/* O cartão de verdade, encolhido, dentro dos botões "Flashcards" da matéria e do Início (dono, 30/12/2026: "O flash card
   precisa ser igual como realmente é no botão"). As mesmas peças, classes e cores do cartão da aba (ui/Cartoes.tsx e
   estilo/flashcard.css), no tamanho de lá e reduzidas por escala: quando o cartão muda, este muda junto (o teste
   cartaoVitrine.test.ts compara os dois). Só para olhar: o botão inteiro é um link, então aqui não há campo nem botão. */

export type ItemVitrine = { m: MateriaId; c: Flashcard };
/** quantos cartões passam, quanto tempo cada um fica e quanto dura a saída (a mesma de .fv-sai, em flashcard.css) */
export const N_VITRINE = 5, VEZ_MS = 5000, SAI_MS = 230;

export const CartaoVitrine = memo(function CartaoVitrine({ m, c, leque, desenho = true }: ItemVitrine & { /** as matérias dos próximos cartões */ leque: MateriaId[]; /** já pode carregar o desenho */ desenho?: boolean }) {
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
});

/** O palco do botão: os cartões passam um de cada vez, com a troca do cartão da aba (o da frente sai na diagonal e o próximo
 *  sobe do leque). Um relógio só, que anda quando o botão está na tela, sem o ponteiro nem o foco nele, e só passa para um
 *  cartão com o desenho pronto; com movimento reduzido, fica o primeiro. Os desenhos carregam quando o botão chega perto da
 *  tela, um cartão à frente do que aparece; o lugar deles já está reservado. */
export function PalcoCartoes({ itens }: { itens: ItemVitrine[] }) {
  const palco = useRef<HTMLDivElement>(null), cena = useRef<HTMLDivElement>(null);
  const [perto, setPerto] = useState(0); // 0: longe; 1: o primeiro desenho; 2: também o do próximo
  const [naTela, setNaTela] = useState(false);
  const [trocas, setTrocas] = useState(0), [sai, setSai] = useState(false);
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
    if (!p || typeof IntersectionObserver === 'undefined') { setPerto(2); setNaTela(true); return; }
    const chega = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { setPerto(1); chega.disconnect(); } }, { rootMargin: '300px' });
    const ve = new IntersectionObserver((l) => setNaTela(l[l.length - 1].isIntersecting), { threshold: 0.25 });
    chega.observe(p); ve.observe(p);
    return () => { chega.disconnect(); ve.disconnect(); };
  }, []);
  useEffect(() => {
    if (perto !== 1) return;
    const t = setTimeout(() => setPerto(2), 1500);
    return () => clearTimeout(t);
  }, [perto]);
  const vez = useMemo(() => Array.from({ length: itens.length ? N_VITRINE : 0 }, (_, i) => itens[i % itens.length]), [itens]);
  const leques = useMemo(() => vez.map((_, i) => [1, 2, 3].map((k) => vez[(i + k) % vez.length].m)), [vez]);
  useEffect(() => {
    setSai(false);
    if (!naTela || !vez.length || reduzMovimento()) return;
    let t = setTimeout(passa, VEZ_MS);
    function passa() {
      if (document.hidden || palco.current?.closest('a')?.matches(':hover, :focus-visible') || !desenhoPronto(vez[(trocas + 1) % vez.length].c.id)) { t = setTimeout(passa, 600); return; }
      setSai(true);
      t = setTimeout(() => setTrocas(trocas + 1), SAI_MS);
    }
    return () => clearTimeout(t);
  }, [trocas, naTela, vez]);
  const atual = vez.length ? trocas % vez.length : 0;
  return (
    <div className="grande-palco fv-palco" ref={palco} aria-hidden>
      <div className="fcard-area fv-cena" ref={cena}>
        {vez.map((x, i) => (
          <div key={i} className={'fv-vez' + (i !== atual ? '' : sai ? ' fv-agora fv-sai' : trocas ? ' fv-agora fv-sobe' : ' fv-agora')}>
            <CartaoVitrine {...x} leque={leques[i]} desenho={perto > 0 && i <= trocas + perto - 1} />
          </div>
        ))}
      </div>
    </div>
  );
}
