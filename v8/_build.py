#!/usr/bin/env python3
"""Сборка внутренних страниц v7 из шаблонов v8/_tpl/*.html.
Общие куски берутся из v8/index.html: иконки, форма с экраном «Заявка принята», мобильное меню, подвал,
а также целые секции главной — {{SEC:dealers}}, {{SEC:delivery}}, {{SEC:calc}} (с суффиксом |h1 заголовок секции становится h1).
Шапка внутренних страниц — {{HEADER:имя}}, активный пункт подсвечен. Меняете главную → `python3 v8/_build.py` → обновились все страницы.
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
lb = cut('<!-- ═════ Просмотр ролика', '<!-- ═════ Форма заявки')   # 25.12: просмотр роликов в статьях
form = cut('<!-- ═════ Форма заявки', '<!-- ═════ Мобилка')
mobile = idx[idx.index('<!-- ═════ Мобилка'):idx.index('<script', idx.index('<!-- ═════ Мобилка'))]
# только ссылки <a> ведут на главную; значки <use href="#tg"> не трогаем (12.12: из-за этого пропадали иконки в подвале)
fix = lambda s: re.sub(r'(<a\b[^>]*?\bhref=")#(?!form"|")([\w-]+)"', r'\1./#\2"', s)
# 12.12: меню берётся из шапки главной — те же пункты, названия и порядок на всех страницах
_menu = re.search(r'<nav class="menu"[^>]*>(.*?)</nav>', idx, re.S).group(1)
NAV = [((h.split('/')[-1].split('.html')[0] if h.endswith('.html') else 'reviews'), h, t) for h, t in re.findall(r'<a class="pill[^"]*" href="([^"]+)">([^<]+)</a>', _menu)]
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
    for k, v in dict(SPRITE=sprite, FOOTER=fix(footer), FORM=form, LB=lb, MOBILE=fix(mobile), CSSV=cssv, JSV=jsv).items():
        s = s.replace('{{' + k + '}}', v)
    s = re.sub(r'\{\{SEC:([\w-]+)(?:\|(\w+))?\}\}', sec, s)
    s = re.sub(r'\{\{HEADER:(\w+)\}\}', header, s)
    # якорь на блок, который есть на этой же странице, остаётся здесь, а не уводит на главную
    ids = set(re.findall(r'\bid="([\w-]+)"', s))
    s = re.sub(r'href="\./#([\w-]+)"', lambda m: 'href="#%s"' % m.group(1) if m.group(1) in ids else m.group(0), s)
    (D / t.name).write_text(s); print('собрано', t.name)
    if False and t.name == '404.html':   # v8: корневой 404 остаётся за v7
        (D.parent / '404.html').write_text(s.replace('<head>', '<head>\n<base href="/grundeck-site/v7/">', 1)); print('собрано ../404.html')
