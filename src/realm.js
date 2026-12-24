// 舆图与货栈：钱的去处，基业往上走的路。
// 舆图：周围十处地方，各有主人与守备。买下、招抚、或者打下来；派人镇守；派商队走货；与各家势力打点。
// 货栈：粮木矿灵石的买卖，药材丹药的去处（卖、自己吃、给人吃）。
import { REGIONS, ROADS, HERBS, PILLS, Q, QK, RES, clamp } from './data.js';
import * as S from './sim.js';
const R0 = (id) => REGIONS.find((r) => r.id === id);
export const hops = (id) => { const seen = { home: 0 }, q = ['home']; while (q.length) { const a = q.shift(); for (const [x, y] of ROADS) { const b = x === a ? y : y === a ? x : null; if (b && seen[b] == null) { seen[b] = seen[a] + 1; q.push(b); } } } return seen[id] ?? 9; };
export const mine = (g, id) => g.regs[id] && g.regs[id].own === 'me';
export const reach = (g, id) => !mine(g, id) && ROADS.some(([a, b]) => (a === id && mine(g, b)) || (b === id && mine(g, a)));
export const facOf = (g, id) => g.facs.find((f) => f.id === g.regs[id].own) || null;
// 出得了门的人手：自己加上能打的门客
export const host = (g) => Math.round(S.power(g, g.chars.me) + S.here(g).filter((c) => c.age >= 14 && c.hurt < 4).reduce((s, c) => s + S.power(g, c) * .5, 0));
export const buyCost = (g, id) => { const R = R0(id), own = Object.values(g.regs).filter((q) => q.own === 'me').length; return Math.round((300 + R.w * 300 + g.regs[id].g * 15) * (1 + Math.max(0, own - 1) * .7)); };
export const talkNeed = (g, id) => Math.round(g.regs[id].g * 1.5 + 20);
export const attWord = (f) => f.att >= 40 ? '交好' : f.att >= 10 ? '和气' : f.att > -10 ? '不相干' : f.att > -40 ? '有嫌隙' : '结了仇';
export function regions(g) { return REGIONS.filter((r) => r.id !== 'home').map((R) => { const r = g.regs[R.id], f = facOf(g, R.id), boss = r.boss && g.chars[r.boss]; return { id: R.id, n: r.n || R.n, own: r.own, mine: r.own === 'me', fac: f, guard: Math.round(r.g), rich: R.w, hops: hops(R.id), reach: reach(g, R.id), boss: boss && boss.st !== 'dead' ? boss : null, yield: r.own === 'me' ? Math.round(R.w * 9 * (boss ? .7 + boss.sk.scheme / 90 : .5)) : 0, cara: g.cara.find((c) => c.to === R.id) }; }).sort((a, b) => a.hops - b.hops || a.guard - b.guard); }
// 取一处地方。how: buy 买 / talk 招抚 / fight 打。返回 {ok, t, bad}
export function take(g, id, how) {
  const R = R0(id), r = g.regs[id]; if (!R || !r) return { t: '没有这个地方' }; const f = facOf(g, id); if (r.own === 'me') return { t: '这地方已经是你的' }; if (!reach(g, id)) return { t: '隔着别人的地界，够不着。先拿下挨着的地方' };
  if (how === 'buy') { const c = buyCost(g, id); if (f && f.att < 10) return { t: `${f.n}与你${attWord(f)}，不肯卖。先打点` }; if (g.coin < c) return { t: `要 ${c} 文，钱不够` }; g.coin -= c; if (f) f.att = clamp(f.att + 45 + 10, -100, 100); S.conquer(g, id); return { ok: 1, t: `一纸地契，${g.regs[R.id].n || R.n}归了你。花了 ${c} 文` }; }
  if (how === 'talk') { const n = talkNeed(g, id); if (f && f.att < 30) return { t: `${f.n}的地方，交情要再深些才说得动（眼下「${attWord(f)}」，差 ${30 - Math.round(f.att)}）。先打点` }; if (g.rep < n) return { t: `名望要到 ${n}，眼下不够` }; g.rep -= Math.round(n * .5); if (f) f.att = clamp(f.att + 45, -100, 100); S.conquer(g, id); return { ok: 1, t: `${g.regs[R.id].n || R.n}的乡老推你做主。名望用去 ${Math.round(n * .5)}` }; }
  if (how === 'fight') { const cd = (g.warDay || -99) + 40 - g.day, need = warCost(g, id); if (cd > 0) return { t: `人马刚回来，还要歇 ${cd} 日才能再出门` }; if (g.mood < 25) return { t: '人心散了，没有人肯跟你出这趟门' }; if (g.coin < need.coin || g.food < need.food) return { t: `出一趟兵要 ${need.coin} 文、${need.food} 粮，备不齐` }; g.coin -= need.coin; g.food -= need.food; g.warDay = g.day; const a = host(g), win = a * (.7 + Math.random() * .6) >= r.g, F = S.here(g).filter((c) => c.age >= 14 && c.hurt < 4), cas = F[Math.random() * F.length | 0]; if (win) { S.conquer(g, id); g.regs[id].force = 1; if (cas) cas.hurt = Math.min(24, cas.hurt + 6); g.mood = clamp(g.mood - 3, 0, 100); if (f && f.pow > 30 && !g.raid && Math.random() < .5) g.raid = { n: f.n, who: f.id, pow: Math.round(f.pow * .6 + g.tier * 10), day: g.day + 6 + (Math.random() * 6 | 0) }; return { ok: 1, t: `打下了${g.regs[R.id].n || R.n}${cas ? '，' + cas.name + '带了伤' : ''}。用去 ${need.coin} 文、${need.food} 粮。打下来的地方要派人镇守，不然守不住。${g.raid && f && g.raid.who === f.id ? f.n + '放出话来，要讨回去。' : ''}` }; }
    const me = g.chars.me; me.hurt = Math.min(24, me.hurt + 8); const v = S.here(g).filter((c) => c.age >= 14)[Math.random() * S.here(g).length | 0]; if (v) v.hurt = Math.min(24, v.hurt + 8); g.mood = clamp(g.mood - 10, 0, 100); g.rep -= 3; if (f) f.att = clamp(f.att - 25, -100, 100); r.g = Math.min(r.g * 1.05, r.g + 8); S.chron(g, '兵败', g.regs[R.id].n || R.n); return { bad: 1, t: `没打下${g.regs[R.id].n || R.n}。你带着伤退了回来${v ? '，' + v.name + '也挂了彩' : ''}。` }; }
  return { t: '？' };
}
export const warCost = (g, id) => ({ coin: Math.round(g.regs[id].g * 4 + 40), food: Math.round(g.regs[id].g * 2 + 20) });
export const caraMax = (g) => 300 + g.tier * 500;
export function guard(g, id, cid) { const r = g.regs[id], c = g.chars[cid]; if (!r || r.own !== 'me' || !c || c.st !== 'here' || c.age < 14) return false; S.assign(g, null, cid); for (const q of Object.values(g.regs)) if (q.boss === cid) q.boss = null; r.boss = cid; c.loyal = clamp(c.loyal + 4, 0, 100); return true; }
// 打点一家势力：花钱买交情
export function court(g, fid, coin = 100) { const f = g.facs.find((q) => q.id === fid); if (!f || g.coin < coin) return null; if (g.day - (f.cd ?? -99) < 8) return { f, v: 0, wait: 8 - (g.day - f.cd) }; f.cd = g.day; g.coin -= coin; const v = Math.min(12, Math.round(coin / 12 / (1 + Math.max(0, f.att) / 30) / (1 + (f.pow || 0) / 40))); f.att = clamp(f.att + v, -100, 100); return { f, v }; }
// 走商：投一笔本钱，派一个人押货。人要离开几天
export const caraDays = (id) => 3 + hops(id) * 3;
export function caravan(g, to, cid, inv) { const R = R0(to), c = g.chars[cid]; inv = Math.round(inv); if (!R || to === 'home') return { t: '去不了' }; if (g.cara.length >= 3) return { t: '商队都在路上，没有多的车马' }; if (g.cara.some((q) => q.to === to)) return { t: `去${g.regs[R.id].n || R.n}的那一队还没回来` }; if (!c || c.st !== 'here' || c.age < 14) return { t: '得有个能出门的人押货' }; if (inv < 30 || g.coin < inv) return { t: '本钱至少 30 文，且不能超过手头的钱' }; if (inv > caraMax(g)) return { t: `眼下的车马一趟只装得下 ${caraMax(g)} 文的货。家业大了，车马才多` }; const f = facOf(g, to); if (f && f.att <= -40) return { t: `${f.n}与你结了仇，货进不去` };
  g.coin -= inv; if (S.jobOf(g, cid) != null) S.assign(g, null, cid); c.st = 'away'; g.cara.push({ to, who: cid, inv, back: g.day + caraDays(to) }); return { ok: 1, t: `${c.name}押着 ${inv} 文的货往${g.regs[R.id].n || R.n}去了，约 ${caraDays(to)} 日回` }; }
// —— 货栈 ——
export const goods = (g) => ['food', 'wood', 'ore', 'stone'].map((k) => { const m = S.hasB(g, 'guild') ? .12 : .28, p = S.PRICE[k] * S.ruleMul(g, 'trade'); return { k, n: RES[k], have: Math.floor(g[k]), buy: Math.round(p * (1 + m) * 10), sell: Math.round(p * (1 - m) * 10) }; });
export const herbs = (g) => g.bag.map((n, i) => ({ i, n: HERBS[i].n, num: n, price: HERBS[i].price, d: HERBS[i].d })).filter((h) => h.num > 0);
export function sellHerb(g, i, k = 1) { if (!(g.bag[i] >= k)) return 0; g.bag[i] -= k; const v = Math.round(HERBS[i].price * k * .8); g.coin += v; g.stats.sold += k; return v; }
export const pills = (g) => Object.entries(g.pills).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n: Q[id[1]] + PILLS[id[0]].n, num: n, d: PILLS[id[0]].d, price: Math.round(PILLS[id[0]].price * QK[id[1]]) }));
export function sellPill(g, id, k = 1) { if (!(g.pills[id] >= k)) return 0; g.pills[id] -= k; const v = Math.round(PILLS[id[0]].price * QK[id[1]] * k); g.coin += v; return v; }
// 亲手炼一炉（有丹房才行）：成色看自己的医药
export function brewNow(g, i) { if (!S.hasB(g, 'dan')) return { t: '没有丹房，生不了炉火' }; if (!PILLS[i] || PILLS[i].tier > g.tier + 1) return { t: '这张方子还看不懂' }; if (!S.canBrew(g, i)) return { t: `缺药材：要${PILLS[i].need.map((k) => HERBS[k].n).join('、')}` }; const sk = g.chars.me.sk.herb, q = clamp(Math.floor(sk / 30 + Math.random() * 1.2 - .3), 0, 3); S.brew(g, i, q, 2); g.chars.me.sk.herb = Math.min(99, sk + .5); return { ok: 1, t: `出炉：${Q[q]}${PILLS[i].n} 两枚` }; }
// —— 指引：下一阶要什么、这处产业为什么扩不了 ——
export function tierNeed(g) { const n = Object.keys(g.bld).length, H = S.here(g).length, own = Object.values(g.regs).filter((r) => r.own === 'me').length; if (g.tier === 0) return `到「一方产业」：产业五处（现有 ${n}）；身边两人（现有 ${H}）`; if (g.tier === 1) return `到「一城一派」：产业十处（现有 ${n}）；身边六人（现有 ${H}）；名望 25（现有 ${Math.round(g.rep)}）；人口十八（现有 ${S.pop(g)}）或立一座山门${S.hasB(g, 'gate') ? '（已立）' : ''}`; if (g.tier === 2) return `到「一国之主」：舆图上握住五处地方（现有 ${own}）；名望 60（现有 ${Math.round(g.rep)}）`; const gd = Object.values(g.regs).filter((r) => r.own === 'me' && r.boss && g.chars[r.boss] && g.chars[r.boss].st !== 'dead').length; return own >= Object.keys(g.regs).length ? `舆图上的地方都在你手里。往后的事：守住它，传给谁；再办几件功业（纪事里）` : `已是一国之主。往后：握住舆图上全部地方（现有 ${own}/${Object.keys(g.regs).length}）；处处有人镇守（现有 ${gd}）；选好接班的人`; }
export function upInfo(g, lot) { const b = g.bld[lot]; if (!b) return null; const d = S.defOf(b), c = S.cost(g, d, b.lv); return { n: d.n, lv: b.lv, cost: c, max: b.lv >= 5, ok: b.lv < 5 && S.afford(g, c), lack: Object.entries(c).filter(([k, v]) => g[k] < v).map(([k, v]) => `${RES[k] || '钱'}差 ${Math.ceil(v - g[k])}`) }; }
export const idle = (g) => S.here(g).filter((c) => c.age >= 13 && S.jobOf(g, c.id) == null && !Object.values(g.regs).some((r) => r.boss === c.id));
