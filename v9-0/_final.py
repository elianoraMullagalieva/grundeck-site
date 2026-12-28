#!/usr/bin/env python3
"""GRÜNDECK · чистовые тексты перед запуском (28.12). Запускает v9-0/_make.py самым последним.
Данные компании — с grundeck.ru и terrasa1.ru (сайты клиента). Чего клиент не давал, на странице нет: ни «ХХ», ни выдуманного.
Когда придут отзывы, расход кляймеров, минимальная партия, отсрочка и сертификат — править здесь."""
import re, pathlib
D = pathlib.Path(__file__).resolve().parent
MAX = 'https://max.ru/u/f9LHodD0cOKIiK2LAZ_2sROJSHrQ4u09eY2ycP9wgOiXxtcWrkpPKWDcokU'
POL = 'https://terrasa1.ru/politika-obrabotki-personalnyh-dannyh/'
def edit(name, pairs):
    p = D / name; s = p.read_text(encoding='utf-8')
    for a, b in pairs:
        assert s.count(a) == 1, (name, s.count(a), a[:70]); s = s.replace(a, b)
    p.write_text(s, encoding='utf-8')

for f in D.glob('*.html'):
    if f.name == 'kit.html': continue
    s = f.read_text(encoding='utf-8')
    if POL in s: continue
    s = s.replace('href="#" aria-label="MAX"', 'href="%s" target="_blank" rel="noopener" aria-label="MAX"' % MAX)
    s = s.replace('<a href="#">Политика конфиденциальности</a>', '<a href="%s" target="_blank" rel="noopener">Политика конфиденциальности</a>' % POL)
    s = s.replace('<a href="#" target="_blank">политике</a>', '<a href="%s" target="_blank" rel="noopener">политике</a>' % POL)
    s = s.replace('Террасная доска ДПК · Склад в&nbsp;Казани</span>', 'ООО&nbsp;«АРТ&nbsp;ДОМ» · ИНН&nbsp;1660347794</span>')
    s = s.replace('href="#reviews">Отзывы</a>', 'href="%s#reviews">Объекты</a>' % ('' if f.name == 'index.html' else './'))
    f.write_text(s, encoding='utf-8')

# главная: отзывов пока нет — на их месте настоящие объекты
s = (D / 'index.html').read_text(encoding='utf-8')
if 'ГОВОРЯТ ПАРТНЁРЫ' in s:
    s = s.replace('ГОВОРЯТ ПАРТНЁРЫ<br>', 'ОБЪЕКТЫ ПАРТНЁРОВ<br>').replace('<span class="ln2">Отзывы тех, кто ставит GRÜNDECK,</span> <span class="ln2">и&nbsp;документы для&nbsp;ваших клиентов.</span>', '<span class="ln2">Готовые террасы из&nbsp;доски GRÜNDECK</span> <span class="ln2">и&nbsp;документы для&nbsp;ваших клиентов.</span>')
    P = 'Отзыв партнёра&nbsp;— ХХ, запрашиваем текст и&nbsp;разрешение на&nbsp;публикацию.'
    for n, old, top, h, t in (('07', ('Отзыв 01 · Казань', 'Терраса №1'), 'Курманаково · 38&nbsp;м²', 'Входные группы и&nbsp;терраса', 'Графит и&nbsp;Пепел, 92&nbsp;погонных метра ступеней.'),
                              ('06', ('Отзыв 02 · Город ХХ', 'Партнёр ХХ'), 'Усады · 24&nbsp;м²', 'Вход и&nbsp;две террасы', 'Орех, 48&nbsp;погонных метров ступеней и&nbsp;ограждения.'),
                              ('04', ('Отзыв 03 · Город ХХ', 'Партнёр ХХ'), 'Шигали · 19&nbsp;м²', 'Терраса со&nbsp;ступенями', 'Шоколад, собрали за&nbsp;4&nbsp;дня.')):
        i = s.index(old[0]); j = s.index(P, i) + len(P); q = s[i:j]; assert old[1] in q
        s = s[:i] + q.replace(old[0], top).replace(old[1], h).replace(P, t) + s[j:]
    s = s.replace('<p>Сертификат, технический лист и&nbsp;руководство по&nbsp;монтажу.</p>', '<p>Технический лист и&nbsp;руководство по&nbsp;монтажу.</p>')
    s, k = re.subn(r'Менеджер свяжется в(?:&nbsp;|\s)*течение(?:&nbsp;|\s)*ХХ\.', 'Менеджер свяжется с&nbsp;вами.', s); assert k == 1, k
    (D / 'index.html').write_text(s, encoding='utf-8')

    edit('contacts.html', [('<dt>Юрлицо</dt><dd>ХХ</dd>', '<dt>Юрлицо</dt><dd>ООО&nbsp;«АРТ&nbsp;ДОМ»</dd>'), ('<dt>ИНН, ОГРН</dt><dd>ХХ</dd>', '<dt>ИНН</dt><dd>1660347794</dd>'),
        ('<div><dt>Адрес и&nbsp;часы работы</dt><dd>ХХ</dd></div>', '<div><dt>Склад и&nbsp;шоурум</dt><dd>Казань, ул.&nbsp;Сибирский тракт,&nbsp;78</dd></div><div><dt>Часы работы</dt><dd>Пн–Пт&nbsp;9:00–18:00, Сб&nbsp;9:00–17:00</dd></div>'),
        ('<dt>E&#8209;mail</dt><dd>ХХ</dd>', '<dt>E&#8209;mail</dt><dd><a href="mailto:info@terrasa1.ru">info@terrasa1.ru</a></dd>')])
    edit('docs.html', [('ХХ&nbsp;— список и&nbsp;статус российского сертификата уточняем.', 'Напишите, какой документ нужен для&nbsp;проекта или&nbsp;тендера. Ответим, что&nbsp;можем предоставить.'), ('<span>Сертификат соответствия ХХ</span>', '<span>По&nbsp;запросу</span>')])
    edit('catalog.html', [('Между досками, расход ХХ&nbsp;шт. на&nbsp;м².', 'Между досками, держит две&nbsp;сразу.')])
    p = D / 'dealers.html'; s = p.read_text(encoding='utf-8')
    for a, b in ((r' Минимальная партия&nbsp;— ХХ\.', ''), (r'<details class="faq__i"><summary>Как вы передаёте(?:(?!</details>).)*</details>', ''), (r'<details class="faq__i"><summary>Возможна ли отсрочка(?:(?!</details>).)*</details>', ''),
                 (r'(Какой срок отгрузки\?(?:(?!</details>).)*<p>)ХХ</p>', r'\1По&nbsp;Казани от&nbsp;1&nbsp;дня, по&nbsp;России от&nbsp;3&nbsp;дней.</p>'),
                 (r'Есть ли сертификаты\?((?:(?!</details>).)*<p>)Да, документы собраны в&nbsp;разделе', r'Где посмотреть документы?\1Технический лист, монтаж, уход и&nbsp;гарантия&nbsp;— в&nbsp;разделе')):
        s, k = re.subn(a, b, s, flags=re.S); assert k == 1, (k, a)
    p.write_text(s, encoding='utf-8')
    edit('catalog.js', [('<b>Стартовый</b> · ХХ', '<b>Стартовый</b> · 7&nbsp;мм'), ("row('Стартовый кляймер', 'ХХ') + row('Расход на&nbsp;м²', 'ХХ') + row('Упаковка', 'ХХ')", "row('Стартовый кляймер', '7&nbsp;мм')"),
        ("не&nbsp;нужны.'],\n        ['Какая минимальная партия для&nbsp;дилера?', 'ХХ']])", "не&nbsp;нужны.']])")])
    edit('cases.js', [("c.month === 'ХХ' ? 'ХХ' : c.month + ' ' + (c.year || '202Х')", "c.month === 'ХХ' ? '' : c.month + (c.year ? ' ' + c.year : '')"), ("c.place === 'ХХ' ? 'Район ХХ' : c.place; };", "c.place === 'ХХ' ? '' : c.place; };"),
        ("'<span class=\"cv2__pill\">' + (c.area || 'ХХ м²') + '</span><span class=\"cv2__pill\">' + when(c) + '</span>", "(c.area ? '<span class=\"cv2__pill\">' + c.area + '</span>' : '') + (when(c) ? '<span class=\"cv2__pill\">' + when(c) + '</span>' : '') + '"),
        ("'Площадь настила', c.area || 'ХХ м²')", "'Площадь настила', c.area)"), ("c.place === 'ХХ' ? 'ХХ' : c.place + (c.reg", "c.place === 'ХХ' ? '' : c.place + (c.reg")])
    p = D / 'cases-data.js'; s = p.read_text(encoding='utf-8'); s, k = re.subn(r'\s*ХХ\s*(?:—|&nbsp;—)\s*задача клиента[^.\']*\.', '', s); assert k >= 7, k; p.write_text(s, encoding='utf-8')
    p = D / 'idei.js'; s = p.read_text(encoding='utf-8'); a = " + T(80, 526, 'номер и статус: ХХ', 7, 'g', 'start')"
    if a in s: p.write_text(s.replace(a, '').replace("'Сертификат соответствия', 6", "'Документы по запросу', 6"), encoding='utf-8')
    # новые номера версий у изменённых скриптов
    for f in D.glob('*.html'):
        if f.name == 'kit.html': continue
        s = f.read_text(encoding='utf-8'); s = re.sub(r'((?:catalog|cases|cases-data)\.js)(?:\?v=([\w-]+))?"', lambda m: '%s?v=%s-f1"' % (m.group(1), m.group(2) or '1'), s); f.write_text(s, encoding='utf-8')
print('чистовые тексты внесены')
