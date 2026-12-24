import { code, v, ptr, frame, out, tag, box, cells, b, scene } from './kit.js';
// colour some cells of a row, reset the others: st('a', 3, { 1: 'hot' })
const st = (p, n, m = {}) => Object.fromEntries(Array.from({ length: n }, (_, i) => [p + i, { s: m[i] || '' }]));

/* ---------- if-loops ---------- */
const ring = { init: box('init', 540, 80, 'once', 120, 'play'), cond: box('condition', 730, 80, 'true or false?', 150, 'filter'), exit: box('after loop', 915, 80, '', 130, 'flag'), body: box('body', 860, 225, 'the work', 130, 'code'), upd: box('update', 600, 225, 'i++', 130, 'gear') };
const ringF = [['init', 'cond'], ['cond', 'body', 'good', 'true'], ['body', 'upd'], ['upd', 'cond', 'acc2', 'again'], ['cond', 'exit', 'bad', 'false']];
const only = (...on) => Object.fromEntries(Object.keys(ring).map(k => [k, { s: on.includes(k) ? 'good' : '' }]));
const lap = (i, val, lines) => [
  b(0, `Check: is ${i} < 3? Yes, so go round.`, { ...only('cond'), i: { v: i }, p: { x: 670 + i * 60 }, ...st('a', 3, { [i]: 'hot' }) }, { go: [['cond', 'body', `i = ${i}`]] }),
  b(1, `The body runs with i = ${i} and prints ${val}.`, { ...only('body'), out: { lines } }, { go: [['body', 'upd', 'done']] }),
  b(0, `Update: i++ makes i ${i + 1}. Back to the condition.`, { ...only('upd'), i: { v: i + 1 } }, { go: [['upd', 'cond', `i = ${i + 1}`, 'acc2']] }),
];
const forLoop = scene({ code: code(20, 40, 420, 'for (int i = 0; i < 3; i++) {\n  System.out.println(xs[i]);\n}\nnext();'), ...ring, i: v('i', '–', 560, 400), ...cells('a', ['A', 'B', 'C'], 670, 400), p: ptr('i', 670, 446), out: out(230, 400, 300, 4) }, [
  b(0, 'A for loop starts with init. It runs exactly once: i = 0.', { ...only('init'), i: { v: 0 } }, { f: ringF, go: [['init', 'cond', 'i = 0']] }),
  ...lap(0, 'A', ['A']), ...lap(1, 'B', ['A', 'B']), ...lap(2, 'C', ['A', 'B', 'C']),
  b(0, 'Check: is 3 < 3? No. The loop ends.', { ...only('cond'), cond: { s: 'bad' }, p: { x: 850, s: 'bad' }, ...st('a', 3) }, { go: [['cond', 'exit', 'i = 3', 'bad']] }),
  b(3, 'Execution continues after the loop. Three laps, three outputs.', only('exit')),
]);
const X = i => 540 + i * 80;
const reverse = scene({ code: code(20, 60, 460, 'for (int i = 0, j = a.length - 1;\n     i < j;\n     i++, j--) {\n  swap(a, i, j);\n}'), ...cells('c', ['L', 'O', 'O', 'P', 'S'], 540, 180, { w: 64, gap: 16, idx: false }), i: ptr('i', X(0), 235), j: ptr('j', X(4), 235), t: tag('reverse an array with two counters', 700, 90) }, [
  b(0, 'Init can set up two counters: i at the start, j at the end.'),
  b(1, '0 < 4 is true: run the body.', st('c', 5, { 0: 'hot', 4: 'hot' })),
  b(3, 'swap: the outer pair changes places.', { c0: { x: X(4) }, c4: { x: X(0) } }, { t: 2200 }),
  b(2, 'Update moves both counters inwards.', { i: { x: X(1) }, j: { x: X(3) }, c0: { s: 'good' }, c4: { s: 'good' } }),
  b(1, '1 < 3 is true: run the body again.', { c1: { s: 'hot' }, c3: { s: 'hot' } }),
  b(3, 'swap: the inner pair changes places.', { c1: { x: X(3) }, c3: { x: X(1) } }, { t: 2200 }),
  b(2, 'Both counters now point at the middle.', { i: { x: X(2) - 18 }, j: { x: X(2) + 18 }, c1: { s: 'good' }, c3: { s: 'good' } }),
  b(1, '2 < 2 is false: stop. LOOPS became SPOOL.', { c2: { s: 'good' }, code: { s: 'hot' } }),
]);
const ifElse = scene({ code: code(20, 60, 420, 'if (a)\n  if (b)\n    x();\nelse\n  y();'), a: v('a', 'true', 560, 90), bb: v('b', 'false', 680, 90), if1: box('if (a)', 600, 220, '', 130, 'filter'), if2: box('if (b)', 800, 220, '', 130, 'filter'), x: box('x()', 700, 360, '', 110), y: box('y()', 900, 360, '', 110), skip: box('skip all', 540, 360, '', 120) }, [
  b(-1, 'The indentation suggests that else belongs to if (a). Watch what the compiler does.', {}, { f: [['if1', 'if2', 'good', 'true'], ['if1', 'skip', 'dim', 'false'], ['if2', 'x', 'good', 'true'], ['if2', 'y', 'bad', 'else']] }),
  b(0, 'a is true: go into the inner if.', { if1: { s: 'good' }, a: { s: 'good' } }, { go: [['if1', 'if2', 'true']] }),
  b(1, 'b is false: take the else of this if.', { if2: { s: 'bad' }, bb: { s: 'bad' } }, { go: [['if2', 'y', 'false', 'bad']] }),
  b(4, 'y() runs. else always belongs to the nearest if, whatever the indentation.', { y: { s: 'good' } }),
  b(-1, 'With a = false nothing would run at all. Braces remove the doubt.', { a: { v: 'false', s: 'bad' }, if1: { s: 'bad' }, if2: { s: 'dim' }, y: { s: 'dim' }, x: { s: 'dim' }, bb: { s: '' } }, { go: [['if1', 'skip', 'false', 'bad']] }),
]);
const it = k => 620 + k * 70;
const forEach = scene({ code: code(20, 30, 440, 'for (String s : list) use(s);\n\n// what the compiler writes:\nIterator<String> it = list.iterator();\nwhile (it.hasNext()) {\n  String s = it.next();\n  use(s);\n}'), ...cells('e', ['ann', 'bob', 'cy'], 620, 130, { w: 60, gap: 10 }), it: ptr('it', it(0) - 35, 178), s: v('s', '–', 690, 270), out: out(690, 390, 260, 3, 'use(s)') }, [
  b(0, 'A for-each over a list is shorthand for an iterator loop.'),
  b(3, 'The iterator stands before the first element.', { it: { s: 'hot' } }),
  b(4, 'hasNext()? Yes.'),
  b(5, 'next() hands over the element and moves on.', { it: { x: it(1) - 35 }, s: { v: 'ann' }, e0: { s: 'hot' } }, { go: [['e0', 's', 'ann']] }),
  b(6, 'The body uses the copy in s.', { out: { lines: ['ann'] } }, { go: [['s', 'out', 'ann']] }),
  b(5, 'Next lap: next() gives bob.', { it: { x: it(2) - 35 }, s: { v: 'bob' }, e0: { s: 'good' }, e1: { s: 'hot' } }, { go: [['e1', 's', 'bob']] }),
  b(6, 'use(bob)', { out: { lines: ['ann', 'bob'] } }, { go: [['s', 'out', 'bob']] }),
  b(5, 'Next lap: next() gives cy.', { it: { x: it(3) - 35 }, s: { v: 'cy' }, e1: { s: 'good' }, e2: { s: 'hot' } }, { go: [['e2', 's', 'cy']] }),
  b(6, 'use(cy)', { out: { lines: ['ann', 'bob', 'cy'] }, e2: { s: 'good' } }, { go: [['s', 'out', 'cy']] }),
  b(4, 'hasNext()? No, the iterator is past the end. The loop is over.', { it: { s: 'bad' }, code: { s: 'hot' } }),
]);
const whileDo = scene({ code: code(30, 30, 430, 'int digits = 0;\nwhile (n != 0) {\n  digits++;\n  n /= 10;\n}'), n1: v('n', 0, 120, 230), d1: v('digits', 0, 240, 230), r1: tag('while: test first', 180, 290), code2: code(530, 30, 430, 'int digits = 0;\ndo {\n  digits++;\n  n /= 10;\n} while (n != 0);'), n2: v('n', 0, 620, 230), d2: v('digits', 0, 740, 230), r2: tag('do-while: test after', 690, 290), q: tag('How many digits does the number 0 have?', 500, 390) }, [
  b(0, 'Count the digits of n = 0 with both loops.', { code2: { at: 0 } }),
  b(1, 'while asks first: 0 != 0? No. The body never runs.', { code: { s: 'bad' }, code2: { at: 1 } }),
  b(-1, 'while answers 0 digits. That is wrong.', { d1: { s: 'bad' }, r1: { t: 'while: 0 digits ✗', s: 'bad' } }),
  b(-1, 'do-while runs the body before it asks: digits becomes 1.', { code2: { at: 2 }, d2: { v: 1, s: 'hot' } }),
  b(-1, 'n / 10 is still 0 …', { code2: { at: 3 } }),
  b(-1, '… and only now the test: 0 != 0? No. Stop.', { code2: { at: 4 } }),
  b(-1, 'do-while answers 1 digit. Right: its body always runs at least once.', { code2: { at: -1 }, d2: { s: 'good' }, r2: { t: 'do-while: 1 digit ✓', s: 'good' } }),
]);
const bx = i => 540 + i * 66;
const breakCont = scene({ code: code(20, 60, 440, 'for (int i = 0; i < 6; i++) {\n  if (i % 2 == 0) continue;\n  if (i == 5) break;\n  System.out.println(i);\n}\nafter();'), ...cells('k', [0, 1, 2, 3, 4, 5], 540, 140, { w: 54, gap: 12, idx: false }), p: ptr('i', bx(0), 187), out: out(700, 330, 260, 3), t: tag('', 700, 245) }, [
  b(0, 'Six laps are planned: i = 0 to 5.'),
  b(1, 'i = 0 is even: continue skips the rest of this lap.', { k0: { s: 'dim' }, t: { t: 'continue → next lap', s: 'hot' } }),
  b(3, 'i = 1 passes both tests and is printed.', { p: { x: bx(1) }, k1: { s: 'good' }, t: { t: '' }, out: { lines: ['1'] } }, { go: [['k1', 'out', '1']] }),
  b(1, 'i = 2: continue.', { p: { x: bx(2) }, k2: { s: 'dim' }, t: { t: 'continue → next lap', s: 'hot' } }),
  b(3, 'i = 3 is printed.', { p: { x: bx(3) }, k3: { s: 'good' }, t: { t: '' }, out: { lines: ['1', '3'] } }, { go: [['k3', 'out', '3']] }),
  b(1, 'i = 4: continue.', { p: { x: bx(4) }, k4: { s: 'dim' }, t: { t: 'continue → next lap', s: 'hot' } }),
  b(2, 'i = 5: break leaves the whole loop at once.', { p: { x: bx(5), s: 'bad' }, k5: { s: 'bad' }, t: { t: 'break → out of the loop', s: 'bad' }, code: { s: 'bad' } }),
  b(5, 'continue ends one lap. break ends the loop.'),
]);
const gx = c => 610 + c * 75, gy = r => 110 + r * 75, G = [4, 8, 1, 7, 9, 3, 2, 6, 5];
const grid = Object.fromEntries(G.map((x, i) => ['g' + i, { k: 'cell', x: gx(i % 3), y: gy(Math.floor(i / 3)), w: 60, h: 56, v: x }]));
const visit = (i, cap) => b(3, cap, { ['g' + i]: { s: 'hot' }, ...(i ? { ['g' + (i - 1)]: { s: 'dim' } } : {}), r: { v: Math.floor(i / 3) }, c: { v: i % 3 } }, { t: 1300 });
const labels = scene({ code: code(20, 50, 470, 'outer:\nfor (int r = 0; r < 3; r++) {\n  for (int c = 0; c < 3; c++) {\n    if (g[r][c] == 9) break outer;\n  }\n}\nfound();'), ...grid, r: v('r', 0, 890, 120), c: v('c', 0, 890, 200), t: tag('looking for 9', 685, 340) }, [
  visit(0, 'Row 0: the inner loop walks through the columns. 4 is not 9.'), visit(1, '8 is not 9.'), visit(2, '1 is not 9. The row is finished.'),
  b(1, 'The outer loop moves to row 1, and the inner loop starts again at column 0.', { g2: { s: 'dim' }, r: { v: 1 }, c: { v: 0 } }),
  visit(3, '7 is not 9.'),
  b(3, 'Found 9! A plain break would only leave the inner loop.', { g3: { s: 'dim' }, g4: { s: 'good' }, c: { v: 1 }, code: { s: 'hot' } }),
  b(6, 'break outer leaves both loops at once. The last four cells are never visited.', { t: { t: 'found: both loops are over', s: 'good' } }),
]);
const offBy = scene({ code: code(20, 70, 440, 'int[] a = {10, 20, 30};\nfor (int i = 0; i <= a.length; i++)\n  sum += a[i];'), ...cells('a', [10, 20, 30], 590, 150, { w: 64, gap: 12 }), no: { k: 'cell', x: 818, y: 150, w: 64, v: '?', i: 3, s: 'dim' }, p: ptr('i', 590, 200), sum: v('sum', 0, 590, 310), t: tag('valid indexes: 0, 1, 2', 666, 80) }, [
  b(1, 'i <= a.length looks harmless. Follow the pointer.'),
  b(2, 'i = 0: fine.', { a0: { s: 'good' }, sum: { v: 10 } }, { go: [['a0', 'sum', '10']] }),
  b(2, 'i = 1: fine.', { p: { x: 666 }, a1: { s: 'good' }, sum: { v: 30 } }, { go: [['a1', 'sum', '20']] }),
  b(2, 'i = 2: fine. This should be the last lap.', { p: { x: 742 }, a2: { s: 'good' }, sum: { v: 60 } }, { go: [['a2', 'sum', '30']] }),
  b(1, '3 <= 3 is true, so there is one more lap.', { p: { x: 818, s: 'bad' }, code: { s: 'hot' } }),
  b(2, 'a[3] does not exist: ArrayIndexOutOfBoundsException.', { no: { s: 'bad', v: '✗' }, code: { s: 'bad' }, t: { t: 'Index 3 out of bounds for length 3', s: 'bad' } }),
  b(1, 'Use i < a.length: start at 0, stop before length.', { code: { s: 'hot' } }),
]);
const cme = scene({ code: code(20, 60, 440, 'for (String s : list) {\n  if (s.equals("a"))\n    list.remove(s);\n}\n\nlist.removeIf(s -> s.equals("a"));'), ...cells('e', ['a', 'b', 'c'], 600, 110, { idx: false }), it: ptr('it', 600, 157), mod: v('list.modCount', 3, 620, 280, 130), exp: v('it.expected', 3, 790, 280, 130), t: tag('', 700, 350) }, [
  b(0, 'The hidden iterator remembers how often the list was changed: 3.', { mod: { s: 'good' }, exp: { s: 'good' } }),
  b(1, 'The first element is "a".', { e0: { s: 'hot' } }),
  b(2, 'list.remove changes the list behind the iterator’s back: modCount is now 4.', { mod: { v: 4, s: 'bad' }, e1: { x: 600 }, e2: { x: 660 } }, { hide: ['e0'] }),
  b(0, 'Next lap: the iterator compares 4 with 3 …', { code: { s: 'hot' }, t: { t: '4 ≠ 3', s: 'bad' } }),
  b(0, '… and throws ConcurrentModificationException.', { code: { s: 'bad' }, it: { s: 'bad' }, t: { t: 'ConcurrentModificationException', s: 'bad' } }),
  b(5, 'removeIf does the search and the removal itself, so nothing gets out of step.', { mod: { s: 'good' }, t: { t: 'removeIf ✓', s: 'good' } }, { hide: ['it', 'exp'] }),
]);
const guard = scene({ code: code(20, 50, 420, 'if (order == null) return;\nif (order.isEmpty()) return;\nif (!order.isPaid()) return;\nship(order);'), in: box('order', 90, 340, '', 110, 'doc'), g1: box('null?', 270, 340, '', 120, 'shield'), g2: box('empty?', 450, 340, '', 120, 'shield'), g3: box('unpaid?', 630, 340, '', 120, 'shield'), ship: box('ship()', 850, 340, 'main path', 150, 'check'), ret: box('return', 450, 465, 'early exit', 130, 'flag'), t: tag('each guard handles one special case and leaves', 700, 100) }, [
  b(0, 'First order: null. The first guard sends it out immediately.', { g1: { s: 'bad' } }, { f: [['in', 'g1'], ['g1', 'g2'], ['g2', 'g3'], ['g3', 'ship']], go: [['g1', 'ret', 'null', 'bad']] }),
  b(1, 'Second order: empty. It passes guard 1 …', { g1: { s: 'good' } }, { go: [['g1', 'g2', 'empty']] }),
  b(1, '… and leaves at guard 2.', { g2: { s: 'bad' } }, { go: [['g2', 'ret', 'empty', 'bad']] }),
  b(2, 'Third order: valid. It passes every guard …', { g2: { s: 'good' }, g3: { s: 'good' } }, { go: [['g1', 'g2', 'ok'], ['g2', 'g3', 'ok']] }),
  b(3, '… and reaches the main path, which needs no nesting at all.', { ship: { s: 'good' } }, { go: [['g3', 'ship', 'ok']] }),
]);
const gotoFail = scene({ code: code(20, 50, 470, 'if ((err = updateHash()) != 0)\n  goto fail;\n  goto fail;\nif ((err = verifySignature()) != 0)\n  goto fail;\nfail:\n  return err;'), err: v('err', '?', 620, 90), sig: box('verifySignature()', 760, 210, 'the check that matters', 210, 'shield'), res: box('connection', 760, 350, '', 170, 'lock') }, [
  b(0, 'The first check succeeds: err = 0, so the if does not fire.', { err: { v: 0, s: 'good' } }),
  b(1, 'An if without braces guards exactly one statement. This one is skipped.', { code: { s: 'hot' } }),
  b(2, 'The duplicated line is not part of the if. It always runs!', { code: { s: 'bad' } }),
  b(5, 'Jump: the signature check is never reached.', { sig: { s: 'dim', badge: 'SKIPPED' }, code: { s: 'bad' } }),
  b(6, 'err is still 0, which means “everything is fine”. A forged server is accepted.', { res: { s: 'bad', sub: 'accepted, unverified' }, code: { s: 'bad' } }),
  b(-1, 'With braces, the second goto would have been harmless.', { res: { s: 'bad' } }),
]);

/* ---------- switch-evolution ---------- */
const days = { x: v('x', 1, 560, 80), c1: box('case 1', 600, 200, 'a()', 140), c2: box('case 2', 600, 300, 'b(); break;', 140), c3: box('case 3', 600, 400, 'c()', 140), end: box('after switch', 860, 300, '', 150, 'flag') };
const fall = scene({ code: code(20, 60, 420, 'switch (x) {\n  case 1: a();\n  case 2: b(); break;\n  case 3: c();\n}'), ...days, out: out(860, 130, 180, 3, 'CALLED') }, [
  b(0, 'x is 1. The switch jumps straight to the matching label.', {}, { go: [['x', 'c1', '1']] }),
  b(1, 'a() runs. There is no break here …', { c1: { s: 'good' }, out: { lines: ['a()'] } }),
  b(2, '… so execution falls through into case 2, although x is not 2.', { c2: { s: 'bad' }, code: { s: 'bad' }, out: { lines: ['a()', 'b()'] } }, { go: [['c1', 'c2', 'falls through', 'bad']] }),
  b(2, 'Only break ends the switch. case 3 never runs.', { c3: { s: 'dim' }, end: { s: 'good' }, code: { s: 'hot' } }, { go: [['c2', 'end', 'break']] }),
]);
const arrow = scene({ code: code(20, 60, 420, 'switch (day) {\n  case MON, TUE -> work();\n  case SAT, SUN -> rest();\n  default       -> plan();\n}'), d: v('day', 'SAT', 560, 230), c1: box('MON, TUE', 740, 110, 'work()', 150), c2: box('SAT, SUN', 740, 230, 'rest()', 150), c3: box('default', 740, 350, 'plan()', 150), end: box('done', 920, 230, '', 100, 'flag') }, [
  b(0, 'day is SAT.', {}, { f: [['d', 'c1', 'dim'], ['d', 'c2', 'dim'], ['d', 'c3', 'dim']] }),
  b(2, 'With arrows, exactly one branch runs. One case may list several values.', { c2: { s: 'good' }, c1: { s: 'dim' }, c3: { s: 'dim' } }, { go: [['d', 'c2', 'SAT']] }),
  b(-1, 'Then the switch is over. No break, no fall-through.', { end: { s: 'good' } }, { go: [['c2', 'end', 'done']] }),
  b(0, 'Next value: TUE.', { d: { v: 'TUE' }, c1: { s: '' }, c2: { s: '' }, c3: { s: '' }, end: { s: '' } }),
  b(1, 'Again one branch, and straight out.', { c1: { s: 'good' }, c2: { s: 'dim' }, c3: { s: 'dim' } }, { go: [['d', 'c1', 'TUE']] }),
  b(-1, 'An arrow case can never leak into the next one.', { end: { s: 'good' } }, { go: [['c1', 'end', 'done']] }),
]);
const evo = scene({ v8: box('Java 1.0', 110, 90, 'int, char', 150), v5: box('Java 5', 300, 90, '+ enum', 150), v7: box('Java 7', 490, 90, '+ String', 150), v14: box('Java 14', 680, 90, 'arrows, values', 150), v21: box('Java 21', 870, 90, 'patterns, when', 150), code: code(180, 200, 640, 'switch (day) {\n  case SAT: case SUN: s = "weekend"; break;\n  default: s = "weekday";\n}'), new: code(180, 370, 640, 'String s = switch (day) { case SAT, SUN -> "weekend"; default -> "weekday"; };') }, [
  b(0, 'The original switch: a jump over whole numbers.', { v8: { s: 'good' } }),
  b(0, 'Java 5 adds enums.', { v5: { s: 'good' } }, { go: [['v8', 'v5', 'enum']] }),
  b(0, 'Java 7 adds Strings. The form is still the old one: labels and break.', { v7: { s: 'good' } }, { go: [['v5', 'v7', 'String']] }),
  b(1, 'Forget one break and the wrong code runs.', { code: { s: 'bad' } }),
  b(-1, 'Java 14: arrows do not fall through, and the switch returns a value.', { v14: { s: 'good' }, new: { at: 0 } }, { add: ['new'], go: [['v7', 'v14', '->']] }),
  b(-1, 'Java 21: a case can also ask for a type and take the object apart.', { v21: { s: 'good' } }, { go: [['v14', 'v21', 'patterns']] }),
], ['new']);
const selector = scene({ sw: box('switch ( ? )', 640, 230, '', 170, 'filter'), yes: box('accepted', 890, 130, '', 150, 'check'), no: box('compile error', 890, 340, '', 160, 'x'), a: v('int', 42, 120, 70, 130), b: v('enum', 'MONDAY', 120, 145, 130), c: v('String', '"start"', 120, 220, 130), d: v('any object', 'shape', 120, 295, 130), e: v('long', '42L', 120, 370, 130), f: v('double', 2.5, 120, 445, 130), t: tag('', 380, 480) }, [
  b(null, 'int, short, byte and char have always worked.', { a: { s: 'good' } }, { go: [['a', 'sw', 'int']] }),
  b(null, 'enum constants since Java 5.', { b: { s: 'good' }, yes: { s: 'good' } }, { go: [['b', 'sw', 'MONDAY']] }),
  b(null, 'Strings since Java 7: compared with equals.', { c: { s: 'good' } }, { go: [['c', 'sw', '"start"']] }),
  b(null, 'Any object since Java 21, with type patterns.', { d: { s: 'good' } }, { go: [['d', 'sw', 'shape']] }),
  b(null, 'long, float, double and boolean are refused (only a preview feature since Java 23).', { e: { s: 'bad' }, f: { s: 'bad' }, no: { s: 'bad' } }, { go: [['e', 'sw', '42L', 'bad'], ['f', 'sw', '2.5', 'bad']] }),
]);
const expr = scene({ code: code(20, 60, 440, 'int days = switch (month) {\n  case FEB -> 28;\n  case APR, JUN, SEP, NOV -> 30;\n  default -> {\n    log(month);\n    yield 31;\n  }\n};'), m: v('month', 'JUN', 560, 110, 100), sw: box('switch', 730, 220, 'produces a value', 170, 'filter'), d: v('days', '–', 910, 110, 100) }, [
  b(0, 'The whole switch is one value on the right of the =.', {}, { go: [['m', 'sw', 'JUN']] }),
  b(2, 'JUN matches this arrow: the result is 30.', { sw: { s: 'good' } }),
  b(0, 'The value flows out of the switch into the variable.', { d: { v: 30, s: 'good' } }, { go: [['sw', 'd', '30']] }),
  b(0, 'Another month: MAY.', { m: { v: 'MAY' }, d: { v: '–', s: '' }, sw: { s: '' } }, { go: [['m', 'sw', 'MAY']] }),
  b(4, 'default needs a block, because it does more than one thing.'),
  b(5, 'Inside a block, yield hands over the value.', { sw: { s: 'good' } }),
  b(0, 'days = 31', { d: { v: 31, s: 'good' } }, { go: [['sw', 'd', '31']] }),
]);
const exh = scene({ code: code(20, 60, 440, 'enum Light { RED, AMBER, GREEN }\n\nString s = switch (light) {\n  case RED   -> "stop";\n  case AMBER -> "wait";\n  case GREEN -> "go";\n};'), a: box('RED', 580, 100, '', 120), b: box('AMBER', 580, 190, '', 120), c: box('GREEN', 580, 280, '', 120), n: box('BLINKING', 580, 370, 'new constant', 140), sw: box('javac', 830, 230, 'every value covered?', 180, 'shield') }, [
  b(0, 'A switch that returns a value must have an answer for every input.'),
  b(3, 'RED is covered.', { a: { s: 'good' } }, { go: [['a', 'sw', '✓']], t: 1300 }),
  b(4, 'AMBER is covered.', { b: { s: 'good' } }, { go: [['b', 'sw', '✓']], t: 1300 }),
  b(5, 'GREEN is covered. All constants are there, so no default is needed.', { c: { s: 'good' }, sw: { s: 'good' } }, { go: [['c', 'sw', '✓']] }),
  b(0, 'Months later somebody adds a constant …', { n: { s: 'hot' } }, { add: ['n'] }),
  b(2, '… and the compiler points at every switch that forgot it. A default would have hidden this.', { n: { s: 'bad' }, sw: { s: 'bad', sub: 'does not cover all' }, code: { s: 'bad' } }, { go: [['n', 'sw', '✗', 'bad']] }),
], ['n']);
const gate = (y0, rows) => Object.fromEntries(rows.map((r, i) => ['c' + i, box(r[0], 770, y0 + i * 95, r[1], 270)]));
const patSw = scene({ code: code(20, 60, 470, 'String d = switch (o) {\n  case Integer i -> "int " + i;\n  case String s  -> "text " + s.length();\n  default        -> "other";\n};'), o: v('o', '"hello"', 560, 80, 90), ...gate(165, [['case Integer i', 'is it an Integer?'], ['case String s', 'is it a String?'], ['default', 'everything else']]), d: v('d', '–', 250, 330, 150) }, [
  b(0, 'o may be any object. The cases are tried from top to bottom.'),
  b(1, 'Is "hello" an Integer? No, next case.', { c0: { s: 'bad' } }, { go: [['o', 'c0', '"hello"', 'bad']] }),
  b(2, 'Is it a String? Yes: test, cast and new variable s in one step.', { c1: { s: 'good' } }, { go: [['c0', 'c1', '"hello"']] }),
  b(2, 's is already a String, so s.length() just works.', { d: { v: '"text 5"', s: 'good' } }, { go: [['c1', 'd', 'text 5']] }),
  b(0, 'Next object: 2.5, a Double.', { o: { v: 2.5 }, c0: { s: '' }, c1: { s: '' }, d: { v: '–', s: '' } }),
  b(1, 'Not an Integer …', { c0: { s: 'bad' } }, { go: [['o', 'c0', '2.5', 'bad']] }),
  b(2, '… not a String …', { c1: { s: 'bad' } }, { go: [['c0', 'c1', '2.5', 'bad']] }),
  b(3, '… so default answers.', { c2: { s: 'good' }, d: { v: '"other"', s: 'good' } }, { go: [['c1', 'c2', '2.5']] }),
]);
const guards = scene({ code: code(20, 60, 460, 'switch (o) {\n  case null                   -> "missing";\n  case Integer i when i > 100 -> "big";\n  case Integer i              -> "small";\n  default                     -> "other";\n}'), o: v('o', 500, 560, 80), ...gate(150, [['case null', '"missing"'], ['Integer i when i > 100', '"big"'], ['case Integer i', '"small"'], ['default', '"other"']]) }, [
  b(0, 'o = 500'),
  b(2, 'It is an Integer and 500 > 100: the guard lets it in.', { c1: { s: 'good' } }, { go: [['o', 'c1', '500']] }),
  b(0, 'o = 7', { o: { v: 7 }, c1: { s: '' } }),
  b(2, 'An Integer too, but the guard says no: 7 > 100 is false.', { c1: { s: 'bad' } }, { go: [['o', 'c1', '7', 'bad']] }),
  b(3, 'The next case takes every other Integer.', { c2: { s: 'good' } }, { go: [['c1', 'c2', '7']] }),
  b(1, 'o = null: with a case null there is no NullPointerException.', { o: { v: 'null' }, c1: { s: '' }, c2: { s: '' }, c0: { s: 'good' } }, { go: [['o', 'c0', 'null']] }),
  b(3, 'Order matters: put the guarded case before the general one.', { c0: { s: '' }, c1: { s: 'hot' }, c2: { s: 'hot' } }),
]);
const sealed = scene({ code: code(20, 60, 470, 'sealed interface Shape\n    permits Circle, Square {}\n\ndouble area = switch (shape) {\n  case Circle(var r) -> Math.PI * r * r;\n  case Square(var s) -> s * s;\n};'), obj: frame('Circle', [['r', '2.0']], 640, 110, 160), r: v('r', '–', 640, 250), area: v('area', '–', 860, 250, 120), t: tag('Circle and Square are the only shapes', 740, 350) }, [
  b(1, 'sealed: the compiler knows the complete list of shapes.'),
  b(3, 'A Circle with r = 2.0 arrives.', { obj: { s: 'hot' } }),
  b(4, 'The record pattern opens the object and takes r out.', { r: { v: '2.0', s: 'good' } }, { go: [['obj', 'r', '2.0']] }),
  b(4, 'π · 2 · 2', { area: { v: '12.566…', s: 'good' } }, { go: [['r', 'area', 'π r²']] }),
  b(3, 'Next: a Square with s = 3.0.', { obj: { l: 'Square', rows: [['s', '3.0']] }, r: { l: 's', v: '–', s: '' }, area: { v: '–', s: '' } }),
  b(5, 'The other pattern fits.', { r: { v: '3.0', s: 'good' }, area: { v: '9.0', s: 'good' } }, { go: [['obj', 'r', '3.0'], ['r', 'area', 's²']] }),
  b(1, 'Both shapes are covered, so no default is needed. A new shape would be a compile error.', { t: { s: 'good' } }),
]);
const matX = c => 330 + c * 150, matY = r => 170 + r * 70;
const matrix = {}; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) matrix[`m${r}${c}`] = { k: 'cell', x: matX(c), y: matY(r), w: 130, h: 50, v: '✓' };
const trade = scene({ ...matrix, h0: tag('area()', matX(0), 120), h1: tag('draw()', matX(1), 120), h2: tag('export()', matX(2), 120, 'hot'), r0: tag('Circle', 200, matY(0)), r1: tag('Square', 200, matY(1)), r2: tag('Triangle', 200, matY(2), 'hot'), vm: box('virtual methods', 860, 190, 'one class = one row', 200, 'layers'), ps: box('pattern switch', 860, 310, 'one switch = one column', 200, 'filter') }, [
  b(null, 'Types are the rows, operations are the columns. Every cell needs code somewhere.'),
  b(null, 'Virtual methods keep a row together: a class holds all its operations.', { vm: { s: 'good' }, m00: { s: 'good' }, m01: { s: 'good' } }),
  b(null, 'So a new type is easy: write one new class.', { m00: { s: '' }, m01: { s: '' }, m20: { s: 'good' }, m21: { s: 'good' } }, { add: ['r2', 'm20', 'm21'] }),
  b(null, 'A pattern switch keeps a column together: one method handles all types.', { vm: { s: '' }, ps: { s: 'good' }, m20: { s: '' }, m21: { s: '' }, m01: { s: 'good' }, m11: { s: 'good' } }),
  b(null, 'So a new operation is easy: write one new switch.', { m01: { s: '' }, m11: { s: '' }, m02: { s: 'good' }, m12: { s: 'good' }, m22: { s: 'good' } }, { add: ['h2', 'm02', 'm12', 'm22'] }),
  b(null, 'Many new types: use methods. A fixed set of types and many operations: use a switch.', { vm: { s: 'good' } }),
], ['r2', 'h2', 'm20', 'm21', 'm02', 'm12', 'm22']);
const refactor = scene({ code: code(180, 40, 640, 'String label;\nswitch (status) {\n  case 1: label = "new"; break;\n  case 2: label = "active"; break;\n  default: label = "closed";\n}\nreturn label;'), s: v('lines', 7, 260, 330), t: tag('classic: 2 breaks, 3 assignments', 560, 330) }, [
  b(2, 'The old form repeats itself: assign, break, assign, break.', { code: { s: 'hot' } }),
  b(1, 'Step 1: arrows. The breaks disappear.', { code: { lines: ['String label;', 'switch (status) {', '  case 1 -> label = "new";', '  case 2 -> label = "active";', '  default -> label = "closed";', '}', 'return label;'] }, t: { t: 'arrows: 0 breaks, 3 assignments' } }),
  b(0, 'Step 2: make it an expression. The assignments disappear too.', { code: { y: 107, lines: ['return switch (status) {', '  case 1 -> "new";', '  case 2 -> "active";', '  default -> "closed";', '};'] }, s: { v: 5 }, t: { t: 'expression: one value comes out' } }),
  b(3, 'Step 3: an enum instead of numbers. No default, and the compiler checks completeness.', { code: { lines: ['return switch (status) {', '  case NEW    -> "new";', '  case ACTIVE -> "active";', '  case CLOSED -> "closed";', '};'] }, t: { t: 'enum: a missing case is a compile error', s: 'good' }, s: { s: 'good' } }),
]);

/* ---------- methods-params ---------- */
const MF = (rows, y = 130) => frame('main', rows, 590, y, 200), CF = (name, rows, y = 300) => frame(name, rows, 590, y, 200);
const obj = (l, rows, y = 215) => frame(l, rows, 870, y, 170);
const byValue = scene({ code: code(20, 60, 440, 'int n = 5;\nPoint p = new Point(1, 2);\nchange(n, p);\n\nvoid change(int n, Point p) {\n  n = 6;\n  p.x = 100;\n}'), m: MF([['n', '5'], ['p', '→']]), o: obj('Point#1', [['x', '1'], ['y', '2']]), c: CF('change', [['n', '5'], ['p', '→']]) }, [
  b(0, 'main has two variables: n holds the number 5 itself.'),
  b(1, 'p holds a reference: an arrow to the object on the heap.', {}, { f: [['m', 'o', 'good', 'p']] }),
  b(2, 'The call copies both values into a new frame: the 5 and the arrow.', {}, { add: ['c'], go: [['m', 'c', '5 and →']] }),
  b(4, 'Two frames, two arrows, but only one object.', { o: { s: 'hot' } }, { f: [['m', 'o', 'good', 'p'], ['c', 'o', 'acc2', 'p']] }),
  b(5, 'n = 6 changes only the copy.', { c: { rows: [['n', '6', 'bad'], ['p', '→']] }, o: { s: '' } }),
  b(6, 'p.x = 100 follows the arrow and changes the shared object.', { o: { rows: [['x', '100', 'good'], ['y', '2']], s: 'good' } }, { go: [['c', 'o', 'x = 100', 'acc2']] }),
  b(3, 'Back in main: n is still 5, but p.x is 100.', { m: { s: 'good' } }, { hide: ['c'], f: [['m', 'o', 'good', 'p']] }),
], ['c']);
const three = scene({ code: code(20, 40, 440, 'inc(count);      // count++ inside\naddTo(list);     // list.add("x")\nreplace(list);   // list = new …'), m: MF([['count', '5'], ['list', '→']]), o: obj('ArrayList#1', [['size', '0']], 130), c: CF('inc', [['count', '5']]), o2: obj('ArrayList#2', [['size', '0']], 300) }, [
  b(-1, 'main has a number and a list. Which of these calls can change them?', {}, { f: [['m', 'o', 'good', 'list']] }),
  b(0, 'inc gets a copy of 5 …', {}, { add: ['c'], go: [['m', 'c', '5']] }),
  b(0, '… and makes it 6. main still has 5: no effect.', { c: { rows: [['count', '6', 'bad']] }, code: { s: 'bad' } }),
  b(1, 'addTo gets a copy of the arrow, to the same list …', { c: { l: 'addTo', rows: [['list', '→']] } }, { f: [['m', 'o', 'good', 'list'], ['c', 'o', 'acc2', 'list']], go: [['m', 'c', '→']] }),
  b(1, '… and adds "x" there. main sees it.', { o: { rows: [['size', '1', 'good']], s: 'good' } }, { go: [['c', 'o', '"x"', 'acc2']] }),
  b(2, 'replace points its own arrow at a new list. main’s arrow does not move.', { c: { l: 'replace' }, o: { s: '' }, o2: { s: 'bad' }, code: { s: 'bad' } }, { add: ['o2'], f: [['m', 'o', 'good', 'list'], ['c', 'o2', 'acc2', 'list']] }),
  b(-1, 'A method can change an object you both point to, never your variables.', { m: { s: 'good' } }, { hide: ['c', 'o2'], f: [['m', 'o', 'good', 'list']] }),
], ['c', 'o2']);
const prim = scene({ code: code(20, 60, 440, 'int count = 5;\nincrement(count);\nprint(count);\n\nvoid increment(int n) {\n  n++;\n}'), m: MF([['count', '5']]), c: CF('increment', [['n', '5']], 270), out: out(870, 200, 160, 2) }, [
  b(0, 'count is 5.'),
  b(1, 'The call copies the 5 into the parameter n.', {}, { add: ['c'], go: [['m', 'c', '5']] }),
  b(5, 'n++ makes the copy 6.', { c: { rows: [['n', '6', 'bad']] } }),
  b(6, 'The method ends. Its frame disappears, and the 6 with it.', {}, { hide: ['c'] }),
  b(2, 'count was never touched: prints 5.', { m: { s: 'good' }, out: { lines: ['5'] } }, { go: [['m', 'out', '5']] }),
], ['c']);
const mutate = scene({ code: code(20, 60, 440, 'List<String> list = new ArrayList<>();\naddItem(list);\nprint(list.size());\n\nvoid addItem(List<String> list) {\n  list.add("x");\n}'), m: MF([['list', '→']]), o: obj('ArrayList#1', [['size', '0']], 200), c: CF('addItem', [['list', '→']], 270), out: out(870, 380, 160, 2) }, [
  b(0, 'main holds an arrow to an empty list.', {}, { f: [['m', 'o', 'good']] }),
  b(1, 'The call copies the arrow, not the list.', {}, { add: ['c'], go: [['m', 'c', '→']], f: [['m', 'o', 'good'], ['c', 'o', 'acc2']] }),
  b(5, 'add works on the one shared list.', { o: { rows: [['0', '"x"', 'good'], ['size', '1', 'good']] } }, { go: [['c', 'o', '"x"', 'acc2']] }),
  b(6, 'The frame disappears. The list stays, with the new element.', {}, { hide: ['c'], f: [['m', 'o', 'good']] }),
  b(2, 'main follows its own arrow and sees size 1.', { m: { s: 'good' }, out: { lines: ['1'] } }, { go: [['o', 'out', '1']] }),
], ['c']);
const swap = scene({ code: code(20, 60, 440, 'swap(a, b);\n\nvoid swap(Point a, Point b) {\n  Point t = a;\n  a = b;\n  b = t;\n}'), m: MF([['a', '→ P#1'], ['b', '→ P#2']], 110), p1: obj('Point#1', [['x', '1']], 110), p2: obj('Point#2', [['x', '2']], 330), c: CF('swap', [['a', '→ P#1'], ['b', '→ P#2'], ['t', '–']], 330) }, [
  b(0, 'Can a method swap two of the caller’s variables?', {}, { f: [['m', 'p1', 'good', 'a'], ['m', 'p2', 'good', 'b']] }),
  b(2, 'swap receives copies of both arrows.', {}, { add: ['c'], go: [['m', 'c', '→ →']] }),
  b(3, 't = a', { c: { rows: [['a', '→ P#1'], ['b', '→ P#2'], ['t', '→ P#1']] } }),
  b(4, 'a = b: the local a now points to P#2.', { c: { rows: [['a', '→ P#2'], ['b', '→ P#2'], ['t', '→ P#1']] } }),
  b(5, 'b = t: swapped, but only in this frame.', { c: { rows: [['a', '→ P#2', 'bad'], ['b', '→ P#1', 'bad'], ['t', '→ P#1']] } }),
  b(6, 'The frame is gone, and the swap with it.', {}, { hide: ['c'] }),
  b(0, 'main’s arrows never moved. Real pass-by-reference would have swapped them.', { m: { s: 'good' } }),
], ['c']);
const anatomy = scene({ code: code(130, 60, 740, 'public static <T> List<T> repeat(T item, int times) throws IOException'), a: box('modifiers', 150, 260, 'public static', 160), t: box('type parameter', 330, 260, '<T>', 150), r: box('return type', 500, 260, 'List<T>', 150), n: box('signature', 670, 260, 'repeat(T, int)', 160), e: box('exceptions', 850, 260, 'throws …', 150), q: tag('two methods in a class may not have the same signature', 500, 380) }, [
  b(0, 'Read a declaration from left to right. Modifiers: who may call it, and does it need an object?', { a: { s: 'good' } }, { go: [['code', 'a', 'public static']] }),
  b(0, 'The type parameter: T stands for any type.', { t: { s: 'good' } }, { go: [['code', 't', '<T>']] }),
  b(0, 'What comes back.', { r: { s: 'good' } }, { go: [['code', 'r', 'List<T>']] }),
  b(0, 'Name plus parameter types: only this part is the signature.', { n: { s: 'hot' } }, { go: [['code', 'n', 'repeat(T, int)', 'warn']] }),
  b(0, 'Which checked exceptions callers must handle.', { e: { s: 'good' } }, { go: [['code', 'e', 'throws']] }),
  b(-1, 'Return type, parameter names and throws are not part of the signature.', { a: { s: 'dim' }, t: { s: 'dim' }, r: { s: 'dim' }, e: { s: 'dim' }, q: { s: 'hot' } }),
]);
const finalP = scene({ code: code(20, 80, 440, 'void m(final List<String> items) {\n  items.add("x");\n  items = null;\n}'), m: CF('m', [['items 🔒', '→']], 140), o: obj('ArrayList#1', [['size', '0']], 140), t: tag('', 720, 270) }, [
  b(0, 'final locks the variable: the arrow in this frame.', { m: { s: 'hot' } }, { f: [['m', 'o', 'good', 'items']] }),
  b(1, 'The object behind the arrow is not locked: add works.', { o: { rows: [['size', '1', 'good']], s: 'good' }, t: { t: 'items.add("x") ✓', s: 'good' }, m: { s: '' } }, { go: [['m', 'o', '"x"']] }),
  b(2, 'Moving the arrow is a compile error.', { code: { s: 'bad' }, m: { s: 'bad' }, o: { s: '' }, t: { t: 'cannot assign a value to final variable items', s: 'bad' } }),
  b(-1, 'final protects the variable, never the contents.', { m: { s: 'hot' } }),
]);
const many = scene({ code: code(20, 60, 450, 'record MinMax(int min, int max) {}\n\nstatic MinMax minMax(int[] a) {\n  int lo = a[0], hi = a[0];\n  for (int x : a) { … }\n  return new MinMax(lo, hi);\n}'), ...cells('a', [7, 2, 9, 4], 560, 90), p: ptr('x', 560, 137), lo: v('lo', 7, 570, 230), hi: v('hi', 7, 690, 230), r: frame('MinMax', [['min', '–'], ['max', '–']], 880, 260, 160) }, [
  b(3, 'A method returns one thing. Here we need two answers.'),
  b(4, '7: nothing changes.', { a0: { s: 'hot' } }, { t: 1300 }),
  b(4, '2 is smaller: lo = 2.', { p: { x: 620 }, a0: { s: '' }, a1: { s: 'hot' }, lo: { v: 2 } }, { go: [['a1', 'lo', '2']] }),
  b(4, '9 is larger: hi = 9.', { p: { x: 680 }, a1: { s: '' }, a2: { s: 'hot' }, hi: { v: 9 } }, { go: [['a2', 'hi', '9']] }),
  b(4, '4: nothing changes.', { p: { x: 740 }, a2: { s: '' }, a3: { s: 'hot' } }, { t: 1300 }),
  b(5, 'Pack both values into one record and return it.', { a3: { s: '' }, r: { rows: [['min', '2', 'good'], ['max', '9', 'good']], s: 'good' } }, { go: [['lo', 'r', '2'], ['hi', 'r', '9']] }),
  b(0, 'The caller reads r.min() and r.max(): one object, two named results.'),
]);
const validate = scene({ code: code(20, 60, 460, 'User(String name, int age) {\n  this.name = requireNonNull(name, "name");\n  if (age < 0)\n    throw new IllegalArgumentException("age");\n  this.age = age;\n}'), in: v('arguments', '"Ann", 30', 570, 100, 130), g: box('checks', 740, 220, 'at the entrance', 160, 'shield'), ok: box('valid User', 910, 110, '', 140, 'check'), no: box('exception', 910, 340, 'right here', 140, 'x') }, [
  b(0, 'Good arguments: "Ann", 30.', {}, { go: [['in', 'g', '"Ann", 30']] }),
  b(4, 'All checks pass, and the object is created.', { ok: { s: 'good' }, g: { s: 'good' } }, { go: [['g', 'ok', '✓']] }),
  b(0, 'Now null as the name.', { in: { v: 'null, 30' }, ok: { s: '' }, g: { s: '' } }, { go: [['in', 'g', 'null', 'bad']] }),
  b(1, 'requireNonNull throws at once, with the parameter’s name.', { no: { s: 'bad', sub: 'NPE: name' }, code: { s: 'bad' } }, { go: [['g', 'no', 'NPE', 'bad']] }),
  b(0, 'And a negative age.', { in: { v: '"Ann", -1' }, no: { s: '', sub: 'right here' } }, { go: [['in', 'g', '-1', 'bad']] }),
  b(3, 'Fail at the door, where the mistake is, not hours later somewhere else.', { no: { s: 'bad', sub: 'IAE: age' }, code: { s: 'bad' } }, { go: [['g', 'no', 'IAE', 'bad']] }),
]);
const defensive = scene({ code: code(20, 60, 450, 'Order(List<String> items) {\n  this.items = items;\n}\n// caller, later:\nitems.clear();'), m: MF([['items', '→']], 110), o: obj('ArrayList#1', [['size', '3']], 110), r: frame('Order', [['items', '→']], 590, 330, 200), o2: obj('immutable copy', [['size', '3']], 330) }, [
  b(1, 'The constructor stores the caller’s arrow. Both now share one list.', {}, { f: [['m', 'o', 'good', 'items'], ['r', 'o', 'bad', 'items']] }),
  b(4, 'The caller clears “its” list …', { o: { rows: [['size', '0', 'bad']], s: 'bad' }, code: { s: 'bad' } }, { go: [['m', 'o', 'clear()', 'bad']] }),
  b(4, '… and the order is suddenly empty.', { r: { s: 'bad' }, code: { s: 'bad' } }),
  b(1, 'Better: this.items = List.copyOf(items).', { code: { lines: ['Order(List<String> items) {', '  this.items = List.copyOf(items);', '}', '// caller, later:', 'items.clear();'], s: 'good' }, o: { rows: [['size', '3']], s: '' }, r: { s: 'good' } }, { add: ['o2'], f: [['m', 'o', 'good', 'items'], ['r', 'o2', 'good', 'items']], go: [['o', 'o2', 'copy']] }),
  b(4, 'Now clear() empties only the caller’s list. The order keeps its three items.', { o: { rows: [['size', '0']] }, o2: { s: 'good' } }, { go: [['m', 'o', 'clear()', 'warn']] }),
], ['o2']);

/* ---------- overloading-resolution ---------- */
const PH = { arg: v('argument', 5, 90, 230, 110), p1: box('phase 1', 300, 110, 'exact, widening', 180), p2: box('phase 2', 540, 110, 'boxing allowed', 180), p3: box('phase 3', 780, 110, 'varargs allowed', 180) };
const phases = scene({ ...PH, call: code(20, 20, 200, 'f(5)'), l: box('f(long)', 300, 330, 'int → long', 160), i: box('f(Integer)', 540, 330, 'int → Integer', 160), va: box('f(int...)', 780, 330, 'int → int[]', 160), t: tag('', 500, 450) }, [
  b(null, 'f(5), with three candidates. javac searches in three phases and stops at the first hit.', { arg: { y: 200 } }, { f: [['p1', 'p2', 'dim', 'none? next'], ['p2', 'p3', 'dim', 'none? next']] }),
  b(null, 'Phase 1: may the int only be widened? f(long) fits.', { p1: { s: 'good' }, l: { s: 'good' } }, { go: [['p1', 'l', 'int → long']] }),
  b(null, 'Found: phases 2 and 3 never happen. f(Integer) looks closer, but boxing comes later.', { p2: { s: 'dim' }, p3: { s: 'dim' }, i: { s: 'dim' }, va: { s: 'dim' }, t: { t: 'f(5) calls f(long)', s: 'good' } }),
  b(null, 'Without f(long), phase 1 finds nothing …', { l: { s: '' }, p1: { s: 'bad' }, p2: { s: '' }, i: { s: '' }, t: { t: '' } }, { hide: ['l'], go: [['p1', 'p2', 'no match', 'bad']] }),
  b(null, '… and phase 2 boxes the 5: f(Integer).', { p2: { s: 'good' }, i: { s: 'good' }, t: { t: 'f(5) calls f(Integer)', s: 'good' } }, { go: [['p2', 'i', 'boxing']] }),
  b(null, 'Without that one too, varargs is the last resort.', { p2: { s: 'bad' }, p3: { s: 'good' }, va: { s: 'good' }, t: { t: 'f(5) calls f(int...)', s: 'good' } }, { hide: ['i'], go: [['p2', 'p3', 'no match', 'bad'], ['p3', 'va', 'new int[] {5}']] }),
]);
const which = scene({ call: v('call', 'print(5)', 120, 230, 130), a: box('print(long)', 500, 70, 'widening', 200), c: box('print(Integer)', 500, 175, 'boxing', 200), d: box('print(Object)', 500, 280, 'boxing + supertype', 200), e: box('print(int...)', 500, 385, 'varargs', 200), r: box('chosen', 830, 230, '', 180, 'check') }, [
  b(null, 'Four methods with the same name. All of them could take a 5.', {}, { go: [['call', 'a', '5'], ['call', 'c', '5'], ['call', 'd', '5'], ['call', 'e', '5']], t: 3000 }),
  b(null, 'Varargs is always last.', { e: { s: 'dim' } }),
  b(null, 'Boxing comes after widening.', { c: { s: 'dim' }, d: { s: 'dim' } }),
  b(null, 'So print(long) wins: widening beats boxing beats varargs.', { a: { s: 'good' }, r: { s: 'good', sub: 'print(long)' } }, { go: [['a', 'r', '5L']] }),
]);
const overVs = scene({ code: code(20, 60, 440, 'Math.max(1, 2)       // max(int, int)\nMath.max(1, 2L)      // max(long, long)\nMath.max(1, 2.5)     // max(double, double)'), ja: box('javac', 600, 90, 'reads the types', 150, 'gear'), i: box('max(int, int)', 860, 90, '', 190), l: box('max(long, long)', 860, 190, '', 190), d: box('max(double, double)', 860, 290, '', 190), t: tag('overloading: the compiler picks, before the program runs', 640, 400) }, [
  b(0, 'Two ints: the int version.', { i: { s: 'good' } }, { go: [['ja', 'i', '1, 2']] }),
  b(1, 'An int and a long: the 1 is widened to 1L.', { i: { s: '' }, l: { s: 'good' } }, { go: [['ja', 'l', '1L, 2L']] }),
  b(2, 'An int and a double: the 1 becomes 1.0.', { l: { s: '' }, d: { s: 'good' } }, { go: [['ja', 'd', '1.0, 2.5']] }),
  b(-1, 'Overloading is decided at compile time from the types. Overriding is decided at run time from the object.', { t: { s: 'hot' }, d: { s: '' } }),
]);
const ladder = ['byte', 'short', 'int', 'long', 'float', 'double'];
const widen = scene({ ...Object.fromEntries(ladder.map((t, i) => ['t' + i, box(t, 95 + i * 162, 300 - i * 35, '', 110)])), ch: box('char', 257, 400, '', 110), t: tag('widening goes up this ladder, never down', 500, 60) }, [
  b(null, 'In phase 1 a value may climb to a larger type by itself.', {}, { f: ladder.slice(1).map((_, i) => ['t' + i, 't' + (i + 1)]).concat([['ch', 't2']]) }),
  b(null, 'An int argument fits a long parameter …', { t2: { s: 'good' }, t3: { s: 'good' } }, { go: [['t2', 't3', '5']] }),
  b(null, '… or a float, or a double.', { t4: { s: 'good' }, t5: { s: 'good' } }, { go: [['t3', 't4', '5'], ['t4', 't5', '5']] }),
  b(null, 'char joins at int: f(\'A\') can call f(int) with 65.', { ch: { s: 'good' }, t3: { s: '' }, t4: { s: '' }, t5: { s: '' } }, { go: [['ch', 't2', '65']] }),
  b(null, 'Down never happens by itself: an int argument does not fit a short parameter.', { ch: { s: '' }, t1: { s: 'bad' } }, { go: [['t2', 't1', '✗ 5', 'bad']] }),
]);
const specific = scene({ code: code(20, 60, 420, 'f(null)   // f(Object), f(String)\n\ng(null)   // g(String), g(Integer)'), n: v('argument', 'null', 550, 100), o: box('Object', 770, 100, '', 150), s: box('String', 670, 270, '', 150), i: box('Integer', 870, 270, '', 150), t: tag('', 740, 390) }, [
  b(0, 'null fits every reference type, so both f methods match.', { o: { s: 'hot' }, s: { s: 'hot' }, i: { s: 'dim' } }, { f: [['s', 'o', 'dim', 'is an'], ['i', 'o', 'dim', 'is an']] }),
  b(0, 'Every String is an Object, so String is more specific. It wins.', { o: { s: '' }, s: { s: 'good' }, t: { t: 'f(String)', s: 'good' } }, { go: [['n', 's', 'null']] }),
  b(2, 'g(String) and g(Integer) both match too …', { s: { s: 'hot' }, i: { s: 'hot' }, t: { t: '' } }, { go: [['n', 's', 'null'], ['n', 'i', 'null']] }),
  b(2, '… but neither type is a kind of the other. The compiler gives up.', { s: { s: 'bad' }, i: { s: 'bad' }, code: { s: 'bad' }, t: { t: 'error: reference to g is ambiguous', s: 'bad' } }),
  b(2, 'A cast decides: g((String) null).', { s: { s: 'good' }, i: { s: 'dim' }, t: { t: 'g((String) null) ✓', s: 'good' } }),
]);
const boxing = scene({ code: code(20, 60, 420, 'f(5);   // f(Object), f(Long)'), a: v('int', 5, 560, 110), b: box('Integer', 730, 110, 'boxed', 140), o: box('Object', 900, 110, 'supertype', 140), l: box('Long', 730, 300, 'another class', 140), t: tag('', 730, 420) }, [
  b(0, 'Phase 1 finds nothing: an int is not an object.'),
  b(0, 'Phase 2 puts the 5 into its own box: Integer.', { b: { s: 'good' } }, { go: [['a', 'b', '5']] }),
  b(0, 'An Integer is an Object: f(Object) fits.', { o: { s: 'good' } }, { go: [['b', 'o', 'Integer 5']] }),
  b(0, 'But an Integer is not a Long, and Java does not widen and box in one step.', { l: { s: 'bad' }, code: { s: 'hot' } }, { go: [['a', 'l', '✗ 5', 'bad']] }),
  b(0, 'So f(5) calls f(Object).', { t: { t: 'boxing only into the matching wrapper', s: 'hot' } }),
]);
const varLast = scene({ code: code(20, 60, 420, 'f(1, 2);      // f(int, int), f(int...)\nf(1, 2, 3);'), two: box('f(int, int)', 640, 100, 'fixed', 170), va: box('f(int...)', 860, 100, 'any number', 170), ...cells('a', [1, 2, 3], 800, 260), t: tag('int[] built for this call', 860, 320) }, [
  b(0, 'Two arguments: the fixed method fits in phase 1. No array is built.', { two: { s: 'good' }, va: { s: 'dim' } }, { go: [['code', 'two', '1, 2']] }),
  b(1, 'Three arguments: no fixed method fits.', { two: { s: 'bad' }, va: { s: '' } }),
  b(1, 'Only now varargs is tried …', { va: { s: 'good' }, two: { s: 'dim' } }, { go: [['code', 'va', '1, 2, 3']] }),
  b(1, '… and the caller packs the values into a new array.', {}, { add: ['a0', 'a1', 'a2', 't'] }),
], ['a0', 'a1', 'a2', 't']);
const statics = scene({ code: code(20, 60, 420, 'Object x = "hello";\nshow(x);\nshow((String) x);'), x: v('x (type Object)', '→', 580, 90, 140), s: box('"hello"', 860, 90, 'a String object', 170), j: box('javac', 580, 250, 'sees only the type', 170, 'eye'), so: box('show(Object)', 860, 220, '', 170), ss: box('show(String)', 860, 330, '', 170) }, [
  b(0, 'The variable has the type Object. The object behind it is a String.', {}, { f: [['x', 's', 'good', 'refers to']] }),
  b(1, 'The compiler chooses the overload. It does not know the object, only the type of x …', { j: { s: 'hot' } }, { go: [['x', 'j', 'Object', 'warn']] }),
  b(1, '… so it picks show(Object), although a String will be there.', { so: { s: 'good' } }, { go: [['j', 'so', 'Object']] }),
  b(2, 'A cast changes the type the compiler sees.', { so: { s: '' }, ss: { s: 'good' } }, { go: [['j', 'ss', 'String']] }),
]);
const remove = scene({ code: code(20, 60, 440, 'List<Integer> xs = [10, 20, 30]\nxs.remove(1);\nxs.remove(Integer.valueOf(10));'), ...cells('e', [10, 20, 30], 620, 120, { w: 60, gap: 12 }), t: tag('', 700, 230) }, [
  b(0, 'A list of numbers. What does remove(1) remove?'),
  b(1, '1 is an int, so remove(int index) fits exactly.', { e1: { s: 'bad' }, t: { t: 'remove(int index)', s: 'hot' } }),
  b(1, 'It removes the element at index 1: the 20.', { e2: { x: 692, i: 1 } }, { hide: ['e1'] }),
  b(2, 'An Integer object matches remove(Object) instead.', { e0: { s: 'bad' }, t: { t: 'remove(Object o)', s: 'hot' } }),
  b(2, 'That searches for the value 10 and removes it. Left: 30.', { e2: { x: 620, i: 0, s: 'good' } }, { hide: ['e0'] }),
]);

/* ---------- varargs-recursion ---------- */
const varg = scene({ code: code(20, 60, 440, 'sum(1, 2, 3);\nsum();\nsum(arr);\n\nstatic int sum(int... xs) { … }'), ...cells('a', [1, 2, 3], 600, 110), xs: v('xs', '–', 660, 300), t: tag('', 660, 190), mine: v('arr', 'int[4]', 860, 110, 110) }, [
  b(0, 'Three separate arguments …', { t: { t: 'new int[] {1, 2, 3}' } }, { add: ['a0', 'a1', 'a2'] }),
  b(4, '… arrive as one array. The compiler builds it at the call.', { xs: { v: 'length 3', s: 'good' } }, { go: [['a1', 'xs', 'int[3]']] }),
  b(1, 'No arguments: an empty array, never null.', { xs: { v: 'length 0' }, t: { t: 'new int[0]' } }, { hide: ['a0', 'a1', 'a2'] }),
  b(2, 'An array as the argument is passed on as it is. Nothing is copied.', { xs: { v: 'arr itself', s: 'hot' }, t: { t: '' } }, { add: ['mine'], go: [['mine', 'xs', '→']] }),
  b(4, 'Inside the method, xs is simply an int[].', { xs: { s: 'good' } }),
], ['a0', 'a1', 'a2', 'mine']);
const nulls = scene({ code: code(20, 60, 440, 'static void f(Object... xs)\n\nf("a", "b");\nf(new String[2]);\nf(new int[2]);\nf(null);'), x: v('xs.length', '–', 720, 110, 130), t: tag('', 720, 200) }, [
  b(2, 'Two arguments: an array with 2 elements.', { x: { v: 2, s: 'good' }, t: { t: '{"a", "b"}' } }),
  b(3, 'A String[] already is an Object[]: it is passed on. Length 2.', { x: { v: 2 }, t: { t: 'the String[] itself' } }),
  b(4, 'An int[] is not an Object[]. It becomes one single element: length 1!', { x: { v: 1, s: 'hot' }, t: { t: '{ int[2] }', s: 'hot' } }),
  b(5, 'null is taken as the array itself: xs is null, and xs.length throws a NullPointerException.', { x: { v: '✗', s: 'bad' }, t: { t: 'xs == null', s: 'bad' }, code: { s: 'bad' } }),
]);
const fy = d => 460 - d * 78, fr = (n) => ({ k: 'frame', l: `fact(${n})`, rows: [['n', String(n)]], x: 640, y: fy(3 - n), w: 200 });
const fact = scene({ code: code(20, 60, 430, 'static long fact(int n) {\n  if (n == 0) return 1;\n  return n * fact(n - 1);\n}'), f3: fr(3), f2: fr(2), f1: fr(1), f0: fr(0), r: v('result', '–', 880, 460, 110), t: tag('call stack', 640, 170), w: tag('', 880, 225) }, [
  b(2, 'fact(3) needs fact(2) first. It waits.', { f3: { rows: [['n', '3'], ['3 * ?', 'waits', '']], y: 449 } }, { add: ['f3'] }),
  b(2, 'fact(2) needs fact(1). It waits too.', { f3: { rows: [['n', '3']], y: 460 } }, { add: ['f2'], go: [['f3', 'f2', 'n = 2', 'acc2']] }),
  b(2, 'fact(1) needs fact(0). Every call gets its own frame with its own n.', {}, { add: ['f1'], go: [['f2', 'f1', 'n = 1', 'acc2']] }),
  b(1, 'fact(0) is the base case: it answers without another call.', { f0: { s: 'good' }, w: { t: 'base case: 1', s: 'good' } }, { add: ['f0'], go: [['f1', 'f0', 'n = 0', 'acc2']] }),
  b(2, 'Now the answers travel back: 1 · 1 = 1.', { f1: { s: 'good' }, w: { t: '' } }, { hide: ['f0'], go: [['f0', 'f1', '1']] }),
  b(2, '2 · 1 = 2', { f2: { s: 'good' } }, { hide: ['f1'], go: [['f1', 'f2', '1']] }),
  b(2, '3 · 2 = 6', { f3: { s: 'good' } }, { hide: ['f2'], go: [['f2', 'f3', '2']] }),
  b(-1, 'The stack is empty again and the result is 6.', { r: { v: 6, s: 'good' } }, { go: [['f3', 'r', '6']] }),
], ['f3', 'f2', 'f1', 'f0']);
const pile = Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['s' + i, { k: 'cell', x: 680, y: 470 - i * 42, w: 240, h: 36, v: i < 8 ? `loop(${i + 1})` : 'loop(…)' }]));
const sof = scene({ code: code(20, 80, 430, 'static void loop(int n) {\n  loop(n + 1);   // no base case\n}'), ...pile, lim: tag('— end of the stack (-Xss, often 1 MB) —', 680, 95, 'hot'), t: tag('', 230, 270) }, [
  b(1, 'Without a base case, every call makes another call.', {}, { add: ['s0'] }),
  ...[1, 2, 3, 4, 5, 6, 7].map(i => b(1, i < 4 ? 'Each one leaves a frame on the stack, and none of them ever returns.' : 'The frames pile up towards the limit …', {}, { add: ['s' + i], t: i === 1 ? 2200 : 650 })),
  b(1, 'No room for one more frame: StackOverflowError, after thousands of calls in reality.', { s8: { s: 'bad' }, code: { s: 'bad' }, lim: { s: 'bad' }, t: { t: '✗ StackOverflowError', s: 'bad' } }, { add: ['s8'] }),
], Object.keys(pile));
const tail = (i, n, acc) => ({ k: 'cell', x: 600, y: 440 - i * 54, w: 200, h: 44, v: `loop(${n}, ${acc})` });
const noTco = scene({ code: code(20, 60, 430, 'long loop(int n, long acc) {\n  if (n == 0) return acc;\n  return loop(n - 1, acc * n);\n}\n\nwhile (n > 0) { acc *= n; n--; }'), t0: tail(0, 4, 1), t1: tail(1, 3, 4), t2: tail(2, 2, 12), t3: tail(3, 1, 24), t4: tail(4, 0, 24), n: v('n', 4, 850, 380), acc: v('acc', 1, 850, 450), a: tag('recursion: 5 frames', 600, 160), c: tag('loop: 1 frame', 850, 160) }, [
  b(2, 'The recursive call is the last thing the method does: a tail call.', {}, { add: ['t0', 'a'] }),
  b(2, 'The old frame has nothing left to do, but Java keeps it anyway.', {}, { add: ['t1'] }),
  b(2, 'Kotlin and Scala can turn this into a loop for you. javac does not.', {}, { add: ['t2'] }),
  b(1, 'Five calls, five frames.', { a: { s: 'bad' } }, { add: ['t3', 't4'] }),
  b(5, 'So write the loop yourself: two variables, one frame.', {}, { add: ['n', 'acc', 'c'] }),
  b(5, 'n = 3, acc = 4', { n: { v: 3 }, acc: { v: 4 } }, { t: 1000 }), b(5, 'n = 2, acc = 12', { n: { v: 2 }, acc: { v: 12 } }, { t: 1000 }), b(5, 'n = 1, acc = 24', { n: { v: 1 }, acc: { v: 24 } }, { t: 1000 }),
  b(5, 'n = 0: the same answer, 24, whatever the depth.', { n: { v: 0 }, acc: { v: 24, s: 'good' }, c: { s: 'good' } }),
], ['t0', 't1', 't2', 't3', 't4', 'n', 'acc', 'a', 'c']);
const nodeAt = (l, x, y) => ({ k: 'cell', x, y, v: l, w: 50 });
const toIter = scene({ code: code(20, 60, 450, 'Deque<Node> stack = new ArrayDeque<>();\nstack.push(root);\nwhile (!stack.isEmpty()) {\n  Node n = stack.pop();\n  visit(n);\n  for (Node c : n.children()) stack.push(c);\n}'), A: nodeAt('A', 640, 90), B: nodeAt('B', 560, 200), C: nodeAt('C', 720, 200), D: nodeAt('D', 560, 310), s: { ...out(880, 200, 150, 3, 'ArrayDeque (top last)') }, o: out(240, 380, 300, 1, 'VISITED') }, [
  b(1, 'Walk a tree without recursion: keep the open work in your own stack.', { s: { lines: ['A'] } }, { f: [['A', 'B', 'dim'], ['A', 'C', 'dim'], ['B', 'D', 'dim']], go: [['A', 's', 'A']] }),
  b(3, 'pop A and visit it.', { s: { lines: [] }, A: { s: 'good' }, o: { lines: ['A'] } }),
  b(5, 'push its children B and C.', { s: { lines: ['B', 'C'] } }, { go: [['B', 's', 'B'], ['C', 's', 'C']] }),
  b(3, 'The last one in is the first one out: C.', { s: { lines: ['B'] }, C: { s: 'good' }, o: { lines: ['A C'] } }),
  b(3, 'Then B …', { s: { lines: [] }, B: { s: 'good' }, o: { lines: ['A C B'] } }),
  b(5, '… and its child D.', { s: { lines: ['D'] } }, { go: [['D', 's', 'D']] }),
  b(3, 'pop D, visit it.', { s: { lines: [] }, D: { s: 'good' }, o: { lines: ['A C B D'] } }),
  b(2, 'The stack is empty: done. It lives on the heap, so depth is no problem.', { code: { s: 'hot' } }),
]);
const F = (id, n, x, y) => [id, { k: 'cell', x, y, w: 62, v: `f(${n})` }];
const tree = Object.fromEntries([F('a', 5, 640, 60), F('b1', 4, 500, 140), F('b2', 3, 800, 140), F('c1', 3, 400, 220), F('c2', 2, 580, 220), F('c3', 2, 740, 220), F('c4', 1, 860, 220), F('d1', 2, 330, 300), F('d2', 1, 450, 300)]);
const memo = scene({ ...tree, ...cells('m', [0, 1, '', '', '', ''], 410, 440, { w: 56, gap: 10 }), t: tag('memo', 340, 440), w: tag('fib(5) = fib(4) + fib(3)', 160, 60) }, [
  b(null, 'fib(5) asks for fib(4) and fib(3).', {}, { f: [['a', 'b1', 'dim'], ['a', 'b2', 'dim'], ['b1', 'c1', 'dim'], ['b1', 'c2', 'dim'], ['b2', 'c3', 'dim'], ['b2', 'c4', 'dim'], ['c1', 'd1', 'dim'], ['c1', 'd2', 'dim']] }),
  b(null, 'fib(3) is needed twice …', { b2: { s: 'bad' }, c1: { s: 'bad' } }),
  b(null, '… and fib(2) three times. The naive version computes them again every time.', { b2: { s: '' }, c1: { s: '' }, c2: { s: 'bad' }, c3: { s: 'bad' }, d1: { s: 'bad' } }),
  b(null, 'With a memo: compute fib(2) once and write it down.', { c2: { s: '' }, c3: { s: '' }, d1: { s: 'good' }, m2: { v: 1, s: 'good' } }, { go: [['d1', 'm2', '1']] }),
  b(null, 'fib(3) = 1 + 1 = 2. Write it down.', { c1: { s: 'good' }, m3: { v: 2, s: 'good' } }, { go: [['c1', 'm3', '2']] }),
  b(null, 'fib(4) needs fib(2): just look it up.', { c2: { s: 'hot' }, b1: { s: 'good' }, m4: { v: 3, s: 'good' } }, { go: [['m2', 'c2', '1', 'warn'], ['b1', 'm4', '3']] }),
  b(null, 'fib(3) on the right: looked up as well. Its whole branch is never computed.', { b2: { s: 'hot' }, c3: { s: 'dim' }, c4: { s: 'dim' } }, { go: [['m3', 'b2', '2', 'warn']] }),
  b(null, 'fib(5) = 5. Each value is computed once.', { a: { s: 'good' }, m5: { v: 5, s: 'good' } }, { go: [['a', 'm5', '5']] }),
]);

/* ---------- scope-lifetime ---------- */
const vis = scene({ code: code(20, 60, 440, 'void m() {\n  int a = 1;\n  {\n    int b = 2;\n    print(a + b);\n  }\n  print(b);\n}'), o: frame('m(): visible names', [['a', '–'], ['b', '–']], 720, 160, 240), t: tag('', 720, 270) }, [
  b(0, 'Nothing is declared yet.'),
  b(1, 'From its declaration on, a is visible.', { o: { rows: [['a', '1', 'good'], ['b', '–']] } }),
  b(3, 'In the inner block, b joins.', { o: { rows: [['a', '1', 'good'], ['b', '2', 'good']] } }),
  b(4, 'The inner block sees both: 3.', { t: { t: 'a + b = 3', s: 'good' } }),
  b(5, 'At the closing brace, b is gone.', { o: { rows: [['a', '1', 'good'], ['b', '–']] }, t: { t: '' } }),
  b(6, 'print(b) does not compile: cannot find symbol.', { code: { s: 'bad' }, t: { t: 'error: cannot find symbol', s: 'bad' } }),
]);
const where = scene({ code: code(20, 50, 440, 'class Counter {\n  static int total;\n  int value;\n  void add() {\n    int step = 1;\n    value += step;\n    total += step;\n  }\n}'), cl: frame('class Counter', [['total', '0']], 580, 100, 180), ob: frame('Counter#1', [['value', '0']], 790, 100, 160), fr: frame('add()', [['step', '1']], 690, 270, 170) }, [
  b(1, 'A static field exists once, as long as the class is loaded.', { cl: { s: 'good' } }),
  b(2, 'An instance field exists as long as its object.', { cl: { s: '' }, ob: { s: 'good' } }, { add: ['ob'] }),
  b(4, 'A local variable exists as long as the method call.', { ob: { s: '' }, fr: { s: 'good' } }, { add: ['fr'] }),
  b(5, 'add() can reach all three.', { ob: { rows: [['value', '1', 'good']] } }, { go: [['fr', 'ob', '+1']] }),
  b(6, 'The same step for the static field.', { cl: { rows: [['total', '1', 'good']] } }, { go: [['fr', 'cl', '+1']] }),
  b(7, 'The method returns: step is gone at once.', {}, { hide: ['fr'] }),
  b(-1, 'Nobody refers to the object any more: the GC may remove it, with value.', {}, { hide: ['ob'] }),
  b(1, 'total is still there. Three places, three lifetimes.', { cl: { s: 'good' } }),
], ['ob', 'fr']);
const shadow = scene({ code: code(20, 80, 430, 'class Point {\n  int x;\n  Point(int x) {\n    x = x;\n  }\n}'), p: frame('Point(5)', [['x (parameter)', '5']], 600, 130, 200), o: frame('Point#1', [['x (field)', '0']], 860, 130, 180), t: tag('', 730, 260) }, [
  b(1, 'The object has a field x …', { o: { s: 'hot' } }),
  b(2, '… and the constructor has a parameter with the same name. It hides the field.', { p: { s: 'hot' }, o: { s: 'dim' } }),
  b(3, 'x = x means parameter = parameter. The field stays 0.', { code: { s: 'bad' }, p: { rows: [['x (parameter)', '5', 'bad']], s: '' }, t: { t: 'field x is still 0', s: 'bad' } }),
  b(3, 'this.x reaches the field.', { code: { s: 'good', lines: ['class Point {', '  int x;', '  Point(int x) {', '    this.x = x;', '  }', '}'] }, p: { rows: [['x (parameter)', '5']] }, o: { rows: [['x (field)', '5', 'good']], s: 'good' }, t: { t: 'this.x = x ✓', s: 'good' } }, { go: [['p', 'o', '5']] }),
]);
const noShadow = scene({ code: code(20, 80, 430, 'int i = 0;\nfor (int i = 0; i < 3; i++) { }\n\nFunction<Integer, Integer> f =\n    i -> i + 1;'), a: frame('method scope', [['i', '0']], 650, 110, 200), c: frame('for loop', [['i', '?']], 650, 230, 200), l: frame('lambda', [['i', '?']], 650, 350, 200), j: box('javac', 890, 230, '', 130, 'shield') }, [
  b(0, 'i is taken in this method.', { a: { s: 'good' } }),
  b(1, 'A loop inside wants its own i: already defined.', { c: { s: 'bad' }, code: { s: 'bad' }, j: { s: 'bad' } }, { add: ['c'], go: [['c', 'j', 'i again', 'bad']] }),
  b(4, 'A lambda is part of the same scope: same error.', { l: { s: 'bad' }, code: { s: 'bad' } }, { add: ['l'], go: [['l', 'j', 'i again', 'bad']] }),
  b(0, 'One name, one local variable. Only fields can be hidden by a local.', { c: { s: 'dim' }, l: { s: 'dim' }, j: { s: '' } }),
], ['c', 'l']);
const capture = scene({ code: code(20, 60, 440, 'IntUnaryOperator make() {\n  int base = 10;\n  return v -> v + base;\n}\n\nvar f = make();\nf.applyAsInt(5);'), fr: frame('make()', [['base', '10']], 590, 120, 170), la: frame('lambda object', [['copy of base', '10']], 860, 120, 200), r: v('result', '–', 860, 290, 110) }, [
  b(1, 'base lives in the frame of make().', {}, { add: ['fr'] }),
  b(2, 'Creating the lambda copies the value of base into it.', { la: { s: 'good' } }, { add: ['la'], go: [['fr', 'la', '10']] }),
  b(3, 'make() returns, and its frame is gone.', {}, { hide: ['fr'] }),
  b(6, 'The lambda still works, with its own copy: 5 + 10 = 15.', { r: { v: 15, s: 'good' } }, { go: [['la', 'r', '15']] }),
  b(1, 'If base could change later, the copy would be out of date. So Java requires that it never changes.', { code: { s: 'hot' } }),
], ['fr', 'la']);
const loopCap = scene({ code: code(20, 60, 450, 'for (int i = 0; i < 3; i++) {\n  int n = i;\n  tasks.add(() -> print(n));\n}\ntasks.forEach(Runnable::run);'), i: v('i', 0, 560, 90), n: v('n (new each lap)', 0, 700, 90, 140), t0: frame('task 0', [['n', '0']], 600, 230, 120), t1: frame('task 1', [['n', '1']], 740, 230, 120), t2: frame('task 2', [['n', '2']], 880, 230, 120), out: out(740, 380, 300, 3) }, [
  b(0, 'i changes from lap to lap, so a lambda may not capture it.', { i: { s: 'bad' } }),
  b(1, 'n is a new variable in every lap. It never changes.', { n: { s: 'good' } }, { go: [['i', 'n', '0']] }),
  b(2, 'Task 0 keeps the value 0.', {}, { add: ['t0'], go: [['n', 't0', '0']] }),
  b(1, 'Second lap: a fresh n with 1.', { i: { v: 1 }, n: { v: 1 } }, { go: [['i', 'n', '1']] }),
  b(2, 'Task 1 keeps 1.', {}, { add: ['t1'], go: [['n', 't1', '1']] }),
  b(2, 'Third lap: task 2 keeps 2.', { i: { v: 2 }, n: { v: 2 } }, { add: ['t2'], go: [['n', 't2', '2']] }),
  b(4, 'Run later, every task prints its own number.', { out: { lines: ['0', '1', '2'] } }, { go: [['t0', 'out', '0'], ['t1', 'out', '1'], ['t2', 'out', '2']] }),
], ['t0', 't1', 't2']);
const mutCap = scene({ code: code(20, 60, 440, 'List<String> log = new ArrayList<>();\nRunnable r = () -> log.add("x");\nr.run();\nr.run();\nlog = null;'), m: MF([['log', '→']], 110), la: CF('lambda', [['log', '→']], 270), o: obj('ArrayList#1', [['size', '0']], 190) }, [
  b(0, 'log is an arrow to a list.', {}, { f: [['m', 'o', 'good']] }),
  b(1, 'The lambda copies the arrow. Both point to the same list.', {}, { add: ['la'], go: [['m', 'la', '→']], f: [['m', 'o', 'good'], ['la', 'o', 'acc2']] }),
  b(2, 'run: the list grows.', { o: { rows: [['size', '1', 'good']] } }, { go: [['la', 'o', '"x"', 'acc2']] }),
  b(3, 'run again: the object may change as often as it likes.', { o: { rows: [['size', '2', 'good']] } }, { go: [['la', 'o', '"x"', 'acc2']] }),
  b(4, 'Moving the captured arrow is what is forbidden: then line 2 does not compile.', { m: { s: 'bad' }, code: { s: 'bad' } }),
], ['la']);
const flowScope = scene({ code: code(20, 60, 450, 'if (!(o instanceof String s)) {\n  return;      // s does not exist here\n}\nprint(s.length());'), o: v('o', '"hello"', 560, 90, 100), q: box('is it a String?', 730, 200, '', 180, 'filter'), no: box('return', 580, 340, 'no s', 140), yes: box('rest of the method', 860, 340, 's = "hello"', 190) }, [
  b(0, 'instanceof with a pattern: test and new variable in one.', {}, { f: [['q', 'no', 'bad', 'no'], ['q', 'yes', 'good', 'yes']], go: [['o', 'q', '"hello"']] }),
  b(3, 'A String: s exists from here on, even after the if.', { yes: { s: 'good' } }, { go: [['q', 'yes', 's']] }),
  b(0, 'Another object: 42.', { o: { v: 42 }, yes: { s: '' } }, { go: [['o', 'q', '42']] }),
  b(1, 'Not a String: here s has no value, so the name does not exist.', { no: { s: 'bad' }, code: { s: 'bad' } }, { go: [['q', 'no', '42', 'bad']] }),
  b(3, 'The compiler follows the paths: s is usable exactly where the test was true.', { yes: { s: 'good' }, no: { s: '' } }),
]);
const statUser = scene({ code: code(20, 60, 440, 'static User currentUser;\n\nvoid handle(Request r) {\n  currentUser = r.user();\n  audit(currentUser);\n}'), a: box('request A', 590, 90, 'alice', 150, 'user'), c: box('request B', 890, 90, 'bob', 150, 'user'), s: v('static currentUser', '–', 740, 240, 170), out: out(740, 390, 280, 2, 'AUDIT LOG') }, [
  b(3, 'Request A stores alice in the static field.', { s: { v: 'alice' } }, { go: [['a', 's', 'alice']] }),
  b(3, 'At the same moment request B stores bob, in the same field.', { s: { v: 'bob', s: 'bad' } }, { go: [['c', 's', 'bob', 'bad']] }),
  b(4, 'Request A reads the field: bob!', { a: { s: 'bad' }, code: { s: 'bad' }, out: { lines: ['A: bob ✗'] } }, { go: [['s', 'a', 'bob', 'bad']] }),
  b(4, 'One static field for all threads. Pass the user as a parameter instead.', { code: { s: 'hot' }, s: { s: 'hot' } }),
]);
const early = scene({ code: code(20, 60, 450, 'Resource r = open();\nlong h = r.handle();\nuse(h);\nReference.reachabilityFence(r);'), m: MF([['r', '→'], ['h', '7']], 120), o: obj('Resource#1', [['handle', '7']], 120), gc: box('GC + cleaner', 870, 300, '', 170, 'gear'), n: box('native use(7)', 590, 300, 'still running', 170, 'chip') }, [
  b(0, 'r refers to an object that owns a native handle.', {}, { f: [['m', 'o', 'good', 'r']] }),
  b(1, 'The handle number is copied out: h = 7.', {}, { go: [['o', 'm', '7']] }),
  b(2, 'use(7) starts. After this point r is never read again …', { n: { s: 'hot' } }, { go: [['m', 'n', '7']], f: [] }),
  b(2, '… so the GC may collect the object now, and its cleaner closes handle 7.', { o: { s: 'bad' }, gc: { s: 'bad' } }, { go: [['gc', 'o', 'clean', 'bad']] }),
  b(2, 'use(7) is working on a closed handle.', { n: { s: 'bad' }, code: { s: 'bad' } }),
  b(3, 'A reachabilityFence after the last use keeps the object alive until then.', { o: { s: 'good' }, gc: { s: 'dim' }, n: { s: 'good' }, code: { s: 'good' } }, { f: [['m', 'o', 'good', 'r']] }),
]);

export default {
  'if-loops': { 'The question': forLoop, 'if / else': ifElse, for: reverse, 'for-each': forEach, 'while / do-while': whileDo, 'break / continue': breakCont, Labels: labels, 'Off by one': offBy, 'Modify while iterating': cme, 'Guard clauses': guard, 'goto fail': gotoFail, 'Interview answer': labels, Recap: forLoop },
  'switch-evolution': { 'The question': evo, 'Classic switch': fall, 'Selector types': selector, 'Arrow labels': arrow, Expressions: expr, Exhaustiveness: exh, 'Type patterns': patSw, 'Guards & null': guards, 'Sealed + records': sealed, 'Switch vs polymorphism': trade, Refactor: refactor, 'Interview answer': evo, Recap: arrow },
  'methods-params': { 'The question': three, Anatomy: anatomy, 'Pass-by-value': byValue, Primitives: prim, Mutation: mutate, Reassignment: swap, 'final params': finalP, 'Many results': many, Validation: validate, 'Defensive copies': defensive, 'Interview answer': swap, Recap: byValue },
  'overloading-resolution': { 'The question': which, Overloading: overVs, 'Three phases': phases, 'Phase 1': widen, 'Most specific': specific, 'Phase 2': boxing, 'Phase 3': varLast, 'Static type': statics, 'List.remove': remove, 'Interview answer': phases, Recap: phases },
  'varargs-recursion': { 'The question': fact, Varargs: varg, 'Null & arrays': nulls, Recursion: fact, StackOverflowError: sof, 'No TCO': noTco, 'To iteration': toIter, Memoization: memo, 'Interview answer': noTco, Recap: fact },
  'scope-lifetime': { 'The question': where, 'Block scope': vis, 'No local shadowing': noShadow, 'Shadowing fields': shadow, 'Effectively final': capture, 'Loop capture': loopCap, 'Mutable capture': mutCap, 'Pattern scope': flowScope, Lifetimes: where, 'Early collection': early, 'Static state': statUser, 'Interview answer': capture, Recap: where },
};
