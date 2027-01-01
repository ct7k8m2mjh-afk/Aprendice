  // "Tirar da página" (pedido do Aaron, 24/12/2026): cada proposta ganha um botão para sair da página.
  // Nada é apagado: a proposta só deixa de aparecer, e a lista do que saiu fica no fim, com "Trazer de volta".
  // A escolha fica guardada no armazenamento do artefato (/*DOC*/) e, sem ele, neste navegador.
  (() => {
    const DOC = '/*DOC*/', CH = '/*CH*/';
    const estilo = document.createElement('style');
    estilo.textContent = `
      section[hidden] { display: none !important; }
      .tira-cab { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
      .tira-cab > h2 { min-width: 0; }
      .tira-btn, .tiradas button { flex: none; min-height: 44px; padding: 8px 16px; border: 1px solid var(--borda); border-radius: 10px; background: var(--cartao); color: var(--texto2); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
      .tira-btn:hover, .tiradas button:hover { color: var(--texto); border-color: var(--texto2); }
      .tira-btn:focus-visible, .tiradas button:focus-visible, .tira-aviso button:focus-visible, .tiradas summary:focus-visible { outline: 2px solid var(--texto); outline-offset: 2px; }
      .tiradas { margin-top: 56px; padding-top: 20px; border-top: 1px solid var(--borda); }
      .tiradas summary { display: inline-flex; align-items: center; min-height: 44px; font-size: 16px; font-weight: 600; cursor: pointer; }
      .tiradas ul { list-style: none; margin: 8px 0 14px; padding: 0; display: grid; gap: 8px; max-width: 760px; }
      .tiradas li { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 6px 6px 6px 16px; border: 1px solid var(--borda); border-radius: 12px; background: var(--cartao); font-size: 15px; }
      .tiradas .nota { margin: 0 0 12px; font-size: 15px; color: var(--texto2); }
      .tira-aviso { position: fixed; left: 50%; bottom: 24px; z-index: 30; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; max-width: min(680px, calc(100vw - 32px)); padding: 8px 8px 8px 18px; border-radius: 14px; background: var(--texto); color: var(--fundo); font-size: 15px; box-shadow: 0 10px 30px rgba(0, 0, 0, .22); }
      .tira-aviso span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .tira-aviso button { flex: none; min-height: 44px; padding: 8px 16px; border: 1px solid currentColor; border-radius: 10px; background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
    `;
    document.head.appendChild(estilo);

    const limpa = (t) => t.replace(/\s+/g, ' ').trim();
    const chaveDe = (sec, titulo) => sec.id || 'sec-' + titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    const itens = [];   // [{ chave, titulo, sec, botao }]
    document.querySelectorAll('section').forEach((sec) => {
      const h2 = sec.querySelector(':scope > h2'); if (!h2) return;
      const titulo = limpa(h2.textContent), chave = chaveDe(sec, titulo);
      if (itens.some((x) => x.chave === chave)) return;
      const cab = document.createElement('div'); cab.className = 'tira-cab'; h2.before(cab); cab.appendChild(h2);
      const botao = document.createElement('button'); botao.type = 'button'; botao.className = 'tira-btn'; botao.textContent = 'Tirar da página';
      botao.setAttribute('aria-label', 'Tirar da página: ' + titulo); cab.appendChild(botao);
      itens.push({ chave, titulo, sec, botao });
    });
    if (!itens.length) return;

    const caixa = document.createElement('section'); caixa.className = 'tiradas'; caixa.id = 'tiradas'; caixa.hidden = true;
    caixa.innerHTML = '<details><summary></summary><p class="nota">Nada foi apagado: estas propostas só deixaram de aparecer. As respostas que você já deu continuam guardadas.</p><ul></ul><button type="button" id="tira-todas">Trazer todas de volta</button></details>';
    (document.querySelector('main') || document.body).appendChild(caixa);
    const aviso = document.createElement('div'); aviso.className = 'tira-aviso'; aviso.setAttribute('role', 'status'); aviso.hidden = true; document.body.appendChild(aviso);

    let fora = new Set(), mexeu = false, relogio = 0;
    const pinta = () => {
      itens.forEach((x) => { x.sec.hidden = fora.has(x.chave); });
      const lista = itens.filter((x) => fora.has(x.chave)), ul = caixa.querySelector('ul');
      caixa.hidden = !lista.length;
      caixa.querySelector('summary').textContent = 'Propostas tiradas da página (' + lista.length + ')';
      ul.textContent = '';
      lista.forEach((x) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
        s.textContent = x.titulo; b.type = 'button'; b.textContent = 'Trazer de volta'; b.setAttribute('aria-label', 'Trazer de volta: ' + x.titulo); b.dataset.volta = x.chave; li.append(s, b); ul.appendChild(li); });
      // as prévias que voltaram medem de novo o próprio tamanho
      setTimeout(() => dispatchEvent(new Event('resize')), 60);
    };
    const meuDb = () => (typeof pegaDb === 'function' ? pegaDb() : Promise.resolve(null));
    const grava = async () => {
      mexeu = true; const lista = [...fora];
      try { localStorage.setItem(CH, JSON.stringify(lista)); } catch (e) { /* sem navegador */ }
      const db = await meuDb(); if (!db) return;
      try { await db.doc(DOC).set({ tiradas: lista, quando: Date.now() }); } catch (e) { /* fica a cópia deste navegador */ }
    };
    const avisa = (texto, desfaz) => {
      clearTimeout(relogio); aviso.textContent = '';
      const s = document.createElement('span'); s.textContent = texto; aviso.appendChild(s);
      if (desfaz) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Desfazer'; b.addEventListener('click', () => { desfaz(); aviso.hidden = true; }); aviso.appendChild(b); }
      aviso.hidden = false; relogio = setTimeout(() => { aviso.hidden = true; }, 9000);
    };
    const tira = (x) => {
      const i = itens.indexOf(x), vizinha = itens.slice(i + 1).concat(itens.slice(0, i).reverse()).find((y) => !fora.has(y.chave));
      fora.add(x.chave); pinta(); grava();
      avisa('Tirada da página: ' + x.titulo, () => { fora.delete(x.chave); pinta(); grava(); x.sec.scrollIntoView({ block: 'start' }); x.botao.focus({ preventScroll: true }); });
      if (vizinha) vizinha.botao.focus({ preventScroll: true }); else caixa.querySelector('summary').focus({ preventScroll: true });
    };
    const volta = (chave) => {
      const x = itens.find((y) => y.chave === chave); if (!x) return;
      fora.delete(chave); pinta(); grava(); x.sec.scrollIntoView({ block: 'start' }); x.botao.focus({ preventScroll: true });
      avisa('De volta na página: ' + x.titulo);
    };
    itens.forEach((x) => x.botao.addEventListener('click', () => tira(x)));
    caixa.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-volta]'); if (b) { volta(b.dataset.volta); return; }
      if (ev.target.closest('#tira-todas')) { fora = new Set(); pinta(); grava(); avisa('Todas as propostas voltaram para a página.'); scrollTo(0, 0); }
    });

    const validas = (lista) => new Set((Array.isArray(lista) ? lista : []).map(String).filter((c) => itens.some((x) => x.chave === c)));
    try { fora = validas(JSON.parse(localStorage.getItem(CH) || '[]')); } catch (e) { fora = new Set(); }
    pinta();
    (async () => {
      const db = await meuDb(); if (!db || mexeu) return;
      try { const snap = await db.doc(DOC).get(); if (mexeu || !snap || !snap.exists) return; const d = snap.data(); if (d && Array.isArray(d.tiradas)) { fora = validas(JSON.parse(JSON.stringify(d.tiradas))); pinta(); } } catch (e) { /* fica a cópia deste navegador */ }
    })();
  })();
