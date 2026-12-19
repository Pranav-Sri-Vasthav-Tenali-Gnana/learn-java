// Records visualizer traces offline with the JDI tracer (tools/trace/Tracer.java) and writes them to traces/:
//   traces/<lesson-id>.<k>.json   one per traceable code block (k = tab index)
//   traces/preset-<slug>.json     one per preset program in tools/trace/presets/<slug>.java (first line: // title: …)
// then regenerates js/traces.js (the manifest the app reads). Prints only problems, then one summary line.
//   node tools/trace.mjs                  every written lesson + every preset
//   node tools/trace.mjs <ids> [--presets]  only these lessons / modules (and the presets if asked)
// A block is traced when it is Java, runs on JDK ≤ 25, and is not norun / local / preview / noviz.
// The trace’s final output must equal the block’s verified `out` (else it is reported and not written).
import { MODULES, files } from '../js/course.js';
import { prepare, norm } from '../js/jwrap.js';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readdirSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'traces'), PRE = join(ROOT, 'tools/trace/presets');
const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--'));
const doPresets = !want.length || args.includes('--presets');
const ADOPT = 'C:/Program Files/Eclipse Adoptium';
const jdks = {};
if (existsSync(ADOPT)) for (const d of readdirSync(ADOPT)) { const m = /^jdk-(\d+)/.exec(d); if (m) jdks[+m[1]] = join(ADOPT, d, 'bin'); }
const top = jdks[25] ? 25 : Math.max(...Object.keys(jdks).map(Number));
if (!isFinite(top) || top < 25) { console.log('trace: needs JDK 25+ under', ADOPT); process.exit(1); }
const BIN = jdks[top];
const tmp = mkdtempSync(join(tmpdir(), 'bctrace-'));
const sh = (cmd, a) => new Promise(res => execFile(cmd, a, { timeout: 120000, maxBuffer: 1 << 26 }, (e, so, se) => res({ code: e ? (e.code ?? 1) : 0, out: so + se })));
mkdirSync(OUT, { recursive: true });

// Compile the tracer and the launcher once.
const tdir = join(tmp, 'tracer');
let r = await sh(join(BIN, 'javac'), ['-nowarn', '-d', tdir, join(ROOT, 'tools/trace/Tracer.java')]);
if (r.code) { console.log('Tracer COMPILE ERROR\n' + r.out); process.exit(1); }

let n = 0, bad = 0, made = 0;
const fail = (...a) => { bad++; console.log(...a); };

async function traceOne(src, { jdk = 21, stdin }) {
  const dir = join(tmp, String(n++)), cls = join(dir, 'out'); mkdirSync(dir);
  const prep = prepare(src);
  for (const f of prep.files) writeFileSync(join(dir, f.name), f.src);
  writeFileSync(join(dir, 'BcTrace.java'), readFileSync(join(ROOT, 'tools/trace/BcTrace.java')));
  const c = await sh(join(BIN, 'javac'), ['-g', '-encoding', 'UTF-8', '-nowarn', '-Xlint:-options', '--release', String(Math.max(jdk, 8)), '-d', cls, ...prep.files.map(f => join(dir, f.name)), join(dir, 'BcTrace.java')]);
  if (c.code) return { err: 'COMPILE ERROR\n' + c.out.trim().split('\n').slice(0, 6).join('\n') };
  const sargs = [];
  if (stdin) { writeFileSync(join(dir, 'stdin.txt'), stdin); sargs.push(join(dir, 'stdin.txt')); }
  const jf = join(dir, 'trace.json');
  const t = await sh(join(BIN, 'java'), ['-cp', tdir, 'Tracer', cls, prep.main, jf, '500', ...sargs]);
  if (!existsSync(jf)) return { err: 'TRACER FAILED\n' + t.out.trim().split('\n').slice(0, 8).join('\n') };
  const T = JSON.parse(readFileSync(jf, 'utf8'));
  // Map wrapped-snippet line numbers back to the code the reader sees; drop the generated `Main.` prefix.
  const fix = ln => !prep.map ? ln : (prep.map[ln - 1] || null);
  for (const s of T.steps) {
    s.line = fix(s.line);
    if (s.exc) s.exc = s.exc.replace(/caught at line (\d+)/, (m, k) => `caught at line ${fix(+k) || k}`);
    for (const f of s.frames) { if (f.line) f.line = fix(f.line); if (prep.snippet) f.name = f.name.replace(/^Main\./, ''); }
  }
  // A step whose line maps to generated wrapper code (snippet's closing braces) is noise unless it is a return.
  T.steps = T.steps.filter(s => s.line || s.ev !== 'line');
  const ex = T.steps.find(s => s.ev === 'exception');
  if (ex) T.error = ex.exc;
  T.src = src; T.jdk = jdk;
  return { T };
}

const save = (file, T) => { writeFileSync(join(OUT, file), JSON.stringify(T)); made++; };

for (const m of MODULES) {
  const sel = !want.length || want.includes(m.id) ? null : m.ls.map(l => l[0]).filter(id => want.includes(id));
  if (sel && !sel.length) continue;
  const L = {};
  for (const f of files(m)) try { Object.assign(L, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') fail(f, 'LOAD ERROR', e.message); }
  for (const [id] of m.ls) {
    if (sel && !sel.includes(id)) continue;
    const les = L[id]; if (!les) continue;
    const codes = [...(les.code ? [les.code] : []), ...(les.codes || [])];
    for (const [k, c] of codes.entries()) {
      const file = `${id}.${k}.json`;
      if (!/^(JAVA)?$/i.test(c.title || 'JAVA') || c.norun || c.local || c.lib || c.preview || c.noviz || (c.jdk || 21) > 25) { rmSync(join(OUT, file), { force: true }); continue; }
      const res = await traceOne(c.src, { jdk: c.jdk || 21, stdin: c.stdin });
      const where = `${id} code${codes.length > 1 ? '#' + (k + 1) : ''}`;
      if (res.err) { fail(where, res.err); continue; }
      if (c.out !== undefined && norm(c.out) !== norm(res.T.out)) { fail(where, 'TRACE OUTPUT DIFFERS from `out`:', JSON.stringify(norm(res.T.out).slice(0, 200))); continue; }
      if (!res.T.steps.length) { fail(where, 'no steps recorded'); continue; }
      if (res.T.truncated) console.log(where, `note: stopped at ${res.T.steps.length} steps`);
      save(file, res.T);
    }
  }
}

if (doPresets && existsSync(PRE)) for (const f of readdirSync(PRE).filter(f => f.endsWith('.java')).sort()) {
  const raw = readFileSync(join(PRE, f), 'utf8').replace(/\r\n/g, '\n');
  const m = /^\/\/ title: (.+)\n(?:\/\/ (.+)\n)?/.exec(raw);
  if (!m) { fail(f, 'first line must be // title: …'); continue; }
  const src = raw.slice(m[0].length).replace(/\n+$/, '');
  const res = await traceOne(src, { jdk: 21 });
  if (res.err) { fail('preset', f, res.err); continue; }
  res.T.title = m[1]; res.T.about = m[2] || '';
  if (res.T.truncated) console.log('preset', f, `note: stopped at ${res.T.steps.length} steps`);
  save(`preset-${f.replace(/\.java$/, '')}.json`, res.T);
}

// Manifest: which lesson blocks have traces, and the preset list (in file order).
const all = readdirSync(OUT).filter(f => f.endsWith('.json')).sort();
const lessons = {}, presets = [];
for (const f of all) {
  if (f.startsWith('preset-')) { const T = JSON.parse(readFileSync(join(OUT, f), 'utf8')); presets.push([f.slice(7, -5), T.title, T.about || '']); continue; }
  const m = /^(.+)\.(\d+)\.json$/.exec(f); if (m) (lessons[m[1]] ||= []).push(+m[2]);
}
writeFileSync(join(ROOT, 'js/traces.js'), `// Generated by tools/trace.mjs: which code blocks have a recorded trace (traces/<id>.<k>.json) and the preset list.\nexport const TRACES = ${JSON.stringify(lessons)};\nexport const PRESETS = ${JSON.stringify(presets, null, 0).replace(/\],\[/g, '],\n  [')};\n`);
rmSync(tmp, { recursive: true, force: true });
console.log(`trace: ${made} traces written on JDK ${top}, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
