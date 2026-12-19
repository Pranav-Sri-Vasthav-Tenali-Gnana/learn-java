import { lesson } from '../mk.js';
export default {
'jit-tiered': lesson({
  min: 22,
  learn: ['Explain why Java starts slowly and becomes fast', 'Name the five tiers and what triggers the next one', 'Describe inlining and why it enables the other optimizations', 'Explain deoptimization and when it is harmless', 'Read -XX:+PrintCompilation', 'Write code that the JIT can handle well'],
  met: ['Tier', 'Code runs as', 'Trigger'],
  boxes: [['interp', 'Interpreter', 'play', 'tier 0'], ['c1', 'C1', 'bolt', 'tiers 1–3, quick'], ['c2', 'C2', 'gear', 'tier 4, thorough'], ['cache', 'Code cache', 'chip', 'machine code']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE OF A METHOD', c: ['bytecode'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The same request takes 400 ms, then 4 ms',
      p: ['You deploy a new version. The first requests take 400 ms, after a minute the same request takes 4 ms. Nobody changed anything, the database is the same, the caches are nearly empty. A colleague suggests “warming up the server”, another one says Java is simply slow. Both describe a symptom, neither of them the cause.',
        'The cause is the **JIT compiler** (just in time). The JVM begins by interpreting bytecode, counts which methods are hot, and translates exactly those into machine code while the program is running. Whoever knows this process can explain slow starts, understand strange benchmark results, and knows why small methods are not a performance problem in Java.'],
      c: ['key', 'Java is compiled twice: javac makes bytecode, the JIT makes machine code of the hot part at run time.'], on: ['interp'], dim: ['c1', 'c2'], f: [['interp', 'c2', 'good', 'when hot']], o: { mem: { c: ['cold: 400 ms', 'warm: 4 ms'], hl: [0] } }, note: 'javac: .java → bytecode   ·   JIT: bytecode → machine code', m: ['0', 'bytecode', '-'] },
    { tag: 'THEORY', n: 'Interpreter', h: 'Starts at once, but every instruction costs',
      p: ['The interpreter takes one bytecode instruction after another and jumps to a ready-made piece of machine code for it. An `iadd` takes values from the operand stack in memory, adds, and puts the result back. That is 10 to 50 times slower than good machine code, in which the values simply remain in registers. In return there is no waiting: the class is loaded and runs.',
        'Why not translate everything in advance? Most of the code of an application runs once or a few times: configuration, start-up, rare error paths. Translating it would cost more than it saves. And while interpreting, the JVM learns something a compiler in advance cannot know: which branches are really taken, which classes really occur. This knowledge is called the **profile**.'],
      c: ['key', 'Only a small part of the code is hot. The JVM finds it by counting.'], on: ['interp'], o: { mem: { c: ['iload_1', 'iload_2', 'iadd', 'ireturn'], hl: [2] } }, note: '-Xint   // interpreter only: useful to see what the JIT contributes', m: ['0', 'bytecode', 'always'] },
    { tag: 'CONCEPT', n: 'C1 and C2', h: 'One compiler in a hurry, one that takes its time',
      p: ['HotSpot contains two JIT compilers. **C1** translates quickly and optimizes a little: its code is perhaps three times slower than the best possible, but it is ready after well under a millisecond. **C2** analyses thoroughly: inlining across many levels, escape analysis, loop unrolling, vector instructions. It needs ten times as long or more, and its code is the fast one.',
        'Both work in **their own threads** in the background. While they translate, the application continues with the old version. That is why a JVM with few CPUs starts particularly slowly: the compiler threads compete with your requests. In a container with half a CPU, the warm-up can easily take several minutes.'],
      c: ['tip', 'Too few CPUs hurt most at the start: JIT threads and requests share them.'], on: ['c1', 'c2'], f: [['c1', 'cache', 'good', 'quick'], ['c2', 'cache', 'good', 'thorough']], o: { mem: { c: ['“C1 CompilerThread0”', '“C2 CompilerThread0”'], hl: [0, 1] } }, note: 'You see both threads in every thread dump', m: ['1–4', 'machine code', 'counters'] },
    { tag: 'THEORY', n: 'Five tiers', h: 'The usual way: 0 → 3 → 4',
      p: ['Tiered compilation has been the default since Java 8 and combines both. Tier 0 is the interpreter. After 200 calls C1 takes over at **tier 3**: machine code which also collects the full profile, and is slowed down by that to some extent. After 5000 further calls C2 translates with this profile at **tier 4**. Loops count as well: those with many iterations make a method hot sooner.',
        'The other tiers are exceptions. **Tier 1** is C1 without a profile, for trivial methods such as getters, where C2 would not find anything better. **Tier 2** is C1 with few counters, used when the queue in front of C2 is long. The thresholds are adapted to the load, so do not rely on the exact number.'],
      c: ['key', 'Interpreter 200 calls, C1 with profile 5000 calls, then C2: the numbers are orders of magnitude, not a contract.'], on: ['interp', 'c1', 'c2'], f: [['interp', 'c1', 'good', '200'], ['c1', 'c2', 'good', '5000']], o: { mem: { c: ['0 interpreter', '1 C1 plain', '2 C1 light', '3 C1 full profile', '4 C2'], hl: [0, 3, 4] } }, note: '-XX:Tier3InvocationThreshold=200   ·   -XX:Tier4InvocationThreshold=5000', m: ['0 → 3 → 4', 'each time faster', 'calls + loops'], v: 'tiered by default: 8' },
    { tag: 'CONCEPT', n: 'OSR', h: 'Changing the engine while driving',
      p: ['A method called once with a loop of a billion iterations never reaches 200 calls. If only calls counted, it would remain in the interpreter for ever. So the JVM also counts the **back jumps** of loops. If the counter gets high enough, it translates the method with a special entry in the middle of the loop, takes over the local variables and continues in the machine code.',
        'This is called **on-stack replacement** (OSR). In the log you recognize it by the `%` and the bytecode position, such as `@ 4`. OSR code is sometimes less well optimized than a normal version. One more reason why a benchmark with one giant loop in `main` measures something different from your real application.'],
      c: ['tip', 'In the log: % means OSR, a loop was replaced while running.'], on: ['interp', 'c2'], f: [['interp', 'c2', 'good', 'mid-loop']], o: { mem: { c: ['i = 60 000', 'sum = …', 'jump into machine code'], hl: [2] } }, note: '79   16 %     3       J::loop @ 4 (25 bytes)', m: ['3, then 4', 'machine code', 'back jumps'] },
    { tag: 'THEORY', n: 'Inlining', h: 'The optimization which makes the others possible',
      p: ['Inlining replaces a call by the body of the called method. `sum += square(i)` becomes `sum += i * i`. The gain is not so much the saved call of some nanoseconds. It is that the compiler now sees **both pieces together**: it can calculate constants, drop double null checks, pull things out of the loop, and recognize that an object never leaves the method.',
        'C2 inlines methods of up to 35 bytes of bytecode practically always, hot ones up to 325 bytes, up to 15 levels deep. The size in **bytecode** matters, not in lines. This is why short methods are no drawback in Java but the contrary: a monster method of 8000 bytes or more is not compiled at all and remains in the interpreter for ever.'],
      c: ['key', 'Small methods are fast methods: at most 35 bytes always, hot ones up to 325 bytes.'], on: ['c2'], o: { mem: { c: ['call square(i)', '→ i * i', '→ loop without a call', '→ vector instructions'], hl: [1, 2, 3] } }, note: '-XX:MaxInlineSize=35   ·   -XX:FreqInlineSize=325   ·   HugeMethodLimit = 8000 bytes', m: ['4', 'one piece', 'size and heat'] },
    { tag: 'CONCEPT', n: 'Virtual calls', h: 'How many classes really occur?',
      p: ['`shape.area()` can end up in any subclass, so it cannot be inlined just like that. But the profile knows which classes have occurred at **this point of the code**. One class (monomorphic): C2 inlines its method and puts a cheap check of the class in front. Two (bimorphic): both inlined, with an if. From three on (megamorphic): a real call through the method table.',
        'The difference is not the 1 to 3 nanoseconds of the jump, but that inlining and everything based on it no longer happens. In normal application code this is irrelevant. In the innermost loop of a library with a billion calls it is measurable. `final` hardly helps here: the JVM knows the loaded subclasses anyway and sees for itself that there is no override.'],
      c: ['tip', 'What counts is the number of classes at one call site, not the number of implementations in the project.'], on: ['c2'], bad: ['interp'], o: { mem: { c: ['1 class: inlined', '2 classes: both inlined', '3+: call through the table'], hl: [2] } }, note: 'for (Shape s : shapes) total += s.area();', m: ['4', 'profile', 'classes per site'],
      table: [['Classes at the call site', 'Name', 'What C2 does'], ['1', 'monomorphic', 'check the class, inline'], ['2', 'bimorphic', 'if/else, inline both'], ['3 or more', 'megamorphic', 'call through vtable/itable; inlines one only if it clearly dominates']] },
    { tag: 'CONCEPT', n: 'Other tricks', h: 'What C2 makes of your loop',
      p: ['**Escape analysis**: an object which does not leave the method is broken up into its fields and never created (module M27). **Dead code**: a result that nobody uses is not calculated. **Range checks**: instead of checking the index for every element, it is checked once in front of the loop. **Unrolling and vectors**: four, eight or sixteen additions with one instruction.',
        '**Lock elision**: a lock on an object that no other thread can see is dropped. **Branch pruning**: a branch that has never been taken according to the profile is not translated at all; a trap is left in its place. These optimizations are the reason why hand tuning such as `i >> 1` instead of `i / 2` brings nothing. C2 knows these tricks and many more.'],
      c: ['warn', 'Dead code elimination removes whole benchmarks. See the next lesson.'], on: ['c2'], o: { mem: { c: ['escape analysis', 'dead code', 'range checks', 'vectors', 'pruned branches'], hl: [4] } }, note: 'for (int i = 0; i < a.length; i++) s += a[i];   // 8 ints per step with AVX2', m: ['4', 'much less code', '-'] },
    { tag: 'THEORY', n: 'Deoptimization', h: 'Betting, with a way back',
      p: ['C2 **speculates**. “Up to now only `Square` came by here.” “This value was never null.” “This class has no subclass.” On this basis it builds fast code with a cheap check. If the bet fails, the check triggers an **uncommon trap**: the JVM rebuilds the interpreter frame from the state of the registers and continues there, with the correct result.',
        'In the log this says `made not entrant`: nobody may enter this version any more. The method is then profiled and translated again, this time with the new knowledge. One deoptimization costs micro- to milliseconds and is completely normal, particularly at the beginning. It becomes a problem only when the same method gets into it again and again (“deoptimization storm”).'],
      c: ['key', 'Deoptimization is what allows C2 to be bold. A wrong guess costs time, never correctness.'], bad: ['c2'], on: ['interp'], f: [['c2', 'interp', 'bad', 'uncommon trap']], o: { mem: { c: ['bet: only Sq', 'Ci arrives', 'back to tier 0', 'translate again'], hl: [1, 2] } }, note: '153   25       4       J::sum (42 bytes)   made not entrant: uncommon trap', m: ['4 → 0 → 4', 'back and forth', 'bet lost'] },
    { tag: 'CODE', n: 'Reading the log', h: 'What -XX:+PrintCompilation says',
      p: ['Each line is one translation: milliseconds since the start, a serial number, marks, the tier, the method, its size in bytes of bytecode. The marks: `%` OSR, `s` synchronized, `!` has exception handlers, `n` native wrapper. `made not entrant` at the end means that this version is no longer used, often simply because a better one is ready.',
        'In the second tab you see a real excerpt. `square` with its 4 bytes appears at tier 3 and shortly afterwards at tier 4. `sum` is translated while the array contains only one class. Then two more classes come, the bet is lost, and `sum` gets a new version. For questions about inlining there is `-XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining`; the graphical viewer is called JITWatch.'],
      c: ['tip', '“made not entrant” is in most cases good news: tier 3 was replaced by tier 4.'], on: ['c1', 'c2', 'cache'], o: { mem: { c: ['ms', 'id', 'marks', 'tier', 'method', 'bytes'], hl: [3] } }, note: 'java -XX:+PrintCompilation Main | grep Shapes', m: ['column 3–4', '-', '-'] },
    { tag: 'PROBLEM', n: 'Surprises', h: 'Three things that puzzle people in production',
      p: ['**Exceptions without a stack trace.** If the same `NullPointerException` is thrown thousands of times from compiled code, C2 replaces it by a prepared exception without a stack trace. The log then shows only the name. Look for the first occurrence further up, or start with `-XX:-OmitStackTraceInFastThrow`. **A full code cache**: “CodeCache is full. Compiler has been disabled”; everything becomes slow.',
        '**Slow after hours**: the load changes, for instance a nightly job with other data types, and bets which had held all day fail. After a few seconds it is fine again. None of these is a reason to switch off the JIT. With `-Xint` the program becomes 10 to 50 times slower, and with `-Xcomp` (compile everything at once) the start takes far longer and the code is worse, since there is no profile.'],
      c: ['warn', 'A NullPointerException without a stack trace is the JIT, not your logger.'], bad: ['cache', 'c2'], o: { mem: { c: ['NPE, trace', 'NPE, trace', '…', 'NPE (no trace)'], hl: [3] } }, note: '-XX:-OmitStackTraceInFastThrow', m: ['4', '-', 'hot exception'] },
    { tag: 'TRADE-OFF', n: 'Warm-up', h: 'Living with the first minute',
      p: ['With rolling deployments every release goes through the warm-up. What helps: let the readiness probe become green only after some hundred typical requests have been sent to the instance itself; give the container enough CPU at the start; shift traffic slowly. A cache with classes and, from Java 25 on, **stored profiles** (AOT cache, JEP 515) lets C2 begin at once.',
        'For short-lived programs, such as command line tools and functions, it may be best never to get to C2: `-XX:TieredStopAtLevel=1` uses only C1, saves memory and start-up time, but reaches perhaps a third of the peak speed. Those who need an immediate start use a native image. We compare these in the last lesson of this module.'],
      c: ['tip', 'Send some hundred realistic requests before the instance reports “ready”.'], on: ['c1', 'c2', 'cache'], o: { mem: { c: ['start', 'warm-up requests', 'ready', 'traffic'], hl: [1] } }, note: 'java -XX:AOTCache=app.aot -jar app.jar   // classes + profiles (25)', m: ['0 → 4', 'first minute', '-'], v: 'profiles in the AOT cache: 25' },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about the JIT',
      p: ['“Is Java interpreted or compiled?” Both: compiled to bytecode, interpreted at first, hot methods translated to machine code at run time. “Why can a JIT be faster than C++ in places?” It knows the real profile and the real CPU, and may speculate because it can go back. “Why is it slower at the start?” It must first measure and then translate.',
        '“How would you make a method faster?” Measure first. Then: a better algorithm, fewer allocations, smaller methods so that inlining works. Not: `final` everywhere, hand-unrolled loops, or bit tricks. If somebody mentions `-XX:+AggressiveOpts`: this option has been gone since Java 13. The defaults are good; nearly all JIT options are for diagnosis.'],
      c: ['key', 'Profile, speculate, inline, and if necessary go back. These are the four words for the interview.'], on: ['interp', 'c1', 'c2', 'cache'], o: { mem: { c: ['profile', 'speculate', 'inline', 'deoptimize'], hl: [0, 1, 2, 3] } }, note: 'interpreted? compiled? both, one after the other', m: ['0–4', 'both', 'heat'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The JIT in one table',
      p: ['Measuring in the cold state means measuring the interpreter. Whoever measures in a careless loop measures what C2 has left over.',
        'That makes measuring Java an art of its own. The next lesson deals with the tool for it: JMH.'],
      c: ['key', 'Write clear, small methods. Measure warm. Leave the options alone.'], on: ['interp', 'c1', 'c2', 'cache'], note: '0 → 3 → 4, and back to 0 when a bet is lost', m: ['0–4', '-', '-'],
      table: [['Term', 'Meaning', 'Option to look at it'], ['Tier 0', 'interpreter', '-Xint'], ['Tier 3', 'C1 with full profile', '-XX:TieredStopAtLevel=3'], ['Tier 4', 'C2, peak speed', '-XX:+PrintCompilation'], ['OSR (%)', 'switch in the middle of a loop', '-XX:+PrintCompilation'], ['Inlining', 'body instead of call, ≤ 35 / 325 bytes', '-XX:+PrintInlining'], ['Deoptimization', 'bet lost, back to the interpreter', 'made not entrant: uncommon trap'], ['Code cache', '240 MB of machine code', 'jcmd <pid> Compiler.codecache']] },
  ],
  code: { title: 'JAVA', name: 'WarmUp.java', noviz: true, local: 'the browser JVM has a different JIT', src: `import java.lang.management.*;

public class Main {
    static int square(int x) { return x * x; }

    static long work(int n) {
        long sum = 0;
        for (int i = 0; i < n; i++) sum += square(i % 100);
        return sum;
    }

    static long nanos(int repeat) {                     // average time per call
        long t = System.nanoTime(), sink = 0;
        for (int i = 0; i < repeat; i++) sink += work(1_000);
        if (sink == 42) System.out.println("never");    // so that the result is used
        return (System.nanoTime() - t) / repeat;
    }

    public static void main(String[] args) {
        CompilationMXBean jit = ManagementFactory.getCompilationMXBean();
        System.out.println(jit.getName());

        long cold = nanos(5);                           // interpreter
        nanos(30_000);                                  // becomes hot: C1, then C2
        long warm = nanos(2_000);                       // machine code of C2

        // typical: cold 20000 ns, warm 600 ns
        System.out.println("at least 5 times faster when warm: " + (cold > 5 * warm));
        System.out.println("the JIT has worked: " + (jit.getTotalCompilationTime() > 0));
    }
}`, out: `HotSpot 64-Bit Tiered Compilers
at least 5 times faster when warm: true
the JIT has worked: true` },
  codes: [
    { title: 'SHELL', name: 'PrintCompilation', src: `$ java -XX:+PrintCompilation Shapes | grep Shapes::
 77   14       3       Shapes::square (4 bytes)            # C1 with profile
 77   15       4       Shapes::square (4 bytes)            # C2
 78   14       3       Shapes::square (4 bytes)   made not entrant: not used
 79   16 %     3       Shapes::loop @ 4 (25 bytes)         # % = OSR, in mid-loop
 79   17       3       Shapes::loop (25 bytes)
 80   18 %     4       Shapes::loop @ 4 (25 bytes)
 85   19       4       Shapes::loop (25 bytes)
104   23       3       Shapes::sum (42 bytes)
113   25       4       Shapes::sum (42 bytes)              # bet: only class Sq
--- two more classes in the array
153   25       4       Shapes::sum (42 bytes)   made not entrant: uncommon trap
153   32       4       Shapes::sum (42 bytes)              # new version for three classes
#ms   id  marks tier   method (bytes of bytecode)` },
    { title: 'JAVA', name: 'FastThrow.java', noviz: true, local: 'this is an optimization of C2', src: `public class Main {
    public static void main(String[] args) {
        String s = null;
        int withTrace = 0, without = 0;
        boolean firstHasTrace = false;
        for (int i = 0; i < 300_000; i++) {
            try {
                s.length();
            } catch (NullPointerException e) {
                boolean trace = e.getStackTrace().length > 0;
                if (i == 0) firstHasTrace = trace;
                if (trace) withTrace++; else without++;
            }
        }
        System.out.println("the first one has a stack trace: " + firstHasTrace);
        System.out.println("later ones have none: " + (without > 0));
        System.out.println("total: " + (withTrace + without));
    }
}`, out: `the first one has a stack trace: true
later ones have none: true
total: 300000` },
  ],
  quiz: [
    ['What is the usual path of a hot method?', ['Interpreter → C2 → C1', 'Interpreter → C1 with profile → C2', 'C2 from the first call', 'C1 without profile → interpreter'], 1, 'Tiers 0, 3, 4.'],
    ['What does `made not entrant: uncommon trap` mean?', ['The method contains an error', 'The code cache is full', 'The program is about to end', 'An assumption of C2 no longer holds; it continues in the interpreter'], 3, 'The result remains correct, the method is translated again.'],
    ['Why are small methods good for the JIT?', ['They can be inlined, and this makes further optimizations possible', 'They need no stack frame in the interpreter', 'They are compiled by javac', 'They are never deoptimized'], 0, 'Up to 35 bytes always, hot ones up to 325.'],
  ],
  cheat: ['0 interpreter → 3 C1 with profile (≈ 200 calls) → 4 C2 (≈ 5000 calls).', 'Loops count too: OSR, % in the log.', 'Inlining: ≤ 35 bytes, hot ≤ 325 bytes; methods over 8000 bytes are never compiled.', '1 or 2 classes per call site: inlined. 3 or more: real call.', 'Lost bet → deoptimization → interpreter → new version.', 'NPE without stack trace: -XX:-OmitStackTraceInFastThrow.', 'Warm up before “ready”; AOT cache with profiles since 25.'],
}),
'jmh-benchmarking': lesson({
  min: 22,
  learn: ['Say why System.nanoTime around a loop lies', 'Name the classic pitfalls: dead code, constants, warm-up, one JVM', 'Write a JMH benchmark with state, parameters and Blackhole', 'Read score, error and unit', 'Compare allocation with the gc profiler', 'Decide when a microbenchmark is the right tool'],
  met: ['Measures', 'Trap', 'Remedy'],
  boxes: [['naive', 'Hand-made loop', 'clock', 'nanoTime'], ['jmh', 'JMH', 'gauge', 'harness'], ['fork', 'Fork', 'server', 'fresh JVM'], ['result', 'Result', 'chart', 'score ± error']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MEASUREMENT', c: ['?'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“My version is 300 times faster!”',
      p: ['A colleague has replaced `String.format` by something of their own, put `System.nanoTime()` around a loop, and reports: 0.3 nanoseconds per call instead of 90. Great, isn’t it? 0.3 nanoseconds is **one clock cycle**. Nobody builds a string in one cycle. What was measured is an empty loop: the JIT noticed that nobody uses the results, and removed the work.',
        'Measuring small pieces of code in Java is harder than in most languages, because the program changes while it is being measured: interpreter, C1, C2, dead code elimination, inlining, garbage collection. The tool for it comes from the OpenJDK developers themselves, is called **JMH** (Java Microbenchmark Harness), and knows all of these traps.'],
      c: ['warn', 'A result below one nanosecond nearly always means: the work has been removed.'], bad: ['naive'], o: { mem: { c: ['0.3 ns', '= 1 clock cycle', '= nothing was done'], hl: [2] } }, note: 'long t = System.nanoTime(); for (…) format(i); System.out.println(System.nanoTime() - t);', m: ['an empty loop', 'dead code', 'JMH'] },
    { tag: 'PROBLEM', n: 'Dead code', h: 'A result nobody uses need not be calculated',
      p: ['If `work(i)` has no side effects and its result disappears, C2 may omit the call completely. It is even allowed to remove the whole loop. In the cold state, the interpreter still does everything honestly, so the first numbers look plausible, and afterwards the time drops to almost zero.',
        'The remedy: use every result in such a way that the compiler cannot see through it. By hand you add up everything and print the sum at the end. JMH does it better: **return** the result from the benchmark method, or hand it to a `Blackhole`. The black hole swallows the value at a small constant cost, and the JIT has to assume that it is needed.'],
      c: ['key', 'Return the result or give it to the Blackhole. Otherwise you measure nothing.'], bad: ['naive'], on: ['jmh'], o: { mem: { c: ['work(i) → unused → removed', 'return work(i) → kept'], hl: [0] } }, note: '@Benchmark public double good() { return Math.log(x); }', m: ['less than you think', 'result unused', 'return / Blackhole'] },
    { tag: 'PROBLEM', n: 'Constants', h: 'Calculated once, for ever',
      p: ['`Math.log(42.0)` with a constant argument always gives the same. C2 calculates it at compile time and puts the result into the code. The benchmark then measures the loading of a number. The same happens with `static final` fields and with loops whose end is known.',
        'So inputs must come from a place the compiler cannot predict: from a **non-final field** of an object with `@State`. JMH makes sure that the JIT reads it anew each time. For the same reason the data should be as varied as in reality: an array which is always sorted trains the branch prediction of the CPU and makes `if (a[i] > 128)` far faster than with random data.'],
      c: ['tip', 'Inputs belong in non-final @State fields, with realistic, varied data.'], bad: ['naive'], o: { mem: { c: ['log(42.0) → 3.7376…', 'log(this.x) → calculated'], hl: [0] } }, note: '@State(Scope.Thread) public class Logs { double x = 42.0; }', m: ['a constant', 'folding', '@State field'] },
    { tag: 'PROBLEM', n: 'Warm-up and order', h: 'The second candidate always wins, or always loses',
      p: ['If you measure A and then B in the same `main`, B profits from a JVM already warmed up, or suffers from it: the profile of A has made a shared call megamorphic, so B cannot be inlined any more. Swap the order and the winner changes. Such results have led to entire blog posts on the “faster loop”.',
        'JMH separates both. Each benchmark runs in its own **fork**, a fresh JVM without any history. There it first executes **warm-up iterations** whose results are discarded, and only then the measured ones. Several forks show how much the results differ from one JVM to another: the JIT does not always make the same decisions.'],
      c: ['key', 'Own JVM per benchmark, discard the warm-up, several forks.'], bad: ['naive'], on: ['fork'], f: [['jmh', 'fork', 'good', 'per benchmark']], o: { mem: { c: ['fork 1: A', 'fork 2: A', 'fork 1: B', 'fork 2: B'], hl: [0, 2] } }, note: '@Fork(2) @Warmup(iterations = 5) @Measurement(iterations = 5)', m: ['history', 'shared profile', 'fork'] },
    { tag: 'SOLUTION', n: 'First benchmark', h: 'JMH in 20 lines',
      p: ['A method with `@Benchmark` is the work to be measured. Annotations set the mode (`AverageTime`: time per call, `Throughput`: calls per time, `SampleTime`: percentiles), the unit, forks, warm-up and measurement. JMH is an annotation processor: it generates a loop around your method at compile time, with time checks that do not distort it.',
        'So it needs its own small module with the dependencies `jmh-core` and `jmh-generator-annprocess`. The easiest way is the Maven archetype; with Gradle there is a plugin. Then you build a jar and run it in a terminal. Not from the IDE with a debugger attached, and not on battery power.'],
      c: ['tip', 'Run the jar from a terminal, on a quiet machine plugged into the mains.'], on: ['jmh', 'fork', 'result'], f: [['jmh', 'fork', 'good', ''], ['fork', 'result', 'good', '']], o: { mem: { c: ['@Benchmark', '@State', '@Param', '@Setup'], hl: [0] } }, note: 'java -jar target/benchmarks.jar Concat -prof gc', m: ['one method', '-', 'JMH'] },
    { tag: 'CONCEPT', n: 'State', h: 'Where the data are, and when they are prepared',
      p: ['`@State(Scope.Thread)`: each thread has its own object; the normal case. `Scope.Benchmark`: all threads share one; necessary to measure contention, for example on a `ConcurrentHashMap`. `@Param({"10", "1000", "100000"})` repeats everything for each value. This is important, since the winner often depends on the size: a linear search beats the hash map for five elements.',
        '`@Setup` prepares the data, outside the time measured. The level decides how often: `Level.Trial` once per fork, `Level.Iteration` before each iteration. `Level.Invocation` before each call is dangerous with short methods: measuring the time costs more than the method. So if you sort in place, it is better to copy the array in the benchmark and to measure the copying separately.'],
      c: ['warn', 'Level.Invocation only makes sense for work of at least a millisecond.'], on: ['jmh'], o: { mem: { c: ['Scope.Thread', 'Scope.Benchmark', '@Param size', '@Setup(Level.Trial)'], hl: [2] } }, note: '@Param({"5", "500", "50000"}) int size;', m: ['one call', 'setup measured too', 'levels'] },
    { tag: 'THEORY', n: 'Reading results', h: 'A number without an error is a rumour',
      p: ['JMH prints `Score`, `Error`, `Units`. `12.4 ± 0.6 ns/op` means: with a probability of 99.9 % the mean is between 11.8 and 13.0. If the intervals of two candidates overlap, you have not shown a difference. If the error is as large as the value, something is wrong: the machine is busy, the CPU is throttling, or the forks differ.',
        'Then the question of relevance. 12 instead of 25 ns per call sounds like half. If a request calls it 100 times, you save 1.3 microseconds out of 20 milliseconds. Nobody will notice. With a billion calls per batch run it is 13 seconds. Multiply by the number of calls **before** you replace readable code.'],
      c: ['key', 'Compare intervals, not values, and multiply the gain by the real number of calls.'], on: ['result'], o: { mem: { c: ['A: 12.4 ± 0.6', 'B: 12.9 ± 0.8', '→ no difference shown'], hl: [2] } }, note: 'Benchmark       (size)  Mode  Cnt   Score   Error  Units', m: ['mean', 'noise', '± error'] },
    { tag: 'CONCEPT', n: 'Profilers', h: 'Not only how fast, but why',
      p: ['JMH has profilers built in. `-prof gc` is the most important: `gc.alloc.rate.norm` shows how many **bytes per call** are allocated. This number is nearly free of noise, so you can compare with it even on a busy notebook, and fewer allocations mean less work for the garbage collector in production too.',
        '`-prof stack` shows roughly where the time goes, `-prof async` couples the async-profiler and delivers flame graphs, `-prof perfasm` (Linux) shows the hottest machine instructions. The JMH authors’ warning is on every result page: the numbers are only data. Without an explanation of **why** A is faster you have not finished.'],
      c: ['tip', 'Start every comparison with -prof gc: bytes per call hardly ever lie.'], on: ['jmh', 'result'], o: { mem: { c: ['ns/op', 'B/op', 'flame graph', 'machine code'], hl: [1] } }, note: 'Concat.plus:·gc.alloc.rate.norm     56.000 ± 0.001    B/op', m: ['bytes', 'hardly any', '-prof gc'] },
    { tag: 'CODE', n: 'Seeing it for yourself', h: 'Dead code and bytes per call, without JMH',
      p: ['The first program shows the effect of dead code elimination without a library: the same calculation, once with the result used, once without. After the warm-up the second version is many times faster, because it no longer does anything. Precisely this is the 0.3 ns from the first step.',
        'The second part measures what `-prof gc` does: HotSpot counts the allocated bytes of each thread. `"a" + i` and `String.format` differ by a factor of ten and more. Such a count is stable, unlike times. A hand-made time measurement remains a demonstration only; for decisions take JMH, whose source files you find in the second tab.'],
      c: ['key', 'A time without use of the result is worthless; a count of bytes is robust.'], bad: ['naive'], on: ['result'], o: { mem: { c: ['used: real work', 'unused: ≈ 0', 'bytes per call: stable'], hl: [1] } }, note: '((com.sun.management.ThreadMXBean) …).getCurrentThreadAllocatedBytes()', m: ['both', 'dead code', 'count bytes'] },
    { tag: 'CONCEPT', n: 'Loops', h: 'Do not write the loop yourself',
      p: ['It is tempting to put `for (int i = 0; i < 1000; i++)` into the benchmark method and divide by 1000. But the compiler then optimizes **across** the iterations: it unrolls, vectorizes, pulls calculations in front of the loop. The time per iteration falls the more iterations there are, and corresponds to no single call in reality.',
        'JMH calls your method in a generated loop and prevents this. If the subject itself is a loop, such as the sum over an array, then this is fine: the loop is what you want to measure. Then use `@OperationsPerInvocation(N)` or simply compare for equal N.'],
      c: ['tip', 'One call per benchmark method. The loop belongs to JMH.'], bad: ['naive'], on: ['jmh'], o: { mem: { c: ['1 iteration: 1.5 ns', '10: 0.4 ns', '1000: 0.05 ns'], hl: [2] } }, note: '// from JMHSample_11_Loops: the longer the loop, the “faster” the addition', m: ['vectorized code', 'unrolling', 'one call'] },
    { tag: 'CASE', n: 'String building', h: 'Is + slower than StringBuilder?',
      p: ['An old rule says: always use `StringBuilder`. The benchmark: for `"id=" + id + ", n=" + n` in one expression `+` is at least as fast, since from Java 9 on `invokedynamic` generates tailor-made code which calculates the length beforehand. `String.format` is 10 to 30 times slower, since it parses the pattern on every call.',
        'In a **loop** `s += x` is still quadratic: at 10 000 pieces some 100 MB are copied. There the builder wins by a factor of hundreds. So the benchmark did not confirm the rule but sharpened it: a single expression with `+`, a loop with the builder. And `format` only where nobody counts nanoseconds, which is almost everywhere.'],
      c: ['key', 'A good benchmark ends with a rule and its limits, not with a winner.'], on: ['jmh', 'result'], o: { mem: { c: ['+ : fast', 'builder: fast', 'format: 10–30×', '+= in a loop: n²'], hl: [2, 3] } }, note: '"id=" + id + ", n=" + n     // Java 9+: StringConcatFactory', m: ['three variants', 'loop or not', '@Param'], v: 'indy concatenation: 9' },
    { tag: 'TRADE-OFF', n: 'Micro or macro?', h: 'The right scale',
      p: ['A microbenchmark answers: which of two variants of a small, hot piece of code is faster? For this you need to know beforehand that it is hot, from a **profiler** (next lesson). It does not answer whether your service can take 500 requests per second. In the real application caches are cold, other threads disturb, and calls are megamorphic.',
        'For that there are **load tests** with Gatling, k6 or JMeter against the whole system, and measurements in production. The sensible order: load test or production shows a problem → a profiler finds the place → JMH compares solutions → the load test confirms the gain. Starting with JMH means optimizing what does not matter.'],
      c: ['key', 'Load test finds the problem, the profiler the place, JMH the better variant.'], on: ['jmh', 'result'], o: { mem: { c: ['1 load test', '2 profiler', '3 JMH', '4 load test'], hl: [2] } }, note: 'p99 of the service > ns/op of a method', m: ['a small piece', 'wrong scale', 'profile first'], hub: [['sys', 'latency-percentiles'], ['fast', 'profiling-load']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about benchmarks',
      p: ['“How do you compare two implementations?” With JMH: fork, warm-up, state in fields, return the result, look at error and allocation. “What is wrong with `currentTimeMillis`?” It is the wall clock: coarse, and it can jump when the time is adjusted. `nanoTime` is monotonic, but itself costs some 20 to 30 ns, which is far too much for a single short call.',
        '“Is a for loop faster than a stream?” With few elements and simple work, often by a factor of two or more; it disappears as soon as there is real work per element. Good candidates add: “I would measure it with our data, and only if the profiler shows this place.” That is the attitude which is being tested.'],
      c: ['tip', 'Name at least dead code, constant folding, warm-up and fork. These four are what is expected.'], on: ['jmh', 'fork'], bad: ['naive'], o: { mem: { c: ['dead code', 'constants', 'warm-up', 'fork'], hl: [0, 1, 2, 3] } }, note: 'nanoTime: monotonic   ·   currentTimeMillis: wall clock', m: ['-', 'four traps', 'JMH'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Pitfalls and remedies',
      p: ['Each row has produced wrong blog posts. If you read somebody else’s benchmark, go through it with this table.',
        'JMH says which variant is faster. Where in a running application the time goes is shown by the profilers in the next lesson.'],
      c: ['key', 'Use results, vary inputs, warm up, fork, look at the error.'], on: ['jmh', 'fork', 'result'], note: 'score ± error, B/op, and an explanation', m: ['-', '-', '-'],
      table: [['Pitfall', 'Symptom', 'Remedy'], ['Dead code', '< 1 ns per call', 'return the value, Blackhole'], ['Constant folding', 'same time for every input', 'non-final @State field'], ['No warm-up', 'first run much slower', '@Warmup'], ['Shared JVM', 'the order decides', '@Fork(≥ 2)'], ['Own loop', 'time per op falls with N', 'let JMH make the loop'], ['Setup measured too', 'all variants equally slow', '@Setup, proper level'], ['Noise', 'error as large as the score', 'quiet machine, -prof gc']] },
  ],
  code: { title: 'JAVA', name: 'Pitfalls.java', noviz: true, local: 'timing and allocation counters of HotSpot', src: `import java.lang.management.ManagementFactory;
import java.util.function.IntFunction;

public class Main {
    static double work(int i) { double d = i; for (int k = 0; k < 20; k++) d = d * 1.1 + k; return d; }

    static long used(int n) {                    // the results are added up and needed
        long t = System.nanoTime(); double sum = 0;
        for (int i = 0; i < n; i++) sum += work(i);
        t = System.nanoTime() - t;
        if (sum == 42) System.out.println();     // the compiler must calculate it
        return t;
    }
    static long unused(int n) {                  // dead code: C2 may remove the work
        long t = System.nanoTime();
        for (int i = 0; i < n; i++) work(i);
        return System.nanoTime() - t;
    }

    static Object sink;                          // prevents escape analysis
    static long bytesPerCall(IntFunction<Object> f) {
        var mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        for (int i = 0; i < 20_000; i++) sink = f.apply(i);              // warm up
        long before = mx.getCurrentThreadAllocatedBytes();
        for (int i = 0; i < 10_000; i++) sink = f.apply(i);
        return (mx.getCurrentThreadAllocatedBytes() - before) / 10_000;
    }

    public static void main(String[] args) {
        for (int i = 0; i < 200; i++) { used(2_000); unused(2_000); }    // warm up both
        long a = used(1_000_000), b = unused(1_000_000);
        System.out.println("unused work is at least 5 times 'faster': " + (a > 5 * b));

        long plus = bytesPerCall(i -> "id=" + i), format = bytesPerCall(i -> String.format("id=%d", i));
        System.out.println("plus: up to 60 bytes per call: " + (plus > 0 && plus <= 60));
        System.out.println("format allocates more than 3 times as much: " + (format > 3 * plus));
    }
}`, out: `unused work is at least 5 times 'faster': true
plus: up to 60 bytes per call: true
format allocates more than 3 times as much: true` },
  codes: [
    { title: 'JAVA', name: 'ConcatBenchmark.java', norun: true, src: `import org.openjdk.jmh.annotations.*;
import org.openjdk.jmh.infra.Blackhole;
import java.util.concurrent.TimeUnit;

@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.NANOSECONDS)
@Warmup(iterations = 5, time = 1)
@Measurement(iterations = 5, time = 1)
@Fork(2)                                    // two fresh JVMs per benchmark
@State(Scope.Thread)
public class ConcatBenchmark {
    @Param({"7", "1234567"}) int id;        // a non-final field: no constant folding
    String name;

    @Setup(Level.Trial) public void prepare() { name = "order"; }

    @Benchmark public String plus()    { return name + "=" + id; }          // returned = used
    @Benchmark public String builder() { return new StringBuilder().append(name).append('=').append(id).toString(); }
    @Benchmark public String format()  { return String.format("%s=%d", name, id); }

    @Benchmark public void two(Blackhole bh) {                              // several results
        bh.consume(name.length());
        bh.consume(id + 1);
    }
}` },
    { title: 'SHELL', name: 'run.sh', src: `# a project with everything in place
mvn archetype:generate -DinteractiveMode=false \\
  -DarchetypeGroupId=org.openjdk.jmh -DarchetypeArtifactId=jmh-java-benchmark-archetype \\
  -DgroupId=demo -DartifactId=bench -Dversion=1.0

cd bench && mvn clean verify
java -jar target/benchmarks.jar Concat -prof gc

# typical output (times depend on the machine, the bytes hardly at all)
# Benchmark                                    (id)  Mode  Cnt    Score   Error  Units
# ConcatBenchmark.plus                            7  avgt   10    8.9 ±   0.2    ns/op
# ConcatBenchmark.plus:gc.alloc.rate.norm         7  avgt   10   48.0 ±   0.001   B/op
# ConcatBenchmark.builder                         7  avgt   10   11.6 ±   0.3    ns/op
# ConcatBenchmark.format                          7  avgt   10  172.4 ±   5.1    ns/op` },
  ],
  quiz: [
    ['A benchmark reports 0.3 ns per call for building a string. What was probably measured?', ['A very good implementation', 'Nothing: the JIT removed the unused work', 'The interpreter', 'Only the garbage collection'], 1, 'One clock cycle is not enough for real work.'],
    ['Why does JMH start a fresh JVM for each benchmark?', ['So that profiles and JIT decisions of other benchmarks do not influence it', 'Because of the heap size', 'To save time', 'Because annotations require it'], 0, 'Otherwise the order decides who wins.'],
    ['Which JMH result is hardly affected by a busy machine?', ['ns/op', 'ops/ms', 'p99', 'Bytes per call from -prof gc'], 3, 'Allocation is counted, not timed.'],
  ],
  cheat: ['Under 1 ns: the work has been removed.', 'Return the result or Blackhole.consume.', 'Inputs: non-final fields in @State; sizes with @Param.', '@Fork ≥ 2, warm-up, then measure.', 'Overlapping errors: no difference shown.', '-prof gc: bytes per call, nearly free of noise.', 'Load test → profiler → JMH → load test.'],
}),
'jfr-jmc-profiling': lesson({
  min: 22,
  learn: ['Choose the tool for a question: JFR, async-profiler, VisualVM, jcmd', 'Record with Flight Recorder at the start and in a running process', 'Read a flame graph', 'Distinguish CPU, wall-clock and allocation profiles', 'Define your own JFR events', 'Use jcmd as the one tool for a running JVM'],
  met: ['Question', 'Tool', 'Overhead'],
  boxes: [['app', 'Running JVM', 'server', 'production'], ['jcmd', 'jcmd', 'play', 'commands'], ['jfr', 'Flight Recorder', 'chart', 'events → .jfr'], ['jmc', 'JMC / flame graph', 'eye', 'evaluation']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EVENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'CPU at 90 %, and nobody knows what it is doing',
      p: ['Since Tuesday the order service has needed twice as much CPU. The logs show nothing unusual, the requests are the same. In the meeting three theories come up: the new JSON library, the garbage collector, the regular expression in the filter. One could now change all three one after another and deploy each time. Or one could look inside for 60 seconds.',
        'The JDK contains a flight recorder which can do exactly that in **production**: Java Flight Recorder, JFR. It costs about 1 % and notes what the JVM and the threads are doing. Profiling is not a special discipline for experts but the step between “slow” and “changing something”. In this lesson you learn the tools and, more importantly, which question each of them answers.'],
      c: ['key', 'Do not guess. A recording of 60 seconds replaces three theories.'], bad: ['app'], o: { mem: { c: ['JSON?', 'GC?', 'regex?'], hl: [0, 1, 2] } }, note: 'jcmd <pid> JFR.start duration=60s filename=/tmp/rec.jfr', m: ['what is busy?', 'JFR', '≈ 1 %'] },
    { tag: 'THEORY', n: 'Sampling', h: 'How a profiler measures without slowing down',
      p: ['An **instrumenting** profiler inserts code at the start and end of each method. This is exact in the number of calls but distorts the times grossly: small methods suddenly appear expensive because the measuring costs more than they do, and they are no longer inlined. Hardly usable in production.',
        'A **sampling** profiler looks at some threads every 10 or 20 milliseconds and notes their stack. A method that appears in 30 % of 5000 samples has used about 30 % of the time. This is statistics: rare short things are missing, but for the question “where does the time go?” it is ideal, and the overhead is small. JFR and the async-profiler work this way.'],
      c: ['key', 'Sampling says where the time goes, not how often something is called.'], on: ['jfr'], o: { mem: { c: ['t=0: parse', 't=20: parse', 't=40: sort', 't=60: parse'], hl: [0, 1, 3] } }, note: '3 of 4 samples in parse → about 75 % of the time', m: ['where?', 'sampling', 'small'] },
    { tag: 'CONCEPT', n: 'Safepoint bias', h: 'Why the older profilers lied',
      p: ['Simple tools, VisualVM’s sampler among them, ask the JVM for the stacks of all threads through the official interface. The JVM can only answer at a **safepoint**, a place where the state is well-defined. Compiled loops are often passed without a safepoint, inlined methods have none. So the sample hits the next safepoint, and the tool blames an innocent method.',
        'The **async-profiler** gets the signal from the operating system and reads the stack at any place, with C code and the kernel as well. JFR also takes its samples outside safepoints. In Java 25 this was made more robust (JEP 518), and on Linux there is an experimental mode that measures real CPU time (JEP 509).'],
      c: ['warn', 'If a profiler reports a trivial getter as the hot spot, suspect safepoint bias.'], bad: ['app'], on: ['jfr'], o: { mem: { c: ['real place: loop', 'next safepoint: getter', 'blamed: getter'], hl: [2] } }, note: 'jdk.CPUTimeSample#enabled=true   // Linux, experimental (25)', m: ['where exactly?', 'async-profiler, JFR', 'small'], v: 'cooperative sampling: 25' },
    { tag: 'CONCEPT', n: 'Flight Recorder', h: 'A black box in every JVM',
      p: ['JFR is built into HotSpot and has been free since Java 11 (also in 8u262 and later). It records **events**: samples of methods, allocations, GC pauses, waiting for locks, file and socket access above a threshold, exceptions, CPU load, class loading. The events go into buffers per thread and from there into a compact file.',
        'Two ready-made settings: `default` with under 1 % overhead for permanent use, and `profile` with more detail, some 2 %. Best practice: let a recording run **permanently** with `maxage=6h`, and fetch the last hours after the incident with `JFR.dump`. Then you have the data of the night in the morning, without having to reproduce anything.'],
      c: ['tip', 'Permanent recording with maxage: after the incident the recording already exists.'], on: ['app', 'jfr'], f: [['app', 'jfr', 'good', 'events']], o: { mem: { c: ['ExecutionSample', 'ObjectAllocationSample', 'GarbageCollection', 'JavaMonitorEnter', 'SocketRead'], hl: [0] } }, note: '-XX:StartFlightRecording=maxage=6h,maxsize=500m,settings=default', m: ['everything, all the time', 'JFR', '< 1 %'], v: 'free JFR: 11' },
    { tag: 'CONCEPT', n: 'jcmd', h: 'One tool for a running JVM',
      p: ['`jcmd` without arguments lists the Java processes, `jcmd <pid> help` the commands. It replaces `jstack`, `jmap`, `jinfo` and more: `Thread.print` (thread dump), `GC.heap_dump`, `GC.class_histogram`, `VM.flags`, `VM.native_memory`, `Compiler.codecache`, `JFR.start`, `JFR.dump`, `JFR.stop`. It must run as the same user and on the same machine.',
        'In a container, therefore, inside it: `kubectl exec pod -- jcmd 1 Thread.print`. If the image contains only a JRE without `jcmd`, this fails exactly when you need it; so put the module `jdk.jcmd` into the image or use a debug container. Careful with `GC.heap_dump` and `GC.class_histogram`: both stop the application, with large heaps for many seconds.'],
      c: ['warn', 'GC.heap_dump stops the application. Take the instance out of the load balancer first.'], on: ['jcmd', 'app'], f: [['jcmd', 'app', 'good', 'attach']], o: { mem: { c: ['Thread.print', 'GC.heap_dump', 'JFR.start', 'VM.flags', 'VM.native_memory'], hl: [1] } }, note: 'kubectl exec order-7f9 -- jcmd 1 JFR.dump filename=/tmp/r.jfr', m: ['state now', 'jcmd', 'command-dependent'], hub: [['docker', 'debugging']] },
    { tag: 'CONCEPT', n: 'Evaluation', h: 'jfr view, JMC and the rules page',
      p: ['On the command line a look is enough to start with: `jfr summary rec.jfr` counts the events, `jfr view hot-methods rec.jfr` shows a table, likewise `gc-pauses`, `contention-by-site`, `allocation-by-site`, `exception-by-type`. `jfr view` came with Java 21, and it also works directly on the process: `jcmd <pid> JFR.view hot-methods`.',
        '**JDK Mission Control** (JMC) is the graphical program, a separate download. It opens with “Automated Analysis”: rules which go through the recording and mark in red what is noticeable, such as many allocations in one place, long waits for a lock, or a heap that is too small. Begin there, then look at the method profile, and only then at the individual events.'],
      c: ['tip', 'First jfr view hot-methods in the terminal, then JMC for the details.'], on: ['jfr', 'jmc'], f: [['jfr', 'jmc', 'good', '.jfr']], o: { mem: { c: ['hot-methods', 'gc-pauses', 'contention-by-site', 'allocation-by-site'], hl: [0] } }, note: 'jfr view hot-methods rec.jfr', m: ['what is noticeable?', 'JMC', '0 (afterwards)'], v: 'jfr view: 21' },
    { tag: 'THEORY', n: 'Flame graph', h: 'Width is time, height is only call depth',
      p: ['A flame graph puts thousands of stacks into one picture. At the bottom is the start of the threads, above each box the methods it called. The **width** of a box is the share of samples in which it occurs. The order from left to right is alphabetical and means nothing, and colours usually only distinguish Java, C++ and the kernel.',
        'How to read it: look for **wide plateaus at the top**. Where nothing lies above a wide box, the method itself consumes the CPU. A wide box with many narrow ones above it only distributes work. Then go downwards until you reach your own code: `HashMap.hash` cannot be changed, but the loop which calls it ten million times can.'],
      c: ['key', 'Look for wide flat tops, then go down to the first method of your own.'], on: ['jmc'], o: { mem: { c: ['run 100 %', 'handle 95 %', 'parse 70 %', 'Pattern.compile 60 %'], hl: [3] } }, note: 'asprof -d 30 -e cpu -f cpu.html <pid>', m: ['which path?', 'flame graph', '-'] },
    { tag: 'CONCEPT', n: 'CPU, wall, alloc, lock', h: 'Four profiles for four questions',
      p: ['**CPU**: who uses the processor? Right when the CPU is at 90 %. **Wall clock**: where do threads spend their time, waiting included? Right when a request takes 2 seconds and the CPU is at 5 %: then the database, a lock or a remote call is the cause, and a CPU profile would be empty. Mixing up these two is the most frequent mistake.',
        '**Allocation**: who creates the objects? Right when the garbage collector works a lot. **Lock**: who waits for whom? JFR delivers all four, at least roughly: `ExecutionSample`, `ObjectAllocationSample`, `JavaMonitorEnter`, `ThreadPark`, `SocketRead`. The async-profiler has the options `-e cpu`, `-e wall`, `-e alloc` and `-e lock`.'],
      c: ['key', 'CPU high → CPU profile. CPU low but slow → wall-clock profile.'], on: ['jfr', 'jmc'], o: { mem: { c: ['cpu', 'wall', 'alloc', 'lock'], hl: [1] } }, note: 'slow + idle CPU = waiting. Look at wall, not at cpu.', m: ['4 questions', '-e cpu|wall|alloc|lock', '1–3 %'],
      table: [['Observation', 'Profile', 'JFR events'], ['CPU at 90 %', 'cpu', 'ExecutionSample'], ['Slow, CPU idle', 'wall', 'SocketRead, ThreadPark, JavaMonitorEnter'], ['Frequent young GCs', 'alloc', 'ObjectAllocationSample'], ['Does not scale with threads', 'lock', 'JavaMonitorEnter, ThreadPark'], ['Pauses', '-', 'GCPhasePause, SafepointBegin']] },
    { tag: 'CODE', n: 'Own events', h: 'Your order number in the recording',
      p: ['Extend `jdk.jfr.Event`, give it a name, add fields. `begin()`, then the work, then `commit()`. If no recording is running, this costs next to nothing, since the JIT removes it. With `shouldCommit()` you avoid calculating expensive fields for nothing. With `@Threshold("20 ms")` only slow cases are recorded.',
        'Now the recording shows **your** operations next to the GC pauses and the socket accesses: order 4711 took 900 ms, and during that time the thread waited 850 ms for a lock. The program on the right records itself, reads the file again and evaluates it. Frameworks do the same: Spring Boot, Hibernate and Micrometer can write JFR events.'],
      c: ['tip', 'Events of your own connect technical data with business operations.'], on: ['app', 'jfr'], o: { mem: { c: ['shop.Order id=1', 'shop.Order id=2', 'GarbageCollection', 'shop.Order id=3'], hl: [0, 1, 3] } }, note: 'OrderEvent e = new OrderEvent(); e.begin(); … e.commit();', m: ['own operations', 'jdk.jfr.Event', '≈ 0 when off'], v: 'jdk.jfr: 11' },
    { tag: 'CONCEPT', n: 'Streaming', h: 'Reading events while they happen',
      p: ['`RecordingStream` (Java 14) subscribes to events in the running program: `rs.onEvent("jdk.GarbageCollection", e -> …)`. The lambdas get the events about once per second. So metrics can be built without polling MXBeans; the tools of the observability vendors use this internally.',
        'It also works from outside: `EventStream.openRepository(path)` reads along in the files of another process on the same machine. For normal operation, however, Micrometer and OpenTelemetry are the usual way to metrics and traces. JFR answers the next question, “and what did the JVM do at that time?”.'],
      c: ['tip', 'Metrics say that something is slow. JFR says why.'], on: ['jfr', 'app'], f: [['jfr', 'app', 'good', 'onEvent']], o: { mem: { c: ['rs.enable(…)', 'rs.onEvent(…)', 'rs.startAsync()'], hl: [1] } }, note: 'try (var rs = new RecordingStream()) { rs.onEvent("jdk.CPULoad", …); rs.start(); }', m: ['live', 'RecordingStream', 'small'], v: 'Java 14', hub: [['sys', 'observability']] },
    { tag: 'CASE', n: 'The order service', h: 'Sixty seconds later',
      p: ['Back to Tuesday. `jcmd 1 JFR.start duration=60s settings=profile filename=/tmp/r.jfr`, copy it, `jfr view hot-methods`: 58 % in `java.util.regex.Pattern.compile` and its surroundings. The flame graph leads down to `PhoneFilter.matches`: `input.matches("\\\\+?[0-9 ]+")`. `String.matches` compiles the pattern anew with every call, for each field of each order.',
        'The correction is one line: a `static final Pattern`. The CPU falls from 90 to 40 %. Two of the three theories were wrong, and the third one was right by chance, but for a different reason than supposed: not the expression was slow, but its repeated compilation. Afterwards, **measure again**; without this there is no proof that it was the cause.'],
      c: ['key', 'Measure, change one thing, measure again.'], bad: ['app'], on: ['jcmd', 'jfr', 'jmc'], o: { mem: { c: ['Pattern.compile 58 %', '← String.matches', '← PhoneFilter.matches', 'static final Pattern'], hl: [0, 2] } }, note: 'private static final Pattern PHONE = Pattern.compile("\\\\+?[0-9 ]+");', m: ['CPU 90 → 40 %', 'JFR', '60 s'] },
    { tag: 'TRADE-OFF', n: 'Which tool?', h: 'VisualVM, JConsole, IntelliJ and the others',
      p: ['**JConsole** comes with the JDK and shows heap, threads and MBeans as curves; good for a quick look at MBeans. **VisualVM** is a separate, friendly program: heap dump viewer, simple sampler, plugin for GC. Both are for the developer’s machine. Over JMX in production they are a security question: an open JMX port without authentication permits the execution of code.',
        '**IntelliJ** has the async-profiler built in: “Run with Profiler”, flame graph in the editor. Commercial: YourKit, JProfiler, and continuous profilers such as Datadog or Pyroscope, which profile all instances all the time and can compare two versions. For production the order is: JFR, async-profiler, then everything else.'],
      c: ['warn', 'Never open a JMX port without authentication to the network.'], on: ['jmc', 'jfr'], o: { mem: { c: ['production: JFR, asprof', 'desk: VisualVM, IntelliJ', 'MBeans: JConsole'], hl: [0] } }, note: 'continuous profiling: Pyroscope, Datadog, Parca', m: ['depends', 'see table', '1–10 %'],
      table: [['Tool', 'Strength', 'Production?'], ['JFR + JMC', 'everything about the JVM, built in', 'yes, permanently'], ['async-profiler', 'exact flame graphs, native code', 'yes, for a time'], ['jcmd', 'state now, start recordings', 'yes'], ['VisualVM', 'easy, heap dumps', 'no, at the desk'], ['JConsole', 'MBeans and curves', 'no'], ['IntelliJ Profiler', 'directly in the editor', 'no']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about profiling',
      p: ['“Production is slow. What do you do?” Metrics first: which endpoint, since when, CPU or waiting? High CPU: JFR or async-profiler for 60 s, flame graph. Low CPU: thread dumps or a wall-clock profile, traces for remote calls. GC: log and allocation profile. Then a hypothesis, one change, and a new measurement.',
        '“Is profiling permitted in production?” JFR yes, it is designed for this. “What does sampling not see?” Things that are rare and short; for these you need events with thresholds. “Do you know a limit of JFR?” A recording may contain sensitive data: system properties, environment variables, paths, SQL in own events. Treat the file like a log (`jfr scrub` removes events).'],
      c: ['tip', 'Structure the answer: metrics → CPU or waiting → proper profile → one change → measure.'], on: ['jcmd', 'jfr', 'jmc'], o: { mem: { c: ['metrics', 'CPU or waiting?', 'profile', 'change', 'measure'], hl: [1] } }, note: 'jfr scrub --exclude-events InitialEnvironmentVariable r.jfr', m: ['5 steps', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Commands to remember',
      p: ['With these six lines you get through most incidents.',
        'A profile shows time. If it is memory that disappears, you need a different view: the heap dump, the subject of the next lesson.'],
      c: ['key', 'JFR permanently on, jcmd in the image, flame graph for the overview.'], on: ['app', 'jcmd', 'jfr', 'jmc'], note: 'measure → change → measure', m: ['-', '-', '-'],
      table: [['Task', 'Command'], ['Which JVMs are running?', 'jcmd'], ['Record for 60 s', 'jcmd <pid> JFR.start duration=60s filename=r.jfr'], ['Fetch a permanent recording', 'jcmd <pid> JFR.dump filename=r.jfr'], ['Hot methods', 'jfr view hot-methods r.jfr'], ['Flame graph', 'asprof -d 30 -e cpu -f cpu.html <pid>'], ['Thread dump', 'jcmd <pid> Thread.print']] },
  ],
  code: { title: 'JAVA', name: 'OwnEvents.java', noviz: true, local: 'JFR is part of HotSpot, the browser JVM has none', src: `import jdk.jfr.*;
import jdk.jfr.consumer.*;
import java.nio.file.*;
import java.util.*;

public class Main {
    @Name("shop.Order") @Label("Order processed") @Category("Shop") @StackTrace(false)
    static class OrderEvent extends Event {
        @Label("Order number") int id;
        @Label("Items") int items;
        @Label("Amount") double amount;
    }

    static void process(int id, int items) {
        OrderEvent e = new OrderEvent();
        e.begin();
        double sum = 0;
        for (int i = 1; i <= items; i++) sum += i * 10;      // the “work”
        e.id = id; e.items = items; e.amount = sum;
        e.commit();                                           // costs nothing without a recording
    }

    public static void main(String[] args) throws Exception {
        process(0, 99);                                       // no recording yet: is not stored
        Path file = Files.createTempFile("orders", ".jfr");
        try (Recording r = new Recording()) {
            r.enable("shop.Order").withoutThreshold();
            r.start();
            for (int id = 1; id <= 4; id++) process(id, id * 2);
            r.stop();
            r.dump(file);
        }
        List<RecordedEvent> events = RecordingFile.readAllEvents(file);
        events.sort(Comparator.comparing(RecordedEvent::getStartTime).thenComparing(e -> e.getInt("id")));
        for (RecordedEvent e : events)
            System.out.println(e.getEventType().getLabel() + " #" + e.getInt("id") + " items=" + e.getInt("items") + " amount=" + e.getDouble("amount"));
        System.out.println("fields: " + events.get(0).getEventType().getFields().stream().map(ValueDescriptor::getName).filter(n -> n.matches("id|items|amount|duration")).sorted().toList());
        Files.delete(file);
    }
}`, out: `Order processed #1 items=2 amount=30.0
Order processed #2 items=4 amount=100.0
Order processed #3 items=6 amount=210.0
Order processed #4 items=8 amount=360.0
fields: [amount, duration, id, items]` },
  codes: [
    { title: 'SHELL', name: 'incident.sh', src: `# 1. permanently on, in the start command
java -XX:StartFlightRecording=maxage=6h,maxsize=500m -jar app.jar

# 2. during or after the incident
jcmd                                         # 4711 app.jar
jcmd 4711 JFR.dump filename=/tmp/r.jfr       # the last six hours
jcmd 4711 JFR.view hot-methods               # directly on the process (21)

# 3. evaluate
jfr summary r.jfr
jfr view hot-methods r.jfr
jfr view contention-by-site r.jfr
jfr print --events jdk.JavaMonitorEnter r.jfr | head -40

# flame graphs with the async-profiler (separate download, Linux/macOS)
asprof -d 30 -e cpu   -f cpu.html   4711
asprof -d 30 -e wall  -f wall.html  4711
asprof -d 30 -e alloc -f alloc.html 4711` },
    { title: 'JAVA', name: 'TinyProfiler.java', noviz: true, local: 'sampling real threads', src: `import java.util.*;

public class Main {
    static volatile boolean running = true;
    static volatile double sink;

    static void slow() { double d = 1; for (int i = 1; i < 200_000; i++) d += Math.sin(i); sink = d; }
    static void quick() { double d = 1; for (int i = 1; i < 2_000; i++) d += Math.sin(i); sink = d; }

    public static void main(String[] args) throws Exception {
        Thread worker = new Thread(() -> { while (running) { slow(); quick(); } }, "worker");
        worker.start();

        Map<String, Integer> samples = new TreeMap<>();      // a sampling profiler in ten lines
        for (int i = 0; i < 200; i++) {
            Thread.sleep(2);
            for (StackTraceElement f : worker.getStackTrace())
                if (f.getClassName().equals("Main")) { samples.merge(f.getMethodName(), 1, Integer::sum); break; }
        }
        running = false;
        worker.join();
        System.out.println("slow dominates: " + (samples.getOrDefault("slow", 0) > 5 * samples.getOrDefault("quick", 0)));
    }
}`, out: `slow dominates: true` },
  ],
  quiz: [
    ['Requests take 2 s, the CPU is at 5 %. Which profile helps?', ['CPU profile', 'Allocation profile', 'Wall-clock profile', 'None'], 2, 'The threads are waiting; a CPU profile would be nearly empty.'],
    ['What does the width of a box in a flame graph mean?', ['The number of calls', 'The share of samples in which the method occurs', 'The size of the method', 'The order in time'], 1, 'The height is only the call depth.'],
    ['How do you get data about last night’s incident?', ['With a permanent JFR recording and JFR.dump in the morning', 'By attaching VisualVM in the morning', 'With -XX:+PrintCompilation', 'Not at all'], 0, 'StartFlightRecording with maxage.'],
  ],
  cheat: ['JFR: built in, < 1 %, permanently with maxage.', 'jcmd <pid> JFR.start / JFR.dump / Thread.print / GC.heap_dump.', 'jfr view hot-methods | gc-pauses | contention-by-site.', 'Flame graph: width = time, look for wide flat tops.', 'CPU high → cpu. Slow and idle → wall. Much GC → alloc.', 'Own events: extends jdk.jfr.Event, begin, commit.', 'Measure, change one thing, measure again.'],
}),
'memory-leaks': lesson({
  min: 22,
  learn: ['Say what a memory leak is in a language with garbage collection', 'Recognize the seven usual leak patterns in code', 'Tell a leak from a heap that is too small with one graph', 'Take a heap dump safely', 'Work with the dominator tree, retained size and paths to GC roots', 'Prove that a leak is fixed'],
  met: ['Heap after GC', 'Suspect', 'Next step'],
  boxes: [['root', 'GC root', 'key', 'static, thread'], ['holder', 'Holder', 'folder', 'map, list, listener'], ['objs', 'Garbage in spirit', 'db', 'reachable, unused'], ['dump', 'Heap dump', 'search', '.hprof → MAT']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Every nine days the service needs a restart',
      p: ['The team has got used to it: every nine days the order service becomes slow, then comes `OutOfMemoryError: Java heap space`, somebody restarts it, and there is peace again. In the meantime there is even a cron job which restarts it every Sunday. Twice the heap was doubled; now it takes 18 days. Nobody has ever looked at what fills the memory.',
        'Java has a garbage collector, so how can memory leak? Because the collector removes what is **unreachable**, not what is **no longer needed**. An object that nobody will ever ask for again, but which is still in some static map, lives for ever. Finding this map is a craft with fixed steps, and normally takes an hour, not a week.'],
      c: ['key', 'A leak in Java: objects that are reachable but will never be used again.'], bad: ['objs', 'holder'], on: ['root'], f: [['root', 'holder', 'bad', ''], ['holder', 'objs', 'bad', 'still holds']], o: { mem: { c: ['day 1: 400 MB', 'day 5: 900 MB', 'day 9: 2 GB ✗'], hl: [2] } }, note: 'doubling the heap doubles the time until the crash, nothing more', m: ['rising', '?', 'do not restart, look'] },
    { tag: 'THEORY', n: 'The right graph', h: 'Only the lower edge of the sawtooth counts',
      p: ['The heap of a healthy application looks like a saw: objects are created, the curve rises, the collection comes, the curve falls. The upper tip says nothing about a leak. Decisive is the **lower edge** after a complete collection, i.e. what is really still alive (live set). If it remains at the same height for days, everything is fine, even if the tips reach 95 %.',
        'If the lower edge rises steadily, something is accumulating. If it rises with the load and falls at night, it is not a leak: sessions or a cache, so perhaps simply too little heap. If it makes a sudden jump, look for a single large request, for example an export without a limit. The metric for this is called `jvm.gc.live.data.size` in Micrometer.'],
      c: ['key', 'Look at the heap after a full or mixed collection. Rising lower edge = leak.'], on: ['holder'], o: { mem: { c: ['tip 1.8 GB', 'after GC 400 MB', 'tip 1.8 GB', 'after GC 600 MB', 'after GC 800 MB'], hl: [1, 3, 4] } }, note: 'jcmd <pid> GC.heap_info   ·   metric: jvm.gc.live.data.size', m: ['the lower edge', '-', 'compare days'],
      table: [['Lower edge', 'Meaning', 'What to do'], ['constant', 'healthy', 'nothing'], ['rises for ever', 'leak', 'heap dump'], ['follows the load', 'real demand', 'more heap or less per user'], ['sudden jump', 'one huge operation', 'limit, streaming, paging']] },
    { tag: 'CONCEPT', n: 'Static collections', h: 'Pattern 1: the map without an exit',
      p: ['The classic: `static final Map<String, Report> CACHE = new HashMap<>()`. There is a `put`, but no `remove`, no limit, no expiry. Each user, each date, each search term adds an entry. A cache without an upper limit is not a cache but a leak with good intentions. Every registry, “list of processed ids” or metric with a user id as label belongs here too.',
        'The remedy is a limit: with Caffeine `maximumSize(10_000).expireAfterWrite(10, MINUTES)`, for small cases a `LinkedHashMap` with `removeEldestEntry`. The question for the code review is simple: for every collection that lives longer than a request, ask **who removes something, and when**. If nobody can answer, you have found the leak.'],
      c: ['key', 'For every long-lived collection: who removes, and when?'], bad: ['holder'], f: [['root', 'holder', 'bad', 'static'], ['holder', 'objs', 'bad', '']], o: { mem: { c: ['“u1|2026-01-01”', '“u1|2026-01-02”', '“u2|…”', '… 4 million'], hl: [3] } }, note: 'static final Map<String, Report> CACHE = new HashMap<>();   // put, never remove', m: ['rising', 'static map', 'set a limit'], hub: [['sys', 'eviction-policies'], ['sys', 'lld-lru-cache']] },
    { tag: 'CONCEPT', n: 'Broken keys', h: 'Pattern 2: remove does not find anything',
      p: ['The map has a `remove`, and it grows all the same. Reason: the key has no `equals`/`hashCode`, or it was **changed** after being inserted. `sessions.remove(new Key("u1"))` then looks in the wrong place, returns `null`, and nobody checks the return value. Every entry stays.',
        'With a missing `equals`, each `put` with the “same” key moreover creates a new entry, so even an update leaks. You recognize this in the heap dump by a map with thousands of entries whose keys look the same. The cure: records or strings as keys, immutable in any case.'],
      c: ['warn', 'Mutable keys and missing equals/hashCode make entries impossible to find, but not collectable.'], bad: ['holder', 'objs'], o: { mem: { c: ['Key@1 “u1”', 'Key@2 “u1”', 'Key@3 “u1”'], hl: [0, 1, 2] } }, note: 'record Key(String user) {}   // equals and hashCode for free', m: ['rising', 'keys that are “equal”', 'record as key'] },
    { tag: 'CONCEPT', n: 'Listeners', h: 'Pattern 3: registered, never deregistered',
      p: ['`eventBus.register(this)`: the bus lives as long as the application, and so from now on does everything registered with it, including all that it refers to. This affects listeners, observers, callbacks, shutdown hooks (`Runtime.addShutdownHook` per request!), MBeans and scheduled tasks that are never cancelled.',
        'A lambda or an inner class makes it worse: it holds its surroundings. An anonymous class holds the outer object through `this$0`; a lambda only if it uses a field or a method of it. A registered lambda of 16 bytes thus may hold a screen with 50 MB of pictures. The remedy: whoever registers also deregisters, best with `AutoCloseable` and try-with-resources.'],
      c: ['tip', 'register() without unregister() is a leak, if the other side lives longer.'], bad: ['holder'], f: [['root', 'holder', 'bad', 'bus'], ['holder', 'objs', 'bad', 'listener → this$0']], o: { mem: { c: ['bus', '→ lambda 16 B', '→ this → 50 MB'], hl: [2] } }, note: 'try (Subscription s = bus.register(this::onOrder)) { … }', m: ['rising in steps', 'listener list', 'deregister'] },
    { tag: 'CONCEPT', n: 'ThreadLocal', h: 'Pattern 4: the thread never dies',
      p: ['A `ThreadLocal` value hangs on the thread, and threads in a pool live for ever. If you do not call `remove()` in a `finally`, the value stays until the same thread happens to overwrite it. 200 Tomcat threads × 5 MB of buffer = 1 GB. Besides, the next request may see the data of the previous user: a security problem.',
        'In an application server a second thing happens: the value has been loaded by the web application’s class loader, so after a redeployment the entire old application remains in memory, with all of its classes. Then the metaspace fills up instead of the heap. With virtual threads the pattern largely vanishes, as they are not reused; but millions of them with large values are a problem of their own.'],
      c: ['warn', 'ThreadLocal in a pool: set → try → finally remove(). Without exception.'], bad: ['holder'], f: [['root', 'holder', 'bad', 'pool thread'], ['holder', 'objs', 'bad', 'ThreadLocalMap']], o: { mem: { c: ['http-1 → 5 MB', 'http-2 → 5 MB', '… × 200'], hl: [2] } }, note: 'CTX.set(user); try { chain.doFilter(…); } finally { CTX.remove(); }', m: ['rises, then constant', 'ThreadLocalMap', 'finally remove()'] },
    { tag: 'CONCEPT', n: 'More patterns', h: 'Patterns 5 to 7: resources, queues, sessions',
      p: ['**Unclosed resources**: streams, `ResultSet`, HTTP responses, `Files.lines`. Often they hold native memory or file handles, and `Too many open files` comes before the OutOfMemoryError. Use try-with-resources. **Unbounded queues**: `Executors.newFixedThreadPool` has a queue without a limit; if tasks come faster than they are processed, they pile up, with all the data they hold.',
        '**Sessions and the persistence context**: large objects in the HTTP session times 30 minutes times users; or a Hibernate session which inserts a million rows in one transaction and keeps every entity as managed (`flush()` and `clear()` every 1000). Strictly speaking the last two are not leaks but demand without a limit. The heap dump looks the same, and the cure, a limit, is the same.'],
      c: ['key', 'Leak or demand without a limit: both are cured by an upper bound.'], bad: ['holder', 'objs'], o: { mem: { c: ['streams', 'queue: 800 000 tasks', 'session: 3 MB × users', 'persistence context'], hl: [1] } }, note: 'new ThreadPoolExecutor(8, 8, 0, SECONDS, new ArrayBlockingQueue<>(1000), …)', m: ['rising', 'queue, session', 'bound it'] },
    { tag: 'SOLUTION', n: 'Step 1: histogram', h: 'What is there more and more of?',
      p: ['The quick look: `jcmd <pid> GC.class_histogram` lists number and bytes per class, after a full collection, so only living objects. At the top there are nearly always `byte[]` (strings), `HashMap$Node`, `Object[]`; by themselves they say nothing. Interesting is the first class **of your own**, and above all the **comparison** of two histograms an hour apart.',
        'If `com.shop.Report` goes from 12 000 to 31 000 and never comes back, you know **what** is leaking. You do not yet know **who holds it**; for that you need the dump. With JFR there is a third way without a pause: the event `jdk.OldObjectSample` records objects that survive for long, on request with the path to the root (`path-to-gc-roots=true`).'],
      c: ['tip', 'Two histograms an hour apart often tell more than one large dump.'], on: ['dump'], bad: ['objs'], o: { mem: { c: ['10:00 Report 12 000', '11:00 Report 31 000'], hl: [1] } }, note: 'jcmd 1 GC.class_histogram | head -20', m: ['-', 'growing class', 'heap dump'] },
    { tag: 'SOLUTION', n: 'Step 2: heap dump', h: 'Photographing the whole heap',
      p: ['Automatically on a crash: `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps`. This belongs in **every** start command, because without it the evidence dies with the process. By hand: `jcmd <pid> GC.heap_dump /dumps/a.hprof`. Beforehand take the instance out of the load balancer: the JVM stops while it writes, as a rough guide one to several seconds per gigabyte.',
        'Three things to remember in a container. The path must be a **volume**, otherwise the dump disappears along with the pod. The disk needs as much space as the heap is large. And the liveness probe may kill the process in the middle of writing. Moreover the file contains everything in clear text, passwords, tokens, customer data: so treat it like a database backup.'],
      c: ['warn', 'A heap dump contains all data in clear text. Protect it and delete it afterwards.'], on: ['dump'], f: [['objs', 'dump', 'good', '.hprof']], o: { mem: { c: ['volume', 'space ≥ heap', 'pause: seconds', 'confidential'], hl: [3] } }, note: '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps -XX:+ExitOnOutOfMemoryError', m: ['full', '-', 'open in MAT'] },
    { tag: 'THEORY', n: 'Shallow, retained', h: 'How much would be free if this one went?',
      p: ['**Shallow size** is the object itself: a `HashMap` has 48 bytes. **Retained size** is everything that would be freed if it disappeared: the map with its table, the nodes, keys, values, 1.4 GB. You look for a large retained size. The relationship behind it is the **dominator**: A dominates B if every path from a root to B leads through A.',
        'An object that is held from two sides belongs to neither of the two but to their nearest common dominator. So do not be surprised if the leaking object itself appears small: shared objects are counted further up. In the **dominator tree** sort by retained size and open the largest branch until you reach the collection with many equal children.'],
      c: ['key', 'Retained size = what becomes free when the object goes. Sort by this.'], on: ['dump'], bad: ['holder'], o: { mem: { c: ['HashMap shallow 48 B', 'retained 1.4 GB', '2 100 000 × Node'], hl: [1] } }, note: 'A dominates B ⇔ every path root → B goes through A', m: ['1.4 of 2 GB', 'dominator', 'path to the root'] },
    { tag: 'SOLUTION', n: 'Step 3: MAT', h: 'From the suspect to the line of code',
      p: ['**Eclipse Memory Analyzer** (MAT) opens dumps far larger than its own heap. Its “Leak Suspects Report” in many cases already shows the culprit: “One instance of `java.util.HashMap` loaded by … occupies 71 %”. Then comes the decisive function: right click, **Path to GC Roots → exclude weak/soft references**. This is the chain that holds the object.',
        'Read it from the root: `class ReportService` → static field `CACHE` → `HashMap` → `Node` → `Report`. With this you have the class **and the field**; the rest is reading code. With OQL you can query: `SELECT * FROM com.shop.Report r WHERE r.rows.size > 10000`. VisualVM can do the same for smaller dumps, IntelliJ opens .hprof files too.'],
      c: ['key', 'Path to GC roots without weak references names the field that must let go.'], on: ['root', 'dump'], bad: ['holder'], f: [['root', 'holder', 'bad', 'CACHE'], ['holder', 'objs', 'bad', 'Node.value']], o: { mem: { c: ['class ReportService', '.CACHE', 'HashMap', 'Node', 'Report'], hl: [1] } }, note: 'Leak Suspects → Dominator Tree → Path to GC Roots', m: ['-', 'the field', 'change the code'] },
    { tag: 'CASE', n: 'The order service', h: 'Why it was nine days',
      p: ['The dump shows: `ReportService.CACHE`, 2.1 million entries, 1.4 GB. The key is `userId + "|" + LocalDateTime.now()`. Somebody had meant the date and used the time, so **no** entry was ever found again: hit rate 0 %. Each request stored 700 bytes for ever. 2.1 million requests take nine days; that was the whole mystery.',
        'The fix: `LocalDate` in the key and Caffeine with a limit. The proof: the lower edge of the heap remains at 400 MB for two weeks, and the cron job is deleted. And a **test** for the future: call the service 10 000 times with different keys and check that the size of the cache remains below the limit. Not with `System.gc()` and memory measurements, which are unreliable.'],
      c: ['tip', 'A leak has been fixed only when the lower edge stays flat for longer than before until the crash.'], on: ['root', 'holder', 'dump'], o: { mem: { c: ['before: 2.1 M entries, 0 % hits', 'after: ≤ 10 000, 94 % hits'], hl: [1] } }, note: 'user + "|" + LocalDate.now()   // not LocalDateTime', m: ['flat', '-', 'test the limit'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about leaks',
      p: ['“How can Java have memory leaks?” Reachable, but no longer needed. Name three patterns with their remedies: static map (limit), ThreadLocal in a pool (`remove`), listener (deregister). “How do you find one?” Lower edge after GC → histogram twice → heap dump → dominator tree → path to the root → fix → watch.',
        '“Should one catch OutOfMemoryError?” No. It can hit any thread at any place, and afterwards the state is doubtful. Let the process end with `-XX:+ExitOnOutOfMemoryError` and start a new one, after the dump has been written. “Would a WeakHashMap help?” Only if the **keys** are objects that live elsewhere; with strings built for the purpose entries vanish at random.'],
      c: ['key', 'Give the chain: lower edge → histogram → dump → dominator → path → fix → proof.'], on: ['dump', 'root'], o: { mem: { c: ['lower edge', 'histogram ×2', 'dump', 'dominator tree', 'path to root', 'fix', 'proof'], hl: [4] } }, note: 'catch (OutOfMemoryError e) { … }   // no', m: ['-', '3 patterns', '7 steps'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Patterns and remedies',
      p: ['Seven patterns cover nearly all leaks in practice. In the dump you recognize each by its chain to the root.',
        'So much for memory. In the next lesson the memory is fine, but the threads are stuck, or one of them eats up the CPU.'],
      c: ['key', 'A long life needs a limit: for collections, queues, sessions and listeners.'], on: ['root', 'holder', 'objs', 'dump'], note: 'reachable ≠ needed', m: ['-', '-', '-'],
      table: [['Pattern', 'Chain in the dump', 'Remedy'], ['Static collection', 'class → static field → map', 'limit, expiry (Caffeine)'], ['Broken key', 'map with “equal” keys', 'record, immutable'], ['Listener', 'bus → list → lambda → this', 'deregister, AutoCloseable'], ['ThreadLocal', 'Thread → ThreadLocalMap → value', 'finally remove()'], ['Unclosed resource', 'Finalizer/Cleaner → stream', 'try-with-resources'], ['Unbounded queue', 'executor → queue → tasks', 'ArrayBlockingQueue, rejection'], ['Session, persistence context', 'manager → session → entities', 'small sessions, flush/clear']] },
  ],
  code: { title: 'JAVA', name: 'LeakHunt.java', noviz: true, local: 'class histogram and heap dump are functions of HotSpot', src: `import java.lang.management.ManagementFactory;
import java.nio.file.*;
import java.time.*;
import java.util.*;
import javax.management.ObjectName;

public class Main {
    static class Report { final String text; Report(String t) { text = t; } }

    static final Map<String, Report> CACHE = new HashMap<>();        // the leak
    static Report leaky(String user, LocalDateTime now) {
        return CACHE.computeIfAbsent(user + "|" + now, k -> new Report(k));
    }
    static final Map<String, Report> BOUNDED = new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Report> e) { return size() > 100; }
    };
    static Report fixed(String user, LocalDateTime now) {
        return BOUNDED.computeIfAbsent(user + "|" + now.toLocalDate(), k -> new Report(k));
    }

    /** The same as: jcmd <pid> GC.class_histogram */
    static int instances(Class<?> c) throws Exception {
        String h = (String) ManagementFactory.getPlatformMBeanServer().invoke(
            new ObjectName("com.sun.management:type=DiagnosticCommand"), "gcClassHistogram",
            new Object[]{new String[0]}, new String[]{String[].class.getName()});
        for (String line : h.split("\\n")) {                          //  num: #instances #bytes class
            String[] w = line.trim().split("\\\\s+");
            if (w.length >= 4 && w[3].equals(c.getName())) return Integer.parseInt(w[1]);
        }
        return 0;
    }

    public static void main(String[] args) throws Exception {
        LocalDateTime t = LocalDateTime.of(2026, 12, 1, 8, 0);
        for (int hour = 1; hour <= 3; hour++) {
            for (int i = 0; i < 1000; i++) leaky("u" + i % 50, t = t.plusSeconds(1));
            System.out.println("histogram " + hour + ": " + instances(Report.class) + " reports");
        }
        CACHE.clear();
        for (int i = 0; i < 3000; i++) fixed("u" + i % 50, t = t.plusSeconds(1));
        System.out.println("fixed: " + instances(Report.class) + " reports");

        Path dir = Files.createTempDirectory("dump"), file = dir.resolve("heap.hprof");
        ManagementFactory.getPlatformMXBean(com.sun.management.HotSpotDiagnosticMXBean.class).dumpHeap(file.toString(), true);
        byte[] head = new byte[18];
        try (var in = Files.newInputStream(file)) { in.readNBytes(head, 0, 18); }
        System.out.println("dump: " + new String(head, java.nio.charset.StandardCharsets.US_ASCII) + ", larger than 1 MB: " + (Files.size(file) > 1 << 20));
        Files.delete(file); Files.delete(dir);
    }
}`, out: `histogram 1: 1000 reports
histogram 2: 2000 reports
histogram 3: 3000 reports
fixed: 50 reports
dump: JAVA PROFILE 1.0.2, larger than 1 MB: true` },
  codes: [
    { title: 'JAVA', name: 'ThreadLocalLeak.java', noviz: true, local: 'thread pool', src: `import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> USER = new ThreadLocal<>();

    static String careless(String user) {
        if (user != null) USER.set(user);           // anonymous requests set nothing
        return "handled for " + USER.get();
    }
    static String careful(String user) {
        try {
            if (user != null) USER.set(user);
            return "handled for " + USER.get();
        } finally { USER.remove(); }
    }

    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
            System.out.println(pool.submit(() -> careless("anna")).get());
            System.out.println(pool.submit(() -> careless(null)).get() + "   ← anonymous request!");
            pool.submit(USER::remove).get();
            System.out.println(pool.submit(() -> careful("anna")).get());
            System.out.println(pool.submit(() -> careful(null)).get());
        }
    }
}`, out: `handled for anna
handled for anna   ← anonymous request!
handled for anna
handled for null` },
    { title: 'SHELL', name: 'investigation.sh', src: `# always in the start command
java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps -XX:+ExitOnOutOfMemoryError -jar app.jar

# what is growing? (twice, one hour apart; runs a full GC)
jcmd 1 GC.class_histogram > h1.txt ; sleep 3600 ; jcmd 1 GC.class_histogram > h2.txt
diff h1.txt h2.txt | head -30

# the dump: take the instance out of traffic first
jcmd 1 GC.heap_dump /dumps/a.hprof
kubectl cp order-7f9:/dumps/a.hprof a.hprof

# evaluate on a machine with enough memory
ParseHeapDump.sh a.hprof org.eclipse.mat.api:suspects     # MAT without a window
# Leak Suspects → Dominator Tree → Path to GC Roots (exclude weak/soft)` },
  ],
  quiz: [
    ['Which curve shows a leak?', ['High tips of the sawtooth', 'A steadily rising lower edge after full collections', 'Many young collections', 'A heap that is used up to 95 % for a short time'], 1, 'What remains after the collection is what is really reachable.'],
    ['What is the retained size of an object?', ['Its header plus fields', 'The size of its class', 'Its size in the old generation', 'All the memory that would be freed if it disappeared'], 3, 'The dominator tree is sorted by this.'],
    ['In the heap dump you have found the leaking objects. Which function shows who holds them?', ['Path to GC roots without weak/soft references', 'Histogram', 'Thread overview', 'Duplicate strings'], 0, 'At the end of the chain is the field that must let go.'],
  ],
  cheat: ['Leak = reachable, but never needed again.', 'Lower edge after GC: rising for days → leak.', 'Patterns: static map, broken key, listener, ThreadLocal, resource, queue, session.', 'Two histograms (jcmd GC.class_histogram) → what is growing?', 'Dump → dominator tree (retained size) → path to GC roots → field.', '-XX:+HeapDumpOnOutOfMemoryError with a volume, always.', 'Dumps contain clear text: protect them.'],
}),
'thread-dumps-cpu': lesson({
  min: 22,
  learn: ['Take a thread dump, virtual threads included', 'Read the header, state and lock lines of an entry', 'Find the thread that burns the CPU', 'Recognize pool exhaustion, lock contention and deadlock by their pattern', 'Compare several dumps', 'Detect deadlocks from within the program'],
  met: ['Symptom', 'Pattern in the dump', 'Cause'],
  boxes: [['cpu', 'CPU', 'gauge', 'top -H'], ['threads', 'Threads', 'layers', 'states'], ['lock', 'Lock', 'lock', 'held / waiting'], ['dump', 'Thread dump', 'search', 'jcmd Thread.print']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREADS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'No request gets through, the CPU is at 3 %',
      p: ['Monday, 10:15. The order service answers nothing any more, the health check fails. CPU 3 %, heap 40 %, no exception in the log. The obvious reflex: restart. Then everything works again, and on Wednesday it happens again. With the restart the only evidence has been deleted: what were the 200 threads doing at that moment?',
        'A **thread dump** is the photograph of that moment: each thread with its name, state, stack and locks. It takes milliseconds, needs no preparation, and works in production. With three dumps at intervals of ten seconds you can tell the four typical illnesses apart: busy CPU, exhausted pool, fought-over lock, deadlock.'],
      c: ['key', 'Before every restart: three thread dumps, ten seconds apart.'], bad: ['threads'], dim: ['cpu'], o: { mem: { c: ['200 × http-nio-8080-exec', 'CPU 3 %', 'all waiting … for what?'], hl: [2] } }, note: 'for i in 1 2 3; do jcmd 1 Thread.print > td$i.txt; sleep 10; done', m: ['hangs', '?', 'do not restart yet'] },
    { tag: 'CONCEPT', n: 'Taking a dump', h: 'Four ways to the same picture',
      p: ['`jcmd <pid> Thread.print` is the recommended way, `jstack <pid>` gives the same. `kill -3 <pid>` (SIGQUIT) writes the dump to the standard output of the **process**, thus into the container log; this also works when there is no JDK in the image. Spring Boot Actuator offers `/actuator/threaddump`, but only as long as a thread is free to answer.',
        'These show **platform threads**. Virtual threads, of which there may be a million, are missing. For them there is `jcmd <pid> Thread.dump_to_file -format=json dump.json` (Java 21); since Java 25 it also contains information about locks. If your application runs with virtual threads, an ordinary dump shows only bored carriers and leads you astray.'],
      c: ['warn', 'Thread.print and jstack do not show virtual threads. Use Thread.dump_to_file.'], on: ['dump', 'threads'], f: [['threads', 'dump', 'good', '']], o: { mem: { c: ['jcmd Thread.print', 'jstack', 'kill -3', 'Actuator'], hl: [0] } }, note: 'jcmd 1 Thread.dump_to_file -format=json /tmp/threads.json', m: ['-', '-', '-'], v: 'dump with virtual threads: 21' },
    { tag: 'THEORY', n: 'Anatomy', h: 'What an entry says',
      p: ['Header: `"http-nio-8080-exec-7" #42 [5213] daemon prio=5 os_prio=0 cpu=812.4ms elapsed=3600.1s tid=0x00007f… nid=5213 waiting for monitor entry`. The name, the number in the JVM, then `cpu`: CPU time consumed so far, `elapsed`: age. `nid` is the number of the thread in the **operating system**, the bridge to `top`. (Java 17 writes it in hexadecimal, current versions in decimal.)',
        'Below it the state and the stack, the newest call at the top. Between the lines are the locks: `- locked <0x…>` (I hold it), `- waiting to lock <0x…>` (I want it), `- waiting on <0x…>` (`wait()`), `- parking to wait for <0x…>` (a lock from java.util.concurrent). Good thread names are worth their weight in gold here: `order-export-3` says more than `pool-7-thread-3`.'],
      c: ['key', 'locked = I have it. waiting to lock = I want it. The same address connects both threads.'], on: ['dump', 'lock'], o: { mem: { c: ['name', 'cpu=', 'elapsed=', 'nid=', 'state', 'stack', 'locks'], hl: [1, 3, 6] } }, note: 'java.lang.Thread.State: BLOCKED (on object monitor)', m: ['-', 'header + stack', '-'], v: 'cpu= and elapsed=: 11' },
    { tag: 'THEORY', n: 'States', h: 'RUNNABLE does not mean that it is computing',
      p: ['`BLOCKED`: waits for a `synchronized` that somebody else holds. `WAITING`: `wait()`, `join()`, `LockSupport.park()`; with `TIMED_WAITING` there is a time limit. `RUNNABLE`: from the JVM’s point of view it can run. But that includes threads waiting for the **network** in native code: `socketRead0` or `Net.poll` is RUNNABLE and needs no CPU.',
        'So always look at the topmost line as well. `LinkedBlockingQueue.take` below `ThreadPoolExecutor.getTask`: an idle pool thread, entirely harmless. `SocketInputStream.read` below the JDBC driver: waits for the database. `HikariPool.getConnection`: waits for a free connection. After a little practice you recognize these patterns at a glance.'],
      c: ['warn', 'RUNNABLE in socketRead0 is waiting for the network and not consuming CPU.'], on: ['threads'], o: { mem: { c: ['BLOCKED', 'WAITING', 'TIMED_WAITING', 'RUNNABLE'], hl: [3] } }, note: 'at sun.nio.ch.Net.poll(Native Method)   // RUNNABLE, but waiting', m: ['-', 'topmost line', '-'],
      table: [['Top of the stack', 'State', 'Meaning'], ['LinkedBlockingQueue.take ← getTask', 'WAITING', 'pool thread without work, harmless'], ['Net.poll / socketRead0 ← driver', 'RUNNABLE', 'waits for the database or a service'], ['HikariPool.getConnection', 'TIMED_WAITING', 'connection pool is empty'], ['your method, waiting to lock', 'BLOCKED', 'fought-over monitor'], ['HashMap / regex / your loop', 'RUNNABLE', 'really computing']] },
    { tag: 'SOLUTION', n: 'High CPU', h: 'From the process to the line in three commands',
      p: ['`top` shows: Java, 395 %. `top -H -p <pid>` shows the single **threads**: number 5213 has 99 %. Convert the number into hexadecimal if your dump shows it that way, as with Java 17 (`printf "%x" 5213` → `145d`), and look for `nid=5213` or `nid=0x145d` in the dump. There stands its stack. Two more dumps tell whether it is always in the same place.',
        'Without `top` the dump itself suffices: compare `cpu=` in two dumps taken ten seconds apart. Whoever has gained 9.9 seconds is the culprit. If the threads are called `GC Thread#0` or `C2 CompilerThread0`, then it is the garbage collector (memory!) or the JIT (warm-up), and not your code at all.'],
      c: ['key', 'top -H → nid → stack. Or: the difference of cpu= between two dumps.'], bad: ['cpu'], on: ['threads', 'dump'], f: [['cpu', 'threads', 'bad', 'nid'], ['threads', 'dump', 'good', 'stack']], o: { mem: { c: ['top -H: 5213 99 %', 'nid=5213', '“report-2”', 'Pattern$Loop.match'], hl: [3] } }, note: 'top -H -p 1   →   printf "%x\\n" 5213   →   grep -A 20 nid=0x145d td1.txt', m: ['CPU 99 %', 'RUNNABLE, same place', 'endless loop, regex'] },
    { tag: 'CONCEPT', n: 'CPU culprits', h: 'What you usually find',
      p: ['**Catastrophic backtracking**: `(a+)+b` with an unsuitable input needs exponential time; in the dump there are dozens of frames of `Pattern$Loop.match`. **Endless loop** due to a condition that is never fulfilled. A `HashMap` changed by **several threads** at once: since Java 8 the old endless loop in `resize` has become rare, but entries get lost and it may still hang in a tree.',
        '**Spinning**: `while (!done) { }` or a `poll()` without a time limit in a loop. A **retry** without a pause: the remote system rejects, the loop immediately tries again, 100 000 times per second. And the **garbage collector** itself, if the heap is nearly full. Only the last is cured by more memory.'],
      c: ['tip', 'Many frames of Pattern$… mean: look at the regular expression and the input.'], bad: ['cpu'], o: { mem: { c: ['regex', 'endless loop', 'HashMap race', 'spin/retry', 'GC'], hl: [0] } }, note: '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!".matches("(a+)+b")', m: ['CPU 100 % of a core', 'RUNNABLE', 'see list'] },
    { tag: 'PROBLEM', n: 'Pool exhausted', h: 'All 200 threads waiting for the same thing',
      p: ['Monday’s dump: 200 threads `http-nio-8080-exec-…`, 190 of them with `HikariPool.getConnection` at the top, 10 in `socketRead0` below `PaymentClient.call`. So ten threads hold all ten database connections **while** they wait for the payment service, which has been answering slowly since 10:14, without a timeout. The other 190 wait for a connection.',
        'The cause is not the pool of connections, and enlarging it would only postpone the matter. Cause: a remote call **inside** a transaction, and no timeout. The cure: first call, then open the transaction; set a timeout of 2 seconds; and a circuit breaker. The pattern “very many in the same wait, few somewhere else” always leads to the few: **they** are the cause.'],
      c: ['key', 'Do not look at the 190 that are waiting but at the 10 they are waiting for.'], bad: ['threads', 'lock'], o: { mem: { c: ['190 × HikariPool.getConnection', '10 × PaymentClient.socketRead'], hl: [1] } }, note: 'group by the top frames: 190 + 10 = the whole story', m: ['hangs, CPU 3 %', '190 waiting, 10 in the network', 'no timeout'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'CONCEPT', n: 'Lock contention', h: 'Eight cores, and one works',
      p: ['Throughput does not rise with more threads, the CPU remains at 15 %. In every dump many threads are `BLOCKED` on the **same address**, `waiting to lock <0x000000071a2c>`, and each time a different thread has `locked` it. That is contention: the lock is free again and again, but everybody wants it. Search for the address in the dump and you find the holder and its stack.',
        'In the three dumps it is important **what the holder does**. Does it write to the disk or the network while holding the lock? Then the remedy is to take the slow thing out of the lock. Is it a short operation, but very frequent? Then use a better structure: `ConcurrentHashMap`, `LongAdder`, splitting the lock. JFR measures it exactly: `jfr view contention-by-site`.'],
      c: ['tip', 'Contention: same lock, changing holder. Deadlock: same lock, always the same holder.'], bad: ['lock'], on: ['dump'], f: [['threads', 'lock', 'bad', 'BLOCKED']], o: { mem: { c: ['dump 1: holder exec-3', 'dump 2: holder exec-8', 'dump 3: holder exec-1'], hl: [0, 1, 2] } }, note: 'grep -c "waiting to lock <0x000000071a2c>" td*.txt', m: ['does not scale', 'many BLOCKED on one address', 'work under the lock'] },
    { tag: 'CONCEPT', n: 'Deadlock', h: 'The JVM says it itself',
      p: ['Thread A holds lock 1 and wants 2, thread B holds 2 and wants 1. At the end of the dump the JVM writes “Found one Java-level deadlock:” with both threads and both locks. It recognizes `synchronized` and `ReentrantLock`. It does **not** recognize: waiting for a future whose task is in the queue of the same full pool, semaphores, locks in the database, and virtual threads.',
        'The thread pool variant is frequent: all eight threads of a pool run a task that waits with `get()` for a subtask in the **same** pool. Nobody is free to carry it out. In the dump: 8 × `FutureTask.get`, the queue is full, and no deadlock is reported. From inside the program `ThreadMXBean.findDeadlockedThreads()` finds the real ones; the code on the right does this.'],
      c: ['warn', 'No “Found one Java-level deadlock” does not prove that there is none.'], bad: ['lock', 'threads'], f: [['threads', 'lock', 'bad', 'cycle']], o: { mem: { c: ['A: has 1, wants 2', 'B: has 2, wants 1'], hl: [0, 1] } }, note: 'Found one Java-level deadlock:\n=============================\n"transfer-1": waiting to lock monitor …, which is held by "transfer-2"', m: ['hangs for ever', 'cycle of two addresses', 'lock order'] },
    { tag: 'CODE', n: 'From the program', h: 'Thread dumps and deadlock detection in Java',
      p: ['`Thread.getAllStackTraces()` gives the stacks of all platform threads. `ThreadMXBean` can do more: `dumpAllThreads(true, true)` with locks and owners, `getThreadCpuTime(id)` for the CPU time, `findDeadlockedThreads()`. With these you can build a watchdog which writes a report if requests have been stuck for more than 30 seconds.',
        'The program on the right brings about a real deadlock with two daemon threads, waits until both are stuck, and lets the MXBean report who holds what. Then it finds the CPU eater among three threads by the CPU times. Spring Boot’s Actuator and all monitoring agents work with precisely this interface.'],
      c: ['tip', 'A watchdog that writes a dump by itself is worth more than a good memory at 3 a.m.'], on: ['dump', 'threads'], bad: ['lock'], o: { mem: { c: ['findDeadlockedThreads()', 'getThreadInfo(ids)', 'getThreadCpuTime(id)'], hl: [0] } }, note: 'long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();', m: ['-', 'ThreadMXBean', '-'] },
    { tag: 'CONCEPT', n: 'Comparing dumps', h: 'One dump is a photograph, three are a film',
      p: ['A single dump does not say whether a thread has been in a place for 5 milliseconds or 5 minutes. With three dumps: the same stack in all of them → it is stuck or works there for long. Different stacks → it makes progress. The `cpu=` value distinguishes both: does it rise? Then it computes. Does it stand still? Then it waits.',
        'With 500 threads nobody reads everything. **Group** by the topmost five frames and count. Tools such as fastThread or IntelliJ (“Analyze Stack Trace or Thread Dump”) do so, and a small script is enough as well (see the coding exercise). First sort out the harmless ones: pool threads without work, `Reference Handler`, `Finalizer`, `Signal Dispatcher`, the compiler.'],
      c: ['key', 'Group by stack, sort by number, leave out idle ones. Then compare three dumps.'], on: ['dump'], o: { mem: { c: ['190 × getConnection', '10 × socketRead', '24 × idle', '12 × JVM'], hl: [0, 1] } }, note: 'same stack ×3 + cpu= constant → is waiting   ·   cpu= rising → is computing', m: ['-', 'equal in all three?', '-'],
      table: [['In three dumps', 'cpu=', 'Diagnosis'], ['same stack', 'rises by 10 s', 'endless loop / heavy calculation'], ['same stack, lock', 'constant', 'deadlock or a stuck holder'], ['same lock, changing holder', 'rises slowly', 'contention'], ['many in getConnection', 'constant', 'pool exhausted: look at the holders'], ['all idle', 'constant', 'no work arrives: look in front of the service']] },
    { tag: 'CASE', n: 'Virtual threads', h: 'The dump is empty, the service hangs nevertheless',
      p: ['After the change to virtual threads the same thing on Friday: nothing works. `Thread.print` shows 8 carriers (`ForkJoinPool-1-worker-…`) without work and no request. Only `Thread.dump_to_file` shows the 4000 virtual threads: 3990 in `Semaphore.acquire`, 10 in the payment service. The pattern is the old one, but you have to ask in the right place.',
        'If the carriers are busy with computing, then 8 virtual threads are calculating and the rest starves: CPU work does not belong in virtual threads. Up to Java 23 there was also pinning, i.e. blocking inside `synchronized`, which holds the carrier; JFR’s event `jdk.VirtualThreadPinned` shows it. The new names are helpful: `Thread.ofVirtual().name("order-", 0)`.'],
      c: ['tip', 'Give virtual threads names, too: without one the dump shows only "".'], bad: ['threads'], on: ['dump'], o: { mem: { c: ['8 carriers: idle', '3990 × Semaphore.acquire', '10 × PaymentClient'], hl: [2] } }, note: 'jcmd 1 Thread.dump_to_file /tmp/t.txt   // text, or -format=json', m: ['hangs', 'only in dump_to_file', 'the same: no timeout'], v: 'Java 21' },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about hanging services',
      p: ['“The application no longer responds. What do you do?” Three dumps, save the metrics, **then** restart, if customers are waiting. CPU high or low? High: `top -H`, the thread, the stack, perhaps a flame graph. Low: group, what is everybody waiting for, who holds it? At the end a permanent measure: timeouts, smaller transactions, order of locks.',
        '“What is the difference between BLOCKED and WAITING?” BLOCKED: it wants into a `synchronized`. WAITING: it has waited voluntarily and needs a signal. Note that threads waiting for a `ReentrantLock` are in `WAITING (parking)`, not `BLOCKED`. “Does a dump stop the application?” Yes, briefly: some milliseconds, far less than a heap dump.'],
      c: ['key', 'First secure the evidence, then restart, then cure the cause.'], on: ['dump', 'cpu', 'lock'], o: { mem: { c: ['3 dumps', 'CPU?', 'group', 'holder', 'cause'], hl: [3] } }, note: 'ReentrantLock → WAITING (parking)   ·   synchronized → BLOCKED', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'From the symptom to the cause',
      p: ['Four patterns, one tool. Those who have taken a few dumps of a **healthy** application beforehand recognize the sick one faster.',
        'The next lesson looks at the other end of the life of a process: how to bring the start from seconds down to milliseconds.'],
      c: ['key', 'Dump, group, find the holder. And set timeouts everywhere.'], on: ['cpu', 'threads', 'lock', 'dump'], note: 'jcmd <pid> Thread.print   ×3', m: ['-', '-', '-'],
      table: [['Symptom', 'Pattern in the dumps', 'Cause and cure'], ['CPU 100 % of a core', 'one thread RUNNABLE, same place', 'loop, regex → fix the algorithm'], ['CPU high, GC threads', 'GC Thread#n', 'memory → previous lesson'], ['Hangs, CPU low', 'many in getConnection, few in socketRead', 'missing timeout → timeout, call outside the transaction'], ['Does not scale', 'many BLOCKED on one address', 'work under the lock → shorten, split'], ['Hangs for ever', 'Found one Java-level deadlock', 'fixed lock order, tryLock'], ['Pool hangs, no deadlock', 'all in FutureTask.get', 'separate pools, join in stages']] },
  ],
  code: { title: 'JAVA', name: 'Watchdog.java', noviz: true, local: 'real threads and CPU times', src: `import java.lang.management.*;
import java.util.*;
import java.util.concurrent.CountDownLatch;

public class Main {
    static volatile boolean stop;

    static Thread daemon(String name, Runnable r) {
        Thread t = new Thread(r, name);
        t.setDaemon(true);                       // deadlocked threads must not keep the JVM alive
        t.start();
        return t;
    }
    static void both(Object first, Object second, CountDownLatch holding) {
        synchronized (first) {
            holding.countDown();
            try { holding.await(); } catch (InterruptedException e) { return; }
            synchronized (second) { System.out.println("never reached"); }
        }
    }

    public static void main(String[] args) throws Exception {
        ThreadMXBean mx = ManagementFactory.getThreadMXBean();

        // 1. the CPU eater: compare the CPU time, like cpu= in two dumps
        Thread loop = daemon("report-2", () -> { while (!stop) Math.sqrt(2); });
        Thread sleeper = daemon("mail-1", () -> { try { Thread.sleep(60_000); } catch (InterruptedException e) { } });
        Thread.sleep(400);
        Thread hot = mx.getThreadCpuTime(loop.threadId()) > 10 * mx.getThreadCpuTime(sleeper.threadId()) ? loop : sleeper;
        System.out.println("burns the CPU: " + hot.getName() + " " + hot.getState());
        stop = true;

        // 2. a real deadlock
        Object account1 = new Object(), account2 = new Object();
        CountDownLatch holding = new CountDownLatch(2);
        Thread a = daemon("transfer-1", () -> both(account1, account2, holding));
        Thread b = daemon("transfer-2", () -> both(account2, account1, holding));
        while (a.getState() != Thread.State.BLOCKED || b.getState() != Thread.State.BLOCKED) Thread.sleep(5);

        long[] ids = mx.findDeadlockedThreads();
        ThreadInfo[] infos = mx.getThreadInfo(ids, true, true);
        Arrays.sort(infos, Comparator.comparing(ThreadInfo::getThreadName));
        for (ThreadInfo t : infos)
            System.out.println(t.getThreadName() + " " + t.getThreadState() + " in " + t.getStackTrace()[0].getMethodName()
                + ", lock held by " + t.getLockOwnerName());
    }
}`, out: `burns the CPU: report-2 RUNNABLE
transfer-1 BLOCKED in both, lock held by transfer-2
transfer-2 BLOCKED in both, lock held by transfer-1` },
  codes: [
    { title: 'SHELL', name: 'dump.txt', src: `"http-nio-8080-exec-7" #42 [5213] daemon prio=5 os_prio=0 cpu=812.40ms elapsed=3600.12s tid=0x00007f3c nid=5213 waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
        at com.shop.PriceCache.get(PriceCache.java:31)
        - waiting to lock <0x000000071a2c4f10> (a com.shop.PriceCache)      # I want it
        at com.shop.OrderService.total(OrderService.java:88)

"http-nio-8080-exec-3" #38 [5209] daemon prio=5 os_prio=0 cpu=911.02ms elapsed=3600.15s tid=0x00007f3b nid=5209 runnable
   java.lang.Thread.State: RUNNABLE                                         # waits for the network!
        at sun.nio.ch.Net.poll(java.base@25/Native Method)
        at com.shop.PriceClient.load(PriceClient.java:54)
        at com.shop.PriceCache.get(PriceCache.java:33)
        - locked <0x000000071a2c4f10> (a com.shop.PriceCache)               # I have it
        at com.shop.OrderService.total(OrderService.java:88)

"pool-3-thread-1" #61 [5301] prio=5 cpu=1.20ms elapsed=3500.00s nid=5301 waiting on condition
   java.lang.Thread.State: WAITING (parking)                                # idle pool thread, harmless
        at jdk.internal.misc.Unsafe.park(java.base@25/Native Method)
        - parking to wait for  <0x000000071b000a88> (a …AbstractQueuedSynchronizer$ConditionObject)
        at java.util.concurrent.LinkedBlockingQueue.take(java.base@25/LinkedBlockingQueue.java:435)
        at java.util.concurrent.ThreadPoolExecutor.getTask(java.base@25/ThreadPoolExecutor.java:1090)` },
    { title: 'JAVA', name: 'SamePool.java', noviz: true, local: 'thread pool', src: `import java.util.concurrent.*;

public class Main {
    static String run(ExecutorService outer, ExecutorService inner) throws Exception {
        Future<String> f = outer.submit(() -> {
            Future<String> sub = inner.submit(() -> "done");
            try { return sub.get(1, TimeUnit.SECONDS); }        // without the limit: hangs for ever
            catch (TimeoutException e) { return "stuck: the subtask waits for my own thread"; }
        });
        return f.get();
    }

    public static void main(String[] args) throws Exception {
        try (ExecutorService one = Executors.newFixedThreadPool(1);
             ExecutorService two = Executors.newFixedThreadPool(1)) {
            System.out.println("same pool:      " + run(one, one));
            System.out.println("separate pools: " + run(one, two));
        }
    }
}`, out: `same pool:      stuck: the subtask waits for my own thread
separate pools: done` },
  ],
  quiz: [
    ['190 threads are in `HikariPool.getConnection`, 10 in `socketRead0` below `PaymentClient`. What is the cause?', ['The pool is too small', 'The ten slow remote calls which hold the connections', 'A deadlock in HikariCP', 'Too much CPU load'], 1, 'Look at those that hold what the others are waiting for.'],
    ['A thread is RUNNABLE in `Net.poll`. What is it doing?', ['Computing', 'Waiting for a monitor', 'Waiting for the network, without using CPU', 'It has ended'], 2, 'RUNNABLE includes waiting in native code.'],
    ['Where can you see virtual threads?', ['jcmd Thread.dump_to_file', 'jstack', 'jcmd Thread.print', 'top -H'], 0, 'The others only show platform threads.'],
  ],
  cheat: ['Before the restart: jcmd <pid> Thread.print, three times, 10 s apart.', 'High CPU: top -H → nid → stack.', 'Low CPU and hanging: group stacks, find the holder.', 'BLOCKED = synchronized; WAITING (parking) = ReentrantLock, queue, future.', 'RUNNABLE in socketRead0/Net.poll = waiting for the network.', 'Same holder for ever: deadlock. Changing holder: contention.', 'Virtual threads: Thread.dump_to_file.'],
}),
'graalvm-native': lesson({
  min: 21,
  learn: ['Say where the start-up time of a Java service goes', 'Explain native image and the closed world assumption', 'Name what needs configuration: reflection, proxies, resources', 'Describe CDS, AOT cache and CRaC as alternatives', 'Compare start, peak speed, memory and build time', 'Choose for functions, services and command line tools'],
  met: ['Start', 'Peak speed', 'Price'],
  boxes: [['jvm', 'JVM + JIT', 'server', 'slow start, fast later'], ['cds', 'CDS / AOT cache', 'folder', 'prepared classes'], ['crac', 'CRaC', 'clock', 'restored process'], ['native', 'Native image', 'chip', 'machine code at build']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'START-UP', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four seconds of start for 20 milliseconds of work',
      p: ['A function in the cloud resizes pictures. It is called now and then, and the platform switches it off in between. With Java the first call takes four seconds: starting the JVM, loading 8000 classes, building the Spring context, then 20 milliseconds of actual work. The colleagues with Go need 50 ms in total. Is Java unsuitable for this?',
        'The classic JVM was designed for servers that run for months: start leisurely, observe, then become very fast. In the cloud, with functions, autoscaling and command line tools, the start often counts more than the peak. There are four answers to this now, from “free of charge” to “a different machine altogether”, and this lesson puts them in order.'],
      c: ['key', 'The question is not “JVM or native?”, but: how long does the process live?'], bad: ['jvm'], o: { mem: { c: ['JVM 40 ms', 'classes 1500', 'context 2400', 'work 20'], hl: [1, 2] } }, note: 'cold start 4 s · work 20 ms', m: ['4 s', '-', '-'], hub: [['rest', 'serverless']] },
    { tag: 'THEORY', n: 'Where the time goes', h: 'The JVM itself starts in 40 milliseconds',
      p: ['“Hello World” takes about 40 ms. The rest of a typical Spring Boot start of 2 to 4 seconds is distributed as follows: **reading, verifying and linking classes** (often a third), **scanning the classpath** and evaluating annotations and conditions, creating beans, and all of it in the interpreter, since nothing is warm yet. Connection pools and schema checks come on top.',
        'So before changing the technology, look: which part can simply be dropped? Lazy initialization, fewer starters, no Hibernate `ddl-auto` check, migrations in a separate step, enough CPU for the start. `-Xlog:startuptime` does not exist, but Spring’s `ApplicationStartup` with JFR shows the time per bean. Often half of it disappears without any new technology.'],
      c: ['tip', 'First delete unnecessary start-up work, then speed up the rest.'], on: ['jvm'], o: { mem: { c: ['JVM', 'load classes', 'scan', 'beans', 'pools'], hl: [1, 2, 3] } }, note: 'application.setApplicationStartup(new FlightRecorderApplicationStartup())', m: ['2–4 s', 'full', '-'] },
    { tag: 'CONCEPT', n: 'CDS and AOT cache', h: 'Load the classes already digested',
      p: ['**Class Data Sharing** stores the classes in their finished, linked form in a file which is mapped into memory at the start. For the classes of the JDK this has been on by default since Java 12. For your own there is AppCDS: `-XX:ArchiveClassesAtExit=app.jsa`. This brings 30 to 50 % off the start, without changing the code.',
        'From Java 24 on, its successor is the **AOT cache** from project Leyden: a training run notes which classes are loaded and linked, later runs begin there. Java 25 simplified it to a single option and adds the profiles of methods, so that C2 begins earlier. Everything remains a completely normal JVM: reflection, agents and peak speed unchanged.'],
      c: ['key', 'The AOT cache costs one training run and gives up nothing. Start with this.'], on: ['cds', 'jvm'], f: [['cds', 'jvm', 'good', 'mapped']], o: { mem: { c: ['training run', 'app.aot', 'start: 4 s → 2 s'], hl: [2] } }, note: 'java -XX:AOTCacheOutput=app.aot -jar app.jar   →   java -XX:AOTCache=app.aot -jar app.jar', m: ['≈ half', 'full, sooner', 'a training run'], v: 'AOT cache: 24, one step + profiles: 25' },
    { tag: 'CONCEPT', n: 'CRaC', h: 'Freeze the warm process, thaw it as often as you like',
      p: ['**Coordinated Restore at Checkpoint** takes a picture of a warmed-up process: heap, threads, compiled code. On starting, this picture is loaded, and after 50 to 100 ms the service is there, **with** its warm JIT code. No other approach offers both. It is not part of OpenJDK itself; Azul and BellSoft supply builds, AWS Lambda offers something similar as SnapStart.',
        'The difficulty: what is in the picture is old. Open connections and files must be closed before and reopened afterwards (`beforeCheckpoint`, `afterRestore`); Spring Boot takes care of this for its own components. **Secrets and random seeds** are in the picture too: all copies would generate the same “random” numbers if you do not take care. Linux only.'],
      c: ['warn', 'A checkpoint contains secrets in clear text, and random generators must be newly seeded after the restore.'], on: ['crac'], bad: [], f: [['jvm', 'crac', 'good', 'checkpoint']], o: { mem: { c: ['warm process', '→ picture on disk', '→ restore 60 ms'], hl: [2] } }, note: 'java -XX:CRaCCheckpointTo=cr …   →   java -XX:CRaCRestoreFrom=cr', m: ['≈ 0.1 s', 'full at once', 'handle connections, secrets'] },
    { tag: 'CONCEPT', n: 'Native image', h: 'Compile everything beforehand, and do without the JVM',
      p: ['GraalVM’s `native-image` starts at `main`, follows all calls, and compiles what is **reachable** into an executable file for exactly one platform. What is not reachable is missing. There is no class loading, no interpreter, no JIT; a small runtime with garbage collector and threads (“Substrate VM”) is linked in.',
        'In addition static initializers can be run **during the build**: their result is written into the file as a ready heap. The outcome: start in 20 to 100 ms instead of 2 to 4 s, 50 to 100 MB of memory instead of 250 to 400, and a container image without a JDK. For this the build takes minutes and several gigabytes of memory.'],
      c: ['key', 'Native image moves the work from each start to the build.'], on: ['native'], dim: ['jvm'], o: { mem: { c: ['main()', '→ reachable methods', '→ one executable', 'start 30 ms'], hl: [3] } }, note: 'native-image -jar app.jar   →   ./app', m: ['0.03–0.1 s', 'good, not the best', 'build in minutes'] },
    { tag: 'THEORY', n: 'Closed world', h: 'What is not seen during the build does not exist',
      p: ['The analysis must know everything. `new OrderService()` it sees. `Class.forName(name)` with a name from a file it does not see, and the class is missing from the program: `ClassNotFoundException` at run time, although it is in the jar. This affects **reflection, dynamic proxies, resources, serialization, JNI** and classes generated at run time, so precisely what Spring, Hibernate and Jackson live on.',
        'The way out is **metadata**: JSON files under `META-INF/native-image/` which list what is needed by reflection. The sources: the libraries themselves, a shared repository of metadata, the **tracing agent**, which notes during a normal run what is used, and the framework. Spring Boot 3 runs an **AOT step** during the build that turns the bean definitions into ordinary code and writes the hints.'],
      c: ['warn', 'Reflection with names that only become known at run time needs metadata.'], on: ['native'], bad: [], o: { mem: { c: ['new X(): seen', 'Class.forName("X"): constant, seen', 'Class.forName(cfg): not seen ✗'], hl: [2] } }, note: 'java -agentlib:native-image-agent=config-output-dir=META-INF/native-image -jar app.jar', m: ['-', '-', 'metadata'] },
    { tag: 'CODE', n: 'Seen or not seen', h: 'Three ways to a plug-in',
      p: ['The program on the right creates the same class in three ways. With `new` the analysis sees it directly. With `Class.forName` and a name that is put together, only at run time. With a **registry** of constructor references (`Map<String, Supplier<Codec>>`) each class is mentioned in the code, and nothing has to be configured.',
        'On the JVM all three work, and that is the treacherous part: the error appears only in the native program. So the tests must run **as a native image** too (`mvn -PnativeTest test`). A good side effect of the rule “avoid reflection”: the code becomes clearer and faster on the JVM as well. Frameworks such as Micronaut and Quarkus do this work at build time from the outset.'],
      c: ['tip', 'A map of constructor references replaces most home-made reflection.'], on: ['native', 'jvm'], o: { mem: { c: ['new Gzip()', 'forName(…)', 'Map → Gzip::new'], hl: [2] } }, note: 'Map<String, Supplier<Codec>> codecs = Map.of("gzip", Gzip::new);', m: ['-', '-', 'less magic'] },
    { tag: 'TRADE-OFF', n: 'Peak speed', h: 'No profile, so more caution',
      p: ['In the native program nothing observes which branch is hot. The code is good but cannot speculate. Compared with a warm C2, throughput is typically 10 to 40 % lower. **PGO** (profile-guided optimization) helps: build an instrumented version, run it under load, build again with the profile. Then the gap nearly closes.',
        'The garbage collector matters as well: by default there is a simple serial one, fine for small heaps, with noticeable pauses for large ones. G1 and PGO are only in Oracle GraalVM, not in the Community Edition; its licence permits free production use under certain conditions, so read it. For a service with a heap of 8 GB running for weeks the JVM is mostly the better choice.'],
      c: ['key', 'Short life: native wins. Long life under load: the JIT wins.'], on: ['jvm', 'native'], o: { mem: { c: ['after 1 s: native ahead', 'after 60 s: equal', 'after 10 min: JVM ahead'], hl: [2] } }, note: 'native-image --pgo-instrument …   →   run   →   native-image --pgo=default.iprof …', m: ['-', '60–100 % of C2', 'PGO, GC edition'],
      table: [['', 'JVM', 'AOT cache', 'CRaC', 'Native image'], ['Start (Spring Boot)', '2–4 s', '1–2 s', '≈ 0.1 s', '≈ 0.1 s'], ['Memory', '250–400 MB', 'same', 'same', '50–120 MB'], ['Peak speed', '100 %', '100 %', '100 %', '60–90 %, more with PGO'], ['Build', 'seconds', '+ training run', '+ checkpoint', 'minutes, GBs'], ['Reflection, agents', 'everything', 'everything', 'everything', 'metadata, hardly any agents'], ['Platform', 'everywhere', 'everywhere', 'Linux', 'one build per platform']] },
    { tag: 'PROBLEM', n: 'What hurts', h: 'The price in everyday work',
      p: ['Builds: three to ten minutes and 4 to 8 GB of memory per service, so CI becomes slower and developers continue working on the JVM. **Different behaviour**: errors that occur only in the native program. Tools: no `jcmd` as you know it, no agents at run time (so monitoring must be built in), JFR and heap dumps only if they were enabled in the build.',
        'Build-time initialization has its traps: a `static final Instant START = Instant.now()` would contain the time of the **build**, an environment variable read in a static initializer that of the build server, a `SecureRandom` a fixed seed. By default GraalVM therefore initializes your own classes at run time, and you have to permit it for each class explicitly.'],
      c: ['warn', 'Never store secrets, times or random generators in classes initialized at build time.'], bad: ['native'], o: { mem: { c: ['build 6 min', 'errors only in native', 'no agents', 'START = time of the build!'], hl: [3] } }, note: '--initialize-at-build-time=com.shop.Tables   // only for harmless classes', m: ['fast', '-', 'build, tools, traps'] },
    { tag: 'CONCEPT', n: 'GraalVM is more', h: 'One name, three things',
      p: ['“GraalVM” means: (1) a **JIT compiler** written in Java that can replace C2 in a normal JVM; (2) **native-image**; (3) a **polyglot runtime** which executes JavaScript, Python and others within a Java process (`Context.create().eval("js", "1 + 1")`). In job adverts nearly always the second is meant. Ask what the team actually uses.',
        'Do not confuse it with the AOT topics of the JDK. The earlier experiment `jaotc` was removed in Java 17. Project **Leyden** takes up the idea within OpenJDK and goes its own way: shifting work to the training run step by step, without giving up the dynamic nature of Java. So the gap is narrowing from the JVM’s side.'],
      c: ['tip', 'Leyden (AOT cache) keeps all the features of Java; native image gives some up for more speed at the start.'], on: ['native', 'cds'], o: { mem: { c: ['Graal JIT', 'native-image', 'polyglot'], hl: [1] } }, note: 'java -XX:+UseJVMCICompiler …   // Graal as the JIT, in GraalVM distributions', m: ['-', '-', '-'], v: 'jaotc removed: 17' },
    { tag: 'CASE', n: 'Three services', h: 'Who gets what?',
      p: ['**The picture function**: short life, called rarely, pays per millisecond. Native image; from 4 s to 80 ms, and 128 MB are enough. **The order service**: 12 instances, running for weeks, deployed twice a day, much throughput. JVM with AOT cache and a warm-up before “ready”. The start falls from 9 to 4 seconds, and nobody has to deal with metadata.',
        '**A command line tool** for customers: native image as well, since the customer needs no JDK, and `--help` should not take half a second. And a batch that runs for two hours each night: plain JVM, as two seconds do not matter. Notice that the decision was made in each case by the **lifetime** and by who bears the costs, not by fashion.'],
      c: ['key', 'Function and CLI: native. Long-running service: JVM + AOT cache. Batch: plain JVM.'], on: ['native', 'cds', 'jvm'], o: { mem: { c: ['function → native', 'service → AOT cache', 'CLI → native', 'batch → JVM'], hl: [0, 1, 2, 3] } }, note: 'mvn -Pnative spring-boot:build-image', m: ['per case', 'per case', 'per case'], hub: [['docker', 'image-size']] },
    { tag: 'TRADE-OFF', n: 'Smaller steps', h: 'A lot is possible without leaving the JVM',
      p: ['Smaller image: `jlink` builds a runtime with only the modules needed, 50 instead of 300 MB (see module M29). Less memory: `-XX:+UseSerialGC` and `-Xss512k` for small services, compact object headers (the default in Java 27). Faster warm-up: more CPU at the start, `-XX:TieredStopAtLevel=1` for short-lived processes.',
        'Or the architecture: one instance always warm (“provisioned concurrency”) costs a few euros a month and removes the cold start completely. A queue in front makes it irrelevant whether the first picture takes four seconds. Not every cold start is a problem; with 99 % of calls meeting a warm instance, look at p99 before you rebuild everything.'],
      c: ['tip', 'Check whether anyone notices the cold start at all. Look at the percentiles.'], on: ['jvm', 'cds'], o: { mem: { c: ['jlink', 'SerialGC', 'warm instance', 'queue'], hl: [2, 3] } }, note: 'java -XX:TieredStopAtLevel=1 -XX:+UseSerialGC -XX:AOTCache=app.aot -jar tool.jar', m: ['better', 'less with C1 only', 'little'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about native image',
      p: ['“What is a native image?” An executable file, compiled in advance from everything reachable from `main`; no JVM, no class loading, no JIT. “What is the closed world assumption?” Everything must be known at build time; reflection, proxies and resources need metadata. “Does garbage collection exist?” Yes, it is built in.',
        '“Is native always faster?” At the start, yes, and more economical with memory. In throughput over a long time normally not, as there is no profile. “How does Spring Boot manage it?” With an AOT step that generates bean definitions as code and hints for reflection; conditions (`@Conditional`, profiles) are thereby **fixed at build time**. This last point is the one few candidates know.'],
      c: ['tip', 'With Spring Boot native, profiles and conditions are evaluated during the build.'], on: ['native'], o: { mem: { c: ['reachable from main', 'closed world', 'metadata', 'no JIT', 'conditions fixed'], hl: [4] } }, note: '@Profile and @ConditionalOnProperty: decided in the AOT step', m: ['fast', 'lower', 'closed world'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Four ways to a faster start',
      p: ['Go from top to bottom, and stop as soon as it is fast enough.',
        'With this the module on JIT and troubleshooting is complete. Reflection has come up again and again as the thing that is hard to foresee. The next module is about exactly that: how programs look at and change themselves.'],
      c: ['key', 'Tidy up → AOT cache → CRaC or native image. Measure after each step.'], on: ['jvm', 'cds', 'crac', 'native'], note: 'how long does the process live?', m: ['-', '-', '-'],
      table: [['Step', 'Effort', 'Good for'], ['Remove start-up work', 'small', 'everyone'], ['CDS / AOT cache', 'one training run', 'every service on 25+'], ['CRaC / SnapStart', 'handle connections and secrets', 'functions on Lambda, fast scaling'], ['Native image', 'metadata, long builds, native tests', 'functions, CLI, tiny containers'], ['Warm instance, queue', 'money or architecture', 'rare cold starts']] },
  ],
  code: { title: 'JAVA', name: 'Plugins.java', local: 'the browser JVM formats exception messages differently', src: `import java.util.*;
import java.util.function.Supplier;

interface Codec { String name(); }
class Gzip implements Codec { public String name() { return "gzip"; } }
class Zstd implements Codec { public String name() { return "zstd"; } }

public class Main {
    // 1. the analysis of native-image sees the class directly
    static Codec direct() { return new Gzip(); }

    // 2. the name only arises at run time: needs reflection metadata in a native image
    static Codec reflective(String name) throws ReflectiveOperationException {
        String cls = Character.toUpperCase(name.charAt(0)) + name.substring(1);
        return (Codec) Class.forName(cls).getDeclaredConstructor().newInstance();
    }

    // 3. each class is mentioned in the code: nothing to configure
    static final Map<String, Supplier<Codec>> REGISTRY = new TreeMap<>(Map.of("gzip", Gzip::new, "zstd", Zstd::new));
    static Codec registry(String name) {
        Supplier<Codec> s = REGISTRY.get(name);
        if (s == null) throw new IllegalArgumentException("unknown codec " + name + ", known: " + REGISTRY.keySet());
        return s.get();
    }

    public static void main(String[] args) throws Exception {
        System.out.println(direct().name() + " " + reflective("zstd").name() + " " + registry("zstd").name());
        try { reflective("lz4"); }
        catch (ClassNotFoundException e) { System.out.println("reflection: " + e); }      // in a native image even for “zstd”
        try { registry("lz4"); }
        catch (IllegalArgumentException e) { System.out.println("registry:   " + e.getMessage()); }
        System.out.println("native image: " + (System.getProperty("org.graalvm.nativeimage.imagecode") != null));
    }
}`, out: `gzip zstd zstd
reflection: java.lang.ClassNotFoundException: Lz4
registry:   unknown codec lz4, known: [gzip, zstd]
native image: false` },
  codes: [
    { title: 'SHELL', name: 'four-ways.sh', src: `# 1. AOT cache (Java 25): one training run, then use it
java -XX:AOTCacheOutput=app.aot -jar app.jar      # exercise it briefly, then stop
java -XX:AOTCache=app.aot -jar app.jar

# 2. AppCDS (Java 13+)
java -XX:ArchiveClassesAtExit=app.jsa -jar app.jar
java -XX:SharedArchiveFile=app.jsa -jar app.jar

# 3. CRaC (builds by Azul or BellSoft, Linux)
java -XX:CRaCCheckpointTo=/cr -jar app.jar &      # warm it up
jcmd app.jar JDK.checkpoint
java -XX:CRaCRestoreFrom=/cr

# 4. native image (GraalVM)
mvn -Pnative native:compile                       # Spring Boot 3+, minutes
./target/app                                      # Started in 0.08 seconds
mvn -PnativeTest test                             # tests as a native program!` },
    { title: 'JSON', name: 'reachability-metadata.json', src: `{
  "reflection": [
    { "type": "com.shop.Zstd", "methods": [ { "name": "<init>", "parameterTypes": [] } ] },
    { "type": "com.shop.OrderDto", "allDeclaredFields": true, "allDeclaredConstructors": true }
  ],
  "resources": [ { "glob": "templates/*.html" } ]
}` },
  ],
  quiz: [
    ['What does “closed world” mean for a native image?', ['It has no network access', 'Everything that is used must be known at build time', 'It only runs in containers', 'The source code is secret'], 1, 'Reflection with unknown names needs metadata.'],
    ['A service runs for weeks under high load. What suits best?', ['JVM, with an AOT cache for the start', 'Native image without PGO', 'TieredStopAtLevel=1', '-Xint'], 0, 'The JIT reaches the higher peak speed.'],
    ['Why must random generators be considered with CRaC?', ['They are forbidden', 'They are too slow', 'They need the network', 'All restored copies would continue from the same state'], 3, 'The same goes for secrets and times in the picture.'],
  ],
  cheat: ['Start-up: loading classes, scanning, beans, all of it cold.', 'AOT cache (25): -XX:AOTCacheOutput, then -XX:AOTCache. No loss of features.', 'CRaC: restores a warm process; close connections, renew seeds and secrets.', 'Native image: ≈ 0.1 s, less memory, minutes of build, no JIT.', 'Closed world: reflection, proxies, resources need metadata.', 'Spring native: profiles and conditions are fixed at build time.', 'Function, CLI → native. Service → JVM + AOT cache.'],
}),
};
