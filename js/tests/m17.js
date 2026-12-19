export default {
'java-8': [
  ['m', 'When was Java 8 released (general availability)?', ['March 2014', 'September 2011', 'September 2017', 'March 2018'], 0, 'Java 8 went GA on 18 March 2014; Java 7 was July 2011 and Java 9 September 2017.'],
  ['m', 'What is a functional interface?', ['Any interface with default methods', 'An interface annotated with @FunctionalInterface only', 'An interface in java.util.function only', 'An interface with exactly one abstract method'], 3, 'One abstract method makes it a lambda target; the annotation is optional and only adds a compile-time check.'],
  ['m', 'Which bytecode instruction does javac emit at the site of a lambda expression?', ['invokevirtual', 'invokespecial', 'new', 'invokedynamic'], 3, 'invokedynamic bootstraps through LambdaMetafactory, which spins the implementing class at first use.'],
  ['m', 'What does `this` refer to inside a lambda written in an instance method?', ['The lambda object itself', 'Nothing: this is not allowed in lambdas', 'The functional interface type', 'The enclosing instance'], 3, 'Lambdas are lexically scoped: this is the enclosing object. In an anonymous class, this is the anonymous object.'],
  ['m', 'Why could a lambda not do `count++` on a local `int count` declared outside it?', ['Captured locals must be final or effectively final', 'Lambdas cannot read locals at all', 'int cannot be boxed inside a lambda', 'It compiles but is a race'], 0, 'Lambdas capture values, not variables, so the compiler requires effectively final locals.'],
  ['m', 'Why did Java 8 add default methods to interfaces?', ['To give interfaces fields', 'To replace abstract classes entirely', 'To allow private methods', 'So existing interfaces such as Collection could gain methods like stream() without breaking implementers'], 3, 'Interface evolution was the driver; private interface methods only came in Java 9.'],
  ['m', 'A class implements two unrelated interfaces that both declare `default void log()`. What happens?', ['Compile error unless the class overrides log(); it may call A.super.log()', 'The first interface listed wins', 'The JVM picks one at random', 'The second interface wins'], 0, 'An unresolved conflict must be overridden; X.super.m() selects one default explicitly.'],
  ['m', 'When does a stream pipeline actually process elements?', ['When each intermediate operation is called', 'When the stream is created', 'In a background thread immediately', 'When the terminal operation is called'], 3, 'Intermediate operations are lazy; the terminal operation pulls elements through the whole pipeline.'],
  ['m', 'What happens when you call a second terminal operation on the same stream?', ['IllegalStateException: stream has already been operated upon or closed', 'It re-runs from the source', 'It returns an empty result', 'It returns the cached result'], 0, 'Streams are single-use; keep the source or a Supplier<Stream<T>> to traverse again.'],
  ['m', 'Which use of `Optional` is the one its designers intended?', ['As the return type of a query that may find nothing', 'As a field type in entities', 'As a method parameter type', 'As an element type in collections'], 0, 'Optional is a return-type tool; it is not Serializable and adds noise elsewhere.'],
  ['m', 'What is the difference between `orElse(x())` and `orElseGet(this::x)`?', ['None', 'orElseGet evaluates eagerly', 'orElse throws on empty', 'orElse evaluates x() even when a value is present; orElseGet calls it only when empty'], 3, 'orElse takes a value, so its argument is always computed first.'],
  ['m', 'Which JSR defined the `java.time` API?', ['JSR 310', 'JSR 335', 'JSR 166', 'JSR 308'], 0, 'JSR 310 (Date and Time API); JSR 335 is lambdas, 166 concurrency utilities, 308 type annotations.'],
  ['m', 'Where does `CompletableFuture.supplyAsync(supplier)` run the supplier when no executor is passed?', ['On a new platform thread per call', 'On the calling thread', 'On ForkJoinPool.commonPool()', 'On a virtual thread'], 2, 'The default async executor is the common pool (unless its parallelism is 1, then a new thread per task).'],
  ['m', 'What does `join()` on a failed `CompletableFuture` throw?', ['ExecutionException (checked)', 'The original exception unwrapped', 'Nothing; it returns null', 'CompletionException (unchecked) wrapping the cause'], 3, 'get() throws the checked ExecutionException; join() throws the unchecked CompletionException.'],
  ['m', 'What replaced PermGen in Java 8?', ['A bigger old generation', 'The code cache', 'Metaspace, in native memory', 'The young generation'], 2, 'JEP 122 removed the permanent generation; class metadata now lives in Metaspace.'],
  ['m', 'What is Metaspace’s default maximum size?', ['Unbounded unless -XX:MaxMetaspaceSize is set', '64 MB', 'A quarter of the heap', 'Equal to -Xmx'], 0, 'It grows on demand; in containers you usually cap it.'],
  ['m', 'What happened to the Nashorn JavaScript engine?', ['It became GraalJS', 'It is still in the JDK', 'Deprecated in Java 11 and removed in Java 15', 'Removed in Java 9'], 2, 'JEP 335 deprecated it, JEP 372 removed it; a standalone Nashorn exists on Maven Central.'],
  ['m', 'Which Map method is the one-line word counter?', ['counts.put(w, counts.get(w) + 1)', 'counts.compute(w, 1)', 'counts.putIfAbsent(w, 1)', 'counts.merge(w, 1, Integer::sum)'], 3, 'merge inserts 1 when absent and otherwise combines old and new with Integer::sum.'],
  ['m', 'What does `Collectors.toMap(k, v)` do when two elements produce the same key?', ['Keeps the first', 'Keeps the last', 'Throws IllegalStateException', 'Builds a list'], 2, 'Pass a merge function as the third argument to resolve duplicates.'],
  ['m', 'What is the minimum Java version for Spring Boot 3 and Spring Framework 6?', ['Java 8', 'Java 11', 'Java 17', 'Java 21'], 2, 'Spring Boot 3 (Nov 2022) moved to Java 17 and the jakarta namespace.'],
  ['o', `Function<Integer, Integer> inc = x -> x + 1;
Function<Integer, Integer> dbl = x -> x * 2;
System.out.println(inc.andThen(dbl).apply(5) + " " + inc.compose(dbl).apply(5));`, ['11 12', '12 12', '12 11', '11 11'], 2, 'andThen runs inc first: (5+1)*2 = 12. compose runs dbl first: 5*2+1 = 11.'],
  ['o', `List<String> names = Arrays.asList("bo", "al", "cy");
names.sort(Comparator.naturalOrder());
System.out.println(names);`, ['[bo, al, cy]', '[al, bo, cy]', 'UnsupportedOperationException', '[cy, bo, al]'], 1, 'Arrays.asList is fixed-size but not immutable: sort and set work, add and remove throw.'],
  ['o', `List<Integer> xs = Arrays.asList(3, 1, 4, 1, 5);
System.out.println(xs.stream().filter(x -> x > 1).map(x -> x * 10).reduce(0, Integer::sum));`, ['140', '120', '150', '130'], 1, '3, 4 and 5 pass the filter: 30 + 40 + 50 = 120.'],
  ['o', `Optional<String> o = Optional.of("java");
System.out.println(o.map(String::length).filter(n -> n > 5).orElse(-1));`, ['4', '-1', 'Optional[4]', 'Optional.empty'], 1, 'map gives Optional[4], filter removes it because 4 > 5 is false, orElse returns -1.'],
  ['o', `Map<String, Integer> m = new TreeMap<>();
for (String w : "a b a c a b".split(" ")) m.merge(w, 1, Integer::sum);
System.out.println(m);`, ['{a=1, b=1, c=1}', '{c=1, b=2, a=3}', '{a=3, b=2, c=1}', '{a=3, c=1, b=2}'], 2, 'merge counts each word; TreeMap prints keys in order.'],
  ['o', `Stream<String> s = Stream.of("x", "y");
System.out.println(s.count());
try {
    System.out.println(s.count());
} catch (IllegalStateException e) {
    System.out.println("ISE");
}`, ['2\n2', '2\nISE', '2\n0', 'ISE'], 1, 'The first count consumes the stream; the second terminal call throws IllegalStateException.'],
  ['o', `System.out.println(IntStream.range(1, 5).boxed().collect(Collectors.partitioningBy(i -> i % 2 == 0)));`, ['{true=[2, 4], false=[1, 3]}', '{false=[1, 3], true=[2, 4]}', '{false=[1, 3, 5], true=[2, 4]}', '[[1, 3], [2, 4]]'], 1, 'range(1, 5) is 1..4; partitioningBy always prints false first.'],
  ['o', `String r = java.util.concurrent.CompletableFuture.supplyAsync(() -> 6)
    .thenCompose(x -> java.util.concurrent.CompletableFuture.supplyAsync(() -> x * 7))
    .thenApply(String::valueOf)
    .join();
System.out.println(r + r.length());`, ['422', '42', '4221', '67'], 0, 'thenCompose flattens to 42; "42" + 2 is "422".'],
  ['o', `Map<String, List<Integer>> m = new TreeMap<>();
m.computeIfAbsent("odd", k -> new ArrayList<>()).add(1);
m.computeIfAbsent("even", k -> new ArrayList<>()).add(2);
m.computeIfAbsent("odd", k -> new ArrayList<>()).add(3);
System.out.println(m);`, ['{odd=[3], even=[2]}', '{even=[2], odd=[1, 3]}', '{odd=[1, 3], even=[2]}', '{even=[2], odd=[3]}'], 1, 'The second computeIfAbsent for "odd" returns the existing list; TreeMap orders even before odd.'],
  ['o', `LocalDate d = LocalDate.of(2014, 3, 18);
d.plusDays(1);
System.out.println(d + " " + d.plusMonths(11).getMonth());`, ['2014-03-19 FEBRUARY', '2014-03-18 FEBRUARY', '2014-03-18 MARCH', '2014-03-19 MARCH'], 1, 'java.time is immutable: plusDays(1) is discarded. March + 11 months is February 2015.'],
  ['o', `List<String> out = Stream.of("b", "a", "c").sorted(Comparator.reverseOrder()).collect(Collectors.toList());
System.out.println(String.join("-", out));`, ['a-b-c', 'b-a-c', 'c-b-a', '[c, b, a]'], 2, 'reverseOrder sorts descending; String.join puts dashes between the elements.'],
  ['o', `Supplier<List<String>> s = ArrayList::new;
List<String> a = s.get();
List<String> b = s.get();
a.add("x");
System.out.println(a.size() + " " + b.size() + " " + (a == b));`, ['1 1 true', '1 0 false', '1 0 true', '0 0 false'], 1, 'ArrayList::new is a constructor reference: each get() builds a new list.'],
  ['t', 'What did Java 8 change, and why is it called the biggest release since Java 5?', 'Java 8 added functions as values: lambdas and method references typed by functional interfaces, default and static methods so existing interfaces like Collection could gain stream() and forEach, the Stream API, Optional, java.time and CompletableFuture. On the JVM side, invokedynamic links lambdas and Metaspace replaced PermGen.\nIt changed how everyday code is written: loops became pipelines, anonymous classes became one-liners, Date/Calendar was replaced. Every later feature (records with streams, pattern matching in lambdas, virtual threads with executors) assumes it, which is why it is the baseline interviewers start from.'],
  ['t', 'How does a lambda differ from an anonymous inner class?', 'An anonymous class compiles to its own class file (Main$1), creates a new object each time, and has its own this and its own scope, so it can shadow variables. A lambda compiles to a private synthetic method plus an invokedynamic call site; LambdaMetafactory creates the implementing class at first use, and a non-capturing lambda is a cached singleton.\nInside a lambda, this is the enclosing instance and there is no new scope, so redeclaring an outer local is an error. Both can only capture effectively final locals. A lambda can only implement a functional interface; an anonymous class can extend a class or implement an interface with several methods.'],
  ['t', 'Explain the rules for resolving default-method conflicts.', 'Three rules apply in order. First, a method declared in a class or superclass always wins over any interface default. Second, if two interfaces provide the method and one extends the other, the more specific (sub-)interface wins. Third, if neither rule decides, the class has a compile error and must override the method itself.\nIn the override it can delegate explicitly with InterfaceName.super.method(), for example A.super.log(). These rules keep the diamond problem manageable because interfaces carry behaviour but no state, so there is never ambiguity about which fields exist.'],
  ['t', 'What is `Optional` for, and how is it misused?', 'Optional is a return type that makes “no result” explicit for queries like findFirst or a repository findById. The caller must decide what absence means: orElse, orElseGet, orElseThrow, or transform with map/flatMap/filter before unwrapping.\nMisuses: fields of type Optional (not Serializable, extra allocation), Optional parameters (callers just pass null or Optional.empty()), Optional inside collections (use an empty collection), calling get() without a check (NoSuchElementException), and orElse(expensiveCall()) which runs the call even when a value is present; orElseGet is lazy.'],
  ['t', 'Why did Java 8 replace PermGen with Metaspace, and what new risk does that bring?', 'PermGen was a fixed-size region of the heap for class metadata, sized with -XX:MaxPermSize. Apps that loaded many classes or redeployed web apps in a server hit OutOfMemoryError: PermGen space, and tuning it was guesswork. JEP 122 moved class metadata to Metaspace in native memory, which grows on demand and is released when the class loader is collected.\nThe risk is that Metaspace is unbounded by default: a class-loader leak (for example a thread-local holding a reference to a web app class loader) now grows native memory until the container is killed instead of failing early. Set -XX:MaxMetaspaceSize and watch for OutOfMemoryError: Metaspace.'],
  ['t', 'How do `CompletableFuture` and the old `Future` differ?', 'Future (Java 5) can only be cancelled, polled with isDone, or blocked on with get; you cannot attach a callback or combine two futures without blocking a thread. CompletableFuture (Java 8) implements Future and CompletionStage, so you chain work: thenApply to map, thenCompose to chain another async call, thenCombine to join two, allOf/anyOf for groups, exceptionally/handle for errors.\nIt can also be completed manually with complete(value) or completeExceptionally(ex), which makes it the adapter for callback APIs. Pitfalls: the default executor is the common ForkJoinPool, so blocking I/O there starves parallel streams; pass your own executor.'],
  ['t', 'Name three Java 8 stream mistakes you would flag in code review.', 'First, side effects: list.parallelStream().forEach(result::add) on a plain ArrayList is a data race; use collect(toList()). Mutating captured state through an array or AtomicInteger to count is usually a disguised reduction.\nSecond, Collectors.toMap without a merge function throws IllegalStateException on duplicate keys, and the resulting HashMap has no order. Third, reusing a stream after a terminal operation throws IllegalStateException, and relying on peek for real work fails because peek may not run (count() on a sized source skips it since Java 9). Also: parallelStream on small or I/O-bound work only adds overhead.'],
  ['t', 'Your team runs Java 8 with all JDK security patches applied. Why might you still push for an upgrade?', 'The JDK itself can stay patched through vendors like Temurin, Corretto or Zulu, but the ecosystem has moved: Spring Boot 3 and Spring Framework 6 require Java 17, Hibernate 6 and many libraries dropped 8, so the app is stuck on old dependency lines whose own CVEs stop being fixed.\nThere are also concrete technical gains: records, text blocks, var, switch expressions, pattern matching, virtual threads, better G1, ZGC, compact strings and smaller object headers, faster startup with CDS/AOT cache, and better container support. The upgrade cost grows every year the gap widens.'],
  ['t', 'What are type annotations and repeating annotations (Java 8)?', 'Type annotations (JSR 308) let annotations appear wherever a type is used, not only on declarations: List<@NonNull String>, new @Interned MyObject(), casts and throws clauses. The compiler stores them in the class file; tools like the Checker Framework, Error Prone and JSpecify-based null checkers use them to find bugs at compile time.\nRepeating annotations allow the same annotation twice on one element. The annotation type is marked @Repeatable(Schedules.class), and the compiler wraps the repeats in the container annotation; getAnnotationsByType reads them back. Spring uses this for things like @PropertySource repeated on a configuration class.'],
  ['t', 'What is `invokedynamic` and why did lambdas use it instead of anonymous classes under the hood?', 'invokedynamic (added in Java 7 for dynamic languages) is a call instruction whose target is decided at run time by a bootstrap method, then linked permanently to that call site. For lambdas, the bootstrap is LambdaMetafactory.metafactory, which generates a class implementing the functional interface and returns a factory for it.\nUsing it instead of compiling anonymous classes keeps class files small (no Main$1.class per lambda), lets non-capturing lambdas be singletons, and leaves the JDK free to change the strategy later without recompiling user code. String concatenation moved to invokedynamic in Java 9 (StringConcatFactory) for the same reason.'],
  ['c', 'Word count with merge', 'Write `class Words` with `static java.util.Map<String, Integer> count(String text)` returning a `TreeMap` of each space-separated word to its count (ignore empty words; an empty or blank string gives an empty map). Use `Map.merge`.', `class Words {
    static java.util.Map<String, Integer> count(String text) {
        return new java.util.TreeMap<>();
    }
}`, `checkEq("{a=2, b=1}", Words.count("a b a").toString(), "basic");
checkEq("{be=2, not=1, or=1, to=2}", Words.count("to be or not to be").toString(), "phrase");
checkEq("{}", Words.count("   ").toString(), "blank");
checkEq("{x=2}", Words.count(" x  x ").toString(), "extra spaces");`, `import java.util.*;

class Words {
    static Map<String, Integer> count(String text) {
        Map<String, Integer> m = new TreeMap<>();
        for (String w : text.trim().split("\\\\s+")) if (!w.isEmpty()) m.merge(w, 1, Integer::sum);
        return m;
    }
}`],
  ['c', 'Group by length with streams', 'Write `class Grouping` with `static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words)` returning a `TreeMap` from word length to the words of that length, in input order, using a stream and `Collectors.groupingBy`.', `class Grouping {
    static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words) {
        return new java.util.TreeMap<>();
    }
}`, `checkEq("{2=[go], 4=[java, rust]}", Grouping.byLength(List.of("java", "go", "rust")).toString(), "basic");
checkEq("{}", Grouping.byLength(List.of()).toString(), "empty");
check(Grouping.byLength(List.of("b", "a")) instanceof TreeMap, "TreeMap");
checkEq(List.of("b", "a"), Grouping.byLength(List.of("b", "a")).get(1), "input order kept");`, `import java.util.*;
import java.util.stream.*;

class Grouping {
    static Map<Integer, List<String>> byLength(List<String> words) {
        return words.stream().collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
    }
}`],
  ['c', 'From anonymous class to comparator chain', 'Write `class Sorter` with `static java.util.List<String> sorted(java.util.List<String> in)` that returns a new list sorted by length, then alphabetically, without changing the input. Use `Comparator.comparing(...).thenComparing(...)`.', `class Sorter {
    static java.util.List<String> sorted(java.util.List<String> in) {
        java.util.List<String> out = new java.util.ArrayList<>(in);
        out.sort(new java.util.Comparator<String>() {
            public int compare(String a, String b) { return a.compareTo(b); }
        });
        return out;
    }
}`, `List<String> in = new ArrayList<>(List.of("pear", "fig", "apple", "kiwi"));
checkEq(List.of("fig", "kiwi", "pear", "apple"), Sorter.sorted(in), "length then alpha");
checkEq(List.of("pear", "fig", "apple", "kiwi"), in, "input unchanged");
checkEq(List.of(), Sorter.sorted(List.of()), "empty");`, `import java.util.*;

class Sorter {
    static List<String> sorted(List<String> in) {
        List<String> out = new ArrayList<>(in);
        out.sort(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));
        return out;
    }
}`],
],
'java-9-11': [
  ['m', 'Which release was the first to follow the six-month release cadence?', ['Java 9', 'Java 11', 'Java 12', 'Java 10'], 3, 'Java 9 was the last big release (Sept 2017); Java 10 (March 2018) started the March/September train.'],
  ['m', 'Which of these is an LTS release?', ['Java 10', 'Java 9', 'Java 13', 'Java 11'], 3, 'LTS releases are 8, 11, 17, 21, 25; 9 and 10 got six months of updates.'],
  ['m', 'In `module-info.java`, what does `exports com.shop.api;` do?', ['Opens it for deep reflection', 'Declares a dependency', 'Publishes the module to Maven', 'Makes the package’s public types accessible to other modules'], 3, 'exports grants compile-time and run-time access to public types; opens is for reflection; requires declares dependencies.'],
  ['m', 'What does `jlink` produce?', ['A fat jar', 'A native executable', 'A custom runtime image containing only the needed modules', 'A Docker image'], 2, 'jlink assembles a trimmed JRE from the JDK modules your app requires.'],
  ['m', 'How does code on the classpath relate to the module system?', ['It no longer runs on Java 9+', 'It must be converted to modules', 'It runs as the unnamed module, which reads all other modules', 'It only runs with --illegal-access'], 2, 'The classpath keeps working; most applications never write module-info.java.'],
  ['m', 'What does `List.of("a", "b").add("c")` do?', ['Returns a new list', 'Adds c', 'Throws UnsupportedOperationException', 'Throws NullPointerException'], 2, 'The Java 9 factories return unmodifiable lists.'],
  ['m', 'What does `Map.of("k", 1, "k", 2)` do?', ['Throws IllegalArgumentException (duplicate key)', 'Keeps 2', 'Keeps 1', 'Returns an empty map'], 0, 'Set.of and Map.of reject duplicates at creation.'],
  ['m', 'Why should a test never assert the iteration order of `Set.of(...)`?', ['Set.of sorts its elements', 'It is always insertion order', 'Sets have no iteration', 'Its iteration order is randomised per JVM run'], 3, 'A per-run salt changes the order, exposing accidental order dependencies early.'],
  ['m', 'Which Java version allowed `private` methods in interfaces?', ['Java 8', 'Java 10', 'Java 11', 'Java 9'], 3, 'Java 8 had default and static methods; Java 9 added private ones to share code.'],
  ['m', 'What is the difference between `takeWhile` and `filter`?', ['None', 'filter is lazy, takeWhile is not', 'takeWhile only works on parallel streams', 'takeWhile stops at the first element that fails the predicate; filter tests every element'], 3, 'takeWhile(n < 4) on [1, 5, 2] gives [1]; filter gives [1, 2].'],
  ['m', 'Where can `var` NOT be used?', ['Local variables with an initializer', 'Enhanced for loop variables', 'Fields and method parameters', 'Lambda parameters (Java 11)'], 2, 'var is for locals (and lambda parameters since 11), never fields, parameters or return types.'],
  ['m', 'Why can old code with a variable named `var` still compile on Java 10?', ['var is a reserved type name, not a keyword', 'The compiler renames it', 'It cannot: it is a keyword', 'Only with --release 8'], 0, 'var is a reserved type name, so it remains legal as a variable, method or package name.'],
  ['m', 'Which JEP standardised `java.net.http.HttpClient` in Java 11?', ['JEP 110', 'JEP 517', 'JEP 330', 'JEP 321'], 3, 'JEP 110 incubated it in 9; JEP 321 made it standard in 11; JEP 517 added HTTP/3 in 26.'],
  ['m', 'How does `strip()` differ from `trim()`?', ['strip removes Unicode whitespace (Character.isWhitespace); trim removes only chars <= U+0020', 'They are identical', 'trim removes Unicode whitespace', 'strip also removes inner spaces'], 0, 'strip handles characters like U+2003 (em space) that trim leaves.'],
  ['m', 'What does Java 11’s `java Hello.java` do?', ['Fails: javac is required', 'Opens JShell', 'Writes Hello.class then runs it', 'Compiles the file in memory and runs it'], 3, 'JEP 330 single-file source launch; nothing is written to disk.'],
  ['m', 'Which collector became the default in Java 9?', ['Parallel', 'CMS', 'G1', 'ZGC'], 2, 'JEP 248 made G1 the default on server-class machines.'],
  ['m', 'What does Epsilon GC (Java 11) do?', ['Collects only the young generation', 'Allocates but never reclaims memory', 'Concurrent compaction', 'Reference counting'], 1, 'A no-op collector for benchmarks and very short-lived jobs.'],
  ['m', 'A Java 8 app uses `javax.xml.bind.JAXBContext`. What happens on Java 11?', ['It works unchanged', 'It fails: JAXB was removed (JEP 320); add jakarta.xml.bind-api and a runtime', 'Only a warning is printed', 'It runs JAXB from Nashorn'], 1, 'Java 11 removed the Java EE modules; the APIs now come from Maven artifacts.'],
  ['m', 'What happened to deep reflection into JDK internals across versions?', ['Allowed forever', 'Warning on 9–15, denied by default on 16, no switch on 17', 'Denied from Java 9', 'Only allowed with a security manager'], 1, 'Strong encapsulation was phased in; --add-opens is the explicit escape hatch.'],
  ['m', 'Which tool lists an application’s uses of JDK-internal APIs?', ['jlink', 'jshell', 'jdeps --jdk-internals', 'jcmd'], 2, 'jdeps reports internal API use and suggests replacements.'],
  ['o', `List<Integer> xs = List.of(2, 4, 5, 6, 8);
System.out.println(xs.stream().takeWhile(n -> n % 2 == 0).count() + " " + xs.stream().filter(n -> n % 2 == 0).count());`, ['4 4', '2 4', '2 2', '5 4'], 1, 'takeWhile stops at 5 (two elements); filter keeps all four even numbers.'],
  ['o', `System.out.println(Stream.iterate(1, n -> n <= 20, n -> n * 2).map(String::valueOf).collect(Collectors.joining(",")));`, ['1,2,4,8,16,32', '2,4,8,16', '1,2,4,8,16', '1,2,4,8'], 2, 'The hasNext test stops before 32.'],
  ['o', `try {
    System.out.println(List.of(1, 2).contains(null));
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['false', 'NPE', 'true', 'null'], 1, 'List.of collections reject null even in contains.'],
  ['o', `System.out.println(Arrays.asList(1, null).contains(null) + " " + "  ".isBlank() + " " + "".isEmpty());`, ['true true true', 'false true true', 'NPE', 'true false true'], 0, 'Arrays.asList allows null; a string of spaces is blank; "" is empty.'],
  ['o', `String s = "a\\nb\\r\\nc\\n";
System.out.println(s.lines().count() + " " + s.split("\\n").length);`, ['3 3', '4 3', '3 4', '4 4'], 0, 'lines() handles \\n and \\r\\n and ignores the final terminator; split drops the trailing empty string.'],
  ['o', `var list = new ArrayList<>(List.of("x"));
var copy = List.copyOf(list);
list.add("y");
System.out.println(list.size() + " " + copy.size());`, ['2 2', '1 1', '2 1', '1 2'], 2, 'List.copyOf makes an unmodifiable snapshot; later changes to list do not show in it.'],
  ['o', `Optional<String> a = Optional.empty();
System.out.println(a.or(() -> Optional.of("b")).map(String::toUpperCase).orElse("none")
    + " " + a.stream().count());`, ['B 0', 'none 0', 'B 1', 'b 0'], 0, 'or supplies Optional[b], mapped to B; an empty Optional streams zero elements.'],
  ['o', `System.out.println("-".repeat(3) + "=" + "ab".repeat(0).length() + "=" + " x ".strip().length());`, ['---=0=1', '---=2=3', '---=0=3', '-=0=1'], 0, 'repeat(0) is ""; strip removes both spaces, leaving "x".'],
  ['o', `List<String> words = List.of("a", "", " ", "b");
System.out.println(words.stream().filter(Predicate.not(String::isBlank)).collect(Collectors.toList()));`, ['[a, b]', '[a,  , b]', '[a, , b]', '[ , a, b]'], 0, 'isBlank is true for "" and " "; not(...) keeps only a and b.'],
  ['o', `var total = 0;
for (var s : List.of("10", "20", "5")) total += Integer.parseInt(s);
System.out.println(total);`, ['10205', '35', '0', 'compile error'], 1, 'var total is an int; each string is parsed and added.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("b", 2, "a", 1, "c", 3));
m.replaceAll((k, v) -> v * 10);
System.out.println(m);`, ['{b=20, a=10, c=30}', '{a=10, b=20, c=30}', '{a=1, b=2, c=3}', 'UnsupportedOperationException'], 1, 'The TreeMap copy is mutable and ordered; replaceAll multiplies every value.'],
  ['o', `try {
    Set.of("x", "y", "x");
    System.out.println("ok");
} catch (IllegalArgumentException e) {
    System.out.println("dup");
}`, ['ok', 'dup', '[x, y]', 'NPE'], 1, 'Set.of rejects duplicate elements with IllegalArgumentException.'],
  ['t', 'What is JPMS and do you need to use it in an application?', 'The Java Platform Module System (Java 9, Project Jigsaw) groups packages into modules described by module-info.java: requires lists dependencies, exports lists the packages others may use, opens grants reflective access. It gives reliable configuration (missing modules fail at startup) and strong encapsulation (non-exported packages are hidden even if public).\nMost applications still run on the classpath as the unnamed module and never write a module-info. They still benefit: the JDK itself is modular, internals are encapsulated, and jlink can build a small custom runtime for containers. Libraries should at least declare an Automatic-Module-Name.'],
  ['t', 'Compare `List.of`, `Arrays.asList`, `Collections.unmodifiableList` and `List.copyOf`.', 'List.of (9) creates a new unmodifiable list, rejects nulls (even contains(null) throws) and is a value snapshot. Arrays.asList is a fixed-size view over an array: set works and writes through to the array, add/remove throw, nulls are allowed.\nCollections.unmodifiableList is a read-only view: you cannot modify through it, but changes to the underlying list show through. List.copyOf (10) makes an unmodifiable snapshot of any collection and rejects nulls; if the input is already an immutable List.of list it may return it unchanged.'],
  ['t', 'When is `var` a good idea and when is it harmful?', 'Good: when the type is obvious from the right-hand side (var users = new ArrayList<User>(), var in = Files.newBufferedReader(p)), in for loops over entries with long generic types, and in try-with-resources. It removes noise without hiding information, and the variable is still statically typed.\nHarmful: when the initializer is a method call whose return type the reader cannot see (var r = service.handle(x)), with literals where the inferred type surprises (var n = 1 is int, not long), and with the empty diamond (var l = new ArrayList<>() becomes ArrayList<Object>). It cannot be used for fields, parameters or return types.'],
  ['t', 'Explain the six-month release cadence and the LTS model.', 'Since Java 10 the JDK ships every March and September with whatever features are ready; unfinished features wait for the next train, often first as preview or incubator. A non-LTS release gets updates only until the next release, six months later.\nVendors designate LTS releases (11, 17, 21, 25, then every two years) and patch them for many years. Teams typically run LTS in production and try each six-month release in CI to catch breaking changes and to evaluate previews. Upgrading LTS to LTS every two years is now a normal, smaller step than the 8 to 11 jump was.'],
  ['t', 'What broke when teams upgraded from Java 8 to 11?', 'Removed modules: JAXB, JAX-WS, javax.activation, javax.annotation, CORBA and JTA left the JDK (JEP 320), so builds needed jakarta.* or javax.* artifacts. JavaFX and Java Web Start were unbundled, and Nashorn was deprecated.\nEncapsulation: deep reflection into JDK internals printed illegal-access warnings and later failed; old Lombok, Mockito, ASM and serialization libraries needed upgrades. Smaller breakers: the version string format, the system class loader no longer being a URLClassLoader, sun.misc classes removed, and new reserved names like _ and var. jdeps --jdk-internals and upgrading libraries first are the standard approach.'],
  ['t', 'What is `HttpClient` (Java 11) and how does it improve on `HttpURLConnection`?', 'java.net.http.HttpClient is a modern client in the JDK: builder-configured (timeouts, redirects, proxy, executor, HTTP version), immutable HttpRequest objects, and BodyHandlers that turn responses into strings, byte arrays, files, line streams or reactive subscribers.\nIt supports HTTP/2 with fallback to 1.1, WebSocket, and async calls via sendAsync returning a CompletableFuture. HttpURLConnection was stateful, blocking, HTTP/1.1 only and awkward to use. A client should be created once and shared; since Java 21 it is AutoCloseable, and Java 26 added HTTP/3.'],
  ['t', 'What are compact strings (Java 9) and why do they matter?', 'Before Java 9 a String held a char[], two bytes per character even for plain ASCII. JEP 254 changed the field to a byte[] plus a coder flag: if every character fits in Latin-1 the string stores one byte per character, otherwise it uses UTF-16 as before.\nSince strings are often the largest share of heap in business applications, this roughly halves their memory and improves cache behaviour, with no API change. It is on by default (-XX:-CompactStrings disables it). Together with indy string concatenation (JEP 280) it is why the same app often uses less heap on 11 than on 8.'],
  ['t', 'What are ZGC and Epsilon, introduced in Java 11?', 'ZGC (JEP 333) is a concurrent, region-based collector that does marking and compaction while the application runs, using coloured pointers and load barriers, aiming for pauses under 10 ms regardless of heap size. It was experimental in 11, production-ready in 15, and gained a generational mode in 21 that became the only mode in 23.\nEpsilon (JEP 318) allocates memory but never collects it; when the heap is full, the JVM exits with OutOfMemoryError. It is useful for measuring allocation pressure, for benchmarks that should not be disturbed by GC, and for extremely short-lived jobs.'],
  ['t', 'What does `jdeps` do and how would you use it in a migration?', 'jdeps analyses class files and jars and prints their package and module dependencies. With --jdk-internals it lists every use of internal JDK APIs (sun.misc, com.sun.*) and suggests public replacements; with --print-module-deps it lists the JDK modules the app needs, which is the input for jlink.\nIn a migration, run it over the application and all dependency jars first. Internal API use in your own code gets fixed; in libraries it tells you which ones must be upgraded. It is also how you discover that you were using JAXB or javax.annotation from the JDK without declaring it.'],
  ['t', 'Name five small Java 9–11 APIs you would use to clean up Java 8 code.', 'List.of/Map.of for constants instead of Arrays.asList or static initialiser blocks; Optional.ifPresentOrElse, or and isEmpty instead of isPresent/get pairs; Stream.iterate with a predicate and takeWhile instead of loops with breaks; String.isBlank, strip, lines and repeat instead of Apache Commons helpers.\nAlso Files.readString/writeString instead of reading bytes and decoding, Predicate.not for negated method references, Collection.toArray(String[]::new), Optional.orElseThrow() instead of get(), and try-with-resources on an existing effectively final variable. Each removes a dependency or a few lines of boilerplate.'],
  ['c', 'Non-blank lines', 'Write `class Text` with `static java.util.List<String> nonBlankLines(String s)` returning each line of `s` (split with `lines()`), stripped with `strip()`, skipping blank lines.', `class Text {
    static java.util.List<String> nonBlankLines(String s) {
        return java.util.Arrays.asList(s.split("\\n"));
    }
}`, `checkEq(List.of("a", "b"), Text.nonBlankLines("  a \\n\\n b\\n"), "basic");
checkEq(List.of("x", "y"), Text.nonBlankLines("x\\r\\n   \\r\\ny"), "CRLF and blank");
checkEq(List.of(), Text.nonBlankLines(""), "empty");
checkEq(List.of("z"), Text.nonBlankLines("\\u2003z\\u2003"), "unicode whitespace");`, `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

class Text {
    static List<String> nonBlankLines(String s) {
        return s.lines().map(String::strip).filter(Predicate.not(String::isBlank)).collect(Collectors.toList());
    }
}`],
  ['c', 'Leading run', 'Write `class Runs` with `static java.util.List<Integer> rising(java.util.List<Integer> xs)` returning the longest prefix in which each element is greater than the one before it (use `takeWhile` with a little state, or a loop). The result must be unmodifiable.', `class Runs {
    static java.util.List<Integer> rising(java.util.List<Integer> xs) {
        return new java.util.ArrayList<>(xs);
    }
}`, `checkEq(List.of(1, 3, 7), Runs.rising(List.of(1, 3, 7, 2, 9)), "prefix");
checkEq(List.of(), Runs.rising(List.of()), "empty");
checkEq(List.of(5), Runs.rising(List.of(5, 5, 6)), "equal stops");
boolean threw = false;
try { Runs.rising(List.of(1, 2)).add(3); } catch (UnsupportedOperationException e) { threw = true; }
check(threw, "unmodifiable");`, `import java.util.*;

class Runs {
    static List<Integer> rising(List<Integer> xs) {
        List<Integer> out = new ArrayList<>();
        for (Integer x : xs) {
            if (!out.isEmpty() && x <= out.get(out.size() - 1)) break;
            out.add(x);
        }
        return List.copyOf(out);
    }
}`],
  ['c', 'Boxed banner', 'Write `class Banner` with `static String box(String text)` that returns three lines joined with `\\n`: a border `+` + `-` repeated (length + 2) + `+`, then `| text |`, then the border again. Use `String.repeat`.', `class Banner {
    static String box(String text) {
        return "| " + text + " |";
    }
}`, `checkEq("+----+\\n| hi |\\n+----+", Banner.box("hi"), "hi");
checkEq("+--+\\n|  |\\n+--+", Banner.box(""), "empty");
checkEq("+-------------+\\n| Java 11 LTS |\\n+-------------+", Banner.box("Java 11 LTS"), "phrase");`, `class Banner {
    static String box(String text) {
        String border = "+" + "-".repeat(text.length() + 2) + "+";
        return border + "\\n| " + text + " |\\n" + border;
    }
}`],
],
'java-12-17': [
  ['m', 'In which version did switch expressions become final?', ['Java 14', 'Java 12', 'Java 16', 'Java 17'], 0, 'Preview in 12 and 13, final in 14 (JEP 361).'],
  ['m', 'What does `yield` do?', ['Returns a value from a block inside a switch expression', 'Pauses a thread', 'Returns from the enclosing method', 'Breaks out of a loop'], 0, 'yield gives the value of a block-bodied case in a switch expression.'],
  ['m', 'What happens when a switch expression over an enum lists every constant and no default?', ['Compile error: default required', 'It returns null for new constants', 'Runtime warning', 'It is exhaustive; the compiler adds a throwing default for unknown constants'], 3, 'Covering all constants is exhaustive; a constant added later without recompiling throws at run time.'],
  ['m', 'Can arrow labels and colon labels be mixed in one switch?', ['Yes', 'Only in statements', 'No, a switch uses one form', 'Only with yield'], 2, 'javac rejects mixing the two label kinds in a single switch.'],
  ['m', 'In which version did text blocks become final?', ['Java 13', 'Java 14', 'Java 15', 'Java 17'], 2, 'Preview in 13 and 14, final in 15 (JEP 378).'],
  ['m', 'What determines how much indentation a text block removes?', ['The smallest indentation among non-blank lines and the closing delimiter', 'A fixed 4 spaces', 'The indentation of the opening """', 'Nothing is removed'], 0, 'Incidental whitespace is the common minimum, including the closing delimiter line.'],
  ['m', 'What does `\\s` mean in a text block?', ['A regex whitespace class', 'A newline', 'A tab', 'A single space that is not stripped as trailing whitespace'], 3, '\\s translates to a space and protects trailing spaces from stripping.'],
  ['m', 'What does a `\\` at the end of a text block line do?', ['Joins the next line without a newline', 'Adds a backslash', 'Ends the text block', 'Inserts a tab'], 0, 'The line-continuation escape suppresses the newline.'],
  ['m', 'What accessor does `record Point(int x, int y)` generate for x?', ['getX()', 'x (public field)', 'getx()', 'x()'], 3, 'Record accessors use the component name with no get prefix.'],
  ['m', 'Which statement about records is true?', ['They can extend another class', 'They can declare instance fields', 'They are implicitly final and can implement interfaces', 'Their fields are mutable'], 2, 'Records extend java.lang.Record, are final, have only component fields and may implement interfaces.'],
  ['m', 'Where does validation go in a record?', ['In a compact canonical constructor', 'In a setter', 'In toString', 'In a static block'], 0, 'Record R { if (...) throw ...; } runs before the fields are assigned.'],
  ['m', 'Why is a record with a `List<String>` component only shallowly immutable?', ['Records copy lists automatically', 'Lists cannot be record components', 'Records are deeply immutable', 'The field cannot be reassigned, but the list it points to can still be changed unless you copy it'], 3, 'Use List.copyOf in the compact constructor for a deep-enough copy.'],
  ['m', 'Which use of a pattern variable compiles?', ['if (!(o instanceof String s)) return; System.out.println(s.length());', 'if (o instanceof String s || s.isEmpty())', 'if (o instanceof String s) {} s.length();', 'o instanceof String s ? 0 : s.length()'], 0, 'Flow scoping: after the negated test returns, s is definitely matched.'],
  ['m', 'What must a permitted subclass of a sealed class be?', ['abstract', 'a record', 'in another module', 'final, sealed or non-sealed'], 3, 'Each permitted subtype must state how it continues the hierarchy.'],
  ['m', 'When can the `permits` clause of a sealed type be omitted?', ['Never', 'When the permitted subtypes are declared in the same source file', 'When they are records', 'When the type is an interface'], 1, 'The compiler infers permits from subtypes in the same compilation unit.'],
  ['m', 'Which flag made helpful NPE messages default from Java 15?', ['-XX:+ShowCodeDetailsInExceptionMessages', '-Xverbose:npe', '-g', '-XX:+HelpfulNPE'], 0, 'Opt-in in 14 with this flag; on by default in 15; -g adds variable names.'],
  ['m', 'What is the difference between `stream.toList()` and `collect(Collectors.toList())`?', ['None', 'toList() returns an unmodifiable list; Collectors.toList() gives a mutable ArrayList in practice', 'toList() rejects nulls', 'Collectors.toList() is unmodifiable'], 1, 'Stream.toList (16) is unmodifiable and accepts nulls.'],
  ['m', 'Which collector was removed in Java 14?', ['Parallel', 'Serial', 'CMS', 'G1'], 2, 'JEP 363 removed Concurrent Mark Sweep; its flag was ignored on 14 and prevents startup from 15.'],
  ['m', 'What did JEP 403 in Java 17 do?', ['Added records', 'Removed --illegal-access, strongly encapsulating JDK internals', 'Made ZGC default', 'Removed the Security Manager'], 1, 'Only explicit --add-opens can open JDK internals from 17.'],
  ['m', 'Why is Java 17 the minimum for Spring Boot 3?', ['Spring Boot 3 uses virtual threads', 'Spring 6 adopted the jakarta namespace and Java 17 features such as records and sealed types as its baseline', 'Java 17 is the first LTS', 'Java 11 is no longer patched'], 1, 'Spring Framework 6 set 17 as its floor; virtual threads need 21.'],
  ['o', `String day = "TUE";
int n = switch (day) {
    case "MON", "TUE" -> 1;
    case "WED" -> {
        int x = 2;
        yield x * 2;
    }
    default -> 0;
};
System.out.println(n);`, ['0', '1', '4', '2'], 1, 'TUE matches the first arrow label; arrows never fall through.'],
  ['o', `String s = """
    a
      b
    """;
System.out.println(s.length() + " " + s.lines().count());`, ['6', '8 2', '6 2', '7 2'], 2, 'Common indent 4 is removed: "a\\n  b\\n" is 6 characters on 2 lines.'],
  ['o', `String s = """
    hi \\
    there""";
System.out.println("[" + s + "]");`, ['[hi there]', '[hi \\nthere]', '[hithere]', '[hi\\nthere]'], 0, 'The trailing \\ joins the lines; the closing delimiter on the text line means no final newline.'],
  ['o', `record P(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        System.out.println(new P(1, 2) + " " + new P(1, 2).equals(new P(1, 2)) + " " + (new P(1, 2) == new P(1, 2)));
    }
}`, ['P@1b6d3586 false false', 'P[x=1, y=2] true true', 'P[x=1, y=2] true false', '(1, 2) true false'], 2, 'Records get value-based toString and equals, but == still compares references.'],
  ['o', `record Range(int lo, int hi) {
    Range {
        if (lo > hi) { int t = lo; lo = hi; hi = t; }
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Range(5, 2));
    }
}`, ['Range[lo=5, hi=2]', 'IllegalArgumentException', 'compile error', 'Range[lo=2, hi=5]'], 3, 'A compact constructor may reassign the parameters; the fields get the final values.'],
  ['o', `Object o = 42;
String r = o instanceof Integer i && i > 40 ? "big " + (i + 1) : "other";
System.out.println(r);`, ['other', 'big 43', 'big 421', 'big 42'], 1, 'The pattern binds i, usable after && and in the true branch.'],
  ['o', `List<Integer> a = Stream.of(1, 2).toList();
List<Integer> b = Stream.of(1, 2).collect(Collectors.toList());
b.add(3);
try {
    a.add(3);
} catch (UnsupportedOperationException e) {
    System.out.print("UOE ");
}
System.out.println(a + " " + b);`, ['[1, 2, 3] [1, 2, 3]', 'UOE [1, 2] [1, 2, 3]', 'UOE [1, 2] [1, 2]', '[1, 2] [1, 2, 3]'], 1, 'Stream.toList is unmodifiable; Collectors.toList returns an ArrayList.'],
  ['o', `var r = Stream.of(3, 4, 5).collect(Collectors.teeing(
    Collectors.minBy(Comparator.<Integer>naturalOrder()),
    Collectors.maxBy(Comparator.<Integer>naturalOrder()),
    (min, max) -> max.get() - min.get()));
System.out.println(r);`, ['5', '3', 'Optional[2]', '2'], 3, 'teeing runs both collectors in one pass: 5 - 3 = 2.'],
  ['o', `System.out.print("x\\ny".indent(1));
String t = "ok".transform(s -> s + s.length());
System.out.println(t);`, ['x\ny\nok2', ' x y\nok2', ' x\n y\n\nok2', ' x\n y\nok2'], 3, 'indent(1) adds a space to each line and normalises the end with \\n; transform applies the function.'],
  ['o', `enum Size { S, M, L }

public class Main {
    public static void main(String[] args) {
        Size z = Size.M;
        String label = switch (z) {
            case S -> "small";
            case M, L -> {
                String base = z.name().toLowerCase();
                yield base + "+";
            }
        };
        System.out.println(label);
    }
}`, ['M+', 'small', 'm+', 'compile error: default needed'], 2, 'Covering S, M and L is exhaustive; M yields "m+".'],
  ['o', `System.out.println(String.format("%s=%d", "x", 1).equals("%s=%d".formatted("x", 1))
    + " " + HexFormat.of().withUpperCase().formatHex(new byte[] {10, -86}));`, ['false 0aaa', 'true 0aaa', 'true 0AAA', 'true AAA'], 2, 'formatted is String.format on the receiver; 10 is 0A and -86 is 0xAA.'],
  ['o', `List<String> out = Stream.of("a,b", "c")
    .<String>mapMulti((s, sink) -> { for (String p : s.split(",")) sink.accept(p.toUpperCase()); })
    .toList();
System.out.println(out);`, ['[A,B, C]', '[A, B, C]', '[a, b, c]', '[A, B]'], 1, 'mapMulti pushes each split part downstream.'],
  ['t', 'Explain switch expressions and how they differ from classic switch statements.', 'A switch expression (final in Java 14) produces a value: int h = switch (d) { case SAT, SUN -> 0; default -> 8; }. Arrow labels never fall through, a label can list several constants, and a block body returns its value with yield. The compiler requires exhaustiveness: every possible input must be covered, by listing all enum constants or with a default.\nClassic switch statements with colon labels fall through to the next case unless you break, which caused countless bugs; they need not be exhaustive. Arrow labels can also be used in statements to avoid fall-through. Java 21 extended switch further with type patterns, record patterns, guards and case null.'],
  ['t', 'How does a text block decide what indentation to remove?', 'The compiler normalises line endings to \\n, then looks at every non-blank line plus the line containing the closing delimiter and finds the minimum count of leading whitespace. That amount, the incidental whitespace, is stripped from every line; trailing whitespace on each line is removed too. Then escape sequences are translated.\nSo the position of the closing """ matters: placing it further left than the content keeps some indentation in the result, and placing it on the last content line means the string has no final newline. \\s protects a trailing space and a backslash at line end joins lines. The result is an ordinary String constant.'],
  ['t', 'What is a record and when would you not use one?', 'A record (Java 16) is a final class that is a transparent carrier for a fixed set of values: the compiler generates private final fields, a canonical constructor, accessors named after the components, and equals, hashCode and toString over all components. You add validation in a compact constructor, and you can add methods, static members and implement interfaces.\nDo not use one when you need mutable state, inheritance from another class, hidden internal representation that differs from the API, lazily computed fields, or JPA entities (which need a no-arg constructor, mutability and proxies). Records are ideal for DTOs, value objects, map keys, method results with several values, and sealed hierarchies of data.'],
  ['t', 'What do sealed classes add, and how do they work with records and switch?', 'A sealed class or interface lists its permitted direct subtypes with permits; every subtype must be final, sealed or non-sealed. That turns an open hierarchy into a closed set known to the compiler and the JVM (enforced at class loading too).\nWith records as the leaves you get algebraic data types: sealed interface Shape permits Circle, Square. A pattern switch over Shape (Java 21) can then be exhaustive without a default, and adding a new subtype breaks compilation of every switch that does not handle it. That is safer than a default branch, which silently swallows new cases.'],
  ['t', 'Explain flow scoping of pattern variables in `instanceof`.', 'A pattern variable is in scope wherever the compiler can prove the instanceof test succeeded. In if (o instanceof String s) it is usable in the then-branch; in a && b it is usable in b when a contains the pattern; in if (!(o instanceof String s)) return; it is usable after the if, because reaching that point means the test succeeded.\nIt is not in scope where the match is uncertain: after ||, in the else branch of a positive test, or after an if whose body can complete normally. This rule lets code avoid an explicit cast without ever giving access to an unmatched variable, and it is the same rule that later governs pattern switches.'],
  ['t', 'What are helpful NullPointerExceptions and do they have a cost?', 'Since Java 14 (opt-in) and 15 (default), HotSpot builds a detailed message for an NPE by analysing the bytecode at the failing instruction: which method could not be invoked or which field could not be read, and which expression was null, for example Cannot invoke "String.length()" because the return value of "User.name()" is null. With debug info (-g) local variables appear by name.\nThe message is computed lazily, only when getMessage is called, so there is no cost when NPEs are not thrown or their message is not read. The one concern is that variable names may appear in logs; -XX:-ShowCodeDetailsInExceptionMessages turns it off.'],
  ['t', 'What are preview features and why should libraries avoid them?', 'A preview feature is fully specified and implemented but not yet permanent; it may change or be removed based on feedback. It must be enabled with --enable-preview plus --release N at compile time and --enable-preview at run time, and javac warns about it.\nThe compiled class file is marked as depending on preview features of exactly that release, so it will not load on a later JDK even if the feature became final there. A library compiled that way would force every user onto one specific JDK version and its flags, which is why previews are for experimentation, prototypes and feedback, not for shipped artifacts.'],
  ['t', 'What did you have to do when upgrading an application from 11 to 17?', 'Mostly dependency work. Strong encapsulation became mandatory (illegal reflective access denied in 16, the switch removed in 17), so libraries that reached into JDK internals had to be upgraded: Lombok, Mockito, ByteBuddy, Groovy, older Spring and serialization libraries. Remaining legitimate needs get targeted --add-opens.\nRemove JVM flags for CMS (removed in 14), any use of Nashorn (removed in 15) and RMI activation, and review Security Manager use (deprecated for removal). Then update the build to --release 17, run the tests, and gradually adopt records, text blocks, switch expressions and pattern matching. Helpful NPEs and better GCs come for free.'],
  ['t', 'Compare ZGC and Shenandoah with G1.', 'G1 is the default: a region-based, generational collector that does most marking concurrently but evacuates (copies) live objects in stop-the-world pauses, aiming at a pause-time goal (200 ms by default) with good throughput. It suits most services.\nZGC and Shenandoah (both production-ready in Java 15) also compact concurrently, moving objects while the application runs using load barriers (ZGC with coloured pointers, Shenandoah with Brooks/load-reference barriers). Pauses stay in the low milliseconds even with very large heaps, at the cost of some throughput and CPU. ZGC became generational in 21 (only mode from 23); Shenandoah gained a generational mode later (experimental 24, product in 25).'],
  ['t', 'Name five small APIs added between Java 12 and 17 and what they replace.', 'Collectors.teeing (12) runs two collectors in one pass, replacing two separate stream traversals. String.indent and String.transform (12) and String.formatted (15) replace manual line loops and String.format calls. Files.mismatch (12) compares files without reading both into memory yourself.\nStream.toList (16) replaces collect(Collectors.toList()) and returns an unmodifiable list. Stream.mapMulti (16) replaces flatMap when each element yields a few results, without allocating inner streams. HexFormat (17) replaces hand-written hex conversion or DatatypeConverter, and RandomGenerator (17) gives a common interface over Random, SplittableRandom and new algorithms.'],
  ['c', 'Money record with validation', 'Write `record Money(long cents, String currency)` whose compact constructor throws `IllegalArgumentException` when `cents < 0` or currency is not exactly three letters, upper-cases the currency, and add `Money plus(Money other)` that throws `IllegalArgumentException` for different currencies.', `record Money(long cents, String currency) {
    Money plus(Money other) {
        return new Money(cents + other.cents(), currency);
    }
}`, `checkEq(new Money(150, "EUR"), new Money(100, "eur").plus(new Money(50, "EUR")), "sum and upper-case");
boolean a = false, b = false, c = false;
try { new Money(-1, "EUR"); } catch (IllegalArgumentException e) { a = true; }
try { new Money(1, "EURO"); } catch (IllegalArgumentException e) { b = true; }
try { new Money(1, "EUR").plus(new Money(1, "USD")); } catch (IllegalArgumentException e) { c = true; }
check(a, "negative rejected");
check(b, "bad currency rejected");
check(c, "mixed currencies rejected");
checkEq("Money[cents=5, currency=INR]", new Money(5, "inr").toString(), "toString");`, `record Money(long cents, String currency) {
    Money {
        if (cents < 0) throw new IllegalArgumentException("negative");
        if (currency == null || !currency.matches("[A-Za-z]{3}")) throw new IllegalArgumentException("currency");
        currency = currency.toUpperCase();
    }

    Money plus(Money other) {
        if (!currency.equals(other.currency())) throw new IllegalArgumentException("currency mismatch");
        return new Money(cents + other.cents(), currency);
    }
}`],
  ['c', 'Sealed expression tree', 'Given `sealed interface Expr permits Num, Add, Mul` with records `Num(int v)`, `Add(Expr l, Expr r)`, `Mul(Expr l, Expr r)`, write `class Eval` with `static int eval(Expr e)` and `static String show(Expr e)` (Add as `(l + r)`, Mul as `(l * r)`, Num as its value), using pattern-matching `instanceof`.', `sealed interface Expr permits Num, Add, Mul {}
record Num(int v) implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}

class Eval {
    static int eval(Expr e) { return 0; }
    static String show(Expr e) { return ""; }
}`, `Expr e = new Add(new Num(2), new Mul(new Num(3), new Num(4)));
checkEq(14, Eval.eval(e), "eval");
checkEq("(2 + (3 * 4))", Eval.show(e), "show");
checkEq(7, Eval.eval(new Num(7)), "num");
checkEq("7", Eval.show(new Num(7)), "show num");`, `sealed interface Expr permits Num, Add, Mul {}
record Num(int v) implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}

class Eval {
    static int eval(Expr e) {
        if (e instanceof Num n) return n.v();
        if (e instanceof Add a) return eval(a.l()) + eval(a.r());
        Mul m = (Mul) e;
        return eval(m.l()) * eval(m.r());
    }

    static String show(Expr e) {
        if (e instanceof Num n) return String.valueOf(n.v());
        if (e instanceof Add a) return "(" + show(a.l()) + " + " + show(a.r()) + ")";
        Mul m = (Mul) e;
        return "(" + show(m.l()) + " * " + show(m.r()) + ")";
    }
}`],
  ['c', 'Season switch expression', 'Write `class Seasons` with `static String season(java.time.Month m)` returning `"winter"` (DEC, JAN, FEB), `"spring"` (MAR–MAY), `"summer"` (JUN–AUG) or `"autumn"` (SEP–NOV), using a switch expression with arrow labels and no default.', `class Seasons {
    static String season(java.time.Month m) {
        switch (m) {
            case DECEMBER:
            case JANUARY:
            case FEBRUARY:
                return "winter";
            case MARCH:
                return "spring";
            default:
                return "summer";
        }
    }
}`, `checkEq("winter", Seasons.season(Month.JANUARY), "jan");
checkEq("spring", Seasons.season(Month.MAY), "may");
checkEq("summer", Seasons.season(Month.JULY), "jul");
checkEq("autumn", Seasons.season(Month.OCTOBER), "oct");
checkEq("winter", Seasons.season(Month.DECEMBER), "dec");`, `import java.time.Month;

class Seasons {
    static String season(Month m) {
        return switch (m) {
            case DECEMBER, JANUARY, FEBRUARY -> "winter";
            case MARCH, APRIL, MAY -> "spring";
            case JUNE, JULY, AUGUST -> "summer";
            case SEPTEMBER, OCTOBER, NOVEMBER -> "autumn";
        };
    }
}`],
],
'java-18-21': [
  ['m', 'What did JEP 400 (Java 18) change?', ['Strings became UTF-8 internally', 'Source files must be UTF-8', 'The console encoding became UTF-8', 'The default charset became UTF-8 on every platform'], 3, 'Charset.defaultCharset() is UTF-8 everywhere; console output still follows stdout.encoding.'],
  ['m', 'How do you restore the pre-18 platform default charset?', ['-Dfile.encoding=COMPAT', '-Dfile.encoding=OS', '--legacy-charset', 'It cannot be restored'], 0, 'COMPAT brings back the OS-derived default for migration.'],
  ['m', 'What is `jwebserver`?', ['A production HTTP/2 server', 'A servlet container', 'A WebSocket client', 'A minimal static file server for prototyping and testing (Java 18)'], 3, 'JEP 408: serves a directory over HTTP/1.1, GET/HEAD only, no HTTPS.'],
  ['m', 'What should replace `finalize()`?', ['A destructor', 'System.gc()', 'try-with-resources, with java.lang.ref.Cleaner as a safety net', 'A shutdown hook per object'], 2, 'Finalization is deprecated for removal (JEP 421) because it is unpredictable and slow.'],
  ['m', 'In which version did virtual threads become final?', ['Java 19', 'Java 20', 'Java 21', 'Java 25'], 2, 'Preview in 19 and 20, final in 21 (JEP 444).'],
  ['m', 'What is a carrier thread?', ['A virtual thread that carries others', 'A thread that only does I/O', 'The main thread', 'A platform thread on which the JVM mounts virtual threads to run them'], 3, 'Carriers are platform threads in a ForkJoinPool, about one per core by default.'],
  ['m', 'Why should you not pool virtual threads?', ['They cannot be reused', 'The JDK forbids it', 'They are daemon threads', 'Pools exist to ration expensive threads; virtual threads are cheap, so create one per task'], 3, 'Limit the scarce resource (DB connections) with a Semaphore instead.'],
  ['m', 'On Java 21, which situation pins a virtual thread to its carrier?', ['Blocking on I/O inside a synchronized block', 'Calling Thread.sleep', 'Using ReentrantLock', 'Reading a ThreadLocal'], 0, 'Blocking inside synchronized (or native code) pins on 21–23; JEP 491 fixed synchronized in 24.'],
  ['m', 'Which workload gains least from virtual threads?', ['Thousands of concurrent HTTP calls', 'A server blocking on database calls', 'Message consumers waiting on a broker', 'A CPU-bound image resize on all cores'], 3, 'Carriers equal cores; CPU-bound work needs no more threads than cores.'],
  ['m', 'What is `when` in `case String s when s.isBlank() ->`?', ['A guard: extra condition the case needs to match', 'A loop', 'A label', 'An assertion'], 0, 'Guards refine a pattern; they replaced the && guards of early previews.'],
  ['m', 'What does a pattern switch do with a null selector and no `case null`?', ['Matches default', 'Returns null', 'Throws NullPointerException', 'Skips the switch'], 2, 'Without case null, switch keeps its historic NPE behaviour.'],
  ['m', 'Why does `case Integer i -> …; case Integer i when i > 0 -> …` fail to compile?', ['Guards are not allowed on Integer', 'Duplicate variable name', 'Missing default', 'The second case is dominated by the first and can never match'], 3, 'Put more specific (guarded) cases first.'],
  ['m', 'When is a pattern switch over a sealed interface exhaustive without `default`?', ['When every permitted subtype is covered', 'Never', 'Only for enums', 'Only with case null'], 0, 'The compiler knows the closed list of subtypes.'],
  ['m', 'What does `case Point(var x, var y)` do?', ['Calls a constructor', 'Declares a record', 'Matches a Point and binds its components via the accessors', 'Copies the point'], 2, 'A record pattern deconstructs the record.'],
  ['m', 'Which method does `SequencedCollection` add?', ['first()', 'tail()', 'peekLast()', 'reversed()'], 3, 'getFirst, getLast, addFirst, addLast, removeFirst, removeLast and reversed.'],
  ['m', 'What does `new TreeSet<>(List.of(3, 1)).addFirst(0)` do?', ['Adds 0 first', 'Throws UnsupportedOperationException: order is defined by the comparator', 'Ignores it', 'Compile error'], 1, 'Sorted collections cannot accept positional insertion.'],
  ['m', 'How do you enable generational ZGC on Java 21?', ['-XX:+UseZGC alone', '-XX:+UseZGC -XX:+ZGenerational', '-XX:+UseGenZGC', 'It is the default'], 1, 'Opt-in on 21, default on 23, the only mode from 24.'],
  ['m', 'What happened to string templates (`STR."..."`)?', ['Final in 21', 'Final in 22', 'Preview in 21 and 22, then withdrawn in 23', 'Still preview in 27'], 2, 'JEP 430/459 were dropped for a redesign; code using them no longer compiles.'],
  ['m', 'Which Spring Boot property runs request handling on virtual threads (3.2+)?', ['server.threads=virtual', 'spring.threads.virtual.enabled=true', 'spring.loom=true', 'server.tomcat.virtual=true'], 1, 'One property switches Tomcat, @Async and schedulers.'],
  ['m', 'What does `Thread.currentThread().isVirtual()` return in `main`?', ['true', 'false', 'It throws', 'Depends on the GC'], 1, 'main runs on a platform thread.'],
  ['o', `Object o = "java";
String r = switch (o) {
    case Integer i -> "int";
    case String s when s.length() > 5 -> "long";
    case String s -> "short " + s.length();
    default -> "other";
};
System.out.println(r);`, ['long', 'short 4', 'other', 'int'], 1, '"java" has 4 characters, so the guarded case fails and the next String case matches.'],
  ['o', `Object o = null;
String r = switch (o) {
    case null -> "nothing";
    case String s -> s;
    default -> "x";
};
System.out.println(r);`, ['x', 'NullPointerException', 'nothing', 'null'], 2, 'case null handles a null selector explicitly.'],
  ['o', `record Pair(Object a, Object b) {}

public class Main {
    static String f(Object o) {
        return switch (o) {
            case Pair(String s, Integer i) -> "SI " + s + i;
            case Pair(Integer i, var x) -> "I? " + (i + 1);
            case Pair p -> "pair";
            default -> "other";
        };
    }
    public static void main(String[] args) {
        System.out.println(f(new Pair("a", 1)) + "|" + f(new Pair(4, "z")) + "|" + f(new Pair(1.5, 2)));
    }
}`, ['SI a1|I? 5|pair', 'SI a1|I? 41|pair', 'pair|pair|pair', 'SI a1|other|pair'], 0, 'Nested type patterns test component types; the last Pair falls to the total pattern.'],
  ['o', `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
List<Integer> rev = xs.reversed();
xs.add(4);
System.out.println(rev + " " + rev.getFirst());`, ['[3, 2, 1] 3', '[4, 3, 2, 1] 4', '[1, 2, 3, 4] 1', '[4, 3, 2, 1] 1'], 1, 'reversed() is a live view, so the later add shows up in it.'],
  ['o', `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("b", 2);
m.put("c", 3);
m.putFirst("a", 1);
m.putLast("b", 20);
System.out.println(m);`, ['{a=1, b=2, c=3}', '{b=20, c=3, a=1}', '{a=1, c=3, b=20}', '{a=1, b=20, c=3}'], 2, 'putFirst inserts at the front; putLast moves the existing key b to the end with its new value.'],
  ['o', `Deque<String> d = new ArrayDeque<>(List.of("x", "y"));
SequencedCollection<String> s = d;
s.addFirst("w");
System.out.println(s.getLast() + s.removeFirst() + d.size());`, ['yw2', 'xw3', 'yw3', 'wy2'], 0, 'getLast is y, removeFirst removes w, leaving two elements.'],
  ['o', `System.out.println(Math.clamp(-5, 0, 10) + " " + Math.clamp(7, 0, 10) + " " + "a-b-c".indexOf('-', 2, 5));`, ['0 7 1', '0 7 3', '-5 7 3', '0 10 3'], 1, 'clamp bounds the value; indexOf(ch, from, to) searches positions 2 to 4 and finds the dash at 3.'],
  ['o', `sealed interface Animal permits Dog, Cat {}
record Dog(String name) implements Animal {}
record Cat(String name, int lives) implements Animal {}

public class Main {
    static String sound(Animal a) {
        return switch (a) {
            case Dog(var n) -> n + ":woof";
            case Cat(var n, var l) when l > 5 -> n + ":purr";
            case Cat c -> c.name() + ":hiss";
        };
    }
    public static void main(String[] args) {
        System.out.println(sound(new Cat("Tom", 9)) + " " + sound(new Cat("Kit", 1)) + " " + sound(new Dog("Rex")));
    }
}`, ['Tom:hiss Kit:hiss Rex:woof', 'Tom:purr Kit:purr Rex:woof', 'compile error: default needed', 'Tom:purr Kit:hiss Rex:woof'], 3, 'The guard sends Tom to purr; Kit fails the guard and matches Cat c; no default is needed for a sealed type.'],
  ['o', `Object o = 42L;
if (o instanceof Long l && l > 40) System.out.print("big ");
String r = switch (o) {
    case Integer i -> "int";
    case Long l -> "long " + (l + 1);
    default -> "other";
};
System.out.println(r);`, ['big long 43', 'long 43', 'big int', 'big long 421'], 0, '42L is a Long; both the instanceof and the switch case match.'],
  ['o', `System.out.println(new StringBuilder("x").repeat("-", 3).repeat('*', 2));`, ['x---**', '---**x', 'x-*-*-*', 'x---*'], 0, 'StringBuilder.repeat (21) appends a sequence or a char n times.'],
  ['o', `SequencedSet<String> s = new LinkedHashSet<>(List.of("a", "b", "c"));
s.addFirst("c");
System.out.println(s + " " + s.reversed().getFirst());`, ['[a, b, c, c] c', '[c, a, b] b', '[a, b, c] c', '[c, a, b] c'], 1, 'addFirst on a LinkedHashSet moves an existing element to the front.'],
  ['o', `List<Integer> xs = List.of(5, 6, 7);
try {
    xs.reversed().addFirst(1);
} catch (UnsupportedOperationException e) {
    System.out.print("UOE ");
}
System.out.println(xs.reversed());`, ['[1, 7, 6, 5]', 'UOE [5, 6, 7]', 'UOE [7, 6, 5]', '[7, 6, 5, 1]'], 2, 'A reversed view of an unmodifiable list is unmodifiable too; reading it gives 7, 6, 5.'],
  ['t', 'Explain how virtual threads work and why blocking becomes cheap.', 'A virtual thread is a java.lang.Thread scheduled by the JVM rather than the OS. Its stack is stored on the heap as chunks, so an idle one costs a few hundred bytes. To run, it is mounted on a carrier, a platform thread from a ForkJoinPool sized to the number of cores.\nWhen it blocks in JDK code (socket, sleep, lock, queue), the JVM unmounts it: its stack frames stay on the heap and the carrier picks up another virtual thread. When the operation completes, the scheduler mounts it again, possibly on another carrier. So a million tasks can each block without a million OS threads, keeping simple synchronous code at reactive-level scalability for I/O-bound work.'],
  ['t', 'What is pinning, how do you detect it, and what changed in Java 24?', 'A virtual thread is pinned when it blocks but cannot be unmounted, so it holds its carrier for the whole wait. In Java 21 to 23 this happened when blocking inside synchronized or inside a native method or foreign function. With few carriers, a pinned workload can collapse to a handful of concurrent requests.\nDetection: -Djdk.tracePinnedThreads=full printed stacks, and the JFR event jdk.VirtualThreadPinned records them. The fix on 21 was replacing synchronized around blocking calls with ReentrantLock or upgrading libraries. JEP 491 in Java 24 reworked monitors so virtual threads can block in synchronized and still unmount; native frames still pin.'],
  ['t', 'When would you still choose a reactive framework or a platform thread pool over virtual threads?', 'Platform thread pools remain right for CPU-bound work: there are only as many cores as carriers, so more threads add nothing; a ForkJoinPool or fixed pool sized to the cores, or parallel streams, fit better. Some native or synchronized-heavy libraries on 21 to 23 also behave better on platform threads.\nReactive frameworks still help when the problem itself is a stream: backpressure, event composition, merging and windowing of asynchronous streams, or when an existing reactive stack (WebFlux, R2DBC) is already in place. Virtual threads mainly remove the need to go reactive only to save threads during blocking I/O.'],
  ['t', 'Describe pattern matching for switch in Java 21 and its safety rules.', 'Case labels can be type patterns (case Integer i), record patterns (case Point(int x, int y)), with optional guards (when x > 0), plus case null. Cases are tried top to bottom, and the bound variables are in scope only in their case.\nThe compiler enforces dominance (a broader case may not precede a narrower one, or the narrower is unreachable) and exhaustiveness for switch expressions and pattern switches: over a sealed hierarchy, covering every permitted subtype suffices with no default. Without case null a null selector throws NullPointerException. These rules make adding a new subtype a compile error at every switch that forgot it.'],
  ['t', 'What are record patterns and how do they help with nested data?', 'A record pattern (final in 21) matches a record type and binds its components by calling the accessors: case Line(Point(var x1, var y1), Point(var x2, var y2)). Patterns nest to any depth, components can be matched by type or with var, and they work in switch and instanceof.\nThey replace chains of instanceof, casts and getter calls when processing trees such as ASTs, JSON-like data or sealed result types (Success(var value) or Failure(var error)). Combined with sealed interfaces, the compiler checks that every shape of the data is handled. Java 22 added unnamed patterns (_) for components you ignore.'],
  ['t', 'What are sequenced collections and why were they added?', 'Java 21 added SequencedCollection, SequencedSet and SequencedMap, retrofitted onto List, Deque, LinkedHashSet, SortedSet, LinkedHashMap and SortedMap. They give one vocabulary for collections with a defined encounter order: getFirst, getLast, addFirst, addLast, removeFirst, removeLast, reversed, and for maps firstEntry, lastEntry, putFirst, putLast, pollFirstEntry, sequencedKeySet.\nBefore, each type had its own spelling (list.get(size - 1), deque.peekLast, sortedSet.last) and LinkedHashSet had no way to get the last element without iterating. Notes: reversed returns a view; sorted collections reject addFirst/putFirst; unmodifiable ones throw on mutators.'],
  ['t', 'What did “UTF-8 by default” fix, and what can it break during an upgrade?', 'Before Java 18 every API without an explicit charset (FileReader, FileWriter, new String(bytes), String.getBytes(), Scanner, PrintStream) used the platform default, which was UTF-8 on Linux and macOS but a legacy code page such as windows-1252 on Windows. The same program read files differently per machine. JEP 400 made the default UTF-8 everywhere.\nWhat breaks: Windows applications that read or wrote legacy-encoded files without naming the charset now decode them as UTF-8, turning accented characters into replacement characters. Fix by passing the real charset explicitly, or temporarily run with -Dfile.encoding=COMPAT. Console output is governed separately by stdout.encoding.'],
  ['t', 'Java 21 had 15 JEPs. Which were final and which were previews, and where did the previews end up?', 'Final: virtual threads (444), record patterns (440), pattern matching for switch (441), sequenced collections (431), generational ZGC (439), the key encapsulation mechanism API (452), plus deprecations such as the 32-bit Windows port and the dynamic agent loading warning (451).\nPreview or incubator: string templates (430, withdrawn in 23), unnamed patterns and variables (443, final in 22), unnamed classes and instance main (445, final in 25 as compact source files), scoped values (446, final in 25), structured concurrency (453, still preview in 27), the foreign function and memory API (442, final in 22) and the Vector API (incubator, still incubating in 27).'],
  ['t', 'How would you introduce virtual threads into an existing Spring Boot service safely?', 'First upgrade to Java 21+ (ideally 24+ to avoid synchronized pinning) and Spring Boot 3.2+. Check the stack for pinning risks: JDBC drivers, connection pools and HTTP clients that block inside synchronized on 21 to 23, and native libraries. Review ThreadLocal-heavy code and caches sized per thread.\nThen set spring.threads.virtual.enabled=true behind a feature flag, load-test, and watch JFR (jdk.VirtualThreadPinned), connection-pool wait times and downstream rate limits, since the bottleneck moves from threads to those resources. Cap concurrency to scarce resources with semaphores or pool sizes rather than thread counts, and keep CPU-heavy work on bounded executors.'],
  ['t', 'Why did Java deprecate finalization, and what replaces it?', 'finalize() runs on a GC thread at an unpredictable time after an object becomes unreachable, possibly never, so it cannot release scarce resources like file handles or connections in time. It slows allocation and collection, can resurrect objects, runs in an unspecified order, and swallows exceptions. JEP 421 (Java 18) deprecated it for removal and added the --finalization=disabled launcher option to test an application without it.\nDeterministic cleanup belongs in close() with try-with-resources. For a safety net against forgotten close calls, java.lang.ref.Cleaner registers a cleanup action that runs when the object becomes phantom reachable, without the resurrection and ordering problems.'],
  ['c', 'Describe with a pattern switch', 'Write `class Describe` with `static String kind(Object o)` using one switch expression: `null` → `"null"`, a negative `Integer` → `"negative"`, any other `Integer` → `"int"`, an empty `String` → `"empty"`, any other `String` → `"text"`, a `java.util.List` → `"list of N"` (its size), anything else → `"other"`.', `class Describe {
    static String kind(Object o) {
        if (o instanceof Integer) return "int";
        if (o instanceof String) return "text";
        return "other";
    }
}`, `checkEq("null", Describe.kind(null), "null");
checkEq("negative", Describe.kind(-3), "negative");
checkEq("int", Describe.kind(0), "int");
checkEq("empty", Describe.kind(""), "empty");
checkEq("text", Describe.kind("hi"), "text");
checkEq("list of 2", Describe.kind(List.of(1, 2)), "list");
checkEq("other", Describe.kind(2.5), "other");`, `import java.util.List;

class Describe {
    static String kind(Object o) {
        return switch (o) {
            case null -> "null";
            case Integer i when i < 0 -> "negative";
            case Integer i -> "int";
            case String s when s.isEmpty() -> "empty";
            case String s -> "text";
            case List<?> l -> "list of " + l.size();
            default -> "other";
        };
    }
}`],
  ['c', 'Area with record patterns', 'Given `sealed interface Shape permits Sq, Rc, Comp` with `record Sq(int side)`, `record Rc(int w, int h)` and `record Comp(Shape a, Shape b)` (a composite whose area is the sum), write `class Geo` with `static int area(Shape s)` as one exhaustive switch with record patterns and no `default`.', `sealed interface Shape permits Sq, Rc, Comp {}
record Sq(int side) implements Shape {}
record Rc(int w, int h) implements Shape {}
record Comp(Shape a, Shape b) implements Shape {}

class Geo {
    static int area(Shape s) {
        return 0;
    }
}`, `checkEq(9, Geo.area(new Sq(3)), "square");
checkEq(8, Geo.area(new Rc(2, 4)), "rect");
checkEq(17, Geo.area(new Comp(new Sq(3), new Rc(2, 4))), "composite");
checkEq(26, Geo.area(new Comp(new Comp(new Sq(3), new Sq(3)), new Rc(2, 4))), "nested");`, `sealed interface Shape permits Sq, Rc, Comp {}
record Sq(int side) implements Shape {}
record Rc(int w, int h) implements Shape {}
record Comp(Shape a, Shape b) implements Shape {}

class Geo {
    static int area(Shape s) {
        return switch (s) {
            case Sq(int side) -> side * side;
            case Rc(int w, int h) -> w * h;
            case Comp(Shape a, Shape b) -> area(a) + area(b);
        };
    }
}`],
  ['c', 'Most recent first', 'Write `class Recent` with `static java.util.List<String> lastN(java.util.List<String> events, int n)` returning the last `n` events, most recent first, as an independent copy (later changes to `events` must not show). Use `reversed()`.', `class Recent {
    static java.util.List<String> lastN(java.util.List<String> events, int n) {
        return events.subList(Math.max(0, events.size() - n), events.size());
    }
}`, `List<String> ev = new ArrayList<>(List.of("a", "b", "c", "d"));
List<String> r = Recent.lastN(ev, 2);
checkEq(List.of("d", "c"), r, "last two reversed");
ev.add("e");
checkEq(List.of("d", "c"), r, "independent copy");
checkEq(List.of("e", "d", "c", "b", "a"), Recent.lastN(ev, 10), "n larger than size");
checkEq(List.of(), Recent.lastN(List.of(), 3), "empty");`, `import java.util.*;

class Recent {
    static List<String> lastN(List<String> events, int n) {
        List<String> out = new ArrayList<>();
        for (String e : events.reversed()) {
            if (out.size() == n) break;
            out.add(e);
        }
        return out;
    }
}`],
],
'java-22-25': [
  ['m', 'When was Java 25 (LTS) released?', ['September 2025', 'March 2025', 'March 2026', 'September 2024'], 0, 'Java 25 went GA on 16 September 2025, two years after 21.'],
  ['m', 'Which Java release finalised unnamed variables and patterns?', ['22', '21', '23', '25'], 0, 'Preview in 21 (JEP 443), final in 22 (JEP 456).'],
  ['m', 'Which is a valid use of `_` in Java 22+?', ['catch (IOException _) { log("failed"); }', 'int _ = 5; System.out.println(_);', 'class _ {}', 'String _name = "x"; (only as prefix)'], 0, 'An unnamed variable can be declared but never read; types cannot be named _.'],
  ['m', 'In the FFM API, what owns off-heap memory and decides when it is freed?', ['The garbage collector only', 'The MemoryLayout', 'The Linker', 'An Arena'], 3, 'Closing a confined or shared arena frees its segments deterministically.'],
  ['m', 'What happens if you access a `MemorySegment` after its arena is closed?', ['IllegalStateException', 'JVM crash', 'Undefined data', 'Nothing; it is reopened'], 0, 'FFM turns use-after-free into an exception.'],
  ['m', 'Which flag removes the warning for restricted native calls in the unnamed module?', ['--add-opens', '--enable-preview', '-Djava.library.path', '--enable-native-access=ALL-UNNAMED'], 3, 'Calling native code via FFM (and JNI since 24) is restricted and warns without it.'],
  ['m', 'In which release did stream gatherers become final?', ['24', '22', '23', '25'], 0, 'Preview in 22 and 23, final in 24 (JEP 485).'],
  ['m', 'Which built-in gatherer runs a function concurrently on virtual threads with a cap?', ['windowSliding', 'fold', 'mapConcurrent', 'scan'], 2, 'mapConcurrent(max, f) bounds in-flight calls and keeps encounter order.'],
  ['m', 'What is the main purpose of the Class-File API (final in 24)?', ['Replace javac', 'Decompile classes', 'Hot-swap classes', 'A standard JDK library to parse, generate and transform class files, replacing ASM inside the JDK'], 3, 'Libraries built on it can follow new class-file versions immediately.'],
  ['m', 'What does `java Main.java` gain in Java 22 (JEP 458)?', ['It can use other source files from the same directory tree, compiled on demand', 'Native compilation', 'It runs JShell', 'It needs a module-info'], 0, 'Multi-file source programs without a build tool.'],
  ['m', 'How are Markdown documentation comments written (Java 23)?', ['/** md ... */', '@markdown tag', '#doc', 'With /// line comments'], 3, 'JEP 467: /// comments use Markdown instead of HTML.'],
  ['m', 'Which statement is allowed before `super(...)` in a Java 25 constructor?', ['this.helper()', 'System.out.println(this.name)', 'if (x < 0) throw new IllegalArgumentException();', 'super.toString()'], 2, 'The prologue can validate and compute but cannot read this or call instance methods.'],
  ['m', 'What does `import module java.base;` do?', ['Imports every package exported by java.base', 'Makes the file a module', 'Requires --enable-preview in 25', 'Imports only java.lang'], 0, 'JEP 511, final in 25; single-type imports still win on clashes.'],
  ['m', 'Which is a complete, valid Java 25 source file?', ['main() { print("hi"); }', 'static main { }', 'println("hi");', 'void main() { IO.println("hi"); }'], 3, 'Compact source files (JEP 512) allow an instance main with no class declaration.'],
  ['m', 'How does a `ScopedValue` differ from a `ThreadLocal`?', ['It is an immutable binding that lasts only for a call, and is inherited by structured subtasks', 'It is mutable per thread', 'It is stored in a database', 'It is slower to read'], 0, 'Scoped values fit virtual threads: no set(), no leaks past the call.'],
  ['m', 'What does `USER.get()` do when `USER` is not bound?', ['Returns null', 'Returns ""', 'Throws NoSuchElementException', 'Blocks'], 2, 'Check isBound() or use orElse to avoid the exception.'],
  ['m', 'What does the AOT cache from Project Leyden store (Java 24/25)?', ['Native machine code for the whole app', 'Heap dumps', 'Source code', 'Loaded and linked classes, and in 25 method profiles, from a training run'], 3, 'It speeds startup and warmup while keeping normal JVM semantics.'],
  ['m', 'How big is an object header with compact object headers enabled?', ['16 bytes', '12 bytes', '8 bytes', '4 bytes'], 2, 'Lilliput shrinks the header from 12 to 8 bytes (product option in 25, default in 27).'],
  ['m', 'What changed for virtual threads in Java 24 (JEP 491)?', ['They became final', 'They no longer pin carriers when blocking inside synchronized', 'They were removed', 'They became daemon threads'], 1, 'Monitors were reworked so a virtual thread can unmount inside synchronized.'],
  ['m', 'Which feature is still a preview in Java 25?', ['Scoped values', 'Module import declarations', 'Structured concurrency', 'Flexible constructor bodies'], 2, 'Structured concurrency was in its fifth preview in 25 (and still preview in 27).'],
  ['o', `int n = 0;
for (var _ : List.of("a", "b", "c")) n++;
try {
    Integer.parseInt("12x");
} catch (NumberFormatException _) {
    n += 10;
}
System.out.println(n);`, ['3', '13', '10', 'compile error'], 1, 'Three iterations plus 10 from the caught exception.', {jdk: 22}],
  ['o', `System.out.println(Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowSliding(3)).toList());`, ['[[1, 2, 3], [4, 5]]', '[[1, 2, 3], [2, 3, 4], [3, 4, 5]]', '[[1, 2], [3, 4], [5]]', '[6, 9, 12]'], 1, 'Sliding windows of 3 move one element at a time.', {jdk: 24}],
  ['o', `System.out.println(Stream.of(3, 1, 2).gather(Gatherers.scan(() -> 10, Integer::sum)).toList()
    + " " + Stream.of(3, 1, 2).gather(Gatherers.fold(() -> 10, Integer::sum)).toList());`, ['[10, 13, 14, 16] [16]', '[3, 4, 6] [6]', '[13, 14, 16] [16]', '[13, 14, 16] [13, 14, 16]'], 2, 'scan emits running values (not the initial one); fold emits only the final result.', {jdk: 24}],
  ['o', `record P(int x, int y, int z) {}

public class Main {
    public static void main(String[] args) {
        Object o = new P(1, 2, 3);
        if (o instanceof P(_, var y, _)) System.out.println("y=" + y);
    }
}`, ['y=1', 'nothing', 'compile error', 'y=2'], 3, 'Unnamed patterns skip x and z; y binds the second component.', {jdk: 22}],
  ['o', `class Base {
    Base() { System.out.print("base sees " + describe() + "; "); }
    String describe() { return "base"; }
}

class Child extends Base {
    final String name;
    Child(String n) {
        name = n.toUpperCase();
        super();
    }
    @Override String describe() { return "child " + name; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Child("ann").name);
    }
}`, ['base sees child null; ANN', 'base sees child ANN; ANN', 'base sees base; ANN', 'compile error'], 1, 'The field is assigned in the prologue, so the overridden method called from Base already sees ANN.', {jdk: 25}],
  ['o', `public class Main {
    static final ScopedValue<String> TX = ScopedValue.newInstance();

    static String show() { return TX.isBound() ? TX.get() : "-"; }

    public static void main(String[] args) {
        String inner = ScopedValue.where(TX, "outer").call(() ->
            show() + "/" + ScopedValue.where(TX, "inner").call(Main::show) + "/" + show());
        System.out.println(inner + " " + show());
    }
}`, ['outer/inner/inner -', 'outer/inner/outer -', 'outer/outer/outer outer', 'inner/inner/outer -'], 1, 'A nested binding lasts only for the inner call; after the outer call nothing is bound.', {jdk: 25}],
  ['o', `try (var arena = java.lang.foreign.Arena.ofConfined()) {
    var seg = arena.allocate(java.lang.foreign.ValueLayout.JAVA_LONG, 3);
    seg.setAtIndex(java.lang.foreign.ValueLayout.JAVA_LONG, 2, 7L);
    System.out.println(seg.byteSize() + " " + seg.getAtIndex(java.lang.foreign.ValueLayout.JAVA_LONG, 2)
        + " " + seg.getAtIndex(java.lang.foreign.ValueLayout.JAVA_LONG, 0));
}`, ['3 7 0', '24 7 0', '24 7 garbage', '8 7 0'], 1, 'Three longs are 24 bytes; arena allocations are zero-initialised.', {jdk: 22}],
  ['o', `try (var arena = java.lang.foreign.Arena.ofConfined()) {
    var s = arena.allocateFrom("Java");
    System.out.println(s.byteSize() + " " + s.getString(0).length());
}`, ['4 4', '5 4', '5 5', '8 4'], 1, 'allocateFrom adds a NUL terminator: 5 bytes; getString stops at it.', {jdk: 22}],
  ['o', `void main() {
    IO.println(twice("ab") + " " + this.getClass().getSimpleName().isEmpty());
}

String twice(String s) { return s + s; }`, ['abab true', 'compile error', 'ab false', 'abab false'], 3, 'A compact source file becomes an implicit class named after the file, so getSimpleName is not empty.', {jdk: 25}],
  ['o', `System.out.println(Stream.of("a", "b", "c", "d", "e").gather(Gatherers.windowFixed(2)).map(w -> String.join("", w)).toList());`, ['[ab, cd]', '[ab, cd, e]', '[ab, bc, cd, de]', '[a, b, c, d, e]'], 1, 'windowFixed keeps the short last window.', {jdk: 24}],
  ['o', `import java.util.*;

public class Main {
    static final ScopedValue<Integer> LEVEL = ScopedValue.newInstance();

    public static void main(String[] args) {
        try {
            System.out.println(LEVEL.get());
        } catch (NoSuchElementException e) {
            System.out.println("unbound " + LEVEL.orElse(0));
        }
    }
}`, ['null', '0', 'unbound 0', 'unbound null'], 2, 'get() on an unbound scoped value throws; orElse supplies a default.', {jdk: 25}],
  ['o', `record Box(Object content) {}

public class Main {
    static String open(Box b) {
        return switch (b) {
            case Box(String s) -> "text " + s.length();
            case Box(Integer _) -> "a number";
            case Box(_) -> "something";
        };
    }
    public static void main(String[] args) {
        System.out.println(open(new Box("hey")) + ", " + open(new Box(5)) + ", " + open(new Box(2.0)));
    }
}`, ['text 3, 5, something', 'something, something, something', 'text 3, a number, something', 'compile error: default needed'], 2, 'Box(_) is total over Box, so the switch is exhaustive.', {jdk: 22}],
  ['t', 'What did Java 25 LTS make final that Java 21 only previewed?', 'From 21’s preview list: unnamed variables and patterns (final in 22), the FFM API (22), scoped values (25), and unnamed classes with instance main, which became compact source files with java.lang.IO (25). Statements before super became flexible constructor bodies (25), and module import declarations (25) were new after 21. Gatherers and the class-file API, first previewed in 22, became final in 24.\nStill not final in 25: structured concurrency (fifth preview), primitive types in patterns (third preview), stable values (preview, lazy constants from 26), PEM encodings (preview), and the Vector API (incubator). String templates, previewed in 21 and 22, were withdrawn.'],
  ['t', 'Explain the FFM API and why it replaces JNI and Unsafe.', 'The Foreign Function and Memory API (final in 22) has two halves. Memory: an Arena controls the lifetime of off-heap memory; MemorySegment is a bounds-checked, thread-confined or shared view of it; ValueLayout and MemoryLayout describe C types and structs. Functions: Linker.nativeLinker() creates a downcall MethodHandle for a native symbol from a FunctionDescriptor, and upcalls let C call Java.\nJNI needed C glue code compiled per platform and crashed the JVM on mistakes. Unsafe gave raw memory access with no bounds or lifetime checks. FFM is pure Java, checks bounds and liveness (access after close throws), performs as well as JNI, and jextract can generate bindings from headers. Native access is restricted and needs --enable-native-access.'],
  ['t', 'What are stream gatherers and when would you write one?', 'A gatherer (final in 24) is a custom intermediate operation, used with stream.gather(g), just as a collector is a custom terminal operation. It has an initializer creating per-stream state, an integrator called for each element that may push zero or more results downstream and can stop early, an optional combiner for parallel streams, and a finisher that can emit final results.\nBuilt-ins: windowFixed, windowSliding, fold, scan, mapConcurrent. Write your own when a pipeline needs state across elements that map/filter cannot express: distinct by key, de-duplicate consecutive values, batching, take-until inclusive, running averages, or rate limiting. They compose with andThen and keep the pipeline lazy.'],
  ['t', 'What problem do flexible constructor bodies solve?', 'Before Java 25, super(...) or this(...) had to be the first statement, so validating arguments or computing what to pass up meant static helpers or validating after the superclass had already done work. Worse, if the superclass constructor called an overridable method, the subclass override ran while the subclass fields were still null or zero.\nJEP 513 allows a prologue before the explicit constructor call: it can check parameters, throw, compute locals and assign the class’s own fields, but cannot read this, call instance methods or access super members. That gives fail-fast validation and lets overridden methods called from a superclass constructor see initialised subclass fields.'],
  ['t', 'Why were scoped values introduced, and how do they compare with ThreadLocal?', 'ThreadLocal values are mutable, live for the lifetime of the thread unless removed (a frequent leak in pooled threads), and InheritableThreadLocal copies them into every child thread. With millions of short-lived virtual threads and structured concurrency, those costs and leaks multiply.\nA ScopedValue is bound with where(key, value) for the duration of a run or call; inside, get() reads it cheaply, and after the call returns the binding disappears. Bindings are immutable (you can rebind for a nested call), automatically shared with subtasks forked in a StructuredTaskScope, and cannot leak. Use them for request context such as user, tenant or trace IDs; keep ThreadLocal for genuinely per-thread mutable caches.'],
  ['t', 'What is Project Leyden’s AOT cache and how do you use it?', 'JVM startup spends time loading, parsing, verifying and linking classes, and warmup spends time interpreting and profiling before JIT compilation. Leyden shifts some of that work to a training run. JEP 483 (24) caches loaded and linked classes; JEP 514 (25) makes training one flag; JEP 515 (25) also stores method profiles so the JIT starts compiling hot methods immediately; JEP 516 (26) caches objects with any GC.\nUsage on 25: java -XX:AOTCacheOutput=app.aot -jar app.jar during a representative run, then java -XX:AOTCache=app.aot -jar app.jar in production. The cache is tied to the JDK build and classpath. Unlike GraalVM native image, it keeps full dynamic Java behaviour.'],
  ['t', 'What are compact object headers and what do they save?', 'Every HotSpot object begins with a header: a 64-bit mark word (identity hash, lock state, GC age bits) and a class pointer (32 bits when compressed), 12 bytes in total before padding. Project Lilliput redesigned it to fit both into a single 64-bit word, 8 bytes, by shrinking the class pointer and reorganising the mark word.\nSince most Java objects are small (often 16 to 32 bytes), saving 4 bytes per object cuts heap use by roughly 10 to 20 percent in object-heavy applications and improves cache density. It was experimental in 24 (JEP 450), a product option in 25 (JEP 519, -XX:+UseCompactObjectHeaders), and becomes the default in 27 (JEP 534).'],
  ['t', 'What did Java 24 and 25 remove or disable, and how can that break an upgrade?', 'Java 24 permanently disabled the Security Manager (JEP 486): System.setSecurityManager throws UnsupportedOperationException and the allow flag is gone, so applications and old frameworks that install one fail at startup. It also removed the 32-bit Windows port (JEP 479), and Java 25 removed the last 32-bit x86 port (JEP 503).\nJava 24 made sun.misc.Unsafe memory access print a warning on first use (JEP 498) and JNI calls warn unless native access is enabled (JEP 472), which can break log-sensitive tests or alert on startup. Non-generational ZGC was removed in 24. Fixes: remove Security Manager code, upgrade libraries that use Unsafe, add --enable-native-access for legitimate native code.'],
  ['t', 'Should you use preview features from Java 25 in production?', 'Generally no. A preview needs --enable-preview at compile and run time and produces class files that only load on that exact JDK feature release, so every upgrade forces a recompile and possibly code changes, because previews do change: structured concurrency moved from ShutdownOnFailure subclasses (21 to 24) to Joiner-based StructuredTaskScope.open (25), and string templates were removed entirely.\nUse previews in prototypes, internal tools with a pinned JDK, and to give feedback. For production on 25 LTS, stick to final features; when a preview becomes final in 26 or 27 you can adopt it on the next LTS. Libraries should never ship preview class files.'],
  ['t', 'Name the module imports and compact source file rules a beginner should know.', 'import module M; (Java 25) imports all packages exported by module M and the modules it requires transitively; import module java.base covers List, Map, Path, Duration and most daily types. Single-type imports and on-demand package imports take precedence when a simple name is ambiguous. It works in ordinary classpath code.\nA compact source file (Java 25) contains methods and fields without a class declaration; the compiler wraps them in an implicit final class named after the file, imports java.base automatically, and allows void main() with no parameters as the entry point. java.lang.IO offers println, print and readln. Such a class cannot be referenced by name from other code, so it is for scripts and learning, then refactored into a normal class.'],
  ['c', 'Batch with a gatherer', 'Write `class Batches` with `static java.util.List<String> labels(java.util.List<Integer> ids, int size)` that groups ids into windows of `size` with `Gatherers.windowFixed` and turns each window into a label like `"1+2+3"`.', `class Batches {
    static java.util.List<String> labels(java.util.List<Integer> ids, int size) {
        return java.util.List.of();
    }
}`, `checkEq(List.of("1+2+3", "4+5"), Batches.labels(List.of(1, 2, 3, 4, 5), 3), "windows of 3");
checkEq(List.of("7"), Batches.labels(List.of(7), 2), "short window");
checkEq(List.of(), Batches.labels(List.of(), 2), "empty");
checkEq(List.of("1", "2"), Batches.labels(List.of(1, 2), 1), "size one");`, `import java.util.*;
import java.util.stream.*;

class Batches {
    static List<String> labels(List<Integer> ids, int size) {
        return ids.stream()
            .gather(Gatherers.windowFixed(size))
            .map(w -> w.stream().map(String::valueOf).collect(Collectors.joining("+")))
            .toList();
    }
}`, {jdk: 25}],
  ['c', 'Validate before super', 'Given `class Reading { final String text; Reading(String text) { this.text = text; } }`, write `class Celsius extends Reading` with a `final double value` field and a constructor `Celsius(double v)` that throws `IllegalArgumentException` for values below -273.15 **before** calling `super(v + " C")`, and assigns `value`.', `class Reading {
    final String text;
    Reading(String text) { this.text = text; }
}

class Celsius extends Reading {
    final double value;
    Celsius(double v) {
        super(v + " C");
        value = v;
    }
}`, `checkEq("21.5 C", new Celsius(21.5).text, "text");
checkEq(21.5, new Celsius(21.5).value, "value");
boolean threw = false;
try { new Celsius(-300); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "below absolute zero rejected");
checkEq("-273.15 C", new Celsius(-273.15).text, "boundary allowed");`, `class Reading {
    final String text;
    Reading(String text) { this.text = text; }
}

class Celsius extends Reading {
    final double value;
    Celsius(double v) {
        if (v < -273.15) throw new IllegalArgumentException("below absolute zero: " + v);
        value = v;
        super(v + " C");
    }
}`, {jdk: 25}],
  ['c', 'Tenant context with a scoped value', 'Write `class Ctx` with a `static final ScopedValue<String> TENANT`, `static String current()` returning the bound tenant or `"none"`, and `static String run(String tenant, java.util.function.Supplier<String> work)` that binds `TENANT` for the call and returns `work.get()`.', `class Ctx {
    static String saved = "none";
    static String current() { return saved; }
    static String run(String tenant, java.util.function.Supplier<String> work) {
        saved = tenant;
        return work.get();
    }
}`, `checkEq("acme", Ctx.run("acme", Ctx::current), "bound inside");
checkEq("none", Ctx.current(), "unbound after");
checkEq("b/a", Ctx.run("a", () -> Ctx.run("b", Ctx::current) + "/" + Ctx.current()), "nested rebinding");
checkEq("none", Ctx.current(), "still unbound");`, `import java.util.function.Supplier;

class Ctx {
    static final ScopedValue<String> TENANT = ScopedValue.newInstance();

    static String current() { return TENANT.isBound() ? TENANT.get() : "none"; }

    static String run(String tenant, Supplier<String> work) {
        return ScopedValue.where(TENANT, tenant).call(work::get);
    }
}`, {jdk: 25}],
],
'java-26-27': [
  ['m', 'When was Java 26 released?', ['September 2025', 'September 2026', 'March 2027', 'March 2026'], 3, 'Java 26 went GA on 17 March 2026; Java 27 followed on 15 September 2026.'],
  ['m', 'Which is the next LTS after Java 25?', ['Java 27', 'Java 28', 'Java 29', 'Java 31'], 2, 'LTS releases come every two years: 21, 25, 29 (September 2027).'],
  ['m', 'Which JEP added HTTP/3 to `java.net.http.HttpClient`?', ['JEP 321', 'JEP 527', 'JEP 110', 'JEP 517'], 3, 'JEP 517 in Java 26; JEP 321 standardised the client in 11.'],
  ['m', 'What transport does HTTP/3 run on?', ['TCP with TLS 1.2', 'SCTP', 'WebSocket', 'QUIC over UDP'], 3, 'QUIC provides streams, TLS 1.3 and loss recovery on UDP.'],
  ['m', 'Which `Http3DiscoveryMode` fails if HTTP/3 cannot be used?', ['ANY', 'ALT_SVC', 'HTTP_3_URI_ONLY', 'FALLBACK'], 2, 'ANY falls back, ALT_SVC upgrades after an Alt-Svc header, HTTP_3_URI_ONLY insists on HTTP/3.'],
  ['m', 'What is the default protocol version of a Java 26 `HttpClient`?', ['HTTP_2', 'HTTP_1_1', 'HTTP_3', 'Chosen at random'], 0, 'HTTP/3 is opt-in; existing code keeps HTTP/2 with fallback to 1.1.'],
  ['m', 'What does JEP 500 (Java 26) do?', ['Removes final fields', 'Makes all fields final', 'Adds final classes', 'Warns when deep reflection mutates a final field, preparing to block it'], 3, '“Prepare to make final mean final”: warn now, deny in a future release.'],
  ['m', 'Which option silences the JEP 500 warning for classpath code that must mutate finals?', ['--enable-final-field-mutation=ALL-UNNAMED', '--add-opens java.base/java.lang=ALL-UNNAMED', '--illegal-access=permit', '-Xverify:none'], 0, '--illegal-final-field-mutation=deny goes the other way and makes it throw.'],
  ['m', 'What did JEP 504 remove in Java 26?', ['Swing', 'JavaFX', 'The Applet API', 'AWT'], 2, 'java.applet and JApplet, deprecated since 9 and for removal since 17.'],
  ['m', 'What does JEP 516 add to the AOT cache?', ['Native code', 'Source maps', 'Class compression', 'Cached heap objects in a GC-neutral format, usable with any collector including ZGC'], 3, 'Earlier, cached objects worked only with G1, Serial and Parallel.'],
  ['m', 'What is a `LazyConstant`?', ['A preview API whose value is computed once on first access and then treated as a constant', 'A final field set in the constructor', 'A ThreadLocal', 'A Supplier that recomputes every call'], 0, 'Formerly stable values (25); preview in 26 and 27.'],
  ['m', 'What did lazy constants lose between Java 26 and 27?', ['get()', 'of()', 'orElse() and isInitialized()', 'Thread safety'], 2, 'The third preview (JEP 531) simplified the API; previews change between releases.'],
  ['m', 'In the primitive patterns preview, when is `v instanceof int i` true for a double `v`?', ['Always', 'When v is positive', 'When v converts to int without losing information', 'Never'], 2, 'Exactness: 3.0 matches, 2.5 and 1e10 do not.'],
  ['m', 'Before Java 27, when did the JVM pick Serial GC by default?', ['Never', 'On Windows', 'When the heap was over 32 GB', 'When it saw fewer than 2 CPUs or less than about 1792 MB of memory'], 3, 'JEP 523 removed that server-class check: G1 everywhere.'],
  ['m', 'How large is an object header by default on Java 27 (64-bit HotSpot)?', ['16 bytes', '12 bytes', '8 bytes', '4 bytes'], 2, 'JEP 534 made compact object headers the default.'],
  ['m', 'What does “hybrid” mean in `X25519MLKEM768` (JEP 527)?', ['Classic X25519 combined with post-quantum ML-KEM, secure if either holds', 'Two TLS versions', 'Half encrypted traffic', 'A JDK and a browser'], 0, 'An attacker must break both the classic and the post-quantum part.'],
  ['m', 'What threat does post-quantum key exchange address today?', ['SQL injection', 'Timing attacks', 'Harvest now, decrypt later: recorded traffic decrypted by a future quantum computer', 'DNS spoofing'], 2, 'Key exchange must be quantum-safe now to protect traffic recorded now.'],
  ['m', 'What does JEP 536 (Java 27) redact?', ['Heap dumps', 'Log files', 'Thread dumps', 'Sensitive values such as passwords and tokens in JFR’s recorded command line, environment variables and system properties'], 3, 'It works inside the process, before data reaches the recording; custom events are not covered.'],
  ['m', 'Which feature is still a preview in Java 27?', ['Structured concurrency', 'HTTP/3', 'Compact object headers', 'G1 everywhere'], 0, 'Seventh preview (JEP 533); the others are final.'],
  ['m', 'What is the usual strategy for non-LTS releases like 26 and 27?', ['Never install them', 'Always run them in production', 'Run production on LTS and test the latest release in CI to catch changes early', 'Use them only for applets'], 2, 'Teams with fast upgrade pipelines may run them in production, but must move every six months.'],
  ['o', `System.out.println(Arrays.toString(java.net.http.HttpClient.Version.values()));`, ['[HTTP_1_1, HTTP_2]', '[HTTP_1_1, HTTP_2, HTTP_3]', '[HTTP_2, HTTP_3]', '[HTTP_1_0, HTTP_1_1, HTTP_2, HTTP_3]'], 1, 'Java 26 added HTTP_3 to the enum.', {jdk: 26}],
  ['o', `var r1 = java.net.http.HttpRequest.newBuilder(java.net.URI.create("https://example.org/"))
    .version(java.net.http.HttpClient.Version.HTTP_3).build();
var r2 = java.net.http.HttpRequest.newBuilder(java.net.URI.create("https://example.org/")).build();
System.out.println(r1.version() + " " + r2.version());`, ['HTTP_3 HTTP_2', 'Optional[HTTP_3] Optional.empty', 'Optional[HTTP_3] Optional[HTTP_2]', 'HTTP_3 null'], 1, 'A request’s version is optional; unset means “use the client’s version”.', {jdk: 26}],
  ['o', `System.out.println(Arrays.toString(java.net.http.HttpOption.Http3DiscoveryMode.values()));`, ['[ANY, ALT_SVC, HTTP_3_URI_ONLY]', '[HTTP_3_URI_ONLY, ALT_SVC]', '[ALT_SVC, ANY]', '[AUTO, MANUAL]'], 0, 'The three discovery modes, in declaration order.', {jdk: 26}],
  ['o', `int big = 300;
double d = 2.5;
System.out.println((byte) big + " " + (int) d + " " + (byte) 65);`, ['300 2.5 65', '44 2 65', '44 3 65', '-1 2 65'], 1, 'Casts truncate silently: 300 mod 256 = 44, 2.5 becomes 2. Primitive patterns test for exactness instead.'],
  ['o', `System.out.println(((int) 3.0 == 3.0) + " " + ((float) 0.1 == 0.1) + " " + ((long) 1e19 == 1e19));`, ['true true true', 'true false false', 'false false false', 'true false true'], 1, '3.0 is exact; 0.1 has no exact float; 1e19 exceeds long and clamps to Long.MAX_VALUE.'],
  ['o', `class Holder {
    static { System.out.print("init "); }
    static final String VALUE = compute();
    static String compute() { System.out.print("compute "); return "v"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.print("start ");
        System.out.println(Holder.VALUE + Holder.VALUE);
    }
}`, ['init compute start vv', 'start init compute vv', 'start compute init vv', 'start init compute compute vv'], 1, 'The class initialises on first use (after start), once; static blocks and fields run in textual order.'],
  ['o', `Map<String, Integer> cache = new HashMap<>();
Function<String, Integer> slow = k -> { System.out.print("calc(" + k + ") "); return k.length(); };
int a = cache.computeIfAbsent("java", slow);
int b = cache.computeIfAbsent("java", slow);
System.out.println(a + b);`, ['calc(java) calc(java) 8', 'calc(java) 8', '8', 'calc(java) 44'], 1, 'computeIfAbsent computes once and caches: the hand-made lazy value that LazyConstant formalises.'],
  ['o', `long big = 1L << 40;
System.out.println((int) big + " " + Math.toIntExact(5L));
try {
    Math.toIntExact(big);
} catch (ArithmeticException e) {
    System.out.println("overflow");
}`, ['1099511627776 5\noverflow', '0 5\noverflow', '0 5', '-1 5\noverflow'], 1, 'The cast keeps the low 32 bits (all zero); toIntExact throws instead of truncating.'],
  ['o', `System.out.println(Runtime.version().feature() >= 26);`, ['false', 'true', '26', 'compile error'], 1, 'Run on JDK 26 or later, the feature number is at least 26.', {jdk: 26}],
  ['o', `Supplier<String> once = new Supplier<>() {
    private String v;
    public String get() {
        if (v == null) { System.out.print("load "); v = "cfg"; }
        return v;
    }
};
System.out.println(once.get() + once.get());`, ['load cfgcfg', 'load load cfgcfg', 'cfgcfg', 'nullcfg'], 0, 'The value is computed on the first call and reused (not thread-safe, unlike LazyConstant).'],
  ['o', `List<Integer> lazy = Collections.unmodifiableList(new AbstractList<>() {
    public Integer get(int i) { System.out.print("g" + i + " "); return i * 10; }
    public int size() { return 3; }
});
System.out.println(lazy.get(2) + lazy.size());`, ['g2 23', 'g0 g1 g2 23', '20', 'g2 203'], 0, 'Only element 2 is computed: 20 + 3 = 23. List.ofLazy adds caching on top of this idea.'],
  ['o', `float f = 16_777_217;
System.out.println((int) f + " " + (16_777_217 == (int) f));`, ['16777217 true', '16777216 false', '16777216 true', '16777218 false'], 1, 'A float has 24 bits of precision, so 16,777,217 rounds to 16,777,216: not an exact conversion.'],
  ['t', 'What did Java 26 add, and which items are final?', 'Java 26 (17 March 2026) had ten JEPs. Final: HTTP/3 for the HTTP Client API (517), warnings when deep reflection mutates final fields (500, “prepare to make final mean final”), removal of the Applet API (504), ahead-of-time object caching with any garbage collector (516) and G1 throughput improvements from lighter write barriers (522).\nPreview or incubator: PEM encodings of cryptographic objects (524, second preview), structured concurrency (525, sixth preview), lazy constants (526, second preview, formerly stable values), primitive types in patterns (530, fourth preview) and the Vector API (529, eleventh incubator). It is a non-LTS release supported until 27.'],
  ['t', 'What did Java 27 change, and why does it matter even if you stay on 25?', 'Java 27 (15 September 2026) had nine JEPs. Final: G1 as the default collector in every environment (523), compact object headers on by default (534), post-quantum hybrid key exchange for TLS 1.3 (527) and in-process redaction of sensitive data in JFR (536). Previews: lazy constants (531), primitive patterns (532), structured concurrency (533), PEM (538); the Vector API incubates (537).\nIt matters on 25 because these defaults will be in Java 29 LTS: services that relied on silent Serial GC in small containers, tools that assume 12-byte headers, and TLS configurations that pin named groups will all behave differently. Testing 27 in CI shows those changes early.'],
  ['t', 'How does the Java HttpClient use HTTP/3, and what is HTTP/3’s advantage?', 'HTTP/3 maps HTTP onto QUIC, a UDP-based transport with TLS 1.3 built in. Independent streams do not block each other when a packet is lost (TCP head-of-line blocking disappears), connection setup takes fewer round trips, and connections can survive network changes such as Wi-Fi to mobile.\nIn Java 26 you opt in with HttpClient.Builder.version(Version.HTTP_3) or per request. Because servers may not support it, H3_DISCOVERY chooses the strategy: ANY tries HTTP/3 and falls back, ALT_SVC starts over TCP and switches after the server advertises HTTP/3, HTTP_3_URI_ONLY uses HTTP/3 or fails. response.version() reports the protocol actually used.'],
  ['t', 'Explain JEP 500 and how to prepare an application for it.', 'Reflection could always change final fields after setAccessible(true). That undermines immutability guarantees and stops the JIT from treating final fields as constants. JEP 500 (Java 26) prints a warning when code mutates a final field through deep reflection, identifying the field and caller, and announces that a future release will deny it by default, as was done for illegal access to JDK internals.\nPreparation: run tests with --illegal-final-field-mutation=deny to find offenders, usually serialization, mapping and mocking libraries or dependency injection into final fields. Upgrade them, switch to constructor injection, or for code that truly must, grant --enable-final-field-mutation for that module or ALL-UNNAMED.'],
  ['t', 'What are lazy constants and how do they differ from double-checked locking?', 'A lazy constant (preview: stable values in 25, lazy constants in 26 and 27) holds a value computed by a supplier on the first get(), exactly once even with concurrent callers, and then immutable. The JVM trusts it like a final field, so the JIT can constant-fold it into compiled code. List.ofLazy and Map.ofLazy extend the idea to collections computed per element.\nDouble-checked locking with a volatile field or the holder-class idiom also defer initialisation, but they are easy to get wrong (missing volatile), the volatile read is never folded away, and the holder idiom needs a class per value. Lazy constants give startup benefits (nothing computed early) without losing steady-state performance. Being a preview, the API is still changing.'],
  ['t', 'Why did Java 27 make G1 the default everywhere?', 'Since Java 9 the JVM picked G1 only on server-class machines; with fewer than 2 CPUs or less than about 1792 MB it fell back to Serial GC. Containers made that the common case: a pod limited to 1 CPU or 1 GB silently ran Serial, with single-threaded, stop-the-world collections that hurt latency once heaps grew.\nG1 has improved a lot (smaller footprint, faster barriers in 26), so JEP 523 removed the special case: G1 is now chosen regardless of resources, making behaviour the same on a laptop and in a small pod. Anyone who wants Serial for a tiny batch job still sets -XX:+UseSerialGC explicitly.'],
  ['t', 'What are compact object headers and what should you check when they become the default?', 'Every object carries a header with a mark word (hash, lock, GC age) and a class pointer, 12 bytes on 64-bit HotSpot with compressed class pointers. Project Lilliput fitted both into one 8-byte word: experimental in 24, a product option in 25, the default in 27 (JEP 534). Applications with many small objects use 10 to 20 percent less heap and gain cache locality.\nThings to check: tools and agents that compute object layout or size (JOL, some profilers, Unsafe-based off-heap code), heap-size assumptions in capacity planning, and native code that depends on header layout. -XX:-UseCompactObjectHeaders turns it off if a tool is not ready.'],
  ['t', 'What is post-quantum hybrid key exchange in TLS 1.3 (Java 27)?', 'TLS 1.3 agrees on a session key with an ephemeral key exchange, typically X25519. A future large quantum computer could break elliptic-curve schemes, and traffic recorded today could be decrypted then. ML-KEM (FIPS 203), added to the JDK in 24, is believed quantum-safe but is newer and less battle-tested.\nJEP 527 lets JSSE negotiate hybrid groups such as X25519MLKEM768, where both an X25519 and an ML-KEM exchange feed the key derivation; an attacker must break both. It is negotiated only when the peer supports it, the same group browsers and CDNs use, and the order can be set with jdk.tls.namedGroups.'],
  ['t', 'How do you decide whether to run Java 27 in production?', 'Java 27 is non-LTS: it receives updates only until Java 28 in March 2027, so running it in production commits you to upgrading every six months. That works if you have strong automated tests, reproducible images and a pipeline that makes JDK bumps routine, and it gives earlier access to improvements like G1 everywhere and compact headers.\nMost teams keep production on 25 LTS and run the latest release in CI. That surfaces new warnings (final field mutation, Unsafe, JNI), changed defaults and removed APIs early, so the move to 29 LTS is small. Either way, pin the JDK in build toolchains and container base images so it changes only by decision.'],
  ['t', 'Using the Applet API as the example, describe how Java removes an API.', 'Java removes APIs in stages so users have years of notice. First an API is deprecated with @Deprecated (the Applet API in Java 9, after browsers dropped the plug-in), which only warns at compile time. Then it is deprecated for removal with @Deprecated(forRemoval = true) (JEP 398 in Java 17), which produces stronger, non-suppressible-by-default removal warnings. Finally a JEP removes it (JEP 504 in Java 26).\nThe same path applied to Nashorn (deprecated 11, removed 15), the Security Manager (deprecated for removal 17, permanently disabled 24) and finalization (deprecated for removal 18). Teams should treat forRemoval warnings as a deadline: jdeprscan lists uses of deprecated APIs in compiled jars.'],
  ['c', 'Memoize a supplier', 'Write `class Lazy` with `static <T> java.util.function.Supplier<T> memoize(java.util.function.Supplier<T> s)` returning a thread-safe supplier that calls `s` at most once and then returns the cached value (the pre-preview equivalent of `LazyConstant`).', `class Lazy {
    static <T> java.util.function.Supplier<T> memoize(java.util.function.Supplier<T> s) {
        return s;
    }
}`, `int[] calls = {0};
Supplier<String> m = Lazy.memoize(() -> { calls[0]++; return "cfg"; });
checkEq(0, calls[0], "not computed eagerly");
checkEq("cfg", m.get(), "first get");
checkEq("cfg", m.get(), "second get");
checkEq(1, calls[0], "computed once");
int[] c2 = {0};
Supplier<Integer> n = Lazy.memoize(() -> { c2[0]++; return 7; });
checkEq(7, n.get() + 0 * n.get(), "value");
checkEq(1, c2[0], "once again");`, `import java.util.function.Supplier;

class Lazy {
    static <T> Supplier<T> memoize(Supplier<T> s) {
        return new Supplier<T>() {
            private volatile boolean done;
            private T value;
            public T get() {
                if (!done) {
                    synchronized (this) {
                        if (!done) { value = s.get(); done = true; }
                    }
                }
                return value;
            }
        };
    }
}`],
  ['c', 'Exact narrowing', 'Write `class Exact` with `static java.util.OptionalInt toInt(double d)` that returns the value as an `int` only when the conversion is exact (a whole number within `int` range, not NaN), otherwise empty: the check `d instanceof int i` performs in the primitive patterns preview.', `class Exact {
    static java.util.OptionalInt toInt(double d) {
        return java.util.OptionalInt.of((int) d);
    }
}`, `checkEq(OptionalInt.of(3), Exact.toInt(3.0), "whole");
checkEq(OptionalInt.empty(), Exact.toInt(2.5), "fraction");
checkEq(OptionalInt.empty(), Exact.toInt(1e10), "too big");
checkEq(OptionalInt.empty(), Exact.toInt(Double.NaN), "NaN");
checkEq(OptionalInt.of(-7), Exact.toInt(-7.0), "negative");
checkEq(OptionalInt.of(Integer.MIN_VALUE), Exact.toInt(-2147483648.0), "min int");`, `import java.util.OptionalInt;

class Exact {
    static OptionalInt toInt(double d) {
        int i = (int) d;
        return (double) i == d ? OptionalInt.of(i) : OptionalInt.empty();
    }
}`],
  ['c', 'Which releases are LTS?', 'Write `class Releases` with `static boolean isLts(int feature)` returning true for 8, 11, 17 and every fourth release from 21 on (21, 25, 29, …), and `static String next(int feature)` returning the next LTS strictly after `feature` as a string such as `"29"`.', `class Releases {
    static boolean isLts(int feature) { return feature % 2 == 1; }
    static String next(int feature) { return String.valueOf(feature + 1); }
}`, `check(Releases.isLts(8) && Releases.isLts(11) && Releases.isLts(17), "old LTS");
check(Releases.isLts(21) && Releases.isLts(25) && Releases.isLts(29), "two-year LTS");
check(!Releases.isLts(26) && !Releases.isLts(27) && !Releases.isLts(9) && !Releases.isLts(23), "non-LTS");
checkEq("29", Releases.next(25), "after 25");
checkEq("29", Releases.next(27), "after 27");
checkEq("17", Releases.next(11), "after 11");
checkEq("11", Releases.next(8), "after 8");`, `class Releases {
    static boolean isLts(int feature) {
        return feature == 8 || feature == 11 || feature == 17 || (feature >= 21 && (feature - 21) % 4 == 0);
    }

    static String next(int feature) {
        int f = feature + 1;
        while (!isLts(f)) f++;
        return String.valueOf(f);
    }
}`],
],
'migration-guide': [
  ['m', 'What happens when a Java 11 runtime loads a class compiled with `--release 17`?', ['It runs, ignoring new features', 'It is recompiled on the fly', 'NoClassDefFoundError', 'UnsupportedClassVersionError'], 3, 'Class file version 61 is newer than the 55 that Java 11 supports.'],
  ['m', 'Which step should come first in a JDK migration?', ['Upgrade the build tool, libraries and agents on the current JDK', 'Use records everywhere', 'Enable virtual threads', 'Raise --release'], 0, 'Dependencies cause most failures, and they can be upgraded in small releases before the JDK changes.'],
  ['m', 'Why can the runtime be upgraded before the source level?', ['Newer JDKs run older bytecode', 'The JVM recompiles sources', 'Source level is ignored', 'Only with --enable-preview'], 0, 'Backward compatibility of class files makes “old bytecode on the new JDK” a safe intermediate step.'],
  ['m', 'What does `--release 8` check that `-source 8 -target 8` does not?', ['Syntax', 'Bytecode version', 'That only APIs present in Java 8 are used', 'Code style'], 2, 'With -source/-target the compiler still sees the current class library.'],
  ['m', 'Which tool reports uses of JDK-internal APIs and suggests replacements?', ['jcmd', 'jstat', 'jlink', 'jdeps --jdk-internals'], 3, 'Run it on the application and all of its dependency jars.'],
  ['m', 'What does `jdeprscan --for-removal` list?', ['Uses of APIs that are deprecated for removal', 'Unused classes', 'Memory leaks', 'Missing modules'], 0, 'It reads bytecode and compares it with the deprecation list of the chosen release.'],
  ['m', 'What can neither `jdeps` nor `jdeprscan` see?', ['Method calls', 'Field access', 'Reflective access by name', 'Superclasses'], 2, 'Reflection is resolved at run time, so only tests on the new JDK reveal it.'],
  ['m', '`package javax.xml.bind does not exist` appears after moving to Java 11. What is the fix?', ['Add --add-modules java.se.ee', 'Use --illegal-access=permit', 'Downgrade javac', 'Add the JAXB API and a runtime as dependencies'], 3, 'The module was removed in 11, so --add-modules (a workaround on 9 and 10) no longer helps.'],
  ['m', 'What replaced the old GC logging flags in Java 9?', ['Unified logging: -Xlog:gc*', '-verbose:memory', '-XX:+GCLog', 'JFR only'], 0, 'For example -Xlog:gc*:file=gc.log:time,uptime.'],
  ['m', 'What usually causes `InaccessibleObjectException` after moving to 17?', ['A missing semicolon', 'Too little heap', 'An old library using deep reflection into JDK internals', 'A wrong locale'], 2, 'Upgrade the library named by the first non-JDK frame of the stack trace.'],
  ['m', 'When is `--add-opens` appropriate?', ['Always, for every package', 'Never, it was removed', 'To speed up startup', 'As a documented, targeted last resort while no fixed library version exists'], 3, 'It is the remaining legitimate way to open a package, and should have an end date.'],
  ['m', 'Which import must NOT be renamed to `jakarta`?', ['javax.servlet.http.HttpServlet', 'javax.persistence.Entity', 'javax.sql.DataSource', 'javax.validation.Valid'], 2, 'javax.sql is part of Java SE; the others are Jakarta EE APIs.'],
  ['m', 'Why can a servlet filter library built for `javax.servlet` not work on Tomcat 10?', ['jakarta.servlet.Filter is a different type, so the container does not recognise the old one', 'Tomcat 10 dropped filters', 'It needs a licence', 'Tomcat 10 requires Java 25'], 0, 'Types with different package names are unrelated for the JVM.'],
  ['m', 'What makes OpenRewrite safer than search and replace?', ['It is faster', 'It edits bytecode', 'It works on a type-aware syntax tree', 'It asks before each change'], 2, 'It knows which javax type a name refers to and preserves formatting.'],
  ['m', 'After upgrading to JDK 23+, Lombok getters are “cannot find symbol”. Why?', ['Lombok was removed', 'Getters are deprecated', 'Records replaced them', 'javac no longer runs processors merely found on the classpath; configure them explicitly'], 3, 'Set annotationProcessorPaths or annotationProcessor, or pass -proc:full.'],
  ['m', 'What does `System.setSecurityManager(...)` do on Java 24+?', ['Works with a warning', 'Throws UnsupportedOperationException', 'Is ignored silently', 'Stops the JVM'], 1, 'JEP 486 permanently disabled the Security Manager.'],
  ['m', 'What do you need for Java 21’s “agent has been loaded dynamically” warning?', ['More heap', 'Load the agent at startup with -javaagent', 'Disable the JIT', 'Use --enable-preview'], 1, 'Dynamic attachment is to be disallowed by default in a future release.'],
  ['m', 'Why keep `--release` at the old level while the new JDK is proving itself?', ['It compiles faster', 'The same jar still runs on the old JDK, so rollback is only an image change', 'New levels are unstable', 'Tests need it'], 1, 'Once bytecode is at the new level, rolling back requires a rebuild.'],
  ['m', 'Which change should not share a release with the JDK upgrade?', ['A security patch of the same JDK', 'Enabling virtual threads', 'Removing dead flags', 'Pinning the image tag'], 1, 'Keep one suspect per release: virtual threads change concurrency behaviour on their own.'],
  ['m', 'What is the point of running the newest non-LTS JDK in CI?', ['It is required for LTS', 'Early warning of removals and changed defaults, without blocking delivery', 'Faster builds', 'It enables previews in production'], 1, 'A non-blocking job surfaces problems long before the next LTS.'],
  ['o', `for (int feature : new int[] {8, 11, 17, 21, 25}) System.out.print((feature + 44) + " ");
System.out.println();`, ['52 55 61 65 69 ', '8 11 17 21 25 ', '50 53 59 63 67 ', '52 54 56 58 60 '], 0, 'The class file major version is the feature number plus 44.'],
  ['o', `String v = "1.8.0_201";
System.out.println(Integer.parseInt(v.split("\\\\.")[0]) + " " + Integer.parseInt("17.0.9".split("\\\\.")[0]));`, ['8 17', '1 17', '18 17', 'NumberFormatException'], 1, 'Before Java 9 versions started with “1.”, so naive parsers report 1 for Java 8.'],
  ['o', `Runtime.Version v = Runtime.Version.parse("21.0.5+11-LTS");
System.out.println(v.feature() + " " + v.interim() + " " + v.update());`, ['21 5 11', '21 11 5', '21 0 5', '0 21 5'], 2, 'Runtime.Version (Java 9) parses feature.interim.update, so no regex is needed.'],
  ['o', `List<String> vs = new ArrayList<>(List.of("17", "8", "21", "11"));
Collections.sort(vs);
System.out.print(vs + " ");
vs.sort(Comparator.comparingInt(Integer::parseInt));
System.out.println(vs);`, ['[8, 11, 17, 21] [8, 11, 17, 21]', '[17, 8, 21, 11] [8, 11, 17, 21]', '[8, 17, 11, 21] [8, 11, 17, 21]', '[11, 17, 21, 8] [8, 11, 17, 21]'], 3, 'As strings, “8” sorts last: compare versions as numbers.'],
  ['o', `byte[] old = "caf\\u00e9".getBytes(java.nio.charset.Charset.forName("windows-1252"));
String wrong = new String(old, java.nio.charset.StandardCharsets.UTF_8);
String right = new String(old, java.nio.charset.Charset.forName("windows-1252"));
System.out.println(old.length + " " + wrong.equals("caf\\u00e9") + " " + right.equals("caf\\u00e9"));`, ['5 false true', '4 true true', '4 false true', '5 true false'], 2, 'One byte per character in windows-1252; decoding it as UTF-8 (the default since 18) damages the é.'],
  ['o', `String src = "import javax.sql.DataSource; import javax.persistence.Entity;";
System.out.println(src.replaceAll("javax\\\\.(persistence|servlet|validation)", "jakarta.$1"));`, ['import jakarta.sql.DataSource; import jakarta.persistence.Entity;', 'import javax.sql.DataSource; import jakarta.persistence.Entity;', 'import javax.sql.DataSource; import javax.persistence.Entity;', 'import javax.sql.DataSource; import jakarta.$1.Entity;'], 1, 'Only listed Jakarta EE packages move; javax.sql stays.'],
  ['o', `try {
    Thread.currentThread().stop();
    System.out.println("stopped");
} catch (UnsupportedOperationException e) {
    System.out.println("unsupported");
}`, ['stopped', 'nothing is printed', 'ThreadDeath', 'unsupported'], 3, 'Since Java 20 Thread.stop() always throws UnsupportedOperationException.'],
  ['o', `try {
    Class.forName("javax.xml.bind.JAXBContext");
    System.out.println("found");
} catch (ClassNotFoundException e) {
    System.out.println("missing " + e.getMessage());
}`, ['missing javax.xml.bind.JAXBContext', 'found', 'missing null', 'NoClassDefFoundError'], 0, 'JAXB left the JDK in Java 11, so it is only there if you add the dependency.'],
  ['o', `System.out.println(Locale.of("fr", "CA") + " " + Locale.of("fr").getLanguage() + " " + Locale.of("fr", "CA").equals(Locale.CANADA_FRENCH));`, ['fr-CA fr true', 'fr_CA fr false', 'fr_CA fr true', 'CA_fr fr true'], 2, 'Locale.of (19) replaces the deprecated constructors; toString uses an underscore.'],
  ['o', `ClassLoader cl = ClassLoader.getSystemClassLoader();
System.out.println((cl instanceof java.net.URLClassLoader) + " " + (String.class.getClassLoader() == null));`, ['true true', 'true false', 'false false', 'false true'], 3, 'Since Java 9 the application loader is not a URLClassLoader; the bootstrap loader is still null.'],
  ['o', `System.out.println(String.class.getModule().getName() + " " + java.sql.Connection.class.getModule().getName());`, ['java.lang java.sql', 'java.base java.sql', 'null null', 'java.base java.base'], 1, 'The JDK is split into modules: String lives in java.base, JDBC in java.sql.'],
  ['o', `try {
    java.lang.reflect.Field f = String.class.getDeclaredField("value");
    f.setAccessible(true);
    System.out.println("open");
} catch (Exception e) {
    System.out.println(e.getClass().getSimpleName());
}`, ['InaccessibleObjectException', 'open', 'IllegalAccessException', 'NoSuchFieldException'], 0, 'java.base does not open java.lang to classpath code, so setAccessible fails from Java 16 on.'],
  ['t', 'How would you migrate a production service from Java 8 to a current LTS?', 'I would separate the work into releases with one kind of change each. First scan with jdeps --jdk-internals and jdeprscan, then upgrade the build tool, libraries and agents while still on Java 8. Next run the full test suite at 11, 17 and the target, so each failure can be tied to one hop.\nThen run the existing bytecode on the new JDK: baseline metrics, load test, one canary, compare latency, memory and GC, with the old image as rollback. When that is stable, raise --release, and adopt new features gradually. A Spring Boot 2 to 3 move and virtual threads each get their own release, never combined with the JDK change.'],
  ['t', 'Explain the difference between runtime version and source level, and why it helps a migration.', 'The runtime is the JDK that executes the application. The source level, set with --release, decides the allowed syntax, the visible API and the class file version. A JVM accepts class files up to its own version, so Java 25 runs classes compiled for 8, while Java 11 rejects classes compiled for 17 with UnsupportedClassVersionError.\nThis lets you change the runtime alone. The jar is identical, so any difference in behaviour comes from the JDK, and rollback is just the previous base image. Only after production is stable do you raise --release, which is the point where going back would need a rebuild.'],
  ['t', 'What breaks between Java 8 and 11, and how do you fix it?', 'Java 11 removed the Java EE and CORBA modules, so JAXB, JAX-WS, javax.annotation and activation must be added as dependencies. JavaFX and Web Start are gone from the JDK. The version string format changed, the application class loader is no longer a URLClassLoader, and reflection into internals prints warnings.\nOperations change too: GC logging moved to -Xlog:gc*, some old flags stop the JVM from starting, and the default collector became G1 instead of Parallel. So I review start scripts, remove old tuning flags, and measure again. Old versions of bytecode libraries such as ASM, cglib or Lombok must be upgraded because they cannot read newer class files.'],
  ['t', 'What is strong encapsulation, how does it show up in an upgrade to 17, and what is the right response?', 'Since Java 9 the JDK is modular, and packages that are not exported or opened are internal. Java 9 to 15 allowed illegal reflective access with a warning, 16 denied it by default, and 17 removed the switch. The result is InaccessibleObjectException when a library calls setAccessible on a JDK-private member.\nThe right response is to find the library in the stack trace and upgrade it, since most published fixes years ago. If no fixed version exists, add one precise --add-opens module/package=ALL-UNNAMED and record why it is there. Opening many packages by default only hides the problem until the next upgrade.'],
  ['t', 'Why was `javax` renamed to `jakarta`, and why is it hard to do gradually?', 'Oracle transferred Java EE to the Eclipse Foundation but kept the rights to the javax namespace, so the specifications could not evolve under it. Jakarta EE 9 therefore renamed packages such as javax.servlet, javax.persistence and javax.validation to jakarta.*. Java SE packages such as javax.sql and javax.crypto were not affected.\nIt is hard to do gradually because the package is part of a type’s identity: a javax.servlet.Filter is not a jakarta.servlet.Filter. The container, the framework, the ORM and every library that touches these APIs must move together. In practice that means going to Spring Boot 3 as one project, with OpenRewrite doing the imports.'],
  ['t', 'What does OpenRewrite do well, and what does it leave to you?', 'OpenRewrite parses code into a syntax tree with type information, applies recipes and prints the code back with the original formatting. It is very good at mechanical changes: replacing deprecated calls, renaming packages by type, updating build files and properties, moving JUnit 4 tests to 5, or Spring Boot 2 to 3.\nIt does not understand intent. Custom Security Manager logic, code that relied on an old default, performance tuning and reflective tricks still need a person. I run one recipe at a time, commit its result separately, review the diff like any pull request and rely on tests, because a correct-looking mechanical change can still alter behaviour.'],
  ['t', 'Your build fails with “cannot find symbol: getName()” after moving from JDK 21 to 25. What happened?', 'The method is generated by an annotation processor such as Lombok. Until JDK 22, javac ran any processor it discovered on the classpath. Since JDK 23 that implicit behaviour is off: processors run only if annotation processing is configured explicitly, so no getters are generated and every use fails to compile.\nThe fix is to declare the processor: annotationProcessorPaths in the Maven compiler plugin, or the annotationProcessor configuration in Gradle. Passing -proc:full restores the old behaviour as a quick workaround. Also check that the processor version supports the new JDK, since Lombok hooks into compiler internals. The change was made for security: a jar on the classpath should not run code during compilation.'],
  ['t', 'How do you roll out a new JDK safely and what do you measure?', 'I record a baseline on the old JDK under normal load: startup time, p50 and p99 latency, throughput, CPU, GC pauses and the container’s total memory, not only heap. After tests and a load test pass, one canary instance runs the same jar on the new JDK beside the old ones, with the same traffic.\nI compare those metrics and the logs, looking for new warnings. If something is off, rollback is the previous image tag. Then I widen the rollout. The image tag is pinned exactly, flags that only suited the old collector are removed, and --release stays at the old level until the new runtime has been stable for some time.'],
  ['t', 'Should a team upgrade through every LTS or jump directly to the newest?', 'Deploying on each LTS is not necessary. With good tests and up-to-date libraries, jumping from 8 or 11 to 21 or 25 saves release effort. I would still run the test suite on each LTS in between, because it separates the causes: failures that first appear on 17 point to encapsulation, those on 11 to removed modules.\nSteps in production make sense with weak tests, vendor products that support only certain versions, or a framework change on the path. With Spring Boot 2 the usual route is Boot 2.7 on Java 17, then Boot 3 with jakarta, then Java 21 or 25. Each of those is a separate release.'],
  ['t', 'What JDK policy would you propose for a company with fifty services?', 'Production runs an LTS, and a new LTS is adopted within about a year, starting with low-risk services. Everyone uses the same vendor build, the version is pinned in build toolchains and base images, and quarterly security updates are rolled out automatically. A shared parent build or convention plugin keeps versions consistent.\nCI runs the LTS as the blocking job and the newest JDK as a non-blocking one, so removals and changed defaults become visible early. Preview features are for prototypes only, because their class files load on just one release. Warnings about APIs deprecated for removal become tickets with an owner, and every --add-opens has a reason and an end date.'],
  ['c', 'Parse any Java version', 'Write `class JavaVersion` with `static int feature(String v)` returning the feature number for both formats: `"1.8.0_201"` → 8, `"11.0.2"` → 11, `"17"` → 17, `"21.0.1+12-LTS"` → 21, `"25-ea"` → 25. Throw `IllegalArgumentException` if the string does not start with a number.', `class JavaVersion {
    static int feature(String v) {
        return Integer.parseInt(v.split("\\\\.")[0]);
    }
}`, `checkEq(8, JavaVersion.feature("1.8.0_201"), "old format");
checkEq(11, JavaVersion.feature("11.0.2"), "new format");
checkEq(17, JavaVersion.feature("17"), "plain");
checkEq(21, JavaVersion.feature("21.0.1+12-LTS"), "build info");
checkEq(25, JavaVersion.feature("25-ea"), "early access");
boolean threw = false;
try { JavaVersion.feature("java"); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "not a version");`, `import java.util.regex.*;

class JavaVersion {
    private static final Pattern P = Pattern.compile("^(?:1\\\\.)?(\\\\d+)");

    static int feature(String v) {
        Matcher m = P.matcher(v);
        if (!m.find()) throw new IllegalArgumentException("not a Java version: " + v);
        return Integer.parseInt(m.group(1));
    }
}`],
  ['c', 'Rename to jakarta, carefully', 'Write `class Jakarta` with `static String migrate(String line)` that renames `javax.` to `jakarta.` only for the packages `servlet`, `persistence`, `validation`, `annotation` and `transaction`, leaving Java SE packages alone, including `javax.annotation.processing` and `javax.transaction.xa`.', `class Jakarta {
    static String migrate(String line) {
        return line.replace("javax.", "jakarta.");
    }
}`, `checkEq("import jakarta.servlet.Filter;", Jakarta.migrate("import javax.servlet.Filter;"), "servlet");
checkEq("import jakarta.annotation.PostConstruct;", Jakarta.migrate("import javax.annotation.PostConstruct;"), "annotation");
checkEq("import javax.sql.DataSource;", Jakarta.migrate("import javax.sql.DataSource;"), "java se stays");
checkEq("import javax.annotation.processing.Processor;", Jakarta.migrate("import javax.annotation.processing.Processor;"), "processing stays");
checkEq("import javax.transaction.xa.XAResource;", Jakarta.migrate("import javax.transaction.xa.XAResource;"), "xa stays");
checkEq("jakarta.persistence.Entity javax.crypto.Cipher", Jakarta.migrate("javax.persistence.Entity javax.crypto.Cipher"), "mixed");`, `class Jakarta {
    static String migrate(String line) {
        return line.replaceAll(
            "\\\\bjavax\\\\.(servlet|persistence|validation|annotation(?!\\\\.processing)|transaction(?!\\\\.xa))\\\\b",
            "jakarta.$1");
    }
}`],
  ['c', 'Read a class file version', 'Write `class ClassFile` with `static int feature(byte[] header)`: a class file starts with the magic number `0xCAFEBABE` (4 bytes), then minor (2 bytes) and major version (2 bytes), big-endian. Return the Java feature number (major − 44), or throw `IllegalArgumentException` for a wrong magic number or fewer than 8 bytes.', `class ClassFile {
    static int feature(byte[] header) {
        return header[7];
    }
}`, `byte[] j8 = {(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE, 0, 0, 0, 52};
byte[] j25 = {(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE, 0, 0, 0, 69};
byte[] far = {(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE, 0, 0, 1, 0};
checkEq(8, ClassFile.feature(j8), "java 8");
checkEq(25, ClassFile.feature(j25), "java 25");
checkEq(212, ClassFile.feature(far), "two-byte major");
int threw = 0;
try { ClassFile.feature(new byte[] {1, 2, 3, 4, 0, 0, 0, 52}); } catch (IllegalArgumentException e) { threw++; }
try { ClassFile.feature(new byte[] {(byte) 0xCA}); } catch (IllegalArgumentException e) { threw++; }
checkEq(2, threw, "bad magic and short input");`, `import java.nio.ByteBuffer;

class ClassFile {
    static int feature(byte[] header) {
        if (header.length < 8) throw new IllegalArgumentException("too short");
        ByteBuffer b = ByteBuffer.wrap(header);              // big-endian by default
        if (b.getInt() != 0xCAFEBABE) throw new IllegalArgumentException("not a class file");
        b.getShort();                                        // minor version
        return Short.toUnsignedInt(b.getShort()) - 44;
    }
}`],
],
};
