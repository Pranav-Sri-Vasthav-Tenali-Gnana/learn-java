export default {
'visibility-reordering': [
  ['m', 'A plain `boolean stop` is set by `main`, while a worker loops on `while (!stop)`. What does the Java Memory Model promise?', ['Nothing: the worker may never see the change', 'The worker sees it within a few milliseconds', 'The worker sees it after the next garbage collection', 'The worker sees it once its time slice ends'], 0, 'Without a happens-before edge there is no upper limit for the delay.'],
  ['m', 'What does “hoisting” mean for `while (!stop) n++;`?', ['The loop runs on a faster core', 'The read of stop moves in front of the loop and is done once', 'The variable moves from the heap to the metaspace', 'The loop is split between two threads'], 1, 'stop is loop-invariant for this thread alone, so the JIT reads it only once.'],
  ['m', 'Why does the endless loop often stop properly while you debug it?', ['The debugger makes all fields volatile', 'Breakpoints call notifyAll()', 'The code runs interpreted, and the interpreter reads the field each time', 'The debugger disables the CPU caches'], 2, 'Only the optimised machine code lacks the read.'],
  ['m', 'Which property does `volatile` **not** give?', ['Visibility of the last write', 'Order of surrounding writes', 'Indivisible reads of a long', 'An atomic `count++`'], 3, 'Read, add and write stay three steps, between which another thread can act.'],
  ['m', 'What does cache coherence (MESI) guarantee?', ['Once a write is in the cache, no core can read the old value of that line', 'All variables are always in main memory', 'Compiled code never reorders', 'Two writes of different variables are seen in order on every CPU'], 0, 'Other copies are invalidated before the write; ordering between lines is another matter.'],
  ['m', 'What is a store buffer?', ['A part of the Java heap', 'A queue private to a core in which writes wait until the cache line is owned', 'The buffer behind System.out', 'A list of all volatile fields'], 1, 'It lets the core go on at once, and delays the write for the others.'],
  ['m', 'Which effect visible to others can even strict x86 processors produce?', ['Two writes are swapped', 'Two reads are swapped', 'A later read takes effect before an earlier write', 'None at all'], 2, 'That is the store buffer effect: write → read of another variable.'],
  ['m', 'Writer: `data = 42; ready = true;`, reader: `if (ready) use(data);`. Which single change makes it right?', ['Declare data volatile', 'Swap the two writes', 'Add Thread.yield() to the reader', 'Declare ready volatile'], 3, 'The flag is written last and read first; the volatile flag carries data with it.'],
  ['m', 'What does as-if-serial mean?', ['Each thread observes its own results as if its code ran in the written order', 'All threads run one after the other', 'All threads see the same order of all writes', 'Compilers may not reorder anything'], 0, 'The promise is limited to the thread itself.'],
  ['m', 'Which pair of statements may the compiler swap?', ['`a = 1; b = a;`', '`a = 1; b = 2;`', '`a = read(); b = a + 1;`', '`i++; arr[i] = 0;`'], 1, 'Only the first pair without data dependency can be swapped; the others depend on each other.'],
  ['m', 'A program with a data race ran for years on x86 and fails on ARM servers. Why?', ['ARM has no cache coherence', 'The JMM differs per platform', 'ARM may reorder independent reads and writes that x86 keeps in order', 'ARM does not support volatile'], 2, 'The program was always wrong; x86 merely hid it. The JMM is the same everywhere.'],
  ['m', 'What does sequential consistency mean?', ['Threads run one after the other', 'Every write goes to disk first', 'Each thread has its own copy of the heap', 'All results can be explained by one interleaving of the steps in program order'], 3, 'Java guarantees it only for programs without data races.'],
  ['m', 'Which plain reads and writes may tear according to the JLS?', ['long and double', 'int and float', 'references', 'boolean and byte'], 0, 'Two 32-bit halves are allowed for non-volatile 64-bit values.'],
  ['m', 'What does the JLS say on `Thread.sleep` and memory?', ['It flushes all caches', 'It has no synchronization semantics', 'It works like volatile for the caller', 'It makes writes visible after 1 ms'], 1, 'JLS 17.3: the compiler need not reload or write back anything because of sleep or yield.'],
  ['m', 'How expensive is a volatile **read** on x86?', ['About as much as a read from disk', 'Always a trip to RAM, some 100 ns', 'About as much as an ordinary read, plus lost compiler optimisations', 'As much as a contended lock'], 2, 'It is an ordinary load; the write is the more costly half.'],
  ['m', 'Which tool checks litmus tests for Java?', ['JMH', 'JUnit', 'jstack', 'jcstress'], 3, 'It runs tiny concurrent tests millions of times and compares the results with the allowed ones.'],
  ['m', 'Only the writer uses `synchronized`; the reader reads the field plainly. What follows?', ['No guarantee: both sides must use the same lock', 'It is correct, since the writer flushes', 'It is correct for int but not for long', 'It is a compile error'], 0, 'An edge leads from unlock to a later lock of the same monitor; a reader without a lock has none.'],
  ['m', 'A memory barrier …', ['stops all other threads', 'keeps certain reads and writes from moving across it', 'deletes the cache', 'is a lock with timeout'], 1, 'It restricts order; it blocks nobody.'],
  ['m', 'Two threads write to neighbouring elements `b[0]` and `b[1]` of a `byte[]` without synchronization. What can happen?', ['One byte may overwrite the other', 'An ArrayStoreException', 'Neither destroys the other’s value', 'Both values become 0'], 2, 'The JMM forbids word tearing between separate fields and array elements; it may only be slow (false sharing).'],
  ['m', 'Which is the best natural flag to stop a worker that also sleeps or waits?', ['A plain boolean', 'A volatile boolean alone', 'System.exit', 'interrupt(): it is visible and also wakes the thread'], 3, 'A volatile flag is seen only after the sleep; the interrupt ends the waiting.'],
  ['o', `public class Main {
    static volatile boolean stop;
    public static void main(String[] args) throws Exception {
        Thread t = new Thread(() -> { while (!stop) { } System.out.print("ended "); });
        t.start();
        Thread.sleep(50);
        stop = true;
        t.join();
        System.out.println(t.getState());
    }
}`, ['Runs for ever', 'ended TERMINATED', 'ended RUNNABLE', 'TERMINATED'], 1, 'With volatile the loop must read again and see the write.'],
  ['o', `public class Main {
    static int data;
    static volatile boolean ready;
    public static void main(String[] args) throws Exception {
        Thread r = new Thread(() -> {
            while (!ready) Thread.onSpinWait();
            System.out.println(data);
        });
        r.start();
        data = 42;
        ready = true;
        r.join();
    }
}`, ['0', '0 or 42', '42', 'Nothing'], 2, 'data was written before the volatile write, so the reader that sees ready also sees 42.'],
  ['o', `public class Main {
    static int x;
    public static void main(String[] args) throws Exception {
        x = 1;
        Thread t = new Thread(() -> { System.out.print(x + " "); x = 2; });
        t.start();
        t.join();
        System.out.println(x);
    }
}`, ['0 2', '1 1', '0 1', '1 2'], 3, 'start() makes earlier writes visible to the new thread, join() makes its writes visible to the caller.'],
  ['o', `int a = 1;
int b = 2;
a = b;
b = a + 1;
System.out.println(a + " " + b);`, ['2 3', '1 2', '2 2', 'Not determined'], 0, 'Within one thread the result is as if serial, whatever is reordered below.'],
  ['o', `public class Main {
    static volatile int n;
    public static void main(String[] args) throws Exception {
        Thread a = new Thread(() -> { for (int i = 0; i < 1000; i++) n++; });
        a.start();
        a.join();
        Thread b = new Thread(() -> { for (int i = 0; i < 1000; i++) n++; });
        b.start();
        b.join();
        System.out.println(n);
    }
}`, ['1000', '2000', 'Less than 2000', 'Not determined'], 1, 'The threads run one after the other, so nothing is lost. In parallel, volatile ++ would lose updates.'],
  ['o', `long old = 0x00000000_FFFFFFFFL;
long neu = 0x00000001_00000000L;
long torn = (neu & 0xFFFFFFFF_00000000L) | (old & 0xFFFFFFFFL);
System.out.println(torn == old || torn == neu);
System.out.println(Long.toHexString(torn));`, ['true\n100000000', 'false\n100000001', 'false\n1ffffffff', 'true\nffffffff'], 2, 'Upper half of the new, lower half of the old value: a number nobody wrote.'],
  ['o', `public class Main {
    static boolean stop;
    public static void main(String[] args) throws Exception {
        Object lock = new Object();
        Thread t = new Thread(() -> {
            int rounds = 0;
            while (true) {
                synchronized (lock) { if (stop) break; }
                rounds = 1;
            }
            System.out.print("seen ");
        });
        t.start();
        synchronized (lock) { stop = true; }
        t.join();
        System.out.println("done");
    }
}`, ['Runs for ever', 'done seen', 'seen', 'seen done'], 3, 'Both sides use the same lock, so the plain field is safe.'],
  ['o', `Thread t = new Thread(() -> {
    long n = 0;
    while (!Thread.currentThread().isInterrupted()) n++;
    System.out.print(Thread.currentThread().isInterrupted() + " ");
});
t.start();
t.interrupt();
t.join();
System.out.println(t.getState());`, ['true TERMINATED', 'false TERMINATED', 'true RUNNABLE', 'Runs for ever'], 0, 'The interrupt status is visible across threads, and isInterrupted() does not clear it.'],
  ['o', `public class Main {
    static int[] data = new int[3];
    static volatile int published = -1;
    public static void main(String[] args) throws Exception {
        Thread r = new Thread(() -> {
            int seen;
            while ((seen = published) < 2) Thread.onSpinWait();
            System.out.println(data[0] + data[1] + data[2]);
        });
        r.start();
        for (int i = 0; i < 3; i++) { data[i] = (i + 1) * 10; published = i; }
        r.join();
    }
}`, ['0', '60', '30', 'Not determined'], 1, 'Seeing published == 2 implies seeing all three array writes made before it.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        // all interleavings of  A: x=1; r1=y   and   B: y=1; r2=x
        Set<String> results = new TreeSet<>();
        for (String order : List.of("AABB", "ABAB", "ABBA", "BAAB", "BABA", "BBAA")) {
            int x = 0, y = 0, r1 = 0, r2 = 0, a = 0, b = 0;
            for (char c : order.toCharArray()) {
                if (c == 'A') { if (a++ == 0) x = 1; else r1 = y; }
                else { if (b++ == 0) y = 1; else r2 = x; }
            }
            results.add(r1 + "" + r2);
        }
        System.out.println(results);
    }
}`, ['[00, 01, 10, 11]', '[11]', '[01, 10, 11]', '[01, 10]'], 2, 'No interleaving gives 00; a real machine with plain fields gives it nevertheless.'],
  ['o', `public class Main {
    static volatile int[] arr = {1, 2, 3};
    public static void main(String[] args) throws Exception {
        Thread t = new Thread(() -> arr = new int[]{4, 5, 6});
        t.start();
        t.join();
        int[] seen = arr;
        seen[0]++;
        System.out.println(arr[0] + " " + (seen == arr));
    }
}`, ['4 true', '2 false', '5 false', '5 true'], 3, 'volatile concerns the reference; both names point to the same array.'],
  ['o', `byte[] b = new byte[2];
Thread p = new Thread(() -> { for (int i = 0; i < 100; i++) b[0]++; });
Thread q = new Thread(() -> { for (int i = 0; i < 50; i++) b[1]++; });
p.start(); q.start();
p.join(); q.join();
System.out.println(b[0] + " " + b[1]);`, ['100 50', 'Not determined', '50 100', '150 0'], 0, 'Each element has only one writer, and neighbours do not disturb each other.'],
  ['t', 'A worker loops on `while (!stop)` and never ends although `stop` was set to true. Explain why, and how you repair it.', 'The field is plain, so nothing obliges the worker to notice writes of other threads. The JIT compiler sees that the loop does not change the field, reads it once before the loop and compiles an endless loop. The interpreter reads it each time; therefore the error appears only after the code has become hot, and vanishes in the debugger or after adding a println.\nThe repair is to declare the field volatile. The write then happens-before each later read that sees it, and the compiler may no longer cache the read. Alternatives are an AtomicBoolean, the same lock on both sides, or interrupt(), which also wakes the thread from sleep and wait. A sleep in the loop only hides the problem.'],
  ['t', 'Distinguish atomicity, visibility and ordering, each with an example.', 'Atomicity asks whether others can observe an operation half done. count++ consists of reading, adding and writing, so two threads can both read 41 and lose an increment. Visibility asks whether another thread sees a write at all: a stop flag without volatile may stay invisible for ever, though the write itself is a single step.\nOrdering asks whether writes are seen in the order of the program: after data = 42; ready = true another thread may see ready but the old data. volatile solves the second and third question, not the first. Atomic classes solve all of them for one variable, and a lock for a whole block, provided all accesses use it.'],
  ['t', 'What is wrong with the sentence “volatile variables are read from main memory”?', 'It describes a hardware that does not exist in this form. Caches are kept coherent by a protocol such as MESI: before a core writes a line, the copies in other caches are invalidated. A volatile read can therefore be served from the L1 cache, and on x86 it is an ordinary load instruction.\nThe sentence also leaves out the most important part, the ordering. The correct description is that a volatile write happens-before every later read of this variable. So the reader sees the value and everything the writer had done before. In practice the JVM achieves this by forbidding the compiler to cache or move the access, and by fences that empty the store buffer where the processor needs it.'],
  ['t', 'Which layers can make a thread see an “impossible” state?', 'First the compiler: the JIT keeps fields in registers, moves reads out of loops, merges writes and changes their order. This happens on every platform. Second the processor: writes wait in the store buffer while later reads are already executed, and weakly ordered CPUs such as ARM let independent reads and writes overtake one another.\nThird, simple timing: the scheduler may interrupt a thread between two steps, so that check-then-act goes wrong even with perfect visibility. The caches themselves are coherent and not a source of stale values. As a Java programmer I need not track these layers; I use volatile, atomics or locks, and the JVM binds compiler and processor accordingly.'],
  ['t', 'Explain the store-buffer litmus test and its result.', 'Two threads start with x = y = 0. One writes x = 1 and then reads y, the other writes y = 1 and then reads x. In every interleaving of these four steps at least one thread reads 1. On real hardware both reads nevertheless sometimes give 0, since each write is still in the private store buffer of its core when the reads are executed. The compiler may also swap the two statements.\nThe result proves that plain Java fields are not sequentially consistent. If both fields are volatile, the result 0, 0 is forbidden, as volatile actions have one total order that respects the program order. Algorithms such as Dekker’s or Peterson’s mutual exclusion depend on exactly this property.'],
  ['t', 'Why does the language allow reordering at all? Would it not be simpler to forbid it?', 'Forbidding it would make nearly all programs markedly slower, since almost no code is shared between threads at any moment. Register allocation, moving code out of loops, vectorisation and out-of-order execution all rely on changing the order of memory accesses. A thread itself notices nothing, thanks to the as-if-serial rule.\nThe JMM is therefore a bargain. The programmer marks the few points at which threads communicate, with volatile, locks, atomics or the classes of java.util.concurrent. The JVM guarantees order at these points and may optimise in between. A program without data races then behaves as if it were sequentially consistent, so in practice you get the simple picture after all.'],
  ['t', 'A colleague says: “We run on x86, which is strongly ordered, so we do not need volatile.” Answer.', 'x86 restricts only the processor. The JIT compiler works before that, and it may drop, merge or move plain accesses on x86 just as on other platforms. The endless loop on a plain stop flag is easily shown on an ordinary x86 laptop.\nMoreover, x86 itself allows that a later read overtakes an earlier write. And platforms change: many companies move to ARM servers such as Graviton for reasons of cost, and developers use ARM laptops. Code that relied on x86 then fails rarely and without pattern. volatile costs almost nothing for reads on x86, so there is not even a saving that could justify the risk.'],
  ['t', 'Why does a `System.out.println` in a loop often make a visibility bug disappear, and why is this no solution?', 'println enters a synchronized block and calls a lot of code that the compiler does not fully inline. It must assume that this code could change fields, so it reads the flag again in each round instead of keeping it in a register. Besides, output slows the loop and changes the timing.\nNone of this is guaranteed. The reader locks the monitor of the stream, but the writer does not lock it before, so there is no happens-before edge between the two. A new JDK, better inlining or a removed log line brings the bug back. I take the disappearance as a hint that a visibility problem exists, then look for the shared field and make the connection explicit.'],
  ['t', 'What is word tearing, and which accesses in Java are always atomic?', 'Reads and writes of all primitive types except long and double, and of references, are atomic: a reader sees either the old or the new value. For plain long and double the JLS permits splitting into two 32-bit accesses, so a reader might see half of each. Declaring the variable volatile removes this, as do locks and AtomicLong.\nOn 64-bit JVMs these accesses are in practice done in one step, but relying on it is not portable. Atomic here means a single read or write only, not a combination like +=. Finally, Java guarantees that writes to neighbouring fields or array elements do not affect each other, even for a byte array.'],
  ['t', 'How would you check that a small lock-free class is correct?', 'First on paper: I list the shared variables, the accesses, and for each read that matters the happens-before edge that makes the write visible. If I cannot name one, the class is wrong, whatever the tests say. Often the result is to use a class of java.util.concurrent instead.\nThen I write jcstress tests: small actors that run concurrently, and a list of acceptable and forbidden results. The tool runs them very often, with various compiler modes and on several cores. It should also run on an ARM machine, since x86 hides many reorderings. Ordinary unit tests with a few threads find gross errors only. Even jcstress shows the presence of errors, not their absence.'],
  ['c', 'A stoppable worker', 'Write `class Ticker implements Runnable` with `void stop()`, `long ticks()` and `run()`: it counts up in a busy loop without sleeping until `stop()` has been called. `stop()` may come from another thread, also before `run()`; then the loop does nothing. `ticks()` can be called from any thread while it runs and must return progress.', `class Ticker implements Runnable {
    private boolean stop;
    private long ticks;
    public void run() { while (!stop) { ticks++; if (ticks < 0) return; if (ticks > 3_000_000_000L) return; } }
    void stop() { }
    long ticks() { return 0; }
}`,
  `Ticker t = new Ticker();
Thread th = new Thread(t); th.setDaemon(true); th.start();
Thread.sleep(200);
long first = t.ticks();
check(first > 0, "progress is visible while it runs");
Thread.sleep(50);
check(t.ticks() > first, "the count goes on");
t.stop();
th.join(2000);
check(!th.isAlive(), "stop() ends the loop");
Ticker early = new Ticker(); early.stop();
Thread e = new Thread(early); e.setDaemon(true); e.start(); e.join(2000);
check(!e.isAlive(), "stopped before the start");
checkEq(0L, early.ticks(), "no tick after an early stop");`,
  `class Ticker implements Runnable {
    private volatile boolean stop;
    private volatile long ticks;          // one writer only, so ++ is safe here
    public void run() { while (!stop) ticks++; }
    void stop() { stop = true; }
    long ticks() { return ticks; }
}`, { local: 'it needs real threads and the optimising compiler' }],
  ['c', 'Interleavings', 'Write `class Interleave` with two static methods. `java.util.List<String> merges(String a, String b)` returns all ways to interleave the steps of two threads, given as characters, keeping the order inside each thread; the list is sorted and has no duplicates. `long count(int a, int b)` gives the number of interleavings of a and b distinct steps.', `class Interleave {
    static java.util.List<String> merges(String a, String b) { return java.util.List.of(a + b); }
    static long count(int a, int b) { return 1; }
}`,
  `checkEq(List.of("ab"), Interleave.merges("ab", ""), "one thread only");
checkEq(List.of("12ab", "1a2b", "1ab2", "a12b", "a1b2", "ab12"), Interleave.merges("ab", "12"), "six interleavings");
checkEq(List.of("xx"), Interleave.merges("x", "x"), "no duplicates");
checkEq(6L, Interleave.count(2, 2), "2 and 2");
checkEq(1L, Interleave.count(5, 0), "nothing to interleave");
checkEq(184756L, Interleave.count(10, 10), "10 and 10");`,
  `class Interleave {
    static java.util.List<String> merges(String a, String b) {
        var out = new java.util.TreeSet<String>();
        go(a, b, "", out);
        return new java.util.ArrayList<>(out);
    }
    private static void go(String a, String b, String done, java.util.Set<String> out) {
        if (a.isEmpty() || b.isEmpty()) { out.add(done + a + b); return; }
        go(a.substring(1), b, done + a.charAt(0), out);
        go(a, b.substring(1), done + b.charAt(0), out);
    }
    static long count(int a, int b) {              // (a + b)! / (a! · b!)
        long r = 1;
        for (int i = 1; i <= b; i++) r = r * (a + i) / i;
        return r;
    }
}`],
  ['c', 'Publish a batch', 'Write `class Batch` with `void publish(int[] values)` (called once by one thread) and `int[] await() throws InterruptedException` (called by others): `await` waits by spinning, gives up with `InterruptedException` if interrupted, and returns the values. Copy on the way in **and** out, and connect writer and reader with a volatile field.', `class Batch {
    private int[] values;
    void publish(int[] v) { }
    int[] await() throws InterruptedException { return values; }
}`,
  `Batch b = new Batch();
int[][] got = new int[1][];
Thread r = new Thread(() -> { try { got[0] = b.await(); } catch (InterruptedException e) { } });
r.setDaemon(true); r.start();
Thread.sleep(100);
int[] src = {1, 2, 3};
b.publish(src); src[0] = 99;
r.join(2000);
check(!r.isAlive(), "reader sees the publication");
checkEq("[1, 2, 3]", Arrays.toString(got[0]), "copied on the way in");
if (got[0] != null) got[0][1] = 99;
checkEq("[1, 2, 3]", Arrays.toString(b.await()), "copied on the way out");
Batch never = new Batch(); boolean[] hit = {false};
Thread i = new Thread(() -> { try { never.await(); } catch (InterruptedException e) { hit[0] = true; } });
i.setDaemon(true); i.start(); i.interrupt(); i.join(2000);
check(hit[0], "interruptible");`,
  `class Batch {
    private volatile int[] values;                 // the volatile write publishes the filled array
    void publish(int[] v) { values = v.clone(); }
    int[] await() throws InterruptedException {
        int[] v;
        while ((v = values) == null) {
            if (Thread.interrupted()) throw new InterruptedException();
            Thread.onSpinWait();
        }
        return v.clone();
    }
}`, { local: 'it needs real threads' }],
],
'happens-before': [
  ['m', 'What does “x happens-before y” guarantee?', ['The effects of x are visible to y and ordered before it', 'x was executed at an earlier time', 'x and y run on the same core', 'y waits until x has ended'], 0, 'It is a promise on visibility and order, not on the clock or on blocking.'],
  ['m', 'Thread A writes a plain field; ten seconds later B reads it, without any other contact. What is guaranteed?', ['B sees the new value', 'Nothing: time creates no edge', 'B sees it if A has ended', 'B sees it on x86'], 1, 'Only edges count. Even the end of A helps only with join or isAlive.'],
  ['m', 'Between which two actions does the volatile rule create an edge?', ['Two writes of different volatile fields', 'A read and a later write', 'A write and every later read of the **same** field', 'A volatile write and any plain read'], 2, 'Write → later read of the same variable.'],
  ['m', '`synchronized void set(int v)` and a plain `int get()`. Is the class thread-safe?', ['Yes, reading an int is atomic', 'Yes, the setter flushes', 'Yes, if set is called rarely', 'No: the getter takes no lock, so no edge leads to it'], 3, 'Visibility needs unlock → lock on both sides.'],
  ['m', 'Which property of happens-before makes long proofs possible?', ['Transitivity', 'Symmetry', 'Totality', 'Reversibility'], 0, 'a hb b and b hb c give a hb c.'],
  ['m', 'What is visible in a new thread without further measures?', ['Only static fields', 'Everything the starter wrote before `start()`', 'Everything the starter ever writes', 'Only volatile fields'], 1, 'start() hb the first action in the thread; later writes are not covered.'],
  ['m', '`t.join(100)` returns because the time is over. What holds?', ['All writes of t are visible', 't is interrupted', 'No edge exists, as t has not ended', 'The writes up to this point are visible'], 2, 'Only the end of t creates the edge; check isAlive().'],
  ['m', 'What is a data race in the sense of the JMM?', ['Every race condition', 'Two threads that read the same field', 'A deadlock on data', 'Two conflicting accesses without a happens-before order'], 3, 'Same variable, at least one write, no hb in either direction.'],
  ['m', 'What does “DRF-SC” mean?', ['Programs without data races behave as if sequentially consistent', 'All programs are sequentially consistent', 'Final fields are sequentially consistent', 'Data races are forbidden by the compiler'], 0, 'It allows you to think in simple interleavings once the races are gone.'],
  ['m', 'Which code has a race condition **without** a data race?', ['`plain++` in two threads', '`if (atomic.get() > 0) atomic.decrementAndGet();`', 'A stop flag without volatile', 'A HashMap changed by two threads'], 1, 'Each step is atomic and visible, but the check can be outdated before the act.'],
  ['m', 'A writes `data`, then volatile `doneA`. B polls volatile `doneB`, then reads `data`. Is there an edge?', ['Yes, both are volatile', 'Yes, by transitivity', 'No, the edge joins accesses to the same variable only', 'Only on ARM'], 2, 'The chain breaks between two different variables.'],
  ['m', 'Where must the volatile write stand in order to publish several plain fields?', ['In front of them', 'Anywhere', 'In the constructor', 'After all of them'], 3, 'Only what comes before it in program order is covered.'],
  ['m', 'A thread passes an `ArrayList` through a `BlockingQueue`. Does the list have to be thread-safe?', ['No, if the sender no longer touches it after put', 'Yes, always', 'No, the queue copies it', 'Only with more than one consumer'], 0, 'put hb take; after that there is just one thread using it.'],
  ['m', 'What can a thread read, in the worst case, from a plain `int` field with a data race?', ['Random memory contents', 'The default 0 or a value that some thread wrote', 'An exception', 'Only the last value'], 1, 'Defaults happen-before everything; values out of thin air are forbidden.'],
  ['m', 'Why is `synchronized (new Object()) { n++; }` useless?', ['It is a compile error', 'It deadlocks', 'No other thread ever locks the same monitor', 'It protects only static fields'], 2, 'No exclusion and no edge without a common lock object.'],
  ['m', 'When is `volatile` enough for a field?', ['Always, if there are fewer than ten threads', 'For every counter', 'For two fields that must fit together', 'When new values do not depend on old ones (or there is one writer) and no rule links it to other fields'], 3, 'A flag, a timestamp or a reference to an immutable object are typical.'],
  ['m', 'What is the danger in `if (config != null) config.apply();` with a volatile `config`?', ['Two reads: it may be null at the second', 'volatile cannot hold references', 'The read is not atomic', 'apply() would not be visible'], 0, 'Copy the reference to a local variable and use only that.'],
  ['m', 'Which statement on executors is right?', ['Tasks see only volatile data', 'What happens in the task happens-before the return of future.get()', 'submit() creates no edge', 'get() is only atomic, not ordering'], 1, 'Likewise, actions before submit are visible in the task.'],
  ['m', 'Min and max must always fit together, many threads read, one writes. What is the simplest right solution?', ['Two volatile fields', 'Two AtomicIntegers', 'An immutable record behind one volatile reference', 'Two plain fields, written quickly'], 2, 'One assignment replaces both; readers take one copy of the reference.'],
  ['m', 'An entry is put into a plain `HashMap` after the map was assigned to a volatile field. What about this entry?', ['It is visible, as the map is volatile', 'It is copied', 'It causes a compile error', 'There is no edge for it: a data race on the inside of the map'], 3, 'volatile covers the reference and everything written before the assignment.'],
  ['o', `public class Main {
    static int a, b;
    static volatile int flag;
    public static void main(String[] args) throws Exception {
        Thread r = new Thread(() -> {
            while (flag != 1) Thread.onSpinWait();
            System.out.println(a + b);
        });
        r.start();
        a = 3; b = 4; flag = 1;
        r.join();
    }
}`, ['0', '7', '3, 4 or 7', '4'], 1, 'Both plain writes come before the volatile write that the reader has seen.'],
  ['o', `int[] box = {5};
Thread t = new Thread(() -> box[0] += 10);
box[0] = 7;
t.start();
t.join();
box[0]++;
System.out.println(box[0]);`, ['16', '8', '18', '17'], 2, 'start makes 7 visible, join makes 17 visible, then 18.'],
  ['o', `public class Main {
    static int n;
    static synchronized void inc() { n++; }
    static synchronized int get() { return n; }
    public static void main(String[] args) throws Exception {
        Thread[] ts = new Thread[4];
        for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 5000; k++) inc(); }); ts[i].start(); }
        int last = 0; boolean ok = true;
        while (last < 20000) { int now = get(); ok &= now >= last; last = now; }
        System.out.println(last + " " + ok);
    }
}`, ['Runs for ever', '20000 false', 'Less than 20000 true', '20000 true'], 3, 'The common lock gives exclusion and visibility; the values seen never go back.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<int[]>(1);
Thread t = new Thread(() -> {
    int[] a = {1, 2};
    a[1] = 9;
    try { q.put(a); } catch (InterruptedException e) { }
});
t.start();
int[] got = q.take();
System.out.println(got[0] + got[1]);`, ['10', '3', '3 or 10', '0'], 0, 'put happens-before take, so the change made before put is visible.'],
  ['o', `var latch = new java.util.concurrent.CountDownLatch(2);
int[] r = new int[2];
for (int i = 0; i < 2; i++) {
    int k = i;
    new Thread(() -> { r[k] = (k + 1) * 100; latch.countDown(); }).start();
}
latch.await();
System.out.println(r[0] + " " + r[1]);`, ['Not determined', '100 200', '0 0', '200 100'], 1, 'Each countDown happens-before the return from await; each thread has its own slot.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    static int plain = 1;
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            plain = 5;
            Future<?> f = pool.submit(() -> { plain *= 2; });
            f.get();
            Future<Integer> g = pool.submit(() -> plain + 1);
            System.out.println(g.get());
        }
    }
}`, ['2', '6', '11', '3'], 2, 'submit → task → get → submit → task: an unbroken chain.'],
  ['o', `public class Main {
    record Pair(int a, int b) { }
    static volatile Pair p = new Pair(1, 1);
    public static void main(String[] args) throws Exception {
        Pair mine = p;
        Thread t = new Thread(() -> p = new Pair(2, 2));
        t.start();
        t.join();
        System.out.println(mine.a() + mine.b() + " " + (p.a() + p.b()));
    }
}`, ['4 4', '3 4', '2 2', '2 4'], 3, 'The local copy keeps its consistent old pair; a new read gives the new one.'],
  ['o', `import java.util.*;
public class Main {
    static boolean path(Map<String, List<String>> g, String from, String to) {
        if (from.equals(to)) return true;
        for (String n : g.getOrDefault(from, List.of())) if (path(g, n, to)) return true;
        return false;
    }
    public static void main(String[] args) {
        Map<String, List<String>> hb = Map.of(
            "A:data=1", List.of("A:v=1"), "A:v=1", List.of("A:late=1", "B:read v"), "B:read v", List.of("B:read data"));
        System.out.println(path(hb, "A:data=1", "B:read data") + " " + path(hb, "A:late=1", "B:read data"));
    }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'The write before the volatile write has a path to the reader; the late one has none.'],
  ['o', `Thread t = new Thread(() -> {
    try { Thread.sleep(60_000); System.out.print("slept "); }
    catch (InterruptedException e) { System.out.print("woken "); }
});
t.start();
t.interrupt();
t.join();
System.out.println(t.isAlive());`, ['slept false', 'woken false', 'woken true', 'false'], 1, 'interrupt is seen by the thread, whether it already sleeps or not.'],
  ['o', `public class Main {
    static int x = 1;
    public static void main(String[] args) throws Exception {
        Thread b = new Thread(() -> System.out.println(x));
        Thread a = new Thread(() -> { x = 2; b.start(); });
        a.start();
        a.join();
        b.join();
    }
}`, ['1', '1 or 2', '2', '0'], 2, 'x = 2 happens-before b.start(), which happens-before the print in b.'],
  ['o', `public class Main {
    static volatile String s = "a";
    public static void main(String[] args) throws Exception {
        Runnable r = () -> { synchronized (Main.class) { s = s + "x"; } };
        Thread p = new Thread(r), q = new Thread(r);
        p.start(); q.start();
        p.join(); q.join();
        System.out.println(s);
    }
}`, ['ax', 'axx or ax', 'a', 'axx'], 3, 'The lock makes read and write one step; volatile alone could lose an x.'],
  ['o', `int[] seen = {-1};
Thread t = new Thread(() -> {
    long end = System.nanoTime() + 300_000_000L;
    while (System.nanoTime() < end) Thread.onSpinWait();
    seen[0] = 1;
});
t.start();
t.join(10);
boolean early = t.isAlive();
t.join();
System.out.println(early + " " + seen[0]);`, ['true 1', 'true -1', 'false 1', 'false -1'], 0, 'join(10) ran out of time, so there was no edge yet; only the full join guarantees the 1.'],
  ['t', 'What is happens-before? List the most important edges.', 'Happens-before is the relation of the Java Memory Model that decides on visibility. If a write happens-before a read of the same variable, the read sees this write or a later one. Without the relation the JVM promises nothing. It does not refer to the clock; it is transitive, so edges can be chained.\nEdges: each action to later ones in the same thread; a volatile write to later reads of that field; an unlock to later locks of the same monitor; Thread.start to the actions of the new thread; the last action of a thread to the return from join; interrupt to its detection; default values to the first action of each thread. The classes of java.util.concurrent add further ones, such as put to take and countDown to await.'],
  ['t', 'Prove that a reader sees `data == 42` if `data` is plain and `ready` is volatile.', 'The writer executes data = 42 and then ready = true. The reader tests ready and, if it is true, reads data. First link: data = 42 happens-before ready = true, as both are in the same thread in this order. Second link: the volatile write happens-before the read of ready that returned true. Third link: this read happens-before the read of data, again by program order.\nBy transitivity the write of data happens-before the read of data, so 42 is visible. If the writer swaps its statements, the first link is lacking; if the reader reads data before testing the flag, the third is. And if ready is plain, the second link does not exist, and the reader may see 0 or even never leave its loop.'],
  ['t', 'What is the difference between a data race and a race condition?', 'A data race is defined formally: two threads access the same variable, at least one writes, and no happens-before order exists between the accesses. It is a property of the code and can be removed with volatile, locks or atomics. A race condition is a logical error: the result depends on the timing.\nEach occurs without the other. If two threads do if (stock.get() > 0) stock.decrementAndGet() on an AtomicInteger, there is no data race, but the stock can become negative. Conversely, a deliberately racy hash cache as in String.hashCode has a data race, but always gives the right result. So removing data races is necessary for reasoning, but not enough for correctness.'],
  ['t', 'Why must a getter be synchronized if the setter is, although reading an int is atomic?', 'Atomicity only says that the reader sees no half-written value. It does not say that it sees the latest, or ever a new one. The monitor rule joins an unlock with a later lock on the same object. If the getter takes no lock, it stands outside of this relation. The JIT may keep the value in a register and the getter may return an old one for any length of time.\nFor a class with several fields comes a second reason: without the lock the getter could see a state in which the setter has changed one field and not yet the other. If only a single independent value is involved, volatile is the lighter alternative. Otherwise getter and setter share the lock.'],
  ['t', 'When is `volatile` sufficient and when do you need more?', 'volatile is sufficient if the new value does not depend on the current one, or only one thread writes, and if the field takes part in no condition with other fields. Examples are a stop flag, the time of the last heartbeat, or a reference to an immutable configuration object that is replaced as a whole.\nIt is not sufficient for counters with several writers, since ++ consists of three steps; there one uses AtomicLong or LongAdder. Nor for check-then-act, which needs compareAndSet or a lock. For several fields that belong together one either uses a lock on all accesses, or combines them into a record and publishes it by means of one volatile or atomic reference.'],
  ['t', 'What does the term “piggybacking” mean, and what are its risks?', 'Piggybacking uses an existing happens-before edge to make further plain variables visible. If a thread fills ten plain fields and then writes a volatile flag, a reader who has seen the flag sees all ten. FutureTask does this internally with its state field, so that the result itself need not be volatile.\nThe risk lies in its fragility. The order of the statements is suddenly essential, and nobody sees that when looking at the plain fields. A colleague who sorts the assignments, or adds a write behind the flag, destroys the guarantee without any test failing. So I document it, or better choose a form in which it cannot go wrong: an immutable object behind a volatile reference, or a BlockingQueue.'],
  ['t', 'Which guarantees does a thread have when it gets an object from a `BlockingQueue`?', 'The Javadoc promises that actions in a thread before placing an object into a concurrent collection happen-before actions after the access or removal of this object in another thread. The receiver therefore sees the object completely, including all plain fields and contained collections, in the state at the time of put.\nThis holds for an ordinary ArrayList or a mutable entity. The condition is that the sender does not change the object after put, as these writes would have no edge and cause a data race. One speaks of transferring ownership: at each moment exactly one thread is responsible. If both must go on using the object, it should be immutable or itself thread-safe.'],
  ['t', 'How do you go about the question “Is this class thread-safe?”', 'First I note which fields can be reached by several threads and are changed after construction. Final fields with immutable content drop out. For each remaining one I look for every read and ask which write it should see and which edge joins them: the same lock on both sides, volatile, or a concurrent collection.\nThen I look for compound steps: ++, check-then-act, or two calls on a synchronized collection. After that I look for rules across several fields, such as from ≤ to, which need a common lock or a common immutable object. Finally I check whether internal mutable objects leave the class via getters, and whether this escapes from the constructor. If one question remains open, the class is not thread-safe.'],
  ['t', 'Why does the JMM say that happens-before does not mean “executed earlier”?', 'The model prescribes only what a program may observe, not how it is carried out. If x happens-before y, but no thread can notice a difference, for example as they concern independent variables, then compiler and processor may swap the two. The written a = 1; b = 2; in a single thread is the simplest example.\nIn the reverse direction, an earlier execution does not create the relation. A plain write that took place seconds ago has no guaranteed effect for a thread that is not connected with it. This double independence is what makes optimisation possible. For practice it follows that one must not argue with time, such as “this always runs after that”, but only with edges.'],
  ['t', 'Explain DRF-SC and its benefit for everyday work.', 'The abbreviation stands for “data-race-free implies sequentially consistent”. If in no sequentially consistent execution of a program two conflicting accesses are unordered by happens-before, then each execution behaves as if the steps of all threads were mixed into one sequence, each thread in its program order. Reorderings may occur, but nobody can observe them.\nThe benefit is a division of labour. Step one: make sure that each shared changeable variable is protected consistently. This can be checked locally. Step two: consider only interleavings, for example whether another thread may act between check and act. Store buffers, caches and the JIT may be forgotten. With a data race, on the other hand, not even the simple picture of interleavings is valid.'],
  ['c', 'A happens-before checker', 'Write `class Hb` with `void edge(String from, String to)` (adds an edge), `boolean hb(String a, String b)` (is there a path of at least one edge?) and `boolean race(String a, String b)` (two different actions with no path in either direction).', `class Hb {
    void edge(String from, String to) { }
    boolean hb(String a, String b) { return true; }
    boolean race(String a, String b) { return false; }
}`,
  `Hb g = new Hb();
g.edge("A:data", "A:flag"); g.edge("A:flag", "B:flag"); g.edge("B:flag", "B:data"); g.edge("A:flag", "A:late");
check(g.hb("A:data", "B:data"), "transitive path");
check(!g.hb("B:data", "A:data"), "not symmetric");
check(!g.hb("A:data", "A:data"), "an action does not happen before itself");
check(g.race("A:late", "B:data"), "write after the flag races");
check(!g.race("A:data", "B:data"), "ordered: no race");
check(!g.race("A:data", "A:data"), "same action");
check(g.race("x", "y"), "unknown actions are unrelated");`,
  `class Hb {
    private final java.util.Map<String, java.util.Set<String>> next = new java.util.HashMap<>();
    void edge(String from, String to) { next.computeIfAbsent(from, k -> new java.util.HashSet<>()).add(to); }
    boolean hb(String a, String b) {
        var seen = new java.util.HashSet<String>();
        var todo = new java.util.ArrayDeque<String>(next.getOrDefault(a, java.util.Set.of()));
        while (!todo.isEmpty()) {
            String n = todo.pop();
            if (n.equals(b)) return true;
            if (seen.add(n)) todo.addAll(next.getOrDefault(n, java.util.Set.of()));
        }
        return false;
    }
    boolean race(String a, String b) { return !a.equals(b) && !hb(a, b) && !hb(b, a); }
}`],
  ['c', 'A thread-safe range', 'Write `class SafeRange` without any lock: constructor `SafeRange(int min, int max)`, `void set(int min, int max)`, `boolean contains(int x)` and `int[] get()`. Bad arguments (min > max) give an `IllegalArgumentException` and change nothing. Readers must never see a mixture of two calls of `set` (one writer thread, many readers).', `class SafeRange {
    private volatile int min, max;
    SafeRange(int min, int max) { set(min, max); }
    void set(int min, int max) { this.min = min; Thread.yield(); this.max = max; }
    boolean contains(int x) { return x >= min && x <= max; }
    int[] get() { return new int[]{min, max}; }
}`,
  `SafeRange r = new SafeRange(0, 10);
check(r.contains(0) && r.contains(10) && !r.contains(11), "inclusive limits");
try { r.set(5, 4); check(false, "min > max must be refused"); } catch (IllegalArgumentException e) { }
checkEq("[0, 10]", Arrays.toString(r.get()), "unchanged after a refused call");
boolean[] stop = {false};
Thread w = new Thread(() -> { for (int i = 0; !Thread.currentThread().isInterrupted(); i++) r.set(i, i + 10); });
w.setDaemon(true); w.start();
int bad = 0; long end = System.nanoTime() + 400_000_000L;
while (System.nanoTime() < end) { int[] g = r.get(); if (g[1] - g[0] != 10) bad++; }
w.interrupt(); w.join(2000);
checkEq(0, bad, "never a mixed pair");`,
  `class SafeRange {
    private record Range(int min, int max) {
        Range { if (min > max) throw new IllegalArgumentException("min > max"); }
    }
    private volatile Range range;
    SafeRange(int min, int max) { set(min, max); }
    void set(int min, int max) { range = new Range(min, max); }
    boolean contains(int x) { Range r = range; return x >= r.min() && x <= r.max(); }
    int[] get() { Range r = range; return new int[]{r.min(), r.max()}; }
}`, { local: 'it needs real parallelism' }],
  ['c', 'One-shot future', 'Write `class OneShot<T>` with `void complete(T value)` and `T get() throws InterruptedException`, based on `synchronized`, `wait` and `notifyAll`: `get` waits until a value is there, all waiting threads receive it, a second `complete` throws `IllegalStateException`, and `null` is a valid value.', `class OneShot<T> {
    private T value;
    void complete(T v) { value = v; }
    T get() throws InterruptedException { return value; }
}`,
  `OneShot<String> o = new OneShot<>();
List<String> got = Collections.synchronizedList(new ArrayList<>());
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 3; i++) { Thread t = new Thread(() -> { try { got.add(o.get()); } catch (InterruptedException e) { } }); t.setDaemon(true); t.start(); ts.add(t); }
Thread.sleep(100);
checkEq(0, got.size(), "get waits");
o.complete("ok");
for (Thread t : ts) t.join(2000);
checkEq(List.of("ok", "ok", "ok"), got, "all waiting threads get the value");
checkEq("ok", o.get(), "later calls return at once");
try { o.complete("again"); check(false, "second complete must fail"); } catch (IllegalStateException e) { }
OneShot<String> n = new OneShot<>(); n.complete(null);
String[] r = {"?"};
Thread t = new Thread(() -> { try { r[0] = n.get(); } catch (InterruptedException e) { } });
t.setDaemon(true); t.start(); t.join(2000);
checkEq(null, r[0], "null is a value");`,
  `class OneShot<T> {
    private T value;                 // both guarded by this
    private boolean done;
    synchronized void complete(T v) {
        if (done) throw new IllegalStateException("already completed");
        value = v;
        done = true;
        notifyAll();
    }
    synchronized T get() throws InterruptedException {
        while (!done) wait();
        return value;
    }
}`, { local: 'it needs real threads' }],
],
'safe-publication': [
  ['m', 'What can another thread see after `config = new Config("prod")` on a plain static field?', ['The reference, but fields that still have default values', 'Only null or the complete object', 'A partly written reference', 'A compile error on access'], 0, 'Field writes and the assignment of the reference may be reordered for an observer.'],
  ['m', 'Which is **not** a way to publish an object safely?', ['Static initialiser', 'Plain static field, written quickly', 'volatile field', 'Putting it into a ConcurrentHashMap'], 1, 'Speed creates no happens-before edge.'],
  ['m', 'When does the “freeze” of final fields take place?', ['When the field is assigned', 'At the first read', 'At the end of the constructor', 'When the reference is published'], 2, 'Therefore `this` must not escape before.'],
  ['m', 'A class has the fields `final String name` and `int hits`. It is published through a race. What is guaranteed?', ['Both are visible', 'None is visible', 'Only hits', 'Only name'], 3, 'The special rule concerns final fields only.'],
  ['m', 'What does the second check in double-checked locking prevent?', ['That a thread that waited for the lock creates a second instance', 'Reading an unfinished object', 'A deadlock', 'An OutOfMemoryError'], 0, 'While it waited, the owner of the lock may have created the object.'],
  ['m', 'What does the **first** check achieve?', ['Correctness', 'It avoids the lock once the object exists', 'It prevents two instances', 'It replaces volatile'], 1, 'It is a pure optimisation, which is the reason why volatile becomes necessary.'],
  ['m', 'Why is the holder class idiom lazy?', ['Static fields are always filled at JVM start', 'It uses a timer', 'The nested class is initialised only on its first use', 'The JIT delays the constructor'], 2, 'Loading the outer class does not initialise the nested one.'],
  ['m', 'What is a drawback of the holder class idiom?', ['It needs volatile', 'It may create two instances', 'Each read takes a lock', 'After a failed creation there is no second attempt'], 3, 'The class stays in an erroneous state: NoClassDefFoundError on later calls.'],
  ['m', 'You need a lazy field **per object**. Which idiom fits?', ['Double-checked locking with volatile', 'Holder class', 'Enum singleton', 'static final'], 0, 'The others exist once per class.'],
  ['m', 'Which line in a constructor lets `this` escape?', ['`this.items = List.copyOf(items);`', '`bus.register(this);`', '`Objects.requireNonNull(name);`', '`this.start = Instant.now();`'], 1, 'The bus may call the object from another thread before it is finished.'],
  ['m', 'Why is it not even safe to register in the **last** line of the constructor?', ['The JVM forbids it', 'Final fields are never visible', 'The constructor of a subclass runs afterwards', 'The garbage collector could remove it'], 2, 'For a subclass object the construction is not complete at this point; the freeze is not over either.'],
  ['m', 'What is an “effectively immutable” object?', ['An object with only final fields', 'A record', 'An object without methods', 'One that could be changed, but is never changed after publication'], 3, 'Safe publication suffices for it; later reads need no lock.'],
  ['m', 'A `record Team(List<String> names)` gets an `ArrayList`. Is it immutable?', ['Not without a copy: whoever holds the list can change it', 'Yes, records always are', 'Yes, as names is final', 'Only if it has no methods'], 0, 'final fixes the reference, not the content. Use List.copyOf in the compact constructor.'],
  ['m', 'Why does `String.hashCode()` get by without volatile?', ['The field is final', 'Each thread computes the same value, an int is written atomically, and the field is read once', 'It uses a lock', 'It is computed in the constructor'], 1, 'A benign race, with a proof.'],
  ['m', 'What distinguishes `LazyConstant` from the holder class?', ['It is slower in every case', 'It needs a lock in user code', 'It also works for instance fields', 'It exists since Java 8'], 2, 'And the JIT can fold its content. In Java 27 it is still a preview.'],
  ['m', 'What does Java 26 do if code changes a `final` instance field by deep reflection?', ['Nothing new', 'It ends the JVM', 'It ignores the write silently', 'It prints a warning by default'], 3, 'JEP 500 prepares for forbidding it.'],
  ['m', 'Why does Spring recommend constructor injection?', ['Dependencies can be final, the bean is complete after construction', 'It is faster at runtime', 'Field injection is no longer possible', 'It allows circular dependencies'], 0, 'Final fields also give the visibility guarantee.'],
  ['m', 'What is wrong with `if (instance != null) return instance;` on a **plain** field in a racy cache?', ['It is a syntax error', 'The two reads may give different results, the second even null', 'It locks', 'Nothing'], 1, 'Read once into a local variable; a race allows the second read to see the older value.'],
  ['m', 'Is `synchronized static Pool get()` with a check inside correct?', ['No, volatile is missing', 'No, it may create two objects', 'Yes, every access takes the same lock', 'Only on x86'], 2, 'It is correct and simple; only the lock on each call can become a bottleneck.'],
  ['m', 'Which is the shortest singleton that also survives serialization and reflection?', ['Holder class', 'DCL', 'static final field', 'enum with one constant'], 3, 'The JVM guarantees that enum constants exist only once.'],
  ['o', `import java.util.*;
public class Main {
    record Cart(List<String> items) { }
    record Safe(List<String> items) { Safe { items = List.copyOf(items); } }
    public static void main(String[] args) {
        List<String> l = new ArrayList<>(List.of("a"));
        Cart c = new Cart(l);
        Safe s = new Safe(l);
        l.add("b");
        System.out.println(c.items().size() + " " + s.items().size());
    }
}`, ['1 1', '2 1', '2 2', '1 2'], 1, 'Cart shares the list with the caller, Safe has its own copy.'],
  ['o', `public class Main {
    static class Base {
        Base() { hello(); }
        void hello() { System.out.print("base "); }
    }
    static class Child extends Base {
        final String name;
        Child(String n) { name = n; }
        @Override void hello() { System.out.print(name + " "); }
    }
    public static void main(String[] args) {
        new Child("ada").hello();
        System.out.println();
    }
}`, ['ada ada', 'base ada', 'null ada', 'null null'], 2, 'The overridden method runs before the constructor of Child has set the final field.'],
  ['o', `public class Main {
    static class Holder {
        static { System.out.print("init "); }
        static final Object INSTANCE = new Object();
    }
    static Object get() { return Holder.INSTANCE; }
    public static void main(String[] args) {
        System.out.print("start ");
        get();
        get();
        System.out.println("end");
    }
}`, ['init start end', 'start end', 'start init init end', 'start init end'], 3, 'The nested class is initialised on first use, and once only.'],
  ['o', `public class Main {
    static int tries;
    static class Holder {
        static final String VALUE = load();
        static String load() { tries++; throw new IllegalStateException(); }
    }
    static String attempt() {
        try { return Holder.VALUE; } catch (Throwable t) { return t.getClass().getSimpleName(); }
    }
    public static void main(String[] args) {
        System.out.println(attempt() + " " + attempt() + " " + tries);
    }
}`, ['ExceptionInInitializerError NoClassDefFoundError 1', 'IllegalStateException IllegalStateException 2', 'ExceptionInInitializerError ExceptionInInitializerError 2', 'NoClassDefFoundError NoClassDefFoundError 1'], 0, 'A class whose initialisation failed is not initialised a second time.'],
  ['o', `public class Main {
    static int built;
    static volatile String value;
    static String get() {
        String v = value;
        if (v == null) {
            synchronized (Main.class) {
                v = value;
                if (v == null) { built++; value = v = "v" + built; }
            }
        }
        return v;
    }
    public static void main(String[] args) throws Exception {
        Thread[] ts = new Thread[20];
        for (int i = 0; i < 20; i++) { ts[i] = new Thread(Main::get); ts[i].start(); }
        for (Thread t : ts) t.join();
        System.out.println(get() + " " + built);
    }
}`, ['v20 20', 'v1 1', 'v1 20', 'Not determined'], 1, 'The second check under the lock makes sure that only one thread creates it.'],
  ['o', `enum Registry {
    INSTANCE;
    private int n;
    int next() { return ++n; }
}
public class Main {
    public static void main(String[] args) {
        Registry.INSTANCE.next();
        Registry r = Registry.valueOf("INSTANCE");
        System.out.println(r.next() + " " + (r == Registry.INSTANCE));
    }
}`, ['1 false', '1 true', '2 true', '2 false'], 2, 'There is one object only; valueOf returns the same constant.'],
  ['o', `final int[] a = {1, 2, 3};
a[0] = 9;
List<Integer> frozen = List.of(4, 5);
try { frozen.add(6); System.out.print("added "); }
catch (UnsupportedOperationException e) { System.out.print("refused "); }
System.out.println(a[0]);`, ['refused 1', 'added 9', 'added 1', 'refused 9'], 3, 'final protects the reference, not the elements; List.of protects the content.'],
  ['o', `public class Main {
    record Config(String env, int timeout) {
        Config withTimeout(int t) { return new Config(env, t); }
    }
    static volatile Config config = new Config("prod", 30);
    public static void main(String[] args) {
        Config mine = config;
        config = config.withTimeout(5);
        System.out.println(mine.timeout() + " " + config.timeout() + " " + (mine.env() == config.env()));
    }
}`, ['30 5 true', '5 5 true', '30 30 true', '30 5 false'], 0, 'The old object stays unchanged; unchanged parts are shared.'],
  ['o', `import java.lang.reflect.*;
public class Main {
    record P(int x) { }
    public static void main(String[] args) throws Exception {
        P p = new P(1);
        Field f = P.class.getDeclaredField("x");
        f.setAccessible(true);
        try { f.set(p, 2); } catch (IllegalAccessException e) { System.out.print("denied "); }
        System.out.println(p.x());
    }
}`, ['2', 'denied 1', 'denied 2', '1'], 1, 'Record fields are truly final: reflection cannot change them.'],
  ['o', `public class Main {
    static class Lazy {
        private int hash;
        int computed;
        int hash() {
            int h = hash;
            if (h == 0) { computed++; hash = h = "x".repeat(3).length() * 7; }
            return h;
        }
    }
    public static void main(String[] args) {
        Lazy l = new Lazy();
        int a = l.hash(), b = l.hash();
        System.out.println(a + " " + b + " " + l.computed);
    }
}`, ['21 21 2', '0 21 1', '21 21 1', '21 0 1'], 2, 'The racy single-check computes once here; under competition maybe more often, with the same result.'],
  ['o', `import java.util.*;
public class Main {
    static final Map<String, Integer> VAT;
    static {
        Map<String, Integer> m = new HashMap<>();
        m.put("IN", 18);
        VAT = Collections.unmodifiableMap(m);
        m.put("DE", 19);
    }
    public static void main(String[] args) throws Exception {
        int[] size = new int[1];
        Thread t = new Thread(() -> size[0] = VAT.size());
        t.start(); t.join();
        System.out.println(size[0]);
    }
}`, ['1', '0', 'Not determined', '2'], 3, 'unmodifiableMap is a view, and the static initialiser publishes everything done in it.'],
  ['o', `class Service {
    final String name;
    private Service(String n) { name = n; }
    static java.util.List<Service> bus = new java.util.ArrayList<>();
    static Service create(String n) { Service s = new Service(n); bus.add(s); return s; }
}
public class Main {
    public static void main(String[] args) {
        Service.create("mail");
        System.out.println(Service.bus.get(0).name);
    }
}`, ['mail', 'null', 'Compile error', 'IndexOutOfBoundsException'], 0, 'The factory registers the object only after its constructor has finished.'],
  ['t', 'What is safe publication, and which ways are there?', 'An object is safely published if each thread that gets its reference also sees the state set by the constructor. This is not automatic, since creating an object consists of allocating, filling and assigning the reference. Without an edge another thread may see the reference first, and fields with default values.\nThe safe ways are: assignment in a static initialiser, which the JVM executes under a lock; storing in a volatile field or AtomicReference; storing in a field or a collection that is guarded by a lock, including BlockingQueue and ConcurrentHashMap; and storing in a final field of a properly constructed object. Immutable objects whose fields are all final can also be passed on through a race.'],
  ['t', 'Write double-checked locking in words, and explain why `volatile` is needed.', 'The field is declared volatile. The method reads it into a local variable; if it is not null, it is returned without a lock. Otherwise the method enters a synchronized block, reads the field again, and creates the object only if it is still null. The second check is needed since several threads may have passed the first one and then waited for the lock.\nvolatile is necessary because of the first check outside the lock. A thread that comes by later takes no lock and so has no happens-before edge to the creator. Without volatile it may see the reference to an object whose constructor has not yet taken effect for it. Before Java 5 even volatile did not help, hence the bad reputation of the pattern.'],
  ['t', 'What does the JMM guarantee for final fields?', 'At the end of the constructor, the final fields are frozen. Each thread that gets a reference to the object after that sees their values from the constructor without any synchronization, even if the reference came through a data race. The guarantee includes objects reachable through a final field, in the state at the time of the freeze, such as the elements of an array filled in the constructor.\nConditions and limits: this must not escape during construction; other fields of the object are not covered; and later changes to a map behind a final field need their own synchronization. If somebody changes a final field by reflection, the promise is void. The practical advice is to declare all fields final that can be.'],
  ['t', 'Why must `this` not leave the constructor? Give three typical cases.', 'As long as the constructor runs, fields may still have default values, and the freeze of the final fields has not taken place. If another thread obtains the reference in this phase, it sees an unfinished object, and no locking in later methods can undo that. Even within one thread, a callback can meet null.\nTypical cases: registering as a listener with bus.register(this); starting a thread in the constructor, with this or with a lambda that uses fields; and calling an overridable method, which then runs in the subclass before its constructor. The solution is a private constructor and a static factory method that first creates the object completely, then registers or starts it, or a separate start method.'],
  ['t', 'Compare the variants for a lazy singleton.', 'A static final field is the simplest; as classes are initialised on first use, it is often lazy enough. An enum with one constant adds protection against reflection and serialization. The holder class puts the instance into a nested class, so it is created only with the first call of the getter, without volatile or lock; but it exists only statically and has no second attempt after a failure.\nA synchronized method is correct and allows a retry, yet each call takes the lock. Double-checked locking with volatile avoids this and works for instance fields, at the price of more code and a classic source of errors. In Spring applications the container takes over the job, and LazyConstant, still a preview in Java 27, will probably replace most manual variants.'],
  ['t', 'When is an object really immutable, and why does that help with concurrency?', 'Its state cannot change after construction, all fields are final, this did not escape from the constructor, and mutable parts are neither taken over nor given away without a copy. A record with a List component meets this only if the compact constructor stores List.copyOf and the elements themselves are immutable.\nA data race needs a write; after construction there is none. So no locks are required, and the final rule takes care of visibility, even if a colleague publishes the reference carelessly. Changes produce a new object, which is put in place by one assignment, so readers always see a consistent state. The costs are additional short-lived objects, which is seldom relevant with today’s collectors.'],
  ['t', 'Explain the benign race in `String.hashCode()`. May you copy the idea?', 'The hash is stored in a plain int field on the first call. Several threads can find 0 and compute in parallel. That is harmless, since the content of the string never changes, so all compute the same; an int is written atomically; and the method reads the field once into a local variable and returns only this. If no thread sees the write of another, the only loss is a repeated computation.\nI may copy it only if all these conditions hold, and it pays off. With a plain long the write could tear; with a mutable object the publication would be unsafe; with a second read of the field the method could return 0. In application code I prefer volatile or a concurrent map; the gain is hardly measurable there.'],
  ['t', 'A configuration is to be reloaded at runtime while hundreds of threads read it. Design it.', 'I model the configuration as a record with only immutable components, with collections copied by List.copyOf or Map.copyOf. One volatile field, or an AtomicReference, holds the current version. Reading means loading the reference once into a local variable and using this for the whole request, so that the values fit together.\nReloading builds a completely new record, validates it, and only then assigns the field. If validation fails, the old one stays. Readers need no lock and never see a mixture; a request that has started continues with its version. If several threads may reload at the same time, I serialise them with a lock on the writer side, so that an older file does not overwrite a newer one.'],
  ['t', 'What happens if the initialisation of a holder class throws an exception?', 'The first thread gets an ExceptionInInitializerError whose cause is the original exception. The JVM marks the class as erroneous. Every later access throws NoClassDefFoundError with the remark “Could not initialize class”. There is no new attempt as long as this class loader lives.\nThis has two consequences. First, in log files one must look for the first error, since the later ones do not always show the real reason. Second, the idiom does not fit resources whose creation may fail temporarily, such as a database connection at start. There I use double-checked locking, where the field stays null after an exception and the next call tries again, or an explicit lifecycle with retry, as a framework provides it.'],
  ['t', 'What is the relation between constructor injection in Spring and the memory model?', 'With constructor injection, all dependencies are parameters of the constructor and can be stored in final fields. After the constructor the bean is complete, and the JMM guarantees that each thread that receives the bean sees these fields. Besides, the fields cannot be exchanged by mistake, and unit tests create the object with new.\nWith field injection, the container first creates an object with null fields and fills them by reflection. This cannot be final in a meaningful way, and reflection on final fields leads to warnings since Java 26. In practice Spring publishes its singletons safely through locks, so field injection does not normally cause visibility errors; but the guarantee then comes from the container and not from the class itself.'],
  ['c', 'Lazy value with retry', 'Write `class Lazy<T>` with the constructor `Lazy(java.util.function.Supplier<T> s)` and `T get()`: thread-safe, computes at most once successfully. If the supplier throws, the exception goes to the caller and the next `get()` tries again. `null` is a legal result and must also be computed only once. Use double-checked locking.', `class Lazy<T> {
    private final java.util.function.Supplier<T> s;
    private T value;
    Lazy(java.util.function.Supplier<T> s) { this.s = s; }
    T get() { if (value == null) value = s.get(); return value; }
}`,
  `var n = new java.util.concurrent.atomic.AtomicInteger();
Lazy<String> slow = new Lazy<>(() -> { n.incrementAndGet(); try { Thread.sleep(50); } catch (InterruptedException e) { } return "v"; });
List<Thread> ts = new ArrayList<>(); Set<String> seen = java.util.concurrent.ConcurrentHashMap.newKeySet();
for (int i = 0; i < 8; i++) { Thread t = new Thread(() -> seen.add(slow.get())); t.start(); ts.add(t); }
for (Thread t : ts) t.join();
checkEq(1, n.get(), "computed once by eight threads");
checkEq(Set.of("v"), seen, "all get the value");
int[] c = {0};
Lazy<String> nul = new Lazy<>(() -> { c[0]++; return null; });
checkEq(null, nul.get(), "null allowed"); nul.get();
checkEq(1, c[0], "null computed only once");
int[] f = {0};
Lazy<Integer> flaky = new Lazy<>(() -> { if (f[0]++ == 0) throw new IllegalStateException("down"); return 7; });
try { flaky.get(); check(false, "exception must reach the caller"); } catch (IllegalStateException e) { }
checkEq(7, flaky.get(), "second attempt works");`,
  `class Lazy<T> {
    private final java.util.function.Supplier<T> s;
    private T value;                        // written before done, read after done
    private volatile boolean done;
    Lazy(java.util.function.Supplier<T> s) { this.s = s; }
    T get() {
        if (!done) {
            synchronized (this) {
                if (!done) {
                    value = s.get();        // an exception leaves done == false
                    done = true;            // volatile write publishes value
                }
            }
        }
        return value;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Immutable timetable', 'Write `final class Timetable` with the constructor `Timetable(java.util.Map<String, java.util.List<String>> m)`, `java.util.List<String> of(String day)` (empty list if unknown), and `Timetable with(String day, String lesson)`, which returns a **new** timetable with the lesson added at the end. It must be deeply immutable.', `final class Timetable {
    private final java.util.Map<String, java.util.List<String>> m;
    Timetable(java.util.Map<String, java.util.List<String>> m) { this.m = m; }
    java.util.List<String> of(String day) { return m.get(day); }
    Timetable with(String day, String lesson) { m.get(day).add(lesson); return this; }
}`,
  `Map<String, List<String>> src = new HashMap<>();
List<String> mon = new ArrayList<>(List.of("maths"));
src.put("mon", mon);
Timetable t = new Timetable(src);
mon.add("art"); src.put("tue", List.of("music"));
checkEq(List.of("maths"), t.of("mon"), "inner list copied");
checkEq(List.of(), t.of("tue"), "map copied, unknown day is empty");
Timetable u = t.with("mon", "physics").with("wed", "sport");
checkEq(List.of("maths"), t.of("mon"), "original unchanged");
checkEq(List.of("maths", "physics"), u.of("mon"), "lesson appended");
checkEq(List.of("sport"), u.of("wed"), "new day");
try { u.of("mon").add("x"); check(false, "returned list must not be changeable"); } catch (UnsupportedOperationException e) { }`,
  `final class Timetable {
    private final java.util.Map<String, java.util.List<String>> m;
    Timetable(java.util.Map<String, java.util.List<String>> src) {
        var copy = new java.util.HashMap<String, java.util.List<String>>();
        src.forEach((d, l) -> copy.put(d, java.util.List.copyOf(l)));
        m = java.util.Map.copyOf(copy);
    }
    java.util.List<String> of(String day) { return m.getOrDefault(day, java.util.List.of()); }
    Timetable with(String day, String lesson) {
        var copy = new java.util.HashMap<>(m);
        var more = new java.util.ArrayList<>(of(day));
        more.add(lesson);
        copy.put(day, more);
        return new Timetable(copy);
    }
}`],
  ['c', 'Register without escape', 'Write two classes. `class Bus` has `void register(java.util.function.Consumer<String> c)`, which stores the listener and calls `c.accept("hello")` at once, and `void fire(String s)`, which calls all listeners. `final class Audit` has only a private constructor, `static Audit create(Bus bus, String prefix)` and `java.util.List<String> log()` (a copy). It records each event as prefix + event, including the `hello`, and must not register itself in the constructor.', `class Bus {
    void register(java.util.function.Consumer<String> c) { }
    void fire(String s) { }
}
final class Audit {
    private final String prefix;
    private Audit(Bus bus, String p) { bus.register(e -> { }); prefix = p; }
    static Audit create(Bus bus, String prefix) { return new Audit(bus, prefix); }
    java.util.List<String> log() { return java.util.List.of(); }
}`,
  `Bus bus = new Bus();
Audit a = Audit.create(bus, "> ");
checkEq(List.of("> hello"), a.log(), "complete before it is registered");
bus.fire("paid");
checkEq(List.of("> hello", "> paid"), a.log(), "later events");
Audit b = Audit.create(bus, "# ");
bus.fire("sent");
checkEq(List.of("# hello", "# sent"), b.log(), "second listener");
checkEq(3, a.log().size(), "first one gets it too");
List<String> l = a.log();
try { l.add("x"); } catch (UnsupportedOperationException e) { }
checkEq(3, a.log().size(), "log is a copy");
checkEq(0L, Arrays.stream(Audit.class.getDeclaredConstructors()).filter(c -> !java.lang.reflect.Modifier.isPrivate(c.getModifiers())).count(), "constructor is private");`,
  `class Bus {
    private final java.util.List<java.util.function.Consumer<String>> subs = new java.util.concurrent.CopyOnWriteArrayList<>();
    void register(java.util.function.Consumer<String> c) { subs.add(c); c.accept("hello"); }
    void fire(String s) { subs.forEach(c -> c.accept(s)); }
}
final class Audit {
    private final String prefix;
    private final java.util.List<String> log = new java.util.ArrayList<>();
    private Audit(String prefix) { this.prefix = prefix; }
    static Audit create(Bus bus, String prefix) {
        Audit a = new Audit(prefix);        // complete first
        bus.register(a::on);                // then made known
        return a;
    }
    private synchronized void on(String event) { log.add(prefix + event); }
    synchronized java.util.List<String> log() { return java.util.List.copyOf(log); }
}`],
],
'atomics-cas': [
  ['m', 'What does `n.compareAndSet(5, 6)` do?', ['Sets 6 only if the value is 5, in one indivisible step', 'Waits until the value is 5, then sets 6', 'Sets 6 and returns whether it was 5', 'Compares 5 and 6'], 0, 'If the value differs, nothing is changed and the result is false.'],
  ['m', 'Why does a CAS loop read the value again after a failure?', ['To warm up the cache', 'Because the computation must be based on the changed value', 'To release the lock', 'Because get() may fail'], 1, 'With the old expected value the next attempt would fail again, or be wrong.'],
  ['m', 'Which call is the right “only the first thread may start it” switch?', ['`if (!f.get()) f.set(true);`', '`f.set(!f.get());`', '`if (f.compareAndSet(false, true)) start();`', '`f.lazySet(true); start();`'], 2, 'Check and change must be one step.'],
  ['m', 'What is the ABA problem?', ['Two locks are taken in different order', 'A CAS fails three times', 'A value overflows', 'The value returns to the old one, and a CAS does not notice the interim change'], 3, 'CAS compares values, not histories.'],
  ['m', 'How does `AtomicStampedReference` prevent ABA?', ['It compares a version number in addition to the reference', 'It locks the reference', 'It forbids setting the same value twice', 'It copies the object'], 0, 'The stamp only grows, so A with stamp 2 is not A with stamp 0.'],
  ['m', 'Why is ABA rare for linked nodes in Java?', ['Java has no CAS', 'The garbage collector does not reuse a node while somebody holds a reference to it', 'References are compared with equals', 'All nodes are immutable'], 1, 'A fresh node per push cannot have the address of a node that is still in use.'],
  ['m', 'What makes `LongAdder` fast with many writing threads?', ['It uses a lock', 'It writes only once per second', 'The threads add to different cells on different cache lines', 'It loses some updates'], 2, 'sum() adds up base and cells.'],
  ['m', 'For which task is `LongAdder` **unsuitable**?', ['Counting HTTP requests', 'Adding up bytes sent', 'Error statistics', 'Assigning unique sequence numbers'], 3, 'No writer learns the total when it adds.'],
  ['m', 'What does “lock-free” mean?', ['At least one thread always makes progress', 'Every thread finishes in bounded steps', 'The code has no loops', 'It is always faster than a lock'], 0, 'The stronger guarantee for each thread is called wait-free.'],
  ['m', '`AtomicReference<Integer> r` holds 1000. What does `r.compareAndSet(1000, 1001)` normally return?', ['true', 'false', 'It throws ClassCastException', 'It does not compile'], 1, 'Boxing creates a new Integer above 127, and the comparison uses ==.'],
  ['m', 'Two `AtomicInteger` fields must always satisfy `low <= high`. Is it enough that they are atomic?', ['Yes, both are safe', 'Yes, if low is set first', 'No, the rule spans two variables', 'Only with volatile in addition'], 2, 'Use one immutable pair behind an AtomicReference, or a lock.'],
  ['m', 'Which memory effect does a successful `compareAndSet` have?', ['None', 'Only that of a volatile read', 'It flushes the whole heap', 'That of a volatile read and write'], 3, 'It thus also publishes plain data written before it.'],
  ['m', 'What does `getAndIncrement()` return?', ['The value before the increment', 'The value after it', 'true or false', 'Nothing'], 0, 'Like i++. incrementAndGet corresponds to ++i.'],
  ['m', 'How do you make the single elements of an int array atomic?', ['Declare the array volatile', 'Use AtomicIntegerArray', 'Declare the array final', 'Use Arrays.parallelSetAll'], 1, 'volatile applies only to the reference to the array.'],
  ['m', 'When is a lock better than a CAS loop?', ['Always', 'With one variable and short work', 'With longer work or several related variables under heavy contention', 'Never'], 2, 'Failed attempts waste computing power; waiting threads in a lock sleep.'],
  ['m', 'What is wrong with `if (stock.get() > 0) stock.decrementAndGet();`?', ['get() is not atomic', 'decrementAndGet returns the wrong value', 'It deadlocks', 'Another thread can act between the two calls'], 3, 'Both may see 1; the stock becomes -1.'],
  ['m', 'Which x86 instruction lies behind `compareAndSet`?', ['lock cmpxchg', 'syscall', 'mfence only', 'jmp'], 0, 'The core holds the cache line exclusively for the duration of the instruction.'],
  ['m', 'What does `max.accumulateAndGet(x, Math::max)` do?', ['Adds x to max', 'Atomically sets the larger of the current value and x', 'Returns x always', 'Sets max to x'], 1, 'The function combines the current value with x, in a CAS loop.'],
  ['m', 'What does `LongAdder.sum()` guarantee while others are counting?', ['A snapshot of one instant', 'An exception', 'No snapshot: increments that run meanwhile may be missing', 'Always 0'], 2, 'It adds cell by cell. Without concurrent writers it is exact.'],
  ['m', '`AtomicInteger a, b` both hold 3. What is `a.equals(b)`?', ['true', 'A compile error', 'It depends on the JVM', 'false: equals is not overridden'], 3, 'Compare a.get() == b.get().'],
  ['o', `var i = new java.util.concurrent.atomic.AtomicInteger(10);
System.out.println(i.getAndAdd(5) + " " + i.addAndGet(5) + " " + i.getAndSet(1) + " " + i.get());`, ['15 20 1 1', '10 20 20 1', '10 15 20 1', '15 20 20 1'], 1, 'getAnd… gives the old value, …AndGet the new one.'],
  ['o', `var n = new java.util.concurrent.atomic.AtomicInteger(5);
boolean a = n.compareAndSet(5, 6);
boolean b = n.compareAndSet(5, 7);
System.out.println(a + " " + b + " " + n);`, ['true true 7', 'false true 7', 'true false 6', 'true false 7'], 2, 'After the first CAS the value is 6, so the second one changes nothing.'],
  ['o', `var r = new java.util.concurrent.atomic.AtomicReference<>("a");
String s = new String("a");
System.out.println(r.compareAndSet(s, "b") + " " + r.compareAndSet("a", "c") + " " + r.get());`, ['true false b', 'true true c', 'false false a', 'false true c'], 3, 's is another object; the literal "a" is the pooled object that the reference holds.'],
  ['o', `var calls = new java.util.concurrent.atomic.AtomicInteger();
var v = new java.util.concurrent.atomic.AtomicInteger(1);
int r = v.updateAndGet(x -> {
    if (calls.incrementAndGet() < 3) v.incrementAndGet();
    return x * 10;
});
System.out.println(r + " " + calls);`, ['30 3', '10 1', '10 3', '20 2'], 0, 'Two attempts fail as the value changes in between; the third works on 3.'],
  ['o', `var st = new java.util.concurrent.atomic.AtomicStampedReference<>("A", 0);
st.compareAndSet("A", "B", 0, 1);
st.compareAndSet("B", "A", 1, 2);
System.out.println(st.compareAndSet("A", "C", 0, 1) + " " + st.getReference() + " " + st.getStamp());`, ['true C 1', 'false A 2', 'false C 2', 'true C 3'], 1, 'The reference fits, the stamp does not.'],
  ['o', `var started = new java.util.concurrent.atomic.AtomicBoolean();
int n = 0;
for (int i = 0; i < 3; i++) if (started.compareAndSet(false, true)) n++;
System.out.println(n + " " + started);`, ['3 true', '0 false', '1 true', '1 false'], 2, 'Only the first attempt finds false.'],
  ['o', `import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] args) throws Exception {
        LongAdder a = new LongAdder();
        Thread[] ts = new Thread[5];
        for (int i = 0; i < 5; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 10_000; k++) a.increment(); }); ts[i].start(); }
        for (Thread t : ts) t.join();
        a.add(-50);
        System.out.println(a.sumThenReset() + " " + a.sum());
    }
}`, ['Not determined', '50000 0', '49950 49950', '49950 0'], 3, 'After all joins the sum is exact; sumThenReset sets it to zero.'],
  ['o', `var arr = new java.util.concurrent.atomic.AtomicIntegerArray(3);
arr.incrementAndGet(1);
arr.accumulateAndGet(1, 5, (a, b) -> a * 10 + b);
arr.set(2, 7);
System.out.println(arr);`, ['[0, 15, 7]', '[0, 6, 7]', '[1, 15, 7]', '[0, 51, 7]'], 0, 'The function gets the current value 1 and the argument 5.'],
  ['o', `var x = new java.util.concurrent.atomic.AtomicInteger(Integer.MAX_VALUE);
System.out.println(x.incrementAndGet() == Integer.MIN_VALUE);
System.out.println(x.updateAndGet(v -> v < 0 ? 0 : v));`, ['false\n0', 'true\n0', 'true\n-2147483648', 'false\n2147483647'], 1, 'Atomics overflow like int; a sequence number needs a plan for this.'],
  ['o', `var ref = new java.util.concurrent.atomic.AtomicReference<>(List.of(1));
Thread[] ts = new Thread[3];
for (int i = 0; i < 3; i++) {
    ts[i] = new Thread(() -> ref.updateAndGet(l -> { var m = new ArrayList<>(l); m.add(l.size() + 1); return List.copyOf(m); }));
    ts[i].start();
}
for (Thread t : ts) t.join();
System.out.println(ref.get());`, ['[1, 2]', 'Not determined', '[1, 2, 3, 4]', '[1, 2, 2, 2]'], 2, 'Each update builds on the result of the previous one; repeats are harmless as the function is pure.'],
  ['o', `var a = new java.util.concurrent.atomic.AtomicInteger(7);
var b = new java.util.concurrent.atomic.AtomicInteger(7);
Set<Object> set = new HashSet<>(List.of(a, b));
System.out.println(a.equals(b) + " " + (a.get() == b.get()) + " " + set.size());`, ['true true 1', 'false false 2', 'true true 2', 'false true 2'], 3, 'equals and hashCode come from Object, so never use atomics as keys.'],
  ['o', `var acc = new java.util.concurrent.atomic.LongAccumulator(Long::max, Long.MIN_VALUE);
for (long v : new long[]{4, 19, 7}) acc.accumulate(v);
System.out.println(acc.get() + " " + acc.getThenReset() + " " + (acc.get() == Long.MIN_VALUE));`, ['19 19 true', '30 30 false', '7 7 true', '19 19 false'], 0, 'After the reset it holds the identity again.'],
  ['t', 'Explain compare-and-set and how a counter without a lock is built with it.', 'compare-and-set receives an expected and a new value. In a single indivisible processor instruction it checks whether the variable still has the expected value, and writes the new one only then. The return value says whether it worked. Thus nobody can overwrite a change of which they do not know.\nA counter reads the current value, computes plus one, and tries CAS. If another thread was faster, the CAS fails; the loop reads again and repeats. No update is lost, and no thread is put to sleep. In practice incrementAndGet is used, which on x86 even consists of one atomic addition without a loop. The successful operation also has the memory effects of volatile.'],
  ['t', 'What is the ABA problem? Give an example and solutions.', 'A thread reads the value A and prepares a CAS. Meanwhile others change the variable to B and back to A. The CAS succeeds, since it compares only the value. If the algorithm relied on nothing having happened, it now does something wrong. Example: a stack that reuses its nodes; the head is the same node, but its successor is another, and by the CAS an invalid successor becomes the head.\nSolutions: a version number that only grows and is compared together with the reference, AtomicStampedReference; new immutable nodes instead of reused ones, as the garbage collector then excludes the case; or a lock. In databases the version column in optimistic locking has the same task.'],
  ['t', 'When do you use AtomicLong, LongAdder or synchronized?', 'AtomicLong if each caller needs the exact value, for example for sequence numbers or a limit, and the operation concerns this one variable. LongAdder if many threads only count and the sum is read rarely, such as in metrics. It distributes the writes to several cells and so avoids that all cores fight for one cache line; but there is no exact value at the moment of writing.\nsynchronized or a ReentrantLock if several variables must be changed together, if the work takes longer, or if a condition has to be waited for. With low load the three hardly differ, so I decide by meaning first, and by measurement only if a profiler shows contention.'],
  ['t', 'Why must functions passed to `updateAndGet` be free of side effects?', 'updateAndGet is a CAS loop. It reads the value, calls the function, and tries to set the result. If another thread has changed the variable in the meantime, the result is discarded and the function is called again with the new value. Under load this may happen several times per call.\nIf the function sends a mail, writes a log entry or changes another object, this happens as many times as there are attempts, although only one of them counts. Therefore it must only compute a new value from the old. Effects come after the successful update, where getAndUpdate helps to see from the old value what has been achieved. In addition, the function should be short, since longer computing raises the risk of failure.'],
  ['t', 'What happens in the hardware when many threads increment one AtomicLong?', 'An atomic instruction needs the cache line with the variable in exclusive state. If another core has it, the line has to be fetched from there and the copy there becomes invalid, which takes some 50 to 100 nanoseconds. With eight threads on one variable the line travels all the time from core to core, and the operations in fact run one after the other.\nAdding more cores does not raise the throughput then, and may even lower it. LongAdder solves this by giving threads separate cells on separate cache lines. More generally, the best measure is not to share: count locally in each thread or task and combine the results at the end, or count in batches of a hundred.'],
  ['t', 'Write a limiter “at most N at the same time” with an AtomicInteger, and explain typical errors.', 'tryEnter reads the current number c in a loop. If c is already N, it returns false. Otherwise it tries compareAndSet(c, c + 1) and returns true on success; if it fails, it reads again. leave calls decrementAndGet, best in a finally block of the caller.\nTypical errors: first, checking get() < N and then calling incrementAndGet(), as several threads pass the check at the same time. Second, calling incrementAndGet() and refusing if the result is above N, but not taking back the increment; the counter then grows with each refusal and never opens again. Even with taking back, other callers may be refused needlessly for a moment. In production I would use a Semaphore with tryAcquire.'],
  ['t', 'Distinguish blocking, lock-free and wait-free.', 'A blocking algorithm uses mutual exclusion: if the thread inside is interrupted by the scheduler or hangs, all others must wait. Deadlocks and priority problems are possible. Lock-free means that at any time at least one thread completes its operation in a finite number of steps; a single one may fail repeatedly. Treiber’s stack and ConcurrentLinkedQueue are examples.\nWait-free is the strongest level: each thread completes in a bounded number of steps, whatever the others do, such as a volatile read or an atomic addition on x86. The terms describe guarantees, not speed; under strong contention a good lock may have a higher throughput than a CAS loop. In the JDK one uses the ready-made classes.'],
  ['t', 'How do you change two related values atomically without a lock?', 'CAS works on one variable only. So I combine the values into one immutable object, for example a record Range(int low, int high), and keep it in an AtomicReference. An update reads the current record, creates a new one that satisfies the rule, and exchanges the reference by compareAndSet; in short, updateAndGet. Readers load the reference once and have a consistent pair.\nThis costs an allocation per attempt, usually negligible. It fits small states with short updates. If the state is large, for example a map with many entries, or the update takes long, copying and repeated attempts become expensive, and I choose a lock. Two separate AtomicIntegers would be wrong, since a reader or writer can always get between the two steps.'],
  ['t', 'Is code without data races that uses only atomic classes automatically correct?', 'No. The absence of data races ensures visibility and the simple picture of interleavings, but not that several steps belong together. if (seats.get() > 0) seats.decrementAndGet() has no data race, and yet two threads can both see the last seat. That is a race condition at the level of logic.\nThe same holds for two calls on a ConcurrentHashMap, such as containsKey followed by put. I look for patterns in which a decision is based on a value read before, and make them one operation: compareAndSet in a loop, updateAndGet with a check in the function, computeIfAbsent or merge for maps, or a lock around the whole sequence.'],
  ['t', 'How does `LongAdder` work inside, and what are its drawbacks?', 'It extends Striped64 and has a base value and an array of cells that is created only on contention. Each add first tries a CAS on base. If that fails, the thread gets a cell, selected by a random number of the thread, and adds there. If this one is contended too, the thread changes the cell or the array is doubled, up to about the number of processors. The cells are padded so that each lies on its own cache line.\nDrawbacks: sum() has to read all cells and is no snapshot when others write at the same time; no operation returns the new total; and each contended adder needs up to a few kilobytes, which matters with millions of counters. Therefore it is the choice for metrics, not for ids or limits.'],
  ['c', 'Bounded counter', 'Write `class Gate` without `synchronized` and without locks: constructor `Gate(int max)`, `boolean tryEnter()` (false if max are inside), `void leave()` (`IllegalStateException` if nobody is inside) and `int inside()`. The number must never leave the range 0..max, not even for a moment.', `class Gate {
    private final int max;
    private final java.util.concurrent.atomic.AtomicInteger n = new java.util.concurrent.atomic.AtomicInteger();
    Gate(int max) { this.max = max; }
    boolean tryEnter() { return n.incrementAndGet() <= max; }
    void leave() { n.decrementAndGet(); }
    int inside() { return n.get(); }
}`,
  `Gate g = new Gate(2);
check(g.tryEnter() && g.tryEnter(), "two may enter");
check(!g.tryEnter() && !g.tryEnter(), "then it is full");
checkEq(2, g.inside(), "refused ones are not counted");
g.leave();
check(g.tryEnter(), "free again");
g.leave(); g.leave();
try { g.leave(); check(false, "nobody inside"); } catch (IllegalStateException e) { }
checkEq(0, g.inside(), "still zero");
Gate h = new Gate(3); var bad = new java.util.concurrent.atomic.AtomicInteger(); var in = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 20_000; k++) if (h.tryEnter()) { if (in.incrementAndGet() > 3) bad.incrementAndGet(); int s = h.inside(); if (s < 1 || s > 3) bad.incrementAndGet(); in.decrementAndGet(); h.leave(); } }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(0, bad.get(), "never more than three"); checkEq(0, h.inside(), "empty at the end");`,
  `class Gate {
    private final int max;
    private final java.util.concurrent.atomic.AtomicInteger n = new java.util.concurrent.atomic.AtomicInteger();
    Gate(int max) { this.max = max; }
    boolean tryEnter() {
        int c;
        do {
            c = n.get();
            if (c >= max) return false;
        } while (!n.compareAndSet(c, c + 1));
        return true;
    }
    void leave() {
        int c;
        do {
            c = n.get();
            if (c == 0) throw new IllegalStateException("nobody inside");
        } while (!n.compareAndSet(c, c - 1));
    }
    int inside() { return n.get(); }
}`, { local: 'the tests use eight threads' }],
  ['c', 'Min, max and count together', 'Write `class Stats` without locks: `void add(int x)` and `String report()`, which returns `"n=3 min=1 max=9"`, or `"empty"` without data. A report must never mix different states (use one immutable object behind an `AtomicReference`).', `class Stats {
    private final java.util.concurrent.atomic.AtomicInteger n = new java.util.concurrent.atomic.AtomicInteger();
    void add(int x) { n.incrementAndGet(); }
    String report() { return "n=" + n; }
}`,
  `Stats s = new Stats();
checkEq("empty", s.report(), "no data");
s.add(5);
checkEq("n=1 min=5 max=5", s.report(), "one value");
s.add(-3); s.add(9);
checkEq("n=3 min=-3 max=9", s.report(), "three values");
Stats p = new Stats();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { int b = i; ts[i] = new Thread(() -> { for (int k = 0; k < 10_000; k++) p.add(b * 10_000 + k); }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq("n=40000 min=0 max=39999", p.report(), "nothing lost with four threads");`,
  `class Stats {
    private record State(int n, int min, int max) {
        State plus(int x) { return new State(n + 1, Math.min(min, x), Math.max(max, x)); }
    }
    private final java.util.concurrent.atomic.AtomicReference<State> state =
        new java.util.concurrent.atomic.AtomicReference<>(new State(0, Integer.MAX_VALUE, Integer.MIN_VALUE));
    void add(int x) { state.updateAndGet(s -> s.plus(x)); }
    String report() {
        State s = state.get();
        return s.n() == 0 ? "empty" : "n=" + s.n() + " min=" + s.min() + " max=" + s.max();
    }
}`, { local: 'the tests use four threads' }],
  ['c', 'Lock-free stack', 'Write `class CasStack<T>` with an `AtomicReference` to the top node: `void push(T v)`, `T pop()` (null if empty), `T peek()` and `int size()` (counts one consistent state). No `synchronized`, no locks, no collection from the JDK.', `class CasStack<T> {
    private final java.util.ArrayDeque<T> d = new java.util.ArrayDeque<>();
    void push(T v) { d.push(v); }
    T pop() { return d.peek(); }
    T peek() { return d.peek(); }
    int size() { return d.size(); }
}`,
  `CasStack<String> s = new CasStack<>();
checkEq(null, s.pop(), "empty"); checkEq(0, s.size(), "size 0");
s.push("a"); s.push("b");
checkEq("b", s.peek(), "peek keeps it"); checkEq(2, s.size(), "two");
checkEq("b", s.pop(), "last in"); checkEq("a", s.pop(), "first out"); checkEq(null, s.pop(), "empty again");
CasStack<Integer> p = new CasStack<>();
var got = java.util.concurrent.ConcurrentHashMap.<Integer>newKeySet(); var dup = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[6];
for (int i = 0; i < 6; i++) { int b = i; ts[i] = new Thread(() -> { for (int k = 0; k < 5000; k++) { p.push(b * 5000 + k); Integer v = p.pop(); if (v == null || !got.add(v)) dup.incrementAndGet(); } }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(0, dup.get(), "each element exactly once"); checkEq(30_000, got.size(), "none lost"); checkEq(0, p.size(), "empty at the end");`,
  `class CasStack<T> {
    private record Node<T>(T value, Node<T> next) { }
    private final java.util.concurrent.atomic.AtomicReference<Node<T>> head = new java.util.concurrent.atomic.AtomicReference<>();
    void push(T v) {
        Node<T> old;
        do { old = head.get(); } while (!head.compareAndSet(old, new Node<>(v, old)));
    }
    T pop() {
        Node<T> old;
        do {
            old = head.get();
            if (old == null) return null;
        } while (!head.compareAndSet(old, old.next()));
        return old.value();
    }
    T peek() { Node<T> h = head.get(); return h == null ? null : h.value(); }
    int size() { int n = 0; for (Node<T> x = head.get(); x != null; x = x.next()) n++; return n; }   // nodes never change
}`, { local: 'the tests use six threads' }],
],
'varhandles-false-sharing': [
  ['m', 'What is a `VarHandle`?', ['A typed reference to a variable (field or array element) with atomic access modes', 'A variable that may change its type', 'A handle to a thread', 'A faster form of var'], 0, 'One handle serves the field of all objects of the class.'],
  ['m', 'What is the advantage of a VarHandle over an `AtomicInteger` per node?', ['It is checked more strictly by the compiler', 'No additional object and no additional indirection per value', 'It never needs CAS loops', 'It works without the JIT'], 1, 'That counts with millions of nodes.'],
  ['m', '`COUNT` refers to an `int` field. What happens with `COUNT.set(node, 5L)`?', ['The value is narrowed', 'Compile error', 'WrongMethodTypeException at runtime', 'It writes two fields'], 2, 'The methods are signature-polymorphic; the types are checked only when called.'],
  ['m', 'Which order from weak to strong is right?', ['volatile, opaque, plain, release', 'opaque, plain, acquire, volatile', 'plain, volatile, acquire, opaque', 'plain, opaque, acquire/release, volatile'], 3, 'Each level adds a guarantee.'],
  ['m', 'What does acquire/release lack in comparison with volatile?', ['A common total order of all such accesses', 'Visibility of the variable itself', 'Order of the data written before', 'Atomicity of an int'], 0, 'So the store-buffer litmus test may still give 0, 0.'],
  ['m', 'Which older method corresponds to `setRelease`?', ['set', 'lazySet', 'compareAndSet', 'weakCompareAndSet'], 1, 'lazySet has existed since Java 6.'],
  ['m', 'How large is a cache line on x86?', ['8 bytes', '16 bytes', '64 bytes', '4096 bytes'], 2, 'Apple Silicon uses 128 bytes.'],
  ['m', 'Each of 8 threads increments only its own element of `long[8]`. What is true?', ['The result is wrong', 'It is a data race', 'It deadlocks', 'The result is right, but false sharing may make it slow'], 3, 'All eight longs fit on one or two lines.'],
  ['m', 'What is the best first remedy for it?', ['Count in a local variable and write the result once', 'synchronized', 'Declare the array volatile', 'Use Integer instead of long'], 0, 'Without frequent writes to shared memory no line has to travel.'],
  ['m', 'What does `@Contended` do?', ['It locks the field', 'It adds empty space around a field so that it has its own cache line', 'It makes the field volatile', 'It counts accesses'], 1, '128 bytes by default (ContendedPaddingWidth).'],
  ['m', 'Why does `@Contended` have no effect in normal application code?', ['It works only with virtual threads', 'The compiler deletes it', 'The JVM respects it only for JDK classes unless -XX:-RestrictContended is set', 'It is only for methods'], 2, 'In addition the package must be exported.'],
  ['m', 'Many cores only **read** variables on one cache line. What happens?', ['Permanent ping-pong', 'Reads become atomic', 'The line is locked', 'No problem: each core keeps a shared copy'], 3, 'Only writing invalidates the copies of others.'],
  ['m', 'What hints at false sharing?', ['Throughput falls with more threads, although there is no lock', 'Wrong sums', 'StackOverflowError', 'Many BLOCKED threads in the dump'], 0, 'The result is right, the time is spent on moving lines.'],
  ['m', 'What has the JVM done since Java 24 on the first call of a memory method of `sun.misc.Unsafe`?', ['It throws an exception', 'It prints a warning that names the calling class', 'It silently uses a VarHandle', 'It ends'], 1, 'JEP 498. Update the named library.'],
  ['m', 'What does `compareAndExchange` return?', ['true or false', 'The new value always', 'The value found (equal to expected if successful)', 'Nothing'], 2, 'Useful in loops: a failure supplies the current value at once.'],
  ['m', 'Where does a `VarHandle` get the right to access a private field?', ['From the module path', 'From setAccessible', 'From the security manager', 'From the Lookup object of the class that creates it'], 3, 'MethodHandles.lookup() carries the rights of the calling class.'],
  ['m', 'What is special about `weakCompareAndSet…`?', ['It may fail although the value is as expected', 'It does not write', 'It is not atomic', 'It works only on strings'], 0, 'On some processors it is cheaper within a loop, where a failure does no harm.'],
  ['m', 'When is a weaker mode than volatile justified?', ['Always, as it is faster', 'If a benchmark shows gain and the correctness is proven in writing', 'If there are fewer than four threads', 'On x86 always'], 1, 'On x86 reads cost the same anyway.'],
  ['m', 'What does `opaque` guarantee?', ['Order relative to all other variables', 'Nothing at all', 'Changes of this variable are eventually seen; nothing on other variables', 'Mutual exclusion'], 2, 'Enough for a progress indicator, not enough for publishing data.'],
  ['m', 'Which statement about false sharing is right?', ['It leads to lost updates', 'It is solved by happens-before edges', 'It occurs only with synchronized', 'It is purely a performance problem'], 3, 'Coherence keeps the values right, at the cost of time.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    int n = 5;
    public static void main(String[] args) throws Exception {
        VarHandle h = MethodHandles.lookup().findVarHandle(Main.class, "n", int.class);
        Main m = new Main();
        int old = (int) h.getAndAdd(m, 3);
        System.out.println(old + " " + m.n + " " + h.compareAndSet(m, 5, 9) + " " + m.n);
    }
}`, ['5 8 true 9', '5 8 false 8', '8 8 false 8', '5 5 true 9'], 1, 'getAndAdd returns the old value; the CAS expects 5 but finds 8.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    public static void main(String[] args) {
        VarHandle h = MethodHandles.arrayElementVarHandle(int[].class);
        int[] a = {1, 2, 4};
        h.getAndBitwiseOr(a, 0, 6);
        h.setVolatile(a, 1, 9);
        System.out.println(a[0] + " " + a[1] + " " + (int) h.compareAndExchange(a, 2, 5, 0) + " " + a[2]);
    }
}`, ['7 9 0 0', '6 9 4 4', '7 9 4 4', '7 2 5 0'], 2, '1 | 6 = 7; the exchange expects 5, finds 4, changes nothing and returns 4.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    int n;
    public static void main(String[] args) throws Exception {
        VarHandle h = MethodHandles.lookup().findVarHandle(Main.class, "n", int.class);
        Main m = new Main();
        try { h.set(m, 7L); System.out.print("set "); }
        catch (WrongMethodTypeException e) { System.out.print("wrong type "); }
        h.set(m, (short) 3);
        System.out.println(m.n);
    }
}`, ['set 3', 'set 7', 'wrong type 0', 'wrong type 3'], 3, 'long does not fit an int; a short is widened like in an assignment.'],
  ['o', `import java.lang.invoke.*;
import java.nio.ByteOrder;
import java.util.Arrays;
public class Main {
    public static void main(String[] args) {
        VarHandle be = MethodHandles.byteArrayViewVarHandle(short[].class, ByteOrder.BIG_ENDIAN);
        VarHandle le = MethodHandles.byteArrayViewVarHandle(short[].class, ByteOrder.LITTLE_ENDIAN);
        byte[] b = new byte[4];
        be.set(b, 0, (short) 1);
        le.set(b, 2, (short) 1);
        System.out.println(Arrays.toString(b) + " " + (short) le.get(b, 0));
    }
}`, ['[0, 1, 1, 0] 256', '[1, 0, 0, 1] 1', '[0, 1, 0, 1] 1', '[0, 1, 1, 0] 1'], 0, 'Big endian puts the high byte first. Reading with the other order gives 256.'],
  ['o', `import java.util.concurrent.atomic.*;
public class Main {
    volatile int hits;
    static final AtomicIntegerFieldUpdater<Main> U = AtomicIntegerFieldUpdater.newUpdater(Main.class, "hits");
    public static void main(String[] args) throws Exception {
        Main m = new Main();
        Thread[] ts = new Thread[4];
        for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) U.incrementAndGet(m); }); ts[i].start(); }
        for (Thread t : ts) t.join();
        System.out.println(m.hits);
    }
}`, ['Not determined', '4000', '1000', 'Compile error'], 1, 'The older API, also without a wrapper object; the field must be volatile.'],
  ['o', `long[] hits = new long[4 * 16];
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) {
    int id = i;
    ts[i] = new Thread(() -> { long n = 0; for (int k = 0; k < 1000; k++) n++; hits[id * 16] = n; });
    ts[i].start();
}
for (Thread t : ts) t.join();
System.out.println(Arrays.stream(hits).sum() + " " + hits.length * 8);`, ['4000 64', 'Not determined', '4000 512', '1000 512'], 2, 'Distance of 128 bytes per thread costs 512 instead of 32 bytes.'],
  ['o', `var a = new java.util.concurrent.atomic.AtomicInteger(1);
a.setPlain(2);
a.setRelease(a.getPlain() + 1);
a.lazySet(a.getAcquire() + 1);
System.out.println(a.getOpaque() + " " + a.compareAndExchange(4, 10) + " " + a.compareAndExchange(4, 20) + " " + a);`, ['4 10 4 20', '3 4 10 10', '4 true false 10', '4 4 10 10'], 3, 'Within one thread the modes make no difference. compareAndExchange returns the value found.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    static int data;
    static boolean ready;
    static final VarHandle READY;
    static { try { READY = MethodHandles.lookup().findStaticVarHandle(Main.class, "ready", boolean.class); }
             catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); } }
    public static void main(String[] args) throws Exception {
        Thread r = new Thread(() -> {
            while (!(boolean) READY.getAcquire()) Thread.onSpinWait();
            System.out.println(data);
        });
        r.start();
        data = 7;
        READY.setRelease(true);
        r.join();
    }
}`, ['7', '0 or 7', '0', 'Runs for ever'], 0, 'Release and acquire on the same variable carry data across. Static fields need no object argument.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    final int x = Integer.parseInt("1");
    public static void main(String[] args) throws Exception {
        VarHandle h = MethodHandles.lookup().findVarHandle(Main.class, "x", int.class);
        Main m = new Main();
        System.out.print((int) h.get(m) + " ");
        try { h.set(m, 2); System.out.println(m.x); }
        catch (UnsupportedOperationException e) { System.out.println("final"); }
    }
}`, ['1 2', '1 final', 'final', '1 1'], 1, 'A handle to a final field supports reading only.'],
  ['o', `int lineBytes = 64, longs = lineBytes / Long.BYTES;
int a = 8, b = 9, c = 24;
System.out.println(longs + " " + (a / longs == b / longs) + " " + (a / longs == c / longs));`, ['8 false false', '16 true false', '8 true false', '8 true true'], 2, 'Eight longs per line (if the array data started on a line boundary): 8 and 9 are neighbours, 24 is not.'],
  ['o', `import java.lang.invoke.*;
public class Main {
    private String s = "a";
    public static void main(String[] args) throws Exception {
        VarHandle h = MethodHandles.lookup().findVarHandle(Main.class, "s", String.class);
        Main m = new Main();
        String old = (String) h.getAndSet(m, "b");
        try { h.getAndAdd(m, "c"); System.out.println("added"); }
        catch (UnsupportedOperationException e) { System.out.println(old + m.s + " no add"); }
    }
}`, ['bb no add', 'added', 'aa no add', 'ab no add'], 3, 'References support exchange and CAS, but no arithmetic.'],
  ['o', `class Padded { volatile long value; long p1, p2, p3, p4, p5, p6, p7; }
public class Main {
    public static void main(String[] args) throws Exception {
        Padded[] cells = {new Padded(), new Padded()};
        Thread a = new Thread(() -> { for (int i = 0; i < 1000; i++) cells[0].value++; });
        Thread b = new Thread(() -> { for (int i = 0; i < 1000; i++) cells[1].value++; });
        a.start(); b.start(); a.join(); b.join();
        System.out.println(cells[0].value + cells[1].value);
    }
}`, ['2000', '1000', 'Not determined', '0'], 0, 'One writer per cell, so even volatile ++ loses nothing; the padding affects only speed.'],
  ['t', 'What is false sharing? How do you recognise it and what do you do?', 'Processors exchange memory in cache lines of 64 bytes, and a core must own a line exclusively in order to write. If two cores write different variables that happen to lie on the same line, the line travels back and forth, though there is no common data. Each write may then take 50 to 100 nanoseconds instead of one.\nSigns are falling throughput with more threads in code without locks, and a low number of instructions per cycle; perf c2c on Linux names the lines, and a JMH benchmark with different distances proves it. Remedies in this order: count locally and write once; use LongAdder; leave a distance of 128 bytes between the elements; @Contended for JDK-like code. The results are right in any case; it is purely a question of speed.'],
  ['t', 'What is a VarHandle and when would you use it?', 'A VarHandle is a typed reference to a kind of variable: an instance or static field, an array element, or a place in a byte array or native memory. It offers reading and writing in different modes and atomic operations such as compareAndSet and getAndAdd. It is obtained from a MethodHandles.Lookup and stored in a static final field so that the JIT can inline it.\nI would use it in infrastructure code that creates millions of objects with atomic state, where an AtomicInteger per object costs too much memory, and for reading binary formats through byteArrayViewVarHandle. In business code I prefer the atomic classes, since the compiler checks their types and everybody can read them. It also replaces sun.misc.Unsafe and the field updaters.'],
  ['t', 'Explain the access modes plain, opaque, acquire/release and volatile.', 'Plain is the ordinary access without any promise to other threads. Opaque guarantees that the access is actually made and that changes to this variable become visible some time, in an order on which all agree; for other variables nothing follows. With acquire/release, an acquire read that sees a release write also sees everything the writer did before it; that suffices to hand over data.\nVolatile additionally orders all volatile accesses in one total order compatible with the program order. This forbids a volatile read from overtaking an earlier volatile write to another variable, which mutual-exclusion algorithms such as Dekker’s require. Weaker modes permit more optimisation, but make reasoning harder. The default should be volatile.'],
  ['t', 'Why are weaker access modes rarely worth it in applications?', 'First, the gain is small. On x86, volatile reads are ordinary loads; only volatile writes cost a fence of some nanoseconds. If an application writes the variable a thousand times per second, the saving is a few microseconds per second. The time is usually spent on databases, network and allocation.\nSecond, the cost is high. With volatile and without data races one may think in simple interleavings. With release/acquire some results are allowed that no interleaving explains, and such errors appear rarely, only on certain processors. Each change by a colleague needs the proof again. So I would first measure whether the place is hot at all, then try existing classes, and only in the end weaken with a benchmark, a comment and jcstress tests.'],
  ['t', 'A log shows “A terminally deprecated method in sun.misc.Unsafe has been called” after a JDK upgrade. What do you do?', 'The message comes from JEP 498 and appears since Java 24 on the first use of a memory access method of sun.misc.Unsafe. It names the calling class and the place from which it was loaded. Most often this is a library, such as an older version of Netty, Guava, Protobuf or a cache library. The program continues to work for now.\nI identify the library, check whether a newer version has switched to VarHandle or the Foreign Memory API, and update it. If there is none yet, the warning can be suppressed with --sun-misc-unsafe-memory-access=allow, along with a ticket, as the methods will be removed. With the value deny I can test in CI whether the application would already run without them.'],
  ['t', 'How does `LongAdder` combine the ideas of this module?', 'It avoids contention by distributing. Each writing thread adds with CAS to a cell of its own as far as possible; so it uses atomic operations, but not on one common variable. The cells are separate objects annotated with @Contended, so that two cells never share a cache line; otherwise the distribution would be of no use owing to false sharing.\nOnly on a failed CAS is the array of cells created or enlarged, so a counter without competition stays small. sum adds base and cells with volatile reads, without a common snapshot. The class thus shows the trade: fast writing and exactness at rest, in return for a vague value during operation and more memory.'],
  ['t', 'Why should a VarHandle be static final, and what typical errors happen in use?', 'The JIT treats the content of static final fields as a constant. With a constant handle it knows the field, its offset and the types, and generates directly the processor instruction. If the handle lies in an ordinary field, it must check the type and dispatch at each call, which is many times slower.\nTypical errors: arguments of a wrong type, such as 5L for an int field, compile, but throw a WrongMethodTypeException; a forgotten cast of the result; a typo in the field name, found only when the class is initialised; and mixing modes, for example setPlain on a field that others read with getAcquire. I therefore wrap the handle in a small class with normal methods and test each of these.'],
  ['t', 'How do you decide whether data should lie close together or far apart?', 'For one thread, density is good: sequential access to an array uses each loaded line completely, and the prefetcher brings the next. So a primitive array is much faster to traverse than a linked list of objects. For several threads it depends on who writes. Data that is only read can be close together, as each core has its copy.\nFields that different cores write frequently need distance, as each write takes the line away from the others. A hot counter should also not lie next to a reference that all read, since they would have to reload it constantly. But padding costs memory and cache space, so it is meant for a handful of objects, such as the two ends of a ring buffer, not for millions of entities.'],
  ['t', 'Which tools help to prove that a benchmark suffers from false sharing?', 'The simplest proof is an experiment: the same work with a changed distance between the variables. If the run with a distance of 128 bytes is several times faster than that with neighbours, while one thread alone shows no difference, then the line is the cause. I write this in JMH, with warm-up, several forks and @Group for the threads, to exclude effects of the JIT.\nIn addition, JMH can be run with -prof perfnorm, which reports cache misses and instructions per cycle. On Linux, perf c2c lists cache lines that are transferred between cores in modified state. The tool JOL prints the layout of an object, so I can see which fields are neighbours. A usual sampling profiler only shows that the increment is “slow”.'],
  ['t', 'Is there a difference between `AtomicIntegerFieldUpdater`, `VarHandle` and `Unsafe`?', 'All three give atomic access to ordinary fields without a wrapper object. AtomicIntegerFieldUpdater has existed since Java 5. It is type-safe through generics, requires a volatile field, knows only volatile semantics with few exceptions, and checks the object type at each call. VarHandle, since Java 9, covers fields, arrays, byte arrays and native memory, offers all modes, and is inlined well.\nUnsafe is internal, works with raw offsets and makes no checks; a wrong offset damages the heap or crashes the JVM. Its memory methods have been marked for removal since Java 23 and give warnings since 24. New code uses VarHandle; existing updaters may stay, and Unsafe should be replaced.'],
  ['c', 'Closable with a VarHandle', 'Write `class Once` with `boolean close()`: the first call returns `true`, every other one `false`, also from many threads. Use a `private volatile int` field and a `static final VarHandle`; no atomic class, no lock. `boolean isClosed()` tells the state.', `import java.lang.invoke.*;
class Once {
    private volatile int state;
    boolean close() { if (state == 1) return false; state = 1; return true; }
    boolean isClosed() { return state == 1; }
}`,
  `Once o = new Once();
check(!o.isClosed(), "open at first");
check(o.close(), "first call"); check(!o.close(), "second call"); check(o.isClosed(), "closed");
int doubles = 0;
for (int r = 0; r < 300; r++) {
  Once x = new Once(); var wins = new java.util.concurrent.atomic.AtomicInteger(); var go = new java.util.concurrent.CyclicBarrier(4);
  Thread[] ts = new Thread[4];
  for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { try { go.await(); } catch (Exception e) { } if (x.close()) wins.incrementAndGet(); }); ts[i].start(); }
  for (Thread t : ts) t.join();
  if (wins.get() != 1) doubles++;
}
checkEq(0, doubles, "exactly one winner in each round");
check(Arrays.stream(Once.class.getDeclaredFields()).anyMatch(f -> f.getType() == java.lang.invoke.VarHandle.class), "uses a VarHandle");`,
  `import java.lang.invoke.*;
class Once {
    private volatile int state;
    private static final VarHandle STATE;
    static {
        try {
            STATE = MethodHandles.lookup().findVarHandle(Once.class, "state", int.class);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }
    }
    boolean close() { return STATE.compareAndSet(this, 0, 1); }
    boolean isClosed() { return state == 1; }
}`, { local: 'the tests use many threads' }],
  ['c', 'Striped counter', 'Write `class Striped` with the constructor `Striped(int stripes)`, `void add(long n)` and `long sum()`, based on one `AtomicLongArray`: each thread uses the stripe `threadId % stripes`, and neighbouring stripes are 16 elements apart. `int slots()` returns the length of the array, which is stripes × 16.', `class Striped {
    private long total;
    Striped(int stripes) { }
    void add(long n) { total += n; }
    long sum() { return total; }
    int slots() { return 1; }
}`,
  `Striped s = new Striped(4);
checkEq(64, s.slots(), "distance of 16 longs");
s.add(5); s.add(-2);
checkEq(3L, s.sum(), "single thread");
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 50_000; k++) s.add(1); }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(400_003L, s.sum(), "nothing lost, although threads share stripes");
Striped one = new Striped(1); one.add(7); checkEq(7L, one.sum(), "one stripe");`,
  `class Striped {
    private static final int GAP = 16;          // 128 bytes
    private final java.util.concurrent.atomic.AtomicLongArray cells;
    private final int stripes;
    Striped(int stripes) { this.stripes = stripes; cells = new java.util.concurrent.atomic.AtomicLongArray(stripes * GAP); }
    void add(long n) { cells.addAndGet((int) (Thread.currentThread().threadId() % stripes) * GAP, n); }
    long sum() { long s = 0; for (int i = 0; i < stripes; i++) s += cells.get(i * GAP); return s; }
    int slots() { return cells.length(); }
}`, { local: 'the tests use eight threads' }],
  ['c', 'Binary header', 'Write `class Header` with `static byte[] encode(int id, short type, long size)` and `static int id(byte[] b)`, `static short type(byte[] b)`, `static long size(byte[] b)`. Layout, big endian: id in bytes 0–3, type in 4–5, size in 6–13; 14 bytes in all. Use `MethodHandles.byteArrayViewVarHandle`.', `import java.lang.invoke.*;
class Header {
    static byte[] encode(int id, short type, long size) { return new byte[14]; }
    static int id(byte[] b) { return 0; }
    static short type(byte[] b) { return 0; }
    static long size(byte[] b) { return 0; }
}`,
  `byte[] b = Header.encode(258, (short) 3, 5_000_000_000L);
checkEq(14, b.length, "14 bytes");
checkEq("[0, 0, 1, 2, 0, 3, 0, 0, 0, 1, 42, 5, -14, 0]", Arrays.toString(b), "big endian layout");
checkEq(258, Header.id(b), "id"); checkEq((short) 3, Header.type(b), "type"); checkEq(5_000_000_000L, Header.size(b), "size");
byte[] n = Header.encode(-1, (short) -2, Long.MIN_VALUE);
checkEq(-1, Header.id(n), "negative id"); checkEq((short) -2, Header.type(n), "negative type"); checkEq(Long.MIN_VALUE, Header.size(n), "smallest long");`,
  `import java.lang.invoke.*;
import java.nio.ByteOrder;
class Header {
    private static final VarHandle INT = MethodHandles.byteArrayViewVarHandle(int[].class, ByteOrder.BIG_ENDIAN);
    private static final VarHandle SHORT = MethodHandles.byteArrayViewVarHandle(short[].class, ByteOrder.BIG_ENDIAN);
    private static final VarHandle LONG = MethodHandles.byteArrayViewVarHandle(long[].class, ByteOrder.BIG_ENDIAN);
    static byte[] encode(int id, short type, long size) {
        byte[] b = new byte[14];
        INT.set(b, 0, id);
        SHORT.set(b, 4, type);
        LONG.set(b, 6, size);
        return b;
    }
    static int id(byte[] b) { return (int) INT.get(b, 0); }
    static short type(byte[] b) { return (short) SHORT.get(b, 4); }
    static long size(byte[] b) { return (long) LONG.get(b, 6); }
}`],
],
};
