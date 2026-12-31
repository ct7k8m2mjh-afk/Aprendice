import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icone, type NomeIcone } from './Icone';
import { Logo } from './comum';
import { registraPagina } from '../logica/historico';
import { MATERIAS_MENU, materia, type MateriaInfo } from '../dados/materias';
import { atualiza, useEstado } from '../estado/loja';
import { Protecao } from './Protecao';
import { Busca } from '../telas/Busca';
import { MenuPerfil } from './MenuPerfil';
import { destinoAba, destinoAtivo, materiaAtivaNoMenu } from '../logica/navAtiva';

/** Celular e tablet: o tema segue o do aparelho e o seletor Dia/Noite some (dono, 27/11/2026: "no celular é ativado no
 *  próprio dispositivo"). Mesmo critério do CSS (.tema-seg some em ≤640px ou em tela de toque). */
export const TEMA_DO_APARELHO = '(max-width: 640px), (hover: none) and (pointer: coarse)';

export function usaTema() {
  const e = useEstado();
  const pref = e.pref.tema;
  const [sistemaEscuro, setSE] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const f = () => setSE(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const [doAparelho, setDA] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(TEMA_DO_APARELHO).matches);
  useEffect(() => {
    const mq = matchMedia(TEMA_DO_APARELHO);
    const f = () => setDA(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const escuro = doAparelho ? sistemaEscuro : pref === 'escuro' || (pref === 'sistema' && sistemaEscuro);
  useEffect(() => {
    // Dia/Noite troca de uma vez: com as transições de cor ligadas, as abas do caderno piscavam brancas no escuro
    const raiz = document.documentElement;
    const troca = !!raiz.dataset.theme && (raiz.dataset.theme === 'dark') !== escuro;
    if (troca) { raiz.classList.add('trocando-tema'); setTimeout(() => raiz.classList.remove('trocando-tema'), 80); }
    raiz.dataset.theme = escuro ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#1A1712' : '#F5F0E6');
  }, [escuro]);
  return escuro;
}

export function defineTema(t: 'claro' | 'escuro' | 'sistema') { atualiza((e) => ({ ...e, pref: { ...e.pref, tema: t } })); }

/** Dia/Noite segmentado do topo; também na entrada e nas boas-vindas (revisão de 19/11/2026, casca 2). */
export function TemaSeg({ escuro, className = '' }: { escuro: boolean; className?: string }) {
  return (
    <div className={'tema-seg ' + className} role="group" aria-label="Tema claro ou escuro">
      <button aria-pressed={!escuro} onClick={() => defineTema('claro')} title="Tema claro" aria-label="Dia, tema claro"><Icone nome="sol" /><span className="rotulo-t">Dia</span></button>
      <button aria-pressed={escuro} onClick={() => defineTema('escuro')} title="Tema escuro" aria-label="Noite, tema escuro"><Icone nome="lua" /><span className="rotulo-t">Noite</span></button>
    </div>
  );
}

function ItemMateria({ m, atual }: { m: MateriaInfo; atual?: string }) {
  const loc = useLocation();
  // um destino ativo só; a questão para refazer (/m/<m>/q/…?ctx=revisao) é da matéria, não da aba Revisão (dono, 07/12/2026)
  const ativa = destinoAtivo(loc.pathname) === '/materias' && (materiaAtivaNoMenu(loc.pathname, m.id) || atual === m.id);
  return (
    <NavLink to={`/m/${m.id}`} className={() => `item-nav mat m-${m.id}` + (ativa ? ' ativo' : '')} title={m.nome}>
      <Icone nome={`m_${m.id}` as NomeIcone} className="ic-mat" /><span className="rotulo">{m.nome}</span>
    </NavLink>
  );
}

function ItemNav({ para, icone, children, fim, extra, destaque }: { para: string; icone: NomeIcone; children: ReactNode; fim?: boolean; extra?: ReactNode; destaque?: boolean }) {
  const loc = useLocation();
  const ativoExtra = para !== '/materias' && destinoAtivo(loc.pathname) === para;
  return (
    <NavLink to={para} end={fim} className={({ isActive }) => 'item-nav' + (destaque ? ' nav-inicio' : '') + (destaque && isActive ? ' nav-destaque' : '') + (isActive || ativoExtra ? ' ativo' : '')} title={typeof children === 'string' ? children : undefined}>
      <Icone nome={icone} /><span className="rotulo">{children}</span>{extra}
    </NavLink>
  );
}

export function Casca({ children, foco = false }: { children: ReactNode; foco?: boolean }) {
  const e = useEstado();
  const escuro = usaTema();
  const loc = useLocation();
  const [busca, setBusca] = useState(false);
  const [rolou, setRolou] = useState(false);
  const fechado = e.pref.menuFechado;
  // trilho de ícones (641 a 1180 px): o botão do topo esconde a barra inteira e outro, no topo da página, a mostra de novo
  // (protótipo: #b-lado-fecha / .lado-abre); preferência só deste navegador
  const [oculto, setOculto] = useState(() => { try { return localStorage.getItem('ap-trilho-oculto') === '1'; } catch { return false; } });
  const poeOculto = (v: boolean) => { setOculto(v); try { localStorage.setItem('ap-trilho-oculto', v ? '1' : '0'); } catch { /* sem armazenamento */ } };

  useEffect(() => {
    const f = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); setBusca(true); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  useEffect(() => {
    // a barra do topo sobe quando o aluno rola para baixo e volta quando ele rola para cima (dono, 03/12/2026)
    let ultimo = scrollY;
    const f = () => {
      const y = scrollY;
      setRolou(y > 4);
      const d = y - ultimo;
      if (Math.abs(d) < 6) return;
      const raiz = document.documentElement;
      // com o foco na barra ou com o painel do perfil aberto, ela fica
      const foco = document.activeElement?.closest?.('.topo') || document.getElementById('mpf-painel');
      raiz.classList.toggle('topo-escondido', d > 0 && y > 80 && !foco);
      ultimo = y;
    };
    addEventListener('scroll', f, { passive: true });
    return () => { removeEventListener('scroll', f); document.documentElement.classList.remove('topo-escondido'); };
  }, []);
  useEffect(() => { setBusca(false); scrollTo(0, 0); document.documentElement.classList.remove('topo-escondido'); }, [loc.pathname]);
  useEffect(() => { registraPagina(loc.pathname); }, [loc.pathname, loc.key]);

  const mAtual = loc.pathname.match(/^\/m\/(\w+)/)?.[1];
  // ao entrar numa matéria, o site inteiro (menu, abas) assume a cor dela
  const corMateria = mAtual ? materia(mAtual)?.id : undefined;

  return (
    <div className={'casca' + (fechado ? ' menu-fechado' : '') + (oculto ? ' trilho-oculto' : '') + (foco ? ' foco' : '') + (corMateria ? ` em-materia m-${corMateria}` : '')}>
      <a href="#principal" className="sr" onClick={pulaParaConteudo}>Pular para o conteúdo</a>
      <aside className="lado" aria-label="Menu principal">
        <div className="marca">
          <Link to="/" aria-label="Aprendice, ir ao início" data-logo-alvo><Logo risco /></Link>
          <button className="btn-ic" style={{ border: 0, background: 'none' }} onClick={() => atualiza((x) => ({ ...x, pref: { ...x.pref, menuFechado: !fechado } }))}
            aria-label={fechado ? 'Abrir menu' : 'Recolher menu'} title={fechado ? 'Abrir menu' : 'Recolher menu'}>
            <Icone nome={fechado ? 'direita' : 'esquerda'} />
          </button>
          <button className="btn-ic btn-trilho" onClick={() => poeOculto(true)} aria-label="Esconder a barra lateral" title="Esconder a barra">
            <Icone nome="esquerda" />
          </button>
        </div>
        {/* as nove matérias visíveis, todas iguais (pedido do dono, 27/11/2026); numa tela baixa só esta parte rola,
            e Configurações fica sempre à vista */}
        <div className="lado-rolo">
          <nav aria-label="Início e matérias">
            {/* Início em destaque, na cor da marca e com o ícone em relevo (dono, 29/11/2026), só quando é a tela aberta (dono, 02/12/2026) */}
            <ItemNav para="/" icone="inicio" fim destaque>Início</ItemNav>
            {MATERIAS_MENU.map((m) => <ItemMateria key={m.id} m={m} atual={mAtual} />)}
          </nav>
          <div className="grupo" aria-hidden>Estudo</div>
          {/* saem do menu lateral (dono, 02/12/2026): "Matérias" (as nove já estão acima; fica só na barra de baixo do celular),
              "Desempenho" e "Provas e faculdades" (o catálogo fica só dentro de Simulados) */}
          <nav aria-label="Estudo">
            <ItemNav para="/simulados" icone="arquivo">Simulados</ItemNav>
            <ItemNav para="/revisao" icone="camadas">Revisão</ItemNav>
            {/* aba Flashcards, depois de Revisão (dono, 16/12/2026) */}
            <ItemNav para="/flashcards" icone="cartas">Flashcards</ItemNav>
          </nav>
        </div>
        <div className="rodape">
          <ItemNav para="/config" icone="config">Configurações</ItemNav>
        </div>
        {/* sem a meta da semana, a onda verde e o pontilhado no rodapé do menu (dono, 02/12/2026) */}
      </aside>

      <div className="principal">
        <header className={'topo' + (rolou ? ' rolou' : '')}>
          <button className="btn-ic abre-trilho" onClick={() => poeOculto(false)} aria-label="Mostrar a barra lateral" title="Mostrar a barra"><Icone nome="direita" /></button>
          <Link to="/" className="logo-cel" aria-label="Aprendice, ir ao início"><Logo /></Link>
          <button className="busca-btn" onClick={() => setBusca(true)} aria-keyshortcuts="Control+K">
            <Icone nome="busca" tam={20} /><span className="txt">Busque por conteúdos, provas…</span><span className="sr"> (matérias, temas, conteúdos, flashcards e provas)</span><kbd>Ctrl K</kbd>
          </button>
          <div className="direita">
            <TemaSeg escuro={escuro} />
            {/* Meu perfil deixou de ser uma tela: o nome abre um painel pequeno logo abaixo (dono, 12/12/2026) */}
            <MenuPerfil />
          </div>
        </header>
        <main id="principal" className="conteudo-wrap"><Protecao chave={loc.pathname} texto="Não foi possível abrir esta tela.">{children}</Protecao></main>
      </div>

      <nav className="tabs" aria-label="Navegação principal">
        {([['/', 'inicio', 'Início'], ['/materias', 'livro', 'Matérias'], ['/simulados', 'relogio', 'Simulados'], ['/revisao', 'repetir', 'Revisão']] as const).map(([p, ic, t]) => (
          <NavLink key={p} to={p} end={p === '/'} className={() => (p === '/' && destinoAba(loc.pathname) === '/' ? 'nav-destaque ' : '') + (destinoAba(loc.pathname) === p ? 'ativo' : '')}>
            <span className="bolha-ic"><Icone nome={ic} /></span>{t}
          </NavLink>
        ))}
      </nav>
      {busca && <Busca aoFechar={() => setBusca(false)} />}
    </div>
  );
}

/** "Pular para o conteúdo": com o HashRouter, o #principal seria lido como rota (e caía em "Página não encontrada");
 *  o foco vai para o conteúdo sem mudar de tela (revisão funcional de 15/12/2026). */
function pulaParaConteudo(ev: { preventDefault(): void }) {
  ev.preventDefault();
  const m = document.getElementById('principal');
  if (!m) return;
  m.setAttribute('tabindex', '-1');
  m.style.outline = 'none';
  m.focus();
  m.addEventListener('blur', () => { m.removeAttribute('tabindex'); m.style.outline = ''; }, { once: true });
}
