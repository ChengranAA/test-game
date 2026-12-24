// 物品的像素小图：12×12，一类一个形，颜色看物件本身
import { hash, mkCanvas } from './vox.js';
import { ELS } from './data.js';
const B = (s) => s.trim().split('\n').map((l) => l.trim());
const SH = {
  coin: B(`...kkkkkk...\n..kccaaaak..\n.kcaaaaaabk.\nkcaakkkkaabk\nkaaak..kaabk\nkaaak..kaabk\nkaaak..kaabk\nkaaakkkkaabk\n.kaaaaaabbk.\n..kaabbbbk..\n...kkkkkk...\n............`),
  note: B(`.kkkkkkkkk..\n.kccccccck..\n.kcaaaaaak..\n.kcabbbaak..\n.kcaaaaaak..\n.kcabbbbak..\n.kcaaaaaak..\n.kcabbaddk..\n.kcaaaaddk..\n.kaaaaaaak..\n.kkkkkkkkk..\n............`),
  ingot: B(`............\n............\n.kk......kk.\nkcakkkkkkabk\nkcaaccccaabk\nkcaaaaaaaabk\n.kaaaaaaabk.\n.kaaaaaabbk.\n..kabbbbbk..\n..kkkkkkkk..\n............\n............`),
  bun: B(`............\n............\n....kkkk....\n..kkccaakk..\n.kccaaaaaak.\nkccaaaaaaabk\nkcaaaaaaaabk\nkaaaaaaaabbk\n.kaaaaabbbk.\n..kkkkkkkk..\n............\n............`),
  cup: B(`............\n............\nkkkkkkkkkkkk\nkccaaaaaaabk\n.kcaadaaabk.\n.kcaaaaaabk.\n..kaaaaabk..\n...kaaabk...\n....kkkk....\n...kabbbk...\n...kkkkkk...\n............`),
  jar: B(`....kkkk....\n....kddk....\n....kaak....\n...kcaabk...\n..kcaaaabk..\n.kcaaaaaabk.\n.kcaddddabk.\n.kaaddddabk.\n.kaaaaaabbk.\n..kaaaabbk..\n...kkkkkk...\n............`),
  burner: B(`.....c......\n....c.c.....\n.....c......\nk.kkkkkkkk.k\nkkkcaaaabkkk\n..kcaaaabk..\n..kaaddabk..\n..kaaaabbk..\n...kkkkkk...\n..kk....kk..\n..k......k..\n............`),
  bolt: B(`............\n..kkkkkkkk..\n.kccccaaaak.\nkcaaaaaaaabk\nkaadaadaadbk\nkaaaaaaaaabk\nkadaadaadabk\nkaaaaaaaabbk\n.kbbbbbbbbk.\n..kkkkkkkk..\n............\n............`),
  brush: B(`..........kk\n.........kak\n........kak.\n.......kak..\n......kak...\n.....kak....\n....kdk.....\n...kcck.....\n..kccbk.....\n..kcbk......\n..kkk.......\n............`),
  slab: B(`............\n............\n.kkkkkkkkkk.\n.kccccccaak.\n.kcakkkkabk.\n.kcakbbkabk.\n.kcakbbkabk.\n.kcakkkkabk.\n.kaaaaaabbk.\n.kkkkkkkkkk.\n............\n............`),
  book: B(`............\n.kkkkkkkkk..\n.kaaaaaaakc.\n.kadddaaakc.\n.kadddaaakc.\n.kaaaaaaakc.\n.kaaaaaaakc.\n.kaaaaaaakc.\n.kabbbbbakc.\n.kaaaaaaakc.\n.kkkkkkkkk..\n............`),
  board: B(`............\n.kkkkkkkkkk.\n.kaaaaaaaak.\n.kakacakaak.\n.kaaaaaaaak.\n.kacakakaak.\n.kaaaaaaaak.\n.kakakacaak.\n.kaaaaaaaak.\n.kbbbbbbbbk.\n.kkkkkkkkkk.\n............`),
  qin: B(`..........kk\n........kkak\n......kkaack\n....kkaacakk\n..kkaacaakk.\nkkaacaakk...\nkacaaakk....\nkaaakk......\nkbkk........\nkk..........\n............\n............`),
  pin: B(`.........dd.\n........dccd\n........dcbd\n.......k.dd.\n......kak...\n.....kak....\n....kak.....\n...kak......\n..kak.......\n.kak........\n.kk.........\n............`),
  sword: B(`..........kk\n.........kck\n........kcak\n.......kcak.\n......kcak..\n.....kcak...\n.k..kcak....\n.kkkcak.....\n..kdkk......\n.kdkkk......\nkdk..k......\nkk..........`),
  blade: B(`.........kk.\n........kcak\n.......kcaak\n......kcaak.\n.....kcaak..\n....kcaak...\n.k.kcaak....\n.kkkaak.....\n..kdkk......\n.kdkk.......\nkdk.........\nkk..........`),
  spear: B(`..........kk\n.........kck\n........kcak\n........kak.\n.......dkk..\n......kd....\n.....kak....\n....kak.....\n...kak......\n..kak.......\n.kak........\n.kk.........`),
  bow: B(`..kkk.......\n.kaak.d.....\n.kak...d....\nkak.....d...\nkak.....d...\nkak.....d...\nkak.....d...\nkak.....d...\n.kak...d....\n.kaak.d.....\n..kkk.......\n............`),
  gun: B(`............\n............\n..........kk\nkkkkkkkkkkak\nkccccccccaak\nkkkkkkkkaabk\n......kaabk.\n.....kabbk..\n.....kabk...\n.....kkk....\n............\n............`),
  armor: B(`............\n.kkk....kkk.\nkaaakkkkaaak\nkaaaccaaaabk\n.kkaaaaaakk.\n..kadadadk..\n..kaaaaaak..\n..kdadadak..\n..kaaaaabk..\n..kadadabk..\n..kkkkkkkk..\n............`),
  lamp: B(`.....kk.....\n....kddk....\n...kkkkkk...\n..kcaaaabk..\n.kcaaccaabk.\n.kcaacccabk.\n.kaaaccaabk.\n.kaaaaaabbk.\n..kaaaabbk..\n...kkkkkk...\n....kddk....\n.....dd.....`),
  scroll: B(`............\nkk........kk\nkdkkkkkkkkdk\nkdcccccccadk\nkkcaaaaaaakk\n.kcabbbbaak.\n.kcaaaaaaak.\nkkcabbbaaakk\nkdaaaaaaaadk\nkdkkkkkkkkdk\nkk........kk\n............`),
  herb: B(`.....c......\n....cac..c..\n....cac.cac.\n.c..kak.cak.\ncac.kak.kk..\ncak..kakk...\n.kk..kak....\n..kk.kak....\n...kkkak....\n.....kak....\n....kdddk...\n....kkkkk...`),
  horse: B(`.......kk...\n......kaak..\n.....kaacak.\n....kaaaakk.\n.kkkaaaak...\nkaaaaaaak...\nkaaaaaaak...\nkabaaabak...\n.kakkkkak...\n.kak..kak...\n.kbk..kbk...\n.kk...kk....`),
  charm: B(`...kkkkkk...\n...kaaaak...\n...kaddak...\n...kadaak...\n...kaddak...\n...kaadak...\n...kaddak...\n...kadaak...\n...kaddak...\n...kaaaak...\n...kakkak...\n...kk..kk...`),
  orb: B(`............\n....kkkk....\n..kkccaakk..\n.kccccaaaak.\n.kccaaaaaak.\nkcaaaaaaaabk\nkaaaaaaaabbk\n.kaaaaaabbk.\n.kaaaabbbbk.\n..kkabbbkk..\n....kkkk....\n............`),
  mirror: B(`...kkkkkk...\n..kddddddk..\n.kdccccaadk.\n.kdcccaaadk.\n.kdccaaaadk.\n.kdcaaaaadk.\n.kdaaaaabdk.\n..kddddddk..\n...kkddkk...\n....kddk....\n....kddk....\n....kkkk....`),
  bell: B(`.....kk.....\n....kddk....\n....kaak....\n...kcaabk...\n..kcaaaabk..\n..kcaaaabk..\n.kcaaaaaabk.\n.kcaaaaaabk.\nkdddddddddk.\n.kkkkddkkk..\n....kddk....\n.....kk.....`),
  seal: B(`............\n...kkkkkk...\n..kccaaabk..\n..kcaaaabk..\n...kaaabk...\n...kaaabk...\n.kkkaaabkkk.\n.kcaaaaaabk.\n.kaaaaaabbk.\n.kddddddddk.\n.kkkkkkkkkk.\n............`),
  banner: B(`.kk.........\n.kdkkkkkkk..\n.kdaaaaaabk.\n.kdacaaaabk.\n.kdaacaaabk.\n.kdaaacaabk.\n.kdaaaaaabk.\n.kdakakakak.\n.kdk.k.k.k..\n.kd.........\n.kd.........\n.kk.........`),
  umbrella: B(`.....kk.....\n...kkaakk...\n..kcaaaaak..\n.kcaaaaaaak.\nkcaadaadaabk\nkkkkkddkkkkk\n.....dd.....\n.....dd.....\n.....dd.....\n.....dd.....\n....kdk.....\n....kk......`),
  boat: B(`............\n............\n.....kk.....\n....kcak....\n....kcak....\nk...kkkk...k\nkkkkaaaakkkk\n.kcaaaaaabk.\n..kaaaaabk..\n...kkkkkk...\n............\n............`),
  bag: B(`....k..k....\n....kddk....\n...kkddkk...\n..kcaaaabk..\n.kcaaaaaabk.\n.kcaaaaaabk.\nkcaaaddaaabk\nkaaaaddaaabk\nkaaaaaaaabbk\n.kaaaaabbbk.\n..kkkkkkkk..\n............`),
  tower: B(`.....kk.....\n....kddk....\n...kkkkkk...\n....kaak....\n..kkkkkkkk..\n...kcaabk...\n.kkkkkkkkkk.\n..kcaaaabk..\nkkkkkkkkkkkk\n.kcaakkaabk.\n.kaaakkaabk.\n.kkkkkkkkkk.`),
  ring: B(`............\n...kkkkkk...\n..kccaaaak..\n.kcakkkkabk.\n.kak....kak.\n.kak....kak.\n.kak....kak.\n.kaakkkkabk.\n..kaaabbbk..\n...kkkkkk...\n............\n............`),
  fan: B(`............\n.kkkkkkkkkk.\nkcacacacacak\nkacacacacabk\n.kacacacabk.\n.kcacacacak.\n..kacacabk..\n...kacabk...\n....kdbk....\n....kdk.....\n.....k......\n............`),
  doll: B(`....kkkk....\n...kcaabk...\n...kaaabk...\n....kkkk....\n..kkaaaakk..\n.kakaaaakak.\n.kakadaakak.\n.kk.kaak.kk.\n....kaak....\n...kakkak...\n...kak.kak..\n...kk..kk...`),
  ruler: B(`.........kk.\n........kack\n.......kadk.\n......kack..\n.....kadk...\n....kack....\n...kadk.....\n..kack......\n.kadk.......\nkabk........\nkkk.........\n............`),
  box: B(`............\n............\n.kkkkkkkkkk.\n.kccccccaak.\n.kaaaaaaabk.\n.kkkkddkkkk.\n.kcaaddaabk.\n.kaaaaaaabk.\n.kaaaaaabbk.\n.kkkkkkkkkk.\n............\n............`),
};
// 类 → 形与底色
const CAT = { 钱: ['coin', [0xc9a24e]], 食: ['bun', [0xe6d2a8, 0xd9b77e, 0xb5734a]], 茶: ['cup', [0x7d9a62, 0x5f7f56, 0x9a6a4a]], 酒: ['jar', [0x8a5a3a, 0x6b4f3a, 0x9a4040]], 香: ['burner', [0x9a8262, 0x7a6a5a]], 布: ['bolt', [0xa8323a, 0x4f6d86, 0x5f7f56, 0x6a4a86, 0xd9d2bf, 0xc99a3e]], 瓷: ['cup', [0xe8e4d8]], 文: ['brush', [0x8a6a4a, 0x54483a]], 书: ['book', [0x4f6d86, 0x6b7f8a, 0x7a5f4a, 0x5f7f56]], 艺: ['board', [0xb7955f]], 饰: ['pin', [0xc9a24e, 0xc8ccd0, 0x8fc0a0]], 兵: ['sword', [0x9aa4ae]], 甲: ['armor', [0x6f7a86, 0x7a5f4a, 0x8a3a3a]], 具: ['box', [0x8a6a4a]], 凭: ['scroll', [0xe2d8bc]], 药: ['herb', [0x7fae6a]], 骑: ['horse', [0x7a5a40, 0x9a8a7a, 0x3e3a3a]], 符: ['charm', [0xe6cf7a]], 材: ['orb', [0x8a86c8, 0x5fb0a8, 0xc86a5a, 0x9aa4ae]], 简: ['slab', [0x9fd0b8]] };
// 个别物件有自己的形或颜色
const OWN = { 交子: ['note', 0xe2d8bc], 会子: ['note', 0xd8d0b0], 宝钞: ['note', 0xb8c0b0], 银锭: ['ingot', 0xc8ccd0], 碎银: ['ingot', 0xb8bcc0], 金叶子: ['note', 0xd8b04a], 建盏: ['cup', 0x2e2c33], 汝窑盏: ['cup', 0xa8cfc8], 定窑白瓷: ['cup', 0xf0ece0], 钧窑碗: ['cup', 0x9a7aa8], 青白瓷盏: ['cup', 0xd8ece8], 龙泉青瓷: ['jar', 0x8fb89a], 青花碗: ['cup', 0xe8ecf0, 0x3a5a9a], 青花大盘: ['cup', 0xe8ecf0, 0x3a5a9a], 甜白瓷杯: ['cup', 0xf6f4ee], 斗彩杯: ['cup', 0xf0ece0, 0xc8443a], 德化白瓷: ['doll', 0xf0ece0], 粗陶碗: ['cup', 0x8a6a4a], 瓷枕: ['box', 0xe0d8c8], 紫砂壶: ['jar', 0x7a4a3a], 汤瓶: ['jar', 0xc8ccd0], 茶筅: ['brush', 0xc8b070], 宣德炉: ['burner', 0x8a5a3a], 香囊: ['bag', 0xa8323a], 线香: ['charm', 0x8a6a4a], 印香: ['box', 0x7a6a5a],
  端砚: ['slab', 0x4a3a4a], 歙砚: ['slab', 0x3a3f4a], 徽墨: ['slab', 0x22222a], 宣纸: ['note', 0xf0ece0], 澄心堂纸: ['note', 0xf4f0e4], 彩笺: ['note', 0xe8b0a8], 青田石: ['seal', 0x9fc0a0], 镇纸: ['ruler', 0xb08a4a], 团扇: ['mirror', 0xe8e0d0], 折扇: ['fan', 0xe2d8bc], 古琴: ['qin', 0x4a3328], 琵琶: ['qin', 0x8a5a3a], 洞箫: ['ruler', 0x8a7a4a], 笛: ['ruler', 0xa89a5a], 蹴鞠: ['orb', 0xb08a5a], 骰子: ['box', 0xe8e4d8], 风筝: ['banner', 0xc8443a], 皮影: ['doll', 0xb0603a], 马吊牌: ['note', 0xe2d8bc], 铜镜: ['mirror', 0xb08a4a], 木梳: ['fan', 0xb08a5a], 玉佩: ['ring', 0x9fd0b8], 玉绦环: ['ring', 0xd8ece0], 胭脂: ['box', 0xc8443a], 妆粉: ['box', 0xf0e4e0], 耳坠: ['ring', 0xc9a24e], 花冠: ['umbrella', 0xd78a9c], 金丝䯼髻: ['bell', 0xc9a24e],
  柴刀: ['blade'], 朴刀: ['blade'], 手刀: ['blade'], 腰刀: ['blade'], 雁翎刀: ['blade'], 长刀: ['blade'], 匕首: ['blade'], 哨棒: ['ruler', 0x8a6a4a], 铁锏: ['ruler', 0x6f7a86], 骨朵: ['spear', 0x6f7a86], 长枪: ['spear'], 狼筅: ['spear', 0x7a9a5a], 弓: ['bow', 0x8a6a4a], 弩: ['bow', 0x6b4f3a], 神臂弓: ['bow', 0x4a3a3a], 突火枪: ['gun', 0xa89a5a], 三眼铳: ['gun', 0x5a6068], 鸟铳: ['gun', 0x4a4a52], 袖箭: ['gun', 0x8a6a4a], 藤牌: ['coin', 0xa8854a], 油纸伞: ['umbrella', 0xc8a050], 灯笼: ['lamp', 0xd8503a], 罗盘: ['coin', 0x8a6a4a], 算盘: ['board', 0x6b4f3a], 算筹: ['charm', 0xc8b070], 叆叇: ['ring', 0xc8d8e0], 药箱: ['box', 0x7a5f4a], 更香: ['charm', 0x7a6a5a], 火镰: ['slab', 0x5a6068], 渔网: ['bag', 0x8a9a8a], 锄头: ['spear', 0x8a6a4a],
  麻布: ['bolt', 0xa89a7a, 0x8a7a5a], 葛布: ['bolt', 0xd8cfa8, 0xb8ae88], 绢: ['bolt', 0xece8dc, 0xd0c8b8], 罗: ['bolt', 0xb8d0b0, 0xe8f0e0], 纱: ['bolt', 0xc0d4e0, 0xf0f4f8], 蜀锦: ['bolt', 0xa8323a, 0xd8b04a], 缂丝: ['bolt', 0x4f6d86, 0xd8b04a], 棉布: ['bolt', 0x4a5f8a, 0xe8ecf0], 云锦: ['bolt', 0x8e2f35, 0xf0c850],
  人参: ['herb', 0xd8b07a], 朱砂: ['orb', 0xc8322a], 砒霜: ['bag', 0xe8e8e8], 蒙汗药: ['bag', 0x8a7a9a], 金疮药: ['jar', 0xc8ccd0], 膏药: ['note', 0x3a3a3a], 牛黄: ['orb', 0xc89a3a], 麝香: ['bag', 0x6b4f3a], 局方熟药: ['jar', 0x9fc0a0], 艾绒: ['bun', 0x9aa86a], 玄铁: ['ingot', 0x3a3f4a], 赤铜精: ['ingot', 0xc86a3a], 寒玉: ['slab', 0xbfeaff], 雷击木: ['ruler', 0x4a3a2a], 灵墨: ['slab', 0x3a2a5a], 蛟筋: ['ring', 0x7ab0a0], 凤羽: ['brush', 0xe8643a], 养魂木: ['ruler', 0x6a4a86], 千年灵乳: ['jar', 0xe8f4f0], 星辰砂: ['bag', 0x5a5ac8], 度牒: ['note', 0xe8d8a0] };
// 宝物：形制 → 形
const KIND = { 剑: 'sword', 刀: 'blade', 尺: 'ruler', 印: 'seal', 珠: 'orb', 环: 'ring', 梭: 'boat', 舟: 'boat', 镜: 'mirror', 伞: 'umbrella', 钟: 'bell', 塔: 'tower', 铃: 'bell', 幡: 'banner', 灯: 'lamp', 琴: 'qin', 笔: 'brush', 扇: 'fan', 鼎: 'burner', 葫芦: 'jar', 袋: 'bag', 阵盘: 'coin', 傀儡: 'doll', 兽环: 'ring' };
const GC = [0x8a8a8a, 0x9aa4ae, 0x7fb0c8, 0xc8a8e0, 0xc9a24e, 0xf4e8b0];
const sh = (c, k) => { const f = (s) => Math.max(0, Math.min(255, Math.round((c >> s & 255) * k + (k > 1 ? (k - 1) * 90 : 0)))); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const cache = new Map();
export function icon(it) {
  const tre = it.kind != null && it.g != null; let shape, col, acc = 0xc9a24e;
  if (tre) { shape = KIND[it.kind] || 'orb'; col = GC[it.known === false ? 0 : it.g]; acc = ELS[it.el] || acc; } else { const o = OWN[it.n] || [], c = CAT[it.cat] || CAT.具; shape = o[0] || c[0]; col = o[1] ?? c[1][hash(it.n.charCodeAt(0), it.n.length, it.price) * c[1].length | 0]; acc = o[2] ?? (it.cat === '瓷' || it.cat === '布' ? 0xd8c8a0 : acc); }
  const key = shape + col + acc; let cv = cache.get(key); if (!cv) { cv = mkCanvas(12, 12); const g = cv.getContext('2d'), P = { a: sh(col, 1), b: sh(col, .7), c: sh(col, 1.3), k: sh(col, .32), d: sh(acc, 1) }; SH[shape].forEach((l, y) => [...l].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); cache.set(key, cv); }
  const o = mkCanvas(12, 12); o.getContext('2d').drawImage(cv, 0, 0); o.className = 'ic'; return o;
}
export const shapesOk = () => Object.entries(SH).filter(([, l]) => l.length !== 12 || l.some((r) => r.length !== 12)).map(([k]) => k);
