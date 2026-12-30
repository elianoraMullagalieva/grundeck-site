/* GRÜNDECK 10.0 · варианты от 30.12. Посетитель видит выбранное (DEF), «Было» и другие варианты включаются в пульте guide.html и хранятся только в этом браузере.
   ldp – загрузка на ПК, ldm – на телефоне: 0 как было, 1 полукруг, 2 кольцо, 3 настил, 4 пирог, 5 А, 6 Б, 7 В, 8 Г; посмотреть любой: index.html?ld=6&pl=hold&pct=64 */
(function () {
  var K = 'gd10', DEF = { ldp: 8, ldm: 5, col: 1, cc: 1, as: 1, dc: 1 }, r = document.documentElement, s = {}, g = {}, q;
  try { s = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) {}
  Object.keys(DEF).forEach(function (k) { g[k] = s[k] != null ? s[k] : DEF[k]; });
  window.GD10 = { now: g, save: function (k, v) { g[k] = v; try { localStorage.setItem(K, JSON.stringify(g)); } catch (e) {} } };
  var ld = matchMedia('(min-width: 900px)').matches ? g.ldp : matchMedia('(max-width: 899px) and (orientation: portrait)').matches ? g.ldm : 0;
  if ((q = /[?&]ld=(\d)/.exec(location.search))) ld = +q[1];
  if (ld) r.classList.add('ld', 'ld' + ld);
  if (!g.as) r.classList.add('no-as');
  var CC = {"cases/1184c498":1,"cases/abb4f539":1,"cases/b43143da":1,"t/04bf8ca6":1,"t/1184c498":1,"t/156a9182":1,"t/5a2c43e6":1,"t/90d21421":1,"t/a5a069d9":1,"t/abb4f539":1,"t/b43143da":1,"t/ebe06db4":1,"tg/2529-1":1,"tg/2529-2":1,"tg/2529-6":1,"tg/2529-9":1,"tg/2562-4":1,"tg/2667-1":1,"tg/2667-5":1,"tg/2673-1":1,"tg/2673-2":1,"tg/2677-3":1,"tg/2677-4":1,"w1600/04bf8ca6":1,"w1600/1184c498":1,"w1600/156a9182":1,"w1600/5a2c43e6":1,"w1600/90d21421":1,"w1600/a5a069d9":1,"w1600/abb4f539":1,"w1600/b43143da":1,"w1600/ebe06db4":1,"w800/04bf8ca6":1,"w800/1184c498":1,"w800/156a9182":1,"w800/5a2c43e6":1,"w800/90d21421":1,"w800/a5a069d9":1,"w800/abb4f539":1,"w800/b43143da":1,"w800/ebe06db4":1};
  window.GDP = function (w, h) { return (g.cc && CC[w + '/' + h] ? 'img/cc/' : '../v7/img/cases/') + w + '/' + h + '.jpg'; };
  if (g.cc && g.col) return;
  // «Было»: возвращаем прежние фото и кружки
  var DIR = { tg: '../v8/img/tg/', cases: '../v7/img/cases/', w800: '../v7/img/cases/w800/', w1600: '../v7/img/cases/w1600/', t: '../v9-0/img/t/' };
  var fix = function (t) {
    if (!g.cc) t = t.replace(/img\/cc\/(\w+)\//g, function (m, d) { return DIR[d] || m; });
    if (!g.col) t = t.replace(/(^|[(\s])img\/sw-/g, '$1../v9-0/img/sw-');
    return t;
  };
  var A = ['srcset', 'src', 'style', 'data-src'], S = 'img,source,[style],[data-src]';
  var one = function (e) { A.forEach(function (a) { var v = e.getAttribute(a); if (v && v.indexOf('img/') > -1) { var n = fix(v); if (n !== v) e.setAttribute(a, n); } }); };
  new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === 'attributes') { one(m.target); return; } m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.matches(S)) one(n); n.querySelectorAll(S).forEach(one); }); }); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: A });
})();
