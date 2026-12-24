// 分镜解释器：剧情只是一串短指令。以后由 DeepSeek 直接输出同样的指令，这里照演
import * as A from './audio.js';
import { $ } from './ui.js';
import { ELS, clamp } from './data.js';
const SPD = { walk: 1.7, run: 4.6, sneak: 1, slow: .9 };
export class Stage {
  constructor(eng, ui) { this.e = eng; this.ui = ui; this.names = {}; }
  a(id) { return this.e.actors.get(id); }
  pos(p) { if (Array.isArray(p)) return p; const a = this.a(p); return a ? [a.x, a.y] : [0, 0]; }
  faceTo(a, p) { const [x, y] = this.pos(p), d = (x - y) - (a.x - a.y); if (Math.abs(d) > .02) a.face = d > 0 ? 1 : -1; }
  async run(list) { let r; for (const c of list) if (c) r = await this.do(c); return r; }
  async do([op, ...v]) {
    const e = this.e, a = typeof v[0] === 'string' ? this.a(v[0]) : null;
    switch (op) {
      case 'wait': return e.wait(v[0]);
      case 'par': return Promise.all(v.map((c) => Array.isArray(c[0]) ? this.run(c) : this.do(c)));
      case 'go': this.do(v); return; // 不等待
      case 'enter': { const [id, look, x, y, o] = v; e.actor(id, look, x, y, o); return; }
      case 'exit': e.actors.delete(v[0]); return;
      case 'move': return a && e.moveTo(a, v[1], v[2], SPD[v[3] || 'walk'], v[3] === 'slow' ? 'walk' : v[3] || 'walk', v[4] === undefined ? 'idle' : v[4]);
      case 'dash': return a && e.moveTo(a, v[1], v[2], 13, v[3] || 'run', v[4] || 'guard', true);
      case 'act': a && a.play(v[1]); return v[2] ? e.wait(v[2]) : undefined;
      case 'arm': a && (a.weapon = v[1]); return;
      case 'face': return a && this.faceTo(a, v[1]);
      case 'say': { const s = this.a(v[0]); return this.ui.say(s || v[0], this.names[v[0]] || v[2] || (s && s.name) || '', v[1], s && !s.beast ? s.look : null, v[3]); }
      case 'nar': return this.ui.nar(v[0], v[1]);
      case 'cam': { const [x, y] = this.pos(v[0]); return e.camTo(x, y, v[1], v[2]); }
      case 'follow': e.follow = v; return;
      case 'light': return e.light(v[0], v[1]);
      case 'rain': e.rain = v[0]; A.rain(v[0]); return;
      case 'thunder': e.flash(0xcfe0ff, 1); setTimeout(() => A.play('thunder'), 220); return e.wait(.12).then(() => e.flash(0xcfe0ff, .7));
      case 'burst': { const [x, y] = this.pos(v[1]); return e.burst(v[0], x, y, v[2] || 14, v[3] || 16); }
      case 'shake': return e.shake(v[0]);
      case 'slow': e.slow = v[0]; return;
      case 'sfx': return A.play(v[0]);
      case 'music': return A.music(v[0]);
      case 'black': return this.ui.black(v[0], v[1]);
      case 'bars': return this.ui.bars(v[0]);
      case 'jump': return a && e.tween(v[3] || .6, ((x, y) => (t) => { a.x = x + (v[1] - x) * t; a.y = y + (v[2] - y) * t; a.z = Math.sin(t * 3.14) * (v[4] || 26); if (!t) a.play('jump'); if (t === 1) { a.play('idle'); e.burst('dust', a.x, a.y, 1, 8); } })(a.x, a.y));
      case 'fx': { const [x, y] = this.pos(v[1]); return e.fx(v[0], x, y, v[2] ? { col: v[2] } : {}); }
      case 'snow': e.snow = v[0]; return;
      case 'flash': return e.flash(v[0] || 0xffffff, v[1] || .8);
      case 'choice': return this.ui.choice(v[0]);
      case 'fn': return v[0]();
    }
    throw new Error('未知分镜指令 ' + op);
  }
  // 演算式打斗：每一合由双方属性掷出结果，再演出来；返回胜者 id
  async duel(ia, ib, sa, sb, { rounds = 9, floor = {} } = {}) {
    const e = this.e, F = { [ia]: { ...sa, id: ia, max: sa.hp }, [ib]: { ...sb, id: ib, max: sb.hp } }, hp = (f) => { this.a(f.id).hp = Math.max(.02, f.hp / f.max); };
    this.a(ia).hpC = '#8fc9b4'; hp(F[ia]); hp(F[ib]); this.a(ia).play('guard'); this.a(ib).play('guard'); this.faceTo(this.a(ia), ib); this.faceTo(this.a(ib), ia); e.follow = [ia, ib]; { const z0 = e.cam.z, z1 = e.W / 128; e.tween(.5, (t) => { e.cam.z = z0 + (z1 - z0) * t; }); } let last = null; const m0 = [(this.a(ia).x + this.a(ib).x) / 2, (this.a(ia).y + this.a(ib).y) / 2]; for (const f of Object.values(F)) [f.cx, f.cy] = m0;
    let k = 0; for (const o of e.actors.values()) if (o.id !== ia && o.id !== ib && !['dead', 'lie', 'collapse', 'fall'].includes(o.clip) && Math.hypot(o.x - m0[0], o.y - m0[1]) < 2.4) { const s = k++ % 2 ? 1 : -1, w = o.clip; e.moveTo(o, m0[0] - 1.5 + s * 1.5, m0[1] - 1.5 - s * 1.5, 3, 'run', w === 'cower' ? w : 'idle').then(() => this.faceTo(o, m0)); }
    for (let i = 0; i < rounds; i++) {
      const A0 = F[ia], B0 = F[ib]; let p = A0.spd / (A0.spd + B0.spd); if (last === ia) p *= .7; if (last === ib) p = 1 - (1 - p) * .7; const at = Math.random() < p ? A0 : B0, df = at === A0 ? B0 : A0, x = this.a(at.id), y = this.a(df.id); last = at.id;
      const side = Math.sign((y.x - y.y) - (x.x - x.y)) || 1, gx = y.x - side * .55, gy = y.y + side * .55; await e.wait(.18 + Math.random() * .25);
      await e.moveTo(x, gx, gy, 14, 'run', null, true); x.face = side; y.face = -side; const mv = ['slash', 'rise_cut', 'stab'][Math.random() * 3 | 0], big = Math.random() < (at.qi || 0); x.play(mv); A.play('swing'); e.arcAt(x, mv === 'rise_cut', at.col || 0xdff6ff, big ? 25 : 16); if (big) { e.slow = .35; e.burst('qi', x.x, x.y, 14, 20); }
      await e.wait(.13); const roll = Math.random() * at.atk - Math.random() * df.def * (big ? .5 : 1);
      if (roll > .12) { const dmg = (6 + roll * 14) * (big ? 1.7 : 1); df.hp = Math.max(floor[df.id] || 0, df.hp - dmg); y.play('hurt'); e.burst('blood', y.x, y.y, 15, 12); e.shake(big ? 9 : 5); e.flash(0xffffff, .3); A.play('hit'); hp(df); e.slow = .12; await e.wait(.035); e.slow = 1; await e.moveTo(y, y.x + side * .5, y.y - side * .5, 6, null, null); }
      else if (roll > -.4) { y.play('parry'); e.burst('spark', (x.x + y.x) / 2, (x.y + y.y) / 2, 16, 18); A.play('clang'); e.shake(4); e.slow = .15; await e.wait(.03); e.slow = 1; await e.moveTo(y, y.x + side * .25, y.y - side * .25, 5, null, null); }
      else { await e.moveTo(y, y.x + side * .9, y.y - side * .9, 12, 'jump', 'guard', true); y.face = -side; }
      e.slow = 1; if (F[ia].hp <= 0 || F[ib].hp <= 0) break; await e.wait(.12); x.play('guard'); y.play('guard'); const rx = (x.x + y.x) / 2, ry = (x.y + y.y) / 2, dd = Math.hypot(rx - A0.cx, ry - A0.cy); // 拉回场地中央
      const px = dd > 1.6 ? A0.cx : rx, py = dd > 1.6 ? A0.cy : ry; await Promise.all([e.moveTo(x, px - side * 1.05, py + side * 1.05, 5, null, 'guard'), e.moveTo(y, px + side * 1.05, py - side * 1.05, 5, null, 'guard')]); x.face = side; y.face = -side;
    }
    this.a(ia).hp = this.a(ib).hp = 0; e.slow = 1; const ra = F[ia].hp / F[ia].max, rb = F[ib].hp / F[ib].max; return { win: ra > rb ? ia : ib, close: Math.abs(ra - rb) < .25 };
  }
  // 群战：双方各自寻敌、出招、闪避，胜负由战力和临场骰子决定
  async battle(TA, TB, { limit = 24 } = {}) {
    const e = this.e, all = [...TA.map((f) => ({ ...f, side: 0 })), ...TB.map((f) => ({ ...f, side: 1 }))].filter((f) => this.a(f.id)); for (const f of all) { f.hp = f.max = 50; f.a = this.a(f.id); f.a.hp = 1; f.a.hpC = f.side ? '#d8483e' : '#8fc9b4'; if (!f.a.weapon && f.w) f.a.weapon = f.w; f.a.play('guard'); f.home = [f.a.x, f.a.y]; } const live = (s) => all.filter((f) => f.side === s && f.hp > 0), over = () => !live(0).length || !live(1).length || T > limit; let T = 0, stop = false; const t0 = e.t; e.follow = all.slice(0, 6).map((f) => f.id); { const z0 = e.cam.z, z1 = e.W / (all.length > 3 ? 175 : 140); e.tween(.6, (t) => { e.cam.z = z0 + (z1 - z0) * t; }); }
    const hurt = async (q, dmg, big, col, x) => { if (q.hp <= 0) return; q.hp -= dmg; q.a.hp = Math.max(.02, q.hp / q.max); e.burst(big ? 'spark' : 'blood', q.a.x, q.a.y, 15, big ? 18 : 10); A.play('hit'); e.shake(big ? 8 : 3); if (q.hp <= 0) { q.a.mv = {}; q.a.hp = 0; q.a.play(Math.random() < .5 ? 'fall' : 'collapse'); e.shake(6); e.follow = all.filter((f) => f.hp > 0).slice(0, 6).map((f) => f.id); return; } q.a.play('hurt'); const s = Math.sign((q.a.x - q.a.y) - (x.x - x.y)) || 1; await e.moveTo(q.a, q.a.x + s * .3, q.a.y - s * .3, 6, null, null); };
    const act = async (f) => { await e.wait(.2 + Math.random() * .9); while (!over() && f.hp > 0) { const foes = live(1 - f.side); if (!foes.length) break; const q = foes.sort((m, n) => Math.hypot(m.a.x - f.a.x, m.a.y - f.a.y) - Math.hypot(n.a.x - f.a.x, n.a.y - f.a.y))[0], k = clamp((f.pow / q.pow) ** .75, .35, 2.8), col = ELS[f.el] || 0xdff6ff, cast = Math.random() < .3; this.faceTo(f.a, q.id);
      if (cast) { f.a.play(['summon', 'cast', 'palm'][Math.random() * 3 | 0]); if (f.art) this.shout(f.a, f.art, col); A.play('qi'); e.burst('qi', f.a.x, f.a.y, 14, 12); await e.wait(.42); if (f.hp <= 0 || over()) break; const kind = { 火: 'fireball', 雷: 'bolt', 冰: 'ice', 剑: 'swords', 毒: 'ink', 影: 'slashx', 木: 'ring', 金: 'dome' }[f.el] || 'slashx'; if (f.el === '木' || f.el === '金') { e.fx(kind, f.a.x, f.a.y, { col }); f.hp = Math.min(f.max, f.hp + 9); f.a.hp = f.hp / f.max; } else { e.fx(kind, q.a.x, q.a.y, { col, fx: f.a.x, fy: f.a.y }); if (f.el === '雷') { A.play('thunder'); e.flash(0xcfe0ff, .5); } await e.wait(kind === 'swords' ? .55 : .4); await hurt(q, (9 + Math.random() * 11) * k, true, col, f.a); } }
      else { const s = Math.sign((q.a.x - q.a.y) - (f.a.x - f.a.y)) || 1; await e.moveTo(f.a, q.a.x - s * .55 + (Math.random() - .5) * .2, q.a.y + s * .55, 9, 'run', null, true); if (f.hp <= 0 || over()) break; f.a.play(f.a.weapon ? ['slash', 'rise_cut', 'stab', 'spin'][Math.random() * 4 | 0] : ['palm', 'kick'][Math.random() * 2 | 0]); A.play('swing'); e.arcAt(f.a, Math.random() < .4, col); await e.wait(.14); if (q.hp > 0) { const r = Math.random(); if (r < clamp(.64 + (k - 1) * .16, .35, .9)) await hurt(q, (5 + Math.random() * 9) * k, false, col, f.a); else if (r < .9) { q.a.play('parry'); A.play('clang'); e.burst('spark', (f.a.x + q.a.x) / 2, (f.a.y + q.a.y) / 2, 16, 12); } else e.moveTo(q.a, q.a.x + s * .8, q.a.y - s * .8, 11, 'jump', 'guard', true); } if (Math.random() < .5) e.moveTo(f.a, f.a.x - s * .8, f.a.y + s * .8, 6, null, 'guard'); }
      await e.wait(.3 + Math.random() * .7); if (f.hp > 0) f.a.play('guard'); } };
    const clock = (async () => { while (!over() && !stop) { await e.wait(.1); T = e.t - t0; } })(); await Promise.all([...all.map(act), clock]); stop = true; const h = (s) => live(s).reduce((a, f) => a + f.hp, 0); for (const f of all) { f.a.hp = 0; if (f.hp > 0) f.a.play('idle'); } e.follow = null; return { win: h(0) > h(1), down: all.filter((f) => f.hp <= 0).map((f) => f.id) };
  }
  shout(a, text, col) { const [x, y] = this.e.toScreen(a.x, a.y, 44), f = document.createElement('div'); f.className = 'shout'; f.textContent = text; f.style.cssText = `left:${x}px;top:${y}px;color:#${(col || 0xffffff).toString(16).padStart(6, '0')}`; $('#stage').append(f); setTimeout(() => f.remove(), 1200); }
}
