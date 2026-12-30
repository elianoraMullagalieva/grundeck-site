// GRÜNDECK · версия 7. Всё лёгкое: кадры рисуются, только пока блок на экране; тяжёлое (3D, видео) грузится по мере прокрутки.
(function () {
  'use strict';
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (/[?&]word=0\b/.test(location.search)) root.classList.add('no-word');   // 16.12: вариант первого экрана без большой надписи GRÜNDECK за домом — ?word=0
  var BOARD = /[?&]board=old\b/.test(location.search) ? './board-v1.js?v=6' : /[?&]board=grav\b/.test(location.search) ? './board-grav.js?v=4' : './board.js?v=30-t3';   // 16.12: ?board=grav — доска с гравировкой GRÜNDECK (новый файл)   // 11.12: доска по фотосессии; прежняя — ?board=old

  // 26.12: дом первого экрана на выбор — ?dom=a (нынешний дом, доска со стыками), ?dom=b (реальный объект, Большие Кабаны)
  var DOM = { a: ['../v8/img/hero-house-styki.jpg', '../v8/img/hero-house-styki-tall.jpg', '../v8/img/house-cutout-styki.webp'], b: ['../v8/img/hero-house-kabany-tall.jpg', '../v8/img/hero-house-kabany-tall.jpg', '../v8/img/house-cutout-kabany.webp'], c: ['../v8/img/hero-house-shigali-tall.jpg', '../v8/img/hero-house-shigali-tall.jpg', '../v8/img/house-cutout-shigali.webp'] }[(location.search.match(/[?&]dom=([abc])\b/) || [])[1]];
  if (DOM && document.querySelector('.hero__ph')) {
    root.classList.add('dom-' + location.search.match(/[?&]dom=([abc])/)[1]);
    document.querySelector('.hero__media picture source').srcset = DOM[1]; document.querySelector('.hero__ph').src = DOM[0];
    document.querySelector('.hero__cut source').srcset = DOM[2]; document.querySelector('.hero__cut img').src = DOM[2];
  }

  // ── 0 · Прелоадер, как в версии 5. Счётчик честный: ждёт фото и вырезку дома, шрифт и 3D-доску (на 99, не дольше 5,5 с).
  // Кривая 50·(1 − cos(π·t/T)); цвет доски меняется сам раз в 1,3 с, пока его не выбрали. Пока доску держат — шторка ждёт (не дольше 12 с)
  var pl = document.querySelector('.pl');
  if (pl && root.classList.contains('pl-on')) (function () {
    var num = pl.querySelector('.pl__num span'), bar = pl.querySelector('.pl__bar'), st = pl.querySelector('.pl__3d');
    var btns = pl.querySelectorAll('.pl__colors button'), KEYS = ['graphite', 'ash', 'walnut', 'chocolate'];
    var webp = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
    var loaded = 0, total = 4, t0 = performance.now(), shownV = -1, manual = false, pressed = false, lastTouch = -1e9, done = false, ui = { color: 'graphite', light: 'day', watch: false, tumble: true }, board3d = null;
    var ok = function () { loaded++; };
    (DOM ? [DOM[0], DOM[2]] : ['../v9-0/img/house29.jpg', webp ? '../v9-0/img/house29-cut.webp' : '../assets/house-cutout.png']).forEach(function (u) { var im = new Image(); im.onload = im.onerror = ok; im.src = u; });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ok, ok);
    var ok3 = function () { ok(); ok3 = function () {}; };
    // 11.12: если 3D не поднялось с первого раза — ещё одна попытка через 0,8 с; пока его нет, кадр доски покачивается (не выглядит застывшим)
    var start3d = function (n) { import(BOARD).then(function (m) { return m.initBoard(st, ui); }).then(function (b) { board3d = b; pl.classList.add('has-3d'); ok3(); }).catch(function (e) { console.warn('3D прелоадера', e); if (n) setTimeout(function () { start3d(n - 1); }, 800); else { pl.classList.add('no-3d'); ok3(); } }); };
    start3d(1);
    var setColor = function (k) {
      if (k === ui.color) return; ui.color = k;
      btns.forEach(function (b) { b.classList.toggle('is-on', b.dataset.k === k); });
      if (ui.onColor) ui.onColor(k);
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { manual = true; lastTouch = performance.now(); setColor(b.dataset.k); }); });
    st.addEventListener('pointerdown', function () { pressed = true; lastTouch = performance.now(); pl.classList.add('is-drag'); });
    var up = function () { if (!pressed) return; pressed = false; lastTouch = performance.now(); pl.classList.remove('is-drag'); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    var holding = function (now) { return pressed || now - lastTouch < 1600; };
    function finish() {
      if (finish.ran || /[?&]pl=hold\b/.test(location.search)) return;   // 16.12: ?pl=hold — прелоадер остаётся на экране, чтобы его рассмотреть
      var now = performance.now();
      if (holding(now) && now - t0 < 12000) { setTimeout(finish, 400); return; }
      finish.ran = true;
      pl.classList.add('is-out');
      root.classList.add('pl-leaving');
      document.dispatchEvent(new CustomEvent('pl:done'));
      setTimeout(function () { pl.classList.add('is-gone'); root.classList.remove('pl-on', 'pl-leaving'); if (board3d) (window.requestIdleCallback || setTimeout)(function () { board3d.dispose(); }, { timeout: 4000 }); }, 1900);   // 26.12: 3D убираем в паузе, не посреди анимации первого экрана
    }
    function tick(now) {
      var el = Math.max(0, now - t0), p = Math.min(1, el / 3400), v = Math.round(50 * (1 - Math.cos(Math.PI * p)));
      if (v >= 100 && loaded < total && el < 5500) v = 99;
      var cap = /[?&]pct=(\d+)/.exec(location.search); if (cap) v = Math.min(v, +cap[1]);
      if (v !== shownV) { shownV = v; num.textContent = String(v); bar.style.setProperty('--p', v); }
      if (!manual && !holding(now) && !cap) setColor(KEYS[Math.floor(el / 1300) % 4]);   // 11.12: пока доску держат, цвет сам не меняется — иначе она дёргалась в руке
      if (v >= 100 && !done) { done = true; setTimeout(finish, 320); }
      if (!finish.ran) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(finish, 7000);   // страховка
    // 11.12: вкладку открыли в фоне или свернули — кадры не идут, прелоадер не ждём, сразу показываем сайт
    var bg = function () { if (document.hidden) { lastTouch = -1e9; pressed = false; finish(); } };
    document.addEventListener('visibilitychange', bg); bg();   // страховка: вкладка в фоне, кадры не идут
  })();

  // ── 1 · Первый экран: «фото / видео». Кадры «видео» грузятся только при первом переключении
  // 12.12 · фото появляются по очереди при прокрутке (реф osmo queued-scroll-reveal): что вошло в экран — встаёт в очередь, шаг 90 мс
  (function () {
    if (reduced || !('IntersectionObserver' in window)) return;
    var SEL = '.ptn__row > .pk, .jn2, .clc__ph, .dlv__ph, .bd__ph, .kit__card, .cv2__about, .cv2__more .csl__grid > *, .cv2__more .cc, .csl__grid > *, .ptab, .dc, .cv__i';
    var queue = [], timer = 0;
    var flush = function () { var el = queue.shift(); if (!el) { timer = 0; return; } el.classList.add('q-in'); timer = setTimeout(flush, queue.length > 5 ? 50 : 90); };
    var io = new IntersectionObserver(function (es) {
      es.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left); })
        .forEach(function (e) { io.unobserve(e.target); queue.push(e.target); });
      if (!timer && queue.length) flush();
    }, { rootMargin: '0px 0px -6% 0px' });
    var scan = function () {
      [].forEach.call(document.querySelectorAll(SEL), function (el) {
        if (el.classList.contains('q') || el.closest('.hero, .rl, .tring, .fm, .ov, [hidden]')) return;
        el.classList.add('q'); io.observe(el);
      });
    };
    root.classList.add('q-on'); scan();
    var pend = 0;   // каталог и кейсы рисуют карточки скриптом — подхватываем новые сами
    new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(function () { pend = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  })();
  var hero = document.querySelector('.hero');
  if (hero) {
    var modeBtns = hero.querySelectorAll('.mode button');
    var setMode = function (m) {
      if (m === 'video' && /[?&]reel=old\b/.test(location.search)) hero.querySelectorAll('.hero__reel img[data-old]').forEach(function (im) { im.dataset.src = im.dataset.old; im.removeAttribute('data-old'); });
      if (m === 'video' && /[?&]reel=v3\b/.test(location.search)) hero.querySelectorAll('.hero__reel img[data-v3]').forEach(function (im) { im.dataset.src = im.dataset.v3; im.removeAttribute('data-v3'); });   // 11.12: прежний кадр из исходника — ?reel=v3
      if (m === 'video') hero.querySelectorAll('.hero__reel img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      hero.setAttribute('data-mode', m);
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === m)); });
    };
    modeBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    if (/[?&]v=video\b/.test(location.search)) setMode('video');
    // интро стартует, когда фото первого экрана готово к показу
    var go = function () { requestAnimationFrame(function () { document.documentElement.classList.add('intro-go'); }); };
    var ph = hero.querySelector('.hero__ph');
    if (root.classList.contains('intro')) {
      if (root.classList.contains('pl-on')) document.addEventListener('pl:done', go, { once: true });   // 11.12: прелоадер исчезает склейкой, фото уже на месте, сразу идёт текст
      else (ph.decode ? ph.decode() : Promise.resolve()).then(go, go);
    }
  }

  // ── 2 · Ролики: 3D-кольцо из версии 5 (15 карточек = 5 роликов × 3), плывёт с ровной скоростью.
  // Наведение — играет ролик под курсором, кольцо плавно встаёт, появляется плашка «Терраса №1».
  // Тянуть мышью или пальцем, после броска докручивается до ближайшего. Без размытия и теней по кадрам — только transform и opacity.
  var rl = document.querySelector('.rl'), host = rl && rl.querySelector('[data-ring]');
  if (host) {
    var src = [].slice.call(host.querySelectorAll('.ring__src li')), n = src.length;
    var count = n * 3, step = 360 / count, CW, CH, R;
    var tilt = document.createElement('div'); tilt.className = 'ring__tilt';
    var arc = document.createElement('div'); arc.className = 'ring__arc';
    tilt.appendChild(arc); host.appendChild(tilt);
    if (!fine) host.classList.add('is-touch');
    // 15.12 v8: лёгкие копии роликов 540×960 без звука (кольцо всегда без звука) — в 2–2,5 раза меньше, на размере карточки без видимой разницы.
    // Исходник 720×1280 — только на ПК, где карточка шире 600 точек экрана (большой монитор с ретиной).
    var light = function (u) { if (fine && CW * (devicePixelRatio || 1) > 600) return u; return '../v8/video/rl-' + u.split('/').pop().replace('.mp4', '-540.mp4'); };
    var cards = [], vids = [];
    for (var i = 0; i < count; i++) {
      var s = src[i % n], a = document.createElement('div');
      a.className = 'rc';
      a.innerHTML = '<img src="' + s.dataset.p + '" alt="" draggable="false" decoding="async">' +
        '<span class="who" role="button" tabindex="-1"><img src="../v7/img/ava-badge.png" alt="" width="32" height="32" draggable="false"><span><small>Видео партнёра</small>Терраса №1</span><svg><use href="#out"/></svg></span>';
      arc.appendChild(a); cards.push(a); vids.push(null);
    }
    var layout = function () {
      var small = innerWidth < 900, u = Math.min(innerWidth / 1440, innerHeight / 900);
      CW = small ? Math.round(Math.min(innerWidth * .74, innerHeight * .32, 340)) : Math.round(Math.max(190, Math.min(360, 270 * u)));
      CH = Math.round(CW * 5 / 3);
      var gap = Math.round(CW * (small ? .12 : .19));   // 11.12: на ПК кольцо капельку шире по сетке (карточки те же, радиус больше)
      R = Math.round((CW + gap) / (2 * Math.sin(Math.PI / count)));
      host.style.height = (CH + 40) + 'px';
      host.style.perspective = (small ? 1600 : 2200) + 'px';
      arc.style.width = CW + 'px'; arc.style.height = CH + 'px';
      cards.forEach(function (c, k) { c.style.transform = 'rotateY(' + (k * step) + 'deg) translateZ(' + R + 'px)'; });
    };
    layout();

    var rot = 0, vel = 0, last = 0, visible = false, snap = null, holdUntil = 0, dragged = false, front = -1, hover = -1, spin = 1, held = false;
    var grab = { on: false, x: 0, x0: 0, el: null }, speed = 2.2, clear = 46;
    var card = rl.querySelector('.pc');
    var norm = function (f) { f %= 360; return f < 0 ? f + 360 : f; };
    var frontIndex = function () { var best = 0, bt = 999; for (var k = 0; k < count; k++) { var f = norm(rot + k * step), t = f > 180 ? 360 - f : f; if (t < bt) { bt = t; best = k; } } return best; };
    var rotFor = function (k) { var f = norm(rot + k * step); if (f > 180) f -= 360; return rot - f; };
    var syncVideo = function () {
      var on = hover >= 0 ? hover : front;
      vids.forEach(function (v, k) { if (v && (k !== on || !visible)) { v.pause(); if (k !== on) { v.removeAttribute('src'); v.load(); v.remove(); vids[k] = null; } } });   // 12.12: не держим 15 декодеров в памяти
      if (on < 0 || !visible) return;
      var v = vids[on];
      if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.src = light(src[on % n].dataset.v); cards[on].insertBefore(v, cards[on].children[1]); vids[on] = v; }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    };
    var painted = null;
    var paint = function () {
      if (painted === rot) return; painted = rot;   // 12.12: кольцо стоит — кадр не пересчитываем
      arc.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + rot + 'deg)';
      for (var k = 0; k < count; k++) {
        var el = cards[k], f = norm(rot + k * step), turn = f > 180 ? 360 - f : f;
        if (turn > 92) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
        if (el.style.visibility === 'hidden') el.style.visibility = '';
        var fade = Math.min(1, Math.max(0, (turn - clear) / (92 - clear))), soft = fade * fade * (3 - 2 * fade);
        var op = (1 - soft * soft * .98).toFixed(2); if (el._op !== op) { el._op = op; el.style.opacity = op; }
      }
      var fi = frontIndex();
      if (fi !== front) { if (front >= 0) cards[front].classList.remove('is-front'); front = fi; cards[fi].classList.add('is-front'); syncVideo(); }
    };
    var goTo = function (k) { vel = 0; dragged = false; snap = rotFor(((k % count) + count) % count); };
    var shift = function (d) { var base = snap !== null ? snap : rotFor(frontIndex()); vel = 0; dragged = false; snap = base - d * step; closeCard(); };

    var startK = Math.max(0, src.findIndex(function (li) { return li.hasAttribute('data-front'); }));
    rot = -(n + startK) * step; paint();

    var tick = function (now) {
      if (!visible) { last = 0; return; }   // блок ушёл с экрана — цикл спит до возвращения
      var dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now;
      if (!grab.on) {
        if (reduced) { if (snap !== null) { rot = snap; snap = null; } }
        else if (Math.abs(vel) > (dragged ? 18 : .5)) { rot += vel * dt; vel *= .94; }
        else if (dragged) { dragged = false; snap = rotFor(frontIndex()); }
        else if (snap !== null) { var d = snap - rot; rot += d * Math.min(1, dt * 7); if (Math.abs(d) < .03) { rot = snap; snap = null; holdUntil = now + 2400; } }
        else { spin += ((hover < 0 && !held && now > holdUntil ? 1 : 0) - spin) * Math.min(1, dt * 3); rot += speed * spin * dt; }
      }
      paint();
      if (ptr && now - hitT > 120) { hitT = now; hitTest(); }
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting;
      if (visible && !was) requestAnimationFrame(tick);
      syncVideo();
    }, { threshold: .2 }).observe(host);

    var setHover = function (k) { if (k === hover) return; if (cards[hover]) cards[hover].classList.remove('is-hover'); hover = k; if (k >= 0) cards[k].classList.add('is-hover'); syncVideo(); };
    host.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      grab.on = true; grab.x = grab.x0 = e.clientX; grab.el = e.target; vel = 0; snap = null; dragged = false;
      try { host.setPointerCapture(e.pointerId); } catch (_) {}
    });
    var ptr = null, hitT = 0;   // 12.12: курсор стоит, кольцо плывёт — подпись всё равно появляется
    var hitTest = function () { if (!ptr || grab.on || !fine) return; var el = document.elementFromPoint(ptr.x, ptr.y), c = el && el.closest('.rc'), k = c ? cards.indexOf(c) : -1; if (k >= 0 && +cards[k].style.opacity < .6) k = -1; setHover(k); };
    host.addEventListener('pointermove', function (e) {
      ptr = { x: e.clientX, y: e.clientY };
      if (grab.on) { var d = (e.clientX - grab.x) * .2; grab.x = e.clientX; if (Math.abs(e.clientX - grab.x0) > 6) { dragged = true; closeCard(); } rot += d; vel = d * 60; return; }
      if (!fine) return;
      var c = e.target.closest('.rc'), k = c ? cards.indexOf(c) : -1;
      if (k >= 0 && +cards[k].style.opacity < .6) k = -1;   // растаявшие по краям не считаем
      setHover(k);
    });
    var up = function (e) {
      if (!grab.on) return; grab.on = false;
      try { host.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!dragged && e.type === 'pointerup' && grab.el) {
        var badge = grab.el.closest('.who'), c = grab.el.closest('.rc'), k = c ? cards.indexOf(c) : -1;
        if (badge && +getComputedStyle(badge).opacity > .5) openCard(badge);
        else if (k >= 0 && k !== front && !(fine && k === hover)) goTo(k);
        else if (k >= 0 && window.gdLightbox) { if (vids[k]) vids[k].pause(); window.gdLightbox(k % n); }   // 11.12: клик по ролику — просмотр во весь экран
      }
      grab.el = null;
    };
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    host.addEventListener('pointerleave', function () { ptr = null; if (!grab.on) setHover(-1); });
    host.addEventListener('dragstart', function (e) { e.preventDefault(); });
    rl.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { shift(+b.dataset.go); }); });
    host.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') shift(1); else if (e.key === 'ArrowLeft') shift(-1); });

    // карточка партнёра — над плашкой; кольцо стоит, пока она открыта
    var openCard = function (badge) {
      var b = badge.getBoundingClientRect(), r = rl.getBoundingClientRect();
      card.hidden = false; held = true;
      var w = card.offsetWidth, h = card.offsetHeight;
      card.style.left = Math.max(12, Math.min(r.width - w - 12, b.left - r.left + b.width / 2 - w / 2)) + 'px';
      card.style.top = Math.max(12, b.top - r.top - h - 10) + 'px';
    };
    var closeCard = function () { if (!card.hidden) { card.hidden = true; held = false; } };
    document.addEventListener('pointerdown', function (e) { if (!card.hidden && !card.contains(e.target) && !e.target.closest('.who')) closeCard(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(); });

    var lw = innerWidth;
    addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; layout(); painted = null; paint(); closeCard(); });
  }

  // ── 2½ · Магнит экранов — только ПК с мышью или тачпадом (на телефонах и планшетах выключено).
  // 11.12: каждый блок — свой экран, как уровень в игре. Пока человек крутит, мы ничего не трогаем.
  // Прокрутка затихла (140 мс), и край соседнего блока заехал на экран меньше чем на 40 % — мягко доезжаем:
  // вниз — до верха следующего блока, вверх — до низа предыдущего. Любое касание колеса, клавиш или мыши во время доезда — отдаём управление сразу.
  var secs = [].slice.call(document.querySelectorAll('body > section, main > section'));
  // 12.12: по умолчанию — встроенная привязка браузера (scroll-snap proximity, класс .snap в v7.css): её считает браузер
  // отдельно от скриптов, она не спорит с инерцией тачпада и не подлагивает. Прежний JS-магнит — по ссылке ?mg=js.
  var mg = (location.search.match(/[?&]mg=(\w+)/) || [])[1], jsMag = mg === 'js';
  if (secs.length > 1 && fine && !reduced && mg === 'css') root.classList.add('snap');   // встроенная привязка: залипает на колесе мыши — только для сравнения
  // 12.12 · Лёгкий доводчик (по умолчанию). Пока человек листает — не вмешиваемся вообще: никаких перехватов колеса, браузер крутит сам.
  // Прокрутка полностью остановилась — если край блока совсем рядом (только по ходу движения, до ¼ экрана; назад — никогда), доезжаем
  // встроенной плавной прокруткой браузера. Далеко не тянем никогда.
  if (secs.length > 1 && fine && !reduced && mg === 'soft') (function () {
    var desk = matchMedia('(min-width: 1024px)'), lastY = scrollY, dir = 0, t = 0, mine = false;
    var targets = function () {
      var vh = innerHeight, out = [];
      secs.forEach(function (s) { var top = s.getBoundingClientRect().top + scrollY, h = s.offsetHeight; out.push(top); if (h > vh * 1.1) out.push(top + h - vh); });
      return out;
    };
    var settle = function () {
      if (mine) { mine = false; return; }
      if (!desk.matches || root.classList.contains('pl-on') || root.classList.contains('ov-lock') || document.querySelector('.is-drag')) return;
      var y = scrollY, vh = innerHeight, best = null, bd = 1e9;
      // 15.12: у самого верха (там меню) и у самого низа страницы не доводим — после «отскока» тачпада направление менялось, и страницу утягивало вниз от меню
      if (y < vh * .5 || y > document.documentElement.scrollHeight - vh - 4) return;
      targets().forEach(function (ty) {
        var d = ty - y, ad = Math.abs(d); if (ad < 3) { best = null; bd = -1; return; }
        if (bd < 0) return;
        var lim = (d > 0) === (dir > 0) ? vh * .25 : 0;   // назад — никогда
        if (ad <= lim && ad < bd) { best = ty; bd = ad; }
      });
      if (best !== null && bd > 0) { mine = true; scrollTo({ top: best, behavior: 'smooth' }); }
    };
    addEventListener('scroll', function () {
      var y = Math.max(0, scrollY); if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
      clearTimeout(t); t = setTimeout(settle, 180);
    }, { passive: true });
    if ('onscrollend' in window) addEventListener('scrollend', function () { clearTimeout(t); settle(); }, { passive: true });
  })();
  if (secs.length > 1 && fine && !reduced && jsMag) (function () {
    var desk = matchMedia('(min-width: 1024px)'), lastY = scrollY, dir = 0, busy = false, raf = 0, t = 0;
    // 12.12: кривая «с хода» (только торможение) — человек уже в движении, разгон в начале доезда ощущался как подлагивание
    var ease = function (k) { return 1 - Math.pow(1 - k, 3); };
    var stop = function () { if (!busy) return; cancelAnimationFrame(raf); busy = false; lastY = scrollY; };
    var glide = function (y) {
      var y0 = scrollY, d = y - y0, dur = Math.max(380, Math.min(640, Math.abs(d) * 1.1)), t0 = performance.now();
      if (Math.abs(d) < 2) return; busy = true;
      var step = function (now) {
        var k = Math.min(1, (now - t0) / dur);
        scrollTo({ top: y0 + d * ease(k), behavior: 'instant' });
        if (k < 1) raf = requestAnimationFrame(step); else { busy = false; lastY = scrollY; clearTimeout(t); }
      };
      raf = requestAnimationFrame(step);
    };
    // 12.12: магнит работает только ПО НАПРАВЛЕНИЮ движения и никогда не тянет назад — раньше при медленном уходе из блока
    // его возвращало обратно («подлагивает, когда хочешь уйти»). Во время доезда: жест в обратную сторону или новый жест — сразу отдаём
    // управление; хвост инерции в ту же сторону гасим, чтобы не перелетать.
    var lastAbs = 0;
    addEventListener('wheel', function (e) {
      var a = Math.abs(e.deltaY), sg = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      if (busy) {
        if (sg && sg !== dir) { stop(); dir = sg; lastAbs = a; return; }
        if (a > lastAbs * 1.5 + 6) { stop(); lastAbs = a; return; }
        e.preventDefault(); lastAbs = a; return;
      }
      if (sg) dir = sg;
      if (a > 0 && a <= 8 && a < lastAbs) settle();   // инерция тачпада затухает — подхватываем, не дожидаясь остановки
      lastAbs = a;
    }, { passive: false });
    ['touchstart', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, stop, { passive: true }); });
    // вниз: следующий блок заехал на экран больше чем на 12 % — доводим до его верха;
    // вверх: предыдущий показался больше чем на 12 % — доводим до его верха (высокий блок — до его низа). Меньше 12 % — не трогаем.
    var settle = function () {
      if (busy || !desk.matches || root.classList.contains('pl-on') || root.classList.contains('ov-lock') || document.querySelector('.is-drag')) return;
      var vh = innerHeight;
      for (var k = 1; k < secs.length; k++) {
        var top = secs[k].getBoundingClientRect().top;
        if (top <= 2 || top >= vh - 2) continue;
        var f = top / vh;
        if (dir > 0 && f < .88) return glide(scrollY + top);
        if (dir < 0 && f > .12) { var ph = secs[k - 1].offsetHeight; return glide(scrollY + top - (ph > vh * 1.1 ? vh : ph)); }
        return;
      }
    };
    var onIdle = function () { lastAbs = 0; settle(); };
    addEventListener('scroll', function () {
      if (busy) return;
      var y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
      clearTimeout(t); t = setTimeout(onIdle, 110);
    }, { passive: true });
    if ('onscrollend' in window) addEventListener('scrollend', function () { if (!busy) { clearTimeout(t); onIdle(); } });
  })();

  // ── 3 · Доска: three.js грузится, только когда блок подъезжает к экрану
  var bd = document.querySelector('.bd'), stage = bd && bd.querySelector('[data-board]');
  if (bd && stage) {
    var ui = { color: 'graphite', light: 'day' };
    var pick = function (sel, attr, key, cb) {
      bd.querySelectorAll(sel).forEach(function (b) {
        b.addEventListener('click', function () {
          bd.querySelectorAll(sel).forEach(function (x) { x.classList.toggle('is-on', x === b); });
          ui[key] = b.getAttribute(attr); if (ui[cb]) ui[cb](ui[key]);
        });
      });
    };
    pick('[data-color]', 'data-color', 'color', 'onColor');
    pick('[data-light]', 'data-light', 'light', 'onLight');
    // пока доску держат — подсказка с пальчиком гаснет
    stage.addEventListener('pointerdown', function () { bd.classList.add('is-drag'); });
    addEventListener('pointerup', function () { bd.classList.remove('is-drag'); });
    var booted = false, boot3 = function () {
      if (booted) return; booted = true; io.disconnect();
      import(BOARD).then(function (m) { return m.initBoard(stage, ui); }).then(function () { bd.classList.add('is-3d'); }).catch(function (e) { console.warn('3D недоступно', e); });
    };
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) boot3(); }, { rootMargin: '600px 0px' });
    io.observe(bd);
    // 12.12: на ПК доску собираем заранее, пока смотрят первый экран — сборка шейдеров на прокрутке давала заминку 80–120 мс
    if (fine && innerWidth >= 1024) {
      var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1200); };
      var go3 = function () { idle(boot3, { timeout: 2500 }); };
      // 26.12: вторая доска собиралась ещё во время прелоадера — первая от этого дёргалась в руке на 100 %. Теперь — через 2,6 с после него
      var later = function () { if (root.classList.contains('pl-on') && !root.classList.contains('pl-leaving')) document.addEventListener('pl:done', function () { setTimeout(go3, 2600); }, { once: true }); else go3(); };
      if (document.readyState === 'complete') later(); else addEventListener('load', later);
    }
  }

  // ── 4–5 · Ленты карточек (тесты, «Для кого») — стрелки и перетаскивание мышью (на телефоне — обычная прокрутка пальцем)
  document.querySelectorAll('[data-row]').forEach(function (row) {
    var sec = row.closest('section');
    // доводка к ближайшей карточке; у самого края — остаёмся на краю
    var snap = function () { var w = stepW(), max = row.scrollWidth - row.clientWidth, x = row.scrollLeft; row.scrollTo({ left: x >= max - 2 ? max : Math.round(x / w) * w, behavior: 'smooth' }); };
    var stepW = function () { var c = row.querySelector('.pk'); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 16) : 300; };
    var pv = sec.querySelector('.row__prev'), nx = sec.querySelector('.row__next');
    if (pv) pv.addEventListener('click', function () { row.scrollBy({ left: -stepW(), behavior: 'smooth' }); });
    if (nx) nx.addEventListener('click', function () { row.scrollBy({ left: stepW(), behavior: 'smooth' }); });
    if (fine) {
      var dx0 = 0, sx0 = 0, down = false, moved = false;
      row.addEventListener('pointerdown', function (e) { if (e.button) return; down = true; moved = false; dx0 = e.clientX; sx0 = row.scrollLeft; });
      addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - dx0; if (!moved && Math.abs(d) > 5) { moved = true; row.classList.add('is-drag'); } if (moved) row.scrollLeft = sx0 - d; });
      addEventListener('pointerup', function () { if (!down) return; down = false; if (moved) { row.classList.remove('is-drag'); snap(); } });
      row.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    }
    // 12.12: колёсико и тачпад ленту не листают (из-за этого карточки дёргались при прокрутке страницы) — только зажатая мышь и стрелки
  });
  // ── 4 · Тесты: 3D-карусель во весь экран (по мотивам кольца роликов). Сама: карточка встаёт вперёд и держится ~4 с со стеклянным сообщением, потом плавно — следующая.
  // Наведение мышью — сообщение и видео на этой карточке, листание на паузе. Тянуть мышью или пальцем — крутится, после броска докручивается до ближайшей
  if (/[?&]tst=row\b/.test(location.search)) { var trs = document.getElementById('test'); if (trs) trs.classList.add('is-row'); }
  var th = document.querySelector('[data-tring]');
  if (th && !document.getElementById('test').classList.contains('is-row')) (function () {
    var src = [].slice.call(th.querySelectorAll('.tring__src li')), n = src.length, count = n * 3, step = 360 / count, CW, CH, R;
    var tilt = document.createElement('div'); tilt.className = 'tring__tilt';
    var arc = document.createElement('div'); arc.className = 'tring__arc'; tilt.appendChild(arc); th.appendChild(tilt);
    var cards = [], vids = [];
    for (var i = 0; i < count; i++) {
      var s = src[i % n], c = document.createElement('div'); c.className = 'tq';
      c.innerHTML = '<img src="' + s.dataset.p + '" alt="" draggable="false" decoding="async"><div class="tm"><b>' + s.dataset.t + '</b><p>' + s.dataset.d + '</p><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></i></div>';
      var dim = document.createElement('i'); dim.className = 'tq__dim'; c.appendChild(dim); c._dim = dim;
      arc.appendChild(c); cards.push(c); vids.push(null);
    }
    var layout = function () {
      var small = innerWidth < 900;
      // 11.12: по высоте экрана — видимая часть карточки (90%) влезает от заголовка до низа экрана; низкий экран → карточки компактнее
      var sec = th.closest('section'), off = sec ? th.getBoundingClientRect().top - sec.getBoundingClientRect().top : 300;
      // 12.12: карточки видны целиком, под каруселью воздух (её просьба: «как будто обрезаются внизу»)
      var air = small ? 40 : Math.round(64 * Math.min(innerWidth / 1440, innerHeight / 900));
      var navH = 40 + (small ? 24 : Math.round(32 * Math.min(innerWidth / 1440, innerHeight / 900)));   // 17.12: под каруселью стрелки
      var fitH = Math.round((innerHeight - off - air - navH) * 3 / 4);
      CW = small ? Math.round(Math.min(innerWidth * .8, 400, Math.max(260, innerHeight * .44))) : Math.round(Math.max(240, Math.min(620 * Math.max(1, Math.min(innerWidth / 1440, innerHeight / 900)), innerWidth * .31, innerHeight * .64, fitH)) * .94)   // на 4К потолок растёт вместе с экраном;
      CH = Math.round(CW * 4 / 3);
      R = Math.round((CW + CW * (small ? .07 : .06)) / (2 * Math.sin(Math.PI / count)));
      th.style.height = (CH + air) + 'px';   // 12.12: низ карточек больше не уходит за край — под ними воздух   // 11.12: срез снизу меньше — доска в кадре видна   // низ карточек уходит за край блока
      th.style.setProperty('--ch', CH + 'px'); th.style.perspective = (small ? 1500 : 2400) + 'px';
      arc.style.width = CW + 'px'; arc.style.height = CH + 'px';
      cards.forEach(function (c, k) { c.style.transform = 'rotateY(' + (k * step) + 'deg) translateZ(' + R + 'px)'; });
    };
    layout();
    var rot = 0, vel = 0, last = 0, visible = false, snap = null, front = -1, hover = -1, holdT = 0, dragged = false, msg = -1;
    var grab = { on: false, x: 0, x0: 0 };
    var norm = function (f) { f %= 360; return f < 0 ? f + 360 : f; };
    var frontIndex = function () { var b = 0, bt = 999; for (var k = 0; k < count; k++) { var f = norm(rot + k * step), t = f > 180 ? 360 - f : f; if (t < bt) { bt = t; b = k; } } return b; };
    var rotFor = function (k) { var f = norm(rot + k * step); if (f > 180) f -= 360; return rot - f; };
    var setMsg = function (k) { if (k === msg) return; if (cards[msg]) cards[msg].classList.remove('is-msg'); msg = k; if (k >= 0) cards[k].classList.add('is-msg'); };
    var syncVideo = function () {
      var on = hover >= 0 ? hover : (snap === null && !grab.on ? front : -1);
      vids.forEach(function (v, k) { if (v && (k !== on || !visible)) { v.pause(); if (k !== on) { v.removeAttribute('src'); v.load(); v.remove(); vids[k] = null; } } });
      if (on < 0 || !visible || reduced) return;
      var v = vids[on];
      if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.addEventListener('timeupdate', function () { var t = this.currentTime; if (t < (this._t || 0) - .5) this._done = true; this._t = t; }); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.poster = src[on % n].dataset.p; v.src = src[on % n].dataset.v; cards[on].insertBefore(v, cards[on].children[1]); vids[on] = v; }
      if (v.paused) { try { v.currentTime = 0; } catch (e) {} v._done = false; v._t = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    };
    var painted = null;
    var paint = function () {
      if (painted === rot) return; painted = rot;
      arc.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + rot + 'deg)';
      for (var k = 0; k < count; k++) {
        var el = cards[k], f = norm(rot + k * step), t = f > 180 ? 360 - f : f;
        if (t > 95) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
        if (el.style.visibility === 'hidden') el.style.visibility = '';
        var d = Math.min(1, Math.max(0, (t - 14) / 70)), dm = (d * d * .78).toFixed(2); if (el._dm !== dm) { el._dm = dm; el._dim.style.opacity = dm; }   // 12.12: без CSS-переменной — без пересчёта стилей каждый кадр
      }
      var fi = frontIndex(); if (fi !== front) { if (front >= 0) cards[front].classList.remove('is-front'); front = fi; cards[fi].classList.add('is-front'); }
    };
    rot = -n * step; paint();
    var HOLD = 4.2;   // сколько стоит карточка с сообщением, с
    var tick = function (now) {
      if (!visible) { last = 0; return; }
      var dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now;
      if (!grab.on) {
        if (Math.abs(vel) > 15) { rot += vel * dt; vel *= .93; }
        else if (dragged) { dragged = false; vel = 0; snap = rotFor(frontIndex()); }
        else if (snap !== null) { var d = snap - rot; rot += d * Math.min(1, dt * (reduced ? 99 : 2.6)); if (Math.abs(d) < .05) { rot = snap; snap = null; holdT = 0; syncVideo(); } }
        else if (hover < 0 || hover === front) { /* 17.12: курсор на передней карточке больше не держит карусель — ролик досмотрели, хоп, следующий */ holdT += dt; var fv = vids[front]; if (holdT > HOLD && !reduced && (!fv || fv._done || holdT > 30)) {   // 15.12: карусель ждёт, пока ролик на передней карточке досмотрят до конца
 snap = rotFor(front) - step; setMsg(-1); hover = -1; syncVideo(); } }
      }
      paint();
      if (ptr && now - hitT > 120) { hitT = now; hitTest(); }
      setMsg(hover >= 0 ? hover : (snap === null && !grab.on && holdT > .25 ? front : -1));
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (es) { var was = visible; visible = es[0].isIntersecting; if (visible && !was) { holdT = 0; requestAnimationFrame(tick); } syncVideo(); }, { threshold: .25 }).observe(th);
    var setHover = function (k) { if (k === hover) return; var keep = (k === front && hover < 0) || (k < 0 && hover === front); hover = k; if (!keep) { holdT = 0; syncVideo(); } };
    th.addEventListener('pointerdown', function (e) { if (e.button) return; grab.on = true; grab.x = grab.x0 = e.clientX; vel = 0; snap = null; dragged = false; setMsg(-1); try { th.setPointerCapture(e.pointerId); } catch (_) {} });
    var ptr = null, hitT = 0;   // 12.12: подпись появляется и когда мышь стоит, а карточка подъезжает под курсор
    var hitTest = function () { if (!ptr || grab.on || !fine) return; var el = document.elementFromPoint(ptr.x, ptr.y), c = el && el.closest('.tq'), k = c ? cards.indexOf(c) : -1; if (k >= 0) { var f = norm(rot + k * step), t = f > 180 ? 360 - f : f; if (t > 40) k = -1; } setHover(k); };
    th.addEventListener('pointerenter', function (e) { ptr = { x: e.clientX, y: e.clientY }; hitTest(); });
    th.addEventListener('pointermove', function (e) {
      ptr = { x: e.clientX, y: e.clientY };
      if (grab.on) { var d = (e.clientX - grab.x) * .14; grab.x = e.clientX; if (Math.abs(e.clientX - grab.x0) > 6) { dragged = true; if (hover >= 0) setHover(-1); } rot += d; vel = d * 60; return; }
      if (!fine) return;
      var c = e.target.closest('.tq'), k = c ? cards.indexOf(c) : -1;
      if (k >= 0) { var f = norm(rot + k * step), t = f > 180 ? 360 - f : f; if (t > 40) k = -1; }   // дальние, затенённые — не считаем
      setHover(k);
    });
    var up = function (e) {
      if (!grab.on) return; grab.on = false; try { th.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!dragged) { var c = e.target.closest && e.target.closest('.tq'), k = c ? cards.indexOf(c) : -1; if (k >= 0 && k !== front && !(fine && k === hover)) { setHover(-1); snap = rotFor(k); } else if (k >= 0 && window.gdLightbox) { if (vids[k]) vids[k].pause(); window.gdLightbox(k % n, 'test'); return; } }   // 24.12: нажатие на тест — просмотр во весь экран
      else if (Math.abs(vel) <= 15) { dragged = false; snap = rotFor(frontIndex()); }
      syncVideo();
    };
    th.addEventListener('pointerup', up); th.addEventListener('pointercancel', up);
    th.addEventListener('pointerleave', function () { ptr = null; if (!grab.on) setHover(-1); });
    th.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var go = function (d) { setHover(-1); var base = snap !== null ? snap : rotFor(front); vel = 0; dragged = false; snap = base - d * step; setMsg(-1); syncVideo(); };
    th.parentNode.querySelectorAll('.tst__nav [data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go); }); });
    th.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { setHover(-1); snap = rotFor(front) + (e.key === 'ArrowRight' ? -step : step); setMsg(-1); } });
    var lw = innerWidth; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; layout(); painted = null; paint(); });
  })();

  if (/[?&]tst=light\b/.test(location.search)) { var tsec = document.getElementById('test'); if (tsec) tsec.classList.add('is-light'); }   // 11.12: светлый вариант блока тестов
  // видео тестов: играет одно — активное, с плашкой «Тест: …»; наведение мышью делает активным другое, на телефоне активно то, что в центре ленты
  var tRow = document.querySelector('.tst__row');
  if (tRow && document.getElementById('test').classList.contains('is-row') && 'IntersectionObserver' in window) (function () {
    var cards = [].slice.call(tRow.querySelectorAll('.tk')), cur = null, seen = false;
    var load = function (v) { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } };
    var act = function (c) {
      if (c === cur) return;
      if (cur) { cur.classList.remove('is-on'); cur.querySelector('video').pause(); }
      cur = c; if (!c) return;
      var v = c.querySelector('video'); load(v); c.classList.add('is-on');
      if (!reduced) { try { v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    };
    // блок на экране — включаем первое (или последнее выбранное) видео, ушёл — пауза
    new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.isIntersecting) { seen = true; cards.forEach(function (c) { var v = c.querySelector('video'); v.preload = 'metadata'; load(v); }); act(cur || cards[0]); }
      else if (cur) { var v = cur.querySelector('video'); v.pause(); cur.classList.remove('is-on'); cur = null; }
    }); }, { threshold: 0.25 }).observe(tRow);
    if (fine) cards.forEach(function (c) { c.addEventListener('pointerenter', function () { if (seen && !tRow.classList.contains('is-drag')) act(c); }); });
    else { var mio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && seen) act(e.target); }); }, { root: tRow, threshold: 0.7 }); cards.forEach(function (c) { mio.observe(c); }); }
  })();

  // ── 6 · Калькулятор — механика версии 5. Пороги бесплатной доставки: Казань 150 000 ₽ · 1 день, Россия 300 000 ₽ · 3 дня.
  // Заработок ≈ объём × 0,3 / 0,7 (дилерская цена до 30 % ниже рыночной) — ЗАМЕНИТЬ, когда будет точная маржа. Погонные метры — по data-ppm (цена 1 пог. м), пока нет цены — ХХ
  // 26.12: основной — новый калькулятор [data-calc2] (ниже, отдельным блоком). Прежний лежит в <template id="clc-old">: ?clc=old
  var oldC = document.getElementById('clc-old');
  if (oldC && /[?&]clc=(old|a)\b/.test(location.search)) { var c2 = document.getElementById('calc'), n2 = oldC.content.cloneNode(true).querySelector('section'); n2.id = 'calc'; c2.replaceWith(n2); }
  var calc = document.querySelector('[data-calc]');
  if (calc) (function () {
    var R = { kzn: { th: 150000, days: 'от 1 дня' }, ru: { th: 300000, days: 'от 3 дней' }, other: { th: 0, days: '' } };
    var MIN = 50000, MAX = 1500000, N = 24, region = 'kzn', shown = 0, raf = 0;
    var q = function (s) { return calc.querySelector(s); };
    var vol = q('[data-calc-vol]'), out = q('[data-calc-out]'), earn = q('[data-calc-earn]'), ship = q('[data-calc-ship]'), hint = q('[data-calc-hint]'), bar = q('[data-calc-bar]'), mark = q('[data-calc-mark]'), meters = q('[data-calc-m]'), box = vol.closest('.rng');
    if (!/[?&]clc=a\b/.test(location.search)) calc.classList.add('is-b');   // 11.12: выбран вариант Б — пилюли над суммой; прежний (пилюли под табличкой) — ?clc=a
    var buy = q('[data-calc-buy]'), sell = q('[data-calc-sell]'), earn2 = q('[data-calc-earn2]'), ship2 = q('[data-calc-ship2]'), m2 = q('[data-calc-m2]');   // 11.12: расшифровка на небе
    var ppm = parseFloat(calc.dataset.ppm) || 0;
    var fmt = function (n) { return String(Math.round(n)).replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    bar.innerHTML = new Array(N + 1).join('<i></i>');
    var sq = [].slice.call(bar.children);
    var tween = function (to) {
      cancelAnimationFrame(raf);
      if (reduced) { shown = to; earn.textContent = '≈ ' + fmt(to); return; }
      var from = shown, t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; earn.textContent = '≈ ' + fmt(Math.round(shown / 100) * 100); if (k < 1) raf = requestAnimationFrame(step); })(t0);
      clearTimeout(tween.t); tween.t = setTimeout(function () { cancelAnimationFrame(raf); shown = to; earn.textContent = '≈ ' + fmt(to); }, 600);
    };
    // 24.12: ступени — из калькулятора клиента (Grundeck_Partner.html): 28 % → 30 % (закупка дошла до 500 000 ₽) → 33 % (1 000 000 ₽) → 35 % (1 500 000 ₽).
    // У клиента ввод — сумма по РРЦ, у нас — сумма закупки. Порог по РРЦ пересчитан в закупку уже с новой скидкой: 500 000 / 0,72 × 0,70 и т. д.
    var TIERS = [[0, 28], [500000 / .72 * .70, 30], [1000000 / .70 * .67, 33], [1500000 / .67 * .65, 35]], tier = q('[data-calc-tier]');
    var rate = function (v) { return TIERS.reduce(function (a, x) { return v >= x[0] ? x[1] : a; }, 28); };
    var update = function () {
      var v = +vol.value, r = R[region], pc = rate(v), rrp = v / (1 - pc / 100), gain = Math.round((rrp - v) / 100) * 100, nx = TIERS.filter(function (x) { return x[0] > v; })[0];
      if (tier) tier.textContent = 'Скидка ' + pc + '%' + (nx ? ' · ещё ' + fmt(Math.ceil((nx[0] - v) / 10000) * 10000) + ' ₽ до ' + nx[1] + '%' : ' · максимальная');
      box.style.setProperty('--p', ((v - MIN) / (MAX - MIN)) * 100 + '%');
      out.textContent = fmt(v) + ' ₽';
      meters.textContent = '≈ ' + (ppm ? fmt(v / ppm) : 'ХХ') + ' пог. м доски';
      tween(gain);
      if (buy) { buy.textContent = fmt(v) + ' ₽'; sell.textContent = '≈ ' + fmt(v + gain) + ' ₽'; earn2.textContent = '≈ ' + fmt(gain) + ' ₽'; m2.textContent = meters.textContent.replace(/\s*доски$/, ''); }
      if (ship2) ship2.textContent = !r.th ? 'Доставка — рассчитаем' : v >= r.th ? 'Доставка ' + r.days + ' · 0 ₽' : 'Доставка ' + r.days + ' · платно';
      if (!r.th) { mark.hidden = true; sq.forEach(function (i) { i.classList.remove('is-on'); }); ship.textContent = 'Рассчитаем индивидуально'; hint.textContent = 'Подберём транспорт и срок под ваш город'; return; }
      mark.hidden = false;
      box.style.setProperty('--mark', ((r.th - MIN) / (MAX - MIN)) * 100 + '%');
      var on = Math.min(N, Math.round(v / r.th * N));
      sq.forEach(function (i, k) { i.classList.toggle('is-on', k < on); });
      if (v >= r.th) { ship.textContent = 'Бесплатно · ' + r.days; hint.textContent = ''; }   // 11.12: порог пройден — без лишней строки
      else { ship.textContent = 'Платно · ' + r.days; hint.textContent = 'Бесплатно от ' + fmt(r.th) + ' ₽'; }
    };
    vol.addEventListener('input', update);
    calc.querySelectorAll('[data-calc-region] button').forEach(function (b) {
      b.addEventListener('click', function () { calc.querySelectorAll('[data-calc-region] button').forEach(function (x) { x.classList.toggle('is-on', x === b); }); region = b.dataset.r; update(); });
    });
    update();
  })();
})();

/* ═════ 11.12 · оверлеи: просмотр роликов, форма заявки, мобильное меню ═════ */
(function () {
  var root = document.documentElement, last = null;
  var open = function (ov) { last = document.activeElement; ov.hidden = false; root.classList.add('ov-lock'); requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('is-on'); }); }); };
  var close = function (ov, after) { if (ov.hidden) return; ov.classList.remove('is-on'); setTimeout(function () { ov.hidden = true; root.classList.remove('ov-lock'); if (after) after(); if (last && last.focus) last.focus({ preventScroll: true }); }, 650); };

  // просмотр ролика
  var lb = document.getElementById('lb'), src = [].slice.call(document.querySelectorAll('.ring__src li'));
  if (lb && src.length) {
    var v = lb.querySelector('video'), cap = lb.querySelector('[data-lb-t]'), cur = 0;
    // 24.12: два набора — ролики партнёра и тесты; на телефоне снизу карточка «чей ролик и как связаться»
    var P = { ava: '../v8/img/partners/ava-bulat.webp', n: 'Терраса №1', d: 'Партнёр GRÜNDECK · Казань', act: '<a href="https://t.me/terrasa_nomer1" target="_blank" rel="noopener">Написать<svg><use href="#tg"/></svg></a><a href="tel:+79173944456">Позвонить<svg><use href="#out"/></svg></a>' };
    var SETS = { reel: src.map(function (li) { return { v: li.dataset.v, p: li.dataset.p, t: li.textContent.trim(), w: P }; }),
      test: [].map.call(document.querySelectorAll('.tring__src li'), function (li) { return { v: li.dataset.v, p: li.dataset.p, t: li.dataset.t, w: P }; }) }, set = SETS.reel;
    var bar = lb.querySelector('.lb__bar'), snd = lb.querySelector('.lb__snd'), $ = function (s) { return lb.querySelector(s); };
    var sound = function () { snd.setAttribute('aria-pressed', String(!v.muted)); };
    var show = function (k) {   // смена ролика — склейка, без наплыва
      cur = (k + set.length) % set.length; var it = set[cur]; v.poster = it.p; v.src = it.v; v.muted = false;
      cap.textContent = 'Партнёр · ' + it.t.replace(/\u00a0/g, ' ');
      $('.lb__t').textContent = it.t; $('.lb__who img').src = it.w.ava; $('.lb__who b').textContent = it.w.n; $('.lb__who small').textContent = it.w.d; $('.lb__act').innerHTML = it.w.act;
      bar.innerHTML = set.map(function (x, i) { return '<i' + (i < cur ? ' class="is-done"' : '') + '></i>'; }).join('');
      var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play(); }); sound();
    };
    v.addEventListener('timeupdate', function () { var i = bar.children[cur]; if (i && v.duration) i.style.setProperty('--v', v.currentTime / v.duration); });
    v.addEventListener('volumechange', sound);
    snd.addEventListener('click', function () { v.muted = !v.muted; });
    window.gdLightbox = function (k, name) { set = SETS[name] || SETS.reel; open(lb); show(k); };
    var shut = function () { close(lb, function () { v.pause(); v.removeAttribute('src'); v.load(); }); };
    lb.querySelectorAll('[data-lb]').forEach(function (b) { b.addEventListener('click', function () { show(cur + +b.dataset.lb); }); });
    lb.querySelector('[data-close]').addEventListener('click', shut);
    lb.addEventListener('click', function (e) { if (e.target === lb) shut(); });
    var ty0 = 0; lb.addEventListener('touchstart', function (e) { ty0 = e.touches[0].clientY; }, { passive: true }); lb.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - ty0 > 110) shut(); });   // смахнуть вниз — закрыть
    v.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
    document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') shut(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
    var sx = 0; v.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
  }

  // форма — один шаблон, тексты по офферу
  // 12.12: мини-образцы цвета в карточке «Образцы» — наведение или нажатие показывает название
  document.querySelectorAll('.dc__sw').forEach(function (g) {
    var nm = g.parentElement.querySelector('.dc__swn');
    var pick = function (b) { g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); }); if (nm) nm.textContent = b.dataset.n; };
    g.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('mouseenter', function () { pick(b); }); });
  });
  // 12.12: ссылки-заглушки (MAX, политика) пока без адреса — не прыгаем наверх и не сбрасываем карточку каталога
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#"]'); if (a && !a.dataset.form && !a.matches('.hd__logo, .ft__logo')) e.preventDefault(); });
  // ── Куда уходят заявки: 16.12 — через почтальона send.php на сервере (ключ бота в .env рядом с public_html, в коде его нет).
  // На GitHub Pages сервера нет (POST → 405) — человек видит ошибку с телефоном и Telegram, чтобы заявка не потерялась молча. Показать экран «Спасибо»: ?demo=1
  var fm = document.getElementById('form');
  if (fm) {
    var O = {
      calc: ['Расчёт', 'Точный расчёт заработка', 'Менеджер посчитает цену, доставку и заработок под ваш объём.'],
      samples: ['Образцы', 'Получить образцы', 'Покажем цвета и фактуры доски вживую — до закупки.'],
      dealer: ['Дилерам', 'Стать дилером', 'Расскажем условия и\u00a0цены для\u00a0вашего города.'],
      other: ['Другой бизнес', 'Подберём условия', 'Расскажите, чем занимаетесь, — подберём условия под вашу задачу.'],
      delivery: ['Доставка', 'Посчитать доставку', 'Подберём транспорт и срок под ваш город и объём.'],
      docs: ['Документы', 'Запросить документы', 'Пришлём сертификаты, технический лист и руководство по монтажу.']
    };
    var f = fm.querySelector('form'), thx = fm.querySelector('.fm__thx'), chip = fm.querySelector('[data-fm-chip]');
    // 11.12: ответ Булата после отправки — по офферу, с повышением ценности (без выдуманных цифр: склад в Казани, −30 % — из сайта)
    var bm = fm.querySelector('[data-fm-bm]'), bmTxt = fm.querySelector('[data-fm-msg]');
    var M = {
      calc: 'Посчитаем закупку под ваш объём: цену, доставку со&nbsp;склада в&nbsp;Казани и&nbsp;ваш заработок. Пришлём расчёт с&nbsp;вариантами цветов&nbsp;— останется выбрать.',
      samples: 'Соберём образцы всех цветов&nbsp;— Орех, Шоколад, Графит, Пепел&nbsp;— и&nbsp;согласуем доставку. Вживую видно фактуру и&nbsp;торец: так проще показать доску клиенту.',
      dealer: 'Расскажем дилерские условия для&nbsp;вашего города: цену до&nbsp;−35% к&nbsp;розничной, доставку и&nbsp;как передаём вам заявки покупателей из&nbsp;региона.',
      other: 'Разберём вашу задачу и&nbsp;предложим формат: закупка, образцы, совместные объекты. Подберём то, что выгодно именно вам.',
      delivery: 'Подберём транспорт и&nbsp;срок под&nbsp;ваш город и&nbsp;объём и&nbsp;посчитаем доставку со&nbsp;склада в&nbsp;Казани.',
      docs: 'Соберём документы, которые нужны вам или&nbsp;вашему клиенту: сертификаты, технический лист, руководство по&nbsp;монтажу. Пришлём одним письмом.'
    };
    var set = function (key) {
      var o = O[key] || O.calc;
      fm.querySelector('[data-fm-kick]').textContent = o[0]; fm.querySelector('[data-fm-h]').textContent = o[1]; fm.querySelector('[data-fm-p]').textContent = o[2];
      var c = document.querySelector('[data-calc], [data-calc2]'), r = c && c.querySelector('[data-calc-region] .is-on'), vo = c && c.querySelector('[data-calc-out]');
      chip.hidden = !(key === 'calc' && r && vo); if (!chip.hidden) chip.textContent = r.textContent.replace(/\s+/g, ' ') + ' · ' + vo.textContent;
      bm.hidden = true; fm.classList.remove('is-thx');
      f.hidden = false; thx.hidden = true; f.dataset.offer = key;
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href="#form"], [data-form]'); if (!a || fm.contains(a)) return;
      e.preventDefault(); set(a.dataset.form);
      // 12.12: «Стать партнёром в Перми» — город уже выбран на карте, второй раз его не спрашиваем
      var ci = f.querySelector('[name="city"]'), cl = ci && ci.closest('.fm__l'), city = a.dataset.city;
      if (ci) { ci.value = city || ''; cl.hidden = !!city; }
      if (a.dataset.who) fm.querySelectorAll('.fm__seg button').forEach(function (b) { b.classList.toggle('is-on', b.dataset.who === a.dataset.who); });   // 12.12: «Ваш бизнес» из блока «Станьте дилером»
      if (city) { fm.querySelector('[data-fm-h]').innerHTML = 'Стать партнёром ' + (window.GD_IN && window.GD_IN[city] || 'в&nbsp;' + city); chip.hidden = false; chip.textContent = 'Город · ' + city; }
      open(fm);
      setTimeout(function () { var i = f.querySelector('input'); if (i && matchMedia('(pointer: fine)').matches) i.focus({ preventScroll: true }); }, 400);
    });
    var shutF = function () { close(fm); };
    fm.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', shutF); });
    fm.addEventListener('click', function (e) { if (e.target === fm) shutF(); });
    document.addEventListener('keydown', function (e) { if (!fm.hidden && e.key === 'Escape') shutF(); });
    fm.querySelectorAll('.fm__seg button').forEach(function (b) { b.addEventListener('click', function () { fm.querySelectorAll('.fm__seg button').forEach(function (x) { x.classList.toggle('is-on', x === b); }); }); });
    var tel = f.elements.tel;
    tel.addEventListener('input', function () {   // маска +7 (XXX) XXX-XX-XX
      var d = tel.value.replace(/\D/g, '').replace(/^[78]/, '').slice(0, 10), o = '+7';
      if (d.length) o += ' (' + d.slice(0, 3); if (d.length >= 3) o += ') ' + d.slice(3, 6); if (d.length >= 6) o += '-' + d.slice(6, 8); if (d.length >= 8) o += '-' + d.slice(8, 10);
      tel.value = d.length ? o : '';
    });
    f.addEventListener('input', function (e) { var l = e.target.closest('.fm__l, .fm__ok'); if (l) l.classList.remove('is-err'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      if (!f.elements.name.value.trim()) bad.push(f.elements.name);
      if (tel.value.replace(/\D/g, '').length < 11) bad.push(tel);
      if (!f.elements.ok.checked) bad.push(f.elements.ok);
      bad.forEach(function (i) { i.closest('.fm__l, .fm__ok').classList.add('is-err'); });
      if (bad.length) { if (bad[0].focus) bad[0].focus(); return; }
      var nm = f.elements.name.value.trim().split(/\s+/)[0], key = f.dataset.offer || 'calc';
      // 16.12: заявка уходит почтальону send.php, он собирает сообщение и шлёт в Telegram. Не дошло — показываем ошибку и телефон, данные в форме остаются.
      var who = fm.querySelector('.fm__seg .is-on'), btn = f.querySelector('.fm__btn'), err = f.querySelector('.fm__err');
      var data = { offer: (O[key] || O.calc)[1], name: f.elements.name.value.trim(), tel: tel.value, city: f.elements.city.value.trim(), who: who ? who.dataset.who : '',
        calc: key === 'calc' && !chip.hidden ? chip.textContent : '', page: location.href.split('#')[0], website: f.elements.website ? f.elements.website.value : '' };
      var demo = /[?&]demo=1/.test(location.search);
      btn.disabled = true; if (err) err.hidden = true;
      fetch('send.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return demo && [404, 405, 501].indexOf(r.status) > -1 ? { demo: true } : r.json(); })   // 25.12: сервера нет — честная ошибка с телефоном; «Спасибо» без отправки только в показе ?demo=1
        .then(function (j) { btn.disabled = false; if (!j.demo && !j.ok) throw new Error(j.error); if (window.gdSent) window.gdSent(done); else done(); })
        .catch(function () {
          btn.disabled = false;
          if (!err) { err = document.createElement('p'); err.className = 'fm__err'; btn.after(err); }
          err.innerHTML = 'Не получилось отправить. Позвоните нам: <a href="tel:+79173944456">+7&nbsp;917&nbsp;394‑44‑56</a> или&nbsp;напишите в&nbsp;<a href="https://t.me/terrasa_nomer1" target="_blank" rel="noopener">Telegram</a>.'; err.hidden = false;
        });
    });
    var done = function () {
      var nm = f.elements.name.value.trim().split(/\s+/)[0], key = f.dataset.offer || 'calc';
      fm.querySelector('[data-fm-kick]').textContent = 'Заявка принята';
      fm.querySelector('[data-fm-h]').textContent = nm ? 'Спасибо, ' + nm + '!' : 'Спасибо!';
      fm.querySelector('[data-fm-p]').textContent = 'Наша команда свяжется с вами в рабочее время.';
      chip.hidden = true; bmTxt.innerHTML = (M[key] || M.calc) + '<br><br>А пока посмотрите, как доска выглядит на&nbsp;реальных объектах: собрали для&nbsp;вас несколько кейсов.';
      bm.hidden = false; fm.classList.add('is-thx');
      f.hidden = true; thx.hidden = false; f.reset();
    };
  }

  // мобильное меню
  var mb = document.querySelector('.mb'), mm = document.getElementById('mm');
  // 22.12: телефон — кнопка меню уходит, пока листаем вниз (не наезжает на заголовки), и возвращается при движении вверх
  if (mb) (function () {
    var y0 = scrollY, darks = [].slice.call(document.querySelectorAll('.hero, .rl, .tst, .ft')), tone = function () { var hr = document.querySelector('.hero'); mb.classList.toggle('is-glass', !!hr && hr.getBoundingClientRect().bottom > 60); mb.classList.toggle('is-dark', darks.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= 34 && r.bottom > 34; })); };
    tone();
    addEventListener('scroll', function () {
      tone(); var y = scrollY; if (Math.abs(y - y0) < 8) return;
      mb.classList.toggle('is-off', y > y0 && y > 120 && mb.getAttribute('aria-expanded') !== 'true'); y0 = y;
    }, { passive: true });
  })();
  if (mb && mm) {
    var tog = function (on) {
      mb.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) { mm.hidden = false; root.classList.add('ov-lock'); requestAnimationFrame(function () { requestAnimationFrame(function () { mm.classList.add('is-on'); }); }); }
      else { mm.classList.remove('is-on'); setTimeout(function () { if (!mm.classList.contains('is-on')) { mm.hidden = true; root.classList.remove('ov-lock'); } }, 700); }
    };
    mb.addEventListener('click', function () { tog(mm.hidden || !mm.classList.contains('is-on')); });
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) { mm.classList.remove('is-on'); mm.hidden = true; root.classList.remove('ov-lock'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  // шкала доставки — дорисовывается, когда блок в кадре
  var dl = document.querySelector('.dlv');
  if (dl && 'IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { dl.classList.add('is-in'); o.disconnect(); } }, { threshold: .3 }).observe(dl);
})();


// 11.12: пробные кадры карточек — ?p01=1 (не утверждены, по умолчанию заглушка)

// 11.12: заголовки на 1,6 % ниже и на 0,8 % шире (20 % от пробы ?hs=8 — её решение); ?hs=0 — как было, ?hs=8 — проба
(function () { var m = location.search.match(/[?&]hs=([\d.]+)/), k = m ? +m[1] / 100 : .016; if (!k) return; var r = document.documentElement; r.classList.add('hsq'); r.style.setProperty('--hsy', (1 - k).toFixed(3)); r.style.setProperty('--hsx', (1 + k / 2).toFixed(3)); })();

// 11.12: карта дилеров — SVG по реальным координатам (равнопромежуточная проекция от Казани, км), кольца 250…1250 км
(function () {
  var box = document.querySelector('[data-map]'); if (!box) return;
  var lis = [].slice.call(box.parentNode.querySelectorAll('.dlr__list li[data-ll]')), K = [55.796, 49.106], cos = Math.cos(K[0] * Math.PI / 180);
  var P = lis.map(function (li) { var ll = li.dataset.ll.split(',').map(Number); return { li: li, n: li.textContent, x: (ll[1] - K[1]) * cos * 111.32, y: -(ll[0] - K[0]) * 111.32, busy: li.classList.contains('is-busy'), hq: ll[0] === K[0] }; });
  var NS = 'http://www.w3.org/2000/svg';
  var draw = function () {
    if (box._gl) return;   // 12.12: поверх уже живая карта MapLibre — SVG не перерисовываем
    var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    var minX = -1250, maxX = 820, minY = -520, maxY = 1260, sc = Math.min(w / (maxX - minX), h / (maxY - minY));
    var ox = (w - (maxX - minX) * sc) / 2 - minX * sc, oy = (h - (maxY - minY) * sc) / 2 - minY * sc;
    var sq = Math.max(7, Math.min(10, w / 90)), o = '<svg xmlns="' + NS + '" viewBox="0 0 ' + w + ' ' + h + '">';
    [250, 500, 750, 1000, 1250, 1500].forEach(function (r) { o += '<circle class="rg" cx="' + ox + '" cy="' + oy + '" r="' + r * sc + '"/>' + (r % 500 ? '' : '<text class="rl" x="' + (ox + r * sc * .7071 + 6) + '" y="' + (oy - r * sc * .7071 - 4) + '">' + r + ' км</text>'); });
    P.forEach(function (p) {
      var x = ox + p.x * sc, y = oy + p.y * sc, left = p.x < -600 || p.n.indexOf('Ростов') === 0 || p.n.indexOf('Краснодар') === 0 ? false : true;
      var nm = p.n.replace(/\u00a0/g, ' '), near = { 'Нижний Новгород': [-1, 0], 'Казань': [1, -1], 'Самара': [1, 1], 'Чебоксары': [-1, -1], 'Ульяновск': [-1, 0], 'Тольятти': [-1, 0], 'Саранск': [-1, 0], 'Пенза': [-1, 0] }[nm] || [1, 0];
      var quiet = /Чебоксары|Йошкар|Ульяновск|Тольятти|Саранск|Пенза|Набережные|Ижевск/.test(nm);   // плотное кольцо у Казани — подпись по наведению
      var tx = x + near[0] * (sq / 2 + 6), ty = y + (near[1] ? near[1] * (sq / 2 + 6) + (near[1] > 0 ? 6 : 0) : 4), anc = near[0] > 0 ? 'start' : 'end';
      o += '<g data-city="' + (p.hq ? 'Казань' : nm) + '" data-xy="' + x.toFixed(1) + ',' + y.toFixed(1) + '" class="ct' + (p.busy ? ' is-busy' : '') + (p.hq ? ' hq' : '') + (quiet ? ' is-q' : '') + '">' + (p.hq ? '<rect class="ps" x="' + (x - sq / 2) + '" y="' + (y - sq / 2) + '" width="' + sq + '" height="' + sq + '" rx="' + sq / 2 + '"/>' : '') +
        '<rect x="' + (x - sq / 2) + '" y="' + (y - sq / 2) + '" width="' + sq + '" height="' + sq + '" rx="' + sq / 2 + '"/><text x="' + tx + '" y="' + ty + '" text-anchor="' + anc + '">' + (p.hq ? 'Склад · Казань' : p.n.replace(/ /g, ' ')) + '</text></g>';
    });
    box.innerHTML = o + '</svg>';
    if (box._zoom) box._zoom();   // после перерисовки — снова приблизить выбранный город
  };
  draw(); var lw = 0; addEventListener('resize', function () { if (box.clientWidth === lw) return; lw = box.clientWidth; draw(); });
})();

// 24.12: партнёры — из таблицы клиента «2026-12-11 Диллеры Grundeck». k — чем занимаются (только то, что указали сами), tags — факты, a — адрес, map — ссылка на карту.
// 25.12: логотипы (белые), фирменный цвет c, телефоны, адреса и координаты ll — с публичных сайтов партнёров (krovlya-ltd.ru, k2metr.ru) и их страниц на картах; у кого логотипа не нашли — название текстом.
// Чего нет ни в таблице, ни на сайте партнёра, того нет и на карточке. Имена сотрудников и личные страницы не публикуем. Обложка — ../v8/img/partners/*.webp: город, вырезанный на доске (3D-рендер).
// 25.12 (2): часы, рейтинг и телефоны — с карточек партнёров на Яндекс Картах и их сайтов (проверено 25.12.2026). h — [будни, суббота, воскресенье], '?' — источники расходятся; r — [оценка, сколько оценок];
// s — что здесь можно; o — объекты партнёра. У «Кровли ЛИД» часы на сайте и на картах разные — не показываем, пока не подтвердят. Рейтинг меньше 20 оценок не показываем.
window.GD_PARTNERS = {
  'Казань': [
    { n: 'Терраса №1', k: 'Продажа и монтаж террас', tags: ['Казань и Татарстан'], a: 'Сибирский тракт, 78', img: 'kazan-1', tel: '+7 917 394‑44‑56', site: 'https://terrasa1.ru/', tg: 'https://t.me/terrasa_nomer1', reels: [0, 1, 2, 3], f: ['Регион', 'Казань и Татарстан'],
      c: '#121212', logo: 'logo-terrasa1.webp', lw: 74, ll: [55.841084, 49.201069], h: [[9, 18], '?', 0], r: ['5,0', 75], s: ['Купить доску', 'Заказать монтаж'], ph: 'img/cc/w800/b43143da.jpg',
      o: [['restoran-leto', 'img/cc/tg/2529-1.jpg', 'Ресторан «Лето»'], ['plitka-na-kryltse', 'img/cc/w800/a5a069d9.jpg', 'Крыльцо вместо плитки'], ['skolko-stoit', 'img/cc/w800/04bf8ca6.jpg', 'Терраса у бани']],
      about: 'Строит террасы из доски GRÜNDECK в Казани и по Татарстану. Показывает готовые объекты с ценами и снимает ролики о доске.' },
    { n: 'Кровля ЛИД', k: 'Кровля и фасад', tags: ['2–3 точки'], a: 'ул. Копылова, 3', img: 'kazan-2', map: 'https://yandex.ru/maps/-/CXbTeV3o', site: 'https://krovlya-ltd.ru/', r: ['4,9', 30], s: ['Посмотреть образцы', 'Купить доску'], ph: 'img/cc/w800/1184c498.jpg',
      tel: '+7 987 225‑75‑07', c: '#00192c', logo: 'logo-lid.webp', lw: 62, ll: [55.851995, 49.083597], more: ['ул. Родина, 33А, павильон 34', 'ул. Спартаковская, 12, офис 207'], about: 'Материалы для кровли и фасада, водосточные системы. Образцы доски GRÜNDECK можно посмотреть в шоуруме.' }],
  'Бугульма': [{ n: 'Двери Эстет', k: 'Салон дверей', tags: ['2–3 точки'], a: 'ул. Карла Маркса, 32', more: ['ул. Ленина, 145, ТЦ «Эссен»'], img: 'bugulma', site: 'https://bugulma.estetdveri.ru/', tel: '+7 952 032‑87‑77', ll: [54.536014, 52.772424], h: [[9, 19], [9, 19], [9, 19]],
    c: '#00694f', logo: 'logo-estet.svg', lw: 58, ph: 'img/cc/w800/5a2c43e6.jpg', about: 'Фирменный салон дверей ESTET, два адреса в Бугульме. Партнёр GRÜNDECK в городе.' }],
  'Обнинск': [{ n: 'БИАР', k: 'Шоурум с образцами', tags: ['Калужская область'], f: ['Регион', 'Калужская область'], a: 'Киевское шоссе, 59с7', img: 'obninsk', tel: '+7 962 173‑00‑08', tg: 'https://t.me/biar_obninsk', ll: [55.119266, 36.645155], h: [[9, 18], [10, 16], 0], r: ['5,0', 78], s: ['Посмотреть образцы'],
    c: '#f8f7f3', logo: 'logo-biar.png', lw: 30, lt: 1, ph: '../v7/img/cases/w800/a69af6a9.jpg', about: 'Ремонт, инженерия, свет и комплектация интерьеров. В шоуруме есть образцы доски GRÜNDECK для Обнинска и всей Калужской области.' }],
  'Симферополь': [{ n: 'Квадратный метр', k: 'Полы и паркет', tags: ['Монтаж своей бригадой'], a: 'ул. Генерала Васильева, 22А', img: 'simferopol', map: 'https://yandex.ru/profile/7671334009', site: 'https://k2metr.ru', tg: 'https://t.me/k2metr_ru', h: [[9, 18], [10, 15], 0], r: ['4,8', 78], s: ['Посмотреть образцы', 'Заказать монтаж'],
    tel: '+7 978 209‑11‑10', c: '#e33c3c', logo: 'logo-k2.svg', lw: 30, ll: [44.943482, 34.077419], ph: '../v7/img/cases/w800/399ef816.jpg', about: 'Магазин напольных покрытий К2МЕТР: виниловые полы, ламинат, паркет. В шоуруме есть образцы GRÜNDECK, монтирует своя бригада.' }],
  'Чита': [{ n: 'Сайдинг75', k: 'Работают онлайн', tags: ['Монтаж своей бригадой'], a: 'Забайкальский край', img: 'chita', ll: [52.0336, 113.501], z: 8, online: 1, s: ['Заказать онлайн', 'Заказать монтаж'], ph: '../v7/img/cases/w800/f347244f.jpg', about: 'Принимают заказы онлайн по всему Забайкальскому краю, монтирует своя бригада.' }]   // сайт сайдинг75.рф отключён хостингом (проверено 24.12.2026) — вернуть site, когда заработает
};
// 25.12 · Ровные строки: браузер сам не следит за последней строкой, поэтому абзац, который кончается коротким хвостом (меньше 60 % ширины),
// сужается ровно настолько, чтобы строки стали близки по длине. Число строк не растёт. Пересчёт — при смене ширины и после загрузки шрифта.
(function () {
  var lines = function (el) {
    var g = document.createRange(), out = []; g.selectNodeContents(el);
    [].forEach.call(g.getClientRects(), function (q) { if (q.width < 1) return; var l = out[out.length - 1]; if (l && Math.abs(l.t - q.top) < q.height * .6) { l.a = Math.min(l.a, q.left); l.b = Math.max(l.b, q.right); } else out.push({ t: q.top, a: q.left, b: q.right }); });
    return out.map(function (l) { return l.b - l.a; });
  };
  var even = window.gdEven = function (els) {
    [].forEach.call(els, function (el) {
      if (!el) return; el.style.maxWidth = ''; var L = lines(el), n = L.length, w0 = el.getBoundingClientRect().width; if (n < 2) return;
      var tail = function (x) { return x[x.length - 1] / Math.max.apply(null, x); }, best = tail(L), bw = 0; if (best >= .6) return;
      for (var w = w0 - 6; w > w0 * .6; w -= 6) { el.style.maxWidth = w + 'px'; L = lines(el); if (L.length > n) break; var t = tail(L); if (t > best) { best = t; bw = w; } if (t >= .6) break; }
      el.style.maxWidth = bw ? bw + 'px' : '';
    });
  };
  var run = function () { even(document.querySelectorAll('.art__lead, .art__body p, .art__body li, .art__body dd, .pd__t')); }, lw = innerWidth;
  run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; run(); } });
})();

// 25.12 · Страница статьи: полоса чтения, «Поделиться», фото на весь экран (листается пальцем), ролики по два в ряд
(function () {
  var art = document.querySelector('.art'); if (!art) return;
  var bar = document.createElement('i'); bar.className = 'art__bar'; document.body.appendChild(bar);
  var body = art.querySelector('.art__body'), draw = function () { var b = body.getBoundingClientRect(), k = (innerHeight * .8 - b.top) / b.height; bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, k)) + ')'; };
  addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); draw();
  var sh = art.querySelector('.art__share');
  if (sh) sh.addEventListener('click', function () {
    var u = location.href, l = sh.querySelector('span'), done = function () { l.textContent = 'Ссылка скопирована'; setTimeout(function () { l.textContent = 'Поделиться'; }, 2200); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: document.title, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function () {});
  });
  art.addEventListener('click', function (e) { var v = e.target.closest('[data-vd]'); if (v && window.gdLightbox) window.gdLightbox(+v.dataset.vd); });
  var ph = [].slice.call(art.querySelectorAll('.art__ph img, .art__fig img')); if (!ph.length) return;
  var pv = document.createElement('div'); pv.className = 'pv'; pv.hidden = true; pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-label', 'Фото');
  pv.innerHTML = '<div class="pv__row">' + ph.map(function (i) { return '<figure><img src="' + i.getAttribute('src') + '" alt="' + i.alt + '" loading="lazy"></figure>'; }).join('') + '</div><span class="pv__n"></span><button class="pv__x" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.appendChild(pv);
  var row = pv.firstChild, n = pv.querySelector('.pv__n'), at = 0, last, go = function (k, soft) { row.scrollTo({ left: Math.max(0, Math.min(ph.length - 1, k)) * row.clientWidth, behavior: soft ? 'smooth' : 'instant' }); };
  row.addEventListener('scroll', function () { at = Math.round(row.scrollLeft / row.clientWidth); n.textContent = (at + 1) + ' / ' + ph.length; }, { passive: true });
  var shut = function () { pv.hidden = true; document.documentElement.classList.remove('ov-lock'); if (last) last.focus({ preventScroll: true }); };
  ph.forEach(function (i, k) { i.tabIndex = 0; i.setAttribute('role', 'button'); var f = function () { last = i; pv.hidden = false; document.documentElement.classList.add('ov-lock'); n.textContent = (k + 1) + ' / ' + ph.length; at = k; go(k); pv.querySelector('.pv__x').focus(); }; i.addEventListener('click', f); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
  pv.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') shut(); });
  document.addEventListener('keydown', function (e) { if (pv.hidden) return; if (e.key === 'Escape') shut(); else if (e.key === 'ArrowRight') go(at + 1, 1); else if (e.key === 'ArrowLeft') go(at - 1, 1); });
})();

// 25.12 · Партнёр: мини-карточка → подробная. Мини: поле фирменного цвета с логотипом, название и три действия — Сайт, Маршрут, Позвонить.
// Подробная: телефон — карточка раскрывается на весь экран из своего же места (поле с логотипом едет наверх), внутри карта с точкой;
// компьютер — выезжает рядом со списком поверх большой карты, а карта летит к адресу партнёра и ставит точку его цвета.
(function () {
  var S = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var I = { site: S('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.600 2.500 3.600 5.300 3.600 8.500s-1 6-3.600 8.500c-2.600-2.500-3.600-5.300-3.600-8.500s1-6 3.600-8.500Z"/>'), way: S('<path d="M20.500 3.500 3.500 10.700l7 2.800 2.800 7Z"/>'),
    tel: S('<path d="M8.300 4H5.200C4.500 4 4 4.500 4 5.200 4 13.400 10.600 20 18.800 20c.7 0 1.200-.5 1.200-1.200v-3.100l-4.300-1.500-1.900 1.900a13 13 0 0 1-5.900-5.900l1.900-1.900Z"/>'), ask: S('<path d="M4 5.500h16v11H11l-4.500 3.500v-3.500H4Z"/>'), x: S('<path d="M6 6l12 12M18 6 6 18"/>'), plus: S('<path d="M12 5v14M5 12h14"/>') };
  var ext = ' target="_blank" rel="noopener"', num = function (t) { return 'tel:' + t.replace(/[^+\d]/g, ''); };
  var way = function (p) { return p.map && !/yandex/.test(p.map) ? p.map : 'https://yandex.ru/maps/?rtext=~' + p.ll.join(',') + '&rtt=auto'; };
  var acts = function (p, city) {   // нет сайта или телефона — вместо пустой кнопки «Написать»: заявка уходит нам, мы передаём партнёру
    var a = [];
    if (p.site) a.push('<a href="' + p.site + '"' + ext + '>' + I.site + 'Сайт</a>'); else if (p.tg) a.push('<a href="' + p.tg + '"' + ext + '><svg class="is-tg"><use href="#tg"/></svg>Telegram</a>');
    if (!p.online) a.push('<a href="' + way(p) + '"' + ext + '>' + I.way + 'Маршрут</a>');
    if (p.tel) a.push('<a href="' + num(p.tel) + '">' + I.tel + 'Позвонить</a>'); else a.push('<a href="#form" data-form="dealer" data-city="' + city + '">' + I.ask + 'Написать</a>');
    return '<div class="pm__act">' + a.join('') + '</div>';
  };
  // 25.12 (2): «Открыто до 18:00» считается по часам партнёра (все, у кого есть часы, живут по Москве). 31 декабря — 8 января молчим: праздничных часов не знаем
  var hhmm = function (x) { return Math.floor(x) + ':' + ('0' + Math.round(x % 1 * 60)).slice(-2); }, WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var stat = function (p) {
    if (!p.h) return ''; var d = new Date(Date.now() + 108e5), m = d.getUTCMonth(), dd = d.getUTCDate(), t = d.getUTCHours() + d.getUTCMinutes() / 60, w = d.getUTCDay();
    if ((m === 11 && dd === 31) || (m === 0 && dd < 9)) return '';
    var day = function (k) { k %= 7; return p.h[k === 0 ? 2 : k === 6 ? 1 : 0]; }, x = day(w); if (x === '?') return '';
    if (x && t >= x[0] && t < x[1]) return '<span class="pm__st is-op"><i></i>Открыто до ' + hhmm(x[1]) + '</span>';
    if (x && t < x[0]) return '<span class="pm__st"><i></i>Откроется в ' + hhmm(x[0]) + '</span>';
    for (var k = 1; k < 8; k++) { var y = day(w + k); if (y === '?') return '<span class="pm__st"><i></i>Сейчас закрыто</span>'; if (y) return '<span class="pm__st"><i></i>Закрыто до ' + (k === 1 ? hhmm(y[0]) : WD[(w + k) % 7]) + '</span>'; }
    return '';
  };
  var hours = function (h) {
    var f = function (x) { return hhmm(x[0]) + '–' + hhmm(x[1]); }, s = function (x) { return x ? '' + x : ''; };
    if (s(h[0]) === s(h[1]) && s(h[1]) === s(h[2])) return 'Ежедневно ' + f(h[0]);
    return 'Пн–Пт ' + f(h[0]) + (h[1] === '?' ? '<br>Сб — уточняйте по&nbsp;телефону' : h[1] ? '<br>Сб ' + f(h[1]) : '') + (h[2] ? '<br>Вс ' + f(h[2]) : '');
  };
  // варианты поля: по умолчанию — фирменный цвет; ?pcard=d — фото объекта и логотип на своей плашке
  var LOOK = (location.search.match(/[?&]pcard=(d)/) || [0, ''])[1];
  var plate = function (p) {
    var mark = p.logo ? '<img src="../v8/img/partners/' + p.logo + '" alt="' + p.n + '">' : '<b>' + p.n + '</b>', c = '--c:' + (p.c || '#dcdcda') + ';--lw:' + (p.lw || 0) + '%', cl = p.logo ? '' : ' is-txt';
    if (LOOK) return '<div class="pm__pl is-ph" style="' + c + '"><img class="pm__ph" src="' + p.ph + '" alt="">' + stat(p) + '<span class="pm__lg' + cl + '">' + mark + '</span></div>';
    return '<div class="pm__pl' + cl + (p.lt ? ' is-lt' : '') + '" style="' + c + '">' + stat(p) + mark + '</div>';
  };
  window.gdMini = function (p, city, i) {
    return '<article class="pm" data-p="' + city + '|' + i + '">' + plate(p) + '<div class="pm__b"><button class="pm__h" type="button" aria-haspopup="dialog"><span><b>' + p.n + '</b><small>' + p.k + ' · ' + city + (p.r ? '<em>' + p.r[0] + ' на Яндекс Картах</em>' : '') + '</small></span><i>' + I.plus + '</i></button>' + acts(p, city) + '</div></article>';
  };
  var board = document.querySelector('.dlr__board'), small = matchMedia('(max-width: 899px)'), pd, from, pin, mini;
  var nb = function (t) { return t.replace(/ /g, '\u00a0'); };
  var row = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
  var html = function (p, city) {
    var r = [row(p.online ? 'Регион' : 'Адрес', (p.a.indexOf(city) < 0 ? city + '<br>' : '') + nb(p.a) + (p.more ? '<br>' + p.more.map(nb).join('<br>') : ''))];
    if (p.tel) r.push(row('Телефон', '<a href="' + num(p.tel) + '">' + p.tel + '</a>'));
    if (p.site) r.push(row('Сайт', '<a href="' + p.site + '"' + ext + '>' + p.site.replace(/^https?:\/\/|\/$/g, '') + '</a>'));
    if (p.tg) r.push(row('Telegram', '<a href="' + p.tg + '"' + ext + '>@' + p.tg.split('/').pop() + '</a>'));
    if (p.f) r.push(row(p.f[0], p.f[1]));
    if (p.h) r.splice(1, 0, row('Часы', hours(p.h)));
    if (p.r) r.push(row('Рейтинг', '<a href="https://yandex.ru/maps/?text=' + encodeURIComponent(p.n + ' ' + city + ' ' + p.a) + '"' + ext + '>' + p.r[0] + ' · ' + p.r[1] + ' оценок на&nbsp;Яндекс Картах</a>'));
    var src = p.reels ? [].slice.call(document.querySelectorAll('.ring__src li'), 0, 2) : [];
    return '<button class="pd__x" type="button" aria-label="Закрыть">' + I.x + '</button>' + plate(p) + '<div class="pd__b"><h3>' + p.n + '</h3><p class="pd__s">' + p.k + ' · ' + city + '</p><p class="pd__t">' + p.about.replace(/(^|\s)([А-Яа-яё]{1,3}) /g, '$1$2\u00a0') + '</p>' + (p.s ? '<ul class="pd__do">' + p.s.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + acts(p, city) +
      (p.o ? '<div class="pd__ob">' + p.o.map(function (x) { return '<a href="article.html?a=' + x[0] + '"><img src="' + x[1] + '" alt="" loading="lazy"><span>' + x[2] + '</span></a>'; }).join('') + '</div>' : '') +
      '<dl class="pd__dl">' + r.join('') + '</dl>' + (src.length ? '<div class="vd">' + src.map(function (li, k) { return '<button type="button" data-vd="' + k + '"><img src="' + li.dataset.p + '" alt="" loading="lazy"><span>' + li.textContent + '<i></i></span></button>'; }).join('') + '</div>' : '') +
      '<div class="pd__map" data-pdmap></div></div>';
  };
  var hole = function () {   // откуда раскрывается: прямоугольник мини-карточки в координатах подробной
    if (!from || !small.matches) return ''; var r = from.getBoundingClientRect(), h = innerHeight;
    return 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, h - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round 12px)';
  };
  var pinTo = function (m, p) { var e = document.createElement('div'); e.className = 'pd__pin'; e.style.setProperty('--c', p.c || '#121212'); return new window.maplibregl.Marker({ element: e }).setLngLat([p.ll[1], p.ll[0]]).addTo(m); };
  var ru = function (m) { m.getStyle().layers.forEach(function (l) { if (l.type === 'symbol' && l.layout && l.layout['text-field']) m.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:ru'], ['get', 'name']]); }); };
  var names = function (m, v) { ru(m); m.getStyle().layers.forEach(function (l) { if (l.type === 'symbol' && /highway|road|street/i.test(l.id)) m.setLayoutProperty(l.id, 'visibility', v); }); };   // названия улиц — только вблизи
  var close = function () {
    if (!pd || !pd.classList.contains('is-on')) return; var el = pd, f = from; pd = null; if (small.matches) el.style.clipPath = hole(); el.classList.remove('is-on');
    if (f) { f.classList.remove('is-sel'); var b = f.querySelector('.pm__h'); if (b) b.focus({ preventScroll: true }); }
    if (pin) { pin.remove(); pin = null; names(board.querySelector('[data-map]')._gl, 'none'); } document.documentElement.classList.remove('pd-lock');
    setTimeout(function () { if (mini) { mini.remove(); mini = null; } el.remove(); }, 560);
  };
  window.gdPartner = function (el) {
    var id = el.dataset.p.split('|'), city = id[0], p = window.GD_PARTNERS[city][+id[1]]; if (pd && from === el) return close();
    if (pd) close(); from = el; el.classList.add('is-sel');
    pd = document.createElement('aside'); pd.className = 'pd'; pd.setAttribute('role', 'dialog'); pd.setAttribute('aria-label', p.n); pd.innerHTML = html(p, city);
    (small.matches ? document.body : board).appendChild(pd);
    if (small.matches) { document.documentElement.classList.add('pd-lock'); pd.style.clipPath = hole(); }
    if (window.gdEven) window.gdEven([pd.querySelector('.pd__t')]);
    var me = pd; pd.offsetWidth; requestAnimationFrame(function () { me.classList.add('is-on'); if (small.matches) me.style.clipPath = 'inset(0px 0px 0px 0px round 0px)'; });
    pd.querySelector('.pd__x').addEventListener('click', close); pd.querySelector('.pd__x').focus({ preventScroll: true });
    pd.addEventListener('click', function (e) { var v = e.target.closest('[data-vd]'); if (v && window.gdLightbox) window.gdLightbox(+v.dataset.vd); if (e.target.closest('[data-form]')) close(); });
    var ML = window.maplibregl, big = board.querySelector('[data-map]')._gl, box = pd.querySelector('[data-pdmap]');
    if (!small.matches && big && ML) { box.remove(); pin = pinTo(big, p); big.flyTo({ center: [p.ll[1], p.ll[0]], zoom: p.z || 13.500, padding: { left: me.offsetWidth }, speed: 1.4, curve: 1.4, essential: true }); var b = document.querySelector('.dlr__all'); if (b) b.hidden = false; big.once('moveend', function () { if (pin) names(big, 'visible'); }); return; }
    if (!ML) { box.remove(); return; }
    setTimeout(function () { if (me !== pd) return;
      mini = new ML.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/positron', center: [p.ll[1], p.ll[0]], zoom: p.z || 14, interactive: false, attributionControl: { compact: true } });
      mini.on('load', function () { if (mini) { ru(mini); pinTo(mini, p); var at = box.querySelector('.maplibregl-compact-show'); if (at) { at.classList.remove('maplibregl-compact-show'); at.removeAttribute('open'); } } });
      box.addEventListener('click', function (e) { if (!e.target.closest('a, summary')) window.open(way(p), '_blank', 'noopener'); });
    }, 600);
  };
  window.gdPartner.close = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.ov.is-on')) close(); });
  small.addEventListener('change', close);
})();

// «в Перми», «в Самаре» — для кнопки «Стать партнёром в …»
window.GD_IN = { 'Бугульма': 'в&nbsp;Бугульме', 'Обнинск': 'в&nbsp;Обнинске', 'Симферополь': 'в&nbsp;Симферополе', 'Чита': 'в&nbsp;Чите', 'Москва': 'в&nbsp;Москве', 'Санкт-Петербург': 'в&nbsp;Санкт-Петербурге', 'Казань': 'в&nbsp;Казани', 'Нижний Новгород': 'в&nbsp;Нижнем Новгороде', 'Самара': 'в&nbsp;Самаре', 'Уфа': 'в&nbsp;Уфе', 'Екатеринбург': 'в&nbsp;Екатеринбурге', 'Пермь': 'в&nbsp;Перми', 'Чебоксары': 'в&nbsp;Чебоксарах', 'Ульяновск': 'в&nbsp;Ульяновске', 'Набережные Челны': 'в&nbsp;Набережных Челнах', 'Ижевск': 'в&nbsp;Ижевске', 'Йошкар-Ола': 'в&nbsp;Йошкар-Оле', 'Саранск': 'в&nbsp;Саранске', 'Пенза': 'в&nbsp;Пензе', 'Оренбург': 'в&nbsp;Оренбурге', 'Тольятти': 'в&nbsp;Тольятти', 'Краснодар': 'в&nbsp;Краснодаре', 'Ростов-на-Дону': 'в&nbsp;Ростове-на-Дону', 'Воронеж': 'в&nbsp;Воронеже' };
(function () {
  var panel = document.querySelector('[data-panel]'), map = document.querySelector('[data-map]'); if (!panel || !map) return;
  var ARR = '<svg><use href="#arr"/></svg>', SLOTS = 3, ext = function (u) { return /^http/.test(u) ? ' target="_blank" rel="noopener"' : ''; };
  var reels = [].slice.call(document.querySelectorAll('.ring__src li'));
  // 25.12: по умолчанию — мини-карточка с логотипом (mini) и подробная (window.gdPartner). Прежние варианты 24.12: ?pcard=a ( город, вырезанный на доске) | b (небо и расстояние от склада) | c (карта города)
  var V = (location.search.match(/[?&]pcard=([abc])/) || [0, 'n'])[1], KM = { 'Казань': 0, 'Бугульма': 273, 'Обнинск': 791, 'Симферополь': 1601, 'Чита': 4084 };
  var cover = function (p, city) {
    if (V === 'b') return '<div class="pc4__ph pc4__ph--sky"><b>' + (KM[city] ? '≈&nbsp;' + String(Math.round(KM[city] / 10) * 10).replace(/\B(?=(\d{3})+$)/g, '&nbsp;') + '&nbsp;км' : 'Склад рядом') + '</b><span class="pc4__way"><em>Казань</em><i></i><em>' + (KM[city] ? city : p.a) + '</em></span></div>';
    if (V === 'c') return '<div class="pc4__ph"><img src="../v8/img/partners/' + p.img + '-map.webp" alt="" loading="lazy"><span class="pc4__pin">' + city + '</span></div>';
    return '<div class="pc4__ph"><img src="../v8/img/partners/' + p.img + '.webp" alt="' + city + ' — название города, вырезанное на доске" width="1440" height="900" loading="lazy"></div>';
  };
  var card = function (p, i, city) {
    if (V === 'n') return window.gdMini(p, city, i);
    var act = [];
    if (p.reels && reels.length) act.push('<button type="button" data-reel="' + p.reels[0] + '">Ролики' + ARR + '</button>');
    if (p.site) act.push('<a href="' + p.site + '" target="_blank" rel="noopener">Сайт<svg><use href="#out"/></svg></a>');
    if (p.map) act.push('<a href="' + p.map + '" target="_blank" rel="noopener">Маршрут' + '<svg><use href="#out"/></svg></a>');
    if (p.tg && act.length < 2) act.push('<a href="' + p.tg + '" target="_blank" rel="noopener">Telegram<svg><use href="#out"/></svg></a>');
    if (!act.length) act.push('<a href="#form" data-form="dealer" data-city="' + city + '">Связаться через нас' + ARR + '</a>');
    return '<article class="pc4">' + cover(p, city) + '<div class="pc4__b"><h3>' + p.n + '</h3><p>' + p.k + (p.tags.length ? '<br>' + p.tags.join(' · ') : '') + '</p><p class="pc4__a">' + (V === 'a' ? '' : city + ', ') + p.a + '</p><div class="pc4__act">' + act.slice(0, 2).join('') + '</div></div></article>';
  };
  var free = function (city, i) {
    return '<article class="pc3 pc3--free"><span class="pc3__k">Место ' + (i + 1) + '</span><div class="pc3__top"><span class="pc3__ava ob ob--' + ['magazin', 'stroyka', 'region'][i % 3] + '"></span><div><b>Свободное место</b><small>Ваша компания · ' + city + '</small></div>' +
      '<a class="pc3__take" href="#form" data-form="dealer" data-city="' + city + '">Занять место</a></div></article>';
  };
  var zoomed = null, small = matchMedia('(max-width: 899px)');
  var all = function () {   // 24.12: телефон — все партнёры лентой, последняя карточка — место для новой компании; нажатие на город на карте показывает только его
    var P = window.GD_PARTNERS, n = 0, out = ''; panel.dataset.city = '';
    Object.keys(P).forEach(function (c) { P[c].forEach(function (p, i) { n++; out += card(p, i, c); }); });
    panel.innerHTML = '<div class="pp__head"><b>Партнёры</b><span>' + n + '&nbsp;компаний в&nbsp;' + Object.keys(P).length + '&nbsp;городах</span></div><div class="pc4__row">' + out +
      '<a class="pc4 pc4--ask" href="#form" data-form="dealer"><h3>Ваш город<br>ещё свободен</h3><span class="btn btn--light">Занять место' + ARR + '</span></a></div>';
    map.querySelectorAll('.ct').forEach(function (g) { g.classList.remove('is-sel'); });
  };
  var show = function (city) {
    var list = window.GD_PARTNERS[city] || [], n = list.length, cin = window.GD_IN[city] || ('в&nbsp;' + city), out = [];
    panel.dataset.city = city;
    map.querySelectorAll('.ct').forEach(function (g) { g.classList.toggle('is-sel', g.dataset.city === city); });
    for (var i = 0; i < Math.max(SLOTS, n); i++) out.push(i < n ? card(list[i], i, city) : free(city, i));
    panel.innerHTML = '<div class="pp__head"><b>' + city + '</b><span class="pp__st' + (n ? ' is-busy' : '') + '">' + (n >= SLOTS ? 'Все места заняты' : 'Свободно ' + (SLOTS - n) + ' из&nbsp;' + SLOTS) + '</span></div>' + out.join('') +
      '<a class="btn btn--dark pp__btn" href="#form" data-form="dealer" data-city="' + city + '">' + (n >= SLOTS ? 'В&nbsp;лист ожидания' : 'Стать партнёром ' + cin) + ARR + '</a>';
    [].forEach.call(panel.children, function (el, i) { el.classList.add('pp-in'); el.style.animationDelay = (i * 60 + 40) + 'ms'; });
    panel.scrollTop = 0;
    zoom();
  };
  // приближение: живая карта — перелёт (map._fly), SVG — масштаб; «Вся карта» — обратно
  var back = document.createElement('button');
  back.type = 'button'; back.className = 'pc2__tag dlr__all'; back.textContent = 'Вся карта'; back.hidden = true; map.parentNode.appendChild(back);
  var zoom = map._zoom = function () {
    back.hidden = !zoomed;
    if (map._fly) return map._fly(zoomed);
    var svg = map.querySelector('svg'), g = zoomed && map.querySelector('.ct[data-city="' + zoomed + '"]'); if (!svg) return;
    if (!g) { svg.style.transform = ''; return; }
    var xy = g.dataset.xy.split(',').map(Number), k = 1.7, w = map.clientWidth, h = map.clientHeight;
    svg.style.transformOrigin = '0 0'; svg.style.transform = 'translate(' + (w / 2 - xy[0] * k) + 'px,' + (h / 2 - xy[1] * k) + 'px) scale(' + k + ')';
  };
  back.addEventListener('click', function () { if (window.gdPartner.close) window.gdPartner.close(); zoomed = null; zoom(); if (small.matches) all(); });
  map.addEventListener('click', function (e) { var g = e.target.closest('.ct'); if (g) { if (window.gdPartner.close) window.gdPartner.close(); zoomed = g.dataset.city; show(g.dataset.city); } });
  panel.addEventListener('click', function (e) { var c = e.target.closest('.pm'); if (c && !e.target.closest('a')) window.gdPartner(c); });
  panel.addEventListener('click', function (e) { var r = e.target.closest('[data-reel]'); if (r && window.gdLightbox) window.gdLightbox(+r.dataset.reel); });
  new MutationObserver(function () { var sel = panel.dataset.city; map.querySelectorAll('.ct').forEach(function (g) { g.classList.toggle('is-sel', g.dataset.city === sel); }); }).observe(map, { childList: true });
  if (small.matches) all(); else show('Казань');
})();

// 12.12 · Закреплено только одно: маленькая круглая кнопка «две палочки» справа сверху (её решение). Появляется, когда шапка ушла с экрана;
// по клику кнопка раскрывается в меню, как у osmo.supply: ширина и высота растут плавно, пункты поднимаются по очереди, палочки → крестик.
(function () {
  var hd = document.querySelector('.hd'); if (!hd || !('IntersectionObserver' in window)) return;
  var links = [].slice.call(hd.querySelectorAll('.menu a')), msgs = [].slice.call(hd.querySelectorAll('.hd__r .msg')), n = links.length;
  var sm = document.createElement('div'); sm.className = 'sm';
  sm.innerHTML = '<button class="sm__tg" type="button" aria-label="Меню" aria-expanded="false"><span class="sm__burger"><i></i><i></i></span></button>' +
    '<div class="sm__drop"><div class="sm__clip"><div class="sm__in">' +
      '<nav class="sm__card" aria-label="Разделы">' + links.map(function (a, i) { return '<a class="sm__it" style="--i:' + i + '" href="' + a.getAttribute('href') + '">' + a.textContent + '<svg><use href="#arr"/></svg></a>'; }).join('') + '</nav>' +
      '<a class="sm__cta sm__it" style="--i:' + n + '" href="#form" data-form="dealer">Стать дилером<svg><use href="#arr"/></svg></a>' +
      '<div class="sm__foot sm__it" style="--i:' + (n + 1) + '"><a class="sm__tel" href="tel:+79173944456">+7 917 394‑44‑56</a><div class="sm__msg">' + msgs.map(function (m) { return m.outerHTML; }).join('') + '</div></div>' +
    '</div></div></div>';
  document.body.appendChild(sm);
  var tg = sm.querySelector('.sm__tg');
  var set = function (on) { sm.classList.toggle('is-open', on); tg.setAttribute('aria-expanded', String(on)); };
  tg.addEventListener('click', function () { set(!sm.classList.contains('is-open')); });
  sm.addEventListener('click', function (e) { if (e.target.closest('.sm__in a')) set(false); });
  document.addEventListener('pointerdown', function (e) { if (sm.classList.contains('is-open') && !sm.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  new IntersectionObserver(function (es) { var out = !es[0].isIntersecting; sm.classList.toggle('is-on', out); if (!out) set(false); }, { rootMargin: '-40px 0px 0px 0px' }).observe(hd);
})();


// 12.12 · Живая карта как у Osmo (store locator): MapLibre GL + бесплатные тайлы OpenFreeMap, без ключей и оплаты (Mapbox платный и ограничен в РФ).
// Грузится, только когда блок дилеров подъезжает к экрану. Не загрузилась за 10 с — остаётся SVG-карта. ?map=svg — всегда SVG (прежний вариант).
(function () {
  var box = document.querySelector('[data-map]'); if (!box || /[?&]map=svg/.test(location.search) || !('IntersectionObserver' in window)) return;
  var lis = [].slice.call(box.parentNode.querySelectorAll('.dlr__list li[data-ll]'));
  var CDN = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5/dist/maplibre-gl.';
  var start = function () {
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = CDN + 'css'; document.head.appendChild(css);
    var js = document.createElement('script'); js.src = CDN + 'js'; js.onload = init; document.head.appendChild(js);
  };
  var init = function () {
    var ML = window.maplibregl; if (!ML) return;
    var el = document.createElement('div'); el.className = 'dlr__gl'; box.appendChild(el);
    var pts = lis.map(function (li) { var ll = li.dataset.ll.split(',').map(Number), hq = li.textContent === 'Казань'; return { n: li.textContent.replace(/\u00a0/g, ' '), c: [ll[1], ll[0]], busy: li.classList.contains('is-busy'), hq: hq, far: li.hasAttribute('data-far') }; });
    var bounds = pts.filter(function (p) { return !p.far; }).reduce(function (b, p) { return b.extend(p.c); }, new ML.LngLatBounds(pts[0].c, pts[0].c));
    var pad = innerWidth < 900 ? { top: 56, bottom: 48, left: 64, right: 52 } : { top: 72, bottom: 56, left: Math.max(110, innerWidth * .085), right: Math.max(84, innerWidth * .055) };
    var m = new ML.Map({ container: el, style: 'https://tiles.openfreemap.org/styles/positron', bounds: bounds, fitBoundsOptions: { padding: pad }, attributionControl: { compact: true },
      dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true,
      locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + колесо — приблизить карту', 'CooperativeGesturesHandler.MacHelpText': '⌘ + колесо — приблизить карту', 'CooperativeGesturesHandler.MobileHelpText': 'Двигайте карту двумя пальцами' } });
    var fail = setTimeout(function () { m.remove(); el.remove(); }, 10000);
    m.on('load', function () {
      clearTimeout(fail);
      // монохром сайта: без подписей и значков подложки, вода и земля тоном фона
      m.getStyle().layers.forEach(function (l) { if (l.type === 'symbol') m.setLayoutProperty(l.id, 'visibility', 'none'); });
      [['background', 'background-color', '#f5f5f4'], ['water', 'fill-color', '#e6e9ec']].forEach(function (x) { if (m.getLayer(x[0])) m.setPaintProperty(x[0], x[1], x[2]); });
      pts.forEach(function (p) {
        var quiet = /Чебоксары|Йошкар|Ульяновск|Тольятти|Саранск|Пенза|Набережные|Ижевск|Самара|Нижний/.test(p.n);   // плотно у Казани — подпись по наведению или при приближении
        var k = document.createElement('div'); k.className = 'ct mk' + (p.busy ? ' is-busy' : '') + (p.hq ? ' hq is-busy' : '') + (quiet ? ' is-q' : ''); k.dataset.city = p.n;
        k.innerHTML = '<span>' + (p.hq ? 'Склад · Казань' : p.n) + '</span>';
        new ML.Marker({ element: k, anchor: 'center' }).setLngLat(p.c).addTo(m);
      });
      box._gl = m; box.classList.add('is-gl');
      var near = function () { box.classList.toggle('is-near', m.getZoom() > 5.6); }; m.on('zoom', near); near();
      var sel = document.querySelector('[data-panel]'); sel = sel && sel.dataset.city;
      box.querySelectorAll('.ct.mk').forEach(function (g) { g.classList.toggle('is-sel', g.dataset.city === sel); });
      box._fly = function (city) {
        var p = city && pts.filter(function (x) { return x.n === city; })[0];
        if (p) m.flyTo({ center: p.c, padding: { left: 0 }, zoom: 7.2, speed: .9, curve: 1.4, essential: true }); else { m.setPadding({ left: 0 }); m.fitBounds(bounds, { padding: pad, duration: 1400 }); }
      };
    });
  };
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '1200px 0px' });
  io.observe(box);
})();

// 15.12 v8: слово GRÜNDECK на первом экране поднято выше (её просьба), но точки над Ü не заходят на линию «ДПК — Склад в Казани»:
// на любой ширине держим зазор 6 px под линией. 0.15em — где начинаются точки от верха блока слова (замерено в браузере).
(function () {
  var w = document.querySelector('.hero__word'), m = document.querySelector('.hero__meta');
  if (!w || !m) return;
  var fit = function () {
    w.style.marginTop = '';
    if (innerWidth < 900) return;
    var fs = parseFloat(getComputedStyle(w).fontSize), dots = w.getBoundingClientRect().top + fs * .15, line = m.getBoundingClientRect().bottom;
    var need = line + 6 - dots; if (need > 0) w.style.marginTop = Math.ceil(need) + 'px';
  };
  fit(); addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

// 16.12: кадр первого экрана подбирается так, чтобы полоса кустов (на фото 465–537 из 960 px) стояла ровно за первой строкой заголовка —
// белый текст читается на тёмной зелени. Сдвиг только в пределах запаса кадра: 0–30 % (30 % — как в макете 1440×900).
(function () {
  var ph = document.querySelector('.hero__ph'), cut = document.querySelector('.hero__cut img'), h1 = document.querySelector('.hero__h1');
  if (!ph || !h1) return;
  var fit = function () {
    ph.style.objectPosition = ''; if (cut) cut.style.objectPosition = '';
    if (innerWidth < 900) return;
    var r = ph.getBoundingClientRect(), s = Math.max(r.width / 1280, r.height / 960), ov = 960 * s - r.height;
    if (ov < 1) return;
    var hr = h1.getBoundingClientRect(), lh = parseFloat(getComputedStyle(h1).fontSize) * .98, line = hr.top + lh / 2 - r.top;
    var y = Math.max(0, Math.min(.3, (501 * s - line) / ov)), v = '50% ' + (y * 100).toFixed(1) + '%';
    ph.style.objectPosition = v; if (cut) cut.style.objectPosition = v;
  };
  fit(); addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

/* ═════ 26.12 · Город с подсказками, новый калькулятор, «Станьте дилером», варианты аватарок ═════ */
(function () {
  var root = document.documentElement, av = (location.search.match(/[?&]ava=([abc])/) || [])[1]; if (av) root.classList.add('ava-' + av);   // аватарки: в заголовке четыре голубых, в форме фото (основной) | ?ava=a — предмет | ?ava=b — знак на оттенке
  var norm = function (v) { return v.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim(); }, list = null, wait = null;
  var KZN = ['Казань', 'Татарстан', 55.796, 49.106];
  // список городов — из калькулятора клиента (DaData / Википедия, CC BY-SA 4.0), грузится при первом нажатии на поле
  var load = function () { return list ? Promise.resolve(list) : wait || (wait = fetch('cities.json').then(function (r) { return r.json(); }).then(function (d) { return (list = d); }).catch(function () { wait = null; return []; })); };
  var cityBox = function (inp, onPick, other) {   // other — последняя строка «Моего города нет в списке», как у клиента
    var box = inp.closest('[data-city-box]'), dd = document.createElement('div'), act = -1, cur = inp.value, found = [];
    dd.className = 'cty__dd'; dd.hidden = true; dd.setAttribute('role', 'listbox'); dd.id = inp.id + '-dd'; box.appendChild(dd);
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-controls', dd.id); inp.setAttribute('aria-autocomplete', 'list');
    var shut = function () { dd.hidden = true; act = -1; inp.setAttribute('aria-expanded', 'false'); };
    var mark = function () { [].forEach.call(dd.querySelectorAll('button'), function (b, i) { b.classList.toggle('is-on', i === act); b.setAttribute('aria-selected', i === act ? 'true' : 'false'); }); };
    var take = function (c) { cur = c[0]; inp.value = cur; shut(); onPick(c); };
    var BIG = 'Казань,Москва,Санкт-Петербург,Новосибирск,Екатеринбург,Нижний Новгород,Красноярск,Челябинск,Самара,Уфа,Ростов-на-Дону,Краснодар,Омск,Воронеж,Пермь,Волгоград,Саратов,Тюмень,Тольятти,Ижевск,Барнаул,Ульяновск,Чебоксары,Йошкар-Ола,Оренбург,Пенза,Рязань,Набережные Челны,Нижнекамск,Альметьевск,Бугульма,Симферополь,Обнинск,Новороссийск,Киров,Калуга,Тула,Ярославль,Владимир,Сочи'.split(',');
    var rank = function (c) { var i = BIG.indexOf(c[0]); return i < 0 ? 999 : i; };   // крупные города — первыми в подсказках
    var draw = function () {
      var q = norm(inp.value); if (!q || !list) { shut(); return; }
      found = list.filter(function (c) { return norm(c[0]).indexOf(q) === 0; }).sort(function (a, b) { return rank(a) - rank(b); }).concat(list.filter(function (c) { return norm(c[0]).indexOf(q) > 0; })).slice(0, 5); act = found.length ? 0 : -1;
      dd.textContent = '';
      found.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('role', 'option'); var n = document.createElement('b'), r = document.createElement('span'); n.textContent = c[0]; r.textContent = c[1] === c[0] ? '' : c[1]; b.append(n, r); b.addEventListener('click', function () { take(c); }); dd.appendChild(b); });
      if (!found.length) { var e = document.createElement('p'); e.textContent = 'Не нашли город. Напишите его в заявке — посчитаем.'; dd.appendChild(e); }
      else { var src = document.createElement('small'); src.innerHTML = 'Города: <a href="https://github.com/hflabs/city" target="_blank" rel="noopener">DaData</a>, CC BY-SA 4.0'; dd.appendChild(src); }
      if (other) { var ob = document.createElement('button'), on = document.createElement('b'); ob.type = 'button'; ob.tabIndex = -1; ob.setAttribute('role', 'option'); on.textContent = 'Моего города нет в списке'; ob.appendChild(on); ob.addEventListener('click', function () { take(other); }); found.push(other); dd.insertBefore(ob, dd.querySelector('small')); if (act < 0) act = 0; }
      dd.hidden = false; inp.setAttribute('aria-expanded', 'true'); mark();
    };
    dd.addEventListener('mousedown', function (e) { e.preventDefault(); });
    inp.addEventListener('focus', function () { inp.select(); load(); });
    inp.addEventListener('input', function () { load().then(draw); });
    inp.addEventListener('blur', function () { setTimeout(function () { shut(); inp.value = cur; }, 120); });
    inp.addEventListener('keydown', function (e) {
      if (dd.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) act = (act + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length; mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (found[act]) take(found[act]); }
      else if (e.key === 'Escape') { e.stopPropagation(); inp.value = cur; shut(); }
    });
    return { set: function (n) { return load().then(function (l) { var c = l.filter(function (x) { return x[0] === n; })[0] || [n, '', NaN, NaN]; take(c); }); } };
  };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }, RUB = '\u00a0₽';

  // ── калькулятор: та же логика, что у клиента (Grundeck_Partner.html). Суммы считаем в копейках, как у него
  var c2 = document.querySelector('[data-calc2]');
  if (c2) (function () {
    var q = function (s) { return c2.querySelector(s); }, rng = q('[data-c-rng]'), sum = q('[data-c-sum]'), rul = q('[data-c-rul]'), steps = [].slice.call(c2.querySelectorAll('[data-c-steps] button'));
    var MIN = +rng.min, MAX = +rng.max, city = KZN, LOW = ['Нижний Новгород', 'Екатеринбург', 'Уфа', 'Самара', 'Пермь', 'Саратов', 'Волгоград', 'Москва'];   // порог 150 000 ₽ — список клиента, 28.12 сверено с Grundeck_Partner (2).html; Казань — по общему правилу, 300 000 ₽
    var buyOf = function (v, r) { return Math.floor((v * 100 * (100 - r) + 50) / 100) / 100; };
    var deal = function (v) { var r = 28; if (buyOf(v, 28) >= 500000) r = 30; if (buyOf(v, 30) >= 1000000) r = 33; if (buyOf(v, 33) >= 1500000) r = 35; return r; };
    var NEED = [[500000 / .72, 30], [1000000 / .70, 33], [1500000 / .67, 35]];
    var km = function (c) { var k = Math.PI / 180, h = Math.pow(Math.sin((c[2] - KZN[2]) * k / 2), 2) + Math.cos(KZN[2] * k) * Math.cos(c[2] * k) * Math.pow(Math.sin((c[3] - KZN[3]) * k / 2), 2); return 12742.0176 * Math.asin(Math.sqrt(Math.min(1, h))); };
    var free = function (c) { return LOW.indexOf(c[0]) > -1 ? 150000 : c[0] === 'Санкт-Петербург' || km(c) <= 1000 ? 300000 : null; };
    var OTHER = ['Другой город', '', NaN, NaN], feeBox = q('[data-c-feebox]'), feeIn = q('[data-c-fee]'), fee = null;
    var shown = 210000, raf = 0, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, big = q('[data-c-gain]');
    var roll = function (to) { cancelAnimationFrame(raf); if (reduced || document.hidden) { shown = to; big.textContent = fmt(to) + RUB; return; } var from = shown, t0 = 0; raf = requestAnimationFrame(function st(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; big.textContent = fmt(shown) + RUB; if (k < 1) raf = requestAnimationFrame(st); }); };
    var up = function (v, typing) {
      var r = deal(v), buy = Math.round(buyOf(v, r)), gain = v - buy, nx = NEED.filter(function (x) { return deal(v) < x[1]; })[0], th = free(city), ship = q('[data-c-ship]'), oth = city === OTHER, ok = th !== null && buy >= th, net = oth && fee !== null ? gain - fee : gain;
      feeBox.hidden = !oth; q('[data-c-cap]').textContent = ok ? 'С\u00a0этого заказа вам остаётся' : oth && fee !== null ? 'Ваша прибыль после\u00a0доставки' : 'Ваша прибыль до\u00a0вычета доставки';
      if (!typing) sum.value = fmt(v);
      rul.style.setProperty('--p', Math.max(0, Math.min(100, (v - MIN) / (MAX - MIN) * 100)) + '%');
      roll(net); q('[data-c-buy]').textContent = fmt(buy) + RUB; q('[data-c-pc]').textContent = String(Math.round(net / v * 1000) / 10).replace('.', ',').replace('-', '−') + '%'; q('[data-c-split]').style.setProperty('--pay', (100 - r) + '%');
      q('[data-c-next]').textContent = nx ? 'ещё ' + fmt(Math.ceil((nx[0] - v) / 10000) * 10000) + RUB + ' до\u00a0' + nx[1] + '%' : 'максимальная';
      steps.forEach(function (b, i) { var p = [28, 30, 33, 35][i]; b.classList.toggle('is-on', p === r); b.classList.toggle('is-past', p < r); b.setAttribute('aria-pressed', p === r ? 'true' : 'false'); });
      ship.textContent = oth ? (fee !== null ? 'Учтена в\u00a0прибыли' : 'Укажите ниже') : th === null || isNaN(city[2]) ? 'Рассчитаем' : ok ? 'Бесплатно' : 'Ещё ' + fmt(Math.ceil((th - buy) / 1000) * 1000) + RUB + ' до\u00a0бесплатной';
      q('[data-calc-out]').textContent = fmt(v) + RUB + ' по рознице, ваши ' + fmt(net) + RUB; q('[data-c-cn]').textContent = city[0];
    };
    var val = 700000;
    rng.addEventListener('input', function () { val = +rng.value; up(val); });
    sum.addEventListener('input', function () { var v = +sum.value.replace(/\D/g, '').slice(0, 9); if (v) { val = v; rng.value = Math.min(MAX, Math.max(MIN, v)); up(v, true); } });
    sum.addEventListener('focus', function () { sum.select(); });
    sum.addEventListener('blur', function () { up(val); }); sum.addEventListener('keydown', function (e) { if (e.key === 'Enter') sum.blur(); });
    steps.forEach(function (b) { b.addEventListener('click', function () { val = +b.dataset.min; rng.value = val; up(val); }); });
    cityBox(q('[data-c-city]'), function (c) { if (c !== city) { fee = null; feeIn.value = ''; } city = c; up(val); if (c === OTHER) feeIn.focus(); }, OTHER);
    feeIn.addEventListener('input', function () { var d = feeIn.value.replace(/\D/g, '').slice(0, 9); fee = d ? +d : null; feeIn.value = d ? fmt(d) : ''; up(val, document.activeElement === sum); });
    up(val);
  })();

  // ── «Станьте дилером»: выбор сразу виден на карточке слева и уходит в форму
  var jn = document.querySelector('[data-join]');
  if (jn) (function () {
    var q = function (s) { return jn.querySelector(s); }, go = q('[data-jn-go]'), inp = q('[data-jn-city]'), chips = [].slice.call(jn.querySelectorAll('.jn2__ch button')), T = { 'Магазин': 'Ваш магазин', 'Стройка': 'Ваша стройка', 'Дизайн': 'Ваша студия', 'Другое': 'Ваша компания' };
    var place = function (c) {
      var P = (window.GD_PARTNERS || {})[c] || [], n = Math.max(0, 3 - P.length), cin = (window.GD_IN || {})[c];
      go.dataset.city = c; q('[data-jn-c]').textContent = c + ' · ' + (n ? 'свободно ' + n + '\u00a0из\u00a03' : 'лист ожидания');
      q('[data-jn-b]').innerHTML = ''; q('[data-jn-b]').textContent = 'Занять место ' + (cin ? cin.replace(/&nbsp;/g, '\u00a0') : '· ' + c);
      chips.forEach(function (b) { b.classList.toggle('is-on', b.textContent === c); });
    };
    var cb = cityBox(inp, function (c) { place(c[0]); });
    chips.forEach(function (b) { b.addEventListener('click', function () { cb.set(b.textContent); }); });
    jn.querySelectorAll('[data-who][data-ob]').forEach(function (b) { b.addEventListener('click', function () {
      jn.querySelectorAll('[data-who][data-ob]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      go.dataset.who = b.dataset.who; q('[data-jn-t]').textContent = T[b.dataset.who]; q('[data-jn-ava]').className = 'ob ob--' + b.dataset.ob;
    }); });
    place('Казань');
  })();
})();
