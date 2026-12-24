// Compiles and runs every piece of Java in the given lessons on a real JDK and checks it against what the
// course claims. Prints only failures, then one summary line.
//   node tools/verify-java.mjs <lesson-id|module-id ...>   (no ids = every written lesson)
//   --print   also print the actual output of each lesson code block (for authoring `out:`)
// Checks:
//   lesson code    L.code / L.codes[]: {src, jdk?, out, stdin?, preview?}  → javac --release jdk, run, output == out
//   'o' questions  [kind, code, options, answer, why]                      → output == options[answer]
//   'c' questions  [kind, title, goal, starter, tests, solution, {jdk}?]   → solution passes the tests, starter does not
// JDKs: JDK 25 (Temurin) by default; code with jdk 26/27 needs that JDK installed (see BUILD_PLAN.md), else it is
// reported as skipped.
import { MODULES, files } from '../js/course.js';
import { testsFile, PASS, norm } from '../js/jwrap.js';
import { exec, pool, diff, jdks, cleanup } from './jexec.mjs';

const args = process.argv.slice(2), PRINT = args.includes('--print'), want = args.filter(a => !a.startsWith('--'));
let bad = 0, checked = 0, skipped = 0; const fail = (...a) => { bad++; console.log(...a); };

const tasks = [];
for (const m of MODULES) {
  const sel = !want.length || want.includes(m.id) ? null : m.ls.map(l => l[0]).filter(id => want.includes(id));
  if (sel && !sel.length) continue;
  const L = {}, T = {};
  for (const f of files(m)) {
    try { Object.assign(L, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') fail(f, 'LOAD ERROR', e.message); }
    try { Object.assign(T, (await import(`../js/tests/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') fail(f, 'tests LOAD ERROR', e.message); }
  }
  for (const [id] of m.ls) {
    if (sel && !sel.includes(id)) continue;
    const les = L[id];
    const codes = les ? [...(les.code ? [les.code] : []), ...(les.codes || [])] : [];
    codes.forEach((c, k) => {
      if (/^(JAVA)?$/i.test(c.title || 'JAVA') === false && !c.jdk) return; // XML, YAML, shell…: not runnable
      if (c.norun) return;
      tasks.push(async () => {
        const r = await exec(c.src, { jdk: c.jdk || 21, stdin: c.stdin, preview: c.preview, vm: c.vm, lib: c.lib });
        const where = `${id} code${codes.length > 1 ? '#' + (k + 1) : ''}`;
        if (r.skip) { skipped++; return console.log(where, 'skipped:', r.skip); }
        checked++;
        if (r.compileErr) return fail(where, 'COMPILE ERROR\n' + r.compileErr.trim().split('\n').slice(0, 6).join('\n'));
        if (PRINT) console.log(`--- ${where} (exit ${r.code})\n${r.out}`);
        if (c.out === undefined) return fail(where, 'no `out` recorded (run with --print to see it)');
        const d = diff(c.out, r.out); if (d) fail(where, 'OUTPUT MISMATCH', d);
      });
    });
    (T[id] || []).forEach((q, i) => {
      const where = `${id} Q${i + 1}`;
      if (q[0] === 'o') tasks.push(async () => {
        const r = await exec(q[1], { jdk: q[5]?.jdk || 21, preview: q[5]?.preview, vm: q[5]?.vm, lib: q[5]?.lib });
        if (r.skip) { skipped++; return; }
        checked++;
        if (r.compileErr) return fail(where, 'COMPILE ERROR\n' + r.compileErr.trim().split('\n').slice(0, 4).join('\n'));
        const d = diff(q[2][q[3]], r.out); if (d) fail(where, 'WRONG ANSWER', d, `\n  actual: ${JSON.stringify(norm(r.out))}`);
        if (q[2].some((o, j) => j !== q[3] && norm(o) === norm(r.out))) fail(where, 'two options match the output');
      });
      if (q[0] === 'c') tasks.push(async () => {
        const t = testsFile(q[4]);
        const cj = q[6]?.jdk || 21;
        const good = await exec(q[5], { extra: [t], main: 'BcTests', jdk: cj, preview: q[6]?.preview, vm: q[6]?.vm, lib: q[6]?.lib });
        if (good.skip) { skipped++; return; }
        checked++;
        if (good.compileErr) return fail(where, 'solution COMPILE ERROR\n' + good.compileErr.trim().split('\n').slice(0, 4).join('\n'));
        if (!PASS.test(good.out)) return fail(where, 'solution FAILS its tests:', good.out.trim().split('\n').slice(0, 4).join(' | '));
        const st = await exec(q[3], { extra: [t], main: 'BcTests', jdk: cj, preview: q[6]?.preview, vm: q[6]?.vm, lib: q[6]?.lib });
        if (!st.compileErr && PASS.test(st.out)) fail(where, 'starter already passes the tests');
      });
    });
  }
}
await pool(tasks);
cleanup();
console.log(`verify-java: ${checked} programs run on JDK ${Object.keys(jdks).join('/') || '(none found)'}, ${skipped} skipped, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
