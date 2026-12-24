// Validates guided projects (js/projects/<id>.js). Usage: node tools/checkprojects.mjs [id …]   (no ids = all ready ones)
// Checks: 40–60 steps; every step has a phase, name, heading and text; nodes exist, are shown before use, fit the
// 1000×520 canvas and do not overlap; flow labels fit between their boxes; icons exist; every task has a question, a hint, an answer and valid learning links;
// choice answers are in range; estimates are computable; code names existing project files and has no unfilled output.
// The Java itself is compiled and run by tools/verify-projects.mjs.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const imp = p => import(pathToFileURL(resolve(p)).href);
const { PROJECTS } = await imp('js/projects/index.js');
const { byId } = await imp('js/course.js');
const { HUB } = await imp('js/hub.js');
const { ICONS } = await imp('js/scene.js');
const ids = process.argv.slice(2), want = ids.length ? ids : PROJECTS.filter(p => p.ready).map(p => p.id);
const chipsH = d => { const w = d.w || 420; let x = 0, y = 0; for (const c of d.c || []) { const cw = String(c).length * 7 + 14; if (x + cw > w && x > 0) { x = 0; y += 28; } x += cw + 6; } return y + 24; };
const textH = d => { const max = Math.floor(((d.w || 260) - 22) / 6.9); let n = 0; for (const para of String(d.t || '').split('\n')) { let line = ''; for (const w of para.trim().split(' ')) { if ((line + ' ' + w).trim().length > max) { if (line) n++; line = w; } else line = (line + ' ' + w).trim(); } n++; } return n * 16 + 22; };
// mirrors scene.js size()
const SIZE = d => d.k === 'text' ? [d.w || 260, d.h || textH(d)] : d.k === 'class' ? [d.w || 200, 30 + (/^«/.test(d.sub || '') ? 13 : 0) + Math.max(1, (d.fs || []).length) * 14 + Math.max(1, (d.ms || []).length) * 14 + 18] : d.k === 'chips' ? [d.w || 420, d.h || chipsH(d)] : d.k === 'user' ? [d.w || 130, d.h || 70] : [d.w || 150, d.h || 62];

let problems = 0;
const bad = (P, i, msg) => { problems++; console.log(`${P}${i >= 0 ? ' step ' + (i + 1) : ''}: ${msg}`); };
function checkLinks(id, i, list) {
  for (const l of list) {
    if (l[0] === 'b') { if (!byId[l[1]]) bad(id, i, `lesson ${l[1]} not found`); }
    else if (l[0] === 'h') { if (!HUB[l[1]]?.ls[l[2]]) bad(id, i, `hub link ${l[1]}/${l[2]} not found`); }
    else if (l[0] === 'x') { if (!/^https:\/\//.test(l[2] || '')) bad(id, i, `external link needs https: ${l[2]}`); }
    else bad(id, i, 'unknown link kind ' + l[0]);
  }
}
for (const id of want) {
  const meta = PROJECTS.find(p => p.id === id); if (!meta) { bad(id, -1, 'not in catalogue'); continue; }
  const P = (await imp(`js/projects/${id}.js`)).default;
  const n = P.steps.length, kinds = {};
  if (n < 40 || n > 60) bad(id, -1, `${n} steps (want 40–60)`);
  if (!P.brief || P.met?.length !== 4) bad(id, -1, 'needs brief and 4 met labels');
  const st = { show: Object.keys(P.nodes), n: {}, f: [], m: [] };
  const apply = s => {
    if (s.show) st.show = s.show; if (s.add) st.show = [...new Set([...st.show, ...s.add])]; if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    if (s.o) for (const k in s.o) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] };
    if (s.f) st.f = s.f; if (s.fa) st.f = [...st.f, ...s.fa]; if (s.m) st.m = s.m;
  };
  const verify = (s, i, label) => {
    for (const k of [...(s.show || []), ...(s.add || []), ...(s.hide || []), ...Object.keys(s.o || {})]) if (!P.nodes[k]) bad(id, i, `${label}unknown node ${k}`);
    const shown = new Set(st.show);
    for (const [a, b] of st.f) { if (!P.nodes[a] || !P.nodes[b]) bad(id, i, `${label}flow uses unknown node ${a}/${b}`); else if (!shown.has(a) || !shown.has(b)) bad(id, i, `${label}flow ${a}→${b} uses a hidden node`); }
    for (const k of Object.keys(s.o || {})) if (!shown.has(k) && P.nodes[k]) bad(id, i, `${label}changes hidden node ${k}`);
    const box = st.show.filter(k => P.nodes[k]).map(k => {
      const d = { ...P.nodes[k], ...(st.n[k] || {}) }, [w, h] = SIZE(d), top = d.k === 'chips' && d.l ? 18 : 0;
      if (d.i && !ICONS[d.i]) bad(id, i, `${label}node ${k}: no icon ${d.i}`);
      return { k, x0: d.x - w / 2, x1: d.x + w / 2, y0: d.y - h / 2 - top, y1: d.y + h / 2 };
    });
    const at = Object.fromEntries(box.map(b => [b.k, b]));      // a label sits in the middle of its flow, behind the boxes
    for (const [a, b, , text] of st.f) { const A = at[a], B = at[b]; if (!text || !A || !B) continue;
      const gap = Math.max(A.x0, B.x0) - Math.min(A.x1, B.x1), level = A.y0 < B.y1 && B.y0 < A.y1;
      if (level && gap < text.length * 7 + 2) bad(id, i, `${label}flow label “${text}” does not fit between ${a} and ${b}`); }
    for (const b of box) if (b.x0 < -2 || b.x1 > 1002 || b.y0 < -2 || b.y1 > 522) bad(id, i, `${label}node ${b.k} outside the canvas`);
    for (let a = 0; a < box.length; a++) for (let b = a + 1; b < box.length; b++) { const A = box[a], B = box[b]; if (A.x0 < B.x1 - 2 && B.x0 < A.x1 - 2 && A.y0 < B.y1 - 2 && B.y0 < A.y1 - 2) bad(id, i, `${label}nodes ${A.k} and ${B.k} overlap`); }
  };
  const checkCode = (c, i) => {
    if (c.file && P.files?.[c.file] === undefined) bad(id, i, `no project file ${c.file}`);
    for (const g of c.given || []) if (P.files?.[g] === undefined) bad(id, i, `no project file ${g}`);
    if (c.out === '@OUT') bad(id, i, 'output not filled: node tools/verify-projects.mjs ' + id + ' --fill');
    if (c.stdin && c.out === undefined) bad(id, i, 'stdin without out');
  };
  if (P.steps[0] && !P.steps[0].show) bad(id, 0, 'step 1 needs show (otherwise every node starts visible)');
  P.steps.forEach((s, i) => {
    if (!s.ph || !s.n || !s.h) bad(id, i, 'missing ph/n/h');
    if (!s.p?.length) bad(id, i, 'no text');
    if (s.m && s.m.length !== 4) bad(id, i, 'm needs 4 values');
    if (s.c && !['key', 'warn', 'tip'].includes(s.c[0])) bad(id, i, 'bad callout kind');
    if (s.table && s.table.some(r => r.length !== s.table[0].length)) bad(id, i, 'uneven table');
    apply(s); verify(s, i, '');
    if (s.code) checkCode(s.code, i);
    if (s.learn) checkLinks(id, i, s.learn);
    const T = s.task; if (!T) return;
    kinds[T.k] = (kinds[T.k] || 0) + 1;
    if (!T.q || !T.hint || !T.answer) bad(id, i, 'task needs q, hint and answer');
    if (!T.learn?.length) bad(id, i, 'task has no learning links'); else checkLinks(id, i, T.learn);
    if (T.k === 'mcq') { if (!(T.ans >= 0 && T.ans < T.opts.length)) bad(id, i, 'mcq answer out of range'); if (T.why && T.why[T.ans]) bad(id, i, 'why explains the right option'); }
    else if (T.k === 'multi') { if (!Array.isArray(T.ans) || T.ans.some(a => a < 0 || a >= T.opts.length) || T.ans.length === T.opts.length) bad(id, i, 'multi answers bad'); }
    else if (T.k === 'num') { let v; try { v = T.calc ? Function(`return (${T.calc})`)() : T.ans; } catch (e) { bad(id, i, 'calc error ' + e.message); } if (!isFinite(v)) bad(id, i, 'estimate not a number'); }
    else if (T.k === 'order') { if (!(T.items?.length >= 3)) bad(id, i, 'order needs ≥3 items'); }
    else if (T.k === 'code') { if (!T.code?.starter || !T.code?.tests || !T.code?.solution) bad(id, i, 'code needs starter/tests/solution'); else checkCode(T.code, i); }
    else if (T.k !== 'text') bad(id, i, 'unknown task kind ' + T.k);
    if (T.sol) { apply(T.sol); verify(T.sol, i, 'sol: '); }   // past tasks keep their solution on the diagram
  });
  const tasks = Object.values(kinds).reduce((a, b) => a + b, 0);
  if (tasks < 20) bad(id, -1, `only ${tasks} tasks`);
  console.log(`${id}: ${n} steps, ${tasks} tasks (${Object.entries(kinds).map(([k, v]) => `${v} ${k}`).join(', ')})`);
}
console.log(`${want.length} projects, ${problems} problems`);
process.exitCode = problems ? 1 : 0;
