// 12.12 · Каталог v2 для дилеров: три позиции вместо восьми карточек.
// Террасная доска двусторонняя — две позиции на четыре цвета (Графит / Шоколад, Пепел / Орех), завершающая — четыре цвета, крепёж — кляймеры.
// Фото — студийная съёмка «фотосессия Антон / Обработка 2» в одном ракурсе (../v7/img/cat/…, оригиналы в assets/_orig-img/cat). Кляймер — рендер со старого сайта.
// 12.12: таблицу остатков убрали по её решению (данные были со старого сайта, 23.10.2026 — см. историю git). Неподтверждённое — ХХ. Компоненты — из v7.css (.cc, .cv2, .ptab, .faq, .dc__sw, .csl__cta).
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ARR = '<svg><use href="#arr"/></svg>';
  var COL = {
    walnut: { n: 'Орех' }, chocolate: { n: 'Шоколад' }, graphite: { n: 'Графит' }, ash: { n: 'Пепел' }
  };
  var PAIR = { graphite: 'chocolate', chocolate: 'graphite', ash: 'walnut', walnut: 'ash' };
  var PAIRS = [['graphite', 'chocolate'], ['ash', 'walnut']];
  var pairName = function (c) { var p = PAIRS[0].indexOf(c) > -1 ? PAIRS[0] : PAIRS[1]; return COL[p[0]].n + '&nbsp;/ ' + COL[p[1]].n; };
  // реальные объекты партнёров в каждом цвете (../v7/img/cases)
  var CASE = { terrace: { walnut: '79fc5f77', chocolate: '6c251aa8', graphite: 'a5a069d9', ash: '05619dd7' },
               finish: { walnut: 'f347244f', chocolate: 'b9db6f40', graphite: 'a5a069d9', ash: '17ca6861' } };
  var P = {
    terrace: { tag: 'GRÜNDECK · ДПК', title: 'Террасная доска', h1: ['ТЕРРАСНАЯ', 'ДОСКА'], colors: ['graphite', 'chocolate', 'ash', 'walnut'],
      spec: ['Двухцветная, пустотелая', 'Co&#8209;Extrusion · 22&nbsp;×&nbsp;142&nbsp;мм · 3&nbsp;и&nbsp;4&nbsp;м'], len: '3&nbsp;000 и&nbsp;4&nbsp;000 мм',
      lead: 'Одна доска&nbsp;— два цвета. Две позиции на&nbsp;складе закрывают всю палитру, сторону выбирают при&nbsp;укладке.' },
    finish: { tag: 'GRÜNDECK · ДПК', title: 'Завершающая доска', h1: ['ЗАВЕРШАЮЩАЯ', 'ДОСКА'], colors: ['walnut', 'chocolate', 'graphite', 'ash'],
      spec: ['Пустотелая, скруглённый край', 'Co&#8209;Extrusion · 22&nbsp;×&nbsp;142&nbsp;×&nbsp;4000&nbsp;мм'], len: '4&nbsp;000 мм',
      lead: 'Доска со&nbsp;скруглённым краем для&nbsp;периметра настила и&nbsp;ступеней. Четыре цвета&nbsp;— в&nbsp;тон любой стороне террасной.' },
    clip: { tag: 'GRÜNDECK · Крепёж', title: 'Кляймеры', h1: ['КРЕПЁЖ', 'КЛЯЙМЕРЫ'], colors: [],
      spec: ['Стартовый и&nbsp;рядовой кляймер', 'Скрытое крепление к&nbsp;лагам'],
      lead: 'Стартовый фиксирует первую доску к&nbsp;лаге, рядовые скрыто держат доски между собой.' }
  };
  var ORDER = ['terrace', 'finish', 'clip'];

  var src = function (id, c) { return id === 'clip' ? 'clip.png' : id + '-' + c + '.jpg'; };
  var shot = function (id, c, sz, extra) {
    var f = src(id, c);
    return '<img' + (id === 'clip' ? ' class="is-cut"' : '') + ' src="../v7/img/cat/w1600/' + f + '" srcset="../v7/img/cat/w800/' + f + ' 800w, ../v7/img/cat/w1600/' + f + ' 1600w" sizes="' + sz + '" decoding="async" ' + (extra || '') +
      ' alt="' + P[id].title + (c ? ' ' + COL[c].n : '') + '" data-shot>';
  };
  var swBtns = function (id, on) {
    return '<div class="dc__sw' + (id === 'terrace' ? ' dc__sw--pairs' : '') + '" role="group" aria-label="Цвет">' + P[id].colors.map(function (c) {
      return '<button type="button" data-c="' + c + '"' + (c === on ? ' class="is-on"' : '') + ' style="background-image:url(../v7/img/sw-' + c + '.png)" aria-label="' + COL[c].n + '"></button>';
    }).join('') + '</div>';
  };
  var swName = function (id, c) {
    return id === 'terrace' ? '<b>' + COL[c].n + '</b> · вторая сторона ' + COL[PAIR[c]].n : '<b>' + COL[c].n + '</b>';
  };
  // название как в прайсе: тип + цвет позиции (у террасной позиция — пара сторон)
  var clr = function (id, c) { return !c ? '' : id === 'terrace' ? pairName(c) : COL[c].n; };
  var ttl = function (id, c) { return P[id].title + (c ? ' <span class="cc__clr">' + clr(id, c) + '</span>' : ''); };
  // ── список: три позиции
  var card = function (id, k, span) {
    var p = P[id], c = p.colors[0];
    return '<article class="cc cc--pr" style="--s:' + span + '" data-id="' + id + '">' +
      '<a class="cc__a" href="#/p/' + id + '"><span class="cc__ph cc__ph--st">' + shot(id, c, '(max-width: 899px) 100vw, 33vw') + '</span>' +
      '<span class="cc__b"><span class="cc__top"><span class="pk__n">' + p.tag + '</span><span class="pk__go">' + ARR + '</span></span>' +
      '<b>' + ttl(id, c) + '</b><small>' + p.spec.join('<br>') + '</small></span></a>' +
      '<div class="cc__opt">' + (c ? swBtns(id, c) + '<small class="cc__swn">' + swName(id, c) + '</small>'
        : '<small class="cc__swn"><b>Рядовой</b> · нержавеющая сталь · 7&nbsp;мм</small><small class="cc__swn"><b>Стартовый</b> · ХХ</small>') + '</div></article>';
  };
  var cta = function () {
    return '<aside class="csl__cta"><div><span class="dc__n">Для&nbsp;дилеров и&nbsp;строительных компаний</span><h2>Пришлём прайс и&nbsp;актуальные остатки</h2>' +
      '<p>Посчитаем доску, завершение и&nbsp;кляймеры под&nbsp;объект вашего клиента.</p></div>' +
      '<div class="csl__cta-b"><a class="btn btn--light" href="#form" data-form="dealer">Запросить прайс' + ARR + '</a><a class="csl__lnk" href="#form" data-form="calc">Посчитать объект</a></div></aside>';
  };
  var grid = $('[data-grid]');
  grid.innerHTML = ORDER.map(function (id, k) { return card(id, k, 4); }).join('');
  var ctaBox = $('[data-cta]'); if (ctaBox) ctaBox.innerHTML = cta();

  // ── переключение цвета: фото и подпись (карточки списка и страница позиции)
  var drawSide;
  var pick = function (b) {
    var box = b.closest('[data-id]'), id = box.dataset.id, c = b.dataset.c;
    var own = function (s) { return [].filter.call(box.querySelectorAll(s), function (x) { return x.closest('[data-id]') === box; }); };
    var img = own('[data-shot]')[0];
    own('.dc__sw button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    own('.cc__swn').forEach(function (n) { n.innerHTML = swName(id, c); });
    own('.cc__clr').forEach(function (n) { n.innerHTML = clr(id, c); });
    if (img) { var f = src(id, c); img.srcset = '../v7/img/cat/w800/' + f + ' 800w, ../v7/img/cat/w1600/' + f + ' 1600w'; img.src = '../v7/img/cat/w1600/' + f; img.alt = P[id].title + ' ' + COL[c].n; }
    var a = box.querySelector('.cc__a'); if (a) a.href = '#/p/' + id + '/' + c;
    if (box.id === 'case') { history.replaceState('', '', '#/p/' + id + '/' + c); drawSide(id, c); }
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-id] .dc__sw button'); if (b) pick(b); });
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('.cc--pr .dc__sw button'); if (b && !b.classList.contains('is-on')) pick(b); });

  // ── комплектация: какие цвета завершающей подходят к каждой позиции террасной
  var kit = $('[data-kit]');
  if (kit) kit.innerHTML = PAIRS.map(function (pr) {
    return '<div class="kit__row"><a class="kit__t kit__t--main" href="#/p/terrace/' + pr[0] + '"><span class="kit__ph">' + shot('terrace', pr[0], '240px', 'loading="lazy"') + '</span>' +
      '<span class="kit__tx"><small>Террасная доска</small><b>' + COL[pr[0]].n + '&nbsp;/ ' + COL[pr[1]].n + '</b></span></a><span class="kit__eq" aria-hidden="true">+</span>' +
      pr.map(function (c) { return '<a class="kit__t" href="#/p/finish/' + c + '"><span class="kit__ph">' + shot('finish', c, '200px', 'loading="lazy"') + '</span><span class="kit__tx"><small>Завершающая</small><b>' + COL[c].n + '</b></span></a>'; }).join('') + '</div>';
  }).join('');

  // ── страница позиции: #/p/terrace, #/p/terrace/graphite (старые ссылки #/p/terrace-walnut тоже открываются)
  var view = $('#case'), listEls = document.querySelectorAll('[data-listview]');
  var row = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
  var faq = function (qs) {
    return '<div class="faq__list">' + qs.map(function (q) { return '<details class="faq__i"><summary>' + q[0] + '<span class="pk__go">' + ARR + '</span></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>';
  };
  var tabs = function (id) {
    var mount = '<dl class="ptab">' + row('Акклиматизация', '48 часов перед монтажом') + row('Шаг лаг', 'до&nbsp;350 мм для&nbsp;частных, до&nbsp;300 мм для&nbsp;коммерческих объектов') +
      row('Крепление', 'Стартовые и&nbsp;рядовые кляймеры') + row('Торцевые соединения', 'Двойные лаги') + '</dl><p><a class="csl__lnk" href="docs.html">Руководство по&nbsp;монтажу</a></p>';
    if (id === 'clip') return {
      'О крепеже': '<p>' + P.clip.lead + '</p><p>Количество считаем вместе с&nbsp;доской под&nbsp;площадь настила.</p>',
      'Характеристики': '<dl class="ptab">' + row('Рядовой кляймер', 'Нержавеющая сталь · 7&nbsp;мм') + row('Стартовый кляймер', 'ХХ') + row('Расход на&nbsp;м²', 'ХХ') + row('Упаковка', 'ХХ') + '</dl>',
      'Монтаж': mount
    };
    return {
      'О доске': '<p>Доска второго поколения с&nbsp;защитной оболочкой Co&#8209;Extrusion. Подходит для&nbsp;террас, крылец, зон у&nbsp;бассейна и&nbsp;садовых дорожек.</p><p>' + P[id].lead + '</p>',
      'Профиль': '<dl class="ptab">' + row('Сечение', '22 × 142 мм') + row('Длина', P[id].len) + row('Профиль', id === 'terrace' ? 'Пустотелый, двусторонний' : 'Пустотелый, со&nbsp;скруглённым краем') +
        row('Технология', 'Co&#8209;Extrusion') + row('Вес погонного метра', id === 'terrace' ? '2,3&nbsp;кг/пог.&nbsp;м' : '2,7&nbsp;кг/пог.&nbsp;м') + row('Гарантия', 'До&nbsp;15&nbsp;лет')   /* 15.12: данные клиента из чата */ + '</dl>',
      'Монтаж': mount,
      'Вопросы': faq([
        id === 'terrace' ? ['Можно ли укладывать доску любой стороной?', 'Да. Доска двусторонняя: у&nbsp;позиции Графит&nbsp;/ Шоколад одна сторона графитовая, другая шоколадная, у&nbsp;Пепел&nbsp;/ Орех&nbsp;— так&nbsp;же. Лицевую сторону выбирают при&nbsp;укладке.']
          : ['Какую завершающую доску взять к&nbsp;террасной?', 'В&nbsp;тон лицевой стороны. К&nbsp;позиции Графит&nbsp;/ Шоколад подходит завершающая Графит или Шоколад, к&nbsp;Пепел&nbsp;/ Орех&nbsp;— Пепел или Орех.'],
        ['Как ухаживать за&nbsp;доской?', 'Достаточно мыть водой с&nbsp;мягким средством. Масло и&nbsp;покраска не&nbsp;нужны.'],
        ['Какая минимальная партия для&nbsp;дилера?', 'ХХ']])
    };
  };
  // блок «Для дилера»
  drawSide = function (id, c) {
    var el = $('[data-side]', view); if (!el) return;
    el.innerHTML = row('Позиция', c ? P[id].title + ' ' + clr(id, c) : P.clip.spec[0]) + row('Наличие', 'Уточняем перед заказом') +
      row('Цена', 'Для&nbsp;дилеров&nbsp;— по&nbsp;запросу') + (c ? row('Образцы', 'Пришлём набор цветов') : '');
  };
  var drawItem = function (id, c) {
    var p = P[id], tb = tabs(id), keys = Object.keys(tb);
    c = c && p.colors.indexOf(c) > -1 ? c : p.colors[0];
    view.dataset.id = id;
    view.innerHTML =
      '<a class="cv2__back" href="#"><span class="pk__go"><svg style="transform:scaleX(-1)"><use href="#arr"/></svg></span>Весь каталог</a>' +
      '<div class="cv2__head"><h1 class="h2r">' + p.h1[0] + '<br><span>' + p.h1[1] + '</span></h1>' +
      '<div class="cv2__pills">' + p.spec.map(function (x) { return '<span class="cv2__pill">' + x + '</span>'; }).join('') + '</div></div>' +
      '<div class="cv2__about cv2__about--pr"><div class="cv2__shot"><span class="cc__ph cc__ph--st">' + shot(id, c, '(max-width: 899px) 100vw, 50vw', 'fetchpriority="high"') + '</span></div>' +
      '<div class="cv2__txt"><span class="pk__n">' + p.tag + '</span><h2>' + ttl(id, c) + '</h2>' +
      (c ? '<div class="cv2__sw">' + swBtns(id, c) + '<small class="cc__swn">' + swName(id, c) + '</small></div>' : '') +
      '<div class="seg seg--auto cv2__tabs" role="tablist">' + keys.map(function (k, i) { return '<button type="button" role="tab"' + (i ? '' : ' class="is-on"') + ' data-tab="' + i + '">' + k + '</button>'; }).join('') + '</div>' +
      keys.map(function (k, i) { return '<div class="cv2__panel" data-pane="' + i + '"' + (i ? ' hidden' : '') + '>' + tb[k] + '</div>'; }).join('') +
      '<div class="cv2__btns"><a class="btn btn--dark" href="#form" data-form="dealer">Запросить прайс' + ARR + '</a><a class="csl__lnk" href="#form" data-form="samples">Получить образцы</a></div></div></div>' +
      '<div class="cv2__about"><dl class="ptab" data-side></dl>' +
      '<dl class="ptab">' + row('Тип', p.title) + (c ? row('Цвета', p.colors.map(function (x) { return COL[x].n; }).join(', ')) + row('Сечение', '22 × 142 мм') + row('Длина', p.len) + row('Технология', 'Co&#8209;Extrusion') : row('Состав', p.spec[0])) + '</dl></div>' +
      (CASE[id] ? '<div class="cv2__more"><h2 class="h2r">НА&nbsp;ОБЪЕКТАХ<br><span>ПАРТНЁРОВ</span></h2><div class="csl__grid">' + p.colors.map(function (x) {
        return '<figure class="cc cc--obj" style="--s:3"><span class="cc__ph"><img src="../v7/img/cases/w800/' + CASE[id][x] + '.jpg" loading="lazy" decoding="async" alt="' + p.title + ' ' + COL[x].n + ' на объекте"></span>' +
          '<figcaption class="cc__b"><small class="cc__c"><i class="sw" style="background-image:url(../v7/img/sw-' + x + '.png)"></i>' + COL[x].n + '</small></figcaption></figure>';
      }).join('') + '</div></div>' : '') +
      '<div class="cv2__more"><h2 class="h2r">В&nbsp;КОМПЛЕКТ<br><span>К&nbsp;ЭТОЙ ПОЗИЦИИ</span></h2><div class="csl__grid">' +
      ORDER.filter(function (x) { return x !== id; }).map(function (x, k) { return card(x, k, 6); }).join('') + '</div></div>' + cta();
    drawSide(id, c);
  };
  view.addEventListener('click', function (e) {
    if (e.target.closest('.cv2__back')) { e.preventDefault(); history.pushState('', '', location.pathname + location.search); route(); return; }
    var b = e.target.closest('[data-tab]'); if (!b) return;
    view.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    view.querySelectorAll('[data-pane]').forEach(function (x) { x.hidden = x.dataset.pane !== b.dataset.tab; });
  });
  var cur = null;
  var route = function () {
    var m = location.hash.match(/^#\/p\/(terrace|finish|clip)(?:[-\/]([a-z]+))?/), id = m && m[1];
    listEls.forEach(function (x) { x.hidden = !!id; }); view.hidden = !id;
    if (id) { var key = id + '/' + (m[2] || ''); if (cur !== key) { drawItem(id, m[2]); window.scrollTo(0, 0); } cur = key; document.title = 'GRÜNDECK · ' + P[id].title; }
    else { document.title = 'GRÜNDECK · Каталог для дилеров'; if (cur) { cur = null; window.scrollTo(0, 0); } }
  };
  addEventListener('hashchange', route);
  route();
})();
