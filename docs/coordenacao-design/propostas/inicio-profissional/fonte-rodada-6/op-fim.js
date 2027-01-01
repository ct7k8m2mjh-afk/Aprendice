
  /* troca de opção: desmonta a que está na tela e monta a outra */
  const ORDEM = ['a', 'b', 'c'];
  const mostra = (k) => {
    if (!OP[k]) return false;
    limpezas.forEach((f) => { try { f(); } catch (e) { /* segue */ } }); limpezas = [];
    palcoOp.innerHTML = ''; palcoOp.dataset.op = k; pz.dataset.op = k;
    OP[k]();
    return true;
  };
  const inicial = (location.search.match(/[?&]op=([abc])/) || [])[1] || 'a';
  mostra(inicial);
  window.ed = { mudarTema, opcao: (k, v) => (k === 'op' ? mostra(v) : false), opcoes: () => ({ op: pz.dataset.op }), lista: { op: ORDEM.filter((k) => OP[k]) }, feitas: () => [...feitas] };
  pz.classList.add('pz-pronto');
})();
