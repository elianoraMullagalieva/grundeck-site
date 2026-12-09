// 10.12 · Прелоадер «Перелистывание» (plflip.css). Кривая счётчика снята с рефа покадрово:
// 0,1,2,4,6,10,14 … 48 (середина) … 92,95,97,99,100 за ≈2,4 с — это 50·(1 − cos(π·t/T)). Цифры меняются мгновенно, без прокрутки.
(function () {
  var root = document.documentElement, pl = document.querySelector('.plf');
  if (!pl || !root.classList.contains('pl-on') || !root.classList.contains('pl-flip')) return;
  var num = pl.querySelector('.plf__num'), box = pl.querySelector('.plf__pic');
  var srcs = (box.getAttribute('data-pics') || '').split(' ').filter(Boolean), imgs = [], ready = [];
  srcs.forEach(function (s, k) {
    var im = new Image(); im.alt = ''; im.decoding = 'async';
    im.onload = function () { ready.push(k); ready.sort(function (a, b) { return a - b; }); };
    im.src = s; box.appendChild(im); imgs.push(im);
  });
  var T = 2400, STEP = 110, HOLD = 420, t0 = performance.now(), cur = -1, done = false;
  function show(k) { if (k === cur || !imgs[k]) return; if (imgs[cur]) imgs[cur].classList.remove('is-on'); imgs[k].classList.add('is-on'); cur = k; }
  // 10.12 поздно: «готово» = страница загружена И фото первого экрана уже декодированы —
  // иначе декодирование большой картинки приходится ровно на уход шторки и всё дёргается
  var pageReady = false;
  function decodeHero() {
    var ims = Array.prototype.slice.call(document.querySelectorAll('.hero img'));
    Promise.all(ims.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(function () { pageReady = true; });
  }
  if (document.readyState === 'complete') decodeHero(); else window.addEventListener('load', decodeHero);
  function tick(now) {
    var el = Math.max(0, now - t0), p = Math.min(1, el / T);
    var v = Math.round(50 * (1 - Math.cos(Math.PI * p)));
    if (v >= 100 && !pageReady && el < 5000) v = 99;          // ждём загрузку страницы, но не дольше 5 с
    v = Math.max(0, Math.min(100, v));
    num.textContent = String(v);
    if (v < 100 && ready.length) show(ready[Math.floor(el / STEP) % ready.length]);
    if (v >= 100) { show(imgs.length - 1); if (!done) { done = true; setTimeout(finish, HOLD); } return; }
    requestAnimationFrame(tick);
  }
  // 10.12 поздно · крупный логотип прелоадера уменьшается и «садится» на место логотипа в шапке, пока шторка уезжает
  var logo = pl.querySelector('.plf__logo');
  if (logo) root.classList.add('plf-logo');          // шапки ещё нет в DOM (скрипт стоит выше) — ищем её в момент вылета
  function fly() {
    var head = document.querySelector('.hero .top__logo img');
    if (!logo || !head) { root.classList.add('plf-landed'); return; }
    var a = logo.getBoundingClientRect(), b = head.getBoundingClientRect();
    if (!a.width || !b.width) { root.classList.add('plf-landed'); return; }
    var c = logo.cloneNode(); c.className = 'plf-fly';
    c.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px';
    document.body.appendChild(c); logo.style.visibility = 'hidden';
    var to = 'translate3d(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px,0) scale(' + (b.width / a.width) + ')';
    var land = function () { root.classList.add('plf-landed'); c.remove(); };
    if (c.animate) c.animate([{ transform: 'translate3d(0,0,0) scale(1)' }, { transform: to }], { duration: 1150, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' }).onfinish = land;
    else { c.style.transform = to; setTimeout(land, 1150); }
  }
  // Связка выхода (10.12 поздно): 0 мс — цифры, фото и подпись гаснут, логотип начинает уменьшаться и лететь в шапку;
  // 180 мс — шторка уезжает вверх (страница больше не «подталкивается» снизу — это и давало рывки);
  // 260 мс — старт интро первого экрана: большое слово GRÜNDECK поднимается, пока логотип ещё летит.
  function finish() {
    if (finish.ran) return; finish.ran = true; done = true;
    pl.classList.add('is-leaving');
    fly();
    setTimeout(function () { pl.classList.add('is-out'); }, 180);
    setTimeout(function () { document.dispatchEvent(new CustomEvent('pl:done')); }, 260);
    setTimeout(function () { pl.classList.add('is-gone'); root.classList.remove('pl-on'); }, 1200);
  }
  requestAnimationFrame(tick);
  setTimeout(finish, 6500);   // страховка: вкладка в фоне / кадры не идут
})();
