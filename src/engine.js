import { mkCanvas, hash, noise, mul, abgr } from './vox.js';
import { GLView, Mesh } from './gl.js';
import { model } from './models3d.js';
import { FLORA } from './plants.js';
import { Actor, Beast } from './actors.js';
const TAU = 6.2832, ease = (t) => t * t * (3 - 2 * t);
const css = (c, a = 1) => `rgba(${c >> 16},${(c >> 8) & 255},${c & 255},${a})`;
export class Engine {
  constructor(canvas) {
    Object.assign(this, { canvas, gl: new GLView(canvas), ver: 0, dof: 1, actors: new Map(), objs: [], lights: [], parts: [], arcs: [], fxs: [], waits: [], moves: [], t: 0, slow: 1, ff: 1, shakeA: 0, flashA: 0, flashC: 0xffffff, rain: 0, wind: 0, drift: null, amb: [1, 1, 1], ambTo: null, cam: { x: 0, y: 0, z: 3 }, camT: null, follow: null, overlay: null, onTick: null, scene: null });
    this.buf = mkCanvas(8, 8); this.b = this.buf.getContext('2d');
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() { this.dpr = Math.min(3, devicePixelRatio || 1); this.W = this.canvas.clientWidth || innerWidth; this.H = this.canvas.clientHeight || innerHeight; this.canvas.width = Math.round(this.W * this.dpr); this.canvas.height = Math.round(this.H * this.dpr); }
  // —— 场景 ——
  load(sc) {
    this.scene = sc; this.objs = []; this.lights = sc.lights || []; this.actors.clear(); this.parts = []; this.arcs = []; this.moves = []; this.follow = null;
    for (const o of sc.objs) this.add(...o); this.flora = []; this.bakeGround();
  }
  add(name, x, y, args = [], extra = {}) { const o = { name, args, x, y, m: model(name, args, this.season()), ...extra }; this.objs.push(o); this.ver++; return o; }
  season() { return (this.scene && this.scene.season) || 0; }
  remove(o) { this.objs = this.objs.filter((q) => q !== o); this.ver++; }
  setSprite(o, name, ...a) { o.name = name; o.args = a; o.m = model(name, a, this.season()); this.ver++; }
  // 地面贴图（每格 16 像素）；换季时分帧重画，不卡顿。边界外延伸成林，没入雾中
  *groundRows() {
    const sc = this.scene, pad = sc.indoor ? 0 : 15, M0 = (sc.min || 0) - pad, N = sc.size + pad * 2, W = N * 16, cv = mkCanvas(W, W), c = cv.getContext('2d'), im = c.createImageData(W, W), px = new Uint32Array(im.data.buffer);
    for (let Y = 0; Y < W; Y++) { for (let X = 0; X < W; X++) px[Y * W + X] = abgr(sc.ground((X + .5) / 16 + M0, (Y + .5) / 16 + M0, X, Y)); if (Y % 40 === 39) yield; }
    c.putImageData(im, 0, 0); const fl = pad ? this.scatter(sc, px, W, M0, N, pad) : []; return { cv, fl, sc, pad };
  }
  // 植被分布：只长在草色地面上，避开屋舍；成片聚生，而非均匀撒点
  scatter(sc, px, W, M0, N, pad) {
    const out = [], S = sc.season || 0, solid = sc.objs.filter((o) => ['hut', 'furnace', 'well', 'stall', 'hall', 'crate', 'jar', 'statue', 'boat'].includes(o[0])), FT = { hut: [3.2, 2.8], stall: [2.2, 1.4] }, green = (x, y) => { const c = px[((y - M0) * 16 | 0) * W + ((x - M0) * 16 | 0)], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; return S === 3 ? r > 176 && b >= r - 4 : S === 2 ? r > g && g > b * 1.35 && r - g < 42 && r - g > 8 : g > r + 8 && g > b; }, n = N * N * 2.6 | 0, md = (sc.min || 0), mx = md + sc.size;
    for (let i = 0; i < n; i++) { const x = M0 + hash(i, 301) * (N - 1), y = M0 + hash(i, 302) * (N - 1); if (!green(x + .5, y + .5) || !green(x + .2, y + .5) || !green(x + .8, y + .5)) continue; if (solid.some((o) => { const f = FT[o[0]] || [1.3, 1.3]; return x + .5 > o[1] - .1 && y + .5 > o[2] - .1 && x + .5 < o[1] + f[0] && y + .5 < o[2] + f[1]; })) continue; const v = x + y, out1 = x < md || y < md || x > mx - 1 || y > mx - 1, nb = !green(x + 1.3, y + .5) || !green(x + .5, y + 1.3), zone = sc.biome || (sc.min ? (v < 8 ? 'hill' : v > 34 ? 'town' : 'meadow') : 'hill'), L = FLORA[sc.wet && sc.wet(x, y) ? 'wet' : zone], p = noise(x * .45, y * .45, 9), q = noise(x * .3 + 40, y * .3, 11); if (hash(i, 303) > .25 + p * .85) continue; let k = q < .3 ? '草' : L[Math.min(L.length - 1, (q * .8 + hash(i, 304) * .3) * L.length | 0)]; if (nb && hash(i, 305) < .6) k = '草'; if (S === 3 && hash(i, 306) < .5) continue; out.push({ m: model('plant', [k, i % 3], S), x, y, s: .8 + hash(i, 307) * .6, r: 0, tint: hash(i, 308) * .24 - .12, fl: 1 }); if (out1 && hash(i, 309) < .11) out.push({ m: model('plant', [['松', '樟', '枫', '杉', '竹', '银杏', '柏'][hash(i, 310) * 7 | 0], i % 4], S), x, y, s: .9 + hash(i, 311) * .5, r: 0, tint: hash(i, 312) * .2 - .1 }); }
    return out;
  }
  setBaked(r) { this.ground = r; this.flora = r.fl; this.gl.setGround(r.cv, r.sc.min || 0, r.sc.size, r.pad); this.ver++; }
  bakeGround(soft) { const it = this.groundRows(), sc = this.scene; if (!soft) { let r; do r = it.next(); while (!r.done); this.setBaked(r.value); return; } this.baking = { it, sc }; }
  // 切到另一处场景演戏，再切回来
  push(sc) { this.stack = { scene: this.scene, objs: this.objs, lights: this.lights, actors: this.actors, parts: [], ground: this.ground, flora: this.flora, cam: { ...this.cam }, amb: this.amb, rain: this.rain, drift: this.drift, onTick: this.onTick, overlay: this.overlay, bounds: this.bounds }; this.actors = new Map(); this.onTick = this.overlay = this.bounds = null; this.moves = []; this.load(sc); }
  pop() { const k = this.stack; if (!k) return; this.stack = null; Object.assign(this, k, { arcs: [], follow: null, moves: [] }); this.setBaked(this.ground); }
  actor(id, look, x, y, o = {}) { const a = new Actor(id, look, x, y); Object.assign(a, o); this.actors.set(id, a); return a; }
  // —— 时间 ——
  wait(s) { return new Promise((r) => this.waits.push({ t: s, r })); }
  tween(s, f, real) { return new Promise((r) => { let t = 0; f(0); this.moves.push((dt) => { t = Math.min(1, t + dt / s); f(t); if (t >= 1) { r(); return true; } }); }); }
  moveTo(a, x, y, speed = 1.6, clip = 'walk', after = 'idle', trail) {
    const tk = a.mv = {}, x0 = a.x, y0 = a.y, d = Math.hypot(x - x0, y - y0); if (d < .02) return Promise.resolve();
    const s = (x - y) - (x0 - y0); if (Math.abs(s) > .05 && clip && clip !== 'jump') a.face = s > 0 ? 1 : -1; if (clip) a.play(clip);
    return new Promise((r) => { let t = 0; this.moves.push((dt) => { if (a.mv !== tk) { r(); return true; } t = Math.min(1, t + dt * speed / d); a.x = x0 + (x - x0) * t; a.y = y0 + (y - y0) * t; if (trail) this.ghost(a); if (t >= 1) { if (after) a.play(after); r(); return true; } }); });
  }
  beastAt(id, kind, x, y) { const a = new Beast(id, kind, x, y); this.actors.set(id, a); return a; }
  ghost(a) { if (!a.gt || this.t - a.gt > .035) { a.gt = this.t; a.ghost.push({ x: a.x, y: a.y, z: a.z, p: a.pose(), a: .5 }); } }
  camTo(x, y, z, s) { this.follow = null; const c = this.cam, X = (x - y) * 16, Y = (x + y) * 8; if (!s) { c.x = X; c.y = Y; c.z = z || c.z; this.camT = null; return Promise.resolve(); } const a = { ...c }, tk = this.camT = {}; return this.tween(s, (t) => { if (this.camT !== tk) return; t = ease(t); c.x = a.x + (X - a.x) * t; c.y = a.y + (Y - a.y) * t; if (z) c.z = a.z + (z - a.z) * t; }); }
  light(amb, s = 0) { if (!s) { this.amb = amb.slice(); return; } const a = this.amb.slice(); return this.tween(s, (t) => { this.amb = a.map((v, i) => v + (amb[i] - v) * t); }); }
  flash(c = 0xffffff, a = 1) { this.flashC = c; this.flashA = a; }
  shake(a = 4) { this.shakeA = Math.max(this.shakeA, a); }
  // —— 特效 ——
  p(o) { if (this.parts.length < 900) this.parts.push({ vx: 0, vy: 0, vz: 0, g: 0, life: 1, t: 0, s: 1, glow: 0, ...o }); }
  burst(kind, x, y, z = 12, n = 14) {
    const R = Math.random;
    for (let i = 0; i < n; i++) { const a = R() * TAU, v = R();
      if (kind === 'spark') this.p({ x, y, z, vx: Math.cos(a) * 2.6 * v, vy: Math.sin(a) * 2.6 * v, vz: 20 + 60 * R(), g: 180, life: .25 + .3 * R(), c: [0xffffff, 0xffe08a, 0xff9a3a], glow: 1 });
      if (kind === 'blood') this.p({ x, y, z, vx: Math.cos(a) * 1.4 * v, vy: Math.sin(a) * 1.4 * v, vz: 20 + 40 * R(), g: 200, life: .5, c: [0xb22a2e, 0x7a1a22], s: 1 + (R() > .7) });
      if (kind === 'dust') this.p({ x, y, z: 1, vx: Math.cos(a) * 1.3 * v, vy: Math.sin(a) * 1.3 * v, vz: 5 * R(), life: .5 + .3 * R(), c: [0xb7a68a, 0x8d7d68], s: 2, a: .5 });
      if (kind === 'qi') this.p({ x: x + Math.cos(a) * 1.6, y: y + Math.sin(a) * 1.6, z: z * R() * 2, vx: -Math.cos(a) * 1.5, vy: -Math.sin(a) * 1.5, vz: 10, life: .9 + .3 * R(), c: [0xe8fff6, 0x8ff0d0, 0x4fb8b0], glow: 1 });
      if (kind === 'dark') this.p({ x: x + .4 * Math.cos(a) * v, y: y + .4 * Math.sin(a) * v, z: z * R(), vz: 14 + 10 * R(), life: 1.1, c: [0x6b2f5c, 0x3a1f3a, 0x1d1420], s: 2, a: .8 });
      if (kind === 'ash') this.p({ x, y, z, vx: (R() - .3) * 3, vy: (R() - .5) * 2, vz: 24 * R(), g: 26, life: .9, c: [0xd9d0c0, 0xa59a8a], s: 2, a: .7 });
      if (kind === 'coin') this.p({ x, y, z, vx: Math.cos(a) * .5 * v, vy: Math.sin(a) * .5 * v, vz: 45 + 25 * R(), g: 150, life: .7, c: [0xffe08a, 0xe0a83a], s: 2, glow: 1 });
      if (kind === 'leaf') this.p({ x, y, z, vx: Math.cos(a) * 1 * v, vy: Math.sin(a) * v, vz: 25 * R(), g: 40, life: .8, c: [0x9ecb6a, 0x6fae4a], s: 1 + (R() > .5) });
      if (kind === 'water') this.p({ x: x + (R() - .5) * .7, y: y + (R() - .5) * .7, z: 12 * R() + 4, vz: -5, g: 70, life: .4, c: [0xcfeaf5, 0x7fb7d0] });
    }
  }
  fire(x, y, z = 6, k = 1) { const R = Math.random; if (R() < .55 * k) this.p({ x: x + (R() - .5) * .28 * k, y: y + (R() - .5) * .28 * k, z, vz: 16 + 16 * R(), life: .35 + .35 * R(), c: [0xfff0a0, 0xffb03a, 0xf0602a, 0x8a2a20], s: 2, glow: 1 }); if (R() < .07 * k) this.p({ x, y, z: z + 10, vx: (R() - .5) * .6, vz: 24, life: 1.4, c: [0xffb050, 0xd05020], glow: 1 }); if (R() < .1 * k) this.p({ x, y, z: z + 16, vz: 13, vx: .15, life: 1.6, c: [0x5a5560, 0x3a3740], s: 3, a: .25 }); }
  arc(x, y, z, dir, r = 15, col = 0xdff6ff, from = -2.2, to = 1.1) { this.arcs.push({ x, y, z, dir, r, col, from, to, t: 0 }); }
  arcAt(a, up, col, r) { this.arc(a.x + .25 * a.face, a.y - .25 * a.face, 15, a.face, r || 16, col, up ? 1.3 : -2.1, up ? -1.9 : 1.1); }
  fx(kind, x, y, o = {}) { this.fxs.push({ kind, x, y, t: 0, d: { bolt: .5, swords: 1.3, dome: 1.6, beam: 1, ring: .7, fireball: .6, ice: 1.2, ink: 1.2, sigil: 1.8, slashx: .5 }[kind] || 1, col: 0xdff6ff, ...o }); }
  drawFx(b, pt, f, W, H) {
    const k = f.t / f.d, [X, Y] = pt(f.x, f.y, 0), c = (a = 1, q = f.col) => css(q, a), R = Math.round, dot = (x, y, s = 1) => b.fillRect(R(x), R(y), s, s);
    if (f.kind === 'bolt') { const s = Math.floor(f.t * 18); for (let q = 0; q < 2; q++) { let x = X + (hash(s, q) - .5) * 40, y = -4; b.fillStyle = q ? c(.7) : c(1, 0xffffff); while (y < Y - 4) { const nx = x + (hash(s, y | 0, q) - .5) * 14 + (X - x) * .12, ny = y + 7; for (let i = 0; i <= 7; i++) dot(x + (nx - x) * i / 7, y + i, q ? 3 : 2); x = nx; y = ny; } } }
    if (f.kind === 'swords') for (let i = 0; i < 12; i++) { const u = Math.min(1, Math.max(0, f.t * 2.6 - i * .14)), x = X + (hash(i, 3) - .5) * 60, y = Y + (hash(i, 4) - .5) * 24; if (u <= 0) continue; const h = (1 - u * u) * 130; b.fillStyle = c(1, 0xffffff); b.fillRect(R(x), R(y - h - 15), 1, 14); b.fillStyle = c(.8); b.fillRect(R(x) - 1, R(y - h - 16), 3, 2); if (u < 1) { b.fillStyle = c(.35); b.fillRect(R(x), R(y - h - 40), 1, 24); } }
    if (f.kind === 'dome' || f.kind === 'ring' || f.kind === 'sigil') { const r = f.kind === 'ring' ? 6 + k * 46 : 26 * Math.min(1, k * 5), al = 1 - k; b.fillStyle = c(al); const n = 90; for (let i = 0; i < n; i++) { const a = i / n * TAU + (f.kind === 'sigil' ? f.t * 2 : 0); dot(X + Math.cos(a) * r, Y + Math.sin(a) * r * .5); if (f.kind === 'dome') { dot(X + Math.cos(a) * r, Y - Math.abs(Math.sin(a)) * r * 1.35); if ((i * 7) % 11 === 0) dot(X + Math.cos(a) * r * hash(i), Y - hash(i, 2) * r * .9); } if (f.kind === 'sigil') { dot(X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .3); if (i % 15 < 5) dot(X + Math.cos(a) * r * (.6 + .08 * (i % 15)), Y + Math.sin(a) * r * .5 * (.6 + .08 * (i % 15))); } } }
    if (f.kind === 'beam') { const w = 9 * Math.sin(k * 3.14); b.fillStyle = c(.35); b.fillRect(R(X - w), 0, R(w * 2), R(Y)); b.fillStyle = c(.9, 0xffffff); b.fillRect(R(X - w / 3), 0, Math.max(1, R(w * .66)), R(Y)); }
    if (f.kind === 'fireball') { const [x0, y0] = pt(f.fx ?? f.x, f.fy ?? f.y, 16), x = x0 + (X - x0) * k, y = y0 + (Y - 14 - y0) * k - Math.sin(k * 3.14) * 12; for (let i = 0; i < 16; i++) { b.fillStyle = c(1 - i / 18, i < 5 ? 0xffffff : f.col); dot(x - (X - x0) * .02 * i + (hash(i, f.t * 30 | 0) - .5) * 5, y + (hash(i, f.t * 30 | 0, 2) - .5) * 5, i < 8 ? 3 : 2); } }
    if (f.kind === 'ice') for (let i = 0; i < 10; i++) { const h = Math.min(1, k * 5) * (10 + hash(i) * 16) * Math.min(1, (1 - k) * 4), x = X + (hash(i, 1) - .5) * 34, y = Y + (hash(i, 2) - .5) * 14; for (let q = 0; q < h; q++) { b.fillStyle = c(.95, q % 4 ? f.col : 0xffffff); b.fillRect(R(x - (h - q) / 9), R(y - q), Math.max(1, R((h - q) / 4.5)), 1); } }
    if (f.kind === 'ink') for (let i = 0; i < 60; i++) { const a = hash(i) * TAU, r = hash(i, 1) * 34 * Math.min(1, k * 4); b.fillStyle = css(f.col === 0xdff6ff ? 0x17131a : f.col, (1 - k) * .9); dot(X + Math.cos(a) * r, Y - 12 + Math.sin(a) * r * .7, 1 + hash(i, 2) * 4 | 0); }
    if (f.kind === 'slashx') for (const q of [-1, 1]) for (let i = -22; i < 22; i++) { b.fillStyle = c(1 - k, Math.abs(i) < 12 ? 0xffffff : f.col); b.fillRect(R(X + i), R(Y - 14 + i * q * .8), 1, Math.max(1, R(4 * (1 - Math.abs(i) / 22)))); }
  }
  toScreen(x, y, z = 0) { const c = this.cam; return [((x - y) * 16 - c.x) * c.z + this.W / 2, ((x + y) * 8 - z - c.y) * c.z + this.H * .44]; }
  toWorld(px, py) { const c = this.cam, X = (px - this.W / 2) / c.z + c.x, Y = (py - this.H * .44) / c.z + c.y; return [(X / 16 + Y / 8) / 2, (Y / 8 - X / 16) / 2]; }
  // —— 帧 ——
  step(real) {
    real = Math.min(.05, real) * this.ff; const n = Math.ceil(real / .05); for (let i = 0; i < n; i++) this.tick(real / n);
  }
  tick(rdt) {
    const dt = rdt * this.slow; this.t += dt;
    const w = this.waits; this.waits = []; for (const q of w) (q.t -= dt) <= 0 ? q.r() : this.waits.push(q);
    const m = this.moves; this.moves = []; for (const f of m) if (!f(dt)) this.moves.push(f);
    for (const a of this.actors.values()) { a.step(dt); for (const g of a.ghost) g.a -= dt * 1.7; a.ghost = a.ghost.filter((g) => g.a > 0); if (a.weapon === 'torch' && a.tip) this.fire(a.x + a.tip[0] / 32, a.y - a.tip[0] / 32, -a.tip[1], .7); }
    for (const p of this.parts) { p.t += dt; p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0 && p.g) { p.z = 0; p.vz = 0; p.vx *= .5; p.vy *= .5; } }
    this.parts = this.parts.filter((p) => p.t < p.life); for (const a of this.arcs) a.t += dt; this.arcs = this.arcs.filter((a) => a.t < .3); for (const f of this.fxs) f.t += dt; this.fxs = this.fxs.filter((f) => f.t < f.d);
    this.shakeA *= Math.exp(-rdt * 7); this.flashA *= Math.exp(-rdt * 6);
    if (this.follow) { const f = this.follow, k = 1 - Math.exp(-rdt * 4), as = f.map((i) => this.actors.get(i)).filter(Boolean); if (as.length) { const x = as.reduce((s, a) => s + a.x, 0) / as.length, y = as.reduce((s, a) => s + a.y, 0) / as.length; this.cam.x += ((x - y) * 16 - this.cam.x) * k; this.cam.y += ((x + y) * 8 - 8 - this.cam.y) * k; } }
    for (const l of this.lights) if (l.fire && l.on !== 0) this.fire(l.x, l.y, l.z || 6, l.fire);
    if (this.drift && Math.random() < dt * 5) { const [x, y] = this.toWorld(Math.random() * this.W * 1.2, Math.random() * this.H * .8); const d = this.drift; this.p(d === 'fly' ? { x, y, z: 8, vx: Math.random() - .5, vy: Math.random() - .5, vz: 2, life: 2.4, c: [0x4f6a30, 0xe8ff9a, 0xb8e060, 0x4f6a30], glow: 1 } : { x, y, z: 40, vx: .8, vy: -.3, vz: -12, life: 3.4, c: [d === 'petal' ? 0xf3c3c6 : 0xc9a24e], s: 1 + (Math.random() > .5) }); }
    this.onTick && this.onTick(dt); if (this.baking) { const k = this.baking; if (k.sc !== this.scene) { if (!this.stack) this.baking = null; } else { const r = k.it.next(); if (r.done) { this.setBaked(r.value); this.baking = null; } } }
  }
  draw() {
    if (!this.scene) return; const c = this.cam, b = this.b, W = Math.ceil(this.W / c.z), H = Math.ceil(this.H / c.z); if (this.buf.width !== W || this.buf.height !== H) { this.buf.width = W; this.buf.height = H; }
    const sh = this.shakeA, X0 = c.x + (Math.random() - .5) * sh, Y0 = c.y + (Math.random() - .5) * sh, cx = Math.round(X0), cy = Math.round(Y0), pt = (x, y, z = 0) => [(x - y) * 16 - cx + W / 2, (x + y) * 8 - z - cy + H * .44], items = [], acts = [], T = this.t;
    // 物件：按屏幕裁剪；草木按编号错开相位
    const seen = (x, y, m) => { const [X, Y] = pt(x, y); return X > -m && X < W + m && Y > -m * .6 && Y < H + m * 1.5; }; for (const o of this.objs) if (!o.hide && seen(o.x + 1, o.y + 1, 110)) items.push({ key: o.m.key, make: o.m.make, x: o.x, y: o.y, a: o.a, noShadow: o.flat }); { const now = performance.now(), d = now - (this.ft || now); this.ft = now; if (d < 250) { this.fe = (this.fe || 16) * .98 + d * .02; if (this.fe > 26 && (this.lite || 0) < 2 && now - (this.lt || (this.lt = now)) > 5000) { this.lite = (this.lite || 0) + 1; this.lt = now; this.fe = 16; } } } const lite = this.lite || 0; let fi = 0; for (const o of this.flora) if ((!o.fl || !lite || ++fi % (lite + 1) === 0) && seen(o.x, o.y, o.fl ? 24 : 90)) items.push({ key: o.m.key, make: o.m.make, x: o.x, y: o.y, s: o.s, r: o.r, tint: o.tint, noShadow: o.fl });
    for (const a of this.actors.values()) { if (a.hide || !seen(a.x, a.y, 50)) continue; for (const g of a.ghost) acts.push({ a, x: g.x - .02, y: g.y - .02, z: g.z, p: g.p, al: g.a * .6 }); acts.push({ a, x: a.x, y: a.y, z: a.z, al: a.alpha }); if (!a.sh) a.sh = 1; items.push({ key: 'blob', make: blob, x: a.x, y: a.y, z: .015, s: a.clip === 'dead' || a.clip === 'lie' ? 1.7 : 1, noShadow: 1, a: .55 }); }
    const li = [], [mx, my] = this.toWorld(this.W / 2, this.H * .44), fk = (x) => 1 + .06 * Math.sin(T * 11 + x * 9) + .04 * Math.sin(T * 23); for (const q of this.lights) if (q.on !== 0) li.push({ x: q.x, y: q.y, z: q.z || 8, r: q.r * 1.25 * fk(q.x), c: q.c || 0xffa85a, k: 1.9 * (q.on ?? 1) * (q.k || 1) }); for (const a of this.actors.values()) { if (a.light) li.push({ x: a.x + .3, y: a.y + .3, z: 20 + a.z, r: a.light * 1.3, c: a.lightC || 0xffe0b0, k: 1.6 }); if (a.weapon === 'torch') li.push({ x: a.x + .2, y: a.y + .2, z: 26, r: 80 * fk(a.x), c: 0xff8a3a, k: 1.8 }); } for (const a of this.arcs) li.push({ x: a.x, y: a.y, z: a.z, r: 60, c: a.col, k: 1.6 * (1 - a.t / .3) }); for (const f of this.fxs) if (f.kind !== 'ink') li.push({ x: f.x + .3, y: f.y + .3, z: 22, r: 90, c: f.col, k: 1.8 * (1 - f.t / f.d) }); { const n = Math.max(0, Math.min(1, (.95 - this.amb[1]) / .4)); if (n > .02 && !this.scene.indoor) for (const o of this.objs) { const L = LAMPS[o.name]; if (!L || o.hide || !seen(o.x + 1, o.y + 1, 120)) continue; const x = o.x + L[0], y = o.y + L[1]; if (!li.some((q) => Math.hypot(q.x - x, q.y - y) < 1)) li.push({ x, y, z: L[2], r: L[3] * fk(x), c: L[4], k: L[5] * n }); } } li.sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my));
    // 叠加层：粒子、法术、雨雪、标记
    b.clearRect(0, 0, W, H); const dp = (q) => { const [x, y] = pt(q.x, q.y, q.z), k = q.t / q.life; b.globalAlpha = (q.a || 1) * Math.min(1, (1 - k) * 2.5) * (q.glow ? 1 : .55 + .45 * this.amb[1]); b.fillStyle = css(q.c[Math.min(q.c.length - 1, k * q.c.length | 0)]); b.fillRect(Math.round(x), Math.round(y), q.s, q.s); }; for (const q of this.parts) dp(q); b.globalAlpha = 1;
    for (const a of this.arcs) { const [X, Y] = pt(a.x, a.y, a.z), k = a.t / .3, h = a.from + (a.to - a.from) * Math.min(1, k * 2.2), t0 = a.from + (a.to - a.from) * Math.max(0, k * 1.6 - .6), n = 34; for (let i = 0; i < n; i++) { const u = i / n, g = t0 + (h - t0) * u, th = 1 + 4 * Math.sin(u * 3.14) * (1 - k); for (let q = 0; q < th; q++) { b.fillStyle = css(q < 1.5 ? 0xffffff : a.col, 1 - k * .7); b.fillRect(Math.round(X + Math.cos(g) * (a.r - q) * a.dir), Math.round(Y + Math.sin(g) * (a.r - q) * .8), 1, 1); } } }
    for (const f of this.fxs) this.drawFx(b, pt, f, W, H); if (!this.scene.indoor) this.sky(b, W, H);
    this.overlay && this.overlay(b, pt); for (const a of this.actors.values()) if (a.hp) { const [x, y] = pt(a.x, a.y), w = 18; b.fillStyle = '#1a1216'; b.fillRect(x - w / 2 - 1 | 0, y + 4 | 0, w + 2, 4); b.fillStyle = a.hpC || '#d8483e'; b.fillRect((x - w / 2) | 0, (y + 5) | 0, Math.max(1, w * a.hp), 2); } if (this.flashA > .02) { b.fillStyle = css(this.flashC, this.flashA * .55); b.fillRect(0, 0, W, H); }
    if (lite) li.length = Math.min(li.length, lite > 1 ? 8 : 14); this.gl.draw(this, items, acts, this.buf, { W, H, cx, cy, ox: X0 - cx, oy: cy - Y0, lights: li, dof: this.dof, ver: this.ver });
  }
  sky(b, W, H) {
    if (this.snow > 0) { b.fillStyle = 'rgba(245,250,255,.85)'; const n = this.snow * W * H / 520; for (let i = 0; i < n; i++) { const y = (hash(i, 1) * H + this.t * (14 + 12 * hash(i, 2))) % H, x = (hash(i) * W + Math.sin(this.t + i) * 6 + W) % W; b.fillRect(x | 0, y | 0, 1 + (i % 5 === 0), 1); } }
    if (this.rain > 0) { b.fillStyle = 'rgba(180,205,235,.3)'; const n = this.rain * W * H / 420; for (let i = 0; i < n; i++) { const s = 170 + 90 * hash(i, 2), y = (hash(i, 1) * H + this.t * s) % (H + 14) - 7, x = (hash(i) * W - this.t * s * .16 + 1e5) % W; for (let q = 0; q < 6; q++) b.fillRect(x - (q >> 2) | 0, y + q | 0, 1, 1); } b.fillStyle = 'rgba(200,222,240,.4)'; for (let i = 0; i < n * .7; i++) { const k = Math.floor(this.t * 6 + i * .37); b.fillRect(hash(i, k) * W | 0, hash(i, k, 4) * H | 0, 2, 1); } }
  }
}
const blob = () => { const m = new Mesh(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, c = (i + 1) / 10 * 6.2832; m.tri([0, 0, 0], [Math.cos(a) * .26, Math.sin(a) * .26, 0], [Math.cos(c) * .26, Math.sin(c) * .26, 0], 0x0c0a10, 0, [0, 0, 1]); } return m; };
// 入夜自动亮灯：[偏移 x, y, 高, 半径, 色, 强度]
const LAMPS = { lantern: [.5, .5, 22, 62, 0xff9a48, 1.7], hall: [2.1, 3.1, 14, 74, 0xffa850, 1.8], hut: [1.8, 2.8, 14, 74, 0xffa850, 1.8], stall: [1, 1.6, 16, 46, 0xffb060, 1.1] };
