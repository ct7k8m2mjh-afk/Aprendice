import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { saiDaConta } from '../estado/conta';
import { atualiza, useEstado } from '../estado/loja';
import { pegaConta, sair, useConta } from '../estado/sessao';
import { semana } from '../logica/estatisticas';
import { Icone } from './Icone';

/**
 * Meu perfil no topo (dono, 12/12/2026: "vamos tirar esta aba de meu perfil e colocar ela em um pequeno quadrado que
 * aparecerá se o usuário clicar em cima do nome de usuário dele"; "use apenas informações sobre o perfil pessoal").
 * O nome do aluno com uma seta para baixo abre um painel pequeno, logo abaixo, só com o que é pessoal e indispensável:
 * nome, e-mail, meta semanal, Configurações e Sair da conta. Provas-alvo e datas ficam no Início; a região, no filtro
 * das questões; excluir a conta, em Configurações.
 * Fecha com Esc, com um clique fora, quando o foco sai dele, ao trocar de tela e ao clicar de novo no nome; o que
 * estiver digitado é gravado ao fechar.
 */
export function MenuPerfil() {
  const e = useEstado();
  const p = e.perfil;
  const loc = useLocation();
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => { setAberto(false); }, [loc.pathname]);
  useEffect(() => {
    if (!aberto) return;
    const fora = (ev: PointerEvent) => { if (!raiz.current?.contains(ev.target as Node)) setAberto(false); };
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); setAberto(false); botao.current?.focus(); } };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);
  // a largura do grupo da direita (Dia/Noite + este botão) vai para o topo, que reserva o mesmo espaço dos dois lados
  // e mantém a busca no centro com qualquer nome (estilo/app.css, --topo-dir)
  const tem = !!p;
  useLayoutEffect(() => {
    const grupo = raiz.current?.parentElement;
    const topo = grupo?.closest<HTMLElement>('.topo');
    if (!grupo || !topo || !botao.current || typeof ResizeObserver === 'undefined') return;
    const mede = () => {
      let ini = Infinity, fim = -Infinity;
      for (const f of Array.from(grupo.children) as HTMLElement[]) {
        if (!f.offsetWidth) continue;
        const r = f.getBoundingClientRect();
        ini = Math.min(ini, r.left); fim = Math.max(fim, r.right);
      }
      if (fim > ini) topo.style.setProperty('--topo-dir', Math.ceil(fim - ini) + 'px');
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(botao.current);
    return () => { ro.disconnect(); topo.style.removeProperty('--topo-dir'); };
  }, [tem]);
  if (!p) return null;
  const nome = p.nome || 'Estudante';
  const primeiro = nome.trim().split(/\s+/)[0];

  return (
    <div className="mpf" ref={raiz} onBlur={(ev) => { if (ev.relatedTarget && !raiz.current?.contains(ev.relatedTarget as Node)) setAberto(false); }}>
      <button ref={botao} type="button" className="perfil-chip" aria-haspopup="dialog" aria-expanded={aberto} aria-controls="mpf-painel"
        aria-label={`${primeiro}: meu perfil`} title="Meu perfil" onClick={() => setAberto(!aberto)}>
        <span className="avatar" aria-hidden>{nome.trim().charAt(0).toUpperCase()}</span>
        <span className="nome">{primeiro}</span>
        <Icone nome="baixo" tam={16} className="mpf-seta" />
      </button>
      {aberto && <Painel aoFechar={() => setAberto(false)} />}
    </div>
  );
}

const METAS = [70, 100, 150, 200, 300];

function Painel({ aoFechar }: { aoFechar: () => void }) {
  const e = useEstado();
  const p = e.perfil!;
  const nav = useNavigate();
  const conta = useConta();
  const naNuvem = conta.fase !== 'local';
  const painel = useRef<HTMLDivElement>(null);
  const [nome, setNome] = useState(p.nome);
  const [email, setEmail] = useState(p.email);
  const [salvo, setSalvo] = useState(false);
  const sem = semana(e);
  const meta = p.meta || 150;
  // o foco entra no painel ao abrir (leitor de tela e teclado seguem dali)
  useEffect(() => { painel.current?.focus(); }, []);
  useEffect(() => {
    if (!salvo) return;
    const t = setTimeout(() => setSalvo(false), 2000);
    return () => clearTimeout(t);
  }, [salvo]);
  const grava = () => {
    const n = nome.trim() || 'Estudante';
    const m = email.trim();
    setNome(n);
    if (n === p.nome && (naNuvem || m === p.email)) return;
    atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, nome: n, ...(naNuvem ? {} : { email: m }) } } : x));
    setSalvo(true);
  };
  // fechar o painel (clique fora, troca de tela) tira o campo da tela antes de ele perder o foco: grava na saída também
  const ultima = useRef(grava);
  ultima.current = grava;
  useEffect(() => () => ultima.current(), []);
  const mudaMeta = (n: number) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, meta: n } } : x));
  const sai = () => { if (pegaConta().fase === 'local') { atualiza(saiDaConta); nav('/boas-vindas'); } else void sair().then(() => nav('/boas-vindas')); };

  return (
    <div id="mpf-painel" ref={painel} className="mpf-painel" role="dialog" aria-label="Meu perfil" tabIndex={-1}>
      <form className="mpf-campos" onSubmit={(ev) => ev.preventDefault()} onKeyDown={(ev) => { if (ev.key === 'Enter') grava(); }}>
        <div className="campo">
          <div className="mpf-rot-linha"><label htmlFor="mpf-nome">Nome</label><span className="mpf-salvo" role="status">{salvo && <><Icone nome="check" tam={15} /> Salvo</>}</span></div>
          <input id="mpf-nome" value={nome} onChange={(ev) => setNome(ev.target.value)} onBlur={grava} autoComplete="given-name" enterKeyHint="done" />
        </div>
        <div className="campo">
          <label htmlFor="mpf-email">E-mail</label>
          <input id="mpf-email" type="email" value={naNuvem ? conta.email || email : email} onChange={(ev) => setEmail(ev.target.value)} onBlur={grava} autoComplete="email" enterKeyHint="done" readOnly={naNuvem} title={naNuvem ? 'O e-mail é o da sua conta' : undefined} />
        </div>
      </form>

      <div className="mpf-meta">
        <div className="mpf-rot-linha"><span className="mpf-rot" id="mpf-meta-rot">Meta semanal</span><span className="mpf-meta-and num">{sem.semana.toLocaleString('pt-BR')} de {meta} nesta semana</span></div>
        <div className="mpf-meta-ops" role="group" aria-labelledby="mpf-meta-rot">
          {METAS.map((n) => <button key={n} type="button" className="chip num" aria-pressed={meta === n} aria-label={`${n} questões por semana`} onClick={() => mudaMeta(n)}>{n}</button>)}
        </div>
      </div>

      <div className="mpf-acoes">
        <Link to="/config" className="linha-lista" onClick={aoFechar}><Icone nome="config" tam={20} /><span className="tit">Configurações</span><Icone nome="direita" /></Link>
        <button type="button" className="linha-lista" onClick={sai}><Icone nome="sair" tam={20} /><span className="tit">Sair da conta</span></button>
      </div>
      <p className="mpf-nota">{!naNuvem ? 'Os dados ficam só neste aparelho' : conta.papel === 'admin' ? 'Administrador · o que é oculto para o aluno aparece com etiqueta' : conta.sinc === 'ok' ? 'Progresso salvo na sua conta' : 'Progresso salvo neste aparelho · vai para a sua conta quando a internet voltar'}</p>
    </div>
  );
}
