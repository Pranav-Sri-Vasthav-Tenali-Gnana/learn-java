// Compiles and runs the Java of the guided projects on a real JDK. Prints only failures, then one line.
//   node tools/verify-projects.mjs [id …] [--print] [--fill] [--step N] [--jobs N]
// For every project: all `files` compile together; every shown JAVA block compiles with its `given` files, and runs and
// matches when it has `out`; every code task's solution passes its hidden tests and its starter compiles but fails them.
//   --fill  replaces each  out: '@OUT'  in js/projects/<id>.js by the real output (check the text around it afterwards)
import { readFileSync, writeFileSync } from 'node:fs';
import { PROJECTS } from '../js/projects/index.js';
import { testsFile, PASS, norm } from '../js/jwrap.js';
import { exec, pool, diff, cleanup } from './jexec.mjs';

const args = process.argv.slice(2), PRINT = args.includes('--print'), FILL = args.includes('--fill');
const sa = args.indexOf('--step'), only = sa >= 0 ? +args[sa + 1] : 0;
const ja = args.indexOf('--jobs'), JOBS = ja >= 0 ? +args[ja + 1] : 4;
const ids = args.filter((a, i) => !a.startsWith('--') && !(sa >= 0 && i === sa + 1) && !(ja >= 0 && i === ja + 1));
let bad = 0, checked = 0; const fail = (...a) => { bad++; console.log(...a); };
const LIMIT = 45000, timedOut = r => r.code === null && `stopped after ${LIMIT / 1000} s`;   // a real server starts in 10–20 s here
const head = (s, n) => s.trim().split('\n').slice(0, n).join('\n');

for (const id of ids.length ? ids : PROJECTS.filter(p => p.ready).map(p => p.id)) {
  const P = (await import(`../js/projects/${id}.js`)).default, plain = [], heavy = [], fills = [];
  const add = (lib, f) => (lib ? heavy : plain).push(f);
  const files = names => (names || []).map(name => ({ name, src: P.files[name] }));
  const opt = c => ({ jdk: c.jdk || 21, preview: c.preview, vm: c.vm, lib: c.lib, limit: LIMIT, extra: files(c.given) });
  if (P.files && !only) add(P.lib, async () => {
    const [first, ...rest] = Object.entries(P.files).map(([name, src]) => ({ name, src }));
    const r = await exec(first.src, { extra: rest, lib: P.lib, compileOnly: true }); checked++;
    if (r.skip || r.compileErr) fail(`${id} project files do not compile:\n` + head(r.skip || r.compileErr, 12));
  });
  P.steps.forEach((s, i) => {
    if (only && i + 1 !== only) return;
    const c = s.code, where = `${id} step ${i + 1}`;
    if (c && /^(JAVA)?$/i.test(c.title || '') && !c.norun && !(c.file && c.out === undefined)) add(c.lib, async () => {
      const r = await exec(c.file ? P.files[c.file] : c.src, { ...opt(c), stdin: c.stdin, compileOnly: c.out === undefined }); checked++;
      if (r.skip) return fail(where, r.skip);
      if (r.compileErr) return fail(where, 'COMPILE ERROR\n' + head(r.compileErr, 8));
      if (c.out === undefined) return;
      if (timedOut(r)) return fail(where, timedOut(r));
      if (PRINT) console.log(`--- ${where} (exit ${r.code})\n${r.out}`);
      if (c.out === '@OUT' && FILL) { if (!r.ok) return fail(where, `exit ${r.code}\n` + head(r.out, 15)); fills.push([i, norm(r.out)]); return; }
      const d = diff(c.out, r.out); if (d) fail(where, 'OUTPUT MISMATCH', d);
    });
    const T = s.task; if (T?.k !== 'code') return;
    const k = T.code, pkg = k.pkg ?? P.pkg, t = testsFile(k.tests, { pkg, imports: k.imports });
    const run = src => exec(src, { ...opt(k), extra: [...files(k.given), t], main: (pkg ? pkg + '.' : '') + 'BcTests' });
    add(k.lib, async () => {
      const g = await run(k.solution); checked++;
      if (g.skip) return fail(where, g.skip);
      if (g.compileErr) return fail(where, 'solution COMPILE ERROR\n' + head(g.compileErr, 8));
      if (timedOut(g)) return fail(where, 'solution', timedOut(g));
      if (!PASS.test(g.out)) fail(where, 'solution FAILS:', head(g.out, 12));
      else if (PRINT) console.log(`--- ${where}: ${PASS.exec(g.out)[0]}`);
    });
    add(k.lib, async () => {
      const b = await run(k.starter); checked++;
      if (b.compileErr) return fail(where, 'starter COMPILE ERROR\n' + head(b.compileErr, 8));
      if (timedOut(b)) return fail(where, 'starter', timedOut(b));
      if (PASS.test(b.out)) fail(where, 'starter already passes the tests');
    });
  });
  await pool(plain, 6);
  await pool(heavy, JOBS);       // independent programs, but start-up heavy: too many at once run into LIMIT
  if (fills.length) {
    const f = new URL(`../js/projects/${id}.js`, import.meta.url), src = readFileSync(f, 'utf8');
    const open = P.steps.map((s, i) => s.code?.out === '@OUT' ? i : -1).filter(i => i >= 0), by = new Map(fills);
    let k = 0; const next = src.replace(/out: '@OUT'/g, m => { const i = open[k++]; return by.has(i) ? 'out: ' + JSON.stringify(by.get(i)) : m; });
    if (k !== open.length) fail(`${id}: ${k} placeholders in the file, ${open.length} in the steps; nothing written`); else writeFileSync(f, next);
    console.log(`${id}: filled ${fills.length} outputs`);
  }
}
cleanup();
console.log(`verify-projects: ${checked} programs, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
