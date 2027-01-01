/**
 * Anima UM passo da resolução sobre o DOM já desenhado no estado final (ui/ResolucaoAnimada.tsx).
 *
 * Regra de ouro: o DOM é sempre o estado final (o texto dos dados). A animação só usa transform, opacity, clip-path,
 * cor e fundo, com Web Animations; quando acaba (ou é cancelada) as animações são canceladas e o que fica na tela é o
 * DOM final, intocado. Por isso pausar, pular, voltar e "reduzir movimento" nunca deixam a conta num estado errado.
 *
 * Conta (logica/motorConta.ts diz de onde vem cada termo):
 * - termo que fica: escorrega da linha de antes para o lugar novo;
 * - termo que atravessa o "=": vai em arco por cima, na cor da caneta, um de cada vez;
 * - sinal que troca ("+" → "−", "×" → "÷"): sai com o sinal antigo e troca no meio do caminho;
 * - conta feita: os pedaços voam juntos até o lugar do resultado, somem, e o resultado aparece com um pulo;
 * - cancelamento: um risco de caneta passa por cima dos termos que se cancelam;
 * - o resto é escrito à mão, da esquerda para a direita.
 * Tudo o que voa vai na mesma letra à mão e no mesmo tamanho da conta, com um halo do papel por baixo (não se mistura
 * com o texto por onde passa).
 * Processo (Biologia, Química, Física): fluxo, reação, cadeia, pares, contraste e etapas (ver `Diagrama` no motor).
 */
import type { Ref, Roteiro } from '../logica/motorConta';

export interface Controle {
  pausa(): void;
  toca(): void;
  /** velocidade da escrita (0,75× a 2×), também no meio do passo */
  velocidade(v: number): void;
  /** cancela tudo: o passo fica no estado final */
  cancela(): void;
  /** resolve true quando o passo termina sozinho; false se for cancelado */
  fim: Promise<boolean>;
  /** o aluno rolou a folha durante este passo: quem anima não mexe mais na rolagem */
  naMao?(): boolean;
}

/** Pausar para só o que está andando, e tocar retoma só o que foi pausado: `play()` numa animação que já acabou a recomeça do
 *  zero, e o passo se apagava e se escrevia outra vez por cima do que o aluno estava lendo (30/12/2026). */
const paraTodas = (vs: Animation[]) => { for (const a of vs) { try { if (a.playState === 'running') a.pause(); } catch { /* ok */ } } };
/** a pausa só vale no quadro seguinte: a que estava no último instante para já no fim, e aí é dada por acabada */
const segueTodas = (vs: Animation[]) => {
  for (const a of [...vs]) { try { if (a.playState === 'paused') { if (Number(a.currentTime) >= Number(a.effect?.getComputedTiming().endTime ?? Infinity)) a.finish(); else a.play(); } } catch { /* ok */ } }
};

const CURVA = 'cubic-bezier(.4,0,.2,1)';
const VOO = 'cubic-bezier(.45,0,.25,1)';

/** Quem desenha a conta de outro jeito (a página do livro de revisão, ui/revisao-livro/folha/assistir.ts) diz onde estão as
 *  peças de cada linha e a escala da tela (`zoom`: as medidas do navegador vêm na escala da janela, o movimento é na da folha).
 *  `livro`: as linhas da página ficam perto umas das outras. O que voa leva um contorno da cor do papel, e não um fundo, que
 *  taparia o vizinho; quem atravessa o "=" espera os outros chegarem e anda no vão entre as linhas; e o resultado de uma conta
 *  nasce no lugar dele, sem passar por cima da própria conta. */
export interface OpAnima { zoom?: number; linha?: (l: number) => HTMLElement | null; termos?: (l: number) => HTMLElement[]; /** tempo para ler o que o passo faz, antes de a conta andar (ms) */ leitura?: number; livro?: boolean }

export function animaPasso(passoEl: HTMLElement, folha: HTMLElement, rt: Roteiro, k: number, vel = 1, op: OpAnima = {}): Controle {
  const vivas: Animation[] = [];
  const fantasmas: HTMLElement[] = [];
  let acabou = false;
  let ritmo = vel;
  let resolve: (v: boolean) => void = () => {};
  const fim = new Promise<boolean>((r) => { resolve = r; });
  const anima = (el: Element, kf: Keyframe[], o: KeyframeAnimationOptions) => {
    if (!(el as HTMLElement).animate) return null;
    const a = (el as HTMLElement).animate(kf, { fill: 'both', ...o });
    a.playbackRate = ritmo;
    vivas.push(a);
    return a;
  };
  // quem rola com o mouse passa a mandar na folha: a animação não puxa de volta
  let naMao = false;
  const pega = () => { naMao = true; };
  folha.addEventListener('wheel', pega, { passive: true });
  const limpa = () => {
    folha.removeEventListener('wheel', pega);
    for (const a of vivas) { try { a.cancel(); } catch { /* já foi */ } }
    vivas.length = 0;
    for (const f of fantasmas) f.remove();
    fantasmas.length = 0;
  };

  // cores pela variável, e não pelo valor: trocar o tema no meio do voo troca a cor junto
  const caneta = 'var(--cad-caneta, #C0392B)', papel = 'var(--cad-papel, #FBF7EA)', marcaCor = 'var(--cad-marca, #FFE36E)';
  const z = op.zoom || 1;
  // cada peça é medida uma vez só, antes de qualquer animação: a entrada do passo e os voos anteriores tiram as peças do lugar
  const mede1 = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return z === 1 ? r : new DOMRect(r.x / z, r.y / z, r.width / z, r.height / z); };
  const parado = new Map<Element, DOMRect>();
  folha.querySelectorAll<HTMLElement>('[data-i],[data-i] [data-p],[data-i] [data-s]').forEach((e) => { if (e.getClientRects().length) parado.set(e, mede1(e)); });
  const caixa = (el: HTMLElement) => parado.get(el) || mede1(el);
  // origem da camada dos fantasmas: o canto da folha, contando o que já rolou (passo comprido, folha com rolagem)
  const rf0 = mede1(folha), rf = new DOMRect(rf0.left, rf0.top - folha.scrollTop, rf0.width, rf0.height);
  const camada = folha.querySelector<HTMLElement>('.ra-fantasmas') || folha;

  // tudo é medido ANTES de qualquer animação (o layout é o final e não muda: só transform/opacity mexem)
  const elDe = (r: Ref): HTMLElement | null => {
    const t = op.termos ? op.termos(r.l).find((e) => e.dataset.i === String(r.i)) : folha.querySelector<HTMLElement>(`[data-l="${r.l}"] [data-i="${r.i}"]`);
    // termo de um passo fora da página (resolução em partes, painel do computador): não há de onde voar; é escrito
    if (!t || !t.getClientRects().length) return null;
    if (!r.p) return t;
    const parte = t.querySelector<HTMLElement>(`:scope > [data-p="${r.p}"]`) || t;
    if (r.s == null) return parte;
    return parte.querySelector<HTMLElement>(`:scope > [data-s="${r.s}"]`) || parte;
  };

  const passo = rt.passos[k];
  const faz = passoEl.querySelector('.ra-faz');
  const porque = passoEl.querySelector('.ra-porque');
  let t = 0;

  // o passo entra
  anima(passoEl, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: CURVA });
  if (op.leitura != null) t += op.leitura; else if (faz) t += 260;

  const segue = (el: Element, quando: number) => {
    // acompanha a escrita: rola até a linha quando ela começa (respeita pausa: é uma animação vazia)
    const a = anima(el, [], { duration: 1, delay: quando, fill: 'none' });
    if (a) a.onfinish = () => { if (!naMao) try { (el as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* sem rolagem */ } };
  };

  /** escreve à mão: a tinta corre da esquerda para a direita */
  const escreve = (el: HTMLElement, quando: number): number => {
    const n = Math.max(1, (el.textContent || '').trim().length);
    const d = Math.max(110, Math.min(900, 70 + n * 55));
    anima(el, [{ clipPath: 'inset(-.45em 100% -.45em 0)' }, { clipPath: 'inset(-.45em -.3em -.45em -.2em)' }], { duration: d, delay: quando, easing: 'linear' });
    return d;
  };
  /** aparece com um pulo (peça de processo) */
  const surge = (el: Element, quando: number, de = 'scale(.82)') =>
    anima(el, [{ opacity: 0, transform: de }, { opacity: 1, transform: 'none' }], { duration: 380, delay: quando, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  /** acende: um realce passa e se apaga */
  const acende = (el: Element, quando: number, dura = 900) =>
    anima(el, [{ backgroundColor: 'transparent' }, { backgroundColor: marcaCor, offset: .25 }, { backgroundColor: 'transparent' }], { duration: dura, delay: quando, fill: 'none' });

  /** cópia que voa: a mesma letra e o mesmo tamanho do original, com halo do papel */
  const fantasma = (base: HTMLElement, texto: string | null, r: DOMRect): HTMLElement => {
    const g = (texto == null ? base.cloneNode(true) : document.createElement('span')) as HTMLElement;
    if (texto != null) g.textContent = texto;
    const cs = getComputedStyle(base);
    g.removeAttribute('data-i'); g.removeAttribute('data-p'); g.removeAttribute('data-s');
    g.querySelectorAll('[data-i],[data-p],[data-s]').forEach((x) => { x.removeAttribute('data-i'); x.removeAttribute('data-p'); x.removeAttribute('data-s'); });
    g.querySelectorAll('.ra-risco').forEach((x) => x.remove());
    g.className = (texto == null ? base.className + ' ' : '') + 'ra-fantasma';
    g.classList.remove('ra-marca');
    g.setAttribute('aria-hidden', 'true');
    Object.assign(g.style, {
      position: 'absolute', left: `${r.left - rf.left}px`, top: `${r.top - rf.top}px`, minWidth: `${r.width}px`, height: `${r.height}px`,
      fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, letterSpacing: cs.letterSpacing,
      lineHeight: cs.lineHeight, color: cs.color, margin: '0', pointerEvents: 'none', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    });
    camada.appendChild(g);
    fantasmas.push(g);
    return g;
  };
  // contorno só na letra: as peças andam perto umas das outras (linhas próximas) e o fundo de uma taparia a vizinha
  const contorno = `0 0 2px ${papel}, 0 0 2px ${papel}, 0 0 3px ${papel}, 0 0 3px ${papel}, 0 0 4px ${papel}`;
  const halo = (on: boolean): Keyframe => op.livro ? { textShadow: on ? contorno : '0 0 0 transparent' } : (on ? { backgroundColor: papel, boxShadow: `0 0 0 3px ${papel}` } : { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' });

  for (const l of passo.linhas) {
    const L = rt.linhas[l];
    const linhaEl = op.linha ? op.linha(l) : passoEl.querySelector<HTMLElement>(`[data-l="${l}"]`);
    if (!linhaEl) continue;
    // o que se cancela e a conta dos dados não escreve (N5): as linhas de antes são escritas, os termos riscados e,
    // na soma, o traço passa; depois vem a linha dos dados
    const pre = linhaEl.parentElement?.querySelector<HTMLElement>(`[data-pre="${l}"]`);
    if (pre) {
      segue(pre, t);
      for (const pl of pre.querySelectorAll<HTMLElement>('.ra-pre-l')) t += escreve(pl, t) + 80;
      t += 160;
      for (const r of pre.querySelectorAll<HTMLElement>('.ra-risco')) {
        anima(r, [{ transform: 'rotate(-12deg) scaleX(0)' }, { transform: 'rotate(-12deg) scaleX(1)' }], { duration: 320, delay: t, easing: CURVA });
        t += 140;
      }
      t += 260;
      const traco = pre.querySelector<HTMLElement>('.ra-soma-traco');
      if (traco) { anima(traco, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 420, delay: t, easing: CURVA }); t += 480; }
    }
    segue(linhaEl, t);
    if (L.diagrama) {
      t = animaDiagrama(linhaEl, L.diagrama.tipo, t);
    } else if (!L.conta) {
      // texto (Português, trecho citado): a linha entra escrita, depois o marca-texto passa no termo-chave
      const d = Math.max(520, Math.min(1600, 260 + L.texto.length * 14));
      anima(linhaEl, [{ clipPath: 'inset(-.3em 100% -.3em -.3em)', opacity: .4 }, { clipPath: 'inset(-.3em -.3em -.3em -.3em)', opacity: 1 }], { duration: d, delay: t, easing: CURVA });
      t += d;
    } else {
      t = animaConta(linhaEl, l, t);
    }
    // marca-texto no termo-chave / resultado
    const marcas = [...linhaEl.querySelectorAll<HTMLElement>('.ra-marca, .dg-chave')];
    if (marcas.length) {
      t += 120;
      marcas.forEach((mk, j) => anima(mk, [{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], { duration: 300, delay: t + j * 70, easing: 'cubic-bezier(.45,.05,.4,1)' }));
      t += 300 + marcas.length * 70;
    }
    const nota = linhaEl.parentElement?.querySelector(`[data-nota="${l}"]`);
    if (nota) { anima(nota, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: t, easing: CURVA }); t += 500; }
    const rx = linhaEl.parentElement?.querySelector<HTMLElement>(`[data-rx="${l}"]`);
    if (rx) { segue(rx, t); t = animaDiagrama(rx, 'reacao', t + 120); }
    const pn = linhaEl.parentElement?.querySelector<HTMLElement>(`[data-pn="${l}"]`);
    if (pn) { segue(pn, t); t = animaPunnett(pn, t); }
    t += 260;
  }

  /* ------------------------------------------------------------------ conta: termos em movimento */
  function animaConta(linhaEl: HTMLElement, l: number, t0: number): number {
    let t = t0;
    const L = rt.linhas[l];
    const porI = new Map<number, HTMLElement>();
    (op.termos ? op.termos(l) : [...linhaEl.querySelectorAll<HTMLElement>('[data-i]')]).forEach((e) => porI.set(Number(e.dataset.i), e));
    const ordem = [...porI.keys()].sort((a, b) => a - b);
    const naFaixa = (x: number) => L.planos.find((p) => x >= p.ini && x < p.fim);
    let q = 0;
    while (q < ordem.length) {
      const i = ordem[q];
      const p = naFaixa(i);
      if (!p) {
        const el = porI.get(i)!;
        t += escreve(el, t);
        q++;
        continue;
      }
      // ---- fase de movimento: todos os termos do plano chegam juntos (os que atravessam, um de cada vez)
      const tIni = t + 150;
      const DUR = p.tipo === 'resultado' ? 760 : 1100;
      let ultimo = tIni;
      // riscos: os termos que se cancelam são riscados antes de tudo
      let tR = tIni;
      if (p.riscos.length) {
        for (const r of p.riscos) {
          const el = elDe(r);
          const risco = el?.querySelector<HTMLElement>(':scope > .ra-risco');
          if (risco) anima(risco, [{ transform: 'rotate(-12deg) scaleX(0)' }, { transform: 'rotate(-12deg) scaleX(1)' }], { duration: 320, delay: tR, easing: CURVA });
          tR += 110;
        }
        tR += 300;
      }
      const alvos = ordem.filter((x) => x >= p.ini && x < p.fim);
      const medidas: { el: HTMLElement; de: HTMLElement[]; atravessa: boolean; antes?: string; grupo: string }[] = [];
      const novos: HTMLElement[] = [];
      const barras: HTMLElement[] = [];
      for (const x of alvos) {
        const el = porI.get(x)!;
        const inteiro = p.entradas[`${x}`];
        if (inteiro) { const mm = mede(el, inteiro); if (mm.de.length) medidas.push(mm); else novos.push(el); continue; }
        if (!el.classList.contains('frac')) { novos.push(el); continue; }
        // fração: o numerador e o denominador (e os termos de dentro) podem vir de lugares diferentes
        let algum = false;
        for (const parte of el.querySelectorAll<HTMLElement>(':scope > [data-p]')) {
          const pp = parte.dataset.p;
          const e = p.entradas[`${x}:${pp}`];
          if (e) { const mm = mede(parte, e); if (mm.de.length) { medidas.push(mm); algum = true; } else novos.push(parte); continue; }
          for (const sub of parte.querySelectorAll<HTMLElement>(':scope > [data-s]')) {
            const es = p.entradas[`${x}:${pp}:${sub.dataset.s}`];
            const mm = es && mede(sub, es);
            if (mm && mm.de.length) { medidas.push(mm); algum = true; } else novos.push(sub);
          }
        }
        if (algum) {
          // a barra da fração aparece no fim, quando as partes chegaram
          const nEl = el.querySelector<HTMLElement>(':scope > .frac-n');
          if (!nEl && op.livro) barras.push(el.querySelector<HTMLElement>(':scope > i:last-child')!);
          if (nEl) anima(nEl, [{ borderBottomColor: 'transparent' }, { borderBottomColor: 'currentColor' }], { duration: 260, delay: tIni + DUR * .8 });
        } else novos.push(el);
      }
      function mede(el: HTMLElement, e: { de: Ref[]; atravessa?: boolean; antes?: string }) {
        const de = e.de.map(elDe).filter((z): z is HTMLElement => !!z);
        return { el, de, atravessa: !!e.atravessa, antes: e.antes, grupo: e.de.map((r) => `${r.l}:${r.i}:${r.p || ''}:${r.s ?? ''}`).join('|') };
      }
      const rects = new Map<HTMLElement, DOMRect>();
      for (const m of medidas) { rects.set(m.el, caixa(m.el)); for (const d of m.de) rects.set(d, caixa(d)); }
      const base = Math.max(tIni, tR);
      let ordemCruza = 0;
      // conta feita: os mesmos pedaços de origem alimentam um alvo só (o resultado, com o sinal): um voo por grupo
      const grupos = new Map<string, typeof medidas>();
      // no livro, o resultado que vem de um número só também nasce no lugar (√64 vira 8): andando, passaria por cima da conta
      const letras = (e: HTMLElement) => (e.textContent || '').trim();
      const nasce = (m: (typeof medidas)[number]) => m.de.length > 1 || (!!op.livro && p.tipo === 'resultado' && m.antes == null && letras(m.el) !== letras(m.de[0]));
      for (const m of medidas) if (nasce(m)) { const g = grupos.get(m.grupo) || []; g.push(m); grupos.set(m.grupo, g); }
      for (const [, ms] of grupos) {
        const cruza = ms.some((m) => m.atravessa);
        const atraso = base + (cruza ? ordemCruza * 220 : 0);
        const T = ms.map((m) => rects.get(m.el)!);
        const alvoX = (Math.min(...T.map((r) => r.left)) + Math.max(...T.map((r) => r.right))) / 2;
        const alvoY = Math.min(...T.map((r) => r.top));
        ms[0].de.forEach((d, j) => {
          const S = rects.get(d)!;
          const g = fantasma(d, null, S);
          const gx = alvoX - (S.left + S.width / 2), gy = alvoY - S.top;
          const k1: Keyframe = { opacity: 1, transform: 'none', offset: .02, ...halo(true) };
          if (cruza) k1.color = caneta;
          anima(g, [
            { opacity: 0, transform: 'none', offset: 0, ...halo(true) }, k1,
            { opacity: .95, transform: `translate(${gx * .5}px,${gy * .5 - (op.livro ? (Math.abs(gy) < 8 ? 18 : 0) : cruza ? 34 : 12)}px)`, offset: .5, ...halo(true) },
            { opacity: 0, transform: `translate(${gx}px,${gy}px) scale(.6)`, offset: 1, ...halo(true) },
          ], { duration: DUR * .85, delay: atraso + j * 40, easing: VOO });
        });
        for (const m of ms) {
          anima(m.el, [
            { opacity: 0, transform: 'scale(.5)', offset: 0 },
            { opacity: 0, transform: 'scale(.5)', offset: .7 },
            { opacity: 1, transform: 'scale(1.18)', color: caneta, offset: .86 },
            { opacity: 1, transform: 'none', color: caneta, offset: 1 },
          ], { duration: DUR + 260, delay: atraso, easing: CURVA });
          anima(m.el, [{ color: caneta }, { color: caneta, offset: .5 }, {}], { duration: 1000, delay: atraso + DUR + 260, fill: 'none' });
        }
        if (cruza) ordemCruza++;
        ultimo = Math.max(ultimo, atraso + DUR + 260);
      }
      // no livro, termos vizinhos que atravessam andam em bloco ("− 2x", "(10 − x)"): um atrás do outro, eles se embolavam no vão
      const vizinho = (a: HTMLElement, b: HTMLElement) => {
        const [k, mesmo] = a.dataset.s != null && b.dataset.s != null ? ['s', a.parentElement === b.parentElement] : ['i', a.dataset.i != null && b.dataset.i != null];
        const d = Number(b.dataset[k as string]) - Number(a.dataset[k as string]);
        return !!mesmo && d > 0 && d <= 2;
      };
      let bloco: { ult: HTMLElement; T: DOMRect } | null = null;
      for (const m of medidas) {
        if (nasce(m)) continue;
        const T = rects.get(m.el)!;
        const S = rects.get(m.de[0])!;
        const cruza = m.atravessa;
        const dy = S.top - T.top, vao = !!op.livro && cruza && Math.abs(dy) > 24;
        if (!vao) bloco = null;
        else if (bloco && vizinho(bloco.ult, m.el)) { ordemCruza--; bloco.ult = m.el; }
        else bloco = { ult: m.el, T };
        // vários termos saindo de uma peça só (o denominador inteiro; o sinal, que sai do próprio número): saem lado a lado, como vão ficar
        const irmaos = vao ? medidas.filter((x) => x.de.length === 1 && x.de[0] === m.de[0] && x.atravessa) : [m];
        const dx = S.left - (irmaos.length > 1 ? rects.get((irmaos.find((x) => x.antes == null) || irmaos[0]).el)! : T).left;
        const atraso = base + (vao ? DUR * .6 : 0) + (cruza ? ordemCruza * 220 : 0);
        // na mesma linha do livro, o termo passa por cima do "=" que já está escrito
        const alto = cruza ? -Math.max(26, Math.min(56, Math.abs(dx) * .18)) : op.livro && Math.abs(dy) < 24 && Math.abs(dx) > 30 ? -24 : -6;
        if (vao) {
          // desce até o vão entre as duas linhas, anda de lado e só então entra no lugar; o sinal que troca muda no meio do vão
          const yv = Math.sign(dy) * Math.min(Math.abs(dy), 60) / 2, pos = (x: number, y: number, k = 1) => `translate(${x}px,${y}px)${k === 1 ? '' : ` scale(${k})`}`;
          const cor = { color: caneta };
          // quem vai para baixo da fração chega pela direita dela: descendo reto, passaria por cima do número de cima
          const den = m.el.closest<HTMLElement>('[data-p="d"]')?.parentElement, lado = den ? caixa(den).right - bloco!.T.left + 4 : 0;
          if (m.antes != null) {
            // o sinal sai do lado esquerdo do número, e não de cima dele
            const g = fantasma(m.el, m.antes, new DOMRect(T.left + dx, S.top, T.width, S.height)), gx = -dx;
            anima(g, [
              { opacity: 0, transform: 'none', offset: 0, ...cor, ...halo(true) }, { opacity: 1, transform: 'none', offset: .02, ...cor, ...halo(true) },
              { opacity: 1, transform: pos(0, yv - dy), offset: .3, ...cor, ...halo(true) }, { opacity: 1, transform: pos(gx / 2, yv - dy), offset: .5, ...cor, ...halo(true) },
              { opacity: 0, transform: pos(gx / 2, yv - dy, .6), offset: .56, ...cor, ...halo(true) }, { opacity: 0, transform: pos(gx / 2, yv - dy, .6), offset: 1, ...cor, ...halo(true) },
            ], { duration: DUR, delay: atraso, easing: 'linear' });
            anima(m.el, [
              { opacity: 0, transform: pos(dx / 2, yv, .6), offset: 0, ...cor, ...halo(true) }, { opacity: 0, transform: pos(dx / 2, yv, .6), offset: .5, ...cor, ...halo(true) },
              { opacity: 1, transform: pos(dx / 2, yv, 1.25), offset: .57, ...cor, ...halo(true) }, { opacity: 1, transform: pos(0, yv), offset: .76, ...cor, ...halo(true) },
              { opacity: 1, transform: 'none', offset: .97, ...cor, ...halo(true) }, { opacity: 1, transform: 'none', offset: 1, ...cor, ...halo(false) },
            ], { duration: DUR, delay: atraso, easing: 'linear' });
          } else {
            anima(m.el, [
              { opacity: 0, transform: pos(dx, dy), offset: 0, ...cor, ...halo(true) }, { opacity: 1, transform: pos(dx, dy), offset: .02, ...cor, ...halo(true) },
              { opacity: 1, transform: pos(dx, yv), offset: .3, ...cor, ...halo(true) }, ...(den ? [] : [.5, .57].map((offset) => ({ opacity: 1, transform: pos(dx / 2, yv), offset, ...cor, ...halo(true) }))), { opacity: 1, transform: pos(lado, yv), offset: den ? .62 : .76, ...cor, ...halo(true) },
              ...(den ? [{ opacity: 1, transform: pos(lado, 0), offset: .84, ...cor, ...halo(true) }] : []),
              { opacity: 1, transform: 'none', offset: .97, ...cor, ...halo(true) }, { opacity: 1, transform: 'none', offset: 1, ...cor, ...halo(false) },
            ], { duration: DUR, delay: atraso, easing: 'linear' });
          }
        } else if (m.antes == null) {
          const kf: Keyframe[] = [
            { opacity: 0, transform: `translate(${dx}px,${dy}px)`, offset: 0, ...halo(true) },
            { opacity: 1, transform: `translate(${dx}px,${dy}px)`, offset: .02, ...halo(true) },
            { opacity: 1, transform: `translate(${dx / 2}px,${dy / 2 + alto}px)`, offset: .5, ...halo(true) },
            { opacity: 1, transform: 'none', offset: .97, ...halo(true) },
            { opacity: 1, transform: 'none', offset: 1, ...halo(false) },
          ];
          if (cruza) for (const x of kf) x.color = caneta;
          anima(m.el, kf, { duration: DUR, delay: atraso, easing: VOO });
        } else {
          // sinal que troca no meio do caminho: o antigo (fantasma) vai até a metade e some; o novo aparece no lugar
          const g = fantasma(m.el, m.antes, S);
          const gx = T.left - S.left, gy = T.top - S.top;
          anima(g, [
            { opacity: 0, transform: 'none', color: caneta, offset: 0, ...halo(true) },
            { opacity: 1, transform: 'none', color: caneta, offset: .02, ...halo(true) },
            { opacity: 1, transform: `translate(${gx / 2}px,${gy / 2 + alto}px)`, color: caneta, offset: .5, ...halo(true) },
            { opacity: 0, transform: `translate(${gx / 2}px,${gy / 2 + alto}px) scale(.6)`, color: caneta, offset: .58, ...halo(true) },
            { opacity: 0, transform: `translate(${gx}px,${gy}px)`, color: caneta, offset: 1, ...halo(true) },
          ], { duration: DUR, delay: atraso, easing: VOO });
          anima(m.el, [
            { opacity: 0, transform: `translate(${dx / 2}px,${dy / 2 + alto}px) scale(.6)`, color: caneta, offset: 0, ...halo(true) },
            { opacity: 0, transform: `translate(${dx / 2}px,${dy / 2 + alto}px) scale(.6)`, color: caneta, offset: .5, ...halo(true) },
            { opacity: 1, transform: `translate(${dx / 2}px,${dy / 2 + alto}px) scale(1.25)`, color: caneta, offset: .6, ...halo(true) },
            { opacity: 1, transform: 'none', color: caneta, offset: .97, ...halo(true) },
            { opacity: 1, transform: 'none', color: caneta, offset: 1, ...halo(false) },
          ], { duration: DUR, delay: atraso, easing: VOO });
        }
        if (cruza) anima(m.el, [{ color: caneta }, { color: caneta, offset: .6 }, {}], { duration: 900, delay: atraso + DUR, fill: 'none' });
        if (cruza) ordemCruza++;
        ultimo = Math.max(ultimo, atraso + DUR);
      }
      // no livro, a barra da fração é a borda da parte de baixo: só aparece quando as partes chegaram
      for (const b of barras) anima(b, [{ borderTopColor: 'transparent' }, { borderTopColor: 'var(--cad-tinta)' }], { duration: 260, delay: ultimo - 60 });
      // o que é novo (o "=" de uma conta, uma unidade) é escrito depois que os termos chegam
      let tN = ultimo + 80;
      for (const el of novos) tN += escreve(el, tN);
      t = tN + 200;
      while (q < ordem.length && ordem[q] < p.fim) q++;
    }
    return t;
  }

  /* ------------------------------------------------------------------ processo (Biologia, Química, Física) */
  function animaDiagrama(linhaEl: HTMLElement, tipo: string, t0: number): number {
    let t = t0;
    const pecas = [...linhaEl.querySelectorAll<HTMLElement>(':scope > [data-k]')];
    const traco = (seta: HTMLElement, quando: number) => {
      const path = seta.querySelector<SVGPathElement>('path');
      anima(seta, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: quando });
      if (path) anima(path, [{ strokeDashoffset: 60 }, { strokeDashoffset: 0 }], { duration: 420, delay: quando, easing: CURVA });
    };
    if (tipo === 'reacao') {
      // os reagentes entram; depois se juntam (vão em direção à seta) e os produtos saem do outro lado
      const seta = pecas.find((p) => p.classList.contains('dg-seta'));
      const reag = pecas.filter((p) => p.dataset.lado === '0' || (seta && pecas.indexOf(p) < pecas.indexOf(seta) && !p.classList.contains('dg-seta')));
      const prod = pecas.filter((p) => seta && pecas.indexOf(p) > pecas.indexOf(seta));
      const rotulo = pecas.filter((p) => p.classList.contains('dg-rotulo'));
      for (const r of rotulo) { surge(r, t); t += 200; }
      const reagItens = reag.filter((p) => !p.classList.contains('dg-rotulo'));
      for (const r of reagItens) { surge(r, t); t += 220; }
      t += 200;
      if (seta) {
        const S = caixa(seta);
        // juntam-se: cada reagente desliza até perto da seta e volta (choque), enquanto a seta é traçada
        for (const r of reagItens.filter((p) => p.classList.contains('dg-item'))) {
          const R = caixa(r);
          const dx = (S.left - (R.left + R.width / 2)) * .35;
          anima(r, [{ transform: 'none' }, { transform: `translateX(${dx}px) scale(.94)`, offset: .45 }, { transform: 'none' }], { duration: 760, delay: t, easing: VOO, fill: 'none' });
          acende(r, t, 760);
        }
        traco(seta, t + 320);
        t += 760;
        // os produtos nascem da seta
        for (const p2 of prod) {
          const R = caixa(p2);
          const dx = S.left + S.width / 2 - (R.left + R.width / 2);
          anima(p2, [{ opacity: 0, transform: `translateX(${dx}px) scale(.4)` }, { opacity: 1, transform: 'none' }], { duration: 560, delay: t, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
          if (p2.classList.contains('dg-item')) acende(p2, t + 420, 800);
          t += 160;
        }
        t += 500;
      }
      // os coeficientes acertam a equação: entram por último, de cima, na cor da caneta
      const coefs = [...linhaEl.querySelectorAll<HTMLElement>('.dg-coef')];
      coefs.forEach((c, j) => {
        anima(c, [{ opacity: 0, transform: 'translateY(-14px) scale(.4)', color: caneta }, { opacity: 1, transform: 'translateY(1px) scale(1.25)', color: caneta, offset: .7 }, { opacity: 1, transform: 'none', color: caneta }], { duration: 480, delay: t + j * 200, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
        anima(c, [{ color: caneta }, {}], { duration: 900, delay: t + j * 200 + 480, fill: 'none' });
      });
      if (coefs.length) t += 480 + coefs.length * 200;
      return t;
    }
    if (tipo === 'contraste') {
      for (const p of pecas) {
        const lado = p.dataset.lado;
        if (p.classList.contains('dg-vs')) { surge(p, t, 'scale(.3) rotate(-30deg)'); t += 260; continue; }
        if (p.classList.contains('dg-item')) { anima(p, [{ opacity: 0, transform: `translateX(${lado === '1' ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: t, easing: CURVA }); t += 360; continue; }
        anima(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: t });
      }
      return t + 200;
    }
    // fluxo, cadeia, pares e etapas: cada peça entra na ordem; a seta (ou a ligação) é traçada antes da peça seguinte;
    // a etapa que entra acende. No fluxo, um ponto corre pela seta e a etapa nova sai da anterior (o processo anda).
    let anterior: HTMLElement | null = null;
    let viaSeta = false;
    for (const p of pecas) {
      if (p.classList.contains('dg-seta')) {
        traco(p, t);
        if (tipo === 'fluxo' || tipo === 'pares') { ponto(p, t + 60); viaSeta = true; }
        t += 380; continue;
      }
      if (p.classList.contains('dg-liga')) { anima(p, [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: t, easing: CURVA }); t += 200; continue; }
      if (p.classList.contains('dg-div') || p.classList.contains('dg-mais')) { anima(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: t }); continue; }
      if (p.classList.contains('dg-rotulo')) { surge(p, t, 'translateY(4px)'); t += 260; continue; }
      if (p.classList.contains('dg-valor')) {
        // o valor chega ao rótulo, vindo da direita
        anima(p, [{ opacity: 0, transform: 'translateX(32px)' }, { opacity: 1, transform: 'translateX(-3px)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: t, easing: VOO });
        acende(p, t + 360, 800); t += 560; anterior = p; continue;
      }
      const n = (p.textContent || '').length;
      const d = tipo === 'etapas' ? Math.max(420, Math.min(1300, 200 + n * 9)) : 420;
      if (tipo === 'etapas') {
        anima(p, [{ opacity: 0, transform: 'translateX(-10px)', clipPath: 'inset(-.3em 100% -.3em -.3em)' }, { opacity: 1, transform: 'none', clipPath: 'inset(-.3em -.3em -.3em -.3em)' }], { duration: d, delay: t, easing: CURVA });
        // o ponto da etapa acende e o fio que a liga à anterior é traçado
        anima(p, [{ transform: 'scale(0)', backgroundColor: caneta }, { transform: 'scale(1.4)', backgroundColor: caneta, offset: .6 }, { transform: 'scale(1)' }], { duration: 520, delay: t, pseudoElement: '::before' });
        anima(p, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 420, delay: t, easing: CURVA, pseudoElement: '::after' });
        anima(p, [{ backgroundColor: 'transparent' }, { backgroundColor: marcaCor, offset: .3 }, { backgroundColor: 'transparent' }], { duration: 1200, delay: t + d * .5, fill: 'none' });
        t += d + 260;
      } else if (tipo === 'fluxo' && anterior && viaSeta) {
        // a etapa seguinte sai de dentro da anterior e desliza, pela seta, até o seu lugar
        const A = caixa(anterior), P = caixa(p);
        const dx = A.left + A.width / 2 - (P.left + P.width / 2), dy = A.top - P.top;
        anima(p, [
          { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.55)` },
          { opacity: 1, transform: `translate(${dx * .35}px,${dy * .35}px) scale(.85)`, offset: .35 },
          { opacity: 1, transform: 'none' },
        ], { duration: 620, delay: t - 200, easing: VOO });
        acende(p, t + 360, 800);
        t += 560;
      } else {
        surge(p, t);
        acende(p, t + 200, 800);
        t += d;
      }
      anterior = p; viaSeta = false;
    }
    return t + 150;
  }

  /** um ponto corre pela seta, da etapa de antes para a seguinte */
  function ponto(seta: HTMLElement, quando: number) {
    const S = caixa(seta);
    const g = document.createElement('span');
    g.className = 'ra-ponto';
    g.setAttribute('aria-hidden', 'true');
    Object.assign(g.style, { left: `${S.left - rf.left}px`, top: `${S.top - rf.top + S.height / 2 - 4}px` });
    camada.appendChild(g); fantasmas.push(g);
    // seta deitada (etapas lado a lado) ou em pé (no celular, etapas uma embaixo da outra)
    const pe = S.height > S.width;
    if (pe) Object.assign(g.style, { left: `${S.left - rf.left + S.width / 2 - 4}px`, top: `${S.top - rf.top}px` });
    const tr = (f: number) => (pe ? `translateY(${S.height * f}px)` : `translateX(${S.width * f}px)`);
    anima(g, [{ opacity: 0, transform: tr(0) }, { opacity: 1, transform: tr(.2), offset: .15 }, { opacity: 1, transform: tr(.85), offset: .85 }, { opacity: 0, transform: tr(1) }], { duration: 520, delay: quando, easing: 'linear' });
  }

  /** quadro de Punnett montando: os pais entram, os gametas se separam e vão para as bordas, cada casa recebe um
   *  gameta de cada pai (os dois voam até ela) e o filho aparece; as casas citadas no passo acendem */
  function animaPunnett(pn: HTMLElement, t0: number): number {
    let t = t0 + 120;
    const pais = [...pn.querySelectorAll<HTMLElement>('.pn-pai')];
    const grade = pn.querySelector<HTMLElement>('.pn-grade');
    const pr = new Map<string, DOMRect>();
    pais.forEach((p) => pr.set(p.dataset.pai || '', caixa(p)));
    anima(pn, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: t });
    pais.forEach((p, j) => surge(p, t + j * 160));
    pn.querySelectorAll<HTMLElement>('.pn-x').forEach((x) => surge(x, t + 80, 'scale(.3) rotate(-30deg)'));
    t += 520;
    if (grade) anima(grade, [{ opacity: 0, clipPath: 'inset(0 100% 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: t, easing: CURVA });
    t += 300;
    // gametas: saem do genótipo de cada pai e vão para a borda (colunas: o da esquerda; linhas: o da direita)
    const gs = [...pn.querySelectorAll<HTMLElement>('.pn-g')];
    const gr = new Map<HTMLElement, DOMRect>();
    gs.forEach((g) => gr.set(g, caixa(g)));
    gs.forEach((g, j) => {
      const P = pr.get(g.dataset.de || '0'), G = gr.get(g)!;
      if (!P) { surge(g, t + j * 110); return; }
      const dx = P.left + P.width / 2 - (G.left + G.width / 2), dy = P.top + P.height / 2 - (G.top + G.height / 2);
      anima(g, [
        { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.7)`, color: caneta, ...halo(true) },
        { opacity: 1, transform: `translate(${dx}px,${dy}px) scale(.9)`, color: caneta, offset: .12, ...halo(true) },
        { opacity: 1, transform: 'none', color: caneta, offset: .96, ...halo(true) },
        { opacity: 1, transform: 'none', ...halo(false) },
      ], { duration: 720, delay: t + j * 110, easing: VOO });
    });
    t += 720 + gs.length * 110;
    // cada casa: um gameta de cima e um do lado voam até ela; o filho aparece
    const cs = [...pn.querySelectorAll<HTMLElement>('.pn-c')];
    const cr = new Map<HTMLElement, DOMRect>();
    cs.forEach((c) => cr.set(c, caixa(c)));
    const passoCasa = cs.length > 4 ? 120 : 260;
    cs.forEach((c, j) => {
      const C = cr.get(c)!;
      const q = t + j * passoCasa;
      for (const sel of [`.pn-g[data-c="${c.dataset.c}"]`, `.pn-g[data-r="${c.dataset.r}"]`]) {
        const h = pn.querySelector<HTMLElement>(sel);
        if (!h) continue;
        const H = gr.get(h)!;
        const g = fantasma(h, null, H);
        const gx = C.left + C.width / 2 - (H.left + H.width / 2), gy = C.top + C.height / 2 - (H.top + H.height / 2);
        anima(g, [
          { opacity: 0, transform: 'none', ...halo(true) },
          { opacity: 1, transform: 'none', offset: .1, ...halo(true) },
          { opacity: 1, transform: `translate(${gx}px,${gy}px) scale(.85)`, offset: .8, ...halo(true) },
          { opacity: 0, transform: `translate(${gx}px,${gy}px) scale(.6)`, ...halo(true) },
        ], { duration: 560, delay: q, easing: VOO });
      }
      anima(c, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(.5)', offset: .55 }, { opacity: 1, transform: 'scale(1.15)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 760, delay: q, easing: CURVA });
    });
    t += 760 + cs.length * passoCasa;
    const alvos = cs.filter((c) => c.classList.contains('pn-alvo'));
    alvos.forEach((c, j) => anima(c, [{ transform: 'none' }, { transform: 'scale(1.12)', offset: .4 }, { transform: 'none' }], { duration: 600, delay: t + j * 120, easing: CURVA }));
    if (alvos.length) t += 600 + alvos.length * 120;
    return t;
  }

  // a explicação do passo aparece depois da conta
  let leitura = 600;
  if (porque) {
    anima(porque, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: t, easing: CURVA });
    const letras = (porque.textContent || '').length, el = porque as HTMLElement;
    leitura = Math.max(900, Math.min(2800, 300 + letras * 22));
    // explicação mais alta que a folha: a folha desce linha a linha, no tempo de ler, até o fim (antes trocava de passo no meio do texto)
    const cabe = folha.clientHeight, ate = el.offsetTop + el.offsetHeight + 14 - cabe, de = Math.max(0, Math.min(el.offsetTop - 8, ate));
    if (folha.classList.contains('ra-folha') && ate > de + 2) {
      leitura = Math.max(leitura, 300 + letras * 36);
      const passos = Math.ceil((ate - de) / 27), ini = t + leitura * Math.min(0.6, (0.7 * cabe) / el.offsetHeight), fimLer = t + leitura * 0.95;
      const vai = (topo: number, quando: number) => {
        const a = anima(passoEl, [], { duration: 1, delay: quando, fill: 'none' });
        if (a) a.onfinish = () => { if (!naMao) try { folha.scrollTo({ top: topo, behavior: 'smooth' }); } catch { /* sem rolagem */ } };
      };
      vai(de, t);
      for (let i = 1; i <= passos; i++) vai(de + ((ate - de) * i) / passos, ini + ((fimLer - ini) * i) / passos);
    } else segue(porque, t);
  }
  const relogio = anima(passoEl, [], { duration: t + leitura, fill: 'none' });
  const termina = (ok: boolean) => {
    if (acabou) return; acabou = true; limpa();
    resolve(ok);
  };
  if (relogio) relogio.onfinish = () => termina(true);
  else termina(true);
  return {
    pausa() { paraTodas(vivas); },
    toca() { segueTodas(vivas); },
    velocidade(v: number) { ritmo = v; for (const a of vivas) { try { a.updatePlaybackRate(v); } catch { /* ok */ } } },
    cancela() { termina(false); },
    fim,
    naMao: () => naMao,
  };
}

/* ============================================================== cena dos slides da revisão (comandos 24 e 26–31)
 * Mesmas regras do passo da conta: o DOM é o estado final; só opacity, transform e clip-path se mexem, e no fim (ou ao
 * cancelar) as animações são canceladas, ficando o DOM intacto. */

function controleDe(vivas: Animation[], total: number, el: HTMLElement): Controle {
  let acabou = false;
  let resolve: (v: boolean) => void = () => {};
  const fim = new Promise<boolean>((r) => { resolve = r; });
  const termina = (ok: boolean) => { if (acabou) return; acabou = true; for (const a of vivas) { try { a.cancel(); } catch { /* ok */ } } resolve(ok); };
  const rel = el.animate ? el.animate([], { duration: Math.max(1, total), fill: 'none' }) : null;
  if (rel) { vivas.push(rel); rel.onfinish = () => termina(true); } else termina(true);
  return {
    pausa() { paraTodas(vivas); },
    toca() { segueTodas(vivas); },
    velocidade(v: number) { for (const a of vivas) { try { a.updatePlaybackRate(v); } catch { /* ok */ } } },
    cancela() { termina(false); },
    fim,
  };
}

/** A imagem do slide entra: surge e assenta (leve aproximação), como quem põe a foto na mesa. */
export function animaEntrada(el: HTMLElement, atraso = 0): Controle {
  const vivas: Animation[] = [];
  if (el.animate) vivas.push(el.animate([{ opacity: 0, transform: 'scale(1.035)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: atraso, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
  return controleDe(vivas, atraso + 900, el);
}

/** Escreve à mão, da esquerda para a direita, cada linha de `sel` dentro de `el`, uma depois da outra (fórmula, frase-chave). */
export function animaEscrita(el: HTMLElement, sel = '.fm-linha', atraso = 0): Controle {
  const vivas: Animation[] = [];
  const linhas = [...el.querySelectorAll<HTMLElement>(sel)];
  if (!linhas.length) linhas.push(el);
  let t = atraso;
  for (const l of linhas) {
    const n = Math.max(1, (l.textContent || '').trim().length);
    const d = Math.max(380, Math.min(1500, 120 + n * 38));
    if (l.animate) vivas.push(l.animate([{ clipPath: 'inset(-.5em 100% -.5em -.3em)' }, { clipPath: 'inset(-.5em -.3em -.5em -.3em)' }], { duration: d, delay: t, easing: 'linear', fill: 'both' }));
    t += d + 120;
  }
  return controleDe(vivas, t, el);
}
