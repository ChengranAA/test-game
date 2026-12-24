// 经营成戏：遭劫（先有风声可以备，再到来犯那天）、打下来的地方被人讨、管事惹出的事。
// 这里只写骨架：谁、什么事、几条路、各自的代价与成算。血肉交给混编
import { call } from './people.js';
import { defense, power, here, defOf, canCult } from './sim.js';
const pk = (l, r) => l[r() * l.length | 0], say = (id, t, m) => ['say', id, t, m || '平'], nar = (t) => ['nar', t];
const G = (id, job, o = {}) => ({ id, job, f: 0, age: 30, pos: 'IN', ...o });
const S = (t, at, sky, cast, play, ch, note) => ({ t, at, sky, cast, play, note, ch: ch.filter(Boolean).map((c) => ({ ...c, free: c.cost ? 0 : 1, fx: { ...(c.fx || {}), big: 1 } })) });
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), he = (c) => c.f ? '她' : '他';
const adult = (g) => here(g).filter((c) => c.age >= 14 && c.hurt < 4);
const lossOf = (g, k = 1) => Math.round(Math.min(g.coin * .3, 1500 + g.tier * 2500) * k);
const odds = (x) => x >= 1.3 ? '守得住' : x >= .95 ? '五五之数' : '多半守不住';

export const OPS_ARCS = {
  // 〔落脚〕在路上的人，隔上一阵会碰到一处肯留人的地方。留不留，都由他
  stay(g, a, r) { if (!g.way) return null; const me = g.chars.me, price = cl(Math.round(g.coin * .5), 40, 400), who = pk([['村里的老里正', 66, 0], ['开染坊的寡妇', 47, 1], ['守渡口的老兵', 58, 0], ['庙里的火工', 61, 0]], r), old = me.age > 45;
    return S('落脚', 'village', pk(['黄昏', '昼', '雨'], r), [G('n1', who[0], { age: who[1], f: who[2] })], [nar(pk(['你在这地方多住了几天。没有人赶你，也没有人问你几时走。', '这地方的狗已经不朝你叫了。', '你在这里歇到第五天，有人开始给你留饭。'], r)), say('n1', pk(['村东头那间屋空了两年，屋后带一片地。原主没有后人。你要是肯留下，交一笔契钱，就是你的。', '我看你走得也够久了。这里有间空屋，有块荒地，缺一个肯住下来的人。'], r)), nar(old ? '你算了算，自己走了多少年。算不清。' : '你看了看那间屋。门是歪的，可是有门。')],
      [{ t: '留下，从此有个地方', cost: price, fx: { coin: -price, way: 'stay', mood: 4, th: ['走了许多年，在一处地方停了下来'] }, play: [nar('你把包袱放在那间屋的地上。它在同一个地方放过了夜，这是许多年里的头一回。')] }, { t: '住过这一季再走', fx: { skip: 8, mood: 3, coin: 20 }, play: [nar('你替人收了一季的庄稼。走的那天没有人送，门口放着一双新纳的鞋，不知道是谁放的。')] }, { t: '谢过，接着走', fx: { mood: 1, xp: 2 }, play: [say('n1', '走吧。屋子我给你留到明年开春。', '平'), nar('你知道明年开春你不会在这附近。对方大概也知道。')] }], '路上有一处地方肯留人：留下就不再漂着'); },
  // 风声：离来犯还有几天，这几天怎么用
  wind(g, a, r) {
    const R = g.raid; if (!R) return null; const F = g.facs.find((f) => f.id === R.who), n = g.windN = (g.windN || 0) + 1, w = adult(g)[0], d = Math.max(1, R.day - g.day), A = (p) => ({ k: 'raid', in: d, v: { p } }), c1 = Math.round(30 + g.tier * 60 + R.pow * .5), c3 = Math.round(50 + R.pow * 1.5);
    return S('风声', F ? 'inn' : 'village', '黄昏', w ? [{ id: w.id, pos: 'R' }] : [G('n1', '货郎', { age: 41 })],
      [nar(F ? `${F.n}的人在酒肆里放了话，说${d}日之内要来把账算清。话是特意说给你的人听的。` : (g.raidN || 0) > 0 ? '北边路上又见着那种马蹄印，钉的不是本地的掌。上一回是什么下场，院里的人都还记得。' : '集上的货郎今天收摊收得早。他说北边路上见着生马蹄印，钉的不是本地的掌，蹄印叠着蹄印，数不清是多少匹。'), say(w ? w.id : 'n1', w ? `东家，拿个主意。还有${d === 2 ? '两' : '零一二三四五六七八九十'[d] || d}天。` : '我明日就不来了。东家也早做打算。')],
      [{ t: '雇人守夜，把墙补一补', cost: c1, fx: { coin: -c1, arc: A('watch') }, play: [nar('来了七八个闲汉，要的工钱不低。墙上的豁口是连夜拿门板堵上的。')] },
        { t: '钱粮分三处埋了', om: '守不住的时候少丢些', fx: { mood: -2, arc: A('hide') }, play: [nar('埋的时候没有点灯。哪一处埋了多少，只有你一个人记得。')] },
        F ? { t: `备一份礼，托人去${F.n}递话`, cost: c3, om: '收不收，看那边的气消了没有', fx: { coin: -c3, arc: A('peace') }, play: [nar('礼是你亲手封的。带话的人走的时候，你叮嘱他只说三句，多一句都不要说。')] }
          : { t: '摸清他们落脚的地方，先动手', om: '夜里的事说不准，会死', fx: { arc: A('strike') }, play: [nar('你叫人把马蹄用布裹了。出门的日子定在没有月亮的那一晚。')] },
        { t: '照旧过日子', fx: { arc: A('') }, play: [nar('该开的门照开。只是夜里，院里没有一个人睡得实。')] }], `听到${R.n}要来的风声`);
  },
  // 来犯那天。风声那场选了什么，这里就是什么局面
  raid(g, a, r) {
    const R = g.raid; if (!R) return null; g.raid = null; g.raidCd = g.day + 100 + (r() * 80 | 0); const p = (a.v || {}).p || '', me = g.chars.me, F = g.facs.find((f) => f.id === R.who), n = g.raidN = (g.raidN || 0) + 1, H = adult(g), v = H.length ? H[r() * H.length | 0] : null,
      D = defense(g) * (p === 'watch' ? 1.35 : 1), x = D / Math.max(1, R.pow), L = lossOf(g, p === 'hide' ? .35 : 1), who = R.n, horse = Math.max(6, Math.round(R.pow / 3)), pay = Math.round(Math.max(20, Math.min(g.coin * .12, 500 + g.tier * 900)));
    const dies = v && H.length > 1 && r() < .15, lose = (k = 1, hm = 0) => ({ coin: -Math.round(L * k), mood: dies ? -18 : -12, raze: 1, ...(dies ? { die: [v.id] } : {}), hurt: { ...(v && !dies ? { [v.id]: 8 } : {}), ...(hm ? { me: hm } : {}) } }), win = { rep: 4, mood: 3 };
    const hold = () => { const ok = D * (.75 + r() * .5) >= R.pow; return { t: p === 'strike' ? '退回去，关门守' : '关门，守', om: odds(x), fx: ok ? win : lose(), play: ok ? [nar(pk(['他们冲了两回门。第二回退下去之后，就没有第三回了。', '墙头上的人把能扔的都扔了下去。天亮的时候，门外只剩几匹没人要的伤马。'], r)), ...(v ? [say(v.id, '东家，走了。真走了。', '笑')] : [])] : [nar(dies ? '门是第三回撞开的。挡在库房前头的人，他们没有绕开。' : pk(['门是第三回撞开的。他们没有杀人，只搬东西，搬得很熟。', '守到后半夜，墙角先破了。来的人不恋战，认准了库房走。'], r)), nar(p === 'hide' ? '库房里只有摆在面上的那一点。埋下去的三处，他们一处也没有找着。' : `等院里静下来，账房数了三遍：少了${L}文。`), ...(dies ? [nar(`${v.name}是在库房门口倒下的，没有挺到天亮。`)] : [])] }; };
    if (p === 'peace' && F && r() < .7) { const ok = r() < cl(x * .5, .2, .8); return S('回话', 'yard', '昼', [G('n1', `${who}的管事`, { age: 44 })], [nar('礼收下了。到了日子，来的不是人马，是一个管事模样的人，夹着一本册子。'), say('n1', '我们当家的说，这回不来了。往后每年这个数，两家就算认得。')],
      [{ t: '认下这个数', cost: pay, fx: { coin: -pay, fac: { [F.id]: 18 }, rep: -2 }, play: [nar('他在册子上添了一行。你的名字夹在一串铺户中间，不前不后。')] }, { t: '礼是礼，钱没有', om: '他合上册子的手很慢', fx: ok ? { fac: { [F.id]: 4 }, rep: 4 } : lose(.6), play: ok ? [nar('他看了你半晌，笑了。'), say('n1', '当家的说过，东家多半是这句话。他说这样的人，可以不收。')] : [nar('三天之后人马还是来了，比放话的时候少一半，下手却重。')] }], `${who}派人来回话`); }
    if (p === 'strike') { const okF = r() < cl(.25 + x * .3, .2, .75), dead = !okF && !canCult(me) && r() < .2, okC = r() < .8; return S('先手', 'woods', '夜', v ? [{ id: v.id, pos: 'R' }] : [], [nar(`他们落脚在北边的林子里。${horse}匹马拴成两排，守夜的只有一个，抱着刀打盹。`), ...(v ? [say(v.id, '东家，火折子我带了。用不用，您说。')] : [])],
      [{ t: '放火烧马', om: '烧起来就收不住，会死', fx: okF ? { rep: 7, mood: 4 } : dead ? { end: '死在夜袭的林子里' } : lose(.5, 8), play: okF ? [nar('火是从下风口点的。马惊了，拖着桩子往人堆里冲。你们退到坡上，看着那片林子亮了半夜。'), nar('天亮以后，那伙人再没有在这一带露过面。')] : [nar('火没有烧起来，露水太重。守夜的那个人其实没有睡。'), nar(dead ? '你听见弓弦响的时候，已经来不及了。' : '你是被人拖着回来的。两天以后他们还是来了，来的人少了些，火气大了许多。')] },
        { t: '割了缰绳就走', fx: okC ? { rep: 2, mood: 2 } : lose(.5, 5), play: okC ? [nar('天亮的时候，林子里的人在满山找马。找了两天，没有凑齐一半，就散了。')] : [nar('割到第二排，有一匹马叫了。你们是一路被追着回来的，门还没有闩上，人就到了。')] }, hold()], `夜里去摸${who}的营`); }
    const ally = g.facs.find((f) => f.att >= 40 && f.id !== R.who), mp = power(g, me), okS = mp * (.8 + r() * .6) >= R.pow * .45, deadS = !okS && !canCult(me) && r() < .3;
    return S('来犯', 'yard', pk(['夜', '黄昏'], r), [G('n1', F ? `${who}领头的` : '马贼头子', { age: 39 }), ...(v ? [{ id: v.id, pos: 'R' }] : [])],
      [...(p === 'peace' ? [nar('备的那份礼原封退了回来，上头多压了一块石头。')] : []), nar(n > 1 && !F ? `又是马蹄声。这一回来了${horse}骑，领头的换了人，路却认得很熟。` : `${who}到了。${horse}骑，在门外一字排开，没有人下马。`), nar(x >= 1.3 ? (p === 'watch' ? '墙头上你雇来的人站满了。门外的人往上看了一阵，队形有些散。' : '你数了数门外的人，又数了数院里的。数完，心里稳了些。') : x >= .85 ? '两边的人数差不多。差的是，他们是吃这碗饭的。' : '院里能拿家伙的，不到门外的一半。'), say('n1', F ? '上回的账，今天算。' : '开门。只要东西，不要命。')],
      [hold(), { t: '开门，认个数', cost: pay, om: '认了一回，就有下一回', fx: { coin: -pay, rep: -3, mood: -3 }, play: [nar(`${pay}文，装在两只口袋里抬出去。领头的掂了掂，没有数。`), say('n1', '东家是明白人。')] },
        ally ? { t: `点起烽烟，等${ally.n}的人`, om: '人情是要还的', th: [`欠着${ally.n}一回援手`], fx: { fac: { [ally.id]: -14 }, rep: 2, mood: 2 }, play: [nar(`烟升起来不到两个时辰，${ally.n}的旗子就到了坡上。门外的人看了看，拨马走了，一箭没有放。`), nar('来援的人在你这里吃了一顿饭。临走，领队的说：这一顿，记在账上。')] }
          : { t: '你一个人走出去，找领头的说话', om: '一个人对一队人，会死', fx: okS ? { rep: 8, mood: 5 } : deadS ? { end: `死在${who}的刀下` } : lose(.6, 10), play: okS ? [nar('你空着手走到他马前。说了什么没有人听见，只看见他先把刀收了回去。'), say('n1', '走。这一家，往后绕着走。')] : [nar(pk(['你走到他马前，话只说了半句。', '他听你说完了，点了点头，然后抬了一下手。', '你报了自己的名字。马上的人笑了，说没听过。'], r)), nar(deadS ? '刀落下来的时候，院里的人都看见了。门是他们自己打开的。' : '你醒过来是第二天。院里很静，库房的门敞着。')] }], `${who}来犯`);
  },
  // 出征：钱粮已经装车，到了地方怎么打
  march(g, a, r) {
    const id = (a.v || {}).id, R = g.regs[id]; if (!R || R.own === 'me') return null; const F = g.facs.find((f) => f.id === R.own), nm = R.n || '那地方', me = g.chars.me, H = adult(g), best = H.slice().sort((p, q) => power(g, q) - power(g, p))[0], own = Object.values(g.regs).filter((q) => q.own === 'me').length,
      A = power(g, me) + H.reduce((s, c) => s + power(g, c) * .5, 0), need = (R.g || 10) * (1 + g.tier * .35 + Math.max(0, own - 2) * .1), x = A / Math.max(1, need), c0 = (a.v || {}).c || 0, od = (y) => y >= 1.5 ? '稳' : y >= 1.05 ? '五五之数' : '悬', roll = (k) => A * k * (.7 + r() * .6) >= need;
    const win = (hid) => ({ reg: { [id]: 'take' }, ...(hid ? { hurt: { [hid]: 6 } } : {}) }), lose = (dead) => ({ mood: -10, rep: -3, hurt: { me: 8, ...(best && !dead ? { [best.id]: 8 } : {}) }, ...(dead && best ? { die: [best.id] } : {}), ...(F ? { fac: { [F.id]: -25 } } : {}), ...(F && r() < .4 ? { raid: { who: F.id, days: 6 } } : {}) });
    const o1 = roll(1), o2 = roll(1.25), d2 = !o2 && r() < .5, o3 = roll(1.4), c3 = Math.round(c0 * .6 + 40), v = H.length ? H[r() * H.length | 0] : null;
    return S('出征', id === 'yong' ? 'street' : 'road', '昼', best ? [{ id: best.id, pos: 'R' }] : [], [nar(`${nm}在前头了。${id === 'yong' ? '城墙比你想的高，垛口后头的人影一个挨一个。' : x >= 1.5 ? '寨墙不高，墙头上的人不多，站得也稀。' : x >= 1.05 ? '寨门关着，墙头上的人和你带来的差不多。' : '墙头上的人比你带来的多。他们看着你的队伍，没有人慌。'}`), ...(best ? [say(best.id, pk(['东家，怎么打，您说。', '弟兄们都看着您。', '趁他们还没睡醒？'], r))] : [nar('你身边没有一个能替你打头阵的人。')])],
      [{ t: '白日强攻', om: od(x), fx: o1 ? win(v && r() < .5 ? v.id : null) : lose(0), play: o1 ? [nar('梯子搭上去三回，第三回有人翻过了墙头。晌午以前，门从里头开了。')] : [nar('梯子搭上去三回，三回都被推了下来。你是被人架着退下来的。')] },
        best ? { t: `夜里摸进去，${best.name}打头`, om: `${od(x * 1.25)}；败了${he(best)}回不来`, fx: o2 ? win(best.id) : lose(d2), play: o2 ? [nar(`${best.name}带着十来个人从水门摸了进去。天亮的时候，门楼上换了旗。`)] : [nar(`水门里头有人等着。${d2 ? best.name + '没有出来。' : best.name + '是爬着出来的。'}`)] } : null,
        { t: '围住，断它的粮道', cost: c3, om: `${od(x * 1.4)}；多花钱粮，家里空一季`, fx: o3 ? { coin: -c3, skip: 8, ...win(null) } : { coin: -c3, skip: 8, ...lose(0) }, play: o3 ? [nar('围到第三个月，里头有人半夜缒下墙来，说愿意开门，只求不要翻旧账。')] : [nar('围到第三个月，先断粮的是你这边。撤的那天夜里，城里有人出来追了一阵。')] },
        { t: '看过了，收兵', fx: { coin: Math.round(c0 * .5), rep: -1 }, play: [nar('你在坡上看了半日，叫人把车掉了头。装上车的钱粮，路上吃掉了一半。')] }], `出征${nm}`);
  },
  // 打下来的地方，原主来讨
  press(g, a, r) {
    const id = (a.v || {}).id, R = g.regs[id]; if (!R || R.own !== 'me' || !R.force) return null; const F = g.facs.find((f) => f.id === R.was); if (!F) return null; const b = R.boss && g.chars[R.boss] && g.chars[R.boss].st === 'here' ? g.chars[R.boss] : null, nm = R.n || '那地方',
      D = power(g, g.chars.me) + adult(g).reduce((s, c) => s + power(g, c) * .5, 0) + (b ? power(g, b) * .5 : 0), x = D / Math.max(1, (F.pow || 30) * .8, D * (.6 + r() * .8)), ok = x * (.8 + r() * .45) >= 1, c2 = Math.round(180 + (R.g || 10) * 12 + g.tier * 150);
    return S('讨地', 'road', '昼', [G('n1', `${F.n}的来人`, { age: 52 }), ...(b ? [{ id: b.id, pos: 'R' }] : [])], [nar(`${F.n}的人到了${nm}地界外头，扎了营，没有动手。领头的递进来一张旧地契，年月在你打下这地方之前。`), say('n1', '地是抢去的，契是我们的。东家给句话，还，还是不还。'), ...(b ? [say(b.id, '东家，他们在等您一句话。弟兄们也在等。')] : [nar('这地方你一直没有派人镇守。地界上的人，都在看两边的脸色。')])],
      [{ t: '不还。守', om: odds(x * (b ? 1 : .8)), fx: ok ? { reg: { [id]: 'hold' }, rep: 6, fac: { [F.id]: -10 }, ...(b && r() < .35 ? { hurt: { [b.id]: 6 } } : {}) } : { reg: { [id]: 'lose' }, rep: -5, mood: -8, ...(b ? { hurt: { [b.id]: 8 } } : {}) }, play: ok ? [nar('他们攻了一天。傍晚收兵的时候，把那张旧地契留在了营地上，没有带走。'), nar(`${nm}从这一天起，才算真是你的。`)] : [nar('界碑是第二天清早被推倒的。你的人退下来，一路上没有人说话。')] },
        { t: '三成岁入换一张新契', cost: c2, fx: { coin: -c2, reg: { [id]: 'hold' }, fac: { [F.id]: 20 } }, play: [nar('新契一式两份。他们按手印的时候，眼睛看的是你身后的仓房。'), say('n1', '东家会做买卖。地还是东家的，账是两家的。')] },
        { t: '把地还回去', fx: { reg: { [id]: 'lose' }, fac: { [F.id]: 30 }, rep: -2, mood: -3 }, play: [nar(`你的人从${nm}撤回来，带回一车没来得及用的木料。`), ...(b ? [say(b.id, '我守了这些日子，东家一句话就还了。', '悲')] : [])] }], `${F.n}来讨${nm}`);
  },
  // 打下来的地方没有人守：先有一场，再丢
  slip(g, a, r) {
    const id = (a.v || {}).id, R = g.regs[id]; if (!R || R.own !== 'me' || !R.force || (R.boss && g.chars[R.boss] && g.chars[R.boss].st === 'here')) return null; const nm = R.n || '那地方', c = Math.round(120 + (R.g || 10) * 8 + g.tier * 120);
    return S('失守', 'road', '黄昏', [G('n1', '地界上的保正', { age: 57 })], [nar(`${nm}那头没有你的人。这一季的租子只收上来四成，界碑叫人挪了三十步。`), say('n1', '东家，再不来人，下一季小的就不用来报账了。')],
      [{ t: '出钱雇一队人长驻', cost: c, fx: { coin: -c, reg: { [id]: 'hold' } }, play: [nar('人是从外乡雇的，不认得本地任何一家。界碑挪回了原处，底下新垫了三块石头。')] },
        { t: '亲自去坐镇一季', fx: { skip: 8, reg: { [id]: 'hold' }, mood: -2 }, play: [nar(`你在${nm}住了一季。走的时候，街上的人已经知道该朝哪边点头。`)] },
        { t: '放手', fx: { reg: { [id]: 'lose' }, rep: -3 }, play: [say('n1', '那小的就照旧例办了。'), nar('他说的旧例，是你来之前的旧例。')] }], `${nm}无人镇守`);
  },
  // 屋里的人与别人有情，叫你知道了
  affair(g, a, r) {
    const sp = g.chars[a.a], o = g.chars[a.b]; if (!sp || !o || sp.st !== 'here' || o.st === 'dead') return null; const T = g.ties || []; if (!T.some((t) => t.k === '夫妻' && (t.a === 'me' && t.b === sp.id || t.b === 'me' && t.a === sp.id)) || !T.some((t) => t.k === '情' && (t.a === sp.id && t.b === o.id || t.b === sp.id && t.a === o.id))) return null;
    const ok = sp.love >= 45 || r() < .3, near = o.st === 'here';
    return S('察觉', 'home', '夜', [{ id: sp.id, pos: 'R' }], [nar(`你是从一件小事上看出来的：${o.name}的袖口，补的是${sp.name}的针脚。`), nar('这件事，院里不止你一个人知道。你是最后一个。'), say(sp.id, '你有话要问我。')],
      [{ t: '问。当面问清楚', om: sp.love >= 45 ? '' : `${he(sp)}未必回头`, fx: ok ? { untie: [[sp.id, o.id, '情']], love: { [sp.id]: 6 }, mood: -3, mem: { [sp.id]: '那件事你当面问了我，没有骂人' } } : { love: { [sp.id]: -10 }, mood: -8 }, play: ok ? [nar(`${he(sp)}说了很久，说到后来是哭着说的。天亮以前，${he(sp)}把那件补过的衣裳拆了线。`)] : [say(sp.id, '你问晚了。', '悲'), nar('这一夜，谁也没有再说话。')] },
        near ? { t: `把${o.name}打发走`, fx: { leave: [o.id], untie: [[sp.id, o.id, '情']], love: { [sp.id]: -10 }, mood: -4 }, play: [nar(`${o.name}第二天就走了，工钱是你多结的。${sp.name}站在门里，没有出来送。`)] } : null,
        { t: '写一纸和离书，放人走', fx: { untie: [['me', sp.id, '夫妻']], leave: near ? [sp.id, o.id] : [sp.id], rep: 2, mood: -10 }, play: [nar('你写得很慢，写坏了两张。'), say(sp.id, '……你保重。', '悲'), nar(`${he(sp)}走的时候，只带了来时的那只箱子。`)] },
        { t: '不问', th: ['屋里那件事，你一直没有问'], fx: { mood: -6 }, play: [say('me', '没有。睡吧。'), nar('灯是你吹的。')] }], `察觉${sp.name}与${o.name}的事`);
  },
  // 管事惹出的事。五种，按那个人的底子挑，挨着两回不重样
  steward(g, a, r) {
    const L = Object.values(g.bld).filter((b) => b.boss && g.chars[b.boss] && g.chars[b.boss].st === 'here' && defOf(b).sk); if (!L.length) return null;
    const sk0 = L.find((b) => g.chars[b.boss].skim > 0), b = sk0 || pk(L, r), c = g.chars[b.boss], bn = defOf(b).n, id = c.id, M = Math.max(30, Math.round(40 * (1 + g.tier * 1.5) * (b.lv || 1))), F = pk(g.facs.filter((f) => Object.values(g.regs).some((q) => q.own === f.id)).concat(g.facs.slice(0, 0)), r) || { id: '', n: '几家行商', att: 0 };
    const K = sk0 ? 'skim' : pk(['brawl', 'poach', 'idea', 'short'].filter((k) => k !== g.opsK && (k !== 'poach' || c.love < 70)), r); g.opsK = K;
    if (K === 'skim') { const lost = Math.round(c.skim); c.skim = 0; const ok = r() < (c.love > 25 ? .7 : .4); return S('短账', 'study', '夜', [{ id, pos: 'R' }], [nar(`${bn}的账，三个月对下来少了${lost}文。少得很匀，每天一点。`), say(id, '东家今天怎么有空翻账。')],
      [{ t: '当面问', om: c.love > 25 ? '' : `${he(c)}未必肯认`, fx: ok ? { coin: Math.round(lost * .7), loyal: { [id]: 10 }, mem: { [id]: '你当面问过我账上的事，没有声张' } } : { loyal: { [id]: -10 }, love: { [id]: -6 } }, play: ok ? [nar(`${he(c)}站了很久，回屋取出一只布包，放在账本上。里头的钱，用掉了三成。`)] : [say(id, '东家是信账，还是信人。', '怒'), nar('账本合上了。那笔钱到底没有下文。')] },
        { t: `${bn}换个人管`, fx: { fire: [id], loyal: { [id]: -14 }, rep: 1 }, play: [nar(`钥匙是${he(c)}自己交出来的，放在桌角，没有递到你手上。`)] },
        { t: '不提账，给添工钱', cost: M, fx: { coin: -M, loyal: { [id]: 16 } }, play: [nar(`你只说活重，钱该添。${he(c)}接钱的手停了一下。`)] }, { t: '只当没看见', fx: { mood: -2 }, play: [nar('你把账本放回原处，连翻到哪一页都摆得和原来一样。')] }], `${bn}的账对不上`); }
    if (K === 'brawl') { const hit = r() < .4; return S('动手', 'street', '昼', [{ id, pos: 'R' }, G('n1', `${F.n}的人`, { age: 33 })], [nar(`${call(c)}在${bn}门口跟人动了手。对面是${F.n}的人，是躺着被抬回去的。`), say(id, '是他先掀的摊子。东家要罚，我认。')],
      [{ t: '备礼登门赔罪', cost: M, fx: { coin: -M, fac: { [F.id]: 6 }, loyal: { [id]: -4 } }, play: [nar(`礼送到了。${F.n}那边收得很快，话却一句软的也没有。`)] },
        { t: '护着自己人', om: '那边记仇', fx: { loyal: { [id]: 12 }, fac: { [F.id]: -12 }, rep: -2, ...(hit ? { raid: { who: F.id, days: 8 } } : {}) }, play: [say('me', '我的人，我自己管。'), nar(hit ? '当天夜里，对面就有人在街口数你家的门窗。' : '对面的人在街口站了一阵，散了。')] },
        { t: `让${he(c)}自己去磕头`, fx: { loyal: { [id]: -10 }, fac: { [F.id]: 3 }, rep: 2 }, play: [nar(`${he(c)}去了，回来的时候额头是青的。此后三天没有跟你说过一句账以外的话。`)] }], `${c.name}在${bn}跟人动了手`); }
    if (K === 'poach') { const ok = c.love >= 30 || r() < .3; return S('挖人', 'yard', '黄昏', [{ id, pos: 'R' }], [nar(`对街新开的一家给${call(c)}开了双份工钱。这话是${he(c)}自己来告诉你的。`), say(id, '东家，我没应。也没回绝。')],
      [{ t: '添到一样多', cost: Math.round(M * 1.5), fx: { coin: -Math.round(M * 1.5), loyal: { [id]: 14 } }, play: [say(id, '那我就回了那边。')] },
        { t: '不添钱，说旧情', om: c.love >= 30 ? '' : '情分够不够，你心里没数', fx: ok ? { loyal: { [id]: 8 }, love: { [id]: 4 } } : { leave: [id], mood: -4 }, play: ok ? [nar(`你说起${he(c)}刚来的那一年。${he(c)}听完，把那边送来的定钱原样退了。`)] : [nar(`你说起${he(c)}刚来的那一年。${he(c)}听着，一直在点头。月底，${bn}的钥匙挂在了门环上。`)] },
        { t: '放人，好聚好散', fx: { leave: [id], rep: 3, mood: -2 }, play: [nar(`你多结了一个月的工钱。${he(c)}走的那天，把柜上的东西一样一样点给接手的人。`)] }], `有人来挖${c.name}`); }
    if (K === 'idea') { const st = M * 2, ok = r() < cl(.35 + ((c.sk || {})[defOf(b).sk] || 0) / 200, .3, .8); return S('主意', 'study', '夜', [{ id, pos: 'R' }], [say(id, `东家，${bn}照现在的做法，一年到头就是这么多。给我一笔本钱，我想换个做法。`), nar(`${he(c)}说了小半个时辰。有些地方你听懂了，有些地方${he(c)}自己也没想透。`)],
      [{ t: '给足本钱，让' + he(c) + '试', cost: st, om: `成不成，看${he(c)}的本事`, fx: ok ? { coin: Math.round(st * 1.6), loyal: { [id]: 8 }, rep: 2 } : { coin: -st, loyal: { [id]: -3 } }, play: [nar(ok ? `三个月以后，${bn}的进项翻了一番。本钱回来了，还多出一大截。` : `三个月以后，${he(c)}把剩下的一点钱还到你桌上，没有抬头。`)] },
        { t: `给一半，另一半${he(c)}自己垫`, cost: M, fx: ok ? { coin: Math.round(M * .8), loyal: { [id]: 12 } } : { coin: -M, loyal: { [id]: -8 } }, play: [nar(ok ? `成了。${he(c)}分走的那一份，比一年的工钱还多。` : `没成。${he(c)}垫进去的，是攒了好些年的钱。`)] },
        { t: '不许', fx: { loyal: { [id]: -5 } }, play: [say(id, '是。'), nar(`${he(c)}把画了一半的图纸叠起来，带走了。`)] }], `${c.name}想给${bn}换个做法`); }
    const ok = F.att >= 10 || ['jiao', 'lao'].includes(g.org) || g.chars.me.realm >= 3 || r() < .35; return S('断货', 'street', '昼', [{ id, pos: 'R' }], [nar(`${bn}的货断了三天。上游的行市捏在${F.n}手里，说是涨价，其实是看你肯不肯低头。`), say(id, '东家，柜上只够撑到后天。')],
      [{ t: '照他们的价进', cost: M, fx: { coin: -M, fac: { [F.id]: 4 } }, play: [nar('货当天就到了，一斤不少。价钱比上个月高出三成。')] },
        { t: '登门说理', om: F.att >= 10 ? '' : '人家未必给你这个脸', fx: ok ? { fac: { [F.id]: 5 }, rep: 3 } : { fac: { [F.id]: -6 }, mood: -4, coin: -Math.round(M * .6) }, play: [nar(ok ? '茶喝到第三道，对面松了口：价钱照旧，只当是底下人弄错了。' : `你在门房坐了一个下午，没有人出来。回去以后，${bn}关了四天的门。`)] },
        { t: '绕远路，自己去拉', fx: { skip: 4, coin: -Math.round(M * .4), rep: 2 }, play: [nar(`${call(c)}带着车走了四天。拉回来的货成色差些，路却是自己的了。`)] }], `${bn}断了货`);
  },
};
