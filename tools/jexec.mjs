// Compiles and runs one Java program on the installed Temurin JDKs. Shared by verify-java.mjs (lessons, banks) and
// verify-projects.mjs (guided projects).
import { prepare, norm } from '../js/jwrap.js';
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readdirSync, existsSync, openSync, closeSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { DIR as LIBS, pick } from './libs.mjs';

const ADOPT = 'C:/Program Files/Eclipse Adoptium';
export const jdks = {};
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
export async function exec(src, { jdk = 21, extra = [], main, stdin = '', preview = false, vm = [], lib, compileOnly = false, limit = 20000 } = {}) {
  const jars = lib && haveLibs ? pick(lib) : [];
  if (lib && !jars.length) return { skip: 'needs library jars: node tools/libs.mjs' };
  const J = jdkFor(jdk); if (!J) return { skip: `needs JDK ${jdk}` };
  const dir = join(root, String(n++)); mkdirSync(dir);
  const prep = prepare(src, extra);
  for (const f of prep.files) writeFileSync(join(dir, f.name), f.src);
  const rel = preview ? ['--enable-preview', '--release', String(J.feature)] : ['--release', String(jdk)];
  const c = await sh(join(J.bin, 'javac'), ['-J-XX:TieredStopAtLevel=1', '-J-XX:+UseSerialGC', '-encoding', 'UTF-8', '-nowarn', '-Xlint:-options', ...(lib ? ['-parameters', /MapStruct|Lombok/.test(lib) ? '-proc:full' : '-proc:none', '-cp', jars.join(delimiter)] : []), ...rel, '-d', join(dir, 'out'), ...prep.files.map(f => join(dir, f.name))]);
  if (c.code) return { ok: false, compileErr: c.out };
  if (compileOnly) return { ok: true, code: 0, out: '' };
  const of = join(dir, 'stdout.txt'), fd = openSync(of, 'w');
  const code = await new Promise(res => {
    const p = spawn(join(J.bin, 'java'), [...(preview ? ['--enable-preview'] : []), ...vm, ...(lib ? [...fast(lib, jars), `-Djava.util.logging.config.file=${quiet}`, '-Dspring.main.banner-mode=off', ...(/Logback/.test(lib) ? [] : ['-Dorg.springframework.boot.logging.LoggingSystem=none'])] : []), '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8', '-cp', [join(dir, 'out'), ...(lib ? jars : [])].join(delimiter), main || prep.main], { stdio: ['pipe', fd, fd] });
    const t = setTimeout(() => p.kill(), limit);
    p.stdin.end(stdin); p.on('close', k => { clearTimeout(t); res(k); });
  });
  closeSync(fd);
  return { ok: code === 0, code, out: readFileSync(of, 'utf8').replace(/\r\n/g, '\n') };
}

// Run tasks with a small pool (javac start-up dominates).
export async function pool(tasks, k = 6) { const out = []; let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < tasks.length) { const j = i++; out[j] = await tasks[j](); } })); return out; }

// First differing line of two outputs, '' when equal.
export const diff = (want, got) => { const a = norm(want).split('\n'), b = norm(got).split('\n'); for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return `line ${i + 1}: expected ${JSON.stringify(a[i] ?? '<end>')} got ${JSON.stringify(b[i] ?? '<end>')}`; return ''; };
export const cleanup = () => rmSync(root, { recursive: true, force: true });
