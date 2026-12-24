// Validates lesson data. Prints only problems, then a summary.
//   node tools/check.mjs [lesson-or-module ids...]     (no ids = everything)
// Rules (STYLE.md): 13–15 steps; every step has tag/n/h and at least one paragraph; diagram node ids exist;
// box icons exist; quiz answers in range; every Java code block has a verified `out`; hub links point at real hub lessons.
import { MODULES, files } from '../js/course.js';
import { HUB } from '../js/hub.js';
import { ICONS } from '../js/scene.js';
const want = process.argv.slice(2);
const TAGS = new Set(['SETUP', 'THEORY', 'CONCEPT', 'PROBLEM', 'SOLUTION', 'TRADE-OFF', 'CASE', 'BRIDGE', 'RECAP', 'CODE', 'VERSION', 'INTERVIEW']);
let bad = 0, total = 0, done = 0; const missing = [];
const P = (...a) => { bad++; console.log(...a); };
for (const m of MODULES) {
  const sel = !want.length || want.includes(m.id) ? null : m.ls.map(l => l[0]).filter(id => want.includes(id));
  if (sel && !sel.length) continue;
  const mod = {};
  for (const f of files(m)) { try { Object.assign(mod, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') P(f, 'LOAD ERROR', e.message); } }
  for (const [id] of m.ls) {
    if (sel && !sel.includes(id)) continue;
    total++; const L = mod[id]; if (!L) { missing.push(id); continue; } done++;
    const ids = new Set(Object.keys(L.nodes || {}));
    for (const [k, d] of Object.entries(L.nodes || {})) if (d.i && !ICONS[d.i]) P(id, `box ${k}: no icon ${d.i}`);
    if (L.steps.length < 13 || L.steps.length > 15) P(id, `${L.steps.length} steps (need 13–15)`);
    L.steps.forEach((s, i) => {
      const at = `${id} step ${i + 1}`;
      for (const k of [...(s.show || []), ...(s.add || []), ...(s.hide || []), ...Object.keys(s.o || {})]) if (!ids.has(k)) P(at, 'unknown node', k);
      for (const f of s.f || []) for (const k of f.slice(0, 2)) if (!ids.has(k)) P(at, 'unknown flow node', k);
      if (!s.n || !s.h || !s.tag) P(at, 'missing n/h/tag');
      if (s.tag && !TAGS.has(s.tag)) P(at, 'unknown tag', s.tag);
      if (!(s.p || []).filter(Boolean).length) P(at, 'no paragraphs');
      for (const [c, l] of s.hub || []) if (!HUB[c]?.ls[l]) P(at, 'hub link not found:', `${c}:${l}`);
      for (const [k, v] of Object.entries(s.o || {})) for (const x of ['c', 'hl', 'bad', 'dim']) if (v && x in v && !Array.isArray(v[x])) P(at, `node ${k}: ${x} must be a list`);
      if (s.table && !(Array.isArray(s.table) && s.table.length > 1 && s.table.every(r => Array.isArray(r) && r.length === s.table[0].length))) P(at, 'table must be [[head…], [row…], …] with even rows');
      if (s.c && !['key', 'warn', 'tip'].includes(s.c[0])) P(at, 'bad callout kind', s.c[0]);
    });
    for (const q of L.quiz || []) if (!(q[2] >= 0 && q[2] < q[1].length)) P(id, 'bad quiz answer');
    if ((L.quiz || []).length < 3) P(id, 'quiz needs at least 3 questions');
    if (!(L.learn || []).length) P(id, 'missing learn list');
    const codes = [...(L.code ? [L.code] : []), ...(L.codes || [])];
    if (!codes.length) P(id, 'no code block');
    codes.forEach((c, k) => {
      if (!c.src) P(id, `code#${k + 1} has no src`);
      const java = /^(JAVA)?$/i.test(c.title || '');
      if (java && !c.norun && c.out === undefined) P(id, `code#${k + 1} has no verified out`);
      if (c.jdk && !(c.jdk >= 8 && c.jdk <= 27)) P(id, `code#${k + 1} bad jdk`, c.jdk);
    });
  }
}
console.log(`check: ${done}/${total} lessons written, ${bad} problems${missing.length && want.length ? `\n  missing (${missing.length}): ` + missing.join(', ') : ''}`);
process.exitCode = bad ? 1 : 0;
