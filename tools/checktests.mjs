// Validates the Test Yourself banks. Prints only problems, then a summary.
//   node tools/checktests.mjs [lesson-or-module ids...]     (no ids = every lesson that has a bank)
// Each written lesson needs 45 questions: 20 'm', 12 'o', 10 't', 3 'c' (STYLE.md).
// Program outputs and coding tasks are checked on a real JDK by tools/verify-java.mjs.
import { MODULES, files } from '../js/course.js';
const want = process.argv.slice(2);
const NEED = { m: 20, o: 12, t: 10, c: 3 };
let bad = 0, total = 0; const kinds = { m: 0, o: 0, t: 0, c: 0 };
const P = (...a) => { bad++; console.log(...a); };
for (const m of MODULES) {
  const sel = !want.length || want.includes(m.id) ? null : m.ls.map(l => l[0]).filter(id => want.includes(id));
  if (sel && !sel.length) continue;
  const all = {}, les = {};
  for (const f of files(m)) {
    try { Object.assign(all, (await import(`../js/tests/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') P(f, 'LOAD ERROR', e.message); }
    try { Object.assign(les, (await import(`../js/lessons/${f}.js`)).default); } catch { /* reported by check.mjs */ }
  }
  for (const [id] of m.ls) {
    if (sel && !sel.includes(id)) continue;
    const qs = all[id];
    if (!qs) { if (les[id] || sel) P(id, 'no question bank'); continue; }
    total += qs.length;
    const cnt = { m: 0, o: 0, t: 0, c: 0 }, seen = new Set();
    qs.forEach((q, i) => {
      const k = q[0], at = `${id} Q${i + 1}`;
      if (!(k in NEED)) return P(at, 'unknown kind', k);
      cnt[k]++; kinds[k]++;
      const key = k + String(q[1]); if (seen.has(key)) P(at, 'duplicate question'); seen.add(key);
      if (k === 'm' || k === 'o') {
        if (!Array.isArray(q[2]) || q[2].length < 3 || !(q[3] >= 0 && q[3] < q[2].length)) P(at, 'bad options/answer (need ≥3 options)');
        else if (new Set(q[2]).size !== q[2].length) P(at, 'duplicate options');
        if (!q[4] || q[4].length < 15) P(at, 'missing explanation');
        if (k === 'o' && /\$\{/.test(q[1])) P(at, 'template literal in code');
      }
      if (k === 't' && !(q[2] && q[2].length > 200)) P(at, 'model answer too short (need > 200 chars)');
      if (k === 'c' && !(q[1] && q[2] && q[3] && q[4] && q[5])) P(at, 'coding task incomplete');
    });
    for (const [k, n] of Object.entries(NEED)) if (cnt[k] !== n) P(id, `${cnt[k]} '${k}' questions (need ${n})`);
    // Answer-position bias: no single index may hold more than half of the m/o answers.
    const pos = [0, 0, 0, 0, 0, 0]; qs.filter(q => q[0] === 'm' || q[0] === 'o').forEach(q => pos[q[3]]++);
    if (Math.max(...pos) > 16) P(id, 'answers bunched on one position:', pos.join('/'));
  }
}
console.log(`checktests: ${total} questions (${kinds.m} MCQ, ${kinds.o} output, ${kinds.t} theory, ${kinds.c} coding), ${bad} problems`);
process.exitCode = bad ? 1 : 0;
