#!/usr/bin/env python3
"""Сборка внутренних страниц v7 из шаблонов v7/_tpl/*.html.
Общие куски (иконки, форма с экраном «Заявка принята», мобильное меню, подвал) берутся из v7/index.html —
меняете их на главной, запускаете `python3 v7/_build.py`, и они обновляются на всех страницах."""
import re, pathlib
D = pathlib.Path(__file__).parent
idx = (D / 'index.html').read_text()
def cut(a, b):
    i = idx.index(a); j = idx.index(b, i); return idx[i:j]
sprite = idx[idx.index('<svg width="0" height="0"'):idx.index('</svg>', idx.rindex('</symbol>')) + 6]
footer = cut('<!-- ═════ 11.12 · Подвал', '<!-- ═════ Просмотр ролика')
form = cut('<!-- ═════ Форма заявки', '<!-- ═════ Мобилка')
mobile = idx[idx.index('<!-- ═════ Мобилка'):idx.index('<script', idx.index('<!-- ═════ Мобилка'))]
# якоря главной (#samples, #calc…) на внутренних страницах ведут на главную; #form и # остаются
fix = lambda s: re.sub(r'href="#(?!form"|")([\w-]+)"', r'href="./#\1"', s)
cssv = re.search(r'v7\.css\?v=(\d+)', idx).group(1); jsv = re.search(r'v7\.js\?v=(\d+)', idx).group(1)
for t in sorted((D / '_tpl').glob('*.html')):
    s = t.read_text()
    for k, v in dict(SPRITE=sprite, FOOTER=fix(footer), FORM=form, MOBILE=fix(mobile), CSSV=cssv, JSV=jsv).items():
        s = s.replace('{{' + k + '}}', v)
    (D / t.name).write_text(s); print('собрано', t.name)
