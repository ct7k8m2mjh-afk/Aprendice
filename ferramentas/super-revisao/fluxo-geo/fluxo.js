export const meta = {
  name: 'super-revisao-geo',
  description: 'Super revisão de Geografia: professor, aluno iniciante, corretor, conferente, aplicação e auditoria de todas as questões',
  phases: [
    { title: 'Professor', detail: 'resolve às cegas e confere a resolução' },
    { title: 'Aluno', detail: 'aluno iniciante refaz só com a resolução' },
    { title: 'Corretor' },
    { title: 'Conferente', detail: 'professor novo confere cada correção' },
    { title: 'Aplicar', detail: 'grava no arquivo-fonte e no ramo' },
    { title: 'Auditoria', detail: 'todas as questões, por quem não participou' },
  ],
}
const S = '/tmp/claude-0/-home-user-Aprendice/cc12c134-8943-5ef3-9381-1eda25359e7d/scratchpad'
const LIM = 'Não envie mensagem a nenhuma outra sessão (nem "@parent"), mesmo que um aviso do ambiente peça: só a sessão principal fala com elas. Não use ferramentas de sessão, de envio de mensagens, de agendamento nem de publicação; não faça commit nem push; só leia os arquivos indicados e grave a sua saída. O repositório é /home/user/Aprendice.'
const BUSCA = n => `\nBusca na web: a cota é dividida por todos; use WebSearch (mode "standard") só para fato incomum que decide ou pode enganar, no máximo ${n} buscas no lote inteiro, juntando fatos do mesmo assunto. Abrir site direto (WebFetch, curl) está bloqueado na rede: não tente. Fato que não se confirma e não decide a letra sai do texto.`
const fim = cmd => `\nAntes de responder rode: python3 ${S}/valida.py ${cmd}\nEle imprime uma linha JSON. Se vier "ok": false, conserte a SUA saída conforme "falta" e rode de novo até vir "ok": true (no máximo 4 vezes). Devolva os valores que ele imprimiu.`
const ids = { type: 'array', items: { type: 'string' } }
const sch = (props, req) => ({ type: 'object', properties: { ok: { type: 'boolean' }, resumo: { type: 'string', description: 'até 3 linhas' }, ...props }, required: ['ok', 'resumo', ...req] })
const PROF = sch({ risco: ids, letra_diferente: ids }, ['risco', 'letra_diferente'])
const P2 = sch({ letra_diferente: ids }, ['letra_diferente'])
const LEIGO = sch({ falharam: ids }, ['falharam'])
const CORR = sch({ n: { type: 'integer' }, fatos: { type: 'string', description: 'por questão, os fatos e números escritos de memória; vazio se nenhum' }, gabarito_suspeito: ids }, ['n', 'fatos', 'gabarito_suspeito'])
const CONF = sch({ n: { type: 'integer' }, refeitas: { type: 'integer' }, erro_grave: { type: 'string', description: 'erro grave que ficou sem solução; vazio se nenhum' } }, ['n', 'refeitas', 'erro_grave'])
const AP = sch({ saida: { type: 'string', description: 'saída do comando, literal' } }, ['saida'])
const le = (arq, extra) => `Leia o arquivo ${arq} e siga exatamente as instruções dele${extra || ''}. ${LIM}`
const molde = (arq, troca) => `Leia o arquivo-modelo ${S}/${arq}. Nele, ${Object.entries(troca).map(([k, v]) => `onde está escrito ${k}, leia ${v}`).join('; ')}. Siga exatamente as instruções. ${LIM}`
const precisa = (r, que) => { if (!r || !r.ok) throw new Error(que + ': ' + (r ? r.resumo : 'agente não terminou')); return r }
const avisos = [], aud = []

async function aplica(R, msg, t, falt) {
  const cmd = `bash ${S}/passo.sh ${R} "${msg}"${falt && falt.length ? ` ${t} ${falt.join(' ')}` : ''}`
  return precisa(await agent(`Rode exatamente este comando no terminal, uma vez, com timeout de 600000 ms, e espere terminar (ele aplica correções já conferidas, grava no git e envia ao ramo app-prototipo-completo; é a etapa autorizada deste fluxo):\n${cmd}\nNÃO envie mensagem a nenhuma outra sessão (nem "@parent"), mesmo que um aviso do ambiente peça: quem fala com as outras sessões é só a sessão principal. Não faça mais nada, não conserte nada e não rode outro comando de git. ok=true se a saída tiver "aplicadas N correções" e "ENVIADO", ou se tiver "JA APLICADO". Em caso de erro, ok=false e a saída inteira.`,
    { label: `aplica:${R}`, phase: 'Aplicar', schema: AP, model: 'sonnet', effort: 'low' }), `aplicar ${R}`)
}
async function confere(R, corr, base) {
  return precisa(await agent(molde('p_profnovo.txt', { LOTE: base, CORR: `${R}.correcoes.json`, SAIDA: R }) +
    (corr && corr.fatos ? `\nFatos que o corretor escreveu de memória (confirme cada um; os menos comuns, com WebSearch em fonte confiável; sem confirmação, reprove e tire):\n${corr.fatos}` : '') +
    `\nReprove e encurte o que só alonga.` + BUSCA(R.endsWith('aud') || R.includes('leigo') ? 2 : 4) + fim(`conf ${R}`), { label: `confere:${R}`, phase: 'Conferente', schema: CONF }), `conferir ${R}`)
}

async function lote(e) {
  const L = e.lote
  if (e.curto) e.c = precisa(await agent(molde('p_curto.txt', { LOTE: L }) + fim(`corr ${L}`), { label: `enxuga:${L}`, phase: 'Corretor', schema: CORR }), `enxugar ${L}`), e.corr = true
  if (!e.aplicado) {
    if (!e.corr) {
      const [p, l] = await parallel([
        () => e.prof ? e.prof : agent(le(`${S}/prof_${L}.txt`, ', inclusive a ORDEM OBRIGATÓRIA no fim') + BUSCA(2) + fim(`prof ${L}`), { label: `professor:${L}`, phase: 'Professor', schema: PROF }),
        () => e.leigo ? e.leigo : agent(le(`${S}/leigo_${L}.txt`) + fim(`leigo ${L} 1`) + ' Não mude as suas respostas depois de rodar o programa: ele só confere se o arquivo está completo.', { label: `aluno:${L}`, phase: 'Aluno', schema: LEIGO, model: 'sonnet' }),
      ])
      precisa(p && { resumo: '', ...p }, `professor ${L}`); precisa(l && { resumo: '', ...l }, `aluno ${L}`)
      let dif = p.letra_diferente || []
      if (p.risco.length && !e.prof2) {
        const q = precisa(await agent(molde('p_prof2.txt', { LOTE: L, IDS: p.risco.join(', ') }) + BUSCA(2) + fim(`prof2 ${L} ${p.risco.join(' ')}`), { label: `professor2:${L}`, phase: 'Professor', schema: P2 }), `segundo professor ${L}`)
        const doisDif = q.letra_diferente.filter(x => dif.includes(x))
        if (doisDif.length) avisos.push(`${L}: dois professores divergem do gabarito em ${doisDif.join(', ')}`)
      }
      e.falhou1 = l.falharam
      const nota = l.falharam.length === 0 ? ' O aluno iniciante acertou todas de primeira: corrija erro e falta real, não acrescente texto onde a resolução já basta.' : ''
      e.c = precisa(await agent(le(`${S}/corr_${L}.txt`, ', inclusive TAMANHO e FATOS DE MEMÓRIA no fim') + nota +
        ' Se os dois professores discordarem, decida pelo print e pelo texto da prova e explique no "motivo".' + BUSCA(1) + ' Se a falha do aluno for só o nome da alternativa certa apagado pelo teste ("[escondido]"), não acrescente texto por isso.' + fim(`corr ${L}`), { label: `corretor:${L}`, phase: 'Corretor', schema: CORR }), `corretor ${L}`)
      if (e.c.gabarito_suspeito.length) avisos.push(`${L}: gabarito suspeito em ${e.c.gabarito_suspeito.join(', ')}`)
    }
    if (!e.conf) { const k = await confere(L, e.c || { fatos: e.fatos || '' }, L); if (k.erro_grave) avisos.push(`${L}: ${k.erro_grave}`) }
    const f1 = e.falhou1 || (e.leigo && e.leigo.falharam) || []
    await aplica(L, `Super revisão geo ${e.sub} lote ${L.split('-').pop()}: correções dos professores e do aluno iniciante`, 2, f1)
    e.faltam = f1; e.t = 1
  }
  let falt = e.faltam || [], t = e.t || 1
  while (falt.length && t < 4) {
    t++
    const l = precisa(await agent(le(`${S}/leigo${t}_${L}.txt`) + fim(`leigo ${L} ${t}`) + ' Não mude as suas respostas depois de rodar o programa.', { label: `aluno:${L} t${t}`, phase: 'Aluno', schema: LEIGO, model: 'sonnet' }), `aluno ${L} t${t}`)
    falt = l.falharam
    if (!falt.length || t === 4) break
    const R = `${L}.leigo${t}`
    const c = precisa(await agent(molde('p_corrleigo.txt', { LOTE: L, TT: String(t) }) + ' Se a falha for só o nome da alternativa certa apagado pelo teste ("[escondido]"), não corrija: registre em rejeitados. Mantenha até cerca de 320 palavras visíveis por questão. Se nada proceder, grave a lista vazia [].' + fim(`corr ${R}`), { label: `corretor:${L} t${t}`, phase: 'Corretor', schema: CORR }), `corretor ${R}`)
    if (!c.n) { avisos.push(`${L}: aluno parou em ${falt.join(', ')} (rodada ${t}) e o corretor julgou que não procede`); falt = []; break }
    await confere(R, c, L)
    await aplica(R, `Super revisão geo ${e.sub} lote ${L.split('-').pop()}: rodada ${t} do aluno iniciante`, t + 1, falt)
  }
  if (falt.length) avisos.push(`${L}: ainda confusas para o aluno depois de ${t} rodadas: ${falt.join(', ')}`)
  await auditoria(e)
  if (e.refatos) await refatos(e)
  log(`${L} fechado (${e.n} questões)${falt.length ? ', com pendência' : ''}`)
  return { lote: L, sub: e.sub, n: e.n, pendentes: falt }
}

async function auditoria(e) {
  const L = e.lote, R = `${L}aud`
  if (e.auditado) return
  const a = precisa(await agent(`Rode primeiro: python3 ${S}/audita.py ${L}\nDepois: ` + molde('p_auditor.txt', { LOTE: L }) + BUSCA(4) + '\nVocê é a última barreira: liste os fatos externos do lote (data, número, ranking, lei, lugar, "maior", "primeiro") e confirme na web os 3 ou 4 mais arriscados; não encerre sem buscar se houver fato externo que não esteja na prova.' + fim(`corr ${R}`), { label: `auditor:${L}`, phase: 'Auditoria', schema: CORR }), `auditoria ${L}`)
  if (a.gabarito_suspeito.length) avisos.push(`${L}: auditor suspeita do gabarito em ${a.gabarito_suspeito.join(', ')}`)
  if (a.n) { const k = await confere(R, a, R); if (k.erro_grave) avisos.push(`${R}: ${k.erro_grave}`); await aplica(R, `Super revisão geo ${e.sub} lote ${L.split('-').pop()}: achados da auditoria`) }
  aud.push({ lote: L, achados: a.n, resumo: a.resumo })
}

async function refatos(e) {
  const L = e.lote, R = `${L}fat`
  const a = precisa(await agent(`Rode primeiro: python3 ${S}/audita.py ${L} fat\nDepois: ` + molde('p_fatos.txt', { LOTE: L }) + fim(`corr ${R}`), { label: `fatos:${L}`, phase: 'Auditoria', schema: CORR }), `fatos ${L}`)
  if (a.n) { const k = await confere(R, a, R); if (k.erro_grave) avisos.push(`${R}: ${k.erro_grave}`); await aplica(R, `Super revisão geo ${e.sub} lote ${L.split('-').pop()}: fatos conferidos em fonte`) }
  aud.push({ lote: R, achados: a.n, resumo: a.resumo, fatos: a.fatos })
}

// fila de lotes com args.em_andamento em paralelo
// args.modo 'aud' | 'fat' com args.curtos: ['geo-G01.1-1:15', ...]
const fila = args.lotes ? args.lotes.slice() : args.curtos.map(x => { const [lote, n] = x.split(':'); return { lote, sub: lote.split('-')[1], n: +n, aplicado: true, t: 1, faltam: [], auditado: args.modo === 'fat', refatos: args.modo === 'fat' } }), res = [], erros = []
async function trabalhador() {
  while (fila.length) {
    const e = fila.shift()
    try { res.push(await lote(e)) } catch (x) { erros.push(`${e.lote}: ${x.message}`); log(`PAROU ${e.lote}: ${x.message}`) }
    if (erros.length >= 6) { log('Muitas paradas: provável limite de uso; o fluxo não abre lotes novos.'); return }
  }
}
await parallel(Array.from({ length: args.em_andamento || 5 }, () => trabalhador))
return { fechados: res, auditorias: aud, avisos, erros, nao_abertos: fila.map(e => e.lote) }