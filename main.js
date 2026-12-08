// GRÜNDECK · главная: версии первого экрана, меню каталога, мобильное меню, мини-меню, счётчики.
// Адрес: ?v=video|design — версия первого экрана; ?head=b — шапка «Позвонить» + нижняя панель;
// ?nav=center — архив шапки; ?word=glass|solid — архив вариантов слова; ?ya=color — цветная плашка Яндекса; ?grid=1 — сетка.
(function () {
  var params = new URLSearchParams(location.search);
  var body = document.body;
  var hero = document.getElementById('hero');

  /* ── Версия первого экрана ── */
  var btns = hero.querySelectorAll('.mode__btn');
  var video = hero.querySelector('.hero__video');
  var KEY = 'grundeck-hero-mode';
  function setMode(mode, save) {
    if (mode !== 'video') mode = 'design';
    hero.setAttribute('data-mode', mode);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.set === mode)); });
    if (save) { try { localStorage.setItem(KEY, mode); } catch (e) {} }
    if (video && video.dataset.src) {
      if (mode === 'video') {
        if (!video.src) {
          video.src = video.dataset.src;
          video.addEventListener('playing', function () { hero.classList.add('has-video'); }, { once: true });
        }
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      } else { video.pause(); }
    }
  }
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  // 08.12 ночь: по умолчанию всегда фото; видео — переключателем «фото / видео» или ?v=video (выбор больше не запоминается между визитами)
  setMode(params.get('v') || 'design', false);
  btns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.set, false); }); });

  // Шапка: везде вариант 1 (логотип слева, пилюли по центру). ?nav=center — архив «логотип по центру, меню слева»
  if (params.get('nav') === 'center') { hero.classList.add('nav-center'); body.classList.add('nav-center'); }
  if (params.get('word') === 'glass') hero.classList.add('word-glass');
  if (params.get('word') === 'solid') hero.classList.add('word-solid');
  if (params.get('head') === 'b') body.setAttribute('data-head', 'b');
  if (params.get('ya') === 'color') body.classList.add('ya-color');
  if (params.get('ya') === 'old') body.classList.add('ya-old');   // архив: плашка со звёздами до 08.12 вечер
  if (params.get('hero') === 'old') body.classList.add('hero-old'); // архив первого экрана до 08.12 ночь (размеры по ширине экрана)
  if (params.get('blocks') === '3') body.classList.add('only3'); // короткая версия: первые 3 блока (первый экран, «О компании», «Тест»)
  if (params.get('s3d') === '2') body.classList.add('s3d-v2'); // Образцы 3D · версия 2: всё по центру (08.12 ночь). Версия 1 — по умолчанию
  if (params.get('samples') === 'old') body.classList.add('samples-old'); // архив: образцы плитками внутри Д3
  if (params.get('grid') === '1') body.classList.add('show-grid');
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'п') && !/input|textarea/i.test(e.target.tagName)) body.classList.toggle('show-grid');
  });

  /* Счётчик кадров первого экрана: кадр 2 виден с 8-й по 16-ю секунду цикла */
  var heroDots = hero.querySelectorAll('.hero__dots i');
  if (heroDots.length === 2) {
    var t0 = performance.now();
    setInterval(function () {
      var t = ((performance.now() - t0) / 1000) % 16;
      var second = t >= 7.4 && t < 15.2;
      heroDots[0].classList.toggle('is-on', !second);
      heroDots[1].classList.toggle('is-on', second);
    }, 250);
  }

  /* ── Меню каталога: наведение / клик / Esc ── */
  var cat = document.querySelector('[data-cat]');
  if (cat) {
    var catBtn = cat.querySelector('button');
    var closeT;
    function openCat(on) {
      clearTimeout(closeT);
      cat.classList.toggle('is-open', on);
      catBtn.setAttribute('aria-expanded', String(on));
    }
    cat.addEventListener('mouseenter', function () { openCat(true); });
    cat.addEventListener('mouseleave', function () { closeT = setTimeout(function () { openCat(false); }, 160); });
    catBtn.addEventListener('click', function () { openCat(!cat.classList.contains('is-open')); });
    cat.addEventListener('focusout', function (e) { if (!cat.contains(e.relatedTarget)) openCat(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openCat(false); });

    var names = { walnut: 'Орех', chocolate: 'Шоколад', graphite: 'Графит', ash: 'Пепел' };
    var label = cat.querySelector('[data-mega-label]');
    cat.querySelectorAll('.swatch').forEach(function (sw) {
      function pick() {
        var c = sw.dataset.c;
        cat.querySelectorAll('.swatch').forEach(function (x) { x.classList.toggle('is-on', x === sw); });
        cat.querySelectorAll('.mega__preview img').forEach(function (im) { im.classList.toggle('is-on', im.dataset.c === c); });
        if (label) label.textContent = 'Объект · ' + names[c];
      }
      sw.addEventListener('mouseenter', pick);
      sw.addEventListener('focus', pick);
      sw.addEventListener('click', pick);
    });
  }

  /* ── Мобильное меню ── */
  var menu = document.getElementById('mmenu');
  var openers = document.querySelectorAll('[aria-controls="mmenu"]');
  function setMenu(on) {
    openers.forEach(function (b) { b.setAttribute('aria-expanded', String(on)); });
    if (on) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      body.classList.add('is-locked');
    } else {
      menu.classList.remove('is-open');
      body.classList.remove('is-locked');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 260);
    }
  }
  openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  menu.querySelector('[data-close]').addEventListener('click', function () { setMenu(false); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* Для показа состояний: ?open=cat — меню каталога, ?open=menu — мобильное меню */
  if (params.get('open') === 'cat' && cat) { cat.classList.add('is-open'); }
  if (params.get('open') === 'menu') setMenu(true);

  /* ── После первого экрана: «Позвонить» + меню справа сверху, чат справа снизу, нижняя панель (шапка Б) ── */
  if (params.get('mini') === '1') body.classList.add('mini-v1');
  if (params.get('d2') === 'v1') body.classList.add('d2-v1');
  if (params.get('d2') === 'v2') body.classList.add('d2-v2'); // архив: карточки 08.12 до разбора
  if (params.get('ticks') === '1') body.classList.add('show-ticks'); // архив: пункты под описанием Д2
  if (params.get('tone') === 'stone') body.classList.add('d2-stone'); // средняя карточка Камнем вместо Молока
  var mini = document.querySelector('.mini');
  var float = document.querySelector('.float');
  var dock = document.querySelector('.dock');
  var chat = document.querySelector('[data-chat]');
  var hinted = false;
  function past(on) {
    if (mini) mini.classList.toggle('is-on', on);
    if (float) float.classList.toggle('is-on', on);
    if (chat) chat.classList.toggle('is-on', on);
    var d = on && body.getAttribute('data-head') === 'b';
    if (dock) dock.classList.toggle('is-on', d);
    body.classList.toggle('has-dock', d && innerWidth < 900);
    if (on && chat && !hinted) { hinted = true; chat.classList.add('is-hint'); setTimeout(function () { chat.classList.remove('is-hint'); }, 3200); }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { past(!es[0].isIntersecting); }, { threshold: 0.12 }).observe(hero);
  }
  if (params.get('open') === 'chat') { past(true); }

  /* Над тёмными блоками (.on-dark) меню и чат инвертируются */
  var darks = document.querySelectorAll('section.on-dark');
  function overDark(y) { for (var k = 0; k < darks.length; k++) { var r = darks[k].getBoundingClientRect(); if (r.top <= y && r.bottom >= y) return true; } return false; }
  var tick = false;
  function tone() {
    tick = false;
    if (float) float.classList.toggle('is-dark', overDark(innerWidth < 900 ? 32 : 44));
    if (chat) chat.classList.toggle('is-dark', overDark(innerHeight - 44));
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(tone); } }, { passive: true });
  addEventListener('resize', tone); tone(); setTimeout(tone, 300);

  /* Чат: иконка сменяется MAX → Telegram → WhatsApp, клик открывает список */
  if (chat) {
    var cbtn = chat.querySelector('.chat__btn');
    var icons = chat.querySelectorAll('.chat__i');
    var ci = 0;
    setInterval(function () {
      if (chat.classList.contains('is-open') || document.hidden) return;
      icons[ci].classList.remove('is-on');
      ci = (ci + 1) % icons.length;
      icons[ci].classList.add('is-on');
      cbtn.setAttribute('data-b', icons[ci].dataset.b);
    }, 2200);
    function setChat(on) { chat.classList.toggle('is-open', on); cbtn.setAttribute('aria-expanded', String(on)); }
    cbtn.addEventListener('click', function () { setChat(!chat.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!chat.contains(e.target)) setChat(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setChat(false); });
    if (params.get('open') === 'chat') setChat(true);
    if (params.get('open') === 'chathint') { past(true); chat.classList.add('is-hint'); }
  }

  /* ── Счётчики-микроквадраты у горизонтальных лент ── */
  document.querySelectorAll('[data-dots]').forEach(function (row) {
    var dots = document.getElementById(row.dataset.dots);
    if (!dots) return;
    var items = row.children, marks = dots.children;
    row.addEventListener('scroll', function () {
      var w = items[0].getBoundingClientRect().width + 12;
      var i = Math.min(marks.length - 1, Math.round(row.scrollLeft / w));
      for (var k = 0; k < marks.length; k++) marks[k].classList.toggle('is-on', k === i);
    }, { passive: true });
  });

  /* ── Цифры прокручиваются при появлении (одометр) ── */
  var nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1400;
        (function step(t) {
          var k = Math.min(1, (t - t0) / d); k = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(Math.round(to * k)) + suf;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  }
})();
