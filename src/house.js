// The house: layout, furniture, lights and floor textures, all in "plan pixels".
// 100 plan pixels = 1 metre. x runs front (street) to back (garden), y runs across the house.
export const W = 1200, H = 460, C = 20, GW = W / C, GH = Math.ceil(H / C);
export const S = 0.01; // plan pixels -> metres
export const R = (x, y, w, h, k) => ({ x, y, w, h, k });
export const ST = R(480, 310, 140, 46); // the stairs, same spot on both floors
// The stairs climb from the hall (west end) to the landing (east end).
export const STAIR_PATH = [
  { x: 465, y: 333, f: 0 }, // bottom, in the hall
  { x: 482, y: 333, f: 0, h: 0 },
  { x: 618, y: 333, f: 0, h: 2.8 },
  { x: 655, y: 348, f: 1 }, // top, on the landing
];
export const FLOOR_Y = [0, 2.8], WALL_H = 2.5;

const CREAM = '#eadfca', BLUE = '#8ea7ad', WHITE = '#f0efea';

export const FL = [
  {
    name: 'Downstairs',
    rooms: [
      { n: 'Living room', x: 20, y: 20, w: 420, h: 420, f: 'carpet', wall: CREAM },
      { n: 'Hall', x: 460, y: 300, w: 180, h: 140, f: 'grey', wall: BLUE },
      { n: 'Dining room', x: 460, y: 20, w: 400, h: 260, f: 'lam', wall: CREAM },
      { x: 660, y: 280, w: 200, h: 160, f: 'lam', wall: CREAM },
      { n: 'Kitchen', x: 880, y: 200, w: 300, h: 200, f: 'tile', wall: WHITE },
    ],
    doors: [R(440, 340, 20, 80), R(640, 360, 20, 60), R(860, 220, 20, 160)],
    wins: [
      { r: R(0, 80, 20, 140), tex: 'window-living', h: 1.6 },
      { r: R(0, 340, 20, 80), tex: 'door-front', door: 1 },
      { r: R(860, 40, 20, 120), tex: 'window-dining', h: 1.5 },
      { r: R(1040, 180, 70, 20), tex: 'window-kitchen', h: 1.1, y: 1.45 },
      { r: R(950, 180, 60, 20), door: 1 },
    ],
    furn: [
      R(185, 20, 110, 38, 'chimney'), R(28, 24, 124, 46, 'tv'), R(32, 74, 46, 46, 'tree'), R(305, 20, 125, 22, 'shelves'),
      R(362, 52, 72, 200, 'sofa'), R(140, 352, 72, 70, 'armchair'), R(72, 300, 44, 44, 'side'),
      R(512, 82, 106, 106, 'table'), R(690, 300, 100, 50, 'rack'), R(800, 300, 24, 24, 'vac'), R(805, 45, 40, 125, 'bikes'),
      R(805, 400, 40, 34, 'bins'),
      R(886, 342, 62, 54, 'fridge'), R(1128, 206, 48, 188, 'counterE'), R(952, 350, 176, 46, 'counterS'), R(490, 356, 130, 6, 'stairwall'),
    ],
    leaves: [{ x: 440, y: 420, a: Math.PI, w: 76 }, { x: 660, y: 420, a: 0, w: 56 }],
    decor: [R(186, 70, 112, 58, 'tiger'), R(940, 252, 44, 74, 'kmat'), R(470, 430, 90, 8, 'rad'), R(130, 432, 170, 8, 'rad')],
    // main: the room's ceiling light (casts shadows while you're in that room)
    lights: [
      { x: 230, y: 230, h: 2.42, c: 0xffd6a0, i: 9, main: 'Living room', fix: 'flush' },
      { x: 360, y: 34, h: 1.22, c: 0xff9a40, i: 1.2 },
      { x: 240, y: 70, h: 0.75, c: 0xff6a20, i: 0.9, flicker: 1 },
      { x: 56, y: 98, h: 1.1, c: 0xffc080, i: 0.6, twinkle: 1 },
      { x: 640, y: 150, h: 2.0, c: 0xffd6a0, i: 9, main: 'Dining room', fix: 'pendant' },
      { x: 550, y: 395, h: 2.42, c: 0xffe0b8, i: 5, main: 'Hall', fix: 'globe' },
      { x: 1030, y: 300, h: 2.45, c: 0xfff0dc, i: 8, main: 'Kitchen', fix: 'spots' },
    ],
  },
  {
    name: 'Upstairs',
    rooms: [
      { n: 'Landing', x: 460, y: 300, w: 180, h: 140, f: 'grey', wall: BLUE },
      { x: 640, y: 320, w: 220, h: 60, f: 'grey', wall: BLUE },
      { n: 'Bathroom', x: 880, y: 200, w: 300, h: 200, f: 'btile', wall: '#f3f3f1' },
      { n: 'Bedroom', x: 20, y: 20, w: 420, h: 420, f: 'carpet', wall: '#dcd9d2' },
      { n: 'Studio', x: 460, y: 20, w: 400, h: 260, f: 'carpet', wall: '#ecd9b0' },
    ],
    doors: [R(860, 320, 20, 60), R(440, 366, 20, 66), R(650, 280, 62, 40)],
    wins: [
      { r: R(980, 180, 80, 20), tex: 'window-bath', h: 1.1, y: 1.6 },
      { r: R(0, 140, 20, 140), tex: 'window-bedroom', h: 1.5 },
      { r: R(860, 50, 20, 100), tex: 'window-studio', h: 1.5 },
    ],
    furn: [
      R(480, 356, 140, 5, 'rail'), R(475, 310, 5, 48, 'rail'), R(1092, 206, 82, 188, 'bath'), R(1030, 346, 46, 48, 'toilet'), R(920, 350, 90, 46, 'vanity'),
      R(110, 24, 170, 210, 'bed'), R(46, 26, 44, 44, 'bedside'), R(386, 44, 46, 110, 'drawers'), R(346, 150, 30, 30, 'pbox'),
      R(630, 26, 180, 62, 'futon'), R(834, 160, 22, 96, 'paint'), R(790, 246, 66, 30, 'bookcase'), R(486, 244, 120, 34, 'desk'), R(530, 212, 26, 26, 'chair'),
    ],
    leaves: [{ x: 880, y: 320, a: 0, w: 56 }, { x: 440, y: 432, a: Math.PI, w: 62 }, { x: 712, y: 280, a: -Math.PI / 2, w: 58 }],
    decor: [
      R(1040, 250, 46, 80, 'bmat'), R(560, 428, 60, 8, 'mirror'), R(770, 320, 60, 4, 'art'), R(424, 200, 8, 120, 'rad'), R(292, 252, 30, 20, 'shoes'),
      R(150, 234, 60, 14, 'ypil'), R(470, 30, 380, 240, 'splat'), R(612, 28, 14, 58, 'skate'), R(752, 200, 40, 30, 'cans'),
    ],
    lights: [
      { x: 560, y: 380, h: 2.42, c: 0xffe0b8, i: 5, main: 'Landing', fix: 'globe' },
      { x: 760, y: 350, h: 2.42, c: 0xffe0b8, i: 3, fix: 'flush' },
      { x: 1030, y: 300, h: 2.42, c: 0xf4f6ff, i: 8, main: 'Bathroom', fix: 'flush' },
      { x: 230, y: 230, h: 2.42, c: 0xffd6a0, i: 9, main: 'Bedroom', fix: 'pendant' },
      { x: 225, y: 100, h: 0.7, c: 0x8ab8ff, i: 0.3 },
      { x: 660, y: 150, h: 2.42, c: 0xffd6a0, i: 9, main: 'Studio', fix: 'pendant' },
    ],
  },
];

export const inR = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
export const foot = (x, y) => x < 880 || (y > 180 && y < 420);
export const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export const cell = (x, y) => cl((y / C) | 0, 0, GH - 1) * GW + cl((x / C) | 0, 0, GW - 1);
export const isF = (fl, i, j) => i >= 0 && j >= 0 && i < GW && j < GH && fl.grid[j * GW + i] === 1;

FL.forEach((fl) => {
  fl.grid = new Uint8Array(GW * GH);
  fl.blocked = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const x = i * C + C / 2, y = j * C + C / 2, k = j * GW + i;
      fl.grid[k] = fl.rooms.some((r) => inR(r, x, y)) || fl.doors.some((r) => inR(r, x, y)) ? 1 : 0;
      fl.blocked[k] = !fl.grid[k] || fl.furn.some((s) => x > s.x - 8 && x < s.x + s.w + 8 && y > s.y - 8 && y < s.y + s.h + 8) ? 1 : 0;
    }
});

export function roomAt(fl, x, y) {
  return fl.rooms.find((r) => inR(r, x, y)) || null;
}

/* ---------- collision ---------- */
function pushRect(e, s) {
  const nx = cl(e.x, s.x, s.x + s.w), ny = cl(e.y, s.y, s.y + s.h), dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy);
  if (d >= e.r) return;
  if (d > 0.001) { e.x = nx + (dx / d) * e.r; e.y = ny + (dy / d) * e.r; return; }
  const l = e.x - s.x, r = s.x + s.w - e.x, t = e.y - s.y, b = s.y + s.h - e.y, m = Math.min(l, r, t, b);
  if (m === l) e.x = s.x - e.r; else if (m === r) e.x = s.x + s.w + e.r; else if (m === t) e.y = s.y - e.r; else e.y = s.y + s.h + e.r;
}
export function push(e) {
  const fl = FL[e.f];
  for (const s of fl.furn) pushRect(e, s);
  for (let j = Math.floor((e.y - e.r) / C); j <= Math.floor((e.y + e.r) / C); j++)
    for (let i = Math.floor((e.x - e.r) / C); i <= Math.floor((e.x + e.r) / C); i++)
      if (!isF(fl, i, j)) pushRect(e, { x: i * C, y: j * C, w: C, h: C });
}
export const inWall = (f, x, y) => !isF(FL[f], Math.floor(x / C), Math.floor(y / C));

/* ---------- floor textures ---------- */
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const setSeed = (s) => { seed = s; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function fl_(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function circ(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); }

function floorFill(g, r) {
  g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
  const f = r.f;
  if (f === 'carpet' || f === 'grey') {
    fl_(g, r.x, r.y, r.w, r.h, f === 'carpet' ? '#bdb19b' : '#7f786d');
    for (let i = 0; i < (r.w * r.h) / 60; i++) fl_(g, r.x + rnd() * r.w, r.y + rnd() * r.h, 1.4, 1.4, rnd() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.13)');
  } else if (f === 'lam') {
    fl_(g, r.x, r.y, r.w, r.h, '#43291c');
    for (let y = r.y; y < r.y + r.h; y += 20) {
      fl_(g, r.x, y, r.w, 20, rnd() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,210,170,.05)');
      for (let k = 0; k < 3; k++) fl_(g, r.x, y + 4 + rnd() * 12, r.w, 0.8, 'rgba(0,0,0,.25)');
      fl_(g, r.x, y, r.w, 1.2, 'rgba(0,0,0,.45)');
      let x = r.x - rnd() * 200;
      while (x < r.x + r.w) { x += 140 + rnd() * 120; fl_(g, x, y, 1.2, 20, 'rgba(0,0,0,.45)'); }
    }
  } else {
    const tw = f === 'tile' ? 40 : 60, th = f === 'tile' ? 40 : 30;
    fl_(g, r.x, r.y, r.w, r.h, '#16171a');
    for (let y = r.y, n = 0; y < r.y + r.h; y += th, n++)
      for (let x = r.x - (f === 'btile' && n % 2 ? 30 : 0); x < r.x + r.w; x += tw) fl_(g, x + 1, y + 1, tw - 2, th - 2, rnd() < 0.5 ? '#2b2c31' : '#303238');
  }
  g.restore();
}
function drawDecor(g, s) {
  const { x, y, w, h, k } = s;
  if (k === 'tiger') {
    rr(g, x + 18, y + 6, w - 36, h - 12, 8); g.fillStyle = '#e6d8bf'; g.fill();
    rr(g, x, y + 14, 22, 30, 6); g.fill(); rr(g, x + w - 22, y + 14, 22, 30, 6); g.fill();
    for (let i = 0; i < 6; i++) fl_(g, x + 26 + i * 11, y + 10 + (i % 2) * 4, 6, h - 24, i % 2 ? '#7d2633' : '#9a5a48');
    [[8, 24], [8, 34], [w - 8, 24], [w - 8, 34]].forEach(([a, b]) => circ(g, x + a, y + b, 2.4, '#5a5ad0'));
  } else if (k === 'kmat') { fl_(g, x, y, w, h, '#d9663a'); for (let i = 4; i < h; i += 8) fl_(g, x, y + i, w, 3, '#f0a070'); }
  else if (k === 'bmat') { rr(g, x, y, w, h, 8); g.fillStyle = '#6f8fb0'; g.fill(); fl_(g, x + 6, y + h - 14, w - 12, 3, '#e0e6ee'); }
  else if (k === 'shoes') { rr(g, x, y, 13, 20, 5); g.fillStyle = '#111'; g.fill(); rr(g, x + 16, y + 2, 13, 20, 5); g.fill(); }
  else if (k === 'ypil') { rr(g, x, y, w, h, 5); g.fillStyle = '#e3b830'; g.fill(); }
  else if (k === 'splat') { seed = 77; const cs = ['#e0306a', '#2fb3a8', '#3a6ad0', '#f2c14e', '#7a2a5a']; for (let i = 0; i < 160; i++) circ(g, x + rnd() * w, y + rnd() * h, 0.8 + rnd() * 2.4, cs[i % 5]); }
}
// Draws one floor's floor plan (floors, rugs, paint splatter) for use as a texture and minimap.
export function drawFloorTexture(f, canvas, px = 2) {
  const fl = FL[f], g = canvas.getContext('2d');
  canvas.width = W * px; canvas.height = H * px;
  seed = 7 + f;
  g.setTransform(px, 0, 0, px, 0, 0);
  fl_(g, 0, 0, W, H, '#0c0d10');
  fl.rooms.forEach((r) => floorFill(g, r));
  fl.doors.forEach((d) => {
    const r = fl.rooms.find((r) => inR(r, d.x - 12, d.y + d.h / 2) || inR(r, d.x + d.w / 2, d.y - 12)) || fl.rooms[0];
    floorFill(g, { ...d, f: r.f });
  });
  fl.decor.forEach((s) => drawDecor(g, s));
  if (f === 1) { fl_(g, ST.x, ST.y, ST.w, ST.h, '#08090c'); }
  return g;
}
