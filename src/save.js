// 存档：一局就是一个账本对象，连同宿缘册一起存在本机
const KEY = 'yy_save';
export const saveGame = (g) => { try { localStorage.setItem(KEY, JSON.stringify(g)); return true; } catch { return false; } };
export const loadGame = () => { try { const g = JSON.parse(localStorage.getItem(KEY)); if (g && g.v === 2 && g.chars && g.chars.me && g.book && g.book.cur) { g.inv = g.inv || {}; g.ties = g.ties || []; g.buffs = g.buffs || {}; return g; } } catch {} return null; };
export const hasSave = () => !!loadGame();
export const wipeSave = () => { try { localStorage.removeItem(KEY); } catch {} };
