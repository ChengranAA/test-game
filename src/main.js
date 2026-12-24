import { Engine } from './engine.js';
import { UI, $ } from './ui.js';
import { Stage } from './stage.js';
import { Garden } from './garden.js';
import * as A from './audio.js';
const e = new Engine($('#cv')), ui = new UI(e), S = new Stage(e, ui); let G = null;
const run0 = Garden.prototype.run; Garden.prototype.run = function () { G = window.__G = this; return run0.call(this); };
let last = performance.now(); const loop = (n) => { const dt = (n - last) / 1000; last = n; if (dt > 0) { e.step(dt); e.draw(); ui.place(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
// 药园里：拖动看景，点按干活
let d = null; const cv = $('#cv');
cv.addEventListener('pointerdown', (ev) => { d = { x: ev.clientX, y: ev.clientY, cx: e.cam.x, cy: e.cam.y, mv: false }; });
addEventListener('pointermove', (ev) => { G = window.__G || G; if (!d || !G || !G.live || G.paused) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y; if (Math.hypot(dx, dy) > 9) d.mv = true; if (d.mv) { const B = G.bounds || [-90, 90, 110, 230]; e.cam.x = Math.max(B[0], Math.min(B[1], d.cx - dx / e.cam.z)); e.cam.y = Math.max(B[2], Math.min(B[3], d.cy - dy / e.cam.z)); } });
addEventListener('pointerup', (ev) => { G = window.__G || G; const q = d; d = null; if (q && !q.mv && G && G.live) { const r = cv.getBoundingClientRect(); G.tap(ev.clientX - r.left, ev.clientY - r.top); } });
$('#mute').onclick = () => { const m = $('#mute').classList.toggle('off'); A.mute(m); $('#mute').textContent = m ? '静' : '音'; };
$('#auto').onclick = () => { ui.auto = !ui.auto; $('#auto').classList.toggle('off', !ui.auto); $('#auto').textContent = ui.auto ? '自动' : '手动'; };
window.__S = S;
// 研墨：玩家自己填 DeepSeek 密钥。只存本机浏览器，由浏览器直连
import('./ai.js').then((AI) => { const P = $('#aiP'), K = $('#aiK'), St = $('#aiS'), C = $('#aiC');
  const show = async (msg) => { const m = await AI.detect(); St.textContent = msg || (m === 'proxy' ? '已连上本机代理，用的是本机 .env 里的密钥。' : m === 'key' ? (AI.cfg.on ? `已填密钥，AI 写戏开着。今天用了 ${AI.cfg.n}/${AI.cfg.cap} 次。` : '已填密钥，AI 写戏关着。') : '还没有密钥，戏由本地规则生成。'); $('#aiOff').textContent = AI.cfg.on ? '暂停 AI' : '开启 AI'; C.value = String(AI.cfg.cap); K.placeholder = AI.cfg.key ? '已保存（' + AI.cfg.key.slice(0, 3) + '…' + AI.cfg.key.slice(-2) + '），重填可替换' : 'sk-…'; };
  $('#aiB').onclick = $('#aiT').onclick = () => { P.hidden = false; K.value = ''; show(); }; $('#aiX').onclick = () => { P.hidden = true; };
  C.onchange = () => { AI.cfg.cap = Number(C.value) || 60; AI.saveCfg(); show(); };
  $('#aiOff').onclick = () => { AI.cfg.on = !AI.cfg.on; AI.saveCfg(); show(); };
  $('#aiDel').onclick = () => { AI.cfg.key = ''; AI.saveCfg(); K.value = ''; show('密钥已从这台设备清除。'); };
  $('#aiSave').onclick = async () => { const k = K.value.trim() || AI.cfg.key; if (!k) return show('先把密钥贴进来。'); St.textContent = '正在测试……'; try { const r = await fetch('https://api.deepseek.com/models', { headers: { authorization: 'Bearer ' + k }, signal: AbortSignal.timeout(12000) }); if (r.status === 401) return show('密钥无效，没有保存。'); if (!r.ok) return show('DeepSeek 返回 ' + r.status + '，没有保存。'); AI.cfg.key = k; AI.cfg.on = true; AI.saveCfg(); K.value = ''; show('密钥可用，已保存。往后的戏会有一部分交给 AI 写。'); } catch { show('连不上 DeepSeek（网络或跨域被拦），没有保存。'); } }; });
// 正式游戏：新开一世，或接着上回
async function enter(cont) { A.init(); A.play('choose'); $('#title').classList.add('gone'); const [{ World }, sim, sv, so] = await Promise.all([import('./game.js'), import('./sim.js'), import('./save.js'), import('./souls.js')]); const g = cont && sv.loadGame() || sim.newGame(so.loadBook()); try { await new World(S, g).run(); } catch (x) { console.error(x); ui.toast('出错了：' + x.message, 1); } }
$('#enter').onclick = () => enter(false); $('#cont').onclick = () => enter(true); import('./save.js').then((m) => { if (m.hasSave()) $('#cont').hidden = false; });
if (location.hash === '#game') enter(true);
if (location.hash === '#dev') import('./autoplay.js').then((m) => { window.__auto = m.auto; });
if (location.hash.startsWith('#faces')) import('./gallery.js').then((m) => m.show(location.hash.split('-')[1] || 'role'));
addEventListener('hashchange', () => { if (location.hash.startsWith('#faces')) import('./gallery.js').then((m) => m.show(location.hash.split('-')[1] || 'role')); });
