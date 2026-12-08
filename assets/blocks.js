// GRÜNDECK · блоки 04–06 и образцы 3D (08.12 ночь).
// Образцы: 3D-доска (board3d.js, грузится, когда блок близко). Д4: шторка поколений + цвет. Д6: калькулятор.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const press = (group, btn) => $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Образцы · 3D ── */
const s3d = $('#samples.s3d');
if (s3d) {
  const stage = $('[data-board3d]', s3d);
  const ui = { color: 'graphite', light: 'day' };
  import('./board3d.js?v=0912d')
    .then((m) => m.initBoard3D(stage, ui))
    .catch((e) => { console.warn('3D не загрузилось', e); stage.classList.add('is-fallback'); });
  const name = $('[data-s3d-name]', s3d);
  const cp = $('[data-cpick="s3d"]', s3d);
  $$('button', cp).forEach((b) => b.addEventListener('click', () => {
    press(cp, b); ui.color = b.dataset.c; name.textContent = b.dataset.n;
    if (ui.onColor) ui.onColor(b.dataset.c);
  }));
  const lg = $('[data-s3d-light]', s3d);
  $$('button', lg).forEach((b) => b.addEventListener('click', () => {
    press(lg, b); ui.light = b.dataset.l;
    if (ui.onLight) ui.onLight(b.dataset.l);
  }));
}

/* ── Д4 · шторка поколений ── */
const gen = $('[data-gen]');
if (gen) {
  const range = $('.gen__range', gen);
  const tabs = $('[data-gen-tabs]');
  const dds = $$('[data-specs] dd[data-g2]');
  let g = '2';
  const setCut = (v, anim) => {
    gen.classList.toggle('is-anim', !!anim);
    gen.style.setProperty('--cut', v + '%');
    range.value = v;
  };
  const setGen = (k) => {
    if (k === g) return;
    g = k;
    press(tabs, $(`[data-g="${k}"]`, tabs));
    dds.forEach((dd) => {
      dd.classList.add('is-swap');
      setTimeout(() => { dd.innerHTML = dd.dataset['g' + k]; dd.classList.toggle('is-swap', false); }, 180);
    });
  };
  range.addEventListener('input', () => {
    setCut(+range.value, false);
    setGen(+range.value >= 50 ? '2' : '1');
  });
  $$('button', tabs).forEach((b) => b.addEventListener('click', () => {
    setGen(b.dataset.g);
    setCut(b.dataset.g === '2' ? 92 : 8, true);
  }));
  // Подсказка: при появлении шторка один раз «дышит», показывая обе стороны
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setTimeout(() => setCut(68, true), 300);
      setTimeout(() => setCut(50, true), 1100);
    }, { threshold: 0.5 });
    io.observe(gen);
  }
  // цвет: обе половины шторки меняют фото объекта
  const cp = $('[data-cpick="d4"]');
  const name = $('[data-gen-name]');
  const imgs = $$('[data-gen-img]', gen);
  $$('button', cp).forEach((b) => b.addEventListener('click', () => {
    press(cp, b);
    name.textContent = b.dataset.n;
    const src = `assets/cat/obj-${b.dataset.c}.jpg`;
    const pre = new Image();
    imgs.forEach((im) => { im.style.opacity = 0; });
    pre.onload = () => setTimeout(() => imgs.forEach((im) => { im.src = src; im.style.opacity = 1; }), 200);
    pre.src = src;
  }));
}

/* ── Д6 · калькулятор ──
   Пороги бесплатной доставки — как в первом экране: Казань 150 000 ₽ · 1 день, Россия 300 000 ₽ · 3 дня.
   Заработок ≈ объём × 0,3 / 0,7 (дилерская цена до 30 % ниже рыночной). ЗАМЕНИТЬ, когда будет точная маржа. */
const calc = $('[data-calc]');
if (calc) {
  const R = {
    kzn: { th: 150000, days: '1 день' },
    ru: { th: 300000, days: '3 дня' },
    other: { th: 0, days: '' },
  };
  const MIN = 50000, MAX = 500000, N = 24;
  const vol = $('[data-calc-vol]', calc);
  const out = $('[data-calc-out]', calc);
  const earn = $('[data-calc-earn]', calc);
  const ship = $('[data-calc-ship]', calc);
  const hint = $('[data-calc-hint]', calc);
  const bar = $('[data-calc-bar]', calc);
  const mark = $('[data-calc-mark]', calc);
  const box = vol.closest('.range');
  const regs = $('[data-calc-region]', calc);
  bar.style.setProperty('--n', N);
  bar.innerHTML = '<i></i>'.repeat(N);
  const sq = [...bar.children];
  let region = 'kzn', shown = 0, raf;

  const tween = (to) => {
    cancelAnimationFrame(raf);
    if (still) { shown = to; earn.textContent = '≈ ' + fmt(to); return; }
    const from = shown, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      shown = from + (to - from) * e;
      earn.textContent = '≈ ' + fmt(Math.round(shown / 100) * 100);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    clearTimeout(tween.t);   // страховка: во фоновой вкладке кадры не идут — ставим итог
    tween.t = setTimeout(() => { cancelAnimationFrame(raf); shown = to; earn.textContent = '≈\u00a0' + fmt(to); }, 600);
  };

  const update = () => {
    const v = +vol.value, r = R[region];
    box.style.setProperty('--p', ((v - MIN) / (MAX - MIN)) * 100 + '%');
    out.textContent = fmt(v) + ' ₽';
    tween(Math.round((v * 0.3) / 0.7 / 100) * 100);
    if (!r.th) {
      mark.hidden = true;
      sq.forEach((i) => i.classList.toggle('is-on', false));
      ship.textContent = 'Рассчитаем индивидуально';
      hint.textContent = 'Подберём транспорт и срок под ваш город';
      return;
    }
    mark.hidden = false;
    box.style.setProperty('--mark', ((r.th - MIN) / (MAX - MIN)) * 100 + '%');
    const on = Math.min(N, Math.round((v / r.th) * N));
    sq.forEach((i, k) => i.classList.toggle('is-on', k < on));
    if (v >= r.th) {
      ship.textContent = 'Бесплатно · ' + r.days;
      hint.textContent = 'Порог ' + fmt(r.th) + ' ₽ пройден';
    } else {
      ship.textContent = 'Платно · ' + r.days;
      hint.textContent = 'До бесплатной доставки ещё ' + fmt(r.th - v) + ' ₽';
    }
  };
  vol.addEventListener('input', update);
  $$('button', regs).forEach((b) => b.addEventListener('click', () => { press(regs, b); region = b.dataset.r; update(); }));
  const inn = $('.d6__inn input', calc);
  inn.addEventListener('input', () => { inn.value = inn.value.replace(/\D/g, '').slice(0, 12); });
  update();
}
