export default {
'big-o': [
  ['m', 'Which class describes 5n² + 100n + 7?', ['O(n)', 'O(5n²)', 'O(n³)', 'O(n²)'], 3, 'Keep the fastest-growing term and drop its constant factor.'],
  ['m', 'n doubles and the step count becomes four times as large. Which class is likely?', ['O(n)', 'O(n log n)', 'O(2ⁿ)', 'O(n²)'], 3, '(2n)² = 4n². For O(2ⁿ) the count would be squared.'],
  ['m', 'n doubles and the step count grows by exactly one. Which class is it?', ['O(1)', 'O(n)', 'O(√n)', 'O(log n)'], 3, 'log₂(2n) = log₂ n + 1.'],
  ['m', 'What does Θ(g) say that O(g) does not?', ['It is also a lower bound, so the growth is exact', 'It is about the best case', 'It includes the constants', 'It is about memory'], 0, 'Θ is upper and lower bound together. O alone is only an upper bound.'],
  ['m', 'Which statement about a linear loop is formally true?', ['It is O(n²)', 'It is Θ(n²)', 'It is Ω(n²)', 'It is O(log n)'], 0, 'O is an upper bound, so n is also O(n²). It is just not a tight statement.'],
  ['m', 'How many rounds does the inner statement of `for i in 0..n-1, for j in i+1..n-1` run for n = 100?', ['10 000', '5050', '99', '4950'], 3, 'n(n − 1)/2 = 100 · 99 / 2 = 4950.'],
  ['m', 'What is the total work n + n/2 + n/4 + … + 1?', ['O(n log n)', 'O(log n)', 'O(n²)', 'O(n)'], 3, 'The sum stays below 2n.'],
  ['m', 'Which operation is O(n) for an `ArrayList`?', ['`get(i)`', '`size()`', '`remove(0)`', '`set(i, x)`'], 2, 'All following elements move one slot to the left.'],
  ['m', 'What is the cost of `s.substring(a, b)` since Java 7u6?', ['O(1), it shares the array', 'O(b − a), it copies the characters', 'O(log n)', 'O(n²)'], 1, 'Older versions shared the backing array. Since 7u6 the characters are copied.'],
  ['m', 'What is the cost of `list.subList(a, b)` on an `ArrayList`?', ['O(1), it is a view', 'O(b − a), it copies', 'O(n)', 'O(log n)'], 0, 'A subList refers to the original list and copies nothing.'],
  ['m', 'A loop over n elements calls `list.contains(x)` on a list of up to n elements. What is the total cost?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], 2, 'contains is a linear search, executed n times.'],
  ['m', 'What is the difference between amortised and average cost?', ['None', 'Amortised is a guarantee over a sequence of calls, average assumes something about the input', 'Amortised is about memory only', 'Average cost is always higher'], 1, 'Amortised analysis needs no probability. Average case does.'],
  ['m', 'An array grows by 10 slots each time it is full. What does one `add` cost on average over n adds?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'There are n/10 copies of average length n/2, which is n²/20 in total, so O(n) per add.'],
  ['m', 'Which recurrence belongs to merge sort?', ['T(n) = T(n/2) + O(1)', 'T(n) = 2T(n/2) + O(n)', 'T(n) = T(n − 1) + O(1)', 'T(n) = 2T(n − 1) + O(1)'], 1, 'Two halves plus a linear merge give O(n log n).'],
  ['m', 'What is T(n) = T(n/2) + O(n)?', ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], 0, 'n + n/2 + n/4 + … is below 2n. Quickselect behaves like this on average.'],
  ['m', 'How much auxiliary memory does a recursive traversal of a balanced tree with n nodes use?', ['O(1)', 'O(log n)', 'O(n log n)', 'O(n²)'], 1, 'The stack is as deep as the tree, which is about log₂ n when it is balanced.'],
  ['m', 'A task says n ≤ 200 000 with a time limit of about one second. Which complexity should you aim for?', ['O(n²)', 'O(2ⁿ)', 'O(n log n)', 'O(n³)'], 2, 'n² would be 4 · 10¹⁰ steps. n log n is about 3.5 million.'],
  ['m', 'A task says n ≤ 20. What does this limit hint at?', ['Trying all subsets', 'A formula', 'Only O(log n) works', 'A hash map is required'], 0, '2²⁰ is about a million, so exponential search is affordable.'],
  ['m', 'Every one of n orders is compared with every one of m customers. What is the complexity?', ['O(n²)', 'O(n + m)', 'O(n · m)', 'O(m²)'], 2, 'Different inputs need different letters. n² would only be right for n = m.'],
  ['m', 'Why do library sorts use insertion sort for short ranges although it is O(n²)?', ['It is O(n) for all short arrays', 'Its constant factor is small, and Big O says nothing about small n', 'It needs no comparisons', 'It is required for stability of quicksort'], 1, 'The dropped constants decide for a few dozen elements.'],
  ['o', `int c = 0;
for (int i = 0; i < 10; i++)
    for (int j = i + 1; j < 10; j++) c++;
System.out.println(c);`, ['100', '55', '45', '90'], 2, 'n(n − 1)/2 = 45. With j = i it would be 55.'],
  ['o', `int c = 0;
for (int i = 1; i <= 100; i *= 2) c++;
System.out.println(c);`, ['7', '100', '6', '50'], 0, 'i is 1, 2, 4, 8, 16, 32, 64: seven rounds. 128 is too large.'],
  ['o', `int c = 0;
for (int k = 64; k > 0; k /= 2)
    for (int i = 0; i < k; i++) c++;
System.out.println(c);`, ['448', '64', '384', '127'], 3, '64 + 32 + 16 + 8 + 4 + 2 + 1 = 127, just under 2n.'],
  ['o', `static int calls = 0;
static int fib(int n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
fib(5);
System.out.println(calls);`, ['5', '15', '9', '32'], 1, 'fib(5) makes 1 + calls(4) + calls(3) = 1 + 9 + 5 = 15 calls.'],
  ['o', `int c = 0;
for (int i = 0; i < 6; i++) c++;
for (int i = 0; i < 6; i++) c++;
for (int i = 0; i < 6; i++)
    for (int j = 0; j < 3; j++) c++;
System.out.println(c);`, ['30', '18', '216', '48'], 0, '6 + 6 + 6 · 3 = 30. Loops after each other add, nested ones multiply.'],
  ['o', `int c = 0;
int n = 100;
while (n > 0) { n -= 25; c++; }
int m = 100;
while (m > 0) { m /= 4; c += 10; }
System.out.println(c);`, ['8', '24', '34', '44'], 3, 'Subtracting 25: 4 rounds. Dividing by 4: 100, 25, 6, 1, so 4 rounds of 10.'],
  ['o', `static int steps = 0;
static int f(int n) { steps++; if (n == 0) return 0; return f(n - 1) + f(n - 1); }
f(4);
System.out.println(steps);`, ['16', '31', '8', '5'], 1, '1 + 2 + 4 + 8 + 16 = 31: two calls per level, so O(2ⁿ).'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(0, 1, 2, 3, 4));
int moved = 0;
while (!list.isEmpty()) {
    moved += list.size() - 1;
    list.remove(0);
}
System.out.println(moved);`, ['5', '10', '15', '4'], 1, '4 + 3 + 2 + 1 + 0 = 10 shifted elements: quadratic in total.'],
  ['o', `int capacity = 10, copies = 0;
for (int size = 0; size < 40; size++) {
    if (size == capacity) { copies += size; capacity += capacity >> 1; }
}
System.out.println(capacity + " " + copies);`, ['40 40', '45 47', '49 80', '80 30'], 2, 'Capacities 10, 15, 22, 33, 49; copied 10 + 15 + 22 + 33 = 80.'],
  ['o', `int n = 1_000_000, c = 0;
for (long i = 1; i * i <= n; i++) c++;
System.out.println(c);`, ['1000000', '500000', '20', '1000'], 3, 'The loop runs to √n: O(√n), which is far more than log n.'],
  ['o', `String s = "";
int copied = 0;
for (int i = 0; i < 5; i++) {
    copied += s.length();
    s += "x";
}
System.out.println(s.length() + " " + copied);`, ['5 10', '5 5', '5 0', '10 5'], 0, 'Each += copies the old text: 0 + 1 + 2 + 3 + 4 = 10 characters.'],
  ['o', `int c = 0;
for (int i = 0; i < 8; i++)
    for (int j = 8; j > 1; j /= 2) c++;
System.out.println(c);`, ['64', '32', '24', '16'], 2, 'The inner loop runs three times (8, 4, 2): n log₂ n = 8 · 3.'],
  ['t', 'What does Big O mean, and why do we drop constants?', 'Big O describes how the number of steps (or the memory) grows with the input size n. Formally f is O(g) if f(n) ≤ c · g(n) for a constant c and all sufficiently large n. It is an upper bound on growth, not a time in seconds.\nConstants depend on the machine, the compiler and what you count as a step, so they say little about the algorithm. For large n the fastest-growing term dominates: with 5n² + 100n the linear part is 0.2 % at n = 10 000. For small n the constants can still decide, which is why library sorts switch to insertion sort for short ranges.'],
  ['t', 'Explain the difference between worst case, average case and amortised cost with Java examples.', 'Worst case is the most expensive input: `HashMap.get` with all keys in one bucket is O(log n) thanks to tree bins, or O(n) if the bucket is still a list. The average case assumes something about the input, for example well-spread hash codes, and gives O(1).\nAmortised cost makes no assumption about the input. It averages over a sequence of calls: a single `ArrayList.add` can copy n references, but because the array grows by a factor of 1.5, n adds copy fewer than 3n references in total. So each add is O(1) amortised, guaranteed. If a single slow call matters, for instance for latency, set the initial capacity.'],
  ['t', 'How do you determine the complexity of a recursive method?', 'I draw the call tree and multiply the number of calls by the work per call, or add up the work level by level. Factorial makes n calls with constant work: O(n). Merge sort has log n levels, and each level merges n elements: O(n log n). Naive Fibonacci branches twice while the problem shrinks by only one or two: about 1.6ⁿ calls.\nFor halving recursions I know the recurrences by heart: T(n/2) + O(1) is O(log n), T(n/2) + O(n) is O(n), 2T(n/2) + O(1) is O(n), and 2T(n/2) + O(n) is O(n log n). The memory is the maximum depth of the stack, plus whatever each call allocates.'],
  ['t', 'Which Java calls are often the reason for an accidental O(n²)?', 'Linear calls inside a loop: `List.contains`, `indexOf`, `remove(Object)`, `add(0, x)` and `remove(0)` on an ArrayList, `LinkedList.get(i)`, string concatenation with `+=`, `substring` and `equals` on long strings, and `PriorityQueue.remove(Object)`.\nThe repairs are standard: a HashSet or HashMap for membership, an ArrayDeque for removing at the front, a StringBuilder for building text, an iterator or for-each loop for linked lists. When reviewing code I look at each library call within a loop and ask what it does inside. A single loop on the screen says nothing about the cost.'],
  ['t', 'Is an algorithm with a better Big O always faster in practice?', 'No. Big O is a statement about large n and ignores constant factors. For a handful of elements a linear scan over an array beats a hash map, because there is no hashing and no pointer chasing. Insertion sort beats merge sort up to a few dozen elements.\nAlso within the same class the differences are large: iterating over an `int[]` is often ten times faster than over a `LinkedList<Integer>`, since values lie side by side in the cache lines. So I select the class by Big O and expected n, and then measure candidates with JMH. For n in the millions a better class practically always wins.'],
  ['t', 'What is the space complexity of a recursive solution in Java, and what follows from it?', 'Each open call keeps a frame with its parameters and local variables, so the auxiliary memory is at least proportional to the maximum recursion depth. Recursively reversing a list of n nodes is O(n) memory although nothing is allocated. For a balanced tree the depth is only log n.\nJava has no tail-call optimisation, so even a tail-recursive method uses n frames. With the default stack a simple method typically fails after some ten thousand levels with a StackOverflowError. For input of unknown depth I therefore use a loop, or a recursion with an explicit ArrayDeque as the stack, which lives on the heap.'],
  ['t', 'How do you use the limits of a task to find the intended solution?', 'I assume about 10⁸ simple steps per second and test the candidate classes. For n up to 10⁵ or 10⁶, O(n²) is out, and O(n log n) or O(n) is expected: sorting, heap, hash map, two pointers, prefix sums. For n up to 5000, O(n²) is fine, which hints at two-dimensional dynamic programming. For n up to 20, all subsets are possible.\nFor values up to 10⁹ and more only logarithmic methods or formulas remain, such as binary search on the answer. If the task has no limits, I ask for the size of the input, because this question also shows that I think about scaling.'],
  ['t', 'Why is a loop whose range halves each round O(n) in total, although it has log n rounds?', 'Because the rounds are not equally expensive. If round one processes n elements, round two n/2, round three n/4 and so on, the total is n · (1 + 1/2 + 1/4 + …), and this geometric series stays below 2. So the total is below 2n: O(n). Multiplying log n rounds by the cost of the largest round gives only an upper bound that is too pessimistic.\nExamples are quickselect on average, building a heap bottom-up (by a similar sum), and all copies of a growing ArrayList read backwards. With merge sort it is different: every level again processes all n elements, and therefore the logarithm remains.'],
  ['t', 'An interviewer asks for the complexity of finding duplicates with a HashSet. Give a complete answer.', 'Time: n elements, each with one `add`, which is O(1) on average, so O(n) on average. In the worst case, with many keys colliding, a bucket becomes a tree and an operation costs O(log n) for comparable keys, so O(n log n). Computing the hash also counts: for strings of length k it is O(k) once, then it is cached.\nMemory: O(n) extra, and for Integer keys rather a lot, since each entry is a node object plus the boxed value. The alternative is to sort a copy and compare neighbours: O(n log n) time. If the input may be modified, sorting an `int[]` in place needs hardly any extra memory.'],
  ['t', 'What is the lower bound for comparison sorting, and how can counting sort be faster?', 'A comparison has two outcomes, so k comparisons distinguish at most 2ᵏ cases. There are n! possible orders of the input, so at least log₂(n!) comparisons are needed, which is about n log n. No sort that only compares elements can do better in the worst case; merge sort and heap sort reach this bound.\nCounting sort does not compare. It uses the value as an index and counts occurrences, so it runs in O(n + k) for values from a range of size k. This works only for integers (or keys that map to them) and pays only if k is not much larger than n. For exam marks from 0 to 100 it is ideal, for arbitrary `long` ids useless.'],
  ['c', 'Pairs without the double loop', 'Write `class Fast` with `static long equalPairs(int[] a)`: the number of index pairs i < j with `a[i] == a[j]`, in **O(n)** on average. The test uses 200 000 equal values, so the result needs a `long`.', `class Fast {
    static long equalPairs(int[] a) {
        int count = 0;
        for (int i = 0; i < a.length; i++)
            for (int j = i; j < a.length; j++) if (a[i] == a[j]) count++;
        return count;
    }
}`, `checkEq(4L, Fast.equalPairs(new int[]{1, 2, 1, 1, 2}), "three 1s and two 2s");
checkEq(0L, Fast.equalPairs(new int[]{1, 2, 3}), "no pairs");
checkEq(0L, Fast.equalPairs(new int[0]), "empty");
checkEq(1L, Fast.equalPairs(new int[]{-7, -7}), "one pair");
int[] big = new int[200_000];
checkEq(19_999_900_000L, Fast.equalPairs(big), "200 000 equal values");`, `class Fast {
    static long equalPairs(int[] a) {
        java.util.Map<Integer, Integer> seen = new java.util.HashMap<>();
        long pairs = 0;
        for (int x : a) {
            int before = seen.getOrDefault(x, 0);
            pairs += before;                 // the new element pairs up with every earlier equal one
            seen.put(x, before + 1);
        }
        return pairs;
    }
}`],
  ['c', 'A growing array', 'Write `class IntBag` with `void add(int x)`, `int get(int i)` (throws `IndexOutOfBoundsException` outside the size), `int size()` and `long copied()`: the number of elements copied while growing. Start with capacity 4 and **double** the capacity when full, so that the total stays below 2n.', `class IntBag {
    private int[] data = new int[4];
    private int size;
    void add(int x) { data = java.util.Arrays.copyOf(data, size + 1); data[size++] = x; }
    int get(int i) { return data[i]; }
    int size() { return size; }
    long copied() { return 0; }
}`, `IntBag b = new IntBag();
for (int i = 0; i < 4; i++) b.add(i * 10);
checkEq(0L, b.copied(), "capacity 4 is enough for four");
b.add(40);
checkEq(4L, b.copied(), "the fifth add copies four");
checkEq(5, b.size(), "size");
checkEq(30, b.get(3), "old value kept");
checkEq(40, b.get(4), "new value");
boolean thrown = false;
try { b.get(5); } catch (IndexOutOfBoundsException e) { thrown = true; }
check(thrown, "get(size) must throw, even inside the capacity");
for (int i = 5; i < 100_000; i++) b.add(i);
check(b.copied() > 0 && b.copied() < 200_000, "total copies below 2n");
checkEq(99_999, b.get(99_999), "last");`, `class IntBag {
    private int[] data = new int[4];
    private int size;
    private long copied;
    void add(int x) {
        if (size == data.length) {
            data = java.util.Arrays.copyOf(data, size * 2);
            copied += size;
        }
        data[size++] = x;
    }
    int get(int i) { return data[java.util.Objects.checkIndex(i, size)]; }
    int size() { return size; }
    long copied() { return copied; }
}`],
  ['c', 'From quadratic to linear', 'The method `common` returns the distinct values of `a` that also occur in `b`, in the order of their first occurrence in `a`. It is correct but O(n · m). Make it **O(n + m)** on average and keep the order. The test uses 150 000 elements each.', `import java.util.*;

class Common {
    static List<Integer> common(List<Integer> a, List<Integer> b) {
        List<Integer> out = new ArrayList<>();
        for (int x : a) if (b.contains(x) && !out.contains(x)) out.add(0, x);
        return out;
    }
}`, `checkEq(List.of(5, 1), Common.common(List.of(5, 3, 1, 5), List.of(1, 2, 5)), "order of a, distinct");
checkEq(List.of(), Common.common(List.of(), List.of(1)), "empty a");
checkEq(List.of(), Common.common(List.of(1), List.of()), "empty b");
List<Integer> x = new ArrayList<>(), y = new ArrayList<>();
for (int i = 0; i < 150_000; i++) { x.add(i); y.add(150_000 + i); }
y.add(149_999);
checkEq(List.of(149_999), Common.common(x, y), "large input");`, `import java.util.*;

class Common {
    static List<Integer> common(List<Integer> a, List<Integer> b) {
        Set<Integer> inB = new HashSet<>(b);
        Set<Integer> out = new LinkedHashSet<>();
        for (int x : a) if (inB.contains(x)) out.add(x);
        return new ArrayList<>(out);
    }
}`],
],
'arrays-hashing': [
  ['m', 'What is the bottleneck of the brute-force Two Sum that a map removes?', ['Reading the array', 'Adding two numbers', 'Creating the result array', 'Searching the rest of the array for one value'], 3, 'The inner loop is a linear search for target − a[i].'],
  ['m', 'What does the map store in the one-pass Two Sum?', ['value → index', 'index → value', 'sum → pair', 'value → count'], 0, 'You look up a value and need its index.'],
  ['m', 'What does `set.add(x)` return if x is already in the set?', ['x', '`true`', '`null`', '`false`'], 3, 'add reports whether the set changed.'],
  ['m', 'Which key groups “listen” and “silent” together?', ['The first letter', 'The hashCode of the word', 'The length and the last letter', 'The sorted letters'], 3, 'Sorted letters are a canonical form of an anagram group.'],
  ['m', 'Why is `int[]` a bad key for a `HashMap`?', ['equals and hashCode of arrays use identity', 'It is too large', 'Arrays cannot be hashed', 'It is not Comparable'], 0, 'Two arrays with equal content are different keys. Use a List, a record or a String.'],
  ['m', 'What is the worst-case cost of one `HashMap.get` with many colliding comparable keys in current Java?', ['O(1)', 'O(n log n)', 'O(n²)', 'O(log n)'], 3, 'Large buckets are red-black trees since Java 8.'],
  ['m', 'When is `new int[26]` preferable to a `HashMap<Character, Integer>`?', ['When the text contains only a to z', 'When the text is Unicode', 'When the counts exceed 127', 'Never, a map is always faster'], 0, 'A small known key range makes the array index a perfect hash.'],
  ['m', 'Which loop correctly finds the first unique character after counting into a `HashMap`?', ['Over the text again', 'Over the map entries', 'Over the map keys', 'Over the sorted text'], 0, 'A HashMap has no order, so the order must come from the text.'],
  ['m', 'What makes Longest Consecutive Sequence O(n) although it has a nested loop?', ['The set is sorted', 'The inner loop is limited to 26', 'The JIT unrolls it', 'Counting starts only at values without a predecessor'], 3, 'Each number is counted in exactly one run.'],
  ['m', 'What range must contain the first missing positive of n numbers?', ['1 … n + 1', '0 … n', '1 … max', 'n … 2n'], 0, 'If 1 to n are all present, the answer is n + 1.'],
  ['m', 'In First Missing Positive, which loop condition can run forever on `{1, 1}`?', ['`a[a[i] - 1] != a[i]`', '`a[i] <= n`', '`a[i] != i + 1`', '`a[i] > 0`'], 2, 'The second 1 is never at its own slot, and it would be swapped with an equal value endlessly.'],
  ['m', 'What does Boyer–Moore voting return for `{1, 2, 3}` without a verification pass?', ['Nothing', '1', '3, although it is no majority', 'An exception'], 2, 'The candidate is only correct if a majority exists.'],
  ['m', 'Which tool answers “the largest value ≤ x” efficiently?', ['`HashSet`', '`HashMap`', '`TreeSet.floor`', '`int[26]`'], 2, 'Questions about order need a sorted structure.'],
  ['m', 'What is the first step of Next Permutation?', ['Sort the array', 'Swap first and last', 'Find the maximum', 'From the right, find the first element smaller than its successor'], 3, 'The tail after this pivot is descending, so it has no larger arrangement.'],
  ['m', 'How can a square matrix be rotated clockwise in place?', ['Reverse all rows only', 'Transpose, then reverse each row', 'Transpose twice', 'Sort each column'], 1, 'Transposing mirrors on the diagonal; reversing each row completes the turn.'],
  ['m', 'What does `map.computeIfAbsent(k, x -> new ArrayList<>())` return if k is present?', ['`null`', 'A new list', 'The existing value', 'The key'], 2, 'That is why `.add(…)` can be chained directly.'],
  ['m', 'Which is the usual cost of Group Anagrams with n words of length k and sorted keys?', ['O(n · k log k)', 'O(n log n)', 'O(n²)', 'O(k²)'], 0, 'Each word is sorted in k log k.'],
  ['m', 'Encode and Decode Strings: why is a separator such as `,` alone not enough?', ['It is slow', 'The strings may contain the separator', 'Commas are not allowed in Java', 'It needs a map'], 1, 'A length prefix such as `4#word` is unambiguous for any content.'],
  ['m', 'Why should the loop in Longest Consecutive Sequence run over the set, not the array?', ['Arrays cannot be iterated', 'Repeated start values would repeat the counting', 'The set is ordered', 'It saves memory'], 1, 'With many copies of the start value the count would be done again and again.'],
  ['m', 'You need O(1) extra memory and may change the input. What detects duplicates in an `int[]`?', ['A HashSet', 'A HashMap', 'Sorting and comparing neighbours', 'A TreeSet'], 2, 'O(n log n) time, but no extra table.'],
  ['o', `Set<Integer> seen = new HashSet<>();
int dup = 0;
for (int x : new int[]{4, 2, 4, 4, 1}) if (!seen.add(x)) dup++;
System.out.println(dup + " " + seen.size());`, ['1 3', '2 3', '3 5', '2 5'], 1, 'The second and third 4 return false; three distinct values remain.'],
  ['o', `Map<Integer, Integer> m = new HashMap<>();
for (int i = 0; i < 200; i++) { m.merge(1, 1, Integer::sum); m.merge(2, 1, Integer::sum); }
System.out.println((m.get(1) == m.get(2)) + " " + m.get(1).equals(m.get(2)));`, ['true true', 'false false', 'true false', 'false true'], 3, 'Both are 200, but above 127 they are different Integer objects.'],
  ['o', `int[] a = {3, 2, 4};
Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < a.length; i++) {
    seen.put(a[i], i);
    Integer j = seen.get(6 - a[i]);
    if (j != null) { System.out.println(j + " " + i); break; }
}`, ['0 0', '1 2', '0 2', '2 1'], 0, 'Stored before the lookup: 3 finds itself as the complement of 3.'],
  ['o', `int[] count = new int[26];
for (char c : "banana".toCharArray()) count[c - 'a']++;
System.out.println(count[0] + " " + count[1] + " " + count['n' - 'a']);`, ['1 3 2', '3 1 2', '3 2 1', '0 3 2'], 1, 'a occurs three times, b once, n twice.'],
  ['o', `Map<String, List<String>> g = new TreeMap<>();
for (String w : List.of("eat", "tan", "ate")) {
    char[] k = w.toCharArray();
    Arrays.sort(k);
    g.computeIfAbsent(new String(k), x -> new ArrayList<>()).add(w);
}
System.out.println(g);`, ['{eat=[eat, ate], tan=[tan]}', '{aet=[eat, ate], ant=[tan]}', '{ant=[tan], aet=[eat, ate]}', '{aet=[ate], ant=[tan]}'], 1, 'The TreeMap sorts the keys, and aet comes before ant.'],
  ['o', `Set<List<Integer>> a = new HashSet<>();
a.add(List.of(1, 2));
a.add(Arrays.asList(1, 2));
Set<int[]> b = new HashSet<>();
b.add(new int[]{1, 2});
b.add(new int[]{1, 2});
System.out.println(a.size() + " " + b.size());`, ['2 2', '1 1', '2 1', '1 2'], 3, 'Lists compare by content, arrays by identity.'],
  ['o', `int candidate = 0, count = 0;
for (int x : new int[]{5, 5, 1, 1, 1, 2, 2}) {
    if (count == 0) candidate = x;
    count += x == candidate ? 1 : -1;
}
System.out.println(candidate + " " + count);`, ['1 1', '5 0', '2 1', '1 3'], 2, '5,5 is cancelled by 1,1; then 1 is cancelled by 2; the last 2 remains. It is no majority.'],
  ['o', `Map<Character, Integer> last = new HashMap<>();
String s = "abcab";
for (int i = 0; i < s.length(); i++) last.put(s.charAt(i), i);
System.out.println(last.get('a') + " " + last.get('c') + " " + last.get('z'));`, ['0 2 0', '3 2 null', '0 2 null', '3 2 -1'], 1, 'put overwrites, so the last index stays. A missing key gives null.'],
  ['o', `Set<Integer> s = new HashSet<>(List.of(1, 2, 3, 10, 11, 20));
int starts = 0;
for (int x : s) if (!s.contains(x - 1)) starts++;
System.out.println(starts);`, ['1', '6', '3', '2'], 2, 'The runs start at 1, 10 and 20.'],
  ['o', `int[] a = {1, 5, 4, 3};
int p = a.length - 2;
while (p >= 0 && a[p] >= a[p + 1]) p--;
int q = a.length - 1;
while (a[q] <= a[p]) q--;
System.out.println(p + " " + q);`, ['0 3', '1 3', '0 1', '2 3'], 0, 'The tail 5 4 3 is descending, so the pivot is index 0; the last larger element is the 3 at index 3.'],
  ['o', `Map<Integer, Integer> m = new HashMap<>();
m.put(7, 0);
m.putIfAbsent(7, 1);
m.put(8, 2);
m.merge(8, 5, Math::max);
System.out.println(m.get(7) + " " + m.get(8));`, ['1 5', '0 5', '0 2', '1 7'], 1, 'putIfAbsent keeps the first index; merge with max stores 5.'],
  ['o', `String s = "aab", t = "abb";
int[] c = new int[128];
for (char x : s.toCharArray()) c[x]++;
String r = "anagram";
for (char x : t.toCharArray()) if (--c[x] < 0) { r = "no, at " + x; break; }
System.out.println(r);`, ['anagram', 'no, at a', 'no, at b', 'An ArrayIndexOutOfBoundsException'], 2, 'The second b drops its counter to −1.'],
  ['t', 'Explain your solution for Two Sum from brute force to optimum.', 'The brute force checks all pairs: O(n²) time, O(1) memory. For each element it searches one particular partner, target − a[i], and this search is the bottleneck. I replace it by a HashMap from value to index and pass through the array once: look up the partner; if it exists, return both indices, otherwise store the current element.\nThe lookup comes before the store, so that an element cannot pair with itself, and duplicates such as {3, 3} work. Cost: O(n) time on average and O(n) memory. If the array is sorted, two pointers do it with O(1) memory. I would ask whether exactly one solution exists and what to return if there is none.'],
  ['t', 'What does “O(1) on average” mean for a HashMap, and when does it fail?', 'With well-spread hash codes and a load factor of 0.75, a bucket contains a small constant number of entries, so get and put need a constant number of steps, plus the cost of hashCode and equals. That is an expectation, not a guarantee.\nIt fails when many keys land in the same bucket: a poor hashCode, or keys chosen by an attacker. Since Java 8 a bucket with at least 8 entries becomes a red-black tree (if the table has at least 64 slots), which limits a lookup to O(log n) for Comparable keys. A single put may also be O(n), because the table is resized, but amortised it stays constant. If a mutable key is changed after insertion, the entry is lost.'],
  ['t', 'How do you solve grouping problems such as Group Anagrams in general?', 'I look for a canonical key: a value that is equal for all members of a group and different for different groups. For anagrams that is the word with sorted letters, or the 26 letter counts. The rest is mechanical: computeIfAbsent(key, k -> new ArrayList<>()).add(word), or groupingBy in a stream.\nThe cost is n times the cost of building the key: k log k for sorting, k for counting. The key must have value semantics, so a String, a List or a record, not an array. Other examples: shifted strings (differences between neighbours), points on a line (reduced slope), equal rows and columns (the row as a List), log lines grouped by a normalised message.'],
  ['t', 'Longest Consecutive Sequence must run in O(n). Explain the algorithm and prove the bound.', 'All numbers go into a HashSet. For each x in the set I first check whether x − 1 is present. If it is, x is not the start of a run and I skip it. If it is not, I count upwards x + 1, x + 2, … as long as the set contains them and update the maximum.\nThe bound: the outer loop makes n checks. The inner loop runs only from starts, and each number belongs to exactly one run, so all inner loops together make at most n successful steps plus one failing check per run. In total at most about 3n lookups, O(n) on average. Without the start check a single long run would lead to n²/2 steps. Sorting would be the O(n log n) alternative without a set.'],
  ['t', 'How does First Missing Positive work in O(1) extra memory?', 'Among n elements the smallest missing positive lies between 1 and n + 1, so only values from 1 to n are interesting, and there are exactly n slots for them. I use the array as the table: value v belongs at index v − 1. For each index I swap the current value to its slot while it lies in the range and the slot does not already hold the same value.\nThen the first index i with a[i] ≠ i + 1 gives the answer i + 1; if all fit, it is n + 1. Each swap puts at least one value in its final place, so there are at most n swaps and the time is O(n). The comparison must be between values, otherwise duplicates cause an endless loop. The input is changed, which I would mention.'],
  ['t', 'When do you prefer sorting over a hash table?', 'When order matters: closest values, intervals, “next larger”, output in sorted order. Hash tables know only equality. Also when memory is scarce, since sorting an int[] in place needs little extra space, whereas a HashMap<Integer, Integer> uses roughly 50 to 70 bytes per entry. And when the worst case must be guaranteed, because O(n log n) does not depend on hash codes.\nI prefer hashing when I need the original indices, when data arrive one by one, or when n is large and only membership or counts are asked. In between lies the array as a map for small integer keys: O(n) time and constant memory.'],
  ['t', 'Explain Boyer–Moore majority voting. Why is it correct and when do you need a second pass?', 'The algorithm keeps a candidate and a counter. If the counter is 0, the current element becomes the candidate. Equal elements increase the counter, different ones decrease it. Every decrease cancels a pair consisting of the candidate and a different element.\nIf one element occurs more than n/2 times, the other elements are too few to cancel all of its occurrences, so it remains at the end. If no majority is guaranteed, the final candidate can be any element: for {1, 2, 3} it is 3. Then a second pass counts the candidate and checks > n/2. The cost is O(n) time and O(1) memory, against O(n) memory for the counting map. For more than n/3 you keep two candidates and always verify.'],
  ['t', 'Which mistakes do you look for when reviewing code that counts with maps?', 'First, comparing counts with ==: they are Integer objects, and from 128 on the comparison is false for equal values. equals or intValue is right. Second, reading an order out of a HashMap, for example “first unique” by iterating over the entries: this needs a LinkedHashMap or a second pass over the input.\nThird, get without a default: unboxing null gives a NullPointerException, so getOrDefault or merge. Fourth, keys without value semantics such as arrays, or objects without equals and hashCode, or mutable keys. Fifth, contains followed by put, where one merge, putIfAbsent or add would do. And I check whether a small key range would allow a simple array.'],
  ['t', 'How would you find duplicates in a file with a billion numbers that does not fit into memory?', 'A HashSet of a billion Integers would need tens of gigabytes. First I ask for the value range. For 32-bit integers a bitmap needs 2³² bits, that is 512 MB: one bit per possible value, a duplicate is found when the bit is already set.\nFor larger keys I partition: hash each number to one of, say, 100 files, so that equal numbers land in the same file. Each partition then fits into memory and is processed with an ordinary HashSet. Alternatively, an external merge sort brings equal values together. If a small error is acceptable, a Bloom filter needs about 10 bits per element for 1 % false positives. The principle is the same as in the in-memory version: equal keys must meet.'],
  ['t', 'Describe Next Permutation and why it works.', 'From the right I look for the first index p with a[p] < a[p + 1]. Everything after p is descending, so this tail is already the largest arrangement of its elements, and a larger number must change position p. I take the smallest element in the tail that is larger than a[p]; since the tail is descending, it is the last one that is larger. After swapping, the tail is still descending, and reversing makes it ascending: the smallest arrangement.\nSo the result is the smallest permutation larger than the current one. If no p exists, the array is the last permutation, and reversing everything gives the first. Time O(n), memory O(1). With duplicates the comparisons must be >= and <=, otherwise equal elements get swapped.'],
  ['c', 'Two Sum, all pairs', 'Write `class Pairs` with `static int[] twoSum(int[] a, int target)` (indices i < j of the pair found first, that is with the smallest j; an empty array if there is none) and `static int countPairs(int[] a, int target)`: the number of index pairs i < j with that sum. Both in O(n) on average.', `class Pairs {
    static int[] twoSum(int[] a, int target) {
        java.util.Map<Integer, Integer> seen = new java.util.HashMap<>();
        for (int i = 0; i < a.length; i++) {
            seen.put(a[i], i);
            if (seen.containsKey(target - a[i])) return new int[]{seen.get(target - a[i]), i};
        }
        return new int[0];
    }
    static int countPairs(int[] a, int target) { return 0; }
}`, `checkEq("[0, 1]", Arrays.toString(Pairs.twoSum(new int[]{2, 7, 11, 15}, 9)), "classic");
checkEq("[1, 2]", Arrays.toString(Pairs.twoSum(new int[]{3, 2, 4}, 6)), "3 must not pair with itself");
checkEq("[0, 1]", Arrays.toString(Pairs.twoSum(new int[]{3, 3}, 6)), "duplicates");
checkEq("[]", Arrays.toString(Pairs.twoSum(new int[]{1}, 2)), "none");
checkEq(6, Pairs.countPairs(new int[]{2, 2, 2, 2}, 4), "4 choose 2");
checkEq(5, Pairs.countPairs(new int[]{1, 5, 1, 5, 7, -1}, 6), "1+5 four ways, 7-1 once");`, `class Pairs {
    static int[] twoSum(int[] a, int target) {
        java.util.Map<Integer, Integer> seen = new java.util.HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);
        }
        return new int[0];
    }
    static int countPairs(int[] a, int target) {
        java.util.Map<Integer, Integer> count = new java.util.HashMap<>();
        int pairs = 0;
        for (int x : a) {
            pairs += count.getOrDefault(target - x, 0);
            count.merge(x, 1, Integer::sum);
        }
        return pairs;
    }
}`],
  ['c', 'First missing positive in place', 'Write `class Missing` with `static int firstPositive(int[] a)`: the smallest positive integer that is not in `a`, in O(n) time and O(1) extra memory. The array may be reordered. Beware of duplicates and of `Integer.MAX_VALUE`.', `class Missing {
    static int firstPositive(int[] a) {
        java.util.Arrays.sort(a);
        for (int i = 0; i < a.length; i++) if (a[i] != i + 1) return i + 1;
        return a.length + 1;
    }
}`, `checkEq(2, Missing.firstPositive(new int[]{3, 4, -1, 1}), "with a negative");
checkEq(3, Missing.firstPositive(new int[]{1, 2, 0}), "with zero");
checkEq(1, Missing.firstPositive(new int[]{7, 8, 9}), "all large");
checkEq(2, Missing.firstPositive(new int[]{1, 1}), "duplicates");
checkEq(4, Missing.firstPositive(new int[]{3, 1, 2}), "complete");
checkEq(1, Missing.firstPositive(new int[0]), "empty");
checkEq(1, Missing.firstPositive(new int[]{Integer.MAX_VALUE, Integer.MIN_VALUE}), "extremes");
checkEq(3, Missing.firstPositive(new int[]{2, 2, 1, 1, 5}), "duplicates and a gap");`, `class Missing {
    static int firstPositive(int[] a) {
        int n = a.length;
        for (int i = 0; i < n; i++)
            while (a[i] > 0 && a[i] <= n && a[a[i] - 1] != a[i]) {
                int slot = a[i] - 1, t = a[slot];
                a[slot] = a[i];
                a[i] = t;
            }
        for (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
        return n + 1;
    }
}`],
  ['c', 'Encode and decode strings', 'Write `class Codec` with `static String encode(java.util.List<String> words)` and `static java.util.List<String> decode(String s)`. `decode(encode(list))` must return an equal list for **any** content, including empty strings, `#`, digits and commas. Do not use escaping, use a length prefix.', `class Codec {
    static String encode(java.util.List<String> words) { return String.join(",", words); }
    static java.util.List<String> decode(String s) { return java.util.List.of(s.split(",")); }
}`, `List<List<String>> cases = List.of(List.of("lint", "code"), List.of(), List.of(""), List.of("", ""),
    List.of("4#ab", "#", "12", "a,b"), List.of("ü€", " x "));
for (List<String> c : cases) checkEq(c, Codec.decode(Codec.encode(c)), "round trip " + c);
check(!Codec.encode(List.of("a", "b")).equals(Codec.encode(List.of("ab"))), "different lists, different texts");
checkEq(List.of("x".repeat(1234)), Codec.decode(Codec.encode(List.of("x".repeat(1234)))), "long word");`, `class Codec {
    static String encode(java.util.List<String> words) {
        StringBuilder sb = new StringBuilder();
        for (String w : words) sb.append(w.length()).append('#').append(w);
        return sb.toString();
    }
    static java.util.List<String> decode(String s) {
        java.util.List<String> out = new java.util.ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int hash = s.indexOf('#', i);
            int len = Integer.parseInt(s.substring(i, hash));
            out.add(s.substring(hash + 1, hash + 1 + len));
            i = hash + 1 + len;
        }
        return out;
    }
}`],
],
'two-pointers': [
  ['m', 'What property lets two pointers find a pair with a given sum in O(n)?', ['The array has no duplicates', 'All values are positive', 'The length is even', 'The array is sorted'], 3, 'Only the order tells you which pointer may move.'],
  ['m', 'In the sorted pair search the sum is too small. What do you do?', ['`l++`', '`r--`', '`r++`', 'Both move'], 0, 'a[l] is too small even with the largest remaining partner.'],
  ['m', 'Why is the loop condition for pairs `l < r` and not `l <= r`?', ['It is faster', 'To avoid overflow', 'Because r starts at n − 1', 'An element must not be paired with itself'], 3, 'With l == r the same element would be used twice.'],
  ['m', 'What is the total cost of 3Sum with sorting and two pointers?', ['O(n log n)', 'O(n³)', 'O(n²)', 'O(n² log n)'], 2, 'n linear runs. Sorting with n log n does not matter.'],
  ['m', 'Which check skips duplicate first numbers in 3Sum without losing triples?', ['`a[i] == a[i + 1]`', '`a[i] == a[l]`', '`a[i] == a[r]`', '`i > 0 && a[i] == a[i - 1]`'], 3, 'Comparing with i + 1 would skip (−1, −1, 2).'],
  ['m', 'Container With Most Water: why is moving the taller line useless?', ['The width shrinks and the minimum cannot grow', 'It would leave the array', 'The taller line is always the last', 'It changes the order'], 0, 'The shorter line stays and limits the height.'],
  ['m', 'What is the water level above cell i in Trapping Rain Water?', ['min(maxLeft, maxRight)', 'max(maxLeft, maxRight)', 'maxLeft − maxRight', 'The average of both'], 0, 'Water flows out over the lower of the two highest walls.'],
  ['m', 'Trapping Rain Water with two pointers: when is the water above the left cell known?', ['When h[l] < h[l + 1]', 'When l reaches the maximum', 'When leftMax < rightMax', 'Only at the end'], 2, 'On the right there is a wall at least as high as rightMax, so leftMax is the limit.'],
  ['m', 'What does the write index w mean in “remove duplicates in place”?', ['The number of removed elements', 'The last duplicate', 'The next element to read', 'The length of the finished result'], 3, 'Everything left of w is result; w is returned as the new size.'],
  ['m', 'Keep at most two copies of each value in a sorted array. Which test decides whether x is kept?', ['`a[w - 1] != x`', '`a[w + 1] != x`', '`w < 2 || a[w - 2] != x`', '`x != a[0]`'], 2, 'If the element two back in the result equals x, there are already two copies.'],
  ['m', 'Sort Colors: what do you do after swapping a[i] = 2 with a[hi]?', ['Only hi--', 'i++ and hi--', 'Only i++', 'lo++'], 0, 'The element that came from hi has not been examined.'],
  ['m', 'Merge Sorted Array has free space at the end of a. Why merge from the back?', ['It is stable only then', 'It needs fewer comparisons', 'Java arrays grow at the back', 'Unread elements of a are not overwritten'], 3, 'The write position never overtakes the read position.'],
  ['m', 'How many centres does the longest-palindrome search have to try for length n?', ['n', 'n²', '2n − 1', 'n / 2'], 2, 'n characters and n − 1 gaps for palindromes of even length.'],
  ['m', 'What is the cost of “expand around the centre”?', ['O(n²) time, O(1) memory', 'O(n) time', 'O(n²) time, O(n²) memory', 'O(n³) time'], 0, 'Each of the 2n − 1 centres expands at most n/2 steps.'],
  ['m', 'Valid Palindrome II allows one deletion. What do you do on the first mismatch at (l, r)?', ['Return false', 'Skip both characters', 'Test (l + 1, r) and (l, r − 1)', 'Restart from the middle'], 2, 'Either the left or the right character is deleted. Both cases are linear.'],
  ['m', 'You need the original indices of a pair in an unsorted array. Which approach fits best?', ['Sort and use two pointers', 'Two pointers without sorting', 'Binary search', 'A hash map'], 3, 'Sorting destroys the indices. The map keeps them.'],
  ['m', 'Why should sums be computed in `long` in 4Sum?', ['`int` additions are slower', 'Four `int` values can overflow', 'The result is a `long`', 'Two pointers need it'], 1, 'An overflowed sum can accidentally equal the target.'],
  ['m', 'How can you test whether s is a subsequence of t?', ['Sort both', 'Walk through t and advance in s on each match', 'Use t.contains(s)', 'Compare lengths'], 1, 'contains looks for a contiguous substring. One pass with two indices is enough.'],
  ['m', 'Why does `ArrayList.removeIf` cost O(n), while `remove(i)` in a loop costs O(n²)?', ['removeIf uses a set', 'removeIf compacts once, while each remove shifts the tail', 'removeIf runs in parallel', 'There is no difference'], 1, 'removeIf works with a read and a write position.'],
  ['m', 'Boats hold two people up to a weight limit. Which greedy pairing works after sorting?', ['Neighbours', 'Heaviest with lightest if they fit', 'Heaviest with second heaviest', 'Random pairs'], 1, 'If the lightest does not fit with the heaviest, nobody does, and the heaviest goes alone.'],
  ['o', `int[] a = {1, 2, 4, 7, 11};
int l = 0, r = a.length - 1, steps = 0;
while (l < r && a[l] + a[r] != 9) {
    if (a[l] + a[r] < 9) l++; else r--;
    steps++;
}
System.out.println(l + " " + r + " " + steps);`, ['1 3 2', '0 4 0', '2 3 3', '1 3 3'], 0, '1 + 11 is too large, 1 + 7 too small, 2 + 7 = 9 fits: two moves.'],
  ['o', `int[] a = {0, 1, 0, 3, 12};
int w = 0;
for (int x : a) if (x != 0) a[w++] = x;
System.out.println(w + " " + Arrays.toString(a));`, ['3 [1, 3, 12, 0, 0]', '3 [1, 3, 12]', '3 [1, 3, 12, 3, 12]', '5 [0, 1, 0, 3, 12]'], 2, 'The rest is not overwritten. For Move Zeroes a fill with 0 is still missing.'],
  ['o', `String s = "abccba";
int l = 2, r = 3;
while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
System.out.println(l + " " + r + " " + (r - l - 1));`, ['0 5 4', '-1 6 6', '0 5 6', '-1 6 7'], 1, 'Both stand one position outside, so the length is r − l − 1 = 6.'],
  ['o', `int[] h = {3, 1, 2, 4};
int l = 0, r = 3, best = 0;
while (l < r) {
    best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
    if (h[l] < h[r]) l++; else r--;
}
System.out.println(best);`, ['12', '6', '4', '9'], 3, 'Width 3 · min(3, 4) = 9 in the first step, nothing larger follows.'],
  ['o', `int[] a = {2, 0, 1};
int lo = 0, i = 0, hi = 2;
while (i < hi) {
    if (a[i] == 0) { int t = a[lo]; a[lo++] = a[i]; a[i++] = t; }
    else if (a[i] == 2) { int t = a[hi]; a[hi--] = a[i]; a[i] = t; }
    else i++;
}
System.out.println(Arrays.toString(a));`, ['[0, 1, 2]', '[1, 0, 2]', '[2, 0, 1]', '[0, 2, 1]'], 1, 'With i < hi instead of i <= hi the last unknown element (0) is never examined.'],
  ['o', `int[] a = {-1, -1, 2};
int found = 0;
for (int i = 0; i < a.length - 2; i++) {
    if (a[i] == a[i + 1]) continue;
    found++;
}
System.out.println(found);`, ['1', '2', '0', '3'], 2, 'The wrong duplicate check skips the only first number, and the triple (−1, −1, 2) is lost.'],
  ['o', `int[] a = {1, 3, 5, 0, 0};
int[] b = {2, 4};
int i = 2, j = 1, k = 4;
while (j >= 0) a[k--] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
System.out.println(Arrays.toString(a) + " " + i);`, ['[1, 2, 3, 4, 5] 0', '[1, 3, 5, 2, 4] 2', '[1, 2, 3, 4, 5] -1', '[2, 4, 1, 3, 5] 0'], 0, 'When b is used up, a[0] = 1 already stands where it belongs, so i stays 0.'],
  ['o', `String s = "ace", t = "abcde";
int i = 0;
for (int j = 0; j < t.length() && i < s.length(); j++)
    if (s.charAt(i) == t.charAt(j)) i++;
System.out.println(i == s.length() ? "subsequence " + t.contains(s) : "no");`, ['no', 'subsequence true', 'subsequence false', 'subsequence null'], 2, 'a, c, e occur in order, but not next to each other, so contains is false.'],
  ['o', `int x = 2_000_000_000;
int[] a = {x, x};
System.out.println((a[0] + a[1] < 100) + " " + ((long) a[0] + a[1] < 100));`, ['true false', 'false false', 'true true', 'false true'], 0, 'The int sum overflows to −294967296. The long sum is correct.'],
  ['o', `int[] a = {1, 1, 1, 2, 3, 3};
int w = 0;
for (int x : a) if (w == 0 || a[w - 1] != x) a[w++] = x;
System.out.println(w + " " + a[2]);`, ['3 1', '3 3', '4 3', '6 1'], 1, 'The result is 1, 2, 3 with length 3.'],
  ['o', `int[] a = {1, 2, 2, 3}, b = {2, 2, 4};
int i = 0, j = 0;
List<Integer> out = new ArrayList<>();
while (i < a.length && j < b.length) {
    if (a[i] < b[j]) i++;
    else if (a[i] > b[j]) j++;
    else { out.add(a[i]); i++; j++; }
}
System.out.println(out);`, ['[2]', '[1, 2, 2, 3, 4]', '[2, 2, 2]', '[2, 2]'], 3, 'On equality both advance, so each common pair counts once.'],
  ['o', `int[] h = {4, 2, 0, 3};
int left = 0, water = 0;
int[] right = new int[5];
for (int i = 3; i >= 0; i--) right[i] = Math.max(right[i + 1], h[i]);
for (int i = 0; i < 4; i++) { left = Math.max(left, h[i]); water += Math.min(left, right[i]) - h[i]; }
System.out.println(water);`, ['6', '4', '3', '5'], 1, 'Level 3 above the cells 2 and 0: 1 + 3 = 4.'],
  ['t', 'Prove that the two-pointer search in a sorted array does not miss a pair.', 'The claim: whenever a pointer moves, the abandoned element cannot be part of any remaining solution. Let a[l] + a[r] > target. For every index l′ with l ≤ l′ < r we have a[l′] ≥ a[l], so a[l′] + a[r] is also too large. Partners left of l were abandoned before for a valid reason. So a[r] has no possible partner and r may be reduced.\nIf the sum is too small, the mirrored argument holds for a[l], whose largest remaining partner is a[r]. Each step discards exactly one element, so the loop ends after at most n − 1 steps: O(n) time, O(1) memory. The proof uses the sorted order, so without it the method is wrong.'],
  ['t', 'Walk me through 3Sum, including the duplicates.', 'Sort the array, O(n log n). For each index i take a[i] as the first number and look for two numbers with sum −a[i] in the part to its right, with one pointer at i + 1 and one at the end. That is O(n) per i, so O(n²) in total, with O(1) memory apart from the output and the sort.\nSince equal values are adjacent, duplicates are avoided by skipping: a first number equal to its predecessor is skipped, because all its triples were found already. After a hit both pointers move, and the left one skips equal values. The check has to look backwards: comparing with a[i + 1] would lose (−1, −1, 2). If a[i] > 0, I stop, since three positive numbers cannot have the sum 0.'],
  ['t', 'Why does Container With Most Water move the shorter line?', 'The area is width times the smaller height. With the pointers at both ends the width is the largest possible for these two lines. If I keep the shorter line and move the other one, the width shrinks and the height stays at most the same, because the shorter line still limits it. So no remaining container with the shorter line can be better than the current one. The line is settled and can be discarded.\nIf both heights are equal, either may move: a better container needs two higher lines, so both have to be replaced eventually. Each step removes one line: O(n) time and O(1) memory against O(n²) for all pairs. The largest area is updated before moving.'],
  ['t', 'Develop Trapping Rain Water from brute force to O(1) memory.', 'Above cell i the water rises to min(highest wall on the left, highest on the right), and the amount is this level minus h[i]. The brute force searches both maxima for each cell: O(n²). The maxima change only step by step, so I compute them in advance in two arrays, one from the left, one from the right: O(n) time and O(n) memory.\nThen I notice that I need only the smaller of the two. With pointers at both ends and running maxima leftMax and rightMax: if leftMax < rightMax, the true right maximum for the left cell is at least rightMax, so leftMax is the limit and its water is known. I add it and move l; otherwise the mirrored step on the right. O(n) time and O(1) memory.'],
  ['t', 'Which kinds of two-pointer problems do you distinguish?', 'First, pointers from both ends moving towards each other: sorted pair sum, palindrome test, reversing, container, rain water. The condition is some order that tells which side may be abandoned. Second, two pointers in the same direction on one array: a read index and a write index for removing duplicates, moving zeros, partitioning. The invariant is that everything left of the write index is finished.\nThird, one pointer per sequence: merging, intersection, subsequence test, comparing version numbers. Related techniques are the sliding window, where the two pointers bound a contiguous range, and fast and slow pointers in linked lists. In all cases each pointer only moves forward, so the total is linear.'],
  ['t', 'Explain the Dutch national flag algorithm and its invariant.', 'It sorts an array with three kinds of values in one pass. Three indices divide the array into zones: before lo only 0, from lo to i − 1 only 1, from i to hi unknown, after hi only 2. The loop runs while i ≤ hi and examines a[i]. A 0 is swapped with a[lo], and lo and i advance; the element coming from lo is a 1 or i itself, so it is known. A 1 just advances i. A 2 is swapped with a[hi], and only hi moves, since the element from there is unknown.\nEach step shrinks the unknown zone by one: O(n) time, O(1) memory, but not stable. The same three-way partition is used in quicksort so that many equal keys do not lead to quadratic time.'],
  ['t', 'How do you find the longest palindromic substring, and what does it cost?', 'Every palindrome has a centre: either a character (odd length) or the gap between two characters (even length). That gives 2n − 1 centres. For each I expand outwards while both characters match, and I remember the longest. In the worst case, such as “aaaa”, each expansion takes up to n/2 steps, so O(n²) time and O(1) memory.\nThe brute force checks all O(n²) substrings in O(n) each, thus O(n³). A dynamic programming table also needs O(n²) time but O(n²) memory. Manacher’s algorithm achieves O(n) by reusing mirrored results; I would mention it, not write it. A common error is to forget the even centres, and another is the length: after the loop it is r − l − 1.'],
  ['t', 'When are two pointers better than a hash map, and when not?', 'If the array is sorted, two pointers find a pair in O(n) time with O(1) memory, whereas a map needs O(n) memory and hashing. They also answer “closest sum” or “number of pairs below t”, which a hash map cannot, because those questions are about order.\nThe map is better if the data are unsorted and the original indices are needed, or if elements arrive one at a time. Sorting first costs O(n log n) and loses the positions unless you sort indices. For triples the usual choice is sorting plus two pointers, since duplicates are then easy to skip. So I decide by three questions: sorted already? indices needed? equality or order?'],
  ['t', 'What are typical bugs in two-pointer code, and how do you test for them?', 'The loop condition: `<=` for pairs uses an element twice, `<` in the Dutch flag misses the last element. Skipping duplicates without a bounds check runs out of the array: `while (a[l] == a[l - 1]) l++` needs `l < r`. Overflow in the sum with int. Pointers that do not move in some branch give an endless loop. Overwriting unread data when merging from the front.\nI test with an empty array, one element, two equal elements, all elements equal, a solution at the very edge, and no solution. For in-place algorithms I also state the invariant (“left of w is finished”) and check it after each step on a small example.'],
  ['t', 'An unsorted `int[]` of 10 million values: how many pairs have a sum below t? Discuss your approach.', 'All pairs would be 5 · 10¹³ steps, impossible. A hash map does not help, because the question is about order, not equality. Indices are not required, so I sort (a copy if the input must be preserved): O(n log n), below a second for 10 million ints.\nThen two pointers: if a[l] + a[r] < t, then a[l] forms a valid pair with every element from l + 1 to r, so I add r − l at once and advance l. Otherwise I reduce r. That is O(n). The number of pairs can reach 5 · 10¹³, so the counter must be a long, and the sum should be computed in long too. Total O(n log n) time; Arrays.sort on int[] needs little extra memory.'],
  ['c', '3Sum', 'Write `class Triples` with `static java.util.List<java.util.List<Integer>> threeSum(int[] a, int target)`: all distinct triples of values (each triple ascending, the list in ascending order) whose sum is `target`. O(n²), the input stays unchanged, sums must not overflow.', `class Triples {
    static java.util.List<java.util.List<Integer>> threeSum(int[] a, int target) {
        java.util.List<java.util.List<Integer>> out = new java.util.ArrayList<>();
        for (int i = 0; i < a.length; i++) for (int j = i + 1; j < a.length; j++) for (int k = j + 1; k < a.length; k++)
            if (a[i] + a[j] + a[k] == target) out.add(java.util.List.of(a[i], a[j], a[k]));
        return out;
    }
}`, `int[] in = {-1, 0, 1, 2, -1, -4};
checkEq(List.of(List.of(-1, -1, 2), List.of(-1, 0, 1)), Triples.threeSum(in, 0), "classic");
checkEq("[-1, 0, 1, 2, -1, -4]", Arrays.toString(in), "input unchanged");
checkEq(List.of(List.of(0, 0, 0)), Triples.threeSum(new int[]{0, 0, 0, 0}, 0), "all equal");
checkEq(List.of(), Triples.threeSum(new int[]{1, 2}, 3), "too short");
checkEq(List.of(List.of(1, 2, 7), List.of(1, 4, 5)), Triples.threeSum(new int[]{7, 5, 4, 2, 1, 1}, 10), "target 10");
int m = Integer.MAX_VALUE;
checkEq(List.of(), Triples.threeSum(new int[]{m, m, 2}, 0), "overflow must not look like a hit");`, `class Triples {
    static java.util.List<java.util.List<Integer>> threeSum(int[] in, int target) {
        int[] a = in.clone();
        java.util.Arrays.sort(a);
        java.util.List<java.util.List<Integer>> out = new java.util.ArrayList<>();
        for (int i = 0; i < a.length - 2; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            int l = i + 1, r = a.length - 1;
            while (l < r) {
                long sum = (long) a[i] + a[l] + a[r];
                if (sum < target) l++;
                else if (sum > target) r--;
                else {
                    out.add(java.util.List.of(a[i], a[l], a[r]));
                    l++;
                    r--;
                    while (l < r && a[l] == a[l - 1]) l++;
                }
            }
        }
        return out;
    }
}`],
  ['c', 'Rain water with O(1) memory', 'Write `class Rain` with `static long water(int[] h)`: the trapped water, in one pass with O(1) extra memory. Heights are ≥ 0. The sum can exceed the `int` range.', `class Rain {
    static long water(int[] h) {
        int water = 0;
        for (int i = 1; i + 1 < h.length; i++) water += Math.max(0, Math.min(h[i - 1], h[i + 1]) - h[i]);
        return water;
    }
}`, `checkEq(6L, Rain.water(new int[]{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}), "classic");
checkEq(9L, Rain.water(new int[]{4, 2, 0, 3, 2, 5}), "wide basin");
checkEq(0L, Rain.water(new int[]{}), "empty");
checkEq(0L, Rain.water(new int[]{1, 2, 3, 2, 1}), "a hill holds nothing");
checkEq(2L, Rain.water(new int[]{2, 0, 2}), "small");
int[] big = new int[100_002];
big[0] = big[100_001] = 1_000_000;
checkEq(100_000_000_000L, Rain.water(big), "long needed");`, `class Rain {
    static long water(int[] h) {
        int l = 0, r = h.length - 1, leftMax = 0, rightMax = 0;
        long water = 0;
        while (l <= r) {
            if (leftMax < rightMax) {
                leftMax = Math.max(leftMax, h[l]);
                water += leftMax - h[l++];
            } else {
                rightMax = Math.max(rightMax, h[r]);
                water += rightMax - h[r--];
            }
        }
        return water;
    }
}`],
  ['c', 'Palindrome with one deletion', 'Write `class Pal` with `static boolean almost(String s)`: true if `s` is a palindrome or becomes one by deleting **at most one** character. O(n), no substring copies needed.', `class Pal {
    static boolean almost(String s) {
        int l = 0, r = s.length() - 1, skipped = 0;
        while (l < r) {
            if (s.charAt(l) == s.charAt(r)) { l++; r--; }
            else { l++; skipped++; }
        }
        return skipped <= 1;
    }
}`, `check(Pal.almost("aba"), "already a palindrome");
check(Pal.almost("abca"), "delete b or c");
check(!Pal.almost("abc"), "two changes needed");
check(Pal.almost("deeee"), "delete the left one");
check(Pal.almost("eeeed"), "delete the right one");
check(Pal.almost("cbbcc"), "right deletion needed");
check(Pal.almost(""), "empty");
check(!Pal.almost("abcdef"), "far away");`, `class Pal {
    static boolean almost(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r && s.charAt(l) == s.charAt(r)) { l++; r--; }
        return isPal(s, l + 1, r) || isPal(s, l, r - 1);
    }
    private static boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}`],
],
'sliding-window': [
  ['m', 'Which words in a task suggest a sliding window?', ['“sorted” and “pair”', '“all permutations”', '“closest value”', '“contiguous” and “longest”'], 3, 'A window describes a contiguous range whose size is optimised.'],
  ['m', 'A window of size k ends at index i. Which element left the window in this step?', ['`a[i - k]`', '`a[i - k + 1]`', '`a[i - 1]`', '`a[k]`'], 0, 'The window is [i − k + 1, i], so i − k is the one just outside.'],
  ['m', 'Where is the answer updated for the longest valid window?', ['Before taking in a[r]', 'Inside the shrinking loop', 'Only after the last r', 'After the shrinking loop'], 3, 'Only then is the window valid again.'],
  ['m', 'Why is the variable window O(n)?', ['The inner loop runs at most 26 times', 'The window has constant size', 'It uses a hash map', 'Both edges only move forward, at most 2n moves'], 3, 'Each element enters once and leaves at most once.'],
  ['m', 'What must hold for a “longest valid window” algorithm to be correct?', ['Every part of a valid window is valid', 'The array is sorted', 'All values are different', 'The window has even length'], 0, 'Otherwise the left edge could skip a solution.'],
  ['m', 'Why does “shortest subarray with sum ≥ k” fail with a plain window when there are negative numbers?', ['Growing no longer always increases the sum', 'The sum overflows', 'The array must be sorted', 'Negative numbers cannot be summed'], 0, 'The condition is not monotone any more.'],
  ['m', 'In the jump variant of “no repeated characters”, what is `Math.max(l, last + 1)` for?', ['Speed', 'It handles the empty string', 'It avoids overflow', 'It prevents the left edge from moving back'], 3, 'The last occurrence can lie left of the current window, as in “abba”.'],
  ['m', 'When can a window be turned into one repeated letter with at most k changes?', ['length ≤ k', 'maxCount ≤ k', 'length − maxCount ≤ k', 'distinct ≤ k'], 2, 'All letters except the most frequent one have to be changed.'],
  ['m', 'What does a negative `need[c]` mean in Minimum Window Substring?', ['The window contains more of c than required', 'c is not in t', 'c is still missing', 'An error'], 0, 'The surplus can be dropped on the left without making the window invalid.'],
  ['m', 'How many subarrays end at r and are valid if [l, r] is the longest valid one and validity is monotone?', ['1', 'r − l', 'r − l + 1', 'r + 1'], 2, 'Every start from l to r gives a valid subarray.'],
  ['m', 'How do you count subarrays with exactly k distinct values in O(n)?', ['atMost(k) − atMost(k − 1)', 'atMost(k) / k', 'atMost(k + 1) − atMost(k)', 'One window that shrinks at k'], 0, 'Everything with at most k, minus everything with fewer than k.'],
  ['m', 'Which state can NOT be updated in O(1) when an element leaves the window?', ['Sum', 'Number of zeros', 'Maximum', 'Count per letter'], 2, 'If the maximum leaves, the next one is unknown without further structure.'],
  ['m', 'Which structure gives the maximum of each window in O(n)?', ['A stack', 'A HashMap', 'A sorted array', 'A monotonic deque'], 3, 'Each index is added once and removed once.'],
  ['m', 'Why should `substring` be called only once in Minimum Window Substring?', ['It copies the characters, so repeated calls can cost O(n²)', 'It is not allowed in a loop', 'It changes s', 'It returns a view'], 0, 'Store start and length and create the string at the end.'],
  ['m', 'Best start value for the maximum sum of a fixed window?', ['0', '`Integer.MAX_VALUE`', '`a[0]`', 'The sum of the first k elements'], 3, 'With only negative numbers 0 would be wrong.'],
  ['m', 'Permutation in String: what is fixed?', ['The start of the window', 'The size of the window', 'The number of distinct letters', 'The left letter'], 1, 'A permutation of s1 has exactly the length of s1.'],
  ['m', '“Longest range with at most k zeros.” What is the window invalid condition?', ['zeros == k', 'zeros < k', 'zeros > k', 'length > k'], 2, 'Shrink while there are more than k zeros.'],
  ['m', 'What is the memory cost of a window over arbitrary `int` values that tracks counts per value?', ['O(1)', 'Up to O(n)', 'O(n²)', 'O(26)'], 1, 'In the worst case all values in the window are different.'],
  ['m', 'Best Time to Buy and Sell Stock (one trade): what do you keep while passing through?', ['All prices', 'The highest price so far', 'The lowest price so far', 'The last two prices'], 2, 'The best profit when selling today is the price minus the lowest earlier price.'],
  ['m', 'What is the brute-force cost of the maximum sum of k consecutive values?', ['O(n)', 'O(n · k)', 'O(k²)', 'O(n log k)'], 1, 'n − k + 1 windows with k additions each.'],
  ['o', `int[] a = {4, 2, 1, 7, 8, 1};
int k = 3, sum = 0, best = Integer.MIN_VALUE;
for (int i = 0; i < a.length; i++) {
    sum += a[i];
    if (i >= k) sum -= a[i - k];
    if (i >= k - 1) best = Math.max(best, sum);
}
System.out.println(best);`, ['23', '16', '15', '10'], 1, 'The windows are 7, 10, 16, 16.'],
  ['o', `String s = "pwwkew";
int l = 0, best = 0;
Set<Character> in = new HashSet<>();
for (int r = 0; r < s.length(); r++) {
    while (!in.add(s.charAt(r))) in.remove(s.charAt(l++));
    best = Math.max(best, in.size());
}
System.out.println(best + " " + l);`, ['3 2', '4 0', '3 3', '2 2'], 2, '“wke” and “kew” have length 3; for the last w the left edge moves to 3.'],
  ['o', `String s = "abba";
int[] last = new int[128];
int l = 0, best = 0;
for (int r = 0; r < s.length(); r++) {
    l = last[s.charAt(r)];
    best = Math.max(best, r - l + 1);
    last[s.charAt(r)] = r + 1;
}
System.out.println(best);`, ['2', '4', '1', '3'], 3, 'Without Math.max the left edge jumps back at the last a: a wrong 3.'],
  ['o', `int[] a = {2, 3, 1, 2, 4, 3};
int l = 0, sum = 0, best = 99;
for (int r = 0; r < a.length; r++) {
    sum += a[r];
    while (sum >= 7) { best = Math.min(best, r - l + 1); sum -= a[l++]; }
}
System.out.println(best + " " + sum);`, ['2 3', '2 7', '3 6', '4 8'], 0, '4 + 3 is the shortest. After it the 4 is removed and 3 remains.'],
  ['o', `int[] a = {1, 0, 1, 1, 0, 1};
int l = 0, zeros = 0, best = 0;
for (int r = 0; r < a.length; r++) {
    if (a[r] == 0) zeros++;
    while (zeros > 1) if (a[l++] == 0) zeros--;
    best = Math.max(best, r - l + 1);
}
System.out.println(best);`, ['3', '4', '5', '6'], 1, 'With one zero allowed: 1 0 1 1 or 1 1 0 1, both of length 4.'],
  ['o', `int[] a = {1, 2, 3};
long total = 0;
int l = 0, sum = 0;
for (int r = 0; r < a.length; r++) {
    sum += a[r];
    while (sum > 3) sum -= a[l++];
    total += r - l + 1;
}
System.out.println(total);`, ['6', '3', '4', '5'], 2, 'Subarrays with sum ≤ 3: [1], [2], [1, 2], [3].'],
  ['o', `int[] a = {5, 3, 8, 1};
Deque<Integer> dq = new ArrayDeque<>();
for (int i = 0; i < a.length; i++) {
    while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
    dq.addLast(i);
}
System.out.println(dq);`, ['[0, 1, 2, 3]', '[2, 3]', '[8, 1]', '[2]'], 1, 'The 8 removes 5 and 3; the 1 stays behind it. The deque holds indices.'],
  ['o', `int[] need = new int[128];
for (char c : "AAB".toCharArray()) need[c]++;
int missing = 3;
for (char c : "ABBA".toCharArray()) if (need[c]-- > 0) missing--;
System.out.println(missing + " " + need['A'] + " " + need['B']);`, ['0 0 -1', '-1 0 -1', '0 0 0', '1 1 -1'], 0, 'The second B is surplus: need drops to −1, missing does not change.'],
  ['o', `int[] prices = {7, 1, 5, 3, 6, 4};
int low = Integer.MAX_VALUE, profit = 0;
for (int p : prices) {
    low = Math.min(low, p);
    profit = Math.max(profit, p - low);
}
System.out.println(low + " " + profit);`, ['1 6', '4 5', '1 5', '1 3'], 2, 'Buy at 1, sell at 6. Selling at 7 would be before the purchase.'],
  ['o', `int[] a = {-5, -2, -3};
int best = 0, sum = a[0] + a[1];
best = Math.max(best, sum);
sum += a[2] - a[0];
best = Math.max(best, sum);
System.out.println(best + " " + sum);`, ['-5 -5', '0 -5', '0 -10', '-7 -5'], 1, 'The start value 0 is larger than every real sum: a wrong answer.'],
  ['o', `Map<Character, Integer> c = new HashMap<>();
String s = "eceba";
int l = 0, best = 0;
for (int r = 0; r < s.length(); r++) {
    c.merge(s.charAt(r), 1, Integer::sum);
    while (c.size() > 2) {
        char x = s.charAt(l++);
        if (c.merge(x, -1, Integer::sum) == 0) c.remove(x);
    }
    best = Math.max(best, r - l + 1);
}
System.out.println(best);`, ['2', '4', '5', '3'], 3, '“ece” is the longest substring with at most two distinct letters.'],
  ['o', `int moves = 0, l = 0, sum = 0;
int[] a = {1, 1, 1, 1, 10};
for (int r = 0; r < a.length; r++) {
    sum += a[r]; moves++;
    while (sum > 10) { sum -= a[l++]; moves++; }
}
System.out.println(moves + " " + l);`, ['25 4', '9 4', '10 5', '5 0'], 1, 'The right edge moves 5 times, the left edge 4 times, all in the last round.'],
  ['t', 'Explain the sliding window technique and why it is O(n).', 'Two indices l and r bound a contiguous range, and a small state describes its contents, such as a sum or counters. r takes in one element per step. If the window violates the condition, l advances and removes elements until it is valid. So each new window is derived from the previous one, instead of being computed from scratch.\nAlthough there is a while inside a for, the total cost is linear: r moves n times, and l never moves back and never overtakes r, so it moves at most n times in the whole run. Each element enters once and leaves at most once, at most 2n updates of O(1). The memory is the size of the state: constant for a sum, O(alphabet) or up to O(n) for counters.'],
  ['t', 'What is the difference between the templates for the longest and the shortest valid window?', 'For the longest window, validity is preserved when shrinking (no repeats, at most k zeros). I take in a[r], shrink while the window is **invalid**, and afterwards it is valid, so I update the maximum after the loop. For the shortest window, validity is preserved when growing (sum at least k, contains all letters). I take in a[r], and while the window is **valid** I update the minimum and then drop a[l].\nSo the loop condition and the place of the update are swapped. Before coding I write down three things: what the state is, when the window is invalid, and where I update. The start values differ as well: 0 for the maximum, Integer.MAX_VALUE for the minimum, with a special return value if nothing was found.'],
  ['t', 'When does a sliding window not work? Give examples and alternatives.', 'It needs monotonicity: for “longest”, every part of a valid window must be valid; for “shortest”, every extension must be. “Sum exactly k” or “sum at least k” with negative numbers violates this, because adding an element can lower the sum. For “exactly k” I use prefix sums with a hash map; for “shortest with at least k” prefix sums with a monotonic deque.\n“Exactly k distinct” is not monotone either, but it can be written as atMost(k) − atMost(k − 1), and both terms are ordinary windows. If the range need not be contiguous (subsequence), windows are wrong in principle, and it is usually dynamic programming. And if the state cannot be undone, as with the maximum, I change the structure to a deque, a heap or a TreeMap.'],
  ['t', 'Solve Minimum Window Substring and explain the state.', 'need[c] says how many of character c the window still lacks, initialised with the counts of t. missing is the total number of characters still lacking. When r takes in c and need[c] was positive, missing decreases; need[c] decreases in any case and becomes negative for a surplus.\nWhile missing is 0, the window contains everything: I compare its length with the best and store start and length. Then I give back s[l]: need rises, and if it becomes positive, a required character is gone and missing rises, which ends the loop. Each character enters and leaves at most once, so O(|s| + |t|) with constant memory for ASCII. The substring is created once at the end, because substring copies. If nothing is found, I return the empty string.'],
  ['t', 'How do you count the subarrays with exactly k distinct values?', 'First I solve “at most k”: a window with a map of counts that shrinks while it has more than k keys. If [l, r] is then the longest valid window ending at r, all subarrays that start between l and r and end at r are valid, so I add r − l + 1. Summing over r counts every subarray exactly once, by its end.\n“Exactly k” is the difference atMost(k) − atMost(k − 1), since it removes all with fewer than k. Two linear passes: O(n) time and O(k) memory for the map. The result can be as large as n²/2, so it is a long. A direct window for “exactly k” does not work, because for one r there may be several valid starts with a range on both sides.'],
  ['t', 'Why is the maximum of a sliding window harder than the sum, and how do you solve it?', 'A sum can be undone: subtract what leaves. If the maximum leaves the window, the next largest is unknown. Searching anew costs O(k) per step, so O(n · k). A max-heap with lazy deletion, or a TreeMap with counts, needs O(n log n) or O(n log k).\nThe linear solution is a deque of indices with falling values. Before adding index i, I remove from the back all indices whose value is ≤ a[i]: they are smaller and leave earlier, so they can never be the maximum again. At the front I remove the index when it is ≤ i − k. The front is then the maximum. Each index is added and removed at most once, so O(n) time and O(k) memory. I store indices rather than values, because I must see when they expire.'],
  ['t', 'Explain “Longest Repeating Character Replacement”, including the stale maximum.', 'With at most k changes a window can be made uniform if all characters except the most frequent one are replaced: length − maxCount ≤ k. I keep 26 counters and maxCount, extend to the right, and shrink while the condition is violated. The largest length seen is the answer: O(n).\nWhen the left edge advances, the true maximum may drop, but usually maxCount is not corrected. This is allowed: the result only improves if a window with a larger maxCount appears, since the best length is at most maxCount + k. A stale value prevents the window from shrinking below the best length already proved, but never yields a longer one. If I want to avoid this argument, I recompute the maximum of the 26 counters: O(26 · n), still linear.'],
  ['t', 'Where do sliding windows appear in real systems?', 'Rate limiting: allow at most 100 requests per minute and client. The exact version keeps a queue of timestamps per client, drops those older than a minute from the front and compares the size; each timestamp enters and leaves once. The approximate version keeps counters for the current and the previous minute and weights them, with constant memory.\nMonitoring computes averages and error rates over the last five minutes with a ring buffer of buckets. Stream processing such as Kafka Streams aggregates events in hopping or sliding time windows. TCP limits the unacknowledged bytes by a window. The difference to interview tasks is that the bound is a time and not a number of elements, and that late events must be handled.'],
  ['t', 'A candidate writes two nested loops for “largest sum of k consecutive values”. How do you lead them to O(n)?', 'I would ask what changes between the window from 0 to k − 1 and the one from 1 to k. Only two elements: a[0] leaves and a[k] enters. So the new sum is the old one plus a[k] minus a[0]. With this the inner loop disappears, and O(n · k) becomes O(n).\nThen I ask for the edge cases: k larger than the length (exception or special value), k = 0, only negative numbers (so the maximum must start with the first window and not with 0), and overflow (long for the sum). A good follow-up is to ask for the maximum instead of the sum in each window: subtraction no longer helps, and the candidate must look for a structure that knows the next largest element.'],
  ['t', 'Sliding window or two pointers: how are they related?', 'A sliding window is a special case of two pointers: both move in the same direction, and what lies **between** them is of interest, described by a state such as a sum or counters. With the classic two pointers from both ends only the two elements at the pointers matter, for example their sum, and the array has to be sorted or the condition monotone.\nBoth obtain O(n) from the same argument: the pointers never move back. And both require a justification that the abandoned element cannot be part of a better solution. In practice I look at the task: a pair of elements → from both ends (after sorting); a contiguous range → window; compaction in place → read and write index.'],
  ['c', 'Longest substring with at most k distinct characters', 'Write `class Distinct` with `static int longest(String s, int k)`: the length of the longest substring with at most `k` distinct characters. k may be 0. Any `char` may occur. O(n).', `class Distinct {
    static int longest(String s, int k) {
        int best = 0;
        for (int i = 0; i + k <= s.length(); i++) best = Math.max(best, k);
        return best;
    }
}`, `checkEq(3, Distinct.longest("eceba", 2), "ece");
checkEq(2, Distinct.longest("aa", 1), "aa");
checkEq(0, Distinct.longest("abc", 0), "k = 0");
checkEq(0, Distinct.longest("", 3), "empty");
checkEq(3, Distinct.longest("abc", 10), "k larger than the alphabet");
checkEq(4, Distinct.longest("üüß漢漢漢", 2), "non-ASCII");
String big = "ab".repeat(100_000) + "c";
checkEq(200_000, Distinct.longest(big, 2), "long input");`, `class Distinct {
    static int longest(String s, int k) {
        java.util.Map<Character, Integer> count = new java.util.HashMap<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            count.merge(s.charAt(r), 1, Integer::sum);
            while (count.size() > k) {
                char c = s.charAt(l++);
                if (count.merge(c, -1, Integer::sum) == 0) count.remove(c);
            }
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}`],
  ['c', 'All anagrams', 'Write `class Anagrams` with `static java.util.List<Integer> find(String s, String p)`: all start indices in `s` where an anagram of `p` begins, ascending. Only a to z. O(|s|), no sorting of each window.', `class Anagrams {
    static java.util.List<Integer> find(String s, String p) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int i = s.indexOf(p); i >= 0; i = s.indexOf(p, i + 1)) out.add(i);
        return out;
    }
}`, `checkEq(List.of(0, 6), Anagrams.find("cbaebabacd", "abc"), "classic");
checkEq(List.of(0, 1, 2), Anagrams.find("abab", "ab"), "overlapping");
checkEq(List.of(), Anagrams.find("ab", "abc"), "p longer than s");
checkEq(List.of(1), Anagrams.find("baa", "aa"), "multiplicity");
checkEq(List.of(), Anagrams.find("", "a"), "empty text");
checkEq(99_999, Anagrams.find("a".repeat(100_000), "aa").size(), "long input");`, `class Anagrams {
    static java.util.List<Integer> find(String s, String p) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        int k = p.length();
        if (k > s.length()) return out;
        int[] need = new int[26], have = new int[26];
        for (char c : p.toCharArray()) need[c - 'a']++;
        for (int i = 0; i < s.length(); i++) {
            have[s.charAt(i) - 'a']++;
            if (i >= k) have[s.charAt(i - k) - 'a']--;
            if (i >= k - 1 && java.util.Arrays.equals(need, have)) out.add(i - k + 1);
        }
        return out;
    }
}`],
  ['c', 'Minimum window', 'Write `class MinWindow` with `static String of(String s, String t)`: the shortest substring of `s` that contains every character of `t` with its multiplicity (the leftmost one if several have the same length), or `""` if there is none or `t` is empty. ASCII only, O(|s| + |t|).', `class MinWindow {
    static String of(String s, String t) {
        for (int len = t.length(); len <= s.length(); len++)
            for (int i = 0; i + len <= s.length(); i++) {
                String w = s.substring(i, i + len);
                if (t.chars().allMatch(c -> w.indexOf(c) >= 0)) return w;
            }
        return "";
    }
}`, `checkEq("BANC", MinWindow.of("ADOBECODEBANC", "ABC"), "classic");
checkEq("aa", MinWindow.of("abaa", "aa"), "multiplicity");
checkEq("", MinWindow.of("a", "aa"), "not enough");
checkEq("", MinWindow.of("abc", ""), "empty t");
checkEq("ab", MinWindow.of("abba", "ab"), "leftmost of equal length");
checkEq("a", MinWindow.of("a", "a"), "single");
String big = "x".repeat(300_000) + "ayb";
checkEq("ayb", MinWindow.of(big, "ab"), "long input");`, `class MinWindow {
    static String of(String s, String t) {
        if (t.isEmpty()) return "";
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
}`],
],
'prefix-sums': [
  ['m', 'p[i] is the sum of the first i elements. What is the sum of a[2], a[3], a[4]?', ['`p[4] - p[2]`', '`p[4] - p[1]`', '`p[5] - p[1]`', '`p[5] - p[2]`'], 3, 'Half-open range [2, 5): p[5] − p[2].'],
  ['m', 'Why does the prefix array have n + 1 entries?', ['For the total', 'Java arrays need a terminator', 'To avoid overflow', 'So that ranges starting at 0 need no special case'], 3, 'p[0] = 0 is the empty sum.'],
  ['m', 'Which type should prefix sums over `int` values normally have?', ['`int`', '`short`', '`long`', '`float`'], 2, 'Sums of many ints leave the int range quickly.'],
  ['m', 'What is the total cost of q range-sum queries on a static array of n values with prefix sums?', ['O(n · q)', 'O(q log n)', 'O(n log q)', 'O(n + q)'], 3, 'One pass to build, then O(1) per query.'],
  ['m', 'Why does a sliding window fail for “subarray sum equals k” with negative numbers?', ['The sum is not monotone when the window grows', 'Windows cannot hold negative numbers', 'k may be 0', 'The window would be too large'], 0, 'Growing can lower the sum, so there is no safe rule for the left edge.'],
  ['m', 'Which earlier prefix value makes the range up to the current prefix `sum` equal k?', ['`k - sum`', '`sum + k`', '`sum - k`', '`sum / k`'], 2, 'sum − p[i] = k gives p[i] = sum − k.'],
  ['m', 'What is missed if the map does not start with `{0: 1}`?', ['Subarrays starting at index 0', 'Subarrays of length 1', 'Subarrays ending at the last index', 'Subarrays with negative sum'], 0, 'Their start point is the empty prefix.'],
  ['m', 'You need the LONGEST subarray with sum k. What does the map store per prefix?', ['The count', 'The last index', 'The length', 'The first index'], 3, 'The earliest start gives the longest range.'],
  ['m', 'When is the sum of a range divisible by k?', ['Both prefixes have the same remainder mod k', 'Both prefixes are divisible by k', 'The later prefix is divisible by k', 'The length is divisible by k'], 0, 'The remainders cancel when subtracting.'],
  ['m', 'Why `Math.floorMod(sum, k)` instead of `sum % k` as a key?', ['`%` can be negative for negative sums', 'It is faster', '`%` throws for negative numbers', 'It returns a long'], 0, '−1 and 4 belong to the same class mod 5, but −1 % 5 is −1.'],
  ['m', 'How do you turn “as many zeros as ones” into a sum question?', ['Count 0 as 1', 'Multiply the values', 'Sort the array', 'Count 0 as −1 and 1 as +1'], 3, 'Then equal counts mean sum 0.'],
  ['m', 'Product of Array Except Self forbids division. What does the solution combine?', ['Product of the prefix before i and the suffix after i', 'Maximum and minimum', 'The total product and a[i]', 'Two sorted halves'], 0, 'Everything left times everything right. It also works with zeros.'],
  ['m', 'What does Kadane’s variable `cur` mean?', ['The best sum so far', 'The sum of all elements so far', 'The best sum of a range that ends here', 'The lowest prefix'], 2, 'It must include the current element; `best` is the maximum over all ends.'],
  ['m', 'Which start value makes Kadane correct for arrays with only negative numbers?', ['0', '`Integer.MIN_VALUE` for `cur`', '`a[0]`', '−1'], 2, 'With 0 the empty range would win. MIN_VALUE + x would overflow.'],
  ['m', 'What do you write into the difference array for “add v on l … r”?', ['`d[l] += v; d[r] -= v`', '`d[l] -= v; d[r + 1] += v`', '`d[l] = v; d[r] = v`', '`d[l] += v; d[r + 1] -= v`'], 3, 'The change ends after r, so it is taken back at r + 1.'],
  ['m', 'What is the sum of a sub-rectangle with 2-D prefix sums?', ['whole − above − left', 'whole − above − left + corner', 'whole − corner', 'above + left − corner'], 1, 'The corner was subtracted twice.'],
  ['m', 'Why do prefix values not help with range minimum queries?', ['Minimum has no inverse, the front part cannot be removed', 'Minimum is not associative', 'It would need long', 'They do help'], 0, 'The prefix minimum may come from the part that should be excluded.'],
  ['m', 'Updates and range sums are both frequent. Which structure fits?', ['Prefix sums', 'Difference array', 'Fenwick tree', 'HashMap'], 2, 'Both operations are O(log n).'],
  ['m', 'Maximum Product Subarray: what must be kept for each end position?', ['Only the maximum', 'Maximum and minimum', 'The number of zeros', 'The sum'], 1, 'A negative factor turns the minimum into the maximum.'],
  ['m', 'What does `Arrays.parallelPrefix(a, Integer::sum)` do?', ['Returns a new array with n + 1 entries', 'Replaces a[i] by the sum of a[0] … a[i] in place', 'Sums the array', 'Sorts in parallel'], 1, 'It works in place and has no leading 0.'],
  ['o', `int[] a = {2, 4, 6, 8};
int[] p = new int[5];
for (int i = 0; i < 4; i++) p[i + 1] = p[i] + a[i];
System.out.println(p[3] - p[1] + " " + p[4]);`, ['12 20', '10 20', '14 12', '10 12'], 1, 'a[1] + a[2] = 10 and the total is 20.'],
  ['o', `Map<Integer, Integer> seen = new HashMap<>();
int sum = 0, res = 0;
for (int x : new int[]{1, 1, 1}) {
    sum += x;
    res += seen.getOrDefault(sum - 2, 0);
    seen.merge(sum, 1, Integer::sum);
}
System.out.println(res);`, ['2', '0', '1', '3'], 2, 'Without {0: 1} the subarray from index 0 is missed: 1 instead of 2.'],
  ['o', `Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1));
int sum = 0, res = 0;
for (int x : new int[]{0, 0}) {
    sum += x;
    res += seen.getOrDefault(sum, 0);
    seen.merge(sum, 1, Integer::sum);
}
System.out.println(res);`, ['3', '2', '1', '4'], 0, 'k = 0: [0], [0] and [0, 0]. The equal prefixes give 1 + 2.'],
  ['o', `System.out.println((-7 % 3) + " " + Math.floorMod(-7, 3) + " " + Math.floorMod(7, 3));`, ['2 2 1', '-1 2 1', '-1 -1 1', '1 2 1'], 1, '% takes the sign of the dividend; floorMod is never negative for a positive divisor.'],
  ['o', `int[] a = {4, -1, 2, -7, 5};
int cur = a[0], best = a[0];
for (int i = 1; i < a.length; i++) {
    cur = Math.max(a[i], cur + a[i]);
    best = Math.max(best, cur);
}
System.out.println(cur + " " + best);`, ['3 5', '5 6', '3 6', '5 5'], 3, 'cur runs 4, 3, 5, −2, then a new start with 5. The best stays 5.'],
  ['o', `int[] a = {2, 0, 3};
int[] out = new int[3];
int left = 1, right = 1;
for (int i = 0; i < 3; i++) { out[i] = left; left *= a[i]; }
for (int i = 2; i >= 0; i--) { out[i] *= right; right *= a[i]; }
System.out.println(Arrays.toString(out));`, ['[0, 0, 0]', '[0, 6, 0]', '[3, 6, 2]', '[0, 1, 0]'], 1, 'Only the position of the zero gets the product of the others.'],
  ['o', `int[] d = new int[6];
d[0] += 5; d[3] -= 5;
d[2] += 1; d[5] -= 1;
StringBuilder sb = new StringBuilder();
for (int i = 0, run = 0; i < 5; i++) { run += d[i]; sb.append(run).append(' '); }
System.out.println(sb.toString().trim());`, ['5 5 6 6 1', '5 0 1 -5 0', '5 5 6 1 1', '5 5 5 1 1'], 2, '+5 on 0 … 2 and +1 on 2 … 4.'],
  ['o', `Map<Integer, Integer> first = new HashMap<>(Map.of(0, -1));
int bal = 0, best = 0;
int[] a = {1, 1, 0, 0, 1};
for (int i = 0; i < a.length; i++) {
    bal += a[i] == 1 ? 1 : -1;
    Integer f = first.putIfAbsent(bal, i);
    if (f != null) best = Math.max(best, i - f);
}
System.out.println(best);`, ['5', '3', '2', '4'], 3, 'The balance returns to 0 at index 3: 3 − (−1) = 4.'],
  ['o', `int[] a = {1, 2, 3, 4};
Arrays.parallelPrefix(a, Integer::sum);
System.out.println(Arrays.toString(a));`, ['[0, 1, 3, 6]', '[1, 3, 6, 10]', '[1, 2, 3, 4]', '[10, 9, 7, 4]'], 1, 'In place, without a leading 0.'],
  ['o', `int[] a = {1, 7, 3, 6, 5, 6};
int total = IntStream.of(a).sum(), left = 0, pivot = -1;
for (int i = 0; i < a.length && pivot < 0; i++) {
    if (left == total - left - a[i]) pivot = i;
    left += a[i];
}
System.out.println(pivot + " " + left);`, ['3 17', '3 11', '2 11', '-1 28'], 0, 'At i = 3 left is 11 = 28 − 11 − 6. Afterwards 6 is added.'],
  ['o', `int[] a = {1_500_000_000, 1_500_000_000};
int[] p = new int[3];
long[] q = new long[3];
for (int i = 0; i < 2; i++) { p[i + 1] = p[i] + a[i]; q[i + 1] = q[i] + a[i]; }
System.out.println((p[2] > 0) + " " + (q[2] > 0));`, ['true true', 'false true', 'false false', 'true false'], 1, 'The int prefix overflows to a negative number.'],
  ['o', `int x = 0;
int[] a = {5, 3, 5, 3, 9};
int[] p = new int[6];
for (int i = 0; i < 5; i++) p[i + 1] = p[i] ^ a[i];
System.out.println((p[4] ^ p[0]) + " " + (p[5] ^ p[2]));`, ['0 9', '6 9', '0 15', '16 17'], 2, 'xor is its own inverse: 5^3^5^3 = 0, and 5^3^9 = 6^9 = 15.'],
  ['t', 'What is a prefix sum, and which problem does it solve?', 'p[i] is the sum of the first i elements, with p[0] = 0. The sum over the half-open range [from, to) is p[to] − p[from]. Building costs one pass, O(n), and then every range sum is a subtraction, O(1). For q queries that makes O(n + q) instead of O(n · q).\nThe leading zero avoids the special case for ranges starting at index 0. I use long, because sums of ints overflow easily. The technique requires that the data do not change between queries: an update would have to change all later prefixes. For data with frequent updates I would use a Fenwick tree with O(log n) for both operations.'],
  ['t', 'Derive the solution for “number of subarrays with sum k”.', 'The sum of the range [i, j) is p[j] − p[i]. It equals k exactly when p[i] = p[j] − k. So when I stand at j with the running sum, I need the number of earlier prefixes with the value sum − k. That is a lookup in a map from prefix value to frequency. One pass: add the element to sum, add map.getOrDefault(sum − k, 0) to the result, then merge the sum into the map.\nThe map starts with {0: 1} for the empty prefix; otherwise ranges from index 0 are missing. The lookup comes before the insertion, otherwise with k = 0 the empty range would be counted. O(n) time on average and O(n) memory. A sliding window only works if all numbers are non-negative.'],
  ['t', 'Explain Kadane’s algorithm in two ways.', 'As dynamic programming: let cur be the best sum of a range ending at the current element. Such a range is either the element alone or the element appended to the best range ending just before. So cur = max(x, cur + x), and the answer is the maximum of all cur. A negative past is dropped, because it only makes the sum smaller.\nWith prefix sums: the sum of a range is p[j] − p[i], and for a fixed end j it is largest when p[i] is the lowest earlier prefix. So I keep the running sum and the minimum so far, like buying at the lowest price. Both are O(n) time and O(1) memory. cur and best start with a[0], since starting with 0 yields 0 for all-negative input. To return the range I remember the start whenever I begin anew.'],
  ['t', 'How do you compute the product of all elements except self without division, and why without division?', 'For index i the result is the product of everything before i times the product of everything after i. In the first pass from left to right I write the running product into out[i] before multiplying it with a[i]. In the second pass from right to left I multiply out[i] by a running suffix product. That is O(n) time and constant extra memory, apart from the output.\nDivision by a[i] fails if a[i] is 0, and one would need special cases for one zero and for several zeros. The prefix/suffix solution handles them on its own. The same frame, left information combined with right information, solves rain water, the Candy problem and “maximum after removing one element”. I would also ask whether the products fit into an int.'],
  ['t', 'What is a difference array? Give a realistic use.', 'It stores the change from each position to the next. Adding v to the range l to r changes only two entries: d[l] += v and d[r + 1] −= v. After all updates, the running sum over d gives the final values. So m updates and one read cost O(m + n) instead of O(m · n). It is the counterpart of prefix sums, which support many reads on fixed data.\nReal examples: number of guests per day from a list of bookings (arrival +1, day after departure −1), peak number of parallel sessions, seats occupied between stops. If the coordinates are timestamps, I use a TreeMap from time to change and go through it in order. In a database it is the well-known query with +1 and −1 events and a window sum.'],
  ['t', 'For which operations does the prefix technique work?', 'The operation must be associative, so that prefixes can be extended, and it needs an inverse, so that the front part can be removed. Sums work with subtraction, xor is its own inverse, counts per letter can be subtracted component by component, and products work if there are no zeros. For matrices the same holds with inclusion and exclusion of four rectangles.\nMinimum, maximum and gcd have no inverse: if the prefix minimum is 2, I cannot tell whether the 2 lies in the part I want to exclude. For static data a sparse table helps, since overlapping ranges do no harm there, and for changing data a segment tree. What still works for min and max is prefix combined with suffix, for “everything except i” or for a split.'],
  ['t', 'Longest subarray with equally many zeros and ones: explain the idea and the details.', 'I count a 0 as −1 and a 1 as +1. A range has equally many of both exactly if its sum is 0, so if the prefixes before and after it are equal. I pass through the array with a running balance and store for each value the first index at which it occurred. When a value occurs again, the range between has sum 0, and its length is i minus the stored index.\nThe map starts with 0 → −1, so that a range from the beginning gets the right length. Only the first occurrence is kept (putIfAbsent), since the earliest start gives the longest range. O(n) time and memory. As the balance lies between −n and n, an array of 2n + 1 could replace the map. The recoding works for every comparison of two counts.'],
  ['t', 'Sliding window or prefix sums with a map: how do you decide?', 'I check whether the condition is monotone. If all numbers are non-negative, extending the window never lowers the sum, and the left edge can be moved without missing anything: a window with O(n) time and O(1) memory. The same applies to “at most k distinct” or “no repeats”.\nIf there are negative numbers, or the condition is an equation such as “sum exactly k” or “divisible by k” or “as many as”, a window has no safe rule. Then I write the condition as a relation between two prefixes and look up the earlier one in a map: O(n) time and O(n) memory. For “shortest with sum at least k” with negatives, the prefixes are combined with a monotonic deque. So I ask first: may the values be negative?'],
  ['t', 'How do 2-D prefix sums work? Derive the formula for a query.', 'p[r][c] is the sum of all cells in rows below r and columns below c (exclusive). To build it I add the cell, the rectangle above and the rectangle on the left, and subtract the overlap, which was counted twice: p[r+1][c+1] = m[r][c] + p[r][c+1] + p[r+1][c] − p[r][c].\nFor the rectangle from (r1, c1) to (r2, c2) inclusive I take the large rectangle up to (r2 + 1, c2 + 1), subtract the part above, p[r1][c2+1], and the part on the left, p[r2+1][c1], and add the corner p[r1][c1], which was removed twice. Building costs O(rows · cols), a query four reads. The extra row and column of zeros avoid special cases at the border. Images use it under the name integral image.'],
  ['t', 'The interviewer changes the task: the array is now updated between queries. What do you propose?', 'With prefix sums an update of one element changes all later prefixes: O(n). If updates are rare, that is acceptable; I would ask for the ratio. If both are frequent, I use a Fenwick tree. It stores partial sums over blocks whose length is given by the lowest set bit of the index. An update moves up with i += i & −i, a prefix query down with i −= i & −i, both O(log n), and the memory is n + 1 longs.\nA segment tree needs more code and memory but also supports minimum, maximum and range updates. A simple middle way is square root decomposition: blocks of √n elements with block sums, O(1) per update and O(√n) per query. For an interview, naming the Fenwick tree and its costs is usually enough.'],
  ['c', 'Subarrays with sum k', 'Write `class SubSum` with `static long count(int[] a, long k)`: the number of non-empty contiguous subarrays with sum `k`, and `static int longest(int[] a, long k)`: the length of the longest one (0 if none). Values may be negative; O(n) each; sums can exceed `int`.', `class SubSum {
    static long count(int[] a, long k) {
        long res = 0, sum = 0;
        int l = 0;
        for (int r = 0; r < a.length; r++) {
            sum += a[r];
            while (sum > k && l <= r) sum -= a[l++];
            if (sum == k) res++;
        }
        return res;
    }
    static int longest(int[] a, long k) { return 0; }
}`, `checkEq(2L, SubSum.count(new int[]{1, 1, 1}, 2), "simple");
checkEq(5L, SubSum.count(new int[]{1, 2, 3, -3, 3}, 3), "with negatives");
checkEq(3L, SubSum.count(new int[]{0, 0}, 0), "zeros");
checkEq(0L, SubSum.count(new int[]{1}, 0), "the empty range does not count");
int m = Integer.MAX_VALUE;
checkEq(1L, SubSum.count(new int[]{m, m, m}, 3L * m), "beyond int");
checkEq(4, SubSum.longest(new int[]{1, -1, 5, -2, 3}, 3), "longest from index 0");
checkEq(2, SubSum.longest(new int[]{-2, -1, 2, 1}, 1), "longest inside");
checkEq(0, SubSum.longest(new int[]{1, 2}, 7), "none");
checkEq(5_000_050_000L, SubSum.count(new int[100_000], 0), "result needs long");`, `class SubSum {
    static long count(int[] a, long k) {
        java.util.Map<Long, Integer> seen = new java.util.HashMap<>();
        seen.put(0L, 1);
        long res = 0, sum = 0;
        for (int x : a) {
            sum += x;
            res += seen.getOrDefault(sum - k, 0);
            seen.merge(sum, 1, Integer::sum);
        }
        return res;
    }
    static int longest(int[] a, long k) {
        java.util.Map<Long, Integer> first = new java.util.HashMap<>();
        first.put(0L, -1);
        long sum = 0;
        int best = 0;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            Integer f = first.get(sum - k);
            if (f != null) best = Math.max(best, i - f);
            first.putIfAbsent(sum, i);
        }
        return best;
    }
}`],
  ['c', 'Peak occupancy', 'Write `class Hotel` with `static int[] guests(int days, int[][] stays)`: each stay is `{arrival, departure, persons}` with 0 ≤ arrival < departure ≤ days; the guests are there from the arrival day up to the day **before** departure. Return the number of guests per day. O(days + stays).', `class Hotel {
    static int[] guests(int days, int[][] stays) {
        int[] out = new int[days];
        for (int[] s : stays) { out[s[0]] += s[2]; out[s[1]] -= s[2]; }
        return out;
    }
}`, `checkEq("[2, 5, 3, 0]", Arrays.toString(Hotel.guests(4, new int[][]{{0, 2, 2}, {1, 3, 3}})), "overlap");
checkEq("[1, 1]", Arrays.toString(Hotel.guests(2, new int[][]{{0, 2, 1}})), "until the end");
checkEq("[0, 0, 0]", Arrays.toString(Hotel.guests(3, new int[0][])), "no stays");
int[][] many = new int[100_000][];
for (int i = 0; i < many.length; i++) many[i] = new int[]{0, 100_000, 1};
int[] g = Hotel.guests(100_000, many);
check(g[0] == 100_000 && g[99_999] == 100_000, "many long stays");`, `class Hotel {
    static int[] guests(int days, int[][] stays) {
        int[] d = new int[days + 1];
        for (int[] s : stays) { d[s[0]] += s[2]; d[s[1]] -= s[2]; }
        int[] out = new int[days];
        for (int i = 0, run = 0; i < days; i++) { run += d[i]; out[i] = run; }
        return out;
    }
}`],
  ['c', 'Best range with its borders', 'Write `class Best` with `static int[] range(int[] a)`: `{from, to}` (both inclusive) of the contiguous range with the largest sum; for equal sums the one with the smallest `from`, then the smallest `to`. `a` is not empty. Sums need `long`. O(n) time, O(1) memory.', `class Best {
    static int[] range(int[] a) {
        long cur = 0, best = 0;
        int start = 0, from = 0, to = 0;
        for (int i = 0; i < a.length; i++) {
            cur += a[i];
            if (cur > best) { best = cur; from = start; to = i; }
            if (cur < 0) { cur = 0; start = i + 1; }
        }
        return new int[]{from, to};
    }
}`, `checkEq("[3, 6]", Arrays.toString(Best.range(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4})), "classic");
checkEq("[1, 1]", Arrays.toString(Best.range(new int[]{-3, -1, -2})), "only negatives");
checkEq("[0, 0]", Arrays.toString(Best.range(new int[]{7})), "single");
checkEq("[0, 2]", Arrays.toString(Best.range(new int[]{1, -1, 5})), "smallest from: a zero past is kept");
checkEq("[0, 0]", Arrays.toString(Best.range(new int[]{5, 0, 0})), "smallest to");
int m = Integer.MAX_VALUE;
checkEq("[0, 2]", Arrays.toString(Best.range(new int[]{m, m, m})), "beyond int");`, `class Best {
    static int[] range(int[] a) {
        long cur = a[0], best = a[0];
        int start = 0, from = 0, to = 0;
        for (int i = 1; i < a.length; i++) {
            if (cur < 0) { cur = a[i]; start = i; }     // a past of exactly 0 is kept: smaller from
            else cur += a[i];
            if (cur > best) { best = cur; from = start; to = i; }
        }
        return new int[]{from, to};
    }
}`],
],
'binary-search': [
  ['m', 'How many comparisons does binary search need at most for about a million elements?', ['20', '100', '1000', '500 000'], 0, 'log₂ 1 000 000 ≈ 20.'],
  ['m', 'Why is `(lo + hi) / 2` dangerous?', ['It rounds up', 'It is slower than a shift', 'It never reaches hi', 'The sum can overflow and become negative'], 3, 'Two values above a billion exceed the int range.'],
  ['m', 'In the closed-range version, why is the condition `lo <= hi`?', ['To save a round', 'Because hi starts at n', 'To avoid overflow', 'A range with one element still has to be examined'], 3, 'With < an element at lo == hi would be skipped.'],
  ['m', 'In the “first yes” template, what happens on a yes at mid?', ['`return mid`', '`hi = mid - 1`', '`lo = mid`', '`hi = mid`'], 3, 'mid may itself be the border and must be kept.'],
  ['m', 'What does the “first yes” template return if there is no yes?', ['−1', '0', 'An exception', 'The original hi, for example n'], 3, 'lo wanders to the end of the range.'],
  ['m', 'How many times does x occur in a sorted array?', ['`upperBound(x) - lowerBound(x)`', '`lowerBound(x) + 1`', '`binarySearch(x)`', '`upperBound(x)`'], 0, 'Both borders in O(log n), even with many duplicates.'],
  ['m', '`Arrays.binarySearch(a, x)` returns −1. What does it say?', ['An error occurred', 'x is at index 1', 'a is empty for certain', 'x is smaller than all elements: insertion point 0'], 3, '−(0) − 1 = −1, so x would be inserted at the front.'],
  ['m', 'What does `Arrays.binarySearch` return if x occurs several times?', ['The first index', 'The last index', 'Any one of the matching indices', '−1'], 2, 'The documentation does not guarantee which one.'],
  ['m', 'What happens if you call `Arrays.binarySearch` on an unsorted array?', ['IllegalArgumentException', 'It sorts first', 'The result is undefined', 'It searches linearly'], 2, 'There is no check, since that would cost O(n).'],
  ['m', 'Rotated array without duplicates: `a[lo] <= a[mid]`. What does that tell you?', ['The left half is sorted', 'The right half is sorted', 'The target is on the left', 'The array is not rotated'], 0, 'No break lies between lo and mid.'],
  ['m', 'What is the worst case for searching a rotated array WITH duplicates?', ['O(log n)', 'O(n log n)', 'O(1)', 'O(n)'], 3, 'If a[lo], a[mid] and a[hi] are equal, you can only shrink by one.'],
  ['m', 'Why does the search for a peak work in an unsorted array?', ['If the right neighbour is larger, a peak certainly exists on the right', 'Every array is partly sorted', 'It checks all elements', 'Peaks are always in the middle'], 0, 'The kept half is certain to contain an answer.'],
  ['m', 'Koko Eating Bananas: what is searched with binary search?', ['The piles', 'The hours', 'The eating speed', 'The largest pile'], 2, 'The possible speeds from 1 to max form the search space.'],
  ['m', 'What is the smallest possible capacity to start with when shipping packages in d days?', ['1', 'total / 2', 'The number of packages', 'The heaviest package'], 3, 'Below that one package never fits.'],
  ['m', 'What does “binary search on the answer” cost with an O(n) check?', ['O(n log(range))', 'O(log n)', 'O(n · range)', 'O(n²)'], 0, 'One check per halving of the range.'],
  ['m', 'Which combination can loop forever with two elements?', ['`lo = mid + 1` and `hi = mid`', '`lo = mid` with mid rounded down', '`hi = mid - 1` and `lo = mid + 1`', '`return mid`'], 1, 'With hi = lo + 1, mid equals lo, and nothing changes.'],
  ['m', 'How do you find the minimum of a rotated array without duplicates?', ['Compare a[mid] with a[0] only', 'Compare a[mid] with a[hi]', 'Compare neighbours linearly', 'Search for 0'], 1, 'a[mid] > a[hi] means that the break lies on the right of mid.'],
  ['m', 'A matrix is sorted row by row, each row starting above the previous one’s end. How do you search it in O(log(r · c))?', ['Search each row', 'Treat it as one array: row `i / cols`, column `i % cols`', 'Start at the centre', 'Sort the columns'], 1, 'The index of the virtual array is converted into row and column.'],
  ['m', 'Median of two sorted arrays: why search in the shorter array?', ['It is more likely to contain the median', 'So that the cut in the other array stays in range', 'It is sorted better', 'To avoid duplicates'], 1, 'j = (m + n + 1)/2 − i lies between 0 and n only if m ≤ n.'],
  ['m', 'How should a binary search over `double` values end?', ['`while (lo < hi)`', 'When mid is an integer', 'After a fixed number of rounds, such as 100', 'When lo == hi'], 2, 'A tiny epsilon can be smaller than the distance between neighbouring doubles.'],
  ['o', `int[] a = {1, 3, 5, 7, 9, 11, 13};
int lo = 0, hi = 6;
StringBuilder sb = new StringBuilder();
while (lo <= hi) {
    int mid = (lo + hi) >>> 1;
    sb.append(a[mid]).append(' ');
    if (a[mid] == 11) break;
    if (a[mid] < 11) lo = mid + 1; else hi = mid - 1;
}
System.out.println(sb.toString().trim());`, ['7 9 11', '7 11', '1 3 5 7 9 11', '7 13 11'], 1, 'mid = 3 (7), then lo = 4 and mid = 5 (11).'],
  ['o', `int[] a = {2, 4, 6, 8};
System.out.println(Arrays.binarySearch(a, 6) + " " + Arrays.binarySearch(a, 5) + " " + Arrays.binarySearch(a, 9));`, ['2 -1 -1', '3 -3 -5', '2 -3 -5', '2 -2 -4'], 2, 'Insertion point 2 gives −3, insertion point 4 gives −5.'],
  ['o', `int lo = 1_500_000_000, hi = 2_000_000_000;
System.out.println(((lo + hi) / 2 < 0) + " " + ((lo + hi) >>> 1));`, ['true 1750000000', 'false 1750000000', 'true -397483648', 'false 875000000'], 0, 'The sum is negative as an int; >>> interprets it as unsigned.'],
  ['o', `int[] a = {5, 7, 7, 8, 8, 10};
int lo = 0, hi = a.length;
while (lo < hi) {
    int mid = (lo + hi) >>> 1;
    if (a[mid] > 7) hi = mid; else lo = mid + 1;
}
System.out.println(lo);`, ['1', '2', '4', '3'], 3, 'First index with a value above 7: index 3.'],
  ['o', `int[] a = {1, 2, 3};
int lo = 0, hi = a.length;
while (lo < hi) {
    int mid = (lo + hi) >>> 1;
    if (a[mid] >= 9) hi = mid; else lo = mid + 1;
}
System.out.println(lo);`, ['-1', '3', '2', '0'], 1, 'No element is ≥ 9, so the result is n = 3.'],
  ['o', `int[] a = {4, 5, 6, 7, 0, 1, 2};
int lo = 0, hi = a.length - 1, rounds = 0;
while (lo < hi) {
    int mid = (lo + hi) >>> 1;
    if (a[mid] > a[hi]) lo = mid + 1; else hi = mid;
    rounds++;
}
System.out.println(a[lo] + " " + lo + " " + rounds);`, ['0 4 3', '0 4 2', '4 0 3', '2 6 2'], 0, 'mid 3 → lo 4; mid 5 → hi 5; mid 4 → hi 4: three rounds.'],
  ['o', `int[] piles = {3, 6, 7, 11};
int k = 4;
long hours = 0, wrong = 0;
for (int p : piles) { hours += (p + k - 1) / k; wrong += p / k; }
System.out.println(hours + " " + wrong);`, ['6 5', '8 8', '8 4', '7 5'], 2, 'Rounded up: 1 + 2 + 2 + 3 = 8. Rounded down: 0 + 1 + 1 + 2 = 4.'],
  ['o', `int[] w = {7, 2, 5, 10, 8};
int cap = 15, days = 1, load = 0;
for (int x : w) {
    if (load + x > cap) { days++; load = 0; }
    load += x;
}
System.out.println(days + " " + load);`, ['2 18', '3 8', '3 18', '4 8'], 1, '7 + 2 + 5 = 14, then 10, then 8: three days.'],
  ['o', `int x = 30, lo = 1, hi = x;
while (lo < hi) {
    int mid = (lo + hi) >>> 1;
    if (mid > x / mid) hi = mid; else lo = mid + 1;
}
System.out.println(lo + " " + (lo - 1));`, ['5 4', '6 5', '7 6', '30 29'], 1, 'The first r with r · r > 30 is 6, so the root is 5.'],
  ['o', `int[] a = {1, 2, 1, 3, 5, 6, 4};
int lo = 0, hi = a.length - 1;
while (lo < hi) {
    int mid = (lo + hi) >>> 1;
    if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
}
System.out.println(lo + " " + a[lo]);`, ['1 2', '6 4', '5 6', '3 3'], 2, 'mid = 3: 3 < 5, go right; mid = 5: 6 > 4, keep; mid = 4: 5 < 6, go right.'],
  ['o', `int lo = 0, hi = 1, rounds = 0;
while (lo < hi && rounds < 100) {
    int mid = (lo + hi) / 2;
    lo = mid;
    rounds++;
}
System.out.println(rounds);`, ['1', '2', '100', '0'], 2, 'mid is always 0, so lo never moves. Only the limit ends the loop.'],
  ['o', `TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30));
System.out.println(t.floor(25) + " " + t.ceiling(20) + " " + t.higher(20) + " " + t.lower(10));`, ['20 20 30 null', '20 30 30 10', '30 20 30 null', '20 20 20 0'], 0, 'floor is ≤, ceiling is ≥, higher is >, lower is <. A missing neighbour is null.'],
  ['t', 'Write down the two binary search templates and explain their invariants.', 'Exact search: lo = 0, hi = n − 1, while (lo <= hi). Invariant: if the target exists, it lies in the closed range [lo, hi]. After a comparison mid is excluded, so lo = mid + 1 or hi = mid − 1. When the range is empty, the target does not exist, and lo is the insertion point.\nFirst yes: lo = 0, hi = n, while (lo < hi). Invariant: everything left of lo is no, everything from hi on is yes. If mid is a yes, hi = mid, since it may be the border itself; otherwise lo = mid + 1. At the end lo == hi is the first yes or n. It ends, because mid is rounded down and is therefore always smaller than hi. Errors arise from mixing the two: hi = mid together with lo <= hi never ends.'],
  ['t', 'How do you find the first and last position of a value in a sorted array, and why not search outwards from a hit?', 'I search for two borders. The first position is the first index with a[i] ≥ x. The last is the first index with a[i] > x, minus one. If the first border is n or the element there is not x, the value is missing. Each search is O(log n).\nSearching outwards from any hit is O(k) for k occurrences; if all elements are equal, that is O(n), and the logarithmic advantage is gone. The two borders also give the count without iterating: upper minus lower. The same idea counts values in a range [a, b] and is what a B-tree index does for a range query. Arrays.binarySearch is not enough, since with duplicates it returns an arbitrary match.'],
  ['t', 'What does “binary search on the answer” mean? Explain it with an example.', 'Instead of searching an array I search the range of possible answers. It requires a yes/no question “is k enough?” that is monotone: if k is enough, so is every larger k. Then the answers read no … no yes … yes, and I look for the first yes.\nExample Koko: the speeds range from 1 to the largest pile. The check adds up the hours, each pile rounded up, and compares with h: O(n). With the binary search that is O(n log max). Other examples: the smallest ship capacity for d days, the smallest maximum sum when splitting an array into k parts, the largest minimum distance between placed objects. I recognise these tasks by phrases such as “smallest … such that” or “minimise the maximum”, and I always justify the monotonicity.'],
  ['t', 'Explain searching in a rotated sorted array. What changes with duplicates?', 'If I split a rotated array at mid, at least one of the halves contains no break and is sorted. a[lo] ≤ a[mid] shows that it is the left one, otherwise it is the right one. For the sorted half two comparisons tell whether the target lies between its ends. If so, I continue there, otherwise in the other half. Each round halves the range: O(log n).\nWith duplicates a[lo], a[mid] and a[hi] can be equal, as in {1, 0, 1, 1, 1}. Then neither half is recognisable as sorted, and I can only drop one element on each side. In the worst case, when nearly all are equal, that is O(n), and no algorithm can do better, since the one different element could be anywhere.'],
  ['t', 'Which bug did the binary search in the JDK contain, and how do you avoid it?', 'It computed the middle as (low + high) / 2. For arrays with more than 2³⁰ elements the sum exceeds Integer.MAX_VALUE, becomes negative, and the array access fails with an ArrayIndexOutOfBoundsException. The bug was found in 2006, years after the code had been written, and the same line was in many textbooks.\nToday the JDK uses (low + high) >>> 1: the unsigned shift interprets the overflowed sum correctly. Alternatively low + (high − low) / 2. For normal arrays the error is hardly ever visible, but with binary search on the answer, for example over speeds up to 2·10⁹, it occurs at once. There I use long. The lesson: also simple, proven code can have untested ranges.'],
  ['t', 'Why can you find a peak in an unsorted array in O(log n)?', 'A peak is an element larger than its neighbours, with the outside counting as minus infinity. I compare a[mid] with a[mid + 1]. If the right neighbour is larger, I walk uphill to the right in my mind: either it goes up to the last element, which is then a peak, or it goes down somewhere, and the point before that is a peak. So the right half certainly contains one. Otherwise the same argument applies to the left half including mid.\nEach round halves the range and keeps the guarantee, so the last remaining element is a peak. It need not be the largest, and other peaks can be missed. The example shows that binary search does not need sorted data, but a test that says which half certainly contains a solution.'],
  ['t', 'Explain the O(log(min(m, n))) solution for the median of two sorted arrays.', 'I look for a cut through both arrays so that the left parts together contain (m + n + 1)/2 elements and no element on the left is greater than one on the right. If I choose the cut i in the shorter array, the cut j in the other is determined. So I only need a binary search over i from 0 to m.\nThe cut is correct if a[i − 1] ≤ b[j] and b[j − 1] ≤ a[i]. If a[i − 1] > b[j], i is too large, otherwise too small. Missing neighbours at the border count as minus or plus infinity. With an odd total the median is the largest element on the left, with an even one the mean of the largest on the left and the smallest on the right. I would first offer the merge solution in O(m + n), and then this one.'],
  ['t', 'When should you use a TreeMap or TreeSet instead of binary search on an array?', 'If the data change. Inserting into a sorted array costs O(n) for shifting, even if the position is found in O(log n). A TreeSet inserts, deletes and searches in O(log n) and offers floor, ceiling, higher and lower directly, which are exactly the border searches. For a time-based key-value store with arbitrary timestamps, floorEntry is the natural solution.\nIf the data are static or are only appended in order, the sorted array is better: it needs a fraction of the memory, since there are no node objects, and has good cache locality, so that searches are faster in practice. With timestamps in ascending order an ArrayList plus binary search is therefore a good answer too. I would mention both and ask for the pattern of access.'],
  ['t', 'A colleague’s binary search hangs in production now and then. How do you find the error?', 'Endless loops in binary search nearly always mean that the range no longer shrinks. I test by hand with two elements, lo = 0 and hi = 1. If the code contains lo = mid with mid rounded down, then mid = 0 and nothing changes. Remedy: round up, or rewrite the question as “first yes” with lo = mid + 1. The second suspect is hi = mid together with lo <= hi: at lo == hi it goes on forever.\nThird, I check whether mid can overflow. Then I write tests with sizes 0, 1, 2, 3, targets below, above, between and equal to the elements, and compare with a linear search on random arrays. This finds practically all errors in a second. In production code I would use Arrays.binarySearch or a TreeMap, unless something special is needed.'],
  ['t', 'How would you implement a key-value store that returns the value valid at a given time?', 'For each key I keep a list of (timestamp, value) pairs, in a HashMap from key to list. If the timestamps of set calls are ascending, as usually stated, appending is O(1), and the list is sorted automatically. get(key, t) needs the last entry with timestamp ≤ t: with binary search I look for the first entry with timestamp > t and take the one before. If the index is 0, there is no value yet. O(log n) per query.\nIf timestamps can arrive in any order, I use a TreeMap per key and floorEntry(t): O(log n) for both operations. For several threads: ConcurrentHashMap with ConcurrentSkipListMap as value. I would also ask how long old versions must be kept, because the lists grow without limit.'],
  ['c', 'Bounds', 'Write `class Bounds` with `static int lower(int[] a, int x)` (first index with a[i] ≥ x, or a.length), `static int upper(int[] a, int x)` (first index with a[i] > x, or a.length) and `static int countBetween(int[] a, int from, int to)`: the number of values in [from, to], 0 if from > to. `a` is sorted ascending; O(log n).', `class Bounds {
    static int lower(int[] a, int x) {
        int i = java.util.Arrays.binarySearch(a, x);
        return i >= 0 ? i : -1;
    }
    static int upper(int[] a, int x) { return lower(a, x) + 1; }
    static int countBetween(int[] a, int from, int to) { return upper(a, to) - lower(a, from); }
}`, `int[] a = {5, 7, 7, 8, 8, 8, 10};
checkEq(3, Bounds.lower(a, 8), "lower 8");
checkEq(6, Bounds.upper(a, 8), "upper 8");
checkEq(1, Bounds.lower(a, 6), "between two values");
checkEq(0, Bounds.lower(a, -5), "below all");
checkEq(7, Bounds.lower(a, 11), "above all");
checkEq(7, Bounds.upper(a, Integer.MAX_VALUE), "MAX_VALUE");
checkEq(5, Bounds.countBetween(a, 6, 9), "7 7 8 8 8");
checkEq(0, Bounds.countBetween(a, 9, 9), "nothing there");
checkEq(0, Bounds.countBetween(a, 9, 5), "from > to");
checkEq(0, Bounds.lower(new int[0], 1), "empty");
int[] same = new int[1_000_000];
checkEq(1_000_000, Bounds.upper(same, 0) - Bounds.lower(same, 0), "all equal");`, `class Bounds {
    static int lower(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] >= x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    static int upper(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    static int countBetween(int[] a, int from, int to) {
        return from > to ? 0 : upper(a, to) - lower(a, from);
    }
}`],
  ['c', 'Split into k parts', 'Write `class Split` with `static long smallestMax(int[] a, int k)`: divide `a` (values ≥ 0, length ≥ k ≥ 1) into at most k contiguous parts so that the **largest part sum is as small as possible**; return that sum. O(n log(sum)). The sums exceed `int`.', `class Split {
    static long smallestMax(int[] a, int k) {
        long sum = 0;
        for (int x : a) sum += x;
        return (sum + k - 1) / k;
    }
}`, `checkEq(18L, Split.smallestMax(new int[]{7, 2, 5, 10, 8}, 2), "classic");
checkEq(9L, Split.smallestMax(new int[]{1, 2, 3, 4, 5}, 2), "1 2 3 | 4 5");
checkEq(4L, Split.smallestMax(new int[]{1, 4, 4}, 3), "one each");
checkEq(15L, Split.smallestMax(new int[]{1, 2, 3, 4, 5}, 1), "one part");
checkEq(0L, Split.smallestMax(new int[]{0, 0}, 2), "zeros");
int[] big = new int[10_000];
Arrays.fill(big, 1_000_000_000);
checkEq(5_000_000_000_000L, Split.smallestMax(big, 2), "beyond int");`, `class Split {
    static long smallestMax(int[] a, int k) {
        long lo = 0, hi = 0;
        for (int x : a) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (parts(a, mid) <= k) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    private static int parts(int[] a, long limit) {
        int parts = 1;
        long sum = 0;
        for (int x : a) {
            if (sum + x > limit) { parts++; sum = 0; }
            sum += x;
        }
        return parts;
    }
}`],
  ['c', 'Rotated array', 'Write `class Rot` with `static int search(int[] a, int x)`: the index of `x` in a rotated ascending array **without duplicates**, or −1, and `static int rotation(int[] a)`: the index of the smallest element (0 for an empty array). Both O(log n).', `class Rot {
    static int search(int[] a, int x) {
        int i = java.util.Arrays.binarySearch(a, x);
        return i >= 0 ? i : -1;
    }
    static int rotation(int[] a) { return 0; }
}`, `int n = 50;
for (int shift = 0; shift < n; shift++) {
    int[] a = new int[n];
    for (int i = 0; i < n; i++) a[(i + shift) % n] = 2 * i;
    checkEq(shift, Rot.rotation(a), "rotation " + shift);
    for (int i = 0; i < n; i++) {
        checkEq((i + shift) % n, Rot.search(a, 2 * i), "shift " + shift + ", value " + 2 * i);
        checkEq(-1, Rot.search(a, 2 * i + 1), "missing value " + (2 * i + 1));
    }
}
checkEq(-1, Rot.search(new int[0], 1), "empty");
checkEq(0, Rot.rotation(new int[0]), "empty rotation");
checkEq(1, Rot.search(new int[]{3, 1}, 1), "two elements");`, `class Rot {
    static int search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) return mid;
            if (a[lo] <= a[mid]) {
                if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
    static int rotation(int[] a) {
        if (a.length == 0) return 0;
        int lo = 0, hi = a.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > a[hi]) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}`],
],
'sorting-algorithms': [
  ['m', 'What does it mean that a sort is stable?', ['It never exceeds O(n log n)', 'It works in place', 'It gives the same time for each input', 'Equal elements keep their original order'], 3, 'Stability concerns elements that compare as equal.'],
  ['m', 'Which of these sorts is NOT stable?', ['Insertion sort', 'Merge sort', 'Heap sort', 'Bubble sort'], 2, 'Heap sort moves elements over long distances.'],
  ['m', 'What is the running time of insertion sort on an already sorted array?', ['O(1)', 'O(n log n)', 'O(n²)', 'O(n)'], 3, 'One comparison per element, no shifting.'],
  ['m', 'When does quicksort with the last element as pivot become quadratic?', ['On sorted input', 'On random input', 'On short arrays', 'Never'], 0, 'One part is empty in each round, so there are n levels.'],
  ['m', 'What does building a heap bottom-up cost?', ['O(log n)', 'O(n log n)', 'O(n²)', 'O(n)'], 3, 'Most nodes are near the bottom and move only a few levels.'],
  ['m', 'Where are the children of node i in an array heap with root at index 0?', ['i + 1 and i + 2', '2i and 2i + 1', '2i + 1 and 2i + 2', 'i/2 and i/2 + 1'], 2, '2i and 2i + 1 would hold for a root at index 1.'],
  ['m', 'Which algorithm does `Arrays.sort(int[])` mainly use?', ['TimSort', 'Heap sort', 'Dual-pivot quicksort', 'Radix sort'], 2, 'TimSort is used for object arrays and lists.'],
  ['m', 'Which algorithm does `List.sort` use?', ['TimSort', 'Quicksort', 'Counting sort', 'Selection sort'], 0, 'A stable merge sort that exploits sorted runs.'],
  ['m', 'Why does Java promise no stability for `Arrays.sort(int[])`?', ['It would be too slow', 'It is a bug', 'ints are never equal', 'Equal ints cannot be told apart'], 3, 'Nobody could observe the difference.'],
  ['m', 'What is the lower bound for the worst case of sorting by comparisons?', ['about n log n', 'n', 'n²', 'log n'], 0, 'log₂(n!) comparisons are needed to tell n! orders apart.'],
  ['m', 'When is counting sort a good choice?', ['For arbitrary doubles', 'For long strings', 'For linked lists', 'For integers from a small range'], 3, 'It costs O(n + k), so k must not be much larger than n.'],
  ['m', 'Which sort suits a singly linked list best?', ['Heap sort', 'Quicksort with random pivot', 'Merge sort', 'Counting sort'], 2, 'It only reads forward and needs no index access.'],
  ['m', 'What does quickselect cost on average for the k-th element?', ['O(n)', 'O(k)', 'O(n log n)', 'O(log n)'], 0, 'Only one part is processed further.'],
  ['m', 'K-th largest element of a stream of unknown length: which structure?', ['A max-heap of all elements', 'A sorted array', 'Quickselect', 'A min-heap of size k'], 3, 'The root is the smallest of the k largest elements.'],
  ['m', 'What is wrong with the comparator `(a, b) -> a - b` for `Integer`?', ['It sorts descending', 'The difference can overflow', 'It is not stable', 'It does not compile'], 1, 'For 2 000 000 000 and −2 000 000 000 the sign is wrong.'],
  ['m', 'What does “Comparison method violates its general contract!” tell you?', ['The list is null', 'The comparator contradicts itself', 'The list is too long', 'The elements are not Comparable'], 1, 'TimSort noticed inconsistent answers, e.g. never returning 0.'],
  ['m', 'How much extra memory does an ordinary merge sort for arrays need?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 2, 'One auxiliary array, plus a stack of depth log n.'],
  ['m', 'What does a three-way partition improve?', ['Stability', 'Input with many equal keys', 'Memory', 'Sorted input'], 1, 'Elements equal to the pivot are finished and not passed on.'],
  ['m', 'Merge Intervals: what do you sort by?', ['Length', 'End', 'Start', 'Number of overlaps'], 2, 'Then each interval can overlap only with the last one of the result.'],
  ['m', 'How many swaps does selection sort make at most?', ['n − 1', 'n²/2', 'n log n', '2n'], 0, 'One per position. It is therefore good if writing is expensive.'],
  ['o', `int[] a = {3, 1, 2};
int swaps = 0;
for (int i = 0; i < a.length; i++)
    for (int j = 0; j + 1 < a.length - i; j++)
        if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swaps++; }
System.out.println(swaps + " " + a[0]);`, ['3 1', '2 1', '1 1', '2 3'], 1, 'Bubble sort swaps as often as there are inversions: (3, 1) and (3, 2).'],
  ['o', `int[] a = {4, 3, 2, 1};
int shifts = 0;
for (int i = 1; i < a.length; i++) {
    int x = a[i], j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; shifts++; }
    a[j + 1] = x;
}
System.out.println(shifts);`, ['4', '3', '10', '6'], 3, 'All n(n − 1)/2 = 6 pairs are inversions.'],
  ['o', `int[] a = {5, 9, 1, 7, 4};
int hi = 4, p = 0;
for (int i = 0; i < hi; i++)
    if (a[i] < a[hi]) { int t = a[i]; a[i] = a[p]; a[p++] = t; }
int t = a[p]; a[p] = a[hi]; a[hi] = t;
System.out.println(p + " " + Arrays.toString(a));`, ['1 [1, 4, 5, 7, 9]', '1 [1, 9, 5, 7, 4]', '2 [1, 4, 5, 7, 9]', '0 [4, 9, 1, 7, 5]'], 0, 'Only the 1 is below the pivot 4. The 4 is swapped with the 9 at index 1.'],
  ['o', `List<String> l = new ArrayList<>(List.of("pear", "fig", "kiwi", "nut", "lime"));
l.sort(Comparator.comparingInt(String::length));
System.out.println(l);`, ['[fig, nut, kiwi, lime, pear]', '[fig, nut, pear, kiwi, lime]', '[nut, fig, pear, kiwi, lime]', '[pear, kiwi, lime, fig, nut]'], 1, 'Stable: words of equal length keep their original order.'],
  ['o', `Integer[] a = {2_000_000_000, -2_000_000_000};
Arrays.sort(a, (x, y) -> x - y);
System.out.println(a[0] > a[1]);`, ['false', 'true', 'An exception', 'null'], 1, 'The difference overflows, so the larger value is placed first.'],
  ['o', `int[] count = new int[4];
for (int x : new int[]{3, 1, 0, 3, 1, 3}) count[x]++;
for (int i = 1; i < 4; i++) count[i] += count[i - 1];
System.out.println(Arrays.toString(count));`, ['[1, 2, 0, 3]', '[1, 3, 3, 6]', '[0, 1, 3, 3]', '[1, 3, 6, 6]'], 1, 'Counts 1, 2, 0, 3 become the running totals 1, 3, 3, 6.'],
  ['o', `PriorityQueue<Integer> h = new PriorityQueue<>();
for (int x : new int[]{7, 2, 9, 4, 8}) {
    h.add(x);
    if (h.size() > 2) h.poll();
}
System.out.println(h.peek());`, ['9', '4', '8', '2'], 2, 'The min-heap keeps the two largest, 8 and 9. The root is the second largest.'],
  ['o', `int[] a = {1, 9, 5, 3};
int i = 0, n = 4;
while (2 * i + 1 < n) {
    int c = 2 * i + 1;
    if (c + 1 < n && a[c + 1] > a[c]) c++;
    if (a[i] >= a[c]) break;
    int t = a[i]; a[i] = a[c]; a[c] = t;
    i = c;
}
System.out.println(Arrays.toString(a));`, ['[9, 3, 5, 1]', '[9, 1, 5, 3]', '[9, 5, 3, 1]', '[5, 9, 1, 3]'], 0, 'The 1 changes places with 9, then with its child 3.'],
  ['o', `Integer[] a = {5, 1, 4};
Arrays.sort(a, Collections.reverseOrder());
int[] b = {5, 1, 4};
Arrays.sort(b, 1, 3);
System.out.println(Arrays.toString(a) + " " + Arrays.toString(b));`, ['[1, 4, 5] [1, 4, 5]', '[5, 4, 1] [5, 4, 1]', '[5, 4, 1] [5, 1, 4]', '[5, 4, 1] [1, 5, 4]'], 2, 'The range [1, 3) contains 1 and 4, which are already in order.'],
  ['o', `String[] n = {"3", "30", "34", "5", "9"};
Arrays.sort(n, (x, y) -> (y + x).compareTo(x + y));
System.out.println(String.join("", n));`, ['9534303', '9534330', '9543303', '3303459'], 1, '3 comes before 30 because 330 > 303.'],
  ['o', `static int merges = 0;
static int sort(int n) { if (n < 2) return 0; merges++; return n + sort(n / 2) + sort(n - n / 2); }
System.out.println(sort(8) + " " + merges);`, ['24 7', '64 8', '24 8', '16 7'], 0, 'Three levels with 8 steps each, and n − 1 = 7 merges.'],
  ['o', `Integer[] a = new Integer[1000];
for (int i = 0; i < 1000; i++) a[i] = i;
int[] calls = {0};
Arrays.sort(a, (x, y) -> { calls[0]++; return Integer.compare(x, y); });
System.out.println(calls[0]);`, ['9976', '1000', '0', '999'], 3, 'TimSort recognises a single run and is finished after n − 1 comparisons.'],
  ['t', 'Compare merge sort and quicksort. When do you choose which?', 'Both divide and conquer. Merge sort splits in the middle and does the work when merging; it needs O(n log n) in every case, is stable, but takes O(n) extra memory. Quicksort does the work when partitioning; on average it is O(n log n) with a small constant, works in place with O(log n) stack, but it is not stable and in the worst case O(n²).\nI choose merge sort when I need stability or a guarantee, for linked lists, and for external sorting of files, because it reads sequentially. I choose quicksort for primitives in memory, where good cache use matters, with a random pivot or median of three and a three-way partition. The JDK decides in the same way: dual-pivot quicksort for primitives, TimSort for objects.'],
  ['t', 'What does stability mean, and when does it matter in practice?', 'A stable sort leaves elements that compare as equal in their original order. With numbers you cannot see it, with objects you can: if a table sorted by date is then sorted by customer, a stable sort keeps the date order within each customer. User interfaces with clickable column headers rely on it.\nIn Java List.sort, Arrays.sort(Object[]) and Stream.sorted on ordered streams are stable; Arrays.sort on primitives makes no promise. Merge, insertion, bubble and a correct counting sort are stable; selection, heap and quicksort are not. If I need several criteria, I still prefer one comparator with thenComparing, since it says what is meant. Radix sort depends on stability: without it each round would destroy the order of the previous digit.'],
  ['t', 'When does quicksort become O(n²), and how is that prevented?', 'When the partitions are extremely uneven, so that one side is empty or nearly so. With the first or last element as pivot that happens on sorted and reverse sorted input, and with a two-way partition also if many elements are equal. Then there are n levels with up to n comparisons, and the recursion depth of n can cause a StackOverflowError.\nCountermeasures: a random pivot, or the median of three or nine elements; a three-way partition that finishes all keys equal to the pivot; recursing into the smaller part and looping over the larger, so that the stack stays at log n. Introsort also counts the depth and switches to heap sort if it gets too large, which guarantees O(n log n). The JDK’s sort for primitives does this since version 14.'],
  ['t', 'How does heap sort work, and why is building the heap O(n)?', 'The array is seen as a complete binary tree; the children of i are at 2i + 1 and 2i + 2. In a max-heap each parent is at least as large as its children. First I build the heap: from the last parent backwards each node sifts down. Then I swap the root, the maximum, with the last element, shorten the heap by one and repair the root. After n − 1 rounds the array is ascending.\nBuilding: a node of height h sinks at most h levels, and there are about n/2^(h+1) nodes of height h. The sum of h · n/2^(h+1) stays below n. So it is linear, although a single repair costs log n. The second phase is O(n log n). In place, guaranteed, but unstable and with poor cache use.'],
  ['t', 'Can sorting be faster than O(n log n)?', 'Not if the algorithm only compares elements. Each comparison gives one of two answers, so with k comparisons at most 2ᵏ cases can be distinguished, but there are n! possible orders. Thus k ≥ log₂(n!), which is about n log₂ n.\nWith knowledge about the values the bound does not apply. Counting sort uses the value as an index: O(n + k) for a range of size k. Radix sort does this digit by digit and sorts 32-bit integers in four passes with 256 buckets. Bucket sort is linear on average for evenly distributed values. The price is extra memory and restrictions on the keys: with a huge range or arbitrary comparators these methods are not applicable. For marks, ages or postcodes they are the best choice.'],
  ['t', 'What does Java use for `Arrays.sort`, and why two different algorithms?', 'For primitives a dual-pivot quicksort with additions: insertion sort for short pieces, merging if the data already consist of a few runs, counting sort for large byte, short and char arrays, and heap sort as protection against deep recursion since Java 14. For objects TimSort, a stable merge sort that detects ascending and descending runs; sorted input needs only n − 1 comparisons.\nThe reasons: with objects stability can be observed and is promised in the documentation, and each comparison is a method call that may be expensive, and TimSort needs few comparisons. With primitives equal values cannot be distinguished, comparisons cost next to nothing, and working in place in the cache is decisive. For large arrays there is parallelSort, which uses the common ForkJoinPool.'],
  ['t', 'How do you find the k-th largest element? Compare at least three solutions.', 'Sorting: O(n log n), one line, and fine for a single query on moderate data. Min-heap of size k: insert each element, remove the smallest when there are more than k; at the end the root is the answer. O(n log k) time and O(k) memory. It leaves the input unchanged and works for streams.\nQuickselect: partition around a random pivot and continue only on the side that contains index n − k. On average n + n/2 + … = O(n), in place, in the worst case O(n²). A three-way partition is needed for many equal values. If the values come from a small range, counting is the simplest: O(n + range). For a stream or small k I take the heap, for one query on an array in memory quickselect.'],
  ['t', 'What must a comparator fulfil, and which mistakes are common?', 'It must define a total order: the sign of compare(a, b) is the opposite of compare(b, a), it is transitive, and if two elements are equal, they behave the same towards all others. It should be consistent with equals if it is used in a TreeSet or TreeMap, since these treat compare == 0 as the same key.\nTypical mistakes: subtracting ints, which overflows; returning only 1 and −1 and never 0; casting a double difference to int, so that 0.5 becomes 0; not handling null; random results for shuffling. TimSort sometimes notices this and throws “Comparison method violates its general contract!”, sometimes it silently returns a wrong order. I use Integer.compare, comparingInt, thenComparing and nullsLast.'],
  ['t', 'How would you sort a 100 GB file with 8 GB of memory?', 'External merge sort. First I read chunks that fit into memory, say 4 GB, sort each with Arrays.sort or a list sort, and write each to a temporary file. That gives 25 sorted runs. Then I merge all of them at once: from each run I keep a buffer, and a priority queue holds the current first element of every run. I take the smallest, write it, and read the next from the same run. Each element costs O(log 25).\nIn total each byte is read twice and written twice, sequentially, which suits disks. Big buffers matter more than the CPU time. With several machines, the data would be partitioned by key ranges first, as in MapReduce. On Linux, sort does exactly this. Databases use the same procedure for large ORDER BY.'],
  ['t', 'Merge Intervals: explain the solution and the choice of the sort key.', 'I sort the intervals by their start. Then I pass through them once and keep the last interval of the result. If the next one starts at or before its end, they overlap, and I set the end to the maximum of both; the maximum is necessary, because the next may lie completely inside. Otherwise the next one is a new interval in the result. O(n log n) for sorting, O(n) for the pass.\nThe sort key is decisive: since the starts ascend, no later interval can overlap with a result interval that has already been closed. For another question, the largest number of non-overlapping intervals, one sorts by the end instead. I clarify whether touching borders count as an overlap, and I copy the arrays if the input must remain unchanged.'],
  ['c', 'Stable merge sort for objects', 'Write `class Merge` with `static <T> void sort(T[] a, java.util.Comparator<? super T> c)`: stable, O(n log n), **without** calling a library sort. The comparator is called at most n · 17 times for n = 100 000.', `class Merge {
    static <T> void sort(T[] a, java.util.Comparator<? super T> c) {
        for (int i = 0; i < a.length; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (c.compare(a[j], a[min]) < 0) min = j;
            T t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }
}`, `String[] w = {"pear", "fig", "kiwi", "nut", "lime", "a"};
Merge.sort(w, Comparator.comparingInt(String::length));
checkEq("[a, fig, nut, pear, kiwi, lime]", Arrays.toString(w), "stable by length");
Integer[] none = {};
Merge.sort(none, Comparator.naturalOrder());
checkEq(0, none.length, "empty");
Integer[] rev = {5, 4, 3, 2, 1};
Merge.sort(rev, Comparator.naturalOrder());
checkEq("[1, 2, 3, 4, 5]", Arrays.toString(rev), "reversed input");
Random r = new Random(5);
int[][] a = new int[100_000][];
for (int i = 0; i < a.length; i++) a[i] = new int[]{r.nextInt(100), i};
long[] calls = {0};
Merge.sort(a, (x, y) -> { calls[0]++; return Integer.compare(x[0], y[0]); });
boolean ok = true;
for (int i = 1; i < a.length; i++) ok &= a[i - 1][0] < a[i][0] || a[i - 1][0] == a[i][0] && a[i - 1][1] < a[i][1];
check(ok, "sorted and stable, 100 000 elements");
check(calls[0] <= 1_700_000, "number of comparisons");`, `class Merge {
    static <T> void sort(T[] a, java.util.Comparator<? super T> c) { sort(a, a.clone(), 0, a.length, c); }

    private static <T> void sort(T[] a, T[] tmp, int lo, int hi, java.util.Comparator<? super T> c) {
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1, i = lo, j = mid;
        sort(a, tmp, lo, mid, c);
        sort(a, tmp, mid, hi, c);
        System.arraycopy(a, lo, tmp, lo, hi - lo);
        for (int k = lo; k < hi; k++) {
            if (i < mid && (j >= hi || c.compare(tmp[i], tmp[j]) <= 0)) a[k] = tmp[i++];
            else a[k] = tmp[j++];
        }
    }
}`],
  ['c', 'Counting sort with negative values', 'Write `class Counting` with `static void sort(int[] a)`: sort in O(n + range) with a counting sort. Values may be negative, the range (max − min) is at most a few million. The array may be empty. No library sort.', `class Counting {
    static void sort(int[] a) {
        int[] count = new int[101];
        for (int x : a) count[x]++;
        int w = 0;
        for (int v = 0; v < count.length; v++) while (count[v]-- > 0) a[w++] = v;
    }
}`, `int[] a = {3, -1, 0, 3, -5, 2};
Counting.sort(a);
checkEq("[-5, -1, 0, 2, 3, 3]", Arrays.toString(a), "with negatives");
Counting.sort(new int[0]);
int[] far = {2_000_000_005, 2_000_000_000, 2_000_000_003};
Counting.sort(far);
checkEq("[2000000000, 2000000003, 2000000005]", Arrays.toString(far), "large values, small range");
int[] low = {Integer.MIN_VALUE + 2, Integer.MIN_VALUE};
Counting.sort(low);
checkEq(Integer.MIN_VALUE, low[0], "MIN_VALUE");
int[] big = new Random(1).ints(1_000_000, -1000, 1000).toArray(), want = big.clone();
Arrays.sort(want);
Counting.sort(big);
check(Arrays.equals(want, big), "a million values");`, `class Counting {
    static void sort(int[] a) {
        if (a.length == 0) return;
        int min = a[0], max = a[0];
        for (int x : a) { min = Math.min(min, x); max = Math.max(max, x); }
        int[] count = new int[max - min + 1];
        for (int x : a) count[x - min]++;
        int w = 0;
        for (int v = 0; v < count.length; v++)
            for (int c = count[v]; c > 0; c--) a[w++] = v + min;
    }
}`],
  ['c', 'K-th largest', 'Write `class Kth` with `static int largest(int[] a, int k)` (1 ≤ k ≤ n, input unchanged, duplicates count individually) and `static int[] top(int[] a, int k)`: the k largest values in descending order, using a heap of at most k + 1 elements. Neither method may sort the whole array.', `class Kth {
    static int largest(int[] a, int k) {
        java.util.Arrays.sort(a);
        return a[k];
    }
    static int[] top(int[] a, int k) { return java.util.Arrays.copyOf(a, k); }
}`, `int[] a = {3, 2, 3, 1, 2, 4, 5, 5, 6};
checkEq(4, Kth.largest(a, 4), "duplicates count");
checkEq(6, Kth.largest(a, 1), "maximum");
checkEq(1, Kth.largest(a, 9), "minimum");
checkEq("[3, 2, 3, 1, 2, 4, 5, 5, 6]", Arrays.toString(a), "input unchanged");
checkEq("[6, 5, 5]", Arrays.toString(Kth.top(a, 3)), "top 3");
checkEq("[]", Arrays.toString(Kth.top(a, 0)), "top 0");
int[] same = new int[300_000];
checkEq(0, Kth.largest(same, 150_000), "all equal must not be quadratic");
int[] asc = new int[300_000];
for (int i = 0; i < asc.length; i++) asc[i] = i;
checkEq(299_999 - 99_999, Kth.largest(asc, 100_000), "sorted input");
checkEq("[-1, -2]", Arrays.toString(Kth.top(new int[]{-2, -3, -1}, 2)), "negative");`, `class Kth {
    static int largest(int[] a, int k) { return heap(a, k).peek(); }

    static int[] top(int[] a, int k) {
        var h = heap(a, k);
        int[] out = new int[h.size()];
        for (int i = out.length - 1; i >= 0; i--) out[i] = h.poll();
        return out;
    }
    private static java.util.PriorityQueue<Integer> heap(int[] a, int k) {
        var h = new java.util.PriorityQueue<Integer>();
        for (int x : a) {
            h.add(x);
            if (h.size() > k) h.poll();
        }
        return h;
    }
}`],
],
'linked-lists': [
  ['m', 'What is the first statement in each round of an iterative reversal?', ['`cur.next = prev`', '`prev = cur`', '`cur = cur.next`', '`next = cur.next`'], 3, 'Without saving it, the rest of the list would be lost.'],
  ['m', 'What does `head` point to after the list has been reversed?', ['The new first node', 'null', 'The middle', 'The last node'], 3, 'head still refers to the former first node, now the last.'],
  ['m', 'How much memory does the recursive reversal of n nodes need?', ['O(n) on the stack', 'O(1)', 'O(log n)', 'O(n) on the heap'], 0, 'One stack frame per node.'],
  ['m', 'What do you return when a dummy node was used?', ['`dummy`', '`head`', '`tail`', '`dummy.next`'], 3, 'head may have been removed; the dummy itself does not belong to the list.'],
  ['m', 'Slow and fast start at head, and the list has 6 nodes. Where is slow when `fast == null`?', ['Node 4', 'Node 3', 'Node 5', 'Node 6'], 0, 'With even length you get the second middle node.'],
  ['m', 'Why does the loop condition test `fast != null` before `fast.next != null`?', ['Speed', 'Style only', 'To find the first middle', 'Otherwise a NullPointerException is possible'], 3, 'Short-circuit evaluation protects the access to fast.next.'],
  ['m', 'Why can fast not jump over slow in a cycle?', ['The distance shrinks by exactly one per round', 'It is slower there', 'Cycles have even length', 'It waits'], 0, 'The distance passes through every value down to 0.'],
  ['m', 'What is the cost of finding a cycle with a HashSet, compared with Floyd?', ['Same memory', 'O(n²) time', 'It cannot find the start', 'O(n) memory instead of O(1)'], 3, 'The set stores the visited nodes, but it finds the start directly.'],
  ['m', 'Remove the n-th node from the end with a dummy: how far apart are the two pointers?', ['n − 1', 'n', 'n + 1', '2n'], 2, 'So that the rear pointer stands at the predecessor of the target.'],
  ['m', 'Merging k sorted lists with n nodes in total using a heap costs …', ['O(n log k)', 'O(n · k)', 'O(k log n)', 'O(n²)'], 0, 'Each node enters and leaves a heap of size k once.'],
  ['m', 'What happens in Reorder List if you forget to cut after the middle?', ['Nothing', 'Nodes are lost', 'A cycle can arise', 'A compile error'], 2, 'The end of the first half still points into the reversed second half.'],
  ['m', 'Copy List with Random Pointer: why does the map use the node as key and not its value?', ['Values may occur more than once', 'ints cannot be keys', 'It saves memory', 'Nodes are Comparable'], 0, 'Identity of the node tells equal values apart.'],
  ['m', 'Why does an LRU cache need a DOUBLY linked list?', ['For iteration in both directions', 'For thread safety', 'Because of HashMap', 'To unlink a node in O(1) without searching its predecessor'], 3, 'A node in the middle has to be removed on each access.'],
  ['m', 'Why must the LRU node contain the key?', ['For printing', 'To delete the map entry when evicting', 'For the hash code', 'It is not needed'], 1, 'The list delivers the oldest node, and its key is needed for map.remove.'],
  ['m', 'Which JDK class is an LRU cache in a few lines?', ['`LinkedList`', '`LinkedHashMap` with access order', '`TreeMap`', '`ArrayDeque`'], 1, 'Override removeEldestEntry and pass accessOrder = true.'],
  ['m', 'What is the cost of `LinkedList.get(i)` in Java?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 2, 'It walks from the nearer end.'],
  ['m', 'Add Two Numbers: which loop condition handles 5 + 5 correctly?', ['`a != null && b != null`', '`a != null || b != null`', '`a != null || b != null || carry != 0`', '`carry != 0`'], 2, 'The final carry needs one more node.'],
  ['m', 'How can “Find the Duplicate Number” (values 1 … n in n + 1 slots) use lists?', ['Sort it into a list', 'Read i → a[i] as a next reference; the duplicate is the start of the cycle', 'Reverse the array', 'Use a dummy'], 1, 'Two indices point to the same value, so a cycle begins there.'],
  ['m', 'Which sort is the natural choice for a linked list with O(n log n)?', ['Quicksort', 'Heap sort', 'Merge sort', 'Counting sort'], 2, 'Find the middle, sort both halves, merge by relinking.'],
  ['m', 'In merging two sorted lists, what do you do when one is empty?', ['Copy the rest node by node', 'Link the whole rest with one assignment', 'Stop', 'Reverse the rest'], 1, 'The remaining nodes are already linked in the right order.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    public static void main(String[] a) {
        N head = new N(1, new N(2, new N(3, null)));
        N prev = null, cur = head;
        while (cur != null) { N nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
        System.out.println(prev.v + " " + head.v + " " + head.next);
    }
}`, ['3 1 null', '1 3 null', '3 3 null', '3 1 N@1'], 0, 'prev is the new head. The old head is the last node and points to null.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    public static void main(String[] a) {
        N head = new N(1, new N(2, new N(3, null)));
        N prev = null, cur = head;
        while (cur != null) { cur.next = prev; prev = cur; cur = cur.next; }
        System.out.println(prev.v + " " + prev.next);
    }
}`, ['3 null', '1 null', '2 null', 'It never ends'], 1, 'next was not saved: cur.next is already null, so the loop ends after the first node.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    public static void main(String[] a) {
        N head = null;
        for (int i = 6; i >= 1; i--) head = new N(i, head);
        N s = head, f = head;
        while (f != null && f.next != null) { s = s.next; f = f.next.next; }
        N s2 = head, f2 = head.next;
        while (f2 != null && f2.next != null) { s2 = s2.next; f2 = f2.next.next; }
        System.out.println(s.v + " " + s2.v);
    }
}`, ['3 3', '3 4', '4 3', '4 4'], 2, 'Starting fast one node ahead yields the first middle node.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    public static void main(String[] a) {
        N head = new N(7, new N(7, new N(1, new N(7, null))));
        N d = new N(0, head), p = d;
        while (p.next != null) { if (p.next.v == 7) p.next = p.next.next; else p = p.next; }
        System.out.println(d.next.v + " " + d.next.next + " " + head.v);
    }
}`, ['1 null 1', '7 null 7', '1 null 7', '7 1 7'], 2, 'Only the 1 remains. The variable head still points to the removed first node.'],
  ['o', `class N { int v; N next; N(int v) { this.v = v; } }
public class Main {
    public static void main(String[] a) {
        N x = new N(1), y = new N(2), z = new N(3);
        x.next = y; y.next = z; z.next = y;
        N s = x, f = x;
        int rounds = 0;
        do { s = s.next; f = f.next.next; rounds++; } while (s != f);
        System.out.println(s.v + " " + rounds);
    }
}`, ['3 2', '2 1', '2 2', '1 3'], 0, 'After round 1: slow 2, fast 3. After round 2: slow 3, fast 3.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    static N rev(N h) {
        if (h == null || h.next == null) return h;
        N r = rev(h.next);
        h.next.next = h;
        h.next = null;
        return r;
    }
    public static void main(String[] a) {
        N h = rev(new N(1, new N(2, new N(3, null))));
        StringBuilder sb = new StringBuilder();
        for (N n = h; n != null; n = n.next) sb.append(n.v);
        System.out.println(sb);
    }
}`, ['123', '321', '3', '312'], 1, 'The last node becomes the head; each node hangs itself on the end of the rest.'],
  ['o', `class N { int v; N next; N(int v) { this.v = v; } }
public class Main {
    public static void main(String[] a) {
        N dummy = new N(0), tail = dummy;
        for (int i = 1; i <= 3; i++) tail = tail.next = new N(i * i);
        int sum = 0;
        for (N n = dummy; n != null; n = n.next) sum += n.v;
        System.out.println(sum + " " + tail.v + " " + dummy.next.v);
    }
}`, ['14 9 0', '6 3 1', '14 1 9', '14 9 1'], 3, '`tail = tail.next = node` appends the node and moves tail.'],
  ['o', `LinkedHashMap<Integer, String> m = new LinkedHashMap<>(16, 0.75f, true);
m.put(1, "a"); m.put(2, "b"); m.put(3, "c");
m.get(1);
m.put(2, "B");
System.out.println(m.keySet());`, ['[1, 2, 3]', '[3, 1, 2]', '[2, 1, 3]', '[1, 3, 2]'], 1, 'In access order, get and put move an entry to the end. The eldest is 3.'],
  ['o', `LinkedList<Integer> l = new LinkedList<>(List.of(1, 2, 3, 4));
ListIterator<Integer> it = l.listIterator();
while (it.hasNext()) {
    int x = it.next();
    if (x == 2) it.remove();
    if (x == 3) it.add(99);
}
System.out.println(l);`, ['[1, 3, 99, 4]', '[1, 99, 3, 4]', '[1, 2, 3, 99, 4]', 'A ConcurrentModificationException'], 0, 'Changes through the iterator are allowed; add inserts behind the last returned element.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    public static void main(String[] a) {
        N x = new N(9, new N(9, null)), y = new N(1, null);
        int carry = 0;
        StringBuilder sb = new StringBuilder();
        while (x != null || y != null || carry != 0) {
            if (x != null) { carry += x.v; x = x.next; }
            if (y != null) { carry += y.v; y = y.next; }
            sb.append(carry % 10);
            carry /= 10;
        }
        System.out.println(sb);
    }
}`, ['00', '100', '001', '91'], 2, '99 + 1 = 100, stored with the lowest digit first.'],
  ['o', `int[] a = {1, 3, 4, 2, 2};
int s = 0, f = 0;
do { s = a[s]; f = a[a[f]]; } while (s != f);
for (s = 0; s != f; s = a[s]) f = a[f];
System.out.println(s);`, ['3', '4', '1', '2'], 3, 'Floyd on i → a[i]: indices 3 and 4 both lead to 2, so the cycle starts there.'],
  ['o', `class N { int v; N next; N(int v, N n) { this.v = v; next = n; } }
public class Main {
    static void change(N n) { n.v = 5; n = new N(8, null); n.v = 9; }
    public static void main(String[] a) {
        N h = new N(1, null);
        change(h);
        System.out.println(h.v);
    }
}`, ['1', '5', '8', '9'], 1, 'The parameter is a copy of the reference: changes to the object are visible, the reassignment is not.'],
  ['t', 'Reverse a linked list. Explain the iterative and the recursive version with their costs.', 'Iterative: prev is the head of the reversed part and starts at null, cur is the current node. In each round I save cur.next, set cur.next to prev, then prev to cur and cur to the saved node. At the end cur is null and prev is the new head. The invariant: from prev on everything is reversed, from cur on untouched. O(n) time and O(1) memory.\nRecursive: I reverse the rest, which gives the new head. The old successor of head is now the last node, so head.next.next = head appends head, and head.next = null ends the list. O(n) time, but also O(n) stack, so long lists cause a StackOverflowError. In production I would use the iterative version.'],
  ['t', 'How does Floyd’s cycle detection work? Prove that the pointers meet and that you find the start.', 'Slow moves by one, fast by two nodes. Without a cycle fast reaches null. With a cycle both are inside it at some point, and the distance from fast to slow shrinks by exactly one per round, so it becomes 0: they meet, after less than one round of the cycle by slow.\nLet a be the distance from the head to the start of the cycle, b from the start to the meeting point, c the length. Slow walked a + b, fast 2(a + b), and the difference is a whole number of rounds: a + b = k · c. So a = k · c − b. If I now move one pointer from the head and one from the meeting point, both by one step, then after a steps the first is at the start, and the second has walked k · c − b from position b, and is at the start as well. O(n) time and O(1) memory.'],
  ['t', 'What is a dummy node, and in which tasks do you use it?', 'A dummy (sentinel) is an additional node in front of the head that carries no data. With it every real node has a predecessor, so inserting and deleting at the head is no longer a special case. At the end I return dummy.next, because the original head may have disappeared.\nI use it whenever the head can change or a new list is built: removing nodes by value, removing the n-th from the end, merging lists, adding numbers, reversing in groups. When building, a tail pointer starts at the dummy, and I append with tail = tail.next = node. With doubly linked lists I use two sentinels, head and tail, as in an LRU cache; then all null checks when unlinking and inserting vanish. The price is one object.'],
  ['t', 'Design an LRU cache with O(1) for get and put. What do you say about Java?', 'A HashMap from key to node finds the entry in O(1). A doubly linked list keeps the nodes by last use, the most recent at the front. get unlinks the node and inserts it at the front. put updates an existing node, or, if the cache is full, first removes the last node and its map entry; for this the node must contain the key. It has to be doubly linked, since unlinking needs the predecessor without a search. Two sentinels save the null checks.\nIn Java, LinkedHashMap with accessOrder = true and an overridden removeEldestEntry already does this. It is not thread-safe: in access order even get changes the structure, so a read lock is not enough. For production I would take Caffeine, which offers concurrency, expiry times and a better hit rate than LRU.'],
  ['t', 'Merge k sorted lists: compare the possible solutions.', 'With n nodes in total. Collect everything and sort: O(n log n), O(n) memory; it ignores that the lists are sorted. Merge one after another: the first list is walked k times, O(n · k). Compare all k heads in every step: also O(n · k), O(1) memory.\nMin-heap with the current head of each list: take the smallest, append it, push its successor. O(n log k) time, O(k) memory, and it works for streams, for instance sorted files. Pairwise merging in rounds: log k rounds with n steps, also O(n log k), and it needs only the method for two lists. In Java I must not put null heads in the PriorityQueue, and I compare with Integer.compare or comparingInt. I would write the heap version.'],
  ['t', 'How do you check whether a linked list is a palindrome with O(1) extra memory?', 'I find the middle with fast and slow pointers, reverse the second half, and then compare both halves node by node. If all pairs are equal, it is a palindrome. Then I reverse the second half again, to give the caller the list unchanged. That is O(n) time with constant memory. With an odd length the middle node is not compared.\nThe simple version copies the values into an ArrayList and compares with two indices from both ends: O(n) memory, shorter, and it does not change the list even temporarily, which matters if other threads read it. I would name this one first and ask whether the memory matters. When comparing Integer objects from a list one needs equals and not ==.'],
  ['t', 'When is LinkedList better than ArrayList in Java? Be honest.', 'Almost never. In theory inserting in the middle is O(1), but only if you already stand there; with an index the list must first be walked, and that is O(n) with poor cache use, whereas ArrayList shifts the elements with a fast array copy. Each node costs 24 bytes in addition to the element, the ArrayList slot 4 to 8.\nFor queues and stacks ArrayDeque is faster than LinkedList and needs less memory. A LinkedList is reasonable if you remove many elements during iteration with its ListIterator, or need a deque that accepts null; and even for removing, removeIf on an ArrayList is linear. Linked nodes as a technique remain important: LinkedHashMap, LRU caches, the wait queues of locks, all of which hold a reference to the node.'],
  ['t', 'Copy a list whose nodes also have a random reference. Give two solutions.', 'First with a HashMap from original to copy. In the first pass I create a copy for each node with its value. In the second I set copy.next = map.get(old.next) and copy.random = map.get(old.random). get(null) returns null, so missing references need no special case. O(n) time and memory. The map must compare by identity, since values may repeat; Node inherits equals from Object, so HashMap does so.\nSecond with O(1) extra memory: I insert each copy directly behind its original. Then the copy of any node x is always x.next, so cur.next.random = cur.random.next, if random is not null. Finally I separate the two lists, restoring the original. The first is easier to read; the second is the answer to “without a map”.'],
  ['t', 'Which mistakes do you check for in linked list code?', 'Losing the rest: overwriting next before it is saved. Accessing null: fast.next.next without testing fast and fast.next. Forgotten special cases: empty list, one node, the head is deleted. The wrong return value: head after reversing, although it is now the last node. Accidental cycles: the last node still points into the list, for example after partitioning, so I set the end to null explicitly.\nI test with null, one node, two nodes, even and odd lengths, and cases at the head and at the end. When printing I limit the number of nodes, so that a cycle does not lead to an endless loop. And I draw the arrows before and after each assignment on two or three nodes; that is quicker than debugging.'],
  ['t', 'Sort a linked list in O(n log n). Which algorithm, and what about memory?', 'Merge sort. I find the middle with fast and slow pointers, starting fast at head.next so that a list of two nodes is really split, cut the list there, sort both halves recursively, and merge them by relinking nodes. No auxiliary array is required, only O(log n) stack for the recursion. It is stable if the merge prefers the left list on equality.\nWith truly O(1) memory it works bottom-up: merge runs of length 1, then 2, 4 and so on. Quicksort is possible as well, but has no good access to a random pivot, and heap sort needs index access. In practice one would copy the values into an array and sort there, as Java’s List.sort does for LinkedList: O(n) memory, but faster because of the cache.'],
  ['c', 'Reverse a part', 'Write `class Part` with `static ListNode reverse(ListNode head, int from, int to)`: reverse only the nodes at positions `from … to` (1-based, 1 ≤ from ≤ to ≤ length) in one pass, by relinking, without changing `val`. `ListNode` is given in the starter; leave it as it is.', `class ListNode {
    final int val; ListNode next;
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    static ListNode of(int... v) { ListNode h = null; for (int i = v.length - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
    @Override public String toString() { StringBuilder sb = new StringBuilder(); int i = 0; for (ListNode n = this; n != null && i++ < 50; n = n.next) sb.append(n.val).append(' '); return sb.toString().trim(); }
}
class Part {
    static ListNode reverse(ListNode head, int from, int to) {
        ListNode prev = null, cur = head;
        while (cur != null) { ListNode next = cur.next; cur.next = prev; prev = cur; cur = next; }
        return prev;
    }
}`, `checkEq("1 4 3 2 5", "" + Part.reverse(ListNode.of(1, 2, 3, 4, 5), 2, 4), "middle part");
checkEq("3 2 1", "" + Part.reverse(ListNode.of(1, 2, 3), 1, 3), "whole list");
checkEq("2 1 3", "" + Part.reverse(ListNode.of(1, 2, 3), 1, 2), "head affected");
checkEq("1 3 2", "" + Part.reverse(ListNode.of(1, 2, 3), 2, 3), "end affected");
checkEq("5", "" + Part.reverse(ListNode.of(5), 1, 1), "single node");
checkEq("1 2", "" + Part.reverse(ListNode.of(1, 2), 2, 2), "nothing to do");`, `class ListNode {
    final int val; ListNode next;
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    static ListNode of(int... v) { ListNode h = null; for (int i = v.length - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
    @Override public String toString() { StringBuilder sb = new StringBuilder(); int i = 0; for (ListNode n = this; n != null && i++ < 50; n = n.next) sb.append(n.val).append(' '); return sb.toString().trim(); }
}
class Part {
    static ListNode reverse(ListNode head, int from, int to) {
        ListNode dummy = new ListNode(0, head), before = dummy;
        for (int i = 1; i < from; i++) before = before.next;
        ListNode first = before.next, prev = null, cur = first;
        for (int i = from; i <= to; i++) { ListNode next = cur.next; cur.next = prev; prev = cur; cur = next; }
        before.next = prev;          // front part → new start of the reversed part
        first.next = cur;            // its end → the rest
        return dummy.next;
    }
}`],
  ['c', 'LRU cache by hand', 'Write `class Lru` with constructor `Lru(int capacity)` (≥ 1), `int get(int key)` (−1 if missing), `void put(int key, int value)` and `java.util.List<Integer> keys()` (most recently used first). get and put in O(1); both count as use. No `LinkedHashMap`.', `class Lru {
    private final java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
    private final int capacity;
    Lru(int capacity) { this.capacity = capacity; }
    int get(int key) { return map.getOrDefault(key, -1); }
    void put(int key, int value) { if (map.size() < capacity) map.put(key, value); }
    java.util.List<Integer> keys() { return new java.util.ArrayList<>(map.keySet()); }
}`, `Lru c = new Lru(2);
c.put(1, 1);
c.put(2, 2);
checkEq(1, c.get(1), "hit");
c.put(3, 3);
checkEq(-1, c.get(2), "2 was the oldest");
checkEq(List.of(3, 1), c.keys(), "order");
c.put(1, 10);
checkEq(List.of(1, 3), c.keys(), "an update counts as use");
c.put(4, 4);
checkEq(-1, c.get(3), "3 evicted");
checkEq(10, c.get(1), "updated value");
Lru one = new Lru(1);
one.put(5, 5);
one.put(6, 6);
checkEq(List.of(6), one.keys(), "capacity 1");
Lru big = new Lru(50_000);
for (int i = 0; i < 300_000; i++) { big.put(i, i); big.get(i - 25_000); }
checkEq(50_000, big.keys().size(), "large");`, `class Lru {
    private static class Node { int key, value; Node prev, next; }
    private final java.util.Map<Integer, Node> map = new java.util.HashMap<>();
    private final int capacity;
    private final Node head = new Node(), tail = new Node();
    Lru(int capacity) { this.capacity = capacity; head.next = tail; tail.prev = head; }
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void front(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n);
        front(n);
        return n.value;
    }
    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) unlink(n);
        else {
            if (map.size() == capacity) { Node old = tail.prev; unlink(old); map.remove(old.key); }
            n = new Node();
            n.key = key;
            map.put(key, n);
        }
        n.value = value;
        front(n);
    }
    java.util.List<Integer> keys() {
        var out = new java.util.ArrayList<Integer>();
        for (Node n = head.next; n != tail; n = n.next) out.add(n.key);
        return out;
    }
}`],
  ['c', 'Merge k lists', 'Write `class MergeK` with `static ListNode merge(java.util.List<ListNode> lists)`: merge the sorted lists (some may be `null`) into one sorted list by relinking, O(n log k). An empty input gives `null`.', `class ListNode {
    final int val; ListNode next;
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    static ListNode of(int... v) { ListNode h = null; for (int i = v.length - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
    @Override public String toString() { StringBuilder sb = new StringBuilder(); int i = 0; for (ListNode n = this; n != null && i++ < 50; n = n.next) sb.append(n.val).append(' '); return sb.toString().trim(); }
}
class MergeK {
    static ListNode merge(java.util.List<ListNode> lists) {
        java.util.PriorityQueue<ListNode> heap = new java.util.PriorityQueue<>((a, b) -> a.val - b.val);
        heap.addAll(lists);
        return heap.poll();
    }
}`, `checkEq("1 1 2 3 4 4 5 6", "" + MergeK.merge(List.of(ListNode.of(1, 4, 5), ListNode.of(1, 3, 4), ListNode.of(2, 6))), "three lists");
checkEq("1 2", "" + MergeK.merge(Arrays.asList(null, ListNode.of(1, 2), null)), "null lists");
checkEq(null, MergeK.merge(List.of()), "no lists");
checkEq("-2000000000 0 2000000000", "" + MergeK.merge(List.of(ListNode.of(2_000_000_000), ListNode.of(-2_000_000_000), ListNode.of(0))), "no overflow in the comparator");
List<ListNode> many = new ArrayList<>();
for (int i = 0; i < 20_000; i++) many.add(ListNode.of(20_000 - i, 50_000 + i));
ListNode m = MergeK.merge(many);
int n = 0;
boolean sorted = true;
for (; m != null; m = m.next) { n++; if (m.next != null && m.next.val < m.val) sorted = false; }
check(sorted && n == 40_000, "20 000 lists");`, `class ListNode {
    final int val; ListNode next;
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    static ListNode of(int... v) { ListNode h = null; for (int i = v.length - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
    @Override public String toString() { StringBuilder sb = new StringBuilder(); int i = 0; for (ListNode n = this; n != null && i++ < 50; n = n.next) sb.append(n.val).append(' '); return sb.toString().trim(); }
}
class MergeK {
    static ListNode merge(java.util.List<ListNode> lists) {
        java.util.PriorityQueue<ListNode> heap = new java.util.PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode n : lists) if (n != null) heap.add(n);
        ListNode dummy = new ListNode(0, null), tail = dummy;
        while (!heap.isEmpty()) {
            ListNode n = heap.poll();
            tail = tail.next = n;
            if (n.next != null) heap.add(n.next);
        }
        return dummy.next;
    }
}`],
],
'stacks-queues-monotonic': [
  ['m', 'Why is counting brackets not enough for `{[(])}`?', ['The counts overflow', 'Brackets can be nested only once', 'It is enough', 'The order of closing matters'], 3, 'The last opened bracket must be closed first.'],
  ['m', 'Which class does the JDK recommend as a stack?', ['`Stack`', '`Vector`', 'A `Deque` such as `ArrayDeque`', '`LinkedHashSet`'], 2, 'The documentation of Stack itself points to Deque.'],
  ['m', 'What does `ArrayDeque.push(null)` do?', ['Stores null', 'Nothing', 'Throws a NullPointerException', 'Returns false'], 2, 'null is reserved as the “empty” answer of poll and peek.'],
  ['m', 'What is the difference between `pop()` and `poll()` on an empty `ArrayDeque`?', ['pop throws, poll returns null', 'None', 'poll throws, pop returns null', 'Both block'], 0, 'pop throws a NoSuchElementException.'],
  ['m', 'What must a bracket checker return at the end of the text?', ['`true`', '`!stack.isEmpty()`', '`stack.size() % 2 == 0`', '`stack.isEmpty()`'], 3, 'Open brackets that were never closed are still on the stack.'],
  ['m', 'Why is a single `min` variable not enough for a Min Stack?', ['After popping the minimum the previous one is unknown', 'It overflows', 'It is not thread-safe', 'min is needed twice'], 0, 'The minimum per height has to be stored.'],
  ['m', 'RPN `a b -`: which value is popped first?', ['a', 'The result', 'The minus', 'b'], 3, 'b was pushed last, so it is the right operand.'],
  ['m', 'What does a monotonic stack for “next greater element” contain?', ['Elements that have no answer yet', 'The largest elements', 'All elements in sorted order', 'The answers'], 0, 'Each new larger element answers those waiting on top.'],
  ['m', 'Why is the monotonic stack O(n)?', ['The stack has constant size', 'The inner loop runs once', 'The input is sorted', 'Each element is pushed once and popped at most once'], 3, 'All while rounds together are at most n.'],
  ['m', 'Why store indices instead of values in Daily Temperatures?', ['To compute the distance', 'ints are faster', 'Values could be equal', 'To save memory'], 0, 'The index gives the position and, through the array, the value.'],
  ['m', 'How do you handle a circular array for “next greater”?', ['Sort it first', 'Reverse it', 'Use two stacks', 'Go round twice with `i % n`'], 3, 'The second round supplies answers for the elements still waiting.'],
  ['m', 'Largest Rectangle: bar `top` is popped at position i. What is its width?', ['`i - left - 1` with left = new top or −1', '`i - top`', '`i - top + 1`', '`stack.size()`'], 0, 'Taller bars to the left of it were popped earlier and belong to the rectangle.'],
  ['m', 'What does a queue made of two stacks cost per operation?', ['O(n)', 'O(log n)', 'O(1) amortised', 'O(1) worst case'], 2, 'Every element is poured over once.'],
  ['m', 'When may elements be poured from `in` to `out` in the two-stack queue?', ['On each offer', 'On each poll', 'Only when `out` is empty', 'When `in` is full'], 2, 'Otherwise newer elements would land on top of older ones.'],
  ['m', 'Sliding Window Maximum: when is an index removed from the FRONT of the deque?', ['When a larger value arrives', 'When the deque is full', 'When it has left the window', 'Never'], 2, 'Weaker ones go at the back, expired ones at the front.'],
  ['m', 'Where is the maximum in the decreasing deque?', ['At the back', 'In the middle', 'It has to be searched', 'At the front'], 3, 'The values fall from front to back.'],
  ['m', 'What does Simplify Path do at `..` in the root directory?', ['Throws an exception', 'Stays in the root', 'Adds `..`', 'Returns an empty string'], 1, 'pollLast on an empty deque simply returns null.'],
  ['m', 'Decode String: what is saved at `[`?', ['The bracket', 'The text so far and the repeat count', 'Only the count', 'The rest of the input'], 1, 'Both are needed at the matching `]`.'],
  ['m', 'Iterating an `ArrayDeque` used with push gives which order?', ['Oldest first', 'Top first', 'Sorted', 'Undefined'], 1, 'push adds at the front, where iteration starts. java.util.Stack does the opposite.'],
  ['m', 'Which structure is the natural one for a breadth-first search?', ['Stack', 'Queue', 'Heap', 'Monotonic stack'], 1, 'Nodes are processed in the order of their discovery, level by level.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>();
d.push(1); d.push(2); d.offer(3); d.push(4);
System.out.println(d + " " + d.pop() + " " + d.pollLast());`, ['[1, 2, 3, 4] 4 1', '[4, 2, 1, 3] 4 3', '[4, 3, 2, 1] 4 1', '[1, 2, 4, 3] 1 3'], 1, 'push adds at the front, offer at the back.'],
  ['o', `Deque<Integer> st = new ArrayDeque<>();
for (String t : "5 1 2 + 4 * + 3 -".split(" ")) {
    switch (t) {
        case "+" -> st.push(st.pop() + st.pop());
        case "*" -> st.push(st.pop() * st.pop());
        case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
        default -> st.push(Integer.parseInt(t));
    }
}
System.out.println(st);`, ['[-14]', '[17]', '[14]', '[14, 3]'], 2, '5 + (1 + 2) · 4 − 3 = 14.'],
  ['o', `Deque<Integer> st = new ArrayDeque<>();
st.push(10); st.push(4);
System.out.println(st.pop() - st.pop());`, ['-6', '6', '14', '-14'], 0, 'The first pop is the 4, the right operand: 4 − 10 is the classic error.'],
  ['o', `int[] a = {2, 1, 2, 4, 3};
int[] r = new int[5];
Deque<Integer> st = new ArrayDeque<>();
for (int i = 0; i < a.length; i++) {
    while (!st.isEmpty() && a[st.peek()] < a[i]) r[st.pop()] = a[i];
    st.push(i);
}
System.out.println(Arrays.toString(r) + " " + st.size());`, ['[4, 2, 4, 0, 0] 2', '[2, 2, 4, 0, 0] 2', '[4, 2, 4, 4, 3] 0', '[4, 2, 4, 0, 0] 3'], 0, '4 answers both 2s. 4 and 3 remain without an answer.'],
  ['o', `Deque<Integer> st = new ArrayDeque<>(), min = new ArrayDeque<>();
for (int x : new int[]{3, 1, 1}) {
    st.push(x);
    if (min.isEmpty() || x < min.peek()) min.push(x);
}
if (st.pop().equals(min.peek())) min.pop();
System.out.println(st.peek() + " " + min.peek());`, ['1 1', '1 3', '3 3', '1 null'], 1, 'The second 1 was not pushed to min (< instead of <=), so the minimum is wrong: 3.'],
  ['o', `String s = "(()";
int open = 0;
boolean ok = true;
for (char c : s.toCharArray()) {
    open += c == '(' ? 1 : -1;
    if (open < 0) ok = false;
}
System.out.println(ok + " " + (ok && open == 0));`, ['false false', 'true true', 'true false', 'false true'], 2, 'It never becomes negative, but one bracket stays open.'],
  ['o', `Deque<String> d = new ArrayDeque<>();
for (String p : "/a//b/./c/../".split("/")) {
    if (p.equals("..")) d.pollLast();
    else if (!p.isEmpty() && !p.equals(".")) d.addLast(p);
}
System.out.println("/" + String.join("/", d));`, ['/a/b/c', '/b/a', '/a/b/', '/a/b'], 3, 'Empty parts and “.” are ignored, “..” removes c.'],
  ['o', `Stack<Integer> s = new Stack<>();
Deque<Integer> d = new ArrayDeque<>();
for (int i = 1; i <= 3; i++) { s.push(i); d.push(i); }
System.out.println(s + " " + d + " " + s.get(0));`, ['[1, 2, 3] [3, 2, 1] 1', '[3, 2, 1] [3, 2, 1] 3', '[1, 2, 3] [1, 2, 3] 1', '[3, 2, 1] [1, 2, 3] 3'], 0, 'Stack iterates like a Vector, bottom first. The deque starts at the top.'],
  ['o', `int[] h = {3, 3};
Deque<Integer> st = new ArrayDeque<>();
int best = 0;
for (int i = 0; i <= 2; i++) {
    int x = i == 2 ? 0 : h[i];
    while (!st.isEmpty() && h[st.peek()] > x) {
        int t = st.pop(), left = st.isEmpty() ? -1 : st.peek();
        best = Math.max(best, h[t] * (i - left - 1));
    }
    st.push(i);
}
System.out.println(best);`, ['3', '9', '6', '0'], 2, 'The second bar gives width 1; the first, popped last, gives width 2.'],
  ['o', `int[] a = {9, 4, 6, 2};
Deque<Integer> dq = new ArrayDeque<>();
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 4; i++) {
    if (!dq.isEmpty() && dq.peekFirst() <= i - 2) dq.pollFirst();
    while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
    dq.addLast(i);
    if (i >= 1) sb.append(a[dq.peekFirst()]).append(' ');
}
System.out.println(sb.toString().trim());`, ['9 9 6', '9 6 6', '9 6 2', '4 6 2'], 1, 'Windows of size 2: (9, 4), (4, 6), (6, 2).'],
  ['o', `Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
in.push(1); in.push(2);
while (!in.isEmpty()) out.push(in.pop());
in.push(3);
System.out.println(out.pop() + " " + out.pop() + " " + out.isEmpty() + " " + in.peek());`, ['2 1 true 3', '1 2 true 3', '3 1 false 2', '1 2 false 3'], 1, 'Pouring reverses the order, so the oldest is on top.'],
  ['o', `String num = "1432219";
int k = 3;
StringBuilder st = new StringBuilder();
for (char d : num.toCharArray()) {
    while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) { st.setLength(st.length() - 1); k--; }
    st.append(d);
}
System.out.println(st + " " + k);`, ['1432 0', '1221 0', '2219 0', '1219 0'], 3, 'The 4, the 3 and one 2 are removed.'],
  ['t', 'Explain the monotonic stack using “next greater element”. Why is it O(n)?', 'The stack contains the indices of elements that have not yet found a larger one. When a new element x arrives, it is the answer for all elements on top that are smaller than x: I pop them and record x. Then x itself is pushed and waits. Because all smaller ones were removed before, the values fall from the bottom to the top; so if the top is not smaller than x, no other element is either, and I can stop.\nEach index is pushed exactly once and popped at most once, so all rounds of the inner while together are at most n: O(n) time, O(n) memory. Elements left at the end have no larger one on the right. The brute force lets each element search and needs O(n²), for example on descending input.'],
  ['t', 'Why use `ArrayDeque` rather than `Stack` or `LinkedList` in Java?', 'Stack extends Vector: every operation is synchronized, which costs time without helping (a check followed by a pop is still not atomic), and as a list it allows access by index, insertion in the middle and so on, which breaks the abstraction. Its own Javadoc recommends Deque.\nLinkedList creates a node object of 24 bytes per element and has poor cache use. ArrayDeque is a ring buffer in an array that grows when needed: amortised O(1) at both ends, compact, fast. It can be used as a stack (push, pop, peek) and as a queue (offer, poll, peek). Restrictions: it does not allow null, and it is not thread-safe; for several threads there are ConcurrentLinkedDeque or the BlockingQueue classes. The iteration order starts at the top.'],
  ['t', 'Design a stack with `getMin()` in O(1). Discuss the variants.', 'Variant one: each entry stores the value and the minimum of all elements up to this height. When pushing, the new minimum is min(x, minimum of the previous top). When popping, the state beneath is automatically right again. O(1) for every operation, O(n) extra memory.\nVariant two: a second stack receives a value only if it is less than or equal to the current minimum. When popping I also pop from it if the values are equal. The equal sign is important, otherwise duplicates of the minimum break it, and with Integer objects I must use equals instead of ==. It saves memory if new minima are rare. Variant three stores the difference to the minimum in a single stack; it needs long to avoid overflow and is harder to read. I would write the first.'],
  ['t', 'How do you solve Largest Rectangle in Histogram in O(n)?', 'For each bar I need the first smaller bar on the left and on the right; between them lies the widest rectangle with its height. A stack of indices with increasing heights gives both. If the current bar i is smaller than the top, then i is the right border for the top bar. After popping, the new top is the left border, since all bars in between were higher and had been removed. The width is i − left − 1, with left = −1 if the stack is empty.\nAt the end I add a bar with height 0, so that all remaining bars are popped. Every index is pushed and popped once: O(n) time and memory. With equal heights the first of them gets too small a width, but the last popped one gets the full width, so the maximum is correct. Maximal Rectangle in a matrix calls this once per row.'],
  ['t', 'Explain how to evaluate an arithmetic expression with brackets.', 'With only plus, minus and brackets it is enough to keep the running result, the sign and the current number. At an operator I add sign · number to the result. At an opening bracket I push result and sign and start with 0 and plus. At a closing bracket I finish the inner result and combine: outer result + outer sign · inner result. At the end the last number has to be added.\nWith multiplication and division I need precedence. Either numbers with their sign go on a stack, and at * or / I combine immediately with the top, and finally sum up. Or I use the shunting-yard algorithm with one stack for operators and one for operands, or recursive descent with one method per level of precedence: expression, term, factor. For real grammars I would choose the last, because errors can be reported well.'],
  ['t', 'Sliding Window Maximum: compare heap, TreeMap and deque.', 'Heap: a max-heap of (value, index). The maximum is the root, but if its index lies outside the window it is discarded, so deletion is lazy. In the worst case the heap grows to n elements: O(n log n). TreeMap from value to count: insert the new one, decrease the count of the leaving one, the last key is the maximum: O(n log k), and it also gives the minimum.\nDeque of indices with decreasing values: before inserting I remove at the back all indices with smaller or equal values, since the new one is larger and stays longer. At the front I remove the index that has left the window. The front is the maximum. Each index enters and leaves once: O(n), and at most k entries. I would mention the heap as the easy version and write the deque.'],
  ['t', 'What does amortised O(1) mean for a queue made of two stacks?', 'offer pushes onto the stack in. poll takes from the stack out; if out is empty, all elements are first moved from in to out, which reverses their order, and the oldest is on top. A single poll can therefore cost n steps.\nOver a sequence of calls, however, each element is pushed onto in once, moved once and popped from out once: at most four stack operations in its life. So m calls cost O(m) in total, on average constant per call, without any assumption about the order of calls. That is amortised cost. For a system with a strict latency limit per call this would matter, just as for the growth of an ArrayList; there, one would use a ring buffer of fixed size. Pouring back after each poll would destroy the property.'],
  ['t', 'How do recursion and a stack relate? When do you convert one into the other?', 'Every recursion uses the call stack: each call saves its parameters, local variables and the return address, and on return the state of the caller is restored. So any recursion can be written with an explicit stack that holds exactly this state. For Decode String the recursive version calls itself at “[” and returns at “]”, and the iterative one pushes text and count.\nI convert it if the depth can be large, because the call stack in Java is limited to about ten to twenty thousand simple frames by default, whereas an ArrayDeque on the heap can hold millions. It is also useful if the traversal should be paused, as with an iterator over a tree. Otherwise I prefer recursion for trees and grammars, since it is easier to read.'],
  ['t', 'Which variants of “next greater / smaller” exist, and how does the code change?', 'There are four: next or previous, greater or smaller. For the next greater, I pop while the top is smaller than the new element; the new element is the answer for each popped one. For the next smaller I reverse the comparison. For the previous greater, I pop all that are smaller or equal, and whatever is then on top is the answer for the new element, before I push it. The previous smaller is the mirror image.\nWith equal values one has to decide between < and <=: strictly greater, or greater or equal. In tasks that count subarrays (sum of subarray minimums), one side must be strict and the other not, so that ranges with equal minima are not counted twice. For circular arrays I iterate over 2n positions with i % n. I always store indices.'],
  ['t', 'Where are stacks and queues used in real Java systems?', 'Stacks: the call stack of each thread, undo functions in editors, parsers for JSON and expressions, depth-first search. Queues: the work queue of a ThreadPoolExecutor, where the choice of the queue decides about the behaviour under load; BlockingQueue between producers and consumers; message brokers such as Kafka and RabbitMQ between services; the event loop of Netty.\nImportant in practice is the **limit**: an unbounded queue hides overload until memory runs out, so I set a capacity and decide what happens when it is full: block, reject, or drop. Work-stealing pools use deques: a worker takes its own tasks at one end like a stack, for good locality, and others steal at the opposite end. Rate limiters with a sliding window keep timestamps in a queue.'],
  ['c', 'Expression calculator', 'Write `class Calc` with `static int eval(String s)`: evaluates `+ - * /` with the usual precedence, brackets, spaces and non-negative numbers; also a minus sign directly after `(` or at the beginning (`-(2+3)`). Integer division as in Java. The input is valid.', `class Calc {
    static int eval(String s) {
        int result = 0, num = 0;
        char op = '+';
        for (char c : (s + "+").toCharArray()) {
            if (Character.isDigit(c)) num = num * 10 + c - '0';
            else if (c != ' ') { result += op == '+' ? num : -num; op = c; num = 0; }
        }
        return result;
    }
}`, `checkEq(8, Calc.eval("14 - 3 * 2"), "precedence");
checkEq(-3, Calc.eval("1 - (2 + 3 - 1)"), "brackets");
checkEq(7, Calc.eval(" 3+5 / 2 +2"), "integer division");
checkEq(42, Calc.eval("42"), "a single number");
checkEq(-10, Calc.eval("-(2+3)*2"), "leading minus");
checkEq(21, Calc.eval("(1+2)*(3+4)"), "product of brackets");
checkEq(6, Calc.eval("2*(-(1-4))"), "minus after a bracket");
checkEq(2, Calc.eval("100/10/5"), "left to right");
checkEq(-1, Calc.eval("2-(5-(3-1))"), "nested");`, `class Calc {
    private final String s;
    private int i;
    private Calc(String s) { this.s = s.replace(" ", ""); }

    static int eval(String s) { return new Calc(s).sum(); }

    private boolean at(char c) { return i < s.length() && s.charAt(i) == c; }

    private int sum() {                              // products joined by + and -
        int v = product();
        while (at('+') || at('-')) v = s.charAt(i++) == '+' ? v + product() : v - product();
        return v;
    }
    private int product() {                          // factors joined by * and /
        int v = factor();
        while (at('*') || at('/')) v = s.charAt(i++) == '*' ? v * factor() : v / factor();
        return v;
    }
    private int factor() {                           // number, ( sum ), - factor
        if (at('-')) { i++; return -factor(); }
        if (at('(')) { i++; int v = sum(); i++; return v; }
        int v = 0;
        while (i < s.length() && Character.isDigit(s.charAt(i))) v = v * 10 + s.charAt(i++) - '0';
        return v;
    }
}`],
  ['c', 'Largest rectangle', 'Write `class Histogram` with `static long largest(int[] h)`: the area of the largest rectangle in the histogram (bars of width 1, heights ≥ 0). O(n); the result can exceed `int`; the array must not be changed.', `class Histogram {
    static long largest(int[] h) {
        long best = 0;
        for (int i = 0; i < h.length; i++) best = Math.max(best, h[i]);
        return best;
    }
}`, `checkEq(10L, Histogram.largest(new int[]{2, 1, 5, 6, 2, 3}), "classic");
checkEq(3L, Histogram.largest(new int[]{2, 1, 2}), "the low bar in the middle");
checkEq(4L, Histogram.largest(new int[]{1, 2, 3}), "ascending");
checkEq(4L, Histogram.largest(new int[]{3, 2, 1}), "descending");
checkEq(8L, Histogram.largest(new int[]{2, 2, 2, 2}), "equal");
checkEq(0L, Histogram.largest(new int[]{}), "empty");
checkEq(0L, Histogram.largest(new int[]{0, 0}), "zeros");
int[] big = new int[300_000];
Arrays.fill(big, 1_000_000);
checkEq(300_000_000_000L, Histogram.largest(big), "large");
Random r = new Random(9);
for (int t = 0; t < 300; t++) {
    int[] h = r.ints(12, 0, 8).toArray();
    long want = 0;
    for (int i = 0; i < 12; i++) for (int j = i, m = 9; j < 12; j++) { m = Math.min(m, h[j]); want = Math.max(want, (long) m * (j - i + 1)); }
    checkEq(want, Histogram.largest(h), "random " + Arrays.toString(h));
}`, `class Histogram {
    static long largest(int[] h) {
        var st = new java.util.ArrayDeque<Integer>();
        long best = 0;
        for (int i = 0; i <= h.length; i++) {
            int x = i == h.length ? -1 : h[i];
            while (!st.isEmpty() && h[st.peek()] > x) {
                int top = st.pop(), left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, (long) h[top] * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
}`],
  ['c', 'Ring buffer', 'Write `class Ring` with constructor `Ring(int capacity)` (≥ 1), `boolean offer(int x)` (false if full), `Integer poll()` (null if empty), `Integer peek()` (null if empty) and `int size()`. All O(1), a fixed `int[]`, no collection from the JDK.', `class Ring {
    private final int[] a;
    private int size;
    Ring(int capacity) { a = new int[capacity]; }
    boolean offer(int x) { if (size == a.length) return false; a[size++] = x; return true; }
    Integer poll() { return size == 0 ? null : a[--size]; }
    Integer peek() { return size == 0 ? null : a[0]; }
    int size() { return size; }
}`, `Ring r = new Ring(3);
checkEq(null, r.poll(), "empty");
check(r.offer(1) && r.offer(2) && r.offer(3), "three fit");
check(!r.offer(4), "full");
checkEq(1, r.poll(), "first in, first out");
check(r.offer(4), "a slot is free again");
checkEq(2, r.peek(), "peek removes nothing");
checkEq(3, r.size(), "size");
checkEq("2 3 4 null", r.poll() + " " + r.poll() + " " + r.poll() + " " + r.poll(), "order across the end of the array");
Ring one = new Ring(1);
for (int i = 0; i < 1000; i++) { check(one.offer(i), "offer"); checkEq(i, one.poll(), "capacity 1"); }
checkEq(0, one.size(), "empty again");`, `class Ring {
    private final int[] a;
    private int head, size;
    Ring(int capacity) { a = new int[capacity]; }
    boolean offer(int x) {
        if (size == a.length) return false;
        a[(head + size++) % a.length] = x;
        return true;
    }
    Integer poll() {
        if (size == 0) return null;
        int x = a[head];
        head = (head + 1) % a.length;
        size--;
        return x;
    }
    Integer peek() { return size == 0 ? null : a[head]; }
    int size() { return size; }
}`],
],
'recursion': [
  ['m', 'Which two things must every recursion have?', ['A loop and a return', 'Two calls and an array', 'A static method and a parameter', 'A base case and progress towards it'], 3, 'Without either, the calls never end.'],
  ['m', 'What does “trust the recursive call” mean?', ['Do not test the code', 'Catch the errors', 'The compiler checks it', 'Assume the call fulfils its contract and check only your own step'], 3, 'It is the induction step: base case right, step right, so all right.'],
  ['m', 'What does a stack frame contain?', ['All objects created by the method', 'The class', 'Only the return value', 'Parameters, local variables and return address'], 3, 'Objects are on the heap; the frame holds references to them.'],
  ['m', 'How much stack does naive `fib(40)` need at most?', ['About 40 frames', 'About 300 million frames', '1 frame', '80 million frames'], 0, 'The stack follows the depth, not the number of calls.'],
  ['m', 'Does the JVM optimise tail calls?', ['Yes, since Java 8', 'Only for static methods', 'No', 'Only with -O2'], 2, 'Each call gets a frame, so tail recursion also overflows.'],
  ['m', 'A recursion is correct but fails for lists of 200 000 elements. What is the right remedy?', ['Catch StackOverflowError', 'A second base case', 'More heap with -Xmx', 'A loop or an explicit stack on the heap'], 3, 'The depth equals the length. The heap size does not affect the thread stack.'],
  ['m', 'How many calls does fast exponentiation make for n = 1 000 000 000?', ['About 31', 'About 1000', 'About 500 million', '1 000 000 000'], 0, 'The exponent is halved each time: log₂ n plus the base case.'],
  ['m', 'What does Towers of Hanoi with n discs need?', ['n² moves', '2n moves', '2ⁿ − 1 moves', 'n! moves'], 2, 'M(n) = 2 · M(n − 1) + 1.'],
  ['m', 'When does memoisation help?', ['When the same parameters occur repeatedly', 'Always', 'When the method prints', 'When the depth is large'], 0, 'If all subproblems are different, as in merge sort, there is nothing to reuse.'],
  ['m', 'What is the cost of a memoised recursion?', ['2ⁿ', 'Depth × 2', 'Always O(1)', 'Number of different subproblems × work per subproblem'], 3, 'Each subproblem is computed once.'],
  ['m', 'What does `sum(Arrays.copyOfRange(a, 1, a.length))` in each call do to the running time of a sum?', ['It becomes O(n²)', 'Nothing', 'It becomes O(n log n)', 'It becomes O(1)'], 0, 'n copies with n/2 elements on average.'],
  ['m', 'Why does `map.computeIfAbsent(n, k -> f(k - 1) + f(k - 2))` fail with a recursive f on a HashMap?', ['Lambdas cannot be recursive', 'n is not final', 'The map is modified inside the mapping function', 'null values'], 2, 'HashMap detects it and throws a ConcurrentModificationException.'],
  ['m', 'A statement stands AFTER the recursive call. When is it executed?', ['On the way down', 'Never', 'In parallel', 'On the way back, for the innermost call first'], 3, 'Only when the inner call has returned.'],
  ['m', 'Which recursion has depth log n and about 2n calls?', ['Merge sort', 'Factorial', 'All subsets', 'Hanoi'], 0, 'Two calls on halves.'],
  ['m', 'What is wrong with `if (n == 0) return 1;` as the only base case of factorial?', ['0! is 0', 'It is too slow', 'A negative n never reaches 0', 'It returns an int'], 2, 'The calls run on until the stack overflows. Validate the input or use <=.'],
  ['m', 'How can a tail-recursive method be converted?', ['Not at all', 'Only with a stack', 'With streams only', 'Mechanically into a while loop with variables for the parameters'], 3, 'After the call nothing is left to do, so no state has to be saved.'],
  ['m', 'What does `-Xss` set?', ['The heap size', 'The stack size of threads', 'The metaspace', 'The number of threads'], 1, 'A larger stack allows a deeper recursion.'],
  ['m', 'Which is the natural structure of a method that processes JSON values?', ['One loop', 'One case per kind of value, a recursive call for nested values', 'A regular expression', 'A sort'], 1, 'The method follows the recursive type.'],
  ['m', 'Why does `out.add(cur)` give empty lists at the end of a subset recursion?', ['cur is a copy', 'All entries refer to the same list, which was emptied again', 'add fails', 'The base case is missing'], 1, 'The list exists once on the heap and is shared by all frames.'],
  ['m', 'Which is an example of MUTUAL recursion?', ['`f` calls `f` twice', '`isEven` calls `isOdd`, which calls `isEven`', '`f` calls a loop', '`f` calls `g`, which returns'], 1, 'Two methods call each other in turn, as in recursive descent parsers.'],
  ['o', `static void p(int n) {
    if (n == 0) return;
    p(n - 1);
    System.out.print(n + " ");
}
p(4);
System.out.println();`, ['4 3 2 1 ', '4 4 4 4 ', '1 2 3 4 ', '0 1 2 3 '], 2, 'The output comes after the call, on the way back.'],
  ['o', `static int f(int n) { return n == 0 ? 0 : n % 10 + f(n / 10); }
System.out.println(f(9075));`, ['4', '21', '5709', '9075'], 1, 'The sum of the digits: 5 + 7 + 0 + 9.'],
  ['o', `static String r(String s) { return s.isEmpty() ? "" : r(s.substring(1)) + s.charAt(0); }
System.out.println(r("java"));`, ['avaj', 'java', 'aavj', 'jjjj'], 0, 'The first character is appended after the reversed rest.'],
  ['o', `static int calls = 0;
static int fib(int n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
System.out.println(fib(6) + " " + calls);`, ['8 6', '13 25', '8 15', '8 25'], 3, 'The number of calls is 2 · fib(7) − 1 = 25.'],
  ['o', `static int c = 0;
static int pow(int x, int n) { c++; if (n == 0) return 1; int h = pow(x, n / 2); return n % 2 == 0 ? h * h : h * h * x; }
System.out.println(pow(3, 5) + " " + c);`, ['243 6', '243 4', '81 3', '243 5'], 1, 'n = 5, 2, 1, 0: four calls.'],
  ['o', `static void go(int i, List<Integer> cur, List<List<Integer>> out) {
    if (i == 3) { out.add(cur); return; }
    cur.add(i);
    go(i + 1, cur, out);
    cur.remove(cur.size() - 1);
}
List<List<Integer>> out = new ArrayList<>();
go(1, new ArrayList<>(), out);
System.out.println(out);`, ['[[1, 2]]', '[]', '[[]]', '[[1], [2]]'], 2, 'The same list was stored and then emptied on the way back.'],
  ['o', `static int g(int a, int b) { return b == 0 ? a : g(b, a % b); }
System.out.println(g(18, 48) + " " + g(7, 0));`, ['6 7', '6 0', '18 7', '3 7'], 0, 'Euclid: (18, 48) → (48, 18) → (18, 12) → (12, 6) → (6, 0).'],
  ['o', `static int depth = 0, max = 0;
static void t(int n) {
    depth++;
    max = Math.max(max, depth);
    if (n > 0) { t(n - 1); t(n - 1); }
    depth--;
}
t(4);
System.out.println(max + " " + depth);`, ['31 0', '4 0', '5 0', '16 1'], 2, '31 calls, but at most 5 are open at the same time.'],
  ['o', `static boolean even(int n) { return n == 0 || odd(n - 1); }
static boolean odd(int n) { return n != 0 && even(n - 1); }
System.out.println(even(7) + " " + odd(7) + " " + even(0));`, ['true false true', 'false true true', 'false true false', 'false false true'], 1, 'Each call reduces n by one and swaps the question.'],
  ['o', `static int f(int n) {
    try {
        if (n == 0) throw new IllegalStateException("x");
        return f(n - 1);
    } finally {
        System.out.print(n);
    }
}
try { f(3); } catch (IllegalStateException e) { System.out.println(" " + e.getMessage()); }`, ['3210 x', ' x', '0123 x', '0 x'], 2, 'The finally blocks run while the frames are removed, innermost first.'],
  ['o', `static int ways(int n) { return n < 0 ? 0 : n == 0 ? 1 : ways(n - 1) + ways(n - 2) + ways(n - 3); }
System.out.println(ways(4));`, ['4', '7', '8', '5'], 1, 'Climbing 4 stairs with steps of 1, 2 or 3: 4 + 2 + 1 = 7.'],
  ['o', `static int max(int[] a, int lo, int hi) {
    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    return Math.max(max(a, lo, mid), max(a, mid + 1, hi));
}
int[] a = {4, 9, 2, 7, 5};
System.out.println(max(a, 0, 4) + " " + max(a, 2, 4));`, ['9 7', '9 5', '9 9', '7 7'], 0, 'Divide and conquer on index borders, without copying.'],
  ['t', 'How do you design a recursive method? Go through it with an example.', 'First I state the contract in one sentence: sum(a, i) returns the sum of the elements from index i to the end. Then the base case, for which the answer is known without a call: i == a.length gives 0. Then the smaller problem of the same kind: sum(a, i + 1). And finally how I combine: a[i] plus the result of the call.\nI check two things: every call is strictly closer to the base case, and my own line is right under the assumption that the call fulfils the contract. That is a proof by induction, and I do not have to trace all calls. Then I state the costs: n calls with constant work, O(n) time and O(n) stack. For long arrays I would therefore use a loop.'],
  ['t', 'What happens in memory during a recursion, and when does a StackOverflowError occur?', 'Every call puts a frame on the thread’s stack, with parameters, local variables, operand stack and return address. The frame remains until the call returns, so with depth d there are d frames at once. Objects are on the heap and are shared by all frames that hold references to them.\nThe size of the stack is limited, typically 1 MB per platform thread on 64-bit Linux and set with -Xss. If the depth exceeds it, a StackOverflowError is thrown. Causes: a missing or unreachable base case, a cycle in the data, or a correct recursion with a depth proportional to a large input. In the first case I repair the condition; otherwise I use halving, a loop, or an explicit ArrayDeque. Java does not eliminate tail calls.'],
  ['t', 'How do you determine time and memory of a recursion?', 'I draw the recursion tree. The time is the sum of the work over all nodes, so usually the number of calls times the work per call. The memory is the height of the tree times the size of a frame, because finished branches have left the stack, plus whatever is allocated on the heap.\nExamples: factorial has n nodes and height n, so O(n) and O(n). Fast power has log n for both. Merge sort has log n levels with n work each, O(n log n), with height log n plus the auxiliary array. All subsets have 2ⁿ leaves with height n: exponential time, but only linear stack. Naive Fibonacci has about 1.6ⁿ nodes, although there are only n different subproblems, and this difference is what memoisation removes.'],
  ['t', 'What is memoisation and how does it relate to dynamic programming?', 'Memoisation stores the result of a call under its parameters and returns it at the next call with the same parameters. The condition is that the result depends only on the parameters. It is worthwhile if there are few different subproblems but many calls, as with Fibonacci: from about 1.6ⁿ calls to 2n − 1. The cost is the number of different subproblems times the work for each.\nThis is dynamic programming “top-down”. The “bottom-up” variant fills a table starting with the base cases in a suitable order; it avoids the stack and often allows memory to be reduced, for Fibonacci to two variables. I usually develop a solution as recursion, add the memo, and then convert it into a loop if depth or speed require it.'],
  ['t', 'Recursion or iteration: how do you decide?', 'Recursion if the data or the problem are recursive by themselves: trees, nested structures, grammars, divide and conquer, backtracking. The code follows the definition, and the call stack administers the open work for me. The depth must be small for certain, such as log n for balanced trees or the nesting depth of a document.\nIteration for linear processes such as walking through lists, for depths that grow with the input, and in code that runs very often, since calls cost something, although the JIT inlines a lot. If the depth is large but the structure is a tree, I use an explicit stack. For data from outside I also limit the depth, as JSON parsers do, because otherwise a small malicious input could crash the thread.'],
  ['t', 'Implement Pow(x, n) and name the traps.', 'xⁿ is the square of x to the n/2, times x if n is odd. So the exponent is halved at every call: O(log n) time and stack. The base case is n = 0 with the result 1.\nThe traps: first, the half must be computed once and stored; two calls to pow(x, n/2) would make a tree with about 2n nodes, and the advantage is gone. Second, odd exponents need the additional factor, and with negative n the remainder is −1, not 1. Third, negating: for Integer.MIN_VALUE, −n is again negative, so I convert to long first. Fourth, x = 0 with a negative exponent gives Infinity for double, which I would mention. The iterative version goes through the bits of n and needs only O(1) memory.'],
  ['t', 'How do you convert a recursion into a loop with an explicit stack?', 'I ask which data a frame would hold: the parameters and the position at which it continues after a call. I put these into a small record on an ArrayDeque. Initially it contains the first call; in the loop I pop an entry, process it, and push the entries for its recursive calls, in reverse order if the order matters.\nFor preorder that is all. If there is something to do after the calls, as in postorder, I need a mark on the entry, for example “children already processed”, or I push the node a second time. The result has to be stored somewhere, since there is no return value. The advantage: memory on the heap, so millions of levels are possible, and the traversal can be paused. The disadvantage is less readable code.'],
  ['t', 'Which mistakes happen with shared state in recursive methods?', 'Local variables and parameters exist once per frame, but objects only once at all. If I pass a list to all calls and add something, the caller sees it. So in backtracking every change must be undone after the call: add, recurse, remove the last. If the undo is missing, elements of one branch appear in others.\nSecond: when storing a result I must make a copy, new ArrayList<>(cur); otherwise the result contains the same object again and again, in the end empty. Third: static counters or memos that are not reset between two calls of the public method, which makes tests pass alone and fail together. I prefer passing state as a parameter, or a small object per run. Immutable values such as String avoid the problem but cost copies.'],
  ['t', 'Explain the Towers of Hanoi and its complexity.', 'To move n discs from A to C, I first move the upper n − 1 discs to the auxiliary peg B, then the largest from A to C, and then the n − 1 discs from B to C. Both partial tasks are the same problem with one disc less, and the largest disc never gets in the way, because every other disc may lie on it. The base case is zero discs.\nThe number of moves is M(n) = 2 · M(n − 1) + 1 with M(0) = 0, so 2ⁿ − 1. This is also the minimum: before the largest disc can move, all others must be on the auxiliary peg, and afterwards they have to go on top again. So the time is Θ(2ⁿ), and the stack only O(n). Unlike Fibonacci, memoisation does not help if the moves are to be printed, because the output itself is exponential.'],
  ['t', 'What does divide and conquer mean? Give examples and the condition for it to be worthwhile.', 'The problem is split into independent parts of the same kind, these are solved recursively, and their results are combined. Merge sort splits in the middle and merges; quicksort partitions first and has nothing to combine; binary search continues with one half; the maximum subarray can be computed from left, right and crossing.\nIt is worthwhile if splitting and combining are cheaper than the direct solution, and the parts are about the same size. With two halves and linear combining O(n log n) results; with constant combining O(n). The parts are independent, so they can run in parallel, and this is what the ForkJoinPool and parallel streams do. If the parts overlap and the same subproblems occur again, it is not divide and conquer but a case for dynamic programming.'],
  ['c', 'Power', 'Write `class Power` with `static double pow(double x, int n)`: xⁿ in O(log n) **recursively**, also for negative n and `Integer.MIN_VALUE`. No `Math.pow`.', `class Power {
    static double pow(double x, int n) {
        if (n == 0) return 1;
        if (n < 0) return 1 / pow(x, -n);
        return x * pow(x, n - 1);
    }
}`, `checkEq(1024.0, Power.pow(2, 10), "2^10");
checkEq(-27.0, Power.pow(-3, 3), "odd, negative base");
checkEq(0.25, Power.pow(2, -2), "negative exponent");
checkEq(1.0, Power.pow(5, 0), "exponent 0");
checkEq(1.0, Power.pow(1, Integer.MAX_VALUE), "large exponent");
checkEq(1.0, Power.pow(-1, Integer.MIN_VALUE), "MIN_VALUE is even");
checkEq(0.0, Power.pow(2, Integer.MIN_VALUE), "underflow to 0");`, `class Power {
    static double pow(double x, int n) {
        return n < 0 ? 1 / go(x, -(long) n) : go(x, n);
    }
    private static double go(double x, long n) {
        if (n == 0) return 1;
        double half = go(x, n / 2);
        return n % 2 == 0 ? half * half : half * half * x;
    }
}`],
  ['c', 'Flatten a nested list', 'Write `class Flat` with `static java.util.List<Object> flatten(java.util.List<?> in)` (all elements that are not lists, in order, any nesting) and `static int depth(java.util.List<?> in)`: a flat or empty list has depth 1. The input is not changed.', `class Flat {
    static java.util.List<Object> flatten(java.util.List<?> in) {
        java.util.List<Object> out = new java.util.ArrayList<>();
        for (Object x : in) if (x instanceof java.util.List<?> l) out.addAll(l); else out.add(x);
        return out;
    }
    static int depth(java.util.List<?> in) { return 1; }
}`, `checkEq(List.of(1, 2, 3, 4, 5), Flat.flatten(List.of(1, List.of(2, List.of(3, 4)), 5)), "two levels");
checkEq(List.of(), Flat.flatten(List.of(List.of(), List.of(List.of()))), "only empty lists");
checkEq(List.of("a", 1), Flat.flatten(List.of(List.of(List.of(List.of("a"))), 1)), "deep");
checkEq(1, Flat.depth(List.of()), "empty");
checkEq(1, Flat.depth(List.of(1, 2)), "flat");
checkEq(3, Flat.depth(List.of(1, List.of(2, List.of(3, 4)), 5)), "depth 3");
checkEq(4, Flat.depth(List.of(List.of(), List.of(List.of(List.of())))), "empty lists count too");`, `class Flat {
    static java.util.List<Object> flatten(java.util.List<?> in) {
        java.util.List<Object> out = new java.util.ArrayList<>();
        collect(in, out);
        return out;
    }
    private static void collect(java.util.List<?> in, java.util.List<Object> out) {
        for (Object x : in) {
            if (x instanceof java.util.List<?> l) collect(l, out);
            else out.add(x);
        }
    }
    static int depth(java.util.List<?> in) {
        int deepest = 0;
        for (Object x : in) if (x instanceof java.util.List<?> l) deepest = Math.max(deepest, depth(l));
        return 1 + deepest;
    }
}`],
  ['c', 'Ways with memo', 'Write `class Stairs` with `static long ways(int n, int[] steps)`: in how many ways can you climb n stairs if each move takes one of the given step sizes (positive, distinct)? Order matters. ways(0) = 1. Must be fast for n = 80; the result fits into a `long`.', `class Stairs {
    static long ways(int n, int[] steps) {
        if (n < 0) return 0;
        if (n == 0) return 1;
        long sum = 1;
        for (int s : steps) sum += ways(n - s, steps);
        return sum;
    }
}`, `checkEq(5L, Stairs.ways(4, new int[]{1, 2}), "4 stairs, steps 1 and 2");
checkEq(7L, Stairs.ways(4, new int[]{1, 2, 3}), "steps 1, 2, 3");
checkEq(1L, Stairs.ways(0, new int[]{1, 2}), "no stairs");
checkEq(0L, Stairs.ways(3, new int[]{2}), "not possible");
checkEq(2L, Stairs.ways(5, new int[]{2, 3}), "2+3 and 3+2");
checkEq(37889062373143906L, Stairs.ways(80, new int[]{1, 2}), "80 stairs");
checkEq(0L, Stairs.ways(77, new int[]{2, 4, 6}), "odd, impossible, still fast");`, `class Stairs {
    static long ways(int n, int[] steps) {
        long[] memo = new long[n + 1];
        java.util.Arrays.fill(memo, -1);           // 0 is a valid answer, so mark unknown with -1
        return go(n, steps, memo);
    }
    private static long go(int n, int[] steps, long[] memo) {
        if (n < 0) return 0;
        if (n == 0) return 1;
        if (memo[n] >= 0) return memo[n];
        long sum = 0;
        for (int s : steps) sum += go(n - s, steps, memo);
        return memo[n] = sum;
    }
}`],
],
};
