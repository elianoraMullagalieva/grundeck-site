// GRÜNDECK · версия 7 · 3D-образец доски. Облегчённая копия assets/board3d.js.
// 11.12: вернула медленный автоповорот, как в версии 5. Его останавливает рука, через 5 с он продолжается.
// Кадры идут, только пока доска на экране; без автоповорота цикл засыпает, когда всё замерло.
// 11.12 вечер: профиль и текстура сняты с фотосессии доски (Пепел, IMG_3782): 22 × 142 мм, 4 прямоугольные камеры,
// U-образный паз под кляммер с двух сторон, скруглённый верхний край, низ и паз — карамельный слой, торец — светлая крошка.
// Волокно — выпрямленный кусок верха с того же снимка (img/grain-photo.jpg, 142 × 190 мм, бесшовно по длине). Прежняя модель — board-v1.js (?board=old)
// 11.12 вечер: оттенки сняты с фотосессии (медиана верха по 5 снимкам каждого цвета, пересчёт в цвет материала по Пеплу).
// under — нижний слой и паз (у Пепла карамельный, у остальных — в тон).
const COLORS = {
  walnut:    { base: '#846a55', film: '#b09684', under: '#a3876d' },
  chocolate: { base: '#6c544b', film: '#937a70', under: '#6b5148' },
  graphite:  { base: '#5f585a', film: '#857e82', under: '#5d5759' },
  ash:       { base: '#877d77', film: '#c4bab2', under: '#9a7558' },   // по снимку IMG_3782: верх #c3b4aa, низ #a8764f (в тени)
};
// ядро ДПК одно на все цвета: бежево-коричневое, с частичками древесной муки
const CORE = { core: '#8a7664', dark: '#62503f', light: '#b7a48f' };
const LIGHTS = {
  day:     { sun: [4.5, 7, 3],    sc: '#fff6ec', si: 1.8,  hs: '#ffffff', hg: '#d9d4cc', hi: 0.85, env: 0.95, sh: 0.13 },   // 11.12: мягче, как студийный свет фотосессии
  evening: { sun: [-6, 2.0, 2.5], sc: '#ffad66', si: 2.6,  hs: '#ffd6ad', hg: '#7d6b5a', hi: 0.25, env: 0.22, sh: 0.3 },
  shade:   { sun: [1, 8, -3],     sc: '#eef3f8', si: 0.45, hs: '#f3f6f9', hg: '#cdd1d3', hi: 1.15, env: 0.85, sh: 0.07 },
};

export async function initBoard(root, ui) {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const grain = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = new URL('img/grain-photo.jpg', import.meta.url).href; });

  const weak = (navigator.deviceMemory && navigator.deviceMemory < 4) || matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !weak, alpha: true, powerPreference: 'high-performance' });
  const maxDpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 1.5);
  renderer.setPixelRatio(maxDpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  cam.position.set(4.71, 4.92, 5.59);   // ракурс как на кадре макета 589:8605

  const hemi = new THREE.HemisphereLight('#ffffff', '#d6d0c7', 0.6);
  const sun = new THREE.DirectionalLight('#fff3e2', 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(weak ? 512 : 1024, weak ? 512 : 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  scene.add(hemi, sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const W = 142, H = 22, L = 420;
  // 11.12 ночь: два слоя, как у настоящей доски — ядро ДПК с древесной крошкой и плёнка 0,7 мм по контуру (сверху цвет доски, снизу — орех)
  const FILM = 0.7, lay = layers(THREE, W, H, FILM);
  const ext = (sh) => new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 10 });   // торец срезан ровно
  const filmGeo = split(THREE, ext(lay.film), (m, cx, cy) => m === 0 ? (cy > 2.2 ? 4 : 5) : (cy > 2.25 ? 1 : 2));
  const coreGeo = split(THREE, ext(lay.core), (m) => m === 0 ? 0 : 3);
  filmGeo.translate(0, 0, -L / 2); coreGeo.translate(0, 0, -L / 2);

  const TILE = (grain.height / grain.width) * W, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const bump = new THREE.Texture(grain);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(1 / W, 1 / TILE); bump.offset.set(0.5, 0); bump.anisotropy = aniso; bump.needsUpdate = true;
  const cache = {};
  function textures(key) {
    if (cache[key]) return cache[key];
    const c = COLORS[key];
    const map = new THREE.CanvasTexture(tint(grain, c));
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(1 / W, 1 / TILE); map.offset.set(0.5, 0); map.anisotropy = aniso;
    const cap = cache.core || (cache.core = new THREE.CanvasTexture(speckle(CORE)));
    cap.colorSpace = THREE.SRGBColorSpace; cap.wrapS = cap.wrapT = THREE.RepeatWrapping; cap.repeat.set(1 / 30, 1 / 30);
    return (cache[key] = { map, cap });
  }
  const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, bumpScale: 0.8 });
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0 });
  const baseMat = new THREE.MeshStandardMaterial({ color: '#b07f58', roughness: 0.8, metalness: 0 });   // нижний слой и паз — карамельный, как на снимке
  const holeMat = new THREE.MeshStandardMaterial({ color: '#2a1d18', roughness: 1, metalness: 0 });     // внутри камер темно
  const filmTopMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });   // срез плёнки сверху
  const filmBotMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });   // срез плёнки снизу
  const mats = [capMat, sideMat, baseMat, holeMat, filmTopMat, filmBotMat];
  const board = new THREE.Group();
  for (const g of [filmGeo, coreGeo]) { const m = new THREE.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true; board.add(m); }
  board.scale.setScalar(0.01);
  board.position.y = H * 0.01 / 2 + 0.002;
  const holder = new THREE.Group(); holder.add(board); holder.rotation.y = 0.40;
  scene.add(holder);

  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.set(0, 0.02, 0);
  const auto = ui.auto !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.08, minPolarAngle: 0.98, maxPolarAngle: 1.3, rotateSpeed: 0.7, autoRotate: auto, autoRotateSpeed: 0.7 });
  let resumeT = 0, visible = true;

  let target = LIGHTS.day, spin = 0, raf = 0, last = 0, still = 0;
  const cur = { sun: new THREE.Vector3(...target.sun), sc: new THREE.Color(target.sc), si: target.si, hs: new THREE.Color(target.hs), hg: new THREE.Color(target.hg), hi: target.hi, env: target.env, sh: target.sh };
  const tSun = new THREE.Vector3(), tSc = new THREE.Color(), tHs = new THREE.Color(), tHg = new THREE.Color();

  function setColor(key) {
    const t = textures(key);
    sideMat.map = t.map; sideMat.bumpMap = bump; sideMat.needsUpdate = true;
    capMat.map = t.cap; capMat.needsUpdate = true;
    baseMat.color.set(COLORS[key].under); filmTopMat.color.set(COLORS[key].film); filmBotMat.color.set(COLORS[key].under);
    spin += 0.55; wake();
  }
  function setLight(key) { target = LIGHTS[key] || LIGHTS.day; wake(); }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(maxDpr, Math.sqrt(2.4e6 / (w * h))));   // 11.12: большой холст (прелоадер на весь экран) — не больше ~2,4 Мп, иначе кадры тяжёлые
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w >= 600 ? 24 : 27; cam.updateProjectionMatrix();
    wake();
  }

  // кадр рисуется, пока что-то движется; затем цикл засыпает до следующего действия
  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    const k = 1 - Math.pow(0.02, dt);
    tSun.fromArray(target.sun); tSc.set(target.sc); tHs.set(target.hs); tHg.set(target.hg);
    const lit = cur.sun.distanceToSquared(tSun) > 1e-4 || Math.abs(target.si - cur.si) > 1e-3 || Math.abs(target.env - cur.env) > 1e-3 || Math.abs(target.hi - cur.hi) > 1e-3 || Math.abs(target.sh - cur.sh) > 1e-3;
    cur.sun.lerp(tSun, k); cur.sc.lerp(tSc, k); cur.hs.lerp(tHs, k); cur.hg.lerp(tHg, k);
    cur.si += (target.si - cur.si) * k; cur.hi += (target.hi - cur.hi) * k; cur.env += (target.env - cur.env) * k; cur.sh += (target.sh - cur.sh) * k;
    sun.position.copy(cur.sun); sun.color.copy(cur.sc); sun.intensity = cur.si;
    hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi;
    scene.environmentIntensity = cur.env; ground.material.opacity = cur.sh;
    if (spin > 0.0005) { const s = spin * (1 - Math.pow(0.05, dt)); holder.rotation.y += s; spin -= s; }
    const moved = controls.update(dt);
    renderer.render(scene, cam);
    still = (lit || moved || spin > 0.0005) ? 0 : still + 1;
    raf = visible && (still < 3 || controls.autoRotate) ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
    if (!root.classList.contains('is-ready')) root.classList.add('is-ready');
  }
  // 11.12: видимость считаем по месту на экране, а не только по IntersectionObserver — в прелоадере он мог сказать «не видно», и доска замирала
  const onScreen = () => { const r = root.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
  function wake() { still = 0; if (!visible) visible = onScreen(); if (!raf && visible) raf = requestAnimationFrame(frame); }
  controls.addEventListener('change', wake);
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(resumeT); wake(); });
  controls.addEventListener('end', () => { if (auto) resumeT = setTimeout(() => { controls.autoRotate = true; wake(); }, 5000); });
  if (ui.watch !== false) new IntersectionObserver((es) => { visible = es[0].isIntersecting || onScreen(); if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } }, { threshold: 0 }).observe(root);

  setColor(ui.color || 'graphite');
  // 11.12: все 4 цвета готовим заранее, по одному с паузой — смена цвета без пересчёта текстуры (в видеокарту не грузим заранее: initTexture замораживал доску)
  Object.keys(COLORS).forEach((k, i) => setTimeout(() => textures(k), 120 * (i + 1)));
  setLight(ui.light || 'day');
  ui.onColor = setColor; ui.onLight = setLight;
  if (ui.debug) ui.debug({ cam, controls, holder, wake });   // для сверки ракурса со снимками
  const ro = new ResizeObserver(resize); ro.observe(root);
  resize();
  return { dispose() { visible = false; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(resumeT); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); } };
}

function profile(THREE, W, H) {
  // мм, центр сечения в нуле. Верхний край скруглён R3, нижний R1; нижняя губа паза на 1 мм короче верхней
  const hw = W / 2, hh = H / 2, rt = 3, rb = 1, lip = 1, sT = 2.2, sB = -4, sD = 6.5, sr = (sT - sB) / 2, sc = (sT + sB) / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + lip + rb, -hh); s.lineTo(hw - lip - rb, -hh); s.quadraticCurveTo(hw - lip, -hh, hw - lip, -hh + rb);
  s.lineTo(hw - lip, sB); s.lineTo(hw - sD + sr, sB); s.absarc(hw - sD + sr, sc, sr, -Math.PI / 2, Math.PI / 2, true); s.lineTo(hw, sT);
  s.lineTo(hw, hh - rt); s.absarc(hw - rt, hh - rt, rt, 0, Math.PI / 2, false);
  s.lineTo(-hw + rt, hh); s.absarc(-hw + rt, hh - rt, rt, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, sT); s.lineTo(-hw + sD - sr, sT); s.absarc(-hw + sD - sr, sc, sr, Math.PI / 2, -Math.PI / 2, true); s.lineTo(-hw + lip, sB);
  s.lineTo(-hw + lip, -hh + rb); s.quadraticCurveTo(-hw + lip, -hh, -hw + lip + rb, -hh);
  // 4 камеры 25 × 12 мм, рёбра 4,5 мм, углы R2,5
  const n = 4, cw = 25, rib = 4.5, ch = 12, rr = 2.5, x0 = -(n * cw + (n - 1) * rib) / 2, y = -ch / 2;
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
function tint(img, c) {
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d');
  g.fillStyle = c.base; g.fillRect(0, 0, cv.width, cv.height);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.7; g.drawImage(img, 0, 0);   // волокно мягче, как на снимке
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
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
  return cv;
}
