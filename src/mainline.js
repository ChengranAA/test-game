// 一世的主线：开局不久有一件事找上门，分五章。
// 一、起（事情找上门）　二、探（去第一处地方）　三、备（攒够一样本钱）　四、探（去第二处、更险的地方）　五、终（了断）
// 每一章末尾都要选，选过的记在 f 里，到了最后一章，了断的样子跟着前头走。
// 这里只写骨架：谁、什么事、几条路。血肉交给混编。
import { hash } from './vox.js';
import { placeName } from './setgen.js';
import { newName } from './data.js';
const pk = (l, r) => l[r() * l.length | 0], say = (id, t, m) => ['say', id, t, m || '平'], nar = (t) => ['nar', t];
const G = (id, job, o = {}) => ({ id, job, f: 0, age: 30, pos: 'IN', ...o });
const S = (t, at, sky, cast, play, ch, note, place) => ({ t, at, sky, cast, play, note, place, ch: ch.filter(Boolean).map((c) => ({ ...c, free: c.cost ? 0 : 1, fx: { ...(c.fx || {}), big: 1 } })) });
const he = (f) => f ? '她' : '他', CN = '一二三四五';
// 所求 → 多半走哪条线（也可能不是）
const BY = { 寻: '寻', 家: '寻', 安: '寻', 仇: '仇', 权: '仇', 恩: '债', 赎: '债', 道: '图', 财: '图', 名: '图', 艺: '图', 游: '图' }, KS = ['寻', '仇', '图', '债'];
export const NAMES = { 寻: '寻人', 仇: '旧仇', 图: '残图', 债: '旧债' };
const KIND = { 山: '林', 墓: '坟', 矿: '洞', 府: '洞', 境: '崖' };
const WHAT = { 寻: ['信物另一半的下落', '人最后去的地方'], 仇: ['当年的旧宅', '他如今待的地方'], 图: ['图上画的第一处', '两片图合起来指的地方'], 债: ['恩人落过脚的地方', '恩人留话要你去的地方'] };
// 各线的信物与缘由：每一世各抽一样
const TOK = { 寻: ['半只银镯', '半块对开的玉佩', '一只绣了一半的鞋垫', '一截褪了色的红头绳', '半把断齿的木梳'], 仇: ['一个名字', '左手缺的那根小指', '一种咳嗽的声音', '腰上那枚铜扳指'], 图: ['半张鞣过的皮图', '半块刻着图的铜牌', '半卷烧剩的竹简图', '半幅绣着山水的图帕'], 债: ['那场大水', '那个雪夜', '那场山火', '兵乱那一年'] };
const EV = { 寻: ['逃荒的路上', '庙会上', '渡口翻船那天', '兵乱那年', '夜里搬家的路上'], 仇: ['柜子里', '灶膛里', '枯井里', '草垛里'], 图: ['四十', '二十', '三十', '五十'], 债: ['从房梁上背下来', '从雪窝里刨出来', '从火里拖出来', '藏在自家地窖里'] };
// 报信的人：谁、在哪、开头一句
const HOOK = [['收旧货的', 'street', '昼', '集上收旧货的摊子前，你停了一步。'], ['同桌喝茶的人', 'street', '昼', '茶棚里邻桌的人说话声音很大。'], ['躲雨的老人', 'road', '雨', '路边破亭里躲雨，同亭的还有一个人。'], ['捎信的脚夫', 'road', '黄昏', '有个脚夫在路上叫住你，说这口信他捎了半个月才找到人。'], ['收了摊的说书人', 'street', '黄昏', '说书的收了摊，单把你叫住。'], ['喝多了的客人', 'inn', '夜', '客栈里一个喝多了的人，把你错认成了别人，说着说着，说出一件真事。']];
// 起一条线。prev 是上一桩怎么了结的：这一桩从那里接着长出来
function linkOf(P, r) { if (!P) return null; if (P.next) return { k: P.next.k, pre: P.next.pre }; const h = he(P.wf), got = (how) => ({ k: '图', pre: how, memo: (M) => `那是${M.tok}。你翻来覆去看了一夜，只看出它缺了一半。`, tell: (M) => `这东西我认得。画的是${M.A.n}。我年轻时见人揣着它进去过，没见他出来。` });
  if (P.k === '寻' && P.tw === 1) return { k: '债', pre: `替${P.who}守坟的那个老人，守了那么多年，没有要过一文钱。你由此想起，自己这条命，也是别人白给的。` };
  if (P.k === '寻') return got(`${P.who}托人捎来一样东西，说是当年那户人家压箱底的，${h}留着没用。`);
  if (P.k === '仇' && P.e === 0) return { k: '寻', pre: `${P.who}咽气之前说了一句话：那晚活下来的，不止你一个。`, memo: (M) => `你一直以为那晚之后，家里只剩你一个。可${M.rel}${M.who}的那样东西，${M.tok}，你一直留着，说不清为什么。` };
  if (P.k === '仇') return got('那本账你翻到最后一页。封皮的夹层里，还夹着一样东西。');
  if (P.k === '图') return r() < .5 ? { k: '仇', pre: '那件事之后，你的名字传开了。有人听见这个姓，想起了一桩很多年前的旧案。' } : { k: '债', pre: '走过那一遭，你常想起自己这条命是怎么留到今天的。' };
  return r() < .5 ? got(`替${P.who}办完那件事之后，那一家人送来一只旧箱子，说是${h}留下的，他们看不懂。箱底压着一样东西。`) : { k: '寻', pre: '那一家的母亲听出了你的口音，说早年见过一个同你一样口音的人，身上也带着半样东西。' }; }
export function make(g, r = Math.random, pow = 8, not = [], gate = null) { ensureCast(g, r); const me = g.chars.me, B = g.book || {}, seen = B.mlSeen || [], P = g.mainPrev && g.mainPrev.owner === (g.meName || '') ? g.mainPrev : null, LK = linkOf(P, r);
  let k = LK ? LK.k : r() < .6 && BY[me.p && me.p.want] || pk(KS, r); if (!LK && not.includes(k)) k = KS.filter((x) => !not.includes(x))[0] || k;
  let tw = r() * 3 | 0; for (let i = 0; i < 6 && seen.includes(k + tw); i++) tw = r() * 3 | 0; if (g.book) g.book.mlSeen = [...seen, k + tw].slice(-7);
  const seed = 1 + (r() * 1e6 | 0), wf = r() < .5 ? 1 : 0, TA = pk(['山', '墓', '矿'], r), TB = pk(['墓', '矿', '府', '山'].filter((x) => x !== TA), r);
  const site = (i) => { const th = i ? TB : TA, dd = Math.min(4, 1 + i + (i && me.realm >= 1 ? 1 : 0) + (me.realm >= (i ? 3 : 2) ? 1 : 0)); return { k: th, d: dd, deep: 3 + i, seed: seed + i * 7, n: placeName(seed + i * 7, KIND[th]), what: WHAT[k][i] }; };
  const nk = pk(['coin', 'rep', 'pow'], r), need = nk === 'pow' ? { k: 'pow', v: Math.round(Math.max(10, pow * 1.3)), n: '战力' } : nk === 'rep' ? { k: 'rep', v: Math.round(Math.max(g.rep + 8, 14 + me.realm * 8)), n: '名望' } : { k: 'coin', v: Math.round(Math.max(g.coin * 1.5, 260 * (1 + me.realm * 1.5))), n: '铜钱' };
  const rel = wf ? pk(['妹妹', '姐姐', '母亲', '表妹'], r) : pk(['弟弟', '兄长', '父亲', '堂兄'], r), yrs = 6 + (r() * 14 | 0), age = /父|母/.test(rel) ? me.age + 19 + (r() * 8 | 0) : /兄|姐/.test(rel) ? me.age + 2 + (r() * 5 | 0) : Math.max(yrs + 5, me.age - 2 - (r() * 5 | 0));
  const M1 = { prize: gate ? { k: gate.k, d: gate.d } : { k: '', d: pk(['一件前人用过的法器', '一匣成色极好的丹药', '一本残缺的拳谱'], r) }, k, tw, age, st: 0, f: {}, who: newName(wf), wf, rel, yrs, ...(() => { const ti = r() * TOK[k].length | 0; return { tok: TOK[k][ti], ev: k === '债' ? EV[k][ti] : pk(EV[k], r) }; })(), hook: r() * HOOK.length | 0, mid: r() * 5 | 0, v2: r() * 3 | 0, v1: r() * 4 | 0, A: site(0), B: site(1), need, pre: LK ? LK.pre : '', memo: '', owner: g.meName || '', day: g.day }; if (LK && LK.memo) M1.memo = LK.memo(M1); if (LK && LK.tell) M1.tell = LK.tell(M1); return M1; }
// 眼下这一章要做什么（顶上那一行）
export function line(g, cur) { const M = g.main; if (!M || M.done) return ''; const h = `主线〔${NAMES[M.k]}〕${CN[M.st]}：`;
  if (M.st === 0) return h + '有一件旧事，要找上门了'; if (M.st === 1 || M.st === 3) { const s = M.st === 1 ? M.A : M.B; return `${h}去${s.n}（舆图里带★的那处，险 ${s.d}${M.st === 3 && M.prize ? '；里头有' + (M.prize.k || M.prize.d) : ''}）`; }
  if (M.st === 2) return `${h}${M.need.n}要到 ${M.need.v}（现有 ${Math.floor(cur(g, M.need.k))}）`; return h + '等一个了断'; }
// 每日：起线、看本钱够没够
export function tick(g, cur, r = Math.random) { { const M0 = g.main; if (M0 && M0.done && M0.owner === (g.meName || '') && (g.mainDone || []).length < 4 && g.day > M0.done + (M0.gap || (M0.gap = 160 + (r() * 200 | 0)))) { g.mainDone = [...(g.mainDone || []), M0.k]; g.main = null; } } const A = (g.arcs = g.arcs || []), has = A.some((x) => x.k === 'main'), push = (d) => A.push({ k: 'main', a: null, b: null, st: 0, due: g.day + d, v: null });
  if (g.main && g.main.done && g.main.owner !== (g.meName || '')) { g.main = null; g.mainDone = []; g.mainPrev = null; g.pal = null; g.cast = null; }
  if (!g.main) { if (g.day < (g.lifeDay || 0) + 3) return; g.main = make(g, r, cur(g, 'pow'), g.mainDone || [], cur(g, 'gate')); if (!has) push(2 + (r() * 4 | 0)); return; }
  const M = g.main; if (M.done) return; M.site = M.st === 1 ? M.A : M.st === 3 ? M.B : null;
  if (M.st === 0 && !has) push(1); if (M.st === 2 && !M.t2) M.t2 = g.day; if (M.st === 2 && !has && M.beat) push(2 + (r() * 6 | 0)); else if (M.st === 2 && !has && (cur(g, M.need.k) >= M.need.v || g.day - M.t2 > 320)) push(1); if (M.st === 4 && !has) push(24 + (r() * 40 | 0)); }
// 选过之后往前走一章
export function adv(g, f, T, chron) { const M = g.main; if (!M || M.done || !f) return; if (f.beat) { M.beat = null; if (f.pick) (M.picks = M.picks || []).push('插曲里：' + f.pick); return; } if (f.pick) (M.picks = M.picks || [])[M.st] = f.pick; Object.assign(M.f, f.f || {}); if (f.pal && g.pal) g.pal.how = f.pal; if (M.cmNow && g.cast && g.cast[M.cmNow] && f.pick) g.cast[M.cmNow].log = [...g.cast[M.cmNow].log, `〔${NAMES[M.k]}〕里你选了「${f.pick}」`].slice(-4); M.cmNow = null; M.st++; if (M.st === 4 && M.prize && !M.grant) M.grant = 1; M.site = M.st === 1 ? M.A : M.st === 3 ? M.B : null;
  if (M.st >= 5) { M.done = g.day; M.site = null; g.mainPrev = { next: M.ol && M.ol.next, truth: M.ol && M.ol.truth, end: f.end || '', k: M.k, tw: M.tw, e: M.f.e || 0, who: M.who, wf: M.wf, B: M.B.n, owner: M.owner }; chron(g, '主线', `〔${NAMES[M.k]}〕${f.end || '有了了断'}`); T(`〔${NAMES[M.k]}〕了结`); } else T(`主线〔${NAMES[M.k]}〕到了第${CN[M.st]}章`); }
const mv = (f, end, pal, pick) => ({ adv: 1, f, end, pal, pick });
// —— 第一章：报信的人 + 这桩旧事 + 指向第一处地方 ——
const MEM = { 寻: (M) => `你身上一直带着${M.tok}。那是${M.rel}${M.who}的。${M.yrs}年前${M.ev}走散，另外一半在${he(M.wf)}身上。`, 仇: (M) => `${M.yrs}年前那个晚上，你躲在${M.ev}，记住了${M.tok}。那晚之后，你家只剩你一个。`, 图: (M) => `他怀里死死抱着一样东西：${M.tok}。他说他找了${M.ev}年，只找到这一半。`, 债: (M) => `你欠一个人一条命。${M.yrs}年前${M.tok}，是${M.who}把你${M.ev}的。${he(M.wf)}没有留名字，名字是你后来打听到的。` };
const TELL = { 寻: (M) => `这东西我见过另一半。${M.A.n}那边，有人拿它换过一顿饭。`, 仇: (M) => `${M.who}？如今是${M.B.n}一带说了算的人。早年的事没人敢提，只听说同${M.A.n}那户绝了的人家有关。`, 图: (M) => `我腿不行了。这一半给你。图上画的是${M.A.n}。你替我去看一眼，那里头到底有没有东西。`, 债: (M) => `你打听的那个${M.who}，我见过。在${M.A.n}那一带落过脚，日子过得紧。` };
const C1 = [['当天就收拾包袱', { mood: 3 }, '你把要带的东西摆了一地，又一样一样收回去，最后只带了一只包袱。'], ['不声张，先把那地方打听清楚', { xp: 2 }, '你问了三个人。三个人都说，那地方去的人多，回来说起它的人少。'], ['照常过了三天，才动身', { mood: 1 }, '那三天你照常吃饭，照常睡觉。第三天夜里你发现，自己把要走的路在心里走了不下十遍。'], ['先去烧一炷香', { mood: 2 }, '香是受了潮的，点了三回才着。你不知道该求什么，就看着它烧完。']];
function ch1(g, M, r) { const H = M.k === '图' && !M.tell ? ['走不动的老人', 'road', '黄昏', '路边草棚里躺着一个走不动的老人。他叫住了你。'] : HOOK[M.hook], a = M.v1, b = (a + 1 + (M.hook % 3)) % 4;
  return S(pk(['旧物', '旧事', '口信', '找上门'], r), H[1], H[2], [G('n1', H[0], { age: 38 + (M.hook * 9) % 40 })], [...(M.pre ? [nar(M.pre)] : []), nar(H[3]), nar(M.memo || MEM[M.k](M)), say('n1', M.tell || TELL[M.k](M)), nar(pk([...(M.k === '图' ? [] : ['他说完就去忙别的了。他不知道自己刚才说了什么。']), '你把这句话在嘴里过了一遍，没有出声。', M.k === '图' ? '你把那样东西接了过来。它比看上去沉。' : '这么多年，你头一回知道该往哪里走。'], r))],
    [a, b].map((i, j) => ({ t: C1[i][0], fx: { ...C1[i][1], main: mv({ a: j }) }, play: [nar(C1[i][2])] })), `主线起〔${NAMES[M.k]}〕：${M.tok}；线索在${M.A.n}`); }
// —— 第二章：在第一处地方的最深处找到的东西（每线三种找法），指向第二处 ——
const FIND = {
  寻: [(M) => [[], [nar('一只烂了一半的包袱。信物的另一半在里头，两半合上，缝对得严丝合缝。'), nar(`包袱底下压着一张契纸：某年某月，${M.who}，作价若干，转与${M.B.n}的东家。纸上有一个很小的手印。`)]], (M) => [[G('n1', '守在这里的老妇', { age: 70, f: 1 })], [say('n1', `你说的那孩子我记得。在这里住过一冬，天天攥着那样东西不撒手。后来${M.B.n}来人，把${he(M.wf)}领走了。`), nar('她指了指墙角。墙角有一排用石子划的道道，一道是一天，划到第九十三道就没有了。')]], (M) => [[], [nar(`石壁上有一行歪歪扭扭的字，是孩子的笔迹：${M.who}在此。等到开春。`), nar(`底下另有一行大人的字，墨色新得多：人已往${M.B.n}，寻者自去。`)]]],
  仇: [(M) => [[], [nar('灶台后头那块松动的砖还在。砖后是你父亲藏东西的地方：一本账。'), nar(`账上记着那一晚之前半年的往来。${M.who}的名字出现了十一回。另有一个名字出现了十二回，你不认得。`)]], (M) => [[G('n1', '当年的老仆', { age: 74 })], [nar('废墟里住着一个人。他认出了你，比你认出他快。'), say('n1', `小主人。老爷的账我替你收着，收了${M.yrs}年。上头除了${M.who}，还有一个人。我不敢说，你自己看。`)]], (M) => [[], [nar('梁上吊着一只油布包，没有烂。里头是一本账，和一封没有写完的信。'), nar(`信是你父亲写给${M.who}的，只有半句：前番所议之事，恕难——`)]]],
  图: [(M) => [[], [nar('图上画圈的地方，一只石匣，没有锁。匣里是另外一半。'), nar(`两片拼起来，山形水势接上了，指着的地方叫${M.B.n}。`)]], (M) => [[], [nar('一具靠墙坐着的枯骨，怀里抱着另外一半。他比给你图的那个人早到了很多年，没有走出去。'), nar(`两片拼起来，指着的地方叫${M.B.n}。枯骨的手指，也朝着那个方向。`)]], (M) => [[], [nar('另外一半不是纸，是刻在整面石壁上的。你拓了一夜。'), nar(`拓片同你手里那一半对上了。合起来指着的地方，叫${M.B.n}。`)]]],
  债: [(M) => [[G('n1', '邻家的妇人', { age: 52, f: 1 })], [nar('屋子空了，灶是凉的，门上的锁生了锈。'), say('n1', `${M.who}？两年前往${M.B.n}那边去了。走之前说，要是有个被${he(M.wf)}救过的人找来，就让那人往那边去。`)]], (M) => [[], [nar('屋子空了。梁上压着一封信，信皮上写着：留与来寻我的人。'), nar(`信里只有一行：不必谢我。真要还，往${M.B.n}去。`)]], (M) => [[G('n1', '放牛的孩子', { age: 11 })], [nar('这地方早没有人住了，只有个放牛的孩子在墙根下躲太阳。'), say('n1', `你找${M.who}？${he(M.wf)}给过我一块糖。${he(M.wf)}说要去${M.B.n}，还说那地方不是好去处。`)]]],
};
const NEEDS = { coin: '可这一趟，没有一笔钱是走不通的。', rep: '可那地方的门，不为没有名字的人开。', pow: '可凭你眼下的本事，去了也是白去。' };
const C2 = [['把找到的东西贴身收好', {}, '你把它贴着心口放。走路的时候，它硌着你。'], ['在这里多坐了一会儿才走', { mood: 3 }, '你坐到腿麻。起来的时候，把这地方的样子记下了。'], ['把这里照原样收拾好', { rep: 1 }, '你把翻动过的东西一样样摆回去。后来的人不会知道有人来过。'], ['刻下自己的名字和日子', { mood: 1 }, '刻完你看了看，把名字又划掉了，只留了日子。']];
function ch2(g, M, r, C) { const [cast, play] = FIND[M.k][M.v2](M), a = M.k === '债' ? 1 + M.v2 % 3 : M.v2 % 4, b = M.k === '债' ? 1 + (M.v2 + 1) % 3 : (a + 2) % 4;
  return S(M.k === '仇' ? pk(['旧账', '旧宅'], r) : M.k === '债' ? pk(['空屋', '人去'], r) : pk(['另一半', '线头'], r), C.at, pk(['黄昏', '夜', '昼'], r), cast, [nar(M.k === '债' ? `${M.A.n}，最里头，有人搭过一间屋。` : `${M.A.n}，最里头。`), ...play, ...(M.prize ? [nar(`${M.B.n}。这个名字你听过：都说那里头有${M.prize.d}。`)] : []), ...(g.cast && r() < .6 ? [nar(`出来的时候，洞口有新鲜的脚印。有人来过，比你晚半天。后来你知道，那是${g.cast.rival.n}。`)] : []), nar(NEEDS[M.need.k])], [a, b].map((i, j) => ({ t: C2[i][0], fx: { ...C2[i][1], run: { add: C.gain(1.6), out: 1 }, main: mv({ b: j }) }, play: [nar(C2[i][2])] })), `主线二：线索指向${M.B.n}；要先攒够${M.need.n}`, M.A.n); }
// —— 第三章：本钱够了，有个中间人。这个人一世里会反复出现，记得你上回怎么待他 ——
const MIDS = ['牙行的中人', '替人递话的', '跑单帮的', '当铺的老掌柜', '贩马的'];
const READY = { coin: '钱凑够了。', rep: '你的名字，如今在这一带有人知道了。', pow: '你如今的本事，够格了。' };
const TIP = { 寻: (M) => `${M.who}？有这么个人。转过几回手，最后落在${M.B.n}。那地方我们的人不去。`, 仇: (M) => `${M.who}知道你在找他。他在${M.B.n}，不躲。`, 图: (M) => `${M.B.n}那扇门，我知道怎么走到它跟前。走到跟前之后，就看你手里的东西了。`, 债: (M) => `${M.who}如今在${M.B.n}。你要去，我给你指路。到了那里看见什么，别怪我没说。` };
function ch3(g, M, r) { const P = ensureCast(g, r).guide, first = !P.n0; P.n0++; P.met++; M.cmNow = 'guide'; const cost = Math.max(20, Math.round((M.need.k === 'coin' ? M.need.v : 200) * .25));
  const greet = first ? `来的人自称${P.n}，是个${P.job}。他的眼睛先看你的手，再看你的脸。` : P.how === 'pay' ? `来的是${P.n}。上回你给钱痛快，他记得。` : P.how === 'force' ? `来的是${P.n}。上回你揪过他的领口，他也记得，进门先整了整衣领。` : `又是${P.n}。这些年，哪里有事，哪里就有他。`;
  const price = !first && P.how === 'force' ? cost * 2 : cost, tail = !first && P.how === 'pay' ? say('n1', '老主顾。这回先说，后收钱。', '笑') : !first && P.how === 'force' ? say('n1', '这回价钱翻一倍。领口的钱。', '平') : nar('他把话说得很客气，手一直没有离开袖子。');
  return S(pk(['盘缠', '名帖', '磨刀', '中间人'], r), pk(['street', 'yard', 'road'], r), pk(['昼', '黄昏'], r), [GM(g, 'n1', 'guide')], [nar(READY[M.need.k]), nar(greet), say('n1', TIP[M.k](M)), tail],
    [{ t: '给钱，买他把话说全', cost: price, fx: { coin: -price, main: mv({ c: 0 }, '', 'pay') }, play: [say('n1', pk(['有一句不收你钱：那地方，进去容易。', '我做这行，只卖真话。假话不值钱。', '钱货两清。往后再有事，还找我。'], r))] }, { t: '揪住他的领口，让他说', fx: { main: mv({ c: 1 }, '', 'force'), rep: -2 }, play: [nar('他说了，说得比收钱还快。你松手之后，他整了整领口，把你的脸仔细看了一遍。')] }, { t: '不用他，自己去摸路', fx: { main: mv({ c: 2 }, '', 'none'), xp: 3 }, play: [nar(`你早去了三天，把${M.B.n}外头的路摸了一遍。${P.n}后来听说了，托人带话：下回还是找我省事。`)] }], `主线三：${P.job}${P.n}来指路，去${M.B.n}`); }
// —— 第四、五章：每条线三种真相，各有各的了断 ——
const TW = {
  寻: [
    [(g, M, r, C) => S(M.B.n, C.at, '夜', [G('n1', M.who, { name: M.who, f: M.wf, age: M.age })], [nar(`${M.B.n}最深的地方有灯。灯下有个人在缝东西。`), nar(`是${he(M.wf)}。${he(M.wf)}抬头看你，看了很久，没有认出来。`), say('n1', '你找谁？')],
      [{ t: '把信物递过去', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [nar(`${he(M.wf)}接过去，翻来覆去地看，然后从自己怀里摸出了另外一半。`), ['act', 'n1', 'weep']] }, { t: `什么也不说，先看看${he(M.wf)}过得怎么样`, fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }) }, play: [nar(`${he(M.wf)}过得不算坏。有人敬${he(M.wf)}，有人怕${he(M.wf)}。这里的人管${he(M.wf)}叫另一个名字。`)] }], `主线四：在${M.B.n}找到了${M.who}，对方没认出你`, M.B.n),
     (g, M, r) => S('相认', 'road', '昼', [G('n1', M.who, { name: M.who, f: M.wf, age: M.age })], [nar(`${M.who}来了。${he(M.wf)}自己找来的，站在路边，手里攥着那样东西。`), say('n1', M.f.d ? '那天夜里是你。我后来才想明白。你怎么不说话就走了？' : '我想了很多天。我不知道该恨你们，还是该谢你找来。')],
      [{ t: '留下住，从此是一家人', fx: { join: ['n1'], main: mv({ e: 0 }, `找回了${M.rel}${M.who}`), mood: 10, rep: 3 }, play: [nar(`${he(M.wf)}的东西很少，一只包袱就装完了。${he(M.wf)}把包袱放下的时候说：这屋里的味道，同小时候不一样。`)] }, { t: '给一笔钱，各过各的日子', cost: 80, fx: { coin: -80, main: mv({ e: 1 }, `找到了${M.rel}${M.who}，各过各的`), mood: 4 }, play: [say('n1', '逢年过节，我托人捎信。'), nar(`${he(M.wf)}走出很远，回头看了一眼。你们家的人，回头都只看一眼。`)] }, { t: '问这些年，一个人是怎么过来的', fx: { main: mv({ e: 2 }, `找到了${M.rel}${M.who}，听了一夜的话`), mood: 6, xp: 6 }, play: [nar(`${he(M.wf)}说到天亮。有些事${he(M.wf)}是笑着说的，那几件最重。`)] }], `主线终：${M.who}自己找来了`)],
    [(g, M, r, C) => S(M.B.n, C.at, '黄昏', [G('n1', '守坟的老人', { age: 71 })], [nar(`${M.B.n}最深的地方没有人，只有一座矮坟。碑是块没字的石头。`), say('n1', `你是${he(M.wf)}家里人？${he(M.wf)}等了你们很多年。后来不等了，说不等也是一种等法。`), nar('坟前摆着信物的另一半，磨得很亮，是常有人擦。')],
      [{ t: '问清楚人是怎么走的', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [say('n1', `病。不长，也不遭罪。${he(M.wf)}留下一个孩子，如今跟着我。`)] }, { t: '不问，在坟前坐到天黑', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), mood: -3 }, play: [nar('你把两半并排摆在石头上。风把它们吹得轻轻碰了一下。')] }], `主线四：在${M.B.n}只找到${M.who}的坟`, M.B.n),
     (g, M, r) => S('坟前', 'road', '黄昏', [G('n1', `${M.who}留下的孩子`, { age: 9, f: r() < .5 ? 1 : 0 })], [nar(`守坟的老人把那个孩子领来了。孩子的眉眼，像${M.who}小时候。`), say('n1', '我娘说，会有人来。说来的人身上有另外一半。'), nar('孩子伸手摸了摸你带着的那样东西，很轻，像怕它是烫的。')],
      [{ t: '把孩子带回去养', fx: { join: ['n1'], main: mv({ e: 0 }, `没找回${M.who}，带回了孩子`), mood: 6, rep: 2 }, play: [nar('孩子走得慢，一路回头。你没有催。')] }, { t: '留下钱，把坟修好，孩子仍跟着老人', cost: 60, fx: { coin: -60, main: mv({ e: 1 }, `给${M.who}修了坟`), mood: 2 }, play: [nar('碑上终于有了字。刻碑的人问你落款写什么，你想了很久。')] }], `主线终：${M.who}留下一个孩子`)],
    [(g, M, r, C) => S(M.B.n, C.at, '夜', [G('n1', M.who, { name: M.who, f: M.wf, age: M.age })], [nar(`${M.B.n}最里头有灯，有人在对账，算盘打得很快。`), nar(`是${he(M.wf)}。${he(M.wf)}认出了你，比你认出${he(M.wf)}还早。`), say('n1', `你来晚了${M.yrs}年。我如今是这里的东家。当年买我的那个人，是我亲手送走的。`)],
      [{ t: `问${he(M.wf)}恨不恨`, fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [say('n1', '恨过。后来忙，顾不上了。', '笑')] }, { t: '把信物放在账桌上', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }) }, play: [nar(`${he(M.wf)}看了它一眼，手里的算盘停了一下，又接着打。你走的时候，它还在桌上。`)] }], `主线四：${M.who}如今是${M.B.n}的东家，不肯回来`, M.B.n),
     (g, M, r) => S('来信', 'yard', '昼', [G('n1', '送信的伙计', { age: 22 })], [nar(`${M.who}托人送来一封信，和一只很沉的箱子。`), say('n1', '东家说，箱里是还家里当年那笔钱，连本带利。东家还说，那样东西留下了。从此两清，不必再找。'), nar('伙计说完，等着你的回话。')],
      [{ t: '把箱子原样退回，附一句：家里没有卖过你', fx: { main: mv({ e: 0 }, `找到了${M.who}，把那箱银子退了回去`), mood: 5, rep: 2 }, play: [nar(`过了一季，那伙计又来了。这回没有箱子，只有一句口信：过年，${he(M.wf)}回来吃一顿饭。`)] }, { t: '收下，从此不提', fx: { main: mv({ e: 1 }, `同${M.who}两清`), coin: 300, mood: -4 }, play: [nar('银子成色很足。你数了一遍，没有再数第二遍。')] }, { t: '亲自再去一趟，只为同桌吃一顿饭', fx: { main: mv({ e: 2 }, `同${M.who}吃了一顿饭`), skip: 6, mood: 7 }, play: [nar(`饭吃得很慢。${he(M.wf)}给你夹了一筷子菜，是你小时候不吃的那样。你吃了。`)] }], `主线终：${M.who}送来一箱银子，要两清`)],
  ],
  仇: [
    [(g, M, r, C) => S('当面', C.at, '夜', [G('n1', M.who, { name: M.who, age: 45 + M.yrs })], [nar(`${M.B.n}最里头。${M.who}坐着，面前一壶酒，两只杯子。他老了，比你这些年在心里杀的那个人老得多。`), say('n1', '账你看过了。那另一个名字，是你父亲的东家。那晚的事，是你父亲先卖了我们，我们才动的手。'), say('n1', '我不是替自己开脱。人是我杀的。我只是觉得，你该知道你恨的是什么。')],
      [{ t: '听他说完', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [nar('他说了一个时辰。有些话同账上对得起来，有些对不起来。')] }, { t: '不听，掀了桌子', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), hurt: { me: 4 } }, play: [nar('酒洒了一地。他没有动，暗处的人动了。你是打出来的。')] }], `主线四：仇人当面说，那晚是你父亲先出卖了他们`, M.B.n),
     (g, M, r) => S('了断', 'road', pk(['夜', '黄昏'], r), [G('n1', M.who, { name: M.who, age: 45 + M.yrs })], [nar(`${M.who}又来了一回。这一回是他来找你，一个人，没有带刀。`), say('n1', M.f.d ? '那天你没有听完。我今天来，是把命放在这里，听不听由你。' : '该说的我都说了。你要拿什么，今天拿吧。')],
      [{ t: '杀了他', om: '他不还手', fx: { main: mv({ e: 0 }, `手刃了仇人${M.who}`), rep: 4, mood: -4 }, play: [['act', 'me', 'slash'], ['act', 'n1', 'collapse'], nar('很快。比你这些年想的任何一回都快。'), nar('你站了很久，等着心里那块东西落地。它没有落。')] }, { t: '把那本账公之于众，让他活着', fx: { main: mv({ e: 1 }, `把${M.who}的旧案公之于众`), rep: 8, mood: 3 }, play: [nar('账抄了十份，贴在十个地方。他没有跑。有人朝他家门上泼了粪，他自己出来擦的。')] }, { t: '把账烧了，转身走', fx: { main: mv({ e: 2 }, `放下了与${M.who}的旧仇`), mood: 8, xp: 10 }, play: [nar('火不大。你父亲那些挤在一起的字，烧起来的时候一行一行地卷。'), say('n1', '我欠你的。'), nar('你没有回头。欠不欠的，你已经不想算了。')] }], `主线终：仇人自己送上门来`)],
    [(g, M, r, C) => S('当面', C.at, '夜', [G('n1', M.who, { name: M.who, age: 45 + M.yrs })], [nar(`${M.B.n}最里头。${M.who}坐着，像是等了你很久。`), say('n1', `那晚我在。可下令的不是我，我是替人认的。认了${M.yrs}年，认得自己都快信了。`), say('n1', `真正点头的那位，如今在${M.A.n}那边修桥铺路，人人叫他善人。账上那另一个名字，就是他。`)],
      [{ t: '信他', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [nar('他把那位善人的名字写在桌上，用酒写的。酒干了，字就没有了。')] }, { t: '不信，先拿他抵数', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), hurt: { me: 4 } }, play: [nar('他没有还手，暗处的人还了。你是打出来的。他在后头喊：你打错人了，你自己知道。')] }], `主线四：${M.who}说自己是替人顶的罪，真凶是一位善人`, M.B.n),
     (g, M, r) => S('善人', 'yard', '昼', [G('n1', '那位善人', { age: 66 })], [nar('那位善人自己来了，带着一份厚礼，一个随从也没有带。'), say('n1', '当年的事，我认。你要钱，要地，还是要我这条老命？我只求一件：别让我孙子知道。'), nar('他修的桥，你来去走过很多回。')],
      [{ t: '杀了他', om: '他不躲', fx: { main: mv({ e: 0 }, '手刃了当年真正的主使'), rep: -3, mood: -3 }, play: [['act', 'me', 'slash'], ['act', 'n1', 'collapse'], nar('桥头的碑上还刻着他的名字。后来有人把它凿了，也有人又把它描上。')] }, { t: '要他把修过的桥，都改刻成你家的姓', fx: { main: mv({ e: 1 }, '让仇家修的桥都改了自家的姓'), rep: 8, mood: 4 }, play: [nar('他照办了。过桥的人不知道这个姓是谁家的，只知道桥好走。')] }, { t: `把他同${M.who}一并送官`, fx: { main: mv({ e: 2 }, '把当年的主使和顶罪的一并送了官'), rep: 5, mood: 2 }, play: [nar(`案子审了一年。${M.who}在堂上头一回把腰挺直了。`)] }], '主线终：真正的主使自己上门')],
    [(g, M, r, C) => S('床前', C.at, '夜', [G('n1', '伺候他的孩子', { age: 10 })], [nar(`${M.B.n}最里头只有一张床。${M.who}瘫在上头，只有眼睛还能动。`), say('n1', '爷爷不会说话了。你是来讨债的吗？来讨债的人很多，他一个都不认得了。'), nar('你在心里杀了他这么多年。眼前这个人，连翻身都要人帮。')],
      [{ t: '在床前站着，站到他认出你', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }) }, play: [nar('你站了一夜。天快亮的时候，他的眼睛在你脸上停住了，然后流下泪来。你不知道那是认出来了，还是只是眼睛干。')] }, { t: '转身就走', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), mood: -2 }, play: [nar('那孩子追出来，问你要不要喝口水再走。')] }], `主线四：仇人${M.who}已经瘫了，认不得人`, M.B.n),
     (g, M, r) => S('讨不到的债', 'road', '黄昏', [G('n1', `${M.who}的孙子`, { age: 11 })], [nar('那个孩子找来了，孝还没有除。'), say('n1', '爷爷走之前忽然清楚了一会儿。他叫了一个名字，说了三个字：对不住。我想那个名字，是你家的人。'), nar('他把那三个字学得很像，连那口痰音都学出来了。')],
      [{ t: '把这孩子留下', fx: { join: ['n1'], main: mv({ e: 0 }, `收养了仇人${M.who}的孙子`), mood: 6, rep: 3 }, play: [nar('你教他认字，头一个教的是你家的姓。他写得很认真。')] }, { t: '给他一笔钱，叫他走得远远的', cost: 60, fx: { coin: -60, main: mv({ e: 1 }, `放过了仇人${M.who}的后人`), mood: 2 }, play: [nar('他磕了一个头，磕得很响。你没有受，侧了侧身。')] }, { t: '去旧宅，把那本账烧了', fx: { main: mv({ e: 2 }, `仇人${M.who}死了，把账烧了`), mood: 8, xp: 8 }, play: [nar('火不大。你父亲那些挤在一起的字，烧起来的时候一行一行地卷。')] }], `主线终：${M.who}死前说了对不住`)],
  ],
  图: [
    [(g, M, r, C) => S('门', C.at, '夜', [], [nar(`${M.B.n}最里头，一扇石门。你站到它面前，它自己开了。`), nar('里头只有一张石台，台上一卷东西，旁边刻着前人的话：取走的人，要留下一句话给后来的人。'), nar('你一个人站在台前。一路上想过很多回这一刻，没有一回是这么安静的。')],
      [{ t: '取了东西，认真留一句话', fx: { run: { add: C.gain(1.2), out: 1 }, main: mv({ d: 0 }), mood: 3 }, play: [nar('你想了很久，刻了七个字。刻完觉得太少，又不知道还能添什么。')] }, { t: '取了就走，什么也不留', fx: { run: { add: C.gain(1.4), out: 1 }, main: mv({ d: 1 }) }, play: [nar('门在你身后合上。你听见里头有什么东西，轻轻叹了口气。')] }], `主线四：${M.B.n}的石门开了`, M.B.n),
     (g, M, r) => { const cult = g.chars.me.p && g.chars.me.p.root > 0; return S('传承', 'yard', '夜', [], [nar('那卷东西你看了七天。看懂的不到三成，那三成已经够用一辈子。'), nar('卷末有一行字，墨色比前头新：我也只看懂了三成。'), nar('给你图的那个人，你后来再没有遇见过。')],
      [{ t: '自己练下去', fx: { main: mv({ e: 0 }, '得了前人的传承，自己练成'), xp: cult ? 60 : 12, treasure: { kind: '随', grade: 2, d: `${M.B.n}石台上的东西` }, mood: 5 }, play: [['act', 'me', 'meditate'], nar('练到第三年，你看懂了第四成。')] }, { t: '抄一份，刻在山壁上，谁路过谁看', fx: { main: mv({ e: 1 }, '把前人的传承刻在了山壁上'), rep: 12, xp: cult ? 20 : 6, mood: 6 }, play: [nar('刻了一个冬天。头一个停下来看的是个放羊的孩子，他不识字，说这些道道画得真齐。')] }, { t: '照原样封回去，把图烧了', fx: { main: mv({ e: 2 }, '把传承封了回去'), mood: 3, xp: 8 }, play: [nar('你走了第二趟。门又为你开了一回，像是知道你来做什么。')] }], '主线终：传承到手，怎么处置'); }],
    [(g, M, r, C) => S('空室', C.at, '夜', [], [nar(`${M.B.n}最里头，石门自己开了。里头一张石台，台上什么也没有。`), nar('四壁刻满了字，是历代走到这里的人留的。有人刻的是骂，有人刻的是笑，最多的一句是：我也没有找到。'), nar('最早的那一行，刻得最深：本无一物。尔一路所得，即是。')],
      [{ t: '也刻上一行', fx: { run: { add: C.gain(1.2), out: 1 }, main: mv({ d: 0 }), xp: 10 }, play: [nar('你想了很久，刻了七个字。刻完觉得太少，又不知道还能添什么。')] }, { t: '把四壁的字全抄下来', fx: { run: { add: C.gain(1.2), out: 1 }, main: mv({ d: 1 }), xp: 6, lore: `${M.B.n}的石室里什么都没有，只有前人刻的字` }, play: [nar('抄了三天。抄到后来你发现，这些人前后隔着几百年，骂的话差不多。')] }], `主线四：${M.B.n}的石室是空的`, M.B.n),
     (g, M, r) => S('本无一物', 'yard', '夜', [], [nar('那句话你想了很久。一路上得的东西，你一样一样数过：几处险地，几个人，一身伤。'), nar('那张图还在你手里。合起来的两片，已经磨得发软。')],
      [{ t: '把图传下去，不说破', fx: { main: mv({ e: 0 }, '把那张图原样传了下去'), rep: 4, xp: 20, mood: 4 }, play: [nar('你把它交给了一个腿脚好的年轻人，说：替我去看一眼，那里头到底有没有东西。'), nar('说完你才发觉，这句话你听过。')] }, { t: '把图烧了，免得后来的人白走', fx: { main: mv({ e: 1 }, '把那张图烧了'), xp: 12, mood: 2 }, play: [nar('烧到一半你有点后悔。白走的那一趟，如今想来并不白。')] }, { t: '回去守在门口，等下一个来的人', fx: { main: mv({ e: 2 }, `在${M.B.n}守了一年门`), skip: 32, xp: 30, rep: 6 }, play: [nar('等了一年，来了一个。你什么也没有说，只给他让了路。他出来的时候，在门口坐了很久，同你当年一样。')] }], '主线终：图指的地方是空的，这张图怎么办')],
    [(g, M, r, C) => S('门后的人', C.at, '夜', [G('n1', '被锁着的人', { age: 90 })], [nar(`${M.B.n}最里头，石门后头不是东西，是一个人。铁链从他的琵琶骨穿过去，钉在壁上。他的眼睛是亮的。`), say('n1', '图是我画的。每隔几十年，总有一个肯为半张纸走这么远的人。来，孩子，替我一替。', '笑'), nar('他脚边有几副骨头，摆得很整齐。')],
      [{ t: '同他斗', om: '他被锁着，可锁得不短', fx: { run: { add: C.gain(1.4), out: 1 }, main: mv({ d: 0 }), hurt: { me: 6 } }, play: [nar('铁链比你想的长三尺。那三尺，差一点要了你的命。你退到门外，他没有追，只是看着你笑。')] }, { t: '站在链子够不着的地方，问是谁锁的他', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), xp: 8 }, play: [say('n1', '我徒弟。我教他的头一件事，就是别信我。他学得最好。')] }], `主线四：${M.B.n}的门后锁着一个画图引人来的人`, M.B.n),
     (g, M, r) => S('锁', 'yard', '夜', [], [nar('你出来了，他没有。可他知道你的名字了。'), nar('夜里你总梦见那双眼睛。醒来的时候，手里攥着那张图，攥得很紧。')],
      [{ t: '回去，把那扇门从外头封死', fx: { main: mv({ e: 0 }, `把${M.B.n}的石门封死了`), rep: 6, mood: -2, xp: 10 }, play: [nar('封门用了十天。最后一块石头放上去的时候，里头的人说：你会回来的。你们都会。')] }, { t: '回去，把他放了', om: '他说过会谢你，会死', fx: r() < .7 ? { main: mv({ e: 1 }, `放走了${M.B.n}门后的人`), treasure: { kind: '随', grade: 3, d: '门后那人给的' }, xp: 30, mood: -4 } : { main: mv({ e: 1 }, `死在${M.B.n}门后那人手里`), end: `死在${M.B.n}` }, play: [nar('链子断的那一刻，他站直了。他比你高一个头。'), nar('他把一样东西放在你手里，说：我说话算话。然后他看了看你的脖子，看了很久。')] }, { t: '把图改几笔，送给一个你信不过的人', fx: { main: mv({ e: 2 }, '把那张图改了送人'), rep: -4, mood: -3, coin: 120 }, play: [nar('那个人千恩万谢。你收了他的谢礼，回去洗了三遍手。')] }], '主线终：门后那个人，知道你的名字了')],
  ],
  债: [
    [(g, M, r, C) => S('那一家', C.at, '夜', [G('n1', '扣人的东家', { age: 49 }), G('n2', '那家的女儿', { age: 15, f: 1 })], [nar(`${M.B.n}最里头，一家三口挤在一间漏风的棚子里。最小的那个在咳。`), say('n1', '替人还债的？少见。连本带利，一文不能少。少一文，人你带不走。'), nar('那家的女儿一直看着你，眼睛里没有指望，只是看着。')],
      [{ t: '照数给他', fx: { run: { add: C.gain(.4), out: 1 }, main: mv({ d: 0 }), coin: -Math.round(M.need.v * .5) }, play: [nar('他数了两遍，把借据撕了。撕得很慢，像舍不得。')] }, { t: '同他讲理，讲不通就硬带人走', om: '他的人不少', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), hurt: { me: 5 }, rep: 3 }, play: [nar('理没有讲通。人是带出来了，你背上挨的那一下，阴天会疼很多年。')] }], `主线四：在${M.B.n}见到被扣的那一家`, M.B.n),
     (g, M, r) => S('还清', 'road', '昼', [G('n1', '那家的女儿', { age: 15, f: 1 }), G('n2', '那家的母亲', { age: 44, f: 1 })], [nar('那一家人安顿下来了。母女两个走了很远的路来找你。'), say('n2', `恩人，我们不知道拿什么谢。${M.who}当年没救上来的，是孩子她爹。${he(M.wf)}后来年年托人送钱，我们一直不知道是谁。`), say('n1', '我想学点本事。往后轮到我去救别人。')],
      [{ t: '把那女孩留在身边教', fx: { join: ['n1'], main: mv({ e: 0 }, `替恩人${M.who}还了愿，收下那家的女儿`), mood: 8, rep: 4 }, play: [nar('她学得很慢，也很牢。')] }, { t: '留一笔钱，让她们回去好好过', cost: 100, fx: { coin: -100, main: mv({ e: 1 }, `替恩人${M.who}还了愿`), mood: 6, rep: 3 }, play: [nar('母女俩走的时候，把你给的钱分成两包，一人身上揣一包。')] }, { t: '带她们去恩人的空屋，把这件事从头说一遍', fx: { main: mv({ e: 2 }, `带那一家人去了${M.who}的空屋`), mood: 9, xp: 6 }, play: [nar('你说得很慢。说到自己被救的那一段，那女孩问：你那时候怕不怕？你想了想，说不记得了，只记得那个人的背很烫。')] }], '主线终：那一家人找来了')],
    [(g, M, r, C) => S('收账的人', C.at, '夜', [G('n1', M.who, { name: M.who, f: M.wf, age: 40 + M.yrs })], [nar(`${M.B.n}最里头，坐在上首收账的那个人，就是${M.who}。${he(M.wf)}手底下扣着十几户还不起钱的人。`), say('n1', '我救过你？那年我救过很多人。后来没有一个人来还，我就自己出来收了。'), nar(`${he(M.wf)}看你的眼神，同看桌上那些借据没有两样。`)],
      [{ t: '把备好的谢礼放下', fx: { run: { add: C.gain(.6), out: 1 }, main: mv({ d: 0 }) }, play: [say('n1', '就这些？一条命，就值这些？', '笑')] }, { t: '问那十几户人欠了多少', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }) }, play: [nar(`${he(M.wf)}报了个数。那个数，同你这条命比，你一时算不清哪个大。`)] }], `主线四：恩人${M.who}如今放印子钱、扣着人`, M.B.n),
     (g, M, r) => S('还法', 'road', '昼', [G('n1', `${M.who}手下的人`, { age: 35 })], [nar(`${M.who}派人来了。`), say('n1', '东家说，你要还恩，就来替东家收一季的账。收齐了，两清。'), nar('来人把一沓借据放在你面前，最上头那张，按着一个孩子的手印。')],
      [{ t: '去收一季，把收来的账都私下免了', fx: { main: mv({ e: 0 }, `替${M.who}收账，把账都免了`), skip: 8, rep: 6, mood: 3 }, play: [nar(`你收了一季，一文没有交回去。${M.who}知道之后没有发作，只说：你同我当年一样傻。`)] }, { t: '拿钱替那十几户赎身，告诉东家两清', cost: Math.round(M.need.v * .5 + 80), fx: { coin: -Math.round(M.need.v * .5 + 80), main: mv({ e: 1 }, `替${M.who}扣着的十几户人赎了身`), rep: 8, mood: 6 }, play: [nar(`${M.who}把钱收了，一张一张把借据还给你。还到最后一张，${he(M.wf)}的手停了一下。`)] }, { t: '回话：命我认，账我不替你收', fx: { main: mv({ e: 2 }, `认了${M.who}的恩，没替他收账`), mood: 1 }, play: [nar('来人把借据收走了。那张按着孩子手印的，你看着它被折起来。')] }], `主线终：${M.who}要你替他收账来还恩`)],
    [(g, M, r, C) => S('看门的人', C.at, '黄昏', [G('n1', M.who, { name: M.who, f: M.wf, age: 50 + M.yrs })], [nar(`${M.who}在${M.B.n}最里头替人看门。${he(M.wf)}老了，耳朵背，一句话要说三遍。`), say('n1', '我救过人？不记得了。那年救的人多，救到后来胳膊抬不起来。你是哪一个？'), nar('你报了名字。那个名字在对方脸上，没有激起任何东西。')],
      [{ t: '把当年的事，一点一点讲给对方听', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 0 }), mood: 2 }, play: [nar(`你讲了很久。${he(M.wf)}听得很认真，像在听别人的事。听完说：那个人做得对。`)] }, { t: '不讲了，替对方把今天的活干了', fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: 1 }), mood: 3 }, play: [nar(`你扫了院子，挑了水。${he(M.wf)}在门槛上坐着看，说：你这后生，手脚比我年轻时候还勤。`)] }], `主线四：恩人${M.who}不记得救过你`, M.B.n),
     (g, M, r) => S('记得', 'road', '黄昏', [G('n1', M.who, { name: M.who, f: M.wf, age: 51 + M.yrs })], [nar(`你后来常去看${he(M.wf)}。有一天${he(M.wf)}忽然抬起头。`), say('n1', '那个哭都不敢出声的，是不是你？'), nar(`你点了头。${he(M.wf)}笑了，说：长这么大了。然后又不记得了。`)],
      [{ t: '接来养老', fx: { join: ['n1'], main: mv({ e: 0 }, `把恩人${M.who}接来养老`), mood: 9, rep: 4 }, play: [nar(`${he(M.wf)}每天问你一遍：你是哪一个？你每天答一遍。`)] }, { t: '每季去看一回', fx: { main: mv({ e: 1 }, `年年去看恩人${M.who}`), mood: 5, rep: 2 }, play: [nar(`有的时候${he(M.wf)}认得你，有的时候不认得。不认得的时候，也留你吃饭。`)] }, { t: '立一块碑，刻上对方救过的人数', cost: 60, fx: { coin: -60, main: mv({ e: 2 }, `给恩人${M.who}立了碑`), rep: 5, mood: 4 }, play: [nar('数目是你一家一家问来的。问到第十七个，有人说：还有我。碑上的数，后来改过三回。')] }], `主线终：${M.who}想起你来了`)],
  ],
};
// —— 常驻人物：每一世三个有名有姓的人，各有所图，主线和日常的戏都从他们里头取角色 ——
const CASTJ = { guide: ['游方的散修', '牙行的中人', '当铺的老掌柜', '采药的老道', '跑单帮的'], rival: ['同辈的散修', '镖局的少东', '世家的旁支子弟', '邻镇的药商'], friend: ['货郎', '樵夫', '走方郎中', '摆渡的'] };
const CASTW = { guide: ['想借你的手，取一样他自己不敢碰的东西', '在替一个不露面的人物色人选', '欠着一笔拿命才还得清的债', '想找个能替他送终的后辈'], rival: ['同你盯着同一样东西', '认定你抢了本该是他的机缘', '要在家里人面前压过所有同辈', '怕你有一天比他走得远'], friend: ['想攒够钱赎一个人', '只想平平安安活到老', '想跟着一个靠得住的人', '在躲一个人'] };
export const CASTN = { guide: '引路人', rival: '对头', friend: '同伴' };
export function ensureCast(g, r = Math.random) { if (g.cast && g.cast.owner === (g.meName || '')) { g.pal = g.cast.guide; return g.cast; } const me = g.chars.me, mk = (role, f, age) => ({ role, n: newName(f), f, job: pk(CASTJ[role], r), want: pk(CASTW[role], r), age0: age, d0: g.day, met: 0, how: '', n0: 0, log: [] });
  g.cast = { owner: g.meName || '', guide: mk('guide', 0, me.age + 10 + (r() * 12 | 0)), rival: mk('rival', r() < .3 ? 1 : 0, Math.max(16, me.age - 3 + (r() * 7 | 0))), friend: mk('friend', r() < .4 ? 1 : 0, Math.max(15, me.age - 5 + (r() * 11 | 0))) }; g.pal = g.cast.guide; return g.cast; }
export const castAge = (g, c) => Math.min(95, Math.round(c.age0 + (g.day - c.d0) / 32));
export const castKeys = ['guide', 'rival', 'friend'];
const castBio = (c) => c.met ? `旧识，见过${c.met}回${c.log.length ? '；' + c.log.slice(-1)[0] : ''}` : '头一回见';
const GM = (g, id, key) => { const c = g.cast[key]; return G(id, c.job, { name: c.n, f: c.f, age: castAge(g, c), cm: key, bio: castBio(c) }); };
const castLine = (g, key) => { const c = g.cast[key]; return `${CASTN[key]}　${c.n}，${c.f ? '女' : '男'}，${castAge(g, c)}岁，${c.job}。图的是：${c.want}。${c.met ? `同你见过${c.met}回。${c.log.slice(-2).join('；')}` : '还没同你照过面。'}`; };
// 日常的戏里来的那个生人，有时换成常驻的人
const CASTRE = { guide: /修士|散修|老道|掌柜|中人|先生|道人|过路|客|老/, rival: /散修|弟子|少年|公子|同行|修士|后生|过路|客/, friend: /货郎|樵|猎|郎中|脚夫|艄|渡|汉子|村|挑|小贩|伙计|农|工|过路/ };
export function castIn(g, sc, r = Math.random) { if (!sc || !g.cast || g.cast.owner !== (g.meName || '') || /^(arc|open|years|muse)/.test(sc.seed || '') || sc.ai || r() > .8) return sc; const T = (sc.cast || []).filter((k) => k && /^n\d/.test(k.id || '')); if (T.length !== 1 || T[0].name || /"join"|"kill"|"end"|"tie"/.test(JSON.stringify(sc.ch)) || /认出|不认得|头一回|生面孔|陌生/.test(JSON.stringify(sc.play))) return sc;
  const k = T[0]; if (/里正|贼|匪|执事|官|差|掌门|长老|宗主|管事|头子|东家|爹|娘|父|母|妻|夫|儿|孩|尸|鬼|妖|兽|僧|尼|童|姑|妇|婆|仙|使|将|兵|王|主/.test(k.job || '')) return sc; const fit = (x) => Math.abs(castAge(g, g.cast[x]) - (k.age || castAge(g, g.cast[x]))) < 22 && (k.f == null || !!k.f === !!g.cast[x].f); let keys = castKeys.filter((x) => CASTRE[x].test(k.job || '') && fit(x)); if (!keys.length) keys = castKeys.filter(fit); if (!keys.length) return sc; const key = pk(keys, r), c = g.cast[key];
  sc.play = c.met ? [nar(`又碰上了${c.n}。`), ...sc.play] : [...sc.play, nar(`${c.f ? '她' : '他'}报了个名字：${c.n}。`)]; Object.assign(k, { name: c.n, f: c.f, age: castAge(g, c), job: c.job, cm: key, bio: castBio(c) }); c.met++; if (sc.t) c.log = [...c.log, `〔${sc.t}〕里碰过面`].slice(-4); return sc; }
// —— 大纲：接了 AI 时，一桩主线起头先让它把来龙去脉编好。这里只管题签、格式与校验；账本上的后果仍由程序定 ——
const TH = { 山: '深山', 墓: '古墓', 矿: '废矿', 府: '前人遗府', 境: '秘境' }, ROLE = { 寻: (M) => `你走散的${M.rel}`, 仇: () => '你的仇人', 图: () => '同这张图有牵连的一个人（可用可不用）', 债: () => '救过你命的恩人' };
export const OL_SYS = `你是一部凡人流修仙长篇的编剧。给你一桩拖了很多年的旧事的骨架，你把它编成五章的大纲。要一环套一环：前头埋的东西后头用上；每个人有自己的算盘，没有人只是来传话的；第四章翻出来的真相，要同第一章里人人以为的不一样。只输出一个 json 对象，不要解释。
【骨架，不许改】一、有人带来消息，指向甲地。二、你在甲地最深处找到一样东西，它指向乙地，同时留下一处对不上的疑点。三、几年后，故人上门指路去乙地；他的话里有一句是假的，或者他另有所图。四、乙地最深处，真相翻出来，并且用上第一章埋的那样小东西。五、事主或其后人找上门，了断。
人名、地名只许用给你的，一个字不改；别的人只用营生称呼，营生自己想，每桩不同。主角只称“你”，不给主角起名字，也不把给你的名字安到别人身上。没有给你的亲人就没有亲人。第一章发生在主角住处附近的集上、路上或店里，不在甲地。戏里不写具体的钱数和年数。不提朝代。不写飞升、系统、穿越。
【要有的】truth：真相，一句话；每个人只有一个名字，不用假名、替身、同名的人。want：有名字的人各图什么。seed：伏笔，第一章里出现的一样具体的小东西或一句话，第四章回扣它。每章末的选项是你当场做的一件事，两难，各有代价，不要一好一坏。
【要看得懂】每一章里要有一句明白话，直说这一章出了什么事：谁骗了谁、谁死了、东西在谁手里。不打哑谜，不拿意象顶替事情。
【文字】白话，短句，句子完整。旁白只写看得见、听得见、摸得着的，不写心情，不下判断，不点题。对白每句不超过 26 字。不用“仿佛、不禁、岁月、命运、淡淡、默默、时光”。每章最后一条落在一个画面上。
【格式】{"truth":"","want":{"事主":"","故人":""},"seed":"","c1":{"t":"二到四个字的题","p":{"job":"营生","age":40,"f":0,"name":""},"what":"一句大白话，说清这一章出了什么事，不超过30字","lines":["旁白句","：p 说的话"],"ch":[{"t":"选项，不超过14字","after":"选了之后当场看得见的结果，不超过40字"}]},"c2":{},"c3":{},"c4":{},"c5":{},"next":{"k":"寻|仇|图|债","pre":"这桩了结后留下的一个线头，一句话，不超过40字"}}
p 是这一章在场的那一个人，没有就写 null；f 是 1 为女；name 只能是给你的名字，或者空。lines 是一串字符串：p 说的话以全角冒号“：”开头，别的都是旁白；以冒号开头的只能是 p 本人说的话，别人开口就写进旁白（某某说：……）；每章 4 到 5 条，每条不超过 40 字；每章第一条是旁白，交代在哪里、谁在场。五章的每个选项都要写 after。
c1、c2、c4 各两个选项。第三章的 p 必须是引路人。对头要在第二章或第四章露一次面：抢先一步、拦路、或者开价。同伴可以在某一章帮一把，或者拖累一把。他们各自图的东西，决定他们怎么做。c3 三个选项，次序固定：给钱买他的话／用强逼他说／不靠他、自己去。c5 三个选项，是三种了断，每个另加 "kind" 和 "end"：kind 取 留（p 从此住到你身边）、赔（你掏出一笔钱给人）、收（你收下对方给的钱）、杀（你动手取了人命）、放（放下，不追究）、物（你留下一样东西）、走（你为此出一趟远门）之一，必须同选项的字面是一回事；end 是记进年谱的一句，不超过 18 字。
next.k：寻=找一个人，仇=一桩旧仇，图=半张图或一件来历不明的东西，债=欠人的恩。事情要简单清楚：读完五章的人，能用两句话把它讲出来；有戏份的人不超过四个。json 写成紧凑的一行，全文不超过 1100 字。`;
export function outlineReq(g, M, r = Math.random) { const me = g.chars.me, P = ensureCast(g, r).guide, Pv = g.mainPrev && g.mainPrev.owner === (g.meName || '') ? g.mainPrev : null, seen = (g.book && g.book.mlTruth) || [];
  return [`【主角】${me.f ? '女' : '男'}，${me.age}岁，${g.title || ''}。${me.realm ? '修行中人。' : '还是凡人。'}戏里只称“你”。`,
    `【这一桩】〔${NAMES[M.k]}〕。${MEM[M.k](M)}`,
    `【事主】${M.who}，${M.wf ? '女' : '男'}，${ROLE[M.k](M)}。`,
    `【甲地】${M.A.n}（${TH[M.A.k]}）　【乙地】${M.B.n}（${TH[M.B.k]}，更险）`,
    `【第二、三章之间】你得先攒够${M.need.n}，才去得了乙地。`,
    `【常驻人物，这一世反复出现】\n${castKeys.map((x) => castLine(g, x)).join('\n')}${P.n0 ? `\n上回你对引路人${P.how === 'pay' ? '给钱痛快' : P.how === 'force' ? '用了强' : '没用他'}，他记得。` : ''}`,
    `【彩头】乙地最深处，除了真相，还有${M.prize.d}——正是你眼下最缺的。所以冲着它来的不止你一个。第四章里你拿到了它，但拿到的方式要留下后患。`,
    Pv ? `【上一桩】〔${NAMES[Pv.k]}〕${Pv.truth ? `真相：${Pv.truth}。` : ''}了结：${Pv.end || ''}。${M.pre ? `留下的线头：${M.pre}——这一桩就从这个线头起。` : ''}上一桩的事主${Pv.who}如果还活着，可以再出现一次。` : '',
    seen.length ? `【别再用这些真相】${seen.join('／')}` : ''].filter(Boolean).join('\n'); }
const clean = (g, M, t) => { t = t.replace(/甲地/g, M.A.n).replace(/乙地/g, M.B.n); if (g.meName && g.meName.length > 1) t = t.split(g.meName).join(''); return t; };
const KFIT = { 留: /留|带|养|跟|住/, 赔: /钱|银|赔|赎|买|付/, 收: /收|拿|要/, 杀: /杀|命|动手|刀|剑/ };
const KIND5 = ['留', '赔', '收', '杀', '放', '物', '走'], NCH = [2, 2, 3, 2, 3];
const KINDB = ['赔', '收', '放', '走', '名', '伤'];
function chOf(c, i, M, P, n, g0 = {}) { const str = (x, k) => typeof x === 'string' && x.trim().length > 0 && x.length <= k; if (!c || !Array.isArray(c.lines) || !Array.isArray(c.ch) || c.ch.length < (n || NCH[i])) return '缺章' + (i + 1);
    const lines = c.lines.map((l) => Array.isArray(l) ? (l[0] ? '：' : '') + l[1] : l).filter((l) => str(l, 80)).map((l) => /^[:：]/.test(l.trim()) ? [1, l.trim().replace(/^[:：]\s*/, '').replace(/^[“"「]|[”"」]$/g, '')] : [0, l.trim()]).filter((l) => l[1]).slice(0, 6); if (lines.length < 3) return '太短' + (i + 1);
    let p = c.p && typeof c.p === 'object' ? { job: str(c.p.job, 12) ? c.p.job : '来人', age: Math.max(7, Math.min(95, Number(c.p.age) || 40)), f: c.p.f ? 1 : 0, name: [M.who, ...(g0.cast ? castKeys.map((x) => g0.cast[x].n) : [])].includes(c.p.name) ? c.p.name : '' } : null; if (p && p.name === M.who) p.f = M.wf; if (p && g0.cast) { const key = castKeys.find((x) => g0.cast[x].n === p.name); if (key) Object.assign(p, { cm: key, job: g0.cast[key].job, f: g0.cast[key].f }); } if (i === 2) p = null;
    const ch = c.ch.slice(0, n || NCH[i]).map((h) => ({ t: str(h && h.t, 22) ? h.t.trim() : '', after: str(h && h.after, 70) ? h.after.trim() : '', kind: (n ? KINDB : KIND5).includes(h && h.kind) && (!KFIT[h.kind] || KFIT[h.kind].test(String(h.t) + String(h.after || ''))) ? h.kind : '放', end: str(h && h.end, 30) ? h.end.trim() : '' })); if (ch.some((h) => !h.t)) return '选项' + (i + 1);
    return { t: str(c.t, 8) ? c.t.trim() : NAMES[M.k], what: str(c.what, 50) ? c.what.trim() : '', p, lines, ch }; }
export function outlineApply(g, M, t, parse) { if (typeof t === 'string') t = clean(g, M, t); const j = typeof t === 'string' ? parse(t) : t, no = (w) => { M.olWhy = w; return false; }; if (!j || typeof j !== 'object') return no('格式'); const P = g.pal, str = (x, n) => typeof x === 'string' && x.trim().length > 0 && x.length <= n, C = [];
  for (let i = 0; i < 5; i++) { const c = chOf(j['c' + (i + 1)], i, M, P, 0, g); if (typeof c === 'string') return no(c); C.push(c); }
  const all = JSON.stringify(C); if (!all.includes(M.A.n) || !all.includes(M.B.n)) return no('地名'); if (/undefined|唐朝|宋朝|明朝|清朝|大明|大宋|系统|穿越/.test(all)) return no('禁词');
  M.ol = { truth: str(j.truth, 90) ? j.truth : '', seed: str(j.seed, 60) ? j.seed : '', c: C, next: j.next && KS.includes(j.next.k) && str(j.next.pre, 70) ? { k: j.next.k, pre: j.next.pre.trim() } : null };
  if (g.book && M.ol.truth) g.book.mlTruth = [...(g.book.mlTruth || []), M.ol.truth.slice(0, 40)].slice(-5); return true; }
export async function outline(g, ask, parse, r = Math.random) { const M = g.main; if (!M || M.st !== 0 || M.ol) return false; M.olTry = 1; const t = await ask(OL_SYS, outlineReq(g, M, r), { max: 2600, temp: 1.05 }); if (g.main !== M || M.st !== 0 || M.olLate) return false; return outlineApply(g, M, t, parse); }
// —— 大决断：隔一阵让 AI 通盘看一遍，判断这个故事眼下缺什么，改写还没演的几章，等本钱的那几年里再插一场戏 ——
export const STEER_SYS = `你是这部凡人流修仙长篇的总编。隔一阵你把全局看一遍，做一次大决断：这个故事眼下缺什么——太顺？太散？出过场的人没有回来？主角做过的选择没有后果？真相一眼就猜到？然后决定接下来怎么走才有意思，并据此重写还没演的几章。只输出一个 json 对象。
【规矩】已经演过的事不许改；真相可以再翻一层，但不能同演过的矛盾。主角做过的每个选择都要有后果：他上回怎么待人，人这回就怎么待他。出过场的人要回来，带着自己的算盘。第一章埋的伏笔，在第四章用上。人名、地名只许用出现过的，别的人只用营生称呼。主角只称“你”，不给主角起名字。戏里不写具体的钱数；年数照给你的写，不另编。不提朝代。
【要看得懂】每一章里要有一句明白话，直说这一章出了什么事：谁骗了谁、谁死了、东西在谁手里。不打哑谜，不拿意象顶替事情。
【文字】白话，短句，句子完整。旁白只写看得见、听得见、摸得着的，不写心情，不点题。对白每句不超过 26 字。每章最后一条落在一个画面上。
【格式】{"why":"一句话：眼下缺什么，所以你决定怎么走","c3":{},"c4":{},"c5":{},"beat":{},"next":{"k":"寻|仇|图|债","pre":"这桩了结后留下的线头，一句话"}}
只写要你重写的那几章。每章：{"t":"二到四个字","what":"一句大白话，说清这一章出了什么事，不超过30字","p":{"job":"营生","age":40,"f":0,"name":""},"lines":["旁白句","：p 说的话"],"ch":[{"t":"选项，不超过14字","after":"当场看得见的结果，不超过40字"}]}。p 是这一章在场的那一个人，没有写 null；lines 每章 4 到 5 条，每条不超过 40 字，第一条是旁白；p 说的话以全角冒号开头，只能是 p 本人说的，别人开口写进旁白。
c3 的 p 是故人，三个选项，次序固定：给钱买他的话／用强逼他说／不靠他、自己去。c4 两个选项，发生在乙地最深处。c5 三个了断，各加 "kind"（留=p 从此住到你身边、赔=你掏钱给人、收=你收下钱、杀=你取了人命、放=不追究、物=你留下一样东西、走=你出一趟远门，必须同选项字面是一回事）和 "end"（记进年谱的一句，不超过 18 字）。
beat 是一场插曲，只在要你写的时候写：两个选项，各加 "kind"，取 赔（你掏钱）、收（你收下钱）、放（不理会）、走（出一趟门）、名（落个名声）、伤（挨一下）之一。json 写成紧凑的一行，全文不超过 900 字。`;
export const steerDue = (g) => { const M = g.main; return !!(M && M.ol && !M.done && !M.beat && ((M.st === 2 && (M.nSteer || 0) < 3 && g.day - (M.sDay || M.day) >= (M.nSteer ? 96 : 12)) || (M.st === 4 && !M.s4))); };
export function steerReq(g, M) { const me = g.chars.me, P = g.pal, O = M.ol, flat = (c) => c.lines.map((l) => (l[0] ? '“' + l[1] + '”' : l[1])).join(''), here = Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me').slice(0, 5).map((c) => `${c.name}（${c.job || ''}）`).join('、');
  const done = O.c.slice(0, M.st).map((c, i) => `${CN[i]}〔${c.t}〕${flat(c)}${(M.picks || [])[i] ? `　你选了：「${M.picks[i]}」` : ''}`), todo = O.c.slice(M.st).map((c, i) => `${CN[M.st + i]}〔${c.t}〕${flat(c)}`), extra = (M.picks || []).slice(5);
  return [`【这一桩】〔${NAMES[M.k]}〕事主${M.who}（${M.wf ? '女' : '男'}）。甲地${M.A.n}，乙地${M.B.n}。`, `【原定的真相】${O.truth}　【伏笔】${O.seed}`,
    `【已经演过的】\n${done.join('\n')}${extra.length ? '\n' + extra.join('；') : ''}`, `【还没演的，原来的打算】\n${todo.join('\n')}`,
    `【常驻人物】\n${castKeys.map((x) => castLine(g, x)).join('\n')}\n${P.how === 'pay' ? '你上回对引路人给钱痛快。' : P.how === 'force' ? '你上回对引路人用了强。' : P.how === 'none' ? '你上回没用引路人。' : ''}${M.st < 4 && M.prize ? `乙地最深处有${M.prize.d}，你要它，别人也要。` : ''}`,
    `【主角近况】${me.f ? '女' : '男'}，${me.age}岁，${g.title || ''}。铜钱${Math.floor(g.coin)}，名望${Math.floor(g.rep)}。${here ? '身边的人：' + here + '。' : '身边没有别人。'}${M.st === 2 ? `这桩事搁下已经${Math.max(1, Math.round((g.day - (M.t2 || M.day)) / 32))}年，你还在攒${M.need.n}。` : ''}`,
    (g.chron || []).length ? `【近事】${g.chron.slice(-5).map((c) => c.x).filter(Boolean).join('；')}` : '',
    `【要你写】重写第${CN[M.st]}到五章。${M.st === 2 ? '另写一场插曲 beat：发生在搁下的这几年里，这桩事自己找上门一回——出过场的人回来、从前的选择落下后果、或者有人抢先了一步。它不了结什么，只把弦拧紧。' : '不要 beat。'}`].filter(Boolean).join('\n'); }
export function steerApply(g, M, st0, t, parse) { if (typeof t === 'string') t = clean(g, M, t); const j = typeof t === 'string' ? parse(t) : t; if (!j || typeof j !== 'object' || g.main !== M || M.st !== st0 || !M.ol) return false; const C = M.ol.c.slice(), P = g.pal;
  for (let i = st0; i < 5; i++) { if (!j['c' + (i + 1)]) continue; const c = chOf(j['c' + (i + 1)], i, M, P, 0, g); if (typeof c === 'string') return false; C[i] = c; }
  const all = JSON.stringify(C.slice(st0)); if (/undefined|唐朝|宋朝|明朝|清朝|大明|大宋|系统|穿越/.test(all) || (st0 <= 3 && !JSON.stringify(C.slice(2, 4)).includes(M.B.n))) return false; M.ol.c = C; const str = (x, n) => typeof x === 'string' && x.trim() && x.length <= n;
  if (str(j.why, 120)) M.ol.why = j.why; if (j.next && KS.includes(j.next.k) && str(j.next.pre, 70)) M.ol.next = { k: j.next.k, pre: j.next.pre.trim() };
  if (st0 === 2 && j.beat) { const b = chOf(j.beat, 0, M, P, 2, g); if (typeof b !== 'string') M.beat = b; } return true; }
export async function steer(g, ask, parse) { const M = g.main; if (!steerDue(g)) return false; const st0 = M.st; M.sDay = g.day; M.nSteer = (M.nSteer || 0) + 1; if (st0 === 4) M.s4 = 1; const t = await ask(STEER_SYS, steerReq(g, M), { max: 2200, temp: 1.05 }); return steerApply(g, M, st0, t, parse); }
const KB = { 赔: () => ({ coin: -40, rep: 1 }), 收: () => ({ coin: 80, mood: -2 }), 放: () => ({ mood: 2 }), 走: () => ({ skip: 3, xp: 4 }), 名: () => ({ rep: 4 }), 伤: () => ({ hurt: { me: 3 }, xp: 6 }) };
function beatScene(g, M, r) { const c = M.beat, p = c.p; if (p && p.cm && g.cast && g.cast[p.cm]) g.cast[p.cm].met++; const cast = p ? [p.cm && g.cast && g.cast[p.cm] ? GM(g, 'n1', p.cm) : G('n1', p.job, { age: p.age, f: p.f, ...(p.name ? { name: p.name } : {}) })] : [];
  return Object.assign(S(c.t, pk(['road', 'yard', 'street'], r), pk(['昼', '黄昏', '夜'], r), cast, c.lines.map(([s, x]) => s && p ? say('n1', x) : nar(x)), c.ch.map((h) => ({ t: h.t, ...(h.kind === '赔' ? { cost: 40 } : {}), fx: { ...KB[h.kind](), main: { beat: 1, pick: h.t } }, play: h.after ? [nar(h.after)] : [] })), `主线插曲：${c.what || c.t}`), { ai: 1 }); }
const K5 = { 留: (p) => p ? { join: ['n1'], mood: 8, rep: 3 } : { mood: 8, rep: 3 }, 赔: () => ({ coin: -80, mood: 4, rep: 2 }), 收: () => ({ coin: 150, mood: -2 }), 杀: () => ({ rep: -3, mood: -3, xp: 6 }), 放: () => ({ mood: 6, xp: 8 }), 物: (p, t) => ({ treasure: { kind: '随', grade: 2, d: t }, xp: 10 }), 走: () => ({ skip: 6, mood: 5, xp: 6 }) };
function olScene(g, M, r, C) { const st = M.st, c = M.ol.c[st], P = g.pal; if (st === 2) P.n0++; const p = st === 2 ? { job: P.job, name: P.n, age: Math.min(90, 36 + P.n0 * 6), f: 0 } : c.p;
  if (st !== 2 && p && p.cm && g.cast && g.cast[p.cm]) { g.cast[p.cm].met++; M.cmNow = p.cm; } if (st === 2) { P.met++; M.cmNow = 'guide'; }
  const cast = p ? [st === 2 ? GM(g, 'n1', 'guide') : p.cm && g.cast && g.cast[p.cm] ? GM(g, 'n1', p.cm) : G('n1', p.job, { age: p.age, f: p.f, ...(p.name ? { name: p.name } : {}) })] : [], play = c.lines.map(([s, x]) => s && p ? say('n1', x) : nar(x)), aft = (h) => h.after || h.end ? [nar(h.after || h.end)] : [];
  const base = Math.max(20, Math.round((M.need.k === 'coin' ? M.need.v : 200) * .25)), price = P && P.n0 > 1 && P.how === 'force' ? base * 2 : base;
  const ch = c.ch.map((h, i) => st === 0 ? { t: h.t, fx: { mood: 1 + i, main: mv({ a: i }, '', '', h.t) }, play: aft(h) } : st === 1 ? { t: h.t, fx: { run: { add: C.gain(1.6), out: 1 }, main: mv({ b: i }, '', '', h.t) }, play: aft(h) } : st === 2 ? [{ t: h.t, cost: price, fx: { coin: -price, main: mv({ c: 0 }, '', 'pay', h.t) }, play: aft(h) }, { t: h.t, fx: { rep: -2, main: mv({ c: 1 }, '', 'force', h.t) }, play: aft(h) }, { t: h.t, fx: { xp: 3, main: mv({ c: 2 }, '', 'none', h.t) }, play: aft(h) }][i] : st === 3 ? { t: h.t, fx: { run: { add: C.gain(1), out: 1 }, main: mv({ d: i }, '', '', h.t) }, play: aft(h) } : { t: h.t, ...(h.kind === '赔' ? { cost: 80 } : {}), fx: { ...K5[h.kind](p, c.t), main: mv({ e: i }, h.end || h.t) }, play: aft(h) });
  const at = st === 1 || st === 3 ? C.at : pk(st === 0 ? ['street', 'road', 'inn'] : ['road', 'yard', 'street'], r);
  return Object.assign(S(c.t, at, pk(['昼', '黄昏', '夜'], r), cast, play, ch, `主线${CN[st]}：${c.what || c.t}${st === 3 && M.ol.truth ? '——' + M.ol.truth : ''}`, st === 1 ? M.A.n : st === 3 ? M.B.n : undefined), { ai: 1 }); }
// 眼下这一章的戏。C 是副本那边递过来的（第二、四章在探地的最深处演）
export function scene(g, r = Math.random, C) { const M = g.main; if (!M || M.done) return null; if ((M.st === 1 || M.st === 3) && !C) return null; if (M.beat && !C && M.st === 2) return beatScene(g, M, r); if (M.ol) return olScene(g, M, r, C); const T2 = TW[M.k][M.tw] || TW[M.k][0];
  return M.st === 0 ? ch1(g, M, r) : M.st === 1 ? ch2(g, M, r, C) : M.st === 2 ? ch3(g, M, r) : M.st === 3 ? T2[0](g, M, r, C) : T2[1](g, M, r); }
void hash;
