// 场景生成的数据导出：node test/sets.mjs [种类|all] [每种几个]
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
const G = await import('../src/setgen.js'); const [kind = 'all', n = 4] = process.argv.slice(2);
const kinds = kind === 'all' ? [...new Set(Object.values(G.AT).flat())] : [kind];
console.log('at→种类', JSON.stringify(G.AT), '\n不另生成、用主地图的 at:', [...G.HOME].join(','), '\n地名总数约', G.nameSpace());
for (const k of kinds) for (let i = 0; i < n; i++) { const seed = 1 + (Math.random() * 2e9 | 0), season = i % 4, sky = ['昼', '夜', '雨', '雪', '黄昏'][i % 5]; let s; try { s = G.genSet(seed, k, { sky, season }); } catch (e) { console.log(k, 'ERR', e.message); continue; }
  const cnt = {}; for (const o of s.objs) cnt[o[0]] = (cnt[o[0]] || 0) + 1; const cell = {}, dup = []; for (const o of s.objs) { const key = Math.round(o[1]) + ',' + Math.round(o[2]); if (cell[key] && cell[key] !== o[0]) dup.push(`${cell[key]}+${o[0]}@${key}`); cell[key] = o[0]; }
  const c = s.center || [s.size / 2, s.size / 2], near = s.objs.filter((o) => Math.hypot(o[1] - c[0], o[2] - c[1]) < 1.6).map((o) => o[0]);
  console.log(`\n[${k}] ${s.name}　季=${'春夏秋冬'[season]} 天=${sky}　大小${s.size} 室内${s.indoor ? 1 : 0} 雪${s.snow ? 1 : 0} 雨${s.rain ? 1 : 0} 灯${(s.lights || []).length}\n  物件(${s.objs.length})：${Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([a, b]) => a + '×' + b).join(' ')}\n  同格叠放：${dup.slice(0, 8).join(' ') || '无'}　戏台中央(人站的地方)1.6格内的物件：${near.join(' ') || '无'}`); }
