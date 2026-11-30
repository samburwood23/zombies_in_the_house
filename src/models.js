// 3D models built from simple shapes plus textures cropped from photos of the house. All sizes in metres.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { S } from './house.js';
import booksLiving from './textures/books-living.jpg';
import booksStudio from './textures/books-studio.jpg';
import doorFront from './textures/door-front.jpg';
import fireplace from './textures/fireplace.jpg';
import paintingBig from './textures/painting-big.jpg';
import paintingLanding from './textures/painting-landing.jpg';
import paintingSmall1 from './textures/painting-small1.jpg';
import paintingSmall2 from './textures/painting-small2.jpg';
import tilesKitchen from './textures/tiles-kitchen.jpg';
import windowBath from './textures/window-bath.jpg';
import windowBedroom from './textures/window-bedroom.jpg';
import windowDining from './textures/window-dining.jpg';
import windowKitchen from './textures/window-kitchen.jpg';
import windowLiving from './textures/window-living.jpg';
import windowStudio from './textures/window-studio.jpg';

const loader = new THREE.TextureLoader();
const PHOTOS = { 'books-living': booksLiving, 'books-studio': booksStudio, 'door-front': doorFront, fireplace, 'painting-big': paintingBig, 'painting-landing': paintingLanding, 'painting-small1': paintingSmall1, 'painting-small2': paintingSmall2, 'tiles-kitchen': tilesKitchen, 'window-bath': windowBath, 'window-bedroom': windowBedroom, 'window-dining': windowDining, 'window-kitchen': windowKitchen, 'window-living': windowLiving, 'window-studio': windowStudio };
const texCache = {};
export function photo(name) {
  if (!texCache[name]) { const t = loader.load(PHOTOS[name]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache[name] = t; }
  return texCache[name];
}
export const photoMat = (name, o = {}) => new THREE.MeshStandardMaterial({ map: photo(name), roughness: 0.75, ...o });
// a window: the photo glows a little, as if lit from outside
export const windowMat = (name) => new THREE.MeshStandardMaterial({ map: photo(name), emissiveMap: photo(name), emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.4 });

const boxG = new THREE.BoxGeometry(1, 1, 1);
const cylG = new THREE.CylinderGeometry(1, 1, 1, 20);
const sphG = new THREE.SphereGeometry(1, 14, 10);
const coneG = new THREE.ConeGeometry(1, 1, 14);
const torG = new THREE.TorusGeometry(1, 0.07, 6, 24);
const mats = {};
export const M = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }));
};
const asMat = (c, o) => (c && c.isMaterial ? c : M(c, o));
function add(g, geo, mat, sx, sy, sz, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
}
export const B = (g, w, h, d, c, x, y, z, o) => add(g, boxG, asMat(c, o), w, h, d, x, y, z);
export const Cy = (g, r, h, c, x, y, z, o) => add(g, cylG, asMat(c, o), r, h, r, x, y, z);
export const Sp = (g, r, c, x, y, z, o) => add(g, sphG, asMat(c, o), r, r, r, x, y, z);
// soft, rounded box for cushions, sofas and bedding
export const RB = (g, w, h, d, r, c, x, y, z, o) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), asMat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const Pl = (g, w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
const Co = (g, r, h, c, x, y, z, o) => add(g, coneG, asMat(c, o), r, h, r, x, y, z);

export const fx = { twinkles: [], flames: [] };
const glow = (c, i = 1.5) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i });

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const sixPanel = (fanlight) => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#f1ede4'; g.fillRect(0, 0, w, h);
  const panel = (x, y, a, b) => { g.fillStyle = '#e4dfd3'; g.fillRect(x, y, a, b); g.strokeStyle = '#cfc8b8'; g.lineWidth = 3; g.strokeRect(x, y, a, b); g.strokeStyle = '#fbf9f4'; g.lineWidth = 1; g.strokeRect(x + 4, y + 4, a - 8, b - 8); };
  panel(16, 14, 42, 52); panel(70, 14, 42, 52); panel(16, 80, 42, 76); panel(70, 80, 42, 76); panel(16, 170, 42, 72); panel(70, 170, 42, 72);
  g.fillStyle = '#b8bcc2'; g.fillRect(100, 132, 6, 22); g.fillRect(96, 140, 22, 5);
  if (fanlight) { /* unused */ }
});
export const interiorDoorMat = new THREE.MeshStandardMaterial({ map: sixPanel(false), roughness: 0.45 });

/* ---------- furniture ---------- */
const velvet = { roughness: 0.95 };
export function buildFurniture(s, base) {
  const g = new THREE.Group();
  g.position.set(s.x * S, base, s.y * S);
  const W = s.w * S, D = s.h * S;
  switch (s.k) {
    case 'chimney': {
      B(g, W, 2.5, D, '#e6dcc9', W / 2, 1.25, D / 2);
      Pl(g, 0.8, 0.6, photoMat('fireplace', { roughness: 0.2, metalness: 0.2 }), W / 2, 1.0, D + 0.006);
      const fl = B(g, 0.5, 0.05, 0.01, glow(0xff5a10, 1.2), W / 2, 0.86, D + 0.012); fl.castShadow = false;
      fx.flames.push(fl);
      break;
    }
    case 'tv': {
      B(g, W, 0.45, D, '#5c3b24', W / 2, 0.33, D / 2);
      B(g, 0.5, 0.4, 0.01, '#c9a64e', W * 0.28, 0.33, D + 0.006, { metalness: 0.6, roughness: 0.4 });
      B(g, 0.4, 0.4, 0.01, '#c9a64e', W * 0.76, 0.33, D + 0.006, { metalness: 0.6, roughness: 0.4 });
      B(g, W * 0.85, 0.58, 0.04, '#0a0a0c', W / 2, 0.88, D / 2, { roughness: 0.15 });
      B(g, 0.3, 0.03, 0.15, '#111', W / 2, 0.57, D / 2);
      break;
    }
    case 'tree': {
      const cx = W / 2, cz = D / 2;
      Cy(g, 0.06, 0.25, '#111', cx, 0.12, cz);
      for (let i = 0; i < 5; i++) Co(g, 0.42 - 0.07 * i, 0.55, i % 2 ? '#c9d6cc' : '#7f9a86', cx, 0.45 + 0.3 * i, cz, { roughness: 1 });
      Co(g, 0.1, 0.3, '#dfe8e2', cx, 1.95, cz);
      for (let i = 0; i < 14; i++) {
        const lvl = Math.random() * 1.4, r = 0.4 - lvl * 0.22, a = Math.random() * 7;
        Sp(g, 0.035, '#d0202a', cx + Math.cos(a) * r, 0.35 + lvl, cz + Math.sin(a) * r, { roughness: 0.25, metalness: 0.4 });
      }
      const cols = [0xffd36b, 0xff6b6b, 0x7fd8ff, 0xb6ff8a];
      for (let i = 0; i < 18; i++) {
        const lvl = Math.random() * 1.5, r = 0.41 - lvl * 0.22, a = Math.random() * 7;
        const m = Sp(g, 0.018, glow(cols[i % 4], 3), cx + Math.cos(a) * r, 0.3 + lvl, cz + Math.sin(a) * r);
        m.castShadow = false; m.userData.ph = Math.random() * 7; fx.twinkles.push(m);
      }
      for (let i = 0; i < 6; i++) B(g, 0.12 + (i % 3) * 0.04, 0.12, 0.12, '#c0c4c8', cx - 0.3 + i * 0.12, 0.06, cz + 0.32 + (i % 2) * 0.1, { metalness: 0.7, roughness: 0.3 });
      B(g, 0.25, 0.3, 0.05, '#111', cx + 0.5, 0.15, cz - 0.15);
      break;
    }
    case 'shelves': {
      [0.95, 1.35, 1.75].forEach((y) => B(g, W, 0.03, D + 0.05, '#b07a45', W / 2, y, D / 2));
      const cols = ['#c0392b', '#2a4aa0', '#f2f0ea', '#e8792b', '#111', '#2fb3a8', '#e0306a', '#f2c14e'];
      void cols; Pl(g, W - 0.04, 0.38, photoMat('books-living'), W / 2, 1.55, D * 0.55);
      Cy(g, 0.05, 0.2, '#111', 0.15, 1.06, D / 2);
      Cy(g, 0.11, 0.16, glow(0xff7a20, 1.2), 0.15, 1.25, D / 2);
      ['#f2c230', '#f7a8c4', '#f2c230', '#e85c3a', '#9fd0f0', '#f2c230'].forEach((c, i) => Sp(g, 0.03, c, 0.4 + i * 0.07, 0.995, D / 2));
      Sp(g, 0.07, '#f4b6b0', 1.08, 1.04, D / 2);
      Cy(g, 0.07, 0.3, '#cfe0e6', 0.3, 1.92, D / 2, { transparent: true, opacity: 0.5, roughness: 0.1 });
      B(g, 0.18, 0.24, 0.02, '#f2e6d0', 0.62, 1.88, D / 2);
      break;
    }
    case 'sofa': {
      const c = '#1e3a32';
      RB(g, W, 0.36, D, 0.05, c, W / 2, 0.24, D / 2, velvet);
      RB(g, 0.24, 0.82, D, 0.08, '#183029', W - 0.12, 0.47, D / 2, velvet);
      RB(g, W, 0.6, 0.2, 0.08, '#1b342d', W / 2, 0.34, 0.1, velvet);
      RB(g, W, 0.6, 0.2, 0.08, '#1b342d', W / 2, 0.34, D - 0.1, velvet);
      for (let i = 0; i < 2; i++) RB(g, W - 0.26, 0.14, (D - 0.42) / 2 - 0.01, 0.06, '#21423a', (W - 0.22) / 2, 0.48, 0.21 + (D - 0.42) * (0.25 + i * 0.5), velvet);
      RB(g, 0.14, 0.42, 0.42, 0.07, '#e3b830', W - 0.3, 0.74, D * 0.32, velvet).rotation.y = 0.3;
      RB(g, 0.14, 0.38, 0.38, 0.07, '#a9b38a', W - 0.3, 0.72, D * 0.5, velvet).rotation.y = -0.2;
      [[0.08, 0.08], [0.08, D - 0.08], [W - 0.08, 0.08], [W - 0.08, D - 0.08]].forEach(([a, b]) => Cy(g, 0.02, 0.08, '#2a1a10', a, 0.04, b));
      break;
    }
    case 'armchair': {
      RB(g, W - 0.04, 0.3, D - 0.04, 0.06, '#e3712a', W / 2, 0.3, D / 2, velvet);
      const back = RB(g, W, 0.62, 0.16, 0.08, '#d0621f', W / 2, 0.72, D - 0.1, velvet); back.rotation.x = 0.18;
      RB(g, W - 0.12, 0.12, D - 0.24, 0.05, '#ee8a44', W / 2, 0.5, (D - 0.18) / 2, velvet);
      [[0.1, 0.1], [W - 0.1, 0.1], [0.1, D - 0.1], [W - 0.1, D - 0.1]].forEach(([a, b]) => B(g, 0.03, 0.16, 0.03, '#c9965a', a, 0.08, b));
      [[0.3, 0.55], [0.5, 0.55], [0.7, 0.55]].forEach(([a, b]) => Sp(g, 0.012, '#b9561a', W * a, 0.9, D - 0.18 + b * 0.0));
      break;
    }
    case 'side': {
      Cy(g, 0.16, 0.03, '#3b2630', 0.16, 0.6, 0.16);
      Cy(g, 0.18, 0.03, '#45303a', 0.28, 0.46, 0.28);
      [[0.1, 0.1], [0.34, 0.2], [0.2, 0.36]].forEach(([a, b]) => B(g, 0.025, 0.6, 0.025, '#d6a96a', a, 0.3, b).rotation.z = 0.08);
      Cy(g, 0.04, 0.12, '#cfe8f2', 0.3, 0.54, 0.26, { transparent: true, opacity: 0.5 });
      Cy(g, 0.035, 0.25, '#9ec9a8', 0.2, 0.6, 0.32, { transparent: true, opacity: 0.7 });
      break;
    }
    case 'table': {
      Cy(g, W / 2, 0.04, '#c9965a', W / 2, 0.74, D / 2);
      Cy(g, 0.04, 0.72, '#111', W / 2, 0.36, D / 2);
      B(g, 0.34, 0.01, 0.22, '#f26b5b', W * 0.4, 0.765, D * 0.45);
      Cy(g, 0.015, 0.06, '#a0104a', W * 0.42, 0.8, D * 0.44);
      const chairs = [[-0.22, 0.5, 0], [W + 0.22, 0.4, Math.PI], [0.55, D + 0.22, -Math.PI / 2]];
      chairs.forEach(([cx, cz, rot], i) => {
        const c = new THREE.Group(); c.position.set(cx, 0, cz); c.rotation.y = rot; g.add(c);
        if (i === 2) { B(c, 0.48, 0.92, 0.48, '#6b6b6b', 0, 0.46, 0, { roughness: 1 }); return; }
        B(c, 0.4, 0.04, 0.4, '#b9874d', 0, 0.46, 0);
        B(c, 0.04, 0.4, 0.38, '#b9874d', -0.2, 0.75, 0);
        [[-0.17, -0.17], [-0.17, 0.17], [0.17, -0.17], [0.17, 0.17]].forEach(([a, b]) => B(c, 0.03, 0.46, 0.03, '#111', a, 0.23, b));
      });
      break;
    }
    case 'rack': {
      [0.03, W - 0.03].forEach((x) => { B(g, 0.02, 0.9, 0.02, '#b8bcc2', x, 0.45, 0.05); B(g, 0.02, 0.9, 0.02, '#b8bcc2', x, 0.45, D - 0.05); });
      for (let i = 0; i < 6; i++) B(g, W, 0.012, 0.012, '#b8bcc2', W / 2, 0.88, 0.06 + i * ((D - 0.12) / 5), { metalness: 0.6 });
      ['#f07a2a', '#1f2a44', '#2a6ad0', '#111', '#e86a9a', '#4a7d55'].forEach((c, i) => B(g, 0.14, 0.3 + (i % 3) * 0.06, D * 0.85, c, 0.08 + i * 0.16, 0.72 - (i % 3) * 0.03, D / 2, { roughness: 1 }));
      break;
    }
    case 'vac': {
      Cy(g, 0.11, 0.3, '#4b347a', W / 2, 0.18, D / 2); Cy(g, 0.06, 0.12, '#b03a78', W / 2, 0.38, D / 2);
      B(g, 0.03, 0.75, 0.03, '#999', W / 2, 0.8, D / 2, { metalness: 0.6 });
      break;
    }
    case 'bikes': {
      [[0.12, '#c0392b'], [0.3, '#7c8a4a']].forEach(([bx, fr], i) => {
        const b = new THREE.Group(); b.position.set(bx, 0, 0); b.rotation.x = i ? 0 : 0; g.add(b);
        [0.36, D - 0.36].forEach((z) => { const w = add(b, torG, M('#141414'), 0.33, 0.33, 0.33, 0, 0.34, z); w.rotation.y = Math.PI / 2; });
        B(b, 0.035, 0.035, D - 0.75, fr, 0, 0.58, D / 2);
        B(b, 0.035, 0.42, 0.035, fr, 0, 0.5, D * 0.62).rotation.x = 0.3;
        B(b, 0.035, 0.38, 0.035, fr, 0, 0.5, 0.42).rotation.x = -0.25;
        B(b, 0.08, 0.04, 0.24, '#3a2020', 0, 0.86, D * 0.66);
        B(b, 0.52, 0.03, 0.03, '#1a1a1a', 0, 0.95, 0.34);
      });
      break;
    }
    case 'fridge': B(g, W, 1.85, D, '#f2f2ef', W / 2, 0.925, D / 2, { roughness: 0.25 }); B(g, W - 0.02, 0.01, 0.01, '#c8ccd0', W / 2, 0.62, -0.005); ['#e8792b', '#4fb3c9', '#e0306a', '#f2c14e', '#2a4aa0'].forEach((c, i) => B(g, 0.07, 0.09, 0.01, c, 0.1 + (i % 3) * 0.13, 1.25 + Math.floor(i / 3) * 0.14, -0.006)); break;
    case 'bins': Cy(g, 0.12, 0.58, '#ece8de', 0.12, 0.29, 0.13, { roughness: 0.4 }); B(g, 0.24, 0.7, 0.3, '#9aa0a6', 0.27, 0.35, 0.17, { metalness: 0.7, roughness: 0.35 }); break;
    case 'counterE': {
      B(g, W, 0.86, D, '#f0f0f0', W / 2, 0.43, D / 2, { roughness: 0.25 });
      B(g, W + 0.03, 0.04, D, '#1d1d21', W / 2 - 0.015, 0.88, D / 2, { roughness: 0.3 });
      B(g, 0.01, 0.8, 0.58, '#fafafa', -0.005, 0.43, 0.34);
      const door = Cy(g, 0.2, 0.02, '#20222a', -0.012, 0.42, 0.34, { roughness: 0.1 }); door.rotation.z = Math.PI / 2;
      B(g, 0.38, 0.02, 0.5, '#8f979c', W / 2, 0.905, 1.0, { metalness: 0.8, roughness: 0.3 });
      Cy(g, 0.015, 0.3, '#aaa', W - 0.06, 1.05, 1.0, { metalness: 0.9 });
      B(g, 0.35, 0.7, D, '#f4f4f2', W - 0.175, 1.85, D / 2, { roughness: 0.2 });
      B(g, 0.12, 0.25, 0.12, '#c9b8e8', 0.2, 1.02, 0.15);
      { const t = photo('tiles-kitchen').clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); t.needsUpdate = true; Pl(g, D, 0.6, new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 }), W - 0.005, 1.2, D / 2, -Math.PI / 2); }
      break;
    }
    case 'counterS': {
      B(g, W, 0.86, D, '#f0f0f0', W / 2, 0.43, D / 2, { roughness: 0.25 });
      B(g, W, 0.04, D + 0.03, '#1d1d21', W / 2, 0.88, D / 2 - 0.015, { roughness: 0.3 });
      for (let i = 0; i < 4; i++) Cy(g, 0.07, 0.015, '#333', 0.85 + (i % 2) * 0.26, 0.905, 0.12 + (i >> 1) * 0.2);
      Cy(g, 0.14, 0.05, '#111', 1.4, 0.93, 0.22); B(g, 0.3, 0.02, 0.03, '#111', 1.6, 0.94, 0.22);
      B(g, 0.6, 0.6, 0.01, '#111', 0.98, 0.42, -0.006, { roughness: 0.1 });
      B(g, 0.3, 0.25, 0.25, '#e9e4da', 0.25, 1.03, 0.2);
      B(g, W, 0.7, 0.35, '#f4f4f2', W / 2, 1.85, D - 0.175, { roughness: 0.2 });
      { const t = photo('tiles-kitchen').clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(5, 1); t.needsUpdate = true; Pl(g, W, 0.6, new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 }), W / 2, 1.2, D + 0.035, Math.PI); }
      B(g, 0.6, 0.12, 0.4, '#d8dadc', 0.98, 1.45, D - 0.2, { metalness: 0.5 });
      break;
    }
    case 'bath': {
      B(g, W, 0.55, D, '#f4f4f2', W / 2, 0.275, D / 2, { roughness: 0.2 });
      B(g, W - 0.12, 0.02, D - 0.14, '#dfeef0', W / 2, 0.555, D / 2, { roughness: 0.1 });
      B(g, 0.01, 1.35, 0.8, '#aaccdd', 0.01, 1.25, 0.4, { transparent: true, opacity: 0.22, roughness: 0.05 });
      B(g, 0.02, 1.1, 0.02, '#aab', W - 0.06, 1.55, 0.14, { metalness: 0.9 });
      Cy(g, 0.06, 0.03, '#aab', W - 0.1, 2.05, 0.14, { metalness: 0.9 }).rotation.z = 1;
      B(g, W - 0.1, 0.02, 0.1, '#e8e2d6', W / 2, 0.57, 1.2);
      ['#e8792b', '#f2e0a0', '#3a6a3a'].forEach((c, i) => Cy(g, 0.03, 0.15, c, 0.2 + i * 0.15, 0.65, 1.2));
      break;
    }
    case 'toilet': B(g, W, 0.42, 0.18, '#f4f4f2', W / 2, 0.6, D - 0.09, { roughness: 0.2 }); Cy(g, 0.18, 0.4, '#f4f4f2', W / 2, 0.2, D / 2 - 0.05, { roughness: 0.2 }); Cy(g, 0.19, 0.03, '#eef2f3', W / 2, 0.41, D / 2 - 0.05); Cy(g, 0.06, 0.1, '#f8f8f8', W / 2, 0.86, D - 0.1); break;
    case 'vanity': {
      B(g, W, 0.8, D, '#24242c', W / 2, 0.4, D / 2);
      B(g, W - 0.02, 0.1, D, '#f4f4f2', W / 2, 0.85, D / 2, { roughness: 0.15 });
      B(g, 0.45, 0.6, 0.01, '#d8e6ea', W / 2, 1.5, D - 0.005, { metalness: 0.9, roughness: 0.05 });
      ['#111', '#4fb3c9', '#2a4aa0', '#e86a9a', '#f2f0ea'].forEach((c, i) => Cy(g, 0.03, 0.18, c, 0.1 + i * 0.17, 0.99, D - 0.06));
      break;
    }
    case 'bed': {
      const bam = '#d8b56e';
      B(g, W, 0.28, D, bam, W / 2, 0.22, D / 2);
      B(g, W, 1.0, 0.06, bam, W / 2, 0.5, 0.03);
      RB(g, W - 0.06, 0.2, D - 0.12, 0.05, '#f2f0ea', W / 2, 0.45, D / 2 + 0.03);
      RB(g, W + 0.04, 0.12, D * 0.7, 0.05, '#a6ceb0', W / 2, 0.58, D * 0.62, { roughness: 1 });
      RB(g, 0.62, 0.13, 0.34, 0.06, '#b9dcc0', 0.42, 0.61, 0.27, { roughness: 1 });
      RB(g, 0.62, 0.13, 0.34, 0.06, '#b9dcc0', W - 0.42, 0.61, 0.27, { roughness: 1 });
      B(g, 0.32, 0.02, 0.22, '#2a3a34', W / 2 + 0.15, 0.64, 0.7);
      B(g, 0.32, 0.21, 0.01, glow(0x5a8ad0, 0.6), W / 2 + 0.15, 0.74, 0.6).rotation.x = -0.25;
      break;
    }
    case 'bedside': Cy(g, 0.21, 0.55, '#2b4fb0', W / 2, 0.275, D / 2); Cy(g, 0.21, 0.02, '#6b4a2e', W / 2, 0.56, D / 2); Sp(g, 0.06, '#e8e4dc', W / 2 + 0.08, 0.63, D / 2); Cy(g, 0.03, 0.18, '#f0e8f0', W / 2 - 0.08, 0.66, D / 2, { transparent: true, opacity: 0.5 }); break;
    case 'drawers': B(g, W, 1.0, D, '#c98a3e', W / 2, 0.5, D / 2); for (let i = 0; i < 4; i++) { Sp(g, 0.02, '#6a4018', -0.01, 0.2 + i * 0.22, D * 0.3); Sp(g, 0.02, '#6a4018', -0.01, 0.2 + i * 0.22, D * 0.7); } B(g, 0.2, 0.1, 0.3, '#e8f0f8', W / 2, 1.05, D / 2); break;
    case 'pbox': B(g, W, 0.4, D, '#c98a9a', W / 2, 0.2, D / 2); break;
    case 'futon': RB(g, W, 0.24, D, 0.06, '#4a2a48', W / 2, 0.3, D / 2, { roughness: 1 }); RB(g, W, 0.55, 0.18, 0.07, '#3a1f39', W / 2, 0.6, 0.09, { roughness: 1 }); B(g, W - 0.1, 0.18, D - 0.1, '#6b4a2e', W / 2, 0.09, D / 2); break;
    case 'paint': {
      const lean = (w, h, name, x, z, tilt) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.z = tilt; g.add(c); B(c, 0.03, h, w, '#2a1a20', 0.016, h / 2, 0); Pl(c, w, h, photoMat(name), 0, h / 2, 0, -Math.PI / 2); };
      lean(D * 0.98, 1.5, 'painting-big', W - 0.12, D / 2, 0.1);
      lean(0.44, 0.58, 'painting-small1', W - 0.34, D * 0.28, 0.16);
      lean(0.36, 0.48, 'painting-small2', W - 0.4, D * 0.7, 0.18);
      break;
    }
    case 'bookcase': {
      const wd = '#c9a26a';
      B(g, W, 1.9, 0.02, wd, W / 2, 0.95, D - 0.01);
      B(g, 0.02, 1.9, D, wd, 0.01, 0.95, D / 2); B(g, 0.02, 1.9, D, wd, W - 0.01, 0.95, D / 2);
      const cols = ['#e0306a', '#2a4aa0', '#f2f0ea', '#e8792b', '#111', '#2fb3a8', '#f2c14e'];
      [0.02, 1.89].forEach((y) => B(g, W, 0.02, D, wd, W / 2, y, D / 2));
      void cols; Pl(g, W - 0.04, 1.86, photoMat('books-studio'), W / 2, 0.95, 0.02, Math.PI);
      break;
    }
    case 'desk': {
      B(g, W, 0.03, D, '#f2f2ef', W / 2, 0.75, D / 2);
      [[0.04, 0.04], [W - 0.04, 0.04], [0.04, D - 0.04], [W - 0.04, D - 0.04]].forEach(([a, b]) => B(g, 0.03, 0.74, 0.03, '#ddd', a, 0.37, b));
      const c = new THREE.Group(); c.position.set(W / 2, 0.77, D - 0.12); c.rotation.x = -0.35; g.add(c); B(c, 0.5, 0.36, 0.02, '#2a1a20', 0, 0.18, 0.012); Pl(c, 0.5, 0.36, photoMat('painting-small2'), 0, 0.18, 0);
      break;
    }
    case 'chair': {
      Cy(g, 0.22, 0.06, '#e8e6e0', W / 2, 0.48, D / 2); B(g, 0.42, 0.62, 0.05, '#e8e6e0', W / 2, 0.86, D / 2 - 0.2);
      Cy(g, 0.03, 0.4, '#ccc', W / 2, 0.25, D / 2, { metalness: 0.6 }); Cy(g, 0.25, 0.03, '#ccc', W / 2, 0.04, D / 2);
      Sp(g, 0.02, '#e0306a', W / 2 + 0.1, 0.95, D / 2 - 0.23); Sp(g, 0.02, '#2fb3a8', W / 2 - 0.08, 0.8, D / 2 - 0.23);
      break;
    }
    // wall-mounted and loose decor
    case 'rad': B(g, W, 0.6, D, '#eeeae2', W / 2, 0.45, D / 2, { roughness: 0.4 }); break;
    case 'mirror': { const m = new THREE.Group(); m.position.set(W / 2, 0, D / 2); g.add(m); m.rotation.x = 0.1; B(m, W * 0.4, 1.6, 0.04, '#5a3a22', 0, 0.8, 0); B(m, W * 0.32, 1.5, 0.01, '#cfe0e6', 0, 0.8, -0.022, { metalness: 0.95, roughness: 0.05 }); break; }
    case 'art': { B(g, W, 1.2, 0.03, '#1a1418', W / 2, 1.5, 0.015); Pl(g, W - 0.02, 1.18, photoMat('painting-landing'), W / 2, 1.5, 0.032); break; }
    case 'rail': case 'stairwall': {
      const along = W > D, len = along ? W : D, n = Math.round(len / 0.12);
      for (let i = 0; i <= n; i++) { const t = (i / n) * len; B(g, 0.03, 0.88, 0.03, '#f2efe6', along ? t : W / 2, 0.44, along ? D / 2 : t); }
      B(g, along ? len : 0.06, 0.05, along ? 0.06 : len, '#8a5a34', W / 2, 0.9, D / 2);
      B(g, 0.08, 1.05, 0.08, '#f2efe6', along ? 0 : W / 2, 0.52, along ? D / 2 : 0);
      break;
    }
    case 'skate': { const sk = B(g, 0.2, 0.8, 0.03, '#e8792b', W / 2, 0.4, D / 2); sk.rotation.z = 0.15; break; }
    case 'cans': [['#2a6ad0', 0.04, 0.06], ['#111', 0.16, 0.02], ['#e0306a', 0.28, 0.1], ['#9aa0a6', 0.1, 0.2], ['#2fb3a8', 0.26, 0.24]].forEach(([c, a, b]) => Cy(g, 0.032, 0.18, c, a, 0.09, b, { metalness: 0.6, roughness: 0.4 })); break;
    default: return null;
  }
  return g;
}

