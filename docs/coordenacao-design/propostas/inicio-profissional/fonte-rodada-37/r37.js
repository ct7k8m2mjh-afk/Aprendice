// rodada 37: enquanto o aluno digita na busca do plano, as matérias e os temas não reanimam (a tela é redesenhada a
// cada letra). A marca sai no primeiro clique fora da busca, antes de a tela ser redesenhada por ele.
(() => {
  const h = document.documentElement, naBusca = (e) => !!(e.target && e.target.closest && e.target.closest('.s9-busca'));
  document.addEventListener('input', (e) => { if (naBusca(e)) h.classList.add('busca37'); }, true);
  document.addEventListener('click', (e) => { if (!naBusca(e)) h.classList.remove('busca37'); }, true);
})();
