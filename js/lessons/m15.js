import { lesson } from '../mk.js';
export default {
'stream-pipeline': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Name the three parts of every stream pipeline: a source, zero or more intermediate operations, one terminal operation', 'Create streams from collections, arrays, values, ranges, generators, strings, files and maps', 'Explain laziness: intermediate operations only describe work, the terminal operation runs it', 'Predict the order of side effects: elements flow one at a time through the whole pipeline, and short-circuiting stops early', 'Explain why a stream can be consumed only once and why the source must not be modified while it runs', 'Decide between a stream and a plain loop, and close streams that hold resources'],
  met: ['Stages', 'Elements pulled', 'Terminal ops'],
  boxes: [['src', 'Source', 'db', 'list.stream()'], ['inter', 'Intermediate ops', 'filter', 'filter · map · sorted'], ['term', 'Terminal op', 'play', 'collect · count · forEach'], ['res', 'Result', 'check', 'value, collection or effect']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE PIPELINE, THREE PARTS', c: ['source        words.stream()', 'intermediate  .filter(w -> w.length() > 3).map(String::toUpperCase)', 'terminal      .toList()', 'result        [APPLE, BANANA, KIWI, CHERRY]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Say what you want, not how to loop',
      p: ['Finding the upper-cased names of all customers over 30, sorted, used to take a loop, an `if`, a temporary `ArrayList`, a `Collections.sort` call and a second loop. The intent is buried under the bookkeeping: index variables, mutable accumulators and the order of the statements. Every reader re-runs the loop in their head to see what it produces.',
        'Java 8 added the **Streams API** (`java.util.stream`): `customers.stream().filter(c -> c.age() > 30).map(c -> c.name().toUpperCase()).sorted().toList()`. Each call names one step of the computation. A stream is not a data structure: it stores nothing. It is a **pipeline** that pulls elements from a source, pushes them through operations and produces one result. This lesson covers how that pipeline is built and when it actually runs.'],
      c: ['key', 'A stream is a one-shot pipeline over a source, not a collection: it holds no elements of its own.'], on: ['src', 'inter', 'term'], o: { mem: { hl: [0, 1, 2] } }, note: 'customers.stream().filter(c -> c.age() > 30).map(Customer::name).sorted().toList()', m: ['4', '0', '1'] },
    { tag: 'CONCEPT', n: 'Three parts', h: 'Source, intermediate operations, terminal operation',
      p: ['Every pipeline has exactly three kinds of part. A **source** supplies elements: `list.stream()`, `Arrays.stream(array)`, `Stream.of(…)`. **Intermediate operations** such as `filter`, `map`, `sorted`, `distinct` and `limit` each return a **new `Stream`**, so they chain. A single **terminal operation** such as `toList`, `collect`, `count`, `forEach`, `reduce` or `findFirst` returns something that is not a stream, or nothing at all.',
        'The return type tells you which kind a method is: `Stream<R> map(Function)` is intermediate, `long count()` is terminal. A pipeline with no terminal operation is legal code that does nothing, a classic bug: `list.stream().peek(System.out::println);` compiles and prints nothing. IntelliJ warns about an unused stream result for exactly this reason.'],
      c: ['warn', 'No terminal operation, no work: a pipeline without one silently does nothing.'], on: ['src', 'inter', 'term'], f: [['src', 'inter', 'good', 'elements'], ['inter', 'term', 'good', 'elements'], ['term', 'res', 'good', 'one result']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Stream<R> map(...)   // intermediate: returns a Stream   ·   long count()   // terminal', m: ['3', '0', '1'] },
    { tag: 'CONCEPT', n: 'Sources', h: 'Where streams come from',
      p: ['From a collection: `coll.stream()` (and `map.entrySet().stream()`, since `Map` itself has no `stream()`). From an array: `Arrays.stream(arr)` or `Arrays.stream(arr, from, to)`. From values: `Stream.of(a, b, c)`, `Stream.empty()`, and Java 9’s `Stream.ofNullable(x)` (zero or one element). From ranges: `IntStream.range(0, n)` and `rangeClosed(1, n)`. From text: `"abc".chars()` (an `IntStream`), `str.lines()` (11) and `Pattern.compile(",").splitAsStream(csv)`.',
        'Generators make **infinite** streams: `Stream.iterate(1, x -> x * 2)` and `Stream.generate(Math::random)`. Java 9 added the three-argument `Stream.iterate(seed, hasNext, next)`, a stream version of a `for` loop: `Stream.iterate(1, x -> x <= 100, x -> x * 2)`. I/O gives streams too: `Files.lines(path)`, `Files.list(dir)`, `bufferedReader.lines()`. Finally `Stream.concat(a, b)` and `Stream.builder()` assemble streams by hand.'],
      c: ['tip', 'Infinite sources are fine as long as something downstream (limit, takeWhile, findFirst, anyMatch) stops them.'], on: ['src'], o: { mem: { c: ['list.stream()   map.entrySet().stream()', 'Arrays.stream(arr)   Stream.of(1, 2, 3)   Stream.ofNullable(x)', 'IntStream.range(0, 5)   "abc".chars()   text.lines()', 'Stream.iterate(1, x -> x * 2).limit(6)   Files.lines(path)'], hl: [0, 3] } }, note: 'Stream.iterate(1, x -> x <= 100, x -> x * 2).toList()   // [1, 2, 4, 8, 16, 32, 64]', m: ['1', '∞', '1'], v: 'Java 8 (iterate with predicate, ofNullable: 9)' },
    { tag: 'THEORY', n: 'Laziness', h: 'Theory: intermediate operations only build a recipe',
      p: ['Calling `filter` or `map` executes nothing. Each call creates a new pipeline **stage** object that remembers its operation and a link to the previous stage, so `stream().filter(f).map(g)` is a linked list of three stages: the source, a filter stage and a map stage. No lambda has been called yet, no element has been read. The pipeline is a description of work.',
        'The **terminal** operation starts the engine. It wraps the stages into a chain of `Sink` objects (filter-sink → map-sink → terminal-sink) and asks the source’s `Spliterator` to push each element into the first sink. Laziness is what lets streams fuse many steps into one pass, stop early, and work over infinite sources. It also means a bug in a lambda shows up at the terminal call, not at the line that passed it.'],
      c: ['key', 'Building the pipeline costs a few small objects; all element work happens inside the terminal operation.'], on: ['inter'], dim: ['res'], o: { mem: { c: ['words.stream()          → Head stage (source)', '.filter(...)            → StatelessOp stage, not run', '.map(...)               → StatelessOp stage, not run', '.findFirst()            → builds sinks, pulls elements'], hl: [3] } }, note: 'Stream<String> p = words.stream().filter(...).map(...);   // prints nothing', m: ['3', '0', '0'] },
    { tag: 'THEORY', n: 'Vertical flow', h: 'Theory: each element travels the whole pipeline before the next one starts',
      p: ['A common wrong mental model is “filter runs over all elements, then map runs over the survivors”, like chained loops. Streams do the opposite: element 1 goes through `filter`, then (if it passed) `map`, then reaches the terminal operation; only then is element 2 read. This **vertical** processing (loop fusion) means one pass, no intermediate collections, and constant extra memory for stateless steps.',
        'You can watch it with `peek` or with printing lambdas: for `["apple", "fig", "banana"]` with a printing filter and map, the output interleaves as `filter apple, map apple, filter fig, filter banana, map banana`. Interviewers love this question because it separates people who have used streams from people who understand them. The exception is a **stateful** operation such as `sorted`, covered two steps on.'],
      c: ['key', 'Streams process element by element through all stages, not stage by stage over all elements.'], on: ['src', 'inter', 'term'], f: [['src', 'inter', 'good', 'apple'], ['inter', 'term', 'good', 'APPLE']], o: { mem: { c: ['filter apple → map apple → collect APPLE', 'filter fig   ✗ (dropped)', 'filter banana → map banana → collect BANANA'], hl: [0, 2] } }, note: 'filter apple · map apple · filter fig · filter banana · map banana', m: ['3', '3', '1'] },
    { tag: 'CONCEPT', n: 'Short-circuit', h: 'Short-circuiting operations stop pulling early',
      p: ['Some operations need only part of the input. `findFirst`, `findAny`, `anyMatch`, `allMatch` and `noneMatch` are **short-circuiting terminal** operations: `anyMatch` stops at the first `true`, `allMatch` at the first `false`. `limit(n)` and `takeWhile(p)` are **short-circuiting intermediate** operations: after `n` elements, or the first failing element, they tell the source to stop.',
        'Because elements are pulled one at a time, a short-circuit really saves work: `words.stream().filter(w -> w.length() > 3).map(String::toUpperCase).findFirst()` calls `filter` once and `map` once if the first word qualifies. It is also what makes infinite streams usable: `Stream.iterate(1, x -> x + 1).filter(x -> x % 7 == 0).findFirst()` terminates. Without a short-circuit, the same infinite pipeline with `count()` never returns.'],
      c: ['warn', 'An infinite source with no short-circuiting operation hangs forever (or runs out of memory).'], on: ['inter', 'term'], o: { mem: { c: ['findFirst · findAny · anyMatch · allMatch · noneMatch   (terminal)', 'limit(n) · takeWhile(p)   (intermediate)', 'Stream.iterate(1, x -> x + 1).filter(x -> x % 7 == 0).findFirst() → 7'], hl: [2] } }, note: 'words.stream().filter(...).map(...).findFirst()   // filter 1×, map 1×', m: ['3', '1', '1'] },
    { tag: 'CONCEPT', n: 'Stateful ops', h: 'Stateless vs stateful operations: sorted is a barrier',
      p: ['`filter`, `map`, `flatMap` and `peek` are **stateless**: each element is handled on its own. `distinct`, `sorted`, `limit` and `skip` are **stateful**: they need to remember earlier elements. `distinct` keeps a `HashSet` of what it has seen and still passes elements on immediately. `sorted` cannot emit anything until it has seen **every** element, so it buffers the whole upstream into an array, sorts it, then pushes it downstream.',
        'So `sorted` breaks vertical flow into two phases: everything before it runs for all elements, then everything after it runs. With `peek(before).sorted().forEach(after)` over `c, a, b` you see `before c, before a, before b, after a, after b, after c`. It also costs O(n) memory and makes `sorted()` on an infinite stream hang. Put `filter` and `limit` before `sorted` when the logic allows it.'],
      c: ['tip', 'Filter first, sort last: sorting fewer elements is cheaper, and sorted buffers everything it receives.'], on: ['inter'], bad: ['term'], o: { mem: { c: ['before c · before a · before b   (sorted buffers)', 'after a · after b · after c       (then releases in order)'], hl: [0] } }, note: 'Stream.of("c", "a", "b").peek(before).sorted().forEach(after)', m: ['3', '3', '1'] },
    { tag: 'PROBLEM', n: 'One-shot', h: 'A stream can be consumed only once',
      p: ['Once a terminal operation has run (or even once an intermediate operation has been chained onto a stage), that stream object is spent. Calling a second operation on it throws `IllegalStateException: stream has already been operated upon or closed`. This surprises people who store a stream in a field or a variable and try to use it twice, for example to `count()` and then `collect` the same elements.',
        'The fix is to keep the **source**, not the stream: call `list.stream()` again, or store a `Supplier<Stream<T>>` such as `() -> list.stream().filter(...)` and call `get()` each time. If you need two results from one pass, use one terminal operation that computes both: `collect(Collectors.teeing(...))` (Java 12), `summaryStatistics()`, or collect to a list once and stream that list twice.'],
      c: ['warn', 'Never keep a Stream in a field or reuse a variable: keep the source or a Supplier<Stream<T>>.'], bad: ['term'], o: { mem: { c: ['Stream<String> s = words.stream();', 's.count()   → 5', 's.count()   → IllegalStateException', 'Supplier<Stream<String>> s = words::stream;   s.get().count() twice ✓'], hl: [2] } }, note: 'IllegalStateException: stream has already been operated upon or closed', m: ['1', '5', '2'] },
    { tag: 'PROBLEM', n: 'Non-interference', h: 'Do not modify the source or share state from inside a pipeline',
      p: ['The API requires **non-interference**: the source must not be structurally modified while the pipeline runs. `list.stream().forEach(x -> list.add(x))` throws `ConcurrentModificationException` for an `ArrayList` (its spliterator checks `modCount` at the end). Modifying the source **before** the terminal operation is allowed, because the spliterator binds late: `Stream<String> s = list.stream(); list.add("z"); s.count()` counts `z` too.',
        'Lambdas should also be **stateless** and free of side effects other than the intended output. Adding to an outer `ArrayList` from `forEach` or `map` works by accident in a sequential stream and corrupts data in a parallel one. Collect instead: `.toList()` or `.collect(Collectors.groupingBy(...))`. `peek` exists for debugging, and since Java 9 the stream may skip it entirely when it can compute the result without visiting elements.'],
      c: ['warn', 'Mutating the source or an outer collection from a lambda is a bug waiting for a parallel stream.'], bad: ['src'], o: { mem: { c: ['list.stream().forEach(x -> list.add(x))  → ConcurrentModificationException', 'out.add(x) inside map/forEach           → unsafe if parallel', '.toList() / .collect(...)               → safe accumulation'], hl: [0, 1] } }, note: 'List<String> big = words.stream().filter(w -> w.length() > 3).toList();   // not forEach(out::add)', m: ['3', '5', '1'] },
    { tag: 'CONCEPT', n: 'Terminal ops', h: 'The terminal operations, grouped by what they return',
      p: ['**Collections**: `toList()` (Java 16, unmodifiable), `collect(Collectors.toList()/toSet()/toMap()/groupingBy())`, `toArray(String[]::new)`. **Single values**: `count()`, `min(cmp)` and `max(cmp)` (an `Optional`), `reduce(...)`, `findFirst()`, `findAny()`. **Booleans**: `anyMatch`, `allMatch`, `noneMatch`. **Side effects**: `forEach` and `forEachOrdered`. **Escape hatches**: `iterator()` and `spliterator()`.',
        'Watch the empty-stream rules: `allMatch` on an empty stream is `true` (vacuous truth), `anyMatch` is `false`, `count` is `0`, `max` returns `Optional.empty()`. `forEach` on a parallel stream runs in any order; `forEachOrdered` keeps encounter order. Prefer a result-returning terminal operation over `forEach` with side effects: the result is easier to test and safe to parallelise.'],
      c: ['tip', 'Empty stream: allMatch → true, anyMatch → false, noneMatch → true, max → Optional.empty().'], on: ['term', 'res'], o: { mem: { c: ['toList() · collect(...) · toArray(String[]::new)', 'count() · min/max → Optional · reduce · findFirst', 'anyMatch · allMatch · noneMatch', 'forEach · forEachOrdered · iterator()'], hl: [0, 2] } }, note: 'Stream.<String>empty().allMatch(s -> s.isEmpty())   // true', m: ['1', '0', '15'] },
    { tag: 'THEORY', n: 'Under the hood', h: 'Theory: Spliterator, sinks and stream flags',
      p: ['Every source provides a `Spliterator`, an iterator that can also **split** itself for parallel work and reports characteristics: `SIZED`, `ORDERED`, `DISTINCT`, `SORTED`, `NONNULL`, `IMMUTABLE`. The pipeline turns these into **stream flags** and each stage updates them: `filter` clears `SIZED`, `sorted` sets `SORTED`, `map` clears `SORTED` and `DISTINCT`. The implementation classes are `ReferencePipeline` and its `Head`, `StatelessOp` and `StatefulOp` subclasses.',
        'The flags let the library skip work. `sorted()` on an already `SORTED` stream (a `TreeSet` source) is a no-op; `distinct()` on a `DISTINCT` one too. Since Java 9, `count()` on a `SIZED` pipeline returns the size directly **without running the lambdas**: `List.of(1, 2, 3).stream().peek(System.out::println).count()` prints nothing and returns 3. Add a `filter` and the size is unknown again, so `peek` runs.'],
      c: ['key', 'Do not rely on side effects in a pipeline: the library may legally skip them when the flags give it the answer.'], on: ['src', 'inter'], o: { mem: { c: ['ArrayList spliterator: SIZED | SUBSIZED | ORDERED', 'TreeSet spliterator: SIZED | DISTINCT | SORTED | ORDERED', 'filter clears SIZED · sorted sets SORTED · map clears SORTED, DISTINCT', 'count() on SIZED → no traversal (Java 9+)'], hl: [3] } }, note: 'List.of(1, 2, 3).stream().peek(System.out::println).count()   // prints nothing, returns 3', m: ['2', '0', '1'], v: 'Java 9 (count shortcut)' },
    { tag: 'TRADE-OFF', n: 'Stream or loop', h: 'When a loop is still the better tool',
      p: ['Streams win for **transformations**: filter-map-collect, grouping, counting, joining. The code states the result, not the steps, and parallelism is one call away. Loops win when you need to **break** on a complex condition, mutate several local variables, throw checked exceptions (lambdas cannot throw `IOException` through `Function`), index into two arrays at once, or debug step by step with a simple stack trace.',
        'Performance is rarely the deciding factor. A sequential stream over an `ArrayList` costs a few allocations for the pipeline and is usually within a small factor of a hand loop after JIT inlining; for tiny hot loops over primitives, a `for` loop can be noticeably faster. Boxing is the bigger cost: `Stream<Integer>.reduce(0, Integer::sum)` boxes every value, `IntStream.sum()` does not (lesson 5). Choose for clarity first, then measure.'],
      c: ['tip', 'A stream with nested lambdas, outer mutable state and try/catch inside is a loop in disguise: write the loop.'], on: ['inter'], o: { mem: { c: ['stream: filter/map/group/count/join, parallel-ready', 'loop: break on complex state, checked exceptions, several mutable locals', 'boxing (Stream<Integer>) costs more than the pipeline itself'], hl: [0, 1] } }, note: 'int total = orders.stream().mapToInt(Order::qty).sum();   // no boxing', m: ['3', 'n', '1'] },
    { tag: 'CASE', n: 'Closing streams', h: 'Streams over files must be closed',
      p: ['`BaseStream` extends `AutoCloseable`, but most streams hold no resource and never need closing. Streams from the file system do: `Files.lines(path)`, `Files.list(dir)`, `Files.walk(dir)` and `Files.find` keep an open file handle or directory stream until closed. Forgetting to close them in a server leaks file descriptors until the process hits “Too many open files”.',
        'Use try-with-resources: `try (Stream<String> lines = Files.lines(path)) { return lines.filter(l -> !l.isBlank()).count(); }`. `onClose(Runnable)` registers clean-up actions that run on `close()`, and `flatMap` closes each inner stream it consumes. The terminal operation does **not** close the stream for you: a finished `Files.lines` pipeline still holds its handle until `close()`.'],
      c: ['warn', 'Files.lines / list / walk: always try-with-resources. The terminal operation does not close the stream.'], bad: ['src'], o: { mem: { c: ['try (Stream<String> lines = Files.lines(path)) {', '    return lines.filter(l -> !l.isBlank()).count();', '}   // close() releases the file handle'], hl: [0, 2] } }, note: 'try (Stream<Path> files = Files.list(dir)) { ... }', m: ['2', 'n', '1'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: how a pipeline runs',
      p: ['A pipeline is a source, a chain of intermediate operations that each return a new `Stream`, and one terminal operation. Building it runs nothing. The terminal operation pulls elements one at a time through every stage, stops early for short-circuiting operations, and buffers only at stateful barriers such as `sorted`. A stream object can be used once; keep the source or a `Supplier` instead.',
        'Lambdas must not modify the source and should not mutate outer state: collect results instead. The library may skip side effects when stream flags give it the answer, as `count()` does on sized sources since Java 9. Close streams that hold files. Next: the intermediate operations one by one, from `filter` and `map` to `flatMap`, `mapMulti` and `takeWhile`.'],
      c: ['key', 'Lazy, vertical, one-shot, non-interfering: four words that explain most stream behaviour.'], on: ['src', 'inter', 'term', 'res'], note: 'source → intermediate* → terminal   ·   nothing runs until the terminal op', m: ['3+', 'lazy', '1'],
      table: [['Rule', 'Example'], ['Intermediate ops are lazy', 'stream().map(f)  // f not called'], ['Terminal op runs the pipeline', '.toList() · .count() · .forEach()'], ['Elements flow one at a time', 'filter a, map a, filter b …'], ['sorted buffers everything', 'peek → all, then sorted output'], ['Short-circuit ends early', 'findFirst · anyMatch · limit'], ['Use once', 'second terminal op → IllegalStateException'], ['Close file streams', 'try (var l = Files.lines(p)) { … }']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<String> words = List.of("apple", "fig", "banana", "kiwi", "cherry");

        // 1. Building a pipeline runs nothing
        Stream<String> pipeline = words.stream()
            .filter(w -> { System.out.println("filter " + w); return w.length() > 3; })
            .map(w -> { System.out.println("map " + w); return w.toUpperCase(); });
        System.out.println("pipeline built, nothing ran yet");

        // 2. The terminal op pulls one element at a time and stops early
        System.out.println("first = " + pipeline.findFirst().get());

        // 3. Vertical flow over every element
        List<String> big = words.stream()
            .filter(w -> { System.out.println("  filter " + w); return w.length() > 4; })
            .map(w -> { System.out.println("  map " + w); return w.toUpperCase(); })
            .toList();
        System.out.println("big = " + big);

        // 4. sorted is a barrier
        Stream.of("c", "a", "b")
            .peek(x -> System.out.println("before " + x))
            .sorted()
            .forEach(x -> System.out.println("after " + x));

        // 5. One-shot streams, and the Supplier fix
        Stream<String> once = words.stream();
        System.out.println("count = " + once.count());
        try {
            once.count();
        } catch (IllegalStateException e) {
            System.out.println("again: " + e.getMessage());
        }
        Supplier<Stream<String>> fresh = words::stream;
        System.out.println("supplier: " + fresh.get().count() + " " + fresh.get().count());

        // 6. Sources
        System.out.println(Stream.of(1, 2, 3).map(x -> x * 10).toList());
        System.out.println(Arrays.stream(new int[] {4, 5, 6}).sum());
        System.out.println(Stream.iterate(1, x -> x <= 100, x -> x * 2).toList());
        System.out.println(Stream.iterate(1, x -> x + 1).filter(x -> x % 7 == 0).findFirst().get());
        System.out.println("a-b-c".chars().filter(Character::isLetter).count());

        // 7. The source is never modified
        List<Integer> nums = new ArrayList<>(List.of(3, 1, 2));
        List<Integer> sorted = nums.stream().sorted().toList();
        System.out.println(nums + " " + sorted);

        // 8. Empty-stream rules
        System.out.println(Stream.<String>empty().allMatch(String::isEmpty) + " "
            + Stream.<String>empty().anyMatch(String::isEmpty) + " "
            + Stream.<Integer>empty().max(Integer::compare));
    }
}`, out: `pipeline built, nothing ran yet
filter apple
map apple
first = APPLE
  filter apple
  map apple
  filter fig
  filter banana
  map banana
  filter kiwi
  filter cherry
  map cherry
big = [APPLE, BANANA, CHERRY]
before c
before a
before b
after a
after b
after c
count = 5
again: stream has already been operated upon or closed
supplier: 5 5
[10, 20, 30]
15
[1, 2, 4, 8, 16, 32, 64]
7
3
[3, 1, 2] [1, 2, 3]
true false Optional.empty` },
  quiz: [
    ['When does `words.stream().filter(f).map(g)` call `f`?', ['Immediately, for every element', 'Only when a terminal operation runs', 'When the stream is garbage collected'], 1, 'Intermediate operations are lazy; the terminal operation drives the work.'],
    ['In what order does a stream with filter then map process three elements?', ['All filters, then all maps', 'Element by element: filter 1, map 1, filter 2 …', 'In random order'], 1, 'Sequential streams process each element through the whole pipeline before the next.'],
    ['What happens when you call `count()` twice on the same stream variable?', ['It returns the same number twice', 'The second call returns 0', 'IllegalStateException'], 2, 'A stream can be consumed only once.'],
  ],
  cheat: ['Pipeline = source → intermediate* (return Stream) → exactly one terminal (returns non-Stream).', 'Sources: coll.stream(), Arrays.stream, Stream.of/ofNullable(9)/iterate/generate, IntStream.range, chars(), lines(), Files.lines.', 'Lazy: nothing runs until the terminal op; no terminal op → nothing happens.', 'Vertical: each element passes all stages before the next; sorted() buffers everything (barrier).', 'Short-circuit: findFirst/findAny/anyMatch/allMatch/noneMatch, limit, takeWhile → infinite streams OK.', 'One-shot: reuse → IllegalStateException; keep the source or a Supplier<Stream<T>>.', 'Non-interference: never modify the source or outer collections from lambdas; collect instead.', 'count() on SIZED source skips lambdas (9+); close Files.lines/list/walk with try-with-resources.'],
}),
'stream-operations': lesson({
  min: 24,
  v: 'Java 8',
  learn: ['Use `filter`, `map` and the `mapToInt`/`mapToObj` family to keep and transform elements', 'Flatten nested data with `flatMap`, and know when Java 16’s `mapMulti` is the better choice', 'Remove duplicates with `distinct` and order with `sorted`, knowing what each relies on (`equals`/`hashCode`, `Comparable`)', 'Page through data with `skip` and `limit`, and debug pipelines with `peek`', 'Explain how Java 9’s `takeWhile` and `dropWhile` differ from `filter`, and why they need an ordered stream', 'Combine the operations into a readable pipeline over real domain objects'],
  met: ['In', 'Out', 'Ops'],
  boxes: [['keep', 'Keep / drop', 'filter', 'filter · distinct · limit'], ['shape', 'Transform', 'route', 'map · flatMap · mapMulti'], ['order', 'Order', 'layers', 'sorted · takeWhile'], ['debug', 'Observe', 'eye', 'peek']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ELEMENT COUNTS THROUGH EACH OPERATION', c: ['filter      n → ≤ n', 'map         n → n (one to one)', 'flatMap     n → any (one to many)', 'distinct    n → ≤ n   ·   limit(k) → ≤ k   ·   skip(k) → n − k'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twelve operations cover almost every pipeline',
      p: ['Real pipelines are built from a small vocabulary. Some operations **keep or drop** elements (`filter`, `distinct`, `limit`, `skip`, `takeWhile`, `dropWhile`), some **transform** them (`map`, `flatMap`, `mapMulti`), one **orders** them (`sorted`), and one lets you **look** at them without changing anything (`peek`). Knowing exactly what each does to the element count and the order is what lets you read a pipeline at a glance.',
        'This lesson goes through each intermediate operation: its signature, its cost, its traps and the version that introduced it. `mapMulti` arrived in Java 16, `takeWhile` and `dropWhile` in Java 9; the rest date from Java 8. The running example is a list of orders, each with several product lines, which is the shape where `flatMap` stops being abstract.'],
      c: ['key', 'For every operation ask two questions: how many elements come out, and in what order?'], on: ['keep', 'shape', 'order', 'debug'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'orders.stream().flatMap(o -> o.lines().stream()).map(Line::sku).distinct().sorted().toList()', m: ['n', '?', '12'] },
    { tag: 'CONCEPT', n: 'filter', h: '`filter(Predicate)` keeps the elements that pass',
      p: ['`filter(Predicate<? super T>)` passes an element downstream only when the predicate returns `true`. The order is preserved and the element itself is unchanged, so the type stays `Stream<T>`. Several filters in a row are equivalent to one filter with `&&`: `filter(a).filter(b)` and `filter(x -> a.test(x) && b.test(x))` give the same result, and the first often reads better.',
        'Predicates compose: `filter(isActive.and(isAdult))`, `filter(Predicate.not(String::isBlank))` (Java 11). Keep predicates pure: a filter that also logs, counts or modifies is harder to test and may run a different number of times than you expect (short-circuiting stops it early, and `count()` may skip it). `filter` clears the `SIZED` flag, because the number of survivors is unknown until the stream runs.'],
      c: ['tip', '`Predicate.not(String::isBlank)` reads better than `s -> !s.isBlank()` once you have a method reference.'], on: ['keep'], o: { mem: { c: ['filter(o -> o.total() > 100)', 'filter(Predicate.not(String::isBlank))   (Java 11)', 'filter(a).filter(b)  ≡  filter(a.and(b))'], hl: [0] } }, note: 'orders.stream().filter(o -> o.total() > 100)', m: ['5', '2', '1'] },
    { tag: 'CONCEPT', n: 'map', h: '`map(Function)` turns each element into exactly one new value',
      p: ['`map(Function<? super T, ? extends R>)` returns a `Stream<R>`: one output per input, possibly of a different type. `orders.stream().map(Order::id)` turns `Stream<Order>` into `Stream<String>`. Chained `map` calls each do one step: `.map(String::trim).map(String::toLowerCase)`. The order and the count stay the same, which is why `map` keeps the `SIZED` flag and `count()` can skip it.',
        'To change to a primitive stream use `mapToInt`, `mapToLong` and `mapToDouble` (`orders.stream().mapToInt(Order::qty).sum()`), and go back with `mapToObj` or `boxed()`. A frequent mistake is calling `map` with a function that returns a collection or a stream: `map(o -> o.lines())` gives a `Stream<List<Line>>`, a stream of lists, not of lines. That is the job of `flatMap`.'],
      c: ['warn', '`map(o -> o.lines())` gives Stream<List<Line>>: if you wanted the lines themselves, you need flatMap.'], on: ['shape'], o: { mem: { c: ['Stream<Order> → map(Order::id) → Stream<String>', 'Stream<Order> → mapToInt(Order::qty) → IntStream', 'Stream<Order> → map(Order::lines) → Stream<List<Line>>  (probably not what you want)'], hl: [0, 2] } }, note: 'Stream<String> ids = orders.stream().map(Order::id);', m: ['5', '5', '1'] },
    { tag: 'CONCEPT', n: 'flatMap', h: '`flatMap` maps each element to a stream and splices the streams together',
      p: ['`flatMap(Function<T, Stream<R>>)` calls the function on each element, gets back a stream (of zero, one or many values), and pushes all of that stream’s elements downstream in order. `orders.stream().flatMap(o -> o.lines().stream())` produces every line of every order. It is the stream version of a nested loop: the outer loop over orders, the inner over lines.',
        'Typical uses: flattening `List<List<T>>` with `flatMap(List::stream)`; splitting text, `lines.flatMap(l -> Arrays.stream(l.split(" ")))`; dropping empties, `flatMap(Optional::stream)` (Java 9) keeps only present values; and producing pairs, `a.stream().flatMap(x -> b.stream().map(y -> x + y))`. Returning `Stream.empty()` from the function drops an element, so `flatMap` can filter and map in one step.'],
      c: ['key', 'map: one in, one out. flatMap: one in, a stream out, spliced flat.'], on: ['shape'], f: [['shape', 'keep', 'good', 'lines of all orders']], o: { mem: { c: ['[[a, b], [c], []]', 'flatMap(List::stream)', '[a, b, c]'], hl: [2] } }, note: 'List<String> words = lines.stream().flatMap(l -> Arrays.stream(l.split(" "))).toList();', m: ['3', '3', '1'] },
    { tag: 'THEORY', n: 'flatMap cost', h: 'Theory: each inner stream is a real object, and laziness came late',
      p: ['For every outer element, `flatMap` creates an inner stream, runs it to completion into the downstream sink, then **closes** it (so `flatMap(p -> Files.lines(p))` releases each file). Creating a stream pipeline per element costs a handful of objects; for millions of elements that each map to one or two values, that allocation shows up in profiles.',
        'Before Java 10, `flatMap` also pushed the **whole** inner stream even when downstream wanted to stop: `Stream.of(1).flatMap(x -> Stream.iterate(x, i -> i + 1)).findFirst()` never returned on Java 8, because the infinite inner stream was drained (bug JDK-8075939). Java 10 made `flatMap` respect short-circuiting. If code must run on Java 8, avoid infinite or huge inner streams under `findFirst` or `limit`.'],
      c: ['warn', 'On Java 8, flatMap ignores downstream short-circuiting: an infinite inner stream hangs. Fixed in Java 10.'], on: ['shape'], bad: ['keep'], o: { mem: { c: ['outer element → new inner Stream → drained → closed', 'Java 8: inner stream fully drained even under findFirst', 'Java 10+: inner stream stops when downstream is done'], hl: [1, 2] } }, note: 'Stream.of(1).flatMap(x -> Stream.iterate(x, i -> i + 1)).findFirst()   // hangs on 8, returns 1 on 10+', m: ['1', '∞ / 1', '2'], v: 'Java 10 (lazy flatMap)' },
    { tag: 'CONCEPT', n: 'mapMulti', h: '`mapMulti` (Java 16): push zero or more values into a consumer',
      p: ['`mapMulti(BiConsumer<T, Consumer<R>>)` is `flatMap` without the inner stream. The lambda receives the element and a `Consumer`, and calls `accept` once per output value: `stream.<String>mapMulti((o, out) -> { for (Line l : o.lines()) out.accept(l.sku()); })`. No stream object per element, and ordinary `if`/`for` logic decides what to emit.',
        'Use it when each element produces a **small** number of values, or when deciding what to emit needs imperative code, for example emitting only the elements of a given subtype: `.<Integer>mapMulti((o, out) -> { if (o instanceof Integer i) out.accept(i); })`. The type witness `<String>` before `mapMulti` is usually required, because the compiler cannot infer `R` from a lambda that returns `void`. Use `flatMap` when you already have a stream or collection to hand over.'],
      c: ['tip', 'mapMulti needs a type witness: stream.<R>mapMulti(...); without it R is inferred as Object.'], on: ['shape'], o: { mem: { c: ['flatMap((o) -> o.lines().stream().map(Line::sku))', '<String>mapMulti((o, out) -> o.lines().forEach(l -> out.accept(l.sku())))', 'same result, no inner Stream per order'], hl: [1] } }, note: 'Stream.of(1, "a", 2).<Integer>mapMulti((o, out) -> { if (o instanceof Integer i) out.accept(i); })', m: ['3', '2', '1'], v: 'Java 16' },
    { tag: 'CONCEPT', n: 'distinct', h: '`distinct()` removes duplicates using equals and hashCode',
      p: ['`distinct()` passes an element only the first time an **equal** element is seen, judged by `equals` and `hashCode` (it keeps a `HashSet` internally; a `LinkedHashSet` for ordered parallel streams). On an ordered stream the **first occurrence** survives and the order is kept: `Stream.of(3, 1, 3, 2, 1).distinct()` gives `3, 1, 2`.',
        'It is only as correct as your `equals`: a class that does not override `equals`/`hashCode` is compared by identity, so two `new Point(1, 2)` objects are both kept. Records get value-based `equals` for free. To deduplicate **by a key** (first order per customer), `distinct` cannot help; use `collect(Collectors.toMap(Order::customer, o -> o, (a, b) -> a, LinkedHashMap::new)).values()` or a seen-set filter.'],
      c: ['warn', 'distinct uses equals/hashCode: classes without them are deduplicated by identity, i.e. not at all.'], on: ['keep'], o: { mem: { c: ['3, 1, 3, 2, 1 → distinct → 3, 1, 2', 'class Point (no equals) → duplicates kept', 'record Point(int x, int y) → duplicates removed'], hl: [0] } }, note: 'Stream.of(3, 1, 3, 2, 1).distinct().toList()   // [3, 1, 2]', m: ['5', '3', '1'] },
    { tag: 'CONCEPT', n: 'sorted', h: '`sorted()` and `sorted(Comparator)`',
      p: ['`sorted()` uses natural order and throws `ClassCastException` at run time if the elements are not `Comparable`. `sorted(Comparator)` takes any comparator, usually built with the M14 helpers: `sorted(Comparator.comparing(Order::total).reversed().thenComparing(Order::id))`. For ordered streams the sort is **stable**: equal elements keep their encounter order, so you can sort by a secondary key first and a primary key second.',
        'As the previous lesson showed, `sorted` is a full barrier: it buffers every upstream element, sorts the array (TimSort, O(n log n)) and only then pushes downstream. Two consequences: put `filter` before `sorted` so fewer elements are sorted, and never put `sorted` on an infinite stream before a `limit`. `sorted().findFirst()` is O(n log n) where `min(cmp)` is O(n).'],
      c: ['tip', 'Need only the smallest? min(comparator) is one O(n) pass; sorted().findFirst() sorts everything.'], on: ['order'], o: { mem: { c: ['sorted()                         natural order, Comparable required', 'sorted(Comparator.reverseOrder())', 'sorted(comparing(Order::total).reversed().thenComparing(Order::id))'], hl: [2] } }, note: 'orders.stream().sorted(Comparator.comparing(Order::total).reversed()).toList()', m: ['5', '5', '1'] },
    { tag: 'CONCEPT', n: 'limit & skip', h: '`limit(n)` and `skip(n)`: slicing and paging',
      p: ['`limit(n)` passes at most the first `n` elements and then short-circuits; `skip(n)` discards the first `n` and passes the rest. Together they page through data: page `p` (from 1) of size `s` is `.skip((long) (p - 1) * s).limit(s)`. Both count in **encounter order**, so on a `HashSet` source “the first n” is whatever the set’s iteration order happens to be.',
        'Order of operations matters: `.limit(3).filter(f)` takes three elements and then filters them, while `.filter(f).limit(3)` returns up to three survivors. In a parallel ordered stream, `limit` and `skip` are expensive because threads must agree on which elements are “first”; `unordered()` before them lets any `n` elements through. For paging a database, do it in SQL (`LIMIT/OFFSET`), not by streaming the whole table.'],
      c: ['warn', 'filter then limit is not limit then filter: the first returns n survivors, the second filters n elements.'], on: ['keep'], o: { mem: { c: ['1..10 → skip(3) → 4..10 → limit(3) → 4, 5, 6', 'page 2, size 3 = skip(3).limit(3)', 'limit(3).filter(even) ≠ filter(even).limit(3)'], hl: [0, 2] } }, note: 'IntStream.rangeClosed(1, 10).skip(3).limit(3)   // 4 5 6', m: ['10', '3', '2'] },
    { tag: 'CONCEPT', n: 'takeWhile', h: '`takeWhile` and `dropWhile` (Java 9): stop or start at the first failure',
      p: ['`takeWhile(p)` passes elements **while** the predicate holds and stops at the first element that fails, never looking further. `dropWhile(p)` does the opposite: it discards elements while the predicate holds and passes the first failing element and **everything after it**, unchecked. On `1, 2, 3, 10, 4, 5` with `x < 5`, `takeWhile` gives `1, 2, 3`, `dropWhile` gives `10, 4, 5`, and `filter` gives `1, 2, 3, 4`.',
        'They shine on **sorted** or naturally ordered data: lines of a log until the first error, prices until one exceeds a budget, an infinite `iterate` until a condition. `takeWhile` short-circuits, so `Stream.iterate(1, x -> x * 2).takeWhile(x -> x < 1000)` terminates. Unlike `filter`, they are stateful: the result depends on the position of the first failure, not only on each element.'],
      c: ['key', 'takeWhile stops at the first failure; filter checks every element. On unsorted data they give different answers.'], on: ['order', 'keep'], o: { mem: { c: ['1, 2, 3, 10, 4, 5   with x < 5', 'takeWhile → 1, 2, 3', 'dropWhile → 10, 4, 5', 'filter    → 1, 2, 3, 4'], hl: [1, 2] } }, note: 'Stream.of(1, 2, 3, 10, 4, 5).takeWhile(x -> x < 5).toList()   // [1, 2, 3]', m: ['6', '3', '1'], v: 'Java 9' },
    { tag: 'PROBLEM', n: 'Unordered trap', h: 'takeWhile, limit and skip on unordered sources are not deterministic',
      p: ['A `HashSet` stream has no encounter order. `set.stream().takeWhile(x -> x < 5)` returns “some subset”: the specification allows any prefix of whatever order the set produces, and that order depends on hash codes, capacity and insertion history. The same is true of `limit`, `skip`, `findFirst` and `dropWhile`. The program may pass every test and then behave differently after an unrelated change resizes the set.',
        'The rule: use order-sensitive operations only on ordered sources (`List`, arrays, `TreeSet`, `LinkedHashSet`, `iterate`, ranges) or after `sorted()`. If you actually mean “every element below 5”, the operation is `filter`. Code reviews catch this most often as `takeWhile` used as a faster `filter` on unsorted data, where it silently drops valid elements after the first failure.'],
      c: ['warn', 'takeWhile/limit/skip/findFirst on a HashSet or HashMap stream: the result depends on hash order.'], bad: ['order'], o: { mem: { c: ['Set.of(...).stream().takeWhile(x -> x < 5)   → unspecified subset', 'List / TreeSet / sorted() → deterministic', 'meant “all below 5”? → filter'], hl: [0] } }, note: 'new TreeSet<>(set).stream().takeWhile(x -> x < 5)   // deterministic', m: ['?', '?', '1'] },
    { tag: 'CONCEPT', n: 'peek', h: '`peek(Consumer)` is for looking, not for doing',
      p: ['`peek` calls a consumer on each element as it flows past and passes the element on unchanged. Its documented purpose is debugging: `.peek(x -> System.out.println("after filter: " + x))` between stages shows what reaches that point and in what order. Remove it before committing, or use a logger at debug level.',
        'Do not put business logic in `peek`. It may not run at all (`count()` on a sized pipeline, Java 9+), it runs only for elements that reach it (short-circuiting stops early), and in parallel streams it runs on several threads at once. Mutating elements inside `peek`, such as `peek(o -> o.setStatus(SHIPPED))`, works today and breaks the day someone changes the terminal operation. Use `forEach` after collecting, or a plain loop.'],
      c: ['warn', 'peek may be skipped or run partially: never rely on it for side effects that matter.'], on: ['debug'], o: { mem: { c: ['.filter(...).peek(x -> log.debug("kept {}", x)).map(...)', 'count() may skip peek entirely (9+)', 'peek(o -> o.setStatus(...))   ✗ business logic'], hl: [0, 2] } }, note: '.peek(x -> System.out.println("after filter: " + x))', m: ['n', 'n', '1'] },
    { tag: 'CASE', n: 'Orders', h: 'Case: from orders to a sorted list of distinct SKUs',
      p: ['Given `record Line(String sku, int qty)` and `record Order(String id, String customer, List<Line> lines)`, the question “which distinct products did we sell in large orders, alphabetically?” becomes: `orders.stream().filter(o -> o.lines().size() >= 2).flatMap(o -> o.lines().stream()).map(Line::sku).distinct().sorted().toList()`. Each line of the pipeline answers one part of the question.',
        'Reading it top to bottom: keep orders with at least two lines, expand to lines, project to the SKU, deduplicate, sort, collect. The same code as loops needs a nested `for`, a `TreeSet` or a `Set` plus a sort, and an `if`. The pipeline also makes refactors obvious: to count instead of list, change only the last call to `.count()`; to keep the top three, add `.limit(3)` after `sorted`.'],
      c: ['tip', 'Write one operation per line: diffs stay small and each line reads as one clause of the question.'], on: ['keep', 'shape', 'order'], f: [['keep', 'shape', 'good', 'big orders'], ['shape', 'order', 'good', 'SKUs']], o: { mem: { c: ['filter(o -> o.lines().size() >= 2)', 'flatMap(o -> o.lines().stream()).map(Line::sku)', 'distinct().sorted().toList()'], hl: [1] } }, note: 'orders.stream().filter(big).flatMap(o -> o.lines().stream()).map(Line::sku).distinct().sorted().toList()', m: ['3', '4', '6'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: what each operation does to count and order',
      p: ['Keep/drop: `filter` (any count, order kept), `distinct` (first occurrence, by `equals`/`hashCode`), `limit`/`skip` (by encounter order), `takeWhile`/`dropWhile` (Java 9, stop or start at the first failure). Transform: `map` (one to one, `mapToInt` for primitives), `flatMap` (one to many, lazy since Java 10), `mapMulti` (Java 16, push into a consumer, needs a type witness).',
        'Order: `sorted` (natural or comparator, stable, a full barrier). Observe: `peek`, for debugging only. Order-sensitive operations need an ordered source. Next lesson: the terminal operations that turn a stream back into a value, `reduce` and `collect`, including the identity and combiner rules that make them safe in parallel.'],
      c: ['key', 'map is 1→1, flatMap is 1→n, filter is 1→0/1, and only order-sensitive ops care where an element sits.'], on: ['keep', 'shape', 'order', 'debug'], note: 'filter · map · flatMap · mapMulti · distinct · sorted · peek · limit · skip · takeWhile · dropWhile', m: ['n', '?', '11'],
      table: [['Operation', 'Effect'], ['filter(p)', 'keeps matches, n → ≤ n'], ['map(f) / mapToInt', 'one to one, may change type'], ['flatMap(f)', 'one to many, splices streams'], ['mapMulti (16)', 'push 0..n values, no inner stream'], ['distinct()', 'first occurrence by equals/hashCode'], ['sorted(cmp)', 'stable, buffers everything'], ['limit / skip', 'slice by encounter order'], ['takeWhile / dropWhile (9)', 'stop / start at first failure']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Line(String sku, int qty) {}
record Order(String id, String customer, List<Line> lines) {}

public class Main {
    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("o1", "ann", List.of(new Line("pen", 2), new Line("ink", 1))),
            new Order("o2", "bob", List.of(new Line("pad", 5))),
            new Order("o3", "ann", List.of(new Line("ink", 3), new Line("cap", 1), new Line("pen", 1))));

        // filter + map
        System.out.println(orders.stream().filter(o -> o.lines().size() >= 2).map(Order::id).toList());

        // map gives a stream of lists, flatMap gives the lines
        System.out.println(orders.stream().map(Order::lines).count() + " lists, "
            + orders.stream().flatMap(o -> o.lines().stream()).count() + " lines");

        // the case: distinct SKUs in big orders, sorted
        System.out.println(orders.stream()
            .filter(o -> o.lines().size() >= 2)
            .flatMap(o -> o.lines().stream())
            .map(Line::sku)
            .distinct()
            .sorted()
            .toList());

        // mapMulti (Java 16) with a type witness
        List<String> skus = orders.stream()
            .<String>mapMulti((o, out) -> { for (Line l : o.lines()) if (l.qty() > 1) out.accept(l.sku()); })
            .toList();
        System.out.println("qty > 1: " + skus);
        System.out.println(Stream.of(1, "a", 2, 3.0).<Integer>mapMulti((x, out) -> { if (x instanceof Integer i) out.accept(i); }).toList());

        // flatMap(Optional::stream) drops empties
        System.out.println(Stream.of(Optional.of("x"), Optional.<String>empty(), Optional.of("y")).flatMap(Optional::stream).toList());

        // distinct keeps first occurrence
        System.out.println(Stream.of(3, 1, 3, 2, 1).distinct().toList());

        // sorted with a comparator chain (stable)
        System.out.println(orders.stream()
            .sorted(Comparator.comparing(Order::customer).thenComparing(o -> -o.lines().size()))
            .map(Order::id).toList());

        // limit and skip: page 2 of size 3
        System.out.println(IntStream.rangeClosed(1, 10).skip(3).limit(3).boxed().toList());
        System.out.println(IntStream.rangeClosed(1, 10).limit(3).filter(x -> x % 2 == 0).boxed().toList() + " vs "
            + IntStream.rangeClosed(1, 10).filter(x -> x % 2 == 0).limit(3).boxed().toList());

        // takeWhile / dropWhile / filter
        List<Integer> data = List.of(1, 2, 3, 10, 4, 5);
        System.out.println(data.stream().takeWhile(x -> x < 5).toList() + " "
            + data.stream().dropWhile(x -> x < 5).toList() + " "
            + data.stream().filter(x -> x < 5).toList());
        System.out.println(Stream.iterate(1, x -> x * 2).takeWhile(x -> x < 1000).count());

        // peek for debugging
        List<String> up = Stream.of("a", "bb", "ccc")
            .filter(s -> s.length() > 1)
            .peek(s -> System.out.println("  kept " + s))
            .map(String::toUpperCase)
            .toList();
        System.out.println(up);
    }
}`, out: `[o1, o3]
3 lists, 6 lines
[cap, ink, pen]
qty > 1: [pen, pad, ink]
[1, 2]
[x, y]
[3, 1, 2]
[o3, o1, o2]
[4, 5, 6]
[2] vs [2, 4, 6]
[1, 2, 3] [10, 4, 5] [1, 2, 3, 4]
10
  kept bb
  kept ccc
[BB, CCC]` },
  quiz: [
    ['What does `map(o -> o.lines())` produce from a `Stream<Order>`?', ['A Stream<Line>', 'A Stream<List<Line>>', 'A List<Line>'], 1, 'map is one-to-one; flatMap is needed to splice the lists.'],
    ['`Stream.of(1, 2, 3, 10, 4).takeWhile(x -> x < 5)` gives…', ['[1, 2, 3, 4]', '[1, 2, 3]', '[10]'], 1, 'takeWhile stops at the first failing element.'],
    ['How does `distinct()` decide two elements are duplicates?', ['==', 'equals and hashCode', 'compareTo'], 1, 'It keeps a hash set of seen elements.'],
  ],
  cheat: ['filter(p): keep matches; Predicate.not(...) (11); filter(a).filter(b) ≡ filter(a.and(b)).', 'map(f): 1 → 1, may change type; mapToInt/Long/Double → primitive stream; mapToObj/boxed back.', 'flatMap(f): 1 → stream, spliced; flatMap(List::stream), flatMap(Optional::stream) (9); lazy since Java 10.', 'mapMulti (16): (x, out) -> out.accept(...) 0..n times; needs stream.<R>mapMulti; no inner Stream objects.', 'distinct(): equals/hashCode, first occurrence kept; dedupe by key → toMap(key, x -> x, (a, b) -> a, LinkedHashMap::new).', 'sorted()/sorted(cmp): stable, full barrier; min/max instead of sorted().findFirst().', 'limit/skip: paging skip((p-1)*s).limit(s); filter-then-limit ≠ limit-then-filter.', 'takeWhile/dropWhile (9): stop/start at first failure; only on ordered sources. peek = debugging only.'],
}),
'reduce-collect': lesson({
  min: 24,
  v: 'Java 8',
  learn: ['Use the three forms of `reduce` and say what each returns on an empty stream', 'State the identity and associativity rules, and show how breaking them corrupts parallel results', 'Explain why mutable accumulation belongs in `collect`, not `reduce`', 'Describe the `Collector` interface: supplier, accumulator, combiner, finisher and characteristics', 'Choose between `Stream.toList()` (16), `Collectors.toList()` and `toUnmodifiableList()` (10) by mutability and null handling', 'Write a custom collector with `Collector.of`'],
  met: ['Elements', 'Partial results', 'Result'],
  boxes: [['acc', 'Accumulator', 'gear', '(r, x) → r'], ['id', 'Identity', 'key', '0 for +, 1 for ×'], ['comb', 'Combiner', 'layers', 'merge partial results'], ['fin', 'Finisher', 'check', 'container → result']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REDUCE VS COLLECT', c: ['reduce(0, Integer::sum)            immutable values, new result each step', 'collect(StringBuilder::new, StringBuilder::append, StringBuilder::append)', 'collect(Collectors.toList())        mutable container filled in place', 'toList()                           Java 16, unmodifiable'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Many elements in, one result out',
      p: ['Every pipeline ends by folding its elements into a single result: a sum, a maximum, a string, a list, a map. Java offers two families of terminal operation for this. **`reduce`** combines immutable values pairwise, `((1 + 2) + 3) + 4`, producing a new value at each step. **`collect`** performs a **mutable reduction**: it creates a container (a list, a `StringBuilder`, a map) and adds elements to it in place.',
        'Both are designed to work unchanged in parallel, which is why their signatures carry extra pieces: an **identity** value, a **combiner** that merges partial results from different threads, and, for collectors, a **finisher**. Get those pieces wrong and the sequential version still works while the parallel one silently returns garbage. This lesson covers the forms, the rules, and the collector machinery that the next lesson builds on.'],
      c: ['key', 'reduce: combine immutable values. collect: fill a mutable container. Both must be parallel-safe by design.'], on: ['acc', 'comb'], o: { mem: { hl: [0, 2] } }, note: 'int sum = nums.stream().reduce(0, Integer::sum);   List<String> l = names.stream().collect(Collectors.toList());', m: ['n', '1', '1'] },
    { tag: 'CONCEPT', n: 'reduce(id, op)', h: '`reduce(identity, accumulator)` always returns a value',
      p: ['`T reduce(T identity, BinaryOperator<T> accumulator)` starts from the identity and folds each element in: `Stream.of(1, 2, 3, 4).reduce(0, Integer::sum)` computes `((((0 + 1) + 2) + 3) + 4) = 10`. On an empty stream it returns the identity, so the result is never missing. Products use identity `1`, string concatenation `""`, maximum `Integer.MIN_VALUE`.',
        'The accumulator is a `BinaryOperator<T>`: both inputs and the result have the element type. That is the limitation of this form: you cannot reduce `Stream<Order>` to an `int` total directly. You either `map` first (`orders.stream().map(Order::total).reduce(0, Integer::sum)`), or better use the primitive stream, `mapToInt(Order::total).sum()`, which also avoids boxing every partial sum.'],
      c: ['tip', 'For sums, counts, min and max prefer sum(), count(), min(), max(): clearer and unboxed.'], on: ['acc', 'id'], f: [['id', 'acc', 'good', 'start value']], o: { mem: { c: ['0 + 1 = 1', '1 + 2 = 3', '3 + 3 = 6', '6 + 4 = 10'], hl: [3] } }, note: 'Stream.of(1, 2, 3, 4).reduce(0, Integer::sum)   // 10', m: ['4', '4', '10'] },
    { tag: 'THEORY', n: 'Identity rules', h: 'Theory: the identity must be neutral and the operator associative',
      p: ['In a parallel stream the source is split into chunks, **each chunk starts from the identity**, and the partial results are then combined with the same operator. So the identity must satisfy `op(identity, x) == x` for every `x`, and the operator must be **associative**: `(a op b) op c == a op (b op c)`. Addition, multiplication, `max`, `min` and string concatenation qualify. Subtraction and averaging do not.',
        'Break the rules and sequential results look fine while parallel ones change. `reduce(10, Integer::sum)` over `1, 2, 3, 4` gives 20 sequentially but 50 when split into four chunks, because the 10 is added once per chunk. `reduce(0, (a, b) -> a - b)` gives −10 sequentially and something else in parallel. The API cannot check these properties: they are the caller’s contract.'],
      c: ['warn', 'A non-neutral identity or a non-associative operator gives different answers sequentially and in parallel.'], on: ['id', 'comb'], bad: ['acc'], o: { mem: { c: ['sequential: 10 + 1 + 2 + 3 + 4 = 20', 'parallel: (10+1) + (10+2) + (10+3) + (10+4) = 50', 'subtraction: (1 − 2) − 3 ≠ 1 − (2 − 3)'], hl: [1, 2] } }, note: 'Stream.of(1, 2, 3, 4).parallel().reduce(10, Integer::sum)   // not 20', m: ['4', '4', '50?'] },
    { tag: 'CONCEPT', n: 'reduce(op)', h: '`reduce(accumulator)` returns an Optional',
      p: ['Without an identity, `Optional<T> reduce(BinaryOperator<T> accumulator)` uses the first element as the starting value. On an empty stream there is nothing to return, so the result is `Optional.empty()`. `Stream.of(3, 9, 4).reduce(Integer::max)` is `Optional[9]`; `Stream.<Integer>empty().reduce(Integer::max)` is `Optional.empty`.',
        'Use this form when no natural identity exists, such as the longest string (`reduce((a, b) -> a.length() >= b.length() ? a : b)`) or a union of shapes. For maximum and minimum the dedicated `max(comparator)` and `min(comparator)` say the same thing more clearly. Unwrap the result deliberately with `orElse`, `orElseThrow` or `ifPresent` (lesson 8 covers `Optional`); calling `get()` on it is the bug this form was designed to prevent.'],
      c: ['key', 'No identity → Optional result, because an empty stream has no answer.'], on: ['acc'], dim: ['id'], o: { mem: { c: ['reduce(Integer::max) on [3, 9, 4] → Optional[9]', 'reduce(Integer::max) on [] → Optional.empty', 'reduce(0, Integer::sum) on [] → 0'], hl: [1] } }, note: 'Optional<String> longest = words.stream().reduce((a, b) -> a.length() >= b.length() ? a : b);', m: ['3', '2', 'Optional'] },
    { tag: 'CONCEPT', n: 'Three-arg reduce', h: '`reduce(identity, accumulator, combiner)` changes the result type',
      p: ['`<U> U reduce(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner)` folds elements of type `T` into a result of type `U`. To total string lengths: `words.stream().reduce(0, (sum, w) -> sum + w.length(), Integer::sum)`. The accumulator adds one element to a partial result; the combiner adds two partial results together, and only parallel streams call it.',
        'Because sequential streams never call the combiner, a wrong combiner hides until someone adds `.parallel()`. The combiner must be compatible with the accumulator: `combiner(u, accumulator(identity, t)) == accumulator(u, t)`. In practice this form is rarely the clearest choice: `mapToInt(String::length).sum()` says the same thing. It matters mostly for understanding how collectors and parallel reductions work.'],
      c: ['warn', 'Sequential streams never call the combiner, so tests pass with a broken one until the stream goes parallel.'], on: ['acc', 'comb', 'id'], f: [['acc', 'comb', 'good', 'partials']], o: { mem: { c: ['accumulator: (Integer sum, String w) → sum + w.length()', 'combiner:    (Integer a, Integer b) → a + b   (parallel only)', 'same as mapToInt(String::length).sum()'], hl: [0, 1] } }, note: 'int letters = words.stream().reduce(0, (sum, w) -> sum + w.length(), Integer::sum);', m: ['5', '2', '24'] },
    { tag: 'PROBLEM', n: 'Mutable reduce', h: 'Accumulating into a list with reduce is a bug',
      p: ['A tempting shortcut: `stream.reduce(new ArrayList<>(), (list, x) -> { list.add(x); return list; }, (a, b) -> { a.addAll(b); return a; })`. Sequentially it works. In parallel every chunk receives the **same** identity object, so several threads call `add` on one `ArrayList` at once, the combiner then adds the list to itself, and the result has duplicates, missing elements or an `ArrayIndexOutOfBoundsException`.',
        'The identity of `reduce` must be a value that can be shared, never a container to fill. Mutable accumulation is exactly what `collect` exists for: it calls a **supplier** to get a fresh container per chunk, so threads never share one. The rule of thumb: if your accumulator returns the same object it received after modifying it, you need `collect`.'],
      c: ['warn', 'reduce with a mutable identity shares one container across threads: use collect.'], bad: ['id', 'acc'], o: { mem: { c: ['reduce(new ArrayList<>(), add, addAll)   one list shared by all chunks', 'parallel → duplicates, lost elements, AIOOBE', 'collect(ArrayList::new, ArrayList::add, ArrayList::addAll)   one list per chunk'], hl: [0, 1] } }, note: 'collect(ArrayList::new, ArrayList::add, ArrayList::addAll)   // not reduce', m: ['n', '1 shared', '✗'] },
    { tag: 'CONCEPT', n: 'collect(3)', h: '`collect(supplier, accumulator, combiner)`: mutable reduction',
      p: ['`<R> R collect(Supplier<R> supplier, BiConsumer<R, ? super T> accumulator, BiConsumer<R, R> combiner)` creates a container with the supplier, adds each element with the accumulator (which returns nothing, it mutates), and in parallel merges containers with the combiner. Joining characters: `chars.collect(StringBuilder::new, StringBuilder::append, StringBuilder::append)`. Into a `TreeSet`: `collect(TreeSet::new, TreeSet::add, TreeSet::addAll)`.',
        'Each parallel chunk calls the supplier, so each thread fills its own container and only the combiner sees two of them. This is what makes `collect` safe for `ArrayList`, `HashMap` or `StringBuilder`, none of which is thread-safe. The three-function form is the low-level API; the usual entry point is `collect(Collector)`, which packages the functions into one reusable object.'],
      c: ['key', 'collect: a new container per chunk from the supplier, filled in place, merged by the combiner.'], on: ['acc', 'comb'], f: [['acc', 'comb', 'good', 'containers']], o: { mem: { c: ['supplier:    StringBuilder::new', 'accumulator: StringBuilder::append   (mutates)', 'combiner:    StringBuilder::append   (merges two builders)'], hl: [0] } }, note: 'String s = Stream.of("a", "b", "c").collect(StringBuilder::new, StringBuilder::append, StringBuilder::append).toString();', m: ['3', '1/chunk', '"abc"'] },
    { tag: 'THEORY', n: 'Collector', h: 'Theory: a Collector is four functions and a set of characteristics',
      p: ['`Collector<T, A, R>` bundles a `supplier()` that creates the mutable container of type `A`, an `accumulator()` that adds a `T`, a `combiner()` that merges two containers, and a `finisher()` that turns the container into the result `R`. `Collectors.joining()` uses a `StringBuilder` as `A` and `toString` as the finisher; `Collectors.counting()` accumulates into a long and finishes to `Long`.',
        '`characteristics()` returns hints: **IDENTITY_FINISH** (the container is the result, skip the finisher, as in `toList()`), **UNORDERED** (encounter order does not matter, as in `toSet()`), and **CONCURRENT** (one container may be shared by threads, as in `groupingByConcurrent`). The stream uses them to optimise. Because a collector is an object, collectors nest: `groupingBy(f, counting())` passes one collector into another, the subject of lesson 4.'],
      c: ['key', 'Collector<T, A, R>: T elements in, A mutable container, R result out.'], on: ['acc', 'comb', 'fin'], f: [['comb', 'fin', 'good', 'container']], o: { mem: { c: ['supplier()     → A            new StringBuilder()', 'accumulator()  → (A, T) → void', 'combiner()     → (A, A) → A', 'finisher()     → A → R        toString()'], hl: [3] } }, note: 'Collector<CharSequence, ?, String> j = Collectors.joining(", ", "[", "]");', m: ['n', 'A', 'R'] },
    { tag: 'CONCEPT', n: 'Collectors', h: 'The everyday collectors',
      p: ['Containers: `toList()`, `toSet()`, `toCollection(TreeSet::new)` (any collection you choose), `toMap(k, v)` (lesson 4). Strings: `joining()`, `joining(", ")`, `joining(", ", "[", "]")`, which only accept `CharSequence` elements, so `map(String::valueOf)` first. Numbers: `counting()` (a `Long`), `summingInt`, `averagingDouble` (a `Double`, 0.0 when empty), `summarizingInt` (count, sum, min, max, average at once).',
        'Comparisons: `minBy(cmp)` and `maxBy(cmp)` return `Optional`. Adapters: `mapping(f, downstream)`, `filtering(p, downstream)` (9), `flatMapping` (9) and `collectingAndThen(downstream, finisher)`, for example `collectingAndThen(toList(), Collections::unmodifiableList)`. On their own most of these duplicate stream methods (`count()`, `max()`); they become essential as downstream collectors inside `groupingBy`.'],
      c: ['tip', 'joining needs CharSequence elements: map(String::valueOf) before joining numbers.'], on: ['fin'], o: { mem: { c: ['toList · toSet · toCollection(TreeSet::new) · toMap', 'joining(", ", "[", "]")', 'counting · summingInt · averagingDouble · summarizingInt', 'minBy · maxBy · mapping · filtering · collectingAndThen'], hl: [1] } }, note: 'Stream.of(1, 2, 3).map(String::valueOf).collect(Collectors.joining(", ", "[", "]"))   // [1, 2, 3]', m: ['3', '1', '"[1, 2, 3]"'] },
    { tag: 'VERSION', n: 'toList (16)', h: 'Three ways to get a list, and they are not the same',
      p: ['`collect(Collectors.toList())` (Java 8) returns an `ArrayList` in practice, but the specification promises nothing about its type or mutability; it accepts `null` elements. `collect(Collectors.toUnmodifiableList())` (Java 10) returns an unmodifiable list and throws `NullPointerException` on a `null` element. `stream.toList()` (Java 16) returns an unmodifiable list that **allows** `null` elements.',
        'For new code, `toList()` is shorter and signals that the result should not be modified. The migration trap: code that did `List<String> l = s.collect(Collectors.toList()); l.add(x);` throws `UnsupportedOperationException` after a mechanical switch to `toList()`. When you need a mutable result, say so: `collect(Collectors.toCollection(ArrayList::new))`.'],
      c: ['warn', 'Replacing collect(toList()) with toList() breaks code that later calls add or sort on the result.'], on: ['fin'], o: { mem: { c: ['collect(Collectors.toList())          mutable in practice, nulls OK  (8)', 'collect(Collectors.toUnmodifiableList())  unmodifiable, nulls → NPE  (10)', 'toList()                              unmodifiable, nulls OK  (16)', 'collect(toCollection(ArrayList::new))  guaranteed mutable'], hl: [2] } }, note: 'List<String> l = stream.toList();   l.add("x");   // UnsupportedOperationException', m: ['3', '1', 'List'], v: 'Java 16', table: [['Call', 'Mutable', 'null elements'], ['collect(toList()) (8)', 'unspecified (ArrayList today)', 'allowed'], ['collect(toUnmodifiableList()) (10)', 'no', 'NPE'], ['toList() (16)', 'no', 'allowed'], ['collect(toCollection(ArrayList::new))', 'yes', 'allowed']] },
    { tag: 'CONCEPT', n: 'toArray', h: '`toArray()` and `toArray(String[]::new)`',
      p: ['`toArray()` with no argument returns an `Object[]`, which you cannot cast to `String[]` (a `ClassCastException`, because the array object really is an `Object[]`). Pass an array generator to get the right type: `stream.toArray(String[]::new)`, where `String[]::new` is an `IntFunction<String[]>` called with the final size.',
        'Primitive streams have their own `toArray()` returning `int[]`, `long[]` or `double[]` directly, the usual way to build a primitive array from a computation: `IntStream.rangeClosed(1, 5).map(x -> x * x).toArray()`. Going from a `List<Integer>` to an `int[]` is `list.stream().mapToInt(Integer::intValue).toArray()`, a frequent coding-round need.'],
      c: ['warn', '(String[]) stream.toArray() throws ClassCastException: pass String[]::new instead.'], on: ['fin'], o: { mem: { c: ['Object[] a = s.toArray()', 'String[] b = s.toArray(String[]::new)', 'int[] c = list.stream().mapToInt(Integer::intValue).toArray()'], hl: [1, 2] } }, note: 'String[] names = people.stream().map(Person::name).toArray(String[]::new);', m: ['n', '0', 'array'] },
    { tag: 'CASE', n: 'Custom collector', h: 'Case: writing a collector with Collector.of',
      p: ['`Collector.of(supplier, accumulator, combiner, finisher, characteristics...)` builds a collector from four lambdas. A collector that returns the two largest numbers: the container is a small `int[2]`-like holder or a `PriorityQueue`, the accumulator offers each element and drops the smallest when the queue exceeds two, the combiner merges two queues, and the finisher sorts what is left into a list.',
        'Once written it is reusable like any built-in: `stream.collect(topTwo())`, and nestable as a downstream collector: `groupingBy(Order::customer, mapping(Order::total, topTwo()))`. The same pattern implements a median, a histogram or a “first n per key” collector. Writing one is a good interview exercise because it forces you to explain each of the four functions and why the combiner exists.'],
      c: ['tip', 'A custom collector is four small lambdas; once written, it nests under groupingBy like any built-in.'], on: ['acc', 'comb', 'fin'], o: { mem: { c: ['supplier:    PriorityQueue::new', 'accumulator: (q, x) -> { q.add(x); if (q.size() > 2) q.poll(); }', 'combiner:    (a, b) -> { b.forEach(...); return a; }', 'finisher:    q -> sorted list, largest first'], hl: [1, 3] } }, note: 'Collector<Integer, ?, List<Integer>> top2 = Collector.of(PriorityQueue::new, acc, comb, fin);', m: ['6', '2', '[9, 7]'] },
    { tag: 'TRADE-OFF', n: 'Which one', h: 'Specialised method, reduce, or collect?',
      p: ['First choice: a **specialised** terminal operation that names the intent: `count()`, `sum()`, `max(cmp)`, `anyMatch`, `toList()`. Second: `reduce` for a genuine fold of immutable values with a clear identity and an associative operator, such as combining `BigDecimal` amounts with `reduce(BigDecimal.ZERO, BigDecimal::add)` or composing functions. Third: `collect` with a built-in collector whenever the result is a collection, map, string or statistic.',
        'Avoid `reduce` with string concatenation over many elements: each step creates a new `String`, O(n²) characters copied; `joining` uses one `StringBuilder`. Avoid `reduce` with any mutable identity. And avoid `forEach` plus an outer list: it is `collect` written unsafely. If none of the built-ins fit, a custom collector beats an unreadable three-argument `reduce`.'],
      c: ['key', 'Specialised op first, reduce for immutable folds, collect for containers, never forEach + outer list.'], on: ['acc', 'fin'], o: { mem: { c: ['count() · sum() · max() · toList()           say what you mean', 'reduce(BigDecimal.ZERO, BigDecimal::add)    immutable fold', 'collect(joining()) not reduce("", String::concat)   O(n) vs O(n²)'], hl: [2] } }, note: 'BigDecimal total = prices.stream().reduce(BigDecimal.ZERO, BigDecimal::add);', m: ['n', '-', '1'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: folding a stream into one result',
      p: ['`reduce(identity, op)` returns a value (the identity when empty); `reduce(op)` returns an `Optional`; `reduce(identity, accumulator, combiner)` changes the type, and only parallel streams call the combiner. The identity must be neutral and the operator associative, or parallel results differ. Never reduce into a mutable container.',
        '`collect` is mutable reduction: supplier, accumulator, combiner, plus a finisher and characteristics when packaged as a `Collector`. Pick `toList()` (16) for unmodifiable results, `toCollection(ArrayList::new)` when you must mutate, `toArray(String[]::new)` for typed arrays, and `Collector.of` for custom logic. Next: the collectors that turn streams into maps, `groupingBy`, `partitioningBy`, `toMap` and `teeing`.'],
      c: ['key', 'Immutable fold → reduce; container → collect; specialised method when one exists.'], on: ['acc', 'id', 'comb', 'fin'], note: 'reduce(0, Integer::sum) · reduce(Integer::max) · collect(Collectors.joining(", ")) · toList()', m: ['n', 'k', '1'],
      table: [['Form', 'Empty stream'], ['reduce(id, op)', 'returns id'], ['reduce(op)', 'Optional.empty()'], ['reduce(id, acc, comb)', 'returns id; comb only in parallel'], ['collect(sup, acc, comb)', 'empty container'], ['collect(Collector)', 'finisher(empty container)'], ['toList() (16)', '[] unmodifiable'], ['toArray(T[]::new)', 'zero-length array']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    static Collector<Integer, ?, List<Integer>> topTwo() {
        return Collector.of(
            PriorityQueue<Integer>::new,
            (q, x) -> { q.add(x); if (q.size() > 2) q.poll(); },
            (a, b) -> { for (int x : b) { a.add(x); if (a.size() > 2) a.poll(); } return a; },
            q -> { List<Integer> l = new ArrayList<>(q); l.sort(Comparator.reverseOrder()); return l; });
    }

    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4);
        List<String> words = List.of("stream", "map", "collect", "reduce", "op");

        // three forms of reduce
        System.out.println(nums.stream().reduce(0, Integer::sum));
        System.out.println(nums.stream().reduce(1, (a, b) -> a * b));
        System.out.println(Stream.of(3, 9, 4).reduce(Integer::max) + " " + Stream.<Integer>empty().reduce(Integer::max));
        System.out.println(words.stream().reduce((a, b) -> a.length() >= b.length() ? a : b).orElse("none"));
        System.out.println(words.stream().reduce(0, (sum, w) -> sum + w.length(), Integer::sum)
            + " = " + words.stream().mapToInt(String::length).sum());

        // a wrong identity: fine sequentially, still wrong maths
        System.out.println("identity 10: " + nums.stream().reduce(10, Integer::sum));

        // BigDecimal: a proper immutable fold
        BigDecimal total = Stream.of("0.10", "0.20", "0.30").map(BigDecimal::new).reduce(BigDecimal.ZERO, BigDecimal::add);
        System.out.println("total " + total);

        // collect with three functions
        String abc = Stream.of("a", "b", "c").collect(StringBuilder::new, StringBuilder::append, StringBuilder::append).toString();
        TreeSet<String> sortedSet = words.stream().collect(TreeSet::new, TreeSet::add, TreeSet::addAll);
        System.out.println(abc + " " + sortedSet);

        // everyday collectors
        System.out.println(nums.stream().map(String::valueOf).collect(Collectors.joining(", ", "[", "]")));
        System.out.println(words.stream().collect(Collectors.counting()) + " "
            + words.stream().collect(Collectors.averagingInt(String::length)) + " "
            + words.stream().collect(Collectors.maxBy(Comparator.comparing(String::length))).get());
        System.out.println(words.stream().collect(Collectors.summarizingInt(String::length)));

        // three kinds of list
        List<String> a = words.stream().collect(Collectors.toList());
        a.add("extra");
        System.out.println("toList collector mutable: " + a.size());
        try {
            words.stream().toList().add("x");
        } catch (UnsupportedOperationException e) {
            System.out.println("Stream.toList() is unmodifiable");
        }
        System.out.println(Stream.of("x", null).toList());
        try {
            Stream.of("x", null).collect(Collectors.toUnmodifiableList());
        } catch (NullPointerException e) {
            System.out.println("toUnmodifiableList rejects null");
        }

        // arrays
        String[] arr = words.stream().filter(w -> w.length() > 3).toArray(String[]::new);
        int[] squares = IntStream.rangeClosed(1, 5).map(x -> x * x).toArray();
        System.out.println(Arrays.toString(arr) + " " + Arrays.toString(squares));

        // custom collector
        System.out.println(Stream.of(5, 9, 1, 7, 3).collect(topTwo()));
    }
}`, out: `10
24
Optional[9] Optional.empty
collect
24 = 24
identity 10: 20
total 0.60
abc [collect, map, op, reduce, stream]
[1, 2, 3, 4]
5 4.8 collect
IntSummaryStatistics{count=5, sum=24, min=2, average=4.800000, max=7}
toList collector mutable: 6
Stream.toList() is unmodifiable
[x, null]
toUnmodifiableList rejects null
[stream, collect, reduce] [1, 4, 9, 16, 25]
[9, 7]` },
  quiz: [
    ['What does `Stream.<Integer>empty().reduce(0, Integer::sum)` return?', ['Optional.empty()', '0', 'NoSuchElementException'], 1, 'The identity form returns the identity on an empty stream.'],
    ['Why must you not reduce into a `new ArrayList<>()` identity?', ['ArrayList is slow', 'In parallel all chunks share and mutate the same list', 'reduce cannot return lists'], 1, 'Use collect: its supplier gives each chunk its own container.'],
    ['What does `stream.toList()` (Java 16) return?', ['A mutable ArrayList', 'An unmodifiable list that allows nulls', 'An unmodifiable list that rejects nulls'], 1, 'toUnmodifiableList rejects nulls; toList allows them.'],
  ],
  cheat: ['reduce(id, op) → T (id when empty); reduce(op) → Optional<T>; reduce(id, acc, comb) → U, comb only in parallel.', 'Identity neutral: op(id, x) == x; operator associative. Breaking it → parallel results differ (reduce(10, sum) → 50).', 'Never reduce into a mutable container: use collect(supplier, accumulator, combiner).', 'Collector<T, A, R>: supplier, accumulator, combiner, finisher + IDENTITY_FINISH / UNORDERED / CONCURRENT.', 'Collectors: toList/toSet/toCollection, joining(sep, pre, suf), counting, summingInt, averagingX, summarizingInt, minBy/maxBy.', 'collect(toList()) unspecified mutability + nulls; toUnmodifiableList (10) NPE on null; toList() (16) unmodifiable, nulls OK.', 'toArray(String[]::new); IntStream.toArray() → int[]; list → int[]: mapToInt(Integer::intValue).toArray().', 'Collector.of(sup, acc, comb, fin) for custom; joining not reduce for strings (O(n) vs O(n²)).'],
}),
'collectors-deep': lesson({
  min: 26,
  v: 'Java 8',
  learn: ['Group elements with the three `groupingBy` overloads and choose the map type with a map factory', 'Aggregate each group with downstream collectors: `counting`, `summingInt`, `averagingDouble`, `mapping`, `filtering` (9), `flatMapping` (9)', 'Split a stream in two with `partitioningBy` and know why both keys are always present', 'Build maps with `toMap`, handling duplicate keys with a merge function and null values safely', 'Post-process results with `collectingAndThen` and combine two collectors with `teeing` (12)', 'Translate SQL `GROUP BY … HAVING` reports into collector pipelines'],
  met: ['Elements', 'Groups', 'Collectors'],
  boxes: [['cls', 'Classifier', 'filter', 'element → key'], ['map', 'Map factory', 'grid', 'HashMap · TreeMap'], ['down', 'Downstream', 'layers', 'per-group collector'], ['res', 'Result map', 'chart', 'Map<K, D>']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SQL → COLLECTORS', c: ['GROUP BY region                     groupingBy(Sale::region)', 'COUNT(*)                            groupingBy(Sale::region, counting())', 'SUM(qty)                            groupingBy(Sale::region, summingInt(Sale::qty))', 'ORDER BY region                     groupingBy(Sale::region, TreeMap::new, …)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'GROUP BY, in Java',
      p: ['“Revenue per region”, “orders per customer”, “the best seller in each category”: most reporting code is a SQL `GROUP BY` done in memory. Before Java 8 it meant a `Map`, a `for` loop, `get`, a null check, `put`, and a second loop to aggregate. The `Collectors` class turns each of those reports into one expression whose shape mirrors the question.',
        'The central idea is **composition**: `groupingBy` decides which group each element goes into, and a **downstream collector** decides what to compute for each group. `groupingBy(Sale::region, summingInt(Sale::qty))` reads as “by region, sum the quantities”. This lesson covers grouping, partitioning, `toMap`, the adapters (`mapping`, `filtering`, `flatMapping`, `collectingAndThen`) and Java 12’s `teeing`.'],
      c: ['key', 'groupingBy picks the bucket; the downstream collector decides what each bucket becomes.'], on: ['cls', 'down', 'res'], o: { mem: { hl: [0, 2] } }, note: 'Map<String, Integer> qtyByRegion = sales.stream().collect(groupingBy(Sale::region, summingInt(Sale::qty)));', m: ['n', 'k', '2'] },
    { tag: 'CONCEPT', n: 'groupingBy', h: '`groupingBy(classifier)` gives Map<K, List<T>>',
      p: ['`Collectors.groupingBy(Function<T, K> classifier)` applies the classifier to each element and appends the element to the list for that key: `sales.stream().collect(groupingBy(Sale::region))` is a `Map<String, List<Sale>>`. Within each list the encounter order is kept. Keys appear only for groups that have at least one element; there are no empty groups.',
        'The map is a `HashMap`, so iteration order follows hash codes, not insertion or sort order, and the specification promises neither its type nor its mutability. A `null` key is rejected: if the classifier returns `null`, `groupingBy` throws `NullPointerException` (“element cannot be mapped to a null key”). Map `null` to a sentinel such as `"unknown"` inside the classifier.'],
      c: ['warn', 'A classifier that returns null throws NullPointerException: map missing keys to a sentinel.'], on: ['cls', 'res'], f: [['cls', 'res', 'good', 'key → list']], o: { mem: { c: ['north → [s1, s4]', 'south → [s2]', 'west  → [s3, s5]'], hl: [0] } }, note: 'Map<String, List<Sale>> byRegion = sales.stream().collect(groupingBy(Sale::region));', m: ['5', '3', '1'] },
    { tag: 'THEORY', n: 'Three overloads', h: 'Theory: classifier, downstream, map factory',
      p: ['`groupingBy(classifier)` is shorthand for `groupingBy(classifier, toList())`, which is shorthand for `groupingBy(classifier, HashMap::new, toList())`. The full form takes the **classifier**, a **map factory** (`Supplier<M>`) and a **downstream** `Collector<T, A, D>`, and returns `M extends Map<K, D>`. Each group gets its own downstream container, created by the downstream’s supplier on the first element of that key.',
        'The map factory is how you control order: `TreeMap::new` sorts keys, `LinkedHashMap::new` keeps first-seen order, `() -> new EnumMap<>(Level.class)` uses an enum map. At the end, the downstream’s finisher runs on every group (that is how `counting()` turns its accumulator into a `Long`). Generic signatures get long, so let `var` or the target type carry them.'],
      c: ['tip', 'Need sorted keys? groupingBy(key, TreeMap::new, downstream). Insertion order? LinkedHashMap::new.'], on: ['cls', 'map', 'down'], f: [['map', 'res', 'good', 'map type'], ['down', 'res', 'good', 'value type']], o: { mem: { c: ['groupingBy(f)                    = groupingBy(f, toList())', 'groupingBy(f, d)                 = groupingBy(f, HashMap::new, d)', 'groupingBy(f, TreeMap::new, d)   sorted keys'], hl: [2] } }, note: 'TreeMap<String, Long> n = sales.stream().collect(groupingBy(Sale::region, TreeMap::new, counting()));', m: ['5', '3', '3'] },
    { tag: 'CONCEPT', n: 'Downstream', h: 'Downstream collectors aggregate each group',
      p: ['Any collector can be a downstream. Counting: `groupingBy(Sale::region, counting())` → `Map<String, Long>`. Summing: `summingInt(Sale::qty)` → `Integer`, `summingDouble` → `Double`. Averaging: `averagingDouble(Sale::price)` → `Double`. Distinct values: `toSet()`. Statistics: `summarizingInt(Sale::qty)` gives count, sum, min, max and average per group in one pass.',
        'Extremes: `maxBy(comparing(Sale::qty))` → `Map<String, Optional<Sale>>`. The `Optional` is never empty there (a group exists only if it has an element), which is why the next steps show how to unwrap it with `collectingAndThen`, or avoid it with `toMap` and `BinaryOperator.maxBy`. Strings: `mapping(Sale::product, joining(", "))` lists each group’s products.'],
      c: ['key', 'counting → Long, summingInt → Integer, averagingX → Double, maxBy → Optional.'], on: ['down'], o: { mem: { c: ['counting()               north=2, south=1, west=2', 'summingInt(Sale::qty)    north=7, south=4, west=9', 'averagingDouble(price)   north=1.75 …', 'maxBy(comparing(qty))    north=Optional[s1] …'], hl: [0, 1] } }, note: 'groupingBy(Sale::region, summingInt(Sale::qty))   // Map<String, Integer>', m: ['5', '3', '1'] },
    { tag: 'CONCEPT', n: 'mapping & co', h: '`mapping`, `filtering` (9) and `flatMapping` (9) adapt a downstream',
      p: ['`mapping(f, downstream)` transforms each element before the downstream sees it: `groupingBy(Sale::region, mapping(Sale::product, toSet()))` gives the set of products per region instead of the sales. `flatMapping(f, downstream)` (Java 9) does the same with a function returning a stream: all tags of all articles per author, `groupingBy(Article::author, flatMapping(a -> a.tags().stream(), toSet()))`.',
        '`filtering(p, downstream)` (Java 9) drops elements **inside** each group. The difference from filtering first matters: `filter(s -> s.qty() > 4)` before grouping removes regions with no big sale entirely, while `groupingBy(Sale::region, filtering(s -> s.qty() > 4, counting()))` keeps every region and reports `0` for those with none. Reports that must list every category, even empty ones, need `filtering`.'],
      c: ['warn', 'filter before groupingBy drops whole groups; filtering(...) inside keeps them with empty results.'], on: ['down'], o: { mem: { c: ['filter(qty > 4) then group → {west=1}   (north, south gone)', 'group with filtering(qty > 4, counting()) → {north=0, south=0, west=1}', 'mapping(Sale::product, toSet()) → products per region'], hl: [0, 1] } }, note: 'groupingBy(Sale::region, filtering(s -> s.qty() > 4, counting()))', m: ['5', '3', '2'], v: 'Java 9 (filtering, flatMapping)' },
    { tag: 'CONCEPT', n: 'Multi-level', h: 'Nested grouping: a downstream can itself be groupingBy',
      p: ['Because `groupingBy` is a collector, it can be a downstream: `groupingBy(Sale::region, groupingBy(Sale::product, summingInt(Sale::qty)))` gives `Map<String, Map<String, Integer>>`, quantity per product per region, the equivalent of `GROUP BY region, product`. Each level can have its own map factory, so `TreeMap::new` at both levels yields a fully sorted two-level report.',
        'Deep nesting gets hard to read and to type. Two alternatives: group by a **composite key**, a record such as `record RegionProduct(String region, String product)` used as `groupingBy(s -> new RegionProduct(s.region(), s.product()), …)`, which gives a flat map with value-based keys; or group once and post-process each group. Records make composite keys cheap because `equals` and `hashCode` come for free.'],
      c: ['tip', 'For two-column grouping, a record key often beats a map of maps.'], on: ['cls', 'down', 'res'], o: { mem: { c: ['{north={ink=3, pen=4}, south={pad=4}, west={ink=5, pen=4}}', 'record RegionProduct(String region, String product)', 'groupingBy(s -> new RegionProduct(...), summingInt(Sale::qty))'], hl: [0] } }, note: 'groupingBy(Sale::region, TreeMap::new, groupingBy(Sale::product, TreeMap::new, summingInt(Sale::qty)))', m: ['5', '5', '3'] },
    { tag: 'CONCEPT', n: 'partitioningBy', h: '`partitioningBy(predicate)` splits into true and false',
      p: ['`partitioningBy(Predicate<T>)` is grouping by a boolean: the result is `Map<Boolean, List<T>>` with exactly two keys. `sales.stream().collect(partitioningBy(s -> s.qty() >= 4))` separates big sales from small ones. It accepts a downstream too: `partitioningBy(s -> s.qty() >= 4, counting())` gives `{false=1, true=4}`.',
        'Unlike `groupingBy(s -> s.qty() >= 4)`, both keys are **always present**, even when one side is empty, so `map.get(true)` never returns `null`. The returned map is a small special implementation, not a `HashMap`. Use it for pass/fail, valid/invalid, even/odd splits; for three or more outcomes, group by an enum instead.'],
      c: ['key', 'partitioningBy always has both true and false keys; groupingBy on a boolean may have only one.'], on: ['cls', 'res'], o: { mem: { c: ['partitioningBy(qty >= 4)          {false=[…], true=[…]}', 'partitioningBy(qty >= 100)        {false=[all], true=[]}', 'groupingBy(qty >= 100)            {false=[all]}   (no true key)'], hl: [1, 2] } }, note: 'Map<Boolean, Long> n = sales.stream().collect(partitioningBy(s -> s.qty() >= 4, counting()));', m: ['5', '2', '1'] },
    { tag: 'CONCEPT', n: 'toMap', h: '`toMap(keyMapper, valueMapper)` builds one entry per element',
      p: ['`Collectors.toMap(Person::id, Person::name)` builds a `Map<Integer, String>` with one entry per element. It is the right tool when keys are **unique**, such as indexing entities by id: `toMap(User::id, Function.identity())`. The result is a `HashMap` in practice; `toUnmodifiableMap` (Java 10) gives an unmodifiable one.',
        'Two traps. A **duplicate key** throws `IllegalStateException: Duplicate key k (attempted merging values a and b)` (that detailed message since Java 9), so `toMap` over non-unique data fails at run time on the first collision. A **null value** throws `NullPointerException`, because `toMap` uses `HashMap.merge`, which rejects nulls, even though `HashMap` itself allows them. Map nulls to a placeholder, or collect with a loop.'],
      c: ['warn', 'toMap throws on duplicate keys and on null values: both are run-time failures on data you did not test with.'], bad: ['res'], on: ['cls'], o: { mem: { c: ['toMap(User::id, identity())        unique ids ✓', 'toMap(Sale::region, Sale::qty)     → IllegalStateException: Duplicate key north', 'value null                         → NullPointerException (HashMap.merge)'], hl: [1, 2] } }, note: 'Map<Integer, User> byId = users.stream().collect(toMap(User::id, Function.identity()));', m: ['5', '5', '1'] },
    { tag: 'PROBLEM', n: 'Merge function', h: 'Duplicate keys: supply a merge function (and a map factory)',
      p: ['The three-argument `toMap(key, value, mergeFunction)` resolves collisions: `toMap(Sale::region, Sale::qty, Integer::sum)` sums quantities per region, the same result as `groupingBy(Sale::region, summingInt(Sale::qty))`. `(a, b) -> a` keeps the first value, `(a, b) -> b` the last, and `BinaryOperator.maxBy(comparator)` the largest, which gives “best sale per region” as a `Map<String, Sale>` with no `Optional`.',
        'The four-argument form adds a map factory: `toMap(k, v, merge, TreeMap::new)` or `LinkedHashMap::new` for a deterministic order. A common interview task, “first occurrence per key, in input order”, is `toMap(key, x -> x, (a, b) -> a, LinkedHashMap::new)`. Prefer `groupingBy` when you need several values per key; prefer `toMap` with a merge when you want exactly one value per key.'],
      c: ['tip', 'toMap(k, v, (a, b) -> a, LinkedHashMap::new): first value per key, input order, no Optional.'], on: ['cls', 'map', 'res'], o: { mem: { c: ['toMap(region, qty, Integer::sum)                  {north=7, south=4, west=9}', 'toMap(region, s -> s, maxBy(comparing(qty)))      best sale per region', 'toMap(k, v, (a, b) -> a, LinkedHashMap::new)      first per key, ordered'], hl: [0, 1] } }, note: 'Map<String, Integer> qty = sales.stream().collect(toMap(Sale::region, Sale::qty, Integer::sum, TreeMap::new));', m: ['5', '3', '1'] },
    { tag: 'CONCEPT', n: 'collectingAndThen', h: '`collectingAndThen(downstream, finisher)` post-processes a result',
      p: ['`collectingAndThen(collector, f)` runs a collector and then applies `f` to its result. Three classic uses: make a result unmodifiable, `collectingAndThen(toList(), Collections::unmodifiableList)`; unwrap the always-present `Optional` from `maxBy` inside a group, `groupingBy(Sale::region, collectingAndThen(maxBy(comparing(Sale::qty)), Optional::get))`; and derive a value, `collectingAndThen(toList(), List::size)`.',
        'The `Optional::get` there is safe only because a group cannot be empty. Outside `groupingBy`, `collectingAndThen(maxBy(...), Optional::get)` on an empty stream throws `NoSuchElementException`. When the expression becomes long, consider the `toMap` with `BinaryOperator.maxBy` form from the previous step, which says the same thing without the `Optional` round trip.'],
      c: ['warn', 'Optional::get after maxBy is safe inside groupingBy (no empty groups), not on a possibly empty stream.'], on: ['down', 'res'], o: { mem: { c: ['groupingBy(region, maxBy(comparing(qty)))   → Map<String, Optional<Sale>>', 'groupingBy(region, collectingAndThen(maxBy(...), Optional::get))   → Map<String, Sale>', 'collectingAndThen(toList(), Collections::unmodifiableList)'], hl: [1] } }, note: 'groupingBy(Sale::region, collectingAndThen(maxBy(comparingInt(Sale::qty)), Optional::get))', m: ['5', '3', '2'] },
    { tag: 'VERSION', n: 'teeing (12)', h: '`teeing` (Java 12) runs two collectors and merges their results',
      p: ['`Collectors.teeing(c1, c2, merger)` sends every element to **both** collectors and then calls `merger(r1, r2)`. Average without `averagingInt`: `teeing(summingInt(Sale::qty), counting(), (sum, n) -> (double) sum / n)`. Min and max in one pass: `teeing(minBy(cmp), maxBy(cmp), Range::new)`. It solves the one-shot problem from lesson 1: two results, one traversal.',
        'Typical uses are a pair of statistics (count of valid and total), a result plus metadata (the list and its total), or splitting into two differently shaped results. The merger can build a record, which keeps the result typed: `teeing(counting(), summingInt(Sale::qty), Summary::new)` with `record Summary(long count, int qty)`. Before Java 12 the same needed a custom collector or two passes.'],
      c: ['key', 'teeing = two collectors over one pass, merged by a function: often a record constructor.'], on: ['down'], f: [['down', 'res', 'good', 'merger(r1, r2)']], o: { mem: { c: ['element ──► collector 1 (summingInt)  ─┐', '        └─► collector 2 (counting)     ─┴─► merger → 4.0', 'teeing(counting(), summingInt(qty), Summary::new)'], hl: [1] } }, note: 'double avg = sales.stream().collect(teeing(summingInt(Sale::qty), counting(), (s, n) -> (double) s / n));', m: ['5', '2', '2'], v: 'Java 12' },
    { tag: 'TRADE-OFF', n: 'Map types', h: 'Unmodifiable, concurrent, ordered: choosing the result map',
      p: ['Default `groupingBy` and `toMap` give a mutable `HashMap` in practice, with no promise. `toUnmodifiableMap` (Java 10) returns an unmodifiable map and rejects null keys and values. `groupingByConcurrent` and `toConcurrentMap` collect into a `ConcurrentHashMap` that all threads of a **parallel** stream update directly (characteristics `CONCURRENT` and `UNORDERED`), avoiding the cost of merging per-thread maps.',
        'The concurrent versions give up encounter order inside each group, so use them only for parallel streams whose results do not depend on order (counts and sums are fine, “first sale per region” is not). For output that a person or a test reads, choose a deterministic map: `TreeMap::new` or `LinkedHashMap::new` as the map factory. Never let a test assert on the `toString` of a `HashMap` result.'],
      c: ['tip', 'Tests and reports: TreeMap/LinkedHashMap factory. Parallel counting: groupingByConcurrent.'], on: ['map'], o: { mem: { c: ['groupingBy / toMap           HashMap in practice, mutable', 'toUnmodifiableMap (10)       unmodifiable, no nulls', 'groupingByConcurrent          ConcurrentHashMap, parallel, unordered', 'TreeMap::new / LinkedHashMap::new   deterministic order'], hl: [3] } }, note: 'ConcurrentMap<String, Long> n = sales.parallelStream().collect(groupingByConcurrent(Sale::region, counting()));', m: ['n', 'k', '1'] },
    { tag: 'CASE', n: 'Sales report', h: 'Case: a sales report in five collectors',
      p: ['Given `record Sale(String region, String product, int qty, double price)`: units per region sorted, `groupingBy(Sale::region, TreeMap::new, summingInt(Sale::qty))`; revenue per region, `summingDouble(s -> s.qty() * s.price())`; products per region, `mapping(Sale::product, toCollection(TreeSet::new))`; big vs small sales, `partitioningBy(s -> s.qty() >= 4, counting())`; overall count and units, `teeing(counting(), summingInt(Sale::qty), Summary::new)`.',
        'The SQL `HAVING` clause is a second step: collect the grouped map, then stream its `entrySet()` and filter, `byRegion.entrySet().stream().filter(e -> e.getValue() > 5).map(Map.Entry::getKey).toList()`. Sorting groups by their aggregate (top regions by revenue) works the same way with `sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))`. These two-phase pipelines are the bread and butter of stream interview questions.'],
      c: ['tip', 'HAVING and ORDER BY aggregate: collect the map, then stream its entrySet().'], on: ['cls', 'down', 'res'], o: { mem: { c: ['units:    {north=7, south=4, west=9}', 'products: {north=[ink, pen], south=[pad], west=[ink, pen]}', 'HAVING units > 5 → [north, west]'], hl: [2] } }, note: 'units.entrySet().stream().filter(e -> e.getValue() > 5).map(Map.Entry::getKey).toList()', m: ['5', '3', '5'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the collector toolbox',
      p: ['`groupingBy(classifier[, mapFactory], downstream)` buckets elements by key; the downstream (`counting`, `summingInt`, `averagingDouble`, `toSet`, `mapping`, `filtering`, `flatMapping`, `maxBy`, another `groupingBy`) aggregates each bucket. `partitioningBy` is a two-bucket grouping with both keys always present. Classifiers must not return null; choose `TreeMap::new` for sorted output.',
        '`toMap` needs unique keys or a merge function, and non-null values. `collectingAndThen` post-processes, `teeing` (12) merges two collectors in one pass, and `toUnmodifiableMap`/`groupingByConcurrent` choose the map type. Next: primitive streams, where `IntStream` and friends avoid the boxing that `Stream<Integer>` pays on every element.'],
      c: ['key', 'Classifier → map factory → downstream: three knobs that express almost any GROUP BY report.'], on: ['cls', 'map', 'down', 'res'], note: 'groupingBy(key, TreeMap::new, mapping(f, toSet()))  ·  partitioningBy(p, counting())  ·  toMap(k, v, merge)  ·  teeing(c1, c2, m)', m: ['n', 'k', '3'],
      table: [['Collector', 'Result'], ['groupingBy(f)', 'Map<K, List<T>>'], ['groupingBy(f, counting())', 'Map<K, Long>'], ['groupingBy(f, TreeMap::new, d)', 'TreeMap<K, D>'], ['partitioningBy(p)', 'Map<Boolean, List<T>>, both keys'], ['toMap(k, v)', 'throws on duplicate key or null value'], ['toMap(k, v, merge, factory)', 'one value per key'], ['teeing(c1, c2, m) (12)', 'm(r1, r2)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
import static java.util.stream.Collectors.*;

record Sale(String region, String product, int qty, double price) {}
record Summary(long count, int units) {}

public class Main {
    public static void main(String[] args) {
        List<Sale> sales = List.of(
            new Sale("north", "pen", 4, 1.5),
            new Sale("south", "pad", 4, 3.0),
            new Sale("west", "ink", 5, 2.0),
            new Sale("north", "ink", 3, 2.0),
            new Sale("west", "pen", 4, 1.5));

        // groupingBy with sorted keys
        TreeMap<String, List<String>> byRegion = sales.stream()
            .collect(groupingBy(Sale::region, TreeMap::new, mapping(Sale::product, toList())));
        System.out.println("products " + byRegion);

        // downstream collectors
        System.out.println("count " + sales.stream().collect(groupingBy(Sale::region, TreeMap::new, counting())));
        TreeMap<String, Integer> units = sales.stream().collect(groupingBy(Sale::region, TreeMap::new, summingInt(Sale::qty)));
        System.out.println("units " + units);
        System.out.println("revenue " + sales.stream().collect(groupingBy(Sale::region, TreeMap::new, summingDouble(s -> s.qty() * s.price()))));

        // filter first vs filtering inside
        System.out.println("filter first " + sales.stream().filter(s -> s.qty() > 4)
            .collect(groupingBy(Sale::region, TreeMap::new, counting())));
        System.out.println("filtering    " + sales.stream()
            .collect(groupingBy(Sale::region, TreeMap::new, filtering(s -> s.qty() > 4, counting()))));

        // two levels
        var nested = sales.stream().collect(groupingBy(Sale::region, TreeMap::new,
            groupingBy(Sale::product, TreeMap::new, summingInt(Sale::qty))));
        System.out.println(nested);

        // partitioningBy: both keys always present
        System.out.println(sales.stream().collect(partitioningBy(s -> s.qty() >= 4, counting())));
        System.out.println(sales.stream().collect(partitioningBy(s -> s.qty() >= 100, mapping(Sale::product, toList()))));

        // toMap: duplicates
        try {
            sales.stream().collect(toMap(Sale::region, Sale::qty));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        System.out.println("summed " + sales.stream().collect(toMap(Sale::region, Sale::qty, Integer::sum, TreeMap::new)));
        Map<String, Sale> best = sales.stream().collect(toMap(Sale::region, Function.identity(),
            BinaryOperator.maxBy(Comparator.comparingInt(Sale::qty)), TreeMap::new));
        best.forEach((r, s) -> System.out.println("best " + r + " " + s.product() + " x" + s.qty()));

        // collectingAndThen unwraps maxBy's Optional
        Map<String, String> top = sales.stream().collect(groupingBy(Sale::region, TreeMap::new,
            collectingAndThen(maxBy(Comparator.comparingInt(Sale::qty)), o -> o.get().product())));
        System.out.println("top " + top);

        // teeing (Java 12)
        System.out.println(sales.stream().collect(teeing(counting(), summingInt(Sale::qty), Summary::new)));
        System.out.println("avg " + sales.stream().collect(teeing(summingInt(Sale::qty), counting(), (s, n) -> (double) s / n)));

        // HAVING units > 5, then top region by units
        System.out.println(units.entrySet().stream().filter(e -> e.getValue() > 5).map(Map.Entry::getKey).toList());
        System.out.println(units.entrySet().stream().max(Map.Entry.comparingByValue()).get().getKey());
    }
}`, out: `products {north=[pen, ink], south=[pad], west=[ink, pen]}
count {north=2, south=1, west=2}
units {north=7, south=4, west=9}
revenue {north=12.0, south=12.0, west=16.0}
filter first {west=1}
filtering    {north=0, south=0, west=1}
{north={ink=3, pen=4}, south={pad=4}, west={ink=5, pen=4}}
{false=1, true=4}
{false=[pen, pad, ink, ink, pen], true=[]}
Duplicate key north (attempted merging values 4 and 3)
summed {north=7, south=4, west=9}
best north pen x4
best south pad x4
best west ink x5
top {north=pen, south=pad, west=ink}
Summary[count=5, units=20]
avg 4.0
[north, west]
west`, noviz: true },
  quiz: [
    ['What does `groupingBy(Sale::region, counting())` return?', ['Map<String, Integer>', 'Map<String, Long>', 'Map<String, List<Sale>>'], 1, 'counting() produces a Long per group.'],
    ['`toMap(Sale::region, Sale::qty)` meets the same region twice. What happens?', ['The last value wins', 'The values are summed', 'IllegalStateException: Duplicate key'], 2, 'Supply a merge function for duplicate keys.'],
    ['How does `partitioningBy` differ from grouping by a boolean?', ['It is faster', 'Both true and false keys are always present', 'It sorts the elements'], 1, 'Even an empty side has a key mapped to an empty result.'],
  ],
  cheat: ['groupingBy(f) → Map<K, List<T>>; groupingBy(f, d); groupingBy(f, TreeMap::new, d). Null key → NPE.', 'Downstreams: counting (Long), summingInt (Integer), averagingX (Double), toSet, summarizingInt, maxBy (Optional), joining.', 'mapping(f, d) · filtering(p, d) (9, keeps empty groups) · flatMapping(f, d) (9) · nested groupingBy.', 'partitioningBy(p[, d]) → Map<Boolean, …>, both keys always present.', 'toMap(k, v): duplicate key → IllegalStateException; null value → NPE. toMap(k, v, merge[, factory]).', 'Best per key: toMap(k, identity(), BinaryOperator.maxBy(cmp)) or collectingAndThen(maxBy(cmp), Optional::get).', 'teeing(c1, c2, merger) (12): two results in one pass, merger often a record constructor.', 'HAVING / ORDER BY aggregate: stream the map’s entrySet(); TreeMap factory for deterministic output.'],
}),
'primitive-streams': lesson({
  min: 20,
  v: 'Java 8',
  learn: ['Explain why `IntStream`, `LongStream` and `DoubleStream` exist and why there is no `CharStream` or `FloatStream`', 'Create primitive streams with `range`, `rangeClosed`, `Arrays.stream`, `chars()` and `iterate`', 'Move between object and primitive streams with `mapToInt`, `mapToObj`, `boxed` and `asLongStream`', 'Use `sum`, `average`, `min`, `max` and `summaryStatistics`, and the `OptionalInt`/`OptionalDouble` they return', 'Avoid silent `int` overflow in `sum()` and handle characters correctly with `chars()` and `codePoints()`', 'Replace index loops with `IntStream.range` where it reads better, and know when it does not'],
  met: ['Elements', 'Boxes', 'Bytes/elem'],
  boxes: [['obj', 'Stream<Integer>', 'layers', 'boxed objects'], ['prim', 'IntStream', 'bolt', 'raw int values'], ['stat', 'Statistics', 'chart', 'sum · avg · min · max'], ['opt', 'OptionalInt', 'key', 'maybe a value']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SAME SUM, DIFFERENT COST', c: ['list.stream().reduce(0, Integer::sum)        unbox + box every step', 'list.stream().mapToInt(Integer::intValue).sum()   unbox once, add ints', 'IntStream.rangeClosed(1, n).sum()           no objects at all', 'IntStream.sum() → int (overflow!)  ·  asLongStream().sum() → long'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does Stream<Integer> cost more than it looks?',
      p: ['Generics work only with reference types, so a `Stream<Integer>` carries `Integer` objects. `nums.stream().reduce(0, Integer::sum)` unboxes both operands and boxes the result at every step; values outside the `Integer` cache (−128 to 127) each allocate a 16-byte object. For a million elements that is a million short-lived objects and a lot of pointer chasing, where a loop over an `int[]` touches only 4 bytes per element.',
        'Java 8 therefore added three **primitive specialisations**: `IntStream`, `LongStream` and `DoubleStream`. They work on raw values, have arithmetic terminal operations (`sum`, `average`, `summaryStatistics`) that `Stream` lacks, and use primitive functional interfaces such as `IntPredicate` and `IntUnaryOperator`. This lesson covers creating them, converting to and from object streams, and their traps.'],
      c: ['key', 'Primitive streams carry raw int/long/double values: no boxing, and arithmetic terminal ops built in.'], on: ['obj', 'prim'], bad: ['obj'], o: { mem: { hl: [0, 2] } }, note: 'int total = orders.stream().mapToInt(Order::qty).sum();', m: ['10⁶', '10⁶ → 0', '16 → 4'] },
    { tag: 'CONCEPT', n: 'Three types', h: 'Only int, long and double get a stream',
      p: ['There is no `CharStream`, `ByteStream`, `ShortStream`, `FloatStream` or `BooleanStream`. Each specialisation multiplies the API (dozens of methods plus matching functional interfaces), so the designers covered the three types that arithmetic promotes to: `char`, `byte` and `short` widen to `int`, and `float` widens to `double`. That is why `"abc".chars()` returns an `IntStream`.',
        'The primitive streams mirror `Stream`: `filter(IntPredicate)`, `map(IntUnaryOperator)` (same type in and out), `flatMap`, `distinct`, `sorted()` (natural order only, no comparator), `limit`, `skip`, `takeWhile`, `peek`, plus `mapMulti` since Java 16. There is no `sorted(Comparator)` on `IntStream`: to sort descending, `boxed().sorted(Comparator.reverseOrder())`, or negate, sort and negate back.'],
      c: ['tip', 'IntStream.sorted() takes no comparator; for descending order use boxed().sorted(reverseOrder()) or map(x -> -x).'], on: ['prim'], o: { mem: { c: ['IntStream     ← int, char, short, byte', 'LongStream    ← long', 'DoubleStream  ← double, float', 'no CharStream · no FloatStream · no BooleanStream'], hl: [0] } }, note: 'IntStream letters = "hello".chars();   // char values widened to int', m: ['3', '0', '4/8/8'] },
    { tag: 'CONCEPT', n: 'Sources', h: 'Creating primitive streams',
      p: ['`IntStream.range(0, n)` gives `0 … n−1` and `rangeClosed(1, n)` gives `1 … n`; `LongStream` has the same pair for big ranges. `IntStream.of(3, 1, 4)`, `Arrays.stream(int[])` (also for `long[]` and `double[]`), `IntStream.iterate(1, i -> i * 2)` with the Java 9 `iterate(seed, hasNext, next)` form, and `IntStream.generate(supplier)`.',
        'Text gives `chars()` (UTF-16 code units) and `codePoints()` (full Unicode code points). Random numbers come as streams too: `new Random(42).ints(5, 1, 7)` is five dice rolls, reproducible with the seed. `BitSet.stream()` streams the indexes of set bits. Empty streams are `IntStream.empty()`, and two streams join with `IntStream.concat(a, b)`.'],
      c: ['tip', 'range is half-open [from, to), rangeClosed is closed [from, to]: the classic off-by-one choice.'], on: ['prim'], o: { mem: { c: ['IntStream.range(0, 5)        0 1 2 3 4', 'IntStream.rangeClosed(1, 5)  1 2 3 4 5', 'Arrays.stream(int[]) · IntStream.of(...) · iterate · generate', '"héllo".chars() · codePoints() · new Random(42).ints(5, 1, 7)'], hl: [0, 1] } }, note: 'IntStream.rangeClosed(1, 100).sum()   // 5050', m: ['100', '0', '4'] },
    { tag: 'CONCEPT', n: 'Conversions', h: 'mapToInt, mapToObj, boxed, asLongStream',
      p: ['From objects to primitives: `mapToInt(ToIntFunction)`, `mapToLong`, `mapToDouble`. `orders.stream().mapToInt(Order::qty)` or, for a `List<Integer>`, `mapToInt(Integer::intValue)`. Between primitives: `IntStream.asLongStream()`, `asDoubleStream()`, `mapToLong(IntToLongFunction)`, and `LongStream.mapToInt` for narrowing.',
        'From primitives back to objects: `boxed()` turns `IntStream` into `Stream<Integer>`, needed before `collect(Collectors.toList())` because `IntStream` has no `collect(Collector)`, only a three-argument `collect(supplier, accumulator, combiner)`. `mapToObj(IntFunction)` maps and boxes at once: `IntStream.range(0, n).mapToObj(i -> names.get(i) + "#" + i)`. Note that `IntStream.map` must return an `int`; to produce objects you need `mapToObj`.'],
      c: ['warn', 'IntStream.map must return int: to build objects (strings, records) use mapToObj.'], on: ['obj', 'prim'], f: [['obj', 'prim', 'good', 'mapToInt'], ['prim', 'obj', 'good', 'boxed / mapToObj']], o: { mem: { c: ['Stream<T>  → mapToInt / mapToLong / mapToDouble → primitive', 'IntStream  → asLongStream / asDoubleStream', 'IntStream  → boxed() / mapToObj(i -> …) → Stream<R>', 'IntStream  → toList()?  no: boxed().toList() or toArray()'], hl: [2] } }, note: 'List<Integer> squares = IntStream.rangeClosed(1, 5).map(x -> x * x).boxed().toList();', m: ['5', '5', '4 → 16'] },
    { tag: 'CONCEPT', n: 'Terminal ops', h: 'sum, average, min, max, count',
      p: ['`sum()` returns `int`, `long` or `double` (0 when empty). `average()` returns an `OptionalDouble`, empty for an empty stream rather than `NaN` or an exception. `min()` and `max()` return `OptionalInt`/`OptionalLong`/`OptionalDouble`. `count()` returns `long`. `toArray()` gives `int[]`, `long[]` or `double[]`.',
        'The primitive optionals have their own API: `getAsInt()` instead of `get()`, `orElse(int)`, `orElseThrow()`, `ifPresent(IntConsumer)`, `isPresent()`, `isEmpty()` (11). They have **no `map`, `filter` or `flatMap`**, a design decision to keep them small, so transforming the value means unwrapping first: `max().orElse(0) * 2`. For averages of an empty list, decide explicitly: `average().orElse(0.0)` or `orElseThrow()`.'],
      c: ['key', 'average(), min(), max() return primitive optionals (empty for empty streams); sum() returns 0.'], on: ['stat', 'opt'], o: { mem: { c: ['IntStream.of(4, 8, 6).sum()       18', '.average()                         OptionalDouble[6.0]', '.max()                             OptionalInt[8]', 'IntStream.empty().average()        OptionalDouble.empty'], hl: [1, 3] } }, note: 'double avg = scores.stream().mapToInt(Integer::intValue).average().orElse(0.0);', m: ['3', '0', '-'] },
    { tag: 'CONCEPT', n: 'Statistics', h: '`summaryStatistics()`: five numbers, one pass',
      p: ['`summaryStatistics()` returns an `IntSummaryStatistics` (or `Long…`/`Double…`) with `getCount()`, `getSum()`, `getMin()`, `getMax()` and `getAverage()`, all computed in a single traversal. Its `getSum()` is a `long` for `IntSummaryStatistics`, so it does not overflow where `IntStream.sum()` would. Empty statistics report `min = Integer.MAX_VALUE`, `max = Integer.MIN_VALUE` and average `0.0`.',
        'The class is itself a mutable accumulator with `accept(int)` and `combine(other)`, so it works as a collector container (`Collectors.summarizingInt` uses it) and outside streams: create one, feed it values in a loop, read the results. It is the answer to “compute min, max and average without three passes” in interviews, alongside `teeing`.'],
      c: ['warn', 'Empty IntSummaryStatistics: min is MAX_VALUE and max is MIN_VALUE: check getCount() first.'], on: ['stat'], o: { mem: { c: ['IntSummaryStatistics{count=5, sum=24, min=2, average=4.8, max=7}', 'getSum() is long → no int overflow', 'empty: min=2147483647, max=-2147483648, average=0.0'], hl: [0, 2] } }, note: 'IntSummaryStatistics st = words.stream().mapToInt(String::length).summaryStatistics();', m: ['5', '0', '1 pass'] },
    { tag: 'THEORY', n: 'Boxing cost', h: 'Theory: what boxing really costs',
      p: ['An `Integer` on a 64-bit HotSpot with compressed pointers is a 12-byte header plus a 4-byte `int`: 16 bytes, versus 4 for the value. A `List<Integer>` of a million elements is a 4 MB reference array plus up to 16 MB of `Integer` objects scattered on the heap; summing it chases a pointer per element and misses the CPU cache. `Integer.valueOf` caches −128 to 127; everything else allocates.',
        'In a pipeline, `Stream<Integer>.map(x -> x * 2)` unboxes, multiplies and boxes again at every stage. Escape analysis can sometimes eliminate short-lived boxes after JIT compilation, but not reliably across a stream pipeline. Measured with JMH, summing a million values is typically several times faster with `IntStream` than with `reduce` on `Stream<Integer>`. Box once at the edges, compute in primitives.'],
      c: ['key', 'Box at the edges, compute in primitives: mapToInt early, boxed() only when you must collect objects.'], on: ['obj', 'prim'], bad: ['obj'], o: { mem: { c: ['Integer object: 12-byte header + 4-byte value = 16 bytes', 'int in an int[]: 4 bytes, contiguous', 'Integer cache: −128..127 shared, others allocated', 'Stream<Integer>.map(x -> x * 2): unbox · multiply · box'], hl: [0, 1] } }, note: 'list.stream().mapToInt(Integer::intValue).map(x -> x * 2).sum()   // one unbox per element', m: ['10⁶', '10⁶', '16 vs 4'] },
    { tag: 'PROBLEM', n: 'Overflow', h: '`IntStream.sum()` overflows silently',
      p: ['`IntStream.sum()` returns an `int` and wraps around on overflow, with no exception: `IntStream.rangeClosed(1, 100_000).sum()` is `705082704`, not `5000050000`. The same happens with `mapToInt(Order::cents).sum()` on large data, a classic money bug that appears only in production volumes.',
        'Widen before summing: `asLongStream().sum()` or `mapToLong(Order::cents).sum()` returns a `long`; `summaryStatistics().getSum()` is a `long` too. `average()` is safe, because the implementation accumulates in a `long`. For exact money, keep amounts as `long` cents or use `BigDecimal` with `reduce(BigDecimal.ZERO, BigDecimal::add)`. If overflow must be detected rather than avoided, `reduce(0, Math::addExact)` throws `ArithmeticException`.'],
      c: ['warn', 'Large int sums: use asLongStream().sum() or mapToLong; IntStream.sum() wraps silently.'], bad: ['stat'], o: { mem: { c: ['IntStream.rangeClosed(1, 100_000).sum()                  705082704  ✗', 'IntStream.rangeClosed(1, 100_000).asLongStream().sum()   5000050000 ✓', 'reduce(0, Math::addExact)                                ArithmeticException'], hl: [0, 1] } }, note: 'long total = IntStream.rangeClosed(1, 100_000).asLongStream().sum();', m: ['10⁵', '0', 'int → long'] },
    { tag: 'PROBLEM', n: 'chars()', h: '`chars()` gives ints, and not always whole characters',
      p: ['`"abc".chars()` is an `IntStream` of UTF-16 code units, so `"abc".chars().forEach(System.out::print)` prints `979899`. Convert each value back: `mapToObj(c -> (char) c)` or `mapToObj(Character::toString)` (the `int` overload, Java 11). Counting letters is natural, though: `s.chars().filter(Character::isLetter).count()`, because `Character` has `int` overloads of its test methods.',
        'Characters outside the Basic Multilingual Plane, such as most emoji, take **two** UTF-16 units (a surrogate pair). `"a😀".chars().count()` is 3 while `"a😀".codePoints().count()` is 2. Use `codePoints()` whenever text may contain emoji or rare scripts, for example to reverse a string or count “characters” as users see them, and `Character.toString(int codePoint)` or `new String(Character.toChars(cp))` to turn them back into text.'],
      c: ['warn', 'chars() streams UTF-16 units: emoji count as 2. Use codePoints() for user-visible characters.'], on: ['prim'], bad: ['obj'], o: { mem: { c: ['"abc".chars().forEach(System.out::print)     979899', '.mapToObj(c -> (char) c)                     a b c', '"a😀".chars().count() = 3 · codePoints().count() = 2'], hl: [0, 2] } }, note: '"hello".chars().mapToObj(c -> String.valueOf((char) c)).collect(Collectors.joining("-"))   // h-e-l-l-o', m: ['3', '0', '2 units'] },
    { tag: 'CONCEPT', n: 'Index loops', h: '`IntStream.range` as an index loop',
      p: ['When the element alone is not enough, stream the **indexes**: `IntStream.range(0, list.size()).filter(i -> i % 2 == 0).mapToObj(list::get)` takes every other element; `IntStream.range(0, a.length).filter(i -> a[i] != b[i]).count()` compares two arrays position by position; `IntStream.range(1, xs.size()).map(i -> xs.get(i) - xs.get(i - 1))` computes differences between neighbours.',
        'It works well for random-access sources (arrays, `ArrayList`); on a `LinkedList`, `get(i)` is O(n) and the pipeline becomes O(n²). Nested ranges produce pairs: `IntStream.range(0, n).boxed().flatMap(i -> IntStream.range(i + 1, n).mapToObj(j -> i + "-" + j))`. Past two levels, or with `break` logic, a plain `for` loop is clearer.'],
      c: ['tip', 'IntStream.range over indexes suits arrays and ArrayList; never over LinkedList.get(i).'], on: ['prim'], o: { mem: { c: ['range(0, n).filter(i -> i % 2 == 0).mapToObj(list::get)   every other', 'range(0, a.length).filter(i -> a[i] != b[i]).count()     differences', 'range(1, n).map(i -> x[i] - x[i - 1])                   neighbours'], hl: [1] } }, note: 'long diff = IntStream.range(0, a.length).filter(i -> a[i] != b[i]).count();', m: ['n', '0', '4'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'What primitive streams cannot do',
      p: ['Primitive streams have no `collect(Collector)`, so no `groupingBy`, `joining` or `toList()` (Java 16 added `toList()` only to `Stream`). Box first (`boxed().collect(...)`), or collect with the three-argument form, or reach for a domain object stream instead. There is no `sorted(Comparator)`, no `min(Comparator)`, and the optionals have no `map`.',
        'So the usual shape is: **object stream** for selecting and grouping, **primitive stream** for the arithmetic at the end: `orders.stream().filter(Order::paid).mapToLong(Order::cents).sum()`. For grouped arithmetic, use the primitive-aware collectors on the object stream (`summingLong`, `averagingDouble`, `summarizingInt`) rather than converting each group by hand.'],
      c: ['tip', 'Select and group with Stream<T>; switch to a primitive stream for the final arithmetic.'], on: ['obj', 'prim', 'stat'], o: { mem: { c: ['IntStream: no collect(Collector), no toList(), no sorted(cmp)', 'boxed().collect(groupingBy(...)) when needed', 'grouped arithmetic: summingLong / averagingDouble on Stream<T>'], hl: [0] } }, note: 'long cents = orders.stream().filter(Order::paid).mapToLong(Order::cents).sum();', m: ['n', 'edges', '-'] },
    { tag: 'CASE', n: 'Exam scores', h: 'Case: statistics and a histogram of scores',
      p: ['Scores arrive as `int[] scores`. Basic statistics in one pass: `IntSummaryStatistics st = Arrays.stream(scores).summaryStatistics()`. Pass rate: `Arrays.stream(scores).filter(s -> s >= 50).count() * 100.0 / scores.length`. Top three distinct scores: `Arrays.stream(scores).boxed().sorted(Comparator.reverseOrder()).distinct().limit(3).toList()`.',
        'A histogram of 10-point buckets is grouping, so box at that point: `Arrays.stream(scores).boxed().collect(groupingBy(s -> s / 10 * 10, TreeMap::new, counting()))`. Note the deliberate integer division `s / 10 * 10` to floor to the bucket. The code reads as the questions: statistics, pass rate, top three, histogram, each one pipeline, with boxing only where an object API is required.'],
      c: ['tip', 's / 10 * 10 floors to a bucket; integer division is a feature here.'], on: ['prim', 'stat'], o: { mem: { c: ['summaryStatistics → count, sum, min, max, average', 'filter(s >= 50).count() * 100.0 / n → pass rate', 'boxed().collect(groupingBy(s / 10 * 10, TreeMap::new, counting()))'], hl: [2] } }, note: 'Arrays.stream(scores).boxed().collect(groupingBy(s -> s / 10 * 10, TreeMap::new, counting()))', m: ['8', '8', '4'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: primitive streams',
      p: ['`IntStream`, `LongStream` and `DoubleStream` carry raw values and add `sum`, `average`, `min`, `max` and `summaryStatistics`. Create them with `range`/`rangeClosed`, `Arrays.stream`, `of`, `iterate`, `chars`/`codePoints`; convert with `mapToInt`/`mapToObj`/`boxed`/`asLongStream`. `average`, `min` and `max` return primitive optionals with `getAsInt`/`orElse` and no `map`.',
        '`IntStream.sum()` overflows silently: widen with `asLongStream` or `mapToLong`. `chars()` yields UTF-16 units; use `codePoints()` for emoji. There is no `collect(Collector)` or `toList()` on primitive streams, so box at the edge. Next: parallel streams, how they split work across the ForkJoin common pool, and the many cases where they make things slower.'],
      c: ['key', 'Compute in primitives, box at the edges, widen before summing, codePoints for real characters.'], on: ['obj', 'prim', 'stat', 'opt'], note: 'IntStream.rangeClosed(1, n) · mapToInt(...).sum() · summaryStatistics() · boxed() · asLongStream()', m: ['n', '0', '4'],
      table: [['Need', 'Use'], ['Sum of int fields', 'mapToInt(f).sum()'], ['Big sums', 'mapToLong(f).sum() / asLongStream()'], ['Average of empty', 'average().orElse(0.0)'], ['count/sum/min/max/avg', 'summaryStatistics()'], ['Primitive → List', 'boxed().toList()'], ['Objects from ints', 'mapToObj(i -> …)'], ['Characters incl. emoji', 'codePoints()']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        // sources
        System.out.println(IntStream.range(0, 5).boxed().toList() + " " + IntStream.rangeClosed(1, 5).boxed().toList());
        System.out.println(IntStream.rangeClosed(1, 100).sum());
        System.out.println(IntStream.iterate(1, i -> i <= 64, i -> i * 2).boxed().toList());

        // conversions
        List<Integer> nums = List.of(4, 8, 6, 2);
        int total = nums.stream().mapToInt(Integer::intValue).sum();
        List<String> labels = IntStream.range(0, nums.size()).mapToObj(i -> i + ":" + nums.get(i)).toList();
        System.out.println(total + " " + labels);

        // terminal ops and primitive optionals
        System.out.println(IntStream.of(4, 8, 6).average() + " " + IntStream.of(4, 8, 6).max());
        System.out.println(IntStream.empty().average() + " " + IntStream.empty().sum());
        System.out.println(IntStream.of(4, 8, 6).max().getAsInt() * 2 + " " + IntStream.empty().max().orElse(-1));

        // summaryStatistics in one pass
        IntSummaryStatistics st = Stream.of("stream", "map", "collect", "reduce", "op").mapToInt(String::length).summaryStatistics();
        System.out.println(st);
        System.out.println(new IntSummaryStatistics().getMin() + " " + new IntSummaryStatistics().getAverage());

        // overflow
        System.out.println(IntStream.rangeClosed(1, 100_000).sum() + " vs " + IntStream.rangeClosed(1, 100_000).asLongStream().sum());
        try {
            IntStream.of(Integer.MAX_VALUE, 1).reduce(0, Math::addExact);
        } catch (ArithmeticException e) {
            System.out.println("addExact: " + e.getMessage());
        }

        // chars vs codePoints
        "abc".chars().forEach(System.out::print);
        System.out.println();
        System.out.println("hello".chars().mapToObj(c -> String.valueOf((char) c)).collect(Collectors.joining("-")));
        String s = "a\\uD83D\\uDE00b";
        System.out.println(s.chars().count() + " units, " + s.codePoints().count() + " code points");

        // descending sort and index loops
        int[] a = {3, 1, 4, 1, 5};
        int[] b = {3, 2, 4, 0, 5};
        System.out.println(Arrays.stream(a).boxed().sorted(Comparator.reverseOrder()).toList());
        System.out.println(IntStream.range(0, a.length).filter(i -> a[i] != b[i]).count() + " positions differ");
        System.out.println(IntStream.range(1, a.length).map(i -> a[i] - a[i - 1]).boxed().toList());

        // the exam case
        int[] scores = {72, 45, 88, 91, 67, 50, 39, 88};
        System.out.println(Arrays.stream(scores).summaryStatistics());
        System.out.println("pass " + Arrays.stream(scores).filter(x -> x >= 50).count() * 100.0 / scores.length + "%");
        System.out.println(Arrays.stream(scores).boxed().sorted(Comparator.reverseOrder()).distinct().limit(3).toList());
        System.out.println("histogram " + Arrays.stream(scores).boxed().collect(Collectors.groupingBy(x -> x / 10 * 10, TreeMap::new, Collectors.counting())));
    }
}`, out: `[0, 1, 2, 3, 4] [1, 2, 3, 4, 5]
5050
[1, 2, 4, 8, 16, 32, 64]
20 [0:4, 1:8, 2:6, 3:2]
OptionalDouble[6.0] OptionalInt[8]
OptionalDouble.empty 0
16 -1
IntSummaryStatistics{count=5, sum=24, min=2, average=4.800000, max=7}
2147483647 0.0
705082704 vs 5000050000
addExact: integer overflow
979899
h-e-l-l-o
4 units, 3 code points
[5, 4, 3, 1, 1]
2 positions differ
[-2, 3, -3, 4]
IntSummaryStatistics{count=8, sum=540, min=39, average=67.500000, max=91}
pass 75.0%
[91, 88, 72]
histogram {30=1, 40=1, 50=1, 60=1, 70=1, 80=2, 90=1}` },
  quiz: [
    ['What does `IntStream.of(1, 2).average()` return?', ['1.5', 'OptionalDouble[1.5]', 'OptionalInt[1]'], 1, 'average returns OptionalDouble, empty for an empty stream.'],
    ['Why can `IntStream.rangeClosed(1, 100_000).sum()` be wrong?', ['range excludes the end', 'sum returns an int and overflows silently', 'IntStream cannot sum'], 1, 'Use asLongStream().sum().'],
    ['How do you turn an IntStream into a List<Integer>?', ['toList()', 'collect(Collectors.toList())', 'boxed().toList()'], 2, 'IntStream has no toList or collect(Collector).'],
  ],
  cheat: ['IntStream / LongStream / DoubleStream only; char, short, byte → int; float → double.', 'Sources: range [a, b), rangeClosed [a, b], of, Arrays.stream, iterate, generate, chars(), codePoints(), Random.ints.', 'Convert: mapToInt/Long/Double, asLongStream, asDoubleStream, boxed(), mapToObj (map must return int).', 'sum() (0 if empty) · average() OptionalDouble · min/max OptionalInt · count() long · toArray() int[].', 'OptionalInt: getAsInt, orElse, orElseThrow, ifPresent, isEmpty (11); no map/filter.', 'summaryStatistics(): count, sum (long), min, max, average in one pass; empty → min MAX_VALUE.', 'IntStream.sum() overflows silently → asLongStream().sum() / mapToLong; Math::addExact to detect.', 'No collect(Collector), toList(), sorted(cmp) on primitive streams → boxed(). chars() = UTF-16 units; codePoints() for emoji.'],
}),
'parallel-streams': lesson({
  min: 24,
  v: 'Java 8',
  learn: ['Turn a stream parallel and explain how the `Spliterator` splits the source into chunks', 'Describe the ForkJoin common pool, work stealing, and how its parallelism is chosen', 'Predict which operations keep encounter order in parallel (`toList`, `findFirst`, `forEachOrdered`) and which do not (`forEach`, `findAny`)', 'Recognise the three classic bugs: shared mutable state, a bad identity or combiner, and blocking work in the common pool', 'Decide when parallel helps (large N, expensive per-element work, good splitters) and when it hurts', 'Measure instead of guessing, and know why parallel streams are rarely right inside a busy server'],
  met: ['Elements', 'Threads', 'Speed-up'],
  boxes: [['split', 'Spliterator', 'cut', 'trySplit()'], ['pool', 'Common pool', 'server', 'cores − 1 workers'], ['work', 'Chunks', 'grid', 'same pipeline per chunk'], ['merge', 'Combine', 'layers', 'merge partial results']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE PIPELINE, SPLIT FOUR WAYS', c: ['[1 … 1 000 000]  trySplit → [1 … 500 000] + [500 001 … 1 000 000]', 'each half splits again → 4 chunks, one task each', 'workers + calling thread run the chunks, idle ones steal tasks', 'partial sums combined: s1 + s2 + s3 + s4'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One word makes it parallel. Should you type it?',
      p: ['`list.parallelStream()` or `stream.parallel()` asks the library to split the work across CPU cores. Nothing else in the pipeline changes: the same `filter`, `map` and `sum` now run on several threads at once and the partial results are combined at the end. On an 8-core laptop a CPU-heavy computation over a large array can finish 5 to 7 times faster.',
        'It can also make code slower, use cores a web server needed for requests, return wrong results from code that was correct sequentially, and produce output in a different order every run. Whether the one word helps depends on the source, the size, the cost per element, and the operations involved. This lesson explains the machinery underneath, so the decision becomes reasoning rather than hope.'],
      c: ['key', 'Parallel streams trade coordination overhead for using more cores: it pays only when there is enough work to share.'], on: ['split', 'pool', 'work', 'merge'], o: { mem: { hl: [0, 3] } }, note: 'long primes = LongStream.rangeClosed(2, 5_000_000).parallel().filter(Main::isPrime).count();', m: ['5·10⁶', '8', '≈6×'] },
    { tag: 'CONCEPT', n: 'Turning it on', h: '`parallel()`, `parallelStream()` and the last-call-wins rule',
      p: ['`collection.parallelStream()` creates a parallel stream; `stream.parallel()` and `stream.sequential()` switch an existing one, and `isParallel()` reports the mode. The mode belongs to the **whole pipeline**, not to individual stages: the last `parallel()` or `sequential()` call before the terminal operation decides how everything runs. `s.parallel().map(f).sequential().filter(p).count()` runs entirely sequentially.',
        'So you cannot make “just the expensive `map`” parallel and keep the rest sequential within one pipeline. If part of the work must be ordered or single-threaded, split it into two pipelines: collect the parallel part into a list, then stream that list sequentially. Libraries should generally accept a stream as given and not flip its mode behind the caller’s back.'],
      c: ['warn', 'parallel()/sequential() set a flag for the entire pipeline: the last call before the terminal op wins.'], on: ['work'], o: { mem: { c: ['list.parallelStream()', 'stream.parallel()  ·  stream.sequential()  ·  isParallel()', 's.parallel().map(f).sequential().count()   → all sequential'], hl: [2] } }, note: 'Stream.of(1, 2, 3).parallel().map(x -> x).sequential().isParallel()   // false', m: ['3', '1', '-'] },
    { tag: 'THEORY', n: 'Spliterator', h: 'Theory: the Spliterator decides how well a source splits',
      p: ['Every source supplies a `Spliterator`. Besides `tryAdvance` (iterate one element), it has `trySplit()`, which hands off a part of the remaining elements as a new spliterator, and `estimateSize()`. The framework splits recursively until chunks are small enough (roughly size ÷ (4 × parallelism)), then runs each chunk as a task. Characteristics such as `SIZED` and `SUBSIZED` say whether chunk sizes are known exactly.',
        'Arrays, `ArrayList` and `IntStream.range` split perfectly: halving an index range is O(1) and both halves have exact sizes. `HashSet` and `HashMap` split by bucket ranges, reasonably well. `LinkedList` must walk nodes to split and splits badly; `Stream.iterate`, `BufferedReader.lines()` and generic `Iterator`-based sources split by copying batches into arrays, with poor balance. A bad splitter alone can erase the parallel gain.'],
      c: ['key', 'Arrays, ArrayList and ranges split in O(1) into exact halves; linked and iterator-based sources split poorly.'], on: ['split'], f: [['split', 'work', 'good', 'chunks']], o: { mem: { c: ['ArrayList / array / IntStream.range   excellent (O(1), SIZED, SUBSIZED)', 'HashSet / HashMap / TreeSet           good', 'LinkedList / Stream.iterate / lines()  poor (sequential walk, batches)'], hl: [0, 2] } }, note: 'Spliterator<Integer> s = list.spliterator();   Spliterator<Integer> half = s.trySplit();', m: ['8', '-', '-'] },
    { tag: 'THEORY', n: 'Common pool', h: 'Theory: the ForkJoin common pool and work stealing',
      p: ['Parallel streams run on `ForkJoinPool.commonPool()`, one JVM-wide pool shared by every parallel stream and by `CompletableFuture`’s default async methods. Its parallelism defaults to `availableProcessors() − 1`, because the **calling thread also works** on chunks: on 8 cores, 7 workers plus the caller. The system property `java.util.concurrent.ForkJoinPool.common.parallelism` changes it for the whole JVM.',
        'Each worker has a double-ended task queue. A task that splits pushes one half onto its own queue and keeps working on the other; idle workers **steal** from the other end of busy workers’ queues. Work stealing balances uneven chunks automatically, as long as the tasks are CPU-bound. Inside a container, `availableProcessors()` reflects the CPU limit (cgroup-aware since Java 10), so a pod with a 2-CPU limit gets a pool of 1 worker.'],
      c: ['tip', 'Parallelism = availableProcessors() − 1 workers + the calling thread; in a container, the CPU limit decides.'], on: ['pool'], f: [['pool', 'work', 'good', 'steal idle work']], o: { mem: { c: ['8 cores → common pool parallelism 7 (+ caller)', 'each worker: deque of tasks, LIFO for itself', 'idle worker steals FIFO from another deque', '-Djava.util.concurrent.ForkJoinPool.common.parallelism=4'], hl: [0, 2] } }, note: 'ForkJoinPool.commonPool().getParallelism()   // cores − 1', m: ['n', 'cores', '-'] },
    { tag: 'CONCEPT', n: 'Order', h: 'Which operations keep encounter order in parallel',
      p: ['Parallel does **not** mean shuffled. For an ordered source (a `List`, an array, a range), `toList()`, `collect(toList())`, `toArray()`, `reduce`, `findFirst`, `limit`, `skip` and `sorted` all respect encounter order: the result equals the sequential one. Chunks are processed out of order, but results are assembled in order. `forEachOrdered(action)` also runs actions in encounter order, giving up most of the parallelism for that step.',
        'Operations defined without order expose the nondeterminism: `forEach` runs actions in whatever order threads reach them, and `findAny` returns whichever match a thread finds first. When order does not matter, say so: `unordered()` lets `limit`, `skip` and `distinct` avoid expensive order bookkeeping, and `findAny` avoids waiting for earlier chunks. Printing from `forEach` in parallel gives a different order on every run.'],
      c: ['key', 'Ordered source + toList/findFirst/reduce = same result as sequential. forEach and findAny are unordered.'], on: ['work', 'merge'], o: { mem: { c: ['range(0, 8).parallel().boxed().toList()   [0, 1, …, 7] every time', 'range(0, 8).parallel().forEach(print)      5 6 0 7 2 … varies', 'forEachOrdered(print)                    0 1 2 … 7, less parallel', 'findAny vs findFirst: any match vs first match'], hl: [0, 1] } }, note: 'IntStream.range(0, 8).parallel().forEachOrdered(System.out::print)   // 01234567', m: ['8', '8', '-'] },
    { tag: 'PROBLEM', n: 'Shared state', h: 'Bug 1: mutating shared state from parallel lambdas',
      p: ['`List<Integer> out = new ArrayList<>(); range.parallel().forEach(out::add);` looks harmless. `ArrayList.add` is not thread-safe: two threads read the same size, write into the same slot, and one element is lost; a resize racing with an add throws `ArrayIndexOutOfBoundsException`. The same applies to `HashMap.put`, `int[] counter` updates and `StringBuilder.append` from `map` or `peek`.',
        'Wrapping the collection with `Collections.synchronizedList` makes it correct but serialises every add, so the parallel stream becomes slower than a sequential one. The correct fix is the one from lesson 3: let the stream accumulate with `collect` or `toList()`, which gives each chunk its own container and merges them. Counters become `count()`, `sum()` or `groupingBy(..., counting())`.'],
      c: ['warn', 'Never add to an outer collection from a parallel lambda: collect instead, and the bug and the lock both disappear.'], bad: ['work'], on: ['merge'], o: { mem: { c: ['forEach(out::add) on ArrayList   → lost elements, AIOOBE', 'synchronizedList                 → correct but serial', 'toList() / collect(...)          → per-chunk containers, merged'], hl: [0, 2] } }, note: 'List<Integer> out = IntStream.range(0, 10_000).parallel().boxed().toList();   // not forEach(out::add)', m: ['10⁴', '8', '✗'] },
    { tag: 'PROBLEM', n: 'Identity & combiner', h: 'Bug 2: an identity or combiner that only works sequentially',
      p: ['Lesson 3’s rules become visible here. Each chunk starts from the identity, so `reduce(10, Integer::sum)` over four elements split into four chunks returns 50, not 20. A non-associative operator (`(a, b) -> a - b`, an average of averages) gives results that depend on how the source happened to split, which depends on the core count. A three-argument `reduce` or a custom collector with a wrong combiner passes every sequential test.',
        'Write a test that runs the reduction over a few thousand elements both sequentially and in parallel and compares the results. Prefer built-in reductions (`sum`, `count`, `max`, the `Collectors`), whose identities and combiners are correct, and compute averages as sum and count combined at the end, which is exactly what `averagingInt` and `summaryStatistics` do.'],
      c: ['warn', 'Test custom reductions in parallel: sequential streams never exercise the identity per chunk or the combiner.'], bad: ['merge'], o: { mem: { c: ['sequential: 10 + 1 + 2 + 3 + 4 = 20', 'parallel:   (10+1) + (10+2) + (10+3) + (10+4) = 50', 'average of averages ≠ average: combine sums and counts'], hl: [1] } }, note: 'Stream.of(1, 2, 3, 4).parallel().reduce(10, Integer::sum)   // 50', m: ['4', '4', '✗'] },
    { tag: 'PROBLEM', n: 'Blocking', h: 'Bug 3: blocking calls inside the common pool',
      p: ['The common pool has about one thread per core and is shared by the whole JVM. A parallel stream that calls a REST service or a database per element, `ids.parallelStream().map(client::fetch).toList()`, parks those few threads on network I/O. The stream is barely faster than sequential (7 concurrent calls on 8 cores), and meanwhile every other parallel stream and default `CompletableFuture.supplyAsync` in the JVM waits for a free thread.',
        'For I/O-bound fan-out, use an `ExecutorService` sized for the I/O or, since Java 21, virtual threads: `Executors.newVirtualThreadPerTaskExecutor()` (module F). A widely shared trick, running the stream inside `customPool.submit(() -> list.parallelStream()...).get()`, makes the stream use the custom pool because tasks fork into the pool of the thread that started them; it works, but relies on an implementation detail and still uses CPU-style splitting for I/O.'],
      c: ['warn', 'I/O in a parallel stream starves the JVM-wide common pool: use an executor or virtual threads for I/O fan-out.'], bad: ['pool'], o: { mem: { c: ['ids.parallelStream().map(http::get)   7 threads blocked on I/O', 'other parallel streams + CompletableFuture.supplyAsync wait', 'I/O fan-out → ExecutorService / virtual threads (21)'], hl: [0, 1] } }, note: 'try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { ... }   // I/O fan-out, not parallelStream', m: ['n', '7 blocked', '≈1×'] },
    { tag: 'TRADE-OFF', n: 'When it hurts', h: 'When parallel makes things slower',
      p: ['Splitting, task scheduling, thread hand-off and combining cost tens of microseconds. A rule of thumb from Brian Goetz’s guidance is the **NQ model**: N elements times Q, the cost per element, should exceed roughly 10,000 simple operations before parallel can win. Summing 1,000 ints is far below that; testing 5 million numbers for primality is far above. Cheap work over small or medium collections is usually slower in parallel.',
        'Other parallel-unfriendly traits: a poorly splitting source (`LinkedList`, `iterate`), boxing-dominated work, order-dependent operations on ordered streams (`limit`, `skip`, `findFirst`, `distinct`, which must buffer and coordinate), `sorted` (parallel merge sort helps only for big arrays), and collectors that merge large maps (`groupingBy` merges per-chunk `HashMap`s; `groupingByConcurrent` avoids that). Memory bandwidth also caps speed-up for trivial per-element work.'],
      c: ['tip', 'NQ model: elements × cost per element should exceed ~10,000 before parallel has a chance.'], on: ['split', 'merge'], bad: ['work'], o: { mem: { c: ['N × Q < 10⁴    → sequential', 'LinkedList, iterate, limit/skip/findFirst on ordered → poor', 'groupingBy merges maps → groupingByConcurrent', 'large array, CPU-heavy map/filter → good'], hl: [0, 3] } }, note: 'IntStream.range(0, 1_000).parallel().sum()   // slower than sequential', m: ['10³', '8', '<1×'] },
    { tag: 'THEORY', n: 'Amdahl', h: 'Theory: why 8 cores rarely give 8×',
      p: ['**Amdahl’s law**: if a fraction `s` of the work is sequential, the speed-up on `p` cores is at most `1 / (s + (1 − s) / p)`. With 10% sequential work (splitting, combining, the final `toList` copy), 8 cores give at most 4.7×, and infinitely many cores at most 10×. Combining results is the hidden sequential part: concatenating lists, merging maps, the last few additions.',
        'Hardware adds its own limits. Simple operations over big arrays become **memory-bound**: the cores wait on RAM, not on arithmetic, so doubling cores adds little. Hyper-threads share execution units, so 8 logical cores may behave like 4. JIT warm-up also differs: the first runs are interpreted. These are the reasons a benchmark is the only reliable answer.'],
      c: ['key', 'Speed-up ≤ 1 / (s + (1 − s) / p): the sequential fraction, not the core count, sets the ceiling.'], on: ['merge'], o: { mem: { c: ['s = 10%, p = 8   → ≤ 4.7×', 's = 10%, p = ∞   → ≤ 10×', 'memory-bound loops: more cores, same RAM bandwidth'], hl: [0] } }, note: 'speedup ≤ 1 / (0.1 + 0.9 / 8) ≈ 4.7', m: ['n', '8', '≤4.7×'] },
    { tag: 'CONCEPT', n: 'Measure', h: 'Measure with JMH, not with one nanoTime',
      p: ['A single `System.nanoTime()` around a stream call measures class loading, interpretation, JIT compilation and garbage collection as much as the stream itself, and the first parallel call also pays for starting the pool threads. Results of such micro-measurements routinely point in the wrong direction.',
        'Use **JMH** (the Java Microbenchmark Harness from the OpenJDK project): it forks fresh JVMs, runs warm-up iterations until the JIT has settled, prevents dead-code elimination with `Blackhole`, and reports averages with error bars. Benchmark sequential and parallel versions at realistic N, on hardware like production, and remember that in production other work competes for the same cores.'],
      c: ['tip', 'Benchmark with JMH at realistic sizes on production-like hardware; never trust one nanoTime around a cold call.'], on: ['work'], o: { mem: { c: ['@Benchmark @Fork(2) @Warmup(iterations = 5)', 'Blackhole.consume(result)  // no dead-code elimination', 'compare seq vs parallel at N = 10³, 10⁶, 10⁸'], hl: [0] } }, note: '@Benchmark public long par() { return LongStream.rangeClosed(1, N).parallel().filter(Main::isPrime).count(); }', m: ['-', '-', 'measured'] },
    { tag: 'CASE', n: 'Server context', h: 'Case: parallel streams inside a web server',
      p: ['A batch job or a CLI tool owns the whole machine, so spreading one computation over all cores is pure gain. A web server is different: it already runs dozens of requests concurrently on a thread pool sized for the cores. If request handlers use parallel streams, they compete for the one common pool; under load, total throughput drops, and latency becomes unpredictable because one request’s stream waits for another’s tasks.',
        'So in services, keep request-path streams sequential and get concurrency from handling many requests at once. Use parallel streams for genuinely CPU-heavy, large, one-off computations (report generation in a batch job, image processing, simulations), ideally isolated on their own pool. When reviewing code, `parallelStream()` in a controller or service method deserves a question.'],
      c: ['tip', 'Services get concurrency from requests; keep request-path streams sequential.'], on: ['pool'], bad: ['work'], o: { mem: { c: ['batch / CLI: one job, all cores → parallel can pay', 'web server: many requests already use the cores', 'parallelStream() in a controller → review it'], hl: [1, 2] } }, note: 'orders.stream()   // not parallelStream() in a request handler', m: ['n', 'shared', '?'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: parallel stream checklist',
      p: ['A parallel stream splits its source through the `Spliterator` and runs chunks on the JVM-wide ForkJoin common pool (cores − 1 workers plus the caller), with work stealing for balance. The last `parallel()`/`sequential()` call decides the mode of the whole pipeline. Ordered sources keep their order for `toList`, `findFirst` and `reduce`; `forEach` and `findAny` do not.',
        'Parallel pays when N × Q is large, the source splits well, the work is CPU-bound and stateless, and reductions use correct identities and combiners. It hurts with small inputs, `LinkedList`/`iterate` sources, order-sensitive operations, shared mutable state, I/O in the common pool, and inside busy servers. Measure with JMH. Next: Java 24’s stream gatherers, custom intermediate operations.'],
      c: ['key', 'Big, CPU-bound, well-splitting, stateless, measured: all five, or stay sequential.'], on: ['split', 'pool', 'work', 'merge'], note: 'parallel when: N × Q > 10⁴ · array/ArrayList/range · no shared state · no I/O · benchmarked', m: ['n', 'cores', 'measured'],
      table: [['Situation', 'Parallel?'], ['10⁷ elements, CPU-heavy map', 'likely faster'], ['1 000 ints summed', 'slower'], ['LinkedList / iterate source', 'poor splitting'], ['forEach(out::add)', 'bug: use collect'], ['HTTP call per element', 'no: executor / virtual threads'], ['inside a request handler', 'usually no'], ['order needed', 'toList / forEachOrdered']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', local: 'real parallelism: thread scheduling and core counts differ in the browser JVM', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

public class Main {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        for (long d = 2; d * d <= n; d++) if (n % d == 0) return false;
        return true;
    }

    public static void main(String[] args) throws Exception {
        // same answer sequentially and in parallel when the operations are well behaved
        long seq = LongStream.rangeClosed(1, 200_000).filter(Main::isPrime).count();
        long par = LongStream.rangeClosed(1, 200_000).parallel().filter(Main::isPrime).count();
        System.out.println("primes " + seq + " " + par);

        // the mode belongs to the whole pipeline: last call wins
        System.out.println(Stream.of(1, 2, 3).parallel().map(x -> x).sequential().isParallel());

        // encounter order is kept by toList, findFirst and forEachOrdered
        System.out.println(IntStream.range(0, 10).parallel().map(x -> x * x).boxed().toList());
        System.out.println(IntStream.range(0, 1_000).parallel().filter(x -> x % 7 == 3).findFirst().getAsInt());
        IntStream.range(0, 10).parallel().forEachOrdered(System.out::print);
        System.out.println();

        // a Spliterator splits an ArrayList into exact halves
        List<Integer> list = new ArrayList<>(IntStream.range(0, 8).boxed().toList());
        Spliterator<Integer> right = list.spliterator();
        Spliterator<Integer> left = right.trySplit();
        System.out.println("split " + left.estimateSize() + " + " + right.estimateSize()
            + ", SUBSIZED " + right.hasCharacteristics(Spliterator.SUBSIZED));

        // bug: shared ArrayList vs collect
        List<Integer> shared = Collections.synchronizedList(new ArrayList<>());
        IntStream.range(0, 10_000).parallel().forEach(shared::add);
        List<Integer> collected = IntStream.range(0, 10_000).parallel().boxed().toList();
        System.out.println("synchronized size " + shared.size() + ", collected size " + collected.size()
            + ", collected in order " + collected.equals(IntStream.range(0, 10_000).boxed().toList()));

        // bug: identity used once per chunk
        System.out.println("reduce(10, sum): seq " + Stream.of(1, 2, 3, 4).reduce(10, Integer::sum)
            + ", par " + Stream.of(1, 2, 3, 4).parallel().reduce(10, Integer::sum));

        // groupingByConcurrent for parallel counting
        ConcurrentMap<Integer, Long> byMod = IntStream.range(0, 9_000).parallel().boxed()
            .collect(Collectors.groupingByConcurrent(x -> x % 3, Collectors.counting()));
        System.out.println(new TreeMap<>(byMod));

        // a dedicated pool instead of the common pool
        ForkJoinPool pool = new ForkJoinPool(2);
        long inPool = pool.submit(() -> LongStream.rangeClosed(1, 100_000).parallel().filter(Main::isPrime).count()).get();
        pool.shutdown();
        System.out.println("primes in own pool " + inPool);
    }
}`, out: `primes 17984 17984
false
[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
3
0123456789
split 4 + 4, SUBSIZED true
synchronized size 10000, collected size 10000, collected in order true
reduce(10, sum): seq 20, par 50
{0=3000, 1=3000, 2=3000}
primes in own pool 9592` },
  quiz: [
    ['`s.parallel().map(f).sequential().count()` runs…', ['map in parallel, count sequentially', 'entirely sequentially', 'entirely in parallel'], 1, 'The last parallel()/sequential() call decides for the whole pipeline.'],
    ['Does `IntStream.range(0, 10).parallel().boxed().toList()` keep the order 0..9?', ['Yes, toList respects encounter order', 'No, it is shuffled', 'Only on one core'], 0, 'Ordered source + toList gives the sequential result.'],
    ['Why is calling a REST API per element in a parallel stream a bad idea?', ['Streams cannot do I/O', 'It blocks the few JVM-wide common-pool threads', 'HTTP is not thread-safe'], 1, 'Use an executor or virtual threads for I/O fan-out.'],
  ],
  cheat: ['parallelStream() / parallel() / sequential(): last call before the terminal op sets the mode for the whole pipeline.', 'Spliterator.trySplit splits recursively; arrays, ArrayList, ranges split best; LinkedList, iterate, lines() poorly.', 'ForkJoinPool.commonPool(): parallelism = cores − 1 + caller; work stealing; shared by all parallel streams and CompletableFuture.', 'Order kept: toList, collect, reduce, findFirst, limit, forEachOrdered. Not kept: forEach, findAny. unordered() relaxes.', 'Bugs: forEach(out::add) (use collect), bad identity/non-associative op, blocking I/O in the common pool.', 'NQ model: N × Q > ~10⁴ before parallel can win; Amdahl caps the speed-up.', 'groupingByConcurrent avoids map merging; custom ForkJoinPool.submit(() -> …).get() isolates (implementation detail).', 'Measure with JMH; keep request-path streams sequential in servers.'],
}),
'stream-gatherers': lesson({
  min: 24,
  v: 'Java 24',
  learn: ['Explain the gap gatherers fill: custom intermediate operations, as collectors are custom terminal ones', 'Use the built-in gatherers `windowFixed`, `windowSliding`, `fold`, `scan` and `mapConcurrent`', 'Describe the `Gatherer` interface: initializer, integrator, combiner, finisher, and the `Downstream` it pushes to', 'Write sequential gatherers with state (`distinctBy`, deduplicate consecutive) using `Gatherer.ofSequential`', 'Short-circuit from a gatherer and mark integrators greedy', 'Know the history (preview in 22 and 23, final in 24) and what code needs to run it'],
  met: ['In', 'Out', 'State'],
  boxes: [['init', 'Initializer', 'sparkle', 'new state'], ['integ', 'Integrator', 'gear', '(state, x, down) → bool'], ['fin', 'Finisher', 'check', 'flush remaining'], ['down', 'Downstream', 'route', 'push(r) → next stage']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BUILT-IN GATHERERS ON 1 2 3 4 5', c: ['windowFixed(2)      [1, 2] [3, 4] [5]', 'windowSliding(3)    [1, 2, 3] [2, 3, 4] [3, 4, 5]', 'scan(0, +)          1 3 6 10 15', 'fold(0, +)          15'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The intermediate operations the Stream API never had',
      p: ['Collectors let anyone write a new **terminal** operation, but the set of **intermediate** operations was fixed: `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit` and a few more. Everyday needs did not fit: group elements into batches of 100 for a bulk insert, a moving average over the last 7 days, running totals, “distinct by customer id”, stop after the first error but include it. Each required collecting to a list and looping, or a stateful lambda that broke in parallel.',
        'Java 24 finalised **stream gatherers** (JEP 485): `stream.gather(gatherer)` is to intermediate operations what `collect(collector)` is to terminal ones. A `Gatherer` can transform elements one-to-one, one-to-many, many-to-one or many-to-many, keep state, stop early, and flush at the end. `java.util.stream.Gatherers` ships five ready-made ones; this lesson uses them and then writes custom ones.'],
      c: ['key', 'gather(Gatherer) is the extension point for intermediate operations, as collect(Collector) is for terminal ones.'], on: ['integ', 'down'], o: { mem: { hl: [0, 1] } }, note: 'orders.stream().gather(Gatherers.windowFixed(100)).forEach(repo::insertBatch);', m: ['n', 'n / 100', 'batch'], v: 'Java 24' },
    { tag: 'VERSION', n: 'History', h: 'Preview in 22 and 23, final in 24',
      p: ['Gatherers were proposed by Viktor Klang (Oracle) and shipped as a **preview** in Java 22 (JEP 461) and a second preview in Java 23 (JEP 473), unchanged in substance. Java 24 made them **final** (JEP 485), so from Java 24 on they need no `--enable-preview` flag. Java 25, the LTS release of September 2025, is the first long-term-support version that includes them.',
        'The API lives in `java.util.stream`: the `Gatherer<T, A, R>` interface with its nested `Integrator` and `Downstream`, the `Gatherers` utility class, and the new `Stream.gather` method. Code in this lesson therefore needs JDK 24 or later: the browser JVM here runs Java 21, so the examples show the verified output and a box for pasting yours from a local JDK or an online compiler.'],
      c: ['tip', 'On Java 22/23 the same code compiles only with --enable-preview; from 24 it is standard API.'], on: ['integ'], o: { mem: { c: ['Java 22  JEP 461  preview', 'Java 23  JEP 473  second preview', 'Java 24  JEP 485  final', 'Java 25  LTS with gatherers'], hl: [2] } }, note: 'javac --release 24 Main.java   // no --enable-preview needed', m: ['-', '-', '-'], v: 'Java 24: final' },
    { tag: 'CONCEPT', n: 'gather()', h: '`gather` slots into a pipeline like any other operation',
      p: ['`<R> Stream<R> gather(Gatherer<? super T, ?, R> gatherer)` returns a new stream, so it chains: `stream.filter(...).gather(g1).map(...).gather(g2).toList()`. It is lazy like every intermediate operation, it sees elements one at a time in encounter order, and its output feeds the next stage. Calling `gather` several times composes gatherers; `g1.andThen(g2)` builds the composition as a single reusable object.',
        'The element types can change: `windowFixed(3)` turns a `Stream<Integer>` into a `Stream<List<Integer>>`, `fold` turns it into a one-element stream of the result type. Unlike a collector, a gatherer does not end the pipeline, so after windowing you can keep filtering windows, mapping them to averages, and collecting. Gatherers work on `Stream<T>` only; for `IntStream` box first.'],
      c: ['key', 'gather is lazy, ordered and chainable: it is an intermediate operation you can write yourself.'], on: ['integ', 'down'], f: [['integ', 'down', 'good', 'push results']], o: { mem: { c: ['Stream<Integer>', '.gather(Gatherers.windowFixed(3))   → Stream<List<Integer>>', '.map(w -> w.stream().mapToInt(x -> x).sum())', '.toList()'], hl: [1] } }, note: 'Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(2)).toList()   // [[1, 2], [3, 4], [5]]', m: ['5', '3', 'window'], v: 'Java 24' },
    { tag: 'CONCEPT', n: 'windowFixed', h: '`windowFixed(n)`: consecutive, non-overlapping batches',
      p: ['`Gatherers.windowFixed(n)` groups elements into lists of `n` in encounter order; the last window may be shorter. `1..7` with `windowFixed(3)` gives `[1, 2, 3]`, `[4, 5, 6]`, `[7]`. Each window is an unmodifiable list. `n` must be at least 1, otherwise `IllegalArgumentException`.',
        'Typical uses are batching for I/O (insert 500 rows per statement, send 50 messages per request), pagination of a computed stream, and turning a flat list into rows of a grid. Before gatherers this needed an index trick, `IntStream.range(0, (size + n − 1) / n).mapToObj(i -> list.subList(i * n, Math.min(size, (i + 1) * n)))`, which works only for lists, not for streams of unknown size.'],
      c: ['tip', 'windowFixed(n) on an unbounded or lazily produced stream batches without materialising it first.'], on: ['integ', 'fin'], o: { mem: { c: ['1 2 3 4 5 6 7', 'windowFixed(3)', '[1, 2, 3] [4, 5, 6] [7]   (last one shorter)'], hl: [2] } }, note: 'rows.stream().gather(Gatherers.windowFixed(500)).forEach(batch -> jdbc.batchInsert(batch));', m: ['7', '3', 'list'], v: 'Java 24' },
    { tag: 'CONCEPT', n: 'windowSliding', h: '`windowSliding(n)`: overlapping windows for moving averages',
      p: ['`Gatherers.windowSliding(n)` emits a window for every position: `1..5` with `windowSliding(3)` gives `[1, 2, 3]`, `[2, 3, 4]`, `[3, 4, 5]`. A stream with fewer than `n` elements produces one window containing all of them (`[1, 2]` for `windowSliding(3)` over `1, 2`), and an empty stream produces none.',
        'Sliding windows give moving averages (`.gather(windowSliding(7)).map(w -> w.stream().mapToDouble(d -> d).average().orElseThrow())`), pairwise comparisons with `windowSliding(2)` (detect increases, compute deltas between neighbours, find consecutive duplicates) and n-grams of words. For `windowSliding(2)` over a list this replaces the `IntStream.range(1, n)` index trick from lesson 5 and works on any stream.'],
      c: ['tip', 'windowSliding(2) gives neighbour pairs: deltas, increases and duplicates without indexes.'], on: ['integ'], o: { mem: { c: ['1 2 3 4 5   windowSliding(3)', '[1, 2, 3] [2, 3, 4] [3, 4, 5]', 'moving average: 2.0 3.0 4.0', 'fewer than n elements → one window with all of them'], hl: [1, 2] } }, note: 'prices.stream().gather(Gatherers.windowSliding(2)).filter(w -> w.get(1) > w.get(0)).count()   // rising days', m: ['5', '3', 'list'], v: 'Java 24' },
    { tag: 'CONCEPT', n: 'fold', h: '`fold(initial, folder)`: a reduction that stays in the pipeline',
      p: ['`Gatherers.fold(Supplier<R> initial, BiFunction<R, T, R> folder)` combines all elements into one value, like `reduce`, but emits it as a **one-element stream**, so the pipeline continues: `Stream.of(1, 2, 3, 4).gather(fold(() -> "", (acc, x) -> acc + x)).findFirst()` gives `"1234"`. The result type can differ from the element type, with no combiner needed, because `fold` is sequential.',
        'Use it when a reduction is a step rather than the end, for example folding a batch inside a larger pipeline or producing a summary that is then mapped and collected along with other streams. For a plain final value, `reduce` or a collector remains simpler. The initial value comes from a `Supplier`, so a mutable accumulator is created fresh for each pipeline run.'],
      c: ['key', 'fold = reduce without a combiner whose result flows on as a one-element stream.'], on: ['init', 'integ', 'fin'], o: { mem: { c: ['1 2 3 4', 'fold(() -> "", (acc, x) -> acc + x)', '"1234"   (one element)'], hl: [2] } }, note: 'Stream.of(1, 2, 3, 4).gather(Gatherers.fold(() -> 0, Integer::sum)).toList()   // [10]', m: ['4', '1', 'R'], v: 'Java 24' },
    { tag: 'CONCEPT', n: 'scan', h: '`scan(initial, scanner)`: running totals',
      p: ['`Gatherers.scan(Supplier<R> initial, BiFunction<R, T, R> scanner)` is a prefix scan: it emits the accumulated value **after each element**. `1, 2, 3, 4` with `scan(() -> 0, Integer::sum)` gives `1, 3, 6, 10`; the initial value itself is not emitted. The output has exactly as many elements as the input.',
        'Running totals answer questions like “account balance after each transaction”, “cumulative revenue per month” or “maximum so far” (`scan(() -> Integer.MIN_VALUE, Math::max)`). Before Java 24 this needed a loop or a lambda mutating a captured `int[]`, which is not allowed in parallel streams and is fragile in sequential ones. Like `fold`, `scan` is sequential by nature, since each value depends on all earlier ones.'],
      c: ['tip', 'scan emits one value per input, not including the initial value: 1 2 3 4 → 1 3 6 10.'], on: ['init', 'integ'], f: [['init', 'integ', 'good', 'state']], o: { mem: { c: ['transactions  +100 −30 +50 −20', 'scan(() -> 0, Integer::sum)', 'balances      100  70 120 100'], hl: [2] } }, note: 'Stream.of(100, -30, 50, -20).gather(Gatherers.scan(() -> 0, Integer::sum)).toList()   // [100, 70, 120, 100]', m: ['4', '4', 'R'], v: 'Java 24' },
    { tag: 'CONCEPT', n: 'mapConcurrent', h: '`mapConcurrent(max, f)`: bounded concurrent mapping on virtual threads',
      p: ['`Gatherers.mapConcurrent(int maxConcurrency, Function<T, R> mapper)` runs the mapper on **virtual threads**, at most `maxConcurrency` at a time, and emits results **in encounter order**. `ids.stream().gather(mapConcurrent(16, client::fetch)).toList()` performs up to 16 HTTP calls at once and returns the responses in the same order as the ids, even when later calls finish first.',
        'This is the I/O fan-out tool lesson 6 said parallel streams are not: it does not use the ForkJoin common pool, the concurrency limit protects the remote service, and blocking a virtual thread is cheap. If a mapper throws, the exception is rethrown downstream and the other tasks are cancelled. The stream itself can stay sequential; the concurrency lives inside this one stage.'],
      c: ['key', 'mapConcurrent: virtual threads, a concurrency cap and ordered results: the right shape for I/O fan-out.'], on: ['integ', 'down'], o: { mem: { c: ['ids 1 2 3 4 5 6   mapConcurrent(3, fetch)', 'at most 3 fetches in flight (virtual threads)', 'results emitted in id order: r1 r2 r3 r4 r5 r6'], hl: [1, 2] } }, note: 'List<User> users = ids.stream().gather(Gatherers.mapConcurrent(16, api::fetchUser)).toList();', m: ['n', 'n', '≤ 16 in flight'], v: 'Java 24' },
    { tag: 'THEORY', n: 'Gatherer', h: 'Theory: four functions and a Downstream',
      p: ['`Gatherer<T, A, R>` mirrors `Collector`: **`initializer()`** creates private state of type `A`; **`integrator()`** handles each element, `boolean integrate(A state, T element, Downstream<? super R> downstream)`; **`combiner()`** merges two states for parallel evaluation; **`finisher()`** runs at the end, `(A state, Downstream<? super R> downstream)`, to flush anything buffered, as `windowFixed` does with its last short window.',
        'The difference from a collector is the **`Downstream`**: instead of returning a result, the gatherer calls `downstream.push(r)` zero or more times per element, sending values to the next stage. `push` returns `false` when downstream wants no more (a `limit` or `findFirst` was satisfied), and `isRejecting()` asks the same question. The integrator returns `false` to stop the whole upstream early: that is how a gatherer short-circuits.'],
      c: ['key', 'integrate(state, element, downstream) → push 0..n results; return false to stop early.'], on: ['init', 'integ', 'fin', 'down'], f: [['init', 'integ', 'good', 'state A'], ['integ', 'down', 'good', 'push(r)'], ['fin', 'down', 'good', 'flush']], o: { mem: { c: ['initializer()  → A                 new state', 'integrator()   → (A, T, Downstream) → boolean', 'combiner()     → (A, A) → A        parallel only', 'finisher()     → (A, Downstream) → void'], hl: [1] } }, note: 'Gatherer.ofSequential(State::new, (state, x, down) -> down.push(x), (state, down) -> {})', m: ['n', '0..n', 'A'] },
    { tag: 'CONCEPT', n: 'Custom', h: 'Writing a stateful gatherer: distinctBy',
      p: ['`distinct()` compares whole elements; a common need is “one order per customer”. As a gatherer: `Gatherer.ofSequential(HashSet::new, (seen, order, down) -> seen.add(order.customer()) ? down.push(order) : true)`. The initializer creates a fresh `HashSet` per pipeline run, the integrator pushes an element only when its key is new, and returning `true` for duplicates means “keep going”.',
        'Wrap it in a generic factory, `static <T, K> Gatherer<T, ?, T> distinctBy(Function<? super T, ? extends K> key)`, and it reads like a built-in: `orders.stream().gather(distinctBy(Order::customer)).toList()`. A second classic: drop **consecutive** duplicates, the Unix `uniq`, with state holding the last element seen. State lives in the gatherer, not in captured variables, so it is fresh for every run of the pipeline.'],
      c: ['tip', 'Keep state in the initializer’s object, never in captured fields: each pipeline run gets a fresh one.'], on: ['init', 'integ'], o: { mem: { c: ['initializer: HashSet::new', 'integrator: seen.add(key(x)) ? down.push(x) : true', 'orders.stream().gather(distinctBy(Order::customer))'], hl: [1] } }, note: 'Stream.of("apple", "avocado", "banana", "blueberry").gather(distinctBy(s -> s.charAt(0))).toList()   // [apple, banana]', m: ['4', '2', 'Set'] },
    { tag: 'CONCEPT', n: 'Short-circuit', h: 'Stopping early, and greedy integrators',
      p: ['An integrator that returns `false` tells the stream to stop sending elements. “Take until the first error, including it”: `Gatherer.ofSequential((Void unused, T x, Downstream<? super T> down) -> down.push(x) && !isError(x))`; the stateless overload of `ofSequential` takes only an integrator. It also must respect downstream: passing on `push`’s result (`return down.push(x)`) stops work as soon as a later `limit` is satisfied.',
        'If an integrator **never** initiates a stop on its own, wrap it with `Gatherer.Integrator.ofGreedy(...)`. Greedy integrators let the implementation skip some cancellation checks, a small optimisation. `windowFixed`, `scan` and `distinctBy` are greedy; a `takeUntil` gatherer is not. Marking an integrator greedy when it can return `false` on its own is a bug: only use `ofGreedy` for integrators that stop solely because downstream did.'],
      c: ['warn', 'Return down.push(x) (not true) so a later limit/findFirst can stop your gatherer early.'], on: ['integ', 'down'], bad: ['fin'], o: { mem: { c: ['return down.push(x) && !isError(x);   // stop after the first error', 'return down.push(x);                 // honour downstream', 'Integrator.ofGreedy(...)              // never stops on its own'], hl: [0] } }, note: 'Stream.of(1, 2, -1, 3).gather(takeUntil(x -> x < 0)).toList()   // [1, 2, -1]', m: ['4', '3', '-'] },
    { tag: 'THEORY', n: 'Parallel', h: 'Theory: sequential and parallelisable gatherers',
      p: ['`Gatherer.ofSequential(...)` creates a gatherer with no combiner: in a parallel stream, that stage is evaluated sequentially (other stages can still run in parallel). `Gatherer.of(initializer, integrator, combiner, finisher)` provides a combiner, so independent chunks can each run the gatherer and merge their states, like a collector. Built-ins such as `fold`, `scan` and the windows are sequential because their output depends on order and position.',
        'Most custom gatherers are naturally sequential, since they exist precisely to look at order or at earlier elements. A parallelisable gatherer needs state that can be split and merged: a stateless filter-map step or per-chunk deduplication followed by a merging combiner. The rule from lessons 3 and 6 applies unchanged: the combiner must be correct, and only parallel runs will exercise it.'],
      c: ['key', 'ofSequential: no combiner, the stage runs in order. Gatherer.of with a combiner: parallel-capable.'], on: ['init', 'integ', 'fin'], o: { mem: { c: ['Gatherer.ofSequential(init, integrator, finisher)   ordered, one thread', 'Gatherer.of(init, integrator, combiner, finisher)  parallel-capable', 'g1.andThen(g2)   composition'], hl: [0, 1] } }, note: 'Gatherer<T, ?, T> g = Gatherer.of(Integrator.ofGreedy((s, x, d) -> d.push(x)));   // stateless, parallel', m: ['n', 'n', '-'] },
    { tag: 'CASE', n: 'Sensor data', h: 'Case: moving averages and alerts from a sensor stream',
      p: ['Temperature readings arrive in order: `List<Double> t`. A 3-point moving average is `t.stream().gather(windowSliding(3)).map(w -> w.stream().mapToDouble(d -> d).average().orElseThrow()).toList()`. Alerts when the reading jumps by more than 5 degrees: `t.stream().gather(windowSliding(2)).filter(w -> Math.abs(w.get(1) - w.get(0)) > 5).count()`. Readings saved in batches of 100: `.gather(windowFixed(100)).forEach(db::saveAll)`.',
        'The pipeline needs no index arithmetic, no captured mutable state and no intermediate list, and it works the same over an unbounded source such as a queue drained into a stream. The same building blocks handle stock prices (moving averages, rising days), log lines (batches, consecutive duplicate suppression) and event streams (running counts with `scan`). These were questions where interviewers used to expect a loop; with Java 24+ the stream answer is idiomatic.'],
      c: ['tip', 'windowSliding + map(average) is a moving average in one line; windowSliding(2) finds jumps.'], on: ['integ', 'down'], o: { mem: { c: ['20.0 21.0 22.0 30.0 29.0', 'windowSliding(3) → avg 21.0 24.333… 27.0', 'windowSliding(2) jump > 5 → one alert (22 → 30)'], hl: [1, 2] } }, note: 't.stream().gather(Gatherers.windowSliding(3)).map(w -> w.stream().mapToDouble(d -> d).average().orElseThrow())', m: ['5', '3', 'window'], v: 'Java 24' },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: gatherers',
      p: ['`stream.gather(gatherer)` (final in Java 24, JEP 485) adds custom intermediate operations. Built-ins in `Gatherers`: `windowFixed(n)` batches, `windowSliding(n)` overlapping windows, `fold` a one-element reduction, `scan` running values, `mapConcurrent(max, f)` ordered concurrent mapping on virtual threads.',
        'A `Gatherer` has an initializer (state), an integrator that pushes to a `Downstream` and returns `false` to stop, an optional combiner (parallel) and a finisher (flush). Build them with `Gatherer.ofSequential` or `Gatherer.of`, mark never-stopping integrators with `Integrator.ofGreedy`, and compose with `andThen`. Next: `Optional`, the type every `findFirst`, `max` and `reduce(op)` returns, and how to use it without its anti-patterns.'],
      c: ['key', 'Collector : terminal = Gatherer : intermediate. Initializer, integrator, combiner, finisher, Downstream.'], on: ['init', 'integ', 'fin', 'down'], note: 'gather(windowFixed(n)) · gather(windowSliding(n)) · gather(fold(...)) · gather(scan(...)) · gather(mapConcurrent(k, f))', m: ['n', '?', 'A'],
      table: [['Gatherer', '1 2 3 4 5 →'], ['windowFixed(2)', '[1, 2] [3, 4] [5]'], ['windowSliding(2)', '[1, 2] [2, 3] [3, 4] [4, 5]'], ['fold(0, +)', '15'], ['scan(0, +)', '1 3 6 10 15'], ['mapConcurrent(2, x*10)', '10 20 30 40 50 (ordered)'], ['distinctBy(x % 2)', '1 2'], ['takeUntil(x ≥ 3)', '1 2 3']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', jdk: 24, src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    // distinctBy: one element per key, first one wins
    static <T, K> Gatherer<T, ?, T> distinctBy(Function<? super T, ? extends K> key) {
        return Gatherer.<T, Set<K>, T>ofSequential(
            HashSet::new,
            Gatherer.Integrator.ofGreedy((seen, x, down) -> seen.add(key.apply(x)) ? down.push(x) : true));
    }

    // uniq: drop consecutive duplicates
    static <T> Gatherer<T, ?, T> uniq() {
        class Last { T value; boolean seen; }
        return Gatherer.<T, Last, T>ofSequential(Last::new, (s, x, down) -> {
            if (s.seen && Objects.equals(s.value, x)) return true;
            s.seen = true;
            s.value = x;
            return down.push(x);
        });
    }

    // takeUntil: pass elements up to and including the first match, then stop
    static <T> Gatherer<T, ?, T> takeUntil(Predicate<? super T> stop) {
        return Gatherer.<T, T>ofSequential((unused, x, down) -> down.push(x) && !stop.test(x));
    }

    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6, 7);
        System.out.println(nums.stream().gather(Gatherers.windowFixed(3)).toList());
        System.out.println(nums.stream().limit(5).gather(Gatherers.windowSliding(3)).toList());
        System.out.println(Stream.of(1, 2).gather(Gatherers.windowSliding(3)).toList());
        System.out.println(Stream.of(1, 2, 3, 4).gather(Gatherers.fold(() -> "", (acc, x) -> acc + x)).toList());
        System.out.println(Stream.of(100, -30, 50, -20).gather(Gatherers.scan(() -> 0, Integer::sum)).toList());
        System.out.println(Stream.of(3, 1, 4, 1, 5).gather(Gatherers.scan(() -> Integer.MIN_VALUE, Math::max)).toList());
        System.out.println(Stream.of(1, 2, 3, 4, 5, 6).gather(Gatherers.mapConcurrent(3, x -> x * 10)).toList());

        // custom gatherers
        System.out.println(Stream.of("apple", "avocado", "banana", "blueberry", "cherry").gather(distinctBy(s -> s.charAt(0))).toList());
        System.out.println(Stream.of(1, 1, 2, 2, 2, 1, 3, 3).gather(uniq()).toList());
        System.out.println(Stream.of(4, 8, -1, 5, 9).gather(takeUntil(x -> x < 0)).toList());
        System.out.println(Stream.iterate(1, x -> x + 1).gather(takeUntil(x -> x * x > 50)).toList());

        // composition and downstream short-circuit
        Gatherer<Integer, ?, List<Integer>> pairs = Gatherers.<Integer>windowSliding(2);
        System.out.println(Stream.of(5, 7, 6, 9, 12).gather(pairs).map(w -> w.get(1) - w.get(0)).toList());
        System.out.println(Stream.iterate(1, x -> x + 1).gather(uniq().andThen(Gatherers.windowFixed(2))).limit(3).toList());

        // the sensor case
        List<Double> t = List.of(20.0, 21.0, 22.0, 30.0, 29.0);
        System.out.println(t.stream().gather(Gatherers.windowSliding(3))
            .map(w -> String.format(Locale.ROOT, "%.2f", w.stream().mapToDouble(d -> d).average().orElseThrow())).toList());
        System.out.println("jumps " + t.stream().gather(Gatherers.windowSliding(2)).filter(w -> Math.abs(w.get(1) - w.get(0)) > 5).count());
    }
}`, out: `[[1, 2, 3], [4, 5, 6], [7]]
[[1, 2, 3], [2, 3, 4], [3, 4, 5]]
[[1, 2]]
[1234]
[100, 70, 120, 100]
[3, 3, 4, 4, 5]
[10, 20, 30, 40, 50, 60]
[apple, banana, cherry]
[1, 2, 1, 3]
[4, 8, -1]
[1, 2, 3, 4, 5, 6, 7, 8]
[2, -1, 3, 3]
[[1, 2], [3, 4], [5, 6]]
[21.00, 24.33, 27.00]
jumps 1` },
  quiz: [
    ['What is `gather` to intermediate operations?', ['A faster map', 'What collect is to terminal operations: the extension point', 'A parallel-only operation'], 1, 'A Gatherer defines a custom intermediate operation.'],
    ['`Stream.of(1, 2, 3, 4).gather(Gatherers.scan(() -> 0, Integer::sum)).toList()` is…', ['[0, 1, 3, 6, 10]', '[1, 3, 6, 10]', '[10]'], 1, 'scan emits after each element and not the initial value.'],
    ['In which version did gatherers become final?', ['Java 21', 'Java 22', 'Java 24'], 2, 'Preview in 22 and 23 (JEPs 461, 473), final in 24 (JEP 485).'],
  ],
  cheat: ['stream.gather(Gatherer<T, A, R>) → Stream<R>; lazy, ordered, chainable; final in Java 24 (JEP 485), preview 22/23.', 'windowFixed(n): [1,2,3] [4,5,6] [7]; windowSliding(n): [1,2,3] [2,3,4]…; fewer than n → one window.', 'fold(init, f): one-element stream; scan(init, f): running values, initial not emitted.', 'mapConcurrent(max, f): virtual threads, ≤ max in flight, results in encounter order.', 'Gatherer = initializer (state) + integrator (state, x, downstream) → boolean + combiner + finisher.', 'downstream.push(r) returns false when downstream is done; integrator returns false to stop upstream.', 'Gatherer.ofSequential(...) (no combiner) · Gatherer.of(...) (parallel) · Integrator.ofGreedy · g1.andThen(g2).', 'Custom classics: distinctBy(key), uniq (consecutive dupes), takeUntil inclusive, batching, moving averages.'],
}),
'optional': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Explain what `Optional` is for: a return type that says “there may be no result”', 'Create optionals with `of`, `ofNullable` and `empty`, and unwrap them with `orElse`, `orElseGet` and `orElseThrow`', 'Know why `orElse(expensive())` always runs and `orElseGet(() -> expensive())` does not', 'Chain `map`, `flatMap`, `filter`, `or` and `ifPresentOrElse` instead of nested null checks', 'Recognise the anti-patterns: `isPresent()` + `get()`, Optional fields, parameters and collections, returning null', 'Choose between `Optional`, an empty collection, a primitive optional and an exception'],
  met: ['Values', 'Null checks', 'Calls'],
  boxes: [['make', 'Create', 'sparkle', 'of · ofNullable · empty'], ['chain', 'Transform', 'route', 'map · flatMap · filter'], ['out', 'Unwrap', 'key', 'orElse · orElseGet · orElseThrow'], ['bad', 'Anti-patterns', 'x', 'get() · fields · params']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'NESTED NULL CHECKS → ONE CHAIN', c: ['if (u != null && u.address() != null && u.address().city() != null) …', 'repo.findUser(id)', '    .map(User::address).map(Address::city)', '    .orElse("unknown")'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does a method say “there might be nothing”?',
      p: ['`User findUser(String id)` can return `null` when no user exists, and nothing in the signature warns the caller. The `NullPointerException` appears later, far from the cause, when someone writes `findUser(id).name()`. Tony Hoare, who introduced null references in 1965, later called them his “billion-dollar mistake”. Java 8 added `java.util.Optional<T>`: a container that holds either one non-null value or nothing.',
        '`Optional<User> findUser(String id)` puts the absence into the type. The caller must decide what happens when there is no user: a default, an exception, or skipping. The JDK’s own designers describe it narrowly: Optional is for **return types** where “no result” is normal, which is exactly how streams use it (`findFirst`, `max`, `reduce(op)`). This lesson covers the API, the eager-evaluation trap, and the many ways to misuse it.'],
      c: ['key', 'Optional is a return type that makes “no result” explicit; it is not a general replacement for null.'], on: ['make', 'out'], o: { mem: { hl: [1, 2, 3] } }, note: 'Optional<User> findUser(String id)   // absence is part of the signature', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Creating', h: '`Optional.of`, `ofNullable` and `empty`',
      p: ['`Optional.of(value)` wraps a value that must not be null; `Optional.of(null)` throws `NullPointerException` immediately, which is a feature: it catches a bug at the boundary. `Optional.ofNullable(value)` returns `Optional.empty()` for null and a full optional otherwise, the bridge from legacy APIs such as `Map.get`: `Optional.ofNullable(map.get(key))`. `Optional.empty()` is the shared empty instance.',
        'An `Optional` is immutable and **value-based**: compare with `equals` (`Optional.of(1).equals(Optional.of(1))` is `true`), never with `==`, and never synchronise on one. Its `toString` prints `Optional[value]` or `Optional.empty`. A method returning `Optional` must never return `null` itself; that would combine both problems and surprise every caller.'],
      c: ['warn', 'Optional.of(null) throws NPE; use ofNullable when the value can legitimately be null.'], on: ['make'], o: { mem: { c: ['Optional.of("x")          Optional[x]', 'Optional.of(null)         NullPointerException', 'Optional.ofNullable(null) Optional.empty', 'Optional.ofNullable(map.get(k))'], hl: [1, 3] } }, note: 'Optional<String> city = Optional.ofNullable(cities.get("ann"));', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Unwrapping', h: 'Getting the value out: orElse, orElseGet, orElseThrow',
      p: ['`orElse(other)` returns the value or a default: `findUser(id).map(User::name).orElse("guest")`. `orElseGet(supplier)` computes the default lazily. `orElseThrow()` (Java 10) returns the value or throws `NoSuchElementException`; `orElseThrow(() -> new UserNotFoundException(id))` throws your own exception, which is the usual choice in a service layer, mapped to a 404 by the web layer.',
        '`get()` does the same as `orElseThrow()` but its name hides the risk, so Java 10 added `orElseThrow()` as the preferred spelling and IDEs flag bare `get()` calls. `isPresent()` and `isEmpty()` (Java 11) answer the question without unwrapping. Choose by the meaning of absence: a sensible default → `orElse`, an expensive default → `orElseGet`, absence is an error → `orElseThrow`.'],
      c: ['tip', 'Absence is normal → orElse/orElseGet; absence is a bug or a 404 → orElseThrow(() -> new NotFound(id)).'], on: ['out'], o: { mem: { c: ['orElse("guest")                        value or default', 'orElseGet(() -> loadDefault())         default computed only if empty', 'orElseThrow()                          NoSuchElementException (10)', 'orElseThrow(() -> new NotFound(id))    your exception'], hl: [3] } }, note: 'User u = repo.findById(id).orElseThrow(() -> new UserNotFoundException(id));', m: ['1', '0', '1'], v: 'Java 8 (orElseThrow(): 10)' },
    { tag: 'PROBLEM', n: 'orElse trap', h: '`orElse(expensive())` always calls expensive()',
      p: ['Java evaluates method arguments before the call. In `cache.get(key).orElse(loadFromDatabase(key))`, `loadFromDatabase` runs **every time**, even when the cache hit and the value is discarded. With side effects it is worse: `orElse(createAndSaveUser(id))` inserts a user on every lookup. This is one of the most common Optional bugs in production code and a favourite interview question.',
        '`orElseGet(() -> loadFromDatabase(key))` passes a `Supplier`, which runs only when the optional is empty. Use `orElse` only for constants or values that already exist (`orElse("")`, `orElse(Collections.emptyList())`, `orElse(defaultUser)`), and `orElseGet` whenever the default is computed. The same applies to `or(() -> otherOptional)`, which is lazy by design.'],
      c: ['warn', 'orElse argument is always evaluated: computed defaults belong in orElseGet.'], bad: ['out'], o: { mem: { c: ['cache.find(k).orElse(db.load(k))        db.load runs even on a hit', 'cache.find(k).orElseGet(() -> db.load(k))   runs only on a miss', 'orElse("")  ·  orElse(DEFAULT)          fine: no computation'], hl: [0, 1] } }, note: 'Optional.of("hit").orElse(expensive())   // expensive() still runs', m: ['1', '0', '2 vs 1'] },
    { tag: 'CONCEPT', n: 'map & filter', h: 'Transform inside the box: map, filter, flatMap',
      p: ['`map(f)` applies `f` to the value if present and wraps the result; if `f` returns `null`, the result is `Optional.empty()`. `findUser(id).map(User::email)` is an `Optional<String>`. `filter(p)` keeps the value only if it matches: `findUser(id).filter(User::active)`. On an empty optional both do nothing, so a chain short-circuits at the first missing link.',
        '`flatMap(f)` is for functions that themselves return `Optional`: if `User::manager` is declared `Optional<User> manager()`, then `user.map(User::manager)` gives `Optional<Optional<User>>` while `user.flatMap(User::manager)` gives `Optional<User>`. It is the same map/flatMap distinction as for streams: one wraps, the other flattens one level.'],
      c: ['key', 'map wraps the result (null → empty); flatMap expects a function that already returns Optional.'], on: ['chain'], f: [['make', 'chain', 'good', 'value'], ['chain', 'out', 'good', 'result']], o: { mem: { c: ['Optional[ann].map(String::length)          Optional[3]', 'Optional.empty.map(String::length)         Optional.empty', 'user.map(User::manager)     Optional<Optional<User>>', 'user.flatMap(User::manager) Optional<User>'], hl: [2, 3] } }, note: 'Optional<String> boss = findUser(id).flatMap(User::manager).map(User::name);', m: ['1', '0', '3'] },
    { tag: 'CONCEPT', n: 'Java 9–11', h: '`ifPresentOrElse`, `or`, `stream` and `isEmpty`',
      p: ['`ifPresent(consumer)` runs an action only for a value; Java 9 added `ifPresentOrElse(consumer, emptyAction)` for both branches: `findUser(id).ifPresentOrElse(this::greet, () -> log.warn("no user {}", id))`. Java 9’s `or(supplier)` returns this optional if present, otherwise the optional the supplier produces, which chains fallbacks: `cache.find(id).or(() -> db.find(id)).or(() -> remote.find(id))`.',
        'Java 9’s `stream()` turns an optional into a zero- or one-element stream, so `ids.stream().map(repo::find).flatMap(Optional::stream).toList()` keeps only the users that were found. Java 11 added `isEmpty()`, the readable negation of `isPresent()`. With these, almost every `if (opt.isPresent()) { … opt.get() … }` has a clearer replacement.'],
      c: ['tip', 'Fallback chain: a.or(() -> b).or(() -> c).orElseThrow(); each source is queried only if needed.'], on: ['chain', 'out'], o: { mem: { c: ['ifPresentOrElse(greet, () -> warn())   (9)', 'cache.find(id).or(() -> db.find(id))   (9)', 'list.stream().map(repo::find).flatMap(Optional::stream)   (9)', 'opt.isEmpty()   (11)'], hl: [1, 2] } }, note: 'Optional<User> u = cache.find(id).or(() -> db.find(id));', m: ['1', '0', '≤ 2'], v: 'Java 9 / 11' },
    { tag: 'THEORY', n: 'Chains', h: 'Theory: a chain replaces a ladder of null checks',
      p: ['The classic “city of a user’s address” needs `if (u != null) { Address a = u.address(); if (a != null) { String c = a.city(); if (c != null) return c.toUpperCase(); } } return "UNKNOWN";`. With optionals: `findUser(id).map(User::address).map(Address::city).map(String::toUpperCase).orElse("UNKNOWN")`. Each `map` returns empty as soon as a link is null, so later steps never see null.',
        'This works even when the getters return plain nullable references, because `map` treats a `null` result as empty. The chain is evaluated eagerly at each call (Optional is not lazy like a stream), but each step is a cheap check. The model to keep: Optional is a collection of at most one element, and `map`, `filter`, `flatMap` behave exactly as they do on a stream of zero or one elements.'],
      c: ['key', 'map turns a null result into empty: a chain of maps is a ladder of null checks without the ladder.'], on: ['chain', 'out'], o: { mem: { c: ['if (u != null) { a = u.address(); if (a != null) { c = a.city(); … } }', 'findUser(id).map(User::address).map(Address::city)', '    .map(String::toUpperCase).orElse("UNKNOWN")'], hl: [1, 2] } }, note: 'findUser(id).map(User::address).map(Address::city).orElse("unknown")', m: ['3', '3 → 0', '4'] },
    { tag: 'PROBLEM', n: 'isPresent + get', h: 'Anti-pattern: `if (opt.isPresent()) opt.get()`',
      p: ['`if (user.isPresent()) { send(user.get()); }` is a null check spelled longer. It keeps all the risk (nothing stops a later edit from calling `get()` outside the `if`) and none of the benefit. Worse is calling `get()` without checking at all: `findUser(id).get().name()` throws `NoSuchElementException` and is exactly the `NullPointerException` Optional was meant to prevent, with a different name.',
        'Rewrite by intent: `user.ifPresent(this::send)`; `String name = user.map(User::name).orElse("guest")`; `User u = user.orElseThrow(() -> new NotFound(id))`. When both branches do substantial work, `ifPresentOrElse` or a plain `if (user.isEmpty()) return …;` guard followed by `orElseThrow()` is fine. Static analysers (IntelliJ, Sonar rule S3655) flag unguarded `get()`.'],
      c: ['warn', 'opt.get() without a check is a NullPointerException with a different name: use orElseThrow, map or ifPresent.'], bad: ['bad'], on: ['out'], o: { mem: { c: ['if (u.isPresent()) send(u.get());   → u.ifPresent(this::send);', 'u.isPresent() ? u.get().name() : "guest"   → u.map(User::name).orElse("guest")', 'u.get()   → u.orElseThrow(() -> new NotFound(id))'], hl: [0, 1, 2] } }, note: 'findUser(id).ifPresent(this::send);', m: ['1', '1 → 0', '2 → 1'] },
    { tag: 'PROBLEM', n: 'Fields & params', h: 'Anti-pattern: Optional fields, parameters and collections',
      p: ['`Optional` was designed as a return type, and it shows: it is **not `Serializable`**, so an `Optional` field breaks Java serialisation and confuses some JSON mappers and JPA. A field that may be absent should be a nullable field with an accessor that returns `Optional`: `private String nickname; public Optional<String> nickname() { return Optional.ofNullable(nickname); }`.',
        'As a **parameter**, `void send(Optional<String> cc)` forces callers to wrap, and the parameter itself can still be `null`, so the method needs three cases instead of two; use overloads or a nullable parameter instead. In **collections**, `List<Optional<User>>` and `Optional<List<User>>` are noise: return an empty list for “no results” and filter absent values out with `flatMap(Optional::stream)`. `Map<K, Optional<V>>` likewise.'],
      c: ['warn', 'Optional for return types only: not for fields (not Serializable), parameters or collection elements.'], bad: ['bad'], o: { mem: { c: ['private Optional<String> nickname;          ✗ not Serializable', 'void send(Optional<String> cc)              ✗ caller wraps; cc may be null', 'Optional<List<User>> find()                 ✗ return List.of() instead', 'Optional<String> nickname() { return ofNullable(nickname); }   ✓'], hl: [3] } }, note: 'public Optional<String> nickname() { return Optional.ofNullable(nickname); }', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'Primitive', h: '`OptionalInt`, `OptionalLong`, `OptionalDouble`',
      p: ['Primitive streams return primitive optionals: `IntStream.max()` gives `OptionalInt`, `average()` gives `OptionalDouble`. They avoid boxing, use `getAsInt()`, `orElse(int)`, `orElseThrow()`, `ifPresent(IntConsumer)`, and lack `map`, `filter` and `flatMap` (lesson 5). There is no `OptionalBoolean`: for a maybe-boolean, return `Optional<Boolean>` or, better, rethink the API.',
        'Choose the primitive version for your own APIs only when the value is naturally a primitive and the method is performance-sensitive, for example `OptionalInt indexOf(String s)`. Otherwise `Optional<Integer>` is more flexible because it composes with `map`. In both cases the same rule holds: return empty instead of a magic value such as `-1` when “not found” is a normal outcome.'],
      c: ['tip', 'OptionalInt has no map: if callers will transform the value, Optional<Integer> composes better.'], on: ['out'], o: { mem: { c: ['IntStream.of(3, 9).max()          OptionalInt[9]', '.getAsInt() · .orElse(0) · .ifPresent(...)', 'no map / filter / flatMap', 'indexOf → -1 (magic)  vs  OptionalInt.empty()'], hl: [0, 2] } }, note: 'OptionalInt best = scores.stream().mapToInt(Integer::intValue).max();', m: ['1', '0', '1'] },
    { tag: 'TRADE-OFF', n: 'When to use', h: 'Optional, empty collection, null or exception?',
      p: ['**Optional**: a single result that may legitimately be missing, `findById`, `findFirst`, “current user’s manager”. Spring Data’s `CrudRepository.findById` returns `Optional<T>` for this reason. **Empty collection**: a query that returns many results returns `List.of()`, never `null` and never `Optional<List>`. **Exception**: absence means a broken invariant or invalid input, such as `getRequiredProperty` or `orElseThrow` at the service boundary.',
        '**Nullable field or local**: inside a class, a private field can be null and its getter can expose an Optional. Each `Optional` is a small allocation, so on a hot inner loop returning a sentinel or using a primitive can matter, but for ordinary service code the clarity wins. Do not wrap everything: `Optional<String> name = Optional.of(user.name())` around values that are never absent just adds noise.'],
      c: ['key', 'One maybe-result → Optional; many results → empty collection; impossible absence → exception.'], on: ['make', 'out'], o: { mem: { c: ['Optional<User> findById(id)          single, may be missing', 'List<User> findByCity(city)          many → List.of() when none', 'User getRequired(id) throws          absence is an error', 'private String nick; Optional<String> nick()   field + accessor'], hl: [0, 1] } }, note: 'Optional<T> findById(ID id)   // Spring Data CrudRepository', m: ['-', '-', '-'] },
    { tag: 'CASE', n: 'Refactor', h: 'Case: refactoring a lookup service',
      p: ['Before: `String managerEmail(String id) { User u = repo.find(id); if (u == null) return null; User m = u.getManager(); if (m == null) return null; return m.getEmail(); }`. Callers must remember the nulls, and the method spreads them. After: `repo.find(id)` returns `Optional<User>`, `User.manager()` returns `Optional<User>`, and the method becomes `return repo.find(id).flatMap(User::manager).map(User::email);` with return type `Optional<String>`.',
        'At the edges, decide once: the REST controller does `.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build())`, a batch job does `.orElse("no-reply@example.com")`, and a strict caller does `.orElseThrow(() -> new IllegalStateException("no manager for " + id))`. The absence travels as a type through the middle layers and is handled exactly where it means something.'],
      c: ['tip', 'Propagate Optional through the middle layers; unwrap once, at the edge that knows what absence means.'], on: ['make', 'chain', 'out'], o: { mem: { c: ['repo.find(id)              Optional<User>', '.flatMap(User::manager)    Optional<User>', '.map(User::email)          Optional<String>', 'controller: .map(ok).orElseGet(notFound)'], hl: [1, 3] } }, note: 'return repo.find(id).flatMap(User::manager).map(User::email);', m: ['1', '2 → 0', '3'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Optional rules',
      p: ['Create with `of` (non-null, fails fast), `ofNullable` (bridge from nullable values) or `empty()`. Transform with `map` (null result → empty), `flatMap` (for Optional-returning functions) and `filter`. Fall back with `or` (9). Unwrap with `orElse` (constants), `orElseGet` (computed defaults, lazy), `orElseThrow` (10, or with your exception), or act with `ifPresent`/`ifPresentOrElse` (9). `stream()` (9) bridges to streams.',
        'Use Optional for return values that may be absent, not for fields, parameters or collection elements; never return null from an Optional method; avoid `isPresent()` + `get()`; compare with `equals`. Next: thirty classic stream interview problems that combine everything in this module.'],
      c: ['key', 'Return type only · never null itself · orElseGet for computed defaults · no bare get().'], on: ['make', 'chain', 'out', 'bad'], note: 'repo.find(id).flatMap(User::manager).map(User::email).orElseThrow(() -> new NotFound(id))', m: ['1', '0', 'n'],
      table: [['Need', 'Use'], ['Wrap maybe-null value', 'Optional.ofNullable(x)'], ['Transform', 'map(f) / flatMap(f)'], ['Default constant', 'orElse("x")'], ['Computed default', 'orElseGet(() -> load())'], ['Absence is an error', 'orElseThrow(() -> new NotFound())'], ['Fallback source', 'or(() -> other.find())'], ['Drop empties in a stream', 'flatMap(Optional::stream)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Address(String city) {}
record User(String name, Address address, String managerId) {
    Optional<String> manager() { return Optional.ofNullable(managerId); }
}

public class Main {
    static final Map<String, User> DB = new TreeMap<>(Map.of(
        "ann", new User("Ann", new Address("Pune"), "bob"),
        "bob", new User("Bob", null, null),
        "cid", new User("Cid", new Address(null), "ann")));
    static int loads = 0;

    static Optional<User> find(String id) { return Optional.ofNullable(DB.get(id)); }
    static String expensiveDefault() { loads++; return "default"; }

    public static void main(String[] args) {
        // creating
        System.out.println(Optional.of("x") + " " + Optional.ofNullable(null) + " " + Optional.empty().equals(Optional.ofNullable(null)));
        try {
            Optional.of(null);
        } catch (NullPointerException e) {
            System.out.println("of(null) throws NPE");
        }

        // a chain instead of nested null checks
        for (String id : List.of("ann", "bob", "cid", "zed")) {
            String city = find(id).map(User::address).map(Address::city).map(String::toUpperCase).orElse("UNKNOWN");
            System.out.println(id + " -> " + city);
        }

        // flatMap for Optional-returning methods
        System.out.println(find("ann").map(User::manager) + " vs " + find("ann").flatMap(User::manager));
        System.out.println("cid's manager's manager: " + find("cid").flatMap(User::manager).flatMap(Main::find).flatMap(User::manager).orElse("none"));

        // filter
        System.out.println(find("ann").filter(u -> u.name().startsWith("A")).isPresent() + " " + find("bob").filter(u -> u.name().startsWith("A")).isEmpty());

        // orElse vs orElseGet
        String a = Optional.of("hit").orElse(expensiveDefault());
        String b = Optional.of("hit").orElseGet(Main::expensiveDefault);
        System.out.println(a + " " + b + ", expensiveDefault ran " + loads + " time(s)");

        // orElseThrow
        try {
            find("zed").orElseThrow(() -> new NoSuchElementException("no user zed"));
        } catch (NoSuchElementException e) {
            System.out.println(e.getMessage());
        }

        // ifPresentOrElse, or, stream
        find("bob").ifPresentOrElse(u -> System.out.println("hello " + u.name()), () -> System.out.println("nobody"));
        find("zed").ifPresentOrElse(u -> System.out.println("hello " + u.name()), () -> System.out.println("nobody"));
        Optional<User> fallback = find("zed").or(() -> find("ann"));
        System.out.println("fallback " + fallback.map(User::name).orElseThrow());
        System.out.println(Stream.of("ann", "zed", "cid", "yan").map(Main::find).flatMap(Optional::stream).map(User::name).toList());

        // primitive optional
        OptionalInt best = IntStream.of(3, 9, 4).max();
        System.out.println(best + " " + best.getAsInt() + " " + IntStream.empty().max().orElse(-1));
    }
}`, out: `Optional[x] Optional.empty true
of(null) throws NPE
ann -> PUNE
bob -> UNKNOWN
cid -> UNKNOWN
zed -> UNKNOWN
Optional[Optional[bob]] vs Optional[bob]
cid's manager's manager: bob
true true
hit hit, expensiveDefault ran 1 time(s)
no user zed
hello Bob
nobody
fallback Ann
[Ann, Cid]
OptionalInt[9] 9 -1` },
  quiz: [
    ['What does `Optional.of(null)` do?', ['Returns Optional.empty', 'Throws NullPointerException', 'Returns Optional[null]'], 1, 'Use ofNullable for values that may be null.'],
    ['Why prefer `orElseGet(() -> load())` over `orElse(load())`?', ['It is shorter', 'load() runs only when the optional is empty', 'orElse is deprecated'], 1, 'orElse’s argument is evaluated eagerly, every time.'],
    ['Where is Optional intended to be used?', ['Fields', 'Method parameters', 'Return types where a result may be absent'], 2, 'It is not Serializable and is awkward as a field or parameter.'],
  ],
  cheat: ['Create: Optional.of(x) (x non-null, else NPE), ofNullable(x), empty(). Compare with equals, never ==.', 'Unwrap: orElse(constant), orElseGet(supplier) (lazy), orElseThrow() (10), orElseThrow(() -> new X()).', 'orElse(f()) always runs f(): computed defaults go in orElseGet.', 'map (null result → empty), flatMap (function returns Optional), filter.', 'Java 9: ifPresentOrElse, or(() -> other), stream(); Java 11: isEmpty().', 'Anti-patterns: isPresent()+get(), bare get(), Optional fields/params/collections, returning null.', 'Many results → empty List, not Optional<List>; absence = bug → exception.', 'OptionalInt/Long/Double: getAsInt, orElse, no map; flatMap(Optional::stream) drops empties.'],
}),
'streams-interview-problems': lesson({
  min: 30,
  v: 'Java 8',
  learn: ['Recognise the shape of a stream interview question: filter, transform, group, reduce, or find', 'Solve frequency, duplicate and first-non-repeated problems with `groupingBy` and a `LinkedHashMap`', 'Find the second highest, the top N and the best per group without sorting more than needed', 'Answer employee-style questions: average, count, maximum and names per department', 'Handle string problems: anagram groups, palindromes, word reversal, character counts', 'Know the recipes for maps (sort by value, invert, merge), pairs and index-based problems, and when to say “a loop is clearer”'],
  met: ['Problems', 'Lines', 'Collectors'],
  boxes: [['find', 'Find', 'search', 'filter · findFirst · max'], ['shape', 'Transform', 'route', 'map · flatMap'], ['group', 'Group & count', 'grid', 'groupingBy · counting'], ['fold', 'Reduce', 'layers', 'sum · reduce · joining']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE FIVE SHAPES', c: ['find      filter(...).findFirst() · max(cmp) · sorted().skip(1)', 'transform map · flatMap · distinct · sorted', 'group     groupingBy(key, TreeMap::new, counting()) · partitioningBy', 'reduce    sum · reduce · joining · toMap(k, v, merge)'] } },
  steps: [
    { tag: 'SETUP', n: 'The method', h: 'Thirty questions, five shapes',
      p: ['Stream questions in Java interviews come from a small, well-known pool: count character frequencies, find duplicates, find the second highest salary, group employees by department, find the first non-repeated character, group anagrams, sort a map by value. They test whether you know the collectors from this module and can write the pipeline without an IDE.',
        'Every one of them is a combination of five shapes: **find** (filter, findFirst, max), **transform** (map, flatMap, distinct, sorted), **group and count** (groupingBy, partitioningBy, counting), **reduce** (sum, reduce, joining, toMap with a merge), and occasionally **index** (IntStream.range). The method: say the shape aloud, pick the collector, then mind the details interviewers check: order, ties, empties and `Optional`.'],
      c: ['key', 'Name the shape first (find, transform, group, reduce, index), then pick the operation that implements it.'], on: ['find', 'shape', 'group', 'fold'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'employees.stream().collect(groupingBy(Employee::dept, TreeMap::new, averagingDouble(Employee::salary)))', m: ['30', '1–3', '5'] },
    { tag: 'CASE', n: 'Frequency', h: 'Problems 1–3: frequencies and duplicates',
      p: ['**1. Character frequency** of a string: `s.chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), TreeMap::new, counting()))`, giving `{a=2, b=1, …}`; use a `LinkedHashMap::new` factory to keep first-seen order. **2. Word frequency** of a sentence: `Arrays.stream(text.toLowerCase().split("\\\\s+")).collect(groupingBy(w -> w, TreeMap::new, counting()))`.',
        '**3. Duplicates** in a list: group and count, then keep entries with a count above one, `freq.entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList()`. A one-pass alternative uses a seen-set, `Set<T> seen = new HashSet<>(); list.stream().filter(x -> !seen.add(x)).distinct().toList()`, which interviewers accept for sequential streams but which breaks the statelessness rule, so mention it.'],
      c: ['tip', 'groupingBy(identity(), LinkedHashMap::new, counting()) keeps first-seen order; TreeMap::new sorts the keys.'], on: ['group'], o: { mem: { c: ['"banana" → {a=3, b=1, n=2}', 'duplicates [1, 2, 3, 2, 1, 4] → [1, 2]', 'filter(e -> e.getValue() > 1).map(Map.Entry::getKey)'], hl: [0, 1] } }, note: 's.chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), LinkedHashMap::new, counting()))', m: ['3', '1–2', 'counting'] },
    { tag: 'CASE', n: 'Non-repeated', h: 'Problems 4–5: first non-repeated and first repeated character',
      p: ['**4. First non-repeated character**: count with an insertion-ordered map, then find the first entry with count 1: `s.chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), LinkedHashMap::new, counting())).entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst()`. For `"swiss"` that is `w`. The `LinkedHashMap` is the whole trick: a `HashMap` would return whichever key hashes first.',
        '**5. First repeated character**: the first character whose second occurrence comes earliest, `"abcbad"` → `b`. A seen-set filter, `s.chars().mapToObj(c -> (char) c).filter(c -> !seen.add(c)).findFirst()`, stops at the first repeat in one pass. Both return `Optional<Character>`; say what you return for strings without one (`orElse(null)` is a poor answer, `Optional` or a sentinel documented in the signature is better).'],
      c: ['warn', 'First non-repeated needs LinkedHashMap: with HashMap the “first” depends on hash order.'], on: ['group', 'find'], o: { mem: { c: ['"swiss" counts {s=3, w=1, i=1} (insertion order)', 'first with count 1 → w', '"abcbad" first repeat → b'], hl: [1, 2] } }, note: '.entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst()', m: ['2', '2', 'Optional'] },
    { tag: 'CASE', n: 'Second highest', h: 'Problems 6–8: second highest, Nth highest, top N',
      p: ['**6. Second highest** number: `nums.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()`. `distinct` matters: for `[5, 5, 3]` the second highest distinct value is 3, not 5; ask which the interviewer wants. **7. Nth highest** generalises with `skip(n - 1)`; on employees, `map(Employee::salary).distinct().sorted(reverseOrder()).skip(n - 1).findFirst()`.',
        '**8. Top N** employees by salary: `sorted(comparingDouble(Employee::salary).reversed()).limit(n).toList()`. Sorting is O(n log n); for a very large list and small N, a bounded `PriorityQueue` (the top-N collector of lesson 3) is O(n log N), worth mentioning as the follow-up. The result is `Optional`, empty when there are fewer than N distinct values.'],
      c: ['tip', 'Clarify distinct vs not: second highest of [5, 5, 3] is 3 (distinct) or 5 (by position).'], on: ['find', 'shape'], o: { mem: { c: ['[5, 9, 3, 9, 7] distinct → sorted desc → [9, 7, 5, 3]', 'skip(1).findFirst() → Optional[7]', 'top 2 by salary: sorted(comparing(salary).reversed()).limit(2)'], hl: [1] } }, note: 'nums.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()', m: ['3', '1', 'Optional'] },
    { tag: 'CASE', n: 'Employees', h: 'Problems 9–13: employee questions',
      p: ['With `record Employee(String name, String dept, double salary, int age)`: **9. Count per department**, `groupingBy(Employee::dept, TreeMap::new, counting())`. **10. Average salary per department**, `averagingDouble(Employee::salary)`. **11. Highest paid per department**, `groupingBy(dept, collectingAndThen(maxBy(comparingDouble(Employee::salary)), o -> o.get().name()))`. **12. Names per department**, `mapping(Employee::name, toList())`.',
        '**13. Oldest employee overall**, `max(comparingInt(Employee::age))`; youngest in each department, `minBy` per group. Variants: total salary per department with `summingDouble`, departments with more than two people (group, then filter the entry set), and the department with the highest average (group, then `max(Map.Entry.comparingByValue())`). Always pass `TreeMap::new` when you will print the result, so the output is stable.'],
      c: ['key', 'Per-department questions are groupingBy(dept, TreeMap::new, downstream): only the downstream changes.'], on: ['group'], o: { mem: { c: ['counting()                  {eng=3, ops=2}', 'averagingDouble(salary)     {eng=110.0, ops=80.0}', 'maxBy(comparing(salary))    {eng=cid, ops=eve}', 'mapping(name, toList())     {eng=[ann, bob, cid], …}'], hl: [2] } }, note: 'groupingBy(Employee::dept, TreeMap::new, averagingDouble(Employee::salary))', m: ['5', '1', '5'] },
    { tag: 'CASE', n: 'Partition', h: 'Problems 14–16: partitioning and numbers',
      p: ['**14. Even and odd** numbers: `partitioningBy(x -> x % 2 == 0)`, both keys always present. **15. Sum of squares of even numbers**: `nums.stream().filter(x -> x % 2 == 0).mapToInt(x -> x * x).sum()`. **16. Primes up to n**: `IntStream.rangeClosed(2, n).filter(x -> IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(d -> x % d == 0))`, a nested stream used as a predicate.',
        'Related favourites: **factorial** with `LongStream.rangeClosed(1, n).reduce(1, (a, b) -> a * b)` (mention overflow past 20!, then `BigInteger`), and the **sum of digits** of a number with `String.valueOf(n).chars().map(c -> c - \'0\').sum()`. In each, the primitive stream avoids boxing, and `noneMatch` short-circuits at the first divisor.'],
      c: ['warn', 'Factorial in long overflows after 20!: say so, and switch to BigInteger with reduce(BigInteger.ONE, BigInteger::multiply).'], on: ['find', 'fold'], o: { mem: { c: ['partitioningBy(even) → {false=[1, 3, 5], true=[2, 4, 6]}', 'even squares sum: 4 + 16 + 36 = 56', 'primes ≤ 20: [2, 3, 5, 7, 11, 13, 17, 19]'], hl: [2] } }, note: 'IntStream.rangeClosed(2, n).filter(x -> IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(d -> x % d == 0))', m: ['3', '1', '2'] },
    { tag: 'CASE', n: 'Strings', h: 'Problems 17–21: string problems',
      p: ['**17. Reverse each word** keeping word order: `Arrays.stream(s.split(" ")).map(w -> new StringBuilder(w).reverse().toString()).collect(joining(" "))`. **18. Palindromes** in a list: `filter(w -> w.contentEquals(new StringBuilder(w).reverse()))`. **19. Longest word**: `max(comparingInt(String::length))`. **20. Join with prefix and suffix**: `collect(joining(", ", "[", "]"))`.',
        '**21. Group anagrams**: the key is the sorted letters of each word, `w.chars().sorted().collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString()`, then `groupingBy(key, TreeMap::new, toList())`. `["eat", "tea", "tan", "ate", "nat", "bat"]` gives `{abt=[bat], aet=[eat, tea, ate], ant=[tan, nat]}`. A simpler key, `new String(sortedCharArray)`, is fine too; what matters is explaining why sorted letters identify an anagram class.'],
      c: ['tip', 'Anagram key = the word’s letters sorted; groupingBy on that key groups the anagrams.'], on: ['shape', 'group'], o: { mem: { c: ['"java streams" → "avaj smaerts"', 'eat, tea, ate → key aet', 'tan, nat → key ant · bat → key abt'], hl: [1, 2] } }, note: 'groupingBy(w -> sortedLetters(w), TreeMap::new, toList())', m: ['5', '1', '2'] },
    { tag: 'CASE', n: 'Flatten', h: 'Problems 22–24: flattening',
      p: ['**22. Flatten a list of lists**: `lists.stream().flatMap(List::stream).toList()`. **23. Unique characters across words**, sorted: `words.stream().flatMap(w -> w.chars().mapToObj(c -> (char) c)).distinct().sorted().toList()`. **24. All words in a list of sentences**, lower-cased and deduplicated: `sentences.stream().flatMap(s -> Arrays.stream(s.toLowerCase().split("\\\\W+"))).filter(w -> !w.isEmpty()).collect(toCollection(TreeSet::new))`.',
        'The common thread is “one input produces several outputs”, the signal for `flatMap` (or `mapMulti` from Java 16). Interviewers often follow up with “and the count of each?”, which turns into `groupingBy(identity, counting())` after the `flatMap`, combining shapes. Watch the regex: `split("\\\\s+")` splits on whitespace, `split("\\\\W+")` on non-word characters, which also strips punctuation.'],
      c: ['key', 'One input, many outputs → flatMap; then any other shape can follow.'], on: ['shape'], o: { mem: { c: ['[[1, 2], [3], [4, 5]] → [1, 2, 3, 4, 5]', '["ab", "bc"] → unique chars [a, b, c]', 'sentences → split("\\\\W+") → TreeSet of words'], hl: [0] } }, note: 'lists.stream().flatMap(List::stream).toList()', m: ['3', '1', '1'] },
    { tag: 'CASE', n: 'Maps', h: 'Problems 25–27: sorting, inverting and merging maps',
      p: ['**25. Sort a map by value** (descending) into an ordered map: `map.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed()).collect(toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new))`. The `LinkedHashMap` factory is essential: collecting to a plain `HashMap` throws the sort away. The explicit type witness on `comparingByValue` is needed before `reversed()`.',
        '**26. Invert a map** (value → key): `toMap(Map.Entry::getValue, Map.Entry::getKey)`, and say what happens with duplicate values (exception) or group them with `groupingBy(Map.Entry::getValue, mapping(Map.Entry::getKey, toList()))`. **27. Merge two maps** summing common keys: `Stream.of(m1, m2).flatMap(m -> m.entrySet().stream()).collect(toMap(Map.Entry::getKey, Map.Entry::getValue, Integer::sum, TreeMap::new))`.'],
      c: ['warn', 'Sorting a map by value needs a LinkedHashMap result; a HashMap discards the order you just computed.'], on: ['fold', 'shape'], o: { mem: { c: ['{a=3, b=7, c=5} by value desc → {b=7, c=5, a=3}', 'invert {a=1, b=2} → {1=a, 2=b}', 'merge {a=1, b=2} + {b=3, c=4} → {a=1, b=5, c=4}'], hl: [0, 2] } }, note: 'toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new)', m: ['3', '1', 'toMap'] },
    { tag: 'CASE', n: 'Index & pairs', h: 'Problems 28–30: zipping, pairs and Fibonacci',
      p: ['**28. Zip two lists** into pairs: `IntStream.range(0, Math.min(a.size(), b.size())).mapToObj(i -> a.get(i) + "-" + b.get(i)).toList()`; Java has no built-in `zip`. **29. Pairs that sum to a target**: `IntStream.range(0, n).boxed().flatMap(i -> IntStream.range(i + 1, n).filter(j -> a[i] + a[j] == target).mapToObj(j -> a[i] + "+" + a[j]))`, O(n²).',
        '**30. First n Fibonacci numbers**: `Stream.iterate(new long[] {0, 1}, f -> new long[] {f[1], f[0] + f[1]}).limit(n).map(f -> f[0]).toList()`, carrying the pair of state in an array (or a record). These are the problems where you should also mention the loop or `HashMap` solution: two-sum with a `HashMap` is O(n) and clearer than any stream version. Knowing when not to use a stream is part of the answer.'],
      c: ['tip', 'Fibonacci: iterate over a pair (array or record) carrying both previous values.'], on: ['find', 'fold'], o: { mem: { c: ['zip [a, b, c] + [1, 2] → [a-1, b-2]', 'pairs summing to 7 in [1, 6, 3, 4, 2, 5] → 1+6, 3+4, 2+5', 'fib 10 → [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]'], hl: [2] } }, note: 'Stream.iterate(new long[] {0, 1}, f -> new long[] {f[1], f[0] + f[1]}).limit(10).map(f -> f[0])', m: ['3', '1', '-'] },
    { tag: 'PROBLEM', n: 'Mistakes', h: 'The mistakes interviewers look for',
      p: ['**Unordered results**: printing a `groupingBy` result (a `HashMap`) and claiming an order; use `TreeMap::new` or `LinkedHashMap::new`. **`toMap` on non-unique keys** without a merge function: an `IllegalStateException` on real data. **`Optional.get()`** on `max`/`findFirst` without considering the empty case. **`sorted()` on objects** that are not `Comparable`: a `ClassCastException` at run time.',
        '**Side effects**: `forEach(list::add)` instead of `collect`, or counters in `int[]` updated inside `map`. **Boxing**: `reduce(0, Integer::sum)` on a `Stream<Integer>` instead of `mapToInt(...).sum()`. **Reusing a stream**: storing it in a variable and running two terminal operations. And **overflow**: `int` sums and `long` factorials on large inputs. Naming one of these unprompted is a strong signal.'],
      c: ['warn', 'Interviewers probe ordering, duplicates in toMap, empty Optionals, boxing and side effects.'], bad: ['group', 'fold'], o: { mem: { c: ['HashMap result printed as if ordered', 'toMap without merge on duplicate keys', 'max(...).get() on a possibly empty stream', 'forEach(out::add) · reduce on Stream<Integer> · reused stream'], hl: [0, 1, 2] } }, note: 'groupingBy(f, TreeMap::new, counting())   // not groupingBy(f, counting()) when printing', m: ['8', '-', '-'] },
    { tag: 'TRADE-OFF', n: 'Say “loop”', h: 'When the best answer is “I would write a loop”',
      p: ['Some classic questions have a cleaner imperative solution: **two-sum** in O(n) with a `HashMap<Integer, Integer>` of value → index; **longest run** of consecutive equal elements (state across elements); **move zeros to the end** in place; **reverse an array in place**. Streams can express some of them, usually with stateful lambdas or O(n²) index pairs, and a good interviewer wants to see you notice.',
        'A strong answer gives the stream solution when it is natural, then names its cost and the alternative: “the pair stream is O(n²); with a HashMap it is one pass”. Since Java 24, gatherers move some of these back into streams (`windowSliding(2)` for neighbour comparisons, `scan` for running totals), which is worth mentioning when the interviewer asks about modern Java.'],
      c: ['tip', 'Stream answer, its complexity, then the better tool if one exists: that sequence scores highest.'], on: ['find'], o: { mem: { c: ['two-sum: HashMap value → index, O(n)', 'longest run: loop with a counter (or windowSliding in 24+)', 'in-place array edits: loops, not streams'], hl: [0] } }, note: 'Map<Integer, Integer> seen = new HashMap<>();   for (int i = 0; i < a.length; i++) { ... }', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: problem → recipe',
      p: ['Frequencies and duplicates: `groupingBy(identity, LinkedHashMap::new or TreeMap::new, counting())`, then filter the entry set. First non-repeated: that map plus `findFirst` on count 1. Nth highest: `distinct().sorted(reverseOrder()).skip(n − 1).findFirst()`. Per-group questions: `groupingBy(key, TreeMap::new, downstream)`. Anagrams: group by sorted letters.',
        'Flattening: `flatMap`. Map by value: sort the entry set, collect into a `LinkedHashMap`. Merge: stream both entry sets into `toMap` with a merge function. Pairs and zips: `IntStream.range`. Fibonacci: `iterate` over a pair. And always: stable map order, merge functions, `Optional` handling, primitive streams, no side effects. Module M16 moves on to dates, times, text and internationalisation.'],
      c: ['key', 'Shape → collector → details (order, ties, empty, overflow): the three-step answer.'], on: ['find', 'shape', 'group', 'fold'], note: 'groupingBy · partitioningBy · toMap(merge) · distinct().sorted().skip() · flatMap · IntStream.range', m: ['30', '1–3', '5'],
      table: [['Problem', 'Recipe'], ['Char/word frequency', 'groupingBy(identity, TreeMap::new, counting())'], ['First non-repeated', 'LinkedHashMap counts → count == 1 → findFirst'], ['Second highest', 'distinct().sorted(reverseOrder()).skip(1).findFirst()'], ['Avg per department', 'groupingBy(dept, averagingDouble(salary))'], ['Anagram groups', 'groupingBy(sortedLetters)'], ['Sort map by value', 'entrySet sorted → toMap(…, LinkedHashMap::new)'], ['Fibonacci', 'iterate(pair).limit(n)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
import static java.util.stream.Collectors.*;

record Employee(String name, String dept, double salary, int age) {}

public class Main {
    static String sortedLetters(String w) {
        return w.chars().sorted().collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString();
    }

    public static void main(String[] args) {
        // 1-3 frequencies and duplicates
        Map<Character, Long> freq = "banana".chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), TreeMap::new, counting()));
        System.out.println("1  " + freq);
        Map<String, Long> words = Arrays.stream("the cat and the hat and the bat".split("\\\\s+")).collect(groupingBy(w -> w, TreeMap::new, counting()));
        System.out.println("2  " + words);
        List<Integer> nums = List.of(1, 2, 3, 2, 1, 4);
        System.out.println("3  " + nums.stream().collect(groupingBy(x -> x, TreeMap::new, counting()))
            .entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList());

        // 4-5 first non-repeated / first repeated
        System.out.println("4  " + "swiss".chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), LinkedHashMap::new, counting()))
            .entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst().orElseThrow());
        Set<Character> seen = new HashSet<>();
        System.out.println("5  " + "abcbad".chars().mapToObj(c -> (char) c).filter(c -> !seen.add(c)).findFirst().orElseThrow());

        // 6-8 second highest, nth highest, top n
        List<Integer> marks = List.of(5, 9, 3, 9, 7);
        System.out.println("6  " + marks.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElseThrow());
        List<Employee> emps = List.of(
            new Employee("ann", "eng", 120, 34), new Employee("bob", "eng", 90, 28), new Employee("cid", "eng", 120, 45),
            new Employee("dee", "ops", 70, 51), new Employee("eve", "ops", 90, 23));
        System.out.println("7  " + emps.stream().map(Employee::salary).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElseThrow());
        System.out.println("8  " + emps.stream().sorted(Comparator.comparingDouble(Employee::salary).reversed().thenComparing(Employee::name))
            .limit(3).map(Employee::name).toList());

        // 9-13 employees
        System.out.println("9  " + emps.stream().collect(groupingBy(Employee::dept, TreeMap::new, counting())));
        System.out.println("10 " + emps.stream().collect(groupingBy(Employee::dept, TreeMap::new, averagingDouble(Employee::salary))));
        System.out.println("11 " + emps.stream().collect(groupingBy(Employee::dept, TreeMap::new,
            collectingAndThen(maxBy(Comparator.comparingDouble(Employee::salary)), o -> o.get().name()))));
        System.out.println("12 " + emps.stream().collect(groupingBy(Employee::dept, TreeMap::new, mapping(Employee::name, toList()))));
        System.out.println("13 " + emps.stream().max(Comparator.comparingInt(Employee::age)).map(Employee::name).orElse("none"));

        // 14-16 partitioning and numbers
        System.out.println("14 " + IntStream.rangeClosed(1, 6).boxed().collect(partitioningBy(x -> x % 2 == 0)));
        System.out.println("15 " + IntStream.rangeClosed(1, 6).filter(x -> x % 2 == 0).map(x -> x * x).sum());
        System.out.println("16 " + IntStream.rangeClosed(2, 20).filter(x -> IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(d -> x % d == 0)).boxed().toList());
        System.out.println("   20! = " + LongStream.rangeClosed(1, 20).reduce(1, (a, b) -> a * b) + ", digits of 9045 sum to " + String.valueOf(9045).chars().map(c -> c - '0').sum());

        // 17-21 strings
        System.out.println("17 " + Arrays.stream("java streams".split(" ")).map(w -> new StringBuilder(w).reverse().toString()).collect(joining(" ")));
        List<String> ws = List.of("level", "java", "noon", "stream", "racecar");
        System.out.println("18 " + ws.stream().filter(w -> w.contentEquals(new StringBuilder(w).reverse())).toList());
        System.out.println("19 " + ws.stream().max(Comparator.comparingInt(String::length)).orElseThrow());
        System.out.println("20 " + ws.stream().collect(joining(", ", "[", "]")));
        System.out.println("21 " + Stream.of("eat", "tea", "tan", "ate", "nat", "bat").collect(groupingBy(Main::sortedLetters, TreeMap::new, toList())));

        // 22-24 flattening
        System.out.println("22 " + List.of(List.of(1, 2), List.of(3), List.of(4, 5)).stream().flatMap(List::stream).toList());
        System.out.println("23 " + Stream.of("ab", "bc", "ca").flatMap(w -> w.chars().mapToObj(c -> (char) c)).distinct().sorted().toList());
        System.out.println("24 " + Stream.of("The cat sat.", "A cat ran!").flatMap(s -> Arrays.stream(s.toLowerCase().split("\\\\W+")))
            .filter(w -> !w.isEmpty()).collect(toCollection(TreeSet::new)));

        // 25-27 maps
        Map<String, Integer> score = Map.of("a", 3, "b", 7, "c", 5);
        System.out.println("25 " + score.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
            .collect(toMap(Map.Entry::getKey, Map.Entry::getValue, (x, y) -> x, LinkedHashMap::new)));
        System.out.println("26 " + score.entrySet().stream().collect(toMap(Map.Entry::getValue, Map.Entry::getKey, (x, y) -> x, TreeMap::new)));
        Map<String, Integer> m1 = Map.of("a", 1, "b", 2), m2 = Map.of("b", 3, "c", 4);
        System.out.println("27 " + Stream.of(m1, m2).flatMap(m -> m.entrySet().stream())
            .collect(toMap(Map.Entry::getKey, Map.Entry::getValue, Integer::sum, TreeMap::new)));

        // 28-30 index, pairs, fibonacci
        List<String> a = List.of("a", "b", "c");
        List<Integer> b = List.of(1, 2);
        System.out.println("28 " + IntStream.range(0, Math.min(a.size(), b.size())).mapToObj(i -> a.get(i) + "-" + b.get(i)).toList());
        int[] arr = {1, 6, 3, 4, 2, 5};
        System.out.println("29 " + IntStream.range(0, arr.length).boxed()
            .flatMap(i -> IntStream.range(i + 1, arr.length).filter(j -> arr[i] + arr[j] == 7).mapToObj(j -> arr[i] + "+" + arr[j])).toList());
        System.out.println("30 " + Stream.iterate(new long[] {0, 1}, f -> new long[] {f[1], f[0] + f[1]}).limit(10).map(f -> f[0]).toList());
    }
}`, out: `1  {a=3, b=1, n=2}
2  {and=2, bat=1, cat=1, hat=1, the=3}
3  [1, 2]
4  w
5  b
6  7
7  90.0
8  [ann, cid, bob]
9  {eng=3, ops=2}
10 {eng=110.0, ops=80.0}
11 {eng=ann, ops=eve}
12 {eng=[ann, bob, cid], ops=[dee, eve]}
13 dee
14 {false=[1, 3, 5], true=[2, 4, 6]}
15 56
16 [2, 3, 5, 7, 11, 13, 17, 19]
   20! = 2432902008176640000, digits of 9045 sum to 18
17 avaj smaerts
18 [level, noon, racecar]
19 racecar
20 [level, java, noon, stream, racecar]
21 {abt=[bat], aet=[eat, tea, ate], ant=[tan, nat]}
22 [1, 2, 3, 4, 5]
23 [a, b, c]
24 [a, cat, ran, sat, the]
25 {b=7, c=5, a=3}
26 {3=a, 5=c, 7=b}
27 {a=1, b=5, c=4}
28 [a-1, b-2]
29 [1+6, 3+4, 2+5]
30 [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`, noviz: true },
  quiz: [
    ['Which map factory makes “first non-repeated character” correct?', ['HashMap::new', 'LinkedHashMap::new', 'TreeMap::new'], 1, 'Insertion order decides which character is “first”.'],
    ['Second highest DISTINCT value of [5, 9, 9, 7]?', ['9', '7', '5'], 1, 'distinct().sorted(reverseOrder()).skip(1).findFirst().'],
    ['Why collect a value-sorted map into a LinkedHashMap?', ['It is faster', 'A HashMap would lose the sorted order', 'toMap requires it'], 1, 'Only an ordered map keeps the order of insertion.'],
  ],
  cheat: ['Frequency: groupingBy(identity(), TreeMap::new / LinkedHashMap::new, counting()); duplicates: filter(count > 1).', 'First non-repeated: LinkedHashMap counts → filter(count == 1) → findFirst. First repeated: filter(c -> !seen.add(c)).findFirst().', 'Nth highest: distinct().sorted(reverseOrder()).skip(n − 1).findFirst(); top N: sorted(cmp.reversed()).limit(n).', 'Per dept: groupingBy(dept, TreeMap::new, counting() / averagingDouble / maxBy / mapping(name, toList())).', 'Anagrams: groupingBy(sortedLetters); palindrome: w.contentEquals(new StringBuilder(w).reverse()).', 'Flatten: flatMap(List::stream); words: split("\\\\W+") then filter non-empty.', 'Map by value: entrySet sorted → toMap(k, v, (a, b) -> a, LinkedHashMap::new); merge: toMap(k, v, Integer::sum).', 'Pairs/zip: IntStream.range; Fibonacci: iterate(long[]{0, 1}); two-sum: HashMap loop is better.'],
}),
};
