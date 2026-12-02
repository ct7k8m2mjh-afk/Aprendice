import { Link, useLocation, useNavigate } from 'react-router-dom';
import { saiDaConta } from '../estado/conta';
import { excluirConta, pegaConta, sair, useConta } from '../estado/sessao';
import { useEffect, useState } from 'react';
import { atualiza, useEstado } from '../estado/loja';
import { useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { EscolhaProvas } from './EscolhaProvas';
import { SeletorMinhaRegiao, useRegiao } from '../ui/FiltroRegiao';
import { descreveFiltro } from '../logica/regiao';
import { diasEntre, proximaProva } from '../logica/revisao';
import { CATALOGO } from '../dados/provas';
import { plural } from '../ui/comum';
import { nomeProva } from '../ui/revisao/AgendaRevisao';
import { semana } from '../logica/estatisticas';

export function Perfil() {
  useTitulo('Perfil');
  const e = useEstado();
  const nav = useNavigate();
  const p = e.perfil!;
  const [nome, setNome] = useState(p.nome);
  const [email, setEmail] = useState(p.email);
  const [salvo, setSalvo] = useState(false);
  const rg = useRegiao();
  const sem = semana(e);
  const conta = useConta();
  const naNuvem = conta.fase !== 'local';
  const muda = (f: Partial<typeof p>) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, ...f } } : x));

  return (
    <div className="conteudo estreito">
      <div className="titulo-pag perfil-cab">
        <span className="avatar grande" aria-hidden>{(p.nome || 'E').charAt(0).toUpperCase()}</span>
        <div><h1>{p.nome}</h1><p className="sub">{!naNuvem ? 'Os dados ficam só neste aparelho' : conta.papel === 'admin' ? 'Administrador · o que é oculto para o aluno aparece com etiqueta' : conta.sinc === 'ok' ? 'Progresso salvo na sua conta' : 'Progresso salvo neste aparelho · vai para a sua conta quando a internet voltar'}</p></div>
      </div>

      <section className="bloco">
        <h2 className="sec-tit">Seus dados</h2>
        <form className="grade g2" onSubmit={(ev) => { ev.preventDefault(); muda(naNuvem ? { nome: nome.trim() || 'Estudante' } : { nome: nome.trim() || 'Estudante', email: email.trim() }); setSalvo(true); setTimeout(() => setSalvo(false), 2000); }}>
          <div className="campo"><label htmlFor="pf-nome">Nome</label><input id="pf-nome" value={nome} onChange={(ev) => setNome(ev.target.value)} autoComplete="given-name" /></div>
          <div className="campo"><label htmlFor="pf-email">E-mail</label><input id="pf-email" type="email" value={naNuvem ? conta.email || email : email} onChange={(ev) => setEmail(ev.target.value)} autoComplete="email" readOnly={naNuvem} title={naNuvem ? 'O e-mail é o da sua conta' : undefined} /></div>
          <div><button className="btn sec" type="submit">{salvo ? <><Icone nome="check" /> Salvo</> : 'Salvar'}</button></div>
        </form>
      </section>

      <section className="bloco secao" id="provas-alvo">
        <h2 className="sec-tit">Provas-alvo</h2>
        <p className="miolo" style={{ marginBottom: 14 }}>Esta lista orienta o plano do dia, a região das suas questões e o filtro “Minhas provas-alvo” dos simulados.</p>
        <EscolhaProvas valor={p.provasAlvo} aoMudar={(v) => muda({ provasAlvo: v })} />
      </section>

      <DatasProva />

      <section className="bloco secao">
        <h2 className="sec-tit">Região das minhas provas</h2>
        <p className="miolo" style={{ marginBottom: 14 }}>{rg.minhas.length
          ? <>Você pratica com questões de <b>{descreveFiltro('minha', rg.minhas)}</b>{rg.automatica ? ', pelas suas provas-alvo' : ''}. Nas listas de questões, os filtros permitem trocar para outra região ou ver todas.</>
          : 'Sem provas-alvo nem região escolhida, você pratica com as questões de todas as regiões.'}</p>
        <SeletorMinhaRegiao semTitulo />
      </section>

      <section className="bloco secao">
        <h2 className="sec-tit">Meta semanal</h2>
        {/* a meta saiu do menu lateral (dono, 02/12/2026): o andamento da semana aparece aqui */}
        <p className="miolo num" style={{ marginBottom: 14 }}>Nesta semana: <b>{sem.semana} de {p.meta || 150}</b> questões ({Math.min(100, Math.round((sem.semana / (p.meta || 150)) * 100))}%) · hoje {sem.hoje} · ontem {sem.ontem}</p>
        <div className="chips">
          {[70, 100, 150, 200, 300].map((n) => <button key={n} className="chip num" aria-pressed={p.meta === n} onClick={() => muda({ meta: n })}>{n} questões</button>)}
        </div>
      </section>

      <section className="secao perfil-pe">
        <Link to="/desempenho" className="btn sec"><Icone nome="barras" /> Meu desempenho</Link>
        <Link to="/config" className="btn sec"><Icone nome="config" /> Configurações e meus dados</Link>
        <button className="btn fantasma" onClick={() => { if (pegaConta().fase === 'local') { atualiza(saiDaConta); nav('/boas-vindas'); } else void sair().then(() => nav('/boas-vindas')); }}>
          <Icone nome="sair" /> Sair da conta
        </button>
      </section>
      <p className="fraco" style={{ fontSize: 14, marginTop: 10 }}>{pegaConta().fase === 'local'
        ? 'Sair não apaga nada. O progresso, as provas-alvo, as datas e a meta continuam salvos neste aparelho e voltam quando você entrar novamente com o mesmo e-mail.'
        : 'Sair não apaga nada. O progresso, as provas-alvo, as datas e a meta ficam guardados na sua conta e voltam quando você entrar novamente, neste ou em outro aparelho.'} <Link to="/privacidade">Privacidade</Link></p>

      <ExcluirConta />
    </div>
  );
}

const PALAVRA = 'EXCLUIR';

/** Excluir minha conta (LGPD; decisão do dono, 20/11/2026): duas etapas — abrir o aviso e confirmar escrevendo a palavra. */
function ExcluirConta() {
  const conta = useConta();
  const nav = useNavigate();
  const local = conta.fase === 'local';
  const [aberto, setAberto] = useState(false);
  const [txt, setTxt] = useState('');
  const [erro, setErro] = useState('');
  const [indo, setIndo] = useState(false);
  const pode = txt.trim().toUpperCase() === PALAVRA && !indo;
  const fecha = () => { setAberto(false); setTxt(''); setErro(''); };
  const exclui = async () => {
    if (!pode) return;
    setIndo(true); setErro('');
    const r = await excluirConta();
    setIndo(false);
    if (r) { setErro(r); return; }
    nav('/boas-vindas', { replace: true });
  };
  return (
    <section className="bloco secao exclui-conta" aria-labelledby="exc-tit">
      <h2 className="sec-tit" id="exc-tit">Excluir minha conta</h2>
      {!aberto ? (
        <>
          <p className="miolo">{local
            ? 'Apaga o perfil e todo o progresso guardados neste aparelho. Não dá para desfazer.'
            : 'Apaga a sua conta e todos os seus dados, na nuvem e neste aparelho: e-mail, perfil de estudo e progresso. Não dá para desfazer.'}</p>
          <div><button className="btn fantasma exc-abre" onClick={() => setAberto(true)}><Icone nome="lixo" /> Excluir minha conta</button></div>
        </>
      ) : (
        <form className="confirma-zera" onSubmit={(ev) => { ev.preventDefault(); void exclui(); }}>
          <p><b>Excluir sua conta?</b> {local
            ? 'O perfil, as provas-alvo, as datas, a meta, todo o progresso e as cópias de segurança deste aparelho serão apagados.'
            : 'A conta, o perfil, as provas-alvo, as datas, a meta e todo o progresso serão apagados da nuvem e deste aparelho. Esta ação não pode ser desfeita: para voltar a estudar, será preciso criar outra conta. Se quiser guardar uma cópia, baixe o progresso em Configurações antes de continuar.'}</p>
          <div className="campo">
            <label htmlFor="exc-conf">Para confirmar, escreva {PALAVRA}</label>
            <input id="exc-conf" value={txt} onChange={(ev) => setTxt(ev.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} autoFocus />
          </div>
          {erro && <p className="exc-erro" role="alert">{erro}</p>}
          <div className="fc-acoes">
            <button type="button" className="btn sec" onClick={fecha}>Cancelar</button>
            <button type="submit" className="btn perigo" disabled={!pode}>{indo ? 'Excluindo…' : 'Excluir conta'}</button>
          </div>
        </form>
      )}
    </section>
  );
}

const DATA_LONGA = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Datas das provas-alvo (comando 24, fase 2): a agenda da revisão conta a partir da próxima. */
function DatasProva() {
  const e = useEstado();
  const p = e.perfil!;
  const datas = p.datasProva || {};
  const { hash } = useLocation();
  // depois do scrollTo(0, 0) da casca (que roda depois deste efeito, por ser o pai): sem o atraso o link caía no topo (revisão 02/12)
  useEffect(() => {
    if (hash !== '#datas-prova' && hash !== '#provas-alvo') return;
    // desconta a barra fixa do topo (no computador ela cobria o título do bloco) e repete depois que o alinhamento da
    // grade e as entradas animadas assentam a página (a altura acima do bloco muda nesse meio tempo)
    const vai = () => {
      const el = document.getElementById(hash.slice(1)); if (!el) return;
      const topo = document.querySelector('.topo')?.getBoundingClientRect().height || 0;
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - topo - 16 });
    };
    // enquanto a página assenta, a ancoragem de rolagem do navegador compensava as mudanças de altura acima e empurrava o
    // bloco para baixo da barra do topo: desligada só nesse intervalo
    const raiz = document.documentElement;
    raiz.style.overflowAnchor = 'none';
    const ts = [120, 500, 1000, 1600].map((ms) => setTimeout(vai, ms));
    const fim = setTimeout(() => { raiz.style.overflowAnchor = ''; }, 2500);
    return () => { ts.forEach(clearTimeout); clearTimeout(fim); raiz.style.overflowAnchor = ''; };
  }, [hash]);
  const muda = (id: string, v: string) => atualiza((x) => {
    if (!x.perfil) return x;
    const d = { ...(x.perfil.datasProva || {}) };
    if (v) d[id] = v; else delete d[id];
    return { ...x, perfil: { ...x.perfil, datasProva: d } };
  });
  const prox = proximaProva(p.provasAlvo, datas);
  return (
    <section className="bloco secao" id="datas-prova" style={{ scrollMarginTop: 80 }}>
      <h2 className="sec-tit">Datas das provas</h2>
      <p className="miolo" style={{ marginBottom: 14 }}>A revisão é contada a partir da sua próxima prova: quanto mais perto ela estiver, menor o intervalo entre as revisões. Sem data, vale a escala de 1, 3 e 7 dias.</p>
      {p.provasAlvo.length ? (
        <ul className="dp-lista">
          {p.provasAlvo.map((id) => {
            const c = CATALOGO.find((x) => x.id === id);
            return (
              <li key={id}>
                <label className="dp-nome" htmlFor={'dp-' + id}>{nomeProva(id)}{c && c.instituicao !== nomeProva(id) && <small>{c.instituicao}</small>}</label>
                <input id={'dp-' + id} type="date" value={datas[id] || ''} onChange={(ev) => muda(id, ev.target.value)} />
              </li>
            );
          })}
        </ul>
      ) : <p className="fraco" style={{ fontSize: 15 }}>Escolha suas provas-alvo acima para informar as datas.</p>}
      {prox && <p className="dp-prox" role="status">A agenda conta a partir de <b>{nomeProva(prox.id)}</b>, em {DATA_LONGA.format(prox.dia)}: faltam {plural(diasEntre(Date.now(), prox.dia), 'dia', 'dias')}.</p>}
    </section>
  );
}
