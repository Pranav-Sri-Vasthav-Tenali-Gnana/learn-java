import { lesson } from '../mk.js';
export default {
'virtual-threads': lesson({
  min: 24, v: 'Java 21',
  learn: ['Explain why platform threads limit a server that mostly waits', 'Describe carrier, mounting and unmounting', 'Create virtual threads in four ways', 'Say what virtual threads do not make faster', 'Replace pool sizes by semaphores', 'Know the differences in daemon status, priority and names'],
  met: ['Virtual threads', 'Carriers', 'Memory'],
  boxes: [['vt', 'Virtual threads', 'layers', '10 000'], ['sched', 'Scheduler', 'route', 'ForkJoinPool, FIFO'], ['carrier', 'Carriers', 'gear', '1 per core'], ['heap', 'Heap', 'grid', 'parked stacks']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO RUNS WHERE', c: ['carrier 1: vt#1', 'carrier 2: vt#2', 'waiting: vt#3 … vt#10000'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The CPU is idle at 4 %, and the server still refuses requests',
      p: ['A service answers each request on its own thread. A request computes for 1 ms and waits 200 ms for a database and two other services. With 200 threads in the pool, at most 200 requests are in progress at once, so the ceiling is about 200 / 0.2 s = 1000 requests per second. The processors are almost idle, but every thread is occupied: with waiting.',
        'More threads would help, yet platform threads are expensive: each is a thread of the operating system with a reserved stack of typically 1 MB, and a few thousand are the practical limit. For years the answer was asynchronous code with callbacks. Java 21 gives another one: **virtual threads**, so cheap that each request, even each call, may have its own.'],
      c: ['key', 'Throughput = threads in progress / time per request (Little’s law). Waiting work needs many threads, not fast ones.'], on: ['vt'], bad: ['carrier'], note: 'throughput = concurrency / latency = 200 / 0.2 s = 1000 per second', m: ['0', '200 OS threads', '200 × 1 MB reserved'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'CONCEPT', n: 'Two kinds', h: 'Platform thread and virtual thread',
      p: ['A **platform thread** is a thin wrapper around a thread of the operating system: one to one, for its whole life. A **virtual thread** is a Java object managed by the JVM. It borrows a platform thread only while it has something to compute. While it waits, it occupies no thread of the operating system at all, only a small object on the heap which contains its stack.',
        'Both are instances of `java.lang.Thread`. The same methods work: `join`, `interrupt`, `sleep`, `Thread.currentThread()`, `ThreadLocal`. The code in them is the same ordinary blocking code, with normal loops, normal exceptions and readable stack traces. `thread.isVirtual()` tells you which kind you have. That is the point of Project Loom: not a new programming style, but the old one made cheap.'],
      c: ['key', 'Virtual threads are to platform threads what virtual memory is to RAM: plentiful, mapped onto something scarce when needed.'], v: 'Java 21', on: ['vt', 'carrier'], o: { mem: { c: ['platform: Thread = OS thread, 1 : 1', 'virtual: Thread = heap object, M : N'], hl: [1] } }, note: 'Thread.currentThread().isVirtual()', m: ['many', '1 per core', 'about 1 KB each, grows'] },
    { tag: 'THEORY', n: 'Carrier', h: 'Mounting and unmounting',
      p: ['The JVM has a scheduler: a `ForkJoinPool` in FIFO mode with, by default, as many platform threads as there are processors. These are called **carriers**. A runnable virtual thread is **mounted** on a free carrier and runs there like any code. When it reaches a blocking call, such as `Thread.sleep`, a socket read, `queue.take()` or `lock.lock()`, it is **unmounted**: its stack frames are copied to the heap, and the carrier at once takes the next virtual thread.',
        'When the answer arrives, the virtual thread becomes runnable again, goes into the queue of the scheduler, and is mounted on **any** carrier that is free. So it may start on worker 1 and continue on worker 5. Your code does not notice, because `Thread.currentThread()` always returns the virtual thread, never the carrier.'],
      c: ['key', 'Blocking a virtual thread frees the carrier. That single sentence is the whole invention.'], on: ['vt', 'sched', 'carrier', 'heap'], f: [['vt', 'sched', 'good', 'runnable'], ['sched', 'carrier', 'good', 'mount']], o: { mem: { c: ['vt#1 mounted on worker-1', 'vt#1 reads a socket → unmounted, frames on the heap', 'worker-1 takes vt#7', 'data there → vt#1 mounted on worker-5'], hl: [1, 3] } }, note: 'VirtualThread[#35,v-1]/runnable@ForkJoinPool-1-worker-1', m: ['10 000', '8 on 8 cores', 'frames on the heap'] },
    { tag: 'THEORY', n: 'Continuation', h: 'How can a method pause in the middle?',
      p: ['Beneath lies an internal class, `jdk.internal.vm.Continuation`. A continuation is a piece of code which can stop at a point (`yield`) and later go on from exactly there. On a yield, the JVM moves the frames from the stack of the carrier into a `StackChunk` object on the heap; on resuming, it copies the top frames back, and the rest only when they are needed. This costs well under a microsecond or so, compared with a few microseconds for a switch by the operating system.',
        'All blocking methods in the JDK were rewritten for this: they register what they wait for, and then yield. A virtual thread is thus nothing but a continuation plus a scheduler. Python’s coroutines and Go’s goroutines solve the same problem; as in Go, and unlike in Python, no `await` marks the places.'],
      c: ['tip', 'In an interview: virtual thread = continuation + scheduler. No async/await, so no split into two kinds of methods.'], on: ['vt', 'heap'], o: { mem: { c: ['run()', 'handle()', 'readSocket() ← yield: these frames go to the heap'], hl: [2] } }, note: 'virtual thread = Continuation + Executor', m: ['1', 'free again', 'StackChunk object'], hub: [['py', 'asyncio-internals']] },
    { tag: 'CODE', n: 'Four ways', h: 'Creating virtual threads',
      p: ['The shortest way is `Thread.startVirtualThread(runnable)`. With the builder you set a name: `Thread.ofVirtual().name("import-", 0).start(r)`; `unstarted(r)` creates it without starting, and `factory()` gives a `ThreadFactory` for APIs which want one. In applications the usual way is an executor: `Executors.newVirtualThreadPerTaskExecutor()` starts a new virtual thread for each task and, in a try-with-resources, waits at the end for all.',
        'Frameworks make it a switch. Spring Boot 3.2 and later uses virtual threads for web requests, `@Async` and some listeners with `spring.threads.virtual.enabled=true`. The controllers remain as they are. `new Thread(...)` always gives a platform thread; there is no public constructor for virtual ones.'],
      c: ['tip', 'A virtual thread has the empty string as its name. Name them if you want to find them in a dump.'], on: ['vt'], o: { mem: { c: ['Thread.startVirtualThread(r)', 'Thread.ofVirtual().name("x-", 0).start(r)', 'Thread.ofVirtual().factory()', 'newVirtualThreadPerTaskExecutor()'], hl: [3] } }, note: 'try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { urls.forEach(u -> ex.submit(() -> fetch(u))); }', m: ['1 per task', 'shared', 'small'] },
    { tag: 'CONCEPT', n: 'Not faster', h: 'More scale, not more speed',
      p: ['A virtual thread does not execute a single instruction faster than a platform thread. If one request takes 200 ms today, it still takes 200 ms. What grows is the number of requests that can wait **at the same time**, and therefore the throughput. The gain needs two conditions: many concurrent tasks (thousands), and tasks which mostly **wait**.',
        'For pure computation there is nothing to gain. Eight cores can calculate eight things at a time, whether the threads are virtual or not. Worse, the scheduler of virtual threads does not take the carrier away by time slice: eight endless calculations occupy all eight carriers, and everybody else waits. Calculations belong in a fixed pool with about as many platform threads as cores, or in a parallel stream.'],
      c: ['warn', 'No time slicing: a virtual thread which computes without blocking keeps its carrier until it is finished.'], on: ['vt'], bad: ['carrier'], o: { mem: { c: ['waiting: 10 000 at once ✓', 'computing: still 8 at once', '8 endless loops → all others stand still'], hl: [2] } }, note: 'I/O → virtual threads   ·   CPU → fixed pool of nCores', m: ['many', 'all occupied', '-'], hub: [['fast', 'async-pitfalls']] },
    { tag: 'PROBLEM', n: 'No pooling', h: 'Never put virtual threads in a pool',
      p: ['Pools exist because platform threads are expensive to create. Virtual threads cost about as much as a few small objects, so reuse brings nothing. It even does harm: `Executors.newFixedThreadPool(200, Thread.ofVirtual().factory())` limits you to 200 again, and values in `ThreadLocal`s survive from one task to the next. The right unit is: one task, one new thread, then throw it away.',
        'Many pools, though, had a second, hidden purpose: the number of threads **limited** the load on the database. If the pool disappears, 10 000 requests suddenly try to use 20 connections. Say the limit openly, with a `Semaphore` at the place where the scarce resource is used. A connection pool is such a limit already; then it is enough to set a sensible waiting time there.'],
      c: ['key', 'Do not limit the threads; limit access to what is scarce: `Semaphore` around the call.'], bad: ['sched'], on: ['vt'], o: { mem: { c: ['✗ newFixedThreadPool(200, virtualFactory)', '✓ one virtual thread per task', '✓ Semaphore(20) around the database'], hl: [1, 2] } }, note: 'limit.acquire(); try { return db.query(q); } finally { limit.release(); }', m: ['1 per task', 'shared', '-'], hub: [['sys', 'rate-limiting']] },
    { tag: 'CONCEPT', n: 'Differences', h: 'What is fixed for virtual threads',
      p: ['Virtual threads are always **daemon threads**: the JVM does not wait for them. If `main` ends right after starting one, its output may never appear; so `join` them or use the executor in a try-with-resources. `setDaemon(false)` throws `IllegalArgumentException`. The priority is always 5, and `setPriority` is silently ignored. All belong to one thread group, called `VirtualThreads`.',
        'They do not appear in `Thread.getAllStackTraces()`, nor in the classic output of `jstack`; a server with a million of them would produce gigabytes. Instead there is `jcmd <pid> Thread.dump_to_file -format=json dump.json`. `ThreadLocal` works but has a value per thread, so with 100 000 threads a 50 KB buffer in each is 5 GB. The next lessons come back to both.'],
      c: ['warn', 'A virtual thread never keeps the JVM alive. Without join or close, its work may simply be lost.'], on: ['vt'], o: { mem: { c: ['daemon: always true', 'priority: always 5', 'name: "" unless set', 'group: VirtualThreads'], hl: [0] } }, note: 't.setDaemon(false) → IllegalArgumentException', m: ['daemon', 'daemon', '-'] },
    { tag: 'THEORY', n: 'Scheduler', h: 'Parallelism, and when there are more carriers',
      p: ['The number of carriers is `jdk.virtualThreadScheduler.parallelism`, by default the number of available processors. A few operations cannot unmount, for example most file operations: the operating system has no suitable non-blocking interface for them. For such cases the JVM **compensates** by adding carriers for a short time, up to `jdk.virtualThreadScheduler.maxPoolSize` (256 by default).',
        'These are system properties for the start (`-D…`), and in practice you rarely touch them. They are useful in experiments: with parallelism 1 you see exactly when a virtual thread gives up its carrier, since the second one runs only then. Our second program does this. The scheduler is separate from `ForkJoinPool.commonPool()`, which parallel streams and `CompletableFuture` use; the two do not take each other’s threads.'],
      c: ['tip', 'In a container with 1 CPU there is one carrier. That is enough for waiting, but a single endless calculation stops everything.'], on: ['sched', 'carrier'], o: { mem: { c: ['parallelism = processors', 'maxPoolSize = 256', 'file read: carrier is blocked, another is added'], hl: [2] } }, note: '-Djdk.virtualThreadScheduler.parallelism=1', m: ['any', '1 … 256', '-'], hub: [['docker', 'processes']] },
    { tag: 'TRADE-OFF', n: 'vs. async', h: 'Virtual threads, `CompletableFuture`, reactive',
      p: ['All three let a few OS threads serve many waiting requests. With `CompletableFuture` or Reactor you give up the thread **by hand**: the code is cut into callbacks, the stack trace shows the library instead of your request, the debugger jumps, and one blocking call in the wrong place stops the event loop. With virtual threads the JVM does the giving up, and the code stays a sequence of lines.',
        'Reactive streams keep their strengths where data flows continuously and **backpressure** is needed, for example with thousands of open WebSocket streams. `CompletableFuture` remains good for composing results. But for the usual request with three calls to other services, virtual threads give the same throughput with code a newcomer can read.'],
      c: ['key', 'Same scalability as async for request/response work, with the code and the debugging of blocking style.'], on: ['vt', 'sched'], o: { mem: { c: ['async: you return the thread (callbacks)', 'virtual: the JVM returns it (blocking style)'], hl: [1] } }, note: 'var u = users.find(id); var o = orders.of(u); return page(u, o);', m: ['1 per request', 'shared', '-'], hub: [['fast', 'async-await']],
      table: [['', 'Platform pool', 'CompletableFuture / reactive', 'Virtual threads'], ['Code', 'sequential', 'callbacks, chains', 'sequential'], ['Waiting requests', 'hundreds', 'tens of thousands', 'tens of thousands'], ['Stack trace', 'complete', 'in pieces', 'complete'], ['CPU work', 'good', 'good, with own pool', 'no gain'], ['Backpressure', 'pool size', 'built in (reactive)', 'Semaphore, bounded queue']] },
    { tag: 'CASE', n: 'Migration', h: 'Switching a service over, in the right order',
      p: ['A team turns on virtual threads in a service with a pool of 200, and in the load test the error rate rises. The cause: behind the pool were 30 database connections, which 200 threads shared politely. Now 5000 requests want one, and after 30 s of waiting, Hikari reports timeouts. Nothing is wrong with virtual threads; only the hidden limit was lost.',
        'The order that works: first measure whether the service waits at all. Then find each downstream system and give it an explicit limit, a semaphore or a pool with a short waiting time. Check for `ThreadLocal` caches with large objects. Update libraries and, if possible, use Java 24 or later, in which `synchronized` no longer pins. Only then turn it on, and compare throughput and the number of waiting requests.'],
      c: ['key', 'Before you remove a thread pool, ask: what did it protect? Protect that explicitly.'], bad: ['heap'], on: ['vt', 'carrier'], o: { mem: { c: ['1 measure: waiting or computing?', '2 limit per downstream system', '3 ThreadLocal caches out', '4 switch on, compare'], hl: [1] } }, note: 'spring.threads.virtual.enabled=true', m: ['5000', '8', 'mostly waiting'], hub: [['sys', 'graceful-degradation']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about virtual threads',
      p: ['“What happens when a virtual thread blocks?” It unmounts, its frames go to the heap, and the carrier takes the next. “Should we make the pool bigger now?” No: no pool, one thread per task, and limits with semaphores. “Do they help with image processing?” No, that is CPU work. “Are they green threads, as in Java 1.1?” Those all shared **one** OS thread and could use one processor; virtual threads are spread over many carriers.',
        '“How many can you have?” Millions; the limit is the heap, as each needs some hundred bytes up to a few kilobytes, depending on its depth. “Is synchronisation still needed?” Yes, exactly as before: virtual threads run truly in parallel on several carriers, so every data race remains a data race.'],
      c: ['warn', 'Cheap threads are not safe threads. The memory model applies to them without any change.'], on: ['vt', 'carrier'], o: { mem: { c: ['green threads (1.1): M : 1', 'platform: 1 : 1', 'virtual: M : N'], hl: [2] } }, note: 'counter++ in two virtual threads is still a data race', m: ['millions', 'N', 'heap is the limit'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Virtual threads in one table',
      p: ['Write simple blocking code, give each task its own virtual thread, and limit what is scarce. Use platform threads for computation. That is nearly everything you need in daily work.',
        'The next lesson looks at the situations in which the trick does not work: **pinning**, when a virtual thread cannot leave its carrier, and why Java 24 removed the most frequent cause.'],
      c: ['key', 'One task, one thread, no pool. Limit resources, not threads.'], on: ['vt', 'sched', 'carrier', 'heap'], note: 'newVirtualThreadPerTaskExecutor() + Semaphore', m: ['1 per task', 'nCores', 'heap'],
      table: [['Situation', 'Choice'], ['Many requests, mostly waiting', 'a virtual thread per request'], ['Heavy calculation', 'fixed pool, about nCores'], ['Scarce resource behind it', 'Semaphore or connection pool'], ['Large ThreadLocal cache', 'remove it or share immutable objects'], ['Work must not be lost at the end', 'join or close the executor'], ['Continuous streams with backpressure', 'reactive streams']] },
  ],
  code: { title: 'JAVA', name: 'TenThousand.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 10 000 tasks, each waits a second; with 200 platform threads this takes 50 s, here about 1 s
        AtomicInteger waiting = new AtomicInteger(), done = new AtomicInteger();
        CountDownLatch allStarted = new CountDownLatch(10_000);
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) ex.submit(() -> {
                waiting.incrementAndGet();
                allStarted.countDown();
                allStarted.await();              // all 10 000 are in here at the same time
                return done.incrementAndGet();
            });
        }                                        // close() waits for all
        System.out.println("waited at the same time: " + waiting + ", done: " + done);

        // what is fixed for a virtual thread
        Thread t = Thread.ofVirtual().name("import-", 1).unstarted(() -> { });
        t.setPriority(Thread.MAX_PRIORITY);      // ignored
        System.out.println(t.getName() + " daemon=" + t.isDaemon() + " priority=" + t.getPriority() + " group=" + t.getThreadGroup().getName());
        try { t.setDaemon(false); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }

        // the name is empty, and currentThread() is the virtual thread, not the carrier
        Thread.startVirtualThread(() -> System.out.println("name='" + Thread.currentThread().getName() + "' virtual=" + Thread.currentThread().isVirtual())).join();

        // a limit for the scarce resource instead of a pool
        Semaphore db = new Semaphore(20);
        AtomicInteger now = new AtomicInteger(), most = new AtomicInteger();
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 1_000; i++) ex.submit(() -> {
                db.acquire();
                try { most.accumulateAndGet(now.incrementAndGet(), Math::max); Thread.sleep(2); return null; }
                finally { now.decrementAndGet(); db.release(); }
            });
        }
        System.out.println("never more than 20 at the database: " + (most.get() <= 20));
    }
}`, out: `waited at the same time: 10000, done: 10000
import-1 daemon=true priority=5 group=VirtualThreads
'false' not legal for virtual threads
name='' virtual=true
never more than 20 at the database: true` },
  codes: [
    { title: 'JAVA', name: 'OneCarrier.java', noviz: true, local: 'it needs real threads', note: 'With a single carrier you see who gives it up and when.', src: `import java.util.*;

public class Main {
    static final List<String> log = Collections.synchronizedList(new ArrayList<>());

    static void run(String title, Runnable... bodies) throws InterruptedException {
        log.clear();
        List<Thread> ts = new ArrayList<>();
        // start both from one virtual thread: with one carrier they can only run once it has ended
        Thread.startVirtualThread(() -> { for (Runnable b : bodies) ts.add(Thread.ofVirtual().start(b)); }).join();
        for (Thread t : ts) t.join();
        System.out.println(title + " " + log);
    }

    static void pause(int ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { } }

    static Runnable steps(String name, Runnable between) {
        return () -> { for (int i = 1; i <= 3; i++) { log.add(name + i); if (i < 3) between.run(); } };
    }

    public static void main(String[] args) throws Exception {
        System.setProperty("jdk.virtualThreadScheduler.parallelism", "1");   // before the first virtual thread
        System.setProperty("jdk.virtualThreadScheduler.maxPoolSize", "1");

        run("computing:", steps("A", () -> { long x = 0; for (int i = 0; i < 1_000_000; i++) x += i; }),
                          steps("B", () -> { }));
        run("sleeping: ", steps("A", () -> pause(40)), steps("B", () -> pause(40)));
        run("yielding: ", steps("A", Thread::yield), steps("B", Thread::yield));
    }
}`, out: `computing: [A1, A2, A3, B1, B2, B3]
sleeping:  [A1, B1, A2, B2, A3, B3]
yielding:  [A1, B1, A2, B2, A3, B3]` },
  ],
  quiz: [
    ['A virtual thread calls `socket.read()` and no data is there. What happens to the carrier?', ['It waits too', 'It is free and runs another virtual thread', 'It ends', 'It polls the socket'], 1, 'The virtual thread unmounts, its frames move to the heap.'],
    ['A service compresses images, 100 % CPU. What do virtual threads bring?', ['Eight times the speed', 'Less memory per image', 'Nothing: computation is limited by the cores', 'Time slicing'], 2, 'They help with waiting, not with computing.'],
    ['What replaces the thread pool as protection for a database with 20 connections?', ['newFixedThreadPool with a virtual factory', 'A higher priority', 'parallelism=20', 'A Semaphore or the connection pool with a waiting time'], 3, 'Limit the resource, not the threads.'],
  ],
  cheat: ['virtual thread = continuation + scheduler; blocking frees the carrier.', 'Carriers: ForkJoinPool, one per processor, no time slicing.', 'Thread.startVirtualThread · Thread.ofVirtual() · newVirtualThreadPerTaskExecutor().', 'Scale, not speed: waiting work gains, computation does not.', 'Never pool them; limit scarce things with a Semaphore.', 'Always daemon, priority 5, empty name.', 'Data races stay data races.'],
}),
'pinning': lesson({
  min: 22,
  learn: ['Explain why a virtual thread sometimes cannot leave its carrier', 'Say what changed for `synchronized` in Java 24', 'Name the cases which still pin', 'Find pinning with Flight Recorder', 'Judge what blocks at file access and at DNS lookups', 'Avoid memory trouble with ThreadLocal and many threads'],
  met: ['Blocked in', 'JDK', 'Carrier'],
  boxes: [['vt', 'Virtual thread', 'layers', 'wants to wait'], ['frame', 'Frame on the stack', 'lock', 'holds it fast'], ['carrier', 'Carrier', 'gear', '1 of 8'], ['rest', 'Other threads', 'clock', 'runnable']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STACK OF THE VIRTUAL THREAD', c: ['handle()', 'synchronized (lock) { … }', 'socket.read()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Java 21, virtual threads on, and after an hour nothing moves',
      p: ['A service runs on Java 21 with virtual threads. Under load it stops answering. CPU 0 %, no exception, no deadlock in the dump. All eight carriers are busy, with virtual threads that wait for an HTTP response **inside a `synchronized` block** of an old client library. Thousands of others are ready to run, among them the one whose work would release the rest, but there is no carrier for them.',
        'The promise was: blocking frees the carrier. It has exceptions. If a virtual thread cannot unmount, it is **pinned**: it blocks the carrier as if it were a platform thread. In this lesson you learn which cases exist, which of them Java 24 removed, and how to find those that remain.'],
      c: ['key', 'Pinned = waits, but does not let go of the carrier. A few of these are harmless, eight at once stop everything.'], bad: ['carrier', 'rest'], on: ['vt'], f: [['vt', 'carrier', 'bad', 'pinned']], note: 'synchronized (conn) { return conn.send(request); }   // Java 21: the carrier waits too', m: ['synchronized', '21', 'occupied'] },
    { tag: 'THEORY', n: 'Why at all', h: 'Frames that cannot be moved',
      p: ['Unmounting means: the stack frames of the virtual thread are copied to the heap. That only works if nobody outside holds pointers into them, and if nobody has remembered **which OS thread** is running. Frames of native code (C, C++) do hold such pointers, and the JVM cannot move them. If there is a native frame on the stack, the thread must stay.',
        'With `synchronized` the reason was a different one. HotSpot recorded as the owner of a monitor the **platform thread**, i.e. the carrier. If the virtual thread had left, the next one mounted there would suddenly have been the owner of the lock. So the JVM preferred to keep it there. This was a property of the implementation, not of the language, and could therefore be removed.'],
      c: ['key', 'Two causes: native frames (fundamental) and monitors owned by the carrier (an old implementation detail).'], on: ['frame'], bad: ['carrier'], o: { mem: { c: ['Java frame → can move', 'native frame → cannot move', 'monitor (≤ 23) → owner was the carrier'], hl: [1, 2] } }, note: 'owner(monitor) = platform thread   // up to Java 23', m: ['native', 'all', 'occupied'] },
    { tag: 'VERSION', n: 'Java 21 to 23', h: 'The advice of the early years',
      p: ['In Java 21 to 23 a virtual thread was pinned whenever it blocked while inside a `synchronized` method or block, and also when it waited to **enter** one, or in `Object.wait()`. Short blocks that only change a few fields did no harm, as they never wait. The trouble came from I/O within the block: old JDBC drivers, HTTP clients, caches that load within `synchronized`.',
        'The advice was therefore: replace `synchronized` around I/O by `ReentrantLock`. Its implementation uses `LockSupport.park`, which lets the thread unmount. Many libraries were changed for this reason. If you must still support Java 21, the advice continues to apply. You find the places with `-Djdk.tracePinnedThreads=full`, which prints a stack trace for each pinned wait.'],
      c: ['warn', 'For Java 21 LTS this is still true: no I/O in synchronized when virtual threads are in use.'], v: 'Java 21–23', bad: ['carrier', 'frame'], o: { mem: { c: ['synchronized + I/O → pinned', 'waiting to enter synchronized → pinned', 'ReentrantLock + I/O → unmounts'], hl: [2] } }, note: 'lock.lock(); try { return conn.send(req); } finally { lock.unlock(); }', m: ['synchronized', '21 – 23', 'occupied'] },
    { tag: 'VERSION', n: 'JEP 491', h: 'Java 24: `synchronized` no longer pins',
      p: ['With JEP 491, HotSpot records the **virtual** thread as the owner of a monitor. Now a virtual thread can unmount while it holds a monitor, while it waits to enter one, and in `Object.wait()`. Nothing in your code has to change; the new JVM is enough. The first of our programs proves it: with a single carrier, a thread sleeps in a `synchronized` block, and another one runs nevertheless.',
        'So rewriting `synchronized` to `ReentrantLock` for this reason alone is no longer necessary from Java 24 on, and thus also in 25 LTS. `ReentrantLock` remains the right choice if you need `tryLock`, a time limit, fairness, interruptible waiting or several conditions. The property `jdk.tracePinnedThreads` was removed in 24 as well; it has no effect any more.'],
      c: ['key', 'From Java 24 on: choose between synchronized and ReentrantLock by features, not because of virtual threads.'], v: 'Java 24: JEP 491', on: ['vt', 'frame', 'carrier', 'rest'], f: [['carrier', 'rest', 'good', 'free for others']], o: { mem: { c: ['owner(monitor) = virtual thread', 'sleep in synchronized → unmounts ✓', 'Object.wait() → unmounts ✓'], hl: [0] } }, note: 'Java 21 → 25 LTS: the most frequent cause of pinning disappears by itself', m: ['synchronized', '24+', 'free'] },
    { tag: 'CONCEPT', n: 'What remains', h: 'Native frames and class initialization',
      p: ['Two cases still pin in Java 25 to 27. First: there is a **native frame** on the stack, for instance because Java called a C function via JNI or the Foreign Function API, which calls back into Java, and the Java code there blocks. Second: a thread blocks in a **static initializer**. The JVM itself calls `<clinit>`, so its native frame lies beneath. If you load configuration over the network in a `static { … }` block, the carrier waits.',
        'A third case was improved recently: if thread A initializes a class and B needs this class at that moment, then B must wait. Up to Java 25 B was pinned meanwhile; since Java 26 it unmounts (checked on JDK 25, 26 and 27). Class **loading** from a slow source counts as well, since it is triggered from within the JVM.'],
      c: ['warn', 'No I/O in static initializers. It was never a good idea, and now it costs a carrier, too.'], v: 'waiting for initialization: free since Java 26', bad: ['carrier', 'frame'], o: { mem: { c: ['handle()', '<clinit> of Config ← called by the VM', 'Thread.sleep / HTTP → pinned'], hl: [1] } }, note: 'class Config { static final Props P = loadFromServer(); }   // ✗', m: ['<clinit>', '25 – 27', 'occupied'] },
    { tag: 'CODE', n: 'Finding it', h: 'Flight Recorder knows every pinned wait',
      p: ['JFR has the event `jdk.VirtualThreadPinned`. It is on by default, with a threshold of 20 ms, so it records pinned waits that last longer. Since Java 24 it names the reason: `blockingOperation` says what was being waited for, and `pinnedReason` what held the thread, for example “VM call to Config.<clinit> on stack” or “Native method on stack”. The stack trace leads to the line.',
        'In production: `jcmd <pid> JFR.start duration=60s filename=app.jfr`, and afterwards `jfr print --events jdk.VirtualThreadPinned app.jfr`. A second event, `jdk.VirtualThreadSubmitFailed`, tells of threads which could not be handed to the scheduler. In a test you can also record within the program, as our second example shows, and let the build fail if an event appears.'],
      c: ['tip', 'Measure before you rewrite: no events in a load test means no problem.'], on: ['vt', 'frame'], o: { mem: { c: ['eventThread = "init"', 'blockingOperation = LockSupport.park', 'pinnedReason = VM call to Config.<clinit> on stack'], hl: [2] } }, note: 'jfr print --events jdk.VirtualThreadPinned app.jfr', m: ['reported', '24+: with reason', 'occupied'] },
    { tag: 'CONCEPT', n: 'Files and DNS', h: 'Blocked, though not pinned',
      p: ['Not every blocked carrier is a matter of pinning. For sockets, the operating system has non-blocking interfaces, and the JDK uses them. For ordinary **files** most systems have none that fit, so `Files.readString` blocks the carrier while the disk works. For this case the JVM compensates: it starts an additional carrier for that time, up to 256 in total.',
        'The same goes for the DNS lookup in `InetAddress.getByName`, which calls a function of the operating system. Normally both are quick. It becomes noticeable if thousands of virtual threads read large files from a slow network drive: the number of carriers rises to the limit, and then everything waits. There a `Semaphore` for file access helps, or a small pool of platform threads.'],
      c: ['tip', 'Sockets scale with virtual threads. Files do not, they only get a few extra carriers.'], on: ['vt', 'carrier'], bad: ['rest'], o: { mem: { c: ['socket: unmounts ✓', 'file: carrier blocked, +1 carrier', 'DNS: carrier blocked, +1 carrier'], hl: [1, 2] } }, note: '-Djdk.virtualThreadScheduler.maxPoolSize=256', m: ['file', 'all', 'blocked, replaced'] },
    { tag: 'PROBLEM', n: 'Standstill', h: 'How pinning turns into a deadlock',
      p: ['Pinning is at first only a loss of throughput: seven carriers instead of eight. It becomes dangerous if the pinned threads wait for something that only **another virtual thread** can deliver. Eight threads are pinned and wait for a lock; its owner was unmounted before and is now ready to go on and release the lock. But it gets no carrier. Everyone waits for everyone.',
        'This really happened in larger services on Java 21. The dump shows no cycle of locks, as the missing resource is not a lock but a carrier. The signs: CPU near zero, all `ForkJoinPool-1-worker-*` threads in the same library, and a growing number of requests. With Java 24 or later this combination needs native code or an initializer, and has become rare.'],
      c: ['warn', 'The carrier is a resource like a lock. Who waits while holding one can take part in a deadlock.'], bad: ['carrier', 'rest', 'frame'], o: { mem: { c: ['worker-1 … worker-8: pinned, wait for lock L', 'owner of L: runnable, has no carrier', '→ nobody moves'], hl: [0, 1, 2] } }, note: 'jstack: 8 carriers, all in LegacyClient.send()', m: ['lock L', '21', 'all occupied'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'ThreadLocal', h: 'One value per thread, times 100 000',
      p: ['`ThreadLocal` was often used as a cache: a `SimpleDateFormat`, a 64 KB buffer or a parser per thread, so that nobody has to create it anew. With 200 pooled threads that is 200 copies which live long and are used often. With one virtual thread per request, each copy is created, used **once** and thrown away. The cache never hits, and with 100 000 threads of 64 KB each, 6.4 GB are on the heap.',
        'Therefore: share immutable, thread-safe objects instead (`DateTimeFormatter` in place of `SimpleDateFormat`), create small things anew, and for really expensive objects use a small bounded pool, for example an `ArrayBlockingQueue`. For the second use of `ThreadLocal`, passing on the context of a request, there is a better tool, `ScopedValue`, in the lesson after next.'],
      c: ['key', 'ThreadLocal as a cache assumes that threads are few and are reused. Virtual threads are neither.'], bad: ['vt'], o: { mem: { c: ['200 × 64 KB = 12.5 MB', '100 000 × 64 KB = 6.1 GB'], hl: [1] } }, note: 'private static final DateTimeFormatter F = DateTimeFormatter.ISO_DATE;   // shared, immutable', m: ['-', '-', '-'] },
    { tag: 'CASE', n: 'Cache stampede', h: 'One lock for loading, the modern way',
      p: ['A cache loads missing values in a `synchronized` method: `if (!map.containsKey(k)) map.put(k, load(k))`. With Java 21 each `load`, i.e. a call to the database, pins a carrier. The team first changes to `ReentrantLock`. That removes the pinning, but not the true problem: a single lock lets **all** keys load one after the other, on Java 25 just as before.',
        'Better is a lock per key. `ConcurrentHashMap<K, Future<V>>` with `putIfAbsent`: the first one creates the task and runs it, the others wait for its `get()`. Waiting unmounts, and different keys load at the same time. Note that `computeIfAbsent` with a slow function holds a `synchronized` bin: in Java 21 that pins, and in every version it blocks other keys of the same bin.'],
      c: ['key', 'Pinning was the symptom, too wide a lock the disease. Make critical sections short in any case.'], on: ['vt', 'rest'], o: { mem: { c: ['one lock: A, B, C load in turn', 'Future per key: A, B, C at the same time', '2nd request for A waits for the Future of A'], hl: [1] } }, note: 'Future<V> f = map.putIfAbsent(k, task); if (f == null) { task.run(); f = task; } return f.get();', m: ['FutureTask', 'all', 'free'], hub: [['sys', 'cache-stampede']] },
    { tag: 'TRADE-OFF', n: 'Which version?', h: 'Virtual threads on 21, or wait for 25?',
      p: ['On 21 they are final and usable, if your own code and the libraries on the request path do no I/O in `synchronized`. The large libraries were adjusted in 2023 and 2024: check the version of the JDBC driver, the connection pool and the HTTP client. A load test with `-Djdk.tracePinnedThreads=short` shows the rest.',
        'On 25 LTS this search is unnecessary for `synchronized`. If the change of version is planned anyway, do it first, and turn on virtual threads afterwards: two changes, two measurements. Native libraries deserve a look in any version, for example compression, cryptography or machine learning via JNI. Pure calculation in C does not pin for long in the harmful sense: it is work, not waiting, and belongs in a fixed pool.'],
      c: ['tip', 'First the JDK, then the switch. Otherwise you do not know which of the two helped or hurt.'], on: ['vt', 'carrier'], note: '21: tracePinnedThreads   ·   24+: JFR VirtualThreadPinned', m: ['-', '21 or 25', '-'],
      table: [['The thread waits …', 'Java 21–23', 'Java 24 / 25', 'Java 26 / 27'], ['inside synchronized', 'pinned', 'free', 'free'], ['for entry into synchronized', 'pinned', 'free', 'free'], ['in Object.wait()', 'pinned', 'free', 'free'], ['with ReentrantLock', 'free', 'free', 'free'], ['for another thread’s <clinit>', 'pinned', 'pinned', 'free'], ['inside its own <clinit>', 'pinned', 'pinned', 'pinned'], ['beneath a native frame', 'pinned', 'pinned', 'pinned']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about pinning',
      p: ['“Does `synchronized` pin virtual threads?” The good answer names the version: up to 23 yes, from 24 on no, JEP 491. Many articles on the net still say yes without a version. “What pins today?” Native frames on the stack, and blocking in a static initializer. “How do you find it?” JFR event `jdk.VirtualThreadPinned`.',
        '“Is pinning incorrect?” No. The program computes the right result; it only scales worse, in the extreme case down to a standstill. “Does a short `synchronized` block pin?” Even in Java 21 only **waiting** inside is a problem; incrementing a counter in it costs nothing. “Should we replace every `synchronized`?” No, only on Java 21 and only around I/O.'],
      c: ['key', 'Always answer with the version: “up to Java 23 …, since Java 24 …”.'], on: ['vt', 'frame', 'carrier'], o: { mem: { c: ['≤ 23: synchronized + waiting, native, <clinit>', '≥ 24: native, <clinit>'], hl: [1] } }, note: 'JEP 491: Synchronize Virtual Threads without Pinning', m: ['-', '24', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Pinning in one table',
      p: ['A virtual thread leaves its carrier if its frames can be moved. Today that is almost always so. What remains is easy to avoid: no slow work in initializers, and care with native callbacks.',
        'The next lesson builds on the cheap threads: if each subtask may have its own thread, we need an order that says who waits for whom and who cancels whom. That is **structured concurrency**.'],
      c: ['key', 'Java 24+: use synchronized freely, keep the blocks short, and keep I/O out of static initializers.'], on: ['vt', 'carrier', 'rest'], note: 'measure with JFR, then act', m: ['rare', '24+', 'free'],
      table: [['Symptom', 'Cause', 'Cure'], ['All carriers in one library (21)', 'I/O in synchronized', 'Java 24+, new library version or ReentrantLock'], ['Event with <clinit>', 'I/O in static initializer', 'load later, e.g. holder or constructor'], ['Event with native method', 'callback from C blocks', 'own pool of platform threads'], ['Heap full of buffers', 'ThreadLocal cache', 'share or pool the objects'], ['Many carriers', 'file or DNS access', 'Semaphore']] },
  ],
  code: { title: 'JAVA', name: 'WhoPins.java', jdk: 25, noviz: true, local: 'it needs real threads', note: 'One carrier only. On Java 21 the first two lines would say “pinned”.', src: `import java.util.concurrent.*;
import java.util.concurrent.locks.*;

public class Main {
    static void sleep(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { } }

    static class SlowInit {
        static final int VALUE;
        static { sleep(60_000); VALUE = 42; }            // waiting in a static initializer
    }

    // Can another virtual thread run while this one waits?
    static void probe(String what, Runnable waits) throws InterruptedException {
        Thread v = Thread.startVirtualThread(waits);
        while (v.getState() != Thread.State.TIMED_WAITING) Thread.onSpinWait();
        CountDownLatch other = new CountDownLatch(1);
        Thread.startVirtualThread(other::countDown);
        System.out.println(what + (other.await(1, TimeUnit.SECONDS) ? "carrier is free" : "PINNED"));
        v.interrupt();
        v.join();
    }

    public static void main(String[] args) throws Exception {
        System.setProperty("jdk.virtualThreadScheduler.parallelism", "1");
        System.setProperty("jdk.virtualThreadScheduler.maxPoolSize", "1");
        Object monitor = new Object();
        ReentrantLock lock = new ReentrantLock();

        probe("sleep in synchronized:      ", () -> { synchronized (monitor) { sleep(60_000); } });
        probe("Object.wait:                ", () -> {
            synchronized (monitor) { try { monitor.wait(60_000); } catch (InterruptedException e) { } }
        });
        probe("sleep with ReentrantLock:   ", () -> { lock.lock(); try { sleep(60_000); } finally { lock.unlock(); } });
        probe("sleep in static initializer: ", () -> System.out.println("value " + SlowInit.VALUE));
    }
}`, out: `sleep in synchronized:      carrier is free
Object.wait:                carrier is free
sleep with ReentrantLock:   carrier is free
sleep in static initializer: PINNED
value 42` },
  codes: [
    { title: 'JAVA', name: 'FindWithJfr.java', jdk: 25, noviz: true, local: 'it needs Flight Recorder', src: `import java.nio.file.*;
import java.time.Duration;
import jdk.jfr.Recording;
import jdk.jfr.consumer.*;

public class Main {
    static class Config {
        static final String URL;
        static {
            try { Thread.sleep(80); } catch (InterruptedException e) { }   // imagine an HTTP call
            URL = "db:5432";
        }
    }

    public static void main(String[] args) throws Exception {
        Path file = Files.createTempFile("pin", ".jfr");
        Object lock = new Object();
        try (Recording r = new Recording()) {
            r.enable("jdk.VirtualThreadPinned").withThreshold(Duration.ofMillis(20));
            r.start();
            Thread.ofVirtual().name("with-monitor").start(() -> {
                synchronized (lock) { try { Thread.sleep(80); } catch (InterruptedException e) { } }
            }).join();
            Thread.ofVirtual().name("first-request").start(() -> System.out.println("connect to " + Config.URL)).join();
            r.stop();
            r.dump(file);
        }
        for (RecordedEvent e : RecordingFile.readAllEvents(file)) {
            System.out.println("thread:    " + e.<RecordedThread>getValue("eventThread").getJavaName());
            System.out.println("waits in:  " + e.getString("blockingOperation"));
            System.out.println("pinned by: " + e.getString("pinnedReason"));
        }
        Files.delete(file);
    }
}`, out: `connect to db:5432
thread:    first-request
waits in:  LockSupport.park
pinned by: VM call to Main$Config.<clinit> on stack` },
  ],
  quiz: [
    ['Java 25: a virtual thread sleeps in a `synchronized` block. What about the carrier?', ['It is free, since Java 24', 'It is always pinned', 'It ends', 'Only free with ReentrantLock'], 0, 'JEP 491: the virtual thread itself is the owner of the monitor.'],
    ['What still pins on Java 27?', ['LockSupport.park', 'Object.wait', 'Waiting in a static initializer', 'Reading a socket'], 2, 'The VM calls <clinit>, so a native frame lies beneath.'],
    ['Why is a ThreadLocal buffer of 64 KB a problem with virtual threads?', ['It pins', 'There are very many threads, and none is reused', 'It is not supported', 'It is shared'], 1, 'The cache never hits and costs 64 KB per thread.'],
  ],
  cheat: ['Pinned = waits without leaving the carrier.', '21–23: synchronized + waiting pins. 24+: no longer (JEP 491).', 'Still pins: native frames, I/O in static initializers.', 'Waiting for another thread’s initializer: free since 26.', 'JFR: jdk.VirtualThreadPinned (from 20 ms), with pinnedReason.', 'Files and DNS block the carrier; the JVM adds some.', 'No ThreadLocal caches with virtual threads.'],
}),
'structured-concurrency': lesson({
  min: 25, v: 'Java 27 preview',
  learn: ['Say which three problems of `ExecutorService` a scope solves', 'Use open, fork, join and close in the right order', 'Choose among the ready-made joiners', 'Follow how a failure cancels the siblings', 'Set a time limit and write your own joiner', 'Know the API differences between Java 21, 25, 26 and 27'],
  met: ['Phase', 'Subtasks', 'Scope'],
  boxes: [['owner', 'Owner', 'user', 'handle()'], ['scope', 'Scope', 'layers', 'try block'], ['a', 'Subtask A', 'code', 'customer'], ['b', 'Subtask B', 'code', 'orders']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['A: UNAVAILABLE', 'B: UNAVAILABLE', 'scope: open'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The request has long since failed, and its helpers keep working',
      p: ['A handler needs customer and orders, and starts two tasks with an `ExecutorService`. Then `customer.get()` throws, the handler ends with an error, and the request is over. But the task for the orders runs on: it holds a connection, writes a log line two seconds later, and nobody will ever read its result. Vice versa: if the orders fail at once, the handler still waits two seconds for the customer before it notices.',
        'With normal method calls this cannot happen: a method returns only when everything it called has returned. **Structured concurrency** brings this rule to threads. Subtasks live inside a block; when the block is left, all of them have ended, with success, failure or cancellation. Java offers `StructuredTaskScope` for it, still as a **preview** in Java 27.'],
      c: ['key', 'If a task splits into subtasks, they all come back to the same place: the block in which they were started.'], v: 'Java 27: 7th preview (JEP 533)', bad: ['b'], on: ['owner'], f: [['owner', 'b', 'bad', 'orphaned']], note: 'Future<Customer> c = ex.submit(…); Future<List<Order>> o = ex.submit(…); c.get(); o.get();', m: ['unstructured', '2', 'none'], hub: [['py', 'async-patterns']] },
    { tag: 'CODE', n: 'Basic form', h: 'open, fork, join, get',
      p: ['`try (var scope = StructuredTaskScope.open()) { … }`. Within the block, `fork(callable)` starts a subtask, each in a **new virtual thread**, and returns a `Subtask<T>`. `scope.join()` waits for the subtasks. After that `subtask.get()` gives the value without waiting. At the end of the block, `close()` is called, which waits until the last thread has really ended.',
        'A `Subtask` is not a `Future`. Its `get()` never blocks: before `join` it throws `IllegalStateException`. Its state is `UNAVAILABLE`, `SUCCESS` or `FAILED`. This is deliberate: the one place for waiting is `join`, so that there is only one place at which errors, time limits and interruption have to be handled.'],
      c: ['key', 'fork splits, join merges, get only reads. Waiting happens in exactly one line.'], on: ['owner', 'scope', 'a', 'b'], f: [['scope', 'a', 'good', 'fork'], ['scope', 'b', 'good', 'fork']], o: { mem: { c: ['fork → A, B run', 'join → waits for both', 'A.get(), B.get() → values'], hl: [1] } }, note: 'var c = scope.fork(() -> customer(id)); var o = scope.fork(() -> orders(id)); scope.join(); return new Page(c.get(), o.get());', m: ['join', '2 running', 'open'] },
    { tag: 'CONCEPT', n: 'Failure', h: 'One fails, the others are cancelled',
      p: ['`open()` without an argument has the policy: **all must succeed**. If a subtask throws, the scope is cancelled: the threads of all others are interrupted, further `fork` calls start nothing new, and `join()` returns at once by throwing. In Java 27 that is an `ExecutionException`, whose cause is the exception of the subtask. The handler no longer waits two seconds for a result that nobody needs.',
        'Interruption is, as always, only a request. A subtask that ignores it runs on, and then `close()` waits for it, as the promise says: no thread outlives the block. So subtasks must react to interruption; blocking calls of the JDK do so by themselves in virtual threads, including socket reads.'],
      c: ['warn', 'A subtask that swallows InterruptedException keeps the whole scope waiting in close().'], bad: ['a'], on: ['scope'], dim: ['b'], f: [['a', 'scope', 'bad', 'IOException'], ['scope', 'b', 'bad', 'interrupt']], o: { mem: { c: ['A: FAILED (IOException)', 'B: interrupted → UNAVAILABLE', 'join() → ExecutionException, cause IOException'], hl: [0, 2] } }, note: 'catch (ExecutionException e) { throw new PageException(e.getCause()); }', m: ['join throws', 'A ✗ B –', 'cancelled'] },
    { tag: 'THEORY', n: 'The tree', h: 'Structure means: the tree is visible',
      p: ['A subtask may open a scope itself. This gives a tree of scopes which corresponds exactly to the tree of calls. If the outermost is cancelled, the owner of the inner one is interrupted in its `join`, its scope is cancelled, and so on down to the leaves. An `ExecutorService` knows nothing of this relation: for it, all tasks are equal and have no parent.',
        'The tools see the tree as well. `jcmd <pid> Thread.dump_to_file -format=json` lists the threads grouped by scope, with its name, its owner and its parent. So in the dump of a server you read which request waits for which parts. Compare `goto` and structured programming: there, too, the gain came from a **restriction**, one entrance and one exit per block.'],
      c: ['tip', 'Give scopes and threads names; the JSON dump then reads like a call tree.'], on: ['owner', 'scope', 'a', 'b'], o: { mem: { c: ['order-page (owner: request-17)', '├ part-0 customer', '└ part-1 orders → scope “items” → …'], hl: [0] } }, note: '"container": "order-page/…", "owner": 35, "threads": [ { "name": "part-0", "state": "WAITING" } … ]', m: ['any', 'tree', 'nested'] },
    { tag: 'CONCEPT', n: 'Joiners', h: 'The policy is a separate object',
      p: ['Not each splitting wants “all must succeed”. What `join` waits for and what it returns is decided by a `Joiner`, passed to `open`. `allSuccessfulOrThrow()`: waits for all, returns a `List<T>` of the results in the order of the forks. `anySuccessfulOrThrow()`: returns the value of the **first success** and cancels the rest; it throws only if all fail. `awaitAllSuccessfulOrThrow()`: like `open()` without an argument, for subtasks with different types.',
        '`allUntil(predicate)`: waits until all have ended or the condition is met for one, and returns the **subtasks** themselves, with success or failure. With `allUntil(s -> false)` you collect everything, whatever happens: good for “show what there is”. This replaces `awaitAll()`, which existed up to Java 26.'],
      c: ['key', 'The joiner answers two questions: when is it enough, and what does join return?'], v: 'Names as of Java 27', on: ['scope'], o: { mem: { c: ['allSuccessfulOrThrow → List<T>', 'anySuccessfulOrThrow → T', 'awaitAllSuccessfulOrThrow → null', 'allUntil(p) → List<Subtask<T>>'], hl: [0, 1] } }, note: 'StructuredTaskScope.open(Joiner.<Quote>allSuccessfulOrThrow())', m: ['join', 'n', 'policy'],
      table: [['Joiner', 'join() returns', 'Cancels when', 'Use'], ['allSuccessfulOrThrow', 'List<T>', 'one fails', 'n equal parts'], ['anySuccessfulOrThrow', 'T', 'one succeeds', 'mirrors, race'], ['awaitAllSuccessfulOrThrow', 'null', 'one fails', 'parts of different types'], ['allUntil(p)', 'List<Subtask<T>>', 'p is true', 'partial results']] },
    { tag: 'CODE', n: 'Race', h: 'The fastest mirror wins',
      p: ['Three servers have the same data. `open(Joiner.<String>anySuccessfulOrThrow())`, three forks, `return scope.join();`. The first successful result ends the waiting; the others are interrupted, and their sockets closed. A server that fails immediately does not win the race, since only **successes** count. If all three fail, `join` throws with the exception of the first failed one.',
        'Compared with `invokeAny` this does the same with less ceremony, and it is part of the tree: if the request itself is cancelled, the race is cancelled too. Think before you use it, though: a race triples the load on the servers. For slow outliers it is gentler to start the second attempt only after, say, the 95th percentile of the usual time, what is known as **hedging**.'],
      c: ['tip', 'Type witness needed: `Joiner.<String>anySuccessfulOrThrow()`, otherwise the compiler infers Object.'], on: ['a', 'scope'], dim: ['b'], f: [['a', 'scope', 'good', 'first success']], o: { mem: { c: ['mirror 1: ConnectException', 'mirror 2: 35 ms ✓', 'mirror 3: interrupted'], hl: [1] } }, note: 'for (var m : mirrors) scope.fork(() -> load(m)); return scope.join();', m: ['join', '1 ✓ 1 ✗ 1 –', 'cancelled'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'CONCEPT', n: 'Time limit', h: 'One deadline for the whole block',
      p: ['`open(joiner, cf -> cf.withTimeout(Duration.ofMillis(500)))`. When the time is up, the scope is cancelled, the rest is interrupted, and the joiner decides what happens: in Java 27 the throwing joiners end with an `ExecutionException` whose cause is a `CancelledByTimeoutException`; `allUntil` simply returns what there is, unfinished subtasks being `UNAVAILABLE`.',
        'The configuration has two more settings: `withName("order-page")` for dumps and `withThreadFactory(…)`, for example in order to name the threads, or, rarely, to use platform threads. One limit for the block is better than one for each part: the user waits for the page, not for the parts. An inner scope can have a shorter one, never effectively a longer one.'],
      c: ['key', 'The time limit belongs to the scope. It ends the waiting and the work, unlike `future.get(t)`.'], on: ['scope', 'a'], bad: ['b'], o: { mem: { c: ['0 ms    open, limit 500 ms', '120 ms  A SUCCESS', '500 ms  limit → B interrupted'], hl: [2] } }, note: 'open(Joiner.<String>allUntil(s -> false), cf -> cf.withTimeout(Duration.ofMillis(500)).withName("page"))', m: ['join', 'A ✓ B –', 'time is up'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Rules', h: 'What the scope enforces',
      p: ['The structure is checked, not just recommended. Only the **owner**, i.e. the thread that opened the scope, or a thread in the scope itself, may `fork`; only the owner may `join`. Others get a `WrongThreadException`. After `join`, no `fork` any more. If you forget `join` after a fork, `close` throws an `IllegalStateException`: “Owner did not join after forking”. You cannot return the scope from the method and go on using it elsewhere, either.',
        'In this way many errors appear in the first test, and not in production. In return, some things are impossible by design: a background task which outlives the request, or a scope in a field. For that there is still `ExecutorService`. The two do not compete: one is for splitting **one** task, the other for **independent** tasks of a long-lived service.'],
      c: ['warn', 'A fork without a join is a programming error and is reported as such.'], on: ['owner', 'scope'], o: { mem: { c: ['fork from another thread → WrongThreadException', 'close without join → IllegalStateException', 'fork after join → IllegalStateException'], hl: [0, 1, 2] } }, note: 'java.lang.IllegalStateException: Owner did not join after forking', m: ['checked', '-', 'one owner'] },
    { tag: 'CODE', n: 'Your own joiner', h: 'Two of three are enough',
      p: ['If none of the ready-made ones fits, implement `Joiner<T, R, X>`: `onFork` is called for each fork, `onComplete` for each finished subtask, **in its thread**; if one of them returns `true`, the scope is cancelled. `result()` supplies the value of `join`, `timeout()` the value (or the exception) when the time is up. An example is a quorum: as soon as two of three replicas have given an answer, the third is superfluous.',
        'Because `onComplete` is called by several threads at once, the joiner must be thread-safe: `ConcurrentLinkedQueue`, `AtomicInteger` or a lock. And a joiner belongs to **one** scope; create a new one each time. For many wishes `allUntil` with a predicate that counts is enough, without a class of your own.'],
      c: ['warn', 'onComplete runs in the threads of the subtasks, at the same time: use thread-safe state.'], on: ['scope', 'a', 'b'], o: { mem: { c: ['onComplete(A ✓) → 1 of 2, false', 'onComplete(C ✓) → 2 of 2, true → cancel', 'result() → [A, C]'], hl: [1] } }, note: 'public boolean onComplete(Subtask<T> s) { return s.state() == SUCCESS && ok.add(s.get()) && n.incrementAndGet() >= 2; }', m: ['quorum', '2 ✓ 1 –', 'cancelled'] },
    { tag: 'BRIDGE', n: 'Context', h: 'Scoped values travel along',
      p: ['Subtasks often need the context of the request: user, tenant, trace id. A `ThreadLocal` is empty in the new thread. `ScopedValue`s, by contrast, are **inherited** automatically by threads that were created with `fork`. No copy is made; parent and child read the same binding, which nobody can change.',
        'This works because of the structure: since the children are guaranteed to end before the block, and thus before the binding of the parent, the value is valid as long as anybody reads it. Therefore binding within an open scope and then forking is forbidden: `StructureViolationException`. Bind first, open then. The next lesson deals with scoped values in detail.'],
      c: ['key', 'Scoped values flow into forked subtasks, but not into tasks of an ExecutorService.'], v: 'ScopedValue: Java 25', on: ['owner', 'a', 'b'], f: [['owner', 'a', 'good', 'USER'], ['owner', 'b', 'good', 'USER']], o: { mem: { c: ['where(USER, "asha").run(…)', '  open → fork → USER.get() = "asha" ✓'], hl: [1] } }, note: 'ScopedValue.where(USER, u).call(() -> { try (var s = open()) { … } })', m: ['fork', 'inherit', 'open'] },
    { tag: 'VERSION', n: 'Versions', h: 'Seven previews, and the API changed',
      p: ['In Java 21 to 24 you created the scope with `new StructuredTaskScope.ShutdownOnFailure()`, and called `join()` and `throwIfFailed()`. Many articles still show this; it does not compile any more. Java 25 brought the static `open` and the joiners. Java 26 polished: `allSuccessfulOrThrow` returns a `List` in place of a `Stream`, and `anySuccessfulResultOrThrow` became `anySuccessfulOrThrow`.',
        'Java 27 (JEP 533) changes the exceptions: `join` now throws the checked `ExecutionException`, where up to 26 it was the unchecked `StructuredTaskScope.FailedException`; the joiner has a third type parameter for it, and `awaitAll()` is gone. Preview means: compile with `--enable-preview --release 27`, run with `--enable-preview`, and the class files run on exactly that version only. Nothing for a library, then.'],
      c: ['warn', 'Examples with ShutdownOnFailure are outdated. Look at the version first, then at the code.'], v: 'preview: 21 → 27', on: ['scope'], o: { mem: { c: ['21–24: new ShutdownOnFailure()', '25: open(), Joiner, FailedException', '26: List in place of Stream', '27: ExecutionException, timeout()'], hl: [3] } }, note: 'javac --enable-preview --release 27 Main.java && java --enable-preview Main', m: ['-', '-', 'preview'],
      table: [['', '21–24', '25', '26', '27'], ['Create', 'new ShutdownOnFailure()', 'open(joiner)', 'open(joiner)', 'open(joiner)'], ['Failure', 'throwIfFailed()', 'FailedException', 'FailedException', 'ExecutionException'], ['Race', 'ShutdownOnSuccess', 'anySuccessfulResultOrThrow', 'anySuccessfulOrThrow', 'anySuccessfulOrThrow'], ['Collect all', 'subclass', 'awaitAll', 'awaitAll', 'allUntil(s -> false)']] },
    { tag: 'CASE', n: 'Today', h: 'What to do without a preview',
      p: ['In production most teams do not use preview features. The **idea** works today all the same: `try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { … }` guarantees with `close()` that no task survives the block. What is missing is the cancelling of siblings. You add it yourself: catch the first failure, then `ex.shutdownNow()`, which interrupts the rest.',
        'Our second program shows this pattern as a small method `allOrNothing`, with an `ExecutorCompletionService`, so that a failure is seen at once and not only when its turn comes. Hide such a helper behind an interface of your own; if the API becomes final, exchange the inside. Spring, Quarkus and others do the same.'],
      c: ['tip', 'Block + close + shutdownNow at the first failure: structured concurrency with final features.'], v: 'works from Java 21', on: ['owner', 'scope'], o: { mem: { c: ['submit all', 'take(): next finished one', 'failure → shutdownNow()', 'close() waits for the rest'], hl: [2] } }, note: 'allOrNothing(List.of(() -> customer(id), () -> orders(id)))', m: ['take', 'n', 'executor'], hub: [['sys', 'graceful-degradation']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about structured concurrency',
      p: ['“What is it?” Subtasks live within a syntactic block, errors and cancellation flow along the tree, nothing outlives the block. “Where is the difference from `CompletableFuture.allOf`?” There a failure does not cancel the others, `cancel` does not interrupt, and the tasks have no parent. “Does Kotlin have it?” Yes, `coroutineScope`; Python has `asyncio.TaskGroup`, Swift task groups.',
        '“Is it final?” In Java 27 not yet, seventh preview. “Why `Subtask` and not `Future`?” In order to have only one waiting place. “What if the owner is interrupted?” `join` throws `InterruptedException`, and `close` cancels the subtasks and waits for them. “When not?” For fire-and-forget and for long-lived consumers.'],
      c: ['key', 'Three words: lifetime (block), failure (cancels siblings), observation (tree in the dump).'], on: ['owner', 'scope', 'a', 'b'], note: 'Kotlin coroutineScope · Python TaskGroup · Swift TaskGroup · Java StructuredTaskScope', m: ['-', '-', '-'], hub: [['fast', 'async-await']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Structured concurrency in one table',
      p: ['Split within a block, wait at one place, and let failures cancel what has become pointless. Even without the preview API this is the best rule for parallel parts of a request.',
        'What is still open is how the context reaches the subtasks: that is the job of `ScopedValue`, final since Java 25, in the next lesson.'],
      c: ['key', 'open → fork … fork → join → get → close. In this order, in one method.'], on: ['owner', 'scope', 'a', 'b'], note: 'no thread outlives its block', m: ['close', 'all ended', 'closed'],
      table: [['', 'ExecutorService', 'StructuredTaskScope'], ['Lifetime of the tasks', 'independent of the caller', 'within the block'], ['Failure of one', 'the others run on', 'the others are cancelled'], ['Waiting', 'get on each Future', 'one join'], ['Interrupting the caller', 'reaches only the caller', 'reaches all subtasks'], ['Thread dump', 'flat list', 'tree'], ['Suited for', 'independent tasks, services', 'parts of one task']] },
  ],
  code: { title: 'JAVA', name: 'OrderPage.java', jdk: 27, preview: true, noviz: true, local: 'it needs real threads', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.*;

public class Main {
    record Page(String customer, List<String> orders) { }

    static <T> T after(long ms, String name, T value) throws InterruptedException {
        try { Thread.sleep(ms); return value; }
        catch (InterruptedException e) { System.out.println("  " + name + " cancelled"); throw e; }
    }

    static Page page(boolean customerFails) throws InterruptedException, ExecutionException {
        try (var scope = StructuredTaskScope.open()) {                  // all must succeed
            var customer = scope.fork(() -> {
                if (customerFails) throw new java.io.IOException("customer service down");
                return after(10, "customer", "Asha");
            });
            var orders = scope.fork(() -> after(customerFails ? 60_000 : 20, "orders", List.of("#7", "#9")));
            scope.join();                                               // the only place that waits
            return new Page(customer.get(), orders.get());
        }
    }

    static String fastest(Map<String, Long> mirrors) throws Exception {
        try (var scope = StructuredTaskScope.open(Joiner.<String>anySuccessfulOrThrow())) {
            mirrors.forEach((name, ms) -> scope.fork(() -> {
                if (ms < 0) throw new java.net.ConnectException(name);
                return after(ms, name, name);
            }));
            return scope.join();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println(page(false));
        try { page(true); } catch (ExecutionException e) { System.out.println("page failed: " + e.getCause().getMessage()); }

        System.out.println("winner: " + fastest(Map.of("mirror-1", -1L, "mirror-2", 10L, "mirror-3", 60_000L)));

        // partial results with a deadline
        try (var scope = StructuredTaskScope.open(Joiner.<String>allUntil(s -> false),
                cf -> cf.withTimeout(Duration.ofMillis(300)).withName("offers"))) {
            scope.fork(() -> "books");
            scope.fork(() -> { throw new IllegalStateException("no stock"); });
            scope.fork(() -> after(60_000, "slow shop", "toys"));
            for (Subtask<String> s : scope.join()) System.out.println(switch (s.state()) {
                case SUCCESS -> "ok      " + s.get();
                case FAILED -> "failed  " + s.exception().getMessage();
                case UNAVAILABLE -> "late";
            });
        }
    }
}`, out: `Page[customer=Asha, orders=[#7, #9]]
  orders cancelled
page failed: customer service down
  mirror-3 cancelled
winner: mirror-2
  slow shop cancelled
ok      books
failed  no stock
late` },
  codes: [
    { title: 'JAVA', name: 'WithoutPreview.java', noviz: true, local: 'it needs real threads', note: 'The same idea with final features, from Java 21.', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    // all succeed, or the first failure cancels the rest; nothing outlives the call
    static <T> List<T> allOrNothing(List<Callable<T>> tasks) throws InterruptedException, ExecutionException {
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            var done = new ExecutorCompletionService<T>(ex);
            List<Future<T>> fs = new ArrayList<>();
            for (Callable<T> t : tasks) fs.add(done.submit(t));
            try {
                for (int i = 0; i < fs.size(); i++) done.take().get();       // in order of completion
            } catch (ExecutionException | InterruptedException e) {
                ex.shutdownNow();                                            // interrupt the siblings
                throw e;
            }
            return fs.stream().map(Future::resultNow).toList();
        }                                                                    // close(): wait until all have ended
    }

    public static void main(String[] args) throws Exception {
        System.out.println(allOrNothing(List.of(() -> { Thread.sleep(30); return "customer"; }, () -> "orders")));
        try {
            allOrNothing(List.of(
                () -> { try { Thread.sleep(60_000); } finally { System.out.println("sibling stopped"); } return "x"; },
                () -> { Thread.sleep(50); throw new IllegalStateException("orders down"); }));
        } catch (ExecutionException e) { System.out.println("failed: " + e.getCause().getMessage()); }
    }
}`, out: `[customer, orders]
sibling stopped
failed: orders down` },
  ],
  quiz: [
    ['With `StructuredTaskScope.open()`, one of three subtasks fails. What happens?', ['The others finish normally', 'join waits for all and returns null', 'The others are interrupted, join throws', 'The scope restarts the subtask'], 2, 'In Java 27 an ExecutionException with the original as its cause.'],
    ['What does `subtask.get()` do before `join()`?', ['It throws IllegalStateException', 'It waits', 'It returns null', 'It cancels the subtask'], 0, 'join is the only place for waiting.'],
    ['Which joiner suits three mirrors with the same data?', ['allSuccessfulOrThrow', 'anySuccessfulOrThrow', 'awaitAllSuccessfulOrThrow', 'allUntil(s -> false)'], 1, 'The first success wins, the rest is cancelled.'],
  ],
  cheat: ['try (var s = StructuredTaskScope.open(joiner, cf -> cf.withTimeout(d))) { fork…; join; }', 'fork → new virtual thread; get only after join.', 'Failure cancels the siblings; close waits for all.', 'Joiners: allSuccessful, anySuccessful, awaitAllSuccessful, allUntil.', '27: ExecutionException; 25/26: FailedException; 21–24: ShutdownOnFailure.', 'Scoped values are inherited by forks.', 'Preview: --enable-preview, class files only for this version.'],
}),
'scoped-values': lesson({
  min: 21, v: 'Java 25',
  learn: ['Name four weaknesses of ThreadLocal as a carrier of context', 'Bind a ScopedValue with where, run and call', 'Follow nested bindings and what is visible where', 'Pass context to forked subtasks', 'Replace a ThreadLocal context in existing code', 'Recognise the cases in which ThreadLocal stays'],
  met: ['USER', 'Bound by', 'Thread'],
  boxes: [['filter', 'Filter', 'shield', 'binds USER'], ['service', 'Service', 'gear', 'knows nothing'], ['repo', 'Repository', 'db', 'reads USER'], ['child', 'Subtask', 'layers', 'inherits']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BINDINGS', c: ['USER: not bound'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does the repository know who is signed in?',
      p: ['A web filter recognises the user. Eight calls deeper, the repository needs the tenant, the logger the trace id. Passing `User user` as a parameter through every method would be honest, but the signatures of fifty methods in between, some of them in libraries, would change for something they do not use themselves. So frameworks have always used a hidden channel: `ThreadLocal`.',
        'Java 25 finalised a second one: **`ScopedValue`**. You bind a value for the duration of **one call**; everything called from there, however deep, can read it, nobody can change it, and after the call it is gone by itself. A hidden parameter, then, with the advantages of a real one.'],
      c: ['key', 'ScopedValue = an implicit, immutable method parameter with an end you can see in the code.'], v: 'Java 25: JEP 506', on: ['filter', 'repo'], dim: ['service'], f: [['filter', 'repo', 'good', 'USER']], note: 'ScopedValue.where(USER, user).run(() -> chain.handle(request));', m: ['?', '-', 'request'] },
    { tag: 'PROBLEM', n: 'ThreadLocal', h: 'Four weaknesses of the old way',
      p: ['**Mutable from anywhere**: whoever can read can also `set`, so in a large system nobody knows who changed the user. **Unclear lifetime**: the value stays until someone calls `remove()`; if that is forgotten in a pool, the next request sees the previous user, a security hole that has really occurred many times.',
        '**Expensive inheritance**: `InheritableThreadLocal` copies the whole map for each child thread, as each could change its values. **Memory**: one entry per thread, for as long as the thread lives. With 200 pooled threads you could live with all this. With 100 000 virtual threads that split into subtasks, it becomes slow and large.'],
      c: ['warn', 'A forgotten remove() in a thread pool shows user B the data of user A.'], bad: ['filter', 'repo'], o: { mem: { c: ['request 1: set(asha) … remove() forgotten', 'worker-3 goes back to the pool', 'request 2 on worker-3: get() = asha ✗'], hl: [2] } }, note: 'try { USER.set(u); chain.handle(r); } finally { USER.remove(); }   // always needed', m: ['asha (stale)', 'set', 'worker-3'] },
    { tag: 'CODE', n: 'Basic form', h: 'newInstance, where, run, get',
      p: ['Declare the key as a constant: `static final ScopedValue<User> USER = ScopedValue.newInstance();`. Bind and execute: `ScopedValue.where(USER, user).run(() -> handle(request));`. Within `handle` and everything it calls, `USER.get()` gives the user. When `run` returns, normally or by an exception, the binding is gone. There is no `set` and no `remove`, so you cannot forget it.',
        'If a result is needed, use `call` instead of `run`: `Page p = ScopedValue.where(USER, user).call(() -> page(id));`. `call` may throw a checked exception, whose type the compiler infers. Several values are chained: `where(USER, u).where(TRACE, t).run(…)`.'],
      c: ['key', 'The binding lasts exactly as long as the lambda runs. The indentation shows its lifetime.'], v: 'Java 25', on: ['filter', 'service', 'repo'], o: { mem: { c: ['where(USER, asha).run(() -> {', '    handle → service → repo: USER.get() = asha', '})   // gone'], hl: [1] } }, note: 'static final ScopedValue<User> USER = ScopedValue.newInstance();', m: ['asha', 'filter', 'request'] },
    { tag: 'CONCEPT', n: 'Not bound', h: 'What if nobody has bound a value?',
      p: ['`USER.get()` outside of any binding throws `NoSuchElementException`. That is better than the `null` of a `ThreadLocal`, which turns into a `NullPointerException` somewhere else. If the absence is normal, ask with `USER.isBound()`, or use `USER.orElse(ANONYMOUS)` or `USER.orElseThrow(() -> new NotSignedIn())`.',
        'A binding to `null` is possible: `where(USER, null)`; then `isBound()` is `true` and `get()` gives `null`. Better avoid this and bind an object that says what is meant, such as `User.ANONYMOUS`. Since Java 26, `orElse` no longer accepts `null` as an argument.'],
      c: ['tip', 'In a library: check isBound() or orElse. In your own application: get(), since a missing user is an error there.'], bad: ['repo'], o: { mem: { c: ['USER.get()        → NoSuchElementException', 'USER.isBound()    → false', 'USER.orElse(ANON) → ANON'], hl: [0] } }, note: 'java.util.NoSuchElementException: ScopedValue not bound', m: ['not bound', '-', 'main'] },
    { tag: 'CONCEPT', n: 'Rebinding', h: 'Changed for the callees only',
      p: ['Nobody can alter a binding, but a method may bind a **new** value for what it calls itself: `where(USER, SYSTEM).run(() -> audit.write(entry))`. Inside, `USER.get()` gives `SYSTEM`; after the return, the old value is visible again, without anybody restoring it. Bindings behave like the parameters of nested calls.',
        'So the flow has one direction: from the caller to the callee. A callee cannot smuggle anything back to the caller through this channel. If you want to collect something, for example the number of database calls per request, bind a **mutable object** such as an `AtomicInteger` or a record with one: the binding is fixed, the object behind it is not. Then you are responsible for thread safety again.'],
      c: ['key', 'Data flows down only. Rebinding shadows, it does not overwrite.'], on: ['service', 'repo'], o: { mem: { c: ['USER = asha', '  where(USER, SYSTEM): USER = SYSTEM', 'USER = asha again'], hl: [1] } }, note: 'where(USER, SYSTEM).run(audit); USER.get()   // asha', m: ['asha / SYSTEM', 'service', 'request'] },
    { tag: 'THEORY', n: 'Why so fast', h: 'Immutable, therefore cheap',
      p: ['A `ThreadLocal` read looks into a hash table in the thread. A `ScopedValue` searches the chain of bindings of the running thread, and remembers the answer in a small cache per thread (16 entries by default). As the binding cannot change while it is visible, the JIT may keep the value in a register: repeated `get()` in a loop costs about as much as a local variable.',
        'Inheritance costs nothing: the child receives a **pointer** to the chain of the parent, no matter how many values there are. And there is nothing to clean up: at the end of `run`, the pointer is put back to the previous one. All three advantages result from one decision, immutability with a clear lifetime.'],
      c: ['tip', 'Few keys with one record as the value are better than twenty keys: the chain stays short.'], on: ['repo'], o: { mem: { c: ['Carrier(TRACE, t-17) → Carrier(USER, asha) → none', 'cache: USER → asha'], hl: [1] } }, note: 'record RequestContext(User user, String tenant, String traceId) { }', m: ['asha', 'chain', 'cache per thread'] },
    { tag: 'CONCEPT', n: 'Inheritance', h: 'Who inherits the bindings, and who does not',
      p: ['Subtasks from `StructuredTaskScope.fork` see all bindings of the owner at the time of opening. No other thread does: not `new Thread`, not `Thread.startVirtualThread`, not a task in an `ExecutorService`, nor a parallel stream. The reason is the lifetime. Only the scope guarantees that the child ends before the parent’s binding does.',
        'If you use an executor, hand the value over yourself: read it before `submit`, and bind it anew in the task: `User u = USER.get(); pool.submit(() -> where(USER, u).call(this::work));`. That is one line, and everybody sees what crosses the border between the threads. A small decorator for `Callable` does this for all tasks.'],
      c: ['warn', 'No inheritance into ExecutorService tasks or threads you started yourself: get() throws there.'], on: ['child', 'filter'], f: [['filter', 'child', 'good', 'fork']], o: { mem: { c: ['scope.fork      → inherited ✓', 'executor.submit → not bound ✗', 'new Thread      → not bound ✗'], hl: [1, 2] } }, note: 'User u = USER.get(); pool.submit(() -> ScopedValue.where(USER, u).call(this::work));', m: ['asha', 'owner', 'subtask'], v: 'fork: Java 27 preview' },
    { tag: 'TRADE-OFF', n: 'Comparison', h: 'Parameter, ScopedValue, ThreadLocal',
      p: ['The first choice remains the **parameter**: visible, checked by the compiler, easy to test. Use a hidden channel only for things that concern everybody and interest few: identity, tenant, trace id, transaction, locale, a recursion limit. Who needs the order number gets it as an argument, not from a ScopedValue.',
        'Between the two channels: `ScopedValue` for a context that is set once and only read. `ThreadLocal` if a value must really be changed in the course of the work, or lives as long as the thread, for example a reusable buffer in a fixed pool, or if an API has the form begin … end, in which no lambda fits.'],
      c: ['key', 'Parameter first. ScopedValue for context. ThreadLocal only for changeable state per thread.'], on: ['filter', 'repo'], note: 'handle(User user, Request r)   // still the best if it is only three methods', m: ['-', '-', '-'],
      table: [['', 'ThreadLocal', 'ScopedValue'], ['Changeable', 'by everybody with set', 'no, only rebinding for callees'], ['End', 'remove(), or the end of the thread', 'end of run / call'], ['Not set', 'null or withInitial', 'NoSuchElementException'], ['Inheritance', 'copy (InheritableThreadLocal)', 'pointer, only with fork'], ['Memory leak in a pool', 'possible', 'impossible'], ['Since', 'Java 1.2', 'Java 25']] },
    { tag: 'CASE', n: 'Migration', h: 'From a context holder to a scoped value',
      p: ['Typical old code: `class Ctx { static final ThreadLocal<User> USER = …; static User user() { return USER.get(); } }`, with `set` in the filter and `remove` in `finally`. Step 1: let everybody read through `Ctx.user()` only. Step 2: replace the `set … finally remove` by `where(USER, u).call(() -> chain.handle(r))`. Step 3: look for further `set` calls; each is a hidden change of context and must become a rebinding.',
        'The difficult part is step 3, and at the same time the gain: afterwards you know that the user cannot change in the middle of a request. Code with a pair `begin()` and `end()`, for example in JUnit extensions or old listeners, has no place for a lambda; there `ThreadLocal` remains. Spring Security and Logback still use `ThreadLocal` inside; check how their versions work with your executors.'],
      c: ['tip', 'Search for .set( on the ThreadLocal: exactly one place in the filter? Then the migration is a small change.'], on: ['filter', 'service', 'repo'], o: { mem: { c: ['1 one accessor: Ctx.user()', '2 set/remove → where().call()', '3 other set() → rebinding'], hl: [2] } }, note: 'return ScopedValue.where(Ctx.USER, u).call(() -> chain.handle(request));', m: ['asha', 'filter', 'request'], hub: [['rest', 'logging-tracing']] },
    { tag: 'CASE', n: 'Recursion guard', h: 'Not only for users',
      p: ['A parser for expressions is to accept at most 100 nested brackets. With a counter as a parameter, every method of the parser gets one more argument. With a scoped value: `int d = DEPTH.orElse(0); if (d == 100) throw …; where(DEPTH, d + 1).call(this::expression)`. Each level sees its own number, and on the way back nobody has to count down, not even after an exception.',
        'Other good uses: a transaction (nested calls see that one is running), “dry run” mode, a deadline for the whole request from which each client call computes its remaining time, or a capability object which only certain callers may hold. Keep the key `private` if only your own class is to bind or read it: the key is the permission.'],
      c: ['key', 'The key controls access. private static final means: only this class can bind and read.'], on: ['service'], o: { mem: { c: ['((1)) → DEPTH 1 → 2 → 1 → –', 'exception at depth 2: nothing to clean up'], hl: [0] } }, note: 'private static final ScopedValue<Integer> DEPTH = ScopedValue.newInstance();', m: ['DEPTH = 2', 'itself', 'same'] },
    { tag: 'PROBLEM', n: 'Traps', h: 'Lazy work leaves the scope',
      p: ['A binding is valid while the lambda runs, not while its **result** lives. `where(USER, u).call(() -> orders.stream().filter(o -> o.owner().equals(USER.get())))` returns a stream that has not been evaluated; the filter runs later, outside, and `get()` throws. The same goes for a returned lambda, an `Iterator`, a `CompletableFuture` callback or a `Supplier`.',
        'Cure: finish the work inside (`toList()`), or read the value first: `User me = USER.get();` and use the local variable in the lambda. The second trap is a mutable object behind the binding: if you bind an `ArrayList` and read it in several subtasks, you have a data race, as always. Prefer records with immutable parts.'],
      c: ['warn', 'Streams, callbacks and suppliers run later. Read the value into a local variable before.'], bad: ['child', 'repo'], o: { mem: { c: ['call(() -> stream.filter(… USER.get() …))', '→ returns, binding gone', '→ toList() → NoSuchElementException'], hl: [2] } }, note: 'User me = USER.get(); return orders.stream().filter(o -> o.owner().equals(me));', m: ['not bound', '-', 'later'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about scoped values',
      p: ['“Why not simply ThreadLocal?” Mutable, unlimited lifetime, expensive inheritance. “Why are they introduced together with virtual threads?” Because there are so many threads that a copy per thread matters, and because structured concurrency gives the guarantee for inheritance. “Are they final?” Yes, since Java 25 (JEP 506); `StructuredTaskScope` is not.',
        '“Can a callee change the value for the caller?” No, only bind a new one for its own callees. “What does `get` cost?” Usually a look into a small cache, often even only a register. “How do you test code that reads it?” Bind a value in the test: `where(USER, testUser).run(() -> …)`; no cleaning up between the tests.'],
      c: ['key', 'One way down, unchangeable, with an end: three properties from which everything else follows.'], on: ['filter', 'service', 'repo', 'child'], note: 'JEP 506: Scoped Values (final, Java 25)', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Scoped values in one table',
      p: ['Take a parameter if you can, a scoped value for context, a ThreadLocal only for state that must change. Keep the number of keys small and their content immutable.',
        'The last lesson of this module asks how you find errors in concurrent code at all: with tests that force an order, with jcstress, and with thread dumps that contain virtual threads.'],
      c: ['key', 'where(KEY, value).call(work): bound for the work, readable below, gone afterwards.'], on: ['filter', 'service', 'repo', 'child'], note: 'ScopedValue.where(CTX, ctx).call(() -> handle(request))', m: ['CTX', 'filter', 'request'],
      table: [['Task', 'Code'], ['Declare', 'static final ScopedValue<T> KEY = ScopedValue.newInstance()'], ['Bind', 'ScopedValue.where(KEY, v).run(r) or .call(c)'], ['Several', 'where(A, a).where(B, b).run(r)'], ['Read', 'KEY.get(), KEY.orElse(x), KEY.isBound()'], ['Change for callees', 'nested where'], ['To an executor', 'read before, bind again in the task'], ['To subtasks', 'scope.fork: automatically']] },
  ],
  code: { title: 'JAVA', name: 'RequestContext.java', jdk: 25, noviz: true, src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    record Ctx(String user, String trace) { }
    static final ScopedValue<Ctx> CTX = ScopedValue.newInstance();

    static void log(String msg) { System.out.println("[" + CTX.get().trace() + " " + CTX.get().user() + "] " + msg); }

    // the service knows nothing about the context
    static int total(List<Integer> prices) {
        log("summing " + prices.size() + " prices");
        // rebinding: only for what is called from here
        ScopedValue.where(CTX, new Ctx("SYSTEM", CTX.get().trace())).run(() -> log("audit entry"));
        log("done");
        return prices.stream().mapToInt(i -> i).sum();
    }

    public static void main(String[] args) throws Exception {
        int t = ScopedValue.where(CTX, new Ctx("asha", "t-1")).call(() -> total(List.of(5, 7)));
        System.out.println(t + ", still bound? " + CTX.isBound());

        try { log("outside"); } catch (NoSuchElementException e) { System.out.println(e.getMessage()); }

        // the binding ends even with an exception
        try { ScopedValue.where(CTX, new Ctx("ben", "t-2")).run(() -> { throw new IllegalStateException("fails"); }); }
        catch (IllegalStateException e) { System.out.println(e.getMessage() + ", bound? " + CTX.isBound()); }

        // an executor does not inherit: pass the value on yourself
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            ScopedValue.where(CTX, new Ctx("chen", "t-3")).call(() -> {
                System.out.println("in the task: " + ex.submit(() -> CTX.isBound()).get());
                Ctx c = CTX.get();
                ex.submit(() -> ScopedValue.where(CTX, c).run(() -> log("bound again"))).get();
                return null;
            });
        }
    }
}`, out: `[t-1 asha] summing 2 prices
[t-1 SYSTEM] audit entry
[t-1 asha] done
12, still bound? false
ScopedValue not bound
fails, bound? false
in the task: false
[t-3 chen] bound again` },
  codes: [
    { title: 'JAVA', name: 'StaleUser.java', noviz: true, local: 'it needs real threads', note: 'The error that scoped values make impossible.', src: `import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> USER = new ThreadLocal<>();

    static void request(String user, boolean forgetful) {
        if (user != null) USER.set(user);
        System.out.println("request of " + user + " sees " + USER.get());
        if (!forgetful) USER.remove();
    }

    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
            pool.submit(() -> request("asha", true)).get();     // remove() forgotten
            pool.submit(() -> request(null, false)).get();      // anonymous, but …
            pool.submit(() -> request(null, false)).get();
        }
    }
}`, out: `request of asha sees asha
request of null sees asha
request of null sees null` },
    { title: 'JAVA', name: 'InheritByFork.java', jdk: 27, preview: true, noviz: true, local: 'it needs real threads', src: `import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Joiner;

public class Main {
    static final ScopedValue<String> TENANT = ScopedValue.newInstance();

    static String query(String table) { return table + "@" + TENANT.get(); }

    public static void main(String[] args) throws Exception {
        var rows = ScopedValue.where(TENANT, "acme").call(() -> {
            try (var scope = StructuredTaskScope.open(Joiner.<String>allSuccessfulOrThrow())) {
                scope.fork(() -> query("orders"));                 // inherited
                scope.fork(() -> query("invoices"));
                return scope.join();
            }
        });
        System.out.println(rows);

        // binding after opening and then forking would break the structure
        try (var scope = StructuredTaskScope.open()) {
            ScopedValue.where(TENANT, "x").run(() -> scope.fork(() -> 1));
            scope.join();
        } catch (StructureViolationException e) { System.out.println(e.getMessage()); }
    }
}`, out: `[orders@acme, invoices@acme]
Scoped value bindings have changed` },
  ],
  quiz: [
    ['What does `USER.get()` do after `ScopedValue.where(USER, u).run(…)` has returned?', ['It returns u', 'It returns null', 'It throws NoSuchElementException', 'It waits'], 2, 'The binding lasts only as long as run.'],
    ['A method binds `where(USER, SYSTEM).run(audit)`. What does its caller see afterwards?', ['Its own, unchanged value', 'SYSTEM', 'Nothing', 'An exception'], 0, 'Rebinding concerns only the callees.'],
    ['Who inherits the bindings automatically?', ['Tasks of an ExecutorService', 'Subtasks from StructuredTaskScope.fork', 'Every new Thread', 'Parallel streams'], 1, 'Only there is the end before the parent guaranteed.'],
  ],
  cheat: ['static final ScopedValue<T> K = ScopedValue.newInstance();', 'where(K, v).run(…) / .call(…): bound during the call, then gone.', 'get() without binding: NoSuchElementException; orElse, isBound.', 'No set: rebinding for callees only.', 'Inherited only by scope.fork; with executors bind again.', 'Do not return lazy streams from the scope.', 'Final since 25; parameter first, then ScopedValue, then ThreadLocal.'],
}),
'testing-concurrency': lesson({
  min: 24,
  learn: ['Explain why a green test proves little about concurrent code', 'Force an interleaving with latches and barriers', 'Wait for a condition without `Thread.sleep`', 'Write a stress test that has a chance of finding something', 'Read a jcstress test and its result table', 'Read thread dumps with virtual threads and find a deadlock in them'],
  met: ['Method', 'Finds', 'Certainty'],
  boxes: [['test', 'Test', 'check', 'JUnit'], ['t1', 'Thread 1', 'layers', 'reads 5'], ['t2', 'Thread 2', 'layers', 'reads 5'], ['state', 'Shared state', 'db', 'count = 5']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INTERLEAVING', c: ['T1 reads 5', 'T2 reads 5', 'T1 writes 6', 'T2 writes 6'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ten thousand green runs, and a wrong balance in production',
      p: ['A counter with `count++` has a unit test: two threads count to 1000 each, then 2000 is expected. On the laptop it is green, on the build server as well. In production, with 32 cores, an update is lost once a week. The test was not wrong, it simply never met the one interleaving out of millions in which the error shows.',
        'Two threads with ten steps each can be interleaved in C(20, 10) = 184 756 ways, and a normal test sees a few of them, always similar ones. Added to this are reorderings by compiler and processor, which are rare on x86 and frequent on ARM. Testing concurrent code therefore means: **bringing about** the unpleasant interleavings, and not waiting for them.'],
      c: ['key', 'A test that depends on luck finds errors at random. Good tests force the order, or try it millions of times.'], bad: ['state'], on: ['t1', 't2'], f: [['t1', 'state', 'bad', 'write 6'], ['t2', 'state', 'bad', 'write 6']], note: 'count++   // read, add, write: three steps', m: ['2 × 1000 runs', 'by luck', 'low'] },
    { tag: 'CONCEPT', n: 'Design first', h: 'The best concurrent test is one you do not need',
      p: ['Separate the logic from the threads. The rule “a transfer must not overdraw” is a pure function on an immutable state, testable without any thread. What remains concurrent becomes small: one `AtomicReference.updateAndGet(state -> rule(state, t))`, one lock, one queue. You test the rule with a hundred ordinary tests, and only the thin shell with special ones.',
        'Second: pass in everything that brings concurrency. A class which takes an `Executor`, a `Clock` and a `ScheduledExecutorService` in its constructor can be given `Runnable::run` in the test: then everything runs in the test’s thread, in a fixed order. A class with `new Thread(…)` inside can only be tested by waiting.'],
      c: ['tip', '`Executor direct = Runnable::run;` turns asynchronous code into sequential code in a test.'], on: ['test', 'state'], o: { mem: { c: ['pure rule: 100 fast tests', 'thin concurrent shell: few special tests'], hl: [0] } }, note: 'new OrderService(repo, Runnable::run, Clock.fixed(now, UTC))', m: ['design', 'logic errors', 'high'] },
    { tag: 'CODE', n: 'Forced order', h: 'Latches as stage directions',
      p: ['Suspecting a race, you construct it. With a `CountDownLatch` or `CyclicBarrier` you stop thread 1 exactly between reading and writing, let thread 2 run through, and release thread 1. The lost update now happens on **each** run. The test is red before the repair and green afterwards; it documents the error better than any comment.',
        'In order to stop in the middle you need a place to hook in. Often there is one: an injected repository whose `load` waits for the latch, a `Comparator`, or an overridden method. Our first program does it with a `Function` between reading and writing. Set a time limit on every `await`, so that a wrong test fails and does not hang.'],
      c: ['key', 'Barrier between read and write: the rarest interleaving happens every time.'], on: ['test', 't1', 't2'], bad: ['state'], o: { mem: { c: ['T1 reads 5 → waits at the barrier', 'T2 reads 5 → waits at the barrier', 'both go on → both write 6'], hl: [0, 1, 2] } }, note: 'int v = count; barrier.await(1, SECONDS); count = v + 1;', m: ['forced order', 'the known race', 'every run'] },
    { tag: 'PROBLEM', n: 'sleep', h: '`Thread.sleep` in a test is a double mistake',
      p: ['`service.start(); Thread.sleep(500); assertEquals(1, service.done());`. If the machine is fast, the test wastes 490 ms, and with 2000 such tests that is a quarter of an hour. If the build server is busy, 500 ms are too little, and the test is red although the code is correct. Such **flaky** tests are soon repeated and then ignored, along with the real errors they might report.',
        'Wait for the **condition**: for a `Future`, a latch which the code under test counts down, or poll with a generous upper limit. The library Awaitility does that well: `await().atMost(10, SECONDS).until(() -> service.done() == 1)`. The limit is only for the failure; normally it continues after a few milliseconds.'],
      c: ['warn', 'sleep waits for time, but you need an event. Wait for the event, with a large limit.'], bad: ['test'], o: { mem: { c: ['sleep(500): too long or too short', 'latch.await(10 s): exactly as long as needed'], hl: [1] } }, note: 'assertTrue(latch.await(10, SECONDS), "not finished after 10 s");', m: ['sleep', 'false alarms', 'flaky'], hub: [['fast', 'async-tests']] },
    { tag: 'CONCEPT', n: 'State of a thread', h: '“Does it really block?”',
      p: ['How do you test that `put` on a full queue waits? Start a thread which calls `put`, and then wait until `thread.getState()` is `WAITING`, `TIMED_WAITING` or `BLOCKED`. After that, take an element, `join` the thread with a limit and check that the element arrived. This proves both halves: first it waited, then it went on.',
        'The loop `while (t.getState() != WAITING) Thread.onSpinWait();` needs an upper limit too. And know the limits of the method: `WAITING` says **that** the thread waits, not for what. If it matters, look at the topmost frames with `t.getStackTrace()`, or use `lock.hasQueuedThread(t)` for a `ReentrantLock`.'],
      c: ['tip', 'getState() is meant for exactly this, observation in tests and tools, never for program logic.'], on: ['test', 't1'], o: { mem: { c: ['1 queue full, T1: put(x)', '2 T1.getState() = WAITING ✓', '3 take() → T1 goes on ✓'], hl: [1] } }, note: 'while (t.getState() != Thread.State.WAITING && System.nanoTime() < end) Thread.onSpinWait();', m: ['getState', 'blocking', 'high'] },
    { tag: 'CODE', n: 'Stress test', h: 'If you do not know the race: many tries, done properly',
      p: ['A useful stress test follows four rules. **Start together**: all threads wait at a barrier, otherwise the first has finished before the last begins. **Short rounds, many of them**: 10 000 rounds with two operations each find more than one round with 20 000, because errors happen mostly at the start and at transitions. **More threads than cores** in some rounds, so that the system interrupts in unpleasant places.',
        '**Check an invariant**, not a sequence: the sum of all accounts is unchanged, nothing was taken from the queue twice, `size` equals the number of elements. Print the round and the state in the error message. Be honest with the result: red proves an error, green proves nothing; it only makes it less probable.'],
      c: ['warn', 'A green stress test is no proof. The reasoning with happens-before remains necessary.'], on: ['t1', 't2', 'test'], o: { mem: { c: ['round 1 … 10 000', 'barrier: all start together', 'after each round: sum == 1000 ?'], hl: [2] } }, note: 'barrier.await(); op.run(); done.await(); check(invariant);', m: ['stress', 'frequent races', 'medium'] },
    { tag: 'CODE', n: 'jcstress', h: 'The tool of the JDK developers',
      p: ['**jcstress** tests small pieces of code against the Java memory model. A class with `@State` holds the shared fields; each method with `@Actor` runs in its own thread, once per state object, at the same time as the others. The results go into an object such as `II_Result`. With `@Outcome` you declare which combinations are `ACCEPTABLE`, `FORBIDDEN` or `ACCEPTABLE_INTERESTING`.',
        'The tool creates millions of state objects, runs everything with different compilers and flags, and counts the results. That way rare reorderings become visible: in the classic example, `0, 0` appears although no interleaving of the source lines can explain it. It is suited to lock-free algorithms and custom synchronizers, and less to services with a database.'],
      c: ['key', 'jcstress answers: which results are possible at all, on this JVM and this processor?'], on: ['t1', 't2', 'state'], o: { mem: { c: ['actor1: x = 1; r1 = y', 'actor2: y = 1; r2 = x', 'result 0, 0: possible without volatile!'], hl: [2] } }, note: '@JCStressTest @State class StoreLoad { int x, y; @Actor void a(II_Result r) { x = 1; r.r1 = y; } … }', m: ['jcstress', 'reorderings', 'very good'] },
    { tag: 'CONCEPT', n: 'More tools', h: 'Model checkers and controlled schedulers',
      p: ['**Lincheck** (JetBrains) goes one step further for data structures: you name the operations, and it generates concurrent scenarios and checks whether each result can be explained by **some** sequential order, i.e. linearizability. In model-checking mode it runs through interleavings systematically, and prints the failing one step by step. Newer tools such as Fray control the scheduling of ordinary JUnit tests and can repeat a failing run exactly.',
        'Static analysis costs little and finds a surprising amount: SpotBugs and Error Prone report `wait` without a loop, a lock without `finally`, `@GuardedBy` fields without their lock, a non-atomic `get` and `put` on a `ConcurrentHashMap`. Put this into the build first, then stress tests for the critical classes.'],
      c: ['tip', 'Cheap first: static analysis in each build, then forced races, then jcstress or Lincheck for the core.'], on: ['test'], note: '@GuardedBy("lock") private final Map<String, Account> accounts;', m: ['Lincheck', 'wrong algorithms', 'very good'],
      table: [['Tool', 'Good for', 'Effort'], ['SpotBugs, Error Prone', 'typical patterns', 'small'], ['Latches and barriers', 'one known race', 'small'], ['Stress test of your own', 'invariants of a class', 'medium'], ['jcstress', 'memory model, lock-free code', 'medium'], ['Lincheck', 'concurrent data structures', 'medium'], ['TLA+', 'protocols between services', 'large']] },
    { tag: 'CONCEPT', n: 'Time', h: 'Code with deadlines and schedules',
      p: ['Cache entries expire after ten minutes; a retry waits 1, 2, 4 seconds. Nobody wants to wait that long in a test. Inject a `Clock` or a `LongSupplier` for `nanoTime`, and turn it forward in the test: `clock.advance(Duration.ofMinutes(11))`. For delays, inject the waiting as well, for example a `Sleeper` interface, and check which times were requested: `[1s, 2s, 4s]`.',
        'For a `ScheduledExecutorService` there are test versions that collect the tasks and execute them at a virtual time, such as the `DeterministicScheduler` from jMock. Reactor has `StepVerifier.withVirtualTime`. The same principle everywhere: time is an input, not a side effect.'],
      c: ['key', 'Time is a dependency. Pass it in, then a test of ten minutes takes a millisecond.'], on: ['test', 'state'], o: { mem: { c: ['t = 0: put(k)', 'clock + 11 min', 'get(k) → expired ✓'], hl: [1] } }, note: 'new TtlCache(Duration.ofMinutes(10), fakeClock::nanos)', m: ['fake clock', 'deadline errors', 'every run'] },
    { tag: 'CODE', n: 'Thread dump', h: 'When it hangs: dumps with virtual threads',
      p: ['If a test or a service hangs, the first tool is the thread dump. `jstack <pid>` and `jcmd <pid> Thread.print` show **platform threads** with states and monitors, and report deadlocks between them; virtual threads appear only indirectly, as work of a carrier. For virtual threads: `jcmd <pid> Thread.dump_to_file -format=text dump.txt` or `-format=json`. It contains every virtual thread with its stack, grouped by executor or scope.',
        'From within a program, `HotSpotDiagnosticMXBean.dumpThreads(file, format)` writes the same. A good habit for tests: a JUnit extension which writes a dump when a time limit is exceeded, since afterwards the state is gone. Take two or three dumps at an interval of a few seconds: whoever stands at the same place each time is stuck.'],
      c: ['warn', 'An empty jstack does not mean that nothing hangs: virtual threads are missing from it.'], on: ['test'], bad: ['t1', 't2'], o: { mem: { c: ['jcmd 4711 Thread.print → platform threads', 'jcmd 4711 Thread.dump_to_file -format=json d.json → all'], hl: [1] } }, note: 'jcmd <pid> Thread.dump_to_file -format=json /tmp/dump.json', m: ['dump', 'standstill', 'shows the cause'], v: 'Java 21; with locks: 25' },
    { tag: 'CASE', n: 'A deadlock', h: 'Finding the cycle in the dump',
      p: ['Two virtual threads, `transfer-1` and `transfer-2`, lock two accounts in opposite order. `findDeadlockedThreads()` returns `null`, and `jstack` shows nothing, because both only look at platform threads. In the file from `dump_to_file`, Java 25 writes beneath each thread: “parking to wait for <…ReentrantLock…@6c64cb25>, **owner #29**”, and for #29: “owner #27”. The cycle is there, you only have to follow it.',
        'Our second program creates this deadlock, writes the dump and evaluates it. With names for the threads you see at once which function is affected. The cure is the one from the lesson about deadlocks: a global order for the locks, or `tryLock` with a time limit. The test for it: start both transfers at a barrier, and demand that they are finished after five seconds.'],
      c: ['key', 'Follow “owner #n” from thread to thread. If you come back to the beginning, it is a deadlock.'], bad: ['t1', 't2', 'state'], f: [['t1', 'state', 'bad', 'holds A, wants B'], ['t2', 'state', 'bad', 'holds B, wants A']], o: { mem: { c: ['#27 transfer-1: waits for lock, owner #29', '#29 transfer-2: waits for lock, owner #27'], hl: [0, 1] } }, note: 'parking to wait for <java.util.concurrent.locks.ReentrantLock$NonfairSync@6c64cb25>, owner #29', m: ['dump', 'the cycle', 'certain'], v: 'owner in the dump: Java 25', hub: [['sql', 'locking-deadlocks']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about testing',
      p: ['“How do you test a thread-safe class?” In this order: invariants written down and checked by reasoning, pure logic tested separately, known races forced with barriers, a stress test with a common start, for lock-free code jcstress. “Why does the test pass locally and fail on the server?” Other core count, other load, `sleep` with too short a time.',
        '“A test is red once in fifty runs. What do you do?” Not repeat it, but find the cause: run it in a loop with load on the machine, write a dump on a time-out, log with thread names. Either the test is wrong (waits for time), or it has found a real error. “Does a debugger help?” Rarely: the pause changes the order, and the race disappears. Such errors are jokingly called **Heisenbugs**.'],
      c: ['tip', 'A flaky test is a report about an error, in the test or in the code. Find out which.'], on: ['test', 't1', 't2'], note: 'for i in $(seq 200); do ./gradlew test --tests TransferTest --rerun || break; done', m: ['all', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Testing concurrency in one table',
      p: ['Keep the concurrent part small, bring about the bad order yourself, wait for events and not for time, and write dumps when something hangs. And remember that only the argument with happens-before shows that code is correct; tests can only refute it.',
        'With this the Part on concurrency ends. Next we go below the language: what is in a `.class` file, and what does the JVM do with it?'],
      c: ['key', 'Force it, repeat it, observe it. And prove it by reasoning.'], on: ['test', 't1', 't2', 'state'], note: 'barrier · latch · invariant · dump', m: ['mixed', 'most', 'high'],
      table: [['Question', 'Means'], ['Is the rule correct?', 'ordinary unit test, no threads'], ['Does this known race exist?', 'CyclicBarrier between read and write'], ['Does it really wait?', 'getState() == WAITING, then release'], ['Is the invariant kept under load?', 'stress test, common start, many rounds'], ['Which reorderings are possible?', 'jcstress'], ['Is the structure linearizable?', 'Lincheck'], ['Why does it hang?', 'jcmd Thread.dump_to_file, two or three times']] },
  ],
  code: { title: 'JAVA', name: 'ForcedRace.java', noviz: true, local: 'it needs real threads', src: `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    interface Counter { void inc(Runnable between); int get(); }

    static class Broken implements Counter {
        private int n;
        public void inc(Runnable between) { int v = n; between.run(); n = v + 1; }
        public int get() { return n; }
    }
    static class Fixed implements Counter {
        private int n;
        public synchronized void inc(Runnable between) { int v = n; between.run(); n = v + 1; }
        public synchronized int get() { return n; }
    }

    // Both threads are held between reading and writing, so the bad interleaving happens every time.
    // With a correct lock they cannot both be there, the barrier times out, and nothing is lost.
    static int race(Counter c) throws Exception {
        CyclicBarrier both = new CyclicBarrier(2);
        Runnable meet = () -> {
            try { both.await(200, TimeUnit.MILLISECONDS); }
            catch (TimeoutException | BrokenBarrierException | InterruptedException e) { }
        };
        Thread a = Thread.ofVirtual().start(() -> c.inc(meet)), b = Thread.ofVirtual().start(() -> c.inc(meet));
        a.join(); b.join();
        return c.get();
    }

    // Does put() on a full queue really wait?
    static boolean blocksWhenFull(BlockingQueue<String> q) throws InterruptedException {
        Thread t = Thread.ofVirtual().start(() -> { try { q.put("second"); } catch (InterruptedException e) { } });
        long end = System.nanoTime() + 5_000_000_000L;
        while (t.getState() != Thread.State.WAITING && System.nanoTime() < end) Thread.onSpinWait();
        boolean waited = t.getState() == Thread.State.WAITING;
        q.take();                                     // make room
        t.join(5_000);
        return waited && "second".equals(q.peek());
    }

    public static void main(String[] args) throws Exception {
        for (int i = 0; i < 3; i++) System.out.print("broken: " + race(new Broken()) + "  ");
        System.out.println();
        System.out.println("fixed:  " + race(new Fixed()));

        var q = new ArrayBlockingQueue<String>(1);
        q.put("first");
        System.out.println("put waits when full: " + blocksWhenFull(q));

        // asynchronous code, made sequential for the test
        StringBuilder log = new StringBuilder();
        Executor direct = Runnable::run;
        direct.execute(() -> log.append("task "));
        log.append("after");
        System.out.println(log);
    }
}`, out: `broken: 1  broken: 1  broken: 1
fixed:  2
put waits when full: true
task after` },
  codes: [
    { title: 'JAVA', name: 'DeadlockInDump.java', jdk: 25, noviz: true, local: 'it needs real threads', src: `import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.*;
import java.util.regex.*;

public class Main {
    static void transfer(String name, Lock first, Lock second, CyclicBarrier both) {
        Thread.ofVirtual().name(name).start(() -> {
            first.lock();
            try { both.await(); } catch (Exception e) { }
            second.lock();
        });
    }

    public static void main(String[] args) throws Exception {
        ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
        CyclicBarrier both = new CyclicBarrier(2);
        transfer("transfer-1", a, b, both);
        transfer("transfer-2", b, a, both);
        while (!a.hasQueuedThreads() || !b.hasQueuedThreads()) Thread.sleep(5);

        System.out.println("findDeadlockedThreads: " + Arrays.toString(ManagementFactory.getThreadMXBean().findDeadlockedThreads()));

        Path file = Files.createTempDirectory("dump").resolve("threads.txt");
        ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class)
            .dumpThreads(file.toString(), HotSpotDiagnosticMXBean.ThreadDumpFormat.TEXT_PLAIN);

        // #27 "transfer-1" virtual WAITING …      - parking to wait for <…>, owner #29
        Map<String, String> names = new HashMap<>(), waitsFor = new TreeMap<>();
        String current = null;
        for (String line : Files.readAllLines(file)) {
            Matcher head = Pattern.compile("^#(\\\\d+) \\"(.*?)\\"").matcher(line), owner = Pattern.compile("owner #(\\\\d+)").matcher(line);
            if (head.find()) { current = head.group(1); names.put(current, head.group(2)); }
            else if (owner.find()) waitsFor.put(current, owner.group(1));
        }
        waitsFor.forEach((t, o) -> System.out.println(names.get(t) + " waits for a lock of " + names.get(o)
            + (t.equals(waitsFor.get(o)) ? "  ← cycle" : "")));
        Files.delete(file);
        Files.delete(file.getParent());
    }
}`, out: `findDeadlockedThreads: null
transfer-1 waits for a lock of transfer-2  ← cycle
transfer-2 waits for a lock of transfer-1  ← cycle` },
    { title: 'JAVA', name: 'StoreLoad.java (jcstress)', norun: true, note: 'Needs the jcstress library and its own runner.', src: `@JCStressTest
@Outcome(id = "1, 1", expect = Expect.ACCEPTABLE, desc = "both see the write of the other")
@Outcome(id = {"0, 1", "1, 0"}, expect = Expect.ACCEPTABLE, desc = "one ran first")
@Outcome(id = "0, 0", expect = Expect.ACCEPTABLE_INTERESTING, desc = "reordered: no interleaving explains it")
@State
public class StoreLoad {
    int x, y;                       // with volatile, 0, 0 would be forbidden

    @Actor public void actor1(II_Result r) { x = 1; r.r1 = y; }
    @Actor public void actor2(II_Result r) { y = 1; r.r2 = x; }
}
//  RESULT      SAMPLES   FREQ       EXPECT   (typical on x86)
//    0, 0    1.2 billion  ~10 %     Interesting
//    0, 1 …                        Acceptable` },
  ],
  quiz: [
    ['A test starts a task, calls `Thread.sleep(500)` and then checks. What is the problem?', ['sleep is too exact', 'It is slow, and red under load although the code is right', 'sleep pins', 'Nothing'], 1, 'Wait for the event, with a generous limit.'],
    ['How do you make a lost update happen on every run?', ['More threads', 'A faster machine', 'Higher priority', 'A barrier between reading and writing'], 3, 'Both have then read the old value for certain.'],
    ['A service with virtual threads hangs, and jstack shows nothing suspicious. What next?', ['jcmd <pid> Thread.dump_to_file', 'Restart at once', 'A heap dump', 'findDeadlockedThreads'], 0, 'Only this dump contains the virtual threads.'],
  ],
  cheat: ['Separate the rule from the threads; inject Executor and Clock.', 'Known race: CyclicBarrier between read and write.', 'Never sleep in a test; latch, Future, or poll with a limit.', 'Stress: common start, many short rounds, check an invariant.', 'jcstress for the memory model, Lincheck for data structures.', 'jstack: platform threads only; jcmd Thread.dump_to_file: all.', '“owner #n” in the dump (25+): follow it to find the cycle.', 'Green proves nothing; reasoning with happens-before does.'],
}),
};
