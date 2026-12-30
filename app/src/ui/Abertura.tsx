import { useLayoutEffect, useRef, useState } from 'react';
import { LOGO, LOGO_GLIFOS } from './logo-path';
import { FiltroGiz, RISCO, riscoCheio } from './comum';

/** Abertura do site (enviada pelo dono, 05/11/2026): "Aprendice" é escrito à mão no centro (~1,1 s, traço em velocidade
 *  constante, letra por letra, com a palavra já cheia e ligada, em cursiva; letra refeita pelo dono em 03/12/2026), a escrita vira o
 *  logotipo exato (fade de 220 ms) e o logotipo voa até o logo da tela
 *  (elemento com data-logo-alvo: o da tela de login ou o do menu lateral). Sem alvo visível (tela estreita), some em fade.
 *  Um clique pula. Quem pede "reduzir movimento" no sistema não vê a abertura. Toca uma vez por carregamento do site. */
export function Abertura() {
  const [vivo, setVivo] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches && 'animate' in HTMLElement.prototype);
  const ab = useRef<HTMLDivElement>(null);
  const lg = useRef<HTMLDivElement>(null);

  // useLayoutEffect: as máscaras fecham antes da primeira pintura (e já nascem fechadas no JSX), para o logo pronto não
  // piscar por um quadro antes de a escrita começar
  useLayoutEffect(() => {
    if (!vivo || !ab.current || !lg.current) return;
    const caixa = ab.current, logo = lg.current, svg = logo.querySelector('svg')!;
    const ps = Array.from(svg.querySelectorAll<SVGPathElement>('.ab-tr path'));
    const vivas: Animation[] = []; const tms: number[] = []; let fim = false; let alvoEl: HTMLElement | null = null;
    const lens = ps.map((p) => p.getTotalLength()); const tot = lens.reduce((a, b) => a + b, 0); const T = 1100; let t = 40;
    ps.forEach((p, i) => {
      const d = (T * lens[i]) / tot; p.style.strokeDasharray = `${lens[i]} ${lens[i] + 4}`;
      vivas.push(p.animate([{ strokeDashoffset: lens[i] }, { strokeDashoffset: 0 }], { duration: d, delay: t, easing: 'linear', fill: 'both' }));
      t += d + 12;
    });
    const ch = svg.querySelector('.ab-ch')!;
    vivas.push(ch.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: t - 40, fill: 'forwards', easing: 'ease-out' }));
    const alvos = () => Array.from(document.querySelectorAll<HTMLElement>('[data-logo-alvo]')).filter((e) => e.offsetParent && e.getBoundingClientRect().width > 0);
    const termina = () => { if (alvoEl) alvoEl.style.visibility = ''; setVivo(false); };
    const voa = () => {
      if (fim) return; fim = true;
      vivas.forEach((a) => { try { a.finish(); } catch { /* já terminou */ } });
      alvoEl = alvos()[0] || null;
      const alvo = alvoEl?.querySelector('svg')?.getBoundingClientRect() || alvoEl?.getBoundingClientRect();
      const de = svg.getBoundingClientRect();
      if (alvoEl && alvo && alvo.width) {
        // o logo que voa é o único na tela e chega na cor do logo de destino; no pouso os dois se cruzam num fade curto,
        // para não haver salto (o giz do menu é desenhado em outra escala)
        const el = alvoEl; const cor = getComputedStyle(el).color;
        if (!el.querySelector('.logo-risco')) giz.style.display = 'none'; else guia.style.strokeDashoffset = '0'; // pulou com um clique: o risco já vai inteiro
        const sx = alvo.width / de.width, dx = alvo.left - de.left, dy = alvo.top + alvo.height / 2 - (de.top + de.height / 2);
        el.style.visibility = 'hidden'; logo.style.transformOrigin = '0 50%';
        caixa.style.transition = 'background-color .42s ease'; caixa.style.backgroundColor = 'transparent'; caixa.style.pointerEvents = 'none';
        const v = logo.animate([{ transform: 'none', color: getComputedStyle(logo).color }, { transform: `translate(${dx}px,${dy}px) scale(${sx})`, color: cor }], { duration: 480, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
        let pousou = false;
        const pousa = () => {
          if (pousou) return; pousou = true; el.style.visibility = '';
          const f = logo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
          f.onfinish = termina; tms.push(window.setTimeout(termina, 400));
        };
        v.onfinish = pousa; tms.push(window.setTimeout(pousa, 900));
      } else { caixa.classList.add('sai'); tms.push(window.setTimeout(termina, 400)); }
    };
    // risco de giz (dono, 03/12/2026): depois da palavra, a mão risca a barra lima de uma vez, da esquerda para a
    // direita, arrancando rápido e freando no fim. Só quando o logo de destino tem o risco (menu lateral); a decisão
    // é tomada quando a palavra termina, porque o menu pode ainda não existir quando a abertura monta
    const guia = svg.querySelector<SVGPathElement>('.ab-giz-guia')!; const giz = svg.querySelector<SVGGElement>('.ab-giz')!;
    const lg2 = guia.getTotalLength(); guia.style.strokeDasharray = `${lg2} ${lg2 + 4}`; guia.style.strokeDashoffset = `${lg2}`;
    tms.push(window.setTimeout(() => {
      if (fim) return;
      if (alvos()[0]?.querySelector('.logo-risco')) {
        vivas.push(guia.animate([{ strokeDashoffset: lg2 }, { strokeDashoffset: 0 }], { duration: 430, delay: 90, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' }));
        tms.push(window.setTimeout(voa, 90 + 430 + 260));
      } else { giz.style.display = 'none'; tms.push(window.setTimeout(voa, 260)); }
    }, t));
    caixa.addEventListener('click', voa);
    return () => { tms.forEach((x) => window.clearTimeout(x)); caixa.removeEventListener('click', voa); vivas.forEach((a) => a.cancel()); if (alvoEl) alvoEl.style.visibility = ''; };
  }, [vivo]);

  if (!vivo) return null;
  const naEntrada = location.hash.includes('boas-vindas');
  return (
    <div ref={ab} className={'abertura' + (naEntrada ? ' na-entrada' : '')} aria-hidden="true">
      <div ref={lg} className="ab-lg">
        <svg viewBox={`0 0 ${LOGO.W} ${LOGO.H}`} aria-hidden="true">
          {/* escrita cursiva (dono, 03/12/2026: "tudo conectado"): a palavra cheia e ligada vai sendo revelada, letra por
              letra, por um traço grosso que segue o desenho de cada letra (a máscara). Nunca aparece o contorno oco das
              letras nem linha de uma letra cruzando a outra */}
          <defs>
            <mask id="ab-mascara" maskUnits="userSpaceOnUse" x={-60} y={-60} width={LOGO.W + 120} height={LOGO.H + 120}>
              <g className="ab-tr" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth={130} strokeDasharray="0 99999">
                {LOGO_GLIFOS.map((d, i) => <path key={i} d={d} />)}
              </g>
            </mask>
            <mask id="ab-giz-m" maskUnits="userSpaceOnUse" x={900} y={700} width={2900} height={500}>
              <path className="ab-giz-guia" d={RISCO.guia} fill="none" stroke="#fff" strokeLinecap="butt" strokeWidth={200} strokeDasharray="0 99999" />
            </mask>
            <FiltroGiz id="ab-giz-f" />
          </defs>
          <path d={LOGO.d} fill="currentColor" mask="url(#ab-mascara)" />
          <path className="ab-ch" d={LOGO.d} fill="currentColor" opacity={0} />
          <g className="ab-giz" mask="url(#ab-giz-m)"><path d={RISCO.d} fill={RISCO.cor} {...riscoCheio()} filter="url(#ab-giz-f)" /></g>
        </svg>
      </div>
    </div>
  );
}
