// Generates the module/lesson index in js/course.js from SYLLABUS.md (run once at setup; later sessions
// edit course.js by hand when they finalise titles). Usage: node tools/gen-course.mjs
// Keeps the READY set and any hand-edited lesson titles already in course.js (matched by lesson id).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const src = readFileSync('SYLLABUS.md', 'utf8').split('\n');
const ACR = { cpu: 'CPU', os: 'OS', jvm: 'JVM', jdk: 'JDK', jre: 'JRE', jit: 'JIT', ide: 'IDE', io: 'I/O', nio: 'NIO', api: 'API', apis: 'APIs', jdbc: 'JDBC', jpa: 'JPA', sql: 'SQL', nosql: 'NoSQL', http: 'HTTP', rest: 'REST', dto: 'DTO', dtos: 'DTOs', ddd: 'DDD', aop: 'AOP', jms: 'JMS', grpc: 'gRPC', graphql: 'GraphQL', aws: 'AWS', ci: 'CI', cd: 'CD', iac: 'IaC', gc: 'GC', jmm: 'JMM', jfr: 'JFR', jmh: 'JMH', ffm: 'FFM', jni: 'JNI', jca: 'JCA', tls: 'TLS', jwt: 'JWT', oauth2: 'OAuth2', oidc: 'OIDC', csrf: 'CSRF', cors: 'CORS', mvc: 'MVC', ioc: 'IoC', di: 'DI', solid: 'SOLID', dsa: 'DSA', lld: 'LLD', hld: 'HLD', bst: 'BST', bfs: 'BFS', dfs: 'DFS', dp: 'DP', sdlc: 'SDLC', ui: 'UI', url: 'URL', json: 'JSON', xml: 'XML', yaml: 'YAML', csv: 'CSV', utf: 'UTF', cas: 'CAS', lru: 'LRU', atm: 'ATM', k8s: 'K8s', rag: 'RAG', mcp: 'MCP', llm: 'LLM', ai: 'AI', jsp: 'JSP', ejb: 'EJB', cdi: 'CDI', orm: 'ORM', jsr: 'JSR', jep: 'JEP', jeps: 'JEPs', tdd: 'TDD', bdd: 'BDD', saml: 'SAML', ldap: 'LDAP', mfa: 'MFA', rbac: 'RBAC', ttl: 'TTL', sse: 'SSE', jar: 'JAR', jshell: 'JShell', javap: 'javap', vs: 'vs', and: '&', of: 'of', in: 'in', to: 'to', the: 'the', with: 'with', for: 'for', a: 'a', on: 'on' };
const titleOf = id => id.split('-').map((w, i) => ACR[w] && !(i === 0 && /^[a-z]+$/.test(ACR[w]) && w.length < 4) ? ACR[w] : w[0].toUpperCase() + w.slice(1)).join(' ');
const clean = s => s.replace(/\s*\($/, '').replace(/➕\s*(\([^)]*\))?\s*/g, '').replace(/\s*→\s*[a-z]+:[^\s,;]+(,\s*[a-z]+:[^\s,;]+)*/g, '').replace(/\s*\((v\d|roadmap)[^)]*\)/g, '').replace(/`/g, '').replace(/\s*\(\s*$/, '').trim();
const COLORS = ['#f59e0b', '#2dd4bf', '#f472b6', '#60a5fa', '#a78bfa', '#34d399', '#f87171', '#38bdf8', '#fb923c', '#facc15', '#c084fc', '#4ade80'];
const LV = { A: 'Foundations', B: 'Core', C: 'Core', D: 'Core', E: 'Core', F: 'Advanced', G: 'Advanced', H: 'Practice', I: 'Backend', J: 'Spring', K: 'Distributed', L: 'Production', M: 'AI', N: 'Design', O: 'Mastery' };
const mods = []; let part = '', pk = '', cur = null;
const push = (id, t) => { cur = { g: part, id, t, c: COLORS[mods.length % COLORS.length], lv: LV[pk] || 'Core', d: '', ls: [] }; mods.push(cur); };
for (const line of src) {
  let m;
  if ((m = /^## PART ([A-O]) · (.*)$/.exec(line))) { pk = m[1]; part = m[2].trim(); cur = null; continue; }
  if (/^## /.test(line)) { part = ''; cur = null; continue; }
  if ((m = /^### M(\d+) (.*)$/.exec(line))) { push('m' + m[1], m[2].replace(/\s*\(.*\)\s*$/, '').trim()); continue; }
  if (!cur) continue;
  if ((m = /^\d+\. `([a-z0-9-]+)` (.*)$/.exec(line))) { cur.ls.push([m[1], titleOf(m[1]), clean(m[2])]); continue; }
  if ((m = /^- (\d+[a-e]) ([^:]+): (.*)$/.exec(line))) {
    // Bullet sub-modules (M33a–e, M34a–b): `id` (desc), `id` (desc), ...
    const base = cur.base ? cur : mods.pop(); if (base !== cur && base.ls.length) mods.push(base);
    const bt = cur.base || base.t;
    push('m' + m[1], `${bt}: ${m[2].trim()}`);
    for (const x of m[3].matchAll(/`([a-z0-9-]+)`(?:\s*\(([^)]*)\))?/g)) cur.ls.push([x[1], titleOf(x[1]), clean(x[2] || '')]);
    cur.base = bt; continue;
  }
  if (cur.id === 'm62' && /·/.test(line)) for (const name of line.split('·').map(s => s.replace(/—.*$/, '').trim()).filter(Boolean)) {
    const short = name.replace(/\s*\(([^)]*)\)/, '').trim();
    cur.ls.push(['lld-' + short.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name.replace(/\s*\(([^)]*)\)/, ' ($1)'), `Full Java design and implementation of ${short}, with tests.`]);
  }
}
// M33/M34 sub-modules may have been split from an empty parent; drop empty modules.
const out = mods.filter(m => m.ls.length);
const pending = mods.filter(m => !m.ls.length).map(m => m.id);
// Keep hand-edited titles/subs and READY from an existing course.js.
let ready = '[]';
if (existsSync('js/course.js')) {
  const old = readFileSync('js/course.js', 'utf8');
  const r = /export const READY = new Set\((\[[^\]]*\])\)/.exec(old); if (r) ready = r[1];
  for (const m of out) for (const l of m.ls) { const x = new RegExp(`\\['${l[0]}', '((?:[^'\\\\]|\\\\.)*)', '((?:[^'\\\\]|\\\\.)*)'\\]`).exec(old); if (x) { l[1] = x[1]; l[2] = x[2]; } }
}
const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, '’')}'`;
let js = `// Bytecode syllabus index. Generated from SYLLABUS.md by tools/gen-course.mjs, then edited by hand: content sessions
// finalise lesson titles here. Lesson content lives in js/lessons/<file>.js, banks in js/tests/<file>.js.
export const MODULES = [\n`;
for (const m of out) js += `  { g: ${q(m.g)}, id: '${m.id}', t: ${q(m.t)}, c: '${m.c}', lv: '${m.lv}', d: ${q(m.d || m.ls.slice(0, 3).map(l => l[1]).join(', ') + (m.ls.length > 3 ? ' and more.' : '.'))}, ls: [\n${m.ls.map(l => `    [${q(l[0])}, ${q(l[1])}, ${q(l[2])}]`).join(',\n')} ] },\n`;
js += `];
// Modules whose lessons and banks are written and verified (shown without the "coming soon" tag).
export const READY = new Set(${ready});
export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const files = m => m.f || [m.id];
`;
writeFileSync('js/course.js', js);
const ids = out.flatMap(m => m.ls.map(l => l[0])), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
console.log(`${out.length} modules, ${ids.length} lessons${dup.length ? ', DUPLICATE ids: ' + dup.join(' ') : ''}${pending.length ? ', empty: ' + pending.join(' ') : ''}`);
