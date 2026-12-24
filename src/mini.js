// 小像：就是地图上那个小人，取上半身放大。不画大脸，留给人想
import { mkCanvas } from './vox.js'; import { Actor } from './actors.js';
const cache = new Map(), full = mkCanvas(120, 120), fx = full.getContext('2d');
const key = (L) => [L.seed, L.fs, L.f, L.robe, L.trim, L.top, L.hair, L.skin, L.beard, L.va, L.k, L.fat, L.cut, L.under, L.skirt, L.pat, L.back, L.scarf, L.gem, L.long, L.short].join();
function shot(L, whole) { const a = new Actor('mini', L, 0, 0); a.t = 0; fx.clearRect(0, 0, 120, 120); a.draw(fx, 60, 99); const hy = 99 + a.headY * 1.5, w = whole ? 48 : 26, h = whole ? 64 : 26, c = mkCanvas(w, h); c.getContext('2d').drawImage(full, 60 - w / 2, whole ? 104 - h : Math.round(hy) - 12, w, h, 0, 0, w, h); return c; }
// 返回一张新画布（可直接塞进页面）；whole 为真时给全身
export function mini(L, whole) { const id = key(L) + (whole ? 'w' : ''); let c = cache.get(id); if (!c) { c = shot(L, whole); if (cache.size > 300) cache.delete(cache.keys().next().value); cache.set(id, c); } const o = mkCanvas(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); o.className = 'pt'; return o; }
