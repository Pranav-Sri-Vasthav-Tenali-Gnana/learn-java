// Scenes shared by the collections (m13) and algorithm (m34b) lessons: red-black insertion and the hash ring.
import { play } from './rec.js';
const S = { t: 1800 };
// Textbook red-black insertion; on() is called after every visible change. js TreeMap.fixAfterInsertion does the same.
export function rbInsert(T, v, on) {
  const z = { v, c: 'red', l: null, r: null, p: null }; let p = null, x = T.root; const path = [];
  while (x) { p = x; path.push(x); x = v < x.v ? x.l : x.r; }
  z.p = p; if (!p) T.root = z; else if (v < p.v) p.l = z; else p.r = z;
  on('new', z, path);
  const rot = (a, L) => { const R = L === 'l' ? 'r' : 'l', b = a[R]; a[R] = b[L]; if (b[L]) b[L].p = a; b.p = a.p; if (!a.p) T.root = b; else if (a.p.l === a) a.p.l = b; else a.p.r = b; b[L] = a; a.p = b; return b; };
  let n = z;
  while (n.p?.c === 'red') {
    const g = n.p.p, L = n.p === g.l ? 'l' : 'r', R = L === 'l' ? 'r' : 'l', u = g[R];
    on('clash', n);
    if (u?.c === 'red') { n.p.c = u.c = 'black'; g.c = g === T.root ? 'black' : 'red'; on('recolour', g, [n.p, u]); n = g; } else {
      if (n === n.p[R]) { n = n.p; rot(n, L); on('inner', n.p, [n]); }
      const q = n.p; q.c = 'black'; g.c = 'red'; rot(g, R); on('rotate', q, [g]);
    }
  }
  T.root.c = 'black';
  return z;
}
export const redBlack = play(r => {
  r.code(20, 30, 370, 'the root is black\nred never has a red child\nevery way down passes the\n  same number of black nodes'); const t = r.tree('t', 690, 70, 560, 100, { r: 24 }), T = { root: null }, a = r.arr('a', [10, 20, 30, 40, 50, 60, 25], 60, 300, { w: 42, gap: 6, idx: false });
  r.beat('Keys arrive in sorted order. A plain search tree would become a long chain.');
  a.v.slice().forEach((v, i) => { a.hot(i); rbInsert(T, v, (what, n, more) => { t.sync(T.root); if (what === 'new') { if (n.p === null) n.c = 'black', t.sync(T.root); r.go(a.id(i), t.id(n), v); r.beat(i ? `${v} is added as a red leaf.` : '10 is the root: black.', i ? null : 0, i ? { t: 1500 } : {}); } else if (what === 'clash') { t.sub(n, 'red-red'); t.sub(n.p, ''); r.beat(`${n.v} and its parent ${n.p.v} are both red. That is not allowed.`, 1, S); t.sub(n, ''); } else if (what === 'recolour') { t.hot(n); r.beat(`The uncle is red too: change colours. ${more.map(x => x.v).join(' and ')} become black.`, 2, { t: 2300 }); } else { t.hot(n); r.beat(what === 'inner' ? 'First turn the bent path straight …' : `Rotate: ${n.v} moves up, ${more[0].v} goes down. The tree is flat again.`, null, { t: 2500 }); } }); t.sync(T.root); a.mark(i, 'dim'); });
  r.beat('7 keys, 3 to 4 levels, although they came sorted. A million keys need at most 40 levels.');
});
export const hashRing = play(r => {
  r.code(20, 30, 440, 'var e = ring.ceilingEntry(hash(key));\nreturn (e != null ? e\n     : ring.firstEntry()).getValue();'); const C = [720, 260], R = 170, P = (h, q = R) => { const a = h / 1000 * 2 * Math.PI; return [Math.round(C[0] + q * Math.sin(a)), Math.round(C[1] - q * Math.cos(a))]; }; const srv = { A: 100, B: 400, C: 700 }, put = (k, h, s) => { const [x, y] = P(h); r.put('s' + k, { k: 'dot', r: 25, x, y, v: k, s }); const [a, b] = P(h, R + 48); r.tag('h' + k, String(h), a, b, 'dim'); };
  for (let h = 0; h < 1000; h += 50) if (![100, 400, 700].includes(h) && h !== 550) { const [x, y] = P(h); r.put('p' + h, { k: 'dot', r: 3, x, y, v: '', s: 'dim' }); } put('A', 100, 'good'); put('B', 400, 'acc2'); put('C', 700, 'hot'); r.beat('Three servers on a ring from 0 to 999. A key belongs to the next server clockwise.'); const own = h => Object.entries(srv).sort((a, b) => a[1] - b[1]).find(e => e[1] >= h)?.[0] ?? 'A';
  const key = (id, h) => { const [x, y] = P(h, 95); r.put('k' + id, { k: 'cell', x, y, w: 50, h: 30, v: h }); }; [['1', 250], ['2', 600], ['3', 900]].forEach(([id, h]) => { key(id, h); const s = own(h); r.go('k' + id, 's' + s, ''); r.edge('k' + id, 's' + s, 'ref>'); r.beat(h === 900 ? '900: nothing comes after it, ceilingEntry is null. Start again at the first: A.' : `${h}: the next server is ${s} at ${srv[s]}.`, h === 900 ? 2 : 0, { t: 2200 }); });
  srv.D = 550; put('D', 550, 'bad'); r.del('p550'); const [x, y] = P(500, 95); r.beat('A new server D at 550. Who has to move?'); r.hot(['k1', 'k2', 'k3'], 'good'); r.beat('None of these three. Only keys between 401 and 550 move from C to D.'); r.beat('With hash % n, a new server would move almost every key.');
});
