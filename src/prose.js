import { ORIGINS, OPENS } from './climb.js';
// 文气。开篇、起笔、度日的一句、回目、身后小传——让账本读起来像小说，而不是流水账。
// 这里全是本地现拼，不花 token；接通 AI 时，小传由它来写（一世只问一回）。
const pk = (l, r) => l[r() * l.length | 0], say = (id, t, m) => ['say', id, t, m || '平'];
const CN = '零一二三四五六七八九十';
export const cn = (n) => { n = Math.max(0, Math.round(n)); if (n <= 10) return CN[n]; if (n < 20) return '十' + CN[n - 10]; if (n < 100) return CN[n / 10 | 0] + '十' + (n % 10 ? CN[n % 10] : ''); if (n < 1000) return CN[n / 100 | 0] + '百' + (n % 100 ? (n % 100 < 10 ? '零' + CN[n % 100] : (n % 100 < 20 ? '一' : '') + cn(n % 100)) : ''); return String(n); };
// 母题：每一世暗暗跟着的一件东西。[初见, 平日的回响, 临终的回响]
export const MOTIFS = {
  灯: ['檐下挂着一盏旧灯，罩子裂了一道，谁也说不清是哪年挂上去的。', '夜里起风，檐下那盏灯晃了一夜，没有灭。', '檐下的灯还亮着。添油的人换过了几个，灯没有换。'],
  井: ['院里有口井，井绳磨得发亮，可见从前有人日日来打水。', '井水比上月浅了一尺。打水的人都没有说什么。', '井绳又磨细了一圈。往井里看的那张脸，已经不是来时的那张。'],
  伞: ['门后立着一把旧伞，伞骨断了一根，用麻线缠着。', '那把伞又被人借走了，还回来时，伞面上多了一个补丁。', '门后的伞还在。缠伞骨的麻线，早换成了别人的手艺。'],
  钥匙: ['灶台上压着一串钥匙，有一把配不上园里任何一把锁。', '那把不知开哪里的钥匙，你又拿出来看了一回。', '那把钥匙到底没有找到它的锁。你把它和别的钥匙串在了一起。'],
  信: ['抽屉里有一封没写完的信，只有一个称呼，墨早干了。', '抽屉里那封信，你添了一个字，又搁下了。', '那封信终究没有写完。纸已经黄了，称呼后面，还是空的。'],
  钟: ['山那边有座庙，早晚各敲一遍钟，传到这里只剩一点余音。', '这几日的钟敲得迟。有人说是老和尚病了。', '山那边的钟还在敲。敲钟的人，听说已经换到第三个了。'],
  秤: ['墙上挂着一杆老秤，秤星磨掉了两颗。', '那杆缺星的老秤，这几日用得勤。没有人说它不准。', '老秤还挂在墙上。缺的那两颗星，到底没有人去补。'],
  鞋: ['门槛边摆着一双旧布鞋，不是你的尺码，鞋尖朝着门外。', '门槛边那双鞋，不知谁给掸了灰，又原样摆了回去。', '那双鞋还在门槛边，鞋尖朝外。等的人没有回来，摆鞋的人也快走了。'],
  树: ['园角有一棵老树，半边枯了，半边还在发芽。', '老树枯的那半边，今年落了一只鸟，住下了。', '园角的老树又粗了一圈。枯的那半边，始终没有倒。'],
  船: ['河湾里系着一条没人要的小船，缆绳烂了一半。', '河湾那条船，不知被谁戽干了水，又系紧了些。', '河湾的船还系在那里。你始终没有解过那根缆。'],
  棋: ['石桌上刻着一副棋盘，有一局残棋，子是用石子摆的。', '石桌上那局残棋，不知被谁挪了一子。', '那局残棋摆到今天，还是没有人落最后一子。'],
  药香: ['屋里有一股洗不掉的药味，苦里带一点甜。', '连着几日晒药，街上的人说，隔着半条街就知道走到哪了。', '药味已经渗进了梁木。往后谁住进来，都要闻上很多年。'],
};
export const pickMotif = (x) => Object.keys(MOTIFS)[Math.floor(x * 12) % 12];
// 起笔：一句定景。只写看得见、听得见的，不写心情
const INK = [
  ['檐下的燕子又添了一窝。', '柳絮粘在湿了的井台上。', '雨下得很细，药圃里的土一夜之间松了。', '墙根的荠菜开了花，没有人舍得拔。', '河冰化尽了，水声隔着两条街也听得见。', '有人在远处的田里唱，听不清词。', '新茶上市，街上多了几分水汽。', '风是软的，晾着的衣裳半天不干。'],
  ['蝉从午时叫到日落。', '井水镇着一只瓜。', '晒场上的草药翻了两遍，苦味漫了半条街。', '雷在山那边滚了一阵，雨没有过来。', '夜里热得睡不着，各家都把竹床抬到了院里。', '河滩上的石头晒得发白。', '蚊烟点起来，一缕一缕地直着往上走。', '午后的街上只剩一条狗，躺在阴凉里。'],
  ['雁阵从屋脊上过去，叫了两声。', '枣树上只剩梢头几颗，够不着。', '新谷入仓，街上的麻雀多了起来。', '早起有霜，踩上去很响。', '桂花落了一地，没有人扫。', '山上的叶子一层一层红下来。', '晚上的风里有烧秸秆的气味。', '月亮很大，把晾衣绳的影子投在墙上。'],
  ['水缸里结了薄冰。', '雪压断了一根竹子，夜里响了一声。', '炭价又涨了，街上的人都把手笼在袖子里。', '屋檐的冰棱一夜长了三寸。', '天黑得早，酉时已经要点灯。', '腊肉挂在檐下，风一吹，轻轻碰着墙。', '雪后放晴，远山看得清清楚楚。', '灶膛里的火一直没有熄。'],
];
const INK_SKY = { 雨: ['雨从屋檐上挂下来，连成了线。', '雨下了一天，街上的石板亮得能照人。'], 夜雨: ['夜雨敲着瓦，一阵紧一阵慢。', '雨夜，远处只有一盏灯没有灭。'], 雪: ['雪落得没有声音。', '雪把路盖住了，只剩一行脚印。'], 夜: ['更鼓敲过了二更。', '月亮被云遮住一半。', '夜深了，只有虫声。'], 黄昏: ['日头落到了山脊上。', '炊烟一家一家升起来。', '归鸟一群一群地过。'] };
export const inkLine = (g, sky, season, r = Math.random) => { const L = [...(INK_SKY[sky] || []), ...(sky === '雪' || sky === '雨' || sky === '夜雨' || sky === '夜' ? [] : INK[season] || [])], seen = g.ink || [], c = L.filter((t) => !seen.includes(t)); if (!c.length) return ''; const t = pk(c, r); g.ink = [...seen, t].slice(-14); return t; };
// 度日：一晃几日，只留一个画面
const cn2 = (n) => n === 2 ? '两' : cn(n);
const WAYL = ['路边的界碑换了一种字。', '鞋底又薄了一层。', '前头的山看着近，怎么走还是那么远。', '路上的口音又换了一种。', '有一段路，前后半天没有遇见一个人。', '过了一座没有名字的桥。', '昨夜歇脚的那棵树，今早回头已经认不出是哪一棵。', '同路的人换了三拨，没有一个问过你的名字。', '雨把来时的脚印都冲平了。', '路过一处塌了的茶棚，灶里还有去年的灰。', '有人在岔口拿石头压了一张字条，不是留给你的。', '挑担的同你并排走了一程，到岔路各走各的，谁也没有回头。', '草鞋换了一双。旧的那双挂在路边树上，同别人的挂在一处。', '遇着一场白事，站在路边等队伍过完。', '水囊里灌的是一口不认得的井的水。', '风里有烧荒的味道。', '路边庙里的神像没有头，香炉里却有新灰。', '给一个问路的指了方向，指完才想起自己也是头一回走。', '赶上一阵过路的羊，在路当中站了一顿饭的工夫。', '天黑前数了数，这是今年睡过的第几种屋檐，没有数清。', '有个孩子跟着你走了半里地，被大人喊回去了。'];
export function restLine(g, n, season, r = Math.random) { if (g.way) return `${n >= 32 ? '一晃' + cn2(Math.round(n / 32)) + '年。' : n > 1 ? '又走了' + cn2(n) + '日。' : '又是一日。'}${(() => { const L = g.waySaid = g.waySaid || []; let i = r() * WAYL.length | 0; for (let k = 0; k < 9 && L.includes(i); k++) i = r() * WAYL.length | 0; L.push(i); if (L.length > 12) L.shift(); return WAYL[i]; })()}`; const M = MOTIFS[g.motif], img = M && r() < .22 && !g.motifSaid && (g.motifN = (g.motifN || 0) + 1) <= 3 ? (g.motifSaid = g.day, M[1]) : inkLine(g, '', season, r); if (g.motifSaid && g.day - g.motifSaid > 40) g.motifSaid = 0; return `${n >= 32 ? '一晃' + cn2(Math.round(n / 32)) + '年。' : n >= 6 ? (n >= 14 && n <= 18 ? '一晃半年。' : '一晃' + cn2(Math.round(n / 8)) + '季。') : n > 1 ? '一晃' + cn2(n) + '日。' : '又是一日。'}${img}`; }
// 回目：纪事里的一行，像章回而不像账
export const chapter = (i, note) => `第${cn(i)}回　${note}`;
// —— 开篇：每一世的第一场戏。没有序章，睁眼就在故事里 ——
const WHY = [
  ['叔父死在腊月里，留给你这片荒了的药园，和灶台底下一张地契。', '叔父生前从不提这片园子'],
  ['东家连夜走了，工钱没有结，只把园门的钥匙留在了你枕边。', '东家为什么连夜走'],
  ['你用身上最后一锭银子买下这里。卖主走得很急，连价也没有还。', '卖主走得那样急'],
  ['师父说下山三年就回。今年是第四年，园子还是你一个人守着。', '师父逾期未归'],
  ['那场大水之后，你顺着官道一直走，走到这里，走不动了。', '大水里走散的人'],
  ['这园子是赌桌上赢来的。输的人临走说：你会后悔的。', '输掉园子的人说你会后悔'],
  ['信上只有一行字：园子归你，别找我。没有落款。', '那封没有落款的信'],
  ['你是来讨一笔旧债的。欠债的人已经不在了，只剩这片园子抵账。', '欠债的人究竟去了哪里'],
  ['你在这里住了三天，一直没有人来赶。第四天，你开始拔草。', '这园子原先的主人'],
  ['那个人把园子托给你，说去去就回。那是去年秋天的事。', '说去去就回的那个人'],
];
const FIRST = [
  // 讨旧账的
  (g, r, he) => ({ n: { id: 'n1', job: pk(['牙人', '行脚商', '种子铺的伙计'], r), f: 0, age: 30 + (r() * 25 | 0), pos: 'IN' }, play: [['move', 'n1', 'C', 'walk'], say('n1', '这园子，换人了？'), ['act', 'n1', 'point'], say('n1', '前头那位在我这里赊过种子。十文，不多。'), ['nar', '他嘴里说着账，眼睛却一畦一畦地看那几块荒地，像在估价。']],
    ch: [{ t: '认下这笔账', cost: 10, fx: { coin: -10, rep: 3, axis: { xia: 1 } }, play: [['act', 'me', 'throw'], ['fx', 'coin', 'n1'], say('n1', '是个讲究人。往后要种子，来找我。', '笑'), ['move', 'n1', 'OUT', 'walk']] }, { t: '人走了，账也走了', fx: { axis: { xia: -1, wen: -1 } }, th: ['被你赖掉的那十文'], play: [say('me', '谁赊的，你找谁去。'), say('n1', '行。路还长，咱们慢慢走。', '冷'), ['move', 'n1', 'OUT', 'walk']] }, { t: '留他吃一顿饭', fx: { food: -2, rep: 1, mood: 2 }, play: [['act', 'me', 'wave'], ['act', 'n1', 'sit'], ['nar', '一顿饭的工夫，他把这条街上谁欠谁、谁恨谁，说了个遍。账的事，没有再提。']] }] }),
  // 无处可去的
  (g, r) => { const V = pk([['逃荒妇人', 1], ['老卒', 0], ['游方郎中', 0], ['货郎', 0], ['卖花女', 1], ['落第书生', 0]], r), ta = V[1] ? '她' : '他'; return { n: { id: 'n1', job: V[0], f: V[1], age: 18 + (r() * 40 | 0), pos: 'IN' }, play: [['move', 'n1', 'C', 'slow'], ['nar', `一个${V[0]}站在园门外，没有进来，也没有走。`], say('n1', '听说这园子换了主人。'), ['act', 'n1', 'bow'], say('n1', '我不要工钱。有口饭，有片瓦，就行。'), ['nar', `${ta}的包袱很小，结打得很紧。`]],
    ch: [{ t: '留下吧', fx: { join: ['n1'], love: { n1: 8 }, mem: { n1: '你没问我从哪里来' } }, play: [say('me', '东厢漏雨。你自己拣个不漏的角落。'), ['act', 'n1', 'bow'], ['nar', `${ta}把包袱放下了。放得很轻。`]] }, { t: '先做三天，看看再说', fx: { join: ['n1'], loyal: { n1: -4 }, axis: { xia: -1 } }, play: [say('me', '三天。合不合适，都看这三天。'), say('n1', '成。'), ['act', 'n1', 'sweep']] }, { t: '给两个馒头，请走', fx: { food: -1, axis: { wen: -1 } }, th: ['园门外那个没有留下的人'], play: [['act', 'me', 'hold'], ['move', 'n1', 'OUT', 'slow'], ['nar', `${ta}走出很远，回头看了一眼。看的不是你，是园子。`]] }] }; },
  // 送粥的邻人
  (g, r) => { const f = r() < .6 ? 1 : 0; return { n: { id: 'n1', job: f ? '邻家阿婆' : '隔壁的老木匠', f, age: 58 + (r() * 14 | 0), pos: 'IN' }, play: [['move', 'n1', 'C', 'walk'], ['act', 'n1', 'hold'], say('n1', '新来的？灶还没生火吧。'), ['nar', '一碗还烫着的粥，搁在了井沿上。'], say('n1', `${(g.lore && g.lore[1]) || '年成不好'}，日子都紧。这园子从前……算了，不说了。`)],
    ch: [{ t: '问从前怎么了', fx: { rep: 1 }, th: ['这园子从前出过事'], play: [say('me', '从前怎么了？'), ['act', 'n1', 'shake'], say('n1', '前头那位，也是一个人来的。', '悲'), ['move', 'n1', 'OUT', 'slow']] }, { t: '喝完，把碗洗了送回去', fx: { rep: 3, mood: 2 }, play: [['act', 'me', 'drink'], ['act', 'me', 'bow'], ['nar', '碗送回去的时候，隔着门，里头说：搁窗台上吧。']] }, { t: '请进来坐坐', fx: { mood: 3, rep: 1 }, play: [['act', 'me', 'wave'], ['act', 'n1', 'sit'], ['nar', '坐了一盏茶的工夫，你家里几口人、可曾婚配，都被问了个底掉。']] }] }; },
];
export function opening(g, r = Math.random) {
  const me = g.chars.me, M = MOTIFS[g.motif] || MOTIFS.灯, wi = r() * WHY.length | 0, OG = ORIGINS[g.org], W = OG && OG.why ? [OG.why(g), OG.th] : WHY[wi], F = pk(FIRST, r)(g, r), sky = pk(['昼', '黄昏', '昼', '雨'], r), L = g.book && g.book.cur, prev = L && L.life > 1; { const OP = OPENS[g.org] && (g.org !== 'fan' || r() < .7) ? OPENS[g.org] : null; if (OP) { const sc = OP.f(g, r); g.homeN = OP.home; return { ...sc, seed: 'open', th: OG.th ? [OG.th] : [], play: [['nar', `${g.meName}，${cn(me.age)}岁。`], ...sc.play], ch: sc.ch.map((c) => ({ ...c, play: [...(c.play || []), ['nar', OG.way ? '你没有要去的地方。往后的日子，就在路上算。' : `几天之后，你到了${OP.home}。往后的日子，从这里算起。`]] })) }; } } (g.arcs = g.arcs || []).push({ k: 'origin', a: null, b: null, st: 0, due: g.day + 30 + (r() * 45 | 0), v: { i: wi } });
  return { t: prev ? '又一世' : '初到', at: 'yard', sky, seed: 'open', cast: [F.n], note: '初到药园', th: [W[1]],
    play: [['nar', inkLine(g, sky, 0, r) || '风从园墙的缺口吹进来。'], ['nar', `${g.meName}，${cn(me.age)}岁${OG && OG.why ? '' : '，' + (/之人$|人$/.test(g.title) ? g.title : '原是个' + g.title)}。`], ['nar', W[0]], ['act', 'me', 'sweep'], ['nar', M[0]], ...F.play], ch: F.ch };
}
// —— 身后小传：一世过完，不报数字，只写这个人 ——
// 要紧的戏（长线、主线）演完，把选中的那一段里最后一句旁白记下来，小传就从这些句子里取
export function markScene(g, sc, ch) { if (!sc || !/^arc:|^open$|^fate$/.test(sc.seed || '')) return; const nar = [...(ch.play || [])].reverse().find((b) => b[0] === 'nar' && b[1]), t = nar ? String(nar[1]) : String(sc.note || ''); if (!t) return; if (sc.seed === 'open') { const w = sc.play.filter((b) => b[0] === 'nar')[2]; if (w) g.why = String(w[1]); return; } const fin = (x) => /[。！？”…—]$/.test(x) ? x : x + '。'; (g.marks = g.marks || []).push({ d: g.day, k: sc.seed.replace('arc:', ''), n: String(sc.note || sc.t || '').slice(0, 24), t: fin(t.slice(0, 70)), last: sc.seed === 'arc:self' && g.selfDone ? 1 : 0 }); if (g.marks.length > 14) g.marks.splice(1, 1); }
const CLOSE = ['后来的事，没有人记得了。', '园子后来换了几任主人，都说这里的土好。', '这些事，如今只剩街口的老人偶尔提起，说的也不全对。', '坟在哪里，如今没有人说得准。', '那口井还在用。打水的人不知道是谁挖的。', '县志里有一行提到这个名字，字写错了一个。', '门口那条路后来改了道，旧路上长了树。', ''];
const WANT3 = { 财: '想攒一份家业', 名: '想让人记住名字', 道: '想求长生', 安: '只想有个地方落脚', 仇: '一直在找一个人算账', 寻: '一直在找一个失散的人', 恩: '惦记着一笔没还的恩情', 游: '想把天下走一遍', 家: '想成个家', 权: '不想再看人脸色', 艺: '想把手艺做到头', 赎: '心里压着一桩旧罪' };
const WANT_END = { 财: ['末了是攒下了。钱串挂在梁上，够得着，却很少再去数。', '到头也没有攒够，差的那一点，一直差着。'], 名: ['后来方圆百里都知道这个名字。叫的人多了，听着反倒像在叫别人。', '名字到底没有传出这条街。'], 道: ['长生没有求到，只是比旁人多看了许多年的雪。', '长生的门，TA连门槛也没有摸到。'], 安: ['后来真有了一处地方，夜里不闩门也睡得着。', '住了一辈子，夜里还是和衣而卧。'], 仇: ['那个人后来找到了。账是怎么算的，没有旁人在场。', '那个人始终没有找到，账一直记着。'], 寻: ['失散的那个人，后来见着了一面。', '要找的人始终没有音讯。'], 恩: ['那笔恩情后来还上了。还的时候，对方已经不记得。', '那笔恩情欠到了最后。'], 游: ['该走的地方大半走到了，鞋穿坏了许多双。', '最远只到过邻县。'], 家: ['后来屋里添了碗筷，再后来又添了小的。', '碗柜里一直只有一副碗筷。'], 权: ['后来再没有人敢让TA靠边站。街上有人喊老爷，TA愣了一下才应。', '到老见了官差，还是先让到路边。'], 艺: ['那门手艺，TA做到了旁人挑不出毛病的地步。只有一处，TA自己至死觉得不对。', '手艺只算过得去，TA自己知道。'], 赎: ['那桩旧事，TA后来当着人说了出来。说完，天也没有塌。', '那桩旧事跟着TA进了土。'] };
const DEED = { origin: '', omen: '卦摊上有人给TA算过一句话，TA记了很多年', hunt: 'TA藏过一个被追的人，后来有人来查', feud: '手底下有两个人动过刀，这事闹到了TA跟前', past: '园里来过旧日的故人', court: 'TA同官府打过一场交道', elope: '身边有两个人趁夜走了', back: '下山的弟子后来回来过一趟', rival: '同行里有人同TA较过劲', tax: '官府加过一回捐，TA的名字也在单子上' };
export function bioLocal(g, end, r = Math.random) {
  const me = g.chars.me, ta = me.f ? '她' : '他', T = (t) => { let s = String(t || '').replace(/TA/g, ta); const i = s.indexOf('你'); if (i > 0 && /[他她]/.test(s.slice(Math.max(0, i - 8), i))) s = s.slice(0, i) + (g.meName || ta) + s.slice(i + 1); return s.replace(/你/g, ta); }, from = g.lifeDay || 0, M = MOTIFS[g.motif], marks = (g.marks || []).filter((m) => m.d >= from);
  const ppl = Object.values(g.chars).filter((c) => c.id !== 'me' && c.role !== '先代' && ['here', 'dead', 'left', 'gone'].includes(c.st) && Math.abs(c.love || 0) > 25), ties = (g.ties || []).filter((t) => t.a === 'me' || t.b === 'me'), sp = ties.find((t) => t.k === '夫妻'), spc = sp && g.chars[sp.a === 'me' ? sp.b : sp.a], kids = ties.filter((t) => t.k === '亲子').map((t) => g.chars[t.a === 'me' ? t.b : t.a]).filter((c) => c && c.age < me.age), foe = (c) => ties.some((t) => t.k === '仇' && (t.a === c.id || t.b === c.id)), best = ppl.filter((c) => c !== spc && !foe(c)).sort((a, b) => Math.abs(b.love) - Math.abs(a.love))[0];
  const S1 = `${g.meName}，${g.title}。${!from && g.why && !/[他她]/.test(g.why) ? T(g.why) : from && g.prevName ? `${ta}接的是${g.prevName}留下的园子。` : ''}`;
  const W = me.p && WANT3[me.p.want], fin = marks.filter((m) => m.k === 'self' && m.last).pop(), qd = W && (g.questDone || []).some((q) => W.includes(q)), mlk = { 仇: '仇', 寻: '寻', 恩: '债' }[me.p && me.p.want], mld = mlk && ((g.mainDone || []).includes(mlk) || (g.main && g.main.done && g.main.k === mlk)), topd = { 名: 'qu', 权: 'qu', 财: 'fu' }[me.p && me.p.want], S2 = W ? `${ta}这一辈子，${W}。${mld ? { 仇: `那笔账，${ta}后来当面算过了。算完，心里空出来的那一块，没有东西去填。`, 寻: `那个人，${ta}后来找到了。找到之后才知道，找的那些年，也是日子。`, 恩: `那笔恩情，${ta}后来还上了。还完那天，${ta}睡了一个很长的觉。` }[me.p.want] : topd && g.rank && g.rank.top && g.rank.top[topd] ? T(WANT_END[me.p.want][0]) : qd ? T(WANT_END[me.p.want][0]) : fin ? (fin.t && /^你/.test(fin.t) ? T(fin.t) : `这件事后来有了下文。是好是坏，只有${ta}自己知道。`) : qd ? T(WANT_END[me.p.want][0]) : '这件事到头也没有个了结。'}` : '';
  const seen = new Set(), deeds = []; for (const m of marks) { const k = m.k.replace(/\d+$/, ''); if (DEED[k] && !seen.has(k)) { seen.add(k); deeds.push(DEED[k]); } }
  const took = Object.values(g.chars).filter((c) => c.id !== 'me' && c.role !== '先代' && c.role !== '孩子' && ['here', 'dead', 'left', 'gone'].includes(c.st)).length, own = Object.values(g.regs || {}).filter((q) => q.own === 'me').length; 
  const LEAD = ['有一年，', '', '', ''], S3 = deeds.slice(0, 3).map((d, i) => LEAD[i % 4] + T(d) + '。').join('') + (took >= 4 ? T(`前前后后，TA收留过${cn(took)}个人。`) : '') + (g.workBio || []).slice(-2).map((x) => T(x) + '。').join('');
  const CM = g.climb && g.org && g.org !== 'fan' ? marks.filter((m) => /^(org|trial|rift)/.test(m.k)) : [], S3c = CM.length ? [CM.filter((m) => /^org/.test(m.k)).pop(), CM.filter((m) => /^(trial|rift)/.test(m.k)).pop()].filter(Boolean).map((m) => T(/^你/.test(m.t) ? m.t : /[他她]/.test(m.t) ? m.n.replace(/[。]?$/, '。') : m.t)).join('') : '';
  const S4 = [spc && `${ta}${me.f ? '嫁' : '娶'}了${spc.name}${kids.length ? `，养大了${cn2(kids.length)}个孩子` : ''}。${spc.st === 'dead' ? spc.name + '走在了前头。' : ''}`, best && `${best.name}${best.love < 0 ? `到最后也没有同${ta}说话` : best.st === 'dead' ? `走在了${ta}前头` : best.st === 'here' && !/客死/.test(String(g.dying)) ? '守到了最后' : `后来走了，${ta}再没有提过`}。`].filter(Boolean).join('');
  const S5 = (g.tier >= 2 ? `园子在${ta}手里成了${['', '', '一城一派', '一国'][g.tier]}的根基${own > 1 ? `，舆图上有${cn(own)}处地方归在${ta}名下` : ''}。` : '') + (me.realm >= 2 ? `${g.tier >= 2 ? ta : ''}修到了${['', '', '筑基', '金丹', '元婴', '化神', '渡劫'][me.realm]}，还是没有躲过这一天。` : '') + ((g.threads || []).some((t) => /拿阳寿/.test(t)) ? `${ta}拿自己的寿数换过东西。` : (me.lifeAdd || 0) <= -20 ? `为了那几道关，${ta}前后折了${cn(Math.round(-me.lifeAdd))}年寿。` : '');
  const th = (g.threads || []).slice(-3)[0], S6 = th && !g.selfDone && !seen.has('origin') ? `${T(th)}——这件事${ta}没有等到下文。` : '';
  const S7 = `${typeof end === 'string' && end ? end + '，' : ''}终年${cn(me.age)}。${M ? T(M[2]) : ''}${((L) => { const c = pk(L.length ? L : CLOSE, r); if (g.book) g.book.closes = [...(g.book.closes || []), c].slice(-5); return c; })(CLOSE.filter((c) => !((g.book && g.book.closes) || []).includes(c)))}`;
  return [S1, S2, S3, S3c, S4, S5, S6, S7].filter(Boolean).join('');
}
// 请 AI 写小传时给它的话。极短，一世一回
export const BIO_SYS = '你是小说家。根据给出的一生梗概，写一段人物小传，像长篇小说里交代一个人下场的那一段。150字以内，一段，不分行。只用梗概里有的事，不编造梗概之外的经历。只写具体的事与物，不抒情、不议论、不总结人生道理；不用“仿佛”“不禁”“终究”“岁月”这类词；最后一句落在一件具体的东西上。只输出json：{"bio":"……"}';
export const bioAsk = (g, end) => `姓名${g.meName}，${g.chars.me.f ? '女' : '男'}，${g.title}，终年${g.chars.me.age}，死因：${typeof end === 'string' && end ? end : '寿终'}。\n这一世暗暗跟着的一件东西：${g.motif || '无'}。\n身边的人：${Object.values(g.chars).filter((c) => c.id !== 'me').sort((a, b) => Math.abs(b.love || 0) - Math.abs(a.love || 0)).slice(0, 4).map((c) => `${c.name}(${c.job}，${c.st === 'dead' ? '已故' : c.st === 'here' ? '在身边' : '离散'}，情${Math.round(c.love || 0)})`).join('、') || '无'}。\n这一世的来历：${g.why || '不详'}。一辈子所求：${(g.chars.me.p && WANT3[g.chars.me.p.want]) || '不详'}。\n要紧的几件事（按先后，必须用上）：${(g.marks || []).filter((m) => m.d >= (g.lifeDay || 0)).map((m) => `${m.n}（${m.t}）`).join('；') || '无'}。\n其余经过：${g.chron.filter((c) => c.t === '事' && c.x && c.day >= (g.lifeDay || 0)).slice(-10).map((c) => c.x.split('——')[0]).join('；') || '无'}。\n没了结的：${g.threads.slice(-4).join('；') || '无'}。`;
