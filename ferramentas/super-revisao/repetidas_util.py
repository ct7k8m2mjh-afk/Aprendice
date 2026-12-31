"""Funções de repetidas.py usadas também por ferramentas/resolucoes/espelha.py."""
import re
import unicodedata


def norm(s):
    return re.sub(r'\W+', '', unicodedata.normalize('NFD', re.sub(r'[~*]', '', str(s))).lower())


def alternativas(t):
    """Textos das alternativas, na ordem das letras (na Unitins elas vêm em duas colunas: A, C, E, B, D)."""
    p = re.split(r'(?:^|\n)\s*\(?([A-Ea-e])\)\s+', t)
    for n in (5, 4):
        if len(p) >= 2 * n + 1:
            par = sorted(zip((x.upper() for x in p[-2 * n:][0::2]), p[-2 * n:][1::2]))
            if [x[0] for x in par] == list('ABCDE'[:n]):
                return [x[1] for x in par]
    return None
