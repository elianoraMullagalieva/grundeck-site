// 11.12: страница кейсов v7 — список с фильтром по цвету и страница кейса по ссылке #/case-04 (как на старой странице КП).
// Данные — window.GD_CASES (cases-data.js). Компоненты и стили — из v7.css (.cc, .cv2, .ptab, .plb).
(function () {
  var D = window.GD_CASES; if (!D) return;
  var C = D.CASES, COPY = D.COPY, SW = D.SW;
  var ALL = /[?&]all=1/.test(location.search);
  var VIS = ALL ? C : C.filter(function (c) { return D.HIDE.indexOf(c.n) < 0; });
  var byN = {}; C.forEach(function (c) { byN[c.n] = c; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ARR = '<svg><use href="#arr"/></svg>';
  // неразрывный пробел после коротких слов — без висячих предлогов
  var nb = function (s) { return String(s).replace(/(^|[\s(«])([а-яёА-ЯЁ]{1,2}|—)\s/g, function (m, a, b) { return a + b + ' '; }); };
  var pic = function (h, sz, extra) { return 'src="../v7/img/cases/w1600/' + h + '.jpg" srcset="../v7/img/cases/w800/' + h + '.jpg 800w, ../v7/img/cases/w1600/' + h + '.jpg 1600w" sizes="' + sz + '" decoding="async" ' + (extra || ''); };
  var place = function (c) { return c.place === 'ХХ' ? '' : c.place; };
  var when = function (c) { return c.month === 'ХХ' ? '' : c.month + (c.year ? ' ' + c.year : ''); };
  var sw = function (x) { return '<i class="sw" style="background-image:url(' + SW[x] + ')"></i>'; };
  var colors = function (c) { return c.colors.map(function (x) { return sw(x) + x; }).join(' + '); };
  var photos = function (c) { return [c.hero].concat(c.gal.filter(function (h) { return h !== c.hero; })); };

  // ── список ──
  // раскладка: ряды 7/5 · 5/7 · 7/5 — крупный и мелкий кадр чередуются; при фильтре — ровная сетка по 3
  var LAYOUT = ALL ? [['07', 7], ['06', 5], ['04', 4], ['12', 4], ['10', 4], ['08', 4], ['01', 4], ['11', 4], ['03', 4], ['02', 4], ['05', 4]]
                   : [['07', 7], ['06', 5], ['04', 5], ['08', 7], ['01', 7], ['03', 5]];
  var grid = $('[data-grid]'), filt = $('[data-filter]');
  var card = function (c, span, k) {
    var meta = [place(c), c.area].filter(function (x) { return x && x !== 'ХХ'; }).join(' · ');
    return '<a class="cc" href="#/case-' + c.n + '" style="--s:' + span + '">' +
      '<span class="cc__ph"><img ' + pic(c.cover || c.hero, '(max-width: 899px) 100vw, ' + Math.round(span / 12 * 100) + 'vw', k < 2 ? 'fetchpriority="high"' : 'loading="lazy"') + ' alt="' + c.title + '"></span>' +
      '<span class="cc__b"><span class="cc__top"><span class="pk__n">Кейс ' + c.n + '</span><span class="pk__go">' + ARR + '</span></span>' +
      '<b>' + nb(COPY[c.n] ? COPY[c.n].v : c.title) + '</b><small>' + nb(meta) + '</small><small class="cc__c">' + colors(c) + '</small></span></a>';
  };
  var drawList = function (color) {
    var list = color ? VIS.filter(function (c) { return c.colors.indexOf(color) >= 0; }).map(function (c) { return [c.n, 4]; })
                     : LAYOUT.filter(function (x) { return VIS.indexOf(byN[x[0]]) >= 0; });
    grid.innerHTML = list.map(function (x, k) { return card(byN[x[0]], x[1], k); }).join('') || '<p class="csl__empty">Кейсов в&nbsp;этом цвете пока нет&nbsp;— покажем образцы вживую.</p>';
  };
  if (filt) {
    var cnt = function (x) { return VIS.filter(function (c) { return c.colors.indexOf(x) >= 0; }).length; };
    filt.innerHTML = '<button type="button" class="is-on" data-c="">Все объекты <em>' + VIS.length + '</em></button>' +
      Object.keys(SW).map(function (x) { return '<button type="button" data-c="' + x + '">' + sw(x) + x + ' <em>' + cnt(x) + '</em></button>'; }).join('');
    filt.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filt.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      drawList(b.dataset.c);
    });
  }

  // ── страница кейса ──
  var view = $('#case'), list = $('#list'), cur = null;
  var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };
  var GT = { 1: [[12, 2]], 2: [[7, 2], [5, 2]], 3: [[7, 2], [5, 1], [5, 1]], 4: [[7, 2], [5, 1], [5, 1], [12, 2]], 5: [[7, 2], [5, 1], [5, 1], [6, 2], [6, 2]] };
  // карточка соседнего кейса; prev — стрелка назад слева
  var nbr = function (x, label, prev) {
    return '<a class="cv2__next' + (prev ? ' cv2__next--prev' : '') + '" href="#/case-' + x.n + '">' + (prev ? '<span class="pk__go"><svg style="transform:scaleX(-1)"><use href="#arr"/></svg></span>' : '') +
      '<span class="cv2__next-t"><span class="pk__n">' + label + '</span><b>' + nb(COPY[x.n] ? COPY[x.n].v : x.title) + '</b><small>' + place(x) + ' · ' + colors(x) + '</small></span><img ' + pic(x.cover || x.hero, '280px', 'loading="lazy"') + ' alt="">' + (prev ? '' : '<span class="pk__go">' + ARR + '</span>') + '</a>';
  };
  var drawCase = function (c) {
    cur = c;
    var cp = COPY[c.n] || {}, ph = photos(c), rest = ph.slice(1, 6), tpl = GT[rest.length] || GT[5];
    var i = VIS.indexOf(c), nx = VIS[(i + 1) % VIS.length] || VIS[0], pv = VIS[(i - 1 + VIS.length) % VIS.length];
    view.innerHTML =
      '<a class="cv2__back" href="#">' + '<span class="pk__go"><svg style="transform:scaleX(-1)"><use href="#arr"/></svg></span>Все кейсы</a>' +
      '<div class="cv2__head"><h1 class="h2r">' + nb(c.title.toUpperCase()) + '<br><span>' + nb(place(c).toUpperCase()) + '</span></h1>' +
      '<div class="cv2__pills">' + c.colors.map(function (x) { return '<span class="cv2__pill">' + sw(x) + x + '</span>'; }).join('') + (c.area ? '<span class="cv2__pill">' + c.area + '</span>' : '') + (when(c) ? '<span class="cv2__pill">' + when(c) + '</span>' : '') + '</div></div>' +
      '<button class="cv2__hero" type="button" data-i="0" aria-label="Открыть фото"><img ' + pic(c.hero, '100vw', 'fetchpriority="high"') + ' alt="' + c.title + '"><span class="cv2__n">Кейс ' + c.n + '</span></button>' +
      '<div class="cv2__about"><div class="cv2__txt"><span class="pk__n">О проекте</span><h2>' + nb(cp.h || c.title) + '</h2><p>' + nb(c.text || c.obj || '') + '</p>' +
      (cp.t ? '<div class="cv2__tags">' + cp.t.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' : '') +
      '<div class="cv2__btns"><a class="btn btn--dark" href="#form" data-form="calc">Рассчитать доску на объект' + ARR + '</a><a class="csl__lnk" href="#form" data-form="samples">Получить образцы</a></div></div>' +
      '<dl class="ptab">' + row('Объект', nb(c.obj || c.title)) + row('Цвет доски', colors(c)) + row(c.areaL ? 'Площадь обшивки' : 'Площадь настила', c.area) +
      row('Ступени', c.steps) + row('Где', c.place === 'ХХ' ? '' : c.place + (c.reg ? ', ' + c.reg : '')) + row('Сдан', when(c)) + '</dl></div>' +
      (rest.length ? '<div class="cv2__gal">' + rest.map(function (h, k) { return '<button type="button" data-i="' + (k + 1) + '" style="--c:' + tpl[k][0] + ';--r:' + tpl[k][1] + '"><img ' + pic(h, '(max-width: 899px) 100vw, ' + Math.round(tpl[k][0] / 12 * 100) + 'vw', 'loading="lazy"') + ' alt="' + c.title + ', фото ' + (k + 2) + '">' + (h === c.before ? '<span class="cv2__before">До</span>' : '') + '</button>'; }).join('') + '</div>' : '') +
      // 15.12 v8: внизу соседние кейсы — предыдущий и следующий (клиент: «чтобы назад вернуться»)
      (nx && nx !== c ? '<div class="cv2__pn">' + (pv && pv !== c && pv !== nx ? nbr(pv, 'Предыдущий кейс', true) : '') + nbr(nx, 'Следующий кейс') + '</div>' : '');
  };
  var route = function () {
    var m = location.hash.match(/case-(\d+)/), c = m && byN[m[1]];
    list.hidden = !!c; view.hidden = !c;
    if (c) { drawCase(c); document.title = 'GRÜNDECK · ' + c.title + (c.place !== 'ХХ' ? ' · ' + c.place : ''); window.scrollTo(0, 0); }
    else { document.title = 'GRÜNDECK · Кейсы партнёров'; if (cur) { cur = null; window.scrollTo(0, 0); } }
  };
  view.addEventListener('click', function (e) {
    if (e.target.closest('.cv2__back')) { e.preventDefault(); history.pushState('', '', location.pathname + location.search); route(); return; }
    var b = e.target.closest('[data-i]'); if (b) openLb(+b.dataset.i);
  });
  addEventListener('hashchange', route);

  // ── просмотр фото: смена кадра склейкой, стрелки, клавиши, свайп ──
  var lb = $('#plb'), li = lb && $('img', lb), cap = lb && $('.plb__cap', lb), k = 0, set = [];
  var show = function (n) { k = (n + set.length) % set.length; li.src = '../v7/img/cases/w1600/' + set[k] + '.jpg'; cap.textContent = cur.title + ' · ' + (k + 1) + ' из ' + set.length; };
  var openLb = function (n) {
    if (!lb || !cur) return; set = photos(cur); show(n);
    lb.hidden = false; document.documentElement.classList.add('ov-lock'); requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add('is-on'); }); });
  };
  var closeLb = function () { lb.classList.remove('is-on'); setTimeout(function () { lb.hidden = true; document.documentElement.classList.remove('ov-lock'); }, 650); };
  if (lb) {
    $('.lb__prev', lb).addEventListener('click', function () { show(k - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(k + 1); });
    lb.querySelector('[data-close]').addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
    var sx = 0; li.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    li.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(k + (d < 0 ? 1 : -1)); });
  }

  drawList(''); route();
})();
