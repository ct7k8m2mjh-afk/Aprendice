"""Funções de repetidas.py usadas também por ferramentas/resolucoes/espelha.py."""
import re
import unicodedata


def norm(s):
    return re.sub(r'\W+', '', unicodedata.normalize('NFD', re.sub(r'[~*]', '', str(s))).lower())


def alternativas(t):
    p = re.split(r'(?:^|\n)\s*\(?([A-Ea-e])\)\s+', t)
    if len(p) < 9:
        return None
    return p[-10:][1::2] if len(p) >= 11 and p[-10].upper() == 'A' else p[-8:][1::2]
