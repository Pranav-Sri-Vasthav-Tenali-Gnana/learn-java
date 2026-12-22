import { lesson } from '../mk.js';
export default {
'big-o': lesson({
  min: 26,
  learn: ['Count the steps of a loop, a nested loop and a recursion, and turn the count into Big O', 'Tell O, Ω and Θ apart, and worst case from average and amortised cost', 'Include memory: extra arrays, boxing and the recursion stack', 'Spot the hidden O(n) calls in the Java API', 'Read the required complexity from the limits in the task'],
  met: ['n', 'Steps', 'Class'],
  boxes: [['in', 'Input size n', 'user', 'what grows?'], ['count', 'Count steps', 'gear', 'loops, calls'], ['drop', 'Simplify', 'filter', 'largest term only'], ['out', 'Complexity', 'chart', 'time and memory']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STEPS FOR n = 1000', c: ['log n ≈ 10', 'n = 1000', 'n log n ≈ 10 000', 'n² = 1 000 000'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“What is the complexity?” comes after every solution',
      p: ['In a coding interview the code is half of the answer. The next question is always the same: how does the running time grow when the input gets larger, and how much extra memory do you use? You are expected to answer in one sentence, for example “O(n) time, O(n) memory, because of the map”, and to defend it.',
        'Seconds are the wrong unit for that. They depend on the processor, on the JIT compiler and on what else is running. **Big O** counts steps instead and keeps only the way the count grows. It tells you whether the solution for 1000 orders still works for ten million, before you have run anything. This lesson gives you the counting rules, and the Java calls that break naive counting.'],
      c: ['key', 'Big O describes growth, not speed. Name both time and memory.'], on: ['in'], note: 'code → count the steps as a function of n → keep the largest term → say it', m: ['n', '?', '?'] },
    { tag: 'THEORY', n: 'Counting', h: 'Count steps, then drop what does not matter',
      p: ['Take a loop that sums an array: one assignment before it, then a comparison, an addition and an increment per element. That is about 3n + 2 steps. For n = 10 the 2 is visible, for n = 1 000 000 it is noise. The factor 3 does not change the *shape* either: if n doubles, the count doubles. So we write O(n).',
        'The two rules: keep only the **fastest-growing term**, and drop constant factors. 5n² + 100n + 7 is O(n²). The rules are justified by large n: at n = 10 the 100n is still twice the 5n², from n = 20 on the square wins, and at n = 10 000 the linear part is 0.2 %. For small inputs the dropped parts can decide, which is why libraries switch algorithms there.'],
      c: ['tip', 'Ask: if n doubles, what happens to the count? Same: O(1). One more: O(log n). Double: O(n). Four times: O(n²).'], on: ['count', 'drop'], o: { mem: { c: ['3n + 2 → O(n)', '5n² + 100n + 7 → O(n²)', 'n/2 → O(n)', '40 → O(1)'], hl: [0, 1] } }, f: [['in', 'count', 'data', 'n'], ['count', 'drop', 'good', '3n + 2']], note: 'for (int x : a) sum += x;      // n rounds, constant work per round', m: ['1000', '3002', 'O(n)'] },
    { tag: 'THEORY', n: 'O, Ω, Θ', h: 'Three symbols, and what interviewers mean by “O”',
      p: ['Formally f is **O(g)** if f(n) ≤ c · g(n) for some constant c and all large n: an upper bound. **Ω** is the lower bound, and **Θ** means both, so the growth is exactly known. A linear loop is Θ(n), and strictly speaking it is also O(n²), just as “at most a hundred” is true for five. In interviews people say O and mean the tightest bound, that is Θ.',
        'A different question is *which input* you are looking at. Linear search takes 1 step if the target is first (best case) and n if it is missing (worst case). Best, average and worst are cases; O, Ω and Θ are bounds, and you can combine them. “Quicksort is O(n log n) on average and O(n²) in the worst case” is the complete sentence.'],
      c: ['warn', 'O does not mean worst case and Ω does not mean best case. Bounds and cases are independent.'], on: ['drop'], o: { mem: { c: ['O: at most', 'Ω: at least', 'Θ: exactly this growth', 'case: which input?'], hl: [2] } }, note: 'linear search:  best Θ(1)   ·   average Θ(n)   ·   worst Θ(n)', m: ['n', '1 … n', 'O(n)'] },
    { tag: 'CONCEPT', n: 'The classes', h: 'Seven classes cover almost every interview',
      p: ['From cheap to hopeless: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!). A modern machine does very roughly 10⁸ to 10⁹ simple steps per second. With n = 10⁶ that makes n log n a matter of milliseconds, while n² would be 10¹² steps and take many minutes. At n = 30 the class 2ⁿ already has a billion steps.',
        'Attach one Java example to each class, and you can name the class by comparison. `HashMap.get` is O(1) on average, `TreeMap.get` and binary search O(log n), `List.contains` O(n), `Arrays.sort` O(n log n), comparing all pairs O(n²), all subsets O(2ⁿ), all orders O(n!). The logarithm has no base here: log₂ n and log₁₀ n differ by the constant factor 3.32.'],
      table: [['Class', 'n = 1000', 'Java example'], ['O(1)', '1', '`a[i]`, `ArrayDeque.push`'], ['O(log n)', '10', '`TreeMap.get`, `Arrays.binarySearch`'], ['O(n)', '1000', '`List.contains`, one stream pass'], ['O(n log n)', '10 000', '`Arrays.sort`, `List.sort`'], ['O(n²)', '1 000 000', 'all pairs'], ['O(2ⁿ)', '10³⁰¹', 'all subsets'], ['O(n!)', 'beyond', 'all permutations']],
      c: ['key', '10⁸ simple steps per second is a safe estimate to judge an idea.'], on: ['out'], note: '1 < log n < n < n log n < n² < 2ⁿ < n!', m: ['1000', '1 … ∞', '7 classes'] },
    { tag: 'CODE', n: 'Loops', h: 'After each other: add. Inside each other: multiply',
      p: ['Two loops **one after the other** cost n + n = 2n, so O(n). Three passes over an array are still linear, and splitting one loop into two for readability costs nothing in Big O. Two loops **inside each other** multiply: n · n = O(n²). If they run over different inputs, use two letters: comparing every order with every customer is O(n · m), and writing n² there is wrong.',
        'What counts is the number of rounds, not the number of `for` keywords. A nested loop whose inner bound is the constant 26 (letters) is O(n). A loop with `i *= 2` is O(log n). And a method call inside a loop brings its own cost: `for (…) list.contains(x)` looks like one loop and is O(n²).'],
      c: ['tip', 'Different inputs get different letters: O(n + m), O(n · m).'], on: ['count'], o: { mem: { c: ['n + n = O(n)', 'n · n = O(n²)', 'n · 26 = O(n)', 'n · m'], hl: [1, 3] } }, note: 'for (a) for (b) → multiply      for (a) …; for (b) … → add', m: ['1000', '2000 or 10⁶', 'n or n²'] },
    { tag: 'THEORY', n: 'Triangle loop', h: '`j = i + 1`: half the work, same class',
      p: ['The usual loop over all pairs starts the inner index at i + 1. The inner loop then runs n − 1, n − 2, …, 1, 0 times. The sum is **n(n − 1) / 2**: 45 for n = 10 and 499 500 for n = 1000. That is half of n², and half is a constant factor: O(n²).',
        'Learn this sum by heart, since it appears everywhere: in bubble and selection sort, in comparing all pairs, in listing all substrings (n(n + 1) / 2 of them), and in building a string with `+=`, where round i copies i characters. The counterpart is the halving sum n + n/2 + n/4 + … < 2n, which is **O(n)**: work that halves in every round is linear in total, not n log n.'],
      c: ['key', '1 + 2 + … + n ≈ n²/2 is quadratic. n + n/2 + n/4 + … < 2n is linear.'], on: ['count', 'drop'], o: { mem: { c: ['i = 0: 9', 'i = 1: 8', 'i = 2: 7', '…', 'Σ = 45'], hl: [4] } }, note: 'for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) pairs++;', m: ['10', '45', 'O(n²)'] },
    { tag: 'THEORY', n: 'Logarithm', h: 'O(log n): how often can you halve n?',
      p: ['log₂ n answers one question: how many times can n be divided by 2 until 1 is left? 1000 needs about 10 halvings, a million 20, a billion 30. Whenever a step throws away a fixed **fraction** of the rest, the algorithm is logarithmic: binary search, a lookup in a balanced tree, the digits of a number, fast exponentiation.',
        'O(n log n) arises in two ways. Either you do a logarithmic operation n times, such as n insertions into a `TreeMap` or a `PriorityQueue`. Or you have log n levels with linear work on each, as in merge sort: splitting 1000 elements gives 10 levels, and each level touches all 1000. If you only *subtract* a constant per step, as in `n -= 2`, it stays O(n).'],
      c: ['tip', 'Dividing the rest gives log n. Subtracting from the rest gives n.'], on: ['count'], o: { mem: { c: ['1000', '500', '250', '125', '62', '31', '15', '7', '3', '1'], hl: [9] } }, note: 'for (long k = n; k > 1; k /= 2) steps++;      // 1 000 000 000 → 29', m: ['10⁹', '29', 'O(log n)'] },
    { tag: 'THEORY', n: 'Amortised', h: 'Amortised cost: the rare expensive step is paid in advance',
      p: ['`ArrayList.add` usually writes one slot. When the array is full, it allocates one that is 1.5 times larger and copies everything: O(n) for this one call. But that happens ever more rarely. Adding a million elements copies about 2.4 million references in all, so the average over any sequence of calls is constant: **amortised O(1)**.',
        'The reason is the geometric growth. If the array grew by a fixed 10 slots, a million adds would copy 1 000 000² / 20 references, and each add would be O(n) on average. Amortised is not the same as average case: the average case makes an assumption about the *input*, amortised is a guarantee about any *sequence of calls*. A single call can still be slow, which matters if you have a latency limit.'],
      c: ['key', 'Grow by a factor: amortised O(1). Grow by a constant: O(n) per add.'], on: ['count', 'out'], o: { mem: { c: ['capacity 10', '15', '22', '33', '49', '73', '…'], hl: [1, 2, 3] } }, note: 'newCapacity = old + (old >> 1);   // ArrayList.grow', m: ['10⁶ adds', '≈ 2.4 copies each', 'O(1) amortised'], },
    { tag: 'CONCEPT', n: 'Recursion', h: 'Recursion: number of calls × work per call',
      p: ['Draw the tree of calls. `fact(n)` makes one call per level, n levels, constant work: O(n). Merge sort makes two calls on halves: log n levels, and the calls of one level together do n steps, so O(n log n). Naive `fib(n)` makes two calls on *almost the same* size: the tree has about 1.6ⁿ nodes, so it is exponential.',
        'As a rule of thumb for recursion with b branches and depth d there are up to bᵈ calls. For halving recursions remember four cases: one half + O(1) work is O(log n), one half + O(n) is O(n) (halving sum, quickselect), two halves + O(1) is O(n) (tree traversal), two halves + O(n) is O(n log n). They are the cases of the **master theorem** you will really meet.'],
      table: [['Recurrence', 'Result', 'Example'], ['T(n/2) + O(1)', 'O(log n)', 'binary search'], ['T(n/2) + O(n)', 'O(n)', 'quickselect, average'], ['2T(n/2) + O(1)', 'O(n)', 'walk a balanced tree'], ['2T(n/2) + O(n)', 'O(n log n)', 'merge sort'], ['T(n−1) + O(n)', 'O(n²)', 'quicksort, worst case'], ['2T(n−1) + O(1)', 'O(2ⁿ)', 'all subsets']],
      c: ['tip', 'Count the calls first, then multiply by the work in one call.'], on: ['count', 'drop'], note: 'fib(30) → 2 692 537 calls   ·   mergesort of 1000 → 1999 calls, 10 levels', m: ['30', '2.7 million', 'O(1.6ⁿ)'] },
    { tag: 'CONCEPT', n: 'Memory', h: 'Space: what you allocate, plus the stack',
      p: ['Space complexity usually means **auxiliary** memory: what you use in addition to the input. A few variables are O(1), a copy, a map or a `boolean[n]` is O(n), a table over two strings is O(n · m). Whether the result counts is a convention, so say “O(1) apart from the output”.',
        'The part people forget is the **call stack**. A recursion of depth d uses O(d) memory, even if it allocates nothing: a recursive list reversal is O(n) space, the loop is O(1). In Java that is a hard limit too, since the default stack of 512 KB to 1 MB usually ends after roughly ten to twenty thousand simple frames with a `StackOverflowError`. Boxing also costs: an `ArrayList<Integer>` of large values needs about 20 bytes per element, an `int[]` four.'],
      c: ['warn', 'Recursion is never O(1) space in Java: there is no tail-call optimisation.'], bad: ['out'], o: { mem: { c: ['two pointers: O(1)', 'HashMap: O(n)', 'recursion depth d: O(d)', 'DP table: O(n·m)'], hl: [2] } }, note: 'O(n) time, O(1) memory   vs.   O(n) time, O(n) memory: say both', m: ['n', 'n frames', 'O(n) space'] },
    { tag: 'PROBLEM', n: 'Hidden costs', h: 'One line of Java can be O(n)',
      p: ['`list.contains`, `list.indexOf`, `list.remove(0)`, `list.add(0, x)`, `String.substring`, `s1.equals(s2)`, `s += c` and `new ArrayList<>(other)` are all linear. Inside a loop they make the whole solution quadratic without a second `for` in sight. `queue.remove(Object)` on a `PriorityQueue` is linear as well, though `poll()` is O(log n).',
        'The other way round, some calls are cheaper than they look: `ArrayList.get` and `size()` are O(1), `list.subList(a, b)` is a view and copies nothing, `HashSet.contains` is O(1) on average. Since Java 7u6 `substring` **copies** the characters; older texts that call it O(1) are outdated. `LinkedList.get(i)` walks from the nearer end: an index loop over a linked list is O(n²).'],
      c: ['warn', 'For every library call inside a loop ask: what does this call do inside?'], bad: ['count'], o: { mem: { c: ['list.contains O(n)', 'list.remove(0) O(n)', 's += c O(n)', 'set.contains O(1)', 'map.get O(1)'], hl: [0, 1, 2] } }, note: 'for (int x : a) if (!list.contains(x)) list.add(x);      // O(n²): use a LinkedHashSet', m: ['10⁵', '5 · 10⁹', 'O(n²)'] },
    { tag: 'TRADE-OFF', n: 'Constants', h: 'Same Big O, very different speed',
      p: ['Walking through an `int[]` and through a `LinkedList<Integer>` is O(n) in both cases, yet the array is often ten times faster or more. The processor loads 64 bytes at a time, so one memory access brings 16 `int`s, while each list node may cause a cache miss. Removing in the middle is the same story: the “O(1) unlink” of a linked list needs an O(n) walk first.',
        'Big O also hides the start of the curve. Insertion sort beats merge sort for a few dozen elements; that is why the JDK’s sorts use it for small ranges. And a `HashMap` for five keys gains nothing over an array scan. The rule: choose by Big O first, then **measure** candidates of the same class with JMH, not with `System.nanoTime()` around a single call.'],
      c: ['tip', 'Big O decides between classes, measurement decides within a class.'], on: ['drop', 'out'], dim: ['in'], o: { mem: { c: ['int[]: 16 values per cache line', 'LinkedList: 24-byte node per value', 'n < 50: insertion sort wins'], hl: [0] } }, note: 'O(n) + good locality  ≫  O(n) + pointer chasing', m: ['any', 'same', 'measure'] },
    { tag: 'INTERVIEW', n: 'Read the limits', h: 'The limits in the task tell you the solution',
      p: ['“1 ≤ n ≤ 10⁵” is a hint. With about 10⁸ steps available, n² = 10¹⁰ is too slow and n log n = 1.7 · 10⁶ is fine: think of sorting, a heap, a map, two pointers. n ≤ 20 invites trying all subsets, n ≤ 500 allows n³, and n up to 10⁹ or 10¹⁸ leaves only O(log n) or a formula. If no limits are given, ask for them.',
        'Then work downwards: state the brute force with its cost, name the **bottleneck** (“for every element I search the rest”), and remove it with a structure: map for searching, prefix sums for range sums, heap for the smallest, sorting to bring related elements together. Also know when to stop: if you must read all n elements, nothing can beat O(n).'],
      table: [['Limit for n', 'Affordable', 'Typical technique'], ['≤ 12', 'O(n!)', 'permutations'], ['≤ 20 … 25', 'O(2ⁿ)', 'subsets, backtracking'], ['≤ 500', 'O(n³)', 'three loops, interval DP'], ['≤ 5000', 'O(n²)', 'pairs, 2-D DP'], ['≤ 10⁶', 'O(n log n)', 'sorting, heap, tree'], ['≤ 10⁸', 'O(n)', 'one pass, two pointers'], ['larger', 'O(log n), O(1)', 'binary search, formula']],
      c: ['key', 'Brute force, its bottleneck, the structure that removes it: this is the interview in three sentences.'], on: ['in', 'out'], note: 'n ≤ 100 000 → O(n log n) or better', m: ['10⁵', '≤ 10⁸', 'n log n'] },
    { tag: 'RECAP', n: 'Rules', h: 'Counting rules on one page',
      p: ['Practise on code you know: take any method from last week and name time and memory in one sentence. Then check the library calls inside it. You will use this in all lessons of this module, since every technique here exists to move a solution from one row of the class table to a better one.',
        'If you are unsure, count. Put a counter into the innermost statement and run it for n, 2n and 4n: the ratio shows the class. The program below does exactly that, and it is a legitimate way to check yourself while practising.'],
      table: [['Pattern', 'Cost'], ['Loop over n, constant work', 'O(n)'], ['Loops after each other', 'add, keep the largest'], ['Loops inside each other', 'multiply'], ['`j = i + 1` inside', 'n(n − 1)/2 = O(n²)'], ['`i *= 2` or `n /= 2`', 'O(log n)'], ['Rest halves, work = rest', 'O(n)'], ['Recursion', 'calls × work; depth = stack memory'], ['Growing array', 'O(1) amortised'], ['Library call in a loop', 'its cost × rounds']],
      c: ['key', 'Ratio test: n doubles, count × 1 → O(1), + 1 → log n, × 2 → n, × 4 → n², squared → 2ⁿ.'], on: ['in', 'count', 'drop', 'out'], note: 'time · memory · which case · why', m: ['n → 2n', 'ratio', 'class'] },
  ],
  code: { title: 'JAVA', name: 'CountSteps.java', noviz: true, note: 'The ratio test: count the innermost statement for n and 2n.', src: `import java.util.function.LongUnaryOperator;

public class CountSteps {
    static long log(long n)      { long c = 0; for (long k = n; k > 1; k /= 2) c++; return c; }
    static long linear(long n)   { long c = 0; for (long i = 0; i < n; i++) c++; return c; }
    static long nLogN(long n)    { long c = 0; for (long i = 0; i < n; i++) for (long k = n; k > 1; k /= 2) c++; return c; }
    static long pairs(long n)    { long c = 0; for (long i = 0; i < n; i++) for (long j = i + 1; j < n; j++) c++; return c; }
    static long halving(long n)  { long c = 0; for (long k = n; k > 0; k /= 2) for (long i = 0; i < k; i++) c++; return c; }

    static void row(String name, LongUnaryOperator f) {
        long a = f.applyAsLong(1024), b = f.applyAsLong(2048), c = f.applyAsLong(4096);
        System.out.printf(java.util.Locale.ROOT, "%-10s %9d %9d %9d   x%.1f%n", name, a, b, c, (double) c / b);
    }
    public static void main(String[] args) {
        System.out.println("              n=1024    n=2048    n=4096   4096 vs 2048");
        row("log n", CountSteps::log);
        row("n", CountSteps::linear);
        row("n log n", CountSteps::nLogN);
        row("pairs", CountSteps::pairs);
        row("halving", CountSteps::halving);      // nested loops, but linear
    }
}
`, out: `              n=1024    n=2048    n=4096   4096 vs 2048
log n             10        11        12   x1.1
n               1024      2048      4096   x2.0
n log n        10240     22528     49152   x2.2
pairs         523776   2096128   8386560   x4.0
halving         2047      4095      8191   x2.0` },
  codes: [{ title: 'JAVA', name: 'GrowthPolicy.java', noviz: true, note: 'Why ArrayList grows by a factor: copied elements for growth × 1.5 and for growth + 10.', src: `import java.util.function.IntUnaryOperator;

public class GrowthPolicy {
    static long copies(int adds, IntUnaryOperator grow) {
        int capacity = 10, size = 0;
        long copied = 0;
        for (int i = 0; i < adds; i++) {
            if (size == capacity) { copied += size; capacity = grow.applyAsInt(capacity); }
            size++;
        }
        return copied;
    }
    public static void main(String[] args) {
        for (int n : new int[]{1_000, 10_000, 100_000, 1_000_000}) {
            long factor = copies(n, c -> c + (c >> 1));
            long constant = copies(n, c -> c + 10);
            System.out.println("n = " + n + ": factor 1.5 copies " + factor + " (" + factor / n + " per add), +10 copies "
                    + constant + " (" + constant / n + " per add)");
        }
    }
}
`, out: `n = 1000: factor 1.5 copies 2456 (2 per add), +10 copies 49500 (49 per add)
n = 10000: factor 1.5 copies 28096 (2 per add), +10 copies 4995000 (499 per add)
n = 100000: factor 1.5 copies 213413 (2 per add), +10 copies 499950000 (4999 per add)
n = 1000000: factor 1.5 copies 2430972 (2 per add), +10 copies 49999500000 (49999 per add)` },
  { title: 'JAVA', name: 'CallTree.java', note: 'Count the calls of three recursions. Small inputs, so you can follow it in the visualizer.', src: `public class CallTree {
    static int calls;

    static int fact(int n)  { calls++; return n <= 1 ? 1 : n * fact(n - 1); }
    static int fib(int n)   { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
    static int depth(int n) { calls++; return n <= 1 ? 0 : 1 + depth(n / 2); }

    public static void main(String[] args) {
        calls = 0;
        System.out.println("fact(6)   = " + fact(6) + ", calls " + calls);
        calls = 0;
        System.out.println("fib(6)    = " + fib(6) + ", calls " + calls);
        calls = 0;
        System.out.println("depth(64) = " + depth(64) + ", calls " + calls);
    }
}
`, out: `fact(6)   = 720, calls 6
fib(6)    = 8, calls 25
depth(64) = 6, calls 7` }],
  quiz: [['What is the complexity of two loops over n elements, one after the other?', ['O(n)', 'O(n²)', 'O(2ⁿ)'], 0, 'The costs are added: 2n, and the constant factor is dropped.'], ['Why is `ArrayList.add` amortised O(1)?', ['It never copies', 'The rare copies are spread over many cheap adds', 'The JIT removes the copy'], 1, 'The capacity grows by a factor of 1.5, so copying becomes ever rarer.'], ['How much extra memory does a recursion of depth n use that allocates nothing?', ['O(1)', 'O(log n)', 'O(n)'], 2, 'Every open call keeps a stack frame.']],
  cheat: ['Keep the largest term, drop constants: 5n² + 100n → O(n²).', 'After each other add, inside each other multiply; two inputs, two letters.', '`j = i + 1` loop: n(n − 1)/2 → O(n²). Halving rest: O(log n) rounds, O(n) total work.', 'Recursion: calls × work per call; stack depth counts as memory.', 'Amortised: guarantee over a sequence of calls; average: assumption about the input.', 'Linear calls in Java: `List.contains/indexOf/remove(0)`, `substring`, `equals`, `s += c`.', 'About 10⁸ steps per second: n ≤ 10⁵ → n log n, n ≤ 5000 → n², n ≤ 20 → 2ⁿ.', 'Always say time, memory and which case.'],
}),
'arrays-hashing': lesson({
  min: 28,
  learn: ['Replace an inner search loop by a map or a set', 'Choose the right key: value, complement, sorted text or counts', 'Use an array as a map when the keys are small numbers', 'Solve Two Sum, Group Anagrams, Longest Consecutive Sequence and First Missing Positive', 'Name the cost of hashing honestly: average, worst case, memory'],
  met: ['Elements', 'Lookups', 'Time'],
  boxes: [['arr', 'Array', 'db', 'one pass'], ['key', 'Key', 'flag', 'what do I look up?'], ['map', 'Map or set', 'search', 'O(1) on average'], ['ans', 'Answer', 'check', 'index, group, count']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MAP CONTENTS', c: ['empty'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two Sum: the first question of a thousand interviews',
      p: ['Given an array and a target, return the indices of the two numbers that add up to the target. The double loop over all pairs is correct and costs O(n²). For each element it searches the rest of the array for *one particular number*, the difference to the target. This search is the bottleneck.',
        'Searching is exactly what a hash table is for. Put the elements you have already seen into a `HashMap`, and the question “was 7 there before?” costs O(1) on average instead of O(n). This single idea solves a large part of the easy and medium array questions. What changes from task to task is only the **key**: the value, its complement, its sorted letters, a prefix, a pair of coordinates.'],
      c: ['key', 'An inner loop that searches for something is a map waiting to be written.'], bad: ['arr'], note: 'for i: for j > i: if (a[i] + a[j] == target)      // the inner loop is a search', m: ['10⁵', '5 · 10⁹', 'O(n²)'] },
    { tag: 'SOLUTION', n: 'Two Sum', h: 'Look up first, store second',
      p: ['Walk through the array once. At index i the partner must be `target - a[i]`. Ask the map for it: if it is there, its value is the partner’s index and you are done. Otherwise store `a[i] → i` and go on. Every pair is found when its **second** element is reached, so looking backwards is enough.',
        'The order of the two operations matters. If you store first, then for target 6 the element 3 finds itself. Looking up first also handles duplicates: for `{3, 3}` the second 3 finds the first. For values near the `int` limits compute the difference in `long`; otherwise a wrapped sum counts as a hit.'],
      c: ['warn', 'Store after the lookup, otherwise an element can be paired with itself.'], on: ['key', 'map'], o: { mem: { c: ['{2 → 0}', '{2 → 0, 7 → 1}', 'at 11: need −2', 'at 15: need −6'], hl: [0] } }, f: [['arr', 'key', 'data', 'a[i] = 7'], ['key', 'map', 'good', '9 − 7 = 2 ?'], ['map', 'ans', 'good', '[0, 1]']], note: 'Integer j = seen.get(target - a[i]); if (j != null) return new int[]{j, i}; seen.put(a[i], i);', m: ['4', '2', 'O(n)'] },
    { tag: 'THEORY', n: 'What O(1) means', h: 'Hash lookups are O(1) on average, not always',
      p: ['A `HashMap` turns the key’s `hashCode` into a bucket index. With well-spread codes a bucket holds one or two entries, so a lookup costs a few steps no matter how many entries there are. If many keys fall into the same bucket, the bucket becomes a tree from eight entries on (once the table has 64 slots), and a lookup costs O(log n) for comparable keys.',
        'Say it like this: “O(n) time on average, O(n) memory”. The key has a cost too: hashing a string of length k is O(k), the first time only, because `String` caches it; a `List` as key is hashed anew on every call. And a key must not change while it is in the map. `int[]` is a useless key, since arrays compare by identity: use `Arrays.toString(a)`, a `List`, or a record.'],
      c: ['warn', 'Never use an `int[]` as a map key. It is compared by identity.'], on: ['map'], o: { mem: { c: ['hash("eat") → bucket 5', 'bucket 5: 1 entry', 'load factor 0.75', '≥ 8 in a bucket → tree'], hl: [0] } }, note: 'new HashSet<>(List.of(new int[]{1})).contains(new int[]{1})  → false', m: ['n', 'n', 'O(n) average'] },
    { tag: 'CASE', n: 'Seen set', h: 'Contains Duplicate: `add` already answers',
      p: ['Is there any value that occurs twice? Put each element into a `HashSet`. `add` returns **false** if the element was already there, so one call does the check and the insertion: `if (!seen.add(x)) return true;`. That is O(n) time with an early exit, and O(n) memory.',
        'The alternative is to sort and compare neighbours: O(n log n) time, hardly any extra memory, but it changes the input. Offering both and naming the trade-off is what the interviewer wants to hear. A popular variant is “duplicate within distance k”: keep the set at k elements by removing `a[i - k]`, which is already a sliding window. Another is Valid Sudoku: one set per row, column and box, or a single set with keys such as `"r4:7"`.'],
      c: ['tip', '`set.add(x)` returns whether x was new. A `contains` before it is a wasted lookup.'], on: ['map', 'ans'], o: { mem: { c: ['{1}', '{1, 2}', '{1, 2, 3}', 'add(1) → false'], hl: [3] } }, note: 'for (int x : a) if (!seen.add(x)) return true;', m: ['4', '4', 'O(n)'] },
    { tag: 'CONCEPT', n: 'Counting', h: 'Frequency maps: `merge` in one line',
      p: ['Counting is the second standard use: `count.merge(x, 1, Integer::sum)` inserts 1 or adds 1. From the map you then read the majority element, the first unique character, the most frequent value, or the values that occur once. For “first …” questions go through the *input* a second time, not through the map: a `HashMap` has no order.',
        'Comparing two counts is a trap: `map.get(a) == map.get(b)` compares two `Integer` objects, which works up to 127 thanks to the cache and then fails. Use `equals` or unbox. To compare two texts for the same letters you need no second map: count up for the first, down for the second, and stop as soon as a counter goes below zero.'],
      c: ['warn', '`Integer == Integer` compares references. The bug appears from 128 on.'], on: ['map'], o: { mem: { c: ['l → 1', 'e → 2', 't → 1', 'c → 1', 'o → 1', 'd → 1'], hl: [0] } }, note: 'count.merge(c, 1, Integer::sum);     // leetcode: first unique = l', m: ['8', '8', 'O(n)'] },
    { tag: 'CONCEPT', n: 'Array as map', h: 'Small keys: an array beats the map',
      p: ['If the keys are lower-case letters, digits or exam marks, use an array: `count[c - \'a\']++`. The index is the hash function, there are no collisions, no boxing and no entry objects. That is still O(n), but usually several times faster than a `HashMap<Character, Integer>`, and the memory is constant: 26 `int`s.',
        'State the assumption out loud: “I assume only a to z.” For ASCII take `new int[128]`, for any `char` 65 536 slots, for Unicode letters outside the basic plane a map over `codePoints()`. The same trick handles sets: a `boolean[]` or, for up to 64 different values, the bits of a `long`. **Valid Anagram** is then two loops over the text and one over 26 counters.'],
      c: ['key', 'Keys in a small, known range: the array index is a perfect hash.'], on: ['key', 'map'], o: { mem: { c: ['a: 3', 'b: 0', '…', 'g: 1', 'm: 1', 'n: 1', 'r: 1'], hl: [0] } }, note: 'int[] count = new int[26];   count[s.charAt(i) - \'a\']++;', m: ['7', '7', 'O(n), O(1) memory'] },
    { tag: 'CASE', n: 'Group Anagrams', h: 'Group Anagrams: find a key that is the same for the whole group',
      p: ['“eat”, “tea” and “ate” belong together. Look for a **canonical form**: something that is equal for all members of a group and different otherwise. The sorted letters “aet” do that. Then it is one line: `map.computeIfAbsent(key, k -> new ArrayList<>()).add(word)`. With n words of length k this costs O(n · k log k).',
        'Counting instead of sorting makes a key in O(k), for example `Arrays.toString(count)`. For words of normal length the sorted version is just as fast and easier to read. Learn the principle, not the task: isomorphic strings, shifted strings, points on a line (reduced slope), equal rows and columns are all “group by canonical key”. In a stream it is `groupingBy(this::key)`.'],
      c: ['key', 'Grouping questions are solved once you find the canonical key.'], on: ['key', 'map'], o: { mem: { c: ['aet → [eat, tea, ate]', 'ant → [tan, nat]', 'abt → [bat]'], hl: [0] } }, f: [['arr', 'key', 'data', '“tea”'], ['key', 'map', 'good', '“aet”']], note: 'char[] k = w.toCharArray(); Arrays.sort(k); String key = new String(k);', m: ['6 words', '6', 'O(n · k log k)'] },
    { tag: 'CASE', n: 'Consecutive run', h: 'Longest Consecutive Sequence: only start at the beginning',
      p: ['Find the longest run of consecutive numbers in unsorted input: `{100, 4, 200, 1, 3, 2}` contains 1, 2, 3, 4. Sorting gives O(n log n), but the task demands O(n). Put everything into a set. A number x **starts** a run only if x − 1 is not in the set. Only from such starts count upwards while x + 1, x + 2, … are there.',
        'It looks like a nested loop, yet each number is visited at most twice: once by the outer loop and once inside the one run it belongs to. So O(n) in total. Without the start check, a run of length n would be counted n times and you would be back at O(n²). Iterate over the *set*, not over the array, otherwise many copies of the same start value repeat the count.'],
      c: ['tip', 'Total work beats loop depth: argue how often each element is touched.'], on: ['map', 'ans'], o: { mem: { c: ['1 (start)', '2', '3', '4', '100 (start)', '200 (start)'], hl: [0, 1, 2, 3] } }, note: 'if (!set.contains(x - 1)) { int y = x; while (set.contains(y + 1)) y++; best = Math.max(best, y - x + 1); }', m: ['6', '≤ 3n', '4'] },
    { tag: 'PROBLEM', n: 'Missing positive', h: 'First Missing Positive: the array is its own hash table',
      p: ['The hard one in this group: the smallest positive integer that is missing, in O(n) time and **O(1)** extra memory. A set is not allowed. The insight: with n elements the answer lies between 1 and n + 1. So the array itself has enough slots: value v belongs at index v − 1.',
        'Swap each value to its slot as long as it lies in 1 … n and its slot does not already hold the same value. Then the first index i with `a[i] != i + 1` gives the answer. The inner `while` is harmless: every swap puts one value in its final place, so there are at most n swaps. Two bugs are common: comparing with the index instead of with the target slot’s value (endless loop on duplicates), and overwriting `a[i]` before it was used as an index.'],
      c: ['warn', 'Condition `a[a[i] - 1] != a[i]`, not `a[i] != i + 1`: duplicates would loop forever.'], on: ['arr', 'ans'], dim: ['map'], o: { mem: { l: 'THE ARRAY', c: ['3, 4, −1, 1', '−1, 4, 3, 1', '−1, 1, 3, 4', '1, −1, 3, 4', 'slot 2 wrong → 2'], hl: [4] } }, note: 'while (a[i] > 0 && a[i] <= n && a[a[i] - 1] != a[i]) swap(a, i, a[i] - 1);', m: ['4', '3 swaps', '2'] },
    { tag: 'CASE', n: 'Majority', h: 'Majority Element: from a map to two variables',
      p: ['An element occurs more than n/2 times. A counting map finds it in O(n) time and memory. **Boyer–Moore voting** needs two variables: a candidate and a counter. Equal elements raise the counter, others lower it, and at 0 the next element becomes the candidate. Each lowering cancels a pair of different elements, and the majority cannot be cancelled completely.',
        'If the majority is not guaranteed, count the candidate in a second pass: for `{1, 2, 3}` the method delivers 3, which is wrong. The variant “more than n/3” keeps two candidates. The value of this example in an interview is the path: first the map, then the observation that you never need all the counts. The follow-up “with less memory” often has an answer like this one.'],
      c: ['tip', 'Without a guaranteed majority, verify the candidate in a second pass.'], on: ['ans'], dim: ['map'], o: { mem: { l: 'CANDIDATE, COUNT', c: ['2, 1', '2, 2', '2, 1', '2, 0', '1, 1', '1, 0', '2, 1'], hl: [6] } }, note: 'if (count == 0) candidate = x;   count += (x == candidate) ? 1 : -1;', m: ['7', '2 variables', '2'] },
    { tag: 'CASE', n: 'Arrays in place', h: 'Next Permutation and Spiral Matrix: careful indexing',
      p: ['Some array questions need no map, only discipline. **Next Permutation**: from the right, find the first element smaller than its successor (the pivot), swap it with the last element larger than it, and reverse the tail. For 1 3 5 4 2 the pivot is 3, swapped with 4, tail reversed: 1 4 2 3 5. If there is no pivot, the order was the last one, and reversing everything gives the first.',
        '**Spiral Matrix** keeps four borders: top, bottom, left, right. Walk one side, move its border inwards, and check before the third and fourth side that rows or columns are left; otherwise a single row is printed twice. **Rotate Image** by 90° is “transpose, then reverse each row”. For all of these write one small example next to the code and step through it aloud.'],
      c: ['tip', 'Matrix questions: name the borders, move them, and test with a single row.'], on: ['arr'], dim: ['map', 'key'], o: { mem: { l: 'NEXT PERMUTATION', c: ['1 [3] 5 4 2', '1 [4] 5 3 2', '1 4 | 2 3 5'], hl: [2] } }, note: 'pivot from the right → swap with the last larger one → reverse the tail', m: ['5', '1 swap', 'O(n)'] },
    { tag: 'TRADE-OFF', n: 'Map or sort', h: 'Hash, sort or array: how to choose',
      p: ['A map gives O(n) on average, costs O(n) memory (a `HashMap<Integer, Integer>` needs roughly 50 to 70 bytes per entry), and keeps the original indices. Sorting costs O(n log n), needs little extra memory for primitives, destroys the order and indices, but brings duplicates and close values together. An array as map is the best of both if the keys fit a small range.',
        'Questions about **equality** (“is there the same, the complement, the same letters”) belong to hashing. Questions about **order** (“closest, smallest larger one, in a range”) do not: a hash table knows nothing about neighbours, so take sorting, a `TreeMap` or binary search. If the interviewer says “without extra memory”, think of sorting, two pointers, or the array itself as the table.'],
      table: [['Tool', 'Time', 'Memory', 'Good for'], ['`HashMap` / `HashSet`', 'O(n) avg.', 'O(n)', 'equality, counts, indices'], ['Sorting', 'O(n log n)', 'small', 'neighbours, duplicates'], ['`int[26]`, `boolean[]`', 'O(n)', 'O(range)', 'letters, digits, marks'], ['`TreeMap`', 'O(n log n)', 'O(n)', 'closest, range, sorted output']],
      c: ['key', 'Equality → hashing. Order → sorting or a tree.'], on: ['key', 'map'], note: 'closest value to x → TreeSet.floor / ceiling, not HashSet', m: ['n', 'n', 'choose'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['Work through the list in this order. For each problem take ten minutes to think, write the brute force in one sentence, name the bottleneck and the key. If you are stuck after twenty minutes, read the idea, close the page and implement it yourself. Repeat the marked ones after a week: ★ are on your revision list.',
        'The numbers are LeetCode numbers. All of them are easy or medium apart from 41, which is hard and still expected in product companies. Problems based on running sums (560, 238) follow in the prefix sums lesson, Top K Frequent in the heap lesson.'],
      table: [['Problem', 'Key idea'], ['1 Two Sum ★', 'complement → index'], ['217 / 219 Contains Duplicate', '`add` returns false; window of k'], ['242 Valid Anagram ★', '`int[26]` up and down'], ['49 Group Anagrams ★', 'sorted letters as key'], ['128 Longest Consecutive ★', 'set, start only if x − 1 is missing'], ['41 First Missing Positive', 'value v into slot v − 1'], ['169 Majority Element', 'voting'], ['36 Valid Sudoku', 'sets per row, column, box'], ['271 Encode and Decode Strings', 'length prefix `4#word`'], ['31 Next Permutation ★', 'pivot, swap, reverse'], ['54 Spiral Matrix ★, 48 Rotate Image', 'four borders; transpose + reverse'], ['189 Rotate Array ★', 'three reversals']],
      c: ['tip', 'Write down the key for each problem. After twenty problems you will see it at once.'], on: ['key'], note: 'think 10 min → idea → implement → test with edge cases → say the complexity', m: ['14', 'repeat ★', 'easy – hard'] },
    { tag: 'RECAP', n: 'Rules', h: 'Hashing on one page',
      p: ['Whenever you write a second loop that searches, stop and formulate the question it asks: “Have I seen X?” X is the key. Then decide what the map must remember: that it existed (set), how often (count), where (index) or which ones (list).',
        'And keep the counterargument ready: hashing needs memory and gives no order. If the interviewer takes the memory away, sort, use two pointers, or use the array as the table.'],
      table: [['I need to know …', 'Structure'], ['whether it occurred', '`HashSet`, `add` returns boolean'], ['how often', '`merge(x, 1, Integer::sum)` or `int[26]`'], ['where (last, first)', '`put(x, i)`, `putIfAbsent(x, i)`'], ['which ones belong together', '`computeIfAbsent(key, k -> new ArrayList<>())`'], ['the closest one', 'not hashing: `TreeMap`, sorting']],
      c: ['key', 'Look up first, store second; equality only; say “on average”.'], on: ['arr', 'key', 'map', 'ans'], note: 'bottleneck = search → key → map', m: ['n', '1 per element', 'O(n)'] },
  ],
  code: { title: 'JAVA', name: 'HashingClassics.java', note: 'Two Sum, Group Anagrams and Longest Consecutive Sequence.', noviz: true, src: `import java.util.*;

public class HashingClassics {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();          // value -> index
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);               // look up first …
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);                                 // … store second
        }
        return new int[0];
    }
    static Collection<List<String>> groupAnagrams(List<String> words) {
        Map<String, List<String>> groups = new LinkedHashMap<>();
        for (String w : words) {
            char[] letters = w.toCharArray();
            Arrays.sort(letters);
            groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(w);
        }
        return groups.values();
    }
    static int longestRun(int[] a) {
        Set<Integer> set = new HashSet<>();
        for (int x : a) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;                 // not the start of a run
            int y = x;
            while (set.contains(y + 1)) y++;
            best = Math.max(best, y - x + 1);
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(twoSum(new int[]{3, 3}, 6)));
        System.out.println(Arrays.toString(twoSum(new int[]{3, 4}, 6)));      // 3 must not pair with itself
        System.out.println(groupAnagrams(List.of("eat", "tea", "tan", "ate", "nat", "bat")));
        System.out.println(longestRun(new int[]{100, 4, 200, 1, 3, 2, 2}));
        // the key trap: arrays compare by identity, lists by content
        System.out.println(new HashSet<>(List.of(new int[]{1, 2})).contains(new int[]{1, 2})
                + " " + new HashSet<>(List.of(List.of(1, 2))).contains(List.of(1, 2)));
    }
}
`, out: `[0, 1]
[0, 1]
[]
[[eat, tea, ate], [tan, nat], [bat]]
4
false true` },
  codes: [{ title: 'JAVA', name: 'FirstMissingPositive.java', note: 'The array as its own hash table. Step through the swaps in the visualizer.', src: `import java.util.Arrays;

public class FirstMissingPositive {
    static int solve(int[] a) {
        int n = a.length;
        for (int i = 0; i < n; i++) {
            while (a[i] > 0 && a[i] <= n && a[a[i] - 1] != a[i]) {
                int slot = a[i] - 1;              // where this value belongs
                int t = a[slot];
                a[slot] = a[i];
                a[i] = t;
                System.out.println("  i=" + i + " " + Arrays.toString(a));
            }
        }
        for (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
        return n + 1;
    }
    public static void main(String[] args) {
        System.out.println(solve(new int[]{3, 4, -1, 1}));
        System.out.println(solve(new int[]{1, 1}));
        System.out.println(solve(new int[]{2, 1, 3}));
    }
}
`, out: `  i=0 [-1, 4, 3, 1]
  i=1 [-1, 1, 3, 4]
  i=1 [1, -1, 3, 4]
2
2
  i=0 [1, 2, 3]
4` },
  { title: 'JAVA', name: 'ArrayMoves.java', note: 'Boyer–Moore voting, Next Permutation and Spiral Matrix.', src: `import java.util.*;

public class ArrayMoves {
    static OptionalInt majority(int[] a) {
        int candidate = 0, count = 0;
        for (int x : a) {
            if (count == 0) candidate = x;
            count += x == candidate ? 1 : -1;
        }
        int hits = 0;
        for (int x : a) if (x == candidate) hits++;            // needed if no majority is guaranteed
        return hits > a.length / 2 ? OptionalInt.of(candidate) : OptionalInt.empty();
    }
    static void nextPermutation(int[] a) {
        int p = a.length - 2;
        while (p >= 0 && a[p] >= a[p + 1]) p--;                // pivot: first drop from the right
        if (p >= 0) {
            int q = a.length - 1;
            while (a[q] <= a[p]) q--;
            int t = a[p]; a[p] = a[q]; a[q] = t;
        }
        for (int l = p + 1, r = a.length - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
    }
    static List<Integer> spiral(int[][] m) {
        List<Integer> out = new ArrayList<>();
        int top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.add(m[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.add(m[r][right]);
            right--;
            if (top <= bottom) for (int c = right; c >= left; c--) out.add(m[bottom][c]);
            bottom--;
            if (left <= right) for (int r = bottom; r >= top; r--) out.add(m[r][left]);
            left++;
        }
        return out;
    }
    public static void main(String[] args) {
        System.out.println(majority(new int[]{2, 2, 1, 1, 1, 2, 2}) + " " + majority(new int[]{1, 2, 3}));
        int[] a = {1, 3, 5, 4, 2};
        nextPermutation(a);
        System.out.println(Arrays.toString(a));
        int[] last = {3, 2, 1};
        nextPermutation(last);
        System.out.println(Arrays.toString(last));
        System.out.println(spiral(new int[][]{{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}));
        System.out.println(spiral(new int[][]{{1, 2, 3}}));
    }
}
`, out: `OptionalInt[2] OptionalInt.empty
[1, 4, 2, 3, 5]
[1, 2, 3]
[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]
[1, 2, 3]` }],
  quiz: [['Why does Two Sum look up the complement before storing the element?', ['Lookups are faster on small maps', 'Otherwise an element could be paired with itself', 'put would throw on duplicates'], 1, 'For target 6 a single 3 would find itself.'], ['What is a good key for grouping anagrams?', ['The length of the word', 'The first letter', 'The sorted letters'], 2, 'It is equal for all anagrams and different for all other words.'], ['Which question is NOT a job for hashing?', ['Closest value to x', 'Was x seen before?', 'How often does x occur?'], 0, 'Hash tables have no order. Use sorting or a TreeSet.']],
  cheat: ['Inner search loop → map or set; O(n) on average, O(n) memory.', 'Two Sum: `get(target - a[i])`, then `put(a[i], i)`.', '`if (!seen.add(x))` detects duplicates in one call.', '`merge(x, 1, Integer::sum)` counts; compare counts with `equals`, not `==`.', 'Letters: `int[26]` with `c - \'a\'`.', 'Groups: canonical key + `computeIfAbsent(key, k -> new ArrayList<>()).add(x)`.', 'Longest run: start only if x − 1 is missing.', 'First missing positive: swap v into slot v − 1; condition compares the values.'],
}),
'two-pointers': lesson({
  min: 26,
  learn: ['Recognise the three kinds of two-pointer problems', 'Argue why a pointer may move without missing a solution', 'Solve 3Sum without duplicates in O(n²)', 'Solve Container With Most Water and Trapping Rain Water in one pass', 'Compact and partition arrays in place with a read and a write index'],
  met: ['Left', 'Right', 'Best'],
  boxes: [['l', 'Left pointer', 'bolt', 'starts at 0'], ['cmp', 'Compare', 'scale', 'which side may move?'], ['r', 'Right pointer', 'bolt', 'starts at n − 1'], ['ans', 'Answer', 'check', 'pair, area, length']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ARRAY', c: ['1', '3', '4', '6', '8', '11'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two Sum again, but the array is sorted',
      p: ['The array `{1, 3, 4, 6, 8, 11}` is sorted and the target is 10. A hash map would work: O(n) time and O(n) memory. But it ignores what you know, namely the order. The interviewer says: “Now without extra memory.”',
        'Put one finger on the smallest and one on the largest element. 1 + 11 = 12 is too large. The 11 can be excluded *completely*: even with the smallest partner it is too large. So move the right finger. Each step removes one element for good, and after at most n − 1 steps you are done: O(n) time and O(1) memory. The skill is not to move two indices, it is to **justify** each move.'],
      c: ['key', 'Every move must exclude an element for good. Say why, and the algorithm is proved.'], on: ['l', 'r'], o: { mem: { hl: [0, 5] } }, note: '1 + 11 = 12 > 10 → 11 is too large for every partner → r--', m: ['1', '11', '–'] },
    { tag: 'SOLUTION', n: 'Opposite ends', h: 'Pattern 1: from both ends towards the middle',
      p: ['`int l = 0, r = n - 1; while (l < r)`. If the sum is too small, `l++`, since a[l] is too small with every remaining partner (the largest one was just tried). If it is too large, `r--` for the mirrored reason. If it fits, you have the pair. The condition is `l < r`, not `<=`, because an element must not be paired with itself.',
        'The method needs an order that tells you which side to move. In a sorted array that is the sum. For **Valid Palindrome** the same frame compares two characters and moves both. For **Reverse** it swaps them. If the array is not sorted and you need indices, sorting would destroy them: then the hash map is the better choice, or you sort the indices.'],
      c: ['tip', 'Pairs: `l < r`. Binary search, where a single element is a candidate: `l <= r`.'], on: ['l', 'cmp', 'r'], o: { mem: { hl: [2, 3] } }, f: [['l', 'cmp', 'data', 'a[l]'], ['r', 'cmp', 'data', 'a[r]'], ['cmp', 'ans', 'good', '4 + 6 = 10']], note: 'long sum = (long) a[l] + a[r];   if (sum < target) l++; else if (sum > target) r--; else return …', m: ['2 (4)', '3 (6)', '10 ✓'] },
    { tag: 'THEORY', n: 'Why it is correct', h: 'The proof in three sentences',
      p: ['Imagine all pairs (l, r) as a triangle-shaped table, n(n − 1)/2 cells. If a[l] + a[r] is too large, all cells (l′, r) with l′ ≥ l are too large as well, since a[l′] ≥ a[l]. The pairs with l′ < l were excluded earlier. So the whole column r is settled, and `r--` loses nothing.',
        'Each step settles one row or one column, and there are n of them: O(n). This argument is worth more than the code, because it tells you when the method is **not** allowed. With an unsorted array “too large” says nothing about other partners. With negative numbers the sorted pair search still works, but a sliding window over a sum does not; that is the topic of the next lesson.'],
      c: ['key', 'One comparison settles a whole row or column of the pair table: n steps instead of n²/2.'], on: ['cmp'], o: { mem: { l: 'EXCLUDED BY 1 + 11 > 10', c: ['(1, 11)', '(3, 11)', '(4, 11)', '(6, 11)', '(8, 11)'], hl: [0, 1, 2, 3, 4] } }, note: 'a[l] + a[r] > t  ⇒  a[l′] + a[r] > t for all l′ ≥ l', m: ['fixed', '−1', '5 pairs gone'] },
    { tag: 'CASE', n: '3Sum', h: '3Sum: sort, fix one, run two pointers',
      p: ['Find all **distinct** triples with sum 0. Three loops cost O(n³). Sort the array, fix the first number a[i], and search the rest for a pair with sum −a[i], using two pointers. That is n runs of O(n) each: O(n²), and sorting does not matter next to it.',
        'The difficult part is duplicates, and sorting solves this too, since equal values are adjacent. Skip a first number that equals its predecessor (`i > 0 && a[i] == a[i - 1]`). After a hit move both pointers and skip equal values on the left. Collecting in a `Set<List<Integer>>` also works, but it costs memory and shows that you did not see the structure. An early end: if a[i] > 0, no triple can follow.'],
      c: ['warn', 'Skip with `a[i] == a[i - 1]`, not `a[i + 1]`: the latter loses (−1, −1, 2).'], on: ['l', 'cmp', 'r'], o: { mem: { l: 'SORTED', c: ['−4', '−1 (i)', '−1 (l)', '0', '1', '2 (r)'], hl: [1, 2, 5] } }, note: 'for (int i = 0; i < n - 2; i++) { if (i > 0 && a[i] == a[i - 1]) continue; … }', m: ['2', '5', '(−1, −1, 2)'] },
    { tag: 'CASE', n: 'Most water', h: 'Container With Most Water: move the shorter line',
      p: ['Given heights at positions 0 … n − 1, choose two lines so that the container between them holds as much as possible: area = width · min(height). Start with the largest width. Now the width can only shrink, so the area can grow only if the **lower** line is replaced by a higher one. Moving the higher line can never help: the width gets smaller and the minimum stays at most as large.',
        'So the shorter line is settled: this was its widest partner. Move it. With equal heights either move is fine, because a better container would need two higher lines anyway. Again O(n) and O(1). The common mistake is to look for a rule such as “move towards the larger neighbour”. Neighbours do not matter, only the argument about what is excluded.'],
      c: ['key', 'The shorter line has already met its widest partner. It can go.'], on: ['l', 'cmp', 'r'], o: { mem: { l: 'HEIGHTS', c: ['1', '8', '6', '2', '5', '4', '8', '3', '7'], hl: [1, 8] } }, note: 'best = Math.max(best, (r - l) * Math.min(h[l], h[r]));   if (h[l] < h[r]) l++; else r--;', m: ['1 (8)', '8 (7)', '49'] },
    { tag: 'CASE', n: 'Rain water', h: 'Trapping Rain Water: each cell needs two maxima',
      p: ['How much water stays between the bars after rain? Above a cell the water rises to the lower of the two highest walls: `min(maxLeft, maxRight) - h[i]`. The brute force searches both maxima for each cell: O(n²). With two arrays, prefix maximum and suffix maximum, it is O(n) time and memory. That version is a complete answer.',
        'With **two pointers** you save the arrays. Keep leftMax and rightMax of the parts already visited. If `leftMax < rightMax`, the left cell is limited by leftMax: whatever lies between, on the right there is a wall that is at least as high as rightMax. So its water is known exactly, and l can move. Otherwise do the same on the right. Many know the code by heart; the sentence about the known limit is what convinces.'],
      c: ['tip', 'Present the prefix/suffix version first, then remove the arrays with two pointers.'], on: ['l', 'cmp', 'r', 'ans'], o: { mem: { l: 'BARS → WATER ABOVE', c: ['0', '1', '0 → 1', '2', '1 → 1', '0 → 2', '1 → 1', '3', '2', '1 → 1', '2', '1'], hl: [2, 4, 5, 6, 9] } }, note: 'if (leftMax < rightMax) water += leftMax - h[l++];  else water += rightMax - h[r--];', m: ['leftMax 2', 'rightMax 3', '6'] },
    { tag: 'CONCEPT', n: 'Read and write', h: 'Pattern 2: both pointers run in the same direction',
      p: ['“Remove duplicates from a sorted array in place.” One index **reads** every element, the other marks where the next kept element is **written**. Everything left of `w` is finished result. Since w ≤ read always holds, you never overwrite something unread. One pass, O(1) memory.',
        'The same frame solves Remove Element (keep if x ≠ val), Move Zeroes (keep if x ≠ 0, then fill with 0), and “at most two of each”: keep if `w < 2 || a[w - 2] != x`. Compare with the **result**, not with the input neighbour. In Java the array keeps its length, so return w as the new logical size. `ArrayList.removeIf` works in this way internally and is therefore O(n), unlike repeated `remove(i)`.'],
      c: ['key', 'Left of w: the finished result. Compare the candidate with a[w − 1] or a[w − 2].'], on: ['l', 'r'], o: { l: { l: 'Write index' }, r: { l: 'Read index' }, mem: { l: 'KEEP AT MOST TWO', c: ['1', '1', '2', '2', '3', '| rest'], hl: [0, 1, 2, 3, 4] } }, note: 'for (int x : a) if (w < 2 || a[w - 2] != x) a[w++] = x;   return w;', m: ['w = 5', '8 read', 'O(n)'] },
    { tag: 'CASE', n: 'Three colours', h: 'Sort Colors: the Dutch national flag',
      p: ['An array contains only 0, 1 and 2; sort it in one pass. Three pointers divide it into four zones: `[0, lo)` zeros, `[lo, i)` ones, `[i, hi]` unknown, and after hi only twos. Look at a[i]: 0 → swap with lo and move both; 1 → move i; 2 → swap with hi and move **only hi**, because the element that came from there has not been examined yet.',
        'The loop runs while `i <= hi`; with `<` the last unknown element stays unsorted. This three-way partition is also the heart of a quicksort that copes with many equal keys. Counting the three values and writing them back is simpler and also O(n), but takes two passes and does not work for objects that merely *have* a colour.'],
      c: ['warn', 'After the swap with hi do not advance i. The new a[i] is unknown.'], on: ['l', 'cmp', 'r'], o: { mem: { l: 'ZONES', c: ['0 0', '1 1', '? ?', '2 2'], hl: [2] } }, note: 'case 0 → swap(a, lo++, i++);   case 1 → i++;   case 2 → swap(a, i, hi--);', m: ['lo', 'hi', 'one pass'] },
    { tag: 'CONCEPT', n: 'Two inputs', h: 'Pattern 3: one pointer per sequence',
      p: ['Merging two sorted arrays uses one index in each and always takes the smaller head: O(n + m). The same frame gives the intersection (advance the smaller one, on equality both), the union, and the subsequence test: “is s a subsequence of t?” walks through t and advances in s only on a match.',
        'In **Merge Sorted Array** the first array has free space at the end. From the front you would overwrite unread elements; so fill **from the back**: compare the two largest and write to the last free position. The write index then never overtakes the read index. Whenever an in-place algorithm destroys unread data, try the other direction first.'],
      c: ['tip', 'In place and overwriting something? Work from the back.'], on: ['l', 'r', 'ans'], o: { mem: { l: 'MERGE FROM THE BACK', c: ['1', '2', '3', '_ → 3', '_ → 5', '_ → 6'], hl: [3, 4, 5] } }, note: 'while (j >= 0) a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];', m: ['i = 2', 'j = 2', 'O(n + m)'] },
    { tag: 'CASE', n: 'Palindromes', h: 'Palindromes: inwards to test, outwards to search',
      p: ['To **test**, move inwards from both ends, skip characters that do not count (`!Character.isLetterOrDigit`), and compare in lower case. “Valid Palindrome II” allows one deletion: on the first mismatch, test both possibilities, without the left or without the right character. Each is one linear run, so it stays O(n).',
        'To find the **longest palindromic substring**, go outwards. A palindrome has a centre, and there are 2n − 1 of them: n characters and n − 1 gaps. Expand from each centre as long as both sides match: O(n²) time, O(1) memory, ten lines. That is the expected solution. The O(n) algorithm by Manacher exists; to mention its name is enough. After the loop l and r stand one position too far out, so the length is r − l − 1.'],
      c: ['key', '2n − 1 centres: odd (i, i) and even (i, i + 1). Forgetting the even ones is the classic error.'], on: ['l', 'r'], o: { mem: { l: 'EXPAND', c: ['b', 'a', 'b', 'a', 'd'], hl: [0, 1, 2] } }, note: 'while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { l--; r++; }   // length r - l - 1', m: ['−1', '3', '“bab”'] },
    { tag: 'PROBLEM', n: 'Limits', h: 'When two pointers are the wrong tool',
      p: ['Without an order that decides which side to move, the method is guesswork. Unsorted array and pair with sum t: use a map, or sort first if indices do not matter. Sorting costs O(n log n) and is therefore still better than O(n²), so “sort, then two pointers” is a legitimate plan for pairs, triples and “closest sum”.',
        '4Sum fixes two numbers and is O(n³); in general kSum is O(nᵏ⁻¹). Here the sums overflow in `int`, and tests check that: add in `long`. For **contiguous** ranges the related technique is the sliding window. And for linked lists the pointers differ in speed rather than position (fast and slow); you will meet them in the linked list lesson.'],
      c: ['warn', 'No monotone order, no two pointers. Ask what a comparison excludes.'], bad: ['cmp'], o: { mem: { l: 'UNSORTED', c: ['8', '1', '11', '4', '3', '6'], hl: [0, 5] } }, note: '8 + 6 = 14 > 10 → does 6 have to go? No: 4 + 6 = 10', m: ['8', '6', 'sort or map'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['For each problem say one sentence before you type: “I move the … pointer, since … is settled.” If you cannot finish this sentence, the solution is not ready. Problems with ★ are on your revision list.',
        'The first five practise the frame, the middle group the argument, the last two are the hard ones. Do not learn Trapping Rain Water by heart; derive it from the two maxima, otherwise a small change to the task will throw you.'],
      table: [['Problem', 'Key idea'], ['125 / 680 Valid Palindrome I, II', 'inwards; one deletion = two tests'], ['167 Two Sum II', 'sum decides the side'], ['26 / 80 Remove Duplicates I, II', 'write index, compare with a[w − 1], a[w − 2]'], ['283 Move Zeroes', 'write index, fill the rest'], ['88 Merge Sorted Array', 'from the back'], ['15 3Sum ★, 16 3Sum Closest', 'sort, fix one, skip equal ones'], ['11 Container With Most Water ★', 'move the shorter line'], ['75 Sort Colors', 'three zones'], ['5 Longest Palindromic Substring ★', '2n − 1 centres'], ['881 Boats to Save People', 'heaviest with lightest'], ['18 4Sum', 'two fixed, `long` sums'], ['42 Trapping Rain Water ★', 'the lower maximum is the limit']],
      c: ['tip', 'Finish the sentence “I may move this pointer because …”.'], on: ['cmp'], note: 'sorted? → ends   ·   in place? → read/write   ·   two sequences? → one index each', m: ['–', '–', '15 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Two pointers on one page',
      p: ['Three frames are enough: from both ends, read and write in the same direction, one index per sequence. In all three the pointers move forward only, so the total number of steps is at most n or n + m, although it may look like a nested loop.',
        'Test each solution with an empty array, one element, two equal elements and all elements equal. That covers almost all errors in the loop condition and in skipping duplicates.'],
      table: [['Frame', 'Condition', 'Example'], ['Both ends', '`l < r`, sorted or monotone', 'pair sum, container, palindrome'], ['Read and write', 'write ≤ read', 'remove duplicates, move zeroes'], ['Three zones', '`i <= hi`', 'Sort Colors, partition'], ['Two sequences', '`i < n && j < m`', 'merge, intersection, subsequence'], ['From the centre', '2n − 1 centres', 'longest palindrome']],
      c: ['key', 'O(n) time, O(1) memory, and a reason for every move.'], on: ['l', 'cmp', 'r', 'ans'], note: 'what does this comparison exclude for good?', m: ['→', '←', 'O(n)'] },
  ],
  code: { title: 'JAVA', name: 'TwoPointerClassics.java', note: 'Pair in a sorted array, 3Sum, Container With Most Water.', src: `import java.util.*;

public class TwoPointerClassics {
    static int[] pair(int[] a, int target) {
        int l = 0, r = a.length - 1;
        while (l < r) {
            long sum = (long) a[l] + a[r];
            System.out.println("  " + a[l] + " + " + a[r] + " = " + sum);
            if (sum == target) return new int[]{l, r};
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
    static List<List<Integer>> threeSum(int[] in) {
        int[] a = in.clone();
        Arrays.sort(a);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < a.length - 2 && a[i] <= 0; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;             // same first number: same triples
            int l = i + 1, r = a.length - 1;
            while (l < r) {
                long sum = (long) a[i] + a[l] + a[r];
                if (sum < 0) l++;
                else if (sum > 0) r--;
                else {
                    out.add(List.of(a[i], a[l], a[r]));
                    l++;
                    r--;
                    while (l < r && a[l] == a[l - 1]) l++;       // same second number
                }
            }
        }
        return out;
    }
    static int mostWater(int[] h) {
        int l = 0, r = h.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
            if (h[l] < h[r]) l++; else r--;                      // the shorter line is settled
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(pair(new int[]{1, 3, 4, 6, 8, 11}, 10)));
        System.out.println(threeSum(new int[]{-1, 0, 1, 2, -1, -4}));
        System.out.println(threeSum(new int[]{0, 0, 0, 0}));
        System.out.println(mostWater(new int[]{1, 8, 6, 2, 5, 4, 8, 3, 7}));
    }
}
`, out: `  1 + 11 = 12
  1 + 8 = 9
  3 + 8 = 11
  3 + 6 = 9
  4 + 6 = 10
[2, 3]
[[-1, -1, 2], [-1, 0, 1]]
[[0, 0, 0]]
49` },
  codes: [{ title: 'JAVA', name: 'RainWater.java', noviz: true, note: 'The same answer three ways: brute force, two arrays, two pointers.', src: `public class RainWater {
    static int bruteForce(int[] h) {
        int water = 0;
        for (int i = 0; i < h.length; i++) {
            int left = 0, right = 0;
            for (int j = 0; j <= i; j++) left = Math.max(left, h[j]);
            for (int j = i; j < h.length; j++) right = Math.max(right, h[j]);
            water += Math.min(left, right) - h[i];
        }
        return water;
    }
    static int twoArrays(int[] h) {
        int n = h.length, water = 0;
        if (n == 0) return 0;
        int[] left = new int[n], right = new int[n];
        left[0] = h[0];
        right[n - 1] = h[n - 1];
        for (int i = 1; i < n; i++) left[i] = Math.max(left[i - 1], h[i]);
        for (int i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], h[i]);
        for (int i = 0; i < n; i++) water += Math.min(left[i], right[i]) - h[i];
        return water;
    }
    static int twoPointers(int[] h) {
        int l = 0, r = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l <= r) {
            if (leftMax < rightMax) {                 // limit of the left cell is known: leftMax
                leftMax = Math.max(leftMax, h[l]);
                water += leftMax - h[l++];
            } else {
                rightMax = Math.max(rightMax, h[r]);
                water += rightMax - h[r--];
            }
        }
        return water;
    }
    public static void main(String[] args) {
        int[][] tests = {{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}, {4, 2, 0, 3, 2, 5}, {3, 2, 1}, {5}, {}};
        for (int[] h : tests)
            System.out.println(java.util.Arrays.toString(h) + " → " + bruteForce(h) + " " + twoArrays(h) + " " + twoPointers(h));
    }
}
`, out: `[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] → 6 6 6
[4, 2, 0, 3, 2, 5] → 9 9 9
[3, 2, 1] → 0 0 0
[5] → 0 0 0
[] → 0 0 0` },
  { title: 'JAVA', name: 'InPlace.java', note: 'Read/write index, Dutch national flag, merge from the back, longest palindrome.', src: `import java.util.Arrays;

public class InPlace {
    static int atMostTwo(int[] a) {
        int w = 0;
        for (int x : a) if (w < 2 || a[w - 2] != x) a[w++] = x;
        return w;
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    static void sortColors(int[] a) {
        int lo = 0, i = 0, hi = a.length - 1;
        while (i <= hi) {
            if (a[i] == 0) swap(a, lo++, i++);
            else if (a[i] == 2) swap(a, i, hi--);         // do not advance i
            else i++;
        }
    }
    static void merge(int[] a, int m, int[] b) {          // a has room for b at the end
        int i = m - 1, j = b.length - 1, k = m + b.length - 1;
        while (j >= 0) a[k--] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
    }
    static String longestPalindrome(String s) {
        int from = 0, len = 0;
        for (int c = 0; c < 2 * s.length() - 1; c++) {    // 2n - 1 centres
            int l = c / 2, r = l + c % 2;
            while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
            if (r - l - 1 > len) { len = r - l - 1; from = l + 1; }
        }
        return s.substring(from, from + len);
    }
    public static void main(String[] args) {
        int[] d = {1, 1, 1, 2, 2, 2, 2, 3};
        int w = atMostTwo(d);
        System.out.println(w + " " + Arrays.toString(Arrays.copyOf(d, w)));
        int[] c = {2, 0, 2, 1, 1, 0};
        sortColors(c);
        System.out.println(Arrays.toString(c));
        int[] a = {1, 2, 3, 0, 0, 0};
        merge(a, 3, new int[]{2, 5, 6});
        System.out.println(Arrays.toString(a));
        System.out.println(longestPalindrome("babad") + " " + longestPalindrome("cbbd") + " " + longestPalindrome("x"));
    }
}
`, out: `5 [1, 1, 2, 2, 3]
[0, 0, 1, 1, 2, 2]
[1, 2, 2, 3, 5, 6]
bab bb x` }],
  quiz: [['The sum of the two ends of a sorted array is too large. What may you exclude?', ['The left element', 'The right element', 'Both'], 1, 'It is too large even with the smallest remaining partner.'], ['Which line do you move in Container With Most Water?', ['The shorter one', 'The taller one', 'Always the left one'], 0, 'It has already met its widest partner.'], ['Why does Sort Colors not advance i after swapping with hi?', ['To save a step', 'Because hi moves too', 'The element that came from hi was not examined yet'], 2, 'It could be a 0, 1 or 2.']],
  cheat: ['Both ends: `while (l < r)`; needs sorted or monotone data.', 'Justify each move: which element is settled for good?', '3Sum: sort, fix i, skip `a[i] == a[i - 1]`, two pointers; O(n²).', 'Container: move the shorter line. Rain water: the smaller maximum is the limit.', 'In place: `if (keep(x)) a[w++] = x;` and return w.', 'Dutch flag: `i <= hi`; after a swap with hi do not advance i.', 'Merging into the same array: from the back.', 'Longest palindrome: 2n − 1 centres, length r − l − 1.'],
}),
'sliding-window': lesson({
  min: 26,
  learn: ['Recognise window problems by the words contiguous, longest, shortest and at most', 'Write the fixed and the variable window from one template', 'Explain why a nested while loop is still O(n)', 'Solve Longest Substring Without Repeating Characters and Minimum Window Substring', 'Count windows with “at most k”, and know when a window does not work'],
  met: ['Window', 'State', 'Best'],
  boxes: [['r', 'Right edge', 'bolt', 'takes in one element'], ['win', 'Window state', 'layers', 'sum, counts, max'], ['l', 'Left edge', 'cut', 'drops until valid'], ['ans', 'Answer', 'check', 'longest, shortest, count']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SEQUENCE', c: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The longest stretch without a repeated letter',
      p: ['In “abcabcbb” the longest substring without a repeated character is “abc”, length 3. The brute force looks at every start and every end, n²/2 substrings, and checks each one: O(n³), or O(n²) if you extend cleverly. But two neighbouring substrings are almost identical. Moving from “abc” to “bca” changes two characters, and the brute force throws all its knowledge away each time.',
        'A **sliding window** keeps it. Two indices bound a contiguous range, and a small state describes what is inside: a sum, a set, some counters. The right edge takes in one element, the left edge drops some, and the state is *updated* instead of recomputed. The signal words in the task are “contiguous”, “substring”, “subarray”, together with “longest”, “shortest” or “of size k”.'],
      c: ['key', 'Contiguous range plus longest, shortest or size k: think of a window.'], on: ['win'], o: { mem: { hl: [0, 1, 2] } }, note: 'abc → take in “a”, drop “a” → bca      (2 updates instead of 3 checks)', m: ['[0, 2]', '{a, b, c}', '3'] },
    { tag: 'SOLUTION', n: 'Fixed size', h: 'Pattern 1: a window of fixed size k',
      p: ['“Largest sum of k consecutive values.” Compute the first k elements once. Then for each further i add `a[i]` and subtract `a[i - k]`. Each step is O(1), so O(n) in total instead of O(n · k). With k = 1000 and a million values that is two million operations instead of a billion.',
        'The index arithmetic is where mistakes happen. When a[i] enters, the window is [i − k + 1, i], so the element that leaves is a[i − k]. The first complete window exists at i = k − 1. The maximum starts with the first window, not with 0, since all sums may be negative. Averages, “permutation in string” and “all anagrams” use the same frame with other state.'],
      c: ['tip', 'In: a[i]. Out: a[i − k]. First answer: i = k − 1.'], on: ['r', 'win', 'l'], o: { mem: { l: 'k = 3', c: ['2', '1', '5', '1', '3', '2'], hl: [2, 3, 4] } }, f: [['r', 'win', 'good', '+ a[i]'], ['win', 'l', 'bad', '− a[i − k]']], note: 'sum += a[i] - a[i - k];   best = Math.max(best, sum);', m: ['[2, 4]', 'sum = 9', '9'] },
    { tag: 'CONCEPT', n: 'Variable size', h: 'Pattern 2: grow on the right, shrink on the left',
      p: ['If the size is not given, the validity of the window decides. The template for the **longest** valid window: for every r take in a[r]; *while* the window is invalid, drop a[l] and advance l; now it is valid, so update the maximum with `r - l + 1`. For the **shortest** valid window it is reversed: *while* it is valid, update the minimum, then drop a[l].',
        'So the only difference is where the answer is updated: after the shrinking loop for “longest”, inside it for “shortest”. Everything else, the state and the validity test, comes from the task. Write these three things down before coding: what is the state, when is the window invalid, where do I update. Then the code is a matter of two minutes.'],
      c: ['key', 'Longest: update after shrinking. Shortest: update while shrinking.'], on: ['r', 'win', 'l', 'ans'], note: 'for (r …) { add(a[r]); while (invalid()) remove(a[l++]); best = Math.max(best, r - l + 1); }', m: ['r − l + 1', 'valid?', 'max'] },
    { tag: 'THEORY', n: 'Cost', h: 'A loop in a loop, and still O(n)',
      p: ['The `while` inside the `for` looks like O(n²). Count differently: r advances n times. l also only moves forward and never overtakes r, so over the **whole** run it advances at most n times. That is at most 2n moves together. A single step of r may trigger many moves of l, but these were paid for by earlier steps. That is amortised analysis, as with `ArrayList.add`.',
        'The memory is the size of the state: O(1) for a sum, O(alphabet) for counters, up to O(n) for a map of arbitrary values. In interviews this question comes for certain, so prepare the sentence: “Each element enters the window once and leaves it at most once.”'],
      c: ['key', 'Each element enters once and leaves at most once: at most 2n steps.'], on: ['r', 'l'], o: { mem: { l: 'MOVES', c: ['r: n times', 'l: ≤ n times', 'total ≤ 2n'], hl: [2] } }, note: 'for r: O(n)   +   all while rounds together: O(n)   =   O(n)', m: ['n', '≤ 2n', 'O(n)'] },
    { tag: 'CASE', n: 'No repeats', h: 'Longest Substring Without Repeating Characters',
      p: ['State: how often each character occurs in the window. Take in c = s[r]; while `count[c] > 1`, remove from the left. After that all characters are different again. At “abca” the second a makes the window invalid, dropping the first a repairs it: “bca”.',
        'The faster-looking variant stores the last index of each character and **jumps**: `l = Math.max(l, last + 1)`. The `Math.max` is essential. For “abba”, when the second a arrives, its last index 0 lies *left* of the window, which already begins at 2. Without max, l would jump back to 1 and the answer would be 3 instead of 2. Both are O(n); choose the one you can write without errors.'],
      c: ['warn', 'Jumping variant: `l = Math.max(l, last + 1)`. The left edge never moves back. Test with “abba”.'], on: ['r', 'win', 'l'], o: { mem: { hl: [1, 2, 3] } }, note: 'count[s.charAt(r)]++;   while (count[s.charAt(r)] > 1) count[s.charAt(l++)]--;', m: ['[1, 3]', '{b, c, a}', '3'] },
    { tag: 'CASE', n: 'Shortest sum', h: 'Minimum Size Subarray Sum: update while it is valid',
      p: ['Find the shortest range with a sum of at least 7 in `{2, 3, 1, 2, 4, 3}`. Grow until the sum reaches 7: 2 + 3 + 1 + 2 = 8, length 4. Now shrink as long as the sum stays ≥ 7, and record the length **before** each removal. At the end 4 + 3 = 7 with length 2 remains.',
        'It works because all numbers are **positive**: growing increases the sum, shrinking reduces it. With a negative number that is no longer true; a window that was cut short could have been part of a better one. Then you need prefix sums (sum exactly k) or a monotonic deque (shortest with at least k). Start the minimum with `Integer.MAX_VALUE` and return 0, or whatever the task requires, if nothing was found.'],
      c: ['warn', 'Sum windows need non-negative numbers. With negatives use prefix sums.'], on: ['l', 'ans'], o: { mem: { l: 'TARGET 7', c: ['2', '3', '1', '2', '4', '3'], hl: [4, 5] } }, note: 'while (sum >= target) { best = Math.min(best, r - l + 1); sum -= a[l++]; }', m: ['[4, 5]', 'sum = 7', '2'] },
    { tag: 'THEORY', n: 'Monotonicity', h: 'When may the left edge move without looking back?',
      p: ['A window algorithm silently assumes monotonicity. For “longest valid” it is: **if a window is valid, every smaller window inside it is valid too** (no repeats, sum ≤ k with non-negative numbers, at most k distinct). For “shortest valid” it is the reverse: if a window is valid, every larger window around it is valid (contains all letters, sum ≥ k).',
        'If this holds, no better solution can be skipped: once [l, r] is invalid, so is [l, r + 1], and l can go for good. Check it before coding. “Exactly k distinct”, “sum exactly k with negatives” and “average ≥ x” are **not** monotone. For the first there is a trick, three steps from here; for the second there are prefix sums.'],
      c: ['key', 'Ask: does a valid window stay valid when it shrinks (longest) or grows (shortest)?'], on: ['win'], o: { mem: { l: 'MONOTONE?', c: ['no repeats ✓', 'sum ≤ k, a ≥ 0 ✓', '≤ k distinct ✓', 'exactly k ✗', 'sum = k with negatives ✗'], hl: [0, 1, 2] } }, note: 'invalid [l, r]  ⇒  invalid [l, r + 1]      → l may move on for good', m: ['–', 'monotone', '✓'] },
    { tag: 'CASE', n: 'Replacements', h: 'Longest Repeating Character Replacement',
      p: ['You may change at most k letters; how long can a run of equal letters become? A window is repairable if all letters other than the most frequent one can be replaced: `length - maxCount <= k`. The state is 26 counters and the highest count. That is the clever part of this task: translate “with k changes” into a condition on the window.',
        'There is a famous simplification: **do not lower** maxCount when the left edge moves. It may then be too high, but the answer can only improve when a larger maxCount appears, so a stale value never produces a result that is too long; the window just does not shrink below the best length. If you would rather not have to explain this, compute the maximum of the 26 counters each time: O(26 · n), which is still O(n).'],
      c: ['tip', 'Changes allowed: count what must be changed in the window and compare with k.'], on: ['win', 'l'], o: { mem: { l: 'k = 1', c: ['A', 'A', 'B', 'A', 'B', 'B', 'A'], hl: [0, 1, 2, 3] } }, note: 'while (r - l + 1 - maxCount > k) count[s.charAt(l++) - \'A\']--;', m: ['[0, 3]', 'A: 3, other: 1', '4'] },
    { tag: 'CASE', n: 'Permutation', h: 'Permutation in String: a fixed window with counters',
      p: ['Does s2 contain a permutation of s1? A permutation has the same letters, so the window has the fixed length of s1 and must have the same 26 counts. Slide it over s2, one letter in, one out, and compare. `Arrays.equals` on 26 numbers per step is O(26 · n) and good enough: clear code first.',
        'The optimisation keeps a number `missing`: how many letters of s1 are still needed. When a letter enters whose need is still positive, missing drops; when a letter leaves and its need becomes positive again, missing rises. Zero means hit. **Find All Anagrams** collects the start index r − k + 1 instead of returning true. This counter is the key to the next, harder task.'],
      c: ['tip', 'First write `Arrays.equals(need, have)`. Offer the counter version as an optimisation.'], on: ['r', 'win', 'l'], o: { mem: { l: 'FIND A PERMUTATION OF “ab”', c: ['e', 'i', 'd', 'b', 'a', 'o', 'o'], hl: [3, 4] } }, note: 'have[in]++; have[out]--; if (Arrays.equals(need, have)) …', m: ['[3, 4]', 'a: 1, b: 1', 'true'] },
    { tag: 'CASE', n: 'Minimum window', h: 'Minimum Window Substring: the hard one',
      p: ['Find the shortest substring of s that contains all characters of t, including multiplicity. For s = “ADOBECODEBANC” and t = “ABC” that is “BANC”. “Contains everything” is monotone when growing, so this is a “shortest” window. State: `need[c]`, how many of c are still missing (negative = surplus), and `missing`, the total number of characters still missing.',
        'Taking in c: if need[c] was positive, missing drops; need[c] drops in any case. While missing is 0: record the window, give back s[l]: need rises, and if it becomes positive, the window is incomplete. Each step is O(1), so O(|s| + |t|). Store only start and length, and call `substring` **once** at the end; calling it at each improvement can cost O(n²).'],
      c: ['key', 'need[c] may become negative: that is the surplus you can throw away on the left.'], on: ['r', 'win', 'l', 'ans'], o: { mem: { l: 't = “ABC”', c: ['ADOBEC', 'CODEBA', 'BANC'], hl: [2] } }, note: 'if (need[s.charAt(r)]-- > 0) missing--;   …   if (++need[s.charAt(l++)] > 0) missing++;', m: ['[9, 12]', 'missing 0', 'BANC'] },
    { tag: 'SOLUTION', n: 'Exactly k', h: 'Counting windows: exactly k = at most k − at most (k − 1)',
      p: ['“How many subarrays contain at most k distinct values?” If [l, r] is the longest valid window ending at r, then all shorter ones ending at r are valid as well: that makes **r − l + 1** new subarrays per step. Adding them up counts each subarray exactly once, at its end. The sum can reach n²/2: use a `long`.',
        '“**Exactly** k” is not monotone, and a simple window fails. The trick: exactly(k) = atMost(k) − atMost(k − 1). Two passes with the same method, still O(n). It works for distinct values, for the number of odd numbers and for binary sums. Counting tasks are where candidates stumble most often, because they look for the one window instead of all windows ending at r.'],
      c: ['key', 'Per right edge there are r − l + 1 valid subarrays. exactly(k) = atMost(k) − atMost(k − 1).'], on: ['ans', 'win'], o: { mem: { l: 'k = 2 DISTINCT', c: ['1', '2', '1', '2', '3'], hl: [0, 1, 2, 3] } }, note: 'count += r - l + 1;      // all windows that end at r', m: ['atMost(2) = 12', 'atMost(1) = 5', '7'] },
    { tag: 'CASE', n: 'Window maximum', h: 'Sliding Window Maximum: a sum can be undone, a maximum cannot',
      p: ['For a sum you subtract what leaves. For a **maximum** that is impossible: if the largest element leaves, who is next? Searching the window again costs O(n · k). A `TreeMap` with counts or a heap with lazy deletion gives O(n log k) and is easy to explain.',
        'O(n) needs a **monotonic deque**: it holds indices whose values fall from front to back. A new element removes all smaller ones from the back, since they will never be the maximum again: they are smaller *and* leave earlier. The front is the maximum; it is removed when its index falls out of the window. How this works in detail is part of the lesson on stacks and queues; here it matters that you notice **which states can be undone**.'],
      c: ['tip', 'Sum, count, xor can be undone. Minimum and maximum need a deque, a heap or a TreeMap.'], on: ['win'], bad: ['l'], o: { mem: { l: 'k = 3, DEQUE OF VALUES', c: ['1 [3 −1] → 3, −1', '[3 −1 −3]', '[−1 −3 5] → 5'], hl: [2] } }, note: 'while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();   dq.addLast(i);', m: ['k = 3', 'deque', 'O(n)'], hub: [['kafka', 'windowing']] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['Before writing, fill in three blanks: *state*, *invalid when*, *update where*. That takes a minute and prevents most errors. Then test with the empty string, one character, all characters equal, and k larger than n. ★ marks your revision list.',
        'Best Time to Buy and Sell Stock counts as a window as well: the left edge is the lowest price so far. It is the usual warm-up. Minimum Window Substring is the hard question that is asked most often in this group; write it from memory at least twice.'],
      table: [['Problem', 'State and rule'], ['121 Best Time to Buy and Sell Stock', 'lowest price so far'], ['643 Maximum Average Subarray', 'fixed k, sum'], ['3 Longest Substring Without Repeating ★', 'counts ≤ 1'], ['424 Character Replacement', 'length − maxCount ≤ k'], ['567 / 438 Permutation, Anagrams', 'fixed length, 26 counts'], ['209 Minimum Size Subarray Sum', 'sum ≥ target, shortest'], ['904 Fruit Into Baskets', '≤ 2 distinct'], ['1004 Max Consecutive Ones III', 'zeros ≤ k'], ['76 Minimum Window Substring ★', 'missing = 0, shortest'], ['992 Subarrays with K Different', 'atMost(k) − atMost(k − 1)'], ['239 Sliding Window Maximum ★', 'monotonic deque']],
      c: ['tip', 'State · invalid when · update where: three blanks before the first line of code.'], on: ['win'], note: 'state = counts   ·   invalid = some count > 1   ·   update after shrinking', m: ['12', 'problems', '★ 3'] },
    { tag: 'RECAP', n: 'Rules', h: 'Sliding windows on one page',
      p: ['A window is two pointers moving in the same direction plus a state that can be updated in O(1). If the state cannot be undone, change the structure; if the condition is not monotone, change the method.',
        'The idea reaches beyond interviews: rate limiters count requests in a time window, monitoring averages the last five minutes, and Kafka Streams groups events in windows. There, too, each event enters once and leaves once.'],
      table: [['Task', 'Frame', 'Update'], ['Size k', '+ a[i], − a[i − k]', 'from i = k − 1'], ['Longest', 'shrink while invalid', 'after the while'], ['Shortest', 'shrink while valid', 'inside the while'], ['Count at most', 'shrink while invalid', '`+= r - l + 1`'], ['Count exactly', 'atMost(k) − atMost(k − 1)', 'two passes'], ['Sum with negatives', 'no window', 'prefix sums + map']],
      c: ['key', 'Each element enters once and leaves at most once: O(n).'], on: ['r', 'win', 'l', 'ans'], note: 'add(a[r]) → while (…) remove(a[l++]) → update', m: ['r − l + 1', 'O(1) update', 'O(n)'] },
  ],
  code: { title: 'JAVA', name: 'WindowClassics.java', noviz: true, note: 'Fixed window, longest, shortest, minimum window substring.', src: `import java.util.*;

public class WindowClassics {
    static int maxSum(int[] a, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += a[i];
        int best = sum;                                         // not 0: sums may be negative
        for (int i = k; i < a.length; i++) {
            sum += a[i] - a[i - k];
            best = Math.max(best, sum);
        }
        return best;
    }
    static int longestUnique(String s) {
        int[] count = new int[128];
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            count[s.charAt(r)]++;
            while (count[s.charAt(r)] > 1) count[s.charAt(l++)]--;
            best = Math.max(best, r - l + 1);                   // longest: after shrinking
        }
        return best;
    }
    static int shortestSum(int[] a, int target) {               // all values positive
        int l = 0, sum = 0, best = Integer.MAX_VALUE;
        for (int r = 0; r < a.length; r++) {
            sum += a[r];
            while (sum >= target) {
                best = Math.min(best, r - l + 1);               // shortest: while shrinking
                sum -= a[l++];
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
    static String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), l = 0, from = 0, len = Integer.MAX_VALUE;
        for (int r = 0; r < s.length(); r++) {
            if (need[s.charAt(r)]-- > 0) missing--;
            while (missing == 0) {
                if (r - l + 1 < len) { len = r - l + 1; from = l; }
                if (++need[s.charAt(l++)] > 0) missing++;
            }
        }
        return len == Integer.MAX_VALUE ? "" : s.substring(from, from + len);
    }
    public static void main(String[] args) {
        System.out.println(maxSum(new int[]{2, 1, 5, 1, 3, 2}, 3) + " " + maxSum(new int[]{-4, -2, -7}, 2));
        for (String s : List.of("abcabcbb", "bbbbb", "pwwkew", "abba", ""))
            System.out.print(longestUnique(s) + " ");
        System.out.println();
        System.out.println(shortestSum(new int[]{2, 3, 1, 2, 4, 3}, 7) + " " + shortestSum(new int[]{1, 1}, 5));
        System.out.println("[" + minWindow("ADOBECODEBANC", "ABC") + "] [" + minWindow("aa", "aa") + "] [" + minWindow("a", "aa") + "]");
    }
}
`, out: `9 -6
3 1 3 2 0 
2 0
[BANC] [aa] []` },
  codes: [{ title: 'JAVA', name: 'WatchTheWindow.java', note: 'Prints the window after each step. Follow l and r in the visualizer.', src: `public class WatchTheWindow {
    public static void main(String[] args) {
        String s = "abba";
        int[] count = new int[128];
        int l = 0, moves = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            count[c]++;
            moves++;
            while (count[c] > 1) {
                count[s.charAt(l)]--;
                l++;
                moves++;
            }
            System.out.println("r=" + r + " l=" + l + " [" + s.substring(l, r + 1) + "]");
        }
        System.out.println("moves " + moves + " (at most 2n = " + 2 * s.length() + ")");
        // the jump variant without Math.max moves the left edge back
        int[] last = new int[128];
        java.util.Arrays.fill(last, -1);
        int wrongLeft = 0, wrong = 0;
        for (int r = 0; r < s.length(); r++) {
            if (last[s.charAt(r)] >= 0) wrongLeft = last[s.charAt(r)] + 1;
            wrong = Math.max(wrong, r - wrongLeft + 1);
            last[s.charAt(r)] = r;
        }
        System.out.println("without Math.max: " + wrong);
    }
}
`, out: `r=0 l=0 [a]
r=1 l=0 [ab]
r=2 l=2 [b]
r=3 l=2 [ba]
moves 6 (at most 2n = 8)
without Math.max: 3` },
  { title: 'JAVA', name: 'CountWindows.java', noviz: true, note: 'At most k and exactly k distinct values, replacements, window maximum with a deque; checked against brute force.', src: `import java.util.*;

public class CountWindows {
    static long atMost(int[] a, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        long total = 0;
        int l = 0;
        for (int r = 0; r < a.length; r++) {
            count.merge(a[r], 1, Integer::sum);
            while (count.size() > k) {
                if (count.merge(a[l], -1, Integer::sum) == 0) count.remove(a[l]);
                l++;
            }
            total += r - l + 1;                          // all windows that end at r
        }
        return total;
    }
    static long exactly(int[] a, int k) { return atMost(a, k) - atMost(a, k - 1); }

    static long exactlyBrute(int[] a, int k) {
        long total = 0;
        for (int i = 0; i < a.length; i++) {
            Set<Integer> seen = new HashSet<>();
            for (int j = i; j < a.length; j++) { seen.add(a[j]); if (seen.size() == k) total++; }
        }
        return total;
    }
    static int replacement(String s, int k) {
        int[] count = new int[26];
        int l = 0, maxCount = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            maxCount = Math.max(maxCount, ++count[s.charAt(r) - 'A']);
            while (r - l + 1 - maxCount > k) count[s.charAt(l++) - 'A']--;
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
    static int[] windowMax(int[] a, int k) {
        Deque<Integer> dq = new ArrayDeque<>();          // indices, values fall from front to back
        int[] out = new int[a.length - k + 1];
        for (int i = 0; i < a.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.addLast(i);
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }
    public static void main(String[] args) {
        int[] a = {1, 2, 1, 2, 3};
        System.out.println("at most 2: " + atMost(a, 2) + ", at most 1: " + atMost(a, 1) + ", exactly 2: " + exactly(a, 2));
        Random rnd = new Random(7);
        boolean same = true;
        for (int t = 0; t < 200; t++) {
            int[] x = rnd.ints(30, 0, 5).toArray();
            for (int k = 1; k <= 5; k++) same &= exactly(x, k) == exactlyBrute(x, k);
        }
        System.out.println("equal to brute force: " + same);
        System.out.println(replacement("AABABBA", 1) + " " + replacement("ABAB", 2));
        System.out.println(Arrays.toString(windowMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)));
    }
}
`, out: `at most 2: 12, at most 1: 5, exactly 2: 7
equal to brute force: true
4 4
[3, 3, 5, 5, 6, 7]` }],
  quiz: [['Where do you update the answer for the *shortest* valid window?', ['After the shrinking loop', 'Inside the shrinking loop', 'Only at the end'], 1, 'The window is valid there, and each removal may give a shorter one.'], ['Why is the window O(n) despite the nested loop?', ['The inner loop is constant', 'The JIT merges the loops', 'Each element enters once and leaves at most once'], 2, 'Both edges only move forward: at most 2n moves.'], ['Which task cannot be solved with a plain window?', ['Sum exactly k with negative numbers', 'Longest range with at most k zeros', 'Largest sum of k neighbours'], 0, 'The sum is not monotone. Use prefix sums and a map.']],
  cheat: ['Fixed: `sum += a[i] - a[i - k]`, first answer at i = k − 1.', 'Longest: take in, `while (invalid)` drop, then update.', 'Shortest: take in, `while (valid)` update, then drop.', 'Before coding: state, invalid when, update where.', 'Jump variant: `l = Math.max(l, last + 1)`; test “abba”.', 'Counting: `+= r - l + 1`; exactly(k) = atMost(k) − atMost(k − 1).', 'Minimum window: `need[]` may go negative, `missing == 0` means valid, substring only once.', 'Maximum in a window: monotonic deque. Sums with negatives: prefix sums.'],
}),
'prefix-sums': lesson({
  min: 25,
  learn: ['Answer any range sum in O(1) after one pass', 'Count subarrays with sum k, also with negative numbers', 'Transfer the idea to remainders, products, xor and matrices', 'Apply many range updates with a difference array', 'Explain Kadane’s algorithm and where it comes from'],
  met: ['Built in', 'Per query', 'Memory'],
  boxes: [['a', 'Array', 'db', 'the values'], ['p', 'Prefix array', 'layers', 'p[i] = sum of the first i'], ['map', 'Map of prefixes', 'search', 'seen how often?'], ['ans', 'Answer', 'check', 'difference of two prefixes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'a = {3, 1, 4, 1, 5}   ·   PREFIX', c: ['0', '3', '4', '8', '9', '14'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A thousand range sums over the same array',
      p: ['A report asks for the revenue from day 10 to day 200, then from day 11 to day 350, and so on, thousands of times. Adding the days anew for each question costs O(n) per query, O(n · q) in total. With 100 000 days and 100 000 queries that is up to ten billion additions.',
        'Accountants solved this long ago with a running total. If you know the total up to every day, the revenue between two days is a **subtraction**: total to the end minus total before the start. One pass to prepare, then O(1) per query. That is a prefix sum, and the surprising part is how many tasks turn out to be a difference of two prefixes, even those that never mention a sum.'],
      c: ['key', 'Range sum = difference of two running totals. Prepare once, answer in O(1).'], on: ['a', 'p'], note: 'sum(from … to) = p[to + 1] - p[from]', m: ['O(n)', 'O(1)', 'O(n)'] },
    { tag: 'SOLUTION', n: 'Definition', h: 'One slot more than the array',
      p: ['Define `p[i]` as the sum of the **first i** elements. So p[0] = 0, the empty sum, and p has n + 1 entries. The recursion is `p[i + 1] = p[i] + a[i]`. The sum over the half-open range [from, to) is then `p[to] - p[from]`, without any special case for from = 0. Java’s own ranges, `subList` and `substring`, are half-open too.',
        'Without the leading 0 you need `from == 0 ? p[to] : p[to] - p[from - 1]`, and this is where most errors come from. Make p a `long[]`: 100 000 values of a million are already 10¹¹. `Arrays.parallelPrefix(a, Integer::sum)` exists in the JDK, but it works in place and without the leading 0.'],
      c: ['tip', 'p[0] = 0 and half-open ranges: no special cases.'], on: ['a', 'p', 'ans'], o: { mem: { hl: [1, 4] } }, f: [['a', 'p', 'data', '+ a[i]'], ['p', 'ans', 'good', 'p[4] − p[1] = 6']], note: 'long[] p = new long[n + 1];   for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];', m: ['1 pass', '1 subtraction', '6'] },
    { tag: 'CONCEPT', n: 'Pivot', h: 'Equilibrium index: a prefix without an array',
      p: ['Find an index where the sum on the left equals the sum on the right. With the total known, the right side is `total - left - a[i]`. So one variable `left` is enough, updated after the check: O(n) time and O(1) memory. The array of prefixes was only a stepping stone.',
        'This is a general move: first write the solution with prefix arrays, then ask which entries you really use. If it is only the last one, a variable replaces the array. Kadane’s algorithm, stock profit and the two-pointer version of rain water come from the same reduction. Mind the order: compare first, then add a[i] to the left, because the pivot itself belongs to neither side.'],
      c: ['tip', 'If only the last prefix is used, replace the array by a variable.'], on: ['a', 'ans'], dim: ['map'], o: { mem: { l: 'a = {1, 7, 3, 6, 5, 6}, total 28', c: ['left 0', 'left 1', 'left 8', 'left 11 = 28 − 11 − 6 ✓'], hl: [3] } }, note: 'if (left == total - left - a[i]) return i;   left += a[i];', m: ['total 28', 'i = 3', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Sum equals k', h: 'Subarray Sum Equals K: why no window helps',
      p: ['“How many contiguous subarrays have the sum k?” The array may contain negative numbers, and so a sliding window fails: taking in an element can lower the sum, dropping one can raise it. The brute force over all start and end points with a running sum is O(n²).',
        'Write the condition with prefixes: the sum of [i, j) is k exactly if `p[j] - p[i] == k`, that is `p[i] == p[j] - k`. Suddenly this is Two Sum: for the current prefix, how many *earlier* prefixes have the value p[j] − k? And that is a map lookup. The bottleneck “search all start points” turns into “look up a number”.'],
      c: ['key', 'p[j] − p[i] = k ⇔ p[i] = p[j] − k. It is Two Sum on the prefix array.'], bad: ['a'], on: ['p', 'map'], o: { mem: { l: 'a = {1, 2, 3, −3, 3}, k = 3   ·   PREFIX', c: ['0', '1', '3', '6', '3', '6'], hl: [0, 2] } }, note: 'p[2] − p[0] = 3   ·   p[3] − p[2] = 3   ·   p[5] − p[2] = 3   · …', m: ['O(n²)', '→', 'O(n)'] },
    { tag: 'SOLUTION', n: 'Prefix map', h: 'Count the prefixes you have seen',
      p: ['Pass through the array with a running sum. At each position add `count.getOrDefault(sum - k, 0)` to the result, then record the current sum: `count.merge(sum, 1, Integer::sum)`. The map starts with **`{0: 1}`**: the empty prefix exists once. Without this entry you miss every subarray that starts at index 0.',
        'Again the order counts: look up first, then store, otherwise for k = 0 the empty subarray is counted. The map holds *how often*, not just whether, since several start points can give the same prefix. O(n) time on average, O(n) memory. For “the **longest** subarray with sum k” store the *first index* of each prefix instead: `putIfAbsent(sum, i)`, starting with `{0: -1}`.'],
      c: ['warn', 'Never forget `{0: 1}` for counting, `{0: -1}` for lengths.'], on: ['p', 'map', 'ans'], o: { mem: { l: 'MAP AT THE END', c: ['0 → 1', '1 → 1', '3 → 2', '6 → 2'], hl: [0] } }, f: [['p', 'map', 'good', 'sum − k ?'], ['map', 'ans', 'good', '+ count']], note: 'sum += x;   result += count.getOrDefault(sum - k, 0);   count.merge(sum, 1, Integer::sum);', m: ['{0: 1}', '1 lookup', 'O(n)'] },
    { tag: 'CASE', n: 'Remainders', h: 'Divisible by k: compare remainders',
      p: ['“How many subarrays have a sum divisible by k?” p[j] − p[i] is divisible by k exactly if both leave the **same remainder**. So the map key is `sum mod k`, and since there are only k remainders, an `int[k]` is enough. Each new prefix pairs up with all earlier ones of the same remainder.',
        'In Java `%` can be negative: −1 % 5 is −1, although −1 and 4 belong to the same class. Use `Math.floorMod(sum, k)`. A nice consequence: among any k + 1 prefixes two have the same remainder (pigeonhole principle), so every array of k elements contains a non-empty subarray whose sum is divisible by k. “Continuous Subarray Sum” (523) asks for a length of at least 2: store the first index and check the distance.'],
      c: ['warn', 'Use `Math.floorMod` for keys. With `%` negative sums land in the wrong class.'], on: ['p', 'map'], o: { mem: { l: 'k = 5   ·   PREFIX mod 5', c: ['0', '4', '4', '4', '2', '4', '0'], hl: [1, 2, 3, 5] } }, note: 'a = {4, 5, 0, −2, −3, 1}: 4,4,4,4 → 6 pairs; 0,0 → 1 pair; total 7', m: ['k classes', 'int[k]', '7'] },
    { tag: 'CASE', n: 'Balance', h: 'Equal numbers of 0 and 1: change the values first',
      p: ['Find the longest subarray with as many zeros as ones. It is not a sum question, until you count a 0 as **−1**. Then “equally many” means “sum 0”, and sum 0 means two equal prefixes. Store the first index of each prefix; when the same value comes again, the stretch in between is balanced.',
        'This recoding is worth a place in your toolbox: vowels +1 and others −1, opening and closing brackets, votes for A and B, days above and below the target (“Longest Well-Performing Interval”). Whenever a task compares two counts within a range, turn it into a sum. Store only the **first** occurrence, because the earliest start gives the longest range.'],
      c: ['tip', '“As many X as Y” → X = +1, Y = −1 → sum 0 → two equal prefixes.'], on: ['a', 'p', 'map'], o: { mem: { l: '0 1 1 0 1 1   →   PREFIX', c: ['0', '−1', '0', '1', '0', '1', '2'], hl: [0, 4] } }, note: 'balance += x == 0 ? -1 : 1;   Integer first = seen.putIfAbsent(balance, i);', m: ['0 → −1', 'first index', '4'] },
    { tag: 'CASE', n: 'Products', h: 'Product of Array Except Self: prefix and suffix',
      p: ['For each index return the product of all *other* elements, in O(n) and **without division**. Division would fail with a zero in the array anyway. The product of the others is the product of everything on the left times the product of everything on the right: a prefix and a suffix.',
        'First run left to right and write the prefix product into the result; then run right to left with one variable for the suffix product and multiply. O(n) time, and O(1) memory apart from the output. The pattern “prefix from the left, suffix from the right, combine at i” also solves rain water, Candy, and “best split into two parts”. It works for any operation whose results can be combined, even without an inverse.'],
      c: ['key', 'Everything but i = prefix before i, combined with suffix after i.'], on: ['a', 'p', 'ans'], dim: ['map'], o: { mem: { l: 'a = {1, 2, 3, 4}', c: ['prefix 1, 1, 2, 6', 'suffix 24, 12, 4, 1', 'result 24, 12, 8, 6'], hl: [2] } }, note: 'out[i] = left; left *= a[i];      then backwards:  out[i] *= right; right *= a[i];', m: ['2 passes', '–', 'O(1) extra'] },
    { tag: 'THEORY', n: 'Kadane', h: 'Maximum Subarray: the best end minus the lowest start',
      p: ['The largest sum of a contiguous range is the largest difference p[j] − p[i] with i < j. So keep the **lowest prefix so far** and compare: exactly the stock question, with prefixes as prices. O(n) time, O(1) memory.',
        '**Kadane’s algorithm** says the same in other words: the best sum *ending here* is either the element alone or the element plus the best sum ending just before: `cur = Math.max(x, cur + x)`. A negative past is dropped. Start `cur` and `best` with a[0], not with 0, otherwise an array of negative numbers yields 0. For the range itself remember the start whenever you begin anew. Variants: maximum product (keep minimum *and* maximum, since a negative factor swaps them) and the circular array (total minus minimum subarray).'],
      c: ['key', '`cur = max(x, cur + x)`: a negative past is worse than none.'], on: ['a', 'ans'], dim: ['map'], o: { mem: { l: 'cur FOR {−2, 1, −3, 4, −1, 2, 1, −5, 4}', c: ['−2', '1', '−2', '4', '3', '5', '6', '1', '5'], hl: [6] } }, note: 'cur = Math.max(x, cur + x);   best = Math.max(best, cur);', m: ['a[0]', '2 variables', '6'] },
    { tag: 'CONCEPT', n: 'Differences', h: 'The reverse: many range updates, one pass at the end',
      p: ['“Add v to all elements from l to r”, a hundred thousand times, and the final array is needed only once. Updating each range costs O(n) every time. A **difference array** records only the changes: `d[l] += v` and `d[r + 1] -= v`. At the end the running sum over d gives the array. O(1) per update, O(n) once.',
        'Think of passengers on a bus: at each stop you note who gets on and who gets off, and the running total tells how many are on board. “Car Pooling”, “Corporate Flight Bookings”, the maximum number of simultaneous meetings: all the same. Give d one slot more, so that r + 1 is always valid. If the coordinates are large, such as timestamps, use a `TreeMap` as a sparse difference array and walk through it in order.'],
      c: ['tip', 'Prefix sums: static values, many queries. Difference array: many updates, one read.'], on: ['p', 'a'], o: { mem: { l: 'd AFTER +10 ON [1, 3] AND +5 ON [2, 4]', c: ['0', '+10', '+5', '0', '−10', '−5'], hl: [1, 2, 4, 5] } }, note: 'd[l] += v; d[r + 1] -= v;      result: 0 10 15 15 5', m: ['O(1) update', 'O(n) once', 'n + 1'] },
    { tag: 'CASE', n: 'Two dimensions', h: 'Rectangles in a matrix: add, subtract, subtract, add',
      p: ['For a matrix define `p[r][c]` as the sum of the rectangle from the top left corner up to row r and column c, both exclusive. Building: `p[r+1][c+1] = m[r][c] + p[r][c+1] + p[r+1][c] - p[r][c]`; the corner was counted twice. A query subtracts the strip above and the strip on the left, and adds the corner that was subtracted twice.',
        'O(rows · cols) to build, O(1) per query. An extra row and column of zeros again removes every special case. Image processing uses exactly this under the name *integral image* or summed-area table, for example to blur with a fixed cost per pixel. If you are not sure about the signs, draw the four rectangles; it takes ten seconds and impresses more than a guess.'],
      c: ['key', 'Inclusion and exclusion: whole − above − left + corner.'], on: ['p', 'ans'], dim: ['map'], o: { mem: { l: 'QUERY', c: ['whole', '− above', '− left', '+ corner'], hl: [3] } }, note: 'p[r2+1][c2+1] - p[r1][c2+1] - p[r2+1][c1] + p[r1][c1]', m: ['O(r · c)', '4 reads', 'O(r · c)'] },
    { tag: 'TRADE-OFF', n: 'Updates', h: 'If the array changes, prefix sums are too stiff',
      p: ['Changing one element invalidates all later prefixes: O(n) per update. With few updates and many queries this is acceptable. If both are frequent, use a **Fenwick tree** (binary indexed tree): both operations in O(log n), about ten lines, an array of size n + 1. A segment tree can do the same and also handles minimum and maximum.',
        'Which operations allow prefixes? There must be an **inverse**, so that the front part can be removed: sum (minus), xor (xor again), product without zeros (division), counts per letter. Minimum and maximum have no inverse: from the prefix minimum you cannot get the minimum of a middle range. For static data a sparse table answers this in O(1). In an interview it is enough to name these structures and say when you need them.'],
      table: [['Structure', 'Update', 'Range query', 'Works for'], ['Plain array', 'O(1)', 'O(n)', 'anything'], ['Prefix sums', 'O(n)', 'O(1)', 'operations with an inverse'], ['Difference array', 'O(1) per range', 'O(n) once', 'sums'], ['Fenwick tree', 'O(log n)', 'O(log n)', 'sums, xor'], ['Segment tree', 'O(log n)', 'O(log n)', 'min, max, sum, …'], ['Sparse table', 'none', 'O(1)', 'min, max, gcd']],
      c: ['tip', 'No inverse, no prefix trick: min and max need another structure.'], on: ['p'], bad: ['map'], note: 'for (int i = idx + 1; i <= n; i += i & -i) tree[i] += delta;      // Fenwick update', m: ['static?', 'inverse?', 'choose'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['The leading question for each of them is: “Can I write the condition as a relation between two prefixes?” If so, the map does the rest. Decide what it stores: *how often* (count subarrays), *first index* (longest), or *last index* (shortest). ★ marks your revision list.',
        '560 is the central problem; if you can derive it, 974, 525 and 523 are variations. 238 and 53 are among the most frequently asked array questions of all, so practise them until you can write them in five minutes and explain each start value.'],
      table: [['Problem', 'Key idea'], ['303 / 304 Range Sum Query 1-D, 2-D', 'p with n + 1 slots; four corners'], ['724 Find Pivot Index', 'total − left − a[i]'], ['238 Product Except Self ★', 'prefix × suffix'], ['53 Maximum Subarray ★', 'Kadane, start with a[0]'], ['152 Maximum Product Subarray', 'keep min and max'], ['560 Subarray Sum Equals K', 'count of sum − k, `{0: 1}`'], ['974 / 523 Divisible by K', '`floorMod` as key'], ['525 Contiguous Array', '0 → −1, first index'], ['1109 / 1094 Bookings, Car Pooling', 'difference array'], ['918 Maximum Circular Subarray', 'total − minimum subarray'], ['307 Range Sum Query, Mutable', 'Fenwick tree']],
      c: ['tip', 'How often, first index or last index: decide what the map stores.'], on: ['map'], note: 'p[j] ⋆ p[i] → which earlier prefix do I need?', m: ['–', '–', '14 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Prefix sums on one page',
      p: ['Two ideas carry the whole lesson. First: a range is the difference of two prefixes. Second: a condition on a range is therefore a condition on two prefixes, and finding the earlier one is a map lookup.',
        'Check in every solution: the leading 0 (array) or the entry for the empty prefix (map), `long` for sums, `floorMod` for remainders, and the start value a[0] in Kadane.'],
      table: [['Task', 'Tool'], ['Many range sums', '`p[to] - p[from]`'], ['Count sum = k', 'map prefix → count, start `{0: 1}`'], ['Longest sum = k', 'map prefix → first index, start `{0: -1}`'], ['Divisible by k', 'key `floorMod(sum, k)`'], ['As many X as Y', '+1 / −1, then sum 0'], ['All but i', 'prefix and suffix'], ['Best range', 'Kadane'], ['Many range updates', 'difference array']],
      c: ['key', 'Range = difference of prefixes. Condition on a range = lookup of an earlier prefix.'], on: ['a', 'p', 'map', 'ans'], note: 'window for monotone conditions, prefix map for all others', m: ['O(n)', 'O(1)', 'O(n)'] },
  ],
  code: { title: 'JAVA', name: 'PrefixClassics.java', note: 'Range sums, subarrays with sum k, divisible by k, balance, product except self.', noviz: true, src: `import java.util.*;

public class PrefixClassics {
    static long[] prefix(int[] a) {
        long[] p = new long[a.length + 1];                       // p[0] = 0: the empty sum
        for (int i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
        return p;
    }
    static int countSum(int[] a, int k) {
        Map<Long, Integer> seen = new HashMap<>(Map.of(0L, 1));  // the empty prefix
        long sum = 0;
        int result = 0;
        for (int x : a) {
            sum += x;
            result += seen.getOrDefault(sum - k, 0);             // look up first …
            seen.merge(sum, 1, Integer::sum);                    // … then store
        }
        return result;
    }
    static int countDivisible(int[] a, int k) {
        int[] seen = new int[k];
        seen[0] = 1;
        long sum = 0;
        int result = 0;
        for (int x : a) {
            sum += x;
            result += seen[Math.floorMod(sum, k)]++;
        }
        return result;
    }
    static int longestBalanced(int[] bits) {
        Map<Integer, Integer> first = new HashMap<>(Map.of(0, -1));
        int balance = 0, best = 0;
        for (int i = 0; i < bits.length; i++) {
            balance += bits[i] == 0 ? -1 : 1;
            Integer f = first.putIfAbsent(balance, i);           // keep the earliest index
            if (f != null) best = Math.max(best, i - f);
        }
        return best;
    }
    static int[] productExceptSelf(int[] a) {
        int[] out = new int[a.length];
        int left = 1, right = 1;
        for (int i = 0; i < a.length; i++) { out[i] = left; left *= a[i]; }
        for (int i = a.length - 1; i >= 0; i--) { out[i] *= right; right *= a[i]; }
        return out;
    }
    public static void main(String[] args) {
        long[] p = prefix(new int[]{3, 1, 4, 1, 5});
        System.out.println(Arrays.toString(p) + "  sum[1,4) = " + (p[4] - p[1]) + "  sum[0,5) = " + (p[5] - p[0]));
        System.out.println(countSum(new int[]{1, 2, 3, -3, 3}, 3) + " " + countSum(new int[]{1, 1, 1}, 2) + " " + countSum(new int[]{0, 0}, 0));
        System.out.println(countDivisible(new int[]{4, 5, 0, -2, -3, 1}, 5) + " " + (-1 % 5) + " " + Math.floorMod(-1, 5));
        System.out.println(longestBalanced(new int[]{0, 1, 1, 0, 1, 1}));
        System.out.println(Arrays.toString(productExceptSelf(new int[]{1, 2, 3, 4})) + " " + Arrays.toString(productExceptSelf(new int[]{2, 0, 3})));
    }
}
`, out: `[0, 3, 4, 8, 9, 14]  sum[1,4) = 6  sum[0,5) = 14
5 2 3
7 -1 4
4
[24, 12, 8, 6] [0, 6, 0]` },
  codes: [{ title: 'JAVA', name: 'Kadane.java', note: 'Maximum subarray with its range, and the version with the lowest prefix.', src: `public class Kadane {
    public static void main(String[] args) {
        int[] a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        int cur = a[0], best = a[0], start = 0, from = 0, to = 0;
        for (int i = 1; i < a.length; i++) {
            if (cur < 0) { cur = a[i]; start = i; }      // a negative past is dropped
            else cur += a[i];
            if (cur > best) { best = cur; from = start; to = i; }
        }
        System.out.println("best " + best + " from " + from + " to " + to);

        // the same as "largest prefix minus lowest earlier prefix"
        int sum = 0, lowest = 0, viaPrefix = Integer.MIN_VALUE;
        for (int x : a) {
            sum += x;
            viaPrefix = Math.max(viaPrefix, sum - lowest);
            lowest = Math.min(lowest, sum);
        }
        System.out.println("via prefixes " + viaPrefix);

        int wrong = 0, c = 0;
        for (int x : new int[]{-3, -1, -2}) { c = Math.max(0, c + x); wrong = Math.max(wrong, c); }
        System.out.println("starting with 0 on negatives: " + wrong + " (right: -1)");
    }
}
`, out: `best 6 from 3 to 6
via prefixes 6
starting with 0 on negatives: 0 (right: -1)` },
  { title: 'JAVA', name: 'RangesAndUpdates.java', noviz: true, note: 'Difference array, 2-D prefix sums and a Fenwick tree.', src: `import java.util.Arrays;

public class RangesAndUpdates {
    static int[] applyAll(int n, int[][] updates) {              // {l, r, v}: add v on l..r
        int[] d = new int[n + 1];
        for (int[] u : updates) { d[u[0]] += u[2]; d[u[1] + 1] -= u[2]; }
        int[] out = new int[n];
        for (int i = 0, run = 0; i < n; i++) out[i] = run += d[i];
        return out;
    }
    static class Matrix {
        final long[][] p;
        Matrix(int[][] m) {
            p = new long[m.length + 1][m[0].length + 1];
            for (int r = 0; r < m.length; r++)
                for (int c = 0; c < m[0].length; c++)
                    p[r + 1][c + 1] = m[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c];
        }
        long sum(int r1, int c1, int r2, int c2) {               // inclusive corners
            return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1];
        }
    }
    static class Fenwick {
        final long[] tree;
        Fenwick(int n) { tree = new long[n + 1]; }
        void add(int i, long delta) { for (i++; i < tree.length; i += i & -i) tree[i] += delta; }
        long first(int count) { long s = 0; for (int i = count; i > 0; i -= i & -i) s += tree[i]; return s; }
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(applyAll(5, new int[][]{{1, 3, 10}, {2, 4, 5}})));
        Matrix m = new Matrix(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}});
        System.out.println(m.sum(1, 1, 2, 2) + " " + m.sum(0, 0, 2, 2) + " " + m.sum(0, 2, 0, 2));
        Fenwick f = new Fenwick(5);
        int[] a = {3, 1, 4, 1, 5};
        for (int i = 0; i < a.length; i++) f.add(i, a[i]);
        System.out.print(f.first(4) - f.first(1) + " ");
        f.add(2, 6);                                             // a[2]: 4 -> 10
        System.out.println(f.first(4) - f.first(1));
    }
}
`, out: `[0, 10, 15, 15, 5]
28 45 3
6 12` }],
  quiz: [['What is p[0] in a prefix array?', ['a[0]', '0', 'The total sum'], 1, 'The sum of the first zero elements. It removes the special case for ranges starting at 0.'], ['Why does the map start with `{0: 1}` when counting subarrays with sum k?', ['For subarrays that start at index 0', 'To avoid a NullPointerException', 'Because k may be 0'], 0, 'The empty prefix is a valid start point.'], ['Which update costs O(1) with a difference array?', ['Reading one element', 'The maximum of a range', 'Adding v to a whole range'], 2, 'Only the two borders are changed.']],
  cheat: ['`p[i + 1] = p[i] + a[i]`, `long[n + 1]`, range [from, to) = `p[to] - p[from]`.', 'Count sum = k: `res += seen.getOrDefault(sum - k, 0)`, then `merge`; start `{0: 1}`.', 'Longest: `putIfAbsent(sum, i)`, start `{0: -1}`.', 'Divisible by k: key `Math.floorMod(sum, k)`.', '“As many X as Y”: +1 and −1, look for equal prefixes.', 'Product except self: prefix into the result, suffix as a variable.', 'Kadane: `cur = max(x, cur + x)`, start with a[0].', 'Range updates: `d[l] += v; d[r + 1] -= v`. Updates and queries mixed: Fenwick tree.'],
}),
'binary-search': lesson({
  min: 27,
  learn: ['Write a binary search without off-by-one errors or endless loops', 'Find the first and the last position of a value with one template', 'Search in a rotated array and find a peak', 'Use binary search on the answer (Koko, shipping, splitting)', 'Use `Arrays.binarySearch` and read its negative results'],
  met: ['lo', 'hi', 'mid'],
  boxes: [['range', 'Range lo … hi', 'layers', 'the answer is inside'], ['mid', 'Middle', 'cut', 'lo + (hi − lo) / 2'], ['test', 'Yes/no question', 'filter', 'monotone!'], ['ans', 'Border', 'flag', 'first “yes”']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SORTED ARRAY', c: ['1', '3', '5', '7', '9', '11', '13'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Everybody knows it, few write it without an error',
      p: ['Binary search looks at the middle element and throws away the half that cannot contain the target. A million elements need at most 20 comparisons, a billion 30. The idea fits into one sentence, and yet the JDK’s own version contained an overflow bug for nine years, until 2006. In interviews most attempts fail at `<` or `<=`, `mid` or `mid + 1`.',
        'The cure is a different view. Do not think “find x”, think “find the **border**”. Ask each index a yes/no question whose answers read no, no, no, yes, yes, yes. Binary search finds the first yes. With this view one template solves the plain search, first and last position, the insertion point, rotated arrays and even questions without any array.'],
      c: ['key', 'Binary search finds the border between “no” and “yes” in a monotone sequence.'], on: ['range', 'mid'], o: { mem: { hl: [3] } }, note: 'a[i] >= 9 ?     no no no no YES yes yes      → first yes: index 4', m: ['0', '6', '3'] },
    { tag: 'CODE', n: 'Classic', h: 'Version 1: closed range [lo, hi], three outcomes',
      p: ['`lo = 0, hi = n - 1; while (lo <= hi)`. The target, if it exists, lies in the closed range [lo, hi]. A range with one element (lo == hi) must still be examined, hence `<=`. If a[mid] is too small, mid itself is excluded: `lo = mid + 1`. Too large: `hi = mid - 1`. Equal: found. If the loop ends, lo > hi, and the range is empty.',
        'The three parts belong together: closed range, `<=`, and ±1 on both sides. Each round removes at least mid, so the loop always ends. At the end lo is the **insertion point**: the index at which the target would have to be inserted. This is the version for “is it in there, and where?” when all values are different.'],
      c: ['tip', 'Say the meaning of lo and hi aloud before the first line: “the target is in [lo, hi]”.'], on: ['range', 'mid', 'test'], o: { mem: { hl: [4, 5, 6] } }, f: [['range', 'mid', 'data', ''], ['mid', 'test', 'data', 'a[3] = 7 < 9'], ['test', 'range', 'good', 'lo = 4']], note: 'while (lo <= hi) { int mid = lo + (hi - lo) / 2; if (a[mid] == x) return mid; if (a[mid] < x) lo = mid + 1; else hi = mid - 1; }', m: ['4', '6', '5'] },
    { tag: 'PROBLEM', n: 'Overflow', h: '`(lo + hi) / 2` was wrong in the JDK',
      p: ['If lo and hi are both above a billion, their sum exceeds `Integer.MAX_VALUE` and becomes negative. Then mid is negative and the access throws an `ArrayIndexOutOfBoundsException`. With arrays that takes more than a billion elements. With a binary search **on the answer**, where the range is 1 to 2·10⁹, it happens immediately.',
        'Two repairs: `lo + (hi - lo) / 2`, or `(lo + hi) >>> 1`. The unsigned shift reads the overflowed sum as an unsigned number, and that is what the JDK does today. Both assume lo ≥ 0. For ranges with negative numbers use the first form in `long`, since hi − lo can overflow there, and division rounds towards zero instead of down.'],
      c: ['warn', 'Never write `(lo + hi) / 2`. Interviewers wait for this line.'], bad: ['mid'], o: { mem: { l: 'lo = 1 500 000 000, hi = 2 000 000 000', c: ['(lo + hi) / 2 = −397 483 648 ✗', 'lo + (hi − lo) / 2 = 1 750 000 000 ✓', '(lo + hi) >>> 1 = 1 750 000 000 ✓'], hl: [1, 2] } }, note: 'int mid = (lo + hi) >>> 1;', m: ['1.5·10⁹', '2·10⁹', 'overflow'] },
    { tag: 'SOLUTION', n: 'Lower bound', h: 'Version 2: the first yes, on a half-open range',
      p: ['`lo = 0, hi = n; while (lo < hi)`: if the question for mid is answered with yes, mid may be the border, so keep it: `hi = mid`. If no, the border is on the right: `lo = mid + 1`. At the end lo == hi is the first yes, or n if there is none. No early return, no third branch, no ±1 on the hi side.',
        'Why does it end? Since mid is rounded down, mid < hi always holds, so `hi = mid` shrinks the range, and `lo = mid + 1` does so in any case. The invariant: everything left of lo is “no”, everything from hi on is “yes”. Learn this one version. With the question `a[mid] >= x` it is C++’s `lower_bound`, with `a[mid] > x` it is `upper_bound`.'],
      c: ['key', 'hi = mid, lo = mid + 1, while lo < hi: the first yes. One template for almost everything.'], on: ['range', 'test', 'ans'], o: { mem: { l: 'a[i] ≥ 5 ?', c: ['1 no', '3 no', '5 YES', '7 yes', '9 yes'], hl: [2] } }, note: 'while (lo < hi) { int mid = (lo + hi) >>> 1; if (yes(mid)) hi = mid; else lo = mid + 1; }  return lo;', m: ['2', '2', 'first yes'] },
    { tag: 'CASE', n: 'First and last', h: 'First and Last Position of a value',
      p: ['`{5, 7, 7, 8, 8, 10}`, target 8: the answer is [3, 4]. The classic version finds *some* 8. Walking left and right from there costs O(n) if all elements are equal, and that is the trap. Use the border twice: first = first index with `a[i] >= 8`; last = first index with `a[i] > 8`, minus 1. For integers the second call is simply `lowerBound(x + 1) - 1`, as long as x is not MAX_VALUE.',
        'If `first == n` or `a[first] != x`, the value does not occur: return [−1, −1]. The **number** of occurrences is upper − lower, without further checks. A frequent follow-up is “how many values lie in [a, b]?”: `upperBound(b) - lowerBound(a)`. That is how a database counts entries in an index range.'],
      c: ['tip', 'count(x) = upperBound(x) − lowerBound(x): O(log n), even if all elements are equal.'], on: ['test', 'ans'], o: { mem: { l: 'TARGET 8', c: ['5', '7', '7', '8', '8', '10'], hl: [3, 4] } }, note: 'int first = lowerBound(a, x), last = upperBound(a, x) - 1;', m: ['3', '5', '[3, 4]'], hub: [['sql', 'btree-indexes']] },
    { tag: 'CONCEPT', n: 'JDK', h: '`Arrays.binarySearch`: what the negative number says',
      p: ['`Arrays.binarySearch(a, x)` and `Collections.binarySearch(list, x)` return an index ≥ 0 if x is found. Otherwise the result is **−(insertion point) − 1**. The −1 is needed because insertion point 0 could not be told from “found at 0” otherwise. You get the point back with `-r - 1`, or shorter `~r`.',
        'Three restrictions: the data must be sorted **by the same order** as the search, otherwise the result is undefined, without an exception. With duplicates any of the matches may be returned, so it does not help for “first position”. And on a `LinkedList` each access walks through the list. In your own code `TreeSet.ceiling` or `TreeMap.floorEntry` is often the clearer choice if the data change.'],
      c: ['warn', 'Test for `r >= 0`, not `r != -1`: “not found” can also be −4.'], on: ['ans'], o: { mem: { l: 'binarySearch({1, 3, 5, 7}, 4) = −3', c: ['insertion point 2', '−2 − 1 = −3', '~(−3) = 2'], hl: [2] } }, note: 'int r = Arrays.binarySearch(a, x);   int pos = r >= 0 ? r : ~r;', m: ['–', '–', '−3 → 2'] },
    { tag: 'CASE', n: 'Rotated array', h: 'Search in Rotated Sorted Array: one half is always sorted',
      p: ['`{4, 5, 6, 7, 0, 1, 2}` is a sorted array that was rotated. Cut it at mid: **at least one half is sorted**, and you recognise it by comparing the ends, `a[lo] <= a[mid]`. For the sorted half you can tell by two comparisons whether the target lies in it. If so, continue there, otherwise in the other half.',
        'The `<=` matters, because with two elements lo and mid coincide. With **duplicates** (`{1, 0, 1, 1, 1}`) a[lo], a[mid] and a[hi] can all be equal and nothing can be decided; then only `lo++; hi--` helps, and the worst case is O(n). Say so on your own; it is the usual follow-up. The alternative in two steps: find the minimum, then search in the right half with the normal version.'],
      c: ['key', 'Find the sorted half, check whether the target is inside, throw one half away.'], on: ['mid', 'test'], o: { mem: { l: 'TARGET 0', c: ['4', '5', '6', '7', '0', '1', '2'], hl: [4] } }, note: 'if (a[lo] <= a[mid]) { if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1; } else …', m: ['4', '6', 'left is sorted'] },
    { tag: 'CASE', n: 'Minimum, peak', h: 'Minimum of a rotated array, and a peak without sorting',
      p: ['The **minimum** of a rotated array is a border: “is a[i] ≤ last element?” reads no, no, no, no, yes, yes, yes. So the template applies: `if (a[mid] > a[hi]) lo = mid + 1; else hi = mid;`. Compare with the right end, not with the left: in an array that was not rotated, comparing with a[lo] gives the wrong direction.',
        '**Find Peak Element** is surprising: the array is not sorted at all, but binary search works. Compare a[mid] with a[mid + 1]. If the right neighbour is larger, there must be a peak on the right: either the values keep rising to the end, or they fall somewhere. So the question “does it go down from here?” need not be monotone everywhere; it is enough that the half you keep is **certain** to contain an answer.'],
      c: ['tip', 'What is really needed: a test that tells which half certainly contains an answer.'], on: ['test', 'ans'], o: { mem: { l: 'PEAK', c: ['1', '2', '1', '3', '5', '6', '4'], hl: [5] } }, note: 'if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;', m: ['5', '5', 'peak 6'] },
    { tag: 'CONCEPT', n: 'On the answer', h: 'Binary search without an array: guess the answer',
      p: ['Koko eats bananas at speed k per hour; which is the **smallest** k with which she finishes all piles within h hours? There is no array to search. But the possible answers 1, 2, 3, … max form one: “does speed k suffice?” reads no, no, no, yes, yes, yes. A faster speed never makes it worse. So search for the first yes.',
        'You need three things: the **range** of possible answers, a function `feasible(k)`, usually a simple O(n) loop, and the argument that it is monotone. The cost is O(n · log(range)): for 10⁴ piles up to 10⁹ about 300 000 steps. Signal words: “the smallest … such that”, “minimise the maximum”, “the largest … that still”. For the *largest* yes search for the first no and subtract 1.'],
      c: ['key', '“Smallest value that is enough” plus an easy check → binary search on the answer.'], on: ['range', 'test', 'ans'], o: { mem: { l: 'PILES 3, 6, 7, 11 IN 8 HOURS: HOURS NEEDED', c: ['k=1: 27', 'k=2: 15', 'k=3: 10', 'k=4: 8 ✓', 'k=5: 8 ✓', 'k=6: 6 ✓'], hl: [3] } }, note: 'long hours = 0; for (int p : piles) hours += (p + k - 1) / k;   return hours <= h;', m: ['1', 'max', 'k = 4'] },
    { tag: 'CASE', n: 'Minimise the max', h: 'Shipping and splitting: the same check, a greedy loop',
      p: ['“Ship all packages in d days, in order, with the smallest possible ship.” Capacity c is feasible if a greedy loading (fill until the next one does not fit, then a new day) needs at most d days. The range begins at the **heaviest package**, as below that it never works, and ends at the total sum. “Split Array Largest Sum”, a hard problem, is word for word the same task.',
        'The lower limit is a popular mistake: with lo = 1 the check must cope with packages heavier than the ship, otherwise it loops forever or reports nonsense. The check itself uses a greedy argument: loading as much as possible each day never increases the number of days. Two techniques, one solution: that is why these tasks are popular in product companies.'],
      c: ['tip', 'Limits of the range: smallest value that can work at all, and one that certainly works.'], on: ['range', 'test'], o: { mem: { l: 'WEIGHTS 7, 2, 5, 10, 8 IN 2 DAYS', c: ['c = 17: 7+2+5 | 10 | 8 → 3 ✗', 'c = 18: 7+2+5 | 10+8 → 2 ✓'], hl: [1] } }, note: 'int days = 1, load = 0; for (int w : a) { if (load + w > c) { days++; load = 0; } load += w; }', m: ['10', '32', '18'] },
    { tag: 'CASE', n: 'Square root', h: 'Integers and doubles: when does the loop stop?',
      p: ['Integer square root: the largest r with r · r ≤ x. This is “the largest yes”. Search for the first r with r · r > x and subtract 1, or remember the last yes in a variable. Test with `r <= x / r` or in `long`, since 46341² already exceeds the `int` range.',
        'For real numbers there is no ±1: halve the interval until it is short enough, or simply run a **fixed number of rounds**. 100 rounds are always sufficient for `double`. A condition such as `while (hi - lo > 1e-9)` never ends for large values, because the distance between neighbouring doubles is larger than that. The same method finds a root of any monotone function; it is called bisection.'],
      c: ['warn', 'For `double` use a fixed number of rounds, not a tiny epsilon.'], on: ['range', 'ans'], o: { mem: { l: 'x = 30, r · r ≤ 30 ?', c: ['1 yes', '2 yes', '3 yes', '4 yes', '5 YES', '6 no', '7 no'], hl: [4] } }, note: 'for (int i = 0; i < 100; i++) { double mid = (lo + hi) / 2; if (mid * mid <= x) lo = mid; else hi = mid; }', m: ['5', '6', '√30 → 5'] },
    { tag: 'CASE', n: 'Two arrays', h: 'Median of Two Sorted Arrays: search the cut',
      p: ['The most feared question of the group: the median of two sorted arrays in O(log(m + n)). Merging would be O(m + n), and it is the answer to give first. The idea of the fast solution: cut both arrays so that the left parts together contain half of all elements. If the cut in the shorter array is i, the other follows: `j = (m + n + 1) / 2 - i`. So only i is searched.',
        'The cut is right if the largest element on the left is not greater than the smallest on the right: `aLeft <= bRight && bLeft <= aRight`. If aLeft > bRight, i is too large. That is monotone, and therefore binary search works: O(log(min(m, n))). At the borders use MIN_VALUE and MAX_VALUE as sentinels. Always search the **shorter** array, otherwise j can become negative.'],
      c: ['tip', 'Explain it as “search for the right cut”, not as juggling with k-th elements.'], on: ['mid', 'test'], o: { mem: { l: 'A = 1 3 8 9   ·   B = 2 7 10 11 12', c: ['1 3 8 | 9', '2 7 | 10 11 12', 'max left = 8', 'min right = 9', 'odd: median 8'], hl: [2, 4] } }, note: 'if (aLeft <= bRight && bLeft <= aRight) done;  else if (aLeft > bRight) hi = i - 1;  else lo = i + 1;', m: ['i = 3', 'j = 2', '8'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['Before writing, state the yes/no question and check it with three values. Then decide for one of the two templates and do not mix them. Always test with one element, with two elements (that is where endless loops appear), target smaller than all, larger than all. ★ marks your revision list.',
        'If the loop never ends, you nearly always have `lo = mid` together with a mid that is rounded down. With two elements mid equals lo and nothing changes. Either rephrase the question to “first yes”, or round up: `mid = lo + (hi - lo + 1) / 2`.'],
      table: [['Problem', 'The yes/no question'], ['704 Binary Search, 35 Search Insert', '`a[i] >= x`'], ['34 First and Last Position ★', '`a[i] >= x`, `a[i] > x`'], ['278 First Bad Version', '`isBad(v)`'], ['33 / 81 Rotated Array I ★, II', 'which half is sorted?'], ['153 Minimum in Rotated Array', '`a[i] <= a[hi]`'], ['162 Find Peak Element ★', '`a[i] > a[i + 1]`'], ['74 Search a 2-D Matrix', 'index → row i / cols, column i % cols'], ['875 Koko Eating Bananas ★', 'hours(k) ≤ h'], ['1011 Ship Packages, 410 Split Array', 'days(c) ≤ d'], ['69 Sqrt(x)', 'r · r > x'], ['981 Time Based Key-Value Store', 'last time ≤ t'], ['4 Median of Two Sorted Arrays ★', 'aLeft > bRight']],
      c: ['warn', '`lo = mid` with mid rounded down = endless loop with two elements.'], on: ['test'], note: 'lo = 3, hi = 4 → mid = 3 → lo = mid = 3 → …', m: ['–', '–', '15 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Binary search on one page',
      p: ['Two templates, never mixed. If you want to know whether something is there: closed range, `<=`, three branches. For everything else: half-open range, `<`, first yes.',
        'And remember that an array is only one possible search space. Speeds, capacities, times and cuts are search spaces too, as long as a yes at k implies a yes at k + 1.'],
      table: [['', 'Exact match', 'First yes'], ['Range', '[lo, hi], hi = n − 1', '[lo, hi), hi = n'], ['Loop', '`lo <= hi`', '`lo < hi`'], ['Too small / no', '`lo = mid + 1`', '`lo = mid + 1`'], ['Too large / yes', '`hi = mid - 1`', '`hi = mid`'], ['Result', 'mid or −1', 'lo (n = none)'], ['Middle', '`(lo + hi) >>> 1`', '`(lo + hi) >>> 1`']],
      c: ['key', 'State the question, prove it is monotone, take the first yes.'], on: ['range', 'mid', 'test', 'ans'], note: 'no no no no | YES yes yes', m: ['lo', 'hi', 'O(log n)'] },
  ],
  code: { title: 'JAVA', name: 'Bounds.java', note: 'Exact search, lower and upper bound, first and last position, Arrays.binarySearch.', src: `import java.util.Arrays;

public class Bounds {
    static int exact(int[] a, int x) {
        int lo = 0, hi = a.length - 1;                 // closed range
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) return mid;
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
    static int lowerBound(int[] a, int x) {            // first index with a[i] >= x
        int lo = 0, hi = a.length;                     // half-open range
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] >= x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    static int upperBound(int[] a, int x) {            // first index with a[i] > x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    static int[] firstAndLast(int[] a, int x) {
        int first = lowerBound(a, x);
        if (first == a.length || a[first] != x) return new int[]{-1, -1};
        return new int[]{first, upperBound(a, x) - 1};
    }
    public static void main(String[] args) {
        int[] odd = {1, 3, 5, 7, 9, 11, 13};
        System.out.println(exact(odd, 9) + " " + exact(odd, 4));
        int[] a = {5, 7, 7, 8, 8, 10};
        System.out.println(Arrays.toString(firstAndLast(a, 8)) + " " + Arrays.toString(firstAndLast(a, 6)));
        System.out.println("values in [6, 8]: " + (upperBound(a, 8) - lowerBound(a, 6)));
        int r = Arrays.binarySearch(odd, 4);
        System.out.println("binarySearch(4) = " + r + ", insertion point " + ~r);
        int lo = 1_500_000_000, hi = 2_000_000_000;
        System.out.println((lo + hi) / 2 + "  " + (lo + (hi - lo) / 2) + "  " + ((lo + hi) >>> 1));
    }
}
`, out: `4 -1
[3, 4] [-1, -1]
values in [6, 8]: 4
binarySearch(4) = -3, insertion point 2
-397483648  1750000000  1750000000` },
  codes: [{ title: 'JAVA', name: 'Rotated.java', note: 'Search in a rotated array, minimum, and a peak in unsorted data.', src: `public class Rotated {
    static int search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) return mid;
            if (a[lo] <= a[mid]) {                                   // left half is sorted
                if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
            } else {                                                 // right half is sorted
                if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
    static int minimum(int[] a) {
        int lo = 0, hi = a.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > a[hi]) lo = mid + 1; else hi = mid;
        }
        return a[lo];
    }
    static int peak(int[] a) {
        int lo = 0, hi = a.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    public static void main(String[] args) {
        int[] a = {4, 5, 6, 7, 0, 1, 2};
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x <= 8; x++) sb.append(search(a, x)).append(' ');
        System.out.println(sb.toString().trim());
        System.out.println(minimum(a) + " " + minimum(new int[]{1, 2, 3}) + " " + minimum(new int[]{2, 1}));
        int p = peak(new int[]{1, 2, 1, 3, 5, 6, 4});
        System.out.println("peak at index " + p);
    }
}
`, out: `4 5 6 -1 0 1 2 3 -1
0 1 1
peak at index 5` },
  { title: 'JAVA', name: 'OnTheAnswer.java', noviz: true, note: 'One firstTrue for Koko, shipping and the square root; plus the median of two sorted arrays.', src: `import java.util.function.LongPredicate;

public class OnTheAnswer {
    /** Smallest v in [lo, hi] with yes(v); hi must be a yes. */
    static long firstTrue(long lo, long hi, LongPredicate yes) {
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (yes.test(mid)) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    static long koko(int[] piles, int h) {
        int max = 0;
        for (int p : piles) max = Math.max(max, p);
        return firstTrue(1, max, k -> {
            long hours = 0;
            for (int p : piles) hours += (p + k - 1) / k;        // round up
            return hours <= h;
        });
    }
    static long capacity(int[] weights, int days) {
        long heaviest = 0, total = 0;
        for (int w : weights) { heaviest = Math.max(heaviest, w); total += w; }
        return firstTrue(heaviest, total, c -> {
            int d = 1;
            long load = 0;
            for (int w : weights) {
                if (load + w > c) { d++; load = 0; }
                load += w;
            }
            return d <= days;
        });
    }
    static long sqrt(long x) { return firstTrue(1, 3_037_000_500L, r -> r > x / r) - 1; }

    static double median(int[] a, int[] b) {
        if (a.length > b.length) return median(b, a);            // cut the shorter array
        int m = a.length, n = b.length, lo = 0, hi = m;
        while (true) {
            int i = (lo + hi) >>> 1, j = (m + n + 1) / 2 - i;
            int aLeft = i == 0 ? Integer.MIN_VALUE : a[i - 1], aRight = i == m ? Integer.MAX_VALUE : a[i];
            int bLeft = j == 0 ? Integer.MIN_VALUE : b[j - 1], bRight = j == n ? Integer.MAX_VALUE : b[j];
            if (aLeft > bRight) hi = i - 1;
            else if (bLeft > aRight) lo = i + 1;
            else {
                int left = Math.max(aLeft, bLeft);
                return (m + n) % 2 == 1 ? left : ((long) left + Math.min(aRight, bRight)) / 2.0;
            }
        }
    }
    public static void main(String[] args) {
        System.out.println("koko " + koko(new int[]{3, 6, 7, 11}, 8) + " " + koko(new int[]{30, 11, 23, 4, 20}, 5));
        System.out.println("ship " + capacity(new int[]{7, 2, 5, 10, 8}, 2) + " " + capacity(new int[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5));
        System.out.println("sqrt " + sqrt(30) + " " + sqrt(36) + " " + sqrt(1) + " " + sqrt(Long.MAX_VALUE));
        System.out.println("median " + median(new int[]{1, 3, 8, 9}, new int[]{2, 7, 10, 11, 12}) + " "
                + median(new int[]{1, 2}, new int[]{3, 4}) + " " + median(new int[]{}, new int[]{5}));
    }
}
`, out: `koko 4 30
ship 18 15
sqrt 5 6 1 3037000499
median 8.0 2.5 5.0` }],
  quiz: [['The template keeps `hi = mid`. Which loop condition belongs to it?', ['`lo <= hi`', '`lo < hi`', '`lo != mid`'], 1, 'With <= the loop never ends once lo == hi.'], ['`Arrays.binarySearch` returns −3. What does that mean?', ['Found at index 3', 'Not found, insertion point 2', 'The array is not sorted'], 1, '−(2) − 1 = −3.'], ['What must hold for binary search on the answer?', ['If k works, every larger k works as well', 'The input array is sorted', 'The answer is a power of two'], 0, 'The yes/no question must be monotone.']],
  cheat: ['Exact: `[lo, hi]`, `while (lo <= hi)`, `lo = mid + 1`, `hi = mid - 1`.', 'First yes: `[lo, hi)`, `while (lo < hi)`, `hi = mid`, `lo = mid + 1`, result lo.', '`mid = (lo + hi) >>> 1` or `lo + (hi - lo) / 2`.', 'First position: `a[i] >= x`; last: first `a[i] > x` minus 1; count = difference.', '`Arrays.binarySearch`: negative r → insertion point `~r`; any of the duplicates.', 'Rotated: one half is sorted (`a[lo] <= a[mid]`). Minimum: compare with a[hi].', 'On the answer: range, `feasible(k)` in O(n), monotone → O(n log range).', '`lo = mid` with mid rounded down loops forever.'],
}),
'sorting-algorithms': lesson({
  min: 28,
  learn: ['Compare the seven classic sorts by time, memory and stability', 'Explain merge sort and quicksort with their recursion trees', 'Build a heap in O(n) and sort with it', 'Find the k-th largest element without sorting everything', 'Say which algorithms `Arrays.sort` and `List.sort` really use'],
  met: ['Average', 'Worst', 'Memory'],
  boxes: [['simple', 'Simple sorts', 'grid', 'bubble, selection, insertion'], ['merge', 'Merge sort', 'layers', 'stable, O(n) memory'], ['quick', 'Quicksort', 'bolt', 'in place, pivot'], ['heap', 'Heap sort', 'graph', 'in place, guaranteed'], ['count', 'Counting, radix', 'chart', 'no comparisons'], ['jdk', 'JDK sorts', 'gear', 'dual-pivot, TimSort']],
  extra: { mem: { k: 'chips', x: 500, y: 360, w: 860, l: 'ARRAY', c: ['5', '2', '8', '1', '9', '3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You never write a sort at work. Why is it asked?',
      p: ['In production you call `Arrays.sort` or `list.sort`. Interviewers ask about sorting algorithms because they show in small form everything that matters in algorithms: invariants, divide and conquer, worst case against average, memory against time, and choosing by circumstances. The code itself was the topic of the lesson “Sorting from Scratch”; here it is about **comparing and justifying**.',
        'Three properties describe each method. **Time** in the best, average and worst case. **Extra memory**: in place or O(n). **Stability**: do equal elements keep their original order? Stability is invisible with numbers and essential with objects: orders sorted by date, then stably by customer, are still sorted by date within each customer.'],
      c: ['key', 'Describe a sort by three things: time per case, memory, stability.'], on: ['simple', 'merge', 'quick', 'heap', 'count', 'jdk'], note: 'which algorithm? → size, value range, almost sorted?, stable?, memory?', m: ['?', '?', '?'] },
    { tag: 'CONCEPT', n: 'O(n²) sorts', h: 'Bubble, selection, insertion: only one is still useful',
      p: ['**Bubble sort** swaps neighbours until a pass makes no swap: O(n) on sorted input, otherwise O(n²). **Selection sort** searches the minimum of the rest and swaps it to the front: always n²/2 comparisons, but at most n − 1 swaps, which is useful if writing is expensive. It is not stable, as the long-distance swap can jump over equal elements.',
        '**Insertion sort** inserts each element into the sorted left part by shifting. Its cost is n plus the number of **inversions** (pairs in the wrong order). On nearly sorted data that is almost linear, it is stable, in place, and has a tiny constant factor. That is why every serious library uses it for short pieces. If the question is “which of the three would you use?”, the answer is insertion sort, with this reason.'],
      c: ['tip', 'Insertion sort: cost = n + inversions. Best for short or nearly sorted data.'], on: ['simple'], dim: ['merge', 'quick', 'heap', 'count', 'jdk'], o: { mem: { l: 'INSERTION SORT', c: ['2 5 | 8 1 9 3', '2 5 8 | 1 9 3', '1 2 5 8 | 9 3', '1 2 5 8 9 | 3', '1 2 3 5 8 9'], hl: [4] } }, note: 'int x = a[i], j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x;', m: ['O(n²)', 'O(n²)', 'O(1)'] },
    { tag: 'THEORY', n: 'Merge sort', h: 'Merge sort: log n levels, n steps on each',
      p: ['Split in halves, sort both recursively, merge. The recursion tree has log₂ n levels, and on each level all n elements are merged once: **O(n log n) in every case**, whatever the input looks like. It is stable, provided the merge takes the *left* element on equality (`<=`). The price is an auxiliary array of size n.',
        'It reads both halves strictly from front to back. That makes it the method for **linked lists** (no extra array needed, only pointers) and for data that do not fit into memory: sort chunks, write them to files, merge the files with a heap. Databases do the same for large ORDER BY. Allocate the auxiliary array once and pass it down; a new array on every call is the most common weakness in interview code.'],
      c: ['key', 'Merge sort: guaranteed n log n, stable, O(n) memory.'], on: ['merge'], dim: ['simple', 'quick', 'heap', 'count', 'jdk'], o: { mem: { l: 'LEVELS', c: ['5 2 8 | 1 9 3', '5 | 2 8 | 1 | 9 3', '2 5 8 | 1 3 9', '1 2 3 5 8 9'], hl: [3] } }, note: 'a[k++] = (j >= hi || (i < mid && tmp[i] <= tmp[j])) ? tmp[i++] : tmp[j++];', m: ['n log n', 'n log n', 'O(n)'] },
    { tag: 'THEORY', n: 'Quicksort', h: 'Quicksort: fast on average, quadratic with a bad pivot',
      p: ['Choose a pivot, move smaller elements to the left and larger ones to the right (**partition**, O(n)), and sort both parts recursively. Nothing has to be merged. With balanced parts there are log n levels: O(n log n). If the pivot is always the smallest or largest element, one part is empty, there are n levels, and the cost is O(n²).',
        'That happens on **already sorted input** if you always take the first or last element as the pivot, which is precisely the most common input in practice. Remedies: a random pivot or the median of three. Many equal elements are the second trap: use a three-way partition (smaller, equal, larger). It needs no auxiliary array, only O(log n) stack, if you recurse into the smaller part first. It is not stable, but it is usually faster than merge sort for primitives, because it works in place in the cache.'],
      c: ['warn', 'Pivot = last element on sorted input: O(n²) and a stack of depth n.'], on: ['quick'], dim: ['simple', 'merge', 'heap', 'count', 'jdk'], o: { mem: { l: 'PIVOT 3', c: ['2', '1', '[3]', '5', '9', '8'], hl: [2] } }, note: 'int p = lo + rnd.nextInt(hi - lo + 1);   swap(a, p, hi);      // random pivot', m: ['n log n', 'O(n²)', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'Heap sort', h: 'Heap sort: a priority queue inside the array',
      p: ['A max-heap is a complete binary tree in an array: the children of i are at 2i + 1 and 2i + 2, and each parent is at least as large as its children. So the maximum stands at index 0. Swap it with the last element, shrink the heap by one, let the new root **sift down** (O(log n)), and repeat. After n rounds the array is sorted ascending.',
        'Building the heap costs only **O(n)**, not O(n log n): start at the last parent and sift down backwards. Half of the nodes are leaves and do nothing, a quarter move by one level at most, and so on; the sum is below 2n. Heap sort is in place and guarantees O(n log n), yet it jumps around in memory and is slower in practice than quicksort. Its role is that of a safety net: introsort switches to it when the recursion gets too deep.'],
      c: ['key', 'Building a heap bottom-up is O(n). Inserting one by one is O(n log n).'], on: ['heap'], dim: ['simple', 'merge', 'quick', 'count', 'jdk'], o: { mem: { l: 'MAX-HEAP OF 5 2 8 1 9 3', c: ['9', '5', '8', '1', '2', '3'], hl: [0] } }, note: 'for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);', m: ['n log n', 'n log n', 'O(1)'] },
    { tag: 'THEORY', n: 'Lower bound', h: 'Why no comparison sort beats n log n',
      p: ['A comparison has two results. With k comparisons at most 2ᵏ different situations can be told apart. The input can be in n! different orders, and each needs a different rearrangement. So 2ᵏ ≥ n!, that is k ≥ log₂(n!) ≈ n log₂ n − 1.44 n. For 1000 elements that is at least 8530 comparisons; merge sort needs just under 9000.',
        'So merge sort and heap sort are optimal up to a constant factor. The bound holds only for methods that learn about the elements **by comparing**. If you may look at the values themselves, for example use them as an index, it does not apply. This is the transition to counting sort, and a favourite question: “Can one sort faster than n log n?” Yes, but only with additional knowledge about the values.'],
      c: ['key', 'n! orders, 2 outcomes per comparison → at least log₂(n!) ≈ n log n comparisons.'], on: ['merge', 'heap'], dim: ['simple', 'count'], o: { mem: { l: 'n = 3', c: ['3! = 6 orders', '2 comparisons → 4 cases ✗', '3 comparisons → 8 cases ✓'], hl: [2] } }, note: 'log₂(1000!) ≈ 8530', m: ['–', 'n log n', '–'] },
    { tag: 'CONCEPT', n: 'Counting sort', h: 'Counting and radix sort: use the value as an index',
      p: ['Exam marks from 0 to 100 for a million pupils: count how often each mark occurs, then write them out in order. **Counting sort** takes O(n + k) for a value range of size k. For objects compute prefix sums over the counts: they give the start position of each key, and placing the objects from front to back keeps it stable.',
        '**Radix sort** applies a stable counting sort digit by digit, from the least significant digit on. For 32-bit integers four rounds with bytes are enough: O(4 · (n + 256)). With **bucket sort** you distribute evenly spread values into n buckets and sort each. All three need knowledge about the values; with k = 2³² possible values, simple counting sort would be absurd. Negative numbers need an offset: index `x - min`.'],
      c: ['tip', 'Small known range of integers → counting sort in O(n + k).'], on: ['count'], dim: ['simple', 'merge', 'quick', 'heap', 'jdk'], o: { mem: { l: 'COUNTS FOR 2 0 2 1 0 2', c: ['0: 2', '1: 1', '2: 3', '→ 0 0 1 2 2 2'], hl: [3] } }, note: 'for (int x : a) count[x - min]++;', m: ['n + k', 'n + k', 'O(n + k)'] },
    { tag: 'THEORY', n: 'Stability', h: 'Stable or not: visible as soon as you sort objects',
      p: ['Sort `(Ana, 2), (Bob, 1), (Cem, 2), (Dia, 1)` by the number. Stable: Bob, Dia, Ana, Cem. Unstable: Dia may come before Bob. Insertion, bubble and merge sort are stable, as is counting sort if it is done properly. Selection, quick and heap sort are not, since they swap over long distances.',
        'Java guarantees stability for objects: `List.sort`, `Collections.sort`, `Arrays.sort(Object[])` and `stream.sorted()` on ordered streams. For primitives there is no guarantee and none is needed: two equal `int`s cannot be told apart. Stability allows sorting **in several steps** (first by the secondary, then by the primary key), but a comparator with `thenComparing` is clearer and does it in one pass.'],
      c: ['key', 'Java: objects stable, primitives without a promise, because nobody could notice.'], on: ['merge', 'simple', 'jdk'], bad: ['quick', 'heap'], o: { mem: { l: 'BY NUMBER, STABLE', c: ['Bob 1', 'Dia 1', 'Ana 2', 'Cem 2'], hl: [0, 1] } }, note: 'list.sort(comparing(Emp::dept).thenComparing(Emp::name));', m: ['–', '–', 'stable ✓'] },
    { tag: 'CASE', n: 'The JDK', h: 'What `Arrays.sort` really does',
      p: ['For **primitives** the JDK uses a *dual-pivot quicksort*: two pivots, three parts. It uses insertion sort for short pieces, merges runs if the data already contain sorted stretches, uses counting sort for large `byte`, `short` and `char` arrays, and since Java 14 switches to heap sort if the recursion gets too deep. So the old statement “Arrays.sort on int[] can be O(n²)” no longer holds on current versions.',
        'For **objects** it is *TimSort*: a merge sort that looks for sorted runs in the data, extends short ones with (binary) insertion sort and merges them cleverly. Sorted input costs n − 1 comparisons. It is stable and needs up to n/2 extra references. Why two methods? For objects, stability matters and comparisons are expensive (method calls), and TimSort makes few. For primitives, comparisons are cheap and the cache decides.'],
      c: ['tip', 'int[] → dual-pivot quicksort. Object[] and List → TimSort, stable.'], on: ['jdk'], dim: ['count'], o: { mem: { l: 'TIMSORT FINDS RUNS', c: ['1 4 7 9', '8 5 2 → 2 5 8', '3 6', 'merge'], hl: [0] } }, note: 'Arrays.sort(int[])   ·   Arrays.sort(Object[])   ·   Arrays.parallelSort(…)', m: ['n log n', 'n log n', '≤ n / 2'] },
    { tag: 'PROBLEM', n: 'Broken comparator', h: '“Comparison method violates its general contract!”',
      p: ['This `IllegalArgumentException` comes from TimSort when the comparator contradicts itself. Typical causes: `(a, b) -> a - b`, which overflows for large values of opposite sign, a comparator that never returns 0 (`a > b ? 1 : -1`), `double` differences cast to `int`, or random comparisons for shuffling. TimSort does not always notice. The result may simply be in the wrong order.',
        'Use `Integer.compare(a, b)`, `Comparator.comparingInt(…)`, `Double.compare`. Consider `null` with `nullsLast`. And remember: a comparator is called about n log n times, so nothing expensive belongs in it, no database access and no parsing. If the key is expensive, compute it once per element first and sort by it.'],
      c: ['warn', '`(a, b) -> a - b` is wrong for large values. Write `Integer.compare(a, b)`.'], bad: ['jdk'], o: { mem: { l: 'a − b OVERFLOWS', c: ['a = 2 000 000 000', 'b = −2 000 000 000', 'a − b = −294 967 296', '→ “a is smaller” ✗'], hl: [2, 3] } }, note: 'list.sort(Comparator.comparingInt(Emp::salary).reversed());', m: ['–', 'exception', 'or wrong'] },
    { tag: 'CASE', n: 'Quickselect', h: 'Kth Largest Element: only look at one side',
      p: ['Sorting for the k-th largest element costs O(n log n) and does too much. **Quickselect** partitions like quicksort, but then continues only in the part that contains the wanted index. n + n/2 + n/4 + … gives **O(n) on average**, in place. The worst case is O(n²), so the random pivot is mandatory. The k-th largest is at index n − k in ascending order.',
        'The alternative is a **min-heap of size k**: insert each element, and if there are more than k, remove the smallest. At the end the root is the answer: O(n log k) time, O(k) memory. It does not change the input and works on a *stream* whose end you do not know. Name both and choose with a reason. If the values lie in a small range, counting is the simplest of all.'],
      c: ['key', 'Quickselect: O(n) on average, in place. Heap of size k: O(n log k), works for streams.'], on: ['quick', 'heap'], dim: ['simple', 'merge', 'count'], o: { mem: { l: '2nd LARGEST OF 3 2 1 5 6 4 → INDEX 4', c: ['pivot 4 → index 3', '3 < 4: go right', '5 6', 'pivot 6 → index 5', '→ 5'], hl: [4] } }, note: 'while (true) { int p = partition(a, lo, hi); if (p == k) return a[p]; if (p < k) lo = p + 1; else hi = p - 1; }', m: ['O(n)', 'O(n²)', 'O(1)'] },
    { tag: 'CONCEPT', n: 'As a tool', h: 'Sorting as the first step of a solution',
      p: ['More often than implementing a sort you will **use** one: sorting brings related things together. *Merge Intervals*: sort by start, then each interval overlaps at most with the last one of the result. *Largest Number*: sort strings by `(b + a).compareTo(a + b)`. *Meeting Rooms II*: sort starts and ends separately. *Anagrams*: sort the letters. *3Sum*: sort, then two pointers.',
        'The order you choose is the solution, so think about it: for merging intervals sort by **start**, for the largest number of non-overlapping intervals by **end**. Say the total cost: O(n log n) for sorting, O(n) for the pass, together O(n log n). And mention that `Arrays.sort` changes the array; make a copy if the caller still needs the original.'],
      c: ['tip', 'Which order makes the rest a single pass? Start, end, length, or a combined key?'], on: ['jdk'], o: { mem: { l: 'MERGE INTERVALS, SORTED BY START', c: ['[1, 3]', '[2, 6] → [1, 6]', '[8, 10]', '[15, 18]'], hl: [1] } }, note: 'if (last[1] >= next[0]) last[1] = Math.max(last[1], next[1]); else out.add(next);', m: ['n log n', 'n log n', 'O(n)'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The table to know, and the problems',
      p: ['Learn the table so well that you can fill it in on a blank sheet. The questions are usually “which one is stable?”, “which one needs extra memory?”, “worst case of quicksort and when?”, “what does Java use?”.',
        'Problems: 912 Sort an Array (merge or heap sort by hand), 215 Kth Largest Element ★, 56 Merge Intervals ★, 57 Insert Interval, 179 Largest Number, 75 Sort Colors, 88 Merge Sorted Array, 148 Sort List, 252 and 253 Meeting Rooms, 274 H-Index (counting), 1122 Relative Sort Array.'],
      table: [['Algorithm', 'Best', 'Average', 'Worst', 'Memory', 'Stable'], ['Bubble', 'n', 'n²', 'n²', '1', 'yes'], ['Selection', 'n²', 'n²', 'n²', '1', 'no'], ['Insertion', 'n', 'n²', 'n²', '1', 'yes'], ['Merge', 'n log n', 'n log n', 'n log n', 'n', 'yes'], ['Quick', 'n log n', 'n log n', 'n²', 'log n', 'no'], ['Heap', 'n log n', 'n log n', 'n log n', '1', 'no'], ['Counting', 'n + k', 'n + k', 'n + k', 'n + k', 'yes'], ['TimSort', 'n', 'n log n', 'n log n', 'n', 'yes']],
      c: ['tip', 'Fill in this table from memory the evening before the interview.'], on: ['simple', 'merge', 'quick', 'heap', 'count', 'jdk'], note: '“S-Q-H are unstable”: selection, quick, heap', m: ['8 sorts', '6 columns', '12 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Choosing a sort in one minute',
      p: ['In a program: `list.sort(comparator)` or `Arrays.sort`, nothing else, unless a measurement gives a reason. In an interview: ask for size, value range, memory and stability, then the choice follows by itself.',
        'If you have to implement one and may choose, take merge sort: guaranteed O(n log n), stable, short, and without the pivot traps. Say that Java does something similar for objects.'],
      table: [['Situation', 'Choice'], ['Short or nearly sorted', 'insertion sort'], ['Guarantee and stability', 'merge sort, TimSort'], ['Primitives in memory', 'quicksort (dual pivot)'], ['Guarantee without extra memory', 'heap sort'], ['Small integer range', 'counting sort'], ['Only the k largest', 'heap of size k, quickselect'], ['Linked list, files', 'merge sort'], ['Several criteria', '`comparing().thenComparing()`']],
      c: ['key', 'Choose by data: size, range, order, stability, memory.'], on: ['jdk', 'merge'], note: 'list.sort(comparing(…)) unless you can say why not', m: ['n log n', 'n log n', 'depends'] },
  ],
  code: { title: 'JAVA', name: 'SortComparisons.java', noviz: true, note: 'Counts comparisons instead of milliseconds: merge sort, quicksort with bad and random pivot, insertion sort, TimSort.', src: `import java.util.*;

public class SortComparisons {
    static long count;
    static boolean less(int x, int y) { count++; return x < y; }

    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int x = a[i], j = i - 1;
            while (j >= 0 && less(x, a[j])) { a[j + 1] = a[j]; j--; }
            a[j + 1] = x;
        }
    }
    static void merge(int[] a, int[] tmp, int lo, int hi) {           // [lo, hi)
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1, i = lo, j = mid;
        merge(a, tmp, lo, mid);
        merge(a, tmp, mid, hi);
        System.arraycopy(a, lo, tmp, lo, hi - lo);
        for (int k = lo; k < hi; k++) {
            if (i < mid && (j >= hi || !less(tmp[j], tmp[i]))) a[k] = tmp[i++];   // equal: left first
            else a[k] = tmp[j++];
        }
    }
    static void quick(int[] a, int lo, int hi, Random rnd) {          // [lo, hi]
        while (lo < hi) {
            if (rnd != null) swap(a, lo + rnd.nextInt(hi - lo + 1), hi);
            int p = lo;
            for (int i = lo; i < hi; i++) if (less(a[i], a[hi])) swap(a, i, p++);
            swap(a, p, hi);
            if (p - lo < hi - p) { quick(a, lo, p - 1, rnd); lo = p + 1; }      // smaller part first:
            else { quick(a, p + 1, hi, rnd); hi = p - 1; }                      // stack stays O(log n)
        }
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    static void timSort(int[] a) {
        Integer[] boxed = Arrays.stream(a).boxed().toArray(Integer[]::new);
        Arrays.sort(boxed, (x, y) -> { count++; return Integer.compare(x, y); });
        for (int i = 0; i < a.length; i++) a[i] = boxed[i];
    }
    interface Sort { void run(int[] a); }

    static void row(String name, Sort s, int[]... inputs) {
        StringBuilder sb = new StringBuilder(String.format("%-20s", name));
        for (int[] in : inputs) {
            int[] a = in.clone(), want = in.clone();
            count = 0;
            s.run(a);
            Arrays.sort(want);
            sb.append(String.format("%10d%s", count, Arrays.equals(a, want) ? "" : " WRONG"));
        }
        System.out.println(sb);
    }
    public static void main(String[] args) {
        int n = 1000;
        int[] sorted = new int[n], nearly = new int[n];
        for (int i = 0; i < n; i++) sorted[i] = nearly[i] = i;
        swap(nearly, 10, 20);
        int[] random = new Random(42).ints(n, 0, 100_000).toArray();
        System.out.println("comparisons, n=1000    sorted    nearly    random");
        row("insertion", SortComparisons::insertion, sorted, nearly, random);
        row("merge", a -> merge(a, new int[a.length], 0, a.length), sorted, nearly, random);
        row("quick, last pivot", a -> quick(a, 0, a.length - 1, null), sorted, nearly, random);
        row("quick, random pivot", a -> quick(a, 0, a.length - 1, new Random(1)), sorted, nearly, random);
        row("TimSort (JDK)", SortComparisons::timSort, sorted, nearly, random);
    }
}
`, out: `comparisons, n=1000    sorted    nearly    random
insertion                  999      1018    245712
merge                     4932      4942      8712
quick, last pivot       499500    499400     11320
quick, random pivot      11569     11779     12379
TimSort (JDK)              999      1069      8677` },
  codes: [{ title: 'JAVA', name: 'HeapSort.java', note: 'Build the heap bottom-up, then move the maximum to the end. Good to follow in the visualizer.', src: `import java.util.Arrays;

public class HeapSort {
    static void siftDown(int[] a, int i, int n) {
        while (true) {
            int child = 2 * i + 1;
            if (child >= n) return;
            if (child + 1 < n && a[child + 1] > a[child]) child++;    // the larger child
            if (a[i] >= a[child]) return;
            int t = a[i];
            a[i] = a[child];
            a[child] = t;
            i = child;
        }
    }
    public static void main(String[] args) {
        int[] a = {5, 2, 8, 1, 9, 3};
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);
        System.out.println("heap   " + Arrays.toString(a));
        for (int end = n - 1; end > 0; end--) {
            int t = a[0];
            a[0] = a[end];
            a[end] = t;
            siftDown(a, 0, end);
            System.out.println("end " + end + "  " + Arrays.toString(a));
        }
    }
}
`, out: `heap   [9, 5, 8, 1, 2, 3]
end 5  [8, 5, 3, 1, 2, 9]
end 4  [5, 2, 3, 1, 8, 9]
end 3  [3, 2, 1, 5, 8, 9]
end 2  [2, 1, 3, 5, 8, 9]
end 1  [1, 2, 3, 5, 8, 9]` },
  { title: 'JAVA', name: 'SelectAndCount.java', noviz: true, note: 'Quickselect against a heap of size k, stable counting sort of objects, the overflow comparator, merging intervals.', src: `import java.util.*;

public class SelectAndCount {
    record Person(String name, int age) { public String toString() { return name + age; } }

    static int kthLargest(int[] in, int k) {
        int[] a = in.clone();
        Random rnd = new Random(3);
        int want = a.length - k, lo = 0, hi = a.length - 1;
        while (true) {
            swap(a, lo + rnd.nextInt(hi - lo + 1), hi);
            int lt = lo, i = lo, gt = hi, pivot = a[hi];           // three-way: equal keys are done at once
            while (i <= gt) {
                if (a[i] < pivot) swap(a, i++, lt++);
                else if (a[i] > pivot) swap(a, i, gt--);
                else i++;
            }
            if (want < lt) hi = lt - 1;
            else if (want > gt) lo = gt + 1;
            else return pivot;
        }
    }
    static int kthLargestHeap(int[] a, int k) {
        PriorityQueue<Integer> smallest = new PriorityQueue<>();
        for (int x : a) {
            smallest.add(x);
            if (smallest.size() > k) smallest.poll();
        }
        return smallest.peek();
    }
    static Person[] countingSort(Person[] in, int maxAge) {
        int[] pos = new int[maxAge + 2];
        for (Person p : in) pos[p.age() + 1]++;
        for (int i = 1; i < pos.length; i++) pos[i] += pos[i - 1];  // prefix sums = start positions
        Person[] out = new Person[in.length];
        for (Person p : in) out[pos[p.age()]++] = p;                // front to back: stable
        return out;
    }
    static List<int[]> merge(int[][] in) {
        int[][] a = in.clone();
        Arrays.sort(a, Comparator.comparingInt(x -> x[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] next : a) {
            int[] last = out.isEmpty() ? null : out.getLast();
            if (last != null && last[1] >= next[0]) last[1] = Math.max(last[1], next[1]);
            else out.add(next.clone());
        }
        return out;
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) {
        int[] a = {3, 2, 1, 5, 6, 4, 5};
        System.out.println(kthLargest(a, 2) + " " + kthLargestHeap(a, 2) + " " + kthLargest(a, 7));
        Person[] p = {new Person("Ana", 2), new Person("Bob", 1), new Person("Cem", 2), new Person("Dia", 1)};
        System.out.println(Arrays.toString(countingSort(p, 120)));
        Integer[] big = {2_000_000_000, -2_000_000_000, 0};
        Integer[] ok = big.clone();
        Arrays.sort(big, (x, y) -> x - y);
        Arrays.sort(ok, Integer::compare);
        System.out.println(Arrays.toString(big) + " " + Arrays.toString(ok));
        StringBuilder sb = new StringBuilder();
        for (int[] m : merge(new int[][]{{8, 10}, {1, 3}, {2, 6}, {15, 18}, {18, 20}})) sb.append(Arrays.toString(m));
        System.out.println(sb);
    }
}
`, out: `5 5 1
[Bob1, Dia1, Ana2, Cem2]
[2000000000, -2000000000, 0] [-2000000000, 0, 2000000000]
[1, 6][8, 10][15, 20]` }],
  quiz: [['Which sort is stable and guarantees O(n log n)?', ['Quicksort', 'Merge sort', 'Heap sort'], 1, 'Heap sort guarantees n log n too, but it is not stable.'], ['Why does the JDK use different algorithms for `int[]` and `Object[]`?', ['Objects need stability and have expensive comparisons', 'int[] cannot be merged', 'Objects are always nearly sorted'], 0, 'Equal ints cannot be told apart, so stability is irrelevant there.'], ['What does quickselect cost on average?', ['O(n log n)', 'O(log n)', 'O(n)'], 2, 'It continues in one part only: n + n/2 + n/4 + …']],
  cheat: ['Insertion: n + inversions; the only simple sort still in use (short pieces).', 'Merge: always n log n, stable, O(n) memory; `<=` on the left side.', 'Quick: n log n on average, n² with a bad pivot; random or median, three-way for duplicates.', 'Heap: children 2i + 1, 2i + 2; build in O(n); in place, unstable.', 'Counting: O(n + k), index x − min; radix = stable counting per digit.', 'Lower bound for comparisons: log₂(n!) ≈ n log n.', 'JDK: `int[]` dual-pivot quicksort, objects TimSort (stable).', 'Comparator: `Integer.compare`, never `a - b`. k-th largest: quickselect or a min-heap of size k.'],
}),
'linked-lists': lesson({
  min: 27,
  learn: ['Change references in the right order without losing the rest of the list', 'Reverse a list iteratively and recursively', 'Use a dummy node to remove the special case of the head', 'Find the middle, a cycle and its start with fast and slow pointers', 'Combine these building blocks: Reorder List, Merge k Lists, Copy List with Random Pointer, LRU'],
  met: ['prev', 'cur', 'next'],
  boxes: [['dummy', 'Dummy node', 'flag', 'in front of the head'], ['prev', 'prev', 'layers', 'finished part'], ['cur', 'cur', 'bolt', 'being changed'], ['next', 'next', 'folder', 'saved rest']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LIST', c: ['1 →', '2 →', '3 →', '4 →', 'null'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four references, and one wrong order loses everything',
      p: ['In daily work you hardly ever use a `LinkedList` in Java, let alone write your own. In interviews linked lists are popular nevertheless: the code is short, no algorithm has to be known, and one sees immediately whether someone can handle **references**. The node is always the same: `class ListNode { int val; ListNode next; }`.',
        'There are only four building blocks: walk through, **reverse**, **dummy node**, and **fast and slow pointers**. The harder tasks combine them. Draw the boxes and arrows before writing, and ask at each assignment: which arrow am I deleting, and does anyone else still hold the node behind it? If not, the rest of the list is gone, collected by the garbage collector.'],
      c: ['key', 'Before you overwrite `x.next`, save what it points to.'], on: ['cur', 'next'], note: 'ListNode next = cur.next;   // first save, then change', m: ['–', '1', '2'] },
    { tag: 'CONCEPT', n: 'Basics', h: 'What costs what',
      p: ['Reaching the i-th node takes i steps: O(n). Inserting or deleting **behind a known node** is O(1): two assignments. That is why lists are useful where you already hold the node, for instance in an LRU cache with a map from key to node. If you have to search first, the advantage is gone.',
        'Walking: `for (ListNode n = head; n != null; n = n.next)`. The condition decides where you stop: with `n != null` you run past the end, with `n.next != null` you stop *at the last node*, which you need for appending or deleting. Think of the empty list and the list with one node in each case. Never change `head` while walking if you still need it; take a second variable.'],
      c: ['tip', 'To delete a node you need its predecessor. So stop one node earlier.'], on: ['prev', 'cur'], o: { mem: { l: 'DELETE 3: prev.next = prev.next.next', c: ['1 →', '2 → 4', '3 (unreachable)', '4 →', 'null'], hl: [1] } }, f: [['prev', 'cur', 'bad', 'cut'], ['prev', 'next', 'good', 'new link']], note: 'prev.next = prev.next.next;', m: ['2', '3', '4'] },
    { tag: 'SOLUTION', n: 'Reverse', h: 'Reverse Linked List: three pointers, four lines',
      p: ['`prev` is the head of the finished, reversed part and starts with null. `cur` is the node being turned round. In each round: save `next`, turn the arrow round (`cur.next = prev`), and move both pointers on. When cur is null, prev is the new head. O(n) time, O(1) memory.',
        'Check the invariant at any point: everything reachable from prev is reversed, everything from cur on is untouched, and together they contain all nodes. The most frequent mistakes: returning head (which is now the **last** node) and starting prev with a new node instead of null. You must be able to write this in one minute while talking, as five other tasks contain it.'],
      c: ['key', 'save – turn – move – move. Return prev, not head.'], on: ['prev', 'cur', 'next'], dim: ['dummy'], o: { mem: { l: 'AFTER TWO ROUNDS', c: ['null ← 1 ← 2 (prev)', '3 (cur) →', '4 →', 'null'], hl: [0, 1] } }, note: 'while (cur != null) { ListNode next = cur.next; cur.next = prev; prev = cur; cur = next; }  return prev;', m: ['2', '3', '4'] },
    { tag: 'THEORY', n: 'Recursive', h: 'The recursive version, and why it can crash',
      p: ['Recursion: “reverse the rest and hang myself on its end.” `ListNode newHead = reverse(head.next); head.next.next = head; head.next = null; return newHead;`. The trick is `head.next.next`: after the recursive call, head still points to its old successor, which is now the last node of the reversed rest. So this node must point back to head.',
        'It is elegant and costs O(n) stack: with a list of 100 000 nodes a `StackOverflowError` is likely, since Java does not optimise tail calls and this is not one anyway. If `head.next = null` is missing, the first two nodes point at each other, a cycle. Interviewers like to hear both versions. Write the iterative one, unless recursion is requested.'],
      c: ['warn', 'Recursion depth = length of the list. Unknown length → iterative.'], on: ['cur'], bad: ['next'], o: { mem: { l: 'STACK FOR 1 → 2 → 3', c: ['reverse(1)', 'reverse(2)', 'reverse(3) → 3', '2 hangs on 3', '1 hangs on 2'], hl: [2] } }, note: 'head.next.next = head;   head.next = null;', m: ['O(n) time', 'O(n) stack', '–'] },
    { tag: 'CONCEPT', n: 'Dummy node', h: 'The dummy node makes the head an ordinary node',
      p: ['“Remove all nodes with value x.” The head has no predecessor, so it needs special treatment, and if several nodes at the start have the value x, this grows into a loop of its own. Put a **dummy node** in front: `ListNode dummy = new ListNode(0, head)`. Now every real node has a predecessor. Return `dummy.next`, not head, as the head may have been removed.',
        'When *building* a list it helps in the same way: a pointer `tail` begins at the dummy, each new node goes to `tail.next`, and nobody asks “is the list still empty?”. This is how you merge two sorted lists, add numbers, or separate even and odd positions (two dummies). One extra object, and half of the `if`s disappear.'],
      c: ['key', 'If the head may change or the result is being built: dummy node, return `dummy.next`.'], on: ['dummy', 'prev'], o: { mem: { l: 'REMOVE ALL 6s', c: ['dummy →', '6 ✗', '6 ✗', '1 →', '6 ✗', 'null'], hl: [0, 3] } }, note: 'if (prev.next.val == x) prev.next = prev.next.next; else prev = prev.next;', m: ['dummy', '6', '6'] },
    { tag: 'CASE', n: 'Merge two', h: 'Merge Two Sorted Lists, and Add Two Numbers',
      p: ['**Merge**: compare both heads, append the smaller one to `tail`, move on in that list. If one list is empty, append the rest of the other *in one step*, because it is already linked: `tail.next = a != null ? a : b`. O(n + m) time and O(1) memory, as only references change. With `<=` in favour of the first list it is stable.',
        '**Add Two Numbers**: digits in reverse order, 2 → 4 → 3 is 342. Go through both lists at once, add digits and carry, append `sum % 10`, and carry on `sum / 10`. The loop runs while *one* of a, b, **carry** remains; that is how you do not forget the final 1 in 5 + 5 = 10. Do not convert to `int` or `long`: the lists may have 100 digits.'],
      c: ['tip', 'Loop condition `a != null || b != null || carry != 0` handles all lengths and the last carry.'], on: ['dummy', 'cur'], o: { mem: { l: '342 + 465 = 807', c: ['2 + 5 = 7', '4 + 6 = 10 → 0, carry 1', '3 + 4 + 1 = 8', '7 → 0 → 8'], hl: [3] } }, note: 'tail = tail.next = new ListNode(sum % 10);   carry = sum / 10;', m: ['tail', 'a, b', 'carry'] },
    { tag: 'THEORY', n: 'Fast and slow', h: 'Two speeds: the middle in one pass',
      p: ['Slow moves one step, fast two. When fast is at the end, slow is in the **middle**. You need no length and only one pass. With an even number of nodes, `while (fast != null && fast.next != null)` leads to the *second* middle node. If you want to cut the list in half, you need the *first*: start fast at `head.next`.',
        'The condition must test both: fast itself, and `fast.next`, since the next step uses `fast.next.next`. Order matters because of short-circuit evaluation. With a fixed **distance** instead of a different speed you find the n-th node from the end: move the first pointer n steps ahead, then both together. When the first is at the end, the second is at the target.'],
      c: ['tip', 'Even length: start fast at head → second middle; at head.next → first middle.'], on: ['cur', 'next'], dim: ['dummy', 'prev'], o: { mem: { l: 'SLOW AND FAST', c: ['1', '2', '3 (slow)', '4', '5 (fast)'], hl: [2, 4] } }, note: 'while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }', m: ['–', 'slow 3', 'fast 5'] },
    { tag: 'THEORY', n: 'Cycle', h: 'Floyd: does the list have a cycle, and where does it start?',
      p: ['If there is a cycle, fast never reaches the end. In the cycle fast gains one step on slow in each round, so the distance becomes 0 at some point: they **meet**, and fast cannot jump over slow. Without a cycle fast reaches null. O(n) time and O(1) memory, against O(n) memory for a `HashSet` of nodes.',
        'The **start** of the cycle: let a be the way to the start, b from there to the meeting point, c the length of the cycle. Slow walked a + b, fast twice as much, and the difference is a multiple of c: a + b = k · c. So a = k · c − b. Walking a steps from the meeting point therefore ends exactly at the start of the cycle. So: one pointer back to head, both one step at a time, and they meet at the start. The same method finds the duplicate in “Find the Duplicate Number” (index → value as a list).'],
      c: ['key', 'After the meeting: one pointer to the head, both at the same speed, they meet at the start of the cycle.'], on: ['cur', 'next'], dim: ['dummy', 'prev'], o: { mem: { l: '1 → 2 → 3 → 4 → 5 → 3', c: ['a = 2', 'meet at 4', 'b = 1', 'c = 3', 'a + b = 3 = 1 · c ✓'], hl: [4] } }, note: 'if (slow == fast) { slow = head; while (slow != fast) { slow = slow.next; fast = fast.next; } return slow; }', m: ['–', 'slow', 'fast'] },
    { tag: 'CASE', n: 'Remove n-th', h: 'Remove Nth Node From End: distance plus dummy',
      p: ['Two building blocks at once. The node to be removed may be the head, so use a dummy. You need its **predecessor**, so the distance between the pointers is n + 1: move `ahead` n + 1 steps from the dummy, then both until ahead is null. Now `behind` stands right in front of the target, and `behind.next = behind.next.next` removes it.',
        'The alternative: first count the length L, then walk to position L − n. That is two passes, just as much O(n), and easier to get right. “In one pass” is an additional wish, not a better complexity class; it does help if the data come from a stream. Ask whether n may be larger than the length, and what should happen then.'],
      c: ['tip', 'Start both at the dummy and let the distance be n + 1: then you hold the predecessor.'], on: ['dummy', 'prev', 'cur'], o: { mem: { l: 'n = 2', c: ['dummy', '1', '2', '3 (behind)', '4 ✗', '5', 'null (ahead)'], hl: [3, 6] } }, note: 'for (int i = 0; i <= n; i++) ahead = ahead.next;', m: ['behind', 'n + 1 apart', 'ahead'] },
    { tag: 'CASE', n: 'Combine', h: 'Reorder List and Palindrome: middle, reverse, weave',
      p: ['**Reorder List**: 1 2 3 4 5 becomes 1 5 2 4 3. There is no way back in a singly linked list, so create one: find the middle, cut (`slow.next = null`), reverse the second half, and weave both together. Three known blocks, O(n) time and O(1) memory. Without the cut, a cycle arises, and printing never ends.',
        '**Palindrome Linked List** works in the same way: middle, reverse the second half, compare. Then reverse it again, to give the caller back the original list; hardly any candidate thinks of that, and asking about it earns a point. If memory does not matter, copying the values into an `ArrayList` and using two pointers is the short solution, and you should mention it first.'],
      c: ['key', 'Hard list questions are chains of middle, reverse, merge. Name the blocks first.'], on: ['prev', 'cur', 'next'], o: { mem: { l: 'REORDER', c: ['1 2 3 | 4 5', '1 2 3 | 5 4', '1 5 2 4 3'], hl: [2] } }, note: 'ListNode second = slow.next;   slow.next = null;   second = reverse(second);', m: ['middle', 'reverse', 'weave'] },
    { tag: 'CASE', n: 'Copy random', h: 'Copy List with Random Pointer: a map from old to new',
      p: ['Each node additionally has a `random` reference to any node or null. A deep copy cannot simply follow it, as the target may not have been copied yet. With a `HashMap<Node, Node>` it is two passes: first create a copy for each node, then set `copy.next = map.get(old.next)` and `copy.random = map.get(old.random)`. `map.get(null)` returns null, so there is no special case.',
        'The key is the node itself, compared by **identity**, since Node does not override equals. That is right here, because two nodes may carry the same value. With O(1) extra memory: insert each copy directly behind its original (A → A′ → B → B′), then `cur.next.random = cur.random.next`, then separate the lists. The map version is what serialisers do, too: remember objects already copied, so that cycles come out right.'],
      c: ['tip', 'Copying a structure with arbitrary references: map old → new, two passes.'], on: ['cur', 'next'], o: { mem: { l: 'MAP', c: ['A → A′', 'B → B′', 'C → C′', 'null → null'], hl: [3] } }, note: 'copy.random = map.get(old.random);', m: ['2 passes', 'O(n)', 'or interleave'] },
    { tag: 'CASE', n: 'Merge k', h: 'Merge k Sorted Lists: heap or tournament',
      p: ['k sorted lists with n nodes in total. Appending one after another costs O(n · k), since the first nodes are walked over again and again. With a **min-heap** of the k current heads you take the smallest and push its successor: O(n log k), O(k) memory. In Java: `new PriorityQueue<ListNode>(Comparator.comparingInt(x -> x.val))`; do not add null heads, `PriorityQueue` rejects them.',
        'Alternatively **pairwise**, like a tournament: merge lists 1 and 2, 3 and 4, … then the winners. That is log k rounds with n steps each, again O(n log k), and needs no heap, only your `merge` method. Bottom-up merge sort for lists (“Sort List”) is the same idea with lists of length 1. Mention both and choose the one you write more safely.'],
      c: ['key', 'k sources, always the smallest next: heap of size k → O(n log k).'], on: ['dummy', 'cur'], o: { mem: { l: 'HEAP OF HEADS', c: ['1 (A)', '1 (B)', '2 (C)', '→ take 1 (A), push 4 (A)'], hl: [0] } }, note: 'ListNode n = heap.poll(); tail = tail.next = n; if (n.next != null) heap.add(n.next);', m: ['n nodes', 'k heads', 'n log k'] },
    { tag: 'CASE', n: 'LRU', h: 'LRU Cache: when a doubly linked list is right',
      p: ['`get` and `put` in O(1), and when the cache is full, the entry that has not been used for the longest time goes. The `HashMap` finds the node in O(1), and a **doubly linked list** keeps the order: used nodes move to the front, the last one is evicted. Doubly linked, because removing a node from the middle needs its predecessor without searching. Two sentinels, head and tail, remove all null checks.',
        'In Java you should first say: `LinkedHashMap` with `accessOrder = true` and `removeEldestEntry` does this in five lines. It was covered in the lesson on LinkedHashMap. Then the interviewer usually says: “Now without it.” The code is below. The node must contain the **key** as well, otherwise you cannot delete the map entry when evicting; this is what most people miss.'],
      c: ['warn', 'Store the key in the node: you need it when evicting.'], on: ['dummy', 'prev', 'cur', 'next'], o: { mem: { l: 'MOST RECENT → OLDEST', c: ['head', 'C', 'A', 'B', 'tail'], hl: [1] } }, note: 'unlink(n): n.prev.next = n.next; n.next.prev = n.prev;', m: ['map: O(1)', 'list: O(1)', 'evict tail.prev'], hub: [['sys', 'lld-lru-cache'], ['py', 'build-lru-cache']] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['Order: first 206, 21, 141 and 876 until they work without thinking; then the combinations. Test each solution with null, one node, two nodes, and the case “the head is affected”. ★ marks your revision list.',
        'In the online editor `ListNode` is given. In your own IDE write two helpers, `of(int...)` and `toString`, so that you can test quickly. When printing, limit the number of nodes, otherwise a cycle caused by a mistake will print forever.'],
      table: [['Problem', 'Blocks'], ['206 Reverse Linked List ★', 'reverse'], ['21 Merge Two Sorted Lists', 'dummy, tail'], ['876 Middle, 141 / 142 Cycle I, II', 'fast and slow'], ['19 Remove Nth From End', 'dummy, distance n + 1'], ['328 Odd Even Linked List', 'two tails'], ['2 Add Two Numbers ★', 'dummy, carry'], ['143 Reorder List, 234 Palindrome', 'middle, reverse, weave'], ['138 Copy List with Random Pointer ★', 'map old → new'], ['92 Reverse II, 25 Reverse in k-Groups', 'dummy, reverse a part'], ['287 Find the Duplicate Number', 'Floyd on indices'], ['148 Sort List', 'middle, merge'], ['23 Merge k Sorted Lists ★', 'heap'], ['146 LRU ★, 460 LFU ★', 'map + doubly linked list']],
      c: ['tip', 'Draw, name the blocks, write, test with 0, 1 and 2 nodes.'], on: ['dummy', 'prev', 'cur', 'next'], note: 'null · [1] · [1, 2] · head affected', m: ['–', '–', '18 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Linked lists on one page',
      p: ['Four building blocks solve the group: walking, reversing, dummy node, fast and slow. Practise them until your hands know them, so that in the interview your head is free for combining them.',
        'And if asked when you would use a linked list in practice: hardly ever `LinkedList`, since `ArrayList` and `ArrayDeque` are faster nearly everywhere. But linked *nodes* are inside `LinkedHashMap`, in caches, in `AbstractQueuedSynchronizer` and in every free list: wherever you hold the node and need to unlink it in O(1).'],
      table: [['Situation', 'Block'], ['Head may change, list is built', 'dummy node, return `dummy.next`'], ['Turn round', 'save, turn, move, move; return prev'], ['Middle', 'fast twice as fast'], ['n-th from the end', 'distance n (or n + 1 for the predecessor)'], ['Cycle', 'Floyd; second phase from the head'], ['Backwards comparison', 'reverse the second half'], ['k sorted sources', 'heap of the heads'], ['Unlink in O(1)', 'doubly linked + map']],
      c: ['key', 'Save `next` before changing it. Cut before weaving.'], on: ['dummy', 'prev', 'cur', 'next'], note: 'draw arrows → write → 0, 1, 2 nodes', m: ['O(n)', 'O(1)', '4 blocks'] },
  ],
  code: { title: 'JAVA', name: 'ListBlocks.java', note: 'The four building blocks: reverse, dummy node, fast and slow, distance.', src: `public class ListBlocks {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    }
    static ListNode of(int... values) {
        ListNode dummy = new ListNode(0, null), tail = dummy;
        for (int v : values) tail = tail.next = new ListNode(v, null);
        return dummy.next;
    }
    static String show(ListNode n) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; n != null && i < 20; n = n.next, i++) sb.append(n.val).append(' ');
        return sb.toString().trim();
    }
    static ListNode reverse(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;    // save
            cur.next = prev;             // turn
            prev = cur;                  // move
            cur = next;                  // move
        }
        return prev;
    }
    static ListNode removeAll(ListNode head, int x) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        while (prev.next != null) {
            if (prev.next.val == x) prev.next = prev.next.next;
            else prev = prev.next;
        }
        return dummy.next;
    }
    static ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), ahead = dummy, behind = dummy;
        for (int i = 0; i <= n; i++) ahead = ahead.next;
        while (ahead != null) { ahead = ahead.next; behind = behind.next; }
        behind.next = behind.next.next;
        return dummy.next;
    }
    static void reorder(ListNode head) {
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode second = reverse(slow.next);
        slow.next = null;                // cut, otherwise a cycle remains
        for (ListNode first = head; second != null; ) {
            ListNode a = first.next, b = second.next;
            first.next = second;
            second.next = a;
            first = a;
            second = b;
        }
    }
    public static void main(String[] args) {
        System.out.println(show(reverse(of(1, 2, 3, 4))));
        System.out.println(show(removeAll(of(6, 6, 1, 2, 6), 6)));
        System.out.println(show(removeNthFromEnd(of(1, 2, 3, 4, 5), 2)) + " | " + show(removeNthFromEnd(of(1, 2), 2)));
        ListNode odd = of(1, 2, 3, 4, 5), even = of(1, 2, 3, 4);
        reorder(odd);
        reorder(even);
        System.out.println(show(odd) + " | " + show(even));
    }
}
`, out: `4 3 2 1
1 2
1 2 3 5 | 2
1 5 2 4 3 | 1 4 2 3` },
  codes: [{ title: 'JAVA', name: 'CyclesAndMerging.java', noviz: true, note: 'Floyd’s cycle search, adding numbers, merging k lists with a heap, copying with random pointers.', src: `import java.util.*;

public class CyclesAndMerging {
    static class Node {
        int val;
        Node next, random;
        Node(int val) { this.val = val; }
    }
    static Node of(int... values) {
        Node dummy = new Node(0), tail = dummy;
        for (int v : values) tail = tail.next = new Node(v);
        return dummy.next;
    }
    static String show(Node n) {
        StringJoiner sj = new StringJoiner(" -> ");
        for (; n != null; n = n.next) sj.add(String.valueOf(n.val));
        return sj.toString();
    }
    static Node cycleStart(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                for (slow = head; slow != fast; slow = slow.next) fast = fast.next;
                return slow;
            }
        }
        return null;
    }
    static Node add(Node a, Node b) {
        Node dummy = new Node(0), tail = dummy;
        for (int carry = 0; a != null || b != null || carry != 0; carry /= 10) {
            if (a != null) { carry += a.val; a = a.next; }
            if (b != null) { carry += b.val; b = b.next; }
            tail = tail.next = new Node(carry % 10);
        }
        return dummy.next;
    }
    static Node mergeAll(List<Node> lists) {
        PriorityQueue<Node> heap = new PriorityQueue<>(Comparator.comparingInt((Node n) -> n.val));
        for (Node n : lists) if (n != null) heap.add(n);
        Node dummy = new Node(0), tail = dummy;
        while (!heap.isEmpty()) {
            Node n = heap.poll();
            tail = tail.next = n;
            if (n.next != null) heap.add(n.next);
        }
        return dummy.next;
    }
    static Node copy(Node head) {
        Map<Node, Node> copies = new HashMap<>();                  // identity: Node has no equals
        for (Node n = head; n != null; n = n.next) copies.put(n, new Node(n.val));
        copies.forEach((old, neu) -> { neu.next = copies.get(old.next); neu.random = copies.get(old.random); });
        return copies.get(head);
    }
    public static void main(String[] args) {
        Node list = of(1, 2, 3, 4, 5);
        System.out.println(cycleStart(list));
        list.next.next.next.next.next = list.next.next;            // 5 -> 3
        System.out.println("cycle starts at " + cycleStart(list).val);
        System.out.println(show(add(of(2, 4, 3), of(5, 6, 4))) + "   " + show(add(of(5), of(5))));
        System.out.println(show(mergeAll(Arrays.asList(of(1, 4, 5), of(1, 3, 4), null, of(2, 6)))));
        Node a = of(7, 7, 9);
        a.random = a.next.next;
        a.next.random = a;
        Node c = copy(a);
        System.out.println(show(c) + "   " + c.random.val + " " + (c.next.random == c) + " " + c.next.next.random + " " + (c == a));
    }
}
`, out: `null
cycle starts at 3
7 -> 0 -> 8   0 -> 1
1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6
7 -> 7 -> 9   9 true null false` },
  { title: 'JAVA', name: 'LruCache.java', noviz: true, note: 'HashMap plus doubly linked list with two sentinels, next to the LinkedHashMap version.', src: `import java.util.*;

public class LruCache {
    private static class Node {
        int key, value;                        // the key is needed when evicting
        Node prev, next;
    }
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(), tail = new Node();      // sentinels: no null checks

    LruCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }

    private void toFront(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n);
        toFront(n);
        return n.value;
    }
    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) unlink(n);
        else {
            if (map.size() == capacity) {
                Node oldest = tail.prev;
                unlink(oldest);
                map.remove(oldest.key);
            }
            n = new Node();
            n.key = key;
            map.put(key, n);
        }
        n.value = value;
        toFront(n);
    }
    @Override public String toString() {
        StringJoiner sj = new StringJoiner(", ", "[", "]");
        for (Node n = head.next; n != tail; n = n.next) sj.add(n.key + "=" + n.value);
        return sj.toString();
    }
    static class ShortLru<K, V> extends LinkedHashMap<K, V> {
        private final int capacity;
        ShortLru(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }
        @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > capacity; }
    }
    public static void main(String[] args) {
        LruCache c = new LruCache(2);
        c.put(1, 10);
        c.put(2, 20);
        System.out.println(c.get(1) + " " + c);
        c.put(3, 30);                                             // evicts 2
        System.out.println(c.get(2) + " " + c);
        c.put(1, 11);
        System.out.println(c);
        ShortLru<Integer, Integer> s = new ShortLru<>(2);
        s.put(1, 10);
        s.put(2, 20);
        s.get(1);
        s.put(3, 30);
        System.out.println(s + " (eldest first)");
    }
}
`, out: `10 [1=10, 2=20]
-1 [3=30, 1=10]
[1=11, 3=30]
{1=10, 3=30} (eldest first)` }],
  quiz: [['What does the iterative reversal return?', ['head', 'prev', 'cur'], 1, 'cur is null at the end; head is now the last node.'], ['What is the dummy node good for?', ['It makes the search faster', 'It saves memory', 'The head gets a predecessor, so there is no special case'], 2, 'Return dummy.next, since the head may have changed.'], ['Fast and slow pointers have met. How do you find the start of the cycle?', ['One pointer to the head, both one step at a time', 'Reverse the list', 'Fast goes on with two steps'], 0, 'The distance from the head to the start equals that from the meeting point, up to whole rounds.']],
  cheat: ['Reverse: `next = cur.next; cur.next = prev; prev = cur; cur = next;` → return prev.', 'Dummy: `new ListNode(0, head)`, return `dummy.next`.', 'Append: `tail = tail.next = node`.', 'Middle: `while (fast != null && fast.next != null)`; fast from head.next gives the first middle.', 'Cycle: they meet → one to the head, same speed → start of the cycle.', 'n-th from the end: distance n + 1 from the dummy gives the predecessor.', 'Reorder, palindrome: middle, cut, reverse, weave.', 'Merge k: heap of heads, O(n log k). LRU: map + doubly linked list, key in the node.'],
}),
'stacks-queues-monotonic': lesson({
  min: 28,
  learn: ['Recognise from the task whether a stack or a queue is needed', 'Match brackets, evaluate expressions and decode nested strings', 'Build a stack that knows its minimum, and a queue from two stacks', 'Solve “next greater element” and Daily Temperatures with a monotonic stack', 'Find the largest rectangle and the sliding window maximum in O(n)'],
  met: ['Pushed', 'Popped', 'Result'],
  boxes: [['in', 'Input', 'user', 'left to right'], ['top', 'Top of stack', 'flag', 'last open item'], ['stack', 'Stack', 'layers', 'what is still open'], ['ans', 'Answer', 'check', 'known when popped']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STACK (BOTTOM → TOP)', c: ['empty'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is still open?',
      p: ['`{[()]}` is correct, `{[(])}` is not. Counting the brackets does not help, because both have the same numbers. What matters is the **order**: the bracket opened last must be closed first. Last in, first out, that is a stack.',
        'A stack remembers what has been started and is not finished: open brackets, method calls, directories in a path, days that are still waiting for a warmer one. If in a task the *nearest unfinished* element matters, think of a stack. If things are to be processed in the order of their arrival, it is a queue, and breadth-first search is its main use. Both work in O(1) per operation.'],
      c: ['key', 'Stack: “the last unfinished one”. Queue: “the one waiting longest”.'], on: ['in', 'stack'], o: { mem: { l: 'AT “)” IN {[()]}', c: ['{', '[', '('], hl: [2] } }, note: '{[()]}  ✓      {[(])}  ✗      same counts, different order', m: ['3', '0', '?'] },
    { tag: 'CONCEPT', n: 'In Java', h: '`ArrayDeque` for both, not `Stack`',
      p: ['`java.util.Stack` extends `Vector`: every method is synchronized, and it can be accessed by index, which has no place in a stack. Its documentation itself recommends `Deque`. So write `Deque<Integer> stack = new ArrayDeque<>()` with **push, pop, peek**, and for a queue **offer, poll, peek**. It is a ring buffer in an array: no node objects, amortised O(1) at both ends.',
        'Three details: `ArrayDeque` does not accept **null** (NullPointerException), which is why `poll()` can use null for “empty”. `pop()` throws a `NoSuchElementException` when empty, `poll()` does not. And iterating a deque used as a stack runs from the **top** to the bottom, the reverse of `Stack`; so be careful when printing or joining. For primitive values an `int[]` with a pointer is fastest.'],
      table: [['', 'throws', 'returns null / false'], ['Stack: add', '`push(x)`', '`offerFirst(x)`'], ['Stack: remove', '`pop()`', '`pollFirst()`'], ['Queue: add', '`add(x)`', '`offer(x)`'], ['Queue: remove', '`remove()`', '`poll()`'], ['Look', '`element()`, `getFirst()`', '`peek()`']],
      c: ['tip', 'Say why not Stack: legacy, synchronized, extends Vector.'], on: ['stack'], note: 'Deque<Character> open = new ArrayDeque<>();', m: ['push', 'pop', 'O(1)'], },
    { tag: 'CASE', n: 'Brackets', h: 'Valid Parentheses: push what you expect',
      p: ['Go through the text. On an opening bracket push the **matching closing one**; then the check at a closing bracket is a single comparison: `stack.isEmpty() || stack.pop() != c` → false. At the end the stack must be empty. That avoids a map and three case distinctions.',
        'There are three ways to be wrong, and each needs its test: wrong kind `(]`, closing without opening `)`, and opening without closing `(`. The last is forgotten most often: `return stack.isEmpty()`, not `return true`. Quick exit: an odd length can never be valid. If there is only one kind of bracket, a counter is enough; it must never become negative and must be 0 at the end.'],
      c: ['warn', 'Return `stack.isEmpty()` at the end. “((” has no mismatch, yet it is wrong.'], on: ['in', 'top', 'stack'], o: { mem: { l: 'EXPECTED CLOSING BRACKETS', c: ['}', ']', ')'], hl: [2] } }, f: [['in', 'top', 'data', '“)”'], ['top', 'ans', 'good', 'matches']], note: 'case \'(\' -> stack.push(\')\');   …   default -> { if (stack.isEmpty() || stack.pop() != c) return false; }', m: ['3', '3', 'true'] },
    { tag: 'CASE', n: 'Min Stack', h: 'Min Stack: store the minimum with each element',
      p: ['A stack with `getMin()` in O(1). One variable for the minimum is not enough: when the minimum is popped, the previous one is needed. The observation: as long as an element is on the stack, everything beneath it stays unchanged. So the minimum **up to this height** can be stored with the element: push (value, min(value, previous min)).',
        'Alternatively a second stack takes only new minima; you must push on **equality** as well (`<=`), otherwise popping one of two equal minima loses the information. And if you pop from an `ArrayDeque<Integer>`, compare with `equals`, not with `==`, because above 127 the objects are different. This bug passes the examples and fails in the hidden tests.'],
      c: ['key', 'Below an element nothing changes while it is there, so its state can be stored with it.'], on: ['top', 'stack'], o: { mem: { l: '(VALUE, MIN)', c: ['(5, 5)', '(7, 5)', '(3, 3)', '(8, 3)'], hl: [2, 3] } }, note: 'stack.push(new int[]{x, stack.isEmpty() ? x : Math.min(x, stack.peek()[1])});', m: ['4', '0', 'min 3'] },
    { tag: 'CASE', n: 'Expressions', h: 'Reverse Polish Notation and Basic Calculator',
      p: ['**RPN**: `2 1 + 3 *` is (2 + 1) · 3. Push numbers; at an operator take two, compute, push the result. The order matters: the **first** one popped is the *right* operand. Division in Java rounds towards zero, just as the task requires.',
        '**Basic Calculator** with brackets, + and −: keep `result` and `sign`. At `(` push both and start anew, at `)` compute `popped result + popped sign * result`. With * and / (Calculator II): push the numbers with their sign, but at * or / combine at once with the top; the sum of the stack is the answer. Multi-digit numbers (`num = num * 10 + digit`), spaces and the **last** number are the traps. Real compilers do it with recursive descent or the shunting-yard algorithm.'],
      c: ['tip', 'First pop = right operand: `int b = pop(), a = pop(); push(a - b);`'], on: ['in', 'top', 'stack'], o: { mem: { l: 'RPN 4 13 5 / +', c: ['4', '13', '5', '→ 4, 2', '→ 6'], hl: [4] } }, note: '14 - 3 * 2  →  [14, −3]  →  [14, −6]  →  8', m: ['5', '4', '6'] },
    { tag: 'CASE', n: 'Nesting', h: 'Decode String and Simplify Path: save the outer state',
      p: ['`3[a2[c]]` becomes “accaccacc”. At `[` the inner part begins: push the text so far and the repeat number, and start with an empty text. At `]` the inner text is finished: pop both and append it as often as required. It is the same pattern as in the calculator: **at an opening symbol save the state, at a closing one restore and combine**. Recursion does the same, with the call stack.',
        '**Simplify Path**: split `/a/./b/../../c/` at `/`; ignore empty parts and `.`, pop at `..` (if there is anything), otherwise push. Then join *from the bottom* to the top: with a deque use `addLast`/`pollLast` and the iteration order is right. `..` in the root directory stays there. In production code `Path.of(s).normalize()` does this, important as protection against path traversal.'],
      c: ['key', 'Opening symbol: save the outer state. Closing symbol: restore and combine.'], on: ['top', 'stack', 'ans'], o: { mem: { l: 'INSIDE 3[a2[c', c: ['(“”, 3)', '(“a”, 2)', 'current “c”'], hl: [1, 2] } }, note: 'at “]”:  String inner = cur; cur = texts.pop() + inner.repeat(counts.pop());', m: ['2', '2', 'accaccacc'] },
    { tag: 'CONCEPT', n: 'Two stacks', h: 'A queue from two stacks, and amortised cost again',
      p: ['Pushing goes to `in`. For removing, `out` is used; **only if out is empty**, pour everything from in to out, which reverses the order. The oldest element is now on top. A single call can cost O(n), but every element is moved exactly once: at most two pushes and two pops. So O(1) amortised.',
        'The common mistake is pouring back after each removal; then each operation costs O(n). The idea is more than a riddle: the queues in functional languages work this way, and two undo/redo stacks in an editor are close relatives. The reverse, a stack from queues, is possible as well, but costs O(n) for one of the operations.'],
      c: ['tip', 'Only pour when `out` is empty. Each element moves once.'], on: ['in', 'stack'], o: { mem: { l: 'in: 1 2 3   →   out', c: ['3', '2', '1 (top)'], hl: [2] } }, note: 'if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());   return out.pop();', m: ['2 per element', '2 per element', 'O(1) amortised'] },
    { tag: 'THEORY', n: 'Monotonic stack', h: 'Next greater element: the stack of those still waiting',
      p: ['For each element find the next larger one on its right. The brute force looks to the right from each: O(n²). Reverse the view: do not let each element search, let each new element **answer those that are waiting**. The stack holds the elements without an answer yet. When x arrives, it is the answer for all smaller ones on top; pop them, then push x.',
        'Since every smaller one is removed first, the values on the stack always fall from bottom to top: it is **monotonic**. So only the top needs checking; once it is not smaller, none below it is. Each element is pushed once and popped at most once: O(n), although a while is inside the for. What remains at the end has no larger one: −1.'],
      c: ['key', 'The new element answers everyone waiting that is smaller. Each is pushed and popped once: O(n).'], on: ['in', 'top', 'stack', 'ans'], o: { mem: { l: '2 1 2 4 3: STACK WHEN 4 ARRIVES', c: ['2', '2', '← 4 answers both'], hl: [2] } }, note: 'while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = a[i];   st.push(i);', m: ['5', '3', '4 2 4 −1 −1'] },
    { tag: 'CASE', n: 'Temperatures', h: 'Daily Temperatures: push indices, not values',
      p: ['“How many days until it gets warmer?” That is next greater element, but the *distance* is asked for. So the stack holds **indices**: they give the value (`t[i]`) as well as the position. With 73 74 75 71 69 72 76 73 the answer is 1 1 4 2 1 1 0 0.',
        'The four variants differ in two choices. Greater or smaller: `<` or `>` in the while. Next or previous: the *next* greater is found when popping (the new one is the answer), the *previous* greater when pushing (what lies beneath is the answer). For a **circular** array go round twice, i from 0 to 2n − 1 with index `i % n`, and push only in the first round. Equal values: decide consciously between `<` and `<=`.'],
      table: [['Wanted', 'Pop while', 'Answer'], ['next greater', '`a[top] < a[i]`', 'for the popped one: i'], ['next smaller', '`a[top] > a[i]`', 'for the popped one: i'], ['previous greater', '`a[top] <= a[i]`', 'for i: the top after popping'], ['previous smaller', '`a[top] >= a[i]`', 'for i: the top after popping']],
      c: ['tip', 'Indices on the stack: from them you get both value and distance.'], on: ['in', 'top', 'stack'], note: 'res[j] = i - j;', m: ['8', '6', '1 1 4 2 1 1 0 0'] },
    { tag: 'CASE', n: 'Rectangle', h: 'Largest Rectangle in Histogram: both borders at once',
      p: ['For each bar the widest rectangle with *its* height extends to the first smaller bar on the left and on the right. An increasing stack yields both: if bar i is smaller than the top, i is the **right** border for the top; and the element beneath it is the **left** one. So when popping: `width = i - left - 1` with left = the new top, or −1 if the stack is empty.',
        'At the end, bars remain that never met a smaller one. A **sentinel** solves this: treat position n as height 0, and everything is popped. Each bar goes in and out once: O(n) instead of O(n²). “Maximal Rectangle” in a 0/1 matrix is the same task per row with growing column heights. The most common error is width `i - top`, which forgets the taller bars that have already been popped on the left.'],
      c: ['warn', 'Width = i − (new top) − 1, not i − (popped index).'], on: ['top', 'stack', 'ans'], o: { mem: { l: 'HEIGHTS 2 1 5 6 2 3', c: ['i = 4: pop 6 → 6 · 1', 'pop 5 → 5 · 2 = 10', 'left = 1, right = 4'], hl: [1] } }, note: 'int h = i == n ? 0 : a[i];   while (… a[st.peek()] > h) { int top = st.pop(); int left = st.isEmpty() ? -1 : st.peek(); … }', m: ['6', '6', '10'] },
    { tag: 'CASE', n: 'Greedy stack', h: 'Remove K Digits, Car Fleet: throw away what got worse',
      p: ['**Remove K Digits**: delete k digits so that the number becomes as small as possible. A digit is a nuisance if a smaller one follows it: at 1432219 with k = 3, first the 4 goes, then the 3, then a 2: 1219. That is a monotonic stack with a budget. Afterwards: if k is left, cut from the end, remove leading zeros, and return “0” for an empty result.',
        '**Car Fleet**: sort by position, from the one nearest to the finish; a car whose time of arrival is not greater than that of the car ahead catches up. Count how many times a new maximum appears. Here the “stack” shrinks to one variable. Such tasks share a thought: an earlier element becomes worthless as soon as a better one comes. This justification is what the interviewer wants to hear.'],
      c: ['tip', 'Ask: does the new element make an earlier one useless for ever? Then pop.'], on: ['in', 'top', 'stack'], o: { mem: { l: '1432219, k = 3', c: ['1', '2', '1', '9'], hl: [0, 1, 2, 3] } }, note: 'while (k > 0 && !st.isEmpty() && st.peekLast() > d) { st.pollLast(); k--; }', m: ['7', '3', '1219'] },
    { tag: 'SOLUTION', n: 'Monotonic deque', h: 'Sliding Window Maximum: a stack that also leaks at the front',
      p: ['The maximum of each window of size k. A new element makes all smaller ones before it worthless, since it is larger and stays longer: pop them at the **back**. So far that is a monotonic stack. In addition elements grow old: if the index at the **front** is ≤ i − k, it has left the window, so remove it there. That needs both ends, hence a **deque**.',
        'The front always holds the maximum. Each index is added and removed once, so O(n) for any k. With a heap it is O(n log n), and removing old elements must be lazy. For the minimum reverse the comparison. The same structure solves “shortest subarray with sum at least k” with negative numbers, on the prefix sums. Order inside the loop: expire at the front, pop at the back, add, read.'],
      c: ['key', 'Back: remove the weaker. Front: remove the expired. Front = maximum.'], on: ['in', 'stack', 'ans'], o: { mem: { l: '1 3 −1 −3 5 3 6 7, k = 3: DEQUE', c: ['i=2: 3 −1', 'i=3: 3 −1 −3', 'i=4: 5', 'i=5: 5 3', 'i=6: 6'], hl: [0, 1, 2, 3, 4] } }, note: 'if (dq.peekFirst() <= i - k) dq.pollFirst();   while (… a[dq.peekLast()] <= a[i]) dq.pollLast();', m: ['8', '8', '3 3 5 5 6 7'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for this pattern',
      p: ['When reading the task, look for: nesting (brackets, paths, repetitions), “next / previous greater or smaller”, “undo the last”, “in order of arrival”. Then say what is on the stack, in one sentence: “the indices of the days still without a warmer one”. This sentence is the solution. ★ marks your revision list.',
        'Queues by themselves are rarely asked: a ring buffer (622), BFS on trees and graphs (in the next module), and as a system topic. How a `BlockingQueue` works was covered with the concurrent collections.'],
      table: [['Problem', 'What is on the stack'], ['20 Valid Parentheses ★', 'expected closing brackets'], ['155 Min Stack ★', 'value and minimum so far'], ['150 RPN, 224 / 227 Calculator ★', 'operands, or result and sign'], ['394 Decode String ★', 'outer text and count'], ['71 Simplify Path ★', 'directories'], ['232 Queue using Stacks', 'in and out'], ['739 Daily Temperatures ★', 'indices still waiting'], ['496 / 503 Next Greater I, II', 'the same, circular'], ['735 Asteroid Collision', 'asteroids flying to the right'], ['402 Remove K Digits, 853 Car Fleet', 'digits that got no worse'], ['84 Largest Rectangle', 'indices with increasing height'], ['239 Sliding Window Maximum ★', 'deque, decreasing'], ['895 Maximum Frequency Stack', 'one stack per frequency']],
      c: ['tip', 'Finish the sentence “on the stack are …”, then write the code.'], on: ['stack'], note: 'push when it opens · pop when it is settled · what remains?', m: ['–', '–', '17 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Stacks and queues on one page',
      p: ['Three patterns. Nesting: save at the opening, restore at the closing. Monotonic stack: the new element settles all weaker ones that are waiting. Monotonic deque: in addition, the oldest one expires at the front.',
        'In each case ask what is left on the stack at the end and what that means: an error (brackets), “no answer” (next greater), or work still to be done (histogram, use a sentinel). And test with empty input, one element, all equal, ascending and descending.'],
      table: [['Signal in the task', 'Tool'], ['nested, matching, undo', 'stack'], ['order of arrival, levels', 'queue'], ['minimum so far, with removal', 'stack of (value, min)'], ['next greater / smaller', 'monotonic stack of indices'], ['largest area between smaller neighbours', 'increasing stack + sentinel 0'], ['max or min of a moving window', 'monotonic deque'], ['queue from stacks', 'in and out, pour if empty']],
      c: ['key', 'Each element goes in once and out at most once: O(n).'], on: ['in', 'top', 'stack', 'ans'], note: 'Deque<Integer> st = new ArrayDeque<>();', m: ['n', '≤ n', 'O(n)'] },
  ],
  code: { title: 'JAVA', name: 'MonotonicStack.java', note: 'Daily Temperatures step by step, next greater in a circle, largest rectangle.', src: `import java.util.*;

public class MonotonicStack {
    static int[] daysUntilWarmer(int[] t) {
        int[] res = new int[t.length];
        Deque<Integer> waiting = new ArrayDeque<>();          // indices, temperatures fall towards the top
        for (int i = 0; i < t.length; i++) {
            while (!waiting.isEmpty() && t[waiting.peek()] < t[i]) {
                int day = waiting.pop();
                res[day] = i - day;
            }
            waiting.push(i);
        }
        System.out.println("  never warmer (indices): " + waiting);
        return res;
    }
    static int[] nextGreaterCircular(int[] a) {
        int n = a.length;
        int[] res = new int[n];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < 2 * n; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i % n]) res[st.pop()] = a[i % n];
            if (i < n) st.push(i);
        }
        return res;
    }
    static int largestRectangle(int[] h) {
        Deque<Integer> st = new ArrayDeque<>();               // indices, heights rise towards the top
        int best = 0;
        for (int i = 0; i <= h.length; i++) {
            int height = i == h.length ? 0 : h[i];            // sentinel empties the stack
            while (!st.isEmpty() && h[st.peek()] > height) {
                int top = st.pop();
                int left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, h[top] * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(daysUntilWarmer(new int[]{73, 74, 75, 71, 69, 72, 76, 73})));
        System.out.println(Arrays.toString(nextGreaterCircular(new int[]{1, 2, 1})));
        System.out.println(largestRectangle(new int[]{2, 1, 5, 6, 2, 3}) + " " + largestRectangle(new int[]{2, 1, 2}));
    }
}
`, out: `  never warmer (indices): [7, 6]
[1, 1, 4, 2, 1, 1, 0, 0]
[2, -1, 2]
10 3` },
  codes: [{ title: 'JAVA', name: 'Nesting.java', noviz: true, note: 'Brackets, calculator, nested repetition, paths.', src: `import java.util.*;

public class Nesting {
    static boolean valid(String s) {
        Deque<Character> expected = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '(' -> expected.push(')');
                case '[' -> expected.push(']');
                case '{' -> expected.push('}');
                default -> { if (expected.isEmpty() || expected.pop() != c) return false; }
            }
        }
        return expected.isEmpty();
    }
    static int calculate(String s) {                          // + - ( ) and spaces
        Deque<Integer> outer = new ArrayDeque<>();
        int result = 0, sign = 1, num = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') {
                result += sign * num;
                num = 0;
                sign = c == '+' ? 1 : -1;
            } else if (c == '(') {
                outer.push(result);
                outer.push(sign);
                result = 0;
                sign = 1;
            } else if (c == ')') {
                result += sign * num;
                num = 0;
                result = outer.pop() * result + outer.pop();  // sign first, then the outer result
            }
        }
        return result + sign * num;                           // the last number
    }
    static String decode(String s) {
        Deque<StringBuilder> texts = new ArrayDeque<>();
        Deque<Integer> counts = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int n = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) n = n * 10 + (c - '0');
            else if (c == '[') { texts.push(cur); counts.push(n); cur = new StringBuilder(); n = 0; }
            else if (c == ']') cur = texts.pop().append(cur.toString().repeat(counts.pop()));
            else cur.append(c);
        }
        return cur.toString();
    }
    static String simplify(String path) {
        Deque<String> dirs = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.equals("..")) dirs.pollLast();           // no exception in the root
            else if (!part.isEmpty() && !part.equals(".")) dirs.addLast(part);
        }
        return "/" + String.join("/", dirs);
    }
    public static void main(String[] args) {
        for (String s : List.of("{[()]}", "{[(])}", "((", ")", "")) System.out.print(valid(s) + " ");
        System.out.println();
        System.out.println(calculate("1 - (2 + 3 - (4 + 15))") + " " + calculate("7"));
        System.out.println(decode("3[a2[c]]") + " " + decode("2[abc]3[cd]ef"));
        System.out.println(simplify("/a/./b/../../c/") + " " + simplify("/../") + " " + simplify("/home//x/..."));
    }
}
`, out: `true false false false true 
15 7
accaccacc abcabccdcdcdef
/c / /home/x/...` },
  { title: 'JAVA', name: 'Structures.java', noviz: true, note: 'Min stack, queue from two stacks, window maximum with a deque, remove k digits.', src: `import java.util.*;

public class Structures {
    static class MinStack {
        private final Deque<int[]> st = new ArrayDeque<>();   // {value, minimum up to here}
        void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }
        int pop() { return st.pop()[0]; }
        int min() { return st.peek()[1]; }
    }
    static class TwoStackQueue<T> {
        private final Deque<T> in = new ArrayDeque<>(), out = new ArrayDeque<>();
        int moves;
        void offer(T x) { in.push(x); }
        T poll() {
            if (out.isEmpty()) while (!in.isEmpty()) { out.push(in.pop()); moves++; }
            return out.poll();
        }
    }
    static List<Integer> windowMax(int[] a, int k) {
        Deque<Integer> dq = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < a.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();      // expired
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();   // weaker
            dq.addLast(i);
            if (i >= k - 1) out.add(a[dq.peekFirst()]);
        }
        return out;
    }
    static String removeDigits(String num, int k) {
        StringBuilder st = new StringBuilder();
        for (char d : num.toCharArray()) {
            while (k > 0 && !st.isEmpty() && st.charAt(st.length() - 1) > d) { st.setLength(st.length() - 1); k--; }
            st.append(d);
        }
        st.setLength(Math.max(0, st.length() - k));
        int zeros = 0;
        while (zeros < st.length() && st.charAt(zeros) == '0') zeros++;
        return zeros == st.length() ? "0" : st.substring(zeros);
    }
    public static void main(String[] args) {
        MinStack m = new MinStack();
        for (int x : new int[]{500, 700, 300, 300}) m.push(x);
        m.pop();
        System.out.print(m.min() + " ");
        m.pop();
        System.out.println(m.min());
        TwoStackQueue<Integer> q = new TwoStackQueue<>();
        for (int i = 1; i <= 3; i++) q.offer(i);
        System.out.print(q.poll() + " ");
        q.offer(4);
        System.out.println(q.poll() + " " + q.poll() + " " + q.poll() + " " + q.poll() + ", moves " + q.moves);
        System.out.println(windowMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3));
        System.out.println(removeDigits("1432219", 3) + " " + removeDigits("10200", 1) + " " + removeDigits("12", 2));
        Deque<Integer> d = new ArrayDeque<>();
        Stack<Integer> s = new Stack<>();
        for (int i = 1; i <= 3; i++) { d.push(i); s.push(i); }
        System.out.println(d + " top first, java.util.Stack " + s + " top last");
    }
}
`, out: `300 500
1 2 3 4 null, moves 4
[3, 3, 5, 5, 6, 7]
1219 200 0
[3, 2, 1] top first, java.util.Stack [1, 2, 3] top last` }],
  quiz: [['What is on the stack in Daily Temperatures?', ['The warmest day so far', 'Indices of days still waiting for a warmer one', 'All temperatures, sorted'], 1, 'A warmer day settles all colder ones on top.'], ['Which class should you use as a stack?', ['`ArrayDeque`', '`Stack`', '`PriorityQueue`'], 0, 'Stack is a legacy subclass of Vector with synchronized methods.'], ['Why does Largest Rectangle append a bar of height 0?', ['To handle empty input', 'To avoid overflow', 'It forces all remaining bars off the stack'], 2, 'Otherwise bars without a smaller one on the right would never be evaluated.']],
  cheat: ['`Deque<T> st = new ArrayDeque<>()`: push, pop, peek; queue: offer, poll, peek; no null.', 'Brackets: push the expected closing one; finally `isEmpty()`.', 'RPN: first pop is the right operand.', 'Nesting: save at `(` or `[`, restore at `)` or `]`.', 'Min stack: store (value, min) together.', 'Next greater: `while (a[top] < a[i]) res[pop] = i`, push indices.', 'Histogram: width `i - left - 1`, sentinel 0.', 'Window maximum: deque, expire at the front, pop weaker ones at the back.'],
}),
'recursion': lesson({
  min: 26,
  learn: ['Write a recursion from its base case and its smaller problem', 'Follow the call stack and read a recursion tree', 'Tell the shapes apart: linear, halving, branching', 'Remove repeated work with memoisation', 'Turn a recursion into a loop when the stack is too small'],
  met: ['Depth', 'Calls', 'Cost'],
  boxes: [['base', 'Base case', 'flag', 'answer without a call'], ['small', 'Smaller problem', 'cut', 'closer to the base'], ['trust', 'Trust the call', 'check', 'it returns the right answer'], ['comb', 'Combine', 'gear', 'build my answer']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CALL STACK', c: ['main'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How large is this folder?',
      p: ['A folder contains files and folders, and those contain files and folders again. How many bytes is that? With loops you would need one per level, and you do not know how many levels there are. The definition, however, takes one sentence: the size of a folder is the sum of its files plus the **sizes of its subfolders**. The sentence uses itself, and so does the method.',
        'Recursion is the natural tool wherever the *data* are nested: folders, JSON, trees, expressions, comments with replies. It is also the basis of merge sort, backtracking and dynamic programming. So this lesson is the bridge to the second DSA module. Many find recursion hard because they try to follow every call in their head. That is precisely what you should not do.'],
      c: ['key', 'If the definition of the result uses itself, write it exactly like that.'], on: ['small', 'trust'], note: 'long size(File f) { return f.isFile() ? f.length() : sum of size(child); }', m: ['?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Three questions', h: 'Base case, smaller problem, combine',
      p: ['Every recursion answers three questions. **When is the answer obvious?** That is the base case: empty list, one element, n = 0. **Which smaller problem of the same kind helps me?** The rest of the list, one half, both subtrees. **How do I make my answer from the smaller one?** Add, compare, append.',
        'Then the decisive step: **trust the call**. Assume that `sum(rest)` returns the correct sum of the rest, and only check your own line. That is not carelessness but a proof by induction: the base case is right, and if the smaller case is right, so is the larger. Follow the calls only when debugging, and then with n = 2.'],
      c: ['key', 'Write the contract in one sentence. Then rely on it in the recursive call.'], on: ['base', 'small', 'trust', 'comb'], f: [['small', 'trust', 'data', 'f(n − 1)'], ['trust', 'comb', 'good', 'correct by contract']], note: '// returns the sum of a[i] … a[n − 1]\\nif (i == a.length) return 0;   return a[i] + sum(a, i + 1);', m: ['n', 'n + 1', 'O(n)'] },
    { tag: 'THEORY', n: 'Call stack', h: 'Each call has its own variables',
      p: ['A call creates a **frame** on the thread’s stack: parameters, local variables, the return address. The caller waits. `fact(3)` waits for `fact(2)`, which waits for `fact(1)`. There are three variables called n, one in each frame. On the return the frames are removed in reverse order, and the multiplications happen on the way **back**.',
        'What comes *before* the recursive call is executed going down, what comes *after* it coming up. Printing before the call gives 3 2 1, after it 1 2 3. This one observation explains preorder and postorder in trees and why reversing a list by recursion works. Objects and arrays, in contrast, exist once on the heap: all frames share them, which will matter in a moment.'],
      c: ['tip', 'Before the call: on the way down. After the call: on the way back.'], on: ['small', 'comb'], o: { mem: { c: ['main', 'fact(3): 3 · ?', 'fact(2): 2 · ?', 'fact(1) = 1'], hl: [3] } }, note: 'static void p(int n) { if (n == 0) return; print(n); p(n - 1); print(n); }     // 3 2 1 1 2 3', m: ['3', '3', '6'] },
    { tag: 'PROBLEM', n: 'Overflow', h: 'StackOverflowError: a bug or simply too deep',
      p: ['The stack of a thread is limited, often to 1 MB on 64-bit systems. A simple method reaches a depth of roughly ten to twenty thousand interpreted, more when compiled. There are two different causes. Either the base case is missing or never reached: `fact(-1)` runs past 0. Or the recursion is right and the input simply **too long**: one call per list element, with 100 000 elements.',
        'The first is a bug: check the base case with `<=` rather than `==` and validate the input. For the second, the recursion needs another shape: halving (depth log n), a loop, or an explicit stack. `-Xss` only moves the limit. Do not catch the error as control flow. Java does **no** tail-call optimisation, so a tail-recursive form does not help either, unlike in Scala or Kotlin with `tailrec`.'],
      c: ['warn', 'One call per element is dangerous for unknown lengths. One call per *level* of a balanced tree is fine.'], bad: ['base'], o: { mem: { c: ['main', 'f(100000)', 'f(99999)', '… ≈ 10 000 frames', 'StackOverflowError'], hl: [4] } }, note: 'java -Xss4m Main      // larger stack: treats the symptom', m: ['≈ 10⁴', 'n = 10⁵', 'crash'] },
    { tag: 'CONCEPT', n: 'Shapes', h: 'The shape of the tree tells you the cost',
      p: ['Draw which calls a call makes. **Linear**: one call with n − 1, depth n, O(n). **Halving**: one call with n/2, depth log n; binary search, fast power. **Divide and conquer**: two calls with n/2, depth log n, n leaves; merge sort. **Branching**: two or more calls with n − 1, depth n, but 2ⁿ calls; subsets, naive Fibonacci.',
        'The memory follows the **depth**, not the number of calls, since finished calls have left the stack. Naive `fib(40)` makes over 300 million calls but never uses more than 40 frames. The time follows the number of calls times the work per call. If an interviewer asks for both, this distinction is what they are listening for.'],
      table: [['Shape', 'Calls', 'Depth', 'Example'], ['f(n − 1)', 'n', 'n', 'factorial, list'], ['f(n / 2)', 'log n', 'log n', 'binary search, power'], ['2 · f(n / 2)', '2n', 'log n', 'merge sort, tree'], ['2 · f(n − 1)', '2ⁿ', 'n', 'subsets, Hanoi'], ['f(n − 1) + f(n − 2)', '1.6ⁿ', 'n', 'naive Fibonacci'], ['n · f(n − 1)', 'n!', 'n', 'permutations']],
      c: ['key', 'Time = all calls. Stack = the longest path.'], on: ['small'], note: 'time: nodes of the recursion tree   ·   memory: its height', m: ['height', 'nodes', 'nodes × work'] },
    { tag: 'CASE', n: 'Power', h: 'Pow(x, n): halve instead of reducing by one',
      p: ['xⁿ = x · xⁿ⁻¹ is right, but with n = 2 000 000 000 it is hopeless: depth and time. Better: xⁿ = (x^(n/2))², and with odd n one more factor x. 31 calls suffice. Important: compute the half **once** and store it in a variable. `pow(x, n / 2) * pow(x, n / 2)` makes two calls each time, and you are back at O(n).',
        'Negative exponents: `1 / pow(x, -n)`, but `-Integer.MIN_VALUE` is MIN_VALUE again; so convert n to `long` first. This task (LeetCode 50) is on your list since it contains three typical traps in ten lines: the double call, the odd exponent, and the overflow when negating. The iterative version with bits was shown in “Number Questions”.'],
      c: ['warn', 'Store the half: `double h = pow(x, n / 2); return h * h * …`. Calling twice destroys the gain.'], on: ['small', 'comb'], o: { mem: { c: ['pow(2, 10)', 'pow(2, 5)', 'pow(2, 2)', 'pow(2, 1)', 'pow(2, 0) = 1'], hl: [4] } }, note: 'long N = n;   if (N < 0) return 1 / pow(x, -N);   double h = pow(x, N / 2);   return N % 2 == 0 ? h * h : h * h * x;', m: ['4', '5', 'O(log n)'] },
    { tag: 'CASE', n: 'Hanoi', h: 'Towers of Hanoi: trust in its purest form',
      p: ['Move n discs from A to C, one at a time, never a larger one onto a smaller. Try to plan it step by step, and you are lost with four discs. Recursively it is three lines: move the upper n − 1 from A to B (**trust**), move the largest from A to C, move the n − 1 from B to C. The base case is n = 0: nothing to do.',
        'The number of moves: M(n) = 2 · M(n − 1) + 1 = 2ⁿ − 1. Seven discs need 127 moves, 64 discs would take 585 billion years at one move per second. The exponential cost is not a weakness of the algorithm here, since the shortest solution is that long. That is the difference to Fibonacci, where the exponential part is avoidable repetition.'],
      c: ['tip', 'Do not follow the sub-towers. Only check that the three lines together are right.'], on: ['trust', 'comb'], o: { mem: { l: 'n = 3', c: ['A→C', 'A→B', 'C→B', 'A→C (largest)', 'B→A', 'B→C', 'A→C'], hl: [3] } }, note: 'hanoi(n - 1, from, to, via);   move(from, to);   hanoi(n - 1, via, from, to);', m: ['3', '15', '7 moves'] },
    { tag: 'SOLUTION', n: 'Memoisation', h: 'Repeated work: write down the answer',
      p: ['Naive `fib(n)` computes `fib(n − 2)` twice, `fib(n − 3)` three times, and so on. There are only n **different** questions, but exponentially many calls. Remember each answer in an array or map: before computing, look it up; before returning, store it. Then every question is answered once: O(n) time, O(n) memory.',
        'Memoisation is possible if the result depends only on the parameters, and useful if the same parameters return. That is the entrance to **dynamic programming**: “climbing stairs”, “coin change”, “edit distance” begin as recursion with memo and are then written bottom-up as a loop over a table. A trap in Java: `map.computeIfAbsent(n, k -> fib(k - 1) + …)` with a `HashMap` throws a `ConcurrentModificationException`, because the map is changed inside the function. Use get and put.'],
      c: ['key', 'Few different questions, many calls → memoise. Cost = different questions × work.'], on: ['trust', 'comb'], o: { mem: { l: 'MEMO', c: ['fib(1) = 1', 'fib(2) = 1', 'fib(3) = 2', 'fib(4) = 3', 'fib(5) = 5'], hl: [4] } }, note: 'if (memo[n] != 0) return memo[n];   return memo[n] = fib(n - 1) + fib(n - 2);', m: ['n', '2n − 1', 'O(n)'] },
    { tag: 'CONCEPT', n: 'Helper method', h: 'Extra parameters: index and accumulator',
      p: ['The method the interviewer asks for often has the wrong signature for recursion. So write a private **helper** with additional parameters: an index instead of a copied partial array, borders lo and hi, or an accumulator with the result so far. The public method checks the input and starts the helper.',
        'Never copy the input at each level: `sum(Arrays.copyOfRange(a, 1, a.length))` and `s.substring(1)` cost O(n) per call and make O(n) into **O(n²)**. An index costs nothing. An accumulator moves the work to the way down: `sum(i + 1, acc + a[i])`. This is tail recursion and can be rewritten mechanically as a loop, because after the call nothing is left to do.'],
      c: ['warn', '`substring(1)` in each call: O(n²) time. Pass an index.'], on: ['small', 'comb'], o: { mem: { l: 'isPal(“level”, l, r)', c: ['(0, 4) l = l', '(1, 3) e = e', '(2, 2) → true'], hl: [2] } }, note: 'boolean isPal(String s) { return isPal(s, 0, s.length() - 1); }', m: ['n / 2', 'n / 2', 'O(n)'] },
    { tag: 'CASE', n: 'Subsets', h: 'Subsets: each element, yes or no',
      p: ['All subsets of {1, 2, 3}: for each element there are two decisions, take it or leave it. So two calls per level and 2ⁿ leaves. The current selection is **one shared list**: add, call, remove again. This undoing is called *backtracking*, and the next module has a whole lesson about it.',
        'Here you see the consequence of “objects exist once”: at a leaf you must store a **copy** (`new ArrayList<>(cur)`). If you store `cur` itself, all entries in the result are the same list, and at the end it is empty. Whoever has understood frames and heap makes this mistake only once. The output alone costs O(n · 2ⁿ), so no algorithm can be faster.'],
      c: ['warn', '`out.add(new ArrayList<>(cur))`, not `out.add(cur)`: all frames share one list.'], on: ['small', 'trust'], o: { mem: { l: 'DECISIONS FOR {1, 2}', c: ['take 1, take 2 → [1, 2]', 'take 1, leave 2 → [1]', 'leave 1, take 2 → [2]', 'leave both → []'], hl: [0, 1, 2, 3] } }, note: 'cur.add(a[i]); go(i + 1); cur.removeLast(); go(i + 1);', m: ['n', '2ⁿ⁺¹ − 1', 'O(n · 2ⁿ)'] },
    { tag: 'CASE', n: 'Nested data', h: 'Nested data: recursion follows the type',
      p: ['A JSON value is a number, a text, a list of values or an object of values. The **type definition** is recursive, and the method follows it: one case per kind, a recursive call wherever the type mentions itself. In modern Java that is a sealed interface with records and a `switch` with patterns. The compiler then checks that no case is missing.',
        'Flattening nested lists, the depth of a structure, summing a folder: all the same form. The depth here is the depth of the **nesting**, usually small, so the stack is no concern. But beware of data from outside: a request with 100 000 opening brackets can bring down a recursive parser. Good libraries limit the depth; Jackson does so at 500 levels. And with references that may form a cycle, remember the visited objects.'],
      c: ['key', 'Recursive type → recursive method, one case per kind.'], on: ['base', 'small', 'comb'], o: { mem: { l: '[1, [2, [3, 4]], 5]', c: ['1', '[2, …]', '[3, 4]', '5', 'sum 15, depth 3'], hl: [4] } }, note: 'case Num n -> n.value();   case Arr a -> a.items().stream().mapToInt(Nested::sum).sum();', m: ['nesting', 'nodes', 'O(nodes)'] },
    { tag: 'SOLUTION', n: 'To a loop', h: 'From recursion to a loop: three ways',
      p: ['**Tail recursion** (nothing after the call): replace the parameters by variables and the call by the next round of a `while`. **Bottom-up**: if you know the order of the subproblems, start with the base case and fill a table; that is dynamic programming. **Explicit stack**: put what the frame would hold into an `ArrayDeque`; on the heap there is room for millions of entries.',
        'For a preorder traversal the explicit stack is easy: pop a node, process it, push its children (right one first). For postorder you must additionally remember how far a node has been processed. That shows what the call stack does for you. So the rule: recursion as long as the depth is certainly small, otherwise a loop. In interviews: “I write it recursively; if the depth could be large, I would use an explicit stack.”'],
      c: ['tip', 'Tail call → while. Known order → table. Everything else → ArrayDeque.'], on: ['base', 'comb'], o: { mem: { l: 'EXPLICIT STACK (HEAP)', c: ['root', 'right, left', 'right, left.right, left.left', '…'], hl: [2] } }, note: 'while (!st.isEmpty()) { Node n = st.pop(); visit(n); if (n.right != null) st.push(n.right); if (n.left != null) st.push(n.left); }', m: ['heap', 'same', 'no limit'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'Exercises, and the questions behind them',
      p: ['Write each of these in under five minutes: sum and maximum of an array, reverse a string, palindrome, power, count digits, binary search, merge two lists, Hanoi, flatten a nested list, all subsets. Say the contract sentence before each. ★ marks your revision list.',
        'Typical questions: “What happens in memory?” (frames, depth), “What does it cost?” (nodes and height of the tree), “When does it fail?” (depth, missing base case), “Can you do it without recursion?” (loop or explicit stack), “Does Java optimise tail calls?” (no). With these answers you are prepared for trees and backtracking.'],
      table: [['Problem', 'Shape'], ['50 Pow(x, n) ★', 'halving'], ['509 Fibonacci, 70 Climbing Stairs', 'memo, then two variables'], ['21 / 206 Merge, Reverse List', 'linear, watch the depth'], ['394 Decode String ★', 'nested text'], ['341 Flatten Nested List', 'nested type'], ['78 Subsets ★, 17 Letter Combinations ★', 'branching'], ['779 K-th Symbol in Grammar', 'halving the index'], ['241 Different Ways to Add Parentheses', 'split at each operator'], ['Tower of Hanoi, Josephus', 'trust']],
      c: ['key', 'Contract, base case, smaller problem, combine, cost: five sentences per task.'], on: ['base', 'small', 'trust', 'comb'], note: '“f(n) returns … for n = 0 it is … otherwise I use f(n − 1) and …”', m: ['say it', 'say it', 'say it'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recursion on one page',
      p: ['Think from the contract, not from the sequence of calls. Make sure that every call comes closer to the base case. And look at the tree: its nodes are the time, its height is the stack.',
        'With this you have all the foundations: counting, hashing, pointers, windows, prefixes, binary search, sorting, lists, stacks and recursion. The next module uses them on trees, heaps, graphs and dynamic programming.'],
      table: [['Check', 'Question'], ['Base case', 'Is every small input caught (0, empty, negative)?'], ['Progress', 'Is each call strictly smaller?'], ['Contract', 'What exactly does the method return?'], ['Copies', 'Index instead of `substring` / `copyOfRange`?'], ['Repetition', 'Same parameters several times → memo'], ['Shared objects', 'Undo changes, store copies'], ['Depth', 'More than a few thousand → loop or explicit stack']],
      c: ['key', 'Base case · progress · trust · combine.'], on: ['base', 'small', 'trust', 'comb'], note: 'time = nodes × work   ·   memory = height', m: ['height', 'nodes', 'both'] },
  ],
  code: { title: 'JAVA', name: 'CallStack.java', note: 'Before and after the call, factorial, Hanoi. Watch the frames in the visualizer.', src: `public class CallStack {
    static void downAndUp(int n) {
        if (n == 0) return;
        System.out.print(n + " ");            // on the way down
        downAndUp(n - 1);
        System.out.print(n + " ");            // on the way back
    }
    static int fact(int n) {
        if (n <= 1) return 1;
        return n * fact(n - 1);
    }
    static int moves = 0;

    static void hanoi(int n, char from, char via, char to) {
        if (n == 0) return;
        hanoi(n - 1, from, to, via);
        moves++;
        System.out.print(from + "→" + to + " ");
        hanoi(n - 1, via, from, to);
    }
    public static void main(String[] args) {
        downAndUp(3);
        System.out.println();
        System.out.println(fact(5));
        hanoi(3, 'A', 'B', 'C');
        System.out.println("(" + moves + " moves)");
    }
}
`, out: `3 2 1 1 2 3 
120
A→C A→B C→B A→C B→A B→C A→C (7 moves)` },
  codes: [{ title: 'JAVA', name: 'CountCalls.java', noviz: true, note: 'The cost of a bad shape: calls with and without memo, power with one and with two calls.', src: `import java.util.*;

public class CountCalls {
    static long calls;

    static long fib(int n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }

    static long memo(int n, long[] known) {
        calls++;
        if (n < 2) return n;
        if (known[n] != 0) return known[n];
        return known[n] = memo(n - 1, known) + memo(n - 2, known);
    }
    static double power(double x, long n) {
        calls++;
        if (n < 0) return 1 / power(x, -n);
        if (n == 0) return 1;
        double half = power(x, n / 2);                  // once!
        return n % 2 == 0 ? half * half : half * half * x;
    }
    static double twoCalls(double x, long n) {
        calls++;
        if (n == 0) return 1;
        return twoCalls(x, n / 2) * twoCalls(x, n / 2) * (n % 2 == 0 ? 1 : x);
    }
    static void subsets(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
        if (i == a.length) { out.add(new ArrayList<>(cur)); return; }     // a copy
        cur.add(a[i]);
        subsets(a, i + 1, cur, out);
        cur.removeLast();
        subsets(a, i + 1, cur, out);
    }
    public static void main(String[] args) {
        calls = 0;
        System.out.println("fib(30)  " + fib(30) + "  calls " + calls);
        calls = 0;
        System.out.println("memo(30) " + memo(30, new long[31]) + "  calls " + calls);
        System.out.println("memo(90) " + memo(90, new long[91]));
        calls = 0;
        System.out.println("2^10 = " + power(2, 10) + "  calls " + calls);
        calls = 0;
        System.out.println("2^10 = " + twoCalls(2, 10) + "  calls " + calls + " (two calls per level)");
        System.out.println("2^-2 = " + power(2, -2) + ", 1^MIN = " + power(1, Integer.MIN_VALUE));
        List<List<Integer>> out = new ArrayList<>();
        subsets(new int[]{1, 2, 3}, 0, new ArrayList<>(), out);
        System.out.println(out);
        Map<Integer, Long> map = new HashMap<>();
        try {
            System.out.println(viaCompute(20, map));
        } catch (ConcurrentModificationException e) {
            System.out.println("computeIfAbsent inside computeIfAbsent: " + e.getClass().getSimpleName());
        }
    }
    static long viaCompute(int n, Map<Integer, Long> m) {
        return n < 2 ? n : m.computeIfAbsent(n, k -> viaCompute(k - 1, m) + viaCompute(k - 2, m));
    }
}
`, out: `fib(30)  832040  calls 2692537
memo(30) 832040  calls 59
memo(90) 2880067194370816120
2^10 = 1024.0  calls 5
2^10 = 1024.0  calls 31 (two calls per level)
2^-2 = 0.25, 1^MIN = 1.0
[[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]
computeIfAbsent inside computeIfAbsent: ConcurrentModificationException` },
  { title: 'JAVA', name: 'NestedAndDeep.java', noviz: true, local: 'Provokes a StackOverflowError, which the browser JVM cannot catch.', note: 'A recursive type with a recursive method, a recursion that is too deep, and the same work with an explicit stack.', src: `import java.util.*;

public class NestedAndDeep {
    sealed interface Value permits Num, Arr {}
    record Num(int value) implements Value {}
    record Arr(List<Value> items) implements Value {}

    static Value num(int v) { return new Num(v); }
    static Value arr(Value... v) { return new Arr(List.of(v)); }

    static int sum(Value v) {
        return switch (v) {
            case Num n -> n.value();
            case Arr a -> a.items().stream().mapToInt(NestedAndDeep::sum).sum();
        };
    }
    static int depth(Value v) {
        return switch (v) {
            case Num n -> 0;
            case Arr a -> 1 + a.items().stream().mapToInt(NestedAndDeep::depth).max().orElse(0);
        };
    }
    static int depthWithLoop(Value root) {
        record Todo(Value v, int level) {}
        Deque<Todo> st = new ArrayDeque<>(List.of(new Todo(root, 0)));
        int best = 0;
        while (!st.isEmpty()) {
            Todo t = st.pop();
            if (t.v() instanceof Arr a) {
                best = Math.max(best, t.level() + 1);
                for (Value x : a.items()) st.push(new Todo(x, t.level() + 1));
            }
        }
        return best;
    }
    public static void main(String[] args) {
        Value v = arr(num(1), arr(num(2), arr(num(3), num(4))), num(5));
        System.out.println("sum " + sum(v) + ", depth " + depth(v) + " = " + depthWithLoop(v));
        Value deep = num(7);
        for (int i = 0; i < 300_000; i++) deep = arr(deep);
        try {
            System.out.println(depth(deep));
        } catch (StackOverflowError e) {
            System.out.println("recursive: StackOverflowError");
        }
        System.out.println("explicit stack: " + depthWithLoop(deep));
    }
}
`, out: `sum 15, depth 3 = 3
recursive: StackOverflowError
explicit stack: 300000` }],
  quiz: [['What determines the memory a recursion needs on the stack?', ['The number of all calls', 'The greatest depth', 'The size of the result'], 1, 'Finished calls have already left the stack.'], ['Why is `pow(x, n/2) * pow(x, n/2)` no better than n multiplications?', ['It makes about 2n calls', 'Division is slow', 'It overflows'], 0, 'Two calls per level cancel the halving. Store the half in a variable.'], ['Why must a subset be copied when it is added to the result?', ['Lists are immutable', 'For the right order', 'All frames share the same list object'], 2, 'Without the copy all entries refer to the same list, which is empty at the end.']],
  cheat: ['Contract sentence → base case → smaller problem → combine.', 'Before the call: way down; after it: way back.', 'Time = nodes of the tree × work; stack = height.', 'Halving: compute the half once.', 'Same parameters again → memo with get and put (no computeIfAbsent).', 'Pass an index, not `substring` or `copyOfRange`.', 'Shared list: add, call, removeLast; store copies.', 'Java has no tail-call optimisation: deep recursion → loop or `ArrayDeque`.'],
}),
};
