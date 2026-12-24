// 人物的日常：每个人按时辰、差事、性子、年纪、伤病和彼此的牵连，自己找事做。
// 只管画面上的走动与动作，不碰账本。位置互相避让，不扎堆；入夜各自回屋（藏起来），天亮再出门。
import { LOTS, PLOTS, SPINE } from './scenes.js';
import * as S from './sim.js';
import { tiesOf } from './people.js';
import { knows } from './know.js';
import { NIGHT } from './data.js';
import { hash } from './vox.js';

const R = Math.random, pk = (l) => l[R() * l.length | 0], jit = (p, k = .5) => [p[0] + (R() - .5) * k, p[1] + (R() - .5) * k];
// 药园里的几处去处
const DOOR = [9, 8], LAMP = [10, 9], WELL = [13.1, 8.7], FURN = [8.3, 11.3], TREE = [4.3, 12.3], STALL = [13.6, 16], ROCK = [5.6, 9.2], OPEN = [6, 14], EDGE = [3.4, 14.8], YARD = [[7.2, 12.6], [11.6, 12], [8.6, 9.2], [12.2, 10.4], [6.4, 11], [10.6, 13.2]];
const road = () => { const i = 6 + (R() * 4 | 0), u = R(), a = SPINE[i], b = SPINE[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
const WORK = { herb: [['plant', '弯腰侍弄庄稼'], ['water', '在浇水'], ['plant', '在拔草']], craft: [['hammer', '抡着锤子干活'], ['hammer', '叮叮当当地敲'], ['carry', '在搬料']], trade: [['wave', '在招呼客人'], ['hold', '在点货'], ['point', '跟人讲价']], fight: [['slash', '在练刀'], ['guard', '站着桩'], ['palm', '在走拳'], ['kick', '在踢桩']], scheme: [['read', '在看账'], ['think', '对着账本出神']], none: [['sweep', '在扫地'], ['carry', '在搬东西'], ['idle', '守着门']] };
const OFF = [[0, 0], [.85, 0], [0, .85], [-.85, 0], [0, -.85], [.85, .85], [-.85, -.85], [.85, -.85], [-.85, .85], [1.7, 0], [0, 1.7], [-1.7, 0], [0, -1.7], [1.7, 1.7]];
// 头顶的小记号（5×5 点阵）
const EM = { z: ['11110', '00010', '00100', '01000', '11110'], dots: ['00000', '00000', '10101', '00000', '00000'], note: ['00110', '00101', '00100', '01100', '01100'], heart: ['01010', '11111', '11111', '01110', '00100'], sweat: ['00100', '00100', '01110', '01110', '00100'], huh: ['01110', '00010', '00100', '00000', '00100'] }, EC = { z: '#cfe0ff', dots: '#fff6dc', note: '#ffe08a', heart: '#ff9aa8', sweat: '#9fd8ff', huh: '#fff6dc' };

export class Life {
  constructor(W) { this.W = W; this.e = W.e; this.t = 0; }
  get g() { return this.W.g; }
  nm(c) { return c.id === 'me' ? '你' : knows(c, 'name') ? c.name : c.job; }
  lot(c) { const j = S.jobOf(this.g, c.id); return j != null && this.g.bld[j] ? LOTS[j] : null; }
  home(c) { if (this.W.wayC) return jit(this.W.wayC, 2.4); const l = this.lot(c); return l ? [l.fx - .35, l.fy - .35] : DOOR; }
  // 路上：围着歇脚处各做各的
  wayPick(a, c) { const C = this.W.wayC, p = this.g.p, me = c.id === 'me', night = p > NIGHT + .02 || p < .07, kid = c.age < 13; if (night) return me ? { at: jit(C, 1), clip: c.realm > 0 ? 'meditate' : 'sit', t: 9, d: '守着火' } : { at: jit(C, 4.2), clip: 'lie', t: 9, d: '和衣睡下了', em: 'z' };
    return pk([() => ({ at: jit(C, 5), clip: 'idle', t: 4, d: '四处看看' }), () => ({ at: jit(C, 2), clip: 'sit', t: 7, d: '坐着歇脚' }), () => ({ at: jit(C, 4.5), clip: 'plant', t: 5, d: '在草里找能吃的' }), () => ({ at: jit(C, 3), clip: kid ? 'laugh' : c.realm > 0 ? 'meditate' : 'think', t: 7, d: kid ? '追着蚂蚱跑' : c.realm > 0 ? '打坐' : '望着来路出神' }), () => ({ at: jit(C, 2.5), clip: c.sk && c.sk.fight > 25 ? 'slash' : 'drink', t: 5, d: c.sk && c.sk.fight > 25 ? '练了几手' : '喝水' })])(); }
  // 干活的位置：田在田里，铺子在门前，一处多人就错开
  workAt(c, l) { const b = this.g.bld[l.i], d = S.defOf(b), k = hash(c.lk.seed, 9), q = hash(c.lk.seed, 10); return d.lot === 'field' && d.s && d.s.crop ? [l.cx + (k - .5) * 2.2, l.cy + (q - .5) * 2.2] : [l.fx + (k - .5) * 1.8, l.fy + (q - .5) * 1.8]; }
  // 找一个没人占的落脚点
  slot(a, p) { for (const o of OFF) { const x = p[0] + o[0], y = p[1] + o[1]; let ok = 1; for (const b of this.e.actors.values()) if (b !== a && !b.hide && Math.hypot((b.tx ?? b.x) - x, (b.ty ?? b.y) - y) < .72) { ok = 0; break; } if (ok) return [x, y]; } return jit(p, 2.4); }
  // 远路沿主脉走，各人偏开半步，不排成一条线
  async go(a, x, y, sp, gait, tk) { const e = this.e, pts = [], near = (px, py) => { let b = 0, bd = 1e9; SPINE.forEach((s, i) => { const d = Math.hypot(s[0] - px, s[1] - py); if (d < bd) { bd = d; b = i; } }); return b; };
    if (Math.hypot(x - a.x, y - a.y) > 7) { const i0 = near(a.x, a.y), i1 = near(x, y), st = i1 > i0 ? 1 : -1, o = ((a.sd || 0) - .5) * .9; if (i0 !== i1) for (let i = i0 + st; i !== i1; i += st) pts.push([SPINE[i][0] + o, SPINE[i][1] - o]); }
    pts.push([x, y]); for (const p of pts) { await e.moveTo(a, p[0], p[1], sp, gait || 'walk', 'idle'); if (a.lk !== tk) return; } }
  face(a, b) { const s = (b.x - b.y) - (a.x - a.y); if (Math.abs(s) > .05) a.face = s > 0 ? 1 : -1; }
  async run(a, c) { const tk = a.lk = {}, e = this.e, act = this.pick(a, c); a.busy = 1; a.doing = act.d || a.doing; a.em = null;
    if (act.at) { a.hide = 0; const [x, y] = this.slot(a, act.at); a.tx = x; a.ty = y; await this.go(a, x, y, act.sp || (c.age < 13 ? 2.1 : c.age > 62 ? .85 : 1.25), act.gait, tk); if (a.lk !== tk) return; }
    if (this.W.paused) { a.busy = 0; return; }
    if (act.sleep) { a.hide = 1; a.doing = act.d2 || '回屋睡下了'; } if (act.to) { const b = e.actors.get(act.to); if (b) this.face(a, b); }
    if (act.clip && !a.hide) a.play(act.clip); a.em = a.hide ? null : act.em || null; await e.wait(act.t || 4); if (a.lk !== tk) return; a.em = null; a.busy = 0; if (act.clip && !a.hide && !['idle', 'sit', 'meditate', 'lie', 'read', 'sleep'].includes(act.clip)) a.play('idle'); }
  // 眼下该做什么
  pick(a, c) { if (a.next) { const n = a.next; a.next = null; return n; } if (c.id === 'me' && c.hurt > 8) { const hm = this.home(c), R0 = Math.random(); return c.hurt > 16 ? { at: [hm[0] + R0 - .5, hm[1] + .4], clip: 'lie', t: 10, sp: .7, d: '躺着养伤', em: 'z' } : R0 < .5 ? { at: [hm[0] + R0, hm[1] + .6], clip: 'cough', t: 5, sp: .8, d: '伤没好，咳得厉害' } : { at: [hm[0] - R0, hm[1] + .8], clip: 'sit', t: 8, sp: .8, d: '坐着养伤' }; }
    if (this.W.wayC) return this.wayPick(a, c);
    const g = this.g, p = g.p, me = c.id === 'me', kid = c.age < 13, old = c.age > 62, tr = (t) => c.tr.includes(t), l = this.lot(c), night = p > NIGHT + .02 || p < .07, noon = p > .45 && p < .55, dusk = p > .62 && !night, home = this.home(c), near = l ? [l.fx, l.fy] : null;
    if (night) { if (me) return R() < .5 ? { at: LAMP, clip: c.realm > 0 ? 'meditate' : 'sit', t: 9 } : { at: jit(LAMP, 1.4), clip: 'read', t: 8 };
      if (a.hide) return { t: 7 };
      if (p > NIGHT && p < .93 && R() < .4 && !kid) { if (tr('嗜武')) return { at: near ? jit(near, 2) : OPEN, clip: pk(['slash', 'palm', 'kick']), t: 4, d: '夜里还在练功', em: 'sweat' }; if (tr('好酒')) return { at: near ? jit(near, 1.6) : STALL, clip: 'drink', t: 6, d: '一个人喝着酒', em: 'note' }; if (tr('多疑') || tr('野心') || tr('隐忍')) return { at: near ? jit(near, 3) : road(), clip: 'think', t: 6, d: '睡不着，在外头踱步' }; if (tr('痴情')) return { at: near ? jit(near, 2) : TREE, clip: 'think', t: 7, d: '对着月亮发呆' }; if (S.defOf && l && S.defOf(g.bld[l.i]).sk === 'fight') return { at: jit(near, 3), clip: 'guard', t: 6, d: '在守夜' }; }
      return { at: home, clip: 'idle', t: 6, sleep: 1, d: '正往屋里走' }; }
    if (a.hide) { a.hide = 0; a.x = home[0]; a.y = home[1]; }
    if (c.hurt > 10 && !me) return R() < .5 ? { at: jit(home, 1.2), clip: 'lie', t: 9, d: '躺着养伤', em: 'z' } : { at: jit(home, 1.2), clip: 'cough', t: 5, d: '坐在门口，咳得厉害' };
    if (kid) { const o = this.others(a, 8).filter((b) => this.g.chars[b.id].age < 13), par = tiesOf(g, c.id).find((t) => t.k === '亲子' && this.e.actors.get(t.o)), pa = par && this.e.actors.get(par.o), base = near || pk(YARD);
      return pk([() => o.length ? { at: [o[0].x + .6, o[0].y], gait: 'run', sp: 2.6, clip: 'laugh', t: 2, d: '追着别的孩子疯跑', em: 'note' } : { at: jit(base, 4), gait: 'run', sp: 2.4, clip: 'jump', t: 1.5, d: '满院子疯跑' }, () => ({ at: jit(base, 3), clip: 'dance', t: 4, d: '自己转着圈玩', em: 'note' }), () => ({ at: jit(base, 3), clip: 'kneel', t: 6, d: '蹲着看蚂蚁' }), () => pa && !pa.hide ? { at: [pa.x + .7, pa.y + .2], clip: 'point_up', t: 4, d: '缠着大人问东问西', em: 'huh' } : { at: jit(base, 3), clip: 'sit', t: 5, d: '坐在地上发呆' }, () => ({ at: jit(base, 5), gait: 'run', sp: 2.4, clip: 'jump', t: 1.5, d: '满院子疯跑' })])(); }
    if (noon) return tr('懒散') ? { at: jit(near || TREE, 1.5), clip: 'lie', t: 9, d: '歇晌，睡得正香', em: 'z' } : { at: jit(near || pk([DOOR, TREE, LAMP, WELL, ...YARD]), 1.2), clip: pk(['sit', 'sit', 'drink']), t: 8, d: '歇晌，吃着饭' };
    if (dusk && !tr('孤僻') && !a.pairT) { const q = this.partner(a, c); if (q) return q; }
    if (dusk && R() < .4) return { at: jit(near || DOOR, 1.8), clip: tr('好酒') ? 'drink' : 'sit', t: 8, d: tr('好酒') ? '收了工，喝两口' : '坐在门口乘凉', em: tr('好酒') ? 'note' : null };
    if (l && !me) { const d = S.defOf(g.bld[l.i]), lazy = tr('懒散') ? .45 : tr('勤勉') ? .05 : .2; if (R() < lazy) return tr('懒散') ? { at: jit(near, 2.4), clip: 'lie', t: 8, d: '躲在一边偷懒', em: 'z' } : R() < .5 ? { at: jit(near, 2.4), clip: 'sit', t: 5, d: '坐下歇口气' } : { at: jit(near, 4), clip: 'carry', t: 2, d: '搬着东西来回走' };
      const w = pk(WORK[d.sk] || WORK.none); return { at: this.workAt(c, l), clip: w[0], t: 5 + R() * 4, d: w[1], em: tr('勤勉') && R() < .5 ? 'sweat' : null }; }
    // 没有差事的，在药园里各找各的事
    const L = [() => ({ at: (([x, y]) => [x + .1, y + .62])(pk(PLOTS)), clip: pk(['water', 'plant']), t: 6, d: '在药圃里侍弄' }), () => { a.next = { at: (([x, y]) => [x + .1, y + .62])(pk(PLOTS)), clip: 'water', t: 5, d: '在浇药圃' }; return { at: WELL, clip: 'carry', t: 3, d: '在井边打水' }; }, () => ({ at: pk(YARD), clip: 'sweep', t: 6, d: '在扫院子' }), () => ({ at: road(), clip: 'idle', t: 4, d: '在路上闲走' }), () => ({ at: STALL, clip: 'hold', t: 5, d: '在摊子前翻看' })];
    if (me || (c.sk && c.sk.herb > 20)) L.push(() => ({ at: FURN, clip: 'fan', t: 7, d: '看着丹炉的火' })); if (me || tr('聪慧')) L.push(() => ({ at: TREE, clip: 'read', t: 9, d: '在树下看书' }));
    if (tr('嗜武') || (c.sk && c.sk.fight > 25)) L.push(() => ({ at: OPEN, clip: pk(['slash', 'palm', 'kick', 'spin']), t: 4, d: '在空地上练功', em: 'sweat' }), () => ({ at: OPEN, clip: pk(['slash', 'guard']), t: 4, d: '在空地上练功' }));
    if (me ? c.realm > 0 : c.role === '弟子' || (c.p && c.p.root > 1 && knows(c, 'root'))) L.push(() => ({ at: ROCK, clip: 'meditate', t: 10, d: '在青石上打坐' }), () => ({ at: ROCK, clip: 'meditate', t: 10, d: '在青石上打坐' }));
    if (tr('懒散')) L.push(() => ({ at: TREE, clip: 'lie', t: 10, d: '躺在树下晒太阳', em: 'z' }), () => ({ at: TREE, clip: 'lie', t: 10, d: '躺在树下晒太阳', em: 'z' })); if (tr('孤僻') || tr('多疑')) L.push(() => ({ at: EDGE, clip: 'think', t: 8, d: '一个人站得远远的' })); if (tr('好酒')) L.push(() => ({ at: STALL, clip: 'drink', t: 6, d: '在摊子边喝酒', em: 'note' })); if (old) L.push(() => ({ at: jit(DOOR, 1.5), clip: 'sit', t: 10, d: '坐在门口晒太阳' }), () => ({ at: pk(YARD), clip: 'sweep', t: 7, d: '慢慢地扫着院子' }));
    return pk(L)(); }
  others(a, d) { const L = []; for (const b of this.e.actors.values()) if (b !== a && !b.hide && b.id !== 'me' && this.g.chars[b.id] && Math.hypot(b.x - a.x, b.y - a.y) < d) L.push(b); return L; }
  // 傍晚找人说话：有牵连的优先；有仇的见了就躲
  partner(a, c) { const g = this.g, T = tiesOf(g, c.id), L = this.others(a, 9).filter((b) => !b.pairT && g.chars[b.id].age >= 13); if (!L.length) return null; let best = null, bs = 0;
    for (const b of L) { const t = T.find((t) => t.o === b.id), s = (t ? t.k === '仇' ? -9 : ['夫妻', '情'].includes(t.k) ? 4 : 2.5 : 1) + (c.tr.includes('话痨') ? 1 : 0) + R(); if (t && t.k === '仇' && Math.hypot(b.x - a.x, b.y - a.y) < 3.5) return { at: [a.x + (a.x - b.x) * 1.5, a.y + (a.y - b.y) * 1.5], clip: 'refuse', t: 3, d: `见了${this.nm(g.chars[b.id])}，扭头就走` }; if (s > bs) { bs = s; best = [b, t]; } }
    if (!best || bs < 1.6) return null; const [b, t] = best, q = g.chars[b.id], M = this.slot(a, [(a.x + b.x) / 2, (a.y + b.y) / 2]), love = t && ['夫妻', '情'].includes(t.k), dur = 6 + R() * 3, word = love ? '并肩站着' : '说着话'; a.pairT = b.pairT = 1; const end = () => { a.pairT = b.pairT = 0; }; this.e.wait(dur + 8).then(end);
    b.lk = null; b.mv = {}; b.busy = 0; b.next = { at: [M[0] + .8, M[1] - .15], clip: love ? 'idle' : pk(['laugh', 'think', 'wave', 'idle']), t: dur, to: a.id, d: `同${this.nm(c)}${word}`, em: love ? 'heart' : 'dots' };
    return { at: M, clip: love ? 'idle' : pk(['point', 'laugh', 'wave', 'idle']), t: dur + 1.5, to: b.id, d: `同${this.nm(q)}${word}`, em: love ? null : 'dots' }; }
  // 每帧：谁闲下来了，就让他去找下一件事
  step(dt) { if (this.W.paused) return; if ((this.t -= dt) > 0) return; this.t = .35; for (const [id, a] of this.e.actors) { const c = this.g.chars[id]; if (!c || a.busy) continue; if (a.sd == null) a.sd = hash(c.lk.seed, 77); this.run(a, c); } }
  // 直接摆到此刻该在的地方（换季、跳过日子、演完戏之后）
  settle(only) { for (const [id, a] of this.e.actors) { const c = this.g.chars[id]; if (!c || (only && !only.has(id))) continue; a.lk = null; a.mv = {}; a.busy = 0; a.next = null; a.em = null; a.pairT = 0; a.hide = 0; a.tx = a.ty = null; const act = this.pick(a, c); a.next = null; if (act.at) { const [x, y] = this.slot(a, act.at); a.x = a.tx = x; a.y = a.ty = y; } if (act.sleep) a.hide = 1; a.doing = act.sleep ? '睡下了' : act.d || ''; a.play && a.play(act.clip && !act.sleep && act.gait !== 'run' ? act.clip : 'idle'); } }
  // 演戏前把上场的人从日常里摘出来
  free(a) { a.lk = null; a.mv = {}; a.next = null; a.em = null; a.hide = 0; a.pairT = 0; a.tx = a.ty = null; }
  resume() { for (const a of this.e.actors.values()) { a.busy = 0; a.tx = a.ty = null; } }
  draw(b, pt) { const T = this.e.t; for (const a of this.e.actors.values()) { const m = a.em && !a.hide && EM[a.em]; if (!m) continue; const [x, y] = pt(a.x, a.y, (a.z || 0) + 40), X = Math.round(x - 2), Y = Math.round(y + Math.sin(T * 3 + a.x) * 1.5 - (a.em === 'z' ? (T * 4 % 4) : 0)); b.fillStyle = '#14101088'; b.fillRect(X - 2, Y - 2, 9, 9); b.fillStyle = EC[a.em]; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (m[j][i] === '1') b.fillRect(X + i, Y + j, 1, 1); } }
}
