"""A resolução da irmã nas provas completas (30/12/2026).

A questão de prova que já estava no banco antigo não entra de novo nele: fica a antiga, a irmã (duplicatas-provas.json,
converte.py). A resolução comentada mora na irmã, e o simulado da prova inteira dizia "resolução em revisão" em 805
questões que já tinham resolução. Aqui a prova recebe a resolução da irmã, SÓ quando as duas são a mesma questão com as
alternativas na mesma ordem: mesmo gabarito, mesmo enunciado e o mesmo texto em cada letra. A resolução fala das letras
("a B confunde..."), e uma alternativa fora de lugar ensinaria errado. O que não bater, ou não puder ser conferido pelo
texto (alternativa que é fórmula ou figura), fica de fora e entra na lista `fora`, com o motivo.
"""
import json, os, re, unicodedata

LETRAS = 'ABCDE'
ENUN_MINIMO = 0.8   # quanto das palavras do enunciado menor tem de estar no maior


def _ler(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def _gravar(p, obj):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))


def _limpa(s):
    s = unicodedata.normalize('NFKC', s or '')
    s = re.sub(r'\s*\[sublinhad[oa]s?:[^\]]*\]', '', s)            # nota da transcrição antiga
    s = re.sub(r'\s+UNESP\s*[-–—]\s*\d.{0,3}\s*Fase.*$', '', s, flags=re.S)  # rodapé do caderno colado na última letra
    s = re.sub(r'\*\*|~~|__', '', s)
    s = re.sub(r'[\u2010-\u2015\u2212\u00ad]', '-', s)
    return re.sub(r'(?<=[^\W\d_])-\s*(?=[^\W\d_])', '', s)


def exato(s):
    """O texto como está impresso, só sem quebra de linha, marcação e ponto final: maiúscula, vírgula, acento e espaço
    ficam. Separa 'aBde' de 'AbDe', 'III, I e II' de 'I, III e II' e 'porque' de 'por que', que `iguala` junta."""
    return re.sub(r'\s+', ' ', _limpa(s)).strip(' .;')


def iguala(s):
    """O texto sem o que muda de uma transcrição para a outra (espaço, acento, caixa, pontuação, hífen de fim de linha,
    marcação); sinais, números e operadores ficam, porque decidem alternativa de conta."""
    s = ''.join(c for c in unicodedata.normalize('NFKD', _limpa(s).lower()) if not unicodedata.combining(c))
    s = re.sub(r'(?<=\d)[.,](?=\d)', '¸', s)                       # vírgula e ponto de número ficam (1,5 não é 15)
    return re.sub(r'[^\w¸+\-=<>/%$*^√π∞≤≥≠±×÷|∈∉∪∩⊂→°]', '', s)


# como a letra aparece no começo da linha da camada de texto: "(A)", "A)", "A " (ENEM)
_BR = r'[ \t\u2000-\u200a\u202f\xa0]*'
_MARCAS = (r'(?m)^' + _BR + r'\(%s\)', r'(?m)^' + _BR + r'%s\)', r'(?m)^' + _BR + r'%s(?=[\s\u2000-\u200a\u202f\xa0])')


def separa_alternativas(texto, letras):
    """(enunciado, {letra: texto}) da camada de texto da questão, pela última sequência completa de letras; None se não
    houver uma."""
    for marca in _MARCAS:
        fim, pos = len(texto), []
        for l in reversed(letras):
            ms = [m for m in re.finditer(marca % l, texto) if m.end() <= fim]
            if not ms:
                break
            pos.append((ms[-1].start(), ms[-1].end()))
            fim = ms[-1].start()
        if len(pos) == len(letras):
            pos.reverse()
            fins = [p[0] for p in pos[1:]] + [len(texto)]
            return texto[:pos[0][0]], {l: texto[p[1]:f] for l, p, f in zip(letras, pos, fins)}
    return None


def _palavras(s):
    # a descrição da imagem que a transcrição antiga pôs entre colchetes ou num parágrafo não é texto da prova
    s = re.sub(r'\[[^\]]*\]|\((?:Figura|Descrição)[^)]*\)', ' ', s or '')
    s = re.sub(r'(?m)^Descrição da imagem:.*$', ' ', s)
    s = re.sub(r'(?<=[^\W\d_])-\s*\n\s*(?=[^\W\d_])', '', s)
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return {w for w in re.findall(r'[a-z0-9]+', s) if len(w) >= 4}


def _mesma_alternativa(antiga, da_prova, ultima, como=iguala):
    a = como(antiga)
    if not a:
        return False
    if a == como(da_prova):
        return True
    if not ultima:
        return False
    # depois da última alternativa a camada de texto pode trazer o rodapé da página: vale até o fim de uma linha
    linhas = da_prova.split('\n')
    return any(a == como('\n'.join(linhas[:k])) for k in range(1, len(linhas)))


def por_que_nao(irma, pq, n_alternativas=5):
    """Motivo para NÃO usar a resolução da irmã na questão da prova; None quando as duas são a mesma, na mesma ordem.
    `irma`: {enun, alts, gab} como estavam no banco antigo; `pq`: a questão da prova (texto, transcricao, gab)."""
    if not irma.get('gab') or irma['gab'] != pq.get('gab'):
        return 'gabarito diferente'
    letras = LETRAS[:n_alternativas or 5]
    antigas = irma.get('alts') or {}
    if not all((antigas.get(l) or '').strip() for l in letras):
        return 'alternativas da irmã sem texto'
    tr = pq.get('transcricao')
    if tr:
        enun, da_prova = '\n'.join(p['t'] for p in tr['enun']), tr['alts']
    else:
        partes = separa_alternativas(pq.get('texto') or '', letras)
        if not partes:
            return 'alternativas da prova sem texto'
        enun, da_prova = partes
    dif = [l for l in letras if not _mesma_alternativa(antigas[l], da_prova.get(l) or '', l == letras[-1])]
    if dif:
        return ('alternativas da prova sem texto' if not any(iguala(da_prova.get(l)) for l in dif)
                else 'texto diferente em ' + ', '.join(dif))
    # duas letras que ficam iguais acima podem ter trocado de lugar sem aparecer: nelas vale o texto como está impresso
    iguais = [iguala(antigas[l]) for l in letras]
    quase = [l for l, t in zip(letras, iguais) if iguais.count(t) > 1]
    if (len({exato(antigas[l]) for l in quase}) < len(quase)
            or not all(_mesma_alternativa(antigas[l], da_prova[l], l == letras[-1], exato) for l in quase)):
        return 'alternativas quase iguais em ' + ', '.join(quase)
    a, b = _palavras(irma.get('enun')), _palavras(enun)
    if not a or not b or len(a & b) / min(len(a), len(b)) < ENUN_MINIMO:
        return 'enunciado diferente'
    return None


def embute(destino, originais, saida=None):
    """Põe a resolução da irmã no prova.json das questões que batem. `destino`: a pasta do conteúdo convertido;
    `originais`: 'matéria/id' -> {enun, alts, gab} do banco antigo; `saida`: outra pasta para gravar (os testes)."""
    dup = _ler(os.path.join(destino, 'duplicatas-provas.json'))
    bancos, res, fora, n = {}, {}, [], 0

    def resolucao(alvo):
        m, qid = alvo.split('/', 1)
        if m not in bancos:
            bancos[m] = {q['id']: q['sub'] for q in _ler(os.path.join(destino, m, 'banco.json'))}
        k = (m, bancos[m].get(qid))
        if k not in res:
            f = os.path.join(destino, m, 'res', f'{k[1]}.json')
            res[k] = _ler(f) if os.path.exists(f) else {}
        return res[k].get(qid)

    for e in _ler(os.path.join(destino, 'provas', 'indice.json')):
        p = _ler(os.path.join(destino, 'provas', e['id'], 'prova.json'))
        mudou = False
        for pq in p['questoes']:
            alvo = dup.get(pq['id'])
            if not alvo or pq.get('res'):
                continue
            r = resolucao(alvo)
            motivo = 'irmã sem resolução' if not r else por_que_nao(originais.get(alvo) or {}, pq, p.get('alternativas'))
            if motivo:
                fora.append({'prova': p['id'], 'n': pq['n'], 'id': pq['id'], 'irma': alvo, 'motivo': motivo})
                continue
            pq['res'] = r
            n += 1
            mudou = True
        if mudou:
            _gravar(os.path.join(saida or destino, 'provas', p['id'], 'prova.json'), p)
    return {'embutidas': n, 'fora': fora}
