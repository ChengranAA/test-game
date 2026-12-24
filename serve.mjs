// 本地试玩服务。
//   node serve.mjs            只在本机开放
//   node serve.mjs --lan      同一 Wi-Fi 的手机也能打开（AI 剧情仅本机可用）
//   node serve.mjs --lan --ai 手机也可用 AI（同网段的人都能花你的额度，用完请关掉）
// 密钥从 .env 读取，只留在本进程：不发给浏览器、不写日志。
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { readFileSync, writeFileSync } from 'node:fs'; import { networkInterfaces } from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), lan = process.argv.includes('--lan'), lanAI = process.argv.includes('--ai'), port = lan ? 5189 : 5188, CAP = Number(process.env.AI_DAILY_CAP || 150), MAXTOK = 1800;
let KEY = ''; try { const t = readFileSync(path.join(root, '.env'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')); const l = t.find((x) => /^DEEPSEEK\w*\s*=/i.test(x)) || t.find((x) => /sk-/.test(x)) || t[0] || ''; KEY = l.replace(/^[A-Za-z_]\w*\s*=\s*/, '').replace(/^["']|["']$/g, ''); } catch {}
const UF = path.join(root, '.usage.json'), today = () => new Date().toISOString().slice(0, 10); let use = { d: today(), n: 0, in: 0, hit: 0, out: 0 }; try { const u = JSON.parse(readFileSync(UF, 'utf8')); if (u.d === today()) use = u; } catch {} const save = () => { try { writeFileSync(UF, JSON.stringify(use)); } catch {} };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const local = (q) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(q.socket.remoteAddress), J = (r, c, o) => r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(o));
const hostOK = (q) => /^(localhost|127\.0\.0\.1|(\d{1,3}\.){3}\d{1,3}):\d+$/.test(q.headers.host || '') && (!q.headers.origin || q.headers.origin === `http://${q.headers.host}`);
async function ai(q, r) {
  if (today() !== use.d) use = { d: today(), n: 0, in: 0, hit: 0, out: 0 };
  if (!KEY || !hostOK(q) || !(local(q) || lanAI)) return J(r, 403, { error: 'ai-off' });
  if (q.method === 'GET') return J(r, 200, { ok: true, cap: CAP, use });
  if (q.method !== 'POST' || !/^application\/json/.test(q.headers['content-type'] || '')) return J(r, 400, { error: 'bad' });
  if (use.n >= CAP) return J(r, 429, { error: 'daily-cap' });
  let b = ''; for await (const c of q) { b += c; if (b.length > 60000) return J(r, 413, { error: 'too-big' }); }
  let m; try { m = JSON.parse(b); } catch { return J(r, 400, { error: 'json' }); }
  use.n++; save();
  const ac = new AbortController(); r.on('close', () => ac.abort());
  try {
    const u = await fetch('https://api.deepseek.com/chat/completions', { method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + KEY }, body: JSON.stringify({ model: 'deepseek-flash', messages: m.messages, max_tokens: Math.min(MAXTOK, m.max_tokens || 900), temperature: m.temperature ?? 1.2, thinking: { type: 'disabled' }, response_format: { type: 'json_object' }, stream: true, stream_options: { include_usage: true } }) });
    if (!u.ok) { await u.text(); return J(r, u.status, { error: 'upstream-' + u.status }); }
    r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); const d = new TextDecoder(); let tail = '';
    for await (const c of u.body) { r.write(c); tail = (tail + d.decode(c, { stream: true })).slice(-3000); }
    const g = [...tail.matchAll(/"(prompt_tokens|completion_tokens|prompt_cache_hit_tokens)":\s*(\d+)/g)]; for (const [, k, v] of g) use[{ prompt_tokens: 'in', completion_tokens: 'out', prompt_cache_hit_tokens: 'hit' }[k]] += +v; save(); r.end();
  } catch { if (!r.headersSent) J(r, 502, { error: 'network' }); else r.end(); }
}
http.createServer(async (q, r) => { let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; } if (p === '/ai') return ai(q, r); if (p === '/') p = '/index.html';
  if (!/^\/(index\.html|style\.css|sw\.js|manifest\.webmanifest|(src|art|icons)\/[\w\u4e00-\u9fa5./-]+)$/.test(p) || p.includes('..') || /\/\./.test(p)) { r.writeHead(404).end(); return; }
  try { const b = await readFile(path.join(root, p)); r.writeHead(200, { 'content-type': (T[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' }).end(b); } catch { r.writeHead(404).end(); } })
  .listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => { console.log(`本机：http://localhost:${port}　AI：${KEY ? '已就绪' : '未配置'}`); if (lan) for (const l of Object.values(networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`手机：http://${a.address}:${port}`); });
