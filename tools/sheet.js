// Contact sheet of the hand-made scenes (dev only). With the app open on localhost:
//   await (await import('/tools/sheet.js?' + Date.now())).sheet('m34a', { from: 0, n: 9, at: .5 })
// Shows n different scenes of a module side by side, each stopped at the given part (0 … 1) of its animation. Reload to leave.
export async function sheet(mod, { from = 0, n = 9, at = .5, cols = 3, only } = {}) {
  const v = '?' + Date.now();
  const [{ Scene }, { fold }, plays] = await Promise.all([import('/js/scene.js'), import('/js/play.js'), import(`/js/plays/${mod}.js${v}`).then(x => x.default)]);
  const seen = new Map(); for (const l in plays) for (const s in plays[l]) if (!seen.has(plays[l][s])) seen.set(plays[l][s], `${l} · ${s}`);
  let list = [...seen]; if (only) list = list.filter(([, t]) => t.includes(only)); const total = list.length; list = list.slice(from, from + n);
  document.getElementById('sheet')?.remove();
  const box = document.createElement('div'); box.id = 'sheet'; box.style.cssText = `position:fixed;inset:0;z-index:9999;background:var(--bg,#0b0f17);display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;overflow:auto;align-content:start`; document.body.append(box);
  for (const [sc, t] of list) {
    const k = Math.min(sc.frames.length - 1, Math.round(at * (sc.frames.length - 1))), d = document.createElement('div'); d.className = 'card'; d.style.cssText = 'padding:4px;min-width:0';
    d.innerHTML = `<div style="font-size:11px;color:var(--faint)"></div><div class="svgwrap"><svg></svg></div><div style="font-size:12px;min-height:2.4em"></div>`; box.append(d);
    d.children[0].textContent = `${t} · beat ${k + 1}/${sc.frames.length}`; d.children[2].textContent = sc.frames[k].cap;
    const S = new Scene(d.querySelector('svg'), { arrows: true }); S.render(sc.nodes, fold({ show: Object.keys(sc.nodes) }, sc.frames, k), true); for (const g of sc.frames[k].go || []) S.token(...g)(.5);
  }
  return `${list.length} of ${total}`;
}
