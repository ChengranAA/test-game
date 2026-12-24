import { PLOTS } from './scenes.js';
import { h, $ } from './ui.js';
import * as A from './audio.js';
import { mkLook } from './data.js';
import { ROLES } from './wardrobe.js';
import { meet, feel } from './souls.js';
const HERB = [{ n: '凝露草', seed: 1, price: 4, grow: 13, d: '长得快，清热止血' }, { n: '赤阳花', seed: 2, price: 7, grow: 19, d: '性烈，炼丹主药' }, { n: '夜息兰', seed: 4, price: 13, grow: 11, d: '只在夜里生长' }];
const PILL = [{ n: '回春丹', need: [0, 1], price: 14 }, { n: '安神丹', need: [0, 2], price: 20 }];
const Q = ['下品', '中品', '上品'], QK = [.7, 1, 1.7], DAY = 46, RENT = 40, NIGHT = .74;
const C = ['#7fc48a', '#f0764a', '#9b8cff'];
export class Garden {
  constructor(S, F) { Object.assign(this, { S, F, e: S.e, ui: S.ui, coin: 12, rep: 0, bag: [0, 0, 0], pills: {}, day: 1, p: .12, plots: [], q: [], busy: false, cust: [], next: 5, task: 'water', shiBusy: false, live: false, sold: 0, brewed: 0, hold: 0, rate: 1, speed: 1 }); }
  setup() { for (const [x, y] of PLOTS) this.plots.push({ x, y, k: -1, g: 0, wet: 0, o: null, soil: this.e.add('soil', x, y, [0], { flat: true }) }); }
  nightLights(on) { for (const l of this.e.lights) if (l.night) l.on = on; }
  me() { return this.S.a('me'); }
  // 走过去、做动作、结算
  job(at, clip, dur, fn, face) { if (this.q.length > 7) return this.ui.toast('手头的活够多了', 1); this.q.push({ at, clip, dur, fn, face }); A.play('tap'); this.pump(); }
  async pump() { if (this.busy) return; this.busy = true; while (this.q.length) { const j = this.q[0], m = this.me(); await this.e.moveTo(m, j.at[0], j.at[1], 3.4, 'walk'); if (j.face) this.S.faceTo(m, j.face); if (j.clip) m.play(j.clip); await this.e.wait(j.dur); await j.fn(); m.play('idle'); this.q.shift(); this.hud(); } this.busy = false; }
  sow(p, k) { this.job([p.x - .15, p.y + .75], 'plant', .8, () => { if (p.k >= 0 || p.burn) return; if (this.coin < HERB[k].seed) return this.ui.toast('铜钱不够买种子', 1); this.coin -= HERB[k].seed; Object.assign(p, { k, g: 0, st: 0 }); p.o = this.e.add('herb', p.x, p.y, [k, 0]); this.e.burst('dust', p.x + .5, p.y + .5, 2, 8); A.play('dig'); }, [p.x + .5, p.y + .5]); }
  wet(p) { p.wet = 1; this.e.setSprite(p.soil, 'soil', 1); this.e.burst('water', p.x + .5, p.y + .5, 8, 22); A.play('water'); }
  reap(p) { const k = p.k; this.bag[k] += 2; Object.assign(p, { k: -1, g: 0 }); this.e.remove(p.o); p.o = null; this.e.burst('leaf', p.x + .5, p.y + .5, 8, 14); A.play('pick'); this.float(p.x + .5, p.y + .5, `${HERB[k].n} +2`); }
  float(x, y, t) { const [a, b] = this.e.toScreen(x, y, 26), f = h('div', 'float', t); f.style.left = a + 'px'; f.style.top = b + 'px'; $('#stage').append(f); setTimeout(() => f.remove(), 1300); }
  tap(px, py) {
    if (!this.live || this.paused) return; const [x, y] = this.e.toWorld(px, py), near = (a, b, r) => Math.hypot(x - a, y - b) < r;
    for (const c of this.cust) { if (!c.ready) continue; const [a, b] = this.e.toScreen(c.a.x, c.a.y, 18); if (Math.hypot(a - px, b - py) < 46) return this.deal(c); }
    const p = this.plots.find((p) => x > p.x - .05 && y > p.y - .05 && x < p.x + 1.1 && y < p.y + 1.1);
    if (p) { if (p.k < 0) return this.seeds(p); if (p.g >= 1) return this.job([p.x - .15, p.y + .75], 'plant', .5, () => p.g >= 1 && p.k >= 0 && this.reap(p), [p.x + .5, p.y]); if (p.wet < .5) return this.job([p.x - .2, p.y + .8], 'water', .8, () => this.wet(p), [p.x + .5, p.y]); return this.ui.toast(p.k === 2 && this.p < NIGHT && this.p > .06 ? '夜息兰要等入夜才肯长' : `${HERB[p.k].n}长得正好`); }
    const [fx, fy] = this.e.toScreen(7.7, 10.8, 14); if (Math.hypot(fx - px, fy - py) < 44) return this.brew();
    const [sx, sy] = this.e.toScreen(this.S.a('shi').x, this.S.a('shi').y, 10); if (Math.hypot(sx - px, sy - py) < 34) return this.order();
    const s2 = this.S.a('shen2'); if (s2) { const [a, b] = this.e.toScreen(s2.x, s2.y, 12); if (Math.hypot(a - px, b - py) < 36) return this.aside([['say', 'shen2', this.day < 3 ? '……水。' : '这园子的土，翻得太浅了。']]); }
    if (near(12.7, 8.2, 1.2)) this.ui.toast('井水清得能照见人');
  }
  async aside(l) { if (this.paused) return; this.paused = true; await this.S.run(l); this.paused = false; }
  seeds(p) { this.ui.sheet('种什么？', HERB.map((s, i) => this.row(C[i], s.n, s.d, `${s.seed} 文`, () => { this.ui.closeSheet(); this.sow(p, i); }, this.coin < s.seed))); }
  row(col, t, d, r, fn, dis) { const b = h('button', 'row', null, [h('i', 'dot'), h('div', '', null, [h('b', '', t), h('small', '', d)]), h('em', '', r)]); b.firstChild.style.background = col; b.disabled = !!dis; b.onclick = fn; return b; }
  order() { const go = (t) => () => { this.task = t; this.ui.closeSheet(); this.ui.toast(t === 'water' ? '阿拾去浇水了' : '阿拾去看摊了'); this.hud(); }; this.ui.sheet('让阿拾做什么？', [this.row('#7fb7d0', '浇水', '哪畦干了浇哪畦', this.task === 'water' ? '正在做' : '', go('water')), this.row('#e0a83a', '看摊', '有客就按公道价卖', this.task === 'stall' ? '正在做' : '', go('stall'))]); }
  // —— 买卖 ——
  stock() { const l = []; this.bag.forEach((n, k) => n && l.push({ herb: k, n: HERB[k].n, price: HERB[k].price, id: 'h' + k })); for (const [id, n] of Object.entries(this.pills)) if (n) l.push({ pill: id, n: Q[id[1]] + PILL[id[0]].n, price: Math.round(PILL[id[0]].price * QK[id[1]]), id }); return l; }
  has(w) { return w.herb != null ? this.bag[w.herb] > 0 : this.pills[w.pill] > 0; }
  spawn() { const slot = [0, 1].find((s) => !this.cust.some((c) => c.slot === s)); if (slot === undefined) return; const st = this.stock(), want = st.length ? st[Math.random() * st.length | 0] : { herb: 0, n: HERB[0].n, price: HERB[0].price }, id = 'c' + Math.random(), r = ROLES[Math.random() * ROLES.length | 0], s = meet(this.F.book, id), f = !!r.f || Math.random() < .4, L = mkLook({ role: r.n, seed: Math.random() * 1e6 | 0, era: this.F.book.cur.era, f, age: r.age || 18 + (Math.random() * 34 | 0), face: s.face, birth: s.birth, beard: r.beard }), a = this.e.actor(id, L, 11.2, 19.4), c = { id, a, slot, want, t: 0, job: r.n, s }; if (r.w) a.weapon = r.w; this.cust.push(c); this.e.moveTo(a, 13.1 + slot * 1.5, 16.6 - slot * .8, 2.6).then(() => { c.ready = true; a.face = 1; if (s.kind !== 'new') this.float(a.x, a.y, feel(s)); }); }
  leave(c, line) { c.ready = false; c.gone = true; this.cust = this.cust.filter((q) => q !== c); this.e.moveTo(c.a, 19.6, 11.4, 2.4).then(() => this.e.actors.delete(c.id)); if (line) this.float(c.a.x, c.a.y, line); }
  sell(c, k, rep) { const w = c.want, n = Math.max(1, Math.round(w.price * k)); if (w.herb != null) this.bag[w.herb]--; else this.pills[w.pill]--; this.coin += n; this.rep += rep; this.sold++; this.e.burst('coin', c.a.x, c.a.y, 18, 10); A.play('coin'); this.float(c.a.x, c.a.y, `+${n} 文`); this.leave(c); this.hud(); }
  deal(c) {
    const w = c.want, ok = this.has(w); c.t = -6; const f = (k) => Math.max(1, Math.round(w.price * k)) + ' 文', done = (g) => () => { this.ui.closeSheet(); if (c.gone || !this.has(w)) return; g(); };
    this.ui.sheet(`${c.job}想买「${w.n}」`, ok ? [this.row('#8fc9b4', '贱卖', '这人看着日子不好过', f(.6), done(() => this.sell(c, .6, 1))), this.row('#e0a83a', '公道价', '该多少是多少', f(1), done(() => this.sell(c, 1, 0))), this.row('#d8574a', '抬价', '愿者上钩，也可能扭头就走', f(1.6), done(() => { if (Math.random() < .55) this.sell(c, 1.6, -1); else { this.rep--; A.play('bad'); this.leave(c, '黑心！'); } }))] : [h('p', 'empty', '手头没有这味药。'), this.row('#888', '请他下次再来', '', '', () => { this.ui.closeSheet(); this.leave(c); })]);
  }
  // —— 炼丹：按住添火，把火候留在金线里 ——
  brew() {
    if (this.busy) return this.ui.toast('先把手头的活做完', 1);
    this.ui.sheet('开炉炼丹', PILL.map((r, i) => { const ok = r.need.every((k) => this.bag[k] > 0); return this.row(C[r.need[1]], r.n, r.need.map((k) => `${HERB[k].n} ${this.bag[k]}/1`).join('　'), '一炉两枚', () => this.fire(i), !ok); }));
  }
  async fire(i) {
    const r = PILL[i]; r.need.forEach((k) => this.bag[k]--); this.paused = true; this.ui.closeSheet(); const m = this.me(); await this.e.moveTo(m, 8.5, 11.9, 3.6, 'walk'); this.S.faceTo(m, [7.8, 11.4]); m.play('fan'); const c = { ...this.e.cam }; this.e.camTo(8.4, 11.8, this.e.W / 130, .6); const L = this.e.lights.find((l) => l.id === 'furnace'); L.on = 1; A.play('fire');
    const band = h('div', 'band'), nd = h('div', 'needle'), bar = h('div', 'heat', null, [band, nd]), pct = h('p', 'pct', '按住添火，松手降火'), btn = h('button', 'hold', '按住添火'), box = h('div', 'brew', null, [h('h2', '', r.n), bar, pct, btn]); $('#stage').append(box); document.body.classList.add('brewing');
    let on = false, v = .25, vel = 0, t = 0, good = 0; const dn = (x) => (ev) => { ev.preventDefault(); on = x; btn.classList.toggle('on', x); }; btn.onpointerdown = (ev) => { btn.setPointerCapture?.(ev.pointerId); dn(true)(ev); }; btn.onpointerup = btn.onpointercancel = dn(false); btn.oncontextmenu = (ev) => ev.preventDefault();
    const D = 8, w = .26; await new Promise((res) => { const f = (dt) => { if (this.autoBrew) on = v < .5 + .28 * Math.sin(t * 1.1); t += dt; vel += ((on ? 1.5 : -1.25) - vel * 2.2) * dt; v = Math.max(0, Math.min(1, v + vel * dt)); if (v === 0 || v === 1) vel = 0; const c0 = .5 + .28 * Math.sin(t * 1.1), hit = Math.abs(v - c0) < w / 2; if (hit) good += dt; band.style.left = (c0 - w / 2) * 100 + '%'; band.style.width = w * 100 + '%'; nd.style.left = v * 100 + '%'; bar.classList.toggle('hit', hit); if (t > 1) pct.textContent = `火候 ${Math.round(good / t * 100)}%　剩 ${Math.max(0, D - t).toFixed(0)} 息`; this.e.fire(7.8, 11.35, 10, .4 + v); if (hit && Math.random() < .2) this.e.p({ x: 7.75 + Math.random() * .4, y: 10.8, z: 30, vz: 18, life: 1, c: [0xe8fff6, 0x8ff0d0], glow: 1 }); if (t >= D) { res(); return true; } }; this.e.moves.push(f); });
    const s = good / D, q = s > .62 ? 2 : s > .34 ? 1 : 0, id = `${i}${q}`; this.pills[id] = (this.pills[id] || 0) + 2; this.brewed++; box.remove(); document.body.classList.remove('brewing'); this.e.flash(q === 2 ? 0x9ff0d8 : 0xffd9a0, .7); this.e.burst('qi', 7.7, 10.9, 24, q * 24 + 8); A.play(q ? 'qi' : 'pick'); this.ui.toast(`${Q[q]}${r.n} 两枚`); L.on = 0; m.play('idle'); await this.e.wait(.7); await this.e.tween(.6, (k) => { for (const z of ['x', 'y', 'z']) this.e.cam[z] += (c[z] - this.e.cam[z]) * k; }); this.paused = false; this.hud();
  }
  // —— 每帧 ——
  tick(dt) {
    if (!this.live) return; if (!this.paused && !$('#sheets').classList.contains('on')) {
      dt *= this.speed; this.p += dt / DAY; const nt = this.p > NIGHT || this.p < .06;
      if (this.p >= 1) { this.p = 0; this.day++; this.ui.toast(`第 ${this.day} 日`); this.morning(); }
      for (const p of this.plots) { if (p.wet > 0) { p.wet -= dt / 15; if (p.wet <= 0) this.e.setSprite(p.soil, 'soil', 0); } if (p.k < 0 || p.g >= 1) continue; const s = HERB[p.k]; p.g += dt / s.grow * (p.wet > 0 ? 1 : .15) * (p.k === 2 ? (nt ? 1 : 0) : 1); const st = Math.min(3, p.g * 3 | 0); if (st !== p.st) { p.st = st; this.e.setSprite(p.o, 'herb', p.k, st); if (st === 3) A.play('pick'); } }
      if (!nt && (this.next -= dt) < 0) { this.next = 4.5 + Math.random() * 3; this.spawn(); }
      for (const c of [...this.cust]) if (c.ready && ((c.t += dt) > 17 || nt)) this.leave(c, nt ? '' : '不等了');
      this.shi(); if (this.day === 2 && this.p > .55 && !this.rival) { this.rival = 1; this.visit(); } if (this.day === 3 && this.p > .66) { this.live = false; this.end(); }
    }
    const p = this.p, K = [[0, [.4, .44, .7]], [.06, [.72, .66, .74]], [.13, [1, .95, .88]], [.55, [1, .98, .94]], [.68, [1, .78, .62]], [NIGHT, [.62, .52, .68]], [.8, [.38, .42, .68]], [1, [.4, .44, .7]]]; let i = 0; while (K[i + 1][0] < p) i++; const u = (p - K[i][0]) / (K[i + 1][0] - K[i][0]); this.e.amb = K[i][1].map((v, j) => v + (K[i + 1][1][j] - v) * u); this.nightLights(p > .7 || p < .08 ? 1 : 0); this.e.drift = p > NIGHT || p < .05 ? 'fly' : 'leaf';
    if ((this.hold -= dt) < 0) { this.hold = .25; this.hud(); }
  }
  async shi() {
    const s = this.S.a('shi'); if (this.shiBusy || !s) return; this.shiBusy = true;
    if (this.task === 'water') { const p = this.plots.filter((p) => p.k >= 0 && p.g < 1 && p.wet <= .02).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (p) { await this.e.moveTo(s, p.x + .2, p.y + 1.15, 2.4); if (this.live) { this.S.faceTo(s, [p.x + .8, p.y]); s.play('water'); await this.e.wait(1); if (p.k >= 0 && p.g < 1 && !p.burn) this.wet(p); s.play('idle'); } } else await this.e.wait(.6); }
    else { await this.e.moveTo(s, 12.4, 13.8, 2.4); const c = this.cust.find((c) => c.ready && c.t > 1.5 && this.has(c.want)); if (c && !$('#sheets').classList.contains('on')) this.sell(c, 1, 0); await this.e.wait(.6); }
    this.shiBusy = false;
  }
  async morning() { if (this.F.fate !== 'saved') return; if (this.day === 2) { this.e.actor('shen2', 'shen2', 8.6, 8.7).play('meditate'); await this.aside([['say', 'shi', '他醒了！他坐在门口，不肯吃东西。'], ['say', 'shen2', '……三日断肠。你倒是会解。']]); } }
  async visit() { const hi = this.rep <= -2, lo = this.rep >= 2; await this.aside([['enter', 'jsh', 'v3', 18.6, 12.6], ['move', 'jsh', 14.6, 15.2, 'run'], ['fn', () => { this.S.names.jsh = '济生堂伙计'; }], ['say', 'jsh', lo ? '你这药……就卖这点钱？我们掌柜让我来问问。' : hi ? '好家伙，比我们掌柜还敢要价。' : '新来的？我们掌柜说，镇上卖药的，有一家就够了。'], ['say', 'jsh', '他还说，天干物燥，夜里小心火烛。'], ['go', 'move', 'jsh', 19.6, 11.4]]); setTimeout(() => this.S.do(['exit', 'jsh']), 4000); }
  hud() {
    if (!this.live) return; $('#coin').textContent = this.coin; $('#day').textContent = `第 ${this.day} 日 · ${this.p < .06 ? '拂晓' : this.p < .3 ? '清晨' : this.p < .5 ? '晌午' : this.p < .66 ? '午后' : this.p < NIGHT ? '黄昏' : '入夜'}`; $('#sun').style.width = this.p * 100 + '%';
    const g = $('#goods'), l = this.stock(), k = JSON.stringify([this.bag, this.pills]); if (g.dataset.k !== k) { g.dataset.k = k; g.replaceChildren(...(l.length ? l.map((s) => { const c = h('span', 'good', null, [h('i', 'dot'), document.createTextNode(`${s.n} ${s.herb != null ? this.bag[s.herb] : this.pills[s.pill]}`)]); c.firstChild.style.background = s.herb != null ? C[s.herb] : '#f2d58a'; return c; }) : [h('span', 'good none', '药匣空空')])); }
    $('#goal').textContent = !this.plots.some((p) => p.k >= 0) && !this.sold && !this.bag.some(Boolean) ? '点一块空药畦，播下种子' : !this.sold && !this.bag.some(Boolean) ? (this.plots.some((p) => p.k >= 0 && p.g >= 1) ? '药熟了，点它采收' : '等药长成；土干了就点它浇水') : !this.sold ? '摊前来了客人，就点他谈价' : !this.brewed && this.bag[0] && this.bag[1] ? '凝露草配赤阳花，可以开炉炼丹' : this.coin >= RENT ? `租子够了（${RENT} 文），多攒些总没错` : `第三日傍晚前攒够 ${RENT} 文，还差 ${RENT - this.coin}`; $('#shiB small').textContent = this.task === 'water' ? '浇水中' : '看摊中';
  }
  marks(b, pt) { if (!this.live) return; const y0 = Math.round(Math.sin(this.e.t * 4)); for (const p of this.plots) { if (p.k < 0) continue; const [x, y] = pt(p.x + .5, p.y + .5, 24), X = Math.round(x), Y = Math.round(y) + y0; if (p.g >= 1) { b.fillStyle = '#3a2a1c'; b.fillRect(X - 3, Y - 3, 7, 7); b.fillStyle = '#ffe08a'; b.fillRect(X - 2, Y - 2, 5, 5); b.fillStyle = '#fff8d8'; b.fillRect(X - 1, Y - 1, 2, 2); } else if (p.wet <= 0 && !(p.k === 2 && this.p < NIGHT)) { b.fillStyle = '#1c2c3c'; b.fillRect(X - 2, Y - 4, 5, 8); b.fillStyle = '#8fd0f0'; b.fillRect(X, Y - 3, 1, 2); b.fillRect(X - 1, Y - 1, 3, 4); } }
    for (const c of this.cust) if (c.ready) { const [x, y] = pt(c.a.x, c.a.y, 42), X = Math.round(x), Y = Math.round(y) + y0; b.fillStyle = '#2b2018'; b.fillRect(X - 6, Y - 5, 13, 11); b.fillStyle = '#f3e7cb'; b.fillRect(X - 5, Y - 4, 11, 9); b.fillStyle = c.want.herb != null ? C[c.want.herb] : '#d9a63a'; b.fillRect(X - 2, Y - 2, 5, 5); if (!this.has(c.want)) { b.fillStyle = '#b03a30'; b.fillRect(X - 4, Y, 9, 1); } } }
  run() { return new Promise((r) => { this.done = r; this.live = true; document.body.classList.add('play'); this.e.onTick = (dt) => this.tick(dt); this.e.overlay = (b, pt) => this.marks(b, pt); $('#brewB').onclick = () => !this.paused && this.brew(); $('#shiB').onclick = () => !this.paused && this.order(); $('#fast').onclick = () => { this.speed = this.speed === 1 ? 2.5 : 1; $('#fast').classList.toggle('on', this.speed > 1); }; this.hud(); }); }
  async end() {
    this.ui.closeSheet(); document.body.classList.remove('play'); this.ui.bars(true); this.q.length = Math.min(this.q.length, 1); for (const c of [...this.cust]) this.leave(c); while (this.busy || this.shiBusy) await this.e.wait(.1); this.live = false; const m = this.me();
    await this.S.run([['go', 'cam', [12.8, 12.8], this.e.W / 160, 1.4], ['enter', 'qian', 'qian', 18.6, 12.8], ['par', ['move', 'qian', 14, 13.4], ['move', 'me', 12.6, 12.8, 'walk']], ['face', 'me', 'qian'], ['say', 'qian', '三天到了。四十文。']]);
    if (this.coin >= RENT) { this.coin -= RENT; await this.S.run([['act', 'me', 'hold', .5], ['burst', 'coin', 'qian', 18, 16], ['sfx', 'coin'], ['say', 'qian', '……还真有。行，园子归你种。']]); }
    else { this.F.debt = true; const o = this.e.objs.find((o) => o.name === 'furnace'); await this.S.run([['say', 'me', `只有 ${this.coin} 文。`], ['say', 'qian', '那就对不住了。来人，抬炉子。'], ['go', 'cam', [8.6, 11], this.e.W / 150, .8], ['wait', .9], ['burst', 'dust', [7.8, 11.4], 3, 26], ['fn', () => o && this.e.remove(o)], ['wait', .6], ['cam', [12.8, 12.8], this.e.W / 160, .8]]); }
    await this.S.run([['go', 'move', 'qian', 19, 12.2], ['light', [.62, .5, .66], 1.2], ['exit', 'qian'], ['move', 'shi', 11.6, 12.4], ['say', 'shi', '今晚……好安静啊。']]); this.e.onTick = null; this.done();
  }
  dispose() { this.live = false; this.e.onTick = null; this.e.overlay = null; }
}
