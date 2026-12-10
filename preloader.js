// 10.12: счётчик не уходит в минус (кадр rAF мог прийти раньше старта — отсюда «−1%» и зависание)
// 09.12 ночь · Прелоадер GRÜNDECK: счётчик честный — фото первого экрана, вырезка дома и шрифт; минимум 1,8 с, максимум 4,5 с.
(function () {
  var root = document.documentElement, pl = document.querySelector('.pl');
  if (!pl || !root.classList.contains('pl-on') || root.classList.contains('pl-flip')) return;   // 10.12: по умолчанию работает plflip.js, доска — ?pl=board
  var C = [
    { n: 'Орех', dk: '#6c5541', core: '#5e4a3a', sw: '#8d745d' },
    { n: 'Шоколад', dk: '#4f4136', core: '#4a3d33', sw: '#6d5b4d' },
    { n: 'Графит', dk: '#52514d', core: '#4b4a47', sw: '#6e6d69' },
    { n: 'Пепел', dk: '#857c72', core: '#7d756c', sw: '#a29990' }
  ];
  var board = pl.querySelector('.pl__board'), tex = pl.querySelectorAll('.pl__tex'),
      num = pl.querySelector('.pl__num span'), name = pl.querySelector('.pl__color b span'), bar = pl.querySelector('.pl__bar');
  // 11.12: ждём то, что нужно первым двум блокам: фото и вырезка дома (webp вместо png 900 КБ), кадр ступеней; в v4 — фото в строке «Поставщика» и обложки первых рилсов
  var webp = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
  var urls = ['assets/hero-house.jpg', webp ? 'assets/house-cutout.webp' : 'assets/house-cutout.png', 'assets/hero-stairs-v3.jpg'];
  if (root.classList.contains('ver4') && !root.classList.contains('ver5')) urls.push('assets/blocks/pill-walnut.jpg', 'assets/blocks/pill-sky.jpg', 'assets/blocks/pill-terrasa.jpg', 'assets/reels/tg-2676.jpg', 'assets/reels/tg-2658.jpg');
  // 11.12 · доска появлялась поздно: three.js → OrbitControls → RoomEnvironment → тиснение грузились цепочкой, по очереди, и делили канал с фото.
  // Теперь все части 3D качаются сразу и параллельно, а кадр ступеней (нужен только для «видео») — с низким приоритетом
  if (root.classList.contains('ver3')) {
    ['assets/board3d.js?v=1013a', 'assets/vendor/three/addons/controls/OrbitControls.js', 'assets/vendor/three/addons/environments/RoomEnvironment.js'].forEach(function (h) { var l = document.createElement('link'); l.rel = 'modulepreload'; l.href = h; document.head.appendChild(l); });
    var gr = new Image(); gr.fetchPriority = 'high'; gr.src = 'assets/3d/grain.jpg';
  }
  var loaded = 0, total = urls.length + 1;
  urls.forEach(function (u) { var im = new Image(); if (/stairs/.test(u)) im.fetchPriority = 'low'; im.onload = im.onerror = function () { loaded++; }; im.src = u; });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { loaded++; });
  var t0 = performance.now(), shown = 0, ci = -1, done = false;
  var v3 = root.classList.contains('ver3'), ui3 = null, KEYS = ['walnut', 'chocolate', 'graphite', 'ash'];
  var swBtns = pl.querySelectorAll('.pl__sw-row button'), swName = pl.querySelector('.pl__sw-cap b');
  var manual = -1, lastTouch = -1e9, pressed = false;
  function setColor(i) {
    i = Math.max(0, Math.min(3, i | 0));
    if (i === ci) return; ci = i;
    board.style.setProperty('--dk', C[i].dk); board.style.setProperty('--core', C[i].core);
    pl.style.setProperty('--sw', C[i].sw); name.textContent = C[i].n;
    tex.forEach(function (t, k) { t.classList.toggle('is-on', k === i); });
    if (swBtns.length) { swBtns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); swName.textContent = C[i].n; }
    if (ui3 && ui3.onColor) ui3.onColor(KEYS[i]);
  }
  setColor(0);
  // 10.12 поздно · v3: в прелоадере — та же 3D-доска, что в блоке «Крутите доску» (three.js), по центру и крупно.
  // Пока three.js грузится — видна CSS-доска; счётчик ждёт 3D на 99 (не дольше 4,5 с). Свотчи внизу кликабельны.
  if (v3) {
    total++;
    var st3 = pl.querySelector('.pl__3d');
    ui3 = { color: 'walnut', light: 'day' };
    var ok3 = function () { loaded++; ok3 = function () {}; };
    import('./assets/board3d.js?v=1013a').then(function (m) {
      m.initBoard3D(st3, ui3);
      var wait = setInterval(function () { if (st3.classList.contains('is-ready')) { clearInterval(wait); pl.classList.remove('no-3d'); pl.classList.add('has-3d'); ok3(); } else if (st3.classList.contains('is-fallback')) { clearInterval(wait); pl.classList.add('no-3d'); ok3(); } }, 100);
    }).catch(function () { pl.classList.add('no-3d'); ok3(); });
    swBtns.forEach(function (b) { b.addEventListener('click', function () { lastTouch = performance.now(); manual = +b.dataset.k; setColor(manual); }); });
    // 3D крутит OrbitControls на холсте; здесь только отмечаем, что доску держат (шторка ждёт)
    pl.addEventListener('pointerdown', function () { pressed = true; lastTouch = performance.now(); pl.classList.add('is-drag'); });
    pl.addEventListener('pointermove', function () { if (pressed) lastTouch = performance.now(); });
    var up3 = function () { pressed = false; lastTouch = performance.now(); pl.classList.remove('is-drag'); };
    pl.addEventListener('pointerup', up3); pl.addEventListener('pointercancel', up3);
    setTimeout(function () { if (!pl.classList.contains('has-3d')) pl.classList.add('no-3d'); }, 1200);   // 11.12: 3D не успело за 1,2 с — пока показываем CSS-доску (раньше пустая сцена висела до 4,5 с)
  }
  // 10.12 поздно · Доску можно крутить мышью и пальцем: вращение ведёт JS (раньше — CSS-анимация pl-spin).
  // Пока доску держат и ещё 1,6 с после — шторка ждёт (не дольше 12 с), цвета продолжают меняться по кругу.
  var rx = 64, rz = -20, vx = 0, vz = 0, AUTO = 112, drag = null, prev = t0;
  board.style.animation = 'pl-bob 3.2s ease-in-out infinite';
  var stage = pl.querySelector('.pl__stage');
  if (!v3) pl.addEventListener('pointerdown', function (e) {
    if (finish.ran) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vx = vz = 0;
    pl.classList.add('is-drag'); lastTouch = performance.now();
    try { pl.setPointerCapture(e.pointerId); } catch (_) {}
  });
  pl.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var now = performance.now(), dt = Math.max(8, now - drag.t) / 1000;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    rz += dx * 0.45; rx -= dy * 0.45;
    vz = dx * 0.45 / dt; vx = -dy * 0.45 / dt;
    drag = { x: e.clientX, y: e.clientY, t: now }; lastTouch = now;
    board.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg)';   // сразу, не дожидаясь кадра
  });
  function up() { if (!drag) return; drag = null; pl.classList.remove('is-drag'); lastTouch = performance.now(); }
  pl.addEventListener('pointerup', up); pl.addEventListener('pointercancel', up);
  function spin(now) {
    var dt = Math.min(0.05, Math.max(0, now - prev) / 1000); prev = now;
    if (!drag) {
      vz += (AUTO - vz) * Math.min(1, dt * 1.6);            // инерция затухает до спокойного автоворота
      vx *= Math.pow(0.04, dt);
      rz += vz * dt; rx += vx * dt;
      if (Math.abs(vx) < 30) rx += (64 - rx) * Math.min(1, dt * 0.9);   // наклон мягко возвращается к исходному
    }
    board.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg)';
  }
  var holding = function (now) { return drag || pressed || now - lastTouch < 1600; };
  function tick(now) {
    spin(now);
    // 10.12: счётчик как в «Перелистывании» — кривая 50·(1 − cos(π·t/T)), цифры меняются мгновенно; ждёт ресурсы на 99, но не дольше 4,5 с
    var el = Math.max(0, now - t0), p = Math.min(1, el / (v3 ? 3400 : 2400));   // 10.12 ночь: v3 — на секунду дольше, чтобы успели покрутить
    var v = Math.round(50 * (1 - Math.cos(Math.PI * p)));
    if (v >= 100 && loaded < total && el < (v3 ? 5500 : 4500)) v = 99;
    v = Math.max(0, Math.min(100, v));
    num.textContent = String(v); bar.style.setProperty('--p', v);
    if (manual >= 0) {}
    else if (v3) { if (v < 100 || holding(now)) setColor(Math.floor(el / 1300) % 4); }   // 10.12 ночь: v3 — цвет меняется вдвое медленнее (было ~600 мс)
    else if (v < 100) setColor(Math.min(3, Math.floor(v / 25)));
    else if (holding(now)) setColor(Math.floor(el / 1200) % 4);
    if (v >= 100 && !done && !(holding(now) && el < 12000)) { done = true; setTimeout(finish, 320); }
    if (!finish.ran) requestAnimationFrame(tick);
  }
  function finish() {
    if (finish.ran) return;
    if (holding(performance.now()) && performance.now() - t0 < 12000) { setTimeout(finish, 400); return; }
    finish.ran = true; done = true; drag = null; pressed = false;
    pl.classList.add('is-out');
    root.classList.remove('pl-on-hold');
    document.dispatchEvent(new CustomEvent('pl:done'));
    setTimeout(function () { pl.classList.add('is-gone'); root.classList.remove('pl-on'); }, 1050);
  }
  requestAnimationFrame(tick);
  // 10.12: страховка — даже если вкладка в фоне или кадры не идут, шторка уходит через 6 с (если доску не крутят)
  setTimeout(finish, v3 ? 7000 : 6000);
})();
