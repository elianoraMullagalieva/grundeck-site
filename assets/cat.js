// 11.12 · Каталог: вкладки по типу товара (Террасная · Завершающая · Крепёж). Видна одна группа, остальные скрыты атрибутом hidden.
(function () {
  var box = document.getElementById('products'); if (!box) return;
  var tabs = box.querySelectorAll('.v4c__tabs [role=tab]'), cards = box.querySelectorAll('.v4c__card[data-type]'), row = box.querySelector('.v4c__row');
  function show(type) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.type === type ? 'true' : 'false'); });
    cards.forEach(function (c) { c.hidden = c.dataset.type !== type; });
    if (row) row.scrollLeft = 0;
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.type); }); });
})();
