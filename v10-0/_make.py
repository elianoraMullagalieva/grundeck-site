#!/usr/bin/env python3
"""Версия 10.0 = готовая 9.0 + широкая статья (stat), ответ кнопки заявки и плашка выбора (otvet), кнопка в кейсе (v10.css).
Порядок: python3 v9-0/_make.py → python3 v9-0/_guide.py → python3 v10-0/_make.py. Папку v9-0 не меняет. Фото берутся из ../v9-0/img, свои файлы 10.0 – stat.*, otvet.*, v10.css.
30.12: загрузка с кольцом (ld.*), новые орех и шоколад, мягкие фото (img/cc, рецепт – _foto/foto.py), асимметрия статей (as.css). Прежний вид и все варианты включаются в пульте (d10.js, pult10.js)."""
import re, json, pathlib
D = pathlib.Path(__file__).resolve().parent; S = D.parent / 'v9-0'; V = 3
OWN = {'stat.css', 'stat.js', 'otvet.css', 'otvet.js', 'v10.css', 'd10.js', 'pult10.js', 'ld.css', 'ld.js', 'as.css', 'tab.css', 'b10.css', 'b10.js'}
def one(s, a, b, name):
    assert s.count(a) == 1, (name, s.count(a), a[:80]); return s.replace(a, b)
CC = {f'{p.parent.name}/{p.stem}': 1 for p in sorted((D / 'img/cc').rglob('*.jpg'))}
DIR = {'../v8/img/tg': 'tg', '../v7/img/cases': 'cases', '../v7/img/cases/w800': 'w800', '../v7/img/cases/w1600': 'w1600', '../v9-0/img/t': 't'}
def foto(s):   # мягкие фото и новые кружки цвета
    s = re.sub(r'(\.\./v[789](?:-0)?/img/(?:tg|t|cases(?:/w800|/w1600)?))/([\w-]+)\.jpg', lambda m: f'img/cc/{DIR[m[1]]}/{m[2]}.jpg' if f'{DIR[m[1]]}/{m[2]}' in CC else m[0], s)
    return re.sub(r'\.\./v9-0/(img/sw-(?:walnut|chocolate)\.webp)', r'\1', s)
row = lambda t, k, o: f'<p class="cap">{t}</p><div class="jn2__ch g-ch g-pu__f" role="group" aria-label="{t}">' + ''.join(f'<button type="button" data-k="{k}" data-v="{v}">{n}</button>' for n, v in o) + '</div>'
LD = [('Было', 0), ('А', 5), ('Б', 6), ('В', 7), ('Г', 8)]
ROWS = '<div data-d10>' + row('Загрузка, ПК', 'ldp', LD) + row('Загрузка, телефон', 'ldm', LD) + row('Цвет доски', 'col', [('Было', 0), ('Стало', 1)]) + row('Фото', 'cc', [('Было', 0), ('Мягче', 1)]) + row('Статьи', 'as', [('Ровно', 0), ('Асимметрия', 1)]) + row('Доска в цифрах', 'dc', [('Было', 0), ('Над газоном', 1)]) + '</div>'
def swap(s, name, *rs):
    for a, b in rs: s = one(s, a, b, name)
    return s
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
    # 30.12
    if f.suffix in ('.html', '.js'): s = foto(s)
    if f.name == 'board.js': s = swap(s, f.name, ("walnut:    { base: '#74502e', film: '#b98a58'", "walnut:    { base: N ? '#795b40' : '#74502e', film: N ? '#bc966f' : '#b98a58'"), ("chocolate: { base: '#46362c', film: '#765747'", "chocolate: { base: N ? '#503f34' : '#46362c', film: N ? '#805e4e' : '#765747'"), ('export const COLORS' if 'export const COLORS' in s else 'const COLORS', 'const N = !window.GD10 || window.GD10.now.col;   // новые орех и шоколад\n' + ('export const COLORS' if 'export const COLORS' in s else 'const COLORS')))
    if f.name == 'cases.js': s = swap(s, f.name, ("""'src="../v7/img/cases/w1600/' + h + '.jpg" srcset="../v7/img/cases/w800/' + h + '.jpg 800w, ../v7/img/cases/w1600/' + h + '.jpg 1600w" sizes="'""", """'src="' + GDP('w1600', h) + '" srcset="' + GDP('w800', h) + ' 800w, ' + GDP('w1600', h) + ' 1600w" sizes="'"""), ("'../v7/img/cases/w1600/' + set[k] + '.jpg'", "GDP('w1600', set[k])"))
    if f.name == 'catalog.js': s = swap(s, f.name, ("""src="../v7/img/cases/w800/' + CASE[id][x] + '.jpg" loading""", """src="' + GDP('w800', CASE[id][x]) + '" loading"""))
    if f.name == 'v7.js': s = swap(s, f.name, ('if (v !== shownV) { shownV = v;', "var cap = /[?&]pct=(\\d+)/.exec(location.search); if (cap) v = Math.min(v, +cap[1]);\n      if (v !== shownV) { shownV = v;"), ('if (!manual && !holding(now)) setColor(', 'if (!manual && !holding(now) && !cap) setColor('))
    if f.name == 'tokens.json': s = swap(s, f.name, ('#B98859', '#BC966F'), ('#715B4D', '#805E4E'))
    if f.name == 'pult.js': s = swap(s, f.name, ("'#b98859', '#715b4d'", "'#bc966f', '#805e4e', '#b98859', '#715b4d'"),
        ("(dev === 'pc' ? Math.max(s[1], h / k) : s[1])", "(dev === 'pc' && page !== 'loader' ? Math.max(s[1], h / k) : s[1])"),
        ('var load = function (p, cb) { page = p;', "var load = function (p, cb) { page = p; frame.style.background = p === 'loader' ? '#f5f5f4' : ''; fit();"),
        ("fr.src = p + '.html?pult';", "fr.src = p === 'loader' ? 'index.html?pl=hold&pct=64&t=' + Date.now() : p + '.html?pult&t=' + Date.now();"),
        ('if (!D || !D.body) return;', "if (!D || !D.body) return; if (page === 'loader') { found = []; $('[data-list]').textContent = ''; $('[data-cnt]').textContent = '64'; $('[data-cnt-t]').textContent = 'на экране загрузки'; return; }"),
        ('return x.dataset.p; }), first', "return x.dataset.p; }).filter(function (p) { return p !== 'loader'; }), first"))
    if f.name == 'guide.html': s = swap(s, f.name, ('<div class="g-pu__c"><p class="cap">Цвета</p>', '<div class="g-pu__c">' + ROWS + '<p class="cap">Цвета</p>'),
        ('<button type="button" data-p="index" class="is-on">Главная<i></i></button>', '<button type="button" data-p="loader">Загрузка<i hidden></i></button><button type="button" data-p="index" class="is-on">Главная<i></i></button><button type="button" data-p="article">Статья<i></i></button>'),
        ('</head>', '<style>[data-d10]{margin-bottom:26px;padding-bottom:26px;border-bottom:1px solid rgba(18,18,18,.1)}[data-d10] .cap{margin:0 0 10px}[data-d10] .g-pu__f+.cap{margin-top:18px}.g-page [data-d10] .g-pu__f{display:flex}</style>\n</head>'))
    if f.name == 'guide.html': s = re.sub(r'(<script src="pult\.js[^>]*></script>)', r'\1\n<script src="pult10.js?v=%d" defer></script>' % V, s)
    if f.suffix == '.html' and '<script src="live.js' in s: s = one(s, '<script src="live.js', '<script src="d10.js?v=%d"></script>\n<script src="live.js' % V, f.name)
    if f.name == 'index.html': s = swap(s, f.name, ('</head>', '<link rel="stylesheet" href="ld.css?v=%d">\n</head>' % V), ('</body>', '<script src="ld.js?v=%d"></script>\n</body>' % V))
    if f.suffix == '.html' and f.name not in ('guide.html', 'kit.html'): s = one(s, '</head>', '<link rel="stylesheet" href="tab.css?v=%d">\n</head>' % V, f.name)   # широкие телефоны и планшеты
    if f.name == 'index.html':   # расчёт по группам, живая доска над газоном
        s = swap(s, f.name, ('<img class="po__kino" src="../v9-0/img/board-vecher.jpg" alt="" width="984" height="1188" loading="lazy" decoding="async">', '<span class="po__3d" data-b10="img/doska-gazon.mp4?v=%d" aria-hidden="true"><video muted loop playsinline preload="none" poster="img/doska-gazon.jpg?v=%d" width="810" height="974" tabindex="-1"></video></span>' % (V, V)),
            ('</head>', '<link rel="stylesheet" href="b10.css?v=%d">\n</head>' % V), ('</body>', '<script src="b10.js?v=%d"></script>\n</body>' % V))
    if f.name == 'sys.js':   # линия и ширина суммы пересчитываются, когда шрифт догрузился
        s = swap(s, f.name, ("key = v + cs.font + inp.offsetWidth; if (key === last) return; last = key;", "key; if (sp.style.font !== cs.font) sp.style.font = cs.font;"),
            ("sp.textContent = v; sp.style.font = cs.font;", "if (sp.textContent !== v) sp.textContent = v;"),
            ("var w = sp.getBoundingClientRect().width,", "var w = sp.getBoundingClientRect().width; key = v + '|' + w + '|' + inp.offsetWidth + '|' + inp.offsetLeft; if (key === last) return; last = key; var"),
            ("inp.addEventListener('input', fit);", "if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(sp); inp.addEventListener('input', fit);"))
    if f.suffix == '.html': s = re.sub(r'(sys\.js\?v=\d+)(?=")', r'\1-t%d' % V, s)
    if f.name == 'article.html': s = one(s, '</head>', '<link rel="stylesheet" href="as.css?v=%d">\n<script>if (!GD10.now.as) document.querySelector(\'link[href^="as.css"]\').disabled = true;</script>\n</head>' % V, f.name)
    if f.suffix in ('.html', '.js'): s = re.sub(r'\b((?:board|articles-data|cases-data|cases|catalog|pult)\.js\?v=[\w-]+?)(?=["\'])', r'\1-t%d' % V, s)
    (D / f.name).write_text(s, encoding='utf-8')
p = D / 'd10.js'; p.write_text(re.sub(r'var CC = .*?;\n', lambda m: 'var CC = ' + json.dumps(CC, separators=(',', ':')) + ';\n', p.read_text(encoding='utf-8'), count=1), encoding='utf-8')
print('v10-0 собрана,', len(CC), 'мягких фото')
