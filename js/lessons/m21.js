import { lesson } from '../mk.js';
export default {
'threads-basics': lesson({
  min: 22,
  learn: ['Say what a thread shares with its process and what it owns', 'Start work with `Thread`, `Runnable` and the `Thread.ofPlatform()` builder', 'Explain `start()` against `run()` without hesitation', 'Name the six thread states and what moves a thread between them', 'Handle exceptions that end a thread', 'Recognise a race condition and why testing rarely finds it'],
  met: ['Threads', 'State', 'Cost'],
  boxes: [['main', 'main thread', 'user', 'starts the others'], ['sched', 'OS scheduler', 'clock', 'decides who runs'], ['worker', 'Worker thread', 'gear', 'own stack'], ['heap', 'Heap', 'db', 'shared by all']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREADS', c: ['process: heap, classes, open files → shared', 'thread: stack, program counter → private', 'main is a thread like any other'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two customers press “Pay” at the same moment. Who does the work?',
      p: ['A Java program begins with one thread that executes `main` line by line. A web server cannot work like that: while it waits 80 ms for the database on behalf of Ana, Ben would look at a blank page. So the server runs many **threads**, each with its own position in the code. Every Spring controller method you write is called by several of them at once.',
        'This module covers the foundation below all later tools: starting threads, stopping them, protecting shared data, waiting for each other, and the ways it goes wrong. Executors and virtual threads in later modules hide much of the labour, but their failures, such as `BLOCKED` threads in a dump or a total that is slightly wrong, can only be understood from here.'],
      c: ['key', 'A thread is an independent path of execution through your code. Many threads can run the same method at once.'], on: ['main', 'worker'], f: [['main', 'worker', 'good', 'start']], o: { mem: { hl: [2] } }, note: 'Thread t = new Thread(() -> pay(order)); t.start();', m: ['1 → many', '-', '-'] },
    { tag: 'THEORY', n: 'Process vs thread', h: 'A process owns memory, its threads share it',
      p: ['A **process** is a running program with its own address space: one `java` command, one process. Another process cannot read its memory, and if it crashes, others go on. A **thread** is a path of execution inside a process. All threads of a JVM see the same heap, the same loaded classes and static fields, and the same open files and sockets.',
        'What each thread owns is small: a **stack** with the frames of its current calls, a program counter and some registers. Hence local variables are private and need no protection, while fields of shared objects do. Sharing makes communication between threads cheap, as a reference is enough, whereas processes must serialise data and send it. It is also the source of almost every bug in this module.'],
      c: ['key', 'Shared: heap, static fields, files. Private: stack, so local variables and parameters.'], on: ['heap', 'worker'], f: [['main', 'heap', 'good', ''], ['worker', 'heap', 'good', '']], o: { mem: { c: ['process: heap, classes, open files → shared', 'thread: stack, program counter → private', 'local int i → private   ·   field int i → shared'], hl: [0, 1] } }, note: 'int local = 0;   // one per thread      this.count   // one for all', m: ['many', '-', 'process: MBs'], hub: [['docker', 'processes'], ['py', 'threads-processes']] },
    { tag: 'CONCEPT', n: 'Creating threads', h: 'Runnable is the work, Thread is the worker',
      p: ['`Runnable` is a functional interface with one method, `void run()`. It describes **what** is to be done. `Thread` is the object that represents an executing thread. You hand the first to the second: `new Thread(() -> send(mail), "mailer").start()`. The alternative, `class Mailer extends Thread` with an overridden `run`, works too, but is rarely a good idea.',
        'Extending `Thread` uses up the one superclass, binds the work to a particular way of running it, and makes it hard to test. A `Runnable` can be given to a thread today, to a pool tomorrow and to a virtual thread next year, and a test simply calls `run()`. If you need a result or a checked exception, use `Callable<V>` with an executor; `Runnable` has neither.'],
      c: ['key', 'Interview answer: implement Runnable, because the task should not know who runs it.'], on: ['main', 'worker'], o: { mem: { c: ['Runnable  void run()          no result, no checked exception', 'Callable  V call() throws …    result, via an executor', 'Thread    the worker itself'], hl: [0, 2] } }, note: 'new Thread(task, "mailer").start();   // the name appears in logs and dumps', m: ['1 new', 'NEW', '-'], table: [['', 'extends Thread', 'implements Runnable'], ['Superclass', 'used up', 'free'], ['Runs in a pool', 'awkward', 'yes'], ['As a lambda', 'no', 'yes'], ['Test', 'needs a Thread object', 'call run()']] },
    { tag: 'PROBLEM', n: 'start vs run', h: '`run()` is a plain method call, only `start()` makes a thread',
      p: ['`t.start()` asks the JVM to create a new thread with its own stack; this one then calls `run()`, while `start()` returns at once. `t.run()` does nothing of the sort: it executes the body **in the calling thread**, like any other method. The program prints the right thing and nobody notices that it runs sequentially. Print `Thread.currentThread().getName()` and you see `main`.',
        'A `Thread` object can be started exactly **once**. A second `start()` throws `IllegalThreadStateException`, even if the thread ended long ago. To repeat work, create a new `Thread` with the same `Runnable`, or use a pool. The order after `start()` is open: the new thread may begin at once, or only after `main` has printed ten more lines.'],
      c: ['warn', 'Calling run() directly starts no thread. Calling start() twice throws IllegalThreadStateException.'], bad: ['main'], on: ['worker'], o: { mem: { c: ['t.run()    → runs in main, no new stack', 't.start()  → new stack, run() executes there', 't.start() again → IllegalThreadStateException'], hl: [0, 2] } }, note: 't.run();     // ✗ still in thread “main”', m: ['0 new', '-', '-'] },
    { tag: 'CONCEPT', n: 'Life cycle', h: 'Six states, and only one of them uses a CPU',
      p: ['`getState()` returns one of six values. **NEW**: created, not yet started. **RUNNABLE**: running or ready to run; Java does not distinguish the two. **BLOCKED**: waiting to enter a `synchronized` block that another thread holds. **WAITING**: waiting without limit in `join()`, `Object.wait()` or `LockSupport.park()`. **TIMED_WAITING**: the same with a limit, such as `sleep(100)`. **TERMINATED**: `run` has ended.',
        'There is no state “RUNNING”, a favourite trap. Another one: a thread that waits for data from a **socket** is shown as `RUNNABLE`, as the JVM does not know what the operating system is doing. So a dump with 200 “runnable” threads in `socketRead0` describes an idle server that waits for a slow partner, not a busy one.'],
      c: ['key', 'NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED. No RUNNING, and no way back from TERMINATED.'], on: ['sched', 'worker'], o: { mem: { c: ['NEW → start() → RUNNABLE → run() ends → TERMINATED', 'RUNNABLE ⇄ BLOCKED   (synchronized occupied)', 'RUNNABLE ⇄ WAITING / TIMED_WAITING   (wait, join, park, sleep)'], hl: [0] } }, note: 't.getState()   // for diagnosis only: the answer may be outdated at once', m: ['1', 'six values', '-'],
      table: [['State', 'Cause', 'Leaves it through'], ['NEW', 'new Thread(…)', 'start()'], ['RUNNABLE', 'start()', 'wait, lock, end'], ['BLOCKED', 'synchronized is occupied', 'the owner leaves'], ['WAITING', 'wait(), join(), park()', 'notify, end of thread, unpark, interrupt'], ['TIMED_WAITING', 'sleep(n), wait(n), join(n)', 'as above, or time is up'], ['TERMINATED', 'run() has ended', 'never']] },
    { tag: 'THEORY', n: 'Scheduling', h: 'The operating system decides who runs, and when',
      p: ['A classic Java thread, called a **platform thread**, is a thin wrapper around a thread of the operating system. With 8 cores, at most 8 of them really execute at one instant. The scheduler gives each a slice of time, a few milliseconds, then saves its registers and loads the next one. Such a **context switch** costs a few microseconds, plus time until the caches are warm again.',
        'From this follow two terms that interviewers like to separate. **Concurrency** means that several tasks are in progress and alternate, which is possible on a single core. **Parallelism** means that they really run at the same instant. For work that computes, more threads than cores bring nothing. For work that waits, hundreds of threads may be sensible, since a waiting thread needs no core.'],
      c: ['key', 'Concurrency: dealing with many things at once. Parallelism: doing many things at once.'], on: ['sched'], f: [['sched', 'worker', 'good', 'time slice'], ['sched', 'main', 'good', '']], o: { mem: { c: ['8 cores → 8 threads execute, the rest wait their turn', 'computing: threads ≈ cores', 'waiting for I/O: many more threads than cores'], hl: [1, 2] } }, note: 'Runtime.getRuntime().availableProcessors()', m: ['> cores', 'RUNNABLE', 'switch ~ µs'], hub: [['py', 'gil-deep']] },
    { tag: 'CONCEPT', n: 'No fixed order', h: 'Two threads, many possible outputs',
      p: ['If thread A prints 1 2 3 and thread B prints a b c, then `1 2 3 a b c`, `a 1 b 2 c 3` and every other mixture are correct results. Only the order **within** one thread is guaranteed. Whoever deduces from ten identical runs that “A always comes first” has measured the habits of this one machine, not a property of the program.',
        'If you need an order, you must create it. The simplest tool is `t.join()`: the caller waits until `t` has ended, and then sees everything that `t` wrote. The demo uses it before reading results. Further tools are locks, latches and futures. `Thread.sleep(100)` is **not** one of them; it makes the error rarer, and therefore harder to find.'],
      c: ['warn', 'Order between threads exists only where you create it: join, locks, latches, futures. Never sleep.'], on: ['main', 'worker'], o: { mem: { c: ['A: 1 → 2 → 3      guaranteed inside A', 'B: a → b → c      guaranteed inside B', 'A against B       anything goes'], hl: [2] } }, note: 'a.start(); b.start(); a.join(); b.join();   // now both have ended', m: ['2', '-', '-'] },
    { tag: 'PROBLEM', n: 'Race condition', h: '`count++` is three steps, not one',
      p: ['Two threads each run `count++` 100,000 times on a shared field. The result should be 200,000; you get 131,408, then 154,977. `count++` **reads** the field, **adds** one and **writes** back. If both threads read 41, both write 42, and one increment has vanished. This is a **lost update**, a form of **race condition**: the result depends on who is faster.',
        'It is so unpleasant because it passes every test. On your laptop with three requests nothing happens; under load, one order in fifty thousand has the wrong total. Any sequence “read, decide, write” on shared data is affected, also `if (!map.containsKey(k)) map.put(k, v)`. The solution is to make the steps indivisible, which the lesson on `synchronized` does.'],
      c: ['warn', 'Read-modify-write and check-then-act on shared data are races unless something makes them atomic.'], bad: ['heap'], on: ['main', 'worker'], f: [['main', 'heap', 'bad', 'write 42'], ['worker', 'heap', 'bad', 'write 42']], o: { mem: { c: ['A reads 41      B reads 41', 'A writes 42', 'B writes 42   → one increment is lost'], hl: [2] } }, note: 'count++;   // getfield, iadd, putfield', m: ['2', 'RUNNABLE', 'wrong data'], hub: [['sys', 'concurrency-primitives']] },
    { tag: 'SOLUTION', n: 'Avoid sharing', h: 'The best protection: nothing to protect',
      p: ['Before you reach for locks, ask whether the data must be shared and changeable. A race needs three things: several threads, shared data, and at least one write. Remove one of them and the problem is gone. **Do not share**: each thread computes with local variables and hands over a result at the end. **Do not change**: records and immutable objects can be read by any number of threads.',
        'The demo splits an array into four parts. Each thread sums its own part into its own slot of a result array, and `main` adds up after `join()`. No lock, no race. This is also why Spring beans, of which there is only one instance for all requests, should have no changeable fields: keep the data of one request in local variables and parameters.'],
      c: ['tip', 'Race = several threads + shared data + a write. Take away one of the three before you add a lock.'], on: ['main', 'worker', 'heap'], o: { mem: { c: ['not shared   → local variables', 'not changed  → records, List.copyOf', 'otherwise    → synchronized, atomics, concurrent collections'], hl: [0, 1] } }, note: 'long sum = 0; for (…) sum += data[i]; results[part] = sum;', m: ['4', 'RUNNABLE', 'no lock'] },
    { tag: 'CASE', n: 'Exceptions', h: 'An exception ends its thread, and nobody else notices',
      p: ['If `run()` throws, only this thread dies. `main` goes on, the JVM goes on, and a `try/catch` around `t.start()` catches nothing, since `start()` has long returned. By default the stack trace is printed to `System.err`, in a container perhaps to nowhere. A background job that dies this way at three in the morning is simply missing afterwards.',
        'Set a handler: `t.setUncaughtExceptionHandler((thread, ex) -> log.error(…))` for one thread, or `Thread.setDefaultUncaughtExceptionHandler` for all. A loop in a worker that should live on needs its own `try/catch` **inside** the loop. With an executor, `submit` puts the exception into the `Future`; if you never call `get()`, it disappears without any message.'],
      c: ['warn', 'try { t.start(); } catch … never catches what happens in run(). Use an UncaughtExceptionHandler.'], bad: ['worker'], on: ['main'], o: { mem: { c: ['worker: throws IllegalStateException → TERMINATED', 'handler gets (thread, exception)', 'main: continues, knows nothing'], hl: [0, 1] } }, note: 'Thread.setDefaultUncaughtExceptionHandler((t, e) -> log.error("{} died", t.getName(), e));', m: ['1 less', 'TERMINATED', '-'] },
    { tag: 'VERSION', n: 'Builder', h: '`Thread.ofPlatform()` and `Thread.ofVirtual()`',
      p: ['Since Java 21 there is a builder: `Thread.ofPlatform().name("worker-", 0).daemon().start(task)` creates the threads `worker-0`, `worker-1` and so on from one builder, and `factory()` turns it into a `ThreadFactory` for a pool. Set names always: `payment-poller` in a dump tells you something, `Thread-17` does not.',
        '`Thread.ofVirtual().start(task)` or, shorter, `Thread.startVirtualThread(task)` gives a **virtual thread**. The class is the same, `Thread`, and so are the rules on shared data. The JVM, however, manages it itself, and puts it aside while it waits. It is created in about a microsecond and needs a few hundred bytes instead of a whole OS thread. A later lesson is devoted to it.'],
      c: ['tip', 'Virtual threads change how many threads you can afford, not what is thread-safe.'], on: ['main', 'worker'], o: { mem: { c: ['ofPlatform()  one OS thread each, thousands', 'ofVirtual()   managed by the JVM, hundreds of thousands', 'both          same heap, same races'], hl: [1, 2] } }, note: 'Thread t = Thread.ofPlatform().name("payment-poller").daemon().start(this::poll);', m: ['many', '-', 'virtual: ~1 µs'], v: 'Java 21' },
    { tag: 'TRADE-OFF', n: 'What threads cost', h: 'Why you do not write `new Thread` for every task',
      p: ['A platform thread takes 50 to 100 µs to create, reserves up to 1 MB of address space for its stack (`-Xss` changes it; memory is only really used as the stack grows) and occupies an entry in the scheduler. With a few dozen that is irrelevant. With a thread per request under load you reach `OutOfMemoryError: unable to create native thread`, and the whole process suffers.',
        'An unlimited number is the real mistake, not the thread as such. A **thread pool** reuses a fixed number of platform threads and lets further tasks queue; for tasks that mostly wait, use one virtual thread per task. In application code you will seldom write `new Thread` yourself. It remains useful for one long-running helper, for tests and for understanding.'],
      c: ['key', 'Short tasks: an executor. Much waiting: virtual threads. new Thread: rarely, for one long-lived helper.'], on: ['worker'], bad: ['sched'], o: { mem: { c: ['new Thread per task   ~50–100 µs + stack, no upper limit', 'fixed pool            limited, tasks queue', 'virtual thread per task   for waiting work'], hl: [0] } }, note: 'OutOfMemoryError: unable to create native thread', m: ['limited!', '-', 'stack ≤ 1 MB'], hub: [['sys', 'lld-thread-pool']] },
    { tag: 'INTERVIEW', n: 'End of the JVM', h: 'When does a Java program end?',
      p: ['Not when `main` returns. The JVM ends when the last **non-daemon** thread has ended, or at `System.exit()`. If `main` starts a thread with an endless loop and returns, the process stays alive, sometimes to the surprise of the one who started it. A thread marked with `setDaemon(true)` before `start()` does not count; it is cut off without `finally` when the others are done.',
        'A typical chain of questions goes: “What is the difference between process and thread?”, “What happens if you call `run()`?”, “Can you start a thread twice?”, “What states are there?”, “What does this print?”. For the last one, look first for whether the order is fixed at all. “It is not determined; 1 and 2 may appear in either order” is often the correct answer.'],
      c: ['key', 'The JVM lives until the last non-daemon thread ends. main is only the first of them.'], on: ['main', 'worker'], o: { mem: { c: ['main returns → main thread TERMINATED', 'worker (non-daemon) still running → JVM lives', 'only daemons left → JVM exits, no finally'], hl: [1, 2] } }, note: 't.setDaemon(true);   // before start()', m: ['last one counts', 'TERMINATED', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Threads in one table',
      p: ['Threads of one process share the heap and own their stack. `Runnable` describes the work, `start()` creates the thread, and the order between threads is open until you create one. Shared data that is changed needs protection; data that is not shared or not changed needs none.',
        'The next lesson looks at the controls: waiting with `join`, pausing with `sleep`, and above all stopping a thread politely with `interrupt`, the mechanism that most Java developers use wrongly.'],
      c: ['key', 'start() once, join() to wait, names always, no shared mutable data without protection.'], on: ['main', 'sched', 'worker', 'heap'], note: 'Thread · Runnable · start() · join() · getState()', m: ['many', 'six states', '-'],
      table: [['Question', 'Answer'], ['Shared between threads', 'heap, static fields, files'], ['Private to a thread', 'stack: locals, parameters'], ['run() instead of start()', 'no new thread'], ['start() twice', 'IllegalThreadStateException'], ['Waiting for synchronized', 'BLOCKED'], ['Waiting in join() or wait()', 'WAITING'], ['Waiting for a socket', 'shown as RUNNABLE'], ['Exception in run()', 'ends only this thread'], ['JVM ends', 'after the last non-daemon thread']] },
  ],
  code: { title: 'JAVA', name: 'Basics.java', noviz: true, local: 'thread states and timing depend on a real multi-threaded JVM', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static String me() { return Thread.currentThread().getName(); }

    public static void main(String[] args) throws Exception {
        // 1. run() is a method call, start() makes a thread
        Runnable task = () -> System.out.println("  executed by " + me());
        Thread t = new Thread(task, "worker");
        System.out.println("run():");
        t.run();
        System.out.println("start():");
        t.start();
        t.join();
        try { t.start(); } catch (IllegalThreadStateException e) { System.out.println("second start(): " + e.getClass().getSimpleName()); }

        // 2. the life cycle
        Object lock = new Object();
        CountDownLatch go = new CountDownLatch(1);
        Thread w = new Thread(() -> {
            try { go.await(); } catch (InterruptedException e) { return; }       // WAITING
            synchronized (lock) { }                                              // BLOCKED
            try { Thread.sleep(300); } catch (InterruptedException e) { }        // TIMED_WAITING
        });
        System.out.println(w.getState());
        w.start();
        System.out.println(await(w, Thread.State.WAITING));
        synchronized (lock) {
            go.countDown();
            System.out.println(await(w, Thread.State.BLOCKED));
        }
        System.out.println(await(w, Thread.State.TIMED_WAITING));
        w.join();
        System.out.println(w.getState());

        // 3. an exception ends only its own thread
        Thread bad = new Thread(() -> { throw new IllegalStateException("no stock"); }, "stock-check");
        bad.setUncaughtExceptionHandler((th, ex) -> System.out.println(th.getName() + " died: " + ex.getMessage()));
        bad.start();
        bad.join();
        System.out.println("main goes on");
    }

    // poll until the thread has reached the state (for demonstrations only)
    static Thread.State await(Thread t, Thread.State wanted) throws InterruptedException {
        while (t.getState() != wanted) Thread.sleep(1);
        return wanted;
    }
}`, out: `run():
  executed by main
start():
  executed by worker
second start(): IllegalThreadStateException
NEW
WAITING
BLOCKED
TIMED_WAITING
TERMINATED
stock-check died: no stock
main goes on` },
  codes: [
    { title: 'JAVA', name: 'SplitSum.java', noviz: true, local: 'it uses real parallelism', src: `import java.util.*;

public class Main {
    static int shared;                                        // the wrong way: everybody writes here

    // Each thread adds up its own range into a local variable and stores one result. No lock needed.
    static long parallelSum(int[] data, int parts) throws InterruptedException {
        long[] results = new long[parts];
        Thread[] threads = new Thread[parts];
        int size = (data.length + parts - 1) / parts;
        for (int p = 0; p < parts; p++) {
            int part = p;                                     // a lambda may only capture effectively final variables
            threads[p] = Thread.ofPlatform().name("sum-" + p).start(() -> {
                long sum = 0;
                int end = Math.min(data.length, (part + 1) * size);
                for (int i = part * size; i < end; i++) sum += data[i];
                results[part] = sum;
            });
        }
        for (Thread t : threads) t.join();                    // after join(), their writes are visible here
        return Arrays.stream(results).sum();
    }

    public static void main(String[] args) throws Exception {
        int[] data = new int[1_000_001];
        for (int i = 0; i < data.length; i++) data[i] = i;
        System.out.println("parallel sum:  " + parallelSum(data, 4));
        System.out.println("expected:      " + 1_000_000L * 1_000_001 / 2);

        boolean lost = false;
        for (int round = 0; round < 50 && !lost; round++) {
            shared = 0;
            Runnable inc = () -> { for (int i = 0; i < 100_000; i++) shared++; };
            Thread a = new Thread(inc), b = new Thread(inc);
            a.start(); b.start();
            a.join(); b.join();
            lost = shared < 200_000;
        }
        System.out.println("shared++ lost updates: " + lost);

        // a builder that numbers its threads
        Thread.Builder builder = Thread.ofPlatform().name("mailer-", 0);
        Thread m0 = builder.unstarted(() -> { }), m1 = builder.unstarted(() -> { });
        System.out.println(m0.getName() + ", " + m1.getName() + ", daemon: " + m0.isDaemon());
        Thread v = Thread.ofVirtual().name("v").unstarted(() -> { });
        System.out.println(v.getName() + ", virtual: " + v.isVirtual() + ", daemon: " + v.isDaemon());
    }
}`, out: `parallel sum:  500000500000
expected:      500000500000
shared++ lost updates: true
mailer-0, mailer-1, daemon: false
v, virtual: true, daemon: true` },
  ],
  quiz: [
    ['What happens when you call `t.run()` instead of `t.start()`?', ['The body runs in the calling thread', 'A compile error', 'A new thread runs the body', 'IllegalThreadStateException'], 0, 'run() is an ordinary method; only start() creates a thread.'],
    ['Which state has a thread that waits to enter an occupied `synchronized` block?', ['WAITING', 'TIMED_WAITING', 'BLOCKED', 'RUNNABLE'], 2, 'BLOCKED exists only for monitors. Waiting in join or wait is WAITING.'],
    ['Which data do two threads share?', ['Local variables', 'Method parameters', 'Stack frames', 'Fields of objects on the heap'], 3, 'The heap belongs to the process; each stack belongs to one thread.'],
  ],
  cheat: ['Process = own memory; thread = own stack, shared heap.', '`Runnable` is the task, `Thread` the worker; prefer Runnable to extending Thread.', '`start()` creates a thread, once only; `run()` is a normal call.', 'States: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED.', 'No order between threads without join, lock, latch or future.', '`count++` is read, add, write: a race on shared data.', 'Exceptions end only their thread: set an UncaughtExceptionHandler.', 'The JVM ends with the last non-daemon thread.'],
}),
'thread-control': lesson({
  min: 23,
  learn: ['Pause with `sleep` and know what it does not release', 'Wait for other threads with `join`, with and without a limit', 'Stop a thread by cooperation: `interrupt`, the flag and `InterruptedException`', 'Handle `InterruptedException` properly in every situation', 'Use daemon threads only where a sudden end is harmless', 'Compare `Thread.sleep` and `Object.wait` in an interview'],
  met: ['State', 'Holds locks', 'Ends by'],
  boxes: [['caller', 'Caller', 'user', 'wants it to stop'], ['flag', 'Interrupt flag', 'key', 'one boolean per thread'], ['worker', 'Worker', 'gear', 'checks and reacts'], ['cleanup', 'Clean-up', 'shield', 'finally, close']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONTROL', c: ['sleep(ms)     pause myself', 't.join()      wait for the end of t', 't.interrupt() ask t to stop'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The user clicks “Cancel”. How do you stop a running thread?',
      p: ['A report has been running for three minutes when the user closes the page. A deployment sends the signal to shut down, and your service has 30 seconds to finish. In both cases a thread must stop that is in the midst of its work. The obvious method, `thread.stop()`, has been marked dangerous since 1998, and JDK 26 removed it altogether.',
        'Java’s answer is **cooperation**: you ask, and the thread decides when it is safe to end. The mechanism is called interruption. It consists of a single boolean and one exception, and it is misunderstood in most code bases, recognisable by the empty `catch (InterruptedException e) { }`. This lesson sets it right, after two simpler tools, `sleep` and `join`.'],
      c: ['key', 'In Java no thread can safely kill another. It can only ask.'], on: ['caller', 'worker'], f: [['caller', 'flag', 'good', 'interrupt()'], ['flag', 'worker', 'good', '']], o: { mem: { hl: [2] } }, note: 'worker.interrupt();   // a request, not a command', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'sleep', h: '`Thread.sleep`: at least this long, and locks are kept',
      p: ['`Thread.sleep(200)` puts the **current** thread into `TIMED_WAITING` for at least 200 ms. It can be longer, as the thread must then wait for a core; on older Windows versions the timer itself had steps of about 15 ms. The method is static: `other.sleep(200)` compiles, but the calling thread sleeps and not `other`. Since Java 19 it also accepts a `Duration`.',
        'A sleeping thread keeps **every lock** it holds. `sleep(5000)` in a `synchronized` method blocks all other callers for five seconds. Sensible uses are the pause between two retries or polls. It is no means of waiting for a result of another thread: you always guess a value that is too short on a bad day and too long on all others.'],
      c: ['warn', 'sleep releases no locks. Never sleep inside synchronized.'], on: ['worker'], o: { mem: { c: ['RUNNABLE → sleep(200) → TIMED_WAITING → RUNNABLE', 'locks held before are held throughout', 'ends early only through interrupt'], hl: [1] } }, note: 'Thread.sleep(Duration.ofSeconds(2));   // Java 19+', m: ['TIMED_WAITING', 'yes, all', 'time, interrupt'] },
    { tag: 'CONCEPT', n: 'join', h: '`join`: wait for the end, and see everything it wrote',
      p: ['`t.join()` blocks the caller until `t` is `TERMINATED`. If `t` has already ended, or was never started, it returns at once. To let three threads work in parallel, start **all** of them first and join afterwards; a `join` directly after each `start` makes the program sequential, a frequent mistake. `join` also guarantees visibility: after it, the caller sees all writes of `t`.',
        '`t.join(1000)` waits for at most one second and then returns **without saying why**. Check `t.isAlive()` afterwards. Since Java 19, `t.join(Duration.ofSeconds(1))` returns a boolean: `true` if the thread has ended. An exception in `t` does not reach you through `join`; for that, and for a result, use a `Future`.'],
      c: ['key', 'Start all, then join all. After join(), the writes of the other thread are visible.'], on: ['caller', 'worker'], f: [['caller', 'worker', 'good', 'join']], o: { mem: { c: ['a.start(); a.join(); b.start(); b.join();   → one after the other ✗', 'a.start(); b.start(); a.join(); b.join();   → parallel ✓', 'join(ms): check isAlive()   ·   join(Duration): boolean'], hl: [1] } }, note: 'if (!t.join(Duration.ofSeconds(5))) t.interrupt();', m: ['WAITING', 'yes', 'end of t'] },
    { tag: 'PROBLEM', n: 'Why not stop()', h: 'Killing a thread leaves broken data behind',
      p: ['Imagine a transfer: `from.balance -= 100; to.balance += 100;` under a lock. `stop()` threw a `ThreadDeath` error at any point, possibly between the two statements. The lock was released on unwinding, and all others saw an account system that had lost 100 euros. No program can guard each line against that. `suspend()` was worse: the halted thread kept its locks, hence deadlock.',
        'So both were deprecated in Java 1.2. Since Java 20, `stop()` only throws `UnsupportedOperationException`. `suspend` and `resume` disappeared in Java 23, and `stop` in Java 26, where code that calls it no longer compiles. If a library cannot be stopped in any other way, run it in a **separate process**, which the operating system can end safely.'],
      c: ['warn', 'Thread.stop(): deprecated since 1.2, throws since 20, removed in 26. Only the thread itself knows a safe point.'], bad: ['worker', 'cleanup'], o: { mem: { c: ['from −100', '✂ stop() here', 'to +100 never happens → money lost'], hl: [1, 2] } }, note: 'worker.stop();   // JDK 26+: error: cannot find symbol', m: ['-', 'released, data broken', '-'], v: 'Java 26: removed' },
    { tag: 'THEORY', n: 'The flag', h: 'Interruption is one boolean per thread',
      p: ['`t.interrupt()` does very little. If `t` is computing, its **interrupt flag** is set to `true`, and nothing else happens; a loop that never looks at it runs on. If `t` is in `sleep`, `wait`, `join`, `BlockingQueue.take` or another interruptible method, this ends immediately with `InterruptedException`. If `t` enters such a method later, it throws at once, since the flag is still set.',
        'Two methods read the flag, and interviewers love the difference. `t.isInterrupted()` asks and changes nothing. The static `Thread.interrupted()` asks for the **current** thread and **clears** the flag. And the most important detail: whoever throws `InterruptedException` has **cleared** the flag before. After the `catch`, the thread no longer knows that it was asked to stop, unless you take care of it.'],
      c: ['key', 'isInterrupted(): read. Thread.interrupted(): read and clear. A thrown InterruptedException has cleared the flag.'], on: ['flag', 'worker'], f: [['caller', 'flag', 'good', 'set'], ['flag', 'worker', 'good', 'read']], o: { mem: { c: ['computing:  flag = true, nothing else', 'in sleep / wait / join / take:  InterruptedException, flag = false', 'later enters sleep:  throws at once'], hl: [1] } }, note: 'while (!Thread.currentThread().isInterrupted()) { … }', m: ['-', '-', 'cooperation'],
      table: [['Call', 'Of which thread', 'Flag afterwards'], ['t.interrupt()', 't', 'true'], ['t.isInterrupted()', 't', 'unchanged'], ['Thread.interrupted()', 'the current one', 'false'], ['InterruptedException thrown', 'the waiting one', 'false']] },
    { tag: 'SOLUTION', n: 'A worker that stops', h: 'The pattern: loop on the flag, clean up in finally',
      p: ['A well-behaved worker has a loop with the condition `!Thread.currentThread().isInterrupted()`, puts the `try/catch` for `InterruptedException` **outside** the loop, and cleans up in `finally`. Either the flag ends the loop between two elements, or the exception ends it during a wait. Both ways lead to the same clean-up, at a point where no element is half processed.',
        'For long calculations check the flag regularly, say every thousand iterations, since the check costs next to nothing. The alternative, a `volatile boolean running`, works for pure computing but does **not** wake a thread sleeping in `take()` or `sleep(60_000)`. With interruption you get both in one, and it works with executors: `shutdownNow()` and `future.cancel(true)` do nothing but interrupt.'],
      c: ['tip', 'try outside, loop inside: then an interrupt ends the loop instead of one round.'], on: ['flag', 'worker', 'cleanup'], f: [['flag', 'worker', 'good', ''], ['worker', 'cleanup', 'good', 'finally']], o: { mem: { c: ['try { while (!interrupted) process(queue.take()); }', 'catch (InterruptedException e) { /* asked to stop */ }', 'finally { close(); }'], hl: [0, 2] } }, note: 'try { while (!Thread.currentThread().isInterrupted()) process(queue.take()); } …', m: ['-', '-', 'flag or exception'] },
    { tag: 'PROBLEM', n: 'Swallowed', h: 'The most common mistake: an empty catch',
      p: ['`while (true) { try { Thread.sleep(1000); poll(); } catch (InterruptedException e) { } }` cannot be stopped. The exception arrives, the flag is already cleared, the empty block discards the last trace, and the loop begins its next round. On shutdown, the pool waits in vain until the orchestrator kills the process with SIGKILL, in the middle of some work.',
        '`e.printStackTrace()` is no better: it logs the request and ignores it just the same. `throw new RuntimeException(e)` at least ends the work, but the caller no longer sees that this was an interruption. The exception is checked precisely because the compiler wants you to decide what stopping means at this place.'],
      c: ['warn', 'catch (InterruptedException e) { } makes a thread unstoppable.'], bad: ['flag', 'worker'], o: { mem: { c: ['interrupt → InterruptedException → flag = false', 'catch { }   → the request is lost', 'next round … for ever'], hl: [1] } }, note: 'catch (InterruptedException e) { }   // ✗', m: ['-', '-', 'never'] },
    { tag: 'SOLUTION', n: 'Three right answers', h: 'What to do with an InterruptedException',
      p: ['**1. Pass it on.** Best of all: declare `throws InterruptedException`. Your method is then itself interruptible, like `sleep`, and the caller decides. **2. Restore the flag.** If the signature does not permit this, as in `Runnable.run`, call `Thread.currentThread().interrupt()` and leave the method. The code above, often the pool, then sees the flag. **3. End.** If you wrote the thread yourself and the exception is its stop signal, just leave the loop.',
        'After restoring, do not call another blocking method in the same loop: it throws immediately since the flag is set, and the loop turns at 100% CPU. “Restore **and** leave” belong together. If you must not stop, for example while saving, remember the request in a local variable, complete the work and restore the flag at the end.'],
      c: ['key', 'Rethrow it, or restore the flag and leave. Nothing in between.'], on: ['flag', 'worker', 'cleanup'], o: { mem: { c: ['1 library method   → throws InterruptedException', '2 Runnable         → currentThread().interrupt(); return;', '3 own thread       → leave the loop'], hl: [0, 1] } }, note: 'catch (InterruptedException e) { Thread.currentThread().interrupt(); return; }', m: ['-', '-', 'by decision'] },
    { tag: 'CASE', n: 'Not interruptible', h: 'What does not react to an interrupt',
      p: ['Some waits ignore the request. A thread that is `BLOCKED` at `synchronized` waits on regardless; `ReentrantLock.lockInterruptibly()` is the way out. A platform thread in a classic socket read also goes on: close the **socket** from outside, and the read ends with a `SocketException`. `InputStream.read()` on `System.in` is the same. NIO channels, by contrast, are closed by an interrupt, with `ClosedByInterruptException`.',
        'Virtual threads are stricter: an interrupt during a socket read closes the socket. JDBC calls depend on the driver; `Statement.setQueryTimeout` or `cancel()` from another thread is the proper way there. The general rule: every blocking call needs either a timeout or a known way to end it. Ask for it **before** you start the thread.'],
      c: ['warn', 'synchronized and classic socket reads ignore interrupts. Use lockInterruptibly, timeouts, or close the resource.'], bad: ['worker'], on: ['caller'], o: { mem: { c: ['reacts:  sleep, wait, join, take, acquire, lockInterruptibly', 'ignores: synchronized, lock(), socket read (platform thread)', 'closes:  NIO channels, sockets in virtual threads'], hl: [1] } }, note: 'socket.close();   // ends a blocked read in another thread', m: ['BLOCKED / RUNNABLE', '-', 'close, timeout'] },
    { tag: 'CONCEPT', n: 'Daemon threads', h: 'Daemons are cut off without goodbye',
      p: ['`t.setDaemon(true)`, only before `start()`, marks a thread as a helper. When the last non-daemon thread ends, the JVM exits and all daemons simply stop, in the middle of a statement: no `finally`, no `close`, no flush. The garbage collector is a daemon; so are all virtual threads, for which `setDaemon(false)` throws an exception. New threads inherit the property from their creator.',
        'Suitable are tasks whose loss is harmless, such as clearing a cache or updating a clock. Unsuitable is everything that writes: a daemon that stores orders will lose some at each deployment. For an orderly end use `Runtime.getRuntime().addShutdownHook(…)`, which runs on SIGTERM and `System.exit`, and there interrupt the workers and join them with a limit.'],
      c: ['warn', 'Never do I/O that matters in a daemon thread: it ends without finally.'], bad: ['cleanup'], on: ['worker'], o: { mem: { c: ['last non-daemon ends → JVM exits', 'daemon: cut off, finally does not run', 'virtual threads are always daemons'], hl: [1] } }, note: 'IllegalThreadStateException   // setDaemon after start()', m: ['-', '-', 'JVM exit'] },
    { tag: 'THEORY', n: 'Priorities and yield', h: 'Priorities are a hint that you should not give',
      p: ['`setPriority(1…10)`, default 5, passes a wish to the operating system. Linux ignores it by default, Windows maps ten values to seven, and for virtual threads it is always 5. Whoever builds correctness or fairness upon it has written a program that depends on the platform. `Thread.yield()` is the hint “somebody else may run”, and may do nothing at all.',
        'Both are found in old books and in interview questions, and the expected answer is: do not use. If some work is more urgent, give it its own pool or a `PriorityBlockingQueue`, i.e. decide **in your code** what runs first. For very short spinning loops in libraries there is `Thread.onSpinWait()` (Java 9), which tells the processor that it is waiting.'],
      c: ['tip', 'Urgent work gets its own pool or queue, not a higher thread priority.'], dim: ['flag', 'cleanup'], on: ['worker'], o: { mem: { c: ['MIN 1 · NORM 5 · MAX 10', 'Linux: ignored by default', 'virtual threads: always 5'], hl: [1] } }, note: 't.setPriority(Thread.MAX_PRIORITY);   // no guarantee of anything', m: ['RUNNABLE', '-', '-'] },
    { tag: 'INTERVIEW', n: 'sleep vs wait', h: 'The classic: `Thread.sleep` against `Object.wait`',
      p: ['`sleep` is a static method of `Thread`: the current thread pauses for a given time and **keeps** all locks. `wait` is an instance method of `Object`: the current thread must own the monitor of this object, **releases** it, and waits until another thread calls `notify` on the same object, until the time runs out, or until it is interrupted. Before it returns, it must obtain the monitor again.',
        'They serve different purposes: `sleep` waits for **time**, `wait` for a **condition** which another thread brings about. Accordingly `sleep` may be called anywhere, whereas `wait` outside `synchronized` throws `IllegalMonitorStateException`. Both throw `InterruptedException`. If asked about `yield`: it stays RUNNABLE, keeps locks, guarantees nothing.'],
      c: ['key', 'sleep: Thread, time, keeps locks. wait: Object, condition, releases the monitor, needs synchronized.'], on: ['worker'], o: { mem: { c: ['sleep  → keeps every lock', 'wait   → releases the monitor of this one object', 'both   → InterruptedException'], hl: [0, 1] } }, note: 'synchronized (q) { while (q.isEmpty()) q.wait(); }', m: ['TIMED_WAITING / WAITING', 'sleep yes, wait no', '-'],
      table: [['', 'Thread.sleep', 'Object.wait'], ['Defined in', 'Thread, static', 'Object, instance'], ['Needs the monitor', 'no', 'yes'], ['Releases the lock', 'no', 'yes, of this object'], ['Ends through', 'time, interrupt', 'notify, time, interrupt, spurious'], ['Purpose', 'pause', 'wait for a condition']] },
    { tag: 'CASE', n: 'Graceful shutdown', h: 'Stop in stages: ask, wait, insist',
      p: ['A service receives SIGTERM and has 30 seconds. The sequence: **1.** Accept no new work. **2.** Let running work finish, with a limit: `join(Duration)` or `awaitTermination`. **3.** Interrupt whatever is still running. **4.** Wait once more, briefly. **5.** Log who has not ended, with a name and stack trace. Then close the shared resources, such as the connection pool.',
        'With an `ExecutorService` that is `shutdown()`, `awaitTermination(20, SECONDS)`, `shutdownNow()`, `awaitTermination(5, SECONDS)`. `shutdownNow` only interrupts, so it is as good as the handling of interrupts in your tasks. Try it in a test: start the worker, interrupt it, and demand that it ends within a second. Spring Boot runs such a sequence for web requests; your own threads are your own job.'],
      c: ['tip', 'Write the test: interrupt the worker, then assert that join(Duration.ofSeconds(1)) returns true.'], on: ['caller', 'flag', 'worker', 'cleanup'], f: [['caller', 'flag', 'good', 'after the limit']], o: { mem: { c: ['1 no new work   2 wait 20 s', '3 interrupt     4 wait 5 s', '5 report the rest, close resources'], hl: [0, 1] } }, note: 'shutdown() → awaitTermination → shutdownNow() → awaitTermination', m: ['-', '-', 'deadline'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Control in one table',
      p: ['`sleep` pauses and keeps locks, `join` waits for the end and makes writes visible, and `interrupt` asks. A thread ends only if its code cooperates: check the flag, let `InterruptedException` through, or restore the flag and leave.',
        'Open so far is how two threads can change the same data without destroying it. The next lesson introduces the oldest and still most widely used means, the monitor behind the keyword `synchronized`.'],
      c: ['key', 'Ask with interrupt, react to it, clean up in finally, and wait with a limit.'], on: ['caller', 'flag', 'worker', 'cleanup'], note: 'sleep · join · interrupt · isInterrupted · interrupted · setDaemon', m: ['-', '-', '-'],
      table: [['Task', 'Use'], ['Pause', 'Thread.sleep(Duration)'], ['Wait for a thread', 'join, with a limit'], ['Stop a thread', 'interrupt + cooperation'], ['Ask without clearing', 't.isInterrupted()'], ['Ask and clear', 'Thread.interrupted()'], ['InterruptedException caught', 'rethrow, or restore the flag and leave'], ['Harmless background helper', 'daemon'], ['Urgent work', 'own pool, not a priority'], ['stop()', 'removed in Java 26']] },
  ],
  code: { title: 'JAVA', name: 'Interrupt.java', noviz: true, local: 'interruption and timing need a real multi-threaded JVM', src: `import java.time.Duration;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. the flag while computing
        Thread calc = new Thread(() -> {
            long n = 0;
            while (!Thread.currentThread().isInterrupted()) n++;
            System.out.println("calc: flag seen, still set = " + Thread.currentThread().isInterrupted());
            System.out.println("calc: interrupted() = " + Thread.interrupted() + ", then " + Thread.interrupted());
        });
        calc.start();
        Thread.sleep(20);
        calc.interrupt();
        calc.join();

        // 2. the exception while waiting: the flag is cleared
        Thread sleeper = new Thread(() -> {
            try {
                Thread.sleep(60_000);
            } catch (InterruptedException e) {
                System.out.println("sleeper: " + e.getMessage() + ", flag = " + Thread.currentThread().isInterrupted());
                Thread.currentThread().interrupt();                  // restore it for the code above
                System.out.println("sleeper: restored, flag = " + Thread.currentThread().isInterrupted());
            }
        });
        sleeper.start();
        sleeper.interrupt();
        sleeper.join();

        // 3. a worker that stops between two jobs and cleans up
        BlockingQueue<String> jobs = new LinkedBlockingQueue<>();
        CountDownLatch done = new CountDownLatch(2);
        Thread worker = new Thread(() -> {
            try {
                while (!Thread.currentThread().isInterrupted()) {
                    System.out.println("worker: " + jobs.take());    // waits here when idle
                    done.countDown();
                }
            } catch (InterruptedException e) {
                System.out.println("worker: asked to stop");
            } finally {
                System.out.println("worker: resources closed");
            }
        });
        worker.start();
        jobs.add("mail 1"); jobs.add("mail 2");
        done.await();
        while (worker.getState() != Thread.State.WAITING) Thread.sleep(1);   // demo only: it is idle in take()
        worker.interrupt();
        System.out.println("ended in time: " + worker.join(Duration.ofSeconds(2)));

        // 4. a flag set before the wait has the same effect
        Thread.currentThread().interrupt();
        try { Thread.sleep(1_000); } catch (InterruptedException e) { System.out.println("main: sleep refused at once"); }
    }
}`, out: `calc: flag seen, still set = true
calc: interrupted() = true, then false
sleeper: sleep interrupted, flag = false
sleeper: restored, flag = true
worker: mail 1
worker: mail 2
worker: asked to stop
worker: resources closed
ended in time: true
main: sleep refused at once` },
  codes: [
    { title: 'JAVA', name: 'SleepVsWait.java', noviz: true, local: 'it depends on real threads and monitors', src: `import java.util.concurrent.*;

public class Main {
    static final Object lock = new Object();

    // Does another thread get the lock while the holder executes 'pause'?
    static boolean othersGetIn(Callable<Void> pause) throws Exception {
        CountDownLatch inside = new CountDownLatch(1);
        Thread holder = new Thread(() -> {
            synchronized (lock) {
                inside.countDown();
                try { pause.call(); } catch (Exception e) { }
            }
        });
        holder.start();
        inside.await();
        boolean[] got = {false};
        Thread other = new Thread(() -> { synchronized (lock) { got[0] = holder.isAlive(); lock.notifyAll(); } });
        long t0 = System.nanoTime();
        other.start();
        other.join();
        holder.join();
        return got[0] && System.nanoTime() - t0 < 900_000_000L;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("during sleep others get the lock: " + othersGetIn(() -> { Thread.sleep(1_000); return null; }));
        System.out.println("during wait  others get the lock: " + othersGetIn(() -> { lock.wait(5_000); return null; }));

        try { lock.wait(); } catch (IllegalMonitorStateException e) { System.out.println("wait without synchronized: " + e.getMessage()); }

        // join with a limit
        Thread slow = new Thread(() -> { try { Thread.sleep(10_000); } catch (InterruptedException e) { } });
        slow.start();
        slow.join(50);
        System.out.println("after join(50): alive = " + slow.isAlive());
        slow.interrupt();
        slow.join();
        System.out.println("after interrupt and join: " + slow.getState());

        // a swallowed interrupt: the loop needs three requests
        CountDownLatch[] waiting = {new CountDownLatch(1), new CountDownLatch(1), new CountDownLatch(1)};
        Thread stubborn = new Thread(() -> {
            for (int i = 0; i < 3; i++) {
                waiting[i].countDown();
                try { Thread.sleep(10_000); } catch (InterruptedException e) { System.out.println("ignored request " + (i + 1)); }
            }
        });
        stubborn.start();
        for (CountDownLatch w : waiting) { w.await(); stubborn.interrupt(); }
        stubborn.join();
    }
}`, out: `during sleep others get the lock: false
during wait  others get the lock: true
wait without synchronized: current thread is not owner
after join(50): alive = true
after interrupt and join: TERMINATED
ignored request 1
ignored request 2
ignored request 3` },
  ],
  quiz: [
    ['What does `t.interrupt()` do to a thread that is computing in a loop?', ['It stops it', 'It throws InterruptedException into the loop', 'It sets the interrupt flag only', 'It pauses it'], 2, 'The loop must check the flag itself. Only blocking methods throw.'],
    ['You catch `InterruptedException` in a `Runnable`. What is right?', ['Restore the flag with Thread.currentThread().interrupt() and leave', 'Leave the catch block empty', 'Print the stack trace and go on', 'Call Thread.interrupted()'], 0, 'The flag was cleared when the exception was thrown; restoring it keeps the request alive.'],
    ['Which statement about `sleep` and `wait` is right?', ['Both release the lock', 'sleep keeps locks, wait releases the monitor of its object', 'wait keeps the monitor', 'sleep must be called inside synchronized'], 1, 'That is the core of the classic interview question.'],
  ],
  cheat: ['`sleep`: current thread, at least this long, keeps all locks.', 'Start all, then `join` all; `join(Duration)` returns a boolean (Java 19).', '`interrupt()` sets a flag; interruptible waits throw and clear it.', '`isInterrupted()` reads, `Thread.interrupted()` reads and clears.', 'InterruptedException: rethrow, or restore the flag and leave.', '`synchronized` and classic socket reads ignore interrupts.', 'Daemon threads end without `finally`; virtual threads are daemons.', '`Thread.stop()` was removed in Java 26; priorities are only hints.'],
}),
'synchronized': lesson({
  min: 24,
  learn: ['Protect a read-modify-write sequence with `synchronized`', 'Say exactly which object a method or block locks', 'Keep instance locks and class locks apart', 'Explain reentrancy and what happens on exceptions', 'Choose a lock object and a critical section of the right size', 'Know when an atomic, a concurrent collection or `ReentrantLock` is better'],
  met: ['Lock', 'Held by', 'Others'],
  boxes: [['a', 'Thread A', 'user', 'wants to withdraw'], ['mon', 'Monitor', 'lock', 'one per object'], ['b', 'Thread B', 'user', 'wants to withdraw'], ['data', 'Shared data', 'db', 'balance']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MONITOR', c: ['owner: none', 'entry count: 0', 'waiting to enter: none'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Balance 100, two withdrawals of 80. Why do both succeed?',
      p: ['`if (balance >= amount) balance -= amount;` looks watertight. Ana’s phone and Ana’s laptop send a withdrawal of 80 at the same moment. Both threads check: 100 ≥ 80, yes. Both subtract. The balance is now −60, or 20 if one write was lost. Both customers got their money. Nothing threw an exception, and the log looks perfect.',
        'The check and the subtraction belong together, but nothing says so in the code. Java’s oldest tool for it is the keyword `synchronized`, available since 1.0. It is simple to write and surprisingly easy to get wrong: on the wrong object, on two different objects, or around too much. This lesson explains the mechanism so that you can see such errors by reading.'],
      c: ['key', 'A critical section is a piece of code that only one thread at a time may execute on the same data.'], bad: ['data'], on: ['a', 'b'], f: [['a', 'data', 'bad', '−80'], ['b', 'data', 'bad', '−80']], o: { mem: { c: ['A: 100 ≥ 80 ✓', 'B: 100 ≥ 80 ✓', 'A: −80, B: −80 → −60'], hl: [2] } }, note: 'if (balance >= amount) balance -= amount;   // ✗ check-then-act', m: ['none', '-', 'run freely'] },
    { tag: 'THEORY', n: 'The monitor', h: 'Every Java object has a built-in lock',
      p: ['Each object, whether a `String`, an array or an `Account`, has a **monitor**, also called its intrinsic lock. A monitor has an owner, a counter and a set of threads that wait for entry. `synchronized (account) { … }` means: obtain the monitor of `account`, execute the block, release it. If another thread is the owner, you wait, in the state `BLOCKED`.',
        'The monitor does **not** protect the object. It protects only the code that asks for this same monitor. A method without `synchronized` reads and writes the fields at any time, even while another thread is in the middle of a synchronized block. A lock is an agreement: it works only if **all** accesses to the data observe it, reading ones included.'],
      c: ['warn', 'A lock does not make data inaccessible. It only excludes other code that takes the same lock.'], on: ['a', 'mon'], bad: ['b'], f: [['a', 'mon', 'good', 'owner'], ['b', 'mon', 'bad', 'BLOCKED']], o: { mem: { c: ['owner: A', 'entry count: 1', 'waiting to enter: B'], hl: [0, 2] } }, note: 'synchronized (account) { account.withdraw(80); }', m: ['account', 'A', 'BLOCKED'], hub: [['sys', 'concurrency-primitives']] },
    { tag: 'CONCEPT', n: 'Methods and blocks', h: 'Two notations, one mechanism',
      p: ['A `synchronized` **method** locks the object on which it was called, i.e. `this`, for its entire duration. A `synchronized` **block** names the lock object and covers only its braces. `synchronized void add() { … }` is equivalent to `void add() { synchronized (this) { … } }`. The block is more flexible: a shorter section, another lock object, several locks in one class.',
        'The compiler treats them differently. For a block it writes `monitorenter` and two `monitorexit`, one for the normal path and one for exceptions. A method only gets the flag `ACC_SYNCHRONIZED`, and the JVM does the rest. `synchronized` is no part of the signature: a subclass that overrides a synchronized method without the keyword has an unprotected method. Constructors and interface methods cannot be synchronized.'],
      c: ['key', 'synchronized method = synchronized (this) around the whole body.'], on: ['mon'], o: { mem: { c: ['method  → lock: this, the whole body', 'block   → lock: as given, only the braces', 'bytecode: ACC_SYNCHRONIZED   or   monitorenter … monitorexit'], hl: [0, 1] } }, note: 'synchronized boolean withdraw(long amount) { … }', m: ['this', 'caller', 'BLOCKED'] },
    { tag: 'CONCEPT', n: 'Which object?', h: 'Same object: one after the other. Different objects: no protection',
      p: ['The decisive question for each `synchronized` is: **which object**? Two threads that call `acc1.withdraw()` and `acc2.withdraw()` own two different monitors and do not disturb each other. That is right, as they have different data. Two threads on the same `acc1` exclude each other, and not only for the same method: while one is in `withdraw`, the other cannot enter `deposit` either if both are synchronized.',
        'The error occurs where different locks protect **the same** data. If each request creates its own service object, and its synchronized method changes a static counter, every thread takes a lock of its own and all enter at once. The same with `synchronized (new Object())`: a fresh lock for each call, i.e. none at all. The escape analysis even removes it.'],
      c: ['key', 'Ask of every synchronized: which object, and do all accesses to this data use the same one?'], on: ['a', 'b', 'mon'], o: { mem: { c: ['acc1.withdraw + acc1.deposit  → exclude each other', 'acc1.withdraw + acc2.withdraw → in parallel', 'new Object() per call         → no protection'], hl: [0, 2] } }, note: 'synchronized (new Object()) { count++; }   // ✗ everybody has a private lock', m: ['per object', '-', 'same object only'] },
    { tag: 'CONCEPT', n: 'Class lock', h: 'Object lock against class lock',
      p: ['A `static synchronized` method has no `this`. It locks the **`Class` object**, e.g. `Account.class`, of which there is one per class loader. Equivalent: `synchronized (Account.class) { … }`. So there are two independent locks: the one of the instance and the one of the class. A thread in a static synchronized method does **not** hinder another in an instance synchronized method of the same class.',
        'It follows that static data must be protected by a static lock. An instance method that writes `static int total` under `this` is wrong, for two instances have two locks. Avoid `synchronized (getClass())`: in a subclass it returns a different object. The interview question is usually: “Two threads, one object, one calls a static and one an instance synchronized method. Does one wait?” No.'],
      c: ['key', 'Instance method: lock on this. Static method: lock on the Class object. The two do not exclude each other.'], on: ['mon', 'a', 'b'], o: { mem: { c: ['synchronized void m()         → this', 'static synchronized void s()  → Account.class', 'm() and s() at the same time  → allowed'], hl: [0, 1] } }, note: 'static synchronized int nextId() { return ++last; }   // Account.class', m: ['this / Class', 'two owners possible', '-'],
      table: [['Thread 1', 'Thread 2', 'Exclude each other?'], ['a.sync1()', 'a.sync2()', 'yes, same object'], ['a.sync1()', 'b.sync1()', 'no, two objects'], ['static sync', 'a.sync1()', 'no, class and object'], ['static sync', 'static sync', 'yes, same class'], ['a.sync1()', 'a.plain()', 'no, plain asks for no lock']] },
    { tag: 'CONCEPT', n: 'Reentrancy', h: 'A thread may enter its own lock again',
      p: ['`transfer()` is synchronized and calls the likewise synchronized `withdraw()` on the same object. Does the thread block itself? No: Java’s monitors are **reentrant**. If the owner enters again, only the counter rises, 1 → 2. On leaving it falls, and at 0 the monitor is free. Without this property, any synchronized method that calls another, or `super.method()`, would be a deadlock.',
        'Reentrancy is bound to the **thread**, not to the call. A new thread that you start within the block is a stranger and waits. If you then `join()` it inside the block, the program stands still for ever: the owner waits for the helper, the helper for the lock. The same applies to a task you give to a pool while holding the lock and then wait for with `get()`.'],
      c: ['key', 'Monitors count entries per thread. The lock is free when the counter is back at 0.'], on: ['a', 'mon'], f: [['a', 'mon', 'good', 'enters twice']], o: { mem: { c: ['transfer() enters  → count 1', 'withdraw() enters  → count 2', 'both leave         → count 0, free'], hl: [1] } }, note: 'synchronized void transfer() { withdraw(); }   // same thread, same monitor: fine', m: ['this', 'A, count 2', 'BLOCKED'] },
    { tag: 'THEORY', n: 'Exceptions and visibility', h: 'Released on every way out, and changes become visible',
      p: ['The monitor is released however the block is left: at its end, by `return`, `break` or an exception. You cannot forget it, the great advantage over `ReentrantLock`, where `unlock()` belongs in `finally`. But beware: after an exception in the middle, the lock is free and the data possibly half changed. So check first, calculate next, and write last.',
        'The second effect is often forgotten. Everything that a thread wrote before **releasing** a monitor is visible to the next thread that **obtains** the same monitor. Without synchronization, one thread may see the value of another late or never. This is why getters need `synchronized` as well: not to exclude anybody, but to see the current value, and, for `long` and `double`, not half of one.'],
      c: ['key', 'synchronized gives two things: mutual exclusion and visibility. Readers need it too.'], on: ['a', 'mon', 'b', 'data'], f: [['a', 'mon', 'good', 'release'], ['mon', 'b', 'good', 'acquire sees all']], o: { mem: { c: ['A writes balance = 20, leaves the block', 'B enters the same monitor', 'B sees 20, guaranteed'], hl: [2] } }, note: 'synchronized long balance() { return balance; }   // reading needs the lock too', m: ['same one', 'A → B', 'see all writes'] },
    { tag: 'SOLUTION', n: 'A private lock', h: 'Lock on a private final object',
      p: ['A `synchronized` method locks `this`, and `this` is public: any code that has a reference can write `synchronized (account)` and block your methods, on purpose or by accident. A private object avoids this: `private final Object lock = new Object();` and `synchronized (lock) { … }`. Only the class itself can use this lock, and you can check all uses in one file.',
        'It must be `final`. If somebody assigns the variable a new object while threads are inside, the next ones take another lock. For the same reason never lock on a field whose value changes, such as `synchronized (list)` followed by `list = new ArrayList<>()`. Document what the lock protects, for instance with a comment or `@GuardedBy("lock")`, which tools such as Error Prone check.'],
      c: ['tip', 'private final Object lock = new Object(); and a comment saying which fields it guards.'], on: ['mon', 'data'], o: { mem: { c: ['private final Object lock = new Object();', 'guards: balance, history', 'nobody outside can take it'], hl: [0, 1] } }, note: 'private final Object lock = new Object();   // guards balance and history', m: ['private', '-', 'cannot interfere'] },
    { tag: 'PROBLEM', n: 'Bad lock objects', h: 'Never lock on strings, boxes or other shared values',
      p: ['`synchronized ("lock")` uses a string literal, and equal literals are the same object throughout the JVM. Two libraries with the same idea block each other. `Integer` is worse: the values from −128 to 127 come from a cache, and `count++` on an `Integer` produces a **new** object, i.e. a new lock at every increment. `synchronized (userId)` with a `Long` from the database works for small test values and fails for large ones.',
        'Since Java 16, `javac` warns of this: “attempt to synchronize on an instance of a value-based class”. It concerns the wrapper classes, `Optional`, `LocalDate`, the results of `List.of` and others whose identity means nothing. Project Valhalla plans to turn them into value classes without a monitor. If you need a lock **per key**, use a `ConcurrentHashMap` and `compute`, which locks per entry.'],
      c: ['warn', 'Do not lock on String, Integer, Long, Optional, LocalDate or List.of results.'], bad: ['mon'], on: ['a', 'b'], o: { mem: { c: ['"lock"          the same object everywhere', 'Integer count   count++ → another object', 'Long id 500     two equal ids, two locks'], hl: [1, 2] } }, note: 'synchronized (count) { count++; }   // ✗ Integer: new object each time', m: ['changes!', '-', 'enter too'], v: 'Java 16: javac warning' },
    { tag: 'TRADE-OFF', n: 'Size of the section', h: 'As short as possible, as long as necessary',
      p: ['While one thread is inside, all others wait. A call to the payment service within `synchronized` takes 200 ms; thus the whole class handles 5 requests per second, on 64 cores as on one. This is Amdahl’s law in practice. Do the slow things **outside**: load, calculate, then enter, compare and store in microseconds, then log and send outside.',
        'Too short is also wrong. `synchronized` around the check and a second one around the withdrawal protect each part, and between them another thread gets in: the race is back. What belongs together, an **invariant**, must be in **one** block. Also do not call foreign code while holding a lock, such as listeners or overridable methods. You do not know which locks it takes.'],
      c: ['key', 'All steps of one invariant in one block; I/O and foreign code outside.'], on: ['a', 'mon'], dim: ['b'], o: { mem: { c: ['outside: load, calculate, call services', 'inside:  check + change, microseconds', 'outside: log, notify'], hl: [1] } }, note: 'synchronized (lock) { if (balance < amount) return false; balance -= amount; }  audit(…);', m: ['short', 'µs, not ms', 'wait less'] },
    { tag: 'CASE', n: 'Thread-safe classes', h: 'Two safe calls do not make one safe action',
      p: ['`Vector`, `Hashtable` and `Collections.synchronizedList` synchronise each single method. Nevertheless, `if (!list.contains(x)) list.add(x);` is a race, as another thread can slip in between the two calls. And iterating over such a list requires `synchronized (list) { for (…) }`, as its Javadoc says, or a `ConcurrentModificationException` may follow.',
        'So it is not enough that the parts are thread-safe; the **composed** action must be. Modern classes offer it as one method: `map.putIfAbsent`, `computeIfAbsent`, `merge`, `AtomicInteger.incrementAndGet`, `compareAndSet`. A `ConcurrentHashMap` also scales much better, since it locks single bins and reads without any lock. `Vector` and `Hashtable` have no place in new code.'],
      c: ['warn', 'contains + add on a synchronized list is still a race. Look for one atomic method.'], bad: ['data'], on: ['a', 'b'], o: { mem: { c: ['A: contains(x) → false', 'B: contains(x) → false, add(x)', 'A: add(x) → twice'], hl: [2] } }, note: 'map.computeIfAbsent(key, k -> load(k));   // one atomic step', m: ['per call', '-', 'between the calls'] },
    { tag: 'VERSION', n: 'Cost and virtual threads', h: 'What a lock costs, and the pinning problem until Java 23',
      p: ['An uncontended `synchronized` costs some ten nanoseconds: one atomic operation on the object header. The JVM only builds a full monitor with a queue when threads really compete or call `wait`. Then a blocked thread is parked by the operating system, and a context switch costs microseconds. So not the keyword is slow, **contention** is. Biased locking, an older optimisation, was switched off in Java 15 and later removed.',
        'With virtual threads, `synchronized` had a drawback: a virtual thread that blocked inside it, say on a database call, was **pinned** and kept its carrier thread. A few of them could stop the application, so in Java 21 the advice was `ReentrantLock` around I/O. **JDK 24** (JEP 491) solved this: virtual threads now release the carrier at `synchronized` as well. With Java 25 LTS you need not replace anything.'],
      c: ['key', 'Java 21–23: synchronized around blocking I/O pins virtual threads. Since Java 24 it does not.'], on: ['mon'], o: { mem: { c: ['uncontended  ~10 ns', 'contended    parking, microseconds', 'virtual + synchronized: pinned until 23, fine since 24'], hl: [1, 2] } }, note: '-Djdk.tracePinnedThreads=full   // diagnosis in 21–23, gone since 24', m: ['header → monitor', '-', 'parked'], v: 'Java 24: no pinning' },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'When something else fits better',
      p: ['**One number**: `AtomicInteger`, `AtomicLong`, or `LongAdder` for counters with many writers. **A map**: `ConcurrentHashMap` with `merge` and `compute`. **Only a flag**: `volatile`. **Passing on work**: `BlockingQueue`. **More control**: `ReentrantLock` offers `tryLock` with a timeout, interruptible waiting, fairness and several conditions, for which you must write `finally { unlock(); }`.',
        'For several fields that must fit together, `synchronized` with a private lock remains the best start: short, not to be forgotten, and shown clearly in every thread dump. And remember the limit: a Java lock works in **one** JVM. With three instances of your service behind a load balancer it does not prevent two withdrawals. There you need the database, with a transaction, `SELECT … FOR UPDATE` or a version column.'],
      c: ['warn', 'synchronized protects within one JVM. Across several instances you need the database.'], on: ['mon', 'data'], o: { mem: { c: ['counter → LongAdder   ·   map → ConcurrentHashMap', 'several fields → synchronized (lock)', 'several servers → database lock or version'], hl: [1, 2] } }, note: 'UPDATE account SET balance = balance - 80 WHERE id = ? AND balance >= 80', m: ['by case', '-', '-'], hub: [['sql', 'locking-deadlocks'], ['rest', 'optimistic-locking']] },
    { tag: 'RECAP', n: 'Rule table', h: 'synchronized in one table',
      p: ['`synchronized` takes the monitor of one specific object, releases it on every way out, and makes changes visible to the next owner. It protects data only if every access, reading or writing, uses the same lock, and if all steps that belong together lie in one block.',
        'What is still missing is the possibility to **wait**: the buffer is empty, and the consumer holds the lock and cannot go on. The next lesson shows `wait` and `notify`, which give up the monitor until the situation has changed.'],
      c: ['key', 'Same data, same lock, all accesses. Short, private, final.'], on: ['a', 'mon', 'b', 'data'], note: 'synchronized (lock) { check; change; }', m: ['one object', 'one thread', 'BLOCKED'],
      table: [['Question', 'Answer'], ['synchronized method locks', 'this'], ['static synchronized locks', 'the Class object'], ['Same thread enters again', 'allowed, counter rises'], ['Exception in the block', 'lock is released'], ['Do readers need the lock?', 'yes, for visibility'], ['Good lock object', 'private final Object'], ['Bad lock objects', 'String, Integer, changing fields'], ['contains + add', 'one block, or an atomic method'], ['Several servers', 'lock in the database']] },
  ],
  code: { title: 'JAVA', name: 'Account.java', noviz: true, local: 'it uses many real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static class Unsafe {
        long balance = 100;
        boolean withdraw(long amount) {
            if (balance < amount) return false;
            Thread.yield();                              // widens the gap that always exists
            balance -= amount;
            return true;
        }
    }

    static class Account {
        private final Object lock = new Object();        // guards balance and history
        private long balance;
        private final List<Long> history = new ArrayList<>();
        Account(long balance) { this.balance = balance; }

        boolean withdraw(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount " + amount);   // needs no lock
            synchronized (lock) {
                if (balance < amount) return false;      // check and
                balance -= amount;                       // act in one block
                history.add(-amount);
                return true;
            }
        }
        long balance() { synchronized (lock) { return balance; } }
        int bookings() { synchronized (lock) { return history.size(); } }
    }

    // start n threads at the same moment and wait for them
    static void race(int n, Runnable r) throws InterruptedException {
        CountDownLatch go = new CountDownLatch(1);
        Thread[] ts = new Thread[n];
        for (int i = 0; i < n; i++) {
            ts[i] = new Thread(() -> { try { go.await(); } catch (InterruptedException e) { return; } r.run(); });
            ts[i].start();
        }
        go.countDown();
        for (Thread t : ts) t.join();
    }

    public static void main(String[] args) throws Exception {
        boolean overdrawn = false;
        for (int i = 0; i < 2_000 && !overdrawn; i++) {
            Unsafe u = new Unsafe();
            race(2, () -> u.withdraw(80));
            overdrawn = u.balance < 0;
        }
        System.out.println("unsafe account overdrawn: " + overdrawn);

        Account acc = new Account(1_000);
        race(50, () -> { for (int i = 0; i < 100; i++) acc.withdraw(7); });
        System.out.println("safe account: " + acc.balance() + " after " + acc.bookings() + " withdrawals");

        // an exception releases the monitor
        Object lock = new Object();
        try { synchronized (lock) { throw new IllegalStateException(); } } catch (IllegalStateException e) { }
        System.out.println("still locked after exception: " + Thread.holdsLock(lock));

        // reentrancy: the same thread enters three times
        synchronized (lock) { synchronized (lock) { synchronized (lock) { System.out.println("entered three times"); } } }
    }
}`, out: `unsafe account overdrawn: true
safe account: 6 after 142 withdrawals
still locked after exception: false
entered three times` },
  codes: [
    { title: 'JAVA', name: 'WhichLock.java', noviz: true, local: 'it tests the exclusion of real threads', src: `public class Main {
    synchronized void one() { pause(); }
    synchronized void two() { }
    static synchronized void stat() { }
    void plain() { }

    static volatile boolean inside;
    static void pause() {
        inside = true;
        try { Thread.sleep(150); } catch (InterruptedException e) { }
    }

    // While thread 1 is in x.one(): does 'call' have to wait for it?
    static void test(String what, Runnable call) throws InterruptedException {
        inside = false;
        Thread t1 = new Thread(shared::one);
        t1.start();
        while (!inside) Thread.onSpinWait();
        Thread t2 = new Thread(call);
        t2.start();
        t2.join(75);                                         // half of the pause
        System.out.println(what + (t2.isAlive() ? "waits" : "runs at once"));
        t1.join(); t2.join();
    }
    static final Main shared = new Main(), other = new Main();

    public static void main(String[] args) throws Exception {
        test("same object, other synchronized method:  ", shared::two);
        test("another object, same class:              ", other::two);
        test("static synchronized method:              ", Main::stat);
        test("method without synchronized:             ", shared::plain);
        test("synchronized block on the same object:   ", () -> { synchronized (shared) { } });
        test("synchronized block on the Class object:  ", () -> { synchronized (Main.class) { } });
    }
}`, out: `same object, other synchronized method:  waits
another object, same class:              runs at once
static synchronized method:              runs at once
method without synchronized:             runs at once
synchronized block on the same object:   waits
synchronized block on the Class object:  runs at once` },
  ],
  quiz: [
    ['Which lock does a `static synchronized` method of `Account` take?', ['The monitor of this', 'The monitor of the Account.class object', 'A global lock of the JVM', 'None'], 1, 'A static method has no this, so it uses the Class object.'],
    ['Thread 1 is in the synchronized method `a.x()`. Which call must wait?', ['b.x() on another object', 'a.plain() without synchronized', 'A static synchronized method', 'a.y(), another synchronized method'], 3, 'Only a.y() asks for the same monitor, the one of a.'],
    ['Why does a getter need `synchronized` if the setter has it?', ['For visibility: otherwise it may read a stale value', 'So that it is faster', 'The compiler demands it', 'It does not need it'], 0, 'The guarantee holds only between releasing and obtaining the same monitor.'],
  ],
  cheat: ['Every object has a monitor; `synchronized (x)` takes the one of x.', 'Method: locks `this`; static method: locks the Class object.', 'Same data needs the same lock in all accesses, reads included.', 'Reentrant: the owner may enter again; a counter keeps track.', 'Released on every exit, exceptions included.', 'Use `private final Object lock`; never String, Integer or a changing field.', 'Check and act in one block; I/O and foreign code outside.', 'Pinning of virtual threads at synchronized: fixed in Java 24.'],
}),
'wait-notify': lesson({
  min: 23,
  learn: ['Wait for a condition without burning CPU', 'Write the guarded block: lock, `while`, `wait`, act, `notifyAll`', 'Explain why `wait` must release the monitor, and why `while` beats `if`', 'Choose between `notify` and `notifyAll`', 'Build a bounded producer–consumer buffer by hand', 'Wait with a time limit, and know the modern replacements'],
  met: ['Monitor', 'Wait set', 'Condition'],
  boxes: [['prod', 'Producer', 'user', 'put()'], ['mon', 'Monitor', 'lock', 'one owner'], ['set', 'Wait set', 'clock', 'threads in wait()'], ['cons', 'Consumer', 'gear', 'take()']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BUFFER', c: ['buffer: []  (capacity 2)', 'wait set: empty', 'owner: none'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The queue is empty. What should the consumer do now?',
      p: ['One thread receives orders and puts them into a buffer, another takes them out and prints invoices. If the buffer is empty, the consumer must wait, but for how long? It does not know when the next order comes. If the buffer is full, the producer must wait. This is the **producer–consumer problem**, the basis of every thread pool, log appender and message queue.',
        'Java’s answer from 1996 is three methods that every object has: `wait`, `notify` and `notifyAll`. Today you use `BlockingQueue` in applications, whose implementation does the same internally. Interviewers nevertheless like to have the buffer written by hand, since it shows within fifteen lines whether someone has understood monitors.'],
      c: ['key', 'wait/notify is about waiting for a condition that another thread brings about.'], on: ['prod', 'cons'], dim: ['set'], f: [['prod', 'mon', 'good', 'put'], ['mon', 'cons', 'good', 'take']], o: { mem: { hl: [0] } }, note: 'Order o = buffer.take();   // waits if there is none', m: ['-', '-', 'not empty'] },
    { tag: 'PROBLEM', n: 'Busy waiting', h: 'Asking again and again heats the CPU',
      p: ['`while (buffer.isEmpty()) { }` keeps one core at 100% to find out that nothing has happened. It may not even end: without synchronization the JIT compiler may read the field once and turn this into an endless loop. With `Thread.sleep(100)` inside, the CPU is spared, but each order now waits 50 ms on average, and the thread wakes ten times per second in vain.',
        'Worse still is asking **inside** `synchronized`. The consumer holds the monitor and loops; the producer needs the same monitor for `put` and never gets it. The condition can therefore never become true. What we need is a method that does two things in one step: give up the monitor, and sleep until somebody reports a change. This is exactly what `wait()` does.'],
      c: ['warn', 'A loop that waits while holding the lock keeps out the very thread that could end the wait.'], bad: ['cons', 'mon'], on: ['prod'], f: [['cons', 'mon', 'bad', 'holds'], ['prod', 'mon', 'bad', 'BLOCKED']], o: { mem: { c: ['consumer: holds the monitor, buffer empty, loops', 'producer: BLOCKED, wants to put', 'nobody moves'], hl: [0, 1] } }, note: 'synchronized (lock) { while (buffer.isEmpty()) { } }   // ✗ for ever', m: ['consumer', 'empty', 'never true'] },
    { tag: 'CONCEPT', n: 'wait', h: '`wait()` gives the monitor back and goes to sleep',
      p: ['Each object has, besides its monitor, a **wait set**. `lock.wait()` does the following: it puts the current thread into the wait set of `lock`, releases the monitor of `lock` **completely**, even after several reentrant entries, and parks the thread in `WAITING`. Releasing and waiting are one indivisible step, so no message can be lost in between.',
        'On waking, the thread does not simply run on. It must first **obtain the monitor again** and is in competition with all others; in this phase it is `BLOCKED`. Only then does `wait()` return, with the old entry count. Other locks that the thread holds are **not** released. Waiting while holding a second lock is therefore a typical cause of a standstill.'],
      c: ['key', 'wait(): enter the wait set + release this monitor, as one step. Before returning: obtain it again.'], on: ['set', 'mon'], f: [['cons', 'set', 'good', 'wait()'], ['prod', 'mon', 'good', 'can enter']], o: { mem: { c: ['owner: none (released)', 'wait set: consumer', 'buffer: []'], hl: [0, 1] } }, note: 'synchronized (lock) { while (buffer.isEmpty()) lock.wait(); … }', m: ['released', 'consumer', 'empty'] },
    { tag: 'CONCEPT', n: 'notify', h: '`notify` wakes, but hands over nothing',
      p: ['`lock.notify()` removes **one** arbitrary thread from the wait set, `notifyAll()` removes all. They do not release the monitor: the caller goes on to the end of its `synchronized` block, and only then can a woken thread enter. A `notify` without a waiting thread has no effect and is **not stored**. Whoever calls `wait` afterwards waits for the next one.',
        'From this comes the **lost wake-up**: the thread calls `wait` without checking the condition first, though the message was already sent. So the state belongs in a variable, such as “buffer is empty” or `ready`, and the message only says: “something has changed, look again”. `notify` carries no data and no reason.'],
      c: ['warn', 'A notify with nobody waiting is lost. Keep the state in a field, and check it before wait().'], on: ['prod', 'mon', 'set'], f: [['prod', 'set', 'good', 'notifyAll()'], ['set', 'mon', 'good', 'compete']], o: { mem: { c: ['producer: add, notifyAll, still the owner', 'consumer: wait set → BLOCKED', 'producer leaves the block → consumer may enter'], hl: [1, 2] } }, note: 'synchronized (lock) { buffer.add(x); lock.notifyAll(); }   // released only here: }', m: ['producer', '→ empty', 'not empty'] },
    { tag: 'THEORY', n: 'Why synchronized', h: 'Why `wait` outside `synchronized` throws an exception',
      p: ['`wait`, `notify` and `notifyAll` require the caller to own the monitor of this very object. If not, they throw `IllegalMonitorStateException: current thread is not owner`. This happens also if you lock one object and wait on another: `synchronized (a) { b.wait(); }`, or with a bare `wait()` in a block that locks `lock`, since it means `this.wait()`.',
        'The rule has a reason. Suppose the consumer checked `isEmpty()` without a lock, found it true, and were interrupted before `wait()`. The producer puts an element in and calls `notify`; nobody waits yet. The consumer now calls `wait` and sleeps, although the buffer is full. Only the common monitor makes “check and go to sleep” indivisible for the producer.'],
      c: ['key', 'The check and the wait must be one step for others. That is why the monitor is compulsory.'], bad: ['cons'], on: ['mon'], o: { mem: { c: ['consumer: isEmpty() → true', 'producer: add, notify → nobody is waiting', 'consumer: wait() → sleeps, though the buffer is full'], hl: [2] } }, note: 'IllegalMonitorStateException: current thread is not owner', m: ['required', '-', 'checked under the lock'] },
    { tag: 'SOLUTION', n: 'Guarded block', h: 'The pattern that always has the same form',
      p: ['Waiting side: `synchronized (lock) { while (!condition) lock.wait(); act(); }`. Reporting side: `synchronized (lock) { change(); lock.notifyAll(); }`. Four points: the same lock on both sides, the condition in a `while`, the action in the same block as the check, and the message after the change. This is called a **guarded block**.',
        'Deviations are nearly always errors. If `act()` comes after the closing brace, another thread may have emptied the buffer again. If the change happens outside the lock, the waiting thread may not see it. Learn the form by heart; in an interview, write it down first and fill in the condition and the action afterwards.'],
      c: ['tip', 'lock → while (!condition) wait → act → notifyAll. Always in this order, in one block.'], on: ['prod', 'mon', 'set', 'cons'], o: { mem: { c: ['1 synchronized (lock)', '2 while (!condition) lock.wait();', '3 act, 4 lock.notifyAll()'], hl: [1] } }, note: 'synchronized (lock) { while (buffer.isEmpty()) lock.wait(); T x = buffer.remove(); lock.notifyAll(); return x; }', m: ['held, except in wait', '-', 'true when acting'] },
    { tag: 'THEORY', n: 'while, not if', h: 'Three reasons why the condition must be checked again',
      p: ['**1. Others are faster.** Two consumers wait, the producer adds one element and calls `notifyAll`. Both wake, the first takes the element, the second gets the monitor afterwards and finds an empty buffer. With `if` it calls `remove()` and gets a `NoSuchElementException`. **2. The message meant something else.** Producers and consumers wait on the same object, and any message wakes both kinds.',
        '**3. Spurious wakeups.** The specification permits `wait()` to return **without** any notification, as the operating systems beneath allow it. It is rare, and cannot be provoked, but it is allowed, so correct code must expect it. A `while` loop covers all three cases at no cost. An `if` in front of a `wait()` is an error, without exception.'],
      c: ['key', 'After wait() returns, you know only that you own the monitor. Nothing is known about the condition.'], bad: ['cons'], on: ['set', 'mon'], o: { mem: { c: ['C1 wakes, takes the element', 'C2 wakes, buffer is empty again', 'if: remove() on empty ✗     while: waits again ✓'], hl: [2] } }, note: 'if (buffer.isEmpty()) lock.wait();   // ✗ always while', m: ['obtained again', '-', 'open!'] },
    { tag: 'CODE', n: 'The buffer', h: 'A bounded buffer in fifteen lines',
      p: ['The demo contains the complete class: an `ArrayDeque`, a capacity, and two synchronized methods. `put` waits **while the buffer is full**, adds and notifies. `take` waits **while it is empty**, removes and notifies. The limit is important: without it a fast producer fills the heap until `OutOfMemoryError`. With it, the producer is slowed down to the speed of the consumer: **backpressure**.',
        'Both methods declare `throws InterruptedException` and simply let it pass, so that a waiting thread can be stopped. `wait()` then obtains the monitor again before the exception leaves the block; the state is untouched, since nothing has been changed yet. That is the beauty of the order “first wait, then act”.'],
      c: ['key', 'Bounded buffer = two conditions on one monitor: not full for put, not empty for take.'], on: ['prod', 'mon', 'cons'], f: [['prod', 'mon', 'good', 'put'], ['mon', 'cons', 'good', 'take']], o: { mem: { c: ['buffer: [o1, o2]  full', 'producer waits: while (size == capacity)', 'consumer takes o1 → notifyAll → producer goes on'], hl: [0, 2] } }, note: 'synchronized void put(T x) throws InterruptedException { while (q.size() == cap) wait(); q.add(x); notifyAll(); }', m: ['this', 'producer', 'not full'] },
    { tag: 'TRADE-OFF', n: 'notify or notifyAll', h: 'Why `notifyAll` is the safe choice',
      p: ['`notify` wakes one thread, and you cannot choose which. In the buffer, producers and consumers wait in the same set. If a consumer takes an element and its `notify` happens to hit another **consumer**, that one sees an empty buffer and goes back to sleep. The producer that could go on was not woken, the message is used up, and all threads sleep for ever although there is work.',
        '`notify` is correct only if **all** waiting threads wait for the same condition **and** each change lets just one of them proceed. Otherwise use `notifyAll`. Its price is that 50 threads wake and 49 go back to sleep, the “thundering herd”; this matters only with many waiting threads. If it does, take a `ReentrantLock` with two `Condition` objects, `notFull` and `notEmpty`.'],
      c: ['warn', 'notify with mixed waiters can hit the wrong one, and then everybody sleeps.'], bad: ['set'], on: ['prod', 'cons'], o: { mem: { c: ['wait set: [C2, P1]', 'C1 takes, notify() → hits C2 → empty, waits again', 'P1 is never woken → standstill'], hl: [1, 2] } }, note: 'lock.notifyAll();   // in doubt, always', m: ['-', 'mixed', 'two kinds'],
      table: [['', 'notify', 'notifyAll'], ['Wakes', 'one, arbitrary', 'all'], ['Correct if', 'same condition for all, one can proceed', 'always'], ['Risk', 'standstill', 'superfluous wake-ups'], ['Default', 'no', 'yes']] },
    { tag: 'CONCEPT', n: 'With a time limit', h: '`wait(ms)` does not tell you why it returned',
      p: ['`lock.wait(500)` ends after a message, after about 500 ms, or spuriously, and returns `void`. You do not know which. Simply writing `while (!ready) lock.wait(500);` does not limit anything, since the loop begins a new 500 ms each time. You need a **deadline**: calculate the end once, and wait for the remaining time in each round.',
        'Use `System.nanoTime()` for it, not `currentTimeMillis()`: the wall clock may be set back by a time server. Be careful with the remaining time: `wait(0)` means **without limit**, not “do not wait”. So check for `remaining <= 0` before and round up to at least one millisecond. The second tab shows the complete method `await(timeout)`, which returns a boolean.'],
      c: ['warn', 'wait(0) waits for ever. Compute the remaining time and stop at ≤ 0 yourself.'], on: ['set', 'cons'], o: { mem: { c: ['deadline = nanoTime() + timeout   (once)', 'left = deadline − nanoTime()', 'left ≤ 0 → return false   ·   else wait(left)'], hl: [0, 2] } }, note: 'long left = deadline - System.nanoTime(); if (left <= 0) return false; TimeUnit.NANOSECONDS.timedWait(lock, left);', m: ['released', 'TIMED_WAITING', 'or time is up'] },
    { tag: 'CASE', n: 'Stopping', h: 'How does the consumer learn that nothing more will come?',
      p: ['When the producer is finished, the consumer waits in `take()` for ever, and the program does not end. There are two clean solutions. A **closed flag** belongs to the condition: `while (queue.isEmpty() && !closed) wait();` and afterwards: if the queue is empty, it must be closed, so return “end”. `close()` sets the flag and calls `notifyAll()`; with `notify`, only one of several consumers would wake.',
        'The other one is a **poison pill**: a special element such as `STOP` at the end of the queue. The consumer ends when it reads it. With several consumers you need one per consumer, or each puts it back. Both process everything that was put in before. An `interrupt`, by contrast, ends at once and leaves elements lying, the right choice for an abort, not for a normal end.'],
      c: ['tip', 'Make “closed” part of the waiting condition, and wake everybody with notifyAll().'], on: ['prod', 'cons', 'set'], f: [['prod', 'set', 'good', 'close + notifyAll']], o: { mem: { c: ['while (queue.isEmpty() && !closed) wait();', 'if (queue.isEmpty()) return null;   // closed and drained', 'close(): closed = true; notifyAll();'], hl: [0, 2] } }, note: 'synchronized void close() { closed = true; notifyAll(); }', m: ['-', 'all consumers', 'not empty or closed'] },
    { tag: 'VERSION', n: 'Modern tools', h: 'What you write instead at work',
      p: ['Since Java 5 there is `java.util.concurrent`. The buffer is an `ArrayBlockingQueue`, with `put`, `take`, and `offer` and `poll` with a time limit. “Wait until N things have happened” is a `CountDownLatch`, “at most N at the same time” a `Semaphore`, “wait for a result” a `CompletableFuture`. All have been tested by thousands of projects, and their names say what is meant.',
        '“Effective Java” puts it thus: there is seldom a reason for `wait` and `notify` in new code. If you need an own condition, use `ReentrantLock` with `Condition`: `await`, `signal` and `signalAll` follow the same rules, `while` loop included, and several conditions per lock allow a precise `signal`. Beware of the trap: on a `Condition`, `wait()` also exists, inherited from `Object`, and throws.'],
      c: ['key', 'In applications: BlockingQueue, CountDownLatch, Semaphore. In interviews: wait and notifyAll.'], on: ['mon', 'set'], o: { mem: { c: ['buffer       → ArrayBlockingQueue', 'N events     → CountDownLatch', 'own condition → ReentrantLock + Condition.await()'], hl: [0] } }, note: 'BlockingQueue<Order> q = new ArrayBlockingQueue<>(100); q.put(o); Order x = q.take();', m: ['Lock', 'Condition', 'by name'], v: 'Java 5', hub: [['sys', 'concurrency-primitives']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What they ask, and the short answers',
      p: ['**Why are `wait` and `notify` in `Object` and not in `Thread`?** Since every object can be a lock, and one waits for a message on this object, not on a thread. **Why `while`?** Other threads, other conditions, spurious wakeups. **Does `notify` release the lock?** No, only the end of the block does. **Difference from `sleep`?** `sleep` keeps the lock and waits for time.',
        'Popular exercises: the bounded buffer; two threads that print odd and even numbers in turn; three threads that print A, B, C in a cycle. All are guarded blocks with a state variable: `while (turn != me) lock.wait(); print; turn = next; lock.notifyAll();`. Use `notifyAll`, as `notify` may hit a thread whose turn it is not.'],
      c: ['tip', 'Printing in turn = one shared field “turn” plus a guarded block. Nothing else.'], on: ['mon', 'set'], o: { mem: { c: ['turn = 0 → A prints, turn = 1, notifyAll', 'turn = 1 → B prints, turn = 2, notifyAll', 'turn = 2 → C prints, turn = 0, notifyAll'], hl: [0] } }, note: 'while (turn != me) lock.wait();', m: ['one at a time', 'the others', 'turn == me'] },
    { tag: 'RECAP', n: 'Rule table', h: 'wait and notify in one table',
      p: ['`wait` releases the monitor and sleeps in one step; `notifyAll` wakes all who must check their condition again. State lives in fields, messages are only hints. With `while`, one common lock and `notifyAll`, the pattern is correct; each deviation needs a proof.',
        'Waiting has a dark side: if everybody waits for somebody else, nobody goes on. The next lesson treats deadlock, livelock and starvation, how to find them in a thread dump, and how to design so that they cannot arise.'],
      c: ['key', 'lock, while, wait, act, notifyAll. And at work: BlockingQueue.'], on: ['prod', 'mon', 'set', 'cons'], note: 'wait · notify · notifyAll · while', m: ['released in wait', 'WAITING', 'while'],
      table: [['Rule', 'Reason'], ['Call under synchronized', 'otherwise IllegalMonitorStateException'], ['while, not if', 'others, mixed conditions, spurious'], ['notifyAll, not notify', 'notify may hit the wrong one'], ['State in a field', 'messages are not stored'], ['Act inside the block', 'the condition holds only there'], ['Deadline for time limits', 'wait(ms) returns without a reason'], ['wait(0)', 'for ever'], ['In new code', 'BlockingQueue, CountDownLatch, Condition']] },
  ],
  code: { title: 'JAVA', name: 'BoundedBuffer.java', noviz: true, local: 'it needs real threads that wait for each other', src: `import java.util.*;

public class Main {
    static class BoundedBuffer<T> {
        private final Deque<T> queue = new ArrayDeque<>();     // guarded by this
        private final int capacity;
        private boolean closed;
        private int highest;
        BoundedBuffer(int capacity) { this.capacity = capacity; }

        synchronized void put(T x) throws InterruptedException {
            while (queue.size() == capacity) wait();           // full: give up the monitor and sleep
            if (closed) throw new IllegalStateException("closed");
            queue.addLast(x);
            highest = Math.max(highest, queue.size());
            notifyAll();                                       // a consumer may go on
        }

        /** Returns the next element, or null once the buffer is closed and empty. */
        synchronized T take() throws InterruptedException {
            while (queue.isEmpty() && !closed) wait();
            if (queue.isEmpty()) return null;
            T x = queue.removeFirst();
            notifyAll();                                       // a producer may go on
            return x;
        }

        synchronized void close() { closed = true; notifyAll(); }
        synchronized int highest() { return highest; }
    }

    public static void main(String[] args) throws Exception {
        BoundedBuffer<Integer> buffer = new BoundedBuffer<>(2);
        long[] sums = new long[3];
        Thread[] consumers = new Thread[3];
        for (int c = 0; c < 3; c++) {
            int me = c;
            consumers[c] = new Thread(() -> {
                try {
                    for (Integer x; (x = buffer.take()) != null; ) sums[me] += x;
                } catch (InterruptedException e) { /* asked to stop */ }
            });
            consumers[c].start();
        }
        Thread[] producers = new Thread[2];
        for (int p = 0; p < 2; p++) {
            int from = p * 5_000 + 1;
            producers[p] = new Thread(() -> {
                try {
                    for (int i = from; i < from + 5_000; i++) buffer.put(i);
                } catch (InterruptedException e) { /* asked to stop */ }
            });
            producers[p].start();
        }
        for (Thread t : producers) t.join();
        buffer.close();                                        // all consumers end by themselves
        for (Thread t : consumers) t.join();
        System.out.println("sum of everything taken: " + (sums[0] + sums[1] + sums[2]));
        System.out.println("expected:                " + 10_000L * 10_001 / 2);
        System.out.println("never more than capacity: " + (buffer.highest() <= 2));
        System.out.println("take() after the end: " + buffer.take());
    }
}`, out: `sum of everything taken: 50005000
expected:                50005000
never more than capacity: true
take() after the end: null` },
  codes: [
    { title: 'JAVA', name: 'Turns.java', noviz: true, local: 'it needs real threads that wait for each other', src: `import java.util.concurrent.TimeUnit;

public class Main {
    // Three threads print in a fixed cycle
    static class Turns {
        private int turn = 0;
        synchronized void print(int me, int of, String s) throws InterruptedException {
            while (turn != me) wait();
            System.out.print(s);
            turn = (turn + 1) % of;
            notifyAll();                                       // notify() could hit the wrong thread
        }
    }

    // An event that can be awaited with a time limit
    static class Event {
        private boolean happened;                              // the state: a late waiter sees it too
        synchronized void fire() { happened = true; notifyAll(); }
        synchronized boolean await(long timeout, TimeUnit unit) throws InterruptedException {
            long deadline = System.nanoTime() + unit.toNanos(timeout);
            while (!happened) {
                long left = deadline - System.nanoTime();
                if (left <= 0) return false;                   // never call wait(0): it has no limit
                TimeUnit.NANOSECONDS.timedWait(this, left);
            }
            return true;
        }
    }

    public static void main(String[] args) throws Exception {
        Turns turns = new Turns();
        String[] letters = {"A", "B", "C"};
        Thread[] ts = new Thread[3];
        for (int i = 0; i < 3; i++) {
            int me = i;
            ts[i] = new Thread(() -> {
                try { for (int k = 0; k < 4; k++) turns.print(me, 3, letters[me]); } catch (InterruptedException e) { }
            });
        }
        ts[2].start(); ts[1].start(); ts[0].start();           // the order of start does not matter
        for (Thread t : ts) t.join();
        System.out.println();

        Event ready = new Event();
        System.out.println("nobody fires: " + ready.await(50, TimeUnit.MILLISECONDS));
        new Thread(ready::fire).start();
        System.out.println("fired:        " + ready.await(5, TimeUnit.SECONDS));
        System.out.println("fired before: " + ready.await(0, TimeUnit.SECONDS));

        Object a = new Object(), b = new Object();
        try { synchronized (a) { b.notifyAll(); } }
        catch (IllegalMonitorStateException e) { System.out.println("wrong object: " + e.getMessage()); }
    }
}`, out: `ABCABCABCABC
nobody fires: false
fired:        true
fired before: true
wrong object: current thread is not owner` },
  ],
  quiz: [
    ['What does `lock.wait()` do with the monitor of `lock`?', ['It keeps it', 'It releases it and obtains it again before returning', 'It passes it to the thread that calls notify', 'It destroys it'], 1, 'Only so can another thread enter and change the condition.'],
    ['Why must the condition be checked in a `while` loop?', ['It is faster', 'The compiler demands it', 'So that notify can be omitted', 'It may no longer hold after waking, and wait may return without a message'], 3, 'Others can be faster, the message may have meant others, and spurious wakeups are allowed.'],
    ['When may a thread woken by `notify()` go on?', ['When the notifying thread has left its synchronized block and the monitor is obtained', 'Immediately', 'After 1 ms', 'When the notifying thread ends'], 0, 'notify does not release the monitor; the woken thread must compete for it.'],
  ],
  cheat: ['`wait`: into the wait set and release the monitor, in one step.', 'Pattern: lock, `while (!condition) wait()`, act, `notifyAll()`.', '`while`, never `if`: others, mixed conditions, spurious wakeups.', '`notify` releases nothing, and is lost if nobody waits.', 'Without the monitor: IllegalMonitorStateException.', '`notifyAll` by default; `notify` only with one kind of waiter.', 'Time limit: a deadline with nanoTime; `wait(0)` is for ever.', 'In new code: BlockingQueue, CountDownLatch, Semaphore, Condition.'],
}),
'liveness': lesson({
  min: 23,
  learn: ['Explain the four conditions of a deadlock and break one of them', 'Prevent deadlocks with a fixed lock order or `tryLock`', 'Find a deadlock in a `jstack` dump in one minute', 'Know the deadlocks no tool reports: pools, virtual threads, databases', 'Recognise livelock and starvation', 'Design code that rarely needs two locks'],
  met: ['Threads', 'State', 'CPU'],
  boxes: [['t1', 'pay-1', 'user', 'Ana → Ben'], ['la', 'Lock: Ana', 'lock', 'account 1'], ['lb', 'Lock: Ben', 'lock', 'account 2'], ['t2', 'pay-2', 'user', 'Ben → Ana']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO HOLDS WHAT', c: ['pay-1: holds Ana, wants Ben', 'pay-2: holds Ben, wants Ana', 'both wait for ever'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'No error, no CPU load, and yet nothing works any more',
      p: ['Friday evening: the payment service no longer answers. CPU at 1%, plenty of memory, no exception in the log. After a restart everything works, until Monday. What happened: Ana transferred money to Ben at the same millisecond in which Ben transferred money to Ana. Each thread locked one account and waits for the other one. Both will wait until the process ends.',
        'So far we asked whether the result is **right** (safety). Now we ask whether there is a result **at all** (liveness). Three things can go wrong: **deadlock**, where threads wait for each other in a circle; **livelock**, where they are busy but make no progress; and **starvation**, where one never gets its turn. Too few locks cost safety, too many or careless ones cost liveness.'],
      c: ['key', 'Safety: nothing bad happens. Liveness: something good happens eventually.'], bad: ['la', 'lb'], on: ['t1', 't2'], f: [['t1', 'la', 'good', 'holds'], ['t1', 'lb', 'bad', 'wants'], ['t2', 'lb', 'good', 'holds']], o: { mem: { hl: [2] } }, note: 'transfer(ana, ben)   ‖   transfer(ben, ana)', m: ['2 stuck', 'BLOCKED', '≈ 0%'] },
    { tag: 'PROBLEM', n: 'The classic', h: 'Two locks in opposite order',
      p: ['`void transfer(Account from, Account to, long n) { synchronized (from) { synchronized (to) { … } } }` looks exemplary: both accounts are locked, so nobody sees a half-finished transfer. But the order of the locks depends on the **arguments**. `transfer(ana, ben)` takes Ana first, `transfer(ben, ana)` takes Ben first. If both get their first lock, neither gets the second.',
        'It does not happen on each such call. The two must overlap within microseconds; otherwise one just finishes before the other. That is why it survives all tests and strikes under load. The code need not be so visible either: a synchronized method that calls a synchronized method of **another** object also takes two locks, and the second is easily overlooked.'],
      c: ['warn', 'Nested locks whose order depends on arguments are a deadlock waiting for load.'], bad: ['t1', 't2'], on: ['la', 'lb'], f: [['t1', 'lb', 'bad', 'waits'], ['t2', 'la', 'bad', 'waits']], o: { mem: { c: ['pay-1: lock(ana) ✓ … lock(ben) ⏳', 'pay-2: lock(ben) ✓ … lock(ana) ⏳', 'a circle: pay-1 → ben → pay-2 → ana → pay-1'], hl: [2] } }, note: 'synchronized (from) { synchronized (to) { … } }   // ✗', m: ['2', 'BLOCKED', '0%'] },
    { tag: 'THEORY', n: 'Four conditions', h: 'A deadlock needs all four at once (Coffman, 1971)',
      p: ['**1. Mutual exclusion**: a resource belongs to only one at a time. **2. Hold and wait**: a thread holds one resource and waits for a further one. **3. No preemption**: nobody can take it away; a monitor is released by its owner only. **4. Circular wait**: A waits for B, B for C, C for A. If just **one** is missing, there is no deadlock.',
        'This gives you the list of remedies, and a good answer in an interview. Against 1: do not share, immutable data, `ConcurrentHashMap`. Against 2: take everything at once, or only one lock at a time. Against 3: `tryLock` with a time limit, and give back what you have. Against 4: all take the locks in the **same order**. The last one is the most common solution by far.'],
      c: ['key', 'Mutual exclusion, hold and wait, no preemption, circular wait. Break one and the deadlock is impossible.'], on: ['t1', 't2', 'la', 'lb'], o: { mem: { c: ['1 exclusion → share nothing', '2 hold+wait → one lock at a time', '3 no preemption → tryLock(timeout)', '4 circle → fixed order'], hl: [3] } }, note: 'deadlock ⇔ all four conditions hold', m: ['≥ 1', '-', '-'],
      table: [['Condition', 'Break it with'], ['Mutual exclusion', 'immutable data, atomics, no sharing'], ['Hold and wait', 'one lock at a time, or all at once'], ['No preemption', 'tryLock with a limit, then release'], ['Circular wait', 'global lock order']] },
    { tag: 'SOLUTION', n: 'Lock order', h: 'Everybody takes the locks in the same order',
      p: ['Choose a property that is unique and never changes, such as the account number, and lock the smaller one first, regardless of the direction of the transfer: `Account first = a.id < b.id ? a : b;`. Now `transfer(ana, ben)` and `transfer(ben, ana)` both begin with Ana. One wins, the other waits, holding nothing. A circle cannot arise, since on it somebody would have to go from a larger to a smaller number.',
        'The order must be **total and stable**. The balance is unsuitable, as it changes. `System.identityHashCode` is not unique, so equal values need a third “tie” lock. If both accounts are the same one, reentrancy helps, but the case deserves a check of its own. For classes in layers the rule may be: controller before service before cache, never upwards. Write it down, for the compiler does not know it.'],
      c: ['key', 'Order by a unique, unchangeable key. Both directions then start with the same lock.'], on: ['t1', 'la', 'lb'], dim: ['t2'], f: [['t1', 'la', 'good', '1.'], ['t1', 'lb', 'good', '2.'], ['t2', 'la', 'bad', 'waits, holds nothing']], o: { mem: { c: ['ana.id = 1, ben.id = 2', 'transfer(ana, ben): lock 1, lock 2', 'transfer(ben, ana): lock 1, lock 2'], hl: [1, 2] } }, note: 'Account first = from.id < to.id ? from : to, second = first == from ? to : from;', m: ['1 waits', 'BLOCKED briefly', '-'] },
    { tag: 'SOLUTION', n: 'tryLock', h: 'If there is no order: try, and give back',
      p: ['Sometimes you do not know the order in advance, or foreign code decides it. `ReentrantLock.tryLock(50, MILLISECONDS)` tries for a limited time and returns `false`. Then you release **everything** you hold, wait a short random time and start again. After a few attempts you give up with a clear error. So condition 3 is broken: nobody clings to anything for ever.',
        'This is more laborious: each `tryLock` needs its `finally`, repetitions cost time under load, and without the random pause a livelock threatens. But the program tells you “account busy, please try again” rather than hanging silently. `synchronized` cannot do this, as it waits without limit and without reacting to an interrupt. That is one of the few good reasons for `ReentrantLock`.'],
      c: ['tip', 'tryLock fails → release all → random pause → again, with an upper limit on attempts.'], on: ['t1', 'la'], f: [['t1', 'lb', 'bad', 'false after 50 ms']], o: { mem: { c: ['lock Ana ✓, tryLock Ben ✗ after 50 ms', 'unlock Ana → pay-2 can finish', 'pause 0–10 ms at random, again'], hl: [1] } }, note: 'if (b.lock.tryLock(50, MILLISECONDS)) try { … } finally { b.lock.unlock(); }', m: ['-', 'TIMED_WAITING', 'retries'] },
    { tag: 'CASE', n: 'jstack', h: 'Find it in the dump in one minute',
      p: ['`jps` shows the process number, `jstack <pid>` or `jcmd <pid> Thread.print` prints all threads. For monitors and `ReentrantLock`, the JVM searches for circles itself and writes at the end: **`Found one Java-level deadlock`**, with the names, the locks and the lines of code. The second tab shows genuine output. In a container: `kubectl exec <pod> -- jcmd 1 Thread.print`.',
        'In the individual entries look for the pair `- locked <0x…1deb8>` and `- waiting to lock <0x…1dec8>`. The address that one waits for is held by another, and so you follow the chain. Make **three dumps** at intervals of five seconds: a thread that stands in the same place in all of them is stuck. Take the dumps **before** the restart, or the evidence is lost.'],
      c: ['tip', 'Service hangs: first jcmd <pid> Thread.print, three times, only then restart.'], on: ['la', 'lb'], bad: ['t1', 't2'], o: { mem: { c: ['"pay-1" … - waiting to lock <…1dec8>  - locked <…1deb8>', '"pay-2" … - waiting to lock <…1deb8>  - locked <…1dec8>', 'Found 1 deadlock.'], hl: [0, 1] } }, note: 'jcmd <pid> Thread.print   |   jstack <pid>', m: ['named', 'BLOCKED (on object monitor)', '-'] },
    { tag: 'CONCEPT', n: 'From the program', h: 'Detect it automatically with `ThreadMXBean`',
      p: ['`ManagementFactory.getThreadMXBean().findDeadlockedThreads()` returns the IDs of the threads in a circle, or `null`. A task that runs once a minute can log this with stack traces and set a metric, so that an alarm is raised rather than a customer calling. The demo does just this. The search briefly stops all threads, so do not run it each second.',
        'Resolving is not possible: a thread that is `BLOCKED` at `synchronized` does not react to `interrupt`. Only a restart helps, for instance through a failing liveness probe in Kubernetes. But make sure that the dump is written before. Note the name of the older method `findMonitorDeadlockedThreads`: it knows only `synchronized`, not `ReentrantLock`.'],
      c: ['key', 'You can detect a deadlock at run time but not resolve it. Prevention is the only cure.'], on: ['t1', 't2'], bad: ['la', 'lb'], o: { mem: { c: ['findDeadlockedThreads() → [26, 27] or null', 'log + metric + alarm', 'then restart; the code must be changed'], hl: [0] } }, note: 'long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();', m: ['ids', 'BLOCKED', 'short stop'] },
    { tag: 'PROBLEM', n: 'Invisible ones', h: 'Deadlocks that no tool reports',
      p: ['**Pool starvation**: a task in a pool of one thread submits a second task to the **same** pool and calls `get()`. The second waits in the queue for a free thread; the only one is waiting for the second. No lock is involved, so `jstack` says nothing; you see only `WAITING` in `FutureTask.get`. The same occurs with connection pools: each thread holds one connection and needs a second.',
        '**Virtual threads**: `jstack` and `findDeadlockedThreads` do not consider them, and `Thread.print` shows them at most while they are mounted. `jcmd <pid> Thread.dump_to_file` writes them all; in JDK 25 with the lines `locked` and `waiting to lock`, but you must look for the circle yourself. **Databases and several services** also form circles; a database detects its own and aborts one transaction, whereas between services only time limits help.'],
      c: ['warn', 'Never wait with get() in a pool thread for a task in the same bounded pool.'], bad: ['t1'], dim: ['la', 'lb'], o: { mem: { c: ['pool(1): task A runs, submits B, A.get() waits', 'B is in the queue, no thread free', 'jstack: WAITING, no “deadlock” message'], hl: [1, 2] } }, note: 'pool.submit(() -> pool.submit(inner).get());   // ✗ with a full pool', m: ['1 of 1', 'WAITING', '0%'], hub: [['sql', 'locking-deadlocks'], ['sys', 'lld-thread-pool']] },
    { tag: 'CONCEPT', n: 'Livelock', h: 'Livelock: everybody is polite and nobody gets through',
      p: ['Two people meet in a corridor, both step aside to the same side, then both to the other. In code: two threads each take one lock, fail at the second with `tryLock`, release, wait exactly 10 ms, and begin again **in step**. Nobody is blocked; the threads are `RUNNABLE`, the CPU works, the log fills with “retry”, and yet no transfer is ever completed.',
        'A relative is the message that always fails and is put back at the front of the queue, a “poison message”. The remedy is **randomness** and **limits**: a pause with jitter, growing with each attempt, a maximum number of attempts, and for messages a dead letter queue. The same rule holds for retries between services, where equal pauses lead to waves of requests.'],
      c: ['key', 'Deadlock: waiting, no CPU. Livelock: working, no progress. Break the symmetry with random pauses.'], bad: ['t1', 't2'], f: [['t1', 'lb', 'bad', 'retry'], ['t2', 'la', 'bad', 'retry']], o: { mem: { c: ['both: lock first → tryLock second ✗ → release → 10 ms', 'both again, at the same time …', 'remedy: sleep(random(0, 10 · 2ⁿ))'], hl: [1, 2] } }, note: 'Thread.sleep(ThreadLocalRandom.current().nextLong(1, 10L << attempt));', m: ['2 busy', 'RUNNABLE / TIMED_WAITING', 'high'] },
    { tag: 'CONCEPT', n: 'Starvation', h: 'Starvation: one never gets its turn',
      p: ['A thread starves when others constantly overtake it. `synchronized` and the standard `ReentrantLock` are **unfair**: a thread that arrives right when the lock is released may take it before those that have waited for a long time. This is intended, as it saves a context switch and increases throughput. Usually chance evens it out. If one thread releases a lock and takes it again at once in a loop, others may wait very long.',
        'Further causes are a lock held for seconds, readers who come incessantly while a writer waits, and pools in which long reports occupy all threads so that short requests find none. Remedies: short critical sections, `new ReentrantLock(true)` for a fair order at noticeably lower throughput, and above all **separate pools** for long and short work.'],
      c: ['tip', 'Most starvation in practice: slow tasks fill a shared pool. Separate the pools.'], on: ['t1'], bad: ['t2'], f: [['t1', 'la', 'good', 'again and again'], ['t2', 'la', 'bad', 'waits']], o: { mem: { c: ['pay-1: lock, unlock, lock, unlock …', 'pay-2: waiting since 8 s', 'new ReentrantLock(true): in order of arrival, but slower'], hl: [1] } }, note: 'new ReentrantLock(true)   // fair', m: ['1 waits', 'BLOCKED', 'normal'] },
    { tag: 'TRADE-OFF', n: 'Open calls', h: 'Never call foreign code while holding a lock',
      p: ['`synchronized void setPrice(p) { price = p; for (Listener l : listeners) l.changed(p); }` holds its lock during the calls. You do not know what a listener does. If it takes a lock of its own, and another thread goes the opposite way, from there to `getPrice()`, the circle is closed, spread over two classes whose authors never spoke to each other. That is how most real deadlocks arise.',
        'The solution is called an **open call**: under the lock, only change the state and copy what you need; after the block, call the listeners with the copy. `CopyOnWriteArrayList` does this copying for you. The same holds for overridable methods, for `computeIfAbsent` with a function that touches the same map, and for every remote call. Whoever holds only one lock at a time cannot be part of a circle of locks.'],
      c: ['key', 'Under the lock: change and copy. After the lock: call.'], on: ['t1', 'la'], dim: ['lb'], o: { mem: { c: ['synchronized { price = p; copy = List.copyOf(listeners); }', 'lock released', 'for (Listener l : copy) l.changed(p);'], hl: [0, 2] } }, note: 'List<Listener> copy; synchronized (lock) { price = p; copy = List.copyOf(listeners); } copy.forEach(…)', m: ['-', 'holds 0–1 locks', '-'] },
    { tag: 'CASE', n: 'Design', h: 'The best deadlock is the one your design excludes',
      p: ['Check in this order. **No lock**: immutable objects, local variables, `ConcurrentHashMap.compute`, atomics. **One lock**: for two accounts, a single lock for the whole bank is perhaps fast enough; measure before you refine. **One owner**: all changes to an account go through one queue that one thread processes, so there is nothing to lock. **Several locks**: only with a documented order.',
        'In business applications the state is usually in the database, and there the same rules apply: change rows in a fixed order, for instance sorted by id, keep transactions short, and repeat after a deadlock error. A time limit belongs to every wait, whether for a lock, a connection or a reply. It does not turn a wrong design into a right one, but a standstill into an error message.'],
      c: ['tip', 'Every wait gets a limit. A clear error is better than silence.'], on: ['t1', 't2', 'la', 'lb'], o: { mem: { c: ['no lock > one lock > one owner thread > ordered locks', 'database: ORDER BY id FOR UPDATE, short transactions', 'every wait: a time limit'], hl: [0] } }, note: 'SELECT … FROM account WHERE id IN (1, 2) ORDER BY id FOR UPDATE', m: ['-', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: '“Write a deadlock. Now repair it.”',
      p: ['For the first part: two lock objects, two threads, opposite order, and between the two locks a **latch** or a short `sleep`, so that it happens reliably. Then name the four conditions, and repair it by the order of the locks. Mention `tryLock` as the alternative, and say how you would find the problem in production: `jcmd Thread.print`, three dumps, then read the lock addresses.',
        'Follow-up questions: “Can a single thread deadlock?” With a monitor no, as it is reentrant; with `join()` on itself, or a non-reentrant lock such as a `Semaphore(1)`, yes. “Does `volatile` help?” No, it concerns visibility. “Difference from livelock?” The CPU. “What does the database do?” It detects the circle and aborts a transaction, and your code must repeat it.'],
      c: ['tip', 'Structure: example → four conditions → lock order → tryLock → how to diagnose.'], on: ['t1', 't2'], o: { mem: { c: ['1 example with a latch', '2 four conditions', '3 order by id, or tryLock', '4 jcmd Thread.print'], hl: [2] } }, note: 'Thread.currentThread().join();   // one thread, waits for itself for ever', m: ['2', 'BLOCKED', '0%'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Liveness in one table',
      p: ['A deadlock is a circle of waiting threads and needs four conditions; a fixed order of locks breaks the circle, `tryLock` breaks the waiting. A livelock works without result, starvation hits a single one. Dumps show monitors and locks, but neither exhausted pools nor circles of virtual threads.',
        'In all these lessons, data was shared and had to be protected. The last lesson of the module goes the other way: `ThreadLocal` gives each thread its own copy, with a trap of its own when threads live in a pool.'],
      c: ['key', 'One lock at a time if possible, in a fixed order if not, and with a limit on every wait.'], on: ['t1', 'la', 'lb', 't2'], note: 'order · tryLock · open call · thread dump', m: ['-', '-', '-'],
      table: [['Symptom', 'Probably', 'What to do'], ['0% CPU, threads BLOCKED in a circle', 'deadlock', 'lock order'], ['0% CPU, all pool threads in get()', 'pool starvation', 'separate pools, no nested get'], ['CPU busy, no progress', 'livelock', 'random pause, limit'], ['One thread waits very long', 'starvation', 'short locks, fair lock, pools'], ['Many BLOCKED on one lock', 'contention, no deadlock', 'shorten the section'], ['Virtual threads hang', 'jstack shows nothing', 'Thread.dump_to_file'], ['Database error “deadlock”', 'rows in different order', 'sort by id, repeat']] },
  ],
  code: { title: 'JAVA', name: 'Deadlock.java', noviz: true, local: 'it needs real threads and the management API', src: `import java.lang.management.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

public class Main {
    static class Account {
        final int id; final String owner; long balance;
        Account(int id, String owner, long balance) { this.id = id; this.owner = owner; this.balance = balance; }
    }

    // wrong: the order of the locks depends on the arguments
    static void transferWrong(Account from, Account to, long n, CountDownLatch bothHoldOne) {
        synchronized (from) {
            bothHoldOne.countDown();
            try { bothHoldOne.await(); } catch (InterruptedException e) { return; }   // makes it certain
            synchronized (to) { from.balance -= n; to.balance += n; }
        }
    }

    // right: always the smaller id first
    static void transfer(Account from, Account to, long n) {
        if (from == to) return;
        Account first = from.id < to.id ? from : to, second = first == from ? to : from;
        synchronized (first) {
            synchronized (second) { from.balance -= n; to.balance += n; }
        }
    }

    public static void main(String[] args) throws Exception {
        Account ana = new Account(1, "Ana", 1_000), ben = new Account(2, "Ben", 1_000);

        CountDownLatch latch = new CountDownLatch(2);
        Thread.ofPlatform().name("pay-1").daemon().start(() -> transferWrong(ana, ben, 10, latch));
        Thread.ofPlatform().name("pay-2").daemon().start(() -> transferWrong(ben, ana, 20, latch));
        ThreadMXBean mx = ManagementFactory.getThreadMXBean();
        long[] ids;
        while ((ids = mx.findDeadlockedThreads()) == null) Thread.sleep(10);
        System.out.println("deadlocked threads: " + ids.length);
        Arrays.stream(mx.getThreadInfo(ids)).sorted(Comparator.comparing(ThreadInfo::getThreadName)).forEach(i ->
            System.out.println("  " + i.getThreadName() + " is " + i.getThreadState() + ", waits for " + i.getLockOwnerName()));

        // the ordered version: 8 threads, random directions, 400,000 transfers
        Account[] bank = new Account[5];
        for (int i = 0; i < 5; i++) bank[i] = new Account(i, "#" + i, 1_000);
        Thread[] ts = new Thread[8];
        for (int t = 0; t < 8; t++) (ts[t] = new Thread(() -> {
            ThreadLocalRandom r = ThreadLocalRandom.current();
            for (int i = 0; i < 50_000; i++) transfer(bank[r.nextInt(5)], bank[r.nextInt(5)], 1);
        })).start();
        for (Thread t : ts) t.join();
        System.out.println("ordered locks: finished, total " + Arrays.stream(bank).mapToLong(a -> a.balance).sum());

        // a deadlock without any lock: the pool has no thread left for the inner task
        try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
            Future<String> outer = pool.submit(() -> {
                Future<String> inner = pool.submit(() -> "inner");
                try { return inner.get(200, TimeUnit.MILLISECONDS); }
                catch (TimeoutException e) { return "inner task never started"; }
            });
            System.out.println("pool of one: " + outer.get());
        }
        System.out.println("found by the JVM: " + mx.findDeadlockedThreads().length + " (still only pay-1 and pay-2)");
    }
}`, out: `deadlocked threads: 2
  pay-1 is BLOCKED, waits for pay-2
  pay-2 is BLOCKED, waits for pay-1
ordered locks: finished, total 5000
pool of one: inner task never started
found by the JVM: 2 (still only pay-1 and pay-2)` },
  codes: [
    { title: 'SHELL', name: 'jstack (JDK 25)', src: `$ jps
21632 Transfer
$ jcmd 21632 Thread.print          # the same as: jstack 21632
"pay-1" #26 [11548] daemon prio=5 os_prio=0 cpu=0.00ms elapsed=2.28s … waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
        at Transfer.transfer(Transfer.java:6)
        - waiting to lock <0x0000000699c1dec8> (a Transfer$Account)
        - locked <0x0000000699c1deb8> (a Transfer$Account)
        at Transfer.lambda$main$0(Transfer.java:13)
…
Found one Java-level deadlock:
=============================
"pay-1":
  waiting to lock monitor 0x0000021b64955290 (object 0x0000000699c1dec8, a Transfer$Account),
  which is held by "pay-2"

"pay-2":
  waiting to lock monitor 0x0000021b649551c0 (object 0x0000000699c1deb8, a Transfer$Account),
  which is held by "pay-1"
…
Found 1 deadlock.

# virtual threads do not appear above; this writes all threads to a file
$ jcmd 21632 Thread.dump_to_file -overwrite threads.txt
#29 "pay-1" virtual BLOCKED 2026-12-19T05:43:46.826597600Z
    at Transfer.transfer(Transfer.java:6)
    - locked <Transfer$Account@8c1445f>
    - waiting to lock <Transfer$Account@7106b50>` },
    { title: 'JAVA', name: 'TryLock.java', noviz: true, local: 'it needs real threads that compete', src: `import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

public class Main {
    static class Account {
        final ReentrantLock lock = new ReentrantLock();
        long balance = 1_000;
    }

    // No order needed: whoever does not get the second lock gives the first one back.
    static boolean transfer(Account from, Account to, long n, int attempts) throws InterruptedException {
        for (int i = 0; i < attempts; i++) {
            if (from.lock.tryLock(10, TimeUnit.MILLISECONDS)) {
                try {
                    if (to.lock.tryLock(10, TimeUnit.MILLISECONDS)) {
                        try {
                            from.balance -= n;
                            to.balance += n;
                            return true;
                        } finally { to.lock.unlock(); }
                    }
                } finally { from.lock.unlock(); }
            }
            Thread.sleep(ThreadLocalRandom.current().nextLong(1, 10));     // random: no livelock
        }
        return false;                                                       // report it, do not hang
    }

    public static void main(String[] args) throws Exception {
        Account a = new Account(), b = new Account();
        Runnable there = () -> run(a, b), back = () -> run(b, a);
        Thread t1 = new Thread(there), t2 = new Thread(back);
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("no deadlock, balances " + a.balance + " and " + b.balance);

        // somebody holds the second lock for good
        CountDownLatch held = new CountDownLatch(1);
        Thread hog = new Thread(() -> { b.lock.lock(); held.countDown(); try { Thread.sleep(60_000); } catch (InterruptedException e) { } finally { b.lock.unlock(); } });
        hog.start();
        held.await();
        System.out.println("account busy, transfer done: " + transfer(a, b, 5, 3));
        System.out.println("first lock given back: " + !a.lock.isLocked());
        hog.interrupt();
        hog.join();
    }

    static void run(Account x, Account y) {
        try { for (int i = 0; i < 2_000; i++) while (!transfer(x, y, 1, 10)) { } }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}`, out: `no deadlock, balances 1000 and 1000
account busy, transfer done: false
first lock given back: true` },
  ],
  quiz: [
    ['Which measure breaks the condition “circular wait”?', ['Making the locks fair', 'Using volatile', 'All threads take the locks in the same order', 'More threads'], 2, 'On a circle somebody would have to go against the order, which is excluded.'],
    ['How do you tell a livelock from a deadlock?', ['In a livelock the threads are active and use CPU, but make no progress', 'A livelock shows up in jstack as “Found one Java-level deadlock”', 'In a livelock all threads are BLOCKED', 'There is no difference'], 0, 'In a deadlock nobody moves and the CPU is idle.'],
    ['A task in a pool of one thread calls `get()` on a second task in the same pool. What does `jstack` report?', ['A Java-level deadlock', 'No deadlock, only a thread WAITING in get()', 'A StackOverflowError', 'A BLOCKED thread'], 1, 'No monitor is involved, hence the JVM sees no circle.'],
  ],
  cheat: ['Deadlock: exclusion, hold and wait, no preemption, circle. Break one.', 'Standard remedy: take locks in the order of a unique, fixed key.', 'Alternative: `tryLock` with a limit, release all, random pause, retry.', 'Diagnosis: `jcmd <pid> Thread.print`, three times, before restarting.', 'Not reported: pool starvation, virtual threads, database and service circles.', 'Livelock: busy without progress; starvation: one never gets a turn.', 'Open call: never call foreign code while holding a lock.', 'Give every wait a time limit.'],
}),
'threadlocal': lesson({
  min: 21,
  learn: ['Give each thread its own value with `ThreadLocal`', 'Explain where the value is stored: in the thread, not in the `ThreadLocal`', 'Clean up with `remove()` in `finally`, and say what happens otherwise', 'Pass context to other threads, and know the limits of `InheritableThreadLocal`', 'Recognise `ThreadLocal` in Spring, logging and transactions', 'Decide between a parameter, `ThreadLocal` and `ScopedValue` (Java 25)'],
  met: ['Values', 'Lifetime', 'Seen by'],
  boxes: [['tl', 'ThreadLocal', 'key', 'only the key'], ['t1', 'http-1', 'gear', 'own map'], ['t2', 'http-2', 'gear', 'own map'], ['leak', 'Next request', 'user', 'same thread again']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PER THREAD', c: ['static ThreadLocal<String> USER', 'http-1: USER → "ana"', 'http-2: USER → "ben"'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does Ben suddenly see Ana’s orders?',
      p: ['A web application stores the logged-in user at the start of a request, so that any method can ask for it. A static field is out of the question, as all threads share it. The team takes `ThreadLocal`, and all tests are green. In production, about once a week, a customer sees the data of another. Nobody finds a race condition, for there is none.',
        'The cause: the server reuses its threads. Ana’s request ended with an exception, the value stayed in the thread, and Ben’s request, which ran in the same thread, found it. `ThreadLocal` solves the sharing between threads and creates a new problem, the sharing between **tasks** in the same thread. This lesson shows both sides, and the successor that Java 25 has made final.'],
      c: ['key', 'ThreadLocal separates threads from each other, not requests. In a pool, one thread serves many requests.'], on: ['tl', 't1', 't2'], bad: ['leak'], f: [['t1', 'leak', 'bad', 'stale value']], o: { mem: { hl: [1] } }, note: 'USER.set("ana"); handle(request);   // … and who removes it?', m: ['1 per thread', '-', '-'] },
    { tag: 'CONCEPT', n: 'The basics', h: 'One variable, a separate value for each thread',
      p: ['`static final ThreadLocal<Integer> COUNT = ThreadLocal.withInitial(() -> 0);` declares one variable. `COUNT.set(5)` stores a value **for the current thread**, and `COUNT.get()` reads the value of the current thread. Another thread calls the same `get()` and gets its own, at first the initial value. Without `withInitial`, `get()` returns `null`.',
        'The initial value is created **lazily**, at the first `get()` in each thread, and separately for each. `remove()` deletes the value of the current thread; the next `get()` creates a new one. No synchronization is needed, as nobody else has access. But mind: if all threads put **the same** object in, they share it despite the `ThreadLocal`, since only the reference is per thread.'],
      c: ['key', 'get, set and remove always concern the current thread. There is no access to the value of another.'], on: ['tl', 't1', 't2'], f: [['tl', 't1', 'good', '5'], ['tl', 't2', 'good', '0']], o: { mem: { c: ['COUNT.set(5) in http-1', 'http-1: COUNT.get() → 5', 'http-2: COUNT.get() → 0 (initial value)'], hl: [1, 2] } }, note: 'private static final ThreadLocal<Integer> COUNT = ThreadLocal.withInitial(() -> 0);', m: ['1 per thread', 'until remove()', 'this thread'] },
    { tag: 'THEORY', n: 'Where it is stored', h: 'The map belongs to the thread, the ThreadLocal is only the key',
      p: ['Many imagine a `Map<Thread, Value>` inside the `ThreadLocal`. It is the other way round: each `Thread` object has a field `threadLocals`, a small hash table of type `ThreadLocalMap`. Its **keys** are the `ThreadLocal` objects, its values yours. `get()` takes `Thread.currentThread()`, its map, and looks up `this`. So there is no contention at all, and an access costs a few nanoseconds.',
        'This gives the lifetime as well: the value lives as long as the **thread** does. For a thread you have created for one task, that is fine, since the map dies with it. Threads in Tomcat’s pool live for weeks. The map uses linear probing, so it looks for the next free slot on a collision, unlike `HashMap` with its lists; it was built for a few entries.'],
      c: ['key', 'Thread → ThreadLocalMap → (ThreadLocal → value). The value lives as long as the thread.'], on: ['t1', 't2'], dim: ['leak'], f: [['tl', 't1', 'good', 'key'], ['tl', 't2', 'good', 'key']], o: { mem: { c: ['Thread http-1 . threadLocals = { USER → "ana", COUNT → 5 }', 'Thread http-2 . threadLocals = { USER → "ben" }', 'ThreadLocal USER: holds no data itself'], hl: [0, 2] } }, note: 'Thread.currentThread().threadLocals.get(this)   // simplified', m: ['1 map per thread', 'thread’s life', 'owner only'] },
    { tag: 'PROBLEM', n: 'Dirty threads', h: 'The pool gives you the thread with the old value',
      p: ['A pool thread executes task 1, which sets `USER` to “ana” and forgets to remove it. Task 2 gets the same thread and does not set anything, for instance since it comes from an anonymous visitor. `USER.get()` returns “ana”. The demo shows this with a pool of one thread. In a real server the thread is random, so the error seems to come and go.',
        'With a user or tenant this is a **data protection incident**, not a cosmetic fault. Tests do not find it, as each test method sets its own user. Often the clean-up exists, but behind the work rather than in `finally`, so that it is skipped after an exception, precisely in the cases nobody tests.'],
      c: ['warn', 'A forgotten remove() in a thread pool hands one user’s data to the next.'], bad: ['t1', 'leak'], f: [['t1', 'leak', 'bad', 'USER = "ana"']], o: { mem: { c: ['request 1 (Ana):  USER.set("ana") … exception', 'thread http-1 goes back to the pool, with the value', 'request 2 (anonymous): USER.get() → "ana"'], hl: [2] } }, note: 'USER.set(name); work(); USER.remove();   // ✗ skipped if work() throws', m: ['stale', 'too long', 'next request'] },
    { tag: 'SOLUTION', n: 'set, try, finally', h: 'The only correct pattern',
      p: ['`USER.set(name); try { work(); } finally { USER.remove(); }`. Set directly before the `try`, remove in `finally`, both in the **same** method, best in exactly one place: a servlet filter, an interceptor, a decorator for tasks. All other code only reads. Use `remove()`, not `set(null)`: the latter leaves the entry in the map, and `withInitial` would no longer take effect.',
        'If calls can be nested, remember the old value and restore it, as otherwise the inner block removes the value of the outer one. Keep the `ThreadLocal` itself `private static final` and offer methods with clear names, such as `CurrentUser.get()` and `CurrentUser.runAs(name, task)`. Then nobody can set without cleaning up. The second tab shows such a class.'],
      c: ['tip', 'Offer runAs(user, task) instead of set(): then nobody can forget the clean-up.'], on: ['t1', 'tl', 'leak'], o: { mem: { c: ['USER.set(name);', 'try { work(); }', 'finally { USER.remove(); }'], hl: [2] } }, note: 'USER.set(name); try { chain.doFilter(req, res); } finally { USER.remove(); }', m: ['1 per request', 'the request', 'this thread'] },
    { tag: 'THEORY', n: 'Memory leaks', h: 'Weak keys, strong values',
      p: ['The entries of the map refer to the key, the `ThreadLocal`, **weakly**. If nobody else refers to it, the garbage collector can remove it, and the entry has the key `null`. The **value**, however, is held strongly, from the thread through the map. It is only freed if the map happens to clean this slot during a later `set`, `get` or `remove`. With an idle thread that may be never.',
        'A typical leak: 200 pool threads with a buffer of 1 MB each hold 200 MB, though nobody uses it. Worse is redeployment in an application server: the value’s class refers to its class loader, and this to **all** classes of the old application. Each redeployment leaves them behind until `OutOfMemoryError: Metaspace`. Tomcat warns of it in the log and gradually renews its threads. The weak key is no substitute for `remove()`.'],
      c: ['warn', 'Only the key is weak. The value stays reachable as long as the thread lives.'], bad: ['t1', 't2'], dim: ['tl'], o: { mem: { c: ['Thread → map → Entry(key: weak → null, value: strong → 1 MB)', 'ThreadLocal collected, value still there', 'value → class → class loader → old application'], hl: [0, 2] } }, note: 'static class Entry extends WeakReference<ThreadLocal<?>> { Object value; }', m: ['orphaned', 'thread’s life', 'nobody'] },
    { tag: 'CASE', n: 'In frameworks', h: 'You use it every day without seeing it',
      p: ['Spring’s `@Transactional` binds the database connection to the thread through a `ThreadLocal`; only so do all repositories called in between find the same transaction. `SecurityContextHolder` stores the logged-in user, `RequestContextHolder` the request, Logback’s and Log4j’s **MDC** the request number for each log line. They clean up themselves, at the end of the request or transaction.',
        'This explains a frequent surprise: in a method with `@Async`, in `CompletableFuture.supplyAsync` or a `parallelStream`, all this is **missing**. The work runs in another thread with an empty map: no transaction, no user, no request number in the log. It is not a bug of Spring but the nature of `ThreadLocal`. You must pass the context on yourself.'],
      c: ['key', 'Transaction, security context and MDC are thread-bound. In another thread they do not exist.'], on: ['t1'], bad: ['t2'], f: [['t1', 't2', 'bad', '@Async: no context']], o: { mem: { c: ['http-1: transaction ✓  user ✓  MDC ✓', 'async-1: transaction ✗  user ✗  MDC ✗'], hl: [1] } }, note: 'CompletableFuture.supplyAsync(() -> SecurityContextHolder.getContext().getAuthentication())   // null', m: ['several', 'request', 'this thread'] },
    { tag: 'CONCEPT', n: 'Inheritable', h: '`InheritableThreadLocal`: copied once, at creation',
      p: ['With `InheritableThreadLocal`, a new thread gets a copy of its creator’s values, and this at the moment when the `Thread` object is **created**. Later changes in the parent do not arrive. Only the reference is copied; whoever needs a copy of the object overrides `childValue(parent)`. Since Java 21 you can switch off the inheritance with `inheritInheritableThreadLocals(false)` in the builder.',
        'With thread pools it is almost always wrong. A pool creates its threads at some time, for whoever happens to submit the first task, and then keeps them. They inherit the user of this first request **for ever**. The tab shows it: the second task, sent by Ben, still sees Ana. So inheritance suits threads that are created per task, and hence virtual threads, but no pool.'],
      c: ['warn', 'Inheritance happens when the thread is created, not when a task is submitted. In pools that gives stale values.'], on: ['t1'], bad: ['t2'], f: [['t1', 't2', 'good', 'copy at creation']], o: { mem: { c: ['main: USER = ana → pool creates worker-1 (copies ana)', 'main: USER = ben → submit(task)', 'worker-1: USER.get() → ana ✗'], hl: [2] } }, note: 'static final InheritableThreadLocal<String> USER = new InheritableThreadLocal<>();', m: ['a copy', 'of the child', 'children too'] },
    { tag: 'SOLUTION', n: 'Passing context', h: 'Capture when submitting, restore when running',
      p: ['The right moment is the **submission** of the task, as the caller’s context is still present there. A wrapper does it: `String user = USER.get(); return () -> { USER.set(user); try { task.run(); } finally { USER.remove(); } };`. The outer part runs in the calling thread and captures the value, the inner one in the pool thread, where it sets and cleans up.',
        'Put this in one place: a decorating `Executor`, or in Spring a `TaskDecorator` on the `ThreadPoolTaskExecutor`, often for the MDC. `DelegatingSecurityContextExecutor` does the same for the security context, and Micrometer’s context propagation for several at once. A **transaction** should not be passed on in this way: a connection belongs to one thread at a time.'],
      c: ['tip', 'Read the value outside the lambda, set and remove it inside.'], on: ['t1', 'tl', 't2'], f: [['t1', 't2', 'good', 'captured value']], o: { mem: { c: ['caller:  user = USER.get()        ← at submit', 'worker:  USER.set(user); task.run();', 'worker:  finally USER.remove();'], hl: [0, 2] } }, note: 'executor.execute(withUser(task));   // Spring: ThreadPoolTaskExecutor.setTaskDecorator(…)', m: ['captured', 'the task', 'the worker'] },
    { tag: 'CASE', n: 'Expensive objects', h: 'The old use: one `SimpleDateFormat` per thread',
      p: ['`SimpleDateFormat` is not thread-safe, as `parse` changes an internal calendar. A shared one gives wrong dates under load or a `NumberFormatException`. Formerly people gave each thread its own through `ThreadLocal`. Today the right answer is `DateTimeFormatter`, which is immutable and can be shared. Similarly, `ThreadLocalRandom.current()` avoids the contention that `Random` has under many threads.',
        'As a cache for expensive objects `ThreadLocal` still makes sense if the object is not thread-safe, costly to create, and the number of threads is **small**. With virtual threads this reverses: each task has a new thread, so nothing is ever reused, and a million threads mean a million buffers. Libraries have therefore removed such caches or replaced them with pools of objects.'],
      c: ['warn', 'ThreadLocal as an object cache does not work with virtual threads: each thread lives for one task only.'], on: ['t1', 't2'], dim: ['leak'], o: { mem: { c: ['platform pool:  200 threads → 200 objects, reused', 'virtual:        1 thread per task → nothing is reused', 'better: immutable and shared (DateTimeFormatter)'], hl: [1, 2] } }, note: 'DateTimeFormatter F = DateTimeFormatter.ISO_LOCAL_DATE;   // share it, no ThreadLocal', m: ['1 per thread', 'thread’s life', 'owner only'] },
    { tag: 'VERSION', n: 'ScopedValue', h: 'Java 25: `ScopedValue`, bound for one block',
      p: ['`static final ScopedValue<String> USER = ScopedValue.newInstance();` and then `ScopedValue.where(USER, "ana").run(() -> handle());`. Within `handle()` and everything it calls, `USER.get()` returns “ana”. When `run` ends, normally or with an exception, the binding is gone. There is **no `set` and no `remove`**, so nothing can be forgotten, and whoever reads cannot change it for others.',
        'For a nested value call `where` again inside; afterwards the outer one applies. Outside a binding `get()` throws `NoSuchElementException`; use `isBound()` or `orElse`. With structured concurrency (still a preview), the subtasks of a `StructuredTaskScope` see the binding without copying, which matters with many virtual threads. A normal pool does **not** inherit it. The feature became final in Java 25 (JEP 506) after several previews.'],
      c: ['key', 'ScopedValue: immutable, limited to a block, cleaned up automatically. Final since Java 25.'], on: ['tl', 't1'], o: { mem: { c: ['where(USER, "ana").run(() -> …)', '  inside: USER.get() → "ana"', 'after the block: unbound, get() throws'], hl: [1, 2] } }, note: 'ScopedValue.where(USER, "ana").run(() -> service.handle(order));', m: ['1 per block', 'the block', 'callees, subtasks'], v: 'Java 25: final' },
    { tag: 'TRADE-OFF', n: 'Parameter first', h: 'A hidden parameter is still a parameter',
      p: ['`ThreadLocal` is comfortable since no signature has to change. This is also its disadvantage: `invoice(order)` looks as if it needed only the order, but fails if nobody has set the user. A test must know that; a batch job without a request breaks; and the dependency is visible to no one. An explicit parameter `invoice(order, user)` says the truth.',
        'So the order is: first a **parameter**, or a small context object such as `RequestContext`. A thread-bound value only for things that concern **all** layers and that the business code does not need: request number, tenant, transaction, security context. And there `ScopedValue` from Java 25 on; `ThreadLocal` where frameworks or older versions demand it, or where the value must really change.'],
      c: ['tip', 'Business data: parameter. Cross-cutting context: ScopedValue, or ThreadLocal with finally.'], on: ['tl'], dim: ['leak'], o: { mem: { c: ['parameter     visible, testable → default', 'ScopedValue   context, read only, Java 25', 'ThreadLocal   changeable, older versions, frameworks'], hl: [0] } }, note: 'Invoice create(Order order, User user)', m: ['-', '-', '-'],
      table: [['', 'ThreadLocal', 'ScopedValue'], ['Change', 'set() at any time', 'only a nested binding'], ['End', 'remove(), easily forgotten', 'automatically with the block'], ['Inheritance', 'InheritableThreadLocal, copy', 'to subtasks of a scope, no copy'], ['Without a value', 'null or the initial value', 'NoSuchElementException'], ['Version', 'Java 1.2', 'Java 25']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'What they ask about ThreadLocal',
      p: ['**“How does it work internally?”** Each thread has a `ThreadLocalMap`, the `ThreadLocal` is the key. **“Why a weak key, and why leaks nevertheless?”** The value is strong and is reachable from the living thread. **“What goes wrong in a thread pool?”** Values survive the task: wrong data and leaks; `remove()` in `finally`. **“Is it a replacement for synchronization?”** Only if the threads do not need to exchange data.',
        '**“Where does Spring use it?”** Transactions, security, request. **“Why is the user `null` in my `@Async` method?”** A different thread; capture at submission with a `TaskDecorator`. **“And with virtual threads?”** It works, but use it for context, not as a cache, and consider `ScopedValue`. A story of a real error with a leftover value impresses more than any definition.'],
      c: ['tip', 'Always add the pool problem and remove() yourself, before they ask.'], on: ['tl', 't1', 't2'], o: { mem: { c: ['storage: in the thread', 'danger: pool + missing remove()', 'limit: other threads see nothing'], hl: [1] } }, note: 'try { … } finally { CTX.remove(); }', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'ThreadLocal in one table',
      p: ['`ThreadLocal` gives each thread its own value, stored in the thread. That makes locks superfluous and clean-up compulsory. Other threads see nothing, so capture context at submission. From Java 25 on, `ScopedValue` does the same for read-only context without the dangers.',
        'With this the module is complete: starting and stopping threads, protecting, waiting, avoiding standstill, and not sharing. Again and again the word “visible” appeared without proof. The next module, the Java Memory Model, supplies it, and explains `volatile`, `final` and the atomics.'],
      c: ['key', 'set → try → finally remove. Or ScopedValue. Or simply a parameter.'], on: ['tl', 't1', 't2', 'leak'], note: 'ThreadLocal · withInitial · remove · ScopedValue.where(…).run(…)', m: ['1 per thread', 'until remove()', 'this thread'],
      table: [['Question', 'Answer'], ['Stored where?', 'in Thread.threadLocals'], ['Key / value', 'weak / strong'], ['In a pool', 'remove() in finally, always'], ['set(null) enough?', 'no, remove()'], ['In @Async', 'empty: pass on with a TaskDecorator'], ['InheritableThreadLocal in a pool', 'wrong: copy at creation'], ['Cache with virtual threads', 'pointless'], ['Java 25', 'ScopedValue for context']] },
  ],
  code: { title: 'JAVA', name: 'CurrentUser.java', noviz: true, local: 'the in-browser JVM hangs on this program', src: `import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> USER = ThreadLocal.withInitial(() -> "anonymous");

    static void handle(String what) { System.out.println("  " + what + " as " + USER.get()); }

    // the clean version: nobody can set without cleaning up, and nesting works
    static void runAs(String user, Runnable task) {
        String before = USER.get();
        USER.set(user);
        try { task.run(); } finally { USER.set(before); }
    }

    // captures at submission (caller's thread), restores while running (pool thread)
    static Runnable withCaller(Runnable task) {
        String user = USER.get();
        return () -> {
            USER.set(user);
            try { task.run(); } finally { USER.remove(); }
        };
    }

    public static void main(String[] args) throws Exception {
        // a pool of ONE thread makes the reuse visible every time
        ExecutorService pool = Executors.newFixedThreadPool(1);
        System.out.println("without remove():");
        pool.submit(() -> { USER.set("ana"); handle("request 1"); }).get();       // forgets to clean up
        pool.submit(() -> handle("request 2, not logged in")).get();

        System.out.println("with finally:");
        Future<?> failed = pool.submit(() -> {
            USER.set("ana");
            try { handle("request 3"); throw new IllegalStateException("payment failed"); }
            finally { USER.remove(); }
        });
        try { failed.get(); } catch (ExecutionException e) { System.out.println("  " + e.getCause().getMessage()); }
        pool.submit(() -> handle("request 4, not logged in")).get();

        System.out.println("context in another thread:");
        runAs("ben", () -> {
            handle("caller");
            try {
                pool.submit(() -> handle("plain task")).get();                    // another thread, another map
                pool.submit(withCaller(() -> handle("wrapped task"))).get();
            } catch (InterruptedException | ExecutionException e) { throw new IllegalStateException(e); }
            runAs("admin", () -> handle("nested"));
            handle("after nested");
        });
        handle("after runAs");
        pool.shutdown();
    }
}`, out: `without remove():
  request 1 as ana
  request 2, not logged in as ana
with finally:
  request 3 as ana
  payment failed
  request 4, not logged in as anonymous
context in another thread:
  caller as ben
  plain task as anonymous
  wrapped task as ben
  nested as admin
  after nested as ben
  after runAs as anonymous` },
  codes: [
    { title: 'JAVA', name: 'Inheritable.java', noviz: true, src: `import java.util.concurrent.*;

public class Main {
    static final InheritableThreadLocal<String> USER = new InheritableThreadLocal<>();
    static final ThreadLocal<StringBuilder> BUFFER = ThreadLocal.withInitial(() -> {
        System.out.println("  new buffer for " + Thread.currentThread().getName());
        return new StringBuilder();
    });

    public static void main(String[] args) throws Exception {
        // copied when the Thread object is created
        USER.set("ana");
        Thread t = new Thread(() -> System.out.println("child sees " + USER.get()));
        USER.set("ben");
        t.start(); t.join();
        Thread.ofPlatform().inheritInheritableThreadLocals(false)
              .start(() -> System.out.println("switched off: " + USER.get())).join();

        // in a pool the first caller is inherited for ever
        USER.set("ana");
        ExecutorService pool = Executors.newFixedThreadPool(1);
        pool.submit(() -> System.out.println("task of ana: " + USER.get())).get();
        USER.set("ben");
        pool.submit(() -> System.out.println("task of ben: " + USER.get())).get();
        pool.shutdown();

        // the initial value is created lazily, once per thread
        Runnable work = () -> { for (int i = 0; i < 3; i++) BUFFER.get().append(i); System.out.println("  " + BUFFER.get()); };
        Thread a = new Thread(work, "A"), b = new Thread(work, "B");
        a.start(); a.join();
        b.start(); b.join();
    }
}`, out: `child sees ana
switched off: null
task of ana: ana
task of ben: ana
  new buffer for A
  012
  new buffer for B
  012` },
    { title: 'JAVA', name: 'Scoped.java', jdk: 25, noviz: true, src: `import java.util.NoSuchElementException;

public class Main {
    static final ScopedValue<String> USER = ScopedValue.newInstance();

    static void audit(String what) { System.out.println(what + " by " + USER.orElse("nobody")); }

    public static void main(String[] args) throws Exception {
        audit("start");
        ScopedValue.where(USER, "ana").run(() -> {
            audit("order");
            ScopedValue.where(USER, "admin").run(() -> audit("discount"));      // nested binding
            audit("payment");                                                   // the outer one applies again
        });

        // the binding ends with an exception as well
        try {
            ScopedValue.where(USER, "ben").run(() -> { throw new IllegalStateException("declined"); });
        } catch (IllegalStateException e) { audit(e.getMessage() + ", then"); }

        // with a result
        int length = ScopedValue.where(USER, "cleo").call(() -> USER.get().length());
        System.out.println("length " + length);

        // an ordinary thread does not inherit it
        ScopedValue.where(USER, "ana").run(() -> {
            Thread t = new Thread(() -> System.out.println("other thread, bound: " + USER.isBound()));
            t.start();
            try { t.join(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        try { USER.get(); } catch (NoSuchElementException e) { System.out.println("unbound: " + e.getClass().getSimpleName()); }
    }
}`, out: `start by nobody
order by ana
discount by admin
payment by ana
declined, then by nobody
length 4
other thread, bound: false
unbound: NoSuchElementException` },
  ],
  quiz: [
    ['Where is the value of a `ThreadLocal` stored?', ['In the ThreadLocal object', 'In a static map of the JVM', 'In a map that belongs to the Thread object', 'On the stack'], 2, 'The ThreadLocal serves only as the key, so there is no contention.'],
    ['What must you do after using a `ThreadLocal` in a thread pool?', ['Call remove() in finally', 'Nothing, the key is weak', 'Call System.gc()', 'End the thread'], 0, 'Otherwise the next task in this thread sees the value, and it cannot be collected.'],
    ['When does a thread get the values of an `InheritableThreadLocal`?', ['At each get()', 'When a task is submitted', 'When it calls start() for the second time', 'When the Thread object is created'], 3, 'In a pool this is long past, so the tasks see old values.'],
  ],
  cheat: ['Each thread has its own value; `get`, `set`, `remove` concern the current thread.', 'Stored in the thread’s map; the ThreadLocal is the (weak) key, the value is strong.', 'In pools: `set`, `try`, `finally { remove(); }`, or the next request sees it.', 'Other threads see nothing: capture at submission, set and remove in the task.', '`InheritableThreadLocal` copies at thread creation: wrong in pools.', 'Spring transactions, security context and MDC are thread-bound.', 'No cache in virtual threads.', 'Java 25: `ScopedValue.where(KEY, v).run(…)`, ends by itself.'],
}),
};
