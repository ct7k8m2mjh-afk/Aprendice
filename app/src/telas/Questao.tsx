import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { anteriorE, marcaNaRevisao, marcaRespondida, respostaDaVisita, respostaNaRevisao } from '../logica/historico';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as CliqueReact, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ETIQUETA_OCULTO } from '../dados/modoAdmin';
import { adiantaQuestao, useMateria, useQuestaoComTexto, useResolucoes, type MateriaCarregada } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import { atualizaMateria, pegaEstado, useMateriaEstado } from '../estado/loja';
import { questoesVencidas } from '../logica/estatisticas';
import { guardaSessao, marcadasPorSituacao, rotaMarcadas, sessaoMarcadas } from '../logica/marcadas';
import { anotaResposta, enderecoDaRevisao, sessaoAberta, type ItemRevisao } from '../logica/revisaoDoDia';
import { respostas } from '../logica/respostas';
import { ESPERA_DEPOIS_DE_CONFIRMAR, ESPERA_DO_CLIQUE_DUPLO, focoDaLetra, letraDaTecla } from '../logica/teclas';
import { retirada } from '../estado/migracao';
import { agendaDe, filaDe, emDias } from '../logica/revisao';
import { ehNivel, nivelDe, nomeNivel, ordemEvolucao } from '../logica/nivel';
import { Carregando, cap, formataTempo, seguraEnter, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { AbasPainel, BotaoTelaCheia, EnunciadoQuestao, FonteQuestao, LinhaFonte, PerguntaNoPainel, RespostaCartao, mostraPainel, questaoEmTexto, useCronometro, type AbaPainel } from '../ui/QuestaoCartao';
import { CartaoTeoriaView } from './Tema';
import { defineTelaCheia, useTelaCheia } from '../ui/telaCheia';
import { ResolucaoView } from '../ui/Resolucao';
import { SegundaChance } from '../ui/SegundaChance';
import { dicaServe } from '../logica/segundaChance';
import { urlPrint } from '../dados/conteudo';
import { ehQuestaoAprendice, type Letra, type MateriaId, type Modulo, type Questao } from '../dados/tipos';
import type { Tentativa } from '../estado/tipos';
import { regiaoDoEstado } from '../ui/FiltroRegiao';
import { filtraRegiao, passa, soDaRegiao } from '../logica/regiao';
import { perguntaETrecho } from '../logica/transcricao';

export function registraTentativa(m: MateriaId, id: string, t: Tentativa) {
  atualizaMateria(m, (s) => {
    const eq = s.q[id] || { tent: [] };
    return { ...s, q: { ...s.q, [id]: { ...eq, tent: [...eq.tent, t] } }, ult: id };
  });
}

export function alternaMarcada(m: MateriaId, id: string) {
  atualizaMateria(m, (s) => {
    const eq = s.q[id] || { tent: [] };
    const { revEm: _, ...resto } = eq;
    return { ...s, q: { ...s.q, [id]: { ...resto, rev: !eq.rev, ...(eq.rev ? {} : { revEm: Date.now() }) } } };
  });
}

/** O marcador da questão: marca ou tira a marca e, ao marcar, diz ao lado onde ela fica guardada. */
function Marcador({ m, id, marcada, mudo }: { m: MateriaId; id: string; marcada: boolean; /** questão indisponível: não vai para a lista, então não promete */ mudo?: boolean }) {
  const [aviso, setAviso] = useState('');
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 3200); return () => clearTimeout(t); }, [aviso]);
  return (
    <span className="q-marca-lugar">
      <span role="status">{aviso && <span className="q-guardou">{aviso}</span>}</span>
      <button className={'q-marca' + (marcada ? ' marcado' : '')} onClick={() => { alternaMarcada(m, id); setAviso(marcada || mudo ? '' : `Guardada na página de ${infoMateria(m)?.nome || 'sua matéria'}`); }}
        aria-pressed={marcada} aria-label="Revisar depois" title={marcada ? 'Tirar a marca' : 'Revisar depois'}><Icone nome="marcador" /></button>
    </span>
  );
}

/** Responde a uma questão: escolha, pista, confirmação e resolução. Usada no conteúdo (evolução ou um nível) e na revisão. */
/** Questão em duas colunas (computador): a tela inteira é da questão e da resolução, sem rolagem da página (dono,
 *  02/12/2026). Lido da grade já desenhada, porque as colunas dependem do menu aberto ou fechado, não só da largura. */
function useGradeDupla(): boolean {
  const [dupla, setDupla] = useState(false);
  const obs = useRef<{ el: Element; ro: ResizeObserver } | null>(null);
  useLayoutEffect(() => {
    const ve = () => {
      const g = document.querySelector('.questao-tela .q-grade');
      setDupla(!!g && getComputedStyle(g).gridTemplateColumns.trim().split(/\s+/).length > 1);
    };
    ve();
    const g = document.querySelector('.questao-tela .q-grade');
    if (g && obs.current?.el !== g && typeof ResizeObserver !== 'undefined') {
      obs.current?.ro.disconnect();
      const ro = new ResizeObserver(ve);
      ro.observe(g);
      obs.current = { el: g, ro };
    }
  });
  useEffect(() => {
    const ve = () => {
      const g = document.querySelector('.questao-tela .q-grade');
      setDupla(!!g && getComputedStyle(g).gridTemplateColumns.trim().split(/\s+/).length > 1);
    };
    window.addEventListener('resize', ve);
    return () => { window.removeEventListener('resize', ve); obs.current?.ro.disconnect(); obs.current = null; };
  }, []);
  return dupla;
}

export function QuestaoTela() {
  const { m, id } = useParams() as { m: MateriaId; id: string };
  const [qs] = useSearchParams();
  const ctx = qs.get('ctx') || 'escada';
  const nvParam = qs.get('nv');
  const nv = ctx === 'nivel' && ehNivel(nvParam) ? nvParam : null;
  // Revisão de hoje (dono, 03/12/2026; `seguir` é a marca dela no endereço): a sessão montada ao abrir pelo Início, com
  // questões de várias matérias (logica/revisaoDoDia.ts). A posição e o total são os dela, não os da fila da matéria.
  const doDia = ctx === 'revisao' && qs.has('seguir') ? sessaoAberta() : null;
  const nav = useNavigate();
  const mc = useMateria(m);
  const s = useMateriaEstado(m);
  // questão indisponível (dono, 19/11/2026): fora do banco, aberta só para consulta (print e selo, sem responder)
  // modo administrador (dono, 20/11/2026): a questão escondida do aluno também abre, com a etiqueta
  const q0 = mc?.porId.get(id) || mc?.indisponiveis?.get(id) || mc?.ocultas?.get(id);
  // questões das provas: o texto e a transcrição chegam à parte (txt/<conteúdo>.json)
  const qTexto = useQuestaoComTexto(m, q0);
  const q = qTexto || q0;
  const res = useResolucoes(m, q?.sub);
  const [escolha, setEscolha] = useState<Letra | null>(null);
  const [revelado, setRevelado] = useState(false);
  // "Errou? Tente mais uma vez": a letra do primeiro erro, enquanto o aluno tenta de novo e, depois, na correção
  const [errou, setErrou] = useState<Letra | null>(null);
  // a entrada da segunda chance toca uma vez só: quem foi à Teoria, à Fonte ou à pausa e voltou encontra tudo parado no lugar
  const [chegando, setChegando] = useState(false);
  useEffect(() => { if (!chegando) return; const t = setTimeout(() => setChegando(false), 3000); return () => clearTimeout(t); }, [chegando]);
  const [pista, setPista] = useState(false);
  const [riscadas, setRiscadas] = useState<Set<Letra>>(new Set());
  const [aba, setAba] = useState<AbaPainel>('res');
  const dupla = useGradeDupla();
  // um botão forte por vez (dono, 30/12/2026, "O que importa é maior"): quem errou é levado para a correção, no painel; quem acertou,
  // para a próxima questão
  const segueNoPainel = revelado && dupla && aba === 'res' && !!escolha && escolha !== q?.gab;
  const crono = useCronometro(!revelado, id);
  // tempo total da sessão (barra da questão): soma das questões já feitas nesta tela + a atual
  const acum = useRef(0);
  const cronoRef = useRef(crono);
  useEffect(() => () => { acum.current += cronoRef.current.total(); }, [id]);
  // depois da soma acima, e não durante o desenho: ali o cronômetro já seria o da questão nova, correndo, e o tempo da correção entraria no Total
  useEffect(() => { cronoRef.current = crono; });
  const telaCheia = useTelaCheia();
  // a letra da dica e da correção, e a do título da última tentativa, já ficam baixadas: sem isso, na primeira questão, chegavam depois e empurravam as letras
  useEffect(() => { for (const f of ['400 17px Literata', '700 26px "Inter Tight"']) void document.fonts?.load?.(f).catch(() => undefined); }, []);
  useTitulo(q ? `${q.escola} ${q.ano}` : 'Questão');

  // a fila da revisão é fixada ao abrir (responder não muda a ordem no meio da sessão)
  // revisão: a lista da sessão fica guardada enquanto o aluno anda por ela (a questão respondida sai das vencidas, mas
  // não da sessão; o contador segue "2 de 4", e não volta a "1 de 3"; revisão de 19/11/2026, casca 30)
  const filaRev = useRef<{ m: string; l: Questao[] } | null>(null), filaMarc = useRef<{ m: string; l: Questao[] } | null>(null);
  const fila = useMemo<Questao[]>(() => {
    if (!mc || !q || doDia) return [];
    if (mc.ocultas?.has(q.id)) return [q];
    if (ctx === 'revisao') {
      const g = filaRev.current;
      if (g && g.m === m && g.l.some((x) => x.id === q.id)) return g.l;
      const v0 = questoesVencidas(mc, pegaEstado().materias[m] || s, Date.now(), agendaDe(pegaEstado()));
      const v = soDaRegiao(v0, regiaoDoEstado(pegaEstado()).conj);
      const l = v.some((x) => x.id === q.id) ? v : v0.some((x) => x.id === q.id) ? v0 : [q, ...v];
      filaRev.current = { m, l };
      return l;
    }
    if (ctx === 'marcadas') { // a lista das marcadas, na ordem da tela delas; tirar a marca não muda a sessão aberta
      const g = filaMarc.current;
      if (g && g.m === m && g.l.some((x) => x.id === q.id)) return g.l;
      const antes = sessaoMarcadas(m), v = antes.includes(q.id) ? antes.flatMap((id) => mc.porId.get(id) || []) : marcadasPorSituacao(mc, pegaEstado().materias[m] || s).flatMap((x) => x.l), l = v.some((x) => x.id === q.id) ? v : [q, ...v];
      guardaSessao(m, l.map((x) => x.id));
      filaMarc.current = { m, l };
      return l;
    }
    const l0 = mc.porSub.get(q.sub) || [q];
    const l = nv ? l0.filter((x) => nivelDe(x.dif) === nv) : l0;
    // a mesma lista que a tela do conteúdo mostra: só a região do aluno (+ ENEM), com reserva de todas as regiões;
    // a questão aberta de outra região (aluno pediu "ver de outras regiões" ou veio por link) segue na lista inteira
    const f = filtraRegiao(l, regiaoDoEstado(pegaEstado()).conj).l;
    return f.some((x) => x.id === q.id) ? f : l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mc, q?.sub, q?.id, ctx, nv, !!doDia]);

  // questão nova: tudo volta ao começo aqui, durante o desenho, e não num efeito. No efeito ela era pintada primeiro com o estado da
  // anterior: a letra certa dela piscava em verde, com "A resposta correta é…" (31/12/2026, varredura "resposta antes da hora")
  const chaveQ = `${ctx}:${m}:${id}`;
  const [vista, setVista] = useState('');
  if (vista !== chaveQ) {
    setVista(chaveQ); setPista(false); setRiscadas(new Set()); setAba('res'); setChegando(false);
    // já respondida nesta visita (Anterior, Voltar, F5): reabre com a correção, sem nova tentativa (revisão 02/12). Na
    // revisão vale só a resposta dada nela: a questão que o aluno errou antes, no conteúdo, abre em branco (30/12/2026)
    // (a da Revisão de hoje e a da matéria são a mesma revisão: a resposta dada hoje numa vale na outra)
    const dada = (ctx !== 'revisao' ? respostaDaVisita(id) : doDia?.find((x) => x.m === m && x.id === id && x.letra) || respostaNaRevisao(m, id)) as { letra?: Letra; chance?: boolean; seg?: Letra } | null | undefined;
    setEscolha(dada?.seg || dada?.letra || null); setRevelado(!!dada?.letra); setErrou((dada?.chance && dada.letra) || null);
  }
  useLayoutEffect(() => { const c = document.querySelector('.q-fixa .q-cartao'); if (c) c.scrollTop = 0; }, [id, ctx]); // a questão nova começa do começo do texto

  const lista: ItemRevisao[] = doDia || fila.map((x) => ({ m, id: x.id }));
  const pos = lista.findIndex((x) => x.m === m && x.id === id);
  const prox = pos >= 0 ? lista[pos + 1] : undefined;
  const ant = pos > 0 ? lista[pos - 1] : undefined;
  // a próxima da sessão pode ser de outra matéria: ela chega antes, enquanto o aluno resolve esta
  const chaveProx = doDia && prox ? `${prox.m}/${prox.id}` : '';
  useEffect(() => { if (chaveProx) adiantaQuestao(...(chaveProx.split('/') as [MateriaId, string])); }, [chaveProx]);
  const voltarPara = ctx === 'revisao' ? '/' : ctx === 'marcadas' ? rotaMarcadas(m) : q ? `/m/${m}/escada/${q.sub}` : `/m/${m}`;

  // Enter logo depois de confirmar não pula a correção (Enter-Enter passava direto; revisão 02/12)
  const reveladoEm = useRef(0);
  // Enter na correção faz o que o botão principal dela faz: passa as partes e só na última vai à próxima questão
  // (30/12/2026: antes ele pulava a resolução inteira)
  const avancaParte = useRef<(() => void) | null>(null);
  const confirma = () => {
    if (!q || !escolha || revelado) return;
    // só a primeira resposta é guardada: depois da única tentativa extra, acertando ou não, a questão entra como errada e fica nos erros (dono, 31/12/2026)
    const chance = !errou && !!q.gab && escolha !== q.gab && dicaServe(q.pista || res?.[q.id]?.pista);
    if (!errou) registraTentativa(m, q.id, { letra: escolha, ok: escolha === q.gab, ts: Date.now(), seg: crono.total(), dica: pista ? 1 : 0, ctx });
    // a visita guarda as duas letras: quem recarrega ou volta encontra a mesma correção, e nunca outra tentativa
    const letra = errou || escolha, mais = errou ? { chance: true, seg: escolha } : chance ? { chance } : undefined;
    marcaRespondida(q.id, letra, mais);
    if (doDia) anotaResposta(m, q.id, letra, mais);
    if (ctx === 'revisao') marcaNaRevisao(m, q.id, { letra, ...mais });
    reveladoEm.current = Date.now();
    setAba('res');
    if (chance) {
      // "Confirmar" e a letra que errou se apagam: quem confirmou num dos dois pelo teclado perdia o lugar, e o Tab recomeçava a página ou caía em
      // "Ver a resposta". O foco vai para o aviso; o de quem pediu a dica pelo teclado, que já tinha se perdido com o botão dela, também
      const foco = document.activeElement;
      if (foco?.closest('.btn-conf, [role="radio"]') || (pista && foco === document.body)) requestAnimationFrame(() => document.querySelector<HTMLElement>('.sc')?.focus({ preventScroll: true }));
      setErrou(escolha); setEscolha(null); setChegando(true);
      // numa coluna só, ela entra em cima das letras: a tela desce o mínimo para as duas aparecerem (scroll-margin em segunda-chance.css)
      // de novo quando a letra da dica chega: com ela a dica pode passar de uma para duas linhas, e a segunda ficava atrás das letras
      const desce = () => requestAnimationFrame(() => document.querySelector('.q-cartao > .sc')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
      desce();
      // quem já rolou a tela para reler não é puxado de volta
      const gestos = ['wheel', 'pointerdown', 'keydown'] as const, para = new AbortController();
      gestos.forEach((g) => addEventListener(g, () => para.abort(), { signal: para.signal, passive: true }));
      requestAnimationFrame(() => document.fonts?.ready.then(() => { if (!para.signal.aborted) desce(); para.abort(); }));
      return;
    }
    corrige();
  };
  // numa coluna só, a volta da pausa começa no alto da página, e o aviso ficava escondido atrás das letras (01/01/2027)
  useEffect(() => {
    if (crono.pausado || !errou || revelado) return;
    const r = requestAnimationFrame(() => document.querySelector('.q-cartao > .sc')?.scrollIntoView({ block: 'nearest' }));
    return () => cancelAnimationFrame(r);
  }, [crono.pausado, dupla]); // eslint-disable-line react-hooks/exhaustive-deps
  const corrige = () => {
    setRevelado(true); setChegando(false); // respondeu antes de 3 s: a entrada não recomeça na correção
    requestAnimationFrame(() => {
      mostraPainel(true);
      // texto comprido: as alternativas, com a certa e a marcada, voltam para baixo dele; o cartão desce até as duas
      const c = document.querySelector<HTMLElement>('.q-fixa .q-cartao');
      if (!c?.querySelector('.q-resp.com-texto')) return;
      const duas = [...c.querySelectorAll('.alt.certa, .alt.errada')], cx = () => duas.map((e) => e.getBoundingClientRect());
      const alto = c.getBoundingClientRect().top, pe = c.querySelector('.q-acoes')?.getBoundingClientRect().top ?? Infinity;
      if (cx().some((r) => r.top < alto || r.bottom > pe)) {
        c.scrollTop = c.scrollHeight;
        const falta = Math.min(...cx().map((r) => r.top)) - alto - 14;
        if (Number.isFinite(falta) && falta < 0) c.scrollTop += falta;
      }
    });
  };
  /** "Ver a resposta": sem a segunda tentativa, a correção é a de hoje, da letra que ele marcou */
  const verResposta = () => { if (!errou || revelado) return; setEscolha(errou); reveladoEm.current = Date.now(); setAba('res'); corrige(); };
  const volta = () => { if (anteriorE(voltarPara)) nav(-1); else nav(voltarPara); };
  // clique duplo em "Próxima questão" ou na seta: o segundo caía no que a questão nova tem no mesmo lugar (a imagem ampliava, a fonte abria o
  // site da banca). O mesmo toque nunca faz duas coisas (31/12/2026)
  const clique = useRef({ ts: 0, x: 0, y: 0, q: '' });
  const umCliqueSo = (ev: CliqueReact<HTMLElement>) => {
    if (!ev.detail) return; // teclado
    const c = clique.current, agora = Date.now();
    if (c.q && c.q !== chaveQ && agora - c.ts < ESPERA_DO_CLIQUE_DUPLO && Math.hypot(ev.clientX - c.x, ev.clientY - c.y) < 16) { ev.stopPropagation(); ev.preventDefault(); return; }
    clique.current = { ts: agora, x: ev.clientX, y: ev.clientY, q: chaveQ };
  };
  const vaiPara = (x?: ItemRevisao) => {
    if (x) nav(doDia ? enderecoDaRevisao(x) : `/m/${m}/q/${x.id}?ctx=${ctx}${nv ? `&nv=${nv}` : ''}`, { replace: true });
    else if (doDia) nav('/', { replace: true }); // a sessão do dia acabou: volta ao Início, o resto fica na fila
    else volta();
  };

  // o foco sai da aba que fechou: senão o Enter seguinte abria a Teoria de novo, e a resposta nunca era confirmada (30/12/2026; com a tecla H, 31/12)
  const focoNaAbaAberta = (alvo: HTMLElement | null) => {
    if (alvo?.closest('[role="tab"]')) requestAnimationFrame(() => document.querySelector<HTMLElement>('.q-lado [role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (q?.indisponivel || (q && !q.gab && mc?.ocultas?.has(q.id))) { if (e.key === 'Escape') { if (telaCheia) defineTelaCheia(false); else volta(); } return; }
      // revisão funcional (02/12): com a imagem ampliada aberta, as teclas são dela (o Esc fecha lá);
      // pausada, a questão escondida não recebe resposta (só P retoma e Esc sai);
      // Enter num botão ou link aciona esse botão (Dica, Ampliar…), não confirma a resposta
      if (document.querySelector('.lupa')) return;
      const k = e.key.toUpperCase();
      if (crono.pausado) { if (k === 'P') crono.alterna(); else if (e.key === 'Escape') volta(); return; }
      // as alternativas (role="radio") ficam de fora: com o foco numa delas, Enter confirma a marcada (revisão de 15/12/2026)
      // e a aba já aberta também: quem abriu a Teoria com o mouse fica com o foco nela, e o Enter volta à Resolução (30/12/2026)
      if (e.key === 'Enter' && alvo?.closest('button:not([role="radio"]):not([role="tab"][aria-selected="true"]), a, summary, [role="button"]')) return;
      const l0 = letraDaTecla(e.key);
      const l = l0 && q && (q.alts[l0] !== undefined || !Object.keys(q.alts).length) ? l0 : undefined;
      if (l && !revelado && l === errou) e.preventDefault(); // a letra que já foi não responde
      else if (l && !revelado) {
        e.preventDefault();
        const voltou = dupla && aba !== 'res'; // as alternativas estão no painel: a tecla volta para elas, com o foco nelas
        if (voltou) setAba('res');
        requestAnimationFrame(() => {
          const alt = document.querySelectorAll<HTMLElement>('.q-resp.no-painel [role="radio"]')['ABCDE'.indexOf(l)];
          alt?.scrollIntoView({ block: 'nearest' });
          if (voltou) alt?.focus({ preventScroll: true });
        });
        if (!voltou && !e.shiftKey) focoDaLetra(l, alvo);
        if (e.shiftKey) setRiscadas((r) => { const n = new Set(r); n.has(l) ? n.delete(l) : n.add(l); return n; });
        else setEscolha(l);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (e.repeat) return; // tecla segurada: um toque, um passo
        focoNaAbaAberta(alvo);
        if (!revelado) { if (dupla && aba !== 'res') setAba('res'); else if (!errou || Date.now() - reveladoEm.current > ESPERA_DEPOIS_DE_CONFIRMAR) confirma(); }
        else if (Date.now() - reveladoEm.current > ESPERA_DEPOIS_DE_CONFIRMAR) {
          // com a Teoria ou a Fonte abertas ao lado, primeiro volta à resolução, que ainda pode ter partes por ver
          if (aba !== 'res') setAba('res');
          else if (avancaParte.current) avancaParte.current(); else vaiPara(prox);
        }
      }
      else if (k === 'H' && !revelado && !errou) { setPista(true); setAba('res'); focoNaAbaAberta(alvo); }
      else if (k === 'P' && !revelado) crono.alterna();
      else if (e.key === 'ArrowRight' && revelado) vaiPara(prox);
      else if (e.key === 'Escape') { if (telaCheia) defineTelaCheia(false); else volta(); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  // print ainda carregando: o que fica abaixo dele (pé do print, painel) espera invisível, para não ser empurrado quando a
  // imagem chega (CLS 0,18 da questão no celular; auditoria da coordenação, 07/12/2026). No máximo 4 s (na rede do site no ar o print levava ~1,9 s).
  // (antes de qualquer return: os hooks rodam sempre na mesma ordem)
  const srcPrint = q && !questaoEmTexto(q, urlPrint(m, q.id)) ? urlPrint(m, q.id) : null;
  const [printPronto, setPrintPronto] = useState<string | null>(null);
  useEffect(() => {
    if (!srcPrint) return;
    let vivo = true;
    const ok = () => { if (vivo) setPrintPronto(srcPrint); };
    const im = new Image(); im.onload = ok; im.onerror = ok; im.src = srcPrint;
    if (im.complete) ok();
    const t = setTimeout(ok, 4000);
    return () => { vivo = false; clearTimeout(t); };
  }, [srcPrint]);
  const esperaPrint = !!srcPrint && printPronto !== srcPrint;

  // texto que não cabe inteiro no cartão (computador): a pergunta vai para o painel, junto das alternativas (30/12/2026)
  const [perguntaAoLado, setPerguntaAoLado] = useState(false);
  const painel = perguntaETrecho(q?.transcricao), pergunta = painel?.pergunta;
  useLayoutEffect(() => {
    if (!dupla || revelado || !pergunta) { setPerguntaAoLado(false); return; }
    let vivo = true;
    // mede com a pergunta no lugar dela, no texto; se o cartão rola, ela muda de lado e fica lá até a tela mudar de tamanho
    const mede = () => { const c = document.querySelector('.q-fixa .q-cartao'); if (vivo && c?.querySelector('.q-transcricao') && c.scrollHeight > c.clientHeight + 2) setPerguntaAoLado(true); };
    // tudo antes de a tela ser pintada: senão, a cada passo da janela, a pergunta e a largura do painel piscavam
    const refaz = () => { flushSync(() => setPerguntaAoLado(false)); flushSync(mede); };
    setPerguntaAoLado(false);
    mede();
    document.fonts?.ready.then(mede);
    window.addEventListener('resize', refaz);
    return () => { vivo = false; window.removeEventListener('resize', refaz); };
  }, [id, dupla, revelado, pergunta, telaCheia]);
  // endereço da sessão do dia sem a sessão (outra aba, histórico, endereço guardado): monta a de hoje, a mesma do Início;
  // só o endereço antigo diz de quantas questões ela é (`n`)
  if (doDia && pos < 0) return <Navigate replace to={'/inicio/revisar' + (qs.has('n') ? `?${qs.toString()}` : '')} />;
  if (!mc || (q0 && qTexto === null)) return <div className="conteudo"><Carregando /></div>;
  if (!q) {
    // questão de site retirada (comando 21): o link antigo leva à questão de prova equivalente, ou ao conteúdo dela
    const r = retirada(m, id);
    if (r?.para) return <Navigate replace to={`/m/${r.para.m}/q/${r.para.id}${ctx === 'escada' ? '' : '?ctx=' + ctx}`} />;
    if (r) return <Navigate replace to={`/m/${m}/escada/${r.sub}`} />;
  }
  if (!q) return <div className="conteudo vazio"><h3>Questão não encontrada</h3><Link to={`/m/${m}`} className="btn sec">Voltar</Link></div>;

  const mod = mc.conteudo.modulos.find((x) => x.id === q.modulo);
  const sub = mod?.subs.find((x) => x.id === q.sub);
  const oculta = !!mc.ocultas?.has(q.id);
  const etqOculta = oculta ? <span className="etq aviso" title={q.pendente}>{ETIQUETA_OCULTO}</span> : null;
  if (q.indisponivel || (oculta && !q.gab)) return <QuestaoIndisponivel m={m} q={q} mc={mc} mod={mod} sub={sub} ctx={ctx} aoVoltar={volta} etq={etqOculta} />;
  const r = res?.[q.id];
  const textoPista = q.pista || r?.pista;
  const eq = s.q[q.id];
  const anteriores = respostas(eq).length - (revelado || errou ? 1 : 0);
  const f = filaDe(eq, agendaDe(pegaEstado()));

  const nomeMat = infoMateria(m)?.nome || '';
  const totalSeg = acum.current + crono.seg;
  const cartoesTeoria = (() => { const l = mod?.cartoes.filter((c) => c.sub === q.sub) || []; return l.length ? l : mod?.cartoes || []; })();
  const pedeDica = () => { setPista(true); setAba('res'); requestAnimationFrame(() => mostraPainel()); };
  const altTexto = questaoEmTexto(q, urlPrint(m, q.id));
  // questão em texto no computador (30/12/2026): até a resposta, as alternativas e o "Confirmar" ficam no painel da direita, que
  // estava vazio, e o texto fica à esquerda. Antes, em texto comprido, o aluno abria a questão sem ver nenhuma alternativa.
  // Depois de responder, o painel é da correção e as alternativas, com a certa e a marcada, voltam para baixo do texto.
  // Com o print é igual: as letras e o "Confirmar" saem de baixo dele, e o print ganha essa altura (aprovado pelo dono em 31/12/2026, `print-responder-ao-lado`)
  const respNoPainel = dupla && !revelado;
  // alternativas compridas: as duas colunas ficam da mesma largura, para caberem mais delas à vista; depois da resposta elas voltam para
  // baixo do texto, e a coluna dele volta a ser a larga
  // o trecho citado que vai com a pergunta também ocupa o painel
  const trechoNoPainel = perguntaAoLado && painel?.trecho ? painel.trecho.reduce((n, p) => n + p.t.length, painel.pergunta.length) : 0;
  const altsLongas = respNoPainel && altTexto && Object.values(q.alts).reduce((n, t) => n + (t || '').length, 0) + trechoNoPainel > 380;
  const jaRespondida = anteriores > 0 && (
    <p className="q-antes fraco"><Icone nome="repetir" tam={15} /> Você já respondeu esta questão {anteriores === 1 ? 'uma vez' : `${anteriores} vezes`}{f ? `; ela volta ${emDias(f.vence)}` : ''}.</p>
  );
  const dicaAberta = pista && textoPista && <div className="pista"><Icone nome="lampada" tam={18} /><p>{textoPista}</p></div>;
  // entre o erro e a correção: no painel (em cima das alternativas em texto, ou no lugar da resolução) ou, numa coluna só, no cartão
  const parada = errou && !revelado && textoPista && <SegundaChance id={q.id} letra={errou} dica={textoPista} />;
  const resposta = (
    <RespostaCartao q={q} escolha={escolha} aoEscolher={setEscolha} revelado={revelado} riscadas={riscadas}
      aoRiscar={(l) => setRiscadas((rr) => { const n = new Set(rr); n.has(l) ? n.delete(l) : n.add(l); return n; })}
      mostrarTexto={altTexto} noPainel={respNoPainel} jaFoi={escolha !== errou ? errou : null} topo={respNoPainel ? parada : undefined}
      antes={respNoPainel ? <>{!errou && jaRespondida}{perguntaAoLado && <PerguntaNoPainel q={q} />}</> : undefined} depois={respNoPainel && !errou ? dicaAberta : undefined}>
      {!revelado ? (
        <>
          {errou ? <button key="ver" className="q-dica" onClick={verResposta}>Ver a resposta</button> : textoPista && <button className="q-dica" onClick={pedeDica} disabled={pista} title="Dica (H)"><Icone nome="lampada" /> Dica</button>}
          {/* key: "Próxima questão" é outro botão; sem ela o foco de quem clicou aqui ficava nele, e o Enter seguinte pulava a correção */}
          <button key="confirma" className="btn btn-conf" onClick={confirma} disabled={!escolha}>Confirmar resposta</button>
        </>
      ) : (
        <>
          {ant && <button className="q-ant" onClick={() => vaiPara(ant)} onKeyDown={seguraEnter} aria-label="Questão anterior" title="Anterior"><Icone nome="esquerda" /></button>}
          <button key="proxima" className={'btn btn-conf' + (segueNoPainel ? ' sec' : '')} onClick={() => vaiPara(prox)} onKeyDown={seguraEnter}>{prox ? <>Próxima questão <Icone nome="direita" /></> : 'Concluir'}</button>
        </>
      )}
    </RespostaCartao>
  );
  // antes de responder, só a matéria e o nível: o nome do tema ou do conteúdo pode ser a própria resposta ("Romantismo", "Mitose").
  // Os dois aparecem com a correção (30/12/2026; proposta `questao-conteudo-depois`)

  return (
    <div className={`questao-tela m-${m}` + (dupla ? ' q-fixa' : '') + (esperaPrint ? ' q-espera' : '') + (chegando ? ' sc-chega' : '')} onClickCapture={umCliqueSo}>
      {/* título da tela para o leitor de tela (auditoria da coordenação, 07/12/2026); não aparece */}
      <h1 className="sr">{ctx === 'revisao' ? 'Revisão' : ctx === 'marcadas' ? `${nomeMat}, marcadas` : nomeMat}: questão {pos + 1} de {lista.length}</h1>
      <div className="q-barra">
        <button className="q-volta" onClick={volta} aria-label="Voltar" title="Voltar (Esc)"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
          <span className="n">{ctx === 'revisao' ? 'Revisão' : nomeMat}</span>
          <TopoTexto nome={revelado ? cap(mod?.nome || sub?.nome || '') : ''} nivel={nv ? nomeNivel(nv) : ctx !== 'revisao' ? nomeNivel(nivelDe(q.dif)) : ''} n={pos + 1} de={lista.length} />
          <span className="p" aria-hidden><i style={{ width: `${lista.length ? ((pos + 1) / lista.length) * 100 : 0}%` }} /></span>
        </div>
        <span className="q-ajuda" role="img" tabIndex={0} title={TECLAS} aria-label={TECLAS}><Icone nome="teclado" /></span>
        <span className="crono-tot num" title="Tempo total desta sessão"><small>Total</small> {formataTempo(totalSeg)}</span>
        <span className={'crono num' + (crono.pausado ? ' pausado' : '')}><small>Questão</small> {formataTempo(crono.seg)}</span>
        <button className={'q-pausa' + (crono.pausado ? ' pausado' : '')} onClick={crono.alterna} disabled={revelado} aria-label={crono.pausado ? 'Retomar' : 'Pausar'} title={crono.pausado ? 'Retomar (P)' : 'Pausar (P)'}>
          <Icone nome={crono.pausado ? 'play' : 'pausa'} />
        </button>
        <BotaoTelaCheia />
      </div>

      {crono.pausado && !revelado ? (
        <div className="pausa-tela folha">
          <Icone nome="pausa" tam={28} />
          <h2>Pausado</h2>
          <p className="miolo">Cronômetro pausado. A questão fica oculta até você retomar.</p>
          <button className="btn" onClick={crono.alterna}>Continuar <Icone nome="play" tam={16} /></button>
        </div>
      ) : (
        // clique duplo em "Confirmar" (30/12/2026): o segundo clique caía no botão que nasce no mesmo lugar e pulava a correção; na última tentativa,
        // caía numa das letras, que descem para lá, e a marcava sozinho
        <div onClickCapture={(ev) => { if (ev.detail > 1 && (revelado || errou) && Date.now() - reveladoEm.current < ESPERA_DEPOIS_DE_CONFIRMAR) { ev.stopPropagation(); ev.preventDefault(); } }}
          className={'q-grade' + (altTexto ? ' em-texto' : '') + (altsLongas ? ' alts-longas' : '') + (revelado ? ' respondida' : '')}>
          <article className="folha q-cartao">
            <EnunciadoQuestao m={m} q={q} fonteEmBaixo={altTexto} semPergunta={respNoPainel && perguntaAoLado}
              antes={<span className={`etq cor nivel n-${nivelDe(q.dif)}`}>{nomeNivel(nivelDe(q.dif))}</span>}
              depois={<>{revelado && sub && <span className="etq q-sub" title={cap(sub.nome)}>{cap(sub.nome)}</span>}{etqOculta}</>}
              acao={<Marcador key={q.id} m={m} id={q.id} marcada={!!eq?.rev} />} />
            {!dupla && parada}
            {!respNoPainel && resposta}
            {altTexto && <LinhaFonte q={q} />}
          </article>

          <aside className="folha q-lado" id="q-lado" aria-label={respNoPainel ? 'Responder, teoria e fonte' : 'Resolução, teoria e fonte'}>
            <AbasPainel aba={aba} aoMudar={setAba} sem={ehQuestaoAprendice(q) ? ['fon'] : undefined} responder={respNoPainel} />
            <div className={'q-lado-corpo' + (revelado && dupla && !segueNoPainel ? ' calmo' : '')} id="q-lado-corpo">
              {/* respondida, a correção não sai da tela quando o aluno abre a Teoria ou a Fonte: só fica escondida. Antes ela voltava à
                  parte 1, com a animação do zero (30/12/2026) */}
              {revelado && !respNoPainel && (dupla ? (
                  <ResolucaoView q={q} r={res ? r : undefined} marcada={escolha} segunda={errou} oculta={aba !== 'res'} partes={{
                    avanca: avancaParte,
                    fim: <button className="btn" onClick={() => vaiPara(prox)} onKeyDown={seguraEnter}>{prox ? <>Próxima questão <Icone nome="direita" /></> : 'Concluir'}</button>,
                  }} />
                ) : <>
                  <ResolucaoView q={q} r={res ? r : undefined} marcada={escolha} segunda={errou} oculta={aba !== 'res'} />
                  <div className="q-lado-fim" hidden={aba !== 'res'}>
                    {ant ? <button className="btn sec" onClick={() => vaiPara(ant)} onKeyDown={seguraEnter}><Icone nome="esquerda" /> Anterior</button> : <span />}
                    <button className="btn" onClick={() => vaiPara(prox)} onKeyDown={seguraEnter}>{prox ? <>Próxima questão <Icone nome="direita" /></> : 'Concluir'}</button>
                  </div>
                </>
              )}
              {aba === 'res' && (respNoPainel ? resposta : dupla && parada ? parada : !revelado && (
                <>
                  {!errou && jaRespondida}
                  <div className="q-trava"><Icone nome="lampada" />{errou
                    ? <div><b>A resolução aparece depois da segunda resposta</b><p>Marque outra letra e confirme, ou escolha “Ver a resposta”.</p></div>
                    : <div><b>A resolução aparece depois da sua resposta</b><p>Marque uma alternativa e confirme. Se precisar, peça uma dica: ela indica o caminho sem revelar a resposta.</p></div>}</div>
                  {!errou && dicaAberta}
                </>
              ))}
              {aba === 'teo' && (
                <div className="q-teoria">
                  <p className="q-teo-rot"><i className="ponto-sub" aria-hidden /><span>Teoria desta questão{revelado && <> · <b>{cap(sub?.nome || mod?.nome || '')}</b></>}</span></p>
                  {cartoesTeoria.length ? cartoesTeoria.map((c, i) => <CartaoTeoriaView key={i} c={c} q={revelado ? undefined : q} />) : <p className="miolo">A teoria deste conteúdo está em preparação.</p>}
                </div>
              )}
              {aba === 'fon' && <FonteQuestao q={q} />}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

/** Texto do topo da questão: "conteúdo · nível · 15 de 44", em partes (03/12/2026). No computador corre como um texto só;
 *  o ponto fica sempre junto do nome e o contador nunca se parte. No celular (estilo/sistema.css, até 700 px) nível e
 *  contador formam um bloco que fica ao lado do fim do nome quando cabe e desce inteiro quando não cabe; se nem assim o
 *  texto couber nas três linhas da barra (celular estreito, nome longo), o nome ganha reticências (`data-aperto`: duas
 *  linhas, depois uma), nunca o número. */
function TopoTexto({ nome, nivel, n, de }: { nome: string; nivel: string; n?: number; de: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cel = matchMedia('(max-width: 700px)');
    const mede = () => {
      el.removeAttribute('data-aperto');
      const barra = el.parentElement, mat = barra?.querySelector<HTMLElement>('.n');
      barra?.removeAttribute('data-sem-materia');
      if (!cel.matches) {
        // computador: com o tema de nome comprido, a matéria quebrava numa coluna ao lado dele (1280 px, "Filosofia e / Sociologia"). Aí o nome da
        // matéria sai, como já sai até 1240 px: o ícone e o menu continuam dizendo qual é (31/12/2026)
        if (mat && nome && mat.getBoundingClientRect().height > 1.6 * (parseFloat(getComputedStyle(mat).lineHeight) || 19)) barra!.setAttribute('data-sem-materia', '');
        return;
      }
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 16;
      const sobra = () => el.scrollHeight > el.clientHeight + 1 || el.getBoundingClientRect().height > 3 * lh + 1;
      for (const v of ['2', '1']) { if (!sobra()) break; el.setAttribute('data-aperto', v); }
    };
    mede();
    const ro = new ResizeObserver(mede);
    if (el.parentElement) ro.observe(el.parentElement);
    cel.addEventListener('change', mede);
    document.fonts?.ready.then(mede);
    return () => { ro.disconnect(); cel.removeEventListener('change', mede); };
  }, [nome, nivel, n, de]);
  return (
    <span ref={ref} className="t num t-partes">
      {nome && <><b className="t-nome">{nome}</b><span className="t-sep">{'\u00a0·'}</span>{' '}</>}
      <span className="t-meta">
        {n != null ? <>{nivel && <span className="t-nivel">{nivel}{'\u00a0· '}</span>}<span className="t-cont"><b>{n}</b> de {de}</span></> : <span className="t-nivel">{nivel}</span>}
      </span>
    </span>
  );
}

/** Questão indisponível (decisão do dono, 19/11/2026): a banca do Aprendice acha o gabarito oficial errado e a banca da
 *  prova não publicou errata. Mesma estrutura da questão normal (barra com o lugar na lista do conteúdo, etiqueta de nível,
 *  marcador, cartão com o pé fixo, abas Teoria e Fonte); no lugar de "Sua resposta", o aviso
 *  (.q-trava): sem alternativas, sem gabarito e sem correção. */
function QuestaoIndisponivel({ m, q, mc, mod, sub, ctx, aoVoltar, etq }: { m: MateriaId; q: Questao; mc: MateriaCarregada; mod?: Modulo; sub?: { id: string; nome: string }; ctx: string; aoVoltar: () => void; etq?: ReactNode }) {
  const [aba, setAba] = useState<AbaPainel>('teo');
  const s = useMateriaEstado(m);
  const eq = s.q[q.id];
  const nomeMat = infoMateria(m)?.nome || '';
  const cartoesTeoria = (() => { const l = mod?.cartoes.filter((c) => c.sub === q.sub) || []; return l.length ? l : mod?.cartoes || []; })();
  // "N de M" pela regra da questão normal: M = as questões respondíveis da mesma lista (região do aluno, com reserva; a
  // lista inteira quando a questão é de outra região), sem a indisponível; N = a respondível logo antes dela na ordem
  // do mais fácil ao mais difícil (a primeira, se ela vem antes de todas). Nada muda na contagem das outras.
  const lista = ctx === 'revisao' ? [] : (() => {
    const l0 = mc.porSub.get(q.sub) || [];
    const fr = filtraRegiao(l0, regiaoDoEstado(pegaEstado()).conj);
    return fr.reserva || passa(q, regiaoDoEstado(pegaEstado()).conj) ? fr.l : l0;
  })();
  const pos = lista.length ? Math.max(0, lista.filter((x) => ordemEvolucao(x, q) < 0).length - 1) : -1;
  return (
    <div className={`questao-tela m-${m}`}>
      <h1 className="sr">{nomeMat}: questão fora do ar</h1>
      <div className="q-barra">
        <button className="q-volta" onClick={aoVoltar} aria-label="Voltar" title="Voltar (Esc)"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
          <span className="n">{nomeMat}</span>
          <TopoTexto nome={cap(mod?.nome || sub?.nome || '')} nivel={nomeNivel(nivelDe(q.dif))} n={pos >= 0 ? pos + 1 : undefined} de={lista.length} />
          {pos >= 0 && <span className="p" aria-hidden><i style={{ width: `${((pos + 1) / lista.length) * 100}%` }} /></span>}
        </div>
        <BotaoTelaCheia />
      </div>
      <div className="q-grade">
        <article className="folha q-cartao">
          <EnunciadoQuestao m={m} q={q}
            antes={<span className={`etq cor nivel n-${nivelDe(q.dif)}`}>{nomeNivel(nivelDe(q.dif))}</span>}
            depois={<>{sub && <span className="etq q-sub" title={cap(sub.nome)}>{cap(sub.nome)}</span>}{etq}</>}
            acao={<Marcador key={q.id} m={m} id={q.id} marcada={!!eq?.rev} mudo />} />
          {/* o pé da questão normal ("Sua resposta" + letras), com o rótulo "Questão indisponível" e uma linha no lugar das letras */}
          <div className={'q-resp q-indisp' + (questaoEmTexto(q, urlPrint(m, q.id)) ? ' com-texto' : '')}>
            <div className="q-bolhas" role="status" aria-label={q.indisponivel ? 'Questão indisponível' : ETIQUETA_OCULTO}><p className="q-indisp-txt">{q.indisponivel ? 'Erro no gabarito oficial, sem errata da banca. Apenas para consulta.' : `Oculta para o aluno: ${q.pendente || 'fora do ar'}.`}</p></div>
          </div>
        </article>
        <aside className="folha q-lado" id="q-lado" aria-label="Teoria e fonte">
          <AbasPainel aba={aba} aoMudar={setAba} sem={['res']} />
          <div className="q-lado-corpo" id="q-lado-corpo">
            {aba === 'teo' && (
              <div className="q-teoria">
                <p className="q-teo-rot"><i className="ponto-sub" aria-hidden /><span>Teoria desta questão · <b>{cap(sub?.nome || mod?.nome || '')}</b></span></p>
                {cartoesTeoria.length ? cartoesTeoria.map((c, i) => <CartaoTeoriaView key={i} c={c} />) : <p className="miolo">A teoria deste conteúdo está em preparação.</p>}
              </div>
            )}
            {aba === 'fon' && <FonteQuestao q={q} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

const TECLAS = 'Teclado: A–E escolhe · Shift + letra risca · Enter confirma e avança · H dica · P pausa · Esc volta';
