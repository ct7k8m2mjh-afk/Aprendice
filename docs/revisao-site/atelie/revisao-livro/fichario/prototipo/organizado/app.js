(function () {
  const GL = {
    'θ': '<svg class="gl" viewBox="0 0 11 17" role="img" aria-label="teta"><path d="M5.9 1.3C3.2 1.3 1.5 4.9 1.5 8.8c0 3.8 1.4 6.8 3.7 6.8 2.8 0 4.6-3.8 4.6-7.7 0-3.8-1.3-6.6-3.9-6.6ZM1.9 8.9l7.6-.9"/></svg>',
    'Δ': '<svg class="gl" viewBox="0 0 14 17" role="img" aria-label="delta"><path d="M7 2.4 1.7 15.4h10.8Z"/></svg>',
    'π': '<svg class="gl" viewBox="0 0 15 17" role="img" aria-label="pi"><path d="M1.5 6.6C2.8 5 4 4.7 5.8 4.7h7.7M5.7 5c.1 4-.4 7.6-2.1 10.2M10.6 5c-.4 4.2-.4 7.8.7 9.5.5.7 1.3.6 2-.1"/></svg>',
    '≈': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="aproximadamente"><path d="M1.5 8.6c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6M1.5 13c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6"/></svg>',
    'α': '<svg class="gl" viewBox="0 0 16 17" role="img" aria-label="alfa"><path d="M14 4.2C12.6 9 10.2 14.4 6.2 14.4 3.7 14.4 2 12.5 2 9.8 2 7 4 4.8 6.6 4.8c4.2 0 4.2 8.8 7.6 9.4"/></svg>',
    '≠': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="diferente de"><path d="M1.8 8h9.4M1.8 12.4h9.4M9.6 4.2 3.8 16"/></svg>',
  };
  const greg = (h) => h.replace(/[θαΔπ≈](?![^<]*>)/g, (c) => GL[c]);
  const $ = (s, r = document) => r.querySelector(s); let refaz = null, aqui = new URLSearchParams(location.search).get('t') || 'mapa';
  function mostra(tela) {
  aqui = tela; const esc = document.documentElement.dataset.theme === 'dark';
  const SETA = '<svg viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5"/></svg>', SEP = '<svg class="sep" viewBox="0 0 7 12"><path d="M1 1l5 5-5 5"/></svg>';
  const num = /^p\d+$/.test(tela) ? +tela.slice(1) - 1 : -1, T = window.TOPICOS[tela], A = window.AULAS;
  $('#topo').innerHTML = `<nav class="trilha"><a class="volta" href="#"><svg viewBox="0 0 7 12"><path d="M6 1L1 6l5 5"/></svg>Revisão</a>${SEP}<a class="nome" href="#">Matemática</a>${SEP}<span class="fim">${T ? T.titulo : 'Ciclo trigonométrico e arcos'}</span></nav>
    <div class="busca"><svg viewBox="0 0 17 17"><circle cx="7" cy="7" r="5"/><path d="M11 11l4 4"/></svg><input type="search" aria-label="Buscar no livro" placeholder="Buscar: radiano, logaritmo, sen 150°"><kbd>/</kbd></div>
    <div class="ferr">${num < 0 ? '<button class="bt">A matéria inteira</button>' : ''}<button class="bt">Sumário do livro</button><button class="bt bt-vesp">Véspera <b>1</b></button><button class="bt bt-tema">${esc ? 'Dia' : 'Noite'}</button></div>`;
  // cada linha da tabela tem uma pauta; com fração, duas
  const cel = (x) => (/^[+−]$/.test(x) ? `<td class="sinal">${x}</td>` : `<td>${greg(x)}</td>`);
  const tab = (t) => `<table class="${t.sem1 ? 'sem1' : ''}">${t.cab.length ? `<thead><tr>${t.cab.map((x) => `<th>${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${t.lin.map((l) => `<tr class="${l.some((x) => x.includes('class="fr"')) ? 'alta' : ''}">${l.map((x, i) => (i || t.sem1 ? cel(x) : `<th>${x}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;
  const minus = (s) => (/^[A-ZÀ-Ú](?![A-ZÀ-Ú])/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  function aula(a, prox) {
    const r = a.regra, cls = r.tabela ? 'quadro' + (r.tabela.larga ? ' larga' : '') + (r.txtTab ? ' txt' : '') : r.conta ? 'mao' + (r.alta ? ' alta' : '') : '';
    const esq = `<h1>${a.titulo}</h1><div class="ideia">${a.ideia.map((x) => `<p>${x}</p>`).join('')}</div><div class="regra ${cls}">${r.conta ? `<div class="g">${greg(r.conta)}</div>` : ''}${r.txt ? `<div class="t">${r.txt}</div>` : ''}${r.tabela ? tab(r.tabela) : ''}${r.nota ? `<div class="n">${r.nota}</div>` : ''}</div><div class="figura" id="fig"></div>`;
    const dir = (a.porque ? `<section class="sec"><h2>${a.porque[0]}</h2>${a.porque[1].map((x) => `<p>${x}</p>`).join('')}${a.porque[2] ? `<div class="tab"><div class="conta linha-conta">${a.porque[2]}</div></div>` : ''}</section>` : '')
      + (a.tabela ? `<section class="sec">${a.tabela.tit ? `<h2>${a.tabela.tit}</h2>` : ''}<div class="tab ${a.tabela.txt ? 'txt' : ''}">${tab(a.tabela)}</div></section>` : '')
      + `<section class="sec"><h2>Exemplo</h2><div class="ex"><div class="q">${a.exemplo[0]}</div><ol>${a.exemplo[1].map((p, i) => `<li><i>${i + 1}</i><span>${p[0]}</span><div class="conta">${greg(p[1])}</div></li>`).join('')}</ol></div></section>`
      + (a.mais || []).map((m) => `<section class="sec"><h2>${m[0]}</h2><p>${m[1]}</p></section>`).join('')
      + `<div class="cuid"><b>Cuidado:</b> ${minus(a.cuidado)}</div>`
      + `<div class="pe"><button class="bt-ir">${prox}${SETA}</button><button class="bt-2">Levar para a véspera</button></div>`;
    return [esq, dir, a.fig];
  }
  function mapa() {
    const vez = 4;
    const esq = `<h1>Ciclo trigonométrico e arcos</h1><p>Aqui você aprende a achar o seno e o cosseno de qualquer ângulo.</p>`
      + window.GRUPOS.map(([g, it]) => `<div class="grupo"><h2>${g}</h2>${it.map((i) => `<a href="?t=p${i + 1}" class="${i < vez ? 'ok' : i === vez ? 'vez' : ''}"><i>${i + 1}</i>${A[i].titulo}</a>`).join('')}</div>`).join('');
    const dir = `<div class="figura topo0" id="fig"></div><section class="sec"><h2>Antes, você precisa saber</h2><div class="duas">` + ['Razões trigonométricas', 'Teorema de Pitágoras', 'Circunferência e círculo', 'Frações e decimais', 'Potências e radicais', 'Equação do 1.º grau'].map((x) => `<a class="lk" href="#">${x}</a>`).join('')
      + `</div></section><div class="pe"><button class="bt-ir">Continuar na parada ${vez + 1}${SETA}</button><button class="bt-2">Errei uma questão: o que rever?</button></div>`;
    return [esq, dir, { ang: 60, proj: 1, tri: 1, rotAng: 'θ', um: 1 }];
  }
  const [E, Dd, fig] = tela === 'mapa' ? mapa() : T ? aula(T, T.prox) : aula(A[num], num < A.length - 1 ? 'Continuar' : 'Confira o que aprendeu');
  function monta() {
    const mesa = $('#mesa'), W = mesa.clientWidth, H = mesa.clientHeight, wDisp = W - 32 - 62, hDisp = H - 28 - 30;
    const k = Math.min(1.25, wDisp / 2 / 668, hDisp / 692), Wf = Math.floor(wDisp / 2 / k), Hf = Math.floor(hDisp / k);
    const ys = [100, Hf / 2, Hf - 100], abas = T ? Array.from({ length: T.abas }, (_, i) => [i + 1, i + 1 === T.aba]) : [['Mapa', num < 0, 'txt'], 0, ...A.map((a, i) => [i + 1, i === num, i < 4 ? 'ok' : '']), 0, ['Confira', false, 'txt'], ['Véspera', false, 'txt']];
    mesa.innerHTML = `<div class="fich ${Hf < 725 ? 'baixa' : ''}" style="--Wf:${Wf}px;--H:${Hf}px;width:${2 * Wf + 1}px;height:${Hf}px;zoom:${k}"><div class="capa"></div><section class="folha esq">${E}</section><i class="fio"></i><section class="folha dir">${Dd}</section>
      <svg class="argolas" viewBox="0 0 72 ${Hf}" aria-hidden="true">${ys.map((y) => `<circle class="ag-furo" cx="12" cy="${y}" r="8.5"/><circle class="ag-furo" cx="60" cy="${y}" r="8.5"/><path class="ag-c c4" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c2" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c3" d="M13 ${y + 3}Q36 ${y - 16.6} 59 ${y + 3}"/><path class="ag-c c1" d="M18 ${y - 4.2}Q36 ${y - 19.6} 54 ${y - 4.2}"/>`).join('')}</svg>
      <nav class="divs a3">${abas.map((x) => (x ? `<button class="div ${x[2] || ''}" ${x[1] ? 'aria-current="true"' : ''}><span>${x[0]}</span></button>` : '<i class="div-sep"></i>')).join('')}</nav></div>`;
    // passo com três linhas de texto ocupa três pautas; o resto, duas
    document.querySelectorAll('.ex li').forEach((l) => { if (l.children[1].offsetHeight > 60) l.style.height = '90px'; });
    // a figura ocupa um número inteiro de pautas e fica junto do texto que ela explica
    const fe = $('#fig'), fo = fe.closest('.folha'), resto = [...fo.children].filter((e) => e !== fe && fe.compareDocumentPosition(e) & 4).reduce((a, e) => a + e.offsetHeight + (e.classList.contains('sec') ? 30 : 0), 0);
    const livre = fo.clientHeight - fe.offsetTop - resto - 10, alt = Math.min(tela === 'mapa' ? 480 : window.ALTURA(fig), Math.floor(livre / 30) * 30);
    fe.style.height = alt + 'px'; fe.innerHTML = window.figura(fig, fe.clientWidth, alt);
    // conferência: o que passa da folha, o que sai da pauta
    const passa = []; for (const f of document.querySelectorAll('.folha')) { if (f.scrollHeight > f.clientHeight + 1) passa.push(f.className + ' +' + (f.scrollHeight - f.clientHeight)); if (f.scrollWidth > f.clientWidth + 1) passa.push(f.className + ' larg +' + (f.scrollWidth - f.clientWidth)); }
    document.querySelectorAll('.conta,.regra .g,.regra .t,.regra .n,h1,td').forEach((e) => { const m = e.closest('.ex,.tab,.regra,.folha').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); if (b.right > m.right - 4) passa.push('vaza: ' + e.textContent.slice(0, 40) + ' ' + Math.round(b.right - m.right)); });
    const topo = (e, f) => (e.getBoundingClientRect().top - f.getBoundingClientRect().top) / k;
    for (const f of document.querySelectorAll('.folha')) for (const [s, al] of [['p,h2,.cuid,.duas a,.grupo a,.figura', 2], [Hf < 725 ? '.ex li' : '.ex li,.tab tr,.regra.quadro tr', 27]]) for (const e of f.querySelectorAll(s)) { const d = ((topo(e, f) - al) % 30 + 30) % 30; if (d > 1.2 && d < 28.8) passa.push('fora da pauta: ' + (e.textContent || e.className).slice(0, 24) + ' ' + d.toFixed(1)); }
    window.PASSA = { k: +k.toFixed(3), fig: alt, passa };
  }
  refaz = monta; monta();
  }
  // o exemplo que se mexe: as folhas prontas abrem; o que não faz parte dele avisa
  let tm = 0; const avisa = (t) => { let e = $('.torrada'); if (!e) { e = document.createElement('div'); e.className = 'torrada'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2200); };
  const PRONTOS = { 'Frações e decimais': 'topico', 'Teorema de Pitágoras': 'pitagoras' }, total = window.AULAS.length;
  document.addEventListener('click', (ev) => { const b = ev.target.closest('a,button'); if (!b) return; ev.preventDefault(); const n = /^p\d+$/.test(aqui) ? +aqui.slice(1) : 0, x = b.textContent.trim();
    if (b.matches('.grupo a')) return mostra(b.getAttribute('href').slice(3));
    if (b.matches('.lk') && PRONTOS[x]) return mostra(PRONTOS[x]);
    if (b.matches('.volta')) return mostra('mapa');
    if (b.matches('.bt-tema')) { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; return mostra(aqui); }
    if (b.matches('.div') && !window.TOPICOS[aqui]) { if (x === 'Mapa') return mostra('mapa'); if (/^\d+$/.test(x)) return mostra('p' + x); }
    if (b.matches('.bt-ir') && !window.TOPICOS[aqui]) { if (aqui === 'mapa') return mostra('p5'); if (n && n < total) return mostra('p' + (n + 1)); }
    if (b.matches('.pe .bt-2') && aqui !== 'mapa') { b.textContent = b.textContent.startsWith('Levar') ? 'Está na véspera' : 'Levar para a véspera'; return; }
    avisa('Esta parte não faz parte deste exemplo.'); });
  document.addEventListener('keydown', (e) => { const n = aqui === 'mapa' ? 0 : /^p\d+$/.test(aqui) ? +aqui.slice(1) : -1; if (n < 0 || e.target.matches('input')) return; if (e.key === 'ArrowRight' && n < total) mostra('p' + (n + 1)); if (e.key === 'ArrowLeft' && n > 0) mostra(n === 1 ? 'mapa' : 'p' + (n - 1)); });
  // as medidas só valem com as letras do site já carregadas
  Promise.all([...document.fonts].map((f) => f.load())).then(() => mostra(aqui)); addEventListener('resize', () => refaz && refaz());
})();
