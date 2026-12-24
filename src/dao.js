// 入道：凡人练武 → 有人路过，测出灵根（或者测出没有）→ 引气入体 → 头一回进坊市，才知道往后用的是灵石。
// 也管钱：入了道的人，经手的都是灵石；凡人的铜钱银子在修士那里买不到东西。十文折一块，只在戏里折，账上两样分开记。
const nar = (t) => ['nar', t], say = (id, t, m) => ['say', id, t, m || '平'];
const canCult = (c) => !!(c.realm > 0 || (c.p && c.p.root > 0 && !c.p.rootHid));
export const isDao = (g) => { const me = g.chars.me; return canCult(me) && me.realm >= 1; };
export const rootKnown = (g) => { const me = g.chars.me; return !!(me.realm > 0 || (me.p && (me.p.rootSeen || (me.p.root > 0 && !me.p.rootHid))) || !['fan', 'lu'].includes(g.org)); };
const RATE = 30, toS = (n) => Math.sign(n) * Math.max(1, Math.round(Math.abs(n) / RATE));
// —— 钱：把一场戏里的铜钱换成灵石 ——
const fxC = (fx) => { if (!fx || typeof fx !== 'object') return fx; const o = { ...fx }; if (typeof o.coin === 'number' && o.coin && Math.abs(o.coin) < RATE) { o.coin = Math.sign(o.coin) * RATE; } if (o.fight && typeof o.fight === 'object') { o.fight = { ...o.fight }; for (const k of ['win', 'lose', 'draw']) if (o.fight[k]) o.fight[k] = fxC(o.fight[k]); } return o; };
const txt = (s) => typeof s !== 'string' ? s : s.replace(/(\d+)\s*文/g, (_, n) => `${Math.max(1, Math.round(n / RATE))} 块灵石`).replace(/铜钱|铜板|碎银子|碎银|银子|银钱/g, '灵石').replace(/几文钱/g, '几块灵石').replace(/一文不剩/g, '一块灵石不剩');
const beatC = (b) => !Array.isArray(b) ? b : b[0] === 'nar' ? ['nar', txt(b[1]), ...b.slice(2)] : b[0] === 'say' ? ['say', b[1], txt(b[2]), ...b.slice(3)] : b[0] === 'both' ? ['both', ...b.slice(1).map(beatC)] : b;
export function convert(g, sc) { if (!sc || sc.daoC || !isDao(g)) return sc; return { ...sc, daoC: 1, note: txt(sc.note), play: (sc.play || []).map(beatC), ch: (sc.ch || []).map((c) => { if (!c) return c; const o = { ...c, t: txt(c.t), om: txt(c.om), play: (c.play || []).map(beatC), fx: fxC(c.fx) }; if (c.cost) { o.costS = Math.max(1, Math.round(c.cost / RATE)); } for (const k of ['win', 'lose']) if (Array.isArray(c[k])) o[k] = c[k].map(beatC); for (const k of ['fxw', 'fxl']) if (c[k]) o[k] = fxC(c[k]); return o; }) }; }
// 一个选项要花多少：{ n 数目, unit 单位, no 付不起 }
export const costOf = (g, c) => { const k = c.cost || (!c.free && c.fx && c.fx.coin < 0 ? -c.fx.coin : 0); if (g.daoM) { const s = k ? Math.max(1, Math.round(k / RATE)) : 0; return { n: s, unit: '灵石', no: k > g.coin }; } return { n: Math.round(k), unit: '文', no: k > g.coin }; };
// —— 测灵 ——
export function rootTick(g) { const me = g.chars.me; if (!['fan', 'lu'].includes(g.org) || me.realm > 0 || !me.p || me.p.rootSeen || g.duel || g.trib || g.run) return; if ((g.arcs || []).some((a) => a.k === 'root')) return; if (g.day < (g.rootAsk || 0)) return; if ((me.sk.fight || 0) < 22 && g.day < 48) return; (g.arcs = g.arcs || []).push({ k: 'root', a: null, b: null, st: 0, due: g.day + 2 + (g.day % 5), v: null }); }
const WXC = { 金: '白', 木: '青', 水: '黑', 火: '红', 土: '黄' };
export function rootScene(g, a, r) { const me = g.chars.me, n = (me.p && me.p.root) || 0, wx = (me.p && me.p.wx) || '', old = me.age >= 30, again = !!g.rootAsk, wu = (me.sk.fight || 0) >= 20, way = !!g.way;
  const cols = [...wx].map((k) => WXC[k]).filter(Boolean), lit = n >= 5 ? `石头亮了。只有一种颜色，${cols[0] || '白'}的，亮得你睁不开眼。` : n >= 3 ? `石头亮了。${cols.slice(0, 3).join('、')}，${cols.length > 2 ? '三' : '两'}种颜色缠在一处，不算亮，可是稳。` : `石头亮了。很暗，${['', '一', '两', '三', '四', '五'][cols.length] || '几'}种颜色搅成一团，像一碗没搅匀的浆。`;
  const verdict = n >= 5 ? '……天灵根。我走了四十年，头一回见。' + (wu ? '你这些年的拳，是拿一把剑在砍柴。' : '你这些年，是拿一把剑在砍柴。') : n >= 3 ? '有灵根，不坏。寻常宗门肯收。往后的路，同你从前想的不是一条了。' : '有是有。杂得很，叫伪灵根。宗门不要，可也不是不能修：慢，苦，十个里头九个停在炼气。你自己掂量。';
  const yes = n > 0 ? [['act', 'me', 'point'], ['wait', .5], ['fx', 'ring', 'me'], ['slow', 1.2], ['flash'], nar(lit), ['act', 'n1', 'think'], say('n1', verdict, n >= 5 ? '惊' : '平'), ...(old ? [say('n1', '晚了些。晚了二三十年。不过晚，不等于不成。')] : []), nar('他留下一句口诀的头两行，说剩下的要你自己去寻。人走出去很远，你还站着，看自己那只手。')]
    : [['act', 'me', 'point'], ['wait', 1.2], nar('石头没有亮。'), ['wait', .8], nar('你等了一会儿。它还是没有亮。'), ['act', 'n1', 'bow'], say('n1', wu ? '接着练吧。凡人里头，你走得到头。这不是客气话。' : '没有。也好。没有的人，睡得着。'), nar(wu ? '他把石头收回袖里，走了。你把方才那趟拳，从头又打了一遍。' : '他把石头收回袖里，走了。你低头，接着做手上的活。')];
  return { t: '测灵', at: way ? 'road' : 'yard', sky: '黄昏', cast: [{ id: 'n1', job: '过路的修士', age: 55, f: 0, pos: 'IN' }], note: '有人看你练拳', place: way ? '道旁' : '院里',
    play: [...(wu ? [['act', 'me', 'kick'], ['act', 'me', 'palm'], nar('你在练一趟走了千百遍的拳。收势的时候，发现有个人站在那里，不知道看了多久。')] : [['act', 'me', 'think'], nar('你在做手上的活计。抬头的时候，发现有个人站在那里，不知道看了多久。')]), ['move', 'n1', 'R', 'walk'], say('n1', again ? (wu ? '又是你。拳比上回沉了。' : '又是你。') : wu ? '拳是好拳。可惜是拳。' : '你干活的时候，气是匀的。寻常人不这样。'), ['act', 'n1', 'give'], nar('他从袖里摸出一块灰扑扑的石头，托在掌上。'), say('n1', wu ? '手放上来。不疼。亮了，你这些年的拳就算白练；不亮，你接着练。' : '手放上来。不疼。亮了，你往后的日子就不是这样过了；不亮，你当我没来过。')],
    ch: [{ t: '把手放上去', free: 1, fx: { rootSee: 1, big: 1, mood: n > 0 ? 8 : -5, ...(n > 0 ? { th: ['那个测灵的人只留了口诀的头两行，剩下的要自己去寻'] } : {}) }, play: yes },
      { t: wu ? '不放。练拳的人，不问这个' : '不放。知道了又怎样', free: 1, fx: { rootAsk: 1, big: 1, mood: 1 }, play: [['act', 'me', 'refuse'], say('n1', '也好。不知道，就还有个念想。'), nar('他把石头收了。走的时候说，明年这个时候，他还从这里过。')] },
      { t: '先问他：亮了又怎样', free: 1, fx: { rootAsk: 1, big: 1, lore: '有灵根的人能修行，寿数比凡人长；修士用的钱叫灵石，凡人的银子在他们那里买不到东西' }, play: [say('n1', '亮了，你能活两百岁，五百岁，往上还有。也可能明年就死在一处没人知道的山沟里。'), say('n1', '还有，往后你攒的银子都没用了。我们那边，只认灵石。'), nar('你想了很久。他没有催，天黑了，他说改日再来。')] }] }; }
// —— 入坊市：头一回知道银子没用 ——
export function daoScene(g, a, r) { const c = Math.floor(g.coin);
  return { t: '坊市', at: 'market', sky: '昼', cast: [{ id: 'n1', job: '摆摊的散修', age: 44, f: 1, pos: 'R' }], note: '头一回进修士的坊市', place: '坊市',
    play: [['crowd', 3, 1], nar('引气入体之后，你才看得见这条街。它一直在这里，凡人走过去，只当是一段荒坡。'), ['move', 'me', 'n1', 'walk'], nar('摊上是一瓶丹药，瓶口封着蜡。你把钱袋解下来，放在摊上。'), ['act', 'n1', 'laugh'], say('n1', c > 200 ? '这么沉一袋。可惜了，是银子。' : '银子？', '笑'), say('n1', '这条街上只认灵石。你这一袋，拿去山下，够买半条街；拿到这里，换不来我一个空瓶。'), ['crowd', 'laugh']],
    ch: [{ t: '问她，灵石从哪里来', free: 1, fx: { daoIn: 1, big: 1, stone: 1, lore: '灵石出在灵脉上的矿里；散修靠采药、猎妖兽、替人跑腿去挣' }, play: [say('n1', '矿里挖的。你挖不着，矿都有主。'), say('n1', '没根脚的，三条路：采药，打妖兽，替人卖命。都拿命换。'), nar('她看你一眼，从摊子底下摸出一块指甲大的碎灵石，推过来。说是头一回的规矩，算她赊的。')] },
      { t: '替她看半个月摊子', free: 1, fx: { daoIn: 1, big: 1, stone: 4, skip: 12, rep: 1 }, play: [['act', 'me', 'bow'], nar('半个月里你认全了摊上每一样东西的名字，也认得了哪些人的灵石是干净的。'), nar('走的时候她数了四块给你。你把它们同银子分开放。')] },
      { t: '把银子收好，只看不买', free: 1, fx: { daoIn: 1, big: 1, mood: -1 }, play: [['act', 'me', 'think'], nar('你从街头走到街尾。每一样东西都有价，没有一样你买得起。'), nar('出了街口，那袋银子还是那么沉。你头一回觉得它轻。')] }] }; }

// —— 一本账两样钱 ——
// 入了道，整本账记的是灵石：产业的进项、工钱、货栈、探地的花销，凡是修士经手的都是。
// 账上别处仍读写 g.coin（十文折一块），这里把它接到 g.stone 上；凡人时攒的银子另存在 g.silver，修士那里花不出去。
export function wire(g) { const d = Object.getOwnPropertyDescriptor(g, 'coin'); if (d && d.get) return g; const v = d ? d.value : 0; delete g.coin; if (g._c == null) g._c = g.daoM ? (g.silver || 0) : (Number(v) || 0);
  Object.defineProperty(g, 'coin', { enumerable: true, configurable: true, get() { return this.daoM ? (this.stone || 0) * RATE : this._c; }, set(x) { x = Number(x) || 0; if (this.daoM) this.stone = Math.max(0, x / RATE); else this._c = x; } }); return g; }
export function moneySync(g) { wire(g); const dao = isDao(g); if (dao && !g.daoM) { const fresh = g.day <= 2; g.silver = fresh ? 0 : Math.floor(g._c); if (fresh) g.stone = (g.stone || 0) + g._c / RATE; g._c = 0; g.daoM = 1; } else if (!dao && g.daoM) { g.daoM = 0; g._c = g.silver || 0; g.silver = 0; } return g; }
export const money = (g, n) => g.daoM ? `${Math.max(n ? 1 : 0, Math.round(n / RATE))} 灵石` : `${Math.round(n)} 文`;
export const moneyTxt = (g, s) => g && g.daoM ? txt(s) : s;
