export default {
'executor-service': [
  ['m', 'What is the main idea of an `ExecutorService`?', ['Tasks are separated from the threads that run them', 'Each task gets more memory', 'Threads need no synchronization any more', 'Tasks run in the order of their priority'], 0, 'You hand in tasks, the pool reuses its workers.'],
  ['m', 'Which task type may return a value and throw a checked exception?', ['Runnable', 'Callable', 'Thread', 'Supplier'], 1, 'call() returns V and is declared with throws Exception.'],
  ['m', 'A task fails. What does `future.get()` throw?', ['The original exception', 'RuntimeException', 'ExecutionException with the original as its cause', 'CancellationException'], 2, 'Evaluate getCause().'],
  ['m', 'What happens to the task if `future.get(1, SECONDS)` throws a `TimeoutException`?', ['It is cancelled', 'It is restarted', 'It is moved to the end of the queue', 'It keeps running until you cancel it'], 3, 'The time limit only concerns the one who waits.'],
  ['m', 'Where does an exception end up with `execute(runnable)`?', ['In the uncaught exception handler of the worker thread', 'In a Future', 'In the caller', 'It is always discarded'], 0, 'So by default a stack trace appears on the console.'],
  ['m', 'What does `invokeAny` return?', ['The list of all futures', 'The value of the first task that succeeds', 'The first future in the list', 'A random future'], 1, 'The other tasks are cancelled.'],
  ['m', 'In which order does `invokeAll` return the futures?', ['In the order of completion', 'In a random order', 'In the order of the tasks passed in', 'The fastest first'], 2, 'For the order of completion there is ExecutorCompletionService.'],
  ['m', 'What is dangerous about `newCachedThreadPool()` in a server?', ['The unbounded queue', 'The order of the tasks', 'The threads never end', 'The unlimited number of threads'], 3, 'If tasks become slow, new threads are created without end.'],
  ['m', 'What does `shutdownNow()` return?', ['The tasks that were never started', 'true if all have ended', 'The results so far', 'The running threads'], 0, 'It interrupts the running ones and empties the queue.'],
  ['m', 'What does `close()` of an `ExecutorService` (Java 19+) do?', ['It interrupts at once', 'It calls shutdown and waits until all tasks have ended', 'It only waits 30 seconds', 'It throws away the queue'], 1, 'There is no time limit, so a hanging task blocks it.'],
  ['m', 'Why does a program with `newFixedThreadPool` not end after `main`?', ['The garbage collector is running', 'The Future is open', 'The workers are not daemon threads and wait for tasks', 'The queue is full'], 2, 'shutdown or close is missing.'],
  ['m', 'What does `cancel(true)` do to a running task?', ['It stops the thread at once', 'It waits for the end', 'It removes its result only', 'It interrupts the worker; the task must react to it'], 3, 'An endless calculation without a check runs on.'],
  ['m', 'What does `submit(runnable).get()` return after success?', ['null', 'true', 'The Runnable', 'An empty Optional'], 0, 'A Runnable has no result.'],
  ['m', 'Which executor guarantees that tasks run one after the other, in the order given?', ['newCachedThreadPool', 'newSingleThreadExecutor', 'newWorkStealingPool', 'newVirtualThreadPerTaskExecutor'], 1, 'One worker, one FIFO queue.'],
  ['m', 'How does a pool reuse a thread?', ['It calls start() again', 'It clones the thread', 'The worker loops and takes the next task from the queue', 'The operating system does it'], 2, 'A thread can be started only once, so it must never end.'],
  ['m', 'Is data written before `submit` visible to the task?', ['Only if it is volatile', 'Only if it is final', 'No', 'Yes, submit happens-before the start of the task'], 3, 'In the same way the end of the task happens-before get returns.'],
  ['m', 'A task needs the signed-in user from a `ThreadLocal`. What is right?', ['Read it before submit and pass it as a value', 'Read it in the task', 'Make the ThreadLocal static', 'Use a larger pool'], 0, 'The worker has its own, empty or stale value.'],
  ['m', 'How many tasks may wait in the queue of `newFixedThreadPool(8)`?', ['8', 'Practically any number', '16', 'None'], 1, 'The LinkedBlockingQueue has the capacity Integer.MAX_VALUE.'],
  ['m', 'You want to show quotes as soon as each arrives. What suits best?', ['invokeAll', 'get in the order of submission', 'ExecutorCompletionService.take()', 'invokeAny'], 2, 'It delivers the futures in the order of completion.'],
  ['m', 'What does `future.resultNow()` do if the task is not finished?', ['It waits', 'It returns null', 'It cancels the task', 'It throws IllegalStateException'], 3, 'It is meant for futures known to be successful.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
var f = pool.submit(() -> 6 * 7);
System.out.println(f.get() + " " + f.isDone() + " " + f.state());
pool.shutdown();`, ['42 false RUNNING', '42 true SUCCESS', '42 true DONE', '42 true TERMINATED'], 1, 'After get the task has certainly finished.'],
  ['o', `var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
var f = pool.submit(() -> Integer.parseInt("x"));
try { f.get(); }
catch (java.util.concurrent.ExecutionException e) { System.out.println(e.getCause().getClass().getSimpleName()); }
pool.shutdown();`, ['ExecutionException', 'Exception', 'NumberFormatException', 'null'], 2, 'The original exception is the cause.'],
  ['o', `var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) { int n = i; pool.execute(() -> sb.append(n)); }
pool.shutdown();
pool.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS);
System.out.println(sb);`, ['43210', 'Not determined', 'empty line', '01234'], 3, 'One worker, FIFO queue, and the waiting makes the result visible.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
pool.shutdown();
try { pool.submit(() -> 1); System.out.println("accepted"); }
catch (java.util.concurrent.RejectedExecutionException e) { System.out.println("rejected " + pool.isShutdown()); }`, ['rejected true', 'accepted', 'rejected false', 'null'], 0, 'After shutdown nothing new is accepted.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(3);
List<java.util.concurrent.Callable<String>> tasks = List.of(
    () -> { Thread.sleep(80); return "a"; }, () -> "b", () -> { Thread.sleep(30); return "c"; });
StringBuilder sb = new StringBuilder();
for (var f : pool.invokeAll(tasks)) sb.append(f.get());
System.out.println(sb);
pool.shutdown();`, ['bca', 'abc', 'b', 'Not determined'], 1, 'invokeAll keeps the order of the tasks, whatever their duration.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
java.util.concurrent.Callable<String> bad = () -> { throw new IllegalStateException("x"); };
java.util.concurrent.Callable<String> good = () -> "ok";
System.out.println(pool.invokeAny(List.of(bad, good)));
pool.shutdown();`, ['x', 'null', 'ok', 'ExecutionException'], 2, 'Failures count only if all tasks fail.'],
  ['o', `var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
var gate = new java.util.concurrent.CountDownLatch(1);
pool.submit(() -> { gate.await(); return 1; });
var waiting = pool.submit(() -> 2);
System.out.println(waiting.cancel(false) + " " + waiting.isDone() + " " + waiting.state());
gate.countDown();
pool.shutdown();`, ['false false RUNNING', 'true false CANCELLED', 'false true SUCCESS', 'true true CANCELLED'], 3, 'It was still in the queue, so it never starts.'],
  ['o', `var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
var started = new java.util.concurrent.CountDownLatch(1);
pool.execute(() -> { started.countDown(); try { Thread.sleep(60_000); } catch (InterruptedException e) { System.out.print("stopped "); } });
pool.execute(() -> System.out.print("second "));
started.await();
int never = pool.shutdownNow().size();
pool.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS);
System.out.println(never);`, ['stopped 1', 'second 0', 'stopped second 0', 'stopped 2'], 0, 'The running one is interrupted, and the waiting one is returned unstarted.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(1);
var f = pool.submit(() -> { });
System.out.println(f.get() + " " + f.isCancelled());
pool.shutdown();`, ['true false', 'null false', '{} false', 'void true'], 1, 'A Runnable yields null.'],
  ['o', `java.util.concurrent.Future<Integer> f;
try (var pool = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    f = pool.submit(() -> { Thread.sleep(50); return 5; });
    System.out.print(f.isDone() + " ");
}
System.out.println(f.isDone() + " " + f.resultNow());`, ['false false null', 'true true 5', 'false true 5', 'false true null'], 2, 'close waits for the task.'],
  ['o', `var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
var local = new ThreadLocal<String>();
local.set("main");
pool.submit(() -> local.set("task 1")).get();
System.out.println(local.get() + " " + pool.submit(() -> local.get()).get());
pool.shutdown();`, ['main null', 'task 1 task 1', 'main main', 'main task 1'], 3, 'The same worker runs both tasks, so the second sees the leftover of the first.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
var f = pool.submit(() -> { Thread.sleep(60_000); return 1; });
try { f.get(30, java.util.concurrent.TimeUnit.MILLISECONDS); }
catch (java.util.concurrent.TimeoutException e) { System.out.print(f.state() + " "); }
f.cancel(true);
System.out.println(f.state());
pool.shutdown();`, ['RUNNING CANCELLED', 'CANCELLED CANCELLED', 'FAILED CANCELLED', 'RUNNING RUNNING'], 0, 'The time limit alone does not stop the task.'],
  ['t', 'What are the advantages of an `ExecutorService` over `new Thread`?', 'It separates the task from its execution. The code says what is to be done; the pool configuration decides with how many threads, in which order and with which queue, and can be changed without touching the tasks. Threads are reused, so the cost of creation disappears, and their number is limited, which protects memory and the scheduler.\nIn addition I get results and exceptions through Future, cancellation, waiting for groups with invokeAll, and an orderly shutdown. With raw threads I would have to write all this myself. For a single long-running helper a thread of its own is still fine. For tasks that mostly wait I use newVirtualThreadPerTaskExecutor, with the same interface but without pooling.'],
  ['t', 'Explain the difference between `execute` and `submit`, in particular for exceptions.', 'execute accepts a Runnable and returns nothing. If it throws, the exception leaves the run method of the worker, reaches its uncaught exception handler, and is printed by default. The worker ends and the pool creates a replacement when needed.\nsubmit accepts a Runnable or a Callable and returns a Future. It wraps the task in a FutureTask, which catches every Throwable and stores it. It only appears as an ExecutionException when somebody calls get. If nobody does, the error is lost without a trace, a frequent cause of jobs that silently do nothing. So I use execute for fire and forget, or log inside the task, and for submit I always evaluate the future.'],
  ['t', 'How do you shut down a pool properly?', 'First shutdown: from now on new tasks are rejected, but running and waiting ones are still processed. The method returns at once, so awaitTermination with a reasonable limit follows, for instance 30 seconds. If it returns false, I call shutdownNow: that interrupts the workers and returns the tasks that have not started, which I log or save. Then I wait again briefly and report if a task does not react to the interrupt.\nIf my own thread is interrupted while waiting, I call shutdownNow and set the interrupt status again. Since Java 19 try-with-resources is possible, but close waits without limit. In Spring the container does it; there I configure the waiting time so that it is shorter than the grace period of Kubernetes.'],
  ['t', 'What is a thread pool deadlock, and how do you prevent it?', 'Tasks in a bounded pool wait for the results of other tasks that were submitted to the same pool. If all the workers are occupied by waiting tasks, none is left to execute the ones waited for. The application stands still although no locks are involved, so the deadlock detection of the JVM does not find it. Typically it only appears under load, when enough parent tasks run at the same time.\nPrevention: do not block within a pool for work in the same pool. Use separate pools for separate levels, chain with CompletableFuture instead of waiting, use a ForkJoinPool with join for recursive splitting, or a virtual thread per task. A time limit on get at least turns the standstill into a visible error.'],
  ['t', 'How can a running task be stopped?', 'Only cooperatively. Future.cancel(true) and shutdownNow set the interrupt status of the worker. Methods that block, such as sleep, wait, queue.take or lockInterruptibly, then throw InterruptedException, and the task should clean up and end. A calculation must check Thread.currentThread().isInterrupted() at regular intervals. If a library swallows the interrupt, or a classic socket read blocks, nothing happens; there a time limit of its own is necessary, or closing the resource.\nImportant is that the Future is regarded as cancelled immediately, while the code may continue to run. A forced stop such as Thread.stop left data in half-changed states and has been removed from the JDK. If I need a hard stop, I start a separate process.'],
  ['t', 'Compare `invokeAll`, `invokeAny` and `ExecutorCompletionService`.', 'invokeAll starts all tasks and returns when all have ended, successfully or not, with futures in the order of the input. With a time limit the unfinished ones are cancelled. It suits if all the parts are required or one common deadline applies. invokeAny returns the value of the first successful task and cancels the rest; it fits redundant sources, such as several mirrors, where only the fastest answer counts.\nExecutorCompletionService wraps an executor and puts finished futures in a queue. With take I receive them in the order of completion, so I can show or process results as they arrive, or stop after the first three. For more complicated dependencies I would use CompletableFuture, or structured concurrency.'],
  ['t', 'Why do many coding guidelines forbid the factory methods in `Executors` for server code?', 'Because their defaults have no limits. newFixedThreadPool and newSingleThreadExecutor use a LinkedBlockingQueue with the capacity Integer.MAX_VALUE. If the tasks are slower than their arrival, the queue grows, the waiting times rise, and finally the heap is full. newCachedThreadPool has no queue, but creates a new thread for each task if none is free; with a hanging remote service that quickly means thousands of threads.\nThe guidelines therefore demand a ThreadPoolExecutor with explicit core and maximum size, a bounded queue, a rejection policy and a thread name. So the behaviour under overload is a conscious decision. For small tools and tests the factories remain fine, and newVirtualThreadPerTaskExecutor is also fine if the number of tasks is limited elsewhere.'],
  ['t', 'What guarantees does the memory model give for tasks in a pool?', 'Actions in a thread before submitting a task to an Executor happen-before the execution of this task begins. So the task sees all objects the caller prepared, without volatile or locks. Likewise the actions of the asynchronous computation happen-before the return of Future.get in another thread. Thus the caller may read a plain ArrayList that was filled by the task.\nThis applies only in these two directions and only for data that nobody changes at the same time. If the caller continues to modify a list after submit, or two tasks use the same list, there is a data race as always. Therefore I pass immutable values, let each task return its own result, and combine the results in the thread that calls get.'],
  ['t', 'How many executors should an application have, and who owns them?', 'Few, created once at startup and closed at shutdown, never per request or method call. A pool per request creates and destroys threads all the time and in total has no limit. One for everything is also bad: if slow report tasks occupy all the workers, payments wait too. So I separate according to the kind of work and the importance: one for CPU work with about as many threads as cores, separate limited ones for each slow dependency, and perhaps one for scheduled jobs. This is the bulkhead pattern.\nThe owner is the component that creates it; whoever only receives it must not close it. Each gets a thread name prefix and metrics for active threads, queue length and rejections.'],
  ['t', 'A nightly job submits 10,000 tasks. Some fail, but the job reports success. How do you find and fix it?', 'Presumably the futures returned by submit are ignored, so the exceptions are stored there and nobody sees them. For checking I search for submit calls without use of the result, and add logging or a breakpoint in the task. A hint is also the number of completed tasks in the pool compared with the records in the database.\nFix: keep the futures and call get on each, count the failures, log the cause together with the identification of the record, and at the end report the job as failed if the number exceeds a limit. Or the task itself catches the exception, logs it and returns a result object with success or error. In addition the main thread must wait for the end with awaitTermination, otherwise it reports before the work is done.'],
  ['c', 'Wait for all with a common deadline', 'Write `class Fetch` with `static <T> java.util.List<T> all(java.util.concurrent.ExecutorService pool, java.util.List<java.util.concurrent.Callable<T>> tasks, long millis, T fallback) throws InterruptedException`: results in the order of the tasks; `fallback` for failed and unfinished ones. The whole call takes at most about `millis`, and unfinished tasks are interrupted. The pool stays open.', `import java.util.*;
import java.util.concurrent.*;
class Fetch {
    static <T> List<T> all(ExecutorService pool, List<Callable<T>> tasks, long millis, T fallback) throws InterruptedException {
        List<T> out = new ArrayList<>();
        for (Callable<T> t : tasks) {
            try { out.add(t.call()); } catch (Exception e) { out.add(fallback); }
        }
        return out;
    }
}`,
  `var pool = java.util.concurrent.Executors.newFixedThreadPool(4);
var interrupted = new java.util.concurrent.CountDownLatch(2);
java.util.concurrent.Callable<String> hang = () -> { try { Thread.sleep(8000); return "late"; } catch (InterruptedException e) { interrupted.countDown(); throw e; } };
java.util.concurrent.Callable<String> a = () -> { Thread.sleep(60); return "a"; }, b = () -> "b", bad = () -> { throw new java.io.IOException("x"); };
long t = System.nanoTime();
checkEq(List.of("a", "-", "b", "-", "-"), Fetch.all(pool, List.of(a, bad, b, hang, hang), 700, "-"), "order, failures and time limit");
long ms = (System.nanoTime() - t) / 1_000_000;
check(ms < 4000, "one common limit, not waiting for the slow ones");
check(interrupted.await(3, java.util.concurrent.TimeUnit.SECONDS), "unfinished tasks are interrupted");
check(!pool.isShutdown(), "the pool stays open");
checkEq(List.of(), Fetch.all(pool, new ArrayList<java.util.concurrent.Callable<String>>(), 100, "-"), "no tasks");
pool.shutdownNow();`,
  `import java.util.*;
import java.util.concurrent.*;
class Fetch {
    static <T> List<T> all(ExecutorService pool, List<Callable<T>> tasks, long millis, T fallback) throws InterruptedException {
        List<T> out = new ArrayList<>();
        for (Future<T> f : pool.invokeAll(tasks, millis, TimeUnit.MILLISECONDS))   // cancels what is not ready
            out.add(f.state() == Future.State.SUCCESS ? f.resultNow() : fallback);
        return out;
    }
}`, { local: 'it needs real threads and time limits' }],
  ['c', 'Orderly shutdown', 'Write `class Pools` with `static java.util.List<Runnable> close(java.util.concurrent.ExecutorService pool, long millis)`: accept nothing new, give running and waiting tasks `millis` to finish, then interrupt. Return the tasks that never started (empty list if all went well). If the **calling** thread is interrupted while waiting, interrupt the pool at once and keep the interrupt status set.', `import java.util.*;
import java.util.concurrent.*;
class Pools {
    static List<Runnable> close(ExecutorService pool, long millis) {
        return pool.shutdownNow();
    }
}`,
  `var done = new java.util.concurrent.atomic.AtomicInteger();
var p1 = java.util.concurrent.Executors.newSingleThreadExecutor();
for (int i = 0; i < 3; i++) p1.execute(() -> { try { Thread.sleep(20); done.incrementAndGet(); } catch (InterruptedException e) { } });
checkEq(0, Pools.close(p1, 5000).size(), "everything had time"); checkEq(3, done.get(), "running and waiting tasks finished"); check(p1.isTerminated(), "terminated");
var p2 = java.util.concurrent.Executors.newSingleThreadExecutor(); var started = new java.util.concurrent.CountDownLatch(1); var stopped = new java.util.concurrent.CountDownLatch(1);
p2.execute(() -> { started.countDown(); try { Thread.sleep(8000); } catch (InterruptedException e) { stopped.countDown(); } });
p2.execute(() -> { }); p2.execute(() -> { }); started.await();
checkEq(2, Pools.close(p2, 50).size(), "two never started"); check(stopped.await(3, java.util.concurrent.TimeUnit.SECONDS), "the running one was interrupted");
var p3 = java.util.concurrent.Executors.newSingleThreadExecutor(); var s3 = new java.util.concurrent.CountDownLatch(1); var e3 = new java.util.concurrent.CountDownLatch(1);
p3.execute(() -> { s3.countDown(); try { Thread.sleep(8000); } catch (InterruptedException e) { e3.countDown(); } }); s3.await();
boolean[] flag = new boolean[1]; Thread t = new Thread(() -> { Pools.close(p3, 60_000); flag[0] = Thread.currentThread().isInterrupted(); }); t.setDaemon(true); t.start(); t.interrupt(); t.join(4000);
check(!t.isAlive(), "an interrupt ends the waiting"); check(flag[0], "interrupt status kept"); check(e3.await(3, java.util.concurrent.TimeUnit.SECONDS), "the pool was interrupted too");
p1.shutdownNow(); p2.shutdownNow(); p3.shutdownNow();`,
  `import java.util.*;
import java.util.concurrent.*;
class Pools {
    static List<Runnable> close(ExecutorService pool, long millis) {
        pool.shutdown();
        try {
            if (pool.awaitTermination(millis, TimeUnit.MILLISECONDS)) return List.of();
            return pool.shutdownNow();
        } catch (InterruptedException e) {
            List<Runnable> never = pool.shutdownNow();
            Thread.currentThread().interrupt();          // the caller should know about it
            return never;
        }
    }
}`, { local: 'it needs real threads and interrupts' }],
  ['c', 'First come, first shown', 'Write `class Arrivals` with `static <T> java.util.List<T> inOrderOfCompletion(java.util.concurrent.ExecutorService pool, java.util.List<java.util.concurrent.Callable<T>> tasks) throws InterruptedException`: the successful results in the order in which they became **ready**; failed tasks are left out.', `import java.util.*;
import java.util.concurrent.*;
class Arrivals {
    static <T> List<T> inOrderOfCompletion(ExecutorService pool, List<Callable<T>> tasks) throws InterruptedException {
        List<T> out = new ArrayList<>();
        for (Future<T> f : pool.invokeAll(tasks)) {
            try { out.add(f.get()); } catch (ExecutionException e) { }
        }
        return out;
    }
}`,
  `var pool = java.util.concurrent.Executors.newFixedThreadPool(4);
var second = new java.util.concurrent.CountDownLatch(1); var third = new java.util.concurrent.CountDownLatch(1);
java.util.concurrent.Callable<String> slow = () -> { second.await(); Thread.sleep(150); return "slow"; };
java.util.concurrent.Callable<String> mid = () -> { third.await(); Thread.sleep(150); second.countDown(); return "mid"; };
java.util.concurrent.Callable<String> quick = () -> { third.countDown(); return "quick"; };
java.util.concurrent.Callable<String> bad = () -> { throw new IllegalStateException("x"); };
checkEq(List.of("quick", "mid", "slow"), Arrivals.inOrderOfCompletion(pool, List.of(slow, mid, bad, quick)), "in the order of completion, failures left out");
checkEq(List.of(), Arrivals.inOrderOfCompletion(pool, new ArrayList<java.util.concurrent.Callable<String>>()), "no tasks");
List<java.util.concurrent.Callable<Integer>> many = new ArrayList<>(); for (int i = 0; i < 200; i++) { int n = i; many.add(() -> n); }
checkEq(199 * 200 / 2, Arrivals.inOrderOfCompletion(pool, many).stream().mapToInt(x -> x).sum(), "none is lost"); pool.shutdownNow();`,
  `import java.util.*;
import java.util.concurrent.*;
class Arrivals {
    static <T> List<T> inOrderOfCompletion(ExecutorService pool, List<Callable<T>> tasks) throws InterruptedException {
        var service = new ExecutorCompletionService<T>(pool);
        for (Callable<T> t : tasks) service.submit(t);
        List<T> out = new ArrayList<>();
        for (int i = 0; i < tasks.size(); i++) {
            try { out.add(service.take().get()); }       // the next one that is ready
            catch (ExecutionException e) { }              // failed: leave it out
        }
        return out;
    }
}`, { local: 'it needs real threads' }],
],
'thread-pool-executor': [
  ['m', 'In which order does `execute` decide?', ['Core threads, queue, extra threads, rejection', 'Core threads, extra threads, queue, rejection', 'Queue, core threads, extra threads, rejection', 'Extra threads, core threads, queue, rejection'], 0, 'The queue comes before the extra threads, which surprises many.'],
  ['m', 'Core 2, max 4, queue 10. Five long tasks arrive. How many threads are there?', ['4', '2', '5', '3'], 1, 'Two run, three wait in the queue.'],
  ['m', 'Core 5, max 10, queue 100. How many tasks at most does the pool accept at the same time?', ['100', '105', '110', '115'], 2, 'Ten running and a hundred waiting.'],
  ['m', 'Core 5, max 10, queue 100, and 108 long tasks arrive at once. How many threads?', ['5', '10', '13', '8'], 3, '5 running + 100 waiting = 105; three more need extra threads.'],
  ['m', 'What is the default rejection policy?', ['AbortPolicy', 'CallerRunsPolicy', 'DiscardPolicy', 'DiscardOldestPolicy'], 0, 'It throws a RejectedExecutionException.'],
  ['m', 'What does `CallerRunsPolicy` do?', ['It calls the caller back', 'The thread that calls execute runs the task itself', 'It starts a new thread', 'It waits for a place in the queue'], 1, 'So the caller is slowed down, a simple backpressure.'],
  ['m', 'When does an idle thread beyond the core size end?', ['At once', 'Never', 'After keepAliveTime', 'After the next garbage collection'], 2, 'With allowCoreThreadTimeOut(true) core threads do so too.'],
  ['m', 'A pool with `SynchronousQueue`, core 0, max 50. What happens with the 51st simultaneous task?', ['It waits', 'A 51st thread is created', 'The oldest task is dropped', 'It is rejected'], 3, 'The queue has no places, and the maximum has been reached.'],
  ['m', 'How many threads suit purely CPU-bound tasks on 8 cores?', ['About 8', 'About 80', '1', '200'], 0, 'More only leads to more context switches.'],
  ['m', '4 cores, 90 ms waiting, 10 ms computing per task. What does the formula give?', ['4', '40', '13', '360'], 1, '4 × (1 + 90 ÷ 10) = 40.'],
  ['m', '300 requests per second, each takes 100 ms. How many are processed at the same time on average?', ['3', '300', '30', '3000'], 2, 'Little’s law: 300 × 0.1 = 30.'],
  ['m', 'Core threads exist, one is idle, and the core size is not yet reached. A new task arrives. What happens?', ['The idle thread takes it', 'It waits in the queue', 'It is rejected', 'A new thread is created'], 3, 'The pool first fills up to its core size.'],
  ['m', 'Which policy silently loses the newest task?', ['DiscardPolicy', 'AbortPolicy', 'DiscardOldestPolicy', 'CallerRunsPolicy'], 0, 'DiscardOldest loses the longest-waiting one instead.'],
  ['m', 'Where is `CallerRunsPolicy` dangerous?', ['In a batch job', 'If the caller is an event loop or the thread accepting connections', 'In a test', 'With bounded queues'], 1, 'That thread would be blocked, and everything would stop.'],
  ['m', 'What is the “bulkhead” pattern?', ['One large pool for everything', 'A pool without a queue', 'Separate limited pools per dependency', 'A second data centre'], 2, 'So one hanging service cannot occupy all the threads.'],
  ['m', 'Which number warns earliest of an overload?', ['The number of completed tasks', 'The core size', 'The uptime', 'The length of the queue'], 3, 'It grows before requests fail.'],
  ['m', 'What is the parameter `t` of `afterExecute(r, t)` for a failed task from `submit`?', ['null, the exception is in the Future', 'The exception', 'An ExecutionException', 'A RejectedExecutionException'], 0, 'One must look into the Future oneself.'],
  ['m', 'What does `prestartAllCoreThreads()` do?', ['It runs all the tasks', 'It creates the core threads before tasks arrive', 'It sets core to max', 'It warms up the JIT'], 1, 'Without it, a new pool has no threads.'],
  ['m', 'The database becomes four times slower. What happens to a pool of 20 threads that calls it?', ['The throughput stays the same', 'The pool grows to 80', 'Its throughput falls to a quarter and the queue fills up', 'The tasks are cancelled'], 2, 'Throughput = threads ÷ duration.'],
  ['m', 'What does a very long queue cause under permanent overload?', ['More throughput', 'Fewer threads', 'Less memory', 'Work for callers who have long since given up'], 3, 'An early refusal is better than a late answer.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 3, 1, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(1));
var gate = new java.util.concurrent.CountDownLatch(1);
for (int i = 0; i < 3; i++) pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } });
System.out.println(pool.getPoolSize() + " " + pool.getQueue().size());
gate.countDown(); pool.shutdown();`, ['3 0', '2 1', '1 2', '1 1'], 1, 'One core thread, one waits, the third gets an extra thread.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(2, 10, 1, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.LinkedBlockingQueue<>());
var gate = new java.util.concurrent.CountDownLatch(1);
for (int i = 0; i < 20; i++) pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } });
System.out.println(pool.getPoolSize() + " " + pool.getQueue().size());
gate.countDown(); pool.shutdown();`, ['10 10', '20 0', '2 18', '2 20'], 2, 'The unbounded queue accepts everything, so the pool does not grow.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(1));
var gate = new java.util.concurrent.CountDownLatch(1);
int rejected = 0;
for (int i = 0; i < 5; i++)
    try { pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } }); }
    catch (java.util.concurrent.RejectedExecutionException e) { rejected++; }
System.out.println(rejected);
gate.countDown(); pool.shutdown();`, ['5', '4', '0', '3'], 3, 'One runs, one waits, three find no room.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(3, 5, 1, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(5));
System.out.print(pool.getPoolSize() + " ");
pool.prestartAllCoreThreads();
System.out.println(pool.getPoolSize() + " " + pool.getLargestPoolSize());
pool.shutdown();`, ['0 3 3', '3 3 3', '0 5 5', '3 5 5'], 0, 'Without tasks or prestart there are no threads.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS,
    new java.util.concurrent.ArrayBlockingQueue<>(1), new java.util.concurrent.ThreadPoolExecutor.CallerRunsPolicy());
var gate = new java.util.concurrent.CountDownLatch(1);
Thread me = Thread.currentThread();
for (int i = 1; i <= 3; i++) {
    int n = i;
    pool.execute(() -> {
        if (Thread.currentThread() == me) System.out.print("caller:" + n + " ");
        else try { gate.await(); } catch (InterruptedException e) { }
    });
}
System.out.println("end");
gate.countDown(); pool.shutdown();`, ['end', 'caller:3 end', 'caller:1 end', 'caller:2 caller:3 end'], 1, 'The third task finds the thread busy and the queue full.'],
  ['o', `try { new java.util.concurrent.ThreadPoolExecutor(4, 2, 1, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.SynchronousQueue<>()); System.out.println("ok"); }
catch (IllegalArgumentException e) { System.out.println("max < core"); }`, ['ok', 'null', 'max < core', 'RejectedExecutionException'], 2, 'The maximum must be at least the core size.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 2, 1, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(1));
var gate = new java.util.concurrent.CountDownLatch(1);
var started = new java.util.concurrent.CountDownLatch(2);
var order = Collections.synchronizedSet(new TreeSet<Integer>());
for (int i = 1; i <= 3; i++) { int n = i; pool.execute(() -> { order.add(n); started.countDown(); try { gate.await(); } catch (InterruptedException e) { } }); }
started.await();
System.out.println(order);
gate.countDown(); pool.shutdown();`, ['[1, 2]', '[1, 2, 3]', '[2, 3]', '[1, 3]'], 3, 'Task 3 gets the extra thread and overtakes task 2 in the queue.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS,
    new java.util.concurrent.ArrayBlockingQueue<>(2), new java.util.concurrent.ThreadPoolExecutor.DiscardOldestPolicy());
var gate = new java.util.concurrent.CountDownLatch(1);
var sb = new StringBuffer();
for (int i = 1; i <= 5; i++) { int n = i; pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } sb.append(n); }); }
gate.countDown(); pool.shutdown();
pool.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS);
System.out.println(sb);`, ['145', '123', '12345', '345'], 0, 'Task 1 runs; 2 and 3 are pushed out of the queue by 4 and 5.'],
  ['o', `var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.LinkedBlockingQueue<>()) {
    @Override protected void afterExecute(Runnable r, Throwable t) { System.out.print((t == null) + " "); }
};
pool.submit(() -> { throw new IllegalStateException("x"); });
pool.shutdown();
System.out.println(pool.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS));`, ['false true', 'true true', 'false false', 'true false'], 1, 'submit stores the exception in the Future, so t is null.'],
  ['o', `int cores = 8, waitMs = 70, computeMs = 10;
System.out.println(cores * (1 + waitMs / computeMs) + " " + 250 * 80 / 1000);`, ['56 20', '64 2', '64 20', '15 200'], 2, 'Formula for the size, then Little: 250 per second × 80 ms.'],
  ['o', `var pool = (java.util.concurrent.ThreadPoolExecutor) java.util.concurrent.Executors.newFixedThreadPool(6);
System.out.println(pool.getCorePoolSize() + " " + pool.getMaximumPoolSize() + " " + pool.getQueue().getClass().getSimpleName());
pool.shutdown();`, ['0 6 SynchronousQueue', '6 2147483647 ArrayBlockingQueue', '6 12 LinkedBlockingQueue', '6 6 LinkedBlockingQueue'], 3, 'A fixed pool has core = max and an unbounded queue.'],
  ['o', `var pool = (java.util.concurrent.ThreadPoolExecutor) java.util.concurrent.Executors.newCachedThreadPool();
System.out.println(pool.getCorePoolSize() + " " + (pool.getMaximumPoolSize() == Integer.MAX_VALUE) + " " + pool.getQueue().remainingCapacity() + " " + pool.getKeepAliveTime(java.util.concurrent.TimeUnit.SECONDS));
pool.shutdown();`, ['0 true 0 60', '1 true 0 60', '0 false 100 30', '0 true 2147483647 60'], 0, 'Core 0, unlimited maximum, SynchronousQueue, 60 seconds.'],
  ['t', 'Explain the constructor parameters of `ThreadPoolExecutor` and how they work together.', 'corePoolSize is the number of threads that are kept. maximumPoolSize is the upper limit. keepAliveTime with its unit says how long idle threads beyond the core survive. workQueue holds waiting tasks, threadFactory creates the threads and gives them names, and the RejectedExecutionHandler is called when nothing more fits.\nWith a new task, the pool checks in this order: fewer threads than the core, then a new thread; otherwise put it in the queue; if the queue refuses and the maximum has not been reached, an extra thread for this task; otherwise rejection. From this follows that the maximum and the handler have a meaning only with a bounded queue, and that at most maximumPoolSize plus queue capacity tasks are accepted.'],
  ['t', 'Core 10, maximum 200, unbounded queue, and under load only 10 threads work. Why, and what do you change?', 'The pool creates threads beyond the core only if the queue refuses a task. An unbounded LinkedBlockingQueue always accepts, so the pool remains at 10 and the queue grows. The maximum, the keep-alive time and the rejection policy are never used.\nThe solution is a bounded queue whose size follows from throughput and tolerable waiting time. Then the pool grows to 200 if necessary, and after that the rejection policy takes effect. If I would rather have threads first and only then queueing, I set core and maximum to the same value and allow the core threads to time out. First, however, I check whether 200 threads make sense at all, since the database may allow only 30 connections.'],
  ['t', 'How do you determine the number of threads in a pool?', 'First I separate by kind of work. If tasks purely compute, about as many threads as cores is best, because more only compete for the cores. If tasks wait for the network or a database, the rule is cores times one plus the ratio of waiting time to computing time. With 8 cores, 45 ms of waiting and 5 ms of computing that is 80.\nAlternatively I calculate from the load with Little’s law: requests per second times duration gives the number simultaneously in progress, plus a reserve. Then I look for the narrowest resource, for example the size of the connection pool. The result is a starting value which I check in a load test with realistic data. In containers the CPU limit counts. For mostly waiting work, virtual threads and a semaphore per resource are today the simpler answer.'],
  ['t', 'Compare the four rejection policies and say when you would use each.', 'AbortPolicy throws a RejectedExecutionException; the caller notices the overload and can answer with 503 or try again later. It is the default and a good choice for services. CallerRunsPolicy executes the task in the submitting thread, so nothing is lost and the producer is slowed down; suitable for batch and import jobs, but dangerous if the caller is an event loop or accepts connections.\nDiscardPolicy throws the new task away silently, DiscardOldestPolicy the oldest waiting one. They only fit data whose loss does no harm, for example samples of metrics, or positions of which only the newest matters. In practice I often write a handler of my own that increases a counter, logs and then throws, so that rejections become visible in the monitoring.'],
  ['t', 'What is Little’s law, and how does it help with thread pools?', 'The average number of elements in a stable system equals the arrival rate multiplied by the average time spent in it: L = λ × W. It holds regardless of the distribution of the times. For a pool it means: with 400 requests per second and 50 ms each, 20 threads are busy on average. Fewer are not enough in the long run, and the queue would grow without limit.\nTurned round, I can calculate the maximum throughput: threads divided by duration. This also explains outages: if a dependency slows down from 50 to 200 ms, the same pool only manages a quarter. And with the queue it shows the waiting time: 1000 waiting tasks at a throughput of 100 per second mean 10 seconds. From this I derive the maximum sensible queue length.'],
  ['t', 'Which metrics of a thread pool do you monitor, and what do you conclude from them?', 'Active threads in relation to the maximum, the length of the queue in relation to its capacity, the number of rejections, the number completed per second, and the times: waiting in the queue and execution separately. The queue length is the early warning. If it is constantly above zero, the pool is too small or the tasks have become slower.\nIf execution time rises with the same load, I look at the dependency, with thread dumps that show where the workers are waiting. If the threads are all busy but the CPU is bored, it is waiting work. If the CPU is full, more threads do not help. Rejections trigger an alarm. Micrometer exports these figures with ExecutorServiceMetrics, and Spring Boot does so for its own executors automatically.'],
  ['t', 'What is the bulkhead pattern, and how do you implement it in Java?', 'Bulkheads divide a ship so that a leak does not sink it. Applied to software: resources are divided among the dependencies, so that a failing one uses up only its own share. If recommendations, payments and orders share a pool, then a hanging recommendation service soon occupies every thread and the payments stop.\nIn Java I give each external dependency its own bounded ThreadPoolExecutor with a short queue, or a Semaphore with tryAcquire around the calls; with virtual threads the semaphore is the natural form. Resilience4j offers both kinds ready-made. In addition each call needs a time limit, as otherwise the compartment remains full, and a circuit breaker with a fallback. The cost is more threads in total and more configuration, so I only separate what is really critical.'],
  ['t', 'What happens inside a worker of the pool from creation to its end?', 'execute creates a Worker with a thread from the ThreadFactory and the first task. The thread runs a loop: execute the first task, then fetch the next with getTask. This method calls take on the queue, or poll with the keep-alive time if there are more threads than the core or the core may time out. Around each task it calls beforeExecute and afterExecute.\nIf getTask returns null, because the time has expired, the pool has been shut down and the queue is empty, or the pool was stopped, the loop ends and so does the thread. If a task from execute throws, the worker ends with this exception and is replaced by a new one. A worker is regarded as idle if it can be locked by shutdown; only such ones are interrupted there, while shutdownNow interrupts all.'],
  ['t', 'How can a pool create threads before it fills the queue, as Tomcat does?', 'The standard logic prefers the queue to extra threads. That is sensible for computing tasks, but unfavourable for web requests that mostly wait. Tomcat uses a TaskQueue, a subclass of LinkedBlockingQueue, whose offer returns false as long as the pool is smaller than the maximum and all threads are busy. The pool regards the queue as full and creates a thread. If the execution is rejected at the maximum, the task is put in the queue after all.\nThe simpler way without special code: set core and maximum equal, for example 100, and call allowCoreThreadTimeOut(true). Then threads are created up to 100 first, then tasks wait, and idle threads disappear. A small drawback is that below the core size each task creates a thread even if others are idle.'],
  ['t', 'Should you still tune thread pools when virtual threads are available?', 'For tasks that mostly wait, the size of the pool becomes unnecessary: I start one virtual thread per task, since they are cheap and release their carrier while waiting. Pooling them is even wrong. But what the pool did on the side, limiting the load on databases and foreign services, must now be done explicitly, by a Semaphore, the connection pool or a rate limiter. And the number of tasks accepted needs a limit too, as each uses memory.\nFor computing work nothing changes: the cores are the limit, and a fixed pool of platform threads about the size of the number of cores, with a bounded queue, remains correct. Existing pools with special requirements, for example strict order or thread affinity of a native library, also stay.'],
  ['c', 'Predict the pool', 'Write `class Predict` with `record State(int threads, int waiting, int rejected)` and `static State after(int core, int max, int queue, int tasks)`: the state after `tasks` long-running tasks have arrived at once at an empty `ThreadPoolExecutor`. `queue` = -1 means an unbounded queue.', `class Predict {
    record State(int threads, int waiting, int rejected) { }
    static State after(int core, int max, int queue, int tasks) {
        int threads = Math.min(tasks, max);
        int waiting = Math.min(tasks - threads, queue);
        return new State(threads, waiting, tasks - threads - waiting);
    }
}`,
  `checkEq("State[threads=5, waiting=55, rejected=0]", Predict.after(5, 10, 100, 60).toString(), "the queue comes before extra threads");
checkEq("State[threads=8, waiting=100, rejected=0]", Predict.after(5, 10, 100, 108).toString(), "queue full: extra threads");
checkEq("State[threads=10, waiting=100, rejected=10]", Predict.after(5, 10, 100, 120).toString(), "everything full");
checkEq("State[threads=3, waiting=0, rejected=0]", Predict.after(5, 10, 100, 3).toString(), "below the core");
checkEq("State[threads=10, waiting=990, rejected=0]", Predict.after(10, 200, -1, 1000).toString(), "unbounded queue: the maximum has no effect");
checkEq("State[threads=4, waiting=0, rejected=3]", Predict.after(2, 4, 0, 7).toString(), "SynchronousQueue");
checkEq("State[threads=0, waiting=0, rejected=0]", Predict.after(2, 4, 2, 0).toString(), "no tasks");
for (int core = 1; core <= 3; core++) for (int max = core; max <= 5; max++) for (int q = 1; q <= 3; q++) for (int n = 0; n <= 9; n++) {
    var pool = new java.util.concurrent.ThreadPoolExecutor(core, max, 9, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(q));
    var gate = new java.util.concurrent.CountDownLatch(1); int rej = 0;
    for (int i = 0; i < n; i++) try { pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } }); } catch (java.util.concurrent.RejectedExecutionException e) { rej++; }
    String real = "State[threads=" + pool.getPoolSize() + ", waiting=" + pool.getQueue().size() + ", rejected=" + rej + "]";
    gate.countDown(); pool.shutdown();
    if (!real.equals(Predict.after(core, max, q, n).toString())) { checkEq(real, Predict.after(core, max, q, n).toString(), "compare with the real pool: core " + core + ", max " + max + ", queue " + q + ", tasks " + n); return; }
}
check(true, "equal to the real pool");`,
  `class Predict {
    record State(int threads, int waiting, int rejected) { }
    static State after(int core, int max, int queue, int tasks) {
        int threads = Math.min(tasks, core);                              // 1. core
        int rest = tasks - threads;
        int waiting = queue < 0 ? rest : Math.min(rest, queue);           // 2. queue
        rest -= waiting;
        int extra = Math.min(rest, max - threads);                        // 3. extra threads
        return new State(threads + extra, waiting, rest - extra);         // 4. rejection
    }
}`, { local: 'the tests compare with a real pool' }],
  ['c', 'A pool of your own', 'Write `class MiniPool` with the constructor `MiniPool(int threads, int queue)`, `boolean execute(Runnable r)` (`false` if the queue is full or the pool is closed, never waits) and `void close() throws InterruptedException` (accepted tasks are finished, then all workers end). A task that throws must not kill a worker. Do not use an `Executor`.', `import java.util.*;
import java.util.concurrent.*;
class MiniPool {
    MiniPool(int threads, int queue) { }
    boolean execute(Runnable r) { r.run(); return true; }
    void close() throws InterruptedException { }
}`,
  `MiniPool p = new MiniPool(2, 3); var gate = new java.util.concurrent.CountDownLatch(1); var busy = new java.util.concurrent.CountDownLatch(2); var done = new java.util.concurrent.atomic.AtomicInteger();
Set<String> names = java.util.concurrent.ConcurrentHashMap.newKeySet();
Runnable block = () -> { names.add(Thread.currentThread().getName()); busy.countDown(); try { gate.await(5, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException e) { } done.incrementAndGet(); };
check(p.execute(block) && p.execute(block), "two start"); check(busy.await(3, java.util.concurrent.TimeUnit.SECONDS), "two workers run at the same time"); checkEq(2, names.size(), "two threads");
check(p.execute(done::incrementAndGet) && p.execute(done::incrementAndGet) && p.execute(done::incrementAndGet), "three wait"); check(!p.execute(done::incrementAndGet), "full: false at once");
gate.countDown(); p.close(); checkEq(5, done.get(), "all accepted tasks finished at close"); check(!p.execute(done::incrementAndGet), "closed");
MiniPool q = new MiniPool(1, 100); var after = new java.util.concurrent.atomic.AtomicInteger();
for (int i = 0; i < 10; i++) { check(q.execute(() -> { throw new IllegalStateException("x"); }), "accepted"); q.execute(after::incrementAndGet); }
q.close(); checkEq(10, after.get(), "the worker survives exceptions");
int before = Thread.activeCount(); MiniPool r = new MiniPool(5, 1); r.close(); check(Thread.activeCount() <= before, "the workers have ended");`,
  `import java.util.*;
import java.util.concurrent.*;
class MiniPool {
    private static final Runnable STOP = () -> { };
    private final BlockingQueue<Runnable> queue;
    private final List<Thread> workers = new ArrayList<>();
    private boolean closed;                                    // guarded by this
    MiniPool(int threads, int capacity) {
        queue = new ArrayBlockingQueue<>(capacity);
        for (int i = 0; i < threads; i++) {
            Thread t = new Thread(this::work, "mini-" + i);
            workers.add(t);
            t.start();
        }
    }
    private void work() {
        try {
            for (Runnable r; (r = queue.take()) != STOP; ) {
                try { r.run(); } catch (RuntimeException e) { /* log it: the worker must survive */ }
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
    synchronized boolean execute(Runnable r) { return !closed && queue.offer(r); }
    void close() throws InterruptedException {
        synchronized (this) { if (closed) return; closed = true; }
        for (int i = 0; i < workers.size(); i++) queue.put(STOP);   // after all accepted tasks
        for (Thread t : workers) t.join();
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Blocking instead of rejecting', 'Write `class Throttled implements java.util.concurrent.Executor` with the constructor `Throttled(java.util.concurrent.Executor target, int limit)`: at most `limit` tasks are handed to `target` and unfinished at a time; `execute` **waits** if the limit is reached. A place becomes free even if the task throws, and also if `target` rejects the task (the exception is passed on).', `import java.util.concurrent.*;
class Throttled implements Executor {
    private final Executor target;
    Throttled(Executor target, int limit) { this.target = target; }
    public void execute(Runnable r) { target.execute(r); }
}`,
  `var pool = java.util.concurrent.Executors.newCachedThreadPool(); var now = new java.util.concurrent.atomic.AtomicInteger(); var max = new java.util.concurrent.atomic.AtomicInteger(); var done = new java.util.concurrent.CountDownLatch(60);
Throttled t = new Throttled(pool, 4);
for (int i = 0; i < 60; i++) { int n = i; t.execute(() -> { max.accumulateAndGet(now.incrementAndGet(), Math::max); try { Thread.sleep(2); } catch (InterruptedException e) { } now.decrementAndGet(); done.countDown(); }); }
check(done.await(5, java.util.concurrent.TimeUnit.SECONDS), "all tasks run"); check(max.get() <= 4, "never more than 4 at once, was " + max); check(max.get() >= 2, "but in parallel");
var quiet = java.util.concurrent.Executors.newCachedThreadPool(r -> { Thread th = new Thread(r); th.setUncaughtExceptionHandler((a, b) -> { }); return th; }); Throttled e1 = new Throttled(quiet, 1); boolean[] ok = new boolean[1];
Thread w = new Thread(() -> { for (int i = 0; i < 3; i++) e1.execute(() -> { throw new IllegalStateException("x"); }); ok[0] = true; }); w.setDaemon(true); w.start(); w.join(4000); check(ok[0], "a throwing task gives its place back");
var closed = java.util.concurrent.Executors.newFixedThreadPool(1); closed.shutdown(); Throttled e2 = new Throttled(closed, 1); int[] rej = new int[1];
Thread w2 = new Thread(() -> { for (int i = 0; i < 2; i++) try { e2.execute(() -> { }); } catch (java.util.concurrent.RejectedExecutionException e) { rej[0]++; } }); w2.setDaemon(true); w2.start(); w2.join(4000); checkEq(2, rej[0], "rejection is passed on and gives the place back");
pool.shutdownNow(); quiet.shutdownNow();`,
  `import java.util.concurrent.*;
class Throttled implements Executor {
    private final Executor target;
    private final Semaphore places;
    Throttled(Executor target, int limit) { this.target = target; places = new Semaphore(limit); }
    public void execute(Runnable r) {
        places.acquireUninterruptibly();
        try {
            target.execute(() -> {
                try { r.run(); } finally { places.release(); }
            });
        } catch (RejectedExecutionException e) {
            places.release();                      // it will never run
            throw e;
        }
    }
}`, { local: 'it needs real threads' }],
],
'scheduled-executors': [
  ['m', 'From where to where does the period count with `scheduleAtFixedRate`?', ['From planned start to planned start', 'From end to start', 'From end to end', 'From start to end'], 0, 'The duration of the task plays no part as long as it is shorter.'],
  ['m', 'Which method guarantees a break between two runs?', ['scheduleAtFixedRate', 'scheduleWithFixedDelay', 'schedule', 'invokeAll'], 1, 'The delay begins when the previous run has ended.'],
  ['m', 'Period 10 s at a fixed rate, the first run takes 25 s, the others 1 s. When does the second start?', ['After 10 s', 'After 30 s', 'After 25 s', 'After 35 s'], 2, 'Immediately after the first, as runs never overlap.'],
  ['m', 'What happens to a repeated task whose run throws an exception?', ['It is repeated at once', 'It continues as planned', 'The whole scheduler ends', 'It is not run any more'], 3, 'The exception is stored in the ScheduledFuture only.'],
  ['m', 'Can two runs of the same `scheduleAtFixedRate` task overlap in a pool with 4 threads?', ['No, never', 'Yes, if the task is slow', 'Yes, always', 'Only with a period of 0'], 0, 'The next one starts late instead.'],
  ['m', 'What does the delay in `schedule(task, 5, SECONDS)` guarantee?', ['Exactly 5 seconds', 'At least 5 seconds', 'At most 5 seconds', 'Nothing'], 1, 'If all workers are busy, it gets later.'],
  ['m', 'What happens to the other tasks of a `Timer` if one `TimerTask` throws?', ['Nothing', 'They are delayed', 'They never run again', 'They move to another thread'], 2, 'Its only thread has died.'],
  ['m', 'Which clock does `ScheduledThreadPoolExecutor` use?', ['currentTimeMillis()', 'The time of an NTP server', 'LocalTime', 'System.nanoTime()'], 3, 'So changing the system time does not disturb it.'],
  ['m', 'A report of 5 minutes and a heartbeat every 5 seconds share a scheduler with one thread. What happens?', ['The heartbeat stops for 5 minutes', 'The report is interrupted', 'A second thread is added', 'Nothing special'], 0, 'More threads, or hand the work over to another pool.'],
  ['m', 'What happens by default to a cancelled task that was due in one hour?', ['It is removed at once', 'It stays in the queue until its time comes', 'It runs anyway', 'It is moved to the end'], 1, 'setRemoveOnCancelPolicy(true) removes it immediately.'],
  ['m', 'What happens by default after `shutdown()` to a one-time task due in 10 minutes?', ['It is discarded', 'It runs at once', 'It still runs after 10 minutes', 'It throws an exception'], 2, 'Repeated ones, on the other hand, are cancelled.'],
  ['m', 'Which parameter has practically no effect with a scheduled pool?', ['corePoolSize', 'ThreadFactory', 'The delay', 'maximumPoolSize'], 3, 'The delay queue is unbounded.'],
  ['m', 'A job should run every day at 03:00 local time. What is the best basis?', ['Recalculate the next time with ZonedDateTime after each run', 'A fixed rate of 24 hours', 'A fixed delay of 24 hours', 'Thread.sleep(86_400_000)'], 0, 'Because days with a clock change have 23 or 25 hours.'],
  ['m', 'An application with `@Scheduled` runs in three replicas. How often does the job run?', ['Once', 'Three times', 'Never', 'It depends on the load balancer'], 1, 'Each process has its own scheduler.'],
  ['m', 'What does ShedLock do?', ['It speeds up jobs', 'It stops threads', 'It uses a shared lock so that only one replica runs the job', 'It replaces the cron syntax'], 2, 'For example with a row in the database.'],
  ['m', 'A retry should wait 30 seconds. Why `schedule` rather than `Thread.sleep` in the pool?', ['sleep is inaccurate', 'sleep throws an Error', 'schedule is synchronous', 'sleep occupies a worker for the whole time'], 3, 'With schedule, waiting costs only an entry in the queue.'],
  ['m', 'What is new in Java 25 in this area?', ['ForkJoinPool implements ScheduledExecutorService', 'Timer was removed', 'schedule accepts cron expressions', 'Fixed rate was removed'], 0, 'So the common pool can also run delayed tasks.'],
  ['m', 'Which job suits a fixed **rate** best?', ['Emptying a mailbox', 'Recording a measured value every 10 seconds', 'Cleaning up a table', 'Calling a slow service'], 1, 'There the number per minute matters, not the break.'],
  ['m', 'You need to notice that a repeated job is no longer running. What helps best?', ['A larger pool', 'A shorter period', 'A metric with the time of the last success, and an alarm', 'A higher priority'], 2, 'A missing job produces no log entry by itself.'],
  ['m', 'What does `future.get()` do on a healthy repeated task?', ['It returns the last result', 'It returns null', 'It returns after the first run', 'It waits until the series ends by cancelling or an exception'], 3, 'There is no normal end.'],
  ['o', `int period = 10, free = 0;
int[] dur = {4, 15, 2, 2};
StringBuilder sb = new StringBuilder();
for (int i = 0; i < dur.length; i++) { int s = Math.max(i * period, free); sb.append(s).append(' '); free = s + dur[i]; }
System.out.println(sb.toString().strip());`, ['0 10 20 30', '0 10 25 30', '0 14 39 51', '0 10 25 35'], 1, 'Fixed rate: the second run ends at 25, the third is late, the fourth punctual again.'],
  ['o', `int delay = 10, s = 0;
int[] dur = {4, 15, 2};
StringBuilder sb = new StringBuilder();
for (int d : dur) { sb.append(s).append(' '); s += d + delay; }
System.out.println(sb.append(s));`, ['0 10 20 30', '0 14 29 41', '0 14 39 51', '0 4 19 21'], 2, 'Fixed delay: each start is the end of the previous run plus 10.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(1);
var n = new java.util.concurrent.atomic.AtomicInteger();
var f = s.scheduleAtFixedRate(() -> { if (n.incrementAndGet() == 2) throw new IllegalStateException("x"); }, 0, 5, java.util.concurrent.TimeUnit.MILLISECONDS);
try { f.get(); } catch (java.util.concurrent.ExecutionException e) { System.out.print(e.getCause().getMessage() + " "); }
Thread.sleep(50);
System.out.println(n + " " + f.isDone());
s.shutdown();`, ['x 12 false', 'x 3 true', 'x 2 false', 'x 2 true'], 3, 'After the exception there is no third run.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(1);
var f = s.schedule(() -> 6 * 7, 20, java.util.concurrent.TimeUnit.MILLISECONDS);
System.out.println(f.isDone() + " " + f.get() + " " + f.isDone());
s.shutdown();`, ['false 42 true', 'true 42 true', 'false null true', 'false 42 false'], 0, 'get waits until the task is due and has run.'],
  ['o', `var s = new java.util.concurrent.ScheduledThreadPoolExecutor(1);
var f = s.schedule(() -> 1, 1, java.util.concurrent.TimeUnit.HOURS);
f.cancel(false);
System.out.print(s.getQueue().size() + " ");
s.setRemoveOnCancelPolicy(true);
s.schedule(() -> 1, 1, java.util.concurrent.TimeUnit.HOURS).cancel(false);
System.out.println(s.getQueue().size());
s.shutdownNow();`, ['0 0', '1 1', '1 2', '0 1'], 1, 'The first stays in the queue, the second is removed on cancelling.'],
  ['o', `var s = java.util.concurrent.Executors.newSingleThreadScheduledExecutor();
var sb = new StringBuffer();
s.schedule(() -> sb.append("b"), 60, java.util.concurrent.TimeUnit.MILLISECONDS);
s.schedule(() -> sb.append("a"), 20, java.util.concurrent.TimeUnit.MILLISECONDS);
s.execute(() -> sb.append("c"));
s.shutdown();
s.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS);
System.out.println(sb);`, ['bac', 'c', 'cab', 'abc'], 2, 'Sorted by due time; delayed tasks still run after shutdown.'],
  ['o', `var s = java.util.concurrent.Executors.newSingleThreadScheduledExecutor();
s.schedule(() -> System.out.print("late "), 1, java.util.concurrent.TimeUnit.HOURS);
int waiting = s.shutdownNow().size();
System.out.println(waiting + " " + s.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS));`, ['late 0 true', '0 true', '1 false', '1 true'], 3, 'shutdownNow returns the waiting task instead of running it.'],
  ['o', `var t = ZonedDateTime.of(2027, 3, 27, 3, 0, 0, 0, ZoneId.of("Europe/Berlin"));
System.out.println(Duration.between(t, t.plusDays(1)).toHours() + " " + t.plusHours(24).getHour());`, ['23 4', '24 3', '23 3', '24 4'], 0, 'On 28 March 2027 the clock is put forward, so the day has 23 hours.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(4);
var now = new java.util.concurrent.atomic.AtomicInteger();
var max = new java.util.concurrent.atomic.AtomicInteger();
var runs = new java.util.concurrent.CountDownLatch(5);
s.scheduleAtFixedRate(() -> { max.accumulateAndGet(now.incrementAndGet(), Math::max); try { Thread.sleep(20); } catch (InterruptedException e) { } now.decrementAndGet(); runs.countDown(); }, 0, 5, java.util.concurrent.TimeUnit.MILLISECONDS);
runs.await();
System.out.println(max);
s.shutdownNow();`, ['4', '1', '5', '2'], 1, 'One series never overlaps itself, even with free threads.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(1);
var n = new java.util.concurrent.CountDownLatch(4);
var f = s.scheduleWithFixedDelay(() -> { try { n.countDown(); throw new IllegalStateException(); } catch (RuntimeException e) { } }, 0, 3, java.util.concurrent.TimeUnit.MILLISECONDS);
System.out.println(n.await(5, java.util.concurrent.TimeUnit.SECONDS) + " " + f.isDone());
f.cancel(false); s.shutdown();`, ['false true', 'true true', 'true false', 'false false'], 2, 'The exception is caught inside the task, so the series continues.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(1);
try { s.scheduleAtFixedRate(() -> { }, 0, 0, java.util.concurrent.TimeUnit.SECONDS); System.out.println("ok"); }
catch (IllegalArgumentException e) { System.out.println("period must be positive"); }
s.shutdownNow();`, ['ok', 'null', 'RejectedExecutionException', 'period must be positive'], 3, 'A period of zero makes no sense and is refused.'],
  ['o', `var s = java.util.concurrent.Executors.newScheduledThreadPool(1);
var work = java.util.concurrent.CompletableFuture.supplyAsync(() -> { try { Thread.sleep(3000); } catch (InterruptedException e) { } return "done"; });
s.schedule(() -> work.complete("fallback"), 30, java.util.concurrent.TimeUnit.MILLISECONDS);
System.out.println(work.join());
s.shutdown();`, ['fallback', 'done', 'null', 'TimeoutException'], 0, 'The scheduler completes the future before the slow work does.'],
  ['t', 'Explain fixed rate and fixed delay with an example, including an overlong run.', 'With a fixed rate the starts are planned in advance: with a period of 10 seconds at 0, 10, 20, regardless of whether a run takes 1 or 9 seconds. With a fixed delay the next run starts 10 seconds after the end of the previous one, so with a duration of 3 seconds at 0, 13, 26.\nIf a run takes 25 seconds, the second starts at 25 with the fixed rate, because runs of a task never overlap, and then missed runs follow without a break until the plan has been caught up. With the fixed delay it starts at 35, and nothing is caught up. I use the rate for things that should happen a certain number of times, such as heartbeats and measurements, and the delay for work with other systems, because the break protects them.'],
  ['t', 'A repeated task has simply stopped running. What do you suspect, and how do you prevent it?', 'Most probably one run threw an exception. ScheduledExecutorService then suppresses all further runs and puts the exception in the ScheduledFuture, which nobody asks. Other candidates are a run that hangs, for example in a network call without a time limit, or a scheduler with only one thread that is blocked by another job. A thread dump distinguishes these cases.\nPrevention: the whole body in try/catch with logging, time limits on all external calls, enough threads or handing over to a worker pool, and a metric “last successful run” with an alarm. In Spring, @Scheduled logs exceptions and continues, but hanging calls and the default of one thread remain a problem there too.'],
  ['t', 'Why should you use `ScheduledThreadPoolExecutor` instead of `Timer`?', 'Timer has a single thread. A slow task delays all others, and an unchecked exception ends the thread, and with it all the planned tasks; later calls of schedule fail with “Timer already cancelled”. It works with the wall clock, so it is sensitive to changes of the system time. The tasks must extend the class TimerTask and have no result.\nScheduledThreadPoolExecutor can use several threads, an exception only ends the task concerned, it calculates with nanoTime, accepts Runnable and Callable and returns futures for waiting and cancelling. It can also be configured like any pool, for example with a ThreadFactory. There is no reason to use Timer in new code; in old code I replace it when I touch the place.'],
  ['t', 'How do you implement “every day at 03:00” correctly?', 'A period of 24 hours is wrong, because the days on which the clocks change have 23 or 25 hours, and because it would also be shifted by the start time of the application. I take the current time as a ZonedDateTime in a zone named explicitly, set the time to 03:00, and if this is already past, go one day further. The duration between now and this time is the delay for exactly one run with schedule. At its end, in a finally block, the next is calculated.\nTimes between 2 and 3 can be missing or double, so I avoid them or plan in UTC. In practice I take a cron expression with a zone in Spring or Quartz, which solve this. And I test the calculation with fixed dates around the clock change.'],
  ['t', 'How do you prevent a scheduled job from running several times with several replicas?', 'Each process has its own scheduler, so without measures the job runs once per replica. Possible: a distributed lock, for example ShedLock, which writes a row with the name and the expiry time in the database before each run; only whoever gets it runs the job. Or a scheduler with persistent state, such as Quartz in cluster mode or JobRunr. Or the job is taken out of the application and started as a Kubernetes CronJob, of which there is only one.\nNone of them guarantees “exactly once”: a lock can expire while the job is still running, and a crash leads to a repetition. Therefore I make the job idempotent in addition, for example with a unique key per customer and month, so that a second run does no harm.'],
  ['t', 'What happens to scheduled tasks when the executor is shut down?', 'After shutdown no new tasks are accepted. Repeated tasks are by default cancelled, and a run in progress is finished. One-time delayed tasks that are already scheduled are by default still executed, so the executor, and with it the JVM, may stay alive until the last is due. Both can be set with setContinueExistingPeriodicTasksAfterShutdownPolicy and setExecuteExistingDelayedTasksAfterShutdownPolicy.\nshutdownNow interrupts the running ones and returns all waiting tasks, without running them. So for an application with time limits or reminders in the distant future, I set the delayed-tasks policy to false, or call shutdownNow after a short waiting time. Whatever must not be lost should not only be in memory anyway.'],
  ['t', 'How would you implement retries with growing delays without blocking threads?', 'I write a method attempt(n) that performs the call. If it succeeds, it completes a CompletableFuture with the result. If it fails and the maximum number has not been reached, it calls scheduler.schedule(() -> attempt(n + 1), delay), with a delay that doubles each time, for instance 1, 2, 4 seconds, up to a maximum and with a random share so that many clients do not all come back at the same moment. After the last attempt the future is completed with the exception.\nNo thread waits between the attempts, so thousands of open retries only cost memory. Thread.sleep in a platform pool would occupy a worker for each. I only repeat errors that may be temporary, and only operations that are idempotent.'],
  ['t', 'How large should the pool of a scheduler be?', 'The maximum pool size has no effect, since the queue is unbounded; only the core size counts. One thread is enough if all the tasks are very short, for example if they only trigger others. As soon as a task can take long or hang, it blocks all the others in a single-threaded scheduler; heartbeats stop, and time limits come too late. The default in Spring Boot is also one thread.\nI prefer to leave the scheduler small and let it only give the beat, while the work runs in a separate pool suited to it. Then, however, the protection against overlapping disappears, so I guard each job with an AtomicBoolean or a semaphore, and skip a run if the previous one is still going. And I count the skipped runs as a metric.'],
  ['t', 'How do you test code that uses a `ScheduledExecutorService`?', 'First I separate the job from its timing. The job is an ordinary method or class, which I test directly without any scheduler. The calculation of the next run time is a pure function with the current time as a parameter, so I can check clock changes and month ends with fixed values. The time comes from an injected Clock.\nFor the link itself I inject the ScheduledExecutorService, and in the test use a fake that stores the tasks and runs them when the test moves its virtual time forward; some libraries offer such a deterministic scheduler. If a real one is needed, I use very short periods and wait with a CountDownLatch for the required number of runs, not with a fixed sleep, and cancel it at the end.'],
  ['t', 'What is the memory leak with cancelled scheduled tasks?', 'If you cancel a ScheduledFuture, the task is marked as cancelled, but by default it stays in the delay queue until its time has come. Only then is it taken out and discarded. It keeps its lambda alive, and so all the objects captured by it, such as a request or a connection.\nWith time limits this becomes noticeable: if each request sets a limit of 10 minutes and cancels it after 20 milliseconds, then at 1000 requests per second 600,000 dead entries are in the queue. In the heap dump one sees a great many ScheduledFutureTask. The solution is setRemoveOnCancelPolicy(true) on the ScheduledThreadPoolExecutor, which has been possible since Java 7; the removal costs only logarithmic time. The factory method returns a pool with this switched off.'],
  ['c', 'Calculate the start times', 'Write `class Plan` with `static java.util.List<Long> rate(long initial, long period, long... durations)` and `static java.util.List<Long> delay(long initial, long delay, long... durations)`: the start times of the runs, as a free scheduler would execute them (runs never overlap).', `import java.util.*;
class Plan {
    static List<Long> rate(long initial, long period, long... durations) {
        List<Long> out = new ArrayList<>();
        for (int i = 0; i < durations.length; i++) out.add(initial + i * period);
        return out;
    }
    static List<Long> delay(long initial, long delay, long... durations) { return rate(initial, delay, durations); }
}`,
  `checkEq(List.of(0L, 10L, 20L), Plan.rate(0, 10, 3, 3, 3), "rate, short runs");
checkEq(List.of(0L, 13L, 26L), Plan.delay(0, 10, 3, 3, 3), "delay, short runs");
checkEq(List.of(0L, 25L, 26L, 30L, 40L), Plan.rate(0, 10, 25, 1, 1, 1, 1), "rate catches up");
checkEq(List.of(0L, 35L, 46L), Plan.delay(0, 10, 25, 1, 1), "delay keeps its break");
checkEq(List.of(5L, 17L, 29L), Plan.rate(5, 10, 12, 12, 12), "always longer than the period");
checkEq(List.of(5L, 15L), Plan.rate(5, 10, 10, 1), "exactly as long as the period");
checkEq(List.of(7L, 12L), Plan.delay(7, 5, 0, 0), "initial delay");
checkEq(List.of(), Plan.rate(0, 10), "no runs");`,
  `import java.util.*;
class Plan {
    static List<Long> rate(long initial, long period, long... durations) {
        List<Long> out = new ArrayList<>();
        long free = initial;
        for (int i = 0; i < durations.length; i++) {
            long start = Math.max(initial + i * period, free);      // planned, but never overlapping
            out.add(start);
            free = start + durations[i];
        }
        return out;
    }
    static List<Long> delay(long initial, long delay, long... durations) {
        List<Long> out = new ArrayList<>();
        long start = initial;
        for (long d : durations) { out.add(start); start += d + delay; }
        return out;
    }
}`],
  ['c', 'The next 03:00', 'Write `class Daily` with `static java.time.Duration untilNext(java.time.ZonedDateTime now, java.time.LocalTime at)`: the time until the next occurrence of `at` in the zone of `now`, strictly in the future. Days on which the clocks change must be right.', `import java.time.*;
class Daily {
    static Duration untilNext(ZonedDateTime now, LocalTime at) {
        Duration d = Duration.between(now.toLocalTime(), at);
        return d.isNegative() ? d.plusHours(24) : d;
    }
}`,
  `ZoneId in = ZoneId.of("Asia/Kolkata"), de = ZoneId.of("Europe/Berlin"); LocalTime three = LocalTime.of(3, 0);
checkEq(Duration.ofHours(2), Daily.untilNext(ZonedDateTime.of(2027, 1, 5, 1, 0, 0, 0, in), three), "later today");
checkEq(Duration.ofHours(23), Daily.untilNext(ZonedDateTime.of(2027, 1, 5, 4, 0, 0, 0, in), three), "tomorrow");
checkEq(Duration.ofHours(24), Daily.untilNext(ZonedDateTime.of(2027, 1, 5, 3, 0, 0, 0, in), three), "exactly now: the next day");
checkEq(Duration.ofHours(23), Daily.untilNext(ZonedDateTime.of(2027, 3, 27, 3, 0, 0, 0, de), three), "summer time begins: 23 hours");
checkEq(Duration.ofHours(25), Daily.untilNext(ZonedDateTime.of(2027, 10, 30, 3, 0, 0, 0, de), three), "summer time ends: 25 hours");
checkEq(Duration.ofHours(1), Daily.untilNext(ZonedDateTime.of(2027, 3, 28, 1, 0, 0, 0, de), three), "the night itself: 01:00 to 03:00 is one hour");
checkEq(Duration.ofMinutes(1), Daily.untilNext(ZonedDateTime.of(2027, 12, 31, 23, 59, 0, 0, in), LocalTime.MIDNIGHT), "turn of the year");`,
  `import java.time.*;
class Daily {
    static Duration untilNext(ZonedDateTime now, LocalTime at) {
        ZonedDateTime next = now.toLocalDate().atTime(at).atZone(now.getZone());
        if (!next.isAfter(now))
            next = now.toLocalDate().plusDays(1).atTime(at).atZone(now.getZone());   // a calendar day, not 24 hours
        return Duration.between(now, next);
    }
}`],
  ['c', 'A job that survives', 'Write `class Job` with the constructor `Job(java.util.concurrent.ScheduledExecutorService s, Runnable work, long delayMillis)`: runs `work` at once and then again `delayMillis` after the end of each run. An exception or `Error` from `work` must not end the series. Methods: `int runs()` (finished runs, including failed ones), `int failures()` and `void stop()` (no new runs; a run in progress is not interrupted).', `import java.util.concurrent.*;
class Job {
    private volatile int runs;
    private final ScheduledFuture<?> f;
    Job(ScheduledExecutorService s, Runnable work, long delayMillis) {
        f = s.scheduleWithFixedDelay(() -> { work.run(); runs++; }, 0, delayMillis, TimeUnit.MILLISECONDS);
    }
    int runs() { return runs; }
    int failures() { return 0; }
    void stop() { f.cancel(true); }
}`,
  `var s = java.util.concurrent.Executors.newScheduledThreadPool(2); var n = new java.util.concurrent.atomic.AtomicInteger(); var six = new java.util.concurrent.CountDownLatch(6);
Job j = new Job(s, () -> { int i = n.incrementAndGet(); six.countDown(); if (i == 2) throw new IllegalStateException("x"); if (i == 3) throw new StackOverflowError(); }, 3);
check(six.await(4, java.util.concurrent.TimeUnit.SECONDS), "the series goes on after an exception and an Error");
j.stop(); Thread.sleep(50); int r = j.runs(); checkEq(n.get(), r, "failed runs count too"); checkEq(2, j.failures(), "failures"); Thread.sleep(50); checkEq(r, n.get(), "no runs after stop");
var started = new java.util.concurrent.CountDownLatch(1); var gate = new java.util.concurrent.CountDownLatch(1); var interrupted = new java.util.concurrent.atomic.AtomicBoolean(); var ended = new java.util.concurrent.CountDownLatch(1);
Job k = new Job(s, () -> { started.countDown(); try { gate.await(); } catch (InterruptedException e) { interrupted.set(true); } ended.countDown(); }, 3);
started.await(); k.stop(); Thread.sleep(30); gate.countDown(); check(ended.await(3, java.util.concurrent.TimeUnit.SECONDS), "the run in progress finishes"); check(!interrupted.get(), "and is not interrupted");
s.shutdownNow();`,
  `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Job {
    private final AtomicInteger runs = new AtomicInteger(), failures = new AtomicInteger();
    private final ScheduledFuture<?> future;
    Job(ScheduledExecutorService s, Runnable work, long delayMillis) {
        future = s.scheduleWithFixedDelay(() -> {
            try { work.run(); }
            catch (Throwable t) { failures.incrementAndGet(); }      // and log it
            finally { runs.incrementAndGet(); }
        }, 0, delayMillis, TimeUnit.MILLISECONDS);
    }
    int runs() { return runs.get(); }
    int failures() { return failures.get(); }
    void stop() { future.cancel(false); }
}`, { local: 'it needs real threads and real time' }],
],
'fork-join': [
  ['m', 'For which kind of work was the `ForkJoinPool` made?', ['Recursive computing tasks that split into subtasks', 'Waiting for network answers', 'Tasks in strict order', 'Repeated tasks'], 0, 'Divide and conquer without blocking.'],
  ['m', 'Which class do you extend for a fork/join task with a result?', ['RecursiveAction', 'RecursiveTask<V>', 'Callable<V>', 'FutureTask<V>'], 1, 'RecursiveAction has no result.'],
  ['m', 'From where does a worker take its own tasks by default?', ['From the base (FIFO)', 'From a common queue', 'From the top of its deque (LIFO)', 'At random'], 2, 'The newest is small, and its data is warm in the cache.'],
  ['m', 'What does “work stealing” mean?', ['A task is run twice', 'The main thread takes over', 'A task is cancelled', 'An idle worker takes tasks from the deque of another'], 3, 'So the load balances itself.'],
  ['m', 'Which order is right for two halves?', ['left.fork(); right.compute(); left.join()', 'left.fork(); left.join(); right.compute()', 'left.compute(); right.compute(); left.join()', 'left.join(); right.fork(); left.fork()'], 0, 'Only then do both halves really run in parallel.'],
  ['m', 'What does `invokeAll(left, right)` in a `RecursiveTask` do?', ['It runs both one after the other', 'It forks one, runs the other itself and waits for both', 'It starts two new threads', 'It returns the sum'], 1, 'The order cannot be written wrongly here.'],
  ['m', 'What does `join()` do if the awaited task has not been started by anybody?', ['It sleeps', 'It throws an exception', 'The worker runs it itself', 'It starts a new thread'], 2, 'Thus no pool deadlock arises.'],
  ['m', 'What happens with a threshold that is much too small?', ['The result becomes wrong', 'A StackOverflowError', 'Only one core works', 'Creating and managing the tasks costs more than the calculation'], 3, 'In the measurement, parts of 10 were about three times slower than parts of 10,000.'],
  ['m', 'How large is the parallelism of the common pool by default?', ['Number of processors minus one', 'Always 8', 'Twice the number of processors', 'Unlimited'], 0, 'The calling thread helps along.'],
  ['m', 'Who uses `ForkJoinPool.commonPool()`?', ['Only your own tasks', 'Parallel streams and CompletableFuture without an executor, among others', 'Virtual threads', 'newFixedThreadPool'], 1, 'Virtual threads have a ForkJoinPool of their own.'],
  ['m', 'What does `ForkJoinPool.commonPool().shutdown()` do?', ['It ends all the workers', 'It waits for the tasks', 'Nothing', 'It throws an exception'], 2, 'The common pool lives as long as the JVM.'],
  ['m', 'What is a `CountDownLatch` in comparison with an `ExecutorService`?', ['A faster executor', 'An executor for recursion', 'A queue', 'No executor at all, it only lets threads wait for a counter'], 3, 'The two are often used together.'],
  ['m', 'You want to send 500 independent emails with at most 10 at a time. What suits?', ['An ExecutorService with 10 threads, or virtual threads with a semaphore', 'A RecursiveTask', 'A parallel stream', 'A CountDownLatch alone'], 0, 'Independent waiting tasks are not a case for fork/join.'],
  ['m', 'Why does the thief steal from the base?', ['The smallest tasks are there', 'The largest pieces are there, and conflicts with the owner are rare', 'It is prescribed by the operating system', 'The base is sorted'], 1, 'The owner works at the other end.'],
  ['m', 'Why should a fork/join task be given indices instead of array copies?', ['Copies are not thread-safe', 'Indices are sorted', 'Copying costs time and memory at every level', 'The compiler demands it'], 2, 'lo and hi are enough.'],
  ['m', 'Which pool do virtual threads run on?', ['The common pool', 'A cached thread pool', 'No pool', 'A ForkJoinPool of their own in FIFO mode'], 3, 'Its workers are the carrier threads.'],
  ['m', 'A `RecursiveTask` increments a shared `int` field. What is the problem?', ['A data race: increments are lost', 'It does not compile', 'A deadlock', 'None'], 0, 'Return the partial result and combine it instead.'],
  ['m', 'What does `Arrays.parallelSort` do with 500 elements?', ['It sorts in parallel with 500 tasks', 'It sorts sequentially', 'It throws an exception', 'It does nothing'], 1, 'Below 8,192 elements splitting is not worthwhile.'],
  ['m', 'A `RecursiveAction` throws an exception in a subtask. What does the caller of `invoke` see?', ['Nothing', 'null', 'The exception, thrown again in the caller', 'A CancellationException'], 2, 'join and invoke pass it on.'],
  ['m', 'A quad-core processor with 8 hardware threads computes with fork/join. Which speedup is realistic?', ['Always 8', 'Exactly 4', '16', 'About 3 to 5'], 3, 'Hardware threads share the arithmetic units of a core.'],
  ['o', `class S extends java.util.concurrent.RecursiveTask<Integer> {
    final int lo, hi; S(int lo, int hi) { this.lo = lo; this.hi = hi; }
    protected Integer compute() {
        if (hi - lo <= 2) { int s = 0; for (int i = lo; i < hi; i++) s += i; return s; }
        int m = (lo + hi) >>> 1; S l = new S(lo, m), r = new S(m, hi);
        l.fork(); return r.compute() + l.join();
    }
}
public class Main { public static void main(String[] a) { System.out.println(new java.util.concurrent.ForkJoinPool(2).invoke(new S(0, 10))); } }`, ['55', '45', '10', 'Not determined'], 1, '0 + 1 + … + 9, hi is exclusive.'],
  ['o', `class C extends java.util.concurrent.RecursiveTask<Integer> {
    final int n; C(int n) { this.n = n; }
    protected Integer compute() {
        if (n <= 100) return 1;
        C l = new C(n / 2), r = new C(n - n / 2);
        invokeAll(l, r);
        return l.join() + r.join() + 1;
    }
}
public class Main { public static void main(String[] a) { System.out.println(new C(800).invoke()); } }`, ['8', '7', '15', '16'], 2, '8 leaves with 100 each, plus 7 inner tasks.'],
  ['o', `class F extends java.util.concurrent.RecursiveTask<Long> {
    final int n; F(int n) { this.n = n; }
    protected Long compute() {
        if (n < 2) return (long) n;
        F a = new F(n - 1); a.fork();
        return new F(n - 2).compute() + a.join();
    }
}
public class Main { public static void main(String[] x) { System.out.println(new java.util.concurrent.ForkJoinPool(1).invoke(new F(15))); } }`, ['It hangs', '377', '987', '610'], 3, 'One worker suffices: join runs the waiting task itself.'],
  ['o', `class Up extends java.util.concurrent.RecursiveAction {
    final int[] a; final int lo, hi; Up(int[] a, int lo, int hi) { this.a = a; this.lo = lo; this.hi = hi; }
    protected void compute() {
        if (hi - lo == 1) { a[lo] *= 2; return; }
        int m = (lo + hi) >>> 1;
        invokeAll(new Up(a, lo, m), new Up(a, m, hi));
    }
}
public class Main { public static void main(String[] x) {
    int[] a = {1, 2, 3, 4, 5};
    java.util.concurrent.ForkJoinPool.commonPool().invoke(new Up(a, 0, a.length));
    System.out.println(java.util.Arrays.toString(a));
} }`, ['[2, 4, 6, 8, 10]', '[1, 2, 3, 4, 5]', '[2, 4, 6, 8, 5]', 'Not determined'], 0, 'Each task writes to its own element only.'],
  ['o', `var pool = new java.util.concurrent.ForkJoinPool(3);
System.out.println(pool.getParallelism() + " " + pool.submit(() -> Thread.currentThread().isDaemon()).get());
pool.shutdown();`, ['3 false', '3 true', '8 true', '1 false'], 1, 'Workers of a ForkJoinPool are daemon threads.'],
  ['o', `var d = new ArrayDeque<String>();
for (String s : List.of("500-1000", "250-500", "125-250")) d.addLast(s);
System.out.println("own " + d.pollLast() + ", stolen " + d.pollFirst());`, ['own 500-1000, stolen 125-250', 'own 250-500, stolen 500-1000', 'own 125-250, stolen 500-1000', 'own 125-250, stolen 250-500'], 2, 'The owner at the top, the thief at the base.'],
  ['o', `var p = java.util.concurrent.ForkJoinPool.commonPool();
p.shutdown();
System.out.println(p.isShutdown() + " " + p.submit(() -> 5).get());`, ['true 5', 'RejectedExecutionException', 'true null', 'false 5'], 3, 'shutdown has no effect on the common pool.'],
  ['o', `int[] a = {5, 3, 9, 1};
Arrays.parallelSort(a);
int[] b = {1, 2, 3, 4};
Arrays.parallelPrefix(b, Integer::sum);
System.out.println(Arrays.toString(a) + " " + Arrays.toString(b));`, ['[1, 3, 5, 9] [1, 3, 6, 10]', '[1, 3, 5, 9] [1, 2, 3, 4]', '[5, 3, 9, 1] [1, 3, 6, 10]', '[1, 3, 5, 9] [10, 9, 7, 4]'], 0, 'parallelPrefix calculates running totals.'],
  ['o', `var t = new java.util.concurrent.RecursiveTask<Integer>() {
    protected Integer compute() { throw new IllegalArgumentException("part"); }
};
try { t.invoke(); System.out.println("ok"); }
catch (IllegalArgumentException e) { System.out.println("caught " + t.isCompletedAbnormally()); }`, ['ok', 'caught true', 'caught false', 'null'], 1, 'invoke throws the exception of the task again.'],
  ['o', `int lo = 1_500_000_000, hi = 2_000_000_000;
System.out.println(((lo + hi) / 2 < 0) + " " + ((lo + hi) >>> 1));`, ['false 1750000000', 'true -397483648', 'true 1750000000', 'false -397483648'], 2, 'The sum overflows, but the unsigned shift gives the right middle.'],
  ['o', `long n = 1_000_000;
int tasks = 1, parts = 1;
while (n > 10_000) { n /= 2; parts *= 2; tasks += parts; }
System.out.println(parts + " " + tasks);`, ['100 199', '64 127', '128 128', '128 255'], 3, 'Halving seven times gives 128 leaves and 255 tasks in all.'],
  ['o', `var list = IntStream.rangeClosed(1, 1000).boxed().toList();
var pool = new java.util.concurrent.ForkJoinPool(2);
int sum = pool.submit(() -> list.parallelStream().mapToInt(x -> x).sum()).get();
System.out.println(sum);
pool.shutdown();`, ['500500', '1000', 'Not determined', '499500'], 0, 'The result of a correct reduction does not depend on the number of threads.'],
  ['t', 'Explain the work-stealing algorithm of the `ForkJoinPool`.', 'Each worker has a deque of its own. With fork it puts new subtasks on top, and takes its next task from there too, i.e. the newest first. This is fast, as nobody else normally touches this end, and favourable for the cache, as the newest subtask works on the data just used. If its deque is empty, the worker chooses another and takes a task from its base.\nThere lies the oldest task, which with divide and conquer is the largest. A single theft thus supplies work for a long time, so thefts are rare. Owner and thief work at different ends and only compete when a single element is left. The result is an even distribution without central control, even if the parts need different times.'],
  ['t', 'Why must `fork`, `compute` and `join` be called in this order?', 'fork only puts the task in the deque, so that another worker can steal it. The current worker then calculates the other half itself with compute. During this time the first half can run elsewhere. Only then does join ask for the result; if nobody has taken the task, the worker now runs it itself.\nIf one calls join directly after fork, the worker waits for the first half, or runs it itself, before the second begins. The result is correct, but nothing runs in parallel, and one pays the administration in addition. Forking both halves works too, but needs one deque operation more than necessary. The safest is invokeAll(left, right). With several forks one joins in the reverse order, as the most recently forked is on top.'],
  ['t', 'How do you choose the threshold at which a task is no longer split?', 'The effort of a part should clearly exceed the cost of creating, storing and joining a task, i.e. some tens to hundreds of nanoseconds. The documentation recommends roughly 100 to 10,000 basic steps. At the same time there should be several parts per worker, perhaps four to eight or more, so that stealing can even out differences.\nI begin with a fixed value such as 10,000 elements for simple operations, or fewer for expensive ones, and measure with JMH with realistic sizes. The curve is flat in a wide area, so exact tuning is seldom worth it. More important is the total: if the whole work takes less than about 100 microseconds, a sequential loop is faster, and I do without fork/join altogether.'],
  ['t', 'Compare `ForkJoinPool`, `ExecutorService` with a fixed pool, and `CountDownLatch`.', 'A fixed pool as ExecutorService runs independent tasks with a limited number of threads and a common queue. It suits requests and background jobs. If tasks wait for subtasks in the same pool, it can come to a standstill. ForkJoinPool is also an ExecutorService, but each worker has its own deque, idle ones steal, and join helps with the work. It is made for computing tasks which split themselves recursively.\nCountDownLatch is no executor. It is a counter on which threads wait until it reaches zero, usable once. One combines it with an executor, for instance to start all workers at the same moment, or to wait for the readiness of several services. If I need the results of the tasks, futures with invokeAll are better than a latch.'],
  ['t', 'What is the common pool, and which dangers does it hold?', 'ForkJoinPool.commonPool is a pool shared by the whole JVM. It is used by parallel streams, CompletableFuture without a given executor, parallel array operations and many libraries. Its parallelism is the number of processors minus one, its threads are daemons, and it cannot be shut down.\nThe danger is the sharing. If a task blocks there, for example with a database or HTTP call, it takes a worker from everybody; with a few such calls all the parallel streams of the application stand still. In containers with one or two CPUs the pool is tiny. Also the context class loader differs there from the one in the server, which surprises some frameworks. So only short computing tasks go there, and everything that waits gets its own executor or virtual threads.'],
  ['t', 'Why does recursion in a `ForkJoinPool` not cause the usual pool deadlock?', 'In an ordinary pool a worker that calls future.get blocks until the result is there. If all the workers wait like this for tasks in the queue, nobody is left to run them. In the ForkJoinPool, join does not simply put the worker to sleep. If the awaited task is still in its own deque, it takes it out and runs it at once. If it was stolen, it tries to help by running other tasks, above all those of the thief. Only as the last resort does it wait, and the pool can activate a replacement thread.\nThis holds only for ForkJoinTask. If a task waits for a lock, a queue or the network, the pool does not know about it. For this there is the interface ManagedBlocker, with which one announces the blocking, but usually another pool is the right answer.'],
  ['t', 'When do you write your own `RecursiveTask` instead of a parallel stream?', 'A parallel stream is enough if the data is in an array, an ArrayList or a range, each element is treated in the same way, and the results can be combined associatively. It is shorter, and it splits by itself. I write my own task if the structure of the problem is recursive: traversing a tree or folders of unknown size, a game tree with pruning, quicksort or merge sort, division of an image into areas of different difficulty.\nOther reasons are control of the threshold, a defined pool, or a termination condition of my own. In both cases it must be pure computing, with enough work in total. And I measure before and after: a parallel version which is only 10 percent faster is not worth its complexity.'],
  ['t', 'A colleague’s fork/join program is slower than the simple loop. What do you check?', 'First the amount of work: with a few thousand simple operations the loop always wins. Then the threshold: if it splits down to single elements, the creation of tasks dominates; a profiler then shows many allocations of the task class. Then the order: fork directly followed by join is sequential. Also copied subarrays instead of indices, and boxing, such as a List of Integer instead of int.\nThen I look for shared data: a common AtomicLong or a synchronized collection lets the workers wait for each other, and neighbouring fields can cause false sharing. I also check how many cores are really available, as a container with one CPU cannot give any speedup. And the measurement itself: with a warm-up, several repetitions and JMH instead of one run with nanoTime.'],
  ['t', 'What is the difference between LIFO and FIFO mode of the pool, and who uses which?', 'In the default mode, the worker takes its own tasks from the top of its deque, the newest first. That suits tasks which split and are joined again: the depth of the deque remains small, and the cache is warm. In asyncMode the worker takes its own tasks from the base, the oldest first. That is suitable for events and tasks that nobody joins, because with LIFO an old one could wait for a very long time.\nThe common pool uses LIFO, as it is intended for divide and conquer. Executors.newWorkStealingPool uses asyncMode, and so does the scheduler of the virtual threads, a separate ForkJoinPool with as many carriers as processors. Stealing always happens from the base, in both modes.'],
  ['t', 'How do you calculate the size of a folder with subfolders in parallel?', 'With fork/join: a RecursiveTask<Long> per folder. In compute I list the entries, add the size of the files, and create a task with fork for each subfolder. Afterwards I join all the subtasks and add their results. There is no common counter, and the unequal sizes of the folders are balanced by stealing. Symbolic links must not be followed, otherwise a cycle threatens, and an inaccessible folder is counted as 0 and logged.\nAs reading folders is I/O, the workers are partly blocked. On a local SSD that is acceptable, in a pool of my own rather than in the common one. On a network drive I would prefer virtual threads, one per folder, with a semaphore that limits the simultaneous accesses. The recursive structure remains the same.'],
  ['c', 'Maximum with fork/join', 'Write `class Max extends java.util.concurrent.RecursiveTask<Integer>` with the constructor `Max(int[] a, int lo, int hi, int threshold)` and a `static final java.util.concurrent.atomic.LongAdder LEAVES` which counts the parts calculated in a loop. Split in halves while `hi - lo > threshold`. An empty range gives `Integer.MIN_VALUE`. Both halves must really be able to run at the same time.', `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Max extends RecursiveTask<Integer> {
    static final LongAdder LEAVES = new LongAdder();
    final int[] a; final int lo, hi, threshold;
    Max(int[] a, int lo, int hi, int threshold) { this.a = a; this.lo = lo; this.hi = hi; this.threshold = threshold; }
    @Override protected Integer compute() {
        LEAVES.increment();
        int m = Integer.MIN_VALUE;
        for (int i = lo; i < hi; i++) m = Math.max(m, a[i]);
        return m;
    }
}`,
  `var pool = new java.util.concurrent.ForkJoinPool(4);
int[] a = new Random(7).ints(100_000, -1_000_000, 1_000_000).toArray(); a[77_777] = 5_000_000;
checkEq(5_000_000, pool.invoke(new Max(a, 0, a.length, 1000)), "maximum");
checkEq(128L, Max.LEAVES.sum(), "100,000 halved until at most 1000: 128 parts");
Max.LEAVES.reset(); checkEq(9, pool.invoke(new Max(new int[] {3, 9, 4}, 0, 3, 1)), "down to single elements"); checkEq(3L, Max.LEAVES.sum(), "three parts");
checkEq(Integer.MIN_VALUE, pool.invoke(new Max(new int[0], 0, 0, 10)), "empty"); checkEq(-5, pool.invoke(new Max(new int[] {-9, -5, -7}, 0, 3, 1)), "only negative numbers");
checkEq(4, pool.invoke(new Max(new int[] {99, 1, 4, 2, 98}, 1, 4, 1)), "only the range lo to hi");
checkEq(5_000_000, new java.util.concurrent.ForkJoinPool(1).invoke(new Max(a, 0, a.length, 10)), "one worker does not hang"); pool.shutdown();`,
  `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Max extends RecursiveTask<Integer> {
    static final LongAdder LEAVES = new LongAdder();
    final int[] a; final int lo, hi, threshold;
    Max(int[] a, int lo, int hi, int threshold) { this.a = a; this.lo = lo; this.hi = hi; this.threshold = threshold; }
    @Override protected Integer compute() {
        if (hi - lo <= threshold) {
            LEAVES.increment();
            int m = Integer.MIN_VALUE;
            for (int i = lo; i < hi; i++) m = Math.max(m, a[i]);
            return m;
        }
        int mid = (lo + hi) >>> 1;
        Max left = new Max(a, lo, mid, threshold), right = new Max(a, mid, hi, threshold);
        left.fork();
        int r = right.compute();
        return Math.max(left.join(), r);
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Merge sort', 'Write `class PSort` with `static <T> void sort(java.util.concurrent.ForkJoinPool pool, T[] a, java.util.Comparator<? super T> c)`: a **stable** parallel merge sort in the array itself, without `Arrays.parallelSort`. Parts up to 1,000 elements may be sorted with `Arrays.sort(a, lo, hi, c)`.', `import java.util.*;
import java.util.concurrent.*;
class PSort {
    static <T> void sort(ForkJoinPool pool, T[] a, Comparator<? super T> c) {
        int mid = a.length / 2;
        Arrays.sort(a, 0, mid, c);
        Arrays.sort(a, mid, a.length, c);
    }
}`,
  `var pool = new java.util.concurrent.ForkJoinPool(4); Random r = new Random(3);
Integer[] a = new Integer[50_000]; for (int i = 0; i < a.length; i++) a[i] = r.nextInt(1_000_000); Integer[] want = a.clone(); Arrays.sort(want);
PSort.sort(pool, a, Comparator.naturalOrder()); check(Arrays.equals(want, a), "50,000 numbers sorted");
String[] s = new String[20_000]; for (int i = 0; i < s.length; i++) s[i] = (char) ('a' + r.nextInt(5)) + "" + i; String[] w = s.clone(); Comparator<String> first = Comparator.comparing(x -> x.charAt(0)); Arrays.sort(w, first);
PSort.sort(pool, s, first); check(Arrays.equals(w, s), "stable: equal ones keep their order");
Integer[] e = {}; PSort.sort(pool, e, Comparator.naturalOrder()); checkEq(0, e.length, "empty"); Integer[] one = {7}; PSort.sort(pool, one, Comparator.naturalOrder()); checkEq(7, one[0], "one element");
Integer[] d = {3, 1, 2}; PSort.sort(pool, d, Comparator.reverseOrder()); checkEq("[3, 2, 1]", Arrays.toString(d), "descending"); check(pool.getStealCount() > 0, "the work was done in the pool"); pool.shutdown();`,
  `import java.util.*;
import java.util.concurrent.*;
class PSort {
    static <T> void sort(ForkJoinPool pool, T[] a, Comparator<? super T> c) { pool.invoke(new Part<>(a, 0, a.length, c)); }

    private static class Part<T> extends RecursiveAction {
        final T[] a; final int lo, hi; final Comparator<? super T> c;
        Part(T[] a, int lo, int hi, Comparator<? super T> c) { this.a = a; this.lo = lo; this.hi = hi; this.c = c; }
        @Override protected void compute() {
            if (hi - lo <= 1_000) { Arrays.sort(a, lo, hi, c); return; }
            int mid = (lo + hi) >>> 1;
            invokeAll(new Part<>(a, lo, mid, c), new Part<>(a, mid, hi, c));
            T[] left = Arrays.copyOfRange(a, lo, mid);
            for (int i = 0, r = mid, k = lo; i < left.length; k++)
                a[k] = r < hi && c.compare(a[r], left[i]) < 0 ? a[r++] : left[i++];   // equal: the left one first
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Sum of a tree', 'Given `record Node(long value, java.util.List<Node> children)`. Write `class Trees` (with this record nested in it) and `static long sum(java.util.concurrent.ForkJoinPool pool, Node root)`: sum of all values, with one `RecursiveTask` per node. All the children of a node must be forked **before** one of them is joined. `null` as the root gives 0.', `import java.util.*;
import java.util.concurrent.*;
class Trees {
    record Node(long value, List<Node> children) { }
    static long sum(ForkJoinPool pool, Node root) {
        if (root == null) return 0;
        return root.value();
    }
}`,
  `var pool = new java.util.concurrent.ForkJoinPool(4);
java.util.function.BiFunction<Long, List<Trees.Node>, Trees.Node> n = Trees.Node::new;
checkEq(0L, Trees.sum(pool, null), "no tree"); checkEq(5L, Trees.sum(pool, n.apply(5L, List.of())), "one node");
checkEq(10L, Trees.sum(pool, n.apply(1L, List.of(n.apply(2L, List.of(n.apply(3L, List.of()))), n.apply(4L, List.of())))), "small tree");
List<Trees.Node> level = new ArrayList<>(); for (long i = 1; i <= 4096; i++) level.add(n.apply(i, List.of()));
while (level.size() > 1) { List<Trees.Node> up = new ArrayList<>(); for (int i = 0; i < level.size(); i += 4) up.add(n.apply(0L, level.subList(i, i + 4))); level = up; }
checkEq(4096L * 4097 / 2, Trees.sum(pool, level.get(0)), "4096 leaves");
Trees.Node chain = n.apply(1L, List.of()); for (int i = 0; i < 300; i++) chain = n.apply(1L, List.of(chain)); checkEq(301L, Trees.sum(new java.util.concurrent.ForkJoinPool(1), chain), "deep chain with one worker");
var together = new java.util.concurrent.CyclicBarrier(3);
class Meet extends AbstractList<Trees.Node> { public int size() { try { together.await(3, java.util.concurrent.TimeUnit.SECONDS); } catch (Exception e) { throw new IllegalStateException("children do not run in parallel"); } return 0; } public Trees.Node get(int i) { throw new IndexOutOfBoundsException(); } public Iterator<Trees.Node> iterator() { size(); return Collections.emptyIterator(); } }
boolean ok; try { ok = Trees.sum(pool, n.apply(0L, List.of(n.apply(1L, new Meet()), n.apply(1L, new Meet()), n.apply(1L, new Meet())))) == 3; } catch (RuntimeException e) { ok = false; }
check(ok, "children are forked before one is joined"); pool.shutdown();`,
  `import java.util.*;
import java.util.concurrent.*;
class Trees {
    record Node(long value, List<Node> children) { }
    static long sum(ForkJoinPool pool, Node root) { return root == null ? 0 : pool.invoke(new Sum(root)); }

    private static class Sum extends RecursiveTask<Long> {
        final Node node;
        Sum(Node node) { this.node = node; }
        @Override protected Long compute() {
            Deque<Sum> parts = new ArrayDeque<>();
            for (Node c : node.children()) { Sum s = new Sum(c); s.fork(); parts.push(s); }
            long total = node.value();
            while (!parts.isEmpty()) total += parts.pop().join();     // the last one forked first
            return total;
        }
    }
}`, { local: 'it needs real threads' }],
],
'completable-future': [
  ['m', 'What can a `CompletableFuture` do that a plain `Future` from an executor cannot?', ['Chain further steps without waiting', 'Return a value', 'Be cancelled', 'Report an exception'], 0, 'Also combining, and completing by hand.'],
  ['m', 'A function returns a `CompletableFuture<B>`. Which method gives `CompletableFuture<B>` rather than a nested one?', ['thenApply', 'thenCompose', 'thenAccept', 'thenRun'], 1, 'thenCompose corresponds to flatMap.'],
  ['m', 'Which method combines two independent futures with a function of two values?', ['thenCompose', 'allOf', 'thenCombine', 'applyToEither'], 2, 'Both run in parallel if both have been started before.'],
  ['m', 'Where does `supplyAsync(f)` run without an executor?', ['In the calling thread', 'In a new thread', 'In a cached pool', 'In the common ForkJoinPool'], 3, 'So it is unsuitable for blocking calls.'],
  ['m', 'What is the result type of `CompletableFuture.allOf(…)`?', ['CompletableFuture<Void>', 'CompletableFuture<List<Object>>', 'CompletableFuture<Object>', 'List<CompletableFuture>'], 0, 'Fetch the values from the individual futures with join.'],
  ['m', 'What does `anyOf` do if the first future to finish ends with an error?', ['It waits for the first success', 'It ends with this error', 'It returns null', 'It restarts it'], 1, 'invokeAny, on the other hand, waits for the first success.'],
  ['m', 'Which method is only called on an error, and supplies a substitute value?', ['handle', 'whenComplete', 'exceptionally', 'thenAccept'], 2, 'It corresponds to catch.'],
  ['m', 'What distinguishes `whenComplete` from `handle`?', ['It is only called on success', 'It runs asynchronously', 'It is faster', 'It does not change the result, it only watches'], 3, 'handle returns a new value.'],
  ['m', 'What does `cancel(true)` do with a `CompletableFuture` whose supplier is running?', ['It completes the future with CancellationException, the supplier runs on', 'It interrupts the thread', 'It waits for the end', 'It throws an exception'], 0, 'The parameter has no effect in this class.'],
  ['m', 'Which thread runs `f` in `cf.thenApply(f)` if `cf` is already complete?', ['A thread of the common pool', 'The calling thread', 'The thread that completed cf', 'A new thread'], 1, 'If it is not complete yet, the completing thread does it.'],
  ['m', 'What is the difference between `get()` and `join()`?', ['join does not wait', 'get returns an Optional', 'get throws the checked ExecutionException, join the unchecked CompletionException', 'join interrupts the task'], 2, 'That is why join suits lambdas.'],
  ['m', 'What does `completeOnTimeout(v, 1, SECONDS)` do?', ['It throws after 1 s', 'It waits 1 s in any case', 'It stops the work after 1 s', 'It completes with v if no result is there after 1 s'], 3, 'orTimeout would complete with a TimeoutException.'],
  ['m', 'What happens to `thenApply` steps after a step that threw?', ['They are skipped', 'They get null', 'They run as usual', 'They are repeated'], 0, 'Until exceptionally or handle deals with the error.'],
  ['m', 'Which exception may the function in `exceptionally` receive?', ['Always the original', 'Sometimes the original, sometimes a CompletionException around it', 'Always an ExecutionException', 'Only RuntimeException'], 1, 'So unwrap it before checking the type.'],
  ['m', 'How do you turn a callback API into a `CompletableFuture`?', ['With Thread.sleep', 'With supplyAsync around the callback', 'Create an empty one and call complete or completeExceptionally in the callback', 'It is not possible'], 2, 'Every path must complete the future.'],
  ['m', 'What does `complete("b")` return on a future already completed with "a"?', ['"a"', '"b"', 'An exception', 'false, and the value stays "a"'], 3, 'Only the first completion counts.'],
  ['m', 'The steps A and B are independent, each 100 ms. Which code takes about 100 ms?', ['Start both, then a.thenCombine(b, f).join()', 'a().join(); b().join()', 'a().thenCompose(x -> b())', 'a().thenApply(x -> b().join())'], 0, 'In the others B begins only after A.'],
  ['m', 'What does `f.thenApply(x -> x + 1); return f.join();` return?', ['The value plus 1', 'The old value, the new future is thrown away', 'null', 'An exception'], 1, 'Work with the return value of thenApply.'],
  ['m', 'You want to add a log entry after each call, without changing the result. What suits?', ['handle', 'exceptionally', 'whenComplete', 'thenCompose'], 2, 'It receives both value and error and passes them on.'],
  ['m', 'When are virtual threads with `get()` often a better choice than a long chain?', ['With pure computing', 'With Java 8', 'If the library returns a CompletableFuture', 'With many dependent waiting steps, conditions and loops'], 3, 'The code stays sequential, and stack traces readable.'],
  ['o', `System.out.println(java.util.concurrent.CompletableFuture.supplyAsync(() -> 5)
    .thenApply(x -> x * 2).thenCombine(java.util.concurrent.CompletableFuture.supplyAsync(() -> 3), Integer::sum).join());`, ['10', '13', '16', '8'], 1, '5 × 2 = 10, plus 3.'],
  ['o', `var f = java.util.concurrent.CompletableFuture.supplyAsync(() -> Integer.parseInt("x"))
    .thenApply(n -> n + 1)
    .exceptionally(e -> -1)
    .thenApply(n -> n * 10);
System.out.println(f.join());`, ['0', 'CompletionException', '-10', '-1'], 2, 'The first thenApply is skipped, and the last works with the substitute.'],
  ['o', `var f = java.util.concurrent.CompletableFuture.completedFuture("a");
f.thenApply(s -> s + "b");
System.out.println(f.join() + " " + f.thenApply(s -> s + "c").join());`, ['ab abc', 'a abc', 'ab ac', 'a ac'], 3, 'thenApply returns a new future and does not change the old one.'],
  ['o', `var f = new java.util.concurrent.CompletableFuture<Integer>();
System.out.println(f.complete(1) + " " + f.complete(2) + " " + f.join() + " " + f.isDone());`, ['true false 1 true', 'true true 2 true', 'true false 2 true', 'false false 1 true'], 0, 'The second completion has no effect.'],
  ['o', `var f = java.util.concurrent.CompletableFuture.<Integer>failedFuture(new IllegalStateException("x"));
try { f.join(); }
catch (java.util.concurrent.CompletionException e) { System.out.print(e.getCause().getMessage() + " "); }
System.out.println(f.isCompletedExceptionally() + " " + f.handle((v, e) -> v == null ? "error" : "ok").join());`, ['x false ok', 'x true error', 'null true error', 'x true null'], 1, 'handle is called with v = null and the exception.'],
  ['o', `Object o = java.util.concurrent.CompletableFuture.completedFuture(1)
    .thenApply(x -> java.util.concurrent.CompletableFuture.completedFuture(x + 1)).join();
Object p = java.util.concurrent.CompletableFuture.completedFuture(1)
    .thenCompose(x -> java.util.concurrent.CompletableFuture.completedFuture(x + 1)).join();
System.out.println((o instanceof Integer) + " " + p);`, ['true 2', 'true 1', 'false 2', 'false null'], 2, 'thenApply leaves a future in the future, thenCompose flattens it.'],
  ['o', `var a = new java.util.concurrent.CompletableFuture<String>();
var b = new java.util.concurrent.CompletableFuture<String>();
var any = java.util.concurrent.CompletableFuture.anyOf(a, b);
var all = java.util.concurrent.CompletableFuture.allOf(a, b);
b.complete("B");
System.out.println(any.join() + " " + all.isDone());`, ['null false', 'B true', 'A false', 'B false'], 3, 'anyOf needs one, allOf needs both.'],
  ['o', `int v = new java.util.concurrent.CompletableFuture<Integer>()
    .completeOnTimeout(7, 20, java.util.concurrent.TimeUnit.MILLISECONDS)
    .thenApply(x -> x + 1).join();
System.out.println(v);`, ['8', '7', 'TimeoutException', 'It hangs'], 0, 'After 20 ms the substitute is used, and the chain continues.'],
  ['o', `StringBuffer sb = new StringBuffer();
java.util.concurrent.CompletableFuture.completedFuture("v")
    .whenComplete((v, e) -> sb.append(v + e + " "))
    .thenAccept(v -> sb.append(v))
    .thenRun(() -> sb.append("!")).join();
System.out.println(sb);`, ['vnull !', 'vnull v!', 'null v!', 'v v!'], 1, 'whenComplete gets null as the error and passes the value on.'],
  ['o', `Thread me = Thread.currentThread();
var done = java.util.concurrent.CompletableFuture.completedFuture(1);
boolean a = done.thenApply(x -> Thread.currentThread() == me).join();
boolean b = done.thenApplyAsync(x -> Thread.currentThread() == me, r -> new Thread(r).start()).join();
System.out.println(a + " " + b);`, ['false false', 'false true', 'true false', 'true true'], 2, 'On a finished future thenApply runs in the caller; Async uses the executor.'],
  ['o', `var fs = List.of(1, 2, 3).stream()
    .map(i -> java.util.concurrent.CompletableFuture.supplyAsync(() -> { if (i == 2) throw new IllegalStateException(); return i; })
        .exceptionally(e -> 0)).toList();
System.out.println(fs.stream().mapToInt(java.util.concurrent.CompletableFuture::join).sum());`, ['6', 'CompletionException', '3', '4'], 3, 'The failed one counts as 0, the others are not affected.'],
  ['o', `var f = new java.util.concurrent.CompletableFuture<String>();
var g = f.thenApply(s -> s + "!");
f.cancel(true);
System.out.println(f.isCancelled() + " " + g.isCompletedExceptionally() + " " + g.isCancelled());`, ['true true false', 'true false false', 'true true true', 'false true false'], 0, 'The dependent one fails with a CompletionException, whose cause is the cancellation.'],
  ['t', 'Compare `Future` and `CompletableFuture`.', 'A Future is a handle for a result which is created elsewhere. I can wait with get, ask isDone, and cancel. To react to the result I must block a thread, and for combining several, program it myself.\nCompletableFuture implements Future and CompletionStage. I can describe what follows: convert with thenApply, attach another asynchronous step with thenCompose, combine two with thenCombine, wait for many with allOf. Errors run through the chain and are handled with exceptionally or handle. It can be completed from outside, which suits callbacks, and it has time limits since Java 9. On the other hand, cancel does not interrupt the work, unlike with a Future from submit. The price is code that is harder to read and to debug.'],
  ['t', 'Explain `thenApply`, `thenCompose` and `thenCombine` with an example.', 'thenApply converts the result with an ordinary function, for example a customer to his name. From CompletableFuture<Customer> it makes CompletableFuture<String>. It corresponds to map. thenCompose is for a function that itself returns a future, for example loading the orders of this customer. With thenApply there would be a nested future, thenCompose flattens it, just like flatMap. The two steps run one after the other.\nthenCombine joins two futures that do not depend on each other, such as the orders and the exchange rate, with a function of both values. If both are already started, they run at the same time, and the total time is that of the slower one. The invoice is thus: customer, thenCompose to the orders, thenCombine with the rate.'],
  ['t', 'How do you handle errors in a `CompletableFuture` chain?', 'If a step throws, the future is completed with the exception, and the following normal steps are skipped. exceptionally receives the exception and supplies a substitute value, after which the chain continues normally. handle is called in both cases with value and error, and returns a new value, so it also suits converting into a result object. whenComplete is also always called, but leaves the outcome unchanged; I use it for logging and metrics. Since Java 12 exceptionallyCompose can start an asynchronous alternative.\nSince the exception may be wrapped in a CompletionException, I unwrap it first. At the end of the chain, join throws a CompletionException, and get an ExecutionException. A chain without any handling, whose future nobody looks at, swallows the error silently; so at least a whenComplete with logging belongs there.'],
  ['t', 'Which thread executes the steps of a chain, and why does that matter?', 'supplyAsync runs in the given executor, or in the common pool. A step without the suffix Async is run by the thread that completes the previous stage, or, if it is already complete, by the thread that attaches the step. With Async it goes to the common pool, or to the executor passed in.\nThis matters because a blocking step without Async can occupy a thread that is meant for something else, such as the selector thread of an HTTP client or my request thread. In the common pool it would obstruct all the parallel streams. In addition thread-bound contexts are missing: security context, transaction, MDC. So my rule is: short pure conversions without Async, everything longer with Async and my own executor, and I pass on context as values.'],
  ['t', 'How do you run 1,000 calls in parallel with at most 20 at a time and collect the results?', 'I need a limit, as otherwise all start at once. Variant one: an executor with 20 threads, and for each id supplyAsync with this executor. Variant two: virtual threads and a Semaphore with 20 permits, acquired in the task and released in finally. The futures are first collected in a list; if I called join in the same stream, lazy evaluation would make it sequential.\nThen allOf over the array of futures, and afterwards join on each, in the order of the ids. Each future has its own error handling, for example exceptionally with an empty Optional, if a partial result is acceptable, and a time limit at the HTTP client. In addition I would ask if the other service offers a bulk endpoint, because one call with 1,000 ids is better than any parallelism.'],
  ['t', 'What are the pitfalls of `orTimeout` and `cancel`?', 'Both complete only the CompletableFuture object. orTimeout sets a TimeoutException after the given time, and completeOnTimeout a substitute value; cancel completes with a CancellationException. The thread that is working on the result does not notice anything: it is neither interrupted nor stopped, as the future has no link to it. The boolean parameter of cancel has no effect.\nThe consequence is that under load the pool remains occupied by work nobody is waiting for any more. So a time limit belongs in the operation as well: timeout in the HttpRequest, query timeout in JDBC, limits in the connection pool. If I must be able to interrupt, I use submit on an ExecutorService and Future.cancel(true), or structured concurrency, where leaving the scope cancels the subtasks.'],
  ['t', 'How do you wrap a callback-based API in a `CompletableFuture`?', 'I create an empty CompletableFuture, call the API, and in its callback complete the future: with complete for a result, with completeExceptionally for an error. Then I return the future. The caller can now attach steps and need not know about the callback.\nThree points matter. Every path must lead to a completion, including the case that the call itself throws before the callback has been registered; I catch this exception and complete with it. If the API may never answer, orTimeout is needed. And steps attached without Async run in the callback thread of the library, so I either hand over with Async to my own executor or complete with completeAsync. If the API calls the callback several times, only the first one counts; for streams of events Flow is the right tool.'],
  ['t', 'What does `allOf` do, and how do you get a typed list of the results?', 'allOf takes an array of futures and returns a CompletableFuture<Void> that is complete as soon as all of them are. It does not contain the values, because the types can differ. If one has failed, allOf also ends with an exception, but only when all have ended; it does not cancel the rest.\nFor a list of results I keep the list of futures, create allOf with toArray(CompletableFuture[]::new), and attach thenApply, in which I call join on each. At this point nothing blocks any more, as all are done, and the order is that of the original list. This results in a helper method from List<CompletableFuture<T>> to CompletableFuture<List<T>>. If single failures should be tolerated, each gets its exceptionally before it goes into allOf.'],
  ['t', 'Are `CompletableFuture` chains still needed with virtual threads?', 'Less often. Chains were needed above all so as not to block expensive platform threads. With virtual threads blocking costs almost nothing, so I can write the steps as ordinary code, with loops, try/catch and readable stack traces. For parallel parts I submit tasks to an executor with one virtual thread per task, and call get. Structured concurrency goes further and takes care of errors and cancellation.\nCompletableFuture remains useful when a library delivers it, such as HttpClient.sendAsync, for bridging callbacks, for racing with a time limit or the first success, and for combining two or three calls in one line. It is also available since Java 8. In new code for Java 21 and later, I would not build long chains any more.'],
  ['t', 'What is wrong with `list.stream().map(x -> supplyAsync(() -> f(x))).map(CompletableFuture::join).toList()`?', 'Streams work lazily and element by element. The terminal operation fetches the first element, runs through map with supplyAsync, then immediately through map with join, i.e. it waits for the result, and only then is the second element fetched. So there is never more than one task running, and the program is slower than without any parallelism.\nThe solution is to separate it into two streams: the first starts all tasks and collects the futures with toList; the second calls join on each. A second fault is the missing executor: the work goes to the common pool, whose size only suits computing tasks. With blocking calls I pass on an executor of my own, or use mapConcurrent from the gatherers, available since Java 24, which limits the number and keeps the order.'],
  ['c', 'All results in one list', 'Write `class Futures` with `static <T> java.util.concurrent.CompletableFuture<java.util.List<T>> all(java.util.List<java.util.concurrent.CompletableFuture<T>> fs)`: ends with all values in the order of the list, without blocking a thread. As soon as **one** fails, the result must fail at once (without waiting for the others), with the original exception as the cause.', `import java.util.*;
import java.util.concurrent.*;
class Futures {
    static <T> CompletableFuture<List<T>> all(List<CompletableFuture<T>> fs) {
        List<T> out = new ArrayList<>();
        for (CompletableFuture<T> f : fs) if (f.isDone()) out.add(f.join());
        return CompletableFuture.completedFuture(out);
    }
}`,
  `var a = new java.util.concurrent.CompletableFuture<String>(); var b = new java.util.concurrent.CompletableFuture<String>(); var c = java.util.concurrent.CompletableFuture.completedFuture("c");
var r = Futures.all(List.of(a, b, c)); check(!r.isDone(), "does not block, not finished yet"); b.complete("b"); check(!r.isDone(), "one is missing"); a.complete("a"); checkEq(List.of("a", "b", "c"), r.join(), "order of the list");
checkEq(List.of(), Futures.all(new ArrayList<java.util.concurrent.CompletableFuture<String>>()).join(), "empty list");
var d = new java.util.concurrent.CompletableFuture<String>(); var e = new java.util.concurrent.CompletableFuture<String>(); var q = Futures.all(List.of(d, e)); e.completeExceptionally(new IllegalStateException("e"));
check(q.isCompletedExceptionally(), "fails at once, although d is still open");
String m = "none"; try { if (q.isDone()) q.join(); } catch (java.util.concurrent.CompletionException x) { Throwable t = x; while (t.getCause() != null) t = t.getCause(); m = t.getMessage(); } checkEq("e", m, "the original exception");
var n = new java.util.concurrent.CompletableFuture<String>(); var s = Futures.all(Arrays.asList(n)); n.complete(null); checkEq(Arrays.asList((String) null), s.join(), "null values are allowed");`,
  `import java.util.*;
import java.util.concurrent.*;
class Futures {
    static <T> CompletableFuture<List<T>> all(List<CompletableFuture<T>> fs) {
        CompletableFuture<List<T>> result = new CompletableFuture<>();
        for (CompletableFuture<T> f : fs)
            f.whenComplete((v, e) -> { if (e != null) result.completeExceptionally(e); });   // the first failure wins
        CompletableFuture.allOf(fs.toArray(CompletableFuture[]::new)).thenRun(() -> {
            List<T> out = new ArrayList<>();
            for (CompletableFuture<T> f : fs) out.add(f.join());                              // all done: no waiting
            result.complete(out);
        });
        return result;
    }
}`],
  ['c', 'Lowest price in time', 'Write `class Prices` with `static java.util.OptionalInt lowest(java.util.List<java.util.function.Supplier<Integer>> suppliers, long millis, java.util.concurrent.Executor pool)`: asks all suppliers at the same time and returns the lowest price that arrives within `millis`. Failed and late ones are ignored; without any price `OptionalInt.empty()`.', `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Prices {
    static OptionalInt lowest(List<Supplier<Integer>> suppliers, long millis, Executor pool) {
        return suppliers.stream().mapToInt(Supplier::get).min();
    }
}`,
  `var pool = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor(); var meet = new java.util.concurrent.CyclicBarrier(3);
java.util.function.Supplier<Integer> late = () -> { try { Thread.sleep(8000); } catch (InterruptedException e) { } return 1; }, bad = () -> { throw new IllegalStateException("x"); };
java.util.function.IntFunction<java.util.function.Supplier<Integer>> p = v -> () -> { try { meet.await(3, java.util.concurrent.TimeUnit.SECONDS); } catch (Exception e) { throw new IllegalStateException("not in parallel"); } return v; };
long t = System.nanoTime();
checkEq(OptionalInt.of(4750), Prices.lowest(List.of(p.apply(4990), late, p.apply(4750), bad, p.apply(5100)), 800, pool), "lowest in time, asked in parallel");
check((System.nanoTime() - t) / 1_000_000 < 4000, "does not wait for the late one");
checkEq(OptionalInt.empty(), Prices.lowest(List.of(bad, late), 100, pool), "no price at all"); checkEq(OptionalInt.empty(), Prices.lowest(List.of(), 100, pool), "no suppliers");
checkEq(OptionalInt.of(-5), Prices.lowest(List.of(() -> -5, () -> 0), 3000, pool), "0 and negative are values"); pool.shutdownNow();`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Prices {
    static OptionalInt lowest(List<Supplier<Integer>> suppliers, long millis, Executor pool) {
        List<CompletableFuture<Integer>> all = suppliers.stream()
            .map(s -> CompletableFuture.supplyAsync(s, pool)
                .completeOnTimeout(null, millis, TimeUnit.MILLISECONDS)
                .exceptionally(e -> null))
            .toList();                                          // start all of them first
        return all.stream().map(CompletableFuture::join).filter(Objects::nonNull).mapToInt(x -> x).min();
    }
}`, { local: 'it needs real threads and time limits' }],
  ['c', 'Try again without blocking', 'Write `class Retry` with `static <T> java.util.concurrent.CompletableFuture<T> call(java.util.function.Supplier<java.util.concurrent.CompletableFuture<T>> action, int attempts)`: starts the action; if its future fails, it starts the action again, at most `attempts` times in all. After the last failure the result ends with the **last original** exception (as the cause in `join`). No thread may be blocked. If the action itself throws, that counts as a failure.', `import java.util.concurrent.*;
import java.util.function.*;
class Retry {
    static <T> CompletableFuture<T> call(Supplier<CompletableFuture<T>> action, int attempts) {
        return action.get();
    }
}`,
  `int[] n = {0}; java.util.function.Supplier<java.util.concurrent.CompletableFuture<String>> third = () -> ++n[0] < 3 ? java.util.concurrent.CompletableFuture.failedFuture(new IllegalStateException("no " + n[0])) : java.util.concurrent.CompletableFuture.completedFuture("ok " + n[0]);
String r; try { r = Retry.call(third, 5).join(); } catch (java.util.concurrent.CompletionException e) { r = "error"; } checkEq("ok 3", r, "third attempt succeeds"); checkEq(3, n[0], "no further attempts after a success");
n[0] = 0; try { Retry.call(third, 2).join(); r = "ok"; } catch (java.util.concurrent.CompletionException e) { r = e.getCause().getClass().getSimpleName() + " " + e.getCause().getMessage(); } checkEq("IllegalStateException no 2", r, "last original exception"); checkEq(2, n[0], "two attempts");
var open = new ArrayList<java.util.concurrent.CompletableFuture<String>>(); var f = Retry.call(() -> { var c = new java.util.concurrent.CompletableFuture<String>(); open.add(c); return c; }, 3);
check(!f.isDone() && open.size() == 1, "does not block, one attempt is running"); open.get(0).completeExceptionally(new java.io.IOException("a")); checkEq(2, open.size(), "second attempt after the failure"); if (open.size() > 1) open.get(1).complete("x"); check(f.isDone(), "finished"); if (f.isDone() && !f.isCompletedExceptionally()) checkEq("x", f.join(), "value");
int[] k = {0}; try { r = Retry.<String>call(() -> { if (++k[0] == 1) throw new IllegalArgumentException("sync"); return java.util.concurrent.CompletableFuture.completedFuture("fine"); }, 2).join(); } catch (RuntimeException e) { r = "thrown"; } checkEq("fine", r, "an exception in the action itself counts as a failure");`,
  `import java.util.concurrent.*;
import java.util.function.*;
class Retry {
    static <T> CompletableFuture<T> call(Supplier<CompletableFuture<T>> action, int attempts) {
        CompletableFuture<T> result = new CompletableFuture<>();
        attempt(action, attempts, result);
        return result;
    }
    private static <T> void attempt(Supplier<CompletableFuture<T>> action, int left, CompletableFuture<T> result) {
        CompletableFuture<T> f;
        try { f = action.get(); } catch (RuntimeException e) { f = CompletableFuture.failedFuture(e); }
        f.whenComplete((v, e) -> {
            if (e == null) result.complete(v);
            else if (left > 1) attempt(action, left - 1, result);
            else result.completeExceptionally(e instanceof CompletionException && e.getCause() != null ? e.getCause() : e);
        });
    }
}`],
],
'concurrency-vs-parallelism': [
  ['m', 'What is concurrency?', ['Several tasks are in progress in the same period', 'Several steps run at the same instant', 'One task uses several cores', 'Tasks run one after the other'], 0, 'Their steps may also alternate on a single core.'],
  ['m', 'What does parallelism require?', ['Several threads', 'Several executing units, such as cores', 'An ExecutorService', 'A lock'], 1, 'Only then do steps really happen at the same time.'],
  ['m', 'Which formula is Amdahl’s law (s = sequential share, n = cores)?', ['n − s(n − 1)', 's + (1 − s) × n', '1 ÷ (s + (1 − s) ÷ n)', 'n ÷ s'], 2, 'The first is Gustafson’s law.'],
  ['m', '25 % of a program is sequential. What is the greatest speedup possible?', ['25', '75', '3', '4'], 3, '1 ÷ 0.25 = 4, however many cores there are.'],
  ['m', 'A slow program uses 4 % of the CPU. What is it doing for the most part?', ['Waiting, e.g. for the network or the database', 'Computing', 'Collecting garbage', 'Switching threads'], 0, 'So concurrency helps, more cores do not.'],
  ['m', 'What do 1,000 threads bring on 8 cores for pure computing?', ['125 times the speed', 'No more than about 8 threads, and additional switching', '1,000 times the speed', 'Less memory consumption'], 1, 'The cores are the limit.'],
  ['m', 'What is the efficiency with a speedup of 6 on 8 cores?', ['48 %', '133 %', '75 %', '60 %'], 2, 'Speedup divided by cores: 6 ÷ 8 = 0.75.'],
  ['m', 'Which question does Gustafson’s law answer?', ['How much faster does the same work get?', 'How many locks are needed?', 'How large is the queue?', 'How much more work is possible in the same time?'], 3, 'The parallel share grows along with the cores.'],
  ['m', 'What counts as a sequential part in Amdahl’s sense?', ['A lock that all the threads need', 'A loop over independent elements', 'A virtual thread', 'A local variable'], 0, 'In the critical section only one thread works at a time.'],
  ['m', 'Is concurrency possible without parallelism?', ['No, never', 'Yes, e.g. many threads on one core', 'Only with virtual threads', 'Only in JavaScript'], 1, 'The scheduler alternates between the tasks.'],
  ['m', 'What does the universal scalability law add to Amdahl’s law?', ['The memory size', 'The clock frequency', 'The cost of coordination, which makes the curve fall again', 'The number of requests'], 2, 'This effort grows almost quadratically with the number of threads.'],
  ['m', 'Why are parallel streams in a busy web server usually no gain?', ['They are forbidden', 'They use virtual threads', 'They need more memory', 'The cores are already busy with other requests'], 3, 'The requests themselves are the parallelism.'],
  ['m', 'A job has 5 minutes of sequential reading and 95 of computing. On 16 cores, what brings the most?', ['Reading the file in parallel parts', 'Twice the number of cores', 'More threads than cores', 'A higher thread priority'], 0, '1 + 5.9 = 6.9 minutes, against 8.0 with 32 cores.'],
  ['m', 'What is throughput?', ['The duration of one request', 'The number of requests completed per unit of time', 'The number of threads', 'The size of the queue'], 1, 'The duration is the latency.'],
  ['m', 'A page needs 10 parallel parts, each slow with a probability of 1 %. How many of the pages are slow?', ['1 %', '0.1 %', 'about 10 %', '100 %'], 2, '1 − 0.99¹⁰ = 9.6 %, since the slowest part decides.'],
  ['m', 'Which tool suits 500 HTTP calls?', ['A parallel stream', 'RecursiveTask', 'The Vector API', 'Virtual threads with a semaphore'], 3, 'It is waiting work with a limit for the other side.'],
  ['m', 'What is an example of parallelism **without** concurrency?', ['A SIMD instruction that adds eight numbers at once', 'A web server on one core', 'Two threads on one core', 'An event loop'], 0, 'One task, several steps at the same instant.'],
  ['m', 'Amdahl’s law is optimistic. Why?', ['It assumes infinitely fast cores', 'It ignores the cost of coordination, memory and caches', 'It assumes no sequential part', 'It only counts virtual threads'], 1, 'Real curves often fall again.'],
  ['m', 'You measure a speedup of 4 on 4 cores, and 4.1 on 8. What do you suspect?', ['The algorithm is perfect', 'The sequential part is 0', 'Another limit, such as memory bandwidth, a lock, or only 4 physical cores', 'A measurement error in any case'], 2, 'Hardware threads are not full cores.'],
  ['m', 'What should you check before parallelising?', ['The thread priority', 'The number of classes', 'The Java version only', 'Whether a better algorithm or an index solves the problem'], 3, 'From O(n²) to O(n log n) brings more than any number of cores.'],
  ['o', `double s = 0.2, n = 8;
System.out.println(Math.round(1 / (s + (1 - s) / n) * 10) / 10.0);`, ['5.0', '3.3', '6.4', '8.0'], 1, '1 ÷ (0.2 + 0.1) = 3.33.'],
  ['o', `for (int p : new int[] {50, 10, 1}) System.out.print(100 / p + " ");
System.out.println();`, ['50 90 99', '2 10 99', '2 10 100', '50 10 1'], 2, 'The upper limit 1 ÷ s for three shares.'],
  ['o', `double seq = 10, par = 90;
for (int n : new int[] {1, 9, 90}) System.out.print((int) (seq + par / n) + " ");
System.out.println();`, ['100 10 1', '100 20 10', '90 10 1', '100 20 11'], 3, 'The sequential 10 remain, however many cores.'],
  ['o', `double s = 0.1;
int n = 11;
System.out.println(Math.round(n - s * (n - 1)) + " " + Math.round(10 / (s + (1 - s) / n)) / 10.0);`, ['10 5.5', '5 10.0', '11 5.5', '10 11.0'], 0, 'Gustafson gives 10, and Amdahl 5.5 for the same numbers.'],
  ['o', `double speedup = 3, n = 4;
double s = (1 / speedup - 1 / n) / (1 - 1 / n);
System.out.println(Math.round(s * 1000) / 10.0 + " %");`, ['25.0 %', '11.1 %', '33.3 %', '8.3 %'], 1, '(0.3333 − 0.25) ÷ 0.75 = 0.111.'],
  ['o', `int tasks = 12, ms = 100;
for (int threads : new int[] {1, 5, 12, 100}) System.out.print((tasks + threads - 1) / threads * ms + " ");
System.out.println();`, ['1200 240 100 12', '1200 200 100 100', '1200 300 100 100', '1200 300 100 0'], 2, 'Waiting tasks in rounds: with 5 threads there are 3 rounds.'],
  ['o', `double best = 0; int at = 0;
for (int n = 1; n <= 100; n++) {
    double s = n / (1 + 0.1 * (n - 1) + 0.01 * n * (n - 1));
    if (s > best) { best = s; at = n; }
}
System.out.println(at + " " + (best < at));`, ['100 true', '1 false', '50 true', '9 true'], 3, 'With coordination costs the maximum is at about √((1 − 0.1) ÷ 0.01) ≈ 9.5.'],
  ['o', `System.out.println(Math.round((1 - Math.pow(0.99, 10)) * 100) + " " + Math.round((1 - Math.pow(0.99, 100)) * 100));`, ['10 63', '10 100', '1 10', '1 63'], 0, 'With 100 parts nearly two thirds of the pages are slow.'],
  ['o', `StringBuilder core = new StringBuilder();
String[] tasks = {"AA", "BB", "CC"};
for (int step = 0; step < 2; step++) for (String t : tasks) core.append(t.charAt(step));
System.out.println(core + " " + core.length());`, ['AABBCC 6', 'ABCABC 6', 'ABCABC 2', 'ABC 3'], 1, 'Concurrent on one core: steps alternate, the total effort stays 6.'],
  ['o', `int[] a = IntStream.rangeClosed(1, 100).toArray();
int seq = Arrays.stream(a).sum(), par = Arrays.stream(a).parallel().sum();
System.out.println((seq == par) + " " + par);`, ['false 5050', 'true 5000', 'true 5050', 'Not determined'], 2, 'Parallelism changes the execution, not the result, as addition is associative.'],
  ['o', `double time8 = 5 + 95.0 / 8, time64 = 5 + 95.0 / 64;
System.out.println(Math.round(time8 * 8) + " " + Math.round(time64 * 64));`, ['100 100', '135 135', '415 135', '135 415'], 3, 'Core minutes: the large machine is faster, but uses three times as much.'],
  ['o', `double s = 0.05;
int n = 1;
while (1 / (s + (1 - s) / n) < 10) n++;
System.out.println(n);`, ['19', '10', '20', '200'], 0, 'For half of the maximum of 20, you need 19 cores.'],
  ['t', 'Explain the difference between concurrency and parallelism with an example.', 'Concurrency means that several tasks are in progress in overlapping periods. It is a question of the structure of the program: it is divided into independent parts that can be interrupted and continued. Parallelism means that several steps run at the same instant, which requires several cores. It is a question of execution.\nExample: a cook prepares a soup and a salad alternately. That is concurrent, but only one hand movement happens at any time. If a second cook helps, the work is parallel. In Java, 100 threads on one core are concurrent; a parallel stream that sums an array on eight cores is parallel. A web server on several cores is both. In practice, concurrency helps with waiting, and parallelism with computing.'],
  ['t', 'State Amdahl’s law, and explain its practical meaning.', 'If s is the share of the running time that cannot be parallelised, the speedup on n cores is at most 1 divided by s plus (1 minus s) divided by n. With growing n it approaches 1 divided by s. With 5 percent the limit is 20, with 10 percent 10, with half only 2.\nPractically it means: before I buy cores or write parallel code, I estimate the sequential share and know the best possible result. With more cores the sequential part becomes dominant, so reducing it brings more than further hardware. It is an upper limit; synchronization, cache effects and the memory bus make the real result worse. And it explains why a contended lock destroys scaling: the time within it counts as sequential.'],
  ['t', 'What is the difference between I/O-bound and CPU-bound work, and which Java tools suit each?', 'I/O-bound work spends most of its time waiting for the network, database or disk, and the CPU is hardly used. Many tasks should then wait at the same time. Suitable are virtual threads, one per task, asynchronous APIs with CompletableFuture, or a large thread pool, always with a limit for the resource used.\nCPU-bound work uses the cores fully. Only as many threads as there are cores are sensible; suitable are parallel streams, the ForkJoinPool, or a fixed pool. More threads only cause switching. I recognise the kind by the CPU load and by thread dumps: many threads in WAITING or in socket reads mean I/O. For mixed work I separate the parts: waiting in virtual threads, computing in a pool of limited size.'],
  ['t', 'Compare Amdahl’s and Gustafson’s laws.', 'Amdahl considers a fixed amount of work and asks how much faster it gets with more cores. The sequential part remains constant and limits the speedup to its reciprocal. Gustafson considers a fixed time and asks how much more work can be done. He assumes that the parallel part grows with the number of cores, while the sequential one stays roughly the same. Then the scaled speedup is n minus s times (n minus 1), i.e. almost linear.\nWith s = 5 percent and 64 cores, Amdahl gives about 15 and Gustafson about 61. Both are right for their question. For a nightly job that should be finished sooner, Amdahl applies. For a simulation which uses a finer grid on a larger machine, or a server with more users, Gustafson describes it better.'],
  ['t', 'Why can a program become slower with more threads?', 'Because coordination costs something and grows with the number. Threads wait for the same locks, cache lines are sent back and forth between the cores, the scheduler must switch more often, and each change loses warm caches. In addition there are limits such as memory bandwidth, connection pools, and more memory for stacks, hence more work for the garbage collector. With computing work, everything above the number of cores is only switching.\nThe universal scalability law describes it with two parameters, contention and coordination; the second grows quadratically, so there is a maximum, after which the throughput falls. Therefore I measure with a growing number of threads, draw the curve, and choose a value a little below the peak. If it lies too low, I look for the shared resource with a profiler.'],
  ['t', 'You are to speed up a job that runs for two hours. How do you proceed?', 'First measure, not guess: a profiler or JFR shows where the time goes, and whether the job waits or computes. Then I look for the large non-parallel gains: a better algorithm, a missing index, batches instead of single statements, no repeated calculation. Often that alone suffices.\nThen I determine the parts that can run independently, and estimate the best possible result with Amdahl. If the job waits, I run the calls concurrently with a limit; if it computes, I divide the data among the cores. The sequential remainder, such as reading, combining and writing, I examine separately, as it becomes dominant. I check the correctness of the parallel version against the sequential one, measure with 1, 2, 4, 8 threads, and stop when the gain no longer justifies the effort.'],
  ['t', 'Which hidden sequential parts does a typical Java application have?', 'Above all locks used by all threads: a synchronized cache, a global counter, a logger that writes synchronously, a class with static synchronized methods. The time spent in them can only be used by one thread. Then limited resources such as a connection pool with ten places, or a single consumer of a queue.\nAlso the pauses of the garbage collector, class loading and JIT at the start, reading an input file from the beginning to the end, sorting or combining partial results, and the writing of the output. Finally the memory bus: if every core only runs through large arrays, they share the bandwidth. I find them with JFR, through events for lock waiting, with thread dumps, and with the calculated sequential share from the measured speedup.'],
  ['t', 'What is the difference between latency and throughput, and how does parallelism affect them?', 'Latency is the time that one request takes; throughput is the number completed per second. More threads for independent requests raise the throughput as long as there are free cores or the requests wait; the latency of a single one does not fall, and under overload it rises because of the queues. If I divide a single request into parallel parts, its latency falls, but the total effort rises through splitting and combining.\nIn a busy server this second way can reduce the throughput, as there are no free cores. In a batch job on an idle machine it is right. With fan-out the slowest part determines the latency, therefore rare outliers become frequent. So I look at percentiles such as p99, not at averages, and use time limits with substitute values.'],
  ['t', 'On 8 cores you measure a speedup of 5. What do you conclude, and what do you do next?', 'From Amdahl rearranged, the Karp-Flatt metric, the effective sequential share is (1/5 minus 1/8) divided by (1 minus 1/8), i.e. 0.075 divided by 0.875, about 8.6 percent. The maximum would then be about 12 times, and 16 cores would bring around 7. The efficiency is 62 percent.\nNext I measure with 2 and 4 cores as well. If the calculated share stays the same, it is a real sequential part, and I look for it: locks, reading, combining. If it grows with the number of cores, it is coordination effort or a hardware limit, such as memory bandwidth or hyper-threading, where 8 hardware threads are only 4 cores. Then smaller shared data, partial results per thread or larger parts help. Only then do I decide about further cores.'],
  ['t', 'Do virtual threads make a Java program faster?', 'They do not make a single calculation faster, nor a single request. They run on a few carrier threads, about one per processor, so for computing work nothing is gained. What they improve is the throughput of waiting work: while a virtual thread waits for the network, it releases its carrier, and another can work. So tens of thousands of requests can be in progress simultaneously, without the memory demand of as many platform threads.\nThey are thus a tool for concurrency, not for parallelism. Little’s law explains the gain: throughput is the number in progress divided by the duration, and they raise the first. The next limit is then elsewhere, usually the database, so a semaphore or the connection pool must limit the load. For computing, parallel streams and a fixed pool remain right.'],
  ['c', 'Amdahl’s calculator', 'Write `class Law` with `static double speedup(double s, int n)`, `static double limit(double s)` (`Double.POSITIVE_INFINITY` for s = 0), `static int coresFor(double s, double target)` (smallest number of cores with at least this speedup; -1 if impossible) and `static double share(double speedup, int n)` (the sequential share from a measurement, n ≥ 2).', `class Law {
    static double speedup(double s, int n) { return n; }
    static double limit(double s) { return 1 / s; }
    static int coresFor(double s, double target) { return (int) target; }
    static double share(double speedup, int n) { return 1 - speedup / n; }
}`,
  `java.util.function.BiPredicate<Double, Double> near = (a, b) -> Math.abs(a - b) < 1e-9;
check(near.test(1 / (0.05 + 0.95 / 16), Law.speedup(0.05, 16)), "5 %, 16 cores"); check(near.test(1.0, Law.speedup(0.3, 1)), "one core"); check(near.test(8.0, Law.speedup(0, 8)), "fully parallel"); check(near.test(1.0, Law.speedup(1, 64)), "fully sequential");
check(near.test(20.0, Law.limit(0.05)), "limit"); checkEq(Double.POSITIVE_INFINITY, Law.limit(0), "no limit");
checkEq(19, Law.coresFor(0.05, 10), "10 times at 5 %"); checkEq(1, Law.coresFor(0.5, 1), "already reached with one"); checkEq(-1, Law.coresFor(0.05, 20), "the limit itself is never reached"); checkEq(-1, Law.coresFor(0.1, 50), "impossible");
checkEq(7, Law.coresFor(0, 6.5), "fully parallel"); checkEq(2, Law.coresFor(0.5, 1.1), "just over one"); checkEq(1, Law.coresFor(1, 1), "sequential, target 1");
int n = Law.coresFor(0.05, 19.99); check(n > 0 && Law.speedup(0.05, n) >= 19.99 && Law.speedup(0.05, n - 1) < 19.99, "close to the limit: the smallest number");
check(near.test(0.05, Law.share(Law.speedup(0.05, 12), 12)), "share is the inverse of speedup"); check(near.test(0.0, Law.share(8, 8)), "perfect");`,
  `class Law {
    static double speedup(double s, int n) { return 1 / (s + (1 - s) / n); }
    static double limit(double s) { return s == 0 ? Double.POSITIVE_INFINITY : 1 / s; }
    static int coresFor(double s, double target) {
        if (target <= 1) return 1;
        if (target >= limit(s)) return -1;
        int n = Math.max(1, (int) Math.floor((1 - s) / (1 / target - s)) - 1);   // solved for n, a little lower
        while (speedup(s, n) < target) n++;                                       // and exact, despite rounding
        return n;
    }
    static double share(double speedup, int n) { return (1 / speedup - 1.0 / n) / (1 - 1.0 / n); }
}`],
  ['c', 'Simulate one core', 'Tasks are strings of `C` (one time unit computing, needs a core) and `W` (one unit waiting, needs none). Write `class Sim` with `static int time(java.util.List<String> tasks, int cores)`: the units until all have ended, if in every unit every task at a `W` advances, and of the tasks at a `C` the first `cores` **in list order** do.', `import java.util.*;
class Sim {
    static int time(List<String> tasks, int cores) {
        int sum = 0;
        for (String t : tasks) sum += t.length();
        return (sum + cores - 1) / cores;
    }
}`,
  `checkEq(6, Sim.time(List.of("CWWWWC"), 1), "one task"); checkEq(8, Sim.time(List.of("CWWWWC", "CWWWWC", "CWWWWC"), 1), "waiting overlaps, even on one core"); checkEq(6, Sim.time(List.of("CWWWWC", "CWWWWC", "CWWWWC"), 3), "three cores");
checkEq(12, Sim.time(List.of("CCCC", "CCCC", "CCCC"), 1), "computing does not overlap on one core"); checkEq(4, Sim.time(List.of("CCCC", "CCCC", "CCCC"), 3), "parallel"); checkEq(8, Sim.time(List.of("CCCC", "CCCC", "CCCC"), 2), "two cores: in list order, so 4 + 4");
checkEq(5, Sim.time(Collections.nCopies(1000, "WWWWW"), 1), "a thousand waiting tasks on one core"); checkEq(0, Sim.time(List.of(), 4), "no tasks"); checkEq(1, Sim.time(List.of("", "C"), 1), "an empty task"); checkEq(4, Sim.time(List.of("CW", "CCC"), 1), "second task begins when the first waits");`,
  `import java.util.*;
class Sim {
    static int time(List<String> tasks, int cores) {
        int[] pos = new int[tasks.size()];
        int time = 0;
        while (true) {
            int free = cores;
            boolean moved = false;
            for (int i = 0; i < pos.length; i++) {
                String t = tasks.get(i);
                if (pos[i] == t.length()) continue;
                if (t.charAt(pos[i]) == 'C' && free-- <= 0) continue;     // no core free: try again in the next unit
                pos[i]++;
                moved = true;
            }
            if (!moved) return time;
            time++;
        }
    }
}`],
  ['c', 'Parallel count without a shared counter', 'Write `class Count` with `static long matching(int[] a, java.util.function.IntPredicate p, int threads) throws InterruptedException`: the number of matching elements, calculated by **exactly** `threads` threads of your own, each with a connected part of almost equal size. Each thread counts locally; no lock, no atomic, no executor. `threads` may be larger than the array.', `import java.util.function.*;
class Count {
    static long matching(int[] a, IntPredicate p, int threads) throws InterruptedException {
        long n = 0;
        for (int x : a) if (p.test(x)) n++;
        return n;
    }
}`,
  `int[] a = java.util.stream.IntStream.range(0, 1003).toArray(); Map<String, java.util.concurrent.atomic.AtomicInteger> per = new java.util.concurrent.ConcurrentHashMap<>();
long n = Count.matching(a, x -> { per.computeIfAbsent("" + Thread.currentThread().threadId(), k -> new java.util.concurrent.atomic.AtomicInteger()).incrementAndGet(); return x % 3 == 0; }, 4);
checkEq(335L, n, "multiples of 3 below 1003"); checkEq(4, per.size(), "four threads worked"); check(!per.containsKey("" + Thread.currentThread().threadId()), "not the caller");
int min = per.values().stream().mapToInt(java.util.concurrent.atomic.AtomicInteger::get).min().getAsInt(), max = per.values().stream().mapToInt(java.util.concurrent.atomic.AtomicInteger::get).max().getAsInt(); check(max - min <= 1, "parts of almost equal size: " + min + " to " + max); checkEq(1003, per.values().stream().mapToInt(java.util.concurrent.atomic.AtomicInteger::get).sum(), "each element once");
checkEq(2L, Count.matching(new int[] {1, 2, 3}, x -> x > 1, 8), "more threads than elements"); checkEq(0L, Count.matching(new int[0], x -> true, 3), "empty");
var meet = new java.util.concurrent.CyclicBarrier(2); checkEq(2L, Count.matching(new int[] {1, 2}, x -> { try { meet.await(3, java.util.concurrent.TimeUnit.SECONDS); return true; } catch (Exception e) { return false; } }, 2), "really at the same time");`,
  `import java.util.function.*;
class Count {
    static long matching(int[] a, IntPredicate p, int threads) throws InterruptedException {
        long[] part = new long[threads];
        Thread[] ts = new Thread[threads];
        for (int t = 0; t < threads; t++) {
            int id = t, lo = (int) ((long) a.length * t / threads), hi = (int) ((long) a.length * (t + 1) / threads);
            ts[t] = new Thread(() -> {
                long n = 0;                                  // local: nothing shared, nothing to lock
                for (int i = lo; i < hi; i++) if (p.test(a[i])) n++;
                part[id] = n;                                // one write at the end
            });
            ts[t].start();
        }
        long sum = 0;
        for (int t = 0; t < threads; t++) { ts[t].join(); sum += part[t]; }   // join makes part[t] visible
        return sum;
    }
}`, { local: 'it needs real threads' }],
],
};
