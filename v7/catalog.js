// 12.12: каталог v7 — список с фильтром по типу и цвету, карточка товара по ссылке #/p/terrace-walnut (вкладки О доске · Профиль · Монтаж · Вопросы).
// Тексты — из «GRÜNDECK — текстовый прототип v1.md»; неподтверждённое — ХХ. Компоненты — из v7.css (.cc, .cv2, .ptab, .faq, .seg, .csl__cta).
// Фото — реальные объекты из кейсов в нужном цвете (img/cases/…); у кляймеров фото нет — ХХ.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ARR = '<svg><use href="#arr"/></svg>';
  var COL = {
    walnut: { n: 'Орех', d: 'Тёплый ореховый оттенок с&nbsp;выраженной древесной фактурой.' },
    chocolate: { n: 'Шоколад', d: 'Глубокий тёмно-коричневый, смотрится дорого на&nbsp;светлом фасаде.' },
    graphite: { n: 'Графит', d: 'Тёмно-серый, для&nbsp;современной архитектуры.' },
    ash: { n: 'Пепел', d: 'Светло-серый, близкий к&nbsp;состаренному дереву.' }
  };
  var TYPE = { terrace: 'Террасная доска', finish: 'Завершающая доска', clip: 'Крепёж' };
  // фото: настил крупно — для террасной, ступени и края — для завершающей
  var PH = { terrace: { walnut: '79fc5f77', chocolate: '6c251aa8', graphite: 'a5a069d9', ash: '05619dd7' },
             finish: { walnut: 'f347244f', chocolate: 'b9db6f40', graphite: 'a5a069d9', ash: '17ca6861' } };
  var P = [];
  ['terrace', 'finish'].forEach(function (t) {
    Object.keys(COL).forEach(function (c) {
      P.push({ id: t + '-' + c, type: t, color: c, ph: PH[t][c], title: TYPE[t] + ' ' + COL[c].n,
        spec: t === 'terrace' ? 'Co&#8209;Extrusion · 22 × 142 мм · 3 и&nbsp;4 м' : 'Co&#8209;Extrusion · 22 × 142 × 4000 мм',
        len: t === 'terrace' ? '3&nbsp;000 и&nbsp;4&nbsp;000 мм' : '4&nbsp;000 мм' });
    });
  });
  P.push({ id: 'clip-start', type: 'clip', title: 'Стартовый кляймер', spec: 'Крепление первой доски к&nbsp;лаге' });
  P.push({ id: 'clip-row', type: 'clip', title: 'Рядовой кляймер', spec: 'Скрытое крепление досок между собой' });
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; });

  var sw = function (c) { return '<i class="sw" style="background-image:url(img/sw-' + c + '.png)"></i>'; };
  var pic = function (h, sz, extra) { return 'src="img/cases/w1600/' + h + '.jpg" srcset="img/cases/w800/' + h + '.jpg 800w, img/cases/w1600/' + h + '.jpg 1600w" sizes="' + sz + '" decoding="async" ' + (extra || ''); };
  var phBox = function (p, sz, extra) { return p.ph ? '<img ' + pic(p.ph, sz, extra) + ' alt="' + p.title + ' на&nbsp;реальном объекте">' : '<em class="cc__none">Фото ХХ</em>'; };

  // ── список
  var grid = $('[data-grid]'), ft = $('[data-ftype]'), fc = $('[data-fcolor]'), sel = { t: '', c: '' };
  var card = function (p, k, span) {
    return '<a class="cc" href="#/p/' + p.id + '" style="--s:' + span + ';animation-delay:' + (k * 50) + 'ms">' +
      '<span class="cc__ph">' + phBox(p, '(max-width: 899px) 100vw, 25vw', k < 4 ? '' : 'loading="lazy"') + '</span>' +
      '<span class="cc__b"><span class="cc__top"><span class="pk__n">' + TYPE[p.type] + '</span><span class="pk__go">' + ARR + '</span></span>' +
      '<b>' + (p.color ? COL[p.color].n : p.title) + '</b><small>' + p.spec + '</small>' + (p.color ? '<small class="cc__c">' + sw(p.color) + 'Цена для&nbsp;дилеров&nbsp;— по&nbsp;запросу</small>' : '<small class="cc__c">Цена по&nbsp;запросу</small>') + '</span></a>';
  };
  var cta = function (span) {
    return '<aside class="csl__cta' + (span < 12 ? ' csl__cta--col' : '') + '" style="--s:' + span + '"><div><span class="dc__n">Подбор комплекта</span><h2>Посчитаем доску и&nbsp;крепёж под&nbsp;объект</h2><p>Пришлите площадь или план&nbsp;— посчитаем доску, завершающие элементы и&nbsp;кляймеры.</p></div>' +
      '<div class="csl__cta-b"><a class="btn btn--light" href="#form" data-form="calc">Получить расчёт' + ARR + '</a></div></aside>';
  };
  var drawList = function () {
    var list = P.filter(function (p) { return (!sel.t || p.type === sel.t) && (!sel.c || p.color === sel.c); });
    var n = list.length, rest = 12 - (n % 4) * 3;
    grid.innerHTML = n ? list.map(function (p, k) { return card(p, k, 3); }).join('') + cta(rest < 6 ? 12 : rest) :
      '<p class="csl__empty">Таких позиций нет. <button type="button" class="csl__lnk" data-reset>Сбросить фильтр</button></p>';
  };
  var segs = function (box, items, key) {
    box.innerHTML = items.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '"' + (i ? '' : ' class="is-on"') + '>' + x[1] + '</button>'; }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      sel[key] = b.dataset.v; drawList();
    });
  };
  // 12.12: на телефоне — короткие подписи в одну строку, фильтр по цвету скрыт (товаров немного)
  segs(ft, [['', '<span class="t-d">Все позиции</span><span class="t-m">Все</span>'], ['terrace', '<span class="t-d">Террасная доска</span><span class="t-m">Террасная</span>'], ['finish', '<span class="t-d">Завершающая доска</span><span class="t-m">Завершающая</span>'], ['clip', 'Крепёж']], 't');
  segs(fc, [['', 'Все цвета']].concat(Object.keys(COL).map(function (c) { return [c, sw(c) + COL[c].n]; })), 'c');
  grid.addEventListener('click', function (e) {
    if (!e.target.closest('[data-reset]')) return;
    sel = { t: '', c: '' }; [ft, fc].forEach(function (b) { b.querySelectorAll('button').forEach(function (x, i) { x.classList.toggle('is-on', !i); }); }); drawList();
  });

  // ── карточка товара
  var view = $('#case'), listEl = $('#list');
  var row = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
  var tabs = function (p) {
    if (p.type === 'clip') return {
      'О крепеже': '<p>' + p.spec + '. Подбираем количество под&nbsp;площадь настила вместе с&nbsp;доской.</p>',
      'Монтаж': '<dl class="ptab">' + row('Шаг лаг', 'до&nbsp;350 мм для&nbsp;частных, до&nbsp;300 мм для&nbsp;коммерческих объектов') + row('Расход на&nbsp;м²', 'ХХ') + row('Материал', 'ХХ') + '</dl>'
    };
    return {
      'О доске': '<p>Доска второго поколения с&nbsp;защитной оболочкой Co&#8209;Extrusion. Подходит для&nbsp;террас, крылец, зон у&nbsp;бассейна и&nbsp;садовых дорожек.</p><p>' + COL[p.color].d + '</p>',
      'Профиль': '<dl class="ptab">' + row('Размер', '22 × 142 мм') + row('Длина', p.len) + row('Профиль', 'Двухцветный пустотелый') + row('Технология', 'Co&#8209;Extrusion') + row('Вес погонного метра', 'ХХ') + row('Гарантия', 'ХХ') + '</dl>',
      'Монтаж': '<dl class="ptab">' + row('Акклиматизация', '48 часов перед монтажом') + row('Шаг лаг', 'до&nbsp;350 мм для&nbsp;частных, до&nbsp;300 мм для&nbsp;коммерческих объектов') + row('Крепление', 'Стартовые и&nbsp;рядовые кляймеры') + row('Торцевые соединения', 'Двойные лаги') + '</dl><p><a class="csl__lnk" href="docs.html">Руководство по&nbsp;монтажу</a></p>',
      'Вопросы': '<div class="faq__list">' +
        [['Можно ли укладывать доску любой стороной?', 'ХХ&nbsp;— чем отличаются стороны профиля, уточняем.'], ['Как ухаживать за&nbsp;доской?', 'Достаточно мыть водой с&nbsp;мягким средством. Масло и&nbsp;покраска не&nbsp;нужны.'], ['Какая минимальная партия для&nbsp;дилера?', 'ХХ']]
          .map(function (q) { return '<details class="faq__i"><summary>' + q[0] + '<span class="pk__go">' + ARR + '</span></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>'
    };
  };
  var drawItem = function (p) {
    var tb = tabs(p), keys = Object.keys(tb);
    var sib = P.filter(function (x) { return x.type === p.type && x.id !== p.id; });
    view.innerHTML =
      '<a class="cv2__back" href="#"><span class="pk__go"><svg style="transform:scaleX(-1)"><use href="#arr"/></svg></span>Весь каталог</a>' +
      '<div class="cv2__head"><h1 class="h2r">' + TYPE[p.type].toUpperCase().replace(' ', '&nbsp;') + '<br><span>' + (p.color ? COL[p.color].n : p.title).toUpperCase() + '</span></h1>' +
      '<div class="cv2__pills">' + (p.color ? '<span class="cv2__pill">' + sw(p.color) + COL[p.color].n + '</span><span class="cv2__pill">22 × 142 мм</span><span class="cv2__pill">' + p.len + '</span>' : '<span class="cv2__pill">' + p.spec + '</span>') + '</div></div>' +
      (p.ph ? '<div class="cv2__hero"><img ' + pic(p.ph, '100vw', 'fetchpriority="high"') + ' alt="' + p.title + ' на&nbsp;реальном объекте"><span class="cv2__n">Реальный объект партнёра</span></div>' : '') +
      '<div class="cv2__about"><div class="cv2__txt"><span class="pk__n">' + TYPE[p.type] + '</span><h2>' + p.title + '</h2>' +
      '<div class="seg seg--auto cv2__tabs" role="tablist">' + keys.map(function (k, i) { return '<button type="button" role="tab"' + (i ? '' : ' class="is-on"') + ' data-tab="' + i + '">' + k + '</button>'; }).join('') + '</div>' +
      keys.map(function (k, i) { return '<div class="cv2__panel" data-pane="' + i + '"' + (i ? ' hidden' : '') + '>' + tb[k] + '</div>'; }).join('') +
      '<div class="cv2__btns"><a class="btn btn--dark" href="#form" data-form="dealer">Запросить условия' + ARR + '</a><a class="csl__lnk" href="#form" data-form="samples">Получить образцы</a></div></div>' +
      '<dl class="ptab">' + row('Тип', TYPE[p.type]) + (p.color ? row('Цвет', sw(p.color) + COL[p.color].n) + row('Размер', '22 × 142 мм') + row('Длина', p.len) + row('Технология', 'Co&#8209;Extrusion') : row('Назначение', p.spec)) + row('Цена', 'Для&nbsp;дилеров&nbsp;— по&nbsp;запросу') + row('Отгрузка', 'Со&nbsp;склада в&nbsp;Казани') + '</dl></div>' +
      '<div class="cv2__more"><h2 class="h2r">' + (p.color ? 'ДРУГИЕ ЦВЕТА' : 'ЕЩЁ КРЕПЁЖ') + '</h2><div class="csl__grid">' + sib.map(function (x, k) { return card(x, k, sib.length === 1 ? 6 : 4); }).join('') + '</div></div>' +
      cta(12);
  };
  view.addEventListener('click', function (e) {
    if (e.target.closest('.cv2__back')) { e.preventDefault(); history.pushState('', '', location.pathname + location.search); route(); return; }
    var b = e.target.closest('[data-tab]'); if (!b) return;
    view.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    view.querySelectorAll('[data-pane]').forEach(function (x) { x.hidden = x.dataset.pane !== b.dataset.tab; });
  });
  var cur = null;
  var route = function () {
    var m = location.hash.match(/^#\/p\/([\w-]+)/), p = m && byId[m[1]];
    listEl.hidden = !!p; view.hidden = !p;
    if (p) { drawItem(p); cur = p; document.title = 'GRÜNDECK · ' + p.title; window.scrollTo(0, 0); }
    else { document.title = 'GRÜNDECK · Каталог'; if (cur) { cur = null; window.scrollTo(0, 0); } }
  };
  addEventListener('hashchange', route);
  drawList(); route();
})();
