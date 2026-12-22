/**
 * FICHÁRIO: o risco das contas do exemplo à mão (como o caderno do livro fazia): o número riscado leva um traço em
 * diagonal na caneta de correção e o valor novo fica em cima ou embaixo dele, numa pauta a mais. O que se risca vem dos
 * dados da lição (`passos[].risca`). Se o trecho não for achado, a conta só não ganha o risco.
 */
import type { ExemploLicao } from '../../../logica/revisaoLivro';

/** envolve a n-ésima ocorrência de `texto` (fora do que já foi riscado e do texto só de leitor de tela) num <span class="lv-rk"> */
function envolve(raiz: HTMLElement, texto: string, n = 0): HTMLElement | null {
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  let no: Node | null, k = 0;
  while ((no = w.nextNode())) {
    const t = no as Text;
    if (t.parentElement?.closest('.lv-rk,.lv-rv,.sr')) continue;
    let i = t.nodeValue!.indexOf(texto);
    while (i >= 0) {
      if (k === n) { const alvo = t.splitText(i); alvo.splitText(texto.length); const el = document.createElement('span'); el.className = 'lv-rk'; alvo.parentNode!.replaceChild(el, alvo); el.append(alvo); return el; }
      k++; i = t.nodeValue!.indexOf(texto, i + 1);
    }
  }
  return null;
}

/** Risca as contas da ficha "Exemplo, à mão". Pode ser chamada a cada desenho: o que já foi riscado não é riscado de novo.
 *  `nEx` = quantos passos já foram escritos (o risco de um passo anterior aparece quando o passo que o pede é escrito). */
export function aplicaRiscas(ficha: HTMLElement, ex: ExemploLicao, nEx: number): void {
  const linha = (k: number) => ficha.querySelector<HTMLElement>(`.lv-ex-l[data-exlinha="${k}"]`);
  const seg = (k: number, j: number) => linha(k)?.querySelectorAll<HTMLElement>('.lv-conta .lv-sg')[j] || null;
  ex.passos.forEach((p, k) => {
    const r = p.risca;
    if (!r) return;
    if (r.itens) {
      const alvo = seg(k, r.seg || 0);
      if (alvo && !alvo.dataset.riscado) {
        alvo.dataset.riscado = '1';
        for (const [t, val, pos, n] of r.itens) {
          const e = envolve(alvo, t, n || 0);
          if (e && val) { const i = document.createElement('i'); i.className = 'lv-rv' + (pos ? ' lv-' + pos : ''); i.setAttribute('aria-hidden', 'true'); i.textContent = val; e.appendChild(i); }
        }
      }
    }
    if (r.antes) {
      const alvo = seg(r.antes.passo, r.antes.seg);
      let e = alvo?.querySelector<HTMLElement>(`.lv-rk.lv-longo[data-de="${k}"]`) || null;
      if (!e && alvo) { e = envolve(alvo, r.antes.t, 0); if (e) { e.classList.add('lv-longo'); e.dataset.de = String(k); e.style.setProperty('--d1', k * .45 + 's'); } }
      if (e) { e.classList.toggle('lv-on', k < nEx); e.classList.toggle('lv-novo', !!linha(k)?.classList.contains('lv-novo')); }
    }
  });
}

/** "Escrever de novo": as contas e a resposta são escritas de novo, uma depois da outra, e o risco volta depois de cada conta. */
export function escreveDeNovo(ficha: HTMLElement): void {
  ficha.querySelectorAll<HTMLElement>('.lv-conta, .lv-resp').forEach((el, k) => {
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `lv-f-escreve .7s ${k * .45}s steps(24,end) both`;
    el.closest<HTMLElement>('.lv-ex-l')?.style.setProperty('--d0', k * .45 + 's');
  });
  ficha.querySelectorAll('.lv-novo').forEach((x) => x.classList.remove('lv-novo'));
  ficha.classList.remove('lv-reesc'); void ficha.offsetWidth; ficha.classList.add('lv-reesc');
}
