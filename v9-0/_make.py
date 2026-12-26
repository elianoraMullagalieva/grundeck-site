#!/usr/bin/env python3
"""Версия 9.0 = v8 + слой glass.css (стекло и пилюли) + дом из Шигалей.
Сначала правим v8 и запускаем v8/_build.py, потом `python3 v9-0/_make.py`. Картинки и видео не копируются — берутся из ../v8."""
import re, pathlib
D = pathlib.Path(__file__).parent; V = D.parent / 'v8'
asset = lambda s: re.sub(r'''(?<=["'(\s,])(img|video|files)/(?=[\w-])''', r'../v8/\1/', s)
HOUSE = {'../assets/hero-house.jpg': '../v8/img/hero-house-shigali-tall.jpg', '../v8/img/hero-house-tall.jpg': '../v8/img/hero-house-shigali-tall.jpg',
         '../assets/house-cutout.webp': '../v8/img/house-cutout-shigali.webp', '../assets/house-cutout.png': '../v8/img/house-cutout-shigali.webp'}
def house(s):
    for a, b in HOUSE.items(): s = s.replace(a, b)
    return s
for f in [*V.glob('*.html'), *V.glob('*.js'), V / 'v7.css', V / 'cities.json']:
    s = asset(f.read_text(encoding='utf-8'))
    if f.suffix in ('.html', '.js'): s = house(s)
    if f.suffix == '.html':
        s = re.sub(r'(<link[^>]+href="[^"]*v7\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="glass.css?v=1">', s, count=1)
        s = re.sub(r'<html([^>]*)>', lambda m: '<html%s>' % (m.group(1).replace('class="', 'class="dom-c v90 ') if 'class="' in m.group(1) else m.group(1) + ' class="dom-c v90"'), s, count=1)
        s = s.replace('</body>', '<script src="glass.js?v=1" defer></script>\n</body>', 1)
    if f.name == 'index.html':   # «4 типа компаний»: все сразу, мини-карточки открывают шторку с партнёрами
        a = s.index('id="partners"'); b = s.index('</section>', a); p = s[a:b].replace('class="ptn__row" data-row', 'class="ptn__row ty"')
        for cat, short in (('shop', 'Ассортимент<br>и&nbsp;прибыль'), ('build', 'Материалы<br>на&nbsp;объект'), ('design', 'Образцы<br>и&nbsp;консультации'), ('region', 'Заявки<br>вашего города')):
            p = re.sub(r'<a class="pk(?! ty)', '<a data-cat="%s" data-s="1" class="pk ty__c' % cat, p, count=1)
            i = p.index('data-cat="%s"' % cat); k = p.index('</p>', i) + 4; p = p[:k] + '<p class="ty__s">%s</p>' % short + p[k:]
            p = p.replace('<a data-cat="%s" data-s="1" class="pk ty__c' % cat, '<a data-cat="%s" aria-haspopup="dialog" class="ty__c pk' % cat)
        s = s[:a] + p + s[b:]
    (D / f.name).write_text(s, encoding='utf-8')
print('v9-0 собрана')
