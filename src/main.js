import * as THREE from 'three';
import { W, H, C, GW, GH, S, ST, ARR, FLOOR_Y, WALL_H, ZT, FL, inR, foot, cell, isF, flow, push, inWall, drawFloorTexture, roomAt } from './house.js';
import { B, Cy, fx, buildFurniture, buildZombie, buildPickup, buildGun, blindsMat, curtainMat, frostMat, doorMat } from './models.js';

const $ = (id) => document.getElementById(id);
const cv = $('cv');

/* ---------- renderer, scene, camera ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040508);
scene.fog = new THREE.FogExp2(0x040508, 0.07);
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 60);
camera.rotation.order = 'YXZ';
scene.add(camera);
scene.add(new THREE.HemisphereLight(0x8090b0, 0x2a2018, 0.35));

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 85 : 72;
  camera.updateProjectionMatrix();
  ov.width = w * Math.min(devicePixelRatio || 1, 2); ov.height = h * Math.min(devicePixelRatio || 1, 2);
}
const ov = $('ov'), oc = ov.getContext('2d');
addEventListener('resize', resize);
resize();

/* ---------- build the house ---------- */
const levels = FL.map(() => new THREE.Group());
levels.forEach((g) => scene.add(g));
const floorTex = [], floorCtx = [], floorCanvas = [];

function shapeGeo(hole, flipY) {
  const sg = flipY ? -1 : 1, sh = new THREE.Shape();
  sh.moveTo(0, 0); sh.lineTo(W * S, 0); sh.lineTo(W * S, sg * H * S); sh.lineTo(0, sg * H * S); sh.lineTo(0, 0);
  if (hole) {
    const p = new THREE.Path(), x0 = hole.x * S, x1 = (hole.x + hole.w) * S, y0 = sg * hole.y * S, y1 = sg * (hole.y + hole.h) * S;
    p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.lineTo(x0, y0);
    sh.holes.push(p);
  }
  const geo = new THREE.ShapeGeometry(sh);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (W * S), 1 - (sg * pos.getY(i)) / (H * S));
  return geo;
}

FL.forEach((fl, f) => {
  const lv = levels[f], base = FLOOR_Y[f];
  // floor with its own painted plan (carpet, laminate, tiles, rugs, paint splatter)
  const can = document.createElement('canvas');
  floorCtx[f] = drawFloorTexture(f, can, 2); floorCanvas[f] = can;
  const tex = new THREE.CanvasTexture(can);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  floorTex[f] = tex;
  const floor = new THREE.Mesh(shapeGeo(f === 1 ? ST : null, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = base; floor.receiveShadow = true; lv.add(floor);
  // ceiling (with the stairwell cut out downstairs)
  const ceil = new THREE.Mesh(shapeGeo(f === 0 ? ST : null, false), new THREE.MeshStandardMaterial({ color: 0xdcd6ca, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = base + WALL_H; lv.add(ceil);

  // walls: one block per plan cell that borders a room
  const cells = [];
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      if (isF(fl, i, j) || !foot(i * C + 10, j * C + 10)) continue;
      let col = null;
      for (let dj = -1; dj <= 1 && !col; dj++)
        for (let di = -1; di <= 1 && !col; di++)
          if (isF(fl, i + di, j + dj)) { const r = roomAt(fl, (i + di) * C + 10, (j + dj) * C + 10); col = r ? r.wall : '#eadfca'; }
      if (col) cells.push([i, j, col]);
    }
  // merge neighbouring wall cells of the same colour into big blocks (no seams)
  const key = new Map(cells.map(([i, j, c]) => [j * GW + i, c])), used = new Set();
  const wallMats = {}, skirtMat = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.5 });
  for (const [i0, j0, c] of cells) {
    if (used.has(j0 * GW + i0)) continue;
    let i1 = i0;
    while (key.get(j0 * GW + i1 + 1) === c && !used.has(j0 * GW + i1 + 1)) i1++;
    let j1 = j0;
    const rowOk = (j) => { for (let i = i0; i <= i1; i++) if (key.get(j * GW + i) !== c || used.has(j * GW + i)) return false; return true; };
    while (rowOk(j1 + 1)) j1++;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) used.add(j * GW + i);
    const w = (i1 - i0 + 1) * C * S, d = (j1 - j0 + 1) * C * S, cx = (i0 * C) * S + w / 2, cz = (j0 * C) * S + d / 2;
    const wm = B(lv, w, WALL_H, d, wallMats[c] || (wallMats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })), cx, base + WALL_H / 2, cz);
    wm.castShadow = true; wm.receiveShadow = true;
    B(lv, w + 0.02, 0.12, d + 0.02, skirtMat, cx, base + 0.06, cz).castShadow = false;
  }

  // lintels over open doorways
  fl.doors.forEach((d) => B(lv, d.w * S, 0.4, d.h * S, fl.rooms[0].wall, (d.x + d.w / 2) * S, base + WALL_H - 0.2, (d.y + d.h / 2) * S));

  // windows and outside doors, drawn on the room side of the wall
  fl.wins.forEach((w) => {
    const r = w.r, vertical = r.w === C;
    const len = (vertical ? r.h : r.w) * S, hgt = w.door ? 2.05 : 1.3, y = base + (w.door ? 1.025 : 1.5);
    const mat = w.door ? doorMat : w.curt ? curtainMat : w.frost ? frostMat : blindsMat;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(len, hgt), mat);
    if (vertical) {
      const inPlus = isF(fl, r.x / C + 1, r.y / C + 1);
      pane.position.set((inPlus ? r.x + C : r.x) * S + (inPlus ? 0.004 : -0.004), y, (r.y + r.h / 2) * S);
      pane.rotation.y = inPlus ? Math.PI / 2 : -Math.PI / 2;
    } else {
      const inPlus = isF(fl, r.x / C + 1, r.y / C + 1);
      pane.position.set((r.x + r.w / 2) * S, y, (inPlus ? r.y + C : r.y) * S + (inPlus ? 0.004 : -0.004));
      pane.rotation.y = inPlus ? 0 : Math.PI;
    }
    lv.add(pane);
    if (!w.door) { const sill = B(lv, vertical ? 0.08 : len + 0.1, 0.04, vertical ? len + 0.1 : 0.08, '#f2f2ef', pane.position.x, base + 0.83, pane.position.z); sill.castShadow = false; }
  });

  // furniture and decor
  fl.furn.concat(fl.decor).forEach((s) => { const g = buildFurniture(s, base); if (g) lv.add(g); });

  // lamps
  fl.lamps.forEach((l) => {
    const pl = new THREE.PointLight(l.c, l.i, l.d, 1.6);
    pl.position.set(l.x * S, base + l.h, l.y * S); pl.userData = l; lv.add(pl);
    if (l.h > 2) { const fix = Cy(lv, 0.12, 0.03, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: l.c, emissiveIntensity: 1.2 }), l.x * S, base + WALL_H - 0.02, l.y * S); fix.castShadow = false; }
    (fx.lights || (fx.lights = [])).push(pl);
  });
});

// the stairs: real steps climbing into the stairwell
{
  const n = 12, sw = (ST.w * S) / n;
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * 0.2;
    B(levels[0], sw, h, ST.h * S, i % 2 ? '#857d72' : '#8f877b', ST.x * S + sw / 2 + i * sw, h / 2, (ST.y + ST.h / 2) * S, { roughness: 1 });
  }
}

/* ---------- flashlight and gun ---------- */
const torch = new THREE.SpotLight(0xfff0d8, 16, 18, 0.5, 0.75, 1.3);
torch.position.set(0.18, -0.12, 0.05);
torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.camera.near = 0.1; torch.shadow.bias = -0.0005;
camera.add(torch);
torch.target.position.set(0.05, -0.15, -5); camera.add(torch.target);
const halo = new THREE.PointLight(0xffe8c8, 0.6, 2.5, 2); halo.position.set(0, 0.3, -0.9); camera.add(halo);
const gun = buildGun(); camera.add(gun.g); gun.g.scale.setScalar(0.7);
const muzzle = new THREE.PointLight(0xffc870, 0, 7, 1.5); gun.g.add(muzzle);

/* ---------- effects ---------- */
const sparks = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); return { m, v: new THREE.Vector3(), life: 0 }; });
let sparkI = 0;
function spark(p, color, vel, spread) {
  const s = sparks[sparkI++ % sparks.length];
  s.m.position.copy(p); s.m.material.color.set(color); s.m.visible = true; s.life = 0.5;
  s.v.set(vel.x + (Math.random() - 0.5) * spread, vel.y + Math.random() * spread, vel.z + (Math.random() - 0.5) * spread);
}
const tracers = Array.from({ length: 12 }, () => { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffe9a8, transparent: true })); l.visible = false; l.frustumCulled = false; scene.add(l); return { l, life: 0 }; });
let tracerI = 0;
function tracer(a, b) {
  const t = tracers[tracerI++ % tracers.length], p = t.l.geometry.attributes.position;
  p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; t.l.visible = true; t.life = 0.06;
}
const floorDirty = [false, false];
function splat(f, x, y, r) {
  const g = floorCtx[f]; g.fillStyle = 'rgba(80,12,10,.8)';
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + (Math.random() - 0.5) * r * 2.2, y + (Math.random() - 0.5) * r * 2.2, 2 + Math.random() * r * 0.5, 0, 7); g.fill(); }
  floorDirty[f] = true;
}

/* ---------- audio ---------- */
let ac = null;
function snd(k) {
  if (!ac) return;
  try {
    const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
    if (k === 'shot' || k === 'shotgun') {
      const len = k === 'shot' ? 0.14 : 0.3, b = ac.createBuffer(1, (ac.sampleRate * len) | 0, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = k === 'shot' ? 2600 : 1100; g.gain.value = 0.35; s.connect(f).connect(g); s.start();
    } else {
      const o = ac.createOscillator(); o.type = k === 'hurt' ? 'sawtooth' : k === 'groan' ? 'triangle' : 'sine';
      const [f0, f1, len, v] = k === 'hurt' ? [160, 60, 0.22, 0.15] : k === 'groan' ? [95, 55, 0.9, 0.08] : k === 'stairs' ? [300, 200, 0.12, 0.06] : [520, 1040, 0.15, 0.12];
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); o.start(); o.stop(t + len);
    }
  } catch (e) { /* audio is optional */ }
}

/* ---------- game state ---------- */
let state = 'menu', p, zs = [], dying = [], pk = [], wave, kills, toSpawn, spawnT, between, flowT, upWarn, best = 0, T = 0, shake = 0, flash = 0, recoil = 0, bob = 0;
try { best = +localStorage.getItem('zh3d-best') || 0; } catch (e) { /* no storage */ }

function mkZ(type, x, y, f = 0) {
  const d = ZT[type], z = { type, f, x, y, r: d.r, sp: d.sp * (0.9 + Math.random() * 0.2) + Math.min(wave || 0, 10) * 2.5, hp: d.hp, max: d.hp, dmg: d.dmg, a: 0, atk: 0, flash: 0, ph: Math.random() * 9 };
  z.m = buildZombie(type); scene.add(z.m.root);
  return z;
}
function clearWorld() {
  zs.forEach((z) => scene.remove(z.m.root)); dying.forEach((d) => scene.remove(d.root)); pk.forEach((k) => scene.remove(k.mesh));
  zs = []; dying = []; pk = [];
}
function addPickup(k) { k.mesh = buildPickup(k); scene.add(k.mesh); pk.push(k); }
function reset() {
  clearWorld();
  p = { x: 300, y: 250, f: 0, r: 13, hp: 100, cd: 0, shells: 0, yaw: 2.67, pitch: 0, inv: 0, lock: false };
  addPickup({ x: 100, y: 132, f: 0, t: 'shells', gift: 1 });
  addPickup({ x: 1000, y: 290, f: 1, t: 'med' });
  wave = 0; kills = 0; toSpawn = 0; spawnT = 1; between = false; flowT = 0; upWarn = 0;
  FL.forEach((fl, f) => { drawFloorTexture(f, floorCanvas[f], 2); floorTex[f].needsUpdate = true; });
}
function pose() {
  reset();
  zs = [mkZ('walker', 95, 375), mkZ('runner', 110, 185), mkZ('brute', 70, 255)];
  zs.forEach((z) => { z.a = Math.atan2(p.y - z.y, p.x - z.x); });
  p.pitch = -0.05;
}
pose();

function banner(t) { const m = $('msg'); m.textContent = t; m.style.opacity = 1; clearTimeout(banner.t); banner.t = setTimeout(() => (m.style.opacity = 0), 1700); }
function startWave() { wave++; toSpawn = 4 + wave * 3; spawnT = 1.2; between = false; upWarn = 0; banner('Wave ' + wave); }
function spawnZ() {
  const ws = FL[0].wins.map((w) => ({ ...w, f: 0 })).concat(wave >= 3 ? FL[1].wins.filter((w) => w.x).map((w) => ({ ...w, f: 1 })) : []);
  const far = ws.filter((w) => w.f !== p.f || Math.hypot(w.x - p.x, w.y - p.y) > 260), pool = far.length ? far : ws, w = pool[(Math.random() * pool.length) | 0], r = Math.random();
  zs.push(mkZ(wave >= 4 && r < 0.13 ? 'brute' : wave >= 2 && r < 0.38 ? 'runner' : 'walker', w.x + (Math.random() - 0.5) * 10, w.y + (Math.random() - 0.5) * 10, w.f));
  if (Math.random() < 0.35) snd('groan');
}

/* ---------- input ---------- */
const keys = {}, mouse = { down: false };
let touchMode = false, locked = false, lockWorked = false;
const sticks = { move: null, look: null };
let touchFire = false;
addEventListener('keydown', (e) => { keys[e.code] = true; if ((e.code === 'Space' || e.code.startsWith('Arrow')) && state === 'play') e.preventDefault(); });
addEventListener('keyup', (e) => (keys[e.code] = false));
function lockPointer() { if (touchMode) return; try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* not available */ } }
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === cv;
  if (locked) lockWorked = true;
  else if (state === 'play' && lockWorked) { state = 'paused'; $('pause').hidden = false; }
});
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') { touchMode = false; mouse.down = true; if (state === 'play' && !locked) lockPointer(); return; }
  touchMode = true; $('fire').hidden = state !== 'play';
  const s = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  if (e.clientX < innerWidth / 2) { if (!sticks.move) sticks.move = s; } else if (!sticks.look) sticks.look = s;
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    if (state !== 'play') return;
    if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return; // ignore jumps when the pointer is captured
    if (locked || mouse.down) { p.yaw += e.movementX * 0.0022; p.pitch = Math.max(-1.2, Math.min(1.2, p.pitch - e.movementY * 0.0022)); }
    return;
  }
  if (sticks.move && sticks.move.id === e.pointerId) { sticks.move.x = e.clientX; sticks.move.y = e.clientY; }
  if (sticks.look && sticks.look.id === e.pointerId && state === 'play') {
    p.yaw += (e.clientX - sticks.look.x) * 0.006; p.pitch = Math.max(-1.2, Math.min(1.2, p.pitch - (e.clientY - sticks.look.y) * 0.006));
    sticks.look.x = e.clientX; sticks.look.y = e.clientY;
  }
});
const up = (e) => { if (e.pointerType === 'mouse') { mouse.down = false; return; } for (const k in sticks) if (sticks[k] && sticks[k].id === e.pointerId) sticks[k] = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
const fb = $('fire');
fb.addEventListener('pointerdown', (e) => { e.stopPropagation(); touchFire = true; });
fb.addEventListener('pointerup', () => (touchFire = false)); fb.addEventListener('pointercancel', () => (touchFire = false)); fb.addEventListener('pointerleave', () => (touchFire = false));

function begin() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } }
  reset(); state = 'play';
  $('start').hidden = true; $('over').hidden = true; $('pause').hidden = true; $('hud').hidden = false; $('cross').hidden = false;
  $('fire').hidden = !touchMode;
  lockPointer(); startWave();
}
$('go').addEventListener('click', (e) => { touchMode = e.pointerType === 'touch' || touchMode; begin(); });
$('again').addEventListener('click', begin);
$('resume').addEventListener('click', () => { $('pause').hidden = true; state = 'play'; lockPointer(); });

/* ---------- shooting ---------- */
const v3 = new THREE.Vector3(), v3b = new THREE.Vector3();
function fireRay(ang, dmg) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  let wallD = 1400;
  for (let t = 0; t < 1400; t += 4) if (inWall(p.f, p.x + dx * t, p.y + dy * t)) { wallD = t; break; }
  let hit = null, hd = wallD;
  for (const z of zs) {
    if (z.f !== p.f || z.hp <= 0) continue;
    const vx = z.x - p.x, vy = z.y - p.y, t = vx * dx + vy * dy;
    if (t < 0 || t > hd) continue;
    if (Math.abs(vx * dy - vy * dx) < z.r * 1.15) { hit = z; hd = t; }
  }
  const muzzleW = gun.g.localToWorld(v3.set(0, 0.02, gun.shotgun.visible ? -0.56 : -0.22));
  const end = v3b.set((p.x + dx * hd) * S, camera.position.y + Math.tan(p.pitch) * hd * S * 0.6, (p.y + dy * hd) * S);
  end.y = Math.max(FLOOR_Y[p.f] + 0.1, Math.min(FLOOR_Y[p.f] + WALL_H - 0.05, end.y));
  tracer(muzzleW, end);
  if (hit) {
    hit.hp -= dmg; hit.flash = 0.08;
    const k = hit.type === 'brute' ? 3 : 9; hit.x += dx * k; hit.y += dy * k;
    for (let i = 0; i < 6; i++) spark(end, 0x7a1810, { x: dx * 1.5, y: 1, z: dy * 1.5 }, 2.5);
    if (hit.hp <= 0) kill(hit);
  } else for (let i = 0; i < 4; i++) spark(end, 0xffd27a, { x: -dx, y: 0.5, z: -dy }, 2.5);
}
function kill(z) {
  kills++;
  splat(z.f, z.x, z.y, z.r);
  dying.push({ root: z.m.root, body: z.m.body, t: 0 });
  const r = Math.random();
  if (r < 0.08) addPickup({ x: z.x, y: z.y, f: z.f, t: 'med' });
  else if (r < 0.17 || z.type === 'brute') addPickup({ x: z.x, y: z.y, f: z.f, t: 'shells' });
}

/* ---------- update ---------- */
function changeFloor() {
  p.f ^= 1; p.x = ARR.x; p.y = ARR.y; p.yaw = 0; p.lock = true; flowT = 0; snd('stairs');
  const fd = $('fade'); fd.style.transition = 'none'; fd.style.opacity = 1; void fd.offsetWidth; fd.style.transition = 'opacity .5s'; fd.style.opacity = 0;
  banner(FL[p.f].name);
}
function update(dt) {
  // turning with arrow keys, moving relative to where you look
  if (keys.ArrowLeft) p.yaw -= 2.4 * dt;
  if (keys.ArrowRight) p.yaw += 2.4 * dt;
  let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  if (sticks.move) { const dx = sticks.move.x - sticks.move.ox, dy = sticks.move.y - sticks.move.oy, l = Math.hypot(dx, dy); if (l > 8) { const m = Math.min(1, l / 55); str = (dx / l) * m; fwd = (-dy / l) * m; } }
  const l = Math.hypot(fwd, str); if (l > 1) { fwd /= l; str /= l; }
  const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), sp = 250 * (keys.ShiftLeft ? 1.35 : 1);
  p.x += (cy * fwd - sy * str) * sp * dt; p.y += (sy * fwd + cy * str) * sp * dt; push(p);
  if (l > 0.1) bob += dt * 9;
  if (inR(ST, p.x, p.y)) { if (!p.lock) changeFloor(); } else p.lock = false;

  const firing = mouse.down || keys.Space || touchFire;
  p.cd -= dt; p.inv -= dt;
  if (firing && p.cd <= 0 && (locked || touchMode || !lockWorked || mouse.down || keys.Space)) {
    if (p.shells > 0) { p.shells--; for (let i = 0; i < 6; i++) fireRay(p.yaw + (Math.random() - 0.5) * 0.2, 1); p.cd = 0.65; snd('shotgun'); shake = Math.max(shake, 0.15); recoil = 1; }
    else { fireRay(p.yaw + (Math.random() - 0.5) * 0.02, 1); p.cd = 0.24; snd('shot'); recoil = 0.6; }
    flash = 0.06;
  }

  flowT -= dt;
  if (flowT <= 0) { flow(FL[p.f], p.x, p.y); flow(FL[1 - p.f], ST.x + ST.w / 2, ST.y + ST.h / 2); flowT = 0.2; }
  for (const z of zs) {
    const fl = FL[z.f], same = z.f === p.f, ci = cell(z.x, z.y), d = fl.dist;
    let tx = same ? p.x : ST.x + ST.w / 2, ty = same ? p.y : ST.y + ST.h / 2;
    if (!(d[ci] >= 0 && d[ci] <= (same ? 2 : 1))) {
      let bd = d[ci] >= 0 ? d[ci] : 1e9, bi = -1;
      const i = ci % GW, j = (ci / GW) | 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ni = i + di, nj = j + dj;
          if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
          const n = nj * GW + ni;
          if (d[n] < 0 || d[n] >= bd) continue;
          if (di && dj && (fl.blocked[j * GW + ni] || fl.blocked[nj * GW + i])) continue;
          bd = d[n]; bi = n;
        }
      if (bi >= 0) { tx = (bi % GW) * C + C / 2; ty = ((bi / GW) | 0) * C + C / 2; }
    }
    const wob = z.type === 'runner' ? 0 : Math.sin(T * 3 + z.ph) * 0.3;
    let da = Math.atan2(ty - z.y, tx - z.x) + wob - z.a; da = Math.atan2(Math.sin(da), Math.cos(da));
    z.a += da * Math.min(1, dt * 8);
    z.x += Math.cos(z.a) * z.sp * dt; z.y += Math.sin(z.a) * z.sp * dt; z.atk -= dt; z.flash -= dt;
    if (!same && inR(ST, z.x, z.y)) {
      z.f = p.f; z.x = ARR.x + (Math.random() - 0.5) * 50; z.y = ARR.y + (Math.random() - 0.5) * 20; z.atk = 0.6;
      if (p.f === 1 && !upWarn) { upWarn = 1; banner('They’re coming up the stairs'); snd('groan'); }
    } else if (same && Math.hypot(p.x - z.x, p.y - z.y) < z.r + p.r + 4 && z.atk <= 0) {
      z.atk = 0.8;
      if (p.inv <= 0) { p.hp -= z.dmg; p.inv = 0.25; shake = 0.3; snd('hurt'); $('hurt').style.opacity = 1; setTimeout(() => ($('hurt').style.opacity = 0), 120); }
    }
  }
  for (let i = 0; i < zs.length; i++)
    for (let j = i + 1; j < zs.length; j++) {
      const a = zs[i], b = zs[j];
      if (a.f !== b.f) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
      if (d < m && d > 0) { const o = (m - d) / 2; a.x -= (dx / d) * o; a.y -= (dy / d) * o; b.x += (dx / d) * o; b.y += (dy / d) * o; }
    }
  zs.forEach(push);
  zs = zs.filter((z) => z.hp > 0);

  for (const k of pk)
    if (k.f === p.f && Math.hypot(k.x - p.x, k.y - p.y) < 30) {
      k.got = 1; scene.remove(k.mesh);
      if (k.t === 'med') { p.hp = Math.min(100, p.hp + 35); banner('+35 HP'); } else { p.shells += k.gift ? 12 : 8; banner(k.gift ? 'A shotgun! +12' : 'Shotgun +8'); }
      snd('pick');
    }
  pk = pk.filter((k) => !k.got);

  if (toSpawn > 0) { spawnT -= dt; if (spawnT <= 0) { spawnZ(); toSpawn--; spawnT = Math.max(0.4, 1.7 - wave * 0.1); } }
  else if (!zs.length && !between) { between = true; spawnT = 3.5; banner('Wave ' + wave + ' cleared'); }
  else if (between) { spawnT -= dt; if (spawnT <= 0) startWave(); }

  if (p.hp <= 0) {
    p.hp = 0; state = 'over';
    const w = wave - 1;
    if (w > best) { best = w; try { localStorage.setItem('zh3d-best', best); } catch (e) { /* no storage */ } }
    $('ow').textContent = w; $('ok').textContent = kills; $('ob').textContent = best;
    $('over').hidden = false; $('hud').hidden = true; $('cross').hidden = true; $('fire').hidden = true; touchFire = false;
    sticks.move = sticks.look = null;
    if (document.exitPointerLock) document.exitPointerLock();
  }
  const other = zs.filter((z) => z.f !== p.f).length;
  $('hpb').style.width = p.hp + '%';
  $('wv').textContent = 'Wave ' + wave; $('kl').textContent = 'Kills ' + kills;
  $('wp').textContent = p.shells > 0 ? 'Shotgun ' + p.shells : 'Pistol';
  $('fc').textContent = FL[p.f].name + (other ? `, ${other} ${p.f ? 'below' : 'upstairs'}` : '');
}

/* ---------- render ---------- */
const mm = $('map'), mg = mm.getContext('2d');
function drawMap() {
  const w = mm.width, h = mm.height, k = w / W;
  mg.clearRect(0, 0, w, h); mg.globalAlpha = 0.9; mg.drawImage(floorCanvas[p.f], 0, 0, w, h); mg.globalAlpha = 1;
  for (const q of pk) if (q.f === p.f) { mg.fillStyle = q.t === 'med' ? '#fff' : '#f2c14e'; mg.fillRect(q.x * k - 3, q.y * k - 3, 6, 6); }
  mg.fillStyle = '#ff3b2f';
  for (const z of zs) if (z.f === p.f) { mg.beginPath(); mg.arc(z.x * k, z.y * k, Math.max(2.5, z.r * k), 0, 7); mg.fill(); }
  mg.save(); mg.translate(p.x * k, p.y * k); mg.rotate(p.yaw); mg.fillStyle = '#9be15d';
  mg.beginPath(); mg.moveTo(9, 0); mg.lineTo(-5, -5); mg.lineTo(-5, 5); mg.closePath(); mg.fill(); mg.restore();
}
function render(dt) {
  const base = FLOOR_Y[p.f];
  let sx = 0, sy = 0;
  if (shake > 0) { sx = (Math.random() - 0.5) * shake * 0.08; sy = (Math.random() - 0.5) * shake * 0.08; }
  camera.position.set(p.x * S + sx, base + 1.6 + Math.sin(bob) * 0.035 + sy, p.y * S);
  camera.rotation.y = -p.yaw - Math.PI / 2;
  camera.rotation.x = p.pitch + recoil * 0.03;
  levels.forEach((lv, f) => (lv.visible = Math.abs(f - p.f) < 1 || inR({ x: ST.x - 120, y: ST.y - 60, w: ST.w + 240, h: ST.h + 160 }, p.x, p.y)));
  (fx.lights || []).forEach((l) => {
    const lf = l.position.y > 2.7 ? 1 : 0;
    l.visible = lf === p.f;
    if (l.userData.flicker) l.intensity = l.userData.i * (0.8 + Math.sin(T * 13) * 0.12 + Math.sin(T * 31) * 0.1);
    if (l.userData.twinkle) l.intensity = l.userData.i * (0.85 + Math.sin(T * 2.2) * 0.15);
  });
  fx.twinkles.forEach((m) => (m.material.emissiveIntensity = 0.5 + 3 * Math.max(0, Math.sin(T * 2.4 + m.userData.ph))));
  fx.flames.forEach((m) => (m.material.emissiveIntensity = 1.6 + Math.sin(T * 17) * 0.4 + Math.sin(T * 29) * 0.3));

  for (const z of zs) {
    const r = z.m.root;
    r.visible = z.f === p.f;
    r.position.set(z.x * S, FLOOR_Y[z.f], z.y * S);
    r.rotation.y = Math.PI / 2 - z.a;
    const ph = T * (z.type === 'runner' ? 11 : 6) + z.ph, sw = state === 'menu' ? 0.08 : 0.5;
    z.m.legL.rotation.x = Math.sin(ph) * sw; z.m.legR.rotation.x = -Math.sin(ph) * sw;
    z.m.armL.rotation.x = -Math.PI / 2 + Math.sin(ph * 0.7) * 0.15; z.m.armR.rotation.x = -Math.PI / 2.2 + Math.cos(ph * 0.6) * 0.15;
    z.m.head.rotation.z = Math.sin(T * 1.3 + z.ph) * 0.2;
    z.m.body.position.y = Math.abs(Math.sin(ph)) * 0.03;
    const hot = z.flash > 0;
    z.m.mats.forEach((m) => m.emissive.set(hot ? 0xffffff : 0x000000));
  }
  for (const d of dying) { d.t += dt; d.body.rotation.x = -Math.min(1, d.t * 2.2) * Math.PI / 2; d.root.position.y -= d.t > 1 ? dt * 0.3 : 0; }
  dying = dying.filter((d) => { if (d.t > 2.5) { scene.remove(d.root); return false; } return true; });
  for (const k of pk) { k.mesh.visible = k.f === p.f; k.mesh.position.set(k.x * S, FLOOR_Y[k.f] + 0.1 + Math.sin(T * 3 + k.x) * 0.05, k.y * S); k.mesh.rotation.y = T * 1.5; }
  for (const s of sparks) if (s.life > 0) { s.life -= dt; s.v.y -= 9 * dt; s.m.position.addScaledVector(s.v, dt); if (s.life <= 0 || s.m.position.y < FLOOR_Y[p.f]) s.m.visible = false; }
  for (const t of tracers) if (t.life > 0) { t.life -= dt; if (t.life <= 0) t.l.visible = false; }
  floorDirty.forEach((d, f) => { if (d) { floorTex[f].needsUpdate = true; floorDirty[f] = false; } });

  gun.pistol.visible = p.shells <= 0; gun.shotgun.visible = p.shells > 0; gun.g.visible = state !== 'menu';
  gun.g.position.set(0.17 + Math.cos(bob * 0.5) * 0.008, -0.17 + Math.abs(Math.sin(bob * 0.5)) * 0.01, -0.36 + recoil * 0.06);
  gun.g.rotation.x = recoil * 0.25;
  gun.flash.visible = flash > 0; gun.flash.position.set(0, 0.02, gun.shotgun.visible ? -0.58 : -0.24);
  muzzle.position.copy(gun.flash.position); muzzle.intensity = flash > 0 ? 8 : 0;
  recoil = Math.max(0, recoil - dt * 6);
  $('lowhp').style.opacity = state === 'play' && p.hp < 40 ? 0.5 + Math.sin(T * 6) * 0.2 : 0;

  renderer.render(scene, camera);
  if (state !== 'menu') drawMap();
  // touch sticks
  const dpr = ov.width / innerWidth;
  oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, innerWidth, innerHeight);
  if (sticks.move) {
    const s = sticks.move, dx = s.x - s.ox, dy = s.y - s.oy, l = Math.hypot(dx, dy), m = Math.min(l, 55) / (l || 1);
    oc.strokeStyle = 'rgba(255,255,255,.3)'; oc.lineWidth = 2; oc.beginPath(); oc.arc(s.ox, s.oy, 55, 0, 7); oc.stroke();
    oc.fillStyle = 'rgba(255,255,255,.35)'; oc.beginPath(); oc.arc(s.ox + dx * m, s.oy + dy * m, 24, 0, 7); oc.fill();
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now; T += dt;
  shake = Math.max(0, shake - dt); flash -= dt;
  if (state === 'play') update(dt);
  render(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__game = { get p() { return p; }, get zs() { return zs; }, get state() { return state; } };
