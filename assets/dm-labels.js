// 11.12 · Карта дилеров: подписи городов видны сразу. Для каждой точки ищем сторону (справа → слева → сверху → снизу),
// где подпись не задевает другие точки, подписи и край карты. Не влезла ни с одной стороны — подпись только при наведении и выборе.
(function () {
  var field = document.querySelector('#dealers .dm__field'); if (!field) return;
  var pts = [].slice.call(field.querySelectorAll('.dm__pt')), SIDES = ['', 'is-left', 'is-up', 'is-down'];
  function hit(a, b, pad) { return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad; }
  function place() {
    var fr = field.getBoundingClientRect(); if (!fr.width) return;
    pts.forEach(function (p) { p.classList.remove('is-left', 'is-up', 'is-down', 'is-hid'); });
    var dots = pts.map(function (p) { return p.querySelector('i').getBoundingClientRect(); }), taken = [];
    // сначала выбранный город и Казань — им лучшие места
    var order = pts.slice().sort(function (a, b) { return (b.classList.contains('is-home') || b.classList.contains('is-on')) - (a.classList.contains('is-home') || a.classList.contains('is-on')); });
    order.forEach(function (p) {
      var me = pts.indexOf(p), s = p.querySelector('span'), best = null, top = p.classList.contains('is-home') || p.classList.contains('is-on');
      for (var k = 0; k < SIDES.length; k++) {
        p.classList.remove('is-left', 'is-up', 'is-down'); if (SIDES[k]) p.classList.add(SIDES[k]);
        var r = s.getBoundingClientRect();
        if (r.left < fr.left || r.right > fr.right || r.top < fr.top - 40 || r.bottom > fr.bottom + 10) continue;
        var n = dots.filter(function (d, i) { return i !== me && hit(r, d, 3); }).length * 2 + taken.filter(function (t) { return hit(r, t, 3); }).length * 3;
        if (!best || n < best.n) best = { k: k, n: n, r: r };
        if (n === 0) break;
      }
      p.classList.remove('is-left', 'is-up', 'is-down');
      // свободная сторона — подпись видна; выбранный город и Казань подписаны всегда, на стороне с наименьшим наложением
      if (best && (best.n === 0 || top)) { if (SIDES[best.k]) p.classList.add(SIDES[best.k]); taken.push(best.r); }
      else p.classList.add('is-hid');
    });
  }
  var t; function later() { clearTimeout(t); t = setTimeout(place, 60); }
  window.addEventListener('resize', later); window.addEventListener('load', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  document.addEventListener('click', function (e) { if (e.target.closest('.dm__pt, .dm__chip')) later(); });
  place();
})();
