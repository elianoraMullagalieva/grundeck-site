/* GRÜNDECK · пульт: меняет общие настройки, показывает живую страницу и находит то, что не по системе */
(function () {
  var d = document, L = window.gdLive, box = d.querySelector('[data-pu]'); if (!box || !L) return;
  var $ = function (s, r) { return (r || box).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || box).querySelectorAll(s)); };
  var DEF = { ink: '#121212', milk: '#f5f5f4', white: '#ffffff', grey: '#8c8c8b', text: '#757573', sky: '#1c619f', sky2: '#6a9ac8', rOut: 8, rIn: 4, m: 60, s: 44, font: 'Medeo Sans' };
  var fr = $('iframe'), frame = $('[data-frame]'), page = 'index', dev = matchMedia('(max-width: 899px)').matches ? 'ph' : 'pc', SZ = { pc: [1440, 900], ph: [390, 780] };
  var t = L.read(), found = [], marked = false, tm;
  var cur = function (k) { return t[k] != null ? t[k] : DEF[k]; };

  /* настройки */
  var paint = function () {
    $$('[data-t]').forEach(function (i) { var k = i.dataset.t, v = cur(k); i.value = v; if (i.type === 'range') { i.closest('label').querySelector('output').textContent = v; i.parentNode.style.setProperty('--p', (v - i.min) / (i.max - i.min) * 100 + '%'); } });
    $$('[data-font] button').forEach(function (b) { b.classList.toggle('is-on', b.textContent === cur('font')); });
  };
  var save = function () { try { Object.keys(t).length ? localStorage.setItem(L.key, JSON.stringify(t)) : localStorage.removeItem(L.key); } catch (e) {} L.apply(); if (fr.contentWindow && fr.contentWindow.gdLive) fr.contentWindow.gdLive.apply(); clearTimeout(tm); tm = setTimeout(audit, 450); };
  $$('[data-t]').forEach(function (i) { i.addEventListener('input', function () { var v = i.type === 'range' ? +i.value : i.value.toLowerCase(); if (v === DEF[i.dataset.t]) delete t[i.dataset.t]; else t[i.dataset.t] = v; paint(); save(); }); });
  $('[data-font]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.textContent === DEF.font) delete t.font; else t.font = b.textContent; paint(); save(); });
  $('[data-reset]').addEventListener('click', function () { t = {}; paint(); save(); });
  $('[data-save]').addEventListener('click', function () { var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob(['/* GRÜNDECK · общие настройки сайта, из пульта гайдлайна. Положить в папку v9-0 вместо прежнего tokens.css */\n' + L.css(t) + '\n'], { type: 'text/css' })); a.download = 'tokens.css'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); });

  /* живая страница в масштабе */
  var fit = function () { var s = SZ[dev], w = frame.clientWidth, h = frame.clientHeight, k = Math.min(w / s[0], dev === 'ph' ? h / s[1] : 9); fr.style.width = s[0] + 'px'; fr.style.height = (dev === 'pc' && page !== 'loader' ? Math.max(s[1], h / k) : s[1]) + 'px'; fr.style.transform = 'translateX(-50%) scale(' + k + ')'; box.dataset.dev = dev; };
  var load = function (p, cb) { page = p; frame.style.background = p === 'loader' ? '#f5f5f4' : ''; fit(); $$('[data-pages] button').forEach(function (b) { b.classList.toggle('is-on', b.dataset.p === p); }); fr.onload = function () { var D = fr.contentDocument; if (D && fr.contentWindow && !fr.contentWindow.gdLive) { var x = D.createElement('script'); x.src = 'live.js?v=3'; D.head.appendChild(x); } setTimeout(function () { audit(); if (cb) cb(); }, 1200); }; fr.src = p === 'loader' ? 'index.html?pl=hold&pct=64&t=' + Date.now() : p + '.html?pult&t=' + Date.now(); };
  $('[data-pages]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) load(b.dataset.p); });
  $('[data-dev]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; dev = b.dataset.d; devs(); load(page); });
  var devs = function () { $$('[data-dev] button').forEach(function (b) { b.classList.toggle('is-on', b.dataset.d === dev); }); fit(); };
  addEventListener('resize', fit);

  /* расхождения: сравниваем каждый видимый элемент с общими настройками */
  var hex = function (c) { var m = c.match(/[\d.]+/g); if (!m || (m[3] != null && +m[3] < .99)) return null; return '#' + m.slice(0, 3).map(function (n) { return ('0' + (+n).toString(16)).slice(-2); }).join(''); };
  var NAME = { c: 'Цвет текста', b: 'Цвет плашки', r: 'Скругление', h: 'Высота кнопки', f: 'Мелкий текст' };
  function audit() {
    var w = fr.contentWindow, D = fr.contentDocument; if (!D || !D.body) return; if (page === 'loader') { found = []; $('[data-list]').textContent = ''; $('[data-cnt]').textContent = '64'; $('[data-cnt-t]').textContent = 'на экране загрузки'; return; }
    $$('[data-gd-x]', D).forEach(function (e) { e.removeAttribute('data-gd-x'); });
    var ok = ['ink', 'milk', 'white', 'grey', 'text', 'sky', 'sky2'].map(cur).concat('#ffffff', '#efefed', '#ececea', '#bc966f', '#805e4e', '#b98859', '#715b4d', '#666261', '#ddc8b4'), map = {}, order = [];
    var put = function (k, v, e) { var key = k + v; if (!map[key]) { map[key] = { k: k, v: v, els: [] }; order.push(map[key]); } map[key].els.push(e); };
    var rs = [0, +cur('rOut'), +cur('rIn')], hs = [+cur('m'), +cur('s'), cur('m') - 16];
    $$('body *', D).forEach(function (e) {
      if (e.closest('svg,.pl,.maplibregl-map,dialog:not([open]),#gd-live') || !e.checkVisibility || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return;
      var q = e.getBoundingClientRect(); if (q.width < 6 || q.height < 6) return;
      var c = w.getComputedStyle(e), txt = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); }), x;
      if (txt) { x = hex(c.color); if (x && ok.indexOf(x) < 0) put('c', x, e); if (parseFloat(c.fontSize) < 12) put('f', Math.round(parseFloat(c.fontSize) * 10) / 10 + ' px', e); }
      x = hex(c.backgroundColor); if (x && ok.indexOf(x) < 0) put('b', x, e);
      if (!/%/.test(c.borderTopLeftRadius)) { x = parseFloat(c.borderTopLeftRadius) || 0; if (x > 2.5 && x < Math.min(q.width, q.height) / 2 - 1 && !rs.some(function (r) { return Math.abs(r - x) < .7; })) put('r', Math.round(x) + ' px', e); }
      if (/^(BUTTON|A)$/.test(e.tagName) && x >= 0 && q.height > 30 && q.height < 80 && q.height > 0 && parseFloat(c.borderTopLeftRadius) > q.height / 2 - 2 && !hs.some(function (h) { return Math.abs(h - q.height) < 1.6; })) put('h', Math.round(q.height) + ' px', e);
    });
    found = order.sort(function (a, b) { return b.els.length - a.els.length; });
    var n = found.reduce(function (s, g) { return s + g.els.length; }, 0), pl = function (a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m > 1 && m < 5 && (h < 12 || h > 14) ? b : c; };
    $('[data-cnt]').textContent = n; $('[data-cnt-t]').textContent = pl('расхождение', 'расхождения', 'расхождений') + ' на странице'; $('[data-p="' + page + '"] i').textContent = n;
    var list = $('[data-list]'); list.textContent = '';
    found.slice(0, 12).forEach(function (g, i) {
      var li = d.createElement('li'), b = d.createElement('button'), v = d.createElement('b'), s = d.createElement('span'), k = d.createElement('small'); b.type = 'button';
      if (/^#/.test(g.v)) { var sw = d.createElement('i'); sw.style.background = g.v; b.appendChild(sw); }
      v.textContent = g.v.toUpperCase().replace('PX', 'px'); s.textContent = NAME[g.k]; k.textContent = '×' + g.els.length; b.appendChild(v); b.appendChild(s); b.appendChild(k); b.onclick = function () { focus(i); }; li.appendChild(b); list.appendChild(li);
    });
    if (marked) mark();
  }
  var mark = function () { found.forEach(function (g) { g.els.forEach(function (e) { e.setAttribute('data-gd-x', ''); }); }); };
  var clear = function () { found.forEach(function (g) { g.els.forEach(function (e) { e.removeAttribute('data-gd-x'); }); }); };
  var step = {}; var focus = function (i) { var g = found[i]; clear(); if (marked) mark(); g.els.forEach(function (e) { e.setAttribute('data-gd-x', 'on'); }); step[i] = ((step[i] == null ? -1 : step[i]) + 1) % g.els.length; g.els[step[i]].scrollIntoView({ block: 'center', behavior: 'instant' }); $$('[data-list] button').forEach(function (b, n) { b.classList.toggle('is-on', n === i); }); if (innerWidth < 900) $('[data-frame]').scrollIntoView({ block: 'center' }); };
  $('[data-mark]').addEventListener('click', function () { marked = !marked; this.classList.toggle('is-on', marked); clear(); if (marked) mark(); });
  $('[data-all]').addEventListener('click', function () { var b = this, q = $$('[data-pages] button').map(function (x) { return x.dataset.p; }).filter(function (p) { return p !== 'loader'; }), first = page; b.classList.add('is-on'); (function next() { var p = q.shift(); if (p) load(p, next); else { b.classList.remove('is-on'); load(first); } })(); });

  paint(); devs();
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); fit(); load(page); } }, { rootMargin: '400px' }).observe(box);
  window.gdPult = { audit: audit, found: function () { return found.map(function (g) { return [g.k, g.v, g.els.length, g.els.slice(0, 3).map(function (e) { return e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || (e.parentNode.getAttribute && '^' + e.parentNode.getAttribute('class')) || ''); }).join(' ; ')]; }); } };
})();
