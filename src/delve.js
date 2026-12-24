// 出门探地（副本）：每一季有三处可去的地方，各有险易。进去之后一层一层往里走，
// 每一层都可以带着已经到手的东西退出来；走到最里头，才见得到那地方真正藏着的东西。
// 这里只写骨架：是什么地方、每层遇到什么、几条路、成算与代价。血肉交给混编。
import { hash } from './vox.js';
import { placeName } from './setgen.js';
const pk = (l, r) => l[r() * l.length | 0], say = (id, t, m) => ['say', id, t, m || '平'], nar = (t) => ['nar', t];
const S = (t, at, sky, cast, play, ch, note, place) => ({ t, at, sky, cast, play, note, place, ch: ch.filter(Boolean).map((c) => ({ ...c, free: 1, fx: { ...(c.fx || {}), big: 1 } })) });
// 五种地方。d 是险：一到四。what 是那里出什么
export const THEMES = {
  山: { n: '深山', at: 'woods', kind: '林', d: 1, deep: 3, what: '药材，一点散钱', in: ['进山的路到这里就没有了。往前只有兽径。', '山民说这一带的草药没人敢采，因为采的人没有回来过两个。'], last: '崖壁半腰上长着一丛东西，颜色不对，不是这个季节该有的。', prize: '崖上那一丛' },
  墓: { n: '古墓', at: 'grave', kind: '坟', d: 2, deep: 4, what: '陪葬的钱物，或许有一件旧物', in: ['封土塌了一角，露出一截青砖。砖缝里的灰是新的，有人比你先来过。', '墓道口立着一块碑，碑上的名字被人凿掉了。'], last: '主室的棺盖是开着的。里头没有尸骨，只有一只匣子，匣子上压着一只手骨。', prize: '手骨底下那只匣子' },
  矿: { n: '废矿', at: 'cave', kind: '洞', d: 2, deep: 4, what: '矿石，灵石', in: ['矿洞口的木架子朽了一半。当年封矿的人走得很急，镐头还插在壁上。', '洞里往外吹着凉风，风里有一点甜味。老矿工说，闻到甜味就该往回走。'], last: '最深的那条巷道尽头，岩壁里嵌着一线发亮的东西，一直延进石头深处。', prize: '岩壁里那一线' },
  府: { n: '遗府', at: 'cave', kind: '洞', d: 3, deep: 4, what: '前人的功法、丹药、灵石', in: ['石门上的禁制已经散了大半，只剩一层薄光，像快灭的灯。', '洞府的主人坐化多年。门口的石凳上还放着一只茶盏，盏底有一圈干了的茶渍。'], last: '静室里盘坐着一具枯骨，膝上横着一卷东西。枯骨的手指搭在上面，像是还在读。', prize: '枯骨膝上那一卷' },
  境: { n: '秘境', at: 'cliff', kind: '崖', d: 4, deep: 5, what: '破境要用的那样东西', in: ['裂口悬在半空，像一道没有合上的伤。里头的天色和外头不一样。', '进去的人不止你一个。出来的人，历来比进去的少一半。'], last: '最里头有一株东西长在虚空里，没有根，底下是看不见底的黑。它周围三丈，寸草不生。', prize: '虚空里那一株' },
};
const NEED = [0, 7, 18, 46, 120], COIN = [0, 14, 50, 130, 380], STONE = [0, 0, 2, 8, 26], XP = [0, 2, 6, 14, 36];
const myPow = (g, power) => { const me = g.chars.me, mates = Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me' && c.age >= 14 && c.age < 70 && !(c.hurt > 6)).map((c) => power(g, c)).sort((a, b) => b - a); return Math.round(power(g, me) + (mates[0] || 0) * .4 + (mates[1] || 0) * .2); };
const odds = (x) => x >= 1.35 ? '稳' : x >= .95 ? '五五之数' : x >= .6 ? '悬' : '几乎是送死';
// 这一季可去的三处。同一季里不变；去过的那处，这一季不能再去
export function sites(g) { const q = Math.floor((g.day - 1) / 8), base = g.runSeed || (g.runSeed = 1 + (Math.random() * 1e6 | 0)), me = g.chars.me, cult = me.p && me.p.root > 0, K = Object.keys(THEMES), L = [];
  const pool = [['山'], ['墓', '矿', '山'], cult ? ['府', '境', '矿', '墓'] : ['墓', '矿', '府']];
  for (let i = 0; i < 3; i++) { let k = pool[i][hash(base, q, 31 + i) * pool[i].length | 0]; if (k === '境' && me.realm < 1) k = '府'; if (L.some((s) => s.k === k)) k = K.find((x) => !L.some((s) => s.k === x) && (x !== '境' || me.realm >= 1)) || k; const T = THEMES[k], seed = 1 + (hash(base, q, 51 + i) * 1e6 | 0); L.push({ id: q * 3 + i, i, k, seed, n: placeName(seed, T.kind), d: T.d, deep: T.deep, what: T.what, tn: T.n, done: (g.runDone || []).includes(q * 3 + i) }); }
  const m = g.main && !g.main.done && g.main.site; if (m && THEMES[m.k]) L.push({ id: 'm' + g.main.st + '_' + q, i: 3, k: m.k, seed: m.seed, n: m.n, d: m.d, deep: m.deep, what: m.what, tn: '★主线·' + THEMES[m.k].n, main: 1, done: (g.runDone || []).includes('m' + g.main.st + '_' + q) });
  return L; }
export const siteLine = (g, s, power) => `${s.tn}　险 ${'●'.repeat(s.d)}${'○'.repeat(4 - s.d)}　${s.deep} 层　${odds(myPow(g, power) / NEED[s.d])}　出：${s.what}`;
// 动身前的准备：花钱换成算
const KIT = [0, 15, 40, 110, 300], HIRE = [0, 40, 110, 300, 800];
export function preps(g, i, power) { const s = sites(g)[i]; if (!s) return []; const P = myPow(g, power), need = NEED[s.d], fr = g.cast && g.cast.friend && g.cast.friend.met > 0 && !g.cast.friend.dead ? g.cast.friend : null;
  return [{ k: '', n: '就这么去', cost: 0, d: `成算：${odds(P / need)}` }, { k: 'kit', n: '备齐火把、绳索、干粮', cost: KIT[s.d], d: `成算：${odds(P * 1.2 / need)}。受了伤也轻些` }, { k: 'hire', n: '雇一个熟路的带进去', cost: HIRE[s.d], d: `成算：${odds(P * 1.45 / need)}。他拿一成` },
    ...(fr ? [{ k: 'mate', n: `邀${fr.n}同去`, cost: 0, d: `成算：${odds((P + 6 + s.d * 3) / need)}。东西对半分，出了事算在你头上` }] : [])]; }
// 上路
export function start(g, i, power, prep = '') { const s = sites(g)[i]; if (!s) return { ok: 0, t: '没有这个去处。' }; if (g.run) return { ok: 0, t: '你人还在外头。' }; if (s.done) return { ok: 0, t: '这一季去过了。那地方要缓一缓。' }; if (g.chars.me.hurt > 8) return { ok: 0, t: '身上的伤还没好，出不了远门。' }; if (g.dying) return { ok: 0, t: '' }; const PR = preps(g, i, power).find((p) => p.k === prep) || { k: '', cost: 0 }; if (PR.cost > g.coin) return { ok: 0, t: `钱不够（要 ${PR.cost} 文）。` }; g.coin -= PR.cost;
  g.run = { prep: PR.k, k: s.k, n: s.n, d: s.d, deep: s.deep, seed: s.seed, at: 0, loot: { coin: 0, stone: 0, xp: 0, herb: 0, ore: 0 }, id: s.id, main: s.main ? 1 : 0 }; g.runDone = [...(g.runDone || []), s.id].slice(-9); (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); void power; return { ok: 1, t: PR.k === 'kit' ? `备齐了东西，往${s.n}去了。` : PR.k === 'hire' ? `雇了个熟路的，往${s.n}去了。` : PR.k === 'mate' ? `同${g.cast.friend.n}一道，往${s.n}去了。` : `往${s.n}去了。` }; }
const lootLine = (L) => [L.coin && `${L.coin} 文`, L.stone && `灵石 ${L.stone}`, L.herb && `药材 ${L.herb} 份`, L.ore && `矿 ${L.ore}`].filter(Boolean).join('、') || '两手空空';
// 中间各层：遇到什么
const MID = [
  { t: '岔路', p: (R) => [nar('路分了两条。一条有人走过的痕迹，一条没有。'), nar('有人走过的那条，痕迹只有去的，没有回的。')], a: '走没人走过的那条', b: '跟着痕迹走，小心些', ok: '没人走过是有道理的：太窄，要侧着身子挤。挤过去之后，里头的东西没有人动过。', no: '走到一半，脚下是空的。你抓住了一截树根，东西掉下去一半。', safe: '痕迹尽头是一副骨架，靠墙坐着，手里还攥着一只空袋子。你绕过它，捡了它没来得及装的。' },
  { t: '守着的东西', p: (R) => [nar('前头有活物。先听见的是呼吸，很慢，很沉，隔很久才有一下。'), nar('它睡着。它身子底下压着的东西在发亮。')], a: '趁它睡着，从它身子底下抽出来', b: '只拿它身子外头散着的', ok: '你抽出来的时候它动了一下，没有醒。你退出十丈，才发觉自己一直没有换气。', no: '它醒了。你没有看清它的样子，只记得那一下有多重。', safe: '散在外头的不多。你一件一件捡，每捡一件，听一下那个呼吸。' },
  { t: '机关', p: (R) => [nar('地上的石板颜色有深有浅。深的那些，边缘磨得很光。'), nar('墙上有一排小孔，孔里是黑的。')], a: '快步冲过去', b: '一块一块试着走', ok: '身后一阵密响，像下了一场很短的急雨。你回头，墙上钉了一排东西，离你最近的那支还在颤。', no: '你慢了半步。那半步的代价留在了你的肩上。', safe: '你试了半个时辰。走过去之后，才发现最后那三块怎么踩都没事。' },
  { t: '先来的人', p: (R) => [nar('前头有火光。有人比你先到，正蹲在地上分东西。'), say('n1', '见者有份。可你来晚了，份子就小些。你说呢？', '笑')], cast: 1, a: '动手，东西全要', b: '认他的规矩，拿小的那份', ok: '他没有想到你真敢动手。他走的时候没有回头，东西一样也没带走。', no: '他不是一个人。暗处还有两个。', safe: '他分得很公道，公道得让你疑心。出了那段路你把东西数了三遍，没有少。' },
  { t: '塌方', p: (R) => [nar('头顶落下来一撮土。然后是一块拳头大的石头。'), nar('来路还通着。往里那一段，顶上的木梁已经弯成了弓。')], a: '抢在塌之前冲过去', b: '撑一根木头再过', ok: '你过去之后它才塌的。来路没有了，你得从别处找路出去。里头的东西，如今只有你一个人能拿。', no: '它塌得比你快。你被埋到了腰，把自己挖出来用了一夜。', safe: '那根木头撑了一炷香。够你过去，也够你回头把落在后头的那只袋子拖过来。' },
  { t: '遗骸', p: (R) => [nar('角落里蜷着一个人，死了很久了。衣服是好料子，鞋底几乎没有磨过。'), nar('他怀里抱着一只包袱，抱得很紧。')], a: '掰开他的手', b: '翻翻他身边的东西，不动他', ok: '包袱里是他没舍得用的。最底下压着一封没写完的信，开头两个字是“吾儿”。', no: '包袱一动，他身子底下压着的东西也动了。那是他死之前给后来的人留的。', safe: '他身边有一只水囊，一把断了的刀，还有几样零碎。你拿了零碎，把刀摆在他手边。' },
];
// 一层戏
export function room(g, r, power, mainFn) { const R = g.run; if (!R) return null; const T = THEMES[R.k], P = R.prep === 'mate' ? myPow(g, power) + 6 + R.d * 3 : myPow(g, power) * (R.prep === 'kit' ? 1.2 : R.prep === 'hire' ? 1.45 : 1), last = R.at >= R.deep - 1, need = NEED[R.d] * (1 + R.at * .16) * (last ? 1.25 : 1), x = P / need, roll = (k) => P * k * (.7 + r() * .6) >= need, d = R.d;
  const gain = (k) => ({ coin: Math.round(COIN[d] * k * (.6 + r() * .7)), stone: Math.round(STONE[d] * k * (.5 + r())), xp: Math.round(XP[d] * k), herb: R.k === '山' ? Math.round(2 * k + r() * 2) : 0, ore: R.k === '矿' ? Math.round(6 * k) : 0 });
  const hurtN = Math.max(2, 3 + d * 2 - (R.prep === 'kit' ? 2 : 0)), out = { t: `带着东西退出去（${lootLine(R.loot)}）`, fx: { run: { out: 1 } }, play: [nar(R.at ? '你记得来路。往回走的时候，每一步都比来时轻。' : '你在口子上站了一会儿，没有进去。')] };
  if (!R.at && !R.said) { R.said = 1; }
  if (last && R.main && mainFn) { const sc = mainFn(g, r, { at: T.at, gain, R }); if (sc) return sc; }
  if (last) { const win = roll(1), die = !win && d >= 2 && x < .95 && r() < (d >= 3 ? .3 : .16), half = gain(1.4);
    return S('尽头', T.at, pk(['夜', '昼', '黄昏'], r), [], [nar(`${R.n}，最里头。`), nar(T.last), ['act', 'me', 'think']],
      [{ t: `去取${T.prize}`, om: `${odds(x)}${d >= 2 && x < .95 ? '，会死' : ''}`, fx: win ? { run: { add: gain(3.2), prize: 1, out: 1 } } : die ? { run: { fail: 1 }, end: `死在${R.n}` } : { run: { fail: 1 }, hurt: { me: hurtN + 4 } }, play: win ? [['act', 'me', 'hold'], nar('它到了你手里。比看上去沉，也比看上去凉。'), nar('出去的路上你没有回头。回头也没有用，那地方已经空了。')] : die ? [['act', 'me', 'collapse'], nar('你的手碰到它的那一刻，就知道自己算错了。')] : [['act', 'me', 'hurt'], nar('你没有拿到。你是爬出来的，身上原有的东西丢了一半。')] },
        { t: '只拿外头够得着的，不碰那样东西', om: '稳当，拿得少', fx: { run: { add: half, out: 1 } }, play: [nar('你在它周围转了一圈，把能拿的拿了。走的时候你又看了它一眼。'), nar('你知道自己还会再来。')] }, out], `${R.n}最深处：取不取那样东西`, R.n); }
  const M = MID[((hash(R.seed, 0, 7) * MID.length | 0) + R.at * (1 + (hash(R.seed, 1, 7) * 2 | 0) * 4)) % MID.length], first = !R.at, win = roll(1.1), safe = roll(1.7), weak = x < .75, g1 = gain(1), g2 = gain(.45), cast = M.cast ? [{ id: 'n1', job: pk(['独眼的散修', '挖坟的老手', '带刀的行商', '逃兵'], r), f: 0, age: 30 + (r() * 25 | 0), pos: 'IN' }] : [];
  return S(first ? '入口' : M.t, T.at, pk(['昼', '黄昏', '夜'], r), cast, [...(first ? [nar(`${R.n}。`), nar(pk(T.in, r))] : [nar(`${R.n}，第${'一二三四五'[R.at]}层。`)]), ...M.p(r)],
    [{ t: M.a, om: odds(x * 1.1), fx: win ? { run: { add: g1, go: 1 } } : weak ? { run: { fail: 1 }, hurt: { me: hurtN } } : { run: { go: 1, drop: 1 }, hurt: { me: hurtN } }, play: [nar(win ? M.ok : M.no), ...(!win && weak ? [nar('再往里，你走不动了。你是扶着墙退出来的。')] : [])] }, { t: M.b, om: safe || x >= .6 ? '稳当，拿得少' : '这里不是你现在该来的地方', fx: safe ? { run: { add: g2, go: 1 } } : { run: { fail: 1 }, hurt: { me: 2 } }, play: [nar(safe ? M.safe : '你试了几回，都过不去。这地方比你想的深。你退了出来，记下了它的样子。')] }, out], `${R.n}第${R.at + 1}层：${M.t}`, R.n); }
// 结账：fx.run 由账本这边调
export function settle(g, f, T, gateK) { const R = g.run; if (!R || !f) return null; const L = R.loot; if ((f.out || f.fail) && !R.cut) { R.cut = 1; const k = R.prep === 'mate' ? .5 : R.prep === 'hire' ? .9 : 1; if (k < 1) { for (const q of ['coin', 'stone', 'herb', 'ore']) L[q] = Math.floor(L[q] * k); } if (R.prep === 'mate' && g.cast && g.cast.friend) { const fr = g.cast.friend; fr.met++; fr.log = [...fr.log, f.fail ? `同你去${R.n}，被挡了回来` : `同你去过${R.n}，东西对半分了`].slice(-4); } }
  if (f.add) for (const k of ['coin', 'stone', 'xp', 'herb', 'ore']) L[k] += Math.max(0, Math.round(f.add[k] || 0));
  if (f.drop) for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5);
  if (f.fail) { for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5); f = { ...f, out: 1 }; }
  if (f.go && !g.dying) { R.at++; (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); return null; }
  if (f.out) { g.run = null; const res = { ...L, prize: f.prize ? R.k : '', n: R.n, d: R.d, days: 2 + R.at, gate: f.prize && (R.k === '境' || (R.k === '府' && g.chars.me.realm === 0)) ? gateK : '' }; T(f.fail ? `从${R.n}逃出来，${lootLine(L)}` : `从${R.n}回来：${lootLine(L)}`, !!f.fail); return res; }
  return null; }
export const DELVE_ARCS = { dv: null };
