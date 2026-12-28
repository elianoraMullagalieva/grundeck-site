#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""GRÜNDECK · идеи для скучных страниц (28.12), слой поверх 9.0. Запускает v9-0/_make.py последней строкой, отдельно запускать не нужно.
404, каталог (#kit), документы, контакты, лента в кейсах + idei.css / idei.js на всех страницах. После правок idei.css, idei.js или d3.js поднять V (и ?v= у d3.js внутри idei.js).
3D (d3.js) собирается из _idei-src командой sh _idei-src/build.sh"""
import re, pathlib
D = pathlib.Path(__file__).resolve().parent; V = 10
ARR = '<svg><use href="#arr"/></svg>'
def sect(s, sid, new):
    i = s.index('id="%s"' % sid); a = s.rindex('<section', 0, i); b = s.index('</section>', i) + 10; return s[:a] + new + s[b:]
BM = lambda t: '<figure class="bm"><img class="bm__ava" src="../assets/team/bulat.jpg?v=2" alt="" width="160" height="160"><figcaption><p class="bm__name">Булат <span>сооснователь&nbsp;GRÜNDECK</span></p><p class="bm__txt">' + t + '</p><svg class="bm__tail" viewBox="0 0 11 18" aria-hidden="true"><path d="M11 0v18H0c4.6-1.3 7.6-3.9 9.4-7.8C10.6 7.6 11 4.3 11 0Z" fill="currentColor"/></svg></figcaption></figure>'

E404 = '''<section class="blk i4" aria-labelledby="e404-h" data-i4>
  <div class="i4__cv" data-i4-cv aria-hidden="true"></div>
  <div class="i4__t">
    <h1 class="h2r" id="e404-h" data-i4-h>ЗДЕСЬ НЕ&nbsp;ХВАТАЕТ<br><span>ОДНОЙ ДОСКИ</span></h1>
    <p class="lead" data-i4-p>Такой страницы нет. Положите доску на&nbsp;место&nbsp;— и&nbsp;пойдём дальше.</p>
    <div class="i4__b"><a class="btn btn--light" href="./">На&nbsp;главную''' + ARR + '''</a><button class="i4__lnk" type="button" data-i4-put>Положить доску</button></div>
  </div>
  <p class="i4__n">Ошибка 404</p>
</section>'''

ASM = '''<section class="blk asm" id="kit" data-listview data-asm aria-labelledby="kit-h">
    <div class="asm__in">
      <div class="asm__cv" data-asm-cv aria-hidden="true"></div>
      <div class="asm__l">
        <h2 class="h2r" id="kit-h">КАЖДАЯ ДЕТАЛЬ<br><span>НА&nbsp;СВОЁМ МЕСТЕ</span></h2>
        <ol class="asm__s" data-asm-s>
          <li class="is-on"><button type="button"><b>Стартовый кляймер</b></button><p>На&nbsp;каждую лагу, под&nbsp;первую доску.</p></li>
          <li><button type="button"><b>Террасная доска</b></button><p>По&nbsp;площади настила, длина 3 или&nbsp;4&nbsp;м.</p></li>
          <li><button type="button"><b>Рядовой кляймер</b></button><p>Между досками, расход ХХ&nbsp;шт. на&nbsp;м².</p></li>
          <li><button type="button"><b>Завершающая доска</b></button><p>По&nbsp;периметру и&nbsp;ступеням, длина 4&nbsp;м.</p></li>
        </ol>
      </div>
      <div class="asm__c"><p data-asm-n>Сверху Графит<br>с&nbsp;обратной стороны Шоколад</p>
        <div class="asm__sw" role="group" aria-label="Цвет доски" data-asm-sw>''' + ''.join('<button type="button" data-c="%s"%s style="background-image:url(../v7/img/sw-%s.png)" aria-label="%s"></button>' % (c, ' class="is-on"' if c == 'graphite' else '', c, n) for c, n in (('graphite', 'Графит'), ('chocolate', 'Шоколад'), ('ash', 'Пепел'), ('walnut', 'Орех'))) + '''</div></div>
    </div>
    <div class="kit__card" data-kit hidden></div>
</section>
<section class="blk asm__cta" data-listview><div data-cta></div></section>'''

def doc(n, h, p, tags, f, on=''):
    return '<article class="dcs__i%s" data-dcs="%s"><h2><button type="button" aria-expanded="%s"><span>%s</span><i></i></button></h2><div class="dcs__b"><div><p>%s</p><div class="cv2__tags">%s</div><a class="btn btn--dark dc__btn" href="files/%s.pdf" download data-file>Скачать PDF%s</a></div></div></article>' % (on, n, 'true' if on else 'false', h, p, ''.join('<span>%s</span>' % t for t in tags), f, ARR)
DOCS = '''<section class="blk csl" id="docs" aria-labelledby="docs-h">
    <div class="blk__head blk__head--row"><h1 class="h2r" id="docs-h">ДОКУМЕНТЫ<br><span>И&nbsp;СЕРТИФИКАТЫ</span></h1>''' + BM('Всё, что спрашивают дилеры и&nbsp;их клиенты, в&nbsp;одном месте. Нужен комплект под&nbsp;тендер&nbsp;— соберём и&nbsp;пришлём.') + '''</div>
    <div class="dcs" data-dcs-root><div class="dcs__l">''' + doc('tech', 'Технический лист', 'Размеры, профиль и&nbsp;характеристики материала.', ['22 × 142 мм', 'Co‑Extrusion', 'Пустотелый профиль'], 'grundeck-tekhnicheskiy-list', ' is-on') + doc('mont', 'Руководство по&nbsp;монтажу', 'Основание и&nbsp;лаги, крепёж, зазоры, отделка краёв и&nbsp;типичные ошибки.', ['Акклиматизация 48 часов', 'Шаг лаг 300–350 мм'], 'grundeck-rukovodstvo-po-montazhu') + doc('care', 'Уход и&nbsp;гарантия', 'Мыть водой с&nbsp;мягким средством. Масло и&nbsp;покраска не&nbsp;нужны.', ['Без масла и&nbsp;покраски', 'Гарантия до&nbsp;15&nbsp;лет'], 'grundeck-ukhod-i-garantiya') + doc('cert', 'Сертификаты', 'ХХ&nbsp;— список и&nbsp;статус российского сертификата уточняем.', ['Сертификат соответствия ХХ'], 'grundeck-sertifikaty') + '''</div><div class="dcs__v" data-dcs-v aria-hidden="true"></div></div>
</section>'''

CH = [('price', 'Цена для&nbsp;дилера'), ('dlv', 'Доставка'), ('smp', 'Образцы'), ('mnt', 'Монтаж'), ('gar', 'Гарантия')]
CONT = '''<section class="blk csl" id="contacts" aria-labelledby="ct-h">
    <div class="blk__head blk__head--row"><h1 class="h2r" id="ct-h">СПРОСИТЕ<br><span>НАПРЯМУЮ</span></h1><p class="lead">Выберите вопрос. Ответ сразу здесь, а&nbsp;разговор продолжится в&nbsp;мессенджере.</p></div>
    <div class="cnt">
      <div class="cnt__chat" data-chat><div class="cnt__log" data-chat-log aria-live="polite">''' + BM('Здравствуйте! Что подсказать по&nbsp;доске?') + '''</div>
        <div class="cnt__q" data-chat-q>''' + ''.join('<button type="button" data-q="%s">%s</button>' % c for c in CH) + '''<a href="#form" data-form="other">Свой вопрос</a></div></div>
      <div class="cnt__r">
        <article class="cnt__tel"><p>Или&nbsp;позвоните нам</p><a href="tel:+79173944456">+7&nbsp;917 394‑44‑56</a><button type="button" class="cnt__cp" data-copy="+79173944456"><span><i>Скопировать номер</i><i>Номер скопирован</i></span></button></article>
        <article class="cnt__wh"><img src="../v8/img/st-otgruzka.jpg" alt="Машина с досками GRÜNDECK выезжает со склада" width="2048" height="1152" loading="lazy" decoding="async"><div><p>Склад в&nbsp;Казани, сейчас</p><b data-kzn>00:00</b></div></article>
      </div>
    </div>
    <details class="cnt__rq"><summary>Реквизиты и&nbsp;адрес склада</summary><dl class="ptab"><div><dt>Юрлицо</dt><dd>ХХ</dd></div><div><dt>ИНН, ОГРН</dt><dd>ХХ</dd></div><div><dt>Адрес и&nbsp;часы работы</dt><dd>ХХ</dd></div><div><dt>E&#8209;mail</dt><dd>ХХ</dd></div></dl></details>
</section>'''

for f in sorted(D.glob('*.html')):
    s = f.read_text(encoding='utf-8')
    if 'idei.css' in s: continue   # уже наложено
    if f.suffix == '.html':
        if f.name == '404.html': s = sect(s, 'e404-h', E404)
        if f.name == 'catalog.html': s = sect(s, 'kit', ASM)
        if f.name == 'docs.html':
            s = sect(s, 'docs', DOCS)
            # нет файла → кнопка ведёт в форму, а не мёртвое «Файл скоро»
            s = re.sub(r"\.catch\(function \(\) \{ a\.classList\.add\('is-soon'\).*?\}\); \}\);</script>", ".catch(function () { a.removeAttribute('download'); a.href = '#form'; a.dataset.form = 'docs'; a.firstChild.nodeValue = 'Запросить файл'; }); });</script>", s, flags=re.S)
        if f.name == 'contacts.html': s = sect(s, 'contacts', CONT)
        if f.name == 'cases.html': s = s.replace('<div class="seg seg--auto csl__f"', '<div class="tape" data-tape></div>\n    <div class="seg seg--auto csl__f"', 1)
        s = re.sub(r'(<link[^>]+href="glass\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="idei.css?v=%d">' % V, s, count=1)
        s = s.replace('</body>', '<script src="idei.js?v=%d" defer></script>\n</body>' % V, 1)
    f.write_text(s, encoding='utf-8')
print('идеи наложены')
