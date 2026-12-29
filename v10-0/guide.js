/* GRÜNDECK · сайт-гайдлайн: живые примеры. Свой код, без библиотек. */
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('g-js');

  // копирование: слово прокручивается и возвращается
  var copy = function (el, text) {
    var done = function () { el.classList.add('is-ok'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('is-ok'); }, 1500); };
    var old = function () { var t = d.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:-99px'; d.body.appendChild(t); t.select(); try { if (d.execCommand('copy')) done(); } catch (e) {} t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  };
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { copy(b, b.dataset.copy); }); });
  var tk = $('[data-tokens]');
  if (tk) tk.addEventListener('click', function () { copy(tk, ':root {\n  --milk: #f5f5f4; --white: #fff; --ink: #121212; --grey: #8c8c8b;\n  --sky: linear-gradient(180deg, #1c619f 0%, #4a83b8 60%, #6a9ac8 100%);\n  --r-out: 8px; --r-in: 4px; --r-pill: 999px;\n  --btn-m: 60px; --btn-s: 44px;\n  --ease: cubic-bezier(.16, 1, .3, 1);\n}'); });

  // буквы: жирность растёт рядом с курсором или пальцем
  var wv = $('[data-wave]');
  if (wv && !calm) {
    var L = $$('span', wv), cur = L.map(function () { return 500; }), to = cur.slice(), on = 0;
    var tick = function () { var m = 0; L.forEach(function (s, i) { cur[i] += (to[i] - cur[i]) * .14; m = Math.max(m, Math.abs(to[i] - cur[i])); s.style.setProperty('--w', cur[i].toFixed(0)); }); on = m > 1 ? requestAnimationFrame(tick) : 0; };
    var go = function () { if (!on) on = requestAnimationFrame(tick); };
    wv.addEventListener('pointermove', function (e) { L.forEach(function (s, i) { var r = s.getBoundingClientRect(), k = Math.abs(e.clientX - r.left - r.width / 2) / (r.width * 2.1); to[i] = 300 + 560 * Math.max(0, 1 - k); }); go(); });
    wv.addEventListener('pointerleave', function () { to = to.map(function () { return 500; }); go(); });
  }

  // переключатели
  var group = function (sel, fn) { $$(sel).forEach(function (g) { g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); if (fn) fn(b); }); }); };
  group('.g-pill', function (b) { var i = $('[data-bd]'); if (i) i.src = '../v9-0/img/sw-' + b.dataset.k + '.webp'; });
  group('.g-who'); group('.g-ch:not([data-font])', function (b) { $('[data-city]').value = b.textContent; });
  var r = $('[data-r]'); if (r) { var rf = function () { var p = (r.value - r.min) / (r.max - r.min) * 100; r.parentNode.style.setProperty('--p', p + '%'); $('[data-r-out]').firstChild.nodeValue = r.value; }; r.addEventListener('input', rf); rf(); }
  var ba = $('[data-ba]'); if (ba) $('input', ba).addEventListener('input', function () { ba.style.setProperty('--x', this.value + '%'); });

  // стекло двигается по фото и не выходит за край; стрелки на клавиатуре тоже работают
  var gl = $('[data-gl]'), pl = $('[data-gl-p]');
  if (gl && pl) {
    var x = 0, y = 0, st = null;
    var set = function (nx, ny) { x = Math.max(-pl.offsetLeft, Math.min(gl.clientWidth - pl.offsetLeft - pl.offsetWidth, nx)); y = Math.max(-pl.offsetTop, Math.min(gl.clientHeight - pl.offsetTop - pl.offsetHeight, ny)); pl.style.setProperty('--dx', x + 'px'); pl.style.setProperty('--dy', y + 'px'); };
    pl.addEventListener('pointerdown', function (e) { st = { x: e.clientX - x, y: e.clientY - y }; pl.setPointerCapture(e.pointerId); });
    pl.addEventListener('pointermove', function (e) { if (st) set(e.clientX - st.x, e.clientY - st.y); });
    ['pointerup', 'pointercancel'].forEach(function (n) { pl.addEventListener(n, function () { st = null; }); });
    pl.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (k) { e.preventDefault(); set(x + k[0], y + k[1]); } });
    addEventListener('resize', function () { set(x, y); });
  }

  // число прокручивается по разрядам
  var od = $('[data-od]'), roll = function () {}, vals = ['210 000 ₽', '490 000 ₽', '725 000 ₽'], vi = 0;
  if (od) {
    var bx = $('span', od); bx.innerHTML = vals[0].split('').map(function (c) { return /\d/.test(c) ? '<em><u>' + '0123456789'.split('').map(function (n) { return '<s>' + n + '</s>'; }).join('') + '</u></em>' : c === ' ' ? '<q></q>' : '<b style="font-weight:500">' + c + '</b>'; }).join('');
    roll = function () { var ds = vals[vi++ % vals.length].replace(/\D/g, ''); $$('u', bx).forEach(function (u, i) { u.style.transitionDelay = i * 60 + 'ms'; u.style.transform = 'translateY(-' + ds[i] * 10 + '%)'; }); };
    od.addEventListener('click', roll);
  }
  var again = function (el) { el.classList.remove('is-go'); void el.offsetWidth; el.classList.add('is-go'); };
  $$('[data-ro],[data-cv]').forEach(function (b) { b.addEventListener('click', function () { again(b); }); });

  // вход блоков и активный пункт меню
  var nav = $('[data-nav]'), links = $$('a', nav), played = 0;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('is-in'); io.unobserve(e.target); if (e.target.id === 'move' && !played) { played = 1; roll(); $$('[data-ro],[data-cv]').forEach(again); } }); }, { threshold: .12 });
  $$('[data-g]').forEach(function (s) { io.observe(s); });
  var mark = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; links.forEach(function (a) { var on = a.hash === '#' + e.target.id; a.classList.toggle('is-on', on); if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { mark.observe(s); });
})();
