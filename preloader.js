// 10.12: счётчик не уходит в минус (кадр rAF мог прийти раньше старта — отсюда «−1%» и зависание)
// 09.12 ночь · Прелоадер GRÜNDECK: счётчик честный — фото первого экрана, вырезка дома и шрифт; минимум 1,8 с, максимум 4,5 с.
(function () {
  var root = document.documentElement, pl = document.querySelector('.pl');
  if (!pl || !root.classList.contains('pl-on') || root.classList.contains('pl-flip')) return;   // 10.12: по умолчанию работает plflip.js, доска — ?pl=board
  var C = [
    { n: 'Орех', dk: '#6c5541', core: '#5e4a3a', sw: '#8d745d' },
    { n: 'Шоколад', dk: '#4f4136', core: '#4a3d33', sw: '#6d5b4d' },
    { n: 'Графит', dk: '#52514d', core: '#4b4a47', sw: '#6e6d69' },
    { n: 'Пепел', dk: '#857c72', core: '#7d756c', sw: '#a29990' }
  ];
  var board = pl.querySelector('.pl__board'), tex = pl.querySelectorAll('.pl__tex'),
      num = pl.querySelector('.pl__num span'), name = pl.querySelector('.pl__color b span'), bar = pl.querySelector('.pl__bar');
  var urls = ['assets/hero-house.jpg', 'assets/house-cutout.png'], loaded = 0, total = urls.length + 1;
  urls.forEach(function (u) { var im = new Image(); im.onload = im.onerror = function () { loaded++; }; im.src = u; });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { loaded++; });
  var t0 = performance.now(), shown = 0, ci = -1, done = false;
  function setColor(i) {
    i = Math.max(0, Math.min(3, i | 0));
    if (i === ci) return; ci = i;
    board.style.setProperty('--dk', C[i].dk); board.style.setProperty('--core', C[i].core);
    pl.style.setProperty('--sw', C[i].sw); name.textContent = C[i].n;
    tex.forEach(function (t, k) { t.classList.toggle('is-on', k === i); });
  }
  setColor(0);
  function tick(now) {
    // 10.12: счётчик как в «Перелистывании» — кривая 50·(1 − cos(π·t/T)), цифры меняются мгновенно; ждёт ресурсы на 99, но не дольше 4,5 с
    var el = Math.max(0, now - t0), p = Math.min(1, el / 2400);
    var v = Math.round(50 * (1 - Math.cos(Math.PI * p)));
    if (v >= 100 && loaded < total && el < 4500) v = 99;
    v = Math.max(0, Math.min(100, v));
    num.textContent = String(v); bar.style.setProperty('--p', v);
    setColor(Math.min(3, Math.floor(v / 25)));
    if (v >= 100 && !done) { done = true; setTimeout(finish, 320); return; }
    requestAnimationFrame(tick);
  }
  function finish() {
    if (finish.ran) return; finish.ran = true; done = true;
    pl.classList.add('is-out');
    root.classList.remove('pl-on-hold');
    document.dispatchEvent(new CustomEvent('pl:done'));
    setTimeout(function () { pl.classList.add('is-gone'); root.classList.remove('pl-on'); }, 1050);
  }
  requestAnimationFrame(tick);
  // 10.12: страховка — даже если вкладка в фоне или кадры не идут, шторка уходит через 6 с
  setTimeout(finish, 6000);
})();
