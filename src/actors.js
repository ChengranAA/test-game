// 骨骼式像素小人：姿势是一组角度（0=垂直向下，正数=朝面向方向），动作在关键帧间插值
import { mkCanvas, mul, abgr } from './vox.js';
const S = 120, CX = 60, GY = 99;
const BASE = { lean: 2, head: 0, aF: [12, 24], aB: [-10, 8], lF: [7, 2], lB: [-8, -10], rot: 0, w: 60, air: 0, hem: 0, hair: 0 };
const merge = (a, b) => ({ ...a, ...b });
const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t] : a[k] + (b[k] - a[k]) * t; return o; };
const kf = (d, ...ks) => { let p = BASE; const f = ks.map(([t, q]) => [t, (p = merge(p, q))]); return { d, f(t) { t = Math.min(1, t / d); let i = 0; while (i < f.length - 1 && f[i + 1][0] <= t) i++; if (i === f.length - 1) return f[i][1]; const [a, A] = f[i], [b, B] = f[i + 1]; let u = (t - a) / (b - a); u = u * u * (3 - 2 * u); return mix(A, B, u); } }; };
const lp = (d, fn) => ({ d, loop: true, f: (t) => merge(BASE, fn(t / d * 6.2832, t)) });
const gait = (A, K, up) => (a) => { const s = Math.sin(a), c = Math.cos(a); return { lF: [A * s + up, A * s + up - K * Math.max(0, c)], lB: [-A * s + up, -A * s + up - K * Math.max(0, -c)], aF: [-A * .8 * s, -A * .8 * s + 18], aB: [A * .8 * s, A * .8 * s + 18], hem: s * 6 }; };
const sit = { lF: [82, -74], lB: [58, -100], lean: 0 };
export const CLIPS = {
  idle: lp(2.6, (a) => ({ lean: 2 + Math.sin(a) * 1.2, aF: [12 + 2 * Math.sin(a), 24], hair: Math.sin(a) * 8 })),
  walk: lp(.8, (a) => ({ ...gait(24, 30, 0)(a), lean: 4, hair: -10 + 6 * Math.sin(a * 2) })),
  run: lp(.46, (a) => ({ ...gait(44, 70, 8)(a), lean: 20, hair: -50 + 12 * Math.sin(a * 2), air: 1.5 * Math.abs(Math.cos(a)) })),
  sneak: lp(1, (a) => ({ ...gait(20, 30, 20)(a), lean: 28, aF: [40, 80], head: -16 })),
  guard: lp(1.6, (a) => ({ lean: 9 + Math.sin(a), aF: [52, 92], aB: [-40, -10], lF: [34, -8], lB: [-30, -44], w: 128 + 3 * Math.sin(a), hair: Math.sin(a) * 10 })),
  meditate: lp(3, (a) => ({ ...sit, lean: Math.sin(a), aF: [30, 86], aB: [30, 80], air: 0 })),
  float: lp(3, (a) => ({ ...sit, aF: [30, 86], aB: [30, 80], air: 8 + 2 * Math.sin(a), hair: 20 * Math.sin(a) })),
  kneel: lp(2.4, (a) => ({ lean: 12 + 2 * Math.sin(a), head: 14, lF: [74, -4], lB: [-4, -86], aF: [36, 20], aB: [0, 20] })),
  cower: lp(.24, (a) => ({ lean: 26, head: 20, lF: [80, -30], lB: [60, -60], aF: [100 + 3 * Math.sin(a), 160], aB: [90, 150] })),
  plant: lp(.7, (a) => ({ lean: 46 + 6 * Math.sin(a), head: -10, lF: [70, -14], lB: [20, -70], aF: [20 + 22 * Math.sin(a), 40], aB: [10 - 16 * Math.sin(a), 30] })),
  water: lp(.9, (a) => ({ lean: 14, aF: [62, 78 + 10 * Math.sin(a)], aB: [50, 70] })),
  fan: lp(.4, (a) => ({ lean: 16, lF: [80, -14], lB: [10, -80], aF: [60, 90 + 26 * Math.sin(a)], aB: [20, 50] })),
  sword_fly: lp(2, (a) => ({ lean: 10 + 2 * Math.sin(a), aF: [80, 92], aB: [-60, -50], lF: [18, 8], lB: [-18, -26], air: 7 + Math.sin(a), hair: -60 + 10 * Math.sin(a * 3), hem: -8 })),
  shield: lp(.3, (a) => ({ lean: -4, aF: [94 + Math.sin(a), 90], aB: [-94, -90], lF: [22, 4], lB: [-22, -10] })),
  lie: lp(3, (a) => ({ rot: -88, lean: Math.sin(a) * .6, aF: [20, 36], aB: [-6, 0], lF: [8, 0], lB: [-2, -6] })),
  dead: lp(9, () => ({ rot: 90, lean: 4, head: 8, aF: [70, 60], aB: [-20, -30], lF: [14, -10], lB: [-6, -14] })),
  point: kf(.4, [0, {}], [1, { aF: [88, 92], lean: -2 }]),
  hold: kf(.5, [0, {}], [1, { aF: [62, 96], lean: 4 }]),
  bow: kf(1.3, [0, {}], [.35, { lean: 48, head: 16, aF: [70, 100], aB: [66, 98] }], [.7, {}], [1, BASE]),
  shake: kf(.8, [0, {}], [.25, { head: -14 }], [.5, { head: 14 }], [.75, { head: -10 }], [1, { head: 0 }]),
  rise: kf(1.3, [0, { rot: -88 }], [.4, { rot: -40, lF: [80, -10], lB: [70, -30], aB: [-50, -30], lean: 20 }], [.7, { rot: 0, lean: 34, lF: [74, -8], lB: [-4, -84] }], [1, BASE]),
  draw: kf(.6, [0, {}], [.35, { aF: [-20, 60], lean: 12, w: -120 }], [.6, { aF: [120, 130], w: 150, lean: -6, aB: [-40, -20] }], [1, { lean: 9, aF: [52, 92], aB: [-40, -10], lF: [34, -8], lB: [-30, -44], w: 128 }]),
  slash: kf(.42, [0, { aF: [150, 190], w: 215, lean: -12, lF: [20, 0], lB: [-20, -34] }], [.3, { aF: [170, 200], w: 240, lean: -16 }], [.55, { aF: [70, 74], w: 80, lean: 26, lF: [52, 4], lB: [-44, -52] }], [1, { aF: [20, 10], w: 10, lean: 28 }]),
  rise_cut: kf(.42, [0, { aF: [0, -20], w: -30, lean: 26, lF: [44, 0], lB: [-30, -40] }], [.5, { aF: [120, 130], w: 140, lean: -6 }], [1, { aF: [150, 170], w: 190, lean: -14 }]),
  stab: kf(.4, [0, { aF: [-10, 80], w: 92, lean: -8 }], [.4, { aF: [92, 90], w: 90, lean: 28, lF: [58, 2], lB: [-52, -58] }], [1, { aF: [80, 86], w: 90, lean: 22 }]),
  parry: kf(.4, [0, { aF: [80, 130], w: 170, lean: -8, lF: [24, 0], lB: [-32, -40] }], [.4, { aF: [90, 140], w: 150, lean: -16 }], [1, { aF: [60, 100], w: 130, lean: 2 }]),
  hurt: kf(.5, [0, { lean: -30, head: -20, aF: [60, 80], aB: [40, 70], lF: [30, 10], lB: [-10, -40] }], [.5, { lean: -22 }], [1, { lean: 8, head: 8, aF: [30, 90] }]),
  fall: kf(.8, [0, { lean: -20 }], [.35, { rot: -40, air: 7, aF: [100, 120], aB: [80, 100], lF: [40, 10], lB: [30, 0] }], [.7, { rot: -88, air: 0, aF: [40, 50], aB: [-20, -10], lF: [12, 0], lB: [0, -8] }], [1, { rot: -88 }]),
  collapse: kf(1.1, [0, { lean: 10 }], [.45, { lean: 30, lF: [74, -8], lB: [-4, -84], head: 20 }], [1, { rot: 90, lean: 4, head: 8, aF: [70, 60], aB: [-20, -30], lF: [14, -10], lB: [-6, -14] }]),
  throw: kf(.6, [0, { aF: [-60, -30], lean: -18 }], [.35, { aF: [-120, -150], lean: -26, lF: [30, 10] }], [.6, { aF: [100, 96], lean: 28, lB: [-40, -50] }], [1, { aF: [40, 30], lean: 14 }]),
  cast: kf(.8, [0, { aF: [30, 110], aB: [30, 100] }], [.4, { aF: [10, 120], aB: [10, 110], lean: -8 }], [.6, { aF: [92, 90], aB: [84, 88], lean: 18, lF: [40, 0], lB: [-36, -44] }], [1, { aF: [90, 90], aB: [82, 86], lean: 14 }]),
  cough: kf(1, [0, { lean: 20, aF: [80, 170] }], [.2, { lean: 34, head: 16 }], [.4, { lean: 22 }], [.6, { lean: 38, head: 20 }], [1, { lean: 24 }]),
  jump: kf(.6, [0, { lean: 20, lF: [60, -40], lB: [40, -60], aF: [-40, -20] }], [.4, { lean: 8, lF: [70, -30], lB: [-30, -90], aF: [120, 130], aB: [-90, -80], hair: 60 }], [1, { lean: 16, lF: [50, -20], lB: [30, -60] }]),
};
Object.assign(CLIPS, {
  drink: kf(1.4, [0, {}], [.3, { aF: [70, 170], head: -6 }], [.55, { aF: [80, 176], head: -20, lean: -6 }], [1, BASE]),
  sit: lp(3, (a) => ({ lean: Math.sin(a) * .8, lF: [84, 4], lB: [78, -2], aF: [40, 70], aB: [30, 60] })),
  read: lp(4, (a) => ({ lean: 6, head: 12, aF: [44, 110 + 2 * Math.sin(a)], aB: [40, 104] })),
  sweep: lp(1.1, (a) => ({ lean: 14, aF: [30 + 24 * Math.sin(a), 50], aB: [20 + 24 * Math.sin(a), 44], w: 20 + 26 * Math.sin(a) })),
  hammer: lp(.8, (a) => { const k = Math.max(0, Math.sin(a)); return { lean: 20 - 14 * k, aF: [60 + 100 * k, 80 + 110 * k], aB: [40, 70], lF: [26, 0], lB: [-20, -24], w: 90 + 120 * k }; }),
  dance: lp(1.9, (a) => ({ lean: 8 * Math.sin(a), aF: [110 + 50 * Math.sin(a), 130 + 40 * Math.cos(a)], aB: [-90 + 50 * Math.cos(a), -110], lF: [20 * Math.sin(a), 4], lB: [-24 * Math.sin(a), -30], hair: 40 * Math.sin(a), air: 2 * Math.abs(Math.sin(a)) })),
  qin: lp(1.2, (a) => ({ ...sit, lean: 10, head: 8, aF: [50 + 8 * Math.sin(a), 84], aB: [40 - 8 * Math.sin(a * 2), 80] })),
  carry: lp(.8, (a) => ({ ...gait(18, 26, 6)(a), lean: 16, aF: [100, 170], aB: [90, 165] })),
  hug: kf(.6, [0, {}], [1, { lean: 10, head: 14, aF: [70, 110], aB: [66, 104] }]),
  kowtow: kf(1.8, [0, {}], [.3, { lF: [70, -90], lB: [66, -92], lean: 10 }], [.55, { lean: 78, head: 20, aF: [80, 96], aB: [76, 92] }], [.8, { lean: 78 }], [1, { lean: 10, head: 8 }]),
  summon: kf(1, [0, {}], [.4, { aF: [160, 178], aB: [-20, 10], lean: -8, w: 178 }], [1, { aF: [168, 182], lean: -10, w: 182 }]),
  laugh: lp(.5, (a) => ({ lean: -8 + 4 * Math.sin(a), head: -14, aF: [30, 100], aB: [-10, 40] })),
  weep: lp(.7, (a) => ({ lean: 18 + 2 * Math.sin(a), head: 24, aF: [70, 165], aB: [20, 50] })),
  sleep: lp(4, (a) => ({ rot: -88, lean: Math.sin(a), aF: [30, 60], aB: [-4, 4], lF: [12, 0], lB: [2, -6] })),
  think: lp(3, (a) => ({ lean: 4, head: 8 + 2 * Math.sin(a), aF: [40, 160], aB: [40, 86] })),
  wave: lp(.6, (a) => ({ aF: [140, 170 + 26 * Math.sin(a)], lean: -2 })),
  refuse: kf(.7, [0, {}], [.4, { aF: [84, 150], head: -10, lean: -8 }], [1, { aF: [80, 140], lean: -6 }]),
  kick: kf(.45, [0, { lean: -6 }], [.4, { lean: -22, lF: [96, 90], lB: [-6, -20], aF: [-30, 0], aB: [-60, -40] }], [1, { lF: [40, 0] }]),
  spin: kf(.7, [0, { lean: 20, aF: [90, 90], w: 90 }], [.5, { lean: -10, rot: 180, air: 16, aF: [90, 90], w: 90 }], [1, { rot: 360, air: 0, lean: 10 }]),
  palm: kf(.5, [0, { aF: [30, 120], lean: -8 }], [.45, { aF: [92, 88], lean: 24, lF: [50, 4], lB: [-46, -54] }], [1, { aF: [88, 86], lean: 18 }]),
  point_up: kf(.5, [0, {}], [1, { aF: [160, 172], head: -14 }]),
});
export const CLIP_NAMES = Object.keys(CLIPS);
export const LOOKS = {
  me: { robe: 0x6f8791, trim: 0xd9d2bf, belt: 0x3a3f4a, skin: 0xe8bd98, hair: 0x2a2328, top: 'bun', long: 6 },
  shi: { robe: 0xb7853f, trim: 0x6d4a2a, belt: 0x6a3328, skin: 0xefc6a0, hair: 0x35262a, top: 'twin', k: .7, short: 1 },
  shen: { robe: 0x33323f, trim: 0x8e2f35, belt: 0x8e2f35, skin: 0xdcb08c, hair: 0x1b191f, top: 'hat', long: 8, scarf: 0xa8323a },
  shen2: { robe: 0x3b3a49, trim: 0x8e2f35, belt: 0x8e2f35, skin: 0xdcb08c, hair: 0x1b191f, top: 'tail', long: 10, scarf: 0xa8323a },
  bai: { f: 1, robe: 0xe4e8ea, trim: 0x8fb2c4, belt: 0x7b98ab, skin: 0xf3d2b4, hair: 0x25222c, top: 'tail', long: 14 },
  thug: { robe: 0x5b4636, trim: 0x2d2521, belt: 0x2d2521, skin: 0xc89a74, hair: 0x231d1d, top: 'mask', short: 1 },
  thug2: { robe: 0x4a4b3c, trim: 0x2d2521, belt: 0x8a6a35, skin: 0xb98a66, hair: 0x231d1d, top: 'mask', short: 1 },
  sect: { robe: 0x9fb3b8, trim: 0x3e5f73, belt: 0x3e5f73, skin: 0xe2b892, hair: 0x2a2328, top: 'bun', long: 5 },
  qian: { robe: 0x6a3f59, trim: 0xc9a24e, belt: 0xc9a24e, skin: 0xe6b48e, hair: 0x3a3337, top: 'cap', beard: 0x3a3337, fat: 1 },
  v0: { robe: 0x7d8f58, trim: 0x54613a, belt: 0x54483a, skin: 0xd9a67e, hair: 0x4a4244, top: 'straw', short: 1 },
  v1: { f: 1, robe: 0xa8646a, trim: 0xe0cfae, belt: 0x5f3a44, skin: 0xedc09c, hair: 0x2b2226, top: 'bun', long: 4 },
  v2: { robe: 0x8a8378, trim: 0x5d574f, belt: 0x4d473f, skin: 0xd8ab88, hair: 0xd9d6cf, top: 'bun', beard: 0xe5e2da },
  v3: { robe: 0x4f6d86, trim: 0xb9c6cc, belt: 0x33475a, skin: 0xe2b48e, hair: 0x2a2328, top: 'cap' },
};
// —— 绘制：内部精度 1.5 倍，修长比例，按光向分阶着色 ——
var buf = new Uint32Array(S * S), out = new Uint32Array(S * S);
let cv, cx, im, i32, tintC = 0; const ramps = new Map();
// 四阶色：暗部偏冷，亮部偏暖
function ramp(c) { const id = c + tintC * 16777216; let r = ramps.get(id); if (r) return r; const f = (k, cool) => { let R = (c >> 16) * k, G = (c >> 8 & 255) * k, B = (c & 255) * k; R -= cool * 9; B += cool * 13; const h = (v) => Math.max(0, Math.min(255, v | 0)); const q = h(R) << 16 | h(G) << 8 | h(B); return abgr(tintC ? mul(q, tintC) : q); }; r = [f(.46, 1), f(.7, .6), f(.95, 0), f(1.2, -.5)]; if (ramps.size > 900) ramps.clear(); ramps.set(id, r); return r; }
const sh4 = (r, v) => r[v < .22 ? 0 : v < .5 ? 1 : v < .84 ? 2 : 3];
const P = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c; };
function line(a, b, w, c) { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5) + 1; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; for (let p = 0; p < w; p++) for (let q = 0; q < w; q++) P(Math.round(x - (w - 1) / 2 + p), Math.round(y - (w - 1) / 2 + q), c); } }
function poly(pts, c, c2, split) { let y0 = S, y1 = 0; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.floor(y0); y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + .5) !== (b[1] <= y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); if (xs.length > 1) { const l = Math.round(xs[0]), r = Math.round(xs[xs.length - 1]); for (let x = l; x <= r; x++) P(x, y, typeof c === 'function' ? c(x, y, r > l ? (x - l) / (r - l) : .5) : c2 && x < l + (r - l) * split ? c2 : c); } } }
function disc(p, r, c) { for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r + .4) P(Math.round(p[0] + x), Math.round(p[1] + y), c); }
// 圆柱肢体：两端粗细不同，左上受光
function limb(a, b, ra, rb, r, dim = 0) { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1, m = Math.max(ra, rb) + 1; for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) { const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q)), ox = x - a[0] - dx * t, oy = y - a[1] - dy * t, R = ra + (rb - ra) * t; if (ox * ox + oy * oy > R * R + .3) continue; P(x, y, sh4(r, .62 - (ox * .55 + oy * .45) / (R + .5) * .55 - dim)); } }
function finish(ctx, sx, sy, al) { out.set(buf); const dk = (c) => 0xff000000 | (c >> 16 & 255) * .3 << 16 | (c >> 8 & 255) * .22 << 8 | (c & 255) * .24, up = (c) => 0xff000000 | Math.min(255, (c >> 16 & 255) * 1.16 + 10) << 16 | Math.min(255, (c >> 8 & 255) * 1.18 + 12) << 8 | Math.min(255, (c & 255) * 1.2 + 14); for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!buf[i]) { const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]; if (n) out[i] = dk(n); } else if (!buf[i - S] && !buf[i - 1]) out[i] = up(buf[i]); } i32.set(out); cx.putImageData(im, 0, 0); ctx.globalAlpha = al; ctx.drawImage(cv, Math.round(sx) - CX, Math.round(sy) - GY); ctx.globalAlpha = 1; }
const open = () => { if (!cv) { cv = mkCanvas(S, S); cx = cv.getContext('2d', { willReadFrequently: true }); im = cx.createImageData(S, S); i32 = new Uint32Array(im.data.buffer); } buf.fill(0); };
const QI = new Set(['cast', 'summon', 'meditate', 'float', 'shield', 'sword_fly', 'palm']);

export class Actor {
  constructor(id, look, x, y) { Object.assign(this, { id, look: typeof look === 'string' ? LOOKS[look] : look, name: '', x, y, z: 0, face: 1, clip: 'idle', t: Math.random() * 2, prev: null, bt: 1, weapon: null, alpha: 1, ghost: [], hp: 0, light: 0, tint: 0 }); }
  play(c) { if (this.clip === c && CLIPS[c].loop) return; this.prev = this.pose(); this.bt = 0; this.clip = c; this.t = 0; }
  pose() { const c = CLIPS[this.clip]; let p = c.f(c.loop ? this.t % c.d : this.t); if (this.prev && this.bt < 1) p = mix(this.prev, p, this.bt); return p; }
  step(dt) { this.t += dt; this.bt = Math.min(1, this.bt + dt / .11); }
  draw(ctx, sx, sy, alpha = 1, pose) {
    open(); tintC = this.tint || 0; const p = pose || this.pose(), L = this.look, kid = (L.k || 1) < .87, k = (L.k || 1) * (L.f ? .95 : 1) * 1.42, stoop = (L.va || 0) > 74 ? 11 : (L.va || 0) > 62 ? 5 : 0, f = this.face, T = this.t, fem = L.f, rr = p.rot * Math.PI / 180, cr = Math.cos(rr), sr = Math.sin(rr);
    const V = (a, l) => { a *= Math.PI / 180; const x = Math.sin(a) * l * k, y = Math.cos(a) * l * k; return [x * cr - y * sr, x * sr + y * cr]; }, add = (a, b) => [a[0] + b[0], a[1] + b[1]], e = (a, b, g) => [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], fw = (x) => x * f;
    const hip = [0, 0], up = 180 - p.lean - (Math.abs(p.rot) > 30 ? 0 : stoop), chest = add(hip, V(up, 6.4)), neck = add(hip, V(up, 9.4)), hd = add(neck, V(up - p.head + stoop, kid ? 5 / Math.min(1, (L.k || 1) / .7 + .1) : 3.9)), sh = add(hip, V(up, 8)), eF = add(sh, V(p.aF[0], 5)), hF = add(eF, V(p.aF[1], 5.2)), eB = add(sh, V(p.aB[0], 5)), hB = add(eB, V(p.aB[1], 5.2)), kF = add(hip, V(p.lF[0], 7)), fF = add(kF, V(p.lF[1], 7.2)), kB = add(hip, V(p.lB[0], 7)), fB = add(kB, V(p.lB[1], 7.2));
    const all = [hip, chest, neck, hd, sh, eF, hF, eB, hB, kF, fF, kB, fB], dy = GY - 1.5 - Math.max(fF[1], fB[1], hip[1] + 3, kF[1], kB[1], hd[1] + 5) - p.air * 1.5; for (const q of all) { q[1] += dy; q[0] = CX + q[0] * f; }
    const R = ramp, one = (c) => R(c)[2], go0 = R(0xe0b85a)[2], cut = L.cut || 'robe', rb = R(L.robe), skt = R(cut === 'ruqun' || cut === 'aoqun' ? L.skirt : L.robe), slv = R(cut === 'vest' || cut === 'armor' || cut === 'bijia' ? L.under || mul(L.robe, 1.3) : L.robe), pt = (x, y) => [0, x % 4 === 0 ? -.2 : 0, x % 4 === 0 || y % 4 === 0 ? -.17 : 0, Math.sin(x * .9) + Math.sin(y * .9) > 1.3 ? .22 : 0, (x * 7 + y * 5) % 17 === 0 ? .4 : 0][L.pat || 0], inn = R(L.inner || mul(L.trim, 1.02)), tr = R(L.trim), sk = R(L.skin), ha = R(L.hair), boot = R(L.boot || 0x2e2a30), belt = R(L.belt), up2 = [sr * f, -cr], fr = [cr * f, sr], at = (a, b) => [hd[0] + up2[0] * a * 1.12 + fr[0] * b * 1.12, hd[1] + up2[1] * a * 1.12 + fr[1] * b * 1.12], down = (q, n) => [q[0], q[1] + n];
    // 背后之物
    const hx = p.hair * Math.PI / 180, wv = Math.sin(T * 2.2) * 1.1;
    if (L.back === 'basket') { limb([sh[0] - fw(8), sh[1]], [hip[0] - fw(8), hip[1] - 2], 4.4, 3.6, R(0x9a7440)); for (let i = 0; i < 4; i++) line([sh[0] - fw(12), sh[1] + i * 3], [sh[0] - fw(4), sh[1] + i * 3], 1, R(0x9a7440)[0]); for (const q of [-10, -8, -6]) line([sh[0] - fw(-q), sh[1] - 3], [sh[0] - fw(-q + .6), sh[1] - 7], 1, R(0x6fae5a)[2]); }
    if (L.back === 'sword') { line([sh[0] - fw(7), sh[1] - 11], [hip[0] + fw(1), hip[1] + 4], 2, R(0x3a2c30)[2]); line([sh[0] - fw(7.6), sh[1] - 12], [sh[0] - fw(6), sh[1] - 8], 2, R(0xc9a24e)[2]); line([sh[0] - fw(8), sh[1] - 12], [sh[0] - fw(10), sh[1] - 6 + wv], 1, R(0xb0323a)[2]); }
    if (L.back === 'bow') { line([sh[0] - fw(6), sh[1] - 9], [sh[0] - fw(11), sh[1] + 1], 2, R(0x7a5230)[2]); line([sh[0] - fw(11), sh[1] + 1], [hip[0] - fw(7), hip[1] + 5], 2, R(0x7a5230)[1]); }
    if (L.back === 'cape') { const q = R(L.cape || 0x8e2f35), w = 4 * Math.sin(T * 2.6); poly([[neck[0] - fw(1), neck[1] + 1], [neck[0] + fw(3), neck[1] + 1], [hip[0] - fw(3), hip[1] + 15], [hip[0] - fw(15 + w), hip[1] + 16 + p.hem * .3]], (x, y, u) => sh4(q, .55 + .4 * Math.sin(u * 13 + y * .16 + T * 2))); }
    // 长发：成缕，随动作拖曳
    if (L.long) { const a = at(1.5, -2.6), n = 4, len = L.long * 1.5; for (let i = 0; i < n; i++) { let q = [a[0] - fw(i * .7) + fw(1), a[1]]; for (let j = 1; j <= 6; j++) { const s = j / 6, z = hx + (i - 1.5) * .05 + Math.sin(T * 2.4 + s * 3 + i) * .07 * s, w = [a[0] - fw(i * .75 * (1 - s * .4) - 1) - fw(Math.sin(-z) * len * s), a[1] + Math.cos(z) * len * s * (1 - i * .06)]; line(q, w, j < 5 ? 2 : 1, ha[i === 1 ? 2 : i === 3 ? 0 : 1]); q = w; } } }
    // 后臂
    const sleeve = (s, el, h, back) => { const rb = slv, d = back ? .26 : 0, slim = L.short || L.sleeve < .75 || L.top === 'helmet'; limb(s, el, slim ? 2.1 : 2.4, slim ? 1.8 : 2.4, rb, d); if (slim) { limb(el, h, 1.8, 1.4, rb, d); limb(e(el, h, .6), h, 1.7, 1.5, tr, d); } else { const dr = (kid ? 5 : 7.5) * (fem ? 1.2 : 1) * (L.sleeve || 1), lag = p.hem * .1 - fw(1.6), a = e(el, h, .1), b = e(el, h, .9); poly([[a[0], a[1] - 2], [b[0], b[1] - 2], [b[0] + fw(1), b[1] + 1.5], [b[0] + lag * .4, b[1] + dr], [e(a, b, .45)[0] + lag, e(a, b, .45)[1] + dr * .85], [a[0], a[1] + 2.4]], (x, y, u) => sh4(rb, .66 - d - (y - a[1]) * .02 + .28 * Math.sin(x * 1.1 + y * .55))); line([b[0] + fw(1), b[1] - 1.5], [b[0] + lag * .4, b[1] + dr], 1, tr[back ? 1 : 2]); } disc(h, 1.1, sk[back ? 1 : 2]); P(h[0] + fw(1.6), h[1] + .6, sk[back ? 1 : 3]); };
    sleeve([sh[0] - fw(1.6), sh[1]], eB, hB, 1);
    // 腿、靴、下摆
    const leg = (kn, ft, d) => { limb(hip, kn, 2.6, 2.1, L.short ? R(mul(L.robe, .72)) : inn, d); limb(kn, ft, 2, 1.5, L.short ? R(mul(L.robe, .6)) : inn, d); limb(e(kn, ft, .52), ft, 1.9, 1.7, boot, d); line(ft, [ft[0] + fr[0] * 3, ft[1] + fr[1] * 3], 2, boot[d ? 0 : 1]); line([ft[0], ft[1] + 1], [ft[0] + fr[0] * 3, ft[1] + 1 + fr[1] * 3], 1, one(0xb8b0a0)); }; leg(kB, fB, .25); leg(kF, fF, 0);
    if (L.short) { poly([[hip[0] - 3.6, hip[1] - 2], [hip[0] + 3.6, hip[1] - 2], [e(hip, kF, .7)[0] + fw(3), e(hip, kF, .7)[1]], [e(hip, kB, .7)[0] - fw(3.4), e(hip, kB, .7)[1]]], (x, y, u) => sh4(rb, .6 + .32 * Math.sin(u * 9 + 1) - (f > 0 ? 1 - u : u) * .12)); line([e(hip, kF, .7)[0] + fw(3), e(hip, kF, .7)[1]], [e(hip, kB, .7)[0] - fw(3.4), e(hip, kB, .7)[1]], 1, tr[1]); }
    else { const hf = e(kF, fF, .84), hb = e(kB, fB, .84), fl = kid ? 2 : 3.2, sw = p.hem * .35 + Math.sin(T * 1.8) * .7; poly([[hip[0] + fr[0] * 3, hip[1] - 3 + fr[1] * 3], [kF[0] + fw(3), kF[1]], [hf[0] + fw(fl), hf[1]], [hb[0] - fw(fl + 1 - sw), hb[1] + .6], [kB[0] - fw(3.4), kB[1]], [hip[0] - fr[0] * 3.2, hip[1] - 3 - fr[1] * 3]], (x, y, u) => { const q = f > 0 ? u : 1 - u, dp = (y - hip[1]) / 22; return sh4(skt, pt(x, y) + .5 + .24 * q + (.12 + .24 * dp) * Math.sin(q * 15 + dp * 2.4 + sw) - dp * .06); }); line([hf[0] + fw(fl), hf[1]], [hb[0] - fw(fl + 1 - sw), hb[1] + .6], 1, tr[1]);
      // 前襟：露出内衬的一道亮边，和系带玉佩
      line([hip[0] + fr[0] * 1.6, hip[1]], [e(hf, hb, .3)[0], e(hf, hb, .3)[1]], 1, tr[2]); line([hip[0] + fr[0] * 2.4, hip[1]], [e(hf, hb, .16)[0], e(hf, hb, .16)[1]], 1, inn[1]); const g = [hip[0] + fw(.2), hip[1] + 1], j = [g[0] - fw(p.hem * .12) + Math.sin(T * 2) * .5, g[1] + 7]; line(g, j, 1, belt[2]); if (!kid) { P(j[0], j[1], one(L.gem || 0x9fe0c4)); P(j[0], j[1] + 1, one(L.gem || 0x9fe0c4)); P(j[0], j[1] + 2, belt[2]); P(j[0], j[1] + 3, belt[1]); } }
    if (cut === 'apron') poly([[hip[0] - fr[0], hip[1] - 2], [hip[0] + fr[0] * 3, hip[1] - 2], [e(kF, fF, .3)[0] + fw(2.4), e(kF, fF, .3)[1]], [e(kF, fF, .3)[0] - fw(2.6), e(kF, fF, .3)[1]]], (x, y, u) => sh4(R(L.under || 0xb0a890), .72 + .2 * Math.sin(u * 8)));
    if (cut === 'xiu' && !L.short) { const q = R(mul(L.robe, 1.1)), w = Math.sin(T * 1.6) * 1.4 + p.hem * .3; poly([[hip[0] - fr[0] * 3, hip[1] - 5], [hip[0] - fr[0] * .4, hip[1] - 4], [e(kB, fB, .7)[0] - fw(1.6), e(kB, fB, .7)[1]], [e(kB, fB, .8)[0] - fw(8 + w), e(kB, fB, .8)[1]]], (x, y, u) => sh4(q, .62 + .3 * Math.sin(u * 7 + y * .2))); }
    // 上身：交领右衽、宽肩窄腰
    const fat = L.fat ? 2.2 : 0, sw = (kid ? 3.2 : fem ? 3.7 : 4.8) + fat * .6, wa = (kid ? 2.8 : fem ? 2.7 : 3.4) + fat; limb(hip, chest, wa, (sw + wa) / 2, rb); limb(chest, [sh[0], sh[1] - .4], (sw + wa) / 2, sw * .86, rb);
    const cl = (b, a, c, w = 1) => line([neck[0] + fr[0] * b[0] + up2[0] * b[1], neck[1] + fr[1] * b[0] + up2[1] * b[1]], [chest[0] + fr[0] * a[0] + up2[0] * a[1], chest[1] + fr[1] * a[0] + up2[1] * a[1]], w, c); if (cut === 'guan' || cut === 'yuanling') { cl([-1.6, -.6], [2.4, 2.4], inn[3], 1); line([neck[0] - fr[0] * 1.6, neck[1] + 1], [neck[0] + fr[0] * 2.4, neck[1] + 1.6], 1, inn[3]); } if (cut === 'guan') { const q = [chest[0] + fr[0] * 1.4, chest[1] + 1]; for (let i = -1; i < 3; i++) for (let j = -2; j < 2; j++) P(q[0] + i * f, q[1] + j, i === 0 && j === 0 ? 0xffffffff : one((i + j) & 1 ? 0xd8b45a : 0x3e6b8a)); } else if (cut !== 'yuanling') { cl([2.4, -1], [-1.4, -2.6], inn[3], 2); cl([3.2, -1.4], [-.4, -3], tr[2]); cl([-1.6, -.4], [1.6, -.6], tr[1]); } if (cut === 'armor') { const q = R(0x8a8f9a); for (let y = Math.floor(sh[1]); y < hip[1] + 7; y++) for (let x = -5; x <= 5; x++) { const X = Math.round(e(sh, hip, Math.min(1, (y - sh[1]) / 12))[0]) + x, i = y * S + X; if (buf[i] && Math.abs(x) < 5) P(X, y, y % 3 === 0 ? q[0] : (X + (y / 3 | 0)) % 3 === 0 ? q[1] : q[x * f > 0 ? 3 : 2]); } } if (cut === 'jiasha') { line([sh[0] - fw(2.4), sh[1]], [hip[0] + fw(3), hip[1] - 1], 4, one(0xb8562e)); line([sh[0] - fw(1), sh[1]], [hip[0] + fw(4), hip[1] - 2], 1, go0); line([neck[0] - fw(2), neck[1] + 1], [chest[0] + fw(3), chest[1] + 2], 1, one(0x5a3424)); } if (cut === 'vest') line([neck[0] + fr[0] * 2, neck[1] + 1], [hip[0] + fr[0] * 1.6, hip[1]], 1, tr[2]);
    // 宋明形制：褙子直领对襟一道里衣；比甲长至膝；袄裙马面与裙襕；曳撒下摆打褶
    const hemF = e(kF, fF, .84), hemB = e(kB, fB, .84), nf = [neck[0] + fr[0] * 1.8, neck[1] + 1];
    if (cut === 'beizi') { line(nf, [hemF[0] + fw(1.2), hemF[1] - 1], 2, R(L.under || 0xd9d2bf)[3]); line([nf[0] - fw(1.4), nf[1]], [hemF[0] - fw(.4), hemF[1] - 1], 1, tr[2]); line([nf[0] + fw(1.2), nf[1]], [hemF[0] + fw(2.4), hemF[1] - 1], 1, tr[2]); }
    if (cut === 'bijia') { line(nf, [kF[0] + fw(2.2), kF[1] + 2], 1, tr[3]); line([kF[0] + fw(2.6), kF[1] + 3], [kB[0] - fw(3), kB[1] + 3], 1, tr[2]); }
    if (cut === 'aoqun') { limb([hip[0], hip[1] - 1], [hip[0], hip[1] + 2.4], wa + .6, wa + 1, rb); line([hip[0] + fw(1.2), hip[1] + 4], [hemF[0] - fw(.6), hemF[1] - 1], 3, skt[3]); line([kF[0] + fw(3), kF[1] + 4], [kB[0] - fw(3.2), kB[1] + 4], 1, go0); line([hip[0] - fr[0] * (wa + 1), hip[1] + 3.4], [hip[0] + fr[0] * (wa + 1), hip[1] + 3.4], 1, tr[2]); }
    if (cut === 'yesa') { for (let i = 0; i < 5; i++) { const b = e(hemB, hemF, i / 4); line([hip[0] + fw((i - 2) * 1.5), hip[1] + 1], [b[0] + fw(i === 4 ? 2 : 0), b[1] - 1], 1, rb[i % 2 ? 0 : 1]); } line([sh[0] - fw(4), sh[1] + 2.6], [sh[0] + fw(4.4), sh[1] + 2.6], 1, go0); }
    const noBelt = cut === 'beizi' || cut === 'bijia' || cut === 'aoqun'; for (let i = 0; i < (L.patch || 0); i++) { const x = hip[0] + fw([1.4, -2, .4][i]), y = hip[1] + [5, -7, 11][i]; for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) P(x + a, y + c, one(mul([0x9a8a70, 0x6f7a80, 0x8a6a50][i], (a + c) % 2 ? 1 : .85))); } if (!noBelt) { line([hip[0] - fr[0] * wa, hip[1] - 2.4 - fr[1] * wa], [hip[0] + fr[0] * wa, hip[1] - 2.4 + fr[1] * wa], 3, belt[1]); line([hip[0] - fr[0] * wa, hip[1] - 3.4 - fr[1] * wa], [hip[0] + fr[0] * wa, hip[1] - 3.4 + fr[1] * wa], 1, belt[3]); P(hip[0] + fr[0] * 1.6, hip[1] - 2.4, one(0xd8b45a)); }
    if (L.top === 'helmet') for (const q of [-1, 1]) limb([sh[0] + fw(q * 3.6), sh[1]], [sh[0] + fw(q * 4), sh[1] + 2.4], 2.4, 1.8, R(0x8a8f98), q < 0 ? .2 : 0);
    // 颈与头
    limb(neck, e(neck, hd, .5), 1.7, 1.6, sk, .3); if (L.scarf) { const q = R(L.scarf); limb([neck[0] - fw(2), neck[1]], [neck[0] + fw(2.4), neck[1] + .4], 1.8, 1.6, q); let a = [neck[0] - fw(2), neck[1]]; for (let j = 1; j < 6; j++) { const b = [neck[0] - fw(2 + j * 2.3), neck[1] + j * 1.1 + Math.sin(T * 5 - j) * 1.5]; line(a, b, 2, q[j % 2 ? 2 : 1]); a = b; } }
    const RX = kid ? 4.5 : fem ? 3.7 : 4, RY = kid ? 4.7 : 5, bald = L.top === 'bald'; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const al = x * up2[0] + y * up2[1], fo = x * fr[0] + y * fr[1], w = al < -.5 ? RX * (1 - (-al - .5) / RY * (fem ? .62 : .5)) : RX; const q = [Math.round(hd[0]) + x, Math.round(hd[1]) + y]; if ((fo / (w + .35)) ** 2 + (al / (RY + .3)) ** 2 <= 1) { P(q[0], q[1], fo < -1 || al < -RY + .8 ? sk[1] : fo > 2.6 && al > -1 ? sk[2] : sk[al > -1 ? 3 : 2]); if (!bald && (al > 2.4 - (fo > 1.4 ? 0 : .8) || fo < -1.4 && al > -2.4)) P(q[0], q[1], ha[al > 3.6 && fo > -1 && fo < 1.4 ? 3 : fo < -2.2 ? 0 : al > 2 ? 2 : 1]); } else if (!bald && al > .5 && (fo / (RX + 1)) ** 2 + (al / (RY + 1.1)) ** 2 <= 1) P(q[0], q[1], ha[fo < -1 ? 1 : 2]); }
    if (!bald && (fem || L.long > 5)) line(at(1.6, -.4), at(fem ? -5 : -3.4, -.8), 1, ha[1]);
    const shut = T % 3.4 > 3.28 || ['dead', 'lie', 'meditate', 'float', 'sleep'].includes(this.clip), dk = one(0x1c1418); for (const [a, b] of [[.2, .7], [.2, 3]]) { const q = at(a, b); P(q[0] + .5, q[1] + .5, shut ? sk[0] : dk); if (b < 1) { P(q[0] + .5 - fw(1), q[1] + .5, shut ? sk[0] : dk); if (!shut && !kid) P(q[0] + .5, q[1] + .5, one(L.gem || 0x4a4048)); } const w = at(a + 1.3, b + (b > 1 ? 0 : -.3)); P(w[0] + .5, w[1] + .5, ha[0]); if (b < 1) P(w[0] + .5 - fw(1), w[1] + .5, ha[0]); } { const q = at(-2.4, 1.9); P(q[0] + .5, q[1] + .5, one(fem ? 0xc0484a : mul(L.skin, .62))); const n = at(-1, 2.3); P(n[0] + .5, n[1] + .5, sk[1]); }
    if (L.beard) { const b = R(L.beard); for (let i = 0; i < 6; i++) line(at(-2.9 - i * .8, .4 + i * .14), at(-2.9 - i * .8, 2.6 - i * .22), 1, b[i % 3 ? 2 : 1]); }
    // 发式冠巾
    const TT = L.top, go = one(0xe0b85a), hat = (a, b, c, d, w, q) => line(at(a, b), at(c, d), w, q);
    if (TT === 'bun' || TT === 'tail' || TT === 'long') { const u = TT === 'long' ? 0 : 1; if (u) { limb(at(4.6, -.8), at(6.6, -1), 1.9, 1.7, ha); hat(4.3, -2, 4.3, .8, 1, L.noble === false ? tr[2] : tr[3]); hat(5.5, -3.6, 5.9, 2.4, 1, L.beard ? one(0x9a7a50) : go); } else hat(3.2, -3, 3.2, 3, 1, tr[2]); if (TT === 'tail') { let a = at(5.4, -2); for (let j = 1; j < 7; j++) { const b = [a[0] - fw(1.5 + Math.max(0, -p.hair) * .025), a[1] + 2.4 - Math.max(0, -p.hair) * .022 + Math.sin(T * 3 - j) * .3]; line(a, b, j < 5 ? 2 : 1, ha[j % 3 ? 1 : 2]); a = b; } } }
    if (TT === 'twin') for (const b of [-3.2, 2]) { limb(at(4.6, b), at(5.6, b), 1.7, 1.5, ha); hat(3.4, b - .8, 3.4, b + .8, 1, one(0xd8574a)); }
    if (TT === 'pin') { limb(at(4.6, -2), at(5.6, -3), 2.5, 2.1, ha); limb(at(5, .4), at(5.8, .2), 1.6, 1.4, ha); hat(5, -4.6, 5.6, 2.6, 1, go); const q = at(5.6, 3); P(q[0], q[1], one(0xe8697a)); P(q[0], q[1] + 1, go); P(q[0], q[1] + 2 + (Math.sin(T * 3) > 0 ? 1 : 0), go); }
    if (TT === 'cap') { limb(at(4, -2), at(4, 2), 2.2, 2, R(0x2c2730)); limb(at(6, -.8), at(6, .8), 1.6, 1.6, R(0x2c2730)); hat(2.8, -3.6, 2.8, 3.6, 1, one(0x3a343c)); for (const b of [-1.6, 0, 1.6]) hat(3, b, 6.6, b * .4, 1, one(0x3a343c)); const q = at(7.6, 0); P(q[0], q[1], one(0x2c2730)); }
    if (TT === 'mask') { const m = R(0x2a2622); for (let i = 0; i < 4; i++) hat(-1.1 - i * .9, -2 + i * .3, -1.1 - i * .9, 3.2 - i * .5, 1, m[i % 2 ? 2 : 1]); hat(2.6, -3.6, 2.6, 3.4, 2, m[2]); hat(2.4, -3.6, .6, -6, 1, m[3]); }
    if (TT === 'scholar') { const m = R(0x2a2834); limb(at(4, -2), at(4, 2), 2.1, 2, m); limb(at(6.4, -1.6), at(6.4, .4), 1.9, 1.7, m); hat(4, -3.4, -4, -5.4 - wv * .4, 2, m[1]); }
    if (TT === 'helmet') { limb(at(3.6, -2.4), at(3.6, 2), 2.6, 2.4, R(0x9aa0aa)); hat(2, -4, 2, 4, 1, go); hat(1.6, -3.6, -2.6, -3.4, 2, R(0x8a8f98)[1]); hat(6.4, 0, 10, -2 - wv * .5, 2, one(0xb0323a)); }
    if (TT === 'crown') { limb(at(4.8, -.8), at(6.4, -1), 1.8, 1.6, ha); hat(4.2, -3.4, 4.2, 3.4, 1, go); for (const q of [-3, -1, 1, 3]) hat(4.2, q, 7 - Math.abs(q) * .4, q, 1, go); const q = at(5.2, 1.6); P(q[0], q[1], one(0xd8323a)); }
    if (TT === 'band') { hat(1.9, -3.8, 1.9, 3.8, 1, tr[2]); hat(1.9, -3.8, -.4, -7 + wv * .5, 1, tr[1]); } if (bald) { const q = at(3, 1.6); P(q[0], q[1], one(0xa87a58)); } if (TT === 'messy') for (const q of [-3, -1.4, .4, 2, 3.2]) hat(3.6, q, 6, q * 1.5 - .4, 1, ha[2]);
    if (TT === 'hood') { for (let i = 0; i < 9; i++) hat(4.6 - i, -4.2 - (i > 5 ? .4 : 0), 4.6 - i, -2 - (i > 1 ? 0 : -3), 2, rb[i % 3 ? 1 : 0]); hat(4.8, -3, 3.6, 4, 2, rb[2]); } if (TT === 'veil') for (let i = 0; i < 6; i++) hat(-.9 - i * .8, -1.4, -.9 - i * .8, 3.4 - i * .3, 1, one(i % 2 ? 0xe6edf2 : 0xc4d2dc)); if (TT === 'horn') { limb(at(3.4, -2.4), at(8, -5), 1.3, .5, R(0xd8cbb0)); limb(at(3.4, 2), at(8, 3.6), 1.2, .5, R(0xd8cbb0)); }
    if (TT === 'hat' || TT === 'straw') { const h = R(TT === 'hat' ? 0x4a4038 : 0xb79a58); for (let i = 0; i < 8; i++) { const w = 9.4 - i * 1.15; for (let b = -w; b <= w; b += .5) { const q = at(1.8 + i * .75, b); P(q[0] + .5, q[1] + .5, i === 0 ? h[0] : sh4(h, .7 - b * .03 * 1.4 + ((b * 2 | 0) % 3 ? 0 : -.25))); } } }
    const BK = R(0x22202a), GY2 = one(0x3a3744);
    if (TT === 'futou' || TT === 'wusha') { limb(at(3.8, -2), at(3.8, 2), 2.2, 2, BK); limb(at(6.2, -1.6), at(6.2, .2), 1.8, 1.6, BK); if (TT === 'futou') { hat(3.5, -3, 3.5, -10, 1, GY2); hat(3.5, 3, 3.5, 9.4, 1, GY2); } else { hat(3.6, -3, 3.8, -6, 2, GY2); hat(3.6, 3, 3.8, 5.4, 2, GY2); } }
    if (TT === 'fangjin') { limb(at(3.8, -2), at(3.8, 2), 2.2, 2.1, BK); limb(at(6.6, -1.9), at(6.6, 1.9), 2.3, 2.3, BK); hat(8.4, -3.6, 8.4, 3.6, 1, BK[3]); hat(2.6, -3.8, 2.6, 3.8, 1, GY2); }
    if (TT === 'dongpo') { limb(at(3.8, -2), at(3.8, 2), 2.2, 2, BK); limb(at(6.8, -1.2), at(6.8, 1.2), 2.1, 1.8, BK); hat(2.8, 3, 8, 2.2, 1, BK[3]); hat(2.8, -3.4, 7.6, -2.8, 1, BK[3]); }
    if (TT === 'wangjin') { limb(at(4.6, -.8), at(6.2, -1), 1.8, 1.6, ha); hat(2.4, -3.8, 2.4, 3.8, 2, BK[2]); hat(3.6, -3.4, 3.6, 3.2, 1, BK[1]); const q = at(5.6, 1.4); P(q[0], q[1], one(0xd9d2bf)); }
    if (TT === 'guanzi') { limb(at(4.6, -.8), at(6, -1), 1.8, 1.6, ha); hat(5.6, -2.2, 5.6, .4, 3, one(L.gem || 0xd9e6dc)); hat(7.2, -1.6, 7.2, -.2, 1, one(0xf4f8f0)); hat(5.8, -4, 5.8, 2.6, 1, go); }
    // 道门：混元巾（圆巾顶上开孔出髻，横插一簪）、庄子巾（前低后高，后垂两带）、莲花冠（髻上小冠）
    if (TT === 'hunyuan') { limb(at(3.6, -2), at(3.6, 2), 2.3, 2.1, BK); hat(5, -3, 5, 3, 1, BK[3]); limb(at(5.8, -.4), at(6.6, -.4), 1.5, 1.3, ha); hat(6.2, -3.2, 6.2, 2.6, 1, one(0x9a7a50)); }
    if (TT === 'zhuangzi') { limb(at(3.6, -2), at(3.4, 2), 2.3, 1.9, BK); limb(at(5.8, -2.2), at(4.6, 1.6), 2, 1.2, BK); hat(2.4, -3.8, 2.4, 3.6, 1, GY2); hat(3, -3.4, -3, -4.4 - wv * .3, 1, BK[2]); }
    if (TT === 'lianhua') { limb(at(4.6, -.8), at(5.8, -.9), 1.9, 1.7, ha); const g2 = R(0xd8b45a); for (const [b, a] of [[-2.4, 7.2], [-.9, 8.2], [.6, 7.2]]) hat(5.6, b * .6, a, b, 1, g2[b < -1 ? 3 : 2]); hat(5.6, -2.4, 5.6, .8, 2, g2[2]); hat(6, -3.8, 6, 2.2, 1, one(0xe8f0e4)); }
    if (TT === 'damao') { const m = R(0x2e2a30); limb(at(4.4, -1.6), at(4.4, 1.6), 2.5, 2.3, m); limb(at(6.4, -.6), at(6.4, .6), 1.7, 1.5, m); for (let b = -7; b <= 7; b += .5) { const q = at(2.6 - Math.abs(b) * .06, b); P(q[0] + .5, q[1] + .5, m[b > 2 ? 3 : 2]); P(q[0] + .5, q[1] + 1.5, m[0]); } const q = at(8.4, 0); P(q[0], q[1], one(0xd8323a)); P(q[0], q[1] + 1, go); }
    if (TT === 'zhanli') { const m = R(0x7a6850); for (let i = 0; i < 5; i++) { const w = 7.6 - i * 1.4; for (let b = -w; b <= w; b += .5) { const q = at(2.2 + i * .8, b); P(q[0] + .5, q[1] + .5, i === 0 ? m[0] : m[b > 1 ? 3 : 2]); } } hat(6.2, 0, 8.4, -1.6 - wv * .4, 2, one(0xc8323a)); hat(6.2, 0, 7.6, 1.6, 1, one(0xe0504a)); }
    if (TT === 'diji') { const m = R(0x2a2630); limb(at(4.2, -1.6), at(7.6, -1.4), 2.7, 1.2, m); hat(3.2, -3.6, 3.2, 3.4, 1, go); for (const [a, b] of [[4.6, 2.4], [6, 1.4], [8.6, -1.4], [5, -3.6]]) { const q = at(a, b); P(q[0], q[1], go); } const q = at(3.4, 3.6); P(q[0], q[1] + 1, one(0xe8697a)); P(q[0], q[1] + 2, go); }
    if (TT === 'gaitou') { const q = R(L.skirt || 0x6a5a80); limb(at(3.6, -1.8), at(3.8, 1.6), 2.5, 2.2, q); limb(at(2.4, -3.2), at(-4.6, -3.4), 2, 1.6, q, .12); hat(2.2, -1, 2.2, 3.6, 1, q[3]); }
    if (TT === 'turban') { const q = R(L.under || 0x8a7a60); limb(at(3.4, -2.2), at(3.8, 2), 2, 1.8, q); hat(3, -3.6, 4.4, 2.6, 1, q[1]); hat(3.4, -3.6, 1, -5.6, 2, q[1]); } if (TT === 'kerchief') { const q = R(L.skirt || 0x5f7f8a); limb(at(3.2, -2), at(3.4, 1.4), 2.4, 2, q); limb(at(2, -3), at(-2, -3.6), 1.8, 1, q, .15); P(at(3.4, 1)[0], at(3.4, 1)[1], q[3]); }
    if (cut === 'suoyi') { const q = R(0xa8894e); poly([[neck[0] - fw(1), neck[1]], [neck[0] + fw(3), neck[1] + 1], [hip[0] + fw(5), hip[1]], [hip[0] - fw(7), hip[1] + 4]], (x, y) => q[(x * 3 + (y >> 2) * 5) % 4]); }
    if (cut === 'ruqun') { let a = [sh[0] - fw(3), sh[1]]; const q = R(mul(L.trim, 1.05)); for (let j = 1; j <= 7; j++) { const c = [a[0] - fw(.8 + p.hem * .06) + Math.sin(T * 2 + j) * .4, a[1] + 3]; line(a, c, j < 6 ? 2 : 1, q[j % 3 ? 2 : 3]); a = c; } }
    // 兵器法器
    const W = this.weapon; if (W) { const a = p.w * Math.PI / 180, l = ({ broken: 8, torch: 9, club: 9, dagger: 7, spear: 24, staff: 20, blade: 14, fan: 6, broom: 18 }[W] || 16) * 1.5, wood = ['club', 'torch', 'spear', 'staff', 'broom'].includes(W), d = [Math.sin(a) * f, Math.cos(a)], n = [d[1], -d[0]], G = (u, v = 0) => [hF[0] + d[0] * u + n[0] * v, hF[1] + d[1] * u + n[1] * v], tip = G(l), wd = R(0x7a5236); this.tip = [(tip[0] - CX) / 1.5, (tip[1] - GY) / 1.5];
      if (W === 'fan') poly([hF, G(l, -7), G(l + 2, 0), G(l, 7)], (x, y) => (x + y) % 3 ? one(0xf3e7cb) : one(0xc9b48a)); else if (wood) { line(G(W === 'spear' || W === 'staff' ? -13 : -3), tip, W === 'club' || W === 'torch' ? 3 : 2, wd[1]); line(G(W === 'spear' || W === 'staff' ? -13 : -3, .5), tip, 1, wd[3]); } else { line(G(3), tip, W === 'blade' ? 3 : 2, one(0xaebfd0)); line(G(3, -.5), tip, 1, 0xfffffaf0); line(G(-4), G(0), 2, one(0x7a2a30)); line(G(2, -2.4), G(2, 2.4), 2, go); const s = G(-5); line(s, [s[0] - fw(2), s[1] + 5 + wv], 1, one(0xc8323a)); }
      if (W === 'spear') { limb(G(l - 5), G(l + 3), 1.8, .4, R(0xd8e2ea)); const s = G(l - 6); line(s, [s[0] - fw(2), s[1] + 4], 2, one(0xb0323a)); } if (W === 'broom') poly([G(l - 2, -1), G(l - 2, 1), G(l + 5, 4), G(l + 5, -4)], (x) => R(0xb79a58)[x % 2 ? 1 : 2]); if (W === 'staff') { disc(tip, 2.6, go); disc(tip, 1.7, one(L.gem || 0x8ff0d0)); P(tip[0] - 1, tip[1] - 1, 0xffffffff); } }
    sleeve([sh[0] + fw(1), sh[1]], eF, hF, 0);
    // 灵光：施法、打坐、御剑时环绕的光点；御剑另有飞剑在脚下
    if (this.clip === 'sword_fly') { const y = Math.max(fF[1], fB[1]) + 3; line([CX - fw(15), y], [CX + fw(17), y], 2, one(0xbfe8f4)); line([CX - fw(15), y], [CX + fw(19), y], 1, 0xffffffff); line([CX - fw(16), y - 2], [CX - fw(16), y + 2], 2, go); line([CX - fw(21), y], [CX - fw(17), y], 2, one(0x7a2a30)); }
    if (QI.has(this.clip) && !L.short) { const q = abgr(L.gem || 0x9ff4dc); for (let i = 0; i < 9; i++) { const a = T * 1.7 + i * .698, h = (T * 9 + i * 7.3) % 34, r = 12 + 3 * Math.sin(i * 2 + T); if (Math.sin(a) < -.1 && Math.abs(Math.cos(a)) < .5) continue; const x = CX + Math.cos(a) * r, y = GY - 5 - h; P(x, y, q); if (i % 3 === 0) { P(x + 1, y, 0xffffffff); P(x, y - 1, q); } } if (this.clip === 'cast' || this.clip === 'palm') { disc([hF[0] + fw(4), hF[1]], 2 + Math.sin(T * 20) * .6, q); P(hF[0] + fw(4), hF[1], 0xffffffff); } }
    this.hand = [(hF[0] - CX) / 1.5, (hF[1] - GY) / 1.5]; this.headY = (hd[1] - GY) / 1.5; finish(ctx, sx, sy, alpha * this.alpha);
  }
}

// 四足/飞禽：同样逐像素画，和人物同一套描边
export const BEASTS = { 犬: [0xb98a56, 1], 猫: [0x3a3640, .72], 狐: [0xe07a3a, .9], 鹿: [0xb8875a, 1.25], 虎: [0xe0a04a, 1.35], 牛: [0x6d5a50, 1.4], 鹤: [0xf2f2ee, 1.1], 白狐: [0xf0eef2, .9], 狼: [0x6f7480, 1.15], 兔: [0xf0ece4, .55], 鸡: [0xc8683a, .5], 龟: [0x5f7f56, .8] };
export class Beast extends Actor {
  constructor(id, kind, x, y) { super(id, 'me', x, y); this.kind = kind; [this.fur, this.sz] = BEASTS[kind] || BEASTS.犬; this.beast = true; }
  draw(ctx, sx, sy, alpha = 1) {
    open(); tintC = 0;
    const k = this.sz * 1.5, f = this.face, mv = ['walk', 'run', 'carry', 'sneak'].includes(this.clip), sp = this.clip === 'run' ? 16 : 8, a = this.t * sp, c = abgr(this.fur), d = abgr(mul(this.fur, .7)), l = abgr(mul(this.fur, 1.2)), low = ['lie', 'sleep', 'sit', 'dead', 'kneel'].includes(this.clip), bird = this.kind === '鹤' || this.kind === '鸡', X = (v) => CX + v * k * f, Y = (v) => GY - v * k + (low ? 5 * k : 0), bob = mv ? Math.abs(Math.sin(a)) : Math.sin(this.t * 2) * .4;
    if (!low) for (const [x, ph] of bird ? [[-1, 0], [1, 3.14]] : [[-5, 0], [-3.5, 3.14], [4, 3.14], [5.5, 0]]) { const s = mv ? Math.sin(a + ph) * 3 : 0; line([X(x), Y(6)], [X(x + s), Y(0)], bird ? 2 : 3, bird ? abgr(0x7a5a3a) : ph ? d : c); }
    const by = 8 + bob; if (bird) { for (let i = -5; i <= 4; i++) disc([X(i * .8), Y(by + i * .3)], (3.4 - Math.abs(i) * .4) * k, c); line([X(-4), Y(by - 1)], [X(-7), Y(by - 2)], 2, abgr(0x2a2a33)); const hy = by + (this.kind === '鹤' ? 11 : 5); line([X(3), Y(by + 1)], [X(4.5), Y(hy)], 2, c); disc([X(5), Y(hy)], 1.6 * k, c); P(X(5), Y(hy + 1.5), abgr(0xc8323a)); line([X(6.5), Y(hy)], [X(9), Y(hy - .6)], 1, abgr(0xd9a63a)); P(X(5.6), Y(hy + .3), 0xff181214); }
    else if (this.kind === '龟') { for (let i = -5; i <= 5; i++) line([X(i), Y(3)], [X(i), Y(3 + Math.sqrt(25 - i * i))], 1, i % 3 ? c : d); disc([X(7.5), Y(4)], 1.8 * k, l); P(X(8), Y(4.6), 0xff181214); }
    else { for (let i = -6; i <= 5; i++) disc([X(i), Y(by + (i > 3 ? .6 : 0))], (3.1 - (i === -1 ? .3 : 0)) * k, i % 3 === 0 && this.kind === '虎' ? abgr(0x3a2a22) : i < -3 ? d : c); const hx = 8.5, hy = by + 4 + (this.kind === '鹿' ? 3 : 0); line([X(5), Y(by + 1)], [X(hx - 1), Y(hy)], Math.max(2, 3 * k | 0), c); disc([X(hx), Y(hy)], 2.8 * k, c); disc([X(hx + 2.4), Y(hy - .8)], 1.4 * k, l); P(X(hx + 3.6), Y(hy - .4), 0xff181214); P(X(hx + .9), Y(hy + .7), 0xff181214); const er = this.kind === '兔' ? 6 : 2.6; line([X(hx - 1), Y(hy + 2)], [X(hx - 1.6), Y(hy + 2 + er)], Math.max(1, k * 1.6 | 0), d); line([X(hx + .4), Y(hy + 2)], [X(hx + .4), Y(hy + 2 + er)], 1, c); if (this.kind === '鹿' || this.kind === '牛') { line([X(hx), Y(hy + 2)], [X(hx - 1), Y(hy + 7)], 1, abgr(0xd8cbb0)); line([X(hx - .6), Y(hy + 5)], [X(hx + 2), Y(hy + 7)], 1, abgr(0xd8cbb0)); } const tw = Math.sin(this.t * 6) * 1.5, big = /狐/.test(this.kind); line([X(-6), Y(by + 1)], [X(-10), Y(by + 4 + tw)], big ? 4 : Math.max(1, 2 * k | 0), big ? l : d); if (big) line([X(-10), Y(by + 4 + tw)], [X(-12), Y(by + 6 + tw)], 2, abgr(0xfaf4ea)); }
    this.headY = -16 * this.sz; this.hand = [8 * this.sz * f, -10 * this.sz]; finish(ctx, sx, sy, alpha * this.alpha);
  }
}
