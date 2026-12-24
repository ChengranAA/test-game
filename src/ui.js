export const $ = (s) => document.querySelector(s);
export function h(tag, cls, text, kids = []) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; for (const k of kids) e.append(k); return e; }
import { play } from './audio.js';
import { mini } from './mini.js';
// 没写表情时，从台词里猜一个
export const guess = (t) => /[！!]{1,}.*(杀|滚|敢|混账|住手)|放肆|找死/.test(t) ? '怒' : /哈|嘻|呵|笑|好啊/.test(t) ? '笑' : /[？?]！|！[？?]|什么？|怎么会/.test(t) ? '惊' : /死了|对不起|再也|走了|哭|别丢下/.test(t) ? '悲' : /^……|不必|无妨|与你无关/.test(t) ? '冷' : '平';
export class UI {
  constructor(eng) { this.e = eng; this.auto = true; this.bub = null; addEventListener('pointerdown', (ev) => { if (this.adv && !ev.target.closest('button')) this.adv(); }); }
  bars(on) { document.body.classList.toggle('cine', on); }
  black(on, s = .8) { const b = $('#black'); b.style.transitionDuration = s + 's'; b.classList.toggle('on', on); return new Promise((r) => setTimeout(r, s * 1000 / this.e.ff)); }
  // 逐字显示；自动推进，点按加速
  type(el, text, hold) { return new Promise((res) => { let i = 0, wait = 0, last = performance.now(), done = false; const full = [...text], end = () => { if (done) return; done = true; this.adv = null; res(); }; this.adv = () => { if (i < full.length) { i = full.length; el.textContent = text; wait = 0; } else end(); };
    const tk = () => { if (done) return; const n = performance.now(), dt = Math.min(200, n - last) / 1000 * this.e.ff; last = n; if (i < full.length) { i = Math.min(full.length, i + dt * 22); el.textContent = full.slice(0, i | 0).join(''); if (i >= full.length) el.textContent = text; } else { el.classList.add('full'); wait += dt; if (this.auto && wait > hold) return end(); } setTimeout(tk, 30); }; tk(); }); }
  async say(who, name, text, L, mood) { const b = h('div', 'bubble' + (L ? ' has' : '')); if (L) b.append(mini(L)); const n = h('b', '', name), p = h('p'); if (name) b.append(n); b.append(p); const g = h('span', 'sizer', text); p.append(g); const t = h('span', 'typed'); p.append(t); $('#stage').append(b); this.bub = { b, who }; this.place(); await this.type(t, text, .9 + text.length * .1); b.remove(); this.bub = null; }
  place() { if (!this.bub) return; const { b, who } = this.bub; let x, y; if (Array.isArray(who)) [x, y] = this.e.toScreen(who[0], who[1], 30); else [x, y] = this.e.toScreen(who.x, who.y, (who.z || 0) - (who.headY || -26) + 9); const w = b.offsetWidth, H = b.offsetHeight, X = Math.max(10, Math.min(this.e.W - w - 10, x - w / 2)), Y = Math.max(64, Math.min(this.e.H * .62 - H, y - H)); b.style.transform = `translate(${X}px,${Y}px)`; b.style.setProperty('--tail', Math.max(16, Math.min(w - 16, x - X)) + 'px'); }
  async nar(text, center) { const n = h('div', 'nar' + (center ? ' center' : '')); $('#stage').append(n); await this.type(n, text, 1 + text.length * .09); n.classList.add('out'); setTimeout(() => n.remove(), 500); }
  choice(list) { return new Promise((r) => { const w = h('div', 'choices'); if (list.length > 3) w.classList.add('many'); list.forEach((c, i) => { const b = h('button', 'choice', null, [h('span', '', c.t)]); if (c.cost) b.append(h('em', c.no ? 'no' : '', c.cost)); if (c.omen) b.append(h('small', '', c.omen)); if (c.no) b.disabled = true; b.style.animationDelay = i * .12 + 's'; b.onclick = () => { if (w.dataset.done) return; w.dataset.done = 1; play(c.omen ? 'omen' : 'choose'); b.classList.add('picked'); setTimeout(() => { w.remove(); r(i); }, 520 / this.e.ff); }; w.append(b); }); $('#stage').append(w); }); }
  toast(t, bad) { const e = h('div', 'toast' + (bad ? ' bad' : ''), t); $('#toasts').append(e); setTimeout(() => e.remove(), 2600); }
  sheet(title, kids, onClose) { this.closeSheet(); const c = h('button', 'x', '×'); c.ariaLabel = '关闭'; const s = h('div', 'sheet', null, [h('header', '', null, [h('h2', '', title), c]), ...kids]); const close = () => { this.closeSheet(); onClose && onClose(); }; c.onclick = close; $('#sheets').append(s); $('#sheets').onclick = (ev) => { if (ev.target.id === 'sheets') close(); }; $('#sheets').classList.add('on'); return s; }
  closeSheet() { $('#sheets').replaceChildren(); $('#sheets').classList.remove('on'); }
}
