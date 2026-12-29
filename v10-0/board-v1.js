// GRÜNDECK · версия 7 · 3D-образец доски. Облегчённая копия assets/board3d.js.
// 11.12: вернула медленный автоповорот, как в версии 5. Его останавливает рука, через 5 с он продолжается.
// Кадры идут, только пока доска на экране; без автоповорота цикл засыпает, когда всё замерло.
// Профиль по паспорту: 22 × 142 мм, 7 камер, пазы под кляммер. Тиснение — фото настоящей доски (assets/3d/grain.jpg).
const COLORS = {
  walnut:    { base: '#8d745d', dark: '#6c5541', light: '#a48a73', core: '#5e4a3a' },
  chocolate: { base: '#6d5b4d', dark: '#4f4136', light: '#82705f', core: '#4a3d33' },
  graphite:  { base: '#6e6d69', dark: '#52514d', light: '#86857f', core: '#4b4a47' },
  ash:       { base: '#a29990', dark: '#857c72', light: '#b9b0a6', core: '#7d756c' },
};
const LIGHTS = {
  day:     { sun: [4.5, 7, 3],    sc: '#fff3e2', si: 2.7,  hs: '#ffffff', hg: '#d6d0c7', hi: 0.6,  env: 0.55, sh: 0.2 },
  evening: { sun: [-6, 2.0, 2.5], sc: '#ffad66', si: 2.6,  hs: '#ffd6ad', hg: '#7d6b5a', hi: 0.25, env: 0.22, sh: 0.3 },
  shade:   { sun: [1, 8, -3],     sc: '#eef3f8', si: 0.45, hs: '#f3f6f9', hg: '#cdd1d3', hi: 1.15, env: 0.85, sh: 0.07 },
};

export async function initBoard(root, ui) {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const grain = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = new URL('../assets/3d/grain.jpg', import.meta.url).href; });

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
  const geo = new THREE.ExtrudeGeometry(profile(THREE, W, H), { depth: L, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.7, bevelSegments: 3, curveSegments: 8 });
  geo.translate(0, 0, -L / 2);
  geo.computeVertexNormals();

  const TILE = (grain.height / grain.width) * W, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const bump = new THREE.Texture(grain);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(1 / W, 1 / TILE); bump.anisotropy = aniso; bump.needsUpdate = true;
  const cache = {};
  function textures(key) {
    if (cache[key]) return cache[key];
    const c = COLORS[key];
    const map = new THREE.CanvasTexture(tint(grain, c));
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(1 / W, 1 / TILE); map.anisotropy = aniso;
    const cap = new THREE.CanvasTexture(speckle(c));
    cap.colorSpace = THREE.SRGBColorSpace; cap.wrapS = cap.wrapT = THREE.RepeatWrapping; cap.repeat.set(1 / 40, 1 / 40);
    return (cache[key] = { map, cap });
  }
  const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, bumpScale: 2.2 });
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0 });
  const board = new THREE.Mesh(geo, [capMat, sideMat]);
  board.castShadow = true; board.receiveShadow = true;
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
  const ro = new ResizeObserver(resize); ro.observe(root);
  resize();
  return { dispose() { visible = false; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(resumeT); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); } };
}

function profile(THREE, W, H) {
  const hw = W / 2, hh = H / 2, r = 1.6, gd = 5.5, gh = 3.2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, -gh); s.lineTo(hw - gd, -gh); s.lineTo(hw - gd, gh); s.lineTo(hw, gh);
  s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, gh); s.lineTo(-hw + gd, gh); s.lineTo(-hw + gd, -gh); s.lineTo(-hw, -gh);
  s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const n = 7, wall = 3.2, inner = W - 2 * (gd + 4), cw = (inner - (n - 1) * wall) / n, ch = H - 2 * 4.2, x0 = -inner / 2, rr = 2.2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (cw + wall), y = -ch / 2, p = new THREE.Path();
    p.moveTo(x + rr, y); p.lineTo(x + cw - rr, y); p.quadraticCurveTo(x + cw, y, x + cw, y + rr);
    p.lineTo(x + cw, y + ch - rr); p.quadraticCurveTo(x + cw, y + ch, x + cw - rr, y + ch);
    p.lineTo(x + rr, y + ch); p.quadraticCurveTo(x, y + ch, x, y + ch - rr);
    p.lineTo(x, y + rr); p.quadraticCurveTo(x, y, x + rr, y);
    s.holes.push(p);
  }
  return s;
}


// Цвет доски: заливка тоном + настоящее тиснение поверх (overlay)
function tint(img, c) {
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d');
  g.fillStyle = c.base; g.fillRect(0, 0, cv.width, cv.height);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.9; g.drawImage(img, 0, 0);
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
  for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.25 + r() * 0.35; g.fillStyle = r() > 0.5 ? c.dark : c.light; g.fillRect(r() * n, r() * n, 0.8 + r() * 2.2, 0.8 + r() * 1.4); }
  return cv;
}
