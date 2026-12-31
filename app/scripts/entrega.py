"""Nome do conteúdo ou conceito que entrega a resposta (31/12/2026, varredura "resposta antes da hora", itens 3.4 e 3.5).

Um rótulo entrega quando traz a alternativa certa e nenhuma outra: "Barroco e Arcadismo" numa questão cuja certa é "barroco". Aí, enquanto a
questão espera ser refeita, as listas mostram a fonte ("Einstein 2023") no lugar (app/src/logica/escada.ts, `rotuloNaFila`). converte.py grava o
resultado na questão, em `ent`: 1 = o nome do conteúdo entrega; 2 = o conceito entrega; 3 = os dois.
"""
import json
import re
import sys
import unicodedata

VAZIAS = set('de da do das dos a o e as os em no na nos nas um uma uns umas que com por para ao aos à às se ou é são como mais entre sobre sua seu suas seus'
             ' the of and to in is are'.split())


def sem_acento(x):
    return ''.join(c for c in unicodedata.normalize('NFD', x) if unicodedata.category(c) != 'Mn')


VAZIAS = {sem_acento(v) for v in VAZIAS}
# plural primeiro ("ligações" e "ligação", "sociais" e "social", "polares" e "polar"), depois o fim que só muda a classe ou o gênero
PLURAL = ((r'(?:oes|aes)$', 'ao'), (r'ais$', 'al'), (r'eis$', 'el'), (r'res$', 'r'), (r'zes$', 'z'), (r'ns$', 'm'), (r's$', ''))


def radical(w):
    """O começo comum das formas da mesma palavra: "Realismo" e "realista", "Romantismo" e "românticos", "árcade" e "Arcadismo"."""
    if len(w) > 4:
        for fim, troca in PLURAL:
            n = re.sub(fim, troca, w)
            if n != w:
                w = n
                break
    for fim in (r'(?:ismo|ista)$', r'[aeio]$', r'ic$', r'[mn]$'):
        n = re.sub(fim, '', w)
        if len(n) >= 4:
            w = n
    return w


def palavras(x):
    """Palavras que contam, sem acento."""
    return {w for w in re.findall(r'[a-z0-9]+', sem_acento(re.sub(r'[~*_]', '', x or '').lower())) if w not in VAZIAS and len(w) > 2}


def formas(w):
    """Duas palavras são a mesma quando dividem o radical ou as 7 primeiras letras ("socialização" e "socializador")."""
    return {radical(w)} | ({'=' + w[:7]} if len(w) >= 7 else set())


# como as alternativas vêm no texto do PDF: a letra e o que a segue. No caderno do ENEM a letra sai duas vezes ("A" numa linha, "A nucléolos." na outra)
MARCAS = (r'(?m)^[ \t]*([A-E])[ \t]*\n[ \t]*\1[ \t]', r'\(([A-E])\)', r'(?m)^\s*([A-E])\s*[).\-–]', r'(?<![\w(])([a-e])\)', r'(?<![\w(])([A-E])\)',
          r'(?m)^\s*([A-E])\s*\(\s*\)', r'(?m)^\s*([A-E])\s')


def alternativas(alts, enun=''):
    """As alternativas escritas; nas de print, as do fim do texto do PDF, quando estão todas as da questão, em ordem. Sem isso, {}."""
    n = len(alts or {}) or 5
    a = {k: v for k, v in (alts or {}).items() if v and str(v).strip()}
    if a and len(a) == n:
        return a
    for marca in MARCAS:
        achadas = list(re.finditer(marca, enun or ''))
        for ini in range(len(achadas) - n, -1, -1):
            seq = achadas[ini:ini + n]
            if [m.group(1).upper() for m in seq] != list('ABCDE')[:n]:
                continue
            fins = [m.start() for m in seq[1:]] + [len(enun)]
            lidas = {m.group(1).upper(): enun[m.end():f].strip() for m, f in zip(seq, fins)}
            # a última leva junto o que vem depois dela na página: se passa muito das outras, vale só a primeira linha
            ult = list('ABCDE')[n - 1]
            if len(lidas[ult]) > 1.5 * max(len(v) for k, v in lidas.items() if k != ult) + 10:
                lidas[ult] = lidas[ult].split('\n')[0].strip()
            if all(lidas.values()):
                return lidas
            break
    return {}


def entrega(rotulo, alts, gab):
    """True quando o rótulo traz a alternativa certa (3 em cada 4 palavras dela, pelo menos) e nenhuma outra (as outras, no máximo metade; se a
    certa está inteira no rótulo, basta que nenhuma outra esteja). Palavra solta em comum numa alternativa comprida não conta. Não vê tradução:
    em Inglês, "admirar" no conceito e "admire" na alternativa só batem pelo começo da palavra."""
    r = {f for w in palavras(rotulo) for f in formas(w)}
    if not r or gab not in alts or len(alts) < 4:
        return False

    def quanto(v):
        t = palavras(v)
        return sum(bool(formas(w) & r) for w in t) / len(t) if t else 0
    certa, outras = quanto(alts[gab]), max(quanto(v) for k, v in alts.items() if k != gab)
    return certa == 1 and outras < 1 or certa >= .75 and outras <= .5


if __name__ == '__main__':  # python3 entrega.py < [{"rotulo", "alts", "gab", "enun"?}] : uma lista de true ou false (usado pelo teste)
    print(json.dumps([entrega(x['rotulo'], alternativas(x.get('alts'), x.get('enun', '')), x['gab']) for x in json.load(sys.stdin)]))
