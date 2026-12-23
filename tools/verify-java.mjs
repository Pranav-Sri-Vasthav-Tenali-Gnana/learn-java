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
import { prepare, testsFile, PASS, norm } from '../js/jwrap.js';
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readdirSync, existsSync, openSync, closeSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { DIR as LIBS, pick } from './libs.mjs';

const args = process.argv.slice(2), PRINT = args.includes('--print'), want = args.filter(a => !a.startsWith('--'));
const ADOPT = 'C:/Program Files/Eclipse Adoptium';
const jdks = {};
if (existsSync(ADOPT)) for (const d of readdirSync(ADOPT)) { const m = /^jdk-(\d+)/.exec(d); if (m) jdks[+m[1]] = join(ADOPT, d, 'bin'); }
const jdkFor = v => { const vs = Object.keys(jdks).map(Number).filter(x => x >= v).sort((a, b) => a - b); return vs.length ? { bin: jdks[vs[0]], feature: vs[0] } : null; };
const root = mkdtempSync(join(tmpdir(), 'bcverify-'));
// `lib: '…'` blocks and questions see every jar in tools/.libs (node tools/libs.mjs), are compiled with -parameters (as
// Spring Boot's build plugins do) and run with java.util.logging switched off, so only the program's own output is compared.
// Spring Boot's banner is switched off as well; MapStruct code is compiled with its annotation processor.
const haveLibs = existsSync(LIBS);
const quiet = join(root, 'logging.properties'); writeFileSync(quiet, '.level = OFF\n');
let n = 0;
const sh = (cmd, a, opt) => new Promise(res => execFile(cmd, a, { timeout: 60000, ...opt }, (e, so, se) => res({ code: e ? (e.code ?? 1) : 0, out: so + se })));

// Library programs are start-up heavy: C1 only and the serial collector start them faster. Mockito needs its agent on the
// command line, otherwise it attaches itself and the JVM prints warnings into the output.
const fast = (lib, jars) => ['-XX:TieredStopAtLevel=1', '-XX:+UseSerialGC', ...(/Mockito/.test(lib) ? [`-javaagent:${jars.find(f => /mockito-core/.test(f))}`, '-XX:-PrintWarnings'] : [])];

// Compile + run one program; returns { ok, out, compileErr } with stdout and stderr interleaved as a terminal shows them.
async function exec(src, { jdk = 21, extra = [], main, stdin = '', preview = false, vm = [], lib } = {}) {
  const jars = lib && haveLibs ? pick(lib) : [];
  if (lib && !jars.length) return { skip: 'needs library jars: node tools/libs.mjs' };
  const J = jdkFor(jdk); if (!J) return { skip: `needs JDK ${jdk}` };
  const dir = join(root, String(n++)); mkdirSync(dir);
  const prep = prepare(src, extra);
  for (const f of prep.files) writeFileSync(join(dir, f.name), f.src);
  const rel = preview ? ['--enable-preview', '--release', String(J.feature)] : ['--release', String(jdk)];
  const c = await sh(join(J.bin, 'javac'), ['-J-XX:TieredStopAtLevel=1', '-J-XX:+UseSerialGC', '-encoding', 'UTF-8', '-nowarn', '-Xlint:-options', ...(lib ? ['-parameters', /MapStruct|Lombok/.test(lib) ? '-proc:full' : '-proc:none', '-cp', jars.join(delimiter)] : []), ...rel, '-d', join(dir, 'out'), ...prep.files.map(f => join(dir, f.name))]);
  if (c.code) return { ok: false, compileErr: c.out };
  const of = join(dir, 'stdout.txt'), fd = openSync(of, 'w');
  const code = await new Promise(res => {
    const p = spawn(join(J.bin, 'java'), [...(preview ? ['--enable-preview'] : []), ...vm, ...(lib ? [...fast(lib, jars), `-Djava.util.logging.config.file=${quiet}`, '-Dspring.main.banner-mode=off', ...(/Logback/.test(lib) ? [] : ['-Dorg.springframework.boot.logging.LoggingSystem=none'])] : []), '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8', '-cp', [join(dir, 'out'), ...(lib ? jars : [])].join(delimiter), main || prep.main], { stdio: ['pipe', fd, fd] });
    const t = setTimeout(() => p.kill(), 20000);
    p.stdin.end(stdin); p.on('close', k => { clearTimeout(t); res(k); });
  });
  closeSync(fd);
  return { ok: code === 0, code, out: readFileSync(of, 'utf8').replace(/\r\n/g, '\n') };
}

// Run tasks with a small pool (javac start-up dominates).
async function pool(tasks, k = 6) { const out = []; let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < tasks.length) { const j = i++; out[j] = await tasks[j](); } })); return out; }

let bad = 0, checked = 0, skipped = 0; const fail = (...a) => { bad++; console.log(...a); };
const diff = (want, got) => { const a = norm(want).split('\n'), b = norm(got).split('\n'); for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return `line ${i + 1}: expected ${JSON.stringify(a[i] ?? '<end>')} got ${JSON.stringify(b[i] ?? '<end>')}`; return ''; };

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
rmSync(root, { recursive: true, force: true });
console.log(`verify-java: ${checked} programs run on JDK ${Object.keys(jdks).join('/') || '(none found)'}, ${skipped} skipped, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
