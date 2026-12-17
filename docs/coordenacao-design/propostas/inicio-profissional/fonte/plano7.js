  /* ================= RODADA 7 (17/12/2026, pedidos do Aaron, só a opção 2) =================
     1. O plano começa numa caixa do tamanho dos 4 cartões, "Monte o seu plano de hoje". Ao clicar, o aluno escolhe o plano
        de hoje ou o da semana (até 4 tarefas por dia, sugestão do Aprendice já marcada). Depois aparecem os cartões.
     2. Os cartões passam a cada 10 s (eram 6,5 s).
     3. "Marcar como feita": o objeto fica verde, com o sinal de certo no meio.
     4. Com o mouse parado em cima dos cartões, a contagem para; volta quando o mouse sai.
     5. Sombra de chão nos objetos 3D (antes quase não aparecia).
     Os objetos são os das rodadas 1 e 2 (nenhuma imagem nova). */
  // tamanho da imagem e onde o objeto toca o chão: [largura, altura, sobra embaixo (fração da altura), início e fim da base (fração da largura)]
  const OBJ = {
    fichas: [341, 360, 0, .16, 1], tomada: [420, 383, 0, .2, .92], tubos: [384, 420, 0, .02, .98], abaco: [420, 420, .01, .09, .91],
    microscopio: [401, 420, .021, .2, .8], livros: [420, 406, .103, .05, .94], globo: [407, 420, .026, .26, .78], ampulheta: [420, 414, .046, .24, .76],
    molecula: [414, 420, .126, .33, .72], ima: [399, 420, .076, .13, .67], piramide: [420, 418, .11, .1, .9],
  };
  const T7 = {
    rev: { cls: 'pz-da-casa', casa: true, obj: 'fichas', mat: 'Revisão', tema: '14 questões para revisar', porque: 'O que você errou volta até você acertar.', nq: 14, min: 23, tempo: 'cerca de 23 min', acao: 'Revisar' },
    revd: { cls: 'pz-da-casa', casa: true, obj: 'fichas', mat: 'Revisão', tema: 'Revisão do dia', porque: 'As questões que voltarem nesse dia.', nq: 10, min: 15, tempo: 'cerca de 15 min', acao: 'Revisar' },
    fisEle: { cls: 'm-fis', obj: 'tomada', mat: 'Física', tema: 'Eletrodinâmica', porque: 'Seu menor acerto, e cai em 9 de cada 10 provas da Unesp.', nivel: [2, 'intermediário'] },
    quiEst: { cls: 'm-qui', obj: 'tubos', mat: 'Química', tema: 'Estequiometria', porque: 'Cai em 8 de cada 10 provas da Unesp e você ainda não treinou.', nivel: [1, 'básico'] },
    matF2: { cls: 'm-mat', obj: 'abaco', mat: 'Matemática', tema: 'Função do 2º grau', porque: 'Cai em 7 de cada 10 provas da Unesp e o seu acerto está em 60%.', nivel: [2, 'intermediário'] },
    bioCit: { cls: 'm-bio', obj: 'microscopio', mat: 'Biologia', tema: 'Citologia', porque: 'Cai em 8 de cada 10 provas da Unesp.', nivel: [1, 'básico'] },
    porInt: { cls: 'm-por', obj: 'livros', mat: 'Português', tema: 'Interpretação de texto', porque: 'Está em quase todas as provas da Unesp.', nivel: [2, 'intermediário'] },
    fisMag: { cls: 'm-fis', obj: 'ima', mat: 'Física', tema: 'Magnetismo', porque: 'Cai em 6 de cada 10 provas da Unesp.', nivel: [2, 'intermediário'] },
    hisRep: { cls: 'm-his', obj: 'ampulheta', mat: 'História', tema: 'Brasil República', porque: 'Cai em 7 de cada 10 provas da Unesp.', nivel: [1, 'básico'] },
    quiLig: { cls: 'm-qui', obj: 'molecula', mat: 'Química', tema: 'Ligações químicas', porque: 'É a base de quase toda questão de Química.', nivel: [1, 'básico'] },
    matGeo: { cls: 'm-mat', obj: 'piramide', mat: 'Matemática', tema: 'Geometria espacial', porque: 'Cai em 6 de cada 10 provas da Unesp.', nivel: [2, 'intermediário'] },
    geoCar: { cls: 'm-geo', obj: 'globo', mat: 'Geografia', tema: 'Cartografia', porque: 'Cai em 5 de cada 10 provas da Unesp.', nivel: [1, 'básico'] },
  };
  Object.values(T7).forEach((t) => { if (!t.casa) { t.nq = 10; t.min = 15; t.tempo = '15 min'; t.acao = 'Começar'; } t.q = t.casa ? '' : t.nq + ' questões'; });
  // a semana do aluno: de hoje (quinta) até domingo, como a Meta da semana (segunda a domingo)
  const DIAS7 = [['hoje', 'Hoje', 'qui, 17 dez', 'hoje'], ['sex', 'Sexta', '18 dez', 'sexta'], ['sab', 'Sábado', '19 dez', 'sábado'], ['dom', 'Domingo', '20 dez', 'domingo']];
  const SUG7 = { hoje: ['rev', 'fisEle', 'quiEst', 'matF2'], sex: ['revd', 'bioCit', 'porInt', 'fisMag'], sab: ['revd', 'hisRep', 'quiLig', 'matGeo'], dom: ['revd', 'geoCar'] };
  const OUTRAS7 = ['fisEle', 'quiEst', 'matF2', 'bioCit', 'porInt', 'fisMag', 'hisRep', 'quiLig', 'matGeo', 'geoCar'];
  const MAX7 = 4, DUR7 = 10000;
  const copia7 = (o) => JSON.parse(JSON.stringify(o));
  // o plano fica guardado enquanto a página estiver aberta
  const PL7 = { modo: null, dias: {}, folga: {}, feitas: {}, visto: 'hoje' };
  const idsDe7 = (dia) => (PL7.modo && !PL7.folga[dia] ? PL7.dias[dia] || [] : []);
  const soma7 = (ids) => ids.reduce((s, k) => ({ n: s.n + 1, q: s.q + T7[k].nq, min: s.min + T7[k].min }), { n: 0, q: 0, min: 0 });
  const hm7 = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));
  const tarefas7 = (n) => n + (n === 1 ? ' tarefa' : ' tarefas');
  // o objeto 3D com a sombra de chão e o sinal de certo (aparece quando a tarefa é feita)
  const obj7 = (nome) => { const o = OBJ[nome]; return `<span class="bp-obj" style="--obj:url(pro/${nome}.webp);--chao:${o[2]};--b0:${o[3]};--b1:${o[4]}"><img src="pro/${nome}.webp" alt="" width="${o[0]}" height="${o[1]}" draggable="false"><i class="bp-certo" aria-hidden="true">${IC.ok}</i></span>`; };

  const PLANO7 = (sec) => {
    let solta = [];
    const limpa = () => { solta.forEach((f) => { try { f(); } catch (e) { /* segue */ } }); solta = []; };
    aoSair(limpa);
    const avisaAltura = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };

    /* ---------- 1. a caixa vazia: "Monte o seu plano de hoje" ---------- */
    const vazio = () => {
      limpa();
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">Plano de hoje</h2></div></header>
      <div class="bp-vazio">
        <div class="bp-vz-txt">
          <h3 id="bp-vz-t">Monte o seu plano de hoje</h3>
          <p>Escolha o que estudar hoje ou na semana toda. O Aprendice já sugere pelo que mais cai na Unesp.</p>
          <button type="button" class="pz-tecla pz-tecla-g bp-vz-bt" aria-describedby="bp-vz-t">Montar meu plano</button>
        </div>
        <ol class="bp-vz-fila" aria-hidden="true">${SUG7.hoje.map((k) => `<li class="${T7[k].cls}">${obj7(T7[k].obj)}</li>`).join('')}</ol>
      </div>`;
      const caixa = $('.bp-vazio', sec), bt = $('.bp-vz-bt', sec);
      bt.addEventListener('click', (e) => { e.stopPropagation(); monta(); });
      caixa.addEventListener('click', () => monta());
      avisaAltura();
    };

    /* ---------- 2. o montador: hoje ou a semana ---------- */
    const monta = () => {
      limpa();
      const r = PL7.modo ? { modo: PL7.modo, dias: copia7(PL7.dias), folga: copia7(PL7.folga) } : { modo: 'hoje', dias: copia7(SUG7), folga: {} };
      if (r.modo === 'hoje') DIAS7.slice(1).forEach(([d]) => { if (!r.dias[d]) r.dias[d] = SUG7[d].slice(); });
      let dia = 'hoje';
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">Plano de hoje</h2></div></header>
      <div class="bp-monta" role="region" aria-labelledby="bp-mt-t">
        <div class="bp-mt-cab">
          <div><h3 id="bp-mt-t" tabindex="-1">Monte o seu plano</h3><p class="bp-mt-sub">A sugestão do Aprendice já está marcada. Escolha até 4 tarefas por dia; a ordem em que você marca é a ordem do plano.</p></div>
          <div class="pz-seg bp-mt-modo" role="group" aria-label="Plano para"><i class="pz-seg-fundo" aria-hidden="true"></i><button type="button" data-m="hoje" aria-pressed="false">Só hoje</button><button type="button" data-m="semana" aria-pressed="false">A semana toda</button></div>
        </div>
        <div class="bp-mt-dias" role="group" aria-label="Dia da semana"></div>
        <ol class="bp-mt-grade" aria-label="Tarefas para escolher"></ol>
        <div class="bp-mt-pe">
          <div class="bp-mt-resumo"><p class="bp-mt-conta" aria-live="polite"></p><p class="bp-mt-meta"></p></div>
          <div class="bp-mt-bts"><button type="button" class="bp-mt-link bp-mt-sug">Voltar à sugestão</button><button type="button" class="bp-mt-link bp-mt-cancela">Cancelar</button><button type="button" class="pz-tecla pz-tecla-g bp-mt-ok"></button></div>
        </div>
      </div>`;
      const caixa = $('.bp-monta', sec), grade = $('.bp-mt-grade', caixa), diasEl = $('.bp-mt-dias', caixa), okB = $('.bp-mt-ok', caixa);
      const seg = $('.bp-mt-modo', caixa), fundo = $('.pz-seg-fundo', seg);
      const moveSeg = () => { const b = $('button[aria-pressed="true"]', seg); if (b && b.offsetWidth) { fundo.style.width = b.offsetWidth + 'px'; fundo.style.transform = 'translateX(' + b.offsetLeft + 'px)'; } };
      addEventListener('resize', moveSeg); solta.push(() => removeEventListener('resize', moveSeg));
      const listaDe = (d) => (r.folga[d] ? [] : r.dias[d]);
      const desenhaDias = () => {
        diasEl.hidden = r.modo !== 'semana';
        diasEl.innerHTML = DIAS7.map(([d, nome, data]) => {
          const s = soma7(listaDe(d)), on = d === dia;
          return `<div class="bp-mt-dia${on ? ' on' : ''}${r.folga[d] ? ' folga' : ''}"><button type="button" data-d="${d}" aria-pressed="${on}"><b>${nome}</b><span>${data}</span><em>${r.folga[d] ? 'Folga' : tarefas7(s.n)}</em></button>${d === 'hoje' ? '' : `<label class="bp-mt-folga"><input type="checkbox" data-f="${d}"${r.folga[d] ? ' checked' : ''}> Folga</label>`}</div>`;
        }).join('');
        $$('button[data-d]', diasEl).forEach((b) => b.addEventListener('click', () => { dia = b.dataset.d; tudo(); }));
        $$('input[data-f]', diasEl).forEach((c) => c.addEventListener('change', () => { r.folga[c.dataset.f] = c.checked; dia = c.dataset.f; tudo(); }));
      };
      const desenhaGrade = () => {
        const opcoes = [dia === 'hoje' ? 'rev' : 'revd', ...OUTRAS7], esc = listaDe(dia), cheio = esc.length >= MAX7, livre = !r.folga[dia];
        grade.classList.toggle('travada', !livre);
        grade.setAttribute('aria-label', 'Tarefas para ' + (r.modo === 'semana' ? DIAS7.find((x) => x[0] === dia)[3] : 'hoje'));
        grade.innerHTML = opcoes.map((k) => {
          const t = T7[k], n = esc.indexOf(k), on = n >= 0, trava = !livre || (!on && cheio);
          return `<li><button type="button" class="bp-mt-t ${t.cls}" data-k="${k}" aria-pressed="${on}"${trava ? ' aria-disabled="true"' : ''}>${obj7(t.obj)}<span class="bp-mt-tx"><b class="pz-mat">${t.mat}</b><strong>${t.tema}</strong><small>${t.casa ? t.tempo : t.q + ', ' + t.tempo}</small></span><span class="bp-mt-n" aria-hidden="true">${on ? n + 1 : ''}</span>${on ? `<span class="so-leitor">, ${n + 1}ª tarefa</span>` : ''}</button></li>`;
        }).join('');
        $$('.bp-mt-t', grade).forEach((b) => b.addEventListener('click', () => {
          if (!livre) return;
          const k = b.dataset.k, l = r.dias[dia], i = l.indexOf(k);
          if (i >= 0) l.splice(i, 1);
          else if (l.length >= MAX7) { avisa('No máximo 4 tarefas por dia. Desmarque uma para trocar.'); return; }
          else l.push(k);
          tudo(); const de = $(`.bp-mt-t[data-k="${k}"]`, grade); if (de) de.focus({ preventScroll: true });
        }));
      };
      let avisoAte = 0;
      const avisa = (txt) => { avisoAte = Date.now() + 2600; $('.bp-mt-conta', caixa).textContent = txt; $('.bp-mt-conta', caixa).classList.add('alerta'); setTimeout(() => { if (Date.now() >= avisoAte) resumo(); }, 2700); };
      const resumo = () => {
        const conta = $('.bp-mt-conta', caixa), meta = $('.bp-mt-meta', caixa); conta.classList.remove('alerta');
        const dias = r.modo === 'semana' ? DIAS7.map((x) => x[0]) : ['hoje'];
        const s = soma7(dias.flatMap(listaDe)), hoje = soma7(listaDe('hoje'));
        conta.textContent = r.modo === 'semana'
          ? `Na semana: ${tarefas7(s.n)}, ${s.q} questões, cerca de ${hm7(s.min)}.`
          : `Hoje: ${tarefas7(s.n)}, ${s.q} questões, cerca de ${hm7(s.min)}.`;
        const chega = FEITO + s.q;
        meta.innerHTML = chega >= META ? `Com este plano você faz <b>${chega} questões</b> na semana e passa da meta de ${META}.` : `Com este plano você chega a <b>${chega} das ${META} questões</b> da meta da semana.`;
        const falta = hoje.n === 0;
        okB.disabled = falta;
        okB.textContent = r.modo === 'semana' ? 'Montar plano da semana' : 'Montar plano de hoje';
        if (falta) { conta.textContent = 'Escolha pelo menos uma tarefa para hoje.'; conta.classList.add('alerta'); }
      };
      const tudo = () => {
        $$('button', seg).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === r.modo)));
        if (r.modo === 'hoje') dia = 'hoje';
        desenhaDias(); desenhaGrade(); resumo(); moveSeg(); avisaAltura();
      };
      $$('button', seg).forEach((b) => b.addEventListener('click', () => { r.modo = b.dataset.m; tudo(); }));
      $('.bp-mt-sug', caixa).addEventListener('click', () => { r.dias = copia7(SUG7); r.folga = {}; tudo(); });
      $('.bp-mt-cancela', caixa).addEventListener('click', () => { if (PL7.modo) cartoes(); else vazio(); $('h2', sec).scrollIntoView({ block: 'nearest' }); });
      okB.addEventListener('click', () => {
        const nova = { dias: copia7(r.dias), folga: copia7(r.folga) };
        if (r.modo === 'hoje') { nova.dias = { hoje: r.dias.hoje.slice() }; nova.folga = {}; }
        // o que já estava feito continua feito, se a tarefa continuou no dia
        const feitas = {};
        Object.keys(nova.dias).forEach((d) => { feitas[d] = (PL7.feitas[d] || []).filter((k) => nova.dias[d].includes(k)); });
        Object.assign(PL7, { modo: r.modo, dias: nova.dias, folga: nova.folga, feitas, visto: 'hoje' });
        cartoes(true);
      });
      tudo(); requestAnimationFrame(moveSeg); if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveSeg);
      $('#bp-mt-t', caixa).focus({ preventScroll: true });
    };

    /* ---------- 3. os cartões do dia (os "swipes") ---------- */
    const cartoes = (focar) => {
      limpa();
      const dia = PL7.visto, ids = idsDe7(dia), info = DIAS7.find((x) => x[0] === dia);
      const feitas = new Set(PL7.feitas[dia] || []), NT = ids.length;
      const semana = PL7.modo === 'semana';
      const titulo = dia === 'hoje' ? 'Plano de hoje' : 'Plano de ' + info[3];
      const tiras = semana ? `<div class="bp-dias" role="group" aria-label="Dia do plano">${DIAS7.map(([d, nome, data]) => {
        const n = idsDe7(d).length, f = (PL7.feitas[d] || []).length;
        return `<button type="button" data-d="${d}" aria-pressed="${d === dia}"><b>${nome}</b><span>${PL7.folga[d] ? 'Folga' : (f ? f + ' de ' + n + ' feitas' : tarefas7(n))}</span></button>`;
      }).join('')}</div>` : '';
      const corpoFila = NT ? `<ol class="bp-fila">${ids.map((k, i) => { const t = T7[k], ok = feitas.has(k); return `
        <li class="bp-p ${t.cls}${ok ? ' feita' : ''}" data-i="${i}" data-k="${k}">
          <button type="button" class="bp-aba" aria-label="Abrir ${t.mat}: ${t.tema}${ok ? ', feita' : ''}">${obj7(t.obj)}<span class="pz-mat">${t.mat}</span></button>
          <div class="bp-corpo">
            ${obj7(t.obj)}
            <div class="bp-txt"><p class="pz-mat">${t.mat}</p><h3>${t.tema}</h3><p class="pz-porque">${t.porque}</p>${chipsDe(t)}<div class="bp-bts">${botoes7(t, ok)}</div></div>
          </div>
          <i class="bp-tempo" aria-hidden="true"></i>
        </li>`; }).join('')}
      </ol>
      <p class="bp-fim"${feitas.size < NT ? ' hidden' : ''}>${dia === 'hoje' ? 'Plano de hoje completo.' : 'Plano de ' + info[3] + ' completo.'}</p>`
        : `<div class="bp-folga"><p><b>${info[1]} é folga.</b> Nenhuma tarefa marcada para esse dia.</p></div>`;
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">${titulo}</h2><p class="pz-sub">${semana ? 'O seu plano da semana, de hoje até domingo.' : 'Primeiro a sua revisão, depois o que mais cai na Unesp.'}</p></div>
        <div class="op-cab-d"><button type="button" class="bp-editar">Editar plano</button>${NT ? `<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">${IC.pausa}</button><p class="pz-plano-conta" aria-live="polite"><b data-conta>${feitas.size}</b> de ${NT} feitas</p>` : ''}</div></header>
        ${tiras}${corpoFila}`;
      $('.bp-editar', sec).addEventListener('click', monta);
      $$('.bp-dias button', sec).forEach((b) => b.addEventListener('click', () => { PL7.visto = b.dataset.d; cartoes(); const x = $(`.bp-dias button[data-d="${b.dataset.d}"]`, sec); if (x) x.focus({ preventScroll: true }); }));
      avisaAltura();
      if (!NT) return;

      /* a passagem automática: a da vez fica larga e as outras estreitas; troca a cada 10 s;
         para com o mouse em cima dos cartões, com o foco do teclado dentro e no botão de pausar */
      const fila = $('.bp-fila', sec), ps = $$('.bp-p', fila), pausaB = $('.op-pausa', sec);
      const proxima = (de) => { for (let k = 1; k <= NT; k++) { const j = (de + k) % NT; if (!feitas.has(ids[j])) return j; } return -1; };
      let atual = feitas.has(ids[0]) ? Math.max(0, proxima(0)) : 0, prog = 0, pausado = calmo, dentro = false, comFoco = false, vivo = true, ultimo = 0;
      solta.push(() => { vivo = false; });
      const pinta = () => ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });
      const vai = (i, porMim) => {
        const foco = document.activeElement, naAba = porMim && foco && foco.classList.contains('bp-aba');
        atual = ((i % NT) + NT) % NT; prog = 0; pinta();
        if (naAba) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]) || $('.pz-feito', ps[atual]); setTimeout(() => alvo.focus({ preventScroll: true }), calmo ? 0 : 320); }
      };
      const mede = () => { const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6; fila.style.setProperty('--bp-l', Math.floor((fila.clientWidth - g * (NT - 1)) * cresce / (cresce + NT - 1)) + 'px'); };
      mede(); addEventListener('resize', mede); solta.push(() => removeEventListener('resize', mede));
      const poePausa = (sim) => { pausado = sim; pausaB.setAttribute('aria-pressed', String(sim)); pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };
      poePausa(pausado); pausaB.disabled = feitas.size >= NT; pausaB.addEventListener('click', () => poePausa(!pausado));
      // mouse parado em cima de qualquer cartão: a contagem para e só volta quando o mouse sai
      fila.addEventListener('pointerenter', () => { dentro = true; fila.classList.add('parada'); });
      fila.addEventListener('pointerleave', () => { dentro = false; fila.classList.remove('parada'); });
      const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); };
      fila.addEventListener('focusin', vejaFoco); fila.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
      const conta = () => {
        $('[data-conta]', sec).textContent = feitas.size; PL7.feitas[dia] = ids.filter((k) => feitas.has(k));
        $('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT;
        const tira = $(`.bp-dias button[data-d="${dia}"] span`, sec); if (tira) tira.textContent = feitas.size ? feitas.size + ' de ' + NT + ' feitas' : tarefas7(NT);
      };
      ps.forEach((p, i) => {
        const k = ids[i], t = T7[k];
        $('.bp-aba', p).addEventListener('click', () => vai(i, true));
        const bf = $('.pz-feito', p);
        bf.addEventListener('click', () => {
          const on = !feitas.has(k); if (on) feitas.add(k); else feitas.delete(k);
          bf.setAttribute('aria-pressed', String(on)); $('span', bf).textContent = on ? 'Feita' : 'Marcar como feita';
          p.classList.toggle('feita', on); $('.pz-tecla', p).disabled = on;
          $('.bp-aba', p).setAttribute('aria-label', 'Abrir ' + t.mat + ': ' + t.tema + (on ? ', feita' : ''));
          conta();
          // dá tempo de ver o objeto ficar verde antes de passar para a próxima
          if (on) { const j = proxima(i); if (j >= 0) setTimeout(() => { if (vivo && atual === i) { vai(j, false); $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 1500); }
        });
      });
      const quadro = (agora) => {
        if (!vivo) return;
        const dt = Math.min(120, agora - ultimo); ultimo = agora;
        if (!(pausado || dentro || comFoco || document.hidden || feitas.size >= NT)) {
          prog += dt / DUR7;
          if (prog >= 1) { const j = proxima(atual); vai(j < 0 ? atual + 1 : j, false); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
        }
        requestAnimationFrame(quadro);
      };
      pinta(); requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });
      window.__bp = { vai, pausar: poePausa, estado: () => ({ atual, prog, pausado, dentro, dia, ids: ids.slice(), feitas: [...feitas] }) };
      if (focar) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]); if (alvo) alvo.focus({ preventScroll: true }); $('h2', sec).scrollIntoView({ block: 'nearest' }); }
    };
    const botoes7 = (t, ok) => '<button type="button" class="pz-feito" aria-pressed="' + ok + '"><i>' + IC.ok + '</i><span>' + (ok ? 'Feita' : 'Marcar como feita') + '</span></button>'
      + '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (ok ? ' disabled' : '') + '>' + t.acao + '</button>';

    if (PL7.modo) cartoes(); else vazio();
    window.__plano7 = { estado: () => copia7(PL7), monta, vazio: () => { Object.assign(PL7, { modo: null, dias: {}, folga: {}, feitas: {}, visto: 'hoje' }); vazio(); } };
  };
