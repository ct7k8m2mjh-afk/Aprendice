// Modelo 3 — Caderno Cornell. Protótipo navegável (JS puro). Conteúdo: ../comum/conteudo.js e ../comum/dados-reais.js (não mudam).
// Telas: ?t=topico | mapa | abre | licao | exemplo  (e &tema=escuro). Extras para navegar: ?p=N (parada) e &passo=tudo.
(function () {
  'use strict';
  const L = window.LICAO, D = window.DADOS_REAIS, TOP = D.topico, F = window.F;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const PAUTA = 30, Y0 = 42, PE = 46;
  const q = new URLSearchParams(location.search);
  // o que o aluno escreve fica na memória da página e, quando o navegador deixa, também salvo no aparelho
  const mem = {};
  const guarda = {
    le(k) { if (k in mem) return mem[k]; try { return localStorage.getItem('m3.' + k) || ''; } catch (e) { return ''; } },
    poe(k, v) { mem[k] = v; try { localStorage.setItem('m3.' + k, v); } catch (e) { /* sem armazenamento: vale a memória da página */ } },
  };
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texto = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- ícones (traço, sem animação) ----------
  const IC = {
    dir: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M1 1l5 5-5 5"/></svg>',
    olho: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.6 10S4.7 4.6 10 4.6 18.4 10 18.4 10 15.3 15.4 10 15.4 1.6 10 1.6 10Z"/><circle cx="10" cy="10" r="2.5"/></svg>',
    olhoNao: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.6 10S4.7 4.6 10 4.6 18.4 10 18.4 10 15.3 15.4 10 15.4 1.6 10 1.6 10Z"/><circle cx="10" cy="10" r="2.5"/><path d="M3.5 16.5 16.5 3.5"/></svg>',
    tocar: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.2 10a5.8 5.8 0 1 0 1.9-4.3"/><path d="M3.6 3.4v3.3h3.3"/></svg>',
    alerta: '<svg class="aviso-ic" viewBox="0 0 15 14" aria-hidden="true"><path d="M7.5 1.4 14 12.6H1L7.5 1.4Z"/><path d="M7.5 5.6v3.2M7.5 10.6v.2"/></svg>',
    baixo: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.2 5 6.8l3.5-3.6"/></svg>',
    lapis: '<svg class="lapis-ic" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.6 12.4l.7-3 7.4-7.4a1.3 1.3 0 0 1 1.8 0l.5.5a1.3 1.3 0 0 1 0 1.8L4.6 11.7l-3 .7ZM8.6 3.1l2.3 2.3"/></svg>',
    seta: '<svg viewBox="0 0 12 10" role="img" aria-label="seta para a direita"><path d="M1 5h10M7 1l4 4-4 4"/></svg>',
    duvida: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6"/><path d="M7.7 8a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7M10 14.3v.2"/></svg>',
  };
  const GLIFO = {
    '≈': '<svg class="gl" viewBox="0 0 20 16" role="img" aria-label="aproximadamente"><path d="M2 5.5c3-3 5-3 8 0s5 3 8 0M2 12c3-3 5-3 8 0s5 3 8 0"/></svg>',
    '≠': '<svg class="gl" viewBox="0 0 20 16" role="img" aria-label="diferente de"><path d="M2 5h16M2 11.5h16M13.5 1 6.5 15.5"/></svg>',
  };
  const glifos = (h) => h.replace(/[≈≠]/g, (c) => GLIFO[c]);

  // ---------- estado ----------
  const B = L.blocos, TOTAL = B.length;
  const E = { tela: 'topico', n: 1, abertos: new Set(), lembrar: false, guarde: false, palpiteFeito: false, marcas: {}, lido: false, rever: false, N: 20, FX: 4, ciclo: null };
  const blocosDe = (b) => { const ids = b.texto.map((_, i) => 'p' + (i + 1)); if (b.formula) ids.push('f'); if (b.tabela) ids.push('tb'); if (b.exemplo) { b.exemplo.passos.forEach((_, i) => ids.push('e' + (i + 1))); ids.push('r'); } if (b.cuidado) ids.push('cu'); return ids; };
  const idsTopico = () => TOP.pontos.map((_, i) => 'p' + (i + 1)).concat('cu');
  const idsAtuais = () => (E.tela === 'parada' ? blocosDe(B[E.n - 1]) : E.tela === 'topico' ? idsTopico() : []);
  const tudoAberto = () => idsAtuais().every((id) => E.abertos.has(id));

  function abre(tela, o) {
    o = o || {}; if (E.ciclo) { E.ciclo.para(); E.ciclo = null; }
    if (tela === 'parada' && o.n && o.n !== E.n) E.guarde = false;
    E.tela = tela; E.lembrar = false;
    if (tela === 'parada') { E.n = o.n || 1; E.abertos = new Set(o.tudo ? blocosDe(B[E.n - 1]) : []); E.guarde = !!o.tudo; E.palpiteFeito = !!o.tudo; }
    else if (tela === 'topico') { E.abertos = new Set(idsTopico()); }
    desenha(true);
  }

  // ---------- pedaços de página ----------
  const T = (cls, html, tag) => `<${tag || 'p'} class="t ${cls}">${html}</${tag || 'p'}>`;
  const rot = (txt, extra) => T('ft rot' + (extra ? ' ' + extra : ''), txt);
  const par = (o) => `<div class="par${o.fio ? ' fio' : ''}${o.cls ? ' ' + o.cls : ''}"${o.b ? ` data-par="${o.b}"` : ''}><div class="deixa">${o.deixa || ''}</div><div class="nota">${o.nota || ''}</div></div>`;
  const bloco = (id, html, cls) => `<div class="bl${cls ? ' ' + cls : ''}${E.abertos.has(id) ? '' : ' coberta'}" data-b="${id}">${html}<button class="tira" type="button" data-livre aria-label="Abrir esta anotação">${IC.olho}<span>Abrir</span></button></div>`;
  const pagina = (lado, o) => `<section class="pag ${lado}" data-pauta aria-label="${o.nome}"><i class="veu"></i><header class="cab">${o.cab}</header><div class="corpo"><div class="rolo">${o.corpo}</div></div><footer class="faixa">${o.faixa}</footer><div class="pe">${o.pe}</div><button class="mais" type="button" data-livre hidden>${IC.baixo}continua</button></section>`;
  const niveis = (qs) => { const t = qs.total || 1, w = (v) => Math.max(v ? 6 : 0, Math.round(54 * v / t)); return `<span class="niveis" aria-hidden="true"><i style="width:${w(qs.basico)}px"></i><i style="width:${w(qs.intermediario)}px"></i><i style="width:${w(qs.avancado)}px"></i></span>`; };

  // deixa de um parágrafo: os termos em negrito dele; sem negrito, as primeiras palavras (texto que já existe na lição)
  const PARA = new Set(['a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'é', 'e', 'em', 'no', 'na', 'um', 'uma', 'que', 'se', 'por', 'para', 'com', 'ao']);
  function primeiras(html, max, min) {
    const plano = html.replace(/<span class="fr">.*?<\/span><\/span>/g, ' § ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const pal = []; for (const w of plano.split(' ')) { if (w === '§' || /[=$]/.test(w)) break; const fim = /[:;]$/.test(w) || (/,$/.test(w) && pal.length >= 2) || (/\.$/.test(w) && !/\d\.$/.test(w)); pal.push(w); if (fim || pal.length >= (max || 4)) break; }
    if (pal.length && !/\d\.$/.test(pal[pal.length - 1])) pal[pal.length - 1] = pal[pal.length - 1].replace(/[,:;.]$/, '');
    while (pal.length > (min || 2) && PARA.has(pal[pal.length - 1].toLowerCase())) pal.pop();
    return pal.join(' ') + '…';
  }
  // a deixa de primeiras palavras leva as versões mais curtas dela (as mesmas palavras, menos delas): se ela encher o bloco e colar
  // na deixa de baixo, sem pauta vaga para separar, a página usa a mais curta que cabe numa linha (ver encurta())
  function deixaDoTexto(html) {
    const fortes = [...html.matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1]).filter((s) => s.replace(/<[^>]+>/g, '').length > 3);
    if (fortes.length) return fortes.map((s) => T('ft chave', s)).join('');
    const cheia = primeiras(html), curtas = [];
    // (sem vírgula no meio e sem terminar em palavra de ligação: "Nesse triângulo…", nunca "Nesse triângulo, cos…" nem "O…")
    for (const m of [3, 2, 1]) { const c = primeiras(html, m, 1), ws = c.slice(0, -1).split(' ');
      if (c === cheia || curtas.includes(c) || c.length >= (curtas[curtas.length - 1] || cheia).length || /,/.test(c) || PARA.has(ws[ws.length - 1].toLowerCase())) continue; curtas.push(c); }
    return `<p class="t ft chave" data-curtas="${texto(JSON.stringify(curtas)).replace(/"/g, '&quot;')}">${cheia}</p>`;
  }

  // ---------- conta do tópico ($...$ do geral.json) na letra à mão, fração sempre empilhada ----------
  function contaTex(tex) {
    let h = tex.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => F(a, b)).replace(/\{,\}/g, ',').replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\\neq/g, ' ≠ ').replace(/\\%/g, '%');
    h = h.replace(/([=+])(?![^<]*>)/g, ' $1 ').replace(/\s+/g, ' ').trim();
    return `<span class="mao">${glifos(h)}</span>`;
  }
  const pedacos = (s) => s.split('$').map((p, i) => (i % 2 ? contaTex(p) : p)).join('');
  // quando a frase e a conta não cabem juntas, a quebra é nos dois-pontos: cada lado fica inteiro na sua linha
  function comContas(s) {
    const dois = s.search(/: (?=[^$]*(\$[^$]*\$[^$]*)*$)/);
    if (dois < 0 || !s.includes('$')) return pedacos(s);
    const a = s.slice(0, dois + 1), b = s.slice(dois + 2), junto = (x) => (x.includes('$') || x.length <= 45 ? `<span class="nq">${pedacos(x)}</span>` : pedacos(x));
    return junto(a) + ' ' + junto(b);
  }
  function deixaDoPonto(s) {
    if (s[0] === '$') { const tex = s.slice(1, s.indexOf('$', 1)), lado = tex.split('=')[0]; return contaTex(lado) + ' <span class="mao">= …</span>'; }
    const antes = s.split('$')[0], dois = antes.indexOf(':');
    if (dois > 0 && antes.slice(0, dois).trim().split(' ').length <= 4) return antes.slice(0, dois);
    return primeiras(antes, 4);
  }

  // ---------- miniatura do mapa e trilho dos passos ----------
  function miniMapa() {
    const pts = B.map((_, i) => [8 + i * 19, i % 2 ? 5 : 15]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    return `<svg class="minimapa" width="188" height="20" viewBox="0 0 188 20" role="group" aria-label="Paradas do capítulo"><path d="${d}"/>${pts.map((p, i) => `<a href="?p=${i + 1}" data-ir="${i + 1}" class="${i + 1 === E.n ? 'atual' : E.marcas[i + 1] === 'ok' ? 'ok' : ''}" aria-label="Parada ${i + 1}: ${B[i].titulo}"><circle cx="${p[0]}" cy="${p[1]}" r="${i + 1 === E.n ? 5.5 : 3.6}"/></a>`).join('')}</svg>`;
  }
  const trilho = (at, tot) => `<span class="trilho" aria-hidden="true">${Array.from({ length: tot }, (_, i) => `<i class="${i + 1 === at ? 'atual' : i + 1 < at ? 'feito' : ''}"></i>`).join('')}</span>`;

  // ================= PARADA =================
  function htmlParada() {
    const n = E.n, b = B[n - 1], ids = blocosDe(b), nAb = ids.filter((id) => E.abertos.has(id)).length, fim = nAb === ids.length;
    const passo = Math.min(ids.length + 1, nAb + 1), passos = ids.length + 1;
    const palpite = guarda.le('palpite.' + b.id), resumo = guarda.le('resumo.' + b.id);
    // --- página esquerda: a pergunta, o texto e as linhas do aluno
    // a pergunta fica ao lado do palpite (pergunta e tentativa, como no método Cornell); o 1.º parágrafo ganha a sua própria deixa.
    // Sem palpite escrito, a pergunta volta a ser a deixa do 1.º parágrafo.
    let palp = '';
    if (!E.palpiteFeito) palp = `<div class="palp">${T('ft apoio', '<span class="rot">Seu palpite</span>&ensp;Pense um instante. A resposta vem em seguida.')}<textarea class="campo" id="palpite" data-livre rows="3" style="--lin:3" aria-label="Seu palpite" placeholder="Escreva o que você acha (opcional)">${texto(palpite)}</textarea></div>`;
    else if (palpite) palp = `<div class="palp">${T('ft apoio', `<span class="rot">Seu palpite</span>&ensp;${texto(palpite)}`)}</div>`;
    const perg = T('fi perg', b.pergunta, 'h2');
    let esq = palp ? par({ cls: 'perg-par', deixa: perg, nota: palp }) + par({ b: 'p1', fio: true, deixa: deixaDoTexto(b.texto[0]), nota: bloco('p1', T('ft tx', b.texto[0])) })
      : par({ b: 'p1', deixa: perg, nota: bloco('p1', T('ft tx', b.texto[0])) });
    b.texto.slice(1).forEach((tx, i) => { esq += par({ b: 'p' + (i + 2), fio: true, deixa: deixaDoTexto(tx), nota: bloco('p' + (i + 2), T('ft tx', tx)) }); });
    const fxE = `<div class="fx-rot" id="fx-rot">${rotulosResumo(2, E.FX)}</div>
      <div class="fx-c"><textarea class="campo" id="resumo" data-livre rows="2" style="--lin:2" aria-label="Resumo com as suas palavras" placeholder="Escreva em uma frase o que você leva desta parada. Depois, compare com o Guarde.">${texto(resumo)}</textarea>
      <div class="bl g${E.guarde ? '' : ' coberta'}" data-b="g">${T('guarde', `<span class="marca">${b.guarde}</span>`)}<button class="tira" type="button" data-livre aria-label="Comparar com o Guarde">${IC.olho}<span>Comparar</span></button></div></div>`;
    const peE = `${T('folio', 2 * n + 1)}<div class="livre" data-livre><a class="lk" href="?t=mapa" data-tela="mapa">‹ Mapa</a>${miniMapa()}</div>${T('ft apoio empurra', `Parada ${n} de ${TOTAL}`)}`;
    // --- página direita: a figura, a fórmula, a tabela e o exemplo
    let dir = par({ cls: 'p-fig', deixa: `${rot('Figura')}${T('ft apoio', 'Arraste o ponto P para testar.')}<div id="leg" aria-live="off"></div>`, nota: `<div class="fig"><div id="fig"></div><button class="mini tocar" type="button" id="tocar" data-livre>${IC.tocar}Tocar de novo</button></div>` });
    if (b.formula) dir += par({ b: 'f', fio: true, deixa: rot('Fórmula'), nota: bloco('f', T('formula', b.formula)) });
    if (b.tabela) dir += par({ b: 'tb', fio: true, deixa: rot('Tabela') + (LEGENDA_TAB[b.id] ? T('ft apoio', LEGENDA_TAB[b.id]) : ''), nota: bloco('tb', tabela(b.tabela)) });
    if (b.exemplo) {
      dir += par({ fio: true, deixa: rot('Exemplo'), nota: T('forte', b.exemplo.enunciado) });
      // cada passo: na deixa, o número e o que se observa (até os dois-pontos); nas anotações, o raciocínio e a conta à mão.
      // A dica só aparece quando o passo abre (no passo a passo ela não entrega a conta antes da hora).
      b.exemplo.passos.forEach((p, i) => { const m = p.faz.match(/^([^:<]{4,34}):\s+(.+)$/), cab = m ? m[1] + ':' : p.faz, resto = m ? m[2] : '';
        dir += par({ b: 'e' + (i + 1), fio: true, deixa: T('ft apoio', `<b class="pn">${i + 1}</b><span class="dica">${glifos(cab)}</span>`), nota: bloco('e' + (i + 1), (resto ? T('ft apoio', glifos(resto)) : '') + T('fm', glifos(p.conta))) }); });
      dir += par({ b: 'r', fio: true, deixa: rot('Resposta'), nota: bloco('r', T('fm resp' + (b.exemplo.resposta.includes('class="fr"') ? '' : ' uma'), glifos(b.exemplo.resposta))) });
    }
    const prox = B[n];
    let fxD;
    if (b.cuidado) fxD = `<div class="fx-rot">${T('ft rot alerta', IC.alerta + 'Cuidado')}</div><div class="fx-c">${bloco('cu', T('ft tx', b.cuidado))}</div>`;
    else if (prox) fxD = `<div class="fx-rot">${rot('A seguir')}</div><div class="fx-c"><a class="cheio" href="?p=${n + 1}" data-ir="${n + 1}">${T('forte', `<span class="pn">${n + 1}</span>${prox.titulo}`)}${T('ft apoio', prox.pergunta)}</a></div>`;
    else fxD = `<div class="fx-rot">${rot('A seguir')}</div><div class="fx-c">${T('forte', 'Confira se entendeu')}${T('ft apoio', `${L.confira.length} perguntas rápidas sobre o capítulo.`)}</div>`;
    let acoes;
    if (E.lembrar) acoes = `<div class="livre" data-livre><button class="bt-2" type="button" id="mostrar">Mostrar tudo</button></div>${T('ft apoio', `Abertas: ${nAb} de ${ids.length}`)}`;
    else if (!fim) acoes = `<div class="livre" data-livre><button class="bt-ir" type="button" id="continuar">Continuar${IC.dir}</button><span class="tecla"><kbd>Enter</kbd>ou<kbd>${IC.seta}</kbd></span></div><div class="livre" data-livre>${trilho(passo, passos)}</div>${T('ft apoio', `passo ${passo} de ${passos}`)}<div class="livre" data-livre><button class="lk" type="button" id="inteira">ver a seção inteira</button></div>`;
    else acoes = `<div class="livre" data-livre><button class="bt-ir" type="button" id="entendi">Entendi${IC.dir}</button><button class="bt-2" type="button" id="ainda">Ainda não</button><button class="lk" type="button" id="refazer">Voltar ao passo a passo</button></div>`;
    const peD = `${acoes}${T('folio empurra', 2 * n + 2)}`;
    const cabD = `${T('ft apoio cresce', E.lembrar ? 'Tente lembrar. Clique na pergunta para abrir a resposta.' : L.titulo)}<div class="livre" data-livre>${btEsconder()}</div>`;
    return pagina('esq', { nome: 'Página da esquerda', cab: T('fi tit cresce', `<span class="num">${String(n).padStart(2, '0')}</span>${b.titulo}`, 'h1'), corpo: esq, faixa: fxE, pe: peE })
      + pagina('dir', { nome: 'Página da direita', cab: cabD, corpo: dir, faixa: fxD, pe: peD });
  }
  // rótulos da faixa do resumo, uma pauta cada: "Resumo" na 1.ª, "Guarde" na pauta onde o Guarde começa (depois das linhas do aluno),
  // o botão numa pauta livre (de preferência logo depois do Guarde) e "com as suas palavras" na 2.ª, se ela sobrar
  function rotulosResumo(cr, fx) {
    const vazia = '<div class="lin"></div>', L = Array(fx).fill(vazia), gi = Math.min(cr, fx - 1); L[0] = rot('Resumo'); L[gi] = rot('Guarde');
    const livres = [...Array(fx).keys()].filter((i) => i !== 0 && i !== gi); let bi = livres.find((i) => i > gi); if (bi === undefined) bi = livres.filter((i) => i < gi).pop();
    if (bi !== undefined) L[bi] = `<div class="livre" data-livre><button class="mini" type="button" id="comparar" aria-pressed="${E.guarde}">${E.guarde ? IC.olhoNao + 'Cobrir o Guarde' : IC.olho + 'Comparar'}</button></div>`;
    if (L[1] === vazia) L[1] = T('ft apoio', 'com as suas palavras');
    return L.join('');
  }
  // o campo do resumo cresce de pauta em pauta até onde o Guarde deixa; passando disso, rola de pauta em pauta (nunca no meio da linha)
  function ajustaResumo(digitando) {
    const c = $('#resumo'), g = $('.bl.g'), fr = $('#fx-rot'); if (!c || !g || !fr) return;
    const gL = Math.max(1, Math.round(g.offsetHeight / PAUTA)), max = Math.max(1, E.FX - gL), base = Math.min(2, max);
    const ult = c.scrollTop; c.style.setProperty('--lin', 1); const pad = parseFloat(getComputedStyle(c).paddingTop);
    const L = Math.max(1, Math.round((c.scrollHeight - pad) / PAUTA)), cr = Math.min(max, Math.max(base, L));
    c.style.setProperty('--lin', cr); c.rows = cr;
    // com uma linha só (janela baixa e Guarde de 2 linhas aberto), o texto de exemplo fica curto e inteiro
    c.placeholder = cr >= 2 ? 'Escreva em uma frase o que você leva desta parada. Depois, compare com o Guarde.' : 'Sua frase. Depois, compare com o Guarde.';
    if (fr.dataset.cr !== cr + '/' + E.FX) { fr.dataset.cr = cr + '/' + E.FX; fr.innerHTML = rotulosResumo(cr, E.FX); }
    const sob = Math.floor(Math.max(0, c.scrollHeight - c.clientHeight) / PAUTA) * PAUTA;
    c.scrollTop = Math.min(sob, digitando ? Math.ceil(ult / PAUTA) * PAUTA : Math.round(ult / PAUTA) * PAUTA);
  }
  const btEsconder = () => `<button class="mini" type="button" id="esconder" aria-pressed="${E.lembrar}">${E.lembrar ? IC.olho + 'Mostrar tudo' : IC.olhoNao + 'Esconder as anotações'}</button>`;

  // legenda curta de cada tabela (rótulo de interface: diz o que a tabela cruza)
  const LEGENDA_TAB = { radiano: 'graus e radianos', sinais: 'o sinal em cada quadrante', notaveis: 'sen, cos e tg de 30°, 45° e 60°' };
  // tabela na pauta: cada linha é uma pauta; linha com fração empilhada ocupa duas (o denominador fica na pauta de baixo)
  function tabela(tb) {
    const cols = tb.cab.length;
    let h = `<div class="tab" style="grid-template-columns:minmax(56px,auto) repeat(${cols - 1},minmax(0,1fr))">`;
    h += tb.cab.map((c, i) => T('ft ' + (i ? 'cabc' : 'rotl'), c || '&nbsp;')).join('');
    tb.lin.forEach((l) => { const alta = l.some((c) => String(c).includes('class="fr"')) ? ' alta' : ''; h += l.map((c, i) => T('ft ' + (i ? '' : 'rotl') + alta, c)).join(''); });
    return h + '</div>';
  }

  // ================= TÓPICO SEM LIÇÃO =================
  function htmlTopico() {
    const qs = TOP.questoes, pos = TOP.vizinhos.findIndex((v) => v.id === TOP.id) + 1;
    let esq = '';
    TOP.pontos.forEach((pt, i) => { esq += (i ? '<div class="vago"></div>' : '') + par({ b: 'p' + (i + 1), fio: i > 0, deixa: T('ft chave', `<span class="n">${i + 1}</span>${deixaDoPonto(pt)}`), nota: bloco('p' + (i + 1), T('ft tx', comContas(pt))) }); });
    // janela baixa (até 720px de altura): o "Cuidado" vai para a faixa do pé da página esquerda (fica à vista sem rolar) e "Na prova"
    // passa para a faixa da direita, no lugar do "Próximo" (o próximo tópico já está na lista "Neste capítulo")
    const baixa = E.FX === 3, cuidado = bloco('cu', T('ft tx', comContas(TOP.pegadinha)));
    if (!baixa) esq += '<div class="vago"></div>' + par({ b: 'cu', fio: true, deixa: T('ft rot alerta', IC.alerta + 'Cuidado'), nota: cuidado });
    const naProvaT = `<div class="fx-rot">${rot('Na prova')}</div><div class="fx-c">${T('forte', `${qs.total} questões reais deste conteúdo no site`)}${T('ft apoio', `${niveis(qs)}<b>${qs.basico}</b> de nível básico · <b>${qs.intermediario}</b> intermediário · <b>${qs.avancado}</b> avançado`)}${T('ft apoio', `Provas: ${qs.provas.join(', ')}`)}</div>`;
    const fxE = baixa ? `<div class="fx-rot">${T('ft rot alerta', IC.alerta + 'Cuidado')}</div><div class="fx-c">${cuidado}</div>` : naProvaT;
    const peE = `${T('folio', '1')}${T('ft apoio', TOP.capitulo)}`;
    // figura: barra de 1 inteiro em 12 partes
    const barra = (pintadas, rotulo) => { const w = window.innerWidth < 1400 ? 18 : 20, cel = Array.from({ length: 12 }, (_, i) => `<rect class="cel ${pintadas[i] || ''}" x="${1 + i * w}" y="8" width="${w}" height="21"/>`).join(''); return `<div class="barra"><svg width="${12 * w + 2}" height="30" viewBox="0 0 ${12 * w + 2} 30" aria-hidden="true">${cel}<rect class="moldura" x="1" y="8" width="${12 * w}" height="21"/></svg>${rotulo}</div>`; };
    const rep = (n, c) => Array.from({ length: n }, () => c);
    const mao = (h, cor) => `<p class="t fm${cor ? ' ' + cor : ''}">${h}</p>`;
    let dir = par({ deixa: `${rot('Figura')}${T('ft apoio', 'Barra de 1 inteiro dividida em 12 partes')}`, nota: barra([], mao('1')) });
    dir += par({ deixa: T('ft apoio', '<span class="pt cor-a"></span><b>6</b> partes'), nota: barra(rep(6, 'a'), mao(F(1, 2), 'cor-a')) + '<div class="lin"></div>' });
    dir += par({ deixa: T('ft apoio', '<span class="pt cor-b"></span><b>4</b> partes'), nota: barra(rep(4, 'b'), mao(F(1, 3), 'cor-b')) + '<div class="lin"></div>' });
    dir += par({ deixa: T('ft apoio', '<span class="pt cor-d"></span><b>3</b> partes'), nota: barra(rep(3, 'd'), mao(F(1, 4), 'cor-d')) + '<div class="lin"></div>' });
    dir += par({ deixa: T('ft apoio', '<b>10</b> das 12 partes:') + T('ft apoio', 'a soma das partes'), nota: barra(rep(6, 'a').concat(rep(4, 'b')), mao(`${F(1, 2)} + ${F(1, 3)} = ${F(5, 6)}`)) + '<div class="lin"></div>' });
    dir += '<div class="vago"></div>' + par({ fio: true, deixa: rot('Neste capítulo') + T('ft apoio', TOP.capitulo) + T('ft apoio', `tópico ${pos} de ${TOP.vizinhos.length}`) + T('ft apoio', `<b>${E.lido ? 1 : 0}</b> de ${TOP.vizinhos.length} lidos`), nota: `<ol>${TOP.vizinhos.map((v, i) => `<li>${v.id === TOP.id ? T('forte', `<span class="pn">${i + 1}</span>${v.titulo}<span class="aqui"> · você está aqui</span>`) : T('ft tx viz', `<span class="pn">${i + 1}</span>${v.titulo}`)}</li>`).join('')}</ol>` });
    const fxD = baixa ? naProvaT : `<div class="fx-rot">${rot('Próximo')}${T('ft apoio', 'tópico do capítulo')}</div><div class="fx-c"><a class="cheio" href="#" data-parado>${T('forte', `${TOP.proximo.titulo} ›`)}</a>${T('ft apoio', `Tópico ${pos + 1} de ${TOP.vizinhos.length} · ${TOP.capitulo}`)}</div>`;
    const peD = `<div class="livre" data-livre><button class="bt-ir" type="button" id="lido" aria-pressed="${E.lido}">${E.lido ? 'Lido' : 'Marcar como lido'}</button><button class="bt-2" type="button" id="rever" aria-pressed="${E.rever}">${E.rever ? 'Marcado para rever' : 'Marcar para rever'}</button></div>${T('folio empurra', '2')}`;
    const cabD = `${T('ft apoio cresce', E.lembrar ? 'Tente lembrar. Clique na pergunta para abrir a resposta.' : `${TOP.capitulo} · resumo do tópico`)}<div class="livre" data-livre>${btEsconder()}</div>`;
    return pagina('esq', { nome: 'Página da esquerda', cab: T('fi tit cresce', TOP.titulo, 'h1'), corpo: esq, faixa: fxE, pe: peE })
      + pagina('dir', { nome: 'Página da direita', cab: cabD, corpo: dir, faixa: fxD, pe: peD });
  }

  // ================= MAPA DO CAPÍTULO =================
  function htmlMapa() {
    const X = D.licao_extra, qs = X.questoes;
    const no = (i, cls) => { const b = B[i]; return `<div class="cam ${cls || ''}${i === 0 ? ' aqui' : ''}"><i class="no"></i><a href="?p=${i + 1}" data-ir="${i + 1}">${T('nn', i + 1, 'span')}${T('forte', b.titulo)}${T('ft apoio', b.pergunta)}</a></div>`; };
    const lista = (v) => v.map((x) => T('ft chave', x.titulo)).join('');
    // esquerda: Antes e Depois na coluna; paradas 1 a 5 no caminho
    const sep = '<div class="lin"></div><div class="vago"></div>';
    const esq = '<div class="par mapa"><div class="deixa">' + rot('Antes') + lista(X.antes) + sep + rot('Depois') + lista(X.depois)
      + `<div class="opcional" hidden>${sep}${rot('Errei uma questão')}${T('ft apoio', 'O mapa acende o caminho até a parada da sua dúvida.')}</div>`
      + '</div><div class="nota">' + [0, 1, 2, 3, 4].map((i) => no(i, i === 0 ? 'pri' : i === 4 ? 'vai' : '')).join('') + '</div></div>';
    const dir = '<div class="par mapa"><div class="deixa">' + rot('Na prova') + T('ft apoio', X.na_prova.texto) + sep + rot('Por nível')
      + [['básico', qs.basico], ['intermediário', qs.intermediario], ['avançado', qs.avancado]].map(([nome, v]) => T('ft apoio', `<span class="nv" aria-hidden="true"><i style="width:${Math.max(12, Math.round(100 * v / qs.intermediario))}%"></i></span><b>${v}</b> ${nome}`)).join('')
      + `<div class="opcional" hidden>${sep}${rot('Provas')}${T('ft apoio', X.na_prova.provas.join(', '))}</div>`
      + '</div><div class="nota">' + [5, 6, 7, 8, 9].map((i) => no(i, i === 5 ? 'vem' : '')).join('') + `<div class="cam fim ult"><i class="no"></i><a href="#" data-parado>${T('forte', 'Confira se entendeu')}${T('ft apoio', `${L.confira.length} perguntas sobre o capítulo.`)}</a></div>` + '</div></div>';
    const fxE = `<div class="fx-rot">${rot('Resumo')}${T('ft apoio', 'do capítulo')}</div><div class="fx-c">${T('ft tx', X.resumo)}</div>`;
    const b1 = B[0];
    const fxD = `<div class="fx-rot">${rot('Comece aqui')}</div><div class="fx-c"><a class="cheio" href="?p=1" data-ir="1">${T('forte', `<span class="pn">1</span>${b1.titulo}`)}${T('ft apoio', b1.pergunta)}</a></div>`;
    const peE = `${T('folio', '1')}${T('ft apoio', L.capitulo)}${T('ft apoio empurra', `${TOTAL} paradas · ${L.confira.length} perguntas no Confira`)}`;
    const peD = `<div class="livre" data-livre><a class="bt-ir" href="?p=1" data-ir="1">Começar pelo começo${IC.dir}</a></div>${T('folio empurra', '2')}`;
    const cabD = `${T('ft apoio cresce', `${L.capitulo} · mapa do capítulo`)}<div class="livre" data-livre><button class="mini" type="button" id="errei" title="Parado neste protótipo">${IC.duvida}Errei uma questão</button></div>`;
    return pagina('esq', { nome: 'Página da esquerda', cab: T('fi tit cresce', L.titulo, 'h1'), corpo: esq, faixa: fxE, pe: peE })
      + pagina('dir', { nome: 'Página da direita', cab: cabD, corpo: dir, faixa: fxD, pe: peD });
  }

  // ---------- costura e abas ----------
  function costura(alt) {
    let pts = '';
    for (let y = Y0 + 7; y + 16 < alt - 6; y += 2 * PAUTA) pts += `<line class="ponto" x1="7" y1="${y}" x2="7" y2="${y + 16}"/><circle class="furo" cx="7" cy="${y - 3.5}" r="1.3"/><circle class="furo" cx="7" cy="${y + 19.5}" r="1.3"/>`;
    return `<div class="costura" aria-hidden="true"><svg width="14" height="${alt}" viewBox="0 0 14 ${alt}"><line class="dobra" x1="7" y1="0" x2="7" y2="${alt}"/>${pts}</svg></div>`;
  }
  function abas() {
    const el = $('#abas');
    if (E.tela === 'topico') { el.innerHTML = '<button class="aba txt" type="button" aria-current="true"><span>Resumo</span></button>'; return; }
    let h = `<button class="aba txt" type="button" data-tela="mapa" aria-current="${E.tela === 'mapa'}"><span>Mapa</span></button><i class="aba-sep"></i>`;
    h += B.map((b, i) => `<button class="aba ${E.marcas[i + 1] || ''}" type="button" data-ir="${i + 1}" aria-current="${E.tela === 'parada' && E.n === i + 1}" aria-label="Parada ${i + 1}: ${b.titulo}" title="${b.titulo}">${i + 1}</button>`).join('');
    h += '<i class="aba-sep"></i><button class="aba txt" type="button" aria-disabled="true" title="Parado neste protótipo"><span>Confira</span></button><button class="aba txt" type="button" aria-disabled="true" title="Parado neste protótipo"><span>Véspera</span></button>';
    el.innerHTML = h;
  }

  // ---------- desenhar ----------
  function mede() {
    const baixa = window.innerHeight < 720; document.documentElement.classList.toggle('baixa', baixa);
    E.FX = baixa && E.tela !== 'mapa' ? 3 : 4; const h = window.innerHeight - 57 - 12 - 11; E.N = Math.max(8, Math.floor((h - Y0 - E.FX * PAUTA - PE) / PAUTA));
  }
  const ROLA = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
  const linhasDe = (corpo) => Math.round(($('.rolo', corpo).offsetHeight - (corpo.classList.contains('rola') ? 8 : 10)) / PAUTA);

  function desenha(tocar) {
    mede(); const cad = $('#caderno'); cad.style.setProperty('--n', E.N); cad.style.setProperty('--fx', E.FX);
    const guardaRolo = $$('.corpo', cad).map((c) => c.scrollTop), foco = document.activeElement && document.activeElement.id;
    // a figura guarda onde estava: se a cena ainda andava, continua dali; se o aluno tinha mexido no P, o ângulo dele fica
    const estado = !tocar && E.ciclo ? E.ciclo.estado() : null; if (E.ciclo) { E.ciclo.para(); E.ciclo = null; }
    const alt = Y0 + E.N * PAUTA + E.FX * PAUTA + PE;
    cad.innerHTML = (E.tela === 'parada' ? htmlParada() : E.tela === 'mapa' ? htmlMapa() : htmlTopico()) + costura(alt);
    cad.dataset.vista = E.tela; cad.classList.toggle('lembrar', E.lembrar);
    // frações: marca para o conferidor; na conta à mão, abre a pauta de baixo para o denominador
    $$('.fr', cad).forEach((f) => { f.setAttribute('data-frac', ''); if (f.closest('.fm, .mao') && !f.parentElement.closest('.fr')) f.insertAdjacentHTML('afterend', '<i class="st"></i>'); });
    // o sinal de menos antes da fração e a pontuação depois dela não vão sozinhos para outra linha; "sen", "cos" e "tg" não se
    // separam do argumento (θ, 150°) na quebra de linha
    grudaFracoes(cad); grudaFuncoes(cad);
    // a tira de uma pauta só leva o "Abrir" no meio (não cabe sentado na pauta de baixo)
    $$('.bl > .tira', cad).forEach((t) => t.classList.toggle('uma', t.parentElement.offsetHeight < 2 * PAUTA - 5));
    $$('.par', cad).forEach((p) => { const tem = !!$('.bl.coberta', p) || (E.lembrar && !!$('.bl[data-b]', p)); p.classList.toggle('tem-tira', tem);
      if (tem && p.dataset.par) { const d = p.firstElementChild; d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', (E.abertos.has(p.dataset.par) ? 'Cobrir a anotação de: ' : 'Abrir a anotação de: ') + d.textContent.trim()); } });
    $$('[data-parado], [aria-disabled="true"]', cad).forEach((e) => { e.title = 'Parado neste protótipo'; });
    $('#migalha').textContent = E.tela === 'topico' ? TOP.titulo : L.titulo;
    abas();
    if (E.tela === 'parada') { montaParada(tocar); if (estado && estado.cena === B[E.n - 1].cena) E.ciclo.retoma(estado); }
    $('#bt-materia').hidden = E.tela === 'parada';
    if (foco && !tocar) { const f = document.getElementById(foco); if (f && cad.contains(f)) f.focus({ preventScroll: true }); }
    if (E.tela === 'topico') montaTopico();
    if (E.tela === 'mapa') montaMapa();
    marcaSobFrac(); ajustaResumo(false); ajustaPe();
    const rs = $('#resumo'); if (rs) rs.addEventListener('scroll', () => { clearTimeout(rs._enc); rs._enc = setTimeout(() => ajustaResumo(true), 60); });
    // a página que rola anda de pauta em pauta: ao parar, encaixa na pauta mais perto (a pauta do corpo continua a da faixa)
    $$('.corpo', cad).forEach((c, i) => {
      // rolagem feita por código (scrollTop = ...) já sai com a dobra certa, sem esperar o evento de rolagem do quadro seguinte
      Object.defineProperty(c, 'scrollTop', { configurable: true, get() { return ROLA.get.call(this); }, set(v) { ROLA.set.call(this, v); rolagem(this); } });
      rolagem(c); if (!tocar && guardaRolo[i]) c.scrollTop = Math.round(guardaRolo[i] / PAUTA) * PAUTA; rolagem(c);
      c.addEventListener('scroll', () => { rolagem(c); clearTimeout(c._enc); c._enc = setTimeout(() => { const k = Math.round(c.scrollTop / PAUTA) * PAUTA; if (Math.abs(k - c.scrollTop) > 0.5) c.scrollTo({ top: k, behavior: 'auto' }); }, 140); }); });
    const u = new URL(location.href); u.search = E.tela === 'parada' ? `?p=${E.n}${tudoAberto() ? '&passo=tudo' : ''}` : `?t=${E.tela}`; if (document.documentElement.dataset.theme === 'dark') u.searchParams.set('tema', 'escuro');
    if (desenha.pronto) { try { history.replaceState(null, '', u); } catch (e) { /* file:// em alguns navegadores */ } } desenha.pronto = true;
  }
  // página que não cabe: a última pauta do corpo fica reservada para o "continua" (nenhum texto fica embaixo dele nem do fio duplo)
  function rolagem(c) {
    const pag = c.closest('.pag'), mais = $('.mais', pag), tem = linhasDe(c) > E.N;
    c.tabIndex = tem ? 0 : -1; c.classList.toggle('rola', tem); if (tem) c.setAttribute('aria-label', 'Página com mais linhas: role para ler'); else c.removeAttribute('aria-label');
    mais.hidden = !tem || c.scrollTop >= c.scrollHeight - c.clientHeight - 2;
    mais.onclick = () => c.scrollBy({ top: Math.min(6, E.N - 2) * PAUTA, behavior: calmo() ? 'auto' : 'smooth' });
    dobra(c);
  }
  // Na dobra (embaixo, antes do "continua") e no alto da página que rola, nenhuma fração fica pela metade: a conta à mão e a linha
  // alta da tabela (duas pautas, uma linha só) somem inteiras até caberem; numa frase de várias linhas, some a pauta da linha partida.
  // Assim o aluno nunca lê "sen 30° = 1" com o denominador escondido.
  function dobra(c) {
    const rolo = $('.rolo', c);
    $$('.na-dobra', rolo).forEach((e) => e.classList.remove('na-dobra'));
    rolo.style.removeProperty('mask-image'); rolo.style.removeProperty('-webkit-mask-image');
    if (!c.classList.contains('rola')) return;
    const rc = c.getBoundingClientRect(), r0 = rolo.getBoundingClientRect(), topo = rc.top, oculta = [];
    let fundo = rc.top + c.clientHeight;
    const visivel = (el) => { for (let e = el; e && e !== rolo; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') return false; } return true; };
    // a unidade que some inteira: a conta à mão (uma linha só) ou a linha da tabela; numa frase, null (some a pauta)
    const unidade = (f) => { const fm = f.closest('.t.fm'); if (fm) return [fm]; const cel = f.closest('.tab .t'); if (cel) { const y = cel.offsetTop; return $$('.t', cel.parentElement).filter((x) => x.offsetTop === y); } return null; };
    const fracoes = $$('.fr', rolo).filter((f) => !f.parentElement.closest('.fr'));
    const corta = (f, y) => { const nu = f.children[0].getBoundingClientRect(), de = f.children[1].getBoundingClientRect(); return nu.top < y - 0.5 && de.bottom > y + 0.5; };
    // a linha de conta à mão (uma linha só, letra alta, raiz com o traço por cima) que a borda corta some inteira: nem o pé da
    // linha de cima nem o alto da de baixo (o traço da raiz) aparecem pela metade na beira
    const atravessa = (e, y) => { const q = e.getBoundingClientRect(); return q.top < y - 0.5 && q.bottom > y + 0.5; };
    $$('.t.fm', rolo).forEach((e) => { if (visivel(e) && (atravessa(e, rc.top + c.clientHeight) || (c.scrollTop > 0.5 && atravessa(e, topo)))) e.classList.add('na-dobra'); });
    // embaixo: repete até nada mais ficar partido na nova borda
    for (let volta = 0; volta < 6; volta++) {
      let mudou = false;
      for (const f of fracoes) {
        if (!visivel(f) || !corta(f, fundo)) continue;
        const u = unidade(f);
        if (u) { u.forEach((e) => e.classList.add('na-dobra')); mudou = true; continue; }
        // a pauta da linha partida (a do numerador) some a partir de 6px abaixo do topo dela: a perna das letras de cima fica
        const nu = f.children[0].getBoundingClientRect(), banda = r0.top + Math.floor(((nu.top + nu.bottom) / 2 - r0.top) / PAUTA) * PAUTA;
        const novo = banda + 6; if (novo < fundo - 0.5) { fundo = novo; mudou = true; }
      }
      if (!mudou) break;
    }
    // a tira (anotação coberta) também é uma unidade: se a borda de baixo ou a de cima a corta, ela some inteira até caber (nunca
    // aparece partida, sem a borda dela, em cima do "continua")
    $$('.bl.coberta > .tira', rolo).forEach((t) => { const q = t.getBoundingClientRect(); if (!q.height) return;
      if ((q.top < fundo - 0.5 && q.bottom > fundo + 0.5) || (c.scrollTop > 0.5 && q.top < topo - 0.5 && q.bottom > topo + 0.5)) t.classList.add('na-dobra'); });
    if (fundo < rc.top + c.clientHeight - 0.5) oculta.push([fundo - r0.top, rolo.offsetHeight]);
    // no alto: a fração da linha que já subiu não deixa o denominador à vista; a perna das letras dessa linha também some
    if (c.scrollTop > 0.5) {
      let ate = topo + 5;
      for (const f of fracoes) {
        if (!visivel(f) || !corta(f, topo)) continue;
        const u = unidade(f);
        if (u) { u.forEach((e) => e.classList.add('na-dobra')); continue; }
        ate = Math.max(ate, f.children[1].getBoundingClientRect().bottom + 1);
      }
      oculta.push([topo - r0.top, ate - r0.top]);
    }
    if (!oculta.length) return;
    const pare = []; let y = 0;
    oculta.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { pare.push(`#000 ${y}px`, `#000 ${a}px`, `transparent ${a}px`, `transparent ${b}px`); y = b; });
    pare.push(`#000 ${y}px`, '#000 100%');
    const m = `linear-gradient(to bottom, ${pare.join(', ')})`;
    rolo.style.setProperty('-webkit-mask-image', m); rolo.style.setProperty('mask-image', m);
  }
  // pé: nada fica por cima de nada. Se não couber, sai a dica das teclas; depois o trilho (o "passo N de M" continua escrito)
  function ajustaPe() {
    $$('.pe').forEach((pe) => {
      const saem = [$('.tecla', pe), $('.trilho', pe) && $('.trilho', pe).parentElement].filter(Boolean); saem.forEach((e) => { e.hidden = false; });
      const folio = $('.folio.empurra', pe), cabe = () => { if (pe.scrollWidth > pe.clientWidth + 0.5) return false; if (!folio) return true; const ant = folio.previousElementSibling; return !ant || folio.getBoundingClientRect().left - ant.getBoundingClientRect().right >= 12; };
      for (const e of saem) { if (cabe()) break; e.hidden = true; }
    });
  }
  // espaço que não quebra entre o nome da função e o argumento seguinte ("sen θ", "cos 210°", "sen² θ"): o texto não muda
  function grudaFuncoes(raiz) {
    const tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nos = []; let n; while ((n = tw.nextNode())) nos.push(n);
    // (também o espaço de milhar: "1 110°" não se parte em "1" e "110°")
    nos.forEach((no) => { if (no.parentElement.closest('.fm, .mao, svg, textarea')) return; const v = no.nodeValue.replace(/(^|[^A-Za-zÀ-ÿ])(sen|cos|tg)(²?) (?=[^\s=])/g, '$1$2$3\u00a0').replace(/(^|[^\d])(\d{1,3}) (?=\d{3}(?!\d))/g, '$1$2\u00a0'); if (v !== no.nodeValue) no.nodeValue = v; });
  }
  function grudaFracoes(raiz) {
    $$('.tx .fr, .apoio .fr, .forte .fr, .guarde .fr, .leit .fr', raiz).forEach((f) => {
      if (f.closest('.mao, .fm, .rz') || f.parentElement.classList.contains('nq')) return;
      const a = f.previousSibling, d = f.nextSibling, menos = a && a.nodeType === 3 && /−$/.test(a.nodeValue), pont = d && d.nodeType === 3 && /^[.,;:)]/.test(d.nodeValue);
      if (!menos && !pont) return;
      const junto = document.createElement('span'); junto.className = 'nq'; f.before(junto);
      if (menos) { a.nodeValue = a.nodeValue.slice(0, -1); junto.append('−'); }
      junto.append(f); if (pont) { junto.append(d.nodeValue[0]); d.nodeValue = d.nodeValue.slice(1); }
    });
  }

  function montaParada(tocar) {
    const b = B[E.n - 1], cd = $('.dir .corpo'), ce = $('.esq .corpo'), rE = $('.rolo', ce), rD = $('.rolo', cd);
    // o caderno é contínuo: se a página direita não dá conta (ou a esquerda fica com muita linha sobrando), a fórmula e a tabela
    // passam para baixo do texto, na página esquerda; com exemplo e espaço, a figura também
    const cabe = (el) => el && el.offsetHeight / PAUTA <= E.N - linhasDe(ce);
    // blocos da esquerda que pedem uma pauta vaga antes deles: o que vem depois do bloco da pergunta e o que vem depois de uma
    // pergunta de 2 linhas ou mais que encosta no fio (só os que ainda não têm)
    const priorE = () => { const fil = [...rE.children], pergPar = fil.find((e) => e.querySelector(':scope > .deixa > .perg')), lista = [];
      const sem = (e) => e && e.classList.contains('fio') && !(e.previousElementSibling && e.previousElementSibling.classList.contains('vago'));
      if (pergPar && sem(pergPar.nextElementSibling)) lista.push(pergPar.nextElementSibling);
      fil.forEach((e) => { if (sem(e) && !lista.includes(e) && encosta(e.previousElementSibling)) lista.push(e); });
      return lista; };
    // na cena dos notáveis os 16 rótulos pedem raio de 4 pautas (com 3, dois vizinhos caem na mesma pauta)
    const rMin = b.cena === 'notaveis' ? 120 : 90;
    const figMin = CicloPauta.medidas(rMin, false).linhas, pF = $('.dir .par[data-par="f"]'), pT = $('.dir .par[data-par="tb"]'), pFig = $('.dir .p-fig');
    const aperto = () => linhasDe(cd) - Math.round(pFig.offsetHeight / PAUTA) + (pFig.parentElement === rE ? 0 : figMin) > E.N;
    if ((aperto() || (pT && E.N - linhasDe(ce) >= 8)) && cabe(pF)) rE.appendChild(pF);
    if ((aperto() || E.N - linhasDe(ce) >= 8) && cabe(pT)) rE.appendChild(pT);
    const outrasD = () => linhasDe(cd) - Math.round(pFig.offsetHeight / PAUTA);
    if (b.exemplo && pFig.parentElement !== rE && !aperto() && E.N - linhasDe(ce) >= 10 && outrasD() >= 8) { if (cabe(pF)) rE.appendChild(pF); rE.appendChild(pFig); }
    if (b.exemplo && aperto() && E.N - linhasDe(ce) >= figMin) rE.appendChild(pFig);
    // a figura foi para a esquerda e levou a fórmula: se a direita tem lugar para a fórmula e a pauta vaga dela, a fórmula volta
    // para o alto da direita, junto do exemplo que a usa (e a figura, sozinha embaixo do texto, ganha raio e folga)
    if (pF && pF.parentElement === rE && pFig.parentElement === rE && E.N - linhasDe(cd) >= Math.round(pF.offsetHeight / PAUTA) + 1) rD.prepend(pF);
    if (pFig.parentElement === rE) pFig.classList.add('fio');
    // figura: o maior raio que cabe na largura e nas linhas que sobram
    const nota = $('.p-fig .nota'), cs = getComputedStyle(nota), larg = nota.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const cFig = pFig.closest('.corpo'), outrasDe = () => linhasDe(cFig) - Math.round(pFig.offsetHeight / PAUTA);
    // a figura leva uma pauta livre embaixo do círculo (folga): ele não pousa no fio do bloco de baixo nem no fio duplo da faixa.
    // Vale o maior raio que cabe com folga; sem linha para isso, o maior que cabe sem ela; se nada cabe (a página já rola), o menor,
    // sem folga, para não empurrar mais o fim da página para baixo da dobra. Sem folga, o fio do bloco de baixo para antes do círculo
    // (fica só na coluna das perguntas) e o eixo do seno termina no círculo.
    const cands = [[150, true], [120, true], [90, true], [150, false], [120, false], [90, false]].filter(([r]) => r >= rMin && CicloPauta.medidas(r, false).w <= larg + 4);
    // na esquerda, a figura respeita as pautas vagas que o texto pede (depois da pergunta e entre perguntas que encostam)
    const escolhe = () => { const o = outrasDe() + (cFig === ce ? priorE().length : 0); return cands.find(([r, f]) => o + CicloPauta.medidas(r, f).linhas <= E.N) || [rMin, false]; };
    let esc = escolhe();
    // a fórmula também quer uma pauta vaga embaixo (dois rótulos empilhados parecem título e subtítulo). Se a página da figura não
    // tem essa linha, a fórmula passa para a outra página quando lá ela cabe com a sua pauta vaga (e, na esquerda, com 2 linhas do aluno)
    if (pF && pF.parentElement === cFig.firstElementChild && pF.nextElementSibling && E.N - outrasDe() - CicloPauta.medidas(esc[0], esc[1]).linhas < 1) {
      const outro = cFig === cd ? rE : rD, lin = Math.round(pF.offsetHeight / PAUTA);
      if (E.N - linhasDe(outro.parentElement) >= lin + 1 + (outro === rE ? 2 : 0)) { if (outro === rE) rE.appendChild(pF); else rD.prepend(pF); esc = escolhe(); }
    }
    pFig.classList.toggle('com-folga', esc[1]);
    const leg = $('#leg');
    // na coluna estreita, a instrução da figura fica numa linha só (sobra a linha para a legenda e para "Tocar de novo")
    { const ins = $('.p-fig > .deixa > .apoio'); if (ins && ins.offsetHeight > PAUTA + 1) ins.textContent = 'Arraste o ponto P.'; }
    // a leitura da figura fica na altura do eixo: a linha do cosseno (ou a do ângulo) senta na mesma pauta do eixo horizontal.
    // "Tocar de novo" fica na coluna da legenda, sempre com uma pauta vaga entre ele e a última linha da legenda mais longa da cena
    // (nunca encostado nela; a pauta vaga também recebe o denominador quando a última linha tem fração). Para caber ao lado da
    // figura, a legenda sobe o que for preciso; se nem assim couber, o botão fica no canto da figura.
    const eixo = (esc[0] + 2 * PAUTA) / PAUTA, antes = Math.round(leg.offsetTop / PAUTA), figL = CicloPauta.medidas(esc[0], esc[1]).linhas, legMax = CicloPauta.linhasLegenda(b.cena);
    const teto = figL - legMax - 2 - antes; let posto = false;
    E.ciclo = CicloPauta.cria($('#fig'), { raio: esc[0], folga: esc[1], cena: b.cena, legenda: (ls) => {
      leg.innerHTML = ls.map((l) => `<p class="t ${l.c === 'ang' ? 'ang' : 'ft ' + l.c}">${glifos(l.h)}</p>`).join(''); $$('.fr', leg).forEach((f) => f.setAttribute('data-frac', ''));
      if (!posto) { posto = true; const ancora = Math.max(0, ls.findIndex((l) => l.c.includes('cor-cos'))); let m = Math.max(0, Math.min(eixo - antes - ancora - 1, eixo + 2 - antes - ls.length)); if (teto >= 0) m = Math.min(m, teto); leg.style.marginTop = m * PAUTA + 'px'; } } });
    if (tocar) E.ciclo.cena(b.cena);
    { const d = $('.p-fig > .deixa'), bt = $('#tocar'), linha = Math.round(leg.offsetTop / PAUTA) + legMax + 1;
      if (bt && teto >= 0 && linha < figL) { const w = document.createElement('div'); w.className = 'livre tocar-lin'; w.setAttribute('data-livre', ''); w.style.top = linha * PAUTA + 'px'; w.style.left = getComputedStyle(d).paddingLeft; w.appendChild(bt); d.appendChild(w); } }
    // ---- as pautas que sobram: primeiro conteúdo real, depois as linhas do aluno (no máximo 4), e o resto vira respiro entre os blocos.
    // Nenhuma coluna fica com mais de 5 pautas vazias seguidas.
    const X = D.licao_extra, qs = X.questoes;
    // o bloco que entra logo depois de uma resposta de uma linha ou da fórmula leva uma pauta vaga antes (o sublinhado da resposta não
    // encosta na linha de baixo, e dois rótulos não ficam empilhados como lista); se não couber com ela, o bloco não entra ali
    const pedeVago = (rolo) => { const u = rolo.lastElementChild; return !!(u && (u.dataset.par === 'f' || (u.dataset.par === 'r' && $('.resp.uma', u)))); };
    const poe = (rolo, html) => { const c = rolo.parentElement, n0 = rolo.children.length; rolo.insertAdjacentHTML('beforeend', (pedeVago(rolo) ? '<div class="vago"></div>' : '') + html); if (linhasDe(c) <= E.N) return true; while (rolo.children.length > n0) rolo.lastElementChild.remove(); return false; };
    const livre = (c) => E.N - linhasDe(c);
    // a fórmula nunca fica colada no bloco de baixo (dois rótulos empilhados parecem título e subtítulo): uma pauta vaga entre eles
    const respiroFormula = (c) => { const f = $('.par[data-par="f"]', c), prox = f && f.nextElementSibling; if (prox && !prox.classList.contains('vago') && livre(c) >= 1) prox.insertAdjacentHTML('beforebegin', '<div class="vago"></div>'); };
    const nivel = [['básico', qs.basico], ['intermediário', qs.intermediario], ['avançado', qs.avancado]].map(([nome, v]) => T('ft apoio', `<span class="nv" aria-hidden="true"><i style="width:${Math.max(12, Math.round(100 * v / qs.intermediario))}%"></i></span><b>${v}</b> ${nome}`)).join('');
    const naProva = par({ fio: true, cls: 'enche', deixa: rot('Na prova') + nivel, nota: T('ft tx', X.na_prova.texto) + T('ft apoio', X.na_prova.provas.join(', ')) });
    const lista = (v) => v.map((x) => T('ft tx viz', x.titulo)).join('');
    const antesDepois = par({ fio: true, cls: 'enche', deixa: rot('Antes') + T('ft apoio', 'deste capítulo'), nota: lista(X.antes) }) + par({ fio: true, cls: 'enche', deixa: rot('Depois') + T('ft apoio', 'deste capítulo'), nota: lista(X.depois) });
    const prox = B[E.n];
    const aSeguir = prox && par({ fio: true, cls: 'segue-par', deixa: rot('A seguir'), nota: `<a class="cheio" href="?p=${E.n + 1}" data-ir="${E.n + 1}">${T('forte', `<span class="pn">${E.n + 1}</span>${prox.titulo}`)}${T('ft apoio', prox.pergunta)}</a>` });
    // a pauta vaga embaixo da fórmula da direita vem antes do conteúdo que só enche a página ("Na prova", "A seguir")
    respiroFormula(cd);
    let temNaProva = poe(rD, naProva);
    // parada com "Cuidado" na faixa: o "A seguir" entra no corpo (nas outras ele já está na faixa)
    if (b.cuidado && aSeguir) poe(rD, aSeguir);
    let temAD = false;
    // esquerda: com folga para os dois, um bloco de conteúdo antes das linhas do aluno
    if (livre(ce) >= 7) { if (!temNaProva) temNaProva = poe(rE, naProva); else temAD = poe(rE, antesDepois); }
    respiroFormula(ce);
    // antes das linhas do aluno, as pautas vagas da esquerda, nesta ordem (sem elas, o fio do bloco de baixo cai na linha de base da
    // pergunta e parece sublinhado, e a coluna vira um bloco corrido):
    // 1) depois do bloco da pergunta. Quando a pergunta enche o bloco dela e colaria na deixa de baixo, a pauta vaga entra mesmo sem
    //    linha sobrando, na janela baixa ou se a página já rola: a página rola de pauta em pauta, como as paradas longas da janela
    //    baixa (a pergunta nunca emenda). Em 1440 e 1280 a pergunta sempre tem a linha dela sem rolar;
    // 2) antes do quadro da fórmula, quando a última linha do bloco de cima tem fração de frase (o denominador desceria sobre o
    //    quadro): com linha sobrando ou se a página já rola; sem nada disso, o quadro começa abaixo do denominador (.sob-frac);
    // 3) entre perguntas de 2 linhas ou mais que encostam no fio do bloco de baixo, com linha sobrando (as que sobrarem sem pauta
    //    vaga ficam com a versão curta da deixa, numa linha só: encurta()).
    { const vagoAntes = (e) => e.insertAdjacentHTML('beforebegin', '<div class="vago"></div>'), rola = (c) => linhasDe(c) > E.N;
      const lista = priorE(), pergPar = [...rE.children].find((e) => e.querySelector(':scope > .deixa > .perg'));
      const aposPerg = pergPar && lista[0] === pergPar.nextElementSibling ? lista.shift() : null;
      if (aposPerg && (livre(ce) >= 1 || (encosta(pergPar) && deixaTexto(aposPerg) && (E.FX === 3 || rola(ce))))) vagoAntes(aposPerg);
      const fq = $('.par[data-par="f"]', rE);
      if (fq && !temVago(fq) && pendura(fq.previousElementSibling) && (livre(ce) >= 1 || rola(ce))) vagoAntes(fq);
      for (const e of lista) { if (livre(ce) < 1) break; if (!temVago(e)) vagoAntes(e); } }
    // a fórmula no pé do texto também ganha a sua pauta vaga antes das linhas do aluno
    if (pF && rE.lastElementChild === pF && livre(ce) >= 3) rE.insertAdjacentHTML('beforeend', '<div class="vago"></div>');
    if (livre(ce) >= 2) {
      const notas = guarda.le('notas.' + b.id), n = Math.min(4, livre(ce));
      rE.insertAdjacentHTML('beforeend', par({ fio: true, cls: 'suas', deixa: rot(IC.lapis + 'Suas anotações') + (n >= 3 ? T('ft apoio', 'Ficam salvas neste caderno.') : ''), nota: `<textarea class="campo" id="notas" data-livre rows="${n}" style="--lin:${n}" aria-label="Suas anotações" placeholder="Anote aqui o que você quer lembrar desta parada.">${texto(notas)}</textarea>` }));
    }
    // direita: se ainda sobram 4 pautas, "Antes" e "Depois" do capítulo (quando não foram para a esquerda)
    if (!temAD && livre(cd) >= 4) temAD = poe(rD, antesDepois);
    if (!temNaProva && livre(ce) >= 4) temNaProva = poe(rE, naProva);
    respiroFormula(cd); respira(ce); respira(cd);
    // as deixas que ainda colam na deixa de baixo, sem pauta vaga entre elas, ficam com a versão curta (numa linha só); se um bloco
    // encolher com isso, a pauta que sobra vira respiro
    if (encurta(ce)) respira(ce); if (encurta(cd)) respira(cd);
    // figura sem folga e bloco com fio logo embaixo: o fio desse bloco fica só na coluna das perguntas (não passa embaixo do círculo)
    const sob = pFig.nextElementSibling; if (!esc[1] && sob && sob.classList.contains('fio')) sob.classList.add('sob-fig');
  }
  const temVago = (e) => !!(e.previousElementSibling && e.previousElementSibling.classList.contains('vago'));
  // a deixa do bloco começa por texto (pergunta ou palavra-chave), e não por rótulo ("Fórmula", "Resposta", "Na prova") nem pelo
  // número do passo do exemplo: só nesses casos duas deixas seguidas parecem um bloco corrido
  function deixaTexto(e) {
    if (!e || !e.classList.contains('par')) return false;
    const f = [...e.firstElementChild.children].find((x) => x.offsetHeight > 0 && !x.classList.contains('tocar-lin'));
    return !!f && (f.classList.contains('chave') || f.classList.contains('perg'));
  }
  // a última linha do bloco tem fração de frase cujo denominador desce até o fio do bloco de baixo (soVisivel: e está à vista,
  // não embaixo de uma tira). Sem soVisivel, vale para o arranjo (que não muda de um passo para outro)
  function pendura(a, soVisivel) {
    if (!a || !a.classList.contains('par')) return false;
    const ts = $$('.nota .t', a).filter((t) => t.offsetHeight > 0 && !(soVisivel && t.closest('.bl.coberta'))); const u = ts[ts.length - 1]; if (!u) return false;
    const fim = a.getBoundingClientRect().bottom;
    return $$('.fr', u).some((f) => !f.closest('.fm, .mao, .tab') && f.children[1].getBoundingClientRect().bottom > fim - 2);
  }
  // deixa que enche o bloco e cola na deixa de texto do bloco de baixo (sem pauta vaga): a versão curta das primeiras palavras, a
  // mais longa que já não encosta; numa lista de termos em negrito, saem os últimos termos (fica pelo menos um)
  function encurta(c) {
    let mudou = false;
    for (const a of [...$('.rolo', c).children]) {
      const prox = a.nextElementSibling; if (!a.classList.contains('par') || !a.dataset.par || !prox || !prox.classList.contains('par') || !prox.classList.contains('fio') || !deixaTexto(prox)) continue;
      for (let volta = 0; volta < 6 && encosta(a); volta++) {
        const d = a.firstElementChild, ch = $$(':scope > .chave', d), curtas = ch.length === 1 && ch[0].dataset.curtas ? JSON.parse(ch[0].dataset.curtas) : null;
        if (curtas && curtas.length) { ch[0].textContent = curtas.shift(); ch[0].dataset.curtas = JSON.stringify(curtas); }
        else if (ch.length > 1 && !d.querySelector('.perg, .rot')) ch[ch.length - 1].remove();
        else break;
        mudou = true;
        if (d.getAttribute('aria-label')) d.setAttribute('aria-label', d.getAttribute('aria-label').replace(/: .*$/, ': ') + d.textContent.trim());
      }
    }
    if (mudou) grudaFuncoes($('.rolo', c));
    return mudou;
  }
  // bloco logo embaixo de uma linha com fração de frase à vista: a tira (ou o quadro da fórmula) dele começa abaixo do denominador
  function marcaSobFrac() { $$('.rolo > .par').forEach((p) => p.classList.toggle('sob-frac', pendura(p.previousElementSibling, true))); }
  // as pautas que ainda sobram viram uma linha em branco antes de cada bloco (de cima para baixo): o vazio se espalha, não se junta no pé
  // A figura com folga já tem a sua pauta livre embaixo: o bloco seguinte é o último a ganhar outra (a fórmula, nunca: a linha livre fica
  // embaixo dela, longe da faixa). Figura sem folga: o bloco seguinte é o primeiro.
  // Depois, os blocos que vêm logo embaixo de uma pergunta de 2 linhas ou mais que encosta no fio; depois, de cima para baixo.
  function respira(c) {
    const rolo = $('.rolo', c); let sobra = E.N - linhasDe(c); if (sobra <= 0) return;
    const fig = (e) => e.previousElementSibling && e.previousElementSibling.classList.contains('p-fig');
    const folga = (e) => fig(e) && e.previousElementSibling.classList.contains('com-folga');
    const lista = [...rolo.children].filter((e, i) => i > 0 && e.classList.contains('fio') && !(e.previousElementSibling && e.previousElementSibling.classList.contains('vago')) && !(folga(e) && e.dataset.par === 'f'));
    // (também o bloco cuja última linha tem fração de frase: o denominador desce até a linha do fio de baixo; ver pendura())
    // (a resposta do exemplo vem antes dos outros: o último passo não emenda nela)
    const peso = (e) => (folga(e) ? -1 : fig(e) ? 2 : encosta(e.previousElementSibling) || pendura(e.previousElementSibling) ? (e.dataset.par === 'r' ? 1.5 : 1) : 0);
    lista.sort((a, b) => peso(b) - peso(a));
    // a pauta vaga não entra onde deixaria uma coluna com mais de 5 pautas vazias seguidas (ex.: embaixo da legenda da figura)
    for (const p of lista) { if (sobra <= 0) break; if (vazioFim(p.previousElementSibling, 0) + 1 > 5 || vazioFim(p.previousElementSibling, 1) + 1 > 5) continue; p.insertAdjacentHTML('beforebegin', '<div class="vago"></div>'); sobra--; }
  }
  // pautas vazias no pé de um bloco, numa coluna (0: perguntas, 1: anotações), contando as linhas vagas logo acima dele
  function vazioFim(el, col) {
    if (!el) return 0;
    if (el.classList.contains('vago')) return 1 + vazioFim(el.previousElementSibling, col);
    if (!el.classList.contains('par')) return 0;
    const c = el.children[col]; if (!c) return 0;
    const circ = col === 1 && el.classList.contains('p-fig') && $('.c-circ', el);
    const partes = circ ? [circ] : $$(':scope > *', c).filter((e) => e.offsetHeight > 0 && !e.hidden);
    const fim = el.getBoundingClientRect().bottom;
    if (!partes.length) return Math.round(el.offsetHeight / PAUTA) + vazioFim(el.previousElementSibling, col);
    return Math.max(0, Math.round((fim - Math.max(...partes.map((e) => e.getBoundingClientRect().bottom))) / PAUTA));
  }
  // a coluna das perguntas do bloco encosta no fio do bloco de baixo: 2 linhas ou mais, e a última na última pauta do bloco
  // (só blocos de conteúdo: "Antes", "Depois" e "Na prova" começam por um rótulo, que já separa)
  function encosta(a) {
    if (!a || !a.classList.contains('par') || a.classList.contains('enche')) return false;
    const d = a.firstElementChild, f = [...d.children].filter((e) => !e.classList.contains('tocar-lin') && e.offsetHeight > 0); if (!f.length) return false;
    const ra = a.getBoundingClientRect(), r1 = f[0].getBoundingClientRect(), r2 = f[f.length - 1].getBoundingClientRect();
    return r2.bottom - r1.top >= 2 * PAUTA - 2 && r2.bottom > ra.bottom - 15;
  }
  // tópico: as linhas em branco entre os pontos saem só da página que não cabe (a outra continua com o respiro dela)
  function montaTopico() { $$('.corpo').forEach((c) => { c.classList.remove('junto'); if (linhasDe(c) > E.N) c.classList.add('junto'); }); }
  // mapa: cada coluna se ajusta sozinha. A coluna das perguntas que não cabe perde as linhas em branco dela (e, se ainda faltar, o
  // bloco opcional); o caminho das paradas que não cabe com o respiro de uma pauta entre todas as paradas fica todo junto (o mesmo
  // ritmo, sem respiro, de cima a baixo; nunca respiro numas paradas e não noutras). A coluna ao lado não perde nada por causa da outra.
  function montaMapa() {
    $$('.corpo').forEach((c) => {
      c.classList.remove('junto-d', 'junto-n'); $$('.cam.solto', c).forEach((e) => e.classList.remove('solto')); $$('.opcional', c).forEach((o) => { o.hidden = false; });
      const par = $('.par', c); if (!par) return;
      const d = par.firstElementChild, n = par.lastElementChild, alt = (col) => Math.round([...col.children].filter((e) => !e.hidden).reduce((a, e) => a + e.offsetHeight, 0) / PAUTA);
      if (alt(d) > E.N) c.classList.add('junto-d');
      if (alt(d) > E.N) $$('.opcional', c).forEach((o) => { o.hidden = true; });
      if (alt(n) > E.N) c.classList.add('junto-n');
    });
  }

  // ---------- ações ----------
  function proximoPasso() {
    if (E.tela !== 'parada' || E.lembrar) return;
    const ids = blocosDe(B[E.n - 1]), prox = ids.find((id) => !E.abertos.has(id));
    if (!prox) { marcar('ok'); return; }
    if (!E.palpiteFeito) { const c = $('#palpite'); if (c) guarda.poe('palpite.' + B[E.n - 1].id, c.value.trim()); E.palpiteFeito = true; }
    E.abertos.add(prox); if (prox === 'cu' || ids.indexOf(prox) === ids.length - 1) { ids.forEach((id) => E.abertos.add(id)); }
    desenha(false); revela(prox);
  }
  function passoAtras() { if (E.tela !== 'parada' || E.lembrar) return; const ids = blocosDe(B[E.n - 1]).filter((id) => E.abertos.has(id)); if (!ids.length) return; E.abertos.delete(ids[ids.length - 1]); E.guarde = false; desenha(false); }
  function revela(id) { const bl = $(`.bl[data-b="${id}"]`); if (!bl) return; bl.classList.add('abre'); const c = bl.closest('.corpo'); if (c) { const r = bl.getBoundingClientRect(), rc = c.getBoundingClientRect(); if (r.bottom > rc.bottom - 10) c.scrollBy({ top: Math.ceil((r.bottom - rc.bottom + 10) / PAUTA) * PAUTA, behavior: calmo() ? 'auto' : 'smooth' }); } }
  function alterna(id) {
    if (E.abertos.has(id)) { if (!E.lembrar) return; E.abertos.delete(id); desenha(false); }
    else { if (E.tela === 'parada' && !E.palpiteFeito) { const c = $('#palpite'); if (c) guarda.poe('palpite.' + B[E.n - 1].id, c.value.trim()); E.palpiteFeito = true; } E.abertos.add(id); desenha(false); revela(id); }
  }
  function compara() { const c = $('#resumo'); if (c) guarda.poe('resumo.' + B[E.n - 1].id, c.value); E.guarde = !E.guarde; desenha(false); if (E.guarde) { const g = $('.bl.g'); g && g.classList.add('abre'); } else { const r = $('#resumo'); r && r.focus(); } }
  function marcar(m) { E.marcas[E.n] = m; if (E.n < TOTAL) abre('parada', { n: E.n + 1 }); else abre('mapa'); }
  function tema(escuro) { if (escuro) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme'); $('#bt-tema').textContent = escuro ? 'Dia' : 'Noite'; guarda.poe('tema', escuro ? 'escuro' : 'claro'); }

  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-ir], [data-tela], [data-parado], #voltar');
    if (a) { ev.preventDefault(); if (a.dataset.ir) abre('parada', { n: +a.dataset.ir }); else if (a.dataset.tela) abre(a.dataset.tela); $('#sumario').hidden = true; return; }
    const t = ev.target.closest('button, .deixa'); if (!t) { if (!ev.target.closest('#sumario')) $('#sumario').hidden = true; return; }
    if (t.classList.contains('tira')) { if (t.parentElement.dataset.b === 'g') return compara(); return alterna(t.parentElement.dataset.b); }
    if (t.classList.contains('deixa')) { const p = t.parentElement; if (p.classList.contains('tem-tira') && p.dataset.par) alterna(p.dataset.par); return; }
    switch (t.id) {
      case 'continuar': proximoPasso(); break;
      case 'inteira': case 'mostrar': E.lembrar = false; idsAtuais().forEach((id) => E.abertos.add(id)); E.palpiteFeito = true; E.guarde = true; desenha(false); break;
      case 'refazer': abre('parada', { n: E.n }); break;
      case 'esconder': if (E.lembrar) { E.lembrar = false; idsAtuais().forEach((id) => E.abertos.add(id)); E.guarde = true; } else { E.lembrar = true; E.abertos = new Set(); E.palpiteFeito = true; E.guarde = false; } desenha(false); break;
      case 'comparar': compara(); break;
      case 'entendi': marcar('ok'); break;
      case 'ainda': marcar('dep'); break;
      case 'tocar': E.ciclo && E.ciclo.cena(B[E.n - 1].cena); break;
      case 'lido': E.lido = !E.lido; desenha(false); break;
      case 'rever': E.rever = !E.rever; desenha(false); break;
      case 'bt-tema': tema(document.documentElement.dataset.theme !== 'dark'); break;
      case 'bt-sumario': { const s = $('#sumario'); s.hidden = !s.hidden; t.setAttribute('aria-expanded', String(!s.hidden)); break; }
      default: if (!ev.target.closest('#sumario')) $('#sumario').hidden = true;
    }
  });
  document.addEventListener('input', (ev) => {
    const c = ev.target; if (!c.classList || !c.classList.contains('campo')) return;
    const b = E.tela === 'parada' ? B[E.n - 1].id : TOP.id;
    if (c.id === 'palpite') guarda.poe('palpite.' + b, c.value); if (c.id === 'resumo') { guarda.poe('resumo.' + b, c.value); ajustaResumo(true); } if (c.id === 'notas') guarda.poe('notas.' + b, c.value);
  });
  document.addEventListener('keydown', (ev) => {
    const emCampo = /^(INPUT|TEXTAREA)$/.test(ev.target.tagName);
    if (ev.key === 'Escape') { $('#sumario').hidden = true; if (emCampo) ev.target.blur(); return; }
    if (emCampo || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('deixa')) { ev.preventDefault(); const pr = ev.target.parentElement; if (pr.classList.contains('tem-tira') && pr.dataset.par) { const id = pr.dataset.par; alterna(id); const d = $(`.par[data-par="${id}"] .deixa`); d && d.focus({ preventScroll: true }); } return; }
    if (ev.key === '/') { ev.preventDefault(); $('#busca').focus(); return; }
    if (E.tela !== 'parada') return;
    if (ev.key === 'ArrowRight' || (ev.key === 'Enter' && !ev.target.closest('button, a'))) { ev.preventDefault(); proximoPasso(); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); passoAtras(); }
    else if (ev.key === 'PageDown' && E.n < TOTAL) { ev.preventDefault(); abre('parada', { n: E.n + 1 }); }
    else if (ev.key === 'PageUp' && E.n > 1) { ev.preventDefault(); abre('parada', { n: E.n - 1 }); }
    else if (ev.key.toLowerCase() === 'm') abre('mapa');
  });
  let espera = 0; window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => desenha(false), 80); });

  // ---------- sumário (no protótipo: os dois tópicos que existem) ----------
  $('#sumario').innerHTML = `<h2>Sumário do livro</h2>
    <button type="button" data-tela="topico"><span class="n">${TOP.id}</span><b>${TOP.titulo}</b><small>${TOP.capitulo} · resumo do tópico</small></button>
    <button type="button" data-tela="mapa"><span class="n">${L.id}</span><b>${L.titulo}</b><small>${L.capitulo} · lição completa, em passos</small></button>`;

  // ---------- início ----------
  $('#bt-tema').textContent = document.documentElement.dataset.theme === 'dark' ? 'Dia' : 'Noite';
  const t = q.get('t'), p = +q.get('p');
  const inicia = () => {
    if (p >= 1 && p <= TOTAL) abre('parada', { n: p, tudo: q.get('passo') === 'tudo' });
    else if (t === 'mapa') abre('mapa');
    else if (t === 'abre') abre('parada', { n: 1 });
    else if (t === 'licao') abre('parada', { n: 5, tudo: true });
    else if (t === 'exemplo') abre('parada', { n: 8, tudo: true });
    else abre('topico');
    if (q.get('lembrar') === '1') { $('#esconder') && $('#esconder').click(); }
  };
  const FONTES = [["400 17px 'Familjen Grotesk'", 'a'], ["italic 400 17px 'Familjen Grotesk'", 'a'], ["700 17px 'Familjen Grotesk'", 'a'], ["700 20px 'Inter Tight'", 'a'], ["700 20px 'Inter Tight Grego'", 'πθ'], ["700 27px 'Dancing Script'", 'a'], ["500 28px 'Caveat'", 'a'], ["400 28px 'Kalam'", 'Lπ']];
  const carrega = document.fonts && document.fonts.load ? Promise.all(FONTES.map(([f, t]) => document.fonts.load(f, t).catch(() => null))) : Promise.resolve();
  carrega.then(inicia, inicia);
})();
