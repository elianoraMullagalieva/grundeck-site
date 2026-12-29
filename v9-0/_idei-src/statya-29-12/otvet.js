/* 29.12: кнопка заявки отвечает (круг → «Заявка у Булата»), белая плашка выбора переезжает. «Заявка у Булата» — только после ответа сервера: v7.js зовёт gdSent(done) вместо done() */
(function () {
  var d = document, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, btn = d.querySelector('.fm__btn');
  if (btn) {
    var txt = btn.firstChild, sp = d.createElement('span'), t1 = 0; sp.textContent = txt.textContent; txt.replaceWith(sp);
    btn.insertAdjacentHTML('beforeend', '<svg class="fm__run" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 1 9 9"/></svg><em role="status"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg></i><u></u></em>');
    var say = btn.querySelector('em u');
    new MutationObserver(function () { if (btn.disabled) { t1 = performance.now(); btn.classList.add('is-run'); } else if (!btn._ok) btn.classList.remove('is-run'); }).observe(btn, { attributes: true, attributeFilter: ['disabled'] });
    window.gdSent = function (done) {
      btn._ok = true; btn.classList.add('is-run');
      setTimeout(function () { btn.classList.remove('is-run'); btn.classList.add('is-ok'); say.textContent = 'Заявка у\u00a0Булата'; setTimeout(function () { done(); btn.classList.remove('is-ok'); say.textContent = ''; btn._ok = false; }, 1700); }, Math.max(0, 900 - (performance.now() - t1)));
    };
  }
  var slide = function (g) {
    if (g._sl) return; g._sl = 1; g.classList.add('sl'); var pl = d.createElement('i'), was = null; pl.className = 'sl__p'; pl.setAttribute('aria-hidden', 'true'); g.prepend(pl);
    var put = function (anim) {
      if (pl.parentNode !== g) g.prepend(pl);
      var b = g.querySelector(':scope > button.is-on'); pl.hidden = !b || !b.offsetWidth; if (pl.hidden) { was = null; return; }
      var W = g.clientWidth, H = g.clientHeight, x = { l: b.offsetLeft, r: W - b.offsetLeft - b.offsetWidth, t: b.offsetTop, b: H - b.offsetTop - b.offsetHeight }, e = 'cubic-bezier(.3,.9,.25,1)', right = was && x.l > was.l;
      pl.style.transition = anim && was && !calm ? 'left ' + (right ? .52 : .3) + 's ' + e + ',right ' + (right ? .3 : .52) + 's ' + e + ',top .4s ' + e + ',bottom .4s ' + e : 'none';
      pl.style.left = x.l + 'px'; pl.style.right = x.r + 'px'; pl.style.top = x.t + 'px'; pl.style.bottom = x.b + 'px'; was = x;
    };
    new MutationObserver(function (m) { if (m.some(function (x) { return x.target !== pl && !(x.type === 'childList' && [].every.call(x.addedNodes, function (k) { return k === pl; }) && !x.removedNodes.length); })) put(true); }).observe(g, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(function () { put(false); }).observe(g); put(false);
  };
  [].forEach.call(d.querySelectorAll('.fm__seg, .csl__f, .jn2__ch'), slide);
})();
