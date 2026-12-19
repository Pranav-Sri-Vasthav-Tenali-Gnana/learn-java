export default {
'jit-tiered': [
  ['m', 'Who translates bytecode into machine code while the program is running?', ['javac', 'The JIT compiler', 'The class loader', 'The garbage collector'], 1, 'javac only produces bytecode.'],
  ['m', 'Why does the JVM not compile everything at the start?', ['Most code runs rarely, and there is no profile yet', 'Machine code is not portable', 'The heap would be too small', 'It is forbidden by the specification'], 0, 'Compiling cold code costs more than it saves.'],
  ['m', 'Which compiler produces tier 4 code?', ['C1', 'The interpreter', 'C2', 'javac -O'], 2, 'C2 is the thorough one.'],
  ['m', 'What does tier 3 do besides running the code?', ['It checks the bytecode', 'It collects garbage', 'It writes a log', 'It collects the profile for C2'], 3, 'Therefore it is somewhat slower than tier 1.'],
  ['m', 'What does the `%` mean in the PrintCompilation log?', ['Percentage of inlining', 'On-stack replacement', 'A failed translation', 'A native method'], 1, 'The method was replaced in the middle of a loop.'],
  ['m', 'A method is called once and loops a billion times. How does it become fast?', ['OSR: the back jumps of the loop are counted', 'It does not', 'By calling System.gc()', 'Through the second call'], 0, 'Loops make a method hot, too.'],
  ['m', 'Why is inlining so important?', ['It makes the class file smaller', 'It saves metaspace', 'The compiler sees caller and callee together and can optimize further', 'It prevents exceptions'], 2, 'The saved call itself is the smaller part.'],
  ['m', 'What unit does the limit of 35 for inlining have?', ['Lines of code', 'Machine instructions', 'Nanoseconds', 'Bytes of bytecode'], 3, 'MaxInlineSize counts bytecode bytes.'],
  ['m', 'What happens by default with a method of more than 8000 bytes of bytecode?', ['It is compiled twice', 'It is never compiled and remains in the interpreter', 'It does not load', 'C1 splits it'], 1, 'This is the HugeMethodLimit.'],
  ['m', 'A call site sees exactly one class. What is it called?', ['Monomorphic', 'Megamorphic', 'Polymorphic', 'Isomorphic'], 0, 'C2 inlines behind a cheap check.'],
  ['m', 'From how many classes at one call site on does C2 normally make a real call?', ['1', '2', '3', '10'], 2, 'One and two are inlined.'],
  ['m', 'What is an uncommon trap?', ['A security hole', 'A breakpoint of the debugger', 'A full code cache', 'The exit from C2 code when an assumption fails'], 3, 'It leads back to the interpreter.'],
  ['m', 'Is deoptimization dangerous for the result?', ['Yes, results may be lost', 'No, only time is lost', 'Only with several threads', 'Only with doubles'], 1, 'The state is handed over to the interpreter.'],
  ['m', 'A NullPointerException suddenly appears without a stack trace. Why?', ['C2 throws a prepared exception for a hot, repeated fault', 'The logger is configured wrongly', 'The exception comes from C code', 'The heap is full'], 0, 'Switch it off with -XX:-OmitStackTraceInFastThrow.'],
  ['m', 'What does `-Xint` do?', ['It uses int instead of long', 'It starts interactive mode', 'It uses only the interpreter', 'It compiles everything at once'], 2, 'Good for comparisons, not for production.'],
  ['m', 'For which program is `-XX:TieredStopAtLevel=1` sensible?', ['A server that runs for weeks', 'A numerical simulation', 'None', 'A short command line tool'], 3, 'It never gets to profit from C2.'],
  ['m', 'Where do the compiler threads run?', ['In the thread which calls the method', 'In their own background threads', 'In the garbage collector', 'In a separate process'], 1, 'So the application goes on with the old version.'],
  ['m', 'What can a JIT do that a compiler in advance cannot?', ['Use the profile of this run and speculate', 'Remove dead code', 'Use registers', 'Unroll loops'], 0, 'Because it can go back if it was wrong.'],
  ['m', 'What does the AOT cache of Java 25 add to the classes?', ['The source code', 'The heap dump', 'Method profiles of a training run', 'The database connections'], 2, 'JEP 515: C2 can start earlier.'],
  ['m', 'The log says “CodeCache is full. Compiler has been disabled”. What follows?', ['The JVM ends', 'Classes are unloaded', 'Nothing noticeable', 'New hot code stays in the interpreter and is slow'], 3, 'Raise ReservedCodeCacheSize or find out who generates so much code.'],
  ['o', `interface Shape { int area(); }
record Sq(int s) implements Shape { public int area() { return s * s; } }
record Re(int a, int b) implements Shape { public int area() { return a * b; } }
public class Main {
    static long sum(Shape[] a) { long t = 0; for (Shape s : a) t += s.area(); return t; }
    public static void main(String[] args) {
        Shape[] one = new Shape[100], two = new Shape[100];
        for (int i = 0; i < 100; i++) { one[i] = new Sq(2); two[i] = i % 2 == 0 ? new Sq(1) : new Re(2, 3); }
        long r = 0;
        for (int i = 0; i < 20_000; i++) r = sum(one);
        System.out.println(r + " " + sum(two));
    }
}`, ['400 400', '400 350', '400 100', 'ClassCastException'], 1, '50 · 1 + 50 · 6 = 350. A failed bet of C2 never changes the result.'],
  ['o', `static int calls = 0;
static int next() { return ++calls; }
int x = 0;
for (int i = 0; i < 100_000; i++) next();
System.out.println(calls + " " + x);`, ['0 0', '100000 100000', '100000 0', 'depends on the JIT'], 2, 'The result is unused, but the side effect on the field must remain.'],
  ['o', `static int f(int n) { int r = 0; for (int i = 0; i < n; i++) r += i; return r; }
System.out.println(f(100_000));`, ['4999950000', '0', '-1', '704982704'], 3, 'int overflow: 4 999 950 000 mod 2^32. The JIT keeps the exact semantics of Java.'],
  ['o', `int hits = 0;
String s = null;
for (int i = 0; i < 50_000; i++) {
    try { s.length(); } catch (NullPointerException e) { hits++; }
}
System.out.println(hits);`, ['50000', '1', '0', 'the program ends with an exception'], 0, 'Each one is thrown and caught, with or without a stack trace.'],
  ['o', `static int depth = 0;
static boolean a() { depth++; return false; }
static boolean b() { depth += 10; return true; }
boolean r = false;
for (int i = 0; i < 20_000; i++) { depth = 0; r = a() && b(); }
System.out.println(r + " " + depth);`, ['false 11', 'true 11', 'false 1', 'false 0'], 2, 'After false, && does not evaluate the right side. Compiled code keeps to that.'],
  ['o', `class Base { String name() { return "base"; } }
public class Main {
    static String call(Base b) { return b.name(); }
    public static void main(String[] args) {
        Base x = new Base();
        for (int i = 0; i < 30_000; i++) call(x);
        Base y = new Base() { String name() { return "sub"; } };
        System.out.println(call(x) + " " + call(y));
    }
}`, ['base base', 'base sub', 'sub sub', 'AbstractMethodError'], 1, 'The subclass appears after the translation; the JVM deoptimizes and then calls correctly.'],
  ['o', `double d = 0;
for (int i = 0; i < 10; i++) d += 0.1;
System.out.println(d == 1.0);
System.out.println(0.1f + 0.2f == 0.3f);`, ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'], 3, 'Floating point remains exact IEEE 754 in every tier; strict everywhere since 17.'],
  ['o', `int[] a = {1, 2, 3};
int sum = 0;
try {
    for (int i = 0; i <= a.length; i++) sum += a[i];
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println(sum + " " + e.getMessage());
}`, ['6 Index 3 out of bounds for length 3', '0 Index 3 out of bounds for length 3', '6 3', '6 null'], 0, 'Range checks may be moved, but the visible order must stay the same.'],
  ['o', `static final boolean DEBUG = false;
static int n = 0;
static boolean log() { n++; return true; }
for (int i = 0; i < 10; i++) {
    if (DEBUG && log()) n += 100;
    if (log() && DEBUG) n += 100;
}
System.out.println(n);`, ['0', '20', '10', '1010'], 2, 'In the second if, log() comes first and its side effect remains.'],
  ['o', `String name = java.lang.management.ManagementFactory.getRuntimeMXBean().getVmName();
System.out.println(name.contains("VM"));
System.out.println(System.getProperty("java.vm.info") != null);`, ['false\ntrue', 'true\ntrue', 'true\nfalse', 'false\nfalse'], 1, 'E.g. “OpenJDK 64-Bit Server VM” and “mixed mode, sharing”: interpreter plus JIT.'],
  ['o', `static int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
long sum = 0;
for (int i = 0; i < 20; i++) sum += fib(i % 10);
System.out.println(sum);`, ['88', '110', '34', '176'], 3, 'fib(0..9) adds up to 88, twice makes 176.'],
  ['o', `StringBuilder order = new StringBuilder();
int i = 1;
int r = i++ + ++i * i--;
order.append(r).append(' ').append(i);
System.out.println(order);`, ['10 2', '9 2', '10 3', '7 2'], 0, '1 + 3 · 3 = 10, then i = 2. Java fixes the order of evaluation, and no JIT changes it.'],
  ['t', 'Explain what happens from the first call of a method until it runs at peak speed.', 'At first the interpreter executes the bytecode, instruction by instruction, and counts calls and loop iterations. After about 200 calls (or correspondingly many loop iterations) C1 translates the method at tier 3: machine code that still collects a profile, i.e. which branches are taken and which classes occur at each call.\nAfter some 5000 calls C2 takes this profile and builds the tier 4 version: with inlining, escape analysis, removed checks and vector instructions, and with assumptions from the profile. Both compile in background threads, the application meanwhile continues with the old version. If an assumption later fails, the JVM goes back to the interpreter and the cycle starts again.'],
  ['t', 'Why is the first minute after a deployment slow, and what can you do about it?', 'After the start, classes are loaded and initialized, the code runs in the interpreter, and the compiler threads need CPU at the same time as the requests. In addition connection pools and caches are empty. In a container with half a CPU all this takes particularly long.\nMeasures: send typical warm-up requests before the readiness probe becomes green, shift the traffic slowly, give enough CPU at the start, use an AOT/CDS cache for classes and, since Java 25, profiles. If an immediate start is a must (functions), a native image or CRaC is an option. Not helpful: -Xcomp, since the code is built without a profile.'],
  ['t', 'What is inlining and why does it matter so much?', 'Inlining replaces the call of a method by its body. The saved call is only a few nanoseconds; the actual gain is that the compiler can then look at a larger piece: constants are calculated, double checks fall away, objects that do not escape are broken up, loops without calls can be vectorized.\nC2 inlines methods up to 35 bytes of bytecode nearly always, hot ones up to 325 bytes. For this reason small, clear methods are also good for performance in Java. Huge methods are bad: they are not inlined, and above 8000 bytes they are not compiled at all.'],
  ['t', 'What is deoptimization? Give an example.', 'C2 makes assumptions from the profile, e.g. that at `shape.area()` only `Square` occurs. It inlines the method of Square and puts a cheap check in front. When a `Circle` arrives for the first time, the check triggers an uncommon trap: the JVM rebuilds the interpreter’s frame and continues there, with a correct result.\nThe compiled version is marked “made not entrant”, the method is profiled again and retranslated for both classes. This is normal and happens often during the warm-up. It becomes noticeable only if a method oscillates permanently, or if the load changes suddenly after hours.'],
  ['t', 'What do monomorphic, bimorphic and megamorphic mean, and when should you care?', 'The terms describe how many receiver classes have been seen at one call site. With one class C2 inlines its method behind a check, with two it inlines both with an if. With three or more it normally makes a real call through the vtable or itable, and then the optimizations based on inlining are missing as well.\nThe number of implementations in the project does not matter, only what comes by at this very place. In business code the difference disappears behind database and network. It matters in the innermost loops of libraries, parsers or simulations; there it can make a factor of two or three.'],
  ['t', 'An exception appears in the log without a stack trace. How do you find the place?', 'If the same implicit exception (NullPointerException, ArrayIndexOutOfBounds, ArithmeticException, ClassCastException …) is thrown very often from compiled code, C2 uses a prepared object without stack trace and message. This is faster, but unpleasant for the search.\nThe first occurrences had a trace: search the log backwards to the first one after the start. If it has been rotated away, start an instance with -XX:-OmitStackTraceInFastThrow. And independently of this: an exception that flies thousands of times is a bug or a misuse as control flow and should be fixed.'],
  ['t', 'Why does it bring little to write `i >> 1` instead of `i / 2` or to mark everything `final`?', 'Replacing arithmetic, pulling things out of loops and unrolling are standard tricks of C2; it applies them by itself, knows the CPU, and even handles the special case of negative numbers (`-3 / 2` is -1, `-3 >> 1` is -2, so the “optimization” by hand is even wrong).\n`final` on methods helps hardly at all, since the JVM knows all loaded subclasses and sees that there is no override. What does help: better algorithms, less allocation, small methods, data that lie together in memory. And first of all a measurement which shows where the time goes.'],
  ['t', 'How do you read a line of -XX:+PrintCompilation?', 'Example: `85 19 % 4 Shapes::loop @ 4 (25 bytes)`. 85 milliseconds after the start, compilation number 19, `%` for on-stack replacement, tier 4 (C2), the method, with OSR the bytecode position of the loop, and the size of the method in bytes of bytecode.\nFurther marks: `!` exception handler, `s` synchronized, `n` native wrapper, `b` blocking. “made not entrant” at the end means that this version is no longer entered: often because a better tier exists, sometimes because an assumption failed (“uncommon trap”). For inlining decisions add -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining.'],
  ['t', 'Can Java be faster than C++? Argue soberly.', 'In some places, yes. The JIT knows the actual profile and the actual CPU: it can inline virtual calls which a compiler in advance must leave as they are, drop branches never taken, and use AVX-512 if available. Allocation by moving a pointer is also cheaper than a malloc.\nOn the other hand there are the warm-up, memory for headers and references, range checks and garbage collection, and less control over the memory layout. In peak speed typical server code is often at a similar level; C++ wins with tight memory, short run times and data-intensive kernels. The benchmark decides, not the belief.'],
  ['t', 'When would you use -XX:TieredStopAtLevel=1, and what do you pay for it?', 'It limits the JVM to C1 without a profile. The start is quicker and less CPU and memory is needed for compiling, since C2 never runs. This suits command line tools, build steps, tests and functions that live for seconds; IDEs use it when starting development servers.\nThe price is the peak speed: depending on the code about a half to a third of C2. For a service that runs for days it is therefore the wrong choice, even if the first graph after the start looks better. Measure over the real lifetime of the process.'],
  ['c', 'Call site statistics', 'Write `class Site` which records the classes at a call site as the profile does: `void see(Object o)` and `String kind()` → `"none"`, `"monomorphic"`, `"bimorphic"` or `"megamorphic"` (3 or more classes). `null` is ignored.', `class Site {
    void see(Object o) { }
    String kind() { return "none"; }
}`, `Site s = new Site();
checkEq("none", s.kind(), "nothing seen");
s.see(null);
checkEq("none", s.kind(), "null is ignored");
s.see("a"); s.see("b");
checkEq("monomorphic", s.kind(), "one class, two objects");
s.see(1);
checkEq("bimorphic", s.kind(), "two classes");
s.see("c"); s.see(2);
checkEq("bimorphic", s.kind(), "still two");
s.see(2L);
checkEq("megamorphic", s.kind(), "three");
s.see(2.0);
checkEq("megamorphic", s.kind(), "four");`, `class Site {
    private final java.util.Set<Class<?>> seen = new java.util.HashSet<>();
    void see(Object o) { if (o != null) seen.add(o.getClass()); }
    String kind() {
        return switch (seen.size()) {
            case 0 -> "none";
            case 1 -> "monomorphic";
            case 2 -> "bimorphic";
            default -> "megamorphic";
        };
    }
}`],
  ['c', 'Tiers by counter', 'Write `class Tiers` with `int call()`: counts the call and returns the tier **in which this call runs**. Calls 1–200 run in tier 0, calls 201–5200 in tier 3, from call 5201 on in tier 4. `void deoptimize()` goes back to tier 0 and starts counting again.', `class Tiers {
    int call() { return 0; }
    void deoptimize() { }
}`, `Tiers t = new Tiers();
for (int i = 1; i < 200; i++) t.call();
checkEq(0, t.call(), "call 200");
checkEq(3, t.call(), "call 201");
for (int i = 202; i < 5200; i++) t.call();
checkEq(3, t.call(), "call 5200");
checkEq(4, t.call(), "call 5201");
checkEq(4, t.call(), "stays");
t.deoptimize();
checkEq(0, t.call(), "after the deoptimization");
for (int i = 2; i <= 200; i++) t.call();
checkEq(3, t.call(), "hot again");`, `class Tiers {
    private int calls;
    int call() {
        calls++;
        return calls <= 200 ? 0 : calls <= 5200 ? 3 : 4;
    }
    void deoptimize() { calls = 0; }
}`],
  ['c', 'Reading the compilation log', 'Write `class CompLog` with `static Map<String, Integer> tiers(List<String> lines)`: for each method the **highest tier** whose version is still valid. A line looks like `  79   16 %     3       J::loop @ 4 (25 bytes)`; the marks are optional. If the line contains `made not entrant`, the version with this **id** is no longer valid. Methods without a valid version are missing. The result is sorted by name.', `import java.util.*;

class CompLog {
    static Map<String, Integer> tiers(List<String> lines) {
        return new TreeMap<>();
    }
}`, `checkEq("{}", CompLog.tiers(List.of()).toString(), "empty");
checkEq("{A::f=3}", CompLog.tiers(List.of("  77   14       3       A::f (4 bytes)")).toString(), "one line");
checkEq("{A::f=4}", CompLog.tiers(List.of(
    "  77   14       3       A::f (4 bytes)",
    "  78   15       4       A::f (4 bytes)",
    "  79   14       3       A::f (4 bytes)   made not entrant: not used")).toString(), "replaced");
checkEq("{A::f=3}", CompLog.tiers(List.of(
    "  78   15       4       A::f (4 bytes)",
    "  90   15       4       A::f (4 bytes)   made not entrant: uncommon trap",
    "  95   20       3       A::f (4 bytes)")).toString(), "deoptimized, C1 again");
checkEq("{J::loop=4, J::main=3}", CompLog.tiers(List.of(
    "  79   16 %     3       J::loop @ 4 (25 bytes)",
    "  80   18 %     4       J::loop @ 4 (25 bytes)",
    "  85   16 %     3       J::loop @ 4 (25 bytes)   made not entrant: OSR invalidation of lower level",
    " 322   35 % !   3       J::main @ 141 (224 bytes)")).toString(), "OSR and marks");
checkEq("{}", CompLog.tiers(List.of(
    " 1 2 ! 4 X::y (9 bytes)", " 3 2 ! 4 X::y (9 bytes)   made not entrant")).toString(), "nothing left");`, `import java.util.*;
import java.util.regex.*;

class CompLog {
    private static final Pattern LINE = Pattern.compile("\\\\s*\\\\d+\\\\s+(\\\\d+)\\\\s+(?:[%!snb]\\\\s*)*([1-4])\\\\s+(\\\\S+::\\\\S+).*");
    static Map<String, Integer> tiers(List<String> lines) {
        record Version(String method, int tier) {}
        Map<Integer, Version> valid = new HashMap<>();
        for (String line : lines) {
            Matcher m = LINE.matcher(line);
            if (!m.matches()) continue;
            int id = Integer.parseInt(m.group(1));
            if (line.contains("made not entrant")) valid.remove(id);
            else valid.put(id, new Version(m.group(3), Integer.parseInt(m.group(2))));
        }
        Map<String, Integer> best = new TreeMap<>();
        for (Version v : valid.values()) best.merge(v.method(), v.tier(), Math::max);
        return best;
    }
}`],
],
'jmh-benchmarking': [
  ['m', 'What does JMH stand for?', ['Java Memory Handler', 'Java Microbenchmark Harness', 'Just Measure Here', 'JVM Monitoring Hub'], 1, 'From the developers of OpenJDK.'],
  ['m', 'Why can the JIT remove the work of a benchmark?', ['The result is unused and there are no side effects', 'The method is too long', 'The heap is full', 'The method is public'], 0, 'Dead code elimination.'],
  ['m', 'Which is the simplest way to keep a result alive in JMH?', ['Print it', 'Store it in a local variable', 'Return it from the benchmark method', 'Make the method final'], 2, 'JMH passes returned values to a Blackhole.'],
  ['m', 'What is a `Blackhole` for?', ['Deleting temp files', 'Collecting garbage', 'Suppressing output', 'Consuming several results so that the JIT must calculate them'], 3, 'Use consume(value).'],
  ['m', 'Why should inputs be in non-final fields of a `@State` object?', ['Because annotations need fields', 'So that the compiler cannot calculate the result in advance', 'To save memory', 'So that they are thread-safe'], 1, 'Constants are folded.'],
  ['m', 'What does `@Fork(3)` do?', ['Runs the benchmark in three fresh JVMs one after the other', 'Uses three threads', 'Uses a ForkJoinPool', 'Repeats each call three times'], 0, 'This separates the profiles and shows the spread between JVMs.'],
  ['m', 'What happens to the results of the warm-up iterations?', ['They count double', 'They form the error', 'They are discarded', 'They are averaged with the rest'], 2, 'They only bring the code to its final tier.'],
  ['m', 'Which annotation repeats a benchmark for several sizes?', ['@Setup', '@Size', '@Repeat', '@Param'], 3, 'The winner often depends on the size.'],
  ['m', '`12.4 ± 0.6` and `12.9 ± 0.8 ns/op`: what follows?', ['The first one is 4 % faster', 'No difference has been shown', 'The second one is faster', 'The measurement is invalid'], 1, 'The intervals overlap.'],
  ['m', 'What does `-prof gc` report per call?', ['Allocated bytes', 'Length of the pauses', 'CPU cycles', 'Cache misses'], 0, 'gc.alloc.rate.norm in B/op.'],
  ['m', 'Which state scope do you need to measure contention on a shared map?', ['Scope.Thread', 'Scope.Method', 'Scope.Benchmark', 'Scope.Fork'], 2, 'All threads share one object.'],
  ['m', 'Why is `Level.Invocation` dangerous for very short methods?', ['It is deprecated', 'It shares the state', 'It switches off the JIT', 'The time checks around each call distort the result'], 3, 'It suits work from about a millisecond.'],
  ['m', 'Which clock is meant for measuring durations?', ['System.currentTimeMillis()', 'System.nanoTime()', 'LocalDateTime.now()', 'new Date()'], 1, 'It is monotonic; the wall clock can jump.'],
  ['m', 'You measure A, then B in the same JVM. What may falsify B?', ['The profile left behind by A', 'The name of the class', 'The order of the imports', 'The size of the jar'], 0, 'Shared call sites become megamorphic, for example.'],
  ['m', 'Why should you not write a loop of your own in the benchmark method?', ['It does not compile', 'JMH forbids it', 'The compiler optimizes across the iterations', 'It needs more heap'], 2, 'Unrolling and vectorizing make the single operation look cheap.'],
  ['m', 'Which mode delivers percentiles?', ['Throughput', 'AverageTime', 'SingleShotTime', 'SampleTime'], 3, 'It takes samples of single calls.'],
  ['m', 'What is `SingleShotTime` good for?', ['The most exact result', 'Measuring the cold start of a piece of code', 'Multi-threading', 'Memory'], 1, 'It measures a single call, without warm-up if you wish.'],
  ['m', 'Which tool answers whether your service can handle 500 requests per second?', ['A load test with Gatling or k6', 'JMH', 'javap', '-prof gc'], 0, 'JMH only measures small pieces.'],
  ['m', 'What should happen before you write a microbenchmark for production code?', ['Nothing', 'Make all methods final', 'A profiler should show that the place is hot', 'Switch off the garbage collector'], 2, 'Otherwise you optimize what does not matter.'],
  ['m', 'Why is sorted input data unfair to reality in a branch-heavy loop?', ['Sorting costs time', 'The JIT refuses to work', 'The array is larger', 'The CPU predicts the branches nearly perfectly'], 3, 'With random data mispredictions cost 10 to 20 cycles each.'],
  ['o', `long a = System.nanoTime();
long b = System.nanoTime();
System.out.println(b - a >= 0);
System.out.println(a == System.currentTimeMillis());`, ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'], 1, 'nanoTime never runs backwards, but its zero point is arbitrary: no date.'],
  ['o', `static double work(int i) { return Math.sqrt(i); }
double sum = 0;
for (int i = 0; i < 5; i++) sum += work(i * i);
System.out.println(sum);`, ['10', '30.0', '10.0', '0.0'], 2, '0 + 1 + 2 + 3 + 4 as a double.'],
  ['o', `double[] t = {10, 12, 11, 50, 12};
double mean = Arrays.stream(t).average().orElse(0);
double[] s = t.clone(); Arrays.sort(s);
System.out.println(mean + " " + s[s.length / 2]);`, ['19.0 12.0', '19.0 11.0', '12.0 19.0', '19 12'], 0, 'One outlier pulls the mean, hardly the median.'],
  ['o', `int n = 4;
long copied = 0;
String s = "";
for (int i = 0; i < n; i++) { copied += s.length(); s += "x"; }
System.out.println(copied + " " + s.length());`, ['4 4', '10 4', '3 4', '6 4'], 3, '0 + 1 + 2 + 3 characters copied: n(n−1)/2, so quadratic.'],
  ['o', `class Counter { int calls; String plus(int i) { calls++; return "id=" + i; } }
public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        String last = "";
        for (int i = 0; i < 1000; i++) last = c.plus(i);
        System.out.println(last + " " + c.calls);
    }
}`, ['id=1000 1000', 'id=999 999', 'id=999 1000', 'id=1000 999'], 2, 'i runs from 0 to 999, 1000 calls.'],
  ['o', `long ns = 1_500_000;
System.out.println(java.util.concurrent.TimeUnit.NANOSECONDS.toMillis(ns));
System.out.println(ns / 1e6);`, ['1.5\n1.5', '1\n1.5', '2\n1.5', '1\n1'], 1, 'toMillis cuts off; for small times calculate with doubles.'],
  ['o', `double a = 12.4, ea = 0.6, b = 12.9, eb = 0.8;
boolean different = a + ea < b - eb || b + eb < a - ea;
System.out.println(different);`, ['true', '0.5', 'NaN', 'false'], 3, '13.0 against 12.1: the intervals overlap.'],
  ['o', `int calls = 100;
double savedNs = 13;
System.out.println(calls * savedNs / 1000 + " µs of 20000 µs");`, ['1.3 µs of 20000 µs', '1300.0 µs of 20000 µs', '1 µs of 20000 µs', '13.0 µs of 20000 µs'], 0, 'The gain per request is one part in 15 000.'],
  ['o', `int[] data = {3, 1, 2};
static int sortAndSum(int[] a) { Arrays.sort(a); return a[0]; }
int first = sortAndSum(data.clone());
System.out.println(first + " " + Arrays.toString(data));
sortAndSum(data);
System.out.println(Arrays.toString(data));`, ['1 [1, 2, 3]\n[1, 2, 3]', '3 [3, 1, 2]\n[1, 2, 3]', '1 [3, 1, 2]\n[1, 2, 3]', '1 [3, 1, 2]\n[3, 1, 2]'], 2, 'Without the copy, every benchmark call after the first one sorts sorted data.'],
  ['o', `System.out.println(String.format("%.2f", 1234.5678).length());
System.out.println(Math.round(2.5) + " " + Math.round(-2.5));`, ['7\n3 -2', '7\n3 -3', '9\n2 -2', '8\n3 -2'], 0, '“1234.57” (or with a comma) has seven characters; round goes up at .5.'],
  ['o', `long ops = 250_000_000L, nanos = 1_000_000_000L;
System.out.println((double) nanos / ops + " ns/op");
System.out.println(ops / (nanos / 1_000_000) + " ops/ms");`, ['0.25 ns/op\n250 ops/ms', '4.0 ns/op\n250000 ops/ms', '4 ns/op\n250 ops/ms', '4.0 ns/op\n250 ops/ms'], 1, 'Average time and throughput are the two sides of the same result.'],
  ['o', `StringBuilder sb = new StringBuilder();
System.out.print(sb.capacity() + " ");
sb.append("x".repeat(17));
System.out.println(sb.capacity());`, ['0 17', '16 17', '16 32', '16 34'], 3, '16 at first, then 2 · 16 + 2. Such enlargements are visible in B/op.'],
  ['t', 'Why is `System.nanoTime()` around a loop in `main` not a reliable benchmark?', 'During the measurement the program changes: first the interpreter runs, then C1, then C2, perhaps with a deoptimization in between. The average mixes all these. If the result is not used, C2 may remove the work altogether; constant inputs are calculated in advance; the loop is unrolled.\nMoreover, variants measured one after the other in the same JVM influence each other through the shared profile, through the heap and the garbage collector, so the order decides. And a single run shows no spread. JMH solves these points with forks, warm-up, Blackhole, state objects and statistics.'],
  ['t', 'Explain dead code elimination and constant folding in benchmarks, with remedies.', 'Dead code: if the result of a calculation is never used and it has no side effects, the JIT drops it. The benchmark then shows fractions of a nanosecond. Remedy: return the result from the @Benchmark method, or give several of them to a Blackhole.\nConstant folding: if all inputs are known, the JIT calculates the result at compile time and only loads a constant. This also concerns static final fields. Remedy: take the inputs from non-final fields of a @State object, preferably several different, realistic values, so that branches and caches are not better off than in production.'],
  ['t', 'Which JMH annotations do you need at least, and what do they do?', '`@Benchmark` marks the method to be measured. `@State(Scope.Thread)` marks the class that holds the data; `@Setup` prepares them outside the time measured; `@Param` repeats everything with different sizes. `@BenchmarkMode` and `@OutputTimeUnit` determine what is reported, for example average time in nanoseconds.\n`@Fork` starts fresh JVMs so that nothing is left over from other benchmarks; `@Warmup` and `@Measurement` determine the iterations to be discarded and counted. The annotation processor generates the measuring loop from this; you run the jar in a terminal, ideally with `-prof gc`.'],
  ['t', 'How do you interpret `Score 12.4, Error 0.6, Units ns/op`?', 'One call needs 12.4 nanoseconds on average, and the 99.9 % confidence interval goes from 11.8 to 13.0. A second variant with 12.9 ± 0.8 overlaps with that: a difference has not been shown. More forks or a quieter machine may make the interval smaller.\nThen comes the relevance: how often is the method called per request or per day? With 100 calls per request a gain of 10 ns is one microsecond, which nobody notices. And the result holds for this machine, this JDK, this data; for the decision the allocation per call (B/op) is often more meaningful than the time.'],
  ['t', 'What would you do if a team member claims that streams are too slow and wants to rewrite all of them?', 'First ask where the claim comes from. A profiler under realistic load shows whether any of the streams appear at all; in most services the time goes into database, network and JSON. If one place is indeed hot, compare exactly this with JMH: with real sizes, loop against stream, time and bytes per call.\nTypically the loop wins clearly for small collections and trivial operations, and the difference disappears with real work per element or a primitive stream. Then you change this one place and leave the others, whose readability is worth more. A general rewrite costs weeks, brings bugs, and nobody feels the gain.'],
  ['t', 'How do micro-benchmark, profiler and load test work together?', 'The load test (Gatling, k6) or the production monitoring shows whether there is a problem at all: p99 too high, throughput too low. The profiler, for instance JFR or the async-profiler under this load, shows where CPU time or allocations arise.\nOnly for a small, hot piece with several possible solutions is JMH worthwhile: it compares the variants under controlled conditions. Finally the load test must confirm that the gain also arrives in the whole system. Those who start at the bottom optimize methods which make up 0.1 % of the time.'],
  ['t', 'Why does `@Fork(0)` or a run from the IDE lead to questionable results?', 'With `@Fork(0)` the benchmarks run in the JVM of the launcher, one after the other. The profile of the first determines how the second is compiled; e.g. an interface call which had been monomorphic becomes megamorphic. The order of the methods thus influences the winner, and the heap is already partly filled.\nIn the IDE there are additional options, perhaps a debugger or coverage agent, and the IDE itself needs CPU. So: build the jar, close everything else, plug the notebook in, start in the terminal, at least two forks. `@Fork(0)` is only for debugging the benchmark.'],
  ['t', 'How do you measure memory consumption per call, and why is this number so robust?', 'With JMH through `-prof gc` and the line `gc.alloc.rate.norm` in bytes per operation. Without JMH, HotSpot offers `com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes()`: read before and after many calls and divide the difference.\nThe number is counted, not timed: clock frequency, other processes and the pauses of the garbage collector do not change it. Only the JIT has an influence, through escape analysis, so warm up here as well. It is relevant since each byte allocated brings the next young collection closer, and thereby affects the latencies of the whole service.'],
  ['t', 'Is `+` for strings slower than `StringBuilder`? Give a differentiated answer.', 'Within one expression, no. Until Java 8 javac translated `a + b + c` into a StringBuilder anyway; since Java 9 invokedynamic produces tailor-made code that calculates the length first and copies only once. Writing a builder by hand is there longer and no faster.\nIn a loop `s += x` creates a new string in each round and copies everything so far: the effort is quadratic. With 10 000 pieces a single builder outside the loop is faster by a factor of hundreds. `String.format` is another matter: it parses its pattern each time and is 10 to 30 times slower, which plays no role outside hot code.'],
  ['t', 'What has to be considered for the test data of a benchmark?', 'They must correspond to reality in size, order and variety. With five elements a linear search beats a HashMap, with 50 000 not; hence @Param with several sizes. Data larger than the cache behave quite differently from data in the L1 cache.\nSorted or constant data allow the CPU to predict branches nearly perfectly, and data of only one class keep a call monomorphic. Both make the benchmark look better than production. And if the method changes its input, such as sorting in place, each call needs a fresh copy, whose cost is measured separately as a baseline.'],
  ['c', 'Median and spread', 'Write `class Stats` with `static double median(double[] v)` (mean of the two middle values for an even number) and `static double spread(double[] v)` = (max − min) / median. The input must **not** be changed; an empty array → `IllegalArgumentException`.', `class Stats {
    static double median(double[] v) {
        java.util.Arrays.sort(v);
        return v[v.length / 2];
    }
    static double spread(double[] v) { return 0; }
}`, `double[] a = {50, 10, 12, 11, 12};
checkEq(12.0, Stats.median(a), "odd");
check(a[0] == 50, "input unchanged");
checkEq(11.5, Stats.median(new double[]{12, 10, 11, 50}), "even");
checkEq(7.0, Stats.median(new double[]{7}), "one value");
checkEq(40 / 12.0, Stats.spread(a), "spread");
checkEq(0.0, Stats.spread(new double[]{3, 3}), "no spread");
try { Stats.median(new double[0]); check(false, "empty must throw"); } catch (IllegalArgumentException e) { check(true, "ok"); }`, `class Stats {
    static double median(double[] v) {
        if (v.length == 0) throw new IllegalArgumentException("no values");
        double[] s = v.clone();
        java.util.Arrays.sort(s);
        int m = s.length / 2;
        return s.length % 2 == 1 ? s[m] : (s[m - 1] + s[m]) / 2;
    }
    static double spread(double[] v) {
        double med = median(v), min = v[0], max = v[0];
        for (double x : v) { min = Math.min(min, x); max = Math.max(max, x); }
        return (max - min) / med;
    }
}`],
  ['c', 'A small harness', 'Write `class Bench` with `static int run(java.util.function.IntSupplier work, int warmup, int measured, java.util.List<Integer> results)`: calls `work` first `warmup` times (results discarded), then `measured` times, adding each result to `results`. Returns the **sum of all** results including the warm-up, so that nothing is dead code. Negative counts → `IllegalArgumentException`.', `class Bench {
    static int run(java.util.function.IntSupplier work, int warmup, int measured, java.util.List<Integer> results) {
        for (int i = 0; i < measured; i++) results.add(work.getAsInt());
        return 0;
    }
}`, `int[] n = {0};
List<Integer> r = new ArrayList<>();
checkEq(15, Bench.run(() -> ++n[0], 2, 3, r), "sum of everything");
checkEq(List.of(3, 4, 5), r, "only the measured ones");
checkEq(5, n[0], "number of calls");
r.clear();
checkEq(0, Bench.run(() -> 1, 0, 0, r), "nothing to do");
check(r.isEmpty(), "no results");
boolean thrown = false;
try { Bench.run(() -> { n[0] = -1; return 1; }, 1, -1, r); } catch (IllegalArgumentException e) { thrown = true; }
check(thrown, "negative count");
checkEq(5, n[0], "check before the first call");`, `class Bench {
    static int run(java.util.function.IntSupplier work, int warmup, int measured, java.util.List<Integer> results) {
        if (warmup < 0 || measured < 0) throw new IllegalArgumentException("negative count");
        int sum = 0;
        for (int i = 0; i < warmup; i++) sum += work.getAsInt();
        for (int i = 0; i < measured; i++) {
            int v = work.getAsInt();
            sum += v;
            results.add(v);
        }
        return sum;
    }
}`],
  ['c', 'Comparing JMH results', 'Write `class Verdict` with `static String of(String a, String b)`. Each line looks like `plus  avgt  10  8.9 ± 0.2  ns/op` (name first, `score ± error` somewhere). Returns `"plus is faster"` (name of the smaller score) if the intervals do **not** overlap, otherwise `"no difference shown"`. Touching intervals count as overlapping.', `class Verdict {
    static String of(String a, String b) { return "no difference shown"; }
}`, `checkEq("plus is faster", Verdict.of("plus  avgt  10  8.9 ± 0.2  ns/op", "format  avgt  10  172.4 ± 5.1  ns/op"), "clear");
checkEq("plus is faster", Verdict.of("format avgt 10 172.4 ± 5.1 ns/op", "plus avgt 10 8.9 ± 0.2 ns/op"), "other order");
checkEq("no difference shown", Verdict.of("a avgt 10 12.4 ± 0.6 ns/op", "b avgt 10 12.9 ± 0.8 ns/op"), "overlap");
checkEq("no difference shown", Verdict.of("a avgt 10 10 ± 1 ns/op", "b avgt 10 12 ± 1 ns/op"), "touching");
checkEq("b is faster", Verdict.of("a avgt 10 20 ± 1 ns/op", "b avgt 10 12 ± 2 ns/op"), "whole numbers");`, `class Verdict {
    record Row(String name, double score, double error) {
        static Row parse(String line) {
            String[] w = line.trim().split("\\\\s+");
            for (int i = 1; i < w.length - 1; i++)
                if (w[i].equals("±")) return new Row(w[0], Double.parseDouble(w[i - 1]), Double.parseDouble(w[i + 1]));
            throw new IllegalArgumentException(line);
        }
    }
    static String of(String a, String b) {
        Row x = Row.parse(a), y = Row.parse(b);
        Row fast = x.score() <= y.score() ? x : y, slow = fast == x ? y : x;
        return fast.score() + fast.error() < slow.score() - slow.error() ? fast.name() + " is faster" : "no difference shown";
    }
}`],
],
'jfr-jmc-profiling': [
  ['m', 'What is JFR?', ['A separate commercial server', 'An event recorder built into the JVM', 'A heap dump viewer', 'A load testing tool'], 1, 'Free since Java 11.'],
  ['m', 'How high is the overhead of JFR with the `default` settings?', ['About 1 % or less', 'About 20 %', 'A factor of two', 'Exactly zero'], 0, 'Therefore it can run permanently in production.'],
  ['m', 'How does a sampling profiler work?', ['It counts every call', 'It changes the source code', 'It takes stacks at intervals and counts them', 'It reads the log'], 2, 'The share of samples corresponds to the share of time.'],
  ['m', 'Why do instrumenting profilers distort the result?', ['They need the source code', 'They stop the garbage collector', 'They only see C code', 'Measuring small methods costs more than the methods themselves and prevents inlining'], 3, 'So small methods seem expensive.'],
  ['m', 'What is safepoint bias?', ['A GC setting', 'Samples hit only certain places, and the wrong method is blamed', 'A security gap in JMX', 'An error in the clock'], 1, 'async-profiler and JFR avoid it.'],
  ['m', 'What does the x axis of a flame graph show?', ['The share of the samples, sorted alphabetically', 'The course of time', 'The number of threads', 'The size of the heap'], 0, 'Left and right do not mean earlier and later.'],
  ['m', 'Where do you look first in a flame graph?', ['At the highest tower', 'At the box on the far left', 'At wide plateaus at the top', 'At the red boxes'], 2, 'There the CPU time is really consumed.'],
  ['m', 'A request is slow, the CPU idle. Which async-profiler option?', ['-e cpu', '-e alloc', '-e itimer', '-e wall'], 3, 'Wall clock includes waiting.'],
  ['m', 'Which command lists the running Java processes?', ['jps -kill', 'jcmd without arguments', 'javap', 'jfr summary'], 1, 'Afterwards jcmd <pid> help shows the commands.'],
  ['m', 'How do you start a 60-second recording in a running process?', ['jcmd <pid> JFR.start duration=60s filename=r.jfr', 'java -jar r.jfr', 'jfr record <pid>', 'jstack -r <pid>'], 0, 'No restart necessary.'],
  ['m', 'What does `maxage=6h` mean for a permanent recording?', ['It ends after six hours', 'It starts after six hours', 'Data older than six hours may be discarded', 'A file is written every six hours'], 2, 'So the size stays limited.'],
  ['m', 'Which jcmd command stops the application for a noticeable time?', ['VM.flags', 'JFR.dump', 'VM.uptime', 'GC.heap_dump'], 3, 'With large heaps for many seconds.'],
  ['m', 'What do you extend for an event of your own?', ['java.util.EventObject', 'jdk.jfr.Event', 'jdk.jfr.Recording', 'Thread'], 1, 'Then begin(), fields, commit().'],
  ['m', 'What does an own JFR event cost when no recording is running?', ['Next to nothing', 'A file access', 'A stack trace', 'A lock'], 0, 'The JIT removes the code.'],
  ['m', 'What is `RecordingStream` for?', ['Reading videos', 'Compressing .jfr files', 'Processing events live in the program', 'Sending logs'], 2, 'Available since Java 14, in jdk.jfr.consumer.'],
  ['m', 'Which program opens .jfr files graphically with automatic analysis?', ['JConsole', 'jhsdb', 'JMeter', 'JDK Mission Control'], 3, 'A separate download.'],
  ['m', 'Why can a .jfr file be confidential?', ['It contains the source code', 'It may contain system properties, environment variables and paths', 'It contains the whole heap', 'It is not'], 1, 'jfr scrub can remove events.'],
  ['m', 'Which JFR event shows waiting for a `synchronized` lock?', ['jdk.JavaMonitorEnter', 'jdk.ExecutionSample', 'jdk.CPULoad', 'jdk.ClassLoad'], 0, 'ThreadPark shows waiting for locks from java.util.concurrent.'],
  ['m', 'What is dangerous about an open JMX port without authentication?', ['It slows down the GC', 'It shows the source code', 'An attacker can execute code through it', 'Nothing'], 2, 'MBeans can load things and change settings.'],
  ['m', 'What do you do after changing the hot place?', ['Switch off the profiler for ever', 'Change the next thing straight away', 'Increase the heap', 'Measure again under the same load'], 3, 'Otherwise there is no proof.'],
  ['o', `Map<String, Integer> samples = new TreeMap<>();
for (String s : "parse parse sort parse io parse sort parse".split(" ")) samples.merge(s, 1, Integer::sum);
samples.forEach((k, v) -> System.out.print(k + "=" + v * 100 / 8 + "% "));`, ['io=12% parse=62% sort=25% ', 'parse=62% sort=25% io=12% ', 'io=1% parse=5% sort=2% ', 'io=13% parse=63% sort=25% '], 0, '1, 5 and 2 of 8 samples; integer division cuts off, the TreeMap sorts.'],
  ['o', `static String inner() { return new Throwable().getStackTrace()[0].getMethodName() + "<" + new Throwable().getStackTrace()[1].getMethodName(); }
static String outer() { return inner(); }
System.out.println(outer());`, ['outer<inner', 'inner<outer', 'inner<main', 'main<outer'], 1, 'Element 0 is the top of the stack, i.e. the current method.'],
  ['o', `List<String> stacks = List.of("main;handle;parse", "main;handle;parse", "main;handle;save", "main;idle");
long handle = stacks.stream().filter(s -> s.contains(";handle")).count();
long self = stacks.stream().filter(s -> s.endsWith(";handle")).count();
System.out.println(handle + " " + self);`, ['3 3', '2 1', '3 0', '4 0'], 2, 'handle is in three samples, but never at the top: it only distributes work.'],
  ['o', `import jdk.jfr.*;
public class Main {
    @Name("demo.E") static class E extends Event { int x; }
    public static void main(String[] args) {
        E e = new E();
        e.x = 5;
        e.commit();
        System.out.println(e.isEnabled() + " " + e.shouldCommit() + " " + e.x);
    }
}`, ['true true 5', 'false true 5', 'true false 0', 'false false 5'], 3, 'Without a running recording nothing is stored; the object itself is an ordinary one.'],
  ['o', `System.out.println("+49 170 1".matches("\\\\+?[0-9 ]+"));
System.out.println("a1".matches("[0-9]"));
System.out.println(Pattern.compile("[0-9]").matcher("a1").find());`, ['true\nfalse\ntrue', 'true\ntrue\ntrue', 'false\nfalse\ntrue', 'true\nfalse\nfalse'], 0, 'matches needs the whole text and compiles the pattern each time; find searches.'],
  ['o', `long start = System.nanoTime(), cpuBefore = java.lang.management.ManagementFactory.getThreadMXBean().getCurrentThreadCpuTime();
Thread.sleep(300);
long wall = System.nanoTime() - start;
long cpu = java.lang.management.ManagementFactory.getThreadMXBean().getCurrentThreadCpuTime() - cpuBefore;
System.out.println((wall > 250_000_000L) + " " + (cpu < 150_000_000L));`, ['true false', 'true true', 'false true', 'false false'], 1, 'Sleeping takes wall-clock time but hardly any CPU time.'],
  ['o', `import jdk.jfr.*;
public class Main {
    @Name("shop.Pay") @Label("Payment") static class Pay extends Event { }
    static class Plain extends Event { }
    public static void main(String[] args) {
        System.out.println(EventType.getEventType(Pay.class).getName());
        System.out.println(EventType.getEventType(Pay.class).getLabel());
        System.out.println(EventType.getEventType(Plain.class).getName());
    }
}`, ['Pay\nPayment\nPlain', 'shop.Pay\nPay\nPlain', 'shop.Pay\nPayment\nMain$Plain', 'shop.Pay\nPayment\nMain.Plain'], 2, 'Without @Name it is the binary name of the class.'],
  ['o', `var f = java.time.Duration.ofSeconds(60);
System.out.println(f + " " + f.toMillis() / 20 + " samples");`, ['60s 3000 samples', 'PT60S 3000 samples', 'PT1M 60 samples', 'PT1M 3000 samples'], 3, 'One sample every 20 ms gives 3000 per thread in a minute.'],
  ['o', `Map<Thread.State, Integer> m = new EnumMap<>(Thread.State.class);
for (String s : List.of("WAITING", "RUNNABLE", "BLOCKED", "WAITING")) m.merge(Thread.State.valueOf(s), 1, Integer::sum);
System.out.println(m);`, ['{RUNNABLE=1, BLOCKED=1, WAITING=2}', '{WAITING=2, RUNNABLE=1, BLOCKED=1}', '{BLOCKED=1, RUNNABLE=1, WAITING=2}', '{WAITING=1, RUNNABLE=1, BLOCKED=1}'], 0, 'EnumMap follows the order of declaration: NEW, RUNNABLE, BLOCKED, WAITING …'],
  ['o', `import jdk.jfr.*;
import java.util.*;
public class Main {
    @Name("t.A") static class A extends Event { int id; String who; transient int secret; }
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        for (ValueDescriptor v : EventType.getEventType(A.class).getFields()) names.add(v.getName());
        System.out.println(names.contains("who") + " " + names.contains("secret") + " " + names.contains("startTime"));
    }
}`, ['true true true', 'true false true', 'true false false', 'false false true'], 1, 'transient fields are left out; startTime, duration and the thread are there by default.'],
  ['o', `double before = 90, share = 0.58;
System.out.println(Math.round(before * (1 - share)) + "%");`, ['52%', '32%', '38%', '58%'], 2, 'If 58 % of the CPU time disappears, 90 % becomes about 38 %: this is the upper limit of the gain.'],
  ['o', `String[] stack = "run;handle;filter;Pattern.compile;Arrays.copyOf".split(";");
String own = "?";
for (int i = stack.length - 1; i >= 0; i--)
    if (Set.of("run", "handle", "filter").contains(stack[i])) { own = stack[i]; break; }
System.out.println(own);`, ['run', 'handle', 'Arrays.copyOf', 'filter'], 3, 'From the top down to the first method of your own: there you can change something.'],
  ['t', 'A service suddenly needs 90 % CPU. Describe your approach step by step.', 'First the metrics: since when, which instances, did a deployment or the load change? Is it the application or the garbage collector (GC threads, share of GC time)? Then record in production: `jcmd <pid> JFR.start duration=60s settings=profile filename=…` or a flame graph with the async-profiler.\nIn the profile look for wide plateaus and go down to the first method of our own. From this comes a hypothesis, e.g. “String.matches compiles the pattern each time”. Change exactly this one thing, measure under the same load, compare. Meanwhile scale up or roll back if customers are affected: first stop the damage, with the recording already saved.'],
  ['t', 'What is the difference between a CPU and a wall-clock profile? When do you use which?', 'A CPU profile only counts samples of threads that are running on a processor. It answers who consumes the CPU, and is right when the CPU is busy. A wall-clock profile samples all threads at fixed intervals, whether they compute or wait. It shows where the time of a request goes, including database, network, locks and sleep.\nIf a request takes two seconds with the CPU at 5 %, the CPU profile is almost empty or misleading; the wall-clock profile shows, for instance, 1.8 seconds in SocketRead of the JDBC driver. First look at the CPU load, then choose the profile.'],
  ['t', 'How do you read a flame graph?', 'Each box is a method in a stack, the boxes above it were called by it. The width corresponds to the share of samples in which the method occurs, i.e. the share of time. The horizontal order is alphabetical, not chronological; height is only call depth and says nothing about cost.\nYou look for wide flat tops: there the method itself consumes the time. Mostly it belongs to the JDK or a library; so you go downwards to the first frame of your own code and ask why it calls this so often. Comparing two graphs (before/after, differential flame graph) shows the effect of a change.'],
  ['t', 'What is safepoint bias, and which tools avoid it?', 'Many profilers get stacks via JVMTI’s GetStackTrace or thread dumps. For this the JVM brings threads to a safepoint. C2 places safepoint checks only in certain spots, not in counted loops or inlined methods, for example. The sample thus shows the next safepoint and not the place where time was consumed; harmless methods appear hot.\nThe async-profiler uses signals and AsyncGetCallTrace and reads the stack at any position, together with native and kernel frames. JFR also samples outside safepoints; with JEP 518 in Java 25 this was made more robust. VisualVM’s sampler and simple home-made profilers suffer from the bias.'],
  ['t', 'How would you have JFR running in production, and what must be considered?', 'Start with `-XX:StartFlightRecording=maxage=6h,maxsize=500m,settings=default` and, if desired, `dumponexit=true`. The overhead is about one percent. After an incident `jcmd <pid> JFR.dump` fetches the last hours; the process goes on. In containers the target must be a volume, as the file would otherwise disappear with the pod.\nTo be considered: jcmd must be in the image and run as the same user; the disk needs space; the recording may contain sensitive data (properties, environment, paths, own event fields), so protect it like logs or run jfr scrub. The `profile` setting with more detail is better switched on for a limited time.'],
  ['t', 'When are own JFR events worthwhile compared with logs and metrics?', 'Logs describe individual business events for people, metrics give aggregated numbers for alarms. An own JFR event is suitable when you want to connect frequent technical operations with the JVM’s events: which cache miss, which batch step, which tenant was active when the GC paused or the lock was held?\nThe events are typed, written binary into buffers per thread, and cost almost nothing without a recording; with @Threshold only slow ones are stored. They do not replace distributed tracing, as JFR sees only one process. Many libraries already provide events, so look before you build your own.'],
  ['t', 'Name the most important jcmd commands and one risk.', '`jcmd` lists processes; `Thread.print` gives a thread dump; `GC.heap_dump file` and `GC.class_histogram` show the heap; `GC.heap_info` the occupancy; `VM.flags` and `VM.command_line` the options in force; `VM.native_memory` the native memory, if NMT was turned on; `JFR.start`, `JFR.dump`, `JFR.stop` control the recorder; `Thread.dump_to_file` includes virtual threads.\nRisks: GC.heap_dump and class_histogram stop the application, with tens of gigabytes for a long time; the dump needs as much disk space as the heap and contains all data in clear text, including passwords and customer data. So take the instance out of traffic and protect the file.'],
  ['t', 'Why can a sampling profiler overlook a problem, and what do you do then?', 'It sees only what occurs often enough at the time of the samples. An operation of 5 ms which happens once per minute and blocks everything does not stand out statistically. Outliers (p99.9) disappear as well in the sum of all requests: the profile shows the average load.\nFor this there are events with thresholds: JFR records every lock wait, every socket access, every file operation and every GC pause above e.g. 20 ms individually, with thread and stack. Add own events for business operations or a trace with spans. Then you look at the one slow request and not at the crowd.'],
  ['t', 'Compare JFR, async-profiler and VisualVM.', 'JFR is built in, records much more than methods (GC, locks, I/O, allocations, exceptions), is cheap enough for permanent use and is evaluated with jfr or JMC. Its method samples are limited in number and, apart from the new experimental CPU-time mode, not ideal for native code.\nThe async-profiler is a separate download for Linux and macOS, gives very exact flame graphs for CPU, wall, allocation and locks with native and kernel frames, and is used for limited periods. VisualVM is a desktop program for development: convenient for heap dumps and a first look, but with safepoint bias and a JMX connection it is not suited to production.'],
  ['t', 'What does “58 % in Pattern.compile” tell you about the possible gain?', 'If this part disappears completely, 42 % of the CPU time remains: at equal load the CPU falls from 90 % to about 38 %, or the maximum throughput per CPU rises by a factor of 2.4. This is Amdahl’s law as an upper limit; in reality matching remains and perhaps a new bottleneck appears.\nConversely: a method with 2 % can bring no more than 2 %, no matter how cleverly it is rewritten. That is why you sort by share and start at the top. And latency is a different matter: if requests mostly wait, a CPU gain hardly changes them.'],
  ['c', 'Folding stacks', 'Write `class Folder` with `static Map<String, Integer> fold(List<List<String>> samples)`. Each sample is a stack with the **top first** (as in a thread dump). Result: the text from bottom to top, joined by `;`, → number, sorted. Empty stacks are ignored. This is the input format for flame graphs.', `import java.util.*;

class Folder {
    static Map<String, Integer> fold(List<List<String>> samples) { return new TreeMap<>(); }
}`, `checkEq("{}", Folder.fold(List.of()).toString(), "empty");
checkEq("{main;handle;parse=2, main;idle=1}", Folder.fold(List.of(
    List.of("parse", "handle", "main"), List.of("idle", "main"), List.of("parse", "handle", "main"))).toString(), "folded");
checkEq("{main=1}", Folder.fold(List.of(List.of(), List.of("main"))).toString(), "empty stack ignored");
checkEq("{a;b=1, b;a=1}", Folder.fold(List.of(List.of("b", "a"), List.of("a", "b"))).toString(), "order matters");
List<String> st = new ArrayList<>(List.of("x", "y"));
Folder.fold(List.of(st));
checkEq(List.of("x", "y"), st, "input unchanged");`, `import java.util.*;

class Folder {
    static Map<String, Integer> fold(List<List<String>> samples) {
        Map<String, Integer> out = new TreeMap<>();
        for (List<String> s : samples) {
            if (s.isEmpty()) continue;
            List<String> up = new ArrayList<>(s);
            Collections.reverse(up);
            out.merge(String.join(";", up), 1, Integer::sum);
        }
        return out;
    }
}`],
  ['c', 'Self and total', 'Write `class Profile` with `Profile(Map<String, Integer> folded)` (format `main;handle;parse` → samples), `int total(String method)` = samples in which the method occurs **at least once** (recursion counts once!) and `int self(String method)` = samples with the method at the top. `String hottest()` = method with the largest self value, alphabetically first when equal.', `import java.util.*;

class Profile {
    Profile(Map<String, Integer> folded) { }
    int total(String method) { return 0; }
    int self(String method) { return 0; }
    String hottest() { return ""; }
}`, `Profile p = new Profile(Map.of("main;handle;parse", 5, "main;handle", 1, "main;handle;save", 3, "main;fib;fib;fib", 2));
checkEq(11, p.total("main"), "everything");
checkEq(0, p.self("main"), "only distributes");
checkEq(9, p.total("handle"), "handle in total");
checkEq(1, p.self("handle"), "handle itself");
checkEq(2, p.total("fib"), "recursion counts once");
checkEq(2, p.self("fib"), "fib at the top");
checkEq(0, p.total("hand"), "no partial names");
checkEq("parse", p.hottest(), "hottest");
checkEq("a", new Profile(Map.of("x;b", 2, "x;a", 2)).hottest(), "equal → alphabetical");`, `import java.util.*;

class Profile {
    private final Map<String, Integer> total = new TreeMap<>(), self = new TreeMap<>();
    Profile(Map<String, Integer> folded) {
        folded.forEach((stack, n) -> {
            String[] f = stack.split(";");
            for (String m : new HashSet<>(Arrays.asList(f))) total.merge(m, n, Integer::sum);
            self.merge(f[f.length - 1], n, Integer::sum);
        });
    }
    int total(String method) { return total.getOrDefault(method, 0); }
    int self(String method) { return self.getOrDefault(method, 0); }
    String hottest() {
        String best = null;
        for (var e : self.entrySet()) if (best == null || e.getValue() > self.get(best)) best = e.getKey();
        return best;
    }
}`],
  ['c', 'An event of your own', 'Define the class `QueryEvent extends jdk.jfr.Event` with the **event name** `db.Query` and the fields `String sql` and `int rows`. In `class Db`, `static int query(String sql, int rows)` writes such an event and returns `rows`. If `rows` is negative, `IllegalArgumentException` is thrown, but the event is written **nevertheless** (with the negative value).', `class QueryEvent extends jdk.jfr.Event {
}
class Db {
    static int query(String sql, int rows) { return rows; }
}`, `checkEq("db.Query", jdk.jfr.EventType.getEventType(QueryEvent.class).getName(), "event name");
java.nio.file.Path f = java.nio.file.Files.createTempFile("q", ".jfr");
try (jdk.jfr.Recording r = new jdk.jfr.Recording()) {
    r.enable("db.Query").withoutThreshold();
    r.start();
    checkEq(3, Db.query("select 1", 3), "return value");
    boolean thrown = false;
    try { Db.query("select 2", -1); } catch (IllegalArgumentException e) { thrown = true; }
    check(thrown, "negative rows");
    r.stop();
    r.dump(f);
}
List<String> got = new ArrayList<>();
for (var e : jdk.jfr.consumer.RecordingFile.readAllEvents(f)) got.add(e.getString("sql") + ":" + e.getInt("rows"));
Collections.sort(got);
java.nio.file.Files.delete(f);
checkEq(List.of("select 1:3", "select 2:-1"), got, "both events");`, `@jdk.jfr.Name("db.Query")
@jdk.jfr.Label("Database query")
class QueryEvent extends jdk.jfr.Event {
    String sql;
    int rows;
}
class Db {
    static int query(String sql, int rows) {
        QueryEvent e = new QueryEvent();
        e.begin();
        try {
            if (rows < 0) throw new IllegalArgumentException("rows " + rows);
            return rows;
        } finally {
            e.sql = sql;
            e.rows = rows;
            e.commit();
        }
    }
}`, { local: 'JFR is part of HotSpot, not of the browser JVM' }],
],
'memory-leaks': [
  ['m', 'What is a memory leak in Java?', ['Memory the garbage collector forgets', 'Objects that are still reachable but no longer needed', 'Objects without a reference', 'A defect of the memory chip'], 1, 'The collector can only judge reachability.'],
  ['m', 'Which value do you observe over days to recognize a leak?', ['Heap occupancy after full collections', 'Highest heap occupancy', 'Number of young collections', 'Size of the jar'], 0, 'The lower edge of the sawtooth.'],
  ['m', 'What does doubling the heap do to a leak?', ['It fixes it', 'It makes it worse', 'It only delays the crash', 'Nothing at all'], 2, 'The growth per request stays the same.'],
  ['m', 'What is missing from `static final Map CACHE = new HashMap<>()` as a cache?', ['synchronized', 'A type', 'final fields', 'A limit or expiry'], 3, 'Without an exit it is a leak.'],
  ['m', 'Why must you call `ThreadLocal.remove()` in a thread pool?', ['Otherwise the thread ends', 'The threads live on and keep the value', 'Otherwise set throws an exception', 'It makes get faster'], 1, 'Moreover the next request might see it.'],
  ['m', 'A map’s `remove(key)` returns null although the entry exists. Typical cause?', ['Key without equals/hashCode, or changed afterwards', 'The map is full', 'remove works only on TreeMap', 'The value is null in every case'], 0, 'The entry can no longer be found, but it is reachable.'],
  ['m', 'What does the shallow size of a HashMap with a million entries say?', ['The whole content', 'The size of all keys', 'Only the map object itself, a few dozen bytes', 'The size of the table'], 2, 'For the content you need the retained size.'],
  ['m', 'A dominates B. What does this mean?', ['A is larger than B', 'A is older than B', 'A is the superclass of B', 'Every path from a GC root to B leads through A'], 3, 'If A goes, B goes as well.'],
  ['m', 'Which option writes a heap dump automatically at the crash?', ['-XX:+PrintGCDetails', '-XX:+HeapDumpOnOutOfMemoryError', '-Xdump:always', '-XX:+UseHeapDump'], 1, 'Together with HeapDumpPath on a volume.'],
  ['m', 'Why should an instance be taken out of traffic before `GC.heap_dump`?', ['The JVM stops while the dump is written', 'The dump deletes the sessions', 'The port is needed', 'The classes are reloaded'], 0, 'With large heaps for many seconds.'],
  ['m', 'What is in a heap dump?', ['Only class names', 'The source code', 'All objects with their contents, including passwords in clear text', 'The GC log'], 2, 'Treat it as a backup of the database.'],
  ['m', 'Which MAT function names the field that holds an object?', ['Histogram', 'Top Consumers', 'Thread Overview', 'Path to GC Roots'], 3, 'Exclude weak and soft references.'],
  ['m', 'What helps against a leak through `eventBus.register(this)`?', ['A larger heap', 'Deregistering at the end of the life', 'A final class', 'Calling System.gc()'], 1, 'E.g. with an AutoCloseable subscription.'],
  ['m', 'Why can `Executors.newFixedThreadPool(8)` fill the heap?', ['Its queue has no limit', 'Eight threads are too many', 'It creates new threads all the time', 'It does not close the sockets'], 0, 'Tasks pile up with all their data.'],
  ['m', 'A batch inserts a million entities in one transaction with Hibernate and runs out of memory. What helps?', ['A larger connection pool', 'An index', 'flush() and clear() at intervals', 'Lazy loading'], 2, 'The persistence context holds every managed entity.'],
  ['m', 'Should an application catch `OutOfMemoryError` and go on?', ['Yes, always', 'Yes, with System.gc()', 'Only in main', 'No, end the process and start it anew'], 3, '-XX:+ExitOnOutOfMemoryError does precisely this.'],
  ['m', 'What does `jcmd <pid> GC.class_histogram` do before counting by default?', ['It deletes the caches', 'A full garbage collection', 'It writes a dump', 'It stops the process for good'], 1, 'So only living objects are counted, with a pause.'],
  ['m', 'Where do leaked classes after redeployments show up?', ['In the metaspace', 'On the stack', 'In the string pool', 'In the code cache only'], 0, 'One reference to an old class loader holds all its classes.'],
  ['m', 'When is a `WeakHashMap` a sensible cure?', ['For every cache', 'With string keys put together on the spot', 'When the keys are objects with a life of their own elsewhere', 'Never'], 2, 'Then the entry disappears with the object.'],
  ['m', 'What proves that a leak has been fixed?', ['The unit tests pass', 'The service starts', 'System.gc() frees memory', 'The lower edge of the heap remains flat for longer than the earlier time to the crash'], 3, 'Plus a test for the upper limit.'],
  ['o', `class Key { final String id; Key(String id) { this.id = id; } }
public class Main {
    public static void main(String[] args) {
        java.util.Map<Key, Integer> m = new java.util.HashMap<>();
        for (int i = 0; i < 3; i++) m.put(new Key("u1"), i);
        System.out.println(m.remove(new Key("u1")) + " " + m.size());
    }
}`, ['2 0', 'null 3', 'null 1', '0 2'], 1, 'Without equals/hashCode each key is different, and remove finds nothing.'],
  ['o', `record Key(String id) { }
public class Main {
    public static void main(String[] args) {
        java.util.Map<Key, Integer> m = new java.util.HashMap<>();
        for (int i = 0; i < 3; i++) m.put(new Key("u1"), i);
        System.out.println(m.remove(new Key("u1")) + " " + m.size());
    }
}`, ['null 3', '0 0', '2 2', '2 0'], 3, 'With a record there is one entry with the last value, and remove finds it.'],
  ['o', `Set<List<String>> seen = new HashSet<>();
List<String> k = new ArrayList<>(List.of("a"));
seen.add(k);
k.add("b");
System.out.println(seen.contains(k) + " " + seen.remove(k) + " " + seen.size());`, ['false false 1', 'true true 0', 'false true 0', 'true false 1'], 0, 'The hash has changed; the entry lies in the old bucket and cannot be found.'],
  ['o', `Map<Integer, String> cache = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 2; }
};
cache.put(1, "a"); cache.put(2, "b"); cache.get(1); cache.put(3, "c");
System.out.println(cache.keySet());`, ['[2, 3]', '[1, 2, 3]', '[1, 3]', '[3, 1]'], 2, 'Access order: 1 was used last, so 2 is the eldest.'],
  ['o', `List<int[]> held = new ArrayList<>();
List<Integer> big = new ArrayList<>(Collections.nCopies(1000, 7));
List<Integer> view = big.subList(0, 2);
List<Integer> copy = List.copyOf(view);
big = null;
System.out.println(view.size() + " " + copy.size() + " " + view.equals(copy));`, ['1000 2 false', '2 2 true', '2 1000 false', 'NullPointerException'], 1, 'Both contain two elements, but the view still holds the whole list of 1000. The copy does not.'],
  ['o', `import java.util.*;
public class Main {
    static class Bus { final List<Runnable> ls = new ArrayList<>(); void on(Runnable r) { ls.add(r); } void off(Runnable r) { ls.remove(r); } }
    static void hello() { }
    public static void main(String[] args) {
        Bus bus = new Bus();
        bus.on(Main::hello);
        bus.off(Main::hello);
        Runnable r = Main::hello;
        bus.on(r);
        bus.off(r);
        System.out.println(bus.ls.size());
    }
}`, ['0', '2', 'ConcurrentModificationException', '1'], 3, 'Each place with Main::hello creates its own object; deregistering only works with the same reference.'],
  ['o', `ThreadLocal<List<String>> tl = ThreadLocal.withInitial(ArrayList::new);
tl.get().add("a");
tl.get().add("b");
System.out.print(tl.get().size() + " ");
tl.remove();
System.out.println(tl.get().size());`, ['2 0', '2 2', '1 0', '2 NullPointerException'], 0, 'After remove() the initial value is created afresh.'],
  ['o', `Map<String, Integer> h1 = Map.of("Report", 12000, "Order", 500), h2 = Map.of("Report", 31000, "Order", 480, "User", 10);
new TreeMap<>(h2).forEach((k, v) -> { int d = v - h1.getOrDefault(k, 0); if (d > 0) System.out.print(k + "+" + d + " "); });`, ['Order-20 Report+19000 User+10 ', 'Report+19000 ', 'Report+19000 User+10 ', 'Report+31000 User+10 '], 2, 'The comparison of two histograms shows what is growing.'],
  ['o', `var now = LocalDateTime.of(2026, 12, 1, 8, 0);
Set<String> byTime = new HashSet<>(), byDay = new HashSet<>();
for (int i = 0; i < 100; i++) { byTime.add("u1|" + now.plusSeconds(i)); byDay.add("u1|" + now.plusSeconds(i).toLocalDate()); }
System.out.println(byTime.size() + " " + byDay.size());`, ['1 1', '100 1', '100 100', '60 1'], 1, 'With the time in the key no entry is ever found again.'],
  ['o', `java.util.concurrent.BlockingQueue<Integer> q = new java.util.concurrent.ArrayBlockingQueue<>(2);
System.out.print(q.offer(1) + " " + q.offer(2) + " " + q.offer(3) + " ");
System.out.println(new java.util.concurrent.LinkedBlockingQueue<>().remainingCapacity() == Integer.MAX_VALUE);`, ['true true true true', 'true true false false', 'true true IllegalStateException', 'true true false true'], 3, 'The bounded one refuses; the default LinkedBlockingQueue in practice never does.'],
  ['o', `class Res implements AutoCloseable {
    static int open = 0;
    Res() { open++; }
    public void close() { open--; }
}
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 3; i++) { Res r = new Res(); if (i == 1) r.close(); }
        for (int i = 0; i < 3; i++) try (Res r = new Res()) { }
        System.out.println(Res.open);
    }
}`, ['2', '0', '3', '5'], 0, 'Two were never closed; try-with-resources closes each time.'],
  ['o', `var ref = new java.lang.ref.WeakReference<>(new byte[1000]);
byte[] strong = new byte[1000];
var ref2 = new java.lang.ref.WeakReference<>(strong);
for (int i = 0; i < 50 && ref.get() != null; i++) { System.gc(); Thread.sleep(10); }
System.out.println((ref.get() == null) + " " + (ref2.get() == strong));`, ['false true', 'true false', 'true true', 'false false'], 2, 'Only the object without a strong reference is freed.'],
  ['t', 'How can memory leaks arise in Java although there is a garbage collector?', 'The collector removes objects that are no longer reachable from any GC root (static fields, stacks of living threads, JNI). Whether an object will ever be needed again, it cannot know. If a static map, a listener list or a ThreadLocal still refers to it, it stays.\nTypical: caches without a limit, registered and never deregistered listeners, ThreadLocals in pools without remove(), maps with broken equals/hashCode, unbounded queues. The memory occupied after full collections rises steadily until `OutOfMemoryError: Java heap space` comes. More heap only delays this.'],
  ['t', 'Describe your approach from the suspicion of a leak to the proof of the fix.', 'First the metric: heap after full or mixed collections over days. If it rises independently of the load, it is a leak. Then twice `jcmd GC.class_histogram` with some time between them: which class of our own is growing? Then take an instance out of traffic and write a heap dump, or use the one from the last crash.\nIn MAT: Leak Suspects, dominator tree by retained size, then Path to GC Roots without weak references; at the end there is the field. In the code clarify who should have removed, and set a limit. Proof: the lower edge stays flat for longer than the old time to the crash, plus a test for the maximum size.'],
  ['t', 'Explain shallow size, retained size and dominator.', 'The shallow size is the memory of the object itself: header and fields, for references only the reference. The retained size is the sum of everything that would be freed by the garbage collector if this object disappeared. With a HashMap these are 48 bytes against perhaps gigabytes.\nA dominates B if every path from a root to B passes through A. The retained size of A is the sum over all objects dominated by it. If an object is held by two maps, neither of them dominates it, but a common predecessor. So the dominator tree helps to find the one object whose removal frees the most.'],
  ['t', 'What exactly goes wrong with ThreadLocal in thread pools?', 'The value lies in a map belonging to the Thread object. A pool thread survives the request, and so does the value, if it is not removed. It costs memory (threads × size), and worse: the next request on the same thread can see it, e.g. the user of the previous one. This is a security hole.\nIn application servers the value additionally holds its class and thereby the class loader of the web application; after redeployment the whole old version stays in the metaspace. Remedy: set, try, finally remove(), best in one place such as a filter. Scoped values (final since Java 25) solve the problem by construction, as their validity ends with the block.'],
  ['t', 'What has to be observed when taking heap dumps in production (Kubernetes)?', 'The JVM stops while writing, so take the instance out of traffic and make sure that the liveness probe does not kill it. The target must be a volume with at least as much free space as the heap in use; in the container’s file system the dump is lost on restart. In the start command there should always be HeapDumpOnOutOfMemoryError and HeapDumpPath.\nThe dump contains all strings in clear text: passwords, tokens, personal data. So restrict access, transfer it encrypted, evaluate it in a protected place and delete it afterwards. If the process was killed by the kernel (exit 137), there is no dump, as no Java error ever occurred.'],
  ['t', 'How do you distinguish a leak from a heap that is simply too small?', 'By the course of the memory occupied after full collections. With a heap that is too small, this value follows the load: it is high by day and falls at night, and after a restart it is quickly back at the same level. The GC works a lot, but the value does not grow from day to day.\nWith a leak it rises steadily, also at constant load, and does not fall in quiet times. Intermediate cases are caches that fill up slowly: they rise for days and then stay at their limit. So before judging, wait until the curve becomes flat or know the limits of the caches.'],
  ['t', 'How can inner classes and lambdas cause leaks?', 'A non-static inner or anonymous class keeps a reference to its outer object (`this$0`), at least when it uses it (since Java 18 javac leaves it out if it is unused). If it is registered with something long-lived, e.g. as a listener or timer task, the whole outer object with everything hanging on it stays alive.\nA lambda captures only what it uses: if it accesses a field or an instance method, then it is `this`. Remedy: static nested classes, copy only the needed values into local variables before the lambda, and above all deregister. In the dump you see the chain bus → list → lambda → arg$1 → outer object.'],
  ['t', 'Why is `catch (OutOfMemoryError e)` not a solution?', 'The error hits whichever thread happens to want memory next, which can be a thread of the framework, of the connection pool or of the JVM’s own library. Half-executed operations leave inconsistent states, locks and background threads may be gone. And the cause remains: the next allocation fails as well.\nSo have a dump written and let the process end: `-XX:+HeapDumpOnOutOfMemoryError -XX:+ExitOnOutOfMemoryError`; the orchestrator starts a new one. An exception at most is a limited operation such as reading an oversized file, but there it is better to check the size before.'],
  ['t', 'How would you prevent leaks in code reviews and tests?', 'In the review one question for every collection, queue or registration which lives longer than a request: who removes, when, and what is the upper limit? Look out for static collections, register without unregister, ThreadLocal without finally, resources without try-with-resources, executors with unbounded queues, and mutable keys.\nIn tests check the limit directly: 10 000 different keys, then assert `cache.size() <= max`. Memory measurements with System.gc() are unreliable. In addition a soak test for several hours under constant load, in which the heap after GC must be flat, and an alarm on this metric in production.'],
  ['t', 'A service in a container is killed with exit code 137, but the heap graph is flat. Is it a leak?', 'Possibly, but not in the heap. Exit 137 means that the kernel ended the process, usually because the container’s limit was exceeded. Besides the heap the process needs metaspace, thread stacks, code cache, GC data, direct buffers and memory from native libraries.\nSo look at the size of the process (RSS) over time. If it rises steadily: Native Memory Tracking, baseline and later a diff; typical are leaking direct buffers, growing thread counts, generated classes, unclosed Deflater/Inflater objects. If it is constant but too high, there is no leak: lower -Xmx or raise the container’s limit. A heap dump does not help here.'],
  ['c', 'A cache with a limit', 'Write `class Lru<K, V>` with `Lru(int max)`, `V get(K k, java.util.function.Function<K, V> load)` and `int size()`. A value is loaded at most once as long as it is in the cache; if there are more than `max` entries, the one **not used for the longest time** goes. `max < 1` → `IllegalArgumentException`.', `import java.util.*;

class Lru<K, V> {
    private final Map<K, V> map = new HashMap<>();
    Lru(int max) { }
    V get(K k, java.util.function.Function<K, V> load) { return map.computeIfAbsent(k, load); }
    int size() { return map.size(); }
}`, `List<String> loads = new ArrayList<>();
Function<String, Integer> f = s -> { loads.add(s); return s.length(); };
Lru<String, Integer> c = new Lru<>(2);
checkEq(1, c.get("a", f), "load a");
checkEq(2, c.get("bb", f), "load bb");
checkEq(1, c.get("a", f), "a from the cache");
checkEq(List.of("a", "bb"), loads, "two loads");
c.get("ccc", f);
checkEq(2, c.size(), "limit");
c.get("a", f);
checkEq(List.of("a", "bb", "ccc"), loads, "a was used last and stayed");
c.get("bb", f);
checkEq(4, loads.size(), "bb had been removed");
for (int i = 0; i < 10_000; i++) c.get("k" + i, f);
checkEq(2, c.size(), "no leak after 10 000 keys");
try { new Lru<String, String>(0); check(false, "max 0"); } catch (IllegalArgumentException e) { check(true, "ok"); }`, `import java.util.*;

class Lru<K, V> {
    private final Map<K, V> map;
    Lru(int max) {
        if (max < 1) throw new IllegalArgumentException("max " + max);
        map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > max; }
        };
    }
    V get(K k, java.util.function.Function<K, V> load) {
        V v = map.get(k);
        if (v == null) { v = load.apply(k); map.put(k, v); }
        return v;
    }
    int size() { return map.size(); }
}`],
  ['c', 'Deregister with close', 'Write `class Bus` with `AutoCloseable on(java.util.function.Consumer<String> l)`, `void send(String m)` and `int listeners()`. `close()` of the returned object removes **exactly this** registration (the same listener may be registered twice), a second `close()` does nothing. During `send` a listener may deregister itself.', `import java.util.*;

class Bus {
    private final List<java.util.function.Consumer<String>> ls = new ArrayList<>();
    AutoCloseable on(java.util.function.Consumer<String> l) { ls.add(l); return () -> { }; }
    void send(String m) { for (var l : ls) l.accept(m); }
    int listeners() { return ls.size(); }
}`, `Bus b = new Bus();
List<String> got = new ArrayList<>();
Consumer<String> l = got::add;
AutoCloseable one = b.on(l), two = b.on(l);
b.send("x");
checkEq(List.of("x", "x"), got, "registered twice");
one.close(); one.close();
checkEq(1, b.listeners(), "only one registration removed");
b.send("y");
checkEq(List.of("x", "x", "y"), got, "once more");
two.close();
checkEq(0, b.listeners(), "nothing left, no leak");
AutoCloseable[] self = new AutoCloseable[1];
self[0] = b.on(m -> { got.add("self"); try { self[0].close(); } catch (Exception e) { throw new RuntimeException(e); } });
b.on(m -> got.add("after"));
b.send("z"); b.send("z");
checkEq(List.of("x", "x", "y", "self", "after", "after"), got, "deregistering during send");
try (var s = b.on(m -> { })) { checkEq(2, b.listeners(), "inside the block"); }
checkEq(1, b.listeners(), "after the block");`, `import java.util.*;

class Bus {
    private static final class Registration {
        final java.util.function.Consumer<String> l;
        Registration(java.util.function.Consumer<String> l) { this.l = l; }
    }
    private final List<Registration> regs = new java.util.concurrent.CopyOnWriteArrayList<>();
    AutoCloseable on(java.util.function.Consumer<String> l) {
        Registration r = new Registration(l);
        regs.add(r);
        return () -> regs.remove(r);
    }
    void send(String m) { for (Registration r : regs) r.l.accept(m); }
    int listeners() { return regs.size(); }
}`],
  ['c', 'Path to the root', 'A small heap: `Map<String, List<String>> refs` (object → referenced objects) and a list of roots. Write `class Heap` with `static List<String> path(refs, roots, target)`: the **shortest** path from a root to the target (both included; with equal length the earlier root and the earlier reference win), or an empty list if the target is unreachable. Cycles are allowed. And `static Set<String> garbage(refs, roots)`: all keys of `refs` that are unreachable, sorted.', `import java.util.*;

class Heap {
    static List<String> path(Map<String, List<String>> refs, List<String> roots, String target) { return List.of(); }
    static Set<String> garbage(Map<String, List<String>> refs, List<String> roots) { return new TreeSet<>(); }
}`, `Map<String, List<String>> h = new LinkedHashMap<>();
h.put("ReportService", List.of("logger", "CACHE"));
h.put("CACHE", List.of("node1", "node2"));
h.put("node1", List.of("reportA"));
h.put("node2", List.of("reportB", "CACHE"));
h.put("thread", List.of("buffer", "node2"));
h.put("x", List.of("y"));
h.put("y", List.of("x"));
List<String> roots = List.of("ReportService", "thread");
checkEq(List.of("ReportService", "CACHE", "node1", "reportA"), Heap.path(h, roots, "reportA"), "chain");
checkEq(List.of("thread", "node2", "reportB"), Heap.path(h, roots, "reportB"), "shortest");
checkEq(List.of("thread"), Heap.path(h, roots, "thread"), "a root itself");
checkEq(List.of(), Heap.path(h, roots, "x"), "unreachable cycle");
checkEq("[x, y]", Heap.garbage(h, roots).toString(), "garbage with a cycle");
checkEq("[ReportService, x, y]", Heap.garbage(h, List.of("thread")).toString(), "another root");`, `import java.util.*;

class Heap {
    private static Map<String, String> walk(Map<String, List<String>> refs, List<String> roots) {
        Map<String, String> from = new LinkedHashMap<>();
        Deque<String> todo = new ArrayDeque<>();
        for (String r : roots) if (!from.containsKey(r)) { from.put(r, null); todo.add(r); }
        while (!todo.isEmpty()) {
            String o = todo.poll();
            for (String n : refs.getOrDefault(o, List.of()))
                if (!from.containsKey(n)) { from.put(n, o); todo.add(n); }
        }
        return from;
    }
    static List<String> path(Map<String, List<String>> refs, List<String> roots, String target) {
        Map<String, String> from = walk(refs, roots);
        if (!from.containsKey(target)) return List.of();
        LinkedList<String> p = new LinkedList<>();
        for (String o = target; o != null; o = from.get(o)) p.addFirst(o);
        return p;
    }
    static Set<String> garbage(Map<String, List<String>> refs, List<String> roots) {
        Set<String> g = new TreeSet<>(refs.keySet());
        g.removeAll(walk(refs, roots).keySet());
        return g;
    }
}`],
],
'thread-dumps-cpu': [
  ['m', 'What does a thread dump show?', ['All objects of the heap', 'The history of all calls', 'The bytecode', 'The stack, state and locks of each platform thread at one moment'], 3, 'A photograph, hence several at intervals.'],
  ['m', 'What should you do **before** restarting a hanging instance?', ['Take three thread dumps', 'Delete the logs', 'Double the heap', 'Switch off the JIT'], 0, 'The restart destroys the evidence.'],
  ['m', 'Which command is recommended for a thread dump?', ['javap -c', 'jcmd <pid> GC.heap_dump', 'jcmd <pid> Thread.print', 'jps'], 2, 'jstack provides the same.'],
  ['m', 'Where does the output of `kill -3 <pid>` go?', ['To the terminal of the caller', 'Into a file core.3', 'To the GC log', 'To the standard output of the Java process'], 3, 'In a container thus into its log. The process goes on.'],
  ['m', 'What is `nid` in the header of an entry?', ['The network address', 'The thread number in the operating system', 'The priority', 'The number of the dump'], 1, 'It connects the dump with top -H.'],
  ['m', 'What does `- waiting to lock <0x…>` mean?', ['The thread wants a monitor held by another one', 'The thread holds the monitor', 'The thread called wait()', 'The lock is free'], 0, 'Look for the same address with “locked”.'],
  ['m', 'In which state is a thread that waits for a `ReentrantLock`?', ['BLOCKED', 'RUNNABLE', 'WAITING (parking)', 'NEW'], 2, 'BLOCKED is only for synchronized.'],
  ['m', 'A RUNNABLE thread has `Net.poll` at the top. What follows?', ['It uses a whole core', 'It is in a deadlock', 'It is being started', 'It waits for data from the network'], 3, 'The JVM does not see native waiting as waiting.'],
  ['m', '`LinkedBlockingQueue.take` below `ThreadPoolExecutor.getTask`: what is this?', ['A leak', 'A pool thread without work, harmless', 'A deadlock', 'An exhausted connection pool'], 1, 'Sort these out first.'],
  ['m', 'How do you find the thread which burns the CPU on Linux?', ['top -H -p <pid>, then search for the nid in the dump', 'ls -l /proc', 'jcmd GC.run', 'javac -verbose'], 0, 'Or compare cpu= in two dumps.'],
  ['m', 'The CPU eaters are called `GC Thread#0` to `#7`. Where do you look next?', ['At the regular expressions', 'At the network', 'At the memory: live set, allocation rate', 'At the locks'], 2, 'The collector is working hard since there is hardly any space.'],
  ['m', 'What distinguishes contention from a deadlock in three dumps?', ['Nothing', 'The thread names', 'The size of the heap', 'With contention the holder changes'], 3, 'With a deadlock it stays the same for ever.'],
  ['m', 'Which deadlock does the JVM **not** report?', ['Two threads with synchronized', 'All pool threads waiting for subtasks in the same pool', 'Two threads with ReentrantLock', 'Three threads in a circle with synchronized'], 1, 'There is no lock with an owner involved.'],
  ['m', 'Which method finds deadlocks from within the program?', ['ThreadMXBean.findDeadlockedThreads()', 'Thread.holdsLock()', 'Runtime.gc()', 'Thread.enumerate()'], 0, 'It returns null if there are none.'],
  ['m', 'How do you get a dump including virtual threads?', ['jstack -v', 'kill -3', 'jcmd <pid> Thread.dump_to_file', 'top -H'], 2, 'Text or JSON, since Java 21.'],
  ['m', 'Many frames of `Pattern$Loop.match` in one thread at 100 % CPU. Suspicion?', ['Deadlock', 'Class loading', 'Slow disk', 'Catastrophic backtracking of a regular expression'], 3, 'E.g. (a+)+b with an unsuitable input.'],
  ['m', '190 threads wait for a database connection, 10 hold one and wait for a remote service. Best cure?', ['A pool of 200 connections', 'A timeout, and the remote call outside the transaction', 'More HTTP threads', 'A larger heap'], 1, 'A larger pool only postpones the standstill.'],
  ['m', 'Why are good thread names worthwhile?', ['The dump shows at once what a thread is there for', 'They make threads faster', 'They are mandatory', 'They save memory'], 0, 'order-export-3 instead of pool-7-thread-3.'],
  ['m', 'What does `cpu=812ms elapsed=3600s` tell you?', ['The thread is in an endless loop', 'The thread has crashed', 'In an hour the thread has computed for less than a second', 'The thread has a high priority'], 2, 'So it mostly waited.'],
  ['m', 'All threads of the service are idle, but requests do not arrive. Where do you look?', ['In the heap dump', 'In the code cache', 'In the regular expressions', 'In front of the service: load balancer, network, queue'], 3, 'The service has nothing to do.'],
  ['o', `Thread t = new Thread(() -> { }, "mail-1");
System.out.print(t.getState() + " ");
t.start(); t.join();
System.out.println(t.getState() + " " + t.getName());`, ['RUNNABLE TERMINATED mail-1', 'NEW TERMINATED mail-1', 'NEW WAITING mail-1', 'NEW RUNNABLE mail-1'], 1, 'NEW before start(), TERMINATED after the end.'],
  ['o', `Object lock = new Object();
Thread t = new Thread(() -> { synchronized (lock) { } });
synchronized (lock) {
    t.start();
    while (t.getState() != Thread.State.BLOCKED) Thread.sleep(1);
    System.out.print(t.getState() + " ");
}
t.join();
System.out.println(Thread.holdsLock(lock));`, ['WAITING false', 'BLOCKED true', 'BLOCKED false', 'RUNNABLE false'], 2, 'It waits for a synchronized; afterwards main no longer holds the lock.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Thread t = new Thread(() -> { lock.lock(); lock.unlock(); });
lock.lock();
t.start();
while (!lock.hasQueuedThread(t) || t.getState() == Thread.State.RUNNABLE) Thread.sleep(1);
System.out.println(t.getState() + " " + lock.isHeldByCurrentThread());
lock.unlock();
t.join();`, ['WAITING true', 'BLOCKED true', 'TIMED_WAITING true', 'WAITING false'], 0, 'ReentrantLock parks the thread, so it is WAITING and not BLOCKED.'],
  ['o', `System.out.println(Integer.toHexString(5213) + " " + Integer.parseInt("145d", 16));`, ['5213 145', '0x145d 5213', '145D 5213', '145d 5213'], 3, 'The conversion between top and an older dump.'],
  ['o', `long[] ids = java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads();
System.out.println(ids == null ? "none" : ids.length + " threads");`, ['0 threads', 'none', '1 threads', 'NullPointerException'], 1, 'The method returns null and not an empty array: check it.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
            Future<String> f = pool.submit(() -> {
                Future<String> sub = pool.submit(() -> "sub");
                try { return sub.get(300, TimeUnit.MILLISECONDS); }
                catch (TimeoutException e) { return "timeout, done=" + sub.isDone(); }
            });
            System.out.println(f.get());
        }
    }
}`, ['sub', 'timeout, done=true', 'timeout, done=false', 'RejectedExecutionException'], 2, 'The only thread waits for a task that only it could execute.'],
  ['o', `List<String> top = List.of("getConnection", "getConnection", "socketRead0", "getConnection", "take");
Map<String, Long> g = top.stream().filter(s -> !s.equals("take")).collect(Collectors.groupingBy(s -> s, TreeMap::new, Collectors.counting()));
System.out.println(g);`, ['{getConnection=3, socketRead0=1}', '{getConnection=3, socketRead0=1, take=1}', '{socketRead0=1, getConnection=3}', '[getConnection, socketRead0]'], 0, 'Leave out idle ones, group, count.'],
  ['o', `Thread t = new Thread(() -> { try { Thread.sleep(10_000); } catch (InterruptedException e) { System.out.print("woken "); } });
t.start();
while (t.getState() != Thread.State.TIMED_WAITING) Thread.sleep(1);
System.out.print(t.getState() + " ");
t.interrupt(); t.join();
System.out.println(t.isAlive());`, ['WAITING woken false', 'TIMED_WAITING false', 'BLOCKED woken true', 'TIMED_WAITING woken false'], 3, 'sleep has a time limit, hence TIMED_WAITING.'],
  ['o', `Thread v = Thread.ofVirtual().name("order-", 7).start(() -> { });
v.join();
System.out.println(v.getName() + " " + v.isDaemon() + " [" + Thread.startVirtualThread(() -> { }).getName() + "]");`, ['order-7 false []', 'order-7 true []', 'order- true [virtual-1]', 'order-7 true [Thread-0]'], 1, 'Virtual threads are always daemons and have no name unless you give one.'],
  ['o', `StackTraceElement[] st = Thread.currentThread().getStackTrace();
System.out.println(st[0].getMethodName() + " " + st[1].getMethodName() + " " + st.length);`, ['main getStackTrace 2', 'getStackTrace main 2', 'main main 1', 'run main 3'], 1, 'The newest call is at the top, as in the dump.'],
  ['o', `Object a = new Object();
synchronized (a) {
    Thread t = new Thread(() -> System.out.print(Thread.holdsLock(a) + " "));
    t.start(); t.join();
    System.out.println(Thread.holdsLock(a));
}`, ['true true', 'false false', 'false true', 'true false'], 2, 'A monitor belongs to one thread.'],
  ['o', `Map<String, Long> t1 = Map.of("exec-1", 100L, "report-2", 5_000L, "mail", 10L), t2 = Map.of("exec-1", 130L, "report-2", 14_900L, "mail", 10L);
String hot = t2.keySet().stream().max(Comparator.comparingLong(k -> t2.get(k) - t1.get(k))).get();
System.out.println(hot + " " + (t2.get(hot) - t1.get(hot)) / 10_000.0);`, ['report-2 0.99', 'report-2 1.49', 'exec-1 0.003', 'report-2 0'], 0, '9900 ms of CPU in 10 s: almost a whole core.'],
  ['t', 'A service no longer answers, with the CPU at 3 %. Describe your approach.', 'First secure: three dumps with `jcmd <pid> Thread.print` ten seconds apart (with virtual threads Thread.dump_to_file), save metrics. If customers are waiting, then restart or take the instance out. With little CPU the threads are waiting; the question is for what.\nGroup the threads by their topmost frames and sort out idle pool threads. Typically a large group waits for one thing (connection, lock, future) and a small group holds it and is elsewhere, e.g. in a remote call without a timeout. This small group is the cause. Then cure: timeouts, remote calls outside the transaction, fixed lock order, separate pools; and an alarm for exhausted pools.'],
  ['t', 'One core is constantly at 100 %. How do you find the line of code?', '`top -H -p <pid>` shows the CPU per thread; note the number of the hottest thread. In the dump look for the entry with this `nid` (convert to hexadecimal depending on the version); there are its name and stack. With two more dumps check whether it is always in the same method. Alternatively compare `cpu=` of all entries between two dumps.\nIf it is a GC or compiler thread, the subject is memory or warm-up. If it is our own code, typical causes are a regular expression with backtracking, a loop with a condition that never becomes false, a retry without a pause, or a HashMap shared by several threads. If the load is spread over many threads, a flame graph is the better tool.'],
  ['t', 'Explain the states BLOCKED, WAITING, TIMED_WAITING and RUNNABLE in a dump.', 'BLOCKED: the thread wants to enter a synchronized block whose monitor another thread holds. WAITING: it waits without a limit for a signal: Object.wait, Thread.join, LockSupport.park, and thereby also ReentrantLock, queues and futures. TIMED_WAITING: the same with a limit, or sleep.\nRUNNABLE means that from the JVM’s view it could run. It may be computing, waiting for a CPU, or sitting in a native call such as reading from a socket, without any CPU consumption. So the state alone is not enough: the topmost frames and the value cpu= tell what is really going on.'],
  ['t', 'What is the difference between lock contention and a deadlock, and how do you see each?', 'With contention many threads want the same lock; the holder changes and all make progress, only slowly. In several dumps the address is the same, the holder different. The throughput does not increase with additional threads. Cure: less work under the lock, above all no I/O, finer locks, concurrent collections.\nWith a deadlock two or more threads wait in a circle for each other’s locks and never go on. The dumps are identical, and the JVM writes “Found one Java-level deadlock” with the parties. Cure: always acquire locks in the same order, or tryLock with a limit. An exhausted pool in which tasks wait for subtasks looks similar, but is not reported.'],
  ['t', 'Why can a task that waits for another task in the same thread pool block everything?', 'If all threads of the pool execute tasks that call `get()` on subtasks, and the subtasks are in the queue of the same pool, then no thread is free to execute them. All wait for ever. With small load it works, as there is still a free thread; under load it suddenly stands still. The dump shows all pool threads in FutureTask.get, but no reported deadlock.\nCures: separate pools for outer and inner tasks, combine with CompletableFuture instead of waiting, a ForkJoinPool (whose join executes other tasks), or virtual threads, where each task has its own thread. And in any case a time limit for get().'],
  ['t', 'What changes in the analysis when an application uses virtual threads?', 'jstack and Thread.print show only platform threads, i.e. the carriers, which are mostly idle. For the virtual ones you need `jcmd <pid> Thread.dump_to_file` in text or JSON format; newer versions also contain the locks. top -H shows only the carriers, and automatic deadlock detection does not include virtual threads.\nSome patterns remain: thousands of threads waiting for a semaphore or the connection pool while a few hold it. New ones are carriers busy with CPU work, so that the others starve, and (up to Java 23) pinning in synchronized, visible through the JFR event jdk.VirtualThreadPinned. Give the threads names when creating them.'],
  ['t', 'How can an application notice that it is stuck, and what should it then do?', 'From the inside: a watchdog thread regularly checks whether requests have been running for longer than, say, 30 seconds, and whether `ThreadMXBean.findDeadlockedThreads()` returns something. Then it writes a dump with dumpAllThreads into the log, at most once every few minutes. The watchdog needs its own thread and must not use the same pool.\nFrom outside: the liveness probe should only fail if a restart really helps; it must not depend on the database, otherwise all instances restart together. Before the restart a preStop hook may save a dump. Alarms on active threads, pending connections and p99 report the matter earlier.'],
  ['t', 'Why are timeouts the most important protection against hanging services?', 'Nearly every “everything hangs” incident begins with a remote system which answers slowly or not at all. Without a timeout every caller keeps its thread, its connection and its locks, until a pool is empty; then even requests that do not need the slow system at all are stuck. The disturbance spreads from service to service.\nA timeout limits the damage: after two seconds the thread is free again, and an error can be handled. One needs several: connect, read, waiting time for the pool, transaction. In addition a circuit breaker, so that one does not even try for a while, and separate pools (bulkheads). Many libraries have no limit by default: set it explicitly.'],
  ['t', 'What can you conclude from a single thread dump and what not?', 'You can see which locks are held at this moment, who waits for whom, how the threads are distributed over typical places, and since Java 11 how much CPU time each thread has consumed in its life. A real deadlock is proved by a single dump, as it cannot dissolve.\nNot visible is how long a thread has been in a place. A thread in a JDBC call may be there for a millisecond or a minute; a lock may be held by chance. For this you need two or three dumps at intervals and the comparison of stack and cpu=. For statistical questions (where does the time go?) a profiler with thousands of samples is the right tool.'],
  ['t', 'A colleague proposes increasing the connection pool from 10 to 100 because threads wait for connections. What do you answer?', 'First the question what the ten holders are doing. If they are waiting for a slow remote call inside the transaction, 100 connections would be used up just as quickly, only the standstill comes a little later, and the database has to carry 100 connections, which makes it slower for everybody.\nA database works best with few active connections, roughly twice the number of its cores. So measure the holding time: short transactions, no remote calls and no calculations within, indexes for slow queries, a timeout for getting a connection. Only if the holding time is short and the database still has reserves does one raise the pool carefully, with a load test.'],
  ['c', 'Grouping a thread dump', 'Write `class Dump` with `static Map<String, Integer> group(String dump)`: the number of threads per **topmost frame** (text after `at ` up to the bracket), sorted by name. Entries are separated by blank lines, the first line begins with `"`. Idle pool threads (some frame contains `ThreadPoolExecutor.getTask`) and entries without a frame are left out.', `import java.util.*;

class Dump {
    static Map<String, Integer> group(String dump) { return new TreeMap<>(); }
}`, `String d = """
    "exec-1" #1 daemon
       java.lang.Thread.State: TIMED_WAITING (parking)
            at com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:181)
            at com.shop.OrderDao.load(OrderDao.java:20)

    "exec-2" #2 daemon
       java.lang.Thread.State: RUNNABLE
            at sun.nio.ch.Net.poll(Native Method)
            - locked <0x01> (a java.lang.Object)
            at com.shop.PaymentClient.call(PaymentClient.java:9)

    "exec-3" #3 daemon
       java.lang.Thread.State: TIMED_WAITING (parking)
            - parking to wait for <0x02>
            at com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:181)

    "pool-1" #4
       java.lang.Thread.State: WAITING (parking)
            at jdk.internal.misc.Unsafe.park(Native Method)
            at java.util.concurrent.ThreadPoolExecutor.getTask(ThreadPoolExecutor.java:1090)

    "VM Thread" os_prio=0
    """;
checkEq("{com.zaxxer.hikari.pool.HikariPool.getConnection=2, sun.nio.ch.Net.poll=1}", Dump.group(d).toString(), "groups");
checkEq("{}", Dump.group("").toString(), "empty");
checkEq("{a.B.c=1}", Dump.group("\\"t\\" #1\\n   at a.B.c(B.java:1)").toString(), "without a line end");`, `import java.util.*;

class Dump {
    static Map<String, Integer> group(String dump) {
        Map<String, Integer> out = new TreeMap<>();
        for (String entry : dump.split("\\\\R\\\\s*\\\\R")) {
            if (!entry.strip().startsWith("\\"") || entry.contains("ThreadPoolExecutor.getTask")) continue;
            for (String line : entry.split("\\\\R")) {
                String l = line.strip();
                if (l.startsWith("at ")) {
                    out.merge(l.substring(3, l.indexOf('(')), 1, Integer::sum);
                    break;
                }
            }
        }
        return out;
    }
}`],
  ['c', 'Finding the circle', 'Write `class Locks` with `static List<String> deadlock(Map<String, String> holder, Map<String, String> wants)`: `holder` lock → thread that holds it, `wants` thread → lock it waits for. Returns the threads of a circle, starting with the alphabetically first one, then in the direction “waits for”; an empty list if there is none. There is at most one circle; threads that merely wait for the circle do **not** belong to it.', `import java.util.*;

class Locks {
    static List<String> deadlock(Map<String, String> holder, Map<String, String> wants) { return List.of(); }
}`, `checkEq(List.of("A", "B"), Locks.deadlock(Map.of("1", "A", "2", "B"), Map.of("A", "2", "B", "1")), "two threads");
checkEq(List.of(), Locks.deadlock(Map.of("1", "A", "2", "B"), Map.of("A", "2")), "only waiting");
checkEq(List.of("A", "C", "B"), Locks.deadlock(Map.of("1", "A", "2", "B", "3", "C"), Map.of("A", "3", "C", "2", "B", "1")), "three threads, direction");
checkEq(List.of("B", "C"), Locks.deadlock(Map.of("2", "B", "3", "C"), Map.of("A", "2", "B", "3", "C", "2")), "A waits for the circle but is not part of it");
checkEq(List.of(), Locks.deadlock(Map.of(), Map.of("A", "1")), "nobody holds the lock");
checkEq(List.of(), Locks.deadlock(Map.of(), Map.of()), "empty");`, `import java.util.*;

class Locks {
    static List<String> deadlock(Map<String, String> holder, Map<String, String> wants) {
        for (String start : new TreeSet<>(wants.keySet())) {
            List<String> path = new ArrayList<>();
            String t = start;
            while (t != null && !path.contains(t)) {
                path.add(t);
                String lock = wants.get(t);
                t = lock == null ? null : holder.get(lock);
            }
            if (start.equals(t)) return path;
        }
        return List.of();
    }
}`],
  ['c', 'A watchdog', 'Write `class Watchdog` with `Watchdog(long limitMillis)`, `void begin(Thread t, long now)`, `void end(Thread t)` and `List<String> stuck(long now)`: the names of the threads whose work has been running for **more than** the limit, the longest first. Each thread is reported **only once** per begin. The class must be thread-safe.', `import java.util.*;

class Watchdog {
    private final Map<Thread, Long> running = new HashMap<>();
    Watchdog(long limitMillis) { }
    void begin(Thread t, long now) { running.put(t, now); }
    void end(Thread t) { }
    List<String> stuck(long now) { return new ArrayList<>(); }
}`, `Watchdog w = new Watchdog(100);
Thread a = new Thread("a"), b = new Thread("b"), c = new Thread("c");
w.begin(a, 50); w.begin(b, 0); w.begin(c, 300);
checkEq(List.of(), w.stuck(100), "exactly the limit is still fine for b");
checkEq(List.of("b"), w.stuck(101), "b is over it");
checkEq(List.of("a"), w.stuck(200), "b is not reported twice");
checkEq(List.of(), w.stuck(201), "nothing new");
w.end(a); w.begin(a, 400);
w.end(c);
checkEq(List.of("a"), w.stuck(600), "new begin, new report; c has ended");
w.begin(b, 1000); w.begin(c, 900);
checkEq(List.of("c", "b"), w.stuck(2000), "longest first");
Watchdog many = new Watchdog(1);
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 2000; k++) { many.begin(Thread.currentThread(), k); many.end(Thread.currentThread()); } }); }
for (Thread t : ts) t.start();
for (int i = 0; i < 200; i++) many.stuck(0);
for (Thread t : ts) t.join();
checkEq(List.of(), many.stuck(1_000_000), "all have ended");`, `import java.util.*;

class Watchdog {
    private record Work(String name, long since) { }
    private final long limit;
    private final Map<Thread, Work> running = new HashMap<>();
    private final Set<Thread> reported = new HashSet<>();
    Watchdog(long limitMillis) { limit = limitMillis; }
    synchronized void begin(Thread t, long now) { running.put(t, new Work(t.getName(), now)); reported.remove(t); }
    synchronized void end(Thread t) { running.remove(t); reported.remove(t); }
    synchronized List<String> stuck(long now) {
        List<Work> found = new ArrayList<>();
        running.forEach((t, w) -> { if (now - w.since() > limit && reported.add(t)) found.add(w); });
        found.sort(Comparator.comparingLong(Work::since));
        return new ArrayList<>(found.stream().map(Work::name).toList());
    }
}`, { local: 'real threads' }],
],
'graalvm-native': [
  ['m', 'What is a native image?', ['A Docker image with a JDK', 'An executable compiled in advance from everything reachable from main', 'A heap dump', 'A jar with C libraries'], 1, 'No JVM, no interpreter, no JIT.'],
  ['m', 'Where does most of the time go when a typical Spring Boot service starts?', ['Loading classes, scanning and creating beans, in cold code', 'Starting the JVM itself', 'The garbage collection', 'Opening the port'], 0, 'The JVM alone needs about 40 ms.'],
  ['m', 'What does the AOT cache of Java 24/25 store?', ['The whole process', 'A native executable', 'Classes in loaded and linked form, since 25 also method profiles', 'The results of requests'], 2, 'It is created in a training run.'],
  ['m', 'What do you lose when you use an AOT cache?', ['Reflection', 'Agents', 'Peak speed', 'No features; you only need a training run'], 3, 'It remains a normal JVM.'],
  ['m', 'What does CRaC restore?', ['Only the classes', 'A whole warmed-up process including compiled code', 'The database', 'The last jar'], 1, 'Therefore full speed straight after the start.'],
  ['m', 'What must be done before a CRaC checkpoint?', ['Close open connections and files', 'Delete the heap', 'Switch off the JIT', 'Unload all classes'], 0, 'And reopen them after the restore.'],
  ['m', '`Class.forName(config.get("codec"))` fails in a native image. Why?', ['Class.forName does not exist there', 'The class is too large', 'The analysis did not see the class and left it out', 'A jar is missing on the classpath'], 2, 'It needs reachability metadata.'],
  ['m', 'What does the tracing agent do?', ['It measures the CPU', 'It encrypts the program', 'It compiles the native image', 'It notes in a normal run which classes are used reflectively'], 3, 'It then writes the metadata.'],
  ['m', 'Why is the peak speed of a native image usually lower than that of the JVM?', ['It has no garbage collector', 'There is no profile from the running program for speculation', 'It only uses one core', 'It interprets the code'], 1, 'PGO narrows the gap.'],
  ['m', 'What is PGO?', ['Building again with a profile from an instrumented run', 'A garbage collector', 'A plug-in for Maven', 'A picture format'], 0, 'Profile-guided optimization.'],
  ['m', 'Which application benefits most from a native image?', ['A nightly batch of two hours', 'A service with a 16 GB heap', 'A command line tool', 'A monolith running for months'], 2, 'Quick start, no JDK needed.'],
  ['m', 'What happens to `static final Instant START = Instant.now()` in a class initialized at build time?', ['It is calculated at each start', 'The build fails', 'It is null', 'It contains the time of the build'], 3, 'Hence your own classes are initialized at run time by default.'],
  ['m', 'When are `@Profile` and `@ConditionalOnProperty` evaluated in a native Spring Boot application?', ['On every request', 'During the AOT step of the build', 'At every start', 'Never'], 1, 'So you cannot turn on other beans at the start.'],
  ['m', 'Does a native image have a garbage collector?', ['Yes, it is linked in', 'No, memory is never freed', 'No, one has to call free', 'Only under Windows'], 0, 'Serial by default.'],
  ['m', 'Which project brings quicker starts to OpenJDK itself?', ['Loom', 'Valhalla', 'Leyden', 'Panama'], 2, 'AOT cache in 24, 25 and 26.'],
  ['m', 'Why should tests also run as a native program?', ['They run faster', 'Maven demands it', 'Otherwise there is no report', 'Missing metadata only shows up there'], 3, 'On the JVM the same code works.'],
  ['m', 'What is the cheapest first measure against a slow start?', ['Native image', 'Remove unnecessary start-up work', 'CRaC', 'Another language'], 1, 'Afterwards the AOT cache.'],
  ['m', 'What is typical for the build of a native image?', ['Minutes and several gigabytes of memory', 'Less than a second', 'It needs no JDK', 'The result runs on every platform'], 0, 'And one build per operating system and CPU.'],
  ['m', 'What does “GraalVM” **not** stand for?', ['A JIT compiler written in Java', 'native-image', 'A database', 'A runtime for several languages'], 2, 'The name covers three different things.'],
  ['m', 'What does a permanently warm instance (provisioned concurrency) do?', ['It makes the code faster', 'It saves money', 'It replaces tests', 'It avoids the cold start in return for a fixed price'], 3, 'Sometimes cheaper than rebuilding everything.'],
  ['o', `class A { static { System.out.print("A "); } static final int X = 5; static int y = 6; }
public class Main {
    public static void main(String[] args) {
        System.out.print(A.X + " ");
        System.out.println(A.y);
    }
}`, ['A 5 6', '5 A 6', '5 6', 'A 5 A 6'], 1, 'X is a constant and is inserted by javac; only y initializes the class.'],
  ['o', `Map<String, Supplier<List<Integer>>> reg = new TreeMap<>(Map.of("array", ArrayList::new, "linked", LinkedList::new));
List<Integer> a = reg.get("array").get(), b = reg.get("array").get();
a.add(1);
System.out.println(a + " " + b + " " + reg.keySet());`, ['[1] [1] [array, linked]', '[] [] [array, linked]', '[1] [] [array, linked]', '[1] [] [linked, array]'], 2, 'Each call of the supplier creates a new object.'],
  ['o', `for (String n : List.of("java.util.ArrayList", "java.util.Nothing"))
    try { System.out.println(Class.forName(n).getSimpleName()); }
    catch (ClassNotFoundException e) { System.out.println("missing " + e.getMessage()); }`, ['ArrayList\nmissing java.util.Nothing', 'ArrayList\nmissing null', 'java.util.ArrayList\nmissing Nothing', 'ArrayList\nNothing'], 0, 'The message is the name looked for.'],
  ['o', `System.out.println(System.getProperty("org.graalvm.nativeimage.imagecode"));
System.out.println(System.getProperty("java.version") != null);`, ['runtime\ntrue', 'buildtime\ntrue', '\ntrue', 'null\ntrue'], 3, 'On a normal JVM this property does not exist.'],
  ['o', `Random original = new Random(42);
original.nextInt();                                  // the process has been warmed up
Random copy1 = new Random(42), copy2 = new Random(42);
copy1.nextInt(); copy2.nextInt();                    // two restored copies with the same state
System.out.println(copy1.nextInt(1000) == copy2.nextInt(1000));`, ['false', 'true', '42', 'depends on chance'], 1, 'Same state, same numbers: this is what happens to restored copies of a process.'],
  ['o', `int jvmStart = 4000, jvmPer = 10, natStart = 80, natPer = 14;
int n = 0;
while (natStart + (long) n * natPer <= jvmStart + (long) n * jvmPer) n++;
System.out.println(n);`, ['400', '392', '981', '3920'], 2, '3920 / 4 = 980: up to there native is at least as fast, from the 981st request on the JVM.'],
  ['o', `enum Mode { JVM, AOT_CACHE, CRAC, NATIVE }
public class Main {
    static Mode pick(boolean shortLived, boolean needsAgents) {
        if (!shortLived) return Mode.AOT_CACHE;
        return needsAgents ? Mode.CRAC : Mode.NATIVE;
    }
    public static void main(String[] args) {
        System.out.println(pick(true, false) + " " + pick(false, true) + " " + pick(true, true));
    }
}`, ['NATIVE AOT_CACHE CRAC', 'NATIVE CRAC CRAC', 'AOT_CACHE NATIVE CRAC', 'NATIVE AOT_CACHE JVM'], 0, 'The lifetime decides first.'],
  ['o', `class Lazy {
    static int loads = 0;
    static class Holder { static final String DATA = load(); }
    static String load() { loads++; return "data"; }
    static String get() { return Holder.DATA; }
}
public class Main {
    public static void main(String[] args) {
        System.out.print(Lazy.loads + " ");
        Lazy.get(); Lazy.get();
        System.out.println(Lazy.loads);
    }
}`, ['1 1', '0 2', '0 0', '0 1'], 3, 'The holder class is only initialized on first use, and only once. This saves start-up time.'],
  ['o', `var in = Main.class.getResourceAsStream("/does/not/exist.html");
System.out.println(in);
System.out.println(Main.class.getResource("Main.class") != null);`, ['FileNotFoundException', 'null\ntrue', 'null\nfalse', '\ntrue'], 1, 'A missing resource gives null. In a native image this also applies to resources which were not announced.'],
  ['o', `Runtime.getRuntime().addShutdownHook(new Thread(() -> System.out.println("close pool")));
System.out.println("work");`, ['work\nclose pool', 'close pool\nwork', 'work', 'close pool'], 0, 'The hook runs at the end. With CRaC you need beforeCheckpoint instead, as the process does not end.'],
  ['o', `long[] ms = {40, 1500, 2400, 20};
long sum = LongStream.of(ms).sum();
System.out.println(sum + " ms, work " + ms[3] * 100.0 / sum + " %");`, ['3960 ms, work 0.5 %', '3960 ms, work 0 %', '3960 ms, work 0.5050505050505051 %', '3940 ms, work 0.5 %'], 2, 'One half of a percent of the cold start is useful work.'],
  ['o', `interface Codec { String name(); }
record Gzip() implements Codec { public String name() { return "gzip"; } }
public class Main {
    public static void main(String[] args) throws Exception {
        Codec c = (Codec) Class.forName("Gz" + "ip").getDeclaredConstructor().newInstance();
        System.out.println(c.name() + " " + c);
    }
}`, ['Gzip gzip', 'gzip Gzip', 'ClassNotFoundException', 'gzip Gzip[]'], 3, 'A record without components prints as Gzip[].'],
  ['t', 'What is a native image, and what is different from running on the JVM?', 'GraalVM’s native-image analyses the program starting from main, determines all reachable classes and methods, and compiles them to machine code for one platform. The executable contains a small runtime with a garbage collector and thread handling, but no interpreter, no class loading and no JIT. Selected classes can already be initialized during the build.\nConsequences: start in tens of milliseconds, less memory, smaller attack surface and container; on the other hand long builds, the closed world assumption with metadata for reflection, lower peak speed without a profile, other tools, and one build per platform.'],
  ['t', 'Explain the closed world assumption and how you deal with it.', 'During the build everything that will ever be executed has to be known; no class can be added later. Static analysis sees `new`, method calls and constant names, but not names from configuration files, dynamic proxies, resources or deserialized types. These are missing at run time, and the result is ClassNotFoundException or empty JSON.\nRemedies: metadata in META-INF/native-image, provided by libraries or the shared metadata repository, recorded with the tracing agent in test runs, or generated by the framework (Spring’s RuntimeHints). Even better is avoiding reflection: registries with constructor references, code generation at build time. And run the tests natively, as the error does not occur on the JVM.'],
  ['t', 'Compare AOT cache, CRaC and native image.', 'The AOT cache (OpenJDK, from 24) stores classes in linked form and, from 25, profiles. Start about half as long, everything else unchanged, small effort; so it suits any service. CRaC restores a warm process, about 100 ms and full speed at once; but Linux, special builds, and you have to handle connections, secrets and random seeds.\nNative image compiles in advance: likewise about 100 ms, in addition much less memory and no JDK; the price is long builds, metadata, restricted tools, and lower peak throughput. Order: first clear out, then AOT cache, and only if that is not enough one of the others, native for functions and tools.'],
  ['t', 'Is a native image faster than the JVM? Answer in a differentiated way.', 'At the start, clearly: 0.1 instead of 2 to 4 seconds, and full speed from the first request, as nothing has to warm up. In total work over a short life (seconds to a few minutes) it usually wins too, and it needs far less memory.\nUnder continuous load the JVM usually catches up and overtakes, as C2 optimizes with the real profile and speculates; typically native reaches 60 to 90 % of its throughput, and with PGO nearly the same. For large heaps the serial collector of the free edition is an additional disadvantage. So the lifetime and load profile decide, and a measurement with your own application.'],
  ['t', 'What dangers does initialization at build time have?', 'Static initializers then run on the build machine, and their result is written into the executable. Everything which depends on the time or environment is thereby frozen: Instant.now(), environment variables, host names, file paths, the number of processors. Random generators get a fixed state, i.e. predictable tokens. Secrets read in this way lie in the file in clear text.\nTherefore GraalVM initializes application classes at run time by default, and you permit build time for single harmless classes, for example tables of constants. Open files, threads and sockets are not allowed in the stored heap at all; the build stops with an error message.'],
  ['t', 'Your function needs four seconds for the first call. What do you do, in which order?', 'First measure who suffers: share of cold starts, p99, is it a user or a queue? Then where the time goes: classes, context, connections. Remove what is superfluous: starters, scans, schema checks, eager connections; give more memory or CPU, as on many platforms CPU is linked to it.\nNext AOT cache/CDS, and on Lambda SnapStart, as both need hardly any change of code. If this is not enough: native image, possibly with a leaner framework. Alternatively money or architecture: a provisioned warm instance, or processing via a queue. After every step measure again and stop when the goal has been reached.'],
  ['t', 'Why do Spring, Hibernate and Jackson have difficulties with native images, and how are they solved?', 'They live on dynamics: finding beans by scanning, setting fields and calling constructors by reflection, creating proxies with CGLIB at run time, reading annotations and resources. The static analysis sees nothing of this, and no class can be generated at run time.\nSpring Boot 3 executes an AOT step during the build: the context is prepared, bean definitions are written as Java code, proxies generated in advance and hints for reflection recorded. Hibernate enhances classes at build time, Jackson types get hints (@RegisterReflectionForBinding). The price: profiles and conditions are fixed at build time, and own reflection needs RuntimeHints.'],
  ['t', 'What has to be considered for security and state with CRaC or SnapStart?', 'The snapshot contains the whole heap: database passwords, tokens, keys, possibly data of customers used for warming up. The file has to be protected like a secret, and credentials should be loaded only after the restore or exchanged then. All copies start from the same state: random generators, unique ids and caches are identical, so newly seed in afterRestore; SecureRandom with a system source is usually taken care of.\nTimes are old: expired tokens, caches with TTL, clocks measured with nanoTime. And connections are dead, so close pools before the checkpoint and open them afterwards. Components implement the Resource interface for this purpose.'],
  ['t', 'What is project Leyden, and why does it matter although native-image exists?', 'Leyden is the OpenJDK project for a better start, warm-up and footprint. It moves work from the run into an earlier phase, without excluding features of Java. The first results: the AOT cache with loaded and linked classes (24, JEP 483), simpler use and method profiles (25, JEP 514/515), and support for further garbage collectors (26, JEP 516).\nThe difference from native image: if an assumption is wrong, for instance another class appears, the JVM continues normally. Reflection, agents and the JIT remain. It therefore does not reach 30 ms but gets every existing application forward with two options, and the gap becomes smaller with each version.'],
  ['t', 'When would you advise against a native image?', 'With long-running services under constant load, in which the start happens twice a day behind a rolling deployment anyway: there the higher peak speed, mature garbage collectors and the familiar tools of the JVM count. Also if many libraries with reflection or generated classes have no metadata, or if agents for monitoring are mandatory.\nFurther reasons: a team without the time to maintain native tests and metadata; CI with scarce resources, as each build needs minutes and gigabytes; or the need to activate beans by profile at the start. In these cases AOT cache, warm-up requests and a small jlink image give the greater part of the benefit at a fraction of the effort.'],
  ['c', 'Registry instead of reflection', 'Write `class Registry<T>` with `Registry<T> add(String name, java.util.function.Supplier<? extends T> maker)` (chained; a duplicate name → `IllegalStateException`) and `T create(String name)`: a **new** object every time; unknown name → `IllegalArgumentException` whose message contains all known names, sorted. Names are compared without regard to upper/lower case.', `import java.util.*;

class Registry<T> {
    Registry<T> add(String name, java.util.function.Supplier<? extends T> maker) { return this; }
    T create(String name) { return null; }
}`, `Registry<List<Integer>> r = new Registry<List<Integer>>().add("linked", LinkedList::new).add("Array", ArrayList::new);
check(r.create("array") instanceof ArrayList, "array");
check(r.create("LINKED") instanceof LinkedList, "upper case");
check(r.create("array") != r.create("array"), "new object every time");
try { r.create("tree"); check(false, "unknown"); }
catch (IllegalArgumentException e) { check(e.getMessage().contains("array") && e.getMessage().indexOf("array") < e.getMessage().indexOf("linked"), "message lists the names sorted: " + e.getMessage()); }
boolean dup = false;
try { r.add("ARRAY", ArrayList::new); } catch (IllegalStateException e) { dup = true; }
check(dup, "duplicate");`, `import java.util.*;

class Registry<T> {
    private final Map<String, java.util.function.Supplier<? extends T>> makers = new TreeMap<>();
    Registry<T> add(String name, java.util.function.Supplier<? extends T> maker) {
        if (makers.putIfAbsent(name.toLowerCase(Locale.ROOT), maker) != null) throw new IllegalStateException("duplicate: " + name);
        return this;
    }
    T create(String name) {
        var m = makers.get(name.toLowerCase(Locale.ROOT));
        if (m == null) throw new IllegalArgumentException("unknown: " + name + ", known: " + makers.keySet());
        return m.get();
    }
}`],
  ['c', 'Reachability analysis', 'Write `class Analysis` with `static Set<String> reachable(Map<String, List<String>> calls, String main, Set<String> hints)`: all methods that can be reached from `main` **or** from a hint (metadata), including these themselves, sorted. Names that begin with `reflect:` are calls the analysis does **not** see; they do not appear and are not followed.', `import java.util.*;

class Analysis {
    static Set<String> reachable(Map<String, List<String>> calls, String main, Set<String> hints) { return new TreeSet<>(); }
}`, `Map<String, List<String>> c = Map.of(
    "main", List.of("load", "reflect:Zstd"),
    "load", List.of("parse", "main"),
    "Zstd", List.of("nativeInit"),
    "unused", List.of("load"));
checkEq("[load, main, parse]", Analysis.reachable(c, "main", Set.of()).toString(), "without hints");
checkEq("[Zstd, load, main, nativeInit, parse]", Analysis.reachable(c, "main", Set.of("Zstd")).toString(), "with a hint");
checkEq("[x]", Analysis.reachable(Map.of(), "x", Set.of()).toString(), "only main");
Map<String, List<String>> deep = new HashMap<>();
for (int i = 0; i < 50_000; i++) deep.put("m" + i, List.of("m" + (i + 1)));
checkEq(50_001, Analysis.reachable(deep, "m0", Set.of()).size(), "long chain, no recursion");`, `import java.util.*;

class Analysis {
    static Set<String> reachable(Map<String, List<String>> calls, String main, Set<String> hints) {
        Set<String> seen = new TreeSet<>(hints);
        seen.add(main);
        Deque<String> todo = new ArrayDeque<>(seen);
        while (!todo.isEmpty())
            for (String next : calls.getOrDefault(todo.pop(), List.of()))
                if (!next.startsWith("reflect:") && seen.add(next)) todo.push(next);
        return seen;
    }
}`],
  ['c', 'Lazy instead of eager', 'Write `class Lazy<T>` with `Lazy(java.util.function.Supplier<T> load)`, `T get()` and `boolean loaded()`. The supplier runs only at the first `get()` and **exactly once**, also with several threads; `null` is a permitted value. If it throws an exception, this reaches the caller, and the next `get()` tries again.', `class Lazy<T> {
    private final T value;
    Lazy(java.util.function.Supplier<T> load) { value = load.get(); }
    T get() { return value; }
    boolean loaded() { return true; }
}`, `int[] n = {0};
Lazy<String> l = new Lazy<>(() -> "v" + ++n[0]);
checkEq(0, n[0], "nothing happens at the start");
check(!l.loaded(), "not loaded");
checkEq("v1", l.get(), "first get");
checkEq("v1", l.get(), "second get");
check(l.loaded(), "loaded");
int[] k = {0};
Lazy<String> nul = new Lazy<>(() -> { k[0]++; return null; });
nul.get(); nul.get();
checkEq(1, k[0], "null is loaded only once");
int[] tries = {0};
Lazy<Integer> flaky = new Lazy<>(() -> { if (++tries[0] == 1) throw new IllegalStateException("first"); return 7; });
boolean thrown = false;
try { flaky.get(); } catch (IllegalStateException e) { thrown = true; }
check(thrown && !flaky.loaded(), "exception passes through");
checkEq(7, flaky.get(), "second attempt");
var count = new java.util.concurrent.atomic.AtomicInteger();
Lazy<Integer> shared = new Lazy<>(() -> { try { Thread.sleep(20); } catch (InterruptedException e) { } return count.incrementAndGet(); });
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(shared::get); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(1, count.get(), "eight threads, one load");`, `class Lazy<T> {
    private java.util.function.Supplier<T> load;
    private T value;
    private volatile boolean done;
    Lazy(java.util.function.Supplier<T> load) { this.load = load; }
    T get() {
        if (!done) {
            synchronized (this) {
                if (!done) {
                    value = load.get();
                    load = null;
                    done = true;
                }
            }
        }
        return value;
    }
    boolean loaded() { return done; }
}`],
],
};
