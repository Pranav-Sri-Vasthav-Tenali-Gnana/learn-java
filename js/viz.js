// Visualizer: replays a trace recorded offline on a real JDK by tools/trace.mjs (JDI tracer), one step per executed
// line: stack frames with their locals on the left, heap objects on the right, arrows for references.
// The browser never debugs anything itself; to change the code, open it in the Playground.
import { javahl } from './javahl.js';
import { TRACES, PRESETS } from './traces.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const hasTrace = (id, k) => (TRACES[id] || []).includes(k);

// Split highlighted HTML into lines, closing and reopening spans that cross a line break (block comments, text blocks).
function lines(html) {
  const out = []; let cur = '', open = [];
  for (const tok of html.split(/(<[^>]+>|\n)/)) {
    if (!tok) continue;
    if (tok === '\n') { out.push(cur + '</span>'.repeat(open.length)); cur = open.join(''); }
    else if (tok.startsWith('</')) { open.pop(); cur += tok; }
    else if (tok.startsWith('<')) { open.push(tok); cur += tok; }
    else cur += tok;
  }
  out.push(cur + '</span>'.repeat(open.length));
  return out;
}

export function renderViz(view, name) {
  name = name || sessionStorage.getItem('bytecode:viz') || `preset-${PRESETS[0][0]}`;
  const lessonId = /^(.+)\.(\d+)$/.exec(name)?.[1];
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Visualizer</h1>
    <p class="note">Step through Java one line at a time and watch the <b>stack frames</b> (each method call’s locals) and the <b>heap objects</b> they point to. An arrow is a reference: two arrows into one box means two variables share one object. Primitives sit inside the frame or field itself.</p>
    <p class="note">Each trace was recorded on a real JDK 25 by a debugger (JDI) and is replayed here, so what you see is what the JVM did. JDK classes are stepped over (their insides are not shown). To change the code, open it in the Playground. Keys: <b>←</b> <b>→</b> step, <b>Esc</b> leaves full screen.</p>
    <div class="vz" id="vz"><div class="card ctl">
      <div class="vzbar"><label>CODE</label><span style="display:flex;gap:6px"><button class="btn" id="vpg" title="Edit and run this code">Open in playground</button><button class="btn" id="vmax" title="Full-screen: code left, diagram right (Esc to exit)">⛶ Maximize</button></span></div>
      <div class="vpre"><label>EXAMPLES</label><div id="pre" style="display:flex;flex-wrap:wrap;gap:6px">${PRESETS.map(([slug, t, about]) => `<button class="btn${name === 'preset-' + slug ? ' on' : ''}" data-n="preset-${slug}" title="${esc(about)}">${esc(t)}</button>`).join('')}</div></div>
      <div id="vabout" class="note"></div>
      <div class="jsrc" id="vsrc"></div>
      <div class="vctl"><button class="btn primary" id="vplay" title="Play the run (P)">▶ Play</button><button class="btn" id="first" title="First step">⏮</button><button class="btn" id="prev">← Back</button><input type="range" id="slider" min="0" value="0" aria-label="step"><button class="btn primary" id="next">Next →</button><button class="btn" id="last" title="Last step">⏭</button></div>
      <div class="note"><label>SPEED <select id="vspeed"><option value="1400">slow</option><option value="750">normal</option><option value="300">fast</option></select></label></div><div class="note" id="stepinfo"></div>
      <label>PRINTED OUTPUT</label><pre class="pyout" id="vout" style="min-height:40px"></pre></div><div class="vsplit" id="vsplit" title="Drag to resize"></div>
    <div class="card vstage" id="stage"><div class="vcols"><div><h4 class="note">STACK · newest frame last</h4><div id="frames"></div></div><div><h4 class="note">HEAP</h4><div id="heap"></div></div></div><svg id="arrows"></svg></div></div></div>`;
  const $ = s => view.querySelector(s);
  let T = null, i = 0, L = [];

  const val = v => v.ref ? `<span class="vref" data-ref="${esc(v.ref)}" title="${esc(v.ref)}">●</span>` : `<span class="vval">${esc(v.v)}</span>`;
  const objBox = (key, o) => {
    let body = '', meta = '';
    if (o.len !== undefined && o.cap !== undefined) meta = `size ${o.len} · capacity ${o.cap}`;
    else if (o.cap !== undefined) meta = `capacity ${o.cap}`;
    else if (o.len !== undefined && /\[\]$/.test(o.t)) meta = `length ${o.len}`;
    if (o.k === 'str') body = `<div class="vfn vstr">${esc(o.v)}</div>`;
    else if (o.k === 'seq') body = `<div class="vseq">${o.items.map((x, j) => `<div><small>${o.set ? '&nbsp;' : j}</small>${val(x)}</div>`).join('')}${o.more ? `<div><small>…</small>+${o.more}</div>` : ''}${o.items.length ? '' : '<div><small>&nbsp;</small>empty</div>'}</div>`;
    else if (o.k === 'map') body = `<table class="vmap">${o.items.map(([a, b]) => `<tr><td>${val(a)}</td><td>${val(b)}</td></tr>`).join('') || '<tr><td>empty</td></tr>'}${o.more ? `<tr><td>…</td><td>+${o.more}</td></tr>` : ''}</table>`;
    else if (o.k === 'obj') body = `<table class="vmap">${o.items.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${val(b)}</td></tr>`).join('') || '<tr><td class="note">no fields</td></tr>'}</table>`;
    else if (o.k === 'fn') body = `<div class="vfn">${esc(o.name)}</div>${o.cells.length ? `<table class="vmap">${o.cells.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${val(b)}</td></tr>`).join('')}</table>` : ''}`;
    else body = `<div class="vfn">${esc(o.repr)}</div>`;
    return `<div class="vobj vk-${o.k}${i && JSON.stringify(T.steps[i - 1].heap[key]) !== JSON.stringify(o) ? ' fresh' : ''}" data-obj="${esc(key)}"><div class="vt">${esc(key)}${o.record ? ' <small>record</small>' : ''}${meta ? ` <small>${meta}</small>` : ''}</div>${body}</div>`;
  };
  const paint = (cur, prev, cls) => {
    const hits = {}; // how often each line has run: loops show up as ×2, ×3 …
    for (let k = 0; k <= i; k++) if (T.steps[k].ev === 'line') hits[T.steps[k].line] = (hits[T.steps[k].line] || 0) + 1;
    $('#vsrc').innerHTML = L.map((h, k) => `<div class="${k + 1 === cur ? cls : k + 1 === prev ? 'prev' : ''}"><i>${k + 1}</i><span class="vhits" title="times this line has run so far">${hits[k + 1] > 1 ? '×' + hits[k + 1] : ''}</span>${h || ' '}</div>`).join('');
    const el = $('#vsrc').children[(cur || 1) - 1], box = $('#vsrc');
    if (el && (el.offsetTop < box.scrollTop || el.offsetTop > box.scrollTop + box.clientHeight - 40)) box.scrollTop = el.offsetTop - box.clientHeight / 3;
  };
  const draw = () => {
    const s = T.steps[i], prev = i ? T.steps[i - 1].line : null;
    const cls = s.ev === 'line' ? 'cur' : s.ev === 'return' ? 'ret' : 'exc';
    paint(s.line, prev === s.line ? null : prev, cls);
    $('#slider').value = i;
    const what = s.ev === 'line' ? `<b style="color:var(--good)">green</b> = line about to run`
      : s.ev === 'return' ? `<b style="color:var(--acc2)">returning</b> ${s.ret ? esc(s.ret.v ?? s.ret.ref) : ''}`
      : s.ev === 'throw' ? `<b style="color:var(--warn)">throws</b> ${esc(s.exc)}`
      : `<b style="color:var(--bad)">uncaught</b> ${esc(s.exc)}`;
    $('#stepinfo').innerHTML = `Step ${i + 1} of ${T.steps.length} · ${what}`;
    $('#vout').textContent = T.out.slice(0, s.o) + (i === T.steps.length - 1 ? T.out.slice(s.o) : '');
    // values that differ from the previous step flash
    const before = i ? T.steps[i - 1] : null, count = {}, nth = {}, seen = {}, num = new Map();
    for (const f of before?.frames || []) { const n = count[f.name] = (count[f.name] || 0) + 1; seen[f.name + n] = Object.fromEntries(f.vars); }
    for (const f of s.frames) num.set(f, nth[f.name] = (nth[f.name] || 0) + 1);
    const mark = (f, n, v) => before && JSON.stringify(seen[f.name + num.get(f)]?.[n]) !== JSON.stringify(v) ? ' class="fresh"' : '';
    const user = s.frames.filter(f => !f.statics), top = user[user.length - 1];
    $('#frames').innerHTML = s.frames.map(f => `<div class="vframe ${f === top ? 'vtop' : ''} ${f.statics ? 'vstatic' : ''}"><div class="vt">${esc(f.name)}${f.line && f !== top ? ` <small>line ${f.line}</small>` : ''}</div><table class="vmap">${f.vars.map(([n, v]) => `<tr${mark(f, n, v)}><td>${esc(n)}</td><td>${val(v)}</td></tr>`).join('') || '<tr><td class="note">(no locals yet)</td></tr>'}${s.ev === 'return' && f === top && s.ret ? `<tr><td style="color:var(--acc2)">return</td><td>${val(s.ret)}</td></tr>` : ''}</table></div>`).join('');
    $('#heap').innerHTML = Object.entries(s.heap).map(([k, o]) => objBox(k, o)).join('') || '<p class="note">No objects reachable yet.</p>';
    arrows();
  };
  const arrows = () => {
    const st = $('#stage'), svg = $('#arrows'), box = st.getBoundingClientRect();
    svg.setAttribute('width', 0); svg.setAttribute('height', 0);
    svg.setAttribute('width', st.scrollWidth); svg.setAttribute('height', st.scrollHeight);
    let paths = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--acc)"/></marker></defs>';
    st.querySelectorAll('.vref').forEach(dot => {
      const tgt = [...st.querySelectorAll('[data-obj]')].find(x => x.dataset.obj === dot.dataset.ref); if (!tgt) return;
      const a = dot.getBoundingClientRect(), b = tgt.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - box.left + st.scrollLeft, y1 = a.top + a.height / 2 - box.top + st.scrollTop;
      const toLeft = b.left - box.left + st.scrollLeft, x2 = (a.left < b.left ? toLeft : b.right - box.left + st.scrollLeft) - 2, y2 = b.top - box.top + st.scrollTop + 14;
      const dx = Math.max(40, Math.abs(x2 - x1) / 2) * (x2 >= x1 ? 1 : -1);
      paths += `<path d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}" fill="none" stroke="var(--acc)" stroke-width="1.6" marker-end="url(#ah)" opacity=".85"/>`;
    });
    svg.innerHTML = paths;
  };
  let timer = null;
  const play = on => {
    clearInterval(timer); timer = null;
    if (on && T) { if (i >= T.steps.length - 1) { i = 0; draw(); } timer = setInterval(() => { if (!vz.isConnected || i >= T.steps.length - 1) return play(false); i++; draw(); }, +$('#vspeed').value); }
    const b = $('#vplay'); if (b) b.textContent = timer ? '❚❚ Pause' : '▶ Play';
  };
  const load = async n => {
    play(false);
    name = n; sessionStorage.setItem('bytecode:viz', n);
    view.querySelectorAll('#pre button').forEach(b => b.classList.toggle('on', b.dataset.n === n));
    $('#stepinfo').textContent = 'Loading the trace…';
    try { const r = await fetch(`traces/${n}.json`); if (!r.ok) throw new Error(r.status); T = await r.json(); }
    catch { T = null; $('#stepinfo').textContent = 'No trace recorded for this code.'; return; }
    const lid = /^(.+)\.(\d+)$/.exec(n)?.[1];
    $('#vabout').innerHTML = T.title ? `<b>${esc(T.title)}</b>${T.about ? ` · ${esc(T.about)}` : ''}` : lid ? `From the lesson <a href="#/${esc(lid)}" style="color:var(--acc)">${esc(lid)}</a>.` : '';
    L = lines(javahl(T.src)); i = 0;
    $('#slider').max = Math.max(0, T.steps.length - 1);
    if (T.truncated) $('#vabout').innerHTML += ` <span style="color:var(--warn)">(recording stopped after ${T.steps.length} steps)</span>`;
    draw();
    if (sessionStorage.getItem('bytecode:vizplay')) { sessionStorage.removeItem('bytecode:vizplay'); play(true); }
  };
  $('#pre').onclick = e => { const b = e.target.closest('button'); if (b) load(b.dataset.n); };
  $('#vpg').onclick = () => { if (T) { sessionStorage.setItem('bytecode:java', T.src); location.hash = '#/playground'; } };
  $('#vplay').onclick = () => play(!timer);
  $('#vspeed').value = localStorage.getItem('bytecode:vizspeed') || '750';
  $('#vspeed').onchange = e => { localStorage.setItem('bytecode:vizspeed', e.target.value); if (timer) play(true); };
  const step = d => { play(false); if (T) { i = Math.max(0, Math.min(T.steps.length - 1, i + d)); draw(); } };
  $('#next').onclick = () => step(1);
  $('#prev').onclick = () => step(-1);
  $('#first').onclick = () => step(-1e9);
  $('#last').onclick = () => step(1e9);
  $('#slider').oninput = e => { play(false); if (T) { i = +e.target.value; draw(); } };
  // Full-screen mode: code column on the left, diagram on the right, draggable divider.
  const vz = $('#vz');
  const setMax = on => {
    vz.classList.toggle('max', on); document.body.classList.toggle('vz-open', on);
    $('#vmax').textContent = on ? '✕ Exit full screen' : '⛶ Maximize';
    localStorage.setItem('bytecode:vizmax', on ? '1' : '');
    requestAnimationFrame(() => T && arrows());
  };
  $('#vmax').onclick = () => setMax(!vz.classList.contains('max'));
  const w = +localStorage.getItem('bytecode:vizw'); if (w) vz.style.setProperty('--vzl', w + '%');
  $('#vsplit').onpointerdown = e => {
    e.preventDefault(); const sp = e.target; sp.setPointerCapture(e.pointerId);
    sp.onpointermove = ev => { const pct = Math.min(60, Math.max(14, ev.clientX / window.innerWidth * 100)); vz.style.setProperty('--vzl', pct.toFixed(1) + '%'); localStorage.setItem('bytecode:vizw', pct.toFixed(1)); T && arrows(); };
    sp.onpointerup = () => { sp.onpointermove = null; };
  };
  const onKey = e => {
    if (!vz.isConnected) return;
    if (e.key === 'Escape' && vz.classList.contains('max')) { setMax(false); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key.toLowerCase() === 'p') play(!timer);
  };
  const onResize = () => T && arrows();
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', function off() { play(false); document.body.classList.remove('vz-open'); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); window.removeEventListener('hashchange', off); });
  if (localStorage.getItem('bytecode:vizmax')) setMax(true);
  load(name);
  return lessonId;
}
