// 11.12 · ВЕРСИЯ 5 (?ver=5) = версия 4, но второй блок тёмный: «Поставщик» (фраза с фото в строке) и «Объекты и монтаж» (3D-кольцо роликов) — один блок.
// Подключён ДО main.js: переносим блок роликов сразу после «Условий», чтобы main.js включил кольцо и тёмное меню над ним.
(function () {
  var h = document.documentElement; if (!h.classList.contains('ver5')) return;
  var about = document.getElementById('about'), reels = document.getElementById('reels'); if (!about || !reels) return;
  about.parentNode.insertBefore(reels, about);
  reels.classList.add('on-dark', 'v5blk');
  var head = reels.querySelector('.rl__head'), h2 = head && head.querySelector('.h2'), lead = head && head.querySelector('.bhead__lead');
  var line = about.querySelector('.v4pv__line');
  if (h2 && line) {
    var t = document.createElement('h2'); t.className = 'h2 v5line'; t.id = 'd7-title'; t.innerHTML = '<b>8&nbsp;лет</b> на&nbsp;рынке ДПК, <b>50&nbsp;000&nbsp;м²</b> смонтировано'; // 11.12: лаконично, без фото-вставок
    h2.replaceWith(t);
  }
  if (lead) lead.innerHTML = '<span class="rl__ln">Объекты и&nbsp;монтаж в&nbsp;коротких роликах:</span> <span class="rl__ln">стройка, ошибки и&nbsp;готовые террасы без&nbsp;постановки.</span>';
  // плашка партнёра: появляется на ролике под курсором (на телефоне — на переднем). Пока все ролики — от «Терраса №1»
  document.addEventListener('DOMContentLoaded', function () {
    reels.querySelectorAll('.rlr__card').forEach(function (c) {
      var s = document.createElement('span'); s.className = 'v5who';
      s.innerHTML = '<span class="v5who__ava"><img src="assets/team/bulat.jpg?v=2" alt="" width="64" height="64" draggable="false"></span><span><small>Видео партнёра</small><b>Терраса №1</b></span>';
      c.appendChild(s);
    });
    // 11.12 · блок ровно во весь экран: кольцо забирает всю высоту, что осталась под заголовком и над стрелками
    var rl = reels.querySelector('.rl'), host = reels.querySelector('.rlr'); if (!rl || !host) return;
    var tilt = host.querySelector('.rlr__tilt'), arc = host.querySelector('.rlr__arc'), nav = rl.querySelector('.rl__nav'), hd = rl.querySelector('.rl__head');
    var CH = parseFloat(arc.style.height) || 400;
    function fit() {
      var cs = getComputedStyle(rl), gap = parseFloat(cs.rowGap) || 0;
      var free = rl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - hd.offsetHeight - (nav ? nav.offsetHeight : 0) - gap * 2;
      var k = Math.max(.6, Math.min(innerWidth < 900 ? 1.22 : 1.6, free / (CH + 40)));   // на телефоне карточка не шире ~55% экрана
      host.style.height = Math.max(200, free) + 'px'; tilt.style.scale = k;
    }
    fit(); var tm = 0, lw = innerWidth; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(tm); tm = setTimeout(fit, 120); });   // 11.12: только при смене ширины — на телефоне адресная строка при скролле больше не дёргает кольцо
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  });
})();
