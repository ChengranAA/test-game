// 小型体素光栅器：把体素模型烘焙成 2:1 等距像素精灵。每格地砖 = 16×16 体素 = 32×16 像素
export const hash = (x, y = 0, z = 0) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const noise = (x, y, s = 0) => {
  const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const mul = (c, k) => {
  const r = Math.min(255, (c >> 16) * k), g = Math.min(255, ((c >> 8) & 255) * k), b = Math.min(255, (c & 255) * k);
  return (r << 16) | (g << 8) | (b | 0);
};
export const abgr = (c) => (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0;
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export const L = 2, R = 4, GLOW = 8; // 屋面朝左 / 屋面朝右 / 自发光
export class Vox {
  constructor(w, d, h) { this.w = w; this.d = d; this.h = h; this.c = new Uint32Array(w * d * h); }
  set(x, y, z, col, f = 0) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.d || z >= this.h) return;
    this.c[(x * this.d + y) * this.h + z] = (col & 0xffffff) | ((1 | f) << 24);
  }
  del(x, y, z) { if (x >= 0 && y >= 0 && z >= 0 && x < this.w && y < this.d && z < this.h) this.c[(x * this.d + y) * this.h + z] = 0; }
  // 含两端；col 可以是颜色或 (x,y,z)=>颜色（返回 -1 跳过）
  box(x0, y0, z0, x1, y1, z1, col, f = 0) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      const c = typeof col === 'function' ? col(x, y, z) : col;
      if (c >= 0) this.set(x, y, z, c, f);
    }
    return this;
  }
  ball(cx, cy, cz, rx, ry, rz, col, rough = 0) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) {
      const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
      if (q <= 1 - rough * hash(x, y, z)) this.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col);
    }
    return this;
  }
  bake(outline = true) {
    const { w, d, h, c } = this, W = w + d + 2, H = h + ((w + d) >> 1) + 3;
    const px = new Uint32Array(W * H), sw = W + h, sp = new Uint8Array(sw * H);
    for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) for (let z = 0; z < h; z++) {
      const v = c[(x * d + y) * h + z]; if (!v) continue;
      const f = v >>> 24, col = v & 0xffffff, X = x - y + d - 1, Y = ((x + y) >> 1) - z + h;
      const t = f & GLOW ? 1 : f & R ? 0.84 : f & L ? 1.1 : 1.14, l = f & GLOW ? 1 : f & L ? 0.96 : 0.98, r = f & GLOW ? 0.92 : f & R ? 0.72 : 0.68;
      const i = Y * W + X; px[i] = px[i + 1] = abgr(mul(col, t));
      px[i + W] = abgr(mul(col, l)); px[i + W + 1] = abgr(mul(col, r));
      const j = (((x + y) >> 1) - (z >> 3) + h) * sw + X + ((z * 0.8) | 0); // 落影向右
      if (j >= 0 && j < sp.length - 1) sp[j] = sp[j + 1] = 1;
    }
    if (outline) {
      const a = px.slice();
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
        const i = Y * W + X; if (!a[i]) continue;
        if (X === 0 || X === W - 1 || Y === 0 || !a[i - 1] || !a[i + 1] || !a[i - W]) {
          const p = a[i]; px[i] = (0xff000000 | (((p >> 16 & 255) * 0.62) << 16) | (((p >> 8 & 255) * 0.55) << 8) | ((p & 255) * 0.58)) >>> 0;
        }
      }
    }
    const cv = mkCanvas(W, H), im = cv.getContext('2d').createImageData(W, H);
    new Uint32Array(im.data.buffer).set(px); cv.getContext('2d').putImageData(im, 0, 0);
    const sc = mkCanvas(sw, H), si = sc.getContext('2d').createImageData(sw, H), s32 = new Uint32Array(si.data.buffer);
    for (let i = 0; i < sp.length; i++) if (sp[i]) s32[i] = 0x5a180c0a;
    sc.getContext('2d').putImageData(si, 0, 0);
    return { cv, shadow: sc, ox: -d, oy: -h - 1, w: w / 16, d: d / 16 };
  }
}
