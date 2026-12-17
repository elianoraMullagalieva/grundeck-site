// GRÜNDECK · версия 7. Всё лёгкое: кадры рисуются, только пока блок на экране; тяжёлое (3D, видео) грузится по мере прокрутки.
(function () {
  'use strict';
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (/[?&]word=0\b/.test(location.search)) root.classList.add('no-word');   // 16.12: вариант первого экрана без большой надписи GRÜNDECK за домом — ?word=0
  var BOARD = /[?&]board=old\b/.test(location.search) ? './board-v1.js?v=6' : /[?&]board=grav\b/.test(location.search) ? './board-grav.js?v=4' : './board.js?v=15';   // 16.12: ?board=grav — доска с гравировкой GRÜNDECK (новый файл)   // 11.12: доска по фотосессии; прежняя — ?board=old

  // ── 0 · Прелоадер, как в версии 5. Счётчик честный: ждёт фото и вырезку дома, шрифт и 3D-доску (на 99, не дольше 5,5 с).
  // Кривая 50·(1 − cos(π·t/T)); цвет доски меняется сам раз в 1,3 с, пока его не выбрали. Пока доску держат — шторка ждёт (не дольше 12 с)
  var pl = document.querySelector('.pl');
  if (pl && root.classList.contains('pl-on')) (function () {
    var num = pl.querySelector('.pl__num span'), bar = pl.querySelector('.pl__bar'), st = pl.querySelector('.pl__3d');
    var btns = pl.querySelectorAll('.pl__colors button'), KEYS = ['graphite', 'ash', 'walnut', 'chocolate'];
    var webp = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
    var loaded = 0, total = 4, t0 = performance.now(), manual = false, pressed = false, lastTouch = -1e9, done = false, ui = { color: 'graphite', light: 'day', watch: false, tumble: true }, board3d = null;
    var ok = function () { loaded++; };
    ['../assets/hero-house.jpg', webp ? '../assets/house-cutout.webp' : '../assets/house-cutout.png'].forEach(function (u) { var im = new Image(); im.onload = im.onerror = ok; im.src = u; });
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
      setTimeout(function () { pl.classList.add('is-gone'); root.classList.remove('pl-on', 'pl-leaving'); if (board3d) board3d.dispose(); }, 1900);
    }
    function tick(now) {
      var el = Math.max(0, now - t0), p = Math.min(1, el / 3400), v = Math.round(50 * (1 - Math.cos(Math.PI * p)));
      if (v >= 100 && loaded < total && el < 5500) v = 99;
      num.textContent = String(v); bar.style.setProperty('--p', v);
      if (!manual && !holding(now)) setColor(KEYS[Math.floor(el / 1300) % 4]);   // 11.12: пока доску держат, цвет сам не меняется — иначе она дёргалась в руке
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
    var SEL = '.ptn__row > .pk, .jn__card, .clc__ph, .dlv__ph, .bd__ph, .kit__card, .cv2__about, .cv2__more .csl__grid > *, .cv2__more .cc, .csl__grid > *, .ptab, .dc, .cv__i';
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
    var light = function (u) { if (fine && CW * (devicePixelRatio || 1) > 600) return u; return 'video/rl-' + u.split('/').pop().replace('.mp4', '-540.mp4'); };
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
      CW = small ? Math.round(Math.min(innerWidth * .56, 260)) : Math.round(Math.max(190, Math.min(360, 270 * u)));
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
  if (secs.length > 1 && fine && !reduced && !mg) (function () {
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
      if (document.readyState === 'complete') go3(); else addEventListener('load', go3);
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
      CW = small ? Math.round(Math.min(innerWidth * .7, 320, Math.max(220, fitH))) : Math.round(Math.max(240, Math.min(620 * Math.max(1, Math.min(innerWidth / 1440, innerHeight / 900)), innerWidth * .31, innerHeight * .64, fitH)) * .94)   // на 4К потолок растёт вместе с экраном;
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
      if (!dragged) { var c = e.target.closest && e.target.closest('.tq'), k = c ? cards.indexOf(c) : -1; if (k >= 0 && k !== front && !(fine && k === hover)) { setHover(-1); snap = rotFor(k); } }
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
  var calc = document.querySelector('[data-calc]');
  if (calc) (function () {
    var R = { kzn: { th: 150000, days: 'от 1 дня' }, ru: { th: 300000, days: 'от 3 дней' }, other: { th: 0, days: '' } };
    var MIN = 50000, MAX = 500000, N = 24, region = 'kzn', shown = 0, raf = 0;
    var q = function (s) { return calc.querySelector(s); };
    var vol = q('[data-calc-vol]'), out = q('[data-calc-out]'), earn = q('[data-calc-earn]'), ship = q('[data-calc-ship]'), hint = q('[data-calc-hint]'), bar = q('[data-calc-bar]'), mark = q('[data-calc-mark]'), meters = q('[data-calc-m]'), box = vol.closest('.rng');
    if (!/[?&]clc=a\b/.test(location.search)) calc.classList.add('is-b');   // 11.12: выбран вариант Б — пилюли над суммой; прежний (пилюли под табличкой) — ?clc=a
    var buy = q('[data-calc-buy]'), sell = q('[data-calc-sell]'), earn2 = q('[data-calc-earn2]'), ship2 = q('[data-calc-ship2]'), m2 = q('[data-calc-m2]');   // 11.12: расшифровка на небе
    var ppm = parseFloat(calc.dataset.ppm) || 0;
    var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    bar.innerHTML = new Array(N + 1).join('<i></i>');
    var sq = [].slice.call(bar.children);
    var tween = function (to) {
      cancelAnimationFrame(raf);
      if (reduced) { shown = to; earn.textContent = '≈ ' + fmt(to); return; }
      var from = shown, t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; earn.textContent = '≈ ' + fmt(Math.round(shown / 100) * 100); if (k < 1) raf = requestAnimationFrame(step); })(t0);
      clearTimeout(tween.t); tween.t = setTimeout(function () { cancelAnimationFrame(raf); shown = to; earn.textContent = '≈ ' + fmt(to); }, 600);
    };
    var update = function () {
      var v = +vol.value, r = R[region];
      box.style.setProperty('--p', ((v - MIN) / (MAX - MIN)) * 100 + '%');
      out.textContent = fmt(v) + ' ₽';
      meters.textContent = '≈ ' + (ppm ? fmt(v / ppm) : 'ХХ') + ' пог. м доски';
      tween(Math.round(v * 0.3 / 0.7 / 100) * 100);
      if (buy) { buy.textContent = fmt(v) + ' ₽'; sell.textContent = '≈ ' + fmt(Math.round(v / 0.7 / 100) * 100) + ' ₽'; earn2.textContent = '≈ ' + fmt(Math.round(v * 0.3 / 0.7 / 100) * 100) + ' ₽'; m2.textContent = meters.textContent.replace(/\s*доски$/, ''); }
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
    var show = function (k) { cur = (k + src.length) % src.length; var li = src[cur]; v.poster = li.dataset.p; v.src = li.dataset.v; v.muted = false; cap.textContent = 'Партнёр · ' + li.textContent.trim(); var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play(); }); };   // смена ролика — склейка, без наплыва
    window.gdLightbox = function (k) { open(lb); show(k); };
    var shut = function () { close(lb, function () { v.pause(); v.removeAttribute('src'); v.load(); }); };
    lb.querySelectorAll('[data-lb]').forEach(function (b) { b.addEventListener('click', function () { show(cur + +b.dataset.lb); }); });
    lb.querySelector('[data-close]').addEventListener('click', shut);
    lb.addEventListener('click', function (e) { if (e.target === lb) shut(); });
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
  // На GitHub Pages сервера нет (POST → 405) — там, как и раньше, человек видит «Спасибо» без отправки (демо).
  var fm = document.getElementById('form');
  if (fm) {
    var O = {
      calc: ['Расчёт', 'Точный расчёт заработка', 'Менеджер посчитает цену, доставку и заработок под ваш объём.'],
      samples: ['Образцы', 'Получить образцы', 'Покажем цвета и фактуры доски вживую — до закупки.'],
      dealer: ['Дилерам', 'Стать дилером', 'Расскажем условия и цены для вашего города.'],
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
      dealer: 'Расскажем дилерские условия для&nbsp;вашего города: цену до&nbsp;−30% к&nbsp;рыночной, доставку и&nbsp;как передаём вам заявки покупателей из&nbsp;региона.',
      other: 'Разберём вашу задачу и&nbsp;предложим формат: закупка, образцы, совместные объекты. Подберём то, что выгодно именно вам.',
      delivery: 'Подберём транспорт и&nbsp;срок под&nbsp;ваш город и&nbsp;объём и&nbsp;посчитаем доставку со&nbsp;склада в&nbsp;Казани.',
      docs: 'Соберём документы, которые нужны вам или&nbsp;вашему клиенту: сертификаты, технический лист, руководство по&nbsp;монтажу. Пришлём одним письмом.'
    };
    var set = function (key) {
      var o = O[key] || O.calc;
      fm.querySelector('[data-fm-kick]').textContent = o[0]; fm.querySelector('[data-fm-h]').textContent = o[1]; fm.querySelector('[data-fm-p]').textContent = o[2];
      var c = document.querySelector('[data-calc]'), r = c && c.querySelector('[data-calc-region] .is-on'), vo = c && c.querySelector('[data-calc-out]');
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
      btn.disabled = true; if (err) err.hidden = true;
      fetch('send.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return [404, 405, 501].indexOf(r.status) > -1 ? { demo: true } : r.json(); })   // сервера нет (GitHub Pages) — демо, как раньше
        .then(function (j) { btn.disabled = false; if (!j.demo && !j.ok) throw new Error(j.error); done(); })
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

// 11.12: партнёры по городам. Казань — реальный «Терраса №1» (контакты как в карточке роликов). Москва — ДЕМО (ХХ) для варианта «несколько партнёров».
window.GD_PARTNERS = {
  // 12.12: превью-карточка партнёра. reels — индексы роликов из кольца (откроются в просмотре); нет роликов — превью сайта (shot) и Instagram (ig: 6 кадров).
  // soc — какие соцсети есть у партнёра: tg, wa, mx, ig, yt. Пока материалы наши; Москва — ДЕМО (ХХ), чтобы показать второй вид карточки.
  'Казань': [{ n: 'Терраса №1', d: 'Монтаж террас', loc: 'Казань и Татарстан', ava: '../v7/img/ava-terrasa1-v2.jpg', tel: ['+7 917 394‑44‑56', 'tel:+79173944456'],
    site: '#', reels: [0, 1, 2, 3], soc: [['tg', 'https://t.me/terrasa_nomer1'], ['wa', 'https://wa.me/79173944456']] }],
  'Москва': [
    { n: 'Партнёр ХХ', d: 'Монтаж террас', loc: 'Москва и область', ava: '../v7/img/cases/w800/abb4f539.jpg', tel: ['+7 XXX XXX‑XX‑XX', '#'], site: '#', host: 'xx-terrace.ru',
      shot: '../v7/img/hero-terrace-v3.jpg', ig: ['b43143da', 'abb4f539', '1184c498', '79fc5f77', '7f4c8005', '90d21421'], igh: '@xx_terrace', soc: [['ig', '#'], ['tg', '#']] },
    { n: 'Партнёр ХХ', d: 'Строительный магазин', loc: 'Москва', ava: '../v7/img/blok5-02-magazin-2.jpg', tel: ['+7 XXX XXX‑XX‑XX', '#'], site: '#', host: 'xx-stroy.ru',
      shot: '../v7/img/blok5-02-magazin-2.jpg', ig: ['a5a069d9', '9de0a7c1', '8a6e6d46', '821cb8a6', '7491f6b3', '6c251aa8'], igh: '@xx_stroy', soc: [['tg', '#'], ['mx', '#'], ['yt', '#']] }
  ]
};
// «в Перми», «в Самаре» — для кнопки «Стать партнёром в …»
window.GD_IN = { 'Москва': 'в&nbsp;Москве', 'Санкт-Петербург': 'в&nbsp;Санкт-Петербурге', 'Казань': 'в&nbsp;Казани', 'Нижний Новгород': 'в&nbsp;Нижнем Новгороде', 'Самара': 'в&nbsp;Самаре', 'Уфа': 'в&nbsp;Уфе', 'Екатеринбург': 'в&nbsp;Екатеринбурге', 'Пермь': 'в&nbsp;Перми', 'Чебоксары': 'в&nbsp;Чебоксарах', 'Ульяновск': 'в&nbsp;Ульяновске', 'Набережные Челны': 'в&nbsp;Набережных Челнах', 'Ижевск': 'в&nbsp;Ижевске', 'Йошкар-Ола': 'в&nbsp;Йошкар-Оле', 'Саранск': 'в&nbsp;Саранске', 'Пенза': 'в&nbsp;Пензе', 'Оренбург': 'в&nbsp;Оренбурге', 'Тольятти': 'в&nbsp;Тольятти', 'Краснодар': 'в&nbsp;Краснодаре', 'Ростов-на-Дону': 'в&nbsp;Ростове-на-Дону', 'Воронеж': 'в&nbsp;Воронеже' };
(function () {
  var panel = document.querySelector('[data-panel]'), map = document.querySelector('[data-map]'); if (!panel || !map) return;
  var ARR = '<svg><use href="#arr"/></svg>', SLOTS = 3, ext = function (u) { return /^http/.test(u) ? ' target="_blank" rel="noopener"' : ''; };
  var reels = [].slice.call(document.querySelectorAll('.ring__src li'));
  // превью: ролики партнёра — или превью сайта и Instagram, если роликов нет
  var media = function (p) {
    if (p.reels && reels.length) return '<div class="pc3__m pc3__m--reels">' + p.reels.slice(0, 4).map(function (k) { var li = reels[k]; return li ? '<button type="button" class="pc3__reel" data-reel="' + k + '" style="background-image:url(' + li.dataset.p + ')" aria-label="Смотреть ролик"><i></i></button>' : ''; }).join('') + '</div>';
    if (p.shot) return '<div class="pc3__m"><a class="pc3__site-p" href="' + p.site + '"' + ext(p.site) + '><span class="pc3__bar"><i></i><i></i><i></i><em>' + p.host + '</em></span><img src="' + p.shot + '" alt="" loading="lazy"></a>' +
      '<a class="pc3__ig" href="' + ((p.soc.filter(function (x) { return x[0] === 'ig'; })[0] || [0, '#'])[1]) + '"><span class="pc3__igh"><svg><use href="#ig"/></svg>' + p.igh + '</span><span class="pc3__igg">' + p.ig.map(function (h) { return '<img src="../v7/img/cases/w800/' + h + '.jpg" alt="" loading="lazy">'; }).join('') + '</span></a></div>';
    return '';
  };
  var card = function (p, i) {
    return '<article class="pc3"><span class="pc3__k">Партнёр ' + (i + 1) + '</span>' +
      '<div class="pc3__top"><img class="pc3__ava" src="' + p.ava + '" alt=""><div><b>' + p.n + '</b><small>' + p.d + ' · ' + p.loc + '</small></div><a class="pc3__tel" href="' + p.tel[1] + '">' + p.tel[0] + '</a></div>' +
      media(p) +
      '<div class="pc3__links"><a class="pc3__site" href="' + p.site + '"' + ext(p.site) + '>Посетить веб-сайт' + ARR + '</a><span class="pc3__soc">' + p.soc.map(function (x) { return '<a class="msg" href="' + x[1] + '"' + ext(x[1]) + ' aria-label="' + x[0] + '"><svg><use href="#' + x[0] + '"/></svg></a>'; }).join('') + '</span></div></article>';
  };
  var free = function (city, i) {
    return '<article class="pc3 pc3--free"><span class="pc3__k">Место ' + (i + 1) + '</span><div class="pc3__top"><span class="pc3__ava pc3__dot" style="background-image:url(../v7/img/dot-' + (i % 2 ? 'sky' : 'pine') + '.jpg)"></span><div><b>Свободное место</b><small>Ваша компания · ' + city + '</small></div>' +
      '<a class="pc3__take" href="#form" data-form="dealer" data-city="' + city + '">Занять место</a></div></article>';
  };
  var zoomed = null;
  var show = function (city) {
    var list = window.GD_PARTNERS[city] || [], n = list.length, cin = window.GD_IN[city] || ('в&nbsp;' + city), out = [];
    panel.dataset.city = city;
    map.querySelectorAll('.ct').forEach(function (g) { g.classList.toggle('is-sel', g.dataset.city === city); });
    for (var i = 0; i < Math.max(SLOTS, n); i++) out.push(i < n ? card(list[i], i) : free(city, i));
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
  back.addEventListener('click', function () { zoomed = null; zoom(); });
  map.addEventListener('click', function (e) { var g = e.target.closest('.ct'); if (g) { zoomed = g.dataset.city; show(g.dataset.city); } });
  panel.addEventListener('click', function (e) { var r = e.target.closest('[data-reel]'); if (r && window.gdLightbox) window.gdLightbox(+r.dataset.reel); });
  new MutationObserver(function () { var sel = panel.dataset.city; map.querySelectorAll('.ct').forEach(function (g) { g.classList.toggle('is-sel', g.dataset.city === sel); }); }).observe(map, { childList: true });
  show('Казань');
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
    var pts = lis.map(function (li) { var ll = li.dataset.ll.split(',').map(Number), hq = li.textContent === 'Казань'; return { n: li.textContent.replace(/\u00a0/g, ' '), c: [ll[1], ll[0]], busy: li.classList.contains('is-busy'), hq: hq }; });
    var bounds = pts.reduce(function (b, p) { return b.extend(p.c); }, new ML.LngLatBounds(pts[0].c, pts[0].c));
    var m = new ML.Map({ container: el, style: 'https://tiles.openfreemap.org/styles/positron', bounds: bounds, fitBoundsOptions: { padding: 48 }, attributionControl: { compact: true },
      dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true,
      locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + колесо — приблизить карту', 'CooperativeGesturesHandler.MacHelpText': '⌘ + колесо — приблизить карту', 'CooperativeGesturesHandler.MobileHelpText': 'Двигайте карту двумя пальцами' } });
    var fail = setTimeout(function () { m.remove(); el.remove(); }, 10000);
    m.on('load', function () {
      clearTimeout(fail);
      // монохром сайта: без подписей и значков подложки, вода и земля тоном фона
      m.getStyle().layers.forEach(function (l) { if (l.type === 'symbol') m.setLayoutProperty(l.id, 'visibility', 'none'); });
      [['background', 'background-color', '#f7f7f6'], ['water', 'fill-color', '#e6e9ec']].forEach(function (x) { if (m.getLayer(x[0])) m.setPaintProperty(x[0], x[1], x[2]); });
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
        if (p) m.flyTo({ center: p.c, zoom: 7.2, speed: .9, curve: 1.4, essential: true }); else m.fitBounds(bounds, { padding: 48, duration: 1400 });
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
