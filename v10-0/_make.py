#!/usr/bin/env python3
"""Версия 10.0 = готовая 9.0 + широкая статья (stat), ответ кнопки заявки и плашка выбора (otvet), кнопка в кейсе (v10.css).
Порядок: python3 v9-0/_make.py → python3 v9-0/_guide.py → python3 v10-0/_make.py. Папку v9-0 не меняет. Фото берутся из ../v9-0/img, свои файлы 10.0 – stat.*, otvet.*, v10.css."""
import re, pathlib, shutil
D = pathlib.Path(__file__).resolve().parent; S = D.parent / 'v9-0'; V = 1
OWN = {'stat.css', 'stat.js', 'otvet.css', 'otvet.js', 'v10.css'}
def one(s, a, b, name):
    assert s.count(a) == 1, (name, s.count(a), a[:80]); return s.replace(a, b)
for f in sorted(S.iterdir()):
    if f.is_dir() or f.suffix == '.py' or f.name.startswith(('.', '_')): continue
    assert f.name not in OWN, f.name
    s = f.read_text(encoding='utf-8')
    if f.name != 'd3.js': s = re.sub(r'''(?<=["'(\s,])(img|fonts)/(?=[\w-])''', r'../v9-0/\1/', s)
    if f.name == 'v7.js':   # «Заявка у Булата» – только после ответа сервера
        s = one(s, 'throw new Error(j.error); done(); })', 'throw new Error(j.error); if (window.gdSent) window.gdSent(done); else done(); })', f.name)
    if f.name in ('guide.html', 'pult.js'): s = re.sub(r'(?<![\d.])9\.0(?!\d)', '10.0', s).replace('v9-0/tokens.css', 'v10-0/tokens.css')
    if f.suffix == '.html' and f.name not in ('guide.html', 'kit.html'):
        s = re.sub(r'v7\.js\?v=([\w-]+)"', r'v7.js?v=\1-t%d"' % V, s)
        css = ['v10.css'] + (['otvet.css'] if 'fm__btn' in s else []) + (['stat.css'] if f.name == 'article.html' else [])
        s = one(s, '</head>', ''.join('<link rel="stylesheet" href="%s?v=%d">\n' % (c, V) for c in css) + '</head>', f.name)
        if 'fm__btn' in s: s = one(s, '<script src="sys.js', '<script src="otvet.js?v=%d" defer></script>\n<script src="sys.js' % V, f.name)
        if f.name == 'article.html': s = one(s, '<script src="v7.js', '<script src="stat.js?v=%d"></script>\n<script src="v7.js' % V, f.name)
    (D / f.name).write_text(s, encoding='utf-8')
print('v10-0 собрана')
