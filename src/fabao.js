// 法宝生成：本命法宝不是挑出来的，是这一世怎么过的，炉里就长出什么。
// 行事倾向（bent）一路记着：每回拍板的选项文字、过招的打法、得的底牌、探地里待人的样子。
// 炼宝时：最重的倾向定形制，第二重定禀性，灵根与出身定材料，身边人的遗物可以投进炉里。
export const BENTS = ['攻', '守', '诈', '仁', '狠', '财', '名', '隐', '探', '情'];
const KEY = { 攻: /抢攻|抢先|先出手|动手|冲上|追上|硬闯|硬接|迎上|应战|一招|打下来/, 守: /^守|撑起|等对面|等着|忍|退一步|让开|不必了|收功|收手|关窗|回去|稳/, 诈: /破绽|骗|诈|假装|瞒|套话|哄|偷|暗中|虚晃|装作|顺着他的话/, 仁: /救|留些|留下.*(水|粮|药)|放.*走|饶|帮|送.*回|赊|收留|分.*一半|背.*出去|埋了/, 狠: /灭口|不留|杀|逼|废了|斩|夺|抢了|补一|下死手|亮底牌：.*杀/, 财: /价|卖|买|赚|账|灵石|收下|要钱|讨价|铺子|利/, 名: /当众|报上|扬名|比试|擂|登台|名次|不肯低头|报了名/, 隐: /不说|只当没|悄悄|藏|绕开|避|不认|不露|装不知|走小路|不声张/, 探: /进去|看看|靠近|下去|探|试一试|闯|往里|摸过去|打听|问/, 情: /陪|等.*回来|守着|娶|嫁|认下|带.*走|写信|托人捎|抱|握.*手/ };
export const bent = (g) => g.bent || (g.bent = {});
export const bump = (g, k, n = 1) => { if (BENTS.includes(k)) bent(g)[k] = (bent(g)[k] || 0) + n; };
// 一回拍板：按选项的文字记一笔
export function bentText(g, t) { if (!g || !t) return; const s = String(t); for (const k of BENTS) if (KEY[k].test(s)) bump(g, k); }
// 一笔账：按后果再记一笔（钱、名望、情分、底牌）
export function bentFx(g, fx) { if (!fx) return; if (fx.coin > 30 || fx.stone > 0) bump(g, '财', .5); if (fx.rep > 2) bump(g, '名', .5); if (fx.love) { let up = 0; for (const k in fx.love) if (fx.love[k] > 2) up = 1; if (up) bump(g, '情', .5); } if (fx.trump && fx.trump.k) bump(g, { 保: '守', 杀: '狠', 情: '情', 柄: '诈' }[fx.trump.k]); if (fx.duel && fx.duel.k) bump(g, fx.duel.k); if (fx.duel && fx.duel.use === '杀') bump(g, '狠', 2); }
const rank = (g) => { const b = bent(g), o = g.org || '', base = { zu: '名', wai: '攻', san: '隐', mo: '狠', fan: '财', lu: '探', jiao: '攻', shao: '财', lao: '守' }[o]; return BENTS.map((k, i) => [k, (b[k] || 0) + (k === base ? 1.5 : 0) + ((g.day * 7 + i * 13) % 10) / 100]).sort((x, y) => y[1] - x[1]); };

// 形制：每种倾向四五样东西
const FORM = { 攻: ['剑', '刀', '梭', '戟', '飞针'], 守: ['钟', '盾', '鼎', '甲', '伞'], 诈: ['幡', '镜', '丝', '面具', '扇'], 仁: ['灯', '葫芦', '莲台', '钵', '拂尘'], 狠: ['钉', '锥', '轮', '钩', '匕'], 财: ['算盘', '秤', '钱', '印', '匣'], 名: ['旗', '琴', '印', '冠', '鼓'], 隐: ['纱', '珠', '环', '斗篷', '砂'], 探: ['罗盘', '尺', '舟', '灯笼', '镜'], 情: ['簪', '镯', '铃', '梳', '结'] };
// 禀性：第二重倾向给的。各有一样实在的好处
export const TRAIT = { 攻: ['锐', '出手重三分'], 守: ['厚', '每年能替你挡一回要命的'], 诈: ['幻', '斗法时对面的下一步，你看得真些'], 仁: ['温', '身上的伤好得快'], 狠: ['煞', '每年攒得出一记杀招'], 财: ['聚', '每年自己聚几块灵石'], 名: ['鸣', '出手有声，名望自己涨'], 隐: ['晦', '藏得住气息：要走的时候一定走得脱，劫道的也少盯上你'], 探: ['灵', '近了险地会自己发烫：高你一个大境界的人，你隔着老远就绕开了'], 情: ['系', '同一个人拴在一处，心定，每年人心涨一些'] };
const MAT = { 金: ['庚金', '寒铁', '星砂', '白铜', '剑冢残铁'], 木: ['雷击木', '千年藤', '阴沉木', '空心竹', '老桃根'], 水: ['沉水石', '蛟筋', '寒潭砂', '鲛绡', '井底银'], 火: ['地火晶', '赤铜', '火鸦羽', '炉心灰', '朱砂岩'], 土: ['镇山石', '黄玉', '窑变陶', '坟头土', '磨盘石'], 雷: ['雷纹铁', '紫电砂'], 风: ['鹏羽', '风蚀岩'], 冰: ['万年冰髓', '霜铁'] };
const PRE = { 金: ['庚金', '白虹', '断岳', '裂帛', '霜刃', '无声'], 木: ['青木', '回春', '听雨', '枯荣', '空山', '不凋'], 水: ['玄水', '沉渊', '照影', '无波', '夜潮', '洗尘'], 火: ['离火', '焚野', '赤霄', '余烬', '不夜', '炙心'], 土: ['戊土', '镇岳', '归藏', '厚载', '黄泉', '不动'], 雷: ['紫雷', '惊蛰', '无妄'], 风: ['巽风', '扶摇', '过隙'], 冰: ['玄冰', '封河', '不化'] };
const MOOD = { 攻: ['斩岳', '破军', '争先'], 守: ['镇山', '定风', '不移'], 诈: ['幻形', '千面', '虚实'], 仁: ['渡厄', '长明', '慈航'], 狠: ['绝命', '戮心', '无回'], 财: ['聚宝', '通宝', '万贯'], 名: ['鸣世', '扬尘', '惊世'], 隐: ['晦明', '藏锋', '无名'], 探: ['寻幽', '问路', '知远'], 情: ['同心', '相思', '不离'] };
const MW = { 剑: '一口', 刀: '一口', 匕: '一柄', 戟: '一杆', 钟: '一口', 鼎: '一口', 灯: '一盏', 灯笼: '一盏', 镜: '一面', 盾: '一面', 旗: '一面', 幡: '一面', 鼓: '一面', 珠: '一枚', 钱: '一枚', 钉: '一枚', 印: '一枚', 环: '一枚', 铃: '一枚', 簪: '一支', 算盘: '一把', 伞: '一把', 扇: '一把', 梳: '一把', 尺: '一把', 琴: '一张', 舟: '一叶', 飞针: '一匣', 丝: '一缕', 砂: '一捧', 纱: '一幅', 斗篷: '一领', 甲: '一领' };
export const GRADE = ['下品', '中品', '上品', '极品'];
const WHY = { 攻: '你这些年出手，总是抢在前头', 守: '你这些年遇事，总是先稳住了再说', 诈: '你这些年同人打交道，十句话里藏着三句', 仁: '你这些年见了落难的，总要伸一把手', 狠: '你这些年下手，没有留过余地', 财: '你这些年心里，一直有一本账', 名: '你这些年做事，总要做在人前', 隐: '你这些年走路，总挑没人的那一边', 探: '你这些年见了没去过的地方，脚就停不住', 情: '你这些年做的事，多半是为了身边的人' };
const pick = (L, s) => L[Math.abs(s) % L.length];
// 生成一件。o: { form 倾向, token 投进炉里的遗物 {n, who}, spend 多投了灵石 }
export function forge(g, o = {}) { const me = g.chars.me, R = rank(g), top = o.bentK || R[0][0], sec0 = R.find(([k]) => k !== top) || R[1], second = sec0[1] >= 3 && sec0[1] >= R[0][1] * .25 ? sec0[0] : top, wx = ((me.p && me.p.wx) || '')[0], el = PRE[wx] ? wx : '金木水火土'[(g.day + (me.age || 0)) % 5], seed = ((me.lk && me.lk.seed) || 7) + g.day * 3 + (o.salt || 0);
  const form = pick(FORM[top], seed), mat = pick(MAT[el], seed >> 2), tr = [second], total = BENTS.reduce((s, k) => s + (bent(g)[k] || 0), 0);
  if (o.token) tr.push('情'); const grade = Math.max(0, Math.min(3, (total > 60 ? 2 : total > 25 ? 1 : 0) + (o.spend ? 1 : 0) + (o.token ? 1 : 0) - (o.against ? 1 : 0)));
  const n = (seed % 3 === 0 ? pick(MOOD[top], seed >> 3) : pick(PRE[el], seed >> 1)) + form;
  const d = `${WHY[top]}。炉里的${mat}自己长成了${MW[form] || '一件'}${form}${o.token ? `；一同化进去的，还有${o.token.who ? o.token.who + '留下的' : ''}${o.token.n}` : ''}。`;
  return { n, form, fam: top, mat, el, tr: [...new Set(tr)], grade, lv: 0, d, day: g.day, tok: o.token ? o.token.n : '', who: o.token ? o.token.who || '' : '' }; }
// 旧档里三选一的那件，照新格式补齐
export const norm = (b) => { if (!b || b.fam) return b; const fam = { 剑: '攻', 盾: '守', 珠: '诈' }[b.k] || '攻'; return Object.assign(b, { form: b.k || '剑', fam, mat: '', el: '', tr: [{ 攻: '攻', 守: '守', 诈: '诈' }[fam]], grade: 1, lv: 0, d: '' }); };
export const has = (b, k) => !!(b && (b.tr || []).includes(k));
// 战力：按品阶与进阶算，占境界底子的一成到三成多
export const powMul = (b) => !b ? 0 : .07 + (b.grade || 0) * .035 + (b.lv || 0) * .04 + (b.fam === '攻' || b.fam === '狠' ? .05 : 0) + (has(b, '攻') ? .05 : 0);
export const readBonus = (b) => has(b, '诈') ? .15 : b && b.fam === '诈' ? .08 : 0;
export const line = (b) => !b ? '' : `本命法宝：${b.n}（${GRADE[b.grade || 0]}${b.lv ? `·${['', '二', '三'][b.lv] || b.lv + 1}转` : ''}，${(b.tr || []).map((k) => TRAIT[k][0]).join('·')}）`;
export const detail = (b) => !b ? [] : [`${b.n}　${GRADE[b.grade || 0]}${b.lv ? `　进过${b.lv}阶` : ''}`, b.d, ...(b.tr || []).map((k) => `${TRAIT[k][0]}：${TRAIT[k][1]}${k === '情' && b.who ? `（${b.who}）` : ''}`)].filter(Boolean);
// 进阶：结婴、化神时，法宝跟着长一重。长的是结丹之后最重的那一样
export function grow(g) { const b = norm(g.bm); if (!b) return ''; b.lv = (b.lv || 0) + 1; const add = (rank(g).find(([k]) => !b.tr.includes(k)) || [])[0]; if (add && b.tr.length < 4) b.tr.push(add); if (b.grade < 3 && b.lv % 2 === 0) b.grade++; return add ? `${b.n}跟着你进了一阶，多了一重“${TRAIT[add][0]}”：${TRAIT[add][1]}` : `${b.n}跟着你进了一阶`; }
// 每年一回：禀性的好处
export function yearly(g, T, addT, hasT) { const b = norm(g.bm); if (!b) return; if (has(b, '守') && !hasT(g, '保')) addT(g, '保', `${b.n}护主`, T); if (has(b, '狠') && !hasT(g, '杀')) addT(g, '杀', `${b.n}的一记`, T); if (has(b, '财')) g.stone += 2 + (b.grade || 0) + (b.lv || 0) * 2; if (has(b, '名')) g.rep += 1 + (b.lv || 0); if (has(b, '情')) g.mood = Math.min(100, (g.mood || 0) + 3); }
// 炼宝的三条路
export function options(g) { const R = rank(g), a = forge(g), alt = R.find(([k]) => k !== a.fam)[0], b = forge(g, { bentK: alt, against: 1, salt: 5 });
  const dead = Object.values(g.chars).filter((c) => c.id !== 'me' && c.token && (c.st === 'dead' || (c.love || 0) >= 60)).sort((x, y) => (y.st === 'dead') - (x.st === 'dead') || (y.love || 0) - (x.love || 0))[0];
  return { a, b, alt, tok: dead ? { n: dead.token, who: dead.name, id: dead.id, dead: dead.st === 'dead' } : null, why: WHY[a.fam], whyAlt: WHY[alt] }; }

// 形制在斗法里怎么动
const VERB = [[/剑|刀|匕|戟|梭/, '划出一道弧光'], [/针|钉|锥/, '散成一片细光，没有声音'], [/钟|鼎/, '迎风涨大，当头罩了下去'], [/盾|甲|伞/, '横着撞了过去'], [/幡/, '一展，黑气漫了半边天'], [/镜/, '转了半面，照定了对面'], [/丝|结/, '已经缠在了对面的腕上'], [/面具|纱|斗篷/, '把你的身形遮没了，再出现时已在对面身后'], [/扇/, '只扇了一下'], [/灯/, '亮了一亮，四下里的影子都往后退'], [/葫芦|钵|匣/, '口朝下一倾'], [/莲台|拂尘/, '轻轻一拂，对面的法术散了一半'], [/轮|钩|环/, '转着飞出去，绕了一个弯'], [/印/, '迎风就长，砸了下去'], [/算盘/, '珠子自己拨了三下，对面的灵力就乱了一息'], [/秤/, '秤杆一沉，对面的身子跟着矮了三寸'], [/钱/, '滴溜溜飞出去，打在对面的护罩上，叮的一声'], [/琴|鼓|铃/, '响了一声，对面的手抖了一下'], [/旗|冠/, '一卷，风往一边倒'], [/珠|砂/, '无声无息，已经到了对面身后'], [/罗盘|尺|舟/, '指定了对面，再没有偏过'], [/簪|镯|梳/, '从你袖里飞出去，快得你自己也没看清']];
export const verb = (b) => { if (!b) return ''; for (const [re, t] of VERB) if (re.test(b.form || '')) return `你的${b.n}${t}。`; return `你的${b.n}动了。`; };
export const style = (b) => !b ? '' : /钟|鼎|印|秤/.test(b.form) ? 'press' : /幡|面具|纱|斗篷|珠|砂/.test(b.form) ? 'veil' : /针|钉|锥|钱/.test(b.form) ? 'rain' : /丝|结|环|钩|轮/.test(b.form) ? 'bind' : /灯|莲台|拂尘|葫芦|钵/.test(b.form) ? 'light' : /琴|鼓|铃|旗|冠|扇/.test(b.form) ? 'wave' : /镜|罗盘|尺|舟|算盘|匣/.test(b.form) ? 'lock' : 'blade';

// 对手的本命法宝：不看倾向，按身份与种子随手生成一件，只要名字、形制、画面
const JOBF = [[/劫道|跟了/, '狠'], [/妖/, '狠'], [/执法|守台|长老/, '守'], [/叛出|弟子/, '攻'], [/寻仇/, '攻'], [/先到|夺草/, '探'], [/等在|等不起/, '诈'], [/另一拨/, '隐'], [/魔/, '诈']];
export function foeBm(job, seed) { const fam = (JOBF.find(([re]) => re.test(job || '')) || [0, BENTS[seed % BENTS.length]])[1], el = '金木水火土'[seed % 5], form = pick(FORM[fam], seed >> 1), n = (seed % 2 ? pick(MOOD[fam], seed >> 2) : pick(PRE[el], seed >> 3)) + form; return { n, form, fam, el }; }
export const verbFoe = (b, ta) => { if (!b) return ''; for (const [re, t] of VERB) if (re.test(b.form || '')) return `${ta}的${b.n}${t.replace(/对面的?/g, '你的').replace(/你的身形/, `${ta}的身形`).replace(/你的$/, '你').replace('你的身后', '你身后')}。`; return `${ta}的${b.n}动了。`; };
