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
const NEED = [0, 7, 18, 46, 120], COIN = [0, 14, 50, 130, 380], STONE = [0, 0, 1, 4, 14], XP = [0, 2, 6, 14, 36];
const myPow = (g, power) => { const me = g.chars.me, mates = Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me' && c.age >= 14 && c.age < 70 && !(c.hurt > 6)).map((c) => power(g, c)).sort((a, b) => b - a); return Math.round(power(g, me) + (mates[0] || 0) * .4 + (mates[1] || 0) * .2); };
const odds = (x) => x >= 2 ? '十拿九稳' : x >= 1.35 ? '稳' : x >= 1.1 ? '六成' : x >= .95 ? '五五之数' : x >= .6 ? '悬' : '几乎是送死';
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
export function start(g, i, power, prep = '') { const s = sites(g)[i]; if (!s) return { ok: 0, t: '没有这个去处。' }; if (g.run) return { ok: 0, t: '你人还在外头。' }; if (s.done) return { ok: 0, t: '这一季去过了。那地方要缓一缓。' }; if (g.chars.me.hurt > 8) return { ok: 0, t: '身上的伤还没好，出不了远门。' }; if (g.dying) return { ok: 0, t: '' }; const PR = preps(g, i, power).find((p) => p.k === prep); if (!PR) return { ok: 0, t: prep === 'mate' ? '眼下没有能邀的同伴。' : '没有这种准备。' }; if (PR.cost > g.coin) return { ok: 0, t: `钱不够（要 ${PR.cost} 文）。` }; g.coin -= PR.cost;
  g.run = { prep: PR.k, k: s.k, n: s.n, d: s.d, deep: s.deep, seed: s.seed, at: 0, loot: { coin: 0, stone: 0, xp: 0, herb: 0, ore: 0 }, id: s.id, main: s.main ? 1 : 0 }; g.runDone = [...(g.runDone || []), s.id].slice(-9); (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); void power; return { ok: 1, t: PR.k === 'kit' ? `备齐了东西，往${s.n}去了。` : PR.k === 'hire' ? `雇了个熟路的，往${s.n}去了。` : PR.k === 'mate' ? `同${g.cast.friend.n}一道，往${s.n}去了。` : `往${s.n}去了。` }; }
const lootLine = (L) => [L.xp && `修为 ${L.xp}`, L.coin && `${L.coin} 文`, L.stone && `灵石 ${L.stone}`, L.herb && `药材 ${L.herb} 份`, L.ore && `矿 ${L.ore}`].filter(Boolean).join('、') || '两手空空';
// 中间各层：遇到什么
const V = (...l) => (r) => l[r() * l.length | 0];
const MID = [
  { t: '岔路', p: V([nar('路分了两条。一条有人走过的痕迹，一条没有。'), nar('有人走过的那条，痕迹只有去的，没有回的。')], [nar('前头分了岔。左边那条有风，右边那条没有。'), nar('右边的地上，有一串脚印走进去，很深，像背着重东西。')]), a: '走没人走过的那条', b: '跟着痕迹走，小心些', ok: '没人走过是有道理的：太窄，要侧着身子挤。挤过去之后，里头的东西没有人动过。', no: '走到一半，脚下是空的。你抓住了一截突出来的石头，东西掉下去一半。', safe: '痕迹尽头是一副骨架，靠墙坐着，手里还攥着一只空袋子。你绕过它，捡了它没来得及装的。' },
  { t: '守着的东西', p: V([nar('前头有活物。先听见的是呼吸，很慢，很沉，隔很久才有一下。'), nar('它睡着。它身子底下压着的东西在发亮。')], [nar('有一股腥气。地上的碎骨头，新的压着旧的。'), nar('它盘在最里头，没有动。它周围散着的东西，没有人敢来捡。')]), a: '趁它不动，从它身边抽出来', b: '只拿它身子外头散着的', ok: '你抽出来的时候它动了一下，没有醒。你退出十丈，才发觉自己一直没有换气。', no: '它醒了。你没有看清它的样子，只记得那一下有多重。', safe: '散在外头的不多。你一件一件捡，每捡一件，听一下那个呼吸。' },
  { t: '机关', th: '墓府', p: V([nar('地上的石板颜色有深有浅。深的那些，边缘磨得很光。'), nar('墙上有一排小孔，孔里是黑的。')], [nar('甬道两边各立着一排石俑，手里的东西都指着中间。'), nar('地上有一道很细的线，从这头拉到那头，落满了灰。')]), a: '快步冲过去', b: '一步一步试着走', ok: '身后一阵密响，像下了一场很短的急雨。你回头，墙上钉了一排东西，离你最近的那支还在颤。', no: '你慢了半步。那半步的代价留在了你的肩上。', safe: '你试了半个时辰。走过去之后，才发现最后那一段怎么踩都没事。' },
  { t: '先来的人', cast: 1, p: V([nar('前头有火光。有人比你先到，正蹲在地上分东西。'), say('n1', '见者有份。可你来晚了，份子就小些。你说呢？', '笑')], [nar('有人坐在路当中，面前摆着几样刚挖出来的东西，像在等人。'), say('n1', '往里的路我探过了。你出个价，我告诉你哪一步不能踩。')]), a: '动手，东西全要', b: '认他的规矩，拿小的那份', ok: '他没有想到你真敢动手。他走的时候没有回头，东西一样也没带走。', no: '他不是一个人。暗处还有两个。', safe: '他分得很公道，公道得让你疑心。出了那段路你把东西数了三遍，没有少。' },
  { t: '塌方', th: '矿墓', p: V([nar('头顶落下来一撮土。然后是一块拳头大的石头。'), nar('来路还通着。往里那一段，顶上的撑木已经弯成了弓。')], [nar('这一段的顶是后来人拿碎砖补的，补得很潦草。'), nar('你走了三步，听见头顶有东西在慢慢地裂。')]), a: '抢在塌之前冲过去', b: '撑一根木头再过', ok: '你过去之后它才塌的。来路只剩一条缝，回头得侧着身子挤。里头的东西，眼下只有你一个人够得着。', no: '它塌得比你快。你被埋到了腰，把自己挖出来用了很久。', safe: '那根木头撑了一炷香。够你过去，也够你回头把落在后头的那只袋子拖过来。' },
  { t: '遗骸', p: V([nar('角落里蜷着一个人，死了很久了。衣服是好料子，鞋底几乎没有磨过。'), nar('他怀里抱着一只包袱，抱得很紧。')], [nar('有个人面朝下趴着，一只手往前伸，离一只滚开的包袱只差一尺。'), nar('他背上没有伤。他是自己走到这里，走不动的。')], [nar('石头底下压着一个人，只露出半个身子和一只攥紧的手。'), nar('手里攥着的东西，从指缝里透出一点光。')]), a: '把他的东西取过来', b: '翻翻他身边的零碎，不动他', ok: V('包袱里是他没舍得用的。最底下压着一张平安符，折得很小。', '东西不多，样样都是挑过的。有一本记账的小册子，最后一页只写了一个“欠”字。', '你取下来的时候，他的手指一根一根松开，像是等这一下等了很久。'), no: '那东西一动，他身子底下压着的也动了。那是他死之前给后来的人留的。', safe: '他身边有一只水囊，一把断了的刀，还有几样零碎。你拿了零碎，把刀摆在他手边。' },
  { t: '暗水', th: '山矿境', p: V([nar('路被水截断了。水是黑的，看不出深浅，听得见底下有东西在流。'), nar('对岸的石头上，摆着前人留下的一只竹筐，筐里的东西没有烂。')], [nar('往前是一道涧，涧上横着一根倒了的树，树皮上全是青苔。'), nar('树那头的石缝里，有东西在反光。')]), a: '直接蹚过去', b: '绕远，找浅的地方', ok: '水只到胸口，冷得像刀。你上岸的时候牙在打战，手里的东西一样没丢。', no: '水比看上去急。你被冲出去一截，抓住石头的时候，背上的东西已经散了一半。', safe: '你绕了大半个时辰。浅的地方过去，只够得着筐边上那一点。' },
  { t: '瘴气', th: '山境', p: V([nar('前头起了雾。雾是贴着地走的，颜色发青，草叶沾上就卷了边。'), nar('雾那头长着的东西，一看就不是外头能有的。')]), a: '憋一口气冲进去采', b: '等风把雾吹薄了再去', ok: '一口气将将够。你退出来的时候眼前发黑，蹲了很久才站得起来。', no: '你多贪了一把。那一口气没有憋住。', safe: '你等到后半晌。风来了一阵，只够你采最近的那几株。' },
  { t: '壁上的字', th: '墓府矿', p: V([nar('壁上有人拿刀尖刻了一行字：左三步，下有物。字口还新。'), nar('底下另有一行，是另一个人的笔迹：别信。')], [nar('有人用炭在壁上画了个箭头，箭头旁边写着两个字：有货。'), nar('箭头指的那个洞口，比别处干净，像是常有人扫。')]), a: '信头一行，照着去找', b: '不信，照自己的路走', ok: '头一行是真的。东西埋得不深，埋的人大概打算回来取，没能回来。', no: '第二行才是真的。头一行是留给贪心的人的。', safe: '你照自己的路走，只捡到些别人看不上的。回头再看那两行字，还是分不出哪行真。' },
  { t: '求救的人', cast: 1, p: V([nar('暗处有人在喊，声音已经哑了。是个腿上带伤的，靠着壁坐着。'), say('n1', '带我出去。里头的路我走过一半，我告诉你哪里有东西。', '悲')]), a: '带着他往里走，让他指路', b: '给他水和干粮，自己走', ok: '他指的路是对的。出来的时候你背着他，他背着你们两个人的东西。', no: '他指的路是对的，可他走不快。出事的时候，你得先顾他。', safe: '他接了水，没有再求。你走出很远，还听得见他在数自己的呼吸。' },
  { t: '陷坑', th: '山墓矿', p: V([nar('地上有个坑，是塌出来的，一丈多深。坑底有东西，还有一副摔断的梯子。'), nar('坑壁是松的，一碰就往下掉土。')]), a: '顺着坑壁下去', b: '拿绳子拴个钩，慢慢钓', ok: '下去容易。上来的时候你把东西先扔上去，再一寸一寸地爬。', no: '坑壁在你脚下散了。你是摔下去的。', safe: '钓了半天，钓上来两样小的。大的那件太沉，钩子吃不住。' },
  { t: '封着的门', th: '府墓境', p: V([nar('一扇石门，门缝里透着一层薄光，时明时暗，像人在喘气。'), nar('门槛前落着几片烧焦的衣角，是前头的人留下的。')]), a: '趁它暗的那一下硬闯', b: '数清它明暗的间隔，等最长的那一回', ok: '你闯过去的时候后背一烫。回头看，门上的光又亮了，比刚才还亮。', no: '你算早了一息。那层光落在身上，像被烙了一下。', safe: '你数了三十七回。最长的那一回，只够你探进半个身子，捞到门后头最近的东西。' },
  { t: '崖缝', th: '山', p: V([nar('崖缝里挂着一窝野蜂，有磨盘大。蜂窝底下的石台上，长着你要的东西。'), nar('地上有只烂了的斗笠，斗笠上全是小洞。')]), a: '点一把湿柴熏了它', b: '只采石台边上够得着的', ok: '烟一起，蜂就乱了。你采完才发觉，袖子上趴着三只，没有蜇。', no: '风向变了。烟往你这边来，蜂也往你这边来。', safe: '边上的不多，成色也差些。你采的时候一直听着头顶的嗡嗡声。' },
  { t: '半车矿', th: '矿', p: V([nar('朽了的轨道上停着一辆矿车，装着半车没来得及运走的东西。'), nar('轨道往外是下坡。车轮底下垫的那块石头，已经裂了。')]), a: '把垫石踢开，连车推出去', b: '只背走背得动的', ok: '车一路响着冲到了洞口。你跟在后头跑，到头的时候它翻了，东西撒了一地，一样没少。', no: '车比你快。它在拐弯的地方翻了，把你带倒，半车东西埋进了碎石里。', safe: '你挑了成色最好的几块。走出去十几步又回头看了一眼那辆车。' },
];
const FLAV = { 寻: ['石壁上有人用石子划过道道，一道一道，像在数日子。', '地上有一只很小的鞋印，早就干了。', '壁脚下垒着三块石头，是小孩子搭灶的样子。'], 仇: ['壁上有刀砍过的旧痕。砍的人个子不高。', '你认得这里的一种气味。很多年前闻过。', '地上有烧过纸的灰，灰是分三堆烧的。'], 图: ['这一段的走向，同图上画的分毫不差。', '图上在这里点了一个墨点。你低头看，脚下果然有一道刻痕。', '图上这一处被人用指甲划过，划的人大概也在这里犹豫过。'], 债: ['有人在这里歇过脚，石头垒的灶还在。', '灶边压着半截草绳，打的是背人用的那种结。', '壁上有人拿炭写了一个日子，底下画了一横，像记着救了一个。'] };
// 一层戏
export function room(g, r, power, mainFn) { const R = g.run; if (!R) return null; const T = THEMES[R.k], P = R.prep === 'mate' ? myPow(g, power) + 6 + R.d * 3 : myPow(g, power) * (R.prep === 'kit' ? 1.2 : R.prep === 'hire' ? 1.45 : 1), last = R.at >= R.deep - 1, need = NEED[R.d] * (1 + R.at * .16) * (last ? 1.25 : 1), x = P / need, roll = (k) => P * k * (.7 + r() * .6) >= need, d = R.d;
  const gain = (k) => ({ coin: Math.round(COIN[d] * k * (.6 + r() * .7)), stone: Math.round(STONE[d] * k * (.5 + r())), xp: Math.round(XP[d] * k), herb: R.k === '山' ? Math.round(2 * k + r() * 2) : 0, ore: R.k === '矿' ? Math.round(6 * k) : 0 });
  const hurtN = Math.max(2, 3 + d * 2 - (R.prep === 'kit' ? 2 : 0)), SKY = ['昼', '昼', '黄昏', '夜', '夜', '夜'][Math.min(5, (R.sk == null ? (R.sk = r() * 2 | 0) : R.sk) + R.at)], empty = lootLine(R.loot) === '两手空空', out = { t: empty ? '空着手退出去' : `带着东西退出去（${lootLine(R.loot)}）`, fx: { run: { out: 1 } }, play: [nar(R.at ? '你记得来路。往回走的时候，每一步都比来时轻。' : '你在口子上站了一会儿，没有进去。')] };
  if (!R.at && !R.said) { R.said = 1; }
  if (last && R.main && mainFn) { const sc = mainFn(g, r, { at: T.at, gain, R }); if (sc) return sc; }
  if (last) { const win = roll(1), die = !win && d >= 2 && x < .95 && r() < (d >= 3 ? .3 : .16), half = gain(1.4);
    return S('尽头', T.at, SKY, [], [nar(`${R.n}，最里头。`), nar(T.last), ['act', 'me', 'think']],
      [{ t: `去取${T.prize}`, om: `${odds(x)}${d >= 2 && x < .95 ? '，会死' : ''}`, fx: win ? { run: { add: gain(3.2), prize: 1, out: 1 } } : die ? { run: { fail: 1 }, end: `死在${R.n}` } : { run: { fail: 1 }, hurt: { me: hurtN + 4 } }, play: win ? [['act', 'me', 'hold'], nar(pk(['它到了你手里。比看上去沉，也比看上去凉。', '你的手碰到它，它没有躲。周围那点声音一下子都停了。', '取下来的那一刻，你听见很远的地方有什么东西合上了。'], r)), nar(pk(['出去的路上你没有回头。回头也没有用，那地方已经空了。', '你把它贴身收好。出去的路，比进来时短。'], r))] : die ? [['act', 'me', 'collapse'], nar('你的手碰到它的那一刻，就知道自己算错了。')] : [['act', 'me', 'hurt'], nar('你没有拿到。你是爬出来的，身上原有的东西丢了一半。')] },
        { t: '只拿外头够得着的，不碰那样东西', om: '稳当，拿得少', fx: { run: { add: half, out: 1 } }, play: [nar('你在它周围转了一圈，把能拿的拿了。走的时候你又看了它一眼。'), nar('你知道自己还会再来。')] }, out], `${R.n}最深处：取不取那样东西`, R.n); }
  if (!R.seq) { const seen = g.dvSeen || [], ok = MID.map((m, i) => i).filter((i) => !MID[i].th || MID[i].th.includes(R.k)), ord = ok.map((i) => [hash(R.seed, i, 7) + (seen.includes(i) ? 1 : 0), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); R.seq = ord.slice(0, R.deep); g.dvSeen = [...seen, ...R.seq].slice(-8); }
  const M = MID[R.seq[R.at % R.seq.length]], first = !R.at, PP = M.p(r), okT = typeof M.ok === 'function' ? M.ok(r) : M.ok, fl = R.main && g.main && FLAV[g.main.k] ? [nar(FLAV[g.main.k][R.at % 3])] : [], guide = R.prep === 'hire' && first ? [nar('带路的走在前头，三步一停，停下来就拿棍子敲敲地。他不说话，只在该绕的地方拽一下你的袖子。')] : R.prep === 'mate' && first && g.cast ? [nar(`${g.cast.friend.n}跟在你后头，把绳子的一头系在自己腰上。`)] : [], win = roll(1.1), safe = roll(1.7), weak = x < .75, g1 = gain(1), g2 = gain(.45), cast = M.cast ? [{ id: 'n1', job: pk(['独眼的散修', '挖坟的老手', '带刀的行商', '逃兵'], r), f: 0, age: 30 + (r() * 25 | 0), pos: 'IN' }] : [];
  return S(first ? '入口' : M.t, T.at, SKY, cast, [...(first ? [nar(`${R.n}。`), nar(pk(T.in, r)), ...guide] : [nar(`${R.n}，第${'一二三四五'[R.at]}层。`)]), ...fl, ...PP],
    [{ t: M.a, om: odds(x * 1.1), fx: win ? { run: { add: g1, go: 1 } } : weak ? { run: { fail: 1 }, hurt: { me: hurtN } } : { run: { go: 1, drop: 1 }, hurt: { me: hurtN } }, play: [nar(win ? okT : M.no), ...(!win && weak ? [nar('再往里，你走不动了。你是扶着墙退出来的。')] : [])] }, { t: M.b, om: x * 1.7 >= 1.35 ? '稳当，拿得少' : x * 1.7 >= .95 ? '勉强，拿得少' : '这里不是你现在该来的地方', fx: safe ? { run: { add: g2, go: 1 } } : { run: { fail: 1 }, hurt: { me: 2 } }, play: [nar(safe ? M.safe : '你试了几回，都过不去。这地方比你想的深。你退了出来，记下了它的样子。')] }, out], `${R.n}第${R.at + 1}层：${M.t}`, R.n); }
// 结账：fx.run 由账本这边调
export function settle(g, f, T, gateK) { const R = g.run; if (!R || !f) return null; const L = R.loot; if ((f.out || f.fail) && !R.cut) { R.cut = 1; const k = R.prep === 'mate' ? .5 : R.prep === 'hire' ? .9 : 1; if (k < 1) { for (const q of ['coin', 'stone', 'herb', 'ore']) L[q] = Math.floor(L[q] * k); } if (R.prep === 'mate' && g.cast && g.cast.friend) { const fr = g.cast.friend; fr.met++; fr.log = [...fr.log, f.fail ? `同你去${R.n}，被挡了回来` : `同你去过${R.n}，东西对半分了`].slice(-4); } }
  if (f.add) for (const k of ['coin', 'stone', 'xp', 'herb', 'ore']) L[k] += Math.max(0, Math.round(f.add[k] || 0));
  if (f.drop) for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5);
  if (f.fail) { for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5); f = { ...f, out: 1 }; }
  if (f.go && !g.dying) { R.at++; (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); return null; }
  if (f.out) { g.run = null; const res = { ...L, prize: f.prize ? R.k : '', n: R.n, d: R.d, days: 2 + R.at, gate: f.prize && (R.k === '境' || (R.k === '府' && g.chars.me.realm === 0)) ? gateK : '' }; T(f.fail ? `从${R.n}逃出来，${lootLine(L)}` : `从${R.n}回来：${lootLine(L)}`, !!f.fail); return res; }
  return null; }
export const DELVE_ARCS = { dv: null };
