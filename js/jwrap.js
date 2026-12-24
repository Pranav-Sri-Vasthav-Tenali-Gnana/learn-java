// Shared by the browser (jrun.js, test.js) and the Node verifier (tools/verify-java.mjs), so both run
// exactly the same program for a given snippet.
//
// A code block may be a full compilation unit (has a top-level class/interface/record/enum) or a bare
// snippet of statements. Snippets are wrapped in `public class Main { main(...) }` with common imports.
export const IMPORTS = 'import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*; import java.time.*; import java.time.format.*; import java.time.temporal.*; import java.util.regex.*; import java.text.*;\n';
const TOP = /^\s*(?:(?:public|final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|interface|enum|record|@interface)\s+[A-Za-z_]/m;
export const isSnippet = src => !TOP.test(src) && !/^\s*(?:void|static\s+void)\s+main\s*\(/m.test(src);

// Wrap a snippet: statements go in main; lines starting with `static` at column 0 become class members.
export function wrapSnippet(src) {
  const lines = src.split('\n'), members = [], body = [];
  let inMember = 0;
  lines.forEach((ln, k) => {
    if (inMember || /^static\s/.test(ln)) {
      members.push([ln, k + 1]);
      inMember += (ln.match(/{/g) || []).length - (ln.match(/}/g) || []).length;
      if (inMember < 0) inMember = 0;
    } else body.push([ln, k + 1]);
  });
  // lines[i] = original line number of wrapped line i + 1 (0 = generated), used to fix compiler messages
  const head = IMPORTS.split('\n').length - 1 + 1;
  const map = [...Array(head).fill(0), ...members.map(m => m[1]), 0, ...body.map(b => b[1]), 0, 0];
  const src2 = `${IMPORTS}public class Main {\n${members.map(m => m[0]).join('\n')}${members.length ? '\n' : ''}  public static void main(String[] args) throws Exception {\n${body.map(b => '    ' + b[0]).join('\n')}\n  }\n}\n`;
  return { src: src2, map };
}

// Turn a source into compilation files + the class to run.
//   src: Java source (snippet or full); extra: more files [{name, src}] (e.g. hidden tests)
// Returns { files: [{name, src}], main }
export function prepare(src, extra = []) {
  const snip = isSnippet(src), wrapped = snip ? wrapSnippet(src) : null, full = snip ? wrapped.src : src;
  const pkg = /^\s*package\s+([\w.]+)\s*;/m.exec(full)?.[1];
  const pub = /^\s*(?:(?:public)\s+)(?:(?:final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/m.exec(full)?.[1];
  const name = (pub || 'Main') + '.java';
  // Main class: the type that declares main(String[]); prefer the public one.
  let main = null;
  const decls = topLevelTypes(full);
  const mi = full.search(/static\s+void\s+main\s*\(\s*(?:final\s+)?String\s*(?:\[\]\s*\w+|\.\.\.\s*\w+|\w+\s*\[\])/);
  if (mi >= 0) for (const [n, i] of decls) if (i < mi) main = n;
  main = main || pub || 'Main';
  return { files: [{ name, src: full }, ...extra], main: pkg ? `${pkg}.${main}` : main, map: wrapped?.map, snippet: snip, name };
}

// Hidden tests for 'c' questions: statements that call the reader's code, using check(cond, what).
// pkg / imports: for projects whose classes live in a package or need library imports.
export function testsFile(tests, { pkg = '', imports = '' } = {}) {
  return { name: 'BcTests.java', src: `${pkg ? `package ${pkg};\n` : ''}${IMPORTS}${imports ? imports + '\n' : ''}public class BcTests {
  static int passed = 0;
  static void check(boolean ok, String what) { if (!ok) throw new AssertionError("Test failed: " + what); passed++; }
  static void checkEq(Object want, Object got, String what) { if (!java.util.Objects.equals(want, got)) throw new AssertionError("Test failed: " + what + "\\n  expected: " + want + "\\n  got:      " + got); passed++; }
  public static void main(String[] args) throws Exception {
${tests.split('\n').map(l => '    ' + l).join('\n')}
    System.out.println("ALL " + passed + " TESTS PASSED");
  }
}
` };
}
export const PASS = /ALL \d+ TESTS PASSED/;

// Output comparison used by the paste-your-output box and the verifier.
export const norm = s => String(s ?? '').replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

// Rewrite 'Main.java:12: error' line numbers in compiler output back to the snippet's own lines.
export const fixLines = (log, prep) => !prep.map ? log : log.replace(new RegExp(prep.name.replace('.', '\\.') + ':(\\d+):', 'g'), (m, n) => prep.map[n - 1] ? `line ${prep.map[n - 1]}:` : m);

// Top-level type declarations [name, index], found by tracking brace depth outside comments and literals.
function topLevelTypes(src) {
  const out = []; let depth = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 1; if (i <= 0) break; continue; }
    if (c === '"' && src.startsWith('"""', i)) { i = src.indexOf('"""', i + 3) + 2; if (i < 2) break; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1; i = j; continue; }
    if (c === '{') depth++; else if (c === '}') depth--;
    else if (depth === 0 && /[a-z]/.test(c) && !/[\w$]/.test(src[i - 1] || '')) {
      const m = /^(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/.exec(src.slice(i, i + 80));
      if (m) { out.push([m[1], i]); i += m[0].length - 1; }
    }
  }
  return out;
}
