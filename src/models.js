// Low-poly 3D models built from boxes, cylinders and spheres. All sizes in metres.
import * as THREE from 'three';
import { S, ZT } from './house.js';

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
let ps = 5;
const prnd = () => (ps = (ps * 16807) % 2147483647) / 2147483647;
export function paintingMat(seed, base = '#d9264f') {
  ps = seed;
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { g.fillStyle = ['#5a1a3a', '#c0204a', '#7a2a5a'][i % 3]; g.globalAlpha = 0.6; g.fillRect(prnd() * w, prnd() * h, 20 + prnd() * 60, 10 + prnd() * 90); }
    g.globalAlpha = 1; g.lineWidth = 8;
    for (let i = 0; i < 6; i++) { g.strokeStyle = ['#2fb3a8', '#f2f0ea', '#f2c14e'][i % 3]; g.beginPath(); g.arc(prnd() * w, prnd() * h, 20 + prnd() * 50, 0, 1 + prnd() * 5); g.stroke(); }
    g.lineWidth = 3; g.strokeStyle = '#f2f0ea';
    for (let i = 0; i < 8; i++) { const x = prnd() * w; g.beginPath(); g.moveTo(x, prnd() * h * 0.5); g.lineTo(x, h * 0.5 + prnd() * h * 0.5); g.stroke(); }
  });
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
}
export const blindsMat = new THREE.MeshStandardMaterial({
  color: 0x000000, emissiveIntensity: 0.9,
  emissiveMap: canvasTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#4fa8d8'); gr.addColorStop(0.6, '#c26ab0'); gr.addColorStop(1, '#3a5ab0');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#15110f';
    for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 6);
  }), emissive: 0xffffff,
});
export const curtainMat = new THREE.MeshStandardMaterial({
  color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.7,
  emissiveMap: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#7fb0d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1210'; g.fillRect(0, 0, w * 0.42, h); g.fillRect(w * 0.58, 0, w * 0.42, h);
    g.fillStyle = '#3a2a1a'; for (let y = 6; y < h; y += 14) { g.fillRect(0, y, w * 0.42, 1); g.fillRect(w * 0.58, y, w * 0.42, 1); }
  }),
});
export const frostMat = new THREE.MeshStandardMaterial({
  color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.6,
  emissiveMap: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#9fb8c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = Math.random() < 0.5 ? '#c8d8e0' : '#7890a0'; g.fillRect(Math.random() * w, Math.random() * h, 3, 2); } }),
});
export const doorMat = new THREE.MeshStandardMaterial({
  roughness: 0.6,
  map: canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfc6b2'; g.lineWidth = 4;
    [[16, 70, 40, 70], [72, 70, 40, 70], [16, 150, 40, 90], [72, 150, 40, 90]].forEach(([x, y, a, b]) => g.strokeRect(x, y, a, b));
    g.fillStyle = '#d8e8f4'; g.beginPath(); g.arc(w / 2, 52, 34, Math.PI, 0); g.fill();
    g.fillStyle = '#b8bcc2'; g.fillRect(14, 128, 8, 26); g.fillRect(44, 140, 40, 6);
  }),
});

/* ---------- furniture ---------- */
const velvet = { roughness: 0.95 };
export function buildFurniture(s, base) {
  const g = new THREE.Group();
  g.position.set(s.x * S, base, s.y * S);
  const W = s.w * S, D = s.h * S;
  switch (s.k) {
    case 'chimney': {
      B(g, W, 2.5, D, '#e6dcc9', W / 2, 1.25, D / 2);
      B(g, W - 0.24, 0.52, 0.05, '#0b0b0d', W / 2, 0.95, D + 0.025, { roughness: 0.15, metalness: 0.4 });
      const fl = B(g, W - 0.42, 0.2, 0.02, glow(0xff5a10, 2), W / 2, 0.86, D + 0.052);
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
      for (let i = 0; i < 16; i++) B(g, 0.035, 0.22 + (i % 3) * 0.03, 0.16, cols[i % 8], 0.15 + i * 0.045, 1.48, D / 2);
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
      B(g, W, 0.42, D, c, W / 2, 0.21, D / 2, velvet);
      B(g, 0.22, 0.88, D, '#183029', W - 0.11, 0.44, D / 2, velvet);
      B(g, W, 0.62, 0.2, '#1b342d', W / 2, 0.31, 0.1, velvet);
      B(g, W, 0.62, 0.2, '#1b342d', W / 2, 0.31, D - 0.1, velvet);
      B(g, W - 0.26, 0.12, D - 0.44, '#21423a', (W - 0.22) / 2, 0.48, D / 2, velvet);
      B(g, 0.14, 0.42, 0.42, '#e3b830', W - 0.3, 0.72, D * 0.32, velvet).rotation.y = 0.3;
      B(g, 0.14, 0.38, 0.38, '#a9b38a', W - 0.3, 0.7, D * 0.5, velvet).rotation.y = -0.2;
      break;
    }
    case 'armchair': {
      B(g, W, 0.4, D, '#e3712a', W / 2, 0.2, D / 2, velvet);
      B(g, W, 0.92, 0.2, '#d0621f', W / 2, 0.46, D - 0.1, velvet);
      B(g, 0.14, 0.6, D, '#d8681f', 0.07, 0.3, D / 2, velvet);
      B(g, 0.14, 0.6, D, '#d8681f', W - 0.07, 0.3, D / 2, velvet);
      B(g, W - 0.28, 0.12, D - 0.24, '#ee8a44', W / 2, 0.46, (D - 0.2) / 2, velvet);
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
    case 'fridge': B(g, W, 1.85, D, '#f2f2ef', W / 2, 0.925, D / 2, { roughness: 0.3 }); B(g, 0.02, 0.4, 0.03, '#c8ccd0', 0.06, 1.2, -0.01); break;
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
      break;
    }
    case 'counterS': {
      B(g, W, 0.86, D, '#f0f0f0', W / 2, 0.43, D / 2, { roughness: 0.25 });
      B(g, W, 0.04, D + 0.03, '#1d1d21', W / 2, 0.88, D / 2 - 0.015, { roughness: 0.3 });
      for (let i = 0; i < 4; i++) Cy(g, 0.07, 0.015, '#333', 1.35 + (i % 2) * 0.26, 0.905, 0.12 + (i >> 1) * 0.2);
      Cy(g, 0.14, 0.05, '#111', 1.95, 0.93, 0.22); B(g, 0.3, 0.02, 0.03, '#111', 2.15, 0.94, 0.22);
      B(g, 0.6, 0.6, 0.01, '#111', 1.48, 0.42, -0.006, { roughness: 0.1 });
      B(g, 0.3, 0.25, 0.25, '#e9e4da', 0.35, 1.03, 0.2);
      B(g, W, 0.7, 0.35, '#f4f4f2', W / 2, 1.85, D - 0.175, { roughness: 0.2 });
      B(g, 0.6, 0.12, 0.4, '#d8dadc', 1.48, 1.45, D - 0.2, { metalness: 0.5 });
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
      B(g, W - 0.06, 0.18, D - 0.12, '#f2f0ea', W / 2, 0.45, D / 2 + 0.03);
      B(g, W - 0.02, 0.1, D * 0.68, '#a6ceb0', W / 2, 0.58, D * 0.62, { roughness: 1 });
      B(g, 0.62, 0.11, 0.32, '#b9dcc0', 0.42, 0.6, 0.26, { roughness: 1 });
      B(g, 0.62, 0.11, 0.32, '#b9dcc0', W - 0.42, 0.6, 0.26, { roughness: 1 });
      B(g, 0.32, 0.02, 0.22, '#2a3a34', W / 2 + 0.15, 0.64, 0.7);
      B(g, 0.32, 0.21, 0.01, glow(0x5a8ad0, 0.6), W / 2 + 0.15, 0.74, 0.6).rotation.x = -0.25;
      break;
    }
    case 'bedside': Cy(g, 0.21, 0.55, '#2b4fb0', W / 2, 0.275, D / 2); Cy(g, 0.21, 0.02, '#6b4a2e', W / 2, 0.56, D / 2); Sp(g, 0.06, '#e8e4dc', W / 2 + 0.08, 0.63, D / 2); Cy(g, 0.03, 0.18, '#f0e8f0', W / 2 - 0.08, 0.66, D / 2, { transparent: true, opacity: 0.5 }); break;
    case 'drawers': B(g, W, 1.0, D, '#c98a3e', W / 2, 0.5, D / 2); for (let i = 0; i < 4; i++) { Sp(g, 0.02, '#6a4018', -0.01, 0.2 + i * 0.22, D * 0.3); Sp(g, 0.02, '#6a4018', -0.01, 0.2 + i * 0.22, D * 0.7); } B(g, 0.2, 0.1, 0.3, '#e8f0f8', W / 2, 1.05, D / 2); break;
    case 'pbox': B(g, W, 0.4, D, '#c98a9a', W / 2, 0.2, D / 2); break;
    case 'futon': B(g, W, 0.42, D, '#4a2a48', W / 2, 0.21, D / 2, { roughness: 1 }); B(g, W, 0.55, 0.18, '#3a1f39', W / 2, 0.55, 0.09, { roughness: 1 }); break;
    case 'paint': {
      const big = B(g, 0.04, 1.55, D, paintingMat(11), W - 0.12, 0.77, D / 2); big.rotation.z = 0.12;
      const a = B(g, 0.03, 0.6, 0.45, paintingMat(23, '#7a2a5a'), W - 0.3, 0.3, D * 0.3); a.rotation.z = 0.2;
      const b = B(g, 0.03, 0.5, 0.38, paintingMat(31, '#3a2050'), W - 0.38, 0.25, D * 0.72); b.rotation.z = 0.22;
      break;
    }
    case 'bookcase': {
      const wd = '#c9a26a';
      B(g, W, 1.9, 0.02, wd, W / 2, 0.95, D - 0.01);
      B(g, 0.02, 1.9, D, wd, 0.01, 0.95, D / 2); B(g, 0.02, 1.9, D, wd, W - 0.01, 0.95, D / 2);
      const cols = ['#e0306a', '#2a4aa0', '#f2f0ea', '#e8792b', '#111', '#2fb3a8', '#f2c14e'];
      [0.02, 0.42, 0.82, 1.22, 1.62, 1.89].forEach((y) => B(g, W, 0.02, D, wd, W / 2, y, D / 2));
      [0.43, 0.83, 1.23, 1.63].forEach((y, r) => { for (let i = 0; i < 9; i++) B(g, 0.05, 0.22 + ((i + r) % 3) * 0.04, D * 0.75, cols[(i + r) % 7], 0.06 + i * 0.065, y + 0.13, D / 2); });
      break;
    }
    case 'desk': {
      B(g, W, 0.03, D, '#f2f2ef', W / 2, 0.75, D / 2);
      [[0.04, 0.04], [W - 0.04, 0.04], [0.04, D - 0.04], [W - 0.04, D - 0.04]].forEach(([a, b]) => B(g, 0.03, 0.74, 0.03, '#ddd', a, 0.37, b));
      const c = B(g, 0.6, 0.42, 0.02, paintingMat(41, '#5a3a6a'), W / 2, 0.98, D - 0.08); c.rotation.x = -0.3;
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
    case 'skate': { const sk = B(g, 0.2, 0.8, 0.03, '#e8792b', W / 2, 0.4, D / 2); sk.rotation.z = 0.15; break; }
    case 'cans': [['#2a6ad0', 0.04, 0.06], ['#111', 0.16, 0.02], ['#e0306a', 0.28, 0.1], ['#9aa0a6', 0.1, 0.2], ['#2fb3a8', 0.26, 0.24]].forEach(([c, a, b]) => Cy(g, 0.032, 0.18, c, a, 0.09, b, { metalness: 0.6, roughness: 0.4 })); break;
    default: return null;
  }
  return g;
}

/* ---------- zombies ---------- */
export function buildZombie(type) {
  const d = ZT[type], s = d.scale;
  const skin = new THREE.MeshStandardMaterial({ color: d.skin, roughness: 0.9 });
  const cloth = new THREE.MeshStandardMaterial({ color: d.col, roughness: 1 });
  const pants = new THREE.MeshStandardMaterial({ color: '#2a2a33', roughness: 1 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2a1a, emissiveIntensity: 4 });
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body); body.scale.setScalar(s);
  const limb = (mat, w, h, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); B(p, w, h, w, mat, 0, -h / 2, 0); return p; };
  const legL = limb(pants, 0.15, 0.82, -0.11, 0.84), legR = limb(pants, 0.15, 0.82, 0.11, 0.84);
  B(body, 0.46, 0.62, 0.26, cloth, 0, 1.14, 0);
  B(body, 0.2, 0.14, 0.27, skin, 0.08, 1.05, 0.005);
  const armL = limb(skin, 0.12, 0.62, -0.3, 1.4), armR = limb(cloth, 0.13, 0.62, 0.3, 1.4);
  const head = new THREE.Group(); head.position.set(0, 1.6, 0.02); body.add(head);
  B(head, 0.27, 0.3, 0.27, skin, 0, 0, 0);
  B(head, 0.29, 0.08, 0.29, '#2a2420', 0, 0.14, -0.01);
  [-0.065, 0.065].forEach((x) => { const e = Sp(head, 0.028, eye, x, 0.03, 0.14); e.castShadow = false; });
  B(head, 0.12, 0.03, 0.01, '#3a0a0a', 0, -0.08, 0.136);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return { root, body, legL, legR, armL, armR, head, mats: [skin, cloth, pants] };
}

/* ---------- pickups ---------- */
export function buildPickup(k) {
  const g = new THREE.Group();
  if (k.gift) { B(g, 0.3, 0.24, 0.3, '#c62a35', 0, 0.12, 0); B(g, 0.06, 0.25, 0.31, '#f2c14e', 0, 0.12, 0); B(g, 0.31, 0.25, 0.06, '#f2c14e', 0, 0.12, 0); }
  else if (k.t === 'med') { B(g, 0.3, 0.2, 0.22, '#f3f3f3', 0, 0.1, 0); B(g, 0.06, 0.16, 0.225, glow(0xe9483b, 1), 0, 0.1, 0); B(g, 0.16, 0.06, 0.225, glow(0xe9483b, 1), 0, 0.1, 0); }
  else { B(g, 0.26, 0.16, 0.18, '#c9522c', 0, 0.08, 0); for (let i = 0; i < 3; i++) Cy(g, 0.025, 0.1, glow(0xf2c14e, 0.8), -0.07 + i * 0.07, 0.2, 0); }
  return g;
}

/* ---------- first-person gun ---------- */
export function buildGun() {
  const g = new THREE.Group();
  const pistol = new THREE.Group(), shotgun = new THREE.Group();
  B(pistol, 0.05, 0.06, 0.24, '#222226', 0, 0, -0.08, { metalness: 0.6, roughness: 0.35 });
  B(pistol, 0.045, 0.13, 0.06, '#18181b', 0, -0.08, 0.01).rotation.x = -0.2;
  B(pistol, 0.07, 0.07, 0.09, '#b88a68', 0, -0.1, 0.05);
  B(shotgun, 0.05, 0.06, 0.6, '#2a2a2e', 0, 0, -0.25, { metalness: 0.6, roughness: 0.35 });
  B(shotgun, 0.06, 0.05, 0.28, '#6b4226', 0, -0.05, -0.2);
  B(shotgun, 0.055, 0.11, 0.24, '#6b4226', 0, -0.06, 0.12);
  B(shotgun, 0.07, 0.07, 0.09, '#b88a68', 0, -0.09, -0.24);
  g.add(pistol, shotgun);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe3a0 }));
  g.add(flash);
  return { g, pistol, shotgun, flash };
}
