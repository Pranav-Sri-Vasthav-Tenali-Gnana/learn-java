import { lesson } from '../mk.js';
export default {
'if-loops': lesson({
  min: 22,
  learn: ['Write `if`/`else if`/`else` chains and avoid the dangling-else and missing-brace traps', 'Choose between `for`, enhanced `for`, `while` and `do-while` by what the loop needs to know', 'Explain what the enhanced `for` compiles to for arrays and for `Iterable`s', 'Use `break`, `continue` and labeled `break`/`continue` to leave nested loops', 'Recognise off-by-one, infinite-loop and modify-while-iterating bugs', 'Replace flag variables and deep nesting with early returns and guard clauses'],
  met: ['Loop', 'Iterations', 'Exit'],
  boxes: [['cond', 'Condition', 'filter', 'boolean only'], ['body', 'Body', 'code', 'block { }'], ['update', 'Update', 'gear', 'i++ / next()'], ['exit', 'Exit', 'flag', 'break · return']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LOOP STATE', c: ['i = 0', 'i < 3 ✓', 'body', 'i++ → 1', '…', 'i < 3 ✗ → exit'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which loop should you write, and how do you get out of it?',
      p: ['Java has one `if` statement and four loops: `for`, the enhanced `for` (for-each, Java 5), `while` and `do-while`. Every one of them can be written in terms of `while`, so the choice is about **what the reader should see**: a counter, a collection, an unknown number of rounds, or a body that must run at least once.',
        'The bugs are just as classic: an `else` that belongs to the wrong `if`, a missing brace that leaves a line outside the loop, `i <= n` instead of `i < n`, a loop that never ends, and a list modified while it is being iterated. This lesson covers the statements and their exits (`break`, `continue`, labels, `return`), then those bugs and the guard-clause style that avoids most of them.'],
      c: ['key', 'Pick the loop that states the intent: count (for), each element (for-each), until a condition (while), at least once (do-while).'], on: ['cond', 'body', 'update', 'exit'], note: 'for (int i = 0; i < n; i++)   ·   for (T x : xs)   ·   while (c)   ·   do { } while (c);', m: ['for', 'n', 'cond'] },
    { tag: 'THEORY', n: 'if / else', h: 'Theory: `if` needs a `boolean`, and `else` binds to the nearest `if`',
      p: ['The condition of `if` must be a `boolean` expression. Unlike C, Java does not convert numbers or references: `if (count)` and `if (obj)` do not compile, and the C typo `if (x = 5)` is a type error rather than a silent assignment (except for `boolean`s: `if (done = true)` compiles and is always true). An `else if` chain is just an `else` whose statement is another `if`.',
        'Without braces, `else` attaches to the **nearest** unmatched `if`, whatever the indentation says. `if (a) if (b) x(); else y();` runs `y()` when a is true and b is false, not when a is false. That is the **dangling else**. The cure is a rule: always use braces, even for one line. The same rule prevents adding a second line that looks like part of the `if` but is not.'],
      c: ['warn', 'Indentation means nothing to the compiler. Always brace if, else and loop bodies.'], on: ['cond'], dim: ['update'], o: { mem: { c: ['if (a)', '  if (b) x();', 'else y();   // belongs to if (b)!'], hl: [2] } }, note: 'if (a) if (b) x(); else y();   // else pairs with if (b)', m: ['if', '1', 'else'] },
    { tag: 'CONCEPT', n: 'for', h: 'The classic `for`: init, condition, update',
      p: ['`for (init; condition; update) body` runs **init** once, then repeats: test **condition**, run **body**, run **update**. The variable declared in init is scoped to the loop. Each part is optional: `for (;;)` is an infinite loop. Init and update may hold several comma-separated expressions: `for (int i = 0, j = n - 1; i < j; i++, j--)` walks from both ends, the pattern for reversing an array or checking a palindrome.',
        'Use it when you need the **index**: to access neighbours (`a[i] - a[i - 1]`), to step by more than one, to go backwards, or to write into an array. The standard shape is `for (int i = 0; i < a.length; i++)`: start at 0, compare with `<`, and the loop runs exactly `a.length` times. Writing `<=` is the most common off-by-one bug and throws `ArrayIndexOutOfBoundsException` on the last round.'],
      c: ['tip', 'Half-open ranges: start at 0, stop with `< length`. Then the count is length and nothing is off by one.'], on: ['cond', 'update', 'body'], o: { mem: { hl: [0, 1, 2, 3, 5] } }, note: 'for (int i = 0, j = a.length - 1; i < j; i++, j--) swap(a, i, j);', m: ['for', 'n', 'cond'] },
    { tag: 'CONCEPT', n: 'for-each', h: 'The enhanced `for` and what it compiles to',
      p: ['`for (String s : names)` (Java 5) visits every element in order without an index. For an **array**, javac compiles it to an index loop over a copy of the array reference: `for (int i = 0; i < arr.length; i++) { String s = arr[i]; … }`. For anything that implements **`Iterable`**, it compiles to an `Iterator` loop: `for (Iterator<String> it = names.iterator(); it.hasNext(); ) { String s = it.next(); … }`.',
        'Two consequences. The loop variable is a **copy**: assigning `s = "x"` changes nothing in the array or list. And it cannot remove elements or see the index; when you need either, use an explicit iterator (`it.remove()`) or an index loop. For-each over `null` throws `NullPointerException`, and over a `Map` you iterate `map.entrySet()`, `keySet()` or `values()`, because `Map` itself is not `Iterable`.'],
      c: ['key', 'for-each = iterator loop (Iterable) or index loop (array). The loop variable is a copy, so assigning it changes nothing.'], on: ['body', 'update'], o: { mem: { c: ['Iterator it = list.iterator()', 'while (it.hasNext())', 'String s = it.next()', 'body'], hl: [1, 2] } }, note: 'for (var e : map.entrySet()) …   // Map is not Iterable; its views are', m: ['for-each', 'size()', 'hasNext'], v: 'Java 5' },
    { tag: 'CONCEPT', n: 'while / do-while', h: '`while` tests first, `do-while` tests after',
      p: ['`while (condition) body` checks before every round, so the body may run zero times. Use it when the number of rounds is unknown in advance: reading until end of input (`while ((line = reader.readLine()) != null)`), retrying until success, or walking a linked structure (`while (node != null) node = node.next;`).',
        '`do { body } while (condition);` runs the body **once before** the first test, so it always runs at least once. It fits menus and prompts (“ask, then repeat while the answer is invalid”) and algorithms where the first step creates the condition, such as extracting digits: `do { digits++; n /= 10; } while (n != 0);` correctly counts 1 digit for 0. Note the semicolon after `while (…)`; forgetting it is a compile error.'],
      c: ['tip', 'do-while is the right loop when the body must run once to know whether to continue.'], on: ['cond', 'body'], o: { mem: { c: ['while: test → body → test …', 'do-while: body → test → body …', 'digits(0) with while → 0 ✗', 'digits(0) with do-while → 1 ✓'], hl: [3] } }, note: 'do { digits++; n /= 10; } while (n != 0);', m: ['do', '≥ 1', 'cond'] },
    { tag: 'CONCEPT', n: 'break / continue', h: '`break` leaves the loop, `continue` skips to the next round',
      p: ['`break` exits the innermost `for`, `while`, `do` or `switch` immediately. `continue` abandons the current round and goes to the next one: in a `for` loop that means the **update** still runs, in a `while` loop it jumps straight to the condition. A `continue` in a `while` loop placed before the increment is a classic infinite loop.',
        'Use `break` for searches (“stop at the first match”) and `continue` to skip elements up front instead of nesting the rest of the body in an `if`: `if (line.isBlank()) continue;`. Inside a method, `return` leaves both the loop and the method, and is often clearer than `break` plus a flag variable. Since Java 22, `for (var _ : items) count++;` lets you write an unused loop variable as `_`.'],
      c: ['warn', '`continue` in a while loop skips everything after it, including your i++. Put the increment first or use a for loop.'], on: ['exit'], o: { mem: { c: ['break → leave loop', 'continue → next round (update runs in for)', 'return → leave method'], hl: [1] } }, note: 'int i = 0; while (i < 10) { if (i % 2 == 0) continue; i++; }   // never ends', m: ['break', 'early', 'exit'] },
    { tag: 'CONCEPT', n: 'Labels', h: 'Labeled `break` and `continue` for nested loops',
      p: ['A plain `break` only leaves the innermost loop. To leave an outer loop, put a **label** before it and name it: `outer: for (…) { for (…) { if (found) break outer; } }`. `continue outer;` skips to the next round of the outer loop. Labels are Java’s structured replacement for `goto`: they can only jump **out** of an enclosing statement, never into one or backwards.',
        'Labeled jumps are rare in application code and occasionally the clearest option, for example searching a 2-D grid. Often an **extracted method** with `return` reads better: `int[] find(int[][] grid, int target)` returns the position from inside both loops. A label can technically be put on any statement, even a block, and `break label;` then leaves the block; that is legal and almost never a good idea.'],
      c: ['tip', 'Before reaching for a label, try extracting the nested loops into a method and using return.'], on: ['exit'], o: { mem: { c: ['outer: for (r …)', '  for (c …)', '    if (hit) break outer;', '// continues here'], hl: [2] } }, note: 'outer: for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) if (g[r][c] == t) break outer;', m: ['label', 'nested', 'outer'] },
    { tag: 'PROBLEM', n: 'Off by one', h: 'Problem: off-by-one and infinite loops',
      p: ['Off-by-one errors come from mixing inclusive and exclusive bounds: `i <= a.length` reads past the end, `i < a.length - 1` skips the last element, `for (int i = 1; i < n; i++)` skips the first. Fence-post counting is the same mistake: 10 metres of fence with posts every metre needs 11 posts. Use half-open ranges `[start, end)` consistently, as the JDK does (`substring(begin, end)`, `List.subList`, `Arrays.copyOfRange`).',
        'Infinite loops come from an update that never reaches the exit: `for (int i = 0; i < n; i--)`, a `while` whose variable is never changed, or a floating-point counter `for (double x = 0; x != 1.0; x += 0.1)` that steps over 1.0 because 0.1 is inexact. A `byte` counter is a subtler one: `for (byte b = 0; b < 200; b++)` never ends, because a `byte` wraps from 127 to −128 and is always below 200.'],
      c: ['warn', 'Never use != with a floating-point loop counter, and never count with a type whose range is smaller than the bound.'], bad: ['cond', 'update'], o: { mem: { c: ['i <= a.length → AIOOBE', 'x != 1.0 with x += 0.1 → endless', 'byte b < 200 → endless (wraps at 127)'], hl: [1, 2] } }, note: 'for (byte b = 0; b < 200; b++) …   // b wraps 127 → -128: never ends', m: ['<=', 'n + 1', 'never'] },
    { tag: 'PROBLEM', n: 'Modify while iterating', h: 'Problem: removing from a list inside for-each',
      p: ['`for (String s : list) if (s.isEmpty()) list.remove(s);` usually throws **`ConcurrentModificationException`**. The hidden iterator remembers the list’s modification count (`modCount`); when `next()` sees that the list was changed by something other than the iterator, it fails fast. Confusingly, removing the **second-to-last** element does not throw, because `hasNext()` returns false first and the last element is silently skipped.',
        'Correct options: `list.removeIf(String::isEmpty)` (Java 8), the clearest; an explicit `Iterator` with `it.remove()`; or an index loop that goes **backwards** (`for (int i = list.size() - 1; i >= 0; i--)`) so removals do not shift unvisited elements. A forward index loop that removes skips the element after each removed one. M13 covers fail-fast iterators in detail.'],
      c: ['key', 'Do not structurally modify a collection inside its for-each. Use removeIf or Iterator.remove.'], bad: ['body', 'update'], o: { mem: { c: ['for (s : list) list.remove(s) → CME', 'it.remove() ✓', 'list.removeIf(…) ✓ (8)', 'backwards index loop ✓'], hl: [0, 2] } }, note: 'list.removeIf(s -> s.isEmpty());   // instead of remove inside for-each', m: ['for-each', 'n', 'CME'] },
    { tag: 'SOLUTION', n: 'Guard clauses', h: 'Guard clauses: flatten nested ifs with early exits',
      p: ['Deeply nested code (`if (user != null) { if (user.active()) { if (order.valid()) { … } } }`) forces the reader to hold every condition in mind. **Guard clauses** invert the tests and leave early: `if (user == null) return;`, `if (!user.active()) return;`, `if (!order.valid()) throw new IllegalArgumentException(…);` and then the main logic at the top level. Inside loops, `continue` plays the same role.',
        'The structured-programming rule “one exit per method” came from languages that had to free resources by hand; with try-with-resources and garbage collection it no longer helps. Prefer early returns, positive names (`isValid` rather than `isNotInvalid`), and extracting complex conditions into well-named boolean methods. Code reviewers notice the difference immediately.'],
      c: ['tip', 'Handle the special cases first and return; keep the main path unindented.'], on: ['exit', 'cond'], o: { mem: { c: ['if (x == null) return;', 'if (!x.ok()) return;', 'main logic, no nesting'], hl: [2] } }, note: 'if (order == null) return;   if (order.isEmpty()) return;   ship(order);', m: ['return', 'early', 'guard'] },
    { tag: 'CASE', n: 'goto fail', h: 'Case: Apple’s “goto fail” and the missing braces',
      p: ['In February 2014 Apple patched a bug in its SSL/TLS code (CVE-2014-1266). A function verifying the server’s signature contained two consecutive lines `goto fail;` after an `if` without braces. The second one ran **unconditionally**, skipping the final signature check while the error variable still held 0 (success). iOS and macOS accepted forged certificates, enabling man-in-the-middle attacks on encrypted connections.',
        'The code was C, but the shape is valid Java with `return` instead of `goto`: an unbraced `if`, a duplicated line, and indentation that hides the problem. Always-braces style, compiler warnings for unreachable code, formatters that re-indent code to its real structure, and tests for the failure path would each have caught it.'],
      c: ['key', 'A brace-less if guards exactly one statement. Braces everywhere make a duplicated line harmless.'], bad: ['cond', 'body'], o: { mem: { c: ['if (err != 0)', '    goto fail;', '    goto fail;   // always runs!', 'final check skipped'], hl: [2] } }, note: 'if ((err = update(...)) != 0)  goto fail;  goto fail;   // second line always runs', m: ['if', '1', 'skipped'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “How do you break out of nested loops?”',
      p: ['“A plain `break` leaves only the innermost loop. Java has **labeled** `break`: put a label such as `outer:` before the outer loop and write `break outer;`. `continue outer;` skips to the next iteration of the outer loop. Labels can only jump out of enclosing statements, so they are a structured `goto`.”',
        '“In practice I usually extract the nested loops into a method and `return` the result, which also names the operation. A boolean flag checked by the outer loop works too but is the noisiest option.” If the interviewer follows up with for-each, mention that it compiles to an iterator for collections, that removing inside it throws `ConcurrentModificationException`, and that `removeIf` or `Iterator.remove` is the fix.'],
      c: ['key', 'Labeled break, or better, extract a method and return. Mention the flag only as the fallback.'], on: ['exit'], note: 'outer: for (…) { for (…) { if (hit) break outer; } }', m: ['label', 'nested', 'outer'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: conditionals and loops',
      p: ['`if` takes only `boolean`s; `else` pairs with the nearest `if`, so always use braces. `for` suits counted loops with an index, for-each suits visiting every element (iterator or index loop underneath, loop variable is a copy), `while` suits unknown counts, `do-while` runs at least once.',
        '`break` leaves the innermost loop or switch, `continue` starts the next round (the `for` update still runs), labels reach outer loops, `return` leaves the method. Watch bounds (`<` with half-open ranges), counters that can wrap or skip their target, and modification during for-each.'],
      table: [['Need', 'Use'], ['Index or step', 'for (int i = 0; i < n; i++)'], ['Every element', 'for (T x : xs)'], ['Unknown count', 'while (cond)'], ['At least once', 'do { } while (cond);'], ['Leave inner loop', 'break'], ['Leave outer loop', 'break label / return'], ['Remove while iterating', 'removeIf / it.remove()']],
      c: ['key', 'Braces always, half-open bounds, early exits, and never modify a collection inside its for-each.'], on: ['cond', 'body', 'update', 'exit'], o: { mem: { hl: [0, 1, 2, 3, 4, 5] } }, note: 'for · for-each · while · do-while · break · continue · label · return', m: ['all', 'n', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'The dangling else, two-index for, for-each copies, do-while for digits, continue vs break, a labeled break over a grid, and safe removal.', src: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class Main {
    static int digits(int n) {
        int count = 0;
        do { count++; n /= 10; } while (n != 0);
        return count;
    }

    public static void main(String[] args) {
        boolean a = true, b = false;
        if (a)
            if (b) System.out.println("a and b");
        else System.out.println("else belongs to if (b)");

        char[] word = "level".toCharArray();
        boolean palindrome = true;
        for (int i = 0, j = word.length - 1; i < j; i++, j--) {
            if (word[i] != word[j]) { palindrome = false; break; }
        }
        System.out.println("level palindrome: " + palindrome);

        int[] nums = {1, 2, 3};
        for (int x : nums) x *= 10;                      // x is a copy
        System.out.println(nums[0] + " " + nums[1] + " " + nums[2]);
        System.out.println(digits(0) + " " + digits(7) + " " + digits(12345));

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 10; i++) {
            if (i % 3 != 0) continue;
            if (i > 6) break;
            sb.append(i).append(' ');
        }
        System.out.println(sb.toString().trim());

        int[][] grid = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int fr = -1, fc = -1;
        outer:
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] == 6) { fr = r; fc = c; break outer; }
            }
        }
        System.out.println("6 at " + fr + "," + fc);

        List<String> items = new ArrayList<>(List.of("a", "", "b", "", "c"));
        try {
            for (String s : items) if (s.isEmpty()) items.remove(s);
        } catch (java.util.ConcurrentModificationException e) {
            System.out.println("ConcurrentModificationException");
        }
        for (Iterator<String> it = items.iterator(); it.hasNext(); ) if (it.next().isEmpty()) it.remove();
        System.out.println(items);
    }
}`, out: `else belongs to if (b)
level palindrome: true
1 2 3
1 1 5
0 3 6
6 at 1,2
ConcurrentModificationException
[a, b, c]` },
  codes: [
    { title: 'JAVA', name: 'Loops.java', note: 'The same sum written with each loop. All four are equivalent; the choice tells the reader what matters.', src: `import java.util.List;

public class Loops {
    public static void main(String[] args) {
        List<Integer> xs = List.of(4, 8, 15, 16, 23, 42);

        int s1 = 0;
        for (int i = 0; i < xs.size(); i++) s1 += xs.get(i);

        int s2 = 0;
        for (int x : xs) s2 += x;

        int s3 = 0, i = 0;
        while (i < xs.size()) s3 += xs.get(i++);

        int s4 = 0, j = 0;
        if (!xs.isEmpty()) {
            do { s4 += xs.get(j++); } while (j < xs.size());
        }
        System.out.println(s1 + " " + s2 + " " + s3 + " " + s4 + " " + xs.stream().mapToInt(Integer::intValue).sum());
    }
}`, out: `108 108 108 108 108` },
  ],
  quiz: [
    ['In `if (a) if (b) x(); else y();`, which `if` does the else belong to?', ['if (a)', 'if (b)', 'Neither: compile error'], 1, 'else pairs with the nearest unmatched if.'],
    ['How many times does a `do-while` body run at least?', ['0', '1', '2'], 1, 'The condition is tested after the body.'],
    ['How do you leave an outer loop from an inner one?', ['break', 'continue', 'break with a label (or return)'], 2, 'A plain break leaves only the innermost loop.'],
  ],
  cheat: ['`if` needs a boolean; `if (x = 5)` is a type error, `if (flag = true)` is always true.', 'Dangling else: else binds to the nearest if. Always use braces.', '`for (init; cond; update)`; half-open bounds `i < n`.', 'for-each: index loop for arrays, Iterator for Iterable; variable is a copy; Map → entrySet().', 'while: 0+ rounds; do-while: 1+ rounds (semicolon after while).', '`break` innermost loop/switch; `continue` next round (for update still runs); `break label` / `continue label`.', 'Removing inside for-each → ConcurrentModificationException; use removeIf / it.remove().', 'Prefer guard clauses and early return over deep nesting and flags.'],
}),
'switch-evolution': lesson({
  min: 25,
  learn: ['Write a classic `switch` statement and explain fall-through and `default`', 'Name the types a `switch` accepts and how `String` switching works', 'Use arrow labels and multiple constants per case (Java 14)', 'Write `switch` expressions that return values with `yield`, and know their exhaustiveness rule', 'Switch on types with patterns, `case null` and `when` guards (Java 21)', 'Use sealed types so the compiler proves a pattern `switch` is exhaustive'],
  met: ['Form', 'Falls through?', 'Since'],
  boxes: [['classic', 'Classic switch', 'route', 'case X: … break;'], ['arrow', 'Arrow labels', 'play', 'case X ->'], ['expr', 'Switch expression', 'code', 'value + yield'], ['pat', 'Pattern switch', 'filter', 'types · when · null']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TIMELINE', c: ['1.0 int/char', '5 enum', '7 String', '14 arrow + expression', '17 sealed', '21 patterns + when', '22 _'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why did one statement change in five Java releases?',
      p: ['`switch` came from C in Java 1.0: jump to a matching `case` and keep running until `break`. For 25 years that design caused bugs (a forgotten `break`) and boilerplate (assigning a variable in every branch). Between Java 12 and 21 it was rebuilt: **arrow labels** that never fall through, **switch expressions** that produce a value, and **pattern matching** that switches on the type and shape of an object.',
        'Modern code uses the new forms almost everywhere, interviews ask how they differ, and old code still has thousands of classic switches. This lesson walks the evolution in order, because each step solves a problem of the previous one: fall-through, then statement-only, then constants-only.'],
      c: ['key', 'Arrow labels (14) remove fall-through, expressions (14) return values, patterns (21) switch on types.'], on: ['classic', 'arrow', 'expr', 'pat'], o: { mem: { hl: [3, 5] } }, note: 'String s = switch (day) { case SAT, SUN -> "weekend"; default -> "weekday"; };', m: ['switch', 'no', '14/21'] },
    { tag: 'THEORY', n: 'Classic switch', h: 'Theory: the classic switch jumps, then falls through',
      p: ['`switch (x) { case 1: a(); case 2: b(); break; default: c(); }` evaluates x once and **jumps** to the matching label, or to `default`, or past the whole block if there is neither. From there execution simply continues downwards through the following cases, ignoring their labels, until a `break`, `return` or `throw`. For x = 1 the code above runs `a()` **and** `b()`. That is **fall-through**.',
        'Fall-through is occasionally intended, to share code between labels: `case \'a\': case \'e\': case \'i\': vowels++; break;`. Mostly it is a forgotten `break`, which is why `javac -Xlint:fallthrough` warns about it and why every style guide demands a `// fall through` comment when it is deliberate. `default` may appear anywhere, not only last, and the case labels must be distinct **compile-time constants**.'],
      c: ['warn', 'Classic switch keeps running into the next case until break. A missing break is the most common switch bug.'], on: ['classic'], bad: ['classic'], o: { mem: { c: ['case 1: a();', 'case 2: b(); break;', 'x = 1 → a() then b()'], hl: [2] } }, note: 'switch (x) { case 1: a(); case 2: b(); break; }   // x = 1 runs a() and b()', m: ['case:', 'yes', '1.0'] },
    { tag: 'CONCEPT', n: 'Selector types', h: 'What a switch can switch on',
      p: ['Until Java 21 the selector had to be `char`, `byte`, `short`, `int` (and their wrappers, which are unboxed), an **`enum`** (Java 5) or a **`String`** (Java 7). `long`, `float`, `double` and `boolean` were not allowed. Enum cases use the bare constant name (`case MONDAY`, not `case Day.MONDAY`; the qualified form is allowed only since Java 21). A `null` selector throws `NullPointerException` in every classic switch.',
        '`String` switching compiles to a two-step lookup: a switch on `s.hashCode()` to find candidate labels, then `equals` to confirm, so it is as fast as an if-chain on hashes and handles collisions correctly. Since **Java 21** any reference type can be the selector when the cases are patterns, and Java 23–26 previews (JEP 455/488/507/530) extend switch to `long`, `float`, `double` and `boolean` through primitive patterns.'],
      c: ['tip', 'switch on String uses hashCode() then equals(); a null String throws unless there is a case null (21).'], on: ['classic'], dim: ['pat'], o: { mem: { c: ['int, char, short, byte ✓', 'enum ✓ (5)', 'String ✓ (7)', 'long, double, boolean ✗ (preview 23+)', 'any type with patterns ✓ (21)'], hl: [2, 4] } }, note: 'switch (command) { case "start": … break; case "stop": … break; }   // Java 7', m: ['String', 'yes', '7'], v: 'Java 7' },
    { tag: 'CONCEPT', n: 'Arrow labels', h: 'Arrow labels: `case X ->` never falls through',
      p: ['**Java 14** (JEP 361, previewed in 12 and 13) added a second label form: `case X -> statement;`. The right side is a single expression, a block `{ … }` or a `throw`, and after it runs the switch **ends**. No `break`, no fall-through. Several constants share a case with commas: `case SATURDAY, SUNDAY -> "weekend";`, replacing the stacked-labels idiom.',
        'Each arrow block is its own scope, so a variable declared in one case cannot clash with another, a common annoyance with the old form where the whole switch body is one block. The two forms cannot be mixed in one switch. Arrow labels work in switch **statements** as well as expressions, so you can modernise an old switch without making it return anything.'],
      c: ['key', 'With ->, exactly one branch runs. Use commas for several constants: case 1, 2, 3 ->.'], on: ['arrow'], dim: ['classic'], o: { mem: { c: ['case MON, TUE -> work();', 'case SAT, SUN -> rest();', 'no break needed', 'each case is its own scope'], hl: [2] } }, note: 'switch (day) { case SATURDAY, SUNDAY -> rest(); default -> work(); }', m: ['->', 'no', '14'], v: 'Java 14' },
    { tag: 'CONCEPT', n: 'Expressions', h: 'Switch expressions produce a value',
      p: ['A switch can now be an **expression**: `int days = switch (month) { case FEB -> 28; case APR, JUN, SEP, NOV -> 30; default -> 31; };`. The whole switch evaluates to the value of the chosen branch, so it can initialise a `final` variable, be returned, or be passed as an argument. This removes the pattern of declaring a variable, assigning it in every branch and hoping none was missed.',
        'When a branch needs several statements, use a block and finish it with **`yield value;`**: `case 3 -> { log("three"); yield 30; }`. `yield` (a contextual keyword, Java 14) leaves the switch expression with a value; `return` inside a switch expression is a compile error, because it would leave the method from the middle of an expression. The classic colon form can also be an expression, using `yield` instead of `break`.'],
      c: ['key', 'A switch expression must produce a value on every path: an expression, a block ending in yield, or a throw.'], on: ['expr'], o: { mem: { c: ['case FEB -> 28;', 'case APR, JUN, SEP, NOV -> 30;', 'default -> { log(); yield 31; }'], hl: [2] } }, note: 'int len = switch (s) { case "a" -> 1; default -> { int n = s.length(); yield n; } };', m: ['yield', 'no', '14'], v: 'Java 14' },
    { tag: 'THEORY', n: 'Exhaustiveness', h: 'Theory: a switch expression must cover every value',
      p: ['Because an expression must always produce a value, a switch **expression** must be **exhaustive**: for `int` or `String` selectors you need a `default`; for an **enum** it is enough to list every constant, with no `default`. If someone later adds a constant to the enum and recompiles, the switch stops compiling, pointing at every place that must handle it. A `default` would silently swallow the new constant.',
        'What if the enum changes **without** recompiling the switch, in a separately compiled library? The compiler inserts a hidden default that throws: `IncompatibleClassChangeError` in Java 14–20 and `MatchException` since Java 21. Classic switch **statements** are not required to be exhaustive (an unmatched value just runs nothing), but a statement that uses patterns or `case null` must be.'],
      c: ['tip', 'For enums, list every constant and omit default in switch expressions: adding a constant then breaks the build instead of the behaviour.'], on: ['expr'], bad: ['classic'], o: { mem: { c: ['enum: all constants → exhaustive', 'int/String: default required', 'new constant → compile error ✓', 'separately compiled → MatchException (21)'], hl: [2] } }, note: 'error: the switch expression does not cover all possible input values', m: ['enum', 'no', '14'] },
    { tag: 'CONCEPT', n: 'Type patterns', h: 'Pattern matching in switch (Java 21)',
      p: ['**Java 21** (JEP 441, previewed in 17–20) lets a case test a **type** and bind a variable: `case Integer i -> "int " + i;`, `case String s -> "text of length " + s.length();`. The selector can be any reference type, such as `Object`. This replaces chains of `if (o instanceof Integer i) … else if (o instanceof String s) …`, which is the same feature for single tests (pattern matching for `instanceof`, Java 16).',
        'Cases are tested **top to bottom**, so order matters, and the compiler enforces **dominance**: a case that can never match because an earlier one catches everything it would (`case CharSequence cs` before `case String s`) is a compile error. A plain `default` or a total pattern (`case Object o`) must come last. Pattern switches must be exhaustive, statements included.'],
      c: ['key', 'Patterns are tried in order; a more general case before a more specific one is a compile error (dominance).'], on: ['pat'], o: { mem: { c: ['case Integer i ->', 'case String s ->', 'case CharSequence cs ->', 'default ->'], hl: [0, 1] } }, note: 'String d = switch (o) { case Integer i -> "int " + i; case String s -> "str " + s; default -> "other"; };', m: ['pattern', 'no', '21'], v: 'Java 21' },
    { tag: 'CONCEPT', n: 'Guards & null', h: '`when` guards and `case null`',
      p: ['A **guard** refines a pattern with a boolean condition: `case Integer i when i > 100 -> "big";` followed by `case Integer i -> "small";`. The guard can use the bound variable. Guarded cases do not count toward dominance or exhaustiveness the way unguarded ones do, so you still need the unguarded case after them. `when` became a contextual keyword for this (Java 21; previews used `&&`).',
        'Classic switches throw `NullPointerException` on a `null` selector. With patterns you may handle it explicitly: `case null -> "missing";`, or combine it with the default as `case null, default -> "other";`. Without a `case null`, a pattern switch still throws NPE for null, which keeps old behaviour. Since **Java 21** enum constants can also be qualified (`case Color.RED`) and mixed with patterns.'],
      c: ['tip', 'Put guarded cases before the unguarded case of the same type; handle null with case null when null is a valid input.'], on: ['pat'], o: { mem: { c: ['case null -> "missing"', 'case Integer i when i > 100 -> "big"', 'case Integer i -> "small"', 'default -> "other"'], hl: [0, 1] } }, note: 'case String s when s.isBlank() -> "blank";   case String s -> s;', m: ['when', 'no', '21'], v: 'Java 21' },
    { tag: 'CONCEPT', n: 'Sealed + records', h: 'Sealed types and record patterns: exhaustive without default',
      p: ['A **sealed** interface (Java 17) lists its permitted implementations: `sealed interface Shape permits Circle, Square, Rect {}`. A switch over a `Shape` that covers all three is exhaustive **without** a `default`, and adding a fourth permitted type makes every such switch fail to compile until it is handled. This is the Java form of algebraic data types, and the main reason pattern switch exists.',
        '**Record patterns** (Java 21, JEP 440) go one step further and take the record apart: `case Rect(double w, double h) -> w * h;`, or with `var`: `case Circle(var r) -> Math.PI * r * r;`. They nest: `case Line(Point(var x1, var y1), Point p2)`. Since **Java 22** an unused component can be written `_`: `case Rect(var w, _) -> w;`. M09 covers records and sealed types in depth.'],
      c: ['key', 'sealed + records + pattern switch = exhaustive data modelling: the compiler finds every switch to update.'], on: ['pat', 'expr'], o: { mem: { c: ['sealed interface Shape permits Circle, Square', 'case Circle(var r) -> π r²', 'case Square(var s) -> s²', 'no default needed'], hl: [3] } }, note: 'double area = switch (shape) { case Circle(var r) -> Math.PI * r * r; case Square(var s) -> s * s; };', m: ['record', 'no', '21'], v: 'Java 21' },
    { tag: 'TRADE-OFF', n: 'Switch vs polymorphism', h: 'Trade-off: pattern switch or a virtual method?',
      p: ['Object-oriented design says “replace switch on type with polymorphism”: give `Shape` an `area()` method and let each class implement it. That is still right when the **set of operations is fixed** and new types are added often, for example plug-ins. Adding a type means adding one class; no switch needs editing.',
        'Pattern switch wins when the **set of types is fixed** (a sealed hierarchy) and new **operations** are added often: rendering, serialising, validating, pricing. Each operation lives in one function with all cases visible, and the compiler checks exhaustiveness. This is the “expression problem”: you choose which axis is cheap to extend. Modern Java supports both styles, and data-oriented programming with records leans on switch.'],
      c: ['tip', 'Many types, few operations → polymorphism. Few closed types, many operations → sealed types + pattern switch.'], on: ['pat'], dim: ['classic'], o: { mem: { c: ['open types → virtual methods', 'closed types → pattern switch', 'expression problem'], hl: [1] } }, note: 'shape.area()   vs   switch (shape) { case Circle c -> …; case Square s -> …; }', m: ['both', 'no', '17/21'] },
    { tag: 'CASE', n: 'Refactor', h: 'Case: refactoring a classic switch step by step',
      p: ['A typical legacy method: `String label; switch (status) { case 1: label = "new"; break; case 2: case 3: label = "active"; break; default: label = "unknown"; } return label;`. Step one, arrows: `case 1 -> label = "new"; case 2, 3 -> label = "active";`. Step two, expression: `return switch (status) { case 1 -> "new"; case 2, 3 -> "active"; default -> "unknown"; };`. Seven lines become one statement and the forgotten-`break` bug disappears.',
        'Step three changes the model: replace the magic `int` with an `enum Status { NEW, ACTIVE, CLOSED }` and drop the `default`, so the compiler checks coverage. IntelliJ and Eclipse offer these refactorings automatically. Note one semantic difference to check: the classic version silently ignored unmatched values, while a switch expression must handle them.'],
      c: ['key', 'classic → arrows → expression → enum without default: each step removes a class of bugs.'], on: ['classic', 'arrow', 'expr'], o: { mem: { c: ['label = …; break; ×3', 'case 2, 3 -> …', 'return switch (…) { … };', 'enum Status + no default'], hl: [2, 3] } }, note: 'return switch (status) { case NEW -> "new"; case ACTIVE -> "active"; case CLOSED -> "closed"; };', m: ['switch', 'no', '14'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “What changed in switch since Java 8?”',
      p: ['“Java 7 allowed `String`. Java 14 made arrow labels and switch expressions standard: `case A, B ->` never falls through, and a switch can return a value, with `yield` for block bodies. Switch expressions must be exhaustive, so for enums I list all constants without a default and the compiler tells me when a constant is added.”',
        '“Java 21 finalised pattern matching for switch: cases can test types, bind variables, take records apart with record patterns, add `when` guards and handle `case null`. Combined with sealed interfaces from Java 17, the compiler proves a switch handles every subtype without a default. Java 22 added `_` for unused pattern parts, and primitive patterns are in preview.” Naming the versions accurately matters more than detail.'],
      c: ['key', '7 String · 14 arrows + expressions + yield · 17 sealed · 21 patterns, records, when, null · 22 _.'], on: ['arrow', 'expr', 'pat'], note: '7 → 14 → 17 → 21 → 22', m: ['all', 'no', '7–22'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the forms of switch',
      p: ['The classic colon form jumps to a constant label and falls through until `break`; it accepts integral types, enums and `String` and throws on `null`. Arrow labels (14) run exactly one branch and allow comma lists. Switch expressions (14) return a value, use `yield` in blocks, and must be exhaustive.',
        'Pattern switch (21) accepts any type, tests cases in order with dominance checks, supports `when` guards, `case null` and record patterns, and is exhaustive over sealed hierarchies without `default`. Use enums or sealed types instead of magic numbers so the compiler can check coverage.'],
      table: [['Form', 'Falls through', 'Value', 'Exhaustive', 'Since'], ['case X: … break;', 'yes', 'no', 'no', '1.0'], ['case X ->', 'no', 'no', 'no*', '14'], ['switch expression', 'no', 'yes', 'yes', '14'], ['case Type t ->', 'no', 'either', 'yes', '21'], ['case Rec(var a, _)', 'no', 'either', 'yes', '21 / 22'], ['case X when cond', 'no', 'either', 'yes', '21']],
      c: ['key', 'Prefer arrow labels and switch expressions; use sealed types and patterns for type-based logic.'], on: ['classic', 'arrow', 'expr', 'pat'], o: { mem: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: '* statements with patterns or case null must be exhaustive', m: ['all', '—', '1.0–22'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Fall-through in a classic switch, arrow labels with comma lists, a switch expression with yield, and a pattern switch over a sealed hierarchy with guards and case null.', src: `public class Main {
    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

    sealed interface Shape permits Circle, Square, Rect {}
    record Circle(double r) implements Shape {}
    record Square(double side) implements Shape {}
    record Rect(double w, double h) implements Shape {}

    static String classic(int x) {
        StringBuilder sb = new StringBuilder();
        switch (x) {
            case 1: sb.append("one ");
            case 2: sb.append("two ");
                break;
            default: sb.append("other ");
        }
        return sb.toString().trim();
    }

    static int letters(Day d) {
        return switch (d) {
            case MON, FRI, SUN -> 3;
            case TUE -> { int n = "TUESDAY".length(); yield n - 4; }
            case WED, THU, SAT -> 3;
        };
    }

    static double area(Shape s) {
        return switch (s) {
            case Circle(var r) -> Math.PI * r * r;
            case Square(var side) -> side * side;
            case Rect(var w, var h) -> w * h;
        };
    }

    static String describe(Object o) {
        return switch (o) {
            case null -> "null!";
            case Integer i when i > 100 -> "big int " + i;
            case Integer i -> "int " + i;
            case String s when s.isBlank() -> "blank string";
            case String s -> "string of " + s.length();
            case Shape sh -> "shape with area " + Math.round(area(sh));
            default -> "something else: " + o.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        System.out.println(classic(1) + " | " + classic(2) + " | " + classic(9));
        String kind = switch (Day.SAT) {
            case SAT, SUN -> "weekend";
            default -> "weekday";
        };
        System.out.println(kind + " " + letters(Day.TUE));
        for (Object o : new Object[] {7, 512, " ", "Java", new Circle(1), new Rect(2, 3), null, 2.5}) {
            System.out.println(describe(o));
        }
    }
}`, out: `one two | two | other
weekend 3
int 7
big int 512
blank string
string of 4
shape with area 3
shape with area 6
null!
something else: Double` },
  codes: [
    { title: 'JAVA', name: 'Unnamed.java', jdk: 22, note: 'Java 22 (JEP 456): `_` marks record components and variables you do not use.', src: `public class Unnamed {
    record Point(int x, int y) {}
    record Line(Point from, Point to) {}

    static String xs(Object o) {
        return switch (o) {
            case Line(Point(var x1, _), Point(var x2, _)) -> "x from " + x1 + " to " + x2;
            case Point(var x, _) -> "x = " + x;
            default -> "?";
        };
    }

    public static void main(String[] args) {
        System.out.println(xs(new Line(new Point(1, 2), new Point(5, 6))));
        System.out.println(xs(new Point(9, 0)));
        int count = 0;
        for (var _ : new int[] {4, 5, 6}) count++;
        System.out.println(count);
    }
}`, out: `x from 1 to 5
x = 9
3` },
  ],
  quiz: [
    ['What does a classic `case 1: a(); case 2: b(); break;` run for x = 1?', ['a() only', 'a() and b()', 'b() only'], 1, 'Fall-through continues until break.'],
    ['How do you return a value from a block in a switch expression?', ['return', 'break value', 'yield'], 2, 'yield leaves the switch expression with a value.'],
    ['When is a switch over a sealed interface exhaustive without default?', ['Never', 'When every permitted subtype has a case', 'Only for enums'], 1, 'The compiler knows the complete list of subtypes.'],
  ],
  cheat: ['Classic `case X:` falls through until break/return/throw; labels must be constants.', 'Selector: int-like, enum (5), String (7, hashCode + equals); any type with patterns (21).', 'Arrow `case A, B ->` (14): one branch runs, no fall-through, own scope.', 'Switch expression (14): returns a value; blocks end with `yield v;`; must be exhaustive.', 'Enum switch expression: list all constants, no default → new constant breaks the build.', 'Pattern switch (21): `case String s ->`, order matters, dominance checked.', '`when` guards, `case null`, `case null, default ->` (21).', 'Sealed (17) + record patterns (21) → exhaustive without default; `_` for unused parts (22).'],
}),
'methods-params': lesson({
  min: 22,
  learn: ['Name the parts of a method declaration and what makes up its signature', 'Explain why Java is always pass-by-value, for primitives and for references', 'Predict when a change made inside a method is visible to the caller', 'Use `final` parameters and know what they do and do not protect', 'Return several results with a record instead of out-parameters', 'Validate parameters and make defensive copies at API boundaries'],
  met: ['Caller', 'Callee', 'Visible?'],
  boxes: [['caller', 'Caller frame', 'layers', 'local variables'], ['param', 'Parameters', 'cut', 'copies of arguments'], ['heap', 'Heap objects', 'grid', 'shared by reference'], ['ret', 'Return value', 'flag', 'one value or record']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TWO FRAMES', c: ['main: n = 5', 'main: p → Point#1', 'change: n = 5 (copy)', 'change: p → Point#1 (copy of ref)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Can a Java method change the caller’s variables?',
      p: ['Call `increment(count)` and `count` is unchanged. Call `addItem(list)` and the list has a new element. Call `reset(list)` that does `list = new ArrayList<>()` and the caller’s list is untouched. Developers explain these with “primitives by value, objects by reference”, which is the wrong model, and it leads to wrong predictions in interviews and in code reviews.',
        'This lesson builds the right model in one rule: **Java passes every argument by value**, and the value of an object variable is a **reference**. From that rule follow the answers to all the puzzles, plus the practical side of methods: what a signature is, `final` parameters, returning several values, and validating and copying what callers pass in.'],
      c: ['key', 'Every argument is copied. For objects the copy is a reference to the same object.'], on: ['caller', 'param', 'heap'], o: { mem: { hl: [2, 3] } }, note: 'increment(count) → no change   ·   list.add(x) inside → visible   ·   list = new … inside → not visible', m: ['copy', 'copy', 'depends'] },
    { tag: 'THEORY', n: 'Anatomy', h: 'Theory: declaration and signature',
      p: ['A method declaration has modifiers (`public static`), optional type parameters (`<T>`), a **return type** (or `void`), a **name**, a parameter list, an optional `throws` clause and a body: `public static <T> List<T> repeat(T item, int times) throws IllegalArgumentException { … }`. Names are verbs in lowerCamelCase (`calculateTotal`, `isEmpty`, `toString`).',
        'The **signature** is only the **name plus the parameter types**, in order. The return type, parameter names, modifiers and `throws` clause are **not** part of it. Two methods in one class must have different signatures, so `int parse(String s)` and `long parse(String s)` cannot coexist, while `parse(String)` and `parse(String, int)` can (overloading, next lesson). The JVM’s descriptor does include the return type, which matters for bridge methods, but the language rule is name plus parameters.'],
      c: ['key', 'Signature = name + parameter types. Return type and throws are not part of it.'], on: ['param'], dim: ['heap'], o: { mem: { c: ['public static', '<T> List<T>', 'repeat(T item, int times)', 'throws …'], hl: [2] } }, note: 'signature of repeat: repeat(T, int)', m: ['main', 'repeat', '—'] },
    { tag: 'THEORY', n: 'Pass-by-value', h: 'Theory: arguments are copied into new local variables',
      p: ['When you call `m(a, b)`, the JVM evaluates each argument left to right, creates a new **frame** for `m`, and **copies** each value into the matching parameter, which is just a local variable of `m`. For a primitive the copy is the number itself. For an object, the variable holds a **reference** (an address-like handle), and the copy is a second reference to the **same** object on the heap.',
        'So there are always two variables, the caller’s and the parameter, and they never alias each other. What they may share is the **object** both references point to. Java has no `&` or `ref` parameters as in C++ or C#; there is no way for a method to make the caller’s variable point somewhere else. The JLS states it directly: parameters are initialised with the argument values.'],
      c: ['key', 'Two variables, never one. They may point to one shared object.'], on: ['caller', 'param', 'heap'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'void change(int n, Point p)   // n: copy of 5 · p: copy of the reference to Point#1', m: ['5', '5', 'no'], hub: [['py', 'parameters']] },
    { tag: 'CONCEPT', n: 'Primitives', h: 'Primitives: nothing the method does is visible',
      p: ['`static void increment(int n) { n++; }` changes only its own copy. After `int count = 5; increment(count);`, count is still 5. The same holds for every primitive type and for the wrappers (`Integer`, `Long`): `n++` on an `Integer` parameter creates a **new** `Integer` object and points the local copy at it, because wrappers are immutable.',
        'To get a value back, **return** it: `count = increment(count);` with `static int increment(int n) { return n + 1; }`. This is the normal style in Java and makes data flow visible at the call site. Legacy code sometimes passes a one-element array or an `AtomicInteger` as a mutable holder; that works because the method mutates a shared object, but a return value is almost always clearer.'],
      c: ['tip', 'To change a caller’s number, return the new value and let the caller assign it.'], on: ['param'], bad: ['caller'], o: { mem: { c: ['main: count = 5', 'increment: n = 5 → 6', 'main: count = 5 (unchanged)'], hl: [2] } }, note: 'int count = 5;  increment(count);  // count == 5', m: ['5', '6', 'no'] },
    { tag: 'CONCEPT', n: 'Mutation', h: 'Mutating the shared object is visible',
      p: ['`static void addItem(List<String> list) { list.add("x"); }` uses its reference copy to reach the **same** `ArrayList` the caller has, and changes it. The caller sees the new element, not because the variable was passed by reference, but because both variables point to one object. Setting fields (`p.x = 10`), filling arrays (`arr[0] = 1`) and appending to a `StringBuilder` all work this way.',
        'This is how most Java APIs communicate: `Collections.sort(list)` sorts the caller’s list in place, `Arrays.fill(arr, 0)` fills the caller’s array. It is also a source of surprises when a method you call mutates an argument you did not expect it to. Document mutating methods clearly (the JDK names them: `sort` sorts in place, `sorted` returns a new stream) and prefer immutable arguments where you can.'],
      c: ['key', 'A method can change the object a parameter points to; the caller sees it.'], on: ['heap'], o: { mem: { c: ['main: list → ArrayList#1 []', 'addItem: list → ArrayList#1', 'list.add("x")', 'main sees [x]'], hl: [3] } }, note: 'addItem(list);   // caller’s list now contains "x"', m: ['[x]', '[x]', 'yes'] },
    { tag: 'PROBLEM', n: 'Reassignment', h: 'Problem: reassigning a parameter changes nothing outside',
      p: ['`static void reset(List<String> list) { list = new ArrayList<>(); }` points its **local copy** at a new list; the caller’s variable still points to the old one, contents and all. The famous test is `swap(Point a, Point b) { Point t = a; a = b; b = t; }`: it swaps the two local references and has no effect on the caller. If Java were pass-by-reference, swap would work. It does not, and that settles the question.',
        'Strings make the same point in disguise: `static void shout(String s) { s = s.toUpperCase(); }` does nothing for the caller, because `toUpperCase` returns a new `String` and the assignment only changes the local. Immutable types cannot be changed through a parameter at all; with them, returning the new value is the only option.'],
      c: ['warn', 'Assigning to a parameter is invisible to the caller. If you need a new object, return it.'], bad: ['param'], on: ['caller'], o: { mem: { c: ['main: a → P#1, b → P#2', 'swap: a → P#2, b → P#1 (locals)', 'main: a → P#1, b → P#2'], hl: [2] } }, note: 'swap(a, b);   // a and b in main are unchanged', m: ['P#1', 'P#2', 'no'] },
    { tag: 'CONCEPT', n: 'final params', h: '`final` parameters and what they guarantee',
      p: ['Declaring `void m(final List<String> items)` forbids assigning `items = …` inside the method. It does **not** make the list unmodifiable: `items.add("x")` still compiles and runs. `final` protects the **variable**, not the **object**. It has no effect on the caller and is not part of the signature, so an overriding method may add or drop it.',
        'Some teams mark all parameters `final` to prevent accidental reassignment, others treat reassigning parameters as a lint warning instead and keep signatures short. Before Java 8 `final` was required for parameters used inside anonymous classes; since Java 8 being **effectively final** (never reassigned) is enough for lambdas and anonymous classes. To protect the object, pass an immutable one (`List.copyOf`) or an unmodifiable view.'],
      c: ['tip', 'final stops reassignment of the parameter, not mutation of the object it points to.'], on: ['param'], dim: ['ret'], o: { mem: { c: ['final List items', 'items = new … ✗', 'items.add("x") ✓', 'effectively final → usable in lambdas (8)'], hl: [2] } }, note: 'void m(final List<String> items) { items.add("x"); /* ok */  items = null; /* error */ }', m: ['final', 'ref', 'mutable'] },
    { tag: 'SOLUTION', n: 'Many results', h: 'Returning several results: use a record',
      p: ['A Java method returns one value. Other languages use tuples or out-parameters; in Java the idiomatic answer since **Java 16** is a small **record**: `record MinMax(int min, int max) {}` and `static MinMax minMax(int[] a)`. The call site reads `var r = minMax(data); r.min()`, the types are named, and the compiler generates the constructor, accessors, `equals`, `hashCode` and `toString`.',
        'Before records people returned arrays (`int[] {min, max}`, unnamed and untyped), `Map`s, or mutated holder objects passed in. Those still work but hide meaning. A record can even be declared **locally** inside the method that uses it. When the result may be absent, return `Optional<T>` rather than `null`; when it may fail, throw or return a result type (M09 shows sealed result types).'],
      c: ['key', 'Need two results? Return a record. It names both values and costs one line.'], on: ['ret'], o: { mem: { c: ['record MinMax(int min, int max)', 'return new MinMax(lo, hi);', 'r.min(), r.max()'], hl: [0] } }, note: 'record MinMax(int min, int max) {}   static MinMax minMax(int[] a) { … }', m: ['—', 'MinMax', 'yes'], v: 'Java 16' },
    { tag: 'SOLUTION', n: 'Validation', h: 'Validate arguments at the boundary',
      p: ['A public method should reject invalid arguments **immediately**, with a clear exception, rather than fail later somewhere confusing. `Objects.requireNonNull(name, "name")` throws `NullPointerException` with a message. For ranges and states throw `IllegalArgumentException` or `IllegalStateException`; `Objects.checkIndex(i, size)` (Java 9) throws `IndexOutOfBoundsException` and is a JIT intrinsic.',
        'Fail fast at the boundary, trust inside: private helpers called only from validated code need not re-check. Document preconditions in Javadoc (`@throws IllegalArgumentException if times is negative`). `assert` statements are disabled by default (enable with `-ea`), so they are for internal invariants in development, never for validating callers’ input.'],
      c: ['tip', 'Public methods: Objects.requireNonNull and IllegalArgumentException at the top. assert is off in production.'], on: ['param'], bad: ['caller'], o: { mem: { c: ['requireNonNull(name, "name")', 'if (n < 0) throw new IllegalArgumentException', 'Objects.checkIndex(i, size) (9)'], hl: [0] } }, note: 'this.name = Objects.requireNonNull(name, "name must not be null");', m: ['null', 'NPE', 'early'] },
    { tag: 'CASE', n: 'Defensive copies', h: 'Case: defensive copies at API boundaries',
      p: ['A class `Meeting(Date start)` that stores the caller’s `Date` can be changed from outside: the caller keeps a reference and calls `start.setTime(…)` later, bypassing every check the constructor made. Effective Java (item 50) prescribes **defensive copies**: copy mutable arguments on the way in (`this.start = new Date(start.getTime())`), validate the **copy**, and copy again on the way out of getters.',
        'Modern Java removes most of the need: `java.time` types (`Instant`, `LocalDate`) are immutable, and `List.copyOf(list)` (Java 10) makes an immutable copy (returning the argument itself if it is already immutable). In records, put `items = List.copyOf(items);` in the compact constructor. The general rule: never store a mutable object you do not own without copying it.'],
      c: ['key', 'Copy mutable inputs before validating and storing them; prefer immutable types so no copy is needed.'], on: ['heap'], bad: ['caller'], o: { mem: { c: ['caller: d → Date#1', 'Meeting.start → Date#1 ✗ shared', 'Meeting.start → Date#2 ✓ copy'], hl: [1] } }, note: 'this.items = List.copyOf(items);   // immutable snapshot (Java 10)', m: ['Date#1', 'Date#2', 'no'] },
    { tag: 'CASE', n: 'Other languages', h: 'Case: how Java compares with C++, C# and Python',
      p: ['C++ supports both: `void f(int x)` copies, `void f(int& x)` passes a reference to the caller’s variable, so `swap(a, b)` can work. C# has `ref` and `out` parameters for the same purpose. Java deliberately has neither, which keeps every call’s effect on local variables obvious: after `m(x)`, `x` itself still holds what it held.',
        'Python’s model is the same as Java’s for objects, often called “pass by object reference” or “call by sharing”: the function gets a new name bound to the same object. Because Python has no primitives, everything follows that rule. Knowing that Java, Python and JavaScript share the semantics, and that C++ and C# can do more, is a good way to show you understand the term rather than repeating a slogan.'],
      c: ['tip', '“Call by sharing” is the precise name for what Java, Python and JavaScript do with objects.'], on: ['param', 'heap'], o: { mem: { c: ['C++: f(int& x) → true reference', 'C#: ref / out', 'Java: always value (refs copied)', 'Python: call by sharing'], hl: [2] } }, note: 'C++: void swap(int& a, int& b)   ·   Java: impossible for caller variables', m: ['C++', 'Java', 'differs'], hub: [['py', 'parameters']] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Is Java pass-by-value or pass-by-reference?”',
      p: ['“Always pass-by-value. Each argument is copied into the method’s parameter, which is a new local variable. For an object, the variable’s value is a reference, so the method gets a copy of the reference that points to the same object.” Then show both consequences: “mutating the object through the parameter is visible to the caller; reassigning the parameter is not.”',
        'Clinch it with the swap test: “a `swap(Point a, Point b)` that exchanges the parameters has no effect on the caller, which would be impossible with pass-by-reference.” If asked how to return two things, answer “return a record”; if asked how to protect an argument, answer “immutable types or a defensive copy”. Avoid saying “objects are passed by reference”: that is the answer interviewers are trying to catch.'],
      c: ['key', 'Always by value; object values are references. Mutation visible, reassignment not; swap proves it.'], on: ['caller', 'param', 'heap'], note: 'swap(a, b) has no effect → Java is not pass-by-reference', m: ['value', 'value', 'object only'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: methods and parameters',
      p: ['A signature is the name plus parameter types. Every call copies each argument into a fresh parameter variable: primitives copy the number, objects copy the reference. Changes to a shared object are visible; assignments to parameters are not; wrappers and Strings are immutable, so nothing about them can change.',
        '`final` parameters forbid reassignment only. Return a record for several results, `Optional` for maybe-absent results. Validate public inputs with `requireNonNull` and `IllegalArgumentException`, and copy mutable arguments you keep.'],
      table: [['Inside the method', 'Caller sees it?'], ['n++ on int parameter', 'no'], ['s = s.toUpperCase()', 'no'], ['list.add(x)', 'yes'], ['arr[0] = 1', 'yes'], ['p.x = 10', 'yes'], ['list = new ArrayList<>()', 'no'], ['swap(a, b)', 'no']],
      c: ['key', 'Ask: does the method change a variable (never visible) or an object (visible)?'], on: ['caller', 'param', 'heap', 'ret'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'pass-by-value · references are values · mutation vs reassignment', m: ['value', 'copy', 'objects'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Each call shows one consequence of pass-by-value: primitives, wrappers and Strings unchanged, shared objects mutated, reassignment and swap invisible, and a record for two results.', src: `import java.util.ArrayList;
import java.util.List;

public class Main {
    static class Point {
        int x, y;
        Point(int x, int y) { this.x = x; this.y = y; }
        public String toString() { return "(" + x + "," + y + ")"; }
    }

    record MinMax(int min, int max) {}

    static void increment(int n) { n++; }
    static void incrementBoxed(Integer n) { n++; }
    static void shout(String s) { s = s.toUpperCase(); }
    static void addItem(List<String> list) { list.add("x"); }
    static void reset(List<String> list) { list = new ArrayList<>(); list.add("new"); }
    static void move(Point p) { p.x = 100; }
    static void replace(Point p) { p = new Point(-1, -1); }
    static void swap(Point a, Point b) { Point t = a; a = b; b = t; }
    static void fill(final int[] arr) { arr[0] = 42; }

    static MinMax minMax(int[] a) {
        int lo = a[0], hi = a[0];
        for (int v : a) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
        return new MinMax(lo, hi);
    }

    public static void main(String[] args) {
        int count = 5;
        Integer boxed = 5;
        String word = "hi";
        increment(count);
        incrementBoxed(boxed);
        shout(word);
        System.out.println(count + " " + boxed + " " + word);

        List<String> list = new ArrayList<>();
        addItem(list);
        reset(list);
        System.out.println(list);

        Point p = new Point(1, 2), q = new Point(3, 4);
        move(p);
        replace(p);
        swap(p, q);
        System.out.println(p + " " + q);

        int[] arr = new int[2];
        fill(arr);
        System.out.println(arr[0]);

        MinMax r = minMax(new int[] {7, -3, 12, 0});
        System.out.println(r + " -> min " + r.min() + ", max " + r.max());
    }
}`, out: `5 5 hi
[x]
(100,2) (3,4)
42
MinMax[min=-3, max=12] -> min -3, max 12` },
  codes: [
    { title: 'JAVA', name: 'Boundary.java', note: 'Validation and a defensive copy: the caller can no longer change the stored list after construction.', src: `import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class Boundary {
    record Team(String name, List<String> members) {
        Team {
            Objects.requireNonNull(name, "name");
            if (name.isBlank()) throw new IllegalArgumentException("name is blank");
            members = List.copyOf(members);            // defensive, immutable copy
        }
    }

    public static void main(String[] args) {
        List<String> people = new ArrayList<>(List.of("Ada", "Linus"));
        Team t = new Team("core", people);
        people.add("Mallory");                         // caller changes its own list
        System.out.println(t.members());
        try {
            new Team(" ", people);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        try {
            t.members().add("Eve");
        } catch (UnsupportedOperationException e) {
            System.out.println("members are immutable");
        }
    }
}`, out: `[Ada, Linus]
rejected: name is blank
members are immutable` },
  ],
  quiz: [
    ['What is part of a method’s signature?', ['Return type', 'Name and parameter types', 'throws clause'], 1, 'Signature = name + parameter types.'],
    ['After `void reset(List l) { l = new ArrayList(); }`, is the caller’s list replaced?', ['Yes', 'No', 'Only if final'], 1, 'Only the local copy of the reference changes.'],
    ['After `void add(List<String> l) { l.add("x"); }`, does the caller see "x"?', ['Yes', 'No', 'Only for ArrayList'], 0, 'Both references point to the same list object.'],
  ],
  cheat: ['Signature = name + parameter types (not return type, not throws).', 'Java is always pass-by-value; object variables hold references, which are copied.', 'Mutating the shared object (add, set field, arr[i] =) → caller sees it.', 'Reassigning a parameter (p = new …) → caller does not see it; swap(a, b) cannot work.', 'Wrappers and String are immutable: `n++`, `s = s.toUpperCase()` change only the local.', '`final` param: no reassignment; object still mutable. Effectively final suffices for lambdas (8).', 'Several results → record (16); maybe-absent → Optional.', 'Public API: `Objects.requireNonNull`, IllegalArgumentException, `List.copyOf` for defensive copies.'],
}),
'overloading-resolution': lesson({
  min: 24,
  learn: ['Define overloading and tell it apart from overriding', 'Apply the three phases of overload resolution: widening, then boxing, then varargs', 'Pick the most specific method and recognise ambiguous calls', 'Predict calls with `null`, `char`, literals and mixed boxed arguments', 'Explain why overloads are chosen from the static type at compile time', 'Avoid the `List.remove(int)` vs `remove(Object)` trap and design safe overloads'],
  met: ['Argument', 'Phase', 'Chosen'],
  boxes: [['call', 'Call site', 'code', 'f(arg) · static types'], ['p1', 'Phase 1', 'check', 'subtype + widening'], ['p2', 'Phase 2', 'layers', '+ boxing / unboxing'], ['p3', 'Phase 3', 'grid', '+ varargs']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CANDIDATES FOR f(5)', c: ['f(long) ← phase 1', 'f(double) ← phase 1', 'f(Integer) ← phase 2', 'f(Object) ← phase 2', 'f(int...) ← phase 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which `print` does `print(5)` call?',
      p: ['`PrintStream` has ten `println` methods: for `boolean`, `char`, `int`, `long`, `float`, `double`, `char[]`, `String`, `Object` and none. `println(\'A\')` prints A, `println(65)` prints 65, `println((Object) "x")` still prints x, and `println(null)` does not compile. Somebody has to decide which method each call means, and that somebody is the **compiler**, using a precise algorithm.',
        'Overloading puzzles are interview favourites because the algorithm has non-obvious steps: widening beats boxing, boxing beats varargs, the most specific method wins, and some calls are simply ambiguous. The famous production bug is `list.remove(i)` on a `List<Integer>`. This lesson gives the algorithm in the order javac runs it, then the traps.'],
      c: ['key', 'Overload resolution happens at compile time, from the static types of the arguments.'], on: ['call', 'p1', 'p2', 'p3'], o: { mem: { hl: [0] } }, note: 'System.out.println(\'A\') → println(char)   ·   println(65) → println(int)', m: ['5', '1', 'f(long)'] },
    { tag: 'THEORY', n: 'Overloading', h: 'Theory: overloading vs overriding',
      p: ['**Overloading** means several methods in one class (or inherited into it) share a **name** but differ in **parameter types**: `max(int, int)`, `max(long, long)`, `max(double, double)`. They are different methods that happen to share a name; return type alone cannot distinguish them. The choice is made by the **compiler** and baked into the bytecode as a specific method descriptor.',
        '**Overriding** means a subclass redefines a method with the **same signature** as its superclass; the choice between the two versions happens at **run time** from the object’s actual class (dynamic dispatch, covered in M08). A single call can involve both: the compiler first picks an overload from the static types, then the JVM picks the override of **that** overload from the runtime class.'],
      table: [['', 'Overloading', 'Overriding'], ['Where', 'same class (or inherited)', 'subclass'], ['Parameters', 'must differ', 'must be the same'], ['Return type', 'free', 'same or covariant'], ['Chosen', 'compile time, static types', 'run time, object class'], ['Also called', 'static polymorphism', 'dynamic polymorphism']],
      c: ['key', 'Overload = compile-time choice by parameter types. Override = run-time choice by object class.'], on: ['call'], dim: ['p3'], o: { mem: { c: ['max(int, int)', 'max(long, long)', 'max(double, double)'], hl: [0] } }, note: 'Math.max(1, 2) → max(int, int)   ·   Math.max(1, 2L) → max(long, long)', m: ['1, 2', '1', 'max(int,int)'] },
    { tag: 'THEORY', n: 'Three phases', h: 'Theory: javac’s three phases',
      p: ['The specification (JLS 15.12.2) finds the **applicable** methods in up to three phases and **stops at the first phase that finds any**. **Phase 1**: only subtyping and widening primitive conversions are allowed; no boxing, no unboxing, no varargs. **Phase 2**: boxing and unboxing are allowed too. **Phase 3**: variable-arity (varargs) methods are considered.',
        'The phases exist for **backward compatibility**. Code written before Java 5 had no boxing and no varargs; when those arrived, the existing calls had to keep calling the same methods. Because phase 1 is exactly the old rule set, a pre-Java-5 call that found a method in phase 1 still finds it there, even if a new boxing or varargs overload would also fit. Hence the slogan: **widening beats boxing beats varargs**.'],
      c: ['key', 'Phase 1 widening/subtyping → phase 2 boxing → phase 3 varargs. The first phase with a candidate decides.'], on: ['p1', 'p2', 'p3'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'f(long) and f(Integer): f(5) → f(long), found in phase 1 before boxing is tried', m: ['5', '1', 'f(long)'], v: 'Java 5' },
    { tag: 'CONCEPT', n: 'Phase 1', h: 'Phase 1: exact match, widening and subtyping',
      p: ['In phase 1 an argument fits a parameter if it has the same type, a **wider** primitive type (`int` → `long`, `float`, `double`; `char` → `int`), or a **supertype** for references (`String` → `CharSequence` → `Object`). So `f(\'A\')` with `f(int)` and `f(Character)` calls `f(int)`: char-to-int widening is phase 1, boxing to `Character` would be phase 2.',
        'Phase 1 never narrows: `f(5L)` cannot call `f(int)`, and `byte b = 1; f(b);` can call `f(int)` or `f(long)` but never `f(Byte)` while a phase-1 method exists. Integer literals are `int`, so with only `f(short)` and `f(Long)` declared, `f(5)` does not compile at all: `int` does not widen to `short`, and it boxes to `Integer`, not `Long`.'],
      c: ['tip', 'An int literal never becomes a short, byte or Long in a method call. Cast or suffix it: f((short) 5), f(5L).'], on: ['p1'], dim: ['p2', 'p3'], o: { mem: { c: ['char → int ✓', 'int → long → float → double ✓', 'String → Object ✓', 'int → short ✗, int → Long ✗'], hl: [3] } }, note: 'f(\'A\') with f(int), f(Character) → f(int)', m: ['\'A\'', '1', 'f(int)'] },
    { tag: 'CONCEPT', n: 'Most specific', h: 'Choosing the most specific method',
      p: ['If a phase finds several applicable methods, javac picks the **most specific**: method m1 is more specific than m2 if every argument list m1 accepts would also be accepted by m2. `f(String)` is more specific than `f(Object)`; `f(int)` is more specific than `f(long)`, which is more specific than `f(double)`. So `f(5)` with `f(long)` and `f(double)` picks `f(long)`.',
        'This is why `println(null)` fails: `null` fits `println(char[])`, `println(String)` and `println(Object)`; `char[]` and `String` are both more specific than `Object` but neither is more specific than the other, so the call is **ambiguous**. With only `f(String)` and `f(Object)`, `f(null)` calls `f(String)`. Casting resolves it: `println((String) null)` prints `null`.'],
      c: ['key', 'Among applicable methods the most specific wins; if no single one is most specific, the call is ambiguous.'], on: ['p1'], bad: ['call'], o: { mem: { c: ['f(String) vs f(Object): f(null) → f(String)', 'f(String) vs f(Integer): f(null) → ambiguous', 'println(null) → ambiguous', 'println((String) null) → prints null'], hl: [1, 2] } }, note: 'error: reference to println is ambiguous: println(char[]) and println(String)', m: ['null', '1', 'ambiguous'] },
    { tag: 'CONCEPT', n: 'Phase 2', h: 'Phase 2: boxing and unboxing',
      p: ['Only when no method fits in phase 1 does javac allow **boxing** (`int` → `Integer`) and **unboxing** (`Integer` → `int`), each optionally followed by widening of the result: `int` → `Integer` → `Number` → `Object` is fine, and `Integer` → `int` → `long` is fine. What is **not** allowed is widening then boxing: `int` cannot become a `Long`, because that would need `int` → `long` → `Long`.',
        'So `f(Object)` and `f(long)`: `f(5)` calls `f(long)` (phase 1). `f(Object)` and `f(Long)`: `f(5)` calls `f(Object)`, via `Integer`. Mixed arguments are where ambiguity appears: `f(Integer, long)` and `f(long, Integer)` are both phase-2 applicable to `f(1, 1)`, and neither is more specific, so javac reports an ambiguity.'],
      c: ['warn', 'Boxing goes to the matching wrapper only: an int boxes to Integer, never to Long or Double.'], on: ['p2'], dim: ['p1'], o: { mem: { c: ['int → Integer → Number → Object ✓', 'Integer → int → long ✓', 'int → long → Long ✗', 'f(Integer, long) / f(long, Integer) ← f(1, 1) ambiguous'], hl: [2, 3] } }, note: 'f(Object) vs f(Long):  f(5) → f(Object)  (Integer is an Object, not a Long)', m: ['5', '2', 'f(Object)'] },
    { tag: 'CONCEPT', n: 'Phase 3', h: 'Phase 3: varargs is the last resort',
      p: ['A varargs method `f(int... xs)` matches any number of `int`s, but it is only considered in **phase 3**. So with `f(int, int)` and `f(int...)`, `f(1, 2)` calls the fixed-arity method and `f(1, 2, 3)` the varargs one. With `f(long)` and `f(int...)`, `f(5)` calls `f(long)`. The varargs lesson next covers how the array is built.',
        'Varargs overloads are a classic source of ambiguity. `f(int...)` and `f(Integer...)` are both phase-3 applicable to `f(1)` and to `f()`, and neither is more specific, so both calls fail. `f(Object...)` with a `null` argument passes a null **array**, not an array containing null, and javac warns about it. Effective Java (item 53) advises: overload varargs methods with care, or not at all.'],
      c: ['tip', 'Do not offer two varargs overloads that differ only in boxing; callers will hit ambiguity errors.'], on: ['p3'], dim: ['p1', 'p2'], o: { mem: { c: ['f(int, int) ← f(1, 2)', 'f(int...) ← f(1, 2, 3)', 'f(int...) vs f(Integer...) ← f(1) ambiguous'], hl: [2] } }, note: 'f(int...) and f(Integer...):  f(1) → error: reference to f is ambiguous', m: ['1, 2, 3', '3', 'f(int...)'] },
    { tag: 'PROBLEM', n: 'Static type', h: 'Problem: overloads follow the static type, not the object',
      p: ['`static void show(Object o)` and `static void show(String s)`. `Object x = "hello"; show(x);` calls **`show(Object)`**: the compiler only knows that x is an `Object`, so that is the overload it picks, even though the object is a `String`. Overloading is **not** dynamic dispatch. People who expect “the method for the real type” are thinking of overriding.',
        'The same trap breaks `equals`: writing `public boolean equals(Point other)` in class `Point` **overloads** `equals(Object)` instead of overriding it. `p1.equals(p2)` with both declared as `Point` calls the new method, but `list.contains(p)` and `HashSet` call `equals(Object)` and get identity comparison. Always declare `equals(Object)` and put `@Override` on it, so the compiler rejects the overload.'],
      c: ['warn', '`equals(Point other)` overloads, it does not override. Use `equals(Object o)` with @Override.'], bad: ['call'], on: ['p1'], o: { mem: { c: ['Object x = "hello"', 'show(x) → show(Object)', 'show((String) x) → show(String)'], hl: [1] } }, note: 'Object x = "hello";  show(x);   // show(Object), chosen from the static type', m: ['x', '1', 'show(Object)'] },
    { tag: 'CASE', n: 'List.remove', h: 'Case: `List.remove(int)` vs `List.remove(Object)`',
      p: ['`List<Integer>` has `remove(int index)` and `remove(Object o)`. With `List<Integer> xs = new ArrayList<>(List.of(10, 20, 30));`, `xs.remove(1)` calls **`remove(int)`** (phase 1, exact match) and removes **20**, the element at index 1, not the value 1. To remove the value, force phase 2 or a reference type: `xs.remove(Integer.valueOf(1))` or `xs.remove((Integer) 1)`.',
        'The overloads were designed before generics and boxing existed, when lists held only objects and nobody passed an `int` as an element. Java 5 made the combination legal and ambiguous to humans. `Set` has no index methods and no such trap; for `List`, `removeIf(x -> x == 1)` or `remove(Integer.valueOf(…))` make intent explicit. Interviewers love this one.'],
      c: ['warn', '`intList.remove(1)` removes index 1. Use `remove(Integer.valueOf(1))` to remove the value 1.'], bad: ['p1'], on: ['p2'], o: { mem: { c: ['[10, 20, 30]', 'remove(1) → index 1 → [10, 30]', 'remove(Integer.valueOf(10)) → [30]'], hl: [1] } }, note: 'xs.remove(1)   // removes the element at index 1', m: ['1', '1', 'remove(int)'] },
    { tag: 'TRADE-OFF', n: 'API design', h: 'Trade-off: when to overload and when to rename',
      p: ['Overloading is good when the methods do **the same thing** for different input types and any of them is acceptable: `Math.max`, `String.valueOf`, `println`. It becomes dangerous when overloads with the **same number of parameters** do different things, or when arguments can convert into several of them. Effective Java item 52: avoid confusing overloads; never export two overloads with the same number of parameters whose types can be converted into each other.',
        'The fix is often a different **name**: `ObjectOutputStream` has `writeInt`, `writeLong`, `writeBoolean` rather than `write(int)`, `write(long)`; `List` would have been safer with `removeAt(int)`. Static factory methods such as `Duration.ofSeconds` and `ofMillis` name the meaning of a `long` instead of overloading constructors.'],
      c: ['tip', 'Same behaviour for different types → overload. Different behaviour or convertible types → different names.'], on: ['call'], o: { mem: { c: ['String.valueOf(int/long/char/Object) ✓', 'writeInt / writeLong ✓', 'remove(int) / remove(Object) ✗'], hl: [2] } }, note: 'Duration.ofSeconds(5) vs Duration.ofMillis(5)   // names instead of overloads', m: ['5', '—', 'named'] },
    { tag: 'CASE', n: 'Lambdas', h: 'Case: overloads that take lambdas',
      p: ['Since Java 8, overloads that differ by functional interface can be ambiguous with **implicitly typed lambdas**. `ExecutorService.submit` has `submit(Runnable)` and `submit(Callable<T>)`. `submit(() -> doWork())` picks `Callable` if `doWork()` returns a value and `Runnable` if it is `void`; `submit(() -> { throw new IOException(); })` picks `Callable`, the one allowed to throw checked exceptions.',
        'Things get worse with method references and overloaded targets, e.g. `Comparator.comparing(Person::getAge)` when `getAge` returns `int`: it works but boxes, and `comparingInt` was added to avoid that. When javac reports “reference to submit is ambiguous”, add a cast `(Callable<String>) () -> …` or give the lambda explicit parameter types. API designers avoid overloading on functional interfaces at the same position.'],
      c: ['tip', 'If a lambda argument makes an overload ambiguous, cast it to the intended functional interface.'], on: ['p1'], dim: ['p3'], o: { mem: { c: ['submit(Runnable)', 'submit(Callable<T>)', '() -> 42 → Callable', '() -> log() (void) → Runnable'], hl: [2, 3] } }, note: 'executor.submit((Callable<Integer>) () -> compute());', m: ['λ', '1', 'Callable'], v: 'Java 8' },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “How does Java choose an overloaded method?”',
      p: ['“At compile time, from the static types of the arguments. javac looks for applicable methods in three phases: first with only subtyping and widening, then allowing boxing and unboxing, then allowing varargs, and stops at the first phase that finds a candidate. Among the candidates it picks the most specific; if none is most specific, the call is a compile error for ambiguity.”',
        '“That ordering preserved pre-Java-5 behaviour. Consequences: `f(long)` beats `f(Integer)` for `f(5)`, a fixed-arity method beats varargs, and `List<Integer>.remove(1)` removes by index. And because it uses static types, `show(Object x)` is chosen for a `String` stored in an `Object` variable, unlike overriding, which dispatches on the runtime class.”'],
      c: ['key', 'Compile time, static types, three phases (widen → box → varargs), most specific wins, else ambiguous.'], on: ['call', 'p1', 'p2', 'p3'], note: 'widening > boxing > varargs   ·   most specific   ·   static type', m: ['args', '1–3', 'specific'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: overload resolution rules',
      p: ['Overloads share a name and differ in parameter types; the compiler chooses one from the arguments’ static types. Phase 1 allows identity, widening and subtyping; phase 2 adds boxing and unboxing (to the matching wrapper only); phase 3 adds varargs. The first phase with applicable methods wins, and within it the most specific method.',
        'Ambiguity arises when two candidates are equally specific: `null` with unrelated reference types, mixed boxed arguments, twin varargs overloads, overloaded functional interfaces. Watch the `List.remove(int)` trap and accidental `equals` overloads; design overloads only for the same behaviour on different types.'],
      table: [['Call', 'Candidates', 'Chosen'], ['f(5)', 'f(long), f(Integer)', 'f(long)'], ['f(5)', 'f(Object), f(Long)', 'f(Object)'], ['f(\'A\')', 'f(int), f(Character)', 'f(int)'], ['f(1, 2)', 'f(int, int), f(int...)', 'f(int, int)'], ['f(null)', 'f(String), f(Object)', 'f(String)'], ['f(null)', 'f(String), f(Integer)', 'ambiguous'], ['xs.remove(1)', 'remove(int), remove(Object)', 'remove(int)']],
      c: ['key', 'Widen, then box, then varargs; most specific wins; static type decides.'], on: ['call', 'p1', 'p2', 'p3'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'phase 1 → phase 2 → phase 3 → most specific → else ambiguous', m: ['any', '1–3', 'specific'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Each line exercises one rule: widening before boxing, boxing before varargs, most specific, null, static type, and the List.remove trap.', src: `import java.util.ArrayList;
import java.util.List;

public class Main {
    static String f(long x)      { return "f(long)"; }
    static String f(Integer x)   { return "f(Integer)"; }
    static String f(int... xs)   { return "f(int...)"; }

    static String g(Object o)    { return "g(Object)"; }
    static String g(Long l)      { return "g(Long)"; }

    static String h(int x)       { return "h(int)"; }
    static String h(Character c) { return "h(Character)"; }

    static String k(int a, int b) { return "k(int,int)"; }
    static String k(int... xs)    { return "k(int...)"; }

    static String s(Object o)    { return "s(Object)"; }
    static String s(String str)  { return "s(String)"; }

    public static void main(String[] args) {
        System.out.println(f(5) + " " + f(Integer.valueOf(5)) + " " + f() + " " + f(1, 2));
        System.out.println(g(5) + " " + g(5L));
        System.out.println(h('A') + " " + h(Character.valueOf('A')));
        System.out.println(k(1, 2) + " " + k(1, 2, 3) + " " + k(1));
        Object x = "hello";
        System.out.println(s(null) + " " + s(x) + " " + s((String) x));

        List<Integer> xs = new ArrayList<>(List.of(10, 20, 30, 1));
        xs.remove(1);
        System.out.println(xs);
        xs.remove(Integer.valueOf(1));
        System.out.println(xs);
        System.out.println((String) null);
    }
}`, out: `f(long) f(Integer) f(int...) f(int...)
g(Object) g(Long)
h(int) h(Character)
k(int,int) k(int...) k(int...)
s(String) s(Object) s(String)
[10, 30, 1]
[10, 30]
null` },
  codes: [
    { title: 'JAVA', name: 'Ambiguous.java', norun: true, note: 'Calls that do not compile. Each error is the compiler refusing to guess.', src: `public class Ambiguous {
    static void a(Integer x, long y) {}
    static void a(long x, Integer y) {}
    static void b(int... xs) {}
    static void b(Integer... xs) {}
    static void c(String s) {}
    static void c(Integer i) {}
    static void d(short s) {}

    public static void main(String[] args) {
        // a(1, 1);                 // error: reference to a is ambiguous (both need boxing)
        // b(1);                    // error: reference to b is ambiguous
        // c(null);                 // error: reference to c is ambiguous
        // d(5);                    // error: incompatible types: possible lossy conversion from int to short
        // System.out.println(null); // error: reference to println is ambiguous
        c((String) null);           // fine: the cast picks c(String)
        d((short) 5);               // fine
    }
}` },
  ],
  quiz: [
    ['Given `f(long)` and `f(Integer)`, what does `f(5)` call?', ['f(Integer)', 'f(long)', 'ambiguous'], 1, 'Widening (phase 1) is tried before boxing (phase 2).'],
    ['What does `listOfIntegers.remove(1)` do?', ['Removes the value 1', 'Removes the element at index 1', 'Does not compile'], 1, 'remove(int) is an exact match in phase 1.'],
    ['When is an overload chosen?', ['At run time from the object’s class', 'At compile time from static types', 'At class loading'], 1, 'Overloading is static; overriding is dynamic.'],
  ],
  cheat: ['Overloading: same name, different parameter types; chosen at compile time from static types.', 'Phase 1: identity, widening, subtyping. Phase 2: + boxing/unboxing. Phase 3: + varargs.', 'First phase with a candidate wins → widening > boxing > varargs.', 'Most specific method wins; if none is, the call is ambiguous.', 'int boxes only to Integer (then Number/Object), never to Long.', '`f(null)`: f(String) beats f(Object); f(String) vs f(Integer) is ambiguous; `println(null)` fails.', '`List<Integer>.remove(1)` removes index 1; use `remove(Integer.valueOf(1))`.', '`equals(Point)` overloads; override `equals(Object)` with @Override.'],
}),
'varargs-recursion': lesson({
  min: 24,
  learn: ['Declare and call varargs methods and explain that they compile to an array parameter', 'Pass an existing array, zero arguments or `null` to a varargs method and predict the result', 'Explain heap pollution with generic varargs and when `@SafeVarargs` is correct', 'Write recursive methods with a base case and trace their call stack', 'Explain `StackOverflowError`, stack depth, `-Xss`, and why Java has no tail-call optimisation', 'Turn recursion into iteration or memoised recursion when depth or repeated work is a problem'],
  met: ['Call', 'Depth', 'Frames'],
  boxes: [['args', 'Varargs', 'grid', 'T... → T[]'], ['frame', 'Stack frame', 'layers', 'locals + return addr'], ['base', 'Base case', 'flag', 'stops recursion'], ['so', 'Stack limit', 'x', 'StackOverflowError']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CALL STACK OF fact(3)', c: ['main', 'fact(3)', 'fact(2)', 'fact(1)', 'fact(0) → 1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How can `printf` take any number of arguments, and how deep can a method call itself?',
      p: ['`String.format("%s is %d", name, age)` takes two extra arguments here and five elsewhere. `List.of`, `Arrays.asList`, `EnumSet.of` and `Path.of` do the same. That is **varargs** (Java 5): a parameter that accepts zero or more values. Underneath it is an ordinary array, and knowing that explains every puzzle about it.',
        '**Recursion** is a method calling itself, the natural way to process trees, nested data and divide-and-conquer algorithms. Each call needs a stack frame, the stack is finite, and Java does not optimise tail calls, so recursion depth is a real limit that throws `StackOverflowError`. This lesson covers both topics because both are about what a call actually costs.'],
      c: ['key', 'Varargs is an array parameter with nicer call syntax. Recursion is limited by the thread’s stack size.'], on: ['args', 'frame', 'base', 'so'], o: { mem: { hl: [1, 2, 3, 4] } }, note: 'static int sum(int... xs)   ·   static long fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }', m: ['fact(3)', '4', '5'] },
    { tag: 'THEORY', n: 'Varargs', h: 'Theory: `T... xs` is a `T[]` built by the caller',
      p: ['`static int sum(int... xs)` declares a **variable-arity** parameter. Inside the method `xs` is an `int[]`: `xs.length`, `xs[0]`, for-each. At each call site the **compiler** creates the array: `sum(1, 2, 3)` compiles to `sum(new int[] {1, 2, 3})`, and `sum()` to `sum(new int[0])`. In the class file the method is marked with the `ACC_VARARGS` flag and its descriptor takes an `int[]`.',
        'Rules: the varargs parameter must be the **last** one and there can be only **one** (`format(String fmt, Object... args)`). `main` can be declared `public static void main(String... args)`. Because the parameter really is an array, you can pass an existing array directly: `sum(myArray)` passes it **as is**, without copying, so the method can modify the caller’s array.'],
      c: ['key', 'Inside the method, varargs is a plain array; the call site allocates it (zero arguments → empty array, never null).'], on: ['args'], dim: ['so'], o: { mem: { c: ['sum(1, 2, 3) → new int[] {1, 2, 3}', 'sum() → new int[0]', 'sum(arr) → arr itself'], hl: [1] } }, note: 'static String join(String sep, String... parts)   // varargs must be last', m: ['sum()', '—', '0'], v: 'Java 5' },
    { tag: 'PROBLEM', n: 'Null & arrays', h: 'Problem: `null`, arrays and `Object...`',
      p: ['With `f(Object... xs)`, the argument decides how the array is formed. `f("a", "b")` → array of 2. `f(new String[] {"a", "b"})` → the `String[]` **is** the array (arrays are covariant, `String[]` is an `Object[]`), so length 2, not 1. `f(null)` passes a **null array**, so `xs.length` throws `NullPointerException`; javac warns “non-varargs call of varargs method with inexact argument type”. `f((Object) null)` passes an array containing one null.',
        'Primitive arrays behave differently: `f(new int[] {1, 2})` gives `xs.length == 1`, because `int[]` is not an `Object[]`, so the whole array becomes a single element. That is why `Arrays.asList(new int[] {1, 2, 3})` returns a `List<int[]>` of size 1, a classic bug. Use `Arrays.stream(ints).boxed().toList()` or an `Integer[]`.'],
      c: ['warn', '`Arrays.asList(intArray)` is a List<int[]> with one element. Primitive arrays are never spread into varargs.'], bad: ['args'], o: { mem: { c: ['f("a", "b") → length 2', 'f(new String[2]) → length 2', 'f(new int[2]) → length 1', 'f(null) → xs == null'], hl: [2, 3] } }, note: 'Arrays.asList(new int[] {1, 2, 3}).size()   // 1', m: ['f(null)', '—', 'null'] },
    { tag: 'CONCEPT', n: 'Generic varargs', h: 'Generic varargs, heap pollution and `@SafeVarargs`',
      p: ['A generic varargs method such as `static <T> List<T> listOf(T... items)` cannot create a real `T[]`, because generics are erased: the compiler creates an `Object[]` or the erased bound. That array can be exposed with the wrong type, a situation called **heap pollution**, which may cause a `ClassCastException` far from the cause. javac therefore warns “possible heap pollution” at the declaration and “unchecked generic array creation” at call sites.',
        'If the method only **reads** the elements and never stores into or returns the array, it is safe, and you say so with **`@SafeVarargs`** (Java 7), which suppresses both warnings. It is allowed on static, final and (since **Java 9**) private methods and on constructors, never on methods that can be overridden. `List.of`, `Arrays.asList`, `Stream.of` and `EnumSet.of` are annotated this way. M11 explains erasure in depth.'],
      c: ['tip', 'Use @SafeVarargs only when the method never writes to the varargs array and never lets it escape.'], on: ['args'], dim: ['frame'], o: { mem: { c: ['<T> f(T... xs) → Object[]', 'warning: possible heap pollution', '@SafeVarargs → read-only use'], hl: [2] } }, note: '@SafeVarargs static <T> List<T> listOf(T... items) { return List.of(items); }', m: ['T...', '—', 'Object[]'], v: 'Java 7' },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Trade-off: every varargs call allocates',
      p: ['Each call to a varargs method allocates a new array, even for one argument. In most code that is irrelevant: escape analysis in the JIT often removes the allocation, and the convenience is worth it. In hot paths it matters, so performance-sensitive APIs provide **fixed-arity overloads** for small counts and varargs only for the rest.',
        '`List.of` has overloads for 0 to 10 elements plus `of(E...)`; `EnumSet.of` has 1 to 5 plus varargs; logging frameworks such as SLF4J have `info(String, Object)` and `info(String, Object, Object)` before `info(String, Object...)`. Effective Java item 53: use varargs judiciously, and when a method needs at least one argument, declare it as `min(int first, int... rest)` so that `min()` is a compile error rather than a runtime exception.'],
      c: ['tip', 'For “one or more”, declare the first parameter separately: `static int min(int first, int... rest)`.'], on: ['args'], o: { mem: { c: ['List.of(e1 … e10) fixed', 'List.of(E... es) beyond', 'min(int first, int... rest)'], hl: [2] } }, note: 'static int min(int first, int... rest)   // min() does not compile', m: ['List.of', '—', '0–10'] },
    { tag: 'THEORY', n: 'Recursion', h: 'Theory: base case, recursive case, call stack',
      p: ['A recursive method solves a problem by calling itself on a **smaller** instance. It needs a **base case** that answers directly (`n == 0 → 1`) and a **recursive case** that reduces toward it (`n * fact(n - 1)`). Missing or unreachable base cases, such as `fact(-1)` with the test `n == 0`, recurse until the stack runs out.',
        'Every call pushes a new **frame** on the thread’s stack, holding its parameters, local variables, operand stack and return address. `fact(3)` pushes frames for 3, 2, 1 and 0; the base case returns 1, and each frame then multiplies and returns as the stack **unwinds**: 1, 1, 2, 6. Each frame has its **own** copy of `n`, which is why recursion works at all: the outer calls wait with their own values.'],
      c: ['key', 'Each recursive call gets its own frame and its own locals; results are combined as the stack unwinds.'], on: ['frame', 'base'], o: { mem: { hl: [1, 2, 3, 4] } }, note: 'fact(3) = 3 * fact(2) = 3 * 2 * fact(1) = 3 * 2 * 1 * fact(0) = 6', m: ['fact(3)', '4', '5'] },
    { tag: 'PROBLEM', n: 'StackOverflowError', h: 'Problem: `StackOverflowError` and stack size',
      p: ['Each thread has a fixed-size stack, by default **1 MB** on 64-bit Linux, macOS and Windows for HotSpot (`-Xss` changes it for new threads, e.g. `-Xss4m`; the `Thread` constructor takes a size hint). A simple recursive method uses tens to a hundred bytes per frame, so depth limits are typically around **10 000 to 50 000** calls, and depend on the JIT: interpreted frames are larger than compiled ones, so the same program can overflow at different depths.',
        'When the stack is full the JVM throws **`StackOverflowError`**, an `Error`, not an `Exception`. Catching it is possible but rarely wise, because the program state may be inconsistent. The usual causes are a missing base case, input deeper than expected (a 100 000-node linked list processed recursively, deeply nested JSON), or accidental mutual recursion such as `toString()` calling another object’s `toString()` that calls back.'],
      c: ['warn', 'Recursion depth proportional to input size (linked lists, long chains) will overflow on large inputs. Use a loop.'], bad: ['so', 'frame'], o: { mem: { c: ['default -Xss ≈ 1 MB', '~10 000–50 000 frames', 'StackOverflowError (an Error)'], hl: [2] } }, note: 'java -Xss4m App   // larger stacks for threads created after start', m: ['f(n)', '~20 000', 'overflow'] },
    { tag: 'CONCEPT', n: 'No TCO', h: 'Java does not eliminate tail calls',
      p: ['A call is a **tail call** when it is the last action of a method: `return loop(n - 1, acc * n);`. Scheme guarantees, and many compilers perform, **tail-call optimisation**: reuse the current frame instead of pushing a new one, so tail recursion runs in constant stack space. Neither javac nor HotSpot does this. A tail-recursive Java method still uses one frame per call and still overflows.',
        'Historical reasons include the JVM’s security model, which once inspected the call stack, and the value of complete stack traces for debugging. Kotlin’s `tailrec` and Scala’s `@tailrec` get around it by compiling the recursion into a **loop**. In Java, you do the same by hand: a tail-recursive method converts mechanically into a `while` loop that updates the parameters.'],
      c: ['key', 'Java has no tail-call optimisation: tail-recursive code still grows the stack. Rewrite it as a loop.'], on: ['frame'], bad: ['so'], o: { mem: { c: ['return loop(n - 1, acc * n)', 'Java: new frame each call', 'Kotlin tailrec / Scala @tailrec → loop'], hl: [1] } }, note: 'while (n > 0) { acc *= n; n--; }   // the loop form of loop(n, acc)', m: ['tail', 'n', 'n'] },
    { tag: 'SOLUTION', n: 'To iteration', h: 'Turning recursion into iteration',
      p: ['Linear recursion (one recursive call per step) becomes a loop with an accumulator: `fact` multiplies in a `for` loop, sum of a list is a for-each. Tree recursion (several calls per step) becomes a loop with an **explicit stack** or queue: push the root, pop a node, process it, push its children. `ArrayDeque` is the right class for that stack; the depth is now limited by heap memory, not by `-Xss`.',
        'Keep recursion where depth is **logarithmic or bounded** and the recursive form is much clearer: balanced trees (depth ≈ 40 for a billion nodes), quicksort and merge sort (depth log n), parsing expressions, generating permutations of small sets. The JDK’s own `Arrays.sort` for objects (TimSort) and dual-pivot quicksort use recursion with bounded depth.'],
      c: ['tip', 'Linear depth → loop. Logarithmic depth → recursion is fine. Trees of unknown depth → explicit ArrayDeque.'], on: ['base', 'frame'], o: { mem: { c: ['fact → for loop', 'DFS → ArrayDeque stack', 'BFS → ArrayDeque queue', 'merge sort → recursion (log n)'], hl: [1] } }, note: 'Deque<Node> stack = new ArrayDeque<>(); stack.push(root); while (!stack.isEmpty()) { … }', m: ['loop', '1', '1'] },
    { tag: 'SOLUTION', n: 'Memoization', h: 'Repeated subproblems: memoise',
      p: ['The textbook `fib(n) = fib(n - 1) + fib(n - 2)` is correct and exponentially slow: `fib(40)` makes over 300 million calls because the same values are recomputed again and again. Depth is only n, so the stack is fine; the problem is **repeated work**. Storing results in an array or `HashMap` the first time (**memoisation**) makes it linear: each `fib(k)` is computed once.',
        'Beware `HashMap.computeIfAbsent` for recursive memoisation: a mapping function that modifies the same map throws `ConcurrentModificationException` since Java 9. Use an explicit `get`/`put`, or better, fill a table **bottom-up** with a loop: `f[i] = f[i - 1] + f[i - 2]`, which is dynamic programming (M34). Use `long` or `BigInteger`: `fib(93)` already overflows a `long`.'],
      c: ['warn', 'Do not memoise recursively with computeIfAbsent on the same HashMap: it throws ConcurrentModificationException since Java 9.'], on: ['base'], bad: ['frame'], o: { mem: { c: ['fib(40) naive → 331 160 281 calls', 'fib(40) memo → 79 calls', 'bottom-up → 40 steps'], hl: [0] } }, note: 'long[] memo = new long[n + 1];   if (memo[n] != 0) return memo[n];', m: ['fib(40)', '40', '79'] },
    { tag: 'CASE', n: 'Real overflow', h: 'Case: recursion in real libraries',
      p: ['Deep inputs crash recursive parsers. Many JSON and XML libraries parse nested structures recursively, so a document nested ten thousand levels deep (`[[[[…]]]]`) can throw `StackOverflowError`, a denial-of-service vector. Jackson 2.15 (2023) added a default maximum nesting depth of 1 000 (`StreamReadConstraints`) for this reason, and SnakeYAML and others added similar limits.',
        'Regular expressions are another source: `java.util.regex` matches some patterns with alternation and repetition recursively, so `(a|b)*` on a very long input can overflow the stack. The defences are the same everywhere: cap the depth of untrusted input, prefer iterative algorithms for data whose depth you do not control, and run risky work in a thread created with a larger stack size.'],
      c: ['key', 'Untrusted input + recursive processing = possible StackOverflowError. Limit nesting depth.'], bad: ['so'], o: { mem: { c: ['JSON [[[[…]]]] × 10 000', 'recursive descent parser', 'StackOverflowError', 'fix: max depth 1 000'], hl: [3] } }, note: 'StreamReadConstraints.builder().maxNestingDepth(1000)   // Jackson 2.15+', m: ['parse', '10 000', 'overflow'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Does Java support tail recursion?”',
      p: ['“Tail-recursive methods compile and run, but neither javac nor HotSpot performs tail-call elimination, so each call still pushes a frame and deep tail recursion throws `StackOverflowError`. The default thread stack is about 1 MB, typically tens of thousands of simple frames, configurable with `-Xss` or a `Thread` constructor.”',
        '“So for linear recursion over large inputs I write a loop, and for trees of unknown depth I use an explicit `ArrayDeque` stack. Recursion is fine for logarithmic depth, like balanced trees or merge sort. For overlapping subproblems such as Fibonacci I memoise or build a table bottom-up.” Mentioning Kotlin’s `tailrec`, which compiles to a loop, shows breadth.'],
      c: ['key', 'No TCO in Java; StackOverflowError at ~1 MB stack; convert to loops or explicit stacks; memoise repeated work.'], on: ['frame', 'so'], note: 'tail call ≠ free in Java → loop / ArrayDeque / -Xss', m: ['tail', 'n', 'n'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: varargs and recursion',
      p: ['Varargs `T...` is the last parameter, compiled to `T[]`; the caller builds the array (empty for no arguments), an existing array is passed as is, `null` gives a null array, and primitive arrays are not spread into `Object...`. Generic varargs risk heap pollution; `@SafeVarargs` marks read-only use. Each call allocates.',
        'Recursion needs a reachable base case; each call gets its own frame; the stack is about 1 MB by default and overflows with `StackOverflowError`. Java has no tail-call elimination. Use loops for linear depth, explicit stacks for unknown depth, memoisation or bottom-up tables for repeated subproblems.'],
      table: [['Topic', 'Rule'], ['Varargs position', 'last, only one'], ['f()', 'empty array'], ['f(array)', 'array passed as is'], ['f(null)', 'null array (warning)'], ['f(intArray) to Object...', 'one element'], ['Generic varargs', '@SafeVarargs if read-only'], ['Recursion limit', '-Xss (≈ 1 MB), StackOverflowError'], ['Tail calls', 'not optimised: write a loop']],
      c: ['key', 'Varargs = array; recursion = frames; Java has neither free arrays nor free tail calls.'], on: ['args', 'frame', 'base', 'so'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'T... → T[]   ·   base case + smaller input   ·   no TCO', m: ['all', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, note: 'Varargs with zero, many, an array, null and a primitive array; then recursion: factorial, a tail-recursive version and its loop, naive vs memoised Fibonacci call counts.', src: `import java.util.Arrays;

public class Main {
    static int sum(int... xs) {
        int s = 0;
        for (int x : xs) s += x;
        return s;
    }

    static String describe(Object... xs) {
        return xs == null ? "null array" : "length " + xs.length;
    }

    static int min(int first, int... rest) {
        int m = first;
        for (int x : rest) m = Math.min(m, x);
        return m;
    }

    static long fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }
    static long factTail(int n, long acc) { return n == 0 ? acc : factTail(n - 1, acc * n); }
    static long factLoop(int n) { long acc = 1; while (n > 0) { acc *= n; n--; } return acc; }

    static long calls = 0;
    static long fib(int n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
    static long fibMemo(int n, long[] memo) {
        calls++;
        if (n < 2) return n;
        if (memo[n] != 0) return memo[n];
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }

    public static void main(String[] args) {
        int[] arr = {4, 5, 6};
        System.out.println(sum() + " " + sum(1, 2, 3) + " " + sum(arr) + " " + min(7, 3, 9));
        System.out.println(describe() + ", " + describe("a", "b") + ", " + describe(new String[] {"x", "y", "z"})
                + ", " + describe(new int[] {1, 2}) + ", " + describe((Object[]) null) + ", " + describe((Object) null));
        System.out.println(Arrays.asList(new int[] {1, 2, 3}).size() + " vs " + Arrays.asList(1, 2, 3).size());

        System.out.println(fact(20) + " " + factTail(20, 1) + " " + factLoop(20));
        calls = 0;
        long f = fib(30);
        long naive = calls;
        calls = 0;
        long g = fibMemo(30, new long[31]);
        System.out.println("fib(30) = " + f + " with " + naive + " calls; memo " + g + " with " + calls + " calls");
    }
}`, out: `0 6 15 3
length 0, length 2, length 3, length 1, null array, length 1
1 vs 3
2432902008176640000 2432902008176640000 2432902008176640000
fib(30) = 832040 with 2692537 calls; memo 832040 with 59 calls` },
  codes: [
    { title: 'JAVA', name: 'Overflow.java', local: 'CheerpJ does not raise a catchable StackOverflowError; run it on a local JDK.', note: 'Unbounded recursion overflows the stack; the same work as a loop does not.', src: `public class Overflow {
    static long depth = 0;
    static void down() { depth++; down(); }

    static long sumTo(long n) { return n == 0 ? 0 : n + sumTo(n - 1); }
    static long sumToLoop(long n) { long s = 0; for (long i = 1; i <= n; i++) s += i; return s; }

    public static void main(String[] args) {
        try {
            down();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after more than 1000 frames: " + (depth > 1000));
        }
        try {
            System.out.println(sumTo(10_000_000));
        } catch (StackOverflowError e) {
            System.out.println("recursive sumTo(10 000 000) overflowed");
        }
        System.out.println("loop: " + sumToLoop(10_000_000));
    }
}`, out: `StackOverflowError after more than 1000 frames: true
recursive sumTo(10 000 000) overflowed
loop: 50000005000000` },
  ],
  quiz: [
    ['What is `xs` inside `static int sum(int... xs)`?', ['A List<Integer>', 'An int[]', 'An Iterable'], 1, 'Varargs is an array parameter.'],
    ['What does Java do with tail calls?', ['Optimises them into jumps', 'Nothing special: each call uses a new frame', 'Forbids them'], 1, 'No tail-call elimination in javac or HotSpot.'],
    ['What is `Arrays.asList(new int[] {1, 2, 3}).size()`?', ['3', '1', '0'], 1, 'The int[] is one element of a List<int[]>.'],
  ],
  cheat: ['`T... xs` = `T[] xs`; must be last and only one; caller allocates the array.', '`f()` → empty array; `f(arr)` → arr itself; `f(null)` → null array; `f((Object) null)` → [null].', 'Primitive arrays are not spread: `Arrays.asList(intArr)` is a List<int[]> of size 1.', 'Generic varargs → heap pollution warning; `@SafeVarargs` on static/final/private (9) methods that only read.', '“One or more”: `min(int first, int... rest)`.', 'Recursion = base case + smaller problem; one frame per call.', 'Default stack ≈ 1 MB (`-Xss`); overflow → StackOverflowError (an Error).', 'No tail-call optimisation in Java: use loops, ArrayDeque stacks, memoisation.'],
}),
'scope-lifetime': lesson({
  min: 22,
  learn: ['Tell scope (where a name is visible) from lifetime (how long the value exists)', 'Apply block scope rules and know which redeclarations Java forbids', 'Recognise shadowing of fields, and use `this.` to reach the field', 'Explain effectively final and why lambdas and inner classes capture copies', 'Use flow scoping of pattern variables in `instanceof` checks', 'Know the lifetimes of locals, fields and static fields, and why the GC may collect earlier'],
  met: ['Name', 'Scope', 'Lifetime'],
  boxes: [['block', 'Block scope', 'layers', '{ … }'], ['field', 'Fields', 'grid', 'object / class'], ['capture', 'Captures', 'cut', 'effectively final copy'], ['life', 'Lifetime', 'clock', 'frame · object · class']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'NESTED SCOPES', c: ['class: static int count', 'object: int x', 'method: int x (shadows)', 'block: int i', 'lambda: captures copy'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does a variable exist, and for how long?',
      p: ['`int total` declared inside an `if` cannot be used after it. A constructor parameter named `name` hides the field `name` until you write `this.name`. A lambda can read a local variable but not one you change later. A loop counter used inside a lambda does not compile, yet the for-each variable does. These are all questions of **scope** (where a name can be used) and **lifetime** (how long the storage exists), and Java has precise rules for both.',
        'This lesson covers block scope and the redeclarations Java forbids, shadowing, effectively final captures, the flow scoping of pattern variables, and the three lifetimes: frame, object and class. Most of these rules exist to prevent a bug that other languages allow.'],
      c: ['key', 'Scope is a compile-time property of names; lifetime is a run-time property of storage.'], on: ['block', 'field', 'capture', 'life'], o: { mem: { hl: [2, 4] } }, note: 'this.name = name;   // parameter shadows the field; this. reaches the field', m: ['name', 'block', 'frame'] },
    { tag: 'THEORY', n: 'Block scope', h: 'Theory: a local is visible from its declaration to the end of its block',
      p: ['A local variable’s scope starts at its declaration and ends at the closing `}` of the **block** that contains it. A variable declared in an `if` block, a loop body, a `try` block or a `case` arrow block does not exist after it. The variable declared in a `for` header belongs to the loop; a variable declared in `catch (IOException e)` belongs to the catch block; a `try`-with-resources resource belongs to the `try` block.',
        'Declare variables in the **smallest** scope that works, as close as possible to their first use (Effective Java item 57). It shortens the time a reader must remember them, prevents accidental reuse of stale values, and lets the same name be reused in sibling blocks: two consecutive `for (int i …)` loops are fine because the first `i` is gone before the second is declared.'],
      c: ['key', 'Scope ends at the closing brace of the declaring block. Declare variables where they are first needed.'], on: ['block'], dim: ['field'], o: { mem: { c: ['{ int a = 1;', '  { int b = 2; a + b ✓ }', '  b ✗ (out of scope)', '}'], hl: [2] } }, note: 'if (ok) { int total = 5; }   System.out.println(total);   // error: cannot find symbol', m: ['total', 'if block', 'frame'] },
    { tag: 'CONCEPT', n: 'No local shadowing', h: 'Java forbids redeclaring a local inside a nested block',
      p: ['C and C++ allow `int x = 1; { int x = 2; }`, where the inner x hides the outer one. Java does **not**: a local variable or parameter cannot be redeclared in a nested block, a nested loop or a lambda in the same method. `int i = 0; for (int i = 0; …)` is a compile error, “variable i is already defined in method main”. The rule removes a whole class of bugs where code reads the wrong one of two same-named variables.',
        'Lambdas follow the same rule: `int x = 5; Function<Integer, Integer> f = x -> x + 1;` does not compile, because a lambda body is in the same scope as the enclosing method. **Anonymous classes** and local classes are different: they introduce a new class scope, so their members and method parameters **can** shadow outer locals, one of the subtle differences between lambdas and anonymous classes.'],
      c: ['warn', 'A lambda parameter may not reuse the name of a local in scope; an anonymous class method parameter may.'], on: ['block', 'capture'], bad: ['block'], o: { mem: { c: ['int i = 0;', 'for (int i = 0; …) ✗ already defined', 'x -> x + 1 ✗ if x is a local', 'new Fn() { apply(int x) } ✓'], hl: [1, 2] } }, note: 'int x = 5;  Function<Integer, Integer> f = x -> x + 1;   // error: variable x is already defined', m: ['i', 'method', 'frame'] },
    { tag: 'CONCEPT', n: 'Shadowing fields', h: 'Shadowing: locals and parameters hide fields',
      p: ['Unlike local-on-local, a local variable or parameter **may** have the same name as a **field**, and it then shadows the field inside its scope. That is the standard constructor idiom: `Point(int x, int y) { this.x = x; this.y = y; }`. Inside the constructor, plain `x` means the parameter; `this.x` means the field. For a static field, qualify with the class name: `Counter.count`.',
        'The classic bug is forgetting `this.`: `x = x;` assigns the parameter to itself, the field stays 0, and IDEs warn “variable is assigned to itself”. Another is a local that shadows a field by accident in a long method, so updates go to the local and vanish. Records avoid the boilerplate entirely: the compact constructor assigns the fields for you. Subclass fields can also **hide** superclass fields with the same name, which M08 covers and which you should avoid.'],
      c: ['warn', '`x = x;` in a constructor assigns the parameter to itself. Write `this.x = x;`.'], on: ['field'], bad: ['block'], o: { mem: { c: ['field: int x', 'param: int x (shadows)', 'x = x → param = param ✗', 'this.x = x ✓'], hl: [2, 3] } }, note: 'Point(int x) { x = x; }   // field x stays 0', m: ['x', 'ctor', 'object'] },
    { tag: 'THEORY', n: 'Effectively final', h: 'Theory: lambdas and inner classes capture effectively final locals',
      p: ['A lambda or anonymous class may use a local variable of the enclosing method only if that variable is **final** or **effectively final**: never assigned after its initialisation (Java 8; before that it had to be declared `final`). `int base = 10; Function<Integer, Integer> add = v -> v + base;` compiles. Add `base++;` anywhere in the method and the lambda stops compiling: “local variables referenced from a lambda expression must be final or effectively final”.',
        'The reason is **lifetime**. The lambda can outlive the method call, for example when it is returned or submitted to another thread, but the local lives in a stack frame that disappears when the method returns. So the lambda captures a **copy** of the value. If the variable could still change, the copy and the original would disagree, and with threads you would get data races. Requiring effectively final makes the copy indistinguishable from the original.'],
      c: ['key', 'Captured locals are copied into the lambda, so they must never change: effectively final.'], on: ['capture'], dim: ['block'], o: { mem: { c: ['int base = 10', 'v -> v + base (copy of 10)', 'base++ → ✗ compile error', 'method returns; lambda still has 10'], hl: [1, 2] } }, note: 'local variables referenced from a lambda expression must be final or effectively final', m: ['base', 'method', 'lambda copy'], v: 'Java 8', hub: [['py', 'scope-closures']] },
    { tag: 'PROBLEM', n: 'Loop capture', h: 'Problem: capturing a loop counter',
      p: ['`for (int i = 0; i < 3; i++) tasks.add(() -> System.out.println(i));` does not compile, because `i` is modified by `i++`, so it is not effectively final. That is a feature: in JavaScript (with `var`) and Python, the equivalent closures all see the **final** value of the shared variable and print 3, 3, 3. Java refuses to compile the ambiguous version.',
        'The fixes are simple. Copy into a fresh local inside the loop: `int n = i; tasks.add(() -> System.out.println(n));`. Or use a for-each loop, whose variable is a **new** effectively final variable in every iteration: `for (int n : List.of(0, 1, 2)) tasks.add(() -> System.out.println(n));`. Or use `IntStream.range(0, 3).forEach(n -> …)`. Each lambda then captures its own value.'],
      c: ['tip', 'Copy the counter into a local inside the loop, or iterate with for-each: each iteration gets its own effectively final variable.'], bad: ['capture'], on: ['block'], o: { mem: { c: ['for (int i …) () -> i ✗', 'int n = i; () -> n ✓', 'for (int n : list) () -> n ✓', 'JS var / Python → 3, 3, 3'], hl: [1, 2] } }, note: 'for (int i = 0; i < 3; i++) { int n = i; tasks.add(() -> System.out.println(n)); }', m: ['i', 'loop', 'per iteration'] },
    { tag: 'CONCEPT', n: 'Mutable capture', h: 'Capturing a reference does not freeze the object',
      p: ['Effectively final applies to the **variable**, not to the object it refers to. `List<String> log = new ArrayList<>(); Runnable r = () -> log.add("x");` compiles, because `log` is never reassigned, and the lambda mutates the shared list. That is how lambdas accumulate results, and also how they cause thread-safety bugs: several threads adding to one `ArrayList` through captured references can corrupt it.',
        'The old workaround for “I need to change a counter in a lambda” is a one-element array or an `AtomicInteger`: `int[] count = {0}; list.forEach(x -> count[0]++);`. It works, but it is a smell; usually a stream reduction (`count()`, `sum()`, `collect`) expresses the intent without shared mutable state. M10 and M14 come back to this when lambdas and threads meet.'],
      c: ['warn', 'A captured reference is final, the object is not. Shared mutable state in lambdas invites concurrency bugs.'], on: ['capture', 'field'], o: { mem: { c: ['log → ArrayList#1 (final reference)', '() -> log.add("x") ✓', 'int[] c = {0}; c[0]++ ✓ (smell)', 'stream.count() ✓'], hl: [2] } }, note: 'int[] count = {0};  items.forEach(x -> count[0]++);   // works, but prefer items.size() or count()', m: ['log', 'method', 'heap'] },
    { tag: 'CONCEPT', n: 'Pattern scope', h: 'Flow scoping of pattern variables',
      p: ['Pattern variables from `instanceof` (Java 16) have **flow-sensitive** scope: the variable is in scope wherever the compiler can prove the match succeeded. In `if (o instanceof String s && s.length() > 3)`, `s` is usable on the right of `&&` and in the `then` block, but not with `||`. In `if (!(o instanceof String s)) return;`, `s` is in scope **after** the `if`, for the rest of the method, because the only way to get there is a successful match.',
        'This makes guard clauses work naturally: `if (!(obj instanceof Order order)) throw new IllegalArgumentException(); process(order);`. A pattern variable may shadow a field, but not a local in scope. Switch pattern variables are scoped to their case. The rule removes the old cast-after-check boilerplate, `if (o instanceof String) { String s = (String) o; … }`.'],
      c: ['tip', 'With `if (!(o instanceof T t)) return;`, t stays in scope for the rest of the method.'], on: ['block'], dim: ['life'], o: { mem: { c: ['o instanceof String s && s.isEmpty() ✓', 'o instanceof String s || s.isEmpty() ✗', 'if (!(o instanceof String s)) return;', 's usable below ✓'], hl: [2, 3] } }, note: 'if (!(o instanceof String s)) return;   System.out.println(s.length());', m: ['s', 'flow', 'frame'], v: 'Java 16' },
    { tag: 'THEORY', n: 'Lifetimes', h: 'Theory: three lifetimes, frame, object and class',
      p: ['**Local variables** and parameters live in the method’s stack frame and disappear when the method returns or throws; each call, including each recursive call, has its own set. **Instance fields** live inside their object on the heap, as long as the object is reachable. **Static fields** live with the class, effectively for the life of the class loader, which for application classes usually means the whole run of the program.',
        'That difference explains common leaks. A `static Map` cache grows forever because a static field never dies. A listener registered on a long-lived object keeps the listener and everything it references alive. Long lifetimes are not wrong, but every reference from a long-lived place (a static field, a singleton, a thread that never ends) extends the lifetime of whatever it points to. M27 covers GC roots in depth.'],
      table: [['Variable', 'Stored', 'Lives until'], ['Local / parameter', 'stack frame', 'method returns'], ['Captured local', 'copied into lambda', 'lambda unreachable'], ['Instance field', 'object on heap', 'object unreachable'], ['Static field', 'class', 'class unloaded (usually never)'], ['Array element', 'array on heap', 'array unreachable']],
      c: ['key', 'Locals die with the frame, fields with their object, statics with their class. Static references keep things alive.'], on: ['life'], o: { mem: { hl: [0, 1, 2] } }, note: 'static final Map<String, byte[]> CACHE = new HashMap<>();   // grows for the life of the class', m: ['count', 'class', 'program'] },
    { tag: 'CASE', n: 'Early collection', h: 'Case: the GC can collect an object before its scope ends',
      p: ['Scope is a source-code idea; the JVM only cares about **reachability**. Once the JIT sees that a local variable is no longer used, it may treat the referenced object as unreachable even though the variable is still syntactically in scope. An object can therefore be garbage collected, and its cleaner run, **while a method that declared it is still executing**. Setting locals to `null` “to help the GC” is useless for this reason.',
        'This bites code that relies on an object staying alive while native resources are used, such as a wrapper whose `Cleaner` closes a file handle that another variable still uses. `java.lang.ref.Reference.reachabilityFence(obj)` (**Java 9**) tells the JVM to keep `obj` reachable until that point. Application code rarely needs it; library code that manages native memory sometimes does.'],
      c: ['tip', 'Do not null out locals to help the GC; liveness, not scope, decides. reachabilityFence exists for the rare opposite need.'], on: ['life'], bad: ['block'], o: { mem: { c: ['Resource r = open();', 'long h = r.handle();', '// r no longer used → collectable', 'use(h) while cleaner may run'], hl: [2] } }, note: 'try { use(handle); } finally { Reference.reachabilityFence(resource); }', m: ['r', 'method', 'until last use'], v: 'Java 9' },
    { tag: 'CASE', n: 'Static state', h: 'Case: static mutable state outlives what you expect',
      p: ['A web application stores the current user in `static User currentUser`. In a single-user test it works. In production, many request threads share the one static field, so one user sees another user’s data. Static fields have **one** copy per class, shared by every thread and every object. The fix is to make state local to the request: a parameter, a request-scoped object, or (carefully) a `ThreadLocal` or Java 25’s `ScopedValue`.',
        'Similar trouble comes from static caches without eviction and static collections of listeners. A good rule: static fields should be **constants** (`static final` with immutable values) or carefully designed shared infrastructure. Everything else belongs in an object whose lifetime matches the data: request, session, user or application. Dependency injection frameworks such as Spring exist largely to manage those lifetimes (M40).'],
      c: ['warn', 'Static mutable fields are global variables shared by all threads. Prefer constants, parameters and scoped objects.'], bad: ['field', 'life'], o: { mem: { c: ['static User currentUser', 'thread A sets alice', 'thread B sets bob', 'A reads bob ✗'], hl: [3] } }, note: 'static User currentUser;   // shared by every request thread', m: ['currentUser', 'class', 'forever'] },
    { tag: 'INTERVIEW', n: 'Interview answer', h: 'Interview: “Why must variables used in a lambda be effectively final?”',
      p: ['“Because the lambda captures a **copy** of the local’s value. Locals live in the method’s stack frame, which is gone when the method returns, but the lambda can outlive it: it can be returned, stored or run on another thread. If the variable could still change, the lambda’s copy and the variable would disagree, and concurrent access would race. Requiring final or effectively final, never reassigned, makes copying invisible.”',
        '“It applies to the variable, not the object: a captured list can still be mutated, which is a thread-safety risk. A loop counter cannot be captured because `i++` changes it; copying it into a local inside the loop or using for-each fixes that. Fields are different: a lambda captures `this` and reads fields live, so they need no such rule.”'],
      c: ['key', 'Captured locals are copies; locals die with the frame; effectively final keeps the copy honest. Fields are read via this.'], on: ['capture', 'life'], note: 'lambda captures copy of local · reads field through this', m: ['local', 'method', 'copy'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: scope and lifetime rules',
      p: ['A local is in scope from its declaration to the end of its block. Java forbids redeclaring a local or parameter in a nested block or lambda; locals may shadow fields, reachable with `this.` or the class name. Pattern variables use flow scoping. Lambdas and inner classes capture effectively final locals by copying their values; the objects they refer to remain mutable.',
        'Locals live with their frame, fields with their object, static fields with their class. Long-lived references, especially static ones, extend the lifetime of everything they point to. The GC decides by reachability, not scope.'],
      table: [['Situation', 'Allowed?'], ['Same local name in sibling blocks', 'yes'], ['Local redeclared in nested block', 'no'], ['Lambda parameter named like a local', 'no'], ['Local/parameter named like a field', 'yes (shadows)'], ['Lambda reads effectively final local', 'yes'], ['Lambda reads local changed later', 'no'], ['Lambda mutates captured list', 'yes (beware threads)'], ['Pattern var after if (!(o instanceof T t)) return;', 'yes']],
      c: ['key', 'Smallest scope, no accidental shadowing, effectively final captures, and lifetimes that match the data.'], on: ['block', 'field', 'capture', 'life'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'scope = where a name works · lifetime = how long the storage lives', m: ['all', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Field shadowing with and without this., effectively final captures, loop-variable capture done right, mutation through a captured reference, flow-scoped pattern variables, and static vs instance state.', src: `import java.util.ArrayList;
import java.util.List;
import java.util.function.IntSupplier;
import java.util.function.Supplier;

public class Main {
    static int created = 0;
    int x;

    Main(int x) { x = x; created++; }                 // bug: assigns the parameter to itself
    Main(int x, boolean fixed) { this.x = x; created++; }

    static Supplier<String> greeter(String name) {
        String prefix = "Hello, ";                     // effectively final
        return () -> prefix + name;                    // captures copies; outlives the call
    }

    static String describe(Object o) {
        if (!(o instanceof String s)) return "not a string";
        return "string of length " + s.length();       // s is still in scope here
    }

    public static void main(String[] args) {
        System.out.println(new Main(5).x + " " + new Main(5, true).x + " created=" + created);

        Supplier<String> hi = greeter("Ada");
        System.out.println(hi.get());

        List<IntSupplier> tasks = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            int n = i;                                  // fresh variable per iteration
            tasks.add(() -> n * 10);
        }
        for (int v : new int[] {7, 8}) tasks.add(() -> v);
        StringBuilder out = new StringBuilder();
        for (IntSupplier t : tasks) out.append(t.getAsInt()).append(' ');
        System.out.println(out.toString().trim());

        List<String> log = new ArrayList<>();
        Runnable r = () -> log.add("ran");             // log is final; the list is not
        r.run();
        r.run();
        System.out.println(log);

        int[] count = {0};
        List.of("a", "b", "c").forEach(s -> count[0]++);
        System.out.println(count[0] + " " + describe("hey") + ", " + describe(42));

        for (int i = 0; i < 2; i++) { int sq = i * i; }
        for (int i = 5; i < 6; i++) System.out.println("second loop reuses the name i: " + i);
    }
}`, out: `0 5 created=2
Hello, Ada
0 10 20 7 8
[ran, ran]
3 string of length 3, not a string
second loop reuses the name i: 5` },
  codes: [
    { title: 'JAVA', name: 'ScopeErrors.java', norun: true, note: 'Each commented line is a compile error that Java’s scope rules exist to catch.', src: `import java.util.function.Function;
import java.util.function.Supplier;

public class ScopeErrors {
    public static void main(String[] args) {
        int i = 0;
        // for (int i = 0; i < 3; i++) {}          // error: variable i is already defined in method main
        int x = 5;
        // Function<Integer, Integer> f = x -> x + 1;  // error: variable x is already defined
        int base = 10;
        Supplier<Integer> s = () -> base + 1;
        // base++;                                  // error: local variables referenced from a lambda must be effectively final
        if (i == 0) { int total = 1; }
        // System.out.println(total);              // error: cannot find symbol: total
        Object o = "text";
        // if (o instanceof String str || str.isEmpty()) {}  // error: cannot find symbol: str
        Function<Integer, Integer> g = new Function<>() {
            public Integer apply(Integer x) { return x + 1; }   // fine: anonymous class may shadow x
        };
        System.out.println(s.get() + g.apply(1));
    }
}` },
  ],
  quiz: [
    ['Where does the scope of a local variable end?', ['At the end of the method', 'At the closing brace of its block', 'When it is last used'], 1, 'Block scope.'],
    ['Can a lambda parameter have the same name as a local variable in scope?', ['Yes', 'No', 'Only if the local is final'], 1, 'A lambda body shares the enclosing scope.'],
    ['Why must captured locals be effectively final?', ['For speed', 'The lambda captures a copy that must not disagree with the variable', 'Because lambdas are static'], 1, 'Locals die with the frame; the lambda keeps a copy.'],
  ],
  cheat: ['Scope = where a name is visible (compile time); lifetime = how long storage exists (run time).', 'Local scope: declaration → end of block; declare in the smallest scope.', 'No local-on-local shadowing (nested blocks, loops, lambdas); anonymous classes may shadow.', 'Locals/params may shadow fields: use `this.x` / `ClassName.x`; `x = x` is a self-assignment bug.', 'Lambdas/inner classes capture effectively final locals by copy (final required before Java 8).', 'Loop counter cannot be captured; copy into a local or use for-each.', 'Pattern vars use flow scoping: after `if (!(o instanceof T t)) return;` t is in scope.', 'Lifetimes: local → frame, field → object, static → class; GC uses reachability, not scope.'],
}),
};
