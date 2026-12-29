// GRÜNDECK 9.0 · шторка «4 типа компаний» и варианты ползунка (?sl=b — линейка, ?sl=c — капсула)
(function () {
  var root = document.documentElement, sl = (location.search.match(/[?&]sl=([bc])/) || [])[1]; if (sl) root.classList.add('sl-' + sl);
  var ty = document.querySelector('.ty');
  // кто к какому типу относится — по описанию партнёра; поправить, когда клиент подтвердит
  var CAT = { shop: ['Кровля ЛИД', 'Квадратный метр', 'Двери Эстет'], build: ['Терраса №1', 'Сайдинг75'], design: ['БИАР'], region: null };
  var CTA = { shop: ['Стать магазином-партнёром', 'dealer', 'Магазин'], build: ['Получить условия', 'dealer', 'Стройка'], design: ['Получить образцы', 'samples', 'Дизайн'], region: ['Занять город', 'dealer', 'Другое'] };
  var el, last, arr = '<svg><use href="#arr"/></svg>';
  var list = function (cat) {
    var P = window.GD_PARTNERS || {}, out = '';
    Object.keys(P).forEach(function (city) { P[city].forEach(function (p, i) {
      if (CAT[cat] && CAT[cat].indexOf(p.n) < 0) return;
      out += '<button type="button" data-p="' + city + '|' + i + '"><i style="--c:' + (p.c || '#dcdcda') + '">' + (p.logo ? '<img src="../v8/img/partners/' + p.logo + '" alt="">' : p.n.slice(0, 1)) + '</i><span><b>' + p.n + '</b><small>' + p.k.replace(' террас', '') + ' · ' + city + '</small></span>' + arr + '</button>';
    }); });
    return out;
  };
  var close = function () { if (!el) return; var e = el; el = null; e.classList.remove('is-on', 'is-drag'); e.querySelector('.sh9__p').style.transform = ''; root.style.overflow = ''; setTimeout(function () { e.remove(); }, 520); if (last) last.focus({ preventScroll: true }); };
  var show = function (label, html) {
    el = document.createElement('div'); el.className = 'sh9'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label);
    el.innerHTML = '<div class="sh9__bg"></div><div class="sh9__p">' + html + '</div>';
    document.body.appendChild(el); root.style.overflow = 'hidden'; el.offsetWidth; el.classList.add('is-on');
    var e = el, p = e.querySelector('.sh9__p'), x = e.querySelector('.sh9__x'); x.focus({ preventScroll: true });
    e.addEventListener('click', function (v) {
      if (v.target.closest('.sh9__bg, .sh9__x')) return close();
      if (v.target.closest('[data-form]')) return close();
      var b = v.target.closest('[data-p]'); if (!b || !window.gdPartner) return;
      if (matchMedia('(max-width: 899px)').matches) return window.gdPartner(b);
      close(); document.getElementById('dealers').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { window.gdPartner(b); }, 700);
    });
    // смахнуть вниз
    var y0 = null, d = 0;
    p.addEventListener('touchstart', function (v) { y0 = p.scrollTop <= 0 ? v.touches[0].clientY : null; d = 0; }, { passive: true });
    p.addEventListener('touchmove', function (v) { if (y0 === null) return; d = v.touches[0].clientY - y0; if (d > 0) { v.preventDefault(); e.classList.add('is-drag'); p.style.transform = 'translateY(' + d + 'px)'; } }, { passive: false });
    p.addEventListener('touchend', function () { e.classList.remove('is-drag'); if (d > 90) close(); else p.style.transform = ''; y0 = null; });
  };
  var open = function (c) {
    var cat = c.dataset.cat, im = c.querySelector('.pk__img, .po__eve'), ln = c.querySelector('.ln'), t = CTA[cat], ps = list(cat); last = c;
    show(c.querySelector('h3').textContent, '<div class="sh9__ph">' + (im ? '<img src="' + im.getAttribute('src') + '" alt="">' : ln.outerHTML) + '</div><button class="sh9__x" type="button" aria-label="Закрыть"></button><h3>' + c.querySelector('h3').innerHTML.replace('<br>', ' ') + '</h3><p class="sh9__t">' + c.querySelector('p').innerHTML + '</p>' +
      (ps ? '<div class="sh9__l">' + ps + '</div>' : '') + '<a class="btn btn--dark" href="#form" data-form="' + t[1] + '" data-who="' + t[2] + '">' + t[0] + arr + '</a>');
  };
  // «Как считаем» — правила из калькулятора клиента (Grundeck_Partner)
  var how = document.querySelector('[data-c-how]'), row = function (a, b) { return '<div><span>' + a + '</span><b>' + b + '</b></div>'; };
  if (how) how.addEventListener('click', function () {
    last = how;
    show('Как считаем скидку и доставку', '<button class="sh9__x" type="button" aria-label="Закрыть"></button><h3>Как считаем</h3>' +
      '<div class="sh9__r"><h4>Скидка на&nbsp;весь заказ</h4>' + row('Стартовая', '28%') + row('Закупка от&nbsp;500&nbsp;000&nbsp;₽', '30%') + row('Закупка от&nbsp;1&nbsp;000&nbsp;000&nbsp;₽', '33%') + row('Закупка от&nbsp;1&nbsp;500&nbsp;000&nbsp;₽', '35%') +
      '<p>Порог сверяем по&nbsp;закупке с&nbsp;предыдущей скидкой. Заказ на&nbsp;700&nbsp;000&nbsp;₽ со&nbsp;скидкой 28% стоил&nbsp;бы 504&nbsp;000&nbsp;₽. Это больше 500&nbsp;000&nbsp;₽, поэтому скидка уже 30%, а&nbsp;закупка&nbsp;—&nbsp;490&nbsp;000&nbsp;₽.</p></div>' +
      '<div class="sh9__r"><h4>Бесплатная доставка</h4><div><span>Закупка от&nbsp;150&nbsp;000&nbsp;₽</span></div><p>Москва, Самара, Уфа, Пермь, Саратов, Волгоград, Екатеринбург, Нижний&nbsp;Новгород.</p><div><span>Закупка от&nbsp;300&nbsp;000&nbsp;₽</span></div><p>Санкт-Петербург и&nbsp;остальные города в&nbsp;радиусе 1&nbsp;000&nbsp;км от&nbsp;Казани по&nbsp;прямой.</p></div>' +
      '<div class="sh9__r"><h4>Ваша прибыль</h4><p>Розничная цена минус закупка и&nbsp;доставка. Если доставка платная, показываем прибыль до&nbsp;её&nbsp;вычета. Налоги и&nbsp;другие расходы не&nbsp;учитываем.</p></div>' +
      '<a class="btn btn--dark" href="#form" data-form="calc">Получить точный расчёт' + arr + '</a>');
  });
  if (ty) ty.addEventListener('click', function (e) { var c = e.target.closest('[data-cat]'); if (!c) return; e.preventDefault(); e.stopPropagation(); open(c); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.pd.is-on')) close(); });
})();
