// 10.12 ночь · ВЕРСИЯ 3 · тест направления «как первый экран и 3D»: один герой на блок, капс-подписи, тонкие линии, HUD.
// Д8 «Доставка» — живой маршрут: тянешь точку от Казани, крупно меняются километры, срок и порог.
// Д9 «Займите свой город» — карта: Казань в центре, тонкие линии к городам, по клику — тихая плашка-HUD.
// Расстояния — по прямой от Казани (посчитаны по координатам). Статусы городов — ЗАГЛУШКА: списка партнёров от клиента нет, все «свободно».
// Пороги и сроки — как на первом экране: Казань от 150 000 ₽ за 1 день, Россия от 300 000 ₽ за 3 дня. ?d3=0 — прежние блоки.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('ver3') || !/[?&]d3=test/.test(location.search)) return; // 10.12: тест направления — только по ?d3=test (её разбор: мелкий капс не зашёл)

  // город, x/y на карте (%), км от Казани по прямой, подпись на карте (0 — только точка), подпись слева
  var CITIES = [
    ['Казань', 60.6, 30.5, 0, 1], ['Чебоксары', 55.2, 28.4, 120, 0], ['Йошкар-Ола', 57.1, 25.5, 120, 0], ['Ульяновск', 58.6, 39.2, 170, 0],
    ['Набережные Челны', 70.2, 30.8, 210, 0], ['Тольятти', 61.5, 44.0, 260, 0], ['Ижевск', 72.5, 24.2, 280, 1], ['Самара', 63.5, 45.8, 300, 1],
    ['Саранск', 49.2, 40.0, 310, 0], ['Нижний Новгород', 45.8, 27.3, 320, 1, 1], ['Пенза', 48.7, 45.8, 390, 0], ['Уфа', 80.5, 36.7, 450, 1, 1],
    ['Пермь', 81.3, 17.4, 500, 1, 1], ['Оренбург', 78.0, 54.2, 600, 1, 1], ['Москва', 27.2, 30.7, 720, 1, 1], ['Екатеринбург', 94.0, 24.3, 720, 1, 1],
    ['Воронеж', 31.8, 54.9, 800, 1], ['Ростов-на-Дону', 33.3, 81.1, 1150, 1], ['Санкт-Петербург', 6.0, 6.0, 1200, 1], ['Краснодар', 31.2, 94.0, 1390, 1]
  ];
  function terms(km) { return km === 0 ? { days: '1 день', min: '150 000 ₽' } : { days: '3 дня', min: '300 000 ₽' }; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  var ARROW = '<svg class="btn__arrow" aria-hidden="true"><use href="#i-arrow"/></svg>';
  var FINGER = '<span class="v3-tip__ic"><img src="assets/finger.svg" alt="" width="9" height="11"></span>';

  // счётчик как в прелоадере: цифры меняются мгновенно, кривая 50·(1 − cos)
  function counter(el) {
    var cur = 0, raf = 0;
    return function (to) {
      cancelAnimationFrame(raf);
      var from = cur, t0 = performance.now(), T = Math.min(900, 300 + Math.abs(to - from) * 0.6);
      (function step(t) {
        var p = Math.min(1, (t - t0) / T), v = Math.round((from + (to - from) * (1 - Math.cos(Math.PI * p)) / 2) / 10) * 10;
        el.textContent = fmt(v); cur = v;
        if (p < 1) raf = requestAnimationFrame(step); else { el.textContent = fmt(to); cur = to; }
      })(t0);
    };
  }

  /* ───────── Д8 · маршрут ───────── */
  (function () {
    var host = document.querySelector('[data-v3-route]');
    if (!host) return;
    var MAX = 1400;
    var stops = [];   // одинаковые расстояния — одна остановка («Москва · Екатеринбург»)
    CITIES.slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (c) {
      var s = stops[stops.length - 1];
      if (s && s.km === c[3]) s.names.push(c[0]); else stops.push({ km: c[3], names: [c[0]] });
    });
    var ANCH = { 0: 1, 300: 1, 500: 1, 720: 1, 1200: 1, 1390: 1 };
    var ticks = '';
    for (var k = 0; k <= MAX; k += 50) ticks += '<i class="' + (k % 500 === 0 ? 'is-big' : k % 100 === 0 ? 'is-mid' : '') + '" style="--k:' + (k / MAX) + '"></i>';
    host.innerHTML =
      '<div class="dr__top">' +
        '<div class="dr__big"><p class="dr__cap" data-dr-city>Казань</p><p class="dr__num"><span data-dr-km>0</span><small>км</small></p></div>' +
        '<dl class="v3-hud dr__hud">' +
          '<div><dt>Откуда</dt><dd>Склад · Казань</dd></div>' +
          '<div><dt>Срок</dt><dd data-dr-days>1 день</dd></div>' +
          '<div><dt>Бесплатно</dt><dd>от <span data-dr-min>150 000 ₽</span></dd></div>' +
          '<div><dt>Ниже порога</dt><dd><a href="#calc">Посчитать' + ARROW + '</a></dd></div>' +
        '</dl>' +
      '</div>' +
      '<div class="dr__track" data-dr-track>' +
        '<div class="dr__ticks" aria-hidden="true">' + ticks + '</div>' +
        '<div class="dr__line" aria-hidden="true"><b data-dr-fill></b></div>' +
        stops.map(function (s, i) {
          return '<button type="button" class="dr__stop' + (ANCH[s.km] ? ' is-anchor' : '') + '" style="--k:' + (s.km / MAX) + '" data-i="' + i + '" aria-label="' + s.names.join(', ') + ', ' + s.km + ' км"><i></i><span>' + s.names[0] + '</span></button>';
        }).join('') +
        '<div class="dr__knob" data-dr-knob role="slider" tabindex="0" aria-label="Расстояние от Казани" aria-valuemin="0" aria-valuemax="' + MAX + '"><i></i></div>' +
      '</div>' +
      '<p class="v3-tip dr__tip">' + FINGER + '<span>Потяните точку или&nbsp;нажмите на&nbsp;город</span></p>';
    document.body.classList.add('dr-on');

    var track = host.querySelector('[data-dr-track]'), knob = host.querySelector('[data-dr-knob]'), fill = host.querySelector('[data-dr-fill]');
    var elCity = host.querySelector('[data-dr-city]'), elDays = host.querySelector('[data-dr-days]'), elMin = host.querySelector('[data-dr-min]');
    var btns = [].slice.call(host.querySelectorAll('.dr__stop'));
    var count = counter(host.querySelector('[data-dr-km]'));
    var cur = -1;
    function nearest(km) { var b = 0; stops.forEach(function (s, i) { if (Math.abs(s.km - km) < Math.abs(stops[b].km - km)) b = i; }); return b; }
    function place(km) { var k = Math.max(0, Math.min(1, km / MAX)); knob.style.setProperty('--k', k); fill.style.width = (k * 100) + '%'; knob.setAttribute('aria-valuenow', Math.round(km)); }
    function pick(i, anim) {
      var s = stops[i];
      if (anim !== false) place(s.km);
      if (i === cur) return; cur = i;
      var t = terms(s.km);
      elCity.textContent = s.names.join(' · ');
      elDays.textContent = t.days; elMin.textContent = t.min;
      count(s.km);
      btns.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
      host.classList.toggle('is-home', s.km === 0);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { host.classList.add('is-touched'); pick(+b.dataset.i); }); });
    var drag = false;
    function kmAt(x) { var r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)) * MAX; }
    knob.addEventListener('pointerdown', function (e) { drag = true; host.classList.add('is-drag', 'is-touched'); try { knob.setPointerCapture(e.pointerId); } catch (_) {} });
    knob.addEventListener('pointermove', function (e) { if (!drag) return; var km = kmAt(e.clientX); place(km); pick(nearest(km), false); });
    function up() { if (!drag) return; drag = false; host.classList.remove('is-drag'); place(stops[cur].km); }
    knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
    track.addEventListener('pointerdown', function (e) { if (e.target.closest('.dr__stop, .dr__knob')) return; host.classList.add('is-touched'); pick(nearest(kmAt(e.clientX))); });
    knob.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { pick(Math.min(stops.length - 1, cur + 1)); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { pick(Math.max(0, cur - 1)); e.preventDefault(); }
    });
    pick(0);
    // при первом появлении на экране точка сама «едет» до Москвы — видно, что это можно трогать
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      setTimeout(function () { if (!host.classList.contains('is-touched')) pick(nearest(720)); }, 500);
    }, { threshold: 0.5 });
    io.observe(host);
  })();

  /* ───────── Д9 · карта ───────── */
  (function () {
    var host = document.querySelector('[data-v3-map]');
    if (!host) return;
    var K = CITIES[0];
    var lines = CITIES.slice(1).map(function (c, i) {
      return '<line x1="' + K[1] + '" y1="' + K[2] + '" x2="' + c[1] + '" y2="' + c[2] + '" style="--d:' + (i * 40) + 'ms"/>';
    }).join('');
    var pts = CITIES.map(function (c, i) {
      return '<button type="button" class="mp__pt' + (i === 0 ? ' is-home' : '') + (c[4] ? ' has-lbl' : '') + (c[5] ? ' lbl-left' : '') + '" style="--x:' + c[1] + '%;--y:' + c[2] + '%" data-i="' + i + '"><i></i><span>' + c[0] + '</span></button>';
    }).join('');
    host.innerHTML =
      '<div class="mp__aside">' +
        '<p class="mp__legend"><span><i></i>Свободно</span><span><i class="is-busy"></i>Есть партнёр</span></p>' +
        '<dl class="v3-hud mp__stats">' +
          '<div><dt>Городов на&nbsp;карте</dt><dd>' + CITIES.length + '</dd></div>' +
          '<div><dt>С&nbsp;партнёрами</dt><dd>ХХ</dd></div>' +
          '<div><dt>Свободно</dt><dd>ХХ</dd></div>' +
        '</dl>' +
        '<p class="mp__note">Статусы&nbsp;— на&nbsp;ХХ. Нет вашего города? Оставьте заявку&nbsp;— добавим.</p>' +
        '<p class="v3-tip mp__tip">' + FINGER + '<span>Нажмите на&nbsp;город</span></p>' +
      '</div>' +
      '<div class="mp__map">' +
        '<div class="mp__stage">' +
          '<svg class="mp__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' +
          '<span class="mp__rings" style="--x:' + K[1] + '%;--y:' + K[2] + '%" aria-hidden="true"><i></i><i></i><i></i></span>' +
          pts +
        '</div>' +
        '<div class="mp__card" data-mp-card aria-live="polite"></div>' +   // вне холста: на ПК — в углу карты, на телефоне — под картой
      '</div>';
    document.body.classList.add('mp-on');

    var stage = host.querySelector('.mp__stage'), card = host.querySelector('[data-mp-card]');
    var btns = [].slice.call(host.querySelectorAll('.mp__pt')), lns = [].slice.call(host.querySelectorAll('.mp__lines line')), cur = -1;
    function show(i) {
      var c = CITIES[i], t = terms(c[3]);
      cur = i;
      btns.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
      lns.forEach(function (l, j) { l.classList.toggle('is-on', j + 1 === i); });   // линия от Казани до выбранного города
      card.innerHTML =
        '<p class="mp__ccap">' + (i === 0 ? 'Склад GRÜNDECK' : 'Город') + '</p>' +
        '<p class="mp__city">' + c[0] + '</p>' +
        '<dl class="v3-hud">' +
          '<div><dt>Статус</dt><dd><i class="mp__dot"></i>Свободно</dd></div>' +
          '<div><dt>От&nbsp;Казани</dt><dd>' + (c[3] ? '≈ ' + fmt(c[3]) + ' км' : 'склад здесь') + '</dd></div>' +
          '<div><dt>Доставка</dt><dd>' + t.days + '</dd></div>' +
          '<div><dt>Бесплатно</dt><dd>от ' + t.min + '</dd></div>' +
        '</dl>' +
        '<a class="btn btn--ink mp__btn" href="#dealer">Занять город' + ARROW + '</a>';
      card.style.setProperty('--x', c[1] + '%'); card.style.setProperty('--y', c[2] + '%');
      card.classList.toggle('is-left', c[1] > 52);
      card.classList.toggle('is-up', c[2] > 55);
      card.classList.add('is-on');
    }
    btns.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); host.classList.add('is-touched'); show(+b.dataset.i); }); });
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      host.classList.add('is-in');
      setTimeout(function () { if (cur < 0) show(14); }, 900);   // Москва — чтобы плашку было видно сразу
    }, { threshold: 0.35 });
    io.observe(host);
  })();
})();
