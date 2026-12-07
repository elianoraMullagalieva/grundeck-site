// GRÜNDECK · Д1 первый экран: переключатель «фото / видео».
// Версия запоминается и читается из адреса: ?v=video или ?v=design.
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var btns = hero.querySelectorAll('.mode__btn');
  var video = hero.querySelector('.hero__video');
  var KEY = 'grundeck-hero-mode';

  function setMode(mode, save) {
    if (mode !== 'video') mode = 'design';
    hero.setAttribute('data-mode', mode);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.set === mode)); });
    if (save) { try { localStorage.setItem(KEY, mode); } catch (e) {} }

    // Видео: грузим и играем, только когда выбрана видео-версия и файл указан
    if (video && video.dataset.src) {
      if (mode === 'video') {
        if (!video.src) {
          video.src = video.dataset.src;
          video.addEventListener('playing', function () { hero.classList.add('has-video'); }, { once: true });
        }
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    }
  }

  var params = new URLSearchParams(location.search);
  if (params.get('glass') === '0') hero.classList.add('glass-off');
  var fromUrl = params.get('v');
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  setMode(fromUrl || saved || 'design', false);

  btns.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.dataset.set, true); });
  });
})();
