import { lesson } from '../mk.js';
export default {
'lambda-basics': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Write lambdas in every syntactic form: expression and block bodies, implicit, explicit and `var` parameters', 'Explain target typing: a lambda takes its type from the context, and where no context exists it does not compile', 'Define a functional interface (one abstract method) and recognise one in the JDK', 'Explain why captured local variables must be effectively final, and the safe workarounds', 'Know the lexical-scope rules: `this`, `return`, no shadowing, checked exceptions', 'Diagnose ambiguous overloads such as `submit(Runnable)` vs `submit(Callable)`'],
  met: ['Lines', 'Captured vars', 'Objects'],
  boxes: [['lam', 'Lambda expression', 'code', '(params) -> body'], ['target', 'Target type', 'flag', 'from the context'], ['fi', 'Functional interface', 'key', 'one abstract method'], ['cap', 'Captured values', 'lock', 'effectively final']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FROM ANONYMOUS CLASS TO LAMBDA', c: ['new Comparator<String>() { public int compare(String a, String b) { return a.length() - b.length(); } }', '(String a, String b) -> a.length() - b.length()', '(a, b) -> a.length() - b.length()', 'Comparator.comparingInt(String::length)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Six lines of ceremony to pass one line of behaviour',
      p: ['Before Java 8, sorting strings by length meant an anonymous class: `new Comparator<String>() { @Override public int compare(String a, String b) { return a.length() - b.length(); } }`. Six lines, one of which matters. The same ceremony wrapped every `Runnable` for a thread, every listener in Swing and every callback in a library, so Java code passed behaviour around reluctantly.',
        'Java 8 (2014) added **lambda expressions**: `(a, b) -> a.length() - b.length()`. A lambda is an anonymous function the compiler converts into an instance of an interface. That small change made the Streams API, `Optional`, `CompletableFuture`, the `Map` methods from M13 and modern Spring possible. This lesson covers the syntax, where a lambda gets its type, what it may capture, and the rules that trip people up.'],
      c: ['key', 'A lambda is behaviour written as a value: it becomes an object implementing a one-method interface.'], on: ['lam', 'fi'], o: { mem: { hl: [0, 1] } }, note: 'names.sort((a, b) -> a.length() - b.length());   // was a 6-line anonymous class', m: ['6 → 1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Syntax', h: 'Every shape a lambda can take',
      p: ['Parameters, an arrow, a body. One implicitly typed parameter needs no parentheses: `s -> s.isEmpty()`. Zero or several need them: `() -> 42`, `(a, b) -> a + b`. Types may be explicit, `(String a, String b) -> a.compareTo(b)`, or since Java 11 written as `var`, `(var a, var b) -> …`, which allows annotations such as `(@NonNull var s) -> …`. You cannot mix styles in one lambda.',
        'The body is either an **expression**, whose value is returned implicitly, or a **block** in braces with explicit `return` statements: `x -> { int y = x * 2; return y + 1; }`. An expression body that is a method call, like `s -> list.add(s)`, can fit an interface that returns `void` too: its value is discarded. A block must either always return a value or never do.'],
      c: ['tip', 'Expression body → implicit return; block body → explicit return (or none for void).'], on: ['lam'], o: { mem: { c: ['s -> s.isEmpty()   () -> 42   (a, b) -> a + b', '(String a, String b) -> a.compareTo(b)', '(var a, var b) -> a + b   (Java 11)', 'x -> { int y = x * 2; return y + 1; }'], hl: [0, 3] } }, note: 'Function<Integer, Integer> f = x -> { int y = x * 2; return y + 1; };', m: ['1', '0', '1'] },
    { tag: 'THEORY', n: 'Target typing', h: 'Theory: a lambda has no type until the context gives it one',
      p: ['`x -> x * 2` could be a `Function<Integer, Integer>`, an `IntUnaryOperator`, a `UnaryOperator<Long>` or a user interface. The compiler decides from the **target type**: the type expected where the lambda appears. Assignment (`Runnable r = () -> …`), a method argument (`list.removeIf(s -> s.isBlank())`), a `return` statement, a conditional expression branch, and a cast all supply one.',
        'The target must be a **functional interface**, and the lambda must be compatible with its single abstract method: same number of parameters, a body whose value fits the return type (or `void`), and no checked exceptions the method does not declare. The parameter types are then inferred from the method’s parameter types, which is why `(a, b) -> a.length()` compiles inside `Comparator<String>` without naming `String`.'],
      c: ['key', 'Same lambda text, different types: the target type decides what object is created.'], on: ['lam', 'target', 'fi'], f: [['target', 'lam', 'good', 'gives parameter and return types']], o: { mem: { c: ['Function<Integer, Integer> f = x -> x * 2', 'IntUnaryOperator g = x -> x * 2', 'same text, two unrelated types'], hl: [0, 1] } }, note: 'Comparator<String> byLen = (a, b) -> a.length() - b.length();   // a, b inferred as String', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Functional interface', h: 'A functional interface has exactly one abstract method',
      p: ['Any interface with **one abstract method** is a functional interface, whether or not it says so: `Runnable` (`run`), `Callable<V>` (`call`), `Comparator<T>` (`compare`), `ActionListener`, and the 43 interfaces of `java.util.function` (next lesson). Default and static methods do not count, so `Comparator` keeps its dozens of helpers. Abstract methods that match public methods of `Object`, like `Comparator.equals(Object)`, do not count either.',
        'The optional `@FunctionalInterface` annotation asks the compiler to check the rule, so adding a second abstract method later fails at the declaration rather than at every lambda. The single abstract method is often called the **SAM** (single abstract method); a lambda is sometimes called a “SAM conversion”. Abstract classes never qualify, even with one abstract method.'],
      c: ['tip', 'One abstract method (ignoring defaults, statics and Object methods) = functional interface.'], on: ['fi'], o: { mem: { c: ['Runnable: void run()', 'Comparator<T>: int compare(T, T) (+ equals from Object, + defaults)', '@FunctionalInterface → compiler enforces one abstract method'], hl: [1] } }, note: '@FunctionalInterface interface Validator<T> { boolean validate(T t); default Validator<T> and(Validator<T> o) { … } }', m: ['1', '0', '1'] },
    { tag: 'PROBLEM', n: 'No target', h: 'No target type, no lambda: `var`, `Object` and method chains',
      p: ['`var f = x -> x * 2;` does not compile: `var` needs a type from the right-hand side, and the lambda needs one from the left, so neither has one. `Object o = () -> {};` fails too: `Object` is not a functional interface. Calling a method directly on a lambda, `(x -> x).apply(1)`, has no context at all. The error message reads “lambda expression not expected here” or “cannot infer type”.',
        'Fixes: declare the interface type (`Function<Integer, Integer> f = …`), cast (`Object o = (Runnable) () -> {};`), or put the lambda where a parameter supplies the type. Generic methods sometimes need help: `Comparator.comparing(p -> p.name()).reversed()` fails because the chained `reversed()` removes the context for `p`; write `Comparator.comparing(Person::name).reversed()` or `Comparator.comparing((Person p) -> p.name()).reversed()`.'],
      c: ['warn', 'var, Object and chained calls give a lambda no target: declare the interface type or cast.'], bad: ['lam', 'target'], o: { mem: { c: ['var f = x -> x * 2;            ✗ cannot infer type', 'Object o = () -> {};            ✗ not a functional interface', 'comparing(p -> p.name()).reversed() ✗ p is Object'], hl: [0, 2] } }, note: 'Comparator<Person> c = Comparator.comparing((Person p) -> p.name()).reversed();   // explicit type restores context', m: ['1', '0', 'compile error'] },
    { tag: 'THEORY', n: 'Capture', h: 'Theory: lambdas capture values, so locals must be effectively final',
      p: ['A lambda may use local variables of the enclosing method, but only if they are **final or effectively final**: never assigned after initialisation. The reason is how capture works. The lambda may run later, on another thread, after the method has returned and its stack frame is gone, so it cannot hold a reference to the variable’s slot. Instead the compiler **copies the value** into the lambda object when it is created.',
        'If the variable could change afterwards, the copy and the original would silently disagree, and with threads you would have unsynchronised shared state. Java forbids the ambiguity at compile time: “local variables referenced from a lambda expression must be final or effectively final”. Fields and array elements are different: the lambda captures `this` or the array reference, and the contents can change freely (with all the thread-safety consequences).'],
      c: ['key', 'Capture copies the value of a local; that is only honest if the local never changes.'], on: ['cap', 'lam'], f: [['cap', 'lam', 'good', 'value copied at creation']], o: { mem: { c: ['int limit = 10;   (effectively final)', 'Predicate<Integer> p = x -> x > limit;   // copies 10', 'limit = 20;  → compile error at the lambda'], hl: [1, 2] } }, note: 'int limit = 10; Predicate<Integer> big = x -> x > limit;   // limit is copied into the lambda object', m: ['1', '1', '1'] },
    { tag: 'PROBLEM', n: 'Counters', h: 'The counter that will not compile, and the fixes',
      p: ['The classic mistake: `int count = 0; list.forEach(s -> count++);` fails, because `count` is modified. People reach for hacks: a one-element array `int[] count = {0}` or an `AtomicInteger`. Both compile, since the reference stays final while the contents change, but they reintroduce the mutable shared state the rule tried to prevent, and the array version is wrong if the lambda runs on several threads.',
        'Usually the fix is to stop mutating: compute the value instead. `long count = list.stream().filter(s -> s.startsWith("a")).count();`, `int total = list.stream().mapToInt(String::length).sum();`, or a plain for-each loop, which may modify locals freely. Keep `AtomicInteger`/`LongAdder` for genuinely concurrent counters. Side effects inside lambdas passed to streams are discouraged for exactly this reason (M15).'],
      c: ['warn', 'Mutating a local from a lambda: use a loop or a stream reduction, not an array hack.'], bad: ['cap'], on: ['lam'], o: { mem: { c: ['list.forEach(s -> count++)  ✗ compile error', 'int[] c = {0}; forEach(s -> c[0]++)  compiles, unsafe on threads', 'long n = list.stream().filter(…).count()  ✓'], hl: [0, 2] } }, note: 'long shortWords = words.stream().filter(w -> w.length() < 4).count();', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Lexical scope', h: 'Lexical scope: `this`, `return` and names mean what they mean outside',
      p: ['A lambda body is **not** a new class scope. `this` and `super` refer to the enclosing instance, not to the lambda object, so `() -> this.name` reads the outer object’s field, and `toString()` calls the outer method. Inside an anonymous class, `this` is the anonymous object itself, and its inherited members can shadow outer names: a frequent source of bugs that lambdas removed.',
        'Because there is no new scope, a lambda parameter or local may not reuse the name of a local variable in the enclosing method: `int x = 1; Function<Integer, Integer> f = x -> x;` is a compile error. `return` returns from the lambda, not from the enclosing method, and `break`/`continue` cannot jump out of it. That is why `forEach` cannot be stopped early; use a loop or `anyMatch`.'],
      c: ['tip', 'Inside a lambda, this is the enclosing object; return leaves the lambda only.'], on: ['lam'], dim: ['fi'], o: { mem: { c: ['lambda: this → enclosing object', 'anonymous class: this → the anonymous object', 'int x; x -> x  ✗ already defined'], hl: [0, 1] } }, note: 'class Greeter { String name = "outer"; Runnable r = () -> System.out.println(this.name); }   // prints outer', m: ['1', '0', '1'] },
    { tag: 'CASE', n: 'Loops', h: 'Case: capturing loop variables',
      p: ['Creating tasks in a loop: `for (int i = 0; i < 3; i++) tasks.add(() -> System.out.println(i));` does not compile, because `i` changes on every iteration. Copy it into a fresh variable inside the loop body, `int n = i;`, and capture `n`: each iteration has its own effectively final `n`, so each lambda prints its own number.',
        'The enhanced for loop needs no copy: in `for (String s : names) tasks.add(() -> greet(s));` the variable `s` is a new effectively final variable on each iteration. Java therefore avoids Python’s late-binding surprise, where closures created in a loop all see the last value, but it does so with a compile error rather than a silent bug. `IntStream.range(0, 3).mapToObj(i -> (Runnable) () -> …)` is the stream version.'],
      c: ['tip', 'Classic for: copy i into a local first. Enhanced for: the variable is already fresh each time.'], on: ['cap'], o: { mem: { c: ['for (int i …) () -> i   ✗ i is not effectively final', 'for (int i …) { int n = i; () -> n }   ✓ 0, 1, 2', 'for (String s : names) () -> s   ✓'], hl: [1] } }, note: 'for (int i = 0; i < 3; i++) { int n = i; tasks.add(() -> System.out.println(n)); }', m: ['3', '3', '3'] },
    { tag: 'PROBLEM', n: 'Checked exceptions', h: 'Checked exceptions do not cross the lambda boundary',
      p: ['A lambda may throw a checked exception only if the functional interface’s method declares it. `Function.apply` declares nothing, so `paths.stream().map(p -> Files.readString(p))` fails: “unreported exception IOException”. `Callable.call() throws Exception` is the exception (literally), which is one reason `ExecutorService.submit` accepts `Callable`.',
        'Options: catch inside the lambda and wrap, `p -> { try { return Files.readString(p); } catch (IOException e) { throw new UncheckedIOException(e); } }`; extract that into a helper method and use a method reference; or define your own interface, `interface IoFunction<T, R> { R apply(T t) throws IOException; }`, when the exception should propagate. Swallowing the exception and returning `null` is the option to avoid.'],
      c: ['warn', 'Function, Consumer, Supplier declare no checked exceptions: wrap in UncheckedIOException or use a custom interface.'], bad: ['fi'], on: ['lam'], o: { mem: { c: ['map(p -> Files.readString(p))  ✗ unreported IOException', 'catch → throw new UncheckedIOException(e)  ✓', 'interface IoFunction<T, R> { R apply(T t) throws IOException; }  ✓'], hl: [0] } }, note: 'static String read(Path p) { try { return Files.readString(p); } catch (IOException e) { throw new UncheckedIOException(e); } }', m: ['1', '0', '1'] },
    { tag: 'PROBLEM', n: 'Ambiguity', h: 'Overloads that take different lambdas can be ambiguous',
      p: ['`ExecutorService.submit` is overloaded for `Runnable` (returns nothing) and `Callable<T>` (returns a value). `submit(() -> 42)` picks `Callable`, because a bare value cannot be the body of a `void` method. `submit(() -> System.out.println("x"))` picks `Runnable`, because `println` returns `void` and so cannot supply `Callable`’s result. `submit(() -> list.add(x))` fits both, and the compiler prefers `Callable` as the more specific match. The rules work, but reading them takes care.',
        'Real ambiguity appears when two overloads take interfaces of the same shape: `run(Supplier<String>)` and `run(Callable<String>)` both accept `() -> "x"`, and the call fails with “reference to run is ambiguous”. Likewise `go(Function<String, Integer>)` and `go(ToIntFunction<String>)` with `s -> s.length()`. API designers avoid such overloads (name them `map` and `mapToInt`); callers resolve them with a cast or an explicitly typed lambda.'],
      c: ['warn', 'Overloads on same-arity functional interfaces make implicit lambdas ambiguous: give them different names.'], bad: ['target'], on: ['fi'], o: { mem: { c: ['submit(() -> 42) → Callable (value)', 'submit(() -> println("x")) → Runnable (void)', 'run(Supplier) + run(Callable): run(() -> "x") ✗ ambiguous'], hl: [2] } }, note: 'run((Supplier<String>) () -> "x");   // a cast picks the overload', m: ['1', '0', 'compile error'] },
    { tag: 'CONCEPT', n: 'Odds & ends', h: '`var` parameters, no generic lambdas, and lambda identity',
      p: ['`var` in lambda parameters (Java 11) exists so you can annotate an inferred parameter: `(@Nonnull var s) -> s.trim()`. Either all parameters use `var` or none. A lambda cannot declare its own type parameters: if the functional method is generic (`<T> T pick(T a, T b)`), you must implement it with a method reference or an anonymous class.',
        'Lambdas have no useful identity or equality: two textually identical lambdas are different objects, and even one lambda expression may or may not return the same object on each evaluation (non-capturing ones usually do, as an implementation detail). Do not use them as map keys or compare them with `==`, and do not serialise them unless the target interface is `Serializable`, which is fragile across versions.'],
      c: ['tip', 'Never rely on lambda identity, equals or serialisation.'], on: ['lam'], dim: ['cap'], o: { mem: { c: ['(@Nonnull var s) -> s.trim()   (Java 11)', '(var a, b) -> …   ✗ all or none', 'f1 == f2 → unspecified; equals → identity'], hl: [0] } }, note: 'BiFunction<String, String, String> join = (var a, var b) -> a + b;', m: ['1', '0', '1'] },
    { tag: 'BRIDGE', n: 'Closures', h: 'Bridge: Java lambdas versus closures elsewhere', hub: [['py', 'scope-closures']],
      p: ['In Python and JavaScript, closures capture **variables**, not values: they can read later changes, and with `nonlocal` (Python) or plain assignment (JavaScript) they can modify the outer variable. That power brings the late-binding trap, where loop closures all see the final loop value. Java chose value capture plus the effectively-final rule, so a captured local always means one value.',
        'Java’s anonymous classes had the same restriction even earlier (they required `final` until Java 8 relaxed it to effectively final). If you need a mutable closure in Java, you make the mutation explicit with a field, an object, or an atomic. The Python course covers closures, cells and `nonlocal` in depth; the Java takeaway is simply: lambdas see a snapshot of locals, and live state lives in objects.'],
      c: ['key', 'Java captures values (effectively final); Python and JS capture variables.'], on: ['cap'], dim: ['target'], note: 'Java: x copied at creation   ·   Python: cell shared, read at call time', m: ['1', '1', '1'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “Why must variables used in a lambda be effectively final?”',
      p: ['“A lambda can outlive the method that created it: it can be stored, returned or run on another thread after the stack frame is gone. So Java does not capture the variable itself; it copies its current value into the lambda object, much like an anonymous class constructor argument. If the variable could be reassigned afterwards, the lambda would hold a stale copy and the program would be misleading, and sharing a mutable local between threads would be a data race with no way to synchronise it.”',
        '“Requiring effectively final makes capture-by-value safe and unambiguous, with no synchronisation needed. Instance fields are different: the lambda captures `this`, so fields can change, and thread safety is the programmer’s job. If I need to accumulate, I use a stream reduction or a loop; for concurrent counters, an `AtomicInteger` or `LongAdder`.” Mention that anonymous classes follow the same rule.'],
      c: ['key', 'Value capture + possible later/concurrent execution ⇒ the local must never change.'], on: ['cap', 'lam'], note: 'captured local → copied value → must not change   ·   field → via this → may change (sync needed)', m: ['1', '1', '1'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: lambda rules on one page',
      p: ['A lambda `(params) -> body` is converted into an instance of a functional interface, chosen by the target type of its context (assignment, argument, return, cast). Without a target (`var`, `Object`, a chained call) it does not compile. Functional interfaces have one abstract method; defaults, statics and `Object` methods do not count, and `@FunctionalInterface` makes the compiler check.',
        'Captured locals must be effectively final because their values are copied; fields and array contents may change. `this` means the enclosing object, parameters cannot shadow locals, `return` exits only the lambda, and checked exceptions must be declared by the interface. Overloads on same-shaped interfaces are ambiguous. Next: the 43 interfaces of `java.util.function`.'],
      c: ['key', 'Target type in, value capture inside, one abstract method out.'], on: ['lam', 'target', 'fi', 'cap'], note: '(params) -> expression   ·   (params) -> { statements; return v; }', m: ['1', 'final', '1'],
      table: [['Rule', 'Example'], ['Expression body returns', 'x -> x * 2'], ['Block body needs return', 'x -> { return x * 2; }'], ['Type comes from target', 'Comparator<String> c = (a, b) -> …'], ['No target → error', 'var f = x -> x;  ✗'], ['Locals effectively final', 'int n = i; () -> n'], ['this = enclosing object', '() -> this.name'], ['Checked exceptions only if declared', 'Callable may throw; Function may not']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;

class Greeter {
    String name = "outer";

    void show() {
        Runnable lambda = () -> System.out.println("lambda this is Runnable? " + (this instanceof Runnable) + ", name=" + this.name);
        Runnable anon = new Runnable() {
            String name = "inner";
            public void run() {
                System.out.println("anonymous this is Runnable? " + (this instanceof Runnable) + ", name=" + this.name);
            }
        };
        lambda.run();
        anon.run();
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> words = new ArrayList<>(List.of("kiwi", "fig", "banana", "apple"));
        words.sort((a, b) -> a.length() - b.length());
        System.out.println("by length " + words);

        Function<Integer, Integer> twice = x -> x * 2;
        IntUnaryOperator twiceInt = x -> x * 2;           // same text, different type
        BinaryOperator<Integer> add = (a, b) -> a + b;
        Supplier<String> hello = () -> "hello";
        Function<Integer, Integer> block = x -> { int y = x * 2; return y + 1; };
        System.out.println(twice.apply(5) + " " + twiceInt.applyAsInt(5) + " " + add.apply(2, 3) + " " + hello.get() + " " + block.apply(5));

        int limit = 4;                                    // effectively final
        Predicate<String> isLong = s -> s.length() > limit;
        System.out.println("long words " + words.stream().filter(isLong).toList());

        List<Runnable> tasks = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            int n = i;                                    // fresh copy per iteration
            tasks.add(() -> System.out.print("task" + n + " "));
        }
        tasks.forEach(Runnable::run);
        System.out.println();

        long shortWords = words.stream().filter(w -> w.length() < 5).count();
        System.out.println("short words " + shortWords);

        new Greeter().show();
    }
}`, out: `by length [fig, kiwi, apple, banana]
10 10 5 hello 11
long words [apple, banana]
task0 task1 task2 
short words 2
lambda this is Runnable? false, name=outer
anonymous this is Runnable? true, name=inner` },
  quiz: [
    ['Why does `var f = x -> x * 2;` not compile?', ['Lambdas cannot multiply', 'Neither side provides a target type', 'var is not allowed in methods'], 1, 'A lambda needs a functional-interface target type from its context.'],
    ['Inside a lambda, what does `this` refer to?', ['The lambda object', 'The enclosing instance', 'null'], 1, 'Lambdas are lexically scoped; anonymous classes are not.'],
    ['Which local variables may a lambda use?', ['Any', 'Only final or effectively final ones', 'Only static ones'], 1, 'Captured values are copied, so the variable must never change.'],
  ],
  cheat: ['Forms: x -> expr · (a, b) -> expr · () -> expr · (Type a) -> … · (var a, var b) -> … (11) · x -> { …; return v; }', 'Target typing: type comes from assignment, argument, return, cast; no target (var, Object, chained call) → error.', 'Functional interface: exactly one abstract method (defaults, statics, Object methods don’t count); @FunctionalInterface checks it.', 'Captured locals must be effectively final (value is copied); fields/array contents may change.', 'Fix counters with streams (count, sum) or loops; AtomicInteger/LongAdder only for real concurrency.', 'this = enclosing instance; params can’t shadow locals; return exits the lambda only.', 'Checked exceptions only if the SAM declares them: wrap in UncheckedIOException or define a throwing interface.', 'Overloads on same-shaped interfaces (Supplier vs Callable) → ambiguous; cast or rename.'],
}),
'functional-interfaces': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Name the four core shapes, `Function`, `Consumer`, `Supplier` and `Predicate`, and their method names', 'Use the two-argument (`Bi…`) and same-type (`UnaryOperator`, `BinaryOperator`) variants', 'Avoid boxing with the primitive specialisations: `IntPredicate`, `ToIntFunction`, `IntBinaryOperator` …', 'Find the right interface among the 43 in `java.util.function` from a signature', 'Decide when to define your own `@FunctionalInterface` instead', 'Recognise these interfaces in the JDK APIs you already use (`removeIf`, `computeIfAbsent`, `forEach`, `Optional`)'],
  met: ['Interfaces', 'Boxing', 'Calls'],
  boxes: [['fn', 'Function<T, R>', 'route', 'R apply(T)'], ['con', 'Consumer<T>', 'play', 'void accept(T)'], ['sup', 'Supplier<T>', 'sparkle', 'T get()'], ['pred', 'Predicate<T>', 'filter', 'boolean test(T)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'READ THE SIGNATURE, PICK THE INTERFACE', c: ['T → R          Function<T, R>.apply', 'T → void       Consumer<T>.accept', '() → T         Supplier<T>.get', 'T → boolean    Predicate<T>.test', 'int → int      IntUnaryOperator.applyAsInt'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which interface does this lambda need?',
      p: ['You have a lambda that takes an `Order` and returns its total, another that takes a `String` and prints it, one that creates an empty `ArrayList`, and one that checks whether a user is active. Before Java 8 every library invented its own interface for each shape (`Transformer`, `Closure`, `Factory`, `Filter` in Apache Commons alone), so lambdas from one library did not plug into another.',
        'Java 8 standardised the shapes in `java.util.function`: 43 interfaces built from four core ones. Knowing them by signature is a daily skill, because every stream, `Optional`, `CompletableFuture` and collection method speaks them, and interviewers ask “what is the difference between `Function` and `Consumer`?” or “why does `IntPredicate` exist?”. This lesson maps the whole package.'],
      c: ['key', 'Read the signature (inputs → output) and the interface name follows.'], on: ['fn', 'con', 'sup', 'pred'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Function<Order, BigDecimal> total   Consumer<String> print   Supplier<List<T>> fresh   Predicate<User> active', m: ['4', '0', '1'] },
    { tag: 'THEORY', n: 'Four shapes', h: 'Theory: four core shapes cover almost everything',
      p: ['`Function<T, R>` maps an input to an output: `R apply(T t)`. `Consumer<T>` takes an input and returns nothing, so it exists for side effects: `void accept(T t)`. `Supplier<T>` takes nothing and produces a value: `T get()`, used for lazy or repeated creation. `Predicate<T>` tests an input: `boolean test(T t)`, used for filtering and validation.',
        'The method names differ on purpose (`apply`, `accept`, `get`, `test`) so a class can implement several of them at once without clashes, and so code reads naturally: `if (isActive.test(user))`, `cache.computeIfAbsent(id, loader)`, `names.forEach(printer)`. `Runnable` (`() → void`) and `Callable<V>` (`() → V throws Exception`) from earlier Java versions complete the set of “no input” shapes.'],
      c: ['key', 'Function apply, Consumer accept, Supplier get, Predicate test.'], on: ['fn', 'con', 'sup', 'pred'], o: { mem: { c: ['Function<T, R>: R apply(T)', 'Consumer<T>: void accept(T)', 'Supplier<T>: T get()', 'Predicate<T>: boolean test(T)'], hl: [0, 1, 2, 3] } }, note: 'Function<String, Integer> len = String::length;   Predicate<String> empty = String::isEmpty;', m: ['4', '0', '1'],
      table: [['Interface', 'Method', 'Shape', 'Typical use'], ['Function<T, R>', 'R apply(T)', 'T → R', 'map, computeIfAbsent'], ['Consumer<T>', 'void accept(T)', 'T → void', 'forEach, ifPresent'], ['Supplier<T>', 'T get()', '() → T', 'orElseGet, lazy init, factories'], ['Predicate<T>', 'boolean test(T)', 'T → boolean', 'filter, removeIf'], ['Runnable', 'void run()', '() → void', 'threads, tasks'], ['Callable<V>', 'V call() throws Exception', '() → V', 'executor tasks']] },
    { tag: 'CONCEPT', n: 'Bi-variants', h: 'Two inputs: `BiFunction`, `BiConsumer`, `BiPredicate`',
      p: ['Each core shape except `Supplier` has a two-argument version: `BiFunction<T, U, R>` (`R apply(T, U)`), `BiConsumer<T, U>` (`void accept(T, U)`) and `BiPredicate<T, U>` (`boolean test(T, U)`). You meet them in the `Map` API: `map.forEach(BiConsumer<K, V>)`, `map.replaceAll(BiFunction<K, V, V>)`, `map.compute(k, BiFunction<K, V, V>)`, and `merge` with a `BiFunction<V, V, V>`.',
        'There are no three-argument interfaces in the JDK: `TriFunction` does not exist. For three or more inputs, define your own `@FunctionalInterface`, or pass a record that groups the arguments, which usually reads better anyway. Libraries such as Vavr ship `Function3` to `Function8` if you need many.'],
      c: ['tip', 'Two inputs → Bi*. Three or more → your own interface or a record parameter.'], on: ['fn', 'con', 'pred'], dim: ['sup'], o: { mem: { c: ['BiFunction<T, U, R>: R apply(T, U)', 'BiConsumer<K, V>: map.forEach((k, v) -> …)', 'no TriFunction in the JDK'], hl: [1] } }, note: 'prices.replaceAll((sku, p) -> p * 2);   // BiFunction<String, Integer, Integer>', m: ['3', '0', '1'] },
    { tag: 'CONCEPT', n: 'Operators', h: 'Same input and output type: `UnaryOperator` and `BinaryOperator`',
      p: ['When the output type equals the input type, the JDK offers shorter names. `UnaryOperator<T>` extends `Function<T, T>`: `UnaryOperator<String> upper = String::toUpperCase`. `BinaryOperator<T>` extends `BiFunction<T, T, T>`: `BinaryOperator<Integer> add = Integer::sum`. `List.replaceAll` takes a `UnaryOperator<E>` and `Stream.reduce` a `BinaryOperator<T>`.',
        '`BinaryOperator` has two handy static factories: `BinaryOperator.minBy(comparator)` and `maxBy(comparator)` return operators that pick the smaller or larger of two values, useful in `reduce` and in `Collectors.toMap` merge functions. `UnaryOperator.identity()` returns `x -> x` typed as a `UnaryOperator`, like `Function.identity()`.'],
      c: ['tip', 'T → T is UnaryOperator<T>; (T, T) → T is BinaryOperator<T>.'], on: ['fn'], o: { mem: { c: ['UnaryOperator<T> extends Function<T, T>', 'BinaryOperator<T> extends BiFunction<T, T, T>', 'BinaryOperator.minBy(cmp) / maxBy(cmp)'], hl: [0, 1] } }, note: 'BinaryOperator<String> longer = BinaryOperator.maxBy(Comparator.comparingInt(String::length));', m: ['2', '0', '1'] },
    { tag: 'THEORY', n: 'Boxing cost', h: 'Theory: why primitive specialisations exist',
      p: ['Generics work only with reference types, so `Function<Integer, Integer>` takes and returns `Integer` objects. Each call unboxes the input and boxes the result; outside the cached range −128…127, `Integer.valueOf` allocates a 16-byte object. In a loop over a million numbers that is a million short-lived objects and extra pointer chasing, often a 3–10× slowdown compared with plain `int` arithmetic.',
        'So `java.util.function` adds versions specialised for `int`, `long` and `double` (not for `boolean`, `char`, `byte`, `short` or `float`: those widen to `int` or `double`). `IntUnaryOperator.applyAsInt(int)` works on raw `int`s with no allocation. The JIT’s escape analysis sometimes removes boxing anyway, but you cannot rely on it; `IntStream` and friends (M15) are built on these interfaces for the same reason.'],
      c: ['key', 'Function<Integer, Integer> boxes on every call; IntUnaryOperator does not.'], on: ['fn'], bad: ['pred'], o: { mem: { c: ['Function<Integer, Integer>: int → Integer → int → Integer', 'IntUnaryOperator: int → int (no objects)', 'only int, long, double get specialisations'], hl: [0, 1] } }, note: 'IntUnaryOperator square = x -> x * x;   square.applyAsInt(7);   // 49, no boxing', m: ['16 B/call', 'yes', '1'] },
    { tag: 'CONCEPT', n: 'Primitive names', h: 'Reading primitive names: `Int…`, `ToInt…`, `IntTo…`, `Obj…`',
      p: ['The naming scheme is regular. A prefix `Int`/`Long`/`Double` means the **input** is primitive: `IntPredicate` (`test(int)`), `IntConsumer`, `IntFunction<R>` (`R apply(int)`), `IntSupplier` (`getAsInt()`), `IntUnaryOperator`, `IntBinaryOperator`. `To…` means the **output** is primitive: `ToIntFunction<T>` (`int applyAsInt(T)`), `ToLongBiFunction<T, U>`, `ToDoubleFunction<T>`.',
        '`IntToLongFunction`, `IntToDoubleFunction`, `LongToIntFunction` and so on convert between primitives. `ObjIntConsumer<T>` (`accept(T, int)`) takes an object and a primitive. `BooleanSupplier` is the only boolean one. Methods returning primitives are named `applyAsInt`, `getAsLong`, `applyAsDouble`, so `ToIntFunction` and `Function` can coexist on one class.'],
      c: ['tip', 'Int… = primitive input, ToInt… = primitive output, IntToLong… = both; methods end in AsInt/AsLong/AsDouble.'], on: ['fn', 'pred', 'sup', 'con'], o: { mem: { c: ['IntPredicate: boolean test(int)', 'ToIntFunction<T>: int applyAsInt(T)', 'IntFunction<R>: R apply(int)', 'ObjIntConsumer<T>: void accept(T, int)'], hl: [0, 1] } }, note: 'ToIntFunction<String> len = String::length;   IntPredicate even = n -> n % 2 == 0;', m: ['39', '0', '1'] },
    { tag: 'CONCEPT', n: 'The 43', h: 'The whole package in one table',
      p: ['`java.util.function` has exactly 43 interfaces: the 4 core shapes, 3 `Bi` versions, 2 operators, and 34 primitive specialisations. You do not memorise them; you derive the name from the signature. Inputs: none → `Supplier`, one → `Function`/`Consumer`/`Predicate`, two → `Bi…`. Output: boolean → `Predicate`, void → `Consumer`, same as input → `Operator`, anything else → `Function`. Then add primitive prefixes.',
        'If no name fits, for example a `(String, int, int) → String`, the JDK has no interface for it: write your own. When reading unfamiliar code, the method name is the quickest clue: `accept` = consumer, `test` = predicate, `get…` = supplier, `apply…` = function or operator.'],
      c: ['key', 'Derive the name: inputs (none/one/two), output (void/boolean/same/other), then primitive prefixes.'], on: ['fn', 'con', 'sup', 'pred'], note: '4 core + 3 Bi + 2 Operator + 34 primitive = 43', m: ['43', '—', '—'],
      table: [['Shape', 'Object version', 'int version'], ['() → x', 'Supplier<T>', 'IntSupplier'], ['x → void', 'Consumer<T>', 'IntConsumer'], ['x → boolean', 'Predicate<T>', 'IntPredicate'], ['x → y', 'Function<T, R>', 'IntFunction<R>, ToIntFunction<T>, IntToLongFunction'], ['x → x', 'UnaryOperator<T>', 'IntUnaryOperator'], ['(x, x) → x', 'BinaryOperator<T>', 'IntBinaryOperator'], ['(x, y) → z', 'BiFunction<T, U, R>', 'ToIntBiFunction<T, U>'], ['(x, y) → void', 'BiConsumer<T, U>', 'ObjIntConsumer<T>']] },
    { tag: 'CASE', n: 'In the JDK', h: 'Case: the interfaces hiding in APIs you already use',
      p: ['`Collection.removeIf(Predicate<? super E>)`, `Iterable.forEach(Consumer<? super T>)`, `List.replaceAll(UnaryOperator<E>)`, `List.sort(Comparator<? super E>)`. `Map.computeIfAbsent(K, Function<? super K, ? extends V>)`, `Map.merge(K, V, BiFunction<…>)`, `Map.forEach(BiConsumer<…>)`. `Optional.map(Function)`, `filter(Predicate)`, `ifPresent(Consumer)`, `orElseGet(Supplier)`, `orElseThrow(Supplier<X>)`.',
        '`ThreadLocal.withInitial(Supplier)`, `Objects.requireNonNull(obj, Supplier<String>)` for a lazily built message, `Logger.fine(Supplier<String>)` so the message is only built when the level is enabled, `CompletableFuture.supplyAsync(Supplier)` and `thenApply(Function)`, and every `Stream` operation. Note the wildcards: `Predicate<? super E>` lets a `Predicate<Object>` filter a `List<String>` (PECS from M11).'],
      c: ['tip', 'Supplier<String> for log messages and requireNonNull: the string is built only if needed.'], on: ['fn', 'con', 'sup', 'pred'], o: { mem: { c: ['list.removeIf(Predicate)   list.forEach(Consumer)', 'map.computeIfAbsent(k, Function)   map.merge(k, v, BiFunction)', 'optional.orElseGet(Supplier)   log.fine(Supplier<String>)'], hl: [2] } }, note: 'log.fine(() -> "state: " + expensiveDump());   // Supplier: built only when FINE is enabled', m: ['10+', '—', '1'] },
    { tag: 'CASE', n: 'Supplier', h: 'Case: `Supplier` for laziness and factories',
      p: ['A `Supplier` delays work until someone asks. `optional.orElse(loadDefault())` **always** calls `loadDefault()`, even when the optional has a value, because arguments are evaluated before the call; `optional.orElseGet(this::loadDefault)` calls it only when empty. The same difference separates `Objects.requireNonNullElse` and `requireNonNullElseGet`, and `Map.getOrDefault` versus `computeIfAbsent`.',
        'Suppliers are also factories: `Collectors.toCollection(TreeSet::new)`, `new ThreadLocal` initialisers, test fixtures, and dependency injection by function (`Supplier<Clock>` lets a test supply a fixed clock). Java 25 previewed stable values (JEP 502) for compute-once constants, and that API is still evolving; meanwhile the common idiom is a holder class or a memoising wrapper you write yourself (the c-question in this lesson).'],
      c: ['warn', 'orElse(expensive()) runs expensive() every time; orElseGet(this::expensive) only when needed.'], on: ['sup'], o: { mem: { c: ['orElse(load())      → load() runs always', 'orElseGet(this::load) → runs only if empty', 'Supplier<Clock> clock → tests inject a fixed clock'], hl: [0, 1] } }, note: 'String name = maybeName.orElseGet(() -> repo.lookupDefaultName());', m: ['1', '0', 'lazy'] },
    { tag: 'CONCEPT', n: 'Own interfaces', h: 'When to write your own functional interface',
      p: ['Define one when the JDK has no fitting shape (three inputs, checked exceptions, a primitive return like `float`), or when a **domain name** says more than a generic one: `interface PriceRule { Money apply(Order o); }` documents intent, gives IDE navigation to all rules, and lets you add `default` combinators such as `PriceRule andThen(PriceRule next)`. Annotate it with `@FunctionalInterface`.',
        'The cost is interoperability: a `PriceRule` is not a `Function<Order, Money>`, so passing one where the other is expected needs a method reference (`rule::apply`). A useful middle ground is extending the JDK type: `interface PriceRule extends Function<Order, Money> {}` keeps the name and all of `Function`’s combinators. Avoid creating near-duplicates of `Supplier` and `Consumer` for no reason.'],
      c: ['tip', 'Own interface for missing shapes, checked exceptions or meaningful domain names; adapt with ::apply.'], on: ['fn'], dim: ['con', 'sup', 'pred'], o: { mem: { c: ['@FunctionalInterface interface PriceRule { Money apply(Order o); }', 'PriceRule is not a Function: adapt with rule::apply', 'interface PriceRule extends Function<Order, Money> {}'], hl: [1] } }, note: '@FunctionalInterface interface TriFunction<A, B, C, R> { R apply(A a, B b, C c); }', m: ['1', '0', '1'] },
    { tag: 'PROBLEM', n: 'Not interchangeable', h: 'Same shape, different types: no automatic conversion',
      p: ['Two functional interfaces with identical method signatures are still unrelated types. A `Predicate<String>` cannot be passed where a `Function<String, Boolean>` is expected, and a `Callable<String>` is not a `Supplier<String>`. Java has no structural typing: assignment compatibility is decided by the declared interface, not by the shape of its method.',
        'The fix is cheap: `Function<String, Boolean> f = p::test;` creates an adapter with a method reference. The same issue shows up with primitive versions: an `IntPredicate` is not a `Predicate<Integer>`, which is why `IntStream.filter` and `Stream.filter` take different types, and converting needs `boxed()` or a method reference. Keep a lambda as a lambda until its final destination if you can; the target type is then chosen at the right place.'],
      c: ['warn', 'Predicate<String> ≠ Function<String, Boolean>: adapt with a method reference.'], bad: ['pred', 'fn'], o: { mem: { c: ['Predicate<String> p = s -> s.isEmpty();', 'Function<String, Boolean> f = p;     ✗ incompatible types', 'Function<String, Boolean> f = p::test; ✓'], hl: [1, 2] } }, note: 'Supplier<String> s = callable::call;   // ✗ unless call() throws nothing checked: wrap it', m: ['2', '0', 'compile error'] },
    { tag: 'INTERVIEW', n: 'Quick answers', h: 'Interview: the functional-interface questions',
      p: ['“Difference between `Function`, `Consumer`, `Supplier`, `Predicate`?” input → output, input → nothing, nothing → output, input → boolean. “Why `IntFunction` and friends?” to avoid boxing on hot paths. “What is a `UnaryOperator`?” a `Function<T, T>`. “Can a functional interface have default methods?” yes, any number, as long as there is one abstract method.',
        '“Why is there no `TriFunction`?” the JDK stopped at two arguments to keep the package small; define one or use a record. “`Runnable` vs `Callable`?” `Callable` returns a value and may throw checked exceptions. “`orElse` vs `orElseGet`?” eager value vs lazy `Supplier`. Each answer is a signature plus one sentence of consequence.'],
      c: ['key', 'Answer with the signature, then the consequence (boxing, laziness, exceptions).'], on: ['fn', 'con', 'sup', 'pred'], note: 'apply · accept · get · test · applyAsInt · getAsLong', m: ['8', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: from signature to interface',
      p: ['Four core shapes (`Function`, `Consumer`, `Supplier`, `Predicate`), their two-argument forms (`BiFunction`, `BiConsumer`, `BiPredicate`), the same-type operators (`UnaryOperator`, `BinaryOperator`), and 34 primitive specialisations for `int`, `long` and `double` that avoid boxing. Their method names (`apply`, `accept`, `get`, `test`, `…AsInt`) identify them at a glance.',
        'Use `Supplier` for laziness (`orElseGet`, log messages), primitive versions on hot paths, your own `@FunctionalInterface` for missing shapes, checked exceptions or domain names, and method references to adapt between interfaces with the same shape. Next: method references, the shortest way to write many of these lambdas.'],
      c: ['key', 'Inputs + output → interface name; primitive prefix if the values are int/long/double.'], on: ['fn', 'con', 'sup', 'pred'], note: 'Function apply · Consumer accept · Supplier get · Predicate test · Bi* · *Operator · Int*/ToInt*', m: ['43', 'avoidable', '1'],
      table: [['Signature', 'Interface'], ['(T) → R', 'Function<T, R>'], ['(T) → void', 'Consumer<T>'], ['() → T', 'Supplier<T>'], ['(T) → boolean', 'Predicate<T>'], ['(T, U) → R', 'BiFunction<T, U, R>'], ['(T) → T  /  (T, T) → T', 'UnaryOperator<T> / BinaryOperator<T>'], ['(int) → int', 'IntUnaryOperator'], ['(T) → int', 'ToIntFunction<T>']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;

public class Main {
    static int loads = 0;

    static String loadDefault() {
        loads++;
        return "guest";
    }

    public static void main(String[] args) {
        Function<String, Integer> length = s -> s.length();
        Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");
        Supplier<List<String>> fresh = ArrayList::new;
        Predicate<String> blank = String::isBlank;

        List<String> words = fresh.get();
        words.addAll(List.of("lambda", " ", "java", ""));
        words.removeIf(blank);
        System.out.println(words + " lengths " + words.stream().map(length).toList());
        words.forEach(shout);

        BiFunction<String, Integer, String> repeat = String::repeat;
        UnaryOperator<String> wrap = s -> "[" + s + "]";
        BinaryOperator<Integer> add = Integer::sum;
        BinaryOperator<String> longer = BinaryOperator.maxBy(Comparator.comparingInt(String::length));
        System.out.println(repeat.apply("ab", 3) + " " + wrap.apply("x") + " " + add.apply(2, 3) + " " + longer.apply("kiwi", "fig"));

        IntUnaryOperator square = x -> x * x;
        IntPredicate even = n -> n % 2 == 0;
        ToIntFunction<String> len = String::length;
        IntBinaryOperator max = Math::max;
        System.out.println(square.applyAsInt(7) + " " + even.test(7) + " " + len.applyAsInt("hello") + " " + max.applyAsInt(3, 9));

        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 2, "ink", 5));
        stock.replaceAll((k, v) -> v * 10);
        stock.forEach((k, v) -> System.out.print(k + "=" + v + " "));
        System.out.println();

        Optional<String> name = Optional.of("ann");
        String a = name.orElse(loadDefault());
        String b = name.orElseGet(Main::loadDefault);
        System.out.println(a + " " + b + " loads=" + loads);

        Predicate<String> p = String::isEmpty;
        Function<String, Boolean> f = p::test;           // adapt between same-shaped interfaces
        System.out.println(f.apply("") + " " + f.apply("x"));
    }
}`, out: `[lambda, java] lengths [6, 4]
LAMBDA!
JAVA!
ababab [x] 5 kiwi
49 false 5 9
ink=50 pen=20 
ann ann loads=1
true false` },
  quiz: [
    ['Which interface has `void accept(T t)`?', ['Function', 'Consumer', 'Supplier'], 1, 'A Consumer takes an input and returns nothing.'],
    ['Why use `IntUnaryOperator` instead of `Function<Integer, Integer>`?', ['It allows null', 'It avoids boxing and unboxing on every call', 'It is thread-safe'], 1, 'Primitive specialisations work on raw ints.'],
    ['What is `UnaryOperator<T>`?', ['A Function<T, T>', 'A Supplier<T>', 'A BiFunction<T, T, T>'], 0, 'It extends Function<T, T>.'],
  ],
  cheat: ['Function<T,R> apply · Consumer<T> accept · Supplier<T> get · Predicate<T> test.', 'BiFunction<T,U,R>, BiConsumer<T,U>, BiPredicate<T,U>; no TriFunction (write one or use a record).', 'UnaryOperator<T> = Function<T,T>; BinaryOperator<T> = BiFunction<T,T,T>; minBy/maxBy(cmp).', 'Primitive: Int…/Long…/Double… input; ToInt… output; IntToLong… both; ObjIntConsumer; BooleanSupplier. Methods: applyAsInt, getAsLong…', '43 interfaces = 4 core + 3 Bi + 2 Operator + 34 primitive.', 'Supplier = laziness: orElseGet, requireNonNull(obj, () -> msg), log.fine(() -> …).', 'Same shape ≠ same type: adapt with p::test. Own @FunctionalInterface for 3+ args, checked exceptions, domain names.', 'Runnable () → void; Callable<V> () → V throws Exception.'],
}),
'method-references': lesson({
  min: 20,
  v: 'Java 8',
  learn: ['Recognise the four kinds of method reference: static, bound instance, unbound instance, constructor', 'Predict which lambda each reference stands for, especially how an unbound reference uses its first argument as the receiver', 'Use constructor and array-constructor references (`ArrayList::new`, `String[]::new`)', 'Know that a bound receiver is evaluated once, at creation, and what that means for `null` and reassignment', 'Diagnose ambiguous references such as `Integer::toString`', 'Choose between a method reference and a lambda for readability'],
  met: ['Kinds', 'Receiver', 'Chars saved'],
  boxes: [['stat', 'Static', 'gear', 'Integer::parseInt'], ['bound', 'Bound instance', 'lock', 'System.out::println'], ['unbound', 'Unbound instance', 'route', 'String::length'], ['ctor', 'Constructor', 'sparkle', 'ArrayList::new']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REFERENCE → EQUIVALENT LAMBDA', c: ['Integer::parseInt      s -> Integer.parseInt(s)', 'System.out::println    x -> System.out.println(x)', 'String::length         s -> s.length()', 'ArrayList::new         () -> new ArrayList<>()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'When the lambda only calls a method, name the method',
      p: ['Many lambdas do nothing but forward their arguments to an existing method: `s -> s.length()`, `x -> System.out.println(x)`, `s -> Integer.parseInt(s)`, `() -> new ArrayList<>()`. The parameter names add nothing. A **method reference** names the method instead: `String::length`, `System.out::println`, `Integer::parseInt`, `ArrayList::new`. The `::` operator was added in Java 8 with lambdas.',
        'A method reference is not a call: like a lambda, it produces an object implementing the target functional interface. There are four kinds, and they differ in **where the receiver comes from**: none (static), a specific object fixed at creation (bound), the first argument (unbound), or a new object (constructor). Getting that right is the whole lesson, and a favourite interview question.'],
      c: ['key', 'Class::method or object::method is a lambda that just forwards to that method.'], on: ['stat', 'bound', 'unbound', 'ctor'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'names.stream().map(String::trim).filter(Predicate.not(String::isEmpty)).forEach(System.out::println);', m: ['4', '?', '~10'] },
    { tag: 'THEORY', n: 'Four kinds', h: 'Theory: four kinds, distinguished by the receiver',
      p: ['A method reference has a target type just like a lambda, and the compiler matches the functional method’s parameters to the referenced method. **Static** `Type::staticMethod` passes all arguments to the static method. **Bound** `expr::method` calls the method on the object the expression evaluated to. **Unbound** `Type::instanceMethod` uses the **first** argument as the receiver and passes the rest. **Constructor** `Type::new` calls a constructor with the arguments.',
        'So `String::length` as a `Function<String, Integer>` means `s -> s.length()`, but `"abc"::length` as a `Supplier<Integer>` means `() -> "abc".length()`. The same textual reference can even fit different shapes: `String::compareTo` is a `Comparator<String>` (two arguments, first is the receiver) and `"m"::compareTo` is a `Function<String, Integer>` (one argument).'],
      c: ['key', 'Static: no receiver. Bound: receiver fixed. Unbound: receiver = first argument. Constructor: new object.'], on: ['stat', 'bound', 'unbound', 'ctor'], o: { mem: { c: ['Type::staticMethod   (a, b) → Type.staticMethod(a, b)', 'expr::method         (a) → expr.method(a)', 'Type::method         (a, b) → a.method(b)', 'Type::new            (a) → new Type(a)'], hl: [2] } }, note: 'Comparator<String> c = String::compareToIgnoreCase;   // (a, b) -> a.compareToIgnoreCase(b)', m: ['4', '—', '—'],
      table: [['Kind', 'Syntax', 'Example', 'Equivalent lambda'], ['Static', 'Type::staticMethod', 'Integer::parseInt', 's -> Integer.parseInt(s)'], ['Bound instance', 'expr::method', 'System.out::println', 'x -> System.out.println(x)'], ['Unbound instance', 'Type::method', 'String::toUpperCase', 's -> s.toUpperCase()'], ['Constructor', 'Type::new', 'StringBuilder::new', 's -> new StringBuilder(s)'], ['Array constructor', 'Type[]::new', 'int[]::new', 'n -> new int[n]']] },
    { tag: 'CONCEPT', n: 'Static', h: 'Static references: `Type::staticMethod`',
      p: ['The arguments of the functional method become the arguments of the static method, in order. `Function<String, Integer> parse = Integer::parseInt;`, `BinaryOperator<Integer> add = Integer::sum;`, `IntBinaryOperator max = Math::max;`, `Predicate<Object> isNull = Objects::isNull;`, `Function<Path, String> read = MyUtils::readQuietly;`. The return value of the method becomes the result (or is discarded for a `void` target).',
        'Static references shine for small helpers in your own code: extract a multi-line lambda into `private static boolean isValid(Order o)` and pass `Main::isValid` (or `OrderRules::isValid`). The pipeline then reads like prose, the helper gets a name and a unit test, and stack traces show a meaningful method name instead of `lambda$main$0`.'],
      c: ['tip', 'Long lambda? Extract a named static method and reference it.'], on: ['stat'], o: { mem: { c: ['Integer::parseInt   "42" → 42', 'Integer::sum        (2, 3) → 5', 'Objects::isNull     null → true'], hl: [0] } }, note: 'orders.stream().filter(OrderRules::isValid).map(OrderRules::toDto).toList();', m: ['1', 'none', '~8'] },
    { tag: 'CONCEPT', n: 'Bound', h: 'Bound references: a specific object, fixed when the reference is created',
      p: ['`expr::method` evaluates `expr` **once**, when the reference is created, and every call invokes `method` on that object. `System.out::println` binds the current `System.out` stream; `list::add` binds one particular list, so `words.forEach(list::add)` copies into it; `prefix::concat` binds a string; `this::validate` and `super::toString` bind the current object.',
        'The functional method’s arguments become the method’s arguments: `Consumer<String> log = logger::info;` calls `logger.info(s)`. Bound references are how you hand an object’s capability to an API without exposing the object: pass `inventory::reserve` as a `Predicate<Sku>` and the receiving code can only call that one method. `Outer.this::method` refers to an enclosing instance from an inner class.'],
      c: ['key', 'Bound: the receiver expression is evaluated once, at creation.'], on: ['bound'], f: [['bound', 'unbound', 'bad', 'not the same: who is the receiver?']], o: { mem: { c: ['System.out::println → receiver = System.out (now)', 'list::add → receiver = that list object', 'this::validate → receiver = current object'], hl: [1] } }, note: 'List<String> copy = new ArrayList<>(); source.forEach(copy::add);', m: ['1', 'fixed', '~6'] },
    { tag: 'CONCEPT', n: 'Unbound', h: 'Unbound references: the first argument becomes the receiver',
      p: ['`Type::instanceMethod` with no object in front means “call this method on whichever object arrives first”. `Function<String, Integer> len = String::length;` is `s -> s.length()`; `BiFunction<String, String, Boolean> eq = String::equals;` is `(a, b) -> a.equals(b)`; `Comparator<String> c = String::compareTo;` is `(a, b) -> a.compareTo(b)`. The functional method therefore needs one more parameter than the referenced method.',
        'Unbound references are the workhorses of streams and comparators: `map(String::trim)`, `filter(String::isBlank)`, `sorted(Comparator.comparing(Person::age))`, `mapToInt(Order::quantity)`. A record accessor like `Person::name` is an unbound reference to `name()`. If the first argument is `null` at call time, the call throws `NullPointerException`, exactly as `s.length()` would.'],
      c: ['key', 'Type::method on an instance method → first parameter is this; the functional method has one extra parameter.'], on: ['unbound'], o: { mem: { c: ['String::length       s → s.length()', 'String::equals       (a, b) → a.equals(b)', 'Person::name         p → p.name()'], hl: [0, 1] } }, note: 'people.sort(Comparator.comparing(Person::lastName).thenComparing(Person::firstName));', m: ['1', '1st arg', '~6'] },
    { tag: 'CONCEPT', n: 'Constructors', h: 'Constructor references: `Type::new`, matched by arity',
      p: ['`Type::new` refers to a constructor, chosen by the target’s parameters. `Supplier<List<String>> s = ArrayList::new;` calls the no-arg constructor; `Function<Integer, List<String>> f = ArrayList::new;` calls `ArrayList(int initialCapacity)`; `Function<Collection<String>, List<String>> g = ArrayList::new;` calls the copy constructor. For a record `Point(int x, int y)`, `BiFunction<Integer, Integer, Point> mk = Point::new;`.',
        'Constructor references feed factories and collectors: `Collectors.toCollection(TreeSet::new)`, `Collectors.toMap(k, v, merge, LinkedHashMap::new)`, `names.stream().map(User::new)` to build objects from strings, and `ThreadLocal.withInitial(StringBuilder::new)`. For generic classes the type argument is inferred, or written explicitly: `ArrayList<String>::new`.'],
      c: ['tip', 'One Type::new, many constructors: the target interface’s arity picks which.'], on: ['ctor'], o: { mem: { c: ['Supplier → new ArrayList<>()', 'Function<Integer, …> → new ArrayList<>(capacity)', 'BiFunction<Integer, Integer, Point> → new Point(x, y)'], hl: [0, 1, 2] } }, note: 'Map<String, Integer> m = stream.collect(Collectors.toMap(k, v, Integer::sum, TreeMap::new));', m: ['3 ctors', 'new', '~12'] },
    { tag: 'CONCEPT', n: 'Arrays', h: 'Array constructor references: `String[]::new`',
      p: ['`Type[]::new` is an `IntFunction<Type[]>`: it receives a length and returns a new array of that length. `IntFunction<int[]> mk = int[]::new;` then `mk.apply(5)` gives `new int[5]`. Its main use is turning collections and streams into correctly typed arrays: `stream.toArray(String[]::new)` and, since Java 11, `collection.toArray(String[]::new)`.',
        'Without it you get `Object[]` (`stream.toArray()`) or the older idiom `list.toArray(new String[0])`, which still works and is just as fast on modern JVMs. Generic arrays remain impossible: `T[]::new` does not compile because of erasure, which is why generic APIs take an `IntFunction<T[]>` parameter from the caller.'],
      c: ['tip', 'toArray(String[]::new) gives a String[]; plain toArray() gives Object[].'], on: ['ctor'], o: { mem: { c: ['String[]::new   n → new String[n]', 'stream.toArray(String[]::new) → String[]', 'T[]::new → ✗ (erasure)'], hl: [1] } }, note: 'String[] arr = names.toArray(String[]::new);   // Java 11 Collection.toArray(IntFunction)', m: ['1', 'new', '~10'] },
    { tag: 'PROBLEM', n: 'Eager receiver', h: 'Bound receivers are evaluated eagerly: `null` and reassignment',
      p: ['Because `expr::method` evaluates `expr` at creation, a `null` receiver fails immediately: `String s = null; Supplier<Integer> f = s::length;` throws `NullPointerException` on that line, whereas the lambda `() -> s.length()` is created fine and only fails if called. Code that builds references conditionally must check for `null` first.',
        'Evaluation once also means a bound reference keeps the object it saw. The variable need not even be effectively final: `String s = "abc"; Supplier<Integer> len = s::length; s = "zzzzz";` compiles, and `len.get()` still returns 3, because the reference captured the string object, not the variable. A lambda `() -> s.length()` would not compile here. Likewise `getService()::handle` calls `getService()` once, not per call.'],
      c: ['warn', 'expr::method evaluates expr now: null → NPE at creation; later reassignment is not seen.'], bad: ['bound'], o: { mem: { c: ['s = null; s::length → NPE immediately', '() -> s.length() → NPE only when called', 's = "abc"; f = s::length; s = "zzzzz"; f.get() → 3'], hl: [0, 2] } }, note: 'Supplier<Integer> len = s::length;   // s evaluated here, once', m: ['1', 'snapshot', '—'] },
    { tag: 'PROBLEM', n: 'Ambiguity', h: 'Ambiguous references: `Integer::toString`',
      p: ['A type can have both a static and an instance method that fit the target. `Function<Integer, String> f = Integer::toString;` could mean the static `Integer.toString(int i)` (argument passed) or the unbound instance `i.toString()` (argument as receiver). Both are applicable, so javac rejects it as an invalid, ambiguous method reference. `Integer::compare` vs `compareTo` and `Long::toString` have the same issue.',
        'Fix it with a lambda that says what you mean, `i -> Integer.toString(i)` or `i -> i.toString()`, or with an unambiguous alternative such as `String::valueOf`. Overloads alone are not a problem: `System.out::println` has ten overloads and the target type picks one. Ambiguity only arises when the static and the unbound-instance interpretations both match.'],
      c: ['warn', 'Static and unbound instance method both fit → compile error; write the lambda instead.'], bad: ['stat', 'unbound'], o: { mem: { c: ['Integer::toString as Function<Integer, String> ✗', 'static toString(int) vs instance toString()', 'fix: String::valueOf or i -> i.toString()'], hl: [0] } }, note: 'Function<Integer, String> f = String::valueOf;   // unambiguous', m: ['2 fits', '—', 'compile error'] },
    { tag: 'CASE', n: 'Key extractors', h: 'Case: key extractors make comparators and collectors readable',
      p: ['Comparator and collector factories take functions that **extract a key**: `Comparator.comparing(Person::lastName)`, `thenComparing(Person::firstName)`, `comparingInt(Person::age)`, `Collectors.groupingBy(Order::status)`, `toMap(User::id, Function.identity())`, `summingInt(Line::quantity)`. Unbound references to getters or record accessors make these read like a specification.',
        'The `Int`, `Long` and `Double` variants (`comparingInt`, `mapToInt`, `summingLong`) take `ToIntFunction` and friends, and an accessor returning `int` like `Person::age` matches them directly with no boxing. Pair them with `Comparator.reverseOrder()`, `nullsFirst` and `reversed()` (next lesson) and most sorting code becomes a single expression.'],
      c: ['tip', 'Getter or record accessor references are the natural key extractors.'], on: ['unbound'], o: { mem: { c: ['comparing(Person::lastName).thenComparing(Person::firstName)', 'groupingBy(Order::status)', 'toMap(User::id, Function.identity())'], hl: [0] } }, note: 'Map<Status, List<Order>> byStatus = orders.stream().collect(Collectors.groupingBy(Order::status));', m: ['1', '1st arg', '~15'] },
    { tag: 'TRADE-OFF', n: 'Ref or lambda', h: 'Trade-off: when a method reference reads better, and when it does not',
      p: ['Prefer a reference when the lambda only forwards its parameters unchanged, in the same order, to one method: `x -> foo(x)` → `this::foo`, `s -> s.trim()` → `String::trim`. The name carries the meaning and there are no throwaway parameter names. IntelliJ and Sonar flag such lambdas as “can be replaced with method reference”.',
        'Prefer a lambda when there is any extra logic, argument reordering, constants or chaining: `s -> s.substring(1)`, `(a, b) -> b.compareTo(a)`, `p -> p.address().city()`. Forcing these into references needs helper methods or obscure tricks. Also prefer a lambda when the reference would be ambiguous or would evaluate its receiver too early (`getService()::handle` when the service may change). Readability is the only criterion: both compile to almost the same thing.'],
      c: ['key', 'Pure forwarding → reference. Any extra logic → lambda.'], on: ['stat', 'bound', 'unbound', 'ctor'], o: { mem: { c: ['s -> s.trim()          → String::trim ✓', 'p -> p.address().city() → keep the lambda', '(a, b) -> b.compareTo(a) → Comparator.reverseOrder()'], hl: [0, 1] } }, note: 'map(String::trim)   but   map(s -> s.substring(0, 3))', m: ['4', '—', '—'] },
    { tag: 'BRIDGE', n: 'Bound methods', h: 'Bridge: Python’s bound methods are the same idea', hub: [['py', 'functools']],
      p: ['In Python, `obj.method` without parentheses is a **bound method**: an object that remembers its receiver, exactly like Java’s `obj::method`. `Class.method` is a plain function whose first parameter is `self`, the same as Java’s unbound `Type::method`. And a class object called like a function constructs an instance, which Java spells `Type::new`.',
        'The difference is typing: Python passes these around as general callables, while Java converts each reference into a specific functional interface chosen by the target type, and checks arity and types at compile time. The Python course covers first-class functions and `functools.partial`; in Java, `partial` is a lambda that captures some arguments, which is the currying topic of the next lesson.'],
      c: ['tip', 'obj::m ≈ Python bound method obj.m; Type::m ≈ Class.m with self as first argument.'], on: ['bound', 'unbound'], dim: ['ctor'], note: 'Python: f = s.upper   ·   Java: Supplier<String> f = s::toUpperCase', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “What are the four kinds of method reference?”',
      p: ['“A method reference is shorthand for a lambda that only calls an existing method. Static: `Integer::parseInt`, all arguments go to the static method. Bound instance: `System.out::println` or `list::add`, the receiver is a specific object evaluated when the reference is created. Unbound instance: `String::length` or `String::compareTo`, the first argument of the functional method becomes the receiver. Constructor: `ArrayList::new` or `String[]::new`, the arguments go to a constructor chosen by arity.”',
        'Add the subtleties to stand out: the receiver of a bound reference is evaluated eagerly, so a `null` receiver throws at creation and later reassignment is invisible; `Integer::toString` is ambiguous as a `Function<Integer, String>`; and the target type decides which overload or constructor is used. Then say when you would still write a lambda.'],
      c: ['key', 'Static, bound, unbound, constructor: say where the receiver comes from for each.'], on: ['stat', 'bound', 'unbound', 'ctor'], note: 'Integer::parseInt · System.out::println · String::length · ArrayList::new', m: ['4', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: four kinds, one rule about receivers',
      p: ['Method references replace lambdas that only forward to a method. Static (`Type::staticMethod`) passes the arguments through; bound (`expr::method`) fixes a receiver at creation; unbound (`Type::method`) takes the receiver from the first argument; constructor (`Type::new`, `Type[]::new`) builds objects or arrays, with the overload chosen by the target type.',
        'Watch for eager receiver evaluation, ambiguity between static and instance methods, and references that hide too much. Use references for key extractors and pure forwarding; use lambdas whenever there is logic. Next: composing these small functions with `andThen`, `compose`, `Predicate.not` and comparator chains.'],
      c: ['key', 'Where does the receiver come from? None, fixed, first argument, or new.'], on: ['stat', 'bound', 'unbound', 'ctor'], note: 'Type::static · expr::method · Type::method · Type::new · Type[]::new', m: ['4', 'varies', '—'],
      table: [['Reference', 'As', 'Means'], ['Integer::parseInt', 'Function<String, Integer>', 's -> Integer.parseInt(s)'], ['System.out::println', 'Consumer<Object>', 'x -> System.out.println(x)'], ['String::length', 'ToIntFunction<String>', 's -> s.length()'], ['String::compareTo', 'Comparator<String>', '(a, b) -> a.compareTo(b)'], ['"x"::concat', 'UnaryOperator<String>', 's -> "x".concat(s)'], ['TreeSet::new', 'Supplier<TreeSet<T>>', '() -> new TreeSet<>()'], ['String[]::new', 'IntFunction<String[]>', 'n -> new String[n]']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Point(int x, int y) {}

public class Main {
    static boolean isShort(String s) { return s.length() <= 3; }

    public static void main(String[] args) {
        Function<String, Integer> parse = Integer::parseInt;               // static
        BinaryOperator<Integer> add = Integer::sum;                         // static
        System.out.println(parse.apply("42") + add.apply(1, 2));

        List<String> copy = new ArrayList<>();
        Consumer<String> addToCopy = copy::add;                             // bound
        List.of("b", "a").forEach(addToCopy);
        UnaryOperator<String> greet = "hi "::concat;                        // bound
        System.out.println(copy + " " + greet.apply("ann"));

        Function<String, Integer> len = String::length;                     // unbound
        BiPredicate<String, String> same = String::equalsIgnoreCase;        // unbound, 2 args
        Comparator<String> cmp = String::compareTo;                         // unbound as Comparator
        System.out.println(len.apply("lambda") + " " + same.test("Java", "JAVA") + " " + cmp.compare("a", "b"));

        Supplier<List<String>> empty = ArrayList::new;                      // constructor, no-arg
        Function<Collection<String>, List<String>> copyOf = ArrayList::new; // constructor, copy
        BiFunction<Integer, Integer, Point> point = Point::new;             // record constructor
        IntFunction<String[]> arr = String[]::new;                          // array constructor
        System.out.println(empty.get() + " " + copyOf.apply(Set.of("z")) + " " + point.apply(1, 2) + " " + arr.apply(3).length);

        String[] words = Stream.of("kiwi", "fig", "apple").filter(Main::isShort).toArray(String[]::new);
        System.out.println(Arrays.toString(words));

        String s = "abc";
        Supplier<Integer> size = s::length;   // receiver evaluated now
        s = "zzzzz";
        System.out.println("bound to old string: " + size.get());

        String missing = null;
        try {
            Supplier<Integer> bad = missing::length;
            System.out.println("created");
        } catch (NullPointerException e) {
            System.out.println("null receiver -> NPE at creation");
        }

        List<Point> pts = new ArrayList<>(List.of(new Point(2, 1), new Point(1, 5), new Point(1, 2)));
        pts.sort(Comparator.comparingInt(Point::x).thenComparingInt(Point::y));
        System.out.println(pts);
    }
}`, out: `45
[b, a] hi ann
6 true -1
[] [z] Point[x=1, y=2] 3
[fig]
bound to old string: 3
null receiver -> NPE at creation
[Point[x=1, y=2], Point[x=1, y=5], Point[x=2, y=1]]` },
  quiz: [
    ['What does `String::length` mean as a `Function<String, Integer>`?', ['() -> "".length()', 's -> s.length()', 's -> String.length(s)'], 1, 'An unbound reference uses the first argument as the receiver.'],
    ['When is the receiver of `expr::method` evaluated?', ['On every call', 'Once, when the reference is created', 'Never'], 1, 'Bound receivers are evaluated eagerly.'],
    ['What is `String[]::new`?', ['A Supplier<String[]>', 'An IntFunction<String[]> taking the length', 'A compile error'], 1, 'Array constructor references take the array length.'],
  ],
  cheat: ['Static Type::m → args passed through (Integer::parseInt, Integer::sum, Math::max).', 'Bound expr::m → receiver evaluated once at creation (System.out::println, list::add, this::m, super::m).', 'Unbound Type::m → first arg is the receiver (String::length, String::compareTo as Comparator, Person::name).', 'Constructor Type::new → overload chosen by target arity (Supplier, Function<Integer>, copy ctor); record Point::new.', 'Array Type[]::new = IntFunction<T[]>: toArray(String[]::new); T[]::new impossible (erasure).', 'Bound null receiver → NPE at creation; reassigning the variable later is not seen (no effectively-final rule).', 'Integer::toString as Function<Integer, String> → ambiguous (static vs instance): use String::valueOf.', 'Reference for pure forwarding; lambda for any extra logic, reordering or nested calls.'],
}),
'function-composition': lesson({
  min: 22,
  learn: ['Chain functions with `andThen` and `compose` and never mix up their order', 'Build a pipeline from a list of functions with `reduce(Function.identity(), Function::andThen)`', 'Combine predicates with `and`, `or`, `negate` and Java 11’s `Predicate.not`', 'Compose comparators with `comparing`, `thenComparing`, `reversed` and `nullsFirst`, avoiding the `reversed()` trap', 'Write higher-order functions: factories that return functions, and decorators that wrap them', 'Explain currying and partial application in Java'],
  met: ['Functions', 'Chain length', 'Result'],
  boxes: [['f', 'f: x + 1', 'route', 'first step'], ['g', 'g: x * 2', 'route', 'second step'], ['chain', 'f.andThen(g)', 'layers', 'g(f(x))'], ['pred', 'Predicate algebra', 'filter', 'and · or · not']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDER MATTERS', c: ['f.andThen(g).apply(3) = g(f(3)) = (3 + 1) * 2 = 8', 'f.compose(g).apply(3) = f(g(3)) = 3 * 2 + 1 = 7', 'Function.identity().apply(3) = 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Small functions, combined into bigger ones',
      p: ['A search box normalises input: trim it, lower-case it, collapse spaces, strip accents. A filter keeps products that are in stock **and** cheaper than 50 **and not** discontinued. A report sorts by department, then salary descending, then name. Each piece is a one-line function; the interesting part is combining them without writing a new lambda for every combination.',
        'The functional interfaces carry default methods for exactly this: `Function.andThen` and `compose`, `Predicate.and`, `or`, `negate` and `not`, `Comparator.thenComparing` and `reversed`, `Consumer.andThen`. Add functions that return functions (factories, decorators, currying) and behaviour becomes something you assemble from parts. This is the core idea of functional programming, in Java syntax.'],
      c: ['key', 'Composition builds behaviour from small, testable functions instead of one big lambda.'], on: ['f', 'g', 'chain', 'pred'], o: { mem: { hl: [0, 1] } }, note: 'Function<String, String> normalise = trim.andThen(lower).andThen(collapseSpaces);', m: ['3', '?', '—'] },
    { tag: 'CONCEPT', n: 'andThen & compose', h: '`andThen` runs after, `compose` runs before',
      p: ['`f.andThen(g)` returns a function that applies `f` first and passes its result to `g`: `x -> g.apply(f.apply(x))`. `f.compose(g)` applies `g` first, then `f`: `x -> f.apply(g.apply(x))`. So `f.andThen(g)` equals `g.compose(f)`. Types must line up: `Function<A, B>.andThen(Function<B, C>)` gives a `Function<A, C>`.',
        '`andThen` reads in execution order and is used far more often. `compose` matches mathematical notation (f ∘ g) and suits adapting the **input** of an existing function: `parse.compose(String::trim)` makes a parser that trims first. `Function.identity()` returns `x -> x`, the neutral element of composition, handy as a starting point and in `toMap(k -> k, Function.identity())`.'],
      c: ['key', 'f.andThen(g) = g(f(x)); f.compose(g) = f(g(x)).'], on: ['f', 'g', 'chain'], f: [['f', 'chain', 'good', 'first'], ['g', 'chain', 'good', 'then']], o: { mem: { hl: [0, 1, 2] } }, note: 'Function<String, Integer> parseTrimmed = ((Function<String, Integer>) Integer::parseInt).compose(String::trim);', m: ['2', '2', '8 / 7'] },
    { tag: 'PROBLEM', n: 'Order bugs', h: 'Getting the order wrong compiles, and gives wrong answers',
      p: ['With `f = x -> x + 1` and `g = x -> x * 2`, `f.andThen(g).apply(3)` is 8 and `f.compose(g).apply(3)` is 7. When both functions have the same input and output type, as here, **both orders compile**, so the type checker cannot catch the mix-up. Real cases: applying a discount then tax versus tax then discount, or escaping then truncating versus truncating then escaping (which can cut an escape sequence in half).',
        'Defences: prefer `andThen` everywhere so the code reads left to right in execution order; name intermediate functions (`discount`, `addTax`) so the chain reads like the business rule; and unit-test the composite with a value where the orders differ. Avoid long `compose` chains: they read backwards.'],
      c: ['warn', 'Same-typed functions compose in either order without complaint: test with a value where the order matters.'], bad: ['chain'], on: ['f', 'g'], o: { mem: { c: ['price 100, discount -10, tax +20 %', 'discount.andThen(tax) → 108', 'tax.andThen(discount) → 110'], hl: [1, 2] } }, note: 'UnaryOperator<Double> discount = p -> p - 10, tax = p -> p * 1.2;   // order changes the bill', m: ['2', '2', '108 ≠ 110'] },
    { tag: 'CASE', n: 'Pipelines', h: 'Case: a pipeline from a list of steps',
      p: ['When the steps are data, configured per tenant or loaded from settings, fold them into one function: `steps.stream().reduce(Function.identity(), Function::andThen)`. `identity()` is the starting value, and `Function::andThen` (an unbound reference: `(acc, next) -> acc.andThen(next)`) appends each step. An empty list yields the identity function, which is exactly right.',
        'The same pattern builds validation chains, middleware, text normalisers and price rules. Because each step is a `Function<String, String>` (or `UnaryOperator`), you can test them one by one and reorder them without touching the others. For very long chains, a plain loop that applies each function in turn avoids building deep nested call stacks, but for tens of steps the composed version is fine.'],
      c: ['tip', 'reduce(Function.identity(), Function::andThen) turns a list of steps into one function.'], on: ['chain'], o: { mem: { c: ['steps = [trim, toLowerCase, collapseSpaces]', 'reduce(identity, andThen) → one Function', '"  Hello   WORLD " → "hello world"'], hl: [1, 2] } }, note: 'Function<String, String> pipeline = steps.stream().reduce(Function.identity(), Function::andThen);', m: ['3', '3', '1 fn'] },
    { tag: 'CONCEPT', n: 'Predicates', h: 'Predicate algebra: `and`, `or`, `negate`, `isEqual`',
      p: ['`p.and(q)` is true when both are true, `p.or(q)` when either is, `p.negate()` flips the result. `and` and `or` **short-circuit** like `&&` and `||`: `q` is not evaluated when `p` already decides, so put cheap or guarding tests first: `notNull.and(isValidEmail)`. `Predicate.isEqual(target)` builds a null-safe equality test using `Objects.equals`.',
        'Composed predicates keep `filter` calls readable: `products.stream().filter(inStock.and(cheap).and(discontinued.negate()))`. Name each predicate after the business rule and the combination documents itself. `BiPredicate` has the same `and`, `or` and `negate`; the primitive versions (`IntPredicate`) do too.'],
      c: ['tip', 'and/or short-circuit: put guards (notNull) and cheap checks first.'], on: ['pred'], o: { mem: { c: ['inStock.and(cheap) → both', 'cheap.or(onSale) → either', 'discontinued.negate() → not', 'and/or short-circuit like && ||'], hl: [3] } }, note: 'Predicate<Product> buyable = inStock.and(cheap).and(discontinued.negate());', m: ['3', '3', 'boolean'] },
    { tag: 'VERSION', n: 'Predicate.not', h: '`Predicate.not`: negating a method reference', v: 'Java 11',
      p: ['`negate()` needs a `Predicate` object first, so negating a method reference was clumsy: `((Predicate<String>) String::isBlank).negate()` or back to a lambda `s -> !s.isBlank()`. Java 11 added the static `Predicate.not(p)`, which gives the reference its target type and negates it in one go: `lines.stream().filter(Predicate.not(String::isBlank))`.',
        'With a static import (`import static java.util.function.Predicate.not;`) it reads `filter(not(String::isBlank))`. It is the most common use of a static helper on a functional interface. Other such helpers: `Function.identity()`, `UnaryOperator.identity()`, `BinaryOperator.minBy/maxBy`, `Predicate.isEqual`, and the `Comparator` factories.'],
      c: ['tip', 'filter(not(String::isBlank)) beats filter(s -> !s.isBlank()) and casts.'], on: ['pred'], o: { mem: { c: ['((Predicate<String>) String::isBlank).negate()  (before 11)', 'Predicate.not(String::isBlank)  (Java 11)', 'import static …Predicate.not → not(String::isBlank)'], hl: [1, 2] } }, note: 'List<String> lines = text.lines().filter(Predicate.not(String::isBlank)).toList();', m: ['1', '1', 'boolean'] },
    { tag: 'CONCEPT', n: 'Other chains', h: '`Consumer.andThen`, `BiFunction.andThen`, and a typing quirk',
      p: ['`Consumer.andThen(next)` runs two side effects in sequence on the same input: `log.andThen(save).accept(order)`. `BiConsumer` has the same. `BiFunction.andThen(Function)` post-processes a two-argument result: `pow.andThen(Object::toString)`. There is no `BiFunction.compose`, because nothing could produce two arguments from one value without a tuple type.',
        'A quirk: `UnaryOperator<T>` inherits `andThen` from `Function`, so `up.andThen(trim)` returns a `Function<String, String>`, **not** a `UnaryOperator<String>`, and cannot be passed to `List.replaceAll`. Either declare the chain as `Function` and adapt with `chain::apply`, or start from `UnaryOperator` lambdas and compose manually. `Supplier` and `Runnable` have no composition methods at all.'],
      c: ['warn', 'UnaryOperator.andThen returns a Function, not a UnaryOperator: adapt with ::apply.'], on: ['chain'], dim: ['pred'], o: { mem: { c: ['log.andThen(save).accept(order)', 'pow.andThen(Object::toString)', 'UnaryOperator.andThen(…) → Function<T, T>'], hl: [2] } }, note: 'list.replaceAll(upper.andThen(trim)::apply);   // adapt Function back to UnaryOperator', m: ['2', '2', '—'] },
    { tag: 'CONCEPT', n: 'Comparators', h: 'Comparator composition: `comparing`, `thenComparing`, `reversed`, `nulls…`',
      p: ['`Comparator.comparing(keyExtractor)` builds a comparator from a key; `comparingInt`/`Long`/`Double` avoid boxing. `thenComparing(next)` breaks ties; it accepts another comparator or a key extractor, optionally with a key comparator: `thenComparing(Person::name, String.CASE_INSENSITIVE_ORDER)`. `reversed()` flips the whole comparator built so far. `naturalOrder()` and `reverseOrder()` cover `Comparable` types.',
        '`Comparator.nullsFirst(cmp)` and `nullsLast(cmp)` wrap a comparator so `null` elements sort to one end instead of throwing `NullPointerException`. For `null` **keys**, wrap the key comparator: `comparing(Person::nickname, nullsLast(naturalOrder()))`. M12 introduced these; here the point is that they are ordinary function composition with a domain-specific API.'],
      c: ['key', 'comparing(key).thenComparing(key2).reversed(): each call returns a new composed comparator.'], on: ['chain'], o: { mem: { c: ['comparing(Emp::dept)', '.thenComparing(comparingInt(Emp::salary).reversed())', '.thenComparing(Emp::name)'], hl: [1] } }, note: 'Comparator<Emp> c = comparing(Emp::dept).thenComparing(comparingInt(Emp::salary).reversed()).thenComparing(Emp::name);', m: ['3', '3', 'int'] },
    { tag: 'PROBLEM', n: 'reversed() trap', h: 'The `reversed()` trap and lost type inference in chains',
      p: ['`comparing(Emp::dept).thenComparingInt(Emp::salary).reversed()` reverses **everything**, departments included. To reverse only salary, reverse that part alone: `thenComparing(comparingInt(Emp::salary).reversed())`, or `thenComparing(Emp::salary, reverseOrder())`. Read every `reversed()` as “flip the entire comparator to my left”.',
        'Inference also breaks in chains: `comparing(e -> e.dept()).thenComparing(e -> e.name())` fails, because the first lambda’s parameter is inferred as `Object` (the chained call gives it no target). Method references (`Emp::dept`) carry their type and fix it; so does an explicit lambda parameter `(Emp e) -> e.dept()` or a type witness `Comparator.<Emp, String>comparing(…)`.'],
      c: ['warn', 'reversed() flips the whole chain so far; reverse a single key inside thenComparing.'], bad: ['chain'], o: { mem: { c: ['comparing(dept).thenComparingInt(salary).reversed() → dept DESC too ✗', 'thenComparing(comparingInt(salary).reversed()) → only salary DESC ✓', 'comparing(e -> e.dept()).thenComparing(…) → e is Object ✗'], hl: [0, 2] } }, note: 'comparing(Emp::dept).thenComparing(Emp::salary, Comparator.reverseOrder())', m: ['3', '3', 'wrong order'] },
    { tag: 'CONCEPT', n: 'Higher-order', h: 'Higher-order functions: functions that return functions',
      p: ['A method can **return** a lambda configured by its arguments: `static Predicate<String> longerThan(int n) { return s -> s.length() > n; }`, `static Function<Double, Double> addPercent(double pct)`, `static Comparator<Order> by(String field)`. The returned function captures the arguments (effectively final), so each call manufactures a new, specialised function. This is how `Comparator.comparing` itself works.',
        'Factories like these replace configuration flags and `switch` statements: a strategy chosen at runtime is just a function picked from a `Map<String, Function<…>>` or built from parameters. Combined with composition, a handful of small factories covers a large space of behaviours: `longerThan(3).and(startsWith("a"))`.'],
      c: ['tip', 'Return lambdas from methods to build configurable behaviour (factories).'], on: ['f', 'pred'], o: { mem: { c: ['longerThan(3) → s -> s.length() > 3', 'startsWith("a") → s -> s.startsWith("a")', 'longerThan(3).and(startsWith("a"))'], hl: [2] } }, note: 'static Predicate<String> startsWith(String p) { return s -> s.startsWith(p); }', m: ['2', '2', 'boolean'] },
    { tag: 'CONCEPT', n: 'Currying', h: 'Currying and partial application',
      p: ['**Currying** turns a function of two arguments into a function of one argument that returns another function: `Function<Integer, Function<Integer, Integer>> add = a -> b -> a + b;` then `add.apply(2).apply(3)` is 5. The arrow is right-associative, so `a -> b -> a + b` means `a -> (b -> a + b)`. `add.apply(10)` alone is a partially applied function, “add ten”, ready to reuse.',
        '**Partial application** fixes some arguments of an existing function: from `BiFunction<Double, Double, Double> price = (rate, amount) -> amount * rate;` make `Function<Double, Double> inEuro = amount -> price.apply(0.92, amount);`. Java has no built-in `curry` or `partial`, but a two-line generic helper does it. In practice Java code uses factories (previous step) more than curried chains, which get hard to read past two levels.'],
      c: ['tip', 'a -> b -> a + b: curried; add.apply(10) is a reusable partially applied function.'], on: ['f', 'chain'], o: { mem: { c: ['add = a -> b -> a + b', 'add.apply(10) → b -> 10 + b', 'add.apply(10).apply(5) → 15'], hl: [1] } }, note: 'static <A, B, R> Function<A, Function<B, R>> curry(BiFunction<A, B, R> f) { return a -> b -> f.apply(a, b); }', m: ['2', '2', '15'] },
    { tag: 'CASE', n: 'Decorators', h: 'Case: decorators that wrap a function with extra behaviour', hub: [['py', 'decorator-basics']],
      p: ['A **decorator** takes a function and returns a new function with the same type that does something extra: `static <T, R> Function<T, R> logged(String name, Function<T, R> f) { return x -> { R r = f.apply(x); log(name + "(" + x + ") = " + r); return r; }; }`. The same shape gives timing, retries, caching (memoisation), validation of inputs, and metrics, all without touching `f`.',
        'Python makes this syntax (`@decorator`); Java does it with plain higher-order functions, and frameworks do it with proxies and AOP (Spring’s `@Transactional`, `@Cacheable` and `@Retryable` are decorators applied by the container, M45). Because the decorated function has the same interface, decorators stack: `logged("price", cached(priceLookup))`.'],
      c: ['key', 'Decorator = function in, same-typed function out, with behaviour added around the call.'], on: ['chain'], f: [['f', 'chain', 'good', 'wrapped, same type']], o: { mem: { c: ['logged("sq", x -> x * x)', 'apply(4) → logs sq(4) = 16, returns 16', 'stack: logged(cached(f))'], hl: [1] } }, note: 'Function<Integer, Integer> sq = logged("sq", x -> x * x);', m: ['1', '2 layers', '16'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “What is the difference between `andThen` and `compose`?”',
      p: ['“Both combine two functions into one. `f.andThen(g)` applies `f` first and feeds the result to `g`; `f.compose(g)` applies `g` first and feeds the result to `f`. With `f = x + 1` and `g = x * 2`, `andThen` on 3 gives 8 and `compose` gives 7. `andThen` reads in execution order, so I use it by default; `compose` is useful to adapt the input of an existing function.”',
        'Follow-ups: predicates combine with `and`, `or`, `negate` and short-circuit; `Predicate.not` (Java 11) negates method references; comparators chain with `thenComparing`, and `reversed()` flips the whole chain; you can fold a list of functions with `reduce(Function.identity(), Function::andThen)`. Mention currying (`a -> b -> a + b`) if asked about functional programming in Java.'],
      c: ['key', 'andThen = then; compose = before. Give the 8 vs 7 example.'], on: ['f', 'g', 'chain'], note: 'f.andThen(g) ≡ g.compose(f)', m: ['2', '2', '8 vs 7'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the composition toolbox',
      p: ['`Function.andThen` and `compose` chain transformations (watch the order), `identity()` is the neutral element, and `reduce(identity(), Function::andThen)` turns a list of steps into a pipeline. `Predicate.and`, `or`, `negate` and `not` build filters; `Consumer.andThen` sequences side effects; `Comparator` chains with `thenComparing`, `reversed` and `nullsFirst`.',
        'Higher-order functions return functions (factories, currying, partial application) or wrap them (decorators for logging, caching, retries). Watch for same-typed order bugs, `reversed()` flipping too much, inference loss in chains, and `UnaryOperator.andThen` returning a `Function`. Next: what the JVM actually does with all these lambdas.'],
      c: ['key', 'Small named functions + composition = readable, testable behaviour.'], on: ['f', 'g', 'chain', 'pred'], note: 'andThen · compose · identity · and · or · negate · not · thenComparing · reversed', m: ['n', 'n', '1 fn'],
      table: [['Want', 'Write'], ['f then g', 'f.andThen(g)'], ['g then f', 'f.compose(g)'], ['Steps from a list', 'steps.stream().reduce(Function.identity(), Function::andThen)'], ['Both / either / not', 'p.and(q) · p.or(q) · p.negate() · Predicate.not(ref)'], ['Two side effects', 'c1.andThen(c2)'], ['Sort by a, then b desc', 'comparing(A).thenComparing(B, reverseOrder())'], ['Curried add', 'a -> b -> a + b'], ['Decorator', 'x -> { before(); R r = f.apply(x); after(); return r; }']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.function.*;

record Emp(String dept, String name, int salary) {}

public class Main {
    static Predicate<String> longerThan(int n) { return s -> s.length() > n; }

    static <T, R> Function<T, R> logged(String name, Function<T, R> f) {
        return x -> {
            R r = f.apply(x);
            System.out.println("  " + name + "(" + x + ") = " + r);
            return r;
        };
    }

    public static void main(String[] args) {
        Function<Integer, Integer> f = x -> x + 1, g = x -> x * 2;
        System.out.println("andThen " + f.andThen(g).apply(3) + ", compose " + f.compose(g).apply(3));

        List<Function<String, String>> steps = List.of(String::trim, String::toLowerCase, s -> s.replaceAll(" +", " "));
        Function<String, String> normalise = steps.stream().reduce(Function.identity(), Function::andThen);
        System.out.println("[" + normalise.apply("  Hello   WORLD  ") + "]");

        Predicate<String> startsA = s -> s.startsWith("a");
        List<String> words = List.of("apple", "ant", "avocado", "banana", "", " ");
        System.out.println(words.stream().filter(startsA.and(longerThan(3))).toList()
                + " " + words.stream().filter(Predicate.not(String::isBlank)).filter(startsA.negate()).toList());

        List<Emp> emps = new ArrayList<>(List.of(new Emp("ops", "zed", 50), new Emp("dev", "ann", 90),
                new Emp("dev", "cat", 120), new Emp("ops", "amy", 70)));
        emps.sort(Comparator.comparing(Emp::dept).thenComparing(Emp::salary, Comparator.reverseOrder()));
        System.out.println("dept, salary desc: " + emps.stream().map(Emp::name).toList());
        emps.sort(Comparator.comparing(Emp::dept).thenComparing(Emp::salary).reversed());
        System.out.println("whole chain reversed: " + emps.stream().map(Emp::name).toList());

        Function<Integer, Function<Integer, Integer>> add = a -> b -> a + b;
        Function<Integer, Integer> addTen = add.apply(10);
        System.out.println("curried " + add.apply(2).apply(3) + " " + addTen.apply(5));

        Function<Integer, Integer> square = logged("square", x -> x * x);
        System.out.println("result " + square.andThen(addTen).apply(4));
    }
}`, out: `andThen 8, compose 7
[hello world]
[apple, avocado] [banana]
dept, salary desc: [cat, ann, amy, zed]
whole chain reversed: [amy, zed, cat, ann]
curried 5 15
  square(4) = 16
result 26` },
  quiz: [
    ['With f = x + 1 and g = x * 2, what is `f.andThen(g).apply(3)`?', ['7', '8', '6'], 1, 'f first (4), then g (8).'],
    ['What does `Predicate.not(String::isBlank)` give?', ['A predicate true for non-blank strings', 'A compile error', 'The string itself'], 0, 'Java 11 added Predicate.not to negate method references.'],
    ['What does `reversed()` at the end of a comparator chain reverse?', ['Only the last key', 'The whole chain', 'Nothing'], 1, 'Reverse a single key inside thenComparing instead.'],
  ],
  cheat: ['f.andThen(g) = g(f(x)) (execution order); f.compose(g) = f(g(x)); Function.identity() = x -> x.', 'Same-typed functions compose in either order: test with a value where the order matters.', 'Pipeline: steps.stream().reduce(Function.identity(), Function::andThen).', 'Predicate: and, or (short-circuit), negate, isEqual; Predicate.not(ref) (11).', 'Consumer.andThen, BiFunction.andThen (no compose); UnaryOperator.andThen returns Function → adapt with ::apply.', 'Comparator: comparing, comparingInt, thenComparing(key, cmp), reversed (whole chain!), nullsFirst/Last.', 'Higher-order: return lambdas (factories), wrap them (decorators: log, time, cache, retry).', 'Currying: a -> b -> a + b; partial application: fix some args in a new lambda.'],
}),
'lambdas-under-the-hood': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Explain why an anonymous class produces a `Main$1.class` file but a lambda does not', 'Describe how `javac` turns a lambda body into a private synthetic method `lambda$main$0`', 'Follow the `invokedynamic` call site, its bootstrap method `LambdaMetafactory.metafactory` and the hidden class it spins at run time', 'Predict when a lambda expression reuses one instance and when it allocates a new one, and why `==` on lambdas is unreliable', 'Read lambda frames in stack traces and `javap -c -p` output', 'Weigh the real performance costs: first-call linkage, capture allocation, inlining and serialisation'],
  met: ['Class files', 'Linkage', 'Allocation'],
  boxes: [['src', 'Source', 'code', '() -> x + 1'], ['javac', 'javac', 'gear', 'lambda$main$0 + indy'], ['indy', 'invokedynamic', 'route', 'bootstrap once'], ['lmf', 'LambdaMetafactory', 'sparkle', 'hidden class']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT JAVAC EMITS', c: ['anonymous class  → Main$1.class + new Main$1(...)', 'lambda           → private static lambda$main$0(...) in Main', 'call site        → invokedynamic run()Runnable', 'first execution  → LambdaMetafactory spins Main$$Lambda (hidden)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A lambda is not just shorter syntax for an anonymous class',
      p: ['Before Java 8 every callback was an anonymous inner class. Compile a file with ten of them and `javac` writes ten extra class files, `Main$1.class` to `Main$10.class`, each loaded, verified and kept in memory. When lambdas arrived, the obvious implementation was to compile each lambda into one more anonymous class. The Java designers deliberately did not.',
        'Instead a lambda compiles to a private method in the enclosing class plus a single `invokedynamic` instruction, and the class that implements the interface is generated **at run time**, on first use, by `LambdaMetafactory`. That choice explains several things you can observe: no extra class files, odd class names such as `Main$$Lambda/0x...`, `lambda$main$0` in stack traces, cached instances for non-capturing lambdas, and why the strategy could be improved in later JDKs without recompiling your code.'],
      c: ['key', 'Lambdas are linked lazily at run time through invokedynamic; anonymous classes are compiled to class files.'], on: ['src', 'javac', 'indy', 'lmf'], o: { mem: { hl: [0, 1] } }, note: 'javac Main.java && ls   # Main.class only, even with twenty lambdas', m: ['1', 'lazy', '?'] },
    { tag: 'THEORY', n: 'Anonymous classes', h: 'Theory: what an anonymous class compiles to',
      p: ['`new Runnable() { public void run() { ... } }` becomes a real named class, `Main$1`, written to `Main$1.class`. Captured local variables become constructor arguments copied into synthetic fields, and in a non-static context the instance also holds a reference to the enclosing `Main` object (`this$0`), even if the body never uses it. Each evaluation of the expression runs `new Main$1(...)`, so every call allocates a fresh object.',
        'The costs are concrete: one class file per anonymous class in the JAR, class loading and verification at startup, metaspace for each class, and the hidden outer reference, which is a classic memory leak when an anonymous listener outlives the activity or page that created it. These were the costs the lambda design set out to avoid.'],
      c: ['warn', 'Anonymous classes in instance methods always capture the outer this, used or not.'], on: ['src'], bad: ['indy', 'lmf'], o: { mem: { hl: [0] } }, note: 'final class Main$1 implements Runnable { final Main this$0; final int val$n; Main$1(Main m, int n) { ... } }', m: ['1 per class', 'compile time', 'every time'] },
    { tag: 'CONCEPT', n: 'Desugaring', h: 'Step 1: javac moves the body into a private synthetic method',
      p: ['For a lambda, `javac` **desugars** the body into a private method of the enclosing class, named like `lambda$main$0` (enclosing method name plus a counter). Captured variables become leading parameters, followed by the lambda’s own parameters. If the body does not use `this`, the method is `static`; if it reads fields or calls instance methods, it is an instance method and `this` is captured.',
        'Method references usually need no desugaring: `String::length` already names a method, so javac points the call site directly at `String.length`. Javac generates a bridge method only in awkward cases, such as references to protected methods in another package or varargs adaptation. You can see the synthetic methods with reflection (`Main.class.getDeclaredMethods()`) or `javap -p Main`.'],
      c: ['key', 'Lambda body → private (static if possible) method lambda$enclosing$N; captures become parameters.'], on: ['javac'], f: [['src', 'javac', 'good', 'desugar']], o: { mem: { hl: [1] } }, note: 'private static Integer lambda$main$0(int base, Integer x) { return base + x; }', m: ['0 extra', 'compile time', '—'] },
    { tag: 'CONCEPT', n: 'invokedynamic', h: 'Step 2: the call site is an `invokedynamic` instruction',
      p: ['Where the lambda expression appears, javac emits `invokedynamic`, an instruction added in Java 7 for dynamic languages. Unlike `invokevirtual` or `invokestatic`, it does not name a target method. It names a **bootstrap method** and a call-site descriptor such as `apply(I)Ljava/util/function/Function;`: “give me a factory that takes an `int` and returns a `Function`.”',
        'The first time that instruction executes, the JVM calls the bootstrap method, which returns a `CallSite` holding a method handle. The JVM links the instruction to it permanently. Every later execution of the same instruction calls the linked handle directly, which the JIT can inline like an ordinary call. Linking is per call site, not per class, so a lambda in a method that never runs costs nothing at all.'],
      c: ['key', 'invokedynamic = “ask the bootstrap method once, then reuse the answer”.'], on: ['indy'], f: [['javac', 'indy', 'good', 'emit']], o: { mem: { hl: [2] } }, note: 'invokedynamic #7, 0  // InvokeDynamic #0:apply:(I)Ljava/util/function/Function;', m: ['0', 'first call', '—'] },
    { tag: 'CONCEPT', n: 'LambdaMetafactory', h: 'Step 3: LambdaMetafactory spins a hidden class',
      p: ['For lambdas the bootstrap method is `java.lang.invoke.LambdaMetafactory.metafactory`. It receives the interface method to implement (`Function.apply`), a method handle to the implementation (`lambda$main$0` or `String::length`) and the captured types. It generates bytecode for a small class that implements the interface, stores captured values in final fields and forwards the interface method to the implementation.',
        'Since Java 15 this class is defined as a **hidden class** (`Lookup.defineHiddenClass`): it is not discoverable by name, cannot be referenced from other code, and can be unloaded with its defining class. Its name looks like `Main$$Lambda/0x000001f0010a3c48`, and `getClass().isHidden()` returns `true`. Before Java 15 it used the internal `Unsafe.defineAnonymousClass`. You never write this class; you only see it in `getClass()` and heap dumps.'],
      c: ['tip', 'Main$$Lambda/0x… in a heap dump or log is a runtime-generated lambda class, not a bug.'], on: ['lmf'], f: [['indy', 'lmf', 'good', 'bootstrap']], o: { mem: { hl: [3] } }, note: 'Runnable r = () -> {}; r.getClass().getName();   // "Main$$Lambda/0x..."  isHidden() == true', m: ['1 hidden', 'first call', '—'] },
    { tag: 'CONCEPT', n: 'Instances', h: 'Non-capturing lambdas are reused; capturing ones allocate',
      p: ['If a lambda captures nothing, the call site can return **the same instance** every time: HotSpot’s metafactory creates one object at link time and the linked call site returns it. So `() -> "x"` evaluated in a loop yields one object, with zero allocation. A capturing lambda such as `() -> name` needs its captured value stored somewhere, so each evaluation allocates a new instance (although escape analysis may remove the allocation after JIT compilation).',
        'This is an implementation detail, not a guarantee. The JLS only says that evaluating a lambda produces an instance that **may or may not** be new. Never use `==`, `IdentityHashMap` or synchronisation on a lambda, and never rely on removing a listener by passing “the same” lambda expression again: `bus.remove(e -> log(e))` creates a different object from the one added. Store the reference in a variable and remove that.'],
      c: ['warn', 'Lambda identity is unspecified: keep the reference if you need to unregister it.'], on: ['lmf'], bad: ['src'], o: { mem: { c: ['() -> "x"      same instance every time (HotSpot)', '() -> name     new instance per evaluation', 'String::length non-capturing: cached', 'list::add      captures list: new instance'], hl: [0, 1] } }, note: 'listeners.add(this::onEvent); listeners.remove(this::onEvent);   // different objects: remove fails', m: ['1 vs n', 'linked', '0 or 1 per eval'] },
    { tag: 'PROBLEM', n: 'Unregistering', h: 'Problem: the listener that would not go away',
      p: ['A component registers `bus.subscribe(this::onEvent)` in `start()` and calls `bus.unsubscribe(this::onEvent)` in `stop()`. After stopping, events still arrive, and every restart adds another subscription. The bus stores subscribers in a list and removes with `equals`, which for lambda objects is identity. Each evaluation of `this::onEvent` is a bound, capturing reference, so it produces a **new** object that is not equal to the one stored.',
        'The same bug appears with `Set<Runnable>` deduplication, `List.remove(lambda)` and caches keyed by a lambda. Even non-capturing lambdas only happen to be equal on HotSpot when they come from the **same** call site; two textually identical lambdas on different lines are always different objects.'],
      c: ['warn', 'this::m twice → two distinct objects, never equals.'], bad: ['src', 'lmf'], o: { mem: { c: ['start(): subscribe(this::onEvent)    → object A', 'stop():  unsubscribe(this::onEvent)  → object B', 'A.equals(B) == false → leak'], hl: [2] } }, note: 'Consumer<Event> h = this::onEvent;  bus.subscribe(h); ... bus.unsubscribe(h);', m: ['2', '—', 'leak'] },
    { tag: 'SOLUTION', n: 'Keep the handle', h: 'Solution: store the reference, or return a subscription handle',
      p: ['Create the functional object once and keep it in a field: `private final Consumer<Event> handler = this::onEvent;`, then subscribe and unsubscribe with `handler`. Better still, design the API so `subscribe` returns a handle such as `AutoCloseable` or `Subscription` whose `close()` removes exactly that registration; the caller never needs lambda identity.',
        'Reactive libraries (`Disposable` in RxJava, `Subscription` in Flow), `ScheduledFuture.cancel` and Spring’s event infrastructure all use this handle pattern for the same reason. Treat lambdas as values with unspecified identity, like boxed integers outside the cache range.'],
      c: ['tip', 'Field-held handler or a returned Subscription: never re-create a lambda to remove it.'], on: ['src'], o: { mem: { c: ['handler = this::onEvent  (once)', 'subscribe(handler) / unsubscribe(handler)', 'or: try (var s = bus.subscribe(...)) { ... }'], hl: [0, 1] } }, note: 'AutoCloseable sub = bus.subscribe(this::onEvent);  ...  sub.close();', m: ['1', '—', 'no leak'] },
    { tag: 'CONCEPT', n: 'this & capture', h: '`this` inside a lambda, and what gets captured',
      p: ['Because the body becomes a method of the enclosing class, `this` inside a lambda **is** the enclosing instance and `toString()` calls the enclosing class’s method. A lambda only captures `this` if the body uses it (a field, an instance method or `this` itself); otherwise the synthetic method is static and the lambda holds no reference to the outer object. That removes the anonymous class’s accidental outer-reference leak.',
        'Captured locals are copied as values into the generated class’s fields, which is why they must be effectively final: there is one copy, not a shared variable. Capturing a large object (a whole `this` when you needed one field) keeps it reachable as long as the lambda lives, so for long-lived callbacks copy the needed field to a local first: `String id = this.id; return () -> id;`.'],
      c: ['key', 'Lambda this = enclosing instance, captured only if used. Anonymous class this = itself, outer always held.'], on: ['javac'], o: { mem: { c: ['lambda: this → enclosing object', 'anonymous: this → the anonymous object', 'lambda captures this only if used'], hl: [0, 2] } }, note: 'String id = this.id;  scheduler.schedule(() -> refresh(id), 1, HOURS);   // still captures this: refresh is an instance method', m: ['—', '—', 'fields only'] },
    { tag: 'CONCEPT', n: 'Stack traces', h: 'Reading lambda frames in stack traces and javap',
      p: ['An exception thrown inside a lambda shows frames such as `at Main.lambda$main$0(Main.java:12)`, then often a frame for the hidden class (hidden frames are omitted by default), then the stream or library internals, then your calling method. The line number points into the lambda body, so the location is exact even though the method name is synthetic. A method reference to a named helper shows the helper’s name instead, which is a good reason to extract longer lambdas.',
        '`javap -c -p Main.class` shows the private `lambda$main$0` methods and the `invokedynamic` instructions; `javap -v` also shows the `BootstrapMethods` attribute with `LambdaMetafactory.metafactory` and its arguments. Running with `-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles` writes the generated classes to disk if you want to see their bytecode.'],
      c: ['tip', 'lambda$main$0 in a trace = the lambda in main(), at the line given.'], on: ['javac', 'indy'], o: { mem: { c: ['at Main.lambda$main$0(Main.java:12)', 'at java.util.stream.ReferencePipeline$3$1.accept(...)', 'at Main.main(Main.java:11)'], hl: [0] } }, note: 'javap -c -p Main.class | grep -E "lambda|invokedynamic"', m: ['—', '—', '—'] },
    { tag: 'TRADE-OFF', n: 'Performance', h: 'Trade-off: what lambdas really cost',
      p: ['**Linkage**: the first execution of each lambda call site runs the bootstrap method and spins a class, typically tens of microseconds, plus a one-time cost of initialising the `java.lang.invoke` machinery (a noticeable part of startup for small programs). **Steady state**: a linked lambda call is as fast as an anonymous class call; the JIT inlines it when the call site sees one implementation. **Allocation**: none for non-capturing lambdas, one small object per evaluation for capturing ones, often removed by escape analysis.',
        'The real performance risks are elsewhere: boxing in `Function<Integer, Integer>` (use `IntUnaryOperator`), **megamorphic** call sites inside shared library code such as `Stream.map` that see many different lambdas and so cannot inline them, and startup time in serverless or CLI tools. Tools like CDS archives, Leyden/AOT caches in recent JDKs and GraalVM native image pre-generate lambda classes to remove the linkage cost.'],
      c: ['key', 'Linkage once per call site; steady state equals a normal call; boxing and megamorphism matter more.'], on: ['indy', 'lmf'], table: [['Cost', 'Anonymous class', 'Lambda'], ['Class files in JAR', 'One per class', 'None'], ['First use', 'Class load + verify', 'Bootstrap + spin hidden class'], ['Allocation per evaluation', 'Always', 'Non-capturing: none; capturing: one'], ['Steady-state call', 'Virtual call, inlinable', 'Same'], ['Outer this', 'Always held', 'Only if used']], o: { mem: { c: ['first call: bootstrap (µs)', 'later calls: inlined', 'boxing: use primitive interfaces'], hl: [1] } }, note: 'IntUnaryOperator inc = x -> x + 1;   // no Integer boxing on the hot path', m: ['0', 'µs once', '0 or 1'] },
    { tag: 'CONCEPT', n: 'Serialisation', h: 'Serialisable lambdas and why to avoid them',
      p: ['A lambda is serialisable only if its target type is, for example `(Runnable & Serializable) () -> ...` using an intersection cast. Javac then compiles it with `altMetafactory` and adds a `$deserializeLambda$` method to the class; the lambda is written as a `SerializedLambda` describing the implementing class, synthetic method name and captured arguments.',
        'This is fragile: the synthetic name `lambda$main$0` depends on the order of lambdas in the source, so adding a lambda above it or recompiling with another compiler can make old serialised data unreadable or bind it to the wrong body. Captured values must also be serialisable. Frameworks that ship closures between JVMs (older Spark and Flink APIs) suffered from this. Prefer named classes or records implementing the interface when a function must be serialised.'],
      c: ['warn', 'Serialised lambdas depend on synthetic names: fragile across recompiles.'], on: ['indy'], bad: ['lmf'], o: { mem: { c: ['(Runnable & Serializable) () -> work()', '→ altMetafactory + $deserializeLambda$', '→ SerializedLambda(implMethod=lambda$main$0)'], hl: [2] } }, note: 'record Task(int id) implements Runnable, Serializable { public void run() { ... } }   // stable alternative', m: ['—', '—', '—'] },
    { tag: 'VERSION', n: 'Other indy uses', h: 'Version: invokedynamic beyond lambdas',
      p: ['Once the JVM had a cheap, lazily linked, JIT-friendly call site, the JDK reused it. **Java 9** compiles string concatenation `"a" + x + "b"` to `invokedynamic` with `StringConcatFactory` (JEP 280), so the strategy improves with each JDK without recompiling. **Java 16** records generate `toString`, `equals` and `hashCode` through `ObjectMethods.bootstrap`. **Java 21** pattern-matching `switch` uses `SwitchBootstraps.typeSwitch` to dispatch on types.',
        'Java 11 added `ConstantDynamic` (`ldc` with a bootstrap) for lazily computed constants, and Java 15 hidden classes gave frameworks a supported replacement for `Unsafe.defineAnonymousClass`. The common thread: the compiler records intent, and the runtime decides the implementation, which can change between JDK releases.'],
      c: ['key', 'Lambdas, string concat (9), records (16) and type switches (21) all link through invokedynamic.'], on: ['indy'], o: { mem: { c: ['Java 8: LambdaMetafactory', 'Java 9: StringConcatFactory', 'Java 16: ObjectMethods (records)', 'Java 21: SwitchBootstraps'], hl: [0, 1, 2, 3] } }, note: 'javap -c Main.class | grep makeConcatWithConstants', m: ['—', 'lazy', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: “how are lambdas implemented in Java?”',
      p: ['A strong answer: “javac turns the body into a private synthetic method, static unless it uses `this`, and emits an `invokedynamic` call site whose bootstrap is `LambdaMetafactory.metafactory`. On first execution it generates a hidden class implementing the functional interface that forwards to that method, and links the call site. Non-capturing lambdas return a cached instance; capturing ones allocate per evaluation. Unlike anonymous classes, there are no class files, no forced outer reference, and `this` means the enclosing object.”',
        'Likely follow-ups: why not anonymous classes (class-file bloat, outer leaks, and freezing the translation strategy forever), are lambdas slower (only on first linkage), can you compare lambdas with `==` (identity unspecified), what is `lambda$main$0` in a trace, and why must captured locals be effectively final (values are copied into the generated object).'],
      c: ['tip', 'Synthetic method + invokedynamic + LambdaMetafactory + hidden class: say all four.'], on: ['src', 'javac', 'indy', 'lmf'], f: [['src', 'javac', 'good', ''], ['javac', 'indy', 'good', ''], ['indy', 'lmf', 'good', '']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Lambda → lambda$m$N + invokedynamic → metafactory → Main$$Lambda (hidden) → cached or new instance', m: ['0 files', 'once', '0 or 1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.io.Serializable;
import java.lang.reflect.Method;
import java.util.*;
import java.util.function.*;

public class Main {
    private final String id = "main-object";

    static Supplier<String> make() { return () -> "x"; }            // non-capturing
    static Supplier<String> make(String s) { return () -> s; }      // capturing

    Runnable lambdaThis() { return () -> System.out.println("lambda this: " + this); }

    Runnable anonThis() {
        return new Runnable() {
            public void run() { System.out.println("anon this is outer: " + (this == (Object) Main.this)); }
        };
    }

    @Override public String toString() { return id; }

    public static void main(String[] args) {
        Runnable anon = new Runnable() { public void run() {} };
        Runnable lam = () -> {};
        System.out.println("anonymous class: " + anon.getClass().getName());   // Main$1 is the one in anonThis()
        System.out.println("lambda class has $$Lambda: " + lam.getClass().getName().contains("$$Lambda"));
        System.out.println("lambda class hidden: " + lam.getClass().isHidden() + ", anon hidden: " + anon.getClass().isHidden());

        System.out.println("non-capturing same instance: " + (make() == make()));
        System.out.println("capturing same instance: " + (make("a") == make("a")));

        List<String> synthetic = new ArrayList<>();
        for (Method m : Main.class.getDeclaredMethods())
            if (m.getName().startsWith("lambda$")) synthetic.add(m.getName());
        Collections.sort(synthetic);
        System.out.println("synthetic lambda methods: " + synthetic.size() + " (one per lambda, none per method reference)");

        Main obj = new Main();
        obj.lambdaThis().run();
        obj.anonThis().run();

        Function<String, Integer> boom = s -> s.length() / 0;
        try {
            boom.apply("abc");
        } catch (ArithmeticException e) {
            System.out.println("thrown from: " + e.getStackTrace()[0].getMethodName().startsWith("lambda$main$"));
        }

        Runnable ser = (Runnable & Serializable) () -> {};
        System.out.println("serializable: " + (ser instanceof Serializable) + ", plain: " + (lam instanceof Serializable));

        Consumer<String> handler = s -> {};
        Set<Consumer<String>> subs = new HashSet<>();
        subs.add(handler);
        subs.remove((Consumer<String>) s -> {});
        System.out.println("after removing a new lambda: " + subs.size());
        subs.remove(handler);
        System.out.println("after removing the stored handler: " + subs.size());
    }
}`, out: `anonymous class: Main$2
lambda class has $$Lambda: true
lambda class hidden: true, anon hidden: false
non-capturing same instance: true
capturing same instance: false
synthetic lambda methods: 8 (one per lambda, none per method reference)
lambda this: main-object
anon this is outer: false
thrown from: true
serializable: true, plain: false
after removing a new lambda: 1
after removing the stored handler: 0` },
  quiz: [
    ['What does `javac` generate for a lambda body?', ['A Main$1.class file', 'A private synthetic method such as lambda$main$0', 'Nothing; the JVM interprets the source'], 1, 'The body is desugared into a private method of the enclosing class.'],
    ['Which bootstrap method links lambda call sites?', ['StringConcatFactory', 'LambdaMetafactory.metafactory', 'ClassLoader.loadClass'], 1, 'invokedynamic calls LambdaMetafactory on first execution.'],
    ['Is `(() -> "x") == (() -> "x")` from the same call site guaranteed true?', ['Yes, by the JLS', 'No, identity is unspecified (HotSpot happens to cache non-capturing lambdas)', 'It does not compile'], 1, 'Never rely on lambda identity.'],
  ],
  cheat: ['Anonymous class → Main$1.class, new object every time, always holds outer this.', 'Lambda body → private (static if no this) method lambda$enclosing$N; captures become leading params.', 'Call site → invokedynamic; bootstrap LambdaMetafactory.metafactory runs once on first execution.', 'Generated class is hidden (Java 15+): Main$$Lambda/0x…, isHidden() true, no class file.', 'Non-capturing → cached instance (HotSpot); capturing → new per evaluation. Identity unspecified: no ==.', 'Unregister with a stored reference or a returned Subscription, never a re-created lambda.', 'Cost: linkage once per call site; steady state = normal call; prefer primitive interfaces to avoid boxing.', 'Serializable lambdas: intersection cast, SerializedLambda, fragile synthetic names. indy also powers string concat (9), records (16), type switch (21).'],
}),
};
