/**
 * Flashcards no Início (Aaron, rodada 15 da proposta; no site em 24/12/2026): o cartão inteiro leva à aba Flashcards.
 * A contagem é a de verdade (cartões vencidos e novos de hoje, das nove matérias) e os cartões do palco são os de verdade,
 * encolhidos (ui/CartaoVitrine.tsx; dono, 30/12/2026), um de cada matéria, cada um na sua cor, trocando a cada dia.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MATERIAS_ATIVAS } from '../../dados/materias';
import type { MateriaConteudo, MateriaId } from '../../dados/tipos';
import type { Estado } from '../../estado/tipos';
import { previasFlash } from '../../logica/previasFlash';
import { N_SESSAO_FLASH, vencidosENovos } from '../../logica/sessaoFlash';
import { N_VITRINE, PalcoCartoes, type ItemVitrine } from '../CartaoVitrine';

/**
 * Os cartões de hoje, pela mesma conta da aba Flashcards (cartões que o aluno tirou com "Não curti" ficam de fora):
 * `vencidos` são os que voltaram para revisar; `novos`, os que ele ainda não respondeu; `jaUsou`, se já respondeu algum.
 */
export function contaFlashcards(conteudos: Partial<Record<MateriaId, MateriaConteudo>>, e: Estado, agora = Date.now()): { vencidos: number; novos: number; jaUsou: boolean } {
  let vencidos = 0, novos = 0, jaUsou = false;
  for (const m of MATERIAS_ATIVAS) {
    const c = conteudos[m.id];
    if (!c) continue;
    const s = e.materias[m.id];
    const flash = s?.flash || {};
    if (Object.values(flash).some((x) => x?.hist?.length)) jaUsou = true;
    const l = vencidosENovos([...c.flash, ...(c.flashImg || [])].filter((x) => s?.flg?.[x.id]?.g !== -1), flash, agora);
    vencidos += l.venc.length; novos += l.novos.length;
  }
  return { vencidos, novos, jaUsou };
}

/** A linha do pé do cartão: quantos voltaram para revisar; sem nenhum, os novos da rodada de hoje (até 20). */
export function linhaFlashcards(c: { vencidos: number; novos: number; jaUsou: boolean }): string {
  if (!c.jaUsou) return 'Conhecer os cartões';
  if (c.vencidos) return `${c.vencidos.toLocaleString('pt-BR')} para revisar hoje`;
  if (c.novos) { const n = Math.min(N_SESSAO_FLASH, c.novos); return `${n} ${n === 1 ? 'cartão novo' : 'cartões novos'} para hoje`; }
  return 'Tudo em dia por hoje';
}

/** Os cartões do palco: um de cada matéria, começando por uma matéria diferente a cada dia. */
export function cartoesDoPalco(conteudos: Partial<Record<MateriaId, MateriaConteudo>>, dia = Math.floor(Date.now() / 864e5)): ItemVitrine[] {
  const com = MATERIAS_ATIVAS.flatMap((m) => { const c = conteudos[m.id] && previasFlash(conteudos[m.id]!.flash, 1, dia)[0]; return c ? [{ m: m.id, c }] : []; });
  return Array.from({ length: Math.min(N_VITRINE, com.length) }, (_, i) => com[(dia * N_VITRINE + i) % com.length]);
}

export function FlashcardsInicio({ e, conteudos }: { e: Estado; conteudos: Partial<Record<MateriaId, MateriaConteudo>> | null }) {
  const conta = conteudos ? contaFlashcards(conteudos, e) : null;
  const palco = useMemo(() => (conteudos ? cartoesDoPalco(conteudos) : []), [conteudos]);
  const linha = conta ? linhaFlashcards(conta) : '';
  return (
    <Link className="grande-item fl15" to="/flashcards" data-bloco="flashcards">
      <span className="grande-txt">
        <b className="grande-tit tt"><span className="t2">Flashcards</span></b>
        <span className="grande-p">Responda com uma palavra e memorize cada conteúdo.</span>
        <span className="grande-pe"><span className="grande-seta" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg></span><span className="grande-num">{linha}</span></span>
      </span>
      <PalcoCartoes itens={palco} />
    </Link>
  );
}
