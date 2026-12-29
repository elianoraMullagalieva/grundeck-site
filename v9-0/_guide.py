#!/usr/bin/env python3
"""GRÜNDECK · сайт-гайдлайн (guide.html). Только элементы, которые стоят на сайте, на его же стилях: v7.css, glass.css, idei.css, sys.css.
Стили самой страницы — guide.css, движение — guide.js (свой код, без чужих библиотек). Запускать после _make.py: python3 v9-0/_guide.py"""
import re, pathlib
D = pathlib.Path(__file__).resolve().parent; V = 9
idx = (D / 'index.html').read_text(encoding='utf-8')
sprite = re.search(r'<svg width="0" height="0".*?\n</svg>', idx, re.S).group(0)
css = '\n'.join(re.findall(r'<link rel="stylesheet"[^>]+>', idx))
ARR = '<svg><use href="#arr"/></svg>'
N = [('live', 'Пульт'), ('color', 'Цвет'), ('type', 'Шрифт'), ('btn', 'Кнопки'), ('ctl', 'Выбор'), ('card', 'Карточки'), ('glass', 'Стекло'), ('photo', 'Фото'), ('grid', 'Сетка'), ('move', 'Движение')]
def head(i, a, b, lead): return '<header class="g-h"><h2 class="h2r">%s<br><span>%s</span></h2><p class="lead">%s</p></header>' % (a, b, lead)
def sec(i, *a, body=''): return '<section class="blk g-s" id="%s" data-g>%s%s</section>' % (N[i][0], head(i, *a), body)
def cell(cap, body, cls=''): return '<figure class="g-c %s"><figcaption class="cap">%s</figcaption><div class="g-c__b">%s</div></figure>' % (cls, cap, body)
SW = [('walnut', 'Орех'), ('chocolate', 'Шоколад'), ('graphite', 'Графит'), ('ash', 'Пепел')]
pill = '<div class="bd__colors g-pill" role="group" aria-label="Цвет доски">' + ''.join('<button type="button" data-k="%s"%s><img src="img/sw-%s.webp" alt="" width="48" height="48"><span>%s</span></button>' % (k, ' class="is-on"' if k == 'graphite' else '', k, n) for k, n in SW) + '</div>'

COLORS = [('Молоко', '#F5F5F4', 'Фон страницы', 'l'), ('Белый', '#FFFFFF', 'Карточки и&nbsp;поля', 'l'), ('Чернила', '#121212', 'Текст и&nbsp;главная кнопка', 'd'), ('Серый', '#8C8C8B', 'Вторая строка заголовка', 'l'), ('Небо', '#1C619F', 'Постеры и&nbsp;упаковка', 'd'), ('Светлое небо', '#6A9AC8', 'Низ неба на&nbsp;постере', 'l')]
s_color = '<div class="g-sw">' + ''.join('<button type="button" class="g-sw__i is-%s" data-copy="%s" style="--c:%s"><span class="g-sw__n">%s</span><span class="g-sw__p">%s</span><span class="g-roll"><i>%s</i><i>Скопировано</i></span></button>' % (t, h, h, n, p, h) for n, h, p, t in COLORS) + '</div>'
s_color += '<div class="g-wood">' + ''.join('<div class="g-wood__i" style="background-image:url(img/sw-%s.webp)"><span>%s</span></div>' % k for k in SW) + '</div>'

TY = [('Заголовок', 'h2r', 'СО&nbsp;СКЛАДА<br><span>В&nbsp;КАЗАНИ</span>', '56 / 56', '−1,8&nbsp;%'), ('Постер', 'po__h', 'Три места<br>на&nbsp;город', '44 / 41', '−2,8&nbsp;%'), ('Число', 'g-num', '490&nbsp;000&nbsp;₽', '76 / 72', '−4,5&nbsp;%'), ('Имя карточки', 'g-h3', 'Терраса со&nbsp;ступенями', '22 / 26', '−1,4&nbsp;%'), ('Текст', 'g-p', 'Отгружаем без&nbsp;предзаказа: по&nbsp;Казани от&nbsp;1&nbsp;дня, по&nbsp;России от&nbsp;3&nbsp;дней.', '16 / 21', '0'), ('Подпись', 'cap', 'Курманаково · 38&nbsp;<i>м²</i>', '13 / 13', '+3,5&nbsp;%')]
s_type = '<div class="g-wave" data-wave aria-label="GRÜNDECK">' + ''.join('<span>%s</span>' % c for c in 'GRÜNDECK') + '</div><dl class="g-ty">' + ''.join('<div><dt>%s</dt><dd class="%s">%s</dd><dd class="g-ty__m"><b>%s</b><b>%s</b></dd></div>' % r for r in [(a, b, c, d, e) for a, b, c, d, e in TY]) + '</dl>'

M = lambda st='', t='Получить образцы': '<button type="button" class="btn g-m %s">%s%s</button>' % (st, t, ARR)
S = lambda st='', t='Подробнее': '<button type="button" class="g-sm %s">%s</button>' % (st, t)
R = lambda st='': '<button type="button" class="g-r %s" aria-label="Дальше">%s</button>' % (st, ARR)
s_btn = '<div class="g-g g-g--3">' + cell('M · главное действие, 60&nbsp;<i>px</i>', '<div class="g-st"><small>Обычная</small>%s<small>Наведение</small>%s<small>Нажата</small>%s<small>Недоступна</small>%s</div>' % (M(), M('is-hover'), M('is-press'), M('is-off')), 'g-c--tall') + cell('S · второе действие, 44&nbsp;<i>px</i>', '<div class="g-st"><small>Обычная</small>%s<small>Наведение</small>%s<small>Выбрана</small>%s<small>Недоступна</small>%s</div>' % (S(), S('is-hover'), S('is-on'), S('is-off')), 'g-c--tall') + cell('На&nbsp;постере и&nbsp;фото', '<div class="g-st"><small>M белая</small>%s<small>S стекло</small>%s<small>Круглые M&nbsp;и&nbsp;S</small><div class="g-row">%s%s</div></div>' % (M('g-m--w'), S('g-sm--g'), R('g-r--g'), R('g-r--g g-r--s')), 'g-c--tall g-c--sky') + '</div>'

s_ctl = '<div class="g-g g-g--2">' + cell('Цвет доски', '<div class="g-bd"><img data-bd src="img/sw-graphite.webp" alt="" width="240" height="240">' + pill + '</div>') + cell('Скидка от&nbsp;суммы', '<div class="cl2 g-rng"><output data-r-out>30<span>%</span></output><div class="rul" style="--p:33%"><input type="range" min="28" max="35" step="1" value="30" aria-label="Скидка" data-r></div><div class="g-tk"><span>28</span><span>30</span><span>33</span><span>35</span></div></div>') + cell('Карточка выбора', '<div class="jn2__who g-who" role="group" aria-label="Кто вы"><button type="button" class="is-on"><img src="img/biz-magazin.jpg" alt="" width="1448" height="1086" loading="lazy"><span>Магазин<br>или&nbsp;дилер</span></button><button type="button"><img src="img/biz-drugoe.jpg" alt="" width="1448" height="1086" loading="lazy"><span>Другой<br>бизнес</span></button></div>') + cell('Город', '<div class="g-fld"><input type="text" value="Казань" aria-label="Город" data-city><div class="jn2__ch g-ch" role="group" aria-label="Города"><button type="button" class="is-on">Казань</button><button type="button">Москва</button><button type="button">Уфа</button><button type="button">Самара</button></div></div>') + '</div>'

s_card = '<div class="g-cards ptn__row--fit"><article class="pk"><div class="pk__ph"><img class="pk__img" src="img/t/1184c498.jpg" alt="Терраса GRÜNDECK у дома" width="800" height="600" loading="lazy"></div><div class="pk__body"><div class="pk__top"><span class="pk__n">Шигали · 19&nbsp;<i>м²</i></span><span class="pk__go">' + ARR + '</span></div><h3>Терраса со&nbsp;ступенями</h3><p>Шоколад, собрали за&nbsp;4&nbsp;дня.</p></div></article>'
def grab(cls):   # карточка целиком, каким бы тегом она ни была размечена
    m = re.search(r'<(\w+)[^>]*? class="[^"]*%s[^"]*"' % cls, idx); return idx[m.start():idx.index('</%s>' % m.group(1), m.end()) + len(m.group(1)) + 3]
doc, eve = grab('po--doc'), grab('po--eve'); bm = re.search(r'<figure class="bm.*?</figure>', idx, re.S)
s_card += doc + eve + '</div>' + ('<div class="g-msg">%s</div>' % bm.group(0) if bm else '')
s_glass = '<div class="g-gl" data-gl><img src="img/house29.jpg" alt="Дом с террасой GRÜNDECK у бассейна" width="1448" height="1086" loading="lazy"><div class="g-gl__p" data-gl-p tabindex="0" role="img" aria-label="Стеклянная плашка, её можно двигать"><span class="cap">Платите нам</span><b>490&nbsp;000&nbsp;₽</b></div><div class="g-gl__w"><span class="cap">Ваши</span><b>30%</b></div></div><ul class="g-li"><li>Тон чуть темнее фона, 5&nbsp;%</li><li>Размытие 14&nbsp;px</li><li>Белая кромка 1&nbsp;px</li><li>Стекло лежит только на&nbsp;фото</li></ul>'
s_photo = '<div class="g-ba" data-ba style="--x:50%"><img src="../v7/img/cases/w1600/156a9182.jpg" alt="Фото до коррекции" width="1600" height="903" loading="lazy"><img class="g-ba__a" src="img/t/156a9182.jpg" alt="Фото после коррекции" width="1600" height="903" loading="lazy"><span class="cap g-ba__l">До</span><span class="cap g-ba__r">После</span><i></i><input type="range" min="0" max="100" value="50" aria-label="Сравнить до и после"></div><div class="g-ph">' + ''.join('<figure><img src="%s" alt="" width="1448" height="1086" loading="lazy"><figcaption><b>%s</b>%s</figcaption></figure>' % r for r in [('img/house29.jpg', 'Дом', 'Чистое небо, низкое солнце, доска ведёт взгляд.'), ('img/poster-korobki.jpg', 'Упаковка', 'Голубая коробка, тёмный лес, две трети неба.'), ('img/dlv-pogruzka.jpg', 'Люди', 'Заняты делом и&nbsp;не&nbsp;смотрят в&nbsp;камеру.')]) + '</div>'
s_grid = '<div class="g-g g-g--2">' + cell('Радиус', '<div class="g-rad"><div class="g-rad__o"><b>8</b><div class="g-rad__i"><b>4</b></div></div><div class="g-rad__p"><b>999</b></div></div>') + cell('Отступы', '<div class="g-sp">' + ''.join('<div><i style="--w:%d"></i><b>%d</b></div>' % (w, w) for w in (8, 16, 24, 40, 64, 120)) + '</div>') + '</div>'
s_move = '<div class="g-g g-g--3">' + cell('Число', '<button type="button" class="g-od" data-od="210000" aria-label="Показать ещё раз"><span></span></button>') + cell('Строка', '<button type="button" class="g-ro" data-ro><span>ПОСЧИТАЙТЕ</span><span>СВОЙ ЗАРАБОТОК</span></button>') + cell('Кривая', '<button type="button" class="g-cv" data-cv aria-label="Показать кривую ещё раз"><svg viewBox="0 0 200 120" fill="none"><path d="M10 110H190" stroke="currentColor" opacity=".16"/><path class="g-cv__l" pathLength="1" d="M10 110C39 10 64 10 190 10" stroke="currentColor" stroke-width="1.6"/><circle r="5" cx="10" cy="110" fill="currentColor"/></svg></button>') + '</div><ul class="g-li"><li>Вход внахлёст, шаг 80&nbsp;мс</li><li>Длительность 0,6–1,4&nbsp;с</li><li>Кривая .16, 1, .3, 1</li><li>Фото не&nbsp;проступает сквозь фото</li></ul>'

# пульт: общие настройки → весь сайт, справа живая страница, ниже расхождения
CT = [('ink', 'Чернила', '#121212'), ('milk', 'Молоко', '#F5F5F4'), ('white', 'Белый', '#FFFFFF'), ('grey', 'Серый', '#8C8C8B'), ('text', 'Подписи', '#757573'), ('sky', 'Небо', '#1C619F'), ('sky2', 'Светлое небо', '#6A9AC8')]
SL = [('rOut', 'Скругление карточек', 0, 32, 8), ('rIn', 'Скругление фото', 0, 24, 4), ('m', 'Кнопка M', 48, 76, 60), ('s', 'Кнопка S', 36, 56, 44)]
PG = [('index', 'Главная'), ('catalog', 'Каталог'), ('dealers', 'Дилеры'), ('cases', 'Кейсы'), ('docs', 'Документы'), ('contacts', 'Контакты')]
s_live = '<div class="g-pu" data-pu><div class="g-pu__c"><p class="cap">Цвета</p><div class="g-pu__col">' + ''.join('<label><input type="color" value="%s" data-t="%s"><span>%s</span></label>' % (v.lower(), k, n) for k, n, v in CT) + '</div><p class="cap">Размеры</p>' + ''.join('<label class="g-pu__sl"><span>%s</span><output>%d</output><span class="rul" style="--p:0%%"><input type="range" min="%d" max="%d" value="%d" data-t="%s" aria-label="%s"></span></label>' % (n, v, a, b, v, k, n) for k, n, a, b, v in SL) + '<p class="cap">Шрифт</p><div class="jn2__ch g-ch g-pu__f" role="group" aria-label="Шрифт" data-font><button type="button" class="is-on">Medeo Sans</button><button type="button">Inter Tight</button><button type="button">Manrope</button><button type="button">Onest</button></div><div class="g-pu__a"><button type="button" class="btn g-m" data-save>Скачать настройки' + ARR + '</button><button type="button" class="g-sm" data-reset>Вернуть как было</button></div></div><div class="g-pu__v"><div class="g-pu__bar"><div class="g-pu__tabs" data-pages role="group" aria-label="Страница">' + ''.join('<button type="button" data-p="%s"%s>%s<i></i></button>' % (k, ' class="is-on"' if k == 'index' else '', n) for k, n in PG) + '</div><div class="g-pu__tabs" data-dev role="group" aria-label="Устройство"><button type="button" data-d="pc" class="is-on">ПК</button><button type="button" data-d="ph">Телефон</button></div></div><div class="g-pu__fr" data-frame><iframe title="Страница сайта" tabindex="-1"></iframe></div></div><div class="g-pu__d"><div class="g-pu__dh"><p class="g-pu__dt"><b data-cnt>…</b> <span data-cnt-t>ищем расхождения</span></p><div class="g-row"><button type="button" class="g-sm" data-mark>Подсветить</button><button type="button" class="g-sm" data-all>Все страницы</button></div></div><ol class="g-pu__l" data-list></ol></div></div>'

html = '''<!doctype html>
<html lang="ru" class="v90 g-page">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
<title>GRÜNDECK · дизайн-система 9.0</title>
%s
<link rel="stylesheet" href="guide.css?v=%d">
<script src="live.js?v=3"></script>
</head>
<body>
%s
<nav class="g-nav" aria-label="Разделы"><div class="g-nav__t"><div class="g-nav__s" data-nav>%s</div></div></nav>
<header class="blk g-top"><img src="img/poster-korobki.jpg" alt="Коробки GRÜNDECK на террасе под синим небом" width="1122" height="1402" fetchpriority="high"><p class="cap g-top__k">GRÜNDECK<span>Версия 9.0</span></p><h1><span><i>ДИЗАЙН-</i></span><span><i>СИСТЕМА</i></span></h1><p class="g-top__p">Всё, из&nbsp;чего собран сайт: шесть цветов, один шрифт, две кнопки и&nbsp;живые примеры.</p></header>
<main>
%s
</main>
<section class="blk g-end" data-g><h2 class="h2r">ЗАБРАТЬ<br><span>В&nbsp;РАБОТУ</span></h2><div class="g-end__b"><button type="button" class="btn g-m" data-tokens><span class="g-roll"><i>Скопировать токены</i><i>Скопировано</i></span>%s</button><a class="g-sm" href="tokens.json" download>Скачать JSON</a></div></section>
<script src="guide.js?v=%d" defer></script>
<script src="pult.js?v=4" defer></script>
</body>
</html>
''' % (css, V, sprite, ''.join('<a href="#%s">%s</a>' % t for t in N), '\n'.join([
    sec(0, 'ПУЛЬТ', 'ВСЕГО САЙТА', 'Меняете здесь, меняется на&nbsp;всех страницах. Ниже видно, что&nbsp;не&nbsp;по&nbsp;системе.', body=s_live),
    sec(1, 'ШЕСТЬ ЦВЕТОВ', 'И&nbsp;ЧЕТЫРЕ ДОСКИ', 'Нажмите на&nbsp;цвет, код скопируется.', body=s_color),
    sec(2, 'ОДИН ШРИФТ', 'MEDEO SANS', 'Заголовки капсом, числа крупно, подписи с&nbsp;разрядкой.', body=s_type),
    sec(3, 'ДВЕ КНОПКИ', 'M&nbsp;И&nbsp;S', 'На&nbsp;экране одна главная кнопка M. Остальные S.', body=s_btn),
    sec(4, 'ВЫБОР', 'БЕЗ&nbsp;ЧЁРНЫХ ПЛАШЕК', 'Выбранное становится белым и&nbsp;чуть приподнимается.', body=s_ctl),
    sec(5, 'КАРТОЧКИ', 'И&nbsp;ПОСТЕРЫ', 'Белая карточка с&nbsp;фото и&nbsp;два постера с&nbsp;небом.', body=s_card),
    sec(6, 'СТЕКЛО', 'ТОЛЬКО НА&nbsp;ФОТО', 'Плашку можно потянуть.', body=s_glass),
    sec(7, 'ОДНО НЕБО', 'НА&nbsp;ВСЕХ ФОТО', 'Небо и&nbsp;трава сведены к&nbsp;одному тону, доска не&nbsp;тронута.', body=s_photo),
    sec(8, 'СЕТКА', 'И&nbsp;РАДИУСЫ', 'Внутренний радиус вдвое меньше внешнего.', body=s_grid),
    sec(9, 'ДВИЖЕНИЕ', 'ЛЁГКОЕ И&nbsp;КОРОТКОЕ', 'Нажмите на&nbsp;карточку, чтобы повторить.', body=s_move)]), ARR, V)
(D / 'guide.html').write_text(html, encoding='utf-8')
import json
(D / 'tokens.json').write_text(json.dumps({'color': {'milk': '#F5F5F4', 'white': '#FFFFFF', 'ink': '#121212', 'grey': '#8C8C8B', 'sky': '#1C619F', 'sky-light': '#6A9AC8'}, 'board': {'walnut': '#B98859', 'chocolate': '#715B4D', 'graphite': '#666261', 'ash': '#DDC8B4'}, 'font': {'family': 'Medeo Sans', 'weight': 500}, 'radius': {'outer': 8, 'inner': 4, 'pill': 999}, 'button': {'m': 60, 's': 44}, 'space': [8, 16, 24, 40, 64, 120], 'ease': 'cubic-bezier(.16, 1, .3, 1)'}, ensure_ascii=False, indent=2), encoding='utf-8')
print('гайдлайн собран')
