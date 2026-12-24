// 街市生成。顺序是：地势 → 水 → 路（沿地势长出来，分主次）→ 地块与民房（贴路、挑平地、成簇）→ 菜畦 → 植被（分林子与空地，保证间距）。
// 地面仍是平的，起伏靠三样画出来：山影（按坡向明暗）、等高的田坎石坎、路上的石阶。
// 地块的数目、种类、次序不变（账本按次序认地），只换位置。
import { hash, noise, mul } from './vox.js';
const N = 153, ST = .25, MAXC = 36.3, idx = (i, j) => j * N + i, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = cl(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
const polyD = (x, y, P) => { let d = 99; for (let i = 1; i < P.length; i++) { const q = segD(x, y, P[i - 1], P[i]); if (q < d) d = q; } return d; };
const chaikin = (P, n = 2) => { for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q.push(P[P.length - 1]); P = Q; } return P; };
const mixc = (a, b, t) => { const f = (s) => ((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t) << s; return (f(16) & 0xff0000) | (f(8) & 0xff00) | (f(0) & 255); };

export function genTown(home, seed, LOTS, SPINE, setLot) {
  let k = 0; const R = () => hash(seed % 100003, ++k, 1201), sx = R() * 90, sy = R() * 90, rough = home === 'mo' || home === 'san' ? .75 : home === 'shao' || home === 'wai' || home === 'jiao' || home === 'lao' ? .1 : .4;
  // —— 地势：两层起伏，整体往画面下方缓缓低下去，再压一道谷 ——
  const va = R() * 6.28, vk = 9 + R() * 5, H = (x, y) => 1.9 * noise((x + sx) * .07, (y + sy) * .07, 3) + .6 * noise((x + sx) * .19, (y + sy) * .19, 4) - (x + y - 33) * .01 - .35 * Math.exp(-6 * ((((x - y) * Math.cos(va) + (x + y - 52) * Math.sin(va)) / vk) ** 2));
  const inT = (x, y) => x >= 0 && y >= 0 && x <= 37.6 && y <= 37.6 && x + y >= 32, homeBox = (x, y, m = 0) => x < 17.2 + m && y < 16.4 + m;
  // —— 寻路：在半格的网上走，坡陡的地方贵，水贵，已有的路便宜 ——
  const GS = .5, GN = 76, gi = (x) => cl(Math.round(x / GS), 0, GN - 1);
  const astar = (a, b, costAt) => { const n = GN * GN, g = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), open = [], s = gi(a[0]) + gi(a[1]) * GN, t = gi(b[0]) + gi(b[1]) * GN; g[s] = 0; open.push([0, s]); const tx = t % GN, ty = (t / GN) | 0;
    while (open.length) { let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i; const [, c] = open.splice(bi, 1)[0]; if (c === t) break; const cx = c % GN, cy = (c / GN) | 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GN || ny >= GN) continue; const x = nx * GS, y = ny * GS; if (!inT(x, y) && !(nx === tx && ny === ty)) continue; const q = c + dx + dy * GN, w = g[c] + Math.hypot(dx, dy) * costAt(x, y, cx * GS, cy * GS); if (w < g[q]) { g[q] = w; from[q] = c; open.push([w + Math.hypot(nx - tx, ny - ty) * .9, q]); } } }
    const P = []; for (let c = t; c >= 0; c = from[c]) { P.push([(c % GN) * GS, ((c / GN) | 0) * GS]); if (c === s) break; } return P.reverse(); };
  const slopeC = (x, y, px, py) => Math.abs(H(x, y) - H(px, py)) * 22 + noise((x + sy) * .33, (y + sx) * .33, 9) * 1.4 + (homeBox(x, y, .8) ? 30 : 0);
  // —— 水：六成有一条溪，从一侧边上流进来，顺着低处横穿，从另一侧出去 ——
  let brook = null; if (R() < .62) { const a = [4 + R() * 12, 37], b = [37, 4 + R() * 12], flip = R() < .5, P = astar(flip ? b : a, flip ? a : b, (x, y) => .5 + cl(H(x, y) + 1.4, 0, 3) * 1.6 + noise((x + sx) * .4, (y + sy) * .4, 11) * 1.2 + (x + y < 36.5 ? 8 : 0) + (homeBox(x, y, 2.5) ? 40 : 0)); if (P.length > 8) { const n = P.length, A = 1.2 + R() * 1.6, f1 = 1.5 + R() * 2, p1 = R() * 6.28, p2 = R() * 6.28, Q = P.map((p, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(n - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1), o = Math.sin(t * Math.PI) * (A * Math.sin(t * 6.28 * f1 + p1) + A * .45 * Math.sin(t * 6.28 * f1 * 2.7 + p2)); return [cl(p[0] - (b[1] - a[1]) / L * o, .5, 37.4), cl(p[1] + (b[0] - a[0]) / L * o, .5, 37.4)]; }).filter((p) => !homeBox(p[0], p[1], 2) && p[0] + p[1] > 35.5); if (Q.length > 8) brook = { P: chaikin(Q, 3), w: .42 + R() * .25 }; } }
  const dW0 = (x, y) => brook ? polyD(x, y, brook.P) : 99;
  // —— 路：主路从园门口出发，经过村心，从下边出去；再从村心分一条岔路到另一侧 ——
  const S0 = [15.6, 15.6], side = R() < .5 ? 1 : -1, cu = side * (2.5 + R() * 6), cv = 46 + R() * 8, C = [(cv + cu) / 2, (cv - cu) / 2], exits = [[36.6, 36.6], [37, 22 + R() * 10], [22 + R() * 10, 37]], e1 = R() < .55 ? 0 : (side > 0 ? 2 : 1), e2 = e1 === 0 ? (side > 0 ? 1 : 2) : 0;
  const roadC = (x, y, px, py) => 1 + slopeC(x, y, px, py) + (dW0(x, y) < .8 ? 5 : 0);
  const m1 = astar(S0, C, roadC), m2 = astar(C, exits[e1], roadC), main = chaikin([...m1, ...m2.slice(1)], 2), onMain = (x, y) => polyD(x, y, main) < .6;
  const fork = R() < .8 ? chaikin(astar(C, exits[e2], (x, y, px, py) => (onMain(x, y) ? .35 : 1) * roadC(x, y, px, py)), 2) : null;
  const w = 1.05 + R() * .4, wf = .62, dRoad = (x, y) => Math.min(polyD(x, y, main) - w, fork ? polyD(x, y, fork) - wf : 99);
  // —— 地块：贴着路、坡缓、离村心近的先占；彼此不挨 ——
  const slope = (x, y) => Math.hypot(H(x + .6, y) - H(x - .6, y), H(x, y + .6) - H(x, y - .6));
  const town = LOTS.filter((l) => l.kind === 'town'), others = LOTS.filter((l) => l.kind !== 'town'), placed = [], cand = [];
  for (let x = 3; x <= MAXC; x += .5) for (let y = 3; y <= MAXC; y += .5) { if (x + y < 37.6 || homeBox(x, y, 2.2)) continue; const d = dRoad(x, y); if (d < 1.95 || d > 12 || dW0(x, y) < 2.4) continue; if (others.some((l) => Math.max(Math.abs(x - l.cx), Math.abs(y - l.cy)) < 4)) continue; cand.push([x, y, -slope(x, y) * 9 - Math.abs(d - 2.4) * .5 - Math.max(0, d - 6) * 1.5 - Math.hypot(x - C[0], y - C[1]) * .09 + hash(x * 2 | 0, y * 2 | 0, seed % 977) * 1.3]); }
  cand.sort((a, b) => b[2] - a[2]); for (const c of cand) { if (placed.length >= town.length) break; if (placed.every((p) => Math.max(Math.abs(p[0] - c[0]), Math.abs(p[1] - c[1])) >= 3.95)) placed.push(c); }
  if (placed.length < town.length) return null;
  placed.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); placed.forEach((p, i) => setLot(town[i], p[0] - p[1], p[0] + p[1]));
  const nearest = (x, y, P) => { let b = P[0], bd = 1e9; for (const q of P) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = q; } } return b; };
  const lanes = town.map((l) => { const a = nearest(l.cx, l.cy, main), b = fork ? nearest(l.cx, l.cy, fork) : a; return [[l.cx, l.cy], Math.hypot(b[0] - l.cx, b[1] - l.cy) < Math.hypot(a[0] - l.cx, a[1] - l.cy) ? b : a]; });
  // —— 民房、井、摊子、草垛、菜畦：都要一块没被占的平地 ——
  const taken = [], props = [], beds = [], lotFree = (x, y, rad) => LOTS.every((l) => Math.max(Math.abs(x - l.cx), Math.abs(y - l.cy)) > (l.kind === 'peak' ? 2.4 : 1.95) + rad);
  const free = (x, y, rad) => x > 2 && y > 2 && x < 36.7 && y < 36.7 && x + y > 34 && !homeBox(x, y, 1 + rad) && dRoad(x, y) > rad * 1.15 + .1 && dW0(x, y) > (brook ? brook.w : 0) + .5 + rad && lotFree(x, y, rad) && lanes.every((q) => segD(x, y, q[0], q[1]) > .5 + rad) && taken.every((t) => Math.hypot(x - t[0], y - t[1]) > rad + t[2] + .2);
  const spot = (rad, score, tries = 260) => { let best = null, bs = -1e9; for (let i = 0; i < tries; i++) { const x = 3 + R() * 34, y = 3 + R() * 34; if (!free(x, y, rad)) continue; const s = score(x, y) + R() * .6; if (s > bs) { bs = s; best = [x, y]; } } if (best) taken.push([best[0], best[1], rad]); return best; };
  const nearB = (x, y) => { let d = 9; for (const l of town) d = Math.min(d, Math.hypot(x - l.cx, y - l.cy)); for (const t of taken) d = Math.min(d, Math.hypot(x - t[0], y - t[1])); return d; };
  const ROOF = rough > .5 ? ['thatch', 'thatch', 'dark'] : rough < .2 ? ['dark', 'green', 'dark', 'thatch'] : ['thatch', 'dark', 'thatch', 'green'];
  for (let i = 0, n = 5 + (R() * 5 | 0); i < n; i++) { const p = spot(1.1, (x, y) => -slope(x, y) * 8 - Math.abs(dRoad(x, y) - 1.5) * .9 - Math.hypot(x - C[0], y - C[1]) * .1 - Math.abs(nearB(x, y) - 3) * .15); if (!p) break; const big = R() < .25, ww = big ? 30 : 21 + (R() * 6 | 0), dd = big ? 24 : 17 + (R() * 5 | 0); props.push(['hall', p[0] - ww / 29, p[1] - dd / 29, [JSON.stringify({ w: ww, d: dd, h: big ? 12 : 10, fl: 1, roof: ROOF[R() * ROOF.length | 0], shape: R() < .75 ? 'gable' : 'hip', wall: R() < .6 ? 'plaster' : 'white' })]]); }
  const houses = taken.slice();
  for (let i = 0, n = 4 + (R() * 5 | 0); i < n; i++) { const bw = 1.1 + R() * 1.1, bh = .8 + R() * .7, p = spot(Math.max(bw, bh) * .72, (x, y) => -slope(x, y) * 10 - Math.min(...houses.map((t) => Math.abs(Math.hypot(x - t[0], y - t[1]) - 2.3)), 6) * .5 - (dW0(x, y) < 5 ? .0 : .3)); if (p) beds.push([p[0], p[1], bw / 2, bh / 2, R() * 3 | 0]); }
  { const p = spot(.6, (x, y) => -Math.hypot(x - C[0], y - C[1]) * .5 - dRoad(x, y) * .4); if (p) props.push(['well', p[0] - .5, p[1] - .5]); }
  for (let i = 0, n = 1 + (R() * 2 | 0); i < n; i++) { const p = spot(.8, (x, y) => -Math.hypot(x - C[0], y - C[1]) * .25 - dRoad(x, y) * .8); if (p) props.push(['stall', p[0] - .7, p[1] - .5]); }
  for (let i = 0, n = 3 + (R() * 4 | 0); i < n; i++) { const p = spot(.5, (x, y) => -Math.min(...houses.map((t) => Math.abs(Math.hypot(x - t[0], y - t[1]) - 1.8)), 6)); if (p) props.push(R() < .45 ? ['straw', p[0] - .5, p[1] - .4, [], { key: p[0] + p[1] + 1 }] : R() < .5 ? ['crate', p[0], p[1]] : ['jar', p[0], p[1]]); }
  // —— 把要反复查的量烘成格子：高度、离路、离小径、离水 ——
  const gH = new Float32Array(N * N), gR = new Float32Array(N * N), gF = new Float32Array(N * N), gL = new Float32Array(N * N), gW = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * ST, y = j * ST, q = idx(i, j); gH[q] = H(x, y); if (x + y < 30) { gR[q] = gF[q] = gL[q] = gW[q] = 9; continue; } gR[q] = Math.min(9, polyD(x, y, main)); gF[q] = fork ? Math.min(9, polyD(x, y, fork)) : 9; let d = 9; for (const l of lanes) { const s = segD(x, y, l[0], l[1]); if (s < d) d = s; } gL[q] = d; gW[q] = Math.min(9, dW0(x, y)); }
  const samp = (A, x, y) => { const fx = cl(x / ST, 0, N - 1.001), fy = cl(y / ST, 0, N - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j; return (A[idx(i, j)] * (1 - u) + A[idx(i + 1, j)] * u) * (1 - v) + (A[idx(i, j + 1)] * (1 - u) + A[idx(i + 1, j + 1)] * u) * v; };
  // —— 植被：一层大噪声分出林子与空地，离路离屋越远越密；林缘是灌木，空地里是成团的花 ——
  const flora = [], cells = new Map(), key = (x, y) => (x * 1.1 | 0) + ',' + (y * 1.1 | 0), crowded = (x, y, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = cells.get(((x * 1.1 | 0) + a) + ',' + ((y * 1.1 | 0) + b)); if (L) for (const p of L) if (Math.hypot(p[0] - x, p[1] - y) < r) return true; } return false; }, put = (x, y) => { const q = key(x, y); if (!cells.has(q)) cells.set(q, []); cells.get(q).push([x, y]); };
  const clear = (x, y, m) => samp(gR, x, y) > w + m && samp(gF, x, y) > wf + m * .8 && samp(gL, x, y) > .5 + m * .6 && samp(gW, x, y) > (brook ? brook.w + .35 : 0) && lotFree(x, y, m * .5) && taken.every((t) => Math.hypot(x - t[0], y - t[1]) > t[2] + m * .7) && beds.every((b) => Math.abs(x - b[0]) > b[2] + .5 || Math.abs(y - b[1]) > b[3] + .5);
  for (let i = 0; i < 2600; i++) { const x = R() * 37.6, y = R() * 37.6; if (x + y < 33.4 || homeBox(x, y, 1.5)) continue; const dr = Math.min(samp(gR, x, y) - w, samp(gF, x, y) - wf), dw = samp(gW, x, y), dB = nearB(x, y), F = noise((x + sx) * .11, (y + sy) * .11, 31) + Math.min(dr, 7) * .035 + Math.min(dB, 7) * .03 - .25, z = R(), h = samp(gH, x, y), sl = slope(x, y);
    if (brook && dw < brook.w + 1.6 && dw > brook.w + .35 && z < .3 && clear(x, y, .9) && !crowded(x, y, 1.5)) { put(x, y); flora.push(['plant', x, y, [z < .12 ? '柳' : z < .2 ? '竹' : '芭蕉', i % 4]]); continue; }
    if (F > .52) { if (!clear(x, y, 1.1) || crowded(x, y, F > .68 ? .95 : 1.35)) continue; put(x, y); const hi = h > .55; flora.push(['plant', x, y, [hi ? ['松', '杉', '枫', '柏'][i % 4] : noise(x * .2, y * .2, 37) > .6 ? '竹' : ['樟', '柿', '银杏', '梧桐', '枫'][i % 5], i % 4]]); }
    else if (F > .44) { if (clear(x, y, .7) && !crowded(x, y, .8) && z < .55) { put(x, y); flora.push(z < .3 ? ['bush', x, y, [i % 3]] : ['plant', x, y, [['杜鹃', '茶丛', '南天竹'][i % 3], i % 3]]); } }
    else if (sl > .34 && z < .35) { if (clear(x, y, .6) && !crowded(x, y, 1)) { put(x, y); flora.push(['rock', x, y, [i % 3]]); } }
    else if (noise((x + sy) * .5, (y + sx) * .5, 41) > .7 && z < .5) { if (clear(x, y, .5) && !crowded(x, y, .55)) { put(x, y); flora.push(['plant', x, y, [['绣球', '山茶', '杜鹃', '南天竹', '茶丛'][(noise(x * .3, y * .3, 43) * 5) | 0] || '山茶', i % 3]]); } } }
  { const p = spot(.9, (x, y) => -Math.hypot(x - C[0], y - C[1]) * .6 - Math.abs(dRoad(x, y) - .8)); if (p) flora.push(['plant', p[0], p[1], [R() < .5 ? '银杏' : '樟', 3]]); }
  // —— 沿主路的灯，隔一段一盏，左右交替 ——
  const lamps = []; { let acc = 3, sd = 1; for (let i = 1; i < main.length; i++) { const a = main[i - 1], b = main[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += L; if (acc > 6.2 && L > 0) { acc = 0; const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, x = b[0] + nx * (w + .3) * sd, y = b[1] + ny * (w + .3) * sd; sd = -sd; if (x + y > 33 && x < 36.8 && y < 36.8 && lotFree(x, y, .1)) lamps.push([x, y]); } } }
  // 人走远路认的主脉：接上主路
  { const pts = [], step = Math.max(1, Math.floor(main.length / 9)); for (let i = step; i < main.length; i += step) pts.push(main[i]); SPINE.length = 10; SPINE.push(...pts.map((p) => [p[0], p[1]])); }
  const style = R() < rough ? 'dirt' : R() < .5 ? 'stone' : 'cobble', CN = 2.1, LX = -.62, LY = -.78;
  // —— 地面 ——
  const ground = (x, y, X, Y, o) => { if (x < 0 || y < 0 || x > 37.9 || y > 37.9) return null; const { G, D, season, grass, dirt } = o, h = samp(gH, x, y), dr = samp(gR, x, y), df = samp(gF, x, y), dl = samp(gL, x, y), dw = samp(gW, x, y), nz = noise(x * 3, y * 3, 5) - .5;
    const gx = samp(gH, x + .5, y) - samp(gH, x - .5, y), gy = samp(gH, x, y + .5) - samp(gH, x, y - .5), sh = cl(1 + (gx * LX + gy * LY) * 1.5 * cl((x + y - 32.7) / 2.5, 0, 1), .7, 1.28), cf = (h * CN) % 1, c1 = cf < 0 ? cf + 1 : cf, sl = Math.hypot(gx, gy);
    if (brook) { const W = brook.w; if (dw < W + .45 && dr < w + .3) return mul(0x8a6a48, (Math.floor((x - y + 60) * 3.2) & 1 ? .82 : 1) * (dr > w + .12 ? .6 : .95 + .1 * hash(X, Y))); if (dw < W) return season === 3 ? mul(0xcfe0ea, .9 + .12 * hash(X >> 1, Y)) : mul(0x4f8ea0, (dw > W - .14 ? .7 : .88 + .28 * noise((x - y) * 1.4, (x + y) * 3, 21)) * (hash(X >> 2, Y, 9) > .93 ? 1.3 : 1)); if (dw < W + .2 + nz * .15) return mul(D, .6); }
    if (dr + nz * .28 < w) { const edge = dr > w - .2, step = c1 < .2 && sl > .1; if (step) return mul(season === 3 ? 0xc6c8cc : 0xa8a297, (c1 < .07 ? 1.12 : c1 < .13 ? .72 : .95) * (.95 + .08 * hash(X, Y)));
      if (style === 'dirt') return dirt(X, Y, mul(D, (Math.abs(dr - w * .45) < .1 ? .82 : edge ? .86 : .97) * sh)); if (style === 'cobble') { const q = hash(Math.floor(x * 3 + (Math.floor(y * 3) & 1) * .5), Math.floor(y * 3), 12); return mul(season === 3 ? 0xb8bcc2 : 0x8f8a80, (edge ? .7 : .8 + .3 * q) * (.95 + .08 * hash(X, Y)) * sh); }
      const a = Math.floor(x * 2), b = Math.floor(y * 2); return mul(season === 3 ? 0xc0c2c6 : 0xa39c8e, ((x * 2 - a) < .12 || (y * 2 - b) < .12 || edge ? .74 : .88 + .2 * hash(a, b)) * (.95 + .08 * hash(X, Y)) * sh); }
    if (df + nz * .3 < wf || dl + nz * .32 < .4) return c1 < .16 && sl > .14 ? mul(0xa8a297, c1 < .08 ? 1.05 : .72) : dirt(X, Y, mul(D, .93 * sh));
    for (const b of beds) if (Math.abs(x - b[0]) < b[2] + .12 && Math.abs(y - b[1]) < b[3] + .12) { if (Math.abs(x - b[0]) > b[2] || Math.abs(y - b[1]) > b[3]) return mul(0x6a5238, .8); const row = Math.floor(y * 5.5) & 1; return row ? mul(0x6b4d36, .85 + .15 * hash(X, Y)) : season === 3 ? mul(0xc9d2d8, .9 + .1 * hash(X, Y)) : mul([0x7fb050, 0x5f9a3e, 0xc9a84a][b[4] % 3], (hash(Math.floor(x * 5.5), Math.floor(y * 5.5), 3) > .25 ? 1 : .7) * (.9 + .15 * hash(X, Y))); }
    let worn = 0; for (const l of town) { const d = Math.hypot(x - l.cx, y - l.cy); if (d < 2.6) { worn = Math.max(worn, 1.9 - d + (noise(x * 1.7, y * 1.7, 23) - .5) * 1.1); } } for (const t of houses) { const d = Math.hypot(x - t[0], y - t[1]); if (d < 2) worn = Math.max(worn, 1.5 - d + nz * .8); }
    worn = Math.max(worn, (w + .75 - dr) * 1.2 + nz * .5, (.9 - dl) + nz * .5);
    if (worn > 0 && noise(x * 2.6, y * 2.6, 29) + worn * .28 > .6) return dirt(X, Y, mul(mixc(D, G[0], .28), sh));
    // 坎：等高线上画一道，坡陡处是石坎，缓处是田坎；坎下一条影
    if (sl > .17 + .1 * noise(x * .35, y * .35, 47) && x + y > 34.5) { const th = cl(sl * .55, .05, .22); if (c1 < th) return sl > .3 ? mul(season === 3 ? 0x9aa0a6 : 0x7d766e, (c1 < th * .3 ? 1.28 : .62 + .3 * hash(Math.floor((x - y) * 2.2), Math.floor(h * CN * 7), 14)) * (.95 + .08 * hash(X, Y))) : mul(G[2], c1 < th * .45 ? 1.2 : .7); if (c1 > 1 - th * 1.3) return mul(grass(x, y, X, Y, G), .8 * sh); }
    const wet = brook && dw < brook.w + 1.5 ? .12 : 0, c = mul(grass(x, y, X, Y, G), sh * (1 - wet)), f = hash(X >> 1, Y, 31); return f > .994 && season < 2 ? (hash(X >> 1, Y) > .5 ? 0xf3e3a0 : 0xe9c0cc) : c; };
  return { gen: 2, ground, props, flora, lamps, taken, beds, vc: null };
}
