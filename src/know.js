// 所知：人物的底细照旧生成，但默认藏着。你只知道看得见的，其余靠闲谈、送礼、共事与事件一点点揭开
import { SKILLS, clamp } from './data.js';
import { WANTS, LIKES, ATTRS, TIES, rootName, ageName, call, fullName, tiesOf } from './people.js';

const CN0 = (n) => { const D = '零一二三四五六七八九'; n = Math.round(n); return n < 10 ? D[n] : n < 20 ? '十' + (n % 10 ? D[n % 10] : '') : n < 100 ? D[n / 10 | 0] + '十' + (n % 10 ? D[n % 10] : '') : n < 1000 ? D[n / 100 | 0] + '百' + (n % 100 ? (n % 100 < 10 ? '零' + D[n % 10] : CN0(n % 100).replace(/^十/, '一十')) : '') : String(n); };
const K = (c) => c.kn || (c.kn = {});
export const knows = (c, k) => c.id === 'me' || !!K(c)[k];
// 浅：处几天就看得出；中：要说得上话；深：要交心，或出了事才露
export const SHALLOW = ['home', 'like', 'tr', 'sk', 'age'], MID = ['hu', 'hate', 'want', 'tie', 'tr', 'sk', 'bio'], DEEP = ['fear', 'attr', 'root', 'loyal', 'secret'];
const KEYS = ['home', 'hu', 'age', 'want', 'fear', 'like', 'hate', 'attr', 'root', 'bio', 'secret', 'loyal'];
const hidTie = (g, c) => { const L = (g.ties || []).filter((t) => !t.kn && (t.a === c.id || t.b === c.id) && t.a !== 'me' && t.b !== 'me' && g.chars[t.a] && g.chars[t.b]), f = g.tieFocus; return (f && L.find((t) => f.includes(t.a) && f.includes(t.b))) || L[0]; };
export const loyalWord = (c) => c.loyal > 80 ? '死心塌地' : c.loyal > 60 ? '靠得住' : c.loyal > 40 ? '还算安分' : c.loyal > 20 ? '心思活络' : '早有去意';
export const loveWord = (c) => c.love >= 80 ? '交心' : c.love >= 55 ? '亲近' : c.love >= 30 ? '熟络' : c.love >= 8 ? '点头之交' : c.love > -15 ? '生分' : c.love > -50 ? '有怨' : '记恨';
export const ageGuess = (c) => c.age < 13 ? '是个孩子' : c.age < 20 ? '十几岁模样' : c.age < 60 ? `看着${'二三四五'[(c.age / 10 | 0) - 2]}十${c.age % 10 < 4 ? '出头' : c.age % 10 < 7 ? '来岁' : '好几'}` : '上了年纪';
// 还有哪些可揭开的（返回具体的键，性情与技艺拆到每一项）
function open(g, c, pool) {
  const kn = K(c), p = c.p || {}, out = []; if (c.age < 7) return out; if (c.age < 13) pool = pool.filter((x) => x === 'like' || x === 'home' || x === 'age' || x === 'tr');
  for (const k of pool) {
    if (k === 'tr') { const t = c.tr.find((t) => !kn['tr:' + t]); if (t) out.push('tr:' + t); }
    else if (k === 'sk') { const s = Object.keys(SKILLS).sort((a, b) => c.sk[b] - c.sk[a]).find((s) => !kn['sk:' + s]); if (s) out.push('sk:' + s); }
    else if (k === 'tie') { if (hidTie(g, c)) out.push('tie'); }
    else if (!kn[k] && (k === 'bio' ? c.bio : k === 'secret' ? c.secret : k === 'loyal' || k === 'age' || p[k] !== undefined || (k === 'attr' && p.gu !== undefined))) out.push(k);
  }
  return out;
}
// 揭开一项，返回一句“你是怎么知道的”；已知或无此项则返回 null
const TRSAY = { 灵根: '身上有一点说不清的清气', 短命: '身子骨弱，脸上常带着病色', 貌美: '生得实在好看', 手巧: '有一双巧手' }, TRN = { 灵根: '近道', 短命: '体弱' };
export const trShow = (t) => TRN[t] || t;
export const guise = (c) => /魔|邪|逃|贼|盗|刺客|细作/.test(c.job) ? '过路的' : c.job;
export function learn(g, c, k) {
  if (!c || c.id === 'me') return null; const kn = K(c), p = c.p || {}, n = kn.name || c.st === 'here' ? c.name : call(c);
  if (k === 'name') { if (kn.name) return null; kn.name = 1; return `他叫${fullName(c)}。`.replace('他', c.f ? '她' : '他'); }
  if (k === 'tie') { const t = hidTie(g, c); if (!t) return null; t.kn = 1; const o = g.chars[t.a === c.id ? t.b : t.a]; if (t.k === '情') { const sp = [c, o].find((q) => (g.ties || []).some((x) => x.k === '夫妻' && (x.a === 'me' && x.b === q.id || x.b === 'me' && x.a === q.id))); if (sp && !(g.arcs = g.arcs || []).some((x) => x.k === 'affair')) g.arcs.push({ k: 'affair', a: sp.id, b: sp === c ? o.id : c.id, st: 0, due: g.day + 2, v: null }); } const s = `你才知道，${n}与${o.name}是${t.k === '仇' ? '仇家' : t.k === '情' ? '有情的' : t.k}。`; see(c, s, g.day); return s; }
  if (k === 'tr' || k === 'sk') { const o = open(g, c, [k])[0]; if (!o) return null; k = o; }
  if (kn[k]) return null;
  if (k.startsWith('tr:')) { const OPP = { 勤勉: '懒散', 懒散: '勤勉', 聪慧: '愚钝', 愚钝: '聪慧' }; if (OPP[k.slice(3)] && kn['tr:' + OPP[k.slice(3)]]) return null; if (!c.tr.includes(k.slice(3)) || (c.age < 16 && ['美', '好酒', '好色', '好赌'].includes(k.slice(3)))) return null; kn[k] = 1; const s = `你看出来了，${n}${TRSAY[k.slice(3)] || '这人' + k.slice(3)}。`; see(c, s, g.day); return s; }
  if (k.startsWith('sk:')) { const s = k.slice(3); if (!SKILLS[s]) return null; kn[k] = 1; const v = c.sk[s]; const S0 = SKILLS[s], vi = (n.charCodeAt(n.length - 1) + s.length) % 3, t = v > 70 ? [`${n}做起${S0}上的事，旁人只有看的份。`, `论${S0}，这一带找不出第二个${n}。`, `${n}在${S0}上下过苦功，一伸手就看得出来。`][vi] : v > 45 ? [`${S0}上的事，交给${n}是放心的。`, `${n}的${S0}拿得出手。`, `${S0}这一样，${n}是会的，而且不慌。`][vi] : v > 25 ? [`${n}的${S0}，只算过得去。`, `${S0}上，${n}会一点，不多。`, `${n}做${S0}的活，要有人在旁边看着。`][vi] : [`${S0}上的事，别指望${n}。`, `${n}同${S0}这两个字不沾边。`, `让${n}去碰${S0}，是为难人。`][vi]; see(c, t, g.day); return t; }
  if (c.age < 10 && ['want', 'fear', 'secret', 'hate', 'loyal', 'bio', 'hu'].includes(k)) return null;
  const T = { home: p.home && `听口音，${n}是${p.home}人。`, hu: p.hu && `${n}原是${p.hu}${p.deg && p.deg !== '白身' ? '，还有个' + p.deg + '的功名' : ''}。`, age: c.age < 2 ? `${n}还没满周岁。` : c.age < 8 ? `${n}今年${CN0(c.age)}岁。` : `${n}说，今年${CN0(c.age)}${c.age < 11 ? '岁' : ''}了。`, want: p.want && `${n}说过一句真话：这辈子只想${WANTS[p.want]}。`, fear: p.fear && `你发觉，${n}怕${p.fear}。`, like: p.like && `一提起${LIKES[p.like]}，${n}话就多。`, hate: p.hate && `${n}见了${LIKES[p.hate]}就皱眉。`, attr: p.gu !== undefined && `处久了，${n}的资质你心里有了数。`, root: p.root !== undefined && `你探过${n}的经脉：${rootName(c)}。`, bio: c.bio && `${n}讲起从前：${c.bio}`, secret: c.secret && `你知道了${n}藏着的事：${c.secret}。`, loyal: `你看明白了，${n}${loyalWord(c)}。` }[k];
  if (!T) return null; kn[k] = 1; see(c, T, g.day); return T;
}
const see = (c, t, d) => { c.seen = c.seen || []; c.seen.push({ d, t: t.slice(0, 60) }); if (c.seen.length > 14) c.seen.shift(); };
// 随缘揭开一项。depth 0 浅 1 中 2 深
export function learnSome(g, c, depth = 0, rnd = Math.random) {
  const pool = [...SHALLOW, ...(depth > 0 ? MID : []), ...(depth > 1 ? DEEP : [])], L = open(g, c, pool); if (!L.length) return null;
  return learn(g, c, L[rnd() * L.length | 0]);
}
// 闲谈：一天一回。情分越深，肯说的越多；秘密只在交心后才有一线可能
export function chat(g, c, rnd = Math.random) {
  if (c.age < 8) return { t: c.age < 3 ? `${c.name}还不会说话，抓着你的手指不放。` : `${c.name}给你看了一只${['蚂蚱', '石子', '掉下来的牙', '泥捏的狗'][rnd() * 4 | 0]}。`, none: 1 };
  if (c.chatDay === g.day) return { t: `今天已经说过话了。`, none: 1 }; c.chatDay = g.day; const d = c.love >= 55 ? 2 : c.love >= 20 ? 1 : 0; c.love = clamp((c.love || 0) + 1, -100, 100);
  let t = null; if (d === 2 && c.love < 80 && !K(c).secret) { const L = open(g, c, [...SHALLOW, ...MID, ...DEEP]).filter((k) => k !== 'secret'); if (L.length) t = learn(g, c, L[rnd() * L.length | 0]); } else t = learnSome(g, c, d, rnd);
  if (t) return { t }; if (c.love < 20) return { t: `${call(c)}只说了些不咸不淡的。`, none: 1 }; const p = c.p || {}, ts = tiesOf(g, c.id).filter((q) => q.o !== 'me' && g.chars[q.o] && g.chars[q.o].st === 'here'), o = ts.length && g.chars[ts[rnd() * ts.length | 0].o], pool = [c.mem && c.mem.length && `${c.name}又说起${String(c.mem[rnd() * c.mem.length | 0]).replace(/^你/, '你当初')}那回事。`, o && `说到${o.name}，${c.name}${c.love > 50 ? '压低了声音' : '只笑了笑'}，没有往下讲。`, p.home && `${c.name}说，${p.home}这个时节，该${['下头一场雨', '收麦子', '打枣', '腌菜'][Math.floor(((g.day - 1) % 32) / 8)]}了。`, p.like && `${c.name}问你，下回进城，能不能带点${LIKES[p.like]}回来。`, `${c.name}今天话不多，手上的活没有停。`, `${c.name}说起昨夜的梦，说到一半自己笑了，不肯再讲。`, `${c.name}问你，园子最早是什么样子。`, `${c.name}数了数手上的茧，说比去年多了两个。`, `${c.name}说这几日总听见后墙有猫叫，去看又没有。`, `${c.name}说街口那家的饼，没有从前咸了。`, `${c.name}说${c.age > 40 ? '近来夜里醒得早，醒了就睡不回去' : '想学一样新本事，还没想好学什么'}。`].filter(Boolean).filter((x) => !(c.said || []).includes(x)); const pickT = pool[rnd() * pool.length | 0] || `${c.name}今天话不多。`; c.said = [...(c.said || []), pickT].slice(-5); return { t: pickT, none: 1 };
}
// 每日：共事久了自然看出些东西。管事的更容易露本事
export function knowDaily(g, here, jobOf = () => null, rnd = Math.random) {
  const out = []; for (const c of here) { if (!c.p) continue; K(c).name = 1; const boss = jobOf(g, c.id) != null, days = g.day - (c.since || g.day); if (rnd() < (boss ? .07 : .03)) { const t = learnSome(g, c, days > 40 && c.love > 30 ? 1 : 0, rnd); if (t) out.push({ id: c.id, t }); } if (days > 60 && !K(c).attr && rnd() < .05) { const t = learn(g, c, 'attr'); if (t) out.push({ id: c.id, t }); } }
  return out;
}
export const knownN = (g, c) => { const kn = K(c), tot = KEYS.length + c.tr.length + 2, n = KEYS.filter((k) => kn[k]).length + c.tr.filter((t) => kn['tr:' + t]).length + Math.min(2, Object.keys(SKILLS).filter((s) => kn['sk:' + s]).length); return [n, tot]; };
export const depthWord = (g, c) => { const [n, t] = knownN(g, c), r = n / t; return r > .85 ? '知根知底' : r > .55 ? '知之颇深' : r > .25 ? '略知一二' : r > 0 ? '只知皮毛' : '一无所知'; };
// 人物卡：只写已经知道的。你自己的全写
export function cardK(g, c) {
  const p = c.p || {}, me = c.id === 'me', k = (x) => me || knows(c, x), L = [];
  L.push(`${k('name') ? fullName(c) : call(c, 1)}　${c.f ? '女' : '男'}　${k('age') ? `${c.age}岁·${ageName(c.age, c.f)}` : ageGuess(c)}`);
  if (k('home') || k('hu')) L.push([k('home') && p.home + '人', k('hu') && p.hu, k('hu') && p.deg && p.deg !== '白身' && p.deg].filter(Boolean).join('　'));
  const tr = c.tr.filter((t) => k('tr:' + t)); if (tr.length) L.push(`性情：${tr.map(trShow).join('、')}${!me && tr.length < c.tr.length ? '……' : ''}`);
  if (k('want') || k('fear')) L.push([k('want') && `所求：${WANTS[p.want]}`, k('fear') && `所惧：${p.fear}`].filter(Boolean).join('　'));
  if (k('like') || k('hate')) L.push([k('like') && `喜${LIKES[p.like]}`, k('hate') && `厌${LIKES[p.hate]}`].filter(Boolean).join('　'));
  if (k('attr')) L.push(Object.entries(ATTRS).map(([a, n]) => `${n}${p[a]}`).join(' '));
  if (k('root')) L.push(`灵根：${rootName(c)}`);
  const sk = Object.entries(SKILLS).filter(([s]) => k('sk:' + s)); if (sk.length) L.push(`技艺：${sk.map(([s, n]) => `${n}${Math.round(c.sk[s])}`).join(' ')}`);
  if (p.mood !== undefined) L.push(`气色：${p.mood > 70 ? '舒畅' : p.mood > 40 ? '平常' : p.mood > 20 ? '郁郁' : '很糟'}${!me && k('loyal') ? '　' + loyalWord(c) : ''}`);
  const ts = tiesOf(g, c.id).filter((t) => g.chars[t.o] && (me || t.o === 'me' || (g.ties.find((q) => q.k === t.k && (q.a === c.id && q.b === t.o || q.b === c.id && q.a === t.o)) || {}).kn)).slice(0, 5).map((t) => `${t.oas}${t.o === 'me' ? '是你' : g.chars[t.o].name}${g.chars[t.o].st === 'dead' ? '（已故）' : ''}`); if (ts.length) L.push('牵连：' + ts.join('；'));
  if (c.hold || c.armor) L.push(`佩带：${[c.hold, c.armor].filter(Boolean).join('、')}`);
  if (!me && k('bio') && c.bio) L.push('往事：' + c.bio); if (!me && k('secret') && c.secret) L.push('隐情：' + c.secret);
  return L;
}
// 公开的牵连：与你有关的、在你眼前结下的（成亲、生子、拜师），天然已知
export const openTies = (g) => { for (const t of g.ties || []) if (!t.kn && (t.a === 'me' || t.b === 'me' || (['夫妻', '亲子', '师徒', '主仆'].includes(t.k) && t.d > 1 && g.chars[t.a] && g.chars[t.b] && g.chars[t.a].st === 'here' && g.chars[t.b].st === 'here' && (g.chars[t.a].since || 0) < t.d && (g.chars[t.b].since || 0) < t.d))) t.kn = 1; };
void TIES;
