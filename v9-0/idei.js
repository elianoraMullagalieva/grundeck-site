// GRÜNDECK · идеи 28.12: 404 с доской, сборка террасы, живой чертёж, контакты-диалог, лента площадей, микродетали калькулятора
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 3D грузится только там, где нужна, и только при подходе к блоку
  var need3d = function (el, cb) { var go = function () { if (window.GD3) return cb(window.GD3); if (!$('script[data-gd3]')) { var s = document.createElement('script'); s.src = 'd3.js?v=9'; s.dataset.gd3 = 1; document.body.appendChild(s); } window.addEventListener('gd3', function () { cb(window.GD3); }, { once: true }); };
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '80% 0px' }); io.observe(el); };

  var i4 = $('[data-i4]');
  if (i4) (function () {
    var ui = { done: function () { i4.classList.add('is-done'); $('[data-i4-h]').innerHTML = '<i class="rise" style="font-style:normal">ТЕПЕРЬ ВСЁ</i><br><span class="rise" style="animation-delay:.08s">НА&nbsp;МЕСТЕ</span>'; $('[data-i4-p]').innerHTML = 'Терраса собрана. Возвращайтесь на&nbsp;главную или&nbsp;посмотрите <a href="catalog.html" style="text-decoration:underline;text-underline-offset:3px">каталог</a>.'; } };
    need3d(i4, function (g) { g.gap($('[data-i4-cv]'), ui).catch(function () { $('[data-i4-put]').hidden = true; }); });
    $('[data-i4-put]').addEventListener('click', function () { if (ui.place) ui.place(); });
  })();

  var asm = $('[data-asm]');
  if (asm) (function () {
    var ui = {}, li = $$('[data-asm-s] li'), TH = [0, .2, .36, .8], AT = [.17, .34, .7, 1], NM = { graphite: ['Графит', 'Шоколад'], chocolate: ['Шоколад', 'Графит'], ash: ['Пепел', 'Орех'], walnut: ['Орех', 'Пепел'] }, cur = -1;
    var span = function () { return asm.offsetHeight - innerHeight; };
    var on = function () { var p = Math.min(1, Math.max(0, -asm.getBoundingClientRect().top / (span() * .92))), k = 0; TH.forEach(function (t, i) { if (p >= t) k = i; }); if (ui.progress) ui.progress(p); if (k !== cur) { cur = k; li.forEach(function (x, i) { x.classList.toggle('is-on', i === k); }); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    li.forEach(function (x, i) { $('button', x).addEventListener('click', function () { scrollTo({ top: scrollY + asm.getBoundingClientRect().top + span() * .92 * AT[i], behavior: calm ? 'auto' : 'smooth' }); }); });
    $('[data-asm-sw]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('button', this).forEach(function (x) { x.classList.toggle('is-on', x === b); }); var n = NM[b.dataset.c]; $('[data-asm-n]').innerHTML = 'Сверху ' + n[0] + '<br>с&nbsp;обратной стороны ' + n[1]; if (ui.color) ui.color(b.dataset.c); });
    need3d(asm, function (g) { g.sborka($('[data-asm-cv]'), ui).then(on); }); on();
  })();

  var dv = $('[data-dcs-v]');
  if (dv) (function () {
    // профиль доски в мм — те же размеры, что в 3D-модели (снято с торца)
    var P = 'M-66.5-11H66.5Q70-11 70-8.5V-3.8H64.8Q64-3.8 64-3V2Q64 2.8 64.8 2.8H71V8A3 3 0 0 1 68 11H-68A3 3 0 0 1-71 8V2.8H-64.8Q-64 2.8-64 2V-3Q-64-3.8-64.8-3.8H-70V-8.5Q-70-11-66.5-11Z';
    var H = [0, 1, 2, 3].map(function (i) { var x = -59.5 + i * 31; return 'M' + (x + 2) + '-5.5h22q2 0 2 2v7q0 2-2 2h-22q-2 0-2-2v-7q0-2 2-2Z'; }).join('');
    var prof = function (x, y, k, i, c) { return '<g stroke-width="' + 1.7 / k + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ' ' + -k + ')"><path class="l ' + (c || 'k') + '" pathLength="1" style="--i:' + i + '" d="' + P + '"/><path class="l f" pathLength="1" style="--i:' + (i + 3) + '" d="' + H + '"/></g>'; };
    var L = function (d, i, c) { return '<path class="' + (c || 'l') + '" pathLength="1" style="--i:' + i + '" d="' + d + '"/>'; };
    var T = function (x, y, t, i, c, a) { return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '" text-anchor="' + (a || 'middle') + '" style="--i:' + i + '">' + t + '</text>'; };
    var hd = function (x1, x2, y, i) { return L('M' + x1 + ' ' + y + 'H' + x2 + 'M' + x1 + ' ' + (y - 8) + 'v16M' + x2 + ' ' + (y - 8) + 'v16', i, 'd'); };
    var s = '';
    // технический лист
    s += '<g data-s="tech">' + prof(380, 330, 4.1, 0) + hd(89, 671, 180, 5) + L('M89 190V276M671 190V276', 6, 'd') + T(380, 150, '142 мм', 6, 'b') + L('M716 285V375M708 285h16M708 375h16', 7, 'd') + T(700, 440, '22 мм', 8, 'b', 'end') + L('M150 420V376', 9, 'd') + T(150, 448, 'Слой Co‑Extrusion', 9, 'g') + '</g>';
    // монтаж: лаги и стык с кляймером
    s += '<g data-s="mont">' + L('M60 150H700V172H60Z', 0, 'l k') + [90, 270, 450, 630].map(function (x, i) { return L('M' + x + ' 172h40v44h-40Z', 1 + i, 'l'); }).join('') + hd(110, 290, 252, 6) + hd(290, 470, 252, 7) + hd(470, 650, 252, 8) + T(380, 106, '300–350 мм', 8, 'b') + T(380, 288, 'шаг лаг по центрам', 9, 'g') +
      '<g transform="translate(380 425)">' + prof(-168, 0, 2.25, 5) + prof(168, 0, 2.25, 6) + L('M-19 -2H-3V26H-19V30H19V26H3V-2H19V-5H-19Z', 10, 'l m') + L('M0 -52V-12', 11, 'd') + '</g>' + T(380, 350, 'Кляймер держит две доски', 11) + L('M60 456H700V500H60Z', 9, 'l') + T(380, 484, 'Лага', 11, 'g') + '</g>';
    // уход и гарантия: вода стекает, срок — размерная линия
    s += '<g data-s="care">' + prof(380, 300, 4.1, 0) + [250, 420, 560].map(function (d, i) { return '<path class="dr" style="--i:' + i + ';--dx:' + (684 - d) + 'px" d="M' + d + ' 226c9 13 13 18 13 24a13 6 0 0 1-26 0c0-6 4-11 13-24Z"/>'; }).join('') + hd(89, 671, 420, 5) + T(89, 464, 'Монтаж', 6, 'g', 'start') + T(671, 484, 'до 15 лет', 8, 'b', 'end') + T(380, 130, 'Вода и мягкое средство', 7) + '</g>';
    // сертификаты: доска целиком
    var ox = 250, oy = -190; s += '<g data-s="cert">' + '<g transform="translate(285 400)">' + L('M-160 -25L' + (-160 + ox) + ' ' + (-25 + oy) + 'H' + (165 + ox) + 'L165 -25', 0, 'l k') + L('M165 25L' + (165 + ox) + ' ' + (25 + oy) + 'V' + (-25 + oy), 2, 'l') + [40, 90, 145, 205, 262].map(function (x, i) { return L('M' + (-160 + x) + ' -25l' + ox + ' ' + oy, 3 + i, 'd'); }).join('') + '</g>' + prof(285, 400, 2.3, 2, 'f') + T(80, 500, 'Сертификат соответствия', 6, '', 'start') + T(80, 526, 'номер и статус: ХХ', 7, 'g', 'start') + '</g>';
    dv.innerHTML = '<svg viewBox="0 0 760 600" preserveAspectRatio="xMidYMid meet">' + s + '</svg>';
    var its = $$('[data-dcs]'), show = function (it) { its.forEach(function (x) { var o = x === it; x.classList.toggle('is-on', o); $('h2 button', x).setAttribute('aria-expanded', o); }); $$('g[data-s]', dv).forEach(function (g) { g.classList.toggle('is-on', g.dataset.s === it.dataset.dcs); }); };
    its.forEach(function (x) { $('h2 button', x).addEventListener('click', function () { show(x); }); }); show(its[0]);
  })();

  var chat = $('[data-chat]');
  if (chat) (function () {
    var log = $('[data-chat-log]'), busy = false, bm = $('.bm', log);
    var A = {
      price: ['Какая цена для дилера?', 'На 28–35% ниже розничной. Чем больше закупка, тем выше скидка. Точную сумму посчитаем под ваш заказ.', 'Здравствуйте! Хочу узнать дилерскую цену на доску GRÜNDECK.'],
      dlv: ['Сколько стоит доставка?', 'В восемь крупных городов бесплатно от 150 000 ₽, до 1 000 км от Казани — от 300 000 ₽. Дальше посчитаем отдельно.', 'Здравствуйте! Подскажите по доставке доски GRÜNDECK. Мой город: '],
      smp: ['Как получить образцы?', 'Подготовим четыре цвета: Графит, Шоколад, Пепел и Орех. Напишите город, договоримся о передаче.', 'Здравствуйте! Хочу получить образцы доски GRÜNDECK. Мой город: '],
      mnt: ['Что важно при монтаже?', 'Дать доске полежать 48 часов на объекте и держать шаг лаг 300–350 мм. Крепёж скрытый, на кляймерах.', 'Здравствуйте! Есть вопрос по монтажу доски GRÜNDECK: '],
      gar: ['Какая гарантия?', 'До 15 лет. Доску моют водой с мягким средством, масло и покраска не нужны.', 'Здравствуйте! Подскажите условия гарантии на доску GRÜNDECK.'] };
    var nb = function (s) { return s.replace(/(\d)\s(?=[\d₽а-я])/g, '$1\u00a0').replace(/(^|\s)([А-Яа-яЁё]{1,3})\s/g, '$1$2\u00a0'); }, end = function () { log.scrollTo({ top: log.scrollHeight, behavior: calm ? 'auto' : 'smooth' }); };
    $('[data-chat-q]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (!b || busy) return; busy = true; b.classList.add('is-used'); var a = A[b.dataset.q];
      log.insertAdjacentHTML('beforeend', '<p class="cnt__me">' + nb(a[0]) + '</p>'); end();
      setTimeout(function () {
        var m = bm.cloneNode(true), t = $('.bm__txt', m), w = nb(a[1]).split(' '), u = encodeURIComponent(a[2]); m.classList.add('is-new');
        t.innerHTML = w.map(function (x, i) { return '<span class="w" style="animation-delay:' + (.12 + i * .035) + 's">' + x + '</span>'; }).join(' ');
        t.insertAdjacentHTML('afterend', '<div class="cnt__go"><a href="https://t.me/terrasa_nomer1?text=' + u + '" target="_blank" rel="noopener"><svg><use href="#tg"/></svg>Telegram</a><a href="https://wa.me/79173944456?text=' + u + '" target="_blank" rel="noopener"><svg><use href="#wa"/></svg>WhatsApp</a></div>');
        log.appendChild(m); end(); busy = false;
      }, calm ? 0 : 520);
    });
    // первый вопрос звучит сам, чтобы было видно, как это работает; дальше — только по нажатию
    var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); setTimeout(function () { if (!$('.cnt__me', log)) $('[data-q="price"]', chat).click(); }, calm ? 0 : 900); }, { threshold: .35 }); o.observe(chat);
    var k = $('[data-kzn]'), tick = function () { k.textContent = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' }).format(new Date()); }; tick(); setInterval(tick, 5000);
    $('[data-copy]').addEventListener('click', function () { var b = this, ok = function () { b.classList.add('is-ok'); setTimeout(function () { b.classList.remove('is-ok'); }, 2200); }, old = function () { var i = document.createElement('textarea'); i.value = b.dataset.copy; document.body.appendChild(i); i.select(); var r = document.execCommand('copy'); i.remove(); if (r) ok(); }; if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(ok, old); else old(); });
  })();

  var tape = $('[data-tape]');
  if (tape && window.GD_CASES) (function () {
    var PH = { '04': '', '06': '', '08': '', '01': '', '07': '', '03': '' }, D = window.GD_CASES;
    tape.innerHTML = D.CASES.filter(function (c) { return c.n in PH; }).map(function (c) { return [c, parseFloat(c.area.replace(/[^\d,]/g, '').replace(',', '.'))]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) {
      var c = x[0], h = PH[c.n] || c.gal.filter(function (g) { return g !== (c.cover || c.hero); })[0] || c.hero;
      return '<a href="#/case-' + c.n + '" style="--a:' + x[1] + '" data-n="' + c.n + '"><span class="tape__ph"><img src="../v7/img/cases/w800/' + h + '.jpg" alt="' + c.title + ', ' + c.place + '" decoding="async"></span><span class="tape__m"></span><b>' + (/около/.test(c.area) ? '≈ ' : '') + x[1] + '&nbsp;м²</b><small>' + c.place + '</small></a>'; }).join('');
  })();

  $$('[data-calc2]').forEach(function (c) {
    var q = function (s) { return $(s, c); }, big = q('[data-c-gain]'), out = q('[data-calc-out]'), rng = q('[data-c-rng]'), rul = q('[data-c-rul]'), st = $$('[data-c-steps] button', c), ship = q('[data-c-ship]'); if (!big || !out || !rng) return;
    // барабан: настоящее число остаётся в [data-c-gain] для скриптов и озвучки, рядом — цифры-колонки
    var od = document.createElement('b'); od.className = big.className + ' is-od'; od.setAttribute('aria-hidden', 'true'); big.after(od); big.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; big.classList.remove('cl2__big');
    var mask = '', draw = function (t) { var m = t.replace(/\d/g, '0'); if (m !== mask) { mask = m; od.innerHTML = t.split('').map(function (ch) { return /\d/.test(ch) ? '<span class="od"><i>' + '0123456789'.split('').map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</i></span>' : '<span class="od' + (/\s/.test(ch) ? ' od--s' : '') + '">' + ch + '</span>'; }).join(''); od.offsetWidth; } var d = t.replace(/\D/g, '').split(''); $$('i', od).forEach(function (i, k) { i.style.setProperty('--dl', (d.length - 1 - k) * .035 + 's'); i.style.transform = 'translateY(' + -d[k] * 10 + '%)'; }); };
    var MIN = +rng.min, MAX = +rng.max, marks = st.slice(1).map(function (b) { var m = document.createElement('span'); m.className = 'cl2__mk'; m.style.left = (b.dataset.min - MIN) / (MAX - MIN) * 100 + '%'; m.dataset.v = b.dataset.min; rul.appendChild(m); return m; });
    st.forEach(function (b) { b.innerHTML = '<em>' + b.textContent + '</em>'; });
    var fr = document.createElement('div'); fr.className = 'cl2__fr'; fr.innerHTML = '<i></i>'; var cty = q('.cty'); cty.after(fr);
    var last = -1, num = function (s) { return +String(s).replace(/\D/g, ''); };
    var up = function () {
      var v = num(out.textContent.split('₽')[0]), gain = out.textContent.split('ваши ')[1]; draw(gain.trim());
      var k = 0; st.forEach(function (b, i) { if (b.classList.contains('is-on')) k = i; }); var a = +st[k].dataset.min, z = st[k + 1] ? +st[k + 1].dataset.min : MAX; st[k].style.setProperty('--f', Math.min(1, Math.max(0, (v - a) / (z - a))));
      marks.forEach(function (m, i) { m.classList.toggle('is-past', i < k); });
      if (last > -1 && k !== last) { st[k].classList.remove('is-new'); st[k].offsetWidth; st[k].classList.add('is-new'); if (k > last && marks[k - 1]) { marks[k - 1].classList.remove('is-hit'); marks[k - 1].offsetWidth; marks[k - 1].classList.add('is-hit'); if (navigator.vibrate) navigator.vibrate(8); } } last = k;
      var buy = num(q('[data-c-buy]').textContent), s = ship.textContent, left = /Ещё/.test(s) ? num(s) : 0; fr.hidden = /Рассчитаем|Укажите|Учтена/.test(s); fr.firstChild.style.setProperty('--f', left ? buy / (buy + left) : 1);
    };
    new MutationObserver(up).observe(out, { childList: true, characterData: true, subtree: true }); new MutationObserver(up).observe(ship, { childList: true, characterData: true, subtree: true }); up();
  });
})();
