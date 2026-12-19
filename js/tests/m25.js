export default {
'virtual-threads': [
  ['m', 'What does a virtual thread occupy while it waits for a socket?', ['A carrier', 'A thread of the operating system', 'Only some memory on the heap', 'A processor'], 2, 'It is unmounted, and its frames lie on the heap.'],
  ['m', 'What is a carrier?', ['A platform thread on which virtual threads are mounted', 'A queue of tasks', 'A virtual thread which starts others', 'A stack on the heap'], 0, 'By default there is one per processor.'],
  ['m', 'Which version made virtual threads a final feature?', ['Java 17', 'Java 19', 'Java 25', 'Java 21'], 3, 'JEP 444; they were in preview in 19 and 20.'],
  ['m', 'Which work gains from virtual threads?', ['Matrix multiplication', 'Thousands of concurrent calls that mostly wait', 'Sorting one large array', 'A single slow query'], 1, 'They raise the number of waiting tasks, not the speed of one.'],
  ['m', 'A virtual thread runs an endless calculation without blocking. What does the scheduler do?', ['It interrupts it after 10 ms', 'It moves it to another carrier', 'Nothing; the carrier stays occupied', 'It turns it into a platform thread'], 2, 'There is no time slicing for virtual threads.'],
  ['m', 'Which scheduler runs virtual threads by default?', ['A separate ForkJoinPool in FIFO mode', 'ForkJoinPool.commonPool()', 'The operating system directly', 'A ScheduledThreadPoolExecutor'], 0, 'So parallel streams and virtual threads do not share workers.'],
  ['m', 'What does `Thread.currentThread()` return inside a virtual thread?', ['The carrier', 'null', 'The thread that started it', 'The virtual thread itself'], 3, 'The carrier stays hidden from your code.'],
  ['m', 'Why is `newFixedThreadPool(200, Thread.ofVirtual().factory())` a bad idea?', ['It does not compile', 'It brings back the limit and reuses threads that cost nothing', 'The threads are not daemon threads', 'It uses 200 MB for stacks'], 1, 'One new thread per task is right.'],
  ['m', 'How do you limit the calls to a database when every request has a virtual thread?', ['With a smaller heap', 'With thread priorities', 'With a Semaphore or the connection pool', 'With Thread.yield()'], 2, 'Limit the scarce resource itself.'],
  ['m', 'What is true of the daemon status of virtual threads?', ['It is always true', 'It is always false', 'It is inherited', 'It can be chosen in the builder'], 0, 'setDaemon(false) throws IllegalArgumentException.'],
  ['m', 'What happens with `virtualThread.setPriority(10)`?', ['An exception', 'It runs first', 'Its carrier gets the priority', 'It is ignored, the priority stays 5'], 3, 'Virtual threads always have the normal priority.'],
  ['m', 'What is the name of a virtual thread started with `Thread.startVirtualThread(r)`?', ['Thread-0', 'The empty string', 'ForkJoinPool-1-worker-1', 'virtual-0'], 1, 'Set one with the builder if you need it.'],
  ['m', 'How are the frames of a virtual thread stored after unmounting?', ['In the metaspace', 'In a file', 'In objects on the heap', 'In the stack of the carrier'], 2, 'StackChunk objects; the garbage collector handles them.'],
  ['m', 'The default number of carriers is …', ['the number of available processors', '256', 'the number of virtual threads', '1'], 0, '256 is the default upper limit for compensation.'],
  ['m', 'Main starts a virtual thread and ends at once. What about the work?', ['The JVM waits for it', 'An exception appears', 'The carrier finishes it', 'It may be lost, as virtual threads do not keep the JVM alive'], 3, 'join it, or use the executor in try-with-resources.'],
  ['m', 'A request needs 250 ms, mostly waiting. 500 can be in progress at once. What is the greatest throughput?', ['500 per second', '2000 per second', '125 per second', '250 per second'], 1, 'Little: 500 / 0.25 s.'],
  ['m', 'Which call creates a platform thread?', ['Thread.startVirtualThread(r)', 'Thread.ofVirtual().start(r)', 'new Thread(r)', 'Thread.ofVirtual().factory().newThread(r)'], 2, 'The constructors always mean platform threads.'],
  ['m', 'How do virtual threads differ from the green threads of Java 1.1?', ['They are spread over many OS threads', 'They need no scheduler', 'They are always faster', 'They cannot block'], 0, 'Green threads were M : 1, virtual ones are M : N.'],
  ['m', 'Where do reactive streams remain the better choice?', ['For a simple CRUD request', 'For calculations', 'For reading a configuration', 'For continuous data streams with backpressure'], 3, 'For request and response, virtual threads are simpler.'],
  ['m', 'Two virtual threads run `counter++` on the same field. What is true?', ['It is safe, they share one carrier', 'It is a data race as with platform threads', 'It is safe since Java 24', 'It does not compile'], 1, 'They can run in parallel on two carriers.'],
  ['o', `Thread t = Thread.ofVirtual().name("job").unstarted(() -> { });
System.out.println(t.getName() + " " + t.isVirtual() + " " + t.isDaemon() + " " + t.getState());`, ['job true false NEW', 'job true true NEW', 'job true true RUNNABLE', 'job false true NEW'], 1, 'Unstarted, and always a daemon.'],
  ['o', `Thread t = Thread.startVirtualThread(() -> { });
t.join();
System.out.println("[" + t.getName() + "] " + t.getState() + " " + t.isAlive());`, ['[Thread-0] TERMINATED false', '[] RUNNABLE true', '[] TERMINATED false', '[virtual] TERMINATED false'], 2, 'No name is given by default.'],
  ['o', `Thread t = Thread.ofVirtual().unstarted(() -> { });
t.setPriority(Thread.MAX_PRIORITY);
System.out.print(t.getPriority() + " ");
try { t.setDaemon(false); System.out.println("ok"); }
catch (IllegalArgumentException e) { System.out.println("IAE"); }`, ['5 IAE', '10 ok', '10 IAE', '5 ok'], 0, 'The priority is ignored, the daemon status refused.'],
  ['o', `var sum = new java.util.concurrent.atomic.AtomicInteger();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 1; i <= 1000; i++) { int n = i; ex.submit(() -> sum.addAndGet(n)); }
}
System.out.println(sum);`, ['Not determined', '0', '499500', '500500'], 3, 'close waits for all tasks, and the counter is atomic.'],
  ['o', `Thread p = new Thread(() -> { }, "p");
Thread v = Thread.ofVirtual().unstarted(() -> { });
System.out.println(p.isVirtual() + " " + v.isVirtual() + " " + p.isDaemon() + " " + v.isDaemon());`, ['false true true true', 'true true false true', 'false true false true', 'false true false false'], 2, 'A platform thread inherits the status of main: false.'],
  ['o', `Thread v = Thread.ofVirtual().start(() -> {
    try { Thread.sleep(60_000); } catch (InterruptedException e) { System.out.print("woken " + Thread.currentThread().isInterrupted() + " "); }
});
v.interrupt();
v.join();
System.out.println("end");`, ['woken true end', 'woken false end', 'end', 'Nothing for 60 seconds'], 1, 'Interruption works as usual; sleep clears the status.'],
  ['o', `var f = Thread.ofVirtual().name("w-", 5).factory();
System.out.println(f.newThread(() -> { }).getName() + " " + f.newThread(() -> { }).getName());`, ['w-5 w-6', 'w-0 w-1', 'w-5 w-5', 'w- w-'], 0, 'The factory counts up from the start value.'],
  ['o', `ThreadLocal<String> user = ThreadLocal.withInitial(() -> "none");
user.set("asha");
Thread.startVirtualThread(() -> System.out.print(user.get() + " ")).join();
System.out.println(user.get());`, ['asha asha', 'asha none', 'null asha', 'none asha'], 3, 'A normal ThreadLocal has a value per thread, also for virtual ones.'],
  ['o', `InheritableThreadLocal<String> user = new InheritableThreadLocal<>();
user.set("asha");
Thread.startVirtualThread(() -> System.out.print(user.get() + " ")).join();
Thread.ofVirtual().inheritInheritableThreadLocals(false).start(() -> System.out.println(user.get())).join();`, ['asha asha', 'null null', 'asha null', 'null asha'], 2, 'Inheritance is on by default and can be turned off.'],
  ['o', `var gate = new java.util.concurrent.CountDownLatch(5000);
var ok = new java.util.concurrent.atomic.AtomicInteger();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 5000; i++) ex.submit(() -> { gate.countDown(); gate.await(); return ok.incrementAndGet(); });
}
System.out.println(ok);`, ['It hangs after 8 tasks', '5000', '256', '0'], 1, 'All 5000 wait at the same time, since waiting costs no carrier.'],
  ['o', `Thread v = Thread.ofVirtual().unstarted(() -> { });
v.start();
v.join();
try { v.start(); } catch (IllegalThreadStateException e) { System.out.println("only once " + v.getThreadGroup()); }`, ['only once null', 'only once VirtualThreads', 'Nothing', 'only once main'], 0, 'A thread starts once, and after its end it belongs to no group.'],
  ['o', `var got = new java.util.concurrent.ArrayBlockingQueue<String>(1);
Thread.ofVirtual().uncaughtExceptionHandler((t, e) -> got.add(e.getMessage()))
    .start(() -> { throw new IllegalStateException("y"); });
System.out.println(got.take());`, ['y: IllegalStateException', 'IllegalStateException', 'null', 'y'], 3, 'The builder accepts a handler for uncaught exceptions.'],
  ['t', 'What is a virtual thread, and what happens when it blocks?', 'A virtual thread is an instance of java.lang.Thread that is managed by the JVM and not by the operating system. The JVM has a small number of platform threads, called carriers, normally one per processor, in a ForkJoinPool of its own. A virtual thread is mounted on a carrier only while it computes.\nWhen it calls a blocking operation, such as a socket read, sleep, take or lock, it unmounts: its stack frames are moved into objects on the heap, and the carrier immediately runs another virtual thread. When the operation is ready, the thread becomes runnable and is mounted on any free carrier. So ten thousand waiting requests need ten thousand small objects on the heap, but only eight OS threads.'],
  ['t', 'Do virtual threads make an application faster?', 'A single request does not become faster: the same instructions run, and the database needs as long as before. What improves is throughput. By Little’s law it is the number of requests in progress divided by the time per request; with 200 platform threads and 200 ms the limit is 1000 per second, even if the CPU is idle. With virtual threads tens of thousands may wait at the same time.\nTwo conditions must hold: many concurrent tasks, and tasks that mostly wait. For computation there is no gain, since the number of cores is the limit, and it may even be worse, because the scheduler does not take a carrier from a computing thread. The next bottleneck then is usually the database, so it needs an explicit limit.'],
  ['t', 'Why should virtual threads not be pooled?', 'A pool reuses something that is expensive to create. A platform thread costs a system call and a reserved stack; a virtual thread costs a few small objects, so there is nothing to save. A pool of virtual threads brings back the artificial limit on concurrency, and it lets ThreadLocal values of one task leak into the next.\nThe pattern is one new virtual thread per task, for example with newVirtualThreadPerTaskExecutor. If the pool also served as a limit for a resource behind it, that limit must be stated separately: a Semaphore with 20 permits around the database call, or the connection pool with a short waiting time.'],
  ['t', 'Explain the difference between platform threads, green threads and virtual threads.', 'Platform threads are mapped 1 : 1 to threads of the operating system. They are scheduled by the kernel with time slices, use all processors, but each needs a large stack, so a few thousand are the practical maximum. The green threads of Java 1.1 were M : 1: all ran on a single OS thread, so they could not use several processors, and one blocking system call stopped everything.\nVirtual threads are M : N: very many are spread over a few carriers by a scheduler of the JVM. They use all processors, and a blocking call in the JDK frees the carrier. Unlike the kernel, the scheduler has no time slices: a thread leaves its carrier only when it blocks, yields or ends.'],
  ['t', 'Compare virtual threads with CompletableFuture and reactive programming.', 'All three avoid keeping an OS thread busy with waiting. With CompletableFuture or Reactor, the programmer gives the thread back: the logic is cut into callbacks or operator chains, stack traces show the library, and a single blocking call in the event loop is harmful. Virtual threads give the carrier back automatically, so the code remains sequential, with loops, try/catch and complete stack traces.\nCompletableFuture is still useful for combining results, and reactive streams for continuous data with backpressure, such as thousands of open streams. For typical request and response services, virtual threads reach the same throughput with much simpler code. Limits on downstream systems have to be added by hand with semaphores.'],
  ['t', 'Your team switches a service to virtual threads, and the database now reports timeouts. What happened?', 'The old pool with, say, 200 threads had a hidden second role: never more than 200 requests could ask for a connection. With virtual threads there are suddenly thousands, they all queue up for the same 20 or 30 connections, and those at the end wait longer than the connection timeout. The database itself is not slower; the queue has merely moved.\nThe cure is an explicit limit. A Semaphore around the database part, or a bounded connection pool with a short waiting time and a quick error to the client, so that the overload is visible early. Similar limits belong in front of each external service. Making the connection pool much larger only moves the problem into the database.'],
  ['t', 'What is a continuation, and what role does it play for virtual threads?', 'A continuation is a piece of running code that can stop in the middle and later go on at exactly that place with all its local variables. In HotSpot it is an internal class. On a yield, the JVM takes the frames from the stack of the carrier and stores them in a StackChunk object on the heap; on resuming, the topmost frames are copied back, and the others when they are needed.\nA virtual thread is a continuation plus a scheduler. The blocking methods of the JDK register what they are waiting for and then yield; when the event arrives, the thread is submitted to the scheduler again. Since this happens inside the JDK, no keyword such as await is needed, and existing methods do not have to be split into two kinds.'],
  ['t', 'Which properties of `Thread` behave differently for virtual threads?', 'They are always daemon threads, so the JVM does not wait for them and setDaemon(false) throws an IllegalArgumentException. The priority is always 5, and setPriority has no effect. They belong to the fixed group VirtualThreads, and their name is the empty string unless the builder sets one. There is no public constructor; they are created by startVirtualThread, the builder or an executor.\nThey are not listed in Thread.getAllStackTraces or in the classic jstack dump, since there may be millions. For a dump there is jcmd Thread.dump_to_file. Interrupts, join, states, ThreadLocal and uncaught exception handlers work as for platform threads.'],
  ['t', 'How is the number of carriers determined, and when are there more?', 'By default the parallelism is the number of available processors, which in a container follows the CPU limit. It can be set with the system property jdk.virtualThreadScheduler.parallelism at the start. This number is enough, since a carrier is only occupied while something is computed.\nSome operations cannot unmount, above all many file operations, because the operating system offers no suitable interface. While such an operation blocks the carrier, the JVM may add another one for a short time, up to jdk.virtualThreadScheduler.maxPoolSize, 256 by default. These settings are rarely changed in production, but parallelism 1 is a nice tool for experiments, since it makes visible when a thread gives up its carrier.'],
  ['t', 'Are locks and the Java memory model still relevant with virtual threads?', 'Yes, completely. Virtual threads are real threads for the language: several of them run in parallel on several carriers, and even with one carrier they can alternate at every blocking call. An unsynchronized counter++ loses updates, and an ordinary field without a happens-before relation may be seen stale, exactly as with platform threads.\nSo AtomicInteger, ConcurrentHashMap, locks and immutable objects keep their place. What changes is the scale: where 200 threads competed for a lock, there may now be 20 000, so long critical sections hurt more. Keep them short, do not call remote services while holding a lock, and prefer confinement or immutable data.'],
  ['c', 'Map everything, with a limit', 'Write `class Bulk` with `static <A, B> java.util.List<B> map(java.util.List<A> in, int limit, java.util.function.Function<A, B> f)`: applies `f` to each element in its **own virtual thread**, but never more than `limit` calls of `f` at once. Result in the order of the input. If a call fails, its exception is thrown as an `IllegalStateException` with the original as its cause.', `import java.util.*;
import java.util.function.*;

class Bulk {
    static <A, B> List<B> map(List<A> in, int limit, Function<A, B> f) {
        List<B> out = new ArrayList<>();
        for (A a : in) out.add(f.apply(a));   // one after the other, in the caller
        return out;
    }
}`, `checkEq(List.of(2, 4, 6), Bulk.map(List.of(1, 2, 3), 2, x -> x * 2), "doubled, in order");
var now = new java.util.concurrent.atomic.AtomicInteger(); var most = new java.util.concurrent.atomic.AtomicInteger();
var allVirtual = new java.util.concurrent.atomic.AtomicBoolean(true);
List<Integer> in = IntStream.range(0, 200).boxed().toList();
List<Integer> out = Bulk.map(in, 10, x -> {
    if (!Thread.currentThread().isVirtual()) allVirtual.set(false);
    most.accumulateAndGet(now.incrementAndGet(), Math::max);
    try { Thread.sleep(5); } catch (InterruptedException e) { }
    now.decrementAndGet();
    return x;
});
checkEq(in, out, "order kept for 200 elements");
check(allVirtual.get(), "f runs in virtual threads");
check(most.get() <= 10, "never more than 10 at once, was " + most);
check(most.get() > 1, "calls overlap");
try { Bulk.map(List.of(1, 2), 2, x -> { if (x == 2) throw new IllegalArgumentException("two"); return x; }); check(false, "must throw"); }
catch (IllegalStateException e) { check(e.getCause() instanceof IllegalArgumentException, "cause is the original"); }
checkEq(List.of(), Bulk.map(List.<Integer>of(), 3, x -> x), "empty input");`, `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

class Bulk {
    static <A, B> List<B> map(List<A> in, int limit, Function<A, B> f) {
        Semaphore s = new Semaphore(limit);
        List<Future<B>> fs = new ArrayList<>();
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (A a : in) fs.add(ex.submit(() -> {
                s.acquire();
                try { return f.apply(a); } finally { s.release(); }
            }));
        }
        List<B> out = new ArrayList<>();
        for (Future<B> x : fs) {
            if (x.state() == Future.State.FAILED) throw new IllegalStateException(x.exceptionNow());
            out.add(x.resultNow());
        }
        return out;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'A named factory', 'Write `class Workers` with `static java.util.concurrent.ThreadFactory named(String prefix, java.util.function.Consumer<String> onError)`: creates **virtual** threads named `prefix-0`, `prefix-1` … An uncaught exception calls `onError` with `"<thread name>: <message>"`. Inheritable thread-locals are **not** inherited.', `import java.util.concurrent.*;
import java.util.function.*;

class Workers {
    static ThreadFactory named(String prefix, Consumer<String> onError) {
        return r -> new Thread(r, prefix);
    }
}`, `var errors = new java.util.concurrent.LinkedBlockingQueue<String>();
var f = Workers.named("mail", errors::add);
Thread a = f.newThread(() -> { }), b = f.newThread(() -> { throw new IllegalStateException("full"); });
checkEq("mail-0", a.getName(), "first name");
checkEq("mail-1", b.getName(), "second name");
check(a.isVirtual() && b.isVirtual(), "virtual");
checkEq(Thread.State.NEW, a.getState(), "not started by the factory");
b.start(); b.join();
checkEq("mail-1: full", errors.poll(5, java.util.concurrent.TimeUnit.SECONDS), "handler called");
InheritableThreadLocal<String> tl = new InheritableThreadLocal<>(); tl.set("secret");
var seen = new java.util.concurrent.LinkedBlockingQueue<String>();
f.newThread(() -> seen.add(String.valueOf(tl.get()))).start();
checkEq("null", seen.poll(5, java.util.concurrent.TimeUnit.SECONDS), "not inherited");`, `import java.util.concurrent.*;
import java.util.function.*;

class Workers {
    static ThreadFactory named(String prefix, Consumer<String> onError) {
        return Thread.ofVirtual()
            .name(prefix + "-", 0)
            .inheritInheritableThreadLocals(false)
            .uncaughtExceptionHandler((t, e) -> onError.accept(t.getName() + ": " + e.getMessage()))
            .factory();
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Little’s law', 'Write `class Little` with `static long perSecond(int threads, long computeMs, long waitMs, int cores)`: the highest throughput (requests per second, rounded down) of a service in which each request computes `computeMs` and waits `waitMs`. `threads` = -1 means a virtual thread per request (no limit by threads). The cores are a limit as well: they give at most `cores × 1000 / computeMs`. `computeMs` ≥ 1.', `class Little {
    static long perSecond(int threads, long computeMs, long waitMs, int cores) {
        return threads * 1000L / waitMs;
    }
}`, `checkEq(995L, Little.perSecond(200, 1, 200, 8), "200 threads, 201 ms");
checkEq(8000L, Little.perSecond(-1, 1, 200, 8), "virtual: only the cores count");
checkEq(80L, Little.perSecond(200, 100, 0, 8), "pure computation");
checkEq(80L, Little.perSecond(-1, 100, 0, 8), "virtual threads do not help here");
checkEq(40L, Little.perSecond(4, 100, 0, 8), "fewer threads than cores");
checkEq(800L, Little.perSecond(10_000, 10, 90, 8), "cores are the limit");`, `class Little {
    static long perSecond(int threads, long computeMs, long waitMs, int cores) {
        long byCores = cores * 1000L / computeMs;
        if (threads < 0) return byCores;
        return Math.min(byCores, threads * 1000L / (computeMs + waitMs));
    }
}`],
],
'pinning': [
  ['m', 'What does “pinned” mean?', ['A virtual thread waits without leaving its carrier', 'A thread is bound to one processor', 'An object cannot be moved by the GC', 'A thread cannot be interrupted'], 0, 'It then blocks the carrier like a platform thread.'],
  ['m', 'Since which version does waiting in `synchronized` no longer pin?', ['21', '22', '24', '27'], 2, 'JEP 491 changed the owner of a monitor.'],
  ['m', 'Why did `synchronized` pin up to Java 23?', ['It uses native code', 'The monitor recorded the carrier as its owner', 'It disables the scheduler', 'The specification demands it'], 1, 'The next virtual thread on the carrier would have owned the lock.'],
  ['m', 'Which situation still pins in Java 25?', ['Waiting in Object.wait()', 'Waiting for a ReentrantLock', 'Reading from a socket', 'Sleeping in a static initializer'], 3, 'The frame of the VM lies beneath <clinit>.'],
  ['m', 'What is recommended on **Java 21** around a blocking HTTP call that needs mutual exclusion?', ['ReentrantLock', 'synchronized', 'volatile', 'Thread.yield()'], 0, 'Its waiting uses park, so the thread unmounts.'],
  ['m', 'Which JFR event reports pinning?', ['jdk.ThreadPark', 'jdk.JavaMonitorEnter', 'jdk.VirtualThreadPinned', 'jdk.CarrierBlocked'], 2, 'On by default, from 20 ms.'],
  ['m', 'What happened to `-Djdk.tracePinnedThreads` in Java 24?', ['It became the default', 'It was removed and has no effect', 'It prints JSON', 'It needs an extra flag'], 1, 'Use Flight Recorder instead.'],
  ['m', 'Why can native frames not be unmounted?', ['They are too large', 'They belong to the kernel', 'Native code is not thread-safe', 'Native code may hold pointers into the stack'], 3, 'The JVM cannot move such frames to the heap.'],
  ['m', 'A short `synchronized` block only increments a counter. Is this a problem on Java 21 with virtual threads?', ['No, nothing waits inside the block', 'Yes, every synchronized pins for ever', 'Yes, it needs native code', 'Only with more than 8 threads'], 0, 'Pinning only matters while a thread waits.'],
  ['m', 'What does the JVM do when a file operation blocks a carrier?', ['Nothing', 'It throws an exception', 'It may add a carrier for that time', 'It converts the thread into a platform thread'], 2, 'Compensation up to maxPoolSize (256).'],
  ['m', 'Which of these operations lets a virtual thread unmount?', ['Files.readString on a slow disk', 'Socket.getInputStream().read()', 'InetAddress.getByName', 'A long loop'], 1, 'For sockets the JDK uses non-blocking interfaces.'],
  ['m', 'All carriers are pinned and wait for a lock, whose owner is unmounted and runnable. What happens?', ['The scheduler adds a carrier always', 'The lock is released', 'An exception appears', 'A standstill, as the owner gets no carrier'], 3, 'The missing resource is the carrier, so no tool reports a cycle of locks.'],
  ['m', 'Why is `ThreadLocal` as a buffer cache useless with a virtual thread per task?', ['Each thread is used once, so the cached value is never used again', 'ThreadLocal does not work there', 'It pins the thread', 'The values are shared'], 0, 'And there are very many of them on the heap.'],
  ['m', '50 000 virtual threads each hold a 32 KB buffer in a ThreadLocal. About how much memory is that?', ['16 MB', '160 MB', '1.6 GB', '16 GB'], 2, '50 000 × 32 KB = 1.6 million KB.'],
  ['m', 'What is a good replacement for `ThreadLocal<SimpleDateFormat>`?', ['A synchronized SimpleDateFormat', 'A shared DateTimeFormatter', 'A new pool', 'InheritableThreadLocal'], 1, 'It is immutable and thread-safe.'],
  ['m', 'Is a program with pinned threads incorrect?', ['Yes, it loses updates', 'Yes, locks fail', 'Only on Java 21', 'No, but it scales worse'], 3, 'In the extreme case it comes to a standstill.'],
  ['m', 'You use Java 25. Is “replace synchronized by ReentrantLock because of virtual threads” good advice?', ['No, that reason ceased to exist with Java 24', 'Yes, always', 'Only for static methods', 'Only with more than one carrier'], 0, 'Choose by features such as tryLock or fairness.'],
  ['m', 'Thread A runs a slow static initializer, and virtual thread B needs the class. What is true for B on Java 26+?', ['It is pinned', 'It gets a NoClassDefFoundError', 'It unmounts while it waits', 'It runs the initializer too'], 2, 'Up to 25 it was pinned.'],
  ['m', 'What does the field `pinnedReason` in the JFR event contain?', ['The name of the carrier', 'What kept the thread from unmounting', 'The duration', 'The lock owner'], 1, 'For example “VM call to Config.<clinit> on stack”.'],
  ['m', 'A cache loads within one global `synchronized` method. After updating to Java 25, what problem remains?', ['Pinning', 'Data races', 'Visibility', 'All keys are still loaded one after the other'], 3, 'The lock is too wide; use one per key.'],
  ['o', `System.setProperty("jdk.virtualThreadScheduler.parallelism", "1");
System.setProperty("jdk.virtualThreadScheduler.maxPoolSize", "1");
Object m = new Object();
Thread a = Thread.startVirtualThread(() -> { synchronized (m) { try { Thread.sleep(60_000); } catch (InterruptedException e) { } } });
while (a.getState() != Thread.State.TIMED_WAITING) Thread.onSpinWait();
var ok = new java.util.concurrent.CountDownLatch(1);
Thread.startVirtualThread(ok::countDown);
System.out.println(ok.await(2, java.util.concurrent.TimeUnit.SECONDS));
a.interrupt();`, ['false', 'true', 'It hangs', 'An exception'], 1, 'Java 24 and later: the sleeping thread leaves the only carrier.', { jdk: 25 }],
  ['o', `System.setProperty("jdk.virtualThreadScheduler.parallelism", "1");
System.setProperty("jdk.virtualThreadScheduler.maxPoolSize", "1");
StringBuffer log = new StringBuffer();
Object m = new Object();
Thread.startVirtualThread(() -> {
    Thread.startVirtualThread(() -> { synchronized (m) { log.append("b"); m.notify(); } });
    synchronized (m) {
        log.append("a");
        try { m.wait(); } catch (InterruptedException e) { }
        log.append("c");
    }
}).join();
System.out.println(log);`, ['abc', 'ab', 'acb', 'It hangs'], 0, 'wait() releases monitor and carrier, then b runs and wakes it.', { jdk: 25 }],
  ['o', `ThreadLocal<int[]> cache = ThreadLocal.withInitial(() -> new int[1]);
var made = new java.util.concurrent.atomic.AtomicInteger();
ThreadLocal<String> buf = ThreadLocal.withInitial(() -> "buffer " + made.incrementAndGet());
for (int i = 0; i < 100; i++) Thread.startVirtualThread(() -> { buf.get(); buf.get(); }).join();
System.out.println(made);`, ['1', '200', '100', '8'], 2, 'One value per thread, and each thread is new.'],
  ['o', `var made = new java.util.concurrent.atomic.AtomicInteger();
ThreadLocal<String> buf = ThreadLocal.withInitial(() -> "buffer " + made.incrementAndGet());
try (var pool = java.util.concurrent.Executors.newFixedThreadPool(1)) {
    for (int i = 0; i < 100; i++) pool.submit(() -> buf.get());
}
System.out.println(made);`, ['100', '0', '8', '1'], 3, 'A pool with one worker: here the cache really works.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Thread v = Thread.startVirtualThread(() -> { lock.lock(); });
v.join();
System.out.println(lock.isLocked() + " " + lock.isHeldByCurrentThread());`, ['false false', 'true false', 'true true', 'false true'], 1, 'The lock is not released by the end of the thread.'],
  ['o', `Object m = new Object();
Thread v = Thread.ofVirtual().unstarted(() -> { synchronized (m) { System.out.print("in "); } });
synchronized (m) {
    v.start();
    while (v.getState() != Thread.State.BLOCKED) Thread.onSpinWait();
    System.out.print(v.getState() + " ");
}
v.join();
System.out.println(v.getState());`, ['WAITING in TERMINATED', 'in BLOCKED TERMINATED', 'BLOCKED in TERMINATED', 'RUNNABLE in TERMINATED'], 2, 'For monitors the state is BLOCKED, as with platform threads.', { jdk: 25 }],
  ['o', `class Cfg { static int loads = 0; static final String V = load(); static String load() { loads++; return "x"; } }
public class Main {
    public static void main(String[] args) throws Exception {
        var ts = new java.util.ArrayList<Thread>();
        for (int i = 0; i < 100; i++) ts.add(Thread.startVirtualThread(() -> Cfg.V.length()));
        for (Thread t : ts) t.join();
        System.out.println(Cfg.loads);
    }
}`, ['1', '100', '8', '0'], 0, 'The JVM runs an initializer exactly once; the others wait.'],
  ['o', `var map = new java.util.concurrent.ConcurrentHashMap<String, java.util.concurrent.FutureTask<Integer>>();
var loads = new java.util.concurrent.atomic.AtomicInteger();
var sum = new java.util.concurrent.atomic.AtomicInteger();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 50; i++) ex.submit(() -> {
        var t = new java.util.concurrent.FutureTask<>(() -> { loads.incrementAndGet(); Thread.sleep(20); return 2; });
        var old = map.putIfAbsent("k", t);
        if (old == null) { t.run(); old = t; }
        return sum.addAndGet(old.get());
    });
}
System.out.println(loads + " " + sum);`, ['50 100', '50 2', '1 2', '1 100'], 3, 'One loads, and all 50 receive the value 2.'],
  ['o', `var files = new java.util.concurrent.Semaphore(3);
var now = new java.util.concurrent.atomic.AtomicInteger();
var most = new java.util.concurrent.atomic.AtomicInteger();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 60; i++) ex.submit(() -> {
        files.acquire();
        try { most.accumulateAndGet(now.incrementAndGet(), Math::max); Thread.sleep(3); }
        finally { now.decrementAndGet(); files.release(); }
        return null;
    });
}
System.out.println(most.get() <= 3 ? "limited" : "too many");`, ['too many', 'limited', 'It hangs', 'Not determined'], 1, 'The semaphore protects slow file access.'],
  ['o', `Object a = new Object();
Thread v = Thread.startVirtualThread(() -> {
    synchronized (a) { synchronized (a) { System.out.print(Thread.holdsLock(a) + " "); } System.out.print(Thread.holdsLock(a) + " "); }
    System.out.println(Thread.holdsLock(a));
});
v.join();`, ['true false false', 'false false false', 'true true false', 'true true true'], 2, 'Monitors are reentrant for virtual threads as well.'],
  ['o', `System.setProperty("jdk.virtualThreadScheduler.parallelism", "1");
System.setProperty("jdk.virtualThreadScheduler.maxPoolSize", "1");
StringBuffer log = new StringBuffer();
var lock = new java.util.concurrent.locks.ReentrantLock();
Thread.startVirtualThread(() -> {
    lock.lock();
    Thread.startVirtualThread(() -> { log.append("2"); lock.lock(); log.append("4"); lock.unlock(); });
    log.append("1");
    try { Thread.sleep(50); } catch (InterruptedException e) { }
    log.append("3");
    lock.unlock();
}).join();
while (log.length() < 4) Thread.sleep(1);
System.out.println(log);`, ['1234', '1324', '2134', '1342'], 0, 'The sleep frees the carrier, the second one then waits for the lock.'],
  ['o', `Object m = new Object();
Thread v = Thread.startVirtualThread(() -> {
    synchronized (m) { try { m.wait(); System.out.print("notified "); } catch (InterruptedException e) { System.out.print("interrupted "); } }
});
while (v.getState() != Thread.State.WAITING) Thread.onSpinWait();
synchronized (m) { System.out.print("got it "); }
v.interrupt();
v.join();
System.out.println(v.getState());`, ['It hangs', 'notified got it TERMINATED', 'interrupted got it TERMINATED', 'got it interrupted TERMINATED'], 3, 'wait releases the monitor, so main can enter; the interrupt then ends the waiting.'],
  ['t', 'What is pinning, and when does it occur on current Java versions?', 'A virtual thread is pinned if it waits but cannot leave its carrier, so the carrier is blocked as well. The reason is always that its stack frames cannot be moved to the heap. Up to Java 23 the most frequent case was waiting within synchronized, waiting to enter such a block, or Object.wait, as HotSpot recorded the carrier as the owner of the monitor.\nSince Java 24 (JEP 491) the virtual thread itself is the owner, and this case is gone. Two remain: a native frame on the stack, for example a callback from C code, and waiting in a static initializer, which is called by the VM. Waiting for a class that another thread is initializing has been free of pinning since Java 26.'],
  ['t', 'An article says: “Never use synchronized with virtual threads.” What do you answer?', 'This was good advice for Java 21 to 23, and only for blocks in which the thread waits, such as I/O under a lock. A short block that changes a few fields never harmed, as nothing waits there. With Java 24 the JVM was changed, so that a virtual thread unmounts while it holds or awaits a monitor. On 25 LTS the sentence is outdated.\nReentrantLock remains useful for its features: tryLock, time limits, interruptible waiting, fairness, several conditions. And one piece of general advice remains valid in each version: keep critical sections short and do no remote calls in them, since the lock itself, not the carrier, then becomes the bottleneck.'],
  ['t', 'How do you find pinned virtual threads in production?', 'With Flight Recorder. The event jdk.VirtualThreadPinned is enabled in the default configuration with a threshold of 20 ms. Start a recording with jcmd <pid> JFR.start, and print the events with jfr print --events jdk.VirtualThreadPinned, or open the file in JDK Mission Control. Since Java 24 the event contains the blocking operation and the reason, for instance a static initializer or a native method, together with the stack trace.\nOn Java 21 to 23 there is also the property jdk.tracePinnedThreads, which prints stacks to the console; it was removed in 24. A sign in the thread dump is that all carriers, named ForkJoinPool-1-worker-N, wait in the same library while the CPU is idle.'],
  ['t', 'How can pinning lead to a deadlock although no locks form a cycle?', 'The carriers are a limited resource, as many as there are processors. Suppose eight virtual threads are pinned on eight carriers and wait for lock L. The owner of L had unmounted earlier during an I/O operation; now its data has arrived, and it is runnable and would soon release L. But it needs a carrier for that, and all are occupied by those who wait for it.\nThe tools report no deadlock, because one of the edges of the cycle is not a lock but a carrier. Services on Java 21 with old libraries experienced exactly this. The cures are Java 24 or newer, a library without I/O in synchronized, or moving the affected calls to a pool of platform threads.'],
  ['t', 'Why are thread-locals problematic with very many virtual threads?', 'Thread-locals have two typical uses. As a cache for expensive, not thread-safe objects, they rely on few threads that are reused. With a virtual thread per task, every value is created, used once and thrown away: the cache never hits. At the same time there is one copy per thread, so 100 000 threads with 64 KB each need more than 6 GB.\nThe second use is passing on context such as the user or the transaction. It works, but every thread has its own map, inheritance copies it for each child, and forgotten remove calls keep objects alive. Alternatives: shared immutable objects, a small bounded pool for really expensive ones, and ScopedValue (final since 25) for context.'],
  ['t', 'What is the difference between pinning and a file operation that blocks the carrier?', 'With pinning the waiting operation itself could unmount, for example a park or a socket read, but something on the stack prevents it: a native frame or, in old versions, a monitor. With a file operation it is the operation that cannot: most operating systems offer no suitable non-blocking access to ordinary files, so the read blocks the OS thread in the kernel.\nFor such operations, and for DNS lookups, the JVM can compensate by adding a carrier temporarily, up to 256 by default. So the throughput is preserved for a while. If thousands of threads read from a slow network drive, the limit is reached; then a semaphore for the file access is sensible.'],
  ['t', 'Why is I/O in a static initializer a bad idea, in general and with virtual threads?', 'A static initializer runs once, at the first active use of the class, in whichever thread happens to come first. All other threads which need the class wait. If it fails, the first one gets an ExceptionInInitializerError, and all later ones a NoClassDefFoundError, until the JVM is restarted: a short network failure has turned into a permanent one. It is also hard to test.\nWith virtual threads there is also the pinning: <clinit> is called by the VM, so a frame lies on the stack that cannot be moved, and the carrier is blocked for the whole duration. Better load the configuration in an object that is created at the start, or lazily in a holder with error handling and a retry.'],
  ['t', 'Would you use virtual threads on Java 21, or first update to 25?', 'Both are possible. On 21 they are final, and for services whose libraries no longer do I/O in synchronized they work well. I would check the versions of the JDBC driver, the connection pool and the HTTP client, and run a load test with jdk.tracePinnedThreads or JFR in order to see pinned places.\nIf the update to 25 LTS is planned anyway, I would do it first: the most frequent cause of pinning disappears without any change in the code, and scoped values are final there. Then I turn on virtual threads as a second step, so that each change can be measured on its own. In both cases limits for the databases and services behind it must be set before.'],
  ['t', 'What did JEP 491 change in HotSpot?', 'Previously a monitor stored a reference to the platform thread as its owner. Since a virtual thread runs on a carrier, the carrier was entered there. If the virtual thread had unmounted within the synchronized block, the next virtual thread on this carrier would have looked like the owner, so the JVM did not permit it and the thread was pinned.\nNow the identity of the virtual thread is recorded. It can unmount in a synchronized block, while waiting to enter, and in Object.wait, and continue on another carrier, still as the owner. Nothing changes for the language or the memory model; existing programs profit from the new JVM without being recompiled. Native frames and class initializers are not covered.'],
  ['t', 'A cache uses `synchronized` around a slow load. What would you improve, independent of virtual threads?', 'The lock is too wide. While one thread loads key A from the database, nobody can read key B, even if it is in the cache already. So the first step is ConcurrentHashMap for the hits without any lock. The second is a lock per key: the map contains a Future per key, inserted with putIfAbsent; whoever wins loads, the others wait for the same future.\nThis prevents the stampede of many equal loads and still allows different keys to load in parallel. Failed loads must be removed from the map, otherwise the error is cached for ever. In practice a library such as Caffeine does all this, including expiry and size limits. On Java 21 the change also removes the pinning.'],
  ['c', 'A lock per key', 'Write `class Loader<K, V>` with the constructor `Loader(java.util.function.Function<K, V> load)` and `V get(K key)`: each key is loaded **once**, even with many simultaneous calls; different keys load at the same time; a **failed** load is not kept (the next call tries again) and its exception is thrown as it was (the functions throw only `RuntimeException`).', `import java.util.*;
import java.util.function.*;

class Loader<K, V> {
    private final Map<K, V> map = new HashMap<>();
    private final Function<K, V> load;
    Loader(Function<K, V> load) { this.load = load; }
    synchronized V get(K key) {                 // one lock for all keys
        return map.computeIfAbsent(key, load);
    }
}`, `var loads = new java.util.concurrent.atomic.AtomicInteger();
var both = new java.util.concurrent.CyclicBarrier(2);
var L = new Loader<String, String>(k -> {
    loads.incrementAndGet();
    if (k.startsWith("pair")) try { both.await(3, java.util.concurrent.TimeUnit.SECONDS); } catch (Exception e) { throw new IllegalStateException("did not load at the same time"); }
    return k.toUpperCase();
});
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    var fs = new ArrayList<java.util.concurrent.Future<String>>();
    for (int i = 0; i < 40; i++) fs.add(ex.submit(() -> L.get("a")));
    for (var f : fs) checkEq("A", f.get(), "value");
    checkEq(1, loads.get(), "loaded once");
    var p = ex.submit(() -> L.get("pair1")); var q = ex.submit(() -> L.get("pair2"));
    checkEq("PAIR1", p.get(), "key 1 in parallel"); checkEq("PAIR2", q.get(), "key 2 in parallel");
}
var n = new java.util.concurrent.atomic.AtomicInteger();
var F = new Loader<String, Integer>(k -> { if (n.incrementAndGet() == 1) throw new IllegalArgumentException("down"); return 7; });
try { F.get("x"); check(false, "must throw"); } catch (IllegalArgumentException e) { checkEq("down", e.getMessage(), "original exception"); }
checkEq(7, F.get("x"), "second try succeeds");`, `import java.util.concurrent.*;
import java.util.function.*;

class Loader<K, V> {
    private final ConcurrentHashMap<K, FutureTask<V>> map = new ConcurrentHashMap<>();
    private final Function<K, V> load;
    Loader(Function<K, V> load) { this.load = load; }
    V get(K key) {
        FutureTask<V> f = map.get(key);
        if (f == null) {
            FutureTask<V> mine = new FutureTask<>(() -> load.apply(key));
            f = map.putIfAbsent(key, mine);
            if (f == null) { f = mine; mine.run(); }
        }
        try { return f.get(); }
        catch (ExecutionException e) {
            map.remove(key, f);
            if (e.getCause() instanceof RuntimeException r) throw r;
            throw new IllegalStateException(e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'A bounded pool of buffers', 'Replace the ThreadLocal cache: write `class Buffers` with `Buffers(int max, int size)`, `byte[] take() throws InterruptedException`, `void give(byte[] b)` and `int created()`. At most `max` buffers are ever created, **lazily**; a returned one is used again before a new one is created; if all are in use, `take` waits.', `class Buffers {
    private final int size;
    private int created;
    Buffers(int max, int size) { this.size = size; }
    byte[] take() throws InterruptedException { created++; return new byte[size]; }
    void give(byte[] b) { }
    int created() { return created; }
}`, `Buffers b = new Buffers(2, 64);
checkEq(0, b.created(), "lazy");
byte[] x = b.take();
checkEq(64, x.length, "size");
b.give(x);
check(b.take() == x, "reused before a new one is created");
checkEq(1, b.created(), "still one");
byte[] y = b.take();
check(y != x, "second buffer");
Thread t = Thread.startVirtualThread(() -> { try { b.give(b.take()); } catch (InterruptedException e) { } });
long end = System.nanoTime() + 3_000_000_000L;
while (t.getState() != Thread.State.WAITING && System.nanoTime() < end) Thread.onSpinWait();
checkEq(Thread.State.WAITING, t.getState(), "third one waits");
b.give(y); t.join();
Buffers c = new Buffers(4, 8);
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 300; i++) ex.submit(() -> { byte[] z = c.take(); try { Thread.sleep(1); } finally { c.give(z); } return null; });
}
check(c.created() <= 4, "never more than max, was " + c.created());`, `import java.util.concurrent.*;

class Buffers {
    private final Semaphore free;
    private final ConcurrentLinkedQueue<byte[]> idle = new ConcurrentLinkedQueue<>();
    private final java.util.concurrent.atomic.AtomicInteger created = new java.util.concurrent.atomic.AtomicInteger();
    private final int size;
    Buffers(int max, int size) { free = new Semaphore(max); this.size = size; }
    byte[] take() throws InterruptedException {
        free.acquire();
        byte[] b = idle.poll();
        if (b == null) { created.incrementAndGet(); b = new byte[size]; }
        return b;
    }
    void give(byte[] b) { idle.add(b); free.release(); }
    int created() { return created.get(); }
}`, { local: 'it needs real threads' }],
  ['c', 'Does it pin?', 'Write `class Pin` with `static boolean pins(int jdk, String waitsIn)` for a virtual thread that waits in: `"synchronized"`, `"enter-monitor"`, `"Object.wait"`, `"ReentrantLock"`, `"own-clinit"`, `"other-clinit"` (waits for the initializer of another thread), `"native"`. `jdk` is 21 to 27.', `class Pin {
    static boolean pins(int jdk, String waitsIn) {
        return waitsIn.equals("synchronized");
    }
}`, `for (String s : List.of("synchronized", "enter-monitor", "Object.wait")) {
    check(Pin.pins(21, s), s + " on 21"); check(Pin.pins(23, s), s + " on 23");
    check(!Pin.pins(24, s), s + " on 24"); check(!Pin.pins(27, s), s + " on 27");
}
check(!Pin.pins(21, "ReentrantLock"), "ReentrantLock never");
for (int j = 21; j <= 27; j++) { check(Pin.pins(j, "native"), "native on " + j); check(Pin.pins(j, "own-clinit"), "own initializer on " + j); }
check(Pin.pins(25, "other-clinit"), "waiting for initialization on 25");
check(!Pin.pins(26, "other-clinit"), "free on 26");`, `class Pin {
    static boolean pins(int jdk, String waitsIn) {
        return switch (waitsIn) {
            case "synchronized", "enter-monitor", "Object.wait" -> jdk < 24;
            case "other-clinit" -> jdk < 26;
            case "native", "own-clinit" -> true;
            default -> false;
        };
    }
}`],
],
'structured-concurrency': [
  ['m', 'What is the central guarantee of structured concurrency?', ['Subtasks run in a fixed order', 'No subtask outlives the block in which it was started', 'Subtasks never fail', 'Each subtask has its own processor'], 1, 'close waits until all threads of the scope have ended.'],
  ['m', 'What is the status of `StructuredTaskScope` in Java 27?', ['Final since 25', 'Removed', 'Incubator', 'Preview'], 3, 'The seventh preview, JEP 533.'],
  ['m', 'In which kind of thread does `fork` run a subtask by default?', ['In a new virtual thread', 'In the common pool', 'In the thread of the owner', 'In a cached pool'], 0, 'A thread factory can be set in the configuration.'],
  ['m', 'What does `subtask.get()` do before `join`?', ['It waits for the result', 'It returns null', 'It throws IllegalStateException', 'It starts the subtask'], 2, 'A Subtask never blocks.'],
  ['m', 'Which policy does `open()` without arguments have?', ['The first success wins', 'All must succeed', 'All results, even failures', 'No waiting'], 1, 'Like the joiner awaitAllSuccessfulOrThrow.'],
  ['m', 'A subtask fails under this policy. What happens to its siblings?', ['They run on to the end', 'They are restarted', 'They become platform threads', 'Their threads are interrupted'], 3, 'The scope is cancelled.'],
  ['m', 'What does `allSuccessfulOrThrow()` return from `join` in Java 26 and 27?', ['A List of the results in the order of the forks', 'A Stream of subtasks', 'The first result', 'null'], 0, 'In Java 25 it was a Stream of subtasks.'],
  ['m', 'Which exception does `join` throw in Java 27 when a subtask has failed under `open()`?', ['FailedException', 'CompletionException', 'ExecutionException', 'The original exception itself'], 2, 'The checked exception, with the original as its cause.'],
  ['m', 'A forked subtask ignores interruption and calculates for ten more seconds. What is the consequence after cancellation?', ['The thread is killed', 'close() waits ten seconds', 'The JVM ends', 'The scope is left at once'], 1, 'Interruption is only a request, and the promise of the block is kept.'],
  ['m', 'Who may call `fork` on a scope?', ['Any thread', 'Only platform threads', 'Nobody after the first fork', 'The owner, or threads within the scope'], 3, 'Others get a WrongThreadException.'],
  ['m', 'You forget `join()` after a `fork`. What happens?', ['close() throws IllegalStateException', 'Nothing', 'The subtask is lost silently', 'A compile error'], 0, '“Owner did not join after forking”.'],
  ['m', 'What does `anySuccessfulOrThrow()` do if the first subtask to finish has failed?', ['It throws at once', 'It returns null', 'It goes on waiting for a success', 'It restarts it'], 2, 'It throws only if all have failed.'],
  ['m', 'How do you set a time limit for all subtasks together?', ['subtask.get(500 ms)', 'cf.withTimeout(Duration) when opening', 'Thread.sleep in the owner', 'With an extra fork'], 1, 'When the time is up, the scope is cancelled.'],
  ['m', 'Which joiner gives partial results with failures and unfinished parts?', ['anySuccessfulOrThrow', 'allSuccessfulOrThrow', 'awaitAllSuccessfulOrThrow', 'allUntil(s -> false)'], 3, 'It returns the subtasks themselves.'],
  ['m', 'For which job is a scope **not** suited?', ['A consumer that lives as long as the application', 'Three parallel parts of a request', 'A race between mirrors', 'A query with a deadline'], 0, 'Long-lived and independent tasks belong in an ExecutorService.'],
  ['m', 'An article uses `new StructuredTaskScope.ShutdownOnFailure()`. For which versions is this?', ['Java 25 and later', 'Java 19 only', 'Java 21 to 24', 'All versions'], 2, 'Since 25 a scope is created with the static method open.'],
  ['m', 'In which thread is `Joiner.onComplete` called?', ['Always in the owner', 'In the thread of the finished subtask', 'In the common pool', 'In the garbage collector'], 1, 'So the joiner needs thread-safe state.'],
  ['m', 'What do class files compiled with `--enable-preview --release 27` run on?', ['On 27 and all later versions', 'On all versions', 'On 25 to 27', 'Only on Java 27 with --enable-preview'], 3, 'Therefore preview features do not belong in libraries.'],
  ['m', 'What does `CompletableFuture.allOf(a, b)` do when `a` fails?', ['b runs on; nothing is cancelled', 'b is interrupted', 'a is repeated', 'Both are removed from the pool'], 0, 'The futures have no common parent.'],
  ['m', 'The owner is interrupted while it waits in `join`. What happens?', ['Nothing', 'The subtasks go on without it', 'join throws InterruptedException, and leaving the block cancels the subtasks', 'The subtasks become owners'], 2, 'So cancellation flows down the tree.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open()) {
            var a = s.fork(() -> 20);
            var b = s.fork(() -> "x");
            s.join();
            System.out.println(a.get() + b.get() + " " + a.state());
        }
    }
}`, ['20x DONE', '20x SUCCESS', 'null SUCCESS', 'x20 SUCCESS'], 1, 'Subtasks may have different types.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open()) {
            var a = s.fork(() -> { Thread.sleep(60_000); return 1; });
            var b = s.fork(() -> { throw new IllegalStateException("b"); });
            try { s.join(); System.out.println("ok"); }
            catch (ExecutionException e) { System.out.println(e.getCause().getMessage() + " " + a.state() + " " + b.state()); }
        }
    }
}`, ['ok', 'b FAILED FAILED', 'b UNAVAILABLE FAILED', 'b SUCCESS FAILED'], 2, 'The sibling was cancelled, so it has no result.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Joiner;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open(Joiner.<String>allSuccessfulOrThrow())) {
            s.fork(() -> { Thread.sleep(60); return "a"; });
            s.fork(() -> "b");
            s.fork(() -> { Thread.sleep(20); return "c"; });
            System.out.println(s.join());
        }
    }
}`, ['[a, b, c]', '[b, c, a]', 'b', 'null'], 0, 'The order of the forks counts, not the order of completion.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Joiner;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open(Joiner.<String>anySuccessfulOrThrow())) {
            s.fork(() -> { throw new Exception("fast failure"); });
            s.fork(() -> { Thread.sleep(40); return "second"; });
            s.fork(() -> { Thread.sleep(60_000); return "third"; });
            System.out.println(s.join());
        }
    }
}`, ['fast failure', 'third', 'null', 'second'], 3, 'Only successes can win.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open()) {
            var a = s.fork(() -> 1);
            try { System.out.print(a.get()); } catch (IllegalStateException e) { System.out.print("too early "); }
            s.join();
            System.out.println(a.get());
        }
    }
}`, ['1 1', 'too early 1', 'null 1', 'too early null'], 1, 'Before join, get throws even if the subtask has finished.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open()) {
            s.fork(() -> 1);
        } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['Nothing is printed', 'Scope is closed', 'Owner did not join after forking', 'null'], 2, 'Forgetting join is detected in close.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open()) {
            Thread t = new Thread(() -> {
                try { s.fork(() -> 1); System.out.println("forked"); }
                catch (WrongThreadException e) { System.out.println("wrong thread"); }
            });
            t.start(); t.join();
            s.join();
        }
    }
}`, ['wrong thread', 'forked', 'An exception in main', 'It hangs'], 0, 'A foreign thread does not belong to the scope.', { jdk: 27, preview: true }],
  ['o', `import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Joiner;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open(Joiner.<Integer>allUntil(x -> false), cf -> cf.withTimeout(Duration.ofMillis(300)))) {
            s.fork(() -> 1);
            s.fork(() -> { Thread.sleep(60_000); return 2; });
            StringBuilder sb = new StringBuilder();
            for (var t : s.join()) sb.append(t.state()).append(' ');
            System.out.println(sb.toString().trim());
        }
    }
}`, ['SUCCESS FAILED', 'SUCCESS SUCCESS', 'ExecutionException', 'SUCCESS UNAVAILABLE'], 3, 'allUntil returns what there is when the time is up.', { jdk: 27, preview: true }],
  ['o', `import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.Joiner;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var s = StructuredTaskScope.open(Joiner.<Integer>allSuccessfulOrThrow(), cf -> cf.withTimeout(Duration.ofMillis(100)))) {
            s.fork(() -> { Thread.sleep(60_000); return 2; });
            System.out.println(s.join());
        } catch (ExecutionException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
    }
}`, ['TimeoutException', 'CancelledByTimeoutException', '[2]', 'InterruptedException'], 1, 'Java 27 reports the time limit as the cause.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    static int depth(int n) throws Exception {
        if (n == 0) return 0;
        try (var s = StructuredTaskScope.open()) {
            var a = s.fork(() -> depth(n - 1));
            var b = s.fork(() -> depth(n - 1));
            s.join();
            return 1 + a.get() + b.get();
        }
    }
    public static void main(String[] args) throws Exception { System.out.println(depth(4)); }
}`, ['4', '16', '15', 'A deadlock'], 2, 'Nested scopes: 1 + 2 + 4 + 8 inner nodes. Each subtask has its own thread.', { jdk: 27, preview: true }],
  ['o', `import java.util.concurrent.*;
public class Main {
    static final ScopedValue<String> USER = ScopedValue.newInstance();
    public static void main(String[] args) throws Exception {
        ThreadLocal<String> local = new ThreadLocal<>();
        local.set("asha");
        ScopedValue.where(USER, "asha").call(() -> {
            try (var s = StructuredTaskScope.open()) {
                var a = s.fork(() -> USER.get() + " " + local.get());
                s.join();
                System.out.println(a.get());
                return null;
            }
        });
    }
}`, ['asha null', 'asha asha', 'null asha', 'null null'], 0, 'Scoped values are inherited by forks, normal thread-locals are not.', { jdk: 27, preview: true }],
  ['o', `var ended = new java.util.concurrent.atomic.AtomicInteger();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 3; i++) ex.submit(() -> { try { Thread.sleep(60_000); } finally { ended.incrementAndGet(); } return null; });
    Thread.sleep(100);
    ex.shutdownNow();
}
System.out.println(ended);`, ['0', '1', 'It takes a minute, then 3', '3'], 3, 'shutdownNow interrupts all, and close waits for their end: the idea with final features.'],
  ['t', 'What is structured concurrency, and which problem does it solve?', 'If a task splits into concurrent subtasks, these should come back to the same place: the block of code in which they were started. Structured concurrency makes this a rule which the API enforces. When the block is left, all subtasks have ended. A failure of one cancels the others, and a cancellation of the parent reaches all children.\nWith an ExecutorService these relations exist only in the head of the programmer. If the handler fails, its tasks run on as orphans and hold connections; if one task fails, the handler notices it only when it calls get on it. The lifetime is clear with a scope, errors have one place, and a thread dump shows the tree of tasks. In Java the API is StructuredTaskScope, in preview up to 27.'],
  ['t', 'Describe the life of a scope from `open` to `close`.', 'The owner thread opens the scope in a try-with-resources and gives it a joiner, and if needed a time limit and a name. Each fork starts a subtask in a new virtual thread and returns a Subtask. join waits until the joiner is satisfied: all have succeeded, one has, or one has failed. It returns the result of the joiner or throws an exception.\nAfter join, subtask.get reads a value without waiting. At the end close is called: if the scope was cancelled or left by an exception, the remaining threads are interrupted, and close waits until the last one has ended. Only the owner may join, and fork without join is reported as an IllegalStateException. So the order open, fork, join, get, close is not a convention but checked.'],
  ['t', 'Compare `StructuredTaskScope` with `ExecutorService` and `CompletableFuture`.', 'An ExecutorService is for independent tasks that arrive over time and may live longer than the one who submits them; it is created once and shared. A scope is for splitting one task into parts; it is created per operation, and costs almost nothing because of virtual threads. With an executor, errors remain in the futures, and siblings are not cancelled.\nCompletableFuture composes results without blocking a thread. It is strong for chains and combinations, but allOf does not cancel anything when a part fails, cancel does not interrupt the work, and the stack traces are in pieces. With virtual threads blocking is cheap, so the simple sequential style of a scope is usually easier to read and to debug.'],
  ['t', 'What is a `Joiner`? Name the ready-made ones and their purpose.', 'A joiner is the policy of a scope. It is informed about each fork and each completion, can cancel the scope, and supplies the result of join. allSuccessfulOrThrow waits for all and returns a list of the values; a failure cancels the rest. awaitAllSuccessfulOrThrow is the same without a result and is useful if the subtasks have different types; open without an argument uses it.\nanySuccessfulOrThrow returns the first success and cancels the others, for mirrors and races. allUntil returns the subtasks themselves as soon as a predicate is true or all are done; with a predicate that is always false you collect successes and failures. For other rules, such as a quorum, you write your own joiner; its onComplete runs in the threads of the subtasks and must be thread-safe.'],
  ['t', 'How does cancellation work in a scope, and what must a subtask do for it?', 'The scope is cancelled when the joiner says so (for example after a failure), when the time limit is reached, or when the block is left early. Then no further subtasks are started, the threads of the unfinished ones are interrupted, and join returns at once. The interrupted ones have the state UNAVAILABLE.\nInterruption in Java is cooperative. A subtask in sleep, in a queue, or in a socket read in a virtual thread gets an exception and ends. A calculation must check the interrupt status itself. Code that catches InterruptedException and goes on breaks the mechanism: close then waits until it is finished, since no thread may outlive the block. So: pass on the exception, or set the status again and end.'],
  ['t', 'How did the API change from Java 21 to 27, and what does that mean for you?', 'In 21 to 24 there were the classes ShutdownOnFailure and ShutdownOnSuccess with public constructors, and after join you called throwIfFailed. In 25 this was replaced by the static method open with joiners and a configuration. 26 changed names and return types, so allSuccessfulOrThrow gives a List. 27 lets join throw the checked ExecutionException in place of the unchecked FailedException, and removed awaitAll.\nFor practice this means: check the version of each example; do not use the API in libraries, as class files with preview features run only on the one version they were compiled for; and in an application hide it behind an interface of your own. Until it is final, the same idea works with a virtual-thread executor in try-with-resources and shutdownNow.'],
  ['t', 'How would you implement the idea without preview features?', 'I use a newVirtualThreadPerTaskExecutor in a try-with-resources. Its close method waits for all tasks, so nothing outlives the block. In order to notice a failure at once, I submit the tasks through an ExecutorCompletionService and take the results in the order of completion. When one fails, or the caller is interrupted, I call shutdownNow, which interrupts the rest, and pass on the exception.\nThis gives lifetime and cancellation of the siblings. What is missing compared with the real API: the inheritance of scoped values, the tree in the thread dump, the check against misuse from foreign threads, and the simple time limit. It is worth putting this in one helper method with tests, so that the inside can be exchanged later.'],
  ['t', 'Why does `Subtask.get()` not wait, in contrast to `Future.get()`?', 'With futures, each get is a place at which the program waits, can be interrupted, can run into a time limit, and can fail. With three parts there are three such places, and the order of the calls determines when a failure is noticed: if the second part fails at once, the program still waits for the first.\nA scope has one such place, join. It waits for all parts at the same time, sees the first failure at once, and applies one time limit. After that, all results are certain, so get only needs to read. If somebody calls it earlier, this is an error in the program, and it is reported with an IllegalStateException rather than hidden by waiting.'],
  ['t', 'What does the thread dump show with structured concurrency?', 'The classic jstack shows platform threads as a flat list, and virtual threads not at all. jcmd <pid> Thread.dump_to_file -format=json writes a file in which the threads are grouped in containers. Each scope is a container with a name, the id of the owner thread and its parent; beneath are the threads of the subtasks with state, what they wait for, and stack.\nSo for a slow request you can follow the tree: request thread 35 is the owner of the scope order-page; in it part-0 waits for a socket and part-1 has opened another scope. With tasks in an ordinary pool this relation is lost, as pool-1-thread-17 does not say for whom it is working. Names for scopes and threads make it readable.'],
  ['t', 'When would you not use structured concurrency?', 'When the tasks do not belong to one operation. A consumer of a queue, a scheduled cleanup or a web server which accepts requests live as long as the application; their place is an ExecutorService or a framework. The same goes for fire-and-forget, for example an e-mail after the order: it should survive the end of the request, so it belongs in a queue or an outbox table, not in a subtask.\nFor pure calculation over a large array, fork/join or parallel streams are better suited, as they divide the work over the processors and steal from each other. And at present there is the practical reason: it is a preview feature, and many companies do not permit that in production.'],
  ['c', 'All or nothing', 'Write (with **final** features, Java 21) `class Split` with `static <T> java.util.List<T> all(java.util.List<java.util.concurrent.Callable<T>> tasks) throws Exception`: each task in its own virtual thread; results in the order of the tasks. If one fails, **all others are interrupted**, and the **original** exception is thrown, but only after all tasks have ended.', `import java.util.*;
import java.util.concurrent.*;

class Split {
    static <T> List<T> all(List<Callable<T>> tasks) throws Exception {
        List<T> out = new ArrayList<>();
        for (Callable<T> t : tasks) out.add(t.call());
        return out;
    }
}`, `var meet = new java.util.concurrent.CyclicBarrier(2);
List<java.util.concurrent.Callable<String>> ok = List.of(
    () -> { meet.await(3, java.util.concurrent.TimeUnit.SECONDS); Thread.sleep(30); return "a"; },
    () -> { meet.await(3, java.util.concurrent.TimeUnit.SECONDS); return "b"; });
checkEq(List.of("a", "b"), Split.all(ok), "in parallel, in order");
var stopped = new java.util.concurrent.atomic.AtomicInteger();
List<java.util.concurrent.Callable<String>> bad = List.of(
    () -> { try { Thread.sleep(20_000); } catch (InterruptedException e) { Thread.sleep(50); stopped.incrementAndGet(); throw e; } return "x"; },
    () -> { try { Thread.sleep(20_000); } catch (InterruptedException e) { stopped.incrementAndGet(); throw e; } return "y"; },
    () -> { Thread.sleep(50); throw new java.io.IOException("down"); });
long t0 = System.nanoTime();
try { Split.all(bad); check(false, "must throw"); } catch (java.io.IOException e) { checkEq("down", e.getMessage(), "original exception"); }
checkEq(2, stopped.get(), "both siblings ended before the method returned");
check(System.nanoTime() - t0 < 10_000_000_000L, "did not wait for the sleepers");
checkEq(List.of(), Split.all(List.<java.util.concurrent.Callable<String>>of()), "no tasks");`, `import java.util.*;
import java.util.concurrent.*;

class Split {
    static <T> List<T> all(List<Callable<T>> tasks) throws Exception {
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            var done = new ExecutorCompletionService<T>(ex);
            List<Future<T>> fs = new ArrayList<>();
            for (Callable<T> t : tasks) fs.add(done.submit(t));
            try {
                for (int i = 0; i < fs.size(); i++) done.take().get();
            } catch (ExecutionException e) {
                ex.shutdownNow();
                if (e.getCause() instanceof Exception x) throw x;
                throw e;
            } catch (InterruptedException e) {
                ex.shutdownNow();
                throw e;
            }
            return fs.stream().map(Future::resultNow).toList();
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Partial results with a deadline', 'Write for **Java 27 (preview)** `class Offers` with `static java.util.Map<String, String> collect(java.util.Map<String, java.util.concurrent.Callable<String>> shops, java.time.Duration limit) throws InterruptedException`: ask all shops at the same time in a `StructuredTaskScope`. The result (a `TreeMap`) contains for each shop its value, `"failed: <message>"`, or `"late"` if it was not ready by the limit.', `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

class Offers {
    static Map<String, String> collect(Map<String, Callable<String>> shops, Duration limit) throws InterruptedException {
        Map<String, String> out = new TreeMap<>();
        for (String s : shops.keySet()) out.put(s, "late");
        return out;
    }
}`, `Map<String, java.util.concurrent.Callable<String>> shops = new HashMap<>();
shops.put("a", () -> "10");
shops.put("b", () -> { throw new IllegalStateException("closed"); });
shops.put("c", () -> { Thread.sleep(30_000); return "never"; });
long t0 = System.nanoTime();
checkEq("{a=10, b=failed: closed, c=late}", Offers.collect(shops, Duration.ofMillis(400)).toString(), "mixed");
check(System.nanoTime() - t0 < 10_000_000_000L, "deadline kept");
shops.remove("c");
checkEq("{a=10, b=failed: closed}", Offers.collect(shops, Duration.ofSeconds(20)).toString(), "all done before the limit");
check(System.nanoTime() - t0 < 12_000_000_000L, "does not wait for the limit if all are done");`, `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.*;

class Offers {
    static Map<String, String> collect(Map<String, Callable<String>> shops, Duration limit) throws InterruptedException {
        try (var scope = StructuredTaskScope.open(Joiner.<String>allUntil(s -> false), cf -> cf.withTimeout(limit))) {
            Map<String, Subtask<String>> parts = new TreeMap<>();
            shops.forEach((name, call) -> parts.put(name, scope.fork(call)));
            scope.join();
            Map<String, String> out = new TreeMap<>();
            parts.forEach((name, s) -> out.put(name, switch (s.state()) {
                case SUCCESS -> s.get();
                case FAILED -> "failed: " + s.exception().getMessage();
                case UNAVAILABLE -> "late";
            }));
            return out;
        }
    }
}`, { jdk: 27, preview: true }],
  ['c', 'A quorum', 'Write for **Java 27 (preview)** `class Quorum` with `static java.util.Set<String> read(java.util.List<java.util.concurrent.Callable<String>> replicas, int needed) throws Exception`: as soon as `needed` replicas have answered **successfully**, return their answers as a set and cancel the rest. If too few succeed: `IllegalStateException("no quorum")`.', `import java.util.*;
import java.util.concurrent.*;

class Quorum {
    static Set<String> read(List<Callable<String>> replicas, int needed) throws Exception {
        Set<String> out = new HashSet<>();
        for (var r : replicas) out.add(r.call());
        return out;
    }
}`, `var stopped = new java.util.concurrent.CountDownLatch(1);
java.util.concurrent.Callable<String> slow = () -> { try { Thread.sleep(20_000); } catch (InterruptedException e) { stopped.countDown(); throw e; } return "slow"; };
java.util.concurrent.Callable<String> down = () -> { throw new java.io.IOException("down"); };
checkEq(new TreeSet<>(Set.of("a", "b")), new TreeSet<>(Quorum.read(List.of(() -> "a", slow, () -> { Thread.sleep(20); return "b"; }), 2)), "two of three");
check(stopped.await(5, java.util.concurrent.TimeUnit.SECONDS), "the slow one was cancelled");
checkEq(new TreeSet<>(Set.of("a", "b")), new TreeSet<>(Quorum.read(List.of(() -> "a", down, () -> "b"), 2)), "one failure is tolerated");
try { Quorum.read(List.of(() -> "a", down, down), 2); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("no quorum", e.getMessage(), "message"); }`, `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.StructuredTaskScope.*;
import java.util.concurrent.atomic.AtomicInteger;

class Quorum {
    static Set<String> read(List<Callable<String>> replicas, int needed) throws Exception {
        AtomicInteger ok = new AtomicInteger();
        Joiner<String, List<Subtask<String>>, RuntimeException> joiner =
            Joiner.allUntil(s -> s.state() == Subtask.State.SUCCESS && ok.incrementAndGet() >= needed);
        try (var scope = StructuredTaskScope.open(joiner)) {
            for (var r : replicas) scope.fork(r);
            Set<String> out = new HashSet<>();
            for (Subtask<String> s : scope.join())
                if (s.state() == Subtask.State.SUCCESS && out.size() < needed) out.add(s.get());
            if (ok.get() < needed) throw new IllegalStateException("no quorum");
            return out;
        }
    }
}`, { jdk: 27, preview: true }],
],
'scoped-values': [
  ['m', 'How long is a value visible after `ScopedValue.where(K, v).run(task)`?', ['Until K.remove() is called', 'Until the thread ends', 'For ever', 'While task runs'], 3, 'The end of run or call ends the binding.'],
  ['m', 'In which version did scoped values become final?', ['Java 21', 'Java 25', 'Java 24', 'They are still a preview'], 1, 'JEP 506. StructuredTaskScope remains a preview.'],
  ['m', 'What does `K.get()` do if nothing is bound?', ['It throws NoSuchElementException', 'It returns null', 'It returns an Optional', 'It throws NullPointerException'], 0, 'With orElse you give a default.'],
  ['m', 'How can a called method change the value for its caller?', ['With K.set', 'With where', 'Not at all', 'With K.remove'], 2, 'Data flows only from the caller to the callee.'],
  ['m', 'Which threads inherit scoped value bindings?', ['All child threads', 'Virtual threads only', 'None', 'Subtasks forked in a StructuredTaskScope'], 3, 'Only there is it certain that the child ends first.'],
  ['m', 'What is the danger of a forgotten `ThreadLocal.remove()` in a thread pool?', ['A deadlock', 'The next task on this thread sees the old value', 'The pool gets smaller', 'A compile error'], 1, 'For example another user’s identity.'],
  ['m', 'Why is inheritance of scoped values cheaper than `InheritableThreadLocal`?', ['Only a pointer to the immutable bindings is passed on', 'The values are compressed', 'It happens in native code', 'Only strings are allowed'], 0, 'InheritableThreadLocal must copy the map, since each child may change it.'],
  ['m', 'What is the difference between `run` and `call`?', ['run uses a new thread', 'call is asynchronous', 'call returns a result and may throw checked exceptions', 'run can bind several values'], 2, 'Both run in the current thread.'],
  ['m', 'How do you bind two values at once?', ['run(a, b)', 'Two scoped values are not allowed', 'With a Map', 'where(A, a).where(B, b).run(…)'], 3, 'The carrier is built up step by step and is immutable itself.'],
  ['m', '`where(U, u).call(() -> list.stream().filter(x -> x.equals(U.get())))` is evaluated later with toList(). What happens?', ['It works', 'NoSuchElementException, as the filter runs outside of the binding', 'An empty list', 'A compile error'], 1, 'Streams are lazy.'],
  ['m', 'How does a task in an `ExecutorService` get the value?', ['Read it before submit and bind it again in the task', 'Automatically', 'With InheritableThreadLocal', 'With K.share()'], 0, 'One line, and it makes the crossing visible.'],
  ['m', 'What is the first choice for handing a value to three methods that need it?', ['ThreadLocal', 'A static field', 'A normal parameter', 'ScopedValue'], 2, 'Hidden channels are for context that the methods in between do not need.'],
  ['m', 'Which use remains a case for `ThreadLocal`?', ['The signed-in user of a request', 'The tenant', 'The trace id', 'A value that changes during the work, or an API with begin() and end()'], 3, 'No lambda fits around begin and end.'],
  ['m', 'What does `K.isBound()` say after `where(K, null).run(…)`, inside the lambda?', ['false', 'true', 'It throws', 'null'], 1, 'A binding to null is a binding; better avoid it.'],
  ['m', 'You bind an `ArrayList` and several subtasks add to it. What is true?', ['A data race: only the binding is immutable, not the object', 'It is safe', 'It is forbidden', 'Each has a copy'], 0, 'Use immutable values or thread-safe objects.'],
  ['m', 'Why should the key often be `private static final`?', ['Because the compiler demands it', 'For serialization', 'Only code that has the key can bind or read the value', 'Because of the garbage collector'], 2, 'The key works like a permission.'],
  ['m', 'Within an open `StructuredTaskScope` you bind a value and then fork. What happens?', ['The subtask sees the value', 'The subtask sees null', 'The scope is opened again', 'StructureViolationException'], 3, 'Bind first, then open.'],
  ['m', 'An exception leaves the lambda of `run`. What about the binding?', ['It remains', 'It is gone, as with a normal return', 'It is moved to the handler', 'It must be removed in finally'], 1, 'That is why no finally is needed.'],
  ['m', 'Why are repeated `get()` calls fast?', ['The value cannot change, so it can be cached per thread and by the JIT', 'The value is in a static field', 'They use volatile', 'The value is copied into each object'], 0, 'Immutability makes optimization possible.'],
  ['m', 'Better than twenty scoped values is …', ['one ThreadLocal with a HashMap', 'twenty static fields', 'one scoped value with a record', 'one mutable map'], 2, 'The chain of bindings stays short.'],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
ScopedValue.where(U, "a").run(() -> {
    System.out.print(U.get());
    ScopedValue.where(U, "b").run(() -> System.out.print(U.get()));
    System.out.println(U.get());
});`, ['abb', 'aba', 'aaa', 'ab'], 1, 'The inner binding shadows the outer one only for a while.', { jdk: 25 }],
  ['o', `ScopedValue<Integer> N = ScopedValue.newInstance();
int r = ScopedValue.where(N, 20).call(() -> N.get() + 1);
System.out.println(r + " " + N.isBound() + " " + N.orElse(-1));`, ['21 true 20', '21 false 20', '21 false -1', '20 false -1'], 2, 'After call the value is gone.', { jdk: 25 }],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
try { System.out.println(U.get()); }
catch (NoSuchElementException e) { System.out.println("unbound"); }
catch (NullPointerException e) { System.out.println("null"); }`, ['unbound', 'null', 'An empty line', 'Optional.empty'], 0, 'get without a binding throws NoSuchElementException.', { jdk: 25 }],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
ScopedValue.where(U, "x").run(() -> {
    Thread t = new Thread(() -> System.out.println(U.isBound()));
    t.start();
    try { t.join(); } catch (InterruptedException e) { }
});`, ['true', 'x', 'null', 'false'], 3, 'A normal thread inherits nothing.', { jdk: 25 }],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
Supplier<String> later = ScopedValue.where(U, "x").call(() -> () -> U.orElse("gone"));
System.out.println(later.get());`, ['x', 'gone', 'null', 'A compile error'], 1, 'The returned lambda runs outside of the binding.', { jdk: 25 }],
  ['o', `ScopedValue<String> A = ScopedValue.newInstance(), B = ScopedValue.newInstance();
var both = ScopedValue.where(A, "1").where(B, "2");
both.run(() -> System.out.print(A.get() + B.get() + " "));
both.where(A, "3").run(() -> System.out.print(A.get() + B.get() + " "));
both.run(() -> System.out.println(A.get() + B.get()));`, ['12 32 32', '12 31 12', '12 32 12', '12 12 12'], 2, 'A carrier is immutable; where returns a new one.', { jdk: 25 }],
  ['o', `public class Main {
    static final ScopedValue<Integer> D = ScopedValue.newInstance();
    static int go() {
        int d = D.orElse(0);
        return d == 3 ? d : ScopedValue.where(D, d + 1).call(Main::go);
    }
    public static void main(String[] args) { System.out.println(go() + " " + D.isBound()); }
}`, ['3 false', '0 false', '3 true', '4 false'], 0, 'Each level binds its own number.', { jdk: 25 }],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
try {
    ScopedValue.where(U, "x").run(() -> { throw new RuntimeException(U.get()); });
} catch (RuntimeException e) { System.out.println(e.getMessage() + " " + U.isBound()); }`, ['x true', 'null false', 'x null', 'x false'], 3, 'An exception ends the binding too.', { jdk: 25 }],
  ['o', `ScopedValue<java.util.concurrent.atomic.AtomicInteger> Q = ScopedValue.newInstance();
var count = new java.util.concurrent.atomic.AtomicInteger();
ScopedValue.where(Q, count).run(() -> { for (int i = 0; i < 4; i++) Q.get().incrementAndGet(); });
System.out.println(count);`, ['0', '4', '1', 'A compile error'], 1, 'The binding is fixed, but the object behind it can change.', { jdk: 25 }],
  ['o', `ThreadLocal<String> T = new ThreadLocal<>();
try (var pool = java.util.concurrent.Executors.newFixedThreadPool(1)) {
    pool.submit(() -> T.set("asha")).get();
    System.out.println(pool.submit(() -> T.get()).get());
}`, ['null', 'An exception', 'asha', 'Not determined'], 2, 'The same worker, and nobody called remove.'],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
List<String> names = List.of("a", "b", "a");
System.out.println(ScopedValue.where(U, "a").call(() -> {
    String me = U.get();
    return names.stream().filter(n -> n.equals(me));
}).count());`, ['2', '0', 'NoSuchElementException', '3'], 0, 'The value was read into a local variable before, so the lazy stream works.', { jdk: 25 }],
  ['o', `ScopedValue<String> U = ScopedValue.newInstance();
ScopedValue.where(U, null).run(() -> System.out.println(U.isBound() + " " + U.get() + " " + (U.orElse("z") == null)));`, ['false null false', 'true z false', 'NoSuchElementException', 'true null true'], 3, 'Bound to null is bound, so orElse does not use the default.', { jdk: 25 }],
  ['t', 'What is a scoped value, and how does it differ from a `ThreadLocal`?', 'A scoped value is a kind of implicit method parameter. With ScopedValue.where(KEY, value).run(task) it is bound for the duration of the task; every method called from there can read it with KEY.get(), and after the task the binding is gone. There is no set method.\nA ThreadLocal is a changeable variable per thread. Everybody with access can overwrite it, it lives until remove or the end of the thread, and in a pool a forgotten remove gives the next task the value of the previous one. Child threads need a copy of all inheritable values. A scoped value avoids all this: immutable, with a lifetime visible in the code, and inherited by forked subtasks with a mere pointer.'],
  ['t', 'Why do scoped values flow into subtasks of a `StructuredTaskScope`, but not into an `ExecutorService`?', 'A binding is valid only while the lambda of run or call is executing. If a child thread is to read it without copying, it must be certain that the child ends before this lambda does. A structured scope gives exactly this guarantee: close waits for all subtasks. So the child can simply use the bindings of its parent.\nA task in an executor may run at any time, perhaps when the binding is long gone, so Java does not try it. If you need the value there, read it before submit and bind it again within the task. This also makes it visible that the context leaves its request. For the same reason it is forbidden to bind a new value inside an open scope and then to fork.'],
  ['t', 'How would you migrate a context holder based on `ThreadLocal` to `ScopedValue`?', 'First I make sure that all code reads the context through one accessor, such as Ctx.user(). Then I look at the writing places. Ideally there is exactly one, in the filter: set, then the chain in a try, and remove in finally. This becomes ScopedValue.where(USER, user).call(() -> chain.handle(request)), and the finally disappears.\nOther set calls must be examined: somebody changes the context in the middle of a request, for instance in order to act as the system user. They become a nested binding around just that work. Then I check tasks in executors, which must bind the value again. Where an API has separate begin and end callbacks, no lambda fits, and ThreadLocal remains there.'],
  ['t', 'When is a hidden channel like a scoped value justified, and when not?', 'It is justified for context that almost every layer is concerned with, but only a few read: identity, tenant, trace id, locale, deadline, a running transaction. Passing it as a parameter would change the signatures of many methods which do nothing with it, partly in foreign libraries. The value should be bound at one place at the edge of the system.\nIt is not justified for the data of the task itself. An order number, which a method needs for its work, belongs in the signature: there the compiler checks it, the reader sees it, and a test passes it simply. With hidden inputs, a method fails at run time if the binding is missing. So: parameter first, scoped value for cross-cutting context, ThreadLocal only for state that must change per thread.'],
  ['t', 'What does “data flows only downwards” mean with scoped values?', 'The caller binds, and the methods called from there can read. They cannot change the binding, as there is no set. If a method binds a new value with where, this is valid only for what it calls itself; after it has returned, its caller sees the old value unchanged. So a reader knows: between two get calls in the same method the value is the same.\nIf information must travel upwards, the right way is a return value. If that is not possible, for example when counting database calls across all layers, you can bind a mutable, thread-safe object such as an AtomicInteger. The binding is fixed, the content is not; then you are responsible for its thread safety and its clear use.'],
  ['t', 'Explain the security problem of `ThreadLocal` in a thread pool.', 'In a server with a pool, the worker threads live as long as the application and process one request after the other. If a filter stores the signed-in user in a ThreadLocal and does not remove it, for instance since an exception skipped the cleaning up, the value stays in the thread. The next request on this worker, perhaps an anonymous one, or one whose filter did not set anything, reads the old user and sees foreign data.\nSuch errors are hard to find, as they depend on which worker handles which request. With ThreadLocal you need a strict try/finally around everything. With a scoped value the error is impossible: the binding ends with the lambda, also after an exception, and a missing binding gives an exception and not an old value.'],
  ['t', 'Why can a lazily evaluated stream or a callback fail with scoped values?', 'The binding is valid during the execution of the lambda passed to run or call. A stream pipeline without a terminal operation has not done anything yet. If the lambda returns it, its filter is executed later by whoever calls toList, and at this time the binding no longer exists, so get throws a NoSuchElementException. The same is true for a returned Supplier, an iterator, or a callback of a CompletableFuture.\nThere are two cures. Either finish the work within the binding, for example with toList, which is usually the cleanest. Or read the value into a local variable first and use this in the lambda; then the closure carries it along. With ThreadLocal the same error was hidden: there the old or a foreign value was read silently.'],
  ['t', 'Why were scoped values introduced together with virtual threads?', 'With virtual threads an application has not 200 threads but perhaps 100 000, and one request can split into many. Thread-locals have costs per thread: a map, entries, and with inheritance a copy of everything for each child. What was negligible with pools becomes a matter of gigabytes and of noticeable time for each fork.\nScoped values are immutable, so all children can share the same bindings. The inheritance is a pointer, and there is no cleaning up. In addition structured concurrency provides the guarantee that makes sharing safe: the children end before the parent. The three features fit together: cheap threads, a clear lifetime for them, and a cheap context.'],
  ['t', 'How do you use a scoped value for a deadline per request?', 'The filter computes the end of the request, for example now plus two seconds, and binds it: where(DEADLINE, end).call(…). Each client deep in the code computes the remaining time, Duration.between(now, DEADLINE.get()), and sets it as the time limit of its call. If nothing is left, it fails at once without sending the request. So three calls in a row share two seconds, instead of each having two of its own.\nThe signatures stay clean, and nobody can extend the deadline for the caller. A method can make it shorter for a part by binding a smaller value. Outside of a request, for example in a batch job, nothing is bound, and orElse supplies a default value. Forked subtasks inherit the deadline automatically.'],
  ['t', 'What is faster, `ThreadLocal.get()` or `ScopedValue.get()`?', 'In most programs the difference does not matter, as both take only a few nanoseconds. ThreadLocal looks into an open-addressed hash table in the Thread object. ScopedValue walks through the chain of bindings on a first access, and stores the result in a small cache belonging to the thread. Further reads usually hit the cache, and since the binding cannot change within the scope, the JIT can even keep the value in a register.\nThe real advantages lie elsewhere: creating children costs no copy, there is nothing to remove, and the memory is released automatically. In order to keep the chain short, one should bind one record with several fields and not twenty separate keys.'],
  ['c', 'Pass the context on', 'Write for **Java 25** `class Relay` with `static <K, T> java.util.concurrent.Callable<T> carry(ScopedValue<K> key, java.util.concurrent.Callable<T> task)`: reads the binding of `key` **now**, and returns a task which runs with this binding in any thread. If nothing is bound now, the task runs without a binding.', `import java.util.concurrent.*;

class Relay {
    static <K, T> Callable<T> carry(ScopedValue<K> key, Callable<T> task) {
        return task;
    }
}`, `ScopedValue<String> U = ScopedValue.newInstance();
java.util.concurrent.Callable<String> read = () -> U.orElse("none");
try (var pool = java.util.concurrent.Executors.newFixedThreadPool(1)) {
    var t = ScopedValue.where(U, "asha").call(() -> Relay.carry(U, read));
    checkEq("none", U.orElse("none"), "binding is over here");
    checkEq("asha", pool.submit(t).get(), "carried into the pool");
    checkEq("none", pool.submit(read).get(), "nothing is left on the worker");
    checkEq("none", pool.submit(Relay.carry(U, read)).get(), "nothing bound");
    var f = pool.submit(ScopedValue.where(U, "b").call(() -> Relay.<String, String>carry(U, () -> { throw new java.io.IOException("x"); })));
    try { f.get(); check(false, "must fail"); } catch (java.util.concurrent.ExecutionException e) { check(e.getCause() instanceof java.io.IOException, "exception unchanged"); }
}`, `import java.util.concurrent.*;

class Relay {
    static <K, T> Callable<T> carry(ScopedValue<K> key, Callable<T> task) {
        if (!key.isBound()) return task;
        K value = key.get();
        return () -> ScopedValue.where(key, value).call(task::call);
    }
}`, { jdk: 25 }],
  ['c', 'A deadline for everyone', 'Write for **Java 25** `class Deadline` with `static <T> T within(long millis, java.util.concurrent.Callable<T> work) throws Exception` and `static long remaining()`: `within` binds the end time for the work; a nested `within` can only make it **shorter**, never longer. `remaining()` gives the milliseconds left (at least 0), or `Long.MAX_VALUE` without a deadline.', `import java.util.concurrent.*;

class Deadline {
    static <T> T within(long millis, Callable<T> work) throws Exception { return work.call(); }
    static long remaining() { return Long.MAX_VALUE; }
}`, `checkEq(Long.MAX_VALUE, Deadline.remaining(), "no deadline");
long r = Deadline.within(5_000, Deadline::remaining);
check(r > 3_000 && r <= 5_000, "about 5 s left, was " + r);
long inner = Deadline.within(5_000, () -> Deadline.within(60_000, Deadline::remaining));
check(inner <= 5_000, "cannot be extended, was " + inner);
long shorter = Deadline.within(60_000, () -> Deadline.within(1_000, Deadline::remaining));
check(shorter <= 1_000, "can be shortened");
checkEq(0L, Deadline.within(5, () -> { Thread.sleep(30); return Deadline.remaining(); }), "never negative");
try { Deadline.within(100, () -> { throw new java.io.IOException("x"); }); } catch (java.io.IOException e) { }
checkEq(Long.MAX_VALUE, Deadline.remaining(), "gone after an exception");`, `import java.util.concurrent.*;

class Deadline {
    private static final ScopedValue<Long> END = ScopedValue.newInstance();   // System.nanoTime() base

    static <T> T within(long millis, Callable<T> work) throws Exception {
        long end = System.nanoTime() + millis * 1_000_000;
        if (END.isBound() && END.get() - end < 0) end = END.get();
        return ScopedValue.where(END, end).call(work::call);
    }
    static long remaining() {
        return END.isBound() ? Math.max(0, (END.get() - System.nanoTime()) / 1_000_000) : Long.MAX_VALUE;
    }
}`, { jdk: 25 }],
  ['c', 'A limit for recursion', 'Write for **Java 25** `class Brackets` with `static int depth(String s, int max)`: the greatest nesting depth of round brackets in a correctly bracketed text. With more than `max` levels: `IllegalArgumentException("too deep")`. Solve it **recursively** and keep the current level in a `ScopedValue`, not in a parameter. After the call (also after an exception) `Brackets.level()` must be 0 again.', `class Brackets {
    static int level() { return 0; }
    static int depth(String s, int max) { return s.isEmpty() ? 0 : 1; }
}`, `checkEq(0, Brackets.depth("", 5), "empty");
checkEq(1, Brackets.depth("()()", 5), "side by side");
checkEq(3, Brackets.depth("(()(()))", 5), "nested");
checkEq(2, Brackets.depth("a(b(c)d)e", 2), "exactly max, with other characters");
try { Brackets.depth("((()))", 2); check(false, "must throw"); } catch (IllegalArgumentException e) { checkEq("too deep", e.getMessage(), "message"); }
checkEq(0, Brackets.level(), "level is 0 again after the exception");`, `class Brackets {
    private static final ScopedValue<Integer> LEVEL = ScopedValue.newInstance();
    static int level() { return LEVEL.orElse(0); }

    static int depth(String s, int max) { return group(s, new int[1], max); }

    private static int group(String s, int[] pos, int max) {
        int best = level();
        if (best > max) throw new IllegalArgumentException("too deep");
        while (pos[0] < s.length()) {
            char c = s.charAt(pos[0]++);
            if (c == ')') return best;
            if (c == '(') best = Math.max(best, ScopedValue.where(LEVEL, level() + 1).call(() -> group(s, pos, max)));
        }
        return best;
    }
}`, { jdk: 25 }],
],
'testing-concurrency': [
  ['m', 'A stress test of a concurrent class is green. What does this prove?', ['The class is thread-safe', 'There are no data races', 'Nothing for certain; an error is only less probable', 'The memory model is kept'], 2, 'A test can refute correctness, not prove it.'],
  ['m', 'How do you force a lost update in a test?', ['Let both threads meet at a barrier between reading and writing', 'Start the threads with the highest priority', 'Use a larger heap', 'Run the test at night'], 0, 'Both have then read the same old value.'],
  ['m', 'What is wrong with `Thread.sleep(500)` before an assertion?', ['It throws an unchecked exception', 'It is forbidden in JUnit', 'It releases locks', 'It is too long on a fast machine and too short on a busy one'], 3, 'Wait for the event itself.'],
  ['m', 'What does an `Executor` of the form `Runnable::run` do?', ['It starts a virtual thread', 'It runs the task at once in the calling thread', 'It ignores the task', 'It collects the tasks'], 1, 'So asynchronous code becomes sequential in a test.'],
  ['m', 'Which tool checks small code fragments against the Java memory model?', ['JMH', 'Mockito', 'jcstress', 'VisualVM'], 2, 'It counts millions of results and compares them with the permitted ones.'],
  ['m', 'What does an `@Actor` method in jcstress describe?', ['The work of one thread', 'A whole test', 'The expected result', 'The state'], 0, 'All actors run at the same time on one state object.'],
  ['m', 'Lincheck checks …', ['the speed of a lock', 'the code coverage', 'the thread names', 'whether concurrent results can be explained by some sequential order'], 3, 'This property is called linearizability.'],
  ['m', 'Which command also shows virtual threads?', ['jstack <pid>', 'jcmd <pid> Thread.dump_to_file -format=json <file>', 'jcmd <pid> Thread.print', 'jps -v'], 1, 'The others list platform threads.'],
  ['m', 'What does `findDeadlockedThreads()` return for two virtual threads in a deadlock?', ['Both ids', 'An exception', 'null', 'The carriers'], 2, 'It knows platform threads only.'],
  ['m', 'How do you find the cycle in a dump of Java 25?', ['Follow “owner #n” from thread to thread', 'Compare the timestamps', 'Count the carriers', 'It is printed as DEADLOCK'], 0, 'If you come back to the start, it is a deadlock.'],
  ['m', 'What is a good check in a stress test?', ['The exact order of the operations', 'The duration', 'The number of threads', 'An invariant such as “the sum is unchanged”'], 3, 'The order differs on each run, the invariant must not.'],
  ['m', 'Why should all threads of a stress test wait at a barrier first?', ['In order to save memory', 'So that they really run at the same time', 'So that they have the same priority', 'Because JUnit demands it'], 1, 'Otherwise the first is finished before the last one starts.'],
  ['m', 'How do you test that a cache entry expires after ten minutes?', ['With Thread.sleep(600_000)', 'Not at all', 'With an injected clock that the test turns forward', 'By changing the system time'], 2, 'Time is a dependency like any other.'],
  ['m', 'Which state shows that a thread waits in `LinkedBlockingQueue.put`?', ['WAITING', 'BLOCKED', 'RUNNABLE', 'NEW'], 0, 'BLOCKED is only for entering synchronized.'],
  ['m', 'Why do some race conditions vanish in the debugger?', ['The debugger repairs them', 'The debugger uses one thread only', 'Breakpoints are synchronized', 'The pauses change the timing'], 3, 'Such errors are called Heisenbugs.'],
  ['m', 'Why take two or three thread dumps at an interval?', ['The first one is always empty', 'Whoever stands at the same place in each is really stuck', 'For the average', 'Because of the garbage collector'], 1, 'A single dump only shows a moment.'],
  ['m', 'A test fails once in fifty runs. What is the right reaction?', ['Repeat it automatically', 'Delete it', 'Look for the cause: the test or the code has an error', 'Increase the heap'], 2, 'Automatic repetition hides real races.'],
  ['m', 'What do SpotBugs and Error Prone do for concurrency?', ['They find typical mistakes without running the code', 'They prove the absence of deadlocks', 'They measure lock contention', 'They generate tests'], 0, 'For example wait without a loop, or a lock without finally.'],
  ['m', 'Why is a time limit needed on each `await` in a test?', ['It makes it faster', 'await needs it', 'For the report', 'So that a wrong test fails and does not hang for ever'], 3, 'A hanging build gives no information.'],
  ['m', 'Which results can `x = 1; r1 = y` and `y = 1; r2 = x` in two threads give without volatile?', ['Only 1, 1', '0, 0 as well', 'Only 0, 1 and 1, 0', 'Never 1, 1'], 1, 'Store and load may be reordered, even on x86.'],
  ['o', `int[] n = {0};
var both = new java.util.concurrent.CyclicBarrier(2);
Runnable inc = () -> { int v = n[0]; try { both.await(); } catch (Exception e) { } n[0] = v + 1; };
Thread a = new Thread(inc), b = new Thread(inc);
a.start(); b.start(); a.join(); b.join();
System.out.println(n[0]);`, ['2', '1', '0', 'Not determined'], 1, 'Both have read 0 before either writes.'],
  ['o', `java.util.concurrent.Executor direct = Runnable::run;
StringBuilder sb = new StringBuilder("a");
direct.execute(() -> sb.append("b"));
sb.append("c");
System.out.println(sb);`, ['acb', 'ac', 'abc', 'Not determined'], 2, 'The task runs at once in the calling thread.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(1);
q.add(1);
Thread t = new Thread(() -> { try { q.put(2); } catch (InterruptedException e) { } });
t.start();
while (t.getState() != Thread.State.WAITING) Thread.onSpinWait();
System.out.print(q + " ");
q.take(); t.join();
System.out.println(q);`, ['[1] [2]', '[1, 2] [2]', '[1] []', 'It hangs'], 0, 'put waited until there was room.'],
  ['o', `Object m = new Object();
Thread t = new Thread(() -> { synchronized (m) { } });
synchronized (m) {
    t.start();
    while (t.getState() != Thread.State.BLOCKED) Thread.onSpinWait();
    System.out.println(t.getState());
}`, ['WAITING', 'RUNNABLE', 'TIMED_WAITING', 'BLOCKED'], 3, 'Waiting to enter a monitor is BLOCKED.'],
  ['o', `long[] now = {0};
LongSupplier clock = () -> now[0];
long put = clock.getAsLong();
now[0] += Duration.ofMinutes(11).toMillis();
System.out.println(clock.getAsLong() - put > Duration.ofMinutes(10).toMillis() ? "expired" : "valid");`, ['valid', 'expired', 'It takes 11 minutes', 'A compile error'], 1, 'The test turns the injected clock forward.'],
  ['o', `List<Runnable> queue = new ArrayList<>();
java.util.concurrent.Executor manual = queue::add;
StringBuilder sb = new StringBuilder();
manual.execute(() -> sb.append("1"));
manual.execute(() -> sb.append("2"));
sb.append("|");
for (int i = queue.size() - 1; i >= 0; i--) queue.get(i).run();
System.out.println(sb);`, ['12|', '|12', '|21', '21|'], 2, 'The test decides when and in which order the tasks run.'],
  ['o', `var done = new java.util.concurrent.CountDownLatch(1);
System.out.print(done.await(10, java.util.concurrent.TimeUnit.MILLISECONDS) + " ");
Thread.startVirtualThread(done::countDown);
System.out.println(done.await(10, java.util.concurrent.TimeUnit.SECONDS));`, ['false true', 'true true', 'false false', 'An exception'], 0, 'await with a limit reports whether the event came.'],
  ['o', `var a = new java.util.concurrent.locks.ReentrantLock();
a.lock();
Thread t = Thread.startVirtualThread(a::lock);
while (!a.hasQueuedThread(t)) Thread.onSpinWait();
System.out.println(t.getState() + " " + a.getQueueLength());`, ['BLOCKED 1', 'WAITING 0', 'RUNNABLE 1', 'WAITING 1'], 3, 'A waiting ReentrantLock parks the thread, so it is WAITING.'],
  ['o', `int[] acc = {500, 500};
var start = new java.util.concurrent.CyclicBarrier(4);
Object lock = new Object();
try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int t = 0; t < 4; t++) { int from = t % 2; ex.submit(() -> { start.await(); for (int i = 0; i < 1000; i++) synchronized (lock) { acc[from]--; acc[1 - from]++; } return null; }); }
}
System.out.println(acc[0] + acc[1]);`, ['Not determined', '1000', '500', '0'], 1, 'The invariant “the sum is unchanged” holds with a common lock.'],
  ['o', `Thread t = Thread.ofVirtual().name("v").start(() -> java.util.concurrent.locks.LockSupport.park());
while (t.getState() != Thread.State.WAITING) Thread.onSpinWait();
System.out.print(Thread.getAllStackTraces().containsKey(t) + " ");
System.out.println(t.getStackTrace().length > 0);
java.util.concurrent.locks.LockSupport.unpark(t);`, ['true true', 'true false', 'false true', 'false false'], 2, 'It is missing from the global list, but its own stack can be read.'],
  ['o', `List<Long> waits = new ArrayList<>();
LongConsumer sleeper = waits::add;
int tries = 0;
for (long d = 1000; tries < 4; d *= 2) { tries++; if (tries < 4) sleeper.accept(d); }
System.out.println(waits);`, ['[1000, 2000, 4000]', '[1000, 2000, 4000, 8000]', '[]', '[1000, 1000, 1000]'], 0, 'The injected sleeper records the delays instead of waiting.'],
  ['o', `var err = new java.util.concurrent.atomic.AtomicReference<Throwable>();
Thread t = new Thread(() -> { throw new AssertionError("wrong"); });
t.setUncaughtExceptionHandler((x, e) -> err.set(e));
t.start();
t.join();
System.out.println(err.get() == null ? "green" : "red: " + err.get().getMessage());`, ['green', 'red: null', 'An exception in main', 'red: wrong'], 3, 'Without this handler, an assertion in another thread would not fail the test.'],
  ['t', 'How do you test that a class is thread-safe?', 'First I write down the invariants and the synchronization policy: which lock protects which fields, what is immutable. I check the code against it with the happens-before rules; this is the only step that can show correctness. The pure logic is separated and tested without threads.\nThen come special tests. A suspected race I force with a barrier between reading and writing, so that it occurs on each run. For the rest a stress test: all threads start together, many short rounds, after each round the invariant is checked, and the error message names the round. For lock-free code I use jcstress, for my own data structures Lincheck. Static analysis in the build finds the typical patterns cheaply. I am honest about it: green tests make an error less probable and do not exclude it.'],
  ['t', 'Why is `Thread.sleep` in tests harmful, and what do you use instead?', 'sleep waits for an amount of time, while the test needs an event. If the machine is fast, the test wastes time; with thousands of tests that adds up to minutes. If the build server is under load, the time is not enough, and the test is red although the code is correct. Flaky tests are then repeated automatically or ignored, and real errors go unnoticed.\nInstead I wait for the event: Future.get or a CountDownLatch with a generous time limit, or polling a condition, for instance with Awaitility. The limit only matters in case of failure; normally it goes on immediately. If the code itself contains delays, I inject the clock and the waiting, so that the test turns the time forward.'],
  ['t', 'Explain how jcstress works and for what you would use it.', 'A jcstress test has a state class with the shared fields and several actor methods. The tool creates very many state objects and lets one thread per actor work on each of them at the same time. Every combination of results is counted, and compared with the declared outcomes: acceptable, forbidden or interesting. It varies the compilation modes and the placement of the threads, so that rare reorderings occur as well.\nI use it for code that relies on the memory model directly: publication without locks, double-checked locking, own lock-free structures, VarHandle with weaker modes. For business code with a database it is not suited; there forced interleavings and invariants under load are more useful. It also helps in learning, since it shows results which no interleaving of the source lines can explain.'],
  ['t', 'A service with virtual threads hangs. How do you proceed?', 'First I look at the CPU: near zero means waiting, high means a loop. Then I take dumps, two or three at intervals of a few seconds. jstack or Thread.print show the platform threads, including the carriers. For virtual threads I need jcmd <pid> Thread.dump_to_file, as text or JSON. I group the stacks: do hundreds stand at the same place, for instance waiting for a database connection or a semaphore?\nIn Java 25 and later the dump names the lock and its owner, so a deadlock is found by following owner #n until it closes; findDeadlockedThreads does not know virtual threads. If all carriers stand in the same library, I suspect pinning and look for the JFR event VirtualThreadPinned. Only after saving the dumps do I restart.'],
  ['t', 'How can design make concurrent code easier to test?', 'By making the concurrent part small. The rules become pure functions on immutable data: new state = rule(old state, command). They are tested with simple unit tests. The shell around them is a single atomic update, a lock or a queue, and needs only a few special tests.\nBy injecting everything that brings time and threads: Executor, ScheduledExecutorService, Clock, a function for waiting. In the test I pass an executor which runs tasks in the calling thread, or one which collects them so that the test determines the order, and a clock which it turns forward. By using finished building blocks from java.util.concurrent in place of own wait and notify. And by offering something to wait for, such as a returned future, instead of fire-and-forget.'],
  ['t', 'What is a flaky test, and how do you deal with it?', 'A flaky test is sometimes green and sometimes red with the same code. The cause is mostly a hidden dependency on time, order or shared state: a sleep that is too short, the order of a HashMap, a port in use, data left by another test, or a real race in the code under test. The last one is why it must not simply be repeated until it is green.\nI run it many times, under load and with few cores, in order to make the failure frequent. On a time-out a dump is written, and the log contains thread names. If the test is at fault, I replace waiting for time by waiting for an event. If it is the code, I write a second test which forces the interleaving with a barrier, and repair it. Until then it may be quarantined, but with a ticket and an owner.'],
  ['t', 'How do you prove in a test that a method really blocks and later continues?', 'I call the method in a second thread and observe its state. The test polls t.getState() until it is WAITING, TIMED_WAITING or, for monitors, BLOCKED, with an upper limit of some seconds. This shows that the method waits; a check like “still not finished after 100 ms” would be weaker and depend on time.\nThen I bring about the event, for instance take an element from the full queue, and join the thread with a limit. Finally I check the effect. If it matters what it waits for, I look at the top of its stack trace or ask the lock with hasQueuedThread. An interrupt test belongs to it as well: interrupt the waiting thread and demand that it ends with an InterruptedException.'],
  ['t', 'Which features make a stress test effective?', 'All threads must really run at the same time, so they wait at a CyclicBarrier at the start of each round; starting a thread takes longer than a few operations. Many short rounds are better than one long one, because races often occur at transitions: empty to non-empty, first use, resizing. The number of threads should vary, from two up to more than there are cores, so that threads are interrupted in the middle.\nAfter each round an invariant is checked, not a particular sequence, and the message contains the round and the state. Assertions must not be lost in the worker threads, so I collect futures and call get. The test needs an overall time limit and, when it is exceeded, a thread dump. And one should let it run against a deliberately broken version once, to see that it finds anything at all.'],
  ['t', 'What is linearizability, and how does Lincheck test it?', 'A concurrent data structure is linearizable if every operation appears to take effect at one moment between its call and its return. So for each concurrent run there is a sequential order of the operations that gives the same results and respects the real order of those that did not overlap. It is the usual demand on queues, maps and counters.\nWith Lincheck you annotate the operations, and the tool generates scenarios with several threads. It runs them in stress mode, or systematically with a model checker which switches at all interesting points, and checks for each result whether such a sequential order exists. If not, it prints the smallest failing scenario with the interleaving step by step. This is much better than own stress tests for structures with compare-and-set.'],
  ['t', 'Why does an assertion in another thread not fail the test, and what do you do about it?', 'JUnit notices a failure by an exception that leaves the test method, in the thread that runs the test. If an AssertionError is thrown in a thread you started, it ends only that thread; at most a stack trace appears on the console, and the test stays green. With executor.submit it is even quieter, as the exception is stored in the future.\nSo the results must come back to the test thread. The simplest way is to submit tasks to an executor and call get on each future, with a limit; an ExecutionException then fails the test. For threads of your own you set an uncaught exception handler which stores the first error, and check it after join. A structured scope does this by itself, since join throws when a subtask has failed.'],
  ['c', 'A manual scheduler for tests', 'Write `class FakeTime` with `long now()`, `void schedule(long delay, Runnable r)` and `void advance(long ms)`: `advance` moves the virtual time forward and runs all due tasks in the order of their time (equal times: in the order of scheduling). While a task runs, `now()` is its due time. Tasks may schedule further ones, which also run if they become due within the same `advance`.', `import java.util.*;

class FakeTime {
    private long now;
    long now() { return now; }
    void schedule(long delay, Runnable r) { r.run(); }
    void advance(long ms) { now += ms; }
}`, `FakeTime t = new FakeTime();
List<String> log = new ArrayList<>();
t.schedule(100, () -> log.add("b@" + t.now()));
t.schedule(50, () -> log.add("a@" + t.now()));
t.schedule(100, () -> log.add("c@" + t.now()));
checkEq(List.of(), log, "nothing runs yet");
t.advance(60);
checkEq(List.of("a@50"), log, "only a is due");
checkEq(60L, t.now(), "time after advance");
t.advance(100);
checkEq(List.of("a@50", "b@100", "c@100"), log, "order, ties by scheduling");
log.clear();
FakeTime r = new FakeTime();
Runnable[] self = new Runnable[1];
self[0] = () -> { log.add("tick@" + r.now()); if (r.now() < 30) r.schedule(10, self[0]); };
r.schedule(10, self[0]);
r.advance(100);
checkEq(List.of("tick@10", "tick@20", "tick@30"), log, "follow-up tasks in one advance");
checkEq(100L, r.now(), "final time");`, `import java.util.*;

class FakeTime {
    private record Task(long at, long seq, Runnable r) { }
    private final PriorityQueue<Task> q = new PriorityQueue<>(Comparator.comparingLong(Task::at).thenComparingLong(Task::seq));
    private long now, seq;
    long now() { return now; }
    void schedule(long delay, Runnable r) { q.add(new Task(now + delay, seq++, r)); }
    void advance(long ms) {
        long end = now + ms;
        while (!q.isEmpty() && q.peek().at() <= end) { Task t = q.poll(); now = Math.max(now, t.at()); t.r().run(); }
        now = end;
    }
}`],
  ['c', 'Wait for a condition', 'Write `class Await` with `static void until(java.util.function.BooleanSupplier condition, long maxMillis)`: polls the condition (about every 5 ms) and returns as soon as it is true, immediately if it already is. After `maxMillis`: `AssertionError("not true after <maxMillis> ms")`. An `AssertionError` or `RuntimeException` from the condition counts as “not yet”; on failure the last one is the **cause**.', `import java.util.function.*;

class Await {
    static void until(BooleanSupplier condition, long maxMillis) {
        try { Thread.sleep(maxMillis); } catch (InterruptedException e) { }
    }
}`, `long t0 = System.nanoTime();
Await.until(() -> true, 60_000);
check(System.nanoTime() - t0 < 2_000_000_000L, "returns at once");
var n = new java.util.concurrent.atomic.AtomicInteger();
Await.until(() -> n.incrementAndGet() >= 4, 10_000);
checkEq(4, n.get(), "polled until true, not further");
var k = new java.util.concurrent.atomic.AtomicInteger();
Await.until(() -> { if (k.incrementAndGet() < 3) throw new IllegalStateException("not ready"); return true; }, 10_000);
checkEq(3, k.get(), "exceptions mean: not yet");
try { Await.until(() -> { throw new IllegalStateException("last"); }, 40); throw new Error("no failure"); }
catch (AssertionError e) { checkEq("not true after 40 ms", e.getMessage(), "message"); checkEq("last", e.getCause().getMessage(), "cause"); }
try { Await.until(() -> false, 20); throw new Error("no failure"); }
catch (AssertionError e) { checkEq(null, e.getCause(), "no cause if nothing was thrown"); }`, `import java.util.function.*;

class Await {
    static void until(BooleanSupplier condition, long maxMillis) {
        long end = System.nanoTime() + maxMillis * 1_000_000;
        Throwable last = null;
        while (true) {
            try { if (condition.getAsBoolean()) return; last = null; }
            catch (AssertionError | RuntimeException e) { last = e; }
            if (System.nanoTime() - end >= 0) throw new AssertionError("not true after " + maxMillis + " ms", last);
            try { Thread.sleep(5); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new AssertionError("interrupted", e); }
        }
    }
}`],
  ['c', 'Find the cycle', 'A dump gives you the map “thread waits for thread” (name → owner of the lock it wants). Write `class Dump` with `static java.util.List<String> cycle(java.util.Map<String, String> waitsFor)`: the threads of a deadlock in waiting order, starting with the alphabetically smallest of the cycle; an empty list if there is none. Threads which merely wait **for** the cycle do not belong to it. There is at most one cycle.', `import java.util.*;

class Dump {
    static List<String> cycle(Map<String, String> waitsFor) {
        return new ArrayList<>(waitsFor.keySet());
    }
}`, `checkEq(List.of("t1", "t2"), Dump.cycle(Map.of("t1", "t2", "t2", "t1")), "two threads");
checkEq(List.of(), Dump.cycle(Map.of("a", "b", "b", "c")), "a chain is not a cycle");
checkEq(List.of(), Dump.cycle(Map.of()), "empty");
checkEq(List.of("a", "z", "m"), Dump.cycle(Map.of("z", "m", "m", "a", "a", "z")), "three, starting with the smallest, in waiting order");
checkEq(List.of("t1", "t2"), Dump.cycle(Map.of("a", "t1", "b", "a", "t1", "t2", "t2", "t1")), "those waiting outside do not belong");`, `import java.util.*;

class Dump {
    static List<String> cycle(Map<String, String> waitsFor) {
        for (String start : new TreeSet<>(waitsFor.keySet())) {
            List<String> path = new ArrayList<>();
            String t = start;
            while (t != null && !path.contains(t)) { path.add(t); t = waitsFor.get(t); }
            if (start.equals(t)) return path;      // came back to the start: start is part of the cycle
        }
        return List.of();
    }
}`],
],
};
