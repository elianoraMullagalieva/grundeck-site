/* 29.12: статья — широкая сетка. Ряд = две половины, текст и фото меняются сторонами; на телефоне ряд собирается в одну карточку.
   Подключается сразу после скрипта статьи и до v7.js. R — порядок рядов: t — глава (t0 — вступление), f — фото, v — ролики, g — остальные фото объекта. Новая статья без записи в R раскладывается сама. */
(function () {
  var d = document, art = d.querySelector('.art'), body = art && art.querySelector('.art__body'); if (!body) return;
  var slug = (/[?&]a=([\w-]+)/.exec(location.search) || [0, 'skolko-stoit'])[1];
  var R = { 'skolko-stoit': ['t0', 'f1 t1', 't2 f2', 'v t3'], kabel: ['v t0', 't1 t2'], 'restoran-leto': ['f1 t0', 't1 v', 'g'], 'plitka-na-kryltse': ['t0 t1', 'f1 v', 't2'], cvet: ['t1 t2', 'v t3', 't4 f1'], 'horoshaya-doska': ['v t1', 't2 t3'] };
  var el = function (c, t) { var e = d.createElement(t || 'div'); e.className = c; return e; };

  /* первый экран: слева заголовок и «Коротко», справа фото */
  var hd = el('aw__hd'), ph = art.querySelector('.art__ph'), short = body.querySelector('.art__short'), C = {}, order = [];
  art.querySelector('.art__top').before(hd); hd.append(art.querySelector('.art__top'), ph); if (short) hd.append(short);
  var more = [].slice.call(ph.querySelectorAll(':scope > div')).slice(1);
  if (more.length > 1) { var g = C.g = el('aw__m aw__m--g'); more.forEach(function (x) { var f = el('art__fig', 'figure'); f.append(x.firstElementChild); g.append(f); x.remove(); }); ph.className = 'art__ph'; ph.append.apply(ph, [].slice.call(ph.firstElementChild.childNodes)); ph.firstElementChild.remove(); }

  /* текст режем на главы по заголовкам, фото и ролики — отдельными половинами */
  var t = null, nt = 0, nf = 0, add = function (k, e) { C[k] = e; order.push(k); };
  [].slice.call(body.children).forEach(function (x) {
    if (x.matches('.art__fig, .vd')) { var m = el('aw__m'); m.append(x); add(x.matches('.vd') ? 'v' : 'f' + ++nf, m); return; }
    if (x.tagName === 'H2') { t = el('aw__t', 'section'); t.append(x, el('aw__b')); add('t' + ++nt, t); return; }
    if (!t) { t = el('aw__t aw__t--in', 'section'); t.append(el('aw__b')); add('t0', t); }
    t.lastElementChild.append(x);
  });
  order.forEach(function (k) { var b = k[0] === 't' && C[k].lastElementChild; if (b && [].every.call(b.children, function (x) { return /^(P|UL)$/.test(x.tagName) && !x.matches('.art__sum'); }) && b.textContent.length < 260) C[k].classList.add('is-say'); });
  if (C.g) order.push('g');
  var rows = R[slug]; if (!rows) { var T = order.filter(function (k) { return k[0] === 't'; }), M = order.filter(function (k) { return /^[fv]/.test(k); }); rows = T.map(function (k, i) { var m = M.shift(); return m ? (i % 2 ? k + ' ' + m : m + ' ' + k) : k; }).concat(M, C.g ? ['g'] : []); }
  rows.forEach(function (r) {
    var k = r.split(' ').filter(function (x) { return C[x]; }), e = el('aw__r'), tx = k.filter(function (x) { return x[0] === 't'; }).length; if (!k.length) return;
    e.classList.add(k.length < 2 ? 'is-one' : tx === 2 ? 'is-tt' : tx ? 'is-mix' : 'is-mm'); k.forEach(function (x) { e.append(C[x]); }); body.append(e);
  });
  art.classList.add('aw');

  /* чек-лист: список под «Как узнать хорошую доску» */
  var ul = slug === 'horoshaya-doska' && C.t1.querySelector('ul'); if (ul) {
    var li = [].slice.call(ul.children), box = (C.t1.classList.remove('is-say'), el('chk')), say = ul.nextElementSibling, TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg>';
    box.innerHTML = li.map(function (x, i) { var b = x.querySelector('b'), h = b.innerHTML.replace(/\.$/, ''); b.remove(); return '<label><input type="checkbox"><i><b>' + (i + 1) + '</b>' + TICK + '</i><span><b>' + h + '</b><em>' + x.innerHTML.trim() + '</em></span></label>'; }).join('') +
      '<div class="chk__end"><p class="chk__a"></p><div class="chk__b"><p>Всё сошлось, доска хорошая. Сравните с&nbsp;нашей.</p><a class="btn btn--dark" href="#form" data-form="samples">Получить образцы<svg><use href="#arr"/></svg></a></div></div>';
    ul.replaceWith(box); if (say) { box.querySelector('.chk__a').innerHTML = say.innerHTML; say.remove(); }
    var I = [].slice.call(box.querySelectorAll('input')); box.addEventListener('change', function () { box.classList.toggle('is-all', I.every(function (i) { return i.checked; })); });
  }
  /* подвал статьи одной строкой: автор, связь, «Стать дилером» */
  var end = art.querySelector('.art__end'), cta = art.querySelector('.art__cta'); if (end && cta) end.append(cta);
})();
