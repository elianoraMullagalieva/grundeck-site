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
      s.innerHTML = '<span class="v5who__ava"><img src="assets/team/bulat.jpg" alt="" width="64" height="64" draggable="false"></span><span><small>Видео партнёра</small><b>Терраса №1</b></span>';
      c.appendChild(s);
    });
  });
})();
