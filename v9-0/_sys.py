#!/usr/bin/env python3
"""GRÜNDECK · система 29.12: цвета доски, пилюля прелоадера, расчёт, кнопки S и M, капс в подписях, блоки «4 типа», «Доска в цифрах», «Станьте дилером», единый тон фото.
Запускает v9-0/_make.py самым последним. Стили — sys.css, поведение — sys.js, картинки — img/. Прежние картинки лежат на месте в v7 и v8."""
import re, pathlib
D = pathlib.Path(__file__).resolve().parent; V = 4
def sub(s, pairs, name=''):
    for a, b in pairs:
        assert s.count(a) == 1, (name, s.count(a), a[:90]); s = s.replace(a, b)
    return s

# ── цвета доски: подогнаны рендером к снимкам фотосессии (a056, a073)
COL = {'walnut': ('#74502e', '#b98a58', 1.3), 'chocolate': ('#46362c', '#765747', 1.3), 'graphite': ('#363536', '#6b6564', 1.7), 'ash': ('#978a7b', '#c6b7a4', 1.1)}
p = D / 'board.js'; s = p.read_text(encoding='utf-8')
for k, (b, f, g) in COL.items():
    s, n = re.subn(r"(%s:\s*\{ base: ')#\w+(', film: ')#\w+(', pair: '\w+',\s*g: )[\d.]+" % k, r"\g<1>%s\g<2>%s\g<3>%s" % (b, f, g), s); assert n == 1, k
s = sub(s, [('antialias: !weak || sharp,', 'antialias: !weak || sharp || !!ui.tumble,')], 'board.js')   # прелоадер на телефоне: края доски без зубцов
p.write_text(s, encoding='utf-8')
p = D / 'v7.js'; s = p.read_text(encoding='utf-8'); s, n = re.subn(r'board\.js\?v=\d+', 'board.js?v=30', s); assert n >= 1
s = s.replace('../assets/hero-house.jpg', 'img/house29.jpg').replace('../assets/house-cutout.webp', 'img/house29-cut.webp'); p.write_text(s, encoding='utf-8')

TONE = [x.name for x in (D / 'img/t').glob('*.jpg')]
def tone(s):   # фото домов → версии с единой цветокоррекцией
    for n in TONE: s = re.sub(r'\.\./v[78]/img/(?:cases/w(?:800|1600)/)?' + re.escape(n), 'img/t/' + n, s)
    return s

for f in D.glob('*.html'):
    if f.name in ("kit.html", "guide.html") or f.name.startswith("_"): continue
    s = f.read_text(encoding='utf-8')
    s = re.sub(r'\.\./v7/img/sw-(\w+)\.png', r'img/sw-\1.webp', s); s = re.sub(r'board\.js\?v=\d+', 'board.js?v=30', s); s = re.sub(r'v7\.js\?v=([\w-]+)"', r'v7.js?v=\1-s%d"' % V, s)
    s = s.replace('</head>', '<link rel="stylesheet" href="sys.css?v=%d">\n<link rel="stylesheet" href="tokens.css?v=%d">\n<script src="live.js?v=%d"></script>\n</head>' % (V, V, V), 1).replace('</body>', '<script src="sys.js?v=%d" defer></script>\n</body>' % V, 1)
    f.write_text(s, encoding='utf-8')

p = D / 'index.html'; s = tone(p.read_text(encoding='utf-8'))
s = s.replace('../assets/hero-house.jpg', 'img/house29.jpg').replace('../assets/house-cutout.webp', 'img/house29-cut.webp').replace('../assets/house-cutout.png', 'img/house29-cut.webp').replace('../v8/img/hero-house-tall.jpg', 'img/house29-tall.jpg')
s = sub(s, [('<link rel="preload" href="../v8/img/board-graphite-v8.webp"', '<link rel="preload" href="img/board-pl.webp"'), ('<img class="pl__poster" src="../v8/img/board-graphite-v8.webp" alt="" width="660" height="600">', '<img class="pl__poster" src="img/board-pl.webp" alt="" width="1200" height="1200">')], 'заглушка')
s = s.replace('../v8/img/board-graphite-v8.webp', 'img/board-graphite.webp')
s = s.replace('width="1280" height="960"', 'width="1448" height="1086"')
# название цвета — отдельным словом внутри пилюли
i = s.index('<div class="pl__colors">'); j = s.index('</div>', i); s = s[:i] + re.sub(r'(<img[^>]+>)(\w+)</button>', r'\1<span>\2</span></button>', s[i:j]) + s[j:]
# единицы в подписях капсом остаются строчными
s = re.sub(r'(<span class="pk__n">)([^<·]+ · )([^<]+)(</span>)', r'\1\2<i>\3</i>\4', s)
s = sub(s, [
  ('<button class="cl2__how" type="button" aria-haspopup="dialog" data-c-how>Как считаем скидку и&nbsp;доставку</button>',
   '<button class="cl2__how" type="button" aria-haspopup="dialog" data-c-how><i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 9.2v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="6" r="1" fill="currentColor"/></svg></i>Как считаем скидку и&nbsp;доставку</button>'),
  ('../v8/img/pk-magazin.jpg" alt="Полки строительного магазина с вёдрами краски и кистями у синей стены" width="2352" height="1760"', 'img/biz-magazin.jpg" alt="Продавец показывает образец террасной доски, рядом коробки GRÜNDECK" width="1448" height="1086"'),
  ('../v8/img/jn-magazin.jpg" alt="" width="900" height="675"', 'img/biz-magazin.jpg" alt="" width="1448" height="1086"'),
  ('../v8/img/jn-region.jpg" alt="" width="900" height="675"', 'img/biz-drugoe.jpg" alt="" width="1448" height="1086"'),
], 'index')
for n in ('pk-dizajner', 'jn-dizayn'):
    s, k = re.subn(r'(?:\.\./v8/img|img/t)/%s\.jpg"( alt="[^"]*") width="\d+" height="\d+"' % n, r'img/biz-dizajner.jpg"\1 width="784" height="588"', s); assert k == 1, n
# «Станьте дилером»: вместо чёрной плашки со схемой — постер с коробками
i = s.index('<div class="jn2__l">'); a = s.index('<svg class="ln ln--pl"', i); e = s.index('</svg>', a) + 6
s = s[:a] + '<img class="jn2__bg" src="img/poster-korobki.jpg" alt="Коробки с доской GRÜNDECK на террасе" width="1122" height="1402" loading="lazy" decoding="async">' + s[e:]
# «Доска в цифрах»: небо и настоящая доска вместо чёрного чертежа
i = s.index('po po--ink po--doc'); a = s.index('<svg class="ln ln--dr"', i); e = s.index('</svg>', a) + 6
s = s[:a] + '<img class="po__kino" src="img/board-vecher.jpg" alt="" width="984" height="1188" loading="lazy" decoding="async"><div class="dg"><b>142&nbsp;×&nbsp;22&nbsp;мм</b></div>' + s[e:]
# доставка: слева погрузка, справа два порога крупно; «меньше порога» — строка с кнопкой (совет GPT, вариант 1)
i = s.index('<section class="blk dlv" id="delivery"'); a = s.index('<div class="dlv__scale"', i); e = s.index('</section>', a)
s = s[:a] + '''<div class="dv3">
    <div class="dv3__ph"><img src="img/dlv-pogruzka.jpg" alt="Двое сотрудников грузят коробку GRÜNDECK в фургон у склада" width="1448" height="1086" loading="lazy" decoding="async"></div>
    <div class="dv3__c">
      <article class="dv3__i"><h3 class="cap">8&nbsp;крупных городов</h3><b class="dc__big">от&nbsp;150&nbsp;000&nbsp;₽</b><p>Москва, Самара, Уфа, Пермь, Саратов, Волгоград, Екатеринбург, Нижний&nbsp;Новгород</p></article>
      <article class="dv3__i"><h3 class="cap">До&nbsp;1&nbsp;000&nbsp;<i>км</i></h3><b class="dc__big">от&nbsp;300&nbsp;000&nbsp;₽</b><p>Остальные города в&nbsp;радиусе 1&nbsp;000&nbsp;км от&nbsp;Казани и&nbsp;Санкт-Петербург</p></article>
      <div class="dv3__f"><p><b>Заказ меньше?</b> Подберём транспорт и&nbsp;срок под&nbsp;ваш город.</p><a class="btn dv3__btn" href="#form" data-form="delivery">Посчитать доставку<svg><use href="#arr"/></svg></a></div>
    </div>
  </div>
''' + s[e:]
# 29.12: её текст, крупнее
s = sub(s, [('<p>Закрепим за&nbsp;вами город и&nbsp;будем передавать заявки покупателей.</p>', '<p>Передаём вам заявки<br>из&nbsp;вашего города</p>')], 'join')
# образцы: настоящая коробка с четырьмя цветами (её мокап 305 × 140 × 150 мм)
s = sub(s, [('<div class="pk__ph"><img class="pk__img" src="../v8/img/st-obrazcy.jpg" alt="Четыре цвета доски GRÜNDECK: Орех, Шоколад, Пепел, Графит" width="1200" height="1800" loading="lazy" decoding="async" style="object-position:50% 48%">', '<div class="pk__ph pk__ph--box"><img class="pk__img" src="img/box-obrazcy.webp" alt="Открытая коробка GRÜNDECK с образцами четырёх цветов" width="1400" height="1360" loading="lazy" decoding="async">')], 'образцы')
s = s.replace('с&nbsp;доской у&nbsp;вашего склада.', 'с&nbsp;доской у&nbsp;вашего&nbsp;склада.')
s = sub(s, [('<p>Технический лист и&nbsp;руководство по&nbsp;монтажу.</p>', '<p>Технический лист и&nbsp;монтаж</p>')], 'доска')
# 29.12: переключатель «фото / видео» на первом экране убран
s, k = re.subn(r'\s*<div class="mode".*?</div>', '', s, flags=re.S); assert k == 1, 'mode'
p.write_text(s, encoding='utf-8')
# один серый для подписей и один синий для знаков — из общих настроек, а не вписанные вручную
for n in ('v7.css', 'glass.css', 'idei.css', 'sys.css'):
    p = D / n; c = p.read_text(encoding='utf-8'); c = re.sub(r'(?<![-\w])color: #(?:757573|6f6f6d|7a7a78)\b', 'color: var(--text-2)', c); p.write_text(c, encoding='utf-8')
# старые Android (браузер до 2022 года) не знают svh и dvh: берём высоту экрана через запасную переменную
def vh(c): return re.sub(r'(?<![\w.#-])(-?\d*\.?\d+)[sd]vh\b', lambda m: 'var(--svh)' if m[1] == '1' else 'calc(var(--svh) * %s)' % m[1], c)
for n in ('v7.css', 'glass.css', 'idei.css'):
    p = D / n; p.write_text(vh(p.read_text(encoding='utf-8')), encoding='utf-8')
print('система 29.12 наложена')
