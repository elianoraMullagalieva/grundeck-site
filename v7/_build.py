#!/usr/bin/env python3
"""Сборка внутренних страниц v7 из шаблонов v7/_tpl/*.html.
Общие куски берутся из v7/index.html: иконки, форма с экраном «Заявка принята», мобильное меню, подвал,
а также целые секции главной — {{SEC:dealers}}, {{SEC:delivery}}, {{SEC:calc}} (с суффиксом |h1 заголовок секции становится h1).
Шапка внутренних страниц — {{HEADER:имя}}, активный пункт подсвечен. Меняете главную → `python3 v7/_build.py` → обновились все страницы.
404.html дополнительно кладётся в корень сайта с <base>, чтобы GitHub Pages показывал её на любом неверном адресе."""
import re, pathlib
D = pathlib.Path(__file__).parent
idx = (D / 'index.html').read_text()
def cut(a, b):
    i = idx.index(a); j = idx.index(b, i); return idx[i:j]
def sec(m):
    sid, mod = m.group(1), m.group(2)
    i = idx.index('id="%s"' % sid); i = idx.rindex('<section', 0, i); j = idx.index('</section>', i) + 10
    s = idx[i:j]
    if mod == 'h1': s = re.sub(r'<h2([^>]*)>(.*?)</h2>', r'<h1\1>\2</h1>', s, count=1, flags=re.S)
    return fix(s)
sprite = idx[idx.index('<svg width="0" height="0"'):idx.index('</svg>', idx.rindex('</symbol>')) + 6]
footer = cut('<!-- ═════ 11.12 · Подвал', '<!-- ═════ Просмотр ролика')
form = cut('<!-- ═════ Форма заявки', '<!-- ═════ Мобилка')
mobile = idx[idx.index('<!-- ═════ Мобилка'):idx.index('<script', idx.index('<!-- ═════ Мобилка'))]
fix = lambda s: re.sub(r'href="#(?!form"|")([\w-]+)"', r'href="./#\1"', s)
NAV = [('catalog', 'catalog.html', 'Каталог'), ('dealers', 'dealers.html', 'Дилерам'), ('cases', 'cases.html', 'Кейсы'), ('docs', 'docs.html', 'Документы'), ('contacts', 'contacts.html', 'Контакты')]
def header(m):
    on = m.group(1)
    nav = ''.join('<a class="pill%s" href="%s">%s</a>' % (' is-on' if k == on else '', h, t) for k, h, t in NAV)
    return ('<header class="blk sh"><div class="hd hd--light">\n'
      '  <a class="hd__logo" href="./" aria-label="GRÜNDECK — на главную"><img src="../assets/logo.png" alt="GRÜNDECK" width="1832" height="510"></a>\n'
      '  <nav class="menu" aria-label="Разделы">' + nav + '</nav>\n'
      '  <div class="hd__r">\n'
      '    <a class="msg" href="https://t.me/terrasa_nomer1" target="_blank" rel="noopener" aria-label="Telegram"><svg><use href="#tg"/></svg></a>\n'
      '    <a class="msg" href="https://wa.me/79173944456" target="_blank" rel="noopener" aria-label="WhatsApp"><svg><use href="#wa"/></svg></a>\n'
      '    <a class="msg" href="#" aria-label="MAX"><svg><use href="#mx"/></svg></a>\n'
      '    <a class="hd__dealer" href="#form" data-form="dealer">Стать дилером</a>\n'
      '  </div>\n</div></header>')
cssv = re.search(r'v7\.css\?v=(\d+)', idx).group(1); jsv = re.search(r'v7\.js\?v=(\d+)', idx).group(1)
for t in sorted((D / '_tpl').glob('*.html')):
    s = t.read_text()
    for k, v in dict(SPRITE=sprite, FOOTER=fix(footer), FORM=form, MOBILE=fix(mobile), CSSV=cssv, JSV=jsv).items():
        s = s.replace('{{' + k + '}}', v)
    s = re.sub(r'\{\{SEC:([\w-]+)(?:\|(\w+))?\}\}', sec, s)
    s = re.sub(r'\{\{HEADER:(\w+)\}\}', header, s)
    (D / t.name).write_text(s); print('собрано', t.name)
    if t.name == '404.html':
        (D.parent / '404.html').write_text(s.replace('<head>', '<head>\n<base href="/grundeck-site/v7/">', 1)); print('собрано ../404.html')
