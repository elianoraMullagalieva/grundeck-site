// GRÜNDECK · версия 7. Всё лёгкое: кадры рисуются, только пока блок на экране; тяжёлое (3D, видео) грузится по мере прокрутки.
(function () {
  'use strict';
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 1 · Первый экран: «фото / видео». Кадры «видео» грузятся только при первом переключении
  var hero = document.querySelector('.hero');
  if (hero) {
    var modeBtns = hero.querySelectorAll('.mode button');
    var setMode = function (m) {
      if (m === 'video') hero.querySelectorAll('.hero__reel img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      hero.setAttribute('data-mode', m);
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === m)); });
    };
    modeBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    if (/[?&]v=video\b/.test(location.search)) setMode('video');
  }

  // ── 2 · Ролики: 3D-кольцо из версии 5 (15 карточек = 5 роликов × 3), плывёт с ровной скоростью.
  // Наведение — играет ролик под курсором, кольцо плавно встаёт, появляется плашка «Терраса №1».
  // Тянуть мышью или пальцем, после броска докручивается до ближайшего. Без размытия и теней по кадрам — только transform и opacity.
  var rl = document.querySelector('.rl'), host = rl && rl.querySelector('[data-ring]');
  if (host) {
    var src = [].slice.call(host.querySelectorAll('.ring__src li')), n = src.length;
    var count = n * 3, step = 360 / count, CW, CH, R;
    var tilt = document.createElement('div'); tilt.className = 'ring__tilt';
    var arc = document.createElement('div'); arc.className = 'ring__arc';
    tilt.appendChild(arc); host.appendChild(tilt);
    if (!fine) host.classList.add('is-touch');
    var cards = [], vids = [];
    for (var i = 0; i < count; i++) {
      var s = src[i % n], a = document.createElement('div');
      a.className = 'rc';
      a.innerHTML = '<img src="' + s.dataset.p + '" alt="" draggable="false" loading="lazy" decoding="async">' +
        '<span class="who" role="button" tabindex="-1"><img src="img/ava-badge.png" alt="" width="32" height="32" draggable="false"><span><small>Видео партнёра</small>Терраса №1</span><svg><use href="#out"/></svg></span>';
      arc.appendChild(a); cards.push(a); vids.push(null);
    }
    var layout = function () {
      var small = innerWidth < 900, u = Math.min(innerWidth / 1440, innerHeight / 900);
      CW = small ? Math.round(Math.min(innerWidth * .56, 260)) : Math.round(Math.max(190, Math.min(360, 270 * u)));
      CH = Math.round(CW * 5 / 3);
      var gap = Math.round(CW * .12);
      R = Math.round((CW + gap) / (2 * Math.sin(Math.PI / count)));
      host.style.height = (CH + 40) + 'px';
      host.style.perspective = (small ? 1600 : 2200) + 'px';
      arc.style.width = CW + 'px'; arc.style.height = CH + 'px';
      cards.forEach(function (c, k) { c.style.transform = 'rotateY(' + (k * step) + 'deg) translateZ(' + R + 'px)'; });
    };
    layout();

    var rot = 0, vel = 0, last = 0, visible = false, snap = null, holdUntil = 0, dragged = false, front = -1, hover = -1, spin = 1, held = false;
    var grab = { on: false, x: 0, x0: 0, el: null }, speed = 2.2, clear = 46;
    var card = rl.querySelector('.pc');
    var norm = function (f) { f %= 360; return f < 0 ? f + 360 : f; };
    var frontIndex = function () { var best = 0, bt = 999; for (var k = 0; k < count; k++) { var f = norm(rot + k * step), t = f > 180 ? 360 - f : f; if (t < bt) { bt = t; best = k; } } return best; };
    var rotFor = function (k) { var f = norm(rot + k * step); if (f > 180) f -= 360; return rot - f; };
    var syncVideo = function () {
      var on = hover >= 0 ? hover : front;
      vids.forEach(function (v, k) { if (v && (k !== on || !visible)) v.pause(); });
      if (on < 0 || !visible) return;
      var v = vids[on];
      if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.src = src[on % n].dataset.v; cards[on].insertBefore(v, cards[on].children[1]); vids[on] = v; }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    };
    var paint = function () {
      arc.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + rot + 'deg)';
      for (var k = 0; k < count; k++) {
        var el = cards[k], f = norm(rot + k * step), turn = f > 180 ? 360 - f : f;
        if (turn > 92) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
        if (el.style.visibility === 'hidden') el.style.visibility = '';
        var fade = Math.min(1, Math.max(0, (turn - clear) / (92 - clear))), soft = fade * fade * (3 - 2 * fade);
        el.style.opacity = (1 - soft * soft * .98).toFixed(3);
      }
      var fi = frontIndex();
      if (fi !== front) { if (front >= 0) cards[front].classList.remove('is-front'); front = fi; cards[fi].classList.add('is-front'); syncVideo(); }
    };
    var goTo = function (k) { vel = 0; dragged = false; snap = rotFor(((k % count) + count) % count); };
    var shift = function (d) { var base = snap !== null ? snap : rotFor(frontIndex()); vel = 0; dragged = false; snap = base - d * step; closeCard(); };

    var startK = Math.max(0, src.findIndex(function (li) { return li.hasAttribute('data-front'); }));
    rot = -(n + startK) * step; paint();

    var tick = function (now) {
      if (!visible) { last = 0; return; }   // блок ушёл с экрана — цикл спит до возвращения
      var dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now;
      if (!grab.on) {
        if (reduced) { if (snap !== null) { rot = snap; snap = null; } }
        else if (Math.abs(vel) > (dragged ? 18 : .5)) { rot += vel * dt; vel *= .94; }
        else if (dragged) { dragged = false; snap = rotFor(frontIndex()); }
        else if (snap !== null) { var d = snap - rot; rot += d * Math.min(1, dt * 7); if (Math.abs(d) < .03) { rot = snap; snap = null; holdUntil = now + 2400; } }
        else { spin += ((hover < 0 && !held && now > holdUntil ? 1 : 0) - spin) * Math.min(1, dt * 3); rot += speed * spin * dt; }
      }
      paint();
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting;
      if (visible && !was) requestAnimationFrame(tick);
      syncVideo();
    }, { threshold: .2 }).observe(host);

    var setHover = function (k) { if (k === hover) return; if (cards[hover]) cards[hover].classList.remove('is-hover'); hover = k; if (k >= 0) cards[k].classList.add('is-hover'); syncVideo(); };
    host.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      grab.on = true; grab.x = grab.x0 = e.clientX; grab.el = e.target; vel = 0; snap = null; dragged = false;
      try { host.setPointerCapture(e.pointerId); } catch (_) {}
    });
    host.addEventListener('pointermove', function (e) {
      if (grab.on) { var d = (e.clientX - grab.x) * .2; grab.x = e.clientX; if (Math.abs(e.clientX - grab.x0) > 6) { dragged = true; closeCard(); } rot += d; vel = d * 60; return; }
      if (!fine) return;
      var c = e.target.closest('.rc'), k = c ? cards.indexOf(c) : -1;
      if (k >= 0 && +cards[k].style.opacity < .6) k = -1;   // растаявшие по краям не считаем
      setHover(k);
    });
    var up = function (e) {
      if (!grab.on) return; grab.on = false;
      try { host.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!dragged && e.type === 'pointerup' && grab.el) {
        var badge = grab.el.closest('.who'), c = grab.el.closest('.rc'), k = c ? cards.indexOf(c) : -1;
        if (badge && +getComputedStyle(badge).opacity > .5) openCard(badge);
        else if (k >= 0 && k !== front && !(fine && k === hover)) goTo(k);
        else if (k >= 0 && vids[k]) { vids[k].muted = !vids[k].muted; if (!vids[k].muted) vids[k].play(); }   // клик по играющему ролику — звук
      }
      grab.el = null;
    };
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    host.addEventListener('pointerleave', function () { if (!grab.on) setHover(-1); });
    host.addEventListener('dragstart', function (e) { e.preventDefault(); });
    rl.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { shift(+b.dataset.go); }); });
    host.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') shift(1); else if (e.key === 'ArrowLeft') shift(-1); });

    // карточка партнёра — над плашкой; кольцо стоит, пока она открыта
    var openCard = function (badge) {
      var b = badge.getBoundingClientRect(), r = rl.getBoundingClientRect();
      card.hidden = false; held = true;
      var w = card.offsetWidth, h = card.offsetHeight;
      card.style.left = Math.max(12, Math.min(r.width - w - 12, b.left - r.left + b.width / 2 - w / 2)) + 'px';
      card.style.top = Math.max(12, b.top - r.top - h - 10) + 'px';
    };
    var closeCard = function () { if (!card.hidden) { card.hidden = true; held = false; } };
    document.addEventListener('pointerdown', function (e) { if (!card.hidden && !card.contains(e.target) && !e.target.closest('.who')) closeCard(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(); });

    var lw = innerWidth;
    addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; layout(); paint(); closeCard(); });
  }

  // ── 3 · Доска: three.js грузится, только когда блок подъезжает к экрану
  var bd = document.querySelector('.bd'), stage = bd && bd.querySelector('[data-board]');
  if (bd && stage) {
    var ui = { color: 'graphite', light: 'day' };
    var pick = function (sel, attr, key, cb) {
      bd.querySelectorAll(sel).forEach(function (b) {
        b.addEventListener('click', function () {
          bd.querySelectorAll(sel).forEach(function (x) { x.classList.toggle('is-on', x === b); });
          ui[key] = b.getAttribute(attr); if (ui[cb]) ui[cb](ui[key]);
        });
      });
    };
    pick('[data-color]', 'data-color', 'color', 'onColor');
    pick('[data-light]', 'data-light', 'light', 'onLight');
    // пока доску держат — подсказка с пальчиком гаснет
    stage.addEventListener('pointerdown', function () { bd.classList.add('is-drag'); });
    addEventListener('pointerup', function () { bd.classList.remove('is-drag'); });
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      import('./board.js?v=3').then(function (m) { return m.initBoard(stage, ui); }).then(function () { bd.classList.add('is-3d'); }).catch(function (e) { console.warn('3D недоступно', e); });
    }, { rootMargin: '600px 0px' });
    io.observe(bd);
  }
})();
