#!/usr/bin/env python3
"""Версия 9.0 = v8 + слой glass.css (стекло и пилюли).
Сначала правим v8 и запускаем v8/_build.py, потом `python3 v9-0/_make.py`. Картинки и видео не копируются — берутся из ../v8."""
import re, pathlib
D = pathlib.Path(__file__).parent; V = D.parent / 'v8'
asset = lambda s: re.sub(r'''(?<=["'(\s,])(img|video|files)/(?=[\w-])''', r'../v8/\1/', s)
# первый экран — тот же кадр, что в v8 (дом с бассейном): доска ведёт через весь экран. Шигали с настилом отклонены 28.12
for f in [*V.glob('*.html'), *V.glob('*.js'), V / 'v7.css', V / 'cities.json']:
    s = asset(f.read_text(encoding='utf-8'))
    if f.suffix == '.html':
        s = re.sub(r'(<link[^>]+href="[^"]*v7\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="glass.css?v=5">', s, count=1)
        s = re.sub(r'<html([^>]*)>', lambda m: '<html%s>' % (m.group(1).replace('class="', 'class="v90 ') if 'class="' in m.group(1) else m.group(1) + ' class="v90"'), s, count=1)
        s = s.replace('</body>', '<script src="glass.js?v=4" defer></script>\n</body>', 1)
    if f.suffix == '.html' and 'data-calc2' in s:   # 28.12: пояснение «Как считаем» — шторкой, чтобы расчёт остался в один экран
        i = s.index('data-calc2'); k = s.index('cl2__btn', i); e = s.index('</a>', k) + 4
        s = s[:e] + '\n    <button class="cl2__how" type="button" aria-haspopup="dialog" data-c-how>Как считаем скидку и&nbsp;доставку</button>' + s[e:]
    if f.name == 'index.html':   # «4 типа компаний»: все сразу, мини-карточки открывают шторку с партнёрами
        a = s.index('id="partners"'); b = s.index('</section>', a); p = s[a:b].replace('class="ptn__row" data-row', 'class="ptn__row ty"')
        for cat, short in (('shop', 'Ассортимент<br>и&nbsp;прибыль'), ('build', 'Материалы<br>на&nbsp;объект'), ('design', 'Образцы<br>и&nbsp;консультации'), ('region', 'Заявки<br>вашего города')):
            p = re.sub(r'<a class="pk(?! ty)', '<a data-cat="%s" data-s="1" class="pk ty__c' % cat, p, count=1)
            i = p.index('data-cat="%s"' % cat); k = p.index('</p>', i) + 4; p = p[:k] + '<p class="ty__s">%s</p>' % short + p[k:]
            p = p.replace('<a data-cat="%s" data-s="1" class="pk ty__c' % cat, '<a data-cat="%s" aria-haspopup="dialog" class="ty__c pk' % cat)
        i = p.index('data-cat="region"'); k = p.index('<svg class="ln ln--pl"', i); e = p.index('</svg>', k) + 6   # вместо рисунка — кадр с чистым небом
        p = p[:k] + '<img class="po__eve" src="../v8/img/region-nebo-pc.jpg" alt="Угол террасы из доски GRÜNDECK со ступенью, ели и чистое небо" width="1800" height="2245" loading="lazy" decoding="async">' + p[e:]
        p = p.replace('pk po po--ink', 'pk po po--ink po--eve', 1)
        s = s[:a] + p + s[b:]
        if 'noindex' not in s: s = s.replace('</title>', '</title>\n<meta name="robots" content="noindex">', 1)   # черновая версия — не для поиска
    (D / f.name).write_text(s, encoding='utf-8')
print('v9-0 собрана')
import runpy; runpy.run_path(str(D / '_idei.py'))   # 28.12: идеи внутренних страниц (404, каталог, документы, контакты, кейсы, расчёт)
