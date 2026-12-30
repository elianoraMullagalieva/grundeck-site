/* GRÜNDECK · система 29.12 */
(function () {
  // линия под суммой заказа — точно от первой до последней цифры, при любом числе и шрифте
  var inp = document.querySelector('[data-c-sum]'); if (!inp) return;
  var box = inp.parentNode, ln = document.createElement('u'), sp = document.createElement('span'), cx = document.createElement('canvas').getContext('2d');
  ln.className = 'sumln'; sp.className = 'sumsp'; ln.setAttribute('aria-hidden', 'true'); sp.setAttribute('aria-hidden', 'true'); box.appendChild(ln); box.appendChild(sp);
  var last = '';
  var fit = function () {
    var v = inp.value || '0', cs = getComputedStyle(inp), key; if (sp.style.font !== cs.font) sp.style.font = cs.font;
    if (sp.textContent !== v) sp.textContent = v; sp.style.letterSpacing = cs.letterSpacing; sp.style.fontVariantNumeric = cs.fontVariantNumeric;
    var w = sp.getBoundingClientRect().width; key = v + '|' + w + '|' + inp.offsetWidth + '|' + inp.offsetLeft; if (key === last) return; last = key; var ls = parseFloat(cs.letterSpacing) || 0; cx.font = cs.font;
    var a = cx.measureText(v.charAt(0)), z = cx.measureText(v.charAt(v.length - 1)), l = -a.actualBoundingBoxLeft, r = z.width - z.actualBoundingBoxRight + ls;
    inp.style.width = Math.ceil(w) + 'px';
    ln.style.left = (inp.offsetLeft + inp.offsetWidth - w + l) + 'px'; ln.style.width = (w - l - r) + 'px';
  };
  var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  Object.defineProperty(inp, 'value', { get: function () { return d.get.call(inp); }, set: function (x) { d.set.call(inp, x); fit(); } });
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(sp); inp.addEventListener('input', fit); addEventListener('resize', fit); (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { last = ''; fit(); }); fit();
})();
