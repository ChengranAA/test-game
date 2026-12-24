// 开发用：按给定选择自动跑完一局。window.__auto([c1,c2,c3...], {ff, stopAt})
export function auto(picks, { ff = 14, garden = true } = {}) {
  const S = window.__S, e = S.e, log = []; e.ff = ff; let i = 0; window.__log = log; window.__done = false;
  const T = setInterval(() => {
    const end = document.querySelector('.ending'); if (end) { log.push('END ' + end.innerText.replace(/\n+/g, ' | ')); window.__done = true; clearInterval(T); e.ff = 1; return; }
    const w = document.querySelector('.choices'); if (w && !w.dataset.done) { const b = w.querySelectorAll('button'), k = picks[i++] ?? 0; log.push(b[k].innerText.split('\n')[0]); b[k].click(); }
    const G = window.__G; if (garden && G && G.live && !G.paused) { G.autoBrew = true; if (!G.q.length) { const r = G.plots.find((p) => p.g >= 1 && p.k >= 0), m = G.plots.find((p) => p.k < 0 && !p.burn); if (r) G.job([r.x, r.y + .7], 'plant', .4, () => r.k >= 0 && G.reap(r)); else if (m && G.coin > 1) G.sow(m, G.coin > 5 && Math.random() < .5 ? 1 : 0); else if (!G.busy && G.bag[0] > 1 && G.bag[1] > 0) G.fire(0); } const c = G.cust.find((c) => c.ready && G.has(c.want)); if (c) G.sell(c, window.__k || 1, window.__k < 1 ? 1 : 0); }
  }, 60);
}
