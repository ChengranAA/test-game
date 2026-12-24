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
// 正式游戏：新开一世，或接着上回
async function enter(cont) { A.init(); A.play('choose'); $('#title').classList.add('gone'); const [{ World }, sim, sv, so] = await Promise.all([import('./game.js'), import('./sim.js'), import('./save.js'), import('./souls.js')]); const g = cont && sv.loadGame() || sim.newGame(so.loadBook()); try { await new World(S, g).run(); } catch (x) { console.error(x); ui.toast('出错了：' + x.message, 1); } }
$('#enter').onclick = () => enter(false); $('#cont').onclick = () => enter(true); import('./save.js').then((m) => { if (m.hasSave()) $('#cont').hidden = false; });
if (location.hash === '#game') enter(true);
if (location.hash === '#dev') import('./autoplay.js').then((m) => { window.__auto = m.auto; });
if (location.hash.startsWith('#faces')) import('./gallery.js').then((m) => m.show(location.hash.split('-')[1] || 'role'));
addEventListener('hashchange', () => { if (location.hash.startsWith('#faces')) import('./gallery.js').then((m) => m.show(location.hash.split('-')[1] || 'role')); });
