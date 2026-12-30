/* 10.0 · «Доска в цифрах»: полный оборот 3D-доски над газоном. Ролик грузится, только когда карточка рядом с экраном, и играет, только пока её видно. */
(function () {
  var box = document.querySelector('[data-b10]'); if (!box) return;
  if (window.GD10 && !window.GD10.now.dc) { box.parentNode.classList.add('is-old'); box.outerHTML = '<img class="po__kino" src="../v9-0/img/board-vecher.jpg" alt="" width="984" height="1188">'; return; }
  var v = box.querySelector('video'); v.muted = true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  function load() { if (!v.src) v.src = box.dataset.b10; }   // оба наблюдателя могут сработать в любом порядке
  new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '500px 400px' }).observe(box);
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) { load(); var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, { threshold: .15 }).observe(box);
})();
