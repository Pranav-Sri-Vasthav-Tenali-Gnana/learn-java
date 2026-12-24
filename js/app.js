import { MODULES, LESSONS, byId, files, READY, PLAYS } from './course.js';
import { Scene } from './scene.js';
import { Player, autoPlay } from './play.js';
import { renderPlayground } from './playground.js';
import { renderViz, hasTrace } from './viz.js';
import { hl as hlLang } from './javahl.js';
import { renderTest } from './test.js';
import { renderProjects, leaveProjects } from './projects.js';
import { HUB } from './hub.js';
import { norm } from './jwrap.js';
import { run as runJava, RUNTIME } from './jrun.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), side = $('#side');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Code spans are protected first so `*` inside them (cron, globs) is not read as italics.
export const md = s => { const cs = []; return esc(s).replace(/`(.+?)`/g, (_, c) => `\u0000${cs.push(c) - 1}\u0000`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${cs[i]}</code>`); };
const plain = s => String(s ?? '').replace(/\*\*|`|\*/g, '');

/* ---------- progress ---------- */
const KEY = 'bytecode:v1';
const store = JSON.parse(localStorage.getItem(KEY) || '{"done":{}}');
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
const isDone = id => !!store.done[id];

/* ---------- content loading ---------- */
const cache = {};
async function loadFile(f) {
  if (!(f in cache)) {
    try { cache[f] = (await import(`./lessons/${f}.js`)).default; } catch (e) { console.warn('content missing', f); cache[f] = {}; }
  }
  return cache[f];
}
async function loadModule(m) {
  const parts = await Promise.all(files(m).map(loadFile));
  return Object.assign({}, ...parts);
}
async function loadLesson(id) {
  const meta = byId[id]; if (!meta) return null;
  const [mod, plays] = await Promise.all([loadModule(meta.m), PLAYS.has(meta.m.id) ? import(`./plays/${meta.m.id}.js`).then(x => x.default, () => ({})) : {}]);
  return mod[id] ? { ...meta, ...mod[id], plays: plays[id] || {} } : { ...meta, stub: true };
}

/* ---------- theme ---------- */
const theme = localStorage.getItem('bytecode:theme') || 'dark';
document.documentElement.dataset.theme = theme;
$('#themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; localStorage.setItem('bytecode:theme', t);
};
$('#menuBtn').onclick = () => side.classList.toggle('open');

/* ---------- sidebar ---------- */
let openMods = new Set(JSON.parse(localStorage.getItem('bytecode:open') || '["m01"]'));
function renderSide(curId) {
  const cur = byId[curId];
  if (cur) openMods.add(cur.m.id);
  const total = LESSONS.length, done = LESSONS.filter(l => isDone(l.id)).length;
  side.innerHTML = `<div class="side-head">Course <small>${total} lessons</small></div>` +
    MODULES.map((m, i) => {
      const d = m.ls.filter(([id]) => isDone(id)).length;
      const head = m.g !== MODULES[i - 1]?.g ? `<div class="grp">${esc(m.g)}</div>` : '';
      return head + `<div class="mod ${openMods.has(m.id) ? 'open' : ''}" data-m="${m.id}">
        <button class="mod-btn"><span class="car">›</span><span class="dot" style="background:${m.c}"></span>${String(i + 1).padStart(2, '0')}. ${esc(m.t)}<span class="cnt">${d}/${m.ls.length}</span></button>
        <ul>${m.ls.map(([id, t]) => `<li><a href="#/${id}/1" class="${id === curId ? 'on' : ''}"><span class="ck ${isDone(id) ? 'done' : ''}"></span>${esc(t)}</a></li>`).join('')}</ul></div>`;
    }).join('') +
    `<div class="progress-card"><div class="row"><span>PROGRESS</span><span>${done} / ${total}</span></div><div class="bar"><i style="width:${done / total * 100}%"></i></div></div>`;
  side.querySelectorAll('.mod-btn').forEach(b => b.onclick = () => {
    const m = b.parentElement; m.classList.toggle('open');
    m.classList.contains('open') ? openMods.add(m.dataset.m) : openMods.delete(m.dataset.m);
    localStorage.setItem('bytecode:open', JSON.stringify([...openMods]));
  });
  side.querySelectorAll('a').forEach(a => a.addEventListener('click', () => side.classList.remove('open')));
  // Keep the current lesson visible in the sidebar (long modules push it far below the fold).
  const on = side.querySelector('a.on');
  if (on) {
    const s = side.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (r.top < s.top || r.bottom > s.bottom) side.scrollTop += r.top - s.top - s.height / 3;
  }
}

/* ---------- step state (inherits from previous steps) ---------- */
function stateAt(L, idx) {
  let st = { show: Object.keys(L.nodes || {}), n: {}, f: [], m: [] };
  for (let i = 0; i <= idx; i++) {
    const s = L.steps[i];
    if (s.show) st.show = s.show;
    if (s.add) st.show = [...new Set([...st.show, ...s.add])];
    if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    if (s.o) { st.n = { ...st.n }; for (const k in s.o) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] }; }
    if (s.f) st.f = s.f;
    if (s.m) st.m = s.m;
  }
  return st;
}

/* ---------- lesson view ---------- */
let scene = null, player = null, curL = null, curIdx = 0, paused = false;

function lessonShell(L) {
  const crumb = `${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1} of ${L.m.ls.length}`;
  return `<div class="lesson">
    <div class="lesson-main">
      <div class="lhead"><div><div class="crumb">${crumb}</div><h1>${esc(L.t)}</h1><p>${md(L.sub)}</p></div>
        <div class="badges">${L.v ? `<span class="badge ver" title="Java version that introduced this">${esc(L.v)}</span>` : ''}<span class="badge">⏱ ${L.min || 10} min</span><span class="badge lv">${esc(L.lv || L.m.lv)}</span><span class="badge st">${L.steps.length} steps</span></div></div>
      <div class="card stage" id="stage">
        <div class="stage-top"><div class="metrics" id="metrics"></div>
          <div class="stage-ctl">${L.code ? '<button class="btn" id="codeBtn">&lt;/&gt; Build it</button>' : ''}${watchable(L) >= 0 ? '<button class="btn" id="watchBtn" title="Replay a recorded run of this lesson’s program, line by line">▶ Watch the code run</button>' : ''}<button class="btn" id="replayBtn">↻ Replay</button><button class="btn" id="pauseBtn">❚❚ Pause</button></div></div>
        <div class="svgwrap"><svg id="svg"></svg></div>
        <div class="playbar"><button class="btn" id="pfPrev" title="Previous beat" aria-label="Previous beat">‹</button><button class="btn" id="pfNext" title="Next beat" aria-label="Next beat">›</button><div class="pcap" id="pcap"></div><button class="btn" id="pfSpeed" title="Animation speed"></button><div class="psegs" id="psegs"></div></div>
        <div class="legend"><span><i style="background:var(--acc)"></i>data flow</span><span><i style="background:var(--warn)"></i>busy</span><span><i style="background:var(--bad)"></i>failure</span><span><i style="background:var(--acc2)"></i>request</span></div>
        ${L.code ? codeView(L) : ''}
      </div>
      <div class="card timeline"><div class="tl-head"><span>IN THIS LESSON</span><span id="tlCount"></span></div><div class="tl" id="tl">
        ${L.steps.map((s, i) => `<button data-i="${i}"><span class="n">${i + 1}</span><span class="t">${esc(s.n)}</span></button>`).join('')}</div></div>
    </div>
    <div class="rcol">
      <div class="card step" id="stepPanel"></div>
      <div class="card learn"><h3>YOU'LL LEARN</h3><ul id="learnList">${(L.learn || []).map(x => `<li><i>✓</i><span>${md(x)}</span></li>`).join('')}</ul></div>
      ${L.quiz?.length ? `<div class="card quiz" id="quiz"><h3>CHECK YOURSELF</h3>${L.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p>${md(q[0])}</p>${q[1].map((o, oi) => `<button data-o="${oi}">${md(o)}</button>`).join('')}<div class="why" hidden>${md(q[3] || '')}</div></div>`).join('')}</div>` : ''}
    </div></div>`;
}

const watchable = L => codesOf(L).findIndex((c, k) => isJava(c) && hasTrace(L.id, k));
function hl(src, title = '') { return hlLang(src, title || 'JAVA'); }

/* ---------- code blocks: run here (Java ≤ 21) or paste your output (Java 22+) ---------- */
const codesOf = L => [...(L.code ? [L.code] : []), ...(L.codes || [])];
const isJava = c => /^(JAVA)?$/i.test(c.title || '');
const BROWSER_JDK = 21;
function codeView(L) {
  const cs = codesOf(L);
  const tabs = cs.length > 1 ? `<div class="ctabs">${cs.map((c, k) => `<button class="${k ? '' : 'on'}" data-k="${k}">${esc(c.name || c.title || 'JAVA')}</button>`).join('')}</div>` : '';
  return `<div class="codeview">${tabs}${cs.map((c, k) => codePane(c, k, L.id)).join('')}</div>`;
}
function codePane(c, k, id) {
  const java = isJava(c), jdk = c.jdk || BROWSER_JDK, here = java && jdk <= BROWSER_JDK && !c.norun && !c.local && !c.lib;
  const badge = !java ? '' : here ? `<span class="jdkb ok" title="Runs in this page on ${esc(RUNTIME)}">Java ${jdk === BROWSER_JDK ? '8–21' : jdk + '+'} · runs here</span>` : c.lib ? `<span class="jdkb far" title="Needs library jars on the class path">Needs ${esc(c.lib)}</span>` : c.local ? `<span class="jdkb far" title="${esc(c.local === true ? 'Behaves differently in the in-browser JVM' : c.local)}">Run on a desktop JDK</span>` : `<span class="jdkb far" title="The in-browser JVM is Java 21; this needs a newer JDK">Run on JDK ${jdk}+${c.preview ? ' (preview)' : ''}</span>`;
  const vz = java && hasTrace(id, k) ? `<button class="btn" data-act="viz" title="Step through a recorded run: frames, heap and arrows">👁 Visualize</button>` : '';
  const btns = !java ? '' : vz + (here
    ? `<button class="btn primary" data-act="here">▶ Run here</button><button class="btn" data-act="pg">Open in playground</button>`
    : `<button class="btn" data-act="copy">⧉ Copy code</button>`);
  const verified = c.out !== undefined ? `<div class="vout"><small>VERIFIED OUTPUT · real JDK, --release ${jdk}${c.stdin ? ' · with the stdin below' : ''}</small><pre>${esc(c.out) || '<i>(no output)</i>'}</pre>${c.stdin ? `<small>STDIN</small><pre>${esc(c.stdin)}</pre>` : ''}</div>` : '';
  const paste = java && !here ? `<div class="paste"><small>YOUR OUTPUT</small><p class="note">${c.lib ? `This program needs <b>${esc(c.lib)}</b> on the class path. Put it into a small Maven or Gradle project with that dependency (in IntelliJ: New Project → Maven) and run <code>main</code> on JDK ${jdk} or newer; log lines are not part of the verified output. Then` : `${c.local ? `This program does not behave like a desktop JVM inside the browser${c.local === true ? '' : ` (${esc(c.local)})`}, so run` : 'Run'} this on JDK ${jdk} or newer (${c.preview ? `<code>java --enable-preview --source ${jdk} Main.java</code>` : '<code>java Main.java</code>'}, or an online compiler such as <a href="https://www.jdoodle.com/online-java-compiler" target="_blank" rel="noopener">JDoodle</a>), then`} paste what it printed. It is compared line by line with the verified output and saved on this device.</p>
      <textarea class="sqlbox" rows="4" spellcheck="false" placeholder="Paste your program’s output here"></textarea><div class="paste-acts"><button class="btn primary" data-act="cmp">Compare</button><span class="note paste-res"></span></div></div>` : '';
  return `<div class="cpane" data-k="${k}" ${k ? 'hidden' : ''}><h4>BUILD IT · ${esc(c.title || 'JAVA')}${badge}<span class="cacts">${btns}</span></h4>${c.note ? `<p class="note">${md(c.note)}</p>` : ''}<pre>${hl(c.src, c.title)}</pre>${verified}<div class="runout" hidden><small>OUTPUT IN YOUR BROWSER · ${esc(RUNTIME)}</small><pre></pre><span class="note cmpres"></span></div>${paste}</div>`;
}
function firstDiff(want, got) {
  const a = norm(want).split('\n'), b = norm(got).split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return { line: i + 1, want: a[i] ?? '(nothing)', got: b[i] ?? '(nothing)' };
  return null;
}
function wireCode(L) {
  const cv = view.querySelector('.codeview'); if (!cv) return;
  const cs = codesOf(L);
  cv.onclick = async e => {
    const tab = e.target.closest('.ctabs button');
    if (tab) { cv.querySelectorAll('.ctabs button').forEach(b => b.classList.toggle('on', b === tab)); cv.querySelectorAll('.cpane').forEach(p => p.hidden = p.dataset.k !== tab.dataset.k); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const pane = b.closest('.cpane'), c = cs[+pane.dataset.k];
    if (b.dataset.act === 'pg') { sessionStorage.setItem('bytecode:java', c.src); location.hash = '#/playground'; return; }
    if (b.dataset.act === 'viz') { location.hash = `#/visualize/${L.id}.${pane.dataset.k}`; return; }
    if (b.dataset.act === 'copy') { navigator.clipboard?.writeText(c.src); b.textContent = '✓ Copied'; setTimeout(() => b.textContent = '⧉ Copy code', 1500); return; }
    if (b.dataset.act === 'here') {
      const box = pane.querySelector('.runout'), pre = box.querySelector('pre'), res = box.querySelector('.cmpres');
      box.hidden = false; pre.textContent = ''; res.textContent = 'Starting the JVM and compiling (the first run downloads ≈20 MB)…'; b.disabled = true;
      const r = await runJava(c.src, { stdin: c.stdin || '', onOut: x => { pre.textContent += x; }, onPhase: p => { res.textContent = p === 'run' ? 'Running…' : 'Compiling…'; } });
      b.disabled = false;
      if (r.phase === 'compile') { pre.innerHTML = `<span class="pyerr">${esc(r.compileLog.trim())}</span>`; res.textContent = 'Compile error.'; return; }
      const d = c.out === undefined ? null : firstDiff(c.out, r.out);
      res.innerHTML = c.out === undefined ? '' : !d ? '<span class="good">✓ Same as the verified output.</span>' : `<span class="warnc">Differs from the verified output at line ${d.line}. Expected <code>${esc(d.want)}</code>, got <code>${esc(d.got)}</code>. Hash codes, timings, thread order and stack-trace details legitimately vary between runs and JVMs.</span>`;
      return;
    }
    if (b.dataset.act === 'cmp') {
      const ta = pane.querySelector('.paste textarea'), res = pane.querySelector('.paste-res');
      if (!ta.value.trim()) { res.textContent = 'Paste your output first.'; return; }
      const d = firstDiff(c.out, ta.value);
      res.innerHTML = !d ? '<span class="good">✓ Matches the verified output.</span>' : `<span class="warnc">First difference at line ${d.line}: expected <code>${esc(d.want)}</code>, you have <code>${esc(d.got)}</code>.</span>`;
      try { const log = JSON.parse(localStorage.getItem('bytecode:pastes') || '[]'); log.push({ id: L.id, k: +pane.dataset.k, jdk: c.jdk, ok: !d, at: Date.now(), out: ta.value.slice(0, 4000) }); localStorage.setItem('bytecode:pastes', JSON.stringify(log.slice(-200))); } catch { /* storage full */ }
    }
  };
}

function renderStep() {
  const L = curL, i = curIdx, s = L.steps[i];
  const st = stateAt(L, i);
  const sc = scene, own = L.plays?.[s.n];
  player?.stop();
  const pl = player = new Player(sc, own ? own.nodes : L.nodes, own ? { n: {}, f: [], show: Object.keys(own.nodes) } : st, own ? own.frames : autoPlay(L, s, st), { cap: $('#pcap'), segs: $('#psegs') });
  showPaused();
  requestAnimationFrame(() => { if (sc === scene && pl === player) pl.start(paused); }); // not into the next lesson’s scene
  // metrics
  const mEl = $('#metrics'), old = mEl.dataset.vals ? JSON.parse(mEl.dataset.vals) : [];
  mEl.innerHTML = (L.met || []).map((lab, k) => {
    let v = st.m[k] ?? '–', cls = '';
    if (String(v)[0] === '!') { cls = 'bad'; v = v.slice(1); } else if (String(v)[0] === '+') { cls = 'good'; v = v.slice(1); }
    const fl = old.length && old[k] !== st.m[k] ? ' flash' : '';
    return `<div class="metric ${cls}${fl}"><small>${esc(lab)}</small><b>${esc(v)}</b></div>`;
  }).join('');
  mEl.dataset.vals = JSON.stringify(st.m);
  // timeline
  $('#tl').querySelectorAll('button').forEach((b, k) => b.className = k < i ? 'past' : k === i ? 'cur' : '');
  $('#tlCount').textContent = `Step ${i + 1} of ${L.steps.length}`;
  // learn checklist
  const items = $('#learnList').children, n = items.length;
  [...items].forEach((li, k) => li.classList.toggle('ok', i >= Math.ceil((k + 1) * (L.steps.length - 1) / n)));
  // panel
  const next = L.steps[i + 1], nextLesson = LESSONS[LESSONS.findIndex(x => x.id === L.id) + 1];
  const callIco = { key: '✦', warn: '!', tip: '✓' }, callName = { key: 'KEY IDEA', warn: 'WATCH OUT', tip: 'GOOD TO KNOW' };
  const ch = (s.d || []).map(x => { const t = x[0], cls = t === '+' ? 'p' : t === '-' ? 'm' : 'c'; return `<li class="${cls}"><i>${t === '-' ? '−' : t}</i><span>${md(x.slice(1).trim())}</span></li>`; }).join('');
  $('#stepPanel').innerHTML = `
    <div class="step-top"><span>STEP ${i + 1} / ${L.steps.length}</span><span>${s.v ? `<span class="tag ver">${esc(s.v)}</span> ` : ''}<span class="tag ${s.tag}">${s.tag}</span></span></div>
    <h2>${md(s.h)}</h2>
    ${(s.p || []).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('')}
    ${s.table ? `<div class="rwrap"><table class="rtable"><tr>${s.table[0].map(h => `<th>${md(h)}</th>`).join('')}</tr>${s.table.slice(1).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
    ${s.notes ? `<div class="foot">${s.notes.map(md).join('<br>')}</div>` : ''}
    ${s.c ? `<div class="callout ${s.c[0]}"><span class="ci">${callIco[s.c[0]]}</span><div><small>${callName[s.c[0]]}</small>${md(s.c[1])}</div></div>` : ''}
    ${ch ? `<div class="changed"><small>WHAT CHANGED</small><ul>${ch}</ul></div>` : ''}
    ${s.hub ? `<div class="hublinks"><small>GO DEEPER IN THE LEARNING HUB</small>${s.hub.map(([c, id]) => { const h = HUB[c]; return h ? `<a href="${h.url}#/${id}/1" target="_blank" rel="noopener">${esc(h.ls[id] || id)} <i>${esc(h.name)}</i> ↗</a>` : ''; }).join('')}</div>` : ''}
    <div class="step-nav"><button class="btn" id="backBtn" ${i === 0 ? 'disabled' : ''}>← Back</button>
      <button class="btn primary" id="nextBtn">${next ? `Next: ${esc(next.n)}` : nextLesson ? `Next lesson: ${esc(nextLesson.t)}` : 'Finish course'} <span>→</span></button></div>
    <div class="hint">← → step · R replay · Space pause</div>`;
  $('#backBtn').onclick = () => go(i - 1);
  $('#nextBtn').onclick = () => next ? go(i + 1) : (location.hash = nextLesson ? `#/${nextLesson.id}/1` : '#/');
  if (i === L.steps.length - 1 && !isDone(L.id)) { store.done[L.id] = Date.now(); save(); renderSide(L.id); }
}

function go(i) {
  if (!curL || i < 0 || i >= curL.steps.length) return;
  history.replaceState(null, '', `#/${curL.id}/${i + 1}`);
  curIdx = i; renderStep();
}

function renderStub(L) {
  view.innerHTML = `<div class="page"><div class="crumb">${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1}</div>
    <h1 style="font-size:30px;margin:6px 0">${esc(L.t)}</h1><p class="note">${esc(L.sub)}</p>
    <div class="card" style="padding:18px;margin-top:16px"><b>This lesson's interactive walkthrough is being written.</b><p class="note">Every lesson in the course gets the same step-by-step treatment. Meanwhile, continue with the other lessons in this module.</p>
    <p>${L.m.ls.map(([id, t]) => `<a class="btn" style="margin:3px" href="#/${id}/1">${esc(t)}</a>`).join('')}</p></div></div>`;
}

async function showLesson(id, step) {
  const L = await loadLesson(id);
  if (!L) return showHome();
  renderSide(id);
  if (L.stub || !L.steps) return renderStub(L);
  curL = L; curIdx = Math.min(Math.max(0, step - 1), L.steps.length - 1); paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  view.innerHTML = lessonShell(L);
  view.scrollTop = 0;
  scene = new Scene($('#svg'), { arrows: true });
  scene.render(L.nodes, stateAt(L, Math.max(0, curIdx - 1)), true);
  renderStep();
  $('#tl').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  $('#replayBtn').onclick = replay;
  $('#pauseBtn').onclick = togglePause;
  $('#pfPrev').onclick = () => beat(-1); $('#pfNext').onclick = () => beat(1);
  $('#psegs').onclick = e => { const k = [...$('#psegs').children].indexOf(e.target.closest('i')); if (k >= 0) { setPaused(true); player.seek(k); } };
  const sp = $('#pfSpeed'), showSpeed = () => sp.textContent = Player.speed + '×';
  showSpeed(); sp.onclick = () => { Player.speed = { 1: 1.5, 1.5: 2, 2: .5, .5: 1 }[Player.speed] || 1; localStorage.setItem('bytecode:speed', Player.speed); showSpeed(); };
  const wb = $('#watchBtn'); if (wb) wb.onclick = () => { sessionStorage.setItem('bytecode:vizplay', '1'); location.hash = `#/visualize/${L.id}.${watchable(L)}`; };
  wireCode(L);
  const cb = $('#codeBtn'); if (cb) cb.onclick = () => { $('#stage').classList.toggle('code'); cb.classList.toggle('on'); };
  const quiz = $('#quiz');
  if (quiz) quiz.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const q = b.closest('.q'), ans = L.quiz[+q.dataset.q][2];
    q.querySelectorAll('button').forEach((x, k) => { x.classList.remove('right', 'wrong'); if (k === ans) x.classList.add('right'); });
    if (+b.dataset.o !== ans) b.classList.add('wrong');
    q.querySelector('.why').hidden = false;
  };
}
function replay() { if (curL) { setPaused(false); player.seek(0); } }
function showPaused() { $('#pauseBtn').innerHTML = paused ? '▶ Play' : '❚❚ Pause'; }
function setPaused(p) {
  if (!scene) return; paused = p; player?.pause(p);
  p ? scene.svg.pauseAnimations() : scene.svg.unpauseAnimations();
  showPaused();
}
function togglePause() { setPaused(!paused); }
function beat(d) { setPaused(true); player.seek(player.k + d); } // step through the animation by hand

/* ---------- home ---------- */
function showHome() {
  curL = null; renderSide(null);
  const done = LESSONS.filter(l => isDone(l.id)).length;
  const nextL = LESSONS.find(l => !isDone(l.id)) || LESSONS[0];
  view.innerHTML = `<div class="page">
    <div class="hero"><div><div class="crumb">INTERACTIVE COURSE · ${MODULES.length} MODULES · ${LESSONS.length} LESSONS</div>
      <h1>Java in depth<br><em>down to the bytecode.</em></h1>
      <p>Java from the first program to the JVM’s internals, Java 8 through 27: the language and every modern feature, collections and streams, concurrency and the memory model, class loading, GC and the JIT, then Spring, Spring Boot, Spring Security and Spring AI, data access, microservices, production, design and interview mastery. Every lesson is an animated step-by-step story with real Java you can compile and run right here, in a JVM inside your browser.</p>
      <div class="cta"><a class="btn primary" href="#/${nextL.id}/1">${done ? 'Continue' : 'Start learning'}: ${esc(nextL.t)} →</a><a class="btn" href="#/projects">Guided projects</a><a class="btn" href="#/cheatsheets">Cheatsheets</a></div></div>
      <div class="stats"><div><b>${LESSONS.length}</b><small>lessons</small></div><div><b>${done}</b><small>completed</small></div><div><b>${MODULES.length}</b><small>modules</small></div></div></div>
    ${[...new Set(MODULES.map(m => m.g))].map(g => `<div class="section-title">${esc(g.toUpperCase())}</div>
    <div class="grid">${MODULES.map((m, i) => m.g !== g ? '' : `<div class="card mcard"><div class="hd"><span class="num">MODULE ${String(i + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div>
      <h3>${esc(m.t)}${READY.has(m.id) ? '' : ' <span class="soon">coming soon</span>'}</h3><p>${esc(m.d)}</p><ol>${m.ls.map(([id, t]) => `<li class="${isDone(id) ? 'done' : ''}"><a href="#/${id}/1">${esc(t)}</a></li>`).join('')}</ol></div>`).join('')}</div>`).join('')}</div>`;
}

/* ---------- cheatsheets (built from lesson content) ---------- */
const GUIDES = {
  'guide-playground': ['How to use the Playground', `
    <p>The Playground runs a <b>real JVM in your browser</b>: CheerpJ 5, a WebAssembly build of OpenJDK, with the <b>Java 21</b> class library. Your code is compiled by the real <code>javac</code> and run by that JVM. Nothing is installed and nothing leaves your machine. The first run downloads the runtime (about 20 MB, cached by the browser) and warms up the compiler; after that a run takes a few seconds, mostly compiling.</p>
    <h3>Writing code</h3>
    <ul><li><b>Full programs</b>: any class with <code>public static void main(String[] args)</code>. Several top-level types in one file are fine (only one may be <code>public</code>).</li>
      <li><b>Snippets</b>: bare statements are wrapped in <code>class Main { main(...) }</code> for you, with <code>java.util.*</code>, <code>java.util.function.*</code> and <code>java.util.stream.*</code> imported. Helper methods in a snippet start with <code>static</code> at the start of the line. A snippet cannot declare classes or records: write a full program for that.</li>
      <li><b>Input</b>: whatever you type in the <b>STDIN</b> box is what <code>Scanner</code> or <code>BufferedReader</code> read from <code>System.in</code>.</li></ul>
    <h3>Run and Stop</h3>
    <p><b>Run</b> (or <code>Ctrl/⌘ + Enter</code>) compiles and runs. Compile errors show with line numbers from your code. <b>Stop</b> kills a runaway program by throwing the whole JVM away and starting a fresh one.</p>
    <h3>Code that needs Java 22 or newer</h3>
    <p>Lesson code marked <span class="jdkb far">Run on JDK 25+</span> uses features newer than the in-browser Java 21 (for example compact source files, stream gatherers, scoped values or flexible constructor bodies). Run it on your own JDK (<code>java Main.java</code> compiles and runs a single file) or in an online compiler, paste the output into the <b>Your output</b> box, and the page compares it line by line with the verified output.</p>
    <h3>Differences from a desktop JVM</h3>
    <ul><li>Stack traces show <code>Unknown Source</code> instead of line numbers, and a few JDK exceptions have no message (for example <code>ArithmeticException</code> without “/ by zero”).</li>
      <li>Very deep recursion does not end in a catchable <code>StackOverflowError</code>: the browser JVM aborts the program instead. Lessons mark such code <span class="jdkb far">Run on a desktop JDK</span>.</li>
      <li>Threads work, but they share one browser thread, so timings and the interleaving of parallel output differ from a real multi-core machine. Hash codes, identity hash codes and timings always vary.</li>
      <li>No files outside the program’s own sandbox, no network sockets, no GUI windows.</li></ul>
    <p>Every lesson’s code also shows its <b>verified output</b>, produced on a real JDK when the lesson was written.</p>`],
};

async function showCheats(mid) {
  curL = null; renderSide(null);
  const g = GUIDES[mid];
  const m = g ? null : MODULES.find(x => x.id === mid) || MODULES[0];
  const content = g ? {} : await loadModule(m);
  const chips = `<div class="chips">${MODULES.map(x => `<a href="#/cheatsheets/${x.id}" class="${m && x.id === m.id ? 'on' : ''}">${esc(x.t)}</a>`).join('')}<span class="sep"></span>${Object.entries(GUIDES).map(([k, [t]]) => `<a href="#/cheatsheets/${k}" class="guide ${k === mid ? 'on' : ''}">${esc(t)}</a>`).join('')}</div>`;
  if (g) {
    view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, plus how-to guides for the interactive tools.</p>${chips}
      <div class="card cheat guide-card"><h2>${esc(g[0])}</h2>${g[1]}</div></div>`;
    return;
  }
  view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, built from the key ideas in each lesson, plus a guide to the Java playground. Use your browser's print option to save as PDF.</p>
    ${chips}
    <div class="card cheat"><h2>${esc(m.t)}</h2><div class="sub">${esc(m.d)}</div><div class="cheat-grid">
    ${m.ls.map(([id, t, sub]) => {
      const L = content[id];
      const pts = L ? (L.cheat || L.steps.filter(s => s.c).map(s => s.c[1])) : [];
      return `<div class="cheat-item"><h4><a href="#/${id}/1">${esc(t)}</a></h4><p>${esc(sub)}</p><ul>${pts.map(p => `<li>${md(p)}</li>`).join('')}</ul></div>`;
    }).join('')}</div></div></div>`;
}

/* ---------- search ---------- */
const pop = $('#searchPop'), input = $('#searchInput'), results = $('#searchResults');
let sel = 0;
function openSearch() { pop.hidden = false; input.value = ''; doSearch(); input.focus(); }
function closeSearch() { pop.hidden = true; }
function doSearch() {
  const q = input.value.trim().toLowerCase();
  const hits = LESSONS.filter(l => !q || (l.t + ' ' + l.sub + ' ' + l.m.t).toLowerCase().includes(q)).slice(0, 30);
  sel = 0;
  results.innerHTML = hits.map((l, i) => `<a href="#/${l.id}/1" class="${i ? '' : 'sel'}">${esc(l.t)}<small>${esc(l.m.t)} · ${esc(l.sub)}</small></a>`).join('') || '<div style="padding:14px" class="note">No matches</div>';
}
$('#searchBtn').onclick = openSearch;
pop.onclick = e => { if (e.target === pop || e.target.closest('a')) closeSearch(); };
input.oninput = doSearch;
input.onkeydown = e => {
  const as = results.querySelectorAll('a');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('sel', i === sel)); as[sel]?.scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && as[sel]) { location.hash = as[sel].getAttribute('href'); closeSearch(); }
  if (e.key === 'Escape') closeSearch();
};

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (!pop.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (!curL) return;
  if (e.key === 'ArrowRight') go(curIdx + 1);
  else if (e.key === 'ArrowLeft') go(curIdx - 1);
  else if (e.key.toLowerCase() === 'r') replay();
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
});

/* ---------- router ---------- */
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const tab = ['playground', 'visualize', 'cheatsheets', 'test', 'projects'].includes(parts[0]) ? parts[0] : 'learn';
  if (tab !== 'projects') leaveProjects();
  if (!(curL && curL.id === parts[0])) player?.stop();
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  side.classList.remove('open');
  if (!(curL && curL.id === parts[0])) view.scrollTop = 0; // new page: start at the top (lesson step changes keep their place)
  if (parts[0] === 'playground') { curL = null; renderSide(null); renderPlayground(view, parts[1]); }
  else if (parts[0] === 'visualize') { curL = null; renderSide(null); renderViz(view, parts[1]); }
  else if (parts[0] === 'cheatsheets') showCheats(parts[1]);
  else if (parts[0] === 'projects') { curL = null; renderProjects(view, parts, { md }); }
  else if (parts[0] === 'test') { curL = null; renderTest(view, parts[1], { md, renderSide }).then(() => { view.scrollTop = 0; }); }
  else if (parts[0] && byId[parts[0]]) {
    if (curL && curL.id === parts[0]) { const i = (+parts[1] || 1) - 1; if (i !== curIdx) { curIdx = Math.min(i, curL.steps.length - 1); renderStep(); } }
    else showLesson(parts[0], +parts[1] || 1);
  } else showHome();
}
window.addEventListener('hashchange', route);
route();
