import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { salvaDataProva } from '../ui/DataProvaNoLugar';
import { saiDaConta } from '../estado/conta';
import { excluirConta, pegaConta, sair, useConta } from '../estado/sessao';
import { atualiza, useEstado } from '../estado/loja';
import { Barra, cap, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { JanelaProvas } from '../ui/JanelaProvas';
import { SeletorMinhaRegiao, useRegiao } from '../ui/FiltroRegiao';
import { descreveFiltro } from '../logica/regiao';
import { diaDaData, diasEntre, proximaProva } from '../logica/revisao';
import { CATALOGO } from '../dados/provas';
import { nomeProva } from '../ui/revisao/AgendaRevisao';
import { semana } from '../logica/estatisticas';

/**
 * Meu perfil (redesenho de 12/12/2026, pedido do dono: "organize as informações, deixe mais legível, poupe informações
 * desnecessárias, seja direto nas funcionalidades"). Três blocos, do que mais muda o estudo ao que menos muda:
 *  1. Provas-alvo: cada prova com a sua data na mesma linha, e a região das questões (que vem dessas provas) no pé;
 *  2. Meta semanal: o andamento da semana e a escolha da meta;
 *  3. Conta: nome, e-mail, Configurações, Privacidade, sair e excluir.
 * O catálogo de provas abre na janela "Provas que você vai fazer" (a mesma do Início), em vez de ficar aberto na tela.
 */
export function Perfil() {
  useTitulo('Perfil');
  const e = useEstado();
  const p = e.perfil!;
  const conta = useConta();
  const naNuvem = conta.fase !== 'local';

  return (
    <div className="conteudo estreito perfil">
      <div className="titulo-pag perfil-cab">
        <span className="avatar grande" aria-hidden>{(p.nome || 'E').charAt(0).toUpperCase()}</span>
        <div><h1>{p.nome}</h1><p className="sub">{!naNuvem ? 'Os dados ficam só neste aparelho' : conta.papel === 'admin' ? 'Administrador · o que é oculto para o aluno aparece com etiqueta' : conta.sinc === 'ok' ? 'Progresso salvo na sua conta' : 'Progresso salvo neste aparelho · vai para a sua conta quando a internet voltar'}</p></div>
      </div>

      <div className="pf-grade">
        <ProvasAlvo />
        <div className="pf-lado">
          <MetaSemanal />
          <Conta />
        </div>
      </div>
    </div>
  );
}

const DATA_LONGA = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Quanto falta para a prova, na etiqueta da linha. */
function falta(dias: number): string {
  if (dias > 1) return `faltam ${dias.toLocaleString('pt-BR')} dias`;
  return dias === 1 ? 'falta 1 dia' : dias === 0 ? 'é hoje' : 'já passou';
}

/** Provas-alvo com a data de cada uma (a agenda da revisão conta a partir da mais próxima; comando 24, fase 2) e a
 *  região das questões, que vem dessas provas. */
function ProvasAlvo() {
  const e = useEstado();
  const p = e.perfil!;
  const datas = p.datasProva || {};
  const rg = useRegiao();
  const [janela, setJanela] = useState(false);
  const [trocaRegiao, setTrocaRegiao] = useState(false);
  const { hash } = useLocation();
  // depois do scrollTo(0, 0) da casca (que roda depois deste efeito, por ser o pai): sem o atraso o link caía no topo (revisão 02/12)
  useEffect(() => {
    if (hash !== '#datas-prova' && hash !== '#provas-alvo') return;
    // desconta a barra fixa do topo (no computador ela cobria o título do bloco) e repete depois que o alinhamento da
    // grade e as entradas animadas assentam a página (a altura acima do bloco muda nesse meio tempo)
    const vai = () => {
      const el = document.getElementById('datas-prova'); if (!el) return;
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
  const agora = Date.now();
  const prox = proximaProva(p.provasAlvo, datas);
  const tem = p.provasAlvo.length > 0;

  return (
    <section className="bloco pf-provas" id="datas-prova" aria-labelledby="pf-provas-tit">
      <div className="cab-sec pf-cab">
        <h2 id="pf-provas-tit">Provas-alvo</h2>
        {tem && <button type="button" className="btn sec peq" aria-haspopup="dialog" onClick={() => setJanela(true)}>Escolher provas</button>}
      </div>

      {tem ? (
        <>
          <ul className="dp-lista pf-lista">
            {p.provasAlvo.map((id) => {
              const c = CATALOGO.find((x) => x.id === id);
              const nome = nomeProva(id);
              const dia = diaDaData(datas[id]);
              const dias = dia == null ? null : diasEntre(agora, dia);
              const ehProx = prox?.id === id;
              return (
                <li key={id}>
                  <label className="dp-nome" htmlFor={'dp-' + id}>{nome}{c && c.instituicao !== nome && <small>{c.instituicao}</small>}</label>
                  {dias != null && (
                    <span className={'etq num pf-falta' + (dias < 0 ? ' aviso' : '')}>
                      {ehProx && <><i className="pf-ponto" aria-hidden /><span className="sr">Próxima prova: </span></>}{falta(dias)}
                    </span>
                  )}
                  <input id={'dp-' + id} type="date" value={datas[id] || ''} aria-label={`Data da prova ${nome}`} onChange={(ev) => salvaDataProva(id, ev.target.value)} />
                </li>
              );
            })}
          </ul>
          <p className="pf-nota" role="status">
            {prox
              ? <><i className="pf-ponto" aria-hidden />A revisão é contada a partir de <b>{nomeProva(prox.id)}</b>, em {DATA_LONGA.format(prox.dia)}.</>
              : 'Informe a data de cada prova: a revisão aperta o ritmo conforme a mais próxima chega.'}
          </p>
        </>
      ) : (
        <div className="pf-vazio">
          <p className="miolo">Escolha as provas que você vai fazer. O site passa a priorizar o que elas cobram.</p>
          <button type="button" className="btn" aria-haspopup="dialog" onClick={() => setJanela(true)}>Escolher provas</button>
        </div>
      )}

      <div className="pf-regiao">
        <div className="pf-regiao-linha">
          <p className="dp-nome">Região das questões<small>{rg.minhas.length
            ? <>{cap(descreveFiltro('minha', rg.minhas))}{rg.automatica ? ', pelas suas provas-alvo' : ''}</>
            : 'Todas as regiões'}</small></p>
          <button type="button" className="btn sec peq" aria-expanded={trocaRegiao} aria-controls="pf-regiao-sel" onClick={() => setTrocaRegiao(!trocaRegiao)}>{trocaRegiao ? 'Fechar' : 'Trocar'}</button>
        </div>
        {trocaRegiao && <div id="pf-regiao-sel"><SeletorMinhaRegiao semTitulo /></div>}
      </div>

      {janela && <JanelaProvas e={e} aoFechar={() => setJanela(false)} />}
    </section>
  );
}

const METAS = [70, 100, 150, 200, 300];

/** Meta de questões por semana e o andamento da semana (a meta saiu do menu lateral; dono, 02/12/2026). */
function MetaSemanal() {
  const e = useEstado();
  const p = e.perfil!;
  const sem = semana(e);
  const meta = p.meta || 150;
  const muda = (n: number) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, meta: n } } : x));
  return (
    <section className="bloco pf-meta" aria-labelledby="pf-meta-tit">
      <h2 className="sec-tit" id="pf-meta-tit">Meta semanal</h2>
      <p className="pf-meta-linha num"><b>{sem.semana.toLocaleString('pt-BR')}</b> de {meta} questões nesta semana</p>
      <Barra valor={sem.semana / meta} rotulo="Andamento da meta da semana" />
      <p className="pf-meta-dias num">hoje {sem.hoje} · ontem {sem.ontem}</p>
      <div className="chips pf-meta-ops" role="group" aria-label="Questões por semana">
        {METAS.map((n) => <button key={n} type="button" className="chip num" aria-pressed={meta === n} aria-label={`${n} questões por semana`} onClick={() => muda(n)}>{n}</button>)}
      </div>
    </section>
  );
}

/** Nome e e-mail (gravam ao sair do campo, sem botão), os caminhos da conta e, por último, sair e excluir. */
function Conta() {
  const e = useEstado();
  const p = e.perfil!;
  const nav = useNavigate();
  const conta = useConta();
  const naNuvem = conta.fase !== 'local';
  const [nome, setNome] = useState(p.nome);
  const [email, setEmail] = useState(p.email);
  const [salvo, setSalvo] = useState(false);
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
  const sai = () => { if (pegaConta().fase === 'local') { atualiza(saiDaConta); nav('/boas-vindas'); } else void sair().then(() => nav('/boas-vindas')); };

  return (
    <section className="bloco pf-conta" aria-labelledby="pf-conta-tit">
      <div className="cab-sec pf-cab">
        <h2 id="pf-conta-tit">Conta</h2>
        <span className="pf-salvo" role="status">{salvo && <><Icone nome="check" tam={15} /> Salvo</>}</span>
      </div>
      <form className="pf-campos" onSubmit={(ev) => ev.preventDefault()} onKeyDown={(ev) => { if (ev.key === 'Enter') (ev.target as HTMLElement).blur(); }}>
        <div className="campo"><label htmlFor="pf-nome">Nome</label><input id="pf-nome" value={nome} onChange={(ev) => setNome(ev.target.value)} onBlur={grava} autoComplete="given-name" enterKeyHint="done" /></div>
        <div className="campo"><label htmlFor="pf-email">E-mail</label><input id="pf-email" type="email" value={naNuvem ? conta.email || email : email} onChange={(ev) => setEmail(ev.target.value)} onBlur={grava} autoComplete="email" enterKeyHint="done" readOnly={naNuvem} title={naNuvem ? 'O e-mail é o da sua conta' : undefined} /></div>
      </form>

      <div className="pf-acoes">
        <Link to="/config" className="linha-lista"><Icone nome="config" /><span className="pf-acao-txt"><span className="tit">Configurações</span><span className="det">Tema, cópia do progresso e atalhos</span></span><Icone nome="direita" /></Link>
        <Link to="/privacidade" state={{ voltar: '/perfil' }} className="linha-lista"><Icone nome="escudo" /><span className="pf-acao-txt"><span className="tit">Privacidade</span></span><Icone nome="direita" /></Link>
        <button type="button" className="linha-lista" onClick={sai}><Icone nome="sair" /><span className="pf-acao-txt"><span className="tit">Sair da conta</span><span className="det">{naNuvem ? 'Seu progresso fica guardado na conta' : 'Seu progresso continua neste aparelho'}</span></span></button>
        <ExcluirConta />
      </div>
    </section>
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
  if (!aberto) {
    return (
      <button type="button" className="linha-lista pf-excluir" onClick={() => setAberto(true)}>
        <Icone nome="lixo" /><span className="pf-acao-txt"><span className="tit">Excluir minha conta</span><span className="det">{local ? 'Apaga o perfil e o progresso deste aparelho' : 'Apaga a conta e todos os seus dados'}</span></span>
      </button>
    );
  }
  return (
    <form className="confirma-zera pf-confirma" aria-labelledby="exc-tit" onSubmit={(ev) => { ev.preventDefault(); void exclui(); }}>
      <p><b id="exc-tit">Excluir sua conta?</b> {local
        ? 'O perfil, as provas-alvo, as datas, a meta, todo o progresso e as cópias de segurança deste aparelho serão apagados. Não dá para desfazer.'
        : 'A conta, o perfil, as provas-alvo, as datas, a meta e todo o progresso serão apagados da nuvem e deste aparelho. Não dá para desfazer: para voltar a estudar, será preciso criar outra conta. Para guardar uma cópia, baixe o progresso em Configurações antes.'}</p>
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
  );
}
