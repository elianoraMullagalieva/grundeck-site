// GRÜNDECK · идеи 28.12 · две 3D-сцены из настоящего профиля доски (22 × 142 мм, двусторонняя)
//  sborka — терраса собирается по скроллу (каталог) · gap — «не хватает одной доски» (404)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { profile, split, layers, tint, speckle } from './profil.js';
import grainUrl from '../../v7/img/grain-photo.jpg';

const COLORS = {
  walnut: { base: '#927460', film: '#b09684', pair: 'ash', g: .8 }, chocolate: { base: '#745f5a', film: '#937a70', pair: 'graphite', g: 1.6 },
  graphite: { base: '#6a696e', film: '#857e82', pair: 'chocolate', g: 1.7 }, ash: { base: '#a39d99', film: '#c4bab2', pair: 'walnut', g: .5 },
};
const CORE = { core: '#857a6e', dark: '#5f554b', light: '#b3a796' };
const W = 142, H = 22, GAP = 5, PITCH = W + GAP, S = .01;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = (t) => 1 - Math.pow(1 - t, 3), io = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

let grainP; const loadGrain = () => grainP || (grainP = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = grainUrl; }));

async function stage(root, { fov = 24, shadow = 6 } = {}) {
  const grain = await loadGrain();
  const weak = matchMedia('(pointer: coarse)').matches;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(r.domElement);
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; pm.dispose();
  const cam = new THREE.PerspectiveCamera(fov, 1, .1, 100);
  const hemi = new THREE.HemisphereLight('#fff', '#d9d4cc', .55), sun = new THREE.DirectionalLight('#fff6ec', 1.75);
  sun.position.set(-5, 9, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(weak ? 1024 : 2048, weak ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .5, far: 30 }); scene.add(hemi, sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const TILE = grain.height / grain.width * W, an = Math.min(8, r.capabilities.getMaxAnisotropy()), cache = {};
  const wrap = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / W, 1 / TILE); t.offset.set(.5, 0); t.anisotropy = an; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const bump = wrap(new THREE.Texture(grain)), map = (k) => cache[k] || (cache[k] = wrap(new THREE.CanvasTexture(tint(grain, COLORS[k], COLORS[k].g)), true));
  const cap = new THREE.CanvasTexture(speckle(CORE)); cap.colorSpace = THREE.SRGBColorSpace; cap.wrapS = cap.wrapT = THREE.RepeatWrapping; cap.repeat.set(1 / 30, 1 / 30);
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: .82, metalness: 0, ...o });
  const face = () => M({ bumpMap: bump, bumpScale: .8, map: map('graphite') });
  const capM = M({ map: cap, roughness: .93 }), holeM = M({ color: '#2a1d18', roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: .32, metalness: .9 }), lagM = M({ color: '#3b3c3f', roughness: .6, metalness: .35 });
  const st = { r, scene, cam, sun, map, M, face, capM, holeM, metal, lagM, root, onframe: null, onsize: null };
  // доска: две лицевые стороны (верх/низ) — отдельные материалы, как в жизни
  st.boardGeo = (L) => { const lay = layers(THREE, W, H, .7), ex = (s) => new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 10 }); const f = split(THREE, ex(lay.film), (m, x, y) => m === 0 ? (y > -.5 ? 4 : 5) : (y > -.5 ? 1 : 2)), c = split(THREE, ex(lay.core), (m) => m === 0 ? 0 : 3); f.translate(0, 0, -L / 2); c.translate(0, 0, -L / 2); return [f, c]; };
  // завершающая: слева паз, справа скруглённый край R11, круглые камеры — как на снимке фотосессии
  st.finishGeo = (L) => { const hw = W / 2, hh = H / 2, s = new THREE.Shape(); s.moveTo(-hw + 3.5, -hh); s.lineTo(hw - hh, -hh); s.absarc(hw - hh, 0, hh, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-hw + 3, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - 3); s.lineTo(-hw, 2.8); s.lineTo(-hw + 7, 2.8); s.lineTo(-hw + 7, -3.8); s.lineTo(-hw + 1, -3.8); s.lineTo(-hw + 1, -hh + 2.5); s.quadraticCurveTo(-hw + 1, -hh, -hw + 3.5, -hh);
    for (let i = 0; i < 7; i++) { const p = new THREE.Path(); p.absarc(-46 + i * 16.5, 0, 5.4, 0, Math.PI * 2, true); s.holes.push(p); }
    const g = split(THREE, new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 14 }), (m, x, y) => m === 0 ? 0 : (Math.abs(y) < 5.6 && x > -52 && x < 60 ? 3 : 1)); g.translate(0, 0, -L / 2); return [g]; };
  st.mesh = (geos, mats) => { const g = new THREE.Group(); geos.forEach((x) => { const m = new THREE.Mesh(x, mats); m.castShadow = m.receiveShadow = true; g.add(m); }); return g; };
  st.box = (w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = true; return b; };
  // рядовой кляймер: полка на лаге, стойка в зазоре и два крыла, которые заходят в пазы соседних досок
  st.clip = (start) => { const g = new THREE.Group(), z = 26, add = (w, h, x, y) => { const b = st.box(w, h, z, st.metal); b.position.set(x, y, 0); g.add(b); }; if (start) { add(24, 1.6, 3, .8); add(1.6, 11, 0, 5.5); add(9, 1.4, 4, 10.6); } else { add(17, 1.6, 0, .8); add(1.6, 11, -1.6, 5.5); add(1.6, 11, 1.6, 5.5); add(17, 1.4, 0, 10.6); } const sc = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.6, 16), st.holeM); sc.position.set(start ? 11 : 0, 11.8, 0); if (!start) g.add(sc); return g; };
  let raf = 0, vis = false, last = 0;
  const loop = (now) => { const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const busy = st.onframe && st.onframe(dt, now); r.render(scene, cam); raf = vis && busy !== false ? requestAnimationFrame(loop) : 0; };
  st.wake = () => { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const size = () => { const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)))); r.setSize(w, h, false); cam.aspect = w / h; if (st.onsize) st.onsize(w, h); cam.updateProjectionMatrix(); st.wake(); };
  st.start = () => { new ResizeObserver(size).observe(root); new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) st.wake(); }).observe(root); size(); };
  return st;
}

// ── каталог: терраса собирается по скроллу ──
export async function sborka(root, ui) {
  const st = await stage(root, { shadow: 7 }), { scene, cam } = st, L = 760, N = 4, world = new THREE.Group(); world.scale.setScalar(S); scene.add(world);
  const A = st.face(), B = st.face(), fa = st.M({}), fb = st.M({}), F = st.face(), mats = [st.capM, A, B, st.holeM, fa, fb], fmats = [st.capM, F, F, st.holeM, fa, fb];
  const LAG = 34, zs = [-300, 0, 300], x0 = -PITCH * N / 2, ytop = LAG + H / 2, parts = [];
  zs.forEach((z) => { const l = st.box(PITCH * (N + 1) + 26, LAG, 44, st.lagM); l.position.set(x0 + PITCH * (N + 1) / 2 - PITCH / 2, LAG / 2, z); world.add(l); });
  const put = (o, x, y, t0, t1, from) => { world.add(o); parts.push({ o, x, y, t0, t1, from }); return o; };
  // порядок настоящей укладки: стартовый кляймер → доска → рядовой → доска … → завершающая
  zs.forEach((z, i) => { const c = st.clip(true); c.position.z = z; put(c, x0 - W / 2 - 1, LAG, .02 + i * .03, .14 + i * .03, 260); });
  const bg = st.boardGeo(L), T0 = .2, DT = .145, boards = [];
  for (let i = 0; i < N; i++) {
    boards.push(put(st.mesh(bg, mats), x0 + i * PITCH, ytop, T0 + i * DT, T0 + i * DT + .13, 420));
    zs.forEach((z, k) => { const c = st.clip(false); c.position.z = z; put(c, x0 + i * PITCH + W / 2 + GAP / 2, LAG, T0 + i * DT + .1 + k * .012, T0 + i * DT + .165 + k * .012, 240); });
  }
  const fin = put(st.mesh(st.finishGeo(L), fmats), x0 + N * PITCH, ytop, .82, .97, 380);
  let p = still ? 1 : 0, want = p, flip = 1, color = 'graphite', up = 1, dir = 0;
  const paint = (m, k, f) => { m.map = st.map(k); f.color.set(COLORS[k].film); m.needsUpdate = true; };
  paint(A, color, fa); paint(B, COLORS[color].pair, fb); F.map = st.map(color);
  const mouse = { x: 0, y: 0, cx: 0, cy: 0 };
  root.parentElement.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = root.getBoundingClientRect(); mouse.x = (e.clientX - b.left) / b.width - .5; mouse.y = (e.clientY - b.top) / b.height - .5; st.wake(); });
  let base = 9.5, shift = 0, lift = 0;
  st.onsize = (w, h) => { const tall = innerWidth < 900; base = tall ? 21 / Math.max(.6, Math.min(1, w / h)) : 26.6 * Math.max(1, 1.6 / (w / h)); shift = tall ? 0 : w * .2; cam.setViewOffset(w, h, -shift, 0, w, h); };
  st.onframe = (dt) => {
    p += (want - p) * (still ? 1 : 1 - Math.pow(.0015, dt)); flip = Math.min(1, flip + dt / 1.25);
    mouse.cx += (mouse.x - mouse.cx) * .06; mouse.cy += (mouse.y - mouse.cy) * .06;
    for (const q of parts) { const t = clamp((p - q.t0) / (q.t1 - q.t0)), e = out(t); q.o.visible = t > 0; q.o.position.x = q.x + (1 - e) * 40; q.o.position.y = q.y + (1 - e) * q.from; q.o.rotation.z = (1 - e) * -.16; }
    // смена стороны: доски переворачиваются волной вокруг длинной оси — вторая сторона другого цвета
    boards.forEach((b, i) => { const t = clamp((flip - i * .13) / .6), e = io(t); if (b.visible) { b.position.y += Math.sin(Math.PI * t) * 105; b.rotation.z += (dir + e - 1) * Math.PI; } });
    const tf = clamp((flip - .4) / .6); if (tf > .5 && F.map !== st.map(color)) { F.map = st.map(color); } if (fin.visible) { fin.position.y += Math.sin(Math.PI * tf) * 80; fin.rotation.z += io(tf) * Math.PI * 2; }
    const a = -.62 + p * .5 + mouse.cx * .22, el = .56 - p * .06 + mouse.cy * .1, d = base * (1 - .1 * p);
    cam.position.set(Math.sin(a + .9) * Math.cos(el) * d, Math.sin(el) * d + .2, Math.cos(a + .9) * Math.cos(el) * d); cam.lookAt(.05, .5, 0);
    return flip < 1 || Math.abs(want - p) > .0004 || Math.abs(mouse.x - mouse.cx) > .002 || Math.abs(mouse.y - mouse.cy) > .002;
  };
  ui.progress = (v) => { want = v; st.wake(); };
  ui.color = (k) => { if (k === color) return; color = k; dir++; const hid = dir % 2 ? B : A, hf = dir % 2 ? fb : fa; paint(hid, k, hf); setTimeout(() => { if (color === k) paint(hid === A ? B : A, COLORS[k].pair, hf === fa ? fb : fa); st.wake(); }, 1300); flip = still ? 1 : 0; st.wake(); };
  st.start(); return ui;
}

// ── 404: в настиле не хватает одной доски, её можно положить рукой ──
export async function gap(root, ui) {
  const st = await stage(root, { fov: 26, shadow: 9 }), { scene, cam } = st, L = 900, N = 9, HOLE = 4, world = new THREE.Group(); world.scale.setScalar(S); scene.add(world);
  const A = st.face(), B = st.face(), fa = st.M({ color: COLORS.chocolate.film }), fb = st.M({ color: COLORS.graphite.film }); A.map = st.map('chocolate'); B.map = st.map('graphite');
  const mats = [st.capM, A, B, st.holeM, fa, fb], bg = st.boardGeo(L), LAG = 40, y = LAG + H / 2, X = (i) => (i - (N - 1) / 2) * PITCH;
  [-360, 0, 360].forEach((z) => { const l = st.box(PITCH * N + 20, LAG, 46, st.lagM); l.position.set(0, LAG / 2, z); world.add(l); for (const i of [HOLE - 1, HOLE]) { const c = st.clip(false); c.position.set(X(i) + PITCH / 2, LAG, z); world.add(c); } });
  for (let i = 0; i < N; i++) if (i !== HOLE) { const b = st.mesh(bg, mats); b.position.set(X(i), y, 0); world.add(b); }
  const loose = st.mesh(bg, mats); world.add(loose);
  const home = { x: X(HOLE), y, z: 0, ry: 0, rz: 0 }, rest = { x: 330, y: y + H + 1, z: 170, ry: -.42, rz: 0 }, cur = { ...rest, y: y + 380 }, to = { ...rest };
  let held = false, done = false, t = 0; const ray = new THREE.Raycaster(), v = new THREE.Vector2(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y + 90) * S), hit = new THREE.Vector3(), off = new THREE.Vector3(), el = st.r.domElement;
  const aim = (e) => { const b = el.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v, cam); };
  const over = (e) => { aim(e); return ray.intersectObject(loose, true).length > 0; };
  const place = () => { if (done) return; done = true; held = false; Object.assign(to, home, { y: y + 70 }); el.style.cursor = ''; st.wake(); setTimeout(() => { to.y = home.y; st.wake(); ui.done && ui.done(); }, still ? 0 : 420); };
  el.addEventListener('pointerdown', (e) => { if (done || !over(e)) return; held = true; el.setPointerCapture(e.pointerId); ray.ray.intersectPlane(pl, hit); off.set(cur.x * S - hit.x, 0, cur.z * S - hit.z); el.style.cursor = 'grabbing'; ui.grab && ui.grab(); });
  el.addEventListener('pointermove', (e) => { if (done) return; if (!held) { if (e.pointerType === 'mouse') el.style.cursor = over(e) ? 'grab' : ''; return; } aim(e); if (!ray.ray.intersectPlane(pl, hit)) return; to.x = clamp((hit.x + off.x) / S, -700, 760); to.z = clamp((hit.z + off.z) / S, -520, 620); to.y = y + 90; const near = clamp(1 - Math.hypot(to.x - home.x, to.z * .6) / 420); to.ry = rest.ry * (1 - near); st.wake(); if (Math.abs(to.x - home.x) < 60 && Math.abs(to.z) < 150) place(); });
  const drop = () => { if (!held) return; held = false; el.style.cursor = ''; if (Math.abs(to.x - home.x) < 130 && Math.abs(to.z) < 260) return place(); to.y = rest.y; st.wake(); };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  el.addEventListener('touchstart', (e) => { if (!done && over(e.touches[0])) e.preventDefault(); }, { passive: false });
  let d = 14; st.onsize = (w, h) => { const tall = innerWidth < 900; d = tall ? 27 / Math.max(.7, Math.min(1, w / h)) : 29 * Math.max(1, 1.6 / (w / h)); cam.setViewOffset(w, h, tall ? 0 : -w * .22, tall ? 0 : h * .01, w, h); };
  st.onframe = (dt) => {
    t += dt; const k = still ? 1 : 1 - Math.pow(done ? .0004 : .0008, dt); let mv = 0;
    for (const a of ['x', 'y', 'z', 'ry', 'rz']) { const g = to[a] - cur[a]; cur[a] += g * k; mv = Math.max(mv, Math.abs(g) * (a[0] === 'r' ? 100 : 1)); }
    const hint = !held && !done && !still ? Math.max(0, Math.sin(t * 1.5)) ** 6 * 16 : 0;   // доска чуть приподнимается: её можно взять
    loose.position.set(cur.x, cur.y + hint, cur.z); loose.rotation.set(0, cur.ry, cur.rz + (held ? clamp((to.x - cur.x) * -.0012, -.12, .12) : 0));
    cam.position.set(d * .34, d * .74, d * .6); cam.lookAt(.1, 0, .1);
    return !done || mv > .05;
  };
  ui.place = place; st.start(); return ui;
}
window.GD3 = { sborka, gap }; window.dispatchEvent(new Event('gd3'));
