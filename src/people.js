// 人物：在 mkChar 给的技艺、性情之上，再添出身、户籍、称呼、志向、好恶、根骨、心绪，以及人与人之间的牵连
// 户籍、功名、称谓的灵感取自宋、明，游戏里不分朝代，各人随缘用一套；肉身的东西看这一世（seed），悟性福缘跟着魂走（face）
import { hash } from './vox.js';
import { clamp, TRAITS, SKILLS } from './data.js';
import { roleOf, ERAS } from './wardrobe.js';
import { itemOf } from './items.js';

// 老行当没进衣冠表的，在这里归类
const JC = { 游方郎中: '士', 落魄书生: '士', 行商: '商', 铁匠: '工', 逃难农人: '农', 小道士: '僧道', 苦行僧: '僧道', 琴师: '伎', 绣娘: '工', 账房: '商', 猎户: '农', 丐帮弟子: '丐', 落难千金: '绅', 老仙师: '修', 退伍老兵: '兵', 巫女: '僧道', 孩子: '农' };
export const clsOf = (job) => (roleOf(job) || {}).cls || JC[job] || '江湖';
const pk = (l, x) => l[Math.min(l.length - 1, x * l.length | 0)];
export const HOMES = ['无名村', '青石镇', '黑水渡', '万竹岭', '落星矿', '永安府', '听潮港', '寒铁关', '玉京', '栖霞县', '白鹿原', '临川', '云泽', '松陵', '南屏', '雁回集', '枫桥', '乌衣巷', '九里铺', '桐庐'];
// 户籍。宋分主户客户、坊郭乡村；明分民军匠灶，世代不许改
const HU = {
  song: { 农: ['乡村主户', '乡村主户', '客户'], 工: ['坊郭户'], 商: ['坊郭户'], 士: ['乡村主户', '坊郭户'], 官: ['官户'], 兵: ['军籍'], 江湖: ['坊郭户', '无籍'], 伎: ['乐籍', '坊郭户'], 丐: ['无籍'], 绅: ['形势户'], 僧道: ['有度牒', '无度牒'], 修: ['方外'] },
  ming: { 农: ['民户', '民户', '灶户'], 工: ['匠户'], 商: ['民户'], 士: ['民户'], 官: ['官籍'], 兵: ['军户'], 江湖: ['民户', '军户', '逃户'], 伎: ['乐户', '民户'], 丐: ['流民'], 绅: ['民户'], 僧道: ['有度牒', '无度牒'], 修: ['方外'] },
};
// 功名：女子不得应举。宋只有得解与登第；明有童生、生员、举人、进士
const D0 = ['白身', '童生', '生员', '举人', '进士'], DEG = { song: D0, ming: D0 };
const ZI1 = '子伯仲叔季元德文景希廷惟'.split(''), ZI2 = '远安明清和谦言修容常渊直'.split('');
export const WANTS = { 财: '攒一份家业', 名: '让人记住名字', 道: '求长生', 安: '有个地方落脚', 仇: '找一个人算账', 寻: '找一个失散的人', 恩: '还一笔恩情', 游: '把天下走一遍', 家: '成个家', 权: '不再看人脸色', 艺: '把手艺做到头', 赎: '赎一桩旧罪' };
export const FEARS = ['水', '火', '饿', '被人丢下', '欠人情', '官府', '黑', '雷', '血', '老', '穷', '被认出来'];
export const LIKES = { 茶: '茶', 酒: '酒', 香: '香', 书: '书', 文: '笔墨', 艺: '丝竹棋局', 饰: '钗环', 兵: '刀剑', 食: '吃食', 布: '好料子', 瓷: '瓷器', 材: '灵材' };
// 灵根：五行占得越少越纯。凡骨不是不能修，是慢到一辈子看不到头
export const ROOTS = [{ n: '凡骨', k: .25 }, { n: '伪灵根', k: .6 }, { n: '四灵根', k: .8 }, { n: '三灵根', k: 1 }, { n: '双灵根', k: 1.4 }, { n: '天灵根', k: 2 }];
const WX = '金木水火土'.split('');
export const ATTRS = { gu: '根骨', wu: '悟性', xin: '心性', fu: '福缘', mao: '容貌' };
const bell = (a, b, c) => Math.round(clamp(8 + (a + b + c) / 3 * 92 + (a - .5) * 30, 1, 99));

// 给一个人添上血肉；同一个人再调一次结果不变。base 是这一世的底子（song/ming）
export function flesh(c, base = 'song', day = 1) {
  if (c.p) return c.p; const L = c.lk || {}, s = L.seed || 1, F = L.face ?? s, h = (k) => hash(s, k, 31), q = (k) => hash(F, k, 53), cls = clsOf(c.job), B = h(20) < (base === 'ming' ? .65 : .35) ? 'ming' : 'song';
  const lettered = ['士', '官', '绅'].includes(cls) && !c.f, di = !lettered ? 0 : cls === '官' ? DEG[B].length - 1 : c.job === '落第秀才' ? 1 : Math.min(DEG[B].length - 2, h(3) * DEG[B].length | 0);
  const x = q(6), n = cls === '修' || c.realm > 0 ? Math.max(1, x < .08 ? 5 : x < .28 ? 4 : x < .62 ? 3 : x < .85 ? 2 : 1) : x < .7 ? 0 : x < .82 ? 1 : x < .9 ? 2 : x < .96 ? 3 : x < .99 ? 4 : 5, wx = [...WX].sort((a, b) => hash(F, a.charCodeAt(0), 5) - hash(F, b.charCodeAt(0), 5)).slice(0, n ? 6 - n : 0);
  const ws = Object.keys(WANTS), ls = Object.keys(LIKES), like = pk(ls, h(8)); let hate = pk(ls, h(9)); if (hate === like) hate = ls[(ls.indexOf(like) + 5) % ls.length];
  c.p = { home: pk(HOMES, h(1)), hu: pk(HU[B][cls] || HU[B].江湖, h(2)), rank: 1 + (h(4) ** 1.6 * 9 | 0), zi: ['士', '官', '绅', '修'].includes(cls) && !c.f ? pk(ZI1, h(5)) + pk(ZI2, h(15)) : '', deg: lettered ? DEG[B][di] : '', want: c.tr.includes('野心') ? '权' : c.tr.includes('贪财') ? '财' : pk(ws, q(7)), fear: pk(FEARS, q(10)), like, hate,
    root: n, wx: wx.join(''), gu: bell(h(11), h(12), h(13)), wu: bell(q(11), q(12), q(13)), xin: bell(q(14), h(14), q(16)), fu: bell(q(17), q(18), q(19)), mao: clamp(bell(h(16), h(17), h(18)) + (c.tr.includes('貌美') ? 25 : 0), 1, 99), mood: 55 + (h(19) * 20 | 0), base: B, born: day };
  return c.p;
}
export const rootOf = (c) => ROOTS[c.p ? c.p.root : 3];
export const rootName = (c) => c.p && (c.p.rootHid || c.p.rootUnk) ? '不曾测过' : c.p && c.p.root ? `${c.p.wx}${ROOTS[c.p.root].n}` : '凡骨';
// 年岁的叫法
export const ageName = (a, f) => a < 1 ? '襁褓' : a < 7 ? '垂髫' : a < 13 ? '总角' : a < 15 ? (f ? '豆蔻' : '舞勺') : a < 20 ? (f ? '及笄' : '束发') : a < 24 ? (f ? '花信' : '弱冠') : a < 30 ? '盛年' : a < 40 ? '而立' : a < 50 ? '不惑' : a < 60 ? '知命' : a < 70 ? '花甲' : a < 80 ? '古稀' : a < 90 ? '耄耋' : a < 100 ? '鲐背' : '期颐';
const NUM = '大二三四五六七八九十'.split('');
// 旁人怎么称呼他。宋人多以排行相称，官人、娘子、小娘子；明人称相公、老爷、公子、小姐。两朝都不称官为“大人”
export function call(c, raw) {
  const p = c.p; if (!p) return c.name; if (!raw && c.kn && c.kn.name && c.age >= 13) return c.name; const sur = p.sur || c.name[0], cls = clsOf(c.job), m = p.base === 'ming', a = c.age, f = c.f;
  if (c.realm >= 2) return c.realm >= 4 ? `${sur}老祖` : c.realm >= 3 ? `${sur}真人` : f ? `${sur}仙子` : `${sur}仙师`;
  if (cls === '修') return c.realm >= 3 ? '真人' : c.realm >= 1 ? (f ? '仙子' : '道友') : '小道友'; if (cls === '僧道') return /僧|尼/.test(c.job) ? '师父' : c.job === '巫女' ? '巫娘子' : c.job === '道童' ? '小道童' : c.job === '观主' ? '观主' : '道长';
  if (a < 13) return f ? '小丫头' : '小哥儿'; if (cls === '官') return c.job === '县令' ? (m ? '县尊' : '知县相公') : m ? `${sur}老爷` : `${sur}官人`;
  if (f) return a >= 55 ? `${sur}婆婆` : cls === '绅' && a < 22 ? (m ? `${sur}小姐` : `${sur}小娘子`) : a < 20 ? `${NUM[p.rank - 1]}姐` : `${sur}${NUM[p.rank - 1]}娘`;
  if (a >= 60) return cls === '绅' ? `${sur}员外` : `${sur}老丈`; if (cls === '绅') return a < 30 ? (m ? `${sur}公子` : `${sur}小官人`) : `${sur}员外`; if (cls === '士') return p.deg === '进士' ? `${sur}先生` : m ? (p.deg === '生员' || p.deg === '举人' ? `${sur}相公` : `${sur}先生`) : `${sur}秀才`;
  if (cls === '工') return `${sur}师傅`; if (cls === '商') return a > 35 ? `${sur}掌柜` : `${sur}${NUM[p.rank - 1]}郎`; if (cls === '兵') return `${sur}${NUM[p.rank - 1]}`; return `${sur}${NUM[p.rank - 1]}郎`;
}
// 全名带字：沈砚秋，字子远
export const fullName = (c) => c.p && c.p.zi && c.age >= 20 ? `${c.name}，字${c.p.zi}` : c.name;

// —— 牵连：人与人之间的线。a、b 是人物 id；有的线分方向 ——
// [两头的叫法 a→b, b→a, 是否只能有一条, 死别时的分量]
export const TIES = { 师徒: ['徒弟', '师父', 0, 3], 夫妻: ['配偶', '配偶', 1, 4], 亲子: ['孩子', '爹娘', 0, 4], 手足: ['手足', '手足', 0, 3], 结义: ['义兄弟', '义兄弟', 0, 3], 同门: ['同门', '同门', 0, 1], 同乡: ['同乡', '同乡', 0, 1], 旧识: ['旧识', '旧识', 0, 1], 恩: ['受过他恩的人', '恩人', 0, 2], 仇: ['仇家', '仇家', 0, 0], 情: ['心上人', '倾慕他的人', 0, 2], 主仆: ['仆从', '主家', 0, 1] };
export const tiesOf = (g, id) => (g.ties || []).filter((t) => t.a === id || t.b === id).map((t) => ({ k: t.k, o: t.a === id ? t.b : t.a, as: TIES[t.k][t.a === id ? 0 : 1], oas: TIES[t.k][t.a === id ? 1 : 0], side: t.a === id ? 0 : 1, d: t.d }));
export const kinOf = (g, a, b) => { const pr = (x) => (g.chars[x] && g.chars[x].par) || [], A0 = pr(a), B0 = pr(b); if (A0.includes(b) || B0.includes(a) || A0.some((x) => B0.includes(x))) return true; const T = g.ties || [], par = (x) => T.filter((t) => t.k === '亲子' && t.a === x).map((t) => t.b), pa = par(a), pb = par(b); return T.some((t) => ['亲子', '手足'].includes(t.k) && (t.a === a && t.b === b || t.a === b && t.b === a)) || pa.some((x) => pb.includes(x)); };
export const tied = (g, a, b, k) => (g.ties || []).some((t) => (!k || t.k === k) && (t.a === a && t.b === b || t.a === b && t.b === a));
export const spouse = (g, id) => { const t = tiesOf(g, id).find((t) => t.k === '夫妻'); return t ? t.o : null; };
export function tie(g, a, b, k) { if (!TIES[k] || a === b || !g.chars[a] || !g.chars[b] || tied(g, a, b, k)) return false; if (['情', '夫妻', '结义'].includes(k) && kinOf(g, a, b)) return false; if (k === '师徒' && tied(g, a, b, '手足')) return false; if (k === '夫妻' && (spouse(g, a) || spouse(g, b) || tied(g, a, b, '亲子') || tied(g, a, b, '手足'))) return false; g.ties = g.ties || []; if (k === '夫妻' || k === '结义') g.ties = g.ties.filter((t) => !(t.k === '仇' && (t.a === a && t.b === b || t.a === b && t.b === a))); g.ties.push({ a, b, k, d: g.day }); while (g.ties.length > 160) { const dead = (x) => g.chars[x] && g.chars[x].st === 'dead'; let i = g.ties.findIndex((t) => !['亲子', '手足', '夫妻'].includes(t.k)); if (i < 0) i = g.ties.findIndex((t) => dead(t.a) && dead(t.b)); g.ties.splice(Math.max(0, i), 1); } return true; }
export function untie(g, a, b, k) { const n = (g.ties || []).length; g.ties = (g.ties || []).filter((t) => !((!k || t.k === k) && (t.a === a && t.b === b || t.a === b && t.b === a))); return g.ties.length < n; }
// 合不合得来：-1..1。同好相投，性情相克
const CLASH = [['仗义', '贪财'], ['勤勉', '懒散'], ['狠辣', '慈悲'], ['多疑', '天真'], ['话痨', '孤僻'], ['嗜武', '胆小'], ['毒舌', '痴情']];
export function compat(a, b) { let v = 0; for (const t of a.tr) if (b.tr.includes(t)) v += .3; for (const [x, y] of CLASH) if (a.tr.includes(x) && b.tr.includes(y) || a.tr.includes(y) && b.tr.includes(x)) v -= .45; if (a.p && b.p) { if (a.p.like === b.p.like) v += .3; if (a.p.home === b.p.home) v += .2; if (a.p.like === b.p.hate || b.p.like === a.p.hate) v -= .15; v += (hash(a.lk.seed, b.lk.seed, 9) + hash(b.lk.seed, a.lk.seed, 9) - 1) * .5; } return clamp(v, -1, 1); }
// 新来的人和已在的人：也许是同乡，也许是旧识，也许有仇，同姓的也许是手足
export function arrive(g, c) { flesh(c, c.p ? c.p.base : undefined); const out = []; for (const o of Object.values(g.chars)) { if (o.id === c.id || o.id === 'me' || o.st === 'dead' || !o.p) continue; const x = hash(c.lk.seed, o.lk.seed, 3); if (o.name[0] === c.name[0] && Math.abs(o.age - c.age) < 14 && x < .3) { if (tie(g, o.id, c.id, '手足')) out.push([o.id, '手足']); } else if (o.p.home === c.p.home && x < .7) { if (tie(g, o.id, c.id, '同乡')) out.push([o.id, '同乡']); } else if (x < .03 && o.age >= 20 && c.age >= 20 && Math.abs(o.age - c.age) < 30) { if (tie(g, o.id, c.id, '仇')) { g.ties.at(-1).old = 1; out.push([o.id, '仇']); } } else if (x < .08 && o.age >= 18 && c.age >= 18) { if (tie(g, o.id, c.id, '旧识')) out.push([o.id, '旧识']); } if (out.length > 1) break; } return out; }
// —— 送礼：投其所好才算数，送多了不稀罕 ——
export function gift(g, c, n) { const it = itemOf(n); if (!it || !(g.inv && g.inv[n]) || c.id === 'me' || c.st === 'dead') return null; if (c.giftDay === g.day) return { none: 1 }; g.inv[n]--; if (!g.inv[n]) delete g.inv[n]; const p = c.p || {}, w = Math.min(10, 1 + Math.sqrt(it.price) / 6), tired = c.giftDay && g.day - c.giftDay < 3 ? .35 : 1, k = it.cat === p.like ? 2 : it.cat === p.hate ? -.6 : c.tr.includes('贪财') ? 1.3 : 1, v0 = Math.round(clamp(w * k * tired, -6, 18)), v = v0 > 0 && c.love >= 60 ? 0 : v0 > 0 ? Math.min(v0, 60 - c.love) : v0; c.love = clamp((c.love || 0) + v, -100, 100); if (c.p) c.p.mood = clamp(c.p.mood + v, 0, 100); c.giftDay = g.day; remember(c, `收过你送的${n}`); return { v, hit: it.cat === p.like, miss: it.cat === p.hate }; }
export function remember(c, t) { c.mem = c.mem || []; c.mem.push(String(t).slice(0, 24)); if (c.mem.length > 8) c.mem.splice(1, 1); }
// —— 后果：一个人出了事，和他有牵连的人都会动 ——
// ev: die 死 / leave 走 / hurt 伤 / blame 这事算在主角头上。返回要告诉玩家的话
export function ripple(g, ev, id, M = () => {}) {
  const c = g.chars[id]; if (!c) return; for (const t of tiesOf(g, id)) { const o = g.chars[t.o]; if (!o || o.st === 'dead' || o.id === 'me') continue; const w = TIES[t.k][3];
    if (ev === 'die') { if (t.k === '仇') { if (o.p) o.p.mood = clamp(o.p.mood + 10, 0, 100); remember(o, `${c.name}死了，仇没了`); continue; } if (!w) continue; if (o.p) o.p.mood = clamp(o.p.mood - w * 9, 0, 100); remember(o, `${t.as === '爹娘' ? '孩子' : t.as}${c.name}死了`); if (w >= 3 && o.st === 'here') M(`${o.name}为${c.name}戴了孝`, 'bad'); }
    else if (ev === 'leave') { if (w >= 3 && o.st === 'here') { o.loyal = clamp(o.loyal - w * 4, 0, 100); if (o.p) o.p.mood = clamp(o.p.mood - w * 4, 0, 100); if (w >= 4 && o.loyal < 30) { o.st = 'gone'; M(`${o.name}跟着${c.name}走了`, 'bad'); } } }
    else if (ev === 'hurt') { if (w >= 2 && o.p) o.p.mood = clamp(o.p.mood - w * 2, 0, 100); }
    else if (ev === 'blame') { if (t.k === '仇') { o.love = clamp((o.love || 0) + 12, -100, 100); continue; } if (!w) continue; o.love = clamp((o.love || 0) - w * 12, -100, 100); o.loyal = clamp(o.loyal - w * 8, 0, 100); remember(o, `${c.name}的事，你有份`); if (w >= 3) { g.ties = g.ties || []; if (!tied(g, o.id, 'me', '仇')) g.ties.push({ a: o.id, b: 'me', k: '仇', d: g.day }); M(`${o.name}看你的眼神变了`, 'bad'); } } }
}
// —— 每日：心绪起落，朝夕相处生出的情分与嫌隙，师父带徒弟 ——
// here 是在场的人；birth(a,b) 由账本来接生。返回新生出的牵连
export function peopleDaily(g, here, M = () => {}, birth = null) {
  const out = []; for (const c of here) { const p = c.p; if (!p) continue; const base = 50 + (c.love || 0) * .15 + (g.mood - 50) * .3 + (c.tr.includes('孤僻') ? -4 : 0) - (c.hurt ? 10 : 0); p.mood = clamp(p.mood + (base - p.mood) * .08, 0, 100); if (p.mood < 18 && hash(g.day, c.lk.seed, 1) < .08) { c.loyal = clamp(c.loyal - 3, 0, 100); } }
  if (here.length > 1 && hash(g.day, g.day * 7, 2) < .32) { const i = hash(g.day, 11, 3) * here.length | 0; let j = hash(g.day, 13, 4) * here.length | 0; if (j === i) j = (j + 1) % here.length; const a = here[i], b = here[j]; if (a.p && b.p && a.age >= 14 && b.age >= 14) { const v = compat(a, b), x = hash(g.day, a.lk.seed, b.lk.seed), kin = tied(g, a.id, b.id, '亲子') || tied(g, a.id, b.id, '手足');
    if (v > .25 && x < .25 && !kin && clsOf(a.job) !== '僧道' && clsOf(b.job) !== '僧道' && a.f !== b.f && a.age >= 16 && b.age >= 16 && Math.abs(a.age - b.age) < 16 && !spouse(g, a.id) && !tied(g, a.id, b.id, '情')) { if (tie(g, a.id, b.id, '情')) out.push([a.id, b.id, '情']); }
    else if (v > .35 && x < .4 && !kin && a.f === b.f && !tied(g, a.id, b.id, '结义')) { if (tie(g, a.id, b.id, '结义')) { out.push([a.id, b.id, '结义']); M(`${a.name}与${b.name}拜了把子`, 'good'); } }
    else if (v < -.3 && x < .35 && !tied(g, a.id, b.id, '仇') && !kin) { if (a.age >= 16 && b.age >= 16 && !(g.peace || []).includes([a.id, b.id].sort().join('|')) && tie(g, a.id, b.id, '仇')) { const why = ['一碗饭', '一句话', '一笔账', '一把借了没还的锄头', '晒衣裳的那根绳', '一回守夜', '一只打碎的碗'][hash(g.day, a.lk.seed, 9) * 7 | 0]; g.ties.at(-1).why = why; out.push([a.id, b.id, '仇']); M(`为了${why}，${a.name}和${b.name}闹翻了`, 'bad'); } } } }
  for (const t of g.ties || []) { const a = g.chars[t.a], b = g.chars[t.b]; if (!a || !b || a.st !== 'here' && a.id !== 'me' || b.st !== 'here' && b.id !== 'me') continue;
    if (t.k === '师徒') { const k = Object.keys(SKILLS).sort((x, y) => b.sk[y] - b.sk[x])[0]; if (a.sk[k] < b.sk[k] - 4 && hash(g.day, a.lk.seed, 6) < .3) a.sk[k]++; } // a 是徒弟，b 是师父
    if (t.k === '仇' && a.id !== 'me' && b.id !== 'me' && a.age >= 14 && b.age >= 14 && (t.fights || 0) < 2 && g.day - (t.fd || t.d || 0) > 12 && hash(g.day, a.lk.seed + b.lk.seed, 7) < .04) { const w = a.sk.fight > b.sk.fight ? b : a; t.fights = (t.fights || 0) + 1; t.fd = g.day; w.hurt = Math.min(24, (w.hurt || 0) + 4); if (t.fights === 1) M(`${a.name}和${b.name}动了手，${w.name}挂了彩`, 'bad'); else { M(`${a.name}和${b.name}又动了手`, 'bad'); g.arcs = g.arcs || []; g.seen = g.seen || {}; if (g.arcs.length < 8 && (g.seen.feudN || 0) < 2 && !g.arcs.some((x) => x.k === 'feud') && (g.seen.feudN = (g.seen.feudN || 0) + 1)) g.arcs.push({ k: 'feud', a: a.id, b: b.id, st: 0, due: g.day + 3, v: null }); } }
    if (t.k === '情' && hash(g.day, a.lk.seed, 8) < .03 && !spouse(g, a.id) && !spouse(g, b.id) && a.id !== 'me' && b.id !== 'me' && !kinOf(g, a.id, b.id) && a.age >= 16 && b.age >= 16 && compat(a, b) > 0) out.push([a.id, b.id, '求亲']);
    if (t.k === '夫妻' && birth && a.f !== b.f && hash(g.day, a.lk.seed + b.lk.seed, 9) < .012) { const m = a.f ? a : b; if (m.age >= 17 && m.age <= 42 && !(m.bornAt > g.day - 44) && tiesOf(g, m.id).filter((q) => q.k === '亲子' && q.side === 1).length < 4) { const kid = birth(a.f ? b : a, m); if (kid) { out.push([a.id, b.id, '生子', kid.id]); M(`${m.name}生了个${kid.f ? '女儿' : '儿子'}，取名${kid.name}`, 'good'); } } } }
  return out;
}
// 成亲：宋明都讲三书六礼，这里只留聘财与婚书
export function marry(g, a, b) { if (!tie(g, a, b, '夫妻')) return false; untie(g, a, b, '情'); for (const id of [a, b]) { const c = g.chars[id]; if (c.p) c.p.mood = clamp(c.p.mood + 20, 0, 100); if (c.id !== 'me') c.loyal = clamp(c.loyal + 10, 0, 100); remember(c, `与${g.chars[id === a ? b : a].name}成了亲`); } return true; }
// 孩子随父姓，眉眼性情各取一半
export function childOf(fa, mo, kid) { const pool = [...new Set([...fa.tr, ...mo.tr])].filter((t) => t !== '短命'); kid.tr = [pk(pool, hash(kid.lk.seed, 1, 2)), pk(Object.keys(TRAITS), hash(kid.lk.seed, 3, 4))].filter((t, i, a) => a.indexOf(t) === i); kid.lk.role = undefined; return kid; }
// —— 给界面：一张人物卡 ——
export function card(g, c) {
  const p = c.p; if (!p) return [c.name]; const ts = tiesOf(g, c.id).filter((t) => g.chars[t.o]).slice(0, 5).map((t) => `${t.oas}${g.chars[t.o].id === 'me' ? '是你' : g.chars[t.o].name}${g.chars[t.o].st === 'dead' ? '（已故）' : ''}`);
  return [`${fullName(c)}　${c.f ? '女' : '男'}　${c.age}岁·${ageName(c.age, c.f)}`, `人称${call(c)}　${c.job}`, `${p.home}人　${p.hu}${p.deg && p.deg !== '白身' ? '　' + p.deg : ''}`, `性情：${c.tr.join('、')}`, `所求：${WANTS[p.want]}　所惧：${p.fear}`, `喜${LIKES[p.like]}　厌${LIKES[p.hate]}`, `${Object.entries(ATTRS).map(([k, n]) => `${n}${p[k]}`).join(' ')}`, `灵根：${rootName(c)}`, `技艺：${Object.entries(SKILLS).map(([k, n]) => `${n}${Math.round(c.sk[k])}`).join(' ')}`, `心绪：${p.mood > 70 ? '舒畅' : p.mood > 40 ? '平常' : p.mood > 20 ? '郁郁' : '很糟'}`, ...(ts.length ? ['牵连：' + ts.join('；')] : []), ...(c.hold || c.armor ? [`佩带：${[c.hold, c.armor].filter(Boolean).join('、')}`] : []), ...(c.mem && c.mem.length ? ['记得：' + c.mem.slice(-3).join('；')] : [])];
}
// 给剧情：尽量短
export const brief = (c) => c.p ? `${call(c)}|${c.p.home}${c.p.hu}|求${c.p.want}惧${c.p.fear}好${c.p.like}` : '';
export function tieDigest(g, ids) { const S = new Set(ids), L = (g.ties || []).filter((t) => S.has(t.a) && S.has(t.b) && !['同乡', '旧识', '同门'].includes(t.k) && g.chars[t.a] && g.chars[t.b]).slice(-6).map((t) => `${t.a}-${t.b}${t.k}`); return L.length ? '牵连(前者为' + '徒/子/受恩/倾慕方)：' + L.join(' ') : ''; }
void ERAS; void itemOf;
