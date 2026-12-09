// GRÜNDECK · версия 7. Всё лёгкое: никаких циклов в фоне — работа идёт только по действию человека.
(function () {
  'use strict';

  // ── 2 · Ролики: пять мест, передний играет без звука, клик по нему — звук, клик по соседнему — к нему
  var sec = document.querySelector('.rl'), deck = sec && sec.querySelector('[data-deck]');
  if (deck) {
    var cards = [].slice.call(deck.querySelectorAll('.c')), n = cards.length;
    var front = Math.max(0, cards.findIndex(function (c) { return c.hasAttribute('data-front'); }));
    var badge = sec.querySelector('.rl__badge'), card = sec.querySelector('.pc'), seen = false, moveT = 0;

    function slot(i) { var d = ((i - front) % n + n) % n; return d > n / 2 ? d - n : d; }
    function place(jump) {
      cards.forEach(function (c, i) {
        var s = slot(i), was = c.getAttribute('data-s');
        if (jump && was !== null && Math.abs(s - +was) > 2) {   // перескок с края на край — без пролёта через всю ленту
          c.classList.add('is-jump'); c.setAttribute('data-s', s);
          requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove('is-jump'); }); });
        } else c.setAttribute('data-s', s);
        c.tabIndex = s === 0 ? 0 : -1;
      });
      play();
    }
    function play() {
      cards.forEach(function (c, i) {
        var v = c.querySelector('video');
        if (i === front && seen) {
          if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.src = c.dataset.v; c.appendChild(v); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v) { v.pause(); v.muted = true; }
      });
    }
    function go(d) {
      front = ((front + d) % n + n) % n; closeCard();
      sec.classList.add('is-moving'); clearTimeout(moveT); moveT = setTimeout(function () { sec.classList.remove('is-moving'); }, 600);
      place(true);
    }
    function closeCard() { if (!card.hidden) { card.hidden = true; badge.setAttribute('aria-expanded', 'false'); } }

    deck.addEventListener('click', function (e) {
      var c = e.target.closest('.c'); if (!c) return;
      var i = cards.indexOf(c);
      if (i === front) { var v = c.querySelector('video'); if (v) { v.muted = !v.muted; if (!v.muted) v.play(); } }
      else go(slot(i));
    });
    sec.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go); }); });
    badge.addEventListener('click', function (e) { e.stopPropagation(); var open = card.hidden; card.hidden = !open; badge.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', function (e) { if (!card.hidden && !card.contains(e.target)) closeCard(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(); });
    sec.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); });

    // свайп пальцем
    var x0 = null, y0 = 0;
    deck.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    deck.addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    });

    // ролик играет, только пока блок на экране
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; play(); }, { threshold: .35 }).observe(deck);
    place(false);
  }

  // ── 3 · Доска: three.js грузится, только когда блок подъезжает к экрану
  var bd = document.querySelector('.bd'), stage = bd && bd.querySelector('[data-board]');
  if (bd && stage) {
    var ui = { color: 'graphite', light: 'day' };
    function pick(sel, attr, key, cb) {
      bd.querySelectorAll(sel).forEach(function (b) {
        b.addEventListener('click', function () {
          bd.querySelectorAll(sel).forEach(function (x) { x.classList.toggle('is-on', x === b); });
          ui[key] = b.getAttribute(attr); if (ui[cb]) ui[cb](ui[key]);
        });
      });
    }
    pick('[data-color]', 'data-color', 'color', 'onColor');
    pick('[data-light]', 'data-light', 'light', 'onLight');
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      import('./board.js?v=3').then(function (m) { return m.initBoard(stage, ui); }).then(function () { bd.classList.add('is-3d'); }).catch(function (e) { console.warn('3D недоступно', e); });
    }, { rootMargin: '600px 0px' });
    io.observe(bd);
  }
})();
