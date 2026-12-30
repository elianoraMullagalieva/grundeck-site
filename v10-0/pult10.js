// Переключатели вариантов в пульте
(function () {
  var box = document.querySelector('[data-d10]'), G = window.GD10; if (!box || !G) return;
  var show = { ldp: 'loader', ldm: 'loader', col: 'loader', cc: 'index', as: 'article', dc: 'index' }, dev = { ldp: 'pc', ldm: 'ph' };
  var paint = function () { box.querySelectorAll('[data-k]').forEach(function (b) { var on = +b.dataset.v === +G.now[b.dataset.k]; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); };
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k; G.save(k, +b.dataset.v); paint();
    var d = dev[k] && document.querySelector('[data-dev] [data-d="' + dev[k] + '"]:not(.is-on)'); if (d) d.click();
    document.querySelector('[data-pages] [data-p="' + show[k] + '"]').click();
  });
  paint();
})();
