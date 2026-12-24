// Small pictures that many scenes share, on top of the recorder (rec.js).
export { play } from './rec.js';
export const T = { t: 1200 }, Q = { t: 850 }, S = { t: 1800 }, L = { t: 2600 }, BAD = { s: 'bad' };
export const cell = (r, id, v, x, y, w = 60, s, h = 40) => r.put(id, { k: 'cell', v, x, y, w, h, s });
export const dot = (r, id, v, x, y, rad = 24, s) => r.put(id, { k: 'dot', v, x, y, r: rad, s });
export const obj = (r, id, l, rows, x, y, w = 170, s) => r.put(id, { k: 'frame', l, rows: rows.map(z => [String(z[0]), String(z[1] ?? ''), z[2] || '']), x, y, w, s });
// parts on one line: [[text, width], …]; put(i) shows one
export const belt = (r, p, parts, x, y, gap = 8, h = 40) => { let q = x; const at = parts.map(([v, w]) => { const c = [v, q + w / 2, w]; q += w + gap; return c; }); return { n: parts.length, id: i => p + i, X: i => at[i][1], put: (i, s = 'good') => cell(r, p + i, at[i][0], at[i][1], y, at[i][2], s, h), all(s = '') { at.forEach((_, i) => this.put(i, s)); return this; } }; };
// stations joined by arrows; run(captions) sends a value along
export const pipe = (r, p, names, y, { x = 90, step = 190, w = 140, s = '', h = 44 } = {}) => {
  names.forEach((n, i) => { cell(r, p + i, n, x + i * step, y, w, s, h); if (i) r.edge(p + (i - 1), p + i, 'line>'); });
  return { id: i => p + i, X: i => x + i * step, hot: (i, k) => r.hot(p + i, k), mark: (i, k = '') => r.set(p + i, { s: k }), go: (i, l, k) => r.go(p + (i - 1), p + i, l, k),
    run(caps, labels = [], more = {}, kinds = []) { caps.forEach((c, i) => { if (i) r.go(p + (i - 1), p + i, labels[i - 1] ?? '', kinds[i]); r.hot(p + i, kinds[i] || 'hot'); r.beat(c, more.at?.[i], more.t || {}); if (kinds[i] === 'bad') r.set(p + i, { s: 'bad' }); else r.set(p + i, { s: 'good' }); }); return this; } };
};
// comparison bars standing on a line: rows [[label, height, shown value, state]]
export const bars = (r, p, rows, base = 420, { x = 170, step = 150, w = 80 } = {}) => { rows.forEach(([l], i) => r.tag(p + 't' + i, l, x + i * step, base + 22)); return { put(i, s) { const [, h, v, st] = rows[i]; r.put(p + i, { k: 'bar', x: x + i * step, y: base - h / 2, w, h, v, s: s ?? st ?? '' }); return p + i; }, id: i => p + i, set(i, h, v, s) { r.set(p + i, { h, y: base - h / 2, v, ...(s !== undefined ? { s } : {}) }); } }; };
// a row of bits (or any characters)
export const bits = (r, p, str, x, y, { w = 34, gap = 4, group = 4, h = 40, s = '' } = {}) => { const X = i => x + i * (w + gap) + (group ? Math.floor(i / group) * 10 : 0); [...str].forEach((c, i) => r.put(p + i, { k: 'cell', x: X(i), y, w, h, v: c, s })); return { X, n: str.length, id: i => p + i, mark(i, k = '') { (Array.isArray(i) ? i : [i]).forEach(j => r.set(p + j, { s: k })); return this; }, set(i, v, k) { r.set(p + i, { v, ...(k !== undefined ? { s: k } : {}) }); return this; }, all(t, k) { [...t].forEach((c, i) => r.set(p + i, { v: c, ...(k !== undefined ? { s: k } : {}) })); return this; }, drop() { r.del(...[...str].map((_, i) => p + i)); } }; };
// lanes with blocks over time: put(lane, from, to, text, state)
export const lanes = (r, p, names, { x = 190, y = 130, w = 760, dy = 74, T: total = 10, h = 42 } = {}) => { names.forEach((n, i) => r.tag(p + 'l' + i, n, x - 90, y + i * dy)); let k = 0; const u = w / total; return { X: t => x + t * u, Y: i => y + i * dy, put(l, a, b, v = '', s = '') { const id = p + k++; cell(r, id, v, x + (a + b) / 2 * u, y + l * dy, (b - a) * u - 4, s, h); return id; } }; };
// questions from top to bottom, each with its answer: rows [[question, answer, caption]]
export const choose = (r, rows, intro, outro, { w = 330, aw = 230 } = {}) => { const dy = Math.min(95, 380 / rows.length), Y = i => 80 + i * dy; rows.forEach(([q], i) => { cell(r, 'q' + i, q, 260, Y(i), w); if (i) r.edge('q' + (i - 1), 'q' + i, 'line>'); }); r.beat(intro); rows.forEach(([, a, c], i) => { r.hot('q' + i); cell(r, 'a' + i, a, 760, Y(i), aw, 'good'); r.go('q' + i, 'a' + i, 'yes'); r.beat(c); }); r.beat(outro); };
