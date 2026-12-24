import { LORE } from './world.js';
// 连接 DeepSeek：本机走 serve.mjs 代理（密钥不进浏览器）；发布后由玩家在设置里填自己的密钥
const LS = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v));
export const cfg = Object.assign({ key: '', on: true, freq: 2, cap: 60, d: '', n: 0, in: 0, hit: 0, out: 0, tot: 0 }, LS('yy_ai') || {}); export const saveCfg = () => LS('yy_ai', cfg);
export let mode = 'off', lastErr = ''; const day = () => new Date().toISOString().slice(0, 10), roll = () => { if (cfg.d !== day()) Object.assign(cfg, { d: day(), n: 0, in: 0, hit: 0, out: 0 }); };
export async function detect() { roll(); mode = 'off'; if (['localhost', '127.0.0.1'].includes(location.hostname) || /^\d+\.\d+\.\d+\.\d+$/.test(location.hostname)) { try { const r = await fetch('/ai', { signal: AbortSignal.timeout(2500) }); if (r.ok) mode = 'proxy'; } catch {} } if (mode === 'off' && cfg.key) mode = 'key'; return mode; }
export const ready = () => { roll(); return cfg.on && mode !== 'off' && cfg.n < cfg.cap; };
// 价格（美元/百万 token）：北京时间工作日高峰翻倍，这里按当前时段估
const peak = () => { const d = new Date(), h = d.getUTCHours(), w = d.getUTCDay(); return w > 0 && w < 6 && (h >= 1 && h < 4 || h >= 6 && h < 10) ? 2 : 1; };
export async function ask(messages, { max = 900, temp = 1.15, onText } = {}) {
  roll(); cfg.n++; saveCfg(); const body = { messages, max_tokens: max, temperature: temp }, direct = mode === 'key', ac = new AbortController(); let idle = setTimeout(() => ac.abort(), 25000); const poke = () => { clearTimeout(idle); idle = setTimeout(() => ac.abort(), 20000); };
  try {
    const r = await fetch(direct ? 'https://api.deepseek.com/chat/completions' : '/ai', { method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json', ...(direct ? { authorization: 'Bearer ' + cfg.key } : {}) }, body: JSON.stringify(direct ? { ...body, model: 'deepseek-flash', thinking: { type: 'disabled' }, response_format: { type: 'json_object' }, stream: true, stream_options: { include_usage: true } } : body) });
    if (!r.ok) { lastErr = { 401: '密钥无效', 402: '余额不足', 403: 'AI 未开放', 429: '次数到上限或请求太快' }[r.status] || '服务出错 ' + r.status; if ([401, 402, 403].includes(r.status)) mode = 'off'; throw new Error(lastErr); }
    const rd = r.body.getReader(), d = new TextDecoder(); let buf = '', txt = ''; for (;;) { const { done, value } = await rd.read(); if (done) break; poke(); buf += d.decode(value, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!l.startsWith('data:')) continue; const p = l.slice(5).trim(); if (p === '[DONE]') continue; let j; try { j = JSON.parse(p); } catch { continue; } const c = j.choices?.[0]?.delta?.content; if (c) { txt += c; onText && onText(txt); } if (j.usage) { const u = j.usage, hit = u.prompt_cache_hit_tokens || 0, k = peak(); cfg.in += u.prompt_tokens || 0; cfg.hit += hit; cfg.out += u.completion_tokens || 0; cfg.tot += (((u.prompt_tokens || 0) - hit) * .15 + hit * .003 + (u.completion_tokens || 0) * .6) * k / 1e6; saveCfg(); } } }
    lastErr = ''; return txt;
  } catch (x) { lastErr = lastErr || (x.name === 'AbortError' ? '等太久了' : '网络不通'); throw x; } finally { clearTimeout(idle); }
}
// 边收边解：取出 "key":[ ... ] 中已经完整的元素
export function partialArray(t, key) { const m = t.search(new RegExp(`"${key}"\\s*:\\s*\\[`)); if (m < 0) return null; let i = t.indexOf('[', m) + 1, out = [], dep = 0, st = -1, str = false; for (; i < t.length; i++) { const c = t[i]; if (str) { if (c === '\\') i++; else if (c === '"') str = false; continue; } if (c === '"') { str = true; continue; } if (c === '[' || c === '{') { if (dep++ === 0) st = i; } else if (c === ']' || c === '}') { if (dep === 0) return { items: out, end: true }; if (--dep === 0) { try { out.push(JSON.parse(t.slice(st, i + 1))); } catch {} } } } return { items: out, end: false }; }
export const headOf = (t) => { const m = t.search(/,?\s*"play"\s*:/); if (m < 0) return null; try { return JSON.parse(t.slice(0, m) + '}'); } catch { return null; } };
export function parse(t) { t = t.trim().replace(/^```\w*|```$/g, ''); try { return JSON.parse(t); } catch { const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; } } }
export const SYS = `你在写一部换着主角写下去的长篇小说，每次只写其中一场，用可以立刻演出的分镜写出来。只输出一个 json 对象，不要解释。
${LORE}
世界观之外的一切（人、地、势力、朝局、传闻）都可以由你当场编出来，但要与给出的「世情」和前情不矛盾；编出了值得记住的新局面，就写进fx的lore。
【味道】有人味，说人话。对白像真人说话，每句不超过24字，忌套话、忌堆词藻、忌说教。人物有私心，会撒谎，会心软。结局不必圆满。紧扣给出的人物、前情、伏笔与玩家倾向，倾向侠义则多江湖情义，倾向算计则多尔虞我诈。死者不可复生出场，除非是梦或鬼且点明。
【讲清楚】这一条最要紧。读的人只看这一场，没有读过你心里的设定：开头两条分镜之内必须交代清楚——谁来了（新人物第一次出场，旁白要带一句他是做什么的）、他要什么、出了什么事。台词要让第一次读的人一听就懂是在说哪件事；不许打哑谜，不许用只有你知道所指的代词和半截话（如“它。”“那个字。”“记着没用。”）。句子要完整，有主语有谓语，不生造词。
【不改已定的事】前情、近事、人物表、「世情」里写明的事实不得改写或说反：园子的来历、谁是东家（玩家就是东家，不能把事“转给东家”）、各人的年龄身份、谁先来谁后到、上一场选项的结果。孩子说孩子的话。同一条线索（一样东西、一个记号、一个没说完的人名）最多铺垫两场，第三场必须推进或揭开：说出它是什么、是谁的、要怎样；不许一直换花样吊着。
【一场一事】每一场是一个完整的小故事：这一场里提出的事，就在这一场的三个选项里有个了结，不留“且听下回”。题材取日常：借贷、口角、婚丧、收成、手艺、生病、过路的人、邻里的闲话、人物表里某个人的心事。不要写悬案：不要暗号、名单、记号、残字、来历不明的物证、“有人在查”这一类；不要接着你自己上一场编出来的线索往下编（除非它写在「未了的事」或伏笔里）。只许引用前情里确实发生过的事和出现过的人，人名不得改字。写完自查：把每句台词单独拿出来，不看上下文能不能读懂？不能就改成大白话。
【文气】这是小说，不是流水账，也不是谜语。每场戏有一个具体的“眼”：一件东西或一个动作（一只碗、一把没还的伞），开头出现，结尾再落回它身上。旁白只写看得见、听得见、摸得着的，不写心情，不下判断；一句旁白只放一个画面，短句为主。最后一条不点题、不升华，落在一个具体的画面上即可。忌“仿佛、不禁、心中一动、岁月、命运、淡淡的、默默地”这类词，忌四字成语连用，忌排比。动作标签（act）全场至多三个，要和当下的事对得上，不要凭空让人下跪、出掌、倒地。选项标的花费要和文字里的数目一致。
【人物照表写】人物的身份、营生、年纪、谁是谁的什么人，一律以人物表为准，不许另编：账房、伙计、书吏、掌柜、郎中、牙人都识字会算；不给任何人添表里没有的爹娘、师门、旧物。新人物（表里没有的）第一次出场，旁白必须先用一句交代清楚，如“济仁行的伙计何顺”，此后称呼一字不改（不许王婆婆变王婶）。近事里已经写过的人和题材，这一场换掉：不要连着几场写同一个人的同一件事。结尾不加“后来三天没来”之类的拖尾。
【选项】收钱的选项 fx 里 coin 为正，付钱为负，数目与文字一致。每个选项写明对谁、对什么东西、做什么，12字内；提到的人和物必须在这一场里出现过。选项的play与fx必须直接承接这个选项本身：选了问话，就要有回答；花了钱，就要看得见买到了什么。
【所知】人物表里的志、好、秘密、牵连，玩家大多还不知道。戏里只让人物用言行露出痕迹，别让旁白替玩家说破；某个选项真让玩家得知了，才在该选项fx里写know。每场戏最好围绕一两个人物还没露出来的一面。
【宿缘】这是一部换着主角写下去的长篇。有人像前世故人，可能是、可能不是、可能连天也没定。只用痕迹（小动作、旧物、一句话）让玩家自己起疑，任何人不得说破，旁白也不下定论；实情为“未定”时，剧情走到非定不可才在fx里写"settle":{"id":"same|kin|like"}。凡人的生计、手艺、算计与修士同等重要，不必事事牵扯仙门。
【格式】按此顺序：
{"t":"四字内标题","at":"地点","sky":"昼|夜|黄昏|雨|夜雨|雪","cast":[{"id":"已有人物id"},{"id":"n1","name":"姓名","f":1,"age":23,"job":"身份","robe":"色","top":"头饰","w":"兵器","pos":"IN"}],"play":[分镜...],"ch":[{"t":"选项","om":"凶兆","fx":{},"play":[分镜...]}],"note":"一句话记下此事","th":["新伏笔"]}
at: 自家四处 yard药园 road大路 street街市 hill后山；外头的地方会现场生成：inn客栈 hall大殿 study书房 home民居 shop铺子 cave洞窟 forest竹林 woods山林 cliff悬崖 river水岸 temple寺观 grave坟地 wild野地 village村落 snow雪岭 ruin废墟。外头的戏可加\"place\":\"地名\"，重访旧地就写「去过」里的旧名
玩家id是"me"，自动在场，说话时称"你"。cast最多4人；robe:墨黑白青蓝紫红褐灰金绿粉黄月；top:bun tail pin long cap scholar hat straw helmet band bald mask hood veil crown horn messy；w:sword blade spear dagger staff fan club torch；野兽写"beast":"狐"等(犬猫狐鹿虎牛鹤狼兔龟)。pos: L R C B F 或 IN(稍后从画外走来)
【分镜】每条是数组：
["say","id","台词","表情"] 表情:平怒笑悲惊冷羞  ["nar","旁白"]  ["move","id","L|R|C|B|F|OUT|另一id","walk|run|sneak|slow"]  ["act","id","动作"]  ["fx","特效","id"]  ["cam","id"]特写 ["cam","all"]  ["shake"] ["thunder"] ["wait",1] ["arm","id","兵器或空"] ["exit","id"] ["battle",["me","友方id"],["敌方id"]]
act的动作只能从下面的英文词里选一个，不能自己写；想写细致的动作，用nar写。cast里不要写me。人物的“他/她”要与其性别一致。
动作: idle guard draw slash stab cast palm kick kneel kowtow bow shake refuse point point_up hold throw drink sit read think wave laugh weep hug hurt cough collapse dead meditate float dance qin sweep hammer cower shield summon jump sleep
特效: bolt swords dome beam ring fireball ice ink sigil slashx qi blood dust dark ash coin leaf
【要求】play 6到11条，动作与对白交错，至少2个act或move，一上来就有事发生。ch给3个走向截然不同的选项，每个12字内，其中一个出人意料；至少一个不花资源。有人可能因此死去或重伤的选项必须写om(8字内，直白地写风险，如“可能挨刀”“他带着人”)，其他不写om。每个选项的play写2到4条，演出直接后果。含battle的play可在选项里另给"win":[分镜],"lose":[分镜],"fxw":{},"fxl":{}。
【fx】只写真正变化的，数值适度：coin food wood ore stone rep mood xp 为增减数；"love":{"id":±n≤20} "loyal":{} "fac":{"势力id":±n} "axis":{"xia":±1~3侠义/算计,"zheng":正/魔,"ru":入世/出世,"wen":温/冷} "hurt":{"id":3~10} "join":["n1"]留下 "leave":["id"] "die":["id"](须有om) "herb":{"药名":n} "burn":1 "raid":{"who":"势力id","days":4} "rule":{"n":"新规矩","k":"trade|harvest|xp|food|coin","mul":0.6~1.5,"days":8} "art":{"n":"功法名","el":"剑火雷冰毒影木金","pow":10~20,"d":"一句话"} "treasure":{"n":"名","kind":"剑刀镜铃珠印鼎幡伞葫芦等","grade":"凡器|法器|灵器|法宝","el":"","d":"","quirk":["认主|残缺|蒙尘|噬主|有灵|成对|封印"]}(或{"old":1}=前世旧物重现) "item":{"物名":±n} "give":{"id":"行囊里的物名"} "tie":[["a","b","师徒|夫妻|结义|恩|仇|情|主仆"]](前者为徒/受恩/倾慕方) "blame":["id"](此人出事算在玩家头上，其亲故会记恨) "mem":{"id":"他记住的一件事"} "trait":{"id":"+仗义"} "settle":{"id":"same|kin|like"}(仅宿缘未定者) "know":{"人物id":"want|fear|like|hate|home|bio|secret|root|loyal|tie|tr 之一"}(玩家在这场戏里确实得知了此人的这一项底细) "skip":天数(这场戏之后时间直接跳过，如闭关、远行、养伤、坐牢；一年32天，最多640) "end":"死因"(玩家此世就此终结，须有om，只在选了明显的险路时用) "lore":"一句新的世情(朝局、年景、仙门、市面的变化，20字内)" "quest":{"n":"","k":"coin|food|wood|ore|stone|rep","need":n,"days":8,"who":"id"} "title":"江湖给玩家的新称号"(极少用)。
选项要花钱就写负数。全文控制在700字内。`;

// —— 润色 ——
// 戏的骨架（谁、什么事、选项、后果）由程序定死，AI 只逐句改写文字。这样它写不出哑谜、编不了悬案、也改不了账
export const POLISH_SYS = `你是一部古代市井小说的文字编辑。给你一场戏里已经写好的若干句旁白和对白（带编号），和出场人物的底细。请逐句润色，让每个人说话像他自己，让旁白多一点具体的、看得见的细节。只输出一个 json 对象：{"L":["第1句","第2句",…]}，不要解释。
【铁规矩】句数与原文相同，一句对一句，顺序不变。每一句讲的事、说话的人、对谁说、人名、称呼、数目、钱数、物件，一律不改。不添原文没有的人物、物件、往事、线索；不把话说成半截，不用所指不明的代词；不加“后来”“从此”一类拖尾。
【文字】白话，短句，句子完整。少用形容词与成语，不用“仿佛”“似乎”“宛如”。可按说话人的年纪、营生、性情调整口吻（孩子说孩子的话，粗人说粗话）。每句不超过原句长度的一倍半。原句已经好的，原样返回。不提朝代。`;
const refsOf = (sc) => { const R = []; const walk = (L) => { for (const b of L || []) { if (b[0] === 'nar' && typeof b[1] === 'string') R.push([b, 1, '旁白']); else if (b[0] === 'say' && typeof b[2] === 'string') R.push([b, 2, b[1]]); } }; walk(sc.play); for (const c of sc.ch || []) { walk(c.play); walk(c.win); walk(c.lose); } return R; };
export function polishReq(g, sc) { const refs = refsOf(sc), nm = (id) => id === 'me' ? '你（主角）' : id === '旁白' ? '旁白' : (g.chars[id] && g.chars[id].name) || ((sc.cast || []).find((k) => k && k.id === id) || {}).name || ((sc.cast || []).find((k) => k && k.id === id) || {}).job || '来人';
  const who = (sc.cast || []).filter(Boolean).map((k) => { const c = g.chars[k.id] || k; return `${c.name || c.job || '来人'}：${c.f ? '女' : '男'}，${c.age || '?'}岁，${c.job || ''}${c.tr && c.tr.length ? '，' + c.tr.join('、') : ''}`; }), me = g.chars.me;
  return { refs, msg: `主角：${me.name}，${me.f ? '女' : '男'}，${me.age}岁，${me.job || ''}。戏里用“你”称呼主角。\n出场：\n${who.join('\n') || '（只有主角）'}\n这场戏叫「${sc.t || ''}」。\n原文：\n${refs.map((r, i) => `${i + 1}〔${nm(r[2])}〕${r[0][r[1]]}`).join('\n')}` }; }
export function polishApply(g, sc, refs, t) { const j = parse(String(t || '')), L = j && Array.isArray(j.L) ? j.L : null; if (!L || L.length !== refs.length) return 0; const names = Object.values(g.chars).map((c) => c.name).filter((x) => x && x.length > 1); let n = 0;
  for (let i = 0; i < L.length; i++) { const o = refs[i][0][refs[i][1]], s = typeof L[i] === 'string' ? L[i].replace(/^\d+〔[^〕]*〕/, '').trim() : ''; if (!s || s === o || s.length > o.length * 1.6 + 8 || s.length < o.length * .4 || /[〔〕{}\[\]"]/.test(s)) continue;
    const num = (x) => (x.match(/\d+|[一二两三四五六七八九十百千]+(?=文|两|斤|年|日|个|岁|遍|回|天|担|亩|里)/g) || []).sort().join(','); if (num(o) !== num(s)) continue; if (names.some((x) => o.includes(x) !== s.includes(x))) continue; if (/你/.test(o) !== /你/.test(s) && refs[i][2] === '旁白') continue; refs[i][0][refs[i][1]] = s; n++; } return n; }
