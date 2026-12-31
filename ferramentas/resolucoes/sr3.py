#!/usr/bin/env python3
"""Super revisão (SR-3: por, his, ing) — lotes por conteúdo e aplicação de correções no arquivo-fonte.

Antes: `cd app && python3 scripts/converte.py` (lê o banco montado em app/public/conteudo, só leitura).

  python3 ferramentas/resolucoes/sr3.py subs <m>                 conteúdos na ordem da revisão, com nº de questões
  python3 ferramentas/resolucoes/sr3.py lote <m> <sub> <k> [N]   lote k de N questões (padrão 15): as próximas do conteúdo
                                                                 que ainda não estão em lote nenhum (k = 0: próximo número);
                                                                 grava docs/revisao-site/super-revisao/trabalho/<m>-<sub>-<k>.json
                                                                 (questão, gabarito, print, resolução como o site mostra, fonte)
  python3 ferramentas/resolucoes/sr3.py modelo <m> <sub>         lote de conversão ao modelo de Português (02/12/2026):
                                                                 questões já revistas fora do modelo → trabalho/<m>-<sub>-mK.json
  python3 ferramentas/resolucoes/sr3.py leigo <lote> [t]         ALUNO LEIGO, tentativa t (1 = lote inteiro; t>1 = só quem falhou):
                                                                 <lote>.leigo<t>-resolucao.json (sem letra nem resposta) e
                                                                 <lote>.leigo<t>-questoes.json; leigo-placar <lote> confere
  python3 ferramentas/resolucoes/sr3.py aplica <correcoes.json>  aplica no arquivo-fonte (app/conteudo-fonte/provas/<p>/
                                                                 resolucoes*.json; as questões antigas, do protótipo, em
                                                                 app/conteudo-fonte/correcoes-res/<m>.json: app-atual/ não se altera):
      [{"id": "...", "campo": "erradas.B" | "passos.2.porque" | "armadilha" | "essencial.cuidado" | "antes.texto" ...,
        "antes": "<texto atual, conferido>", "novo": <valor>}]
      O "antes" tem de bater com o texto atual (proteção contra campo errado). Nunca mexe em enunciado, gabarito ou ids.
"""
import re
import glob
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lote as L  # noqa: E402

PUB = os.path.join(RAIZ, 'app', 'public', 'conteudo')
TRAB = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', 'trabalho')
PROVAS = os.path.join(RAIZ, 'app', 'conteudo-fonte', 'provas')
ANTIGO = os.path.join(RAIZ, 'app-atual')
CORRECOES = os.path.join(RAIZ, 'app', 'conteudo-fonte', 'correcoes-res')
CAMPOS_RES = {'quadro', 'caminhos', 'visual'}  # ficam fora de 'resolucao' no arquivo da prova


def ler(f, p=None):
    if not os.path.exists(f):
        return p
    return json.load(open(f, encoding='utf-8'))


def gravar(f, d):
    # mantém o formato do arquivo: app-atual é JSON compacto sem quebra final; provas, indent=1 com quebra final
    compacto = os.path.exists(f) and not open(f, encoding='utf-8').read(2).startswith('{\n')
    with open(f, 'w', encoding='utf-8') as h:
        if compacto:
            h.write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
        else:
            json.dump(d, h, ensure_ascii=False, indent=1)
            h.write('\n')


def questoes(m):
    b = ler(os.path.join(PUB, m, 'banco.json'))
    res = {}
    for f in glob.glob(os.path.join(PUB, m, 'res', '*.json')):
        for k, v in ler(f).items():
            res[k] = v
    # só o que o aluno vê no site (dono, 23/11): pendente ou retirada não aparece
    qs = [q for q in b if q['id'] in res and not q.get('anuladaAprendice') and not q.get('outraMateria')
          and not q.get('pendente') and not q.get('retirada')
          and not q.get('indisponivel')]  # indisponível: não aparece ao aluno
    return qs, res


def ordem(q):
    base = 0 if q['escola'] == 'ENEM' else (1 if q['escola'] in L.ALVO else 2)
    return (base, int(q.get('dif') or 0), str(q.get('ano')), q['id'])


def por_sub(m):
    qs, res = questoes(m)
    d = {}
    for q in qs:
        d.setdefault(q['sub'], []).append(q)
    for v in d.values():
        v.sort(key=ordem)
    return dict(sorted(d.items(), key=lambda kv: [int(x) if x.isdigit() else x for x in kv[0].replace('.', ' ').replace(m[0].upper(), ' ').split()])), res


_IDX = {}


def indice_fontes(m):
    """qid -> (arquivo, tipo) para as resoluções de prova e as antigas."""
    if m in _IDX:
        return _IDX[m]
    idx = {}
    pasta = os.path.join(ANTIGO, m, 'res')
    if os.path.isdir(pasta):
        for f in glob.glob(os.path.join(pasta, '*.json')):
            for k in ler(f):
                idx[k] = (f, 'antigo')
    prov = {}
    for f in sorted(glob.glob(os.path.join(PROVAS, '*', 'resolucoes*.json'))):
        d = ler(f)
        for k, v in d.items():
            if v.get('aprovada'):
                # a da matéria vence a genérica
                if k not in prov or os.path.basename(f) == f'resolucoes-{m}.json':
                    prov[k] = f
    for k, f in prov.items():
        idx.setdefault(k, (f, 'prova'))
    _IDX[m] = idx
    return idx


def acha_fonte(m, qid, res_site):
    idx = indice_fontes(m)
    if qid in idx:
        return idx[qid]
    # resolução de prova aplicada a questão antiga (mesma questão, id antigo): procura pelo conteúdo igual
    alvo = json.dumps(res_site.get('resposta'), ensure_ascii=False)
    for f in glob.glob(os.path.join(PROVAS, '*', 'resolucoes*.json')):
        for k, v in ler(f).items():
            if v.get('aprovada') and json.dumps(v['resolucao'].get('resposta'), ensure_ascii=False) == alvo \
                    and v['resolucao'].get('armadilha') == res_site.get('armadilha'):
                return (f, 'prova', k)
    return (None, None)


def cmd_subs(m):
    d, _ = por_sub(m)
    _, subs = L.nomes_materia(m)
    tot = 0
    for s, v in d.items():
        tot += len(v)
        print(f'{s:8} {len(v):4}  {subs.get(s, "")}')
    print('total', tot)


def revisadas_f(m):
    return os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', f'{m}-revisadas.json')


def ja_em_lote(m, sub):
    """ids já revisados (arquivo versionado <m>-revisadas.json) ou em algum lote de trabalho do conteúdo."""
    ids = set(ler(revisadas_f(m), {}).get(sub, []))
    for f in glob.glob(os.path.join(TRAB, f'{m}-{sub}-*.json')):
        b = os.path.basename(f)[len(f'{m}-{sub}-'):-5]
        if b.isdigit():
            ids |= {e['id'] for e in ler(f)}
    return ids


def cmd_lote(m, sub, k, n=15):
    """k = número do lote. Lote novo pega as próximas n questões do conteúdo que ainda não estão em lote nenhum
    (o banco cresce: questão nova entra no fim, sem mudar os lotes já feitos). k = 0: o próximo número livre."""
    d, res = por_sub(m)
    if k == 0:
        k = 1
        while os.path.exists(os.path.join(TRAB, f'{m}-{sub}-{k}.json')):
            k += 1
    if os.path.exists(os.path.join(TRAB, f'{m}-{sub}-{k}.json')):
        sys.exit(f'{m}-{sub}-{k} já existe: não refaço (apague o arquivo para remontar)')
    feitos = ja_em_lote(m, sub)
    qs = [q for q in d.get(sub, []) if q['id'] not in feitos][:n]
    if not qs:
        print(f'{m} {sub}: nenhuma questão fora de lote (conteúdo completo)')
        return
    ent = []
    for q in qs:
        if q.get('print'):
            ent += L.entrada(m, [q])
        else:  # questão antiga do protótipo: texto e alternativas no banco; print em public/<m>/prints
            alts = q.get('alts')
            if isinstance(alts, str):
                import ast
                try:
                    alts = ast.literal_eval(alts)
                except Exception:
                    alts = {'texto': alts}
            ent.append({'id': q['id'], 'prova': f"{q['escola']} {q['ano']}" + (f" {q['fase']}" if q.get('fase') else '')
                        + f" · questão {q['n']}", 'conteudo': q['sub'], 'nivel': q.get('dif'),
                        'gabarito_oficial': q['gab'], 'letras': sorted(alts) if isinstance(alts, dict) else [],
                        'print': os.path.join('app', 'public', 'conteudo', m, 'prints', q['id'] + '.webp'),
                        'ver_no_site': f"#/m/{m}/q/{q['id']}", 'tem_figura': bool(q.get('figura')),
                        'texto_da_prova': q.get('enun', ''), 'alternativas': alts, 'ler_o_print': True,
                        'url_da_fonte': q.get('url')})
    for e, q in zip(ent, qs):
        e['resolucao_no_site'] = res[q['id']]
        e['dif'] = q.get('dif')
        f = acha_fonte(m, q['id'], res[q['id']])
        e['fonte'] = os.path.relpath(f[0], RAIZ) if f[0] else None
        if len(f) == 3:
            e['fonte_id'] = f[2]
    os.makedirs(TRAB, exist_ok=True)
    out = os.path.join(TRAB, f'{m}-{sub}-{k}.json')
    gravar(out, ent)
    # o que o ALUNO recebe: 1º só a questão; 2º a correção como o site mostra (os 4 blocos)
    so_q = [{x: e[x] for x in ('id', 'prova', 'texto_da_prova', 'alternativas', 'print', 'ler_o_print', 'ocr_do_print')
             if x in e} for e in ent]
    gravar(os.path.join(TRAB, f'{m}-{sub}-{k}.aluno-questoes.json'), so_q)
    cor = []
    for e in ent:
        r = e['resolucao_no_site']
        cor.append({'id': e['id'], 'gabarito': e['gabarito_oficial'],
                    '1_por_que_eu_errei (texto da letra que você marcou, se errou)': r.get('erradas', {}),
                    '2_resposta_correta': r.get('resposta'), '2_a_pegadinha': r.get('armadilha'),
                    '3_resolucao_passo_a_passo': [{k2: p.get(k2) for k2 in ('faz', 'conta', 'porque') if p.get(k2)}
                                                  for p in r.get('passos', [])],
                    '4_por_que_as_outras_estao_erradas (fechado; abre ao clicar)': r.get('erradas', {})})
    gravar(os.path.join(TRAB, f'{m}-{sub}-{k}.aluno-correcao.json'), cor)
    print(out, len(ent), 'questões;', len(d[sub]) - len(feitos) - len(ent), 'ainda fora de lote no conteúdo')
    sem = [e['id'] for e in ent if not e['fonte']]
    if sem:
        print('SEM FONTE:', sem)


def caminho(alvo, campo):
    partes = campo.split('.')
    cur = alvo
    for p in partes[:-1]:
        cur = cur[int(p)] if isinstance(cur, list) else cur.setdefault(p, {})
    return cur, (int(partes[-1]) if isinstance(cur, list) else partes[-1])


_ALT = re.compile(r'(^|[.!?:;] |\()A ([A-E])(?=[ ,.:;)])(?!\. \w)')  # 'A D. Alba' e 'A E. coli' não são letra


def _sem_nbsp(o):
    """compara sem o espaço inseparável posto antes de ✓/✗ (correção em massa de 02/12)"""
    return json.dumps(o, ensure_ascii=False).replace('\u00a0', ' ').replace('\xa0', ' ').replace('\u00a0', ' ')


def norm_alt(o):
    """'A A diz' -> 'A alternativa A diz' (regra da revisão funcional de 02/12)."""
    if isinstance(o, str):
        o = _ALT.sub(lambda m: m.group(1) + 'A alternativa ' + m.group(2), o)
        return re.sub(r' ([✓✗])', '\u00a0\\1', o)
    if isinstance(o, list):
        return [norm_alt(x) for x in o]
    if isinstance(o, dict):
        return {k: norm_alt(v) for k, v in o.items()}
    return o


def cmd_aplica(arq):
    corr = ler(arq)
    cache = {}
    feitos = 0
    for c in corr:
        m = c.get('m', 'por')
        f = c['fonte'] if c.get('fonte') else None
        if not f:
            sys.exit(f'{c["id"]}: correção sem "fonte"')
        f = os.path.join(RAIZ, f)
        kid = c.get('fonte_id') or c['id']
        if os.path.abspath(f).startswith(ANTIGO + os.sep):
            # app-atual/ (protótipo) não se altera: a resolução antiga corrigida vai para
            # app/conteudo-fonte/correcoes-res/<m>.json, que o converte.py aplica por cima (CLAUDE.md, princípio 8)
            mm = os.path.relpath(f, ANTIGO).split(os.sep)[0]
            fc = os.path.join(CORRECOES, mm + '.json')
            d = cache.setdefault(fc, ler(fc, {}))
            if kid not in d:
                base = json.loads(json.dumps(ler(f)[kid]))
                base.pop('img', None)
                base.pop('id', None)
                d[kid] = base
        else:
            d = cache.setdefault(f, ler(f))
        r = d[kid]
        if '/provas/' in f:
            raiz = r if c['campo'].split('.')[0] in CAMPOS_RES else r['resolucao']
        else:
            raiz = r
        pai, ch = caminho(raiz, c['campo'])
        atual = pai[ch] if (isinstance(pai, list) and ch < len(pai)) or (isinstance(pai, dict) and ch in pai) else None
        if 'antes' in c and atual != c['antes'] and atual != norm_alt(c['antes']) and _sem_nbsp(atual) != _sem_nbsp(norm_alt(c['antes'])):
            sys.exit(f'{c["id"]} {c["campo"]}: "antes" não bate com o arquivo.\n  arquivo: {atual!r}\n  antes:   {c["antes"]!r}\n'
                     f'NADA DO LOTE FOI GRAVADO ({len(corr)} correções): acerte este "antes" e rode de novo antes de registrar.')
        if c.get('apagar'):
            if isinstance(pai, list):
                pai.pop(ch)
            else:
                pai.pop(ch, None)
        elif isinstance(pai, list) and ch == len(pai):
            pai.append(norm_alt(c['novo']))
        else:
            pai[ch] = norm_alt(c['novo'])
        feitos += 1
    if SECO:
        print('teste (--seco): nada gravado;', feitos, 'correções conferem')
        return
    for f, d in cache.items():
        gravar(f, d)
    print('aplicadas', feitos, 'correções em', len(cache), 'arquivos')


def faltam_no_arquivo(corr):
    """Correções da lista que não estão no arquivo-fonte (o `aplica` não rodou ou parou antes de gravar)."""
    cache, fora = {}, []
    for c in corr:
        f = os.path.join(RAIZ, c['fonte'])
        kid = c.get('fonte_id') or c['id']
        if os.path.abspath(f).startswith(ANTIGO + os.sep):
            f = os.path.join(CORRECOES, os.path.relpath(f, ANTIGO).split(os.sep)[0] + '.json')
        r = cache.setdefault(f, ler(f, {})).get(kid) or {}
        raiz = r if '/provas/' not in f or c['campo'].split('.')[0] in CAMPOS_RES else r.get('resolucao') or {}
        try:
            pai, ch = caminho(json.loads(json.dumps(raiz)), c['campo'])
            atual = pai[ch]
        except (KeyError, IndexError, TypeError, ValueError):
            atual = None
        if not c.get('apagar') and _sem_nbsp(atual) != _sem_nbsp(norm_alt(c['novo'])):
            fora.append(c)
    return fora


def confere_gravado(lote):
    """Trava de 31/12/2026: três lotes de Português entraram no controle sem as correções terem chegado ao site, porque
    o `aplica` para no primeiro "antes" que não bate e não grava nada. Quem registra confere antes: se mais da metade
    das correções não está no arquivo-fonte, para com erro; se faltam poucas, só avisa (uma correção pode cobrir outra)."""
    corr = ler(os.path.join(TRAB, lote) + '.final.json', []) or ler(os.path.join(TRAB, lote) + '.correcoes.json', [])
    corr = [c for c in corr if c.get('fonte') and not c.get('apagar')]
    fora = faltam_no_arquivo(corr)
    for c in fora:
        print('NÃO ESTÁ NO ARQUIVO:', c['id'], c['campo'])
    if len(fora) * 2 > len(corr):
        sys.exit(f'{lote}: {len(fora)} de {len(corr)} correções não estão no site. Nada foi registrado: rode o `aplica` e '
                 'acerte o "antes" que não bate.')


def cmd_registra(lote):
    """Acrescenta ao <m>-achados.jsonl os achados do lote (correções conferidas, rejeitados, dados, gabarito)."""
    confere_gravado(lote)
    m, sub = lote.split('-')[0], lote.split('-')[1]
    base = os.path.join(TRAB, lote)
    conf = {(c['id'], c['campo']): c for c in ler(base + '.conferencia.json', [])}
    out = []
    for c in ler(base + '.correcoes.json', []):
        k = conf.get((c['id'], c['campo']), {})
        out.append({'id': c['id'], 'sub': sub, 'papel': c.get('papel', 'professor'), 'campo': c['campo'],
                    'problema': c.get('motivo', ''), 'correcao': c['novo'] if isinstance(c['novo'], str) else 'lista nova',
                    'status': 'corrigido' if k.get('ok', True) else 'refeito na conferência'})
    for k in conf.values():
        if k.get('fora_das_correcoes') and k.get('como_deve_ficar'):
            out.append({'id': k['id'], 'sub': sub, 'papel': 'professor-novo', 'campo': k['campo'],
                        'problema': k.get('problema', ''), 'correcao': k['como_deve_ficar'] if isinstance(k['como_deve_ficar'], str) else 'lista nova',
                        'status': 'corrigido'})
    for r in ler(base + '.rejeitados.json', []):
        if isinstance(r, str):  # linha solta "Pxxxx (papel): motivo"
            mm = re.match(r'(P[0-9a-f]+)\s*(?:\(([^)]*)\))?:?\s*(.*)', r, re.S)
            r = {'id': mm.group(1), 'papel': mm.group(2) or '', 'motivo': mm.group(3)} if mm else {'motivo': r}
        out.append({'id': r.get('id', ''), 'sub': sub, 'papel': r.get('papel', ''), 'campo': r.get('campo', ''),
                    'problema': r.get('apontamento', r.get('problema', '')), 'correcao': r.get('motivo', r.get('porque', '')),
                    'status': 'não procede'})
    for d in ler(base + '.dados.json', []):
        out.append({'id': d['id'], 'sub': sub, 'papel': 'dados', 'campo': 'enunciado/print', 'problema': d['problema'],
                    'correcao': '', 'status': 'para a coordenação'})
    for g in ler(base + '.gabarito.json', []):
        out.append({'id': g['id'], 'sub': sub, 'papel': 'professor', 'campo': 'gabarito', 'problema': g.get('motivo', ''),
                    'correcao': '', 'status': 'para a coordenação'})
    f = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', f'{m}-achados.jsonl')
    with open(f, 'a', encoding='utf-8') as h:
        for x in out:
            h.write(json.dumps(x, ensure_ascii=False) + '\n')
    print(lote, len(out), 'achados registrados')
    # lote gravado: as questões entram na lista versionada de revisadas (retomada em outro contêiner)
    rv = ler(revisadas_f(m), {})
    ids = [e['id'] for e in ler(base + '.json', [])]
    rv[sub] = sorted(set(rv.get(sub, [])) | set(ids))
    gravar(revisadas_f(m), rv)


def cmd_final(lote):
    """<lote>.final.json = correções com a versão do professor novo onde ele recusou (ok=false)."""
    base = os.path.join(TRAB, lote)
    conf = {(c['id'], c['campo']): c for c in ler(base + '.conferencia.json', [])}
    # conferência só das mudanças do auditor (30/12): ajuste substitui; recusa sem texto descarta a mudança
    for c2 in ler(base + '.conferencia2.json', []):
        k = conf.get((c2['id'], c2['campo']))
        if not k:  # item novo de quem conferiu o auditor: entra também (30/12, lote 4 de P02.2)
            if c2.get('como_deve_ficar') is not None:
                conf[(c2['id'], c2['campo'])] = dict(c2, ok=False)
            continue
        if c2.get('como_deve_ficar') is not None:
            k['como_deve_ficar'] = c2['como_deve_ficar']
        elif not c2.get('ok', True):
            conf.pop((c2['id'], c2['campo']))
    out, troc = [], 0
    for c in ler(base + '.correcoes.json', []):
        k = conf.get((c['id'], c['campo']))
        if k and not k.get('ok', True):
            if not k.get('como_deve_ficar') or type(k['como_deve_ficar']) is not type(c['novo']):
                print('VERSÃO do conferente ausente ou de outro tipo (lista x texto); acerte à mão:', c['id'], c['campo'])
                continue
            c = dict(c, novo=k['como_deve_ficar'], motivo=c.get('motivo', '') + ' (texto do professor novo)')
            troc += 1
        out.append(c)
    # o professor novo também pode propor correção fora da lista (`fora_das_correcoes`): entra com o valor atual como `antes`
    # (vale pelo campo não estar na lista, com ou sem a marca: sem a marca a mudança se perdia calada)
    lote_ent = {e['id']: e for e in ler(base.split('.leigo')[0] + '.json', [])}
    na_lista = {(c['id'], c['campo']) for c in ler(base + '.correcoes.json', [])}
    for k in conf.values():
        if (k['id'], k['campo']) in na_lista or k.get('ok', True):
            continue
        if not k.get('como_deve_ficar'):
            print('SEM TEXTO (não aplicado):', k['id'], k['campo'], '-', k.get('problema', '')[:120])
            continue
        if k['id'] in lote_ent:
            e = lote_ent[k['id']]
            if not re.match(r'^[A-Za-z_]+(\.[A-Za-z0-9_]+)*$', k['campo']):  # "dados (transcrição…)" não é campo da resolução
                print('FORA DAS CORREÇÕES sem campo da resolução (não aplicado):', k['id'], k['campo'])
                continue
            pai, ch = caminho(res_atual(e), k['campo'])
            c = {'id': k['id'], 'fonte': e['fonte'], 'campo': k['campo'], 'novo': k['como_deve_ficar'],
                 'motivo': k.get('problema', ''), 'papel': 'professor-novo'}
            if 'fonte_id' in e:
                c['fonte_id'] = e['fonte_id']
            try:
                c['antes'] = pai[ch]
            except (KeyError, IndexError, TypeError):
                pass
            out.append(c)
            troc += 1
    gravar(base + '.final.json', out)
    print(lote, len(out), 'correções finais;', troc, 'com o texto do professor novo')


def no_modelo(r):
    """resolução já no modelo de Português (02/12/2026): algum passo com `onde`."""
    return any(isinstance(x, dict) and x.get('onde') for x in (r.get('passos') or []))


def cmd_modelo(m, sub, n=15):
    """Lote de CONVERSÃO ao modelo novo: questões já revistas (<m>-revisadas.json) cujos passos ainda não estão no
    modelo; a resolução vem do arquivo-fonte (a versão corrigida). Grava trabalho/<m>-<sub>-mK.json."""
    rv = set(ler(revisadas_f(m), {}).get(sub, []))
    d, res = por_sub(m)
    ja = set()
    for f in glob.glob(os.path.join(TRAB, f'{m}-{sub}-m*.json')):
        b = os.path.basename(f)[len(f'{m}-{sub}-m'):-5]
        if b.isdigit():
            ja |= {e['id'] for e in ler(f)}
    k = 1
    while os.path.exists(os.path.join(TRAB, f'{m}-{sub}-m{k}.json')):
        k += 1
    ent = []
    for q in d.get(sub, []):
        if q['id'] not in rv or q['id'] in ja:
            continue
        f = acha_fonte(m, q['id'], res[q['id']])
        if not f[0]:
            continue
        kid = f[2] if len(f) == 3 else q['id']
        r = res_atual({'fonte': os.path.relpath(f[0], RAIZ), 'fonte_id': kid, 'id': q['id']})
        if no_modelo(r):
            continue
        e = L.entrada(m, [q])[0] if q.get('print') else {'id': q['id'], 'prova': f"{q['escola']} {q['ano']} · questão {q['n']}",
            'gabarito_oficial': q['gab'], 'print': os.path.join('app', 'public', 'conteudo', m, 'prints', q['id'] + '.webp'),
            'texto_da_prova': q.get('enun', ''), 'alternativas': q.get('alts'), 'ler_o_print': True}
        e['resolucao_no_site'] = r
        e['fonte'] = os.path.relpath(f[0], RAIZ)
        if len(f) == 3:
            e['fonte_id'] = f[2]
        ent.append(e)
        if len(ent) >= n:
            break
    if not ent:
        print(f'{m} {sub}: nada a converter')
        return
    out = os.path.join(TRAB, f'{m}-{sub}-m{k}.json')
    gravar(out, ent)
    print(out, len(ent), 'questões para converter ao modelo')


_VERBO = r'(?:diz|dizem|fala|falam|afirma|afirmam|cai|caem|fica|ficam|erra|erram|serve|servem|troca|inverte|exagera|generaliza|confunde|traz|tem|têm|é|são|está|estão|junta|vale|valem|resume|sobra|sobram|resta|só|também|usa|pede|mostra|aponta|descreve|atribui|põe|reduz|nega|acerta|mistura|amplia|restringe|contradiz|confere|conferem|contraria|contrariam|era|eram|fecha|bate|batem|repete|copia|aparece|aparecem|lê|leem|prende|apaga|deixa|deixam|liga|ligam|afasta|cita|citam|fala|falha|falham)'
_LETRA = [
    re.compile(r'(?<![\wÀ-ÿ])(?<![A-Z]\. )(?<![A-Z]\.)([BCD])(?![\wÀ-ÿ])(?!\.[A-Z])(?!\. (?:Sebastião|Pedro|João|Maria|Manuel|Afonso|Quixote|Casmurro|Isabel|Carolina|Ana|Inês|Leonor|Dinis|Fernando|Duarte|Henrique|Miguel|Luís|Francisco|Antônio|Benedita|Glória|Plácida|Severina|Eusébia))'),
    re.compile(r'(?:(?<=\bde )|(?<=char )|(?<=rcar )|(?<=olher )|(?<=\ba )|(?<=\bda )|(?<=\bna )|(?<=à )|(?<=\be )|(?<=com )|(?<=\bou )|(?<=nem )|(?<=tiva )|(?<=tivas )'
               r'|(?<=letra )|(?<=letras )|(?<=opção )|(?<=gabarito )|(?<=, )|(?<=; )|(?<=\( )|(?<=· ))([AE])(?![\wÀ-ÿ])(?! a Z\b)'),
    re.compile(r'(?<![\wÀ-ÿ])(?<!“)(?<!/ )(?<!")([AE])(?=\s*[✓✗·,.;:)]|\)| e \[[^\]]{1,2}\]| e [BCD]\b| ' + _VERBO + r'\b(?! (?:por|de|do|da|dos|das|entre|em|no|na)\b))'),
    re.compile(r'(?<=\()([AE])(?=\))'),
    re.compile(r'(?<=\()([AE])(?= (?:ou|e) )'),  # "(A ou C)" na pegadinha (lote 7 de P01.4)
    # SR-7 (03/12): "A (opinião...)", "Descarte A", "derruba A (1876)", "Escolher A por..." vazavam a letra
    re.compile(r'(?<![\wÀ-ÿ\[])([AE])(?=\s*\(|$)'),
    re.compile(r'(?:(?<=[Dd]escarte )|(?<=[Dd]escarta )|(?<=derruba )|(?<=derrubam )|(?<=[Ee]scolher )|(?<=[Ee]scolhe )'
               r'|(?<=[Mm]arcar )|(?<=[Mm]arca )|(?<=[Mm]arcam )|(?<=[Mm]arque )|(?<=[Ee]limina )|(?<=[Ee]limine )|(?<=exclui )|(?<=[Ss]obra )|(?<=[Rr]esta )'
               r'|(?<=[Rr]estam )|(?<=[Ff]ica )|(?<=[Cc]ai )|(?<=[Cc]aem )|(?<=[Aa]ceitar )|(?<=[Aa]ceita )|(?<=[Mm]arcou )|(?<=[Tt]roca )|(?<=[Pp]ara ))([AE])(?![\wÀ-ÿ])'),
]


_APELIDO = {}


def apelidos(qid, letras='ABCDE'):
    """Cada letra vira um símbolo fixo dentro da questão (sorteio pelo id): o leigo liga o passo à alternativa pelo
    conteúdo, sem saber a letra."""
    import random
    sim = ['[◆1]', '[◆2]', '[◆3]', '[◆4]', '[◆5]']
    letras = [x for x in (letras or 'ABCDE') if x in 'ABCDE'] or list('ABCDE')
    sim = sim[:len(letras)]
    random.Random(qid).shuffle(sim)
    _APELIDO.clear()
    _APELIDO.update(dict(zip(letras, sim)))


def esconde_letra(o):
    """Aluno leigo: some a letra da resposta (e das outras) do texto da resolução."""
    if isinstance(o, str):
        o = re.sub(r'\b([ad])\.C\.', lambda m: m.group(1) + '.\x00.', o)  # "a.C."/"d.C." não é letra de alternativa
        o = re.sub(r'(?i:\b(vitaminas?|hepatite|influenza|classes?|tipos?|grupos?|turma|fator)) ([A-E])\b', lambda m: m.group(1) + ' \x01' + m.group(2).lower(), o)
        for rx in _LETRA:
            o = rx.sub(lambda m: m.group(0) if _APELIDO and m.group(1) not in _APELIDO else m.group(0)[:m.start(1) - m.start(0)] + _APELIDO.get(m.group(1), '[?]')
                       + m.group(0)[m.end(1) - m.start(0):], o)
        return re.sub('\x01([a-e])', lambda m: m.group(1).upper(), o.replace('.\x00.', '.C.'))
    if isinstance(o, list):
        return [esconde_letra(x) for x in o]
    if isinstance(o, dict):
        return {k: esconde_letra(v) for k, v in o.items()}
    return o


def esconde_passo(p, ultimo):
    """O último passo (traduz a alternativa certa e testa) entrega o valor final: fica só o que ele manda fazer."""
    ks = ('faz', 'onde', 'notas') if ultimo and p.get('tipo') == 'concluir' else ('faz', 'onde', 'conta', 'porque', 'notas', 'tipo')
    q = esconde_letra({k: p.get(k) for k in ks if p.get(k)})
    if ultimo and p.get('tipo') == 'concluir':
        q['oculto'] = 'a conclusão deste passo fica escondida: é você quem conclui'
    return q


def res_atual(e):
    """Resolução como está agora no arquivo-fonte (depois das correções gravadas)."""
    f = os.path.join(RAIZ, e['fonte'])
    kid = e.get('fonte_id', e['id'])
    if os.path.abspath(f).startswith(ANTIGO + os.sep):  # resolução antiga corrigida: correcoes-res por cima
        mm = os.path.relpath(f, ANTIGO).split(os.sep)[0]
        c = ler(os.path.join(CORRECOES, mm + '.json'), {})
        if kid in c:
            return c[kid]
    r = ler(f)[kid]
    return r['resolucao'] if 'resolucao' in r else r


def cmd_leigo(lote, t=1):
    """ALUNO LEIGO (dono, 02/12/2026), tentativa t: 1º a resolução como o site mostra, sem a letra e sem a resposta;
    2º a questão. t=1: todas as questões do lote; t>1: só as que falharam na tentativa t-1 (<lote>.leigo<t-1>.json)."""
    base = os.path.join(TRAB, lote)
    ent = ler(base + '.json')
    if t > 1:
        prev = {x['id']: x for x in ler(f'{base}.leigo{t-1}.json')}
        gab = {e['id']: e['gabarito_oficial'] for e in ent}
        falhou = {i for i, x in prev.items() if str(x.get('letra') or '').strip().upper() != gab.get(i) or x.get('falhou')}
        ent = [e for e in ent if e['id'] in falhou]
    if not ent:
        print(lote, 'leigo', t, ': nada a refazer')
        return
    res, qs = [], []
    for k, e in enumerate(ent, 1):
        r = res_atual(e)
        apelidos(e['id'], e.get('letras') or (sorted(e['alternativas']) if isinstance(e.get('alternativas'), dict) else None))
        res.append({'id': e['id'], 'pegadinha': esconde_letra(r.get('armadilha')),
                    'resolucao_passo_a_passo': [esconde_passo(p, i == len(r.get('passos', [])) - 1)
                                                for i, p in enumerate(r.get('passos', []))]})
        qs.append({x: e[x] for x in ('id', 'prova', 'texto_da_prova', 'alternativas', 'print', 'ler_o_print', 'ocr_do_print')
                   if x in e})
    gravar(f'{base}.leigo{t}-resolucao.json', res)
    gravar(f'{base}.leigo{t}-questoes.json', qs)
    print(f'{base}.leigo{t}-resolucao.json', len(res), 'questões')


def cmd_leigo_placar(lote):
    """Confere as respostas do aluno leigo contra o gabarito; diz quem passou e quem falhou em cada tentativa."""
    base = os.path.join(TRAB, lote)
    gab = {e['id']: e['gabarito_oficial'] for e in ler(base + '.json')}
    t = 1
    while os.path.exists(f'{base}.leigo{t}.json'):
        xs = ler(f'{base}.leigo{t}.json')
        ok = [x['id'] for x in xs if str(x.get('letra') or '').strip().upper() == gab.get(x['id']) and not x.get('falhou')]
        ko = [x['id'] for x in xs if x['id'] not in ok]
        print(f'tentativa {t}: {len(ok)} passaram, {len(ko)} falharam', ko)
        t += 1


def cmd_auditor(lote):
    """AUDITOR (coordenação das super revisões, 30/12/2026): no lugar do professor novo. Grava <lote>.auditor.json com
    cada questão INTEIRA e a resolução como ficará depois das correções do corretor (aplicadas só aqui, em memória),
    com a lista dos campos que o corretor mudou. O auditor responde em <lote>.conferencia.json (formato do professor
    novo; mudança fora da lista com "fora_das_correcoes": true)."""
    import copy
    base = os.path.join(TRAB, lote)
    corr = ler(base + '.correcoes.json', [])
    out = []
    for e in ler(base + '.json'):
        r = copy.deepcopy(res_atual(e))
        mud = []
        for c in corr:
            if c['id'] != e['id']:
                continue
            pai, ch = caminho(r, c['campo'])
            if c.get('apagar'):
                pai.pop(ch) if isinstance(pai, list) else pai.pop(ch, None)
            elif isinstance(pai, list) and ch == len(pai):
                pai.append(norm_alt(c['novo']))
            else:
                pai[ch] = norm_alt(c['novo'])
            mud.append(c['campo'])
        q = {x: e[x] for x in ('id', 'prova', 'gabarito_oficial', 'texto_da_prova', 'alternativas', 'print',
                                'ler_o_print', 'ocr_do_print', 'url_da_fonte') if x in e}
        q['campos_mudados_pelo_corretor'] = mud
        q['resolucao_depois_das_correcoes'] = {k: r[k] for k in ('erradas', 'resposta', 'armadilha', 'passos', 'antes', 'pista', 'checagem',
                                                          'alerta', 'essencial', 'caminhos') if k in r}
        out.append(q)
    gravar(base + '.auditor.json', out)
    print(base + '.auditor.json', len(out), 'questões;', len(corr), 'correções aplicadas em memória')


SECO = '--seco' in sys.argv

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--seco']
    if not a:
        sys.exit(__doc__)
    if a[0] == 'subs':
        cmd_subs(a[1])
    elif a[0] == 'lote':
        cmd_lote(a[1], a[2], int(a[3]), int(a[4]) if len(a) > 4 else 15)
    elif a[0] == 'modelo':
        cmd_modelo(a[1], a[2], int(a[3]) if len(a) > 3 else 15)
    elif a[0] == 'leigo':
        cmd_leigo(a[1], int(a[2]) if len(a) > 2 else 1)
    elif a[0] == 'leigo-placar':
        cmd_leigo_placar(a[1])
    elif a[0] == 'auditor':
        cmd_auditor(a[1])
    elif a[0] == 'final':
        cmd_final(a[1])
    elif a[0] == 'registra':
        cmd_registra(a[1])
    elif a[0] == 'aplica':
        cmd_aplica(a[1])
    else:
        sys.exit(__doc__)
