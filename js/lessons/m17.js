import { lesson } from '../mk.js';
export default {
'java-8': lesson({
  min: 24,
  v: 'Java 8',
  learn: ['Explain why Java 8 (March 2014) is the dividing line between “old Java” and modern Java', 'Name what lambdas and functional interfaces added to the language, and how `invokedynamic` runs them', 'Use default and static interface methods and explain why they were needed for the Collections upgrade', 'Place streams, `Optional`, `java.time` and `CompletableFuture` in the Java 8 release and in one program', 'Describe the JVM side of Java 8: PermGen replaced by Metaspace, Nashorn, type and repeating annotations', 'Answer “are you still on Java 8?” with real trade-offs: support, libraries, containers'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['lang', 'Language', 'code', 'lambdas · method refs · default methods'], ['lib', 'Libraries', 'layers', 'streams · Optional · java.time · CF'], ['jvm', 'JVM', 'chip', 'Metaspace · invokedynamic'], ['gone', 'Since removed', 'x', 'Nashorn · PermGen flags']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'JAVA 8 · 18 MARCH 2014 · JSR 337', c: ['JSR 335  lambdas, method references, default methods', 'JSR 310  java.time (Date and Time API)', 'JEP 122  remove the permanent generation (Metaspace)', 'JEP 174  Nashorn JavaScript engine (removed in Java 15)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why every Java interview still starts with “what changed in Java 8?”',
      p: ['Java 8 shipped on **18 March 2014**, two and a half years after Java 7, and it changed how ordinary Java code looks more than any release since generics in Java 5. Before it, passing behaviour meant an anonymous inner class of five lines; after it, one lambda. Before it, collections were processed with `for` loops and temporary lists; after it, with streams. Dates moved from `Date`/`Calendar` to `java.time`, and futures gained composition with `CompletableFuture`.',
        'Interviewers ask about Java 8 for two reasons. It is the baseline every later feature builds on: records, pattern matching and virtual threads all assume lambdas exist. And a lot of production code still runs on it, so “what does this Java 8 code do, and how would you write it today?” is a fair test. This lesson is the map of Java 8; the deep dives live in the lambdas (M14) and streams (M15) modules.'],
      c: ['key', 'Java 8 is the release where Java gained functions as values; almost every later feature assumes it.'], on: ['lang', 'lib', 'jvm'], dim: ['gone'], o: { mem: { hl: [0, 1, 2] } }, note: 'Java 7 (2011) → Java 8 (2014-03-18) → Java 9 (2017-09-21): the last “big bang” release before the six-month cadence', m: ['8', 'LTS', 'huge'], v: 'Java 8' },
    { tag: 'THEORY', n: 'Lambdas', h: 'Lambdas are instances of functional interfaces, linked at run time by `invokedynamic`',
      p: ['A lambda such as `(a, b) -> a + b` has no type of its own. The compiler gives it the **target type** from context: a **functional interface**, an interface with exactly one abstract method, such as `Runnable`, `Comparator<T>` or the new `java.util.function` family (`Function`, `Predicate`, `Supplier`, `Consumer`, `BiFunction` and 38 more). `@FunctionalInterface` is optional; it only makes the compiler reject a second abstract method. Method references (`String::length`, `System.out::println`, `ArrayList::new`) are shorthand lambdas.',
        'Unlike an anonymous class, a lambda does not compile to its own `.class` file. javac puts the body in a private synthetic method (`lambda$main$0`) and emits an `invokedynamic` instruction; at first execution, `LambdaMetafactory` spins a small class implementing the interface. Non-capturing lambdas become a cached singleton. Captured local variables must be **effectively final**, and `this` inside a lambda means the enclosing object, not the lambda.'],
      c: ['tip', 'A lambda’s `this` is the enclosing instance; an anonymous class’s `this` is the anonymous object itself.'], on: ['lang', 'jvm'], f: [['lang', 'jvm', 'good', 'invokedynamic']], o: { mem: { c: ['(a, b) -> a + b   target type BiFunction<Integer,Integer,Integer>', 'body → private static lambda$main$0(Integer, Integer)', 'call site → LambdaMetafactory → hidden class implementing BiFunction'], hl: [1, 2] } }, note: 'BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;   String::length is Function<String, Integer>', m: ['8', 'final', 'huge'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'Default methods', h: 'Default methods let interfaces grow without breaking every implementer',
      p: ['Streams needed `Collection.stream()`, `Iterable.forEach` and `List.sort`. Adding an abstract method to `Collection` would have broken every collection class ever written outside the JDK. Java 8 therefore allowed **default methods**: an interface method with a body, inherited by implementers that do not override it. `Map` gained `getOrDefault`, `putIfAbsent`, `computeIfAbsent`, `merge` and `forEach` the same way.',
        'Java 8 also allowed **static methods** in interfaces (`Comparator.comparing`, `Function.identity`), so helper classes such as `Collections` are no longer needed for new APIs. The diamond problem is settled by rules: a class method always wins over a default; a more specific interface wins over its parent; if two unrelated interfaces give the same default, the class must override and may call `A.super.m()`. Private interface methods came later, in Java 9.'],
      c: ['key', 'Class wins, then the most specific interface; a true conflict forces an override that can call `X.super.m()`.'], on: ['lang'], o: { mem: { c: ['interface Greeter { String name(); default String greet() {…} }', 'static Greeter of(String n) { return () -> n; }', 'Collection.stream(), Iterable.forEach, Map.merge: all default methods'], hl: [0, 2] } }, note: 'default String greet() { return "Hello, " + name(); }   ·   Greeter.of("Java 8").greet()', m: ['8', 'final', 'high'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'Streams', h: '`java.util.stream`: lazy pipelines over collections, arrays and generators',
      p: ['A stream is a **source** (`list.stream()`, `Arrays.stream`, `IntStream.range`, `Stream.iterate`), zero or more **lazy intermediate operations** (`filter`, `map`, `flatMap`, `sorted`, `distinct`, `limit`) and one **terminal operation** (`collect`, `reduce`, `forEach`, `count`, `findFirst`) that pulls elements through. Nothing runs until the terminal call, and a stream can be consumed only once: a second terminal call throws `IllegalStateException`.',
        '`Collectors` builds the result: `toList`, `toSet`, `toMap`, `joining`, `groupingBy`, `partitioningBy`, `counting`. Primitive streams (`IntStream`, `LongStream`, `DoubleStream`) avoid boxing and add `sum`, `average` and `summaryStatistics`. `parallelStream()` splits work over the common `ForkJoinPool`; it pays off only for large, CPU-bound, easily split data. Java 16 later added `Stream.toList()`, and Java 24 added gatherers for custom intermediate operations.'],
      c: ['warn', 'A stream is single-use: keep the `Supplier<Stream<T>>` or the source collection if you need to traverse twice.'], on: ['lib'], o: { mem: { c: ['source: langs.stream()', 'lazy: filter → map → sorted (nothing runs yet)', 'terminal: collect(groupingBy(String::length, TreeMap::new, toList()))'], hl: [2] } }, note: '{4=[java], 5=[scala], 6=[kotlin, groovy], 7=[clojure]}', m: ['8', 'final', 'huge'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'Optional', h: '`Optional<T>`: a return type that says “there may be no result”',
      p: ['`Optional` was designed as a **return type** for queries that may find nothing, such as `findFirst`, `max` and `reduce` without identity. It forces the caller to decide: `orElse(default)`, `orElseGet(supplier)`, `orElseThrow(...)`, or transform with `map`, `flatMap` and `filter` and only then unwrap. `Optional.of(null)` throws; `Optional.ofNullable(x)` accepts null; `Optional.empty()` is the absent value.',
        'Its designers (Brian Goetz among them) warn against using it everywhere: not for fields (it is not `Serializable`), not for method parameters, not inside collections, and never `opt.get()` without a check. Java 9 added `ifPresentOrElse`, `or` and `stream()`; Java 10 added `orElseThrow()` with no argument as the honest name for `get()`; Java 11 added `isEmpty()`. Primitive versions (`OptionalInt` and friends) avoid boxing.'],
      c: ['tip', '`orElse(compute())` always calls `compute()`; use `orElseGet(this::compute)` when the default is expensive.'], on: ['lib'], o: { mem: { c: ['findFirst() → Optional[kotlin]', '.map(String::toUpperCase) → Optional[KOTLIN]', '.orElse("none") → KOTLIN'], hl: [2] } }, note: 'langs.stream().filter(s -> s.startsWith("k")).findFirst().map(String::toUpperCase).orElse("none")', m: ['8', 'final', 'high'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'java.time', h: '`java.time` replaced `Date`, `Calendar` and `SimpleDateFormat`',
      p: ['JSR 310, led by Stephen Colebourne (author of Joda-Time), gave Java immutable, thread-safe date and time types: `Instant` for machine time, `LocalDate`, `LocalTime` and `LocalDateTime` for calendar fields with no zone, `ZonedDateTime` and `OffsetDateTime` for a place, `Duration` and `Period` for amounts, and `DateTimeFormatter`, which can be shared across threads unlike `SimpleDateFormat`.',
        'Months are 1-based (`Month.MARCH`), invalid dates throw instead of rolling over, and every “change” returns a new object. Java 8 day zero is a good test: `LocalDate.of(2014, Month.MARCH, 18).getDayOfWeek()` is `TUESDAY`. JDBC 4.2 (also Java 8) lets drivers read and write these types directly with `getObject(col, LocalDate.class)`. The full treatment is module M16.'],
      c: ['key', 'Any new code that touches dates should use java.time; convert legacy types only at the boundary.'], on: ['lib'], o: { mem: { c: ['LocalDate.of(2014, MARCH, 18) → TUESDAY', 'Period.between(GA, Java 27 GA) → P12Y5M28D'], hl: [0, 1] } }, note: 'Period.between(LocalDate.of(2014, 3, 18), LocalDate.of(2026, 9, 15)) → P12Y5M28D', m: ['8', 'final', 'high'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'CompletableFuture', h: '`CompletableFuture`: futures you can chain, combine and complete yourself',
      p: ['Java 5’s `Future` could only be polled or blocked on with `get()`. Java 8’s `CompletableFuture` implements both `Future` and the new `CompletionStage`, so results flow through callbacks: `thenApply` (map), `thenCompose` (flatMap to another future), `thenCombine` (join two), `allOf`/`anyOf`, and `exceptionally`/`handle` for errors. `supplyAsync(supplier)` runs on the common `ForkJoinPool` unless you pass an executor.',
        'The name comes from `complete(value)`: any code can finish the future, which makes it a bridge from callback APIs. `join()` is like `get()` but throws the unchecked `CompletionException`. The classic mistakes are blocking with `join()` inside a pipeline, running blocking I/O on the common pool, and forgetting that an exception skips every `thenApply` until a handler. Module M24 covers it in depth; Java 9 added timeouts (`orTimeout`, `completeOnTimeout`).'],
      c: ['warn', 'Blocking I/O in `supplyAsync` without an executor starves the common pool used by parallel streams too.'], on: ['lib'], f: [['lib', 'jvm', 'good', 'ForkJoinPool.commonPool']], o: { mem: { c: ['supplyAsync(() -> 20)', '.thenApply(x -> x + 1) → 21', '.thenCombine(completedFuture(2), a * b) → 42', '.join() → "answer=42"'], hl: [3] } }, note: 'CompletableFuture.supplyAsync(() -> 20).thenApply(x -> x + 1).thenCombine(cf2, (a, b) -> a * b).join()', m: ['8', 'final', 'high'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'Small gifts', h: 'The quieter Java 8 APIs that interviewers still use',
      p: ['`Map` gained `getOrDefault`, `putIfAbsent`, `computeIfAbsent` (the multimap idiom `map.computeIfAbsent(k, x -> new ArrayList<>()).add(v)`), `merge` (the counting idiom `counts.merge(word, 1, Integer::sum)`), `replaceAll` and `forEach`. `String.join` and `StringJoiner` ended hand-written separator loops, and `java.util.Base64` replaced the unofficial `sun.misc.BASE64Encoder`.',
        'Concurrency got `LongAdder` (striped counters that beat `AtomicLong` under contention), `StampedLock` with optimistic reads, `ConcurrentHashMap` bulk operations and a rewritten `ConcurrentHashMap` without segments. `Arrays.parallelSort` and `Comparator.comparing(...).thenComparing(...).reversed()` arrived too. Reflection gained real parameter names with `javac -parameters`, which Spring and Jackson later used to drop annotations on constructor arguments.'],
      c: ['tip', '`counts.merge(w, 1, Integer::sum)` is the one-line word count; `computeIfAbsent` is the one-line multimap.'], on: ['lib'], o: { mem: { c: ['merge: {be=2, not=1, or=1, to=2}', 'String.join("|", …) → java|kotlin', 'Base64("Java 8") → SmF2YSA4'], hl: [0] } }, note: 'for (String w : "to be or not to be".split(" ")) counts.merge(w, 1, Integer::sum);', m: ['8', 'final', 'medium'], v: 'Java 8' },
    { tag: 'THEORY', n: 'Metaspace', h: 'PermGen is gone: class metadata moved to native memory (Metaspace)',
      p: ['Up to Java 7, HotSpot stored class metadata, interned strings (until 7) and static fields in the **permanent generation**, a fixed-size part of the heap set by `-XX:MaxPermSize`. Applications that loaded many classes, such as app servers redeploying web apps, hit `java.lang.OutOfMemoryError: PermGen space`. JEP 122 removed it in Java 8: class metadata now lives in **Metaspace**, native memory outside the Java heap.',
        'Metaspace grows on demand and is freed when a class loader is collected. It is unbounded by default, so a class-loader leak now eats native memory instead of failing early: set `-XX:MaxMetaspaceSize` in containers. The old flags `-XX:PermSize` and `-XX:MaxPermSize` were ignored with a warning in 8 and removed in 17. The error to recognise today is `OutOfMemoryError: Metaspace`. Module M27 covers memory areas in detail.'],
      c: ['warn', 'Unbounded Metaspace plus a class-loader leak can push a container over its memory limit; cap it with `-XX:MaxMetaspaceSize`.'], on: ['jvm'], bad: ['gone'], o: { mem: { c: ['Java 7: heap = young + old + PermGen (-XX:MaxPermSize)', 'Java 8: heap = young + old;  Metaspace in native memory', 'OOM: PermGen space → OOM: Metaspace'], hl: [1] } }, note: '-XX:MaxPermSize=256m (ignored in 8, removed in 17) → -XX:MaxMetaspaceSize=256m', m: ['8', 'final', 'medium'], v: 'Java 8' },
    { tag: 'CASE', n: 'Nashorn & more', h: 'Nashorn, type annotations, repeating annotations: the features with shorter lives',
      p: ['**Nashorn** (JEP 174) replaced Rhino as the JavaScript engine behind `javax.script`, compiled to bytecode with `invokedynamic`, and shipped the `jjs` shell. It could not keep up with ECMAScript; it was deprecated in Java 11 (JEP 335) and removed in Java 15 (JEP 372). Today the options are GraalJS or the standalone Nashorn on Maven Central. Code that calls `new ScriptEngineManager().getEngineByName("nashorn")` returns `null` on 15+.',
        'Two annotation changes lasted. **Type annotations** (JSR 308) allow annotations wherever a type is used, `List<@NonNull String>`, which powers the Checker Framework and JSpecify. **Repeating annotations** let `@Schedule` appear twice via a `@Repeatable` container. Java 8 also dropped the old `apt` tool, added the compact profiles (`compact1`–`3`, a forerunner of modules) and made `jdeps` available for dependency analysis.'],
      c: ['warn', '`getEngineByName("nashorn")` silently returns null on Java 15+; check migrated scripting code for it.'], bad: ['gone'], on: ['lang'], o: { mem: { c: ['Nashorn: added 8 → deprecated 11 → removed 15', 'List<@NonNull String>: type annotation (JSR 308)', '@Repeatable: two @Schedule on one method'], hl: [0] } }, note: 'new ScriptEngineManager().getEngineByName("nashorn")  // Java 8–14: engine · Java 15+: null', m: ['8→15', 'removed', 'low'], v: 'Java 8' },
    { tag: 'PROBLEM', n: 'Classic traps', h: 'Java 8 code that compiles and still surprises people',
      p: ['A lambda cannot change a captured local: `int count = 0; list.forEach(x -> count++);` does not compile, because captured locals must be effectively final. People “fix” it with a one-element array or an `AtomicInteger`, which works but hides that the job is a reduction: `list.stream().count()` or `mapToInt(...).sum()`. Using `forEach` to add into an outer `ArrayList` from a **parallel** stream is a data race.',
        'Other favourites: `Arrays.asList(1, 2).add(3)` throws `UnsupportedOperationException` (fixed size); `Collectors.toMap` throws `IllegalStateException` on a duplicate key unless you pass a merge function; `stream.peek` is for debugging and may not run at all when the pipeline can skip it (`count()` on a sized stream since Java 9); and `Optional.get()` on an empty `Optional` throws `NoSuchElementException`.'],
      c: ['warn', 'Side effects inside stream lambdas are the most common Java 8 bug in code review; express the result as a collect or reduce.'], bad: ['lib'], o: { mem: { c: ['count++ in lambda → compile error (not effectively final)', 'parallel forEach(list::add) → lost or corrupt elements', 'toMap with duplicate key → IllegalStateException'], hl: [1] } }, note: 'list.parallelStream().forEach(out::add)  ✗   →   list.parallelStream().collect(toList())  ✓', m: ['8', 'final', 'bugs'] },
    { tag: 'TRADE-OFF', n: 'Still on 8?', h: 'Staying on Java 8 is now a cost, not a neutral choice',
      p: ['Java 8 is an LTS release, and vendors such as Eclipse Temurin, Amazon Corretto, Azul Zulu and Red Hat still publish free security updates for it, so it is not unpatched. The cost is everything else: no records, no text blocks, no `var`, no virtual threads, older G1 and no ZGC, larger object headers, slower startup, and container awareness only from 8u191 onward.',
        'The ecosystem has moved too. **Spring Boot 3** and **Spring Framework 6** need Java 17; Jakarta EE 10 needs 11; Hibernate 6, JUnit 6 and many libraries dropped 8. A Java 8 codebase therefore freezes its dependencies and accumulates CVEs in them, even if the JDK itself is patched. The migration-guide lesson at the end of this module walks the 8 → 11 → 17 → 21 → 25 path.'],
      c: ['key', 'The JDK may be patched, but a Java 8 app cannot take Spring Boot 3 or newer libraries: that is where the risk builds up.'], on: ['jvm'], dim: ['gone'], o: { mem: { c: ['Java 8 LTS: free updates from Temurin, Corretto, Zulu', 'Spring Boot 3 / Framework 6: Java 17 minimum', 'Missing: records, var, text blocks, virtual threads, ZGC'], hl: [1] } }, note: 'Spring Boot 2.7 (last line for Java 8, OSS support ended 2023) → Spring Boot 3.x (Java 17+)', m: ['8', 'LTS', 'risk'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 8 in one table',
      p: ['Java 8 added functions to Java: lambdas and method references typed by functional interfaces, default and static interface methods so old interfaces could grow, streams to process data declaratively, `Optional` for maybe-absent results, `java.time` for dates and `CompletableFuture` for composable asynchronous work. Underneath, `invokedynamic` links lambdas at run time and Metaspace replaced PermGen.',
        'For each feature, remember one trap: captured locals must be effectively final, streams are single-use and lazy, `Optional` is a return type, `java.time` objects are immutable, `CompletableFuture` uses the common pool by default, and Metaspace is unbounded unless you cap it. Next lesson: Java 9 to 11, the move to modules and the six-month release train.'],
      c: ['key', 'Lambdas + default methods made streams possible; everything else in Java 8 builds on those two.'], on: ['lang', 'lib', 'jvm'], dim: ['gone'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'lambda · method ref · default method · stream · Optional · java.time · CompletableFuture · Metaspace', m: ['8', 'LTS', 'huge'],
      table: [['Feature', 'Since', 'Remember'], ['Lambdas, method refs', '8 (JSR 335)', 'target type = functional interface; captures effectively final'], ['Default / static interface methods', '8', 'class wins; conflicts need X.super.m()'], ['Streams', '8', 'lazy until terminal; single use'], ['Optional', '8', 'return type only; avoid get()'], ['java.time', '8 (JSR 310)', 'immutable; months 1-based'], ['CompletableFuture', '8', 'common pool by default; join() throws CompletionException'], ['Metaspace', '8 (JEP 122)', 'native memory; cap with MaxMetaspaceSize'], ['Nashorn', '8 → removed 15', 'getEngineByName returns null on 15+']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
import java.util.stream.*;

interface Greeter {
    String name();                                   // the one abstract method
    default String greet() { return "Hello, " + name(); }
    static Greeter of(String n) { return () -> n; }  // static factory in an interface
}

public class Main {
    public static void main(String[] args) {
        // lambdas and method references
        Function<String, Integer> len = String::length;
        BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;
        System.out.println(len.apply("lambda") + " " + add.andThen(x -> x * 10).apply(2, 3));

        // default and static interface methods
        System.out.println(Greeter.of("Java 8").greet());

        // streams
        List<String> langs = Arrays.asList("java", "kotlin", "scala", "groovy", "clojure");
        Map<Integer, List<String>> byLen = langs.stream()
            .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
        System.out.println(byLen);
        System.out.println(IntStream.rangeClosed(1, 5).map(i -> i * i).sum());

        // Optional
        Optional<String> first = langs.stream().filter(s -> s.startsWith("k")).findFirst();
        System.out.println(first.map(String::toUpperCase).orElse("none")
            + " " + langs.stream().filter(s -> s.startsWith("x")).findFirst().isPresent());

        // java.time
        LocalDate ga = LocalDate.of(2014, Month.MARCH, 18);
        System.out.println(ga.getDayOfWeek() + " " + Period.between(ga, LocalDate.of(2026, 9, 15)));

        // CompletableFuture
        String r = CompletableFuture.supplyAsync(() -> 20)
            .thenApply(x -> x + 1)
            .thenCombine(CompletableFuture.completedFuture(2), (a, b) -> a * b)
            .thenApply(x -> "answer=" + x)
            .join();
        System.out.println(r);

        // small API gifts
        Map<String, Integer> counts = new TreeMap<>();
        for (String w : "to be or not to be".split(" ")) counts.merge(w, 1, Integer::sum);
        System.out.println(counts + " " + String.join("|", langs.subList(0, 2)));
        System.out.println(Base64.getEncoder().encodeToString("Java 8".getBytes()));
    }
}`, out: `6 50
Hello, Java 8
{4=[java], 5=[scala], 6=[kotlin, groovy], 7=[clojure]}
55
KOTLIN false
TUESDAY P12Y5M28D
answer=42
{be=2, not=1, or=1, to=2} java|kotlin
SmF2YSA4` },
  quiz: [
    ['What does javac generate for a lambda body?', ['A separate .class file like an anonymous class', 'A private synthetic method plus an invokedynamic call site', 'An interpreted string evaluated at run time'], 1, 'LambdaMetafactory builds the implementing class at first execution.'],
    ['Why were default methods added in Java 8?', ['To allow multiple inheritance of state', 'To replace abstract classes', 'To add methods like stream() to existing interfaces without breaking implementers'], 2, 'Interface evolution: Collection.stream(), Iterable.forEach, Map.merge.'],
    ['What replaced PermGen in Java 8?', ['Metaspace in native memory', 'A larger old generation', 'The code cache'], 0, 'JEP 122 moved class metadata to Metaspace; cap it with -XX:MaxMetaspaceSize.'],
  ],
  cheat: ['Java 8 GA 2014-03-18 (LTS): lambdas, method refs, default/static interface methods, streams, Optional, java.time, CompletableFuture.', 'Lambda = instance of a functional interface (one abstract method); linked by invokedynamic + LambdaMetafactory; captures effectively final locals.', 'Default-method conflicts: class wins → more specific interface wins → else override and call A.super.m().', 'Streams: source → lazy intermediates → one terminal; single-use; parallel uses the common ForkJoinPool.', 'Optional: return type only; orElse evaluates eagerly, orElseGet lazily; get() throws on empty.', 'Map.merge(k, 1, Integer::sum) counts; computeIfAbsent(k, x -> new ArrayList<>()).add(v) groups.', 'PermGen → Metaspace (native, unbounded by default): -XX:MaxMetaspaceSize; OOM: Metaspace.', 'Nashorn added 8, deprecated 11, removed 15; Spring Boot 3 needs Java 17.'],
}),
'java-9-11': lesson({
  min: 24,
  learn: ['Explain the move from big releases to a six-month train (Java 10 onward) and why 11 is the first LTS of the new model', 'Describe the module system (JPMS): `module-info.java`, `requires`, `exports`, strong encapsulation, `jlink`', 'Use the Java 9 to 11 APIs: `List.of`/`Map.of`, private interface methods, stream and `Optional` additions, `var`, the String API, `HttpClient`', 'Know the JVM changes: G1 by default, compact strings, container awareness, ZGC and Epsilon (experimental)', 'List what Java 11 removed (Java EE and CORBA modules) and how to fix the build', 'Spot the upgrade breakers between 8 and 11: illegal reflective access, internal APIs, version strings'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['jpms', 'Modules', 'layers', 'module-info · jlink · java.base'], ['api', 'New APIs', 'code', 'List.of · var · HttpClient · String'], ['jvm', 'JVM', 'chip', 'G1 default · compact strings · ZGC'], ['gone', 'Removed', 'x', 'Java EE · CORBA · javaws']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREE RELEASES · TWO RHYTHMS', c: ['Java 9   2017-09-21   Jigsaw, JShell, List.of, G1 default', 'Java 10  2018-03-20   var, first six-month release', 'Java 11  2018-09-25   LTS: HttpClient, String API, ZGC, Java EE removed'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 9 to 11: modules, a new release rhythm, and the first new LTS',
      p: ['Java 9 arrived on **21 September 2017** after Project Jigsaw, the module system, delayed it twice. It was the last “big bang” release. From Java 10 (March 2018) the JDK ships every **six months** in March and September, with whatever features are ready; a feature that is not ready waits for the next train instead of holding the release.',
        'Java 11 (25 September 2018) was the first **long-term support** release of the new model, and it is where most companies landed after Java 8. It is also the release where Oracle’s own JDK build moved to a commercial licence, which pushed the industry to free OpenJDK builds such as AdoptOpenJDK (now Eclipse Temurin), Amazon Corretto and Azul Zulu. Knowing what 9, 10 and 11 added explains most 8 → 11 migration pain.'],
      c: ['key', 'Since Java 10, a release ships every March and September; only some are LTS (11, 17, 21, 25).'], on: ['jpms', 'api', 'jvm'], dim: ['gone'], o: { mem: { hl: [0, 1, 2] } }, note: 'Java 9 (2017-09) → 10 (2018-03) → 11 LTS (2018-09) → … → 17 LTS (2021-09)', m: ['9–11', 'LTS 11', 'high'], v: 'Java 9' },
    { tag: 'THEORY', n: 'Modules', h: 'The module system (JPMS): explicit dependencies and strong encapsulation',
      p: ['A **module** is a set of packages with a descriptor, `module-info.java`: `module com.shop.orders { requires com.shop.money; exports com.shop.orders.api; }`. `requires` declares what it needs; `exports` lists the only packages other modules may use. Everything else is hidden even if `public`, and reflection into it needs `opens`. Missing or duplicate modules fail at startup instead of at the first `NoClassDefFoundError`.',
        'The JDK itself was split into about 70 modules (`java.base`, `java.sql`, `java.net.http`…). That made `jlink` possible: it builds a trimmed runtime image with only the modules an app needs, often under 50 MB. Most applications still run on the **classpath** (the “unnamed module”), which keeps working; libraries publish an `Automatic-Module-Name` to be safe. Module M29 goes deeper.'],
      c: ['tip', 'You can ignore JPMS for your app and still benefit: the JDK’s own encapsulation and `jlink` work regardless.'], on: ['jpms'], f: [['jpms', 'api', 'good', 'exports']], o: { mem: { c: ['module com.shop.orders {', '    requires com.shop.money;', '    exports com.shop.orders.api;   // only this package is visible', '}'], hl: [2] } }, note: 'jlink --add-modules java.base,java.net.http --output app-runtime   // a custom, smaller JRE', m: ['9', 'final', 'high'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'JShell & launch', h: 'JShell and single-file programs: Java without a project',
      p: ['**JShell** (JEP 222, Java 9) is Java’s read-eval-print loop. Type `int x = 2 + 3` and see `x ==> 5`; declare methods and classes, use `/vars`, `/imports` and `/open file.jsh`. Semicolons are optional, checked exceptions need no `try`, and common packages are pre-imported. It is the fastest way to answer “what does this expression print?” in an interview prep session.',
        'Java 11 added **single-file source launch** (JEP 330): `java Hello.java` compiles in memory and runs, no `javac` step. A `#!` line at the top makes a script on Unix. Java 22 (JEP 458) later allowed multi-file programs this way, and Java 25 made the class declaration optional with compact source files and `void main()`. This course’s playground relies on the same idea.'],
      c: ['tip', '`java Main.java` compiles in memory; nothing is written to disk.'], on: ['api'], o: { mem: { c: ['jshell> List.of(1, 2).size()', '$1 ==> 2', '$ java Hello.java   (Java 11, JEP 330)'], hl: [2] } }, note: 'jshell> "ab".repeat(3)   →   $2 ==> "ababab"', m: ['9/11', 'final', 'medium'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'Factories', h: '`List.of`, `Set.of`, `Map.of`: compact, immutable and null-hostile',
      p: ['JEP 269 (Java 9) added static factories: `List.of(1, 2, 3)`, `Set.of("a", "b")`, `Map.of("http", 80, "https", 443)` (up to 10 pairs) and `Map.ofEntries(entry(k, v), …)`. They return **unmodifiable** collections: `add`, `remove`, `set` and `put` throw `UnsupportedOperationException`. They also reject **null** elements, keys and values with `NullPointerException`, and even `List.of(1).contains(null)` throws.',
        '`Set.of` and `Map.of` throw `IllegalArgumentException` on duplicates, and their **iteration order is deliberately randomised per JVM run**, so code that accidentally depends on order breaks in tests early. Java 10 added `List.copyOf`, `Set.copyOf`, `Map.copyOf` and `Collectors.toUnmodifiableList()`. Compare `Arrays.asList`: fixed-size but `set` works, nulls allowed, and it is a view over the array.'],
      c: ['warn', 'Never print or assert on `Set.of`/`Map.of` iteration order: it changes from one JVM run to the next.'], on: ['api'], o: { mem: { c: ['List.of(1, 2).add(3) → UnsupportedOperationException', 'List.of("a", null) → NullPointerException', 'Map.of("k", 1, "k", 2) → IllegalArgumentException'], hl: [0, 1, 2] } }, note: 'new TreeMap<>(Map.of("http", 80, "https", 443)) → {http=80, https=443}', m: ['9', 'final', 'high'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'Java 9 extras', h: 'Private interface methods, effectively final resources, stream and Optional additions',
      p: ['Java 9 allowed **private methods in interfaces**, instance or static, so several default methods can share code without exposing a helper. Try-with-resources accepts an **effectively final variable** declared earlier: `try (pw) { … }`. Anonymous classes may use the diamond (`new Comparator<>() {…}`), `_` alone became a reserved keyword, and `@SafeVarargs` works on private methods.',
        'Streams gained `takeWhile` and `dropWhile` (stop or start at the first element that fails the test, unlike `filter`), a three-argument `Stream.iterate(seed, hasNext, next)` that reads like a `for` loop, and `Stream.ofNullable`. `Optional` gained `ifPresentOrElse`, `or(supplier)` and `stream()`. Java 9 also added `Process.pid()` and `ProcessHandle`, the reactive-streams interfaces in `java.util.concurrent.Flow`, and `CompletableFuture.orTimeout`.'],
      c: ['key', '`takeWhile` stops at the first failure; `filter` checks every element.'], on: ['api'], o: { mem: { c: ['[1,2,3,4,5,1,2].takeWhile(n < 4) → [1, 2, 3]', '[1,2,3,4,5,1,2].dropWhile(n < 4) → [4, 5, 1, 2]', 'Stream.iterate(1, n < 100, n * 3) → [1, 3, 9, 27, 81]'], hl: [0, 1] } }, note: 'private String label(String s) { … }   // allowed in interfaces since Java 9', m: ['9', 'final', 'medium'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'var', h: '`var` (Java 10): local type inference, still static typing',
      p: ['JEP 286 lets you write `var words = new ArrayList<String>();` for **local variables** with an initializer, enhanced-for variables and try-with-resources resources. The compiler infers the static type from the initializer, and the variable keeps that type forever: `var x = 1; x = "s";` does not compile. It is not allowed for fields, parameters, return types, `null` initialisers, array initialisers (`var a = {1, 2}`) or lambdas without a target type.',
        '`var` is a reserved type name, not a keyword, so existing variables named `var` still compile. Java 11 (JEP 323) allowed `var` on **lambda parameters**, `(var a, var b) -> a + b`, mainly so they can carry annotations such as `(@NonNull var s) -> …`. Use it where the type is obvious from the right-hand side; avoid it where the reader then has to guess (`var result = service.process();`).'],
      c: ['warn', '`var list = new ArrayList<>();` infers `ArrayList<Object>`: the diamond has nothing to infer from.'], on: ['api'], o: { mem: { c: ['var words = new ArrayList<>(List.of("a"));  → ArrayList<String>', 'var x = 1; x = "s";  → compile error', '(var a, var b) -> a + b   (Java 11)'], hl: [1] } }, note: 'var words = new ArrayList<>(List.of("modules", "jshell", "var"));   // ArrayList<String>', m: ['10', 'final', 'medium'], v: 'Java 10' },
    { tag: 'CONCEPT', n: 'HttpClient', h: '`java.net.http.HttpClient` (Java 11): HTTP/2, async and WebSocket in the JDK',
      p: ['Before Java 11 the JDK offered only `HttpURLConnection`, a 1997 API with no HTTP/2 and awkward streaming, so everyone pulled in Apache HttpClient or OkHttp. JEP 321 standardised the client incubated in Java 9: `HttpClient.newBuilder().version(HTTP_2).connectTimeout(…).build()`, immutable `HttpRequest` objects, and `BodyHandlers` such as `ofString()`, `ofFile(path)` and `ofLines()`.',
        '`client.send(req, handler)` blocks; `client.sendAsync(req, handler)` returns a `CompletableFuture<HttpResponse<T>>`. It negotiates HTTP/2 with fallback to 1.1, supports WebSocket, and is thread-safe and meant to be shared. Java 21 made it `AutoCloseable`, and Java 26 added **HTTP/3** (JEP 517). The networking module (M20) covers it fully; here, remember it as the reason Java 11 apps need fewer HTTP libraries.'],
      c: ['tip', 'Create one `HttpClient` and reuse it: it holds the connection pool and the executor.'], on: ['api'], o: { mem: { c: ['HttpClient.newHttpClient()', 'HttpRequest.newBuilder(URI.create(url)).GET().build()', 'client.sendAsync(req, BodyHandlers.ofString()).thenApply(HttpResponse::body)'], hl: [2] } }, note: 'HttpResponse<String> r = client.send(req, HttpResponse.BodyHandlers.ofString());', m: ['11', 'final', 'high'], v: 'Java 11', hub: [['rest', 'http-versions']] },
    { tag: 'CONCEPT', n: 'String & files', h: 'Java 11’s small APIs: `isBlank`, `strip`, `lines`, `repeat`, `Files.readString`',
      p: ['`String` gained `isBlank()` (empty or only whitespace), `strip()`, `stripLeading()` and `stripTrailing()` (Unicode-aware, unlike `trim()` which only removes characters ≤ U+0020), `lines()` (a lazy stream split on `\\n`, `\\r` or `\\r\\n`) and `repeat(n)`. `Files.readString(path)` and `Files.writeString(path, text)` replaced the read-all-bytes-then-decode dance, defaulting to UTF-8.',
        'Also in 11: `Predicate.not(String::isBlank)` for method-reference negation, `Collection.toArray(String[]::new)`, `Optional.isEmpty()`, and `Path.of(...)` as the new name for `Paths.get`. Java 10 added `Optional.orElseThrow()` (the honest name for `get()`) and `Reader.transferTo`. These are small, but interview “clean this code up” exercises are full of them.'],
      c: ['tip', '`strip()` removes Unicode whitespace such as U+2003 (em space); `trim()` does not.'], on: ['api'], o: { mem: { c: ['"   ".isBlank() → true', '"ab".repeat(3) → ababab', 'text.lines().map(String::strip).filter(not(String::isBlank)) → [Java 11, LTS]'], hl: [2] } }, note: 'Files.writeString(path, "hi"); String s = Files.readString(path);   // UTF-8 by default', m: ['11', 'final', 'medium'], v: 'Java 11' },
    { tag: 'THEORY', n: 'JVM changes', h: 'G1 by default, compact strings, containers, ZGC and Epsilon',
      p: ['Java 9 made **G1** the default collector on server-class machines (JEP 248), replacing Parallel GC, and introduced **compact strings** (JEP 254): a `String` stores Latin-1 text as one byte per character, halving the memory of most strings. String concatenation was moved to `invokedynamic` (JEP 280). Java 10 gave G1 a parallel full GC (JEP 307) and made the JVM read **container** CPU and memory limits on Linux.',
        'Java 11 added two experimental collectors: **ZGC** (JEP 333), a concurrent collector with sub-10 ms pauses, production-ready in 15; and **Epsilon** (JEP 318), a no-op collector that never frees memory, for benchmarks and very short jobs. It also open-sourced **Java Flight Recorder** (JEP 328), previously a commercial Oracle feature, and added TLS 1.3 (JEP 332) and nest-based access control (JEP 181).'],
      c: ['key', 'Java 10+ respects container limits; on 8 you need 8u191+ or explicit `-Xmx`.'], on: ['jvm'], o: { mem: { c: ['Java 9: G1 default, compact strings (byte[] + coder)', 'Java 10: container-aware, G1 parallel full GC', 'Java 11: ZGC (experimental), Epsilon, JFR open source, TLS 1.3'], hl: [0, 2] } }, note: 'java -XX:+UnlockExperimentalVMOptions -XX:+UseZGC App   // Java 11; no unlock needed from 15', m: ['9–11', 'mixed', 'high'], v: 'Java 9' },
    { tag: 'CASE', n: 'Removed in 11', h: 'Java 11 removed Java EE and CORBA: the build breaks, the fix is a dependency',
      p: ['JEP 320 removed six modules that had been deprecated in 9: `java.xml.ws` (JAX-WS), `java.xml.bind` (JAXB), `java.activation`, `java.xml.ws.annotation` (`javax.annotation.PostConstruct`…), `java.corba` and `java.transaction`. Code compiled on 8 that uses `javax.xml.bind.JAXBContext` fails on 11 with `ClassNotFoundException` or `package javax.xml.bind does not exist`.',
        'The fix is to add the standalone artifacts, today under the Jakarta names: `jakarta.xml.bind:jakarta.xml.bind-api` plus an implementation such as `org.glassfish.jaxb:jaxb-runtime`, and `jakarta.annotation:jakarta.annotation-api`. Java 11 also removed Java Web Start and applets support in the launcher (`javaws`), the JavaFX bundle (now OpenJFX), and deprecated Nashorn. The migration lesson covers the javax → jakarta rename that came after.'],
      c: ['warn', 'An app that used JAXB “for free” on Java 8 needs explicit dependencies on 11+.'], bad: ['gone'], o: { mem: { c: ['java.xml.bind (JAXB) → jakarta.xml.bind-api + jaxb-runtime', 'java.xml.ws (JAX-WS) → jakarta.xml.ws-api + runtime', 'java.corba → gone (no replacement in the JDK)'], hl: [0] } }, note: 'error: package javax.xml.bind does not exist   →   add jakarta.xml.bind-api + org.glassfish.jaxb:jaxb-runtime', m: ['11', 'removed', 'breaking'], v: 'Java 11' },
    { tag: 'PROBLEM', n: 'Upgrade breakers', h: 'What breaks between 8 and 11, beyond the removed modules',
      p: ['**Strong encapsulation** of JDK internals started here. On 9 to 15, deep reflection into JDK internals printed `WARNING: An illegal reflective access operation has occurred` and still worked; Java 16 denied it by default and Java 17 removed the switch (`--illegal-access`). Old versions of Lombok, Mockito, Spring and serialization libraries tripped on this. `jdeps --jdk-internals app.jar` lists every use of an internal API before you upgrade.',
        'Other breakers: the version string changed from `1.8.0_201` to `9`, `11.0.2`, so hand-rolled version parsers fail; `sun.misc.BASE64Encoder` is gone (use `java.util.Base64`); the system class loader is no longer a `URLClassLoader`, so casts in old plugin code fail; and `_` cannot be an identifier. `--add-opens java.base/java.lang=ALL-UNNAMED` is the temporary escape hatch.'],
      c: ['tip', 'Run `jdeps --jdk-internals` on every jar before an upgrade: it names the class and the suggested replacement.'], bad: ['jpms'], o: { mem: { c: ['WARNING: illegal reflective access (9–15) → error (16+)', '(URLClassLoader) ClassLoader.getSystemClassLoader() → ClassCastException', '"1.8.0_201" → "11.0.2": version parsing breaks'], hl: [0] } }, note: 'java --add-opens java.base/java.lang=ALL-UNNAMED -jar old-app.jar   // escape hatch, not a fix', m: ['9–16', 'warn → deny', 'breaking'] },
    { tag: 'TRADE-OFF', n: 'Release model', h: 'Six-month releases, LTS lines and the licence change',
      p: ['Non-LTS releases (9, 10, 12–16, 18–20, 22–24, 26, 27) get updates only until the next release, six months later. LTS releases (11, 17, 21, 25, and every two years from 21) get years of updates from vendors. Most teams therefore run LTS in production and test the in-between releases to catch breaking changes early. Previews and incubators let features ship before they are frozen.',
        'Oracle changed the **Oracle JDK** licence with 11: commercial production use required a subscription (Java 17 later moved to the free NFTC terms for a period). OpenJDK builds under GPL with Classpath Exception are free everywhere: Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK, Red Hat. In interviews, “which JDK do you run and who patches it?” is a fair operations question.'],
      c: ['key', 'Run an LTS in production; use the six-month releases to see what is coming and to fix breakage early.'], on: ['jvm'], o: { mem: { c: ['LTS: 8, 11, 17, 21, 25 (next 29)', 'Non-LTS: updates for six months only', 'Free builds: Temurin, Corretto, Zulu, Microsoft, Red Hat'], hl: [0] } }, note: 'Java 9, 10 → end of updates after six months   ·   Java 11 → vendor support for many years', m: ['10+', 'cadence', 'policy'] },
    { tag: 'VERSION', n: 'Java 10 & 11', h: 'The smaller items people forget: `orElseThrow()`, `List.copyOf`, nest mates',
      p: ['Java 10 (JEP 286 `var`, JEP 307 parallel full GC for G1, JEP 310 application class-data sharing) also added `Optional.orElseThrow()`, unmodifiable copies (`List.copyOf`, `Collectors.toUnmodifiableList`) and `Reader.transferTo`. Application CDS stores parsed classes in an archive to speed up startup, the idea Java 24 and 25 grew into the AOT cache.',
        'Java 11 (17 JEPs) added **nest-based access control** (JEP 181): inner classes and their outer class are “nest mates”, so javac no longer generates synthetic `access$000` bridge methods for private access. It also added `Optional.isEmpty()`, `Character.toString(int)`, Unicode 10, ChaCha20-Poly1305 and the `java Main.java` launcher. Most of these show up as “cleaner way to write this?” answers.'],
      c: ['tip', 'Application class-data sharing (Java 10) is the ancestor of the AOT cache in Java 24–26.'], on: ['api', 'jvm'], o: { mem: { c: ['10: var, AppCDS, orElseThrow(), List.copyOf', '11: nest mates, HttpClient, String API, ZGC, JFR, TLS 1.3'], hl: [0, 1] } }, note: 'var copy = List.copyOf(words);   words.add("http");   copy.size() → 3, words.size() → 4', m: ['10/11', 'final', 'medium'], v: 'Java 10' },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 9, 10 and 11 in one table',
      p: ['Java 9 brought modules, JShell, immutable collection factories, private interface methods and G1 by default. Java 10 started the six-month train with `var`, container awareness and application CDS. Java 11, the LTS most teams moved to after 8, added `HttpClient`, the new String methods, `Files.readString`, single-file launch, ZGC and Epsilon as experiments, and removed the Java EE and CORBA modules.',
        'The upgrade lessons: add explicit dependencies for JAXB and friends, run `jdeps --jdk-internals`, fix illegal reflective access before 16 turns it into an error, and stop depending on `Set.of`/`Map.of` order. Next lesson: Java 12 to 17, where switch expressions, text blocks, records, sealed classes and pattern matching changed how Java code reads.'],
      c: ['key', 'For 8 → 11: modules you can ignore, removed Java EE modules you cannot.'], on: ['jpms', 'api', 'jvm'], bad: ['gone'], o: { mem: { hl: [0, 1, 2] } }, note: 'List.of · var · strip/lines/repeat · HttpClient · java Main.java · jdeps · jlink', m: ['9–11', 'LTS 11', 'high'],
      table: [['Feature', 'Version', 'Remember'], ['Modules (JPMS), jlink', '9', 'requires/exports; classpath still works'], ['JShell', '9', 'REPL; /vars, /open'], ['List.of / Set.of / Map.of', '9', 'immutable, no nulls, Set/Map order random'], ['Private interface methods', '9', 'share code between defaults'], ['takeWhile / dropWhile / iterate(seed, test, next)', '9', 'stop or start at first failure'], ['var', '10 (lambda params 11)', 'locals only; static type fixed'], ['HttpClient', '11', 'HTTP/2, async; reuse one client'], ['isBlank, strip, lines, repeat, Files.readString', '11', 'strip is Unicode-aware'], ['Java EE / CORBA modules', 'removed 11', 'add jakarta.* dependencies']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.io.*;
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

interface Shapes {
    default String describe(double r) { return label("circle") + " area " + round(Math.PI * r * r); }
    private String label(String s) { return "[" + s + "]"; }         // Java 9
    private static long round(double d) { return Math.round(d); }    // Java 9
}

public class Main {
    public static void main(String[] args) {
        // Java 9: immutable collection factories
        List<Integer> nums = List.of(1, 2, 3, 4, 5, 1, 2);
        try {
            nums.add(6);
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");
        }
        try {
            List.of("a", null);
        } catch (NullPointerException e) {
            System.out.println("List.of rejects null");
        }
        Map<String, Integer> ports = new TreeMap<>(Map.of("http", 80, "https", 443));
        System.out.println(ports);

        // Java 9: stream and Optional additions
        System.out.println(nums.stream().takeWhile(n -> n < 4).collect(Collectors.toList())
            + " " + nums.stream().dropWhile(n -> n < 4).collect(Collectors.toList()));
        System.out.println(Stream.iterate(1, n -> n < 100, n -> n * 3).collect(Collectors.toList()));
        Optional.<String>empty().ifPresentOrElse(System.out::println, () -> System.out.println("empty"));
        System.out.println(Optional.<String>empty().or(() -> Optional.of("fallback")).get());

        // Java 9: private interface methods
        System.out.println(new Shapes() {}.describe(2));

        // Java 9: try-with-resources on an effectively final variable
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        try (pw) {
            pw.print("closed by twr");
        }
        System.out.println(sw);

        // Java 10: var, copyOf, orElseThrow()
        var words = new ArrayList<>(List.of("modules", "jshell", "var"));
        var copy = List.copyOf(words);
        words.add("http");
        System.out.println(copy.size() + " " + words.size() + " "
            + words.stream().filter(w -> w.length() > 4).findFirst().orElseThrow());

        // Java 11: String API and Predicate.not
        String text = "  Java 11  \\n\\n  LTS ";
        System.out.println("[" + "  Java 11  ".strip() + "] " + "   ".isBlank() + " " + "ab".repeat(3));
        System.out.println(text.lines().map(String::strip).filter(Predicate.not(String::isBlank)).collect(Collectors.toList()));
        BiFunction<Integer, Integer, Integer> add = (var a, var b) -> a + b;   // Java 11
        System.out.println(add.apply(9, 2) + " " + Arrays.toString(words.toArray(String[]::new)));
    }
}`, out: `List.of is immutable
List.of rejects null
{http=80, https=443}
[1, 2, 3] [4, 5, 1, 2]
[1, 3, 9, 27, 81]
empty
fallback
[circle] area 13
closed by twr
3 4 modules
[Java 11] true ababab
[Java 11, LTS]
11 [modules, jshell, var, http]` },
  quiz: [
    ['What does `List.of(1, 2).contains(null)` do?', ['Returns false', 'Throws NullPointerException', 'Returns true'], 1, 'The Java 9 immutable collections are null-hostile, even in queries.'],
    ['Which modules did Java 11 remove?', ['java.sql and java.logging', 'JAXB, JAX-WS, activation, CORBA and friends (JEP 320)', 'java.desktop'], 1, 'JEP 320 removed the Java EE and CORBA modules; add jakarta.* dependencies instead.'],
    ['What type does `var list = new ArrayList<>();` infer?', ['ArrayList<Object>', 'List<String>', 'It does not compile'], 0, 'The diamond has no target to infer from, so it becomes ArrayList<Object>.'],
  ],
  cheat: ['Java 9 (2017-09): JPMS modules, jlink, JShell, List/Set/Map.of, private interface methods, G1 default, compact strings.', 'Java 10 (2018-03): var for locals, List.copyOf, Optional.orElseThrow(), AppCDS, container awareness; six-month cadence starts.', 'Java 11 LTS (2018-09): HttpClient, isBlank/strip/lines/repeat, Files.readString/writeString, Predicate.not, java Main.java, ZGC + Epsilon (experimental), JFR open source.', 'List.of etc.: unmodifiable, reject null (even contains(null)), Set/Map.of reject duplicates and randomise order.', 'takeWhile stops at first failure; dropWhile skips until first failure; iterate(seed, hasNext, next).', 'Removed in 11: JAXB, JAX-WS, javax.activation, javax.annotation, CORBA, JTA → add jakarta.* artifacts.', 'Illegal reflective access: warning 9–15, denied 16, flag gone 17; jdeps --jdk-internals; --add-opens as escape hatch.', 'LTS: 8, 11, 17, 21, 25; free builds: Temurin, Corretto, Zulu, Microsoft, Red Hat.'],
}),
'java-12-17': lesson({
  min: 24,
  learn: ['Trace how Project Amber features moved from preview to final between Java 12 and 17', 'Write switch expressions with arrows and `yield`, and text blocks with their indentation and escape rules', 'Model data with records and closed hierarchies with sealed types, and test them with pattern-matching `instanceof`', 'Read a helpful `NullPointerException` message and explain strong encapsulation of JDK internals', 'Use the smaller APIs: `Stream.toList`, `Collectors.teeing`, `String.indent`/`transform`/`formatted`, `HexFormat`, `mapMulti`', 'Explain why Java 17 became the modern baseline (Spring Boot 3, removed CMS and Nashorn, ZGC and Shenandoah in production)'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['syntax', 'Syntax', 'code', 'switch · text blocks · instanceof'], ['data', 'Data types', 'layers', 'records · sealed'], ['jvm', 'JVM', 'chip', 'helpful NPE · ZGC · encapsulation'], ['gone', 'Removed', 'x', 'CMS · Nashorn · RMI activation']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PREVIEW → FINAL', c: ['switch expressions   preview 12, 13 → final 14 (JEP 361)', 'text blocks          preview 13, 14 → final 15 (JEP 378)', 'records · instanceof patterns   preview 14, 15 → final 16 (JEP 395, 394)', 'sealed classes       preview 15, 16 → final 17 (JEP 409)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 12 to 17: the releases that changed how Java reads',
      p: ['Between March 2019 (Java 12) and September 2021 (Java 17), six releases delivered the first wave of **Project Amber**, the OpenJDK project for “right-sizing language ceremony”. Every feature went through one or two **preview** rounds first, usable only with `--enable-preview`, then became final. By 17, Java had expression switches, multi-line strings, data classes, closed type hierarchies and the first pattern matching.',
        'Java 17 (14 September 2021) is the LTS that collected all of it, and it became the **new baseline**: Spring Framework 6 and Spring Boot 3 require it, as do Jakarta EE 11 runtimes and many libraries. Code written for 17 looks very different from code written for 8. This lesson walks each feature, the version that finalised it, and the trap interviewers like to ask about.'],
      c: ['key', 'Java 17 is the minimum for Spring Boot 3; most features you call “modern Java” were final by 17.'], on: ['syntax', 'data', 'jvm'], dim: ['gone'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Java 12 (2019-03) · 13 · 14 · 15 · 16 · Java 17 LTS (2021-09-14)', m: ['12–17', 'LTS 17', 'huge'], v: 'Java 17' },
    { tag: 'CONCEPT', n: 'Switch expr', h: 'Switch expressions (final in 14): arrows, no fall-through, `yield`',
      p: ['JEP 361 made `switch` usable as an **expression**: `int hours = switch (day) { case SAT, SUN -> 0; default -> 8; };`. Arrow labels never fall through, one label can list several constants, and a block body returns its value with `yield`. A switch expression must be **exhaustive**: over an enum, covering every constant is enough (the compiler inserts a default that throws `MatchException`, `IncompatibleClassChangeError` before 21).',
        'Arrow labels also work in switch **statements**, so the old `break` bugs disappear even where you do not need a value. The classic colon form still exists and still falls through, and you cannot mix arrows and colons in one switch. `yield` is a context-sensitive keyword: it only means “return this value” inside a switch expression. Java 21 later extended switch to patterns and `null`.'],
      c: ['tip', 'Prefer arrow labels even in statements: no fall-through, no forgotten `break`.'], on: ['syntax'], o: { mem: { c: ['case SAT, SUN -> 0;', 'case WED -> { int half = 4; yield half; }', 'default -> 8;   →   MON=8 SAT=0 WED=4'], hl: [1] } }, note: 'int hours = switch (d) { case SAT, SUN -> 0; case WED -> { yield 4; } default -> 8; };', m: ['14', 'final', 'high'], v: 'Java 14: final' },
    { tag: 'CONCEPT', n: 'Text blocks', h: 'Text blocks (final in 15): multi-line strings with smart indentation',
      p: ['A text block starts with `"""` followed by a **line break** and ends with `"""`. JEP 378 defines **incidental whitespace**: the compiler finds the smallest indentation over all non-blank lines and the closing delimiter, and removes it, so the block can be indented with the code. Trailing spaces on each line are stripped. If the closing `"""` sits on its own line, the string ends with `\\n`; if it follows the last text, it does not.',
        'Two new escapes control the result: `\\<line-end>` joins the next line (no newline inserted), and `\\s` is a single space that survives trailing-space stripping. Ordinary escapes such as `\\t` and `\\"` work, and `"` needs no escaping. Java 15 also added `String.formatted(args)`, `stripIndent()` and `translateEscapes()`. Text blocks are compile-time constants: the result is an ordinary `String`.'],
      c: ['warn', 'Moving the closing `"""` left adds indentation to every line; moving it onto the last line removes the final newline.'], on: ['syntax'], o: { mem: { c: ['String json = """', '    {"release": 17}', '    """;   → "{\\"release\\": 17}\\n"', '"""one \\<nl>line\\s"""  → "one line " (9 chars)'], hl: [2, 3] } }, note: 'String json = """\n    {"release": 17, "lts": true}\n    """;', m: ['15', 'final', 'medium'], v: 'Java 15: final' },
    { tag: 'CONCEPT', n: 'Records', h: 'Records (final in 16): transparent carriers for immutable data',
      p: ['`record Rect(double w, double h) {}` declares a final class with private final fields `w` and `h`, a canonical constructor, accessors `w()` and `h()` (no `get` prefix), and `equals`, `hashCode` and `toString` based on all components: `Rect[w=2.0, h=3.0]`. A record cannot extend a class (it extends `java.lang.Record`) or declare instance fields, but it can implement interfaces and declare static members and methods.',
        'Validation goes in a **compact canonical constructor**, `Rect { if (w <= 0) throw … }`, which runs before the fields are assigned. Records are shallowly immutable: a `List` component is still mutable unless you copy it with `List.copyOf`. They serialize through the canonical constructor, which makes them safer than ordinary classes. Local records (inside a method) and records as map keys are common uses. Module M09 goes deeper.'],
      c: ['key', 'A record is data with identity-free equality; put invariants in the compact constructor and copy mutable components.'], on: ['data'], o: { mem: { c: ['record Rect(double w, double h)', 'new Rect(2, 3) → Rect[w=2.0, h=3.0]', 'new Rect(2, 3).equals(new Rect(2, 3)) → true', 'new Rect(0, 1) → IllegalArgumentException: bad size 0.0x1.0'], hl: [1, 3] } }, note: 'record Rect(double w, double h) { Rect { if (w <= 0 || h <= 0) throw new IllegalArgumentException(...); } }', m: ['16', 'final', 'high'], v: 'Java 16: final' },
    { tag: 'CONCEPT', n: 'instanceof', h: 'Pattern matching for `instanceof` (final in 16): test and bind in one step',
      p: ['`if (s instanceof Circle c) return Math.PI * c.r() * c.r();` replaces the test-then-cast pair. JEP 394 introduced the **type pattern** `Circle c`: if the test succeeds, `c` is bound to the cast value. Its scope follows **definite assignment**: it is in scope where the test is known to be true, so `if (!(o instanceof String s)) return; s.length();` works, and `o instanceof String s && s.isEmpty()` works, but `||` does not.',
        'This was the first pattern-matching feature; it laid the ground for record patterns and pattern switches in Java 21. Since 16 the pattern variable is not implicitly final, and `instanceof` with a pattern of the static type itself is an error in 16 (it is always true). In an `equals` method, `return o instanceof Point p && x == p.x && y == p.y;` is now the idiom.'],
      c: ['tip', 'Flow scoping means the binding exists only where the match is certain: after `!(o instanceof T t)) return;` it is usable.'], on: ['syntax', 'data'], f: [['syntax', 'data', 'good', 'instanceof Circle c']], o: { mem: { c: ['if (s instanceof Circle c) …        c in scope inside if', 's instanceof Rect r && r.w() == r.h()   r usable after &&', 's instanceof Rect r || r.w() > 0   → compile error'], hl: [1, 2] } }, note: 'public boolean equals(Object o) { return o instanceof Point p && x == p.x && y == p.y; }', m: ['16', 'final', 'high'], v: 'Java 16: final' },
    { tag: 'CONCEPT', n: 'Sealed types', h: 'Sealed classes and interfaces (final in 17): a closed list of subtypes',
      p: ['`sealed interface Shape permits Circle, Square, Rect {}` says exactly which types may implement `Shape`. Each permitted subtype must be `final`, `sealed` (with its own `permits`) or `non-sealed` (open again); records are implicitly final, so they fit perfectly. The permitted types must be in the same module, or the same package if unnamed. If they are in the same file, `permits` can be left out.',
        'Sealing tells the compiler the hierarchy is complete, which is what makes **exhaustive** pattern switches possible in Java 21: `switch (shape) { case Circle c -> …; case Square s -> …; case Rect r -> …; }` needs no `default`, and adding a fourth shape breaks compilation at every switch that forgot it. Reflection exposes it with `isSealed()` and `getPermittedSubclasses()`. Records plus sealed interfaces are Java’s algebraic data types.'],
      c: ['key', 'Sealed + records = algebraic data types; exhaustive switches then catch every missing case at compile time.'], on: ['data'], o: { mem: { c: ['sealed interface Shape permits Circle, Square, Rect', 'record Circle(double r) implements Shape   (implicitly final)', 'Shape.class.isSealed() → true, permitted = 3'], hl: [0] } }, note: 'sealed interface Shape permits Circle, Square, Rect {}   record Circle(double r) implements Shape {}', m: ['17', 'final', 'high'], v: 'Java 17: final' },
    { tag: 'THEORY', n: 'Helpful NPE', h: 'Helpful NullPointerExceptions (14, on by default in 15) say which reference was null',
      p: ['Before JEP 358 a `NullPointerException` in `a.b().c().d = 1` told you the line, nothing more. HotSpot now analyses the bytecode at the failing instruction and builds a message such as `Cannot invoke "String.length()" because "<local1>" is null`, or with `-g` debug info, `because "name" is null`, or `Cannot read field "c" because the return value of "A.b()" is null`.',
        'It was opt-in with `-XX:+ShowCodeDetailsInExceptionMessages` in 14 and became the default in 15. The message is computed lazily, only when `getMessage()` is called, so there is no cost on the happy path. It can expose local variable names in logs; the flag can turn it off. This is a HotSpot feature, so other JVMs (including the browser JVM used by this course) may print no message at all.'],
      c: ['tip', 'Compile with `-g` (Maven and Gradle do by default) to get variable names instead of `<local1>` in NPE messages.'], on: ['jvm'], o: { mem: { c: ['String s = null; s.length();', 'Java 8:  java.lang.NullPointerException', 'Java 15+: Cannot invoke "String.length()" because "s" is null'], hl: [2] } }, note: 'java.lang.NullPointerException: Cannot read field "c" because the return value of "A.b()" is null', m: ['14/15', 'final', 'medium'], v: 'Java 14' },
    { tag: 'THEORY', n: 'Encapsulation', h: 'Strong encapsulation: `--illegal-access=deny` in 16, no switch in 17',
      p: ['Java 9 hid JDK internals but allowed reflective access with a warning so that libraries had time to adapt. JEP 396 (Java 16) flipped the default to **deny**: `setAccessible(true)` on a private field of `java.lang.String` throws `InaccessibleObjectException`. JEP 403 (Java 17) removed the `--illegal-access` option altogether; only explicit `--add-opens module/package=target` grants access.',
        '`sun.misc.Unsafe` remained accessible through the `jdk.unsupported` module because too much depends on it, but its memory-access methods were deprecated for removal in 23 (JEP 471) and warn by default from 24 (JEP 498). The practical effect in 2021: upgrading to 17 forced upgrades of Lombok, Mockito, ByteBuddy, Kryo, older Spring and Groovy versions that reached into internals.'],
      c: ['warn', 'A library that “worked with warnings” on 11 can fail with `InaccessibleObjectException` on 17: upgrade it, or add a targeted `--add-opens`.'], on: ['jvm'], bad: ['gone'], o: { mem: { c: ['9–15: illegal reflective access → WARNING', '16: denied by default (JEP 396)', '17: --illegal-access removed (JEP 403); use --add-opens'], hl: [2] } }, note: 'java.lang.reflect.InaccessibleObjectException: Unable to make field private final byte[] java.lang.String.value accessible', m: ['16/17', 'final', 'breaking'], v: 'Java 17' },
    { tag: 'CONCEPT', n: 'New APIs', h: 'Small APIs from 12 to 17 that clean up everyday code',
      p: ['Java 12 added `Collectors.teeing(c1, c2, merger)` (two collectors in one pass), `String.indent(n)` and `String.transform(f)`, `Files.mismatch` and `CompactNumberFormat` (“1K”). Java 15 added `String.formatted`. Java 16 added **`Stream.toList()`**, which returns an unmodifiable list (unlike `Collectors.toList()`, whose list is mutable in practice), and `Stream.mapMulti` for one-to-many mapping without creating inner streams.',
        'Java 17 added `java.util.HexFormat` for hex encoding (`formatHex`, `parseHex`), the `RandomGenerator` interface with new algorithms (JEP 356), and context-specific deserialization filters (JEP 415). Java 16 also added Unix-domain socket channels (JEP 380) and `jpackage` (JEP 392) for native installers. Knowing `toList()` versus `collect(toList())` is a common interview detail.'],
      c: ['warn', '`stream.toList()` is unmodifiable and allows nulls; `collect(Collectors.toList())` is a mutable `ArrayList` in practice.'], on: ['syntax'], o: { mem: { c: ['Stream.of(5, 1, 4).sorted().toList() → [1, 4, 5] (unmodifiable)', 'teeing(counting(), summingInt(i -> i), (n, sum) -> sum + "/" + n) → 10/3', 'HexFormat.of().formatHex({1, 15, -1}) → 010fff'], hl: [0, 1] } }, note: '"java".transform(s -> s.toUpperCase() + "!") → JAVA!   ·   "%s-%d".formatted("v", 17) → v-17', m: ['12–17', 'final', 'medium'], v: 'Java 16' },
    { tag: 'THEORY', n: 'GC & runtime', h: 'ZGC and Shenandoah in production, CMS gone, a default CDS archive',
      p: ['Java 15 made **ZGC** (JEP 377) and **Shenandoah** (JEP 379) production features: both are concurrent compacting collectors with pause times in the low milliseconds regardless of heap size. Java 14 removed **CMS** (JEP 363), deprecated in 9, so `-XX:+UseConcMarkSweepGC` is ignored with a warning on 14 and stops the JVM from starting on 15+. G1 learned to return unused memory to the OS (JEP 346, 12) and to abort mixed collections early (JEP 344).',
        'Java 12 shipped a **default CDS archive** for JDK classes (JEP 341), cutting startup for every app, and Java 13 added dynamic archives (`-XX:ArchiveClassesAtExit`). Java 15 disabled **biased locking** (JEP 374, removed later), which changed uncontended `synchronized` costs slightly. Java 16 moved the JDK to Git and GitHub and introduced elastic Metaspace (JEP 387), which returns unused class metadata memory faster.'],
      c: ['warn', '`-XX:+UseConcMarkSweepGC` stops a Java 15+ JVM from starting: remove it from old launch scripts.'], on: ['jvm'], bad: ['gone'], o: { mem: { c: ['Java 14: CMS removed (JEP 363)', 'Java 15: ZGC + Shenandoah production (JEP 377, 379)', 'Java 12: default CDS archive; G1 returns memory'], hl: [1] } }, note: 'Unrecognized VM option \'UseConcMarkSweepGC\'   Error: Could not create the Java Virtual Machine.', m: ['12–16', 'final', 'medium'], v: 'Java 15' },
    { tag: 'CASE', n: 'Removed', h: 'What 12 to 17 removed or put on notice',
      p: ['Removed: **Nashorn** (15, JEP 372), the **CMS** collector (14), **RMI activation** (17, JEP 407), the experimental AOT compiler and Graal JIT (17, JEP 410; GraalVM continues outside the JDK), the Pack200 tools (14), and the Solaris and SPARC ports (15). Code that loads the `nashorn` script engine now gets `null` from `getEngineByName`.',
        'Deprecated for removal in 17: the **Security Manager** (JEP 411, permanently disabled in 24 by JEP 486) and the **Applet API** (JEP 398, removed in 26 by JEP 504). Java 16 also warned on synchronizing on value-based classes such as `Integer` (JEP 390), in preparation for Valhalla. A 17 upgrade is the moment to delete `System.setSecurityManager` code and any applet leftovers.'],
      c: ['tip', 'If your code calls `System.setSecurityManager`, plan its removal: it throws `UnsupportedOperationException` from Java 24.'], bad: ['gone'], o: { mem: { c: ['removed: Nashorn 15, CMS 14, RMI activation 17, AOT/Graal JIT 17', 'deprecated for removal: Security Manager 17 (disabled 24)', 'deprecated for removal: Applet API 17 (removed 26)'], hl: [1] } }, note: 'synchronized (Integer.valueOf(1)) { }   // Java 16+: javac warns about value-based class', m: ['14–17', 'removed', 'breaking'] },
    { tag: 'PROBLEM', n: 'Preview rules', h: 'Preview features: opt in per compile and per run, never in a library',
      p: ['A **preview feature** is complete and specified but may still change. It needs `--enable-preview` together with `--release N` (or `--source N`) at compile time, and `--enable-preview` again at run time. The class file is marked with a minor version of `0xFFFF`, so it runs **only on that exact feature release**: a class compiled with preview on 15 refuses to load on 16, even if the feature became final there.',
        'That is why previews are for experiments, not for code you ship as a library or deploy for years. Incubator modules (`jdk.incubator.*`, such as the Vector API) are different again: APIs, not language features, enabled with `--add-modules`. In interviews, “why didn’t you use records on Java 15?” is answered by this rule: preview class files are tied to one JDK.'],
      c: ['warn', 'A class compiled with `--enable-preview` on JDK N will not load on JDK N+1, even if the feature is final there.'], bad: ['syntax'], o: { mem: { c: ['javac --release 15 --enable-preview Main.java', 'java --enable-preview Main', 'JDK 16: UnsupportedClassVersionError (preview class from 15)'], hl: [2] } }, note: 'Main.class uses preview features of Java SE 15. (Use --enable-preview to allow loading of classes that contain preview features)', m: ['12+', 'preview', 'policy'] },
    { tag: 'TRADE-OFF', n: '17 as baseline', h: 'Why 17 became the version libraries target',
      p: ['Library authors picked 17 because it was the first LTS with records, sealed types, text blocks, switch expressions and strong encapsulation together. Spring Framework 6 (November 2022) set it as the minimum so it could use those features and the jakarta namespace freely, and Jakarta EE 11, Hibernate 7, JUnit 6 and many others followed. Oracle also moved its own JDK 17 to free NFTC terms for a period.',
        'For a team on 11, moving to 17 is mainly dependency work: upgrade libraries that relied on illegal reflective access, remove CMS flags and Nashorn use, and then start using the new syntax gradually (records for DTOs, text blocks for SQL and JSON in tests, switch expressions). Going straight to 21 or 25 is usually better than stopping at 17 today, but 17 is the floor almost everything assumes.'],
      c: ['key', 'Java 17 is the floor for modern frameworks; 21 and 25 are where new projects should start.'], on: ['syntax', 'data', 'jvm'], o: { mem: { c: ['Spring Framework 6 / Boot 3: Java 17+', 'Jakarta EE 11: Java 17+', 'new projects in 2026: start on 21 or 25'], hl: [0] } }, note: 'maven.compiler.release=17   →   Spring Boot 3.x, Hibernate 6/7, JUnit 6', m: ['17', 'LTS', 'high'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 12 to 17 in one table',
      p: ['Language: switch expressions (14), text blocks (15), records and pattern-matching `instanceof` (16), sealed types (17); each passed through one or two previews first. Runtime: helpful NPE messages (14/15), ZGC and Shenandoah ready for production (15), CMS and Nashorn gone, strong encapsulation enforced (16/17). APIs: `teeing`, `indent`, `transform`, `formatted`, `toList`, `mapMulti`, `HexFormat`.',
        'The traps to remember: switch expressions must be exhaustive and use `yield` in blocks, text block indentation is set by the least-indented line including the closing delimiter, records are only shallowly immutable, pattern variables follow flow scoping, and preview class files run only on the JDK that compiled them. Next lesson: Java 18 to 21, where virtual threads and pattern switches arrived.'],
      c: ['key', 'Records + sealed + patterns are one design: data types, a closed set of them, and code that takes them apart safely.'], on: ['syntax', 'data', 'jvm'], bad: ['gone'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'switch → text blocks → records + instanceof patterns → sealed → (21) pattern switch', m: ['12–17', 'LTS 17', 'huge'],
      table: [['Feature', 'Final in', 'Remember'], ['Switch expressions', '14 (JEP 361)', 'arrows, yield, exhaustive'], ['Helpful NPE', '14, default 15 (JEP 358)', 'HotSpot message, lazy'], ['Text blocks', '15 (JEP 378)', 'incidental whitespace, \\s, \\<nl>'], ['ZGC, Shenandoah', '15 production', 'low-pause collectors'], ['Records', '16 (JEP 395)', 'compact constructor, shallow immutability'], ['instanceof patterns', '16 (JEP 394)', 'flow scoping'], ['Stream.toList()', '16', 'unmodifiable'], ['Sealed classes', '17 (JEP 409)', 'final / sealed / non-sealed subtypes'], ['Strong encapsulation', '17 (JEP 403)', '--add-opens only']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.stream.*;

sealed interface Shape permits Circle, Square, Rect {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}
record Rect(double w, double h) implements Shape {
    Rect {                                            // compact canonical constructor
        if (w <= 0 || h <= 0) throw new IllegalArgumentException("bad size " + w + "x" + h);
    }
}

public class Main {
    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

    static double area(Shape s) {                     // Java 16: pattern matching for instanceof
        if (s instanceof Circle c) return Math.PI * c.r() * c.r();
        if (s instanceof Square sq) return sq.side() * sq.side();
        if (s instanceof Rect r && r.w() == r.h()) return r.w() * r.w();
        Rect r = (Rect) s;
        return r.w() * r.h();
    }

    public static void main(String[] args) {
        // Java 14: switch expressions
        StringJoiner week = new StringJoiner(" ");
        for (Day d : List.of(Day.MON, Day.SAT, Day.WED)) {
            int hours = switch (d) {
                case SAT, SUN -> 0;
                case WED -> {
                    int half = 4;
                    yield half;
                }
                default -> 8;
            };
            week.add(d + "=" + hours);
        }
        System.out.println(week);

        // Java 15: text blocks
        String json = """
            {
              "release": 17,
              "lts": true
            }
            """;
        System.out.print(json);
        System.out.println("""
            one \\
            line\\s""".length());

        // Java 16: records, Java 17: sealed
        List<Shape> shapes = List.of(new Circle(1), new Square(2), new Rect(2, 3), new Rect(3, 3));
        System.out.println(shapes.stream().map(s -> String.format("%.2f", area(s))).collect(Collectors.joining(" ")));
        System.out.println(new Rect(2, 3) + " " + new Rect(2, 3).equals(new Rect(2, 3)));
        try {
            new Rect(0, 1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(Shape.class.isSealed() + " " + Shape.class.getPermittedSubclasses().length);

        // Java 12–17 APIs
        List<Integer> nums = Stream.of(5, 1, 4).sorted().toList();            // 16
        String stats = nums.stream().collect(Collectors.teeing(                // 12
            Collectors.counting(), Collectors.summingInt(i -> i), (n, sum) -> sum + "/" + n));
        System.out.println(nums + " " + stats);
        System.out.print("a\\nb".indent(2));                                    // 12
        System.out.println("java".transform(s -> s.toUpperCase() + "!") + " " + "%s-%d".formatted("v", 17));
        System.out.println(HexFormat.of().formatHex(new byte[] {1, 15, -1}));   // 17
        List<Integer> flat = Stream.of(List.of(1, 2), List.of(3))
            .<Integer>mapMulti((l, sink) -> l.forEach(sink)).toList();         // 16
        System.out.println(flat);
    }
}`, out: `MON=8 SAT=0 WED=4
{
  "release": 17,
  "lts": true
}
9
3.14 4.00 6.00 9.00
Rect[w=2.0, h=3.0] true
bad size 0.0x1.0
true 3
[1, 4, 5] 10/3
  a
  b
JAVA! v-17
010fff
[1, 2, 3]` },
  quiz: [
    ['In which version did records become final?', ['Java 14', 'Java 16', 'Java 17'], 1, 'Records previewed in 14 and 15 and became final in 16 (JEP 395).'],
    ['A text block’s closing `"""` sits on its own line. How does the string end?', ['With a newline', 'With no newline', 'With the delimiter’s spaces'], 0, 'A closing delimiter on its own line means the last content line ends with \\n.'],
    ['Why can a class compiled with `--enable-preview` on JDK 15 not run on JDK 16?', ['Preview class files are tied to the exact feature release that compiled them', 'JDK 16 removed the feature', 'It needs a license'], 0, 'Preview class files carry minor version 0xFFFF and the compiling release number.'],
  ],
  cheat: ['Final: switch expressions 14 · text blocks 15 · records + instanceof patterns 16 · sealed 17 (each after 1–2 previews).', 'Switch expression: arrows, no fall-through, multiple labels, yield in blocks, must be exhaustive.', 'Text block: """ + newline; incidental indent set by least-indented line incl. closing """; \\s keeps a space, \\<nl> joins lines.', 'Record: final, private final fields, accessors x(), equals/hashCode/toString; compact constructor validates; shallow immutability.', 'Sealed: permits list; subtypes final / sealed / non-sealed; enables exhaustive switches (21).', 'Helpful NPE (14, default 15): Cannot invoke "X.m()" because "v" is null; compile with -g for names.', 'Removed: CMS 14, Nashorn 15, RMI activation + AOT/Graal 17; illegal access denied 16, flag gone 17.', 'APIs: teeing 12, indent/transform 12, formatted 15, Stream.toList 16 (unmodifiable), mapMulti 16, HexFormat 17.'],
}),
'java-18-21': lesson({
  min: 25,
  learn: ['Explain what “UTF-8 by default” (Java 18) changed and which code it broke', 'Describe virtual threads (final in 21): carriers, mounting, why blocking becomes cheap, and the pinning trap', 'Write pattern-matching switches with type patterns, record patterns, guards, `case null` and exhaustiveness over sealed types', 'Use sequenced collections: `getFirst`, `getLast`, `reversed`, `addFirst`, `putFirst`', 'Know the runtime changes: generational ZGC, the simple web server, finalization on its way out', 'Separate what 21 made final from what it only previewed (string templates, unnamed patterns, scoped values, structured concurrency)'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['vt', 'Virtual threads', 'bolt', 'Loom · JEP 444'], ['pat', 'Patterns', 'filter', 'switch · record patterns'], ['col', 'Collections', 'layers', 'SequencedCollection'], ['rt', 'Runtime', 'chip', 'UTF-8 · gen ZGC · jwebserver']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'JAVA 21 LTS · 19 SEPTEMBER 2023 · 15 JEPs', c: ['444 virtual threads   440 record patterns   441 switch patterns', '431 sequenced collections   439 generational ZGC', 'preview: 430 string templates · 443 unnamed · 445 instance main · 446 scoped values · 453 structured concurrency'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 18 to 21: the release that changed how Java does concurrency',
      p: ['Java 18 (March 2022), 19, 20 and **21 LTS (19 September 2023)** finished two multi-year projects. **Project Loom** delivered virtual threads, making the thread-per-request style scale to millions of concurrent tasks. **Project Amber** completed pattern matching: switch over types, deconstruction of records, and exhaustiveness checked against sealed hierarchies. Together they changed both how servers are written and how data is processed.',
        'Java 21 is the LTS most new services start from, and Spring Boot 3.2 turned virtual threads on with one property. It also shipped many previews (string templates, unnamed variables, scoped values, structured concurrency) that later releases finalised, changed or dropped. This lesson separates what became final in 18 to 21 from what was only a preview, because interviewers like to test that line.'],
      c: ['key', 'Java 21 = virtual threads + pattern matching, both final; the rest of its headline list was preview.'], on: ['vt', 'pat', 'col', 'rt'], o: { mem: { hl: [0, 1] } }, note: 'Java 18 (2022-03) · 19 (2022-09) · 20 (2023-03) · Java 21 LTS (2023-09-19)', m: ['18–21', 'LTS 21', 'huge'], v: 'Java 21' },
    { tag: 'CONCEPT', n: 'UTF-8 default', h: 'UTF-8 by default (Java 18): `new FileReader(file)` means the same on every OS',
      p: ['Before JEP 400, the default charset came from the operating system: UTF-8 on Linux and macOS, but Windows-1252 (or another code page) on Windows. Any API that took no charset, such as `new FileReader(f)`, `new String(bytes)`, `FileWriter`, or `PrintStream`, behaved differently per machine, and files written on one OS came back as mojibake on another.',
        'Since Java 18, `Charset.defaultCharset()` is **UTF-8** everywhere unless you pass `-Dfile.encoding=COMPAT`. Console I/O is the exception: `System.out` uses `stdout.encoding`, which still follows the terminal, so Windows consoles may need `chcp 65001`. The safe habit has not changed: always pass a charset explicitly (`StandardCharsets.UTF_8`) at I/O boundaries, which also documents intent.'],
      c: ['warn', 'Code that silently relied on Windows-1252 reads accented text wrongly after upgrading to 18+ on Windows.'], on: ['rt'], o: { mem: { c: ['Java 17 on Windows: defaultCharset() → windows-1252', 'Java 18+ everywhere: defaultCharset() → UTF-8', '-Dfile.encoding=COMPAT restores the old behaviour'], hl: [1] } }, note: 'System.out.println(Charset.defaultCharset());   // UTF-8 on Java 18+', m: ['18', 'final', 'medium'], v: 'Java 18' },
    { tag: 'CONCEPT', n: 'Java 18 extras', h: '`jwebserver`, `@snippet`, and finalization on notice',
      p: ['JEP 408 added a **simple web server**: `jwebserver -p 8000` serves the current directory over HTTP/1.1, and `SimpleFileServer.createFileServer(...)` does the same from code. It is for prototyping, testing and teaching, not production: no HTTPS, GET and HEAD only. JEP 413 added `@snippet` to Javadoc so code examples can be compiled and checked. JEP 416 reimplemented core reflection on method handles.',
        'JEP 421 **deprecated finalization for removal**: `finalize()` runs at an unpredictable time, maybe never, can resurrect objects and slows GC. The replacements are try-with-resources for deterministic cleanup and `java.lang.ref.Cleaner` as a safety net. Java 18 also added an Internet-address resolution SPI (JEP 418). Java 19 and 20 were mostly previews of Loom and Amber features.'],
      c: ['tip', '`jwebserver` is a one-line static file server for demos; it is not a production server.'], on: ['rt'], o: { mem: { c: ['$ jwebserver -p 8000   → serves ./ on http://127.0.0.1:8000/', 'finalize() → deprecated for removal (JEP 421)', 'use try-with-resources or Cleaner instead'], hl: [0] } }, note: 'HttpServer s = SimpleFileServer.createFileServer(new InetSocketAddress(8000), Path.of("/tmp"), OutputLevel.INFO);', m: ['18', 'final', 'low'], v: 'Java 18' },
    { tag: 'THEORY', n: 'Virtual threads', h: 'Virtual threads (final in 21): cheap threads mounted on a few carriers',
      p: ['A platform thread is a thin wrapper over an OS thread: about 1 MB of reserved stack, kernel scheduling, and practical limits in the thousands. A **virtual thread** (JEP 444, preview in 19 and 20) is a `java.lang.Thread` managed by the JVM. Its stack lives on the heap as chunks, it costs a few hundred bytes when idle, and millions can exist. The JVM runs it by **mounting** it on a **carrier**, a platform thread in a `ForkJoinPool` sized to the CPU count.',
        'When a virtual thread blocks in JDK code (socket read, `Thread.sleep`, `BlockingQueue.take`, `Lock`), the JVM **unmounts** it, saving its stack, and the carrier runs another virtual thread. When the I/O is ready, it is mounted again, possibly on a different carrier. So blocking code that is simple to read gets the scalability of async code, without callbacks or reactive types.'],
      c: ['key', 'Virtual threads make blocking cheap; they do not make CPU work faster.'], on: ['vt'], f: [['vt', 'rt', 'good', 'mount on carrier']], o: { mem: { c: ['platform thread: 1 OS thread, ~1 MB stack, thousands max', 'virtual thread: heap-allocated stack chunks, millions possible', 'blocking call → unmount → carrier runs another virtual thread'], hl: [2] } }, note: 'Thread.ofVirtual().start(task)   ·   Executors.newVirtualThreadPerTaskExecutor()', m: ['21', 'final', 'huge'], v: 'Java 21: final' },
    { tag: 'CONCEPT', n: 'Using them', h: 'Use one virtual thread per task, never a pool of them',
      p: ['`Executors.newVirtualThreadPerTaskExecutor()` starts a new virtual thread for every submitted task; since Java 19 `ExecutorService` is `AutoCloseable`, so `try (var ex = …) { … }` waits for all tasks at the end. `Thread.ofVirtual().name("worker-1").start(r)` and `Thread.startVirtualThread(r)` create one directly. `Thread.currentThread().isVirtual()` tells them apart. Virtual threads are always daemon threads and have a fixed normal priority.',
        'Do not pool virtual threads: pooling exists to limit an expensive resource, and these are cheap. Limit the real scarce resource instead, for example with a `Semaphore` around database calls. In Spring Boot 3.2+, `spring.threads.virtual.enabled=true` runs request handling, `@Async` and schedulers on virtual threads. Thread-locals still work, but with millions of threads they multiply memory; scoped values (final in 25) are the replacement.'],
      c: ['tip', 'To cap concurrency against a database, use a `Semaphore`, not a fixed pool of virtual threads.'], on: ['vt'], o: { mem: { c: ['try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {', '    10_000 × submit(() -> { sleep(10 ms); return i; })', '}   // close() waits; sum 49995000 in ~tens of ms'], hl: [1] } }, note: 'spring.threads.virtual.enabled=true   # Spring Boot 3.2+: Tomcat, @Async, schedulers on virtual threads', m: ['21', 'final', 'high'], v: 'Java 21: final' },
    { tag: 'CONCEPT', n: 'Pattern switch', h: 'Pattern matching for switch (final in 21): types, guards, `null`',
      p: ['JEP 441 (previews from 17 to 20) lets `case` labels be **patterns**: `case Integer i -> …`, `case String s when s.isBlank() -> …`. The `when` clause is a **guard**. A switch may handle `null` explicitly with `case null`, otherwise it throws `NullPointerException` as before. Pattern switches over `Object` need a `default` or a total pattern, and the cases are tested **top to bottom**.',
        'The compiler checks **dominance**: `case Integer i` before `case Integer i when i > 100` is an error, because the second can never match. Over a sealed type, listing every permitted subtype is exhaustive with no `default`, and adding a subtype later breaks every switch that misses it, which is the point. Enum constants can be mixed with patterns, and qualified enum names work in labels since 21.'],
      c: ['warn', 'Order matters: guarded and more specific cases go first, or javac reports a dominated label.'], on: ['pat'], o: { mem: { c: ['case null -> "null!"', 'case Integer i when i > 100 -> "big int " + i', 'case Integer i -> "int " + i', 'default -> "other " + o.getClass().getSimpleName()'], hl: [1, 2] } }, note: 'return switch (o) { case null -> …; case Integer i when i > 100 -> …; case Integer i -> …; default -> …; };', m: ['21', 'final', 'high'], v: 'Java 21: final' },
    { tag: 'CONCEPT', n: 'Record patterns', h: 'Record patterns (final in 21): take a record apart in the match',
      p: ['JEP 440 (previews in 19 and 20) lets a pattern **deconstruct** a record: `case Point(int x, int y) when x == y -> …` matches a `Point` and binds its components through the accessors. Patterns nest, so `case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> Math.abs(x2 - x1)` reaches two levels down in one line. `var` infers the component type. They work in `instanceof` too: `if (o instanceof Point(int x, int y))`.',
        'Record patterns check exhaustiveness through the components: a switch over a sealed `Shape` with one record pattern per subtype needs no `default`. A `null` record never matches, but a `null` component does match `var x` or a pattern of the component’s declared type. Java 21 dropped the preview’s record patterns in enhanced `for` loops. Java 22 then added unnamed patterns, `case Circle(_, int r)`, for components you do not need.'],
      c: ['key', 'Sealed types + records + record patterns = data-oriented programming: closed data, total functions over it.'], on: ['pat'], f: [['pat', 'col', 'good', 'deconstruct']], o: { mem: { c: ['case Circle(Point c, int r) -> 2 * r', 'case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> |x2 − x1|', 'widths of circle, rect, tri → [10, 6, 4]'], hl: [1] } }, note: 'if (o instanceof Point(int x, int y) && x == y) …   // Java 21', m: ['21', 'final', 'high'], v: 'Java 21: final' },
    { tag: 'CONCEPT', n: 'Sequenced', h: 'Sequenced collections (21): one interface for “has a first and a last”',
      p: ['Getting the last element used to be `list.get(list.size() - 1)`, `deque.getLast()`, `sortedSet.last()` or an iterator loop for a `LinkedHashSet`. JEP 431 added three interfaces: `SequencedCollection` (`getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast`, `reversed()`), `SequencedSet` and `SequencedMap` (`firstEntry`, `lastEntry`, `putFirst`, `putLast`, `pollFirstEntry`, `sequencedKeySet()`, `reversed()`).',
        '`List`, `Deque`, `LinkedHashSet`, `SortedSet`, `LinkedHashMap` and `SortedMap` were retrofitted. `reversed()` is a **view**, not a copy, so writes through it affect the original. Unmodifiable lists throw on `addFirst`, and sorted collections throw on `addFirst`/`putFirst` because the order is defined by the comparator. Adding `getFirst` to `List` briefly clashed with Kotlin’s extension of the same name.'],
      c: ['tip', '`list.reversed()` is a live view; copy it (`new ArrayList<>(list.reversed())`) if you need an independent list.'], on: ['col'], o: { mem: { c: ['versions.addFirst("11"); addLast("21") → getFirst 11, getLast 21', 'lts.putFirst("8", 2014) → firstEntry 8=2014', 'lts.sequencedKeySet().reversed() → [21, 17, 11, 8]'], hl: [0, 2] } }, note: 'list.getLast()  instead of  list.get(list.size() - 1)', m: ['21', 'final', 'medium'], v: 'Java 21' },
    { tag: 'THEORY', n: 'Gen ZGC', h: 'Generational ZGC (21) and the end of non-generational modes',
      p: ['ZGC’s first design collected the whole heap every cycle. Most objects die young, so that wasted work and needed headroom. JEP 439 (Java 21) added a **generational** mode, enabled with `-XX:+UseZGC -XX:+ZGenerational`: young objects are collected often and cheaply, old ones rarely, keeping ZGC’s sub-millisecond pauses with less CPU and memory overhead.',
        'Java 23 made generational the default (JEP 474), and Java 24 removed the non-generational mode (JEP 490). G1 is still the default collector in 21. The other runtime items: JEP 451 prepared to disallow **dynamically loaded agents** (a warning when a tool attaches an agent at run time without `-XX:+EnableDynamicAgentLoading`), and the 32-bit Windows x86 port was deprecated (removed in 24).'],
      c: ['tip', 'On 21 add `-XX:+ZGenerational` with ZGC; from 23 it is the default, from 24 the only mode.'], on: ['rt'], o: { mem: { c: ['21: -XX:+UseZGC -XX:+ZGenerational (opt in)', '23: generational by default (JEP 474)', '24: non-generational removed (JEP 490)'], hl: [0] } }, note: 'java -XX:+UseZGC -XX:+ZGenerational -Xmx16g -jar service.jar', m: ['21', 'final', 'medium'], v: 'Java 21' },
    { tag: 'CONCEPT', n: '21 previews', h: 'What Java 21 only previewed, and where each ended up',
      p: ['Java 21 previewed **unnamed patterns and variables** (`_`, JEP 443, final in 22), **unnamed classes and instance main methods** (JEP 445, which became compact source files, final in 25), **scoped values** (JEP 446, final in 25), **structured concurrency** (JEP 453, still preview in 27), and **string templates** (JEP 430, `STR."Hello \\{name}"`), which were withdrawn in 23 after a second preview.',
        'Small final APIs in 21: `Math.clamp`, `StringBuilder.repeat`, `String.indexOf(ch, from, to)`, `String.splitWithDelimiters`, `Character.isEmoji`, and the Key Encapsulation Mechanism API (JEP 452). Java 20 and 19 contained nothing final of note beyond those previews. When someone says “we use string templates from Java 21”, the right follow-up is that they never left preview.'],
      c: ['warn', 'String templates were a preview in 21 and 22 and were removed in 23: code using `STR."…"` does not compile today.'], dim: ['col'], on: ['pat'], o: { mem: { c: ['443 unnamed _ → final 22', '445 instance main → compact source files, final 25', '446 scoped values → final 25 · 453 structured concurrency → preview in 27', '430 string templates → withdrawn in 23'], hl: [3] } }, note: 'Math.clamp(150, 0, 100) → 100   ·   new StringBuilder().repeat("ab", 3) → ababab', m: ['21', 'preview', 'mixed'], v: 'Java 21 preview' },
    { tag: 'PROBLEM', n: 'Pinning', h: 'Pinning: when a virtual thread cannot let go of its carrier',
      p: ['A virtual thread is **pinned** when it blocks while the JVM cannot unmount it. On Java 21 that happens inside a `synchronized` block or method and during native calls. A pinned virtual thread holds its carrier for the whole blocking call, so a service whose JDBC driver blocks inside `synchronized` can stall with only as many in-flight requests as there are CPU cores, while thousands wait.',
        'The Java 21 workarounds were to replace `synchronized` around blocking calls with `ReentrantLock`, upgrade drivers that had done so, and find offenders with `-Djdk.tracePinnedThreads=full` or the JFR event `jdk.VirtualThreadPinned`. Java 24 (JEP 491) fixed the main cause: virtual threads can now block inside `synchronized` and still unmount. Native frames (JNI, some class initialisation) still pin.'],
      c: ['warn', 'On Java 21, blocking I/O inside `synchronized` pins the carrier; on 24+ it no longer does.'], bad: ['vt'], o: { mem: { c: ['21: synchronized { socket.read() } → carrier pinned', 'fix on 21: ReentrantLock, or upgrade the driver', '24+: JEP 491 lets synchronized unmount'], hl: [0] } }, note: 'java -Djdk.tracePinnedThreads=full …   // Java 21–23: prints the stack of each pinned blocking call', m: ['21→24', 'fixed 24', 'risk'], v: 'Java 21' },
    { tag: 'TRADE-OFF', n: 'When to use', h: 'Virtual threads versus reactive code versus a thread pool',
      p: ['Virtual threads win for **I/O-bound, high-concurrency** work: request handlers that call databases and other services, fan-out to many HTTP calls, message consumers. You keep simple blocking code, stack traces, debuggers and `try/catch`, and you get throughput comparable to reactive code. Reactive libraries (Reactor, RxJava) still help with streaming, backpressure and event composition, but are no longer needed just to avoid blocking threads.',
        'They do not help **CPU-bound** work: the number of carriers equals the cores, so a parallel computation should still use a bounded pool or parallel streams. Watch for libraries that pool threads assuming they are scarce, heavy `ThreadLocal` caches, and pinning on 21 to 23. Downstream limits (connection pools, rate limits) become the real bottleneck and need explicit caps such as semaphores.'],
      c: ['key', 'I/O-bound and many tasks → virtual threads; CPU-bound → a bounded pool sized to the cores.'], on: ['vt'], o: { mem: { c: ['I/O-bound fan-out: virtual threads', 'CPU-bound: ForkJoinPool / fixed pool ≈ cores', 'streams with backpressure: reactive'], hl: [0] } }, note: 'Semaphore db = new Semaphore(20);   // cap the real resource, not the threads', m: ['21', 'final', 'high'] },
    { tag: 'CASE', n: 'Upgrade 17 → 21', h: 'What a 17 → 21 upgrade usually involves',
      p: ['Most code compiles unchanged. The checklist: test on Windows for the UTF-8 default (files and `new String(bytes)` without a charset), check agents attached dynamically (APM tools now warn unless `-XX:+EnableDynamicAgentLoading`), replace `finalize()`, and update libraries that use `synchronized` around blocking calls if you plan to enable virtual threads. Builds move to `--release 21`.',
        'Then adopt features gradually: pattern switches in place of `instanceof` chains and visitors, record patterns for DTO mapping, `getFirst`/`getLast`, generational ZGC for latency-sensitive services, and virtual threads behind a feature flag with load tests. Spring Boot 3.2+ and Quarkus support virtual threads directly; Jakarta EE 11 added virtual-thread support to its concurrency spec.'],
      c: ['tip', 'Turn on virtual threads behind a flag and load-test: pinning and pool limits show up only under concurrency.'], on: ['vt', 'pat', 'col', 'rt'], o: { mem: { c: ['--release 21; check UTF-8 on Windows', 'agents: -XX:+EnableDynamicAgentLoading or -javaagent', 'adopt: pattern switch, record patterns, getLast, virtual threads'], hl: [2] } }, note: 'maven.compiler.release=21   spring.threads.virtual.enabled=true   -XX:+UseZGC -XX:+ZGenerational', m: ['21', 'LTS', 'high'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 18 to 21 in one table',
      p: ['Final in this range: UTF-8 by default, the simple web server and `@snippet` (18); virtual threads, record patterns, pattern matching for switch, sequenced collections and generational ZGC (21). Previews in 21 that matured later: unnamed variables (22), compact source files and scoped values (25); structured concurrency is still preview in 27, and string templates were withdrawn.',
        'Traps: blocking in `synchronized` pinned virtual threads until 24; do not pool virtual threads; pattern-switch cases are ordered and checked for dominance; `reversed()` is a view; string templates no longer exist. Next lesson: Java 22 to 25, the road to the next LTS, with gatherers, the FFM API, compact source files, scoped values and compact object headers.'],
      c: ['key', 'Virtual threads change how servers scale; pattern matching changes how data is processed. Both are final in 21.'], on: ['vt', 'pat', 'col', 'rt'], o: { mem: { hl: [0, 1, 2] } }, note: 'UTF-8 · jwebserver · virtual threads · switch patterns · record patterns · getFirst/getLast · gen ZGC', m: ['18–21', 'LTS 21', 'huge'],
      table: [['Feature', 'Version', 'Remember'], ['UTF-8 default (JEP 400)', '18', 'console still uses stdout.encoding'], ['jwebserver (JEP 408)', '18', 'static files, dev only'], ['Finalization deprecated (JEP 421)', '18', 'use try-with-resources / Cleaner'], ['Virtual threads (JEP 444)', '21 (preview 19, 20)', 'one per task; pinning until 24'], ['Record patterns (JEP 440)', '21', 'nested deconstruction'], ['Switch patterns (JEP 441)', '21', 'guards, case null, dominance'], ['Sequenced collections (JEP 431)', '21', 'reversed() is a view'], ['Generational ZGC (JEP 439)', '21 opt-in, 23 default', '-XX:+ZGenerational'], ['String templates (JEP 430)', 'preview 21–22', 'withdrawn in 23']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.nio.charset.Charset;
import java.util.*;

sealed interface Shape permits Circle, Rect, Tri {}
record Point(int x, int y) {}
record Circle(Point c, int r) implements Shape {}
record Rect(Point topLeft, Point bottomRight) implements Shape {}
record Tri(Point a, Point b, Point c) implements Shape {}

public class Main {
    static String describe(Object o) {                 // Java 21: pattern matching for switch
        return switch (o) {
            case null -> "null!";
            case Integer i when i > 100 -> "big int " + i;
            case Integer i -> "int " + i;
            case String s when s.isBlank() -> "blank string";
            case String s -> "string of " + s.length();
            case Point(int x, int y) when x == y -> "diagonal point " + x;   // record pattern + guard
            case Point(var x, var y) -> "point " + x + "," + y;
            default -> "other " + o.getClass().getSimpleName();
        };
    }

    static int width(Shape s) {                         // exhaustive over a sealed type: no default
        return switch (s) {
            case Circle(Point c, int r) -> 2 * r;
            case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> Math.abs(x2 - x1);
            case Tri(Point a, Point b, Point c) ->
                Math.max(a.x(), Math.max(b.x(), c.x())) - Math.min(a.x(), Math.min(b.x(), c.x()));
        };
    }

    public static void main(String[] args) {
        // Java 18: UTF-8 by default
        System.out.println(Charset.defaultCharset());

        for (Object o : new Object[] {7, 512, "  ", "virtual", new Point(3, 3), new Point(1, 2), 2.5, null})
            System.out.println(describe(o));
        List<Shape> shapes = List.of(new Circle(new Point(0, 0), 5), new Rect(new Point(1, 1), new Point(7, 4)),
            new Tri(new Point(0, 0), new Point(4, 0), new Point(2, 9)));
        System.out.println(shapes.stream().map(Main::width).toList());

        // Java 21: sequenced collections
        List<String> versions = new ArrayList<>(List.of("17", "18", "19", "20"));
        versions.addLast("21");
        versions.addFirst("11");
        System.out.println(versions.getFirst() + " " + versions.getLast() + " " + versions.reversed());
        LinkedHashMap<String, Integer> lts = new LinkedHashMap<>();
        lts.put("11", 2018);
        lts.put("17", 2021);
        lts.put("21", 2023);
        lts.putFirst("8", 2014);
        System.out.println(lts.firstEntry() + " " + lts.lastEntry() + " " + lts.sequencedKeySet().reversed());
        SequencedSet<Integer> set = new LinkedHashSet<>(List.of(3, 1, 2));
        System.out.println(set.reversed() + " " + new TreeSet<>(set).getFirst());

        // Java 21: small APIs
        System.out.println(Math.clamp(150, 0, 100) + " " + new StringBuilder().repeat("ab", 3) + " "
            + Arrays.toString("a1b22c".splitWithDelimiters("\\\\d+", 0)));
    }
}`, out: `UTF-8
int 7
big int 512
blank string
string of 7
diagonal point 3
point 1,2
other Double
null!
[10, 6, 4]
11 21 [21, 20, 19, 18, 17, 11]
8=2014 21=2023 [21, 17, 11, 8]
[2, 1, 3] 1
100 ababab [a, 1, b, 22, c]` },
  codes: [
    { title: 'JAVA', name: 'VirtualThreads.java', local: 'virtual threads need a real JDK 21+: the browser JVM runs every thread on one browser thread', note: 'Ten thousand tasks that each block for 10 ms finish in a fraction of a second, because a blocked virtual thread releases its carrier.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {   // close() waits for all tasks
            List<Future<Integer>> fs = IntStream.range(0, 10_000)
                .mapToObj(i -> ex.submit(() -> {
                    Thread.sleep(Duration.ofMillis(10));    // parks the virtual thread, frees the carrier
                    return i;
                }))
                .toList();
            long sum = 0;
            for (Future<Integer> f : fs) sum += f.get();
            System.out.println("10000 tasks, sum " + sum);
        }
        Thread t = Thread.ofVirtual().name("worker-1").start(() ->
            System.out.println(Thread.currentThread().getName() + " virtual=" + Thread.currentThread().isVirtual()));
        t.join();
        System.out.println("main virtual=" + Thread.currentThread().isVirtual());
    }
}`, out: `10000 tasks, sum 49995000
worker-1 virtual=true
main virtual=false` },
  ],
  quiz: [
    ['What happens when a virtual thread blocks on a socket read (outside synchronized)?', ['It blocks its OS thread', 'It unmounts and the carrier runs another virtual thread', 'It throws an exception'], 1, 'Blocking in JDK code parks the virtual thread and frees the carrier.'],
    ['Which Java 21 preview was later withdrawn?', ['Record patterns', 'String templates', 'Scoped values'], 1, 'String templates (JEP 430) previewed in 21 and 22 and were removed in 23.'],
    ['What does `list.reversed()` return?', ['A reversed copy', 'A reversed view backed by the list', 'Nothing; it reverses in place'], 1, 'Sequenced collections return views; changes write through.'],
  ],
  cheat: ['18: UTF-8 default (JEP 400), jwebserver (408), @snippet (413), finalization deprecated for removal (421).', '21 LTS final: virtual threads (444), record patterns (440), switch patterns (441), sequenced collections (431), generational ZGC (439).', 'Virtual thread: JVM-managed Thread, mounts on carrier ForkJoinPool; blocking unmounts; one per task, never pooled.', 'Pinning: blocking inside synchronized or native on 21–23 holds the carrier; JEP 491 fixed synchronized in 24.', 'Pattern switch: case Type t when guard -> …; case null; ordered, dominance-checked; sealed = exhaustive without default.', 'Record pattern: case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> …; also in instanceof.', 'SequencedCollection: getFirst/getLast/addFirst/addLast/removeFirst/reversed(); SequencedMap: firstEntry/putFirst/sequencedKeySet.', '21 previews: unnamed _ (final 22), instance main (final 25), scoped values (final 25), structured concurrency (preview in 27), string templates (withdrawn 23).'],
}),
'java-22-25': lesson({
  min: 26,
  learn: ['Place the Java 22 to 25 features on their path from preview to final, and name what Java 25 LTS made permanent', 'Use unnamed variables `_`, stream gatherers, flexible constructor bodies, module imports and compact source files', 'Explain scoped values and why they replace `ThreadLocal` for virtual threads', 'Describe the FFM API (`Arena`, `MemorySegment`, `Linker`) as the replacement for JNI and `Unsafe` memory access', 'Explain the runtime work: AOT cache (Project Leyden), compact object headers, generational Shenandoah, pinning fixed in 24', 'Know what is still preview or incubator in 25, and what 22 to 25 removed or disabled'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['lang', 'Language', 'code', '_ · flexible ctors · imports · main'], ['lib', 'Libraries', 'layers', 'gatherers · FFM · class-file · scoped'], ['rt', 'Runtime', 'chip', 'AOT cache · compact headers'], ['gone', 'Removed / disabled', 'x', 'SecurityManager · x86-32 · Unsafe']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ROAD TO THE NEXT LTS', c: ['22 (2024-03)  unnamed _ · FFM API · multi-file launch', '23 (2024-09)  Markdown doc comments · ZGC generational by default', '24 (2025-03)  gatherers · class-file API · AOT cache · no pinning in synchronized', '25 LTS (2025-09-16)  scoped values · module imports · compact source files · flexible ctors · compact headers'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 22 to 25: four releases that finished the preview backlog',
      p: ['Java 21 left a long list of previews. Java 22 (March 2024), 23 (September 2024), 24 (March 2025) and **25 LTS (16 September 2025)** finalised most of them and added runtime work from **Project Leyden** (startup) and **Project Lilliput** (smaller objects). Java 24 alone had 24 JEPs, the most since the six-month cadence began; Java 25 had 18.',
        'For an interview, the useful split is: what a Java 25 developer can write without flags (unnamed variables, gatherers, FFM, flexible constructor bodies, module imports, compact source files, scoped values), what the runtime does better without code changes (AOT cache, compact headers, no pinning in `synchronized`), and what is still preview (structured concurrency, primitive patterns, stable values, PEM). This lesson covers each.'],
      c: ['key', 'Java 25 is the LTS where most of the 21-era previews became final.'], on: ['lang', 'lib', 'rt'], dim: ['gone'], o: { mem: { hl: [0, 1, 2, 3] } }, note: '22 (12 JEPs) · 23 (12) · 24 (24) · 25 LTS (18)', m: ['22–25', 'LTS 25', 'huge'], v: 'Java 25' },
    { tag: 'CONCEPT', n: 'Unnamed _', h: 'Unnamed variables and patterns (final in 22): say “I don’t need this”',
      p: ['JEP 456 made `_` a real feature: an **unnamed variable** can be declared but never read. Use it where a name is required but useless: `for (Order _ : orders) count++;`, `catch (NumberFormatException _)`, `map.forEach((_, v) -> …)`, try-with-resources you only need for its side effect, or the unused result of a `var _ = queue.poll()`. Several `_` can appear in one scope because none of them is ever bound.',
        'An **unnamed pattern** skips record components: `o instanceof Order(_, _, int c)` or `case Circle(_, int r) ->`. That keeps nested record patterns readable and tells the reader which parts matter. `_` was a legal identifier up to Java 8, a warning in 8, and an error from 9, which is what freed it for this meaning.'],
      c: ['tip', 'Use `_` for deliberately ignored values: it documents intent and silences “unused variable” warnings.'], on: ['lang'], o: { mem: { c: ['for (Order _ : orders) count++;', 'catch (NumberFormatException _) { … }', 'o instanceof Order(_, _, int c) && c >= 1000'], hl: [2] } }, note: 'orders.forEach(_ -> count.incrementAndGet());   case Point(var x, _) -> x;', m: ['22', 'final', 'medium'], v: 'Java 22: final' },
    { tag: 'CONCEPT', n: 'FFM API', h: 'The Foreign Function & Memory API (final in 22): JNI without C glue',
      p: ['JNI needs hand-written C wrappers, header generation and a native build per platform. **Project Panama**’s FFM API (JEP 454) does it from Java: an `Arena` owns off-heap memory with a clear lifetime, a `MemorySegment` is a bounds-checked view of that memory, `ValueLayout`s describe C types, and `Linker.nativeLinker().downcallHandle(...)` turns a C function such as `strlen` into a `MethodHandle`. `jextract` generates bindings from C headers.',
        'Closing an `Arena` frees its memory at once, and any later access throws `IllegalStateException` instead of crashing the JVM. Calling native code is a **restricted** operation: it prints a warning unless you grant `--enable-native-access=ALL-UNNAMED`, and Java 24 (JEP 472) started warning about JNI the same way. FFM is also the supported replacement for `sun.misc.Unsafe` memory access, deprecated for removal in 23 (JEP 471).'],
      c: ['key', 'Arenas give off-heap memory a scope: freed deterministically, and use-after-free is an exception, not a crash.'], on: ['lib'], o: { mem: { c: ['try (Arena arena = Arena.ofConfined()) {', '    seg = arena.allocate(JAVA_INT, 5);   // 20 bytes off-heap', '}   // freed here; later access → IllegalStateException'], hl: [2] } }, note: 'MethodHandle strlen = linker.downcallHandle(linker.defaultLookup().find("strlen").orElseThrow(), FunctionDescriptor.of(JAVA_LONG, ADDRESS));', m: ['22', 'final', 'medium'], v: 'Java 22: final' },
    { tag: 'CONCEPT', n: 'Gatherers', h: 'Stream gatherers (final in 24): custom intermediate operations',
      p: ['Collectors let you write any terminal operation; intermediate operations were a fixed set until JEP 485. `stream.gather(gatherer)` plugs in a stateful step: the built-ins are `Gatherers.windowFixed(n)`, `windowSliding(n)`, `fold`, `scan` and `mapConcurrent(max, f)`, which runs a function on virtual threads with bounded concurrency while keeping encounter order.',
        'A custom gatherer has an initializer (state), an integrator that receives each element and pushes results downstream, an optional combiner for parallel streams and a finisher. That makes operations like “distinct by key”, “batch by size”, “take until inclusive” or “running average” one reusable object instead of a loop. Gatherers previewed in 22 and 23; module M15 covers them in depth.'],
      c: ['tip', '`mapConcurrent(16, this::fetch)` is the virtual-thread way to call a slow API for each element with a cap of 16 in flight.'], on: ['lib'], o: { mem: { c: ['ids.gather(windowFixed(2)) → [[o1, o2], [o3, o4], [o5]]', 'cents.gather(scan(() -> 0, Integer::sum)) → [1200, 1500, 6000, 6800, 7799]'], hl: [0, 1] } }, note: 'orders.stream().map(Order::id).gather(Gatherers.windowFixed(2)).toList()', m: ['24', 'final', 'high'], v: 'Java 24: final' },
    { tag: 'CONCEPT', n: 'Class-File API', h: 'The Class-File API (final in 24): the JDK’s own bytecode library',
      p: ['Frameworks generate and transform bytecode constantly: Spring and Hibernate proxies, Mockito mocks, agents for APM tools, Lombok. They used ASM, ByteBuddy or Javassist, and the JDK itself bundled a copy of ASM. Each new Java release changed the class-file format, so every library had to catch up before users could upgrade. JEP 484 added `java.lang.classfile`, a standard API to parse, generate and transform class files.',
        'It is built on immutable models (`ClassModel`, `MethodModel`) and builders, and it always supports the current JDK’s class-file version. The JDK migrated its internal uses from ASM to it. Most developers never call it directly, but it is why upgrades should get smoother: libraries that move to it stop lagging behind new releases. It previewed in 22 and 23.'],
      c: ['tip', 'The Class-File API is for library authors; its benefit for applications is faster upgrades of frameworks.'], on: ['lib'], o: { mem: { c: ['ClassFile.of().parse(bytes) → ClassModel', 'ClassFile.of().build(desc, cb -> cb.withMethod(…))', 'JDK internals: ASM → java.lang.classfile'], hl: [0] } }, note: 'ClassModel cm = ClassFile.of().parse(Path.of("Main.class")); cm.methods().forEach(m -> IO.println(m.methodName()));', m: ['24', 'final', 'low'], v: 'Java 24: final' },
    { tag: 'CONCEPT', n: 'Launch & docs', h: 'Multi-file source launch (22) and Markdown doc comments (23)',
      p: ['Java 11 could run one source file with `java Main.java`. JEP 458 (Java 22) lets that file use other source files in the same directory tree: `java Main.java` compiles referenced classes on demand, and `--class-path` adds library jars. A small program can grow from one file to several without introducing Maven or Gradle, which matters for scripts, teaching and quick tools.',
        'JEP 467 (Java 23) allows Javadoc comments written in **Markdown** with `///` line comments: headings, lists, code fences and links like `[java.util.List]` instead of `<p>`, `<ul>` and `{@link}`. Java 23 also made generational ZGC the default (JEP 474) and deprecated `Unsafe`’s memory-access methods for removal (JEP 471). The 23 previews were module imports, flexible constructor bodies, primitive patterns and the third round of implicit classes.'],
      c: ['tip', '`///` Markdown Javadoc (23+) renders the same as HTML Javadoc and is much easier to write.'], on: ['lang'], o: { mem: { c: ['$ java Main.java   (Main uses Order.java, Util.java: compiled on demand, 22)', '/// Returns the **sum** of `a` and `b`.', '/// @param a the first value'], hl: [0] } }, note: '/// Returns orders over the limit, see [Order#cents()].', m: ['22/23', 'final', 'low'], v: 'Java 22' },
    { tag: 'CONCEPT', n: 'Flexible ctors', h: 'Flexible constructor bodies (final in 25): code before `super(...)`',
      p: ['Until Java 25 the first statement of a constructor had to be `super(...)` or `this(...)`. Validating an argument or computing a value for the superclass meant a static helper method or a duplicated check after the fact. JEP 513 allows a **prologue**: statements before the explicit constructor call that may validate parameters, compute locals, throw exceptions and **assign fields** of the class being constructed.',
        'The prologue may not read `this` (no instance method calls, no reading fields), because the superclass part does not exist yet. Assigning fields early is a real fix: a superclass constructor that calls an overridable method used to see the subclass’s fields still at `0` or `null`; now the subclass can set them first. It previewed in 22 (as “statements before super”), 23 and 24.'],
      c: ['key', 'Validate and prepare before `super(...)`; you may assign this class’s fields there, but not read `this`.'], on: ['lang'], o: { mem: { c: ['Account(String owner, long balance) {', '    if (balance < 0) throw new IllegalArgumentException(…);   // before super', '    this.balance = balance;  super(owner.strip().toUpperCase());', '}'], hl: [1, 2] } }, note: 'new Account("  ann ", 50).label → ANN   ·   new Account("bob", -1) → negative balance -1', m: ['25', 'final', 'medium'], v: 'Java 25: final' },
    { tag: 'CONCEPT', n: 'Simpler start', h: 'Module imports and compact source files (final in 25)',
      p: ['JEP 511 added `import module java.base;`, which imports every package the module exports: `List`, `Map`, `Collectors`, `Path`, `Duration` and the rest in one line. Single-type imports still win over module imports when names clash. It works in any source file, whether or not your code is itself a module, and is handy in scripts, tests and prototypes.',
        'JEP 512 made **compact source files** final: a file can contain just `void main() { IO.println("hi"); }` with no class declaration. The compiler wraps it in an implicit final class, imports `java.base` automatically, and accepts an instance `main` with no `String[]` parameter. The new `java.lang.IO` class offers `println`, `print` and `readln`. This is the “on-ramp” for beginners; the same file can later grow into a normal class.'],
      c: ['tip', 'Compact source files are for scripts and learning; libraries and services still use ordinary classes and packages.'], on: ['lang'], o: { mem: { c: ['import module java.base;   // List, Map, Collectors, Path…', 'void main() { IO.println("Hello"); }   // whole file', 'launch picks: static main(String[]) → instance main() …'], hl: [1] } }, note: 'void main() { var langs = List.of("java", "kotlin"); IO.println(langs.reversed()); }', m: ['25', 'final', 'medium'], v: 'Java 25: final' },
    { tag: 'CONCEPT', n: 'Scoped values', h: 'Scoped values (final in 25): immutable context for a call tree',
      p: ['`ThreadLocal` is mutable, lives as long as the thread unless removed, and is copied into child threads by `InheritableThreadLocal`. With millions of virtual threads and structured concurrency, that is costly and leak-prone. A `ScopedValue` (JEP 506) is bound for the duration of a call: `ScopedValue.where(USER, "ann").call(() -> handle())`. Inside, any code can read `USER.get()`; after the call returns, the binding is gone.',
        'Bindings are immutable (rebinding for a nested call is allowed), cheap to read, and automatically visible to subtasks forked by a `StructuredTaskScope`. Reading an unbound value throws `NoSuchElementException`; `isBound()` checks first. Typical uses: request context such as the current user or tenant, transaction IDs for logging, and framework state that used to live in `ThreadLocal`. It previewed in 21 to 24.'],
      c: ['key', 'Use a scoped value for one-way, read-only context passed down a call tree; keep `ThreadLocal` for per-thread mutable caches.'], on: ['lib'], f: [['lib', 'rt', 'good', 'bound for the call']], o: { mem: { c: ['static final ScopedValue<String> USER = ScopedValue.newInstance();', 'ScopedValue.where(USER, "ann").call(Main::handle) → handled for ann', 'after the call: USER.isBound() → false'], hl: [1, 2] } }, note: 'ScopedValue.where(USER, "ann").run(() -> service.process());', m: ['25', 'final', 'high'], v: 'Java 25: final' },
    { tag: 'THEORY', n: 'AOT cache', h: 'Project Leyden: an AOT cache for faster startup and warmup (24, 25)',
      p: ['A JVM spends its first seconds loading, verifying and linking classes, then interpreting and profiling before the JIT compiles hot code. JEP 483 (Java 24) added an **AOT cache**: a training run records which classes were loaded and linked, and later runs map them in ready to use. Startup of frameworks like Spring often drops by 30 to 40 percent with no code change.',
        'Java 25 simplified it with one flag (JEP 514): `java -XX:AOTCacheOutput=app.aot -jar app.jar` for the training run, then `java -XX:AOTCache=app.aot -jar app.jar`. JEP 515 also stores **method profiles** in the cache, so the JIT compiles hot methods sooner and peak performance arrives faster. Java 26 extended object caching to every GC (JEP 516). It is the JDK’s answer to GraalVM native images, keeping full Java semantics.'],
      c: ['tip', 'Train the AOT cache with a run that exercises real startup paths; the cache must be rebuilt for a new JDK or classpath.'], on: ['rt'], o: { mem: { c: ['training: java -XX:AOTCacheOutput=app.aot -jar app.jar', 'production: java -XX:AOTCache=app.aot -jar app.jar', '24: classes loaded + linked · 25: + method profiles · 26: any GC'], hl: [0, 1] } }, note: 'java -XX:AOTCacheOutput=app.aot -jar app.jar   # Java 25 (JEP 514): one-step training', m: ['24/25', 'final', 'high'], v: 'Java 24' },
    { tag: 'THEORY', n: 'Smaller objects', h: 'Compact object headers, generational Shenandoah and no more pinning',
      p: ['Every object starts with a header: a mark word (hash, lock, GC age) and a class pointer, **12 bytes** on 64-bit HotSpot with compressed class pointers. **Project Lilliput** squeezed both into **8 bytes**. It was experimental in 24 (JEP 450) and a product option in 25 (JEP 519, `-XX:+UseCompactObjectHeaders`); Java 27 turns it on by default (JEP 534). Apps with many small objects see 10 to 20 percent less heap.',
        'Shenandoah gained a **generational mode**: experimental in 24 (JEP 404), product in 25 (JEP 521). ZGC dropped its non-generational mode in 24 (JEP 490). And JEP 491 (Java 24) let virtual threads **unmount inside `synchronized`**, removing the main pinning problem of Java 21. These are free improvements: upgrade the JDK, switch on a flag at most.'],
      c: ['key', 'Upgrading 21 → 25 gives smaller objects (opt-in), faster startup (AOT cache) and virtual threads that no longer pin in `synchronized`.'], on: ['rt'], o: { mem: { c: ['header: 12 bytes → 8 bytes (-XX:+UseCompactObjectHeaders, 25)', 'Shenandoah: -XX:ShenandoahGCMode=generational (25)', 'JEP 491 (24): synchronized no longer pins virtual threads'], hl: [0, 2] } }, note: 'java -XX:+UseCompactObjectHeaders -XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational -jar app.jar', m: ['24/25', 'final', 'high'], v: 'Java 25' },
    { tag: 'CASE', n: 'Removed', h: 'What 22 to 25 disabled, removed or put on warning',
      p: ['The **Security Manager** is permanently disabled in Java 24 (JEP 486): `System.setSecurityManager` throws `UnsupportedOperationException` and `-Djava.security.manager=allow` no longer works. The 32-bit Windows x86 port was removed in 24 (JEP 479) and the remaining 32-bit x86 port in 25 (JEP 503). `sun.misc.Unsafe` memory-access methods warn on first use from 24 (JEP 498), and JNI calls warn unless native access is enabled (JEP 472).',
        'Security gained post-quantum algorithms: **ML-KEM** (JEP 496) and **ML-DSA** (JEP 497) in 24, and the Key Derivation Function API, final in 25 (JEP 510). JDK Flight Recorder gained CPU-time profiling (experimental, JEP 509), cooperative sampling (518) and method timing and tracing (520) in 25. String templates were removed in 23 after two previews.'],
      c: ['warn', 'Code that still calls `System.setSecurityManager` fails on 24+; remove it before upgrading.'], bad: ['gone'], on: ['rt'], o: { mem: { c: ['24: Security Manager permanently disabled (JEP 486)', '24/25: 32-bit x86 ports removed (JEP 479, 503)', '24: Unsafe memory access warns (JEP 498); JNI warns (JEP 472)', '24: ML-KEM, ML-DSA · 25: KDF API'], hl: [0] } }, note: 'WARNING: A terminally deprecated method in sun.misc.Unsafe has been called', m: ['22–25', 'removed', 'breaking'] },
    { tag: 'PROBLEM', n: 'Still preview', h: 'What is still preview or incubating in 25, and why that matters',
      p: ['Java 25 kept several features in preview: **primitive types in patterns** (third preview, JEP 507: `case int i when i > 0`), **structured concurrency** (fifth preview, JEP 505, with a new `StructuredTaskScope.open()` API), **stable values** (preview, JEP 502, renamed lazy constants in 26), and **PEM encodings** of keys and certificates (preview, JEP 470). The **Vector API** was in its tenth incubation (JEP 508), waiting for Valhalla’s value classes.',
        'Code using them needs `--enable-preview` and runs only on that exact JDK, so do not build a 25 LTS service on them. Each preview round can change the API: structured concurrency changed from subclassing `ShutdownOnFailure` (21 to 24) to `Joiner` objects (25). Read release notes before copying preview code from older articles; it may not compile on your JDK.'],
      c: ['warn', 'Structured concurrency code from Java 21 articles (`new StructuredTaskScope.ShutdownOnFailure()`) does not compile on 25.'], bad: ['lib'], o: { mem: { c: ['JEP 507 primitive patterns (3rd preview)', 'JEP 505 structured concurrency (5th preview)', 'JEP 502 stable values (preview) · JEP 470 PEM (preview)', 'JEP 508 Vector API (10th incubator)'], hl: [1] } }, note: 'javac --release 25 --enable-preview Main.java && java --enable-preview Main', m: ['25', 'preview', 'risk'], v: 'Java 25 preview' },
    { tag: 'TRADE-OFF', n: '21 or 25?', h: 'Should a Java 21 service move to 25 now?',
      p: ['Reasons to move: virtual threads without `synchronized` pinning, the AOT cache for startup, compact object headers for memory, generational Shenandoah, scoped values, gatherers, flexible constructors, and five more years of vendor updates. Spring Boot 3.5 and 4.0 support 25, as do current Hibernate, Quarkus and Micronaut releases. The code changes are usually small.',
        'Reasons to wait: a dependency that still uses the Security Manager, old agents that break on JNI or `Unsafe` warnings, or a platform (a managed runtime, a buildpack) that does not offer 25 yet. A good plan is to run the test suite on 25 in CI now, fix warnings, and switch production at the next release window, keeping 21 as the fallback while vendors still support it.'],
      c: ['key', 'For 21 → 25 the code changes are small and the runtime gains are large; the risk sits in old agents and Security Manager use.'], on: ['rt', 'lib'], o: { mem: { c: ['gain: no pinning, AOT cache, compact headers, scoped values', 'check: SecurityManager, Unsafe, JNI warnings, agents', 'plan: CI on 25 now → production at next window'], hl: [0, 1] } }, note: 'maven.compiler.release=25   -XX:AOTCache=app.aot   -XX:+UseCompactObjectHeaders', m: ['25', 'LTS', 'high'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 22 to 25 in one table',
      p: ['Final by 25: unnamed variables and patterns and the FFM API (22), Markdown doc comments (23), gatherers, the class-file API, the AOT cache and unpinned `synchronized` (24), and in 25 scoped values, module imports, compact source files, flexible constructor bodies, compact object headers (opt-in), generational Shenandoah and the KDF API. Disabled or removed: the Security Manager and the 32-bit x86 ports.',
        'Still preview in 25: primitive patterns, structured concurrency, stable values, PEM, and the Vector API incubator. Traps: preview code is tied to one JDK, a constructor prologue cannot read `this`, scoped values are immutable bindings, and closed arenas throw on access. Next lesson: Java 26 and 27, the newest releases.'],
      c: ['key', 'Java 25 LTS = the language Java 21 previewed, plus a faster, leaner runtime.'], on: ['lang', 'lib', 'rt'], bad: ['gone'], o: { mem: { hl: [0, 1, 2, 3] } }, note: '_ · FFM · gatherers · class-file · AOT cache · scoped values · import module · void main() · flexible ctors · 8-byte headers', m: ['22–25', 'LTS 25', 'huge'],
      table: [['Feature', 'Final in', 'Remember'], ['Unnamed variables & patterns (456)', '22', 'for (T _ : xs), Point(var x, _)'], ['FFM API (454)', '22', 'Arena, MemorySegment, Linker'], ['Markdown doc comments (467)', '23', '/// comments'], ['Stream gatherers (485)', '24', 'windowFixed, scan, mapConcurrent'], ['Class-File API (484)', '24', 'replaces ASM in the JDK'], ['AOT cache (483, 514, 515)', '24 / 25', '-XX:AOTCacheOutput, -XX:AOTCache'], ['Scoped values (506)', '25', 'where(...).call(...)'], ['Module imports (511), compact source files (512)', '25', 'import module java.base; void main()'], ['Flexible constructor bodies (513)', '25', 'code before super(), no this'], ['Compact object headers (519)', '25 opt-in, 27 default', '12 → 8 bytes']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', jdk: 25, src: `import module java.base;                           // Java 25 (JEP 511): every package java.base exports

record Order(String id, String customer, int cents) {}

class Base {
    final String label;
    Base(String label) { this.label = label; }
}

class Account extends Base {
    final long balance;
    Account(String owner, long balance) {
        if (balance < 0) throw new IllegalArgumentException("negative balance " + balance);  // Java 25 (JEP 513)
        String clean = owner.strip().toUpperCase();
        this.balance = balance;                        // fields may be assigned before super(...)
        super(clean);
    }
}

public class Main {
    static final ScopedValue<String> USER = ScopedValue.newInstance();   // Java 25 (JEP 506)

    static String handle() { return "handled for " + USER.get(); }

    public static void main(String[] args) {
        // Java 22 (JEP 456): unnamed variables and patterns
        List<Order> orders = List.of(new Order("o1", "ann", 1200), new Order("o2", "bob", 300),
            new Order("o3", "ann", 4500), new Order("o4", "cy", 800), new Order("o5", "bob", 999));
        int count = 0;
        for (Order _ : orders) count++;
        int big = 0;
        for (Object o : orders) if (o instanceof Order(_, _, int c) && c >= 1000) big++;
        System.out.println(count + " orders, " + big + " of 10.00 or more");
        try {
            Integer.parseInt("x");
        } catch (NumberFormatException _) {
            System.out.println("not a number");
        }

        // Java 24 (JEP 485): stream gatherers
        System.out.println(orders.stream().map(Order::id).gather(Gatherers.windowFixed(2)).toList());
        System.out.println(orders.stream().map(Order::cents).gather(Gatherers.scan(() -> 0, Integer::sum)).toList());

        // Java 25 (JEP 513): flexible constructor bodies
        System.out.println(new Account("  ann ", 50).label);
        try {
            new Account("bob", -1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }

        // Java 25 (JEP 506): scoped values
        String r = ScopedValue.where(USER, "ann").call(Main::handle);
        System.out.println(r + ", bound now: " + USER.isBound());

        // the module import supplies Map, TreeMap and Collectors without single-type imports
        Map<String, Integer> perCustomer = orders.stream()
            .collect(Collectors.groupingBy(Order::customer, TreeMap::new, Collectors.summingInt(Order::cents)));
        System.out.println(perCustomer);
    }
}`, out: `5 orders, 2 of 10.00 or more
not a number
[[o1, o2], [o3, o4], [o5]]
[1200, 1500, 6000, 6800, 7799]
ANN
negative balance -1
handled for ann, bound now: false
{ann=5700, bob=1299, cy=800}` },
  codes: [
    { title: 'JAVA', name: 'OffHeap.java', jdk: 22, note: 'The FFM API (final in 22): memory owned by an arena, freed when the arena closes; access after that is an exception, not a crash.', src: `import java.lang.foreign.*;

public class Main {
    public static void main(String[] args) {
        MemorySegment leaked;
        try (Arena arena = Arena.ofConfined()) {
            MemorySegment seg = arena.allocate(ValueLayout.JAVA_INT, 5);      // 20 bytes off-heap
            for (int i = 0; i < 5; i++) seg.setAtIndex(ValueLayout.JAVA_INT, i, i * i);
            int sum = 0;
            for (int i = 0; i < 5; i++) sum += seg.getAtIndex(ValueLayout.JAVA_INT, i);
            System.out.println(seg.byteSize() + " bytes, sum " + sum);
            MemorySegment s = arena.allocateFrom("off-heap");                  // NUL-terminated UTF-8
            System.out.println(s.byteSize() + " " + s.getString(0));
            leaked = seg;
        }
        try {
            leaked.getAtIndex(ValueLayout.JAVA_INT, 0);
        } catch (IllegalStateException e) {
            System.out.println("arena closed: IllegalStateException");
        }
    }
}`, out: `20 bytes, sum 30
9 off-heap
arena closed: IllegalStateException` },
    { title: 'JAVA', name: 'Hello.java', jdk: 25, note: 'A compact source file (final in 25): no class, an instance main, java.base imported automatically, java.lang.IO for console output.', src: `void main() {
    IO.println("Hello from a compact source file");
    var langs = List.of("java", "kotlin", "scala");
    IO.println(langs.reversed() + " " + greet("Java 25"));
}

String greet(String who) {
    return "hi " + who;
}`, out: `Hello from a compact source file
[scala, kotlin, java] hi Java 25` },
  ],
  quiz: [
    ['Which feature became final in Java 25?', ['Structured concurrency', 'Scoped values', 'Primitive types in patterns'], 1, 'Scoped values (JEP 506) are final in 25; the other two were still previews.'],
    ['What may a constructor prologue (code before `super(...)`) NOT do in Java 25?', ['Throw an exception', 'Assign this class’s fields', 'Call an instance method on this'], 2, 'The prologue may validate and assign fields but must not read this.'],
    ['What does `-XX:AOTCacheOutput=app.aot` do in Java 25?', ['Compiles the app to a native image', 'Records a training run into an AOT cache for faster later starts', 'Enables compact headers'], 1, 'JEP 514 made the training run a single flag; later runs use -XX:AOTCache.'],
  ],
  cheat: ['22: unnamed _ (456), FFM API (454), multi-file java launch (458).', '23: Markdown /// doc comments (467), ZGC generational default (474), Unsafe memory access deprecated (471).', '24: gatherers (485), class-file API (484), AOT cache (483), synchronized no longer pins virtual threads (491), Security Manager disabled (486), ML-KEM/ML-DSA.', '25 LTS final: scoped values (506), module imports (511), compact source files + IO (512), flexible ctor bodies (513), KDF API (510), compact headers product (519), generational Shenandoah (521), AOT ergonomics + profiles (514, 515).', '25 still preview: primitive patterns (507), structured concurrency (505), stable values (502), PEM (470); Vector API incubator (508).', 'Prologue before super(): validate, compute, assign own fields; no this reads.', 'ScopedValue.where(KEY, v).call(op): immutable binding for the call tree; unbound get() throws.', 'Arena.ofConfined() + MemorySegment: off-heap memory freed on close; native calls need --enable-native-access.'],
}),
'java-26-27': lesson({
  min: 24,
  learn: ['Name the JEPs of Java 26 (10) and Java 27 (9) and tell final features from previews', 'Use the HTTP/3 support in `HttpClient` (Java 26) and explain how the client discovers HTTP/3', 'Explain lazy constants (preview) and how they relate to `static final` fields and stable values', 'Describe JEP 500: why reflective mutation of `final` fields now warns, and the flags that control it', 'Explain the Java 27 runtime defaults: G1 in every environment and compact object headers on', 'Decide whether to run a non-LTS release in production, and what to track before Java 29 LTS'],
  met: ['Version', 'Status', 'Impact'],
  boxes: [['net', 'Networking & security', 'globe', 'HTTP/3 · PQ TLS · PEM'], ['lang', 'Language & API', 'code', 'lazy constants · primitive patterns'], ['rt', 'Runtime', 'chip', 'G1 everywhere · compact headers'], ['gone', 'Removed / restricted', 'lock', 'Applets · final-field mutation']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE NEWEST TWO RELEASES', c: ['Java 26  2026-03-17  final: 500 504 516 517 522 · preview: 524 525 526 530 · incubator: 529', 'Java 27  2026-09-15  final: 523 527 534 536 · preview: 531 532 533 538 · incubator: 537', 'next LTS: Java 29 (September 2027)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 26 and 27: what is new since the 25 LTS',
      p: ['Java 26 went GA on **17 March 2026** with 10 JEPs and Java 27 on **15 September 2026** with 9. Neither is an LTS: each gets updates for six months, and the next LTS is Java 29 in September 2027. They are still worth knowing, because they show where the platform is heading and because some changes, such as warnings and new defaults, will be in the next LTS whether or not you used 26 or 27.',
        'Java 26 is mostly networking and runtime: **HTTP/3** in `HttpClient`, the Applet API finally removed, G1 throughput work, the AOT cache for every GC, and the first step towards making `final` truly final. Java 27 changes **defaults**: G1 everywhere, compact object headers on, post-quantum key exchange in TLS 1.3, and JFR redaction. Both carry the same preview list forward one more round.'],
      c: ['key', 'Java 26 and 27 are short-term releases; their defaults and warnings will land in Java 29 LTS.'], on: ['net', 'lang', 'rt'], dim: ['gone'], o: { mem: { hl: [0, 1, 2] } }, note: 'Java 25 LTS (2025-09) → 26 (2026-03-17) → 27 (2026-09-15) → 28 (2027-03) → 29 LTS (2027-09)', m: ['26/27', 'non-LTS', 'medium'], v: 'Java 26' },
    { tag: 'CONCEPT', n: 'HTTP/3', h: 'HTTP/3 in `HttpClient` (Java 26, JEP 517)',
      p: ['HTTP/3 runs HTTP over **QUIC**, a transport on UDP with built-in TLS 1.3, no head-of-line blocking between streams, and faster connection setup. JEP 517 added `HttpClient.Version.HTTP_3`: set it on the builder or on a request and the client prefers HTTP/3. Because a server may not speak it, the client needs to **discover** support, controlled by the request option `HttpOption.H3_DISCOVERY`.',
        'The discovery modes are `ANY` (try HTTP/3 and fall back to HTTP/2 or 1.1), `ALT_SVC` (start on TCP and switch when the server advertises HTTP/3 in an `Alt-Svc` header) and `HTTP_3_URI_ONLY` (HTTP/3 or fail). The default version is still HTTP/2, so existing code is unchanged. `response.version()` tells you what was actually used. Module M20 covers the client in full.'],
      c: ['tip', 'Opt in per client or per request with `Version.HTTP_3`; check `response.version()` to see whether it was used.'], on: ['net'], o: { mem: { c: ['HttpClient.newBuilder().version(HttpClient.Version.HTTP_3)', '.setOption(HttpOption.H3_DISCOVERY, Http3DiscoveryMode.ANY)', 'res.version() → HTTP_3 or a fallback'], hl: [0, 1] } }, note: 'Http3DiscoveryMode: ANY · ALT_SVC · HTTP_3_URI_ONLY   (default client version is still HTTP_2)', m: ['26', 'final', 'medium'], v: 'Java 26: final', hub: [['rest', 'http-versions']] },
    { tag: 'CONCEPT', n: 'Lazy constants', h: 'Lazy constants (preview): computed once, then treated like `final`',
      p: ['A `static final` field is initialised when its class initialises, often far too early: a logger, a parsed config, a database pool. Lazy holders and double-checked locking delay it, but the JIT cannot treat their result as a constant. `LazyConstant.of(supplier)` computes the value on the first `get()`, exactly once even under contention, and afterwards the JIT may **constant-fold** it like a real `final`.',
        'It started as **stable values** (JEP 502, preview in 25), was renamed and simplified as **lazy constants** in 26 (JEP 526, second preview) and again in 27 (JEP 531, third preview, which removed `orElse` and `isInitialized`). `List.ofLazy(size, f)` and `Map.ofLazy(keys, f)` give collections whose elements are computed on first access. It is still a preview, so the API may change again.'],
      c: ['warn', 'Lazy constants are a preview in both 26 and 27, and the API changed between them: keep them out of production code.'], on: ['lang'], o: { mem: { c: ['static final LazyConstant<String> CONFIG = LazyConstant.of(() -> load());', 'CONFIG.get() → loads once · CONFIG.get() → cached', 'List.ofLazy(1_000_000, i -> i * i).get(12) → computes only element 12'], hl: [1, 2] } }, note: 'stable values (25, JEP 502) → lazy constants (26, JEP 526) → third preview (27, JEP 531)', m: ['26/27', 'preview', 'medium'], v: 'Java 26 preview' },
    { tag: 'THEORY', n: 'Final is final', h: 'JEP 500: mutating a `final` field by reflection now warns',
      p: ['`final` fields could always be changed with `field.setAccessible(true); field.set(obj, v)`. That blocks optimisations (the JIT cannot trust a `final` value) and breaks the guarantees immutable classes rely on. Java 26 (JEP 500) prints a **warning** the first time code mutates a final field reflectively, naming the field and the caller, and says that a future release will block it.',
        'The warning disappears with `--enable-final-field-mutation=ALL-UNNAMED` (or a module name) for code that genuinely needs it, and `--illegal-final-field-mutation=deny` makes it an `IllegalAccessException` now, which is the way to test whether your application is ready. Serialization libraries should move to the `sun.reflect.ReflectionFactory` path or to constructors. Record fields and hidden classes were already protected.'],
      c: ['tip', 'Run tests with `--illegal-final-field-mutation=deny` to find every library that still writes `final` fields by reflection.'], bad: ['gone'], on: ['rt'], o: { mem: { c: ['WARNING: Final field x in class Point has been mutated reflectively by class Main', 'WARNING: Use --enable-final-field-mutation=ALL-UNNAMED to avoid a warning', '--illegal-final-field-mutation=deny → IllegalAccessException'], hl: [0, 2] } }, note: 'Field f = Point.class.getDeclaredField("x"); f.setAccessible(true); f.setInt(p, 42);   // warns on 26+', m: ['26', 'final', 'breaking'], v: 'Java 26' },
    { tag: 'CASE', n: 'Applets gone', h: 'The Applet API is removed (Java 26, JEP 504)',
      p: ['Applets ran Java inside web pages through a browser plug-in. Browsers dropped the plug-ins around 2015 to 2017, Java 9 deprecated the API, Java 11 removed the plug-in and Java Web Start, and Java 17 marked `java.applet` for removal (JEP 398). Java 26 finally deleted `java.applet.Applet`, `AppletContext`, `AppletStub`, `AudioClip` and `javax.swing.JApplet`.',
        'Code that still extends `Applet` or uses `Applet.newAudioClip` no longer compiles. For audio the replacement is `javax.sound.SoundClip` (added in Java 25); for desktop UI, a normal Swing or JavaFX application; for web delivery, a web frontend talking to a Java backend. The removal is a good example of the deprecation path: deprecate, then deprecate for removal, then remove several releases later.'],
      c: ['tip', 'Search old desktop codebases for `Applet.newAudioClip`: it is the most common surviving use and breaks on 26.'], bad: ['gone'], o: { mem: { c: ['9: deprecated · 11: plug-in and Web Start removed', '17: deprecated for removal (JEP 398)', '26: java.applet and JApplet removed (JEP 504)'], hl: [2] } }, note: 'error: package java.applet does not exist   (Java 26+)', m: ['26', 'removed', 'low'], v: 'Java 26' },
    { tag: 'THEORY', n: 'Runtime 26', h: 'G1 throughput and AOT object caching with any GC (Java 26)',
      p: ['G1 uses write barriers to track references between regions, and the old barrier code needed synchronisation between application and GC threads. JEP 522 reduced that synchronisation and simplified the barrier, which makes G1 measurably faster in throughput-bound applications with no flags to change. It matters because G1 is the default collector, and in 27 the default everywhere.',
        'Java 24’s AOT cache stored loaded classes; Java 25 added method profiles. JEP 516 (Java 26) lets the cache also store **heap objects** created during startup in a GC-neutral format, so they can be loaded with any collector, including ZGC. Before 26, cached objects only worked with G1, Serial and Parallel. A ZGC service can therefore get the same startup gains.'],
      c: ['key', 'Upgrading to 26 speeds G1 throughput and lets ZGC users benefit from the AOT cache.'], on: ['rt'], o: { mem: { c: ['JEP 522: lighter G1 write barriers → more throughput', 'JEP 516: AOT cache objects in a GC-neutral format', '-XX:+UseZGC -XX:AOTCache=app.aot now works with cached objects'], hl: [0, 1] } }, note: 'java -XX:+UseZGC -XX:AOTCache=app.aot -jar app.jar   // Java 26: cached heap objects with any GC', m: ['26', 'final', 'medium'], v: 'Java 26' },
    { tag: 'CONCEPT', n: 'Primitive patterns', h: 'Primitive types in patterns (preview 23 → 27): `case int i`, `x instanceof byte`',
      p: ['Patterns used to work only with reference types. The preview from JEP 455 (23), 488 (24), 507 (25), 530 (26) and 532 (27) extends them to **primitives**: `switch (code) { case 200 -> …; case int c when c >= 500 -> …; }`, switches over `long`, `float`, `double` and `boolean`, and `instanceof` tests such as `300 instanceof byte` (false) or `65 instanceof byte b` (true, binds `b`).',
        'The key idea is **exactness**: `x instanceof byte` asks whether the value converts to `byte` without loss, so `2.5 instanceof int` is false and `3.0 instanceof int i` is true. That replaces manual range checks before narrowing casts. Java 26 tightened dominance rules between primitive patterns; Java 27 kept it in preview again, so it needs `--enable-preview`.'],
      c: ['tip', '`v instanceof int i` means “`v` fits in an `int` without losing information”: a safe narrowing test.'], on: ['lang'], o: { mem: { c: ['case int c when c >= 500 -> "server error " + c', '300 instanceof byte → false · 65 instanceof byte b → b = 65', '2.5 instanceof int → false'], hl: [1, 2] } }, note: 'if (ratio instanceof int i) … else …   // preview in 26 (JEP 530) and 27 (JEP 532)', m: ['23–27', 'preview', 'medium'], v: 'Java 27 preview' },
    { tag: 'PROBLEM', n: 'Long previews', h: 'Features that are still preview after many rounds, and why',
      p: ['Some previews keep coming back. **Structured concurrency** was in its sixth preview in 26 (JEP 525) and seventh in 27 (JEP 533); its API was redesigned in 25 around `StructuredTaskScope.open()` and `Joiner`. **PEM encodings** (`PEMEncoder`, `PEMDecoder`) were in a second preview in 26 (JEP 524) and a third in 27 (JEP 538), where the `DEREncodable` type was renamed `BinaryEncodable`. The **Vector API** reached its eleventh (529) and twelfth (537) incubation.',
        'The reasons differ: structured concurrency needed real use to get its API right; the Vector API waits for Project Valhalla’s value classes, and JEP 401 (value objects) is targeted at Java 28. For you the rule stays the same: code that uses them is tied to one JDK release and may break on the next. Read the JEP’s “changes since the previous preview” section before upgrading.'],
      c: ['warn', 'PEM code written for 26 (`DEREncodable`) does not compile on 27 (`BinaryEncodable`): previews change.'], bad: ['lang'], o: { mem: { c: ['structured concurrency: incubator 19–20, preview 21–27', 'PEM: preview 25, 26, 27 (DEREncodable → BinaryEncodable)', 'Vector API: incubator since 16, waits for Valhalla (JEP 401 → 28)'], hl: [0, 1] } }, note: 'try (var scope = StructuredTaskScope.open()) { var a = scope.fork(this::user); scope.join(); }   // preview', m: ['26/27', 'preview', 'risk'], v: 'Java 27 preview' },
    { tag: 'THEORY', n: 'G1 everywhere', h: 'Java 27: G1 is the default collector in every environment (JEP 523)',
      p: ['Since Java 9, G1 was the default only on “server-class” machines. If the JVM saw **fewer than 2 CPUs or less than about 1792 MB** of memory, ergonomics silently picked the **Serial** collector. In containers with 1 CPU or a 1 GB limit, many services ran Serial GC without anyone choosing it, with long stop-the-world pauses on bigger heaps.',
        'JEP 523 removes that special case: from Java 27, G1 is the default regardless of CPU count or memory. Small machines get G1’s concurrent marking and pause-time goals; very small, batch-like workloads can still choose `-XX:+UseSerialGC` explicitly. When you compare GC logs between a laptop and a 1-CPU pod on older JDKs, this is the hidden difference to check first.'],
      c: ['warn', 'On Java 8–26, a container with 1 CPU or < 1792 MB silently runs Serial GC unless you set a collector.'], on: ['rt'], o: { mem: { c: ['≤ 26: < 2 CPUs or < 1792 MB → Serial GC (ergonomics)', '27: G1 everywhere (JEP 523)', 'still possible: -XX:+UseSerialGC for tiny batch jobs'], hl: [1] } }, note: 'java -XX:+PrintFlagsFinal -version | grep -E "UseG1GC|UseSerialGC"', m: ['27', 'final', 'medium'], v: 'Java 27' },
    { tag: 'THEORY', n: 'Compact headers', h: 'Java 27: compact object headers are on by default (JEP 534)',
      p: ['Compact object headers shrink each object’s header from 12 to **8 bytes** on 64-bit HotSpot. They were experimental in 24 (JEP 450) and a product flag in 25 (JEP 519). After a year of production use, JEP 534 turns `UseCompactObjectHeaders` on by default in Java 27, so every application gets the memory saving without a flag; `-XX:-UseCompactObjectHeaders` switches it off.',
        'Typical gains are 10 to 20 percent less heap and fewer GC cycles for applications with many small objects, plus better cache locality. Tools that read object layouts directly (some agents, JOL-based calculations, off-heap tricks with `Unsafe`) must know about the new layout. For interview answers on object size: 12-byte headers on 8 to 26 by default, 8 bytes on 27+.'],
      c: ['key', 'Java 27: an empty `new Object()` takes 8 bytes instead of 16 (12 + 4 padding) by default.'], on: ['rt'], o: { mem: { c: ['24: experimental (JEP 450) · 25: product, opt-in (JEP 519)', '27: on by default (JEP 534)', 'new Object(): 16 bytes → 8 bytes'], hl: [1, 2] } }, note: 'java -XX:+PrintFlagsFinal -version | grep UseCompactObjectHeaders   → true on 27', m: ['27', 'default', 'high'], v: 'Java 27' },
    { tag: 'CONCEPT', n: 'PQ TLS', h: 'Java 27: post-quantum hybrid key exchange in TLS 1.3 (JEP 527)',
      p: ['A large quantum computer could break today’s elliptic-curve key exchange. Attackers can record encrypted traffic now and decrypt it later (“harvest now, decrypt later”). Java 24 added the **ML-KEM** algorithm (JEP 496); JEP 527 uses it in TLS 1.3 through **hybrid** key exchange groups such as `X25519MLKEM768`, which combine classic X25519 with ML-KEM so the session is safe if either one holds.',
        'Clients and servers built on JSSE can negotiate the hybrid group when the peer supports it, falling back to classic groups otherwise; `jdk.tls.namedGroups` controls the order. Chrome, Firefox and major CDNs already offer the same group, so Java services can now match browsers. Oracle’s release messaging for 27 focused on this, and it is the change most likely to show in security reviews.'],
      c: ['tip', 'Hybrid means “classic + post-quantum”: breaking the session requires breaking both.'], on: ['net'], o: { mem: { c: ['24: ML-KEM, ML-DSA algorithms (JEP 496, 497)', '27: TLS 1.3 hybrid group X25519MLKEM768 (JEP 527)', '-Djdk.tls.namedGroups=X25519MLKEM768,x25519,secp256r1'], hl: [1] } }, note: 'ClientHello supported_groups: X25519MLKEM768, x25519, secp256r1, …', m: ['27', 'final', 'medium'], v: 'Java 27', hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'CONCEPT', n: 'JFR redaction', h: 'Java 27: JFR keeps secrets out of recordings (JEP 536)',
      p: ['JDK Flight Recorder captures startup information: the JVM command line, environment variables and system properties. Those often contain passwords, tokens and API keys (`-Ddb.password=…`, `AWS_SECRET_ACCESS_KEY`), and recordings are shared with vendors and support teams. JEP 536 **redacts** sensitive values inside the process, before they are written to the recording, using name patterns such as password, secret and token.',
        'Redaction is on by default and can be tuned through `-XX:FlightRecorderOptions`; check the JDK 27 documentation for the exact sub-options. It covers the startup events only: values inside your own custom events, or written to logs, are your responsibility. Java 25 already added CPU-time profiling (experimental) and method timing to JFR, so JFR is increasingly the default production profiler.'],
      c: ['warn', 'Redaction covers JFR’s startup events, not your custom events or logs: never put secrets on the command line if you can avoid it.'], on: ['rt'], o: { mem: { c: ['jdk.JVMInformation: -Ddb.password=[REDACTED]', 'jdk.InitialEnvironmentVariable: API_TOKEN=[REDACTED]', 'custom events and logs: not redacted'], hl: [0, 1] } }, note: 'jfr print --events jdk.InitialSystemProperty recording.jfr   // sensitive values appear redacted on 27', m: ['27', 'final', 'low'], v: 'Java 27' },
    { tag: 'TRADE-OFF', n: 'Non-LTS?', h: 'Run 26 or 27 in production, or wait for 29?',
      p: ['A non-LTS release is fully supported until the next one ships: you get its improvements six months to two years earlier, but you must upgrade every six months to keep receiving security fixes. Teams with good tests, container images and automated upgrades (many SaaS companies) do exactly that; Oracle and others note that the step from one release to the next is now small.',
        'Most teams stay on 25 LTS and run 26 and 27 in **CI**: it surfaces new warnings (final-field mutation, JNI, `Unsafe`), behaviour changes (G1 on small containers, compact headers) and removed APIs (applets) early, so the move to 29 LTS is boring. Whatever you choose, pin the JDK version in your build and images so the runtime only changes when you decide.'],
      c: ['key', 'Production on LTS, CI on the latest release: fix warnings early so the next LTS upgrade is routine.'], on: ['rt'], o: { mem: { c: ['production: 25 LTS (until 29 LTS, Sept 2027)', 'CI: latest (26 → 27 → 28)', 'pin: toolchain in build + base image tag'], hl: [0, 1] } }, note: 'FROM eclipse-temurin:25-jre   # production   ·   CI matrix: 25, 27', m: ['26/27', 'non-LTS', 'policy'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java 26 and 27 in one table',
      p: ['Java 26 final: HTTP/3 for `HttpClient` (517), warnings for reflective `final` mutation (500), Applet API removed (504), AOT object caching with any GC (516), faster G1 barriers (522). Java 27 final: G1 default everywhere (523), compact object headers by default (534), post-quantum hybrid key exchange in TLS 1.3 (527), JFR in-process redaction (536).',
        'Previews in both: lazy constants (526 → 531), primitive types in patterns (530 → 532), structured concurrency (525 → 533), PEM encodings (524 → 538), and the Vector API incubator (529 → 537). Next lesson: the migration guide, how to get a real application from 8 to 11, 17, 21 and 25 without drama.'],
      c: ['key', '26 adds HTTP/3 and starts protecting `final`; 27 changes defaults: G1 everywhere, 8-byte headers, PQ TLS.'], on: ['net', 'lang', 'rt'], bad: ['gone'], o: { mem: { hl: [0, 1, 2] } }, note: '26: 500 504 516 517 522 (+524 525 526 529 530)   ·   27: 523 527 534 536 (+531 532 533 537 538)', m: ['26/27', 'non-LTS', 'medium'],
      table: [['JEP', 'Release', 'What'], ['517 HTTP/3', '26 final', 'Version.HTTP_3, H3_DISCOVERY'], ['500 final means final', '26 final', 'warning on reflective final mutation'], ['504 remove Applet API', '26 final', 'java.applet gone'], ['516 / 522', '26 final', 'AOT objects any GC; faster G1'], ['526 → 531 lazy constants', '26 / 27 preview', 'LazyConstant.of, List.ofLazy'], ['530 → 532 primitive patterns', '26 / 27 preview', 'case int i, x instanceof byte'], ['523 G1 everywhere', '27 final', 'no more silent Serial GC'], ['534 compact headers default', '27 final', '8-byte headers'], ['527 PQ hybrid TLS', '27 final', 'X25519MLKEM768'], ['536 JFR redaction', '27 final', 'secrets kept out of recordings']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', jdk: 26, preview: true, note: 'Preview features in Java 26 and 27: compile and run with --enable-preview (javac --release 26 --enable-preview Main.java, then java --enable-preview Main). The same source runs on 27.', src: `import java.util.*;

public class Main {
    // JEP 526 (26) / 531 (27): lazy constants, computed on first get(), then constant
    static final LazyConstant<String> CONFIG = LazyConstant.of(() -> {
        System.out.println("  loading config once");
        return "db=prod";
    });

    // JEP 530 (26) / 532 (27): primitive types in patterns
    static String classify(int code) {
        return switch (code) {
            case 200 -> "ok";
            case int c when c >= 500 -> "server error " + c;
            case int c when c >= 400 -> "client error " + c;
            case int c -> "other " + c;
        };
    }

    public static void main(String[] args) {
        System.out.println("start");
        System.out.println(CONFIG.get());
        System.out.println(CONFIG.get());

        List<Integer> squares = List.ofLazy(1_000_000, i -> {
            System.out.println("  computing " + i);
            return i * i;
        });
        System.out.println(squares.get(12) + " " + squares.get(12) + " size " + squares.size());

        for (int code : new int[] {200, 404, 503, 302}) System.out.println(classify(code));

        int big = 300, small = 65;
        System.out.println((big instanceof byte) + " " + (small instanceof byte b ? "byte " + b : "no"));
        double ratio = 2.5;
        if (ratio instanceof int i) System.out.println("whole " + i);
        else System.out.println("not a whole number: " + ratio);
    }
}`, out: `start
  loading config once
db=prod
db=prod
  computing 12
144 144 size 1000000
ok
client error 404
server error 503
other 302
false byte 65
not a whole number: 2.5` },
  codes: [
    { title: 'JAVA', name: 'Http3.java', jdk: 26, norun: true, note: 'Needs network access and a server that speaks HTTP/3; prints the status and the protocol actually used (HTTP_3, or HTTP_2 after a fallback with Http3DiscoveryMode.ANY).', src: `import java.net.URI;
import java.net.http.*;
import java.time.Duration;

public class Main {
    public static void main(String[] args) throws Exception {
        try (HttpClient client = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_3)                 // Java 26 (JEP 517)
                .connectTimeout(Duration.ofSeconds(5))
                .build()) {
            HttpRequest req = HttpRequest.newBuilder(URI.create("https://openjdk.org/"))
                .setOption(HttpOption.H3_DISCOVERY, HttpOption.Http3DiscoveryMode.ANY)
                .GET().build();
            HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
            System.out.println(res.statusCode() + " " + res.version());
        }
    }
}` },
    { title: 'SHELL', name: 'flags.sh', src: `# Java 27 defaults (JEP 523, JEP 534)
java -XX:+PrintFlagsFinal -version | grep -E "UseCompactObjectHeaders|UseG1GC |UseSerialGC "
#  bool UseCompactObjectHeaders = true    {product lp64_product} {default}
#  bool UseG1GC                 = true    {product} {ergonomic}
#  bool UseSerialGC             = false   {product} {default}

# Java 26 (JEP 500): find code that writes final fields by reflection
java --illegal-final-field-mutation=deny -jar app.jar     # IllegalAccessException instead of a warning
java --enable-final-field-mutation=ALL-UNNAMED -jar app.jar   # allow it quietly for the classpath` },
  ],
  quiz: [
    ['What is the default `HttpClient` version in Java 26?', ['HTTP_3', 'HTTP_2', 'HTTP_1_1'], 1, 'HTTP/3 is opt-in with Version.HTTP_3; the default stays HTTP/2.'],
    ['Before Java 27, which collector did a 1-CPU container get by default?', ['G1', 'Serial', 'ZGC'], 1, 'Below 2 CPUs or ~1792 MB, ergonomics picked Serial; JEP 523 removed that rule.'],
    ['What does Java 26 do when code changes a final field via reflection?', ['Silently allows it', 'Prints a warning (JEP 500)', 'Always throws'], 1, 'A warning by default; --illegal-final-field-mutation=deny makes it throw.'],
  ],
  cheat: ['26 (2026-03-17, 10 JEPs) final: 500 final-field mutation warns, 504 Applet API removed, 516 AOT objects with any GC, 517 HTTP/3, 522 G1 throughput.', '26 preview: 524 PEM, 525 structured concurrency, 526 lazy constants, 530 primitive patterns; 529 Vector incubator.', '27 (2026-09-15, 9 JEPs) final: 523 G1 everywhere, 527 PQ hybrid TLS 1.3, 534 compact headers default, 536 JFR redaction.', '27 preview: 531 lazy constants, 532 primitive patterns, 533 structured concurrency, 538 PEM; 537 Vector incubator.', 'HTTP/3: .version(Version.HTTP_3) + H3_DISCOVERY (ANY · ALT_SVC · HTTP_3_URI_ONLY); default still HTTP_2.', 'LazyConstant.of(supplier).get(): once, thread-safe, JIT-constant; List.ofLazy / Map.ofLazy (preview).', 'JEP 500 flags: --enable-final-field-mutation=ALL-UNNAMED · --illegal-final-field-mutation=deny.', 'Next LTS: Java 29 (Sept 2027); value objects (JEP 401) targeted at 28.'],
}),
'migration-guide': lesson({
  min: 25,
  learn: ['Plan an upgrade in safe steps: dependencies first, then the runtime, then `--release`, then new features', 'Use `jdeps`, `jdeprscan`, toolchains and OpenRewrite to find and fix problems before production does', 'List what breaks at each LTS hop: 8 → 11, 11 → 17, 17 → 21, 21 → 25', 'Explain the `javax` → `jakarta` rename and why it must happen in one coordinated change', 'Translate old JVM flags (GC logging, PermGen, CMS) to their modern form', 'Set a team policy for LTS versions, preview features and JDK pinning'],
  met: ['Hop', 'Effort', 'Risk'],
  boxes: [['scan', 'Scan', 'search', 'jdeps · jdeprscan'], ['deps', 'Dependencies', 'layers', 'libraries · plugins · agents'], ['run', 'New runtime', 'play', 'old bytecode, new JDK'], ['code', 'New source level', 'code', '--release · rewrite · features']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE FOUR HOPS', c: ['8 → 11    Java EE modules removed, internals warn, GC logging flags', '11 → 17   internals closed, CMS and Nashorn gone, jakarta era begins', '17 → 21   UTF-8 default, agents warn, finalize on notice', '21 → 25   Security Manager disabled, annotation processing opt-in, Unsafe and JNI warn'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“How would you move this service from Java 8 to 25?”',
      p: ['This is a favourite senior interview question because it has no single trick. The interviewer wants a plan: how you find what will break, in what order you change things, how you keep shipping meanwhile, and how you roll back. “Change the version in the pom and fix the errors” is the weak answer; most migration failures do not show up at compile time.',
        'Java itself is very backward compatible: bytecode compiled for Java 8 still runs on Java 25. What breaks is everything around the language: **removed modules**, JDK **internals** that libraries used, JVM **flags** in start scripts, changed **defaults** and old build plugins. This lesson gives the order of work, then the checklist for each LTS hop, then the tools that automate most of it.'],
      c: ['key', 'The language rarely breaks. Libraries, internal APIs, flags and defaults do.'], on: ['scan', 'deps', 'run', 'code'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'scan → upgrade dependencies → run on the new JDK → raise --release → adopt features', m: ['8 → 25', 'plan', 'medium'] },
    { tag: 'THEORY', n: 'Order of work', h: 'Separate the runtime upgrade from the source-level upgrade',
      p: ['There are two independent switches. The **runtime** is the JDK that executes the application; the **source level** is the `--release` value the code is compiled for. A newer JDK runs older class files, so you can upgrade the runtime first while still compiling for the old level. The reverse fails: a class compiled for 17 on a Java 11 runtime throws `UnsupportedClassVersionError`.',
        'That gives a safe sequence. First upgrade libraries, plugins and agents while still on the old JDK, in small releases. Then run the test suite and a canary on the new JDK with unchanged bytecode; if it misbehaves, rollback is only a base-image change. Once production is stable, raise `--release`, and only then start using new syntax. Each step ships separately, so every failure has one suspect.'],
      c: ['key', 'New JDK with old bytecode works; new bytecode on an old JDK throws UnsupportedClassVersionError.'], on: ['deps', 'run'], f: [['deps', 'run', 'good', 'then'], ['run', 'code', 'good', 'then']], o: { mem: { c: ['class file version: 8 = 52 · 11 = 55 · 17 = 61 · 21 = 65 · 25 = 69', 'runtime 21 + classes for 8 → runs', 'runtime 11 + classes for 17 → UnsupportedClassVersionError (61.0 vs 55.0)'], hl: [1, 2] } }, note: 'class file major version = Java feature number + 44', m: ['any', 'low', 'low'] },
    { tag: 'CONCEPT', n: 'JDK tools', h: '`jdeps` and `jdeprscan` read your jars and tell you what will hurt',
      p: ['`jdeps --jdk-internals app.jar` reports every reference to a JDK-internal class and usually suggests the public replacement, for example `sun.misc.BASE64Encoder` → `java.util.Base64`. `jdeps --print-module-deps` lists the platform modules the application needs, the input for a trimmed `jlink` image. Run it on dependency jars too, because that is where most internal use hides.',
        '`jdeprscan --release 21 app.jar` lists uses of deprecated APIs as of that release, and `--for-removal` limits the list to those that will disappear. Both tools read bytecode, so they work without source code. They do **not** see reflection: a `Class.forName("sun…")` or `setAccessible` call appears only at run time, which is why a good test suite on the new JDK is still needed.'],
      c: ['warn', 'Static scanners miss reflection. Only running the application on the new JDK finds those failures.'], on: ['scan'], o: { mem: { c: ['jdeps --jdk-internals app.jar → internal APIs + replacements', 'jdeprscan --release 25 --for-removal app.jar', 'reflection: invisible to both'], hl: [2] } }, note: 'jdeps --multi-release 25 --class-path "libs/*" --jdk-internals app.jar', m: ['any', 'low', 'finds most'] },
    { tag: 'CONCEPT', n: 'Build setup', h: '`--release` and toolchains: make the build say which Java it means',
      p: ['The old pair `-source 8 -target 8` checks syntax and bytecode level but compiles against the **current** JDK’s class library, so a call to `List.of` compiles and then fails on Java 8 with `NoSuchMethodError`. `--release 8` (since Java 9) also checks the API against that version’s signatures. In Maven, set `maven.compiler.release`; in Gradle, `options.release`.',
        '**Toolchains** separate the JDK that runs the build tool from the JDK that compiles and tests. Gradle’s `java.toolchain.languageVersion` can select or download the right JDK; Maven has a toolchains plugin. With that in place, CI can run the same tests on two JDKs in a matrix, which is the cheapest safety net during a migration. Upgrade the build tool first: old Gradle and plugin versions refuse newer JDKs.'],
      c: ['tip', 'Use `--release`, never `-source`/`-target`: only `--release` checks the API as well as the syntax.'], on: ['code'], o: { mem: { c: ['-source 8 -target 8 + List.of(…) → compiles, NoSuchMethodError on 8', '--release 8 + List.of(…) → compile error: cannot find symbol', 'CI matrix: test on 17 and 21'], hl: [1] } }, note: '<maven.compiler.release>21</maven.compiler.release>   ·   java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }', m: ['any', 'low', 'low'], v: 'Java 9' },
    { tag: 'PROBLEM', n: '8 → 11', h: 'Hop 1: the Java EE modules are gone and the flags have changed',
      p: ['This is usually the hardest hop. Java 11 removed JAXB, JAX-WS, `javax.activation`, `javax.annotation`, CORBA and JTA from the JDK, so add them as ordinary dependencies. JavaFX is now a separate download. Reflection into internals still works with warnings. The version string changed from `1.8.0_201` to `11.0.2`, which breaks home-made parsers, and the application class loader is no longer a `URLClassLoader`.',
        'Start scripts break as well. Java 9 replaced the GC logging flags with **unified logging**, so `-XX:+PrintGCDetails -Xloggc:gc.log` becomes `-Xlog:gc*:file=gc.log`. Those two still work with a deprecation warning, but relatives such as `-XX:+PrintGCDateStamps` stop the JVM from starting. The default collector changed from Parallel to G1, so compare throughput and pause times instead of assuming old tuning still fits. Delete old flags first, then add back only what measurements justify.'],
      c: ['warn', 'An unrecognised -XX flag stops the JVM at startup: review every start script, not only the code.'], bad: ['run'], on: ['deps'], o: { mem: { c: ['package javax.xml.bind does not exist → add the JAXB artifacts', '-XX:+PrintGCDateStamps → Unrecognized VM option; use -Xlog:gc*', '(URLClassLoader) getSystemClassLoader() → ClassCastException'], hl: [0, 1] } }, note: 'java -Xlog:gc*:file=gc.log:time,uptime -jar app.jar', m: ['8 → 11', 'high', 'high'], v: 'Java 11' },
    { tag: 'PROBLEM', n: '11 → 17', h: 'Hop 2: JDK internals close, so libraries must be upgraded',
      p: ['Java 16 denied illegal reflective access by default and Java 17 removed the `--illegal-access` escape. The symptom is `InaccessibleObjectException: Unable to make field … accessible: module java.base does not "opens java.lang" to unnamed module`. The cause is nearly always an old library: Lombok, Mockito with ByteBuddy, cglib proxies, Kryo, old Spring or Groovy. Upgrade it; use a targeted `--add-opens` only when no fixed version exists.',
        'Remove CMS flags (the collector left in 14) and any Nashorn scripts (gone in 15). Watch code that synchronizes on `Integer` or `Optional`, which javac now warns about. In return you get records, text blocks, sealed types, switch expressions, helpful NPE messages and noticeably better GC. The hop is mostly dependency work: the application’s own code often needs few changes.'],
      c: ['tip', 'An `InaccessibleObjectException` stack trace names the library to upgrade: look at the first non-JDK frame.'], bad: ['deps'], o: { mem: { c: ['InaccessibleObjectException → upgrade Lombok, Mockito, cglib…', '-XX:+UseConcMarkSweepGC → JVM does not start', 'last resort: --add-opens java.base/java.lang=ALL-UNNAMED'], hl: [0] } }, note: '--add-opens java.base/java.util=ALL-UNNAMED   // write down why, and which upgrade removes it', m: ['11 → 17', 'medium', 'medium'], v: 'Java 17' },
    { tag: 'CASE', n: 'jakarta', h: '`javax` → `jakarta`: a rename that must happen all at once',
      p: ['When Oracle gave Java EE to the Eclipse Foundation, the foundation could not keep evolving the `javax` namespace. **Jakarta EE 9** (2020) therefore renamed the packages: `javax.servlet` → `jakarta.servlet`, `javax.persistence` → `jakarta.persistence`, `javax.validation` → `jakarta.validation`. Tomcat 10, Hibernate 6 and Spring Framework 6 with Spring Boot 3 all expect the new names.',
        'It is a hard cut-over: to the JVM, `javax.servlet.Filter` and `jakarta.servlet.Filter` are unrelated types, so a filter library built for the old one is not recognised by a new container. Every library in the stack must switch together. Not everything moves: `javax.sql`, `javax.crypto`, `javax.net.ssl` and `javax.naming` belong to Java SE and **stay** `javax`. A blind search and replace breaks them.'],
      c: ['warn', 'Do not replace every `javax.`: javax.sql, javax.crypto, javax.net and javax.naming are Java SE and keep their names.'], on: ['deps', 'code'], o: { mem: { c: ['moves: servlet · persistence · validation · annotation · transaction · xml.bind', 'stays: javax.sql · javax.crypto · javax.net.ssl · javax.naming · javax.swing', 'Spring Boot 2.7 (javax) → 3.x (jakarta, Java 17+)'], hl: [0, 1] } }, note: 'import javax.persistence.Entity;  →  import jakarta.persistence.Entity;   ·   import javax.sql.DataSource;  (unchanged)', m: ['Boot 2 → 3', 'high', 'high'] },
    { tag: 'CONCEPT', n: 'OpenRewrite', h: 'OpenRewrite applies the mechanical changes for you',
      p: ['**OpenRewrite** parses source code into a type-aware syntax tree, applies **recipes**, and writes the code back with its formatting preserved. Recipes exist for moving to Java 17, 21 and 25, for Spring Boot 2 → 3 (including `javax` → `jakarta` and renamed properties), for JUnit 4 → 5 and many libraries. It runs as a Maven or Gradle plugin, without permanent changes to your build.',
        'Because it knows types, it renames `javax.persistence.Entity` but leaves `javax.sql.DataSource` alone. Treat its output like a colleague’s pull request: run one recipe per commit, review the diff, run the tests. It will not redesign code that depended on removed behaviour, such as a custom Security Manager. For old binary jars without source, the Eclipse Transformer rewrites `javax` to `jakarta` in bytecode.'],
      c: ['tip', 'One recipe, one commit: a 2,000-file mechanical diff is reviewable only when nothing else is mixed in.'], on: ['code'], o: { mem: { c: ['recipe: org.openrewrite.java.migrate.UpgradeToJava21', 'type-aware: renames javax.persistence, keeps javax.sql', 'review the diff → run tests → commit'], hl: [1] } }, note: 'mvn org.openrewrite.maven:rewrite-maven-plugin:run -Drewrite.activeRecipes=org.openrewrite.java.migrate.UpgradeToJava21', m: ['any', 'low', 'review it'] },
    { tag: 'PROBLEM', n: '17 → 21', h: 'Hop 3: small, but the defaults moved',
      p: ['Java 18 made **UTF-8** the default charset. On Linux servers nothing changes; on Windows, files written earlier in windows-1252 are now decoded as UTF-8 and accented letters are damaged. Pass the charset explicitly wherever bytes become text. Java 21 prints a warning when an agent is attached to a running JVM, which affects Mockito’s inline mock maker and some monitoring tools: load such agents at startup with `-javaagent`.',
        '`finalize()` is deprecated for removal, the `Locale` constructors are deprecated in favour of `Locale.of`, and `Thread.stop()` has thrown `UnsupportedOperationException` since 20. `List` now has `getFirst` and `reversed`, which can clash with your own subclasses. Virtual threads are **opt-in**: do the upgrade first, and enable them as a separate, load-tested change.'],
      c: ['warn', 'Do not switch on virtual threads in the same release as the JDK upgrade: you would have two suspects for every problem.'], on: ['run'], o: { mem: { c: ['new FileReader(f) on Windows: windows-1252 → UTF-8', 'WARNING: A Java agent has been loaded dynamically', 'new Locale("fr") → Locale.of("fr")'], hl: [0] } }, note: 'Files.readString(path, Charset.forName("windows-1252"))   // say what the file really is', m: ['17 → 21', 'low', 'low'], v: 'Java 21' },
    { tag: 'PROBLEM', n: '21 → 25', h: 'Hop 4: annotation processing, the Security Manager and new warnings',
      p: ['The surprise is in javac. Since Java 23 it no longer runs **annotation processors** it merely finds on the classpath; you must configure them. Projects using Lombok, MapStruct or Dagger suddenly fail with “cannot find symbol” for generated methods. Declare the processor in `annotationProcessorPaths` (Maven) or `annotationProcessor` (Gradle), or pass `-proc:full` to get the old behaviour back.',
        'Java 24 permanently disabled the **Security Manager**: `System.setSecurityManager` throws `UnsupportedOperationException`, and starting the JVM with it enabled is an error. `Unsafe` memory access and JNI loading now print warnings. Java 23 also removed the legacy `COMPAT` locale data, so formatted dates can differ if you still relied on `-Djava.locale.providers=COMPAT`. In return, `synchronized` no longer pins virtual threads.'],
      c: ['key', 'Lombok “cannot find symbol” after moving to 23+ means the annotation processor is not configured explicitly.'], bad: ['code'], on: ['run'], o: { mem: { c: ['23: classpath annotation processors no longer run by default', '24: System.setSecurityManager → UnsupportedOperationException', '24: Unsafe and JNI warnings; 23: COMPAT locale data removed'], hl: [0, 1] } }, note: 'javac -proc:full …   // or configure annotationProcessorPaths explicitly (preferred)', m: ['21 → 25', 'low', 'low'], v: 'Java 25' },
    { tag: 'CONCEPT', n: 'Rollout', h: 'Roll it out like any risky change: canary, compare, keep the way back',
      p: ['Before the switch, record a baseline: startup time, p99 latency, throughput, heap after GC, container memory and CPU. Run the full test suite on the new JDK, then a load test, then one canary instance beside the old ones. Compare the same metrics. Memory deserves attention: a different collector and Metaspace behaviour can change a container’s total footprint even when the heap size is the same.',
        'In containers, prefer `-XX:MaxRAMPercentage` to a fixed `-Xmx`, and pin an exact image tag so the JDK changes only when you decide. Keep bytecode at the old `--release` until production has been stable for a while: that keeps rollback a one-line image change. Once you compile for the new level, going back means rebuilding every artifact.'],
      c: ['tip', 'Keep `--release` at the old level until the new runtime has proved itself: rollback stays a one-line change.'], on: ['run'], dim: ['code'], o: { mem: { c: ['baseline: startup, p99, throughput, RSS, GC pauses', 'canary: 1 instance on the new JDK, same traffic', 'rollback: previous image tag, same jar'], hl: [2] } }, note: 'FROM eclipse-temurin:21-jre  →  FROM eclipse-temurin:25-jre   // same jar, new runtime', m: ['any', 'medium', 'controlled'] },
    { tag: 'TRADE-OFF', n: 'Jump or step?', h: 'One big jump, or stop at every LTS?',
      p: ['You do not have to **deploy** on every LTS. With good tests and current libraries, going from 8 or 11 straight to 21 or 25 is normal and saves repeated release work. It still pays to run the **tests** at each LTS on the way: if the suite passes on 11 and fails on 17, you know the cause is strong encapsulation, not one of everything that changed in a decade.',
        'Stepping through production makes sense when tests are weak, when a vendor product supports only certain versions, or when the Spring Boot 2 → 3 move is in the path. That framework change is bigger than the JDK change: get to Boot 2.7 on Java 17 first (2.7 supports both `javax` and Java 17), then do Boot 3 and `jakarta` as its own project, then move to 21 or 25.'],
      c: ['key', 'Test at each LTS, deploy on as few as you like; never combine the JDK hop with Spring Boot 2 → 3.'], on: ['deps', 'run', 'code'], o: { mem: { c: ['1. Boot 2.7 on Java 8 → Boot 2.7 on Java 17', '2. Boot 2.7 → Boot 3.x (jakarta) on Java 17', '3. Boot 3.x on Java 21 or 25, then virtual threads'], hl: [0, 1, 2] } }, note: 'JDK hop   |   framework hop   |   JDK hop   |   feature adoption   → four releases, four suspects', m: ['8 → 25', 'staged', 'lower'] },
    { tag: 'CONCEPT', n: 'Team policy', h: 'A version policy makes the next migration boring',
      p: ['Write down three rules. **Versions**: production runs an LTS, and each new LTS is adopted within a set time, for example a year. **Early warning**: CI also runs the tests on the newest release, allowed to fail without blocking, so deprecations surface two years before they matter. **Pinning**: the JDK version lives in the toolchain and the image tag, and quarterly security updates are applied automatically.',
        'Add a **preview policy**: no `--enable-preview` in production or in published libraries, since preview class files load only on the exact release that compiled them. And treat `forRemoval` warnings as tickets with an owner: `jdeprscan --for-removal` in CI turns “removed in some future release” into a to-do list. Teams that do this spend days on an LTS upgrade, not quarters.'],
      c: ['tip', 'Run the newest JDK in CI as a non-blocking job: it is the cheapest early-warning system you can have.'], on: ['scan', 'deps'], o: { mem: { c: ['production: LTS, adopted within a year', 'CI: LTS (blocking) + newest JDK (non-blocking)', 'preview features: prototypes only', 'forRemoval warnings: tickets, not noise'], hl: [1, 3] } }, note: 'jdeprscan --release 25 --for-removal --class-path "libs/*" app.jar', m: ['every LTS', 'low', 'low'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The migration checklist in one table',
      p: ['Scan with `jdeps` and `jdeprscan`, upgrade the build tool, libraries and agents, run the old bytecode on the new JDK, compare metrics on a canary, then raise `--release` and adopt features. Keep the JDK change, the Spring Boot 3 change and virtual threads in separate releases, so that every problem has exactly one suspect and every step has a cheap way back.',
        'For each hop, remember the headline: 11 removed the Java EE modules, 17 closed the internals, 21 changed the default charset and warns about agents, 25 needs explicit annotation processors and no Security Manager. That finishes the tour of Java 8 to 27. The next module leaves the language and turns to bytes: streams, files, channels and buffers.'],
      c: ['key', 'Scan, upgrade dependencies, change the runtime, raise the release, adopt features: five steps, shipped separately.'], on: ['scan', 'deps', 'run', 'code'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'jdeps · jdeprscan · --release · toolchains · OpenRewrite · canary · --add-opens (last resort)', m: ['8 → 25', 'staged', 'managed'],
      table: [['Symptom', 'Hop', 'Fix'], ['package javax.xml.bind does not exist', '11', 'add JAXB API and runtime'], ['Unrecognized VM option PrintGCDateStamps / UseConcMarkSweepGC', '9 / 15', '-Xlog:gc*; G1 or ZGC'], ['InaccessibleObjectException', '16–17', 'upgrade the library; --add-opens last'], ['javax.servlet types not recognised', 'Boot 3 / Tomcat 10', 'move the whole stack to jakarta'], ['Damaged accented characters on Windows', '18', 'pass the real charset'], ['Warning: agent loaded dynamically', '21', '-javaagent at startup'], ['cannot find symbol with Lombok', '23', 'configure the annotation processor'], ['setSecurityManager throws', '24', 'remove it; isolate with containers'], ['UnsupportedClassVersionError', 'any', 'runtime older than --release']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, note: 'A tiny migration scanner: a version parser that survives both version formats, and a rule list applied per LTS hop. Real tools (jdeps, OpenRewrite) work on bytecode and typed syntax trees instead of regular expressions.', src: `import java.util.*;
import java.util.regex.*;

public class Main {
    record Rule(String regex, int since, String fix) {}
    record Finding(int line, int since, String fix) {}

    static final List<Rule> RULES = List.of(
        new Rule("sun\\\\.misc\\\\.BASE64", 9, "use java.util.Base64"),
        new Rule("javax\\\\.xml\\\\.bind", 11, "add jakarta.xml.bind-api + jaxb-runtime"),
        new Rule("UseConcMarkSweepGC", 14, "remove: CMS is gone, use G1 or ZGC"),
        new Rule("getEngineByName\\\\(\\"nashorn\\"\\\\)", 15, "add GraalJS or standalone Nashorn"),
        new Rule("javax\\\\.servlet", 17, "rename to jakarta.servlet (Spring Boot 3 needs 17)"),
        new Rule("void finalize\\\\(\\\\)", 18, "use try-with-resources or Cleaner"),
        new Rule("new Locale\\\\(", 19, "use Locale.of(...)"),
        new Rule("setSecurityManager", 24, "remove: the Security Manager is disabled"));

    static int feature(String version) {           // "1.8.0_201" → 8, "21.0.1+12-LTS" → 21
        String v = version.startsWith("1.") ? version.substring(2) : version;
        Matcher m = Pattern.compile("^(\\\\d+)").matcher(v);
        return m.find() ? Integer.parseInt(m.group(1)) : -1;
    }

    static List<Finding> scan(String source, int from, int to) {
        List<Finding> out = new ArrayList<>();
        String[] lines = source.split("\\n");
        for (int i = 0; i < lines.length; i++)
            for (Rule r : RULES)
                if (r.since() > from && r.since() <= to && Pattern.compile(r.regex()).matcher(lines[i]).find())
                    out.add(new Finding(i + 1, r.since(), r.fix()));
        out.sort(Comparator.comparingInt(Finding::since).thenComparingInt(Finding::line));
        return out;
    }

    public static void main(String[] args) {
        StringJoiner versions = new StringJoiner(" ");
        for (String v : List.of("1.8.0_201", "11.0.2", "17", "21.0.1+12-LTS", "25-ea", "27.0.1"))
            versions.add(v + "=" + feature(v));
        System.out.println(versions);

        String legacy = """
            import javax.xml.bind.JAXBContext;
            import javax.servlet.http.HttpServlet;
            public class Legacy extends HttpServlet {
                Locale fr = new Locale("fr");
                protected void finalize() { }
                void start() { System.setSecurityManager(null); }
            }
            """;
        for (int[] hop : new int[][] {{8, 11}, {11, 17}, {17, 21}, {21, 25}}) {
            List<Finding> fs = scan(legacy, hop[0], hop[1]);
            System.out.println(hop[0] + " -> " + hop[1] + ": " + fs.size() + " finding(s)");
            for (Finding f : fs) System.out.println("  line " + f.line() + " [" + f.since() + "] " + f.fix());
        }
    }
}`, out: `1.8.0_201=8 11.0.2=11 17=17 21.0.1+12-LTS=21 25-ea=25 27.0.1=27
8 -> 11: 1 finding(s)
  line 1 [11] add jakarta.xml.bind-api + jaxb-runtime
11 -> 17: 1 finding(s)
  line 2 [17] rename to jakarta.servlet (Spring Boot 3 needs 17)
17 -> 21: 2 finding(s)
  line 5 [18] use try-with-resources or Cleaner
  line 4 [19] use Locale.of(...)
21 -> 25: 1 finding(s)
  line 6 [24] remove: the Security Manager is disabled` },
  codes: [
    { title: 'SHELL', name: 'migrate.sh', src: `# 1. scan the jars you already have
jdeps --multi-release 25 --class-path "libs/*" --jdk-internals app.jar
jdeprscan --release 25 --for-removal --class-path "libs/*" app.jar

# 2. run the old bytecode on the new JDK and look for problems
java -Xlog:gc*:file=gc.log -jar app.jar

# 3. let OpenRewrite do the mechanical changes, then review the diff
mvn org.openrewrite.maven:rewrite-maven-plugin:run \\
  -Drewrite.recipeArtifactCoordinates=org.openrewrite.recipe:rewrite-migrate-java:RELEASE \\
  -Drewrite.activeRecipes=org.openrewrite.java.migrate.UpgradeToJava21

# 4. raise the source level last
mvn -Dmaven.compiler.release=21 verify` },
  ],
  quiz: [
    ['Which combination works?', ['Classes compiled for 17 on a Java 11 runtime', 'Classes compiled for 8 on a Java 25 runtime', 'Preview classes from 24 on a Java 25 runtime'], 1, 'Newer JDKs run older bytecode; the other two fail with UnsupportedClassVersionError.'],
    ['Which package keeps its `javax` name?', ['javax.persistence', 'javax.servlet', 'javax.sql'], 2, 'javax.sql belongs to Java SE; only the Jakarta EE packages were renamed.'],
    ['Why prefer `--release 8` to `-source 8 -target 8`?', ['It is faster', 'It also checks that you only use APIs that existed in 8', 'It enables previews'], 1, '-source/-target still compile against the current class library.'],
  ],
  cheat: ['Order: scan → upgrade build tool, libraries, agents → run old bytecode on the new JDK → raise --release → adopt features.', 'Class file major = feature + 44 (8 = 52, 17 = 61, 21 = 65, 25 = 69); too new → UnsupportedClassVersionError.', 'jdeps --jdk-internals · jdeprscan --for-removal · neither sees reflection.', '--release N checks syntax, bytecode and API; -source/-target do not check the API.', '8 → 11: add JAXB etc., -Xlog:gc*, G1 default, version string, no URLClassLoader cast.', '11 → 17: InaccessibleObjectException → upgrade libraries; CMS and Nashorn gone.', '17 → 21: UTF-8 default, dynamic agent warning, finalize/Locale deprecations.', '21 → 25: explicit annotation processors (23), Security Manager disabled (24), Unsafe/JNI warnings.', 'jakarta: servlet, persistence, validation move; javax.sql, crypto, net, naming stay.'],
}),
};
