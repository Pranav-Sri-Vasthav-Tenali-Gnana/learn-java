// Java syntax highlighter: a small tokenizer (not regex-per-line), so block comments, text blocks,
// char literals, annotations and generics colour correctly. Returns escaped HTML.
const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var yield record sealed permits non-sealed when module requires exports opens uses provides with to transitive open'.split(' '));
const LIT = new Set(['true', 'false', 'null']);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const span = (c, s) => `<span class="${c}">${esc(s)}</span>`;

export function javahl(src) {
  src = String(src ?? '');
  let i = 0, out = '';
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { let j = src.indexOf('\n', i); if (j < 0) j = n; out += span('sx-cm', src.slice(i, j)); i = j; continue; }
    if (c === '/' && d === '*') { let j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; out += span('sx-cm', src.slice(i, j)); i = j; continue; }
    if (c === '"' && src.startsWith('"""', i)) { let j = src.indexOf('"""', i + 3); j = j < 0 ? n : j + 3; out += span('sx-str', src.slice(i, j)); i = j; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1; while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      j = Math.min(n, j + 1); out += span('sx-str', src.slice(i, j)); i = j; continue;
    }
    if (c === '@' && /[A-Za-z]/.test(d || '')) { let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++; out += span('sx-dec', src.slice(i, j)); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d || ''))) {
      const m = /^(0[xX][0-9a-fA-F_]+[lL]?|0[bB][01_]+[lL]?|[0-9][0-9_]*\.?[0-9_]*(?:[eE][+-]?[0-9]+)?[fFdDlL]?|\.[0-9][0-9_]*(?:[eE][+-]?[0-9]+)?[fFdD]?)/.exec(src.slice(i, i + 64));
      const t = m ? m[0] : c; out += span('sx-num', t); i += t.length; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++;
      let w = src.slice(i, j);
      if (w === 'non' && src.startsWith('-sealed', j)) { w = 'non-sealed'; j += 7; }
      const prevDot = /\.\s*$/.test(src.slice(Math.max(0, i - 3), i));
      if (KW.has(w) && !prevDot) out += span('sx-kw', w);
      else if (LIT.has(w)) out += span('sx-con', w);
      else if (/^[A-Z]/.test(w) && !/^[A-Z0-9_]+$/.test(w)) out += span('sx-cl', w);
      else if (src[j] === '(') out += span('sx-call', w);
      else out += esc(w);
      i = j; continue;
    }
    out += esc(c); i++;
  }
  return out;
}

// Highlighter for non-Java blocks (shell, XML, YAML, properties, SQL): comments and strings only.
export function plainhl(src, lang = '') {
  const L = lang.toUpperCase();
  return esc(String(src ?? '')).split('\n').map(line => {
    const t = line.trim();
    if ((/SHELL|BASH|YAML|PROPERTIES|TEXT/.test(L) && t.startsWith('#')) || (/SQL/.test(L) && t.startsWith('--')) || t.startsWith('&lt;!--')) return `<span class="sx-cm">${line}</span>`;
    return line.replace(/(&quot;.*?&quot;)/g, '<span class="sx-str">$1</span>');
  }).join('\n');
}
export const hl = (src, lang = 'JAVA') => /JAVA|^$/.test(String(lang).toUpperCase()) ? javahl(src) : plainhl(src, lang);
