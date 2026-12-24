import { ROLES, dress } from './wardrobe.js';
import { hash } from './vox.js';
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const ri = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = (l) => l[Math.random() * l.length | 0];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const DAY = 46, SEASON = 8, YEAR = 32, NIGHT = .74;
export const SEASONS = ['春', '夏', '秋', '冬'];
// —— 灵药：seed 种子价 price 售价 grow 秒 tier 解锁层级 when 特殊时令 ——
export const HERBS = [
  { n: '凝露草', seed: 1, price: 4, grow: 13, tier: 0, col: '#7fc48a', d: '长得快，清热止血' },
  { n: '赤阳花', seed: 2, price: 7, grow: 19, tier: 0, col: '#f0764a', d: '性烈，炼丹主药' },
  { n: '夜息兰', seed: 4, price: 13, grow: 11, tier: 0, when: 'night', col: '#9b8cff', d: '只在夜里生长' },
  { n: '青木参', seed: 6, price: 17, grow: 30, tier: 1, when: 'spring', col: '#b5c96a', d: '春天长得最快，补气' },
  { n: '霜心莲', seed: 8, price: 24, grow: 32, tier: 1, when: 'winter', col: '#bfeaff', d: '越冷长得越好' },
  { n: '雷纹竹', seed: 10, price: 30, grow: 36, tier: 2, when: 'rain', col: '#e8e27a', d: '下雨打雷时疯长' },
  { n: '血玉芝', seed: 14, price: 40, grow: 40, tier: 2, col: '#d8404e', d: '补血，也养煞' },
  { n: '忘忧花', seed: 12, price: 34, grow: 28, tier: 1, when: 'summer', col: '#f6a8d0', d: '夏日盛开，闻久了会忘事' },
  { n: '龙须藤', seed: 22, price: 62, grow: 50, tier: 3, when: 'autumn', col: '#d9a63a', d: '秋收，炼器炼丹皆宜' },
  { n: '九叶还魂', seed: 40, price: 130, grow: 70, tier: 3, when: 'night', col: '#c8fff0', d: '只在夜里长，可续命' },
];
// use：服用效果，交给程序执行
export const PILLS = [
  { n: '回春丹', need: [0, 1], price: 14, tier: 0, use: { heal: 1 }, d: '治伤' },
  { n: '安神丹', need: [0, 2], price: 21, tier: 0, use: { loyal: 6 }, d: '安定心神，涨忠诚' },
  { n: '聚气丹', need: [1, 3], price: 32, tier: 1, use: { xp: 30 }, d: '涨修为' },
  { n: '清毒散', need: [0, 4], price: 34, tier: 1, use: { heal: 3 }, d: '重伤与奇毒' },
  { n: '醉梦丹', need: [2, 7], price: 60, tier: 1, use: { love: 9 }, d: '赠人，涨情谊' },
  { n: '断肠散', need: [2, 6], price: 75, tier: 2, use: { poison: 1 }, d: '害人之物，阴谋必备' },
  { n: '培元丹', need: [3, 4, 6], price: 110, tier: 1, use: { brk: 25 }, d: '破境时多两成半把握；替不了筑基丹' },
  { n: '凝神玉露', need: [4, 7, 3], price: 105, tier: 2, use: { xp: 160 }, d: '大涨修为' },
  { n: '渡厄丹', need: [5, 8, 1], price: 200, tier: 3, use: { brk: 40 }, d: '雷劫之下的一线生机' },
  { n: '延寿丹', need: [9, 8, 6], price: 420, tier: 3, use: { life: 10 }, d: '添寿十年' },
];
export const Q = ['下品', '中品', '上品', '极品'], QK = [.7, 1, 1.7, 2.8];
export const REALMS = [
  { n: '凡人', xp: 60, pow: 0, life: 72, brk: 90 }, { n: '炼气', xp: 260, pow: 12, life: 100, brk: 62 }, { n: '筑基', xp: 1600, pow: 34, life: 200, brk: 48 },
  { n: '金丹', xp: 6000, pow: 80, life: 500, brk: 38 }, { n: '元婴', xp: 24000, pow: 170, life: 1000, brk: 28 }, { n: '化神', xp: 90000, pow: 340, life: 2000, brk: 18 }, { n: '渡劫', xp: 1e9, pow: 640, life: 3000, brk: 0 }];
// —— 功法：el 决定打斗特效 ——
export const ELS = { 剑: 0xdff6ff, 火: 0xff8a3a, 雷: 0xd8c8ff, 冰: 0xa8e4ff, 毒: 0x9ade5a, 影: 0xb070d0, 木: 0x8fe0a0, 金: 0xffd873 };
export const ARTS = [
  { n: '无名一式', el: '剑', pow: 8, d: '手记得，你不记得' }, { n: '惊鸿剑诀', el: '剑', pow: 14, d: '快到看不见回头' }, { n: '焚野掌', el: '火', pow: 13, d: '一掌出去，草木成灰' }, { n: '五雷正法', el: '雷', pow: 20, d: '借天威，也欠天债' },
  { n: '寒江独钓', el: '冰', pow: 15, d: '静得让人忘了还手' }, { n: '百毒手札', el: '毒', pow: 14, d: '药与毒，差一钱' }, { n: '照影无踪', el: '影', pow: 16, d: '打中的只是影子' }, { n: '长春功', el: '木', pow: 9, d: '打不死，就慢慢赢' },
  { n: '金钟罩', el: '金', pow: 11, d: '硬扛' }, { n: '落梅十三', el: '剑', pow: 18, d: '第十三剑没人见过' }, { n: '血河经', el: '毒', pow: 24, d: '魔道，伤敌也伤己', mo: 1 }, { n: '太上忘情', el: '冰', pow: 28, d: '越强，越记不住人' }];
export const TRAITS = {
  仗义: { love: 1, xia: 1 }, 贪财: { greed: 2 }, 孤僻: { social: -1 }, 痴情: { love: 2 }, 多疑: { loyal: -1 }, 忠厚: { loyal: 2 }, 野心: { amb: 25 }, 懒散: { work: -.15 }, 勤勉: { work: .2 }, 好酒: { greed: 1 }, 嗜武: { fight: 12 }, 胆小: { fight: -10 }, 聪慧: { xp: .4 }, 愚钝: { xp: -.3 }, 狠辣: { fight: 8, wen: -1 }, 慈悲: { herb: 8, wen: 1 }, 话痨: { trade: 6 }, 毒舌: { trade: -5 }, 隐忍: { scheme: 14 }, 天真: { scheme: -12, loyal: 1 }, 灵根: { xp: .8 }, 短命: { life: -15 }, 貌美: { trade: 8 }, 手巧: { craft: 14 } };
export const SKILLS = { herb: '医药', craft: '匠艺', trade: '经营', fight: '武力', scheme: '谋略' };
const SUR = '沈顾陆谢白柳苏温江楚萧叶秦裴宋林洛燕韩薛程崔云风花霍聂唐阮方季商钟孟颜余戚祝姜虞黎宁'.split('');
const GM = '长生 照野 停云 惊蛰 不疑 听澜 守拙 归鹤 怀瑾 渡 寒舟 无咎 行远 问石 千山 砚秋 折柳 北辰 青崖 望舒 三更 铁牛 大川 满仓 小乙 阿虎'.split(' ');
const GF = '晚照 白蘅 听雪 扶摇 素问 红豆 采薇 霜降 挽月 清欢 念奴 如晦 阿蛮 半夏 青黛 流萤 知微 惊鹊 小满 棠梨 十三娘 阿沅 灵犀 锦书 秋水 紫苏'.split(' ');
export const newName = (f) => pick(SUR) + pick(f ? GF : GM);
export const COLS = { 墨: 0x33323f, 黑: 0x2a2a33, 白: 0xe4e8ea, 青: 0x6f8791, 蓝: 0x4f6d86, 紫: 0x6a4a86, 红: 0xa8323a, 褐: 0x6b4f3a, 灰: 0x7d7b80, 金: 0xc99a3e, 绿: 0x5f7f56, 粉: 0xd78a9c, 黄: 0xb7853f, 月: 0x9fb3b8 };
export const JOBS = [
  { n: '游方郎中', robe: '绿', back: 'basket', sk: 'herb' }, { n: '落魄书生', robe: '月', top: 'scholar', sk: 'scheme' }, { n: '刀客', robe: '褐', top: 'hat', w: 'blade', short: 1, sk: 'fight' }, { n: '剑客', robe: '墨', top: 'tail', w: 'sword', sk: 'fight' }, { n: '行商', robe: '黄', top: 'cap', back: 'basket', sk: 'trade' }, { n: '铁匠', robe: '褐', top: 'band', short: 1, sk: 'craft' }, { n: '逃难农人', robe: '灰', top: 'straw', short: 1, sk: 'herb' }, { n: '小道士', robe: '蓝', top: 'bun', back: 'sword', sk: 'herb' }, { n: '苦行僧', robe: '黄', top: 'bald', sk: 'fight' }, { n: '琴师', robe: '白', top: 'long', sk: 'trade' }, { n: '绣娘', robe: '粉', top: 'pin', sk: 'craft', f: 1 }, { n: '账房', robe: '灰', top: 'scholar', sk: 'trade' }, { n: '江湖骗子', robe: '紫', top: 'cap', sk: 'scheme' }, { n: '猎户', robe: '绿', top: 'band', short: 1, back: 'bow', sk: 'fight' }, { n: '蒙面客', robe: '黑', top: 'mask', w: 'dagger', short: 1, sk: 'scheme' }, { n: '巫女', robe: '红', top: 'pin', sk: 'herb', f: 1 }, { n: '丐帮弟子', robe: '褐', top: 'messy', short: 1, w: 'club', sk: 'scheme' }, { n: '落难千金', robe: '粉', top: 'pin', sk: 'trade', f: 1 }, { n: '老仙师', robe: '白', top: 'bun', beard: 1, sk: 'craft', old: 1 }, { n: '退伍老兵', robe: '灰', top: 'helmet', w: 'spear', short: 1, sk: 'fight' }];
for (const r of ROLES) JOBS.push({ n: r.n, role: r.n, w: r.w || undefined, sk: r.sk, f: r.f, beard: r.beard, age: r.age, xiu: r.xiu });
// 视觉年纪：孩子抽条，老人佝偻；白发随岁数一点点添
export const grow = (a) => a < 18 ? .5 + .5 * Math.min(1, a / 17.5) ** .8 : a > 70 ? .95 : 1;
const mixh = (a, b, t) => { const f = (s) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t) << s; return f(16) | f(8) | f(0); };
const SKIN = [0xf3d2b4, 0xe8bd98, 0xe2b48e, 0xd3a07a, 0xc08a64], HAIR = [0x2a2328, 0x1b191f, 0x35262a, 0x4a3a34, 0x3a3540];
// 由少量字段拼出完整外观；AI 也只需给出这些字段
export function mkLook(o = {}) {
  const s = o.seed ?? Math.random() * 1e6 | 0, h = (k) => hash(s, k), F = o.face ?? s, q = (k) => hash(F, k), f = !!o.f, age = o.va ?? o.age ?? 25, gr = clamp((age - 36 - q(20) * 16) / 34, 0, 1) ** 1.2, HC = HAIR[h(5) * 5 | 0], hair = o.hair ?? mixh(HC, 0xe2dfda, gr), D = o.role ? dress({ role: o.role, seed: s, era: o.era, rich: o.rich, COLS }) : {}, robe = COLS[o.robe] ?? (typeof o.robe === 'number' ? o.robe : D.robe ?? Object.values(COLS)[h(1) * 14 | 0]);
  const tops = f ? ['pin', 'tail', 'bun', 'long', 'pin'] : ['bun', 'tail', 'bun', 'cap', 'long', 'messy'], short = o.short || D.short || 0, bd = !f && age > 19 && (o.beard || age > 52 && q(8) > .2 || age > 32 && q(8) > .62);
  // 衣着看这一世（seed），眉眼骨相看魂（face）
  return { ...D, seed: s, f, robe, trim: COLS[o.trim] ?? D.trim ?? [0xd9d2bf, 0x8e2f35, 0xc9a24e, 0x3e5f73, 0x54483a][h(2) * 5 | 0], belt: D.belt ?? [0x3a3f4a, 0x8e2f35, 0x54483a, 0xc9a24e][h(3) * 4 | 0], skin: SKIN[D.rich === 0 ? 2 + (h(4) * 3 | 0) : D.rich > 2 ? h(4) * 3 | 0 : h(4) * 5 | 0], hair, top: o.top || D.top || tops[h(6) * tops.length | 0], long: short || (o.top || D.top) === 'bald' ? 0 : f ? 9 + h(7) * 5 : 4 + h(7) * 5, short, beard: bd ? mixh(HC, 0xece9e2, Math.min(1, gr * 1.25)) : 0, back: o.back || D.back, k: grow(age), va: age, fs: F, age, scarf: o.scarf ? 0xa8323a : !o.role && h(9) > .9 ? 0xa8323a : 0, eye: q(10), brow: q(11), jaw: q(12), scar: o.scar || q(13) > .93 && !f, mole: q(14) > .9, birth: o.birth };
}
// —— 建筑：spec 是外观零件，AI 新创的建筑用同一套零件 ——
const S = (o) => ({ w: 44, d: 38, h: 15, fl: 1, roof: 'dark', shape: 'hip', wall: 'white', ...o });
export const BLD = {
  house: { n: '民居', lot: 'town', tier: 0, c: { coin: 40, wood: 20 }, out: { coin: 2 }, pop: 6, d: '添六口人，交点租', s: S({ w: 36, d: 32, h: 13, roof: 'thatch', shape: 'gable', wall: 'plaster' }) },
  field: { n: '粮田', lot: 'field', tier: 0, c: { coin: 30 }, out: { food: 11 }, sk: 'herb', d: '养活人的根本', s: { crop: 'wheat' } },
  wood: { n: '伐木场', lot: 'field', tier: 0, c: { coin: 45 }, out: { wood: 9 }, sk: 'craft', d: '出木料', s: S({ w: 30, d: 24, h: 11, shape: 'gable', roof: 'thatch', wall: 'wood', deco: ['logs'] }) },
  shop: { n: '药铺', lot: 'town', tier: 0, c: { coin: 90, wood: 30 }, out: { coin: 5 }, sk: 'trade', d: '每天自动把药材丹药卖出几份', s: S({ banner: 0x4f8a5a, deco: ['jar'] }) },
  inn: { n: '客栈', lot: 'town', tier: 0, c: { coin: 120, wood: 50 }, out: { coin: 12 }, in: { food: 3 }, sk: 'trade', d: '江湖人落脚处，每天有新面孔可招揽', s: S({ fl: 2, roof: 'red', banner: 0xa8323a, lamp: 1 }) },
  wine: { n: '酒坊', lot: 'town', tier: 1, c: { coin: 140, wood: 40 }, out: { coin: 26 }, in: { food: 5 }, sk: 'craft', d: '粮食换银钱', s: S({ shape: 'gable', wall: 'wood', deco: ['jar', 'jar'], banner: 0xc99a3e }) },
  smith: { n: '铁匠铺', lot: 'town', tier: 1, c: { coin: 150, wood: 40, ore: 10 }, out: { coin: 24 }, in: { ore: 3 }, def: 4, sk: 'craft', d: '矿石打成兵器', s: S({ shape: 'gable', wall: 'stone', chim: 1, deco: ['anvil'] }) },
  fish: { n: '鱼塘', lot: 'field', tier: 0, c: { coin: 50, wood: 10 }, out: { food: 7, coin: 2 }, sk: 'trade', d: '有鱼有莲', s: { pond: 1 } },
  tea: { n: '茶楼', lot: 'town', tier: 1, c: { coin: 160, wood: 60 }, out: { coin: 14, rep: .2 }, sk: 'scheme', d: '消息灵通，奇遇更多', s: S({ fl: 2, roof: 'green', lamp: 1, open: 1 }) },
  clinic: { n: '医馆', lot: 'town', tier: 1, c: { coin: 170, wood: 50 }, out: { rep: .6 }, sk: 'herb', d: '每天治一处伤，涨名望', s: S({ roof: 'green', wall: 'white', deco: ['rack'] }) },
  escort: { n: '镖局', lot: 'town', tier: 1, c: { coin: 220, wood: 60, ore: 10 }, out: { coin: 20 }, def: 12, sk: 'fight', d: '走商更稳，也能看家', s: S({ wall: 'stone', flag: 0x2f4f86, deco: ['rack'] }) },
  school: { n: '书院', lot: 'town', tier: 1, c: { coin: 200, wood: 70 }, out: { rep: .4 }, sk: 'scheme', d: '众人长本事更快', s: S({ roof: 'blue', shape: 'hip', deco: ['tree'] }) },
  casino: { n: '赌坊', lot: 'town', tier: 1, c: { coin: 240, wood: 60 }, out: { coin: 42, rep: -.5 }, sk: 'scheme', axis: { xia: -.1 }, d: '来钱快，名声臭', s: S({ fl: 2, roof: 'red', wall: 'red', lamp: 1, glow: 0xffb050 }) },
  music: { n: '乐坊', lot: 'town', tier: 1, c: { coin: 230, wood: 70 }, out: { coin: 24 }, love: .3, sk: 'trade', d: '琴声里，人心近一些', s: S({ fl: 2, roof: 'purple', lamp: 1, wall: 'red' }) },
  guild: { n: '商会', lot: 'town', tier: 2, c: { coin: 480, wood: 120 }, out: { coin: 55 }, sk: 'trade', d: '市价更好，商路更赚', s: S({ fl: 2, roof: 'gold', flag: 0xc99a3e, deco: ['crate'] }) },
  yamen: { n: '衙门', lot: 'town', tier: 2, c: { coin: 600, wood: 150, ore: 40 }, out: { coin: 10 }, tax: 1.1, def: 8, sk: 'scheme', d: '按人口收税', s: S({ h: 17, wall: 'red', roof: 'dark', deco: ['drum'], flag: 0xa8323a }) },
  dojo: { n: '武馆', lot: 'town', tier: 1, c: { coin: 260, wood: 80, ore: 15 }, out: { coin: 8 }, def: 16, sk: 'fight', d: '众人武力渐长', s: S({ open: 1, roof: 'dark', deco: ['rack', 'dummy'] }) },
  temple: { n: '祠庙', lot: 'town', tier: 1, c: { coin: 180, wood: 60 }, out: { rep: .5, coin: 6 }, sk: 'herb', d: '人心有处放', s: S({ roof: 'gold', wall: 'red', deco: ['censer'], glow: 0xffc070 }) },
  gate: { n: '山门', lot: 'hill', tier: 1, c: { coin: 300, wood: 80, stone: 5 }, out: { rep: .5 }, d: '开宗立派，可收弟子', s: { gate: 1 } },
  cell: { n: '静室', lot: 'hill', tier: 0, c: { coin: 80, wood: 30 }, xp: 5, d: '每日修为 +5', s: S({ w: 28, d: 26, h: 12, roof: 'blue', plat: 1, glow: 0x8ff0d0 }) },
  mine: { n: '矿洞', lot: 'hill', tier: 0, c: { coin: 90, wood: 30 }, out: { ore: 5 }, sk: 'craft', d: '出矿石，偶见灵石', stone: .25, s: { cave: 1 } },
  array: { n: '聚灵阵', lot: 'hill', tier: 1, c: { coin: 260, ore: 30 }, out: { stone: 2 }, xp: 6, d: '灵气汇聚，夜里会发光', s: { array: 1 } },
  dan: { n: '丹房', lot: 'hill', tier: 1, c: { coin: 320, wood: 80, stone: 4 }, sk: 'herb', brew: 1, d: '管事每天自己炼一炉', s: S({ roof: 'red', plat: 1, chim: 1, deco: ['furnace'], glow: 0xff9a4a }) },
  lib: { n: '藏经阁', lot: 'hill', tier: 2, c: { coin: 520, wood: 160, stone: 10 }, xp: 10, sk: 'scheme', d: '参悟功法，涨修为', s: S({ fl: 3, w: 36, d: 36, roof: 'blue', plat: 1 }) },
  forge: { n: '炼器阁', lot: 'hill', tier: 2, c: { coin: 560, ore: 60, stone: 10 }, in: { ore: 5 }, sk: 'craft', forge: 1, d: '不时炼出法宝', s: S({ wall: 'stone', roof: 'red', plat: 1, chim: 1, deco: ['anvil'], glow: 0xff7a3a }) },
  arena: { n: '演武场', lot: 'hill', tier: 1, c: { coin: 280, ore: 20 }, def: 18, sk: 'fight', d: '弟子练剑，山门有威', s: { arena: 1 } },
  beast: { n: '灵兽园', lot: 'hill', tier: 2, c: { coin: 420, wood: 90, food: 40 }, in: { food: 4 }, out: { stone: 1 }, def: 8, sk: 'herb', beast: 1, d: '养一只会认主的', s: { pen: 1 } },
  tomb: { n: '剑冢', lot: 'hill', tier: 2, c: { coin: 480, ore: 80, stone: 12 }, def: 26, xp: 5, d: '万剑埋于此，夜里会响', s: { tomb: 1 } },
  star: { n: '观星台', lot: 'hill', tier: 2, c: { coin: 640, wood: 100, stone: 20 }, xp: 8, luck: 1, d: '窥见伏笔，突破多一成把握', s: S({ w: 30, d: 30, fl: 3, h: 13, roof: 'gold', wall: 'white', plat: 1, glow: 0xbfe0ff }) },
  hall: { n: '大殿', lot: 'peak', tier: 2, c: { coin: 1500, wood: 300, ore: 100, stone: 40 }, out: { rep: 1.5, coin: 20 }, def: 20, sk: 'scheme', d: '一方之主的气象', s: S({ w: 60, d: 48, h: 19, fl: 2, roof: 'gold', wall: 'red', plat: 1, flag: 0xa8323a, lamp: 1 }) },
};
export const RES = { coin: '文', food: '粮', wood: '木', ore: '矿', stone: '灵石' };
export const FACTIONS = [
  { id: 'qh', n: '清徽宗', kind: '正道', att: -20, pow: 70, lead: '玄微真人', col: '#8fb2c4', d: '名门正派，最近追一块玉追得很急' }, { id: 'js', n: '济生堂', kind: '商号', att: -10, pow: 18, lead: '薛半城', col: '#7fae6a', d: '镇上最大的药铺' }, { id: 'hs', n: '黑水帮', kind: '帮派', att: 0, pow: 34, lead: '雷九指', col: '#6d7a96', d: '水路码头都归他们' },
  { id: 'cy', n: '赤月教', kind: '魔道', att: 0, pow: 60, lead: '圣女绯烟', col: '#c8505a', d: '拜一轮红月，收走投无路的人' }, { id: 'ct', n: '永安府', kind: '朝廷', att: 0, pow: 90, lead: '知府崔庸', col: '#c9a24e', d: '天高皇帝远，税不远' }, { id: 'wb', n: '万宝楼', kind: '商号', att: 5, pow: 40, lead: '金掌柜', col: '#b98ad0', d: '什么都卖，包括消息' }];
// 舆图：x,y 为百分比
export const REGIONS = [
  { id: 'home', n: '无名村', x: 50, y: 56, own: 'me', w: 1, g: 0 }, { id: 'zhen', n: '青石镇', x: 33, y: 47, own: 'js', w: 3, g: 22 }, { id: 'matou', n: '黑水渡', x: 70, y: 66, own: 'hs', w: 4, g: 36 }, { id: 'zhu', n: '万竹岭', x: 28, y: 70, own: '', w: 2, g: 12 }, { id: 'kuang', n: '落星矿', x: 76, y: 42, own: '', w: 4, g: 28 },
  { id: 'yong', n: '永安府', x: 50, y: 32, own: 'ct', w: 8, g: 95 }, { id: 'qing', n: '清徽山', x: 20, y: 22, own: 'qh', w: 6, g: 120 }, { id: 'yue', n: '赤月谷', x: 84, y: 20, own: 'cy', w: 6, g: 105 }, { id: 'hai', n: '听潮港', x: 86, y: 84, own: 'wb', w: 7, g: 60 }, { id: 'guan', n: '寒铁关', x: 52, y: 10, own: 'ct', w: 5, g: 160 }, { id: 'du', n: '玉京', x: 30, y: 90, own: 'ct', w: 14, g: 320 }];
export const ROADS = [['home', 'zhen'], ['home', 'matou'], ['home', 'zhu'], ['home', 'kuang'], ['zhen', 'yong'], ['zhen', 'zhu'], ['kuang', 'yue'], ['yong', 'qing'], ['yong', 'guan'], ['matou', 'hai'], ['zhu', 'du'], ['yong', 'kuang'], ['hai', 'du']];
export const ATTS = ['诚恳', '玩笑', '威压', '笑里藏刀', '冷淡', '温柔'];
export const VERBS = {
  char: [{ v: '闲谈', d: '说说话' }, { v: '赠礼', d: '20 文', c: 20 }, { v: '请教', d: '讨教本事' }, { v: '试探', d: '套他的底' }, { v: '切磋', d: '点到为止' }, { v: '倾诉', d: '说点心里话' }, { v: '立誓', d: '结拜、收徒或定情' }, { v: '责罚', d: '敲打敲打' }, { v: '托付', d: '交代一件要紧事' }],
  faction: [{ v: '拜访', d: '递上名帖' }, { v: '送礼', d: '80 文', c: 80 }, { v: '结盟', d: '谈条件' }, { v: '挑衅', d: '踩一脚' }, { v: '安插眼线', d: '派人混进去' }, { v: '离间', d: '让他们自己打起来' }, { v: '求援', d: '借人借钱' }, { v: '盗宝', d: '夜里去一趟' }] };
export const TIERS = ['一园一铺', '一方产业', '一城一派', '一国之主'];
