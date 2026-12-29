
  /* ===== rodada 38: correções de programação e de toque. O visual em repouso não muda. Cada trecho leva o número da correção (S1 a S15). ===== */
  /* S1: a sigla escrita junto ("pucsp", "pucrio", "pucminas") também é uma palavra da prova */
  const colado38 = (t) => pedacos(t).join('');
  const siglaJunta38 = (sigla) => (pedacos(sigla).length > 1 ? [colado38(sigla)] : []);
  /* S1: os nomes que são a própria prova: a sigla e a sigla com o estado por extenso ("PUC-SP" = "PUC São Paulo") */
  const nomesIguais38 = (sigla, uf, estado) => { const ps = pedacos(sigla), n = [ps.join('')];
    if (uf && ps.length > 1 && ps[ps.length - 1] === uf.toLowerCase()) n.push(ps.slice(0, -1).join('') + colado38(estado)); return n; };
  /* S2: um pedaço de 4 dígitos que é ano da prova filtra por ele; "dia", "fase" e o número da fase não derrubam a busca */
  const ENFEITE38 = /^(dias?|fases?|\d{1,2}[ao]?)$/;
  const ehAno38 = (t) => /^\d{4}$/.test(t);
  const casa38 = (o, ts) => { let achou = false;
    for (const t of ts) { if (o.palavras.some((p) => p.startsWith(t)) || (ehAno38(t) && o.anos.includes(t))) { achou = true; continue; } if (!ENFEITE38.test(t)) return false; }
    return achou; };
  const anoDaBusca38 = (o, ts) => ts.find((t) => ehAno38(t) && o.anos.includes(t)) || '';
  /* S1: o que foi digitado, junto, sem o ano e sem "dia"/"fase", para comparar com o nome da prova */
  const buscaJunta38 = (ts) => ts.filter((t) => !ehAno38(t) && !ENFEITE38.test(t)).join('');
  /* S11: a busca por um estado que ainda não tem prova responde com a mesma frase do clique no mapa */
  const semProva38 = () => { const ts = pedacos(st.busca), us = Object.keys(M.uf).filter((u) => !porUf[u] && ts.every((t) => pedacos(M.uf[u].n + ' ' + u).some((p) => p.startsWith(t))));
    return us.length === 1 ? `Ainda não temos provas ${DE[us[0]] || 'de'} ${esc(M.uf[us[0]].n)}.` : ''; };
  /* S8: o botão e as frases de "Meus resultados" com 0, 1 ou várias erradas e com 0, 1 ou 2 matérias fracas */
  const botaoRefazer38 = (n) => (n ? `<button type="button" class="tecla lima r-ir" data-ri="erradas" data-k="ri:erradas">${n === 1 ? 'Refazer a 1 errada' : `Refazer as ${n} erradas`}<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button>` : '');
  const textoRefazer38 = (n) => (n === 1 ? 'Aqui você refaz a 1 questão que errou.' : `Aqui você refaz as ${n} questões que errou.`);
  const fraseFracas38 = (ps) => (ps.length > 1 ? `<p class="r-frase">Suas matérias mais fracas: <b>${esc(ps[0].nome)}</b> e <b>${esc(ps[1].nome)}</b>.</p>` : ps.length ? `<p class="r-frase">Sua matéria mais fraca: <b>${esc(ps[0].nome)}</b>.</p>` : '');
  /* S4: redesenha sem recriar o nó que continua na tela (só atributos, classes e texto mudam), para a transição que o CSS já tem rodar.
     Nó que não é o mesmo (outra chave data-k, outra etiqueta, outra classe principal) é trocado dali em diante, como o innerHTML fazia. */
  const mesmo38 = (a, b) => { if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false; if (a.nodeType !== 1) return true;
    if (a.classList.contains('c-pe')) return false; /* o pé do cartão (informação e Começar) é sempre refeito: reaproveitado, o navegador guardava o desenho antigo do botão e o texto saía 1 px abaixo quando o pé mudava de altura */
    const ka = a.getAttribute('data-k'), kb = b.getAttribute('data-k'); if (ka || kb) return ka === kb;
    return a.id === b.id && (a.getAttribute('class') || '').split(' ')[0] === (b.getAttribute('class') || '').split(' ')[0]; };
  const acerta38 = (velho, novo) => {
    for (const at of [...velho.attributes]) if (!novo.hasAttribute(at.name)) velho.removeAttribute(at.name);
    for (const at of [...novo.attributes]) if (velho.getAttribute(at.name) !== at.value) velho.setAttribute(at.name, at.value);
    filhos38(velho, novo); };
  const filhos38 = (velho, novo) => { const vs = [...velho.childNodes], ns = [...novo.childNodes]; let i = 0;
    for (; i < vs.length && i < ns.length && mesmo38(vs[i], ns[i]); i++) { if (vs[i].nodeType === 1) acerta38(vs[i], ns[i]); else if (vs[i].nodeValue !== ns[i].nodeValue) vs[i].nodeValue = ns[i].nodeValue; }
    for (let j = vs.length - 1; j >= i; j--) vs[j].remove();
    for (let j = i; j < ns.length; j++) velho.appendChild(ns[j]); };
  const poe38 = (cont, html) => { const t = document.createElement('template'); t.innerHTML = html; filhos38(cont, t.content); };
  /* S7: ENEM por dia pelo número da questão (1 a 90 = 1º dia, 91 a 180 = 2º dia, sem as anuladas), contado em app/conteudo-fonte/provas/enem-<ano>/prova.json.
     A soma por matéria errava 2021 e 2022 (91 + 88): a questão 111, do 2º dia, está classificada como Geografia. Ano fora da tabela continua na soma por matéria. */
  const ENEM_DIA38 = { 2020: [90, 88], 2021: [90, 89], 2022: [90, 89], 2023: [90, 89], 2024: [90, 89], 2025: [90, 87] };
  /* S6: o voo só grava a escala (--s) em cada quadro se algum estado está levantado, que é quem usa esse número */
  let sobem38 = null;
  const temSobe38 = () => (sobem38 = sobem38 || document.getElementById('mapa').getElementsByClassName('sobe')).length > 0;
  /* S9: o foco pedido para o primeiro ponto é refeito quando o voo acaba (em Roraima o ponto fica escondido no começo do voo e o foco caía no <body>) */
  let focoNoPino38 = false;
  const focaPino38 = () => { const el = document.querySelector('#pinos .pino:not(.fora)'); if (el) el.focus({ preventScroll: true }); };
  const fimDoVoo38 = () => { if (!focoNoPino38) return; focoNoPino38 = false; const a = document.activeElement; if (!a || a === document.body) focaPino38(); };
  /* S15c: com um ouvinte de toque na página, o :active dos botões vale no Safari do iPad */
  document.addEventListener('touchstart', () => {}, { passive: true });
