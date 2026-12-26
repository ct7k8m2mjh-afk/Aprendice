// Rodada 17 (22/12/2026), pedidos do Aaron: a tela de quem acabou de entrar. Cada bloco só aparece quando o aluno faz
// a parte dele: a prova escolhida traz a Preparação; a primeira tarefa começada traz o "Continue de onde parou"; a meta
// da semana é criada (e mudada) na própria caixa; sem a Preparação, "Meus resultados" ocupa a linha inteira.
// ?aluno=novo (primeiro acesso, o padrão) ou ?aluno=ativo (já estudando: a tela da rodada 16).
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement, q = new URLSearchParams(location.search);
  const op = $('#op'), pasta = $('.in2-pasta'), cont = $('.nv-cont');
  if (!op || !pasta || !cont) return;
  const l2 = $('.r15-l2', op), meta = $('.m15', op), prep = $('.p15', op), pv = $('.pv', op), flNum = $('.fl15 .grande-num', op);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fora = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
  const novo = (q.get('aluno') || 'novo') !== 'ativo';
  raiz.dataset.aluno17 = novo ? 'novo' : 'ativo';
  // o que o aluno já fez (no site isso vem da conta dele)
  const E = { prova: novo ? null : 'Unesp', comecou: null, meta: novo ? null : 150, feito: novo ? 0 : 92, mudando: false };
  const LAPIS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2.5l2.5 2.5L5.5 13H3v-2.5z"/></svg>';

  // leva a página até um bloco (na prévia quem rola é a página de fora)
  const irPara = (no) => {
    const y = no.getBoundingClientRect().top + scrollY - 16;
    try { if (parent !== window && parent.irPara17) { parent.irPara17(y); return; } } catch (e) { /* aberta sozinha */ }
    scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* ---------- o título do Plano de hoje: numa cápsula clara ou escura (só CSS) ---------- */
  window.mudaPlano17 = (v) => { raiz.dataset.plano17 = v === 'escura' ? 'escura' : 'clara'; fora(); };
  raiz.dataset.plano17 = q.get('plano17') === 'escura' ? 'escura' : 'clara';
  /* sem prova escolhida, a Preparação fica na tela com uma mensagem de início (pedido do Aaron, 22/12: "não remova da tela
     totalmente"); a forma anterior, sem o bloco e com os resultados na linha inteira, continua para comparar (prep17=some) */
  window.mudaPrep17 = (v) => { raiz.dataset.prep17 = v === 'some' ? 'some' : 'mensagem'; sincroniza(); };
  raiz.dataset.prep17 = q.get('prep17') === 'some' ? 'some' : 'mensagem';

  /* ---------- boas-vindas no lugar do "Continue de onde parou" ---------- */
  const TEXTOS = {
    1: ['Boas-vindas', 'ao Aprendice', 'Aqui você estuda pelas questões que já caíram nas provas, da mais fácil à mais difícil.'],
    2: ['Comece', 'seus estudos', 'Escolha uma matéria e resolva a primeira questão de prova.'],
    3: ['Sua aprovação começa', 'por uma questão', 'Escolha a matéria e resolva a primeira. A correção mostra o que faltou no seu raciocínio.'],
  };
  let texto = TEXTOS[q.get('texto17')] ? q.get('texto17') : '1';
  const desenhaCont = () => {
    if (E.comecou) {
      const c = E.comecou;
      cont.className = 'nv-cont ' + c.cls; cont.dataset.estado17 = 'continua';
      cont.innerHTML = `<div class="nv-cont-faixa"><img src="${esc(c.img)}" alt="" width="420" height="420"><div class="nv-cont-txt"><h2 id="nv-cont-t" class="tt">Continue <span class="t2">de onde parou</span></h2><p class="nv-cont-linha"><span class="pz-mat">${esc(c.mat)}</span><span class="nv-cont-tema">${esc(c.titulo)}</span></p><p class="nv-cont-onde">Questão <b>1</b> de ${c.nq}</p></div><button type="button" class="pz-tecla ${c.casa ? 'bv17-bt ' : 'pz-tecla-mat '}nv-tecla-x">Continuar</button></div>`;
    } else if (novo) {
      const [a, b, p] = TEXTOS[texto];
      cont.className = 'nv-cont bv17'; cont.dataset.estado17 = 'boas-vindas';
      cont.innerHTML = `<div class="nv-cont-faixa"><img src="pro/cartao.webp" alt="" width="420" height="420"><div class="nv-cont-txt"><h2 id="nv-cont-t" class="tt">${a} <span class="t2">${b}</span></h2><p class="bv17-p">${p}</p></div><button type="button" class="pz-tecla bv17-bt bv17-vai">Escolher a matéria</button></div>`;
    }
    fora();
  };
  window.mudaTexto17 = (v) => { if (TEXTOS[v]) { texto = String(v); if (!E.comecou) desenhaCont(); } };
  cont.addEventListener('click', (e) => {
    if (e.target.closest('.bv17-vai')) { const bp = $('.bp', op); irPara(bp); const m = $('.s9-m:not([data-k="rev"])', bp) || $('.s9-m, .bp-mais9 button', bp); if (m) m.focus({ preventScroll: true }); }
    else if (e.target.closest('.nv-tecla-x') && E.comecou) { e.stopPropagation(); window.vai14(E.comecou.rota); }
  });
  // "Começar" num cartão do plano: é a partir daí que existe um lugar para continuar
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.bp-bts .pz-tecla-g'); if (!b || b.disabled) return;
    const c = b.closest('.bp-p'); if (!c || !c.dataset.k) return;
    const cls = [...c.classList].find((x) => /^m-/.test(x)) || 'pz-da-casa', img = $('.bp-corpo .bp-ob img', c), nq = ($('.pz-info', c).textContent.match(/(\d+)\s+quest/) || [])[1] || 10;
    const dado = { rota: 'q/' + c.dataset.k, cls, casa: cls === 'pz-da-casa', mat: $('.bp-txt .pz-mat', c).textContent, titulo: $('.bp-tit', c).textContent, img: img ? img.getAttribute('src') : 'pro/livros.webp', nq };
    setTimeout(() => { if (String(window.__rota14 && window.__rota14()).startsWith('q/')) { E.comecou = dado; desenhaCont(); } }, 0);
  }, true);

  /* ---------- a meta da semana: criada e mudada na própria caixa ---------- */
  const OPS_META = [50, 100, 150, 200];
  const DIAS = [['seg', 22], ['ter', 18], ['qua', 25], ['hoje', 27], ['sex', null], ['sáb', null], ['dom', null]];
  const TIT_META = '<h2 class="tt mp-tit" id="bm15-t">Meta <span class="t2">da semana</span></h2>';
  const desenhaMeta = (aviso) => {
    if (E.meta == null || E.mudando) {
      meta.dataset.estado17 = 'escolha';
      meta.innerHTML = TIT_META + `<p class="mt17-p" id="mt17-p">Quantas questões você quer resolver por semana?</p>
        <div class="mt17-ops" role="group" aria-labelledby="mt17-p">${OPS_META.map((n) => `<button type="button" class="mt17-op" data-n="${n}" aria-pressed="${E.meta === n}">${n}</button>`).join('')}</div>
        ${E.meta == null ? '<p class="mt17-nota">Dá para mudar quando quiser.</p>' : '<button type="button" class="mt17-fio mt17-cancela">Cancelar</button>'}`;
      fora(); return;
    }
    const n = E.meta, f = E.feito, falta = Math.max(0, n - f);
    const dias = novo ? DIAS.map(([d]) => [d, d === 'hoje' ? 0 : null, d === 'seg' || d === 'ter' || d === 'qua']) : DIAS.map(([d, v]) => [d, v, false]);
    const frase = novo ? `Dá uns <b>${Math.ceil(n / 7)} por dia</b>.` : falta ? `Faltam <b>${falta}</b>: uns <b>${Math.ceil(falta / 3)} por dia</b> até domingo.` : 'Meta da semana batida.';
    const rotulo = novo ? `Meta de ${n} questões por semana. Nenhuma questão feita ainda.` : `Segunda 22, terça 18, quarta 25 e hoje 27 questões, de uma meta de ${n} na semana.`;
    meta.dataset.estado17 = 'meta';
    meta.innerHTML = TIT_META + `<button type="button" class="mt17-fio mt17-muda" aria-label="Mudar a meta da semana">${LAPIS}Mudar</button>
      <p class="mp-total"><b data-sobe="${f}">${f}</b><span>de ${n} questões</span></p>
      <div class="mp-barra" aria-hidden="true"><i style="--w:${Math.min(100, Math.round(f / n * 100))}%"></i></div>
      <p class="m15-frase">${frase}</p>
      <div class="m15-dias" role="img" aria-label="${rotulo}">${dias.map(([dia, v, antes], k) => `<div class="m15-d${dia === 'hoje' ? ' hoje' : ''}${v == null ? (antes ? ' antes17' : ' falta') : ''}" style="--k:${k}"><b>${v ? v : ''}</b><span class="m15-col"><i style="--h:${v == null ? 0 : Math.round(v / 30 * 100)}%"></i></span><small>${dia}</small></div>`).join('')}</div>
      <p class="so-leitor" role="status">${aviso || ''}</p>`;
    meta.classList.add('vivo'); fora();
  };
  meta.addEventListener('click', (e) => {
    const o = e.target.closest('.mt17-op');
    if (o) { E.meta = +o.dataset.n; E.mudando = false; desenhaMeta(`Meta de ${E.meta} questões por semana.`); $('.mt17-muda', meta).focus({ preventScroll: true }); }
    else if (e.target.closest('.mt17-muda')) { E.mudando = true; desenhaMeta(); ($('.mt17-op[aria-pressed="true"]', meta) || $('.mt17-op', meta)).focus({ preventScroll: true }); }
    else if (e.target.closest('.mt17-cancela')) { E.mudando = false; desenhaMeta(); $('.mt17-muda', meta).focus({ preventScroll: true }); }
  });

  /* ---------- a prova: enquanto não foi escolhida, o cartão de cima pergunta qual é ---------- */
  const calmo17 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PROVAS = ['ENEM', 'Unesp', 'Fuvest', 'Unicamp', 'UFRGS', 'UFMG', 'UnB'];
  const escolhe = (nome) => {
    E.prova = nome;
    pasta.classList.remove('sem-prova17'); $$('.sp17, .sp17-c', pasta).forEach((n) => n.remove());
    if (nome === 'Unesp') { window.provaPista14('Unesp'); $('#bq-t .t2', prep).textContent = 'para a Unesp'; }
    else {
      // o mesmo caminho do botão "+" da página: cria a aba da prova e troca o nome na tela
      $('.in2-aba.mais', pasta).click();
      const b = $$('.pr14 button', pasta).find((x) => x.textContent === nome); if (b) b.click();
      const nova = $$('.in2-abas-l .in2-aba', pasta).find((x) => x.textContent === nome), velha = $('#in2-aba-unesp', pasta);
      if (nova && velha) { velha.remove(); nova.id = 'in2-aba-1'; $('#in2-ingresso').setAttribute('aria-labelledby', nova.id); }
    }
    sincroniza();
    const ano = $('.in2-anos2-ano', pasta); if (ano) ano.focus({ preventScroll: true });
  };
  const perguntaProva = () => {
    pasta.classList.add('sem-prova17');
    $('.in2-ing-a', pasta).insertAdjacentHTML('beforeend', `<div class="sp17"><p class="sp17-t" role="heading" aria-level="1" id="sp17-t">Qual prova você vai fazer?</p><div class="sp17-lista" role="group" aria-labelledby="sp17-t">${PROVAS.map((n) => `<button type="button" data-prova="${n}">${n}</button>`).join('')}</div></div>`);
    $('.in2-ing-b', pasta).insertAdjacentHTML('beforeend', '<p class="sp17-c">A prova escolhida organiza seus simulados e a sua preparação.</p>');
    $('.sp17-lista', pasta).addEventListener('click', (e) => { const b = e.target.closest('button[data-prova]'); if (b) escolhe(b.dataset.prova); });
  };

  /* ---------- a preparação de quem ainda não treinou nenhum tema ---------- */
  const zeraPrep = () => {
    const rosca = $('.bq-rosca', prep), ids = $$('.bq-t', prep).map((c) => c.dataset.id);
    const partes = (rosca.getAttribute('aria-label').split('. ')[1] || '').replace(/\.$/, '').split(', ').map((t, i) => { const m = t.match(/^(.*) (\d+) de (\d+)$/); return m ? { id: ids[i], nome: m[1], total: +m[3] } : null; }).filter(Boolean);
    const soma = partes.reduce((s, p) => s + p.total, 0);
    const b = $('.p15-num b', prep); b.dataset.sobe = '0'; b.textContent = '0';
    rosca.setAttribute('aria-label', `Nenhum dos ${soma} temas treinado ainda.`);
    $('#bq-ft', prep).textContent = 'Por onde começar';
    const maiores = [...partes].sort((x, y) => y.total - x.total).slice(0, 3);
    $$('.bq-faltas li', prep).forEach((li, i) => {
      const p = maiores[i]; if (!p) { li.remove(); return; }
      li.className = 'm-' + p.id; li.dataset.id = p.id;
      $('.pz-mat', li).textContent = p.nome; $('p > span', li).innerHTML = `<b>${p.total}</b> temas que mais caem`;
      $('.bq-tecla', li).setAttribute('aria-label', 'Treinar ' + p.nome);
    });
    // a mensagem de início, para quando ainda não há prova: fica ao lado da rosca, com o botão que leva à pergunta da prova
    $('.p15-topo', prep).insertAdjacentHTML('beforeend', '<p class="pe17-p">Escolha a prova e veja aqui os temas que mais caem nela.</p>');
    $('.bq-cartao', prep).insertAdjacentHTML('beforeend', '<button type="button" class="pe17-bt">Escolher a prova</button>');
    $('#bq-t .t2', prep).textContent = 'para a sua prova';
    $('.pe17-bt', prep).addEventListener('click', () => { irPara(pasta); const a = $('.sp17-lista button', pasta); if (a) a.focus({ preventScroll: true }); });
    prep.addEventListener('click', (e) => { const t = e.target.closest('.bq-tecla'); if (!t) return; e.stopPropagation(); window.vai14('m/' + t.closest('li').dataset.id); }, true);
  };

  /* ---------- "Meus resultados" de quem ainda não fez simulado: a pista sem bandeiras, com o camaleão na largada ---------- */
  const pistaVazia = () => {
    const IO = window.IntersectionObserver; window.IntersectionObserver = class { observe() {} disconnect() {} };
    try { window.montaPista13(pv, [], E.prova || 'Sua prova', raiz.dataset.pista === '2d' ? '2d' : '3d'); } finally { window.IntersectionObserver = IO; }
    if (calmo17) { let n = 0; const t = setInterval(() => { if (++n > 40 || (window.__pista && window.__pista.teste && window.__pista.teste(0) !== false)) clearInterval(t); }, 250); }
    $('.pv-cab p', pv).textContent = 'Cada simulado que você fizer vira uma bandeira nesta pista.';
    $('.pv-janela', pv).setAttribute('aria-label', `Pista de corrida ainda sem bandeiras. A chegada é ${E.prova ? 'a prova ' + E.prova : 'a sua prova'}.`);
    const velho = $('.pv-todos', pv), bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pv17-bt'; bt.textContent = 'Fazer o primeiro simulado'; velho.replaceWith(bt);
    bt.addEventListener('click', () => { irPara(pasta); const a = $('.sp17-lista button, .in2-anos2-ano', pasta); if (a) a.focus({ preventScroll: true }); });
  };

  /* ---------- o que aparece e o que não aparece ---------- */
  function sincroniza() {
    const some = !E.prova && raiz.dataset.prep17 === 'some';
    prep.hidden = some; l2.classList.toggle('so17', some); prep.classList.toggle('vazia17', !E.prova);
    // uma chamada por vez: com o plano montado o botão das boas-vindas sai (o passo seguinte é "Começar"), e sem prova
    // quem chama para a prova é a Preparação, não os resultados
    const vai = $('.bv17-vai'), sim1 = $('.pv17-bt', pv);
    if (vai) vai.hidden = !!$('.bp-p', op);
    if (sim1) sim1.hidden = !E.prova && raiz.dataset.prep17 !== 'some';
    // telas de passagem e painel do perfil: os mesmos dados do aluno
    const rota = String(window.__rota14 ? window.__rota14() : ''), linha = (rotulo) => $$('.d14-linha').find((p) => p.firstChild && p.firstChild.textContent.trim() === rotulo);
    if (rota === 'config') { const m = linha('Meta da semana'), p = linha('Prova'); if (m) $('span', m).textContent = E.meta ? E.meta + ' questões' : 'sem meta'; if (p) $('span', p).textContent = E.prova || 'a escolher'; }
    if (novo && rota === 'flashcards') { const s = $('.d14-sub'), r = linha('Para revisar hoje'); if (s) s.textContent = 'Cartões de todas as matérias, para memorizar.'; if (r) $('span', r).textContent = '0'; }
    const pp = $$('.pp14 .pp14-l');
    if (pp[0]) $('span', pp[0]).textContent = E.prova || 'a escolher';
    if (novo && pp[1]) $('span', pp[1]).textContent = '0';
    if (novo && raiz.dataset.tela === 'simulados' && !$('.vz17')) { const cab = $('.sim-cab'); if (cab) cab.insertAdjacentHTML('afterend', '<p class="vz17">Você ainda não fez nenhum simulado. O primeiro começa pelo cartão da sua prova, no Início.</p>'); }
    if (raiz.dataset.tela !== 'simulados') $$('.vz17').forEach((n) => n.remove());
    fora();
  }
  document.addEventListener('click', () => setTimeout(sincroniza, 30));
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') setTimeout(sincroniza, 30); });

  const pistaDeAntes = window.provaPista14;
  window.provaPista14 = (nome) => { E.prova = nome; if (novo) pistaVazia(); else pistaDeAntes(nome); };

  if (novo) {
    perguntaProva(); zeraPrep(); pistaVazia();
    if (flNum) flNum.textContent = 'Conhecer os cartões';
  }
  desenhaCont(); desenhaMeta(); sincroniza();
  window.__aluno17 = { estado: () => ({ ...E, novo, comecou: E.comecou ? { ...E.comecou } : null }) };
})();
