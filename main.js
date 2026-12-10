// GRÜNDECK · главная: версии первого экрана, меню каталога, мобильное меню, мини-меню, счётчики.
// Адрес: ?v=video|design — версия первого экрана; ?head=b — шапка «Позвонить» + нижняя панель;
// ?nav=center — архив шапки; ?lines=1 — факты с линиями; ?snap=0 — без доведения скролла; ?intro=0 — без интро;
// ?warranty=1 — архив карточки «15 лет»; ?ruler=1 — архив линеек над блоками; ?word=glass|solid — архив вариантов слова; ?ya=color — цветная плашка Яндекса; ?grid=1 — сетка.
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
  if (params.get('facts') === 'axis') body.classList.add('facts-axis'); // архив: факты вокруг центральной оси (09.12 вечер, не подошло)
  if (params.get('hero') === 'old') body.classList.add('hero-old'); // архив первого экрана до 08.12 ночь (размеры по ширине экрана)
  if (params.get('blocks') === '3' || params.get('style') === '3') body.classList.add('only3'); // ?style=3 — вариант 3, тоже первые три блока // короткая версия: первые 3 блока (первый экран, «О компании», «Тест»)
  if (params.get('s3d') !== '1') body.classList.add('s3d-v2'); // 09.12: версия 2 по макету Figma 482:1426 — основная; ?s3d=1 — архив (заголовок слева) // Образцы 3D · версия 2: всё по центру (08.12 ночь). Версия 1 — по умолчанию
  if (params.get('samples') === 'old') body.classList.add('samples-old'); // архив: образцы плитками внутри Д3
  if (params.get('grid') === '1') body.classList.add('show-grid');
  // 09.12 разбор: архивы и форматы
  if (params.get('warranty') === '1') body.classList.add('warranty'); // архив: карточка «15 лет гарантии» (в брифе не подтверждено)
  if (params.get('ruler') === '1') body.classList.add('ruler-on');    // архив: линейки-шапки над блоками
  if (params.get('lines') !== '0') body.classList.add('hero-lines');  // 09.12 ночь: по умолчанию все линии, лёгкие; ?lines=0 — без крайних  // первый экран: факты с верхней и нижней линией

  /* Кнопка «линии» в первом экране: факты с внешними линиями / без них */
  var linesBtn = hero.querySelector('[data-lines]');
  if (linesBtn) {
    linesBtn.setAttribute('aria-pressed', String(body.classList.contains('hero-lines')));
    linesBtn.addEventListener('click', function () {
      var on = body.classList.toggle('hero-lines');
      linesBtn.setAttribute('aria-pressed', String(on));
    });
  }

  /* ── Интро первого экрана (09.12): буквы слова — по отдельности, старт после загрузки фото ── */
  (function intro() {
    var root = document.documentElement;
    if (!root.classList.contains('intro-wait')) return;
    hero.querySelectorAll('.hero__word').forEach(function (w) {
      var t = w.textContent.trim();
      w.setAttribute('aria-label', t);
      w.textContent = '';
      Array.from(t).forEach(function (c, i) {
        var s = document.createElement('span');
        s.className = 'ch'; s.style.setProperty('--i', i); s.style.setProperty('--d', (i - (t.length - 1) / 2).toFixed(1)); s.textContent = c;
        w.appendChild(s);
      });
    });
    var img = hero.querySelector(hero.getAttribute('data-mode') === 'video' ? '.reel__frame' : '.hero__photo');
    var started = false;
    function go() {
      if (started) return;
      started = true;
      root.classList.add('intro-go');
      root.classList.remove('intro-wait');
      setTimeout(function () { root.classList.remove('intro-go'); }, 4200);
    }
    // 09.12 ночь: с прелоадером интро стартует, когда шторка прелоадера поехала вверх
    if (root.classList.contains('pl-on')) { document.addEventListener('pl:done', function () { setTimeout(go, 150); }); setTimeout(go, 7000); return; }
    if (!img || img.complete) requestAnimationFrame(go);
    else { img.addEventListener('load', go); img.addEventListener('error', go); }
    setTimeout(go, 1800);
  })();

  /* ── Плавное доведение скролла · 10.12 ночь, переписано ──
     Было: доводило в обе стороны и к 3D-блоку, срабатывало посреди инерции трекпада — отсюда «откидывает на первый блок»,
     подёргивание у закрепления и сломанный обратный скролл.
     Стало: ТОЛЬКО вперёд и ТОЛЬКО с первого экрана на второй блок; ждём, пока инерция трекпада полностью закончится
     (нет wheel 260 мс); любой жест вверх, клик, касание или клавиша сразу отдают скролл человеку.
     Назад и к 3D-блоку больше не тянет (закрепление 3D — нативный sticky, ему помощь не нужна). ?snap=0 — выключить совсем. */
  (function snap() {
    if (params.get('snap') === '0' || !matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function nextBlock() {
      var n = hero.nextElementSibling;
      while (n && (n.tagName !== 'SECTION' || !n.offsetHeight)) n = n.nextElementSibling;
      return n;
    }
    var anim = null, lastWheel = 0, wheelDir = 0, upSince = -1e9, timer, startY = scrollY;
    function top(el) { return el.getBoundingClientRect().top + scrollY; }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }   // мягкий выход без разгона — подхватывает движение, а не дёргает
    function cancel() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
    function glide(to) {
      var from = scrollY, d = to - from;
      if (d < 4) return;
      var dur = Math.min(900, Math.max(500, d * 0.8)), t0 = performance.now();
      cancel();
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur);
        scrollTo(0, from + d * ease(k));
        anim = k < 1 ? requestAnimationFrame(step) : null;
      })(t0);
    }
    function settle() {
      if (anim) return;
      if (performance.now() - lastWheel < 260) { timer = setTimeout(settle, 120); return; }   // инерция ещё идёт
      if (performance.now() - upSince < 1500) return;          // недавно крутили вверх — не вмешиваемся
      var next = nextBlock(); if (!next) return;
      var y = scrollY, nTop = top(next), vh = innerHeight;
      if (y > startY + 8 && y > vh * 0.06 && y < nTop - 2 && y < vh * 0.9) glide(nTop);   // только вниз и только внутри первого экрана
    }
    addEventListener('wheel', function (e) {
      lastWheel = performance.now();
      if (e.deltaY < 0) { upSince = lastWheel; cancel(); }   // вверх — сразу отдаём управление
      else if (anim && e.deltaY > 40) cancel();             // новый сильный жест вниз — тоже
    }, { passive: true });
    addEventListener('scroll', function () {
      if (anim) return;
      clearTimeout(timer);
      timer = setTimeout(settle, 160);
    }, { passive: true });
    // точка отсчёта жеста — где человек был, когда начал крутить (доводим только если он ушёл вниз)
    addEventListener('wheel', function () { if (!anim && performance.now() - lastWheel > 400) startY = scrollY; }, { passive: true, capture: true });
    ['touchstart', 'keydown', 'mousedown'].forEach(function (ev) { addEventListener(ev, function () { cancel(); upSince = performance.now(); }, { passive: true }); });
  })();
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
  /* 09.12: варианты закреплённой шапки. ?top=a — логотип + «Стать дилером» (+ мессенджеры на ПК), ?top=b — только маленькое меню */
  var heads = document.querySelector('.heads');
  function setTop(t) {
    if (t !== 'a' && t !== 'old') t = 'b';   // 09.12: утверждена Б — только меню, «Позвонить» внизу в круге чата
    body.classList.toggle('top-a', t === 'a');
    body.classList.toggle('top-b', t === 'b');
    if (heads) heads.querySelectorAll('[data-top]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.top === t)); });
  }
  setTop(params.get('top'));
  if (heads) heads.addEventListener('click', function (e) {
    var b = e.target.closest('[data-top]'); if (!b) return;
    setTop(b.dataset.top);
    var u = new URL(location.href);
    if (b.dataset.top === 'b') u.searchParams.delete('top'); else u.searchParams.set('top', b.dataset.top);
    history.replaceState(null, '', u);
  });
  var mini = document.querySelector('.mini');
  var float = document.querySelector('.float');
  var dock = document.querySelector('.dock');
  var chat = document.querySelector('[data-chat]');
  var hinted = false;
  function past(on) {
    if (mini) mini.classList.toggle('is-on', on);
    if (float) float.classList.toggle('is-on', on);
    if (chat) chat.classList.toggle('is-on', on);
    if (heads) heads.classList.toggle('is-on', on);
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
    if (mini) mini.classList.toggle('is-dark', overDark(innerWidth < 900 ? 32 : 44));
    if (heads) heads.classList.toggle('is-dark', overDark(innerHeight - 20));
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

// 09.12 ночь · Д7: ролик в телефоне играет только когда блок на экране
(function () {
  if (!/[?&]rl=old/.test(location.search)) return;   // 09.12 ночь: в новой ленте ролики ведёт карусель ниже
  var v = document.querySelector('[data-rl-video]');
  if (!v || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
  }, { threshold: 0.35 }).observe(v);
})();

// 09.12 ночь · Почти квадратные углы (её реф: craft.gustavofior.com — внешний радиус большой карточки 1–2 px,
// внутренний = внешний − отступ, т.е. 0–1 px). Включено в версии 3 (?ver=3); в v1/v2 — ?rad=2, вернуть круглые в v3 — ?rad=round.
// Пилюли (кнопки, теги) и круги (свотчи, точки) не трогаем: правим только то, у кого радиус меньше половины стороны.
(function () {
  var q = new URLSearchParams(location.search).get('rad');
  var on = q === '2' || (document.documentElement.classList.contains('ver3') && q !== 'round');   // 09.12 ночь: квадратные углы — это версия 3, v2 снова круглая
  if (!on) return;
  document.documentElement.classList.add('rad-sharp');
  function px(v) { return parseFloat(v) || 0; }
  function run() {
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.closest('.pl, svg')) return;
      var cs = getComputedStyle(el), r = Math.max(px(cs.borderTopLeftRadius), px(cs.borderTopRightRadius), px(cs.borderBottomLeftRadius), px(cs.borderBottomRightRadius));
      if (r <= 2) return;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h || r >= Math.min(w, h) / 2 - 1) return;          // пилюля или круг
      var big = Math.min(w, h) >= 160;
      var par = el.parentElement && el.parentElement.closest('[data-rad]');
      var v = par ? 0 : (big ? 2 : 1);                                 // концентрично: внутри скруглённого — 0
      var keep = function (x) { return px(x) > 0 ? v + 'px' : '0px'; };   // срезанные углы (0) оставляем срезанными
      el.style.borderRadius = [keep(cs.borderTopLeftRadius), keep(cs.borderTopRightRadius), keep(cs.borderBottomRightRadius), keep(cs.borderBottomLeftRadius)].join(' ');
      el.setAttribute('data-rad', v);
    });
  }
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
  setTimeout(run, 2500);
})();

// 09.12 ночь · первый экран: короткие тексты условий; прежние длинные — ?copy=long. Пин карточек — iOS; прежний — ?ico=old
if (new URLSearchParams(location.search).get('copy') === 'long') document.body.classList.add('copy-long');
if (new URLSearchParams(location.search).get('ico') === 'old') document.querySelectorAll('.k-pin use').forEach(function (u) { u.setAttribute('href', '#i-pin'); });

// 09.12 ночь · первый экран: «Второе поколение» по центру — ?meta=center
if (new URLSearchParams(location.search).get('meta') === 'center') document.body.classList.add('meta-center');

// 09.12 ночь · свотчи: выделение пилюлей; кольцо-обводка — ?sw=ring
if (new URLSearchParams(location.search).get('sw') === 'ring') document.body.classList.add('sw-ring');

// 09.12 поздно · калькулятор: поле ИНН скрыто, ?inn=1 — вернуть
if (new URLSearchParams(location.search).get('inn') === '1') document.body.classList.add('show-inn');

// 09.12 поздно · 3D-образцы: пока блок закреплён, прокрутка докручивает доску. ?pin=0 — без закрепления
(function () {
  var pin = document.querySelector('[data-s3d-pin]'), stage = document.querySelector('[data-board3d]');
  if (!pin || !stage) return;
  if (new URLSearchParams(location.search).get('pin') === '0') { document.body.classList.add('no-pin'); return; }
  var lastY = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY, d = y - lastY; lastY = y;
    var r = pin.getBoundingClientRect();
    if (r.top <= 0 && r.bottom >= innerHeight && d) stage.dispatchEvent(new CustomEvent('board3d:spin', { detail: Math.abs(d) * 0.004 }));
  }, { passive: true });
})();

// 09.12 поздно · Д7: ролики открываются прямо на сайте — листаются свайпом, стрелками и клавишами, звук по клику
(function () {
  var cards = [].slice.call(document.querySelectorAll('.rl__card[data-rv-poster]'));
  if (!cards.length) return;
  var rv, track, dotsBox, count, btnPrev, btnNext, slides = [], dots = [], cur = -1, lastFocus, raf;
  function vid(i) { return slides[i] && slides[i].querySelector('video'); }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function step() { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 1; }
  function setActive(i) {
    if (i === cur) return;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); var v = vid(k); if (v && k !== i) v.pause(); });
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    cur = i;
    count.textContent = (i + 1) + ' / ' + slides.length;
    btnPrev.disabled = i === 0; btnNext.disabled = i === slides.length - 1;
    var v = vid(i); if (v && rv.classList.contains('is-open')) { v.muted = false; play(v); }
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: i * step(), behavior: instant ? 'auto' : 'smooth' });
    if (instant) setActive(i);
  }
  function build() {
    rv = document.createElement('div');
    rv.className = 'rv'; rv.setAttribute('role', 'dialog'); rv.setAttribute('aria-modal', 'true'); rv.setAttribute('aria-label', 'Ролики GRÜNDECK');
    rv.innerHTML = '<div class="rv__top"><span class="rv__count"></span><button class="rv__btn rv__x" type="button" aria-label="Закрыть"></button></div>' +
      '<div class="rv__track"></div>' +
      '<div class="rv__bar"><button class="rv__btn rv__btn--prev" type="button" aria-label="Предыдущий ролик"><svg aria-hidden="true"><use href="#i-arrow"/></svg></button><span class="rv__dots"></span><button class="rv__btn rv__btn--next" type="button" aria-label="Следующий ролик"><svg aria-hidden="true"><use href="#i-arrow"/></svg></button></div>';
    track = rv.querySelector('.rv__track'); dotsBox = rv.querySelector('.rv__dots'); count = rv.querySelector('.rv__count');
    btnPrev = rv.querySelector('.rv__btn--prev'); btnNext = rv.querySelector('.rv__btn--next');
    cards.forEach(function (c, i) {
      var src = c.getAttribute('data-rv'), poster = c.getAttribute('data-rv-poster'), cap = c.querySelector('.rl__cap');
      var s = document.createElement('div'); s.className = 'rv__slide';
      s.innerHTML = (src ? '<video playsinline loop preload="none" poster="' + poster + '" src="' + src + '"></video>' : '<img src="' + poster + '" alt="">') +
        '<span class="label rv__cap">' + (cap ? cap.innerHTML : '') + '</span>' +
        (src ? '' : '<a class="label rv__tg" href="' + c.href + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-tg"/></svg>Смотреть в&nbsp;Telegram</a>');
      s.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (i !== cur) { go(i); return; }
        var v = vid(i); if (v) { if (v.paused) play(v); else v.pause(); }
      });
      track.appendChild(s); slides.push(s);
      var d = document.createElement('i'); dotsBox.appendChild(d); dots.push(d);
    });
    track.addEventListener('scroll', function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { setActive(Math.round(track.scrollLeft / step())); });
    }, { passive: true });
    btnPrev.addEventListener('click', function () { go(cur - 1); });
    btnNext.addEventListener('click', function () { go(cur + 1); });
    rv.querySelector('.rv__x').addEventListener('click', close);
    rv.addEventListener('click', function (e) { if (e.target === rv || e.target === track) close(); });
    document.addEventListener('keydown', function (e) {
      if (!rv.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(cur + 1);
      else if (e.key === 'ArrowLeft') go(cur - 1);
    });
    document.body.appendChild(rv);
  }
  function open(i) {
    if (!rv) build();
    lastFocus = document.activeElement;
    var inline = document.querySelector('[data-rl-video]'); if (inline) inline.pause();
    document.documentElement.classList.add('rv-lock');
    rv.classList.add('is-open');
    cur = -1; go(i, true);
    rv.querySelector('.rv__x').focus({ preventScroll: true });
  }
  function close() {
    slides.forEach(function (s, k) { var v = vid(k); if (v) v.pause(); });
    rv.classList.remove('is-open');
    document.documentElement.classList.remove('rv-lock');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  cards.forEach(function (c, i) {
    c.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault(); open(i);
    });
  });
})();

// 09.12 ночь · Д2: форма превью в плашке кейса — по умолчанию широкое (её выбор), ?tag=circle | square
(function () {
  var t = new URLSearchParams(location.search).get('tag');
  document.body.classList.add(t === 'circle' ? 'tag-circle' : t === 'square' ? 'tag-square' : 'tag-wide');
})();

// 09.12 поздно · Д2: большая плашка кейса вместо пилюли — ?case=card (архив)
if (new URLSearchParams(location.search).get('case') === 'card') document.body.classList.add('case-card');

// 10.12 · версия 3, «Поставщик»: центральная карточка тёмная, светлая — ?mid=light; «Объекты» ведут на кейс Шигали (в v2 — на все кейсы)
(function () {
  var h = document.documentElement; if (!h.classList.contains('ver3')) return;
  if (new URLSearchParams(location.search).get('mid') !== 'light') h.classList.add('mid-dark');   // 10.12 поздно: тёмная центральная по умолчанию (её выбор), светлая — ?mid=light
  document.querySelectorAll('[data-v3-href]').forEach(function (a) { a.href = a.getAttribute('data-v3-href'); });
})();

// 09.12 ночь · палитра из фото первого экрана: ?pal=sky
if (new URLSearchParams(location.search).get('pal') === 'sky') document.documentElement.classList.add('pal-sky');

// 09.12 ночь · Д7 «Объекты и монтаж»: лента-карусель (её правка: «рилсы плохо видно, автопроигрывание не включается,
// листать непонятно»). Центральный ролик — в рамке телефона и играет сам без звука, соседние видны целиком без вуали.
// Листание: стрелки, точки, свайп/перетаскивание, колесо по горизонтали, клик по соседнему ролику, ← → с клавиатуры.
// Клик по центральному — полноэкранный просмотр со звуком (вьювер выше). Архив прежней ленты — ?rl=old
(function () {
  var rl = document.querySelector('.rl'); if (!rl) return;
  if (/[?&]rl=old/.test(location.search)) { rl.classList.add('rl--old'); return; }
  // 10.12: по умолчанию — тёмный блок с 3D-кольцом роликов (assets/rlring.js); эта лента — ?rl=flow
  if (!/[?&]rl=flow/.test(location.search)) { rl.classList.add('rl--ring'); return; }
  rl.classList.add('rl--flow');
  var row = rl.querySelector('.rl__row'), cards = [].slice.call(row.querySelectorAll('.rl__card'));
  var dotsBox = rl.querySelector('.rl__dots'), prev = rl.querySelector('.rl__arr--prev'), next = rl.querySelector('.rl__arr--next');
  var cur = Math.floor(cards.length / 2), inView = false, dots = [];
  cards.forEach(function (c, i) {
    c.classList.remove('rl__card--edge');
    if (!c.querySelector('.rl__notch')) { var n = document.createElement('i'); n.className = 'rl__notch'; n.setAttribute('aria-hidden', 'true'); c.appendChild(n); }
    var src = c.getAttribute('data-rv'), v = c.querySelector('video');
    if (!v && src) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.poster = c.getAttribute('data-rv-poster'); v.dataset.src = src; c.insertBefore(v, c.firstChild); }
    if (v) { v.muted = true; v.removeAttribute('data-rl-video'); }
    var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Ролик ' + (i + 1));
    d.addEventListener('click', function () { go(i); }); dotsBox.appendChild(d); dots.push(d);
  });
  function play(v) { if (!v) return; if (!v.src && v.dataset.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function layout() {
    cards.forEach(function (c, i) {
      var pos = i - cur, a = Math.abs(pos);
      c.style.setProperty('--pos', pos); c.style.setProperty('--a', a);
      c.classList.toggle('is-active', pos === 0);
      c.setAttribute('aria-current', pos === 0 ? 'true' : 'false');
      var v = c.querySelector('video');
      if (v) { if (pos === 0 && inView) play(v); else v.pause(); }
    });
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === cur); });
    prev.disabled = cur === 0; next.disabled = cur === cards.length - 1;
  }
  function go(i) { i = Math.max(0, Math.min(cards.length - 1, i)); if (i === cur) return; cur = i; layout(); }
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  // клик по соседнему — сделать его центральным (вьювер не открываем)
  row.addEventListener('click', function (e) {
    var c = e.target.closest('.rl__card'); if (!c) return;
    if (dragged) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    var i = cards.indexOf(c);
    if (i !== cur) { e.preventDefault(); e.stopImmediatePropagation(); go(i); }
  }, true);
  // свайп / перетаскивание
  var x0 = null, dragged = false;
  row.addEventListener('pointerdown', function (e) { x0 = e.clientX; dragged = false; });
  row.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 8) dragged = true; });
  addEventListener('pointerup', function (e) {
    if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    setTimeout(function () { dragged = false; }, 0);
  });
  row.addEventListener('dragstart', function (e) { e.preventDefault(); });
  // колесо/тачпад по горизонтали
  var wheelLock = 0;
  row.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault(); var t = Date.now(); if (t - wheelLock < 450) return; wheelLock = t; go(cur + (e.deltaX > 0 ? 1 : -1));
  }, { passive: false });
  rl.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; layout(); }, { threshold: 0.35 }).observe(row);
  else { inView = true; }
  // во время полноэкранного просмотра — пауза ленты
  new MutationObserver(function () { var open = document.documentElement.classList.contains('rv-lock'); if (open) cards.forEach(function (c) { var v = c.querySelector('video'); if (v) v.pause(); }); else layout(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  layout();
})();

// 10.12 поздно · Д9 карта дилеров: выбор города чипом или точкой на карте.
// 10.12 · её правки: отдельная карточка города, квадратный цветной индикатор статуса.
// Статусы — ЗАГЛУШКА: списка дилеров нет, все города свободны. ?dm=demo — показать «занято» на Москве, Петербурге и Уфе (только для просмотра)
(function () {
  var dm = document.querySelector('.dm'); if (!dm) return;
  var q = new URLSearchParams(location.search);
  if (q.get('ind') === 'sky') dm.classList.add('dm--sky');
  var BUSY = q.get('dm') === 'demo' ? ['Москва', 'Санкт-Петербург', 'Уфа'] : [];
  var city = dm.querySelector('.dm__city'), st = dm.querySelector('.dm__st span'), txt = dm.querySelector('.dm__text'), go = dm.querySelector('.dm__go span');
  var els = [].slice.call(dm.querySelectorAll('[data-city]'));
  els.forEach(function (e) { if (BUSY.indexOf(e.getAttribute('data-city')) > -1) e.classList.add('is-busy'); });
  function pick(n, scroll) {
    var busy = BUSY.indexOf(n) > -1;
    els.forEach(function (e) { e.classList.toggle('is-on', e.getAttribute('data-city') === n); });
    dm.setAttribute('data-st', busy ? 'busy' : 'free');
    city.textContent = n;
    if (st) st.textContent = busy ? 'Занято' : 'Свободно';
    if (txt) txt.textContent = busy ? 'Здесь уже работает партнёр GRÜNDECK. Городов не ограничиваем — оставьте заявку, станете следующим.' : 'Партнёра GRÜNDECK здесь пока нет. Займите город первым.';
    if (go) go.textContent = busy ? 'Оставить заявку' : 'Занять город';
    var card = dm.querySelector('.dm__card');
    if (card) { card.classList.remove('is-flash'); void card.offsetWidth; card.classList.add('is-flash'); }
    // на мобиле карточка под списком — мягко показываем её после выбора
    if (scroll && card && window.innerWidth < 900) { var r = card.getBoundingClientRect(); if (r.top > window.innerHeight - 120) card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  els.forEach(function (e) { e.addEventListener('click', function () { pick(e.getAttribute('data-city'), true); }); });
  pick('Казань');
})();

// 10.12 поздно · Д8/Д9: по умолчанию — по её макетам Figma; первые карточные наброски — ?dlv=cards, ?dmap=cards
(function () {
  var q = new URLSearchParams(location.search);
  // 10.12 · её выбор: в ver=3 карточный вариант — по умолчанию (?d3=0 или ?dlv=fig / ?dmap=fig — по фреймам 08.12, ?d3=test — тест «маршрут и карта»)
  var v3cards = document.documentElement.classList.contains('ver3') && !q.get('d3');
  if (q.get('dlv') === 'cards' || (v3cards && q.get('dlv') !== 'fig')) document.body.classList.add('dlv-cards');
  if (q.get('dmap') === 'cards' || (v3cards && q.get('dmap') !== 'fig')) document.body.classList.add('dmap-cards');
})();

// 10.12 ночь · КВАДРАТНАЯ версия (?ver=2, класс html.sq): всё, что было пилюлей или кругом (кнопки, теги, сегменты, свотчи, круглые кнопки),
// становится прямоугольником с радиусом 4 px (мелкое — 3 px), как в её рефе с карточкой «Proposals». Карточки и фото не трогаем — у них свой радиус.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('sq')) return;
  function round(el) {
    var cs = getComputedStyle(el), r = cs.borderTopLeftRadius;
    if (!r || r === '0px') return false;
    if (r.indexOf('%') > -1) return parseFloat(r) >= 40;
    return parseFloat(r) >= 60;
  }
  function run() {
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.dataset.sq || el.closest('svg, .pl, .plf')) return;
      if (!round(el)) return;
      el.dataset.sq = '1';
      var h = el.offsetHeight;
      el.style.borderRadius = h && h <= 26 ? '3px' : '4px';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { run(); setTimeout(run, 1500); });
})();

// 10.12 · мобила: под каждой горизонтальной лентой — подсказка «листайте» с пальчиком; прячется после первого свайпа
(function () {
  if (window.innerWidth >= 900) return;
  [].forEach.call(document.querySelectorAll('.hscroll'), function (el) {
    if (!el.offsetParent || el.scrollWidth <= el.clientWidth + 8) return;
    var h = document.createElement('p');
    h.className = 'swipe'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = '<span class="swipe__ic"><img src="assets/finger.svg" alt="" width="9" height="11"></span><span>Листайте</span><span class="swipe__line"></span>';
    var after = el.nextElementSibling && el.nextElementSibling.classList.contains('dots') ? el.nextElementSibling : el;
    after.parentNode.insertBefore(h, after.nextSibling);
    el.addEventListener('scroll', function () { if (el.scrollLeft > 24) h.classList.add('is-gone'); }, { passive: true });
  });
})();

// 10.12 · мобила: нижняя кнопка «Стать дилером» прячется, пока на экране карточка города со своей кнопкой — не налезают друг на друга
(function () {
  var t = document.querySelector('.dm__card'); if (!t || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { document.body.classList.toggle('dock-quiet', es[0].isIntersecting); }, { threshold: 0.05 }).observe(t);
})();

// 10.12 · примерка шрифта заголовков на её экранах: ?hf=1…8 (0 или без параметра — как сейчас, Medeo Sans). Доска со всеми — fonts-board.html
(function () {
  var F = [null,
    ['Unbounded', 'Unbounded:wght@400;500', 0],
    ['Geologica', 'Geologica:wght@300;400;500', 0],
    ['Jost', 'Jost:wght@400;500', 0],
    ['Tenor Sans', 'Tenor+Sans', 0],
    ['Montserrat Alternates', 'Montserrat+Alternates:wght@400;500', 0],
    ['Tektur', 'Tektur:wght@400;500', 1],
    ['Oswald', 'Oswald:wght@300;400;500', 1],
    ['Alumni Sans', 'Alumni+Sans:wght@400;500;600', 1]];
  var m = location.search.match(/[?&]hf=(\d)/); if (!m || !F[+m[1]]) return;
  var f = F[+m[1]];
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f[1] + '&display=swap'; document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent = '.h2,.h1,.hero__title,.kc__num,.dm__city,.dlv__t{font-family:"' + f[0] + '",var(--f-display)!important}' + (f[2] ? '.h2{text-transform:uppercase;letter-spacing:0!important}' : '');
  document.head.appendChild(st);
  document.documentElement.classList.add('hf-' + m[1]);
})();

// 10.12 · Д3 «Стресс-тест» как мини-рилсы (ver=3 по умолчанию; ?st=0 — прежние карточки). Шаги — из подписей тестов, итог — как в тексте карточки
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('ver3') || /[?&]st=0/.test(location.search)) return;
  var list = document.querySelector('.d3__list'); if (!list) return;
  var STEPS = [['Проливаем вино', 'Вытираем', 'Пятна нет'], ['Льём кипяток', 'Ждём минуту', 'Ни пятен, ни вздутия'], ['Царапаем ключом', 'С нажимом', 'Следов нет']];
  var AVA = '<span class="who__ava" data-i="Б"><img src="assets/team/bulat.jpg?v=2" alt="" width="160" height="160" loading="lazy" onerror="this.remove()"></span>';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('st-reels');
  [].forEach.call(list.querySelectorAll('.test'), function (t, k) {
    var steps = STEPS[k]; if (!steps) return;
    var media = t.querySelector('.test__media');
    var top = document.createElement('div'); top.className = 'reel__top'; top.setAttribute('aria-hidden', 'true');
    top.innerHTML = '<span class="reel__bars"><i></i><i></i><i></i></span><span class="reel__who">' + AVA + 'Тест ' + (k + 1) + ' из 3</span>';
    var step = document.createElement('span'); step.className = 'reel__step'; step.setAttribute('aria-hidden', 'true');
    media.appendChild(top); media.appendChild(step);
    var bars = top.querySelectorAll('.reel__bars i');
    var i = 0, t0 = 0, raf = 0, on = false, DUR = 1900;
    function show(n) {
      step.classList.add('is-swap');
      setTimeout(function () { step.innerHTML = '<i></i>' + steps[n]; step.classList.toggle('is-done', n === 2); step.classList.remove('is-swap'); }, reduce ? 0 : 180);
    }
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / (i === 2 ? DUR * 1.6 : DUR));
      [].forEach.call(bars, function (b, j) { b.style.setProperty('--p', j < i ? 1 : j === i ? p : 0); });
      if (p >= 1) { i = (i + 1) % 3; t0 = ts; if (i === 0) [].forEach.call(bars, function (b) { b.style.setProperty('--p', 0); }); show(i); }
      if (on) raf = requestAnimationFrame(frame);
    }
    show(0);
    if (reduce) { [].forEach.call(bars, function (b) { b.style.setProperty('--p', 1); }); show(2); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; cancelAnimationFrame(raf); if (on) { t0 = 0; raf = requestAnimationFrame(frame); }
    }, { threshold: 0.4 }).observe(t);
  });
})();
