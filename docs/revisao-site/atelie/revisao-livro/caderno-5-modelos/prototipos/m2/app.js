// Modelo 2: Fichário. Protótipo navegável do livro de revisão de Matemática (JS puro).
// Telas: ?t=topico | mapa | abre | licao | exemplo  (e &tema=escuro). Também: ?t=parada&p=5&passo=2  e  &tudo=1&f=B.
// Conteúdo: ../comum/conteudo.js (lição) e ../comum/dados-reais.js (tópico e números do banco). Nenhum texto ou número muda aqui.
// Correção 1 (revisão independente de 20/12/2026): itens A1 a A7, M1 a M10 e B1 a B11 de revisor/RELATORIO.md; o que mudou está em revisor/CORRECAO-1.md.
// Correção 2 (revisão de 20/12/2026, rodada 2): itens A8, M11 a M13 e B12 a B16 de revisor/RELATORIO-2.md; o que mudou está em revisor/CORRECAO-2.md.
// Correção 3 (rodada 3): B17 e B18 de revisor/RELATORIO-3.md, só no estilo (aqui, o "top" dos botões da ficha saiu do atributo style); ver revisor/CORRECAO-3.md.
// Na janela baixa o pé de cada folha ocupa uma pauta a menos (o número da página entra na linha das ações), para sobrar
// uma pauta em branco entre a última caixa e os botões (M12) e para o título do mapa ter o seu respiro (B16).
(() => {
  'use strict';
  const D = window.DADOS_REAIS, LI = window.LICAO, PA = 32;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dois = (n) => String(n).padStart(2, '0');
  const dataBR = (d) => `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`;
  const HOJE = new Date(), ONTEM = new Date(HOJE.getTime() - 864e5);
  const TOP_LICAO = LI.id, TOP_RESUMO = D.topico.id;

  /* ---------------- estado (fica só nesta aba) ---------------- */
  const CHAVE = 'aprendice.m2.estado';
  // semente de exemplo: as 4 primeiras paradas já entendidas ontem e a ficha "π rad = 180°" já na véspera
  const semente = () => ({ marcas: { sencos: ['o cosseno é lido no eixo horizontal e o seno no eixo vertical'] }, entendi: { porque: dataBR(ONTEM), radiano: dataBR(ONTEM), arco: dataBR(ONTEM), ciclo: dataBR(ONTEM) }, depois: {}, lido: {}, rever: {}, revisado: { [TOP_LICAO]: dataBR(ONTEM) }, vespera: [TOP_LICAO + ':radiano'], palpite: {} });
  let est; try { est = JSON.parse(sessionStorage.getItem(CHAVE)); } catch (e) {} if (!est || !est.entendi) est = semente(); if (!est.marcas) est.marcas = {};
  const salva = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify(est)); } catch (e) {} };

  /* ---------------- ícones (traço fino) ---------------- */
  const IC = {
    seta: '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5"/></svg>',
    volta: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M6 1 1 6l5 5"/></svg>',
    sep: '<svg class="sep" viewBox="0 0 7 12" aria-hidden="true"><path d="M1 1l5 5-5 5"/></svg>',
    lupa: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.6" cy="7.6" r="5.6"/><path d="M12 12l4.4 4.4"/></svg>',
    cuidado: '<svg viewBox="0 0 20 19" aria-hidden="true"><path d="M10 1.6 18.6 17H1.4L10 1.6Z"/><path d="M10 7.4v4.6M10 14.4v.2"/></svg>',
    levar: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12 11.5 2.5M5.2 2.2h6.6v6.6"/></svg>',
    certo: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.6 5.6 11 12 3.4"/></svg>',
    lapis: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 15.5l.9-3.6L12.6 2.7a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L6.1 14.6l-3.6.9Z"/><path d="M11.2 4.1l2.7 2.7"/></svg>',
    duvida: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.2"/><path d="M6.9 7.1a2.2 2.2 0 1 1 3.3 1.9c-.8.5-1.2 1-1.2 1.8M9 13.2v.2"/></svg>',
    baixo: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>',
    // "→" não existe nas fontes do site: a seta é desenhada (M6)
    tecla: '<svg class="seta-t" viewBox="0 0 14 10" role="img" aria-label="seta para a direita"><path d="M1.5 5h10.5M8.4 1.6 12 5 8.4 8.4"/></svg>',
    clipe: '<svg class="clipe" viewBox="0 0 22 50" aria-hidden="true"><path class="k0" d="M5.2 27V36.2A6 6 0 0 0 17.2 36.2V16.5"/><path class="k4" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15"/><path class="k2" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15"/><path class="k1" d="M3.5 26V35M15.5 34V9"/></svg>',
  };
  // sinais que a Caveat não tem, desenhados no traço da caneta (como ui/maoGlifos.tsx do site)
  const GL = {
    'θ': '<svg class="gl" viewBox="0 0 11 17" role="img" aria-label="teta"><path d="M5.9 1.3C3.2 1.3 1.5 4.9 1.5 8.8c0 3.8 1.4 6.8 3.7 6.8 2.8 0 4.6-3.8 4.6-7.7 0-3.8-1.3-6.6-3.9-6.6ZM1.9 8.9l7.6-.9"/></svg>',
    '≈': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="aproximadamente"><path d="M1.5 8.6c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6M1.5 13c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6"/></svg>',
    '≠': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="diferente de"><path d="M1.8 8h9.4M1.8 12.4h9.4M9.6 4.2 3.8 16"/></svg>',
  };
  const glifos = (h) => h.replace(/[θ≈≠]/g, (c) => GL[c]).replace(/π(?![^<]*>)/g, '<span class="pi">π</span>');
  // no texto corrido, "≈" (que nenhuma fonte do site tem) sai desenhado no traço da letra; o texto continua o mesmo (M6)
  const sinais = (h) => String(h).replace(/≈(?![^<]*>)/g, '<span class="aprox" role="img" aria-label="aproximadamente"></span>');
  // "termo = fração = …" fica numa linha só: a quebra não separa "sen θ =" da fração (B6)
  const FR_S = '<span class="fr"><span>[^<]*</span><span>[^<]*</span></span>', TERMO = `(?:${FR_S}|[^\\s<>,;:()]+(?: θ)?)`;
  const CONTA = new RegExp(`${TERMO}(?: = ${TERMO})+`, 'g');
  const semQuebra = (h) => String(h).replace(CONTA, (m) => (m.includes('class="fr"') ? `<span class="nw">${m}</span>` : m));
  // par de coordenadas, como (−1, 0) ou (cos θ, sen θ), também não se parte
  const semQuebraPar = (h) => String(h).replace(/\([^()<>]{1,16}, [^()<>]{1,16}\)(?![^<]*>)/g, (m) => `<span class="nw">${m}</span>`);
  const texto = (h) => sinais(semQuebraPar(semQuebra(h)));
  const mao = (h) => `<span class="mao">${glifos(h)}</span>`;
  const l = (html, cls = '', attr = '') => `<div class="l ${cls}"${attr ? ' ' + attr : ''}>${html}</div>`;
  const s = (cls, html) => `<span class="${cls}">${html}</span>`;
  // "$...$" dos pontos do tópico: a conta sai à mão, com a fração empilhada
  function tex(str) {
    return str.split('$').map((seg, i) => {
      if (i % 2 === 0) return seg;
      let h = seg.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => window.F(a, b)).replace(/\{,\}/g, ',').replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\\neq/g, '≠').replace(/\\%/g, '%');
      h = h.replace(/([=+≠])(?![^<]*>)/g, ' $1 ');
      return mao(h);
    }).join('');
  }
  // depois de montar: toda fração leva data-frac; a raiz perde o texto escondido e ganha rótulo
  function arremata(raiz) {
    $$('.fr', raiz).forEach((e) => e.setAttribute('data-frac', ''));
    $$('.rz', raiz).forEach((e) => { const r = $('.rz-l', e); if (r) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', r.textContent); r.remove(); } });
  }

  /* ---------------- rota ---------------- */
  const q = new URLSearchParams(location.search);
  let v = (() => {
    const t = q.get('t') || 'topico';
    if (t === 'mapa') return { tela: 'mapa' };
    if (t === 'abre') return { tela: 'parada', i: 0, passo: 0, tudo: false };
    if (t === 'licao') return { tela: 'parada', i: 4, passo: 0, tudo: true, folha: 'A' };
    if (t === 'exemplo') return { tela: 'parada', i: 7, passo: 0, tudo: true, folha: 'B' };
    if (t === 'parada') { const i = Math.max(0, Math.min(LI.blocos.length - 1, (+q.get('p') || 1) - 1)); return { tela: 'parada', i, passo: +q.get('passo') || 0, tudo: q.get('tudo') === '1', folha: q.get('f') === 'B' ? 'B' : 'A' }; }
    return { tela: 'topico' };
  })();
  let primeira = true, fig = null, figChave = '', dataNova = false, parNovo = false;
  function endereco() {
    const u = new URLSearchParams(); const esc = document.documentElement.dataset.theme === 'dark';
    if (v.tela === 'parada') { u.set('t', 'parada'); u.set('p', v.i + 1); if (v.tudo) { u.set('tudo', '1'); if (v.folha === 'B') u.set('f', 'B'); } else if (v.passo) u.set('passo', v.passo); } else u.set('t', v.tela);
    if (esc) u.set('tema', 'escuro'); history.replaceState(null, '', '?' + u.toString());
  }
  function vai(novo, semTroca) { v = novo; if (fig) fig.para(); render(); endereco(); if (!semTroca && !reduz()) { const f = $('.fich'); f.classList.remove('troca'); void f.offsetWidth; f.classList.add('troca'); } $('#mesa').focus({ preventScroll: true }); }

  /* ---------------- medidas: a folha tem um número inteiro de linhas ---------------- */
  // janela baixa (até 720px de altura, como o livro do site): a 1.ª linha sobe 12px, a mesa encosta mais no topo e no pé,
  // o cabeçalho de folha fica numa pauta só e a página direita junta o passo às ações (A7)
  let M = {};
  function medidas() {
    const w = innerWidth, h = innerHeight, mainH = h - 56, baixa = h <= 720, y0 = baixa ? 36 : 48, base = y0 + 18;
    const K = Math.max(11, Math.floor((mainH - (baixa ? 32 : 54) - base) / PA)), H = base + PA * K;
    const Wf = Math.max(430, Math.floor((Math.min(w, 1500) - 44 - 58) / 2));
    return { K, H, Wf, y0, baixa, top: Math.max(baixa ? 14 : 22, Math.floor((mainH - H) / 2) - 2), estreito: Wf < 620 };
  }

  /* ---------------- topo ---------------- */
  function topo() {
    const esc = document.documentElement.dataset.theme === 'dark', fim = v.tela === 'topico' ? D.topico.titulo : LI.titulo;
    const nv = est.vespera.length;
    $('#topo').innerHTML = `
      <nav class="trilha" aria-label="Onde você está"><a class="volta" href="#" data-parado>${IC.volta}Revisão</a>${IC.sep}<a class="nome" href="#" data-parado>Matemática</a>${IC.sep}<span class="fim">${fim}</span></nav>
      <div class="busca">${IC.lupa}<input type="search" aria-label="Buscar no livro" placeholder="Buscar: radiano, logaritmo, sen 150°"><kbd>/</kbd></div>
      <div class="ferr">${v.tela !== 'parada' ? '<button class="bt" data-parado>A matéria inteira</button>' : ''}<button class="bt" data-parado>Sumário do livro</button><button class="bt bt-vesp" id="btVesp" aria-expanded="false" aria-label="Folha de véspera: ${nv} ${nv === 1 ? 'ficha' : 'fichas'}">Véspera <b class="${nv ? '' : 'zero'}">${nv}</b></button><button class="bt bt-tema" id="btTema" aria-label="Trocar entre dia e noite">${esc ? 'Dia' : 'Noite'}</button><div class="vesp-pop" id="vespPop" hidden></div></div>`;
  }
  function fichaInfo(chave) {
    if (chave === TOP_RESUMO) return { rot: D.topico.titulo + ' · cuidado', corpo: `<span class="v-g">Não some denominadores.</span>` };
    const b = LI.blocos.find((x) => TOP_LICAO + ':' + x.id === chave); if (!b) return null;
    const n = LI.blocos.indexOf(b) + 1;
    return { rot: `Parada ${n} · ${b.titulo}`, corpo: (b.formula ? `<span class="v-f">${glifos(b.formula)}</span>` : '') + `<span class="v-g">${b.guarde}</span>` };
  }
  function vespPop(abre) {
    const p = $('#vespPop'), bt = $('#btVesp'); if (abre === undefined) abre = p.hidden; p.hidden = !abre; bt.setAttribute('aria-expanded', String(abre)); if (!abre) return;
    const itens = est.vespera.map((c) => { const f = fichaInfo(c); return f ? `<li><small>${f.rot}</small>${f.corpo}<button data-tira="${c}">Tirar</button></li>` : ''; }).join('');
    p.innerHTML = `<h3>Folha de véspera</h3><p>As fichas que você escolheu para a última leitura antes da prova.</p>${itens ? `<ul>${itens}</ul>` : '<div class="vazio">Nenhuma ficha ainda. Use "Levar para a véspera" numa ficha.</div>'}`;
    arremata(p);
  }

  /* ---------------- peças da folha ---------------- */
  // "Revisado em": a data da última leitura; antes da 1.ª, só "ainda não" (não é campo de formulário: B3)
  function cab(cap, top, chave) {
    const d = est.revisado[chave], data = `<span class="t-val data${d ? '' : ' vazia'}${d && dataNova ? ' nova' : ''}">${d || 'ainda não'}</span>`;
    if (M.baixa) return `<header class="cab cab-1"><div class="cab-c">${l(s('t-nome', 'Matemática'))}</div><div class="cab-c">${l(s('t-val', top), 'sem-quebra')}</div><div class="cab-c">${l(s('t-rot', 'Revisado em') + data)}</div></header>`;
    return `<header class="cab"><div class="cab-c">${l(s('t-nome', 'Matemática'))}${l(s('t-rot', 'Revisado em') + data)}</div><div class="cab-c">${l(s('t-rot', 'Capítulo') + s('t-val', cap))}${l(s('t-rot', 'Tópico') + s('t-val', top))}</div></header>`;
  }
  const acaoVespera = (chave) => { const on = est.vespera.includes(chave); return `<button class="acao" data-livre data-vespera="${chave}" aria-pressed="${on}">${on ? IC.certo + 'Na véspera' : IC.levar + 'Levar para a véspera'}</button>`; };
  function prova(total, texto, niv, provas) {
    return `<section class="prova" aria-label="Cai na prova">${l(s('t-eti-prova', 'Cai na prova'))}
      ${l(texto ? s('t-qn', total) + texto.replace(/^\d+\s*/, '') : s('t-qn', total) + 'questões reais deste conteúdo no site.')}
      ${l(`<span class="niv n1"><i></i>Básico<b>${niv.basico}</b></span><span class="niv n2"><i></i>Intermediário<b>${niv.intermediario}</b></span><span class="niv n3"><i></i>Avançado<b>${niv.avancado}</b></span>`, 'sem-quebra')}
      ${l(s('t-peq', provas.join(', ')))}</section>`;
  }
  const folioE = (n, meio) => l(s('t-fn', n) + meio, 'fol');
  const folioD = (meio, n) => l(meio + s('t-fn', n), 'fol dir');
  const pagina = (lado, html) => `<section class="folha ${lado}"><div class="rola" data-pauta tabindex="-1"><div class="cont">${html}</div></div><button class="mais" data-livre aria-label="Rolar a folha">${IC.baixo}mais abaixo</button></section>`;

  /* ---------------- figura do tópico: barra de 1 inteiro em 12 partes (SVG na pauta) ---------------- */
  function barraFracoes(W) {
    const Y = (j) => 22 + PA * j, xb = 86, wr = 150, wb = Math.floor((W - xb - wr) / 12) * 12, cw = wb / 12, xr = xb + wb + 16, alt = 20;
    const linha = (j, cores) => cores.map((c, k) => `<rect class="fb-cel ${c || 'vz'}" x="${xb + k * cw + 1}" y="${Y(j) - alt}" width="${cw - 2}" height="${alt}" rx="2"/>` + (c === 'c2' ? `<path class="fb-ris" d="M${xb + k * cw + 5} ${Y(j) - 4} l${Math.min(cw - 10, 12)} -12"/>` : '')).join('');
    const fra = (x, j, a, b) => `<g data-frac><text class="fb-n" x="${x}" y="${Y(j) - 13}">${a}</text><path class="fb-bar" d="M${x - 8} ${Y(j) - 9.5}h16"/><text class="fb-n" x="${x}" y="${Y(j) + 2}">${b}</text></g>`;
    const enche = (n, c, de = 0) => Array.from({ length: 12 }, (_, k) => (k >= de && k < de + n ? c : ''));
    const soma = Array.from({ length: 12 }, (_, k) => (k < 6 ? 'c1' : k < 10 ? 'c2' : ''));
    const t = (x, j, h, cl = 'fb-t') => `<text class="${cl}" x="${x}" y="${Y(j)}">${h}</text>`;
    return `<svg width="${W}" height="${PA * 6}" viewBox="0 0 ${W} ${PA * 6}" role="img" aria-label="${D.topico.figura_descricao}">
      <style>.fb-ris{fill:none;stroke:var(--folha);stroke-width:1.6;stroke-linecap:round;opacity:.9}</style>
      <text class="fb-t" x="${xb - 14}" y="${Y(1)}" text-anchor="end">1 inteiro</text>${linha(1, enche(0))}${t(xr, 1, '12 partes iguais')}
      ${fra(xb - 34, 2, 1, 2)}${linha(2, enche(6, 'c1'))}${t(xr, 2, '<tspan class="fb-tb">6</tspan> partes')}
      ${fra(xb - 34, 3, 1, 3)}${linha(3, enche(4, 'c2'))}${t(xr, 3, '<tspan class="fb-tb">4</tspan> partes')}
      ${fra(xb - 34, 4, 1, 4)}${linha(4, enche(3, 'c3'))}${t(xr, 4, '<tspan class="fb-tb">3</tspan> partes')}
      ${fra(xb - 62, 5, 1, 2)}<g data-frac><text class="fb-sinal" x="${xb - 48}" y="${Y(5) - 4}">+</text></g>${fra(xb - 34, 5, 1, 3)}${linha(5, soma)}
      ${t(xr, 5, '<tspan class="fb-tb">10</tspan> partes, que é')}${fra(xr + 124, 5, 5, 6)}
    </svg>`;
  }

  /* ---------------- tela: tópico sem lição ---------------- */
  function telaTopico() {
    const T = D.topico, lido = est.lido[T.id], rever = est.rever[T.id];
    const ponto = (p) => { const m = p.match(/^\$([^$]+)\$(.+)$/); return m ? `<div class="pt-mf">${l(tex('$' + m[1] + '$'))}<p class="l">${tex(m[2])}</p></div>` : l(tex(p)); };
    const viz = (k) => (T.vizinhos[k] ? `<a class="vz" href="#" data-parado>${l(s('t-vzn', k + 1))}${l(s('t-vzt', T.vizinhos[k].titulo), 'sem-quebra')}</a>` : '');
    const esq = cab(T.capitulo, T.titulo, T.id)
      + l(s('t-h1', T.titulo), 'tit')
      + `<div class="opc" data-pri="9">${l(s('t-sub', 'O resumo deste tópico. A lição em passos ainda está sendo escrita.'))}</div>`
      + `<div class="v1"></div><ol class="pts" data-folga="${T.pontos.length - 1}">${T.pontos.map((p, i) => `<li class="pt">${l(s('t-ptn', i + 1))}${ponto(p)}</li>`).join('')}</ol>`
      + `<div class="enche"></div><footer class="pe">` + folioE(1, s('t-ft', T.capitulo)) + `</footer>`;
    const dir = `<div class="opc" data-pri="0">${l(s('t-rot cor', 'Figura') + ' ' + s('t-peq', 'Barra de 1 inteiro dividida em 12 partes'))}</div>`
      + `<div class="figura" id="figBarra" style="height:${PA * 6}px;margin-top:-${PA}px"></div>`
      + `<div class="v1"></div>`
      + `<aside class="ficha justa${est.vespera.includes(T.id) ? ' levada' : ''}" data-ficha="${T.id}" aria-label="Ficha: cuidado">${IC.clipe}${l(s('t-rot err', 'Cuidado') + acaoVespera(T.id), 'rel')}${l(tex(T.pegadinha))}</aside>`
      + `<div class="v1"></div>`
      + prova(T.questoes.total, '', T.questoes, T.questoes.provas)
      + `<div class="opc" data-resp="1" data-cadeia="viz"><div class="v1"></div>${l(s('t-rot', 'A seguir neste capítulo'))}${viz(1)}</div>` + [2, 3, 4, 5].map((k) => `<div class="opc" data-resp="1" data-cadeia="viz">${viz(k)}</div>`).join('')
      + `<div class="enche"></div><footer class="pe">`;
    const btLido = `<button class="bt-ir${lido ? ' feito' : ''}" data-lido>${lido ? IC.certo.replace('<svg', '<svg style="width:15px;height:15px;stroke-width:2.2"') + 'Lido' : 'Marcar como lido'}</button><button class="bt-2" data-rever aria-pressed="${!!rever}">${rever ? 'Marcado para rever' : 'Marcar para rever'}</button>`;
    const prox = `<a class="t-ft" href="#" data-parado>${T.proximo.titulo} ›</a>`;
    // janela baixa: o próximo tópico e o número da página vão para o lado dos botões, nas mesmas duas pautas (M12)
    const peDir = M.baixa ? `<div class="acoes com-info"><div class="acoes-b" data-livre>${btLido}</div><div class="ac-info">${l(prox)}${l(s('t-fn', 2), 'fol dir')}</div></div>`
      : `<div class="acoes" data-livre>${btLido}</div>` + folioD(prox, 2);
    const dir2 = dir + peDir + `</footer>`;
    return { esq, dir: dir2, area: 'a1', abas: T.vizinhos.map((x, i) => ({ rot: i + 1, dica: x.titulo, atual: x.id === T.id, parado: x.id !== T.id })) };
  }

  /* ---------------- tela: mapa do capítulo ---------------- */
  const proximaParada = () => { const k = LI.blocos.findIndex((b) => !est.entendi[b.id]); return k < 0 ? LI.blocos.length - 1 : k; };
  function telaMapa() {
    const vez = proximaParada(), X = D.licao_extra, feitas = LI.blocos.filter((b) => est.entendi[b.id]).length;
    const nos = LI.blocos.map((b, i) => {
      const ok = !!est.entendi[b.id], dep = !!est.depois[b.id], ev = i === vez && !ok;
      return `<a class="no${ok ? ' ok' : ''}${ev ? ' vez' : ''}${dep ? ' dep' : ''}" href="#" data-ir="${i}" style="--bx:${i % 2 ? 30 : 0}px"><i class="bola"></i>${l(s('t-non', i + 1))}${l(s('t-nom', b.titulo), 'sem-quebra')}${l(s('t-est', ev ? 'você parou aqui' : dep ? 'voltar depois' : ok ? 'entendi em ' + est.entendi[b.id].slice(0, 5) : ''))}</a>`;
    }).join('');
    const btCont = `<button class="bt-ir" data-ir="${vez}">${feitas ? `Continuar na parada ${vez + 1}` : 'Começar pelo começo'}${IC.seta}</button>`;
    // janela baixa: a pauta em branco depois do título é fixa (B16); o botão fica ao lado do fólio, nas mesmas duas pautas
    const esq = cab(LI.capitulo, LI.titulo, TOP_LICAO)
      + l(s('t-h1', LI.titulo), 'tit') + (M.baixa ? `<div class="v1"></div>` : '')
      + `<div class="opc" data-pri="0">${l(s('t-sub', X.resumo_curto))}</div>`
      + `<nav class="cam" aria-label="As paradas do capítulo"><svg class="cam-svg" id="camSvg" aria-hidden="true"></svg>${nos}<a class="no fim" href="#" data-parado style="--bx:${LI.blocos.length % 2 ? 30 : 0}px"><i class="bola"></i>${l('')}${l(s('t-nom', 'Confira se entendeu'))}${l(s('t-est', LI.confira.length + ' perguntas'))}</a></nav>`
      + `<div class="opc" data-resp="1"><div class="v1"></div>${l(s('t-rot cor', `Parada ${vez + 1}: a pergunta`))}${l(s('', LI.blocos[vez].pergunta), 'perg')}</div>`
      + `<div class="enche"></div><footer class="pe">`
      + (M.baixa ? `<div class="acoes com-fol"><div class="cf-bt" data-livre>${btCont}</div>${folioE(1, s('t-ft', LI.capitulo))}</div>`
        : `<div class="acoes" data-livre>${btCont}</div>` + folioE(1, s('t-ft', LI.capitulo))) + `</footer>`;
    const item = (x) => l(`<a href="#" data-parado>${x.titulo}</a>`, 'item');
    const dir = `<aside class="ficha" aria-label="Ficha do capítulo">${IC.clipe}${l(s('t-rot cor', 'Ficha do capítulo'))}<p class="l">${X.resumo}</p><div class="v1 folga"></div>${l(s('t-rot', 'Antes você precisa saber'))}${X.antes.map(item).join('')}<div class="v1 folga"></div>${l(s('t-rot', 'Depois vem'))}${X.depois.map(item).join('')}</aside>`
      + `<div class="v1"></div>`
      + prova(X.na_prova.total, X.na_prova.texto, X.questoes, X.na_prova.provas)
      + `<div class="enche"></div><footer class="pe">`;
    const expl = 'O mapa acende o caminho até a parada da sua dúvida.';
    // janela baixa: "Errei uma questão", a explicação e o número da página numa pauta só; a pauta de cima fica em branco,
    // longe da caixa "Cai na prova" (M12). Se a explicação não couber, ela sai da linha e fica como dica do botão.
    const dir2 = dir + (M.baixa
      ? `<div class="acoes errei-l"><div class="el-bt" data-livre><button class="bt-2" data-parado aria-describedby="expl">${IC.duvida}Errei uma questão</button></div>${l(s('t-peq', expl), 'el-ex', 'id="expl"')}${l(s('t-fn', 2), 'fol dir')}</div>`
      : `<div class="acoes alto"><button class="bt-2" data-livre data-parado>${IC.duvida}Errei uma questão</button><p class="l" style="flex:1;min-width:0">${s('t-peq', expl)}</p></div>` + folioD(s('t-ft', LI.titulo), 2)) + `</footer>`;
    return { esq, dir: dir2, area: 'a3', abas: abasLicao('mapa') };
  }
  function abasLicao(atual) {
    return [{ rot: 'Mapa', txt: true, atual: atual === 'mapa', ir: 'mapa' }, { sep: true },
      ...LI.blocos.map((b, i) => ({ rot: i + 1, dica: b.titulo, atual: atual === i, ir: i, ok: !!est.entendi[b.id], dep: !!est.depois[b.id] })),
      { sep: true }, { rot: 'Confira', txt: true, parado: true }, { rot: 'Véspera', txt: true, vesp: true }];
  }

  // marca-texto do aluno: o trecho marcado (texto simples, fora de etiquetas) ganha a faixa lima
  function comMarcas(html, lista) {
    for (const m of lista || []) { const i = html.indexOf(m); if (i < 0) continue; const antes = html.slice(0, i); if (antes.lastIndexOf('<') > antes.lastIndexOf('>')) continue; html = antes + `<mark class="mt" data-marca="${m.replace(/"/g, '&quot;')}">${m}</mark>` + html.slice(i + m.length); }
    return html;
  }

  /* ---------------- tela: parada ---------------- */
  function roteiro(b) { const r = [{ t: 'pergunta', f: 'A' }]; b.texto.forEach((_, k) => r.push({ t: 'texto', k, f: 'A' })); if (b.exemplo) b.exemplo.passos.forEach((_, k) => r.push({ t: 'ex', k, f: 'B' })); r.push({ t: 'fecho', f: b.exemplo ? 'B' : 'A' }); return r; }
  const ANG_EX = { reducao: [150, 210, 300], radiano: [210, 210], arco: [120, 120, 120], congruos: [1110, 30], fundamental: [143, 143, 143, 143] };
  function telaParada() {
    const b = LI.blocos[v.i], rot = roteiro(b), n = v.i + 1; v.passo = Math.max(0, Math.min(rot.length - 1, v.passo));
    const at = rot[v.passo], folha = v.tudo ? (b.exemplo ? v.folha || 'A' : 'A') : at.f; v.folha = folha;
    const nTxt = v.tudo || folha === 'B' ? b.texto.length : rot.slice(0, v.passo + 1).filter((x) => x.t === 'texto').length;
    const nEx = !b.exemplo ? 0 : v.tudo ? b.exemplo.passos.length : rot.slice(0, v.passo + 1).filter((x) => x.t === 'ex').length;
    const noFecho = v.tudo ? (b.exemplo ? folha === 'B' : true) : at.t === 'fecho';
    const soPerg = !v.tudo && v.passo === 0, chave = TOP_LICAO + ':' + b.id, ultimaFolha = !b.exemplo || folha === 'B';
    const tit = `<div class="tit parada">${l(s('t-num', dois(n)))}${l(s('t-h2', b.titulo))}</div>`;
    // "Guarde": rótulo numa pauta e a frase na seguinte; se a folha não couber nem com o texto apertado, o rótulo entra na
    // linha da frase (a pauta em branco antes do Guarde continua: M4)
    const guarde = l(s('t-rot cor', 'Guarde'), 'gd-rot') + l(s('t-rot cor gd-in', 'Guarde') + s('t-guarde', b.guarde), 'gd');
    const cuidado = b.cuidado ? `<div class="cuid">${IC.cuidado}${l(s('t-rot err', 'Cuidado'))}<p class="l">${texto(b.cuidado)}</p></div>` : '';
    // roteiro da parada (o que já passou fica marcado) e "Cai na prova": entram onde sobrar folha
    const fase = at.t, itens = [['A pergunta', v.tudo || v.passo > 0 ? 'feito' : 'vez'],
      [`${b.texto.length} ideias, uma por vez` + (!v.tudo && fase === 'texto' ? `: ${nTxt} de ${b.texto.length}` : ''), v.tudo || fase === 'ex' || fase === 'fecho' ? 'feito' : fase === 'texto' ? 'vez' : ''],
      ...(b.exemplo ? [['Um exemplo resolvido à mão' + (!v.tudo && fase === 'ex' ? `: passo ${nEx} de ${b.exemplo.passos.length}` : ''), v.tudo ? (folha === 'B' ? 'feito' : '') : fase === 'ex' ? 'vez' : fase === 'fecho' ? 'feito' : '']] : []),
      ['A frase para guardar', noFecho ? (v.tudo ? 'feito' : 'vez') : '']];
    const blRot = `<div class="opc" data-resp="0"><div class="v1"></div>${l(s('t-rot', 'Nesta parada'))}${itens.map(([t, c]) => l(s('', t), 'rot-i ' + c)).join('')}</div>`;
    const blProva = `<div class="opc" data-nome="prova" data-resp="0"><div class="v1"></div>${prova(LI.naProva.total, LI.naProva.texto, D.licao_extra.questoes, LI.naProva.provas)}</div>`;
    const extras = v.tudo ? blProva + blRot : blRot + blProva;
    let esq = cab(LI.capitulo, LI.titulo, TOP_LICAO) + tit;
    if (folha === 'A') {
      if (soPerg) {
        esq += `<div class="v1"></div>` + l(s('t-pergG', b.pergunta), 'perg-g') + l(s('t-sub', 'Pense um instante. A resposta vem em seguida.'), '', 'style="padding-left:20px"')
          + `<div class="v1"></div>` + l(`<label class="t-rot" for="palp">Seu palpite (opcional)</label>`)
          + `<div class="palp-c">${IC.lapis}<textarea class="palp" id="palp" data-livre rows="2" style="--n:2" placeholder="Escreva o que você acha. Ninguém corrige.">${est.palpite[b.id] || ''}</textarea></div>`
          + blRot + blProva;
      } else {
        esq += l(s('', b.pergunta), 'perg')
          + `<div class="txt txt-rec" data-folga="${Math.max(1, nTxt - 1)}">${b.texto.slice(0, nTxt).map((t, k) => `<p class="l par${parNovo && k === nTxt - 1 ? ' novo' : ''}">${texto(comMarcas(t, est.marcas[b.id]))}</p>`).join('')}</div>`;
        if (noFecho) esq += `<div class="v1"></div>` + guarde + (cuidado ? `<div class="v1 folga" data-pri="3"></div>` + cuidado : '') + (est.palpite[b.id] ? l(s('t-peq', 'Você tinha escrito: ' + est.palpite[b.id].replace(/</g, '&lt;'))) : '');
        esq += extras;
        // nos passos do texto, o palpite continua à vista para o aluno completar, se sobrar folha (entra por último)
        if (!v.tudo && !noFecho) esq += `<div class="opc" data-resp="0" data-pri="9"><div class="v1"></div>${l(`<label class="t-rot" for="palp">Seu palpite (opcional)</label>`)}<div class="palp-c">${IC.lapis}<textarea class="palp" id="palp" data-livre rows="2" style="--n:2" placeholder="Escreva o que você acha. Ninguém corrige.">${est.palpite[b.id] || ''}</textarea></div></div>`;
      }
    } else {
      const ex = b.exemplo;
      esq += l(s('t-rot cor', 'Exemplo resolvido')) + l(s('t-enun', ex.enunciado))
        + `<div class="v1 folga"></div>` + ex.passos.slice(0, nEx).map((p, k) => `<div class="ex-passo${parNovo && k === nEx - 1 ? ' novo' : ''}${!v.tudo && k === nEx - 1 && !noFecho ? ' vez' : ''}" data-expasso="${k}">${l(s('t-exn', k + 1), 'exn')}<p class="l">${texto(p.faz)}</p></div>`).join('');
      if (noFecho) esq += (cuidado ? `<div class="v1 folga" data-pri="3"></div>` + cuidado : '') + `<div class="v1"></div>` + guarde;
      esq += extras;
    }
    esq += `<div class="enche"></div><footer class="pe">` + folioE(1 + n * 2, `<a class="t-ft" href="#" data-ir="mapa">‹ Mapa</a>` + miniMapa(v.i)) + `</footer>`;

    // página direita: figura, ficha e ações. A 1.ª linha é a dica com "Tocar de novo" (nas duas folhas: o botão nunca fica
    // por cima da leitura da figura, A1); sem lugar para ela, a figura pequena sobe e o botão fica na 1.ª linha da leitura
    let dir = `<div class="fig-c rel">${l(s('t-peq', 'Arraste o ponto P para testar.'), 'dica-fig')}<button class="mini-bt" data-livre id="tocar">Tocar de novo</button><div id="fig"></div></div>`;
    let temFicha = false;
    if (folha === 'A') {
      const mostra = v.tudo || nTxt >= b.texto.length;
      if (mostra && (b.formula || b.tabela)) {
        temFicha = true;
        dir += `<div class="v1 folga"></div><aside class="ficha${est.vespera.includes(chave) ? ' levada' : ''}" data-ficha="${chave}" aria-label="Ficha de fórmulas">${IC.clipe}${l(s('t-rot cor', b.formula ? 'Ficha de fórmulas' : 'Ficha de valores') + acaoVespera(chave), 'rel')}`
          + (b.formula ? l(mao(b.formula), 'f-form') : '') + (b.tabela ? tabela(b.tabela) : '') + `</aside><div class="v1"></div>`;
      }
      if (!temFicha) dir += `<div data-se-nao="prova">${prova(LI.naProva.total, LI.naProva.texto, D.licao_extra.questoes, LI.naProva.provas)}</div>`;
    } else {
      // exemplo à mão: as linhas que ainda vão ser escritas já mostram o número (tracejado) e "Resposta", como uma folha de exercício (M10)
      const ex = b.exemplo, tudoEx = nEx >= ex.passos.length;
      temFicha = true;
      const comFr = /class="fr"/.test(ex.resposta), mostraResp = tudoEx && (noFecho || v.tudo);
      // a pauta em branco entre a figura e a ficha vem antes da que fica depois da ficha: o pé já reserva uma pauta em branco
      // logo abaixo dela (M12), e o "P" da figura não fica colado na borda da ficha
      dir += `<div class="v1 folga" data-pri="2"></div><aside class="ficha${comFr ? ' justa' : ''}" aria-label="Exemplo resolvido à mão">${IC.clipe}${l(s('t-rot cor', 'Exemplo, à mão') + (nEx ? `<button class="acao neutra" data-livre id="reescreve">Escrever de novo</button>` : ''), 'rel')}`
        + ex.passos.map((p, k) => `<div class="ex-l${parNovo && k === nEx - 1 && !mostraResp ? ' novo' : ''}${k < nEx ? '' : ' futuro'}" data-exlinha="${k}">${l(s('t-exn', k + 1), 'exn')}${l(mao(p.conta), 'conta', k < nEx ? '' : 'aria-hidden="true"')}</div>`).join('')
        + l(s('t-rot', 'Resposta') + ' &nbsp;' + `<span class="resp-m"${mostraResp ? '' : ' aria-hidden="true"'}>${mao(ex.resposta)}</span>`, 'resp' + (parNovo && mostraResp ? ' novo' : '') + (mostraResp ? '' : ' futuro'))
        + `</aside><div class="v1${comFr ? ' folga" data-pri="6' : ''}"></div>`;
    }
    const passoTxt = `Parada ${n} de ${LI.blocos.length}` + (v.tudo ? (b.exemplo ? ` · folha ${folha === 'A' ? 1 : 2} de 2` : '') : ` · passo ${v.passo + 1} de ${rot.length}`);
    let ac;
    if (noFecho && ultimaFolha) ac = `<button class="bt-ir" data-entendi>Entendi${IC.seta}</button><button class="bt-2" data-aindanao>Ainda não</button>`;
    else if (v.tudo) ac = `<button class="bt-ir" data-folha="B">Ver o exemplo${IC.seta}</button>`;
    else ac = `<button class="bt-ir" data-continuar>Continuar${IC.seta}</button>`;
    const link = v.tudo ? `<button class="lk" data-livre data-passoapasso>Voltar ao passo a passo</button>` : `<button class="lk" data-livre data-tudo>ver a seção inteira</button>`;
    // pé junto (janela baixa, ou quando a ficha encostaria nos botões): o passo, o link e o número da página vão para o lado
    // dos botões, nas mesmas duas pautas (A7, M12). No fecho, com dois botões ao lado, a linha do passo não leva "Enter ou →":
    // ali o Enter vale "Entendi", que já é o botão principal (A8)
    const peDir = (junto) => {
      const comTecla = !v.tudo && !(junto && noFecho && ultimaFolha), info = s('t-peq', passoTxt + (comTecla ? ' · Enter ou ' + IC.tecla : ''));
      return junto ? `<div class="acoes com-info"><div class="acoes-b" data-livre>${ac}</div><div class="ac-info">${l(info, 'ac-passo')}${l(link + s('t-fn', 2 + n * 2), 'rel fol dir')}</div></div>`
        : `<div class="acoes" data-livre>${ac}</div>` + l(info + link, 'lado-a-lado') + folioD(s('t-ft', LI.titulo), 2 + n * 2); };
    dir += `<div class="enche"></div><footer class="pe">${peDir(M.baixa)}</footer>`;
    // na folha do exemplo, a figura mostra o ângulo do passo do exemplo (o último, na seção inteira: B9)
    const angEx = folha === 'B' && ANG_EX[b.id] ? ANG_EX[b.id][Math.max(0, (v.tudo ? ANG_EX[b.id].length : nEx) - 1)] : null;
    return { esq, dir, area: 'a3', abas: abasLicao(v.i), peDir: M.baixa ? null : peDir, figura: { cena: b.cena, folhaB: folha === 'B', chave: v.i + folha, angEx } };
  }
  function tabela(t) {
    const cols = `minmax(72px,auto) repeat(${t.cab.length - 1},minmax(0,1fr))`;
    return `<div class="tab" style="--cols:${cols}"><div class="tab-lin cabz">${t.cab.map((c) => l(s('t-eti', c))).join('')}</div>${t.lin.map((r) => `<div class="tab-lin">${r.map((c, i) => (i ? l(mao(String(c))) : l(s('t-eti', c)))).join('')}</div>`).join('')}</div>`;
  }
  function miniMapa(at) {
    const pts = LI.blocos.map((b, i) => [10 + i * 18.6, i % 2 ? 7 : 19]);
    return `<svg class="mini" viewBox="0 0 188 26" aria-hidden="true"><path d="M${pts.map((p) => p.join(' ')).join('L')}"/>${pts.map((p, i) => `<circle class="${i === at ? 'at' : est.entendi[LI.blocos[i].id] ? 'ok' : ''}" cx="${p[0]}" cy="${p[1]}" r="${i === at ? 6 : 3.6}"/>`).join('')}</svg>`;
  }

  /* ---------------- montagem ---------------- */
  function argolas(m) {
    const ys = [m.y0 + PA * 2 + 16.5, m.y0 + PA * ((m.K - 1) / 2) + 16.5, m.y0 + PA * (m.K - 3) + 16.5];
    return `<svg class="argolas" viewBox="0 0 72 ${m.H}" aria-hidden="true">${ys.map((y) => `<circle class="ag-furo" cx="12" cy="${y}" r="8.5"/><circle class="ag-furo" cx="60" cy="${y}" r="8.5"/>
      <path class="ag-c c4" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c2" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c3" d="M13 ${y + 3}Q36 ${y - 16.6} 59 ${y + 3}"/><path class="ag-c c1" d="M18 ${y - 4.2}Q36 ${y - 19.6} 54 ${y - 4.2}"/>`).join('')}</svg>`;
  }
  function render() {
    const m = medidas(); M = m; const t = v.tela === 'mapa' ? telaMapa() : v.tela === 'parada' ? telaParada() : telaTopico();
    topo();
    const abas = t.abas.map((a) => a.sep ? '<span class="div-sep"></span>' : `<button class="div${a.txt ? ' txt' : ''}${a.ok ? ' ok' : ''}${a.dep ? ' dep' : ''}" ${a.atual ? 'aria-current="true"' : ''} ${a.ir !== undefined ? `data-ir="${a.ir}"` : a.vesp ? 'data-abrevesp' : 'data-parado'} aria-label="${a.dica ? a.rot + '. ' + a.dica : a.rot}"><span>${a.rot}</span>${a.dica ? `<span class="dica">${a.dica}</span>` : ''}</button>`).join('');
    $('#mesa').innerHTML = `<div class="fich${m.estreito ? ' estreito' : ''}${m.baixa ? ' baixa' : ''}" style="--H:${m.H}px;--Wf:${m.Wf}px;--top:${m.top}px;--y0:${m.y0}px"><div class="capa"></div><div class="pilha"></div>
      <nav class="divs ${t.area}" aria-label="${v.tela === 'topico' ? 'Tópicos do capítulo' : 'Paradas do capítulo'}">${abas}</nav>
      ${pagina('esq', t.esq)}<i class="fio"></i>${pagina('dir', t.dir)}${argolas(m)}</div>`;
    const raiz = $('.fich'); arremata(raiz);
    // pontos do tópico: o que termina numa linha só de denominador já tem o seu respiro (M5)
    $$('.pts .pt', raiz).forEach((li) => { const r = li.getBoundingClientRect(); let fim = r.top; const tw = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); let no;
      while ((no = tw.nextNode())) { if (!no.nodeValue.trim() || no.parentElement.closest('[data-frac],.t-ptn')) continue; const rg = document.createRange(); rg.selectNodeContents(no); for (const q of rg.getClientRects()) if (q.width) fim = Math.max(fim, q.bottom); }
      li.classList.toggle('den', Math.ceil((fim - r.top - 1) / PA) < Math.round(r.height / PA)); });
    const pts = $('.pts', raiz); if (pts) { const ant = $$('.pt', pts).slice(0, -1), nd = ant.filter((li) => !li.classList.contains('den')).length; pts.dataset.folga1 = nd; pts.dataset.folga2 = 2 * nd + (ant.length - nd); }
    // figura do tópico
    const fb = $('#figBarra'); if (fb) { fb.innerHTML = barraFracoes(fb.clientWidth); const ts = $$('text.fb-t', fb), ult = ts[ts.length - 1], g = fb.querySelector('svg > g:last-of-type'); if (ult && g) { const dx = ult.getComputedTextLength() + 12 - 124; g.setAttribute('transform', `translate(${Math.round(dx)} 0)`); } }
    // folgas: usa as linhas que sobram, sempre em pautas inteiras
    const mostrados = new Set(); $$('.folha', raiz).forEach((f) => folga(f, t, mostrados));
    // mapa na janela baixa: a explicação de "Errei uma questão" só fica na linha se couber inteira; senão vira dica do botão
    const ex = $('.errei-l .el-ex', raiz); if (ex && ex.scrollWidth > ex.clientWidth + 1) { ex.classList.add('fora'); $('.errei-l button', raiz).title = ex.textContent.trim(); }
    // caminho do mapa: uma linha em zigue-zague por trás das bolas; o trecho já feito vai na cor da matéria
    const cam = $('#camSvg'); if (cam) { const nos = $$('.cam .no'), c = nos.map((no) => [parseFloat(no.style.getPropertyValue('--bx')) + 15, no.offsetTop + 17]); let d = '';
      nos.forEach((no, i) => { if (i) d += `<path class="${nos[i - 1].classList.contains('ok') && (no.classList.contains('ok') || no.classList.contains('vez')) ? 'ok' : ''}" d="M${c[i - 1][0]} ${c[i - 1][1]}L${c[i][0]} ${c[i][1]}"/>`; }); cam.innerHTML = d; }
    $$('.rola', raiz).forEach((r) => { const f = r.parentElement, pe = $('.pe', r); f.classList.toggle('rolando', r.scrollHeight > r.clientHeight + 1); r.tabIndex = r.scrollHeight > r.clientHeight + 1 ? 0 : -1; if (pe) f.style.setProperty('--pe-h', pe.offsetHeight + 'px'); const ve = () => f.classList.toggle('tem-mais', r.scrollHeight - r.clientHeight - r.scrollTop > 6); let tp = 0; r.addEventListener('scroll', () => { ve(); clearTimeout(tp); tp = setTimeout(() => { const alvo = Math.min(r.scrollHeight - r.clientHeight, Math.round(r.scrollTop / PA) * PA); if (Math.abs(alvo - r.scrollTop) > .5) r.scrollTo({ top: alvo, behavior: reduz() ? 'auto' : 'smooth' }); }, 140); }, { passive: true }); ve(); });
    primeira = false; dataNova = false; parNovo = false;
  }
  // distribui as linhas que sobram, sempre em pautas inteiras. Ordem: a figura do ciclo cresce o que der; abre-se o espaço entre
  // parágrafos ou pontos ([data-folga]); entram os blocos opcionais (.opc) que couberem, pela prioridade (um bloco em cadeia que não
  // cabe leva junto os seguintes: A6); fica uma pauta em branco antes do pé; por fim, as linhas em branco (.folga), pela prioridade
  function folga(f, t, mostrados) {
    const cont = $('.cont', f), enche = $('.enche', cont), rola = cont.parentElement; if (!enche) return;
    const sobra = () => (rola.scrollHeight > rola.clientHeight + 1 ? -1 : Math.floor((enche.getBoundingClientRect().height + .5) / PA));
    const pri = (e) => +(e.dataset.pri || 5), porPri = (a, b) => pri(a) - pri(b);
    const figEl = $('#fig', cont);
    $$('.folga,.opc', cont).forEach((e) => { e.style.display = 'none'; });
    $$('[data-se-nao]', cont).forEach((e) => { if (mostrados.has(e.dataset.seNao)) e.remove(); });
    // uma caixa (ficha ou "Cai na prova") nunca termina colada no pé (M12). Se a parte fixa da folha termina numa caixa, a figura
    // e os blocos opcionais só crescem ou entram se ainda sobrar a pauta em branco antes do pé
    const ehCaixa = (e) => !!e && (e.matches('.ficha,.prova') || (!!e.lastElementChild && e.lastElementChild.matches('.ficha,.prova')));
    let fixo = enche.previousElementSibling; while (fixo && fixo.matches('.opc,.folga')) fixo = fixo.previousElementSibling;
    const fimCaixa = ehCaixa(fixo), minimo = fimCaixa ? 1 : 0;
    if (figEl) {
      const info = t.figura, dica = $('.dica-fig', cont);
      if (fig) fig.para(); figEl.innerHTML = ''; figEl.className = ''; if (dica) dica.style.display = '';
      const nf = $$('.folga', cont).length;
      // da maior para a menor: grande com a leitura embaixo (n de 6 a 3); pequena com a leitura ao lado (n 3 ou 2); pequena sem a
      // dica (o botão vai para a 1.ª linha da leitura). Cada opção é montada e medida (a leitura pode quebrar em mais linhas)
      const ops = [6, 5, 4, 3].map((k) => ({ n: k, lado: false })).concat([3, 2].map((k) => ({ n: k, lado: true })), [3, 2].map((k) => ({ n: k, lado: true, semDica: true })));
      const mede = (o) => { if (dica) dica.style.display = o.semDica ? 'none' : ''; Ciclo.cria(figEl, { n: o.n, lado: o.lado, semDica: o.semDica, cena: info.cena, ang: 0, largura: figEl.clientWidth }); return sobra(); };
      // primeiro a maior que ainda deixa as linhas em branco (.folga) da folha; se nenhuma deixar, a maior que ainda deixa uma
      // pauta em branco antes dos botões (a ficha não encosta neles: M12); por fim, a maior que cabe
      let cabe = ops.find((o) => mede(o) >= Math.max(nf, minimo)) || ops.find((o) => mede(o) >= minimo);
      // nem a figura pequena deixa a pauta em branco entre a ficha e os botões: o pé fica junto (passo e link ao lado dos botões,
      // como na janela baixa) e a figura é escolhida de novo (parada 10, folha do exemplo, em 1280×800: M12)
      if (!cabe && t.peDir && !f.classList.contains('pe-junto')) { f.classList.add('pe-junto'); $('.pe', cont).innerHTML = t.peDir(true); return folga(f, t, mostrados); }
      if (!cabe) cabe = ops.find((o) => mede(o) >= 0);
      // janela baixa, folha do exemplo: se nem a figura pequena cabe junto com a ficha (parada 10 em 1366×657), a figura sai
      // desta folha (ela está na folha do texto da mesma parada) e o exemplo fica inteiro, com a resposta à vista (M13)
      if (!cabe && M.baixa && info.folhaB && $('.ficha', cont)) {
        if (fig) fig.para(); fig = null; figChave = '';
        const fc = figEl.closest('.fig-c'), depois = fc.nextElementSibling; fc.remove();
        if (depois && depois.classList.contains('v1')) { depois.classList.remove('folga'); depois.style.display = ''; } // a linha do clipe
        return folga(f, { ...t, figura: null }, mostrados);
      }
      let esc = cabe || ops[ops.length - 1];
      if (dica) dica.style.display = esc.semDica ? 'none' : '';
      const nova = figChave !== info.chave, velho = fig, ang0 = velho ? velho.valor() : null, pend = !nova && velho ? velho.pendente() : [];
      let ang = nova ? null : ang0; if (nova && info.angEx != null) ang = ang0 != null && !reduz() ? ang0 : info.angEx;
      fig = Ciclo.cria(figEl, { n: esc.n, lado: esc.lado, semDica: esc.semDica, cena: info.cena, ang: ang != null ? ang : undefined, largura: figEl.clientWidth });
      // figura nova: toca a cena (na folha do exemplo, vai ao ângulo do exemplo); figura refeita: continua o que faltava (M2)
      if (nova) { figChave = info.chave; if (info.angEx != null) { if (ang !== info.angEx) fig.angulo(info.angEx, 900); } else if (!reduz()) fig.cena(info.cena); }
      else if (pend.length) fig.toca(pend);
    }
    for (let k = 1; k <= 3 && rola.scrollHeight > rola.clientHeight + 1; k++) { cont.classList.remove('aperta' + (k - 1)); cont.classList.add('aperta' + k); }
    if (rola.scrollHeight > rola.clientHeight + 1 && $('.gd-rot', cont)) cont.classList.add('guarde-junto');
    const lista = $$('.folga', cont).sort(porPri), grupo = $('[data-folga]', cont);
    // a pauta em branco antes do pé fica reservada, a não ser que o último ponto já termine numa linha só de denominador
    const respiroNatural = grupo && grupo.nextElementSibling === enche && grupo.lastElementChild && grupo.lastElementChild.classList.contains('den');
    if (grupo) { const tudo = +grupo.dataset.folga, parte = +(grupo.dataset.folga1 || 0), livre = sobra() - (respiroNatural ? 0 : 1);
      // pontos do tópico: uma pauta em branco depois de cada ponto que não termina em denominador (n1), para o ritmo ser
      // igual; parágrafos: uma pauta entre eles (txt-solto), ou o recuo de caderno quando falta folha
      // (com mais folha, duas pautas entre os pontos, contando a do denominador: n2)
      if (grupo.classList.contains('pts')) { if (livre >= +grupo.dataset.folga2) grupo.classList.add('n2'); else if (livre >= parte) grupo.classList.add('n1'); }
      else if (livre >= tudo) { grupo.classList.remove('txt-rec'); grupo.classList.add('txt-solto', 'n2'); } }
    const caiu = new Set();
    for (const e of $$('.opc', cont).sort(porPri)) { if (e.dataset.cadeia && caiu.has(e.dataset.cadeia)) continue; e.style.display = '';
      if (sobra() < Math.max(+(e.dataset.resp || 0), minimo)) { e.style.display = 'none'; if (e.dataset.cadeia) caiu.add(e.dataset.cadeia); continue; } if (e.dataset.nome) mostrados.add(e.dataset.nome); }
    let antes = enche.previousElementSibling; while (antes && antes.style.display === 'none') antes = antes.previousElementSibling;
    // sem pauta livre, a pauta em branco que abre o último bloco passa para baixo da caixa; acima dela fica o texto, que a
    // etiqueta da caixa já afasta. Não vale se acima vier outra caixa
    if (ehCaixa(antes) && sobra() < 1 && antes.classList.contains('opc') && antes.firstElementChild && antes.firstElementChild.classList.contains('v1')) {
      let acima = antes.previousElementSibling; while (acima && acima.style.display === 'none') acima = acima.previousElementSibling;
      if (!ehCaixa(acima)) antes.appendChild(antes.firstElementChild);
    }
    const jaTemRespiro = antes && (antes.classList.contains('v1') || (antes.lastElementChild && antes.lastElementChild.classList.contains('v1')) || respiroNatural);
    let livre = sobra() - (jaTemRespiro ? 0 : 1);
    for (const e of [...lista.filter((x) => !x.closest('.ficha')), ...lista.filter((x) => x.closest('.ficha'))]) { if (livre <= 0) break; e.style.display = ''; livre--; }
    const palp = $('.palp', cont); if (palp && livre >= 2 && palp.offsetParent) { palp.style.setProperty('--n', 3); palp.rows = 3; }
  }

  /* ---------------- ações ---------------- */
  let tTor = 0; function torrada(msg) { const e = $('#torrada'); e.textContent = msg; e.classList.add('on'); clearTimeout(tTor); tTor = setTimeout(() => e.classList.remove('on'), 2200); }
  function levar(bt) {
    const c = bt.dataset.vespera, i = est.vespera.indexOf(c), ficha = bt.closest('.ficha'), entra = i < 0;
    if (entra) est.vespera.push(c); else est.vespera.splice(i, 1); salva();
    bt.setAttribute('aria-pressed', String(entra)); bt.innerHTML = entra ? IC.certo + 'Na véspera' : IC.levar + 'Levar para a véspera'; ficha.classList.toggle('levada', entra);
    const cont = $('#btVesp b'), fim = () => { topo(); const b = $('#btVesp b'); b.classList.add('pula'); };
    if (entra && !reduz()) {
      ficha.classList.remove('vai'); void ficha.offsetWidth; ficha.classList.add('vai');
      const a = ficha.getBoundingClientRect(), z = cont.getBoundingClientRect(), g = document.createElement('div'); g.className = 'voa';
      g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;transform-origin:0 0`; document.body.appendChild(g);
      requestAnimationFrame(() => { g.style.transform = `translate(${z.left - a.left}px,${z.top - a.top}px) scale(${z.width / a.width},${z.height / a.height})`; g.style.opacity = '.2'; });
      setTimeout(() => { g.remove(); fim(); }, 620);
    } else fim();
    torrada(entra ? 'A ficha foi para a Folha de véspera.' : 'A ficha saiu da Folha de véspera.');
  }
  function marcaRevisado(chave) { const d = dataBR(HOJE); if (est.revisado[chave] !== d) dataNova = true; est.revisado[chave] = d; }
  function continuar() { if (v.tela !== 'parada' || v.tudo) return; const b = LI.blocos[v.i], r = roteiro(b); if (v.passo >= r.length - 1) return entendi(); guardaPalpite(); parNovo = true; vai({ ...v, passo: v.passo + 1 }, r[v.passo + 1].f === r[v.passo].f); const ex = r[v.passo]; if (ex.t === 'ex' && fig && ANG_EX[b.id]) fig.angulo(ANG_EX[b.id][ex.k], 700); }
  function voltar() { if (v.tela !== 'parada' || v.tudo || v.passo === 0) return; const r = roteiro(LI.blocos[v.i]); vai({ ...v, passo: v.passo - 1 }, r[v.passo - 1].f === r[v.passo].f); }
  function guardaPalpite() { const p = $('#palp'); if (p) { const b = LI.blocos[v.i]; if (p.value.trim()) est.palpite[b.id] = p.value.trim(); else delete est.palpite[b.id]; salva(); } }
  function entendi(naoAinda) {
    const b = LI.blocos[v.i]; if (naoAinda) { est.depois[b.id] = true; delete est.entendi[b.id]; } else { est.entendi[b.id] = dataBR(HOJE); delete est.depois[b.id]; marcaRevisado(TOP_LICAO); }
    salva(); torrada(naoAinda ? 'Marcada para voltar depois.' : `Parada ${v.i + 1} entendida. Revisado em ${dataBR(HOJE)}.`);
    if (v.i < LI.blocos.length - 1) vai({ tela: 'parada', i: v.i + 1, passo: 0, tudo: false }); else vai({ tela: 'mapa' });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ir],[data-parado],[data-vespera],[data-lido],[data-rever],[data-continuar],[data-entendi],[data-aindanao],[data-tudo],[data-passoapasso],[data-folha],[data-abrevesp],[data-tira],[data-expasso],#btTema,#btVesp,#tocar,#reescreve,.mais');
    const pop = $('#vespPop'); if (pop && !pop.hidden && !e.target.closest('#vespPop,#btVesp,[data-abrevesp]')) vespPop(false);
    if (!a) return; if (a.tagName === 'A') e.preventDefault();
    if (a.id === 'btTema') { const esc = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = esc ? 'dark' : 'light'; try { sessionStorage.setItem('aprendice.m2.tema', esc ? 'escuro' : 'claro'); } catch (_) {} a.textContent = esc ? 'Dia' : 'Noite'; endereco(); return; }
    if (a.id === 'btVesp' || a.hasAttribute('data-abrevesp')) return vespPop(a.id === 'btVesp' ? undefined : true);
    if (a.dataset.tira) { est.vespera = est.vespera.filter((c) => c !== a.dataset.tira); salva(); render(); vespPop(true); return; }
    if (a.id === 'tocar') { if (!fig) return; const b = LI.blocos[v.i];
      // na folha do exemplo, "Tocar de novo" passa pelos ângulos do exemplo, um por passo; na folha do texto, repete a cena
      if (v.tela === 'parada' && v.folha === 'B' && ANG_EX[b.id]) { const lista = [[Ciclo.ROT[b.cena][0][0], 0]]; ANG_EX[b.id].forEach((g) => { const ant = lista[lista.length - 1][0]; if (g !== ant) lista.push([g, Math.max(700, Math.min(4200, Math.abs(g - ant) * 8))]); }); fig.cena(b.cena, 'fica'); fig.toca(lista); }
      else fig.cena(fig.cenaAtual()); return; }
    if (a.id === 'reescreve') { $$('.ficha .conta, .ficha .resp').forEach((el, k) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `escreve .7s ${k * .45}s steps(24,end) both`; }); return; }
    if (a.classList.contains('mais')) { const r = a.parentElement.querySelector('.rola'); r.scrollBy({ top: PA * 5, behavior: reduz() ? 'auto' : 'smooth' }); return; }
    if (a.dataset.ir !== undefined) { guardaPalpite(); return a.dataset.ir === 'mapa' ? vai({ tela: 'mapa' }) : vai({ tela: 'parada', i: +a.dataset.ir, passo: 0, tudo: false }); }
    if (a.dataset.vespera) return levar(a);
    if (a.hasAttribute('data-lido')) { const id = D.topico.id; if (est.lido[id]) delete est.lido[id]; else { est.lido[id] = true; marcaRevisado(id); torrada(`Marcado como lido. Revisado em ${dataBR(HOJE)}.`); } salva(); return vai(v, true); }
    if (a.hasAttribute('data-rever')) { const id = D.topico.id; est.rever[id] = !est.rever[id]; salva(); return vai(v, true); }
    if (a.hasAttribute('data-continuar')) return continuar();
    if (a.hasAttribute('data-entendi')) return entendi();
    if (a.hasAttribute('data-aindanao')) return entendi(true);
    if (a.hasAttribute('data-tudo')) { guardaPalpite(); return vai({ ...v, tudo: true, folha: 'A' }, true); }
    if (a.hasAttribute('data-passoapasso')) return vai({ ...v, tudo: false, passo: 0 }, true);
    if (a.dataset.folha) return vai({ ...v, folha: a.dataset.folha });
    if (a.dataset.expasso !== undefined) { const b = LI.blocos[v.i], k = +a.dataset.expasso; $$('.ex-passo,.ex-l').forEach((x) => x.classList.toggle('vez', (x.dataset.expasso || x.dataset.exlinha) === String(k))); if (fig && ANG_EX[b.id]) fig.angulo(ANG_EX[b.id][k], 700); return; }
    if (a.hasAttribute('data-parado')) return torrada('Esta parte fica parada neste exemplo.');
  });
  // balão do marca-texto: aparece ao selecionar um trecho de um parágrafo (ou ao clicar numa marca, para apagar)
  const balao = document.createElement('button'); balao.className = 'balao'; balao.hidden = true; document.body.appendChild(balao);
  let pend = null;
  const mostraBalao = (r, txt, acao) => { balao.innerHTML = `<i></i>${txt}`; balao.hidden = false; balao.style.left = Math.max(8, r.left + r.width / 2 - balao.offsetWidth / 2) + 'px'; balao.style.top = Math.max(60, r.top - 42) + 'px'; pend = acao; };
  document.addEventListener('mouseup', (e) => {
    if (e.target === balao) return; balao.hidden = true; pend = null; if (v.tela !== 'parada') return;
    const mk = e.target.closest && e.target.closest('mark.mt'); const b = LI.blocos[v.i];
    if (mk) return mostraBalao(mk.getBoundingClientRect(), 'Apagar a marca', () => { est.marcas[b.id] = (est.marcas[b.id] || []).filter((x) => x !== mk.dataset.marca); });
    const sel = getSelection(); if (!sel || sel.isCollapsed || sel.anchorNode !== sel.focusNode || sel.anchorNode.nodeType !== 3) return;
    const no = sel.anchorNode, par = no.parentElement && no.parentElement.closest('.par'); if (!par || no.parentElement.closest('mark,[data-frac]')) return;
    let a = Math.min(sel.anchorOffset, sel.focusOffset), z = Math.max(sel.anchorOffset, sel.focusOffset); const t = no.nodeValue;
    while (a > 0 && /\S/.test(t[a - 1])) a--; while (z < t.length && /\S/.test(t[z])) z++; const trecho = t.slice(a, z).trim(); if (trecho.length < 3) return;
    mostraBalao(sel.getRangeAt(0).getBoundingClientRect(), 'Passar marca-texto', () => { (est.marcas[b.id] = est.marcas[b.id] || []).push(trecho); });
  });
  balao.addEventListener('click', () => { if (pend) { pend(); salva(); getSelection().removeAllRanges(); balao.hidden = true; pend = null; vai(v, true); } });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === 'Escape') return vespPop(false);
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const b = $('.busca input'); if (b) b.focus(); return; } // "/" leva à busca (B7)
    if (v.tela !== 'parada') { if (e.key === 'Enter' && v.tela === 'mapa' && !e.target.closest('button,a')) vai({ tela: 'parada', i: proximaParada(), passo: 0, tudo: false }); return; }
    if ((e.key === 'Enter' && !e.target.closest('button,a')) || e.key === 'ArrowRight') { e.preventDefault(); if (v.tudo) { const b = LI.blocos[v.i]; if (b.exemplo && v.folha !== 'B') vai({ ...v, folha: 'B' }); else entendi(); } else continuar(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (v.tudo && v.folha === 'B') vai({ ...v, folha: 'A' }); else voltar(); }
    else if (e.key.toLowerCase() === 'm') vai({ tela: 'mapa' });
    else if (e.key === 'PageDown' && v.i < LI.blocos.length - 1) vai({ tela: 'parada', i: v.i + 1, passo: 0, tudo: false });
    else if (e.key === 'PageUp' && v.i > 0) vai({ tela: 'parada', i: v.i - 1, passo: 0, tudo: false });
  });
  let tRes = 0; addEventListener('resize', () => { if (!montou) return; clearTimeout(tRes); tRes = setTimeout(() => { render(); }, 80); });
  let montou = false; const monta = () => { if (montou) return; montou = true; render(); };
  // as letras entram antes da primeira montagem: as medidas da pauta dependem delas
  const letras = document.fonts ? [...document.fonts].map((f) => f.load().catch(() => {})) : [];
  Promise.all(letras).then(monta); setTimeout(monta, 2500);
})();
