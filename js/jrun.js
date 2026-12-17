// Parent-side API for the in-browser JVM (runner.html in a hidden iframe, CheerpJ 5, Java 21).
//   boot()                         start the JVM (once); resolves when javac is warm
//   run(src, {stdin, extra, main, onOut, onPhase}) → {ok, phase, code, ms, out, compileLog}
//   stop()                         kill the running program (reloads the JVM frame)
//   onStatus(fn)                   status text for the UI
// One run at a time; calls queue up.
import { prepare, fixLines } from './jwrap.js';

let frame = null, ready = null, status = () => {}, state = 'off', seq = 0;
const pending = new Map();
export const RUNTIME = 'Java 21 (CheerpJ 5, in your browser)';
export function onStatus(fn) { status = fn; fn(msg()); }
const msg = () => ({ off: 'JVM not started', boot: 'Starting the JVM (downloads ≈20 MB the first time, then cached)…', warm: 'Warming up the compiler…', ready: 'Ready: ' + RUNTIME, busy: 'Running…' }[state]);
const set = s => { state = s; status(msg()); };

addEventListener('message', e => {
  const d = e.data; if (!d || d.from !== 'bytecode-jvm') return;
  if (d.t === 'booted') set('warm');
  if (d.t === 'ready') { set('ready'); ready?.resolve(); }
  const p = pending.get(d.id); if (!p) return;
  if (d.t === 'phase') { p.phase = d.p; p.onPhase?.(d.p); }
  if (d.t === 'out') { p.out += d.s; p.onOut?.(d.s); }
  if (d.t === 'done') { pending.delete(d.id); set('ready'); p.resolve({ ok: d.ok, phase: d.phase, code: d.code, ms: d.ms, out: p.out, compileLog: fixLines(d.compileLog || '', p.prep) }); }
});

export function boot() {
  if (ready) return ready.promise;
  let resolve; const promise = new Promise(r => resolve = r);
  ready = { promise, resolve };
  frame = document.createElement('iframe');
  frame.src = new URL('../runner.html', import.meta.url).href;
  frame.title = 'JVM'; frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;bottom:0;border:0;opacity:0;pointer-events:none';
  document.body.append(frame);
  set('boot');
  return promise;
}

let chain = Promise.resolve();
export function run(src, { stdin = '', extra = [], main: mainOverride, onOut, onPhase } = {}) {
  const job = chain.then(async () => {
    await boot();
    const prep = prepare(src, extra), { files, main } = prep;
    const id = ++seq;
    set('busy');
    return new Promise(resolve => {
      pending.set(id, { prep, resolve, onOut, onPhase, out: '', phase: 'compile' });
      frame.contentWindow.postMessage({ t: 'run', id, files, main: mainOverride || main, stdin }, '*');
    });
  });
  chain = job.catch(() => {});
  return job;
}

// CheerpJ cannot interrupt a Java thread, so Stop throws the whole JVM away and boots a fresh one.
export function stop() {
  for (const [, p] of pending) p.resolve({ ok: false, phase: 'stopped', code: -1, out: p.out, compileLog: '' });
  pending.clear();
  frame?.remove(); frame = null; ready = null; chain = Promise.resolve();
  return boot();
}
export const isReady = () => state === 'ready';
