import { lesson } from '../mk.js';
export default {
'visibility-reordering': lesson({
  min: 24,
  learn: ['Explain why a thread may never see a value that another thread has written', 'Name the three sources of surprise: compiler, CPU store buffer, and timing', 'Separate atomicity, visibility and ordering', 'Read a litmus test and list its allowed results', 'Say what the hardware guarantees and what only the JMM guarantees', 'Correct the sentence “volatile reads from main memory”'],
  met: ['Guarantee', 'Who reorders', 'Symptom'],
  boxes: [['writer', 'Writer thread', 'user', 'stop = true'], ['jit', 'JIT compiler', 'bolt', 'may move or drop reads'], ['cpu', 'CPU core', 'chip', 'store buffer, caches'], ['reader', 'Reader thread', 'gear', 'while (!stop)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT EACH SIDE SEES', c: ['writer: stop = true', 'reader: stop = false', 'no rule connects the two'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You set `stop = true`, and the worker runs on for ever. How?',
      p: ['A worker thread runs `while (!stop) n++;`. Half a second later `main` sets `stop = true`, and waits. Nothing happens. One core stays at 100 %, the process never ends, and a debugger shows `stop` as `true`. Start the same program under the debugger, or put a `println` into the loop, and it stops at once.',
        'There is no bug in the JVM here. The program breaks a rule that the **Java Memory Model** (JMM) lays down: a write by one thread has to be seen by another only if certain actions connect the two. Nothing connects them here. This lesson shows what goes on below; the next one gives the rules with which you can prove that a program is right.'],
      c: ['key', 'Without synchronization, “written” in one thread does not mean “visible” in another. Not late: possibly never.'], on: ['writer'], bad: ['reader'], f: [['writer', 'reader', 'bad', 'never arrives']], note: 'static boolean stop;   while (!stop) n++;   // may loop for ever', m: ['none', '-', 'endless loop'] },
    { tag: 'CONCEPT', n: 'Three properties', h: 'Atomicity, visibility and ordering are separate questions',
      p: ['**Atomicity**: can another thread see a step half done? `count++` is read, add, write, so it is not atomic. **Visibility**: does another thread see my write at all? The flag above is written in a single indivisible step and still is not seen. **Ordering**: if I write `data` and then `ready`, does the other see them in that order? Not necessarily.',
        'Most explanations of concurrency bugs mix up the three. The distinction decides on the remedy: `volatile` gives visibility and ordering, but does not make `count++` atomic. An atomic class gives all three for one variable. A lock gives all three for a whole block, as long as **every** access to the data, reading included, uses the same lock.'],
      c: ['key', 'volatile: visibility + ordering. Atomics: plus atomic steps on one variable. Locks: all three for a block.'], on: ['writer', 'reader'], o: { mem: { c: ['atomicity   can I be seen half done?', 'visibility  am I seen at all?', 'ordering    am I seen in the order I wrote?'], hl: [0, 1, 2] } }, note: 'volatile int n;  n++;   // visible, ordered, and still a lost update', m: ['three kinds', '-', '-'],
      table: [['Tool', 'Atomic', 'Visible', 'Ordered'], ['plain field', 'single read or write*', 'no', 'no'], ['volatile', 'single read or write', 'yes', 'yes'], ['AtomicInteger', 'also read-modify-write', 'yes', 'yes'], ['synchronized', 'the whole block', 'yes', 'yes']] },
    { tag: 'THEORY', n: 'The JIT hoists', h: 'Suspect number one is the compiler',
      p: ['The JIT compiler looks at `while (!stop) n++;` as if this thread were alone, which the JMM allows. Nothing in the loop changes `stop`. So reading it each time is a waste: it reads the field **once**, before the loop, and turns the code into `if (!stop) while (true) n++;`. This is called **hoisting**. From then on the machine code contains no read that could ever notice the change.',
        'That explains the odd behaviour. At first the interpreter runs the loop, and it does read the field each time. After some ten thousand rounds the loop is compiled, and the bug appears. A `println` in the loop contains a `synchronized` block that the compiler cannot see through, so it reads again. The program is “repaired” by a log line, and breaks when you remove it.'],
      c: ['warn', 'If a concurrency bug disappears when you add a log line, it is a visibility or timing bug. It is not fixed.'], bad: ['jit'], on: ['reader'], f: [['jit', 'reader', 'bad', 'read removed']], o: { mem: { c: ['source:    while (!stop) n++;', 'compiled:  if (!stop) while (true) n++;', 'the field is never read again'], hl: [1] } }, note: 'loop-invariant code motion: correct for one thread, fatal for two', m: ['none', 'JIT', 'endless loop'] },
    { tag: 'THEORY', n: 'Caches', h: 'CPU caches are coherent, so they are not the culprit you think',
      p: ['The popular picture is: each core has its cache, the write sits in cache A, and core B reads an old value from cache B for ever. On real processors that does not happen. A **cache coherence protocol**, such as MESI, makes sure that before a core writes to a cache line, all other copies are marked invalid. Once a write has reached the L1 cache, no core can read the old value.',
        'So `volatile` does **not** mean “flush to main memory”, and a volatile read does not go to RAM. A volatile read on x86 is an ordinary load, often from L1 in about 1 ns. The remark about “main memory” comes from the old model before Java 5. What `volatile` does is bind the hands of the compiler and order the operations of the core.'],
      c: ['key', 'Caches are kept coherent by hardware. Stale data comes from registers, compiler optimisation and store buffers.'], on: ['cpu'], o: { mem: { c: ['core A writes line X → copies in B, C are invalidated', 'core B reads X → fetches the new line', 'volatile read: normal load, usually from cache'], hl: [0, 1] } }, note: 'L1 ~1 ns   ·   L2 ~4 ns   ·   L3 ~10–20 ns   ·   RAM ~80–100 ns', m: ['coherent', '-', 'myth: “main memory”'] },
    { tag: 'CONCEPT', n: 'Store buffer', h: 'A write waits in the store buffer while the core reads on',
      p: ['Before a write reaches the cache, the core must own the cache line, which may take 50 ns or more if another core has it. It does not wait for this. It puts the write in its **store buffer**, a small queue private to the core, and executes the next instructions. The core itself sees its own buffered writes; the others do not yet.',
        'For an observer this looks as if the order were changed: the later **read** took effect before the earlier **write**. The delay is short, and the buffer always drains, so this alone never causes an endless loop. But it does break algorithms that rely on “I raise my flag, then I look at yours”. Preventing it needs a fence that waits until the buffer is empty.'],
      c: ['key', 'Store buffer: my write is delayed for others while my next read has already happened.'], on: ['cpu'], bad: ['reader'], f: [['writer', 'cpu', 'good', 'x = 1'], ['cpu', 'reader', 'bad', 'not yet']], o: { mem: { c: ['core A: store buffer [ x = 1 ]   → then reads y', 'core B: store buffer [ y = 1 ]   → then reads x', 'cache: x = 0, y = 0'], hl: [2] } }, note: 'x = 1;  r1 = y;   // the read can overtake the write', m: ['delay', 'CPU', 'old value, briefly'] },
    { tag: 'CASE', n: 'Litmus test', h: 'A result that no interleaving can explain',
      p: ['Start with `x = y = 0`. Thread A does `x = 1; r1 = y;`. Thread B does `y = 1; r2 = x;`. Put the four steps into any sequence you like: whichever write comes first, the other thread reads later and sees it. So at least one of `r1`, `r2` should be 1. The demo runs this 100,000 times on an 8-core desktop machine, and between 1 and 2 % of the rounds end in `0, 0`.',
        'Such small programs are called **litmus tests**. They show that the model “the threads’ steps are shuffled into one sequence”, called **sequential consistency**, does not hold for plain fields. Make both fields `volatile` and `0, 0` is forbidden; the demo finds none. The OpenJDK tool **jcstress** runs litmus tests millions of times and lists the results seen against those allowed.'],
      c: ['key', 'Plain fields: (0,0), (0,1), (1,0), (1,1) are all allowed. With volatile x and y, (0,0) is impossible.'], on: ['cpu', 'jit'], bad: ['reader', 'writer'], o: { mem: { c: ['A: x = 1; r1 = y;', 'B: y = 1; r2 = x;', 'observed: r1 = 0 and r2 = 0'], hl: [2] } }, note: 'jcstress: ACCEPTABLE · ACCEPTABLE_INTERESTING · FORBIDDEN', m: ['none', 'CPU + JIT', '0, 0'] },
    { tag: 'PROBLEM', n: 'Broken publish', h: '`ready` is true, and `data` is still 0',
      p: ['The writer does `data = 42; ready = true;`. The reader does `if (ready) use(data);`. With plain fields the reader may see `ready == true` and `data == 0`. The compiler may swap the two writes, as they do not depend on each other. On ARM the core may do the same. The reader’s side can also go wrong: `data` may be read **before** `ready`.',
        'This pattern is everywhere: a configuration is filled and then a flag is set; a cache is loaded and then a reference is assigned. The error is rare and shows itself as an impossible state: an object that “cannot” be half empty. Declare **`ready`** as `volatile`, not `data`: whoever sees the flag then also sees everything written before it.'],
      c: ['warn', 'Two plain writes have no order for other threads. The flag must be volatile, and must be written last.'], bad: ['jit', 'cpu'], on: ['writer'], f: [['writer', 'reader', 'bad', 'ready before data']], o: { mem: { c: ['writer: data = 42; ready = true;', 'reader sees: ready = true', 'reader sees: data = 0'], hl: [1, 2] } }, note: 'volatile boolean ready;   data = 42; ready = true;   // ✓', m: ['none', 'JIT + CPU', 'half-filled data'] },
    { tag: 'THEORY', n: 'As-if-serial', h: 'Why reordering is allowed at all',
      p: ['Within one thread you never notice. The rule is called **as-if-serial**: compiler and CPU may do what they like as long as the thread itself gets the same results as if its statements ran in the written order. `a = 1; b = 2;` can be swapped; `a = 1; b = a;` cannot, because the second depends on the first.',
        'This freedom is worth a lot. Keeping values in registers, combining writes, vectorising loops and executing out of order make programs several times faster. Java therefore does not forbid it in general, but offers a bargain: you mark the few places where threads meet, and everything in between may be optimised. If you do not mark them, the optimiser has no way of knowing that somebody is watching.'],
      c: ['key', 'Each thread sees itself in program order. Other threads are promised nothing unless you synchronize.'], on: ['jit', 'cpu'], o: { mem: { c: ['a = 1; b = 2;   → may be swapped', 'a = 1; b = a;   → must stay', 'observer in another thread: not considered'], hl: [2] } }, note: 'intra-thread semantics (JLS 17.4)', m: ['own thread only', 'JIT + CPU', 'none by itself'] },
    { tag: 'TRADE-OFF', n: 'x86 vs ARM', h: 'It works on my laptop, and fails on Graviton',
      p: ['Processors differ. **x86** is strict: the only reordering that others can see is a later read overtaking an earlier write, due to the store buffer. **ARM** (AWS Graviton, Apple Silicon, phones) is weaker: independent reads and writes may pass each other in almost any combination. A broken “data, then flag” often works on x86 for years, and fails after the move to cheaper ARM servers.',
        'But do not conclude that x86 is safe. The **compiler** reorders and hoists on every platform, as the endless loop shows, and that is x86 hardware. Write for the JMM, which is the same everywhere; the JVM inserts the necessary fences for the processor at hand: almost none on x86, more on ARM.'],
      c: ['warn', '“It works on x86” proves nothing: neither for ARM, nor for the next version of the JIT.'], on: ['cpu'], bad: ['jit'], o: { mem: { c: ['x86:  only write → later read', 'ARM:  nearly all four combinations', 'JIT:  any, on every platform'], hl: [1, 2] } }, note: 'program against the JMM, not against a processor', m: ['JMM: the same', 'differs', 'after migration'],
      table: [['Visible reordering of', 'x86-64', 'ARMv8'], ['write → read', 'yes', 'yes'], ['write → write', 'no', 'yes'], ['read → read', 'no', 'yes'], ['read → write', 'no', 'yes']] },
    { tag: 'CONCEPT', n: 'Fences', h: 'Memory barriers: what the JVM inserts for you',
      p: ['A **memory barrier** or fence is an instruction, or just a mark for the compiler, that forbids certain operations to move across it. Before a volatile write nothing written earlier may slip behind it; after a volatile read nothing later may slip before it. On x86 the JIT adds a locked instruction after a volatile write, which empties the store buffer. It costs some 5 to 20 ns.',
        'You do not need to program with fences. `VarHandle.fullFence()` and its relatives exist, for authors of libraries. In an interview it is enough to know: `volatile` works on two levels, it stops the **compiler** from caching and moving, and it makes it emit what the **CPU** needs. Reading is almost free, writing costs a little, and contention between cores costs the most.'],
      c: ['tip', 'Volatile reads are nearly as cheap as plain reads. Do not avoid volatile “for performance” without a measurement.'], on: ['jit', 'cpu'], o: { mem: { c: ['earlier writes', '── barrier ── volatile write', 'volatile read ── barrier ──', 'later reads'], hl: [1, 2] } }, note: 'x86:  mov [ready], 1   then   lock addl [rsp], 0', m: ['ordered', 'nobody', 'write ~5–20 ns'] },
    { tag: 'CASE', n: 'long and double', h: 'Half a number: word tearing of 64-bit values',
      p: ['The JLS allows a plain `long` or `double` to be written as two 32-bit halves. A reader could then see the upper half of the new and the lower half of the old value, a number that nobody ever wrote. All other types, references included, are always read and written in one piece. With `volatile`, `long` and `double` are so too.',
        'Today’s 64-bit JVMs write a `long` in one step anyway, so you will hardly see it. The question is nevertheless popular in interviews, because it separates “happens to work” from “guaranteed”. Note also the reverse: elements of a `byte[]` are independent of each other; two threads that write to neighbouring elements do not destroy each other’s value.'],
      c: ['key', 'Plain long and double may tear by specification. volatile, atomics and locks prevent it.'], on: ['cpu'], bad: ['reader'], o: { mem: { c: ['old: 0x00000000_FFFFFFFF', 'new: 0x00000001_00000000', 'torn read: 0x00000001_FFFFFFFF'], hl: [2] } }, note: 'volatile long balance;   // single reads and writes are atomic (JLS 17.7)', m: ['only volatile', '32-bit JVMs', 'phantom value'] },
    { tag: 'SOLUTION', n: 'Remedies', h: 'Three repairs for the flag, and one that is none',
      p: ['The worker stops reliably if `stop` is `volatile`; that is the natural choice for a flag that one side sets and the other reads. An `AtomicBoolean` does the same and adds `compareAndSet`, useful if only one thread may perform the stop. Or both sides use `synchronized` on the same lock. And often the best flag is the one that is there already: `interrupt()` and `isInterrupted()`.',
        '`Thread.sleep(1)` or `Thread.yield()` in the loop is no remedy. The JLS says expressly that the compiler need not write back or reload anything because of them. It helps by accident. The same goes for `System.out.println` and for “I only set it once”. A correct program needs a rule that connects the write with the read.'],
      c: ['key', 'A flag that one thread sets and another polls must be volatile (or use interruption).'], on: ['writer', 'reader'], f: [['writer', 'reader', 'good', 'volatile']], o: { mem: { c: ['volatile boolean stop      ✓', 'AtomicBoolean / lock / interrupt   ✓', 'sleep, yield, println      ✗ by accident only'], hl: [0, 1] } }, note: 'private volatile boolean stop;   public void stop() { stop = true; }', m: ['JMM', 'nobody', 'stops at once'] },
    { tag: 'INTERVIEW', n: 'How to answer', h: '“What does volatile do?”: the sentence to avoid',
      p: ['The weak answer: “It stores the variable in main memory instead of the cache.” It predicts wrongly that volatile reads are slow and says nothing on ordering. The strong one: “A write to a volatile variable happens-before each later read of it. So the reader sees that value **and everything the writer did before**. The compiler may not cache or move it. It gives no atomicity for `count++`.”',
        'Be ready for the follow-up: “How would you demonstrate the problem?” Describe the endless loop and say why the interpreter hides it. Or: “Is it enough that only the writer synchronizes?” No; a rule always joins **two** sides, so reader and writer must use the same volatile variable or the same lock.'],
      c: ['key', 'volatile = visibility of this value and of everything written before it, in order. Not atomicity.'], on: ['writer', 'reader'], dim: ['cpu'], o: { mem: { c: ['✗ “written to main memory”', '✓ “happens-before every later read”', '✓ “no caching or moving by the compiler”'], hl: [1, 2] } }, note: 'follow-up: is volatile count++ safe?   No: read, add, write.', m: ['JMM', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Visibility and reordering in one table',
      p: ['Compiler and processor optimise each thread as if it were alone. Other threads can thus miss writes, see them late, or see them in another order. Caches are coherent and not to blame. What you can rely on is not the behaviour of your laptop, but the rules of the memory model.',
        'The next lesson gives these rules: **happens-before**. With some eight edges, from `volatile` to `join`, you can decide for any program whether a read is guaranteed to see a write, without knowing a thing about store buffers.'],
      c: ['key', 'Mark the places where threads meet. Everything else belongs to the optimiser.'], on: ['writer', 'jit', 'cpu', 'reader'], note: 'shared + changeable → volatile, atomic or lock, on both sides', m: ['JMM', 'JIT, CPU', '-'],
      table: [['Observation', 'Cause or rule'], ['Loop never sees the flag', 'JIT hoisted the read'], ['println “repairs” it', 'accident, not a fix'], ['r1 = 0 and r2 = 0', 'store buffer or compiler'], ['ready but data = 0', 'writes or reads reordered'], ['CPU caches', 'coherent; not the cause'], ['volatile', 'visibility + ordering, no atomic ++'], ['plain long / double', 'may tear'], ['ARM vs x86', 'ARM reorders more; the JMM is the same']] },
  ],
  code: { title: 'JAVA', name: 'StaleFlag.java', noviz: true, local: 'the effect needs the optimising JIT compiler of a real JVM', src: `public class Main {
    static boolean plainStop;                  // ✗ nothing connects writer and reader
    static volatile boolean volatileStop;      // ✓

    public static void main(String[] args) throws Exception {
        Thread plain = new Thread(() -> { long n = 0; while (!plainStop) n++; });
        plain.setDaemon(true);                 // otherwise the JVM would never end
        plain.start();
        Thread.sleep(500);                     // long enough for the loop to be compiled
        plainStop = true;
        plain.join(1000);
        System.out.println("plain flag:    worker ended = " + !plain.isAlive());

        Thread good = new Thread(() -> { long n = 0; while (!volatileStop) n++; });
        good.setDaemon(true);
        good.start();
        Thread.sleep(500);
        volatileStop = true;
        good.join(1000);
        System.out.println("volatile flag: worker ended = " + !good.isAlive());

        // interruption is a flag that already exists, with the right visibility
        Thread polite = new Thread(() -> { long n = 0; while (!Thread.currentThread().isInterrupted()) n++; });
        polite.start();
        Thread.sleep(50);
        polite.interrupt();
        polite.join(1000);
        System.out.println("interrupt():   worker ended = " + !polite.isAlive());
    }
}`, out: `plain flag:    worker ended = false
volatile flag: worker ended = true
interrupt():   worker ended = true` },
  codes: [
    { title: 'JAVA', name: 'Litmus.java', noviz: true, local: 'reordering is visible only with real cores', src: `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    static int x, y;                           // plain
    static volatile int vx, vy;                // volatile
    static int r1, r2;

    // A: x = 1; r1 = y;      B: y = 1; r2 = x;      How often is r1 == 0 && r2 == 0?
    static int bothZero(boolean useVolatile, int rounds) throws Exception {
        int[] hits = {0};
        CyclicBarrier end = new CyclicBarrier(2, () -> {        // runs alone, between two rounds
            if (r1 == 0 && r2 == 0) hits[0]++;
            x = y = vx = vy = 0;
        });
        AtomicInteger gate = new AtomicInteger();               // lets both start as simultaneously as possible
        Runnable a = () -> { if (useVolatile) { vx = 1; r1 = vy; } else { x = 1; r1 = y; } };
        Runnable b = () -> { if (useVolatile) { vy = 1; r2 = vx; } else { y = 1; r2 = x; } };
        Thread ta = new Thread(() -> repeat(a, rounds, gate, end)), tb = new Thread(() -> repeat(b, rounds, gate, end));
        ta.start(); tb.start();
        ta.join(); tb.join();
        return hits[0];
    }

    static void repeat(Runnable step, int rounds, AtomicInteger gate, CyclicBarrier end) {
        try {
            for (int i = 1; i <= rounds; i++) {
                gate.incrementAndGet();
                while (gate.get() < 2 * i) Thread.onSpinWait();
                step.run();
                end.await();
            }
        } catch (InterruptedException | BrokenBarrierException e) { throw new IllegalStateException(e); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("plain fields, (0,0) seen:    " + (bothZero(false, 100_000) > 0));
        System.out.println("volatile fields, (0,0) seen: " + (bothZero(true, 100_000) > 0));
    }
}`, out: `plain fields, (0,0) seen:    true
volatile fields, (0,0) seen: false` },
  ],
  quiz: [
    ['A loop `while (!stop) n++;` on a plain field never ends although `stop` was set. What is the usual cause?', ['The write is stuck in the L1 cache', 'The JIT reads the field once, before the loop', 'boolean writes are not atomic', 'The thread has too low a priority'], 1, 'Hoisting: for one thread alone the read is loop-invariant, so it is moved out.'],
    ['`x = 1; r1 = y;` against `y = 1; r2 = x;` with plain fields. Which results are allowed?', ['All but (0, 0)', 'Only (1, 1)', 'Only (0, 1) and (1, 0)', 'All four combinations'], 3, 'Without synchronization each read may take effect before the write in front of it.'],
    ['Which statement on `volatile` is right?', ['It guarantees visibility and ordering, but not an atomic `count++`', 'Each read goes to RAM', 'It makes `count++` atomic', 'It works only if the thread also sleeps'], 0, 'Volatile reads normally come from the cache; the guarantee concerns order and visibility.'],
  ],
  cheat: ['Atomicity, visibility and ordering are three different questions.', 'The JIT may read a plain field once and keep it in a register for ever.', 'Store buffers delay a write for others; caches themselves are coherent.', 'Plain fields are not sequentially consistent: (0,0) is possible in the litmus test.', 'Data first, then a **volatile** flag: who sees the flag sees the data.', '`volatile` does not mean “main memory”, and does not make `++` atomic.', 'sleep, yield and println are no synchronization.', 'Plain `long`/`double` may tear; volatile ones may not.'],
}),
'happens-before': lesson({
  min: 25,
  learn: ['Define happens-before and data race precisely', 'List the eight edges that the JMM gives you', 'Chain edges to prove that a read sees a write', 'Use piggybacking on a volatile flag, and know its limits', 'Find the missing edge in broken code', 'Name the edges that java.util.concurrent adds'],
  met: ['Edge', 'From → to', 'Guarantee'],
  boxes: [['a', 'Thread A', 'user', 'writes'], ['edge', 'Edge', 'route', 'volatile, lock, start, join'], ['b', 'Thread B', 'gear', 'reads'], ['proof', 'Proof', 'check', 'write →hb→ read']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE CHAIN', c: ['A: data = 42', 'A: ready = true  (volatile write)', 'B: if (ready)  (volatile read)', 'B: use(data)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you prove that a thread sees 42?',
      p: ['The last lesson showed what can go wrong: hoisted reads, store buffers, swapped writes. You cannot reason about a program by keeping all these mechanisms in mind, and they differ between processors. The **Java Memory Model** offers something simpler: a relation between actions, called **happens-before**. If a write happens-before a read, the read sees it. If there is no such relation, nothing is promised.',
        'It is like a chain of receipts. To show that `B` saw what `A` wrote, you point to one link after the other: A wrote, A released, B acquired, B read. If a link is missing, the proof fails, and so will the program one day. This lesson gives the links and trains the one skill that matters: finding the missing one.'],
      c: ['key', 'If write happens-before read, the write is visible. If you cannot name the edge, assume that it is not.'], on: ['a', 'b'], f: [['a', 'edge', 'good', ''], ['edge', 'b', 'good', '']], note: 'data = 42  →hb→  ready = true  →hb→  read ready  →hb→  read data', m: ['?', 'A → B', 'visible'] },
    { tag: 'THEORY', n: 'Definition', h: 'Happens-before is a promise on visibility, not on the clock',
      p: ['We write `x hb y` if action x **happens-before** action y. It means: the effects of x are visible to y, and ordered before it. It does not mean that x was executed earlier in time. If nobody can tell the difference, the JVM may still swap the two. Conversely, a write that took place ten seconds earlier by the wall clock need not be visible if no edge connects it.',
        'The relation is **transitive**: from `a hb b` and `b hb c` follows `a hb c`. This makes long chains possible, and almost each useful proof is one. It is also a **partial** order: two actions may be unrelated. Then they are **concurrent**, and each may see the other, or not.'],
      c: ['key', 'hb means “visible and ordered”. Earlier in time is neither necessary nor enough.'], on: ['edge', 'proof'], o: { mem: { c: ['a hb b  and  b hb c   ⇒   a hb c', 'no path from x to y and none back   ⇒   concurrent', 'earlier by the clock   ⇏   hb'], hl: [0, 2] } }, note: 'JLS 17.4.5 Happens-before Order', m: ['definition', 'x → y', 'visible + ordered'] },
    { tag: 'CONCEPT', n: 'Program order', h: 'Edge 1: inside a thread, top to bottom',
      p: ['Each action in a thread happens-before every later action of the **same** thread in program order. That sounds trivial, but it is the glue in each chain: it connects `data = 42` with the volatile write on the next line, and the volatile read with the `use(data)` below.',
        'It says nothing to other threads. If A executes `x = 1; y = 1;` with plain fields, then `x = 1 hb y = 1`, but a thread B that reads both has no edge from A. So B may see `y == 1` and `x == 0` without contradiction. Program order gets its value only together with an edge that crosses from one thread to another.'],
      c: ['warn', 'Program order alone never crosses to another thread. You need at least one inter-thread edge.'], on: ['a'], bad: ['b'], o: { mem: { c: ['A: x = 1   →hb→   A: y = 1', 'B: reads y == 1', 'B: reads x == 0   (allowed!)'], hl: [2] } }, note: 'x = 1; y = 1;   // ordered for A only', m: ['program order', 'line → later line', 'own thread only'] },
    { tag: 'CONCEPT', n: 'Volatile edge', h: 'Edge 2: a volatile write to each later read of the same variable',
      p: ['A write to a volatile field happens-before every subsequent read of **that field**. “Subsequent” refers to the total order in which all volatile accesses take place; in practice: if the read returns this value or a later one, the edge exists. Together with the program order on both sides you get a chain, and the plain `data` written before the flag travels along.',
        'The effect is called **piggybacking**. One volatile write can publish a hundred plain fields. But the order of statements counts: whatever you write **after** the volatile write is not covered. And the reader must read the flag **first**, and then the data. If it reads the data first, its read does not lie behind the edge.'],
      c: ['key', 'Writer: data first, flag last. Reader: flag first, data afterwards.'], on: ['a', 'edge', 'b'], f: [['a', 'edge', 'good', 'ready = true'], ['edge', 'b', 'good', 'sees true']], o: { mem: { hl: [1, 2] } }, note: 'data = 42;  ready = true;      ‖      if (ready) use(data);', m: ['volatile', 'write → later read', 'all earlier writes'] },
    { tag: 'CONCEPT', n: 'Monitor edge', h: 'Edge 3: unlock to the next lock of the same monitor',
      p: ['Leaving a `synchronized` block happens-before every later entry into a block on the **same** object. So whoever enters sees everything the previous owner did, inside the block and before it. Mutual exclusion is the half of `synchronized` that everybody knows. Visibility is the other half, and forgotten more often.',
        'Hence the classic mistake: `set` is `synchronized`, `get` is not, “since it only reads”. The setter unlocks, but the getter never locks, so there is no edge and the getter may return old values without end. The same happens with two different lock objects. The locks in `java.util.concurrent.locks` have the same edge from `unlock()` to a later successful `lock()`.'],
      c: ['warn', 'An unsynchronized getter for a synchronized setter is a data race, also for a simple int.'], on: ['edge', 'a', 'b'], f: [['a', 'edge', 'good', 'unlock'], ['edge', 'b', 'good', 'lock']], o: { mem: { c: ['A: synchronized (m) { data = 42; }   unlock m', 'B: lock m   synchronized (m) { use(data); }', 'B without lock → no edge'], hl: [0, 1] } }, note: 'synchronized void set(int v)  needs  synchronized int get()', m: ['monitor', 'unlock → lock', 'all earlier writes'] },
    { tag: 'CONCEPT', n: 'Start and join', h: 'Edges 4 and 5: the birth and the end of a thread',
      p: ['`t.start()` happens-before every action in `t`. Whatever the starter has written before may be read by the new thread without `volatile` and without a lock. That is why passing data through the constructor or through captured variables of a lambda works. Writes **after** `start()` are not covered.',
        'In the other direction, all actions of `t` happen-before another thread returns successfully from `t.join()`, or sees `t.isAlive() == false`. So results can be put into a plain array and read after `join`. Beware of `join(1000)`: if the time ran out and the thread is still alive, there is no edge. Check `isAlive()` afterwards.'],
      c: ['key', 'Everything before start() is visible in the thread. Everything in the thread is visible after join().'], on: ['a', 'b'], f: [['a', 'b', 'good', 'start'], ['b', 'a', 'good', 'join']], o: { mem: { c: ['main: x = 1; t.start();   →   t: reads 1', 't: y = 2; ends   →   main: t.join(); reads 2', 'main: writes after start()   → not covered'], hl: [0, 1] } }, note: 'int[] result = new int[1];  t.start();  t.join();  result[0]   // safe', m: ['start, join', 'starter → t → joiner', 'no volatile needed'] },
    { tag: 'CONCEPT', n: 'Smaller edges', h: 'Interrupt, default values, and the end of a constructor',
      p: ['Three more edges are in the JLS. The call `t.interrupt()` happens-before `t` notices it, through `InterruptedException` or `isInterrupted()`. The writing of **default values** happens-before the first action of any thread: you may see `0` or `null`, but never garbage from the memory of earlier objects, unlike in C. And the end of a constructor happens-before the start of the object’s finalizer.',
        'A special rule applies to **`final` fields**. It is not an ordinary edge, but it has a similar effect: whoever gets a reference to a properly constructed object sees its final fields completely, even if the reference came through a data race. The next lesson is devoted to it.'],
      c: ['tip', 'Even with a race, Java never shows you random memory: you see the default or a value that some thread wrote.'], on: ['edge'], o: { mem: { c: ['t.interrupt()      →  t sees the interrupt', 'default 0 / null   →  first action of each thread', 'final fields       →  own rule, next lesson'], hl: [0, 1] } }, note: '“out-of-thin-air” values are forbidden', m: ['interrupt, defaults', '-', 'no garbage values'],
      table: [['Edge', 'From', 'To'], ['program order', 'action', 'later action, same thread'], ['volatile', 'write', 'later read of the variable'], ['monitor', 'unlock', 'later lock of the monitor'], ['start', 't.start()', 'first action in t'], ['join', 'last action in t', 'return of t.join()'], ['interrupt', 't.interrupt()', 't notices it'], ['defaults', 'default values', 'first action of each thread'], ['transitivity', 'a hb b, b hb c', 'a hb c']] },
    { tag: 'THEORY', n: 'Data race', h: 'The exact definition, and the DRF guarantee',
      p: ['Two accesses **conflict** if they touch the same variable and at least one is a write. A **data race** exists if two conflicting accesses are not ordered by happens-before. That is a property you can check in the code. The JMM then gives the central guarantee: a program **without data races** behaves as if it were sequentially consistent (“DRF-SC”). No reordering is ever visible.',
        'So there is a simple working rule: remove all data races, then think in plain interleavings. And the reverse: a data race is not the same as a **race condition**. A program that only uses `AtomicInteger` has no data race, and yet `if (n.get() > 0) n.decrementAndGet();` can go below zero, since the decision rests on an outdated value.'],
      c: ['key', 'Data race: conflicting accesses without hb. Race condition: wrong result due to timing. Each can occur without the other.'], on: ['proof'], o: { mem: { c: ['conflict + no hb   →  data race', 'no data race      →  think in interleavings', 'check-then-act on atomics  →  still a race condition'], hl: [0, 1] } }, note: 'DRF-SC: data-race-free ⇒ sequentially consistent', m: ['none', 'A ? B', 'DRF-SC'] },
    { tag: 'CASE', n: 'A proof', h: 'Walk the chain, link by link',
      p: ['Take the message board: thread A fills a plain `HashMap`, then assigns it to a volatile field `board`. Thread B reads `board` and looks up a key. Proof: (1) `map.put` hb the volatile write, by program order in A. (2) The volatile write hb the read of `board` by B. (3) This read hb `map.get` in B, by program order. By transitivity, `put hb get`. The map is seen complete.',
        'Now change one thing: A puts another entry into the map **after** the assignment. For this `put`, step 1 fails, since it comes after the volatile write. There is no path from the late `put` to the `get`, hence a data race on the inside of the map. `volatile` belongs to the **reference**, not to the content of the map.'],
      c: ['warn', 'A volatile reference publishes the state at the time of the assignment, not later changes to the object.'], on: ['a', 'edge', 'b', 'proof'], f: [['a', 'edge', 'good', '1'], ['edge', 'b', 'good', '2 + 3']], o: { mem: { c: ['1  A: map.put(k, v)  →  A: board = map', '2  A: board = map   →  B: m = board', '3  B: m = board     →  B: m.get(k)', '✗  A: map.put(…) after the assignment: no path'], hl: [0, 1, 2] } }, note: 'volatile Map<String, String> board;   // replace it, never change it', m: ['po + volatile + po', 'put → get', 'complete map'] },
    { tag: 'PROBLEM', n: 'Find the gap', h: 'Four snippets, and in each a link is missing',
      p: ['(1) `lock` is created anew: `synchronized (new Object()) { n++; }`. Nobody else ever locks this object; no edge. (2) The writer sets the flag first: `ready = true; data = 42;`. The data comes after the volatile write. (3) The reader reads early: `int d = data; if (ready) use(d);`. The read of `data` comes before the volatile read.',
        '(4) Writer and reader use **different** volatile fields: the writer sets `doneA`, the reader polls `doneB`. Each edge joins a write and a read of one and the same variable. In all four there is “some volatile” or “some synchronized” in the code. That is not the question. The question is whether an unbroken path leads from this write to this read.'],
      c: ['warn', 'The mere presence of volatile or synchronized proves nothing. Look for the unbroken path.'], bad: ['edge'], on: ['a', 'b'], o: { mem: { c: ['1  different locks', '2  data written after the flag', '3  data read before the flag', '4  different volatile variables'], hl: [0, 1, 2, 3] } }, note: 'synchronized (new Object()) { … }   // ✗ locks nobody out', m: ['missing', 'A ↛ B', 'none'] },
    { tag: 'CONCEPT', n: 'j.u.c. edges', h: 'The library gives its own edges, written in the Javadoc',
      p: ['You rarely write `volatile` yourself; the classes in `java.util.concurrent` contain the edges, and document them under “Memory consistency effects”. Putting an object into a `BlockingQueue` or `ConcurrentHashMap` happens-before another thread takes or reads it. `countDown()` happens-before the return from `await()`. `release()` happens-before a later `acquire()`.',
        'For executors: what you do before `submit` happens-before the task runs, and everything in the task happens-before `future.get()` returns. This means that you can pass an ordinary `ArrayList` through a queue, from one thread to another, without a lock, as long as the sender does not touch it any more. The queue is the receipt.'],
      c: ['key', 'Hand-over by queue, future or latch carries the edge with it. After the hand-over the sender must keep its hands off.'], on: ['a', 'edge', 'b'], f: [['a', 'edge', 'good', 'put'], ['edge', 'b', 'good', 'take']], o: { mem: { c: ['queue.put(x)     →  x = queue.take()', 'latch.countDown()  →  latch.await() returns', 'submit(task)     →  task   →  future.get()', 'map.put(k, v)    →  map.get(k) == v'], hl: [0, 2] } }, note: 'Javadoc of java.util.concurrent: “Memory Consistency Properties”', m: ['library', 'put → take', 'no own volatile'], hub: [['sys', 'producer-consumer']] },
    { tag: 'TRADE-OFF', n: 'volatile or lock', h: 'When is `volatile` enough?',
      p: ['`volatile` suffices if **both** hold: the new value does not depend on the old one, or only one thread ever writes; and the variable takes part in no rule with other variables. A stop flag, a “last heartbeat” timestamp, or a reference to an immutable configuration meet this. A counter with several writers does not, nor does a pair `min`/`max` that must fit together.',
        'For related values there is an elegant way between the two: put them into a **record** and keep a volatile reference to it. `volatile Range range = new Range(0, 10);` is replaced as a whole; a reader takes a copy of the reference and sees a consistent pair. If the new pair depends on the old, use `AtomicReference.updateAndGet`, or a lock.'],
      c: ['tip', 'Several values that belong together: one immutable record behind one volatile reference.'], on: ['edge'], o: { mem: { c: ['flag, timestamp, config reference   → volatile', 'counter, several writers            → atomic / LongAdder', 'several fields with a common rule   → record + volatile, or lock'], hl: [0, 2] } }, note: 'Range r = range;   if (x >= r.min() && x <= r.max()) …   // read the field once', m: ['volatile', '1 writer → many', 'single variable'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'The double read, and “is this thread-safe?”',
      p: ['A popular trap: `if (config != null) config.apply();` with a volatile field. Each statement is fine, but these are **two** reads, and another thread may set the field to `null` in between. Copy to a local variable first: `var c = config; if (c != null) c.apply();`. Visibility does not help against change between two reads.',
        'Faced with “Is this class thread-safe?”, proceed in an order: which fields are shared and changed? For each read, which write should it see, and which edge connects the two? Is there a step that reads and then writes? Is there a rule across several fields? Four questions, and you find the fault in nearly every interview snippet.'],
      c: ['key', 'Shared and changed? Edge for each read? Read-then-write? Rule across fields? In this order.'], on: ['proof'], bad: ['b'], o: { mem: { c: ['✗ if (config != null) config.apply();', '✓ var c = config; if (c != null) c.apply();'], hl: [1] } }, note: 'one volatile read per decision', m: ['volatile ×2', '-', 'not atomic'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Happens-before in one table',
      p: ['Find for every read of shared data the path that starts at the write: program order, an inter-thread edge, program order. With all data races removed, you may think in simple interleavings, without caches, store buffers and compilers.',
        'The next lesson applies this to objects: how to hand a complete object to other threads, why `final` is more than a matter of style, and how the double-checked lock is done properly.'],
      c: ['key', 'No path, no promise.'], on: ['a', 'edge', 'b', 'proof'], note: 'program order → inter-thread edge → program order', m: ['eight edges', 'write → read', 'DRF-SC'],
      table: [['I want to …', 'Edge'], ['publish a flag or a reference', 'volatile write → read'], ['protect a block', 'unlock → lock, same object'], ['give data to a new thread', 'start()'], ['collect a result', 'join(), future.get()'], ['hand over an object', 'queue.put → take'], ['wait for an event', 'countDown → await'], ['get by with no edge', 'final fields, immutable object (next lesson)'], ['count', 'atomic class, not volatile']] },
  ],
  code: { title: 'JAVA', name: 'Edges.java', noviz: true, local: 'it runs real threads that spin', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static int data;                       // plain, on purpose
    static volatile boolean ready;

    public static void main(String[] args) throws Exception {
        // volatile edge: everything before the write is visible after the read
        Thread reader = new Thread(() -> {
            while (!ready) Thread.onSpinWait();
            System.out.println("volatile: " + data);
        });
        reader.start();
        data = 42;
        ready = true;
        reader.join();

        // start and join edges: plain array, no volatile, no lock
        int[] box = {1};
        Thread t = new Thread(() -> box[0] = box[0] * 10 + 2);
        t.start();
        t.join();
        System.out.println("start/join: " + box[0]);

        // monitor edge: reader AND writer use the same lock
        Object lock = new Object();
        List<Integer> list = new ArrayList<>();
        Thread w = new Thread(() -> { for (int i = 0; i < 1000; i++) synchronized (lock) { list.add(i); } });
        w.start();
        int size;
        do { synchronized (lock) { size = list.size(); } } while (size < 1000);
        System.out.println("monitor: " + size);

        // queue edge: an ordinary ArrayList is handed over, then the sender lets go
        BlockingQueue<List<String>> queue = new ArrayBlockingQueue<>(1);
        Thread sender = new Thread(() -> {
            List<String> order = new ArrayList<>();
            order.add("book"); order.add("pen");
            try { queue.put(order); } catch (InterruptedException e) { }
        });
        sender.start();
        System.out.println("queue: " + queue.take());

        // future edge: the task's plain writes are visible after get()
        Map<String, Integer> stock = new HashMap<>();
        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            pool.submit(() -> { stock.put("book", 7); }).get();
            System.out.println("future: " + stock);
        }
    }
}`, out: `volatile: 42
start/join: 12
monitor: 1000
queue: [book, pen]
future: {book=7}` },
  codes: [
    { title: 'JAVA', name: 'ConsistentPair.java', noviz: true, local: 'it needs real parallelism', src: `public class Main {
    record Range(int min, int max) { }                 // always max == min + 10

    static volatile int min = 0, max = 10;             // ✗ two volatile fields, no common rule
    static volatile Range range = new Range(0, 10);    // ✓ one immutable value behind one reference

    public static void main(String[] args) throws Exception {
        Thread writer = new Thread(() -> {
            for (int i = 1; !Thread.currentThread().isInterrupted(); i++) {
                min = i; max = i + 10;                 // a reader may look in between
                range = new Range(i, i + 10);
            }
        });
        writer.start();

        int brokenFields = 0, brokenRecord = 0;
        long end = System.nanoTime() + 1_000_000_000L;
        while (System.nanoTime() < end) {
            int lo = min, hi = max;
            if (hi - lo != 10) brokenFields++;
            Range r = range;                           // one read, then only r
            if (r.max() - r.min() != 10) brokenRecord++;
        }
        writer.interrupt();
        writer.join();
        System.out.println("two volatile fields: inconsistent pairs seen = " + (brokenFields > 0));
        System.out.println("volatile record:     inconsistent pairs seen = " + (brokenRecord > 0));
    }
}`, out: `two volatile fields: inconsistent pairs seen = true
volatile record:     inconsistent pairs seen = false` },
  ],
  quiz: [
    ['Which of these creates **no** happens-before edge between two threads?', ['unlock and a later lock of the same monitor', 'Thread.sleep(1000) in the reader', 't.start() and the first action in t', 'A volatile write and a later read of this field'], 1, 'Time creates no order. The other three are rules of the JMM.'],
    ['Writer: `ready = true; data = 42;` with `volatile ready`. A reader sees `ready == true`. What may it read in `data`?', ['Only 42', 'Only 0', '0 or 42', 'It throws an exception'], 2, 'data is written after the volatile write, so it is not covered by the edge.'],
    ['What is a data race?', ['Any wrong result in a concurrent program', 'Two threads waiting for each other', 'Two locks in different order', 'Conflicting accesses that are not ordered by happens-before'], 3, 'Conflicting means: same variable, at least one write.'],
  ],
  cheat: ['hb = visible and ordered; not “earlier by the clock”.', 'Edges: program order, volatile, monitor, start, join, interrupt, defaults; and transitivity.', 'Writer: data, then flag. Reader: flag, then data.', 'Getter **and** setter need the same lock.', 'No data races ⇒ sequentially consistent (DRF-SC).', 'A race condition can occur without a data race.', 'put → take, countDown → await, submit → task → get carry their own edges.', 'volatile reference: covers the object as it was at the assignment.'],
}),
'safe-publication': lesson({
  min: 25,
  learn: ['Explain how another thread can see a half-built object', 'Use the four ways to publish an object safely', 'State what `final` fields guarantee, and what they do not', 'Avoid letting `this` escape from a constructor', 'Write double-checked locking correctly and say why `volatile` is needed', 'Choose between holder class, enum, DCL and LazyConstant'],
  met: ['Published by', 'Safe?', 'Cost of a read'],
  boxes: [['ctor', 'Constructor', 'gear', 'fills the fields'], ['ref', 'Shared reference', 'route', 'how others find it'], ['obj', 'Object on the heap', 'db', 'fields'], ['reader', 'Other thread', 'user', 'uses it']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'new Config() IN THREE STEPS', c: ['1 allocate, fields = 0 / null', '2 constructor fills the fields', '3 assign the reference'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The reference is there, but is the object finished?',
      p: ['`config = new Config("prod", 30);` looks like one step. It is three: allocate memory with all fields at `0` and `null`, run the constructor, assign the reference. If `config` is a plain field, another thread may see step 3 **before** the effects of step 2. It holds a valid reference to an object whose `name` is `null` and whose `timeout` is `0`.',
        'Handing an object to other threads is called **publication**. It is safe if everybody who sees the reference also sees the finished object. This lesson shows the safe ways, the special role of `final`, and the pattern asked for most often in interviews: lazy initialisation with double-checked locking.'],
      c: ['key', 'Publishing a reference and publishing the content of the object are two things. You need an edge, or final fields.'], on: ['ctor'], bad: ['reader'], f: [['ref', 'reader', 'bad', 'name = null']], o: { mem: { hl: [2] } }, note: 'static Config config;   config = new Config("prod", 30);   // plain field: unsafe', m: ['plain field', 'no', 'free'] },
    { tag: 'PROBLEM', n: 'Half-built', h: 'How a constructor can be overtaken',
      p: ['The JIT inlines the constructor. Then its field writes and the assignment of the reference are simply a few writes with no dependency between them, and it may reorder them. On ARM, the processor may do so as well. The reader gets the new reference, follows it, and reads fields that still hold the default values. Nothing throws an exception at this point; the failure comes later, somewhere else.',
        'The famous demonstration from *Java Concurrency in Practice* has a method `if (n != n) throw new AssertionError();`. It sounds impossible. With unsafe publication, the two reads of `n` may give different values: first the default `0`, then `42`. You will hardly ever catch it on x86. That is the trouble: it is wrong according to the JMM and silent on your machine.'],
      c: ['warn', 'Unsafe publication hits readers who did nothing wrong, with a NullPointerException in “impossible” places.'], bad: ['obj', 'reader'], on: ['ctor'], f: [['reader', 'obj', 'bad', 'timeout = 0']], o: { mem: { c: ['1 allocate', '3 assign the reference   ← moved up', '2 fill the fields        ← too late'], hl: [1, 2] } }, note: 'Config c = config;   c.name().length()   // NPE, although the constructor always sets name', m: ['plain field', 'no', 'free'] },
    { tag: 'SOLUTION', n: 'Four safe ways', h: 'Static initialiser, volatile, lock, final',
      p: ['There are four idioms. (1) Initialise in a **static initialiser**: the JVM runs it under a lock and everybody who uses the class comes after it. (2) Store the reference in a **`volatile`** field or an `AtomicReference`. (3) Store it in a field that is guarded by a **lock**, for reading too; this includes concurrent collections and queues. (4) Store it in a **`final`** field of a properly constructed object.',
        'What you need afterwards depends on the object. **Immutable** objects: any kind of publication will do. **Effectively immutable** ones (a map that nobody changes any more): safe publication suffices. **Mutable** ones: safe publication, and in addition a lock or the like for every later access.'],
      c: ['key', 'Immutable: publish as you like. Never changed again: publish safely. Changed later: publish safely and lock.'], on: ['ctor', 'ref', 'reader'], f: [['ctor', 'ref', 'good', 'edge'], ['ref', 'reader', 'good', 'complete']], o: { mem: { c: ['static final X = …', 'volatile X x', 'lock / concurrent collection / queue', 'final field in a well-built object'], hl: [0, 1, 2, 3] } }, note: 'static final Map<String, Integer> VAT = Map.of("IN", 18);', m: ['4 idioms', 'yes', '~free'],
      table: [['Object', 'Publication', 'Later access'], ['immutable (record of immutables)', 'any', 'no lock'], ['effectively immutable', 'safe', 'no lock'], ['thread-safe (ConcurrentHashMap)', 'safe', 'no lock of your own'], ['mutable', 'safe', 'lock on every access']] },
    { tag: 'THEORY', n: 'final semantics', h: 'The freeze at the end of the constructor',
      p: ['For `final` fields the JLS (17.5) has a rule of its own. At the end of the constructor there is a **freeze**. Whoever later gets a reference to the object, even through a data race, sees the final fields with their values from the constructor, **and** what was reachable through them at the freeze: the content of a final array or map, as it was then.',
        'That is why `String` is safe to share without any effort, and records likewise. The JVM implements it with a store barrier at the end of the constructor, which is free on x86 and cheap on ARM. Ordinary fields in the same object get **no** such promise. If you have five final fields and one that is not, precisely this one may be seen as `0`.'],
      c: ['key', 'final fields are visible completely, even after a racy publication. Non-final ones are not.'], v: 'Java 5', on: ['ctor', 'obj', 'reader'], f: [['ctor', 'obj', 'good', 'freeze']], o: { mem: { c: ['final String name      ✓ guaranteed', 'final List<X> items   ✓ with content as of the freeze', 'int hits              ✗ may be seen as 0'], hl: [0, 1] } }, note: 'final class Config { final String name; final int timeout; … }', m: ['final fields', 'yes', 'free'] },
    { tag: 'CONCEPT', n: 'Immutable objects', h: 'The four conditions for “immutable”',
      p: ['An object is immutable if its state cannot be changed after construction, all fields are `final`, `this` does not escape during construction, and no reference to internal **mutable** parts leaves or enters. A `record Order(String id, List<Item> items)` looks immutable and is not, if the caller keeps the `ArrayList` and goes on adding to it. The compact constructor must copy: `items = List.copyOf(items);`.',
        'Immutable objects are the simplest answer to concurrency. No lock, no visibility problem, freely shared and cached. “Changing” means creating a new object and replacing the reference, which is one atomic step. The price is a little garbage, and the generational collectors handle short-lived objects very well.'],
      c: ['tip', 'record + List.copyOf in the compact constructor: the shortest road to a truly immutable class.'], on: ['obj', 'reader'], o: { mem: { c: ['all fields final', 'no setters, nothing changes', 'this does not escape', 'mutable parts copied on the way in and out'], hl: [3] } }, note: 'record Order(String id, List<Item> items) { Order { items = List.copyOf(items); } }', m: ['any way', 'yes', 'free'] },
    { tag: 'PROBLEM', n: 'Escaping this', h: 'The constructor tells others about itself too early',
      p: ['`public Listener(EventBus bus) { bus.register(this); this.limit = 10; }`. The bus now holds a reference to an object whose constructor is still running. If another thread publishes an event at this moment, `onEvent` sees `limit == 0`. The freeze does not help, since it comes only at the **end** of the constructor. It is not enough to put `register` into the last line either: a subclass constructor runs after it.',
        'Other variants: starting a thread in the constructor, or calling an overridable method. An anonymous inner class or a lambda that uses a field also holds `this`. The remedy is a **factory method**: `static Listener create(EventBus bus) { var l = new Listener(); bus.register(l); return l; }`. First build completely, then make it known.'],
      c: ['warn', 'In a constructor never register, never start a thread, never call an overridable method.'], bad: ['ctor', 'ref'], on: ['reader'], f: [['ctor', 'ref', 'bad', 'this'], ['ref', 'reader', 'bad', 'limit = 0']], o: { mem: { c: ['constructor: bus.register(this)', 'other thread: onEvent() → limit = 0', 'constructor: limit = 10   ← too late'], hl: [0, 1] } }, note: 'new Thread(this).start();   // ✗ in a constructor', m: ['this escapes', 'no', '-'] },
    { tag: 'CASE', n: 'Lazy, naive', h: 'The lazy singleton that is created twice',
      p: ['`if (instance == null) instance = new Pool(); return instance;`. Two threads see `null`, both create a pool; one set of connections is never closed. The class has both errors at once: a race condition (check-then-act) and unsafe publication. `synchronized` on the whole method repairs both. For most programs that is already good enough: an uncontended lock costs about 20 ns.',
        'But each later call also takes the lock, although it has been needed only once. With many threads in a hot path they queue up here. So people had the idea to check first without the lock, and lock only if the instance is missing. This is **double-checked locking**, and for years nearly everybody wrote it wrongly.'],
      c: ['key', 'Start with the simplest correct version: static final, or a synchronized method. Optimise only after measuring.'], bad: ['ref'], on: ['ctor'], o: { mem: { c: ['T1: instance == null → new Pool()', 'T2: instance == null → new Pool()', 'two pools, one is lost'], hl: [2] } }, note: 'static synchronized Pool get() { if (instance == null) instance = new Pool(); return instance; }', m: ['lock', 'yes', '~20 ns, contended µs'], hub: [['sys', 'concurrency-primitives']] },
    { tag: 'CONCEPT', n: 'Double-checked', h: 'Double-checked locking, with `volatile` and a local variable',
      p: ['Correct since Java 5: the field is `volatile`. Read it once into a local variable. If it is not `null`, return it, without a lock. Otherwise enter `synchronized`, read **again**, as another thread may have been faster, and only then create. The second check prevents two instances, the first saves the lock.',
        'Why is `volatile` needed, although the creation is inside a lock? Because the **first** check is outside of it. This reader takes no lock and so has no edge to the creator. Without `volatile` it may see the reference and an unfinished object: exactly the overtaken constructor from step 2. The local variable is no matter of correctness here, but saves a second volatile read.'],
      c: ['key', 'Without volatile the unlocked first check may return an unfinished object. That is THE interview answer.'], on: ['ref', 'obj', 'reader'], f: [['ref', 'reader', 'good', 'volatile read']], o: { mem: { c: ['1st check: without lock, needs volatile', 'lock', '2nd check: somebody may have been faster', 'create, assign, unlock'], hl: [0, 2] } }, note: 'Pool p = instance; if (p == null) synchronized (LOCK) { p = instance; if (p == null) instance = p = new Pool(); } return p;', m: ['volatile + lock', 'yes', '~1 ns'] },
    { tag: 'SOLUTION', n: 'Holder class', h: 'Let the class loader do it: the holder idiom',
      p: ['`private static class Holder { static final Pool INSTANCE = new Pool(); }` and `static Pool get() { return Holder.INSTANCE; }`. The JVM initialises a class on its first use, exactly once, under an internal lock. So `Holder` is loaded only when somebody calls `get()`: lazy, thread-safe, without `volatile` and without a lock of your own. After that the JIT treats the constant as fixed.',
        'It works for **static** singletons only, not for a lazy field per object. And if the constructor throws, the first caller gets `ExceptionInInitializerError` and each later one `NoClassDefFoundError`; there is no second attempt. If creation may fail temporarily, such as a connection, use the double-checked version. An **enum** with one constant is the alternative that also resists serialization and reflection.'],
      c: ['tip', 'Static and lazy: holder class. Static and cheap: simply static final. Per object: DCL.'], on: ['ctor', 'ref', 'reader'], o: { mem: { c: ['get() → first use of Holder', 'JVM: initialise the class once, under a lock', 'later calls: a plain constant'], hl: [1] } }, note: 'private static class Holder { static final Pool INSTANCE = new Pool(); }', m: ['class init', 'yes', 'free'] },
    { tag: 'CONCEPT', n: 'Benign race', h: '`String.hashCode`: a race that does no harm',
      p: ['`String` computes its hash on the first call and stores it in a field that is neither `final` nor `volatile`. Two threads may compute it at the same time. It does no harm: both get the same result, and an `int` is written in one piece. This idiom, **racy single-check**, needs three conditions: the computation always yields the same value, writing is atomic (no plain `long`), and the method reads the field only **once** into a local variable.',
        'Why only once? `if (hash != 0) return hash;` contains two reads, and the JMM allows the second to give `0` again. The JDK code therefore works with a local `h`. The lesson for you: such tricks are right only with a full proof. In business code, use a lock or `volatile`.'],
      c: ['warn', 'A benign race needs a proof: idempotent, atomic write, one single read. Otherwise it is simply a race.'], on: ['obj'], bad: ['ref'], o: { mem: { c: ['int h = hash;                 // one read', 'if (h == 0) hash = h = compute();', 'return h;                     // never “return hash”'], hl: [0, 2] } }, note: 'private int hash;   // default 0, plain on purpose', m: ['plain field', 'only with proof', 'free'] },
    { tag: 'VERSION', n: 'LazyConstant', h: 'Lazy constants: the JDK takes over (preview)',
      p: ['Java 25 brought `StableValue` as a preview, since Java 26 it is called **`LazyConstant`**: `static final LazyConstant<Pool> POOL = LazyConstant.of(Pool::new);` and `POOL.get()`. The function runs at most once, also under competition, and afterwards the JIT may treat the content as a real constant. Unlike the holder class, it works for instance fields too, and for lists with `List.ofLazy(size, i -> …)`.',
        'In Java 27 it is in its third preview (JEP 531) and needs `--enable-preview`. The API is still moving: `isInitialized()` exists in 26 and is gone in 27. If the function throws, 26 tries again on the next `get()`, whereas 27 remembers the failure and answers with `NoSuchElementException` from then on. So know it, mention it in the interview, and stay with holder class and DCL in production until it is final.'],
      c: ['tip', 'LazyConstant = DCL without writing DCL, and with constant folding. Still a preview in Java 27.'], v: 'Java 25–27 preview', on: ['ref', 'reader'], o: { mem: { c: ['25: StableValue (JEP 502)', '26: LazyConstant (JEP 526)', '27: LazyConstant, 3rd preview (JEP 531)'], hl: [2] } }, note: 'private final LazyConstant<Logger> log = LazyConstant.of(() -> Logger.create("orders"));', m: ['LazyConstant', 'yes', 'like a constant'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Five ways to a single lazy object',
      p: ['First ask whether it has to be lazy at all. A class is loaded on first use anyway, so `static final` is already lazy in most cases. It becomes a problem only if the class has other static methods that are used without the expensive object. And in a Spring application the container builds singletons; you write none of this.',
        'In interviews, name the order: `static final` or enum, then the holder class, then double-checked locking with `volatile`, where an instance field or a retry after a failure is required. Whoever begins with DCL and forgets `volatile` has lost; whoever names the holder class and gives a reason is ahead.'],
      c: ['key', 'static final → holder → DCL with volatile. Take the first one that satisfies the requirement.'], on: ['ctor', 'ref'], o: { mem: { c: ['cheap or always needed    → static final / enum', 'expensive, static, lazy   → holder class', 'per object, or retry      → DCL + volatile'], hl: [0, 1, 2] } }, note: 'enum Registry { INSTANCE; … }', m: ['compare', 'yes', '-'],
      table: [['Variant', 'Lazy', 'Per object', 'Retry after failure', 'Read'], ['static final', 'with the class', 'no', 'no', 'constant'], ['enum', 'with the class', 'no', 'no', 'constant'], ['synchronized method', 'yes', 'yes', 'yes', 'lock'], ['holder class', 'yes', 'no', 'no', 'constant'], ['DCL + volatile', 'yes', 'yes', 'yes', 'volatile read'], ['LazyConstant (preview)', 'yes', 'yes', 'not since 27', 'constant']] },
    { tag: 'INTERVIEW', n: 'Reflection', h: 'Can a `final` field change after all?',
      p: ['Yes, through deep reflection: `field.setAccessible(true); field.set(obj, value)` works for instance fields, and libraries for serialization and injection use it. But the guarantees are then gone; the JIT may have folded the old value into the code. Java 26 (JEP 500) therefore warns when a final field is changed in this way, and a later version will forbid it unless allowed on the command line. Fields of records and `static final` fields already cannot be changed so.',
        'This matters in practice for tests and frameworks that inject into final fields. Use constructor injection: it is the reason why Spring recommends it. The bean has `final` fields, is complete after the constructor, and safely published. Field injection with `@Autowired` offers none of this.'],
      c: ['key', 'Constructor injection + final fields = complete and safely visible beans.'], v: 'Java 26: warning', on: ['ctor', 'obj'], o: { mem: { c: ['final instance field: changeable by reflection, warning since 26', 'record field, static final: IllegalAccessException'], hl: [0] } }, note: '--enable-final-field-mutation=ALL-UNNAMED   // Java 26+', m: ['final', 'while nobody cheats', 'free'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Safe publication in one table',
      p: ['Build the object completely, do not let `this` out, then publish it through an edge: static initialiser, `volatile`, lock, or a concurrent collection. `final` fields are the safety net that holds even if somebody publishes it wrongly.',
        'So far we have locked, or replaced whole references. The next lesson shows how to change a value **without** a lock and without losing an update: compare-and-set, the basis of all atomic classes.'],
      c: ['key', 'final by default, immutable where possible, volatile for the changing reference.'], on: ['ctor', 'ref', 'obj', 'reader'], note: 'build → publish with an edge → use', m: ['edge or final', 'yes', '~free'],
      table: [['Situation', 'Solution'], ['Configuration that is replaced', 'immutable object + volatile reference'], ['Constant for all', 'static final'], ['Lazy singleton', 'holder class or enum'], ['Lazy field per object', 'DCL: volatile, two checks'], ['Register a listener', 'factory method, never in the constructor'], ['List in a record', 'List.copyOf in the compact constructor'], ['final field', 'visible even after a racy publication'], ['plain field of a shared object', 'needs an edge']] },
  ],
  code: { title: 'JAVA', name: 'LazyInit.java', noviz: true, local: 'it starts many threads at once', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.*;

public class Main {
    static final AtomicInteger built = new AtomicInteger();

    static class Pool {                                   // expensive to create
        final String name;
        Pool(String name) {
            this.name = name;
            built.incrementAndGet();
            try { Thread.sleep(20); } catch (InterruptedException e) { }
        }
    }

    // ✗ check-then-act without protection, and unsafe publication
    static Pool naive;
    static Pool naive() { if (naive == null) naive = new Pool("naive"); return naive; }

    // ✓ double-checked locking
    static volatile Pool dcl;
    static Pool dcl() {
        Pool p = dcl;                                     // one volatile read in the normal case
        if (p == null) {
            synchronized (Main.class) {
                p = dcl;                                  // second check: somebody may have been faster
                if (p == null) dcl = p = new Pool("dcl");
            }
        }
        return p;
    }

    // ✓ the class loader guarantees “once”
    private static class Holder { static final Pool INSTANCE = new Pool("holder"); }
    static Pool holder() { return Holder.INSTANCE; }

    static void race(String label, Supplier<Pool> get) throws InterruptedException {
        built.set(0);
        Set<Pool> seen = ConcurrentHashMap.newKeySet();
        CountDownLatch go = new CountDownLatch(1);
        Thread[] ts = new Thread[16];
        for (int i = 0; i < ts.length; i++) {
            ts[i] = new Thread(() -> {
                try { go.await(); } catch (InterruptedException e) { return; }
                seen.add(get.get());
            });
            ts[i].start();
        }
        go.countDown();
        for (Thread t : ts) t.join();
        System.out.println(label + ": more than one built = " + (built.get() > 1) + ", all threads got the same = " + (seen.size() == 1));
    }

    public static void main(String[] args) throws Exception {
        race("naive ", Main::naive);
        race("dcl   ", Main::dcl);
        race("holder", Main::holder);
    }
}`, out: `naive : more than one built = true, all threads got the same = false
dcl   : more than one built = false, all threads got the same = true
holder: more than one built = false, all threads got the same = true` },
  codes: [
    { title: 'JAVA', name: 'TrulyImmutable.java', src: `import java.util.*;

public class Main {
    record Leaky(String id, List<String> items) { }                 // keeps the caller's list
    record Order(String id, List<String> items) {
        Order { items = List.copyOf(items); }                       // own, unmodifiable copy
        Order with(String item) {                                   // “change” = new object
            List<String> more = new ArrayList<>(items);
            more.add(item);
            return new Order(id, more);
        }
    }

    // ✗ this escapes: the bus calls back before the constructor is done
    static List<Runnable> bus = new ArrayList<>();
    static class Hasty {
        final int limit;
        Hasty() {
            bus.add(() -> System.out.println("callback sees limit " + limit()));
            bus.get(0).run();                                       // stands for “another thread fires now”
            limit = 10;
            bus.get(0).run();
        }
        int limit() { return limit; }
    }

    public static void main(String[] args) {
        List<String> list = new ArrayList<>(List.of("book"));
        Leaky leaky = new Leaky("A1", list);
        Order order = new Order("A1", list);
        list.add("pen");
        System.out.println("leaky: " + leaky.items());
        System.out.println("order: " + order.items());
        System.out.println("with:  " + order.with("ink").items() + ", original " + order.items());
        new Hasty();
    }
}`, out: `leaky: [book, pen]
order: [book]
with:  [book, ink], original [book]
callback sees limit 0
callback sees limit 10` },
    { title: 'JAVA', name: 'LazyConstants.java', jdk: 27, preview: true, src: `import java.util.*;

public class Main {
    static final LazyConstant<String> CONFIG = LazyConstant.of(() -> {
        System.out.println("  loading …");
        return "prod";
    });

    public static void main(String[] args) {
        System.out.println("started");
        System.out.println(CONFIG.get());
        System.out.println(CONFIG.get());              // not loaded again

        List<Integer> squares = List.ofLazy(5, i -> {  // each element on its first use
            System.out.println("  computing " + i);
            return i * i;
        });
        System.out.println(squares.get(3) + squares.get(3));
    }
}`, out: `started
  loading …
prod
prod
  computing 3
18` },
  ],
  quiz: [
    ['Why must the field be `volatile` in double-checked locking?', ['Because synchronized does not work on static fields', 'The first check runs without the lock and could otherwise see an unfinished object', 'So that two threads can create it at the same time', 'To prevent deadlocks'], 1, 'The reader of the first check has no monitor edge; volatile supplies one.'],
    ['What does a `final` field guarantee for an object that was published through a data race?', ['Nothing', 'That the reference is visible at once', 'That non-final fields are visible too', 'That readers of the object see the value from the constructor'], 3, 'The freeze at the end of the constructor covers final fields and what was reachable through them.'],
    ['Which is the best place to register an object as a listener?', ['A factory method, after the constructor has finished', 'The first line of the constructor', 'The last line of the constructor', 'The superclass constructor'], 0, 'Even in the last line, constructors of subclasses have still to run.'],
  ],
  cheat: ['`new` is three steps; other threads may see the reference before the content.', 'Publish via static init, volatile, lock/concurrent collection, or final field.', 'final fields: frozen at the end of the constructor, visible even after a race.', 'Never let `this` escape from a constructor: no register, no thread start.', 'DCL: volatile, local variable, two checks.', 'Holder class: lazy and safe without volatile, static only, no retry.', 'record + `List.copyOf` = truly immutable.', 'LazyConstant: preview in Java 27.'],
}),
'atomics-cas': lesson({
  min: 25,
  learn: ['Explain compare-and-set and write a CAS loop', 'Use `AtomicInteger`, `AtomicLong`, `AtomicBoolean` and `AtomicReference` correctly', 'Say why update functions must have no side effects', 'Recognise the ABA problem and solve it with a version', 'Choose between atomic, `LongAdder` and lock', 'Find race conditions made of atomic steps'],
  met: ['Operation', 'Attempts', 'Under contention'],
  boxes: [['t1', 'Thread 1', 'user', 'expects 41'], ['cas', 'CAS', 'lock', 'compare and set, one step'], ['mem', 'value', 'db', 'one variable'], ['t2', 'Thread 2', 'gear', 'expects 41']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CAS(expected, new)', c: ['value == expected → write new, true', 'value != expected → change nothing, false', 'loser reads again and repeats'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Count to 200,000 with two threads, without a lock',
      p: ['`count++` from two threads loses updates; `volatile` does not help, since read, add and write stay three steps. `synchronized` is right, but has a price: the loser of the race for the lock may be put to sleep by the operating system and woken again, which costs several microseconds, for an addition that takes a third of a nanosecond.',
        '`AtomicInteger.incrementAndGet()` needs no lock, and loses nothing. It rests on one special processor instruction, **compare-and-set** (CAS). The whole package `java.util.concurrent.atomic`, all locks, `ConcurrentHashMap` and every queue in `java.util.concurrent` are built on it. Whoever has understood CAS has understood the engine room.'],
      c: ['key', 'Locks are pessimistic: keep others out. CAS is optimistic: try, and repeat if somebody was faster.'], on: ['cas', 'mem'], note: 'AtomicInteger n = new AtomicInteger();   n.incrementAndGet();', m: ['incrementAndGet', '1 or more', 'no blocking'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'THEORY', n: 'CAS', h: 'Compare and set: “make it 42 if it is still 41”',
      p: ['`compareAndSet(41, 42)` does this as a single indivisible step: if the value is 41, write 42 and return `true`; otherwise change nothing and return `false`. On x86 it is the instruction `lock cmpxchg`; ARM has `cas` since v8.1. The core holds the cache line exclusively during this instruction, so nobody can get in between.',
        'Two threads that both read 41 both try CAS(41, 42). One wins. For the other, the value is now 42, its CAS fails, and it **knows** this. That is the difference to `count++`, where the second write silently destroys the first. A successful CAS has the memory effects of a volatile read **and** write, so it also gives happens-before edges.'],
      c: ['key', 'CAS never overwrites a change it did not know of. It reports failure, and you decide what to do.'], on: ['cas', 't1'], bad: ['t2'], f: [['t1', 'cas', 'good', '41 → 42 ✓'], ['t2', 'cas', 'bad', '41? no, 42']], o: { mem: { hl: [0, 1] } }, note: 'boolean won = n.compareAndSet(41, 42);', m: ['compareAndSet', '1', 'false for the loser'] },
    { tag: 'CONCEPT', n: 'CAS loop', h: 'Read, compute, try, repeat',
      p: ['Any change of one variable can be built from CAS: `int old, next; do { old = n.get(); next = f(old); } while (!n.compareAndSet(old, next)); return next;`. If somebody has changed the value in the meantime, the attempt is thrown away and starts from the new value. The computation of `next` is thus always based on the current state.',
        'You do not need to write the loop yourself: `updateAndGet(f)`, `getAndUpdate(f)` and `accumulateAndGet(x, op)` do it, since Java 8. Keeping a maximum becomes `max.accumulateAndGet(sample, Math::max)`. For plain counting use `incrementAndGet()`: on x86 it becomes a single `lock xadd`, which always succeeds and needs no loop.'],
      c: ['key', 'do { old = get(); next = f(old); } while (!compareAndSet(old, next));'], on: ['t1', 'cas', 'mem'], f: [['mem', 't1', 'good', 'get'], ['t1', 'cas', 'good', 'try']], o: { mem: { c: ['old = get()', 'next = f(old)', 'compareAndSet(old, next) ? done : again'], hl: [2] } }, note: 'n.updateAndGet(v -> Math.min(v + 10, LIMIT));', m: ['updateAndGet', '1..n', 'repeats'] },
    { tag: 'CONCEPT', n: 'The family', h: 'Which class for which purpose',
      p: ['`AtomicInteger` and `AtomicLong` for numbers such as sequence numbers and counters whose value decides something. `AtomicBoolean` for “only the first one may”: `if (started.compareAndSet(false, true)) start();`. `AtomicReference<T>` for immutable objects that are replaced. `AtomicIntegerArray`, `AtomicReferenceArray` for arrays, since a `volatile` array makes only the reference volatile, not its elements.',
        'Watch the names: `getAndIncrement()` returns the **old** value like `i++`, `incrementAndGet()` the new one like `++i`. `set()` is an ordinary volatile write and may overwrite the change of another. `AtomicInteger` does not override `equals`: two of them with the same value are not equal; compare `a.get() == b.get()`.'],
      c: ['tip', 'AtomicBoolean.compareAndSet(false, true) is the right “run once” switch; get() followed by set(true) is a race.'], on: ['mem'], o: { mem: { c: ['getAndIncrement → old value', 'incrementAndGet → new value', 'set → overwrites blindly'], hl: [2] } }, note: 'if (closed.compareAndSet(false, true)) release();   // exactly once', m: ['by purpose', '-', '-'],
      table: [['Class', 'Typical use'], ['AtomicInteger / AtomicLong', 'ids, limits, gauges'], ['AtomicBoolean', 'start or close once'], ['AtomicReference<T>', 'replace an immutable state'], ['Atomic…Array', 'one atomic per element'], ['LongAdder', 'pure statistics counter'], ['AtomicStampedReference', 'reference + version (ABA)']] },
    { tag: 'PROBLEM', n: 'Side effects', h: 'The update function may run several times',
      p: ['`balance.updateAndGet(b -> { mail.send("booked"); return b - 10; })` looks harmless. If the CAS fails twice, the function runs three times, and the customer gets three mails. The Javadoc says it clearly: the function should be **side-effect-free**, since it may be re-applied. So no I/O, no counting, no changes to other objects.',
        'Separate the two: compute the new state in the function, act afterwards. If you need to know what was there before, use `getAndUpdate`, and derive from old and new what has to be done. Keep the function short as well. The longer it runs, the more likely it is that another thread comes first, and all the work was for nothing.'],
      c: ['warn', 'Functions for updateAndGet and friends must be pure: they may be executed more than once per call.'], bad: ['t1'], on: ['cas'], f: [['cas', 't1', 'bad', 'again']], o: { mem: { c: ['attempt 1: f(41) → CAS fails', 'attempt 2: f(57) → CAS fails', 'attempt 3: f(58) → CAS succeeds   → f ran 3×'], hl: [2] } }, note: 'int before = stock.getAndUpdate(s -> s > 0 ? s - 1 : s);   if (before > 0) ship();', m: ['updateAndGet', '3', 'f runs again'] },
    { tag: 'PROBLEM', n: 'Two atomic steps', h: 'Atomic plus atomic is not atomic',
      p: ['`if (stock.get() > 0) stock.decrementAndGet();` consists of two atomic calls with a gap in between. With stock 1 and two threads, both see 1, both subtract, and the stock is -1. No data race exists, each value was up to date when it was read, and yet the result is wrong. The decision and the action must be **one** step.',
        'The repair is a CAS loop: read, check, try. If the value is 0, stop and report it. Likewise for two variables: an `AtomicInteger min` and an `AtomicInteger max` are each safe, but their common rule is not. Put both into one record behind an `AtomicReference`, or use a lock.'],
      c: ['warn', 'One atomic variable protects one variable. Rules across several steps or variables need more.'], bad: ['t1', 't2'], on: ['mem'], f: [['t1', 'mem', 'bad', '1 → 0'], ['t2', 'mem', 'bad', '0 → -1']], o: { mem: { c: ['T1: get() → 1', 'T2: get() → 1', 'both decrement → -1'], hl: [2] } }, note: 'int s; do { s = stock.get(); if (s == 0) return false; } while (!stock.compareAndSet(s, s - 1)); return true;', m: ['get + decrement', '-', 'stock -1'] },
    { tag: 'CASE', n: 'AtomicReference', h: 'A lock-free stack in ten lines',
      p: ['Treiber’s stack from 1986 keeps just a reference to the top node. `push`: read `head`, let the new node point to it, CAS(head, node). `pop`: read `head`, CAS(head, head.next). If another thread was faster, repeat. Nobody ever waits for a thread that has been interrupted in the middle, as there is no middle: the stack is either in the old or in the new state.',
        'This property is called **lock-free**: at least one thread always makes progress. It does not say that each one does; a single thread may fail again and again. The demo has four threads pushing 4 × 10,000 elements and counts them. The same pattern holds for any immutable state: `state.updateAndGet(s -> s.with(order))` with a record.'],
      c: ['key', 'Lock-free: the system as a whole always progresses, even if a thread stops at any point.'], on: ['t1', 't2', 'cas', 'mem'], f: [['t1', 'cas', 'good', 'push'], ['t2', 'cas', 'good', 'pop']], o: { mem: { c: ['head → C → B → A', 'push(D): D.next = C;  CAS(head, C, D)', 'head → D → C → B → A'], hl: [1] } }, note: 'do { n.next = head.get(); } while (!head.compareAndSet(n.next, n));', m: ['CAS(head)', '1..n', 'lock-free'] },
    { tag: 'PROBLEM', n: 'ABA', h: 'The value is the same again, but the world is not',
      p: ['CAS checks whether the value **is** A, not whether it **stayed** A. Thread 1 reads A and is paused. Thread 2 changes A to B and back to A. Thread 1 goes on, and its CAS succeeds although a lot has happened. For counters that is irrelevant. For structures of reused nodes it can destroy them: in a stack, `head` is the same node again, but its `next` points elsewhere by now.',
        'In Java the problem is rarer than in C++. As long as thread 1 holds a reference to a node, the garbage collector cannot release it, so its address cannot be assigned to a new object. If you create a new node for each `push`, ABA cannot happen in the stack. It is possible if you **reuse** nodes or compare business values such as balances and status.'],
      c: ['key', 'ABA: CAS sees the same value and cannot know that it was different in between.'], bad: ['t1'], on: ['t2', 'mem'], f: [['t2', 'mem', 'good', 'A → B → A'], ['t1', 'mem', 'bad', 'CAS(A) ✓ ?!']], o: { mem: { c: ['T1 reads A … paused', 'T2: A → B → A', 'T1: CAS(A, C) succeeds'], hl: [1, 2] } }, note: 'balance 100 → 0 → 100: has anything happened? CAS says no', m: ['CAS', '1', 'unnoticed change'] },
    { tag: 'SOLUTION', n: 'Versions', h: '`AtomicStampedReference`: compare the value and a counter',
      p: ['The remedy is a **version** that only grows. `AtomicStampedReference<T>` keeps a reference and an `int` stamp, and changes both in one CAS: `ref.compareAndSet(a, c, stamp, stamp + 1)`. After A → B → A the stamp is 2 higher, and the CAS of the latecomer fails. `AtomicMarkableReference` has a single bit instead of a number, used to mark nodes as deleted.',
        'The same idea appears in databases as optimistic locking: `UPDATE … WHERE id = ? AND version = 7`, and in HTTP as `ETag` with `If-Match`. A caution in Java: both classes compare with `==`. With `AtomicStampedReference<Integer>` and values above 127 the comparison fails, since boxing creates a new object each time.'],
      c: ['warn', 'AtomicReference and AtomicStampedReference compare identity (==), never equals. Beware of boxed numbers.'], on: ['cas', 'mem'], bad: ['t1'], f: [['t1', 'cas', 'bad', 'stamp 0 ≠ 2']], o: { mem: { c: ['(A, 0)  → T2 → (B, 1) → (A, 2)', 'T1: CAS(A → C, stamp 0 → 1)', 'fails: the stamp is 2'], hl: [2] } }, note: 'int[] s = new int[1];  T v = ref.get(s);  ref.compareAndSet(v, next, s[0], s[0] + 1);', m: ['stamped CAS', '1', 'change noticed'], hub: [['rest', 'optimistic-locking'], ['sql', 'mvcc']] },
    { tag: 'TRADE-OFF', n: 'Contention', h: 'When many threads fight for the same cache line',
      p: ['Without competition, an atomic increment takes about 5 ns. If eight threads hammer one `AtomicLong`, the cache line with the value travels from core to core, 50 to 100 ns at a time, and only one can work at any moment. In a measurement on an 8-thread laptop, 40 million increments took about 860 ms with `AtomicLong`, and about 100 ms with `LongAdder`.',
        'In a CAS loop, failed attempts come on top. Computing power is burnt without progress, the more so the longer the function runs. A **lock** can then be better: it puts the losers to sleep instead of having them run in circles. Rule of thumb: short change of one variable → atomic. Longer work or several variables → lock.'],
      c: ['key', 'CAS is fast because it does not block, not because it is free. Under heavy contention, spread it or use a lock.'], bad: ['mem'], on: ['t1', 't2'], f: [['t1', 'mem', 'bad', 'line'], ['t2', 'mem', 'bad', 'line']], o: { mem: { c: ['1 thread   ~5 ns per increment', '8 threads  the line moves from core to core', 'failed CAS = wasted work'], hl: [1, 2] } }, note: '8 threads × 5 million:   AtomicLong ≈ 860 ms   ·   LongAdder ≈ 100 ms', m: ['increment', 'many', 'line ping-pong'] },
    { tag: 'CONCEPT', n: 'LongAdder', h: '`LongAdder`: many small counters instead of one',
      p: ['`LongAdder` (Java 8) starts with a single `base` field. As soon as a CAS fails, it creates an array of **cells**, and each thread adds to “its” cell, chosen by a hash of the thread. Each cell lies on its own cache line. `sum()` adds up base and cells. Writing becomes cheap, and reading somewhat more expensive.',
        'The price: `sum()` is not a snapshot. While it adds, others go on counting. And there is no `incrementAndGet`, as no thread knows the total. So it is ideal for **statistics**, hits, bytes and errors, as Micrometer uses it, and unfit for ids, limits or “only the first 100”. `LongAccumulator` does the same with a function such as `Long::max`.'],
      c: ['key', 'Count often, read rarely: LongAdder. If the value itself decides something: AtomicLong.'], v: 'Java 8', on: ['t1', 't2', 'mem'], f: [['t1', 'mem', 'good', 'cell 0'], ['t2', 'mem', 'good', 'cell 1']], o: { mem: { c: ['base 12', 'cell[0] 4031', 'cell[1] 3977', 'sum() = base + cells'], hl: [3] } }, note: 'map.computeIfAbsent(word, k -> new LongAdder()).increment();', m: ['increment, sum', '1', 'own cell'],
      table: [['', 'AtomicLong', 'LongAdder'], ['Write, many threads', 'slow', 'fast'], ['Exact value on writing', 'yes', 'no'], ['Read', 'one read', 'adds up the cells'], ['Memory', '16–24 bytes', 'up to a few KB'], ['Use', 'ids, limits', 'metrics']] },
    { tag: 'THEORY', n: 'Progress', h: 'Blocking, lock-free, wait-free',
      p: ['**Blocking**: if the thread holding the lock is stopped, all others wait; this includes deadlock. **Lock-free**: some thread always makes progress, as with Treiber’s stack. **Wait-free**: each operation ends after a limited number of steps, whatever others do; `getAndIncrement` on x86 (`lock xadd`) and every `get()` are so. `ConcurrentLinkedQueue` is lock-free, `ArrayBlockingQueue` is blocking.',
        'Lock-free does not automatically mean fast. It means: no deadlock, and no standstill if a thread is paused in an unfavourable place. Writing such structures yourself is hard, and errors appear only under load. In everyday work use those of the JDK. In interviews, a counter, a “maximum so far” and a stack are fair; more is for specialists.'],
      c: ['tip', 'Use lock-free classes, do not invent them. Your own CAS loop should fit into five lines.'], on: ['cas'], o: { mem: { c: ['blocking    a stopped owner stops all', 'lock-free   somebody always progresses', 'wait-free   everybody finishes in bounded steps'], hl: [1, 2] } }, note: 'incrementAndGet on x86:  lock xadd   → wait-free', m: ['progress', '-', 'guarantee'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Four questions that come after “What is CAS?”',
      p: ['“What if it fails?” You read again and repeat, or give up; nothing has been changed. “What is ABA?” The same value after an interim change; solved by a stamp. “AtomicInteger or synchronized?” One variable and a short computation: atomic. Several variables that belong together: lock. “Why is LongAdder faster?” Because each thread writes to its own cache line.',
        'A favourite exercise is the **rate limiter** or the “at most N” counter: `int c; do { c = n.get(); if (c >= max) return false; } while (!n.compareAndSet(c, c + 1)); return true;`. Say aloud why `incrementAndGet() <= max` without taking back is wrong: the counter goes on growing for the rejected ones.'],
      c: ['key', 'On a failed CAS nothing has been changed. Always begin again with a fresh read.'], on: ['cas', 't1'], o: { mem: { c: ['fails?      → read again or give up', 'ABA?        → stamp', 'vs lock?    → one variable or several', 'LongAdder?  → own cache line per thread'], hl: [0, 1, 2, 3] } }, note: 'boolean tryAcquire() { … if (c >= max) return false; … CAS(c, c + 1) … }', m: ['CAS', '1..n', '-'], hub: [['sys', 'lld-rate-limiter']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Atomics in one table',
      p: ['CAS changes a variable only if it still has the expected value, and reports whether it worked. The atomic classes wrap this in convenient methods, with pure functions. They protect one variable at a time. For statistics there is `LongAdder`, for reused values a stamp.',
        'The last lesson of the module goes one level deeper: `VarHandle`, with which the atomic classes themselves are built today, weaker access modes, and false sharing, the reason why two independent counters can slow each other down.'],
      c: ['key', 'One variable, short and pure: atomic. Otherwise: lock.'], on: ['t1', 'cas', 'mem', 't2'], note: 'compareAndSet · updateAndGet · accumulateAndGet · LongAdder', m: ['CAS', '1..n', '-'],
      table: [['Task', 'Tool'], ['Sequence number', 'AtomicLong.incrementAndGet'], ['Maximum so far', 'accumulateAndGet(x, Math::max)'], ['Exactly once', 'AtomicBoolean.compareAndSet(false, true)'], ['At most N', 'CAS loop with a check'], ['Replace immutable state', 'AtomicReference.updateAndGet'], ['Request counter', 'LongAdder'], ['Value may return (ABA)', 'AtomicStampedReference'], ['Several variables, longer work', 'lock']] },
  ],
  code: { title: 'JAVA', name: 'Atomics.java', noviz: true, local: 'it needs real parallelism', src: `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    static int plain;
    static volatile int vol;

    // run the same task in n threads and wait for all
    static void parallel(int n, Runnable task) throws InterruptedException {
        Thread[] ts = new Thread[n];
        for (int i = 0; i < n; i++) (ts[i] = new Thread(task)).start();
        for (Thread t : ts) t.join();
    }

    // sells only while there is stock: check and change are ONE step
    static boolean sell(AtomicInteger stock) {
        int s;
        do {
            s = stock.get();
            if (s == 0) return false;
        } while (!stock.compareAndSet(s, s - 1));
        return true;
    }

    // Treiber stack: lock-free, based on one reference
    record Node<T>(T value, Node<T> next) { }
    static class LockFreeStack<T> {
        private final AtomicReference<Node<T>> head = new AtomicReference<>();
        void push(T v) { head.updateAndGet(h -> new Node<>(v, h)); }
        T pop() { Node<T> old = head.getAndUpdate(h -> h == null ? null : h.next()); return old == null ? null : old.value(); }
    }

    public static void main(String[] args) throws Exception {
        AtomicInteger atomic = new AtomicInteger();
        LongAdder adder = new LongAdder();
        parallel(4, () -> { for (int i = 0; i < 200_000; i++) { plain++; vol++; atomic.incrementAndGet(); adder.increment(); } });
        System.out.println("plain lost updates:    " + (plain < 800_000));
        System.out.println("volatile lost updates: " + (vol < 800_000));
        System.out.println("atomic: " + atomic + ", adder: " + adder.sum());

        AtomicInteger stock = new AtomicInteger(100), sold = new AtomicInteger();
        parallel(8, () -> { for (int i = 0; i < 50; i++) if (sell(stock)) sold.incrementAndGet(); });
        System.out.println("stock " + stock + ", sold " + sold);

        AtomicLong max = new AtomicLong(Long.MIN_VALUE);
        parallel(4, () -> { for (int i = 0; i < 10_000; i++) max.accumulateAndGet(i % 9973, Math::max); });
        System.out.println("max " + max);

        LockFreeStack<Integer> stack = new LockFreeStack<>();
        parallel(4, () -> { for (int i = 0; i < 10_000; i++) stack.push(i); });
        int n = 0;
        while (stack.pop() != null) n++;
        System.out.println("stack held " + n);
    }
}`, out: `plain lost updates:    true
volatile lost updates: true
atomic: 800000, adder: 800000
stock 0, sold 100
max 9972
stack held 40000` },
  codes: [
    { title: 'JAVA', name: 'Aba.java', src: `import java.util.concurrent.atomic.*;

public class Main {
    public static void main(String[] args) {
        // the three moves of two threads, written one after the other
        AtomicReference<String> plain = new AtomicReference<>("A");
        String seen = plain.get();                    // T1 reads A and is paused
        plain.set("B"); plain.set("A");               // T2: A -> B -> A
        System.out.println("plain CAS:   " + plain.compareAndSet(seen, "C"));

        AtomicStampedReference<String> stamped = new AtomicStampedReference<>("A", 0);
        int[] stamp = new int[1];
        String s = stamped.get(stamp);                // T1 reads A with stamp 0
        stamped.compareAndSet("A", "B", 0, 1);
        stamped.compareAndSet("B", "A", 1, 2);        // T2: the stamp only grows
        System.out.println("stamped CAS: " + stamped.compareAndSet(s, "C", stamp[0], stamp[0] + 1) + ", stamp is " + stamped.getStamp());

        // a failed attempt runs the function again
        AtomicInteger n = new AtomicInteger(1), calls = new AtomicInteger();
        int result = n.updateAndGet(v -> {
            if (calls.incrementAndGet() == 1) n.set(50);   // “another thread” is faster, once
            return v * 2;
        });
        System.out.println("result " + result + " after " + calls + " calls of the function");

        // identity, not equals
        AtomicReference<String> ref = new AtomicReference<>(new String("x"));
        System.out.println("equal but not identical: " + ref.compareAndSet("x", "y"));

        // old or new value?
        AtomicInteger i = new AtomicInteger(5);
        System.out.println(i.getAndIncrement() + " " + i.incrementAndGet() + " " + i.getAndAdd(10) + " " + i);
    }
}`, out: `plain CAS:   true
stamped CAS: false, stamp is 2
result 100 after 2 calls of the function
equal but not identical: false
5 7 7 17` },
  ],
  quiz: [
    ['What happens if `compareAndSet(expected, next)` finds another value than expected?', ['It waits', 'It writes anyway', 'It throws an exception', 'It changes nothing and returns false'], 3, 'The caller decides: read again and repeat, or give up.'],
    ['Why must the function in `updateAndGet` have no side effects?', ['Because lambdas cannot have any', 'It may run several times if the CAS fails', 'It runs in another thread', 'It runs while a lock is held'], 1, 'Each failed attempt discards the result and calls the function again.'],
    ['Many threads count requests, and once a minute the total is read. What fits best?', ['LongAdder', 'volatile long', 'AtomicStampedReference', 'A synchronized block around a HashMap'], 0, 'Writing goes to separate cells, and the sum is needed only rarely.'],
  ],
  cheat: ['CAS: write only if the value is still the expected one, in one step.', 'Loop: read, compute, compareAndSet, repeat.', 'Functions for updateAndGet must be pure: they may run repeatedly.', '`get()` then `decrementAndGet()` is a race: check inside the loop.', 'getAnd… returns old, …AndGet returns new.', 'ABA: same value, changed in between → AtomicStampedReference.', 'AtomicReference compares with `==`.', 'LongAdder for statistics, AtomicLong if the value decides something.'],
}),
'varhandles-false-sharing': lesson({
  min: 24,
  learn: ['Create a `VarHandle` for a field and for array elements', 'Explain the access modes plain, opaque, acquire/release and volatile', 'Decide when a weaker mode is justified', 'Replace `sun.misc.Unsafe` and field updaters', 'Explain false sharing and recognise it in a benchmark', 'Separate hot fields by padding, cells or `@Contended`'],
  met: ['Mode', 'Order', 'Cost'],
  boxes: [['t1', 'Core 1', 'chip', 'writes a'], ['vh', 'VarHandle', 'key', 'typed access to a variable'], ['line', 'Cache line', 'grid', '64 bytes'], ['t2', 'Core 2', 'chip', 'writes b']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ACCESS MODES, WEAK → STRONG', c: ['plain', 'opaque', 'acquire / release', 'volatile'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two threads, two separate counters, and yet four times slower',
      p: ['Thread 1 increments element 8 of an `AtomicLongArray`, thread 2 element 9. They share no data; nobody waits for anybody. The run takes 560 ms. Now thread 2 uses element 40 instead: 120 ms. Nothing in the Java code explains the difference. The cause is the **cache line**: elements 8 and 9 lie on the same one.',
        'This lesson has two topics that belong to the toolbox of library authors. First `VarHandle`, the official way to atomic operations on ordinary fields, with control over how strict the order must be. Second, false sharing. You will seldom need either in business code, but you meet both when reading JDK sources, in profiling, and in interviews for senior roles.'],
      c: ['key', 'Independent in Java does not mean independent in hardware. The unit of sharing is the cache line.'], on: ['t1', 't2'], bad: ['line'], f: [['t1', 'line', 'bad', '[8]'], ['t2', 'line', 'bad', '[9]']], note: 'a.incrementAndGet(8)   ‖   a.incrementAndGet(9)', m: ['volatile', 'full', '4–5× slower'] },
    { tag: 'CONCEPT', n: 'VarHandle', h: 'A typed handle to a variable',
      p: ['An `AtomicInteger` is an object of its own: 16 bytes, a further reference, a further memory access. With ten million nodes that hurts. A **`VarHandle`** (Java 9, JEP 193) gives the same operations on an ordinary field: `COUNT.getAndAdd(this, 1)`. The handle exists once as a `static final` constant; the field stays a plain `int` in the object.',
        'You get it by `MethodHandles.lookup().findVarHandle(Node.class, "count", int.class)`, in a static initialiser. The `lookup` carries the access rights of the calling class, so private fields are no problem within it. The first argument of every operation is the object that holds the field. For elements of an array there is `MethodHandles.arrayElementVarHandle(int[].class)`.'],
      c: ['key', 'One static final VarHandle per field, any number of objects. No wrapper object per value.'], v: 'Java 9', on: ['vh'], o: { mem: { c: ['AtomicInteger: node → object → value', 'VarHandle: node.count directly', 'static final VarHandle COUNT'], hl: [1] } }, note: 'COUNT = MethodHandles.lookup().findVarHandle(Node.class, "count", int.class);', m: ['all modes', 'selectable', 'like a field'] },
    { tag: 'CONCEPT', n: 'Operations', h: 'The same verbs as the atomic classes, plus modes',
      p: ['There are about thirty methods in five groups. Reading and writing: `get`, `set`, `getVolatile`, `setVolatile`, `getAcquire`, `setRelease`, `getOpaque`, `setOpaque`. CAS: `compareAndSet`, `compareAndExchange` (returns the value found) and the `weak…` variants, which may fail without reason. Arithmetic: `getAndAdd`. Bitwise: `getAndBitwiseOr` and others. Replacing: `getAndSet`.',
        'Declare the field `volatile` as well: then ordinary reads are safe, and the handle adds only the CAS. `AtomicInteger` itself offers the modes too since Java 9, for instance `n.getAcquire()` or `n.setPlain(0)`. `lazySet`, known from Java 6, is the same as `setRelease`.'],
      c: ['tip', 'Field volatile, read it normally, and use the handle only for CAS and add. That covers 95 % of the cases.'], on: ['vh'], o: { mem: { c: ['get / set …', 'compareAndSet, compareAndExchange', 'getAndAdd, getAndBitwiseOr, getAndSet'], hl: [1] } }, note: 'if (STATE.compareAndSet(this, NEW, RUNNING)) start();', m: ['CAS = volatile', 'full', '~5 ns+'] },
    { tag: 'PROBLEM', n: 'Exact types', h: 'Signature polymorphism: a `long` where an `int` belongs',
      p: ['The methods of `VarHandle` are declared with `Object...`, but compiled specially: the compiler takes over the exact types of the call. `COUNT.set(node, 5L)` for an `int` field compiles, and fails at runtime with `WrongMethodTypeException`. The same for the return value: `int old = (int) COUNT.getAndAdd(node, 1);` needs the cast.',
        'So errors that the compiler finds with atomic classes appear only at runtime here. Hide the handle as a `private` detail in a small class with ordinary methods, and test each of them once. Declare it `static final` in any case: only then does the JIT treat it as a constant and generate the bare processor instruction; a handle in an instance field is many times slower.'],
      c: ['warn', 'Wrong argument types compile and throw WrongMethodTypeException at runtime. Cast results explicitly.'], bad: ['vh'], o: { mem: { c: ['COUNT.set(node, 5)    ✓', 'COUNT.set(node, 5L)   ✗ WrongMethodTypeException', '(int) COUNT.getAndAdd(node, 1)'], hl: [1, 2] } }, note: 'private static final VarHandle COUNT;   // final, or the JIT cannot inline it', m: ['-', '-', 'slow if not final'] },
    { tag: 'THEORY', n: 'Four modes', h: 'Plain, opaque, acquire/release, volatile',
      p: ['**Plain**: an ordinary access, no promise to others. **Opaque**: the access really takes place, and changes of this one variable are eventually seen, in a consistent order; nothing is said about other variables. **Acquire/release**: in addition, everything before the release write is visible after the acquire read that sees it. **Volatile**: in addition, all volatile accesses have one common total order.',
        'For the pattern “fill data, set flag”, release and acquire are sufficient. What is missing compared with volatile shows in the litmus test from lesson 1: `x = 1; r1 = y` against `y = 1; r2 = x`. With release/acquire `0, 0` is still allowed, with volatile not. Dekker-style algorithms, “I raise my flag and look at yours”, therefore need volatile.'],
      c: ['key', 'Release/acquire suffices for handing over. Only volatile forbids “write, then read another variable” being swapped.'], on: ['vh'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'READY.setRelease(this, true);      (boolean) READY.getAcquire(this)', m: ['4 levels', 'rising', 'rising'],
      table: [['Mode', 'Others see it', 'Orders other variables', 'One total order'], ['plain', 'not guaranteed', 'no', 'no'], ['opaque', 'eventually', 'no', 'no'], ['acquire / release', 'yes', 'yes, pairwise', 'no'], ['volatile', 'yes', 'yes', 'yes']] },
    { tag: 'TRADE-OFF', n: 'Does it pay?', h: 'What a weaker mode saves, and what it costs',
      p: ['On x86 a volatile read is a normal load, so `getAcquire` saves nothing. Saving is possible on writing: `setRelease` is a normal store, `setVolatile` needs a fence, some 5 to 20 ns. With ARMv8 the differences are smaller than they used to be, because it has instructions of its own for acquire and release. The gain appears only with many millions of writes per second.',
        'The price is the proof. With volatile and no data race you may think in simple interleavings; with weaker modes you may not. The rule of Doug Lea, the author of `java.util.concurrent`: first make it right with volatile or a lock; then measure; and weaken only where a measurement shows gain and you can write down why it is still correct. The JDK queues do this, with comments of fifty lines.'],
      c: ['warn', 'Weaker modes save nanoseconds and cost certainty. Without a benchmark and a written proof: volatile.'], on: ['vh'], o: { mem: { c: ['x86 read:  volatile = acquire = plain load', 'x86 write: release = store,  volatile = store + fence', 'reasoning: no longer plain interleavings'], hl: [1, 2] } }, note: 'lazySet(x)  ==  setRelease(x)', m: ['release', 'pairwise', '-5–20 ns per write'] },
    { tag: 'CASE', n: 'In the JDK', h: 'Where you meet VarHandles',
      p: ['Open `AbstractQueuedSynchronizer`, `ConcurrentLinkedQueue`, `FutureTask` or `CompletableFuture`: each has a few static handles or their internal equivalent. `FutureTask` stores its result in a plain field and publishes it with a release write of the state. This is the piggybacking of the second lesson, now in a precise form.',
        'Further uses: views of a `byte[]`. `MethodHandles.byteArrayViewVarHandle(int[].class, ByteOrder.BIG_ENDIAN)` reads and writes an `int` at any byte position, handy for binary protocols and faster than shifting by hand. And the Foreign Memory API, final in Java 22, uses VarHandles to access fields of C structs.'],
      c: ['tip', 'For binary formats: byteArrayViewVarHandle replaces shift-and-mask code.'], on: ['vh'], o: { mem: { c: ['FutureTask, AQS, ConcurrentLinkedQueue', 'byteArrayViewVarHandle: int in a byte[]', 'MemoryLayout.varHandle(): fields of a C struct'], hl: [1] } }, note: 'INT_BE.set(bytes, 4, 258);   // bytes[4..7] = 0, 0, 1, 2', m: ['release', 'pairwise', '-'] },
    { tag: 'VERSION', n: 'Unsafe', h: 'Goodbye to `sun.misc.Unsafe`',
      p: ['Before Java 9, libraries such as Netty, Guava and Cassandra used `sun.misc.Unsafe` for this: undocumented, without checks, and a wrong offset crashes the JVM. VarHandle and the Foreign Memory API replace it. The memory methods of `Unsafe` are deprecated for removal since Java 23 (JEP 471); since 24 the JVM prints a warning on the first use (JEP 498). On JDK 27 this is still a warning, not an error.',
        'In practice you see “A terminally deprecated method in sun.misc.Unsafe has been called” in the log after an upgrade, followed by the class that called it. The remedy is nearly always a newer version of that library. `AtomicIntegerFieldUpdater`, the old official way, still works, but is clumsier and slower to create than a VarHandle.'],
      c: ['tip', 'An Unsafe warning after a JDK upgrade names the calling class: update that library.'], v: 'Java 23–24', on: ['vh'], o: { mem: { c: ['23: deprecated for removal (JEP 471)', '24: warning at run time (JEP 498)', 'replacement: VarHandle, Foreign Memory API'], hl: [1, 2] } }, note: '--sun-misc-unsafe-memory-access=allow|warn|debug|deny', m: ['-', '-', 'update libraries'] },
    { tag: 'THEORY', n: 'Cache lines', h: 'The CPU moves 64 bytes, never 8',
      p: ['Memory travels between RAM, caches and cores in blocks, the **cache lines**: 64 bytes on x86 and on most ARM servers, 128 on Apple Silicon. That is good for arrays: whoever reads `a[0]` gets `a[1]` to `a[7]` (as `long`) for free. The coherence protocol, too, knows only whole lines: before a core writes a byte, it must own the whole line exclusively, and all other copies become invalid.',
        'Now put two independent variables on one line. Core 1 writes `a`, and the line in core 2 is invalid, although `b` has not changed at all. Core 2 wants to write `b` and has to fetch the line back, 50 to 100 ns. Then core 1 again. This is **false sharing**: the variables are not shared, their line is.'],
      c: ['key', 'False sharing: different variables, same cache line, several cores, at least one of them writes often.'], bad: ['line'], on: ['t1', 't2'], f: [['line', 't1', 'bad', 'mine!'], ['line', 't2', 'bad', 'mine!']], o: { mem: { c: ['line: [ … | a (8 B) | b (8 B) | … ]   64 bytes', 'core 1 writes a → copy in core 2 invalid', 'core 2 writes b → copy in core 1 invalid'], hl: [0, 1, 2] } }, note: 'L1 hit ~1 ns   ·   line from another core ~50–100 ns', m: ['any', '-', '×50 per access'] },
    { tag: 'PROBLEM', n: 'Where it hides', h: 'Typical places: counters per thread in one array',
      p: ['The classic: `long[] hits = new long[threads];`, each thread writes only `hits[id]`. Correct, no data race, and possibly slower than with a single thread. The same with fields that are next to each other in one object, such as `head` and `tail` of a ring buffer, or with small objects allocated one after the other, which lie side by side on the heap.',
        'You will not see it in the code or in a normal profiler; the time is attributed to an innocent `++`. Hints: the program becomes **slower** with more threads although nothing is locked, and the CPU is busy with few instructions per cycle. On Linux, `perf c2c` shows the lines that cores take from one another. JMH benchmarks with different distances prove it.'],
      c: ['warn', 'More threads, no lock, and less throughput: think of false sharing (or of true sharing of one counter).'], bad: ['line'], on: ['t1'], o: { mem: { c: ['long[] hits = new long[8];   // 64 bytes, one line', 'class Ring { volatile long head, tail; }', 'objects allocated one after the other'], hl: [0, 1] } }, note: 'hits[id]++;   // correct, and slow', m: ['any', '-', 'slower with more threads'] },
    { tag: 'SOLUTION', n: 'Remedies', h: 'Local variable, distance, or `@Contended`',
      p: ['The best remedy is to write to shared memory less: count in a **local variable** and store the sum once at the end. A local variable lies in a register; there is no line to fight for. If the counters must be visible during the work, give them **distance**: in a `long[]`, use every 16th element, 128 bytes, since the hardware prefetcher often loads lines in pairs.',
        'For fields there is padding by hand, with unused `long p1, p2, …`, but the JVM may rearrange fields; the trick with superclasses fixes the order. The JDK uses the annotation **`@Contended`** (`jdk.internal.vm.annotation`), which puts 128 bytes of empty space around a field; `LongAdder` cells and `Thread` have it. In your own code it is ignored unless you start with `-XX:-RestrictContended` and export the package.'],
      c: ['key', 'First: accumulate locally, write once. Then: LongAdder. Padding and @Contended only after measuring.'], on: ['t1', 't2', 'line'], f: [['t1', 'line', 'good', 'own line']], o: { mem: { c: ['long sum = 0; … ; hits[id] = sum;   ✓✓', 'hits[id * 16]                      ✓', '@Contended + -XX:-RestrictContended  ✓ (JDK internals)'], hl: [0] } }, note: 'for (…) local++;   hits[id] = local;   // one write instead of millions', m: ['local', '-', 'none'] },
    { tag: 'TRADE-OFF', n: 'Side effects', h: 'Why you do not pad everything',
      p: ['Padding costs memory: a counter of 8 bytes becomes 128 or 256. With eight threads that is nothing; with a million objects it is 250 MB, and as more data no longer fits into the cache, the program becomes slower as a whole. Packing data **densely** is normally the better advice. Distance is right only for a few fields that several cores write all the time.',
        'Reading is harmless. If many cores only read a line, each has its own copy in the “shared” state. So keep frequently **written** fields away from frequently **read** ones: a `volatile` configuration reference next to a hot counter is loaded anew after each increment. Separate by the pattern of use, not by the meaning.'],
      c: ['tip', 'Read-mostly together, write-hot apart. Dense data for one thread, distance between threads.'], on: ['line'], o: { mem: { c: ['only readers   → no problem', 'one writer + readers → readers are slowed down', 'several writers → ping-pong'], hl: [1, 2] } }, note: '1,000,000 objects × 256 bytes padding = 244 MB', m: ['-', '-', 'memory'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'How to talk about it without overdoing it',
      p: ['“What is false sharing?” Give the definition, the example with the array of counters, and the remedy with local variables. “How does `LongAdder` avoid it?” Cells with `@Contended`. “What is a VarHandle for?” Atomic operations on fields without wrapper objects, with selectable ordering; successor of `Unsafe` and the field updaters.',
        'Add in which order **you** would work: correct first, then measure with JMH, then optimise the one hot place. Interviewers for senior positions are less interested in the names of the modes than in whether you can tell a problem of correctness from one of performance. False sharing never makes a result wrong. A missing edge does.'],
      c: ['key', 'False sharing is a performance problem, never a correctness problem.'], on: ['vh', 'line'], o: { mem: { c: ['missing happens-before → wrong result', 'false sharing          → right result, slow'], hl: [0, 1] } }, note: 'right → measured → fast, in this order', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'VarHandles and false sharing in one table',
      p: ['A `VarHandle` is a constant through which you access a field or an array element with an explicit mode. For hand-over, release/acquire suffices; volatile is the default as long as no benchmark says otherwise. And the hardware shares whole lines, so hot written data of different threads must not be neighbours.',
        'This closes the memory model. You now know what visibility means, how to prove it, how to publish objects and how to work without locks. The next module uses all of it: the locks, synchronizers and collections of `java.util.concurrent`, where others have already done the proofs.'],
      c: ['key', 'Everyday code: volatile, atomics, LongAdder, locks. This lesson: for reading the JDK and for the last 5 %.'], on: ['t1', 'vh', 'line', 't2'], note: 'VarHandle · setRelease / getAcquire · 64 bytes · @Contended', m: ['4 modes', 'rising', '-'],
      table: [['Topic', 'Remember'], ['VarHandle', 'static final, from MethodHandles.lookup()'], ['Wrong type', 'WrongMethodTypeException at runtime'], ['setRelease / getAcquire', 'enough for “data, then flag”'], ['volatile', 'plus one total order'], ['Unsafe', 'warning since 24: update the library'], ['False sharing', 'same line, different variables, frequent writes'], ['First remedy', 'local variable, write once'], ['LongAdder', 'cells with @Contended']] },
  ],
  code: { title: 'JAVA', name: 'VarHandles.java', noviz: true, local: 'it uses real threads', src: `import java.lang.invoke.*;
import java.nio.ByteOrder;
import java.util.Arrays;

public class Main {
    // a job that may be started only once, without a wrapper object per state
    static class Job {
        static final int NEW = 0, RUNNING = 1, DONE = 2;
        private volatile int state = NEW;                     // ordinary reads are volatile
        private String result;                                // plain: published by the release write of state

        private static final VarHandle STATE;
        static {
            try {
                STATE = MethodHandles.lookup().findVarHandle(Job.class, "state", int.class);
            } catch (ReflectiveOperationException e) {
                throw new ExceptionInInitializerError(e);
            }
        }

        boolean run(String value) {
            if (!STATE.compareAndSet(this, NEW, RUNNING)) return false;
            result = value;
            STATE.setRelease(this, DONE);                     // result becomes visible together with DONE
            return true;
        }
        String await() {
            while ((int) STATE.getAcquire(this) != DONE) Thread.onSpinWait();
            return result;
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = new Job();
        int[] winners = new int[8];
        Thread[] ts = new Thread[8];
        for (int i = 0; i < 8; i++) {
            int id = i;
            ts[i] = new Thread(() -> { if (job.run("report")) winners[id] = 1; });
            ts[i].start();
        }
        System.out.println("result: " + job.await());
        for (Thread t : ts) t.join();
        System.out.println("started by exactly " + Arrays.stream(winners).sum() + " thread");

        // array elements
        VarHandle cell = MethodHandles.arrayElementVarHandle(int[].class);
        int[] a = {10, 20, 30};
        int old = (int) cell.getAndAdd(a, 1, 5);
        System.out.println(old + " -> " + a[1] + ", CAS: " + cell.compareAndSet(a, 2, 30, 31) + " " + Arrays.toString(a));

        // an int inside a byte[]
        VarHandle intBE = MethodHandles.byteArrayViewVarHandle(int[].class, ByteOrder.BIG_ENDIAN);
        byte[] packet = new byte[8];
        intBE.set(packet, 4, 258);
        System.out.println(Arrays.toString(packet) + " -> " + (int) intBE.get(packet, 4));

        // types are checked only at run time
        try { cell.set(a, 0, 5L); }
        catch (WrongMethodTypeException e) { System.out.println("long into int[]: " + e.getClass().getSimpleName()); }
    }
}`, out: `result: report
started by exactly 1 thread
20 -> 25, CAS: true [10, 25, 31]
[0, 0, 0, 0, 0, 0, 1, 2] -> 258
long into int[]: WrongMethodTypeException` },
  codes: [
    { title: 'JAVA', name: 'FalseSharing.java', noviz: true, local: 'it measures the caches of a real CPU with several cores', src: `import java.util.concurrent.atomic.*;

public class Main {
    static final int N = 5_000_000;

    // two threads, each increments only its own element
    static long race(AtomicLongArray a, int i, int j) throws InterruptedException {
        Thread p = new Thread(() -> { for (int k = 0; k < N; k++) a.incrementAndGet(i); });
        Thread q = new Thread(() -> { for (int k = 0; k < N; k++) a.incrementAndGet(j); });
        long start = System.nanoTime();
        p.start(); q.start();
        p.join(); q.join();
        return System.nanoTime() - start;
    }

    public static void main(String[] args) throws Exception {
        AtomicLongArray a = new AtomicLongArray(64);
        boolean showTimes = false;                             // set this to true on your machine
        long near = 0, far = 0;
        int rounds = 5;
        for (int r = 0; r < rounds; r++) {
            near += race(a, 8, 9);                             // 8 bytes apart: same cache line
            far  += race(a, 24, 48);                           // 192 bytes apart
        }
        for (int i : new int[]{8, 9, 24, 48}) System.out.println("element " + i + ": " + a.get(i));
        // typical on a 4-core laptop, per round: near 135 ms, far 30 ms
        if (showTimes) System.out.printf("near %d ms, far %d ms%n", near / rounds / 1_000_000, far / rounds / 1_000_000);
    }
}`, out: `element 8: 25000000
element 9: 25000000
element 24: 25000000
element 48: 25000000` },
  ],
  quiz: [
    ['What is false sharing?', ['Two threads read the same constant', 'Independent variables on one cache line are written by several cores', 'An object is published too early', 'A lock is shared by too many threads'], 1, 'The line moves between the cores, although no variable is shared.'],
    ['Which pair is the weakest that makes “fill data, then set flag” correct?', ['plain write / plain read', 'opaque write / opaque read', 'setRelease / getAcquire', 'setVolatile / getVolatile'], 2, 'Volatile works as well, but is stronger than necessary. Opaque says nothing on other variables.'],
    ['Why should a VarHandle be `static final`?', ['It is a compile error otherwise', 'It must be serializable', 'Only so can it access private fields', 'So that the JIT can treat it as a constant and inline the access'], 3, 'A non-constant handle works, but considerably slower.'],
  ],
  cheat: ['VarHandle: atomic operations on fields and array elements without wrapper objects.', '`MethodHandles.lookup().findVarHandle(C.class, "f", int.class)`, stored `static final`.', 'Modes: plain < opaque < acquire/release < volatile.', 'Release/acquire is enough for publishing; use volatile unless a benchmark says otherwise.', 'Cache line: 64 bytes (128 on Apple Silicon).', 'False sharing: right result, poor speed.', 'Remedy: count locally, write once; LongAdder; distance of 128 bytes.', '`Unsafe` memory methods: warnings since Java 24.'],
}),
};
