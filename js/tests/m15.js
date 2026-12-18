export default {
'stream-pipeline': [
  ['m', 'Which package holds the Streams API?', ['java.util.stream', 'java.io', 'java.util.function', 'java.lang.stream'], 0, 'Stream, IntStream, Collectors and friends live in java.util.stream (Java 8). java.util.function holds the lambda interfaces.'],
  ['m', 'What are the three kinds of part in a stream pipeline?', ['Input, buffer, output', 'Producer, consumer, broker', 'Map, filter, reduce only', 'Source, intermediate operations, terminal operation'], 3, 'One source, zero or more intermediate operations, exactly one terminal operation.'],
  ['m', 'How can you tell from its signature that `map` is an intermediate operation?', ['It is static', 'It takes a lambda', 'It returns a Stream', 'It returns void'], 2, 'Intermediate operations return a new Stream so they can be chained; terminal ones return something else.'],
  ['m', 'What does `list.stream().peek(System.out::println);` print for a three-element list?', ['Nothing', 'The three elements', 'The list once', 'It does not compile'], 0, 'There is no terminal operation, so the pipeline never runs.'],
  ['m', 'Which statement about streams is true?', ['A stream stores its elements like a list', 'A stream can be reused after a terminal operation', 'A stream is a pipeline over a source and stores nothing itself', 'A stream always copies its source'], 2, 'Streams are views/pipelines; they hold no elements of their own (except buffering stages such as sorted).'],
  ['m', 'How do you stream the entries of a `Map<String, Integer> m`?', ['m.stream()', 'Stream.of(m)', 'm.entrySet().stream()', 'Arrays.stream(m)'], 2, 'Map is not a Collection and has no stream(); use entrySet(), keySet() or values().'],
  ['m', 'What does `Stream.ofNullable(null).count()` return (Java 9+)?', ['NullPointerException', '1', '-1', '0'], 3, 'ofNullable returns an empty stream for null and a one-element stream otherwise.'],
  ['m', 'Which source is infinite?', ['IntStream.range(0, 10)', 'Stream.of(1, 2, 3)', 'List.of(1).stream()', 'Stream.generate(() -> 1)'], 3, 'generate and two-argument iterate produce infinite streams; bound them with limit, takeWhile or a short-circuiting terminal op.'],
  ['m', 'What is the Java 9 three-argument `Stream.iterate(seed, hasNext, next)` equivalent to?', ['A for loop: for (x = seed; hasNext(x); x = next(x))', 'A while(true) loop', 'Stream.generate', 'A recursive call'], 0, 'It stops as soon as hasNext returns false, like the condition of a for loop.'],
  ['m', 'When does the lambda passed to `filter` first run?', ['When filter is called', 'When the terminal operation starts pulling elements', 'When the source list is created', 'At class loading'], 1, 'Intermediate operations are lazy; only the terminal operation drives elements through.'],
  ['m', 'Which operation is short-circuiting?', ['map', 'sorted', 'anyMatch', 'count'], 2, 'anyMatch stops at the first match. limit, takeWhile, findFirst, findAny, allMatch, noneMatch also short-circuit.'],
  ['m', 'Why does `Stream.iterate(1, x -> x + 1).map(x -> x * 2).count()` never finish?', ['map is too slow', 'Integers overflow and throw', 'count needs every element of an infinite stream', 'iterate is lazy and returns empty'], 2, 'Nothing short-circuits, so count keeps pulling forever.'],
  ['m', 'Which operation is stateful?', ['filter', 'map', 'peek', 'sorted'], 3, 'sorted (and distinct, limit, skip) must remember earlier elements; sorted buffers all of them.'],
  ['m', 'What exception does reusing a consumed stream throw?', ['ConcurrentModificationException', 'IllegalStateException', 'UnsupportedOperationException', 'NoSuchElementException'], 1, 'Message: “stream has already been operated upon or closed”.'],
  ['m', 'How do you get a fresh stream each time from stored configuration?', ['Store the Stream in a static field', 'Call stream.reset()', 'Clone the stream', 'Store a Supplier<Stream<T>> and call get()'], 3, 'Keep the source or a Supplier; each get() builds a new pipeline.'],
  ['m', 'What does `List.of(1, 2, 3).stream().allMatch(x -> x > 0)` on an EMPTY list return instead?', ['true', 'false', 'Optional.empty()', 'NoSuchElementException'], 0, 'allMatch on an empty stream is vacuously true; anyMatch is false.'],
  ['m', 'Why may `List.of(1, 2, 3).stream().peek(System.out::println).count()` print nothing on Java 9+?', ['peek only works in parallel', 'count on a SIZED pipeline returns the known size without traversing', 'println is buffered', 'peek is deprecated'], 1, 'The library may skip side effects when stream flags give the answer.'],
  ['m', 'Which stream must be closed with try-with-resources?', ['list.stream()', 'Stream.of("a")', 'IntStream.range(0, 5)', 'Files.lines(path)'], 3, 'Files.lines/list/walk hold an open file or directory handle until close().'],
  ['m', 'What does modifying an ArrayList from inside its own `stream().forEach` typically throw?', ['ConcurrentModificationException', 'IllegalStateException', 'Nothing, it is allowed', 'ArrayIndexOutOfBoundsException'], 0, 'Non-interference: the ArrayList spliterator detects the modCount change.'],
  ['m', 'When is a plain loop usually clearer than a stream?', ['Filtering and mapping a list', 'Counting matches', 'Breaking on complex state, mutating several locals or throwing checked exceptions', 'Grouping by a key'], 2, 'Those needs fight the lambda model; streams shine for transformations.'],
  ['o', `List<String> w = List.of("a", "bb", "ccc");
w.stream()
 .filter(s -> { System.out.print("f" + s + " "); return s.length() > 1; })
 .map(s -> { System.out.print("m" + s + " "); return s; })
 .toList();`, ['fa fbb fccc mbb mccc ', 'fa fbb mbb fccc mccc ', 'fa mbb fbb mccc fccc ', 'mbb mccc fa fbb fccc '], 1, 'Elements flow vertically: each passes filter then map before the next is read.'],
  ['o', `Stream<Integer> s = Stream.of(1, 2, 3).map(x -> { System.out.print(x + " "); return x; });
System.out.print("built ");
s.findFirst();`, ['1 2 3 built ', 'built 1 2 3 ', '1 built ', 'built 1 '], 3, 'map is lazy (nothing before “built”), and findFirst stops after the first element.'],
  ['o', `Stream.of("c", "a", "b")
      .peek(x -> System.out.print("p" + x + " "))
      .sorted()
      .forEach(x -> System.out.print(x + " "));`, ['pc a pa b pb c ', 'pa pb pc a b c ', 'pc pa pb a b c ', 'a b c pc pa pb '], 2, 'sorted buffers all upstream elements before releasing them in order.'],
  ['o', `Stream<String> s = Stream.of("x", "y");
System.out.print(s.count() + " ");
try {
    System.out.print(s.count());
} catch (IllegalStateException e) {
    System.out.print("ISE");
}`, ['2 2', '2 0', '2 ISE', 'ISE'], 2, 'The second terminal operation on the same stream throws IllegalStateException.'],
  ['o', `System.out.println(Stream.iterate(1, x -> x < 50, x -> x * 3).toList());`, ['[1, 3, 9, 27]', '[1, 3, 9, 27, 81]', '[3, 9, 27]', '[1, 3, 9]'], 0, 'Iteration stops when hasNext(81) is false; 81 is never emitted.'],
  ['o', `long n = Stream.iterate(1, x -> x + 1)
    .peek(x -> System.out.print(x + " "))
    .anyMatch(x -> x % 4 == 0) ? 1 : 0;
System.out.println("| " + n);`, ['1 2 3 4 | 1', '4 | 1', '1 2 3 | 1', 'it never terminates'], 0, 'anyMatch pulls until the first match (4) and stops: short-circuiting makes the infinite source safe.'],
  ['o', `List<Integer> src = new ArrayList<>(List.of(1, 2));
Stream<Integer> s = src.stream();
src.add(3);
System.out.println(s.count());`, ['2', '3', 'ConcurrentModificationException', '0'], 1, 'The spliterator binds late, at the terminal operation, so modifications made before it are seen.'],
  ['o', `List<Integer> nums = new ArrayList<>(List.of(3, 1, 2));
List<Integer> sorted = nums.stream().sorted().toList();
System.out.println(nums + " " + sorted);`, ['[1, 2, 3] [1, 2, 3]', '[3, 1, 2] [3, 1, 2]', '[1, 2, 3] [3, 1, 2]', '[3, 1, 2] [1, 2, 3]'], 3, 'Streams never modify their source; sorted produces a new ordering downstream.'],
  ['o', `System.out.println(Stream.<Integer>empty().allMatch(x -> x > 5) + " "
    + Stream.<Integer>empty().anyMatch(x -> x > 5) + " "
    + Stream.<Integer>empty().noneMatch(x -> x > 5));`, ['false false false', 'true false true', 'true true true', 'false false true'], 1, 'Empty: allMatch true (vacuous), anyMatch false, noneMatch true.'],
  ['o', `Supplier<Stream<String>> sup = () -> Stream.of("a", "bb", "ccc").filter(s -> s.length() > 1);
System.out.println(sup.get().count() + " " + sup.get().toList());`, ['2 [bb, ccc]', '3 [a, bb, ccc]', '2 ISE', '2 []'], 0, 'Each get() builds a brand-new stream, so both terminal operations work.'],
  ['o', `System.out.println("h3ll0 w0rld".chars().filter(Character::isDigit).count());`, ['2', '3', '11', '8'], 1, 'chars() streams the char codes; three of them (3, 0, 0) are digits.'],
  ['o', `int[] calls = {0};
long c = List.of(5, 6, 7).stream().map(x -> { calls[0]++; return x; }).count();
System.out.println(c + " " + calls[0]);`, ['3 3', '3 0', '0 0', '3 1'], 1, 'Java 9+: count on a SIZED pipeline (map keeps the size) returns the size without running map.'],
  ['t', 'Explain what “streams are lazy” means and why it matters.', 'Intermediate operations such as filter and map do not process anything when called: each one adds a stage object to a linked pipeline description. Only the terminal operation (toList, count, findFirst …) builds the chain of sinks and asks the source’s spliterator to push elements through. Until then no lambda runs and no element is read.\nLaziness lets the library fuse all stages into one pass with no intermediate collections, stop early for short-circuiting operations (findFirst, anyMatch, limit), work on infinite sources such as Stream.iterate, and skip work entirely when flags give the answer (count on a SIZED source in Java 9+). The cost: a pipeline without a terminal op silently does nothing, and errors in lambdas surface at the terminal call.'],
  ['t', 'In what order does a sequential stream execute filter and map for a list of elements? Show an example.', 'Element by element, not stage by stage. The first element goes through filter, then (if it passes) map, then into the terminal operation; only then is the second element read. For ["apple", "fig", "banana"] with printing lambdas you get: filter apple, map apple, filter fig, filter banana, map banana.\nThis vertical processing (loop fusion) means one pass and constant extra memory for stateless steps. Stateful barriers break it: sorted() must receive every element before emitting the first, so everything upstream of sorted runs for all elements first, then everything downstream runs. People who answer “all filters, then all maps” are thinking of chained loops or of eager collection APIs.'],
  ['t', 'Why can a stream be consumed only once, and how do you work around it?', 'A stream is a single traversal of its source: the terminal operation drives the spliterator to the end and the pipeline stages are marked as linked/consumed. Some sources cannot be re-read at all (an Iterator, a BufferedReader, a generator with state), so the API makes every stream one-shot for consistency; a second operation throws IllegalStateException (“stream has already been operated upon or closed”).\nWorkarounds: keep the source and call stream() again; store a Supplier<Stream<T>> and call get() for each use; or compute everything you need in one terminal operation, for example Collectors.teeing (Java 12), IntStream.summaryStatistics(), or collecting to a List once and streaming that list as often as needed.'],
  ['t', 'What is the difference between stateless and stateful intermediate operations? Give examples and consequences.', 'Stateless operations (filter, map, flatMap, peek, mapMulti) handle each element independently, so they need no memory between elements and parallelise trivially. Stateful operations remember something about earlier elements: distinct keeps a set of seen elements, limit and skip count, sorted buffers the whole upstream before emitting anything.\nConsequences: sorted is a barrier that needs O(n) memory, breaks vertical flow and never finishes on an infinite stream; distinct uses memory proportional to the distinct values; limit/skip on ordered parallel streams are expensive because they must respect encounter order. Placing filter and limit before sorted reduces the work the barrier has to do.'],
  ['t', 'What does “non-interference” mean for streams, and what goes wrong if you violate it?', 'The source must not be structurally modified while the terminal operation is running, and behavioural parameters (the lambdas) must not modify it either. Modifying a source before the terminal operation is fine, because standard spliterators are late-binding: they take the source state when traversal starts.\nViolations give ConcurrentModificationException for ArrayList/HashMap sources, or silently wrong results for others. A related rule is statelessness: lambdas that mutate shared outer state (adding to an outer ArrayList in map or forEach) appear to work sequentially but lose or corrupt elements as soon as the stream is parallel. Accumulate with collect/toList/reduce instead.'],
  ['t', 'Name the main terminal operations and their results on an empty stream.', 'Collecting: toList() (Java 16, unmodifiable), collect(...), toArray(). Reducing: count(), sum() on primitive streams, min/max (Optional), reduce (identity or Optional). Searching: findFirst, findAny (Optional), anyMatch, allMatch, noneMatch (boolean). Side effects: forEach, forEachOrdered. Escape hatches: iterator(), spliterator().\nOn an empty stream: count 0, toList [], min/max/findFirst Optional.empty(), reduce(identity, op) returns the identity, anyMatch false, allMatch true (vacuous truth), noneMatch true, IntStream.average() OptionalDouble.empty(), sum 0. Interviewers often ask about allMatch being true on empty input.'],
  ['t', 'How do short-circuiting operations make infinite streams usable?', 'Because elements are pulled one at a time, an operation that needs only part of the input can stop the source. Intermediate short-circuits are limit(n) and takeWhile(p) (Java 9); terminal ones are findFirst, findAny, anyMatch, allMatch and noneMatch. After the answer is known they signal cancellation and the source stops generating.\nSo Stream.iterate(1, x -> x + 1).filter(x -> x % 7 == 0).findFirst() returns 7, and Stream.generate(supplier).limit(10).toList() returns ten elements. Without a short-circuit (count, collect, forEach, or a stateful barrier like sorted placed before the limit) the same infinite pipeline never terminates or runs out of memory.'],
  ['t', 'Why should you not rely on peek or other side effects inside a pipeline?', 'The specification allows the implementation to skip executing behavioural parameters when it can compute the result otherwise. Since Java 9, count() on a pipeline whose size is known (an ArrayList source with only map stages) returns the size directly, so map and peek lambdas never run. sorted() on an already SORTED source and distinct() on a DISTINCT one are skipped too, and short-circuiting means later elements are never seen.\nIn parallel streams side effects also run in unpredictable order and on different threads. peek is documented as a debugging aid. Put real work in the terminal operation (forEach, collect) or, better, return a result and act on it outside the stream.'],
  ['t', 'Which streams need to be closed, and how?', 'BaseStream implements AutoCloseable, but streams over collections, arrays and generators hold no resources and need no closing. Streams created by Files.lines, Files.list, Files.walk, Files.find and Files.newDirectoryStream-based APIs hold an open file or directory handle, released only by close().\nUse try-with-resources: try (Stream<String> lines = Files.lines(path)) { … }. The terminal operation does not close the stream. onClose(Runnable) registers clean-up handlers, and flatMap closes each inner stream after consuming it. In a long-running server, forgetting this leaks file descriptors until “Too many open files”.'],
  ['t', 'Streams or loops: how do you decide, and what about performance?', 'Use a stream when the code is a transformation: filter, map, group, count, join, find. It reads as a statement of the result, has no mutable accumulators and can be parallelised. Use a loop when you need early exit on complex conditions, several mutable locals, checked exceptions, index arithmetic over several arrays, or simple step-through debugging.\nPerformance: a sequential stream allocates a few pipeline objects and, once JIT-inlined, is usually close to a hand loop; tiny hot loops over primitives can still be faster as for loops. The bigger cost is boxing in Stream<Integer>; use IntStream/LongStream. Choose for readability, then measure with JMH before rewriting for speed.'],
  ['c', 'Count words longer than n', 'Write `class Words` with `static long countLonger(java.util.List<String> words, int n)` returning how many words have more than `n` characters, and `static java.util.List<String> longUpper(java.util.List<String> words, int n)` returning those words upper-cased, in their original order. Use streams.', `class Words {
    static long countLonger(java.util.List<String> words, int n) { return 0; }
    static java.util.List<String> longUpper(java.util.List<String> words, int n) { return java.util.List.of(); }
}`, `List<String> w = List.of("apple", "fig", "banana", "kiwi");
checkEq(2L, Words.countLonger(w, 4), "apple and banana");
checkEq(List.of("APPLE", "BANANA"), Words.longUpper(w, 4), "upper-cased, in order");
checkEq(0L, Words.countLonger(List.of(), 1), "empty list");
checkEq(4L, Words.countLonger(w, 0), "all longer than 0");`, `class Words {
    static long countLonger(java.util.List<String> words, int n) {
        return words.stream().filter(w -> w.length() > n).count();
    }
    static java.util.List<String> longUpper(java.util.List<String> words, int n) {
        return words.stream().filter(w -> w.length() > n).map(String::toUpperCase).toList();
    }
}`],
  ['c', 'Powers below a limit', 'Write `class Powers` with `static java.util.List<Integer> below(int base, int limit)` returning 1, base, base², … for every power strictly below `limit` (assume base ≥ 2, limit ≥ 1), using the three-argument `Stream.iterate`.', `class Powers {
    static java.util.List<Integer> below(int base, int limit) {
        return java.util.stream.Stream.iterate(1, x -> x * base).limit(3).toList();
    }
}`, `checkEq(List.of(1, 2, 4, 8, 16, 32, 64), Powers.below(2, 100), "powers of 2 below 100");
checkEq(List.of(1, 3, 9, 27), Powers.below(3, 81), "81 itself excluded");
checkEq(List.of(), Powers.below(5, 1), "nothing below 1");
checkEq(List.of(1), Powers.below(10, 2), "just 1");`, `class Powers {
    static java.util.List<Integer> below(int base, int limit) {
        return java.util.stream.Stream.iterate(1, x -> x < limit, x -> x * base).toList();
    }
}`],
  ['c', 'Reusable query', 'Write `class Query` with `static java.util.function.Supplier<java.util.stream.Stream<String>> evens(java.util.List<String> items)` returning a supplier whose every `get()` yields a NEW stream of the items at even indexes (0, 2, 4 …), and `static String describe(java.util.function.Supplier<java.util.stream.Stream<String>> q)` returning `count + ":" + joined-with-commas` by using the supplier twice.', `class Query {
    static java.util.function.Supplier<java.util.stream.Stream<String>> evens(java.util.List<String> items) {
        java.util.stream.Stream<String> s = items.stream();
        return () -> s;
    }
    static String describe(java.util.function.Supplier<java.util.stream.Stream<String>> q) {
        return "";
    }
}`, `Supplier<Stream<String>> q = Query.evens(List.of("a", "b", "c", "d", "e"));
checkEq(List.of("a", "c", "e"), q.get().toList(), "even indexes");
checkEq(List.of("a", "c", "e"), q.get().toList(), "second get works too");
checkEq("3:a,c,e", Query.describe(q), "describe uses it twice");
checkEq("0:", Query.describe(Query.evens(List.of())), "empty");`, `class Query {
    static java.util.function.Supplier<java.util.stream.Stream<String>> evens(java.util.List<String> items) {
        return () -> java.util.stream.IntStream.range(0, items.size()).filter(i -> i % 2 == 0).mapToObj(items::get);
    }
    static String describe(java.util.function.Supplier<java.util.stream.Stream<String>> q) {
        return q.get().count() + ":" + String.join(",", q.get().toList());
    }
}`],
],
'stream-operations': [
  ['m', 'What does `filter` do to the element type of the stream?', ['Changes it to Object', 'Changes it to boolean', 'Changes it to Optional<T>', 'Keeps it: Stream<T> → Stream<T>'], 3, 'filter only decides which elements pass; the elements are unchanged.'],
  ['m', 'Which is equivalent to `filter(a).filter(b)`?', ['filter(a.or(b))', 'filter(a.negate())', 'filter(b).map(a)', 'filter(a.and(b))'], 3, 'Both conditions must hold for an element to pass.'],
  ['m', 'Which Java version added `Predicate.not`?', ['Java 8', 'Java 9', 'Java 16', 'Java 11'], 3, 'Predicate.not arrived in Java 11, e.g. filter(Predicate.not(String::isBlank)).'],
  ['m', 'How many elements does `map` produce for n input elements?', ['At most n', 'Any number', 'n squared', 'Exactly n'], 3, 'map is one to one.'],
  ['m', 'You want an `IntStream` of order quantities. Which call?', ['map(Order::qty)', 'flatMap(Order::qty)', 'mapToInt(Order::qty)', 'boxed(Order::qty)'], 2, 'mapToInt avoids boxing and gives sum(), average() etc.'],
  ['m', 'What does `List<List<String>> nested; nested.stream().flatMap(List::stream)` produce?', ['Stream<List<String>>', 'List<String>', 'Stream<Stream<String>>', 'Stream<String> with all inner elements in order'], 3, 'flatMap splices each inner stream into the outer one.'],
  ['m', 'What does `flatMap(Optional::stream)` do (Java 9+)?', ['Throws on empty optionals', 'Wraps values in Optional', 'Keeps only the present values, unwrapped', 'Sorts optionals'], 2, 'Optional.stream() is zero or one element, so empties disappear.'],
  ['m', 'What happens to each inner stream after flatMap consumes it?', ['It is cached', 'It is reused for the next element', 'Nothing; it leaks', 'It is closed'], 3, 'flatMap closes inner streams, so flatMap(p -> Files.lines(p)) releases each file.'],
  ['m', 'Which bug did Java 10 fix in flatMap?', ['It reversed the order', 'It could not return empty streams', 'It boxed primitives', 'It ignored downstream short-circuiting and drained inner streams fully'], 3, 'JDK-8075939: on Java 8, an infinite inner stream under findFirst hung.'],
  ['m', 'In which version did `mapMulti` arrive?', ['Java 9', 'Java 11', 'Java 16', 'Java 21'], 2, 'Stream.mapMulti was added in Java 16.'],
  ['m', 'Why does `mapMulti` usually need a type witness such as `stream.<String>mapMulti(...)`?', ['It is a static method', 'It only works on primitives', 'Generics are erased', 'The lambda returns void, so R cannot be inferred from it'], 3, 'Without the witness R is inferred as Object.'],
  ['m', 'When is `mapMulti` preferable to `flatMap`?', ['When each element produces a few values or needs imperative emit logic', 'When you already have a Stream per element', 'When the stream is parallel', 'Never'], 0, 'It avoids creating an inner Stream per element.'],
  ['m', 'What does `Stream.of(3, 1, 3, 2, 1).distinct().toList()` return?', ['[1, 2, 3]', '[3, 1, 2]', '[3, 3, 1, 1, 2]', '[1, 3, 2]'], 1, 'distinct keeps the first occurrence and the encounter order.'],
  ['m', 'A class `Point` has no `equals`/`hashCode`. What does `distinct()` do with two `new Point(1, 2)`?', ['Keeps one', 'Keeps both', 'Throws', 'Sorts them'], 1, 'Without equals, Object.equals compares identity.'],
  ['m', 'What does `sorted()` do with elements that are not Comparable?', ['Leaves them unsorted', 'Sorts by hash code', 'Throws ClassCastException at run time', 'Fails to compile'], 2, 'sorted() casts to Comparable when it sorts.'],
  ['m', 'Which is cheaper for the smallest element?', ['sorted().findFirst()', 'min(Comparator.naturalOrder())', 'sorted().limit(1)', 'They cost the same'], 1, 'min is one O(n) pass; sorted is O(n log n) and buffers everything.'],
  ['m', 'Page 3 with page size 20 is…', ['skip(60).limit(20)', 'limit(20).skip(40)', 'skip(40).limit(20)', 'skip(3).limit(20)'], 2, 'Skip (page − 1) × size, then take size.'],
  ['m', 'What does `Stream.of(5, 6, 1, 7).dropWhile(x -> x > 4).toList()` return?', ['[1]', '[1, 7]', '[5, 6]', '[7]'], 1, 'dropWhile discards until the first failure (1) and passes everything after it unchecked.'],
  ['m', 'Why is `hashSet.stream().takeWhile(p)` a bug?', ['takeWhile does not compile on sets', 'It is always empty', 'A HashSet has no encounter order, so the prefix is unspecified', 'It sorts the set'], 2, 'Order-sensitive operations need an ordered source.'],
  ['m', 'What is `peek` intended for?', ['Business logic', 'Mutating elements', 'Debugging: observing elements as they pass', 'Short-circuiting'], 2, 'peek may be skipped or run partially; use it only to look.'],
  ['o', `System.out.println(Stream.of("a", "bb", "ccc", "dd").filter(s -> s.length() == 2).map(String::toUpperCase).toList());`, ['[BB, DD]', '[bb, dd]', '[A, BB, CCC, DD]', '[BB]'], 0, 'filter keeps length 2, map upper-cases them.'],
  ['o', `List<List<Integer>> n = List.of(List.of(1, 2), List.of(), List.of(3));
System.out.println(n.stream().map(List::size).toList() + " " + n.stream().flatMap(List::stream).toList());`, ['[2, 0, 1] [1, 2, 3]', '[1, 2, 3] [2, 0, 1]', '[2, 1] [1, 2, 3]', '[3] [1, 2, 3]'], 0, 'map gives one size per list (including the empty one); flatMap splices the elements.'],
  ['o', `System.out.println(Stream.of("a b", "c", "d e f").flatMap(s -> Arrays.stream(s.split(" "))).count());`, ['3', '5', '6', '1'], 2, 'Splitting gives 2 + 1 + 3 = 6 words.'],
  ['o', `System.out.println(Stream.of(1, 2, 3).flatMap(x -> x % 2 == 0 ? Stream.empty() : Stream.of(x, x * 10)).toList());`, ['[1, 10, 3, 30]', '[2]', '[1, 3]', '[1, 10, 2, 3, 30]'], 0, 'Returning Stream.empty() drops an element; odd ones become two values.'],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4).<String>mapMulti((x, out) -> {
    if (x % 2 == 0) { out.accept(x + "a"); out.accept(x + "b"); }
}).toList());`, ['[2a, 2b, 4a, 4b]', '[2a, 4a]', '[1, 2a, 2b, 3, 4a, 4b]', '[2b, 4b]'], 0, 'mapMulti emits zero values for odd numbers and two for even ones.'],
  ['o', `System.out.println(Stream.of("b", "a", "c", "a", "b").distinct().sorted(Comparator.reverseOrder()).toList());`, ['[a, b, c]', '[c, b, a]', '[b, a, c]', '[c, b, a, a, b]'], 1, 'distinct leaves b, a, c; reverse order sorts them c, b, a.'],
  ['o', `System.out.println(Stream.of("pear", "fig", "kiwi", "apple", "plum")
    .sorted(Comparator.comparing(String::length))
    .toList());`, ['[fig, kiwi, pear, plum, apple]', '[fig, pear, kiwi, plum, apple]', '[apple, fig, kiwi, pear, plum]', '[fig, plum, kiwi, pear, apple]'], 1, 'The sort is stable: the four-letter words keep their encounter order pear, kiwi, plum.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 10).limit(4).filter(x -> x % 2 == 1).boxed().toList()
    + " " + IntStream.rangeClosed(1, 10).filter(x -> x % 2 == 1).limit(4).boxed().toList());`, ['[1, 3] [1, 3, 5, 7]', '[1, 3, 5, 7] [1, 3]', '[1, 3] [1, 3]', '[1, 3, 5, 7] [1, 3, 5, 7]'], 0, 'limit-then-filter filters only 1..4; filter-then-limit returns four odd numbers.'],
  ['o', `List<Integer> d = List.of(2, 4, 5, 6, 8);
System.out.println(d.stream().takeWhile(x -> x % 2 == 0).toList() + " "
    + d.stream().filter(x -> x % 2 == 0).toList());`, ['[2, 4, 6, 8] [2, 4, 6, 8]', '[2, 4] [2, 4, 6, 8]', '[2, 4] [2, 4]', '[5, 6, 8] [2, 4, 6, 8]'], 1, 'takeWhile stops at 5; filter checks every element.'],
  ['o', `System.out.println(Stream.iterate(1, x -> x * 3).takeWhile(x -> x < 100).toList());`, ['[1, 3, 9, 27, 81]', '[3, 9, 27, 81]', '[1, 3, 9, 27, 81, 243]', '[1, 3, 9, 27]'], 0, 'takeWhile short-circuits the infinite stream at 243.'],
  ['o', `Stream.of("x", "yy", "zzz")
    .peek(s -> System.out.print("p" + s + " "))
    .filter(s -> s.length() > 1)
    .findFirst()
    .ifPresent(s -> System.out.print("got " + s));`, ['px pyy pzzz got yy', 'px pyy got yy', 'pyy got yy', 'got yy'], 1, 'findFirst stops after the first survivor, so zzz is never pulled.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 20).skip(5).limit(5).sum());`, ['40', '15', '65', '50'],0, 'skip 1..5, take 6..10: 6 + 7 + 8 + 9 + 10 = 40.'],
  ['t', 'Explain the difference between map and flatMap with an example.', 'map applies a function to each element and emits exactly one result per input: Stream<Order> → map(Order::id) → Stream<String>. If the function returns a collection, map gives a stream of collections: map(Order::lines) is Stream<List<Line>>.\nflatMap applies a function that returns a stream for each element and splices all of those streams into one: orders.stream().flatMap(o -> o.lines().stream()) is Stream<Line> with every line of every order, like a nested loop. It can emit zero (Stream.empty()), one or many values per element, so it can filter and map at once; flatMap(Optional::stream) keeps only present values.'],
  ['t', 'What is mapMulti, when was it added, and when would you use it instead of flatMap?', 'Stream.mapMulti (Java 16) takes a BiConsumer<T, Consumer<R>>: for each element your lambda calls out.accept(value) zero or more times. It produces the same kind of one-to-many result as flatMap but without creating an inner Stream object per element, and with ordinary if/for code deciding what to emit.\nUse it when each element maps to a small number of values (allocation of a stream per element would dominate) or when the emit logic is imperative, e.g. emitting only instances of a subtype or walking a small nested structure. It usually needs a type witness, stream.<R>mapMulti(...), because R cannot be inferred from a void lambda. When you already hold a collection or stream, flatMap(c -> c.stream()) is clearer.'],
  ['t', 'How does distinct work, and how do you remove duplicates by a key instead of the whole object?', 'distinct keeps a set of the elements seen so far, using equals and hashCode, and passes an element only the first time. On ordered streams it keeps the first occurrence and preserves encounter order; on parallel ordered streams this costs extra buffering. If the class does not override equals/hashCode, duplicates are compared by identity and nothing is removed; records get value equality automatically.\nFor “one element per key” use a collector: collect(Collectors.toMap(Order::customer, o -> o, (first, second) -> first, LinkedHashMap::new)).values() keeps the first order per customer in encounter order. A stateful filter with a Set<Key> seen = new HashSet<>() works for sequential streams but is unsafe in parallel.'],
  ['t', 'Compare takeWhile, dropWhile and filter.', 'filter evaluates the predicate on every element and keeps those that pass, wherever they are. takeWhile (Java 9) passes elements while the predicate holds and stops entirely at the first failure, short-circuiting the source. dropWhile discards elements while the predicate holds, then passes the first failing element and everything after it without testing them.\nFor 1, 2, 3, 10, 4, 5 and x < 5: filter → 1, 2, 3, 4; takeWhile → 1, 2, 3; dropWhile → 10, 4, 5. On sorted data takeWhile is a cheap “prefix until” (and works on infinite streams); on unsorted or unordered data (HashSet) it gives different or unspecified results, so use filter when you mean “all matching elements”.'],
  ['t', 'Why is the position of limit relative to filter and sorted important?', 'limit counts elements that reach it. filter(f).limit(3) returns up to three elements that pass f; limit(3).filter(f) takes the first three elements and filters only those, often returning fewer. Both are valid but answer different questions.\nWith sorted, sorted().limit(3) is the classic top-N: it must sort all elements first (barrier) and then takes three. limit(3).sorted() sorts just the first three encountered, a different result. On an infinite stream, limit must come before sorted, or sorted waits forever. For performance, put cheap filters before sorted so fewer elements are buffered.'],
  ['t', 'What does stable sorting mean for sorted(Comparator), and how can you use it?', 'A stable sort keeps elements that compare equal in their original encounter order. Stream.sorted on an ordered stream is stable (it uses TimSort via Arrays.sort for objects). Unordered streams make no such promise.\nThis allows multi-key sorting in passes (sort by secondary key, then by primary key) and guarantees predictable output: sorting words by length keeps same-length words in input order. In practice it is clearer to build one comparator with comparing(...).thenComparing(...), which defines the full order explicitly.'],
  ['t', 'Why should peek not be used for business logic?', 'peek is documented as existing mainly to support debugging. The stream implementation may elide it: count() on a SIZED pipeline returns the size without traversing (Java 9+), short-circuiting operations stop before later elements reach it, and stateful stages change when it runs. In parallel streams it runs concurrently on several threads in arbitrary order.\nSo side effects in peek (setting a status, sending a message, incrementing a counter) can run fewer times than expected, or a different number of times after an innocent refactor of the terminal operation. Put intended effects in the terminal forEach, or collect the elements and act on the resulting list.'],
  ['t', 'How do you paginate with streams, and when should you not?', 'Page p (1-based) of size s is skip((long) (p - 1) * s).limit(s) on an ordered stream, typically after a sorted(...) that defines a stable order. skip and limit count by encounter order, so the source must be ordered or the pages are arbitrary.\nDo not paginate large persistent data by streaming everything into the JVM: the database does it far more cheaply with LIMIT/OFFSET or, better, keyset pagination (WHERE id > lastId ORDER BY id LIMIT s). Stream paging is fine for in-memory lists already loaded, such as a cached catalogue or test data.'],
  ['t', 'What changed about flatMap laziness between Java 8 and Java 10, and why does it matter?', 'In Java 8 flatMap pushed every element of each inner stream downstream even after downstream had signalled it was done, so short-circuiting did not propagate into inner streams. Stream.of(1).flatMap(x -> Stream.iterate(x, i -> i + 1)).findFirst() never returned, and a huge inner stream was fully traversed under limit(1).\nJava 10 (JDK-8075939) made flatMap check cancellation while pushing inner elements, so the same code returns 1. It matters for libraries that must still run on Java 8 and for interview questions about “is flatMap lazy?”: the answer is yes since Java 10, not fully on 8.'],
  ['t', 'Walk through the pipeline that lists the distinct products sold in multi-line orders, alphabetically.', 'orders.stream().filter(o -> o.lines().size() >= 2).flatMap(o -> o.lines().stream()).map(Line::sku).distinct().sorted().toList(). filter keeps orders with at least two lines (order kept, count shrinks); flatMap expands each order into its lines, a one-to-many step; map projects each line to its SKU, one to one; distinct drops repeated SKUs using String.equals; sorted orders them naturally, buffering all of them; toList collects an unmodifiable list.\nEach operation answers one clause of the question, so changes are local: count instead of list → replace toList with count(); top three → add limit(3) after sorted; only big quantities → add filter(l -> l.qty() > 1) after flatMap. Placing filter early keeps the sort small.'],
  ['c', 'Distinct sorted SKUs', 'Write `record Item(String sku, int qty) {}` and `class Skus` with `static java.util.List<String> bigSkus(java.util.List<java.util.List<Item>> orders, int minQty)` that returns the distinct SKUs of all items (across all orders) whose qty ≥ `minQty`, sorted alphabetically.', `record Item(String sku, int qty) {}
class Skus {
    static java.util.List<String> bigSkus(java.util.List<java.util.List<Item>> orders, int minQty) {
        return orders.stream().map(o -> o.get(0).sku()).toList();
    }
}`, `List<List<Item>> o = List.of(
    List.of(new Item("pen", 2), new Item("ink", 1)),
    List.of(new Item("pad", 5), new Item("pen", 3)),
    List.of());
checkEq(List.of("pad", "pen"), Skus.bigSkus(o, 2), "qty >= 2, distinct, sorted");
checkEq(List.of("ink", "pad", "pen"), Skus.bigSkus(o, 1), "all");
checkEq(List.of(), Skus.bigSkus(o, 10), "none");`, `record Item(String sku, int qty) {}
class Skus {
    static java.util.List<String> bigSkus(java.util.List<java.util.List<Item>> orders, int minQty) {
        return orders.stream()
            .flatMap(java.util.List::stream)
            .filter(i -> i.qty() >= minQty)
            .map(Item::sku)
            .distinct()
            .sorted()
            .toList();
    }
}`],
  ['c', 'Prefix until budget', 'Write `class Budget` with `static java.util.List<Integer> affordable(java.util.List<Integer> pricesAscending, int budget)` returning the prefix of prices whose running total stays ≤ budget (stop at the first price that would exceed it), and `static java.util.List<Integer> page(java.util.List<Integer> xs, int page, int size)` returning 1-based page `page`.', `class Budget {
    static java.util.List<Integer> affordable(java.util.List<Integer> pricesAscending, int budget) {
        return pricesAscending.stream().filter(p -> p <= budget).toList();
    }
    static java.util.List<Integer> page(java.util.List<Integer> xs, int page, int size) {
        return xs.stream().skip(page).limit(size).toList();
    }
}`, `checkEq(List.of(1, 2, 3), Budget.affordable(List.of(1, 2, 3, 5, 8), 9), "1+2+3=6, +5 would be 11");
checkEq(List.of(), Budget.affordable(List.of(10, 20), 5), "nothing affordable");
checkEq(List.of(4, 5, 6), Budget.page(List.of(1, 2, 3, 4, 5, 6, 7), 2, 3), "page 2");
checkEq(List.of(7), Budget.page(List.of(1, 2, 3, 4, 5, 6, 7), 3, 3), "last page");`, `class Budget {
    static java.util.List<Integer> affordable(java.util.List<Integer> pricesAscending, int budget) {
        int[] total = {0};
        return pricesAscending.stream().takeWhile(p -> (total[0] += p) <= budget).toList();
    }
    static java.util.List<Integer> page(java.util.List<Integer> xs, int page, int size) {
        return xs.stream().skip((long) (page - 1) * size).limit(size).toList();
    }
}`],
  ['c', 'Integers only', 'Write `class Ints` with `static java.util.List<Integer> ints(java.util.List<Object> mixed)` returning every `Integer` in the list, plus the length of every `String` (as an Integer), in encounter order, ignoring everything else. Use `mapMulti`.', `class Ints {
    static java.util.List<Integer> ints(java.util.List<Object> mixed) {
        return java.util.List.of();
    }
}`, `checkEq(List.of(1, 3, 2), Ints.ints(List.of(1, "abc", 2.5, 2)), "ints and string lengths");
checkEq(List.of(), Ints.ints(List.of(1.0, 'c')), "nothing matches");
checkEq(List.of(0, 7), Ints.ints(List.of("", 7)), "empty string has length 0");`, `class Ints {
    static java.util.List<Integer> ints(java.util.List<Object> mixed) {
        return mixed.stream().<Integer>mapMulti((x, out) -> {
            if (x instanceof Integer i) out.accept(i);
            else if (x instanceof String s) out.accept(s.length());
        }).toList();
    }
}`],
],
'reduce-collect': [
  ['m', 'What is the difference between `reduce` and `collect`?', ['reduce is lazy, collect is eager', 'collect only works on lists', 'There is none', 'reduce combines immutable values; collect fills a mutable container'], 3, 'collect is mutable reduction; reduce produces a new value at each step.'],
  ['m', 'What does `reduce(identity, op)` return on an empty stream?', ['null', 'Optional.empty()', 'The identity', 'It throws'], 2, 'The identity form always has a value.'],
  ['m', 'What does `reduce(op)` (no identity) return?', ['T', 'List<T>', 'void', 'Optional<T>'], 3, 'Without an identity an empty stream has no result, so it returns Optional.'],
  ['m', 'Which identity is correct for multiplication?', ['0', '-1', 'Integer.MAX_VALUE', '1'], 3, 'op(identity, x) must equal x: 1 × x = x.'],
  ['m', 'Which identity is correct for `reduce(identity, Integer::max)`?', ['0', 'Integer.MAX_VALUE', '1', 'Integer.MIN_VALUE'], 3, 'max(MIN_VALUE, x) = x for every int; 0 would be wrong for all-negative input.'],
  ['m', 'Which operator is NOT associative and must not be used with reduce?', ['Addition', 'Multiplication', 'Subtraction', 'max'], 2, '(a − b) − c ≠ a − (b − c), so parallel results differ.'],
  ['m', 'Why does `Stream.of(1, 2, 3, 4).parallel().reduce(10, Integer::sum)` not return 20?', ['Integer overflow', 'Parallel streams lose elements', 'Each chunk starts from the identity, so 10 is added once per chunk', 'sum is not associative'], 2, 'The identity must be neutral; 10 is not.'],
  ['m', 'When is the combiner of `reduce(id, acc, comb)` called?', ['Always', 'Only for parallel streams', 'Only for empty streams', 'Never'], 1, 'Sequential streams use only the accumulator, which hides combiner bugs.'],
  ['m', 'Why is `reduce(new ArrayList<>(), …)` wrong?', ['ArrayList is not Comparable', 'The single identity list is shared and mutated by all chunks in parallel', 'reduce cannot return a List', 'It does not compile'], 1, 'Use collect, whose supplier creates one container per chunk.'],
  ['m', 'In `collect(supplier, accumulator, combiner)`, what does the accumulator return?', ['The new container', 'void: it mutates the container', 'A boolean', 'An Optional'], 1, 'It is a BiConsumer<R, T>.'],
  ['m', 'Which is a correct three-function collect into a TreeSet?', ['collect(TreeSet::add)', 'reduce(new TreeSet<>(), TreeSet::add)', 'collect(TreeSet::new)', 'collect(TreeSet::new, TreeSet::add, TreeSet::addAll)'], 3, 'Supplier, accumulator, combiner.'],
  ['m', 'In `Collector<T, A, R>`, what is `A`?', ['The result type', 'The element type', 'The mutable accumulation container type', 'The annotation type'], 2, 'T elements, A container, R result.'],
  ['m', 'What does the IDENTITY_FINISH characteristic mean?', ['The finisher is the identity function: the container is the result', 'The identity value is zero', 'The collector is concurrent', 'The result is sorted'], 0, 'The stream can skip calling the finisher.'],
  ['m', 'What does `Collectors.joining(", ", "[", "]")` require of the elements?', ['They are Strings or any CharSequence', 'They are Comparable', 'They are numbers', 'Nothing'], 0, 'joining is Collector<CharSequence, ?, String>; map(String::valueOf) first.'],
  ['m', 'What type does `Collectors.counting()` produce?', ['int', 'Integer', 'Long', 'long[]'], 2, 'counting() is Collector<T, ?, Long>.'],
  ['m', 'What does `Stream.of("a", null).toList()` do (Java 16)?', ['Returns [a, null]', 'Throws NullPointerException', 'Drops the null', 'Does not compile'], 0, 'Stream.toList allows null elements; toUnmodifiableList does not.'],
  ['m', 'Which call guarantees a mutable list?', ['toList()', 'collect(Collectors.toList())', 'collect(Collectors.toUnmodifiableList())', 'collect(Collectors.toCollection(ArrayList::new))'], 3, 'Collectors.toList makes no mutability promise; toCollection does.'],
  ['m', 'What does `(String[]) Stream.of("a").toArray()` do?', ['Works', 'ClassCastException: the array is really an Object[]', 'Compile error', 'Returns null'], 1, 'Use toArray(String[]::new).'],
  ['m', 'Why is `reduce("", String::concat)` a poor way to join many strings?', ['It is not associative', 'Each step copies the whole string so far: O(n²) characters', 'It loses order', 'It returns Optional'], 1, 'joining uses one StringBuilder: O(n).'],
  ['m', 'How do you convert a `List<Integer>` to an `int[]`?', ['list.toArray(new int[0])', 'list.stream().mapToInt(Integer::intValue).toArray()', '(int[]) list.toArray()', 'Arrays.asList(list)'], 1, 'toArray cannot produce primitive arrays; go through IntStream.'],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4, 5).reduce(0, (a, b) -> a + b) + " " + Stream.of(1, 2, 3, 4, 5).reduce(1, (a, b) -> a * b));`, ['15 120', '15 0', '120 15', '14 120'], 0, 'Sum from 0 is 15; product from 1 is 120.'],
  ['o', `System.out.println(Stream.of(4, 8, 2).reduce(Integer::min) + " " + Stream.<Integer>empty().reduce(Integer::min));`, ['2 null', 'Optional[2] Optional.empty', '2 0', 'Optional[2] null'], 1, 'The no-identity form returns Optional; Optional.toString prints Optional[2] and Optional.empty.'],
  ['o', `System.out.println(Stream.of(1, 2, 3).reduce(10, Integer::sum));`, ['6', '36', '10', '16'], 3, 'Sequentially the identity is used once: 10 + 1 + 2 + 3.'],
  ['o', `System.out.println(Stream.of("aa", "b", "cccc").reduce(0, (n, s) -> n + s.length(), Integer::sum));`, ['3', '0', '7', 'aabcccc'], 2, 'The three-argument form sums the lengths: 2 + 1 + 4.'],
  ['o', `System.out.println(Stream.<Integer>empty().reduce(100, Integer::sum) + " " + Stream.of(5).reduce(Integer::sum).get());`, ['0 5', '100 5', '100 0', 'Optional.empty 5'], 1, 'Empty → identity 100; a single element reduces to itself.'],
  ['o', `String s = Stream.of("x", "y", "z").collect(StringBuilder::new, StringBuilder::append, StringBuilder::append).reverse().toString();
System.out.println(s);`, ['xyz', '[x, y, z]', 'x,y,z', 'zyx'], 3, 'collect builds "xyz" in a StringBuilder, then reverse() is called on it.'],
  ['o', `System.out.println(Stream.of(3, 1, 2).map(String::valueOf).collect(Collectors.joining("-", "<", ">")));`, ['<3-1-2>', '<1-2-3>', '3-1-2', '<3, 1, 2>'], 0, 'joining keeps encounter order and adds prefix and suffix once.'],
  ['o', `System.out.println(Stream.of("a", "bb", "ccc").collect(Collectors.averagingInt(String::length)) + " "
    + Stream.<String>empty().collect(Collectors.averagingInt(String::length)));`, ['2 0', '2.0 NaN', '2.0 0.0', '2.0 null'], 2, 'averagingInt returns a Double, and 0.0 for an empty stream.'],
  ['o', `List<String> l = Stream.of("b", "a").collect(Collectors.toCollection(ArrayList::new));
l.add("c");
Collections.sort(l);
System.out.println(l);`, ['[a, b, c]', '[b, a, c]', 'UnsupportedOperationException', '[c, b, a]'], 0, 'toCollection(ArrayList::new) is guaranteed mutable.'],
  ['o', `try {
    List<String> l = Stream.of("b", "a").toList();
    l.add("c");
    System.out.println(l);
} catch (UnsupportedOperationException e) {
    System.out.println("UOE");
}`, ['[b, a, c]', '[a, b, c]', 'UOE', '[b, a]'], 2, 'Stream.toList() is unmodifiable.'],
  ['o', `String[] a = Stream.of("kiwi", "fig", "plum").filter(s -> s.length() == 4).toArray(String[]::new);
System.out.println(a.length + " " + Arrays.toString(a));`, ['2 [kiwi, plum]', '3 [kiwi, fig, plum]', '2 [kiwi, fig]', '1 [kiwi]'], 0, 'Two four-letter words, collected into a correctly typed String[].'],
  ['o', `IntSummaryStatistics st = Stream.of("aa", "b", "cccc").collect(Collectors.summarizingInt(String::length));
System.out.println(st.getMin() + " " + st.getMax() + " " + st.getSum() + " " + st.getCount());`, ['1 4 7 3', '2 4 7 3', '1 4 3 7', '1 2 7 3'], 0, 'One pass computes min 1, max 4, sum 7, count 3.'],
  ['t', 'Explain the three forms of Stream.reduce and when each is appropriate.', 'reduce(T identity, BinaryOperator<T> op) folds elements starting from the identity and returns the identity for an empty stream: sums, products, BigDecimal totals. reduce(BinaryOperator<T> op) starts from the first element and returns Optional<T>, empty when there are no elements: useful when no natural identity exists, like “longest string” or a union of ranges.\nreduce(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner) folds elements of type T into a result of another type U; the combiner merges partial results and is only called for parallel streams. It is mostly of theoretical interest: mapping to a primitive stream and calling sum(), or using a collector, is usually clearer.'],
  ['t', 'What rules must the identity and the operator satisfy in reduce, and what happens if they do not?', 'The identity must be neutral for the operator, op(identity, x) == x for every x (0 for +, 1 for ×, "" for concatenation, MIN_VALUE for max), and the operator must be associative, (a op b) op c == a op (b op c), and stateless. For the three-argument form, the combiner must be compatible with the accumulator.\nParallel streams rely on these properties: each chunk starts from the identity and partial results are combined in some tree shape. With a non-neutral identity, reduce(10, Integer::sum) over 1..4 gives 20 sequentially and 50 with four chunks; with subtraction the result depends on the split. The API cannot check this, so the bug appears only when someone adds .parallel().'],
  ['t', 'Why is accumulating into an ArrayList with reduce wrong, and what should you use instead?', 'reduce’s identity is a single object used by every chunk. If it is an ArrayList that the accumulator mutates, parallel chunks call add on the same non-thread-safe list concurrently (lost elements, ArrayIndexOutOfBoundsException), and the combiner may add a list to itself, duplicating elements. Even sequentially the code violates reduce’s contract that the identity is an unchanging value.\nUse collect: collect(ArrayList::new, ArrayList::add, ArrayList::addAll) or simply toList() / collect(Collectors.toList()). collect’s supplier creates a fresh container for each chunk, each thread fills only its own container, and the combiner merges them afterwards, so no synchronisation is needed.'],
  ['t', 'Describe the Collector interface and its characteristics.', 'Collector<T, A, R> packages a mutable reduction: supplier() creates a container of type A, accumulator() adds an element T to it, combiner() merges two containers (used by parallel streams), and finisher() converts A into the final result R. For joining, A is StringBuilder and the finisher is toString; for toList, A is the list itself.\ncharacteristics() returns hints: IDENTITY_FINISH (A is already R, skip the finisher), UNORDERED (the result does not depend on encounter order, so parallel streams can skip ordering work), and CONCURRENT (a single container can be updated from several threads, as with groupingByConcurrent and a ConcurrentHashMap). Collectors are objects, so they compose: groupingBy(key, counting()).'],
  ['t', 'Compare Stream.toList(), Collectors.toList() and Collectors.toUnmodifiableList().', 'collect(Collectors.toList()) (Java 8) returns a List with no guarantees about type, mutability, serializability or thread safety; in practice an ArrayList, so code often mutates it. It accepts nulls. collect(Collectors.toUnmodifiableList()) (Java 10) returns an unmodifiable list and throws NullPointerException if any element is null.\nStream.toList() (Java 16) is shorter, returns an unmodifiable list (an UnsupportedOperationException on add/set/sort) and, unlike toUnmodifiableList, allows null elements. Migrating from collect(toList()) to toList() breaks code that modifies the result; when mutability is required, use collect(Collectors.toCollection(ArrayList::new)) to make it explicit.'],
  ['t', 'How would you write a custom collector, for example one that keeps the top N elements?', 'Use Collector.of(supplier, accumulator, combiner, finisher, characteristics...). For top N: supplier creates a min-PriorityQueue; accumulator adds the element and polls (removes the smallest) when the size exceeds N; combiner moves all elements of one queue into the other with the same rule and returns it; finisher copies the queue into a list sorted descending.\nThis is O(n log N) time and O(N) memory, better than sorted().limit(N) which buffers and sorts everything. Because it is a Collector it can be used directly, stream.collect(topN(3)), or as a downstream collector, groupingBy(Order::customer, mapping(Order::total, topN(3))). The combiner makes it parallel-safe without locks.'],
  ['t', 'When should you prefer a specialised terminal operation over reduce or collect?', 'Specialised operations state intent and are often faster: count(), sum()/average() on primitive streams (no boxing), min/max(comparator), anyMatch/allMatch, findFirst, toList(). A reviewer understands mapToInt(Order::qty).sum() instantly; reduce(0, (a, o) -> a + o.qty(), Integer::sum) needs decoding and boxes every partial sum.\nReach for reduce when you have a genuine fold of immutable values with no dedicated method: BigDecimal::add, function composition, merging immutable value objects. Reach for collect for containers, maps, strings and statistics. Never use forEach with an outer collection as a replacement for collect.'],
  ['t', 'Why does `reduce` with String concatenation perform badly, and what does joining do differently?', 'Strings are immutable, so each step of reduce("", String::concat) or (a, b) -> a + b allocates a new String and copies all characters accumulated so far. For n strings of average length k that is about k·n²/2 characters copied: quadratic time and lots of garbage.\nCollectors.joining uses a single StringBuilder (via StringJoiner) as the mutable container: each element is appended once, amortised O(total length), and the finisher calls toString once. In parallel, each chunk has its own builder and the combiner merges them. The same reasoning applies to building lists or maps: mutable reduction through collect is linear, immutable reduction that copies containers is quadratic.'],
  ['t', 'What is the role of the combiner in collect and reduce, and how can a broken one go unnoticed?', 'A parallel stream splits its source into chunks processed by different ForkJoin threads; each produces a partial result (a value for reduce, a container for collect). The combiner merges two partial results, and the framework applies it in a tree until one result remains.\nSequential streams never split, so the combiner is never called. A combiner that returns the wrong side, forgets elements or is not consistent with the accumulator passes every sequential test and fails only in parallel, possibly intermittently depending on the number of cores. Test custom collectors and three-argument reduces with .parallel() over enough elements, or use built-in collectors whose combiners are known to be correct.'],
  ['t', 'How do you get typed arrays and primitive arrays from streams?', 'Stream.toArray() returns Object[], and casting it to String[] fails at run time with ClassCastException because the array object really is an Object[]. Pass an array generator instead: toArray(String[]::new), an IntFunction<String[]> that receives the size and creates an array of the right component type.\nPrimitive streams return primitive arrays: IntStream.toArray() is int[]. So a List<Integer> becomes an int[] with list.stream().mapToInt(Integer::intValue).toArray(), and an int[] becomes a List<Integer> with Arrays.stream(arr).boxed().toList(). Generic code cannot write T[]::new because of erasure; it must take an IntFunction<T[]> parameter from the caller.'],
  ['c', 'Fold helpers', 'Write `class Folds` with `static int product(java.util.List<Integer> xs)` (1 for an empty list), `static java.util.Optional<String> longest(java.util.List<String> xs)` (first longest on ties, empty for an empty list) and `static java.math.BigDecimal total(java.util.List<String> amounts)` summing decimal strings exactly. Use reduce.', `class Folds {
    static int product(java.util.List<Integer> xs) { return xs.stream().reduce(0, (a, b) -> a * b); }
    static java.util.Optional<String> longest(java.util.List<String> xs) { return java.util.Optional.empty(); }
    static java.math.BigDecimal total(java.util.List<String> amounts) { return java.math.BigDecimal.ZERO; }
}`, `checkEq(24, Folds.product(List.of(2, 3, 4)), "2*3*4");
checkEq(1, Folds.product(List.of()), "empty product is 1");
checkEq(Optional.of("ccc"), Folds.longest(List.of("a", "ccc", "bb", "ddd")), "first longest wins");
checkEq(Optional.empty(), Folds.longest(List.of()), "empty");
checkEq(new java.math.BigDecimal("0.60"), Folds.total(List.of("0.10", "0.20", "0.30")), "exact decimal sum");`, `class Folds {
    static int product(java.util.List<Integer> xs) { return xs.stream().reduce(1, (a, b) -> a * b); }
    static java.util.Optional<String> longest(java.util.List<String> xs) {
        return xs.stream().reduce((a, b) -> a.length() >= b.length() ? a : b);
    }
    static java.math.BigDecimal total(java.util.List<String> amounts) {
        return amounts.stream().map(java.math.BigDecimal::new).reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
    }
}`],
  ['c', 'Top-N collector', 'Write `class Top` with `static java.util.stream.Collector<Integer, ?, java.util.List<Integer>> top(int n)` returning a collector that yields the n largest elements, largest first (fewer if the stream is shorter). It must also work on parallel streams.', `class Top {
    static java.util.stream.Collector<Integer, ?, java.util.List<Integer>> top(int n) {
        return java.util.stream.Collectors.toList();
    }
}`, `checkEq(List.of(9, 7), Stream.of(5, 9, 1, 7, 3).collect(Top.top(2)), "two largest");
checkEq(List.of(3, 1), Stream.of(1, 3).collect(Top.top(5)), "fewer than n");
checkEq(List.of(), Stream.<Integer>empty().collect(Top.top(3)), "empty");
checkEq(List.of(1000, 999, 998), IntStream.rangeClosed(1, 1000).boxed().parallel().collect(Top.top(3)), "parallel");`, `class Top {
    static java.util.stream.Collector<Integer, ?, java.util.List<Integer>> top(int n) {
        return java.util.stream.Collector.of(
            java.util.PriorityQueue<Integer>::new,
            (q, x) -> { q.add(x); if (q.size() > n) q.poll(); },
            (a, b) -> { for (int x : b) { a.add(x); if (a.size() > n) a.poll(); } return a; },
            q -> { java.util.List<Integer> l = new java.util.ArrayList<>(q); l.sort(java.util.Comparator.reverseOrder()); return l; });
    }
}`],
  ['c', 'Join and convert', 'Write `class Conv` with `static String csv(java.util.List<Integer> xs)` returning e.g. `"(1;2;3)"` (semicolons, wrapped in parentheses; `"()"` when empty), and `static int[] toInts(java.util.List<Integer> xs)` returning a primitive array.', `class Conv {
    static String csv(java.util.List<Integer> xs) { return xs.toString(); }
    static int[] toInts(java.util.List<Integer> xs) { return new int[0]; }
}`, `checkEq("(1;2;3)", Conv.csv(List.of(1, 2, 3)), "joined");
checkEq("()", Conv.csv(List.of()), "empty");
checkEq("[4, 5]", Arrays.toString(Conv.toInts(List.of(4, 5))), "int array");
checkEq(0, Conv.toInts(List.of()).length, "empty array");`, `class Conv {
    static String csv(java.util.List<Integer> xs) {
        return xs.stream().map(String::valueOf).collect(java.util.stream.Collectors.joining(";", "(", ")"));
    }
    static int[] toInts(java.util.List<Integer> xs) { return xs.stream().mapToInt(Integer::intValue).toArray(); }
}`],
],
'collectors-deep': [
  ['m', 'What does `stream.collect(groupingBy(Person::city))` return?', ['Map<String, List<Person>>', 'Map<String, Person>', 'List<Map<String, Person>>', 'Map<String, Long>'], 0, 'The default downstream is toList().'],
  ['m', 'What happens if the classifier of `groupingBy` returns null for some element?', ['The element goes under a null key', 'The element is skipped', 'NullPointerException', 'IllegalStateException'], 2, '“element cannot be mapped to a null key”; map nulls to a sentinel.'],
  ['m', 'Which map type does `groupingBy(f)` produce in practice?', ['TreeMap', 'LinkedHashMap', 'HashMap (no order guarantee)', 'EnumMap'], 2, 'Pass a map factory such as TreeMap::new to control order.'],
  ['m', 'How do you get group keys in sorted order?', ['groupingBy(f).sorted()', 'sorted().collect(groupingBy(f))', 'groupingBy(f, sorted())', 'groupingBy(f, TreeMap::new, toList())'], 3, 'The three-argument overload takes a map factory.'],
  ['m', 'What is the value type of `groupingBy(f, summingInt(g))`?', ['int', 'Long', 'Integer', 'Double'], 2, 'summingInt produces an Integer; counting a Long; averagingX a Double.'],
  ['m', 'What is the value type of `groupingBy(f, maxBy(cmp))`?', ['Optional<T>', 'T', 'List<T>', 'Long'], 0, 'maxBy returns Optional, even though groups are never empty.'],
  ['m', 'How do you get the set of product names per region?', ['groupingBy(Sale::region, toSet())', 'groupingBy(Sale::product, toSet())', 'toMap(Sale::region, Sale::product)', 'groupingBy(Sale::region, mapping(Sale::product, toSet()))'], 3, 'mapping transforms elements before the downstream collects them.'],
  ['m', 'Which Java version added `Collectors.filtering` and `flatMapping`?', ['9', '8', '11', '12'], 0, 'Both arrived in Java 9.'],
  ['m', 'Why use `groupingBy(k, filtering(p, counting()))` instead of `filter(p)` before grouping?', ['It is faster', 'It sorts the groups', 'It avoids boxing', 'It keeps groups with no matching elements (count 0)'], 3, 'Filtering first removes empty groups entirely.'],
  ['m', 'What does `partitioningBy(p)` return?', ['Map<Boolean, List<T>> with both keys always present', 'Two lists', 'Map<Boolean, List<T>> with only non-empty keys', 'A Pair'], 0, 'partitioningBy always has true and false.'],
  ['m', 'What does `toMap(k, v)` do on a duplicate key?', ['Keeps the first value', 'Keeps the last value', 'Throws IllegalStateException', 'Creates a list'], 2, 'Since Java 9 the message names the key and both values.'],
  ['m', 'Why does `toMap(k, v)` throw on a null value although HashMap allows nulls?', ['It uses HashMap.merge, which rejects null values', 'It uses TreeMap', 'Collectors forbid all nulls', 'It does not throw'], 0, 'merge() treats null as “remove” and throws NullPointerException for a null value.'],
  ['m', 'Which collector sums quantities per region without groupingBy?', ['toMap(Sale::region, Sale::qty, Integer::sum)', 'toMap(Sale::region, Sale::qty)', 'toMap(Sale::qty, Sale::region)', 'toMap(Sale::region, Integer::sum)'], 0, 'The merge function combines values of duplicate keys.'],
  ['m', 'How do you keep the FIRST element per key in input order?', ['groupingBy(k)', 'toMap(k, x -> x)', 'toMap(k, x -> x, (a, b) -> a, LinkedHashMap::new)', 'toMap(k, x -> x, (a, b) -> b)'], 2, 'Keep-first merge plus an insertion-ordered map.'],
  ['m', 'What does `collectingAndThen(toList(), Collections::unmodifiableList)` do?', ['Sorts the list', 'Collects twice', 'Removes nulls', 'Collects to a list and wraps it unmodifiable'], 3, 'The finisher is applied to the collected result.'],
  ['m', 'Why is `collectingAndThen(maxBy(cmp), Optional::get)` safe inside groupingBy?', ['Groups exist only when they have at least one element', 'maxBy never returns Optional', 'get() never throws', 'groupingBy catches exceptions'], 0, 'Outside groupingBy an empty stream would make get() throw.'],
  ['m', 'What does `Collectors.teeing` (Java 12) do?', ['Splits a stream into two streams', 'Collects in parallel', 'Duplicates every element', 'Sends each element to two collectors and merges their results'], 3, 'teeing(c1, c2, merger) computes two results in one pass.'],
  ['m', 'What does `groupingByConcurrent` collect into?', ['A TreeMap', 'A ConcurrentMap updated directly by parallel threads', 'A synchronized list', 'An EnumMap'], 1, 'It is CONCURRENT and UNORDERED, avoiding per-thread map merges.'],
  ['m', 'How do you express SQL `HAVING COUNT(*) > 2` with streams?', ['groupingBy(f, having(...))', 'Collect the counts map, then stream its entrySet() and filter', 'filter before groupingBy', 'partitioningBy(count > 2)'], 1, 'Aggregate first, then filter the entries.'],
  ['m', 'What does `toUnmodifiableMap` (Java 10) do with a null key or value?', ['Allows it', 'Skips it', 'Throws NullPointerException', 'Replaces it with ""'], 2, 'Unmodifiable collections reject nulls.'],
  ['o', `var m = Stream.of("ant", "bee", "cat", "bat", "ape")
    .collect(Collectors.groupingBy(s -> s.charAt(0), TreeMap::new, Collectors.counting()));
System.out.println(m);`, ['{a=[ant, ape], b=[bee, bat], c=[cat]}', '{2=a, 2=b, 1=c}', '{a=2, b=1, c=1}', '{a=2, b=2, c=1}'], 3, 'Grouped by first letter, counted, keys sorted by TreeMap.'],
  ['o', `System.out.println(Stream.of("ant", "bee", "cat", "bat", "ape")
    .collect(Collectors.groupingBy(String::length, Collectors.joining("+"))));`, ['{3=ant}', '{3=[ant, bee, cat, bat, ape]}', '{3=ant+bee+cat+bat+ape}', '{1=ant+bee+cat+bat+ape}'], 2, 'All words have length 3; joining concatenates them in encounter order.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 7).boxed()
    .collect(Collectors.partitioningBy(x -> x % 2 == 0, Collectors.summingInt(x -> x))));`, ['{true=12, false=16}', '{false=[1, 3, 5, 7], true=[2, 4, 6]}', '{true=16, false=12}', '{false=16, true=12}'], 3, 'Odd sum 16, even sum 12; the partition map prints false first.'],
  ['o', `System.out.println(Stream.of(1, 3, 5).collect(Collectors.partitioningBy(x -> x > 10)));`, ['{false=[1, 3, 5]}', '{false=[1, 3, 5], true=[]}', '{true=[], false=[1, 3, 5]}', '{}'], 1, 'Both keys are always present, even when one side is empty.'],
  ['o', `try {
    Stream.of("a", "bb", "cc").collect(Collectors.toMap(String::length, s -> s));
    System.out.println("ok");
} catch (IllegalStateException e) {
    System.out.println("duplicate");
}`, ['ok', 'duplicate', '{1=a, 2=cc}', '{1=a, 2=bb}'], 1, 'Two strings of length 2 collide and toMap has no merge function.'],
  ['o', `var m = Stream.of("a", "bb", "cc", "d")
    .collect(Collectors.toMap(String::length, s -> s, (x, y) -> x + y, TreeMap::new));
System.out.println(m);`, ['{1=a, 2=bb}', '{1=d, 2=cc}', '{1=ad, 2=bbcc}', 'IllegalStateException'], 2, 'The merge function concatenates values of the same key, in encounter order.'],
  ['o', `Map<Integer, String> m = Stream.of("kiwi", "fig", "plum", "pear")
    .collect(Collectors.toMap(String::length, s -> s, (a, b) -> a, LinkedHashMap::new));
System.out.println(m);`, ['{3=fig, 4=kiwi}', '{4=kiwi, 3=fig}', '{4=pear, 3=fig}', '{4=plum, 3=fig}'], 1, 'Keep-first merge and LinkedHashMap preserve the first-seen order: 4 then 3.'],
  ['o', `int r = Stream.of(4, 1, 9, 2).collect(Collectors.teeing(
    Collectors.minBy(Comparator.<Integer>naturalOrder()),
    Collectors.maxBy(Comparator.<Integer>naturalOrder()),
    (lo, hi) -> hi.get() - lo.get()));
System.out.println(r);`, ['8', '9', '7', 'Optional[8]'], 0, 'One pass computes min 1 and max 9; the merger returns 9 − 1.'],
  ['o', `var m = Stream.of("x", "yy", "zz", "w")
    .collect(Collectors.groupingBy(String::length, TreeMap::new,
        Collectors.filtering(s -> s.startsWith("z"), Collectors.toList())));
System.out.println(m);`, ['{2=[zz]}', '{1=[], 2=[zz]}', '{1=[x, w], 2=[zz]}', '{2=[yy, zz]}'], 1, 'filtering keeps the length-1 group even though it ends up empty.'],
  ['o', `System.out.println(Stream.of("x", "yy", "zz", "w")
    .filter(s -> s.startsWith("z"))
    .collect(Collectors.groupingBy(String::length)));`, ['{1=[], 2=[zz]}', '{2=[zz]}', '{2=[yy, zz]}', '{}'], 1, 'Filtering before grouping removes the length-1 group entirely.'],
  ['o', `Map<String, List<Integer>> m = Stream.of("a1", "b2", "a3")
    .collect(Collectors.groupingBy(s -> s.substring(0, 1), TreeMap::new,
        Collectors.mapping(s -> Integer.parseInt(s.substring(1)), Collectors.toList())));
System.out.println(m);`, ['{a=[a1, a3], b=[b2]}', '{a=[1, 3], b=[2]}', '{a=4, b=2}', '{1=a, 2=b, 3=a}'], 1, 'mapping turns each element into its number before toList collects it.'],
  ['o', `Map<Boolean, Long> m = Stream.of("aa", "b", "cc", "ddd")
    .collect(Collectors.partitioningBy(s -> s.length() == 2, Collectors.counting()));
System.out.println(m.get(true) + " " + m.get(false));`, ['1 3', '2 1', '3 1', '2 2'], 3, 'aa and cc have length 2; b and ddd do not.'],
  ['t', 'Explain the three groupingBy overloads and when you need each.', 'groupingBy(classifier) returns Map<K, List<T>>, using a HashMap and toList() per group. groupingBy(classifier, downstream) keeps the HashMap but aggregates each group with any collector: counting(), summingInt, mapping(…, toSet()), maxBy, another groupingBy. groupingBy(classifier, mapFactory, downstream) also lets you choose the map implementation.\nUse the first for simple bucketing, the second for aggregation (the usual case), and the third when order or type matters: TreeMap::new for sorted keys, LinkedHashMap::new for first-seen order, an EnumMap for enum keys. The classifier must not return null (NullPointerException), and groups exist only for keys that have at least one element.'],
  ['t', 'What is a downstream collector? Give five examples with their result types.', 'A downstream collector is the collector groupingBy or partitioningBy applies to the elements of each group, independently per group, with its own container. It is what turns “bucket the elements” into a report.\nExamples: counting() → Long; summingInt(Sale::qty) → Integer; averagingDouble(Sale::price) → Double (0.0 never occurs since groups are non-empty); mapping(Sale::product, toSet()) → Set<String>; maxBy(comparing(Sale::qty)) → Optional<Sale>; joining(", ") after mapping → String; summarizingInt → IntSummaryStatistics; and groupingBy itself for multi-level maps. Adapters filtering and flatMapping (Java 9) and collectingAndThen wrap other downstreams.'],
  ['t', 'Compare partitioningBy with groupingBy on a boolean classifier.', 'partitioningBy(predicate) returns Map<Boolean, List<T>> (or with a downstream, Map<Boolean, D>) whose two keys, true and false, are always present: an empty side maps to an empty list or the downstream’s empty result (0 for counting). The map is a compact special implementation.\ngroupingBy(x -> predicate.test(x)) creates only the keys that occur, so map.get(true) can return null when nothing matched, and it uses a HashMap. partitioningBy communicates intent (a two-way split) and avoids the null check. For three or more categories, group by an enum or a sealed type instead of nesting partitions.'],
  ['t', 'What can go wrong with Collectors.toMap, and how do you guard against it?', 'Duplicate keys: the two-argument toMap throws IllegalStateException (“Duplicate key k (attempted merging values a and b)” since Java 9) as soon as two elements map to the same key, typically in production on data that tests never had. Null values: toMap accumulates with HashMap.merge, which throws NullPointerException for a null value even though HashMap allows nulls.\nGuards: pass a merge function that states the policy ((a, b) -> a keep first, (a, b) -> b keep last, Integer::sum, BinaryOperator.maxBy(cmp)); use groupingBy when several values per key are expected; map null values to a placeholder or Optional; and pass a map factory (TreeMap::new, LinkedHashMap::new) when order matters.'],
  ['t', 'How do filtering() and filter() differ when combined with groupingBy?', 'filter(p) runs before grouping, so elements that fail never reach groupingBy; if all elements of some key fail, that key disappears from the result. Collectors.filtering(p, downstream) (Java 9) runs inside each group, after the element has been assigned to its key, so every key that has any element exists, and its downstream sees only the elements that pass.\nExample: counting big sales per region. filter(s -> s.qty() > 4) then groupingBy(region, counting()) omits regions with no big sale; groupingBy(region, filtering(s -> s.qty() > 4, counting())) reports them with 0. Reports and dashboards that must list every category usually want filtering.'],
  ['t', 'What is Collectors.teeing and what problem does it solve?', 'teeing(downstream1, downstream2, merger), added in Java 12, passes every element to two collectors and, at the end, calls merger(result1, result2) to produce the final value. It is a composite collector: parallel-safe as long as both downstreams are.\nIt solves “I need two aggregates but a stream can be consumed only once”: average as sum/count, min and max together, the list plus its total, the count of valid items and the count of all items. The merger is often a record constructor, keeping the result typed: teeing(counting(), summingInt(Sale::qty), Summary::new). Before Java 12 you needed two passes over the source or a custom collector.'],
  ['t', 'How do you get, for each key, the element with the maximum value, without Optional in the result?', 'Option 1: groupingBy(Sale::region, collectingAndThen(maxBy(comparingInt(Sale::qty)), Optional::get)). maxBy returns Optional because in general a stream can be empty, but inside groupingBy a group always has at least one element, so get() is safe there.\nOption 2: toMap(Sale::region, Function.identity(), BinaryOperator.maxBy(comparingInt(Sale::qty))), optionally with TreeMap::new. The merge function keeps the larger of two sales with the same key, and the result is directly Map<String, Sale>. Option 2 is shorter and avoids the Optional round trip; option 1 composes better when the downstream is more complex.'],
  ['t', 'How do you choose the map implementation and mutability of collector results?', 'groupingBy and toMap make no promise about the returned map type or mutability (a HashMap today). For deterministic order use a map factory: TreeMap::new (sorted keys), LinkedHashMap::new (first-seen order), EnumMap for enum keys. For immutability use toUnmodifiableMap (Java 10, rejects nulls) or collectingAndThen(…, Collections::unmodifiableMap).\nFor parallel streams, groupingByConcurrent and toConcurrentMap collect straight into a ConcurrentHashMap shared by all threads (CONCURRENT, UNORDERED), which avoids merging per-thread maps but loses encounter order within groups. Tests should never assert on a HashMap’s toString: collect to a TreeMap or compare maps with equals.'],
  ['t', 'Translate “top 3 regions by revenue, only regions with more than 10 sales” into streams.', 'Two phases, like SQL GROUP BY then HAVING/ORDER BY/LIMIT. First aggregate with one collector that gives both numbers, e.g. groupingBy(Sale::region, teeing(counting(), summingDouble(s -> s.qty() * s.price()), Stat::new)) where record Stat(long count, double revenue).\nThen stream the map’s entries: entrySet().stream().filter(e -> e.getValue().count() > 10).sorted(Comparator.comparingDouble((Map.Entry<String, Stat> e) -> e.getValue().revenue()).reversed()).limit(3).map(Map.Entry::getKey).toList(). The aggregation runs once in O(n); the second phase works on the much smaller set of groups.'],
  ['t', 'When would you use a composite record key instead of nested groupingBy?', 'Nested groupingBy(a, groupingBy(b, d)) yields Map<A, Map<B, D>>: natural when you will navigate by the first key (show regions, then products within each) and when each level needs its own map type. Accessing a cell needs two lookups and null checks, and the types grow quickly with more levels.\nA record key, groupingBy(s -> new RegionProduct(s.region(), s.product()), d), yields a flat Map<RegionProduct, D>. Records provide equals, hashCode and toString, so the key is correct by construction; lookups are one get(new RegionProduct(r, p)); and adding a third dimension is one more record component. Prefer it for lookup tables and joins; prefer nesting for hierarchical display.'],
  ['c', 'Word statistics', 'Write `class Stats` with `static java.util.Map<Character, Long> byFirstLetter(java.util.List<String> words)` returning counts per first letter as a TreeMap, and `static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words)` returning words grouped by length (TreeMap keys, words in encounter order).', `class Stats {
    static java.util.Map<Character, Long> byFirstLetter(java.util.List<String> words) { return new java.util.HashMap<>(); }
    static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words) { return new java.util.HashMap<>(); }
}`, `List<String> w = List.of("ant", "bee", "apple", "bat", "ox");
checkEq("{a=2, b=2, o=1}", Stats.byFirstLetter(w).toString(), "counts per letter, sorted");
checkEq("{2=[ox], 3=[ant, bee, bat], 5=[apple]}", Stats.byLength(w).toString(), "grouped by length, sorted keys");
checkEq("{}", Stats.byLength(List.of()).toString(), "empty");`, `class Stats {
    static java.util.Map<Character, Long> byFirstLetter(java.util.List<String> words) {
        return words.stream().collect(java.util.stream.Collectors.groupingBy(w -> w.charAt(0), java.util.TreeMap::new, java.util.stream.Collectors.counting()));
    }
    static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words) {
        return words.stream().collect(java.util.stream.Collectors.groupingBy(String::length, java.util.TreeMap::new, java.util.stream.Collectors.toList()));
    }
}`],
  ['c', 'Best employee per department', 'Write `record Emp(String name, String dept, int salary) {}` and `class Hr` with `static java.util.Map<String, String> topEarner(java.util.List<Emp> emps)` returning, per department (sorted keys), the name of the highest-paid employee (first one on ties), and `static java.util.Map<Boolean, Long> above(java.util.List<Emp> emps, int limit)` counting employees with salary > limit (true) and the rest (false).', `record Emp(String name, String dept, int salary) {}
class Hr {
    static java.util.Map<String, String> topEarner(java.util.List<Emp> emps) {
        return emps.stream().collect(java.util.stream.Collectors.toMap(Emp::dept, Emp::name, (a, b) -> b, java.util.TreeMap::new));
    }
    static java.util.Map<Boolean, Long> above(java.util.List<Emp> emps, int limit) { return new java.util.HashMap<>(); }
}`, `List<Emp> e = List.of(new Emp("ann", "eng", 120), new Emp("bob", "eng", 150), new Emp("cid", "ops", 90),
    new Emp("dee", "eng", 150), new Emp("eve", "ops", 80));
checkEq("{eng=bob, ops=cid}", Hr.topEarner(e).toString(), "top per dept, first on ties");
checkEq(3L, Hr.above(e, 100).get(true), "three above 100");
checkEq(2L, Hr.above(e, 100).get(false), "two not above");
checkEq(0L, Hr.above(e, 1000).get(true), "true key present even when empty");`, `record Emp(String name, String dept, int salary) {}
class Hr {
    static java.util.Map<String, String> topEarner(java.util.List<Emp> emps) {
        return emps.stream().collect(java.util.stream.Collectors.groupingBy(Emp::dept, java.util.TreeMap::new,
            java.util.stream.Collectors.collectingAndThen(
                java.util.stream.Collectors.reducing((a, b) -> b.salary() > a.salary() ? b : a),
                o -> o.get().name())));
    }
    static java.util.Map<Boolean, Long> above(java.util.List<Emp> emps, int limit) {
        return emps.stream().collect(java.util.stream.Collectors.partitioningBy(x -> x.salary() > limit, java.util.stream.Collectors.counting()));
    }
}`],
  ['c', 'Index and summarise', 'Write `class Idx` with `static java.util.Map<String, Integer> totals(java.util.List<String> entries)` where each entry is `"key:amount"`, returning the summed amount per key in first-seen key order, and `static String minMax(java.util.List<Integer> xs)` returning `"min..max"` computed in ONE pass with `Collectors.teeing` (`"empty"` for an empty list).', `class Idx {
    static java.util.Map<String, Integer> totals(java.util.List<String> entries) {
        return entries.stream().collect(java.util.stream.Collectors.toMap(e -> e.split(":")[0], e -> Integer.parseInt(e.split(":")[1])));
    }
    static String minMax(java.util.List<Integer> xs) { return "empty"; }
}`, `checkEq("{b=5, a=4}", Idx.totals(List.of("b:2", "a:1", "b:3", "a:3")).toString(), "summed, first-seen order");
checkEq("{}", Idx.totals(List.of()).toString(), "empty map");
checkEq("1..9", Idx.minMax(List.of(4, 1, 9, 2)), "min and max");
checkEq("5..5", Idx.minMax(List.of(5)), "single");
checkEq("empty", Idx.minMax(List.of()), "empty list");`, `class Idx {
    static java.util.Map<String, Integer> totals(java.util.List<String> entries) {
        return entries.stream().collect(java.util.stream.Collectors.toMap(
            e -> e.split(":")[0], e -> Integer.parseInt(e.split(":")[1]), Integer::sum, java.util.LinkedHashMap::new));
    }
    static String minMax(java.util.List<Integer> xs) {
        return xs.stream().collect(java.util.stream.Collectors.teeing(
            java.util.stream.Collectors.minBy(java.util.Comparator.<Integer>naturalOrder()),
            java.util.stream.Collectors.maxBy(java.util.Comparator.<Integer>naturalOrder()),
            (lo, hi) -> lo.isEmpty() ? "empty" : lo.get() + ".." + hi.get()));
    }
}`],
],
'primitive-streams': [
  ['m', 'Which primitive stream types exist in java.util.stream?', ['IntStream, LongStream, DoubleStream', 'IntStream, CharStream, FloatStream', 'All eight primitive types', 'Only IntStream'], 0, 'char/short/byte widen to int and float to double, so three cover arithmetic.'],
  ['m', 'What type does `"abc".chars()` return?', ['Stream<Character>', 'CharStream', 'char[]', 'IntStream'], 3, 'There is no CharStream; chars are widened to int.'],
  ['m', 'What does `IntStream.range(2, 5)` produce?', ['2 3 4', '2 3 4 5', '3 4 5', '2 5'], 0, 'range is half-open: the end is excluded.'],
  ['m', 'Main reason to prefer `mapToInt(...).sum()` over `reduce(0, Integer::sum)` on Stream<Integer>?', ['It sorts first', 'It is parallel by default', 'It handles nulls', 'It avoids boxing and unboxing at every step'], 3, 'Primitive streams carry raw ints.'],
  ['m', 'How many bytes does an `Integer` object typically take on 64-bit HotSpot with compressed pointers?', ['4', '8', '16', '32'], 2, 'A 12-byte header plus the 4-byte value, padded to 16.'],
  ['m', 'Which range of values does `Integer.valueOf` cache?', ['−128 to 127', '0 to 255', '−1024 to 1023', 'None'], 0, 'Values outside the cache allocate a new Integer (by default).'],
  ['m', 'What does `IntStream.empty().average()` return?', ['0.0', 'NaN', 'OptionalDouble.empty', 'It throws'], 2, 'average returns an OptionalDouble.'],
  ['m', 'What does `IntStream.empty().sum()` return?', ['0', 'OptionalInt.empty', 'null', 'It throws'], 0, 'sum returns a plain int, 0 for no elements.'],
  ['m', 'Which method reads the value of an `OptionalInt`?', ['get()', 'intValue()', 'value()', 'getAsInt()'], 3, 'Primitive optionals use getAsInt / getAsLong / getAsDouble.'],
  ['m', 'Which of these does `OptionalInt` NOT have?', ['orElse', 'ifPresent', 'map', 'isPresent'], 2, 'Primitive optionals have no map, filter or flatMap.'],
  ['m', 'What type is `IntSummaryStatistics.getSum()`?', ['long', 'int', 'double', 'Integer'], 0, 'A long, so it avoids the overflow of IntStream.sum().'],
  ['m', 'What is `getMin()` of an empty IntSummaryStatistics?', ['0', 'Integer.MIN_VALUE', 'Integer.MAX_VALUE', 'It throws'], 2, 'min starts at MAX_VALUE and max at MIN_VALUE: check getCount().'],
  ['m', 'What happens when `IntStream.sum()` exceeds Integer.MAX_VALUE?', ['ArithmeticException', 'It returns a long', 'It saturates at MAX_VALUE', 'It wraps around silently'], 3, 'Widen with asLongStream() or mapToLong.'],
  ['m', 'How do you detect int overflow while summing a stream?', ['reduce(0, Math::addExact)', 'sum()', 'average()', 'max()'], 0, 'Math.addExact throws ArithmeticException on overflow.'],
  ['m', 'You need `List<Integer>` from an IntStream. Which works?', ['intStream.toList()', 'intStream.collect(Collectors.toList())', 'intStream.boxed().toList()', 'intStream.asList()'], 2, 'Primitive streams have neither toList() nor collect(Collector).'],
  ['m', 'Why does `IntStream.range(0, 3).map(i -> "x" + i)` not compile?', ['range needs a step', 'Strings cannot be in streams', 'i is not effectively final', 'IntStream.map must return an int; use mapToObj'], 3, 'mapToObj maps an int to an object.'],
  ['m', 'How do you sort an int[] descending with streams?', ['Arrays.stream(a).sorted(Comparator.reverseOrder())', 'Arrays.stream(a).boxed().sorted(Comparator.reverseOrder())', 'Arrays.stream(a).reversed()', 'Arrays.stream(a).sortedDesc()'], 1, 'IntStream.sorted() takes no comparator.'],
  ['m', 'How many elements does `"a😀".codePoints()` have?', ['1', '2', '3', '4'], 1, 'The emoji is one code point (two UTF-16 units); chars() would give 3.'],
  ['m', 'Why is `IntStream.range(0, linkedList.size()).mapToObj(linkedList::get)` slow?', ['range is slow', 'LinkedList.get(i) is O(n), making the pipeline O(n²)', 'mapToObj boxes', 'It is not slow'], 1, 'Index streams suit arrays and ArrayList only.'],
  ['m', 'Which collector computes count, sum, min, max and average per group?', ['Collectors.counting()', 'Collectors.summarizingInt(f)', 'Collectors.averagingInt(f)', 'Collectors.reducing()'], 1, 'summarizingInt is the collector form of summaryStatistics.'],
  ['o', `System.out.println(IntStream.range(1, 4).sum() + " " + IntStream.rangeClosed(1, 4).sum());`, ['10 10', '6 6', '10 6', '6 10'], 3, 'range(1, 4) is 1 2 3; rangeClosed(1, 4) adds the 4.'],
  ['o', `System.out.println(IntStream.of(3, 9, 6).average() + " " + IntStream.of(3, 9, 6).min());`, ['6.0 3', 'OptionalDouble[6.0] OptionalInt[3]', 'OptionalDouble[6] OptionalInt[3]', 'Optional[6.0] Optional[3]'], 1, 'Primitive optionals print with their own class names.'],
  ['o', `System.out.println(IntStream.empty().max().orElse(-1) + " " + IntStream.empty().count());`, ['0 0', '-1 0', 'OptionalInt.empty 0', '-1 -1'], 1, 'max of empty is empty, orElse supplies -1; count is 0.'],
  ['o', `"hi".chars().forEach(System.out::print);`, ['hi', 'h i', '104105', '[104, 105]'], 2, 'chars() yields int code units, printed as numbers.'],
  ['o', `System.out.println("hey".chars().mapToObj(c -> String.valueOf((char) c)).collect(Collectors.joining(".")));`, ['104.101.121', 'hey', 'h,e,y', 'h.e.y'], 3, 'Casting each int back to char restores the letters.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 70_000).sum() + " " + IntStream.rangeClosed(1, 70_000).asLongStream().sum());`, ['2450035000 2450035000', '-1844932296 2450035000', '2450035000 -1844932296', '2147483647 2450035000'], 1, 'The int sum wraps around past Integer.MAX_VALUE; the long sum is exact.'],
  ['o', `IntSummaryStatistics s = IntStream.of(5, 1, 9).summaryStatistics();
System.out.println(s.getCount() + " " + s.getSum() + " " + s.getMin() + " " + s.getMax() + " " + s.getAverage());`, ['3 15 1 9 5.0', '3 15 1 9 5', '15 3 1 9 5.0', '3 15 5 9 5.0'], 0, 'One pass gives all five numbers; average is a double.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 5).map(x -> x * x).filter(x -> x % 2 == 1).boxed().toList());`, ['[1, 4, 9, 16, 25]', '[4, 16]', '[1, 9, 25]', '[1, 3, 5]'], 2, 'Squares, keeping the odd ones.'],
  ['o', `int[] a = {5, 3, 8};
System.out.println(Arrays.stream(a).boxed().sorted(Comparator.reverseOrder()).toList() + " " + Arrays.toString(a));`, ['[8, 5, 3] [8, 5, 3]', '[8, 5, 3] [5, 3, 8]', '[3, 5, 8] [5, 3, 8]', '[5, 3, 8] [8, 5, 3]'], 1, 'The stream sorts a boxed copy; the array is untouched.'],
  ['o', `List<String> w = List.of("a", "b", "c", "d", "e");
System.out.println(IntStream.range(0, w.size()).filter(i -> i % 2 == 0).mapToObj(w::get).toList());`, ['[b, d]', '[0, 2, 4]', '[a, b, c]', '[a, c, e]'], 3, 'Streaming indexes and keeping the even ones.'],
  ['o', `try {
    System.out.println(IntStream.of(Integer.MAX_VALUE, 1).reduce(0, Math::addExact));
} catch (ArithmeticException e) {
    System.out.println("overflow");
}`, ['-2147483648', '2147483648', 'overflow', '0'], 2, 'addExact throws instead of wrapping.'],
  ['o', `System.out.println(IntStream.iterate(10, x -> x > 0, x -> x - 3).boxed().toList());`, ['[10, 7, 4, 1]', '[10, 7, 4, 1, -2]', '[7, 4, 1]', '[10, 7, 4]'], 0, 'Iteration stops when hasNext(-2) is false.'],
  ['t', 'Why do primitive streams exist, and why only for int, long and double?', 'Generics need reference types, so Stream<Integer> holds Integer objects: each value outside −128..127 is a separate 16-byte heap object, and every map/reduce step unboxes and reboxes. Summing a million values that way allocates and chases pointers; IntStream works on raw ints with no allocation per element and adds arithmetic terminal operations (sum, average, summaryStatistics).\nEvery specialisation multiplies the API and the java.util.function interfaces (IntPredicate, IntUnaryOperator, IntToLongFunction …). The designers covered the types arithmetic promotes to: byte, short and char widen to int, float widens to double. That is why String.chars() is an IntStream and there is no CharStream, FloatStream or BooleanStream.'],
  ['t', 'How do you convert between object and primitive streams in both directions?', 'Object to primitive: mapToInt(ToIntFunction), mapToLong, mapToDouble, e.g. orders.stream().mapToInt(Order::qty) or list.stream().mapToInt(Integer::intValue). Between primitives: asLongStream(), asDoubleStream(), mapToLong, mapToDouble, and narrowing LongStream.mapToInt.\nPrimitive to object: boxed() gives Stream<Integer>; mapToObj(IntFunction<R>) maps and boxes in one step, e.g. IntStream.range(0, n).mapToObj(list::get). This is required before Collectors (groupingBy, joining) or toList(), which primitive streams lack. A common compile error is IntStream.map returning a non-int; that is what mapToObj is for.'],
  ['t', 'What is the trap with IntStream.sum(), and how do you avoid it?', 'IntStream.sum() returns an int and uses ordinary int addition, which wraps around on overflow without any exception: rangeClosed(1, 100_000).sum() gives 705082704 instead of 5000050000. On money in cents, page views or byte counts, the bug appears only with production-sized data.\nAvoid it by widening before summing: asLongStream().sum(), mapToLong(...).sum(), or summaryStatistics().getSum() (a long). average() is safe because it accumulates in a long internally. If overflow must be detected, reduce(0, Math::addExact) throws ArithmeticException. For exact decimal amounts use BigDecimal and reduce(BigDecimal.ZERO, BigDecimal::add).'],
  ['t', 'Describe OptionalInt and how it differs from Optional<Integer>.', 'min(), max() on IntStream and findFirst/findAny return OptionalInt; average() returns OptionalDouble. They hold an int without boxing and are empty for an empty stream. Access is getAsInt(), orElse(int), orElseGet(IntSupplier), orElseThrow(), ifPresent(IntConsumer), ifPresentOrElse, isPresent(), isEmpty() (Java 11), and stream() (Java 9).\nUnlike Optional<T>, they have no map, filter or flatMap, so transformations require unwrapping first (max().orElse(0) * 2) or boxing via stream().boxed().findFirst(). They are final value-based classes, so never synchronise on them or compare them with ==.'],
  ['t', 'What does summaryStatistics give you, and what are its edge cases?', 'IntStream.summaryStatistics() returns an IntSummaryStatistics holding count, sum (a long), min, max and average, computed in a single pass. LongSummaryStatistics and DoubleSummaryStatistics are the equivalents; Collectors.summarizingInt/Long/Double produce them per group. The class is a mutable accumulator with accept() and combine(), usable in plain loops too.\nEdge cases: for no elements, getCount() is 0, getSum() 0, getAverage() 0.0, but getMin() is Integer.MAX_VALUE and getMax() Integer.MIN_VALUE, sentinel values that look like real data. Check getCount() > 0 before reporting min or max. It is not thread-safe outside of a stream’s combine mechanism.'],
  ['t', 'What is the difference between chars() and codePoints()?', 'String.chars() streams the UTF-16 code units of the string as ints. Characters in the Basic Multilingual Plane are one unit, but supplementary characters (most emoji, many CJK extension characters, musical symbols) are encoded as a surrogate pair of two units. codePoints() combines surrogate pairs and streams one int per Unicode code point.\nSo "a😀".chars().count() is 3 and codePoints().count() is 2. Reversing a string by reversing chars() splits the pair into invalid lone surrogates; reversing codePoints() keeps emoji intact. Convert back with Character.toString(int) (Java 11) or new String(Character.toChars(cp)). Even code points are not user-perceived characters for combining sequences (e + ◌́, flags), which need BreakIterator.'],
  ['t', 'How much does boxing really cost in streams, and what reduces it?', 'An Integer is 16 bytes on 64-bit HotSpot with compressed pointers, versus 4 bytes for an int in an array. A List<Integer> scatters these objects across the heap, so iterating chases a pointer per element and misses the cache. In a Stream<Integer> pipeline, each arithmetic stage unboxes and reboxes; only the −128..127 range is cached.\nEscape analysis can sometimes remove short-lived boxes after inlining, but it is not reliable through stream pipelines. JMH measurements typically show IntStream sums several times faster than reduce on Stream<Integer>. Reduce the cost by switching to primitive streams early (mapToInt), staying primitive through the arithmetic, and boxing only where an object API (collectors, toList) needs it.'],
  ['t', 'When is IntStream.range a good replacement for an index-based for loop?', 'When the computation needs the index rather than just the element and the result is a value: comparing two arrays position by position (range(0, n).filter(i -> a[i] != b[i]).count()), taking every k-th element, computing neighbour differences, or generating pairs of indexes. The pipeline is declarative and easy to parallelise for large arrays.\nIt is a poor fit when the loop mutates several variables, needs break/continue on complex conditions, nests three levels deep, or indexes a LinkedList (get(i) is O(n), so the pipeline becomes O(n²)). In those cases a for loop is clearer and faster. Lambdas also cannot assign to captured locals, so running state needs a loop.'],
  ['t', 'Primitive streams lack collect(Collector) and toList(). How do you group or collect them?', 'IntStream only offers collect(Supplier, ObjIntConsumer, BiConsumer), the three-function mutable reduction, plus toArray(). Java 16 added toList() only to Stream. So to use Collectors (groupingBy, joining, partitioningBy) or toList(), box first: intStream.boxed().collect(Collectors.groupingBy(x -> x % 3)) or mapToObj(...) when you map to objects anyway.\nOften the better design is to stay on the object stream for grouping and use primitive-aware collectors per group, summingInt, averagingDouble, summarizingLong, which avoid boxing the arithmetic. For a primitive collection result, toArray() is the natural terminal op, or the three-argument collect into a third-party primitive list.'],
  ['t', 'Which primitive functional interfaces do IntStream operations take, and why does it matter?', 'IntStream.filter takes an IntPredicate, map an IntUnaryOperator, mapToObj an IntFunction<R>, mapToLong an IntToLongFunction, forEach an IntConsumer, reduce an IntBinaryOperator, and boxed sources come from ToIntFunction<T> in Stream.mapToInt. Each has a method with primitive parameters and results (test(int), applyAsInt(int), apply(int)).\nBecause the signatures are primitive, no boxing happens between stages, which is the whole point of the specialisation. It also explains compile errors: IntStream.map(x -> "x" + x) fails because IntUnaryOperator must return int, and passing a Predicate<Integer> variable to IntStream.filter fails because it is a different interface; adapt with a method reference (p::test) or use the right type from the start.'],
  ['c', 'Score report', 'Write `class Scores` with `static long total(int[] s)` (exact even for huge sums), `static double average(int[] s)` (0.0 for an empty array) and `static java.util.List<Integer> top(int[] s, int n)` returning the n highest DISTINCT scores, highest first.', `class Scores {
    static long total(int[] s) { return java.util.Arrays.stream(s).sum(); }
    static double average(int[] s) { return java.util.Arrays.stream(s).average().getAsDouble(); }
    static java.util.List<Integer> top(int[] s, int n) { return java.util.List.of(); }
}`, `int[] s = {72, 45, 88, 91, 67, 88};
checkEq(451L, Scores.total(s), "total");
checkEq(4_000_000_000L, Scores.total(new int[] {2_000_000_000, 2_000_000_000}), "no overflow");
checkEq(0.0, Scores.average(new int[0]), "empty average");
checkEq(75.5, Scores.average(new int[] {70, 81}), "average");
checkEq(List.of(91, 88, 72), Scores.top(s, 3), "top 3 distinct");`, `class Scores {
    static long total(int[] s) { return java.util.Arrays.stream(s).asLongStream().sum(); }
    static double average(int[] s) { return java.util.Arrays.stream(s).average().orElse(0.0); }
    static java.util.List<Integer> top(int[] s, int n) {
        return java.util.Arrays.stream(s).boxed().sorted(java.util.Comparator.reverseOrder()).distinct().limit(n).toList();
    }
}`],
  ['c', 'Reverse with code points', 'Write `class Text` with `static String reverse(String s)` that reverses a string by Unicode code points (emoji stay intact), and `static long letters(String s)` counting letter code points.', `class Text {
    static String reverse(String s) { return new StringBuilder(s).toString(); }
    static long letters(String s) { return 0; }
}`, `checkEq("cba", Text.reverse("abc"), "plain");
checkEq("b\\uD83D\\uDE00a", Text.reverse("a\\uD83D\\uDE00b"), "emoji kept as one unit");
checkEq("", Text.reverse(""), "empty");
checkEq(3L, Text.letters("a1b2c!"), "three letters");`, `class Text {
    static String reverse(String s) {
        int[] cps = s.codePoints().toArray();
        StringBuilder sb = new StringBuilder();
        for (int i = cps.length - 1; i >= 0; i--) sb.appendCodePoint(cps[i]);
        return sb.toString();
    }
    static long letters(String s) { return s.codePoints().filter(Character::isLetter).count(); }
}`],
  ['c', 'Array helpers', 'Write `class Arr` with `static int[] squares(int n)` returning the squares of 1..n, `static long differences(int[] a, int[] b)` counting positions where two equal-length arrays differ, and `static java.util.List<Integer> deltas(int[] a)` returning a[i] − a[i−1] for i ≥ 1.', `class Arr {
    static int[] squares(int n) { return new int[n]; }
    static long differences(int[] a, int[] b) { return 0; }
    static java.util.List<Integer> deltas(int[] a) { return java.util.List.of(); }
}`, `checkEq("[1, 4, 9, 16]", Arrays.toString(Arr.squares(4)), "squares");
checkEq(0, Arr.squares(0).length, "no squares");
checkEq(2L, Arr.differences(new int[] {1, 2, 3, 4}, new int[] {1, 0, 3, 5}), "two differ");
checkEq(List.of(2, -1, 5), Arr.deltas(new int[] {1, 3, 2, 7}), "deltas");
checkEq(List.of(), Arr.deltas(new int[] {9}), "single element");`, `class Arr {
    static int[] squares(int n) { return java.util.stream.IntStream.rangeClosed(1, n).map(x -> x * x).toArray(); }
    static long differences(int[] a, int[] b) {
        return java.util.stream.IntStream.range(0, a.length).filter(i -> a[i] != b[i]).count();
    }
    static java.util.List<Integer> deltas(int[] a) {
        return java.util.stream.IntStream.range(1, a.length).map(i -> a[i] - a[i - 1]).boxed().toList();
    }
}`],
],
'parallel-streams': [
  ['m', 'Which thread pool do parallel streams use by default?', ['ForkJoinPool.commonPool()', 'A new pool per stream', 'The Executors.newCachedThreadPool()', 'The main thread only'], 0, 'One JVM-wide common pool, shared with CompletableFuture’s default async methods.'],
  ['m', 'What is the default parallelism of the common pool on an 8-core machine?', ['7', '8', '16', '1'], 0, 'availableProcessors() − 1, because the calling thread also works.'],
  ['m', 'Which system property changes the common pool’s parallelism?', ['java.parallelism', 'stream.threads', '-Xparallel', 'java.util.concurrent.ForkJoinPool.common.parallelism'], 3, 'It applies to the whole JVM.'],
  ['m', 'What does `Spliterator.trySplit()` do?', ['Hands off part of the remaining elements as a new Spliterator, or returns null', 'Sorts the elements', 'Creates a thread', 'Copies the collection'], 0, 'Recursive splitting produces the chunks run as tasks.'],
  ['m', 'Which source splits best for parallel streams?', ['LinkedList', 'Stream.iterate', 'ArrayList', 'BufferedReader.lines()'], 2, 'Array-backed sources split in O(1) into exact halves.'],
  ['m', 'What does work stealing mean in a ForkJoinPool?', ['Threads steal CPU time from other processes', 'Tasks are executed twice', 'The main thread steals results', 'Idle workers take tasks from the queues of busy workers'], 3, 'Each worker has a deque; idle ones steal from the other end.'],
  ['m', 'Which call decides whether `s.sequential().map(f).parallel().toList()` runs in parallel?', ['The last one before the terminal operation', 'The first one', 'Both: map is sequential, toList parallel', 'Neither'], 0, 'The mode is a single flag for the whole pipeline.'],
  ['m', 'Does `list.parallelStream().map(f).toList()` preserve the list order?', ['No', 'Only for small lists', 'Yes, for an ordered source toList respects encounter order', 'Only with forEach'], 2, 'Parallel is not shuffled; results are assembled in order.'],
  ['m', 'Which terminal operation may process elements in a different order on every run?', ['toList', 'forEachOrdered', 'forEach', 'reduce'], 2, 'forEach on a parallel stream has no ordering guarantee.'],
  ['m', 'What is the difference between findFirst and findAny in a parallel stream?', ['None', 'findFirst is faster', 'findAny throws on parallel streams', 'findAny may return any match and avoids waiting for earlier chunks'], 3, 'findFirst must respect encounter order.'],
  ['m', 'What does `unordered()` allow the library to do?', ['Skip order bookkeeping in limit, skip and distinct', 'Shuffle the result randomly', 'Run sequentially', 'Remove duplicates'], 0, 'It removes the ORDERED constraint, cheapening order-sensitive operations in parallel.'],
  ['m', 'What goes wrong with `range.parallel().forEach(list::add)` on an ArrayList?', ['Nothing', 'Elements are sorted', 'Lost elements or ArrayIndexOutOfBoundsException from races', 'A compile error'], 2, 'ArrayList is not thread-safe; collect instead.'],
  ['m', 'Why is `Collections.synchronizedList` a poor fix for that bug?', ['It is incorrect', 'It throws on parallel streams', 'It loses elements', 'It serialises every add, so the parallel stream gets slower'], 3, 'Correct but contended; collect avoids sharing altogether.'],
  ['m', 'What is the NQ model?', ['N elements × Q cost per element should be large (≈10⁴+) for parallel to pay', 'N threads × Q queues', 'A JVM flag', 'A collector'], 0, 'Small N or trivial work is dominated by overhead.'],
  ['m', 'With 20% inherently sequential work, what is the maximum speed-up on infinitely many cores (Amdahl)?', ['2×', '20×', '5×', 'Unlimited'], 2, 'The bound is 1 / s: with s = 0.2 the speed-up can never exceed 5, however many cores.'],
  ['m', 'Why is blocking I/O inside a parallel stream harmful?', ['I/O is not allowed in lambdas', 'It corrupts the stream', 'It disables JIT', 'It parks the few shared common-pool threads, starving other parallel work in the JVM'], 3, 'Use an executor or virtual threads for I/O fan-out.'],
  ['m', 'Which collector avoids merging per-chunk maps in a parallel stream?', ['groupingBy', 'groupingByConcurrent', 'partitioningBy', 'toList'], 1, 'All threads update one ConcurrentHashMap.'],
  ['m', 'How do you reliably compare sequential and parallel performance?', ['One System.nanoTime() around each call', 'JMH with warm-up and forks at realistic sizes', 'Counting threads', 'Reading the source code'], 1, 'Cold single measurements include JIT, class loading and pool start-up.'],
  ['m', 'In a busy web server, why are parallel streams in request handlers usually a bad idea?', ['They are not thread-safe', 'The cores are already used by concurrent requests, and all streams share one pool', 'Servers forbid ForkJoin', 'They leak memory'], 1, 'Throughput drops and latency becomes unpredictable.'],
  ['m', 'Since which Java version does availableProcessors() respect container CPU limits?', ['Java 8 GA', 'Java 10 (backported to 8u191)', 'Java 17', 'Java 21'], 1, 'Container awareness arrived in Java 10 and was backported to 8u191.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 100).parallel().sum());`, ['5000', 'It varies', '0', '5050'], 3, 'Sum is associative with identity 0: same result in parallel.'],
  ['o', `System.out.println(IntStream.range(0, 6).parallel().map(x -> x * 10).boxed().toList());`, ['[0, 10, 20, 30, 40, 50]', '[50, 40, 30, 20, 10, 0]', 'It varies from run to run', '[0, 10, 20]'], 0, 'toList on an ordered source keeps encounter order even in parallel.'],
  ['o', `IntStream.range(0, 5).parallel().forEachOrdered(System.out::print);`, ['It varies', '43210', '01234', '0'], 2, 'forEachOrdered runs the action in encounter order.'],
  ['o', `System.out.println(Stream.of(1, 2, 3).parallel().filter(x -> x > 0).sequential().isParallel());`, ['true', 'false', 'It varies', 'Compile error'], 1, 'The last mode call wins: the pipeline is sequential.'],
  ['o', `System.out.println(IntStream.range(0, 100).parallel().filter(x -> x % 9 == 4).findFirst().getAsInt());`, ['13', 'It varies', '94', '4'], 3, 'findFirst respects encounter order even in parallel.'],
  ['o', `System.out.println(Stream.of("a", "b", "c", "d").parallel().reduce("", String::concat));`, ['dcba', 'abcd', 'It varies', ''], 1, 'Concatenation is associative and "" is its identity, and reduce keeps order.'],
  ['o', `System.out.println(Stream.of("a", "b", "c").parallel().collect(Collectors.joining(",")));`, ['c,b,a', 'It varies', 'a,b,c', 'abc'], 2, 'joining keeps encounter order in parallel.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7, 8));
Spliterator<Integer> s = l.spliterator();
Spliterator<Integer> first = s.trySplit();
System.out.println(first.estimateSize() + " " + s.estimateSize());`, ['8 0', '4 4', '1 7', '2 6'], 1, 'An ArrayList spliterator splits its index range into two exact halves.'],
  ['o', `System.out.println(IntStream.range(0, 1000).parallel().boxed()
    .collect(Collectors.partitioningBy(x -> x % 2 == 0, Collectors.counting())));`, ['{false=500, true=500}', '{true=500, false=500}', 'It varies', '{false=1000}'], 0, 'Counting is order-independent; partitioning prints false first.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 4).parallel().mapToObj(Integer::toString).collect(Collectors.toList()));`, ['[4, 3, 2, 1]', 'It varies', '[1, 2, 3, 4]', '[1, 2]'], 2, 'Collectors.toList respects encounter order for ordered sources.'],
  ['o', `System.out.println(Stream.of(5, 1, 4, 2).parallel().sorted().toList());`, ['[5, 1, 4, 2]', '[1, 2, 4, 5]', 'It varies', '[5, 4, 2, 1]'], 1, 'sorted works in parallel and toList keeps the sorted order.'],
  ['o', `System.out.println(IntStream.rangeClosed(1, 10).parallel().max().getAsInt() + IntStream.rangeClosed(1, 10).parallel().min().getAsInt());`, ['110', '1', '10', '11'], 3, 'max 10 plus min 1, both deterministic.'],
  ['t', 'Explain how a parallel stream executes, from source to result.', 'The terminal operation asks the source’s Spliterator to split recursively with trySplit until chunks are small (about size ÷ 4 × parallelism). Each chunk becomes a ForkJoin task that runs the whole pipeline (filter, map …) over its elements, producing a partial result: a partial sum, a per-chunk list or map. Tasks run on ForkJoinPool.commonPool(), whose parallelism defaults to availableProcessors() − 1, plus the calling thread.\nWorkers keep task deques; a task that splits pushes one half and continues with the other, and idle workers steal tasks from others. When chunks finish, partial results are combined pairwise up the split tree using the reduction’s combiner, respecting encounter order for ordered operations, until one result remains.'],
  ['t', 'Which sources split well for parallel streams, and why does it matter?', 'Spliterators of arrays, ArrayList and IntStream/LongStream.range split in O(1) by halving an index range, report SIZED and SUBSIZED (exact chunk sizes), and give perfectly balanced work. HashMap/HashSet split by bucket ranges with decent balance; TreeSet/TreeMap split reasonably.\nLinkedList must traverse nodes to split; Stream.iterate, Stream.generate, BufferedReader.lines() and Iterator-based sources can only split by copying batches of increasing size into arrays, so early splits are serial and chunks are unbalanced. Since splitting is the source of parallelism, a poor splitter can make a parallel stream no faster, or slower, than a sequential one, however expensive the per-element work.'],
  ['t', 'Does a parallel stream preserve order? Give examples of operations that do and do not.', 'For an ordered source (List, array, range, LinkedHashSet), operations defined in terms of encounter order keep it: toList, collect(toList()), toArray, reduce, joining, findFirst, limit, skip, sorted, forEachOrdered. The chunks run out of order, but results are assembled in order, so the output equals the sequential output.\nOperations that make no promise expose nondeterminism: forEach executes actions in arbitrary order and on arbitrary threads, findAny returns whichever match is found first, and an unordered source (HashSet) has no order to preserve. Calling unordered() tells the stream order does not matter, making limit, skip and distinct cheaper in parallel. Preserving order has a cost: buffering and coordination for order-sensitive stages.'],
  ['t', 'What are the most common bugs when switching a stream to parallel?', 'First, shared mutable state: lambdas that add to an outer ArrayList, put into a HashMap, increment an array counter or append to a StringBuilder race with each other, losing updates or throwing. The fix is collect/toList/count/groupingBy, which give each chunk its own container.\nSecond, reductions that are only correct sequentially: a non-neutral identity (reduce(10, sum) adds 10 per chunk), a non-associative operator (subtraction, average of averages), or a wrong combiner in a three-argument reduce or custom collector. Third, side effects that assume order (forEach printing, logging). Fourth, blocking I/O inside the pipeline, which starves the shared common pool. All four pass sequential tests, which is why parallel versions need their own tests.'],
  ['t', 'When does a parallel stream actually run faster? Give a rule of thumb.', 'When there is enough independent CPU work to amortise splitting, scheduling and combining: the NQ model says N (elements) × Q (cost per element) should exceed about 10,000 basic operations. CPU-heavy per-element work over large arrays or ranges (primality tests, image pixels, simulations, parsing) is the sweet spot.\nIt also needs a well-splitting source, stateless and non-blocking lambdas, little boxing, reductions with cheap combiners (sums, counts rather than merging big maps), and few order-sensitive operations. Even then Amdahl’s law caps the gain by the sequential fraction (combining, final copies), and memory-bound work stops scaling early. The only reliable answer is a JMH benchmark at realistic sizes on production-like hardware.'],
  ['t', 'Why is the ForkJoin common pool a shared resource, and what follows from that?', 'ForkJoinPool.commonPool() is a single static pool per JVM, sized to the cores. Every parallel stream, Arrays.parallelSort, and CompletableFuture.supplyAsync/runAsync without an explicit executor use it. Anything that blocks a common-pool thread (I/O, locks, sleep) reduces capacity for all of them.\nConsequences: do not put blocking work in parallel streams; use a dedicated ExecutorService or virtual threads (Java 21) for I/O fan-out; pass your own executor to CompletableFuture async methods in servers; and be cautious with parallel streams in request handlers, where many requests would compete for the same few threads. Running a parallel stream inside customPool.submit(...) isolates it, but relies on undocumented behaviour (tasks fork into the current pool).'],
  ['t', 'Explain Amdahl’s law and its relevance to parallel streams.', 'Amdahl’s law bounds the speed-up of a task of which a fraction s cannot be parallelised: speedup(p) ≤ 1 / (s + (1 − s) / p) on p processors. With s = 10%, 8 cores give at most 4.7× and infinite cores at most 10×.\nIn streams, the sequential part includes splitting the source (especially for poor splitters), combining partial results (concatenating lists, merging maps), the final copy into the result collection, and any order-sensitive coordination. Add hardware limits (memory bandwidth for trivial work, hyper-threads sharing units) and JIT warm-up, and real speed-ups are well below the core count. It is why reducing combine cost (groupingByConcurrent, counting instead of collecting) matters.'],
  ['t', 'How would you run CPU-bound parallel work without using the common pool?', 'Option 1: submit the stream to your own ForkJoinPool: new ForkJoinPool(4).submit(() -> data.parallelStream().map(f).toList()).get(). Because ForkJoin tasks fork into the pool of the thread that runs them, the stream uses the custom pool. It works on current JDKs but is not specified behaviour, and you must shut the pool down.\nOption 2: avoid streams for the fan-out and use an ExecutorService explicitly: split the data into N ranges yourself and submit N Callables, or use ForkJoinPool with a RecursiveTask. Option 3: change the common pool size JVM-wide with -Djava.util.concurrent.ForkJoinPool.common.parallelism, which affects everything. For I/O-bound work, none of these: use virtual threads.'],
  ['t', 'How do you test that a reduction or collector is safe in parallel?', 'Run the same input through the sequential and the parallel version and compare: assertEquals(seq, data.parallelStream().collect(myCollector)). Use enough elements (thousands) that the stream actually splits several times, and ideally several input sizes, including empty and single-element inputs.\nAlso check the algebraic properties directly: the identity is neutral (op(identity, x) == x), the operator is associative on sample triples, and the combiner agrees with the accumulator (combine(a, accumulate(identity, t)) equals accumulate(a, t)). Built-in collectors and primitive reductions already satisfy these, so prefer them; custom collectors deserve a property-based test.'],
  ['t', 'Why might parallelStream() on a LinkedList of 10,000 Integers be slower than a sequential loop?', 'Several costs stack up. LinkedList’s spliterator cannot split by index: it walks nodes and copies batches into arrays, so splitting is mostly sequential and chunks are unbalanced. The elements are boxed Integers scattered on the heap, so each access chases a pointer and misses the cache. Ten thousand elements with cheap per-element work is far below the NQ threshold, so task creation, scheduling and combining dominate.\nFinally, the first parallel call pays for starting common-pool threads and the JIT may not have compiled the pipeline yet. Converting to an ArrayList or int[] and using a sequential IntStream, or a plain loop, will typically be faster; parallelism should be reserved for large, CPU-heavy, array-backed work.'],
  ['c', 'Parallel-safe counting', 'Write `class Counts` with `static java.util.Map<Integer, Long> byRemainder(int n, int mod)` counting the numbers 0..n−1 by `x % mod` (TreeMap result) using a PARALLEL stream, and `static java.util.List<Integer> squares(int n)` returning 0², 1², … (n−1)² in order using a parallel stream.', `class Counts {
    static java.util.Map<Integer, Long> byRemainder(int n, int mod) {
        java.util.Map<Integer, Long> m = new java.util.TreeMap<>();
        java.util.stream.IntStream.range(0, n).parallel().forEach(x -> m.merge(x % mod, 1L, Long::sum));
        return m;
    }
    static java.util.List<Integer> squares(int n) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        java.util.stream.IntStream.range(0, n).parallel().forEach(x -> out.add(x * x));
        return out;
    }
}`, `for (int rep = 0; rep < 20; rep++) {
    checkEq("{0=40000, 1=40000, 2=40000}", Counts.byRemainder(120_000, 3).toString(), "parallel-safe counts");
}
checkEq(List.of(0, 1, 4, 9), Counts.squares(4), "small squares in order");
List<Integer> big = Counts.squares(40_000);
checkEq(40_000, big.size(), "no lost elements");
checkEq(39_999 * 39_999, big.get(39_999), "last square in place");`, `class Counts {
    static java.util.Map<Integer, Long> byRemainder(int n, int mod) {
        return java.util.stream.IntStream.range(0, n).parallel().boxed()
            .collect(java.util.stream.Collectors.groupingBy(x -> x % mod, java.util.TreeMap::new, java.util.stream.Collectors.counting()));
    }
    static java.util.List<Integer> squares(int n) {
        return java.util.stream.IntStream.range(0, n).parallel().map(x -> x * x).boxed().toList();
    }
}`],
  ['c', 'Correct parallel average', 'Write `class Avg` with `static double average(java.util.List<Integer> xs)` computing the mean with a parallel stream via `reduce` over a small immutable record `record Acc(long sum, long count)` that you declare (identity `new Acc(0, 0)`, an associative combine). Return 0.0 for an empty list.', `record Acc(long sum, long count) {}
class Avg {
    static double average(java.util.List<Integer> xs) {
        return xs.parallelStream().map(x -> (double) x).reduce(0.0, (a, b) -> (a + b) / 2);
    }
}`, `List<Integer> xs = IntStream.rangeClosed(1, 10_000).boxed().toList();
checkEq(5000.5, Avg.average(xs), "mean of 1..10000");
checkEq(2.0, Avg.average(List.of(1, 2, 3)), "small");
checkEq(0.0, Avg.average(List.of()), "empty");`, `record Acc(long sum, long count) {}
class Avg {
    static double average(java.util.List<Integer> xs) {
        Acc r = xs.parallelStream()
            .map(x -> new Acc(x, 1))
            .reduce(new Acc(0, 0), (a, b) -> new Acc(a.sum() + b.sum(), a.count() + b.count()));
        return r.count() == 0 ? 0.0 : (double) r.sum() / r.count();
    }
}`],
  ['c', 'Prime counter', 'Write `class Primes` with `static boolean isPrime(long n)` and `static long count(long limit, boolean parallel)` counting the primes in 2..limit, running in parallel when asked. Both modes must return the same answer.', `class Primes {
    static boolean isPrime(long n) { return n % 2 == 1; }
    static long count(long limit, boolean parallel) {
        java.util.stream.LongStream s = java.util.stream.LongStream.rangeClosed(2, limit);
        return s.filter(Primes::isPrime).count();
    }
}`, `checkEq(25L, Primes.count(100, false), "25 primes below 100");
checkEq(25L, Primes.count(100, true), "same in parallel");
checkEq(9592L, Primes.count(100_000, true), "primes up to 100000");
check(!Primes.isPrime(1) && Primes.isPrime(2) && !Primes.isPrime(91), "isPrime edge cases");`, `class Primes {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        for (long d = 2; d * d <= n; d++) if (n % d == 0) return false;
        return true;
    }
    static long count(long limit, boolean parallel) {
        java.util.stream.LongStream s = java.util.stream.LongStream.rangeClosed(2, limit);
        if (parallel) s = s.parallel();
        return s.filter(Primes::isPrime).count();
    }
}`],
],
'stream-gatherers': [
  ['m', 'Which JEP made stream gatherers final, and in which release?', ['JEP 461, Java 22', 'JEP 473, Java 23', 'JEP 485, Java 24', 'JEP 444, Java 21'], 2, '461 and 473 were previews; 485 finalised them in Java 24.'],
  ['m', 'What gap do gatherers fill in the Stream API?', ['Custom intermediate operations', 'Custom terminal operations', 'Parallel execution', 'Primitive streams'], 0, 'Collectors already allowed custom terminal operations.'],
  ['m', 'Which class holds the built-in gatherers?', ['java.util.stream.Gatherers', 'java.util.stream.Collectors', 'java.util.Gatherer', 'java.util.function.Gatherers'], 0, 'Gatherers.windowFixed, windowSliding, fold, scan, mapConcurrent.'],
  ['m', 'What does `windowFixed(3)` produce for 1..7?', ['[1,2,3] [4,5,6]', '[1,2,3] [2,3,4] …', '[7]', '[1,2,3] [4,5,6] [7]'], 3, 'The last window may be shorter; nothing is dropped.'],
  ['m', 'What does `windowSliding(3)` produce for a two-element stream [1, 2]?', ['[[1, 2]]', 'Nothing', '[[1], [2]]', 'IllegalArgumentException'], 0, 'Fewer elements than the window size gives one window with all of them.'],
  ['m', 'How does `Gatherers.fold` differ from `reduce`?', ['fold is parallel', 'fold needs a combiner', 'fold returns Optional', 'fold emits its result as a one-element stream, so the pipeline continues'], 3, 'fold is a sequential intermediate operation.'],
  ['m', 'What does `scan(() -> 0, Integer::sum)` emit for 2, 3, 5?', ['2 5 10', '0 2 5 10', '10', '2 3 5'], 0, 'Running totals after each element; the initial value is not emitted.'],
  ['m', 'What does `mapConcurrent(8, f)` run the mapper on?', ['The ForkJoin common pool', 'Platform threads, one per element', 'The calling thread only', 'Virtual threads, at most 8 at a time'], 3, 'Results are still emitted in encounter order.'],
  ['m', 'In what order does `mapConcurrent` emit results?', ['Encounter order of the inputs', 'Completion order', 'Random', 'Reverse'], 0, 'It buffers results so the output order matches the input order.'],
  ['m', 'Which is the signature of a gatherer’s integrator?', ['(T) -> R', '(A, A) -> A', '(A state, T element, Downstream<? super R> down) -> boolean', '(A) -> R'], 2, 'It pushes results to downstream and returns false to stop.'],
  ['m', 'What does `downstream.push(r)` return false for?', ['An error', 'r is null', 'The stream is parallel', 'The downstream no longer wants elements (e.g. a limit is satisfied)'], 3, 'Propagate it so the gatherer stops early.'],
  ['m', 'What is the gatherer’s finisher used for?', ['Flushing buffered state at the end, e.g. the last partial window', 'Creating state', 'Merging parallel states', 'Sorting'], 0, 'finisher(state, downstream) runs after the last element.'],
  ['m', 'What does `Gatherer.ofSequential` mean for a parallel stream?', ['It throws', 'It runs on virtual threads', 'That stage has no combiner and is evaluated sequentially', 'It is skipped'], 2, 'Gatherer.of with a combiner is needed for parallel evaluation.'],
  ['m', 'When should an integrator be wrapped with `Integrator.ofGreedy`?', ['Always', 'When it uses a lot of memory', 'When it is parallel', 'When it never initiates a stop on its own'], 3, 'Greedy integrators allow small optimisations; short-circuiting ones must not be greedy.'],
  ['m', 'Where should a custom gatherer keep its state?', ['In a static field', 'In a captured local array', 'In the object created by its initializer', 'In a ThreadLocal'], 2, 'Each pipeline run gets fresh state from the initializer.'],
  ['m', 'How do you compose two gatherers into one reusable gatherer?', ['g1.compose(g2)', 'g1.andThen(g2)', 'Gatherers.concat(g1, g2)', 'You cannot'], 1, 'gather(g1.andThen(g2)) equals gather(g1).gather(g2).'],
  ['m', 'Which gatherer suits a moving average over the last 7 values?', ['windowFixed(7)', 'windowSliding(7)', 'fold', 'scan'], 1, 'Sliding windows overlap, one per position.'],
  ['m', 'Can you call `gather` on an `IntStream`?', ['Yes', 'No: gather exists on Stream only; box first', 'Only with mapConcurrent', 'Only in Java 25'], 1, 'Primitive streams have no gather method.'],
  ['m', 'What does `windowFixed(0)` do?', ['Returns an empty stream', 'Throws IllegalArgumentException', 'Returns one window', 'Loops forever'], 1, 'The window size must be at least 1.'],
  ['m', 'Why is `mapConcurrent` better than `parallelStream().map(http::get)` for I/O?', ['It is not', 'It bounds concurrency on cheap virtual threads and does not block the common pool', 'It retries failures', 'It caches responses'], 1, 'Blocking virtual threads is cheap; the common pool is shared and small.'],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(2)).toList());`, ['[[1, 2], [3, 4]]', '[[1, 2], [2, 3], [3, 4], [4, 5]]', '[1, 2, 3, 4, 5]', '[[1, 2], [3, 4], [5]]'], 3, 'Non-overlapping windows; the last one keeps the leftover 5.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4).gather(Gatherers.windowSliding(2)).toList());`, ['[[1, 2], [3, 4]]', '[[1], [2], [3], [4]]', '[[1, 2], [2, 3], [3, 4], [4]]', '[[1, 2], [2, 3], [3, 4]]'], 3, 'One window per position, overlapping by one.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(2, 3, 5).gather(Gatherers.scan(() -> 1, (a, x) -> a * x)).toList());`, ['[1, 2, 6, 30]', '[30]', '[2, 6, 30]', '[2, 3, 5]'], 2, 'Running products starting from 1, initial value not emitted.', {jdk: 24}],
  ['o', `System.out.println(Stream.of("a", "b", "c").gather(Gatherers.fold(() -> ">", (acc, s) -> acc + s)).toList());`, ['[>abc]', '[>a, >ab, >abc]', '>abc', '[abc]'], 0, 'fold emits one element: the folded value in a list of size one.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(4, 1, 3).gather(Gatherers.mapConcurrent(2, x -> x * x)).toList());`, ['[1, 9, 16]', '[16, 1, 9]', 'It varies', '[16, 9, 1]'], 1, 'mapConcurrent keeps encounter order whatever the completion order.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4, 5, 6, 7).gather(Gatherers.windowFixed(3)).map(List::size).toList());`, ['[3, 3, 3]', '[3, 3]', '[3, 3, 1]', '[1, 3, 3]'], 2, 'Two full windows and a final window of one.', {jdk: 24}],
  ['o', `System.out.println(Stream.iterate(1, x -> x + 1).gather(Gatherers.windowFixed(2)).limit(2).toList());`, ['It never terminates', '[[1, 2], [3, 4]]', '[[1, 2]]', '[1, 2]'], 1, 'limit makes push return false, so the gatherer stops pulling the infinite source.', {jdk: 24}],
  ['o', `Gatherer<Integer, ?, Integer> evens = Gatherer.<Integer, Integer>ofSequential((u, x, d) -> x % 2 == 0 ? d.push(x) : true);
System.out.println(Stream.of(1, 2, 3, 4, 6).gather(evens).toList());`, ['[1, 3]', '[2]', '[1, 2, 3, 4, 6]', '[2, 4, 6]'], 3, 'A stateless gatherer that acts as a filter.', {jdk: 24}],
  ['o', `Gatherer<Integer, ?, Integer> twice = Gatherer.<Integer, Integer>ofSequential((u, x, d) -> d.push(x) && d.push(x));
System.out.println(Stream.of(7, 8).gather(twice).toList());`, ['[7, 8]', '[14, 16]', '[7, 7, 8, 8]', '[7, 8, 7, 8]'], 2, 'A gatherer can push several results per element (one-to-many).', {jdk: 24}],
  ['o', `Gatherer<Integer, ?, Integer> stopAtZero = Gatherer.<Integer, Integer>ofSequential((u, x, d) -> x != 0 && d.push(x));
System.out.println(Stream.of(3, 5, 0, 7).gather(stopAtZero).toList());`, ['[3, 5, 0]', '[3, 5, 7]', '[3, 5]', '[]'], 2, 'Returning false at 0 stops the stream before pushing 0.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(3, 1, 4, 1, 5).gather(Gatherers.scan(() -> 0, Math::max)).toList());`, ['[3, 3, 4, 4, 5]', '[5]', '[3, 1, 4, 1, 5]', '[0, 3, 3, 4, 4, 5]'], 0, 'Running maximum after each element.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowSliding(3))
    .map(w -> w.stream().mapToInt(Integer::intValue).sum()).toList());`, ['[6, 15]', '[6, 9, 12]', '[3, 5, 7, 9]', '[15]'], 1, 'Sums of the windows [1,2,3], [2,3,4], [3,4,5].', {jdk: 24}],
  ['t', 'What are stream gatherers and why were they added?', 'A Gatherer is a user-defined intermediate operation, used with Stream.gather(gatherer). It was added (preview in Java 22 and 23, final in Java 24 via JEP 485) because the fixed set of intermediate operations could not express common needs: fixed-size batches, sliding windows, running totals, distinct-by-key, take-until-inclusive, concurrent mapping with a limit. Developers resorted to collecting into lists and looping, or to stateful lambdas that break in parallel.\nGatherers do for intermediate operations what Collectors did for terminal ones: a small interface (initializer, integrator, combiner, finisher) that can transform 1:1, 1:n, n:1 or n:m, keep private per-run state, short-circuit, and flush at the end, while staying lazy and composable in the pipeline.'],
  ['t', 'Describe the five built-in gatherers in java.util.stream.Gatherers.', 'windowFixed(n) groups consecutive elements into non-overlapping unmodifiable lists of n, with a shorter final window. windowSliding(n) emits a window at every position, overlapping by n − 1; with fewer than n elements it emits one window of all of them. fold(initial, folder) reduces all elements to one value, emitted as a one-element stream, without needing a combiner.\nscan(initial, scanner) emits the accumulated value after each element (prefix sums, running max). mapConcurrent(maxConcurrency, mapper) applies the mapper on virtual threads with at most maxConcurrency in flight and emits results in encounter order, propagating exceptions and cancelling remaining work; it is the right tool for bounded I/O fan-out inside a stream.'],
  ['t', 'Explain the Gatherer interface and how it differs from Collector.', 'Gatherer<T, A, R> has initializer() (creates per-run state A), integrator() (integrate(A state, T element, Downstream<? super R> downstream) returning boolean), combiner() (merges two states for parallel evaluation) and finisher() ((A, Downstream) → void, flushes buffered state). Factory methods Gatherer.ofSequential(...) and Gatherer.of(...) build them from lambdas.\nA Collector returns a single result from its finisher and ends the pipeline. A Gatherer instead pushes any number of results to the Downstream, at any time, and the pipeline continues with them. It can also stop the upstream by returning false, and sees whether downstream still wants elements (push returns false, isRejecting()). That makes gatherers able to express windows, scans, short-circuiting and one-to-many transforms.'],
  ['t', 'How would you implement distinctBy(keyExtractor) as a gatherer?', 'Use a sequential gatherer whose state is a HashSet of seen keys: Gatherer.ofSequential(HashSet::new, Integrator.ofGreedy((seen, x, down) -> seen.add(key.apply(x)) ? down.push(x) : true)). The initializer gives each pipeline run a fresh set; the integrator pushes the element only when its key was not seen, returning push’s result so downstream short-circuits propagate, and returns true for duplicates to keep consuming.\nWrap it in a generic factory static <T, K> Gatherer<T, ?, T> distinctBy(Function<? super T, ? extends K> key) and use it as orders.stream().gather(distinctBy(Order::customer)). It keeps the first element per key in encounter order. It is greedy because it never stops on its own. Memory grows with the number of distinct keys, as with distinct().'],
  ['t', 'How does a gatherer short-circuit, and why should integrators return downstream.push(x)?', 'The integrator’s boolean return value tells the stream whether to keep sending elements. Returning false stops the upstream: a take-until gatherer returns down.push(x) && !stop.test(x), so after pushing the matching element it ends the stream, even an infinite one.\nDownstream may also want to stop: a later limit(n) or findFirst makes push return false once satisfied. If the integrator ignores that and returns true, the gatherer keeps pulling elements nobody wants, which hangs on infinite sources. Returning push’s result propagates the stop signal. Integrators that only ever stop because downstream did can be wrapped with Integrator.ofGreedy, letting the implementation optimise.'],
  ['t', 'What is mapConcurrent and when should you use it instead of a parallel stream?', 'Gatherers.mapConcurrent(maxConcurrency, mapper) runs the mapper for upcoming elements on virtual threads, keeping at most maxConcurrency running, and emits results in the original order. If one mapper throws, the exception propagates and in-flight tasks are cancelled. The surrounding stream can stay sequential.\nUse it for I/O-bound fan-out: calling a REST API, a database or a file system per element. Parallel streams are designed for CPU-bound work, size their concurrency to the core count, and would block the JVM-wide ForkJoin common pool. mapConcurrent gives an explicit concurrency limit (protecting the remote service), cheap blocking via virtual threads, and ordered results without extra code.'],
  ['t', 'How do gatherers behave in parallel streams?', 'A gatherer created with Gatherer.ofSequential has no combiner, so in a parallel stream its stage is evaluated sequentially in encounter order, while other stages may still be parallel. Gatherer.of(initializer, integrator, combiner, finisher) provides a combiner, so the stream can run the gatherer on several chunks and merge their states, like a collector.\nThe built-in windowing, fold and scan gatherers are sequential because their results depend on position and order. A custom gatherer is parallel-capable only if its state can be split and merged correctly, and as with reduce and collectors, the combiner is exercised only in parallel runs, so parallel-specific tests are required.'],
  ['t', 'Solve “moving average of the last 3 readings” before and after Java 24.', 'Before Java 24 with a List<Double> t: IntStream.rangeClosed(0, t.size() − 3).mapToObj(i -> t.subList(i, i + 3)).map(w -> w.stream().mapToDouble(d -> d).average().orElseThrow()).toList(). It needs random access and the size up front, so it does not work on a stream of unknown length, and off-by-one errors in the range are common. The alternative is a loop with a ring buffer.\nWith gatherers: t.stream().gather(Gatherers.windowSliding(3)).map(w -> w.stream().mapToDouble(d -> d).average().orElseThrow()).toList(). It works on any stream, including unbounded ones, needs no indexes, and reads as the requirement. windowSliding(2) similarly gives neighbour pairs for deltas and jump detection.'],
  ['t', 'Where should gatherer state live, and what goes wrong if you capture mutable variables instead?', 'State belongs in the object created by the initializer (a HashSet, a small mutable holder class, a list buffer). The stream calls the initializer once per evaluation, so every pipeline run, and every parallel chunk for parallel-capable gatherers, gets its own fresh state, and the gatherer object itself stays reusable and thread-safe.\nIf the integrator instead captures a mutable variable (a field, an array element, an outer HashSet), the state is shared between runs: reusing the gatherer twice gives wrong results the second time (the set already contains keys), and concurrent use corrupts it. That is the same problem as stateful lambdas in map/filter, which gatherers were designed to replace.'],
  ['t', 'How would you write a batching gatherer that flushes a partial batch at the end, and why is the finisher needed?', 'State: a list buffer. Integrator: add the element; when the buffer reaches the batch size, push a copy (List.copyOf(buffer)), clear the buffer, and return the push result. Finisher: (buffer, down) -> { if (!buffer.isEmpty() && !down.isRejecting()) down.push(List.copyOf(buffer)); }. Build it with Gatherer.ofSequential(ArrayList::new, integrator, finisher).\nWithout the finisher, elements left in the buffer when the source ends (fewer than a full batch) would be silently dropped, because the integrator only runs per element. The finisher is the one hook that runs after the last element, which is why windowFixed’s final short window exists. Checking isRejecting avoids pushing to a downstream that has already finished.'],
  ['c', 'Distinct by key', 'Write `class G` with `static <T, K> java.util.stream.Gatherer<T, ?, T> distinctBy(java.util.function.Function<? super T, ? extends K> key)` keeping the first element for each key, in encounter order.', `class G {
    static <T, K> java.util.stream.Gatherer<T, ?, T> distinctBy(java.util.function.Function<? super T, ? extends K> key) {
        return java.util.stream.Gatherer.<T, T>ofSequential((u, x, d) -> d.push(x));
    }
}`, `checkEq(List.of("apple", "banana", "cherry"),
    Stream.of("apple", "avocado", "banana", "blueberry", "cherry").gather(G.distinctBy(s -> s.charAt(0))).toList(), "first per letter");
checkEq(List.of(1, 2), Stream.of(1, 2, 3, 4, 5).gather(G.distinctBy(x -> x % 2)).toList(), "first odd, first even");
checkEq(List.of(), Stream.<String>empty().gather(G.distinctBy(String::length)).toList(), "empty");
var g = G.<String, Integer>distinctBy(String::length);
checkEq(List.of("a"), Stream.of("a", "b").gather(g).toList(), "first run");
checkEq(List.of("c"), Stream.of("c").gather(g).toList(), "reused gatherer gets fresh state");`, `class G {
    static <T, K> java.util.stream.Gatherer<T, ?, T> distinctBy(java.util.function.Function<? super T, ? extends K> key) {
        return java.util.stream.Gatherer.<T, java.util.Set<K>, T>ofSequential(
            java.util.HashSet::new,
            java.util.stream.Gatherer.Integrator.ofGreedy((seen, x, d) -> seen.add(key.apply(x)) ? d.push(x) : true));
    }
}`, {jdk: 24}],
  ['c', 'Batches with a flush', 'Write `class Batch` with `static <T> java.util.stream.Gatherer<T, ?, java.util.List<T>> of(int size)` that emits lists of `size` elements and a final shorter list for leftovers (do not use Gatherers.windowFixed).', `class Batch {
    static <T> java.util.stream.Gatherer<T, ?, java.util.List<T>> of(int size) {
        return java.util.stream.Gatherer.<T, java.util.List<T>, java.util.List<T>>ofSequential(
            java.util.ArrayList::new,
            (buf, x, d) -> {
                buf.add(x);
                if (buf.size() == size) { boolean more = d.push(java.util.List.copyOf(buf)); buf.clear(); return more; }
                return true;
            });
    }
}`, `checkEq(List.of(List.of(1, 2), List.of(3, 4), List.of(5)), Stream.of(1, 2, 3, 4, 5).gather(Batch.<Integer>of(2)).toList(), "leftover flushed");
checkEq(List.of(List.of(1, 2, 3)), Stream.of(1, 2, 3).gather(Batch.<Integer>of(3)).toList(), "exact");
checkEq(List.of(), Stream.<Integer>empty().gather(Batch.<Integer>of(3)).toList(), "empty");
checkEq(List.of(List.of(1, 2), List.of(3, 4)), Stream.iterate(1, x -> x + 1).gather(Batch.<Integer>of(2)).limit(2).toList(), "stops on infinite source");`, `class Batch {
    static <T> java.util.stream.Gatherer<T, ?, java.util.List<T>> of(int size) {
        return java.util.stream.Gatherer.<T, java.util.List<T>, java.util.List<T>>ofSequential(
            java.util.ArrayList::new,
            (buf, x, d) -> {
                buf.add(x);
                if (buf.size() == size) { boolean more = d.push(java.util.List.copyOf(buf)); buf.clear(); return more; }
                return true;
            },
            (buf, d) -> { if (!buf.isEmpty() && !d.isRejecting()) d.push(java.util.List.copyOf(buf)); });
    }
}`, {jdk: 24}],
  ['c', 'Running balance and take-until', 'Write `class Acct` with `static java.util.List<Integer> balances(java.util.List<Integer> tx)` returning the running balance after each transaction (use Gatherers.scan), and `static <T> java.util.stream.Gatherer<T, ?, T> takeUntil(java.util.function.Predicate<? super T> stop)` passing elements up to AND including the first match.', `class Acct {
    static java.util.List<Integer> balances(java.util.List<Integer> tx) { return tx; }
    static <T> java.util.stream.Gatherer<T, ?, T> takeUntil(java.util.function.Predicate<? super T> stop) {
        return java.util.stream.Gatherer.<T, T>ofSequential((u, x, d) -> !stop.test(x) && d.push(x));
    }
}`, `checkEq(List.of(100, 70, 120, 100), Acct.balances(List.of(100, -30, 50, -20)), "running balance");
checkEq(List.of(), Acct.balances(List.of()), "no transactions");
checkEq(List.of(4, 8, -1), Stream.of(4, 8, -1, 5).gather(Acct.takeUntil(x -> x < 0)).toList(), "includes the first match");
checkEq(List.of(1, 2, 3, 4, 5, 6, 7, 8), Stream.iterate(1, x -> x + 1).gather(Acct.<Integer>takeUntil(x -> x * x > 50)).toList(), "stops infinite stream");`, `class Acct {
    static java.util.List<Integer> balances(java.util.List<Integer> tx) {
        return tx.stream().gather(java.util.stream.Gatherers.scan(() -> 0, Integer::sum)).toList();
    }
    static <T> java.util.stream.Gatherer<T, ?, T> takeUntil(java.util.function.Predicate<? super T> stop) {
        return java.util.stream.Gatherer.<T, T>ofSequential((u, x, d) -> d.push(x) && !stop.test(x));
    }
}`, {jdk: 24}],
],
'optional': [
  ['m', 'What is Optional primarily designed for?', ['Method return types where a result may legitimately be absent', 'Replacing every null in a program', 'Fields of entities', 'Method parameters'], 0, 'The JDK designers intended it as a limited return-type mechanism.'],
  ['m', 'What does `Optional.ofNullable(null)` return?', ['Optional.empty()', 'null', 'Optional[null]', 'It throws NPE'], 0, 'ofNullable bridges from nullable values.'],
  ['m', 'Which call throws immediately when given null?', ['Optional.of', 'Optional.ofNullable', 'Optional.empty', 'orElse'], 0, 'Optional.of requires a non-null value.'],
  ['m', 'How should two Optionals be compared?', ['equals', '==', 'compareTo', 'hashCode only'], 0, 'Optional is value-based; identity is not meaningful.'],
  ['m', 'What does `Optional.of("hit").orElse(load())` do?', ['Skips load()', 'Returns load()’s result', 'Throws', 'Calls load() and discards its result'], 3, 'Arguments are evaluated before the call; use orElseGet.'],
  ['m', 'When is the supplier passed to `orElseGet` called?', ['Only when the Optional is empty', 'Always', 'Only when it is present', 'Twice'], 0, 'That laziness is the whole point of orElseGet.'],
  ['m', 'Which Java version added the no-argument `orElseThrow()`?', ['8', '9', '10', '11'], 2, 'Java 10, as a clearer name for get().'],
  ['m', 'What does `orElseThrow()` throw on an empty Optional?', ['NullPointerException', 'IllegalStateException', 'NoSuchElementException', 'OptionalException'], 2, 'Same as get(); pass a supplier to throw your own exception.'],
  ['m', 'What does `Optional.of("ab").map(s -> null)` return?', ['Optional[null]', 'NullPointerException', 'null', 'Optional.empty()'], 3, 'A null mapping result becomes empty.'],
  ['m', '`User.manager()` returns `Optional<User>`. What does `user.map(User::manager)` give?', ['Optional<Optional<User>>', 'Optional<User>', 'User', 'Stream<User>'], 0, 'Use flatMap to flatten.'],
  ['m', 'What does `filter` do on an Optional?', ['Removes nulls from a list', 'Throws if no match', 'Keeps the value only if it matches the predicate, else empty', 'Sorts'], 2, 'Empty stays empty; present but failing becomes empty.'],
  ['m', 'Which method, added in Java 9, runs one action for a value and another for absence?', ['ifPresent', 'orElseRun', 'either', 'ifPresentOrElse'], 3, 'ifPresentOrElse(Consumer, Runnable).'],
  ['m', 'What does `a.or(() -> b)` return (Java 9)?', ['a’s value or b’s value unwrapped', 'a if present, otherwise the Optional b', 'Always b', 'a OR b as boolean'], 1, 'It returns an Optional, so fallbacks chain.'],
  ['m', 'How do you drop empty optionals from a `Stream<Optional<T>>`?', ['filter(Objects::nonNull)', 'flatMap(Optional::stream)', 'map(Optional::get)', 'distinct()'], 1, 'Optional.stream() (Java 9) has zero or one element.'],
  ['m', 'Which Java version added `Optional.isEmpty()`?', ['8', '9', '10', '11'], 3, 'isEmpty arrived in Java 11.'],
  ['m', 'Why is `Optional` a poor choice for a field?', ['It is slow', 'It is not Serializable and was designed only as a return type', 'It cannot hold Strings', 'Fields cannot be generic'], 1, 'Keep a nullable field and expose an Optional-returning accessor.'],
  ['m', 'Why is `void send(Optional<String> cc)` an anti-pattern?', ['It does not compile', 'Callers must wrap values, and cc itself can still be null', 'Optional cannot be a parameter type', 'It is not thread-safe'], 1, 'Use overloads or a nullable parameter.'],
  ['m', 'A finder may return many results. What should it return when there are none?', ['null', 'Optional.empty()', 'An empty list', 'Optional.of(emptyList)'], 2, 'Collections express “none” on their own.'],
  ['m', 'What does `IntStream.of(1, 5).max()` return?', ['5', 'Optional[5]', 'OptionalInt[5]', 'Integer 5'], 2, 'Primitive streams return primitive optionals.'],
  ['m', 'Which is the best rewrite of `if (u.isPresent()) send(u.get());`?', ['u.get().send()', 'u.ifPresent(this::send)', 'send(u.orElse(null))', 'u.map(send)'], 1, 'ifPresent states the intent and cannot call get on empty.'],
  ['o', `System.out.println(Optional.of("java").map(String::length) + " " + Optional.<String>empty().map(String::length));`, ['4 0', 'Optional[4] Optional[0]', '4 empty', 'Optional[4] Optional.empty'], 3, 'map wraps the result; on empty it stays empty.'],
  ['o', `Optional<String> o = Optional.ofNullable(null);
System.out.println(o.orElse("none") + " " + o.isPresent() + " " + o.isEmpty());`, ['null false true', 'none false true', 'none true false', 'NullPointerException'], 1, 'ofNullable(null) is empty.'],
  ['o', `int[] calls = {0};
Supplier<String> load = () -> { calls[0]++; return "loaded"; };
String a = Optional.of("cached").orElse(load.get());
String b = Optional.of("cached").orElseGet(load);
System.out.println(a + " " + b + " " + calls[0]);`, ['cached cached 0', 'cached cached 2', 'loaded cached 1', 'cached cached 1'], 3, 'orElse evaluated load.get() eagerly once; orElseGet never called the supplier.'],
  ['o', `System.out.println(Optional.of(" x ").map(String::trim).filter(s -> s.length() > 1).orElse("short"));`, ['x', ' x ', 'short', 'Optional.empty'], 2, 'After trim the value is "x" (length 1), so filter empties it.'],
  ['o', `Optional<Optional<String>> nested = Optional.of(Optional.of("v"));
System.out.println(nested + " " + nested.flatMap(x -> x));`, ['Optional[v] Optional[v]', 'Optional[Optional[v]] Optional[v]', 'Optional[Optional[v]] Optional[Optional[v]]', 'v v'], 1, 'flatMap with identity flattens one level.'],
  ['o', `Optional.of(3).ifPresentOrElse(x -> System.out.print("got " + x), () -> System.out.print("none"));
Optional.empty().ifPresentOrElse(x -> System.out.print(" got " + x), () -> System.out.print(" none"));`, ['got 3 got null', 'got 3 none', 'none none', 'got 3'], 1, 'Each branch runs according to presence.'],
  ['o', `Optional<String> a = Optional.empty();
System.out.println(a.or(() -> Optional.of("b")).or(() -> Optional.of("c")).orElseThrow());`, ['a', 'c', 'NoSuchElementException', 'b'], 3, 'The first fallback that is present wins; c is never computed.'],
  ['o', `System.out.println(Stream.of(Optional.of(1), Optional.<Integer>empty(), Optional.of(3))
    .flatMap(Optional::stream).mapToInt(Integer::intValue).sum());`, ['1', '3', '4', 'NoSuchElementException'], 2, 'Empty optionals contribute no elements: 1 + 3.'],
  ['o', `try {
    String s = Optional.<String>empty().get();
    System.out.println(s);
} catch (NoSuchElementException e) {
    System.out.println("NSEE");
}`, ['null', 'Optional.empty', '', 'NSEE'], 3, 'get() on empty throws NoSuchElementException.'],
  ['o', `System.out.println(Optional.of(10).filter(x -> x > 5).map(x -> x * 2).orElse(0) + " "
    + Optional.of(3).filter(x -> x > 5).map(x -> x * 2).orElse(0));`, ['20 0', '20 6', '10 3', '0 0'], 0, 'The second value fails the filter, so the default 0 is used.'],
  ['o', `System.out.println(Optional.of("a").equals(Optional.of("a")) + " " + Optional.empty().equals(Optional.ofNullable(null)));`, ['false false', 'true false', 'true true', 'false true'], 2, 'Optionals compare by value; both empties are equal.'],
  ['o', `Map<String, Integer> ages = new HashMap<>(Map.of("ann", 31));
System.out.println(Optional.ofNullable(ages.get("bob")).map(a -> a + 1).orElse(-1) + " "
    + Optional.ofNullable(ages.get("ann")).map(a -> a + 1).orElse(-1));`, ['-1 32', 'null 32', '-1 31', 'NullPointerException'], 0, 'Missing key → empty → default -1; present → 31 + 1.'],
  ['t', 'Why was Optional introduced, and what is it not meant for?', 'Optional<T> (Java 8) makes “this method may have no result” visible in the return type, so callers must decide what to do when the value is absent instead of discovering a NullPointerException later. The Stream API needed it for findFirst, max, min and reduce(op), whose results do not exist for empty streams.\nIts designers intended a limited use: return types. It is not Serializable, adds an allocation, and is awkward as a field (use a nullable field with an Optional-returning accessor), as a parameter (callers must wrap, and the parameter can itself be null), or in collections (return an empty list; filter absent values out). It does not eliminate null from Java; it documents absence where it is part of the contract.'],
  ['t', 'Explain the difference between orElse and orElseGet with an example of a bug.', 'orElse(T other) takes a value; Java evaluates the argument expression before calling the method, so it is computed even when the Optional is present and then discarded. orElseGet(Supplier<T>) takes a function that is called only when the Optional is empty.\nBug: user = cache.find(id).orElse(userRepository.loadAndCache(id)) queries the database (and maybe writes) on every cache hit; worse, orElse(createUser(id)) inserts duplicate users. The fix is orElseGet(() -> userRepository.loadAndCache(id)). Use orElse only for constants or already-computed values (orElse(""), orElse(DEFAULT_CONFIG)).'],
  ['t', 'When do you use map versus flatMap on Optional?', 'map(f) applies a function that returns a plain value and wraps the result in an Optional; if the function returns null, the result is empty. It is ideal for chaining getters that may return null: user.map(User::address).map(Address::city).\nflatMap(f) is for functions that already return an Optional, such as Optional<User> manager(). With map you would get Optional<Optional<User>>; flatMap flattens it to Optional<User>. The rule mirrors Stream.map vs flatMap: map wraps, flatMap expects the wrapper from the function and splices it in.'],
  ['t', 'Why is calling isPresent() followed by get() considered an anti-pattern?', 'It is a null check with more words: if (opt.isPresent()) use(opt.get()). It brings none of Optional’s benefit, the absence logic is still imperative and spread out, and nothing prevents a later edit from calling get() outside the check, which throws NoSuchElementException. Calling get() without any check is exactly the NPE Optional was meant to prevent.\nBetter forms express the intent: ifPresent(this::use) for an action, map(...).orElse(default) for a value, orElseThrow(() -> new NotFoundException(id)) when absence is an error, ifPresentOrElse for two actions, or(() -> other) for fallbacks. Java 10 added orElseThrow() as a self-describing replacement for get(), and static analysers flag unguarded get().'],
  ['t', 'Should entity fields or DTO fields be Optional? What should you do instead?', 'No. Optional is not Serializable, so it breaks Java serialization and some caching/session frameworks; JPA providers do not map Optional fields; JSON libraries need extra modules (Jackson’s Jdk8Module) and produce awkward shapes; and every object pays an extra allocation per field.\nKeep the field as a nullable reference (or a sensible default) and expose an accessor that returns Optional when absence is meaningful: private String nickname; public Optional<String> getNickname() { return Optional.ofNullable(nickname); }. Records can do the same with an extra method next to the component. Validation at construction can also remove the absence entirely, which is better still.'],
  ['t', 'How do you chain fallbacks across several data sources with Optional?', 'Java 9 added or(Supplier<? extends Optional<? extends T>>): it returns the current Optional if present, otherwise the Optional produced by the supplier. So cache.find(id).or(() -> database.find(id)).or(() -> remote.find(id)) queries each source only if the previous one was empty, lazily, and the result is still an Optional to unwrap once at the end.\nBefore Java 9 people wrote nested orElseGet calls that returned values instead of optionals (Optional.ofNullable(cache.get(id)).orElseGet(() -> db.find(id).orElse(null))), which reintroduced null in the middle. The final decision then happens at the edge: orElseThrow, orElse, or a 404 response.'],
  ['t', 'How should a method that can return many results express “no results”?', 'By returning an empty collection: List.of(), Collections.emptyList(), an empty stream. A collection already models zero-or-more; wrapping it in Optional<List<T>> adds a second, redundant way of saying “nothing” (empty optional vs optional containing an empty list), forces callers to unwrap, and invites null-like bugs.\nReturning null for “no results” is worse still, because every caller must null-check before iterating. Spring Data follows this: findById returns Optional<T>, findByLastName returns List<T> (empty when none match). For streams of optionals, flatMap(Optional::stream) turns “maybe one result per input” into a plain stream of found results.'],
  ['t', 'Refactor a getter chain with null checks into Optional style, and explain each step.', 'Before: String city = "UNKNOWN"; if (user != null && user.getAddress() != null && user.getAddress().getCity() != null) city = user.getAddress().getCity().toUpperCase();. After: String city = Optional.ofNullable(user).map(User::getAddress).map(Address::getCity).map(String::toUpperCase).orElse("UNKNOWN");.\nofNullable lifts the possibly-null user into an Optional. Each map applies one getter; if the getter returns null, the chain becomes empty and the remaining maps are skipped. orElse supplies the default once at the end. If a getter already returns Optional (Optional<Address> address()), use flatMap for that step. The repeated getter calls and the ladder of conditions disappear, and absence is handled in exactly one place.'],
  ['t', 'What are the primitive optionals, and how do they differ from Optional<Integer>?', 'OptionalInt, OptionalLong and OptionalDouble hold an unboxed value or nothing. Primitive streams return them: IntStream.max/min/findFirst give OptionalInt, average gives OptionalDouble. Access is getAsInt/getAsLong/getAsDouble, orElse(primitive), orElseGet, orElseThrow, ifPresent(IntConsumer), ifPresentOrElse, isPresent, isEmpty, and stream().\nThey deliberately lack map, filter and flatMap, so transformations need unwrapping or boxing (boxed stream). Use them where the value is naturally primitive and boxing matters; otherwise Optional<Integer> composes better. Either is better than magic values such as -1 for “not found” when absence is a normal result.'],
  ['t', 'Is Optional free? Discuss performance and where it matters.', 'Each non-empty Optional is a small heap object (Optional.empty() is a shared singleton). In typical service code the allocation is negligible, short-lived, and often removed by escape analysis after inlining, so clarity wins. Chained map calls each allocate a new Optional, again usually optimised away when the whole chain is inlined.\nIt can matter in hot inner loops processing millions of elements, in allocation-sensitive low-latency code, and in data structures (an Optional field per entry multiplies memory). There, primitive optionals, sentinel values documented in the API, or nullable fields with careful contracts are reasonable. Measure with a profiler or JMH before trading clarity for speed.'],
  ['c', 'Safe lookups', 'Write `record Address(String city) {}`, `record User(String name, Address address) {}` and `class Users` with `static String city(java.util.Map<String, User> db, String id)` returning the upper-cased city of user `id`, or `"UNKNOWN"` when the user, the address or the city is missing. No if statements or null comparisons.', `record Address(String city) {}
record User(String name, Address address) {}
class Users {
    static String city(java.util.Map<String, User> db, String id) {
        return db.get(id).address().city().toUpperCase();
    }
}`, `Map<String, User> db = new HashMap<>();
db.put("ann", new User("Ann", new Address("Pune")));
db.put("bob", new User("Bob", null));
db.put("cid", new User("Cid", new Address(null)));
checkEq("PUNE", Users.city(db, "ann"), "full chain");
checkEq("UNKNOWN", Users.city(db, "bob"), "no address");
checkEq("UNKNOWN", Users.city(db, "cid"), "no city");
checkEq("UNKNOWN", Users.city(db, "zed"), "no user");`, `record Address(String city) {}
record User(String name, Address address) {}
class Users {
    static String city(java.util.Map<String, User> db, String id) {
        return java.util.Optional.ofNullable(db.get(id))
            .map(User::address).map(Address::city).map(String::toUpperCase)
            .orElse("UNKNOWN");
    }
}`],
  ['c', 'Lazy fallbacks', 'Write `class Lookup` with `static java.util.Optional<String> find(java.util.Map<String, String> cache, java.util.Map<String, String> db, String key, java.util.List<String> log)` that checks the cache first and the db only if the cache misses; it appends `"cache"` and (only when queried) `"db"` to `log`. Return empty if neither has the key.', `class Lookup {
    static java.util.Optional<String> find(java.util.Map<String, String> cache, java.util.Map<String, String> db, String key, java.util.List<String> log) {
        log.add("cache");
        java.util.Optional<String> fromDb = java.util.Optional.ofNullable(db.get(key));
        log.add("db");
        return java.util.Optional.ofNullable(cache.get(key)).or(() -> fromDb);
    }
}`, `Map<String, String> cache = Map.of("a", "A1");
Map<String, String> db = Map.of("a", "A2", "b", "B2");
List<String> log = new ArrayList<>();
checkEq(Optional.of("A1"), Lookup.find(cache, db, "a", log), "cache hit");
checkEq(List.of("cache"), log, "db not queried on a hit");
log.clear();
checkEq(Optional.of("B2"), Lookup.find(cache, db, "b", log), "db fallback");
checkEq(List.of("cache", "db"), log, "both queried on a miss");
checkEq(Optional.empty(), Lookup.find(cache, db, "z", new ArrayList<>()), "nowhere");`, `class Lookup {
    static java.util.Optional<String> find(java.util.Map<String, String> cache, java.util.Map<String, String> db, String key, java.util.List<String> log) {
        log.add("cache");
        return java.util.Optional.ofNullable(cache.get(key))
            .or(() -> { log.add("db"); return java.util.Optional.ofNullable(db.get(key)); });
    }
}`],
  ['c', 'Found users only', 'Write `class Found` with `static java.util.List<String> names(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder)` returning the found names (in id order) and `static String first(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder)` returning the first found name or throwing `java.util.NoSuchElementException` with message `"none of " + ids`.', `class Found {
    static java.util.List<String> names(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder) {
        return ids.stream().map(finder).map(java.util.Optional::get).toList();
    }
    static String first(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder) {
        return "";
    }
}`, `Map<String, String> m = Map.of("1", "ann", "3", "cid");
Function<String, Optional<String>> f = id -> Optional.ofNullable(m.get(id));
checkEq(List.of("ann", "cid"), Found.names(List.of("1", "2", "3"), f), "skip missing");
checkEq("cid", Found.first(List.of("2", "3", "1"), f), "first found");
String msg = "";
try { Found.first(List.of("7", "8"), f); } catch (NoSuchElementException e) { msg = e.getMessage(); }
checkEq("none of [7, 8]", msg, "exception message");`, `class Found {
    static java.util.List<String> names(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder) {
        return ids.stream().map(finder).flatMap(java.util.Optional::stream).toList();
    }
    static String first(java.util.List<String> ids, java.util.function.Function<String, java.util.Optional<String>> finder) {
        return ids.stream().map(finder).flatMap(java.util.Optional::stream).findFirst()
            .orElseThrow(() -> new java.util.NoSuchElementException("none of " + ids));
    }
}`],
],
'streams-interview-problems': [
  ['m', 'Which collector counts how often each word occurs, with sorted keys?', ['toMap(w -> w, w -> 1)', 'partitioningBy(w -> true)', 'counting()', 'groupingBy(w -> w, TreeMap::new, counting())'], 3, 'Group by the word itself and count each group.'],
  ['m', 'Why does “first non-repeated character” need a LinkedHashMap?', ['It keeps insertion order, so “first” means first in the string', 'It is faster than HashMap', 'It sorts the keys', 'HashMap cannot count'], 0, 'HashMap iteration order follows hash codes.'],
  ['m', 'Which pipeline returns the second highest distinct number?', ['sorted().skip(1).findFirst()', 'max().skip(1)', 'sorted(reverseOrder()).limit(2)', 'distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()'], 3, 'Distinct, descending, skip the highest, take the next.'],
  ['m', 'What does the second-highest pipeline return when all numbers are equal?', ['Optional.empty()', 'The same number', '0', 'It throws'], 0, 'After distinct there is one value; skip(1) leaves nothing.'],
  ['m', 'How do you get the average salary per department?', ['groupingBy(dept, summingDouble(salary))', 'averagingDouble(dept)', 'groupingBy(dept, averagingDouble(salary))', 'partitioningBy(dept)'], 2, 'averagingDouble is the per-group mean.'],
  ['m', 'How do you get the NAME of the highest-paid employee per department?', ['groupingBy(dept, maxBy(cmp))', 'max(cmp).name()', 'toMap(dept, name)', 'groupingBy(dept, collectingAndThen(maxBy(cmp), o -> o.get().name()))'], 3, 'maxBy gives Optional<Employee>; the finisher unwraps it and takes the name.'],
  ['m', 'What key groups anagrams together?', ['The word length', 'The first letter', 'The word’s letters sorted', 'The word’s hash code'], 2, 'Anagrams have identical sorted letters.'],
  ['m', 'Which check detects a palindrome `w`?', ['w.contentEquals(new StringBuilder(w).reverse())', 'w.equals(w.reverse())', 'w.compareTo(w) == 0', 'w.chars().sorted()'], 0, 'String has no reverse(); StringBuilder does.'],
  ['m', 'How do you flatten `List<List<Integer>>` into one list?', ['map(List::stream).toList()', 'collect(toList())', 'flatMap(List::stream).toList()', 'reduce(List::addAll)'], 2, 'flatMap splices the inner streams.'],
  ['m', 'Why collect a map sorted by value into a LinkedHashMap?', ['HashMap does not accept sorted input', 'toMap requires it', 'For thread safety', 'A HashMap would discard the order just computed'], 3, 'Only an ordered map preserves insertion order.'],
  ['m', 'Why is `Map.Entry.<String, Integer>comparingByValue().reversed()` written with type witnesses?', ['Without them, the call before reversed() cannot infer K and V', 'Style', 'reversed needs them at run time', 'It is not needed'], 0, 'Chained generic calls lose the target type.'],
  ['m', 'How do you merge two maps summing common keys?', ['m1.putAll(m2)', 'Map.merge(m1, m2)', 'Stream.of(m1, m2).flatMap(m -> m.entrySet().stream()).collect(toMap(Entry::getKey, Entry::getValue, Integer::sum))', 'concat(m1, m2)'], 2, 'The merge function handles keys present in both.'],
  ['m', 'What happens when you invert a map with `toMap(Entry::getValue, Entry::getKey)` and two keys share a value?', ['The first wins', 'The last wins', 'IllegalStateException: Duplicate key', 'Both are kept'], 2, 'Supply a merge function or group the keys.'],
  ['m', 'How do you zip two lists by position?', ['Stream.zip(a, b)', 'a.stream().flatMap(b::stream)', 'Collectors.zipping', 'IntStream.range(0, min size).mapToObj(i -> pair(a.get(i), b.get(i)))'], 3, 'Java has no built-in zip; stream the indexes.'],
  ['m', 'How can Stream.iterate produce Fibonacci numbers?', ['iterate(0, x -> x + 1)', 'iterate over a pair {a, b} → {b, a + b} and map to the first element', 'generate(Math::random)', 'It cannot'], 1, 'The state must carry both previous values.'],
  ['m', 'Why mention BigInteger when computing a factorial with LongStream.reduce?', ['LongStream is slow', 'long overflows after 20!', 'reduce cannot multiply', 'For parallelism'], 1, '21! exceeds Long.MAX_VALUE.'],
  ['m', 'What is the stream recipe for “primes up to n”?', ['rangeClosed(2, n).filter(x -> rangeClosed(2, sqrt(x)).noneMatch(d -> x % d == 0))', 'rangeClosed(2, n).filter(x -> x % 2 == 1)', 'iterate(2, x -> x + 2)', 'range(0, n).map(isPrime)'], 0, 'A nested IntStream acts as the primality test.'],
  ['m', 'Two-sum (indices of two numbers adding to a target): what is the best answer?', ['An O(n²) pair stream', 'A HashMap loop in O(n), mentioning the stream version’s cost', 'sorted().findFirst()', 'groupingBy(target)'], 1, 'Knowing when a loop beats a stream is part of the answer.'],
  ['m', 'How do you find words that appear more than once in a list?', ['distinct()', 'groupingBy(w -> w, counting()) then filter entries with count > 1', 'sorted().skip(1)', 'partitioningBy(w -> true)'], 1, 'Count, then filter the entry set.'],
  ['m', 'Which split pattern also removes punctuation when extracting words?', ['split(" ")', 'split("\\\\W+")', 'split(",")', 'split("")'], 1, '\\W+ splits on runs of non-word characters.'],
  ['o', `System.out.println("hello".chars().mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting())).toString());`, ['{h=1, e=1, l=2, o=1}', '{l=2}', '{e=1, h=1, l=1, o=1}', '{e=1, h=1, l=2, o=1}'], 3, 'TreeMap sorts the character keys.'],
  ['o', `Map<Character, Long> m = "stress".chars().mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
System.out.println(m.entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst().orElse('-'));`, ['s', 'r', 'e', 't'], 3, 'Counts in order: s=3, t=1, r=1, e=1; the first with count 1 is t.'],
  ['o', `System.out.println(Stream.of(4, 8, 8, 2, 6).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElse(-1));`, ['8', '6', '4', '-1'], 1, 'Distinct descending: 8, 6, 4, 2; skip one → 6.'],
  ['o', `System.out.println(Stream.of(3, 3, 3).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst());`, ['Optional[3]', '3', 'Optional.empty', 'NoSuchElementException'], 2, 'Only one distinct value, so nothing remains after skip(1).'],
  ['o', `List<Integer> d = List.of(1, 2, 3, 2, 4, 3, 3);
System.out.println(d.stream().collect(Collectors.groupingBy(x -> x, TreeMap::new, Collectors.counting()))
    .entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList());`, ['[2, 3]', '[3]', '[1, 4]', '[2, 3, 3]'], 0, 'Values with a count above one, in key order.'],
  ['o', `System.out.println(Arrays.stream("one two three".split(" "))
    .map(w -> new StringBuilder(w).reverse().toString()).collect(Collectors.joining(" ")));`, ['eerht owt eno', 'three two one', 'enoowteerht', 'eno owt eerht'], 3, 'Each word is reversed; word order is kept.'],
  ['o', `var m = Stream.of("abc", "cab", "xy", "yx", "z")
    .collect(Collectors.groupingBy(w -> w.chars().sorted().collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString(),
        TreeMap::new, Collectors.counting()));
System.out.println(m);`, ['{abc=2, xy=2, z=1}', '{abc=1, cab=1, xy=1, yx=1, z=1}', '{2=abc, 2=xy, 1=z}', '{z=1, xy=2, abc=2}'], 0, 'Anagram keys: abc, xy, z; counted and sorted.'],
  ['o', `Map<String, Integer> s = Map.of("x", 2, "y", 9, "z", 5);
System.out.println(s.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
    .map(Map.Entry::getKey).collect(Collectors.joining()));`, ['xyz', 'zyx', 'yzx', 'xzy'], 2, 'Values descending: y=9, z=5, x=2.'],
  ['o', `Map<String, Integer> a = Map.of("p", 1, "q", 2), b = Map.of("q", 10, "r", 3);
var m = Stream.of(a, b).flatMap(x -> x.entrySet().stream())
    .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, Integer::sum, TreeMap::new));
System.out.println(m);`, ['{p=1, q=2, r=3}', '{p=1, q=10, r=3}', '{p=1, q=12, r=3}', 'IllegalStateException'], 2, 'q appears in both maps and is summed.'],
  ['o', `System.out.println(Stream.iterate(new int[] {0, 1}, f -> new int[] {f[1], f[0] + f[1]}).limit(7).map(f -> f[0]).toList());`, ['[1, 1, 2, 3, 5, 8, 13]', '[0, 1, 1, 2, 3, 5, 8]', '[0, 1, 2, 3, 5, 8, 13]', '[0, 1, 1, 2, 3, 5]'], 1, 'Seven Fibonacci numbers starting at 0.'],
  ['o', `List<String> a = List.of("x", "y", "z");
List<Integer> b = List.of(7, 8);
System.out.println(IntStream.range(0, Math.min(a.size(), b.size())).mapToObj(i -> a.get(i) + b.get(i)).toList());`, ['[x7, y8, z]', '[x7, y8]', '[x, y, z, 7, 8]', 'IndexOutOfBoundsException'], 1, 'Zipping stops at the shorter list.'],
  ['o', `System.out.println(IntStream.rangeClosed(2, 15)
    .filter(x -> IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(d -> x % d == 0)).sum());`, ['41', '17', '28', '58'], 0, 'Primes 2, 3, 5, 7, 11, 13 sum to 41.'],
  ['t', 'How do you find the first non-repeated character of a string with streams? Explain each part.', 'Count each character while keeping the order of first appearance: s.chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), LinkedHashMap::new, counting())). The map factory matters: a LinkedHashMap iterates in insertion order, so the entries come out in the order characters first appear in the string; a HashMap would iterate by hash order and give an arbitrary “first”.\nThen stream the entry set, keep entries with count 1, map to the key and take the first: .entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst(). The result is Optional<Character>, empty when every character repeats. It is O(n) time and O(k) space for k distinct characters; mention codePoints() if the string may contain emoji.'],
  ['t', 'Find the second highest salary with streams. What edge cases do you discuss?', 'salaries.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst(), or on employees map(Employee::salary) first. distinct removes ties so that [100, 100, 90] gives 90; if the interviewer means “by position”, drop distinct and the answer is 100. The general Nth highest uses skip(n − 1).\nEdge cases: fewer than two distinct values gives Optional.empty() (do not call get() blindly); nulls in the list break sorting (filter them or use nullsLast); for huge lists, sorting is O(n log n), while a single pass tracking the top two (or a bounded PriorityQueue for N) is O(n). In SQL interviews the same question uses DENSE_RANK or LIMIT/OFFSET.'],
  ['t', 'Write the stream that groups employees by department and returns the highest-paid employee’s name in each. Why is Optional involved?', 'employees.stream().collect(groupingBy(Employee::dept, TreeMap::new, collectingAndThen(maxBy(Comparator.comparingDouble(Employee::salary)), o -> o.get().name()))). groupingBy buckets by department; maxBy finds the maximum within each bucket; collectingAndThen post-processes the result.\nmaxBy returns Optional<Employee> because, as a general collector, it could see no elements. Inside groupingBy a bucket exists only if it has at least one element, so the Optional is never empty and get() is safe here. An alternative without Optional is toMap(Employee::dept, Function.identity(), BinaryOperator.maxBy(cmp), TreeMap::new) followed by mapping values to names. TreeMap gives a stable, sorted output.'],
  ['t', 'How do you group a list of words into anagram classes?', 'Two words are anagrams exactly when their letters, sorted, are equal. So compute that canonical key per word, for example char[] cs = w.toCharArray(); Arrays.sort(cs); new String(cs), or with streams w.chars().sorted().collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString(), and group: words.stream().collect(groupingBy(Main::key, TreeMap::new, toList())).\nFor eat, tea, tan, ate, nat, bat the keys are aet, ant, abt, giving three groups. Complexity is O(n · k log k) for n words of length k. For lowercase ASCII, a 26-count signature key is O(k) per word. If the question is case-insensitive, lower-case before computing the key; if it ignores spaces, strip them too.'],
  ['t', 'Sort a Map<String, Integer> by value descending and keep it as a map. What are the pitfalls?', 'Stream the entry set, sort by value, and collect into an insertion-ordered map: map.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed()).collect(toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new)).\nPitfalls: collecting into the default toMap gives a HashMap that loses the order; the four-argument toMap is needed to pass LinkedHashMap::new, which also requires a merge function even though keys are unique; comparingByValue().reversed() needs explicit type arguments because the chained call has no target type; ties have no defined order unless you add thenComparing(Map.Entry.comparingByKey()). A TreeMap cannot be used because it sorts by key.'],
  ['t', 'When is a stream NOT the best answer to a coding question? Give examples.', 'When the algorithm needs state across elements, early exit with complex conditions, in-place mutation, or index arithmetic that is O(n) with a loop but O(n²) as a pair stream. Two-sum with a HashMap of seen values, the longest run of equal elements, moving zeros to the end in place, reversing an array in place, or a sliding-window maximum are clearer and faster as loops.\nA good interview answer recognises this: give the loop, mention that a stream version exists and why it is worse (stateful lambdas, extra complexity, allocation), or use modern tools where they fit, such as gatherers (windowSliding, scan) in Java 24+. Readability and complexity, not the fashion for streams, should decide.'],
  ['t', 'How do you produce the Fibonacci sequence with Stream.iterate, and why is the state a pair?', 'Each Fibonacci number depends on the previous two, but iterate’s function sees only the previous element. So the element must carry both values: Stream.iterate(new long[] {0, 1}, f -> new long[] {f[1], f[0] + f[1]}).limit(n).map(f -> f[0]).toList(). A record Pair(long a, long b) is a clearer state type than an array.\nThe stream is lazy and infinite, so limit(n) or takeWhile(f -> f[0] < max) bounds it. long overflows after the 92nd number; BigInteger avoids that. Before Java 9 this was the main use of the two-argument iterate; Java 9 added the three-argument form with a hasNext predicate, and Java 24’s scan gatherer offers another way to express running state.'],
  ['t', 'Name five mistakes interviewers look for in stream answers.', 'Unordered output treated as ordered: printing a groupingBy or toMap result (HashMap) and assuming key order; fix with TreeMap::new or LinkedHashMap::new. Duplicate keys in toMap without a merge function, which throws IllegalStateException on real data. Unchecked Optional.get() after max, min or findFirst on a possibly empty stream.\nSide effects in lambdas: forEach(list::add), counters in captured arrays, which break in parallel and are not idiomatic. Boxing: reduce(0, Integer::sum) on Stream<Integer> instead of mapToInt(...).sum(), and int overflow in sums. Others: sorted() on non-Comparable objects, reusing a consumed stream, and forgetting distinct in “second highest”.'],
  ['t', 'How do you find duplicate elements in a list, and what are the trade-offs between the approaches?', 'Approach 1, group and count: list.stream().collect(groupingBy(x -> x, LinkedHashMap::new, counting())).entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList(). It is stateless, parallel-safe, gives counts for free and preserves first-seen order, at the cost of a map of all distinct elements.\nApproach 2, a seen-set filter: Set<T> seen = new HashSet<>(); list.stream().filter(x -> !seen.add(x)).distinct().toList(). One pass and short, but the lambda mutates shared state, which breaks the statelessness rule and is wrong in parallel. Approach 3, Collections.frequency per element, is O(n²). In an interview, give approach 1 and mention 2 with its caveat.'],
  ['t', 'Merge two maps, summing values for keys present in both, and explain the choices.', 'Stream.of(m1, m2).flatMap(m -> m.entrySet().stream()).collect(toMap(Map.Entry::getKey, Map.Entry::getValue, Integer::sum, TreeMap::new)). flatMap turns two maps into one stream of entries; toMap rebuilds a map; the merge function Integer::sum resolves keys that appear in both; TreeMap::new gives sorted, deterministic output.\nWithout streams, new HashMap<>(m1) followed by m2.forEach((k, v) -> result.merge(k, v, Integer::sum)) is equally good and avoids the intermediate stream; mention it. If values may be null, toMap and merge both throw NullPointerException, so filter or replace nulls first. For more than two maps, Stream.of(m1, m2, m3) extends naturally.'],
  ['c', 'Frequency toolkit', 'Write `class Freq` with `static java.util.Map<Character, Long> chars(String s)` (sorted keys), `static java.util.Optional<Character> firstUnique(String s)` and `static java.util.List<Integer> duplicates(java.util.List<Integer> xs)` (values occurring more than once, in first-seen order).', `class Freq {
    static java.util.Map<Character, Long> chars(String s) { return new java.util.HashMap<>(); }
    static java.util.Optional<Character> firstUnique(String s) { return java.util.Optional.empty(); }
    static java.util.List<Integer> duplicates(java.util.List<Integer> xs) { return java.util.List.of(); }
}`, `checkEq("{a=3, b=1, n=2}", Freq.chars("banana").toString(), "char counts");
checkEq(Optional.of('w'), Freq.firstUnique("swiss"), "first unique");
checkEq(Optional.empty(), Freq.firstUnique("aabb"), "no unique");
checkEq(List.of(3, 1), Freq.duplicates(List.of(3, 1, 3, 2, 1, 3)), "dupes in first-seen order");
checkEq(List.of(), Freq.duplicates(List.of(1, 2)), "no dupes");`, `class Freq {
    static java.util.Map<Character, Long> chars(String s) {
        return s.chars().mapToObj(c -> (char) c).collect(java.util.stream.Collectors.groupingBy(
            java.util.function.Function.identity(), java.util.TreeMap::new, java.util.stream.Collectors.counting()));
    }
    static java.util.Optional<Character> firstUnique(String s) {
        return s.chars().mapToObj(c -> (char) c).collect(java.util.stream.Collectors.groupingBy(
                java.util.function.Function.identity(), java.util.LinkedHashMap::new, java.util.stream.Collectors.counting()))
            .entrySet().stream().filter(e -> e.getValue() == 1).map(java.util.Map.Entry::getKey).findFirst();
    }
    static java.util.List<Integer> duplicates(java.util.List<Integer> xs) {
        return xs.stream().collect(java.util.stream.Collectors.groupingBy(x -> x, java.util.LinkedHashMap::new, java.util.stream.Collectors.counting()))
            .entrySet().stream().filter(e -> e.getValue() > 1).map(java.util.Map.Entry::getKey).toList();
    }
}`],
  ['c', 'Employee report', 'Write `record Emp(String name, String dept, double salary) {}` and `class Report` with `static java.util.Map<String, Double> avgByDept(java.util.List<Emp> es)` (TreeMap), `static java.util.Optional<Double> nthHighestSalary(java.util.List<Emp> es, int n)` (distinct salaries) and `static java.util.Map<String, java.util.List<String>> namesByDept(java.util.List<Emp> es)` (TreeMap, names sorted).', `record Emp(String name, String dept, double salary) {}
class Report {
    static java.util.Map<String, Double> avgByDept(java.util.List<Emp> es) { return new java.util.TreeMap<>(); }
    static java.util.Optional<Double> nthHighestSalary(java.util.List<Emp> es, int n) {
        return es.stream().map(Emp::salary).sorted().skip(n - 1).findFirst();
    }
    static java.util.Map<String, java.util.List<String>> namesByDept(java.util.List<Emp> es) { return new java.util.TreeMap<>(); }
}`, `List<Emp> es = List.of(new Emp("cid", "eng", 120), new Emp("ann", "eng", 120), new Emp("bob", "eng", 90),
    new Emp("eve", "ops", 90), new Emp("dee", "ops", 70));
checkEq("{eng=110.0, ops=80.0}", Report.avgByDept(es).toString(), "averages");
checkEq(Optional.of(90.0), Report.nthHighestSalary(es, 2), "second highest distinct");
checkEq(Optional.of(70.0), Report.nthHighestSalary(es, 3), "third");
checkEq(Optional.empty(), Report.nthHighestSalary(es, 4), "only three distinct");
checkEq("{eng=[ann, bob, cid], ops=[dee, eve]}", Report.namesByDept(es).toString(), "sorted names");`, `record Emp(String name, String dept, double salary) {}
class Report {
    static java.util.Map<String, Double> avgByDept(java.util.List<Emp> es) {
        return es.stream().collect(java.util.stream.Collectors.groupingBy(Emp::dept, java.util.TreeMap::new,
            java.util.stream.Collectors.averagingDouble(Emp::salary)));
    }
    static java.util.Optional<Double> nthHighestSalary(java.util.List<Emp> es, int n) {
        return es.stream().map(Emp::salary).distinct().sorted(java.util.Comparator.reverseOrder()).skip(n - 1).findFirst();
    }
    static java.util.Map<String, java.util.List<String>> namesByDept(java.util.List<Emp> es) {
        return es.stream().sorted(java.util.Comparator.comparing(Emp::name)).collect(java.util.stream.Collectors.groupingBy(
            Emp::dept, java.util.TreeMap::new, java.util.stream.Collectors.mapping(Emp::name, java.util.stream.Collectors.toList())));
    }
}`],
  ['c', 'Words and maps', 'Write `class WM` with `static java.util.Map<String, java.util.List<String>> anagrams(java.util.List<String> ws)` (key = sorted letters, TreeMap, words in input order), `static java.util.LinkedHashMap<String, Integer> byValueDesc(java.util.Map<String, Integer> m)` (ties by key ascending) and `static java.util.List<Long> fib(int n)` (first n Fibonacci numbers from 0).', `class WM {
    static java.util.Map<String, java.util.List<String>> anagrams(java.util.List<String> ws) { return new java.util.TreeMap<>(); }
    static java.util.LinkedHashMap<String, Integer> byValueDesc(java.util.Map<String, Integer> m) { return new java.util.LinkedHashMap<>(m); }
    static java.util.List<Long> fib(int n) { return java.util.List.of(); }
}`, `checkEq("{abt=[bat], aet=[eat, tea, ate], ant=[tan, nat]}", WM.anagrams(List.of("eat", "tea", "tan", "ate", "nat", "bat")).toString(), "anagram groups");
checkEq("{b=7, a=5, c=5, d=1}", WM.byValueDesc(Map.of("a", 5, "b", 7, "c", 5, "d", 1)).toString(), "by value desc, ties by key");
checkEq(List.of(0L, 1L, 1L, 2L, 3L, 5L, 8L), WM.fib(7), "seven fibs");
checkEq(List.of(), WM.fib(0), "none");`, `class WM {
    static String key(String w) {
        char[] cs = w.toCharArray();
        java.util.Arrays.sort(cs);
        return new String(cs);
    }
    static java.util.Map<String, java.util.List<String>> anagrams(java.util.List<String> ws) {
        return ws.stream().collect(java.util.stream.Collectors.groupingBy(WM::key, java.util.TreeMap::new, java.util.stream.Collectors.toList()));
    }
    static java.util.LinkedHashMap<String, Integer> byValueDesc(java.util.Map<String, Integer> m) {
        return m.entrySet().stream()
            .sorted(java.util.Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(java.util.Map.Entry.comparingByKey()))
            .collect(java.util.stream.Collectors.toMap(java.util.Map.Entry::getKey, java.util.Map.Entry::getValue, (a, b) -> a, java.util.LinkedHashMap::new));
    }
    static java.util.List<Long> fib(int n) {
        return java.util.stream.Stream.iterate(new long[] {0, 1}, f -> new long[] {f[1], f[0] + f[1]}).limit(n).map(f -> f[0]).toList();
    }
}`],
],
};
