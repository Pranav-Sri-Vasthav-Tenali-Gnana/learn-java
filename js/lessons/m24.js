import { lesson } from '../mk.js';
export default {
'executor-service': lesson({
  min: 23,
  learn: ['Separate the task from the thread that runs it', 'Tell `execute`, `submit`, `invokeAll` and `invokeAny` apart', 'Read results and failures from a `Future`', 'Shut a pool down so that nothing hangs and nothing is lost', 'Know what each factory method in `Executors` really builds', 'Avoid the swallowed exception and the deadlock within one pool'],
  met: ['Call', 'Future state', 'Pool'],
  boxes: [['caller', 'Caller', 'user', 'submit'], ['pool', 'ExecutorService', 'layers', '4 workers'], ['future', 'Future', 'clock', 'result later'], ['task', 'Callable', 'code', 'call()']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'POOL', c: ['worker 1: report A', 'worker 2: report B', 'worker 3: idle', 'worker 4: idle'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One page needs four slow answers',
      p: ['The start page of a shop asks for the customer, the open orders, the recommendations and the delivery status. Each call takes 200 ms; one after the other that is 800 ms. They do not depend on each other, so they could run at the same time, and the page would be ready after little more than 200 ms. But starting four new threads for every page view is expensive, and has no upper limit.',
        'An **`ExecutorService`** separates two things which `new Thread` mixes: **what** is to be done (a `Runnable` or `Callable`), and **who** does it and when (a pool of worker threads, which are reused). You hand in the task and receive a `Future`, a kind of collection slip for the result.'],
      c: ['key', 'You submit tasks, not threads. The pool decides which worker runs them and when.'], on: ['caller', 'pool', 'future'], f: [['caller', 'pool', 'good', 'submit'], ['pool', 'future', 'good', 'result']], note: 'Future<Customer> f = pool.submit(() -> loadCustomer(id));', m: ['submit', 'RUNNING', 'running'], hub: [['sys', 'lld-thread-pool']] },
    { tag: 'CONCEPT', n: 'Runnable and Callable', h: 'Two kinds of task',
      p: ['`Runnable.run()` returns nothing and may not throw a checked exception. `Callable<V>.call()` returns a value and may throw any `Exception`. With a lambda the compiler decides by its form: `() -> load(id)` has a value and is a `Callable`; `() -> { log(); }` has none and is a `Runnable`. So `submit(() -> { Thread.sleep(10); return null; })` compiles, but without `return null` it does not, since `sleep` throws a checked exception.',
        '`execute(Runnable)` comes from the small interface `Executor` and returns nothing. `submit` comes from `ExecutorService` and returns a `Future` in both cases; for a `Runnable`, `get()` gives `null`. The difference is most important with errors, as a later step shows.'],
      c: ['tip', 'The lambda needs a checked exception? Give it a return value, then it is a Callable.'], on: ['task', 'pool'], o: { mem: { c: ['execute(Runnable)  → void', 'submit(Runnable)   → Future<?>, get() = null', 'submit(Callable<V>) → Future<V>'], hl: [2] } }, note: 'pool.submit(() -> { Thread.sleep(10); return null; });', m: ['execute / submit', '-', 'running'] },
    { tag: 'CONCEPT', n: 'Future', h: 'The collection slip: `get` waits, and tells you about errors',
      p: ['`future.get()` waits until the task has finished and returns its value. If the task threw an exception, `get` throws an `ExecutionException`, whose `getCause()` is the original. If the task was cancelled, it throws `CancellationException`; if the waiting thread was interrupted, `InterruptedException`. Prefer `get(2, SECONDS)`, which throws `TimeoutException` when time is up; the task, however, keeps **running**, so cancel it as well.',
        'Since Java 19 there are `state()` with `RUNNING`, `SUCCESS`, `FAILED`, `CANCELLED`, and `resultNow()` and `exceptionNow()` for futures that are known to be finished. They do not wait and throw no checked exception, which is convenient after `invokeAll`.'],
      c: ['warn', 'A time limit on get only ends your waiting. The task itself runs on until you cancel it.'], v: 'state(), resultNow(): Java 19', on: ['future', 'caller'], o: { mem: { c: ['value          → get() returns it', 'exception      → ExecutionException, getCause()', 'cancelled      → CancellationException', 'time is up     → TimeoutException'], hl: [1] } }, note: 'try { f.get(2, SECONDS); } catch (TimeoutException e) { f.cancel(true); }', m: ['get', 'SUCCESS / FAILED', 'running'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'PROBLEM', n: 'Swallowed error', h: 'The job does nothing, and there is not a line in the log',
      p: ['`pool.submit(() -> { importFile(); });` fails every night with a `NullPointerException`, and nobody notices. The reason: `submit` **catches** the exception and stores it in the `Future`. As nobody calls `get()`, nobody sees it. With `execute`, the exception goes to the uncaught exception handler of the thread, so at least a stack trace appears on the console.',
        'Three ways out. If you do not need the result, use `execute`. Or put the body of the task in a try/catch that logs; that is the most robust, because it does not depend on the caller. Or collect all futures and call `get()` on each. The same trap waits in scheduled tasks, where it has even worse consequences.'],
      c: ['warn', 'submit without get swallows every exception. Use execute, or log inside the task.'], bad: ['future'], on: ['task', 'pool'], f: [['task', 'future', 'bad', 'NPE stored']], o: { mem: { c: ['submit  → exception in the Future, silent', 'execute → uncaught exception handler, visible', 'try/catch + log in the task → always visible'], hl: [0] } }, note: 'pool.execute(() -> { try { importFile(); } catch (Exception e) { log.error("import", e); } });', m: ['submit', 'FAILED', 'running'] },
    { tag: 'CONCEPT', n: 'invokeAll, invokeAny', h: 'A whole collection at once',
      p: ['`invokeAll(tasks)` runs all tasks and returns only when **all** are finished, with a list of futures in the order of the tasks. With a time limit, whatever is not ready by then is cancelled; its state is `CANCELLED`. One failed task does not stop the others. `invokeAny(tasks)` returns the result of the **first successful** one and cancels the rest; only if all fail does it throw an `ExecutionException`.',
        'If you want to process results in the order in which they become **ready**, use an `ExecutorCompletionService`: `submit` as usual, and `take()` gives the next finished future. So a fast answer is not held up by a slow one that was submitted earlier.'],
      c: ['key', 'invokeAll: wait for all, order of the tasks. invokeAny: the first success wins, the rest is cancelled.'], on: ['pool', 'future'], o: { mem: { c: ['invokeAll   → [f1, f2, f3], all done', 'invokeAny   → value of the first success', 'ExecutorCompletionService → in order of completion'], hl: [0, 1] } }, note: 'for (Future<Quote> f : pool.invokeAll(tasks, 1, SECONDS)) if (f.state() == SUCCESS) use(f.resultNow());', m: ['invokeAll', 'done', 'running'] },
    { tag: 'CONCEPT', n: 'The factories', h: 'What `Executors.new…` really builds',
      p: ['`newFixedThreadPool(n)`: exactly n workers, **unbounded** queue. `newCachedThreadPool()`: no queue, as many threads as necessary, idle ones end after 60 s; **no upper limit**. `newSingleThreadExecutor()`: one worker, so tasks run one after the other in the order given; if it dies, it is replaced. `newScheduledThreadPool(n)`: for later and repeatedly. `newWorkStealingPool()`: a `ForkJoinPool`.',
        '`newVirtualThreadPerTaskExecutor()` (Java 21) is not a pool at all: each task gets its own new virtual thread. For work that mostly waits, it is the simplest good choice. The first two are convenient for examples and tools, but in a server their missing limits turn an overload into an `OutOfMemoryError`; there you build the `ThreadPoolExecutor` yourself.'],
      c: ['warn', 'Fixed: limited threads, unlimited queue. Cached: no queue, unlimited threads. Both can kill a server.'], v: 'virtual: Java 21', on: ['pool'], o: { mem: { c: ['fixed(n)    n threads, queue ∞', 'cached      threads ∞, queue 0', 'single      1 thread, queue ∞', 'virtual     1 new thread per task'], hl: [0, 1] } }, note: 'Executors.newVirtualThreadPerTaskExecutor()', m: ['new…', '-', 'running'],
      table: [['Factory', 'Threads', 'Queue', 'Suited for'], ['newFixedThreadPool(n)', 'n', 'unbounded', 'CPU work, tools'], ['newCachedThreadPool()', '0 to ∞', 'none', 'many short tasks, few callers'], ['newSingleThreadExecutor()', '1', 'unbounded', 'strict order'], ['newVirtualThreadPerTaskExecutor()', '1 per task', 'none', 'waiting work']] },
    { tag: 'CONCEPT', n: 'shutdown', h: 'Closing a pool: politely, then firmly',
      p: ['The workers are not daemon threads: without a shutdown, the JVM does not end after `main`. `shutdown()` accepts nothing new (further `submit` → `RejectedExecutionException`), works off the queue and returns **at once**. `awaitTermination(30, SECONDS)` then waits and returns `true` if everything is finished. `shutdownNow()` interrupts the running tasks and returns the list of those never started.',
        'The classic sequence is therefore: `shutdown`, wait, `shutdownNow` if it took too long, wait once more. Since Java 19 an `ExecutorService` is `AutoCloseable`: `try (var pool = …) { … }` calls `close()` at the end, i.e. `shutdown` and waiting **without a limit**. Good for a bounded piece of work, dangerous if a task may hang.'],
      c: ['key', 'shutdown does not wait, close does. shutdownNow only interrupts: a task that ignores it runs on.'], v: 'close(): Java 19', on: ['pool'], o: { mem: { c: ['1 shutdown()              nothing new', '2 awaitTermination(30 s)   wait', '3 shutdownNow()           interrupt', '4 awaitTermination(5 s)    or report'], hl: [0, 2] } }, note: 'if (!pool.awaitTermination(30, SECONDS)) pool.shutdownNow();', m: ['shutdown', '-', 'SHUTDOWN → TERMINATED'], hub: [['docker', 'processes']] },
    { tag: 'CONCEPT', n: 'cancel', h: '`cancel(true)` is a request, nothing more',
      p: ['`future.cancel(false)` prevents a task from starting if it is still in the queue; a running one continues. `cancel(true)` in addition **interrupts** the worker. Whether the task stops then depends on its cooperation: `sleep`, `take` and `lockInterruptibly` react with an `InterruptedException`; a calculation must ask `Thread.currentThread().isInterrupted()`; old socket reads do not react at all.',
        'After `cancel`, `isDone()` is immediately `true` and `get()` throws `CancellationException`, even if the code is in truth still running. So “cancelled” in the future and “finished” in the pool are not the same. For network calls, therefore, set a time limit on the client itself; that frees the worker reliably.'],
      c: ['warn', 'isDone() after cancel says nothing about whether the code has really stopped.'], on: ['future', 'task'], bad: ['pool'], f: [['future', 'task', 'bad', 'interrupt']], o: { mem: { c: ['in the queue → never starts', 'sleep / take → InterruptedException', 'while (true) compute() → runs on'], hl: [2] } }, note: 'while (!Thread.currentThread().isInterrupted()) { step(); }', m: ['cancel(true)', 'CANCELLED', 'perhaps still busy'] },
    { tag: 'PROBLEM', n: 'Pool deadlock', h: 'A task waits for a task in the same pool',
      p: ['A report task in a pool of four submits its chapters to **the same** pool and waits with `get()`. With one report it works. With four at the same time, all four workers wait for chapters that are in the queue, and no worker is left to run them. Nothing moves any more, no exception appears, and `jstack` reports no deadlock, because no locks are involved.',
        'Rule: never wait in a bounded pool for tasks of the same pool. Solutions: a separate pool for the subtasks; combining without waiting through `CompletableFuture`; a `ForkJoinPool`, whose `join` works on other tasks in the meantime; or virtual threads, where each task has its own.'],
      c: ['warn', 'Waiting inside a pool for work in the same pool leads to a standstill under load.'], bad: ['pool', 'task'], on: ['caller'], o: { mem: { c: ['worker 1: report 1 waits for chapter', 'worker 2: report 2 waits for chapter', 'queue: chapter 1, chapter 2, … nobody free'], hl: [0, 1, 2] } }, note: 'pool.submit(() -> pool.submit(chapter).get())   // ✗', m: ['get in the pool', 'RUNNING for ever', 'all waiting'] },
    { tag: 'CONCEPT', n: 'Names and context', h: 'The `ThreadFactory`, and what does not travel along',
      p: ['Without further ado, the workers are called `pool-3-thread-7`; in a thread dump that says nothing. Pass a `ThreadFactory`: `Executors.newFixedThreadPool(4, Thread.ofPlatform().name("report-", 0).factory())`. Through it you also set daemon status, and an uncaught exception handler.',
        'A `ThreadLocal` of the caller does not exist in the worker: the signed-in user, the transaction and the MDC of the logger are missing there. Worse, if a task sets a value and does not remove it, the **next** task on the same worker sees it. Read what you need before `submit` and pass it as a parameter. On the other hand, memory is safe: everything written before `submit` is visible in the task, and everything it wrote is visible after `get`.'],
      c: ['tip', 'Name every pool. And pass the context as a value, not through a ThreadLocal.'], on: ['pool', 'caller', 'task'], o: { mem: { c: ['report-0, report-1, report-2 …', 'submit → happens-before → task', 'task   → happens-before → get()', 'ThreadLocal: not passed on'], hl: [0, 3] } }, note: 'User u = currentUser(); pool.submit(() -> report(u));', m: ['ThreadFactory', '-', 'report-n'] },
    { tag: 'CASE', n: 'The start page', h: 'Four calls at once, with a common limit',
      p: ['Back to the beginning. With one virtual thread per task and `invokeAll(tasks, 500, MILLISECONDS)`, the page waits for at most half a second. What is ready is shown; for the recommendations that are missing, the page shows a standard list. One slow service thus no longer determines the response time of the whole page.',
        'Three details make the difference. The executor is created **once** at the start of the application, and not per request. The limit applies to everything together, not to each `get` in turn: four times `get(500 ms)` can add up to two seconds. And the number of parallel calls per service is limited by a `Semaphore`, as virtual threads themselves know no limit.'],
      c: ['key', 'One common deadline for all parts, and a substitute for each part that may be missing.'], on: ['caller', 'pool', 'future'], f: [['caller', 'pool', 'good', 'invokeAll 500 ms']], o: { mem: { c: ['customer  180 ms ✓', 'orders    220 ms ✓', 'delivery  240 ms ✓', 'recommendations > 500 ms → standard list'], hl: [3] } }, note: 'pool.invokeAll(tasks, 500, MILLISECONDS)', m: ['invokeAll', '3 ✓ 1 CANCELLED', 'shared'], hub: [['sys', 'graceful-degradation']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about executors',
      p: ['“`execute` or `submit`?” Return value and above all the fate of the exception. “`shutdown` or `shutdownNow`?” Finish the queue, or interrupt and give back the rest. “How do you stop a running task?” Only with its cooperation. “Why do the Java guidelines of many firms forbid `Executors.newFixedThreadPool`?” Because of the unbounded queue.',
        '“How does a pool reuse a thread?” A worker is a loop: `while ((task = queue.take()) != null) task.run();`. The thread never ends in between; it takes the next task from the blocking queue. “What happens if a task throws with `execute`?” The worker dies and the pool starts a new one. With `submit`, the exception is caught, and the worker lives on.'],
      c: ['key', 'A worker is a loop around a BlockingQueue. That is the whole secret of reuse.'], on: ['pool', 'task'], o: { mem: { c: ['while ((task = queue.take()) != null)', '    task.run();', '// the same thread, the next task'], hl: [0, 1] } }, note: 'pool = workers + BlockingQueue + ThreadFactory', m: ['-', '-', 'loop'], hub: [['sys', 'lld-thread-pool']] },
    { tag: 'RECAP', n: 'Rule table', h: 'ExecutorService in one table',
      p: ['Hand in tasks, get futures, always evaluate failures, always set a limit to waiting, and close every pool. With this you avoid most of the problems that thread pools cause in production.',
        'The next lesson opens the box itself: `ThreadPoolExecutor` with core size, maximum size, queue and rejection, and the question how many threads are the right number.'],
      c: ['key', 'No submit without get or log. No get without a time limit. No pool without shutdown.'], on: ['caller', 'pool', 'future', 'task'], note: 'submit · get(t) · cancel · shutdown · awaitTermination', m: ['know them', 'check it', 'close it'],
      table: [['Call', 'Waits?', 'On an error'], ['execute(r)', 'no', 'uncaught exception handler'], ['submit(c)', 'no', 'stored in the Future'], ['future.get(t)', 'up to t', 'ExecutionException'], ['invokeAll', 'until all are done', 'in the individual Future'], ['invokeAny', 'until the first success', 'only if all fail'], ['shutdown()', 'no', '-'], ['close()', 'yes, unlimited', '-']] },
  ],
  code: { title: 'JAVA', name: 'StartPage.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static String call(String name, long millis) throws InterruptedException { Thread.sleep(millis); return name; }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4, Thread.ofPlatform().name("page-", 0).factory());

        // one common limit for all four parts
        List<String> names = List.of("customer", "orders", "delivery", "recommendations");
        List<Callable<String>> parts = List.of(
            () -> call("customer: Asha", 20), () -> call("orders: 2", 30),
            () -> { throw new IllegalStateException("delivery service down"); },
            () -> call("recommendations: 12", 60_000));
        List<Future<String>> results = pool.invokeAll(parts, 1, TimeUnit.SECONDS);
        for (int i = 0; i < results.size(); i++) {
            Future<String> f = results.get(i);
            System.out.println(switch (f.state()) {
                case SUCCESS -> "ok        " + f.resultNow();
                case FAILED -> "failed    " + names.get(i) + " (" + f.exceptionNow().getMessage() + ")";
                default -> "too slow  " + names.get(i);
            });
        }

        // the first success wins
        String first = pool.invokeAny(List.of(
            () -> { throw new java.io.IOException("mirror 1"); }, () -> call("mirror 2", 10), () -> call("mirror 3", 60_000)));
        System.out.println(first);

        // what get() tells about an error
        Future<Integer> f = pool.submit(() -> Integer.parseInt("12x"));
        try { f.get(); } catch (ExecutionException e) { System.out.println("cause: " + e.getCause()); }

        // which thread does the work?
        System.out.println(pool.submit(() -> Thread.currentThread().getName().startsWith("page-")).get());

        pool.shutdown();
        try { pool.submit(() -> 1); } catch (RejectedExecutionException e) { System.out.println("rejected after shutdown"); }
        System.out.println("terminated: " + pool.awaitTermination(5, TimeUnit.SECONDS));
    }
}`, out: `ok        customer: Asha
ok        orders: 2
failed    delivery (delivery service down)
too slow  recommendations
mirror 2
cause: java.lang.NumberFormatException: For input string: "12x"
true
rejected after shutdown
terminated: true` },
  codes: [
    { title: 'JAVA', name: 'Shutdown.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    static void closePool(ExecutorService pool, long millis) throws InterruptedException {
        pool.shutdown();                                              // nothing new, finish the queue
        if (!pool.awaitTermination(millis, TimeUnit.MILLISECONDS)) {
            List<Runnable> never = pool.shutdownNow();                // interrupt, and get back what never started
            if (!pool.awaitTermination(2, TimeUnit.SECONDS)) System.out.println("a task ignores the interrupt");
            System.out.println("interrupted, never started: " + never.size());
        }
        System.out.println("terminated: " + pool.isTerminated());
    }

    public static void main(String[] args) throws Exception {
        // everything finishes in time
        ExecutorService quick = Executors.newSingleThreadExecutor();
        for (int i = 1; i <= 3; i++) { int n = i; quick.execute(() -> System.out.println("job " + n)); }
        closePool(quick, 5_000);

        // one task hangs, two wait behind it
        ExecutorService slow = Executors.newSingleThreadExecutor();
        slow.execute(() -> {
            try { Thread.sleep(60_000); } catch (InterruptedException e) { System.out.println("cleaning up"); }
        });
        slow.execute(() -> { });
        slow.execute(() -> { });
        closePool(slow, 100);

        // a bounded piece of work: close() waits for everything
        Future<Integer> sum;
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<Integer> a = pool.submit(() -> 20), b = pool.submit(() -> 22);
            sum = pool.submit(() -> a.get() + b.get());               // fine: every task has its own thread
        }
        System.out.println(sum.state() + " " + sum.resultNow());
    }
}`, out: `job 1
job 2
job 3
terminated: true
cleaning up
interrupted, never started: 2
terminated: true
SUCCESS 42` },
  ],
  quiz: [
    ['`pool.submit(() -> { importFile(); })` fails with a NullPointerException, and nobody calls `get()`. What do you see?', ['A stack trace on the console', 'The JVM ends', 'Nothing; the exception is stored in the Future', 'The pool is closed'], 2, 'With execute, or a try/catch in the task, it would be visible.'],
    ['What does `shutdown()` do?', ['It refuses new tasks and works off the queue', 'It interrupts all running tasks', 'It waits until everything has finished', 'It deletes the queue'], 0, 'awaitTermination waits, shutdownNow interrupts.'],
    ['All four workers of a pool wait with `get()` for subtasks in the same pool. What happens?', ['The pool adds threads', 'An exception is thrown', 'The subtasks run in the caller', 'A standstill: nobody is left to run the subtasks'], 3, 'Use another pool, CompletableFuture, ForkJoinPool or virtual threads.'],
  ],
  cheat: ['execute: errors visible. submit: errors in the Future.', 'get(t): ExecutionException → getCause(); TimeoutException → cancel(true).', 'invokeAll: all, in order. invokeAny: first success.', 'fixed: queue unbounded. cached: threads unbounded.', 'shutdown → awaitTermination → shutdownNow → awaitTermination.', 'close() = shutdown + waiting without a limit (19+).', 'Never wait in a pool for tasks of the same pool.', 'Name your threads; pass context as a value.'],
}),
'thread-pool-executor': lesson({
  min: 24,
  learn: ['Read all seven constructor parameters', 'Predict when a new thread is created, when a task waits, and when it is rejected', 'Explain why the maximum size has no effect with an unbounded queue', 'Choose among the four rejection policies', 'Calculate the number of threads for CPU work and for waiting work', 'Monitor a pool and extend it with its hooks'],
  met: ['Task no.', 'Threads', 'Queue'],
  boxes: [['caller', 'Callers', 'user', 'execute'], ['core', 'Core threads', 'gear', '2'], ['queue', 'Queue', 'layers', '2 places'], ['extra', 'Extra threads', 'bolt', 'up to 4']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'POOL (CORE 2, MAX 4, QUEUE 2)', c: ['thread 1: free', 'thread 2: free', 'queue: empty'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“We set the maximum to 200, but only 10 threads ever work”',
      p: ['A team configures a pool with 10 core threads, at most 200, and a `LinkedBlockingQueue`. Under load the response times rise to minutes, and yet the dashboard shows exactly 10 active threads. The maximum seems to be ignored. No bug: the pool does just what its documentation says, but not what most people expect.',
        '`ThreadPoolExecutor` stands behind almost all the factory methods of `Executors`, and behind the pools of Spring and Tomcat. Its constructor has seven parameters which depend on each other. Once you know the order in which it decides, you can calculate its behaviour under load with pencil and paper.'],
      c: ['key', 'Order: core threads, then queue, then extra threads, then rejection.'], on: ['caller', 'core', 'queue', 'extra'], bad: ['extra'], note: 'new ThreadPoolExecutor(10, 200, 60, SECONDS, new LinkedBlockingQueue<>())   // max has no effect', m: ['many', '10 of 200', 'grows'], hub: [['sys', 'lld-thread-pool']] },
    { tag: 'CONCEPT', n: 'Seven parameters', h: 'The constructor, piece by piece',
      p: ['`corePoolSize`: this many threads are kept, even if they are idle. `maximumPoolSize`: the absolute upper limit. `keepAliveTime` and `unit`: an idle thread beyond the core ends after this time. `workQueue`: where tasks wait. `threadFactory`: creates and names the threads. `handler`: what happens if neither a thread nor a place in the queue is available.',
        'Threads are only created when tasks arrive; a fresh pool has none at all. `prestartAllCoreThreads()` creates the core at once, useful if the first requests should not pay for it. `allowCoreThreadTimeOut(true)` lets the core shrink to zero too. Both sizes can be changed while running with setters, if the maximum stays at least as large as the core.'],
      c: ['tip', 'In production give all seven explicitly. Each default is a decision you have not made.'], on: ['core', 'queue', 'extra'], o: { mem: { c: ['core 2, max 4', 'keepAlive 30 s', 'ArrayBlockingQueue(2)', 'factory "mail-%d"', 'handler CallerRunsPolicy'], hl: [0, 2, 4] } }, note: 'new ThreadPoolExecutor(2, 4, 30, SECONDS, new ArrayBlockingQueue<>(2), factory, handler)', m: ['0', '0', '0 / 2'] },
    { tag: 'CONCEPT', n: 'Tasks 1 and 2', h: 'First the core fills up',
      p: ['`execute(task)`: are there fewer than `corePoolSize` threads? Then a **new thread** is created, with this task as its first. This happens even if another core thread is idle at the moment: the pool first wants to reach its core size. So after two tasks there are two threads, even if the first was finished long ago.',
        'Each worker is a loop. It runs its first task, then takes the next from the queue with `take()`, and so on. If nothing is there, it sleeps in the queue without consuming computing time. So an idle pool costs only the memory of its threads.'],
      c: ['key', 'Below the core size, each new task creates a thread, whether others are idle or not.'], on: ['caller', 'core'], f: [['caller', 'core', 'good', 'tasks 1, 2']], o: { mem: { c: ['thread 1: task 1', 'thread 2: task 2', 'queue: empty'], hl: [0, 1] } }, note: 'if (poolSize < corePoolSize) addWorker(task);', m: ['2', '2', '0 / 2'] },
    { tag: 'CONCEPT', n: 'Tasks 3 and 4', h: 'Then the queue, not further threads',
      p: ['The core is full. Now the pool calls `queue.offer(task)`. If that succeeds, the task waits, and **no** new thread is created, although the maximum is 4. This is the point that surprises people. The idea behind it: the core should be the normal size, the queue evens out short peaks, and only if that is not enough are extra threads called for help.',
        'Now the riddle from the beginning is solved. An unbounded `LinkedBlockingQueue` always accepts, `offer` never returns `false`, so the pool never reaches the next stage. With an unbounded queue, `maximumPoolSize` has no meaning, nor do `keepAliveTime` and the rejection policy.'],
      c: ['warn', 'Unbounded queue → the pool never grows beyond the core. maximumPoolSize is decoration.'], on: ['caller', 'queue', 'core'], dim: ['extra'], f: [['caller', 'queue', 'good', 'tasks 3, 4']], o: { mem: { c: ['thread 1: task 1', 'thread 2: task 2', 'queue: task 3', 'queue: task 4'], hl: [2, 3] } }, note: 'else if (queue.offer(task)) { /* waits */ }', m: ['4', '2', '2 / 2'] },
    { tag: 'CONCEPT', n: 'Tasks 5 and 6', h: 'Only with a full queue do extra threads appear',
      p: ['The queue is full, `offer` returns `false`. Now the pool creates a thread beyond the core, up to `maximumPoolSize`, and gives it the **new** task directly. So task 5 overtakes tasks 3 and 4, which are still waiting in the queue. Anyone relying on a strict order must not use extra threads.',
        'When the peak is over, the extra threads take from the queue with `poll(keepAliveTime)`. If nothing comes within this time, the thread ends, until the core size is reached again. Which of the threads end is open: core and extra threads are not marked, only the number counts.'],
      c: ['key', 'Extra threads get the newest task, the older ones in the queue continue to wait.'], on: ['caller', 'extra', 'core', 'queue'], f: [['caller', 'extra', 'good', 'tasks 5, 6']], o: { mem: { c: ['threads 1, 2: tasks 1, 2', 'threads 3, 4: tasks 5, 6  ← overtake', 'queue: tasks 3, 4'], hl: [1] } }, note: 'else if (poolSize < maximumPoolSize) addWorker(task);', m: ['6', '4', '2 / 2'] },
    { tag: 'CONCEPT', n: 'Task 7', h: 'Full: the rejection policy decides',
      p: ['Four threads busy, two tasks waiting; the seventh finds no room. The `RejectedExecutionHandler` is called. **AbortPolicy** (default) throws a `RejectedExecutionException`. **CallerRunsPolicy** lets the calling thread run the task itself. **DiscardPolicy** silently throws it away. **DiscardOldestPolicy** removes the oldest from the queue and tries again. You can also write your own, with logging and metrics.',
        '`CallerRunsPolicy` is a simple form of backpressure: while the caller is working, it cannot hand in anything new, and the pool catches up. But consider **who** the caller is: if it is the thread that accepts connections, or the event loop of Netty, it is blocked, and everything stops. Then rejecting with 503 is better. The same handler is called after `shutdown()`.'],
      c: ['warn', 'The Discard policies lose work without a message. Only for things that may be lost, such as metrics.'], bad: ['caller'], on: ['extra', 'queue', 'core'], f: [['caller', 'queue', 'bad', 'task 7']], o: { mem: { c: ['Abort         → exception (default)', 'CallerRuns    → the caller does it itself', 'Discard       → gone, silently', 'DiscardOldest → the oldest is gone'], hl: [0, 1] } }, note: 'new ThreadPoolExecutor.CallerRunsPolicy()', m: ['7', '4 (max)', '2 / 2: rejected'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'Choosing the queue', h: 'Three queues, three characters',
      p: ['**Bounded** (`ArrayBlockingQueue(200)`): limits memory and waiting time, the pool can grow, and overload becomes visible. The normal choice for servers. **SynchronousQueue**: capacity zero, so every task needs a free thread at once, or a new one, or is rejected. For work which must not wait. **Unbounded**: only if the number of tasks is limited elsewhere.',
        'How large? Suppose a task takes 50 ms and 8 threads work: throughput 160 per second. If a task should wait for at most 1 second, there is room for 160. A queue of 10,000 would mean more than a minute of waiting; the caller has long given up by then, and the pool works for nobody. That is worse than an early refusal.'],
      c: ['key', 'Queue size = throughput × tolerable waiting time. Long queues do work for callers who have already left.'], on: ['queue'], o: { mem: { c: ['8 threads ÷ 50 ms = 160 per second', 'queue 160   → up to 1 s', 'queue 10,000 → over 60 s'], hl: [1] } }, note: 'new ArrayBlockingQueue<>(160)', m: ['-', '8', '160'] },
    { tag: 'CONCEPT', n: 'Number of threads', h: 'CPU work: cores. Waiting work: much more',
      p: ['If tasks only **calculate**, more threads than cores bring nothing but switching; take `availableProcessors()` or one more. If tasks **wait** for a database or network, a core is free during that time and can serve others. The well-known formula: threads = cores × utilisation × (1 + waiting time ÷ computing time).',
        'Example: 8 cores, 45 ms of waiting, 5 ms of computing, 100 % utilisation: 8 × (1 + 9) = **80** threads. The formula gives a starting point, not a truth. Often something else sets the limit: with a connection pool of 20, 80 threads only queue for connections. So measure with realistic load, and change one value at a time. In a container, `availableProcessors()` shows the CPU limit, not the cores of the machine.'],
      c: ['tip', 'For mostly waiting work, Java 21+ offers virtual threads: then no size at all, but a Semaphore per resource.'], on: ['core'], o: { mem: { c: ['CPU work: 8 cores → 8 threads', 'wait 45 ms, compute 5 ms → 8 × (1 + 9) = 80', 'but: only 20 connections → 20 are enough'], hl: [1, 2] } }, note: 'cores * utilisation * (1 + wait / compute)', m: ['-', '8 or 80', '-'], hub: [['docker', 'resources'], ['sys', 'vertical-horizontal']] },
    { tag: 'THEORY', n: 'Little’s law', h: 'The calculation behind it: L = λ × W',
      p: ['**Little’s law**: the average number of tasks in a system is equal to the arrival rate multiplied by the time each stays. With 400 requests per second and 50 ms each, 400 × 0.05 = 20 are being processed on average at the same time. So at least 20 threads are needed, and with a reserve for fluctuations perhaps 30. The law holds for any distribution, as long as the system is in balance.',
        'The other way round it shows the limit: 20 threads ÷ 0.05 s = 400 per second, not more. If the database becomes slower, 200 ms instead of 50, the same pool only manages 100 per second, and the queue fills up, though “nobody has changed anything”. This is the usual course of an outage: one dependency slows down, and all the pools in front of it fill up.'],
      c: ['key', 'Threads needed = requests per second × seconds per request.'], on: ['caller', 'core'], o: { mem: { c: ['400/s × 0.05 s = 20 busy threads', '400/s × 0.20 s = 80 busy threads', 'with 20 threads only 100/s remain'], hl: [0, 2] } }, note: 'L = λ × W', m: ['400/s', '20 busy', 'balance'], hub: [['sys', 'reliability-scalability']] },
    { tag: 'CONCEPT', n: 'Hooks and metrics', h: 'Looking into a running pool',
      p: ['Four numbers tell almost everything: `getActiveCount()`, `getPoolSize()`, `getQueue().size()` and the number of rejections. The length of the queue is the earliest warning sign. Micrometer and Spring Boot export them all; set an alarm for “queue more than half full for 1 minute”. The values are approximate, as the pool continues to work while you read.',
        'For extending there are `beforeExecute`, `afterExecute` and `terminated`. Use them for measuring times or setting a logging context. A trap: in `afterExecute(r, t)`, the parameter `t` is `null` for tasks from `submit`, as the exception is stored in the `Future`. If you want to log it, you have to look at `((Future<?>) r)` yourself.'],
      c: ['tip', 'Measure the waiting time in the queue as well. A task of 20 ms that waited for 3 s is a task of 3 s.'], on: ['queue', 'core', 'extra'], o: { mem: { c: ['active 8 / 8', 'queue 131 / 160  ← alarm', 'completed 48,112', 'rejected 0'], hl: [1] } }, note: 'protected void afterExecute(Runnable r, Throwable t) { … }', m: ['48,251', '8', '131 / 160'], hub: [['sys', 'observability']] },
    { tag: 'CASE', n: 'Bulkheads', h: 'One slow service must not take all the threads',
      p: ['An application uses one common pool of 50 threads for everything. The recommendation service hangs; each call now waits for 30 seconds. After a few seconds, all 50 threads are waiting there, and payment, which has nothing to do with it, also stands still. The shop is down because of a secondary feature.',
        'The **bulkhead** pattern, named after the watertight compartments of a ship: each dependency gets its own limited pool, or its own `Semaphore`. Then at most 10 threads are stuck in the recommendations, and the rest runs on. Add a time limit to each call, and a circuit breaker which no longer asks the broken service at all. Spring’s `@Async("mailExecutor")` selects such a pool by name.'],
      c: ['key', 'Separate pools by dependency and importance, so that a failure stays in its compartment.'], on: ['core', 'queue'], bad: ['extra'], o: { mem: { c: ['payment          20 threads ✓', 'orders           20 threads ✓', 'recommendations  10 threads: all waiting ✗'], hl: [2] } }, note: 'paymentPool · orderPool · recommendationPool', m: ['separate', '20 + 20 + 10', 'per pool'], hub: [['sys', 'circuit-breakers'], ['rest', 'timeouts-retries']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about ThreadPoolExecutor',
      p: ['The most popular: “Core 5, max 10, queue 100. 60 tasks arrive at once. How many threads?” **Five**; 55 wait. “And with 108?” 5 running + 100 waiting = 105, three more → 8 threads. “With 120?” 10 threads, 100 waiting, 10 rejected. Always calculate in the order core, queue, maximum, rejection; everything above max + queue is rejected.',
        '“How could you make the pool grow **before** the queue fills?” Tomcat does so, with a queue whose `offer` returns `false` as long as the pool can still grow. A simple alternative: core = max and `allowCoreThreadTimeOut(true)`. “How does the pool know that a worker is idle?” It is waiting in `queue.take()`.'],
      c: ['key', 'Limit of acceptance = maximumPoolSize + queue capacity.'], on: ['core', 'queue', 'extra'], o: { mem: { c: ['60 tasks  → 5 threads, 55 waiting', '108 tasks → 8 threads, 100 waiting', '120 tasks → 10 threads, 100 waiting, 10 rejected'], hl: [0, 2] } }, note: 'core 5, max 10, queue 100', m: ['60 / 108 / 120', '5 / 8 / 10', '55 / 100 / 100'] },
    { tag: 'RECAP', n: 'Rule table', h: 'ThreadPoolExecutor in one table',
      p: ['Four stages, seven parameters, one formula. Bound the queue, choose the rejection consciously, name the threads, observe the queue length, and separate pools by dependency.',
        'The next lesson makes the pool do something later, or again and again: `ScheduledExecutorService`, with the fine but important difference between a fixed rate and a fixed delay.'],
      c: ['key', 'core → queue → max → reject. In this order, always.'], on: ['caller', 'core', 'queue', 'extra'], note: 'core → queue → max → reject', m: ['count', 'calculate', 'bound'],
      table: [['State', 'What execute does'], ['threads < core', 'new thread'], ['core full, queue has room', 'task waits'], ['queue full, threads < max', 'extra thread for the new task'], ['everything full', 'RejectedExecutionHandler'], ['unbounded queue', 'max, keepAlive and handler have no effect'], ['CPU work', 'threads ≈ cores'], ['waiting work', 'cores × (1 + wait ÷ compute), or virtual threads']] },
  ],
  code: { title: 'JAVA', name: 'FourStages.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println("core 2, max 4, queue 2");
        fill(new ArrayBlockingQueue<>(2));
        System.out.println("unbounded queue");
        fill(new LinkedBlockingQueue<>());
        System.out.println("no queue");
        fill(new SynchronousQueue<>());
    }

    static void fill(BlockingQueue<Runnable> queue) throws InterruptedException {
        var pool = new ThreadPoolExecutor(2, 4, 30, TimeUnit.SECONDS, queue,
            Thread.ofPlatform().name("demo-", 0).factory(), new ThreadPoolExecutor.AbortPolicy());
        var gate = new CountDownLatch(1);
        var order = Collections.synchronizedList(new ArrayList<Integer>());
        for (int i = 1; i <= 7; i++) {
            int n = i;
            try {
                pool.execute(() -> {
                    order.add(n);                                       // who has started?
                    try { gate.await(); } catch (InterruptedException e) { }
                });
                System.out.println("  task " + n + ": " + pool.getPoolSize() + " threads, " + queue.size() + " waiting");
            } catch (RejectedExecutionException e) {
                System.out.println("  task " + n + ": rejected");
            }
        }
        while (order.size() < pool.getPoolSize()) Thread.sleep(1);       // all threads have their first task
        System.out.println("  started first: " + new TreeSet<>(order));
        gate.countDown();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("  completed " + pool.getCompletedTaskCount() + ", largest size " + pool.getLargestPoolSize());
    }
}`, out: `core 2, max 4, queue 2
  task 1: 1 threads, 0 waiting
  task 2: 2 threads, 0 waiting
  task 3: 2 threads, 1 waiting
  task 4: 2 threads, 2 waiting
  task 5: 3 threads, 2 waiting
  task 6: 4 threads, 2 waiting
  task 7: rejected
  started first: [1, 2, 5, 6]
  completed 6, largest size 4
unbounded queue
  task 1: 1 threads, 0 waiting
  task 2: 2 threads, 0 waiting
  task 3: 2 threads, 1 waiting
  task 4: 2 threads, 2 waiting
  task 5: 2 threads, 3 waiting
  task 6: 2 threads, 4 waiting
  task 7: 2 threads, 5 waiting
  started first: [1, 2]
  completed 7, largest size 2
no queue
  task 1: 1 threads, 0 waiting
  task 2: 2 threads, 0 waiting
  task 3: 3 threads, 0 waiting
  task 4: 4 threads, 0 waiting
  task 5: rejected
  task 6: rejected
  task 7: rejected
  started first: [1, 2, 3, 4]
  completed 4, largest size 4` },
  codes: [
    { title: 'JAVA', name: 'Rejection.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    /** One thread, one waiting place: tasks 1 and 2 fit, 3 and 4 do not. */
    static void run(String name, RejectedExecutionHandler handler) throws InterruptedException {
        var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1), handler);
        var gate = new CountDownLatch(1);
        var done = Collections.synchronizedList(new ArrayList<String>());
        Thread caller = Thread.currentThread();
        for (int i = 1; i <= 4; i++) {
            int n = i;
            try {
                pool.execute(() -> {
                    boolean own = Thread.currentThread() == caller;
                    if (!own) try { gate.await(); } catch (InterruptedException e) { }
                    done.add(n + (own ? " (caller)" : ""));
                });
            } catch (RejectedExecutionException e) { done.add(n + " (exception)"); }
        }
        gate.countDown();
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println(name + " " + done);
    }

    /** Measures, and shows errors that submit would hide. */
    static class WatchedPool extends ThreadPoolExecutor {
        final LongAdder failed = new LongAdder();
        WatchedPool(int n) { super(n, n, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(100)); }
        @Override protected void afterExecute(Runnable r, Throwable t) {
            if (t == null && r instanceof Future<?> f && f.state() == Future.State.FAILED) t = f.exceptionNow();
            if (t != null) { failed.increment(); System.out.println("log: " + t.getMessage()); }
        }
    }

    public static void main(String[] args) throws Exception {
        run("Abort        ", new ThreadPoolExecutor.AbortPolicy());
        run("CallerRuns   ", new ThreadPoolExecutor.CallerRunsPolicy());
        run("Discard      ", new ThreadPoolExecutor.DiscardPolicy());
        run("DiscardOldest", new ThreadPoolExecutor.DiscardOldestPolicy());

        var pool = new WatchedPool(1);
        pool.submit(() -> { throw new IllegalStateException("import failed"); });
        pool.submit(() -> "fine");
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("completed " + pool.getCompletedTaskCount() + ", failed " + pool.failed);

        // sizes: cores × (1 + waiting ÷ computing)
        for (int[] c : new int[][] {{8, 0, 10}, {8, 45, 5}, {4, 190, 10}})
            System.out.println(c[0] + " cores, wait " + c[1] + " ms, compute " + c[2] + " ms -> " + c[0] * (c[1] + c[2]) / c[2] + " threads");
    }
}`, out: `Abort         [3 (exception), 4 (exception), 1, 2]
CallerRuns    [3 (caller), 4 (caller), 1, 2]
Discard       [1, 2]
DiscardOldest [1, 4]
log: import failed
completed 2, failed 1
8 cores, wait 0 ms, compute 10 ms -> 8 threads
8 cores, wait 45 ms, compute 5 ms -> 80 threads
4 cores, wait 190 ms, compute 10 ms -> 80 threads` },
  ],
  quiz: [
    ['Core 5, max 10, queue 100. 60 long tasks arrive at once. How many threads does the pool have?', ['5', '10', '60', '15'], 0, 'Five run, 55 wait. Extra threads appear only with a full queue.'],
    ['Why does `maximumPoolSize` have no effect with a `LinkedBlockingQueue` without a capacity?', ['It is a bug in the JDK', 'The queue never refuses, so the stage “extra threads” is never reached', 'The queue creates its own threads', 'keepAliveTime is missing'], 1, 'The same holds for the rejection policy.'],
    ['Which rejection policy slows down the caller?', ['AbortPolicy', 'DiscardPolicy', 'CallerRunsPolicy', 'DiscardOldestPolicy'], 2, 'The caller runs the task itself, and cannot submit anything new in the meantime.'],
  ],
  cheat: ['core → queue → max → reject.', 'Accepted at most: max + queue capacity.', 'Unbounded queue: max, keepAlive and handler are without effect.', 'Extra threads take the newest task: order is not kept.', 'CPU work: cores. Waiting work: cores × (1 + wait ÷ compute).', 'Little: busy threads = rate × duration.', 'CallerRuns = backpressure, but never on an event loop.', 'Monitor the queue length, active threads and rejections.'],
}),
'scheduled-executors': lesson({
  min: 20,
  learn: ['Start tasks later or repeatedly with `ScheduledExecutorService`', 'Explain fixed rate and fixed delay with start times', 'Prevent one exception from silently ending a repeated task', 'Say why `Timer` is obsolete', 'Schedule at a wall-clock time, with time zone and summer time', 'Keep a job from running on every server at once'],
  met: ['Method', 'Runs start at', 'State'],
  boxes: [['app', 'Application', 'user', 'schedule'], ['heap', 'Delay queue', 'clock', 'sorted by time'], ['pool', 'Workers', 'gear', '2 threads'], ['job', 'Job', 'play', 'every 10 s']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DUE TIMES', c: ['in 2 s: heartbeat', 'in 10 s: clean cache', 'in 30 s: retry mail'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The cache cleaner ran for eleven days, then never again',
      p: ['An application clears expired entries every 10 seconds with `scheduleAtFixedRate`. It works for days. One night the database is briefly unavailable, the task throws an exception, and from then on it is never executed again. No message, no stack trace; only days later does somebody notice that the memory is full. The scheduler itself is in perfect health, and behaves as documented.',
        '`ScheduledExecutorService` is the standard tool for “in 30 seconds” and “every 10 seconds”. It is small, but has three points one must know: the difference between rate and delay, what an exception does, and what happens on shutdown. This lesson deals with all three.'],
      c: ['warn', 'If a repeated task throws, it is never run again. Without a message.'], on: ['app', 'heap', 'pool'], bad: ['job'], note: 'scheduler.scheduleAtFixedRate(this::cleanCache, 0, 10, SECONDS);', m: ['fixed rate', '0, 10, 20 … ✗', 'dead'] },
    { tag: 'CONCEPT', n: 'schedule', h: 'Once, later',
      p: ['`Executors.newScheduledThreadPool(2)` creates the executor. `schedule(task, 30, SECONDS)` runs the task once after the delay and returns a `ScheduledFuture`, for a `Callable` with a result. `getDelay(unit)` tells the remaining time, and `cancel(false)` calls it off if it has not started. Typical uses: a time limit, a retry, a confirmation that expires.',
        'Underneath it is the `ThreadPoolExecutor` of the last lesson with a special queue: a heap sorted by due time. The workers sleep until the first is due. The delay is a **minimum**: if all workers are busy, the task starts later. The queue is unbounded, so `maximumPoolSize` has no effect here; only the core size counts.'],
      c: ['key', 'The delay says: not before. How late it really gets depends on free workers.'], on: ['app', 'heap', 'pool'], f: [['app', 'heap', 'good', 'in 30 s'], ['heap', 'pool', 'good', 'due']], o: { mem: { c: ['now + 2 s  → heartbeat', 'now + 30 s → retry mail'], hl: [0] } }, note: 'ScheduledFuture<?> f = scheduler.schedule(() -> retry(mail), 30, SECONDS);', m: ['schedule', 'now + 30 s', 'waiting'] },
    { tag: 'CONCEPT', n: 'Fixed rate', h: '`scheduleAtFixedRate`: by the calendar',
      p: ['`scheduleAtFixedRate(task, 0, 10, SECONDS)` plans the starts at 0, 10, 20, 30 …, regardless of how long the task takes. If it takes 3 seconds, there are 7 seconds of break. So the average number of runs is constant: good for a heartbeat, a clock, or a measurement every 10 seconds.',
        'What if one run takes **longer** than the period? Two runs of the same task never overlap. The next starts late, immediately after the end of the previous one, and the pool tries to **catch up**: several runs follow without a break, until the plan is reached again. If each run takes longer than the period, the break disappears for good, and the task runs without pause.'],
      c: ['warn', 'After a long pause, e.g. a laptop asleep or a hanging call, fixed rate fires the missed runs one after the other.'], on: ['heap', 'job'], o: { mem: { c: ['plan:  0   10   20   30   40', 'run 1 takes 25 s', 'start: 0   25   26   30   40', '           └ catching up'], hl: [2, 3] } }, note: 'scheduler.scheduleAtFixedRate(task, 0, 10, SECONDS);', m: ['fixed rate', '0, 25, 26, 30', 'catches up'] },
    { tag: 'CONCEPT', n: 'Fixed delay', h: '`scheduleWithFixedDelay`: a guaranteed break',
      p: ['`scheduleWithFixedDelay(task, 0, 10, SECONDS)` waits 10 seconds after the **end** of each run. If a run takes 3 seconds, the starts are at 0, 13, 26. If one takes 25 seconds, the next simply starts at 35. There is nothing to catch up, and the system on the other side always gets its break.',
        'For most jobs this is the better choice: polling a mailbox, emptying an outbox table, cleaning up. If the database is slow, fixed delay takes the load off it, whereas fixed rate drives without a break right into the problem. As a rule: for measuring and beating time, the rate; for work, the delay.'],
      c: ['key', 'Rate: from start to start. Delay: from end to start. When in doubt, delay.'], on: ['job', 'heap'], o: { mem: { c: ['run 1 takes 25 s, the others 1 s', 'rate:  0  25  26  30  40', 'delay: 0  35  46  57  68'], hl: [2] } }, note: 'scheduler.scheduleWithFixedDelay(task, 0, 10, SECONDS);', m: ['fixed delay', '0, 35, 46, 57', 'break of 10 s'] },
    { tag: 'PROBLEM', n: 'The exception', h: 'One throw, and the series is over',
      p: ['The documentation says: if any execution throws an exception, subsequent executions are **suppressed**. The exception is stored in the `ScheduledFuture`, as with `submit`. Who calls `get()` on a task that never ends? Nobody, as it would wait for ever. So the cause remains unknown.',
        'The protection is simple and belongs in **every** repeated task: the whole body in a try/catch that logs the exception. Catch `Exception`, or even `Throwable` with a log entry, since an `Error` such as a `StackOverflowError` also ends the series. In addition, a metric “time of the last success” shows whether the job is still alive. Spring’s `@Scheduled` catches and logs by itself, so there the series goes on.'],
      c: ['warn', 'try { work(); } catch (Exception e) { log.error("cleaner", e); } is compulsory in every repeated task.'], bad: ['job', 'heap'], on: ['pool'], o: { mem: { c: ['run 1 ✓', 'run 2 ✓', 'run 3 throws → stored in the Future', 'run 4 … never'], hl: [2, 3] } }, note: 'scheduler.scheduleWithFixedDelay(safe(this::clean), 0, 10, SECONDS);', m: ['either', '0, 10, 20, -', 'isDone() = true'] },
    { tag: 'CONCEPT', n: 'Number of threads', h: 'One slow job holds up all the others',
      p: ['`newSingleThreadScheduledExecutor()` and Spring’s default have **one** thread. If the nightly report takes 5 minutes, the heartbeat, due every 5 seconds, does not run for 5 minutes, and the orchestrator considers the application dead and kills it. No error in any one job, only a missing thread.',
        'Two remedies. Give the scheduler several threads. Or better: let it only **trigger**, and hand the work over to another pool: `scheduler.scheduleAtFixedRate(() -> workers.execute(this::report), …)`. Then the beat stays exact; but now runs of the same task may overlap, as the scheduler no longer waits for the end. An `AtomicBoolean` or `tryAcquire` prevents that.'],
      c: ['tip', 'The scheduler gives the beat, a second pool does the work. Guard against overlapping.'], on: ['pool', 'heap'], bad: ['job'], o: { mem: { c: ['thread 1: report, 5 min', 'due: heartbeat (late by 4 min 55 s)', 'due: cache cleaner (late)'], hl: [0, 1] } }, note: 'spring.task.scheduling.pool.size=4', m: ['any', 'late', '1 thread, busy'] },
    { tag: 'CONCEPT', n: 'Timer', h: '`java.util.Timer`: from 2000, and best left there',
      p: ['`Timer` came with Java 1.3 and has exactly one thread. If a `TimerTask` throws an unchecked exception, this thread dies, and with it **all** the tasks of the timer, not just the failed one. Another `schedule` then throws `IllegalStateException: Timer already cancelled.` It also uses the wall clock, so a change of the system time disturbs it.',
        '`ScheduledThreadPoolExecutor` uses `System.nanoTime()`, can have several threads, accepts lambdas and `Callable`, and returns futures. Migrating is usually a matter of minutes. In an interview the two reasons “one thread” and “one exception kills everything” suffice.'],
      c: ['key', 'Timer: one thread, one exception ends all the tasks, dependent on the wall clock.'], bad: ['pool'], on: ['heap'], o: { mem: { c: ['Timer: task A throws', '  → the thread dies', '  → tasks B and C never run again'], hl: [0, 2] } }, note: 'java.lang.IllegalStateException: Timer already cancelled.', m: ['Timer', '-', 'all dead'] },
    { tag: 'CONCEPT', n: 'Cancel, shut down', h: 'What remains after `cancel` and `shutdown`',
      p: ['`cancel(false)` on a `ScheduledFuture` ends the series. But the cancelled task remains in the queue **until its time comes**, together with everything it refers to. With time limits of an hour, set and cancelled a thousand times per second, that is a genuine memory leak. `setRemoveOnCancelPolicy(true)` on a `ScheduledThreadPoolExecutor` removes it at once.',
        'After `shutdown()`, repeated tasks stop, but one-time tasks **already scheduled** still run by default. A reminder in 6 hours therefore keeps the JVM alive for 6 hours. `setExecuteExistingDelayedTasksAfterShutdownPolicy(false)` changes that, as does `shutdownNow()`, which also returns the list of what was waiting.'],
      c: ['tip', 'Many time limits that are usually cancelled: turn on setRemoveOnCancelPolicy(true).'], on: ['heap'], bad: ['app'], o: { mem: { c: ['timeout 1 (cancelled), due in 59 min', 'timeout 2 (cancelled), due in 59 min', '… 3.6 million of them'], hl: [0, 1, 2] } }, note: 'var s = new ScheduledThreadPoolExecutor(2); s.setRemoveOnCancelPolicy(true);', m: ['cancel', '-', 'still in the heap'] },
    { tag: 'CONCEPT', n: 'At 3 in the morning', h: 'Wall-clock times are a different matter',
      p: ['The executor only knows durations. “Every day at 03:00” is **not** “every 24 hours”: on the day summer time begins there are 23 hours between, in autumn 25. With a fixed rate of 24 hours, the job would be an hour off for half of the year. Calculate the next time anew after each run: `ZonedDateTime` finds it, `Duration.between` gives the delay, and `schedule` sets exactly one run.',
        'On some days 02:30 does not exist at all, or twice; jobs are therefore better placed outside 2 to 3 o’clock, or planned in UTC. For more complicated plans there are cron expressions, in Spring `@Scheduled(cron = "0 0 3 * * *", zone = "Asia/Kolkata")`. Always state the zone: containers usually run in UTC.'],
      c: ['key', 'Calculate the next run from ZonedDateTime each time, instead of repeating 24 hours.'], on: ['app', 'heap'], f: [['app', 'heap', 'good', 'next 03:00']], o: { mem: { c: ['Sat 03:00 → Sun 03:00: 23 h (summer time begins)', 'Sun 03:00 → Mon 03:00: 24 h', 'fixed 24 h would give 04:00'], hl: [0, 2] } }, note: 'Duration.between(now, next)', m: ['schedule, each time anew', '03:00 local', 'one planned'] },
    { tag: 'CASE', n: 'A time limit of your own', h: 'Scheduler and future together',
      p: ['A scheduler is also the basis for time limits: `scheduler.schedule(() -> future.cancel(true), 2, SECONDS)` interrupts a task if it takes longer than 2 seconds. `CompletableFuture.orTimeout` works in exactly this way, with one common thread in the JDK. The same applies to “remind me in 15 minutes if the order has not been paid”.',
        'A retry with growing distances uses `schedule` as well: after a failure, the task plans itself again in 1, 2, 4, 8 seconds, plus a small random share. No thread sleeps in the meantime, so thousands of open retries cost only memory. `Thread.sleep` in a pool, by contrast, would occupy one worker per waiting retry.'],
      c: ['tip', 'Do not sleep in a pool; plan again with schedule. Waiting then costs no thread.'], on: ['app', 'heap', 'pool', 'job'], o: { mem: { c: ['attempt 1 ✗ → in 1 s', 'attempt 2 ✗ → in 2 s', 'attempt 3 ✗ → in 4 s', 'attempt 4 ✓'], hl: [0, 1, 2] } }, note: 'scheduler.schedule(() -> attempt(n + 1), 1L << n, SECONDS);', m: ['schedule', '+1, +2, +4 s', 'no thread waits'], hub: [['rest', 'timeouts-retries']] },
    { tag: 'TRADE-OFF', n: 'Several servers', h: 'Three replicas send the invoice three times',
      p: ['The scheduler lives in **one** process. If the application runs with three replicas, each has its own, and the nightly job runs three times. And if the process restarts at 02:59, perhaps not at all, as the plan is only in memory. For a cache cleaner that does not matter; for invoices it does.',
        'Solutions: a lock in the database (the library ShedLock does just this for `@Scheduled`), Quartz or JobRunr with the plan in the database, or a CronJob in Kubernetes that starts a process of its own. And whatever you choose: make the job **idempotent**, so that a second run does no harm, e.g. with a unique key per customer and month.'],
      c: ['warn', 'An in-memory schedule knows nothing of other replicas and forgets everything on a restart.'], bad: ['app', 'job'], on: ['heap'], o: { mem: { c: ['replica 1: invoices at 03:00', 'replica 2: invoices at 03:00', 'replica 3: invoices at 03:00'], hl: [0, 1, 2] } }, note: '@SchedulerLock(name = "invoices", lockAtMostFor = "10m")', m: ['in each process', '3 × 03:00', 'ShedLock, Quartz'], hub: [['rest', 'background-jobs']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about scheduling',
      p: ['“Rate or delay?” Explain with numbers: period 10, duration 3 → 0, 10, 20 against 0, 13, 26. Then the overlong run. “Can two runs of the same task overlap?” No, not with the executor itself. “What does an exception do?” It ends the series, silently.',
        '“What is new?” Since **Java 25**, `ForkJoinPool` implements `ScheduledExecutorService` too, so `ForkJoinPool.commonPool().schedule(…)` works without an executor of your own; its workers are daemon threads. “How would you test it?” Pull out the job as an ordinary method and test that directly, inject the clock, and do not wait in the test for real seconds.'],
      c: ['tip', 'Separate the job from its timing: the job is an ordinary method, and the timing is one line.'], v: 'ForkJoinPool.schedule: Java 25', on: ['heap', 'pool', 'job'], o: { mem: { c: ['period 10, duration 3', 'rate  0, 10, 20, 30', 'delay 0, 13, 26, 39'], hl: [1, 2] } }, note: 'ForkJoinPool.commonPool().schedule(task, 1, SECONDS)   // Java 25+', m: ['both', '0, 10 … / 0, 13 …', 'no overlap'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Scheduling in one table',
      p: ['Choose between rate and delay consciously, protect every repeated task with try/catch, give the scheduler enough threads, and remember that it lives only in this one process.',
        'Next comes a pool of a very different kind: the `ForkJoinPool`, which splits large calculations into small ones and lets idle threads steal work.'],
      c: ['key', 'For work: fixed delay, try/catch, a limit on the runtime, and a metric for the last success.'], on: ['app', 'heap', 'pool', 'job'], note: 'schedule · scheduleAtFixedRate · scheduleWithFixedDelay', m: ['choose', 'calculate', 'watch'],
      table: [['', 'Fixed rate', 'Fixed delay'], ['Distance', 'start to start', 'end to start'], ['Duration 3, period 10', '0, 10, 20', '0, 13, 26'], ['Run longer than the period', 'catches up without a break', 'break stays'], ['Overlapping', 'never', 'never'], ['Exception', 'ends the series', 'ends the series'], ['Good for', 'heartbeat, measuring', 'polling, cleaning up']] },
  ],
  code: { title: 'JAVA', name: 'StartTimes.java', src: `import java.util.*;

/** Calculates the start times as a scheduler would plan them, without waiting. */
public class Main {
    static List<Integer> fixedRate(int period, int[] durations) {
        List<Integer> starts = new ArrayList<>();
        int free = 0;                                   // when the previous run has ended
        for (int i = 0; i < durations.length; i++) {
            int planned = i * period;                   // by the calendar
            int start = Math.max(planned, free);        // but never two at once
            starts.add(start);
            free = start + durations[i];
        }
        return starts;
    }

    static List<Integer> fixedDelay(int delay, int[] durations) {
        List<Integer> starts = new ArrayList<>();
        int start = 0;
        for (int d : durations) {
            starts.add(start);
            start = start + d + delay;                  // from the end of the run
        }
        return starts;
    }

    public static void main(String[] args) {
        int[][] cases = { {3, 3, 3, 3, 3}, {25, 1, 1, 1, 1}, {12, 12, 12, 12, 12} };
        for (int[] durations : cases) {
            System.out.println("durations " + Arrays.toString(durations));
            System.out.println("  rate 10:  " + fixedRate(10, durations));
            System.out.println("  delay 10: " + fixedDelay(10, durations));
        }
    }
}`, out: `durations [3, 3, 3, 3, 3]
  rate 10:  [0, 10, 20, 30, 40]
  delay 10: [0, 13, 26, 39, 52]
durations [25, 1, 1, 1, 1]
  rate 10:  [0, 25, 26, 30, 40]
  delay 10: [0, 35, 46, 57, 68]
durations [12, 12, 12, 12, 12]
  rate 10:  [0, 12, 24, 36, 48]
  delay 10: [0, 22, 44, 66, 88]` },
  codes: [
    { title: 'JAVA', name: 'Scheduler.java', noviz: true, local: 'it needs real threads and real time', src: `import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    static Runnable safe(Runnable task) {
        return () -> { try { task.run(); } catch (Exception e) { System.out.println("log: " + e.getMessage()); } };
    }

    static Duration untilNext(LocalTime time, ZonedDateTime now) {
        ZonedDateTime next = now.with(time);
        if (!next.isAfter(now)) next = now.toLocalDate().plusDays(1).atTime(time).atZone(now.getZone());
        return Duration.between(now, next);
    }

    public static void main(String[] args) throws Exception {
        var scheduler = new ScheduledThreadPoolExecutor(2);

        // unprotected: the third run throws, and the series is over
        AtomicInteger runs = new AtomicInteger();
        ScheduledFuture<?> series = scheduler.scheduleAtFixedRate(() -> {
            if (runs.incrementAndGet() == 3) throw new IllegalStateException("database away");
        }, 0, 5, TimeUnit.MILLISECONDS);
        try { series.get(); } catch (ExecutionException e) { System.out.println("ended: " + e.getCause().getMessage()); }
        Thread.sleep(60);
        System.out.println("runs: " + runs + ", done: " + series.isDone());

        // protected: the series survives
        AtomicInteger runs2 = new AtomicInteger();
        CountDownLatch six = new CountDownLatch(6);
        ScheduledFuture<?> good = scheduler.scheduleWithFixedDelay(safe(() -> {
            six.countDown();
            if (runs2.incrementAndGet() == 3) throw new IllegalStateException("database away");
        }), 0, 5, TimeUnit.MILLISECONDS);
        System.out.println("six runs: " + six.await(5, TimeUnit.SECONDS));
        good.cancel(false);

        // cancelled tasks stay in the queue, unless you say otherwise
        var other = new ScheduledThreadPoolExecutor(1);
        for (int i = 0; i < 100; i++) other.schedule(() -> { }, 1, TimeUnit.HOURS).cancel(false);
        System.out.print("left after cancel: " + other.getQueue().size());
        other.shutdownNow();
        other = new ScheduledThreadPoolExecutor(1);
        other.setRemoveOnCancelPolicy(true);
        for (int i = 0; i < 100; i++) other.schedule(() -> { }, 1, TimeUnit.HOURS).cancel(false);
        System.out.println(", with the policy: " + other.getQueue().size());
        other.shutdownNow();

        // Timer: one exception kills all of its tasks
        Timer timer = new Timer(true);
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> { });        // keep the console quiet
        timer.schedule(new TimerTask() { public void run() { throw new IllegalStateException(); } }, 0);
        Thread.sleep(100);
        try { timer.schedule(new TimerTask() { public void run() { } }, 0); }
        catch (IllegalStateException e) { System.out.println(e.getMessage()); }

        // every day at 03:00, across the beginning of summer time
        ZonedDateTime sat = ZonedDateTime.of(2027, 3, 27, 3, 0, 0, 0, ZoneId.of("Europe/Berlin"));
        System.out.println("Sat to Sun: " + untilNext(LocalTime.of(3, 0), sat).toHours() + " h, Sun to Mon: "
            + untilNext(LocalTime.of(3, 0), sat.plusDays(1)).toHours() + " h");
        scheduler.shutdown();
        System.out.println("ended: " + scheduler.awaitTermination(5, TimeUnit.SECONDS));
    }
}`, out: `ended: database away
runs: 3, done: true
log: database away
six runs: true
left after cancel: 100, with the policy: 0
Timer already cancelled.
Sat to Sun: 23 h, Sun to Mon: 24 h
ended: true` },
  ],
  quiz: [
    ['Period 10 s, each run takes 3 s. When does the third run start with `scheduleWithFixedDelay`?', ['After 20 s', 'After 23 s', 'After 26 s', 'After 30 s'], 2, '0, 13, 26: ten seconds from the end of the previous run.'],
    ['A task with `scheduleAtFixedRate` throws an exception in its third run. What follows?', ['It is never run again, without a message', 'The fourth run comes as planned', 'The scheduler is closed', 'The third run is repeated'], 0, 'Therefore put try/catch around the whole body.'],
    ['Why is “every 24 hours” not the same as “every day at 03:00”?', ['The executor counts in UTC', 'A day has leap seconds', 'nanoTime drifts', 'With the change to summer or winter time a day has 23 or 25 hours'], 3, 'Calculate the next time anew with ZonedDateTime.'],
  ],
  cheat: ['schedule: once, not before the delay.', 'Rate: start to start, catches up. Delay: end to start.', 'Runs of one task never overlap.', 'An exception ends the series: try/catch in every repeated task.', 'One thread: one slow job delays all the others.', 'Timer: one thread, one exception kills everything.', 'setRemoveOnCancelPolicy(true) with many cancelled time limits.', 'Several replicas: ShedLock, Quartz or a CronJob, and idempotent jobs.'],
}),
'fork-join': lesson({
  min: 23,
  learn: ['Split a calculation with `RecursiveTask` and `RecursiveAction`', 'Explain work stealing and the two ends of the deque', 'Write fork, compute, join in the right order', 'Choose a threshold', 'Know who shares the common pool, and why blocking there is harmful', 'Decide between ForkJoinPool, ExecutorService and CountDownLatch'],
  met: ['Action', 'Tasks', 'Workers busy'],
  boxes: [['task', 'Big task', 'grid', '0 to 1,000'], ['w1', 'Worker 1', 'gear', 'its deque'], ['w2', 'Worker 2', 'gear', 'its deque'], ['result', 'Result', 'check', 'left + right']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DEQUE OF WORKER 1', c: ['(base, oldest) 500–1000', '250–500', '125–250 (top, newest)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Eight cores, and the sum keeps only one of them busy',
      p: ['An array with 20 million values has to be processed, with a small calculation for each. A loop needs 120 ms on one core, while the others look on. You could divide the array into eight parts and give them to a pool. But if one part takes longer, seven workers wait at the end for the eighth; and with a tree or a sort, you do not even know in advance how large the parts are.',
        'The **`ForkJoinPool`** (Java 7) is made for **divide and conquer**: a task splits itself in two as long as it is too large, and combines the two results. Idle workers **steal** parts from busy ones. Parallel streams, `Arrays.parallelSort`, `CompletableFuture` and the virtual threads all rest on this pool.'],
      c: ['key', 'Divide, calculate the parts in parallel, combine. Idle workers steal work.'], on: ['task', 'w1', 'w2'], f: [['task', 'w1', 'good', 'left half'], ['task', 'w2', 'good', 'right half']], note: 'long sum = ForkJoinPool.commonPool().invoke(new Sum(array, 0, array.length));', m: ['divide', '1 → 2 → 4', 'all'], hub: [['py', 'gil-deep']] },
    { tag: 'CONCEPT', n: 'RecursiveTask', h: 'The skeleton: small enough? Otherwise split',
      p: ['Extend `RecursiveTask<V>` if there is a result, `RecursiveAction` if not, and implement `compute()`. The pattern is always the same: if the part is small enough, calculate it in a simple loop. Otherwise make two halves, `left.fork()` (puts it in the deque), `right.compute()` (does it itself at once), and `left.join()` (fetches the result).',
        'Give the subtasks **indices**, not copied arrays: `new Sum(array, lo, mid)`. The middle is calculated with `(lo + hi) >>> 1`, which is correct even for very large indices. The task should not change any shared data; it returns its result, and the parent combines. So no lock is required, and `fork`/`join` take care of the visibility.'],
      c: ['key', 'if (small) loop; else { left.fork(); r = right.compute(); return left.join() + r; }'], on: ['task', 'w1', 'result'], o: { mem: { c: ['if (hi - lo <= THRESHOLD) return loop();', 'left.fork();', 'long r = right.compute();', 'return left.join() + r;'], hl: [1, 2, 3] } }, note: 'class Sum extends RecursiveTask<Long> { protected Long compute() { … } }', m: ['fork / compute / join', '2 per split', 'busy'] },
    { tag: 'PROBLEM', n: 'The order', h: 'Three ways to write it, and only one is good',
      p: ['`left.fork(); long l = left.join(); long r = right.compute();` is **sequential**: it waits for the left half before starting on the right. It calculates correctly, so no test notices, but it uses just one core. This is the most frequent mistake with fork/join.',
        '`left.fork(); right.fork(); … join both` is correct, but wasteful: the worker puts both in the deque and gets one back out at once. The good form does one half itself. `invokeAll(left, right)` does exactly that and cannot be written in the wrong order; take it if in doubt. Rule: first all the forks, then compute, and only then join.'],
      c: ['warn', 'fork followed directly by join is a sequential program with extra cost.'], bad: ['w2'], on: ['w1'], o: { mem: { c: ['✗ l.fork(); l.join(); r.compute();', '~ l.fork(); r.fork(); r.join(); l.join();', '✓ l.fork(); r.compute(); l.join();', '✓ invokeAll(l, r);'], hl: [0, 2, 3] } }, note: 'invokeAll(left, right); return left.join() + right.join();', m: ['fork, join, compute ✗', 'the same', 'only 1'] },
    { tag: 'CONCEPT', n: 'Work stealing', h: 'Every worker has its own deque',
      p: ['An ordinary pool has one queue for all, and with millions of tiny tasks everyone fights over it. In the `ForkJoinPool` each worker has a **deque** of its own. It puts new subtasks on **top** and takes from the top too (LIFO): the newest is the smallest, and its data is still in the CPU cache. As nobody else works at this end, it costs next to nothing.',
        'If a worker has nothing left, it looks at another’s deque and steals from the **base** (FIFO). There lies the oldest, and hence the **largest**, piece, so that one theft provides work for a long time. The two ends rarely meet, so there is little conflict. The distribution adapts by itself, even with parts of very unequal duration.'],
      c: ['key', 'Own work from the top (new, small, warm in the cache). Stealing from the base (old, large).'], on: ['w1', 'w2'], f: [['w1', 'w2', 'good', 'steals 500–1000']], o: { mem: { c: ['base → 500–1000   ← worker 2 steals this', '250–500', 'top → 125–250     ← worker 1 takes this'], hl: [0, 2] } }, note: 'push/pop at the top, steal at the base', m: ['steal', '1 large one', 'all'], hub: [['sys', 'producer-consumer']] },
    { tag: 'CONCEPT', n: 'join does not sleep', h: 'Why no pool deadlock arises here',
      p: ['In a `ThreadPoolExecutor`, waiting for a task of one’s own pool leads to a standstill, as seen two lessons ago. `ForkJoinTask.join()` is cleverer: if the awaited task has not been started yet, the worker runs it **itself**, or helps with other tasks in the meantime. Only if there is nothing left to do does it really wait, and the pool can then bring in a substitute thread.',
        'So recursion to any depth works with four workers. That applies only to `join` of fork/join tasks, however. A `Thread.sleep`, a JDBC call or a `BlockingQueue.take()` in a task blocks the worker just as everywhere, and the pool does not notice. For such cases there is `ForkJoinPool.managedBlock`, but the better solution is another pool.'],
      c: ['tip', 'join helps with the work instead of sleeping. Foreign blocking is not detected.'], on: ['w1', 'w2'], o: { mem: { c: ['join(left): not started?', '  → run it myself', 'join(left): stolen, in progress?', '  → help with other tasks in the meantime'], hl: [1, 3] } }, note: 'left.join()   // no pool deadlock', m: ['join', 'helps', 'stays busy'] },
    { tag: 'CONCEPT', n: 'Threshold', h: 'Too large: idle cores. Too small: administration only',
      p: ['Splitting costs: an object, a deque operation, a join. If a part only adds three numbers, the administration is more expensive than the calculation. If the parts are too large, there is nothing to steal. The documentation recommends between 100 and 10,000 simple steps per part; another rule of thumb is four to eight parts per core.',
        'Measured on a laptop with 4 cores and 8 threads, for 20 million values with a small calculation: without splitting about 120 ms; parts of 1,000,000 or 10,000 about 33 ms; parts of 100 about 50 ms; parts of 10 about 95 ms, with 4 million task objects. So the valley is wide; anything sensible works, only the extremes are bad. And below some 100,000 simple steps in total, a plain loop usually wins.'],
      c: ['key', 'The valley is wide: 1,000 to 10,000 elements per part is nearly always fine. Then measure.'], on: ['task'], o: { mem: { c: ['1 part          ~120 ms', '10,000 each     ~33 ms', '100 each        ~50 ms', '10 each         ~95 ms'], hl: [1] } }, note: 'static final int THRESHOLD = 10_000;', m: ['split', '4,095', '8 of 8'] },
    { tag: 'CONCEPT', n: 'Common pool', h: 'One pool for the whole JVM',
      p: ['`ForkJoinPool.commonPool()` is created on first use and belongs to everybody: all parallel streams, all `CompletableFuture.supplyAsync` without an executor, `Arrays.parallelSort`, and libraries you know nothing of. Its parallelism is the number of processors **minus one**, as the calling thread helps. Its threads are daemons, and `shutdown()` on it has no effect.',
        'Therefore: never block in the common pool. If a parallel stream with 200 ms of HTTP per element occupies all seven workers, **every** other parallel stream of the application waits too. In a container with one CPU, the common pool has practically no parallelism at all. The size can be set with `-Djava.util.concurrent.ForkJoinPool.common.parallelism=…`.'],
      c: ['warn', 'The common pool is shared by everyone. Only short computing tasks, never waiting.'], on: ['w1', 'w2'], bad: ['task'], o: { mem: { c: ['parallel streams', 'CompletableFuture.supplyAsync', 'Arrays.parallelSort', 'libraries …'], hl: [0, 1] } }, note: 'ForkJoinPool.getCommonPoolParallelism()   // cores - 1', m: ['shared', 'from everywhere', 'cores - 1'], hub: [['docker', 'resources']] },
    { tag: 'CONCEPT', n: 'Arrays, streams', h: 'Usually you do not write it yourself',
      p: ['For sums, filtering and grouping of arrays and lists, `parallel()` on a stream suffices; it splits with a `Spliterator` and uses the same pool. `Arrays.parallelSort` sorts large arrays in parallel, `Arrays.parallelPrefix` calculates running totals, `parallelSetAll` fills. Below 8,192 elements, `parallelSort` sorts sequentially by itself.',
        'Your own `RecursiveTask` is worthwhile if the problem is a **tree** or splits irregularly: folders with subfolders, a game tree, image areas, a matrix, a merge sort with its own merging. There a stream does not know how to divide, while recursion expresses it directly.'],
      c: ['tip', 'Regular data: parallel stream. Trees and irregular parts: RecursiveTask.'], on: ['task', 'result'], o: { mem: { c: ['LongStream.of(a).parallel().sum()', 'Arrays.parallelSort(a)', 'RecursiveTask: folder tree, quicksort, game tree'], hl: [0, 2] } }, note: 'Arrays.parallelSort(prices);', m: ['ready-made', 'automatic', 'common pool'] },
    { tag: 'CONCEPT', n: 'Async mode', h: 'The second face: an event pool',
      p: ['With `asyncMode = true`, each worker takes its own tasks from the base too, i.e. FIFO, first come, first served. That suits events that nobody joins. `Executors.newWorkStealingPool()` builds such a pool, and the scheduler of the **virtual threads** is a FIFO `ForkJoinPool` too, separate from the common pool, with as many carriers as processors.',
        'Since Java 25 the pool also implements `ScheduledExecutorService`, so `schedule(…)` works, and there is `submitWithTimeout`. As an `ExecutorService` it accepts ordinary `Runnable` and `Callable` as well. But beware: the order of completion is open, there is no bounded queue, and the threads are daemons, so the JVM does not wait for them at the end of `main`.'],
      c: ['key', 'Virtual threads run on a ForkJoinPool of their own in FIFO mode, not on the common pool.'], v: 'schedule: Java 25', on: ['w1', 'w2'], o: { mem: { c: ['LIFO (default): divide and conquer', 'FIFO (asyncMode): events, virtual threads'], hl: [1] } }, note: 'Executors.newWorkStealingPool()', m: ['async', 'FIFO', 'daemon threads'] },
    { tag: 'TRADE-OFF', n: 'Three tools', h: 'ForkJoinPool, ExecutorService or CountDownLatch?',
      p: ['A favourite interview question, though it compares unlike things. An **ExecutorService** with a fixed pool runs **independent** tasks: requests, emails, files. A **ForkJoinPool** is an executor as well, but specialised in tasks that **create subtasks and wait for them**. A **CountDownLatch** runs nothing at all; it only lets threads **wait** until a counter is zero.',
        'So they are combined, rather than exchanged: ten tasks in an executor, and a latch as the signal that all are ready. If you want to wait for the **results**, use futures with `invokeAll`, not a latch. If a task splits itself up, take fork/join. If the tasks wait for the network, take virtual threads, and neither of the pools.'],
      c: ['key', 'Executor: runs independent tasks. Fork/join: splits one calculation. Latch: only waits.'], on: ['task', 'result'], o: { mem: { c: ['email to 500 customers → ExecutorService', 'sort 50 million numbers → ForkJoinPool', 'start when 3 services are ready → CountDownLatch'], hl: [0, 1, 2] } }, note: 'independent · divisible · waiting only', m: ['choose', '-', '-'],
      table: [['', 'ExecutorService (fixed)', 'ForkJoinPool', 'CountDownLatch'], ['Purpose', 'run independent tasks', 'split one calculation', 'wait for n events'], ['Runs code?', 'yes', 'yes', 'no'], ['Queue', 'one shared', 'one deque per worker + stealing', 'none'], ['Waiting for subtasks', 'pool deadlock possible', 'join helps with the work', 'blocks the thread'], ['Reusable', 'yes', 'yes', 'no, once only'], ['Best for', 'requests, I/O with a limit', 'pure computing, recursion', 'start and finish signals']] },
    { tag: 'CASE', n: 'Folder size', h: 'A tree nobody can divide in advance',
      p: ['How much space does a folder take, with all its subfolders? One has 3 files, the next 80,000. A fixed division among eight workers would be hopeless. With fork/join, each folder is a task: it forks one task per subfolder, adds up its own files, and then joins all the subtasks. Whoever is finished steals the next folder.',
        'The result is a single number per task, with no shared counter. Note that reading folders is I/O; with a local SSD that is tolerable, with a network drive it is not, as the workers would wait. There virtual threads are the better choice: one per folder, the same recursive structure, and a semaphore so that the server is not flooded.'],
      c: ['tip', 'Join in the reverse order of the forks: the last one forked is on top of one’s own deque.'], on: ['task', 'w1', 'w2', 'result'], f: [['w1', 'result', 'good', '2 GB'], ['w2', 'result', 'good', '5 GB']], o: { mem: { c: ['/docs → fork /a, /b, /c', 'own files: 120 MB', 'join /c, /b, /a', 'sum'], hl: [0, 2] } }, note: 'for (Size s : subfolders) s.fork(); … total += s.join();', m: ['recursive', '1 per folder', 'balanced'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about fork/join',
      p: ['“Why does a worker take from the top and a thief from the base?” Cache and small pieces for itself, large pieces and little conflict for the thief. “What is wrong with fork, join, compute?” It is sequential. “How does a parallel stream get into a pool of your own?” With `pool.submit(() -> list.parallelStream()…).get()` the parts run in this pool; it works, but is an implementation detail, not a promise.',
        '“How does the speedup look?” In the measurement 120 to 33 ms, i.e. about 3.6 times on four real cores; the eight hardware threads do not make it eight times. Why never more, the last lesson explains with Amdahl’s law. “What about exceptions?” `invoke` and `join` throw them again in the caller, so an error in a subtask is not lost.'],
      c: ['key', 'The speedup follows the real cores, not the number of hardware threads.'], on: ['w1', 'w2'], o: { mem: { c: ['1 thread: 120 ms', '4 cores / 8 threads: 33 ms', 'speedup ≈ 3.6, not 8'], hl: [2] } }, note: 'pool.submit(() -> list.parallelStream().map(this::heavy).toList()).get()', m: ['-', '-', '≈ 3.6 ×'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Fork/join in one table',
      p: ['Fork/join is the engine behind parallel streams. Write it yourself for recursive, irregular problems of pure computing, with a sensible threshold and the order fork, compute, join.',
        'Next comes the tool for the other half of the world, where tasks do not compute but wait for each other: `CompletableFuture`, with which chains of asynchronous steps are put together without blocking a thread.'],
      c: ['key', 'Computing that divides: fork/join. Waiting: something else.'], on: ['task', 'w1', 'w2', 'result'], note: 'fork · compute · join', m: ['know it', 'threshold', 'cores'],
      table: [['Rule', 'Reason'], ['fork, compute, join, or invokeAll(l, r)', 'fork + join directly is sequential'], ['Threshold 1,000 to 10,000', 'below it the administration dominates'], ['Indices instead of copies', 'copying costs time and memory'], ['Never block', 'workers are few, and the common pool is shared'], ['No shared counters', 'return results and combine them'], ['Streams first', 'less code for regular data']] },
  ],
  code: { title: 'JAVA', name: 'ForkJoinSum.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.stream.*;

public class Main {
    static class Sum extends RecursiveTask<Long> {
        static final LongAdder tasks = new LongAdder();
        final int[] a; final int lo, hi, threshold;
        Sum(int[] a, int lo, int hi, int threshold) { this.a = a; this.lo = lo; this.hi = hi; this.threshold = threshold; }

        @Override protected Long compute() {
            tasks.increment();
            if (hi - lo <= threshold) {                       // small enough: a plain loop
                long sum = 0;
                for (int i = lo; i < hi; i++) sum += a[i];
                return sum;
            }
            int mid = (lo + hi) >>> 1;
            Sum left = new Sum(a, lo, mid, threshold), right = new Sum(a, mid, hi, threshold);
            left.fork();                                      // somebody may steal this half
            long r = right.compute();                         // I do this one myself
            return left.join() + r;
        }
    }

    /** No result, works directly in the array. */
    static class Sort extends RecursiveAction {
        final int[] a; final int lo, hi;
        Sort(int[] a, int lo, int hi) { this.a = a; this.lo = lo; this.hi = hi; }
        @Override protected void compute() {
            if (hi - lo <= 1_000) { Arrays.sort(a, lo, hi); return; }
            int mid = (lo + hi) >>> 1;
            invokeAll(new Sort(a, lo, mid), new Sort(a, mid, hi));      // both halves, in the right order
            int[] left = Arrays.copyOfRange(a, lo, mid);                // merge
            for (int i = 0, r = mid, k = lo; i < left.length; k++)
                a[k] = r < hi && a[r] < left[i] ? a[r++] : left[i++];
        }
    }

    public static void main(String[] args) {
        int[] a = IntStream.rangeClosed(1, 1_000_000).toArray();
        ForkJoinPool pool = ForkJoinPool.commonPool();
        for (int threshold : new int[] {1_000_000, 100_000, 10_000}) {
            Sum.tasks.reset();
            System.out.println("threshold " + threshold + ": sum " + pool.invoke(new Sum(a, 0, a.length, threshold)) + ", tasks " + Sum.tasks);
        }

        int[] b = new Random(1).ints(200_000).toArray(), expected = b.clone();
        Arrays.sort(expected);
        pool.invoke(new Sort(b, 0, b.length));
        System.out.println("sorted: " + Arrays.equals(b, expected));

        // the same sum without a class of our own
        System.out.println("stream: " + Arrays.stream(a).parallel().asLongStream().sum());

        // an error in a subtask arrives in the caller
        try { pool.invoke(new RecursiveAction() { protected void compute() { throw new IllegalStateException("part 7"); } }); }
        catch (IllegalStateException e) { System.out.println("error arrives: " + e.getMessage().contains("part 7")); }
    }
}`, out: `threshold 1000000: sum 500000500000, tasks 1
threshold 100000: sum 500000500000, tasks 31
threshold 10000: sum 500000500000, tasks 255
sorted: true
stream: 500000500000
error arrives: true` },
  codes: [
    { title: 'JAVA', name: 'WorkStealing.java', src: `import java.util.*;

/** Work stealing in slow motion: two workers, one step each per round. */
public class Main {
    record Part(int lo, int hi) {
        int size() { return hi - lo; }
        public String toString() { return lo + "-" + hi; }
    }
    static final int THRESHOLD = 125;

    public static void main(String[] args) {
        List<Deque<Part>> deques = List.of(new ArrayDeque<>(), new ArrayDeque<>());
        Part[] current = { new Part(0, 1000), null };
        int[] computed = new int[2];
        for (int round = 1; current[0] != null || current[1] != null || !deques.get(0).isEmpty() || !deques.get(1).isEmpty(); round++) {
            StringBuilder line = new StringBuilder("round " + round + ":");
            for (int w = 0; w < 2; w++) {
                Deque<Part> own = deques.get(w), other = deques.get(1 - w);
                if (current[w] == null && !own.isEmpty()) current[w] = own.pollLast();         // top: newest, small
                if (current[w] == null && !other.isEmpty()) {
                    current[w] = other.pollFirst();                                            // base: oldest, large
                    line.append("  W").append(w + 1).append(" steals ").append(current[w]);
                    continue;
                }
                if (current[w] == null) { line.append("  W").append(w + 1).append(" idle"); continue; }
                Part p = current[w];
                if (p.size() > THRESHOLD) {
                    int mid = (p.lo() + p.hi()) >>> 1;
                    own.addLast(new Part(mid, p.hi()));                                         // fork
                    current[w] = new Part(p.lo(), mid);                                         // go on myself
                    line.append("  W").append(w + 1).append(" splits ").append(p);
                } else {
                    computed[w] += p.size();
                    current[w] = null;
                    line.append("  W").append(w + 1).append(" computes ").append(p);
                }
            }
            System.out.println(line);
        }
        System.out.println("computed: W1 " + computed[0] + ", W2 " + computed[1]);
    }
}`, out: `round 1:  W1 splits 0-1000  W2 steals 500-1000
round 2:  W1 splits 0-500  W2 splits 500-1000
round 3:  W1 splits 0-250  W2 splits 500-750
round 4:  W1 computes 0-125  W2 computes 500-625
round 5:  W1 computes 125-250  W2 computes 625-750
round 6:  W1 splits 250-500  W2 splits 750-1000
round 7:  W1 computes 250-375  W2 computes 750-875
round 8:  W1 computes 375-500  W2 computes 875-1000
computed: W1 500, W2 500` },
  ],
  quiz: [
    ['What is wrong with `left.fork(); long l = left.join(); long r = right.compute();`?', ['The result is wrong', 'It leads to a deadlock', 'It is sequential: the right half begins only when the left is done', 'Nothing'], 2, 'fork, compute, join, or simply invokeAll(left, right).'],
    ['Which piece does an idle worker steal?', ['The newest from the top', 'A random one', 'The smallest', 'The oldest from the base, usually the largest'], 3, 'So one theft provides work for a long time.'],
    ['Why must you not make HTTP calls in a parallel stream?', ['It uses the common pool, whose few workers would be blocked for everybody', 'Streams cannot throw exceptions', 'The order is lost', 'HttpClient is not thread-safe'], 0, 'Use virtual threads or an executor of your own.'],
  ],
  cheat: ['RecursiveTask<V>: with a result. RecursiveAction: without.', 'fork, compute, join. Never fork, join, compute.', 'Own deque from the top, stealing from the base.', 'join helps with the work, so no pool deadlock.', 'Threshold 1,000 to 10,000 simple steps.', 'Common pool: cores - 1, daemon, shared by everyone, never block.', 'Executor runs, fork/join splits, latch only waits.', 'Regular data: parallel stream instead of your own task.'],
}),
'completable-future': lesson({
  min: 27,
  learn: ['Chain steps with `thenApply`, `thenCompose` and `thenCombine`', 'Tell `map` from `flatMap` in the asynchronous world', 'Wait for many futures with `allOf` and `anyOf`', 'Handle errors with `exceptionally`, `handle` and `whenComplete`', 'Set time limits, and know that `cancel` stops nothing', 'Choose the executor, and say which thread runs which step'],
  met: ['Method', 'Result type', 'Runs in'],
  boxes: [['start', 'supplyAsync', 'play', 'load customer'], ['next', 'thenCompose', 'route', 'load orders'], ['other', 'thenCombine', 'layers', 'plus exchange rate'], ['end', 'Result', 'check', 'or an error']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CHAIN', c: ['customer: done', 'orders: running', 'rate: running', 'invoice: waits for both'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'First the customer, then the orders, and the exchange rate at the same time',
      p: ['An invoice needs the customer, then their orders (for which the customer number is necessary), and the exchange rate, which depends on nothing. With `Future`, you must stop at `customer.get()` before asking for the orders. The thread does nothing but wait, and with four levels of dependency the code becomes a mixture of `submit` and `get` in which nobody sees what can run in parallel.',
        '**`CompletableFuture`** (Java 8) turns this round: you do not fetch the result, but say **what should happen with it** once it is there. The steps form a chain or a graph, and no thread waits in between. JavaScript has the same idea with `Promise.then`. In addition you can complete such a future yourself, from a callback for example, hence the name.'],
      c: ['key', 'Future: wait for the result. CompletableFuture: say what happens next.'], on: ['start', 'next', 'other', 'end'], f: [['start', 'next', 'good', 'customer'], ['next', 'end', 'good', 'orders'], ['other', 'end', 'good', 'rate']], note: 'customer.thenCompose(c -> orders(c.id())).thenCombine(rate, Invoice::new)', m: ['a chain', 'CF<Invoice>', 'a pool'], hub: [['fast', 'async-await'], ['py', 'asyncio-internals']] },
    { tag: 'CONCEPT', n: 'Starting', h: '`supplyAsync`, and who pays for the work',
      p: ['`CompletableFuture.supplyAsync(() -> load(id))` runs the supplier in another thread and returns at once. `runAsync` is the variant without a result. Without a second argument the work goes to the **common pool**, which the whole JVM shares and whose size is the number of processors minus one. For waiting work, such as HTTP or JDBC, that is wrong.',
        'So always pass your own executor: `supplyAsync(() -> load(id), pool)`. With Java 21+ `Executors.newVirtualThreadPerTaskExecutor()` suits well. For tests and for values already known there is `completedFuture(v)`, and for errors `failedFuture(e)`. And `new CompletableFuture<>()` is one that nobody has completed yet; `complete(v)` does so from any thread.'],
      c: ['warn', 'supplyAsync without an executor = common pool. Never for blocking calls.'], on: ['start'], o: { mem: { c: ['supplyAsync(f)        → common pool', 'supplyAsync(f, pool)  → your pool', 'completedFuture(v)    → already done', 'new CompletableFuture → complete(v) by hand'], hl: [0, 1] } }, note: 'CompletableFuture.supplyAsync(() -> loadCustomer(7), pool)', m: ['supplyAsync', 'CF<Customer>', 'the executor given'] },
    { tag: 'CONCEPT', n: 'thenApply', h: 'Convert the result: `map`',
      p: ['`thenApply(f)` takes the result, applies an ordinary function to it and returns a **new** future with the new value. `thenAccept(c)` consumes it and gives `CompletableFuture<Void>`. `thenRun(r)` does not even look at it. The original future remains unchanged, so you can attach several steps to the same one, and they all run.',
        'Beware, as with streams: the returned future is the continuation. Whoever writes `f.thenApply(x -> x + 1); f.join();` gets the **old** value and loses any error of the step. Always work with the return value.'],
      c: ['key', 'thenApply: T → U. thenAccept: T → nothing. thenRun: nothing → nothing.'], on: ['start', 'next'], f: [['start', 'next', 'good', 'T → U']], o: { mem: { c: ['CF<Customer>', '  .thenApply(Customer::name)   → CF<String>', '  .thenAccept(log::info)       → CF<Void>'], hl: [1] } }, note: 'customer.thenApply(Customer::name)', m: ['thenApply', 'CF<String>', 'see step 8'] },
    { tag: 'CONCEPT', n: 'thenCompose', h: 'The next step is asynchronous itself: `flatMap`',
      p: ['`loadOrders(customer)` itself returns a `CompletableFuture<List<Order>>`. With `thenApply` you would get a `CompletableFuture<CompletableFuture<List<Order>>>`: a future in a future, and `join` gives the inner one, not the orders. `thenCompose` flattens that: it waits for the inner one and passes on its value.',
        'The rule is the same as for `Optional` and streams: if the function returns an ordinary value, `thenApply` (`map`); if it returns a future, `thenCompose` (`flatMap`). It is the most popular interview question on this topic. `thenCompose` makes the steps run **one after the other**, because the second needs the result of the first.'],
      c: ['key', 'Function returns a value → thenApply. Function returns a future → thenCompose.'], on: ['start', 'next'], f: [['start', 'next', 'good', 'customer.id']], o: { mem: { c: ['thenApply(c -> orders(c))    → CF<CF<List>> ✗', 'thenCompose(c -> orders(c))  → CF<List> ✓'], hl: [1] } }, note: 'customer.thenCompose(c -> loadOrders(c.id()))', m: ['thenCompose', 'CF<List<Order>>', 'one after the other'], table: [['', 'Value', 'Wrapper'], ['Optional', 'map', 'flatMap'], ['Stream', 'map', 'flatMap'], ['CompletableFuture', 'thenApply', 'thenCompose']] },
    { tag: 'CONCEPT', n: 'thenCombine', h: 'Two independent results',
      p: ['Orders and exchange rate have nothing to do with each other, so both should run **at the same time**: `orders.thenCombine(rate, (o, r) -> total(o, r))` waits for both and calls the function with the two values. If orders take 200 ms and the rate 150, the result is there after 200, not 350.',
        'What matters is that both have been **started** before combining. The following is accidentally sequential: `orders().join()` in one line and `rate()` in the next. First start all the futures and store them in variables, then combine. There are also `thenAcceptBoth`, `runAfterBoth` and, for the first of two, `applyToEither`.'],
      c: ['tip', 'First start everything independent, then combine. A join between the starts destroys the parallelism.'], on: ['next', 'other', 'end'], f: [['next', 'end', 'good', '200 ms'], ['other', 'end', 'good', '150 ms']], o: { mem: { c: ['orders ████████ 200 ms', 'rate   ██████ 150 ms', 'together: 200 ms'], hl: [2] } }, note: 'orders.thenCombine(rate, (o, r) -> new Invoice(o, r))', m: ['thenCombine', 'CF<Invoice>', 'both in parallel'] },
    { tag: 'CONCEPT', n: 'allOf, anyOf', h: 'Waiting for a whole list',
      p: ['`CompletableFuture.allOf(a, b, c)` is done when **all** are done. Its type is `CompletableFuture<Void>`, so it does not deliver the values; you fetch them afterwards from the individual futures with `join`, which does not wait any more then. If one fails, so does `allOf`, but only after all have ended; the others are not cancelled.',
        '`anyOf(a, b, c)` is done as soon as the **first** is done, whether with a value or with an **error**. This differs from `invokeAny`, which waits for the first success. The result type is `CompletableFuture<Object>`. If you want “the first that succeeds”, you need a future of your own, which each successful one completes with `complete`.'],
      c: ['warn', 'anyOf also accepts an error as the first result. invokeAny does not.'], on: ['start', 'next', 'other', 'end'], o: { mem: { c: ['var all = CompletableFuture.allOf(list.toArray(CompletableFuture[]::new));', 'all.thenApply(v -> list.stream().map(CompletableFuture::join).toList());'], hl: [1] } }, note: 'CompletableFuture[]::new', m: ['allOf / anyOf', 'CF<Void> / CF<Object>', 'in parallel'] },
    { tag: 'PROBLEM', n: 'Errors', h: 'Three ways to deal with failure',
      p: ['If a step throws, all the steps that follow are **skipped** until one deals with errors. `exceptionally(e -> substitute)` supplies a substitute value. `handle((v, e) -> …)` is always called, with a value **or** an error, and returns something new. `whenComplete((v, e) -> …)` is always called too, but only watches: value or error go on unchanged. Use it for logging and closing.',
        'Mind the wrapping. The exception that arrives is often a `CompletionException` with the original as its cause, but directly at a future that was completed with `completeExceptionally` it is the original. So do not rely on it and unwrap: `Throwable c = e instanceof CompletionException ? e.getCause() : e;`. `join` throws `CompletionException` (unchecked), `get` `ExecutionException` (checked).'],
      c: ['key', 'exceptionally = catch with a substitute. handle = both cases. whenComplete = finally, only watching.'], bad: ['next'], on: ['end'], f: [['next', 'end', 'bad', 'exception']], o: { mem: { c: ['exceptionally(e → v)   only on an error', 'handle((v, e) → r)     always, new result', 'whenComplete((v, e))   always, result unchanged'], hl: [0, 1, 2] } }, note: '.exceptionally(e -> List.of())', m: ['3 ways', 'substitute', 'skipped steps'], table: [['Method', 'Called', 'Result'], ['exceptionally', 'only on an error', 'substitute value'], ['handle', 'always', 'new value'], ['whenComplete', 'always', 'unchanged'], ['exceptionallyCompose (12)', 'only on an error', 'another future']] },
    { tag: 'CONCEPT', n: 'Which thread', h: '`thenApply` or `thenApplyAsync`?',
      p: ['`thenApply(f)` without `Async`: if the previous step is still running, `f` is run by the thread that **completes** it. If it is already finished, `f` runs at once **in the calling thread**. So it depends on the timing. For short conversions that does not matter. A slow or blocking function, however, can thus hold up the thread of an HTTP client or your own request thread.',
        '`thenApplyAsync(f)` always hands over to the common pool, `thenApplyAsync(f, pool)` to yours. Rule: short and pure calculation without `Async`; everything that takes time or waits with `Async` **and** an executor. `ThreadLocal`s, the signed-in user and the transaction do not travel along, which affects Spring Security and `@Transactional`.'],
      c: ['warn', 'Without Async, the step runs either in the completing thread or in yours. Never block there.'], on: ['start', 'next'], o: { mem: { c: ['thenApply(f)            → completing or calling thread', 'thenApplyAsync(f)       → common pool', 'thenApplyAsync(f, pool) → pool'], hl: [0, 2] } }, note: '.thenApplyAsync(this::renderPdf, cpuPool)', m: ['…Async', '-', 'chosen by you'], hub: [['fast', 'async-pitfalls']] },
    { tag: 'CONCEPT', n: 'Time limits', h: '`orTimeout`, `completeOnTimeout`, and an ineffective `cancel`',
      p: ['Since Java 9 `orTimeout(2, SECONDS)` ends the future with a `TimeoutException` if it is not done in time, and `completeOnTimeout(substitute, 2, SECONDS)` with a substitute value. Neither needs a waiting thread. After an HTTP call that belongs in every chain, otherwise a service that never answers leaves the future open for ever.',
        'But: the time limit only completes the **future**. The work behind it runs on. `cancel(true)` is no different here: the parameter has no effect, since a `CompletableFuture` does not know which thread is working on it. So the pool remains occupied. Therefore set the time limit at the source as well, such as the `timeout` of the `HttpRequest` or the JDBC query.'],
      c: ['warn', 'CompletableFuture.cancel(true) interrupts nobody. Set the time limit at the client too.'], v: 'Java 9', on: ['next', 'end'], bad: ['start'], o: { mem: { c: ['orTimeout          → TimeoutException', 'completeOnTimeout  → substitute value', 'the work itself    → runs on!'], hl: [2] } }, note: '.completeOnTimeout(STANDARD_RATE, 300, MILLISECONDS)', m: ['orTimeout', 'error / substitute', 'not stopped'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Bridging callbacks', h: 'Completing a future by hand',
      p: ['Many older libraries work with callbacks: `client.send(message, (reply, error) -> …)`. With an empty future you make a chain of it: create it, start the call, and in the callback call `complete(reply)` or `completeExceptionally(error)`. The caller can then work with `thenApply` as usual.',
        'Only the **first** completion counts; `complete` returns `false` if somebody else was faster. That is exactly what makes “the first success wins” and time limits possible. One obligation remains: in **every** path the future must be completed, including the error path. A forgotten one leaves whoever calls `join` waiting for ever, without any hint in the log.'],
      c: ['key', 'complete works only once. Every path must complete the future, the error path too.'], on: ['start', 'end'], f: [['start', 'end', 'good', 'callback']], o: { mem: { c: ['var f = new CompletableFuture<Reply>();', 'client.send(m, (r, e) -> {', '  if (e != null) f.completeExceptionally(e);', '  else f.complete(r); });'], hl: [2, 3] } }, note: 'return f;', m: ['complete', 'CF<Reply>', 'the callback thread'] },
    { tag: 'CASE', n: 'Many calls', h: 'A thousand products, but at most 20 at once',
      p: ['`ids.stream().map(id -> supplyAsync(() -> load(id), pool)).map(CompletableFuture::join).toList()` looks parallel and is **sequential**: streams are lazy, so each element goes through both steps before the next begins. Start all of them first, i.e. end the stream with `toList()`, and only then `join` in a second stream.',
        'With a thousand products, a thousand requests then go out at the same moment, and the other service answers with 429. Limit it: with a pool of 20 threads or, with virtual threads, a `Semaphore(20)` around the call. And decide what a single failure means: `exceptionally` per element for a partial result, or letting `allOf` fail for everything.'],
      c: ['warn', 'map(supplyAsync).map(join) in one stream is sequential. Collect the futures first.'], on: ['start', 'end'], bad: ['next'], o: { mem: { c: ['✗ .map(start).map(join).toList()', '✓ var fs = ids.stream().map(start).toList();', '  fs.stream().map(CompletableFuture::join).toList()'], hl: [0, 1] } }, note: 'Semaphore(20)', m: ['two streams', 'List<Product>', 'at most 20'], hub: [['sys', 'rate-limiting']] },
    { tag: 'TRADE-OFF', n: 'Or virtual threads?', h: 'When the chain is no longer worthwhile',
      p: ['`CompletableFuture` has its price: stack traces show the inside of the JDK instead of your call, the debugger jumps, loops and `try/catch` have to be rebuilt with methods, and the colour spreads: if one method returns a future, so do all its callers. With **virtual threads** (Java 21) blocking has become cheap. The same invoice is then written with `submit` and `get`, in ordinary lines.',
        'Still, it remains valuable: if libraries return it anyway (`HttpClient.sendAsync`, Kafka, the AWS SDK), for bridging callbacks, for “whoever is first”, and for a few independent calls in a method. For new code with many steps that wait, first consider virtual threads, and later structured concurrency.'],
      c: ['tip', 'Combine a few results: CompletableFuture. Long sequences with conditions and loops: virtual threads.'], v: 'virtual threads: Java 21', on: ['start', 'next', 'other', 'end'], o: { mem: { c: ['var c = pool.submit(() -> customer(7));', 'var r = pool.submit(() -> rate("INR"));', 'var o = orders(c.get().id());', 'return new Invoice(o, r.get());'], hl: [0, 1] } }, note: 'try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { … }', m: ['get', 'Invoice', 'virtual'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about CompletableFuture',
      p: ['“`thenApply` or `thenCompose`?” map or flatMap. “`thenApply` or `thenApplyAsync`?” The thread. “`get` or `join`?” Checked or unchecked exception; `join` suits lambdas. “`exceptionally`, `handle`, `whenComplete`?” Substitute, both, only watching. “Difference from `Future`?” Chains, combining, completing by hand, error handling.',
        'A practical one: “Three suppliers give prices; return the lowest one that arrives within 500 ms.” Start all three with an executor; each gets `completeOnTimeout(null, 500, MILLISECONDS)` and `exceptionally(e -> null)`; then `allOf`, and from the results that are not `null`, the minimum. Exactly this is one of the coding questions.'],
      c: ['key', 'Error handling and time limit per call, then allOf, then evaluate.'], on: ['start', 'other', 'end'], o: { mem: { c: ['supplier A 120 ms: 4,990', 'supplier B 300 ms: 4,750  ← lowest', 'supplier C > 500 ms: null'], hl: [1] } }, note: 'price(s).completeOnTimeout(null, 500, MILLISECONDS).exceptionally(e -> null)', m: ['allOf', 'minimum', 'within 500 ms'] },
    { tag: 'RECAP', n: 'Rule table', h: 'CompletableFuture in one table',
      p: ['Start with an executor of your own, chain with `thenApply` and `thenCompose`, combine with `thenCombine` and `allOf`, and end every chain with a time limit and error handling. Only at the very edge of the application do you `join`.',
        'The last lesson of this module steps back and asks what all the threads can achieve at best: the difference between concurrency and parallelism, and the law that limits every speedup.'],
      c: ['key', 'Value → thenApply. Future → thenCompose. Two → thenCombine. Many → allOf.'], on: ['start', 'next', 'other', 'end'], note: 'supplyAsync(…, pool) … .orTimeout(…) … .exceptionally(…)', m: ['know them', 'watch the type', 'your executor'],
      table: [['Wish', 'Method'], ['start with a result', 'supplyAsync(f, pool)'], ['convert', 'thenApply'], ['next asynchronous step', 'thenCompose'], ['combine two', 'thenCombine'], ['wait for all', 'allOf + join'], ['first of several', 'anyOf (an error counts too)'], ['substitute on an error', 'exceptionally'], ['log only', 'whenComplete'], ['time limit', 'orTimeout, completeOnTimeout']] },
  ],
  code: { title: 'JAVA', name: 'Invoice.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    record Customer(int id, String name) { }
    record Order(String item, int cents) { }

    static final ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();

    static <T> CompletableFuture<T> call(long millis, Callable<T> work) {
        return CompletableFuture.supplyAsync(() -> {
            try { Thread.sleep(millis); return work.call(); }
            catch (RuntimeException e) { throw e; }
            catch (Exception e) { throw new CompletionException(e); }
        }, pool);
    }
    static CompletableFuture<Customer> customer(int id) {
        return call(30, () -> { if (id < 0) throw new NoSuchElementException("customer " + id); return new Customer(id, "Asha"); });
    }
    static CompletableFuture<List<Order>> orders(Customer c) { return call(20, () -> List.of(new Order("lamp", 4_000), new Order("desk", 21_000))); }
    static CompletableFuture<Double> rate(long millis) { return call(millis, () -> 90.5); }

    static CompletableFuture<String> invoice(int id, long rateMillis) {
        CompletableFuture<Double> rate = rate(rateMillis)                              // started at once, independent
            .completeOnTimeout(90.0, 1, TimeUnit.SECONDS);
        return customer(id)
            .thenCompose(c -> orders(c)                                               // needs the customer
                .thenApply(os -> os.stream().mapToInt(Order::cents).sum())            // converts
                .thenCombine(rate, (cents, r) -> c.name() + ": " + Math.round(cents * r / 100) + " INR"));
    }

    static Throwable unwrap(Throwable t) { return t instanceof CompletionException && t.getCause() != null ? t.getCause() : t; }

    public static void main(String[] args) {
        System.out.println(invoice(7, 10).join());
        System.out.println(invoice(7, 60_000).join() + "  (standard rate)");
        System.out.println(invoice(-1, 10).exceptionally(e -> "no invoice: " + unwrap(e).getMessage()).join());

        // many at once: first start all, then join
        List<CompletableFuture<String>> all = List.of(1, 2, -3, 4).stream()
            .map(id -> customer(id).thenApply(c -> c.name() + c.id()).exceptionally(e -> "?")).toList();
        System.out.println(CompletableFuture.allOf(all.toArray(CompletableFuture[]::new))
            .thenApply(v -> all.stream().map(CompletableFuture::join).toList()).join());

        // future in a future
        Object wrong = customer(7).thenApply(Main::orders).join();
        Object right = customer(7).thenCompose(Main::orders).join();
        System.out.println((wrong instanceof CompletableFuture) + " " + (right instanceof List));
    }
}`, out: `Asha: 22625 INR
Asha: 22500 INR  (standard rate)
no invoice: customer -1
[Asha1, Asha2, ?, Asha4]
true true` },
  codes: [
    { title: 'JAVA', name: 'ErrorsAndThreads.java', noviz: true, local: 'it needs real threads', src: `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    static String name(Throwable t) {
        return t.getClass().getSimpleName() + (t.getCause() == null ? "" : " <- " + t.getCause().getClass().getSimpleName());
    }

    public static void main(String[] args) throws Exception {
        // steps after an error are skipped until one handles it
        StringBuffer log = new StringBuffer();
        int r = CompletableFuture.supplyAsync(() -> "12x")
            .thenApply(s -> { log.append("parse "); return Integer.parseInt(s); })
            .thenApply(n -> { log.append("double "); return n * 2; })
            .whenComplete((v, e) -> log.append("seen:" + (e != null) + " "))
            .exceptionally(e -> { log.append("substitute "); return 0; })
            .thenApply(n -> { log.append("plus "); return n + 1; }).join();
        System.out.println(log + "= " + r);

        // the exception is sometimes wrapped, sometimes not
        CompletableFuture<Integer> failed = CompletableFuture.failedFuture(new IllegalStateException("x"));
        failed.exceptionally(e -> { System.out.println("direct:     " + name(e)); return 0; });
        failed.thenApply(n -> n + 1).exceptionally(e -> { System.out.println("one later:  " + name(e)); return 0; });
        try { failed.join(); } catch (CompletionException e) { System.out.println("join:       " + name(e)); }
        try { failed.get(); } catch (ExecutionException e) { System.out.println("get:        " + name(e)); }

        // which thread?
        ExecutorService pool = Executors.newSingleThreadExecutor(Thread.ofPlatform().name("my-pool").factory());
        var done = CompletableFuture.completedFuture(1);
        System.out.println("thenApply on a finished one: " + done.thenApply(x -> Thread.currentThread().getName()).join());
        System.out.println("thenApplyAsync with a pool:  " + done.thenApplyAsync(x -> Thread.currentThread().getName(), pool).join());

        // time limit and cancel do not stop the work
        CountDownLatch started = new CountDownLatch(1), finished = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        var work = CompletableFuture.supplyAsync(() -> {
            started.countDown();
            try { Thread.sleep(100); } catch (InterruptedException e) { interrupted.set(true); }
            finished.countDown();
            return "value";
        }, pool);
        started.await();
        System.out.println("cancelled: " + work.cancel(true) + ", state " + work.state());
        System.out.println("the work finished anyway: " + finished.await(5, TimeUnit.SECONDS) + ", interrupted: " + interrupted);

        // completing by hand: only the first one counts
        var f = new CompletableFuture<String>();
        System.out.println(f.complete("first") + " " + f.complete("second") + " " + f.join());
        try { new CompletableFuture<String>().orTimeout(20, TimeUnit.MILLISECONDS).join(); }
        catch (CompletionException e) { System.out.println("orTimeout:  " + name(e)); }
        pool.shutdown();
    }
}`, out: `parse seen:true substitute plus = 1
direct:     IllegalStateException
one later:  CompletionException <- IllegalStateException
join:       CompletionException <- IllegalStateException
get:        ExecutionException <- IllegalStateException
thenApply on a finished one: main
thenApplyAsync with a pool:  my-pool
cancelled: true, state CANCELLED
the work finished anyway: true, interrupted: false
true false first
orTimeout:  CompletionException <- TimeoutException` },
  ],
  quiz: [
    ['`loadOrders(c)` returns a `CompletableFuture<List<Order>>`. Which method links it to the customer future?', ['thenApply', 'thenCompose', 'thenAccept', 'allOf'], 1, 'thenApply would give a future in a future.'],
    ['What does `cancel(true)` do to the thread that is computing the value of a `CompletableFuture`?', ['It interrupts it', 'It stops it', 'It waits for it', 'Nothing, only the future is marked as cancelled'], 3, 'So set the time limit at the source too.'],
    ['Why is `ids.stream().map(this::loadAsync).map(CompletableFuture::join).toList()` slow?', ['Streams are lazy, so each element is started and waited for before the next', 'join is always slow', 'The common pool is too large', 'toList copies the list'], 0, 'Collect the futures in a list first, then join.'],
  ],
  cheat: ['supplyAsync(f, pool): always with an executor of your own for waiting work.', 'thenApply = map, thenCompose = flatMap, thenCombine = two at once.', 'allOf: Void, then join each one. anyOf: an error counts too.', 'exceptionally: substitute. handle: both. whenComplete: only watches.', 'Unwrap CompletionException. join: unchecked, get: checked.', 'Without Async: completing or calling thread.', 'orTimeout and cancel do not stop the work.', 'Start all first, then join.'],
}),
'concurrency-vs-parallelism': lesson({
  min: 20,
  learn: ['State the difference between concurrency and parallelism in one sentence each', 'Recognise which of the two a problem needs', 'Calculate the maximum speedup with Amdahl’s law', 'Tell Amdahl’s view from Gustafson’s', 'Find the sequential part in real programs', 'Say when more threads make a program slower'],
  met: ['Cores', 'Speedup', 'Efficiency'],
  boxes: [['seq', 'Sequential part', 'lock', '5 %'], ['par', 'Parallel part', 'layers', '95 %'], ['cores', 'Cores', 'gear', '1 to 1,024'], ['time', 'Total time', 'clock', '100 s']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TIME', c: ['sequential 5 s', 'parallel 95 s ÷ cores', 'total = 5 + 95 ÷ n'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twice the cores, and only 4 % faster',
      p: ['The nightly calculation takes 100 minutes. On a machine with 16 cores it takes about 11. The boss buys one with 32 and expects 5½; measured are 8. With 64 cores it is 6½, and no more money in the world gets it below 5. Nobody has made a mistake in programming. It is a simple law, and you could have calculated all of this before the purchase.',
        'This lesson closes the module with two topics that belong together. First the terms **concurrency** and **parallelism**, which are often confused and which almost every interview asks about. Then **Amdahl’s law**, which says how much parallelism can bring at best, and therefore whether an effort is worthwhile at all.'],
      c: ['key', 'What cannot be parallelised determines the limit, not the number of cores.'], on: ['seq', 'par', 'cores', 'time'], note: '16 cores: 10.9 min · 32: 8.0 min · 64: 6.5 min · ∞: 5 min', m: ['16 → 32', '9.1 → 12.5', '57 % → 39 %'], hub: [['sys', 'vertical-horizontal']] },
    { tag: 'CONCEPT', n: 'Two terms', h: 'Dealing with many things, or doing many things',
      p: ['**Concurrency** means that several tasks are **in progress** in the same period; their steps may alternate. One cook who stirs the soup while the potatoes boil works concurrently, with only two hands. It is a property of the **structure**: the program is divided into parts that can make progress independently of each other.',
        '**Parallelism** means that several steps happen at **the same instant**. For this you need several executing units: two cooks, two cores. It is a property of the **execution**. The two are independent: a single core with 100 threads is concurrent, but not parallel; a SIMD instruction that adds eight numbers is parallel, but not concurrent. A web server on eight cores is both.'],
      c: ['key', 'Concurrency: several tasks in progress. Parallelism: several steps at the same instant.'], on: ['par', 'cores'], o: { mem: { c: ['concurrent, 1 core:  A B A C B A C', 'parallel, 2 cores:   A A A A', '                     B B B B'], hl: [0, 1, 2] } }, note: 'structure · execution', m: ['1 / 2', '-', '-'], table: [['', 'Not parallel', 'Parallel'], ['Not concurrent', 'a simple loop', 'SIMD, parallel stream over numbers'], ['Concurrent', '100 threads on one core', 'web server on 8 cores']], hub: [['py', 'threads-processes'], ['sys', 'concurrency-primitives']] },
    { tag: 'CONCEPT', n: 'What for?', h: 'Waiting calls for concurrency, computing for parallelism',
      p: ['If a program **waits** for the network, disks or people (I/O-bound), concurrency helps: in the waiting time something else gets its turn. 1,000 HTTP calls at 100 ms take 100 seconds one after the other, and little more than 100 ms concurrently, even on a single core. The cores have nothing to do with it; so neither does Amdahl with the number of cores.',
        'If a program **computes** (CPU-bound), only parallelism helps, i.e. more cores. 1,000 threads on 8 cores calculate no faster than 8; they only change more often. So the first question in any performance problem is: does it wait, or does it compute? A look at the CPU load answers it: at 5 % it waits, at 100 % it computes.'],
      c: ['tip', 'CPU at 5 % and slow: it waits → concurrency. CPU at 100 %: it computes → parallelism, or a better algorithm.'], on: ['cores', 'time'], o: { mem: { c: ['waits: virtual threads, CompletableFuture, async I/O', 'computes: parallel streams, fork/join, vectors'], hl: [0, 1] } }, note: 'I/O-bound · CPU-bound', m: ['1 / 8', '1000 × / 8 ×', '-'],
      table: [['', 'I/O-bound', 'CPU-bound'], ['Bottleneck', 'waiting', 'computing'], ['Helps', 'concurrency', 'parallelism'], ['Tool', 'virtual threads', 'ForkJoinPool, parallel stream'], ['Number of tasks', 'thousands', 'about the number of cores']] },
    { tag: 'THEORY', n: 'Amdahl’s law', h: 'The formula, and how to read it',
      p: ['Let s be the **sequential** share of the running time, measured with one core, and n the number of cores. The sequential part takes as long as ever, the rest is divided by n. The speedup is S(n) = 1 ÷ (s + (1 − s) ÷ n). With s = 5 % and 16 cores: 1 ÷ (0.05 + 0.95 ÷ 16) = 9.1.',
        'For n → ∞ the second term disappears, and what remains is **S max = 1 ÷ s**. With 5 % that is 20, with 10 % it is 10, and with 50 % only 2, no matter how many cores you buy. Remember this one fraction; with it you can estimate almost everything in your head. Gene Amdahl formulated the thought in 1967.'],
      c: ['key', 'S(n) = 1 ÷ (s + (1 − s) ÷ n), and at most 1 ÷ s.'], on: ['seq', 'par', 'cores', 'time'], bad: ['seq'], f: [['seq', 'time', 'bad', '5 s stay'], ['par', 'time', 'good', '95 ÷ n']], o: { mem: { c: ['s = 5 %,  n = 16 → 9.1', 's = 5 %,  n = ∞  → 20', 's = 10 %, n = ∞  → 10', 's = 50 %, n = ∞  → 2'], hl: [1, 2, 3] } }, note: '1 / (s + (1 - s) / n)', m: ['16', '9.1', '57 %'] },
    { tag: 'THEORY', n: 'Efficiency', h: 'What each further core contributes',
      p: ['**Efficiency** is the speedup divided by the number of cores: how much of each core is really used. With s = 5 %: 2 cores 95 %, 8 cores 74 %, 64 cores 24 %, 1,024 cores 2 %. So the 64-core machine costs eight times as much as the one with eight cores, and is 2.6 times as fast.',
        'In the cloud this becomes a calculation of cost. If a job on 8 cores takes 17 minutes and on 64 cores 6½, the second run uses 3 times as many core minutes. If nobody is waiting for the result, the smaller machine is the better one. And with several independent jobs, it is best to run them **side by side**, each with few cores: then each works at high efficiency.'],
      c: ['tip', 'Several independent jobs side by side use the cores better than one job on all of them.'], on: ['cores', 'time'], o: { mem: { c: ['n = 2     S = 1.9   95 %', 'n = 8     S = 5.9   74 %', 'n = 64    S = 15.4  24 %', 'n = 1024  S = 19.6   2 %'], hl: [1, 3] } }, note: 'E(n) = S(n) / n', m: ['2 … 1,024', '1.9 … 19.6', '95 % … 2 %'] },
    { tag: 'CONCEPT', n: 'Sequential parts', h: 'Where the 5 % hide in a Java program',
      p: ['Obvious: reading a file line by line at the start, writing the result at the end, sorting in one thread. Less obvious: every **lock** that all threads need. In a critical section only one works, so its time counts as sequential, no matter how many threads are waiting. A shared `synchronized` logger or a global counter is enough.',
        'In addition there are the **garbage collector**, whose pauses stop all threads, the memory bus when all cores read large arrays, a connection pool with 10 places, and the combining of partial results. Therefore the share measured is usually greater than the one guessed. A profiler or JFR shows the lock waiting times; that is where the work pays off, not with the number of threads.'],
      c: ['warn', 'Every contended lock is a sequential part. It is Amdahl’s s in disguise.'], bad: ['seq'], on: ['par'], o: { mem: { c: ['read the file', 'global lock, 2 ms per request', 'combine the results', 'GC pauses'], hl: [1] } }, note: 'synchronized (LOG) { … }   // s grows', m: ['16', 'falls', 'falls'] },
    { tag: 'PROBLEM', n: 'Too many threads', h: 'When more makes it slower',
      p: ['Amdahl is the **optimistic** case: the curve flattens, but never falls. Real programs get slower again beyond a certain number. The threads have to coordinate: cache lines travel between the cores, locks are passed on, the scheduler switches. This effort grows with the number of **pairs**, i.e. almost quadratically.',
        'Neil Gunther’s **universal scalability law** adds a term for it: S(n) = n ÷ (1 + α(n − 1) + βn(n − 1)), where α is contention and β coordination. With α = 5 % and β = 0.1 %, the peak is at about 31 threads; with 100 the program is slower than with 12. So: measure with 1, 2, 4, 8, 16 threads, draw the curve, and stay below the peak.'],
      c: ['warn', 'Beyond the peak each additional thread slows everything down. Measure the curve, do not guess.'], bad: ['cores'], on: ['par', 'time'], o: { mem: { c: ['n = 8    S = 5.7', 'n = 31   S = 9.0  ← peak', 'n = 100  S = 6.3'], hl: [1, 2] } }, note: 'n / (1 + α(n-1) + βn(n-1))', m: ['31', '9.0 (peak)', '29 %'], hub: [['sys', 'reliability-scalability']] },
    { tag: 'THEORY', n: 'Gustafson’s law', h: 'The other view: not faster, but more',
      p: ['Amdahl assumes a **fixed** amount of work. John Gustafson objected in 1988: whoever gets more cores usually calculates more: finer weather maps, more customers, larger models. If the **time** is fixed and the parallel part grows along, the scaled speedup is S(n) = n − s(n − 1), where s is the sequential share of the parallel run. With s = 5 % and 64 cores: 60.9 instead of 15.4.',
        'The two do not contradict each other, they answer different questions. “How much faster does **this** job get?” → Amdahl. “How much more can I do in the **same time**?” → Gustafson. A web server fits the second: twice the cores serve nearly twice as many requests, though a single request does not get any faster.'],
      c: ['key', 'Amdahl: same work, less time. Gustafson: same time, more work.'], on: ['par', 'cores'], o: { mem: { c: ['fixed work,  64 cores → 15.4 times as fast', 'fixed time,  64 cores → 60.9 times as much'], hl: [0, 1] } }, note: 'S(n) = n - s(n - 1)', m: ['64', '15.4 or 60.9', '24 % or 95 %'] },
    { tag: 'TRADE-OFF', n: 'Latency, throughput', h: 'What do you want to improve?',
      p: ['**Latency** is the duration of one request, **throughput** the number per second. A pool with 200 threads raises the throughput, but makes no single request faster; under overload it even makes them slower. If you split **one** request into four parallel parts, its latency falls, but its total effort rises, and under full load the throughput suffers.',
        'This is why parallel streams in a web server are mostly a mistake: the cores are already busy with other requests. In a nightly batch job with an otherwise idle machine they are right. Also ask about the percentiles: if a page needs ten parallel parts, its time is that of the **slowest**; with a 1 % chance of being slow each, almost 10 % of the pages are slow.'],
      c: ['tip', 'In a server, requests are already the parallelism. Splitting further only helps with free cores.'], on: ['time', 'cores'], o: { mem: { c: ['batch job, idle machine → split it', 'server under load → one thread per request', '10 parts, 1 % slow each → 9.6 % of the pages slow'], hl: [2] } }, note: '1 - 0.99^10 = 9.6 %', m: ['shared', '-', '-'], hub: [['sys', 'reliability-scalability']] },
    { tag: 'CASE', n: 'Back to the batch job', h: 'What really helps with the 100 minutes',
      p: ['Of the 100 minutes, 5 are spent reading one large file, and 95 calculating. On 16 cores that gives 5 + 5.9 = 10.9 minutes; almost half is now reading. A machine with 32 cores brings 3 minutes. If the file is divided into 8 parts, however, which are read in parallel, reading takes perhaps 1 minute: 1 + 5.9 = **6.9 minutes** on the old machine.',
        'So after each improvement look again at what dominates **now**. This is the practical side of the law: the sequential part, small at the beginning, becomes the main thing with every core. And before everything: a better algorithm or a missing index often beats any parallelism. From O(n²) to O(n log n) brings a thousandfold at a million elements, without a single thread.'],
      c: ['key', 'Reducing the sequential part is worth more than further cores. And first the algorithm.'], on: ['seq', 'time'], f: [['seq', 'time', 'good', '5 → 1 min']], o: { mem: { c: ['16 cores:                5 + 5.9 = 10.9 min', '32 cores:                5 + 3.0 =  8.0 min', '16 cores, reading split:  1 + 5.9 =  6.9 min'], hl: [2] } }, note: 'shrink s before you raise n', m: ['16', '14.4', '90 %'] },
    { tag: 'CONCEPT', n: 'Java’s tools', h: 'Which tool from the last three modules for what',
      p: ['**Concurrency** (structure, waiting): virtual threads, `CompletableFuture`, blocking queues, scheduled executors. **Parallelism** (computing): parallel streams, `ForkJoinPool`, a fixed pool as large as the number of cores, and the Vector API, which is still incubating. **Coordination**: locks, atomics, synchronizers, concurrent collections, preferably hidden inside such a tool.',
        'Virtual threads make nothing compute faster; a million of them on eight cores share eight cores. And a parallel stream does not make waiting efficient; it blocks the few workers of the common pool. Half of all wrong decisions on this topic come from mixing up the two columns.'],
      c: ['warn', 'Virtual threads do not speed up computing. Parallel streams do not suit waiting.'], on: ['par', 'cores'], o: { mem: { c: ['waiting    → virtual threads', 'computing  → parallel stream, fork/join', 'both       → separate pools'], hl: [0, 1] } }, note: 'What is the bottleneck?', m: ['-', '-', '-'],
      table: [['Task', 'Kind', 'Tool'], ['500 HTTP calls', 'waiting', 'virtual threads + Semaphore'], ['resize 10,000 images', 'computing', 'fixed pool = cores'], ['sum of a large array', 'computing', 'parallel stream'], ['retry in 30 s', 'waiting', 'ScheduledExecutorService'], ['three results into one', 'waiting', 'CompletableFuture']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about it',
      p: ['“What is the difference between concurrency and parallelism?” Structure against simultaneous execution, with the cook as an example. “Is concurrency possible on a single core?” Yes. “20 % of a program is sequential. How fast can it get at most?” 1 ÷ 0.2 = 5 times. “And on 8 cores?” 1 ÷ (0.2 + 0.1) = 3.3.',
        '“You measure a speedup of 6 on 8 cores. How large is the sequential part?” Rearranged (Karp–Flatt): s = (1 ÷ S − 1 ÷ n) ÷ (1 − 1 ÷ n) = (0.1667 − 0.125) ÷ 0.875 = 4.8 %. So at most about 21 times is possible. “What if the speedup is greater than the number of cores?” That exists: the parts then fit into the caches of the cores.'],
      c: ['key', 'Estimate in your head: at most 1 ÷ s. 20 % → 5, 10 % → 10, 1 % → 100.'], on: ['seq', 'par', 'cores'], o: { mem: { c: ['s = 20 %, n = 8 → 3.3, at most 5', 'S = 6, n = 8 → s = 4.8 %, at most 21'], hl: [0, 1] } }, note: 's = (1/S - 1/n) / (1 - 1/n)', m: ['8', '3.3 / 6', '42 % / 75 %'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The whole topic in one table',
      p: ['First ask whether the program waits or computes. Then calculate what is possible at best. Then reduce the sequential part. Then measure with a growing number of threads, and stop before the peak.',
        'This completes the classic concurrency of Java. The next module is about what has changed it most since 2004: virtual threads, structured concurrency and scoped values.'],
      c: ['key', 'Waiting or computing? What does Amdahl say? What does the measurement say? In this order.'], on: ['seq', 'par', 'cores', 'time'], note: 'S max = 1 / s', m: ['measure', '≤ 1 ÷ s', 'falls with n'],
      table: [['Term', 'Meaning'], ['Concurrency', 'several tasks in progress'], ['Parallelism', 'several steps at the same instant'], ['Amdahl', '1 ÷ (s + (1 − s) ÷ n), at most 1 ÷ s'], ['Gustafson', 'n − s(n − 1), work grows along'], ['Efficiency', 'S(n) ÷ n'], ['Universal scalability law', 'with coordination costs the curve falls again'], ['Latency / throughput', 'duration of one / number per second']] },
  ],
  code: { title: 'JAVA', name: 'Amdahl.java', src: `import java.util.*;

public class Main {
    static double amdahl(double s, double n) { return 1 / (s + (1 - s) / n); }
    static double gustafson(double s, double n) { return n - s * (n - 1); }
    static double scalability(double a, double b, double n) { return n / (1 + a * (n - 1) + b * n * (n - 1)); }
    /** The sequential share that a measured speedup reveals (Karp-Flatt). */
    static double sequentialShare(double speedup, double n) { return (1 / speedup - 1 / n) / (1 - 1 / n); }

    public static void main(String[] args) {
        System.out.println("s = 5 %      n   Amdahl   efficiency   Gustafson   with coordination");
        for (int n : new int[] {1, 2, 8, 16, 32, 64, 1024}) {
            double a = amdahl(0.05, n);
            System.out.println(String.format(Locale.ROOT, "%14d %8.1f %10.0f %% %11.1f %12.1f",
                n, a, a / n * 100, gustafson(0.05, n), scalability(0.05, 0.001, n)));
        }

        System.out.println("upper limit 1 / s:");
        for (int percent : new int[] {50, 20, 10, 5, 1})
            System.out.println("  " + percent + " % sequential -> at most " + 100 / percent + " times");

        // the batch job: 5 minutes reading, 95 minutes computing
        for (int n : new int[] {16, 32, 64})
            System.out.println(String.format(Locale.ROOT, "%d cores: %.1f min", n, 5 + 95.0 / n));
        System.out.println(String.format(Locale.ROOT, "16 cores, reading split up: %.1f min", 1 + 95.0 / 16));

        double s = sequentialShare(6, 8);
        System.out.println(String.format(Locale.ROOT, "speedup 6 on 8 cores: s = %.1f %%, at most %.0f times", s * 100, 1 / s));
    }
}`, out: `s = 5 %      n   Amdahl   efficiency   Gustafson   with coordination
             1      1.0        100 %         1.0          1.0
             2      1.9         95 %         2.0          1.9
             8      5.9         74 %         7.7          5.7
            16      9.1         57 %        15.3          8.0
            32     12.5         39 %        30.5          9.0
            64     15.4         24 %        60.9          7.8
          1024     19.6          2 %       972.9          0.9
upper limit 1 / s:
  50 % sequential -> at most 2 times
  20 % sequential -> at most 5 times
  10 % sequential -> at most 10 times
  5 % sequential -> at most 20 times
  1 % sequential -> at most 100 times
16 cores: 10.9 min
32 cores: 8.0 min
64 cores: 6.5 min
16 cores, reading split up: 6.9 min
speedup 6 on 8 cores: s = 4.8 %, at most 21 times` },
  codes: [
    { title: 'JAVA', name: 'OneCore.java', noviz: true, src: `import java.util.*;

/** One core, three tasks: concurrency without parallelism. C = 10 ms computing, W = 10 ms waiting. */
public class Main {
    static int run(List<String> tasks, int cores, boolean concurrent) {
        int n = tasks.size(), time = 0;
        int[] pos = new int[n];
        StringBuilder[] lanes = new StringBuilder[n];
        for (int i = 0; i < n; i++) lanes[i] = new StringBuilder();
        int next = 0;                                                     // round robin
        while (true) {
            boolean allDone = true;
            for (int i = 0; i < n; i++) if (pos[i] < tasks.get(i).length()) allDone = false;
            if (allDone) break;
            int free = cores;
            boolean blocked = false;                                      // sequential: only the first unfinished task
            int start = next;
            for (int k = 0; k < n; k++) {
                int i = concurrent ? (start + k) % n : k;
                String t = tasks.get(i);
                if (pos[i] >= t.length()) { lanes[i].append(' '); continue; }
                if (blocked) { lanes[i].append('.'); continue; }
                char step = t.charAt(pos[i]);
                if (step == 'W') { lanes[i].append('w'); pos[i]++; }       // waiting needs no core
                else if (free > 0) { free--; lanes[i].append('C'); pos[i]++; next = (i + 1) % n; }
                else lanes[i].append('.');
                if (!concurrent) blocked = true;
            }
            time += 10;
        }
        for (StringBuilder l : lanes) System.out.println("  |" + l + "|");
        return time;
    }

    public static void main(String[] args) {
        List<String> waiting = List.of("CWWWWC", "CWWWWC", "CWWWWC"), computing = List.of("CCCC", "CCCC", "CCCC");
        System.out.println("waiting tasks, one after the other: " + run(waiting, 1, false) + " ms");
        System.out.println("waiting tasks, concurrent, 1 core:  " + run(waiting, 1, true) + " ms");
        System.out.println("waiting tasks, concurrent, 3 cores: " + run(waiting, 3, true) + " ms");
        System.out.println("computing, concurrent, 1 core:      " + run(computing, 1, true) + " ms");
        System.out.println("computing, parallel, 3 cores:       " + run(computing, 3, true) + " ms");
    }
}`, out: `  |CwwwwC            |
  |......CwwwwC      |
  |............CwwwwC|
waiting tasks, one after the other: 180 ms
  |CwwwwC  |
  |.CwwwwC |
  |..CwwwwC|
waiting tasks, concurrent, 1 core:  80 ms
  |CwwwwC|
  |CwwwwC|
  |CwwwwC|
waiting tasks, concurrent, 3 cores: 60 ms
  |C..C..C..C  |
  |.C..C..C..C |
  |..C..C..C..C|
computing, concurrent, 1 core:      120 ms
  |CCCC|
  |CCCC|
  |CCCC|
computing, parallel, 3 cores:       40 ms` },
  ],
  quiz: [
    ['A program on a single core alternates between 50 connections. What is it?', ['Parallel, but not concurrent', 'Concurrent, but not parallel', 'Both', 'Neither'], 1, 'Several tasks are in progress, but only one step at any instant.'],
    ['10 % of a job is sequential. How many times as fast can it get at most?', ['90', '100', '10', 'As many times as there are cores'], 2, '1 ÷ 0.1 = 10, however many cores there are.'],
    ['The CPU load is 5 %, and the import is slow. What helps first?', ['More cores', 'A parallel stream', 'A larger heap', 'Waiting concurrently, e.g. with virtual threads, or in batches'], 3, 'The program waits, it does not compute.'],
  ],
  cheat: ['Concurrency = structure, parallelism = execution.', 'Waiting → concurrency. Computing → parallelism.', 'Amdahl: 1 ÷ (s + (1 − s) ÷ n), at most 1 ÷ s.', 'Efficiency = speedup ÷ cores.', 'Gustafson: the work grows with the cores.', 'Locks, GC and combining are sequential parts.', 'Too many threads: the curve falls again.', 'Algorithm first, then reduce s, then raise n.'],
}),
};
