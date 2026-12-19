// "Test yourself": per-lesson question banks (js/tests/mXX.js) with four kinds of questions.
//   ['m', question, options, answerIndex, explanation]        multiple choice
//   ['o', code, options, answerIndex, explanation]            predict the output (real Java, verified on a JDK)
//   ['t', question, modelAnswer]                              theory: reveal + self-grade
//   ['c', title, goal, starterCode, hiddenTests, solution]    coding task, graded in the browser JVM
//      hiddenTests: Java statements using check(cond, what) / checkEq(want, got, what) (see jwrap.js testsFile)
import { MODULES, byId, files } from './course.js';
import { javahl as pyhl } from './javahl.js';
import { colorEditor } from './editor.js';
import { run } from './jrun.js';
import { testsFile, PASS } from './jwrap.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'bytecode:test';
const load = () => JSON.parse(localStorage.getItem(KEY) || '{}');
const save = s => localStorage.setItem(KEY, JSON.stringify(s));
const KIND = { m: 'Multiple choice', o: 'Predict the output', t: 'Theory', c: 'Coding' };
const cache = {};

async function bank(m) {
  const all = {};
  for (const f of files(m)) {
    if (!(f in cache)) { try { cache[f] = (await import(`./tests/${f}.js`)).default; } catch { cache[f] = {}; } }
    Object.assign(all, cache[f]);
  }
  return all;
}

function scoreOf(id, qs, st = load()) {
  const s = st[id] || {}, answered = Object.keys(s).length, right = Object.values(s).filter(v => v === 1).length;
  return { total: qs.length, answered, right };
}

export async function renderTest(view, id, { md, renderSide }) {
  renderSide(null);
  if (!id || !byId[id]) return overview(view);
  const L = byId[id], qs = (await bank(L.m))[id] || [];
  const st = load(); st[id] ||= {};
  let filter = sessionStorage.getItem('bytecode:tfilter') || 'all';
  const counts = { m: 0, o: 0, t: 0, c: 0 }; qs.forEach(q => counts[q[0]]++);
  const idx = L.m.ls.findIndex(([x]) => x === id), prev = L.m.ls[idx - 1], next = L.m.ls[idx + 1];

  const card = (q, i) => {
    const k = q[0], done = st[id][i], badge = `<span class="tq-kind k-${k}">${KIND[k]}</span>`;
    const state = done === 1 ? 'ok' : done === 0 ? 'miss' : '';
    if (k === 'm' || k === 'o') {
      const body = k === 'm' ? `<p class="tq-q">${md(q[1])}</p>` : `<p class="tq-q">What does this print?</p><pre class="tq-code">${pyhl(q[1])}</pre>`;
      return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div>${body}
        <div class="tq-opts">${q[2].map((o, j) => `<button data-o="${j}" class="${done !== undefined ? (j === q[3] ? 'right' : '') : ''}">${k === 'o' ? `<code>${esc(o)}</code>` : md(o)}</button>`).join('')}</div>
        <div class="tq-why" ${done === undefined ? 'hidden' : ''}>${md(q[4] || '')}</div></div>`;
    }
    if (k === 't') return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div><p class="tq-q">${md(q[1])}</p>
        <button class="btn" data-act="reveal">${done === undefined ? 'Think it through, then show the model answer' : 'Model answer'}</button>
        <div class="tq-ans" ${done === undefined ? 'hidden' : ''}>${q[2].split('\n').map(p => `<p>${md(p)}</p>`).join('')}
          <div class="tq-self">How did you do? <button class="btn" data-g="1">✓ I had it</button><button class="btn" data-g="0">✗ Missed parts</button></div></div></div>`;
    return `<div class="card tq tq-c ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}<span class="tq-title">${esc(q[1])}</span>${q[6]?.jdk > 21 ? `<span class="jdkb far" title="The in-browser JVM is Java 21">Run on JDK ${q[6].jdk}+</span>` : q[6]?.local ? `<span class="jdkb far" title="Does not run in the in-browser JVM">Run on your JDK</span>` : ''}</div><p class="tq-q">${md(q[2])}</p>${q[6]?.jdk > 21 ? `<p class="note">This task needs JDK ${q[6].jdk} or later, newer than the in-browser Java 21. Write it here, then run it locally: the hidden tests appear under the solution, as statements to paste into a <code>main</code> method.</p>` : q[6]?.local ? `<p class="note">This task does not work in the in-browser JVM (${esc(q[6].local)}). Write it here, then run it on your own JDK 21 or later: the hidden tests appear under the solution, as statements to paste into a <code>main</code> method.</p>` : ''}
        <textarea class="tq-ed" spellcheck="false">${esc(q[3])}</textarea>
        <div class="tq-acts"><button class="btn primary" data-act="run">▶ Run tests</button><button class="btn" data-act="reset">Reset code</button><button class="btn" data-act="sol">Show solution</button><span class="note tq-stat"></span></div>
        <pre class="pyout tq-out" hidden></pre><pre class="tq-code tq-sol" hidden>${pyhl(q[6]?.jdk > 21 || q[6]?.local ? q[5] + '\n\n// Hidden tests: statements for a main method (check(cond, msg) / checkEq(want, got, msg) are assertions)\n' + q[4] : q[5])}</pre></div>`;
  };

  const draw = () => {
    const sc = scoreOf(id, qs, st);
    view.innerHTML = `<div class="page wide test-page">
      <div class="crumb"><a href="#/test">Test yourself</a> / ${esc(L.m.t)}</div>
      <div class="tq-head"><div><h1 style="font-size:28px;margin:4px 0">${esc(L.t)}</h1><p class="note">${qs.length} questions: ${counts.m} multiple choice, ${counts.o} predict-the-output, ${counts.t} theory, ${counts.c} coding. <a href="#/${id}/1" style="color:var(--acc)">Open the lesson</a></p></div>
        <div class="tq-score"><b>${sc.right}</b><small>correct of ${sc.answered} answered · ${qs.length} total</small><div class="bar"><i style="width:${qs.length ? sc.answered / qs.length * 100 : 0}%"></i></div></div></div>
      <div class="chips tq-filter">${[['all', 'All'], ['m', 'Multiple choice'], ['o', 'Predict output'], ['t', 'Theory'], ['c', 'Coding'], ['miss', 'To review']].map(([f, t]) => `<a data-f="${f}" class="${f === filter ? 'on' : ''}">${t}</a>`).join('')}<span class="sep"></span><a data-f="reset">Reset answers</a></div>
      <div class="tq-list">${qs.map((q, i) => (filter === 'all' || q[0] === filter || (filter === 'miss' && st[id][i] === 0)) ? card(q, i) : '').join('') || '<p class="note">Nothing here yet.</p>'}</div>
      <div class="step-nav" style="margin-top:18px">${prev ? `<a class="btn" href="#/test/${prev[0]}">← ${esc(prev[1])}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/test/${next[0]}">${esc(next[1])} →</a>` : `<a class="btn" href="#/test">All topics</a>`}</div></div>`;
    view.querySelectorAll('.tq-ed').forEach(ta => colorEditor(ta, { className: 'tq-editor' }));
  };
  const mark = (i, v) => { st[id][i] = v; save(st); };

  view.onclick = async e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      if (f.dataset.f === 'reset') { if (confirm('Clear your answers for this lesson?')) { st[id] = {}; save(st); draw(); } return; }
      filter = f.dataset.f; sessionStorage.setItem('bytecode:tfilter', filter); draw(); return;
    }
    const c = e.target.closest('.tq'); if (!c) return;
    const i = +c.dataset.i, q = qs[i];
    const opt = e.target.closest('[data-o]');
    if (opt && (q[0] === 'm' || q[0] === 'o')) {
      const j = +opt.dataset.o, ok = j === q[3];
      if (st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.querySelectorAll('[data-o]').forEach((b, k) => { b.classList.toggle('right', k === q[3]); b.classList.toggle('wrong', k === j && !ok); });
      c.querySelector('.tq-why').hidden = false;
      c.classList.toggle('ok', st[id][i] === 1); c.classList.toggle('miss', st[id][i] === 0);
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act, g = e.target.closest('[data-g]');
    if (act === 'reveal') { c.querySelector('.tq-ans').hidden = false; return; }
    if (g) { mark(i, +g.dataset.g); c.classList.toggle('ok', +g.dataset.g === 1); c.classList.toggle('miss', +g.dataset.g === 0); return; }
    if (act === 'sol') { const s = c.querySelector('.tq-sol'); s.hidden = !s.hidden; return; }
    if (act === 'reset') { c.querySelector('.tq-ed').value = q[3]; return; }
    if (act === 'run') {
      const out = c.querySelector('.tq-out'), stat = c.querySelector('.tq-stat');
      out.hidden = false; out.textContent = '';
      if (q[6]?.jdk > 21) { stat.textContent = `needs JDK ${q[6].jdk}+`; out.textContent = `The in-browser JVM is Java 21, and this task uses Java ${q[6].jdk} APIs. Run it on your own JDK ${q[6].jdk}+ (see Show solution for the tests).`; return; }
      if (q[6]?.local) { stat.textContent = 'run it on your own JDK'; out.textContent = `The in-browser JVM cannot run this task (${q[6].local}). Run it on your own JDK 21 or later (see Show solution for the tests).`; return; }
      stat.textContent = 'Compiling and running (the first run starts the JVM, ≈20 MB)…';
      const r = await run(c.querySelector('.tq-ed').value, { extra: [testsFile(q[4])], main: 'BcTests' });
      const ok = r.ok && PASS.test(r.out);
      out.innerHTML = r.phase === 'compile' ? `<span class="pyerr">${esc(r.compileLog.trim())}</span>` : ok ? `${esc(r.out.replace(PASS, '').trim())}${r.out.replace(PASS, '').trim() ? '\n' : ''}<span style="color:var(--good)">✓ ${esc(PASS.exec(r.out)[0].toLowerCase().replace('all', 'All'))}.</span>` : `<span class="pyerr">✗ ${esc(failMsg(r.out))}</span>`;
      stat.textContent = ok ? 'passed' : 'not yet';
      if (ok || st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.classList.toggle('ok', ok); c.classList.toggle('miss', !ok);
    }
  };
  draw();
}

async function overview(view) {
  const st = load();
  const banks = await Promise.all(MODULES.map(bank));
  let total = 0, answered = 0, right = 0;
  const rows = MODULES.map((m, mi) => {
    const lis = m.ls.map(([id, t]) => {
      const qs = banks[mi][id] || [], sc = scoreOf(id, qs, st);
      total += sc.total; answered += sc.answered; right += sc.right;
      const pct = sc.answered ? Math.round(sc.right / sc.answered * 100) : null;
      return `<a class="tq-row" href="#/test/${id}"><span>${esc(t)}</span><small>${sc.total} questions</small><small>${sc.answered ? `${sc.answered} done · ${pct}%` : 'not started'}</small><span class="bar"><i style="width:${sc.total ? sc.answered / sc.total * 100 : 0}%"></i></span></a>`;
    }).join('');
    return `<div class="card tq-mod"><div class="hd"><span class="num">MODULE ${String(mi + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div><h3>${esc(m.t)}</h3>${lis}</div>`;
  }).join('');
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Test yourself</h1>
    <p class="note">${total} questions across every lesson: multiple choice, predict-the-output (every snippet is real Java, run on a real JDK to verify the answer), open theory questions with model answers, and deep coding tasks graded by hidden tests right here in the browser. Your answers are saved on this device.</p>
    <div class="tq-sum"><div><b>${total}</b><small>questions</small></div><div><b>${answered}</b><small>answered</small></div><div><b>${answered ? Math.round(right / answered * 100) : 0}%</b><small>accuracy</small></div></div>
    <div class="tq-grid">${rows}</div></div>`;
}

// A failed hidden test prints "Exception in thread "main" java.lang.AssertionError: Test failed: …" plus frames:
// show the reader's own output and the failed check, not the plumbing.
function failMsg(out) {
  const lines = out.replace(/\r/g, '').split('\n').filter(l => !/^\s+at /.test(l) && !/^\s*\.\.\. \d+ more/.test(l));
  return lines.map(l => l.replace(/^Exception in thread "main" java\.lang\.AssertionError: /, '')).join('\n').trim() || 'The program failed without output.';
}
