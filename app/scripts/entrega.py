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


def palavras(x):
    """Palavras que contam, sem acento, sem plural e só com o começo (7 letras): "literários" e "literária" são a mesma."""
    x = ''.join(c for c in unicodedata.normalize('NFD', re.sub(r'[~*_]', '', x or '').lower()) if unicodedata.category(c) != 'Mn')
    vazias = {''.join(c for c in unicodedata.normalize('NFD', v) if unicodedata.category(c) != 'Mn') for v in VAZIAS}
    return [re.sub(r'(oes|aes|ais|eis|s)$', '', w)[:7] for w in re.findall(r'[a-z0-9]+', x) if w not in vazias and len(w) > 2]


def alternativas(alts, enun=''):
    """As alternativas escritas; nas de print, as que o texto do PDF traz no fim, se estiverem todas (A até D ou E, em ordem)."""
    a = {k: v for k, v in (alts or {}).items() if v and str(v).strip()}
    if len(a) >= 4:
        return a
    for marca in (r'\(([A-E])\)', r'(?m)^\s*([A-E])\s*[).\-–]', r'(?m)^\s*([a-e])\s*[).]', r'(?m)^\s*([A-E])\s'):
        achadas = list(re.finditer(marca, enun or ''))
        for ini in range(len(achadas) - 1, -1, -1):
            if achadas[ini].group(1).upper() != 'A':
                continue
            seq = achadas[ini:ini + max(4, min(5, len(alts or {}) or 5))]
            letras = [m.group(1).upper() for m in seq]
            if letras == list('ABCDE')[:len(letras)] and len(letras) >= 4:
                fins = [m.start() for m in seq[1:]] + [len(enun)]
                return {k: enun[m.end():f].strip() for k, m, f in zip(letras, seq, fins)}
            break
    return {}


def entrega(rotulo, alts, gab):
    """True quando o rótulo traz a alternativa certa (3 em cada 4 palavras dela, pelo menos) e nenhuma outra (as outras, no máximo metade; se a
    certa está inteira no rótulo, basta que nenhuma outra esteja). Palavra solta em comum numa alternativa comprida não conta."""
    r = set(palavras(rotulo))
    if not r or gab not in alts or len(alts) < 4:
        return False

    def quanto(v):
        t = set(palavras(v))
        return len(t & r) / len(t) if t else 0
    certa, outras = quanto(alts[gab]), max(quanto(v) for k, v in alts.items() if k != gab)
    return certa == 1 and outras < 1 or certa >= .75 and outras <= .5


if __name__ == '__main__':  # python3 entrega.py < [{"rotulo", "alts", "gab", "enun"?}] : uma lista de true ou false (usado pelo teste)
    print(json.dumps([entrega(x['rotulo'], alternativas(x.get('alts'), x.get('enun', '')), x['gab']) for x in json.load(sys.stdin)]))
