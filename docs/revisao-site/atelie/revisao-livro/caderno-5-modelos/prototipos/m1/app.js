// LIVRO DE REVISÃO · MODELO 1: CADERNO DE ESPIRAL (protótipo navegável, JS puro)
// Telas: ?t=topico | mapa | abre (parada 1, só a pergunta) | licao (parada 5 inteira) | exemplo (parada 2 inteira)  (e &tema=escuro).
// Extra: ?t=parada&p=1..10 (&passo=N ou &tudo=1)
// Conteúdo: ../comum/conteudo.js (lição M10.4) e ../comum/dados-reais.js (tópico M01.1 e números reais). Nada é alterado.
// Correção 1 (20/12/2026, revisão independente r1): cada folha = .rola (conteúdo, rola por dentro se faltar altura) + .fixo
// (botões e fólio, sempre à vista); os blocos procuram a página onde cabem (o "Guarde" e o "Cuidado" podem se separar);
// a página que sobra recebe "Nesta parada", "Para lembrar" e "Suas anotações" (nenhuma coluna com mais de 5 pautas vazias).
// Correção 2 (20/12/2026, revisão r2): a linha de baixo só desce quando as frações se cruzam, e a quebra cai num fim de frase;
// a dobra da página que rola nunca corta fração (sobe até 3 pautas) e o fim do que rola cai numa pauta; em 1280/1366 a conta do
// passo curto sobe para a linha do texto; a legenda da figura é medida a cada mudança; "Suas anotações" é um bloco só por página
// dupla (a direita continua o texto da esquerda); "Na prova" entra nas paradas; o palpite volta inteiro; mapa de 1280 com a
// parada 6 à esquerda; tópico de 1280/1366 com o aviso no pé.
// Correção 3 (20/12/2026, revisão r3): "Suas anotações" só com pauta livre em cima, rótulo e 2 linhas ou mais (4 pautas); os respiros
// que saíram para a página caber voltam ao "Guarde", ao texto, ao "Cuidado" (devolve); bloco de sobra só entra com o próprio respiro;
// "Na prova" na abertura da parada e só onde a página sobra de verdade (10 linhas); "A seguir" sempre com pauta livre em cima;
// expressão de matemática nunca se parte no fim da linha (junta: milhar, função e argumento, igualdade com fração num grupo .nw);
// "Guarde" com fração num bloco só de marca-texto; dobra com recorte de até 7 px (a ponta da raiz não faz a dobra subir).
// Correção 4 (21/12/2026, revisão r4): o marca-texto ("Guarde", "Para lembrar") tem sempre uma pauta livre entre ele e os botões (fimG,
// terminaEmMarca; sem lugar à esquerda, o "Guarde" fecha a direita e o "Cuidado" fica à esquerda); "Guarde" de duas frases quebra entre
// elas (frase); a conta à mão fica fora de junta(); o bloco alto do marca-texto começa na tinta, não na caixa da letra (tintaTopo);
// "Na prova" entra na abertura antes de a figura crescer (1280).
(function () {
  'use strict';
  const LI = window.LICAO, D = window.DADOS_REAIS, TP = D.topico, EX = D.licao_extra, B = LI.blocos, N = B.length;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const raiz = document.documentElement, palco = $('#palco'), fe = $('#fe'), fd = $('#fd'), abas = $('#abas');
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAUTA = 30, NS = 'http://www.w3.org/2000/svg';
  const SETA = '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="m1.5 1.5 6 6.5-6 6.5"/></svg>';
  const SETINHA = '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="m1 1 5 5-5 5"/></svg>';
  const SETINHA_E = '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M6 1 1 6l5 5"/></svg>';
  const ICO_CUID = '<svg viewBox="0 0 18 17" aria-hidden="true"><path d="M9 1.6 16.6 15H1.4Z"/><path d="M9 6.6v4"/><path d="M9 12.9v.2"/></svg>';
  const ICO_LAPIS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5l.6-3 7.6-7.6a1.4 1.4 0 0 1 2 0l.4.4a1.4 1.4 0 0 1 0 2l-7.6 7.6z"/><path d="M9.6 4 12 6.4"/></svg>';
  const VISTO = '<svg viewBox="0 0 13 11" role="img" aria-label="feito"><path d="M1.5 6 5 9.2 11.5 1.8"/></svg>';
  const SI = '<svg class="seta-i" viewBox="0 0 7 12" aria-hidden="true"><path d="m1 1 5 5-5 5"/></svg>';
  const MAIS = '<button class="mais" type="button" data-livre data-mais aria-label="continua abaixo" title="Esta página continua abaixo">continua <svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4"/></svg></button>';
  const guarda = { le: (k, d) => { try { const v = localStorage.getItem('aprendice.m1.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, poe: (k, v) => { try { localStorage.setItem('aprendice.m1.' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento: segue sem salvar */ } } };

  /* ---------- estado e endereço ---------- */
  const q0 = new URLSearchParams(location.search);
  let escuro = q0.get('tema') === 'escuro';
  let est = leEndereco();
  let prog = guarda.le('prog', {});          // parada (id) -> 'ok' | 'dep'
  let figura = null, animando = null, ultTela = '', novoEl = null;
  function leEndereco() {
    const q = new URLSearchParams(location.search), t = q.get('t');
    if (t === 'mapa') return { t: 'mapa' };
    if (t === 'abre') return { t: 'parada', n: 1, passo: 0, tudo: false, apelido: 'abre' };
    if (t === 'licao') return { t: 'parada', n: 5, passo: 99, tudo: true, apelido: 'licao' };
    if (t === 'exemplo') return { t: 'parada', n: 2, passo: 99, tudo: true, apelido: 'exemplo' };
    if (t === 'parada') return { t: 'parada', n: Math.min(N, Math.max(1, +q.get('p') || 1)), passo: +q.get('passo') || 0, tudo: q.get('tudo') === '1' };
    return { t: 'topico' };
  }
  function endereco(e) {
    const q = new URLSearchParams();
    if (e.t === 'parada') { if (e.apelido) q.set('t', e.apelido); else { q.set('t', 'parada'); q.set('p', e.n); if (e.tudo) q.set('tudo', '1'); else if (e.passo) q.set('passo', e.passo); } }
    else q.set('t', e.t);
    if (escuro) q.set('tema', 'escuro');
    return '?' + q.toString();
  }
  function vai(e, troca) {
    est = e; const u = endereco(e);
    try { troca ? history.replaceState(null, '', u) : history.pushState(null, '', u); } catch (x) { /* file:// em alguns navegadores */ }
    desenha();
  }
  addEventListener('popstate', () => { est = leEndereco(); escuro = new URLSearchParams(location.search).get('tema') === 'escuro'; aplicaTema(); desenha(); });

  /* ---------- tema ---------- */
  // o nome acessível começa pelo texto visível ("Noite"/"Dia"), como pede o WCAG 2.5.3
  function aplicaTema() { raiz.dataset.theme = escuro ? 'dark' : 'light'; const bt = $('#bt-tema'); bt.textContent = escuro ? 'Dia' : 'Noite'; bt.setAttribute('aria-label', escuro ? 'Dia: mudar para o tema claro' : 'Noite: mudar para o tema escuro'); }
  $('#bt-tema').addEventListener('click', () => { escuro = !escuro; aplicaTema(); try { history.replaceState(null, '', endereco(est)); } catch (x) { /* */ } });

  /* ---------- textos: fração empilhada, conta à mão, sinais desenhados ---------- */
  // as frações de conteudo.js chegam como <span class="fr"><span>a</span><span>b</span></span>: ganham data-frac e o miolo do numerador
  function arruma(el) {
    $$('.fr', el).forEach((f) => { f.setAttribute('data-frac', ''); const n = f.firstElementChild; if (n && !n.querySelector(':scope > .fr-i')) { const i = document.createElement('span'); i.className = 'fr-i'; while (n.firstChild) i.appendChild(n.firstChild); n.appendChild(i); } });
    return el;
  }
  // "$\frac{a}{b}+...$" (geral.json) -> conta à mão com fração empilhada; o resto é texto.
  // lado=true: a conta que abre o ponto fica à esquerda, em duas pautas, e o texto quebra ao lado dela (M10)
  function tex(s, lado) {
    let inicio = true;
    return s.split('$').map((p, i) => {
      if (i % 2 === 0) { if (p.trim()) inicio = false; return p; }
      let o = '', nivel = 0; p = p.replace(/\{,\}/g, ',').replace(/\\%/g, '%').replace(/\\neq/g, '≠');
      for (const ch of p) { if (ch === '{') nivel++; if (ch === '}') nivel--; o += nivel === 0 && (ch === '=' || ch === '+' || ch === '≠') ? ' ' + ch + ' ' : ch; }
      o = o.replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => window.Ciclo.frac(a, b));
      const m = `<span class="mao">${o}</span>`, r = lado && inicio && o.includes('class="fr"') ? `<span class="mao-lado">${m}</span>` : m;
      inicio = false; return r;
    }).join('');
  }
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  // ≈ ≠ → não existem nas fontes do site (só "−", "²", "°", "·", "×", "÷"): são desenhados. Desenho de 100 de altura = 1em,
  // linha de base em y = 84. Letra do texto (Familjen): medidas do "=" da própria fonte (barras em y 42 e 60, eixo em 51).
  // Conta à mão (Caveat): os mesmos traços de app/src/ui/maoGlifos.tsx (eixo da conta em y 63).
  const GL_TXT = { '≈': { w: 58, d: 'M5 45 Q17 35 29 42 Q41 49 53 39 M5 63 Q17 53 29 60 Q41 67 53 57' }, '≠': { w: 58, d: 'M5 42 H53 M5 60 H53 M38 29 L20 73' }, '→': { w: 64, d: 'M6 51 H58 M45 38 L58 51 L45 64' } };
  const GL_MAO = { '≈': { w: 66, d: 'M8 55 Q19 47 32 55 Q45 63 58 54 M8 71 Q19 63 32 71 Q45 79 58 70' }, '≠': { w: 66, d: 'M8 54 Q33 53 58 54 M8 70 Q33 69 58 70 M44 38 L22 88' }, '→': { w: 84, d: 'M6 63 Q40 61 76 63 M62 52 Q70 58 77 63 Q70 68 62 74' } };
  const NOME_GL = { '≈': 'aproximadamente', '≠': 'diferente de', '→': 'seta' };
  function sinais(el) {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/[≈≠→]/.test(n.nodeValue) && !n.parentElement.closest('textarea, svg, .rz-l') ? 1 : 2) });
    const nos = []; let n; while ((n = tw.nextNode())) nos.push(n);
    for (const no of nos) {
      const T = no.parentElement.closest('.mao, .conta') ? GL_MAO : GL_TXT, fr = document.createDocumentFragment();
      no.nodeValue.split(/([≈≠→])/).forEach((p) => {
        if (!p) return; if (!T[p]) { fr.appendChild(document.createTextNode(p)); return; }
        const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'gl'); s.setAttribute('viewBox', `0 0 ${T[p].w} 100`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', NOME_GL[p]);
        s.style.width = T[p].w / 100 + 'em'; s.innerHTML = `<path d="${T[p].d}"/>`; fr.appendChild(s);
      });
      no.replaceWith(fr);
    }
    return el;
  }
  // fração dentro da frase (r1-M2, refeito na r2-A1). A linha de baixo só desce uma pauta quando um denominador da linha de cima
  // ficaria de fato sobre ela: no texto, sobre um numerador da linha de baixo (as duas frações se cruzam na horizontal); no
  // "Guarde" (letra grande, com marca-texto), sobre qualquer letra da linha de baixo. Quando precisa descer, a frase quebra antes,
  // no primeiro fim de frase depois da última fração (". ", depois "; ", depois ": "): a pauta livre cai entre duas frases e a
  // igualdade não fica pendurada. Um espaçador de largura zero preso à 1.ª palavra da linha que desce põe a base dela na
  // 2.ª pauta; as frações dessa linha descem junto (.desce).
  function respira(el) {
    const ehG = el.classList.contains('g');
    // altura do espaçador = uma pauta + a distância do alto da linha até a linha de base desta letra (21px na Familjen 17/30)
    const sonda = document.createElement('span'); sonda.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.insertBefore(sonda, el.firstChild);
    const base0 = sonda.getBoundingClientRect().bottom - el.getBoundingClientRect().top; sonda.remove();
    for (let volta = 0; volta < 8; volta++) {
      const frs = $$('.fr', el).filter((f) => !f.closest('.mao, .conta'));
      if (!frs.length) return;
      const t0 = el.getBoundingClientRect().top, fila = (y) => Math.floor((y - t0 + 2) / PAUTA);
      // os itens da linha, em ordem: cada letra (com a fila e a largura) e cada fração
      const itens = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: (n) => (n.nodeType === 1 ? (n.classList.contains('fr') && !n.closest('.mao, .conta') ? 1 : n.closest('.fr, .mao, .conta, svg') && !n.classList.contains('mao') && !n.classList.contains('conta') ? 2 : 3) : n.parentElement.closest('.fr, svg') ? 2 : 1) });
      let n; const rg = document.createRange();
      while ((n = tw.nextNode())) {
        if (n.nodeType === 1) { const q = n.getBoundingClientRect(); itens.push({ el: n, f: fila(q.top), fr: true, l: q.left, r: q.right }); continue; }
        for (let i = 0; i < n.nodeValue.length; i++) { if (/\s/.test(n.nodeValue[i])) continue; rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getBoundingClientRect(); if (!q.height) continue; itens.push({ no: n, i, f: fila(q.top), l: q.left, r: q.right }); }
      }
      itens.forEach((x, j) => { x.j = j; });
      const naFila = (k) => itens.filter((x) => x.f === k);
      let alvo = -1;
      for (const k of [...new Set(itens.filter((x) => x.fr).map((x) => x.f))].sort((a, b) => a - b)) {
        const de = naFila(k).filter((x) => x.fr), ab = naFila(k + 1).filter((x) => ehG || x.fr);
        if (ab.some((a) => de.some((d) => a.l < d.r + 4 && d.l < a.r + 4))) { alvo = k + 1; break; }
      }
      if (alvo < 0) return;
      // onde quebrar: o primeiro fim de frase depois da última fração da linha de cima (prioridade: ponto, ponto e vírgula, dois-pontos)
      const cima = naFila(alvo - 1), ultFr = Math.max(...cima.filter((x) => x.fr).map((x) => x.j));
      const PESO = { '.': 3, '!': 3, '?': 3, ';': 2, ':': 1 };
      let corte = null;
      // (a letra depois do sinal pode estar no nó de texto seguinte: o ponto que fecha uma igualdade fica dentro do grupo .nw)
      const depDe = (no, i) => { if (i + 1 < no.nodeValue.length) return no.nodeValue[i + 1]; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); w.currentNode = no; const nx = w.nextNode(); return nx ? nx.nodeValue[0] : null; };
      for (const x of cima) {
        if (x.fr || x.j < ultFr) continue; const c = x.no.nodeValue[x.i], dep = depDe(x.no, x.i);
        if (!PESO[c] || dep == null || !/\s/.test(dep)) continue;
        const prox = itens[x.j + 1]; if (!prox || prox.fr) continue;
        if (!corte || PESO[c] > corte.peso) corte = { peso: PESO[c], pri: prox };
      }
      const pri = corte ? corte.pri : itens.find((x) => x.f === alvo), esp = document.createElement('span'), cola = document.createElement('span');
      esp.className = 'resp-fr'; esp.style.height = PAUTA + base0 + 'px'; esp.setAttribute('aria-hidden', 'true'); cola.className = 'nw';
      if (pri.fr) { pri.el.before(cola); cola.append(esp, pri.el); }
      else { // a palavra inteira vai junto com o espaçador (sem quebra entre os dois)
        const no = pri.no, ini = pri.i; let fim = ini; while (fim < no.nodeValue.length && !/\s/.test(no.nodeValue[fim])) fim++;
        const palavra = no.splitText(ini); palavra.splitText(fim - ini); palavra.before(cola); cola.append(esp, palavra);
      }
      if (corte) { const br = document.createElement('br'); br.className = 'quebra'; cola.before(br); }
      // as frações da linha que desceu vão junto (medidas de novo: com a quebra, a linha pode ter mudado)
      const t1 = el.getBoundingClientRect().top, filaEsp = Math.floor((esp.getBoundingClientRect().bottom - 5 - t1) / PAUTA);
      $$('.fr', el).filter((f) => !f.closest('.mao, .conta') && !f.classList.contains('desce')).forEach((f) => { const q = f.getBoundingClientRect(); if (Math.floor((q.top - t1 + 2) / PAUTA) === filaEsp - 1 && q.left >= esp.getBoundingClientRect().left - 1) f.classList.add('desce'); });
    }
  }
  // expressão de matemática nunca se parte no fim da linha (r2-B2, r3-M2). Só os espaços viram não separáveis; o texto é o mesmo:
  // - par de coordenadas "(0, 1)", "A(1, 0)", "(cos θ, sen θ)" e intervalo de anos "2020 a 2027" (r2-M6);
  // - milhar "1 110°" (o aluno lia "sen 1" no fim da linha);
  // - função e argumento "sen 150°", "cos θ", "sen² θ";
  // - número e unidade "4π cm", "1 raio", "π rad";
  // - igualdade inteira: os dois lados de "=", "+", "−", "·", "≈" ficam juntos ("α = 180° − θ"), e a fração empilhada fica presa
  //   aos sinais ao lado dela ("sen θ = [fração] = [fração] = y."): a igualdade vai inteira para a linha de baixo.
  const FUN = /^(sen|cos|tg)²?$/, OP = /^[=+−·≈<>≤≥]$/, UNID = /^(rad|cm|raios?|radianos?)$/;
  const limpa = (t) => t.replace(/^[(\[]+/, '').replace(/[)\].,;:!?]+$/, '');
  const ehMat = (t) => { const s = limpa(t); return !!s && s.length <= 9 && (/[\dθπα°²√]/.test(s) || /^[xykPLrA]$/.test(s) || FUN.test(s)); };
  function junta(el) {
    // (a conta à mão, .mao e .conta, já não quebra: fica de fora. Com espaços não separáveis dentro dela, o text-wrap:pretty do parágrafo
    // a tratava como uma palavra comprida e puxava a palavra de antes para a linha dela: "o mesmo ⏎ número: ¼ = 0,25 = 25%", r4-B3)
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.includes(' ') && !n.parentElement.closest('textarea, svg, .rz-l, .mao, .conta') ? 1 : 2) });
    const nos = []; let n; while ((n = tw.nextNode())) nos.push(n);
    nos.forEach((no) => {
      let v = no.nodeValue.replace(/\((−?\d+), (−?\d+)\)/g, '($1,\u00A0$2)').replace(/(\d{4}) a (\d{4})/g, '$1\u00A0a\u00A0$2')
        .replace(/\(([^()\s,]{1,4}(?: [^()\s,]{1,3})?), ([^()\s,]{1,4}(?: [^()\s,]{1,3})?)\)/g, (m, a, b) => `(${a.replace(' ', '\u00A0')},\u00A0${b.replace(' ', '\u00A0')})`);
      // palavra a palavra: o espaço entre duas peças da mesma expressão fica não separável
      const p = v.split(' ');
      v = p.reduce((acc, b, i) => {
        if (i === 0) return b; const a = p[i - 1];
        const fimFrase = /[.,;:!?]$/.test(a) && !OP.test(a);
        const liga = !fimFrase && a && b && ((OP.test(a) && ehMat(b)) || (OP.test(b) && ehMat(a)) || (FUN.test(a) && limpa(b)) || (/^[\d,]*[\dπθ]$/.test(a) && UNID.test(limpa(b))) || (/^\d{1,3}$/.test(a) && /^\d{3}(?!\d)/.test(b)));
        return acc + (liga ? '\u00A0' : ' ') + b;
      }, '');
      // presa à fração vizinha: o espaço depois do sinal que vem antes dela ("= ") e antes do sinal que vem depois dela (" =")
      const ehFr = (x) => !!(x && x.nodeType === 1 && x.classList.contains('fr'));
      if (ehFr(no.nextSibling)) v = v.replace(/([=+−·≈]) $/, '$1\u00A0');
      if (ehFr(no.previousSibling)) v = v.replace(/^ ([=+−·≈])/, '\u00A0$1');
      no.nodeValue = v;
    });
    // a fração empilhada é uma caixa: ao lado dela o navegador quebra a linha mesmo com espaço não separável. A igualdade em volta
    // dela vai inteira para um grupo sem quebra (.nw): o que vem antes, preso por espaço não separável ("sen θ = ", "−"), a fração,
    // e o que vem depois até o primeiro espaço comum (" = y.", ", "), passando pelas frações seguidas (" = [x/1] = x,")
    $$('.fr', el).forEach((f) => {
      if (f.closest('.nw, .mao, .conta, .fr .fr')) return;
      const g = document.createElement('span'); g.className = 'nw'; f.before(g);
      const t = g.previousSibling;
      if (t && t.nodeType === 3) { const k = t.nodeValue.lastIndexOf(' ') + 1; if (k < t.nodeValue.length) { const cauda = k ? t.splitText(k) : t; g.prepend(cauda); } }
      g.appendChild(f);
      for (let x = g.nextSibling; x && x.nodeType === 3;) {
        const i = x.nodeValue.indexOf(' ');
        if (i === 0) break;
        if (i > 0) { x.splitText(i); g.appendChild(x); break; }
        const prox = x.nextSibling; g.appendChild(x);
        if (prox && prox.nodeType === 1 && prox.classList.contains('fr')) { g.appendChild(prox); x = g.nextSibling; } else break;
      }
    });
  }
  // "Guarde" com fração (r3-B3): o marca-texto da linha com frações é UM bloco só, do alto da faixa até o pé dos denominadores (DESIGN.md:
  // "fração ou raiz marcada é pintada inteira, num bloco só"), em vez de uma faixa com um dente embaixo de cada denominador. A marca é
  // dividida na quebra de linha (respira) e a parte de uma linha só com frações ganha o fundo alto (padding-bottom medido).
  // alto da tinta das letras de `el` (o texto escondido da raiz não conta): linha de base medida por uma sonda, altura da letra pelo canvas
  const pincel = document.createElement('canvas').getContext('2d');
  function tintaTopo(el) {
    let topo = 1e9; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.nodeValue.trim() || n.parentElement.closest('.rz-l')) continue;
      const cs = getComputedStyle(n.parentElement); pincel.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const so = document.createElement('span'); so.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; n.after(so);
      topo = Math.min(topo, so.getBoundingClientRect().bottom - pincel.measureText(n.nodeValue.trim()).actualBoundingBoxAscent); so.remove();
    }
    return topo;
  }
  function marcaAlta(g) {
    $$('mark', g).forEach((m) => {
      if (!m.querySelector('.fr')) return;
      const partes = [m];
      $$(':scope > br.quebra', m).forEach((br) => { const m2 = document.createElement('mark'); m2.className = m.className; while (br.nextSibling) m2.appendChild(br.nextSibling); const ult = partes[partes.length - 1]; ult.after(br); br.after(m2); partes.push(m2); });
      partes.forEach((p) => {
        const frs = $$('.fr', p).filter((f) => !f.closest('.mao, .conta')); if (!frs.length || p.getClientRects().length !== 1) return;
        // do alto da TINTA do numerador (ou do traço da raiz, 1 px acima dele) até o pé do denominador (2 px abaixo). A tinta, e não a caixa:
        // pela caixa, o bloco subia 2 px a mais e ficava a 1,5 px da linha de base do rótulo "Guarde" (r4-B4)
        const fundo = Math.max(...frs.map((f) => f.lastElementChild.getBoundingClientRect().bottom));
        const topo = Math.min(...frs.flatMap((f) => [tintaTopo(f.firstElementChild), ...[...f.querySelectorAll('.rz-s, .rz > span:not(.rz-l)')].map((x) => x.getBoundingClientRect().top)]));
        const q = p.getBoundingClientRect(), faixa = Math.min(q.top + 5, topo - 1), pt = Math.max(0, Math.ceil(q.top - faixa));
        p.classList.add('alta'); p.style.paddingTop = pt + 'px'; p.style.setProperty('--mk-topo', Math.max(0, faixa - (q.top - pt)) + 'px');
        p.style.paddingBottom = Math.max(0, Math.ceil(fundo - q.bottom + 2)) + 'px';
      });
    });
  }
  // "Guarde" de duas frases que não cabe numa linha (r4-B2): a quebra cai entre as frases ("Ângulo é giro. ⏎ O ciclo calcula seno e
  // cosseno de qualquer giro."), e não onde o equilíbrio das linhas manda ("… O ciclo calcula ⏎ seno e cosseno …"), desde que o bloco
  // continue com o mesmo número de linhas. O "Guarde" com fração já quebra entre as frases (respira).
  function frase(g) {
    if (g.querySelector('.fr, br')) return;
    const linhas = () => Math.round(g.getBoundingClientRect().height / PAUTA), n0 = linhas(); if (n0 < 2) return;
    const tw = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const m = /[.!?]\s+(?=\S)/.exec(n.nodeValue); if (!m) continue;
      const resto = n.splitText(m.index + 1), br = document.createElement('br'); br.className = 'quebra'; resto.before(br);
      resto.nodeValue = resto.nodeValue.replace(/^\s+/, '');
      if (linhas() > n0) { br.remove(); n.nodeValue += ' ' + resto.nodeValue; resto.remove(); }
      return;
    }
  }
  function prepara(el) { if (el.dataset.pronto) return el; el.dataset.pronto = '1'; arruma(el); junta(el); sinais(el); const ts = $$('.t, .g', el).concat(el.matches('.t, .g') ? [el] : []); ts.forEach(respira); ts.filter((x) => x.matches('.g')).forEach((g) => { frase(g); marcaAlta(g); }); return el; }

  /* ---------- a folha: medidas, partes e lugar ---------- */
  let LINHAS = 25;
  function medeFolha() {
    raiz.classList.toggle('justo', innerHeight < 860); raiz.classList.toggle('baixa', innerHeight <= 720);
    const rs = getComputedStyle(raiz), v = (k) => parseFloat(rs.getPropertyValue(k)) || 0;
    const extra = 2 * v('--cad-p') + v('--lado-pt') + v('--lado-pb') + v('--pt') + v('--pb');
    LINHAS = Math.max(14, Math.floor((palco.clientHeight - extra) / PAUTA));
    raiz.style.setProperty('--linhas', LINHAS);
  }
  // cada folha: a parte que rola (o conteúdo) e o pé fixo (botões, fólio). A rolagem para sempre numa pauta inteira.
  function pagina(f) {
    f.innerHTML = '<div class="rola"></div><div class="fixo"></div>'; f.classList.remove('corta');
    const R = f.firstElementChild;
    // a rolagem para numa pauta inteira; o fim do conteúdo também cai numa pauta (fimPaginas), então a última parada é o fim mesmo
    // (r2-M2: antes, o arredondamento voltava 30 px e o "continua" nunca sumia). Parada a rolagem, a dobra é conferida de novo.
    R.addEventListener('scrollend', () => { const max = R.scrollHeight - R.clientHeight, s = R.scrollTop > max - PAUTA / 2 ? max : Math.round(R.scrollTop / PAUTA) * PAUTA; if (Math.abs(s - R.scrollTop) > 0.5) R.scrollTo({ top: s, behavior: reduz() ? 'auto' : 'smooth' }); else { dobra(f); marcaCorta(f); } });
    R.addEventListener('scroll', () => marcaCorta(f), { passive: true });
    return { f, R, X: f.lastElementChild };
  }
  const marcaCorta = (f) => { const R = $('.rola', f); if (R) f.classList.toggle('corta', R.classList.contains('rolavel') && R.scrollTop + R.clientHeight < R.scrollHeight - 2); };
  const altura = (el) => el.getBoundingClientRect().height;
  const usadas = (pg) => Math.round(([...pg.R.children].reduce((a, c) => a + altura(c), 0) + altura(pg.X)) / PAUTA);
  const livres = (pg) => LINHAS - usadas(pg);
  const poe = (pg, el, antes) => { pg.R.insertBefore(el, antes || null); prepara(el); return el; };
  const cabe = (pg, el, antes) => { poe(pg, el, antes); if (livres(pg) < 0) { el.remove(); return false; } return true; };
  // tira respiros (.folga) até a página caber: prioridade menor (data-p) primeiro; no empate, de baixo para cima.
  // Se nem assim a página cabe, ela vai rolar de qualquer jeito: os respiros voltam (r3-B2: tirar não a faria caber)
  function aperta(pg, alvo = 0, voltaSeRola = true) {
    const fs = $$('.folga', pg.R).map((e, i) => ({ e, p: +(e.dataset.p || 5), i })).filter((x) => x.p < 9).sort((a, b) => a.p - b.p || b.i - a.i);   // 9 = respiro protegido
    const tirados = [];
    for (const x of fs) { if (livres(pg) >= alvo) break; tirados.push([x.e, x.e.parentNode, x.e.nextSibling]); x.e.remove(); }
    if (voltaSeRola && livres(pg) < alvo) tirados.reverse().forEach(([e, p, n]) => p.insertBefore(e, n));
  }
  const folga = (p) => `<div class="l1 folga" data-p="${p}" aria-hidden="true"></div>`;
  // devolve a pauta livre de cima aos blocos que a perderam para a página caber (r3-M1, B2): do mais importante para o menos
  // (data-r: "Guarde" 10, o texto depois da pergunta 8, "Cuidado" 7, exemplo e tabela 6, "Para lembrar" 5, "Nesta parada" 4,
  // "Na prova" 3, "Você tinha escrito" 2), enquanto houver linha livre. O bloco logo abaixo da etiqueta também tem respiro.
  // A "Resposta" do exemplo (1) ganha a pauta livre só na página que rola: assim o traço das raízes dela, que sobe 9 px, cai na pauta
  // livre, e a dobra não precisa subir 3 pautas para escondê-lo (r3-B1).
  // Na página que rola de qualquer jeito, o respiro volta quando não esconde nada que estava à vista (o que estava inteiro acima da
  // dobra continua inteiro): tirá-lo não faria a página caber.
  // Na página dos botões (a esquerda da parada) que rola, o respiro também não volta quando põe um marca-texto na última pauta à
  // vista, logo acima dos botões (r4-M2: o "Guarde" ficava a 6 px do "Entendi" no exemplo de 1366).
  function devolve(pg, livre, rMin = 0) {
    const temResp = (el) => {
      const f = el.firstElementChild; if (f && f.matches('.folga, .l1')) return true;
      let x = el; while (x !== pg.R && !x.previousElementSibling) x = x.parentElement;
      return x === pg.R || x.previousElementSibling.matches('.folga, .l1');
    };
    const rola = livres(pg) < 0, dobraY = pg.R.getBoundingClientRect().bottom + 1, bt = pg.f === fe && est.t === 'parada';
    // quantas peças de tinta ficam inteiras acima da dobra (o rótulo de seção sozinho na última linha não conta: a dobra o esconde)
    const aVista = () => pecas(pg.R).filter((x) => !x[3] && x[1] <= dobraY).length;
    for (const el of $$('[data-r]', pg.R).filter((e) => +e.dataset.r >= rMin).sort((a, b) => b.dataset.r - a.dataset.r)) {
      if (!rola && livre() < 1) break;
      if (temResp(el) || (+el.dataset.r === 1 && !rola)) continue;   // a "Resposta" do exemplo (1) só ganha respiro na página que rola
      const v0 = rola ? aVista() : 0, m0 = rola && bt && marcaNoPe(pg), f = h(folga(9)); el.before(f);
      if (rola && (aVista() < v0 || (bt && !m0 && marcaNoPe(pg)))) f.remove();
    }
  }
  // r4-M2: o marca-texto ("Guarde", "Para lembrar") precisa de uma pauta livre entre ele e os botões do pé.
  // terminaEmMarca: o último bloco da parte que rola acaba num marca-texto (então a última pauta livre é dele, não de um respiro);
  // marcaNoPe: um marca-texto ocupa a última pauta à vista da parte que rola
  function terminaEmMarca(pg) {
    const gs = $$('.g', pg.R); if (!gs.length) return 0;
    for (let x = gs[gs.length - 1]; x && x !== pg.R; x = x.parentElement)
      for (let s = x.nextElementSibling; s; s = s.nextElementSibling) if (!s.classList.contains('fim-rola') && altura(s) > 0) return 0;
    return 1;
  }
  function marcaNoPe(pg) {
    const fim = pg.R.getBoundingClientRect().bottom;
    return $$('mark', pg.R).some((m) => [...m.getClientRects()].some((q) => q.height && q.bottom > fim - 15 && q.top < fim));
  }
  // põe a linha de base da 1.ª linha de `el` na pauta mais próxima (corrige o `top`; para títulos com tamanho ajustado)
  function assenta(el) {
    const f = el.closest('[data-pauta]'), y0 = f.getBoundingClientRect().top + parseFloat(getComputedStyle(f).getPropertyValue('--pauta-y0'));
    const s = document.createElement('span'); s.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.insertBefore(s, el.firstChild);
    const y = s.getBoundingClientRect().bottom; s.remove(); const k = (y - y0) / PAUTA;
    el.style.top = (parseFloat(getComputedStyle(el).top) || 0) + (Math.round(k) - k) * PAUTA + 'px';
  }
  // título de duas pautas que quebraria em duas linhas (quatro pautas): a letra diminui até caber numa linha (mínimo `min`)
  // (mede a largura do texto numa linha só: com text-wrap:balance, a altura medida no meio do desenho não é confiável)
  function encaixa(el, min) {
    const cabe1 = () => { el.style.whiteSpace = 'nowrap'; const r = document.createRange(); r.selectNodeContents(el); const ok = r.getBoundingClientRect().width <= el.clientWidth - 4; el.style.whiteSpace = ''; return ok; };
    if (cabe1()) return; let F = parseFloat(getComputedStyle(el).fontSize);
    while (!cabe1() && F > min) { F--; el.style.fontSize = F + 'px'; }
    if (!cabe1()) { el.style.fontSize = ''; return; } el.style.whiteSpace = 'nowrap'; assenta(el);
  }
  const l1 = () => h('<div class="l1" aria-hidden="true"></div>');
  // posições (px, a partir do alto de `caixa`) das linhas da folha que passam por dentro de `caixa`
  function linhasEm(caixa) {
    const f = caixa.closest('[data-pauta]'), y0 = parseFloat(getComputedStyle(f).getPropertyValue('--pauta-y0'));
    const d = caixa.getBoundingClientRect().top - (f.getBoundingClientRect().top + f.clientTop) - y0, alt = caixa.getBoundingClientRect().height, out = [];
    for (let y = ((-d % PAUTA) + PAUTA) % PAUTA; y <= alt + 0.5; y += PAUTA) out.push(Math.round(y * 100) / 100);
    return out;
  }
  function espiral() { $('#espiral-area').setAttribute('height', LINHAS * PAUTA); $('#espiral').setAttribute('height', LINHAS * PAUTA); }
  // depois de montar: só a página que não coube (faltam linhas inteiras) vira área de rolagem: foco, setas, "continua abaixo".
  // As outras ficam sem rolagem, e um denominador da última linha pode descer um pouco sobre o pé, sem cortar nem rolar.
  function fimPaginas() {
    [fe, fd].forEach((f) => {
      const R = $('.rola', f), X = $('.fixo', f); if (!R) return;
      $$(':scope > .fim-rola', R).forEach((e) => e.remove()); const d0 = $('.dobra', X); if (d0) d0.remove();
      const usa = Math.round(([...R.children].reduce((a, c) => a + altura(c), 0) + altura(X)) / PAUTA), rola = usa > LINHAS;
      R.classList.toggle('rolavel', rola);
      if (rola) {
        R.tabIndex = 0; R.setAttribute('aria-label', (f === fe ? 'Página da esquerda' : 'Página da direita') + ': role para ver o resto');
        // o fim do que rola cai numa pauta inteira (r2-M2): um sublinhado ou um denominador que passa do último bloco não deixa
        // uma sobra de poucos px, que fazia a rolagem voltar e o "continua" ficar aceso
        const ult = R.lastElementChild, cR = R.getBoundingClientRect(), fimFilhos = ult ? ult.getBoundingClientRect().bottom - cR.top + R.scrollTop : 0;
        const alvo = R.clientHeight + Math.ceil((R.scrollHeight - R.clientHeight - 0.5) / PAUTA) * PAUTA, falta = alvo - fimFilhos;
        if (falta > 0.5) { const e = h('<div class="fim-rola" aria-hidden="true"></div>'); e.style.height = falta + 'px'; R.appendChild(e); }
      }
    });
  }
  // a dobra da página que rola nunca corta uma fração, uma conta de duas pautas ou uma linha da figura ao meio (r2-A2): se algo
  // passa pela linha da dobra, a parte visível encurta uma pauta (até duas) e a dobra sobe para acima dele. O que ficou escondido
  // aparece com o "continua" ou rolando.
  function pecas(R) {
    // cada peça: [alto da tinta, pé da tinta, pé com folga (descendentes das letras: o recorte da dobra não pode chegar nele)]
    const out = [], ink = (q, a, b, c) => [q.top + q.height * a, q.bottom - q.height * b, q.bottom - q.height * (c ?? b)];
    const tw = document.createTreeWalker(R, NodeFilter.SHOW_TEXT); let n; const rg = document.createRange();
    while ((n = tw.nextNode())) {
      if (!n.nodeValue.trim()) continue; const pai = n.parentElement;
      if (pai.closest('textarea, .fr, [data-frac], svg, [hidden]')) continue;
      // (o texto do rótulo de seção leva a marca 'rot': quem conta o que está à vista usa a peça do rótulo inteiro, mais abaixo)
      rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0.5) { const x = ink(q, 0.3, 0.2, 0.02); if (pai.closest('.rot')) x.push('rot'); out.push(x); }
    }
    $$('.fr, [data-frac]', R).forEach((x) => { if (x.closest('.fr, [data-frac]') !== x) return; const qs = [x, ...x.children, ...x.querySelectorAll(".rz-s, .rz > span:not(.rz-l)")].map((c) => c.getBoundingClientRect()).filter((q) => q.height); out.push([Math.min(...qs.map((q) => q.top)), Math.max(...qs.map((q) => q.bottom)) - 2]); });
    $$('svg text', R).forEach((t) => { if (t.closest('[data-frac]') || getComputedStyle(t).display === 'none') return; const q = t.getBoundingClientRect(); if (q.height) out.push(ink(q, 0.18, 0.22, 0.1)); });
    $$('.resp-t', R).forEach((x) => { const q = x.getBoundingClientRect(); out.push([q.top, q.top + (x.querySelector('.fr') ? 52 : 32) + 8]); });
    $$('.mini, .form > span, .tab', R).forEach((x) => { const q = x.getBoundingClientRect(); if (q.height) out.push([q.top + 1, q.bottom - 1]); });
    // a bola do mapa (36 px) passa 3 px da faixa de cima e da de baixo: só a parte dentro da própria faixa conta
    $$('.bola', R).forEach((x) => { const q = x.getBoundingClientRect(); if (q.height) out.push([q.top + 4, q.bottom - 4]); });
    // um rótulo de seção não fica sozinho na última linha visível: ele vai junto com a 1.ª linha do que nomeia
    $$('.rot', R).forEach((x) => { if (!x.nextElementSibling || !/^(block|flex)$/.test(getComputedStyle(x).display)) return; const q = x.getBoundingClientRect(); if (q.height) out.push([q.top + 8, q.bottom + 12]); });
    return out;
  }
  // A peça que passa da linha só um pouco (até 7 px acima dela: a ponta da raiz, o traço de cima de uma letra da linha escondida) não
  // obriga a dobra a subir (r3-B1: ela subia 3 pautas e escondia um passo inteiro que cabia): o recorte de baixo da .rola cresce até
  // ela (no mínimo 3,5 px), desde que não corte nada do que fica à vista acima dele (os descendentes da última linha visível).
  function dobra(f) {
    const R = $('.rola', f), X = $('.fixo', f); if (!R || !X) return; let d = $('.dobra', X);
    if (!R.classList.contains('rolavel')) { if (d) d.remove(); R.style.clipPath = ''; return; }
    if (!d) { d = h('<div class="dobra" aria-hidden="true"></div>'); X.prepend(d); }
    const fim0 = R.getBoundingClientRect().bottom + (parseFloat(d.style.height) || 0), ps = pecas(R);
    const recorte = (k) => {
      const y = fim0 - k * PAUTA; let c = 3.5;
      for (const [a, b] of ps) if (a < y - 0.5 && b > y + 1) { if (y - a > 7) return -1; c = Math.max(c, Math.ceil(y - a + 1)); }
      if (c > 3.5) for (const [a, , bc] of ps) if (a < y - c && bc > y - c && bc <= y + 1) return -1;
      return c;
    };
    let k = 0, c = -1; for (; k <= 3; k++) { c = recorte(k); if (c >= 0) break; }
    if (c < 0) { k = 0; c = 3.5; }   // se nenhuma posição livra tudo, a dobra fica no lugar
    d.style.height = k * PAUTA + 'px'; R.style.clipPath = `inset(0 0 ${c}px 0)`;
  }
  // traz para a vista o que acabou de entrar (passo a passo numa janela baixa), sempre de pauta em pauta, e confere a dobra
  function mostra(el) {
    if (!el) return; const R = el.closest('.rola'); if (!R || !R.classList.contains('rolavel')) return;
    for (let i = 0; i < 3; i++) {
      dobra(R.closest('.folha'));
      const a = el.getBoundingClientRect(), c = R.getBoundingClientRect(), pt = parseFloat(getComputedStyle(R).paddingTop), max = R.scrollHeight - R.clientHeight;
      if (a.height > c.height - pt) { R.scrollTop = Math.min(max, R.scrollTop + Math.floor((a.top - c.top - pt) / PAUTA) * PAUTA); return; }
      const falta = a.bottom - c.bottom; if (falta <= 1) return;
      R.scrollTop = Math.min(max, R.scrollTop + Math.ceil(falta / PAUTA) * PAUTA);
    }
  }

  /* ---------- peças comuns ---------- */
  function minimapa(n, W = 236) {
    const Hh = 22, b = 6, P = Array.from({ length: N + 1 }, (_, i) => ({ x: b + i * (W - 2 * b) / N, y: i === N ? Hh / 2 : i % 2 ? b : Hh - b }));
    let d = `M${P[0].x},${P[0].y}`; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], mx = (a.x + c.x) / 2; d += ` C${mx},${a.y} ${mx},${c.y} ${c.x},${c.y}`; }
    return `<svg class="minimapa" viewBox="0 0 ${W} ${Hh}" style="width:${W}px" role="img" aria-label="Parada ${n} de ${N}"><path d="${d}"/>${P.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${i + 1 === n ? 5.5 : 3.4}" class="${i + 1 === n ? 'aqui' : i < N && prog[B[i].id] === 'ok' ? 'feita' : ''}"/>`).join('')}</svg>`;
  }
  // mede quantas linhas um texto ocupa numa área de escrever (textarea escondida com a mesma largura)
  function linhasDe(ta, txt) {
    const m = document.createElement('textarea'); m.className = 'notas';
    m.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;height:0;min-height:0;flex:none;width:${ta.clientWidth}px`; m.value = txt; ta.parentElement.appendChild(m);
    const n = txt ? Math.round(m.scrollHeight / PAUTA) : 1; m.remove(); return n;
  }
  function notas(chave, rotulo) {
    const caixa = h(`<div class="notas-caixa"><textarea class="notas" data-livre spellcheck="false" aria-label="${rotulo}" placeholder="Clique numa linha e escreva com as suas palavras."></textarea></div>`);
    const cab = h(`<p class="rot cz an-rot">${ICO_LAPIS}<span>${rotulo}</span><span class="salvo" aria-live="polite"></span></p>`);
    const ta = $('textarea', caixa), salvo = $('.salvo', cab); let bom = guarda.le('notas.' + chave, ''), tm = 0;
    ta.value = bom;
    const avisa = (t, cheio) => { salvo.textContent = t; salvo.classList.toggle('cheio', !!cheio); salvo.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => salvo.classList.remove('on'), cheio ? 2200 : 1400); };
    const cabeTudo = () => ta.scrollHeight <= ta.clientHeight + 2;
    const n = { cab, caixa, ta, chave, avisa, cont: null };
    // quando as linhas acabam, o texto não entra e o aluno é avisado (B2). Com continuação na outra página, quem cuida é ligaNotas.
    ta.addEventListener('input', () => { if (n.cont) return; if (!cabeTudo() && ta.value.length > bom.length) { const p = ta.selectionStart - (ta.value.length - bom.length); ta.value = bom; ta.setSelectionRange(Math.max(0, p), Math.max(0, p)); avisa('as linhas acabaram', true); return; } bom = ta.value; guarda.poe('notas.' + chave, bom); avisa('salvo'); });
    // clicar numa linha livre abaixo do texto: o cursor vai para ESSA linha
    ta.addEventListener('mouseup', (ev) => {
      if (ta.selectionStart !== ta.selectionEnd || ta.selectionStart !== ta.value.length) return;
      const linha = Math.floor((ev.clientY - ta.getBoundingClientRect().top) / PAUTA), tem = linhasDe(ta, ta.value);
      const falta = linha - (tem - 1), max = Math.round(ta.clientHeight / PAUTA) - 1;
      if (falta > 0 && linha <= max) { ta.value += '\n'.repeat(falta); ta.setSelectionRange(ta.value.length, ta.value.length); if (n.cont) n.sync(); else { bom = ta.value; guarda.poe('notas.' + chave, bom); } }
    });
    miraLinha(caixa);
    return n;
  }
  // "Suas anotações" que continua na outra página (r2-M4): um bloco só, com a mesma chave e sem repetir o título. O texto corre
  // de uma área para a outra como numa folha: o que não cabe nas linhas da 1.ª passa para a 2.ª, e volta quando se apaga.
  function ligaNotas(n, caixa2) {
    const A = n.ta, Bt = $('textarea', caixa2), avisa = n.avisa; n.cont = Bt;
    const capA = () => Math.round(A.clientHeight / PAUTA), capB = () => Math.round(Bt.clientHeight / PAUTA);
    // na 1.ª área, a quebra de linha do fim não conta: ela é a própria passagem para a outra página
    const cabeA = (txt) => linhasDe(A, txt.replace(/\n$/, '')) <= capA(), cabeB = (txt) => linhasDe(Bt, txt) <= capB();
    // o maior começo do texto que cabe na 1.ª área, cortado num espaço ou numa quebra (a palavra não se parte)
    const reparte = (txt) => {
      if (cabeA(txt)) return [txt, ''];
      let lo = 0, hi = txt.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cabeA(txt.slice(0, m))) lo = m; else hi = m - 1; }
      let k = lo; if (lo > 0 && !/\s/.test(txt[lo]) && !/\s/.test(txt[lo - 1])) { const ws = txt.slice(0, lo).search(/\s\S*$/); if (ws >= 0) k = ws + 1; }
      return [txt.slice(0, k), txt.slice(k)];
    };
    const vaiPara = (pos, alvo) => { const a = A.value.length, emB = pos > a || (pos === a && alvo === Bt); if (emB) { Bt.focus(); Bt.setSelectionRange(pos - a, pos - a); } else { A.focus(); A.setSelectionRange(pos, pos); } };
    let bom = A.value; { const [a, c] = reparte(bom); A.value = a; Bt.value = c; }
    n.sync = () => { bom = A.value + Bt.value; guarda.poe('notas.' + n.chave, bom); };
    // novo = o texto inteiro depois da mudança; pos = o cursor no texto inteiro
    const muda = (alvo, pos, novo) => {
      const [a, c] = reparte(novo);
      if (!cabeB(c)) { const [a0, c0] = reparte(bom); A.value = a0; Bt.value = c0; avisa('as linhas acabaram', true); vaiPara(Math.max(0, Math.min(pos - 1, bom.length)), alvo); return; }
      A.value = a; Bt.value = c; bom = novo; guarda.poe('notas.' + n.chave, bom); avisa('salvo'); vaiPara(pos, alvo);
    };
    A.addEventListener('input', () => muda(A, A.selectionStart, A.value + Bt.value));
    Bt.addEventListener('input', () => muda(Bt, A.value.length + Bt.selectionStart, A.value + Bt.value));
    // as teclas atravessam a dobra: ← ou ↑ no começo da 2.ª área voltam para o fim da 1.ª, → ou ↓ no fim da 1.ª seguem para a 2.ª;
    // apagar no começo da 2.ª apaga a última letra da 1.ª
    Bt.addEventListener('keydown', (ev) => {
      if (Bt.selectionStart !== 0 || Bt.selectionEnd !== 0) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); A.focus(); A.setSelectionRange(A.value.length, A.value.length); }
      else if (ev.key === 'Backspace' && A.value) { ev.preventDefault(); const t = A.value + Bt.value, p = A.value.length; muda(A, p - 1, t.slice(0, p - 1) + t.slice(p)); }
    });
    A.addEventListener('keydown', (ev) => {
      if ((ev.key !== 'ArrowRight' && ev.key !== 'ArrowDown') || !Bt.value || A.selectionStart !== A.value.length || A.selectionEnd !== A.value.length) return;
      ev.preventDefault(); Bt.focus(); Bt.setSelectionRange(0, 0);
    });
    // clicar numa linha da 2.ª área: a 1.ª se completa com linhas em branco e o cursor vai para a linha clicada
    Bt.addEventListener('mouseup', (ev) => {
      if (Bt.selectionStart !== Bt.selectionEnd || Bt.selectionStart !== Bt.value.length) return;
      const linha = Math.floor((ev.clientY - Bt.getBoundingClientRect().top) / PAUTA); if (linha > capB() - 1) return;
      let a = A.value, c = Bt.value; if (!c) while (cabeA(a + '\n')) a += '\n';
      const falta = linha - ((c ? linhasDe(Bt, c) : 1) - 1); if (falta > 0) c += '\n'.repeat(falta);
      if (a === A.value && c === Bt.value) return;
      A.value = a; Bt.value = c; bom = a + c; guarda.poe('notas.' + n.chave, bom); Bt.focus(); Bt.setSelectionRange(c.length, c.length);
    });
    miraLinha(caixa2);
  }
  function miraLinha(caixa) {
    caixa.addEventListener('mousemove', (ev) => { const y = ev.clientY - caixa.getBoundingClientRect().top; caixa.style.setProperty('--ly', Math.max(0, Math.floor(y / PAUTA)) * PAUTA + 'px'); caixa.classList.add('mira'); });
    caixa.addEventListener('mouseleave', () => caixa.classList.remove('mira'));
  }
  // "Suas anotações" no fim da parte que rola: sempre com uma pauta livre em cima, o rótulo e pelo menos 2 linhas de escrever, ou seja,
  // só entra com 4 linhas livres ou mais (r3-M1: rótulo colado no bloco de cima e uma linha só parecia enchimento); no máximo `max` linhas
  function poeNotas(pg, chave, max, sobra) {
    const linhas = Math.min(max, sobra - 2); if (linhas < 2) return null;
    const n = notas(chave, 'Suas anotações');
    n.caixa.classList.add('fixa'); n.caixa.style.height = linhas * PAUTA + 'px';
    poe(pg, l1()); poe(pg, n.cab); poe(pg, n.caixa);
    return n;
  }
  // a continuação na outra página: as linhas que sobram, sem título, com uma pauta livre em cima e pelo menos 2 linhas (3 pautas)
  function poeCont(pg, n, max, sobra) {
    const linhas = Math.min(max, sobra - 1); if (linhas < 2) return false;
    const cx = h('<div class="notas-caixa fixa cont"><textarea class="notas" data-livre spellcheck="false" aria-label="Suas anotações, continuação" placeholder="Continue aqui as suas anotações."></textarea></div>');
    cx.style.height = linhas * PAUTA + 'px';
    poe(pg, l1()); poe(pg, cx); ligaNotas(n, cx);
    return true;
  }
  function trilha(txt) { $('#trilha-fim').textContent = txt; document.title = txt + ' · Livro de revisão (modelo 1)'; }
  function montaAbas(lista) {
    abas.innerHTML = lista.map((a) => a.sep ? '<span class="aba-sep"></span>' : `<a class="aba${a.v ? ' v' : ''}${a.v3 ? ' v3' : ''}${a.on ? ' on' : ''}${a.feita ? ' feita' : ''}${a.dep ? ' dep' : ''}" href="${a.href || '#'}" ${a.para ? `data-para='${JSON.stringify(a.para)}'` : 'aria-disabled="true" data-para="nada"'} ${a.on ? 'aria-current="page"' : ''} title="${a.titulo || ''}"${a.dep ? ` aria-label="${a.txt}, voltar depois"` : ''}>${a.txt}</a>`).join('');
  }
  function abasLicao(sel) {
    return [{ txt: 'Mapa', v: 1, on: sel === 'mapa', para: { t: 'mapa' }, titulo: 'Mapa do capítulo' }]
      .concat(B.map((b, i) => ({ txt: i + 1, on: sel === i + 1, feita: prog[b.id] === 'ok', dep: prog[b.id] === 'dep', para: { t: 'parada', n: i + 1, passo: 0, tudo: false }, titulo: b.titulo + (prog[b.id] === 'dep' ? ' · voltar depois' : '') })))
      .concat([{ txt: 'Confira', v: 1, v3: 1, titulo: 'Confira (parado neste protótipo)' }, { txt: 'Véspera', v: 1, v3: 1, titulo: 'Folha de véspera (parada neste protótipo)' }]);
  }

  /* ---------- "o parágrafo se escreve": revela da esquerda para a direita, linha por linha ---------- */
  function escreve(el, op) {
    if (reduz() || !el.animate) return null;
    const cx = el.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(el);
    const alt = (op && op.alt) || PAUTA, W = cx.width + 24, linhas = [];
    for (const q of r.getClientRects()) { if (q.width < 1) continue; const i = Math.max(0, Math.floor((q.top + Math.min(q.height, alt) / 2 - cx.top) / alt)); const L = linhas[i] || (linhas[i] = { e: 1e9, d: -1e9 }); L.e = Math.min(L.e, q.left - cx.left); L.d = Math.max(L.d, q.right - cx.left); }
    const piso = (op && op.piso) || 160, fila = linhas.map((L, i) => L && { i, e: L.e - 6, d: L.d + 10, ms: Math.max(piso, Math.min(600, (L.d - L.e) / 530 * 600)) }).filter(Boolean);
    if (!fila.length) return null;
    const total = fila.reduce((a, L) => a + L.ms, 0), qd = []; let t = 0;
    const pol = (L, x) => { const y0 = L.i * alt - (L.i ? 0 : 40), y1 = (L.i + 1) * alt + 9; return `polygon(-90px -40px, ${W}px -40px, ${W}px ${y0}px, ${x}px ${y0}px, ${x}px ${y1}px, -90px ${y1}px)`; };
    fila.forEach((L) => { qd.push({ offset: t / total, clipPath: pol(L, L.e) }); t += L.ms; qd.push({ offset: Math.min(1, t / total), clipPath: pol(L, L.d) }); });
    el.classList.add('escreve');
    const a = el.animate(qd, { duration: total * ((op && op.vel) || 1), easing: 'linear' });
    a.onfinish = a.oncancel = () => el.classList.remove('escreve');
    return a;
  }
  function emFila(els, op) { // escreve um depois do outro; `animando.fim()` mostra tudo de uma vez
    if (reduz()) return; let i = 0, atual = null, parou = false; els.forEach((e) => { e.style.visibility = 'hidden'; });
    const eu = { fim: () => { parou = true; atual && atual.cancel(); els.forEach((x) => { x.style.visibility = ''; x.classList.remove('escreve'); }); if (animando === eu) animando = null; } };
    const prox = () => { if (parou) return; if (i >= els.length) { if (animando === eu) animando = null; return; } const e = els[i++]; e.style.visibility = ''; atual = escreve(e, typeof op === 'function' ? op(e) : op); if (atual) atual.onfinish = () => { e.classList.remove('escreve'); prox(); }; else prox(); };
    animando = eu; prox();
  }

  /* ---------- TELA: tópico sem lição (Frações e decimais) ---------- */
  // Barra de 1 inteiro em 12 partes: 1/2 = 6 partes, 1/3 = 4, 1/4 = 3; a soma 1/2 + 1/3 ocupa 10 das 12 partes, que é 5/6.
  // Cada barra senta numa linha da folha e cada fração tem o numerador na linha, a barra em cima dela e o denominador abaixo.
  // Com 11 linhas, a 1.ª barra é o inteiro vazio; com 9, o inteiro vira uma chave sobre a 1.ª barra ("1 inteiro = 12 partes").
  function barraFracoes(caixa) {
    const W = Math.round(caixa.clientWidth), H = Math.round(caixa.clientHeight), L = linhasEm(caixa).filter((y) => y > 20 && y < H - 4);
    const inteiro = L.length >= 11, esqW = 78, dirW = 104, x0 = 16 + esqW, cel = Math.floor((W - 32 - esqW - dirW) / 12), bw = cel * 12, alt = 20;
    let s = '';
    const fr = (x, y, a, b, cl) => { const w = Math.max(String(a).length, String(b).length) * 9 + 5; return `<g data-frac><text class="b-f ${cl || ''}" x="${x}" y="${y - 3}">${a}</text><line class="b-bar" x1="${x - w / 2}" y1="${y + 0.5}" x2="${x + w / 2}" y2="${y + 0.5}"/><text class="b-f ${cl || ''}" x="${x}" y="${y + 16}">${b}</text></g>`; };
    const barra = (y, partes) => { let o = ''; for (let i = 0; i < 12; i++) { const c = partes.find((p) => i >= p[0] && i < p[1]); o += `<rect class="b-cel ${c ? c[2] : ''}" x="${x0 + i * cel}" y="${y - alt}" width="${cel}" height="${alt}"/>`; } return o + `<rect class="b-fora" x="${x0}" y="${y - alt}" width="${bw}" height="${alt}" rx="1.5"/>`; };
    const xe = x0 - 14, xd = x0 + bw + 12;
    let j = 1;
    if (inteiro) { s += `<text class="b-t" x="${xe}" y="${L[j]}" text-anchor="end">1 inteiro</text>` + barra(L[j], []) + `<text class="b-t" x="${xd}" y="${L[j]}">12 partes</text>`; j += 2; }
    else { const yc = L[1] - alt - 4; s += `<path class="b-chave" d="M${x0 + 1},${yc + 3.5} v-3 h${bw - 2} v3"/><text class="b-t" x="${x0 + bw / 2}" y="${L[0]}" text-anchor="middle">1 inteiro = 12 partes</text>`; }
    [[2, 6, 'b-a'], [3, 4, 'b-b'], [4, 3, 'b-c']].forEach(([den, n, cl]) => {
      s += fr(xe - 8, L[j], 1, den) + barra(L[j], [[0, n, cl]]) + `<text class="b-op" x="${xd + 6}" y="${L[j]}">=</text>` + fr(xd + 30, L[j], n, 12); j += 2;
    });
    // a soma: 6 partes + 4 partes = 10 das 12 partes
    const y = L[j];
    s += fr(xe - 50, y, 1, 2) + `<text class="b-op" x="${xe - 29}" y="${y}">+</text>` + fr(xe - 8, y, 1, 3) + barra(y, [[0, 6, 'b-a'], [6, 10, 'b-b']])
      + `<text class="b-op" x="${xd + 6}" y="${y}">=</text>` + fr(xd + 30, y, 10, 12) + `<text class="b-op" x="${xd + 56}" y="${y}">=</text>` + fr(xd + 77, y, 5, 6);
    // a chave que junta as 10 partes
    s += `<path class="b-chave" d="M${x0 + 1},${y + 6} v4 h${cel * 10 - 2} v-4"/>` + (L[j + 1] ? `<text class="b-t" x="${x0 + cel * 5}" y="${L[j + 1]}" text-anchor="middle">10 das 12 partes</text>` : '');
    caixa.innerHTML = `<svg class="barra" viewBox="0 0 ${W} ${H}" role="img" aria-label="${TP.figura_descricao.replace(/"/g, '')}">${s}</svg>`;
  }
  function telaTopico() {
    trilha(TP.titulo);
    montaAbas([{ txt: 'Resumo', v: 1, on: 1, para: { t: 'topico' }, titulo: 'Resumo do tópico' }]);
    const E = pagina(fe), Dd = pagina(fd);
    const lido = guarda.le('lido.' + TP.id, false), rever = guarda.le('rever.' + TP.id, false);
    const ponto = (p, i) => `<div class="lin ponto"><span class="num" aria-hidden="true">${i + 1}</span><p class="t">${tex(p, true)}</p></div>`;
    // janela até 859 px de altura (1280 e 1366): a frase de interface sai do cabeçalho e vai para o pé (r2-A2, B3). O cabeçalho
    // ganha o respiro antes do ponto 1 e, em 1366, a figura cabe inteira sem a página rolar.
    // Janela baixa (1366×657): o nome do capítulo sai do alto (ele já está no pé, ao lado do fólio) e a linha vai para o respiro entre
    // o título e o ponto 1, que não sai mais antes dos respiros entre os pontos (r3-B2: o título ficava a 8 px da conta do ponto 1)
    const justo = raiz.classList.contains('justo'), baixa = raiz.classList.contains('baixa'), aviso = 'A lição em passos ainda está sendo escrita.';
    E.R.innerHTML = `
      ${baixa ? '' : `<p class="rot">${TP.capitulo}</p>`}
      <h1 class="h1">${TP.titulo}</h1>
      ${justo ? '' : `<p class="s">O resumo deste tópico. ${aviso}</p>`}
      ${folga(3)}
      <ol class="pontos">${TP.pontos.slice(0, 3).map((p, i) => `<li>${ponto(p, i)}${i < 2 ? folga(2) : ''}</li>`).join('')}</ol>
      <div class="l1" aria-hidden="true"></div>
      <figure class="etq" id="etq-barra" style="--r:11"><span class="fita" aria-hidden="true"></span><div class="cic" style="width:100%"></div></figure>`;
    E.X.innerHTML = `<div class="pe"><b class="fol">1</b><span class="s">${TP.capitulo}</span><span class="cresce"></span>${justo ? `<span class="s">${aviso}</span>` : ''}${MAIS}</div>`;
    const q = TP.questoes, viz = TP.vizinhos;
    // "Na prova": os números reais de questões do conteúdo, só como informação (a aba Revisão não abre questão nem treino)
    Dd.R.innerHTML = `
      <ol class="pontos" start="4">${TP.pontos.slice(3).map((p, i) => `<li>${ponto(p, i + 3)}${folga(2)}</li>`).join('')}</ol>
      <div class="cuid"><p class="rot vm">${ICO_CUID}<span>Cuidado</span></p><p class="t">${tex(TP.pegadinha)}</p></div>
      ${folga(1)}
      <section class="quest" aria-label="Na prova">
        <p class="rot cz">Na prova</p>
        <p class="t"><b class="q-tot">${q.total}</b> questões reais de prova</p>
        <p class="s"><span class="niv n1"><i></i>${q.basico} no básico</span><span class="niv n2"><i></i>${q.intermediario} no intermediário</span><span class="niv n3"><i></i>${q.avancado} no avançado</span></p>
        <p class="s provas">${q.provas.join(' · ')}</p>
      </section>`;
    Dd.X.innerHTML = `
      <div class="acoes" data-livre>
        <button class="${lido ? 'bt-2 alto' : 'bt-ir'}" type="button" id="bt-lido" aria-pressed="${lido}">${lido ? 'Lido' : 'Marcar como lido'}</button>
        <button class="bt-2 alto" type="button" id="bt-rever" aria-pressed="${rever}">${rever ? 'Marcado para rever' : 'Marcar para rever'}</button>
      </div>
      <div class="pe dir">${MAIS}<span class="cresce"></span><a class="s" href="#" data-para="nada">${TP.proximo.titulo}${SETINHA}</a><b class="fol">2</b></div>`;
    [E.R, E.X, Dd.R, Dd.X].forEach(prepara);
    // esquerda: se faltar altura, primeiro o inteiro vira chave (a figura perde 2 linhas e nada some), depois saem os respiros
    const etq = $('#etq-barra');
    if (livres(E) < 0) etq.style.setProperty('--r', 9);
    aperta(E); aperta(Dd);
    // direita: "Neste capítulo" (os tópicos vizinhos) entra se couber inteiro; depois, as linhas do aluno
    const cap = h(`<section class="cap">${folga(3)}<p class="rot cz">Neste capítulo</p><ol class="lista">${viz.map((v, i) => `<li class="lin"><span class="num pq" aria-hidden="true">${i + 1}</span><p class="t">${v.id === TP.id ? `<b>${v.titulo}</b> <span class="s">· você está aqui</span>` : `<a href="#" data-para="nada">${v.titulo}</a>`}</p></li>`).join('')}</ol></section>`);
    cabe(Dd, cap);
    { const k = 'topico.' + TP.id, fD = livres(Dd), fE = livres(E); if (fD >= 4) poeNotas(Dd, k, 6, fD); else if (fE >= 4) poeNotas(E, k, 4, fE); }
    barraFracoes($('#etq-barra .cic'));
    $('#bt-lido').addEventListener('click', () => { guarda.poe('lido.' + TP.id, !lido); desenha(); });
    $('#bt-rever').addEventListener('click', () => { guarda.poe('rever.' + TP.id, !rever); desenha(); });
  }

  /* ---------- TELA: mapa do capítulo ---------- */
  // k = quantas paradas ficam na página esquerda (5; em 1280, 6 quando a direita ficaria sem respiro entre as seções: r2-M6)
  function telaMapa(k = 5) {
    trilha(LI.titulo);
    montaAbas(abasLicao('mapa'));
    const E = pagina(fe), Dd = pagina(fd);
    const feitas = B.filter((b) => prog[b.id] === 'ok').length, prox = Math.max(0, B.findIndex((b) => prog[b.id] !== 'ok')), tudoFeito = feitas === N;
    const parada = (b, i) => {
      const cl = i === prox && !tudoFeito ? 'aqui' : prog[b.id] === 'ok' ? 'feita' : '';
      return `<li><a class="pr ${i % 2 ? 'alt' : ''} ${cl}" href="${endereco({ t: 'parada', n: i + 1, passo: 0 })}" data-para='${JSON.stringify({ t: 'parada', n: i + 1, passo: 0, tudo: false })}' data-i="${i}">
        <span class="bola">${i + 1}</span><span class="nm">${b.titulo}</span>${cl === 'aqui' ? `<span class="pg">${b.pergunta}</span>` : ''}</a></li>`;
    };
    const ini = tudoFeito ? 'Rever desde o começo' : feitas ? `Continuar na parada ${prox + 1}` : 'Começar pelo começo';
    E.R.innerHTML = `
      <p class="rot">${LI.capitulo} · capítulo com ${N} paradas</p>
      <h1 class="h1 menor">${LI.titulo}</h1>
      <p class="s" id="m-sub">${EX.resumo_curto}</p>
      ${folga(9)}
      <ol class="rota" id="rota-e">${B.slice(0, k).map(parada).join('')}</ol>`;
    E.X.innerHTML = `
      <div class="acoes" data-livre>
        <button class="bt-ir" type="button" data-para='${JSON.stringify({ t: 'parada', n: tudoFeito ? 1 : prox + 1, passo: 0, tudo: false })}'>${ini}${SETA}</button>
        <button class="bt-2 alto" type="button" data-para="nada" title="Parado neste protótipo">Errei uma questão</button>
      </div>
      <div class="pe"><b class="fol">1</b><span class="s">${LI.capitulo}</span><span class="cresce"></span>${MAIS}</div>`;
    const lista = (rot, itens) => `<section><p class="rot cz">${rot}</p><ul class="lista">${itens.map((x) => `<li><p class="t"><a href="#" data-para="nada">${SI}${x.titulo}</a></p></li>`).join('')}</ul></section>`;
    Dd.R.innerHTML = `
      <ol class="rota" id="rota-d" start="${k + 1}">${B.slice(k).map((b, i) => parada(b, i + k)).join('')}
        <li><a class="pr fim ${N % 2 ? 'alt' : ''} ${tudoFeito ? 'aqui' : ''}" href="#" data-para="nada" title="Confira (parado neste protótipo)" style="min-height:30px"><span class="bola"></span><span class="nm">Confira</span></a></li></ol>
      ${folga(3)}
      ${lista('Antes você precisa saber', LI.antes)}
      ${folga(2)}
      <section class="m-prova"><p class="rot cz">Na prova</p><p class="t">${LI.naProva.texto}</p><p class="s provas">${LI.naProva.provas.join(' · ')}</p></section>`;
    Dd.X.innerHTML = `<div class="pe dir">${MAIS}<span class="cresce"></span><span class="s">${LI.titulo}</span><b class="fol">2</b></div>`;
    [E.R, E.X, Dd.R, Dd.X].forEach(prepara);
    if (!raiz.classList.contains('baixa')) encaixa($('.h1', E.R), 34);
    aperta(E); aperta(Dd);
    // o resumo do capítulo é o conteúdo mais útil do mapa (M3): entra como bloco; se não couber, no lugar do subtítulo curto;
    // se ainda faltar, a pergunta da parada atual fica numa linha só e saem os respiros
    (function resumo() {
      const r = h(`<section class="m-res">${folga(1)}<p class="rot cz">Resumo do capítulo</p><p class="t">${LI.resumo}</p></section>`);
      if (cabe(E, r)) return; $('.folga', r).remove(); if (cabe(E, r)) return;
      const sub = $('#m-sub'), longo = h(`<p class="s" id="m-sub">${LI.resumo}</p>`); sub.replaceWith(longo); prepara(longo);
      if (livres(E) >= 0) return;
      const pg = $('.pr.aqui .pg', E.R); if (pg) { pg.classList.add('uma'); pg.title = pg.textContent; } if (livres(E) >= 0) return;
      aperta(E, 0);   // o respiro antes do caminho fica (o anel da parada atual não encosta no texto): se faltar, a página rola
    })();
    // "Depois vem" (está nos dados da lição): com respiro, sem respiro, ou com os respiros da direita apertados
    const respiros0 = $$('.folga', Dd.R).length;
    const depoisJunto = (function depois() {
      const d = h(`<div class="m-dep">${folga(1)}${lista('Depois vem', LI.depois)}</div>`);
      if (cabe(Dd, d)) return false; $('.folga', d).remove(); if (cabe(Dd, d)) return true;
      poe(Dd, d); aperta(Dd, 0); return true;
    })();
    // em 1280 a direita ficava com "Antes você precisa saber", "Na prova" e "Depois vem" colados (r2-M6): se a esquerda tem lugar para
    // mais uma parada (2 linhas), a parada 6 passa para a esquerda e as três seções da direita voltam a ter respiro
    if (k === 5 && !raiz.classList.contains('baixa') && (depoisJunto || $$('.folga', Dd.R).length < respiros0) && livres(E) >= 2) { telaMapa(6); return; }
    // janela baixa (1366×657): a esquerda não rola por uma linha só (r2-B1: a bola da parada 5 era cortada pelo fio do pé e encostava
    // no botão); a parada 5 passa para a direita, que já rola por dentro
    if (k > 4 && raiz.classList.contains('baixa') && livres(E) < 0) { telaMapa(k - 1); return; }
    desenhaRota($('#rota-e'), prox, tudoFeito, 'sai'); desenhaRota($('#rota-d'), prox, tudoFeito, 'entra');
  }
  // o fio do caminho: curvas de caneta ligando as paradas, por cima da pauta
  function desenhaRota(ol, prox, tudo, ponta) {
    const cx = ol.getBoundingClientRect(), P = $$('.bola', ol).map((b) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2 - cx.left, y: r.top + r.height / 2 - cx.top, i: +(b.parentElement.dataset.i ?? N) }; });
    let s = '';
    const seg = (a, b, cl) => { const y1 = a.y + 20, y2 = b.y - 20, my = (y1 + y2) / 2; const d = `M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2}`; const ang = Math.atan2(y2 - y1, (b.x - a.x) * 1.5) * 180 / Math.PI - 90, mx = (a.x + b.x) / 2;
      return `<path class="${cl}" d="${d}"/><path class="seta ${cl}" d="M-4,-3 L0,2 L4,-3" transform="translate(${mx},${my}) rotate(${ang})"/>`; };
    for (let i = 0; i < P.length - 1; i++) s += seg(P[i], P[i + 1], (tudo || P[i].i < prox) ? 'feito' : '');
    const baixa = raiz.classList.contains('baixa');
    if (ponta === 'sai' && !baixa) { const u = P[P.length - 1]; s += `<path class="ponte" d="M${u.x},${u.y + 20} C${u.x},${u.y + 33} ${u.x + 14},${u.y + 36} ${u.x + 44},${u.y + 36}"/><path class="seta" d="M-3,-4 L2,0 L-3,4" transform="translate(${u.x + 47},${u.y + 36})"/>`; }
    if (ponta === 'entra' && !baixa) { const u = P[0]; s += `<path class="ponte" d="M${u.x - 26},${u.y - 34} C${u.x - 8},${u.y - 34} ${u.x},${u.y - 30} ${u.x},${u.y - 21}"/>`; }
    ol.insertAdjacentHTML('afterbegin', `<svg class="fio" aria-hidden="true">${s}</svg>`);
  }

  /* ---------- TELA: parada (passo a passo ou seção inteira) ---------- */
  function passosDe(b) { const ps = [{ k: 'perg' }]; b.texto.forEach((_, i) => ps.push({ k: 'par', i })); if (b.formula || b.tabela) ps.push({ k: 'form' }); if (b.exemplo) ps.push({ k: 'ex' }); ps.push({ k: 'fecho' }); return ps; }
  // tabela escrita nas linhas, com papéis ARIA completos (tabela > linha > célula) (M11)
  function tabela(tb) {
    const temFr = (l) => l.some((c) => String(c).includes('class="fr"')), alta = tb.lin.some(temFr);
    let s = `<div class="tab ${alta ? 'alta' : ''}" style="grid-template-columns:repeat(${tb.cab.length},auto)" role="table" aria-label="Tabela">`;
    s += `<div class="tl" role="row">${tb.cab.map((c) => c ? `<div class="tc" role="columnheader">${c}</div>` : '<div class="tc" role="cell"></div>').join('')}</div>`;
    tb.lin.forEach((l) => { const fr2 = temFr(l); s += `<div class="tl" role="row">${l.map((c, i) => `<div class="${i ? 'tv' : 'tr'}${fr2 ? ' lin2' : ''}" role="${i ? 'cell' : 'rowheader'}">${c}</div>`).join('')}</div>`; });
    return s + '</div>';
  }
  // janela justa (1280 e 1366, r2-M1): quando o texto do passo termina numa linha curta, a conta começa nessa mesma linha, à
  // direita do texto (a conta de duas pautas continua com o denominador na pauta de baixo). Devolve uma pauta por passo.
  // As contas que sobem de linha ficam numa coluna só (o mesmo x), como num caderno arrumado.
  function juntaContas(sec) {
    const cands = [];
    $$('ol > li.lin', sec).forEach((li) => {
      const t = $(':scope > .t', li), c = $(':scope > .conta', li); if (!t || !c) return;
      const r = document.createRange(); r.selectNodeContents(t); const rs = [...r.getClientRects()].filter((q) => q.width > 0.5 && q.height > 8);
      if (!rs.length) return;
      const fundo = Math.max(...rs.map((q) => q.bottom)), dir = Math.max(...rs.filter((q) => q.bottom > fundo - 14).map((q) => q.right));
      // a largura da conta é medida com ela já solta (a largura justa; o texto escondido da raiz, "raiz de 3", não conta)
      const L = li.getBoundingClientRect(), x0 = Math.ceil(dir - L.left + 22), linhas = Math.round(t.getBoundingClientRect().height / PAUTA);
      c.classList.add('ao-lado'); c.style.left = '0px'; c.style.top = (linhas - 1) * PAUTA - 2 + 'px';
      const q0 = c.getBoundingClientRect(), wc = q0.width, c0 = q0.left, W = L.width - 2;
      // o que sobe da conta (o numerador, o traço da raiz) não pode encostar na linha de cima do texto do passo: se encostar, a conta
      // anda para a direita até passar do fim dessa linha; se não houver lugar, ela fica na linha de baixo
      const altos = [], tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let nt;
      while ((nt = tw.nextNode())) { if (!nt.nodeValue.trim() || nt.parentElement.closest('.rz-l') || !nt.parentElement.closest('.fr > span:first-child')) continue; const rr = document.createRange(); rr.selectNodeContents(nt); for (const q of rr.getClientRects()) altos.push({ l: q.left - c0, r: q.right - c0, t: q.top - L.top + q.height * 0.25 }); }
      $$('.rz > span:not(.rz-l), .sobre', c).forEach((e) => { const q = e.getBoundingClientRect(); altos.push({ l: q.left - c0, r: q.right - c0, t: q.top - L.top }); });
      const cima = rs.filter((q) => q.bottom <= fundo - 14).map((q) => ({ l: q.left - L.left, r: q.right - L.left, b: q.top - L.top + q.height * 0.8 }));
      const bate = (x) => altos.some((a) => cima.some((p) => a.l + x < p.r + 6 && p.l < a.r + x + 6 && a.t < p.b + 3));
      c.classList.remove('ao-lado'); c.style.left = ''; c.style.top = '';
      let x = x0; while (x + wc <= W && bate(x)) x += 2;
      if (x + wc <= W) cands.push({ li, c, x, wc, W, bate, top: (linhas - 1) * PAUTA - 2 });
    });
    if (!cands.length) return;
    // a coluna comum: o maior x pedido; quem não cabe nela (ou encosta na linha de cima) usa o próprio x
    const X = Math.max(...cands.map((k) => k.x));
    cands.forEach((k) => {
      const x = k.x === X || (X + k.wc <= k.W && !k.bate(X)) ? X : k.x;
      k.c.classList.add('ao-lado'); k.c.style.left = x + 'px'; k.c.style.top = k.top + 'px';
      if (k.c.querySelector('.fr')) k.li.style.paddingBottom = PAUTA + 'px';
    });
  }
  // a tabela não passa da coluna: o espaço entre as colunas diminui até caber (M6)
  function ajustaTab(el) { const t = $('.tab', el); if (!t) return; for (const [g, m] of [[14, 46], [10, 40], [8, 34], [6, 30], [4, 0]]) { t.style.setProperty('--tab-g', g + 'px'); t.style.setProperty('--tab-m', m + 'px'); if (t.scrollWidth <= t.parentElement.clientWidth + 0.5) break; } }
  const NOMES = (b) => ({ perg: 'A pergunta', par: `A explicação, em ${b.texto.length} ${b.texto.length > 1 ? 'partes' : 'parte'}`, form: b.formula && b.tabela ? 'A fórmula e a tabela' : b.tabela ? 'A tabela' : 'A fórmula', ex: 'Um exemplo resolvido à mão', fecho: 'A frase para guardar' });
  // "Nesta parada": o roteiro da parada, com o que já passou (visto na margem) e o passo atual
  function blNesta(b, ps, kp) {
    const kinds = ps.map((p) => p.k).filter((k, i, a) => a.indexOf(k) === i), ia = kinds.indexOf(ps[kp].k), nomes = NOMES(b);
    const itens = kinds.map((k, i) => {
      const feito = i < ia, aqui = i === ia; let nm = nomes[k];
      if (aqui && k === 'par' && b.texto.length > 1) nm = `A explicação, parte ${ps[kp].i + 1} de ${b.texto.length}`;
      return `<li class="lin${feito ? ' feito' : ''}"><span class="num pq"${feito ? '' : ' aria-hidden="true"'}>${feito ? VISTO : i + 1}</span><p class="t uma">${aqui ? `<b>${nm}</b> <span class="s">· você está aqui</span>` : nm}</p></li>`;
    }).join('');
    return h(`<section class="bl-vem" data-r="4" aria-label="Nesta parada">${folga(4)}<p class="rot cz">Nesta parada</p><ol class="lista">${itens}</ol></section>`);
  }
  // o que vem de antes: na parada 1, os tópicos que precisa saber; nas outras, o "Guarde" da parada anterior
  function blAntes(n) {
    return n === 1
      ? h(`<section class="bl-antes" data-r="5">${folga(4)}<p class="rot cz">Antes você precisa saber</p><ul class="lista">${LI.antes.map((x) => `<li><p class="t"><a href="#" data-para="nada">${SI}${x.titulo}</a></p></li>`).join('')}</ul></section>`)
      : h(`<section class="bl-antes" data-r="5">${folga(4)}<p class="rot cz">Para lembrar, da parada ${n - 1}</p><p class="g"><mark>${B[n - 2].guarde}</mark></p></section>`);
  }
  function telaParada(o) {
    const n = est.n, b = B[n - 1], ps = passosDe(b), ULT = ps.length - 1;
    const kp = est.tudo ? ULT : Math.min(ULT, Math.max(0, est.passo)), tudo = !!est.tudo, abre = kp === 0 && !tudo, fecho = tudo || kp === ULT;
    // a figura começa no mínimo (os notáveis precisam de 3 linhas de rótulos acima e abaixo do eixo: no mínimo 8 ou 9)
    const novo = o && o.novo, baixa = raiz.classList.contains('baixa'), MINF = b.cena === 'notaveis' ? (baixa ? 8 : 9) : (baixa ? 6 : 7), MAXF = 13;
    trilha(LI.titulo);
    montaAbas(abasLicao(n));
    const tem = (k, i) => { const j = ps.findIndex((p) => p.k === k && (i == null || p.i === i)); return j >= 0 && j <= kp; };
    const palpite = guarda.le('palpite.' + b.id, '');
    if (figura) { figura.para(); figura = null; }
    const E = pagina(fe), Dd = pagina(fd), outra = (pg) => (pg === E ? Dd : E), maisLivre = (a, c) => (livres(a) >= livres(c) ? a : c);
    novoEl = null;
    // r4-M2: na esquerda (a página dos botões), um bloco que termina em marca-texto ("Guarde", "Para lembrar") só cabe com uma pauta
    // livre embaixo dele: fimG é essa pauta (0 ou 1), descontada de tudo o que mede lugar na esquerda
    const fimG = (pg) => (pg === E ? terminaEmMarca(E) : 0), folgaDe = (pg) => livres(pg) - fimG(pg);
    const cabeP = (pg, el) => { poe(pg, el); if (folgaDe(pg) < 0) { el.remove(); return false; } return true; };

    /* ----- esquerda: título, pergunta, texto ----- */
    const e = (html) => poe(E, h(html));
    e(`<div class="lin"><span class="num gr" aria-hidden="true">${n}</span><h1 class="h2">${b.titulo}</h1></div>`);
    let cxPalpite = null;
    if (abre) {
      e(folga(3));
      e(`<p class="q1">${b.pergunta}</p>`);
      e(folga(3));
      e('<p class="t it">Pense um instante. A resposta vem em seguida.</p>');
      e(`<p class="rot cz an-rot">${ICO_LAPIS}<span>Escreva o que você acha (opcional)</span></p>`);
      cxPalpite = e('<div class="notas-caixa fixa" style="height:60px"><textarea class="notas" id="palpite" data-livre spellcheck="false" maxlength="160" aria-label="Escreva o que você acha (opcional)" placeholder="Seu palpite, direto nas linhas."></textarea></div>');
    } else {
      e(`<p class="t it">${b.pergunta}</p>`);
      if (palpite && !fecho) e(`<p class="t palp uma"><span class="rot cz">Seu palpite</span> <span class="tinta-aluno">${palpite.replace(/</g, '&lt;')}</span></p>`);
      e(folga(3));
      const corpo = e('<div class="corpo" data-r="8"></div>');
      b.texto.forEach((t, i) => { if (tem('par', i)) { const p = h(`<p class="t par" data-i="${i}">${t}</p>`); corpo.appendChild(p); prepara(p); } });
    }
    const rotProg = `Parada ${n} de ${N}` + (tudo ? '' : ` · passo ${kp + 1} de ${ps.length}`);
    let acoes;
    if (tudo) acoes = `<button class="bt-ir" type="button" id="bt-entendi">Entendi${SETA}</button><button class="bt-2 alto" type="button" id="bt-modo">Voltar ao passo a passo</button>`;
    else if (kp < ULT) acoes = `<button class="bt-ir" type="button" id="bt-continua">Continuar${SETA}</button><span class="tecla" aria-hidden="true"><kbd>Enter</kbd>ou<kbd>→</kbd></span>`;
    else acoes = `<button class="bt-ir" type="button" id="bt-entendi">Entendi${SETA}</button><button class="bt-2 alto" type="button" id="bt-ainda" aria-pressed="${prog[b.id] === 'dep'}">Ainda não</button>`;
    const ver = tudo ? '' : '<button class="elo" type="button" id="bt-modo" data-livre>ver a seção inteira</button>';
    const mapa = `<a class="s" href="${endereco({ t: 'mapa' })}" data-para='{"t":"mapa"}'>${SETINHA_E}Mapa</a>`;
    // janela baixa: o pé vira uma linha só (fólio, mapa, progresso e minimapa); "ver a seção inteira" sobe para a linha dos botões.
    // Na seção inteira em 1280 (sem "ver a seção inteira", progresso curto) também: a linha que sobra devolve o respiro antes do
    // "Guarde" (r2-B3)
    E.X.innerHTML = baixa || (tudo && raiz.classList.contains('justo'))
      ? `<div class="acoes" data-livre>${acoes}<span class="cresce"></span>${MAIS}${ver}</div>
         <div class="pe"><b class="fol">${2 * n + 1}</b>${mapa}<span class="s">${rotProg}</span><span class="cresce"></span>${minimapa(n, 168)}</div>`
      : `<div class="acoes" data-livre>${acoes}</div>
         <div class="pe"><span class="s">${rotProg}</span>${MAIS}<span class="cresce"></span>${ver}</div>
         <div class="pe"><b class="fol">${2 * n + 1}</b>${mapa}<span class="cresce"></span>${minimapa(n)}</div>`;

    /* ----- direita: a figura (começa no tamanho mínimo e cresce no fim) ----- */
    const etq = poe(Dd, h(`<figure class="etq" style="--r:${MINF}" aria-label="Figura do ciclo"><span class="fita" aria-hidden="true"></span><div class="cic"></div><div class="leg"></div></figure>`));
    let linhasFig = MINF; const figura_ = (r) => { linhasFig = r; etq.style.setProperty('--r', r); };
    Dd.X.innerHTML = `<div class="pe dir">${MAIS}<span class="cresce"></span><span class="s">${LI.titulo}</span><b class="fol">${2 * n + 2}</b></div>`;
    prepara(E.X); prepara(Dd.X);

    /* ----- blocos que procuram lugar: fórmula, tabela, exemplo, "Guarde" e "Cuidado" ----- */
    const blForm = () => h(`<section class="bl-form" aria-label="Fórmula"><div class="form"><span>${b.formula}</span></div></section>`);
    const blTab = () => h(`<section class="bl-tab" data-r="6" aria-label="Tabela">${folga(2)}${tabela(b.tabela)}</section>`);
    const blEx = () => { const ex = b.exemplo; return h(`<section class="bl-ex" data-r="6" aria-label="Exemplo resolvido">
        ${folga(2)}
        <p class="rot an-rot"><span>Exemplo resolvido</span><button class="mini" type="button" id="bt-escreve" data-livre style="margin-left:auto;align-self:center">Escrever de novo</button></p>
        <p class="t"><b>${ex.enunciado}</b></p>
        <ol>${ex.passos.map((p, i) => `<li class="lin"><span class="num pq" aria-hidden="true">${i + 1}</span><p class="t">${p.faz}</p><p class="conta">${p.conta}</p></li>`).join('')}</ol>
        <p class="conta resp" data-r="1"><span class="rot cz">Resposta</span><span class="resp-t">${ex.resposta}</span></p></section>`); };
    const blGuarde = () => h(`<section class="bl-guarde" data-r="10" aria-label="Para guardar">${folga(4)}<p class="rot">Guarde</p><p class="g"><mark class="${novo === 'fecho' ? 'passa' : ''}">${b.guarde}</mark></p></section>`);
    const blCuid = () => (b.cuidado || palpite) ? h(`<section class="bl-cuid" data-r="7">${b.cuidado ? `<div class="cuid"><p class="rot vm">${ICO_CUID}<span>Cuidado</span></p><p class="t">${b.cuidado}</p></div>` : ''}${palpite ? `<p class="t tinha uma" data-r="2"><span class="rot cz">Você tinha escrito</span> <span class="tinta-aluno">${palpite.replace(/</g, '&lt;')}</span></p>` : ''}</section>`) : null;
    // um bloco vai para a página que ele prefere; se não couber, para a outra; se não couber em nenhuma, sem o respiro;
    // se ainda assim não couber, fica na página com mais espaço e ela rola por dentro (os botões continuam à vista)
    // (a pauta livre embaixo do marca-texto, à esquerda, é pedida primeiro; sem lugar para ela, vale caber sem ela antes de rolar)
    function coloca(el, pref, so) {
      if (cabeP(pref, el)) return pref; if (!so && cabeP(outra(pref), el)) return outra(pref);
      const r = el.querySelector(':scope > .folga'); if (r) { r.remove(); if (cabeP(pref, el)) return pref; if (!so && cabeP(outra(pref), el)) return outra(pref); }
      if (cabe(pref, el)) return pref; if (!so && cabe(outra(pref), el)) return outra(pref);
      const alvo = so ? pref : maisLivre(pref, outra(pref)); poe(alvo, el); return alvo;
    }
    // cabe na direita contando com a figura, que ainda pode encolher até 6 linhas (fora da janela baixa e da cena dos notáveis)
    const encolhe = () => (!baixa && b.cena !== 'notaveis' ? Math.max(0, linhasFig - 6) : 0);
    // (depois da figura, saem os respiros de prioridade menor da direita, como o de cima do exemplo: o "Guarde" fica com o dele)
    const cabeD = (el) => {
      poe(Dd, el); const l = livres(Dd), enc = encolhe(); if (l >= 0) return true; if (l + enc >= 0) { figura_(linhasFig + l); return true; }
      const men = $$('.folga', Dd.R).filter((x) => +(x.dataset.p || 5) < 4 && !el.contains(x)).length;
      if (l + enc + men >= 0) { figura_(linhasFig - enc); aperta(Dd, 0, false); return true; }
      el.remove(); return false;
    };
    // a ordem de leitura vale dentro de cada página: à esquerda, texto, fórmula, tabela, "Guarde"; à direita, figura, fórmula, tabela, exemplo, "Guarde"
    if (!abre && tem('form') && b.formula) { const x = blForm(); coloca(x, b.exemplo ? E : Dd); if (novo === 'form') novoEl = x; }
    if (!abre && tem('form') && b.tabela) { const x = blTab(); poe(E, x); ajustaTab(x); x.remove(); const pg = coloca(x, E); ajustaTab(x); if (novo === 'form' && !novoEl) novoEl = x; void pg; }
    if (!abre && tem('ex')) { const x = blEx(); if (raiz.classList.contains('justo')) { poe(Dd, x); juntaContas(x); x.remove(); } coloca(x, Dd, true); if (novo === 'ex') novoEl = x; }
    if (!abre && tem('fecho')) {
      // "Guarde" e "Cuidado" juntos, de preferência à esquerda; se não couberem juntos em nenhuma página, separam
      const g = blGuarde(), c = blCuid(), un = h('<div class="bl-fecho"></div>'); un.appendChild(g); if (c) un.appendChild(c);
      let junto = cabeP(E, un) || cabeP(Dd, un);
      const rg = $('.folga', g);
      if (!junto && rg) { rg.remove(); junto = cabeP(E, un) || cabeP(Dd, un); }
      if (!junto) {
        // separados, o "Guarde" volta a tentar com o respiro de cima (r2-B3: não fica colado no último parágrafo quando há linha)
        // (se ele cabe à esquerda tirando só respiros de prioridade menor, como o que fica depois da pergunta, saem esses)
        if (rg) g.prepend(rg);
        const menores = $$('.folga', E.R).filter((x) => +(x.dataset.p || 5) < 4).length;
        let lugarG = null;
        poe(E, g); if (folgaDe(E) + menores >= 0) { aperta(E, fimG(E), false); lugarG = E; } else g.remove();
        // r4-M2: sem lugar à esquerda para o "Guarde" com a pauta livre embaixo, ele fecha a direita (com o respiro de cima, se der) e o
        // "Cuidado" fica à esquerda, onde termina o texto: nenhum marca-texto encosta nos botões
        // (para o "Cuidado" caber, saem antes os respiros de prioridade menor da esquerda, como para o "Guarde"; se não der, tudo volta)
        if (!lugarG && c) {
          poe(E, c); const tirados = [];
          for (const x of $$('.folga', E.R).map((e, i) => ({ e, p: +(e.dataset.p || 5), i })).filter((x) => x.p < 4).sort((a, d) => a.p - d.p || d.i - a.i)) {
            if (livres(E) >= 0) break; tirados.push([x.e, x.e.parentNode, x.e.nextSibling]); x.e.remove();
          }
          if (livres(E) >= 0) { if (cabeD(g)) lugarG = Dd; else if (rg) { rg.remove(); if (cabeD(g)) lugarG = Dd; else g.prepend(rg); } }
          if (!lugarG) { c.remove(); tirados.reverse().forEach(([e, pai, nx]) => pai.insertBefore(e, nx)); }
        }
        if (!lugarG) lugarG = coloca(g, E);
        if (c && !c.isConnected && !(lugarG === E && cabeP(E, c))) coloca(c, Dd, lugarG === Dd);
      }
      if (novo === 'fecho') novoEl = g;
    }
    // folha cheia: saem os respiros (os dos blocos primeiro); na direita, a figura ainda pode perder uma linha antes de a página rolar
    // (os que saem aqui voltam no fim se a página tiver linha livre, ou se ela rolar de qualquer jeito: devolve)
    if (livres(E) < 0) aperta(E, 0, false); if (livres(Dd) < 0) aperta(Dd, 0, false);
    if (livres(Dd) < 0 && !baixa && b.cena !== 'notaveis') figura_(Math.max(6, linhasFig + livres(Dd)));
    // a resposta do exemplo na última linha da direita: a figura cede uma linha (se puder; senão, sai o respiro de cima do exemplo)
    // para o sublinhado duplo não cair em cima do pé
    { const u = Dd.R.lastElementChild; if (u && u.matches('.bl-ex') && livres(Dd) === 0) { if (linhasFig > 6 && b.cena !== 'notaveis') figura_(linhasFig - 1); else { const r = u.querySelector(':scope > .folga'); if (r) r.remove(); } } }

    /* ----- o que sobra (r3): o palpite inteiro; os respiros que saíram voltam ao "Guarde", ao texto e ao "Cuidado"; o conteúdo real
       ("Nesta parada", "Para lembrar"); a figura cresce; "Na prova" só onde a página sobra de verdade; os outros respiros voltam; o resto
       é do aluno ("Suas anotações"); por último, "A seguir" ----- */
    // o palpite do aluno volta inteiro (até 3 linhas) quando a página tem lugar; sem lugar, numa linha só, com reticências (r2-M5)
    $$('.palp.uma, .tinha.uma').forEach((p) => { const pg = p.closest('#fe') ? E : Dd; p.classList.remove('uma'); if (livres(pg) < 0) p.classList.add('uma'); });
    devolve(E, () => folgaDe(E), 7); devolve(Dd, () => livres(Dd), 7);
    const livE = () => livres(E), livreDe = (pg) => (pg === E ? livE() : livres(Dd));
    // a figura reserva um tamanho confortável (ALVO); cada bloco que sobra vai para a página mais vazia, descontada essa reserva
    const ALVO = Math.min(MAXF, Math.max(linhasFig, Math.floor(LINHAS * 0.45)));
    const vazia = () => (livE() > livres(Dd) - (ALVO - linhasFig) ? [E, Dd] : [Dd, E]);
    // um bloco que entra de sobra vem sempre com a pauta livre de cima (r3-B2): se não cabe com ela, não entra
    const blProva = () => h(`<section class="bl-prova" data-r="3" aria-label="Na prova">${folga(4)}<p class="rot cz">Na prova</p><p class="t">${LI.naProva.texto}</p><p class="s provas">${LI.naProva.provas.join(' · ')}</p></section>`);
    const entra = (pg, el) => { poe(pg, el); if (livreDe(pg) - fimG(pg) < 0) { el.remove(); return false; } return true; };
    const naMaisVazia = (el) => { const [a, c] = vazia(); return entra(a, el) || entra(c, el); };
    if (abre) {
      // esquerda: o palpite tem de 2 a 4 linhas; depois dele, o que vem de antes, se couber (com o respiro)
      const antes = blAntes(n);
      let ln = Math.max(2, Math.min(4, livres(E) + 2)); cxPalpite.style.height = ln * PAUTA + 'px';
      poe(E, antes);
      while (folgaDe(E) < 0 && ln > 2) { ln--; cxPalpite.style.height = ln * PAUTA + 'px'; }
      if (folgaDe(E) < 0) { antes.remove(); ln = Math.max(2, Math.min(4, livres(E) + ln)); cxPalpite.style.height = ln * PAUTA + 'px'; }
      // o roteiro da parada: de preferência à esquerda (lá não entram "Suas anotações", porque já há o campo do palpite)
      { const np = blNesta(b, ps, kp); if (!entra(E, np)) naMaisVazia(np); }
      // "Na prova" é da abertura (r4-B5: em 1280 a figura crescia antes e ele não cabia mais): entra antes de a figura crescer, desde
      // que ela ainda fique com o tamanho confortável (ALVO). Na janela baixa (1366×657) a figura ficaria pequena demais: lá ele não entra
      { const pv = blProva(); if (!entra(E, pv)) { poe(Dd, pv); if (livres(Dd) < ALVO - linhasFig) pv.remove(); } }
      const ta = $('#palpite'); ta.value = palpite; let bom = palpite; miraLinha(cxPalpite);
      ta.addEventListener('input', () => { if (ta.scrollHeight > ta.clientHeight + 2) { ta.value = bom; return; } bom = ta.value; guarda.poe('palpite.' + b.id, bom.trim()); });
    } else if (!fecho) {
      // passo a passo: o roteiro da parada e o que vem de antes
      naMaisVazia(blNesta(b, ps, kp)); naMaisVazia(blAntes(n));
    } else {
      // no fecho e na seção inteira: o que vem de antes ("Para lembrar" ou "Antes você precisa saber")
      naMaisVazia(blAntes(n));
    }
    // a figura cresce primeiro, até o máximo (a resposta do exemplo, com o sublinhado duplo, não fica colada no pé: se ela é a última
    // coisa da direita, sobra uma linha)
    const exNoFim = () => { const u = Dd.R.lastElementChild; return !!(u && u.matches('.bl-ex')); };
    figura_(linhasFig + Math.max(0, Math.min(MAXF - linhasFig, livres(Dd) - (exNoFim() ? 1 : 0))));
    // "Na prova" (os números reais do capítulo, só como informação; nenhum botão): na abertura da parada, se couber (de preferência à
    // esquerda, embaixo do palpite); nos outros passos, só onde a página sobra de verdade, com 10 linhas livres ou mais (r3: repetido
    // em quase toda página dupla, parecia enchimento; o lugar que sobra é do aluno)
    { const prova = blProva();
      if (abre) { if (!$('.bl-prova')) { if (!entra(E, prova)) entra(Dd, prova); } }
      else { const pg = livE() >= livres(Dd) ? E : Dd; if (livreDe(pg) >= 10) entra(pg, prova); } }
    // no fecho, "A seguir" fica no pé da parte que rola, logo acima dos botões, sempre com uma pauta livre em cima (r3-B2). Ele cede
    // lugar ao conteúdo real, mas não às linhas do aluno: se a esquerda ainda tem 2 linhas, elas ficam para ele, e ele entra por último
    // (com exatamente 5 linhas, "A seguir" deixaria 4 pautas vazias em cima dele e as anotações não caberiam: as linhas vão para elas)
    const RSV = fecho && livres(E) >= 2 && livres(E) !== 5 ? 2 : 0;
    devolve(E, () => livres(E) - Math.max(RSV, fimG(E))); devolve(Dd, () => livres(Dd) - (exNoFim() ? 1 : 0));
    // "Suas anotações": UM bloco por página dupla (r2-M4), sempre com respiro, rótulo e pelo menos 2 linhas, ou seja, 4 linhas livres ou
    // mais (r3-M1). Começa à esquerda quando lá cabe, e a direita continua as mesmas linhas (mesma chave, sem novo título); senão, à
    // direita. Com 3 linhas ou menos, elas ficam como respiro.
    const chave = 'parada.' + b.id, fE = abre ? -1 : livres(E) - RSV, fD = livres(Dd);
    if (fE >= 4) { const nb = poeNotas(E, chave, 10, fE); if (nb && fD >= 3) poeCont(Dd, nb, 8, fD); }
    else if (fD >= 4) poeNotas(Dd, chave, 8, fD);
    if (RSV && livres(E) >= 2) { const prox = n < N ? `${n + 1} · ${B[n].titulo}` : `Confira: ${LI.confira.length} perguntas rápidas`; poe(E, h(`<p class="s seguir"><span class="rot cz">A seguir</span>${prox}</p>`)); }

    /* ----- a figura ----- */
    const cic = $('.cic', etq), leg = $('.leg', etq);
    // na cena dos notáveis os rótulos dos ângulos ficam por fora do ciclo: a figura ganha um pouco mais de largura (M1)
    cic.style.width = (b.cena === 'notaveis' ? Math.min(etq.clientHeight + 30, Math.round(etq.clientWidth * 0.68)) : Math.min(etq.clientHeight, Math.round(etq.clientWidth * 0.66))) + 'px';
    figura = window.Ciclo.cria(cic, { linhas: () => linhasEm(cic), cena: b.cena });
    const linhasLeg = linhasEm(leg).length;
    const L1 = '<div class="l1" aria-hidden="true"></div>';
    // a legenda é montada a cada mudança do ângulo e MEDIDA (r2-M3: uma frase pode quebrar em duas linhas e o "Tocar de novo"
    // saía da etiqueta). Da forma mais folgada para a mais justa, fica a primeira que cabe nas linhas da etiqueta, sem passar da largura:
    // com respiros (em cima, entre frações seguidas, embaixo) e a dica; sem o respiro de baixo; sem o de cima; sem a dica; cosseno e
    // seno lado a lado (em vez do respiro entre as frações); por último, sem a linha "= … rad".
    const temFr = (r) => r.h.includes('class="fr"');
    const montaLeg = (Lg, op) => {
      const rows = Lg.map((r, i) => (op.resp && i > 0 && temFr(r) && temFr(Lg[i - 1]) ? L1 : '') + `<p class="${r.k}">${r.h}</p>`).join('');
      leg.innerHTML = `${op.topo ? L1 : ''}${rows}<div class="esp" style="flex:1"></div>${op.dica ? '<p class="dica">Arraste o ponto P.</p>' : ''}<div class="bts" data-livre><button class="mini" type="button" id="bt-toca" ${op.dica ? '' : 'title="Arraste o ponto P para testar"'}>Tocar de novo</button></div>${op.fim ? L1 : ''}`;
      sinais(leg);
      const filhos = [...leg.children].filter((c) => !c.classList.contains('esp'));
      return { linhas: Math.round(filhos.reduce((a, c) => a + c.getBoundingClientRect().height, 0) / PAUTA), largo: filhos.some((c) => c.scrollWidth > c.clientWidth + 2) };
    };
    const lado = (Lg) => { const i = Lg.findIndex((r) => /c-cos/.test(r.k)); if (i < 0 || !Lg[i + 1] || !/c-sen/.test(Lg[i + 1].k)) return Lg; const c = Lg.slice(); c.splice(i, 2, { k: 'v par', h: `<span class="c-cos">${Lg[i].h}</span><span class="c-sen">${Lg[i + 1].h}</span>` }); return c; };
    figura.aoMudar((info) => {
      const L0 = info.legenda, dica = leg.clientWidth >= 150, semRad = (Lg) => Lg.filter((r) => !(r.k === 'v' && /^= /.test(r.h)));
      const formas = [[L0, { topo: 1, resp: 1, dica, fim: 1 }], [L0, { topo: 1, resp: 1, dica }], [L0, { resp: 1, dica }], [L0, { resp: 1 }],
        [lado(L0), { dica }], [lado(L0), {}], [L0, {}], [semRad(lado(L0)), {}], [semRad(L0), {}]];
      for (const [Lg, op] of formas) { const m = montaLeg(Lg, op); if (m.linhas <= linhasLeg && !m.largo) return; }
      montaLeg(semRad(L0), {});
    });
    leg.addEventListener('click', (ev) => { if (ev.target.closest('#bt-toca')) figura.toca(); });
    if (novo === 'abre' || (o && o.tocaFigura)) figura.cena(b.cena); else figura.cena(b.cena, true);

    /* ----- o que acabou de entrar se escreve ----- */
    if (novo && typeof novo === 'object' && novo.k === 'par') novoEl = $(`.par[data-i="${novo.i}"]`, fe);
    if (novo != null && !reduz()) {
      if (typeof novo === 'object' && novo.k === 'par') { if (novoEl) emFila([novoEl]); }
      if (novo === 'form') { const f = $$('.bl-form .form > span, .bl-tab .tab'); if (f.length) emFila(f, { vel: 0.8 }); }
      if (novo === 'ex') escreveExemplo();
    }
    /* ----- ações ----- */
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    on('bt-continua', avanca); on('bt-entendi', entendi);
    on('bt-ainda', () => { prog[b.id] = 'dep'; guarda.poe('prog', prog); fala('Tudo bem. A parada fica marcada para você voltar.'); vai({ t: 'parada', n, passo: 1, tudo: false }); });
    on('bt-modo', () => vai(tudo ? { t: 'parada', n, passo: 0, tudo: false } : { t: 'parada', n, passo: ULT, tudo: true }));
    on('bt-escreve', escreveExemplo);
  }
  function escreveExemplo() {
    const ex = $('.bl-ex'); if (!ex || reduz()) return; if (animando) animando.fim();
    const els = $$('.t, .conta', ex).filter((e) => !e.closest('.rot'));
    emFila(els, (e) => e.classList.contains('conta') ? { alt: e.getBoundingClientRect().height, piso: 420 } : { vel: 0.7 });
  }
  function avanca() {
    if (est.t !== 'parada') return; if (animando) animando.fim();
    const b = B[est.n - 1], ps = passosDe(b), ULT = ps.length - 1;
    if (est.tudo || est.passo >= ULT) { entendi(); return; }
    const kp = Math.min(ULT, est.passo + 1), p = ps[kp];
    est = { t: 'parada', n: est.n, passo: kp, tudo: false };
    try { history.pushState(null, '', endereco(est)); } catch (x) { /* */ }
    desenha({ novo: p.k === 'par' ? p : p.k });
  }
  function volta() { if (est.t !== 'parada' || est.tudo) return; if (animando) animando.fim(); if (est.passo > 0) vai({ t: 'parada', n: est.n, passo: est.passo - 1, tudo: false }); }
  function entendi() {
    const b = B[est.n - 1]; prog[b.id] = 'ok'; guarda.poe('prog', prog);
    if (est.n < N) { est = { t: 'parada', n: est.n + 1, passo: 0, tudo: false }; try { history.pushState(null, '', endereco(est)); } catch (x) { /* */ } desenha({ novo: 'abre' }); }
    else vai({ t: 'mapa' });
  }
  function fala(t) { const v = $('#vivo'); v.textContent = ''; setTimeout(() => { v.textContent = t; }, 30); }

  /* ---------- desenha a tela ---------- */
  function desenha(o) {
    if (animando) { const a = animando; animando = null; a.fim && a.fim(); }
    if (figura) { figura.para(); figura = null; }
    fechaBalao();
    const chave = est.t + (est.n || ''), mesma = chave === ultTela;
    const rolou = mesma ? [fe, fd].map((f) => { const r = $('.rola', f); return r ? r.scrollTop : 0; }) : null;   // de um passo para o outro a rolagem fica onde está
    medeFolha();
    $('#bt-materia').hidden = est.t === 'parada';
    if (est.t === 'topico') telaTopico(); else if (est.t === 'mapa') telaMapa(); else telaParada(o);
    if (!mesma && ultTela && !reduz()) [fe, fd].forEach((f) => { f.classList.remove('troca'); void f.offsetWidth; f.classList.add('troca'); });
    espiral();
    // primeiro a página que não coube vira área de rolagem; depois a rolagem volta para onde estava (de um passo para o outro),
    // o que acabou de entrar vem para a vista e a dobra é conferida
    fimPaginas();
    if (rolou) [fe, fd].forEach((f, i) => { const r = $('.rola', f); if (r && r.classList.contains('rolavel')) r.scrollTop = Math.min(r.scrollHeight - r.clientHeight, Math.round(rolou[i] / PAUTA) * PAUTA); });
    mostra(novoEl);
    [fe, fd].forEach((f) => { dobra(f); marcaCorta(f); });
    ultTela = chave;
  }

  /* ---------- sumário (troca de tópico) ---------- */
  const sum = $('#sumario'), btSum = $('#bt-sumario');
  function abreSumario(abrir) {
    if (!abrir) { sum.hidden = true; btSum.setAttribute('aria-expanded', 'false'); return; }
    sum.innerHTML = `<h3>${TP.capitulo}</h3><button type="button" data-para='{"t":"topico"}' aria-current="${est.t === 'topico'}"><b>1</b><span>${TP.titulo}</span><small>Resumo do tópico</small></button>
      <h3>${LI.capitulo}</h3><button type="button" data-para='{"t":"mapa"}' aria-current="${est.t === 'mapa'}"><b>4</b><span>${LI.titulo}</span><small>Mapa do capítulo, ${N} paradas</small></button>
      ${B.map((b, i) => `<button type="button" data-para='${JSON.stringify({ t: 'parada', n: i + 1, passo: 0, tudo: false })}' aria-current="${est.t === 'parada' && est.n === i + 1}"><b></b><span>${i + 1}. ${b.titulo}</span></button>`).join('')}`;
    sum.hidden = false; btSum.setAttribute('aria-expanded', 'true');
  }
  btSum.addEventListener('click', (ev) => { ev.stopPropagation(); abreSumario(sum.hidden); });
  document.addEventListener('click', (ev) => { if (!sum.hidden && !ev.target.closest('.sum')) abreSumario(false); });

  /* ---------- cliques de navegação (data-para) e "continua abaixo" ---------- */
  document.addEventListener('click', (ev) => {
    const m = ev.target.closest('[data-mais]');
    if (m) { const R = $('.rola', m.closest('.folha')); R.scrollBy({ top: Math.max(PAUTA, Math.floor((R.clientHeight - 2 * PAUTA) / PAUTA) * PAUTA), behavior: reduz() ? 'auto' : 'smooth' }); return; }
    const a = ev.target.closest('[data-para]'); if (!a) return;
    ev.preventDefault(); const v = a.getAttribute('data-para'); if (v === 'nada') return;
    abreSumario(false); const e = JSON.parse(v); vai(e); if (e.t === 'parada' && !e.tudo && e.passo === 0) { /* a figura toca ao abrir a parada */ figura && figura.toca(); }
  });

  /* ---------- marca-texto do aluno: selecionar um trecho do texto e passar o marca-texto; clicar na marca: "Apagar a marca" ---------- */
  let balao = null;
  function fechaBalao() { if (balao) { balao.remove(); balao = null; } }
  function poeBalao(txt, cx, fn) { balao = h(`<button class="balao" type="button"><i></i>${txt}</button>`); balao.style.left = cx.left + cx.width / 2 + 'px'; balao.style.top = Math.max(60, cx.top) + 'px'; document.body.appendChild(balao); balao.addEventListener('click', () => { fn(); fechaBalao(); }); }
  document.addEventListener('mouseup', (ev) => {
    if (ev.target.closest && ev.target.closest('.balao')) return;
    setTimeout(() => {
      fechaBalao(); const s = getSelection();
      if (!s || s.isCollapsed || !s.rangeCount) { const mk = ev.target.closest && ev.target.closest('.par mark'); if (mk) poeBalao('Apagar a marca', mk.getBoundingClientRect(), () => mk.replaceWith(...mk.childNodes)); return; }
      const r = s.getRangeAt(0), ini = r.startContainer.parentElement && r.startContainer.parentElement.closest('.par'), fim = r.endContainer.parentElement && r.endContainer.parentElement.closest('.par');
      if (!ini || ini !== fim || !String(s).trim()) return;
      poeBalao('Passar marca-texto', r.getBoundingClientRect(), () => { try { const m = document.createElement('mark'); m.appendChild(r.extractContents()); r.insertNode(m); m.title = 'Clique para apagar a marca'; } catch (e) { /* seleção atravessando uma fração: fica sem marca */ } s.removeAllRanges(); });
    }, 0);
  });

  /* ---------- teclado ---------- */
  document.addEventListener('keydown', (ev) => {
    const campo = ev.target.matches && ev.target.matches('input, textarea');
    if (ev.key === 'Escape') { abreSumario(false); fechaBalao(); if (campo) ev.target.blur(); return; }
    if (campo || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === '/') { ev.preventDefault(); $('#busca').focus(); return; }
    if (est.t === 'parada') {
      if (ev.key === 'ArrowRight' || (ev.key === 'Enter' && !(ev.target.closest && ev.target.closest('button, a')))) { ev.preventDefault(); avanca(); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); volta(); }
      else if (ev.key === 'm' || ev.key === 'M') vai({ t: 'mapa' });
    }
  });

  /* ---------- começo ---------- */
  let tr = 0;
  addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => desenha(), 80); });
  aplicaTema();
  const pronto = () => {
    // a calha da barra de rolagem (fina) é medida uma vez: o texto da parte que rola fica com a mesma margem do pé fixo
    medeFolha(); const t = pagina(fe); t.R.classList.add('rolavel'); const gut = t.R.offsetWidth - t.R.clientWidth; raiz.style.setProperty('--gut', gut + 'px');
    desenha(est.t === 'parada' && est.passo === 0 && !est.tudo ? { tocaFigura: true } : undefined); raiz.classList.add('pronto');
  };
  // todas as letras carregadas antes do 1.º desenho (a itálica, a Caveat e a Kalam só carregariam quando aparecessem, e a
  // página seria medida com a letra provisória: as decisões de "cabe / não cabe" sairiam erradas)
  const FACES = [['400 17px "Familjen Grotesk"'], ['700 17px "Familjen Grotesk"'], ['italic 400 17px "Familjen Grotesk"'], ['italic 700 17px "Familjen Grotesk"'],
    ['800 20px "Inter Tight"'], ['700 15px "Inter Tight"'], ['800 20px "Inter Tight Grego"', 'θπ'], ['500 26px Caveat'], ['26px Kalam', 'Lπ'], ['700 27px "Dancing Script"']];
  if (document.fonts && document.fonts.load) Promise.all(FACES.map(([f, t]) => document.fonts.load(f, t || 'Aa1').catch(() => null))).then(() => document.fonts.ready).then(pronto, pronto); else pronto();
})();
