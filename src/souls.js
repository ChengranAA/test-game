// 宿缘：几十世共用一本册子。人会死，魂留痕；像不像、是不是，册子知道，玩家不知道
import { hash } from './vox.js';
import { ROLES, ERAS, roleOf, MALE } from './wardrobe.js';
export const BIRTH = ['左眼下一点朱痣', '眉心一道淡痕', '右颊火烧似的胎记', '颈侧月牙形的疤', '左腕一圈红线似的印', '耳后三粒小痣'];
export const HABITS = ['把铜钱立在桌上转', '说谎前先摸耳垂', '喝茶只喝第二泡', '进门先看窗', '替人掸去肩上的灰', '数台阶，数到七就停', '左手写字', '从不踩门槛', '把伞往别人那边偏', '睡觉攥着拳', '吃鱼先挑眼睛', '听见雨声就停下话'];
export const WORDS = ['“来都来了。”', '“这笔先记着。”', '“你慢些走。”', '“我不等人。”', '“灯给你留着。”', '“别回头看。”', '“总要有人去。”', '“下回，下回一定。”', '“你又瘦了。”', '“路是绕了点。”'];
export const TOKENS = ['半块玉牌', '缺齿木梳', '一枚磨平的铜钱', '断弦琴轸', '旧铜铃', '绣坏的荷包', '半截红烛', '刻错字的石印', '一把没开刃的短刀', '写了一半的药方'];
export const KINDS = { same: '确是故人转世', kin: '是故人之后，本人不知', like: '毫无瓜葛，只是像', open: '连天也没定，由故事来定' };
// 存在本机；读坏了就重开一本
export const loadBook = () => { try { const b = JSON.parse(localStorage.getItem('yy_book')); if (b && b.v === 1 && b.souls) return b; } catch {} return newBook(); };
export const saveBook = (b) => { try { localStorage.setItem('yy_book', JSON.stringify(b)); } catch {} };
const rng = (b) => { b.rs = (b.rs * 1103515245 + 12345) % 2147483648; return b.rs / 2147483648; }, pk = (b, a) => a[rng(b) * a.length | 0];
export const newBook = (seed = Math.random() * 2e9 | 0) => ({ v: 1, rs: seed % 2147483647 + 1, life: 0, year: 1, n: 0, souls: {}, lives: [], me: null, objs: [] });
function newSoul(b) { const id = 's' + (++b.n), sd = rng(b) * 1e6 | 0; return b.souls[id] = { id, face: sd, birth: rng(b) * BIRTH.length | 0, habit: rng(b) * HABITS.length | 0, word: rng(b) * WORDS.length | 0, tok: null, bond: 0, last: 0, met: [] }; }
// 一世开始：换朝代、换身份；间隔几年到几百年
export function beginLife(b, o = {}) {
  b.life++; const gap = b.life === 1 ? 0 : Math.round(12 + rng(b) ** 2 * 380); b.year += gap; if (!b.me) b.me = newSoul(b).id; const era = o.era ?? Math.floor(b.year / 210 + hash(b.year / 210 | 0, 3) * 5) % ERAS.length, prev = b.lives.slice(-6).map((l) => l.role), pool = ROLES.filter((r) => !prev.includes(r.n)), role = o.role || pk(b, pool).n, r = roleOf(role), f = r.f ? 1 : MALE.has(role) ? (rng(b), 0) : rng(b) < .45 ? 1 : 0;
  b.cur = { life: b.life, era, role, f, gap, year: b.year, age: r.age || 17 + (rng(b) * 12 | 0), seed: rng(b) * 1e6 | 0, soul: b.me, cast: {} }; return b.cur;
}
const TELL = { birth: (s) => BIRTH[s.birth], habit: (s) => HABITS[s.habit], word: (s) => `常说${WORDS[s.word]}`, tok: (s) => s.tok && `随身带着${s.tok}` };
// 遇见一个人。四种来历给出的蛛丝马迹数量与种类同分布，所以凭线索无法断定真假
export function meet(b, id, { force } = {}) {
  const past = Object.values(b.souls).filter((s) => s.id !== b.me && s.met.length && s.last < b.life && !Object.values(b.cur.cast).some((c) => c.of === s.id || c.soul === s.id)), x = rng(b); let kind = force || (past.length && x < .34 ? ['same', 'like', 'open', 'kin'][rng(b) * 4 | 0] : 'new'); if (kind !== 'new' && !past.length) kind = 'new';
  if (kind === 'new') { const s = newSoul(b); return b.cur.cast[id] = { soul: s.id, kind: 'new', face: s.face, birth: s.birth, habit: s.habit, word: s.word, tells: [] }; }
  // 越深的缘越易重逢；隔得再久也不会归零，几十世前的人仍可能忽然出现
  const W = past.map((s) => (4 + Math.min(60, Math.abs(s.bond))) * (.35 + 1 / (1 + (b.life - s.last) * .25))); let t = rng(b) * W.reduce((a, v) => a + v, 0), i = 0; while (i < W.length - 1 && (t -= W[i]) > 0) i++; const old = past[i], s = kind === 'same' ? old : newSoul(b), keys = ['birth', 'habit', 'word', ...(old.tok ? ['tok'] : [])], n = 1 + (rng(b) * 2.4 | 0), tells = []; while (tells.length < n && keys.length) tells.push(keys.splice(rng(b) * keys.length | 0, 1)[0]);
  const m = old.met[old.met.length - 1], c = { soul: s.id, kind, of: old.id, face: rng(b) < .6 ? old.face : s.face, birth: tells.includes('birth') ? old.birth : s.birth, habit: tells.includes('habit') ? old.habit : s.habit, word: tells.includes('word') ? old.word : s.word, tok: tells.includes('tok') ? old.tok : null, was: { life: m.life, name: m.name, rel: m.rel, end: m.end }, ago: b.life - m.life, tells: tells.map((k) => TELL[k](old)), seen: 0 }; return b.cur.cast[id] = c;
}
// 由剧情落定“未定”的来历；已定的不许改，免得故事自打耳光
export function settle(b, id, kind) { const c = b.cur.cast[id]; if (!c || c.kind !== 'open' || !['same', 'kin', 'like'].includes(kind)) return false; c.kind = kind; if (kind === 'same') { delete b.souls[c.soul]; c.soul = c.of; } return true; }
// 一世终了：只留下真正要紧的几个人、几样东西
export function endLife(b, { name = '无名', people = [], end = '', things = [] } = {}) {
  const L = b.cur; if (!L) return null; const top = [...people].sort((p, q) => Math.abs(q.bond) - Math.abs(p.bond)).slice(0, 5); const rec = { life: L.life, era: ERAS[L.era].n, role: L.role, name, year: L.year, end, who: [] };
  for (const p of top) { const c = L.cast[p.id] || meet(b, p.id, { force: 'new' }); const s = b.souls[c.soul]; if (!s) continue; s.bond = Math.round(s.bond * .7 + p.bond); s.last = L.life; if (p.token) s.tok = p.token; else if (!s.tok && Math.abs(p.bond) > 45) s.tok = pk(b, TOKENS); s.met.push({ life: L.life, name: p.name, rel: p.rel || '旧识', end: p.end || '' }); if (s.met.length > 6) s.met.splice(1, 1); rec.who.push([s.id, p.name, p.rel || '旧识', p.end || '']); }
  for (const t of things.slice(0, 2)) b.objs.push({ n: t, life: L.life, by: name }); if (b.objs.length > 24) b.objs.splice(0, b.objs.length - 24); b.lives.push(rec); if (b.lives.length > 80) b.lives.splice(1, 1);
  // 无缘的魂散去，册子不会越玩越大
  const keep = Object.values(b.souls).filter((s) => s.id !== b.me && s.met.length).sort((p, q) => Math.abs(q.bond) + q.last * .6 - Math.abs(p.bond) - p.last * .6).slice(0, 70).map((s) => s.id), K = new Set([...keep, b.me]); for (const k in b.souls) if (!K.has(k)) delete b.souls[k]; b.year += o1(L, people); b.cur = null; return rec;
}
const o1 = (L, p) => 20 + p.length * 3;
// 给玩家看的：只有感觉，没有答案
export const feel = (c) => !c || c.kind === 'new' ? '' : ['好像在哪里见过。', '你忽然想起一个想不起来的人。', '心口没来由地一紧。', '这句话，从前有人说过。'][(c.face + c.ago) % 4];
// 给导演看的：真相与分寸，一行一人，省 token
export function echoDigest(b, ids = Object.keys(b.cur?.cast || {})) { const L = ids.map((id) => [id, b.cur.cast[id]]).filter(([, c]) => c && c.kind !== 'new').slice(0, 3).map(([id, c]) => `${id}似${c.ago}世前的${c.was.name}（${c.was.rel}${c.was.end ? '，' + c.was.end : ''}）；痕迹:${c.tells.join('、')}；实情:${KINDS[c.kind]}`); return L.length ? `【宿缘】第${b.life}世，${ERAS[b.cur.era].n}。${L.join('。')}。只许以细节流露，不可点破` : `第${b.life}世，${ERAS[b.cur.era].n}`; }

// 一世之中也要清：没留下来的过路人，连同他那一缕没缘分的魂，一并散去。keep 是还在账本里的人
export function prune(b, keep) { const L = b.cur; if (!L) return 0; const K = keep instanceof Set ? keep : new Set(keep); for (const id in L.cast) if (!K.has(id)) delete L.cast[id]; const used = new Set([b.me]); for (const c of Object.values(L.cast)) { used.add(c.soul); if (c.of) used.add(c.of); } let n = 0; for (const k in b.souls) if (!used.has(k) && !b.souls[k].met.length) { delete b.souls[k]; n++; } return n; }
