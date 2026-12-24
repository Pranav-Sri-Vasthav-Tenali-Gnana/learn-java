// Browser-side walker for lessons (dev only), the counterpart of walkprojects.js. With the app open on localhost:
//   (await import('/tools/walklessons.js?' + Date.now())).walk(['m01', 'm02'])     no ids = every ready module
// Visits every step of every lesson; reports empty panels, “undefined” in the text, nodes that overlap or leave the canvas,
// text wider than its box, text panels that are too narrow for their content and JS errors. Keep the tab in front (it draws with requestAnimationFrame).
// Progress and results are in window.__walk. The reader's saved progress is restored; reload the page afterwards.
export async function walk(ids) {
  const { MODULES, READY } = await import('/js/course.js');
  const errs = [], onErr = e => errs.push(location.hash + ' ' + (e.message ?? String(e.reason)));
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const keep = Object.fromEntries(Object.entries(localStorage)), out = new Set(), W = window.__walk = { lessons: 0, steps: 0, done: false, problems: [], errors: errs };
  const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => Promise.race([new Promise(r => requestAnimationFrame(() => r())), wait(200)]);
  const look = at => {
    const gs = [...document.querySelectorAll('#svg .n-g:not(.hid)')], panel = document.querySelector('#stepPanel');
    if (!panel?.querySelector('h2')?.textContent || !gs.length) return out.add(`${at}: empty`);
    if (/\bundefined\b.{0,3}$|\[object Object\]/m.test(panel.querySelector('h2').textContent)) out.add(`${at}: “undefined” in the heading`);
    if (panel.scrollWidth > panel.clientWidth + 2) out.add(`${at}: panel content too wide by ${panel.scrollWidth - panel.clientWidth}`);
    const rs = gs.map(g => { const b = g.getBBox(), m = g.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); return m ? { x: +m[1] + b.x, y: +m[2] + b.y, w: b.width, h: b.height, t: g.textContent.slice(0, 24) } : null; }).filter(Boolean);
    rs.forEach((A, a) => {
      if (A.x < -2 || A.y < -2 || A.x + A.w > 1004 || A.y + A.h > 526) out.add(`${at}: “${A.t}” outside the canvas`);
      rs.slice(a + 1).forEach(B => { if (A.x < B.x + B.w - 5 && B.x < A.x + A.w - 5 && A.y < B.y + B.h - 7 && B.y < A.y + A.h - 7) out.add(`${at}: overlap “${A.t}” / “${B.t}”`); });
    });
    for (const g of gs) { const box = g.querySelector('.n-box,.bubble'); if (!box) continue; const b = box.getBBox(); for (const x of g.querySelectorAll('text')) { const r = x.getBBox(); if (r.x + r.width > b.x + b.width + 3) out.add(`${at}: text too wide “${x.textContent.slice(0, 40)}”`); } }
  };
  try {
    for (const m of MODULES) {
      if (ids?.length ? !ids.includes(m.id) : !READY.has(m.id)) continue;
      for (const [id, title] of m.ls) {
        location.hash = `#/${id}/1`;
        for (let k = 0; k < 250 && document.querySelector('h1')?.textContent !== title; k++) {
          await wait(25);
          if (k % 50 === 49) { location.hash = '#/'; await wait(50); location.hash = `#/${id}/1`; } // Chrome drops address changes when there are too many
        }
        const tl = [...document.querySelectorAll('#tl button')];
        if (document.querySelector('h1')?.textContent !== title || !tl.length) { out.add(`${id}: did not open`); continue; }
        for (let i = 0; i < tl.length; i++) { tl[i].click(); await frame(); await frame(); look(`${m.id} ${id} step ${i + 1}`); W.steps++; }
        W.lessons++;
      }
    }
  } finally {
    localStorage.clear(); for (const k in keep) localStorage.setItem(k, keep[k]);
    removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
    W.problems = [...out]; W.done = true;
  }
  return W;
}
