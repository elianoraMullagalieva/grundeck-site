/* GRÜNDECK · пульт гайдлайна: настройки из guide.html применяются ко всем открытым страницам этого браузера. Посетители видят обычный сайт. */
(function () {
  var K = 'gd-live', root = document.documentElement, el;
  var SC = 'html:root,html .hero,html .rl,html .blk,html .ft,html .ov,html .mm';
  var FN = { 'Inter Tight': 'inter-tight', 'Manrope': 'manrope', 'Onest': 'onest' };
  var mix = function (a, b, k) { var h = function (c, i) { return parseInt(c.substr(1 + i * 2, 2), 16); }; return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16)).slice(-2); }).join(''); };
  var css = function (t) {
    var v = [], o = '', add = function (n, x) { v.push(n + ':' + x + '!important'); };
    if (t.ink) add('--ink', t.ink); if (t.milk) add('--milk', t.milk); if (t.white) add('--white', t.white); if (t.grey) add('--grey', t.grey); if (t.text) add('--text-2', t.text);
    if (t.sky || t.sky2) { var a = t.sky || '#1c619f', b = t.sky2 || '#6a9ac8'; add('--accent', a); add('--sky', 'linear-gradient(180deg,' + a + ' 0%,' + mix(a, b, .6) + ' 60%,' + b + ' 100%)'); }
    if (t.rOut != null) add('--r-out', t.rOut + 'px'); if (t.rIn != null) add('--r-in', t.rIn + 'px');
    if (t.m) { add('--h-ctl', t.m + 'px'); add('--m', t.m + 'px'); } if (t.s) add('--s', t.s + 'px');
    if (v.length) o = SC + '{' + v.join(';') + '}';
    var f = FN[t.font]; if (f) o = ['c', 'l'].map(function (x) { return '@font-face{font-family:"' + t.font + '";src:url(fonts/' + f + '-' + x + '.woff2) format("woff2");font-weight:100 900;font-display:swap;unicode-range:' + (x === 'c' ? 'U+0400-04FF' : 'U+0000-00FF,U+2000-206F,U+20AC,U+2212') + '}'; }).join('') + o + 'html body,html body *{font-family:"' + t.font + '","Medeo Sans",sans-serif!important}';
    return o;
  };
  var read = function () { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } };
  var apply = function () { var c = css(read()); if (!c && !el) return; if (!el) { el = document.createElement('style'); el.id = 'gd-live'; } el.textContent = c; (document.body || document.head).appendChild(el); };
  window.gdLive = { key: K, css: css, read: read, apply: apply };
  apply(); if (el) document.addEventListener('DOMContentLoaded', apply);
  addEventListener('storage', function (e) { if (e.key === K || e.key === null) apply(); });
  // внутри пульта страница открывается сразу, без прелоадера
  if (window !== window.parent && /[?&]pult/.test(location.search)) { root.classList.remove('pl-on'); var s = document.createElement('style'); s.textContent = '.pl{display:none!important}[data-gd-x]{outline:2px solid #1c619f!important;outline-offset:2px!important}[data-gd-x="on"]{outline-width:4px!important}'; document.head.appendChild(s); }
})();
