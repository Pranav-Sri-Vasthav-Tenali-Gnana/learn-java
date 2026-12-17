// Java playground: editor + stdin box + output, backed by the in-browser JVM (jrun.js → runner.html, CheerpJ 5).
import { boot, run, stop, onStatus, RUNTIME } from './jrun.js';
import { colorEditor } from './editor.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'bytecode:pg';

export const EXAMPLES = [
  ['Hello, Java', `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from " + System.getProperty("java.version"));
    }
}`],
  ['Snippet (no class needed)', `// Bare statements are wrapped in a main method for you,
// with java.util.*, java.util.function.* and java.util.stream.* imported.
var words = List.of("bytecode", "jvm", "heap", "stack");
var byLength = words.stream().collect(Collectors.groupingBy(String::length));
System.out.println(byLength);`],
  ['Read from stdin', `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);   // reads the STDIN box
        int n = in.nextInt(), sum = 0;
        for (int i = 0; i < n; i++) sum += in.nextInt();
        System.out.println("sum = " + sum);
    }
}`, '4\n10 20 30 40\n'],
  ['Records & switch patterns', `sealed interface Shape permits Circle, Square {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}

public class Main {
    static double area(Shape s) {
        return switch (s) {
            case Circle c -> Math.PI * c.r() * c.r();
            case Square q -> q.side() * q.side();
        };
    }
    public static void main(String[] args) {
        for (Shape s : List.of(new Circle(1), new Square(2))) System.out.printf("%s -> %.2f%n", s, area(s));
    }
}
`.replace('sealed', 'import java.util.List;\n\nsealed')],
  ['Threads', `public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> System.out.println("hello from " + Thread.currentThread().getName()), "worker");
        t.start();
        t.join();
        System.out.println("main done");
    }
}`],
  ['An exception', `static int divide(int a, int b) { return a / b; }
System.out.println("about to divide");
System.out.println(divide(10, 0));`],
];

export function renderPlayground(view) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } })();
  const fromLesson = sessionStorage.getItem('bytecode:java'); sessionStorage.removeItem('bytecode:java');
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Playground</h1>
    <p class="note">A real JVM in your browser: <b>${esc(RUNTIME)}</b>, compiled with the real <code>javac</code>. Nothing is installed and your code never leaves your machine. The first run downloads the runtime (≈20 MB, cached afterwards) and warms up the compiler; after that each run takes a few seconds. Code that needs Java 22 or newer will not compile here: run it on your own JDK or an online compiler. New here? Read <a href="#/cheatsheets/guide-playground" style="color:var(--acc)">How to use the Playground</a>.</p>
    <div class="tool"><div class="card ctl">
      <label>EXAMPLES</label><div id="ex" style="display:flex;flex-wrap:wrap;gap:6px">${EXAMPLES.map(([t], i) => `<button class="btn" data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <label>STDIN <small class="note">(what <code>System.in</code> reads)</small></label>
      <textarea id="stdin" class="sqlbox" rows="5" spellcheck="false" placeholder="Input for Scanner / BufferedReader, one value per line"></textarea>
      <label>STATUS</label><div id="status" class="note">JVM not started</div></div>
    <div class="card out">
      <textarea id="code" class="sqlbox" rows="20" spellcheck="false" aria-label="Java code"></textarea>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn primary" id="run">Run ▶</button><button class="btn" id="stop">■ Stop</button><span class="note">Ctrl/⌘ + Enter · Tab indents</span><span class="note" id="stat" style="margin-left:auto"></span></div>
      <pre id="out" class="pyout">Output appears here.</pre></div></div></div>`;
  const $ = s => view.querySelector(s);
  const code = $('#code'), stdin = $('#stdin'), out = $('#out'), stat = $('#stat');
  onStatus(t => { const el = view.querySelector('#status'); if (el) el.textContent = t; });
  boot();
  colorEditor(code, { className: 'pg-ed' });
  code.value = fromLesson || saved?.code || EXAMPLES[0][1];
  stdin.value = fromLesson ? '' : saved?.stdin || '';
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ code: code.value, stdin: stdin.value })); } catch { /* full */ } };
  code.addEventListener('input', persist); stdin.addEventListener('input', persist);
  $('#ex').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [, src, inp] = EXAMPLES[+b.dataset.i]; code.value = src; stdin.value = inp || ''; persist(); };
  code.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); }
  });
  let busy = false;
  async function go() {
    if (busy) return; busy = true; persist();
    out.textContent = ''; stat.textContent = 'Compiling…';
    const t0 = performance.now();
    const r = await run(code.value, { stdin: stdin.value, onPhase: p => { stat.textContent = p === 'run' ? 'Running…' : 'Compiling…'; }, onOut: s => { out.textContent += s; } });
    busy = false;
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    if (r.phase === 'compile') { out.innerHTML = `<span class="pyerr">${esc(r.compileLog.trim())}</span>`; stat.textContent = `compile error · ${secs}s`; return; }
    if (r.phase === 'stopped') { out.innerHTML += '\n<span class="pyerr">■ Stopped. (A fresh JVM is starting.)</span>'; stat.textContent = 'stopped'; return; }
    if (!out.textContent) out.innerHTML = '<span class="note">(no output)</span>';
    stat.textContent = `${r.ok ? 'exit 0' : 'exit ' + r.code} · ${secs}s`;
  }
  $('#run').onclick = go;
  $('#stop').onclick = () => { busy = false; stop(); };
}
