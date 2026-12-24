import { LORE } from './world.js';
import { nameFor } from './names.js';
// 命题作文：程序只出题——这一场写给谁、写他哪个年纪、身边有谁、回应哪一件旧事、账本最多能动多少；整场戏由 AI 现写。
// 写回来的戏再过一遍筛：人对不上、动了不该动的账、打哑谜，就弃掉用本地的戏
const pk = (l, r) => l[r() * l.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const canCult = (c) => !!(c.realm > 0 || (c.p && c.p.root > 0)), here = (g) => Object.values(g.chars).filter((c) => c.st === 'here' && c.id !== 'me');
const ATS = ['yard', 'road', 'street', 'hill', 'home', 'study', 'river', 'village', 'grave', 'shop', 'inn', 'temple', 'woods', 'cliff', 'cave', 'hall'], SKY = ['昼', '夜', '黄昏', '雨', '夜雨', '雪'];
const ACTS = new Set('idle guard draw kneel kowtow bow shake refuse point hold throw drink sit read think wave laugh weep hug hurt cough collapse meditate sweep hammer cower sleep give write plant dig water carry'.split(' ')), FXS = new Set('ring qi dust dark ash coin leaf'.split(' '));

// 每场戏围着一样东西写。东西由程序发，一世之内不重样，免得场场都是旧钱旧凳子
const OBJ = '一把豁口的剪刀 半截蜡烛 一只缺耳的陶罐 一杆秤 一把油纸伞 一双没纳完的鞋底 一只风筝 一块磨刀石 一张渔网 一只竹哨 一床旧棉被 一把木梳 一口铁锅 一只鸟笼 一盏灯笼 一副挑担 一把锄头 一只酒葫芦 一方砚台 一卷没写完的字 一把算盘 一只药碾子 一扇掉了漆的门 一架纺车 一只木盆 一把蒲扇 一块门槛石 一只拨浪鼓 一顶斗笠 一根拐杖 一只香炉 一把钥匙 一只腌菜坛子 一面铜镜 一件蓑衣 一把柴刀 一只碗 一张矮桌 一捆晒干的艾草 一只猫 一条老狗 一窝燕子 一头驴 一畦韭菜 一棵枣树 一口水缸 一段院墙 一架梯子 一只石臼 一包针线 一封没拆的信 一张借据 一本黄历 一双筷子 一只蝈蝈笼 一块腊肉 一坛醋 一只漏了的水桶 一领草席 一把二胡'.split(' ');
// 人生的几段。每段一句“这一段写什么”，和一池题眼；题眼只是起头，AI 可以换
const PH = {
  young: ['立足', '主角还年轻，刚有一点基业。写立足的难处：手艺、本钱、人手、邻里的眼色、头一回被人当回事或不当回事。',
    ['头一个回头客', '有人来挖你的人', '一笔看着很划算的买卖', '同行的前辈来“指点”', '雇的人第一次顶嘴', '第一次有人管你叫东家', '邻居借东西不还', '一场不大不小的病', '有人说媒', '收成比预想的好，不知怎么花', '一个从小认得你的人路过', '夜里有人敲错了门']],
  mid: ['中年', '主角人到中年。这一段不写“来了一件新鲜事”，写“从前的事找回来”和“人自己变了”：欠下的、许过的、得罪过的、帮过的，隔了些年有了下文；身边的人长大、变老、有了自己的主意。',
    ['当年帮过的人来还一样东西', '当年得罪的人如今落了难', '身边的人想自立门户', '孩子或徒弟头一回不听你的', '有人拿你年轻时说过的话来问你', '一样用了半辈子的家什坏了', '旧相识的儿女找上门', '发现自己开始像某个长辈', '有人请你去做中人、做保', '同辈里头一个人没了', '一笔陈年旧账，对方早忘了，你没忘', '你答应过却一直没办的一件小事', '后生当面说你的做法过时了', '夫妻或老伙计之间一句憋了多年的话', '回了一趟很久没回的地方']],
  old: ['晚年', '主角老了。写老：身子、记性、交代后事、看着后辈做主、同辈一个个走。事情都小，分量在“这大概是最后一回”。不要写成感慨，写成一件具体的事。',
    ['想不起一个很熟的人的名字', '后辈背着你把一件事定了', '把一门手艺或一句话传给谁', '最后一次亲手做某件事', '有人来问你从前的事，问的是你想忘的', '把一样东西送还原主或原主的后人', '同辈的老人来坐了一下午', '自己选坟地或寿衣', '孩子问你年轻时是什么样', '一桩瞒了半辈子的事，说还是不说', '走不到从前常去的地方了', '替一个早走的人做一件他没做完的事']],
  long: ['长生', '主角是修士，已活过凡人的寿数。写长生的代价：凡人的故人一茬一茬地老、死、被忘；街巷改了名，钱换了样，认得主角的人把主角当成传说或者认错。主角自己看着不老。不要写斗法夺宝，写一个活得太久的人过一天寻常日子。',
    ['故人的孙辈把你当成同辈', '有人拿着你年轻时的画像来问', '一处你住过的屋子要拆', '凡人邻居从小孩长成老人', '去给一个没人再记得的人上坟', '有人求你延寿，你给不了', '你教过的人已经老得认不出你', '街上在讲你从前的事，讲错了', '闭关出来，有人一直替你留着一样东西', '后辈修士嫌你守旧', '想起一个人的声音，想不起脸', '一棵你亲手栽的树已经合抱', '有人问你，活这么久图什么', '你欠一个凡人的一句话，他的后人来讨']],
  again: ['新来', '这是新一世的头几场，主角换了人，刚到这片园子。写一个外来人怎么落脚；可以让前人留下的东西（一处修过的墙、一棵树、街坊嘴里一句旧话）露一下面，但没有人知道那和主角有什么相干。',
    ['园里有前人留下的一样东西', '街坊拿你和前头那位比', '有人来找前头那位，不知道已经换了人', '头一顿饭在哪里吃', '给园子里一处地方起名字', '第一个肯赊账给你的人', '一场雨，屋子漏不漏', '有人来试探你的来历']],
};
export function phaseOf(g) { const me = g.chars.me, n = g.stats.ev - (g.ev0 || 0), life = (g.book && g.book.cur && g.book.cur.life) || 1; if (life > 1 && n < 5 && !(g.gen > 1)) return 'again'; if (me.realm > 0 && me.age >= 60) return 'long'; if (me.realm === 0 && me.age >= 45) return 'old'; if (me.age >= 30) return 'mid'; return 'young'; }
// 这一场该不该交给 AI：头几场留给手写的开局，之后年纪越大越多交给它
export function want(g, r = Math.random) { const n = g.stats.ev - (g.ev0 || 0), p = phaseOf(g); if (p === 'again' || p === 'young' || n < 8) return false; return r() < (p === 'mid' ? .15 : .3); }

export const MUSE_SYS = `你在写一部长篇小说里的一场戏。主角是“你”。程序会给你一张题签：主角此刻的年纪与处境、身边的人、一件旧事、一个题眼。你照题签写这一场，用可以立刻演出的分镜写出来。只输出一个 json 对象，不要解释。
${LORE}
【照题签写】题签里的人物、年纪、身份、谁是谁的什么人、旧事的经过，都是已经发生的事实，不得改写、说反、添枝加叶。人名一字不改。已故的人不能出场说话（梦里也不要）。只有题签「出场」里的人和你新编的至多两个路人可以登场；新编的人只能是生人或点头之交的街坊（货郎、邻人、过路的、铺里的伙计），不得是主角的家人、亲戚、老仆、旧部、故交，也不得与主角同姓；题签「家里」没写的亲人，主角就是没有。园子、铺子、匾额的名号题签没给就不要起。题签没给的钱数、年数、岁数不要自己编，用“那年”“早些年”“好些钱”带过；新人物第一次出场，旁白先用一句交代他是谁、做什么的。题签给了「旧事」，这一场就要让它有回响：有人提起它，或它留下的东西还在，或它的后果今天找上门——要写明是哪件事，让没读过前文的人也看得懂。题眼只是起头，觉得不合这个人，可以换一个同样家常的。
【一场一事】一场只有一条线：一个人，为一件事，围着一样东西。不要同时写两件事、两拨人。出场已有园里的人时，至多再添一个新人物；没有时至多两个。这一场提出的事，在三个选项里就有了结。只写家常：钱、饭、手艺、病、婚丧、邻里、老去、孩子、旧交。不写悬案，不写暗号、名单、记号、来历不明的东西，不留“且听下回”。
【讲清楚】开头两条之内交代清楚：谁、在哪、出了什么事。每句话单独拿出来都读得懂，句子完整，不用所指不明的“它”“那件事”“那个人”，不说半截话。
【文气】是小说，不是流水账。找一个具体的“眼”——一样东西或一个动作，开头出现，结尾落回它。旁白只写看得见、听得见、摸得着的，不写心情，不下判断，不点题，不升华；短句。对白像真人说话，每句不超过24字，各人有各人的口吻，孩子说孩子的话。忌“仿佛、不禁、岁月、命运、淡淡、默默、时光”，忌成语连用，忌排比。不提任何朝代名。凡骨的人没有修为，戏里不给他灵力、功法、境界。
【格式】
{"t":"四字内标题","at":"地点","sky":"昼|夜|黄昏|雨|夜雨|雪","cast":[{"id":"题签里的人物id","pos":"R"},{"id":"n1","name":"姓名","f":0,"age":40,"job":"身份","pos":"IN"}],"play":[分镜…],"ch":[{"t":"选项","fx":{},"play":[分镜…]}],"note":"一句话记下此事，15字内"}
at 只能取：yard药园 road大路 street街市 hill后山 home屋里 study书房 river水岸 village村落 grave坟地 shop铺子 inn客栈 temple寺观 woods山林。主角id是"me"，不写进cast，自动在场。旁白里主角一律称“你”，不写主角的姓名（别人嘴里可以叫）。at 要和事情发生的地方对得上：在街上就写 street，在屋里就写 home。年数、岁数只用题签里写明的，不另算、不另编。pos: L R C 或 IN（稍后从画外走来）。
分镜每条是数组：["nar","旁白"] ["say","id","台词","平|怒|笑|悲|惊|冷|羞"] ["move","id","L|R|C|OUT","walk|slow|run"] ["act","id","动作"]
动作只能取：idle bow shake refuse point hold throw drink sit read think wave laugh weep hug cough kneel sweep hammer give write plant dig water carry sleep meditate。细致的动作用旁白写。
play 写 6 到 10 条（不要超过 10 条），旁白与对白交错，至少两条 act 或 move。ch 给 3 个走向不同的选项，每个 12 字内，写明对谁做什么，至少一个不花钱；每个选项的 play 写 2 到 3 条，直接演出这个选项的后果，最后一条落在一个画面上。
fx 只许用这几样，只写真正变了的：coin（钱，花出去为负；只有选项的文字里明写了付钱或收钱才写，数目与文字一致，不得超过题签给的上限）food rep mood xp 为增减数；"love":{"人物id":±1~12}；"mem":{"人物id":"他记住的一件事，以他的口气，15字内"}；"join":["n1"]（新人物留下来，至多一个，题签说可以才用）。
全文 600 字以内。json 写成紧凑的一行，不换行、不缩进。
【样子】下面是一场写得合格的戏，只学它的写法（一件事、一样东西、话说得明白、结尾落在画面上），不要学它的内容：
{"t":"腿","at":"yard","sky":"雨","cast":[{"id":"c1","pos":"R"}],"play":[["nar","天还没有阴，你的膝盖先知道了。到了晌午，雨果然下来。"],["act","me","sit"],["say","c1","又疼了？我说请郎中，你总说过两天。","平"],["nar","你把腿架在凳子上。凳面中间磨出了一个浅坑，是这些年架出来的。"],["say","me","郎中来了也是那几句话。","平"],["say","c1","那几句话你一句也没照着做。","怒"],["act","c1","hold"],["nar","她把药罐子顿在你脚边，罐里是去年剩的艾草。"]],"ch":[{"t":"花六十文请郎中","fx":{"coin":-60,"mood":3},"play":[["nar","郎中捏了半天你的膝盖，说：年轻时落下的。能治得不疼，治不回去。"],["nar","他走的时候，把那张凳子往你跟前又挪了挪。"]]},{"t":"让她拿艾草给你熏","fx":{"love":{"c1":5},"mem":{"c1":"你肯让我给你熏腿了"}},"play":[["act","c1","kneel"],["nar","满屋子的烟。疼没有止住，蚊子倒是一个都没有了。"],["say","c1","明年的艾草，我多晒两把。","笑"]]},{"t":"不理这条腿，照旧下地","fx":{"mood":-2,"xp":4},"play":[["move","me","OUT","slow"],["nar","你走得很慢。田埂比你记得的要长。"]]}],"note":"下雨前，膝盖先知道了"}`;

const cnAge = (a) => a < 8 ? '幼童' : a < 16 ? '少年' : '';
function who(g, c) { const t = (g.ties || []).filter((x) => (x.a === c.id && x.b === 'me') || (x.b === c.id && x.a === 'me')).map((x) => x.k === '师徒' ? (x.a === 'me' ? '你的师父' : '你的徒弟') : x.k === '亲子' ? (x.a === 'me' ? '你的父母' : '你的孩子') : x.k === '恩' ? (x.a === 'me' ? '于你有恩' : '受过你的恩') : x.k).join('、');
  return `${c.id}|${c.name}|${c.f ? '女' : '男'}，${c.age}岁${cnAge(c.age) ? '（' + cnAge(c.age) + '）' : ''}|${c.job || ''}${c.role && c.role !== c.job ? '，' + c.role : ''}${c.tr && c.tr.length ? '|性情：' + c.tr.slice(0, 3).join('、') : ''}${t ? '|与你：' + t : ''}|来了${Math.max(0, Math.round((g.day - (c.since || g.day)) / 32))}年|待你${c.love > 25 ? '亲厚' : c.love > 5 ? '尚好' : c.love < -10 ? '有怨' : '平平'}${c.mem && c.mem.length ? '|记得：' + c.mem.slice(-3).join('；') : ''}`; }

export function brief(g, r = Math.random, open = '') {
  const me = g.chars.me, p = open ? 'again' : phaseOf(g), P = PH[p], H = here(g), U = g.museU = g.museU || {}, life = (g.book && g.book.cur && g.book.cur.life) || 1;
  // 出场：最近少露面的优先，零到两个；幼童少上
  const W = H.filter((c) => c.age >= 5).sort((a, b) => (U['c' + a.id] || 0) - (U['c' + b.id] || 0) + (r() - .5)), n = !W.length || open ? 0 : r() < .2 ? 0 : r() < .7 ? 1 : 2, cast = W.slice(0, n);
  // 旧事：这一世两年以前、还没被回应过的一条
  const old0 = (g.chron || []).filter((c) => c.x && g.day - c.day >= 64 && !U['x' + c.day] && c.x.length > 6 && !/马贼|赶了一回集|风声|换季|一个人过|^入/.test(c.x)), old = old0.some((c) => c.f) ? old0.filter((c) => c.f) : old0, ev = old.length && r() < (p === 'young' ? .3 : .75) ? pk(old, r) : null;
  const pool = P[2].filter((t) => !U['t' + t]), eye = open ? '到的头一天，第一个上门的人' : pk(pool.length ? pool : P[2], r);
  const op2 = OBJ.filter((t) => !U['o' + t]), obj = pk(op2.length ? op2 : OBJ, r), sd = (g.day * 131 + (g.stats.ev || 0) * 17 + (r() * 1e6 | 0)) | 0, names = [nameFor(sd, { f: 0 }), nameFor(sd + 7, { f: 1 })].filter((x) => x && x[0] !== (g.meName || ' ')[0]);
  const dead = Object.values(g.chars).filter((c) => c.st === 'dead' && c.name && c.id !== 'me').slice(-5), cap = Math.round(cl(g.coin * .12, 20, 600));
  const ties = (g.ties || []).filter((x) => cast.some((c) => c.id === x.a || c.id === x.b) && x.a !== 'me' && x.b !== 'me' && g.chars[x.a] && g.chars[x.b]).slice(0, 4).map((x) => `${g.chars[x.a].name}与${g.chars[x.b].name}：${x.k}（${x.k === '师徒' || x.k === '亲子' ? '后者为长' : ''}）`.replace('（）', ''));
  const msg = [`【这一段】${P[0]}。${P[1]}`,
    `【主角】${g.meName}，${me.f ? '女' : '男'}，${me.age}岁，${g.title}。${canCult(me) ? (me.realm > 0 ? '修士，看着比实际年轻。' : '有灵根，没有正经修行过。') : '凡骨，不能修行。'}${me.hurt > 6 ? '身上有伤。' : ''}第${life}世。`,
    `【家业】${['一座小药园', '一间铺面带园子', '镇上数得着的人家', '一方之主', '一国之主'][Math.min(4, g.tier || 0)]}；钱${Math.floor(g.coin)}文，粮${g.food < 10 ? '快断了' : g.food < 60 ? '勉强够' : '宽裕'}；名声${g.rep > 60 ? '很响' : g.rep > 20 ? '有一些' : g.rep < -10 ? '不好' : '平平'}。眼下是${'春夏秋冬'[Math.floor((g.day - 1) / 8) % 4]}天，景物只写这个季节的。`,
    `【家里】${(() => { const T = (g.ties || []).filter((x) => x.a === 'me' || x.b === 'me'), nm = (x) => { const o = g.chars[x.a === 'me' ? x.b : x.a]; return o && o.name ? `${o.name}（${x.k === '亲子' ? (x.a === 'me' ? '父母' : '孩子') : x.k === '师徒' ? (x.a === 'me' ? '师父' : '徒弟') : x.k}${o.st === 'dead' ? '，已故' : o.st !== 'here' ? '，不在身边' : ''}）` : ''; }, L = T.filter((x) => ['夫妻', '亲子', '手足', '师徒', '结义'].includes(x.k)).map(nm).filter(Boolean); return L.length ? L.join('、') + '。此外没有别的亲人。' : '主角没有成家，没有儿女、孙辈、徒弟，也没有老仆。'; })()}主角${g.gen > 1 ? '是从前一位当家手里接下这份家业的，在这里多年了' : (() => { const y = Math.round((g.day - 1) / 32); return '到这园子' + (y < 1 ? '还不满一年，这里没有主角的旧相识' : y < 4 ? '才' + y + '年，这里没有主角的老相识' : y + '年了'); })()}。`,
    cast.length ? `【出场】（只有这${cast.length === 1 ? '一' : '两'}人可以从园里登场）\n${cast.map((c) => who(g, c)).join('\n')}` : `【出场】园里的人这一场都不登场。${H.length ? '' : '主角眼下是一个人过。'}`,
    ties.length ? `【他们之间】${ties.join('；')}` : '',
    ev && ev.f ? `【旧事】${((y) => y > 40 ? '几十年前' : y > 12 ? '十几年前' : y > 5 ? '好些年前' : '前几年')(Math.round((g.day - ev.day) / 32))}演过这样一场，下面是当时的原文摘要，句句是已经发生的事。这一场要接上它：照原文里谁做了什么来写，不得把人对调、不得改经过、不得添原文没有的后续（比如“后来记恨了多年”）。原文里的路人，只有名字还在【出场】或【家里】的才能再登场，其余只能被提起：\n${ev.f}` : ev ? `【旧事】${((y) => y > 40 ? '几十年前' : y > 12 ? '十几年前' : y > 5 ? '好些年前' : '前几年')(Math.round((g.day - ev.day) / 32))}，有过这样一件事：「${ev.x.split('——')[0]}」${ev.x.includes('——') ? `。主角当时的做法是：${ev.x.split('——').slice(1).join('，')}` : ''}。（只知道这么多：涉及的钱数、人名、地方，没写的不要补。）` : '',
    dead.length && p !== 'young' ? `【已故】${dead.map((c) => `${c.name}（${c.f ? '女' : '男'}，${c.job || ''}）`).join('、')}。可以被人提起，不能出场。` : '',
    open ? `【开场】这是这一世的第一场，主角今天刚到这园子，园里只有主角一个人。前头已有旁白交代过来历：“${open}”你从这之后接着写，不必再交代来历，也不要再写这句话。` : '',
    `【题眼】${eye}`,
    `【物】这一场围着这样东西写：${obj}。开头出现，结尾落回它。${Object.keys(U).filter((k) => k[0] === 'o').length ? '前面的戏已经用过：' + Object.keys(U).filter((k) => k[0] === 'o').slice(-8).map((k) => k.slice(1).replace(/^一./, '')).join('、') + '，还有旧钱、招牌，这些都不要再写。' : ''}`,
    `【新人物】要添生人，姓名只能用：${names[0] || '（男的不起名，只写身份）'}（男）、${names[1] || '（女的不起名，只写身份）'}（女）；孩子可以只叫小名。`,
    `【近几场写过】${[...new Set((g.chron || []).filter((c) => c.x).slice(-5).map((c) => c.x))].join('；') || '无'}。这一场换个题材，换个人，不要接着这几场的事往下写，也不要提这几场里的路人。`,
    `【账】这一场花钱或进钱不超过${cap}文。${H.length < 5 && r() < .5 ? '新人物可以留下来（join）。' : '不用 join。'}`].filter(Boolean).join('\n');
  return { msg, p, eye, obj, names, cast: cast.map((c) => c.id), ev: ev ? ev.day : null, cap, join: /可以留下来/.test(msg) };
}

const BAD = /暗号|名单|记号|残字|密信|(唐|宋|元|明|清|汉|秦)(朝|代)|大明|大宋|大唐|仿佛|不禁|\bAI\b|json/;
// 筛一遍。不合就返回 null，由本地的戏顶上
export function accept(g, t, B, parse) { const no = (w) => { B.why = w; return null; };
  const j = typeof t === 'string' ? parse(t) : t; if (!j || !Array.isArray(j.play) || !Array.isArray(j.ch)) return no('格式');
  const me = g.chars.me, cast = [], ids = new Set(['me']);
  for (const k of (Array.isArray(j.cast) ? j.cast : []).slice(0, 4)) { if (!k || typeof k.id !== 'string' || k.id === 'me') continue;
    if (/^n\d$/.test(k.id)) { if (!k.job && !k.name) return no('新人无名'); if (/女|娘|婆|妇|嫂|姑|媳|妪|婶/.test(String(k.job) + (k.name || ''))) k.f = 1; if (/孙|儿子|女儿|闺女|妻|丈夫|老伴|媳|侄|外甥|老仆|旧部|管家|徒弟|弟子|你的/.test(String(k.job)) || (k.name && g.meName && String(k.name)[0] === g.meName[0] && /[爷爹娘爸妈]|阿[公婆]/.test(JSON.stringify(j.play)))) return no('编了亲人:' + k.job); cast.push({ id: k.id, name: typeof k.name === 'string' ? k.name.slice(0, 6) : undefined, job: String(k.job || '路人').slice(0, 8), f: k.f ? 1 : 0, age: cl(Number(k.age) || 35, 4, 90), pos: ['L', 'R', 'C', 'IN'].includes(k.pos) ? k.pos : 'IN' }); ids.add(k.id); }
    else { const c = g.chars[k.id]; if (!c || c.st !== 'here' || !B.cast.includes(k.id)) return no('人不在题签:' + k.id); cast.push({ id: k.id, pos: ['L', 'R', 'C', 'IN'].includes(k.pos) ? k.pos : 'R' }); ids.add(k.id); } }
  if (cast.filter((k) => /^n\d$/.test(k.id)).length > 2) return no('新人太多');
  { const ren = []; for (const k of cast) if (/^n\d$/.test(k.id) && k.name && k.age >= 14 && !(B.names || []).includes(k.name) && !/^(小|阿|老)/.test(k.name)) { const nn = (B.names || [])[k.f ? 1 : 0]; if (nn && !ren.some((x) => x[1] === nn) && k.name.length >= 2) { ren.push([k.name, nn]); k.name = nn; } }
    if (ren.length) { let t = JSON.stringify({ play: j.play, ch: j.ch }); for (const [a, b] of ren) t = t.split(a).join(b); try { const q = JSON.parse(t); j.play = q.play; j.ch = q.ch; } catch {} } }
  let txt = ''; const line = (b) => { if (!Array.isArray(b)) return null; let [k, a, c, d] = b;
    if (k === 'nar') { if (typeof a !== 'string' || !a.trim() || a.length > 120) return 0; a = a.trim().split(g.meName).join('你'); txt += a; return ['nar', a]; }
    if (k === 'say') { if (!ids.has(a) || typeof c !== 'string' || !c.trim() || c.length > 60) return 0; if (c.replace(/[。，！？…—\s]/g, '').length < 2) return 0; txt += c; return ['say', a, c.trim(), ['平', '怒', '笑', '悲', '惊', '冷', '羞'].includes(d) ? d : '平']; }
    if (k === 'move') return ids.has(a) && ['L', 'R', 'C', 'OUT'].includes(c) ? ['move', a, c, ['walk', 'slow', 'run'].includes(d) ? d : 'walk'] : null;
    if (k === 'act') return ids.has(a) && ACTS.has(c) ? ['act', a, c] : null;
    if (k === 'fx') return FXS.has(a) && ids.has(c) ? ['fx', a, c] : null; return null; };
  const walk = (L) => { const o = []; for (const b of L || []) { const x = line(b); if (x === 0) return null; if (x) o.push(x); } return o; };
  const play = walk(j.play); if (!play || play.filter((b) => b[0] === 'nar' || b[0] === 'say').length < 4) return no('正文不合'); if (play.length > 13) play.length = 13;
  const names = new Set(cast.map((k) => k.id)), hs = here(g).length;
  const ch = []; for (const c of j.ch.slice(0, 3)) { if (!c || typeof c.t !== 'string' || !c.t.trim() || c.t.length > 18) return no('选项题'); const pl = walk(c.play); if (!pl || !pl.length) return no('选项正文'); const f = c.fx && typeof c.fx === 'object' ? c.fx : {}, fx = {};
    for (const k of ['food', 'rep', 'mood', 'xp']) if (Number.isFinite(f[k]) && f[k]) fx[k] = Math.round(cl(f[k], k === 'food' ? -20 : -8, k === 'xp' ? 20 : k === 'food' ? 20 : 10));
    if (Number.isFinite(f.coin) && f.coin) fx.coin = Math.round(cl(f.coin, -Math.min(B.cap, Math.max(0, Math.floor(g.coin))), B.cap));
    if (f.love && typeof f.love === 'object') { const L = {}; for (const id in f.love) if (names.has(id) && Number.isFinite(f.love[id])) L[id] = Math.round(cl(f.love[id], -12, 12)); if (Object.keys(L).length) fx.love = L; }
    if (f.mem && typeof f.mem === 'object') { const M = {}; for (const id in f.mem) if (names.has(id) && typeof f.mem[id] === 'string' && f.mem[id].length <= 24) M[id] = f.mem[id]; if (Object.keys(M).length) fx.mem = M; }
    if (B.join && hs < 6 && Array.isArray(f.join) && /^n\d$/.test(f.join[0]) && names.has(f.join[0])) fx.join = [f.join[0]];
    const o = { t: c.t.trim(), fx, play: pl }; if (fx.coin < 0) o.cost = -fx.coin; ch.push(o); }
  if (ch.length < 2) return no('选项少'); { const m = (txt + ch.map((c) => c.t).join('')).match(BAD); if (m) return no('忌词:' + m[0]); }
  if (!canCult(me) && /你[^。]{0,8}(灵力|真气|运功|修为|破境)/.test(txt)) return no('凡骨修行');
  // 已故的人不能开口；人名不能被改字（出现“某名的前两字+别的字”不查，只查死人说话）
  const note = typeof j.note === 'string' && j.note.length <= 24 ? j.note : '', U = g.museU = g.museU || {};
  U['t' + B.eye] = 1; if (B.obj) U['o' + B.obj] = 1; for (const id of B.cast) U['c' + id] = (U['c' + id] || 0) + 1; if (B.ev != null) U['x' + B.ev] = 1;
  return { t: String(j.t || '一日').slice(0, 6), at: ATS.includes(j.at) ? j.at : 'yard', sky: SKY.includes(j.sky) ? j.sky : '昼', cast, play, ch, note: note || String(j.t || '').slice(0, 6) || undefined, ai: 1, seed: 'muse', day: g.day };
}
// 开场：来历那几句照旧由程序写，第一个上门的人交给 AI
export function mergeOpen(op, sc) { if (!sc) return op; const i = op.play.findIndex((b) => b[0] === 'move' || b[0] === 'say'), head = op.play.slice(0, i < 0 ? 5 : i); return { ...op, cast: sc.cast, play: [...head, ...sc.play], ch: sc.ch, ai: 1 }; }
// 二审：把题签和成稿一起交回去，只问有没有硬伤。有就弃掉
export const CHECK_SYS = `你是小说的校对。给你一张题签（已定的事实）和一场照题签写的戏。只找硬伤，不评文笔。硬伤指：①与题签的事实矛盾（人物年纪、性别、身份、谁是谁的什么人、主角有没有家人、来了多久、旧事的经过）；②同一场里前后矛盾（年数岁数对不上、同一样东西前后变了、亲属不同姓、称呼辈分错）；③已故的人出场说话；④有读不通的句子、半截话、所指不明的“他”“那件事”；⑤某个选项的后果和选项本身接不上，或选项文字不通；⑥凭空出现前面没交代过的人或事，却写得像读者早就知道。注意：这部小说的旁白一律用“你”称呼主角，这是对的，不算毛病；主角自己的台词标为“你：”。只输出 json：{"ok":true} 或 {"ok":false,"why":"哪一句，什么毛病，20字内"}。拿不准就算没有硬伤。`;
const flat = (sc, g) => { const nm = (id) => id === 'me' ? '你' : (g.chars[id] && g.chars[id].name) || ((sc.cast.find((k) => k.id === id) || {}).name) || ((sc.cast.find((k) => k.id === id) || {}).job) || id, L = (P) => P.filter((b) => b[0] === 'nar' || b[0] === 'say').map((b) => b[0] === 'nar' ? b[1] : `${nm(b[1])}：“${b[2]}”`).join('\n'); return `〔${sc.t}〕\n新人物：${sc.cast.filter((k) => /^n/.test(k.id)).map((k) => `${k.name || ''}（${k.f ? '女' : '男'}，${k.age}岁，${k.job}）`).join('、') || '无'}\n${L(sc.play)}\n${sc.ch.map((c, i) => `选项${i + 1}「${c.t}」${c.cost ? '（花' + c.cost + '文）' : ''}\n${L(c.play)}`).join('\n')}`; };
// 一条龙：出题 → 写 → 筛 → 二审。ask(sys, msg, {max,temp}) 由调用方给（浏览器走代理，试玩脚本走 fetch）
export async function write(g, ask, parse, r = Math.random, open = '') { const B = brief(g, r, open), keep = JSON.stringify(g.museU || {}), undo = (w) => { g.museU = JSON.parse(keep); return { sc: null, why: w, B }; };
  const sc = accept(g, await ask(MUSE_SYS, B.msg, { max: 1750, temp: .95 }), B, parse); if (!sc) return undo(B.why || '弃');
  try { const v = parse(await ask(CHECK_SYS, `【题签】\n${B.msg}\n\n【成稿】\n${flat(sc, g)}`, { max: 80, temp: 0 })); if (v && v.ok === false) { const U = g.museU; g.museU = JSON.parse(keep); if (B.obj) (g.museU['o' + B.obj] = 1); void U; return { sc: null, why: '二审：' + String(v.why || '').slice(0, 40), B }; } } catch {}
  sc.ph = B.p; return { sc, B }; }
// 一场戏演完，把它压成一段照实的摘要存进纪事，往后的戏要回应旧事就拿这个当底本
export function recap(g, sc, ch, m = (x) => x) { const nm = (id) => { if (id === 'me') return '你'; const c = g.chars[m(id)], k = (sc.cast || []).find((q) => q && q.id === id) || {}; return (c && (c.name || c.job)) || k.name || k.job || '来人'; }, L = (P, n) => (P || []).filter((b) => b[0] === 'nar' || b[0] === 'say').slice(0, n).map((b) => b[0] === 'nar' ? b[1] : `${nm(b[1])}说：“${b[2]}”`).join('');
  const who = (sc.cast || []).filter((k) => k && k.id && k.id !== 'me').map((k) => { const c = g.chars[m(k.id)] || k; return `${c.name || k.name || ''}${c.job || k.job ? '（' + (c.job || k.job) + '）' : ''}`; }).filter(Boolean).join('、');
  return `〔${sc.t || ''}〕在场：你${who ? '、' + who : ''}。${L(sc.play, 5).slice(0, 150)}你的做法：${ch.t}。${L(ch.play, 3).slice(0, 90)}`.slice(0, 330); }

// —— 混编 ——
// 手写的戏出骨架：谁、什么事、三个选项、各自的后果与账，一样不许动。AI 在骨架上重写整场：
// 让在场的人照自己的性情说话，添一样看得见的东西，把一件确实发生过的旧事带进来。写坏了就用原稿
export const REMIX_SYS = `你是一部长篇小说的改稿人。给你一场已经写好的戏（原稿），和这场戏里的人的底细。你把它重写一遍，写得更像“这个人、这一天”。只输出一个 json 对象，不要解释。
【不许动的】这场戏讲的是什么事、谁来了、谁说了什么意思、每个选项是什么、每个选项的后果是什么——都照原稿，一样不改。原稿里的人名、称呼、钱数、数目、物件，照抄。不添原稿没有的人。不添原稿和「旧事」里都没有的往事（不许写“当年他如何如何”“欠过谁什么”）。不改变谁对谁做了什么。主角没有底细里没写的亲人。
【可以动的】每一句都可以重写、拆开、合并、调换次序；可以添两三句原稿没有的旁白或对白，但只能写眼前看得见的东西和人物此刻的反应；让每个人照底细里的年纪、营生、性情说话（孩子说孩子的话，粗人说粗话，毒舌的人损人）；给了「物」，就让它在开头出现一次、结尾再落回它，它只是眼前的一样东西，不要给它编来历；给了「旧事」，就让在场的某个人用一两句提起它，或让它留下的痕迹被看见一眼——只许照旧事原文写，不许改、不许续；觉得放不进去就不放。
【文字】白话，短句，句子完整，每句话单独拿出来都读得懂，不用所指不明的“他”“那件事”。旁白只写看得见、听得见、摸得着的，不写心情，不下判断，不点题，不升华。旁白里主角一律称“你”。对白每句不超过 24 字。不用“仿佛、不禁、岁月、命运、淡淡、默默、时光”。不提朝代。最后一条落在一个画面上。
【格式】{"play":[分镜…],"ch":[[选项1的分镜…],[选项2的分镜…],[选项3的分镜…]]}
分镜：["nar","旁白"] ["say","人物id","台词","平|怒|笑|悲|惊|冷|羞"] ["act","人物id","动作"] ["move","人物id","L|R|C|OUT","walk|slow|run"]。人物id 只能用原稿给的。动作只能取：idle bow shake refuse point hold throw drink sit read think wave laugh weep hug cough kneel sweep hammer give write plant dig water carry sleep meditate。
play 写 7 到 10 条；每个选项的分镜写 2 到 3 条，每条不超过 40 字（原稿没写或只有一句的，你补足：这个选项当场看得见的结果，在场的人一句反应，最后落在一个画面上），选项的个数、次序与原稿相同（原稿有几个选项，ch 里就有几个数组，一个不能少）。全文不超过 550 字。json 写成紧凑的一行。
【要改得看得出来】原稿多半很短，只是个骨架。你要把它写成一场有血肉的戏：在场的每个园里人至少开口一次，话要带着他的性情和他记得的事；旁白要有两三处原稿没有的、看得见的细节（手上的茧、桌上的东西、天气）；不要原样照抄原稿的句子，除非那句已经很好。
【样子】原稿：旁白：月底对账。/旁白：每一笔都对得上。/c1说：东家过目。少一文，从我工钱里扣。/选项1「一笔一笔查到底」（原稿没写）/选项2「合上账本，不查了」c1说：东家。物：一盏灯笼。c1 是个镖师出身的账房，性情耿直、好酒。
改写：{"play":[["nar","月底。灯笼挂在账房门口，还没到点的时候。"],["act","c1","hold"],["nar","他把账本摊开，四个角拿镇纸压平。押镖的人管账，字写得像刀刻的。"],["say","c1","东家过目。少一文，从我工钱里扣。","平"],["nar","你翻了两页。每一笔都对得上，连你自己忘了的零头也在。"],["say","c1","看账费眼。看完了，我去打酒。","笑"],["act","me","read"]],"ch":[[["nar","你一笔一笔查到底。灯笼点上了，又添了一回油。"],["say","c1","查吧。查得细，我睡得踏实。","平"],["nar","最后一页合上，一文不差。他站了一晚上，腰板还是直的。"]],[["act","me","hold"],["say","c1","东家。","惊"],["nar","你把账本合上，推回去。他愣了一下，把灯笼摘下来，照着你出了门。"]]]}`;
const NUMRE = /\d+|[一二两三四五六七八九十百千半]+(?=文|两|斤|年|日|个|岁|遍|回|天|担|亩|里|成|石|块|只|口)/g;
export function remixReq(g, sc, r = Math.random) { if (!sc || sc.seed === 'years' || sc.seed === 'muse' || sc.seed === 'open' || sc.ai) return null; const all = [sc.play, ...sc.ch.map((c) => c.play || [])]; if (all.some((P) => (P || []).some((b) => !['nar', 'say', 'act', 'move', 'fx', 'wait', 'cam', 'shake'].includes(b[0]))) || sc.ch.some((c) => c.win || c.lose) || sc.ch.length > 4) return null;
  const U = g.museU = g.museU || {}, ids = ['me', ...(sc.cast || []).filter((k) => k && k.id && k.id !== 'me').map((k) => k.id)], info = (id) => { const k = (sc.cast || []).find((q) => q && q.id === id) || {}, c = g.chars[id]; return c ? who(g, c) : `${id}|${k.name || '（没有名字）'}|${k.f ? '女' : '男'}，${k.age || '?'}岁|${k.job || '路人'}|${k.bio || '生人'}`; }, nm = (id) => id === 'me' ? '你' : (g.chars[id] && g.chars[id].name) || ((sc.cast || []).find((q) => q && q.id === id) || {}).name || ((sc.cast || []).find((q) => q && q.id === id) || {}).job || id;
  const L = (P) => (P || []).filter((b) => ['nar', 'say', 'act', 'move'].includes(b[0])).map((b) => b[0] === 'nar' ? `旁白：${b[1]}` : b[0] === 'say' ? `${b[1]}（${nm(b[1])}）说：${b[2]}` : b[0] === 'act' ? `[${b[1]} 做动作 ${b[2]}]` : `[${b[1]} 走到 ${b[2]}]`).join('\n');
  const me = g.chars.me, inC = new Set(ids), names = ids.map(nm), op = OBJ.filter((t) => !U['o' + t]), obj = r() < .7 ? pk(op.length ? op : OBJ, r) : '';
  // 旧事：有原文摘要、两年以前、最好牵涉这场戏里的人
  const old = (g.chron || []).filter((c) => c.f && g.day - c.day >= 64 && !U['x' + c.day] && !/马贼|赶了一回集|风声|一个人过/.test(c.x || '')), rel = old.filter((c) => names.some((n) => n !== '你' && n.length > 1 && c.f.includes(n))), ev = null; void rel; // 旧事放进混编，十回有六回说岔，先不放
  const txt = all.map((P) => (P || []).map((b) => b[0] === 'nar' ? b[1] : b[0] === 'say' ? b[2] : '').join('')).join('');
  if (txt.length > 280) return null;
  const msg = [`【主角】${g.meName}，${me.f ? '女' : '男'}，${me.age}岁，${g.title}。${canCult(me) ? '' : '凡骨，不能修行。'}戏里称“你”。眼下是${'春夏秋冬'[Math.floor((g.day - 1) / 8) % 4]}天，景物只写这个季节的。`,
    `【这场戏里的人】id|姓名|性别年纪|营生|性情与来历\nme|你\n${ids.slice(1).map(info).join('\n') || '（只有主角）'}`,
    obj ? `【物】${obj}` : '', ev ? `【旧事】${((y) => y > 40 ? '几十年前' : y > 12 ? '十几年前' : y > 5 ? '好些年前' : '前几年')(Math.round((g.day - ev.day) / 32))}的一场，原文摘要：${ev.f}` : '',
    `【原稿】〔${sc.t || ''}〕\n${L(sc.play)}\n${sc.ch.map((c, i) => `选项${i + 1}「${c.t}」的后果：\n${L(c.play) || '（原稿没写，你补两条，只写这个选项直接看得见的结果）'}`).join('\n')}`].filter(Boolean).join('\n');
  return { msg, ids: inC, obj, ev: ev ? ev.day : null, txt, evf: ev ? ev.f : '', n: sc.play.filter((b) => b[0] === 'nar' || b[0] === 'say').length }; }
export function remixApply(g, sc, Q, t, parse) { const no = (w) => { Q.why = w; return null; }, j = typeof t === 'string' ? parse(t) : t; if (!j || !Array.isArray(j.play) || !Array.isArray(j.ch) || j.ch.length < sc.ch.length) return no(!j ? '格式:截断' + String(t).length : '格式:选项' + (j.ch && j.ch.length) + '/' + sc.ch.length); j.ch.length = sc.ch.length;
  let txt = ''; const line = (b) => { if (!Array.isArray(b)) return null; let [k, a, c, d] = b; if (k === 'nar') { if (typeof a !== 'string' || !a.trim() || a.length > 120) return 0; a = a.trim().split(g.meName).join('你'); txt += a; return ['nar', a]; }
    if (k === 'say') { if (!Q.ids.has(a) || typeof c !== 'string' || c.replace(/[。，！？…—\s]/g, '').length < 2 || c.length > 60) return 0; txt += c; return ['say', a, c.trim(), ['平', '怒', '笑', '悲', '惊', '冷', '羞'].includes(d) ? d : '平']; }
    if (k === 'move') return Q.ids.has(a) && ['L', 'R', 'C', 'OUT'].includes(c) ? ['move', a, c, ['walk', 'slow', 'run'].includes(d) ? d : 'walk'] : null; if (k === 'act') return Q.ids.has(a) && ACTS.has(c) ? ['act', a, c] : null; return null; }, walk = (L) => { if (!Array.isArray(L)) return null; const o = []; for (const b of L) { const x = line(b); if (x === 0) return null; if (x) o.push(x); } return o; };
  const play = walk(j.play), chs = j.ch.map(walk); if (!play || chs.some((c) => !c || !c.length || c.length > 6)) return no('分镜不合'); const n = play.filter((b) => b[0] === 'nar' || b[0] === 'say').length; if (n < Math.max(3, Q.n * .6) || n > Math.max(11, Q.n + 5)) return no('长短不合:' + n + '/' + Q.n);
  { const m = txt.match(BAD); if (m) return no('忌词:' + m[0]); }
  // 钱数与数目：原稿有的要在，原稿和旧事都没有的不许冒出来
  const nums = (x) => new Set(x.match(NUMRE) || []), A = nums(Q.txt), B2 = nums(txt), E = nums(Q.evf); for (const x of A) if (/\d/.test(x) && !B2.has(x)) return no('丢了数目:' + x); { const big = (x) => new Set(x.match(/\d+|[一二两三四五六七八九十百千半]+(?=文|两银|斤|石|担|亩)|[二三四五六七八九]?[十百千][一二三四五六七八九十百千]*(?=年|岁)/g) || []), A2 = big(Q.txt), E2 = big(Q.evf); for (const x of big(txt)) if (!A2.has(x) && !E2.has(x)) return no('添了数目:' + x); }
  // 人名：原稿里提到的园里人，新稿不许换；新稿不许冒出原稿、旧事里都没有的园里人
  for (const c of Object.values(g.chars)) { if (!c.name || c.name.length < 2 || c.id === 'me') continue; const a = Q.txt.includes(c.name), b = txt.includes(c.name); if (b && !a && !Q.evf.includes(c.name) && !Q.ids.has(c.id)) return no('添了人:' + c.name); }
  if (/(爷爷|孙女|孙子|孙儿|我爹|我娘|老仆|你爹|你娘)/.test(txt) && !/(爷爷|孙女|孙子|孙儿|我爹|我娘|老仆|你爹|你娘)/.test(Q.txt + Q.evf)) return no('添了亲人');
  const U = g.museU = g.museU || {}; if (Q.obj && txt.includes(Q.obj.replace(/^一./, '').slice(-2))) U['o' + Q.obj] = 1; if (Q.ev != null && Q.evf) U['x' + Q.ev] = 1;
  // 原稿里非文字的分镜（特效、出场）留一份：进场的走位放在最前，其余丢弃
  const keep = sc.play.filter((b) => b[0] === 'fx'); sc.play = [...play, ...keep.slice(0, 1)]; sc.ch.forEach((c, i) => { c.play = chs[i]; }); sc.ai = 2; return sc; }
export const REMIX_CHECK = `你是小说的校对。给你一场戏的原稿和改写稿，还可能有一段「旧事」原文。只判断改写稿有没有硬伤，不评文笔。硬伤指：①改了原稿的事（谁做了什么、谁说了什么意思、钱数、选项的后果）；②添了原稿和旧事里都没有的往事、亲人、旧相识；③提旧事时与旧事原文不符（人对调了、经过改了、续写了后来）；④有读不通的句子、半截话、所指不明的话；⑤同一场里前后矛盾。旁白用“你”称呼主角是对的。添几句眼前的景物和反应不算硬伤。只输出 json：{"ok":true} 或 {"ok":false,"why":"哪一句，什么毛病，20字内"}。拿不准就算没有。`;
export async function remix(g, sc, ask, parse, r = Math.random) { const Q = remixReq(g, sc, r); if (!Q) return { n: 0, why: '不改' }; const bak = JSON.stringify({ play: sc.play, ch: sc.ch.map((c) => c.play) }), keepU = JSON.stringify(g.museU || {}), undo = (w) => { const b = JSON.parse(bak); sc.play = b.play; sc.ch.forEach((c, i) => { c.play = b.ch[i]; }); delete sc.ai; g.museU = JSON.parse(keepU); return { n: 0, why: w }; };
  let t; try { t = await ask(REMIX_SYS, Q.msg, { max: 1780, temp: .9 }); } catch (x) { return { n: 0, why: '网络' }; } if (!remixApply(g, sc, Q, t, parse)) return undo(Q.why);
  try { const nm = (id) => id === 'me' ? '你' : (g.chars[id] && g.chars[id].name) || id, L = (P) => P.filter((b) => b[0] === 'nar' || b[0] === 'say').map((b) => b[0] === 'nar' ? b[1] : `${nm(b[1])}：“${b[2]}”`).join('\n'), v = parse(await ask(REMIX_CHECK, `${Q.msg}\n\n【改写稿】\n${L(sc.play)}\n${sc.ch.map((c, i) => `选项${i + 1}「${c.t}」：\n${L(c.play)}`).join('\n')}`, { max: 80, temp: 0 })); if (v && v.ok === false) return undo('二审：' + String(v.why || '').slice(0, 40)); } catch {}
  return { n: 1, ev: !!Q.evf, obj: Q.obj }; }
