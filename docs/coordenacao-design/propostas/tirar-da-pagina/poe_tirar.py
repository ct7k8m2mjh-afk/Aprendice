"""Põe o botão "Tirar da página" num index.html de artefato de aprovação (pedido do Aaron, 24/12/2026).
Uso: python3 poe_tirar.py <index no ar> <index novo> <doc do armazenamento> <chave do navegador>"""
import sys
from pathlib import Path

origem, destino, doc, ch = sys.argv[1:5]
s = Path(origem).read_text(encoding='utf-8')
assert 'tira-btn' not in s, 'já tem o botão'
js = (Path(__file__).parent / 'tirar.js').read_text(encoding='utf-8').replace('/*DOC*/', doc).replace('/*CH*/', ch)
assert '</script>' not in js
ancora = '</script>\n</body>\n</html>'
assert s.count(ancora) == 1, s.count(ancora)
s = s.replace(ancora, '</script>\n<script>\n' + js + '</script>\n</body>\n</html>')
Path(destino).write_text(s, encoding='utf-8')
print('salvo', destino, len(s.encode()))
