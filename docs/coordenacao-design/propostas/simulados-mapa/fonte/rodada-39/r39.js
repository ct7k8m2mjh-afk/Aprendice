  /* ===== rodada 39 (pedido do Aaron, 29/12/2026): aluno novo sem "Suas provas", painel embaixo da caixa e "Meus resultados" vazio desenhado ===== */
  const R39 = document.documentElement.dataset.r39 === '1';
  /* o que vai embaixo da caixa da busca: a = estados com prova, por região; b = ingresso com uma prova sugerida (?baixo=a|b) */
  let baixo39 = new URLSearchParams(location.search).get('baixo') === 'b' ? 'b' : 'a';
  document.documentElement.dataset.baixo = baixo39;
  const REGS39 = [['N', 'Norte'], ['NE', 'Nordeste'], ['CO', 'Centro-Oeste'], ['SE', 'Sudeste'], ['S', 'Sul']];
  const AREAS39 = { d1: 'Linguagens e Humanas', d2: 'Matemática e Natureza' };
  /* a prova só é "sua" para quem já escolheu as provas no cadastro; o aluno novo ainda não escolheu nenhuma */
  const sua39 = (o) => aluno === 'ativo' && o.alvo >= 0;
  const legenda39 = () => { const comUf = provas.filter((o) => o.uf).length, nUf = Object.keys(porUf).length;
    return `<span class="c-rot" id="leg-t">Estados com prova</span><ul class="leg" aria-labelledby="leg-t">${REGS39.map(([r, n]) => {
      const us = Object.keys(porUf).filter((u) => REG[u] === r).sort((a, b) => a.localeCompare(b)); /* ordem alfabética: é a que o aluno prevê sem ver o número */
      return us.length ? `<li data-reg="${r}"><span class="leg-r">${n}</span><span class="leg-u">${us.map((u) => `<button type="button" class="chip" data-uf="${u}" data-k="leg:${u}" aria-label="${esc(M.uf[u].n)}, ${quantos(porUf[u].length)}">${u}</button>`).join('')}</span></li>` : ''; }).join('')}</ul>
      <p class="leg-pe num">${quantos(comUf)} em ${nUf} estados</p>`; };
  /* a sugestão. Aluno novo: o 1º dia do ENEM mais novo. Quem já estuda: a edição mais nova das provas dele que ainda não foi feita nem começada
     (não repete o "Continuar" de "Seus simulados" nem o atalho da caixa, que abre o ano mais novo) */
  const sugestao39 = () => { const mexida = (e) => FEITAS.some((f) => f[0] === e.id) || Object.keys(COMECADA).some((k) => k === e.id || k.startsWith(e.id + ':'));
    let o = porSigla.ENEM, e = o.eds.find((x) => x.ano === o.anos[0]);
    if (aluno === 'ativo') for (const sig of ALVO) { const oo = porSigla[sig], ee = oo && oo.anos.map((an) => oo.eds.find((x) => x.ano === an)).find((x) => x && !mexida(x)); if (ee) { o = oo; e = ee; break; } }
    const enem = o.escola === 'ENEM', p = enem ? partesEnem(e)[0] : { id: '', nome: e.fase || 'Prova inteira', q: e.q, h: `${e.h}${NB}h` };
    return { escola: o.escola, ano: e.ano, p, enem, rot: aluno === 'ativo' ? 'Você ainda não fez' : 'Para começar' }; };
  const ingresso39 = () => { const s = sugestao39();
    return `<div class="ing39"><div class="ing-c"><span class="ing-rot">${s.rot}</span><h3 class="ing-nome num">${esc(s.escola)} ${s.ano}</h3><p class="ing-parte">${s.p.nome}</p>
      ${s.enem ? `<p class="ing-mats">${DIA[s.p.id].map((m) => `<i style="--m:var(--m-${m})" aria-hidden="true"></i>`).join('')}<span>${AREAS39[s.p.id]}</span></p>` : ''}
      <p class="ing-info num"><b>${s.p.q} questões</b><span aria-hidden="true">·</span>${s.p.h}</p></div>
      <div class="ing-p"><button type="button" class="tecla lima ing-ir" data-sug39="${esc(s.escola)}|${s.ano}|${s.p.id}" data-k="sug39">Ver esta prova<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button></div></div>`; };
  let extraHtml39 = null;
  const pintaExtra39 = () => { const ex = document.getElementById('extra39'); if (!R39 || !ex) return;
    const some = !!(st.uf || st.prova || st.lugar || st.busca), h = some ? '' : baixo39 === 'b' ? ingresso39() : legenda39();
    if (h !== extraHtml39) { extraHtml39 = h; ex.innerHTML = h; }
    ex.hidden = some; ex.setAttribute('aria-label', baixo39 === 'b' ? 'Prova sugerida' : 'Estados com prova');
    const c = document.getElementById('cartao'); ex.style.top = (c.offsetTop + c.offsetHeight + (baixo39 === 'b' ? 18 : 12)) + 'px'; ex.style.width = (c.offsetWidth - (baixo39 === 'b' ? 12 : 0)) + 'px'; };
  /* "Meus resultados" antes do primeiro simulado: o ingresso em branco. As matérias aparecem como no resultado de verdade (nome e barra), com a barra vazia */
  const vazio39 = () => `<div class="r-zero" id="res-zero">
      <div class="rz-corpo"><div class="rz-txt"><h3 class="rz-t">Termine um simulado para ver a sua nota.</h3>
        <p class="rz-s" id="res-vazio">Aqui ficam a nota e os acertos por matéria de cada prova.</p>
        <button type="button" class="tecla lima r-ir rz-ir" id="rz-ir" data-k="rz-ir">Escolher uma prova<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button></div>
        <ul class="rz-mats" aria-hidden="true">${MATS.map(([id, nome]) => `<li style="--m:var(--m-${id});--s:var(--s-${id})"><span>${nome}</span><i></i></li>`).join('')}</ul></div>
      <div class="rz-canhoto" aria-hidden="true"><span class="rz-n"><i></i><i></i><small>%</small></span><em>Sua nota</em></div>
    </div>`;
