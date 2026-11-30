import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { W, H, C, GW, GH, S, ST, STAIR_PATH, FLOOR_Y, WALL_H, FL, inR, foot, isF, push, drawFloorTexture, roomAt } from './house.js';
import { B, Cy, Sp, fx, buildFurniture, windowMat, photoMat, interiorDoorMat } from './models.js';

const $ = (id) => document.getElementById(id);
const cv = $('cv');
const isTouch = matchMedia('(pointer: coarse)').matches;

/* ---------- renderer, scene, camera ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d14);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.22;
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 40);
camera.rotation.order = 'YXZ';
scene.add(camera);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 12 });
composer.addPass(ao);
composer.addPass(new OutputPass());
let quality = !isTouch;

const ov = $('ov'), oc = ov.getContext('2d');
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 80 : 70;
  camera.updateProjectionMatrix();
  ov.width = w * Math.min(devicePixelRatio || 1, 2); ov.height = h * Math.min(devicePixelRatio || 1, 2);
}
addEventListener('resize', resize);
resize();

/* ---------- build the house ---------- */
const levels = FL.map(() => new THREE.Group());
levels.forEach((g) => scene.add(g));
const floorCanvas = [];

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
const wallNoise = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const v = 246 + Math.random() * 9; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();

const mainLights = {}; // room name -> its ceiling light
const fixtureMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d8, emissiveIntensity: 2 });
const skirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.35 });
FL.forEach((fl, f) => {
  const lv = levels[f], base = FLOOR_Y[f];
  // floor with its painted plan (carpet, laminate, tiles, rugs, paint splatter)
  const can = document.createElement('canvas');
  drawFloorTexture(f, can, 3); floorCanvas[f] = can;
  const tex = new THREE.CanvasTexture(can);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const floor = new THREE.Mesh(shapeGeo(f === 1 ? ST : null, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = base; floor.receiveShadow = true; lv.add(floor);
  const ceil = new THREE.Mesh(shapeGeo(f === 0 ? ST : null, false), new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = base + WALL_H; ceil.receiveShadow = true; lv.add(ceil);

  // walls: plan cells bordering a room, merged into big blocks of the same colour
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
  const key = new Map(cells.map(([i, j, c]) => [j * GW + i, c])), used = new Set();
  const wallMats = {};
  const wallMat = (c) => wallMats[c] || (wallMats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, map: wallNoise }));
  for (const [i0, j0, c] of cells) {
    if (used.has(j0 * GW + i0)) continue;
    let i1 = i0;
    while (key.get(j0 * GW + i1 + 1) === c && !used.has(j0 * GW + i1 + 1)) i1++;
    let j1 = j0;
    const rowOk = (j) => { for (let i = i0; i <= i1; i++) if (key.get(j * GW + i) !== c || used.has(j * GW + i)) return false; return true; };
    while (rowOk(j1 + 1)) j1++;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) used.add(j * GW + i);
    const w = (i1 - i0 + 1) * C * S, d = (j1 - j0 + 1) * C * S, cx = i0 * C * S + w / 2, cz = j0 * C * S + d / 2;
    B(lv, w, WALL_H, d, wallMat(c), cx, base + WALL_H / 2, cz);
    B(lv, w + 0.024, 0.14, d + 0.024, skirtMat, cx, base + 0.07, cz).castShadow = false;
  }

  // door openings: wall above, and white architrave
  fl.doors.forEach((d) => {
    const vert = d.w === C, len = (vert ? d.h : d.w) * S, cx = (d.x + d.w / 2) * S, cz = (d.y + d.h / 2) * S, wide = len > 1.2;
    const top = wide ? WALL_H - 0.25 : 2.05;
    const r = roomAt(fl, d.x + d.w / 2 + (vert ? -15 : 0), d.y + d.h / 2 + (vert ? 0 : -15)) || fl.rooms[0];
    B(lv, d.w * S, WALL_H - top, d.h * S, wallMat(r.wall), cx, base + (WALL_H + top) / 2, cz);
    if (wide) return;
    const t = (vert ? d.w : d.h) * S + 0.04; // trim across the wall thickness
    [-1, 1].forEach((sgn) => {
      if (vert) B(lv, t, top, 0.06, skirtMat, cx, base + top / 2, cz + sgn * (len / 2 + 0.03));
      else B(lv, 0.06, top, t, skirtMat, cx + sgn * (len / 2 + 0.03), base + top / 2, cz);
    });
    if (vert) B(lv, t, 0.06, len + 0.12, skirtMat, cx, base + top + 0.03, cz); else B(lv, len + 0.12, 0.06, t, skirtMat, cx, base + top + 0.03, cz);
  });
  // interior doors, standing open
  (fl.leaves || []).forEach((l) => {
    const g = new THREE.Group(); g.position.set(l.x * S, base, l.y * S); g.rotation.y = -l.a; lv.add(g);
    const w = l.w * S - 0.04;
    B(g, w, 1.98, 0.035, interiorDoorMat, w / 2 + 0.02, 0.99, 0);
    Sp(g, 0.025, '#c0c4c8', w - 0.06, 1.0, 0.04, { metalness: 0.9, roughness: 0.2 });
    Sp(g, 0.025, '#c0c4c8', w - 0.06, 1.0, -0.04, { metalness: 0.9, roughness: 0.2 });
  });

  // windows and outside doors, on the room side of the wall
  fl.wins.forEach((w) => {
    const r = w.r, vertical = r.w === C;
    const len = (vertical ? r.h : r.w) * S, hgt = w.door ? 2.05 : w.h || 1.3, y = base + (w.door ? 1.025 : w.y || 1.5);
    const mat = w.door ? (w.tex ? photoMat(w.tex, { roughness: 0.5 }) : interiorDoorMat) : windowMat(w.tex);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.06, hgt), mat);
    const inPlus = isF(fl, r.x / C + 1, r.y / C + 1);
    if (vertical) { pane.position.set((inPlus ? r.x + C : r.x) * S + (inPlus ? 0.006 : -0.006), y, (r.y + r.h / 2) * S); pane.rotation.y = inPlus ? Math.PI / 2 : -Math.PI / 2; }
    else { pane.position.set((r.x + r.w / 2) * S, y, (inPlus ? r.y + C : r.y) * S + (inPlus ? 0.006 : -0.006)); pane.rotation.y = inPlus ? 0 : Math.PI; }
    lv.add(pane);
    // frame and sill: (along the wall, height, depth into the room, offset along, offset up, offset out)
    const sgn = inPlus ? 1 : -1;
    const frame = (a, b, c2, da, dy, dout) => B(lv, vertical ? c2 : a, b, vertical ? a : c2, skirtMat, pane.position.x + (vertical ? sgn * dout : da), y + dy, pane.position.z + (vertical ? da : sgn * dout));
    frame(len + 0.08, 0.05, 0.05, 0, hgt / 2 + 0.025, 0.02);
    frame(0.05, hgt, 0.05, -len / 2, 0, 0.02); frame(0.05, hgt, 0.05, len / 2, 0, 0.02);
    if (!w.door) frame(len + 0.14, 0.04, 0.16, 0, -hgt / 2 - 0.02, 0.06);
  });

  // furniture and decor
  fl.furn.concat(fl.decor).forEach((s) => { const g = buildFurniture(s, base); if (g) lv.add(g); });

  // lights and their fittings
  fl.lights.forEach((l) => {
    const pl = new THREE.PointLight(l.c, l.i, 0, 2);
    pl.position.set(l.x * S, base + l.h - (l.fix ? 0.12 : 0), l.y * S); pl.userData = { ...l, f }; lv.add(pl);
    (fx.lights || (fx.lights = [])).push(pl);
    if (l.main) mainLights[l.main] = pl;
    const x = l.x * S, z = l.y * S, top = base + WALL_H;
    if (l.fix === 'flush') Cy(lv, 0.2, 0.06, fixtureMat, x, top - 0.03, z).castShadow = false;
    else if (l.fix === 'globe') Sp(lv, 0.15, fixtureMat, x, top - 0.18, z).castShadow = false;
    else if (l.fix === 'pendant') { Cy(lv, 0.006, 0.4, '#222', x, top - 0.2, z).castShadow = false; Cy(lv, 0.16, 0.18, '#e8e2d6', x, top - 0.48, z, { side: THREE.DoubleSide }).castShadow = false; Sp(lv, 0.05, fixtureMat, x, top - 0.52, z).castShadow = false; }
    else if (l.fix === 'spots') for (let i = 0; i < 4; i++) Cy(lv, 0.04, 0.01, fixtureMat, x - 0.9 + i * 0.6, top - 0.005, z).castShadow = false;
  });
});

// the stairs: real steps climbing from the hall up through the ceiling
{
  const n = 14, sw = (ST.w * S) / n, cz = (ST.y + ST.h / 2) * S;
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * (FLOOR_Y[1] / n);
    B(levels[0], sw, h, ST.h * S, '#8a8378', ST.x * S + sw / 2 + i * sw, h / 2, cz, { roughness: 1 });
  }
  // handrail on the wall side, rising with the stairs
  const rail = B(levels[0], Math.hypot(ST.w * S, FLOOR_Y[1]), 0.045, 0.05, '#8a5a34', (ST.x + ST.w / 2) * S, FLOOR_Y[1] / 2 + 0.9, ST.y * S + 0.05);
  rail.rotation.z = Math.atan2(FLOOR_Y[1], ST.w * S);
}

// one moving shadow-casting light takes the place of the ceiling light in whichever room you're in
const shadowLight = new THREE.PointLight(0xffffff, 0, 0, 2);
shadowLight.castShadow = true; shadowLight.shadow.mapSize.set(isTouch ? 512 : 1024, isTouch ? 512 : 1024);
shadowLight.shadow.bias = -0.002; shadowLight.shadow.radius = 4; shadowLight.shadow.camera.near = 0.05; shadowLight.shadow.camera.far = 12;
scene.add(shadowLight);
const lightOn = {};
Object.keys(mainLights).forEach((k) => (lightOn[k] = true));
let shadowRoom = null;
function setShadowRoom(name) {
  shadowRoom = name;
  const l = mainLights[name];
  if (!l) { shadowLight.intensity = 0; return; }
  shadowLight.position.copy(l.position); shadowLight.color.copy(l.color);
  shadowLight.intensity = lightOn[name] ? l.userData.i : 0;
}

/* ---------- player ---------- */
const p = { x: 330, y: 330, f: 0, r: 15, yaw: -2.35, pitch: -0.08, vx: 0, vy: 0 };
let state = 'menu', T = 0, bob = 0, climb = null, room = '', mapOn = !isTouch;

function roomName(f, x, y) {
  const r = roomAt(FL[f], x, y);
  if (r) return r.n || (f ? 'Landing' : 'Dining room');
  return room; // in a doorway: keep the last room
}

/* ---------- input ---------- */
const keys = {};
let locked = false, lockWorked = false, mouseDown = false;
const sticks = { move: null, look: null };
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (state !== 'walk') return;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.code === 'KeyE') toggleLight();
  if (e.code === 'KeyM') toggleMap();
  if (e.code === 'KeyQ') { quality = !quality; toast(quality ? 'High quality' : 'Fast mode'); }
});
addEventListener('keyup', (e) => (keys[e.code] = false));
function lockPointer() { if (isTouch) return; try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* not available */ } }
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === cv;
  if (locked) lockWorked = true;
  else if (state === 'walk' && lockWorked) { state = 'paused'; $('pause').hidden = false; }
});
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') { mouseDown = true; if (state === 'walk' && !locked) lockPointer(); return; }
  const s = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  if (e.clientX < innerWidth / 2) { if (!sticks.move) sticks.move = s; } else if (!sticks.look) sticks.look = s;
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    if (state !== 'walk' || Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return;
    if (locked || mouseDown) { p.yaw += e.movementX * 0.0022; p.pitch = Math.max(-1.3, Math.min(1.3, p.pitch - e.movementY * 0.0022)); }
    return;
  }
  if (sticks.move && sticks.move.id === e.pointerId) { sticks.move.x = e.clientX; sticks.move.y = e.clientY; }
  if (sticks.look && sticks.look.id === e.pointerId && state === 'walk') {
    p.yaw += (e.clientX - sticks.look.x) * 0.006; p.pitch = Math.max(-1.3, Math.min(1.3, p.pitch - (e.clientY - sticks.look.y) * 0.006));
    sticks.look.x = e.clientX; sticks.look.y = e.clientY;
  }
});
const up = (e) => { if (e.pointerType === 'mouse') { mouseDown = false; return; } for (const k in sticks) if (sticks[k] && sticks[k].id === e.pointerId) sticks[k] = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
$('lightbtn').addEventListener('click', toggleLight);
$('mapbtn').addEventListener('click', toggleMap);

function begin() {
  state = 'walk';
  $('start').hidden = true; $('pause').hidden = true; $('hud').hidden = false; $('map').hidden = !mapOn;
  lockPointer();
}
$('go').addEventListener('click', begin);
$('resume').addEventListener('click', begin);

function toast(t) { const m = $('msg'); m.textContent = t; m.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => (m.style.opacity = 0), 1600); }
function toggleMap() { mapOn = !mapOn; $('map').hidden = !mapOn; }
function toggleLight() {
  const name = room;
  if (!(name in lightOn)) return;
  lightOn[name] = !lightOn[name];
  if (shadowRoom === name) shadowLight.intensity = lightOn[name] ? mainLights[name].userData.i : 0;
  toast(name + (lightOn[name] ? ': light on' : ': light off'));
}

/* ---------- stairs ---------- */
function startClimb(upwards) {
  const pts = (upwards ? STAIR_PATH : [...STAIR_PATH].reverse()).map((q) => ({ x: q.x, y: q.y, h: q.h !== undefined ? q.h : FLOOR_Y[q.f], f: q.f }));
  pts[0] = { x: p.x, y: p.y, h: FLOOR_Y[p.f], f: p.f };
  const lens = pts.slice(1).map((q, i) => Math.hypot((q.x - pts[i].x) * S, (q.y - pts[i].y) * S, q.h - pts[i].h));
  climb = { pts, lens, total: lens.reduce((a, b) => a + b, 0), d: 0, yaw0: p.yaw, yaw1: upwards ? 0 : Math.PI, upwards };
  p.vx = p.vy = 0;
}
function stepClimb(dt) {
  climb.d = Math.min(climb.total, climb.d + dt * 1.2);
  let d = climb.d, i = 0;
  while (i < climb.lens.length - 1 && d > climb.lens[i]) { d -= climb.lens[i]; i++; }
  const a = climb.pts[i], b = climb.pts[i + 1], t = climb.lens[i] ? Math.min(1, d / climb.lens[i]) : 1;
  p.x = a.x + (b.x - a.x) * t; p.y = a.y + (b.y - a.y) * t; p.h = a.h + (b.h - a.h) * t;
  const k = Math.min(1, climb.d / 0.8);
  let dy = climb.yaw1 - climb.yaw0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  p.yaw = climb.yaw0 + dy * k;
  const target = climb.d > climb.total - 0.6 ? 0 : climb.upwards ? 0.2 : -0.3;
  p.pitch += (target - p.pitch) * Math.min(1, dt * 3);
  bob += dt * 7;
  if (climb.d >= climb.total) { p.f = climb.pts[climb.pts.length - 1].f; p.h = undefined; climb = null; }
}

/* ---------- update ---------- */
function update(dt) {
  if (climb) { stepClimb(dt); }
  else {
    if (keys.ArrowLeft) p.yaw -= 2.2 * dt;
    if (keys.ArrowRight) p.yaw += 2.2 * dt;
    let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    let str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    if (sticks.move) { const dx = sticks.move.x - sticks.move.ox, dy = sticks.move.y - sticks.move.oy, l = Math.hypot(dx, dy); if (l > 8) { const m = Math.min(1, l / 55); str = (dx / l) * m; fwd = (-dy / l) * m; } }
    const l = Math.hypot(fwd, str); if (l > 1) { fwd /= l; str /= l; }
    const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), sp = keys.ShiftLeft || keys.ShiftRight ? 230 : 140;
    const tvx = (cy * fwd - sy * str) * sp, tvy = (sy * fwd + cy * str) * sp, a = Math.min(1, dt * 10);
    p.vx += (tvx - p.vx) * a; p.vy += (tvy - p.vy) * a;
    p.x += p.vx * dt; p.y += p.vy * dt; push(p);
    bob += dt * Math.hypot(p.vx, p.vy) * 0.055;
    if (inR(ST, p.x, p.y)) startClimb(p.f === 0);
  }
  const nm = climb ? 'Stairs' : roomName(p.f, p.x, p.y);
  if (nm !== room) { room = nm; $('room').textContent = nm; $('fl').textContent = climb ? '' : FL[p.f].name; if (!climb) setShadowRoom(nm); $('lightbtn').hidden = !(nm in lightOn); }
}

/* ---------- minimap ---------- */
const mm = $('map'), mg = mm.getContext('2d');
function drawMap() {
  const w = mm.width, h = mm.height, k = w / W, f = climb ? (p.h > 1.4 ? 1 : 0) : p.f;
  mg.clearRect(0, 0, w, h); mg.drawImage(floorCanvas[f], 0, 0, w, h);
  mg.save(); mg.translate(p.x * k, p.y * k); mg.rotate(p.yaw);
  mg.fillStyle = 'rgba(255,240,200,.3)'; mg.beginPath(); mg.moveTo(0, 0); mg.arc(0, 0, 40, -0.6, 0.6); mg.fill();
  mg.fillStyle = '#2b6cff'; mg.strokeStyle = '#fff'; mg.lineWidth = 2; mg.beginPath(); mg.arc(0, 0, 6, 0, 7); mg.fill(); mg.stroke(); mg.restore();
}

/* ---------- render ---------- */
function render(dt) {
  const base = p.h !== undefined ? p.h : FLOOR_Y[p.f];
  if (state === 'menu') { p.yaw = -2.35 + Math.sin(T * 0.15) * 0.35; p.pitch = -0.08 + Math.sin(T * 0.11) * 0.04; }
  camera.position.set(p.x * S, base + 1.62 + Math.sin(bob) * 0.025, p.y * S);
  camera.rotation.y = -p.yaw - Math.PI / 2;
  camera.rotation.x = p.pitch;
  camera.rotation.z = Math.cos(bob * 0.5) * 0.004;
  const nearStairs = !!climb || inR({ x: ST.x - 120, y: ST.y - 80, w: ST.w + 260, h: ST.h + 180 }, p.x, p.y);
  levels.forEach((lv, f) => (lv.visible = f === p.f || nearStairs));
  for (const l of fx.lights || []) {
    const ud = l.userData, here = ud.f === p.f || nearStairs;
    if (ud.main) { l.visible = here && ud.main !== shadowRoom; l.intensity = lightOn[ud.main] ? ud.i : 0; }
    else l.visible = here;
    if (ud.flicker) l.intensity = ud.i * (0.85 + Math.sin(T * 13) * 0.08 + Math.sin(T * 31) * 0.07);
    if (ud.twinkle) l.intensity = ud.i * (0.85 + Math.sin(T * 2.2) * 0.15);
  }
  fx.twinkles.forEach((m) => (m.material.emissiveIntensity = 0.5 + 3 * Math.max(0, Math.sin(T * 2.4 + m.userData.ph))));
  fx.flames.forEach((m) => (m.material.emissiveIntensity = 1 + Math.sin(T * 17) * 0.3 + Math.sin(T * 29) * 0.2));

  if (quality) composer.render(dt); else renderer.render(scene, camera);
  if (state !== 'menu' && mapOn) drawMap();
  const dpr = ov.width / innerWidth;
  oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, innerWidth, innerHeight);
  if (sticks.move) {
    const s = sticks.move, dx = s.x - s.ox, dy = s.y - s.oy, l = Math.hypot(dx, dy), m = Math.min(l, 55) / (l || 1);
    oc.strokeStyle = 'rgba(255,255,255,.4)'; oc.lineWidth = 2; oc.beginPath(); oc.arc(s.ox, s.oy, 55, 0, 7); oc.stroke();
    oc.fillStyle = 'rgba(255,255,255,.45)'; oc.beginPath(); oc.arc(s.ox + dx * m, s.oy + dy * m, 24, 0, 7); oc.fill();
  }
}

setShadowRoom('Living room');
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  if (state === 'walk') update(dt);
  render(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__house = { get p() { return p; }, get state() { return state; }, get room() { return room; }, setQuality: (q) => (quality = q) };
