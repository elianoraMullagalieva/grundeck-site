// 10.12 · Д7 «Объекты и монтаж»: 3D-кольцо роликов — порт её блока red-ring (src/ring.ts) под вертикальные карточки.
// Кольцо само медленно плывёт, крутится мышью и пальцем, после броска докручивается до ближайшего ролика.
// Передний ролик играет сам без звука; клик по нему — полноэкранный просмотр со звуком (вьювер в main.js),
// клик по соседнему — доворот к нему. Стрелки — на ролик назад/вперёд. Прежняя лента — ?rl=flow, ещё раньше — ?rl=old
(function () {
  var rl = document.querySelector('.rl.rl--ring'); if (!rl) return;
  var src = [].slice.call(rl.querySelectorAll('.rl__row .rl__card'));
  var n = src.length; if (!n) return;
  var small = matchMedia('(max-width: 899px)').matches;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var CW = small ? Math.round(Math.min(innerWidth * .44, 190)) : Math.round(Math.max(200, Math.min(300, innerWidth / 1440 * 232)));
  var CH = Math.round(CW * 15 / 9);                 // чуть вытянутее её 228×268 — под вертикальные ролики 9:16
  var GAP = small ? 12 : Math.round(CW * .12);
  var count = n * 3, step = 360 / count;            // 5 роликов × 3: спереди читаются пять, края тают
  var R = Math.round((CW + GAP) / (2 * Math.sin(Math.PI / count)));
  var speed = 2.2, breath = .2, clearArc = 46, haze = small ? 0 : 12, tilt = -4;

  var host = document.createElement('div'); host.className = 'rlr';
  host.style.height = (CH + 60) + 'px'; host.style.perspective = (small ? 1600 : 2200) + 'px';
  var tiltEl = document.createElement('div'); tiltEl.className = 'rlr__tilt';
  var arc = document.createElement('div'); arc.className = 'rlr__arc'; arc.style.width = CW + 'px'; arc.style.height = CH + 'px';
  tiltEl.appendChild(arc); host.appendChild(tiltEl);
  rl.querySelector('.rl__row').insertAdjacentElement('afterend', host);

  var cards = [], vids = [];
  for (var i = 0; i < count; i++) {
    var s = src[i % n], cap = s.querySelector('.rl__cap');
    var a = document.createElement('article'); a.className = 'rlr__card';
    a.innerHTML = '<img src="' + s.getAttribute('data-rv-poster') + '" alt="" draggable="false">' +
      '<span class="label rl__cap">' + (cap ? cap.innerHTML : '') + '</span>' +
      '<i class="rl__play" aria-hidden="true"><svg><use href="#i-play"/></svg></i>';
    a.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + R + 'px)';
    arc.appendChild(a); cards.push(a); vids.push(null);
  }

  var rot = 0, vel = 0, last = 0, visible = false, snapTarget = null, holdUntil = 0, dragged = false, front = -1;
  var grab = { on: false, x: 0, x0: 0, card: null };
  var mouse = { tx: 0, ty: 0, x: 0, y: 0 }, hoverIdx = -1, lift = [];
  for (i = 0; i < count; i++) lift.push(0);

  function norm(f) { f %= 360; if (f < 0) f += 360; return f; }
  function frontIndex() { var best = 0, bt = 999; for (var i = 0; i < count; i++) { var f = norm(rot + i * step), t = f > 180 ? 360 - f : f; if (t < bt) { bt = t; best = i; } } return best; }
  function rotFor(i) { var f = norm(rot + i * step); if (f > 180) f -= 360; return rot - f; }
  function play(i) {
    var s = src[i % n], url = s.getAttribute('data-rv'); if (!url) return;
    var v = vids[i];
    if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.src = url; cards[i].insertBefore(v, cards[i].children[1]); vids[i] = v; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function syncVideo() {
    var open = document.documentElement.classList.contains('rv-lock');
    vids.forEach(function (v, k) { if (v && (k !== front || !visible || open)) v.pause(); });
    if (front >= 0 && visible && !open) play(front);
  }
  function paint() {
    var view = rot + mouse.x;
    arc.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + view + 'deg)';
    tiltEl.style.transform = 'rotateX(' + (tilt + mouse.y) + 'deg)';
    for (var i = 0; i < count; i++) {
      var el = cards[i], f = norm(view + i * step), turn = f > 180 ? 360 - f : f;
      if (turn > 92) { el.style.visibility = 'hidden'; continue; }
      el.style.visibility = 'visible';
      var fade = Math.min(1, Math.max(0, (turn - clearArc) / (92 - clearArc))), soft = fade * fade * (3 - 2 * fade), sink = soft * soft;
      el.style.opacity = String(1 - sink * .98);
      el.style.filter = soft > .02 ? 'blur(' + Math.round(soft * haze) + 'px)' : 'none';
      el.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + (R - soft * 50 + lift[i]) + 'px)';
    }
  }
  function setFront() {
    var fi = frontIndex(); if (fi === front) return;
    if (front >= 0) cards[front].classList.remove('is-front');
    front = fi; cards[fi].classList.add('is-front'); syncVideo();
  }
  function goTo(i) { vel = 0; dragged = false; snapTarget = rotFor(((i % count) + count) % count); }
  function shift(d) { var base = snapTarget !== null ? snapTarget : rotFor(frontIndex()); vel = 0; dragged = false; snapTarget = base - d * step; }

  // старт — с ролика «Сочетания цветов» (в нём есть видео), как центральный в прежней ленте
  var startK = Math.max(0, src.findIndex(function (c) { return c.classList.contains('rl__card--phone'); }));
  rot = -(n + startK) * step;
  paint(); setFront();
  var raf = 0;
  function tick(now) {
    if (visible) {
      var dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now;
      if (!grab.on && !reduced) {
        if (Math.abs(vel) > (dragged ? 18 : .5)) { rot += vel * dt; vel *= .94; }
        else if (dragged) { dragged = false; snapTarget = rotFor(frontIndex()); }
        else if (snapTarget !== null) { var d = snapTarget - rot; rot += d * Math.min(1, dt * 7); if (Math.abs(d) < .03) { rot = snapTarget; snapTarget = null; holdUntil = now + 2400; } }
        else if (now > holdUntil && hoverIdx < 0) rot += speed * (1 + Math.sin(now / 2600) * breath) * dt;
      } else if (reduced && snapTarget !== null) { rot = snapTarget; snapTarget = null; }
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 5); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 5);
      for (var i = 0; i < count; i++) { var want = i === hoverIdx && !grab.on ? 24 : 0; lift[i] += (want - lift[i]) * Math.min(1, dt * 9); }
      paint(); setFront();
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; last = 0; syncVideo(); }, { threshold: .3 }).observe(host);
  else visible = true;
  document.addEventListener('visibilitychange', function () { last = 0; });
  new MutationObserver(syncVideo).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  host.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    grab.on = true; grab.x = grab.x0 = e.clientX; grab.card = e.target.closest('.rlr__card');
    vel = 0; snapTarget = null; dragged = false;
    try { host.setPointerCapture(e.pointerId); } catch (_) {}
  });
  host.addEventListener('pointermove', function (e) {
    if (grab.on) { var d = (e.clientX - grab.x) * .2; grab.x = e.clientX; if (Math.abs(e.clientX - grab.x0) > 6) dragged = true; rot += d; vel = d * 60; return; }
    if (!fine) return;
    var r = host.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width - .5) * -12;
    mouse.ty = ((e.clientY - r.top) / r.height - .5) * 5;
    var c = e.target.closest('.rlr__card'), idx = c ? cards.indexOf(c) : -1;
    if (idx !== hoverIdx) { if (cards[hoverIdx]) cards[hoverIdx].classList.remove('is-hover'); hoverIdx = idx; if (c) c.classList.add('is-hover'); }
    if (c) { var b = c.getBoundingClientRect(); c.style.setProperty('--gx', ((e.clientX - b.left) / b.width * 100) + '%'); c.style.setProperty('--gy', ((e.clientY - b.top) / b.height * 100) + '%'); }
  });
  function up(e) {
    if (!grab.on) return; grab.on = false;
    try { host.releasePointerCapture(e.pointerId); } catch (_) {}
    if (!dragged && grab.card && e.type === 'pointerup') {   // это клик, а не бросок
      var i = cards.indexOf(grab.card);
      if (i === front) src[i % n].click(); else goTo(i);
    }
    grab.card = null;
  }
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('pointerleave', function () { mouse.tx = 0; mouse.ty = 0; if (cards[hoverIdx]) cards[hoverIdx].classList.remove('is-hover'); hoverIdx = -1; });
  host.addEventListener('dragstart', function (e) { e.preventDefault(); });

  var prev = rl.querySelector('.rl__arr--prev'), next = rl.querySelector('.rl__arr--next');
  if (prev) prev.addEventListener('click', function () { shift(-1); });
  if (next) next.addEventListener('click', function () { shift(1); });
  rl.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') shift(1); else if (e.key === 'ArrowLeft') shift(-1); });
})();
