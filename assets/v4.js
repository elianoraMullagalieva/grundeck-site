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
