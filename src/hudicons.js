// 底栏的像素图标：12×12，四色。a 纸白 b 暗纸 d 金 r 朱
const P = { a: '#efe3c8', b: '#a8946c', d: '#e0b452', r: '#c04a3c', k: '#1d1613' };
const I = {
  人物: ['....bbbb....', '...bkkkkb...', '....aaaa....', '....akka....', '....aaaa....', '...ddaadd...', '..daadaaad..', '.daaadaaaad.', '.daaadaaaad.', '.d.rrrrrr.d.', '...aaaaaa...', '...bb..bb...'],
  行囊: ['............', '...dd..dd...', '....dddd....', '....rrrr....', '...aaaaab...', '..aaaaaaab..', '.aaaaaaaaab.', '.aaabddbaab.', '.aaabddbaab.', '.aaaaaaaabb.', '..aaaaaabb..', '...bbbbbb...'],
  市集: ['............', '.rraarraarr.', '.rraarraarr.', 'rraaarraaarr', 'rr.aarra.arr', '.b........b.', '.b.dd..aa.b.', '.b.dd.aaa.b.', '.aaaaaaaaaa.', '.abbbbbbbba.', '.abbbbbbbba.', '.b........b.'],
  舆图: ['............', '.aaa....aaa.', '.abaaaaaaba.', '.aaaaabaaaa.', '.arraabaada.', '.arraaabada.', '.aaadaabaaa.', '.aaaaddabaa.', '.abaaaadbaa.', '.aabaaaaaaa.', '.aaa....aaa.', '............'],
  纪事: ['............', '.ddddddddd..', '.daaaaaaaad.', '.dabrabbaad.', '.daaraaaaad.', '.dabrabbaad.', '.daaraaaaad.', '.dabraabaad.', '.daaaaaaaad.', '.ddddddddbd.', '..bbbbbbbbb.', '............'],
};
export function hudIcon(n) { const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'); (I[n] || []).forEach((l, j) => [...l].forEach((q, i) => { if (P[q]) { x.fillStyle = P[q]; x.fillRect(i, j, 1, 1); } })); return c; }
