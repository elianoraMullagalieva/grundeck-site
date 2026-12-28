// GRÜNDECK 9.0 · шторка «4 типа компаний» и варианты ползунка (?sl=b — линейка, ?sl=c — капсула)
(function () {
  var root = document.documentElement, sl = (location.search.match(/[?&]sl=([bc])/) || [])[1]; if (sl) root.classList.add('sl-' + sl);
  var ty = document.querySelector('.ty'); if (!ty) return;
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
  var open = function (c) {
    var cat = c.dataset.cat, im = c.querySelector('.pk__img, .po__eve'), ln = c.querySelector('.ln'), t = CTA[cat], ps = list(cat); last = c;
    el = document.createElement('div'); el.className = 'sh9'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', c.querySelector('h3').textContent);
    el.innerHTML = '<div class="sh9__bg"></div><div class="sh9__p"><div class="sh9__ph">' + (im ? '<img src="' + im.getAttribute('src') + '" alt="">' : ln.outerHTML) + '</div><button class="sh9__x" type="button" aria-label="Закрыть"></button><h3>' + c.querySelector('h3').innerHTML.replace('<br>', ' ') + '</h3><p class="sh9__t">' + c.querySelector('p').innerHTML + '</p>' +
      (ps ? '<div class="sh9__l">' + ps + '</div>' : '') + '<a class="btn btn--dark" href="#form" data-form="' + t[1] + '" data-who="' + t[2] + '">' + t[0] + arr + '</a></div>';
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
  ty.addEventListener('click', function (e) { var c = e.target.closest('[data-cat]'); if (!c) return; e.preventDefault(); e.stopPropagation(); open(c); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.pd.is-on')) close(); });
})();
