// GRÜNDECK · 3D-образец доски (блок «Образцы»).
// Профиль по паспорту: 22 × 142 мм, пустотелое ядро (7 камер), боковые пазы под кляммер, кусок 500 мм.
// Текстура — процедурное тиснение «под дерево» в тоне реальных образцов (assets/cat/sw-*.jpg, средние цвета сняты 08.12).
// three.js грузится только когда блок подъезжает к экрану. Без WebGL — остаётся фото-заглушка.
const COLORS = {
  walnut:    { n: 'Орех',    base: '#8d745d', dark: '#6c5541', light: '#a48a73', core: '#5e4a3a' },
  chocolate: { n: 'Шоколад', base: '#6d5b4d', dark: '#4f4136', light: '#82705f', core: '#4a3d33' },
  graphite:  { n: 'Графит',  base: '#6e6d69', dark: '#52514d', light: '#86857f', core: '#4b4a47' },
  ash:       { n: 'Пепел',   base: '#a29990', dark: '#857c72', light: '#b9b0a6', core: '#7d756c' },
};
const LIGHTS = {
  day:     { sun: [4.5, 7, 3],   sc: '#fff3e2', si: 2.7, hs: '#ffffff', hg: '#d6d0c7', hi: 0.6,  env: 0.55, sh: 0.2 },
  evening: { sun: [-6, 2.0, 2.5], sc: '#ffad66', si: 2.6, hs: '#ffd6ad', hg: '#7d6b5a', hi: 0.25, env: 0.22, sh: 0.3 },
  shade:   { sun: [1, 8, -3],    sc: '#eef3f8', si: 0.45, hs: '#f3f6f9', hg: '#cdd1d3', hi: 1.15, env: 0.85, sh: 0.07 },
};

export function initBoard3D(root, ui) {
  let started = false;
  const io = new IntersectionObserver((es) => {
    if (!started && es[0].isIntersecting) { started = true; boot(root, ui).catch(fail); }
  }, { rootMargin: '400px 0px' });
  io.observe(root);
  function fail(e) { console.warn('3D недоступно:', e); root.classList.add('is-fallback'); }
}

async function boot(root, ui) {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  // Настоящее тиснение GRÜNDECK: снято с фото доски (assets/blocks/d4-board.jpg), волокна повёрнуты вдоль, тон выровнен, шов по длине сведён
  const grain = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = new URL('./3d/grain.jpg', import.meta.url).href; });

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));   // 09.12: 2 → 1.5 — холст во весь экран, на ретине тормозил
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  cam.position.set(5.6, 4.2, 6.6);

  // ── Свет
  const hemi = new THREE.HemisphereLight('#ffffff', '#d6d0c7', 0.6);
  const sun = new THREE.DirectionalLight('#fff3e2', 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
  scene.add(hemi, sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  // ── Профиль доски, мм
  const W = 142, H = 22, L = 420;
  const shape = profile(THREE, W, H);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.7, bevelSegments: 3, curveSegments: 8 });
  geo.translate(0, 0, -L / 2);
  geo.computeVertexNormals();

  const texCache = {};
  const TILE = (grain.height / grain.width) * W;   // длина одного повтора тиснения, мм
  const bump = new THREE.Texture(grain);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(1 / W, 1 / TILE);
  bump.anisotropy = renderer.capabilities.getMaxAnisotropy();
  bump.needsUpdate = true;
  function textures(key) {
    if (texCache[key]) return texCache[key];
    const c = COLORS[key];
    const map = new THREE.CanvasTexture(tint(grain, c));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1 / W, 1 / TILE);
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const cap = new THREE.CanvasTexture(speckle(c));
    cap.colorSpace = THREE.SRGBColorSpace;
    cap.wrapS = cap.wrapT = THREE.RepeatWrapping;
    cap.repeat.set(1 / 40, 1 / 40);
    return (texCache[key] = { map, cap });
  }
  const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, bumpScale: 2.2 });
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0 });
  const board = new THREE.Mesh(geo, [capMat, sideMat]);
  board.castShadow = true; board.receiveShadow = true;
  board.scale.setScalar(0.01);
  const holder = new THREE.Group();
  holder.add(board);
  board.position.y = H * 0.01 / 2 + 0.002;
  holder.rotation.y = 0.62;
  scene.add(holder);

  // ── Управление: тянуть мышкой / пальцем, без зума и сдвига
  // 10.12 ночь: амплитуда ограничена — сверху доску не перевернуть «стоймя», чтобы она не наезжала на заголовок и свотчи (было 0.35–1.38)
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.set(0, 0.1, 0);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.06, autoRotate: true, autoRotateSpeed: 0.7, minPolarAngle: 0.98, maxPolarAngle: 1.3, rotateSpeed: 0.7 });
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse) { renderer.domElement.style.touchAction = root.hasAttribute('data-center') ? 'none' : 'pan-y'; }   // 10.12: в прелоадере экран целиком — доску крутят без прокрутки
  let resumeT;
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(resumeT); root.classList.add('is-touched'); });
  controls.addEventListener('end', () => { resumeT = setTimeout(() => { controls.autoRotate = true; }, 5000); });

  // ── Цвет и свет
  let target = LIGHTS.day;
  const cur = { sun: new THREE.Vector3(...target.sun), sc: new THREE.Color(target.sc), si: target.si, hs: new THREE.Color(target.hs), hg: new THREE.Color(target.hg), hi: target.hi, env: target.env, sh: target.sh };
  let spin = 0;
  // 09.12 поздно: прокрутка, пока блок закреплён, докручивает доску (событие шлёт main.js)
  root.addEventListener('board3d:spin', (e) => { spin += e.detail; if (typeof kick === 'function') kick(); });
  function setColor(key) {
    const t = textures(key);
    sideMat.map = t.map; sideMat.bumpMap = bump; sideMat.needsUpdate = true;
    capMat.map = t.cap; capMat.color.set('#ffffff'); capMat.needsUpdate = true;
    spin += 0.55;
  }
  function setLight(key) { target = LIGHTS[key] || LIGHTS.day; }
  setColor(ui.color || 'graphite');
  setLight(ui.light || 'day');
  ui.onColor = setColor; ui.onLight = setLight;

  // ── Размер и кадр: на ПК доска смещена вправо-вниз от заголовка
  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const wide = w >= 900;
    const center = root.hasAttribute('data-center') || document.body.classList.contains('s3d-v2');   // 10.12: прелоадер v3 — доска по центру
    cam.fov = wide ? (center ? 29 : 25.5) : (center ? 28 : 30);   // 09.12: доска компактнее (было 26/22, 27/29)
    if (root.dataset.fov) cam.fov = +root.dataset.fov * (wide ? 1 : 1.7);   // 10.12: прелоадер v3 — доска крупнее
    if (wide) cam.setViewOffset(w, h, center ? 0 : -w * 0.17, center ? h * 0.03 : -h * 0.02, w, h); else cam.setViewOffset(w, h, 0, h * (center ? 0.03 : 0.02), w, h);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(() => { resize(); if (typeof kick === 'function') kick(); }).observe(root);
  resize();

  // ── Цикл: рисуем только когда блок на экране
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(root);
  let raf = 0, last = performance.now(), still = 0;
  const tSun = new THREE.Vector3(), tSc = new THREE.Color(), tHs = new THREE.Color(), tHg = new THREE.Color();
  // 09.12: рисуем только когда что-то движется (свет, вращение, перетаскивание); в покое кадр не перерисовывается
  controls.addEventListener('change', () => { still = 0; });
  var kick = () => { still = 0; };
  function loop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const k = 1 - Math.pow(0.02, dt);
      tSun.set(target.sun[0], target.sun[1], target.sun[2]); tSc.set(target.sc); tHs.set(target.hs); tHg.set(target.hg);
      const moving = cur.sun.distanceToSquared(tSun) > 1e-4 || Math.abs(target.si - cur.si) > 1e-3 || Math.abs(target.env - cur.env) > 1e-3 || Math.abs(target.sh - cur.sh) > 1e-3 || Math.abs(target.hi - cur.hi) > 1e-3;
      cur.sun.lerp(tSun, k);
      cur.sc.lerp(tSc, k); cur.hs.lerp(tHs, k); cur.hg.lerp(tHg, k);
      cur.si += (target.si - cur.si) * k; cur.hi += (target.hi - cur.hi) * k; cur.env += (target.env - cur.env) * k; cur.sh += (target.sh - cur.sh) * k;
      sun.position.copy(cur.sun); sun.color.copy(cur.sc); sun.intensity = cur.si;
      hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi;
      scene.environmentIntensity = cur.env; ground.material.opacity = cur.sh;
      if (spin > 0.0005) { const s = spin * (1 - Math.pow(0.05, dt)); holder.rotation.y += s; spin -= s; }
      const ctl = controls.update();
      if (moving || ctl || spin > 0.0005) still = 0; else still++;
      if (still < 4 || still % 30 === 0) renderer.render(scene, cam);   // раз в полсекунды — на случай догрузки текстур
      if (visible) raf = requestAnimationFrame(frame);
    });
  }
  loop();
  root.classList.add('is-ready');
}

// Сечение: скруглённый прямоугольник, пазы под кляммер по бокам, 7 камер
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

// АРХИВ: процедурное тиснение «под дерево» (до 08.12 ночь): волокна вдоль доски, вытянутые «арки», мелкое зерно
function wood(c, seed) {
  const cw = 512, chh = 2048, cv = document.createElement('canvas');
  cv.width = cw; cv.height = chh;
  const g = cv.getContext('2d');
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = c.base; g.fillRect(0, 0, cw, chh);
  for (let i = 0; i < 36; i++) { g.globalAlpha = 0.06 + r() * 0.1; g.fillStyle = r() > 0.5 ? c.dark : c.light; g.fillRect(r() * cw, 0, 8 + r() * 56, chh); }
  g.lineCap = 'round';
  for (let i = 0; i < 300; i++) {
    const x0 = r() * (cw + 40) - 20, amp = 1.5 + r() * 9, f = ((0.6 + r() * 2.4) / chh) * Math.PI * 2, ph = r() * 6.28;
    g.beginPath();
    for (let y = 0; y <= chh; y += 16) { const x = x0 + amp * Math.sin(y * f + ph) + (r() - 0.5); if (y) g.lineTo(x, y); else g.moveTo(x, y); }
    g.strokeStyle = r() > 0.38 ? c.dark : c.light; g.globalAlpha = 0.1 + r() * 0.26; g.lineWidth = 0.6 + r() * 1.7; g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const cx = r() * cw, cy = r() * chh, w = 6 + r() * 26, h = 140 + r() * 380;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(cx, cy, w + k * 5, h + k * 30, 0, 0, Math.PI * 2); g.strokeStyle = c.dark; g.globalAlpha = 0.16 - k * 0.018; g.lineWidth = 1.1; g.stroke(); }
  }
  g.globalAlpha = 1;
  const id = g.getImageData(0, 0, cw, chh), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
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
