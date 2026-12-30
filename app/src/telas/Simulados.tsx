import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOGO } from '../dados/provas';
import { useIndiceProvas } from '../dados/provasCompletas';
import type { MapaBrasil } from '../dados/mapaBrasil';
import { atualiza, useEstado } from '../estado/loja';
import { emAndamento, retomaSimulado } from '../logica/simuladosAndamento';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { FiltroRegiaoChips, useRegiao } from '../ui/FiltroRegiao';
import { useMateria } from '../dados/conteudo';
import { MATERIAS_ATIVAS } from '../dados/materias';
import { descreveFiltro, filtraRegiao } from '../logica/regiao';
import { QTDS_CONTEUDO, entraNoSimuladoConteudo } from '../logica/simulados';
import { LINKS_DO_CATALOGO, enderecoDaCorrecao, ingressos, linhasDosSimulados, montaInstituicoes } from '../logica/mapaProvas';
import type { MateriaId } from '../dados/tipos';
import { MapaProvas, type MapaProvasApi } from '../ui/simulados/MapaProvas';
import { BlocoConteudo } from '../ui/simulados/BlocoConteudo';
import { SeusSimulados } from '../ui/simulados/SeusSimulados';
import { MeusResultados } from '../ui/simulados/MeusResultados';

/** O contorno dos estados é grande (230 KB): chega num pedaço à parte, só quando o aluno abre a aba Simulados.
 *  undefined: carregando; null: não chegou. */
function useMapaBrasil(): MapaBrasil | null | undefined {
  const [m, setM] = useState<MapaBrasil | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    import('../dados/mapaBrasil').then((x) => { if (vivo) setM(x.MAPA); }, () => { if (vivo) setM(null); });
    return () => { vivo = false; };
  }, []);
  return m;
}

/**
 * A aba Simulados (pedido do Aaron, 24/12/2026: a tela "Simulados no mapa" da proposta, ligada às telas do site).
 * De cima para baixo: o mapa do Brasil, onde o aluno acha a prova e o ano (o botão leva à tela de preparo do simulado
 * ou retoma o que estava parado); o simulado por conteúdo; os simulados do aluno; e os resultados.
 * Rodadas 30, 38 e 39 da proposta (aprovadas pelo Aaron, 27 a 29/12/2026): o marca-texto de lima fica só no título do
 * mapa; quem ainda não escolheu provas-alvo vê "Prova nacional" no cartão; embaixo do cartão, os estados com prova; e
 * "Meus resultados", antes do primeiro simulado, é um ingresso em branco que leva de volta à busca do mapa.
 *
 * Endereços que chegam aqui e continuam valendo:
 * - /simulados?prova=<id do catálogo>&ano=<ano>: o mapa abre já na prova e no ano (o Início manda para cá);
 * - /simulados?aba=conteudo[&m=<matéria>&n=<quantidade>]: a escolha de conteúdos do simulado por conteúdo;
 * - /simulados?aba=historico e /simulados#meus-resultados: a tela desce até "Meus resultados";
 * - ?q=<texto>: a busca do cartão do mapa, guardada no endereço (o Voltar do navegador devolve a mesma busca);
 * - ?r=<região>: era o filtro de região da lista antiga; o mapa faz esse papel, então é lido e não muda nada.
 */
export function Simulados() {
  useTitulo('Simulados');
  const indice = useIndiceProvas();
  const mapa = useMapaBrasil();
  const e = useEstado();
  const nav = useNavigate();
  const [qs] = useSearchParams();
  const { hash } = useLocation();
  const alvos = e.perfil?.provasAlvo;
  const lista = useMemo(() => (indice && mapa ? montaInstituicoes(indice, CATALOGO, mapa, alvos || []) : []), [indice, mapa, alvos]);
  const andamentos = useMemo(() => emAndamento({ simulado: e.simulado, simuladosPendentes: e.simuladosPendentes }), [e.simulado, e.simuladosPendentes]);
  const feitos = e.simuladosFeitos;
  const linhas = useMemo(() => linhasDosSimulados(andamentos, feitos), [andamentos, feitos]);
  const tres = useMemo(() => ingressos(feitos).lista, [feitos]);
  const [aberto, setAberto] = useState<number | null>(null);
  const oMapa = useRef<MapaProvasApi>(null);
  const noConteudo = qs.get('aba') === 'conteudo';
  const pronto = !!indice && mapa !== undefined;
  // ?aba=historico e #meus-resultados: a tela desce até os resultados (onde o histórico mora agora)
  const querResultados = !noConteudo && (qs.get('aba') === 'historico' || hash === '#meus-resultados');
  const desce = (suave: boolean) => {
    const el = document.getElementById('meus-resultados');
    if (!el) return;
    const semMovimento = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: suave && !semMovimento ? 'smooth' : 'auto' });
  };
  useEffect(() => {
    if (!querResultados || !pronto) return;
    desce(false);
    document.getElementById('meus-resultados')?.focus({ preventScroll: true });
  }, [querResultados, pronto]);

  if (noConteudo) return (
    <div className="conteudo sbr">
      <div className="sbr-etapa">
        <Link className="sbr-volta" to="/simulados" aria-label="Voltar para os simulados"><Icone nome="esquerda" tam={20} /></Link>
        <h1 className="sbr-tt">Simulado <span className="sbr-t2">por conteúdo</span></h1>
      </div>
      <EscolhaConteudo />
    </div>
  );
  if (!pronto) return <div className="conteudo"><Carregando /></div>;

  const continua = (chave: string) => { atualiza((x) => retomaSimulado(x, chave)); nav('/simulado/agora'); };
  // o resultado entre os três ingressos abre ali embaixo; os mais antigos abrem a tela de resultado, para nenhum se perder
  const veResultado = (ts: number) => {
    if (!tres.some((x) => x.ts === ts)) { nav(enderecoDaCorrecao(ts)); return; }
    setAberto(ts);
    desce(true);
  };
  // "Escolher uma prova", no ingresso em branco de "Meus resultados": de volta ao mapa do Brasil, com o cursor na busca
  const escolheProva = () => {
    if (oMapa.current) { oMapa.current.irParaBusca(); return; }
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="conteudo sbr">
      {/* o menu já diz onde o aluno está; o h1 fica para leitores de tela */}
      <h1 className="sr">Simulados</h1>
      {mapa && lista.length ? <MapaProvas ref={oMapa} mapa={mapa} lista={lista} feitos={feitos} andamentos={andamentos} /> : (
        <div className="vazio sbr-bloco">
          <h2>Não foi possível carregar as provas</h2>
          <p>Verifique sua conexão e recarregue a página.</p>
        </div>
      )}
      {/* data-gt-livre: estes blocos guardam o espaço do desenho aprovado (22 px), sem ir para a linha do caderno (ui/gradeTexto) */}
      {LINKS_DO_CATALOGO && <p className="sbr-todas" data-gt-livre=""><Link to="/provas">Todas as {CATALOGO.length} faculdades</Link></p>}
      <div className="sbr-l2" data-gt-livre="">
        <BlocoConteudo />
        <SeusSimulados linhas={linhas} aberto={tres.length ? (aberto !== null && tres.some((x) => x.ts === aberto) ? aberto : tres[0].ts) : null} aoContinuar={continua} aoVerResultado={veResultado} />
      </div>
      <MeusResultados feitos={feitos} aberto={aberto} aoAbrir={setAberto} aoEscolherProva={escolheProva} />
    </div>
  );
}

/** Simulado por conteúdo (pedido do dono, 11/11/2026): matéria, conteúdos e quantidade; questões reais de prova. */
function EscolhaConteudo() {
  // a escolha sobrevive a ir e voltar (Voltar do navegador, migalha): guardada na aba do navegador (revisão 02/12)
  const salvo = useMemo(() => { try { return JSON.parse(sessionStorage.getItem('ap-sim-conteudo') || 'null') as { m: MateriaId; sel: string[]; n: number } | null; } catch { return null; } }, []);
  const ultimaM = useEstado().pref.ultimaMateria as MateriaId | undefined;
  // sem escolha guardada, abre na última matéria estudada (antes abria sempre em Biologia; revisão 02/12)
  const qs = useSearchParams()[0];
  const mUrl = qs.get('m') as MateriaId | null;
  // aberto de dentro de uma matéria ou do bloco "Simulado por conteúdo" (?m=), já começa nela (revisão de caminhos, 02/12)
  const [m, setM] = useState<MateriaId>((mUrl && MATERIAS_ATIVAS.some((x) => x.id === mUrl) ? mUrl : null) || salvo?.m || (MATERIAS_ATIVAS.some((x) => x.id === ultimaM) ? ultimaM! : 'bio'));
  // os conteúdos guardados só valem para a matéria deles: chegando com outra matéria (?m=), a lista começa vazia
  const [sel, setSel] = useState<Set<string>>(() => new Set(salvo && salvo.m === m ? salvo.sel : []));
  // a quantidade escolhida no bloco "Simulado por conteúdo" chega pelo endereço (?n=; pedido do Aaron, 24/12/2026)
  const nUrl = Number(qs.get('n'));
  const [n, setN] = useState<number>((QTDS_CONTEUDO as readonly number[]).includes(nUrl) ? nUrl : salvo?.n || 20);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [verRegiao, setVerRegiao] = useState(false);
  useEffect(() => { try { sessionStorage.setItem('ap-sim-conteudo', JSON.stringify({ m, sel: [...sel], n })); } catch { /* sem armazenamento */ } }, [m, sel, n]);
  const mc = useMateria(m);
  const rg = useRegiao();
  const nav = useNavigate();
  const conta = useMemo(() => {
    const c = new Map<string, number>();
    if (mc) for (const q of filtraRegiao(mc.banco.filter(entraNoSimuladoConteudo), rg.conj).l) c.set(q.sub, (c.get(q.sub) || 0) + 1);
    return c;
  }, [mc, rg.conj]);
  const total = [...sel].reduce((a, s) => a + (conta.get(s) || 0), 0);
  const troca = (s: string) => setSel((x) => { const y = new Set(x); y.has(s) ? y.delete(s) : y.add(s); return y; });
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const monta = () => nav(`/simulados/conteudo?m=${m}&c=${encodeURIComponent([...sel].sort().join(','))}&n=${n}`);
  return (
    <div className="sc-conteudo">
      <div className="chips fr-chips" role="group" aria-label="Matéria" style={{ marginTop: 16 }}>
        {MATERIAS_ATIVAS.map((x) => <button key={x.id} className={`chip m-${x.id}`} aria-pressed={m === x.id} onClick={() => { setM(x.id); setSel(new Set()); setAbertos(new Set()); }}><i className="ponto" />{x.nome}</button>)}
      </div>
      {/* a região fica numa linha; os botões só aparecem ao clicar em "Trocar" (dono, 03/12/2026: enxugar) */}
      <p className="sm2-regiao">Provas: <b>{descreveFiltro(rg.filtro, rg.minhas)}</b> <button type="button" className="link-sec" aria-expanded={verRegiao} onClick={() => setVerRegiao((v) => !v)}>{verRegiao ? 'Fechar' : 'Trocar'}</button></p>
      {verRegiao && <div style={{ marginTop: 8 }}><FiltroRegiaoChips /></div>}
      {!mc ? <Carregando /> : (
        /* temas em duas colunas, fechados: o tema inteiro se marca na caixa do cabeçalho; clicar no nome abre os
           conteúdos (dono, 03/12/2026: a lista passava de 3 telas) */
        <div className={`sm2-temas m-${m}`}>
          {mc.conteudo.modulos.map((mod) => {
            const subs = mod.subs.filter((x) => conta.get(x.id));
            if (!subs.length) return null;
            const marcados = subs.filter((x) => sel.has(x.id)).length;
            const todos = marcados === subs.length;
            const aberto = abertos.has(mod.id);
            const nQ = subs.reduce((a, x) => a + (conta.get(x.id) || 0), 0);
            return (
              <section key={mod.id} className={'sm2-tema' + (aberto ? ' aberto' : '') + (marcados ? ' sel' : '')} aria-label={mod.nome}>
                <div className="sm2-tema-cab">
                  <label className="sm2-tema-marca"><input type="checkbox" checked={todos} ref={(el) => { if (el) el.indeterminate = marcados > 0 && !todos; }} aria-label={`Marcar o tema ${mod.nome}`}
                    onChange={() => setSel((x) => { const y = new Set(x); subs.forEach((s) => (todos ? y.delete(s.id) : y.add(s.id))); return y; })} /></label>
                  <button type="button" className="sm2-tema-bt" aria-expanded={aberto} onClick={() => setAbertos((x) => { const y = new Set(x); y.has(mod.id) ? y.delete(mod.id) : y.add(mod.id); return y; })}>
                    <b>{cap(mod.nome)}</b>
                    <span className="num">{marcados ? `${marcados} de ${subs.length}` : plural(nQ, 'questão', 'questões')}</span>
                    <Icone nome={aberto ? 'cima' : 'baixo'} tam={18} />
                  </button>
                </div>
                {aberto && subs.map((x) => (
                  <label key={x.id} className={'sc-sub' + (sel.has(x.id) ? ' sel' : '')}>
                    <input type="checkbox" checked={sel.has(x.id)} onChange={() => troca(x.id)} />
                    <span className="ponto-sub" aria-hidden />
                    <span className="sc-sub-nome">{cap(x.nome)}</span>
                    <span className="sc-sub-n num">{conta.get(x.id) || 0}</span>
                  </label>
                ))}
              </section>
            );
          })}
        </div>
      )}
      <div className="sc-barra folha" role="group" aria-label="Montar simulado">
        <div className="sc-qtd"><span className="fraco">Questões</span>
          {QTDS_CONTEUDO.map((k) => <button key={k} type="button" className="chip" aria-pressed={n === k} onClick={() => setN(k)}>{k}</button>)}
        </div>
        <span className="fraco num sc-resumo">{sel.size ? `${plural(sel.size, 'conteúdo', 'conteúdos')} · ${plural(Math.min(n, total), 'questão', 'questões')}${total < n ? ` (só há ${total} nestes conteúdos${rg.conj ? ' na região escolhida' : ''})` : ''}` : 'Marque um ou mais conteúdos'}</span>
        <button type="button" className="btn" disabled={!sel.size} onClick={monta}>Montar simulado <Icone nome="direita" /></button>
      </div>
    </div>
  );
}
