// 出门探地（副本）：每一季有三处可去的地方，各有险易。进去之后一层一层往里走，
// 每一层都可以带着已经到手的东西退出来；走到最里头，才见得到那地方真正藏着的东西。
// 这里只写骨架：是什么地方、每层遇到什么、几条路、成算与代价。血肉交给混编。
import { hash } from './vox.js';
const killT = (g) => (g.trumps || []).find((t) => t.k === '杀');
import { placeName } from './setgen.js';
import { newName } from './data.js';
const pk = (l, r) => l[r() * l.length | 0], say = (id, t, m) => ['say', id, t, m || '平'], nar = (t) => ['nar', t];
const S = (t, at, sky, cast, play, ch, note, place) => ({ t, at, sky, cast, play, note, place, ch: ch.filter(Boolean).map((c) => ({ ...c, free: 1, fx: { ...(c.fx || {}), big: 1 } })) });
// 五种地方。d 是险：一到四。what 是那里出什么
export const THEMES = {
  山: { n: '深山', at: 'woods', kind: '林', d: 1, deep: 3, what: '药材，一点散钱', lasts: [['一棵雷劈过的老树，树心是空的。空心里长着一株东西，叶子上的露水不往下滴。', '树心里那一株'], ['瀑布后头有个浅洞，洞顶垂着一挂东西，水汽里看着像是在自己发光。', '洞顶那一挂']], in: ['进山的路到这里就没有了。往前只有兽径。', '山民说这一带的草药没人敢采，因为采的人没有回来过两个。', '最后一户人家的狗跟了你半里地，到一棵歪松底下就不肯再走了。', '山口垒着一堆石头，过路的人各添一块。你也添了一块。'], last: '崖壁半腰上长着一丛东西，颜色不对，不是这个季节该有的。', prize: '崖上那一丛' },
  墓: { n: '古墓', at: 'grave', kind: '坟', d: 2, deep: 4, what: '陪葬的钱物，或许有一件旧物', lasts: [['主室当中是一口石椁，椁盖斜着。里头的人早成了灰，灰里埋着一样东西，露出一个角。', '灰里那一样'], ['后室的壁龛里供着一只陶瓮，瓮口拿蜡封着，蜡上按着七个指印。', '壁龛里那只瓮']], in: ['封土塌了一角，露出一截青砖。砖缝里的灰是新的，有人比你先来过。', '墓道口立着一块碑，碑上的名字被人凿掉了。', '守陵人的屋子早塌了，灶台上长出一棵小树。墓道口就在灶台后头。', '盗洞打得很直，是老手的活。洞口丢着半截没烧完的香。'], last: '主室的棺盖是开着的。里头没有尸骨，只有一只匣子，匣子上压着一只手骨。', prize: '手骨底下那只匣子' },
  矿: { n: '废矿', at: 'cave', kind: '洞', d: 2, deep: 4, what: '矿石，灵石', lasts: [['竖井的底是一汪死水。水底下沉着一只铁箱，箱上的锁链另一头钉在岩壁里。', '水底那只铁箱'], ['最里头是当年矿主的账房，门从里头闩着。从门缝看进去，桌上压着一只沉甸甸的布袋。', '账房里那只布袋']], in: ['矿洞口的木架子朽了一半。当年封矿的人走得很急，镐头还插在壁上。', '洞里往外吹着凉风，风里有一点甜味。老矿工说，闻到甜味就该往回走。', '洞口拿石头垒死过，后来又被人从外头扒开一个只容一人的口子。', '矿道口挂着一盏没有油的灯，灯罩里住了一窝蜘蛛。'], last: '最深的那条巷道尽头，岩壁里嵌着一线发亮的东西，一直延进石头深处。', prize: '岩壁里那一线' },
  府: { n: '遗府', at: 'cave', kind: '洞', d: 3, deep: 4, what: '前人的功法、丹药、灵石', lasts: [['丹室的炉子是冷的，炉盖却压着三道符。炉腹里有东西在很慢地滚动。', '丹炉里那一样'], ['石榻上只有一件叠好的旧袍。袍子底下压着东西，把袍面顶起一个棱角。', '旧袍底下那一样']], in: ['石门上的禁制已经散了大半，只剩一层薄光，像快灭的灯。', '洞府的主人坐化多年。门口的石凳上还放着一只茶盏，盏底有一圈干了的茶渍。', '洞口的藤萝是有人修剪过的样子，可地上的落叶积了半尺厚。', '门楣上刻着两个字，被人拿剑削去了一个，剩下的那个是“归”。'], last: '静室里盘坐着一具枯骨，膝上横着一样东西。枯骨的手指搭在上面，像是还舍不得放。', prize: '枯骨膝上那一样' },
  境: { n: '秘境', at: 'cliff', kind: '崖', d: 4, deep: 5, what: '破境要用的那样东西', in: ['裂口悬在半空，像一道没有合上的伤。里头的天色和外头不一样。', '进去的人不止你一个。出来的人，历来比进去的少一半。'], last: '最里头有一株东西长在虚空里，没有根，底下是看不见底的黑。它周围三丈，寸草不生。', prize: '虚空里那一株' },
};
const NEED = [0, 7, 18, 46, 120], COIN = [0, 14, 50, 130, 380], STONE = [0, 0, 1, 4, 14], XP = [0, 2, 6, 14, 36];
const myPow = (g, power) => { const me = g.chars.me, mates = Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me' && c.age >= 14 && c.age < 70 && !(c.hurt > 6)).map((c) => power(g, c)).sort((a, b) => b - a); return Math.round(power(g, me) + (mates[0] || 0) * .4 + (mates[1] || 0) * .2); };
const MIS = { '': 1, kit: .45, hire: .25, mate: .6 }, pr = (x, prep = '', at = 1) => Math.max(0, Math.min(1, (1.3 - 1 / Math.max(.01, x)) / .6)) * (1 - (at ? .22 : .1) * (MIS[prep] ?? 1)), odds = (x, prep, at) => { const p = pr(x, prep, at); return p >= .9 ? '十拿九稳' : p >= .78 ? '八成' : p >= .62 ? '六七成' : p >= .45 ? '五五之数' : p >= .22 ? '悬' : '几乎是送死'; };
// 这一季可去的三处。同一季里不变；去过的那处，这一季不能再去
export function sites(g) { const q = Math.floor((g.day - 1) / 8), base = g.runSeed || (g.runSeed = 1 + (Math.random() * 1e6 | 0)), me = g.chars.me, cult = me.p && me.p.root > 0, K = Object.keys(THEMES), L = [];
  const pool = [['山'], ['墓', '矿', '山'], cult ? ['府', '境', '矿', '墓'] : ['墓', '矿', '府']];
  for (let i = 0; i < 3; i++) { let k = pool[i][hash(base, q, 31 + i) * pool[i].length | 0]; if (k === '境' && me.realm < 1) k = '府'; if (L.some((s) => s.k === k)) k = K.find((x) => !L.some((s) => s.k === x) && (x !== '境' || me.realm >= 1)) || k; const T = THEMES[k], seed = 1 + (hash(base, q, 51 + i) * 1e6 | 0); L.push({ id: q * 3 + i, i, k, seed, n: placeName(seed, T.kind), d: T.d, deep: T.deep + (me.realm >= 3 ? 1 : 0), what: T.what, tn: T.n, done: (g.runDone || []).includes(q * 3 + i) }); }
  const m = g.main && !g.main.done && g.main.site; if (m && THEMES[m.k]) L.push({ id: 'm' + g.main.st + '_' + q, i: 3, k: m.k, seed: m.seed, n: m.n, d: m.d, deep: m.deep, what: m.what, tn: '★主线·' + THEMES[m.k].n, main: 1, done: (g.runDone || []).includes('m' + g.main.st + '_' + q) });
  return L; }
export const siteLine = (g, s, power) => `${s.tn}　险 ${'●'.repeat(s.d)}${'○'.repeat(4 - s.d)}　${s.deep} 层　${odds(myPow(g, power) / NEED[s.d])}　出：${s.what}`;
// 动身前的准备：花钱换成算
const KIT = [0, 15, 40, 110, 300], HIRE = [0, 40, 110, 300, 800];
export function preps(g, i, power) { const s = sites(g)[i]; if (!s) return []; const P = myPow(g, power), need = NEED[s.d], pal0 = Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me' && c.age >= 16 && !(c.hurt > 6) && c.name).sort((a, b) => power(g, b) - power(g, a))[0], fr = pal0 ? { n: pal0.name, own: 1 } : g.cast && g.cast.friend && g.cast.friend.met > 0 && !g.cast.friend.dead ? g.cast.friend : null;
  return [{ k: '', n: '就这么去', cost: 0, d: `成算：${odds(P / need)}。再稳的路，五回里也要出一回岔子` }, { k: 'kit', n: '备齐火把、绳索、干粮', cost: KIT[s.d], d: `成算：${odds(P * 1.2 / need, 'kit')}。岔子少一半，受了伤也轻些` }, { k: 'hire', n: '雇一个熟路的带进去', cost: HIRE[s.d], d: `成算：${odds(P * 1.45 / need, 'hire')}，比备货还稳一截（岔子只剩四分之一，自己也多三成把握）。他拿一成` },
    ...(fr ? [{ k: 'mate', n: `邀${fr.n}同去`, cost: 0, d: fr.own ? `成算：${odds((P + 6 + s.d * 3) / need, 'mate')}。自己人，不分东西；出了事，伤的可能是${fr.n}` : `成算：${odds((P + 6 + s.d * 3) / need, 'mate')}。东西对半分，出了事算在你头上`, own: fr.own, who: fr.n }] : [])]; }
// 上路
export function start(g, i, power, prep = '') { const s = sites(g)[i]; if (!s) return { ok: 0, t: '没有这个去处。' }; if (g.run) return { ok: 0, t: '你人还在外头。' }; if (g.duel || g.trib) return { ok: 0, t: '眼前这一桩还没有完。' }; if (s.done) return { ok: 0, t: '这一季去过了。那地方要缓一缓。' }; if (g.chars.me.hurt > 8) return { ok: 0, t: '身上的伤还没好，出不了远门。' }; if (g.dying) return { ok: 0, t: '' }; const PR = preps(g, i, power).find((p) => p.k === prep); if (!PR) return { ok: 0, t: prep === 'mate' ? '眼下没有能邀的同伴。' : '没有这种准备。' }; if (PR.cost > g.coin) return { ok: 0, t: `钱不够（要 ${PR.cost} 文）。` }; g.coin -= PR.cost;
  g.run = { mateOwn: PR.own ? PR.who : '', prep: PR.k, k: s.k, n: s.n, d: s.d, deep: s.deep, seed: s.seed, at: 0, loot: { coin: 0, stone: 0, xp: 0, herb: 0, ore: 0 }, id: s.id, main: s.main ? 1 : 0 }; g.runDone = [...(g.runDone || []), s.id].slice(-9); (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); void power; return { ok: 1, t: PR.k === 'kit' ? `备齐了东西，往${s.n}去了。` : PR.k === 'hire' ? `雇了个熟路的，往${s.n}去了。` : PR.k === 'mate' ? `同${PR.who || g.cast.friend.n}一道，往${s.n}去了。` : `往${s.n}去了。` }; }
const lootLine = (L, wu) => [L.xp && `${wu ? '历练' : '修为'}${L.xp}`, L.coin && `${L.coin}文`, L.stone && `灵石${L.stone}`, L.herb && `药${L.herb}份`, L.ore && `矿${L.ore}`].filter(Boolean).join('、') || '两手空空';
// 中间各层：遇到什么
const V = (...l) => (r) => l[r() * l.length | 0];
const MID = [
  { t: '岔路', p: V([nar('路分了两条。一条有人走过的痕迹，一条没有。'), nar('有人走过的那条，痕迹只有去的，没有回的。')], [nar('前头分了岔。左边那条有风，右边那条没有。'), nar('右边的地上，有一串脚印走进去，很深，像背着重东西。')]), a: '走没人走过的那条', b: '跟着痕迹走，小心些', ok: '没人走过是有道理的：太窄，要侧着身子挤。挤过去之后，里头的东西没有人动过。', no: '走到一半，脚下是空的。你抓住了一截突出来的石头，东西掉下去一半。', safe: '痕迹尽头是一副骨架，靠墙坐着，手里还攥着一只空袋子。你绕过它，捡了它没来得及装的。' },
  { t: '守着的东西', p: V([nar('前头有活物。先听见的是呼吸，很慢，很沉，隔很久才有一下。'), nar('它睡着。它身子底下压着的东西在发亮。')], [nar('有一股腥气。地上的碎骨头，新的压着旧的。'), nar('它盘在最里头，没有动。它周围散着的东西，没有人敢来捡。')]), a: '趁它不动，从它身边抽出来', b: '只拿它身子外头散着的', ok: '你抽出来的时候它动了一下，没有醒。你退出十丈，才发觉自己一直没有换气。', no: '它醒了。你没有看清它的样子，只记得那一下有多重。', safe: '散在外头的不多。你一件一件捡，每捡一件，听一下那个呼吸。' },
  { t: '机关', th: '墓府', p: V([nar('地上的石板颜色有深有浅。深的那些，边缘磨得很光。'), nar('墙上有一排小孔，孔里是黑的。')], [nar('甬道两边各立着一排石俑，手里的东西都指着中间。'), nar('地上有一道很细的线，从这头拉到那头，落满了灰。')]), a: '快步冲过去', b: '一步一步试着走', ok: V('身后一阵密响，像下了一场很短的急雨。你回头，墙上钉了一排东西，离你最近的那支还在颤。', '你过去了，什么也没有响。回头看，那些机括早锈死了。你出了一身汗，是白出的。', '最后一步踩下去，脚底一沉。你扑出去的时候，身后的地面合上了。'), no: '你慢了半步。那半步的代价留在了你的肩上。', safe: '你试了半个时辰。走过去之后，才发现最后那一段怎么踩都没事。' },
  { t: '先来的人', cast: 1, p: V([nar('前头有火光。有人比你先到，正蹲在地上分东西。'), say('n1', '见者有份。可你来晚了，份子就小些。你说呢？', '笑')], [nar('有人坐在路当中，面前摆着几样刚挖出来的东西，像在等人。'), say('n1', '往里的路我探过了。你出个价，我告诉你哪一步不能踩。')]), a: '动手，东西全要', b: '认他的规矩，拿小的那份', ok: V('他没有想到你真敢动手。他走的时候没有回头，东西一样也没带走。', '三招。他把东西往地上一倒，说：算我今天没看黄历。', '他先拔的刀，也是他先松的手。'), no: '他不是一个人。暗处还有两个。', safe: '他分得很公道，公道得让你疑心。出了那段路你把东西数了三遍，没有少。' },
  { t: '塌方', th: '矿墓', p: V([nar('头顶落下来一撮土。然后是一块拳头大的石头。'), nar('来路还通着。往里那一段，顶上的撑木已经弯成了弓。')], [nar('这一段的顶是后来人拿碎砖补的，补得很潦草。'), nar('你走了三步，听见头顶有东西在慢慢地裂。')]), a: '抢在塌之前冲过去', b: '撑一根木头再过', ok: '你过去之后它才塌的。来路只剩一条缝，回头得侧着身子挤。', no: '它塌得比你快。你被埋到了腰，把自己挖出来用了很久。', safe: '那根木头撑了一炷香。够你过去，也够你回头把落在后头的那只袋子拖过来。' },
  { t: '遗骸', p: V([nar('角落里蜷着一个人，死了很久了。衣服是好料子，鞋底几乎没有磨过。'), nar('他怀里抱着一只包袱，抱得很紧。')], [nar('有个人面朝下趴着，一只手往前伸，离一只滚开的包袱只差一尺。'), nar('他背上没有伤。他是自己走到这里，走不动的。')], [nar('石头底下压着一个人，只露出半个身子和一只攥紧的手。'), nar('手里攥着的东西，从指缝里透出一点光。')]), a: '把他的东西取过来', b: '翻翻他身边的零碎，不动他', ok: V('包袱里是他没舍得用的。最底下压着一张平安符，折得很小。', '东西不多，样样都是挑过的。有一本记账的小册子，最后一页只写了一个“欠”字。', '里头有一只扁匣，匣盖上刻着一个你不认得的姓。'), no: '那东西一动，他身子底下压着的也动了。那是他死之前给后来的人留的。', safe: '他身边有一只水囊，一把断了的刀，还有几样零碎。你拿了零碎，把刀摆在他手边。' },
  { t: '暗水', th: '山矿境', p: V([nar('路被水截断了。水是黑的，看不出深浅，听得见底下有东西在流。'), nar('对岸的石头上，摆着前人留下的一只竹筐，筐里的东西没有烂。')], [nar('往前是一道涧，涧上横着一根倒了的树，树皮上全是青苔。'), nar('树那头的石缝里，有东西在反光。')]), a: '直接蹚过去', b: '绕远，找浅的地方', ok: '水只到胸口，冷得像刀。你上岸的时候牙在打战，手里的东西一样没丢。', no: '水比看上去急。你被冲出去一截，抓住石头的时候，背上的东西已经散了一半。', safe: '你绕了大半个时辰。浅的地方过去，只够得着筐边上那一点。' },
  { t: '瘴气', th: '山境', p: V([nar('前头起了雾。雾是贴着地走的，颜色发青，草叶沾上就卷了边。'), nar('雾那头长着的东西，一看就不是外头能有的。')]), a: '憋一口气冲进去采', b: '等风把雾吹薄了再去', ok: '一口气将将够。你退出来的时候眼前发黑，蹲了很久才站得起来。', no: '你多贪了一把。那一口气没有憋住。', safe: '你等到后半晌。风来了一阵，只够你采最近的那几株。' },
  { t: '壁上的字', th: '墓府矿', p: V([nar('壁上有人拿刀尖刻了一行字：左三步，下有物。字口还新。'), nar('底下另有一行，是另一个人的笔迹：别信。')], [nar('有人用炭在壁上写了一行：往右，有货。'), nar('底下被另一个人拿石头划了一道，划得很深，像是骂人。')]), a: '信头一行，照着去找', b: '不信，照自己的路走', ok: V('头一行是真的。东西埋得不深，埋的人大概打算回来取，没能回来。', '是真的。你挖出来的时候想，写第二行的那个人，大概是自己没找着。'), no: '第二行才是真的。头一行是留给贪心的人的。', safe: '你照自己的路走，只捡到些别人看不上的。回头再看那两行字，还是分不出哪行真。' },
  { t: '求救的人', cast: 1, p: V([nar('暗处有人在喊，声音已经哑了。是个腿上带伤的，靠着壁坐着。'), say('n1', '带我出去。里头的路我走过一半，我告诉你哪里有东西。', '悲')]), a: '带着他往里走，让他指路', b: '给他水和干粮，自己走', ok: V('他指的路是对的。出来的时候你背着他，他背着你们两个人的东西。', '他没有骗你。到了地方他说：拿吧，我这条腿是替它折的，我不要了。', '他记得每一处拐弯。分东西的时候，他只要了够抓药的那一点。'), no: '他指的路是对的，可他走不快。出事的时候，你得先顾他。', safe: '他接了水，没有再求。你走出很远，还听得见他在数自己的呼吸。' },
  { t: '陷坑', th: '山墓矿', p: V([nar('地上有个坑，是塌出来的，一丈多深。坑底有东西，还有一副摔断的梯子。'), nar('坑壁是松的，一碰就往下掉土。')]), a: '顺着坑壁下去', b: '拿绳子拴个钩，慢慢钓', ok: '下去容易。上来的时候你把东西先扔上去，再一寸一寸地爬。', no: '坑壁在你脚下散了。你是摔下去的。', safe: '钓了半天，钓上来两样小的。大的那件太沉，钩子吃不住。' },
  { t: '封着的门', th: '府墓境', p: V([nar('一扇石门，门缝里透着一层薄光，时明时暗，像人在喘气。'), nar('门槛前落着几片烧焦的衣角，是前头的人留下的。')]), a: '趁它暗的那一下硬闯', b: '数清它明暗的间隔，等最长的那一回', ok: '你闯过去的时候后背一烫。回头看，门上的光又亮了，比刚才还亮。', no: '你算早了一息。那层光落在身上，像被烙了一下。', safe: '你数了三十七回。最长的那一回，只够你探进半个身子，捞到门后头最近的东西。' },
  { t: '崖缝', th: '山', p: V([nar('崖缝里挂着一窝野蜂，有磨盘大。蜂窝底下的石台上，长着你要的东西。'), nar('地上有只烂了的斗笠，斗笠上全是小洞。')]), a: '点一把湿柴熏了它', b: '只采石台边上够得着的', ok: '烟一起，蜂就乱了。你采完才发觉，袖子上趴着三只，没有蜇。', no: '风向变了。烟往你这边来，蜂也往你这边来。', safe: '边上的不多，成色也差些。你采的时候一直听着头顶的嗡嗡声。' },
  { t: '半车矿', th: '矿', p: V([nar('朽了的轨道上停着一辆矿车，装着半车没来得及运走的东西。'), nar('轨道往外是下坡。车轮底下垫的那块石头，已经裂了。')]), a: '把垫石踢开，连车推出去', b: '只背走背得动的', ok: '车一路响着冲到了洞口。你跟在后头跑，到头的时候它翻了，东西撒了一地，一样没少。', no: '车比你快。它在拐弯的地方翻了，把你带倒，半车东西埋进了碎石里。', safe: '你挑了成色最好的几块。走出去十几步又回头看了一眼那辆车。' },
];
// 演出：每种遭遇进场、得手、失手、稳妥各有动作，不站桩
const A = (...x) => x.map((q) => typeof q === 'string' ? ['act', 'me', q] : q), HIT = [['shake'], ['fx', 'blood', 'me'], ['act', 'me', 'hurt']];
const STG = {
  岔路: { pre: A(['move', 'me', 'C', 'sneak'], 'think'), ok: A(['move', 'me', 'L', 'sneak'], 'hold'), no: [['move', 'me', 'L', 'walk'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'collapse']], safe: A(['move', 'me', 'B', 'sneak'], 'kneel', 'hold') },
  守着的东西: { pre: A('cower'), ok: A(['move', 'me', 'b1', 'sneak'], 'kneel', 'hold', ['act', 'b1', 'sit'], ['wait', .5], ['act', 'b1', 'sleep'], ['move', 'me', 'X0', 'sneak']), no: [['move', 'me', 'b1', 'sneak'], ['act', 'me', 'kneel'], ['act', 'b1', 'idle'], ['shake'], ['move', 'b1', 'me', 'run'], ...HIT, ['move', 'me', 'X0', 'run']], safe: A(['move', 'me', 'b1', 'sneak'], 'kneel', 'hold', ['wait', .5], 'hold') },
  机关: { pre: A(['move', 'me', 'C', 'sneak'], 'point'), ok: [['move', 'me', 'L', 'run'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'guard']], no: [['move', 'me', 'L', 'run'], ...HIT], safe: A(['move', 'me', 'C', 'sneak'], 'kneel', ['move', 'me', 'L', 'sneak']) },
  先来的人: { pre: [['move', 'me', 'C', 'walk'], ['act', 'n1', 'sit'], ['act', 'me', 'guard']], ok: [['act', 'me', 'draw'], ['act', 'me', 'slash'], ['fx', 'dust', 'n1'], ['act', 'n1', 'cower'], ['move', 'n1', 'OUT', 'run']], no: [['act', 'me', 'draw'], ['act', 'n1', 'slash'], ...HIT], safe: [['act', 'n1', 'throw'], ['fx', 'coin', 'me'], ['act', 'me', 'hold']] },
  塌方: { pre: [['fx', 'dust', 'me'], ['act', 'me', 'shield'], ['shake']], ok: [['move', 'me', 'L', 'run'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'hold']], no: [['move', 'me', 'L', 'run'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'collapse']], safe: A(['move', 'me', 'B', 'sneak'], 'hold') },
  遗骸: { pre: A(['move', 'me', 'C', 'walk'], 'kneel'), ok: A('hold', 'think'), no: [['act', 'me', 'hold'], ['fx', 'dark', 'me'], ...HIT], safe: A('bow', 'kneel', 'hold') },
  暗水: { pre: A(['move', 'me', 'C', 'walk'], 'point'), ok: A(['move', 'me', 'L', 'slow'], 'cough', 'hold'), no: [['move', 'me', 'L', 'slow'], ['shake'], ['act', 'me', 'collapse']], safe: A(['move', 'me', 'B', 'sneak'], 'kneel') },
  瘴气: { pre: A(['move', 'me', 'C', 'sneak'], 'cough'), ok: A('shield', ['move', 'me', 'L', 'run'], 'hold'), no: [['move', 'me', 'L', 'run'], ['fx', 'dark', 'me'], ['act', 'me', 'cough'], ['act', 'me', 'collapse']], safe: A('sit', ['wait', .6], ['move', 'me', 'L', 'sneak']) },
  壁上的字: { pre: A(['move', 'me', 'C', 'walk'], 'read'), ok: A('point_up', ['move', 'me', 'L', 'walk'], 'hold'), no: [['move', 'me', 'L', 'walk'], ...HIT], safe: A('read', 'think', 'hold') },
  求救的人: { pre: [['move', 'me', 'C', 'walk'], ['act', 'n1', 'collapse'], ['act', 'me', 'kneel']], ok: [['act', 'me', 'carry'], ['act', 'n1', 'point'], ['act', 'me', 'hold']], no: [['act', 'me', 'carry'], ['act', 'n1', 'stab'], ...HIT], safe: [['act', 'me', 'throw'], ['act', 'n1', 'bow'], ['move', 'me', 'L', 'walk']] },
  陷坑: { pre: A(['move', 'me', 'C', 'sneak'], 'kneel'), ok: A('jump', ['move', 'me', 'L', 'run'], 'hold'), no: [['act', 'me', 'jump'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'collapse']], safe: A(['move', 'me', 'B', 'sneak'], ['move', 'me', 'L', 'sneak']) },
  封着的门: { pre: A(['move', 'me', 'C', 'walk'], 'palm'), ok: [['act', 'me', 'hammer'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'hold']], no: [['act', 'me', 'hammer'], ['fx', 'dark', 'me'], ...HIT], safe: A('think', 'kneel', 'hold') },
  崖缝: { pre: A(['move', 'me', 'C', 'walk'], 'point_up'), ok: A('jump', ['wait', .5], 'hold'), no: [['act', 'me', 'jump'], ['shake'], ['act', 'me', 'collapse']], safe: A('kneel', 'hold') },
  半车矿: { pre: A(['move', 'me', 'C', 'walk'], 'think'), ok: A('carry', ['move', 'me', 'B', 'slow']), no: [['act', 'me', 'carry'], ['shake'], ['fx', 'dust', 'me'], ['act', 'me', 'hurt']], safe: A('kneel', 'hold') },
};
const FLAV2 = { 寻: ['有一截断了的红头绳，系在一根石笋上，颜色早褪尽了。', '壁上的道道到这里换了一种划法，像是换了一只手。', '角落里有只豁了口的碗，碗底刻着半个字。'], 仇: ['这里的石头上有一块磨刀磨出来的凹痕。', '有人在这里住过很久，墙上被烟熏黑了一人高。', '地上钉着一根桩子，桩子上的绳结你见过。'], 图: ['这一处同图上不一样：多了一道门。', '壁上有人拿朱砂描过同一幅图，描到一半停了。', '图上到这里就断了。往下是你自己的路。'], 债: ['石缝里塞着一只空药瓶，瓶塞是拿布条拧的。', '有一副用树枝绑的担架，靠墙立着。', '壁上另有一行炭字，写的是一个数，后头跟着“还剩”两个字。'] };
const HELP = { kit: ['火把换到第二根了。', '你把绳子在石头上多绕了一道。', '干粮还剩一半，水还够。', '你拿炭在壁上画了个箭头，朝外。', '绳子放到头了，你换了第二捆接上。', '你把湿了的火折子收起来，摸出备着的那一只。'], hire: ['带路的拿棍子敲了敲前头的地，摇了摇头，换了一边走。', '带路的蹲下去闻了闻风，说：这一段快些过。', '带路的在壁上做了个记号，是给回头路留的。', '带路的忽然站住，竖起一根指头。过了十几息，他才又迈步。', '带路的把火把换到左手，右手一直按在腰间的短刀上。', '带路的回头数了数人，又数了一遍，才往下走。', '带路的说，这地方他来过三回，回回不一样。', '带路的不肯走中间，贴着壁，叫你也贴着。', '带路的捡起一块碎石往前扔，听了听回声。'], mate: ['同来的人替你举着火，手很稳。', '同来的人走在后头，一步不落。', '同来的人忽然拉了你一把。你方才那一步，再迈就空了。', '同来的人在岔口蹲下，摸了摸地上的土，朝左边点了点头。', '同来的人把水囊递过来，自己没有喝。', '同来的人低声数着步子，数到一百，又从头数。'] };
const FLAV = { 寻: ['石壁上有人用石子划过道道，一道一道，像在数日子。', '地上有一只很小的鞋印，早就干了。', '壁脚下垒着三块石头，是小孩子搭灶的样子。'], 仇: ['壁上有刀砍过的旧痕。砍的人个子不高。', '你认得这里的一种气味。很多年前闻过。', '地上有烧过纸的灰，灰是分三堆烧的。'], 图: ['这一段的走向，同图上画的分毫不差。', '图上在这里点了一个墨点。你低头看，脚下果然有一道刻痕。', '图上这一处被人用指甲划过，划的人大概也在这里犹豫过。'], 债: ['有人在这里歇过脚，石头垒的灶还在。', '灶边压着半截草绳，打的是背人用的那种结。', '壁上有人拿炭写了一个日子，底下画了一横，像记着救了一个。'] };
// 一趟一个故事：口子上起头，第二层见真章，选了什么，最里头和出来的时候各有回应
const TALES = [
  { t: '壁上的正字',
    hook: [nar('口子里头的壁上，有人拿炭画着正字。一道一道，画到第七个，没有画完。'), nar('炭条还搁在底下的石头上，没有受潮。')],
    turn: { t: '躲着的人', cast: '躲在里头的账房', age: 45, play: [['act', 'n2', 'cower'], ['move', 'me', 'n2', 'sneak'], nar('他缩在一道石缝里，膝上摊着一本账，账页叫汗浸得发软。'), say('n2', '外头是不是有人问起我？问的人，是不是提着棍子？', '惊'), nar('他没有等你答。他把账本合上，又打开，像是不知道该拿它怎么办。')],
      ch: [{ k: 'hide', t: '留些干粮，出去只当没见过', add: 0, play: [['act', 'me', 'throw'], ['act', 'n2', 'bow'], say('n2', '账是真的。就因为是真的，他们才要找我。')] },
        { k: 'sell', t: '记下这道石缝，出去领赏', om: '外头有人悬着赏', add: 0, play: [['act', 'me', 'think'], nar('你什么也没有说，只多看了一眼石缝上头那块像马鞍的石头。他看见你在看。')] },
        { k: 'book', t: '问他要那本账', om: '捏在手里，是个把柄', add: .2, play: [['act', 'me', 'point'], ['act', 'n2', 'hold'], nar('他抱了一会儿，递过来了。他说：拿走也好。它在我手里，我睡不着。')] }] },
    after: { hide: '你包袱里的干粮少了一半。往里走，脚步倒轻了些。', sell: '那块像马鞍的石头，你走出很远还记得它的样子。', book: '那本账贴着你的胸口，纸是潮的。' },
    end: { hide: ['你想起石缝里那个人，这会儿该把干粮吃到第二块了。'], sell: ['你算了算赏钱，又算了算这一趟的出息。差不多。'], book: ['账本里夹着一张小孩子画的画，画的是一个人打算盘。'] },
    out: { hide: { fx: { rep: 2, mood: 3, trump: { k: '情', n: '躲债账房的一句话' } }, play: [nar('口子外果然有两个提棍子的。问你里头见没见着人。你摇了摇头。'), nar('过了半个月，有人往你门缝里塞了一张纸，上头只有一行字：往后要查谁的账，言语一声。')] },
      sell: { fx: { coin: 90, mood: -5 }, play: [nar('你说了那块像马鞍的石头。提棍子的数了钱给你，数得很痛快。'), nar('他被拖出来的时候，没有看你。他一直在回头看那面画着正字的壁。')] },
      book: { fx: { trump: { k: '柄', n: '一本真账' } }, play: [nar('口子外有两个提棍子的。你没有理他们。'), nar('账本你夜里翻了一遍。里头的名字，有三个是你在街上要让路的。')] } } },
  { t: '认路的狗',
    hook: [['beast', 'b2', '犬', 'X1'], nar('一条瘦狗蹲在口子上。见你来，它站起来往里走了几步，回头等你。'), nar('你不走，它也不走。')],
    turn: { t: '狗停下的地方', play: [['beast', 'b2', '犬', 'C'], ['move', 'me', 'C', 'walk'], nar('狗带你绕过了两处你自己不会走的岔口，在一具遗骸跟前趴下了。'), ['act', 'me', 'kneel'], nar('遗骸的手搭在一只小包上。包不大，系得很紧。狗把下巴搁在那只手上。')],
      ch: [{ k: 'bury', t: '连包一起埋了', add: 0, fx: { mood: 3 }, play: [['act', 'me', 'hammer'], ['act', 'me', 'bow'], nar('你没有解那只包。土盖上去的时候，狗在旁边看着，没有叫。')] },
        { k: 'take', t: '包拿走，人埋了', add: .7, play: [['act', 'me', 'hold'], ['act', 'me', 'hammer'], nar('你解开那只手，比你想的容易。狗看着你，尾巴停了。')] },
        { k: 'lead', t: '埋了人，唤狗跟你走', add: 0, play: [['act', 'me', 'hammer'], ['act', 'me', 'wave'], nar('你唤了它两声。它站起来，又回头看了看那堆新土。')] }] },
    after: { bury: '狗没有跟来。你往里走，身后很安静。', take: '那只小包系在你腰上。狗跟了你一段，隔着十来步。', lead: '狗走在你前头，遇到岔口就停下来等你。' },
    end: { bury: ['你想，它大概还趴在那里。'], take: ['你解开小包看了一眼：一把梳子，半块饼，几粒碎银。'], lead: ['狗在最里头转了一圈，打了个喷嚏，像是说：就这些。'] },
    out: { bury: { fx: { rep: 2 }, play: [nar('出来的时候，狗在口子上等你。它闻了闻你的手，又往里去了。'), nar('它还要守着。')] },
      take: { fx: { mood: -3 }, play: [nar('狗跟到口子上就停了。你走出很远回头，它还蹲在那里，看的是你腰上那只包。')] },
      lead: { fx: { mood: 6, th: ['从洞里带回来一条认路的狗'] }, play: [['beast', 'b2', '犬', 'X1'], nar('狗跟着你出了口子，在日头底下站了一会儿，眯起了眼。'), nar('它跟你回了家。头三天不肯进屋，就睡在门槛外头。')] } } },
  { t: '两条布', 
    hook: [nar('口子上插着两把刀。一把刀柄上系着红布，一把系着青布。'), nar('刀底下压着一行字：谁先摸到底，谁赢。输的，把名字留下。')],
    turn: { t: '青布', cast: '断了腿的刀客', age: 29, play: [['act', 'n2', 'sit'], ['move', 'me', 'n2', 'walk'], nar('系青布的那个坐在地上，一条腿拿刀鞘和布条捆着，捆得很在行。'), say('n2', '系红布的往里去了。我去不了了。'), ['act', 'n2', 'hold'], say('n2', '你替我走到底，把这条布系在最里头。不用你赢，我只是不想把名字留在这里。')],
      ch: [{ k: 'tie', t: '接过青布', add: 0, play: [['act', 'me', 'hold'], nar('布是旧的，洗过很多回。他松手的时候，手指在布上多留了一下。')] },
        { k: 'no', t: '不掺和别人的赌', add: .2, play: [['act', 'me', 'refuse'], ['act', 'n2', 'laugh'], say('n2', '也对。换了我，我也不接。', '笑')] },
        { k: 'help', t: '先把他弄出去', om: '这一趟到此为止', out: 1, add: .4, fx: { rep: 2 }, play: [['act', 'me', 'carry'], nar('他比看上去沉。一路上他都在回头看往里去的那条道。')] }] },
    after: { tie: '青布缠在你手腕上。你走得比平日快，自己也不知道为什么。', no: '身后传来磨刀的声音，很慢，一下一下。' },
    end: { tie: ['最里头的石笋上已经系着一条红布。红布底下没有人，只有一只鞋。你把青布系在了它旁边。'], no: ['最里头的石笋上系着一条红布。红布底下没有人，只有一只鞋。'] },
    out: { tie: { fx: { rep: 3, trump: { k: '情', n: '青布刀客的一句话' } }, play: [nar('他问你系上了没有。你说系上了，红布也在，人不在。'), nar('他很久没有说话。后来他说：那就是谁也没有赢。这样好。')] },
      no: { fx: {}, play: [nar('他还坐在那里磨刀。你过去的时候，他没有抬头。'), nar('口子上那两把刀，系青布的那一把，叫人拔走了。')] },
      help: { fx: { trump: { k: '情', n: '青布刀客的一句话' } }, play: [nar('出了口子，他自己把青布从刀上解下来，烧了。'), nar('他说：名字我留下了，在你这里。往后用得着，来找。')] } } },
  { t: '够不着的草', th: '山',
    hook: [nar('山口有个妇人，见人就问：见没见着一种叶背发白的草。'), nar('没有人见过。她问完一个，就往里多走一段。')],
    turn: { t: '崖边', cast: '采药的妇人', age: 33, pos: 'X5', play: [['act', 'n2', 'kneel'], ['move', 'me', 'n2', 'run'], nar('她先到了。她半个身子探在崖外头，一只手抠着石缝，另一只手离那株草还差一拃。'), say('n2', '别拉我。拉我，草就掉了。', '惊'), nar('石缝里的土，正一点一点地往下漏。')],
      ch: [{ k: 'pull', t: '拉她上来', add: 0, play: [['act', 'me', 'hold'], ['shake'], ['act', 'n2', 'weep'], nar('她上来了。草叫她蹬下去的碎石带着，一起掉了下去。很久没有听见声音。')] },
        { k: 'reach', t: '换你去够', om: '要挨一下', add: 0, fx: { hurt: { me: 3 } }, play: [['act', 'me', 'kneel'], ['shake'], ['fx', 'blood', 'me'], ['act', 'me', 'hold'], nar('你的胳膊比她长一拃。够到的时候，肋下在石棱上磕了一记狠的。草根带着土，是全的。')] },
        { k: 'watch', t: '守在旁边，等她自己够', add: .2, play: [['act', 'me', 'guard'], nar('你抓着她的脚踝。她又往外探了半寸。')] }] },
    after: { pull: '她跟在你后头，隔着很远，一句话也没有。', reach: '草在她怀里。她走路的时候，一只手一直护着胸口。', watch: '她够到了。手收回来的时候，少了一片指甲。' },
    end: { pull: ['最里头的石缝里，也有那种叶背发白的草。只有一株，还小，要等明年。'], reach: ['肋下那一记，这会儿才真的疼起来。'], watch: ['她那片指甲，大概还留在崖边的石缝里。'] },
    out: { pull: { fx: { rep: 1, mood: -2 }, play: [nar('山口上她站住了。她说：孩子等不到明年。'), nar('她又说：可孩子也不能没有娘。……多谢。这两个字，她说得很慢。')] },
      reach: { fx: { rep: 3, mood: 4, trump: { k: '情', n: '采药妇人的一个方子' } }, play: [nar('她给不出钱。她在你手心里写了一个方子，写一味，念一味。'), nar('她说：这是我娘家传下来的。往后有治不了的伤，照这个抓。')] },
      watch: { fx: { rep: 1 }, play: [nar('山口上她拿布缠着那根手指，朝你点了点头。'), nar('她没有谢你。她也没有怪你。')] } } },
  { t: '先走一步的人',
    hook: [nar('口子外有一堆没熄透的灰。灰边压着一张字条：哥，我先进去了。三天不出来，你别来找。'), nar('字条被露水打湿过，干了，又湿了。不止三天了。')],
    turn: { t: '字条', cast: '困在里头的后生', age: 19, play: [['act', 'n2', 'collapse'], ['move', 'me', 'n2', 'sneak'], nar('他靠壁坐着，一条腿压在石头底下，手边的火把早烧完了。'), ['act', 'me', 'kneel'], say('n2', '你不是我哥。……他没来，是不是？', '悲'), nar('他怀里那只袋子是满的。他没有松手，也没有藏。')],
      ch: [{ k: 'save', t: '撬开石头，背他出去', om: '这一趟到此为止', out: 1, add: .5, fx: { rep: 3, mood: 4 }, play: [['act', 'me', 'hammer'], ['shake'], ['act', 'me', 'carry'], nar('石头比看上去沉。他一路没有出声，只在过窄处的时候，把那条腿自己往里收了收。')] },
        { k: 'wait', t: '留下水和火，说回头来接', add: 0, play: [['act', 'me', 'throw'], ['act', 'n2', 'hold'], say('n2', '你要是不回来，我也不怪你。我哥也是这么说的。')] },
        { k: 'rob', t: '拿走他的袋子', om: '他拦不住你', add: 1.6, fx: { mood: -6 }, play: [['act', 'me', 'hold'], ['act', 'n2', 'weep'], nar('他没有抢。你走出很远，他还在喊一个名字。不是骂你，是在喊他哥。')] }] },
    after: { wait: '你一路留心记着回头的路。有人在等，路就得记得细些。', rob: '那只袋子在你背上，走一步，响一下。' },
    end: { wait: ['你想起第二层还坐着一个人。'], rob: ['背上那只袋子，比你自己的还沉。'] },
    out: { save: { fx: { trump: { k: '情', n: '那兄弟两个欠你的一条命' } }, play: [nar('口子外站着一个人，眉眼同他很像，脚边是三天的干粮渣。'), nar('那个人接过他，没有道谢。走出十几步，回过头来，朝你深深弯了一回腰。')] },
      wait: { fx: { rep: 3, mood: 5, trump: { k: '情', n: '那兄弟两个欠你的一条命' } }, play: [nar('回头路过第二层，他还在。你把石头撬开，背起他。他把那只袋子推到你怀里：说好的，不能叫你白回来。'), nar('口子外站着一个同他眉眼很像的人。那个人看看你，又看看他，蹲下去哭了。')] },
      rob: { fx: { hurt: { me: 5 }, mood: -4 }, play: [nar('口子上站着一个人，眉眼同里头那个很像，手里提着刀。他认得你背上那只袋子。'), ['shake'], ['fx', 'blood', 'me'], nar('他只砍了一刀，就丢下你往里跑了。他要先去找人。')] } } },
  { t: '守口子的老人', gate: '守口子的老人', age: 71,
    hook: [nar('口子边搭着一个草棚。棚里的老人没有拦你。'), say('n2', '进去的我不拦。只托你一件事：里头有块木牌，写着我儿子的名字。带出来，我给你磕头。')],
    turn: { t: '木牌', play: [['move', 'me', 'C', 'walk'], nar('不在最里头。这一层的壁龛里就有一块，旁边还有十几块。每块一个年份，都是同一只手刻的，都是同一个名字。'), ['act', 'me', 'read'], nar('最靠外的那一块，刻的是另一个名字。刻痕还新。你想了一下，那大概是老人自己的。')],
      ch: [{ k: 'take', t: '只带写他儿子名字的那一块', add: 0, play: [['act', 'me', 'hold'], nar('你挑了年份最早的一块。木头已经轻得像纸。')] },
        { k: 'all', t: '十几块全带上', om: '占地方，别的就背得少了', drop: 1, add: 0, play: [['act', 'me', 'kneel'], ['act', 'me', 'carry'], nar('你把它们一块一块码进背囊，把自己的东西腾出去一半。')] },
        { k: 'none', t: '一块不动，照原样摆着', add: .3, play: [['act', 'me', 'bow'], nar('你把碰歪的那一块扶正了。这是别人家的祠堂，只不过修在了地底下。')] }] },
    after: { take: '怀里那块木牌硌着你，像揣着别人的一句话。', all: '背囊里的木牌互相磕着，声音很轻。', none: '你回头看了一眼那排壁龛，灯照不到的地方，好像还有空着的格子。' },
    end: { take: ['最里头的角落里，有一把小孩子用的木刀，刀柄磨得很亮。他儿子进来的时候，大概只有十来岁。'], all: ['最里头的角落里，有一把小孩子用的木刀。你把它也收了。'], none: ['最里头的角落里，有一把小孩子用的木刀，刀柄磨得很亮。'] },
    out: { take: { fx: { rep: 3, coin: 60 }, play: [nar('老人接过木牌，摸了很久。他说：字是我刻的。我每年进去刻一块，刻到走不动为止。我只是想知道，还有没有人肯替我走这一趟。'), nar('他没有磕头。他把棚里攒的一串钱塞给你，手抖得厉害。')] },
      all: { fx: { rep: 4, mood: 3 }, play: [nar('老人一块一块地数，数到自己名字那一块，笑了：这块不用带出来，再过两年，它自己就用上了。'), nar('他把那块又递还给你：劳驾，下回谁进去，替我放回原处。')] },
      none: { fx: { mood: -3 }, play: [nar('你说没有找到。老人点点头：都这么说。'), nar('你走出很远回头看，草棚里的灯那一夜没有点。')] } } },
  { t: '另一伙人',
    hook: [nar('口子上有三个人的新脚印。两个大的，一个小的。小的那个，每一步都踩在大的脚印里。')],
    turn: { t: '另一伙人', cast: '带着孩子的汉子', age: 38, pos: 'X2', play: [['beast', 'b1', '狼', 'L'], ['move', 'me', 'C', 'run'], ['shake'], nar('两个大人一个半大孩子，被一头东西堵在死路里。汉子手里的刀只剩半截。'), ['act', 'n2', 'guard'], say('n2', '朋友！搭把手！东西我们一样不要！', '惊'), nar('那东西背对着你。它身后，往里的路是空的。')],
      ch: [{ k: 'help', t: '动手，帮他们', om: '要挨一下', add: .3, fx: { hurt: { me: 3 } }, play: [['act', 'me', 'draw'], ['move', 'me', 'b1', 'run'], ['act', 'me', 'slash'], ['move', 'b1', 'me', 'run'], ['shake'], ['fx', 'blood', 'me'], ['act', 'n2', 'slash'], ['act', 'b1', 'dead'], nar('它掉头的那一下落在你肩上。汉子的半截刀从它背后递了进去。孩子没有哭，一直攥着另一个大人的衣角。')] },
        { k: 'pass', t: '趁它顾着他们，绕过去往里走', add: 1.3, fx: { mood: -5 }, play: [['move', 'me', 'X4', 'sneak'], ['act', 'n2', 'guard'], nar('你贴着壁过去的。那个孩子看见了你。他没有喊。'), ['move', 'me', 'X5', 'sneak']] },
        { k: 'lure', t: '扔块石头引开它，叫他们自己跑', add: 0, play: [['act', 'me', 'throw'], ['shake'], ['move', 'b1', 'X5', 'run'], ['move', 'n2', 'X0', 'run'], nar('它追着声音去了。三个人从你身边跑过去，汉子跑过去的时候，往你手里塞了一样东西，你后来才看清是半块干饼。')] }] },
    after: { help: '肩上那一下还在疼。身后远远地有三个人的脚步声，不紧不慢地跟着。', pass: '身后没有声音了。你没有回头去听。', lure: '那半块干饼你没有吃，揣着。' },
    end: { help: ['那个孩子从后头挤上来，指着地上：我爹教过，左三右四，中间那块不能踩。'], pass: ['那样东西旁边，有一只小孩的鞋。是新的。'] }, bonus: { help: 1.6 },
    out: { help: { fx: { rep: 3, coin: 40, trump: { k: '情', n: '那一家三口的一句话' } }, play: [nar('出了口子，汉子把一包东西塞给你。你说，不是说一样不要么。他说：说的是里头的。这是外头的。')] },
      pass: { fx: { mood: -5 }, play: [nar('口子上，进去的脚印是三个人的。出来的，只有一大一小。')] },
      lure: { fx: { mood: 3, rep: 1 }, play: [nar('远处有炊烟，三个人影。那个孩子回头朝你这边看了很久，直到被大人拉走。')] } } },
  { t: '前主人的手记', th: '府墓境',
    hook: [nar('入口的石壁上嵌着一页石板，刻着字：余在此闭关，求一样东西。后来者若见余，莫扰。'), nar('再往里几步，又有一页：第七年。成了一半。妻来信，说孩子会走路了。余未回。')],
    turn: { t: '第三页', play: [['move', 'me', 'C', 'walk'], nar('一间石室。案上搁着一封没有拆的信，灰积了半寸。'), ['act', 'me', 'read'], nar('信旁边压着第三页：第十九年。信不敢拆。拆了，这十九年就要有个说法。')],
      ch: [{ k: 'read', t: '替他拆开', add: 0, play: [['act', 'me', 'hold'], ['act', 'me', 'read'], nar('信里只有一行：孩子问，爹长什么样。我说，同你一样。')] },
        { k: 'keep', t: '不拆，原样放回', add: .3, play: [['act', 'me', 'bow'], nar('你把信放回原处，连灰上的印子都对齐了。')] },
        { k: 'carry', t: '把信带上', add: 0, play: [['act', 'me', 'hold'], nar('信封上写着一个村名。字是女人的字，写得很用力。')] }] },
    after: { read: '那一行字跟着你往里走。', keep: '你走的时候没有回头看那张案。', carry: '信在你怀里，轻得像没有。' },
    end: { read: ['他坐在最里头，早成了枯骨。面前就是那样东西，成了。他至死没有看过那一行字。'], keep: ['他坐在最里头，早成了枯骨。面前就是那样东西，成了。'], carry: ['他坐在最里头，早成了枯骨。面前就是那样东西，成了。你把那封信摆在他膝上，没有拆。'] },
    out: { read: { fx: { mood: -2, xp: 8 }, play: [nar('出来以后有很长一段日子，你收到信，都是当天拆。')] },
      keep: { fx: { rep: 2 }, play: [nar('那封信还在案上。那地方总要有一样东西，是没有人动过的。')] },
      carry: { fx: { mood: 2 }, play: [nar('信封上的村名你后来打听过。那个村子四十年前就没有了。')] } } },
  { t: '带路的孩子', th: '山矿', gate: '口子上的孩子', age: 11,
    hook: [nar('口子上蹲着一个十来岁的孩子，脚边摆着一盏小得可怜的灯。'), say('n2', '三文钱，我带你走近路。我爹就是走这条路进去的。')],
    turn: { t: '近路', cast: '口子上的孩子', age: 11, pos: 'F', play: [['warp', 'n2', 'X0'], ['move', 'n2', 'X1', 'run'], ['move', 'me', 'n2', 'walk'], ['act', 'n2', 'point'], nar('孩子带的路又快又稳。到了一处，他站住了，不肯再走。'), say('n2', '我爹就到这儿。再往里，我没去过。'), nar('地上有一只旧背篓，篓里的东西压着一层灰。背带是断的。')],
      ch: [{ k: 'give', t: '背篓里的东西都给他，叫他回去', add: 0, fx: { rep: 2 }, play: [['act', 'me', 'kneel'], ['act', 'n2', 'hold'], nar('他抱着背篓站了一会儿，说：我娘一直说他是跑了。')] },
        { k: 'split', t: '背篓里的东西，同他平分', add: .7, play: [['act', 'me', 'kneel'], ['act', 'me', 'hold'], ['act', 'n2', 'hold'], nar('他分得很认真，一样一样比着大小。分完，他把那根断了的背带也要走了。')] },
        { k: 'wait', t: '叫他在这里等，回头带他出去', add: 0, play: [['act', 'me', 'point'], ['act', 'n2', 'sit'], say('n2', '我不怕黑。我爹怕。')] }] },
    after: { give: '没有人带路，这一段走得慢了。', split: '没有人带路，这一段走得慢了。', wait: '身后那盏小灯的光，拐过弯就看不见了。' },
    end: {},
    out: { give: { fx: { mood: 4 }, play: [nar('口子上，孩子还在。他把三文钱还给你：我娘说，不能两头都收。')] },
      split: { fx: { mood: 2 }, play: [nar('孩子已经走了。地上拿石子摆了一个箭头，指着出去的路。箭头边上，放着他那一半里成色最好的一块。')] },
      wait: { fx: { rep: 2, mood: 4 }, play: [nar('他还在原地，睡着了，怀里抱着那只空背篓。你把他背了出去。他在你背上醒过一回，叫了一声爹，又睡了。')] } } },
];
const mergeFx = (a = {}, b = {}) => { const o = { ...a, ...b, run: a.run }; if (a.hurt && b.hurt) o.hurt = { me: (a.hurt.me || 0) + (b.hurt.me || 0) }; else if (a.hurt) o.hurt = a.hurt; for (const k of ['rep', 'mood', 'coin', 'xp']) if (a[k] != null && b[k] != null) o[k] = a[k] + b[k]; if (!o.run) delete o.run; return o; };
// 一层戏
function room0(g, r, power, mainFn) { const R = g.run; if (!R) return null; const T = THEMES[R.k], P = R.prep === 'mate' ? myPow(g, power) + 6 + R.d * 3 : myPow(g, power) * (R.prep === 'kit' ? 1.2 : R.prep === 'hire' ? 1.45 : 1), last = R.at >= R.deep - 1, need = NEED[R.d] * (1 + R.at * .16) * (last ? 1.25 : 1), x = P / need, roll = (k) => P * k * (.7 + r() * .6) >= need, d = R.d;
  const gain = (k) => ({ coin: Math.round(COIN[d] * k * (.6 + r() * .7) * (1 + g.chars.me.realm * .8)), stone: Math.round(STONE[d] * k * (.5 + r()) * (1 + g.chars.me.realm * .5)), xp: Math.round(XP[d] * k), herb: R.k === '山' ? Math.round(2 * k + r() * 2) : 0, ore: R.k === '矿' ? Math.round(6 * k) : 0 });
  const hurtN = Math.max(3, 5 + d * 3 - (R.prep === 'kit' ? 4 : 0)), SKY = ['昼', '昼', '黄昏', '夜', '夜', '夜'][Math.min(5, (R.sk == null ? (R.sk = r() * 2 | 0) : R.sk) + R.at)], wu0 = !(g.chars.me.root && g.chars.me.root.length) && !g.chars.me.realm, empty = lootLine(R.loot) === '两手空空', out = { t: empty ? '空着手退出去' : `带着东西退出去（${lootLine(R.loot, wu0)}）`, fx: { run: { out: 1 } }, play: [nar(R.at ? '你记得来路。往回走的时候，每一步都比来时轻。' : '你在口子上站了一会儿，没有进去。')] };
  const WPS = ['X1', 'X2', 'X3', 'X5', 'X4'], wp = WPS[R.at % 5], wpB = WPS[(R.at + 2) % 5], IN_AT = ['墓', '矿', '府'].includes(R.k) ? 'cave' : T.at, INN = (R.n + '深处').slice(0, 8), BEAST = { 山: '虎', 墓: '白狐', 矿: '狼', 府: '鹤', 境: '白狐' };
  const comp = (() => { if (R.prep === 'hire') return { id: 'n3', job: '带路的', f: 0, age: 46, pos: 'F' }; if (R.prep === 'mate') { const c = R.mateOwn && Object.values(g.chars).find((q) => q.name === R.mateOwn && q.st === 'here'); if (c) return { id: c.id, pos: 'F' }; const fr = g.cast && g.cast.friend; return fr ? { id: 'n3', job: fr.job || '同伴', name: fr.n, f: fr.f ? 1 : 0, age: 30, cm: 'friend', pos: 'F' } : null; } if (R.main && g.main && g.main.st === 3 && g.main.rivalPick === 'ally' && g.cast) { const rv = g.cast.rival; return { id: 'n3', job: rv.job || '同路人', name: rv.n, f: rv.f ? 1 : 0, age: 30, cm: 'rival', pos: 'F' }; } return null; })(), cid = comp && comp.id;
  if (!R.main && !R.tale) { const seen = g.taleSeen || [], ok = TALES.map((t, i) => i).filter((i) => !TALES[i].th || TALES[i].th.includes(R.k)), ord = ok.map((i) => [hash(R.seed, i, 11) + (seen.includes(TALES[i].t) ? 2 + seen.lastIndexOf(TALES[i].t) : 0), i]).sort((a, b) => a[0] - b[0]); R.tale = { i: ord[0][1], f: '' }; g.taleSeen = [...seen.filter((x) => typeof x === 'string'), TALES[R.tale.i].t].slice(-12); }
  const TL = R.tale ? TALES[R.tale.i] : null, tf = R.tale ? R.tale.f : '', epi = TL && tf ? TL.out[tf] : null, leave = (c) => epi && c && c.fx && c.fx.run && (c.fx.run.out || c.fx.run.fail) && !c.fx.end ? { ...c, fx: mergeFx(c.fx, epi.fx), play: [...(c.play || []), ...epi.play] } : c, tn = (id, job, age, pos = 'IN') => [{ id, job, f: 0, age, pos }];
  if (TL && R.at === 1 && !last && !tf) { const U = TL.turn; return S(U.t, IN_AT, SKY, [...(U.cast ? tn('n2', U.cast, U.age, U.pos || 'L') : []), ...(comp ? [comp] : [])], [['warp', 'me', 'X0'], ...(cid ? [['warp', cid, 'X0'], ['move', cid, 'B', 'sneak']] : []), nar(`${R.n}，第二层。`), ...U.play], U.ch.map((c) => { const e2 = c.out ? TL.out[c.k] : null; return { t: c.t, om: c.om, fx: mergeFx({ run: { ...(c.out ? { out: 1 } : { go: 1 }), ...(c.add ? { add: gain(c.add) } : {}), ...(c.drop ? { drop: 1 } : {}), tale: c.k }, ...(c.fx || {}) }, e2 ? e2.fx : {}), play: [...c.play, ...(e2 ? e2.play : [])] }; }), `${R.n}第二层：${TL.t}`, INN); }
  if (last && R.main && mainFn) { const sc = mainFn(g, r, { at: T.at, gain, R }); if (sc) return sc; }
  if (last) { const win = roll(1 * ((TL && TL.bonus && TL.bonus[tf]) || 1)), die = !win && d >= 2 && x < .95 && r() < (d >= 3 ? .3 : .16), half = gain(1.4);
    const LP = [[T.last, T.prize], ...(T.lasts || [])][hash(R.seed, 9, 7) * (1 + (T.lasts || []).length) | 0]; return S('尽头', IN_AT, SKY, comp ? [comp] : [], [['warp', 'me', 'X0'], ...(cid ? [['warp', cid, 'X0'], ['move', cid, 'B', 'sneak']] : []), ['move', 'me', 'C', 'sneak'], nar(`${R.n}，最里头。`), nar(LP[0]), ...((TL && TL.end[tf]) || []).map((q) => nar(q)), ['act', 'me', 'think']],
      [leave({ t: `去取${LP[1]}`, om: `${odds(x)}${d >= 2 && x < .95 ? '，会死' : ''}`, fx: win ? { run: { add: gain(3.2), prize: 1, out: 1 } } : die ? { run: { fail: 1 }, end: `死在${R.n}` } : { run: { fail: 1 }, hurt: { me: hurtN + 4 } }, play: win ? [['move', 'me', 'L', 'sneak'], ['act', 'me', 'kneel'], ['fx', 'qi', 'me'], ['act', 'me', 'hold'], nar(pk(['它到了你手里。比看上去沉，也比看上去凉。', '你的手碰到它，它没有躲。周围那点声音一下子都停了。', '取下来的那一刻，你听见很远的地方有什么东西合上了。'], r)), nar(pk(['出去的路上你没有回头。回头也没有用，那地方已经空了。', '你把它贴身收好。出去的路，比进来时短。'], r))] : die ? [['move', 'me', 'L', 'sneak'], ['shake'], ['fx', 'dark', 'me'], ['act', 'me', 'collapse'], nar('你的手碰到它的那一刻，就知道自己算错了。')] : [['move', 'me', 'L', 'sneak'], ['shake'], ['fx', 'blood', 'me'], ['act', 'me', 'hurt'], nar('你没有拿到。你是爬出来的，身上原有的东西丢了一半。')] }),
        leave({ t: '只拿外头够得着的，不碰那样东西', om: '稳当，拿得少', fx: { run: { add: half, out: 1 } }, play: [['move', 'me', 'L', 'sneak'], ['act', 'me', 'kneel'], ['act', 'me', 'hold'], nar('你在它周围转了一圈，把能拿的拿了。走的时候你又看了它一眼。'), nar('你知道自己还会再来。')] }), leave(out)], `${R.n}最深处：取不取那样东西`, INN); }
  if (!R.seq) { const seen = g.dvSeen || [], ok = MID.map((m, i) => i).filter((i) => !MID[i].th || MID[i].th.includes(R.k)), ord = ok.map((i) => [hash(R.seed, i, 7) + (seen.includes(i) ? 1 : 0), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); R.seq = ord.slice(0, R.deep); g.dvSeen = [...seen, ...R.seq].slice(-11); }
  const M = MID[R.seq[R.at % R.seq.length]], first = !R.at, PP = M.p(r), okT = typeof M.ok === 'function' ? M.ok(r) : M.ok, fl = [...(R.at && HELP[R.prep] ? [nar(HELP[R.prep][((R.at - 1) + (R.seed || 0) * 2) % HELP[R.prep].length].replace('同来的人', R.prep === 'mate' ? (R.mateOwn || (g.cast && g.cast.friend.n) || '同来的人') : '同来的人'))] : []), ...(R.main && g.main && FLAV[g.main.k] ? [nar((g.main.st === 3 ? FLAV2 : FLAV)[g.main.k][R.at % 3])] : []), ...(R.main && first && g.main && g.main.st === 3 && g.main.rivalPick === 'ally' && g.cast ? [nar(`${g.cast.rival.n}比你先到，在口子上等着。${g.cast.rival.f ? '她' : '他'}没有说话，往里偏了偏头。`)] : [])], guide = R.prep === 'hire' && first ? [nar(['带路的走在前头，三步一停，停下来就拿棍子敲敲地。他不说话，只在该绕的地方拽一下你的袖子。', '带路的是个矮个子，进去之前先朝口子里拜了一拜。他说这是规矩，不是迷信。', '带路的先收了一半的钱，数完揣好，才点起火把。', '带路的话多，一路说到口子前，进去以后一个字也没有了。'][(R.seed || 0) % 4])] : R.prep === 'mate' && first && (R.mateOwn || g.cast) ? [nar(`${R.mateOwn || g.cast.friend.n}跟在你后头，把绳子的一头系在自己腰上。`)] : [], win0 = roll(1.1) && r() > (R.at ? .22 : .1) * (MIS[R.prep] ?? 1), safe0 = roll(1.7), weak = x < .75, g1 = gain(1), g2 = gain(.45), D0 = g.dvMet, D = M.cast && D0 && D0.owner === (g.meName || '') && g.day - D0.d > 8 ? D0 : null, nm0 = M.cast ? (D ? D.n : (R.metN = R.metN || {})[R.at] || (R.metN[R.at] = newName(0))) : '', cast0 = M.cast ? [{ id: 'n1', name: nm0, job: D ? D.job : pk(['独眼的散修', '挖坟的老手', '带刀的行商', '逃兵'], r), f: 0, age: D ? D.age : 30 + (r() * 25 | 0), pos: 'IN' }] : [], metFx = (how) => M.cast ? { met: { n: nm0, job: cast0[0].job, age: cast0[0].age, how, seen: D ? (D.seen || 0) + 1 : 0 } } : {}, again = D ? ({ saved: [nar(`火光照到脸上，你认出来了。是${D.n}，你从${D.site}里带出来的那个${D.job}。人比上回胖了些。`), say('n1', '是你。……上回那条命，我一直没有地方还。')], water: [nar(`那张脸你见过。${D.n}，在${D.site}里，你给他留过水和干粮。他还活着。`), say('n1', '那半袋水，我喝了三天。爬出来的时候，袋子我没有扔。')], robbed: [nar(`他抬头看见你，手先摸到了刀上。是${D.n}。在${D.site}，你把他的东西全拿走了。`), say('n1', '认得。上回的账，我没有忘。', '冷')], shared: [nar(`是熟面孔。${D.n}，在${D.site}同你分过东西的那个${D.job}。`), say('n1', '又是你。咱们两个的运气，像是拴在一根绳上的。', '笑')] }[D.how] || []) : [];
  if (D) R.metShown = 1; const kind = D && D.how !== 'robbed', win = win0 || !!kind, safe = safe0 || !!kind; const cast = [...cast0.map((q) => ({ ...q, pos: 'L' })), ...(first && TL && TL.gate ? tn('n2', TL.gate, TL.age, 'R') : []), ...(comp ? [comp] : [])], tl = TL ? (first ? TL.hook : tf && TL.after[tf] && R.at === 2 ? [nar(TL.after[tf])] : []) : [];
  return S(first ? '入口' : M.t, first ? T.at : IN_AT, SKY, cast, [['warp', 'me', 'X0'], ...(cid ? [['warp', cid, 'X0'], ['move', cid, wp, first ? 'walk' : 'sneak'], ['act', cid, 'point']] : []), ['move', 'me', cid || wp, first ? 'walk' : 'sneak'], ...(first ? [nar(`${R.n}。`), nar(pk(T.in, r)), ...guide.slice(0, 1)] : [nar(`${R.n}，第${'一二三四五'[R.at]}层。`)]), ...fl.slice(0, TL ? 1 : 2), ...tl, ...((STG[M.t] || {}).pre || []).filter((b) => !(b[0] === 'move' && b[1] === 'me')), ...(M.t === '守着的东西' ? [['beast', 'b1', BEAST[R.k] || '狼', wpB], ['act', 'b1', 'sleep']] : []), ...again, ...(D ? (M.t === '求救的人' ? [nar('这回靠着壁坐着的还是他，一条腿伸得很直。'), say('n1', D.how === 'robbed' ? '……你要是肯搭把手，上回的事，一笔勾了。' : '又叫你撞见了。里头的路我走过一半，这回还是那句话：我指路。', '悲')] : [nar('他面前摆着几样刚挖出来的东西，还没有来得及分。'), say('n1', D.how === 'robbed' ? '这回是你来晚了。怎么分，我说了算。' : '老规矩，见者有份。你的那一份，我不动。')]) : PP).flatMap((b, i) => i === 0 && cid ? [b, ['act', cid, pk(['point', 'guard', 'think', 'kneel'], r)]] : [b])],
    [leave({ t: M.a, om: odds(x * 1.1, R.prep, R.at), fx: win ? { run: { add: g1, go: 1, ...(M.t === '求救的人' ? metFx('saved') : M.t === '先来的人' ? metFx('robbed') : {}) } } : weak ? { run: { fail: 1 }, hurt: { me: hurtN } } : { run: { go: 1, drop: 1 }, hurt: { me: hurtN } }, play: [...((STG[M.t] || {})[win ? 'ok' : 'no'] || []), nar(win ? okT : M.no), ...(!win && cid ? [['move', cid, 'me', 'run'], ['act', cid, 'kneel']] : []), ...(!win && weak ? [nar('再往里，你走不动了。你是扶着墙退出来的。'), ['move', 'me', 'X0', 'slow']] : [])] }), leave({ t: M.b, om: x * 1.7 >= 1.35 ? '稳当，拿得少' : x * 1.7 >= .95 ? '勉强，拿得少' : '一样凶险，拿得还少', fx: safe ? { run: { add: g2, go: 1, ...(M.t === '求救的人' ? metFx('water') : M.t === '先来的人' ? metFx('shared') : {}) } } : { run: { fail: 1 }, hurt: { me: 2 } }, play: [...(safe ? (STG[M.t] || {}).safe || [] : [['act', 'me', 'think'], ['move', 'me', 'OUT', 'slow']]), nar(safe ? M.safe : '你试了几回，都过不去。这地方比你想的深。你退了出来，记下了它的样子。')] }), killT(g) && !win && /守着的东西|先来的人/.test(M.t) ? { t: `亮底牌：${killT(g).n}`, om: '用掉就没有了', fx: { run: { add: g1, go: 1 }, trumpUse: '杀' }, play: [['act', 'me', 'throw'], ['fx', 'bolt', 'me'], ['shake'], nar(`你把${killT(g).n}用在了这里。`), nar(/守着/.test(M.t) ? '它没有来得及站起来。你等到它不动了，才走过去。' : '那人倒下去的时候，手里的东西撒了一地。别的人看了看你的袖口，让开了。')] } : null, leave(out)], `${R.n}第${R.at + 1}层：${M.t}`, first ? R.n : INN); }
// 每一层的布景：同一处地方往里走，一层一个样，摆设跟着这一层的事
const DEEP = { 山: ['林', '竹', '崖', '洞', '雪'], 墓: ['坟', '洞', '屋:hall', '洞', '洞'], 矿: ['石', '洞', '洞', '洞', '洞'], 府: ['墟', '屋:hall', '屋:study', '洞', '坛'], 境: ['崖', '石', '坛', '雪', '洞'] };
const RPROP = { 岔路: ['sign', 'rock'], 守着的东西: ['crate', 'jar'], 机关: ['pillar', 'pillar', 'statue'], 先来的人: ['brazier', 'crate'], 塌方: ['rubble', 'rubble', 'rock'], 遗骸: ['straw', 'jar'], 暗水: ['rock', 'crystal'], 瘴气: ['rubble'], 壁上的字: ['stele'], 求救的人: ['straw', 'brazier'], 陷坑: ['rubble', 'sign'], 封着的门: ['pillar', 'pillar', 'altar'], 崖缝: ['rock', 'rock'], 半车矿: ['crate', 'crate', 'rubble'], 入口: ['sign'], 尽头: ['altar', 'brazier'] };
const GLOW = { 山: 0x9fd0a0, 墓: 0x8a9ad8, 矿: 0xffb060, 府: 0xa890ff, 境: 0x7fe8d0 }, LNAME = ['', '第二层', '第三层', '第四层', '第五层'];
export function roomSet(R, t, end) { const L = DEEP[R.k] || DEEP.山, at = Math.min(4, R.at || 0), kind = end ? (R.k === '府' ? '屋:hall' : R.k === '境' ? '坛' : '洞') : L[at], dk = Math.max(.62, 1 - at * .09);
  return { kind, seed: 1 + ((((R.seed || 1) * 31 + at * 977 + (end ? 5003 : 0)) >>> 0) % 2000000000), name: (R.n + (end ? '·最里头' : at ? '·' + LNAME[at] : '')).slice(0, 10), need: { props: [...(RPROP[t] || []), ...(end && R.k === '墓' ? ['tomb'] : end && R.k === '矿' ? [['crystal', [1]]] : [])], amb: [dk, dk, Math.min(1, dk + .06)], ...(at || end ? { glow: GLOW[R.k] } : {}), ...(t === '瘴气' ? { drift: 'fly', amb: [dk * .82, dk, dk * .8] } : {}) } }; }
// 结账：fx.run 由账本这边调
export function settle(g, f, T, gateK) { const R = g.run; if (!R || !f) return null; const L = R.loot; if (R.metShown) { R.metShown = 0; g.dvMet = null; } if (f.met && (f.met.seen || 0) < 2) g.dvMet = { ...f.met, owner: g.meName || '', site: R.n, d: g.day }; if (f.tale && R.tale) R.tale.f = f.tale; if ((f.out || f.fail) && !R.cut) { R.cut = 1; const k = R.prep === 'mate' && !R.mateOwn ? .5 : R.prep === 'hire' ? .9 : 1; if (k < 1) { for (const q of ['coin', 'stone', 'herb', 'ore']) L[q] = Math.floor(L[q] * k); } if (R.prep === 'mate' && R.mateOwn) { const c = Object.values(g.chars).find((q) => q.name === R.mateOwn); if (c && f.fail) c.hurt = (c.hurt || 0) + 5; } else if (R.prep === 'mate' && g.cast && g.cast.friend) { const fr = g.cast.friend; fr.met++; fr.log = [...fr.log, f.fail ? `同你去${R.n}，被挡了回来` : `同你去过${R.n}，东西对半分了`].slice(-4); } }
  if (f.add) for (const k of ['coin', 'stone', 'xp', 'herb', 'ore']) L[k] += Math.max(0, Math.round(f.add[k] || 0));
  if (f.drop) for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5);
  if (f.fail) { for (const k of ['coin', 'stone', 'herb', 'ore']) L[k] = Math.floor(L[k] * .5); f = { ...f, out: 1 }; }
  if (f.go && !g.dying && g.chars.me.hurt > 8) { T(g.chars.me.hurt > 16 ? '伤得太重，再往里是送死。你是一步一步挪出来的' : '带着这样的伤，里头是去不得了。你扶着壁退了出来，路记下了', 1); f = { ...f, go: 0, out: 1 }; }
  if (f.go && !g.dying) { R.at++; (g.arcs = g.arcs || []).unshift({ k: 'dv', a: null, b: null, st: 0, due: g.day, v: null }); return null; }
  if (f.out) { g.run = null; const res = { ...L, prize: f.prize ? R.k : '', n: R.n, d: R.d, days: 2 + R.at, gate: f.prize && (R.k === '境' || (R.k === '府' && g.chars.me.realm === 0)) ? gateK : '' }; const wu = !(g.chars.me.root && g.chars.me.root.length) && !g.chars.me.realm; T(f.fail ? `从${R.n}逃出来，${lootLine(L, wu)}` : `从${R.n}回来：${lootLine(L, wu)}`, !!f.fail); return res; }
  return null; }
export const DELVE_ARCS = { dv: null };

export function room(g, ...a) { const sc = room0(g, ...a); if (sc && g.run) sc.set = roomSet(g.run, sc.t, sc.t === '尽头'); return sc; }
