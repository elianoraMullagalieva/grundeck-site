// GRÜNDECK · v8 · 3D-образец доски С ГРАВИРОВКОЙ (16.12, новая копия board.js — сам board.js не тронут; включается ?board=grav).
// Гравировка — как на настоящей доске (фото клиента): надпись GRÜNDECK из логотипа вдоль длины, на наружной грани верхней губы, с обеих сторон.
// GRÜNDECK · версия 7 · 3D-образец доски. Облегчённая копия assets/board3d.js.
// 11.12: вернула медленный автоповорот, как в версии 5. Его останавливает рука, через 5 с он продолжается.
// Кадры идут, только пока доска на экране; без автоповорота цикл засыпает, когда всё замерло.
// 11.12 вечер: профиль и текстура сняты с фотосессии доски (Пепел, IMG_3782): 22 × 142 мм, 4 прямоугольные камеры,
// U-образный паз под кляммер с двух сторон, скруглённый верхний край, низ и паз — карамельный слой, торец — светлая крошка.
// Волокно — выпрямленный кусок верха с того же снимка (../v7/img/grain-photo.jpg, 142 × 190 мм, бесшовно по длине). Прежняя модель — board-v1.js (?board=old)
// 11.12 ночь: доска двусторонняя (видео «3Д ДОСКИ» от клиента): Пепел ↔ Орех — одна доска, Шоколад ↔ Графит — другая.
// Лицевая сторона — выбранный цвет, обратная — парный, тоже с текстурой. Граница цветов — посередине паза.
// base — тон под тиснением (подогнан рендером к верху доски на снимках фотосессии), film — срез плёнки, g — сила рисунка (по контрасту на снимках)
const COLORS = {
  walnut:    { base: '#8e796c', film: '#b09684', pair: 'ash',       g: 0.7 },
  chocolate: { base: '#745f5a', film: '#937a70', pair: 'graphite',  g: 1.6 },
  graphite:  { base: '#6a696e', film: '#857e82', pair: 'chocolate', g: 1.7 },
  ash:       { base: '#938e8e', film: '#c4bab2', pair: 'walnut',    g: 0.4 },
};
// ядро ДПК одно на все цвета: серовато-коричневое, с частичками древесной муки и следами пилы на срезе
const CORE = { core: '#857a6e', dark: '#5f554b', light: '#b3a796' };
const LIGHTS = {
  day:     { sun: [4.5, 7, 3],    sc: '#fff6ec', si: 1.8,  hs: '#ffffff', hg: '#d9d4cc', hi: 0.85, env: 0.95, sh: 0.13 },   // 11.12: мягче, как студийный свет фотосессии
  evening: { sun: [-6, 2.0, 2.5], sc: '#ffad66', si: 2.6,  hs: '#ffd6ad', hg: '#7d6b5a', hi: 0.25, env: 0.22, sh: 0.3 },
  shade:   { sun: [1, 8, -3],     sc: '#eef3f8', si: 0.45, hs: '#f3f6f9', hg: '#cdd1d3', hi: 1.15, env: 0.85, sh: 0.07 },
};

export async function initBoard(root, ui) {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const grain = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = new URL('../v7/img/grain-photo.jpg', import.meta.url).href; });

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
  if (ui.tumble) ground.visible = false;   // в прелоадере доска парит — без тени, которую резала рамка

  const W = 142, H = 22, L = 420;
  // 11.12 ночь: два слоя, как у настоящей доски — ядро ДПК с древесной крошкой и плёнка 0,7 мм по контуру (сверху цвет доски, снизу — орех)
  const FILM = 0.7, SPLIT = -0.5, lay = layers(THREE, W, H, FILM);
  const ext = (sh) => new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 10 });   // торец срезан ровно
  const filmGeo = split(THREE, ext(lay.film), (m, cx, cy) => m === 0 ? (cy > SPLIT ? 4 : 5) : (cy > SPLIT ? 1 : 2));
  const coreGeo = split(THREE, ext(lay.core), (m) => m === 0 ? 0 : 3);
  filmGeo.translate(0, 0, -L / 2); coreGeo.translate(0, 0, -L / 2);

  const TILE = (grain.height / grain.width) * W, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const bump = new THREE.Texture(grain);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(1 / W, 1 / TILE); bump.offset.set(0.5, 0); bump.anisotropy = aniso; bump.needsUpdate = true;
  const cache = {};
  function textures(key) {
    if (cache[key]) return cache[key];
    const c = COLORS[key];
    const map = new THREE.CanvasTexture(tint(grain, c, c.g));
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(1 / W, 1 / TILE); map.offset.set(0.5, 0); map.anisotropy = aniso;
    const cap = cache.core || (cache.core = new THREE.CanvasTexture(speckle(CORE)));
    cap.colorSpace = THREE.SRGBColorSpace; cap.wrapS = cap.wrapT = THREE.RepeatWrapping; cap.repeat.set(1 / 30, 1 / 30);
    return (cache[key] = { map, cap });
  }
  const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, bumpScale: 0.8 });
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0 });
  const baseMat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, bumpScale: 0.8 });   // обратная сторона — парный цвет, тоже с рисунком
  const holeMat = new THREE.MeshStandardMaterial({ color: '#2a1d18', roughness: 1, metalness: 0 });     // внутри камер темно
  const filmTopMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });   // срез плёнки сверху
  const filmBotMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });   // срез плёнки снизу
  const mats = [capMat, sideMat, baseMat, holeMat, filmTopMat, filmBotMat];
  const board = new THREE.Group();
  for (const g of [filmGeo, coreGeo]) { const m = new THREE.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true; board.add(m); }
  // 16.12: гравировка. Слово логотипа (без носорога) — тонкая наклейка на грани 2,8…8 мм над пазом: буквы 4,2 мм, темнее плёнки и чуть утоплены (bump)
  try {
    const logo = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = new URL('../assets/logo.png', import.meta.url).href; });
    const eg = engrave(logo), tex = new THREE.CanvasTexture(eg.map), bmp = new THREE.CanvasTexture(eg.bump);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = bmp.anisotropy = aniso;
    const gMat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bmp, bumpScale: 1.6, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const GH = 4.2 * eg.h / eg.cap, GL = GH * eg.w / eg.h, gy = (2.8 + (H / 2 - 3)) / 2;   // высота наклейки с полями, чтобы сами буквы были 4,2 мм
    for (const sg of [1, -1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(GL, GH), gMat);
      m.position.set(sg * (W / 2 + 0.04), gy, sg * 70); m.rotation.y = sg * Math.PI / 2; m.renderOrder = 2;
      board.add(m);
    }
  } catch (e) { /* без гравировки, если логотип не загрузился */ }
  board.scale.setScalar(0.01);
  // 11.12 ночь: roll — поворот вокруг длинной оси доски. В прелоадере (ui.tumble) доска поднята над тенью и переворачивается целиком — видно обе лицевые стороны
  const tumble = !!ui.tumble, LIFT = tumble ? 0.95 : H * 0.01 / 2 + 0.002;
  const roll = new THREE.Group(); roll.add(board);
  const holder = new THREE.Group(); holder.add(roll); holder.rotation.y = 0.40;
  if (tumble) holder.position.y = LIFT; else roll.position.y = LIFT;   // в прелоадере центр вращения — центр доски: крутится на месте, никуда не уезжает
  scene.add(holder);

  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.set(0, tumble ? LIFT : 0.02, 0);
  if (tumble) cam.position.y += LIFT;
  const auto = ui.auto !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.08, minPolarAngle: 0.08, maxPolarAngle: Math.PI - 0.1,   /* 11.12: и в блоке доску можно перевернуть почти вверх ногами — снизу тень-плоскость не видна */ rotateSpeed: 0.7, autoRotate: auto, autoRotateSpeed: 0.7 });
  let resumeT = 0, visible = true, D0 = 0, M0 = 1; const pv = new THREE.Vector3();
  // 11.12 ночь: прелоадер — свободное вращение в любую сторону (как шар-трекбол): тянешь — доска крутится вокруг осей экрана, с инерцией;
  // отпустил — через 1,5 с снова сама медленно переворачивается. OrbitControls тут не крутит: у него «полюса» и доска упиралась
  const vel = new THREE.Vector2(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), axX = new THREE.Vector3(), axY = new THREE.Vector3(), LONG = new THREE.Vector3(0, 0, 1);
  let drag = null, idleT = 0;
  if (tumble) {
    controls.enableRotate = false; controls.autoRotate = false;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; el.setPointerCapture(e.pointerId); vel.set(0, 0); wake(); });
    el.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const k = 4.2 / Math.max(320, Math.min(root.clientWidth, root.clientHeight)); vel.set((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY; turn(vel.x, vel.y); wake(); });
    const end = () => { drag = null; idleT = 0; wake(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function turn(dx, dy) {
    axY.set(0, 1, 0).applyQuaternion(cam.quaternion); axX.set(1, 0, 0).applyQuaternion(cam.quaternion);
    qa.setFromAxisAngle(axY, dx); qb.setFromAxisAngle(axX, dy); holder.quaternion.premultiply(qa).premultiply(qb);
  }

  let target = LIGHTS.day, spin = 0, raf = 0, last = 0, still = 0;
  const cur = { sun: new THREE.Vector3(...target.sun), sc: new THREE.Color(target.sc), si: target.si, hs: new THREE.Color(target.hs), hg: new THREE.Color(target.hg), hi: target.hi, env: target.env, sh: target.sh };
  const tSun = new THREE.Vector3(), tSc = new THREE.Color(), tHs = new THREE.Color(), tHg = new THREE.Color();

  function setColor(key) {
    const t = textures(key);
    sideMat.map = t.map; sideMat.bumpMap = bump; sideMat.needsUpdate = true;
    capMat.map = t.cap; capMat.needsUpdate = true;
    const pk = COLORS[key].pair, tp = textures(pk);
    baseMat.map = tp.map; baseMat.bumpMap = bump; baseMat.needsUpdate = true;
    filmTopMat.color.set(COLORS[key].film); filmBotMat.color.set(COLORS[pk].film);
    spin += 0.55; wake();
  }
  function setLight(key) { target = LIGHTS[key] || LIGHTS.day; wake(); }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(maxDpr, Math.sqrt((tumble ? 1.6e6 : 2.4e6) / (w * h))));   // прелоадер на весь экран — холст полегче, чтобы не лагало   // 11.12: большой холст (прелоадер на весь экран) — не больше ~2,4 Мп, иначе кадры тяжёлые
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w >= 600 ? 24 : 27; cam.updateProjectionMatrix();
    if (tumble) {   // доска целиком в кадре при любом повороте: сфера вокруг неё вписана в меньший угол обзора с запасом под логотип и цифры
      const R = Math.hypot(L / 2, W / 2, H / 2) * 0.01, vf = cam.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * cam.aspect);
      const d = R / Math.sin(Math.min(vf, hf)) * (w >= 600 ? 1.0 : 1.12);
      cam.position.sub(controls.target).setLength(d).add(controls.target);
    }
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
    if (tumble && !drag) {
      if (vel.lengthSq() > 1e-8) { turn(vel.x, vel.y); vel.multiplyScalar(Math.pow(0.04, dt)); }   // инерция после броска
      idleT += dt;
      if (auto && idleT > 1.5) { const a = Math.min(1, (idleT - 1.5) / 2); roll.rotation.z += dt * 0.42 * a; qa.setFromAxisAngle(axY.set(0, 1, 0), dt * 0.12 * a); holder.quaternion.premultiply(qa); }   // сама: переворот вокруг длинной оси + лёгкий разворот
    }
    if (spin > 0.0005) {   // доворот при смене цвета
      const s = spin * (1 - Math.pow(0.05, dt)); spin -= s;
      // 11.12: в прелоадере доска повёрнута как угодно — крутим кватернионом вокруг вертикали экрана (через углы Эйлера она дёргалась); пока её держат — не крутим вовсе
      if (tumble) { if (!drag) { qa.setFromAxisAngle(axY.set(0, 1, 0), s); holder.quaternion.premultiply(qa); } else spin = 0; }
      else holder.rotation.y += s;
    }
    const moved = controls.update(dt);
    if (!tumble) {   // 11.12: размер доски на экране почти постоянный при любом повороте — камера отъезжает ровно настолько, чтобы доска не вылезла за свою зону, и не ближе исходного
      cam.updateMatrixWorld(); holder.updateMatrixWorld();
      let ex = 0, ey = 0;
      for (let i = 0; i < 8; i++) {
        pv.set(i & 1 ? W / 2 : -W / 2, i & 2 ? H / 2 : -H / 2, i & 4 ? L / 2 : -L / 2).applyMatrix4(board.matrixWorld).project(cam);
        ex = Math.max(ex, Math.abs(pv.x)); ey = Math.max(ey, Math.abs(pv.y));
      }
      const m = Math.max(ex / 0.62, ey / 0.46), d = cam.position.distanceTo(controls.target);
      if (!D0) { D0 = d; M0 = Math.max(m, 1e-3); }
      const want = Math.min(D0 * 1.6, Math.max(D0, d * m / M0));
      if (Math.abs(want - d) > 1e-4) cam.position.sub(controls.target).setLength(d + (want - d) * (1 - Math.pow(0.01, dt))).add(controls.target);
    }
    renderer.render(scene, cam);
    still = (lit || moved || spin > 0.0005) ? 0 : still + 1;
    raf = visible && (still < 3 || controls.autoRotate || tumble) ? requestAnimationFrame(frame) : 0;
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

// 16.12: гравировка из логотипа. В logo.png слово GRÜNDECK — x 520…1824, буквы с точками y 132…396 (замерено по прозрачности).
// 16.12 вечер: как на фото доски — тиснение тон в тон: внутри буквы цвет доски и её рисунок, по контуру светлый срез плёнки,
// с одной стороны — тонкая тень от бортика; контур неровный, как от пресса по живой плёнке. Без серой заливки (выглядела наклейкой)
function engrave(img) {
  const sx = 512, sy = 120, sw = 1320, sh = 290, k = 0.75, w = Math.round(sw * k), h = Math.round(sh * k);
  const cv = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const mask = cv(), mg = mask.getContext('2d'); mg.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const paint = (col) => { const c = cv(), x = c.getContext('2d'); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); return c; };
  // контур снаружи буквы: маска, размноженная по кругу радиуса r, минус сама буква
  const ring = (src, r, dx = 0, dy = 0) => { const c = cv(), x = c.getContext('2d'); for (let a = 0; a < 16; a++) x.drawImage(src, dx + Math.cos(a * Math.PI / 8) * r, dy + Math.sin(a * Math.PI / 8) * r); x.globalCompositeOperation = 'destination-out'; x.drawImage(mask, 0, 0); return c; };
  const cream = paint('#ffe9d2'), brown = paint('#3b2416');
  const map = cv(), g = map.getContext('2d');
  g.globalAlpha = 0.07; g.drawImage(brown, 0, 0);                     // дно чуть темнее — едва заметно
  g.globalAlpha = 0.78; g.drawImage(ring(cream, 4), 0, 0);            // светлый срез по контуру
  g.globalAlpha = 0.4; g.drawImage(ring(brown, 3, 0, -3), 0, 0);     // тень от верхнего бортика
  // неровный прожим: альфа гуляет пятнами 0,55…1
  const nz = cv(), nx = nz.getContext('2d'); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  nx.fillStyle = '#000'; nx.fillRect(0, 0, w, h);
  nx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i++) { nx.globalAlpha = rnd() * 0.45; nx.beginPath(); nx.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, 7); nx.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(nz, 0, 0);
  const bump = cv(), b = bump.getContext('2d'); b.fillStyle = '#fff'; b.fillRect(0, 0, w, h); b.filter = 'blur(2px)'; b.globalAlpha = 0.8; b.drawImage(paint('#000'), 0, 0);
  return { map, bump, w, h, cap: (396 - 132) * k };
}
