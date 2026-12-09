// 10.12 · версия 4: ролики «Поставщика» играют сами без звука (первые два сразу, остальные — когда видны), по нажатию — во весь экран со звуком; Булат — мини-сообщение
(function () {
  var h = document.documentElement; if (!h.classList.contains('ver4')) return;
  if (/[?&]pv=a/.test(location.search)) h.classList.add('pv-a');
  function play(v) { if (!v) return; if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p) p.catch(function () {}); }
  var vids = [].slice.call(document.querySelectorAll('.v4pv video'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      var v = e.target, first = v.hasAttribute('data-first');
      if (e.isIntersecting && (first || e.intersectionRatio > .5)) play(v); else if (!e.isIntersecting || !first) v.pause();
    }); }, { threshold: [0, .5] });
    vids.forEach(function (v) { io.observe(v); });
  }
  document.querySelectorAll('.v4pv [data-full]').forEach(function (a) { a.addEventListener('click', function (ev) {
    ev.preventDefault(); openVideo(a.querySelector('video').getAttribute('src'));
  }); });
  // общий просмотр со звуком
  var ov = document.createElement('div'); ov.className = 'v4bm-ov'; ov.innerHTML = '<video playsinline controls></video><button aria-label="Закрыть">✕</button>';
  document.body.appendChild(ov); var ovv = ov.querySelector('video');
  function openVideo(src) { ovv.src = src; ovv.muted = false; ov.classList.add('is-on'); play(ovv); }
  function close() { ov.classList.remove('is-on'); ovv.pause(); ovv.removeAttribute('src'); ovv.load(); }
  ov.addEventListener('click', function (e) { if (e.target !== ovv) close(); });
  ovv.addEventListener('ended', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('is-on')) close(); });
  // Булат: кружок крутит первые 3 секунды без звука
  document.querySelectorAll('.v4bm').forEach(function (b) {
    var v = b.querySelector('video');
    v.addEventListener('timeupdate', function () { if (v.currentTime > 3.2) v.currentTime = .3; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? play(v) : v.pause(); }).observe(b);
    b.addEventListener('click', function () { openVideo(b.getAttribute('data-src')); });
  });
})();

// 11.12 · Стресс-тест: порядок вино → КЛЮЧ (центр, живой ролик) → кипяток; метки ставим на место действия
(function () {
  var h = document.documentElement; if (!h.classList.contains('ver4')) return;
  var list = document.querySelector('#test .d3__list'); if (!list) return;
  var t = list.querySelectorAll('.test'); if (t.length < 3) return;
  var vino = t[0], kip = t[1], key = t[2];
  list.insertBefore(key, kip);
  [[vino, '58%', '46%'], [key, '46%', '58%'], [kip, '50%', '74%']].forEach(function (a) { a[0].style.setProperty('--sx', a[1]); a[0].style.setProperty('--sy', a[2]); });
  var m = key.querySelector('.test__media'), img = m.querySelector('img');
  var v = document.createElement('video');
  v.src = 'assets/blocks/d3-klyuch.mp4'; v.poster = 'assets/blocks/d3-klyuch-cover.jpg';
  v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none';
  v.setAttribute('aria-label', 'Ролик: царапаем доску ключом');
  m.insertBefore(v, m.firstChild); if (img) img.style.display = 'none';
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
  }, { threshold: .35 }).observe(m);
})();

// 11.12 · пока идёт прелоадер, начинаем буферить первые два рилса «Поставщика» (файлы с faststart — старт мгновенный), но после картинок первого экрана
(function () {
  if (!document.documentElement.classList.contains('ver4')) return;
  function warm() { [].forEach.call(document.querySelectorAll('.v4pv video[data-first]'), function (v) { if (!v.offsetParent && !v.closest('.v4r')) return; if (!v.getClientRects().length) return; v.preload = 'auto'; try { v.load(); } catch (e) {} }); }
  if (document.readyState === 'complete') setTimeout(warm, 200); else window.addEventListener('load', function () { setTimeout(warm, 200); });
})();
// 11.12 · порядок в v4: «Поставщик» → Каталог (превью) → «Проверили доску» → «Второе поколение» → «Крутите доску» и дальше
(function () {
  if (!document.documentElement.classList.contains('ver4')) return;
  var gen = document.getElementById('catalog'), pin = document.querySelector('[data-s3d-pin]') || document.getElementById('samples');
  if (gen && pin && pin.parentNode) pin.parentNode.insertBefore(gen, pin);
})();
