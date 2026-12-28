// Геометрия профиля и текстуры — без изменений из v8/board.js основного сайта
function profile(THREE, W, H) {
  // мм, центр сечения в нуле. Сняты с торца в видео клиента (кадр 0:47, ≈10 px/мм): обе стороны лицевые — края R3 и R2,5;
  // паз прямоугольный, 6,6 мм по высоте, центр на 0,5 мм ниже середины, глубина 7 мм; нижняя губа на 1 мм короче верхней
  const hw = W / 2, hh = H / 2, rt = 3, rb = 2.5, lip = 1, sT = 2.8, sB = -3.8, sD = 7, rc = 0.8;   // 11.12 ночь: паз прямоугольный (уточнение клиента), углы R0,8
  const s = new THREE.Shape();
  s.moveTo(-hw + lip + rb, -hh); s.lineTo(hw - lip - rb, -hh); s.quadraticCurveTo(hw - lip, -hh, hw - lip, -hh + rb);
  s.lineTo(hw - lip, sB); s.lineTo(hw - sD + rc, sB); s.quadraticCurveTo(hw - sD, sB, hw - sD, sB + rc); s.lineTo(hw - sD, sT - rc); s.quadraticCurveTo(hw - sD, sT, hw - sD + rc, sT); s.lineTo(hw, sT);
  s.lineTo(hw, hh - rt); s.absarc(hw - rt, hh - rt, rt, 0, Math.PI / 2, false);
  s.lineTo(-hw + rt, hh); s.absarc(-hw + rt, hh - rt, rt, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, sT); s.lineTo(-hw + sD - rc, sT); s.quadraticCurveTo(-hw + sD, sT, -hw + sD, sT - rc); s.lineTo(-hw + sD, sB + rc); s.quadraticCurveTo(-hw + sD, sB, -hw + sD - rc, sB); s.lineTo(-hw + lip, sB);
  s.lineTo(-hw + lip, -hh + rb); s.quadraticCurveTo(-hw + lip, -hh, -hw + lip + rb, -hh);
  // 4 камеры 26 × 11 мм, рёбра 5 мм, углы R2
  const n = 4, cw = 26, rib = 5, ch = 11, rr = 2, x0 = -(n * cw + (n - 1) * rib) / 2, y = -ch / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (cw + rib), p = new THREE.Path();
    p.moveTo(x + rr, y); p.lineTo(x + cw - rr, y); p.quadraticCurveTo(x + cw, y, x + cw, y + rr);
    p.lineTo(x + cw, y + ch - rr); p.quadraticCurveTo(x + cw, y + ch, x + cw - rr, y + ch);
    p.lineTo(x + rr, y + ch); p.quadraticCurveTo(x, y + ch, x, y + ch - rr);
    p.lineTo(x, y + rr); p.quadraticCurveTo(x, y, x + rr, y);
    s.holes.push(p);
  }
  return s;
}

// Раскладка по материалам: 0 — торец ядра, 1 — лицевая плёнка, 2 — нижняя плёнка и паз, 3 — внутри камер, 4/5 — срез плёнки сверху/снизу
function split(THREE, g, classify) {
  g = g.index ? g.toNonIndexed() : g;
  const pos = g.attributes.position.array, buckets = [[], [], [], [], [], []], names = Object.keys(g.attributes);
  for (const gr of g.groups) for (let t = gr.start; t < gr.start + gr.count; t += 3) {
    const cx = (pos[t * 3] + pos[t * 3 + 3] + pos[t * 3 + 6]) / 3, cy = (pos[t * 3 + 1] + pos[t * 3 + 4] + pos[t * 3 + 7]) / 3;
    buckets[classify(gr.materialIndex, cx, cy)].push(t);
  }
  const out = new THREE.BufferGeometry(); let off = 0;
  const total = buckets.reduce((a, b) => a + b.length, 0) * 3;
  const arrs = names.map((nm) => new Float32Array(total * g.attributes[nm].itemSize));
  buckets.forEach((list, k) => {
    out.addGroup(off, list.length * 3, k);
    for (const t of list) { for (let v = 0; v < 3; v++) names.forEach((nm, a) => { const sz = g.attributes[nm].itemSize; for (let c = 0; c < sz; c++) arrs[a][(off + v) * sz + c] = g.attributes[nm].array[(t + v) * sz + c]; }); off += 3; }
  });
  names.forEach((nm, a) => out.setAttribute(nm, new THREE.BufferAttribute(arrs[a], g.attributes[nm].itemSize)));
  return out;
}

// Плёнка — контур профиля минус тот же контур, сдвинутый внутрь на t мм; ядро — сдвинутый контур с камерами
function layers(THREE, W, H, t) {
  const outer = profile(THREE, W, H), holes = outer.holes;
  let pts = outer.getPoints(10).filter((p, i, a) => i === 0 || p.distanceTo(a[i - 1]) > 1e-4);
  if (pts[0].distanceTo(pts[pts.length - 1]) < 1e-4) pts.pop();
  if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
  const n = pts.length, inset = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
    const e1 = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), e2 = new THREE.Vector2(c.x - b.x, c.y - b.y).normalize();
    const n1 = new THREE.Vector2(-e1.y, e1.x), n2 = new THREE.Vector2(-e2.y, e2.x), m = n1.clone().add(n2);
    if (m.lengthSq() < 1e-8) m.copy(n1);
    m.normalize();
    const d = t / Math.max(0.35, m.dot(n1));
    inset.push(new THREE.Vector2(b.x + m.x * d, b.y + m.y * d));
  }
  const film = new THREE.Shape(pts); film.holes = [new THREE.Path(inset)];
  const core = new THREE.Shape(inset); core.holes = holes;
  return { film, core };
}


// Цвет доски: заливка тоном + настоящее тиснение поверх (overlay)
function tint(img, c, g = 0.9) {
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const x = cv.getContext('2d');
  x.fillStyle = c.base; x.fillRect(0, 0, cv.width, cv.height);
  x.globalCompositeOperation = 'overlay';
  for (let k = g; k > 0.001; k -= 1) { x.globalAlpha = Math.min(1, k); x.drawImage(img, 0, 0); }   // g > 1 — рисунок контрастнее (Шоколад, Графит)
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  return cv;
}



// Срез: ядро ДПК — мелкая крошка древесины в полимере
function speckle(c) {
  const n = 256, cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d');
  g.fillStyle = c.core; g.fillRect(0, 0, n, n);
  let s = 99;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4200; i++) { g.globalAlpha = 0.3 + r() * 0.4; g.fillStyle = r() > 0.5 ? c.dark : c.light; g.fillRect(r() * n, r() * n, 0.5 + r() * 1.2, 0.5 + r() * 0.9); }   // мелкая крошка, как на торце снимка
  // следы пилы — тонкие косые царапины, как на срезе в видео
  g.lineWidth = 0.6;
  for (let i = 0; i < 90; i++) { const x0 = r() * n, y0 = r() * n, l = 20 + r() * 60, a = -0.55 + r() * 0.25; g.globalAlpha = 0.08 + r() * 0.12; g.strokeStyle = c.light; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); g.stroke(); }
  g.globalAlpha = 1;
  return cv;
}

export { profile, split, layers, tint, speckle };
