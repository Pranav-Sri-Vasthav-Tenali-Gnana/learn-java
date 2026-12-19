export default {
'threads-basics': [
  ['m', 'What does every thread of a JVM have for itself?', ['Its own stack', 'Its own heap', 'Its own static fields', 'Its own loaded classes'], 0, 'Stack and program counter are private; heap, classes and statics are shared.'],
  ['m', 'What is the main difference between a process and a thread?', ['Threads are always faster', 'Processes have separate memory, threads of a process share it', 'A process can run only one thread', 'Threads exist only in Java'], 1, 'Separate address spaces isolate processes; threads share the heap of theirs.'],
  ['m', 'Why is implementing `Runnable` usually better than extending `Thread`?', ['Runnable is faster', 'Runnable can return a value', 'The task stays independent of who runs it, and the superclass stays free', 'Thread is deprecated'], 2, 'The same Runnable fits a thread, a pool or a plain call in a test.'],
  ['m', 'What does `Thread.start()` do?', ['It calls run() and waits for it', 'It only marks the thread as daemon', 'It runs the task in the calling thread', 'It creates a new thread that calls run(), and returns at once'], 3, 'The caller does not wait; use join() for that.'],
  ['m', 'What happens if you call `start()` on a terminated thread?', ['IllegalThreadStateException', 'The thread runs again', 'Nothing', 'A compile error'], 0, 'A Thread can be started only once in its life.'],
  ['m', 'Which of these is **not** a value of `Thread.State`?', ['TIMED_WAITING', 'RUNNING', 'BLOCKED', 'NEW'], 1, 'Java joins “running” and “ready” into RUNNABLE.'],
  ['m', 'A thread waits for an answer from a socket in a blocking read of a platform thread. Which state does a dump show?', ['BLOCKED', 'WAITING', 'RUNNABLE', 'TIMED_WAITING'], 2, 'The JVM sees only a native call; the OS knows that it waits.'],
  ['m', 'Which state has a thread inside `other.join()`?', ['BLOCKED', 'RUNNABLE', 'TERMINATED', 'WAITING'], 3, 'join without a limit is based on wait, hence WAITING.'],
  ['m', 'When does a thread enter the state `BLOCKED`?', ['When it waits for a monitor held by another thread', 'When it sleeps', 'When it reads a file', 'When it calls wait()'], 0, 'BLOCKED refers only to entering (or re-entering) synchronized.'],
  ['m', 'What is a race condition?', ['Two threads that run at different speeds', 'The result depends on the timing of several threads', 'A deadlock between threads', 'A thread that never ends'], 1, 'Correctness must not depend on who comes first.'],
  ['m', 'Why can `count++` on a shared field lose increments?', ['int overflows', 'The compiler removes it', 'It consists of reading, adding and writing, and threads may interleave', 'Fields are copied per thread for ever'], 2, 'Two threads read the same old value and both write the same new one.'],
  ['m', 'What is the difference between concurrency and parallelism?', ['There is none', 'Concurrency needs several cores', 'Parallelism is possible on one core', 'Concurrent tasks overlap in time; parallel tasks execute at the same instant'], 3, 'One core can be concurrent by switching, but never parallel.'],
  ['m', 'What happens to `main` if another thread throws an uncaught exception?', ['Nothing, it goes on', 'It receives the exception at the next statement', 'It is interrupted', 'The JVM exits at once'], 0, 'Only the failing thread ends; its handler is called.'],
  ['m', 'When does the JVM exit by itself?', ['When main returns', 'When the last non-daemon thread has ended', 'When all threads, daemons included, have ended', 'When the heap is empty'], 1, 'Daemon threads do not keep the process alive.'],
  ['m', 'Which tool gives you a guaranteed order “worker is finished, then main reads the result”?', ['Thread.sleep(100)', 'A higher priority', '`worker.join()`', 'Thread.yield()'], 2, 'join waits for the end and makes the writes of the worker visible.'],
  ['m', 'Computing-heavy work, 8 cores. How many threads are sensible?', ['1', '800', 'As many as there are tasks', 'About 8'], 3, 'More threads than cores only add context switches for pure computation.'],
  ['m', 'What does `Thread.ofPlatform().name("w-", 0)` do?', ['It numbers the threads created by this builder: w-0, w-1, …', 'It creates zero threads', 'It sets the priority to 0', 'It names all threads w-0'], 0, 'The counter starts at the given value and grows with each thread.'],
  ['m', 'Which statement about virtual threads is right?', ['They need no synchronization', 'They are instances of Thread and share the heap like others', 'Each has its own OS thread', 'They are never daemon threads'], 1, 'The rules on shared data are the same; only the cost differs.'],
  ['m', 'What is the danger of `new Thread(task).start()` for each request?', ['The tasks run sequentially', 'Threads cannot use the heap', 'The number is unlimited: memory and scheduler suffer under load', 'Lambdas are not allowed'], 2, 'It ends in OutOfMemoryError: unable to create native thread.'],
  ['m', 'Three conditions together make a data race possible. Which set is right?', ['Pool, lock, heap', 'Two cores, two classes, a loop', 'Static field, daemon thread, sleep', 'Several threads, shared data, at least one write'], 3, 'Remove one, for example by immutability, and no protection is necessary.'],
  ['o', `Thread t = new Thread(() -> System.out.print(Thread.currentThread().getName() + " "), "w");
t.run();
t.start();
t.join();
System.out.println("end");`, ['w w end', 'main w end', 'main main end', 'w main end'], 1, 'run() executes in main, start() in the thread named w.'],
  ['o', `Thread t = new Thread(() -> { });
System.out.print(t.getState() + " ");
t.start();
t.join();
System.out.println(t.getState());`, ['RUNNABLE TERMINATED', 'NEW RUNNABLE', 'NEW TERMINATED', 'NEW WAITING'], 2, 'Before start it is NEW, after join it has certainly ended.'],
  ['o', `Thread t = new Thread(() -> System.out.print("A "));
t.start();
t.join();
try { t.start(); System.out.println("B"); }
catch (IllegalThreadStateException e) { System.out.println("C"); }`, ['A A B', 'A B', 'C', 'A C'], 3, 'A thread can be started only once.'],
  ['o', `int[] box = {0};
Thread t = new Thread(() -> box[0] = 42);
t.start();
t.join();
System.out.println(box[0]);`, ['42', '0', '0 or 42', 'Compile error'], 0, 'join waits for the end and makes the write visible.'],
  ['o', `Thread t = new Thread(() -> { throw new RuntimeException("x"); });
t.setUncaughtExceptionHandler((th, e) -> System.out.print("handler:" + e.getMessage() + " "));
try { t.start(); t.join(); System.out.println("main"); }
catch (RuntimeException e) { System.out.println("caught"); }`, ['caught', 'handler:x main', 'handler:x caught', 'main'], 1, 'The exception stays in its thread and goes to the handler; main never sees it.'],
  ['o', `StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) {
    int n = i;
    Thread t = new Thread(() -> sb.append(n));
    t.start();
    t.join();
}
System.out.println(sb);`, ['Any order of 0, 1, 2', '210', '012', '222'], 2, 'join inside the loop makes the threads run one after the other.'],
  ['o', `Thread t = new Thread(() -> { });
System.out.println(t.isAlive() + " " + t.isDaemon() + " " + t.getPriority());`, ['true false 5', 'false true 5', 'false false 1', 'false false 5'], 3, 'Not started, inherits non-daemon and priority 5 from main.'],
  ['o', `Thread v = Thread.ofVirtual().unstarted(() -> { });
System.out.println(v.isVirtual() + " " + v.isDaemon() + " [" + v.getName() + "]");`, ['true true []', 'true false [Thread-0]', 'true true [virtual-0]', 'false true []'], 0, 'Virtual threads are always daemons and have no name by default.'],
  ['o', `class Job extends Thread {
    @Override public void run() { System.out.print("job "); }
}
class Job2 extends Thread {
    Job2(Runnable r) { super(r); }
    @Override public void run() { System.out.print("override "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        Thread a = new Job(); a.start(); a.join();
        Thread b = new Job2(() -> System.out.print("runnable ")); b.start(); b.join();
        System.out.println("end");
    }
}`, ['job runnable end', 'job override end', 'job override runnable end', 'end'], 1, 'Thread.run() would call the Runnable, but Job2 overrides it without super.run().'],
  ['o', `long[] part = new long[2];
Thread a = new Thread(() -> { for (int i = 1; i <= 50; i++) part[0] += i; });
Thread b = new Thread(() -> { for (int i = 51; i <= 100; i++) part[1] += i; });
a.start(); b.start();
a.join(); b.join();
System.out.println(part[0] + part[1]);`, ['Not determined', '1275', '5050', '3775'], 2, 'Each thread writes only its own slot, so there is no race.'],
  ['o', `Thread.Builder b = Thread.ofPlatform().name("w-", 5).daemon();
Thread x = b.unstarted(() -> { }), y = b.unstarted(() -> { });
System.out.println(x.getName() + " " + y.getName() + " " + y.isDaemon());`, ['w-5 w-5 true', 'w-0 w-1 true', 'w-5 w-6 false', 'w-5 w-6 true'], 3, 'The builder counts from 5 and applies daemon() to each thread.'],
  ['o', `Thread t = new Thread(() -> {
    try { System.out.print("work "); throw new IllegalStateException(); }
    finally { System.out.print("finally "); }
});
t.setUncaughtExceptionHandler((th, e) -> System.out.print("handler "));
t.start();
t.join();
System.out.println(t.getState());`, ['work finally handler TERMINATED', 'work handler finally TERMINATED', 'work finally handler RUNNABLE', 'work handler TERMINATED'], 0, 'finally runs during unwinding; only then does the uncaught exception reach the handler.'],
  ['t', 'What is the difference between a process and a thread?', 'A process is a running program with its own address space, its own open files and at least one thread. The operating system isolates processes from each other, so a crash or a memory error in one does not affect the others, but communication needs pipes, sockets or files.\nThreads are paths of execution inside a process. They share the heap, classes and open files, and each has only its own stack and registers. Creating and switching them is cheaper, and they exchange data simply through references. The price is that shared changeable data must be protected, and that an error such as exhausted memory affects all threads of the process.'],
  ['t', 'Should a task extend Thread or implement Runnable? Give reasons.', 'Implement Runnable. It separates the work from the mechanism that executes it. The same object can be run by a new thread, a pool, a virtual thread or, in a test, simply by calling run. The class can still extend another class, and a lambda is enough for small tasks.\nExtending Thread is technically an “is a kind of thread” statement, which is hardly ever meant. Each task then carries a full thread object that can be started only once, and cannot sensibly be given to an executor. If a result or a checked exception is needed, Callable with an executor is the counterpart to Runnable.'],
  ['t', 'Explain the states of a thread and typical transitions.', 'A thread is NEW until start is called. It is then RUNNABLE, which covers both executing and waiting for a core. If it wants to enter a synchronized block that is occupied, it becomes BLOCKED. In wait, join or park it is WAITING; in variants with a time limit and in sleep it is TIMED_WAITING. From all of these it returns to RUNNABLE. When run ends, normally or by an exception, it is TERMINATED for good.\nTwo subtleties: there is no RUNNING state, and a platform thread blocked in native I/O, such as a socket read, is still shown as RUNNABLE. Both matter for reading thread dumps.'],
  ['t', 'What happens step by step when two threads execute `count++` on the same field?', 'The bytecode loads the field onto the operand stack, adds one and stores the result. Between those steps the scheduler can switch, or the other core can run in parallel. If both threads load 41, both compute 42 and both store 42. Two increments took place, but the value grew by only one: a lost update.\nAdditionally, without synchronization there is no guarantee that a thread sees the latest value of the other at all. The remedy is to make the operation atomic, with synchronized, AtomicInteger.incrementAndGet or LongAdder, or to avoid sharing, by letting each thread count locally and adding up at the end.'],
  ['t', 'Why do race conditions often stay undetected in tests?', 'The faulty interleaving needs two threads to be in a window of a few nanoseconds at the same time. Tests usually call the code from one thread, or with little load, on a machine with a different number of cores, and the JIT compiler has not yet optimised the code as in production. Hence the test passes a thousand times.\nIn production with many requests, even an event with a probability of one in a million happens daily. So correctness must be argued from the code: which data is shared, who writes, what protects it. Stress tests with many threads and a start latch, or the tool jcstress, help to find errors but cannot prove their absence.'],
  ['t', 'How do you find out that a background thread has died from an exception?', 'By default the thread prints a stack trace to System.err and ends; all others go on, so nobody notices. A try/catch around start does not help since the exception occurs later on another stack.\nI set an UncaughtExceptionHandler, per thread or globally with Thread.setDefaultUncaughtExceptionHandler, that logs and raises an alarm metric. Long-running loops get a try/catch inside the loop so that one bad element does not end the worker. With executors I distinguish: execute leads to the handler, whereas submit stores the exception in the Future, where it stays invisible until somebody calls get. A heartbeat metric also reveals a worker that has silently stopped.'],
  ['t', 'What does a platform thread cost, and what follows for the design of a server?', 'Creation takes some 50 to 100 microseconds, as the operating system is involved. Each thread reserves address space for a stack, by default about 1 MB on 64-bit systems, though physical memory is used only as needed. Each further running thread increases context switches, which cost microseconds and cool the caches.\nSo a server must not create an unlimited number. Traditionally one uses a pool, such as Tomcat’s 200 threads, and a limited queue. As these threads mostly wait for databases and other services, the pool becomes the limit for throughput. Since Java 21, virtual threads solve this for waiting work: one per request, with the scarce resources behind them protected separately.'],
  ['t', 'A colleague “fixes” a wrong order of output with Thread.sleep(100). What do you say?', 'The sleep creates no order, it only makes the wrong one less probable. If the machine is under load, the garbage collector runs or the other thread waits for a lock, 100 milliseconds are not enough, and the error returns, now rarer and harder to reproduce. In addition, every run becomes slower, even when the other thread was ready after one millisecond.\nI would use a tool that expresses the dependency: join if the other thread should have ended, CountDownLatch for an event, a Future for a result, or a BlockingQueue for passing data. These wait exactly as long as needed, and they guarantee that the data written is visible.'],
  ['t', 'Why should a Spring controller or service have no changeable instance fields?', 'Spring beans are singletons by default: one instance serves all requests. Each request runs in its own thread, so many threads execute methods of the same object in parallel. Local variables and parameters lie on the stack of each thread and are safe. An instance field such as currentUser or total exists only once; request B overwrites what request A has just stored, and A may then see the data of B.\nThis is not only a wrong number but possibly a privacy incident. The class should contain only final references to other stateless beans. Data of a request travels as parameters, or, where necessary, in request-scoped beans or a carefully cleaned ThreadLocal.'],
  ['t', 'When does a Java process end, and why does a program sometimes “hang” after main?', 'The JVM ends when no non-daemon thread is alive any more, when somebody calls System.exit, or when it is killed from outside. main is just the first non-daemon thread. If main returns while another non-daemon thread is still running or waiting, the process goes on.\nThe usual reason for hanging is an executor that was never shut down: its worker threads wait for new tasks for ever. Others are timers and forgotten polling loops. A thread dump with jstack or jcmd shows which threads are still alive; their names lead to the culprit. Remedies are close or shutdown on the executor, or daemon threads for pure helpers whose work may be cut off.'],
  ['c', 'Parallel maximum', 'Write `class ParMax` with `static int max(int[] data, int threads) throws InterruptedException`: splits the array (length ≥ 1) into parts, finds the maximum of each part in its own thread and combines the results after joining. It must work when there are more threads than elements, and for negative numbers.', `class ParMax {
    static int max(int[] data, int threads) throws InterruptedException {
        return 0;
    }
}`,
  `checkEq(9, ParMax.max(new int[]{3, 9, 2, 7}, 2), "two threads");
checkEq(-1, ParMax.max(new int[]{-5, -1, -9}, 2), "negative numbers");
checkEq(4, ParMax.max(new int[]{4}, 8), "more threads than elements");
int[] a = new int[100_001]; for (int i = 0; i < a.length; i++) a[i] = i; a[99_999] = 7_000_000;
checkEq(7_000_000, ParMax.max(a, 4), "maximum in the last part");
checkEq(100, ParMax.max(new int[]{100, 1, 2, 3, 4, 5, 6}, 3), "maximum in the first part");`,
  `class ParMax {
    static int max(int[] data, int threads) throws InterruptedException {
        int[] best = new int[threads];
        java.util.Arrays.fill(best, Integer.MIN_VALUE);
        Thread[] ts = new Thread[threads];
        int size = (data.length + threads - 1) / threads;
        for (int p = 0; p < threads; p++) {
            int part = p;
            ts[p] = new Thread(() -> {
                int m = Integer.MIN_VALUE;
                for (int i = part * size; i < Math.min(data.length, (part + 1) * size); i++) m = Math.max(m, data[i]);
                best[part] = m;
            });
            ts[p].start();
        }
        int result = Integer.MIN_VALUE;
        for (int p = 0; p < threads; p++) { ts[p].join(); result = Math.max(result, best[p]); }
        return result;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Run all, collect errors', 'Write `class RunAll` with `static java.util.List<String> run(java.util.List<Runnable> tasks) throws InterruptedException`: runs every task in its own thread (all started before waiting for any), waits for all, and returns the messages of the uncaught exceptions in the order of the tasks. Nothing may be printed to System.err.', `class RunAll {
    static java.util.List<String> run(java.util.List<Runnable> tasks) throws InterruptedException {
        for (Runnable r : tasks) r.run();
        return java.util.List.of();
    }
}`,
  `var ids = java.util.concurrent.ConcurrentHashMap.<Long>newKeySet();
var both = new java.util.concurrent.CountDownLatch(2);
Runnable meet = () -> { ids.add(Thread.currentThread().threadId()); both.countDown();
  try { if (!both.await(5, java.util.concurrent.TimeUnit.SECONDS)) throw new IllegalStateException("not parallel"); } catch (InterruptedException e) { throw new IllegalStateException("interrupted"); } };
checkEq(List.of(), RunAll.run(List.of(meet, meet)), "both tasks run at the same time");
checkEq(2, ids.size(), "a thread of its own for each task");
check(!ids.contains(Thread.currentThread().threadId()), "not in the calling thread");
checkEq(List.of("a", "c"), RunAll.run(List.of(() -> { try { Thread.sleep(50); } catch (InterruptedException e) { } throw new RuntimeException("a"); }, () -> { }, () -> { throw new IllegalStateException("c"); })), "messages in task order");
checkEq(List.of(), RunAll.run(List.of()), "no tasks");`,
  `class RunAll {
    static java.util.List<String> run(java.util.List<Runnable> tasks) throws InterruptedException {
        String[] errors = new String[tasks.size()];
        java.util.List<Thread> threads = new java.util.ArrayList<>();
        for (int i = 0; i < errors.length; i++) {
            int n = i;
            Thread t = new Thread(tasks.get(i));
            t.setUncaughtExceptionHandler((th, e) -> errors[n] = e.getMessage());
            threads.add(t);
            t.start();
        }
        for (Thread t : threads) t.join();
        java.util.List<String> result = new java.util.ArrayList<>();
        for (String e : errors) if (e != null) result.add(e);
        return result;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Word count without sharing', 'Write `class WordCount` with `static java.util.Map<String, Integer> count(java.util.List<String> texts) throws InterruptedException`: one thread per text counts the words (separated by whitespace, lower case) in a **local** map; after joining, the caller merges them into a sorted `TreeMap`. Blank texts contribute nothing.', `class WordCount {
    static java.util.Map<String, Integer> count(java.util.List<String> texts) throws InterruptedException {
        java.util.Map<String, Integer> shared = new java.util.HashMap<>();
        for (String t : texts) new Thread(() -> { for (String w : t.split(" ")) shared.merge(w, 1, Integer::sum); }).start();
        return shared;
    }
}`,
  `checkEq("{a=2, b=1}", WordCount.count(List.of("a b", "A")).toString(), "merged, lower case, sorted");
checkEq("{}", WordCount.count(List.of("", "   ")).toString(), "blank texts");
checkEq("{x=1, y=1}", WordCount.count(List.of("  x \\t y ")).toString(), "any whitespace");
List<String> many = new ArrayList<>(); for (int i = 0; i < 40; i++) many.add("k".concat(" k".repeat(499)));
checkEq("{k=20000}", WordCount.count(many).toString(), "no lost updates");`,
  `class WordCount {
    static java.util.Map<String, Integer> count(java.util.List<String> texts) throws InterruptedException {
        java.util.List<java.util.Map<String, Integer>> parts = new java.util.ArrayList<>();
        java.util.List<Thread> threads = new java.util.ArrayList<>();
        for (String text : texts) {
            java.util.Map<String, Integer> local = new java.util.HashMap<>();   // only this thread writes to it
            parts.add(local);
            Thread t = new Thread(() -> {
                for (String w : text.strip().split("\\\\s+")) if (!w.isEmpty()) local.merge(w.toLowerCase(), 1, Integer::sum);
            });
            threads.add(t);
            t.start();
        }
        for (Thread t : threads) t.join();
        java.util.Map<String, Integer> total = new java.util.TreeMap<>();
        for (var p : parts) p.forEach((w, n) -> total.merge(w, n, Integer::sum));
        return total;
    }
}`, { local: 'it needs real threads' }],
],
'thread-control': [
  ['m', 'What happens to the locks of a thread in `Thread.sleep(1000)`?', ['They are kept', 'They are all released', 'Only the last one is released', 'sleep is not allowed while holding a lock'], 0, 'This is the key difference from wait(), which releases its monitor.'],
  ['m', 'Which thread sleeps after `other.sleep(500)`?', ['other', 'The calling thread', 'Both', 'None, it does not compile'], 1, 'sleep is static and always concerns the current thread; javac accepts the misleading syntax.'],
  ['m', 'What does `t.join()` do?', ['The caller waits until t has ended', 'It merges two threads into one', 'It starts t', 't waits for the caller'], 0, 'It also makes everything t wrote visible to the caller.'],
  ['m', 'What does `t.interrupt()` do if `t` is executing a calculation?', ['It ends t', 'It throws an exception in t', 'It suspends t', 'It sets the interrupt flag of t'], 3, 'A calculation must check the flag itself.'],
  ['m', 'What is the difference between `isInterrupted()` and `Thread.interrupted()`?', ['Only interrupted() clears the flag, and it concerns the current thread', 'They are the same', 'isInterrupted() clears the flag', 'interrupted() sets the flag'], 0, 'The static method reads and resets; the instance method only reads.'],
  ['m', 'What is the interrupt flag after `sleep` has thrown `InterruptedException`?', ['true', 'false', 'undefined', 'It depends on the JVM'], 1, 'It is cleared before the exception is thrown; restore it if you cannot rethrow.'],
  ['m', 'What is the best reaction to `InterruptedException` in a library method?', ['Log and continue', 'An empty catch block', 'Declare `throws InterruptedException` and let it pass', 'System.exit(1)'], 2, 'The caller decides what stopping means.'],
  ['m', 'Which wait does **not** react to an interrupt?', ['Thread.sleep', 'BlockingQueue.take', 'Thread.join', 'Waiting to enter `synchronized`'], 3, 'Use ReentrantLock.lockInterruptibly if you need that.'],
  ['m', 'What became of `Thread.stop()`?', ['Deprecated since 1.2, throws since 20, removed in 26', 'It is the recommended way since 21', 'It now calls interrupt()', 'It works only for virtual threads'], 0, 'Stopping at any point leaves shared data half changed.'],
  ['m', 'Why was `stop()` dangerous?', ['It was slow', 'It released locks in the middle of a change and left inconsistent data', 'It ended the JVM', 'It leaked memory'], 1, 'Other threads then saw, for example, only half of a transfer.'],
  ['m', 'What happens to a daemon thread when the last non-daemon thread ends?', ['It becomes a normal thread', 'Its finally blocks run, then it ends', 'It is cut off without finally', 'The JVM waits for it'], 2, 'So daemons must not do work that matters, such as writing files.'],
  ['m', 'When can you call `setDaemon(true)`?', ['At any time', 'Only within run()', 'Only after start()', 'Only before start()'], 3, 'Afterwards it throws IllegalThreadStateException.'],
  ['m', 'What does `t.join(1000)` tell you about the result?', ['Nothing: check t.isAlive() afterwards', 'It returns false on timeout', 'It throws TimeoutException', 'It interrupts t after a second'], 0, 'Only join(Duration), since Java 19, returns a boolean.'],
  ['m', 'What does a thread priority of 10 guarantee?', ['It runs before all others', 'Nothing', 'Twice the CPU time', 'No context switches'], 1, 'It is a hint to the operating system, and Linux ignores it by default.'],
  ['m', 'Why is a `volatile boolean running` often not enough to stop a worker?', ['volatile is not visible to other threads', 'boolean is not atomic', 'It does not wake a thread blocked in take() or sleep()', 'It needs synchronized'], 2, 'An interrupt does both: it sets a flag and ends interruptible waits.'],
  ['m', 'What does `ExecutorService.shutdownNow()` do to running tasks?', ['It kills them', 'It waits for them', 'Nothing', 'It interrupts them'], 3, 'Tasks that ignore interrupts go on running.'],
  ['m', 'A platform thread hangs in a read of a classic socket. How can another thread end this?', ['By closing the socket', 'By t.interrupt()', 'By t.setDaemon(true)', 'By t.join()'], 0, 'The read then throws a SocketException. A read timeout is the better prevention.'],
  ['m', 'You call `Thread.currentThread().interrupt()` in a catch block and continue a `while (true)` loop with `sleep`. What happens?', ['The loop ends', 'sleep throws at once each time: the loop spins at full speed', 'sleep works normally', 'The JVM ends the thread'], 1, 'Restoring and leaving belong together.'],
  ['m', 'Where must `Object.wait()` be called?', ['Anywhere', 'Only in a daemon thread', 'Inside synchronized on the same object', 'Only in main'], 2, 'Otherwise: IllegalMonitorStateException: current thread is not owner.'],
  ['m', 'Which order lets two threads work in parallel?', ['a.start(); a.join(); b.start(); b.join();', 'a.run(); b.run();', 'a.join(); b.join(); a.start(); b.start();', 'a.start(); b.start(); a.join(); b.join();'], 3, 'Start all, then wait for all. join before start returns at once.'],
  ['o', `Thread.currentThread().interrupt();
System.out.print(Thread.interrupted() + " ");
System.out.println(Thread.interrupted());`, ['true true', 'true false', 'false false', 'false true'], 1, 'The static method clears the flag while reading it.'],
  ['o', `Thread t = Thread.currentThread();
t.interrupt();
System.out.print(t.isInterrupted() + " ");
System.out.println(t.isInterrupted());`, ['true false', 'false false', 'true true', 'false true'], 2, 'isInterrupted only reads.'],
  ['o', `Thread.currentThread().interrupt();
try {
    Thread.sleep(10);
    System.out.println("slept");
} catch (InterruptedException e) {
    System.out.println("caught " + Thread.currentThread().isInterrupted());
}`, ['slept', 'caught true', 'slept, then caught false', 'caught false'], 3, 'sleep throws at once because the flag is set, and clears it.'],
  ['o', `Thread t = new Thread(() -> {
    try { Thread.sleep(30_000); System.out.print("done "); }
    catch (InterruptedException e) { System.out.print("stopped "); }
    finally { System.out.print("cleanup "); }
});
t.start();
t.interrupt();
t.join();
System.out.println(t.isAlive());`, ['stopped cleanup false', 'done cleanup false', 'stopped false', 'cleanup true'], 0, 'Whether the interrupt arrives before or during sleep, the result is the same.'],
  ['o', `Thread t = new Thread(() -> System.out.print("T "));
t.join();
System.out.print("main ");
t.start();
t.join();
System.out.println("end");`, ['T main end', 'main T end', 'main end', 'It hangs for ever'], 1, 'join on a thread that was never started returns immediately.'],
  ['o', `Thread t = new Thread(() -> { try { Thread.sleep(20_000); } catch (InterruptedException e) { } });
t.start();
try { t.setDaemon(true); System.out.print("ok "); }
catch (IllegalThreadStateException e) { System.out.print("too late "); }
t.interrupt();
t.join();
System.out.println(t.isDaemon());`, ['ok true', 'ok false', 'too late false', 'too late true'], 2, 'The property can be set only before start(); the attempt changes nothing.'],
  ['o', `Thread v = Thread.ofVirtual().unstarted(() -> { });
try { v.setDaemon(false); System.out.println("ok"); }
catch (IllegalArgumentException e) { System.out.println("always daemon"); }`, ['ok', 'Compile error', 'always daemon', 'null'], 2, 'Virtual threads are daemons, and this cannot be changed.'],
  ['o', `Thread t = new Thread(() -> {
    int n = 0;
    while (!Thread.currentThread().isInterrupted()) n = 1;
    System.out.print("loop left ");
    try { Thread.sleep(5_000); System.out.println("slept"); }
    catch (InterruptedException e) { System.out.println("no sleep"); }
});
t.start();
t.interrupt();
t.join();`, ['loop left slept', 'slept', 'loop left', 'loop left no sleep'], 3, 'isInterrupted left the flag set, so sleep throws at once.'],
  ['o', `Object lock = new Object();
try { lock.notify(); System.out.println("ok"); }
catch (IllegalMonitorStateException e) { System.out.println(e.getMessage()); }`, ['current thread is not owner', 'ok', 'null', 'Compile error'], 0, 'wait and notify require the monitor of this object.'],
  ['o', `Thread t = new Thread(() -> {
    try { Thread.sleep(20_000); } catch (InterruptedException e) { }
});
t.start();
boolean first = t.join(Duration.ofMillis(50));
t.interrupt();
boolean second = t.join(Duration.ofSeconds(5));
System.out.println(first + " " + second);`, ['true true', 'false true', 'false false', 'true false'], 1, 'join(Duration) says whether the thread has ended.'],
  ['o', `Thread t = new Thread(() -> { });
t.start();
t.join();
t.interrupt();
System.out.println(t.getState() + " " + t.isAlive());`, ['RUNNABLE true', 'TERMINATED true', 'TERMINATED false', 'NEW false'], 2, 'An interrupt of an ended thread has no effect on its state.'],
  ['o', `int[] rounds = {0};
Thread t = new Thread(() -> {
    try {
        while (true) { rounds[0]++; Thread.sleep(60_000); }
    } catch (InterruptedException e) { System.out.print("out "); }
});
t.start();
while (t.getState() != Thread.State.TIMED_WAITING) Thread.onSpinWait();
t.interrupt();
t.join();
System.out.println(rounds[0]);`, ['out 0', 'out 2', '1', 'out 1'], 3, 'The try lies outside the loop, so the interrupt ends the loop in its first round.'],
  ['t', 'How do you stop a thread in Java, and why is there no safe stop method?', 'A thread can be ended safely only where its data is consistent, and only its own code knows this place. Thread.stop threw an error at an arbitrary statement and released the locks, so that others saw half-finished changes. It was deprecated early, has thrown UnsupportedOperationException since Java 20 and was removed in Java 26.\nThe right way is cooperative: the caller calls interrupt, which sets a flag and ends interruptible waits with InterruptedException. The worker checks the flag in its loop, lets the exception lead out of the loop, and cleans up in finally. The caller then waits with join and a limit. Executors offer the same as shutdownNow and future.cancel(true).'],
  ['t', 'Explain the interrupt flag and the three methods around it.', 'Each thread has one boolean. interrupt, called on a thread object, sets it, and if this thread is just waiting in sleep, wait, join or a similar method, the wait ends with InterruptedException. isInterrupted, also on a thread object, reads the flag without changing it. The static Thread.interrupted reads the flag of the current thread and clears it.\nImportant is that throwing InterruptedException clears the flag as well. After a catch, nothing reminds of the request. Code that cannot rethrow the exception must therefore call Thread.currentThread().interrupt(), so that the code further up, for example a thread pool or an outer loop, learns of it.'],
  ['t', 'What is wrong with `catch (InterruptedException e) { }` and what do you write instead?', 'The exception is the request to stop. When it was thrown, the flag was cleared, so an empty block destroys the only trace. A loop around it simply goes on, the thread cannot be stopped, shutdownNow has no effect, and on deployment the process is killed hard after the time limit.\nInstead there are three possibilities. A method that may do so declares throws InterruptedException. In a Runnable, I restore the flag with Thread.currentThread().interrupt() and leave the method. In a thread that I control myself and where the interrupt means “end”, I leave the loop, best by placing the try block around it. Logging alone is not handling.'],
  ['t', 'Compare Thread.sleep, Object.wait and Thread.yield.', 'sleep is static in Thread, pauses the current thread for at least the given time, and keeps all locks. wait is an instance method of Object, requires the monitor of this object, releases it while waiting, and ends with notify, a timeout, an interrupt or spuriously; it then has to obtain the monitor again. So sleep waits for time, wait for a condition.\nyield is a mere hint to the scheduler that others may run. The thread stays RUNNABLE, keeps its locks, and it is possible that nothing happens at all. sleep and wait throw InterruptedException; yield does not. In modern application code one seldom needs any of them, as BlockingQueue, CountDownLatch and ScheduledExecutorService cover the cases.'],
  ['t', 'What are daemon threads and when are they dangerous?', 'A daemon thread does not keep the JVM alive. As soon as the last non-daemon thread has ended, the JVM exits, and all daemons stop in the middle of whatever they do. finally blocks and try-with-resources are no longer executed, buffers are not written.\nThey are suitable for helpers whose loss does not matter, like a cache cleaner. They are dangerous for anything that writes data or holds external resources: a file may be cut off, a message lost. Virtual threads are always daemons, so a program must wait for them, for instance by closing the executor. For an orderly end, use a shutdown hook that interrupts and joins the workers with a time limit.'],
  ['t', 'Which blocking operations ignore an interrupt and how do you get around that?', 'Entering a synchronized block and ReentrantLock.lock wait on regardless. The way out is lockInterruptibly or tryLock with a timeout. A classic socket read in a platform thread also does not react; here one closes the socket from another thread, and the read ends with an exception, or one sets a read timeout from the beginning.\nNIO channels react by closing the channel, and virtual threads do likewise with sockets. With JDBC it depends on the driver; a query timeout or Statement.cancel is more reliable. The general lesson is that each blocking call in a worker needs a known exit, either an interrupt, a timeout or closing the resource, and that one should check this with a test.'],
  ['t', 'Describe an orderly shutdown of a service with worker threads.', 'First, the service stops accepting new work: readiness goes to false, the queue is closed. Then the running work gets a time limit to finish, with awaitTermination or join with a duration. Whatever still runs afterwards is interrupted, and after a second, shorter limit the remaining threads are logged with name and stack, since they point to code that ignores interrupts.\nOnly then are shared resources closed, such as database pools, since the workers still needed them. All limits together must be shorter than the grace period of the platform, 30 seconds by default in Kubernetes, because SIGKILL follows. Spring Boot does this for web requests, while my own executors need a close or a destroy method.'],
  ['t', 'Why is join preferable to sleep, and what does join guarantee for data?', 'sleep waits for a guessed time. If the other thread needs longer, the program reads unfinished data; if it was faster, time is wasted. join waits exactly until the thread has ended, however long this takes, and with a limit one can react to a hang.\nIn addition, join has a guarantee in the Java Memory Model: everything that the ended thread has written happens before the return of join. The caller therefore sees all results without volatile or locks. With sleep there is no such guarantee; in theory the caller could read stale values even after an hour. For a result or an exception, however, a Future is more convenient than a thread with join.'],
  ['t', 'What do you think of thread priorities?', 'They are only a hint to the scheduler of the operating system. Linux ignores Java priorities by default, Windows maps the ten steps to fewer, and virtual threads always have priority five. A program whose correctness depends on them works on one machine and fails on another. High priorities can also starve other threads.\nIf certain work is more urgent, I express this in the design: a separate pool with its own size, a PriorityBlockingQueue in front of the workers, or separate services. Then the order is decided in my code, testable and the same on every platform. Thread.yield belongs in the same category, a hint without any guarantee.'],
  ['t', 'How do you test that a worker can be stopped?', 'I start the worker in the test and bring it into the interesting state, for example waiting in an empty queue, which I recognise by a latch or by polling its state, not by a sleep. Then I call interrupt and assert that join with a duration of one or two seconds returns true. A second test does the same while the worker processes an element.\nI also check the clean-up: the resource is closed, no element is half processed, and elements not yet handled remain in the queue. Such a test finds empty catch blocks at once, since the thread then goes on. A timeout on the test itself prevents it from blocking the build when it fails.'],
  ['c', 'A stoppable ticker', 'Write `class Ticker` with `Ticker(Runnable tick, long periodMs)`, `void start()` (runs tick repeatedly in its own thread, pausing periodMs between runs) and `boolean stop(long timeoutMs) throws InterruptedException`: asks the thread to end, waits for at most timeoutMs and returns whether it has ended. It must end at once even during a long pause.', `class Ticker {
    private final Runnable tick; private final long periodMs; private Thread thread;
    Ticker(Runnable tick, long periodMs) { this.tick = tick; this.periodMs = periodMs; }
    void start() {
        thread = new Thread(() -> { while (true) { tick.run(); try { Thread.sleep(periodMs); } catch (InterruptedException e) { } } });
        thread.setDaemon(true);
        thread.start();
    }
    boolean stop(long timeoutMs) throws InterruptedException { thread.interrupt(); thread.join(timeoutMs); return !thread.isAlive(); }
}`,
  `var n = new java.util.concurrent.atomic.AtomicInteger();
var three = new java.util.concurrent.CountDownLatch(3);
Ticker t = new Ticker(() -> { n.incrementAndGet(); three.countDown(); }, 5);
t.start();
check(three.await(5, java.util.concurrent.TimeUnit.SECONDS), "ticks repeatedly");
check(t.stop(2000), "stops while ticking");
int after = n.get(); Thread.sleep(60);
checkEq(after, n.get(), "no tick after stop");
var once = new java.util.concurrent.CountDownLatch(1);
Ticker slow = new Ticker(once::countDown, 60_000);
slow.start(); once.await();
check(slow.stop(2000), "a long pause ends at once");`,
  `class Ticker {
    private final Runnable tick; private final long periodMs; private Thread thread;
    Ticker(Runnable tick, long periodMs) { this.tick = tick; this.periodMs = periodMs; }
    void start() {
        thread = new Thread(() -> {
            try {
                while (!Thread.currentThread().isInterrupted()) { tick.run(); Thread.sleep(periodMs); }
            } catch (InterruptedException e) { /* asked to stop: leave the loop */ }
        }, "ticker");
        thread.start();
    }
    boolean stop(long timeoutMs) throws InterruptedException {
        thread.interrupt();
        thread.join(timeoutMs);
        return !thread.isAlive();
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Sleep without losing the interrupt', 'Write `class Pause` with `static boolean pause(long ms)`: sleeps, returns true if the whole time passed, and false if the thread was interrupted, in which case the interrupt flag must be set again on return. No checked exception.', `class Pause {
    static boolean pause(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { }
        return true;
    }
}`,
  `check(Pause.pause(1), "normal pause");
check(!Thread.currentThread().isInterrupted(), "no flag after a normal pause");
Thread.currentThread().interrupt();
long t0 = System.nanoTime();
check(!Pause.pause(5000), "reports the interruption");
check(System.nanoTime() - t0 < 2_000_000_000L, "returns at once");
check(Thread.interrupted(), "flag restored");`,
  `class Pause {
    static boolean pause(long ms) {
        try {
            Thread.sleep(ms);
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Cancellable prime count', 'Write `class Primes` with `static int count(int limit) throws InterruptedException`: counts the primes ≤ limit by trial division, but checks regularly whether the current thread has been interrupted and then throws `InterruptedException` (with the flag cleared, like `sleep`).', `class Primes {
    static int count(int limit) throws InterruptedException {
        int n = 0;
        for (int i = 2; i <= Math.min(limit, 1000); i++) { boolean p = true; for (int d = 2; d * d <= i; d++) if (i % d == 0) p = false; if (p) n++; }
        return n;
    }
}`,
  `checkEq(4, Primes.count(10), "2, 3, 5, 7");
checkEq(0, Primes.count(1), "none");
checkEq(1229, Primes.count(10_000), "below 10000");
String[] how = {"finished"};
Thread t = new Thread(() -> { try { Primes.count(Integer.MAX_VALUE - 1); } catch (InterruptedException e) { how[0] = "interrupted " + Thread.currentThread().isInterrupted(); } });
t.setDaemon(true); t.start(); Thread.sleep(30); t.interrupt(); t.join(3000);
check(!t.isAlive(), "ends soon after the interrupt");
checkEq("interrupted false", how[0], "throws, flag cleared");`,
  `class Primes {
    static int count(int limit) throws InterruptedException {
        int n = 0;
        for (int i = 2; i <= limit; i++) {
            if ((i & 255) == 0 && Thread.interrupted()) throw new InterruptedException("cancelled at " + i);
            if (isPrime(i)) n++;
        }
        return n;
    }
    private static boolean isPrime(int i) {
        for (int d = 2; (long) d * d <= i; d++) if (i % d == 0) return false;
        return true;
    }
}`, { local: 'it needs real threads' }],
],
'synchronized': [
  ['m', 'Which object does a synchronized instance method lock?', ['The object on which it was called (this)', 'The Class object', 'The first parameter', 'A hidden object per method'], 0, 'synchronized void m() equals synchronized (this) around the body.'],
  ['m', 'Which object does a `static synchronized` method lock?', ['this', 'The Class object of the declaring class', 'All instances of the class', 'Nothing'], 1, 'There is one Class object per class and class loader.'],
  ['m', 'Thread 1 executes `a.deposit()` (synchronized). Can thread 2 call `a.toString()`, which is not synchronized, meanwhile?', ['No, a is locked', 'Only if it reads no fields', 'Yes, it asks for no lock', 'Only in the same class'], 2, 'A lock excludes only code that takes the same lock.'],
  ['m', 'Two threads call the same synchronized method on two different objects. What happens?', ['One waits', 'Deadlock', 'IllegalMonitorStateException', 'Both run at the same time'], 3, 'Different objects have different monitors.'],
  ['m', 'What does “reentrant” mean?', ['A thread that owns the lock may take it again', 'Two threads may hold the lock', 'The lock is released on exceptions', 'The thread re-enters after an interrupt'], 0, 'The JVM counts the entries and frees the lock at zero.'],
  ['m', 'What happens to the monitor if an exception leaves a synchronized block?', ['It stays locked for ever', 'It is released', 'It is passed to main', 'The JVM stops'], 1, 'The compiler generates a monitorexit for the exception path as well.'],
  ['m', 'What does `synchronized` provide besides mutual exclusion?', ['Fair order of threads', 'Protection from deadlock', 'Visibility of changes for the next owner of the same monitor', 'Faster access'], 2, 'Releasing happens-before the next acquiring of the same lock.'],
  ['m', 'Why is `synchronized (count) { count++; }` with an `Integer count` wrong?', ['Integer has no monitor', 'It does not compile', 'count++ is not allowed in synchronized', 'count++ assigns a new object, so the lock changes'], 3, 'The next thread locks another Integer and gets in.'],
  ['m', 'What is the recommended lock object?', ['private final Object lock = new Object()', 'A string literal', 'A public static field', 'The thread itself'], 0, 'Nobody outside can take it, and final prevents an exchange.'],
  ['m', 'Why is `synchronized (new Object()) { … }` useless?', ['Object has no monitor', 'Each thread locks its own object', 'It is too slow', 'It causes a deadlock'], 1, 'Protection requires that everybody uses the same object.'],
  ['m', 'A static counter is changed in a synchronized **instance** method. What is the problem?', ['None', 'It does not compile', 'Two instances have two locks but one counter', 'Static fields cannot be locked'], 2, 'Use a static synchronized method, a static lock or an AtomicInteger.'],
  ['m', 'Which thread state has a thread waiting for a monitor?', ['WAITING', 'TIMED_WAITING', 'RUNNABLE', 'BLOCKED'], 3, 'BLOCKED is reserved for entering synchronized.'],
  ['m', '`list` is a `Collections.synchronizedList`. Is `if (!list.contains(x)) list.add(x);` safe?', ['No, another thread may act between the two calls', 'Yes, both methods are synchronized', 'Yes, if x is immutable', 'Only with Vector'], 0, 'Each call is atomic, but not the pair; wrap both in synchronized (list).'],
  ['m', 'What should you not do inside a synchronized block?', ['Change several fields', 'Call a remote service', 'Return a value', 'Throw an exception'], 1, 'All others wait during the I/O; the throughput collapses.'],
  ['m', 'A subclass overrides a synchronized method without the keyword. What holds?', ['It is synchronized as well', 'It does not compile', 'The overriding method is not synchronized', 'The superclass loses the keyword'], 2, 'synchronized is no part of the signature and is not inherited by overriding methods.'],
  ['m', 'What changed for virtual threads in JDK 24 (JEP 491)?', ['They cannot use synchronized any more', 'synchronized became fair', 'They got priorities', 'They no longer pin their carrier when blocking inside synchronized'], 3, 'Until Java 23, ReentrantLock was recommended around blocking I/O.'],
  ['m', 'Your service runs in three instances. Does `synchronized` prevent double withdrawals?', ['No, it works within one JVM only', 'Yes', 'Yes, if the method is static', 'Only with the same Java version'], 0, 'Use a database transaction, a conditional UPDATE or a version column.'],
  ['m', 'What must the getter look like if a setter is synchronized?', ['It needs no protection', 'It must use the same lock', 'It must be static', 'It must be final'], 1, 'Otherwise it can read stale values, or half a long.'],
  ['m', 'Which is the better choice for a counter with many writing threads?', ['synchronized (this)', 'volatile int with ++', '`LongAdder`', 'Integer with synchronized'], 2, 'It spreads the writes over several cells; volatile does not make ++ atomic.'],
  ['m', 'What does `Thread.holdsLock(x)` say?', ['Whether any thread holds x', 'Whether x can be locked', 'How many threads wait', 'Whether the current thread owns the monitor of x'], 3, 'Useful in assertions: assert Thread.holdsLock(lock).'],
  ['o', `Object lock = new Object();
System.out.print(Thread.holdsLock(lock) + " ");
synchronized (lock) { System.out.print(Thread.holdsLock(lock) + " "); }
System.out.println(Thread.holdsLock(lock));`, ['false false false', 'true true true', 'false true false', 'false true true'], 2, 'The monitor belongs to the thread only within the block.'],
  ['o', `class C {
    synchronized void a() { System.out.print("a "); b(); }
    synchronized void b() { System.out.print("b "); }
}
public class Main {
    public static void main(String[] args) {
        new C().a();
        System.out.println("end");
    }
}`, ['a, then deadlock', 'a end', 'IllegalMonitorStateException', 'a b end'], 3, 'The same thread may enter the same monitor again.'],
  ['o', `int[] n = {0};
Object lock = new Object();
Runnable r = () -> { for (int i = 0; i < 50_000; i++) synchronized (lock) { n[0]++; } };
Thread a = new Thread(r), b = new Thread(r);
a.start(); b.start(); a.join(); b.join();
System.out.println(n[0]);`, ['100000', 'Less than 100000', '50000', 'Not determined'], 0, 'Both threads use the same lock, so each increment is atomic.'],
  ['o', `Object lock = new Object();
try {
    synchronized (lock) { System.out.print("in "); throw new RuntimeException(); }
} catch (RuntimeException e) { System.out.print(Thread.holdsLock(lock) + " "); }
synchronized (lock) { System.out.println("again"); }`, ['in true again', 'in false again', 'in true, then deadlock', 'in again'], 1, 'The exception releases the monitor on its way out.'],
  ['o', `class P { synchronized void m() { } }
class Q extends P { @Override void m() { } }
public class Main {
    public static void main(String[] args) throws Exception {
        int s = java.lang.reflect.Modifier.SYNCHRONIZED;
        System.out.print(((P.class.getDeclaredMethod("m").getModifiers() & s) != 0) + " ");
        System.out.println((Q.class.getDeclaredMethod("m").getModifiers() & s) != 0);
    }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'The overriding method does not inherit synchronized.'],
  ['o', `Integer a = 127, b = 127, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d));   // same lock object?`, ['true true', 'false false', 'false true', 'true false'], 3, 'Small values come from a cache; large equal ids would be two different locks.'],
  ['o', `class S {
    static synchronized void s() { System.out.print(Thread.holdsLock(S.class) + " "); }
    synchronized void i() { System.out.print(Thread.holdsLock(this) + " " + Thread.holdsLock(S.class)); }
}
public class Main {
    public static void main(String[] args) {
        S.s();
        new S().i();
        System.out.println();
    }
}`, ['true true false', 'true true true', 'false true false', 'true false true'], 0, 'Static: the Class object. Instance: this, and not the class.'],
  ['o', `Object lock = new Object();
StringBuffer out = new StringBuffer();
Thread t;
synchronized (lock) {
    t = new Thread(() -> { synchronized (lock) { out.append("T"); } });
    t.start();
    Thread.sleep(50);
    out.append("M");
}
t.join();
System.out.println(out);`, ['TM', 'MT', 'M', 'T'], 1, 'T can enter only after main has left the block.'],
  ['o', `Object lock = new Object();
Thread t;
synchronized (lock) {
    t = new Thread(() -> { synchronized (lock) { } });
    t.start();
    while (t.getState() == Thread.State.RUNNABLE) Thread.onSpinWait();
    System.out.print(t.getState() + " ");
}
t.join();
System.out.println(t.getState());`, ['WAITING TERMINATED', 'RUNNABLE TERMINATED', 'BLOCKED TERMINATED', 'BLOCKED RUNNABLE'], 2, 'Waiting for a monitor is BLOCKED.'],
  ['o', `Object x = null;
try { synchronized (x) { System.out.println("in"); } }
catch (NullPointerException e) { System.out.println("NPE"); }`, ['in', 'Compile error', 'null', 'NPE'], 3, 'There is no object and hence no monitor.'],
  ['o', `List<Integer> list = Collections.synchronizedList(new ArrayList<>());
Runnable r = () -> { for (int i = 0; i < 1000; i++) synchronized (list) { if (!list.contains(i)) list.add(i); } };
Thread a = new Thread(r), b = new Thread(r);
a.start(); b.start(); a.join(); b.join();
System.out.println(list.size());`, ['1000', '2000', 'Between 1000 and 2000', '0'], 0, 'The external lock on the list makes contains + add one step.'],
  ['o', `Object lock = new Object();
int depth = 0;
synchronized (lock) { depth++;
    synchronized (lock) { depth++; }
    System.out.print(depth + " " + Thread.holdsLock(lock) + " ");
}
System.out.println(Thread.holdsLock(lock));`, ['2 false false', '2 true false', '1 true false', '2 true true'], 1, 'Leaving the inner block lowers the counter to 1; the lock is still held.'],
  ['t', 'Explain what happens with `synchronized` on the level of the JVM.', 'Each object can be associated with a monitor that has an owner, an entry counter and a set of waiting threads. For a synchronized block the compiler emits monitorenter before and monitorexit after the code, plus a second monitorexit in an exception handler, so the lock is always released. A synchronized method carries the flag ACC_SYNCHRONIZED, and the JVM does the same implicitly.\nWithout competition an atomic change in the object header is sufficient, some ten nanoseconds. When threads compete, the JVM uses a full monitor and parks the waiting threads, which costs microseconds. In addition, releasing and obtaining establish a happens-before relation, so the new owner sees all earlier changes.'],
  ['t', 'Object lock or class lock: what is the difference, and when do you need which?', 'A synchronized instance method locks the object on which it is called. Threads on different objects do not hinder each other, which fits data in instance fields. A static synchronized method locks the Class object, of which there is exactly one, and so fits static data shared by all instances.\nThe two locks are independent. One thread can be in a static and another in an instance synchronized method at the same time. If both access the same static field, it is unprotected despite two keywords. The rule is therefore to choose the lock by the data: one lock per set of related data, used by all accesses. A private static final lock object makes this clearer than the Class object, which is publicly accessible.'],
  ['t', 'What is reentrancy and what would happen without it?', 'Reentrant means that a thread which already owns a monitor may enter it again. The JVM notes the owner and counts the entries; the lock is released when the counter reaches zero. The monitor is thus bound to the thread, not to the call.\nWithout reentrancy, a synchronized method that calls another synchronized method of the same object would wait for itself for ever. Recursion and the call of super.method in a synchronized override would be impossible too. It does not help with other threads, however: if the owner starts a helper thread that needs the same lock and waits for it inside the block, this is a deadlock.'],
  ['t', 'Why do reading methods need the lock as well?', 'First because of visibility. Without synchronization the memory model does not guarantee that a thread ever sees the latest value that another has written; it can work with a value in a register or a cache. Only obtaining the same monitor that the writer released ensures it.\nSecondly because of consistency. If the writer changes two fields one after the other, a reader without a lock can see the first one new and the second one old, for instance a moved amount that is missing in both accounts. With long and double, even half of a value is theoretically possible. If readers are much more frequent than writers, there are alternatives: volatile references to immutable objects, or ReadWriteLock.'],
  ['t', 'Which objects are unsuitable as locks, and why?', 'String literals are unsuitable because equal literals are the same object in the whole JVM: foreign code can accidentally use the same lock. Wrapper objects are worse. Small values come from a cache and are shared, large values are different objects although they are equal, and an increment replaces the object. javac has warned of value-based classes such as Integer, Optional or LocalDate since Java 16.\nFields that are not final are also wrong, since after an assignment others lock a different object. this and the Class object work, but are publicly accessible. The best choice is a private final Object used only for this purpose, with a comment on the fields it guards.'],
  ['t', 'How large should a synchronized block be?', 'As large as the invariant demands and not larger. All steps that only make sense together, such as checking the balance, subtracting and recording the booking, belong in one block. If one splits them into two, another thread can change the state in between, and each part is protected while the whole is wrong.\nEverything else belongs outside: validating parameters, database and network calls, logging, notifying listeners. While a thread is in the block, all others wait, so 100 milliseconds inside limit the throughput to ten per second regardless of the number of cores. Calling foreign code under a lock is also a risk for deadlocks, as you do not know its locks.'],
  ['t', 'A colleague says “the class is thread-safe since it uses only Vector and Hashtable”. Your answer?', 'These classes protect each single method call. A sequence of calls is not protected. The typical pattern of asking with containsKey and then calling put is a race, as another thread may insert in between. Iteration over a Vector can also fail with a ConcurrentModificationException if somebody changes it.\nA class is thread-safe only if its own invariants hold at any time, i.e. composed actions are atomic. Either all steps lie in a synchronized block on the same lock, or one uses methods that do it in one step, such as putIfAbsent, computeIfAbsent or merge of ConcurrentHashMap. That class also scales better, as it locks only single bins. Vector and Hashtable should not appear in new code.'],
  ['t', 'What is the relation between synchronized and virtual threads?', 'Up to Java 23 a virtual thread that blocked within synchronized, or waited for the monitor, was pinned to its carrier thread. As there are only about as many carriers as cores, a few blocked threads could bring an application to a standstill. The advice was to replace synchronized around I/O with ReentrantLock, and to look for such places with jdk.tracePinnedThreads or Flight Recorder.\nJDK 24 changed the implementation of monitors with JEP 491: the JVM now notes the virtual thread as the owner, and it can leave its carrier. Pinning remains only in rare cases such as native frames. With Java 25 there is no reason to avoid synchronized, though short critical sections remain desirable.'],
  ['t', 'When do you take ReentrantLock instead of synchronized?', 'When I need something that synchronized cannot do: a try with a timeout, to avoid deadlocks and give an error message rather than hanging; waiting that can be interrupted; a fair order; several conditions per lock; or locking and unlocking in different methods, for instance in hand-over-hand locking.\nOtherwise I stay with synchronized. It is shorter, the release cannot be forgotten, and thread dumps show owner and waiting threads clearly. With ReentrantLock, unlock must be in a finally block directly after lock, and whoever forgets this blocks the application for good. Performance is no argument today, as both are similar; contention counts far more than the type of lock.'],
  ['t', 'How do you prevent double withdrawals when your service runs on several servers?', 'A Java lock exists only in the memory of one JVM. Two requests on two instances take two different locks. The protection must therefore be where the data is common, usually in the database.\nThe simplest is a conditional statement: UPDATE account SET balance = balance - 80 WHERE id = ? AND balance >= 80, and then check whether one row was changed. If more logic is needed, use a transaction with SELECT FOR UPDATE, which locks the row, or optimistic locking with a version column and a repeat on conflict. In addition, the request should carry an idempotency key so that a repeated click does not withdraw twice. A distributed lock in Redis is seldom necessary and harder to get right.'],
  ['c', 'Bounded inventory', 'Write `class Inventory` with `void put(String item, int n)`, `boolean take(String item, int n)` (only if at least n are there, otherwise changes nothing) and `int total()` (sum over all items). Calls from many threads must never sell more than exists, and `total()` must be consistent.', `class Inventory {
    private final java.util.Map<String, Integer> stock = new java.util.HashMap<>();
    void put(String item, int n) { stock.merge(item, n, Integer::sum); }
    boolean take(String item, int n) {
        int have = stock.getOrDefault(item, 0);
        if (have < n) return false;
        Thread.yield();
        stock.put(item, have - n);
        return true;
    }
    int total() { int s = 0; for (int v : stock.values()) s += v; return s; }
}`,
  `Inventory inv = new Inventory();
inv.put("pen", 3); inv.put("pen", 2); inv.put("ink", 1);
checkEq(6, inv.total(), "total");
check(!inv.take("pen", 6), "not enough");
check(inv.take("pen", 5), "exactly all");
check(!inv.take("cup", 1), "unknown item");
checkEq(1, inv.total(), "after taking");
Inventory big = new Inventory(); big.put("x", 20_000);
var sold = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 5_000; k++) if (big.take("x", 1)) sold.incrementAndGet(); }); }
for (Thread t : ts) t.start(); for (Thread t : ts) t.join();
checkEq(20_000, sold.get(), "sold exactly what was there");
checkEq(0, big.total(), "nothing left");`,
  `class Inventory {
    private final Object lock = new Object();                                    // guards stock
    private final java.util.Map<String, Integer> stock = new java.util.HashMap<>();
    void put(String item, int n) { synchronized (lock) { stock.merge(item, n, Integer::sum); } }
    boolean take(String item, int n) {
        synchronized (lock) {
            int have = stock.getOrDefault(item, 0);
            if (have < n) return false;
            stock.put(item, have - n);
            return true;
        }
    }
    int total() { synchronized (lock) { int s = 0; for (int v : stock.values()) s += v; return s; } }
}`, { local: 'it needs real threads' }],
  ['c', 'Ids across instances', 'Write `class Ticket` whose constructor gives each object a unique `final int id`, starting at 1 and without gaps, even if many threads create objects. `static int issued()` returns the number so far. Use a lock on the right level (no atomics).', `class Ticket {
    private static int last;
    final int id;
    Ticket() { synchronized (this) { int n = last; Thread.yield(); last = n + 1; id = last; } }
    static int issued() { return last; }
}`,
  `checkEq(0, Ticket.issued(), "none yet");
checkEq(1, new Ticket().id, "first id");
checkEq(2, new Ticket().id, "second id");
var ids = java.util.concurrent.ConcurrentHashMap.<Integer>newKeySet();
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) ts[i] = new Thread(() -> { for (int k = 0; k < 3_000; k++) ids.add(new Ticket().id); });
for (Thread t : ts) t.start(); for (Thread t : ts) t.join();
checkEq(24_000, ids.size(), "all ids unique");
checkEq(24_002, Ticket.issued(), "no gaps");`,
  `class Ticket {
    private static final Object LOCK = new Object();   // static data needs a static lock
    private static int last;
    final int id;
    Ticket() { synchronized (LOCK) { id = ++last; } }
    static int issued() { synchronized (LOCK) { return last; } }
}`, { local: 'it needs real threads' }],
  ['c', 'Load once, lazily', 'Write `class Once<T>` with `Once(java.util.function.Supplier<T> loader)` and `T get()`: calls the loader at most once, even with many threads, and gives everybody the same value (which may be null). If the loader throws, the exception reaches the caller, and the next `get()` tries again.', `class Once<T> {
    private final java.util.function.Supplier<T> loader; private T value;
    Once(java.util.function.Supplier<T> loader) { this.loader = loader; }
    T get() { if (value == null) value = loader.get(); return value; }
}`,
  `var calls = new java.util.concurrent.atomic.AtomicInteger();
Once<Object> once = new Once<>(() -> { calls.incrementAndGet(); try { Thread.sleep(50); } catch (InterruptedException e) { } return new Object(); });
checkEq(0, calls.get(), "lazy");
var seen = java.util.concurrent.ConcurrentHashMap.<Object>newKeySet();
Thread[] ts = new Thread[10];
for (int i = 0; i < 10; i++) ts[i] = new Thread(() -> seen.add(once.get()));
for (Thread t : ts) t.start(); for (Thread t : ts) t.join();
checkEq(1, calls.get(), "loaded once"); checkEq(1, seen.size(), "same object for all");
var nulls = new java.util.concurrent.atomic.AtomicInteger();
Once<String> n = new Once<>(() -> { nulls.incrementAndGet(); return null; });
n.get(); n.get(); checkEq(1, nulls.get(), "null is a value too");
var tries = new java.util.concurrent.atomic.AtomicInteger();
Once<String> f = new Once<>(() -> { if (tries.incrementAndGet() == 1) throw new IllegalStateException("down"); return "ok"; });
try { f.get(); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("down", e.getMessage(), "exception passed on"); }
checkEq("ok", f.get(), "second attempt");`,
  `class Once<T> {
    private final java.util.function.Supplier<T> loader;
    private T value;
    private boolean loaded;                    // a flag of its own, since the value may be null
    Once(java.util.function.Supplier<T> loader) { this.loader = loader; }
    synchronized T get() {
        if (!loaded) {
            value = loader.get();              // if this throws, loaded stays false
            loaded = true;
        }
        return value;
    }
}`, { local: 'it needs real threads' }],
],
'wait-notify': [
  ['m', 'What does `obj.wait()` do with the monitor of `obj`?', ['It releases it while waiting', 'It keeps it', 'It gives it to the oldest thread', 'It needs no monitor'], 0, 'Otherwise nobody could enter and change the condition.'],
  ['m', 'What happens if you call `obj.notify()` without owning the monitor of obj?', ['Nothing', 'IllegalMonitorStateException', 'Deadlock', 'A compile error'], 1, 'The message is “current thread is not owner”.'],
  ['m', 'Why does the condition belong in a `while` loop?', ['So that wait is called several times', 'It is a matter of style', 'After waking, it may be false again, or wait may have returned without reason', 'if is not allowed in synchronized'], 2, 'Faster threads, messages for others and spurious wakeups.'],
  ['m', 'What is a spurious wakeup?', ['A notify that hits nobody', 'A thread that wakes too late', 'An interrupt during sleep', 'A return from wait() without notify, interrupt or timeout'], 3, 'The specification permits it; the while loop makes it harmless.'],
  ['m', 'What happens to a `notify()` while nobody waits?', ['It is lost', 'It is stored for the next wait', 'It throws an exception', 'It blocks the caller'], 0, 'So the state must be kept in a field that is checked before waiting.'],
  ['m', 'When does a thread woken by `notifyAll()` continue?', ['Immediately', 'When it has obtained the monitor again', 'In the order of waiting, guaranteed', 'After the next notify'], 1, 'The caller first leaves its block; then all woken threads compete.'],
  ['m', 'Why can `notify()` stop a producer–consumer buffer for ever?', ['It wakes too many threads', 'It releases the monitor too early', 'It may wake a thread that cannot go on, while the right one sleeps', 'It works only with one producer'], 2, 'Producers and consumers wait in the same set; notifyAll avoids this.'],
  ['m', 'When is `notify()` sufficient?', ['Always', 'Never', 'If there is more than one condition', 'If all wait for the same condition and one change lets exactly one proceed'], 3, 'Otherwise use notifyAll.'],
  ['m', 'What does `wait(0)` mean?', ['Wait without limit', 'Return at once', 'Wait for one time slice', 'IllegalArgumentException'], 0, 'A trap when you calculate the remaining time and it becomes zero.'],
  ['m', 'Why are `wait` and `notify` declared in `Object`?', ['For historical reasons only', 'Every object can serve as a monitor with a wait set', 'Because Thread is final', 'So that they can be overridden'], 1, 'You wait on a lock object, not on a thread.'],
  ['m', 'A thread holds the locks A and B and calls `a.wait()`. What happens to B?', ['It is released too', 'An exception is thrown', 'It is kept during the wait', 'It is passed on to the notifier'], 2, 'Only the monitor of a is released, a common cause of a standstill.'],
  ['m', 'Which state has a thread after `wait()` without a limit?', ['BLOCKED', 'RUNNABLE', 'TIMED_WAITING', 'WAITING'], 3, 'After the message it is BLOCKED until it has the monitor again.'],
  ['m', 'What is wrong with `while (queue.isEmpty()) { }` without any lock?', ['It uses a full core and may never see the change', 'It does not compile', 'It releases the lock too often', 'Nothing'], 0, 'Busy waiting, and without synchronization there is no visibility guarantee.'],
  ['m', 'What is a “guarded block”?', ['A block with try/catch', 'Waiting under a lock until a condition holds, then acting in the same block', 'A block with a timeout', 'A static initialiser'], 1, 'synchronized, while (!condition) wait, act, notifyAll.'],
  ['m', 'What does a bounded buffer achieve in contrast to an unbounded one?', ['More speed for the producer', 'No locks', 'A fast producer is slowed down rather than filling the heap', 'Order of the elements'], 2, 'This is backpressure.'],
  ['m', 'Which class replaces a hand-written bounded buffer?', ['ArrayList', 'ConcurrentHashMap', 'CountDownLatch', 'ArrayBlockingQueue'], 3, 'put waits when full, take when empty; offer and poll have time limits.'],
  ['m', 'How do consumers learn that no more elements will come?', ['A closed flag in the waiting condition, or a poison pill', 'By Thread.sleep', 'By an exception in the producer', 'They cannot'], 0, 'With the flag: while (empty && !closed) wait(); and close() calls notifyAll.'],
  ['m', 'What does `wait()` do when the thread is interrupted?', ['It goes on waiting', 'It obtains the monitor again and throws InterruptedException', 'It returns normally', 'It throws at once without the monitor'], 1, 'So the block is always left properly, and the flag has been cleared.'],
  ['m', 'You write `synchronized (lock) { wait(); }`. What is the problem?', ['Nothing', 'wait needs a limit', 'wait() means this.wait(), but the monitor of lock is held', 'lock must be static'], 2, 'It throws IllegalMonitorStateException unless lock == this. Write lock.wait().'],
  ['m', 'What is the advantage of `ReentrantLock` with two `Condition`s in the buffer?', ['No while loop is needed', 'No lock is needed', 'It is shorter', 'You can wake exactly the producers or exactly the consumers'], 3, 'notFull.signal() and notEmpty.signal() avoid superfluous wake-ups.'],
  ['o', `Object lock = new Object();
try { lock.wait(10); System.out.println("waited"); }
catch (IllegalMonitorStateException e) { System.out.println("not owner"); }`, ['waited', 'Compile error', 'not owner', 'It hangs'], 2, 'wait requires synchronized on the same object.'],
  ['o', `Object lock = new Object();
synchronized (lock) {
    lock.notify();
    System.out.print("A ");
    lock.wait(20);
    System.out.println("B");
}`, ['It hangs after A', 'A, then an exception', 'B', 'A B'], 3, 'The notify was lost, but the limit ends the wait.'],
  ['o', `Object lock = new Object();
StringBuffer sb = new StringBuffer();
Thread t = new Thread(() -> {
    synchronized (lock) {
        sb.append("1");
        try { lock.wait(); } catch (InterruptedException e) { }
        sb.append("4");
    }
});
t.start();
while (t.getState() != Thread.State.WAITING) Thread.onSpinWait();
synchronized (lock) { sb.append("2"); lock.notify(); sb.append("3"); }
t.join();
System.out.println(sb);`, ['1234', '1243', '2314', '1423'], 0, 'notify does not release the monitor: 3 comes before the woken thread goes on.'],
  ['o', `Object lock = new Object();
Thread t = new Thread(() -> {
    synchronized (lock) {
        try { lock.wait(); System.out.print("woken "); }
        catch (InterruptedException e) { System.out.print("interrupted " + Thread.holdsLock(lock) + " "); }
    }
});
t.start();
while (t.getState() != Thread.State.WAITING) Thread.onSpinWait();
t.interrupt();
t.join();
System.out.println("end");`, ['woken end', 'interrupted true end', 'interrupted false end', 'It hangs'], 1, 'Before the exception leaves wait(), the monitor has been obtained again.'],
  ['o', `Object lock = new Object();
synchronized (lock) {
    synchronized (lock) {
        Thread t = new Thread(() -> { synchronized (lock) { System.out.print("in "); lock.notify(); } });
        t.start();
        lock.wait();
        System.out.println(Thread.holdsLock(lock));
    }
}`, ['It hangs, since the lock was taken twice', 'in false', 'in true', 'IllegalMonitorStateException'], 2, 'wait releases all entries and restores the count afterwards.'],
  ['o', `Object lock = new Object();
Thread[] ts = new Thread[3];
int[] n = {0};
for (int i = 0; i < 3; i++) { ts[i] = new Thread(() -> { synchronized (lock) { try { lock.wait(); n[0]++; } catch (InterruptedException e) { } } }); ts[i].start(); }
for (Thread t : ts) while (t.getState() != Thread.State.WAITING) Thread.onSpinWait();
synchronized (lock) { lock.notifyAll(); }
for (Thread t : ts) t.join();
System.out.println(n[0]);`, ['1', 'Not determined', '0', '3'], 3, 'All three are woken and run one after the other.'],
  ['o', `Object a = new Object(), b = new Object();
synchronized (a) {
    try { b.notifyAll(); System.out.println("ok"); }
    catch (IllegalMonitorStateException e) { System.out.println("wrong monitor"); }
}`, ['wrong monitor', 'ok', 'Compile error', 'It hangs'], 0, 'Owning a does not entitle you to notify on b.'],
  ['o', `Deque<String> q = new ArrayDeque<>();
Thread c = new Thread(() -> {
    synchronized (q) {
        try { while (q.isEmpty()) q.wait(); } catch (InterruptedException e) { return; }
        System.out.print("got " + q.poll() + " ");
    }
});
synchronized (q) { q.add("x"); q.notifyAll(); }
c.start();
c.join();
System.out.println(q.size());`, ['It hangs, as notifyAll came too early', 'got x 0', 'got null 0', 'got x 1'], 1, 'The state is in the queue: the condition is checked first, so wait is never called.'],
  ['o', `int[] turn = {0};
Object lock = new Object();
StringBuffer sb = new StringBuffer();
Thread[] ts = new Thread[2];
for (int k = 0; k < 2; k++) { int me = k; ts[k] = new Thread(() -> {
    for (int i = me + 1; i <= 6; i += 2) synchronized (lock) {
        try { while (turn[0] != me) lock.wait(); } catch (InterruptedException e) { return; }
        sb.append(i); turn[0] = 1 - me; lock.notifyAll();
    } }); }
ts[1].start(); ts[0].start();
for (Thread t : ts) t.join();
System.out.println(sb);`, ['135246', '246135', '123456', 'Not determined'], 2, 'The turn variable forces odd and even to alternate, whoever starts first.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(2);
System.out.println(q.offer(1) + " " + q.offer(2) + " " + q.offer(3) + " " + q.poll() + " " + q.size());`, ['true true true 1 2', 'true true false 2 1', 'true true false 1 2', 'true true false 1 1'], 3, 'offer does not wait but returns false when full; poll removes the oldest.'],
  ['o', `Object lock = new Object();
long t0 = System.nanoTime();
synchronized (lock) { lock.wait(100); }
long ms = (System.nanoTime() - t0) / 1_000_000;
System.out.println(ms >= 80 && ms < 5_000);`, ['true', 'false', 'It hangs', 'IllegalMonitorStateException'], 0, 'Without a message the wait ends after about 100 ms.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
var c = lock.newCondition();
lock.lock();
try { c.notify(); System.out.println("ok"); }
catch (IllegalMonitorStateException e) { System.out.println("use signal"); }
finally { lock.unlock(); }`, ['ok', 'use signal', 'Compile error', 'It hangs'], 1, 'notify is the method inherited from Object and needs the monitor of c; on a Condition, call signal.'],
  ['t', 'Explain wait, notify and notifyAll.', 'Each object has a monitor and a wait set. wait must be called by the owner of the monitor. It places the thread into the wait set, releases the monitor and parks the thread, all in one step. notify removes one arbitrary thread from the set, notifyAll all of them. Neither releases the monitor; the woken threads compete for it when the caller leaves its block, and wait returns only when they own it again.\nThe purpose is to wait for a condition that depends on shared data, for example a non-empty queue. The condition itself is in a field. The message says only that it is worth checking again, so the call of wait stands in a while loop.'],
  ['t', 'Why must wait be called in a loop and not after an if?', 'When wait returns, it is certain only that the thread owns the monitor. The condition may be false for three reasons. First, another thread may have got the monitor earlier and, for example, taken the only element. Secondly, the message may have been meant for a different condition, when several kinds of threads wait on the same object. Thirdly, the specification allows spurious wakeups, i.e. a return without any cause.\nWith if, the code goes on and removes an element from an empty queue. With while, it checks again and waits if necessary. The loop costs nothing and is correct in all cases, hence the Javadoc demands it.'],
  ['t', 'Why must wait and notify be called within synchronized?', 'Without this rule there would be a gap between checking the condition and falling asleep. The consumer sees that the queue is empty; before it calls wait, the producer adds an element and calls notify. As nobody waits yet, the message is lost, and the consumer then sleeps although there is an element. This is the lost wake-up.\nIf both sides hold the same monitor, the producer can change the state only before the check or after the consumer has entered the wait set, since wait enters the set and releases the monitor as one step. In addition, the monitor makes the changes visible. The JVM enforces the rule with IllegalMonitorStateException.'],
  ['t', 'notify or notifyAll? Give an example where notify leads to a standstill.', 'Take a buffer of capacity one, on whose monitor producers and consumers wait. The buffer is empty, consumers C1 and C2 wait. Producer P1 fills it and wakes C1 with notify. Before C1 gets the monitor, P2 enters, finds the buffer full and waits. C1 takes the element and calls notify, and this happens to hit C2. C2 finds an empty buffer and waits again. P2 was not woken; all sleep, although P2 could go on.\nnotifyAll wakes P2 as well. notify is safe only if all waiting threads have the same condition and each change allows exactly one to proceed. The elegant alternative is ReentrantLock with one Condition per kind.'],
  ['t', 'Describe your implementation of a bounded producer–consumer buffer.', 'The class holds an ArrayDeque and a capacity. put is synchronized, waits in a while loop as long as the size equals the capacity, adds the element and calls notifyAll. take waits as long as the queue is empty, removes the first element, calls notifyAll and returns it. Both declare InterruptedException, so that waiting threads can be stopped.\nFor an orderly end I add a closed flag that is part of the condition in take: wait as long as the queue is empty and not closed; if it is then empty, return an end signal. close sets the flag and calls notifyAll. In production I would use ArrayBlockingQueue, which does the same with ReentrantLock and two conditions.'],
  ['t', 'How do you wait with a time limit, and what are the traps?', 'wait(ms) returns after a message, after the time or spuriously, and does not say which. If one puts it in a while loop unchanged, the time begins anew at each wake-up, and the total is unlimited. So I calculate a deadline once from System.nanoTime and the limit. In each round I check the condition, calculate the remaining time, return false if nothing is left, and otherwise wait for the rest.\nThe traps: wait(0) means without limit, so a remainder of less than a millisecond must be rounded up, which TimeUnit.timedWait does. currentTimeMillis can jump when the clock is corrected. Ready-made are CountDownLatch.await, BlockingQueue.poll and Condition.awaitNanos.'],
  ['t', 'How do you shut down several consumers properly when the producers are finished?', 'Possibility one is a closed state in the queue. The consumers wait while the queue is empty and not closed; when they leave the loop and the queue is empty, they end. close sets the flag under the lock and must call notifyAll, since every consumer has to wake. Elements already in the queue are still processed.\nPossibility two, with BlockingQueue, is a poison pill, a special object at the end. With several consumers one puts in as many pills as there are consumers, or each consumer puts the pill back before it ends. Interrupting is the third way, but it ends the work immediately and may leave elements unprocessed. So it suits an abort, or the case after a time limit.'],
  ['t', 'Three threads should print A, B, C in turn. How do you solve this and why?', 'I use a shared field turn with the values 0, 1 and 2, guarded by one lock. Each thread knows its number. In its loop it enters synchronized, waits with while as long as turn is not its number, prints, sets turn to the next number modulo three and calls notifyAll.\nThe order of the output depends only on turn, not on the scheduler or the order of starting. notifyAll is necessary because notify could wake the thread whose turn it is not, which then sleeps again, and the right one never wakes. Alternatives are three semaphores that pass on a permit in a circle, where each thread releases exactly its successor and no superfluous wake-ups occur.'],
  ['t', 'What are the modern alternatives to wait and notify, and when do you use which?', 'For passing on data there is BlockingQueue, with ArrayBlockingQueue as a bounded standard. CountDownLatch waits for a number of events, CyclicBarrier for the meeting of several threads, Semaphore limits simultaneous access, and CompletableFuture delivers a result. If I need a condition of my own, ReentrantLock with Condition offers await and signal, with several conditions per lock and with time limits that report their outcome.\nThese classes are tested, express the intention in their name, and work well with virtual threads. I would still use wait and notify when maintaining old code, or in a small class without further dependencies, and I have to understand them to read such code and thread dumps.'],
  ['t', 'What is a lost wake-up and how do you avoid it?', 'A thread waits for a message that has already been sent. As notify is not stored, it sleeps until the next one, possibly for ever. It arises if the condition is not checked before wait, if the check happens outside the lock, or if two different locks are used for changing and for waiting.\nOne avoids it by keeping the state in a field, changing it under the lock, and checking it under the same lock before each wait. Then it does not matter whether the event came before or after. The same idea is found in CountDownLatch: if the counter is already zero, await returns at once. A limit on the wait with a log message helps to notice such an error rather than to hang silently.'],
  ['c', 'A hand-written latch', 'Write `class Latch` with `Latch(int count)`, `void countDown()` (never below 0), `void await() throws InterruptedException` and `boolean await(long ms) throws InterruptedException` (false if time runs out first). Use only `synchronized`, `wait` and `notifyAll`.', `class Latch {
    private int count;
    Latch(int count) { this.count = count; }
    void countDown() { count--; }
    void await() throws InterruptedException { }
    boolean await(long ms) throws InterruptedException { Thread.sleep(ms); return count == 0; }
}`,
  `Latch open = new Latch(0); open.await(); check(open.await(0), "already open");
Latch two = new Latch(2);
long t0 = System.nanoTime();
check(!two.await(60), "time runs out");
check(System.nanoTime() - t0 >= 45_000_000L, "really waited");
var log = new java.util.concurrent.ConcurrentLinkedQueue<String>();
Thread[] w = new Thread[3];
for (int i = 0; i < 3; i++) { w[i] = new Thread(() -> { try { two.await(); log.add("through"); } catch (InterruptedException e) { log.add("int"); } }); w[i].setDaemon(true); w[i].start(); }
two.countDown(); Thread.sleep(40); checkEq(0, log.size(), "one is not enough");
two.countDown(); two.countDown();
for (Thread t : w) t.join(3000);
checkEq("[through, through, through]", log.toString(), "all waiting threads pass");
t0 = System.nanoTime(); check(two.await(5000), "open now"); check(System.nanoTime() - t0 < 2_000_000_000L, "no waiting when open");`,
  `class Latch {
    private int count;
    Latch(int count) { this.count = count; }
    synchronized void countDown() {
        if (count > 0 && --count == 0) notifyAll();
    }
    synchronized void await() throws InterruptedException {
        while (count > 0) wait();
    }
    synchronized boolean await(long ms) throws InterruptedException {
        long deadline = System.nanoTime() + ms * 1_000_000;
        while (count > 0) {
            long left = deadline - System.nanoTime();
            if (left <= 0) return false;
            java.util.concurrent.TimeUnit.NANOSECONDS.timedWait(this, left);
        }
        return true;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Bounded buffer', 'Write `class Buffer<T>` with `Buffer(int capacity)`, `void put(T x) throws InterruptedException` (waits while full), `T take() throws InterruptedException` (waits while empty) and `int size()`. First in, first out. Use only `synchronized`, `wait` and `notifyAll`.', `class Buffer<T> {
    private final java.util.Deque<T> q = new java.util.ArrayDeque<>();
    Buffer(int capacity) { }
    synchronized void put(T x) throws InterruptedException { q.add(x); }
    synchronized T take() throws InterruptedException { return q.poll(); }
    synchronized int size() { return q.size(); }
}`,
  `Buffer<Integer> b = new Buffer<>(2);
b.put(1); b.put(2); checkEq(2, b.size(), "size");
Thread p = new Thread(() -> { try { b.put(3); } catch (InterruptedException e) { } });
p.setDaemon(true); p.start(); Thread.sleep(60);
check(p.isAlive(), "put waits while full"); checkEq(2, b.size(), "not above capacity");
checkEq(1, b.take(), "first in, first out"); p.join(3000); check(!p.isAlive(), "put goes on");
checkEq(2, b.take(), "second"); checkEq(3, b.take(), "third");
Buffer<Integer> s = new Buffer<>(1);
var sum = new java.util.concurrent.atomic.AtomicLong();
Thread[] ts = new Thread[6];
for (int i = 0; i < 6; i++) { boolean prod = i % 2 == 0; ts[i] = new Thread(() -> { try { for (int k = 1; k <= 2000; k++) if (prod) s.put(k); else sum.addAndGet(s.take()); } catch (InterruptedException e) { } }); ts[i].setDaemon(true); ts[i].start(); }
for (Thread t : ts) { t.join(10_000); check(!t.isAlive(), "no thread hangs"); }
checkEq(3L * 2000 * 2001 / 2, sum.get(), "nothing lost, nothing twice");`,
  `class Buffer<T> {
    private final java.util.Deque<T> q = new java.util.ArrayDeque<>();
    private final int capacity;
    Buffer(int capacity) { this.capacity = capacity; }
    synchronized void put(T x) throws InterruptedException {
        while (q.size() == capacity) wait();
        q.addLast(x);
        notifyAll();
    }
    synchronized T take() throws InterruptedException {
        while (q.isEmpty()) wait();
        T x = q.removeFirst();
        notifyAll();
        return x;
    }
    synchronized int size() { return q.size(); }
}`, { local: 'it needs real threads' }],
  ['c', 'Print in turn', 'Write `class RoundRobin` with `static String run(java.util.List<String> words, int rounds) throws InterruptedException`: starts one thread per word; the threads append their words strictly in the order of the list, `rounds` times. Returns the joined text after all have ended.', `class RoundRobin {
    static String run(java.util.List<String> words, int rounds) throws InterruptedException {
        StringBuffer sb = new StringBuffer();
        java.util.List<Thread> ts = new java.util.ArrayList<>();
        for (String w : words) { Thread t = new Thread(() -> { for (int i = 0; i < rounds; i++) { sb.append(w); Thread.yield(); } }); ts.add(t); t.start(); }
        for (Thread t : ts) t.join();
        return sb.toString();
    }
}`,
  `checkEq("ABCABC", RoundRobin.run(List.of("A", "B", "C"), 2), "three threads");
checkEq("ping pong ".repeat(200), RoundRobin.run(List.of("ping ", "pong "), 200), "two threads, many rounds");
checkEq("xxx", RoundRobin.run(List.of("x"), 3), "one thread");
checkEq("", RoundRobin.run(List.of("a", "b"), 0), "no rounds");
checkEq("0123456789".repeat(20), RoundRobin.run(List.of("0","1","2","3","4","5","6","7","8","9"), 20), "ten threads");`,
  `class RoundRobin {
    static String run(java.util.List<String> words, int rounds) throws InterruptedException {
        Object lock = new Object();
        StringBuilder sb = new StringBuilder();
        int[] turn = {0};
        java.util.List<Thread> ts = new java.util.ArrayList<>();
        for (int k = 0; k < words.size(); k++) {
            int me = k;
            Thread t = new Thread(() -> {
                for (int i = 0; i < rounds; i++) synchronized (lock) {
                    try { while (turn[0] != me) lock.wait(); } catch (InterruptedException e) { return; }
                    sb.append(words.get(me));
                    turn[0] = (me + 1) % words.size();
                    lock.notifyAll();
                }
            });
            ts.add(t);
            t.start();
        }
        for (Thread t : ts) t.join();
        return sb.toString();
    }
}`, { local: 'it needs real threads' }],
],
'liveness': [
  ['m', 'What is a deadlock?', ['Threads wait for each other in a circle, for ever', 'A thread that computes for ever', 'A lock that is never used', 'A thread that was killed'], 0, 'Each holds something that the next one needs.'],
  ['m', 'Which is **not** one of the four deadlock conditions?', ['Hold and wait', 'High CPU load', 'Circular wait', 'No preemption'], 1, 'The fourth one is mutual exclusion. CPU load is usually near zero.'],
  ['m', 'What is the most common way to prevent deadlocks with several locks?', ['More threads', 'Higher priorities', 'Always acquiring the locks in the same order', 'Using static locks'], 2, 'A fixed order excludes the circular wait.'],
  ['m', 'Which property suits the lock order of accounts?', ['The balance', 'The time of the last booking', 'The order of the parameters', 'The unique, unchangeable account number'], 3, 'The order must be total and must not change.'],
  ['m', 'What does `tryLock(50, MILLISECONDS)` break?', ['No preemption / endless waiting: you give up and release', 'Mutual exclusion', 'Reentrancy', 'Visibility'], 0, 'You must release all locks already held, then retry after a random pause.'],
  ['m', 'What characterises a livelock?', ['All threads are BLOCKED', 'Threads are active but make no progress', 'The JVM exits', 'One thread has the highest priority'], 1, 'For example, two threads that keep giving way to each other in step.'],
  ['m', 'How do you avoid a livelock with retries?', ['By retrying faster', 'With equal pauses', 'With random, growing pauses and a limit', 'With synchronized'], 2, 'Randomness breaks the symmetry.'],
  ['m', 'What is starvation?', ['The heap is full', 'Two threads wait for each other', 'A thread ends too early', 'A thread hardly ever gets the resource because others overtake it'], 3, 'Causes are unfair locks under constant demand, or pools filled with long tasks.'],
  ['m', 'Which command shows a deadlock of platform threads with names and lines?', ['`jcmd <pid> Thread.print`', '`javap -c`', '`jar tf`', '`java -version`'], 0, 'jstack <pid> does the same; look for “Found one Java-level deadlock”.'],
  ['m', 'Which deadlock does `jstack` **not** report as such?', ['Two synchronized blocks in opposite order', 'A pool whose only thread waits for a task in the same pool', 'Two ReentrantLocks in opposite order', 'Three monitors in a circle'], 1, 'No lock is owned, so there is no circle for the JVM to see.'],
  ['m', 'How do you see the stacks of all virtual threads?', ['`jstack <pid>`', '`findDeadlockedThreads()`', '`jcmd <pid> Thread.dump_to_file <file>`', '`jps -v`'], 2, 'Thread.print covers platform threads, and virtual ones at most while mounted.'],
  ['m', 'Why should three thread dumps be taken some seconds apart?', ['One dump contains only a third', 'The first is always empty', 'To slow the JVM down', 'A thread that stands in the same place in all of them is really stuck'], 3, 'One dump is a snapshot; a brief wait looks the same as a permanent one.'],
  ['m', 'Can you free a thread that is `BLOCKED` at `synchronized` with `interrupt()`?', ['No', 'Yes, with InterruptedException', 'Only if it is a daemon', 'Only since Java 21'], 0, 'Only lockInterruptibly or tryLock of ReentrantLock react.'],
  ['m', 'What is an “open call”?', ['A public method', 'Calling foreign code without holding a lock', 'A call without parameters', 'A call to a static method'], 1, 'Change and copy under the lock; notify afterwards.'],
  ['m', 'What does `new ReentrantLock(true)` change?', ['It is faster', 'It cannot deadlock', 'Waiting threads get the lock in order of arrival, at lower throughput', 'It is not reentrant'], 2, 'Fairness prevents starvation but costs context switches.'],
  ['m', 'Your database reports “deadlock detected”. What must the application do?', ['Nothing, the database repeats it', 'Restart', 'Increase the pool', 'Repeat the aborted transaction, and change rows in a fixed order'], 3, 'The database picks a victim and rolls it back.'],
  ['m', 'Two threads need locks A and B. Thread 1: A then B. Thread 2: A then B. Can they deadlock?', ['No, the order is the same', 'Yes, always', 'Only with ReentrantLock', 'Only with more than two cores'], 0, 'One gets A; the other waits without holding anything.'],
  ['m', 'What does `findDeadlockedThreads()` return if there is none?', ['An empty array', 'null', '-1', 'An exception'], 1, 'A popular NullPointerException in monitoring code.'],
  ['m', 'A single thread can block itself for ever with …', ['a synchronized method that calls itself', 'two nested synchronized blocks on one object', 'a `Semaphore(1)` that it acquires twice', 'a ReentrantLock taken twice'], 2, 'A semaphore has no owner and is not reentrant; monitors and ReentrantLock are.'],
  ['m', 'CPU 0%, all 10 pool threads in `WAITING` at `FutureTask.get`, the queue full of tasks. What is it?', ['A livelock', 'A garbage collection', 'An endless loop', 'Pool starvation through nested tasks'], 3, 'Split into two pools or avoid blocking for subtasks.'],
  ['o', `Object a = new Object(), b = new Object();
Runnable r = () -> { for (int i = 0; i < 10_000; i++) synchronized (a) { synchronized (b) { } } };
Thread x = new Thread(r), y = new Thread(r);
x.start(); y.start();
x.join(); y.join();
System.out.println("finished");`, ['Deadlock, no output', 'Sometimes finished, sometimes not', 'finished', 'IllegalMonitorStateException'], 2, 'Both take a first and then b: the same order, no circle.'],
  ['o', `var s = new java.util.concurrent.Semaphore(1);
s.acquire();
System.out.print(s.tryAcquire() + " ");
s.release();
System.out.println(s.tryAcquire());`, ['true true', 'false false', 'true false', 'false true'], 3, 'A semaphore is not reentrant: the same thread gets no second permit.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Thread t = new Thread(() -> System.out.print(lock.tryLock() + " "));
lock.lock();
System.out.print(lock.tryLock() + " ");
t.start(); t.join();
System.out.println(lock.getHoldCount());`, ['true false 2', 'false false 1', 'true true 2', 'true false 1'], 0, 'The owner may enter again (count 2); the other thread gets false at once.'],
  ['o', `System.out.println(java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads());`, ['[]', 'null', '0', 'An exception'], 1, 'Without a deadlock the method returns null, not an empty array.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
var f = pool.submit(() -> {
    var inner = pool.submit(() -> "done");
    try { return inner.get(100, java.util.concurrent.TimeUnit.MILLISECONDS); }
    catch (java.util.concurrent.TimeoutException e) { return "starved"; }
});
System.out.println(f.get());
pool.shutdown();`, ['done', 'null', 'starved', 'It hangs'], 2, 'The only thread waits for a task that needs this very thread.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
var f = pool.submit(() -> pool.submit(() -> "done").get(5, java.util.concurrent.TimeUnit.SECONDS));
System.out.println(f.get());
pool.shutdown();`, ['starved', 'It hangs', 'TimeoutException', 'done'], 3, 'With a second thread the inner task can run. With two outer tasks at once it could fail again.'],
  ['o', `Object a = new Object(), b = new Object();
var both = new java.util.concurrent.CountDownLatch(2);
java.util.function.BiFunction<Object, Object, Thread> mk = (p, q) -> { Thread t = new Thread(() -> {
    synchronized (p) { both.countDown(); try { both.await(); } catch (InterruptedException e) { }
        synchronized (q) { System.out.print("never "); } } }); t.setDaemon(true); return t; };
Thread x = mk.apply(a, b), y = mk.apply(b, a);
x.start(); y.start();
x.join(300); y.join(300);
System.out.println(x.getState() + " " + y.getState());`, ['BLOCKED BLOCKED', 'never never TERMINATED TERMINATED', 'WAITING WAITING', 'BLOCKED TERMINATED'], 0, 'The latch makes sure that each holds one lock before wanting the other.'],
  ['o', `Object a = new Object();
Thread t = new Thread(() -> { synchronized (a) { } });
t.setDaemon(true);
synchronized (a) {
    t.start();
    t.join(100);
    System.out.print(t.isAlive() + " ");
}
t.join(5_000);
System.out.println(t.isAlive());`, ['false false', 'true false', 'true true', 'It hangs'], 1, 'join inside the lock would wait for ever without its limit; after the block t can finish.'],
  ['o', `int[] ids = {7, 3};
Runnable show = () -> System.out.print(Math.min(ids[0], ids[1]) + "," + Math.max(ids[0], ids[1]) + " ");
show.run();
int h = ids[0]; ids[0] = ids[1]; ids[1] = h;
show.run();
System.out.println();`, ['7,3 3,7', '3,7 7,3', '3,7 3,7', '7,3 7,3'], 2, 'The lock order by id is independent of the direction of the transfer.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Thread t = new Thread(() -> {
    try { lock.lockInterruptibly(); System.out.print("got it "); }
    catch (InterruptedException e) { System.out.print("gave up "); }
});
lock.lock();
t.start();
t.interrupt();
t.join();
System.out.println(lock.isHeldByCurrentThread());`, ['got it true', 'It hangs', 'gave up false', 'gave up true'], 3, 'Unlike synchronized, lockInterruptibly reacts to an interrupt while waiting.'],
  ['o', `var fair = new java.util.concurrent.locks.ReentrantLock(true);
var std = new java.util.concurrent.locks.ReentrantLock();
System.out.println(fair.isFair() + " " + std.isFair());`, ['true false', 'true true', 'false false', 'false true'], 0, 'The default is unfair, for better throughput.'],
  ['o', `var map = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
try {
    map.computeIfAbsent("a", k -> map.computeIfAbsent("a", k2 -> 1));
    System.out.println("ok");
} catch (IllegalStateException e) { System.out.println(e.getMessage()); }`, ['ok', 'Recursive update', 'null', 'It hangs'], 1, 'The function runs while the bin is locked; it must not touch the same map.'],
  ['t', 'What is a deadlock, and which four conditions does it require?', 'In a deadlock, several threads wait in a circle, each for a resource held by the next, so none can ever continue. Typical is a transfer between two accounts in which each thread has locked one account and needs the other.\nThe four conditions are: mutual exclusion, i.e. the resource belongs to one at a time; hold and wait, i.e. someone holds a resource and waits for another; no preemption, i.e. nobody can take it away; and circular wait. All must hold at once. Each prevention breaks one of them: no shared data, only one lock at a time, tryLock with a limit, or a global order of the locks, which is the most usual measure.'],
  ['t', 'How do you implement a deadlock-free transfer between two accounts?', 'I lock both accounts, but in an order that does not depend on the direction of the transfer. The account number is unique and unchangeable, so I take the account with the smaller number first. Two opposite transfers then both begin with the same account; one waits without holding anything, and a circle cannot arise. If both accounts are the same one, I reject the transfer.\nIf there is no natural order, System.identityHashCode can serve, with an additional lock for the case that both values are equal. Alternatively I use ReentrantLock with tryLock and a limit, release everything on failure and repeat after a random pause. In a real system the accounts are in the database, where I lock the rows sorted by id.'],
  ['t', 'A service does not answer any more, CPU is at 1%. How do you proceed?', 'No CPU load suggests waiting threads. Before a restart I secure evidence: three thread dumps with jcmd Thread.print at intervals of a few seconds, in a container through kubectl exec. At the end of the dump the JVM reports a Java-level deadlock itself, with threads, locks and lines.\nIf nothing is reported, I look at where most threads stand. All in FutureTask.get points to an exhausted pool with nested tasks, all in the connection pool to missing connections, all in socketRead to a partner system without a time limit. Many threads BLOCKED on one address with a working owner is contention rather than a deadlock. With virtual threads I use Thread.dump_to_file. Then I restart and correct the cause.'],
  ['t', 'Distinguish deadlock, livelock and starvation with examples.', 'In a deadlock the threads wait for each other in a circle and do nothing; the CPU is idle. Example: two transfers in opposite directions with nested locks. In a livelock they are active but make no progress, because they keep reacting to each other: both take one lock, fail at the second, release and repeat in step. The log is full and the CPU busy.\nStarvation concerns individual threads that hardly ever get their turn, while others go on working, for example short requests in a pool occupied by long reports, or a writer overtaken by readers for ever. The remedies differ: lock order for deadlocks, random pauses and limits for livelocks, fairness, short critical sections and separate pools for starvation.'],
  ['t', 'What is pool starvation deadlock, and how do you prevent it?', 'A task in a bounded pool submits further tasks to the same pool and blocks with get or join until they are ready. If all threads are occupied by such outer tasks, the inner ones remain in the queue for ever. No monitor is involved, so jstack reports no deadlock; one sees only waiting threads and a growing queue. With connection pools it is the same when a thread needs a second connection while holding one.\nPrevention: do not block for subtasks in the same pool. Use separate pools for outer and inner work, combine results with CompletableFuture without waiting, use ForkJoinPool, which helps while joining, or virtual threads without an upper limit. And get should always have a time limit.'],
  ['t', 'Why should you not call foreign code while holding a lock?', 'You do not know what it does. A listener may take its own lock; if another thread holds that lock and calls into your class, the circle is closed. Neither of the two classes looks wrong on its own, which makes this kind of deadlock so hard to find. The foreign code may also take long, and everybody waits in the meantime, or throw an exception while your state is half changed.\nThe pattern against this is the open call: under the lock, change the state and make a copy of the listeners and the necessary data; after releasing, call them. The same applies to overridable methods, callbacks passed as lambdas, and remote calls. The price is that a listener may be called with a state that has since changed.'],
  ['t', 'What does tryLock offer, and what must you pay attention to?', 'tryLock returns at once or after a limit, with a boolean saying whether the lock was obtained. So a thread need not wait for ever. If the second lock is not available, the first must be released as well, or the situation stays as it was. After that the thread waits a short random time and starts again, up to a maximum number.\nAttention is needed in the structure: unlock belongs in finally, and only if tryLock returned true, otherwise IllegalMonitorStateException follows. Equal pauses can lead to a livelock. When the attempts are used up, the caller needs a clear error. Because of this effort I prefer a fixed lock order where it is possible, and use tryLock where it is not.'],
  ['t', 'How do databases treat deadlocks, and what follows for a Java application?', 'Two transactions change the same rows in a different order and wait for each other’s row locks. The database searches its wait-for graph for circles, chooses a victim, rolls it back and reports an error, in Spring for example a CannotAcquireLockException or DeadlockLoserDataAccessException. Unlike the JVM it can do so because a transaction can be rolled back.\nThe application must be prepared to repeat the whole transaction, with a small random pause and a limit. It reduces the frequency by changing rows in a fixed order, for example sorted by id, by keeping transactions short, without remote calls in between, and by having suitable indexes, so that fewer rows are locked. Single deadlocks under load are normal, frequent ones a design error.'],
  ['t', 'What is a fair lock, and why is fairness not the default?', 'With a fair lock, new ReentrantLock(true), the thread that has waited longest gets it next. With an unfair one, a thread that arrives at just the right moment may take it, although others are queuing. synchronized is always unfair.\nThe reason is throughput. Waking a parked thread takes microseconds. During this time an unfair lock can already serve a running thread; a fair one stands idle. With short critical sections the difference can be considerable. In practice chance sees to it that nobody waits for ever. Fairness is worthwhile if sections are long or if a guaranteed upper limit for waiting matters more than total throughput. Note that tryLock without a time also ignores the queue of a fair lock.'],
  ['t', 'How do you design code so that deadlocks hardly ever occur?', 'I begin with the question whether a lock is needed. Immutable objects, data per thread, atomics and ConcurrentHashMap with compute avoid most of them. If a lock is needed, one per class and only one at a time, with short sections and without calls to foreign code. A thread that never waits for a lock while holding another cannot be part of a circle of locks.\nIf two are unavoidable, there is a documented order, enforced in one single method if possible. Alternatively one thread owns the data and receives orders through a queue. All waiting operations have time limits, so that an error becomes visible. And monitoring calls findDeadlockedThreads regularly and raises an alarm, as tests alone do not find such errors reliably.'],
  ['c', 'Ordered transfer', 'Write `class Bank` with `Bank(int accounts, long initial)`, `boolean transfer(int from, int to, long amount)` (false if the money does not suffice; transfer to the same account returns true and changes nothing) and `long total()` (consistent even during transfers). Each account has a lock of its own: transfers between different pairs must be able to run at the same time, and there must be no deadlock.', `class Bank {
    private final long[] balance; private final Object[] locks;
    Bank(int accounts, long initial) {
        balance = new long[accounts]; locks = new Object[accounts];
        for (int i = 0; i < accounts; i++) { balance[i] = initial; locks[i] = new Object(); }
    }
    boolean transfer(int from, int to, long amount) {
        synchronized (locks[from]) { synchronized (locks[to]) {
            balance[from] -= amount; balance[to] += amount; return true;
        } }
    }
    long total() { long s = 0; for (long b : balance) s += b; return s; }
}`,
  `Bank b = new Bank(3, 100);
check(b.transfer(0, 1, 100), "everything"); check(!b.transfer(0, 1, 1), "empty account"); check(b.transfer(1, 0, 150), "back, with the received money");
check(b.transfer(2, 2, 500), "same account"); checkEq(300L, b.total(), "total");
Bank k = new Bank(4, 1000);
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { int n = i; ts[i] = new Thread(() -> { var r = new Random(n); for (int j = 0; j < 40_000; j++) k.transfer(r.nextInt(4), r.nextInt(4), 1 + r.nextInt(5)); }); ts[i].setDaemon(true); ts[i].start(); }
for (int i = 0; i < 200; i++) checkEq(4000L, k.total(), "consistent total during transfers");
for (Thread t : ts) { t.join(15_000); check(!t.isAlive(), "no deadlock"); }
checkEq(4000L, k.total(), "no money lost");`,
  `class Bank {
    private final long[] balance; private final Object[] locks;
    Bank(int accounts, long initial) {
        balance = new long[accounts]; locks = new Object[accounts];
        for (int i = 0; i < accounts; i++) { balance[i] = initial; locks[i] = new Object(); }
    }
    boolean transfer(int from, int to, long amount) {
        if (from == to) return true;
        synchronized (locks[Math.min(from, to)]) {          // the smaller number first, always
            synchronized (locks[Math.max(from, to)]) {
                if (balance[from] < amount) return false;
                balance[from] -= amount;
                balance[to] += amount;
                return true;
            }
        }
    }
    long total() { return sumFrom(0); }
    private long sumFrom(int i) {                           // takes all locks in the same ascending order
        if (i == locks.length) { long s = 0; for (long b : balance) s += b; return s; }
        synchronized (locks[i]) { return sumFrom(i + 1); }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Lock two or give up', 'Write `class Pair` with `static boolean withBoth(java.util.concurrent.locks.Lock a, java.util.concurrent.locks.Lock b, long ms, Runnable work) throws InterruptedException`: tries to obtain both locks, waiting at most ms for each; runs work only with both and returns true; otherwise false. In every case, including an exception in work, all obtained locks are released.', `class Pair {
    static boolean withBoth(java.util.concurrent.locks.Lock a, java.util.concurrent.locks.Lock b, long ms, Runnable work) throws InterruptedException {
        a.lock();
        if (!b.tryLock()) return false;
        work.run();
        b.unlock(); a.unlock();
        return true;
    }
}`,
  `var a = new java.util.concurrent.locks.ReentrantLock(); var b = new java.util.concurrent.locks.ReentrantLock();
boolean[] both = {false};
check(Pair.withBoth(a, b, 50, () -> both[0] = a.isHeldByCurrentThread() && b.isHeldByCurrentThread()), "both free");
check(both[0], "work runs with both locks"); check(!a.isLocked() && !b.isLocked(), "released afterwards");
var held = new java.util.concurrent.CountDownLatch(1); var free = new java.util.concurrent.CountDownLatch(1);
Thread t = new Thread(() -> { b.lock(); held.countDown(); try { free.await(); } catch (InterruptedException e) { } b.unlock(); }); t.setDaemon(true); t.start(); held.await();
boolean[] ran = {false};
check(!Pair.withBoth(a, b, 30, () -> ran[0] = true), "second lock busy"); check(!ran[0], "work not run"); check(!a.isLocked(), "first lock given back");
check(!Pair.withBoth(b, a, 30, () -> ran[0] = true), "first lock busy"); check(!a.isLocked(), "the other was not kept");
free.countDown(); t.join();
try { Pair.withBoth(a, b, 50, () -> { throw new IllegalStateException("x"); }); check(false, "must throw"); } catch (IllegalStateException e) { }
check(!a.isLocked() && !b.isLocked(), "released after an exception");`,
  `class Pair {
    static boolean withBoth(java.util.concurrent.locks.Lock a, java.util.concurrent.locks.Lock b, long ms, Runnable work) throws InterruptedException {
        if (!a.tryLock(ms, java.util.concurrent.TimeUnit.MILLISECONDS)) return false;
        try {
            if (!b.tryLock(ms, java.util.concurrent.TimeUnit.MILLISECONDS)) return false;
            try {
                work.run();
                return true;
            } finally { b.unlock(); }
        } finally { a.unlock(); }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Open calls', 'Write `class Price` with `void listen(java.util.function.IntConsumer l)`, `void set(int p)` (stores p, then informs all listeners) and `int get()`. All are thread-safe, but a listener must be called **without** the object’s lock held, so that a listener waiting for another thread that calls `get()` does not cause a deadlock. A listener may also register a new listener.', `class Price {
    private final java.util.List<java.util.function.IntConsumer> ls = new java.util.ArrayList<>();
    private int price;
    synchronized void listen(java.util.function.IntConsumer l) { ls.add(l); }
    synchronized void set(int p) { price = p; for (var l : ls) l.accept(p); }
    synchronized int get() { return price; }
}`,
  `Price p = new Price(); List<Integer> got = new ArrayList<>();
p.listen(got::add); p.set(5); p.set(7);
checkEq(List.of(5, 7), got, "informed in order"); checkEq(7, p.get(), "stored");
Price q = new Price(); int[] other = {-1};
q.listen(v -> { Thread t = new Thread(() -> other[0] = q.get()); t.setDaemon(true); t.start(); try { t.join(1500); } catch (InterruptedException e) { } });
q.set(42); checkEq(42, other[0], "another thread can read during the notification");
Price r = new Price(); int[] n = {0};
r.listen(v -> { if (v == 1) r.listen(x -> n[0]++); });
r.set(1); r.set(2); checkEq(1, n[0], "a listener may register another one");`,
  `class Price {
    private final java.util.List<java.util.function.IntConsumer> ls = new java.util.ArrayList<>();   // guarded by this
    private int price;
    synchronized void listen(java.util.function.IntConsumer l) { ls.add(l); }
    void set(int p) {
        java.util.List<java.util.function.IntConsumer> copy;
        synchronized (this) {
            price = p;
            copy = java.util.List.copyOf(ls);      // change and copy under the lock
        }
        for (var l : copy) l.accept(p);            // call without it
    }
    synchronized int get() { return price; }
}`, { local: 'it needs real threads' }],
],
'threadlocal': [
  ['m', 'What does `threadLocal.get()` return?', ['The value of the current thread', 'The value set last by any thread', 'A list of all values', 'The value of the main thread'], 0, 'There is no way to read the value of another thread.'],
  ['m', 'Where is the value physically stored?', ['In the ThreadLocal', 'In a map in the Thread object', 'In a static table of the JVM', 'In a file'], 1, 'Thread.threadLocals is a ThreadLocalMap with the ThreadLocal as the key.'],
  ['m', 'What does `get()` return if nothing was set and there is no `withInitial`?', ['An exception', 'An empty Optional', 'null', '0'], 2, 'withInitial supplies a value lazily for each thread.'],
  ['m', 'Why is a missing `remove()` dangerous in a web server?', ['The JVM crashes', 'The next call of set fails', 'The thread cannot end', 'The thread is reused and the next request sees the old value'], 3, 'This can show one customer the data of another.'],
  ['m', 'Where does `remove()` belong?', ['In a finally block', 'At the beginning of the method', 'In a catch block', 'In a shutdown hook'], 0, 'So it is executed even after an exception.'],
  ['m', 'Which reference in the `ThreadLocalMap` entry is weak?', ['The one to the value', 'The one to the ThreadLocal (key)', 'Both', 'Neither'], 1, 'The value is strongly held and lives on while the thread lives.'],
  ['m', 'Why can leaks arise although the key is weak?', ['Weak references are never cleared', 'The map grows by itself', 'The value stays strongly reachable from the living thread', 'ThreadLocal has a finalizer'], 2, 'Orphaned entries are cleaned only by chance, during later accesses to the map.'],
  ['m', 'When does an `InheritableThreadLocal` copy the value to a child?', ['At each change', 'At submit to a pool', 'At the first get in the child', 'When the child Thread is created'], 3, 'Hence it does not work with pools, whose threads exist already.'],
  ['m', 'The logged-in user is missing in an `@Async` method. Why?', ['The method runs in another thread with its own, empty map', 'Async methods may not read data', 'Spring deletes the user', 'The user was garbage collected'], 0, 'SecurityContextHolder uses a ThreadLocal; pass the context on.'],
  ['m', 'How do you pass a context properly to a pool task?', ['With InheritableThreadLocal', 'Read it when submitting, set it in the task and remove it in finally', 'With a static field', 'Not at all'], 1, 'In Spring a TaskDecorator does this in one place.'],
  ['m', 'What is the difference between `set(null)` and `remove()`?', ['None', 'set(null) is faster', 'remove() deletes the entry; afterwards get() supplies the initial value again', 'remove() ends the thread'], 2, 'After set(null), get() returns null although withInitial was given.'],
  ['m', 'What is bound to the thread in Spring’s `@Transactional`?', ['The bean', 'The SQL text', 'The HTTP response', 'The database connection with its transaction'], 3, 'So all repositories in the same thread use the same transaction.'],
  ['m', 'What is the main advantage of `ScopedValue` over `ThreadLocal`?', ['The binding ends with the block and cannot be changed by readers', 'It is available since Java 8', 'It can be set from anywhere', 'It is stored on disk'], 0, 'Nothing can be forgotten, as there is no set and no remove.'],
  ['m', 'Since which version is `ScopedValue` final?', ['Java 21', 'Java 25', 'Java 17', 'Java 27'], 1, 'JEP 506; before that it was an incubator and preview feature.'],
  ['m', 'What does `ScopedValue.get()` do outside a binding?', ['It returns null', 'It returns the last value', 'It throws NoSuchElementException', 'It waits'], 2, 'Use isBound() or orElse(…) if a value may be missing.'],
  ['m', 'Why is `ThreadLocal` unsuitable as an object cache with virtual threads?', ['Virtual threads have no ThreadLocals', 'It is not thread-safe there', 'get() blocks the carrier', 'Each thread runs only one task, so nothing is reused'], 3, 'A million threads would mean a million cached objects.'],
  ['m', 'Is `ThreadLocal<List<String>>` safe if every thread sets **the same** list?', ['No, all threads share the one list', 'Yes, always', 'Yes, if it is final', 'Only with virtual threads'], 0, 'Only the reference is per thread. The object must be separate too.'],
  ['m', 'What is the modern replacement for a `ThreadLocal<SimpleDateFormat>`?', ['A synchronized SimpleDateFormat', 'A shared, immutable DateTimeFormatter', 'A static Calendar', 'ThreadLocalRandom'], 1, 'DateTimeFormatter is thread-safe, so no copy per thread is needed.'],
  ['m', 'What is the main objection to passing business data by `ThreadLocal`?', ['It is slow', 'It only works for strings', 'The dependency is invisible in the signature and surprises tests and batch jobs', 'It needs locks'], 2, 'A parameter shows what a method needs.'],
  ['m', 'How should a `ThreadLocal` usually be declared?', ['As a local variable', 'As a public instance field', 'As volatile', 'As private static final'], 3, 'One key for the class; instances of their own would create a new key each time.'],
  ['o', `ThreadLocal<Integer> n = ThreadLocal.withInitial(() -> 1);
n.set(5);
Thread t = new Thread(() -> System.out.print(n.get() + " "));
t.start(); t.join();
System.out.println(n.get());`, ['5 5', '1 1', '1 5', '5 1'], 2, 'The new thread has no value yet and gets the initial one.'],
  ['o', `ThreadLocal<String> s = ThreadLocal.withInitial(() -> "init");
s.set(null);
System.out.print(s.get() + " ");
s.remove();
System.out.println(s.get());`, ['init init', 'null null', 'init null', 'null init'], 3, 'null is a stored value; only remove brings back the initial value.'],
  ['o', `ThreadLocal<String> user = new ThreadLocal<>();
var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
pool.submit(() -> user.set("ana")).get();
System.out.println(pool.submit(() -> user.get()).get());
pool.shutdown();`, ['ana', 'null', 'An exception', 'Not determined'], 0, 'The same thread runs both tasks, so the value survives.'],
  ['o', `ThreadLocal<String> user = new ThreadLocal<>();
user.set("main");
var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
pool.submit(() -> { try { user.set("ana"); } finally { user.remove(); } }).get();
System.out.println(pool.submit(() -> user.get()).get() + " " + user.get());
pool.shutdown();`, ['ana main', 'null main', 'null null', 'main main'], 1, 'remove concerns only the pool thread; the value of main is untouched.'],
  ['o', `InheritableThreadLocal<String> u = new InheritableThreadLocal<>();
u.set("a");
Thread t = new Thread(() -> System.out.println(u.get()));
u.set("b");
t.start(); t.join();`, ['b', 'null', 'a', 'Not determined'], 2, 'The copy is made in the constructor of Thread, not in start().'],
  ['o', `InheritableThreadLocal<List<String>> l = new InheritableThreadLocal<>();
l.set(new ArrayList<>(List.of("x")));
Thread t = new Thread(() -> l.get().add("y"));
t.start(); t.join();
System.out.println(l.get());`, ['[x]', '[y]', 'null', '[x, y]'], 3, 'Only the reference is inherited: both threads use the same list.'],
  ['o', `int[] created = {0};
ThreadLocal<int[]> buf = ThreadLocal.withInitial(() -> { created[0]++; return new int[10]; });
System.out.print(created[0] + " ");
buf.get(); buf.get();
Thread t = new Thread(() -> { buf.get(); buf.get(); });
t.start(); t.join();
System.out.println(created[0]);`, ['0 2', '1 2', '0 4', '1 1'], 0, 'Created lazily, once per thread that calls get.'],
  ['o', `ThreadLocal<StringBuilder> sb = new ThreadLocal<>();
StringBuilder one = new StringBuilder();
Runnable r = () -> { sb.set(one); sb.get().append("x"); };
Thread a = new Thread(r), b = new Thread(r);
a.start(); a.join(); b.start(); b.join();
System.out.println(one.length());`, ['0', '2', '1', 'An exception'], 1, 'Both threads store the same object, so ThreadLocal separates nothing here.'],
  ['o', `ThreadLocal<Integer> n = ThreadLocal.withInitial(() -> 0);
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) n.set(n.get() + 1); }); ts[i].start(); }
for (Thread t : ts) t.join();
System.out.println(n.get());`, ['4000', '1000', '0', 'Not determined'], 2, 'Each thread counted for itself; main still has its initial value.'],
  ['o', `ThreadLocal<String> a = new ThreadLocal<>(), b = new ThreadLocal<>();
a.set("1");
b.set("2");
a.remove();
System.out.println(a.get() + " " + b.get());`, ['null null', '1 2', '1 null', 'null 2'], 3, 'Each ThreadLocal is a key of its own in the same map.'],
  ['o', `import java.util.*;
public class Main {
    static final ScopedValue<String> U = ScopedValue.newInstance();
    public static void main(String[] args) {
        ScopedValue.where(U, "a").run(() -> {
            System.out.print(U.get());
            ScopedValue.where(U, "b").run(() -> System.out.print(U.get()));
            System.out.print(U.get() + " ");
        });
        System.out.println(U.isBound());
    }
}`, ['aba false', 'abb false', 'aba true', 'abb true'], 0, 'The inner binding ends with its block; afterwards nothing is bound.', { jdk: 25 }],
  ['o', `InheritableThreadLocal<Integer> v = new InheritableThreadLocal<>() {
    @Override protected Integer childValue(Integer parent) { return parent + 1; }
};
v.set(1);
Thread t = new Thread(() -> {
    Thread c = new Thread(() -> System.out.print(v.get() + " "));
    c.start();
    try { c.join(); } catch (InterruptedException e) { }
    System.out.print(v.get() + " ");
});
t.start(); t.join();
System.out.println(v.get());`, ['1 1 1', '3 2 1', '2 2 1', '1 2 3'], 1, 'childValue is applied at each creation: grandchild 3, child 2, main 1.'],
  ['t', 'How does ThreadLocal work internally?', 'The values are not in the ThreadLocal but in the thread. Each Thread object has a field threadLocals of type ThreadLocalMap, a small hash table with linear probing. The key is the ThreadLocal object, the value the one you set. get determines the current thread, takes its map and looks up itself as the key; if there is no entry, it calls the initialiser and stores the result.\nAs each thread accesses only its own map, no locks are needed. The entries refer weakly to the key and strongly to the value. The value therefore lives as long as the thread, or until remove is called or the map happens to clean an orphaned entry. From this follow both the speed and the danger of leaks.'],
  ['t', 'What problems does ThreadLocal cause in thread pools, and how do you solve them?', 'Pool threads survive the individual task, and so do their values. First, the next task in the same thread reads data of the previous one, for example a foreign user or tenant. This is hard to reproduce, since the assignment of threads is random. Secondly, large objects stay reachable and occupy memory for each thread, after redeployment even the whole class loader of the old application.\nThe solution is to set the value directly before a try block and to call remove in finally, at a single place such as a servlet filter. Better still, only a method like runAs(user, task) is offered, so that the clean-up cannot be forgotten. From Java 25, ScopedValue solves the problem structurally.'],
  ['t', 'Explain how a memory leak can arise with ThreadLocal in spite of weak references.', 'In the map, only the reference to the ThreadLocal is weak. If the ThreadLocal is no longer used, the key becomes null, but the entry still holds the value strongly, and the map is held by the living thread. The map cleans such entries only incidentally, when set, get or remove touch the slot. In an idle pool thread this may never happen.\nIt is particularly serious in application servers. The value is an object of an application class, this refers to its class loader, and that to all classes and static fields. After some redeployments Metaspace is full. Usually, moreover, the ThreadLocal is static, so the key is not collected either. The only reliable measure is remove in finally.'],
  ['t', 'Why are the security context and the transaction missing in an @Async method?', 'Spring stores both in ThreadLocals: the user in SecurityContextHolder, the connection of the transaction in TransactionSynchronizationManager. An @Async method runs in a thread of an executor, whose map is empty or, worse, contains remains. Hence the user is null, and repository calls use a new connection outside the transaction of the caller.\nThe security context and the MDC can be captured when submitting and set in the task, with a TaskDecorator or DelegatingSecurityContextExecutor, clean-up included. The transaction should not be passed on, since a connection is meant for one thread. The async method starts its own with @Transactional, and one must see to it that the caller has already committed, for example with an event listener after the commit.'],
  ['t', 'What is the problem with InheritableThreadLocal and executors?', 'The values are copied when a Thread object is created. A pool creates its threads when the first tasks arrive, and then reuses them for months. Each thread thus keeps the context of the request that happened to trigger its creation, and all later tasks see this old user.\nThe error seems random, since a new pool appears to work at first. The right moment to capture is the submission of the task, not the creation of the thread. A wrapper reads the value in the calling thread, sets it in the worker and removes it in finally. InheritableThreadLocal suits cases in which a thread is created per task, but also there only the reference is copied, so changeable objects are shared.'],
  ['t', 'Compare ThreadLocal and ScopedValue.', 'A ThreadLocal is a changeable variable per thread. Anyone with access can set it at any time, and it remains until somebody removes it. A ScopedValue is bound with where(key, value).run(task) for the duration of exactly this block. Within it, all called methods can read the value but not replace it; a nested binding covers only its own block. At the end, even after an exception, the binding is gone.\nSo there are no remains and no leaks, and the flow of data can be read from the structure of the code. With structured concurrency, subtasks see the binding without copying. The restrictions: it needs Java 25, does not suit values that really have to change, and does not pass to ordinary pool threads.'],
  ['t', 'When is ThreadLocal a good choice and when would you rather pass a parameter?', 'A parameter is the standard, since the signature then shows what a method needs, tests need no hidden preparation, and the code works in batch jobs or other threads just as well. Business data such as the order, customer or amount therefore always belongs in parameters.\nThread-bound values are justified for cross-cutting context that practically every layer could need but that is not part of the business logic: request number for logging, tenant, security context, the current transaction. There, parameters through fifty methods would be noise. Then I encapsulate the access in a small class with remove in finally. A second use, one object per thread for expensive and non-thread-safe objects, has become rare and makes no sense with virtual threads.'],
  ['t', 'What changes for ThreadLocal with virtual threads?', 'Technically it works the same: each virtual thread has its own map. What changes is the number and lifetime. There may be a million threads, each for only one task. As a cache for expensive objects, ThreadLocal is then harmful, as nothing is reused and each thread creates its own copy; memory consumption multiplies. Libraries with such buffers have had to be changed.\nAs context for one request it is still suitable, and the problem of remains hardly exists, as a virtual thread is not pooled and dies with its task. Inheriting many InheritableThreadLocals costs copying for each new thread, which can be switched off in the builder. For new code with Java 25, ScopedValue is the intended solution.'],
  ['t', 'Is ThreadLocal an alternative to synchronization?', 'It solves another problem. Synchronization lets several threads work on the same data in an orderly way, so that they see each other’s results. ThreadLocal avoids sharing: each thread has its own data, so there is nothing to protect, but nothing is exchanged either.\nIf ten threads are to maintain a common counter or a common stock, ThreadLocal is no help; each would count for itself. If, on the other hand, each thread needs a helper object that only happens to be not thread-safe, a copy per thread is faster than a lock. A mixed form is to calculate per thread and combine at the end, as LongAdder does with its cells. And ThreadLocal protects only if each thread really gets an object of its own.'],
  ['t', 'How would you implement a correlation id for logging in a Spring application?', 'A servlet filter reads the id from the request header or creates one, puts it into the MDC of the logging framework, and adds it to the response. MDC is based on a ThreadLocal, so after set comes a try with the filter chain, and in finally the id is removed. The log pattern contains the key, and each line of the request carries the number without any change in the business code.\nFor asynchronous work I register a TaskDecorator that copies the MDC map at submission, sets it in the worker and clears it in finally. For outgoing calls, an interceptor writes the id into the header, so that it passes through all services. In practice, Micrometer Tracing with OpenTelemetry does all this and additionally provides trace and span ids.'],
  ['c', 'A clean current user', 'Write `class CurrentUser` with `static String get()` (default `"anonymous"`) and `static <T> T callAs(String user, java.util.concurrent.Callable<T> task) throws Exception`: the user applies during the task only; afterwards, also after an exception, the previous state is restored. Nested calls must work. There must be no public way to set the user without clean-up.', `class CurrentUser {
    private static String user = "anonymous";
    static String get() { return user; }
    static <T> T callAs(String u, java.util.concurrent.Callable<T> task) throws Exception {
        user = u;
        T result = task.call();
        user = "anonymous";
        return result;
    }
}`,
  `checkEq("anonymous", CurrentUser.get(), "default");
checkEq("ana", CurrentUser.callAs("ana", () -> CurrentUser.get()), "inside");
checkEq("anonymous", CurrentUser.get(), "after");
checkEq("ben ana", CurrentUser.callAs("ana", () -> { String in = CurrentUser.callAs("ben", () -> CurrentUser.get()); return in + " " + CurrentUser.get(); }), "nested");
try { CurrentUser.callAs("eve", () -> { throw new java.io.IOException("x"); }); check(false, "must throw"); } catch (java.io.IOException e) { }
checkEq("anonymous", CurrentUser.get(), "after an exception");
String[] other = {""};
CurrentUser.callAs("ana", () -> { Thread t = new Thread(() -> other[0] = CurrentUser.get()); t.start(); t.join(); return 0; });
checkEq("anonymous", other[0], "other threads are not affected");`,
  `class CurrentUser {
    private static final ThreadLocal<String> USER = new ThreadLocal<>();
    static String get() { String u = USER.get(); return u == null ? "anonymous" : u; }
    static <T> T callAs(String user, java.util.concurrent.Callable<T> task) throws Exception {
        String before = USER.get();
        USER.set(user);
        try {
            return task.call();
        } finally {
            if (before == null) USER.remove(); else USER.set(before);   // leaves no entry behind
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'An executor that carries context', 'Write `class ContextExecutor implements java.util.concurrent.Executor` with `ContextExecutor(java.util.concurrent.Executor delegate, ThreadLocal<String> ctx)`. `execute(task)` runs the task through the delegate with the value that `ctx` had in the **calling** thread at submission, and leaves no value in the worker. If the delegate runs the task in the calling thread, the caller’s value must still be there afterwards.', `class ContextExecutor implements java.util.concurrent.Executor {
    private final java.util.concurrent.Executor delegate; private final ThreadLocal<String> ctx;
    ContextExecutor(java.util.concurrent.Executor delegate, ThreadLocal<String> ctx) { this.delegate = delegate; this.ctx = ctx; }
    @Override public void execute(Runnable task) {
        delegate.execute(() -> { ctx.set(ctx.get()); task.run(); });
    }
}`,
  `ThreadLocal<String> ctx = new ThreadLocal<>();
var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
var seen = new java.util.concurrent.LinkedBlockingQueue<String>();
var ex = new ContextExecutor(pool, ctx);
ctx.set("ana"); ex.execute(() -> seen.add("" + ctx.get()));
ctx.set("ben"); ex.execute(() -> seen.add("" + ctx.get()));
checkEq("ana", seen.poll(5, java.util.concurrent.TimeUnit.SECONDS), "value at submission");
checkEq("ben", seen.poll(5, java.util.concurrent.TimeUnit.SECONDS), "new value for the next task");
pool.execute(() -> seen.add("" + ctx.get()));
checkEq("null", seen.poll(5, java.util.concurrent.TimeUnit.SECONDS), "nothing left in the worker");
ctx.remove(); ex.execute(() -> seen.add("" + ctx.get()));
checkEq("null", seen.poll(5, java.util.concurrent.TimeUnit.SECONDS), "no context, none passed on");
pool.shutdown();
ctx.set("me"); new ContextExecutor(Runnable::run, ctx).execute(() -> seen.add(ctx.get()));
checkEq("me", seen.poll(), "in the same thread"); checkEq("me", ctx.get(), "the caller keeps its value");`,
  `class ContextExecutor implements java.util.concurrent.Executor {
    private final java.util.concurrent.Executor delegate; private final ThreadLocal<String> ctx;
    ContextExecutor(java.util.concurrent.Executor delegate, ThreadLocal<String> ctx) { this.delegate = delegate; this.ctx = ctx; }
    @Override public void execute(Runnable task) {
        String captured = ctx.get();                       // in the calling thread
        delegate.execute(() -> {
            String before = ctx.get();                     // in the worker
            put(captured);
            try { task.run(); } finally { put(before); }
        });
    }
    private void put(String v) { if (v == null) ctx.remove(); else ctx.set(v); }
}`, { local: 'it needs real threads' }],
  ['c', 'Count per thread, add up at the end', 'Write `class Tally` with `void add(int n)` (called by many threads, must not lock on each call), and `long sum()`, which returns the total over all threads, also of those that have ended, and is called after they have finished. Use a `ThreadLocal` whose initial value registers a cell in a thread-safe list.', `class Tally {
    private final ThreadLocal<long[]> cell = ThreadLocal.withInitial(() -> new long[1]);
    void add(int n) { cell.get()[0] += n; }
    long sum() { return cell.get()[0]; }
}`,
  `Tally t = new Tally(); checkEq(0L, t.sum(), "empty");
t.add(5); checkEq(5L, t.sum(), "own thread");
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 100_000; k++) t.add(1); }); ts[i].start(); }
for (Thread x : ts) x.join();
checkEq(800_005L, t.sum(), "all threads together");
Tally u = new Tally(); u.add(-3); checkEq(-3L, u.sum(), "instances are independent"); checkEq(800_005L, t.sum(), "unchanged");`,
  `class Tally {
    private final java.util.List<long[]> cells = new java.util.concurrent.CopyOnWriteArrayList<>();
    private final ThreadLocal<long[]> cell = ThreadLocal.withInitial(() -> {
        long[] c = new long[1];
        cells.add(c);                  // once per thread; the list keeps it after the thread has ended
        return c;
    });
    void add(int n) { cell.get()[0] += n; }
    long sum() { long s = 0; for (long[] c : cells) s += c[0]; return s; }
}`, { local: 'it needs real threads' }],
],
};
