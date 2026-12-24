import { Vox, hash, mul, L, R, GLOW } from './vox.js';
const n = (c, k = 0.14) => (x, y, z) => mul(c, 1 - k / 2 + k * hash(x, y, z));
const plank = (c) => (x, y, z) => mul(c, z % 5 === 0 ? 0.72 : 0.92 + 0.14 * hash(x >> 3, y >> 3, z / 5 | 0));
const WOOD = 0x6b4630, DARK = 0x3d2a22, STONE = 0x7d7f86, PLASTER = 0xb9ab8c, THATCH = 0xa98a4c, TILE = 0x4d5a63;

// 双坡顶，屋脊沿 x；前坡朝画面左下
function gable(v, x0, y0, x1, y1, z, s, col, wall, gap) {
  const top = Math.floor((y1 - y0) / 2 * s);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const front = y > (y0 + y1) / 2, k = Math.min(y - y0, y1 - y), t = z + Math.min(top, Math.floor(k * s));
    if (wall && x > x0 + 1 && x < x1 - 1 && k > 1) for (let q = z; q < t; q++) v.set(x, y, q, wall(x, y, q));
    if (gap && gap(x, y)) { continue; }
    const c = mul(col, (x % 4 === 0 ? 0.8 : 1) * (0.9 + 0.2 * hash(x >> 1, y, 5)));
    for (let q = Math.max(0, t - 1); q <= t; q++) v.set(x, y, q, c, front ? L : R);
  }
  for (let x = x0 - 1; x <= x1 + 1; x++) v.box(x, (y0 + y1) >> 1, z + top, x, (y0 + y1 + 1) >> 1, z + top + 2, mul(col, 0.7));
}
function timber(x0, y0, x1, y1, z1, base = PLASTER) {
  return (x, y, z) => {
    const e = (x - x0) % 12 < 2 && (y === y1 || y === y0) || (y - y0) % 12 < 2 && (x === x1 || x === x0) || z > z1 - 2 || z < 2 || x > x1 - 2 && y > y1 - 2;
    return e ? mul(WOOD, 0.85 + 0.2 * hash(x, y, z >> 2)) : mul(base, 0.9 + 0.14 * hash(x >> 1, y >> 1, z >> 1));
  };
}
const M = {
  // —— 破庙 ——
  wallX(seed) { // 沿 x 的后墙（一格）
    const v = new Vox(16, 4, 48);
    v.box(0, 0, 0, 15, 3, 40, (x, y, z) => z > 30 + 9 * hash(x >> 2, seed, 3) && seed % 3 === 1 ? -1 : z < 7 ? mul(STONE, (z % 4 === 0 ? 0.7 : 1) * (0.85 + .2 * hash((x + (z >> 2) * 3) >> 2, z >> 2, seed))) : x < 2 ? WOOD : mul(0x8d7c66, 0.8 + 0.22 * hash(x >> 1, seed, z >> 2)));
    return v;
  },
  wallY(seed) {
    const v = new Vox(4, 16, 48);
    v.box(0, 0, 0, 3, 15, 40, (x, y, z) => z > 28 + 9 * hash(y >> 2, seed, 4) && seed % 3 === 0 ? -1 : z < 7 ? mul(STONE, (z % 4 === 0 ? 0.7 : 1) * (0.85 + .2 * hash((y + (z >> 2) * 3) >> 2, z >> 2, seed))) : y < 2 ? WOOD : mul(0x8d7c66, 0.8 + 0.22 * hash(y >> 1, seed, z >> 2)));
    return v;
  },
  pillar(broken) { const v = new Vox(6, 6, 50), h = broken ? 17 : 46; v.box(0, 0, 0, 5, 5, 3, n(STONE)); v.box(1, 1, 4, 4, 4, h, (x, y, z) => broken && z > h - 4 * hash(x, y) ? -1 : mul(0x7a3428, 0.75 + 0.35 * hash(x, y, z >> 3))); return v; },
  statue() {
    const v = new Vox(30, 20, 50), g = 0x9a7a3a;
    v.box(0, 0, 0, 29, 19, 6, n(STONE)).box(3, 2, 7, 26, 17, 10, n(0x6d3a2c));
    const c = (x, y, z) => mul(g, 0.7 + 0.45 * hash(x >> 1, y >> 1, z >> 1));
    v.ball(15, 9, 14, 11, 7, 4, c).ball(15, 8, 23, 7, 5, 10, c).ball(15, 8, 37, 4.5, 4.5, 5, c).ball(15, 8, 43, 2, 2, 2.4, c);
    v.ball(7, 12, 18, 3, 3, 6, c).ball(23, 12, 18, 3, 3, 6, c);
    v.box(13, 12, 37, 13, 13, 37, 0x2a1b14).box(17, 12, 37, 17, 13, 37, 0x2a1b14); return v;
  },
  brazier() { const v = new Vox(12, 12, 9); v.ball(5.5, 5.5, 3, 6, 6, 4, n(0x55565c, .3)); v.box(2, 2, 5, 9, 9, 8, (x, y) => (x - 5.5) ** 2 + (y - 5.5) ** 2 < 14 ? (hash(x, y) > .5 ? 0xff8a2a : 0x40201a) : -1, GLOW); return v; },
  straw() { const v = new Vox(26, 14, 4); v.box(0, 0, 0, 25, 13, 3, (x, y, z) => hash(x >> 2, y, z) > 0.12 + z * 0.24 ? mul(0xa58d4e, 0.75 + .4 * hash(x >> 2, y)) : -1); return v; },
  rubble(s) { const v = new Vox(16, 16, 9); for (let i = 0; i < 6; i++) v.ball(3 + 10 * hash(i, s), 3 + 10 * hash(i, s, 2), 1, 2 + 2 * hash(i, s, 3), 2.5, 2 + 3 * hash(i, s, 4), n(i % 2 ? STONE : 0x6a5647), .3); return v; },
  // —— 草木 ——
  pine(s) {
    const v = new Vox(24, 24, 62), c = [0x2f5641, 0x36604a, 0x2a4c40][s % 3];
    v.box(11, 11, 0, 12, 12, 16, DARK);
    for (let z = 10; z < 60; z++) { const q = (z - 10) % 11, r = (1 - (z - 10) / 52) * 11 * (1 - q / 22) + .5; for (let x = 0; x < 24; x++) for (let y = 0; y < 24; y++) { const d = Math.hypot(x - 11.5, y - 11.5); if (d < r - 1.6 * hash(x, y, z + s)) v.set(x, y, z, mul(c, 0.75 + 0.3 * hash(x, y, z) + (q < 2 ? -.2 : .05))); } } return v;
  },
  tree(s) {
    const v = new Vox(30, 30, 52), c = [0x567a3c, 0x6b8a42, 0x4c7044][s % 3];
    for (let z = 0; z < 26; z++) v.box(14, 14, z, 16, 16, z, n(0x5b4031));
    const f = (x, y, z) => mul(c, 0.68 + (z - 20) / 70 + 0.26 * hash(x >> 1, y >> 1, z >> 1));
    v.ball(15, 15, 34, 12, 12, 10, f, .35).ball(9, 18, 28, 8, 8, 6, f, .35).ball(21, 13, 30, 8, 8, 7, f, .35).ball(15, 14, 42, 8, 8, 7, f, .35); return v;
  },
  plum(s) {
    const v = new Vox(26, 26, 42);
    for (let z = 0; z < 24; z++) { const k = Math.round(Math.sin(z / 6) * 2); v.box(12 + k, 12, z, 13 + k, 13, z, 0x4a3530); if (z > 13) { v.set(13 + (z - 13), 13, z, 0x4a3530); v.set(12 - (z - 13), 14, z, 0x4a3530); v.set(13, 13 + (z - 13), z, 0x4a3530); } }
    const f = (x, y, z) => hash(x >> 1, y >> 1, (z >> 1) + s) > .5 ? mul([0xe9a0ad, 0xf3c3c6, 0xd98395][(hash(x, y, z) * 3) | 0], 1) : -1;
    for (const [a, b, c, r] of [[13, 13, 29, 8], [21, 12, 26, 5], [5, 14, 26, 5], [13, 21, 26, 5]]) for (let x = a - r; x <= a + r; x++) for (let y = b - r; y <= b + r; y++) for (let z = c - r; z <= c + r; z++) if ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < r * r) { const q = f(x, y, z); if (q >= 0) v.set(x, y, z, q); } return v;
  },
  bamboo(s) {
    const v = new Vox(20, 20, 66);
    for (let i = 0; i < 6; i++) { const x = 2 + (hash(i, s) * 15 | 0), y = 2 + (hash(i, s, 1) * 15 | 0), h = 38 + (hash(i, s, 2) * 26 | 0), g = [0x6d9447, 0x5d8440, 0x86a552][i % 3];
      for (let z = 0; z < h; z++) { const k = z > h - 12 ? (z - h + 12) >> 2 : 0; v.set(x + k, y, z, z % 8 === 0 ? mul(g, .65) : g); if (z > 16 && hash(z, i, s) > .52) { const a = hash(z, i, 3) * 6.3; for (let q = 1; q < 6; q++) v.set(Math.round(x + k + Math.cos(a) * q), Math.round(y + Math.sin(a) * q), z - (q >> 1), mul(0x6f9a4a, .75 + .5 * hash(q, z, i))); } } } return v;
  },
  bush(s) { const v = new Vox(14, 14, 11); v.ball(7, 7, 4, 6, 6, 6, (x, y, z) => hash(x, y, z + s) > .95 ? 0xe8d07a : mul(0x55793f, .7 + z / 22 + .3 * hash(x >> 1, y >> 1, z >> 1)), .4); return v; },
  rock(s) { const v = new Vox(18, 18, 16); const f = (x, y, z) => mul(z > 8 && hash(x >> 1, y >> 1, 9) > .6 ? 0x5f7350 : STONE, .8 + .28 * hash(x >> 1, y >> 1, z >> 1)); v.ball(8, 9, 2, 7, 7, 7 + 5 * hash(s), f, .15).ball(13, 11, 1, 4, 4, 5, f, .15); return v; },
  // —— 药园 ——
  hut() {
    const v = new Vox(50, 42, 54); v.box(3, 4, 0, 46, 37, 2, n(STONE));
    const w = timber(5, 6, 44, 35, 24); v.box(5, 6, 3, 44, 35, 24, (x, y, z) => x > 6 && x < 43 && y > 7 && y < 34 ? -1 : w(x, y, z));
    v.box(20, 35, 3, 29, 35, 19, plank(0x4a3024)); v.box(18, 35, 3, 19, 36, 21, DARK).box(30, 35, 3, 31, 36, 21, DARK).box(18, 35, 20, 31, 36, 21, DARK);
    v.box(8, 35, 11, 15, 35, 18, (x, y, z) => x % 3 === 2 || z % 4 === 2 ? DARK : 0xf0c070, GLOW).box(35, 35, 11, 42, 35, 18, (x, y, z) => x % 3 === 1 || z % 4 === 2 ? DARK : 0xf0c070, GLOW);
    v.box(44, 16, 11, 44, 25, 18, (x, y, z) => y % 3 === 1 || z % 4 === 2 ? DARK : 0xf0c070, GLOW);
    gable(v, 1, 0, 48, 41, 23, 1.0, THATCH, (x, y, z) => mul(PLASTER, .9), (x, y) => hash(x >> 2, y >> 2, 8) > .985); return v;
  },
  furnace() {
    const v = new Vox(20, 20, 34), b = (x, y, z) => mul(0x8a6a35, .65 + .5 * hash(x >> 1, y >> 1, z >> 1));
    v.box(1, 1, 0, 18, 18, 3, n(STONE)); for (const [x, y] of [[4, 4], [14, 4], [4, 14], [14, 14]]) v.box(x, y, 4, x + 1, y + 1, 9, b);
    v.ball(9.5, 9.5, 15, 8, 8, 7, b).ball(9.5, 9.5, 22, 5, 5, 4, b).ball(9.5, 9.5, 28, 2, 2, 3, b); v.box(1, 9, 19, 2, 10, 25, b).box(17, 9, 19, 18, 10, 25, b);
    v.box(7, 17, 12, 12, 18, 17, (x, y, z) => hash(x, z) > .3 ? 0xff9a3a : 0xffd070, GLOW); return v;
  },
  well() {
    const v = new Vox(20, 20, 34); for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) { const d = Math.hypot(x - 9.5, y - 9.5); if (d < 8.5 && d > 5.6) v.box(x, y, 0, x, y, 7, n(STONE, .3)); else if (d <= 5.6) v.set(x, y, 3, 0x2e5568); }
    v.box(2, 9, 8, 3, 10, 26, WOOD).box(16, 9, 8, 17, 10, 26, WOOD).box(2, 9, 21, 17, 9, 22, DARK).box(9, 9, 12, 9, 9, 21, 0xb7a27a).box(8, 8, 9, 11, 11, 13, plank(WOOD)); gable(v, 0, 3, 19, 16, 25, .8, THATCH); return v;
  },
  stall() {
    const v = new Vox(34, 20, 36); v.box(2, 6, 0, 31, 14, 10, plank(0x7d5435)); v.box(1, 5, 11, 32, 15, 11, 0x9a6c43);
    for (const x of [1, 31]) for (const y of [3, 16]) v.box(x, y, 0, x + 1, y + 1, 26, WOOD);
    for (let x = 0; x < 34; x++) for (let y = 0; y < 20; y++) { const z = 28 - Math.floor(y / 3); v.set(x, y, z, x % 8 < 4 ? 0xb5473c : 0xe3d3b0, L); if (y === 19) v.set(x, y, z - 1 - (x % 4 < 2 ? 1 : 0), x % 8 < 4 ? 0x9a382f : 0xcdbb95); }
    for (const [x, c] of [[6, 0x6fae6a], [14, 0xd25a40], [22, 0x7f78c4]]) v.ball(x + 1, 10, 12, 3, 3, 2, n(c, .4)); return v;
  },
  fenceX() { const v = new Vox(16, 3, 15); for (const x of [0, 8]) v.box(x, 1, 0, x + 1, 2, 14, n(WOOD, .3)); v.box(0, 1, 5, 15, 1, 6, 0x85603f).box(0, 1, 10, 15, 1, 11, 0x85603f); return v; },
  fenceY() { const v = new Vox(3, 16, 15); for (const y of [0, 8]) v.box(1, y, 0, 2, y + 1, 14, n(WOOD, .3)); v.box(1, 0, 5, 1, 15, 6, 0x85603f).box(1, 0, 10, 1, 15, 11, 0x85603f); return v; },
  lantern() { const v = new Vox(10, 6, 36); v.box(1, 2, 0, 2, 3, 33, WOOD).box(1, 2, 32, 8, 3, 33, WOOD).box(7, 2, 30, 7, 2, 31, DARK).box(5, 1, 22, 9, 5, 29, (x, y, z) => z === 22 || z === 29 ? 0x5a2a20 : 0xffb455, GLOW); return v; },
  soil(wet) { const v = new Vox(16, 16, 3), c = wet ? 0x493126 : 0x7c5b40; v.box(0, 0, 0, 15, 15, 1, (x, y) => mul(c, (y % 5 < 2 ? .78 : 1.06) * (.9 + .2 * hash(x, y)))); for (let i = 0; i < 16; i++) { v.set(i, 15, 1, 0x5d4330); v.set(15, i, 1, 0x5d4330); } return v; },
  herb(kind, stage) {
    const v = new Vox(16, 16, 24), G = [0x6fae6a, 0x7d9a45, 0x5b7f7a, 0x6d9447, 0x7fa9a0, 0x8a9a4a, 0x7a4a3a, 0x6f9a5a, 0x9a7a3a, 0x5fa08a][kind], F = [0xcdf5ee, 0xff6a3c, 0x9b8cff, 0xe8d08a, 0xe6f8ff, 0xfff07a, 0xe03a4a, 0xffa8d8, 0xffc84a, 0xd8fff4][kind], gl = stage === 3 ? GLOW : 0;
    [[3, 3], [10, 4], [4, 10], [11, 11], [7, 7]].forEach(([x, y], i) => {
      const h = [2, 5, 8, [10, 10, 10, 7, 5, 15, 5, 9, 13, 11][kind]][stage] + (hash(i, kind) * 3 | 0);
      for (let z = 1; z < h; z++) v.set(x, y, z, mul(G, .75 + z / 22));
      if (stage) for (let q = 1; q <= 1 + stage; q++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (kind === 1 && q > 2) continue; const z = kind === 0 ? h - 1 - (q >> 1) + (q === 1 ? 1 : 0) : 2 + q + (kind === 2 ? q : 0); v.set(x + a * q, y + b * q, Math.max(1, z), mul(G, .85 + .3 * hash(q, a, i))); }
      if (stage >= 2) { const r = stage === 3 ? 1 : 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = 0; c <= r + 1; c++) if (Math.abs(a) + Math.abs(b) < 2) v.set(x + a, y + b, h + c, c ? F : mul(F, .8), gl); }
    }); return v;
  },
  ash() { const v = new Vox(16, 16, 5); v.box(0, 0, 0, 15, 15, 1, (x, y) => mul(0x2d2624, .8 + .5 * hash(x, y))); for (let i = 0; i < 9; i++) v.box(hash(i) * 14 | 0, hash(i, 2) * 14 | 0, 2, hash(i) * 14 | 0, hash(i, 2) * 14 | 0, 2 + hash(i, 3) * 3 | 0, 0x1c1817); return v; },
  grave() { const v = new Vox(20, 20, 18); v.ball(10, 8, 0, 9, 7, 7, n(0x6b5138, .3), .1); v.box(7, 15, 0, 13, 16, 14, plank(0x8b6a47)); return v; },
  crate() { const v = new Vox(12, 12, 11); v.box(0, 0, 0, 11, 11, 10, (x, y, z) => x < 1 || x > 10 || y > 10 || z > 9 || z < 1 ? mul(WOOD, .8) : mul(0x93683f, z % 4 ? 1 : .8)); return v; },
  jar() { const v = new Vox(10, 10, 14); v.ball(4.5, 4.5, 5, 4.6, 4.6, 6, n(0x6f4436, .3)); v.box(3, 3, 10, 6, 6, 12, 0xa03a30); return v; },
};
// —— 中式建筑生成器：AI 新创的建筑也只用这些零件 ——
const RC = { thatch: 0xa98a4c, dark: 0x4d5a63, blue: 0x3f6a8c, gold: 0xc9983a, red: 0x9a4034, green: 0x4f8068, purple: 0x6a4f86, white: 0xc8ccd0, black: 0x34343e }, WC = { white: 0xd9d2c0, plaster: 0xb9ab8c, red: 0x9a3f34, wood: 0x8a6243, stone: 0x85878c, black: 0x4a4650 };
function curved(v, x0, y0, x1, y1, z, col, hip, rise = .62) { // 起翘飞檐
  const c = mul(col, 1), my = (y0 + y1) / 2;
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const ex = Math.min(x - x0, x1 - x), ey = Math.min(y - y0, y1 - y), k = hip ? Math.min(ex, ey) : ey, t = Math.floor(k * rise + k * k * .012 + Math.max(0, 5 - (ex + ey) * .7)), front = hip && ex < ey ? (x > (x0 + x1) / 2 ? R : L) : y > my ? L : R;
    const rib = (front === R && hip ? y : x) % 4 === 0, q = mul(c, (rib ? .74 : 1) * (.9 + .16 * hash(x >> 1, y >> 1, 5)) * (k < 1 ? .7 : 1)); v.set(x, y, z + t, q, front); if (t > 0) v.set(x, y, z + t - 1, q, front); if (!hip && ex < 2) for (let i = 0; i < t; i++) v.set(x, y, z + i, 0x6b4630);
    if (!hip && ex >= 2) for (let i = 0; i < t - 1; i++) v.set(x, y, z + i, 0xb9ab8c);
  }
  const top = Math.min(x1 - x0, y1 - y0) / 2, h = Math.floor(top * rise + top * top * .012), a = hip ? Math.floor(x0 + top) : x0; for (let x = a; x <= (hip ? x1 - Math.floor(top) : x1); x++) v.box(x, Math.floor(my), z + h, x, Math.ceil(my), z + h + 2, mul(col, .62)); for (const x of [a, hip ? x1 - Math.floor(top) : x1]) v.box(x, Math.floor(my), z + h + 2, x, Math.ceil(my), z + h + 5, mul(col, .8)); return h;
}
M.hall = (spec) => {
  const o = JSON.parse(spec), N = 48, W = Math.max(o.w, o.w > 48 ? 64 : N), D = o.d > 48 ? 64 : o.w > 48 ? 60 : N, fl = o.fl || 1, v = new Vox(W + 4, D + 4, 18 + fl * (o.h + 9) + Math.ceil(o.d * .55) + 8), rc = RC[o.roof] || o.roof || RC.dark, wc = WC[o.wall] || o.wall || WC.white, x0 = (W - o.w) >> 1, y0 = ((D - o.d) >> 1) - 1; let z = 0;
  if (o.plat) { v.box(x0 - 3, y0 - 3, 0, x0 + o.w + 2, y0 + o.d + 2, 5, (x, y, q) => mul(0x9a9a96, (q === 5 ? 1.08 : (x + (q >> 1) * 4) % 8 === 0 || q % 2 === 0 ? .8 : 1) * (.92 + .14 * hash(x, y, q)))); const c = x0 + (o.w >> 1); for (let i = 0; i < 3; i++) v.box(c - 6, y0 + o.d + 3 + i, 0, c + 6, y0 + o.d + 3 + i, 4 - i * 2, 0xb0b0aa); z = 6; } else { v.box(x0 - 1, y0 - 1, 0, x0 + o.w, y0 + o.d, 1, n(STONE)); z = 2; }
  let ax = x0 + 4, ay = y0 + 4, bx = x0 + o.w - 5, by = y0 + o.d - 5; const lit = 0xf4c878;
  for (let f = 0; f < fl; f++) { const h = o.h - f * 2, zt = z + h; v.box(ax, ay, z, bx, by, zt, (x, y, q) => { if (x > ax + 1 && x < bx - 1 && y > ay + 1 && y < by - 1) return -1; const post = (x - ax) % 11 < 2 || (y - ay) % 11 < 2 || x >= bx - 1 && y >= by - 1; if (post) return mul(o.wall === 'red' ? 0x5a2a24 : 0x7a3a2c, .9 + .2 * hash(x, y, q >> 2)); if (q > zt - 2) return 0x54463a; if (o.open && f === 0 && q > z + 4 && y > by - 2) return -1; return mul(wc, q < z + 3 ? .7 : .92 + .12 * hash(x >> 1, y >> 1, q >> 1)); });
    if (o.open && f === 0) v.box(ax + 2, by - 4, z + 1, bx - 2, by - 4, zt - 1, 0x3a2a24); const mid = (ax + bx) >> 1; if (f === 0) { v.box(mid - 5, by, z, mid + 5, by, z + Math.min(12, h - 3), (x, y, q) => x === mid || q % 5 === 4 ? 0x2c1c18 : 0x5d3427); }
    for (let x = ax + 3; x < bx - 5; x += 11) { if (f === 0 && Math.abs(x + 3 - mid) < 9) continue; v.box(x, by, z + 5, x + 6, by, z + 10, (a, b, q) => (a - x) % 3 === 2 || q % 3 === 0 ? 0x4a2c20 : lit, GLOW); } for (let y = ay + 3; y < by - 5; y += 11) v.box(bx, y, z + 5, bx, y + 6, z + 10, (a, b, q) => (b - y) % 3 === 2 || q % 3 === 0 ? 0x4a2c20 : lit, GLOW);
    const last = f === fl - 1, hip = o.shape !== 'gable' || !last, e = 5, sub = last ? null : 1; if (last) z = zt + 1 + curved(v, ax - e, ay - e, bx + e, by + e, zt + 1, rc, hip, o.shape === 'pagoda' ? .9 : .62); else { for (let x = ax - e; x <= bx + e; x++) for (let y = ay - e; y <= by + e; y++) { const ex = Math.min(x - ax + e, bx + e - x), ey = Math.min(y - ay + e, by + e - y), k = Math.min(ex, ey); if (k > 8) continue; const t = Math.floor(k * .6 + Math.max(0, 4 - (ex + ey) * .7)), F = ex < ey ? (x > mid ? R : L) : y > (ay + by) / 2 ? L : R; v.box(x, y, zt + 1 + Math.max(0, t - 1), x, y, zt + 1 + t, mul(rc, ((ex < ey ? y : x) % 4 === 0 ? .74 : 1) * (k < 1 ? .7 : 1)), F); } z = zt + 6; ax += 4; ay += 4; bx -= 4; by -= 4; } }
  const fy = y0 + o.d - 1, fx = x0 + o.w - 1, gz = o.plat ? 6 : 2; if (o.lamp) for (const x of [x0 + 5, fx - 6]) { v.box(x, fy + 1, gz + o.h - 6, x + 3, fy + 3, gz + o.h - 2, 0xe8482e, GLOW); v.set(x + 1, fy + 2, gz + o.h - 7, 0xffd873); }
  if (o.banner) { v.box(fx + 1, fy - 3, 0, fx + 1, fy - 3, 26, WOOD); v.box(fx + 1, fy - 2, 10, fx + 1, fy + 3, 24, (x, y, q) => q % 6 === 0 ? mul(o.banner, .7) : o.banner); } if (o.flag) { v.box(x0, fy + 1, 0, x0, fy + 1, 38, WOOD); v.box(x0 + 1, fy + 1, 26, x0 + 11, fy + 1, 36, (x, y, q) => (x + q) % 9 === 0 ? mul(o.flag, .75) : o.flag); }
  if (o.chim) v.box(fx - 9, y0 + 9, 14, fx - 6, y0 + 12, gz + o.h + 20, n(0x77706a, .3)); (o.deco || []).slice(0, 4).forEach((d, i) => DECO[d] && DECO[d](v, i % 2 ? fx - 11 : x0 + 1 + i * 6, Math.min(D - 6, fy - 2 + 3)));
  return v;
};
const DECO = { jar: (v, x, y) => v.ball(x + 4, y, 4, 3.6, 3.6, 5, n(0x6f4436, .3)), rack: (v, x, y) => { v.box(x, y, 0, x, y, 12, WOOD).box(x + 9, y, 0, x + 9, y, 12, WOOD).box(x, y, 10, x + 9, y, 10, WOOD); for (let i = 2; i < 9; i += 3) v.box(x + i, y + 1, 1, x + i, y + 1, 14, 0xc8ccd4); }, anvil: (v, x, y) => v.box(x + 2, y - 1, 0, x + 5, y + 2, 3, 0x5b4031).box(x, y - 1, 4, x + 8, y + 1, 6, 0x5a5e68), drum: (v, x, y) => v.ball(x + 4, y, 7, 5, 3, 5, 0xa8323a).box(x + 4, y, 0, x + 5, y, 3, WOOD), tree: (v, x, y) => { v.box(x + 4, y, 0, x + 5, y, 12, 0x4a3530); v.ball(x + 5, y, 17, 7, 5, 6, (a, b, c) => mul(0x6b8a42, .7 + .5 * hash(a >> 1, b >> 1, c >> 1)), .35); }, crate: (v, x, y) => v.box(x, y - 3, 0, x + 6, y + 2, 6, (a, b, q) => q % 3 ? 0x93683f : 0x6b4a2c), logs: (v, x, y) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) v.box(x, y - 5 + j * 3 + i, i * 3, x + 13, y - 3 + j * 3 + i, i * 3 + 2, (a) => a > x + 12 ? 0xcaa06a : 0x7a5236); }, censer: (v, x, y) => { v.ball(x + 5, y, 6, 4.5, 3.5, 3.5, 0x8a6a35); for (const i of [2, 7]) v.box(x + i, y, 0, x + i, y, 3, 0x6d5228); v.box(x + 5, y, 9, x + 5, y, 13, 0xff8a4a, GLOW); }, dummy: (v, x, y) => v.box(x + 3, y, 0, x + 4, y + 1, 13, 0xa58d4e).box(x, y, 8, x + 8, y, 9, 0x8a6a45), furnace: (v, x, y) => { v.ball(x + 5, y, 6, 4.5, 4, 5, 0x8a6a35); v.box(x + 3, y + 3, 4, x + 6, y + 4, 7, 0xff9a3a, GLOW); }, crystal: (v, x, y) => { for (let i = 0; i < 14; i++) v.box(x + 3 + (i >> 3), y - 1, i, x + 6 - (i >> 2), y + 1, i, i % 3 ? 0x8ff0d0 : 0xe8fff6, GLOW); }, bell: (v, x, y) => { v.box(x, y, 0, x, y, 15, WOOD).box(x + 9, y, 0, x + 9, y, 15, WOOD).box(x, y, 15, x + 9, y, 16, WOOD); v.ball(x + 5, y, 9, 3, 2.6, 4, 0xa88438); }, statue: (v, x, y) => v.box(x + 1, y - 2, 0, x + 7, y + 2, 4, STONE).ball(x + 4, y, 10, 3, 2, 6, n(0x9a9a92)), stove: (v, x, y) => v.box(x, y - 3, 0, x + 8, y + 2, 7, n(0x77706a)).box(x + 3, y + 2, 1, x + 5, y + 2, 4, 0xff8a3a, GLOW), well: (v, x, y) => v.ball(x + 4, y, 2, 4, 4, 4, n(STONE)) };
export const DECOS = Object.keys(DECO), ROOFS = Object.keys(RC), WALLS = Object.keys(WC);
Object.assign(M, {
  farm(s) { const v = new Vox(52, 46, 14), c = [0x9cc25a, 0x7ba845, 0xe0b84a, 0xb8a888][s]; v.box(0, 0, 0, 51, 45, 0, (x, y) => mul(0x6b4d36, y % 5 < 2 ? .8 : 1)); if (s < 3) for (let x = 1; x < 51; x++) for (let y = 1; y < 45; y += 1) if (y % 5 < 3 && x % 26 !== 0 && hash(x, y) > .25) { const h = [3, 6, 9][s]; for (let z = 1; z < h + hash(x, y, 2) * 2; z++) v.set(x, y, z, mul(c, .72 + z / 22 + .2 * hash(x, y, z))); } if (s === 2) for (const [x, y] of [[8, 12], [34, 30]]) v.box(x, y, 0, x, y, 13, WOOD); return v; },
  pond() { const v = new Vox(48, 42, 10); for (let x = 0; x < 48; x++) for (let y = 0; y < 42; y++) { const d = ((x - 23.5) / 23) ** 2 + ((y - 20.5) / 20) ** 2; if (d > 1) continue; if (d > .82) v.box(x, y, 0, x, y, 1 + 2 * hash(x >> 2, y >> 2), n(STONE, .3)); else v.set(x, y, 0, hash(x >> 1, y >> 2) > .85 ? 0x7fb7d0 : 0x3f7a94); } for (let i = 0; i < 9; i++) { const x = 9 + hash(i) * 30, y = 9 + hash(i, 2) * 24; v.ball(x, y, 1, 3, 3, .6, 0x5f9a56); if (i % 3 === 0) v.ball(x, y, 3, 1.6, 1.6, 2, 0xf3a8c0); } v.box(30, 34, 1, 34, 45, 2, plank(0x8a6243)); return v; },
  gate() { const v = new Vox(52, 12, 52), p = 0x9a3f34; for (const x of [4, 16, 34, 46]) v.box(x, 4, 0, x + 2, 7, x === 4 || x === 46 ? 24 : 34, p).box(x - 1, 3, 0, x + 3, 8, 4, n(STONE)); v.box(2, 5, 22, 50, 6, 25, 0x5a2a24).box(14, 5, 30, 38, 6, 34, 0x5a2a24).box(20, 7, 25, 32, 7, 30, (x, y, z) => (x % 5 === 1 || z === 27) ? 0xffd873 : 0x26343f); for (const [a, b, z] of [[0, 15, 26], [37, 51, 26], [12, 40, 35]]) for (let x = a; x <= b; x++) for (let y = 0; y < 12; y++) { const k = Math.min(y, 11 - y), e = Math.min(x - a, b - x); v.set(x, y, z + k + Math.max(0, 3 - e), mul(0x3f6a8c, x % 4 ? 1 : .75), y > 5 ? L : R); v.set(x, y, z + k - 1 + Math.max(0, 3 - e), mul(0x3f6a8c, .8), y > 5 ? L : R); } return v; },
  cave() { const v = new Vox(48, 44, 40), f = (x, y, z) => mul(z > 22 && hash(x >> 1, y >> 1, 9) > .5 ? 0x5f7350 : 0x75767c, .72 + .3 * hash(x >> 1, y >> 1, z >> 1)); v.ball(23, 18, 4, 22, 18, 30, f, .12).ball(38, 26, 2, 9, 10, 14, f, .1).ball(9, 28, 2, 8, 9, 12, f, .1); v.box(17, 26, 0, 29, 43, 15, (x, y, z) => (x - 23) ** 2 + (z * .8) ** 2 < 60 ? 0x17131a : -1); v.box(15, 36, 0, 16, 37, 18, WOOD).box(30, 36, 0, 31, 37, 18, WOOD).box(15, 36, 17, 31, 37, 18, WOOD); for (let i = 0; i < 6; i++) v.ball(20 + hash(i) * 8, 40, 1, 1.6, 1.6, 2, i % 2 ? 0x8ff0d0 : 0xb9784a); return v; },
  array() { const v = new Vox(48, 48, 26); for (let x = 0; x < 48; x++) for (let y = 0; y < 48; y++) { const d = Math.hypot(x - 23.5, y - 23.5); if (d < 23) { const a = Math.atan2(y - 23.5, x - 23.5), l = Math.abs(d - 20) < .8 || Math.abs(d - 11) < .7 || d < 20 && d > 11 && Math.abs(Math.sin(a * 4)) < .08; v.set(x, y, 0, l ? 0x8ff0d0 : mul(0x8a8c90, .85 + .2 * hash(x >> 2, y >> 2)), l ? GLOW : 0); } } for (let i = 0; i < 8; i++) { const a = i * .785, x = 23.5 + Math.cos(a) * 20 | 0, y = 23.5 + Math.sin(a) * 20 | 0; v.box(x - 1, y - 1, 0, x + 1, y + 1, 12, n(0x9a9a96)); v.set(x, y, 13, 0x8ff0d0, GLOW); } for (let z = 6; z < 24; z++) { const r = z < 15 ? (z - 6) / 3 : (24 - z) / 3; v.ball(23.5, 23.5, z, r, r, .6, z % 3 ? 0x9ff6dc : 0xe8fff6); } for (let i = 0; i < v.c.length; i++) if ((v.c[i] & 0xffffff) === 0x9ff6dc || (v.c[i] & 0xffffff) === 0xe8fff6) v.c[i] |= GLOW << 24; return v; },
  arena() { const v = new Vox(52, 48, 26); v.box(2, 2, 0, 49, 45, 4, (x, y, z) => z < 4 ? mul(0x7d7f86, x % 8 && y % 8 ? 1 : .8) : mul(0xb8ac94, x % 12 === 2 || y % 11 === 2 ? .82 : .95 + .1 * hash(x, y))); for (const [x, y] of [[3, 3], [48, 3], [3, 44], [48, 44]]) { v.box(x, y, 4, x, y, 22, WOOD); v.box(x + 1 > 49 ? x - 6 : x + 1, y, 15, x + 1 > 49 ? x - 1 : x + 6, y, 21, 0x2f4f86); } DECO.rack(v, 10, 6); DECO.dummy(v, 34, 8); return v; },
  pen() { const v = new Vox(50, 44, 20); for (let i = 0; i < 50; i += 7) for (const y of [0, 43]) v.box(i, y, 0, i + 1, y, 11, WOOD); for (let i = 0; i < 44; i += 7) for (const x of [0, 49]) v.box(x, i, 0, x, i + 1, 11, WOOD); for (const y of [0, 43]) v.box(0, y, 7, 49, y, 8, 0x85603f); for (const x of [0, 49]) v.box(x, 0, 7, x, 43, 8, 0x85603f); v.box(4, 4, 0, 20, 16, 9, plank(0x7d5435)); for (let y = 2; y < 19; y++) v.box(2, y, 10 + Math.min(y - 2, 18 - y) / 2 | 0, 22, y, 11 + Math.min(y - 2, 18 - y) / 2 | 0, mul(THATCH, y % 2 ? 1 : .85), y > 10 ? L : R); v.box(32, 6, 0, 42, 10, 3, 0x6b4a2c).box(33, 7, 3, 41, 9, 3, 0xd8b85a); return v; },
  tomb() { const v = new Vox(48, 44, 30); v.ball(23, 20, 0, 22, 18, 9, (x, y, z) => mul(0x6d6a62, .75 + .35 * hash(x >> 1, y >> 1, z)), .1); for (let i = 0; i < 26; i++) { const x = 6 + hash(i, 5) * 34 | 0, y = 6 + hash(i, 6) * 28 | 0, h = 14 + hash(i, 7) * 12 | 0; v.box(x, y, 4, x, y, h, i % 5 ? 0xaeb4be : 0xd8f0ff, i % 5 ? 0 : GLOW).box(x - 1, y, h - 1, x + 1, y, h - 1, 0x8a6a35).box(x, y, h, x, y, h + 3, i % 3 ? 0x5a2a24 : 0x2f3f56); } return v; },
  sign() { const v = new Vox(14, 6, 18); v.box(6, 2, 0, 7, 3, 12, WOOD).box(1, 3, 8, 12, 4, 15, plank(0x9a6c43)).box(3, 4, 11, 10, 4, 12, 0x3d2a22); return v; },
  // —— 场景道具 ——
  pier(ax) { const L = 56, v = ax ? new Vox(16, L, 10) : new Vox(L, 16, 10), b = (x0, y0, z0, x1, y1, z1, c) => ax ? v.box(y0, x0, z0, y1, x1, z1, c) : v.box(x0, y0, z0, x1, y1, z1, c); b(0, 2, 6, L - 1, 13, 7, plank(0x8a6a48)); for (const x of [3, 20, 37, 52]) for (const y of [2, 13]) b(x, y, 0, x + 1, y, 9, WOOD); return v; },
  stele() { const v = new Vox(12, 8, 24); v.box(0, 0, 0, 11, 7, 2, n(0x6d6a62, .3)).box(2, 2, 3, 9, 5, 19, n(0x8a8880, .25)).box(3, 2, 20, 8, 5, 21, n(0x8a8880, .25)).box(4, 5, 7, 7, 5, 16, 0x5a5854); return v; },
  altar() { const v = new Vox(24, 12, 20); v.box(0, 0, 9, 23, 11, 10, plank(0x6d3a2a)); for (const [x, y] of [[1, 1], [21, 1], [1, 9], [21, 9]]) v.box(x, y, 0, x + 1, y + 1, 8, WOOD); v.box(9, 4, 11, 14, 7, 13, 0xb98a34).box(10, 5, 14, 10, 5, 18, 0x8a6a35).box(12, 6, 14, 12, 6, 17, 0x8a6a35).box(13, 5, 14, 13, 5, 18, 0x8a6a35).box(3, 4, 11, 5, 6, 12, 0xe8e2d2).box(18, 4, 11, 20, 6, 12, 0xd86a3a); return v; },
  table() { const v = new Vox(20, 14, 14); v.box(0, 0, 8, 19, 13, 9, plank(0x8a5a38)); for (const [x, y] of [[1, 1], [17, 1], [1, 11], [17, 11]]) v.box(x, y, 0, x + 1, y + 1, 7, WOOD); v.ball(7, 6, 11, 1.8, 1.8, 2, 0xe8e2d2).box(12, 8, 10, 13, 9, 11, 0xd8d0be); return v; }, stool() { const v = new Vox(8, 8, 7); v.box(0, 0, 5, 7, 7, 6, 0x9a6c43).box(1, 1, 0, 2, 2, 4, WOOD).box(5, 5, 0, 6, 6, 4, WOOD).box(5, 1, 0, 6, 2, 4, WOOD).box(1, 5, 0, 2, 6, 4, WOOD); return v; },
  counter() { const v = new Vox(14, 44, 34); v.box(8, 0, 0, 13, 43, 12, plank(0x7d5435)).box(7, 0, 13, 13, 43, 13, 0xa87848).box(0, 0, 0, 2, 43, 32, plank(0x5d3f2a)); for (let y = 3; y < 42; y += 6) for (const z of [16, 25]) v.ball(4, y, z, 1.8, 2, 2.6, [0x6f4436, 0x4f6d86, 0xb9ab8c][(y + z) % 3]); return v; }, screen() { const v = new Vox(40, 4, 30); v.box(0, 1, 0, 39, 2, 29, (x, y, z) => x % 10 < 1 || z < 2 || z > 27 ? 0x5a2a24 : hash(x >> 1, z >> 1, 3) > .84 ? 0x5f7f56 : 0xe8dcc0); return v; },
  throne() { const v = new Vox(34, 26, 44), g = 0xc9983a; v.box(0, 0, 0, 33, 25, 5, n(0x8a2f2a)).box(6, 4, 6, 27, 18, 12, 0x7a2a26).box(6, 3, 12, 27, 5, 38, (x, y, z) => x < 8 || x > 25 || z > 35 ? g : 0x8e2f35).box(5, 5, 12, 7, 18, 19, g).box(26, 5, 12, 28, 18, 19, g); v.ball(16.5, 4, 39, 5, 1.6, 4, g); return v; }, bed() { const v = new Vox(40, 22, 14); v.box(0, 0, 0, 39, 21, 5, plank(0x6d4a2a)).box(1, 1, 6, 38, 20, 8, 0xc8b89a).box(12, 1, 8, 38, 20, 9, 0x6f8791).box(2, 4, 9, 8, 17, 10, 0xe8e2d2); return v; },
  candle() { const v = new Vox(6, 6, 24); v.box(1, 1, 0, 4, 4, 1, 0x6d5228).box(2, 2, 2, 3, 3, 15, 0x8a6a35).box(2, 2, 16, 3, 3, 19, 0xd8463a).box(2, 2, 20, 2, 2, 22, 0xffd070, GLOW); return v; }, shelf() { const v = new Vox(34, 8, 38); v.box(0, 0, 0, 33, 7, 37, (x, y, z) => x < 1 || x > 32 || z % 9 < 1 || y < 1 ? 0x5d3f2a : y > 5 ? -1 : [0x8e2f35, 0x3e5f73, 0xb9ab8c, 0x5f7f56, 0xc9a24e][hash(x >> 1, z / 9 | 0) * 5 | 0]); return v; },
  crystal(s) { const v = new Vox(16, 16, 30), c = [0x8ff0d0, 0xb8a0ff, 0xff8a8a][s % 3]; for (const [x, y, h] of [[7, 7, 26], [4, 10, 15], [11, 9, 18], [9, 4, 12]]) for (let z = 0; z < h; z++) { const r = z > h - 5 ? (h - z) / 2.4 : 2; v.ball(x, y, z, r, r, .6, mul(c, .7 + z / h * .5)); } for (let i = 0; i < v.c.length; i++) if (v.c[i] && hash(i) > .55) v.c[i] |= GLOW << 24; return v; }, stalag(s) { const v = new Vox(14, 14, 26); for (let z = 0; z < 24; z++) v.ball(6.5, 6.5, z, 6 - z / 4.4, 6 - z / 4.4, .7, n([0x5a5868, 0x4d5560, 0x665a5a][s % 3], .3)); return v; },
  boat() { const v = new Vox(60, 24, 26); for (let x = 0; x < 60; x++) { const k = Math.min(1, Math.min(x, 59 - x) / 12), w = 5 + 6 * k; v.box(x, Math.round(11.5 - w), 0, x, Math.round(11.5 + w), 5 + (1 - k) * 5 | 0, (a, y, z) => Math.abs(y - 11.5) > w - 1.6 || z < 2 ? mul(0x7d5435, .8 + .2 * hash(x >> 3, z)) : -1); } for (let x = 20; x < 42; x++) for (let y = 2; y < 22; y++) { const h = Math.sqrt(Math.max(0, 100 - (y - 11.5) ** 2)); v.set(x, y, 8 + h | 0, mul(THATCH, x % 4 ? 1 : .8), y > 11 ? L : R); v.set(x, y, 7 + h | 0, mul(THATCH, .8), y > 11 ? L : R); } return v; }, cloud(s) { const v = new Vox(44, 26, 12); for (let i = 0; i < 6; i++) v.ball(8 + i * 5.5, 12 + hash(i, s) * 5, 5, 7, 6, 4 + hash(i, s, 2) * 2, (x, y, z) => mul(0xcfd8e4, .8 + z / 40), .1); return v; }, brazierL() { return M.brazier(); }, coffin() { const v = new Vox(34, 14, 12); v.box(0, 0, 0, 33, 13, 10, (x, y, z) => z > 8 ? 0x5a2a24 : 0x3d2220); return v; },
  wallR(c, axis, seed) { const col = [0xc8b89a, 0x8a3a30, 0x6d6a78, 0x7a5a3e][c], v = axis ? new Vox(3, 16, 44) : new Vox(16, 3, 44); v.box(0, 0, 0, axis ? 2 : 15, axis ? 15 : 2, 42, (x, y, z) => { const q = axis ? y : x; if (c === 2) return mul(col, .7 + .35 * hash(q >> 1, z >> 1, seed)); return q < 2 ? 0x5a2f24 : z < 8 || z > 38 ? 0x5d3f2a : seed % 3 === 1 && z > 16 && z < 32 && q > 3 && q < 14 ? (q % 3 === 0 || z % 4 === 0 ? 0x4a2c20 : 0xe8d5a8) : mul(col, .92 + .1 * hash(q >> 1, z >> 1)); }); return v; },
});
export const vox = (name, ...a) => M[name](...a);
export const decoVox = (d) => { if (!DECO[d]) return null; const v = new Vox(18, 14, 26); DECO[d](v, 1, 6); return v; };
