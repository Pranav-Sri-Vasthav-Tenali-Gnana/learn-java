export default {
'locks': [
  ['m', 'Which is the correct pattern for a `ReentrantLock`?', ['`lock.lock(); try { … } finally { lock.unlock(); }`', '`try { lock.lock(); … } finally { lock.unlock(); }`', '`lock.lock(); …; lock.unlock();`', '`synchronized (lock) { … }`'], 0, 'Lock in front of try, release in finally.'],
  ['m', 'What happens if an exception leaves a method that locked without `finally`?', ['The JVM releases the lock', 'The lock stays held, all others wait for ever', 'The lock is released when the thread ends', 'The exception is suppressed'], 1, 'Nobody releases a java.util.concurrent lock automatically, not even the end of the thread.'],
  ['m', 'What does `tryLock()` without arguments do if the lock is held by another thread?', ['It waits for ever', 'It throws an exception', 'It returns false at once', 'It takes the lock by force'], 2, 'The result must be checked by the caller.'],
  ['m', 'Which method lets a thread leave the queue of a lock when it is interrupted?', ['lock()', 'unlock()', 'tryLock() without arguments', 'lockInterruptibly()'], 3, 'lock() only notes the interrupt. The timed tryLock reacts as well.'],
  ['m', 'What does “reentrant” mean?', ['The owner can lock again and must unlock as often', 'Several threads may be inside', 'The lock can be used again after an exception', 'The lock is fair'], 0, 'A hold counter takes care of this.'],
  ['m', 'A thread that does **not** hold the lock calls `unlock()`. What happens?', ['Nothing', 'IllegalMonitorStateException', 'The lock becomes free', 'The thread blocks'], 1, 'Only the owner may release; a semaphore has no owner.'],
  ['m', 'Why is the default of `ReentrantLock` unfair?', ['It was forgotten', 'To prevent deadlocks', 'Throughput is higher if a running thread may take a free lock at once', 'Because queues are impossible'], 2, 'Waking a parked thread takes microseconds, during which the lock would be idle.'],
  ['m', 'What is the advantage of two `Condition`s in a bounded buffer?', ['Two threads may be inside at once', 'No loop is needed for waiting', 'The buffer can grow', 'Producers and consumers wait separately, so one targeted signal is enough'], 3, 'With one waiting set, notify could wake the wrong side.'],
  ['m', 'What does `condition.await()` do with the lock?', ['It releases it while waiting and has it again on return', 'It keeps it', 'It releases it for good', 'It makes it fair'], 0, 'As with Object.wait.'],
  ['m', 'Why does `await()` belong in a `while` loop?', ['For speed', 'The condition may be false again after waking, and spurious wake-ups are possible', 'The compiler requires it', 'To keep the lock'], 1, 'Check the condition anew after each return.'],
  ['m', 'What does the `state` of AQS mean in a `ReentrantLock`?', ['The thread id', 'The number of waiting threads', 'How many times the owner has locked (0 = free)', 'The priority'], 2, 'For a semaphore it is the permits, for a latch the remaining count.'],
  ['m', 'What does `lock()` cost if the lock is free?', ['A system call', 'A context switch', 'About 1 ms', 'Essentially one CAS, some 20 ns'], 3, 'Only with contention are threads parked and woken.'],
  ['m', 'What is wrong with `synchronized (reentrantLock) { … }`?', ['It uses the monitor of the object and not the lock', 'It does not compile', 'It is the fastest variant', 'Nothing'], 0, 'Threads that use lock() are not excluded by it.'],
  ['m', 'How does one avoid a deadlock with `tryLock` over two locks?', ['Wait for the second without limit', 'If the second fails, release the first, pause for a random time, and start again', 'Take both with the same thread', 'Use a fair lock'], 1, 'Nobody holds one lock while waiting for another for ever. The random pause prevents livelock.'],
  ['m', 'In which case is `synchronized` the better choice?', ['If a time limit is needed', 'If there are two reasons to wait', 'If simple exclusion within a method suffices', 'If waiting must be cancellable'], 2, 'Shorter, and the release cannot be forgotten.'],
  ['m', 'Which state does a thread dump show for a thread waiting in `lock.lock()`?', ['BLOCKED', 'RUNNABLE', 'NEW', 'WAITING (parking)'], 3, 'BLOCKED appears only with synchronized.'],
  ['m', 'What changed in Java 24 (JEP 491) for virtual threads?', ['Blocking inside synchronized no longer pins the carrier thread', 'ReentrantLock was removed', 'synchronized became fair', 'Locks are no longer necessary'], 0, 'Before that, ReentrantLock was the recommendation around blocking operations.'],
  ['m', 'What should **not** happen while a lock is held?', ['Changing fields', 'An HTTP call or a call of foreign listeners', 'Reading fields', 'Signalling a condition'], 1, 'It prolongs the waiting of all others and can lead to deadlocks.'],
  ['m', 'When is `signal()` instead of `signalAll()` right?', ['Always', 'Never', 'If all waiting threads wait for the same thing and one can go on', 'If nobody waits'], 2, 'Otherwise the one woken may be unable to use the change.'],
  ['m', 'What does a fair lock guarantee?', ['Freedom from deadlocks', 'Higher throughput', 'That tryLock() respects the queue', 'That the thread waiting longest gets the lock first'], 3, 'The untimed tryLock barges even so; deadlocks between several locks remain possible.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
lock.lock();
lock.lock();
lock.unlock();
System.out.println(lock.isLocked() + " " + lock.getHoldCount());`, ['false 0', 'true 1', 'true 2', 'false 1'], 1, 'Locked twice, released once.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
try { lock.unlock(); System.out.println("ok"); }
catch (IllegalMonitorStateException e) { System.out.println("not owner"); }`, ['ok', 'Nothing', 'not owner', 'Runs for ever'], 2, 'The thread does not hold the lock.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
boolean[] got = new boolean[2];
got[0] = lock.tryLock();
Thread t = new Thread(() -> got[1] = lock.tryLock());
t.start();
t.join();
System.out.println(got[0] + " " + got[1] + " " + lock.tryLock());`, ['true true true', 'true false false', 'false false true', 'true false true'], 3, 'The other thread fails; the owner may enter again.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
try {
    lock.lock();
    try { throw new IllegalStateException("x"); }
    finally { lock.unlock(); }
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + " " + lock.isLocked());
}`, ['x false', 'x true', 'false', 'true'], 0, 'finally releases also when an exception is thrown.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Thread t = new Thread(() -> { lock.lock(); });
t.start();
t.join();
System.out.println(t.isAlive() + " " + lock.isLocked() + " " + lock.tryLock());`, ['false false true', 'false true false', 'true true false', 'false true true'], 1, 'The thread has ended and took the lock to its grave. synchronized would have released it.'],
  ['o', `import java.util.concurrent.locks.*;
public class Main {
    static boolean ready;
    public static void main(String[] args) throws Exception {
        ReentrantLock lock = new ReentrantLock();
        Condition c = lock.newCondition();
        Thread t = new Thread(() -> {
            lock.lock();
            try { while (!ready) c.awaitUninterruptibly(); System.out.print("go "); } finally { lock.unlock(); }
        });
        t.start();
        lock.lock();
        try { ready = true; c.signalAll(); System.out.print("signal "); } finally { lock.unlock(); }
        t.join();
        System.out.println("end");
    }
}`, ['go signal end', 'signal end go', 'signal go end', 'Not determined'], 2, 'The waiting thread gets the lock only after unlock. If it starts late, it finds ready == true.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
var c = lock.newCondition();
try { c.signal(); System.out.println("sent"); }
catch (IllegalMonitorStateException e) { System.out.println("no lock"); }`, ['sent', 'Nothing', 'Runs for ever', 'no lock'], 3, 'await and signal require the lock.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
var c = lock.newCondition();
lock.lock();
try {
    boolean inTime = c.await(20, java.util.concurrent.TimeUnit.MILLISECONDS);
    System.out.println(inTime + " " + lock.isHeldByCurrentThread());
} finally { lock.unlock(); }`, ['false true', 'true true', 'false false', 'true false'], 0, 'Nobody signals, so it returns false, and with the lock held again. (A spurious wake-up is possible in theory.)'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
lock.lock();
Thread t = new Thread(() -> {
    try { lock.lockInterruptibly(); System.out.print("got it "); }
    catch (InterruptedException e) { System.out.print("cancelled "); }
});
t.start();
t.interrupt();
t.join();
lock.unlock();
System.out.println(lock.isLocked());`, ['got it true', 'cancelled false', 'cancelled true', 'got it false'], 1, 'The interrupt takes effect whether it comes before or during the wait.'],
  ['o', `class Counter {
    private final java.util.concurrent.locks.Lock lock = new java.util.concurrent.locks.ReentrantLock();
    private int n;
    void add() { lock.lock(); try { n++; } finally { lock.unlock(); } }
    void addTwice() { lock.lock(); try { add(); add(); } finally { lock.unlock(); } }
    int get() { lock.lock(); try { return n; } finally { lock.unlock(); } }
}
public class Main {
    public static void main(String[] args) throws Exception {
        Counter c = new Counter();
        Thread[] ts = new Thread[4];
        for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 500; k++) c.addTwice(); }); ts[i].start(); }
        for (Thread t : ts) t.join();
        System.out.println(c.get());
    }
}`, ['Deadlock', '2000', '4000', 'Not determined'], 2, 'Thanks to reentrancy addTwice may call add; 4 × 500 × 2.'],
  ['o', `var fair = new java.util.concurrent.locks.ReentrantLock(true);
List<Integer> order = Collections.synchronizedList(new ArrayList<>());
fair.lock();
Thread[] ts = new Thread[3];
for (int i = 0; i < 3; i++) {
    int id = i;
    ts[i] = new Thread(() -> { fair.lock(); try { order.add(id); } finally { fair.unlock(); } });
    ts[i].start();
    while (fair.getQueueLength() != i + 1) Thread.sleep(1);
}
fair.unlock();
for (Thread t : ts) t.join();
System.out.println(order);`, ['Not determined', '[2, 1, 0]', '[]', '[0, 1, 2]'], 3, 'They queued up one after the other, and a fair lock serves them in this order.'],
  ['o', `var lock = new java.util.concurrent.locks.ReentrantLock();
Object o = lock;
synchronized (o) {
    Thread t = new Thread(() -> System.out.print(lock.tryLock() + " "));
    t.start();
    t.join();
}
System.out.println(lock.isHeldByCurrentThread());`, ['true false', 'false false', 'false true', 'true true'], 0, 'The monitor of the lock object and the lock itself have nothing to do with each other.'],
  ['t', 'Compare `synchronized` and `ReentrantLock`. When do you choose which?', 'Both give mutual exclusion, reentrancy and the same happens-before edge from release to the next acquisition. synchronized is bound to a block, releases automatically even in case of an exception, and has exactly one waiting set. ReentrantLock is an object: one can try, wait for a limited time or interruptibly, use several conditions, request fairness, and lock and release in different methods.\nThe price is the duty to unlock in a finally block. I therefore take synchronized as the default and ReentrantLock if I need one of these extras, such as tryLock against deadlocks. Speed is no criterion today. On Java 21 to 23, pinning of virtual threads was a further reason for the lock; since 24 it has disappeared.'],
  ['t', 'Why must `unlock` stand in `finally`, and `lock` in front of `try`?', 'An exception or an early return leaves the method before the unlock at the end. The lock then stays held, even if the thread ends, and every other thread waits for ever in lock(). finally is executed on every path, so the release is certain.\nlock() stands before the try because finally must run only if the lock was really obtained. If lockInterruptibly() throws inside the try, or an earlier statement does, finally calls unlock() without holding the lock. The resulting IllegalMonitorStateException replaces the original one and misleads the search for the error. For the same reason nothing that may throw stands between lock() and try.'],
  ['t', 'Explain fairness in locks and its costs.', 'A fair ReentrantLock assigns the lock in the order of arrival. In the unfair default, a thread that happens to ask at the moment of release may overtake the waiting ones. With fairness no thread starves, and waiting times are more even.\nThe cost lies in the handover. The longest waiting thread is parked; until the operating system has woken it, some microseconds pass in which the lock is unused, and this with every single release. With short critical sections this can reduce the throughput by one or two orders of magnitude. The unfair lock uses the gap. So I choose fairness only for long critical sections or if measurements show starvation. It does not protect against deadlocks, and the simple tryLock() ignores it.'],
  ['t', 'How does a bounded buffer with two conditions work, and why not just one?', 'One lock protects the array, the positions and the count. Producers wait on the condition notFull as long as the buffer is full; consumers on notEmpty as long as it is empty. put stores an element and signals notEmpty, take removes one and signals notFull. await releases the lock during the waiting, so that the other side can work at all, and the check is in a while loop.\nWith a single waiting set, producers and consumers would wait together. notify could then wake a producer although a new element is of use only to a consumer; this signal is lost, and the program may stop. So one would have to wake all. With two conditions, one targeted signal suffices. ArrayBlockingQueue is built in exactly this way.'],
  ['t', 'What is AbstractQueuedSynchronizer?', 'AQS is the framework behind ReentrantLock, Semaphore, CountDownLatch and ReentrantReadWriteLock. It consists of an int called state, which is changed by compare-and-set, and a linked queue of waiting threads. A concrete synchronizer only defines what state means and when acquiring or releasing succeeds, with methods such as tryAcquire and tryRelease.\nIf acquiring fails, AQS enters the thread in the queue and parks it with LockSupport.park. On release it wakes the first in the queue, which tries again. There is an exclusive mode, as with locks, and a shared one, as with semaphores and latches, where several threads may get through together. One seldom writes a synchronizer oneself, but the idea explains costs and behaviour of them all.'],
  ['t', 'How do you avoid deadlocks if an operation needs two locks?', 'The first choice is a global order: all code takes the locks in the same order, for example by account number. Then no cycle can arise. With accounts I compare the ids and lock the smaller one first, whatever the direction of the transfer.\nIf an order is not possible, as the locks belong to different components, I use tryLock. I take the first lock and try the second, with or without a time limit. If this fails, I release the first, wait for a short random time, and repeat, up to a limit after which I report an error. The random pause prevents two threads from evading each other in step for ever. Often the better design is to need only one lock, or to pass the work to a single thread through a queue.'],
  ['t', 'A service hangs. The dump shows 200 threads in `WAITING (parking)` at the same `ReentrantLock`. How do you proceed?', 'I look for the owner. jstack -l or jcmd Thread.print -l lists the owned synchronizers of each thread; the address in “parking to wait for <0x…>” leads to the thread that owns it. If this thread exists, its stack shows what it is doing under the lock, often a database or HTTP call without a time limit. Then the lock section is too long.\nIf no thread owns the lock although it is held, its owner has probably ended without unlock, because finally is missing. If the owner is itself waiting for a lock, it is a deadlock, which jstack reports. As measures I take I/O out of the critical section, set time limits for external calls, repair the finally, and consider tryLock with a limit, so that requests fail quickly instead of piling up.'],
  ['t', 'What happens inside on `lock()` and `unlock()` with and without contention?', 'Without contention, lock() changes the state from 0 to 1 by a compare-and-set and notes the owner; this takes some tens of nanoseconds and needs no operating system. unlock() sets the state back to 0.\nWith contention the CAS fails. The thread may try again, then enters itself in the queue of AQS and calls LockSupport.park; the operating system takes it off the core. When the owner releases, it wakes the first in the queue with unpark. This one must be scheduled again, which takes microseconds, and then tries its CAS once more. With an unfair lock it may lose against a thread that has just arrived, and is parked again. Contention is thus a hundred times dearer than a free lock, so short critical sections are the most important measure.'],
  ['t', 'What is the difference between `lock()`, `lockInterruptibly()` and `tryLock(time, unit)`?', 'lock() waits without limit and does not react to an interrupt; the interrupt status is set, but the thread keeps waiting. It is suited to short critical sections in which one need not cancel. lockInterruptibly() also waits without limit, but throws an InterruptedException if the thread is interrupted. It is right for tasks that can be cancelled, for example in a pool that is closed with shutdownNow.\ntryLock with a time limit waits at most that long, returns false then, and can be interrupted too. It is the means for services that prefer to answer “busy” to hanging, and against deadlocks. The variant without arguments never waits, and ignores the queue even with a fair lock.'],
  ['t', 'Why should no foreign code be called while a lock is held?', 'One does not know what it does. A listener can take a lock of its own, while another thread holds that one and waits for ours: a deadlock across components that no review of a single class reveals. It can take long, for example through a network call, and during this time all threads that need the lock stand still. And it can call back into our object, which because of reentrancy succeeds, and sees it in a half-changed state.\nThe usual solution is the “open call”: under the lock I change the state and copy what is needed for the notification, such as the list of listeners. Then I release the lock and only after that call the listeners. CopyOnWriteArrayList makes this pattern particularly simple.'],
  ['c', 'Lock with a guard', 'Write `class Guarded` with the constructor `Guarded(java.util.concurrent.locks.Lock lock)` and `<T> T with(java.util.concurrent.Callable<T> c) throws Exception`: runs `c` with the lock held and **always** releases it. `<T> java.util.Optional<T> tryWith(Callable<T> c) throws Exception`: the same, but returns an empty Optional at once if the lock is not free.', `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.*;
class Guarded {
    private final Lock lock;
    Guarded(Lock lock) { this.lock = lock; }
    <T> T with(Callable<T> c) throws Exception { lock.lock(); T r = c.call(); lock.unlock(); return r; }
    <T> Optional<T> tryWith(Callable<T> c) throws Exception { return Optional.of(with(c)); }
}`,
  `var l = new java.util.concurrent.locks.ReentrantLock();
Guarded g = new Guarded(l);
checkEq(true, g.with(l::isHeldByCurrentThread), "lock is held inside");
check(!l.isLocked(), "released afterwards");
try { g.with(() -> { throw new java.io.IOException("x"); }); check(false, "exception must come through"); } catch (java.io.IOException e) { }
check(!l.isLocked(), "released after an exception");
checkEq(Optional.of(5), g.tryWith(() -> 5), "free lock"); check(!l.isLocked(), "released after tryWith");
var held = new java.util.concurrent.CountDownLatch(1); var end = new java.util.concurrent.CountDownLatch(1);
Thread t = new Thread(() -> { l.lock(); held.countDown(); try { end.await(); } catch (InterruptedException e) { } l.unlock(); });
t.setDaemon(true); t.start(); held.await();
int[] ran = {0};
Thread tw = new Thread(() -> { try { ran[0] = g.tryWith(() -> 1).isEmpty() ? 2 : 3; } catch (Exception e) { ran[0] = 4; } });
tw.setDaemon(true); tw.start(); tw.join(1000);
checkEq(2, ran[0], "busy lock: empty, without waiting");
end.countDown(); t.join();
try { g.tryWith(() -> { throw new IllegalStateException(); }); } catch (IllegalStateException e) { }
check(!l.isLocked(), "released after an exception in tryWith");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.*;
class Guarded {
    private final Lock lock;
    Guarded(Lock lock) { this.lock = lock; }
    <T> T with(Callable<T> c) throws Exception {
        lock.lock();
        try { return c.call(); } finally { lock.unlock(); }
    }
    <T> Optional<T> tryWith(Callable<T> c) throws Exception {
        if (!lock.tryLock()) return Optional.empty();
        try { return Optional.ofNullable(c.call()); } finally { lock.unlock(); }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Transfer without deadlock', 'Write `class Bank` with the constructor `Bank(int accounts, long start)`, `boolean transfer(int from, int to, long amount)` and `long balance(int a)`, with one `ReentrantLock` per account. `false` if the money does not suffice or from == to; opposite transfers must not deadlock (lock order by number).', `import java.util.concurrent.locks.*;
class Bank {
    private final long[] money;
    Bank(int accounts, long start) { money = new long[accounts]; java.util.Arrays.fill(money, start); }
    boolean transfer(int from, int to, long amount) { money[from] -= amount; money[to] += amount; return true; }
    long balance(int a) { return money[a]; }
}`,
  `Bank b = new Bank(3, 100);
check(b.transfer(0, 1, 30), "enough money"); checkEq(70L, b.balance(0), "taken"); checkEq(130L, b.balance(1), "given");
check(!b.transfer(0, 2, 71), "not enough"); checkEq(70L, b.balance(0), "unchanged"); checkEq(100L, b.balance(2), "unchanged too");
check(!b.transfer(1, 1, 5), "same account");
Bank c = new Bank(3, 1_000);
Thread[] ts = new Thread[6];
for (int i = 0; i < 6; i++) { int f = i % 3, t = (i % 3 + 1 + i / 3) % 3; ts[i] = new Thread(() -> { for (int k = 0; k < 20_000; k++) c.transfer(f, t, k % 7); }); ts[i].setDaemon(true); ts[i].start(); }
for (Thread t : ts) t.join(8000);
for (Thread t : ts) check(!t.isAlive(), "no deadlock");
checkEq(3_000L, c.balance(0) + c.balance(1) + c.balance(2), "the sum stays the same");
check(c.balance(0) >= 0 && c.balance(1) >= 0 && c.balance(2) >= 0, "no negative balance");`,
  `import java.util.concurrent.locks.*;
class Bank {
    private final long[] money;
    private final ReentrantLock[] locks;
    Bank(int accounts, long start) {
        money = new long[accounts];
        java.util.Arrays.fill(money, start);
        locks = new ReentrantLock[accounts];
        java.util.Arrays.setAll(locks, i -> new ReentrantLock());
    }
    boolean transfer(int from, int to, long amount) {
        if (from == to) return false;
        Lock first = locks[Math.min(from, to)], second = locks[Math.max(from, to)];
        first.lock();
        try {
            second.lock();
            try {
                if (money[from] < amount) return false;
                money[from] -= amount;
                money[to] += amount;
                return true;
            } finally { second.unlock(); }
        } finally { first.unlock(); }
    }
    long balance(int a) {
        locks[a].lock();
        try { return money[a]; } finally { locks[a].unlock(); }
    }
}`, { local: 'the tests use six threads' }],
  ['c', 'Pausable worker', 'Write `class Pauser` with `void pause()`, `void resume()` and `void checkpoint() throws InterruptedException`: workers call `checkpoint()` regularly; it returns at once normally and waits while paused. Use a `ReentrantLock` and a `Condition`. `int waiting()` returns how many threads are waiting at the moment.', `class Pauser {
    private volatile boolean paused;
    void pause() { paused = true; }
    void resume() { paused = false; }
    void checkpoint() throws InterruptedException { }
    int waiting() { return 0; }
}`,
  `Pauser p = new Pauser();
p.checkpoint();
p.pause();
var passed = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[3];
for (int i = 0; i < 3; i++) { ts[i] = new Thread(() -> { try { p.checkpoint(); passed.incrementAndGet(); } catch (InterruptedException e) { passed.addAndGet(100); } }); ts[i].setDaemon(true); ts[i].start(); }
long end = System.nanoTime() + 3_000_000_000L; while (p.waiting() < 3 && System.nanoTime() < end) Thread.sleep(1);
checkEq(3, p.waiting(), "three are waiting"); checkEq(0, passed.get(), "nobody passed");
ts[0].interrupt(); ts[0].join(2000);
checkEq(100, passed.get(), "waiting can be interrupted");
p.resume();
ts[1].join(2000); ts[2].join(2000);
checkEq(102, passed.get(), "resume lets all others pass"); checkEq(0, p.waiting(), "nobody waits");
p.checkpoint();`,
  `import java.util.concurrent.locks.*;
class Pauser {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition running = lock.newCondition();
    private boolean paused;
    void pause() { lock.lock(); try { paused = true; } finally { lock.unlock(); } }
    void resume() { lock.lock(); try { paused = false; running.signalAll(); } finally { lock.unlock(); } }
    void checkpoint() throws InterruptedException {
        lock.lockInterruptibly();
        try { while (paused) running.await(); } finally { lock.unlock(); }
    }
    int waiting() { lock.lock(); try { return lock.getWaitQueueLength(running); } finally { lock.unlock(); } }
}`, { local: 'it needs real threads' }],
],
'read-write-stamped': [
  ['m', 'Which threads may be inside a `ReentrantReadWriteLock` at the same time?', ['Several readers', 'One reader and one writer', 'Two writers', 'Any number of both'], 0, 'A writer needs to be alone.'],
  ['m', 'What happens if a thread with the read lock calls `writeLock().lock()`?', ['It upgrades', 'It blocks itself for ever', 'It gets an exception', 'It loses the read lock'], 1, 'The writer waits for all readers, itself included.'],
  ['m', 'How does one correctly downgrade from writing to reading?', ['Release write, then take read', 'Not possible', 'Take read, then release write', 'Call downgrade()'], 2, 'So no other writer can get in between.'],
  ['m', 'Why must the condition be checked again after changing from the read to the write lock?', ['Because the lock resets the data', 'Because the compiler requires it', 'Because of spurious wake-ups', 'Another thread may have changed the data between the two'], 3, 'In the gap nobody holds a lock.'],
  ['m', 'Why can a read-write lock be slower than a `ReentrantLock` for a short `map.get`?', ['Each reader changes the shared lock state by CAS, twice', 'Readers are executed one after the other', 'It copies the map', 'It uses the operating system each time'], 0, 'The administration costs more than the read itself.'],
  ['m', 'When does a read-write lock pay?', ['With many writes', 'With long reads, few writes and real contention', 'Always with more than two threads', 'With getters'], 1, 'All three conditions have to be met.'],
  ['m', 'What does `tryOptimisticRead()` lock?', ['The readers', 'The writers', 'Nothing: it returns a version stamp', 'The object’s monitor'], 2, 'validate() later tells whether a write has occurred.'],
  ['m', 'What does `validate(stamp)` return if the write lock was taken in the meantime?', ['true', 'a new stamp', 'It waits', 'false'], 3, 'The copies may be inconsistent; read again with the read lock.'],
  ['m', 'What may you do between `tryOptimisticRead()` and `validate()`?', ['Copy fields into local variables', 'Walk through a HashMap', 'Send the result to the client', 'Change fields'], 0, 'The values may be inconsistent, so they must not be used yet.'],
  ['m', 'Which property does `StampedLock` **not** have?', ['Optimistic reading', 'Reentrancy', 'A read lock', 'A write lock'], 1, 'A nested writeLock() in the same thread waits for ever.'],
  ['m', 'What does `tryConvertToWriteLock(stamp)` return on failure?', ['-1', 'an exception', '0', 'the old stamp'], 2, 'You still hold the old lock and must release it yourself.'],
  ['m', 'A writer is first in the queue of an unfair read-write lock. What happens to new readers?', ['They go in', 'They throw an exception', 'They become writers', 'They queue up, so that the writer does not starve'], 3, 'Therefore one long read and one waiting writer can stop all others.'],
  ['m', 'Where does the lock state of `ReentrantReadWriteLock` store readers and writers?', ['In one int: 16 bits each', 'In two longs', 'In a HashMap', 'In the object header'], 0, 'Hence at most 65,535 holds of each kind.'],
  ['m', 'What replaces a read-write lock for data that is always replaced as a whole?', ['Two locks', 'An immutable object behind a volatile reference', 'ThreadLocal', 'A fair lock'], 1, 'Readers keep their version, writers publish a new one.'],
  ['m', 'Under the read lock a method increments a plain counter `hits++`. What is it?', ['Right, since the lock is held', 'Right, if the lock is fair', 'A data race, as several readers are inside', 'A deadlock'], 2, 'Use a LongAdder, or the write lock.'],
  ['m', 'Which lock offers a `Condition`?', ['The read lock', 'StampedLock', 'None of them', 'The write lock'], 3, 'readLock().newCondition() throws UnsupportedOperationException.'],
  ['m', 'Why does optimistic reading scale so well?', ['It writes nothing to shared memory', 'It uses several locks', 'It reads from the disk', 'It works only with one thread'], 0, 'The cache line with the state stays shared in all cores.'],
  ['m', 'What does `tryOptimisticRead()` return while a writer is active?', ['A valid stamp', '0, for which validate always gives false', 'It waits', '-1'], 1, 'So the usual fallback covers this case.'],
  ['m', 'Single entries of a map change all the time, and many threads read. What do you take?', ['HashMap with ReadWriteLock', 'An immutable copy per change', 'ConcurrentHashMap', 'StampedLock around a HashMap with optimistic reads'], 2, 'Walking through a HashMap optimistically would be dangerous, and copying too expensive.'],
  ['m', 'Which edge lets readers see the changes of a writer completely?', ['The start of the reader', 'None, volatile is needed as well', 'The CAS of other readers', 'Release of the write lock → later acquisition of the read lock'], 3, 'As with every lock of the package.'],
  ['o', `var rw = new java.util.concurrent.locks.ReentrantReadWriteLock();
rw.readLock().lock();
rw.readLock().lock();
System.out.println(rw.getReadLockCount() + " " + rw.writeLock().tryLock());`, ['1 false', '2 false', '2 true', '1 true'], 1, 'Reading is reentrant, upgrading is not possible.'],
  ['o', `var rw = new java.util.concurrent.locks.ReentrantReadWriteLock();
rw.writeLock().lock();
boolean r = rw.readLock().tryLock();
rw.writeLock().unlock();
System.out.println(r + " " + rw.isWriteLocked() + " " + rw.getReadLockCount());`, ['false false 0', 'true true 1', 'true false 1', 'false true 0'], 2, 'This is downgrading: the read lock remains.'],
  ['o', `var rw = new java.util.concurrent.locks.ReentrantReadWriteLock();
rw.readLock().lock();
boolean[] got = new boolean[2];
Thread t = new Thread(() -> { got[0] = rw.readLock().tryLock(); got[1] = rw.writeLock().tryLock(); });
t.start();
t.join();
System.out.println(got[0] + " " + got[1]);`, ['false false', 'false true', 'true true', 'true false'], 3, 'A second reader may enter, a writer may not.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
long o = sl.tryOptimisticRead();
boolean before = sl.validate(o);
long w = sl.writeLock();
sl.unlockWrite(w);
System.out.println(before + " " + sl.validate(o));`, ['true false', 'true true', 'false false', 'false true'], 0, 'The write lock has changed the version, even though it is free again.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
long w = sl.writeLock();
System.out.println(sl.tryOptimisticRead() + " " + sl.tryWriteLock() + " " + sl.tryReadLock());`, ['1 1 1', '0 0 0', 'true false false', '256 0 0'], 1, 'All stamps are 0 as long as the write lock is held, even for the same thread.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
long r = sl.readLock();
long o = sl.tryOptimisticRead();
sl.unlockRead(r);
System.out.println(sl.validate(o) + " " + sl.isReadLocked());`, ['false false', 'true true', 'true false', 'false true'], 2, 'Readers do not change the version; only writing makes a stamp invalid.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
long a = sl.readLock();
long b = sl.readLock();
long c = sl.tryConvertToWriteLock(a);
sl.unlockRead(b);
long d = sl.tryConvertToWriteLock(a);
System.out.println((c != 0) + " " + (d != 0) + " " + sl.isWriteLocked());`, ['true true true', 'false false false', 'true false true', 'false true true'], 3, 'With two read holds the conversion fails; as the only reader it works.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
long w = sl.writeLock();
try { sl.unlockRead(w); System.out.println("ok"); }
catch (IllegalMonitorStateException e) { System.out.println("wrong stamp " + sl.isWriteLocked()); }`, ['wrong stamp true', 'ok', 'wrong stamp false', 'Runs for ever'], 0, 'The stamp does not belong to a read lock; the write lock stays.'],
  ['o', `var rw = new java.util.concurrent.locks.ReentrantReadWriteLock();
try { rw.readLock().newCondition(); System.out.println("condition"); }
catch (UnsupportedOperationException e) { System.out.println("unsupported"); }`, ['condition', 'unsupported', 'Compile error', 'Nothing'], 1, 'Only the write lock has conditions.'],
  ['o', `import java.util.*;
class Snap {
    private volatile Map<String, Integer> m = Map.of("a", 1);
    int sumSlowly() throws Exception {
        Map<String, Integer> mine = m;
        Thread t = new Thread(() -> m = Map.of("a", 100, "b", 100));
        t.start(); t.join();
        return mine.values().stream().mapToInt(i -> i).sum();
    }
    int now() { return m.size(); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        Snap s = new Snap();
        System.out.println(s.sumSlowly() + " " + s.now());
    }
}`, ['200 2', '1 1', '1 2', '101 2'], 2, 'The reader keeps its version; the next read gets the new one.'],
  ['o', `var rw = new java.util.concurrent.locks.ReentrantReadWriteLock();
int[] data = {0};
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) {
    ts[i] = new Thread(() -> { for (int k = 0; k < 2500; k++) { rw.writeLock().lock(); try { data[0]++; } finally { rw.writeLock().unlock(); } } });
    ts[i].start();
}
for (Thread t : ts) t.join();
rw.readLock().lock();
System.out.println(data[0]);
rw.readLock().unlock();`, ['2500', 'Not determined', '0', '10000'], 3, 'The write lock is exclusive, so no increment is lost.'],
  ['o', `var sl = new java.util.concurrent.locks.StampedLock();
int x = 3, y = 4;
long s = sl.tryOptimisticRead();
int cx = x, cy = y;
if (!sl.validate(s)) { s = sl.readLock(); try { cx = x; cy = y; } finally { sl.unlockRead(s); } }
System.out.println((int) Math.hypot(cx, cy) + " " + sl.isReadLocked());`, ['5 false', '5 true', '7 false', '0 false'], 0, 'No writer: the fast path, without any lock.'],
  ['t', 'When does a `ReentrantReadWriteLock` pay, and when does it not?', 'It pays if reads are far more frequent than writes, if a read takes long enough, and if several threads really read at the same time so that they would wait with a simple lock. Examples are evaluations over a large structure in memory that is changed in place now and then.\nIt does not pay for short accesses. Every reader must change the common lock state by CAS when entering and leaving. All cores fight for this cache line, and the administration costs more than a map.get. With frequent writes the readers wait all the time anyway. I first check whether there is contention at all, and then whether an immutable snapshot or a ConcurrentHashMap does the job; both avoid the problem instead of administering it.'],
  ['t', 'Why can one not upgrade from read to write lock? How is it done instead?', 'The write lock is granted only when no reader is inside. If a thread keeps its own read lock and requests the write lock, it waits for its own departure. With two threads that both want to upgrade, even releasing would not be free of danger: each would wait for the other. Therefore ReentrantReadWriteLock does not support it at all, and the thread hangs for ever.\nCorrect is: release the read lock, take the write lock, and check the condition again, because another thread may have acted in between. Then change and release. StampedLock offers tryConvertToWriteLock, which succeeds only for the sole reader and otherwise returns 0 without waiting. For caches, computeIfAbsent already contains this logic.'],
  ['t', 'Explain the optimistic read of `StampedLock` step by step.', 'tryOptimisticRead returns a stamp, that is, the current version of the lock, without locking anything. Then the thread copies the fields required into local variables. Next it calls validate with the stamp. If no write lock has been taken since, the result is true and the copies are a consistent state. If false, it takes the real read lock, copies again and releases it.\nOnly after a successful validation may the values be used. Before that they may be a mixture of old and new, so no array access with a copied index and no walk through a collection. The benefit is that readers write nothing to shared memory and so do not disturb each other; with few writers the fallback is hardly ever needed.'],
  ['t', 'Name the traps of `StampedLock`.', 'It is not reentrant: if a method holding the write lock calls another one that wants it too, the thread waits for itself without an exception. It has no owner, so nobody checks who releases it; only the stamp must match. It offers no conditions and does not implement the Lock interface, apart from views through asReadLock and similar.\nOptimistic reading is easy to get wrong: using values before validate, forgetting the fallback, or reading mutable objects through a copied reference. The simple readLock and writeLock do not react to interruption. I therefore use it only within a small class with few fields, with the pattern from the Javadoc, and after a benchmark has shown that a simple lock or a snapshot does not suffice.'],
  ['t', 'How would you design a product catalogue that is read all the time and updated every ten minutes?', 'I build the catalogue as an immutable object: a record with Map.copyOf for access by key, and lists for the categories. A volatile field refers to the current version. Each request loads the reference once and works with it to the end, so all the information of one response belongs to the same version. There is no lock.\nThe update loads the data in the background, builds and checks a new object, and then replaces the reference. If something fails, the old version stays. For a while both exist in memory, which must be allowed for. With very large catalogues or individual changes every second I would go over to a ConcurrentHashMap, whose readers also do not lock, at the price that a walk through it is no consistent snapshot.'],
  ['t', 'Can writers starve with a read-write lock?', 'In theory yes: if readers overlap without a gap, the number of readers never falls to zero. ReentrantReadWriteLock has a countermeasure even in unfair mode: if the first in the waiting queue is a writer, newly arriving readers do not go in, but queue up behind it. So the writer gets its turn as soon as the present readers have left.\nThis has a drawback that surprises people in production: a single very long read delays the writer, and the waiting writer delays all new readers. The lock then looks as if it were blocked entirely. So one should keep read sections short too, or copy the data needed under the lock and evaluate them outside. The fair mode keeps strictly to the order of arrival, with less throughput.'],
  ['t', 'What does downgrading mean, and when is it useful?', 'Downgrading is the change from the write lock to the read lock without a gap. The thread holds the write lock, additionally acquires the read lock, which is allowed for the owner, and then releases the write lock. From then on, other readers may enter, while writers stay excluded.\nIt is useful if, after a change, a thread wants to evaluate exactly the state it has created, and the evaluation takes long. If it released the write lock first and then took the read lock, another writer could come in between, and the evaluation would be based on foreign data. If the evaluation is short, I simply keep the write lock, or copy the required values into local variables. In practice the pattern is rare, but it is asked for in interviews.'],
  ['t', 'Compare optimistic locking in `StampedLock` with that in databases.', 'Both assume that conflicts are rare, and check instead of excluding. StampedLock remembers a version while reading, and validate asks whether a writer has been active since. In a database one reads a row with a version column and writes with UPDATE … WHERE id = ? AND version = ?; if no row is affected, somebody was faster.\nThe difference lies in what is protected. With StampedLock the optimistic phase protects only reading; writing uses an exclusive lock. With the database, precisely the writing is made safe over a long period, for example while a user fills in a form. The reaction to a conflict is similar: discard, read again, repeat, or inform the user. CAS in the atomic classes is a third form of the same idea.'],
  ['t', 'A class has a read-write lock, and under the read lock the method `get` updates a “last access” timestamp and an LRU list. Assess it.', 'This is an error. The read lock allows any number of threads at the same time, so all changes under it are unprotected. Two readers that move entries in a linked LRU list can destroy the list, with lost entries, endless loops or NullPointerExceptions that appear only under load. The timestamp as a plain field would at least be a data race.\nThe mistake arises because get sounds like reading, but with LRU each access changes the structure. LinkedHashMap with accessOrder has this very trap. Solutions: an exclusive lock for all operations; recording accesses in a separate, lossy buffer, as Caffeine does; or approximate methods with an atomic timestamp per entry. In a project I would use Caffeine.'],
  ['t', 'Which alternatives to locks exist for data that is mostly read?', 'First, immutability: a volatile reference to an immutable object, replaced as a whole. Readers do not synchronize apart from a volatile read. Second, copy-on-write collections, which do the same for lists and sets: each change copies the array, iterators work on a snapshot. Third, ConcurrentHashMap, in which reading never locks, and writing locks only one bin.\nFourth, data per thread or per core that are combined when required, as in LongAdder. Fifth, the actor-like approach: a single thread owns the data and receives changes through a queue. The choice depends on the size, the frequency of changes, and on whether a consistent overall picture is needed. A lock is right if several related changes must be made in place.'],
  ['c', 'Cache with a read-write lock', 'Write `class RwCache<K, V>` with the constructor `RwCache(java.util.function.Function<K, V> loader)`, `V get(K key)` (loads a missing value once), `void invalidate(K key)` and `int size()`. Use a `ReentrantReadWriteLock` and a plain `HashMap`; reading an existing value must work while another thread is also reading.', `import java.util.*;
import java.util.function.*;
class RwCache<K, V> {
    private final Map<K, V> map = new HashMap<>();
    private final Function<K, V> loader;
    RwCache(Function<K, V> loader) { this.loader = loader; }
    V get(K key) { return loader.apply(key); }
    void invalidate(K key) { map.remove(key); }
    int size() { return map.size(); }
}`,
  `var loads = new java.util.concurrent.atomic.AtomicInteger();
RwCache<String, Integer> c = new RwCache<>(k -> { loads.incrementAndGet(); return k.length(); });
checkEq(3, c.get("abc"), "loaded"); checkEq(3, c.get("abc"), "from the cache"); checkEq(1, loads.get(), "loaded once");
c.invalidate("abc"); checkEq(0, c.size(), "removed"); c.get("abc"); checkEq(2, loads.get(), "loaded again");
loads.set(0);
RwCache<Integer, Integer> p = new RwCache<>(k -> { loads.incrementAndGet(); return k * 2; });
Thread[] ts = new Thread[8]; var wrong = new java.util.concurrent.atomic.AtomicInteger();
for (int i = 0; i < 8; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 2000; k++) if (p.get(k % 100) != k % 100 * 2) wrong.incrementAndGet(); }); ts[i].setDaemon(true); ts[i].start(); }
for (Thread t : ts) t.join(8000);
for (Thread t : ts) check(!t.isAlive(), "no deadlock");
checkEq(0, wrong.get(), "right values"); checkEq(100, loads.get(), "each key loaded once"); checkEq(100, p.size(), "100 entries");`,
  `import java.util.*;
import java.util.concurrent.locks.*;
import java.util.function.*;
class RwCache<K, V> {
    private final Map<K, V> map = new HashMap<>();
    private final Function<K, V> loader;
    private final ReadWriteLock rw = new ReentrantReadWriteLock();
    private final Lock r = rw.readLock(), w = rw.writeLock();
    RwCache(Function<K, V> loader) { this.loader = loader; }
    V get(K key) {
        r.lock();
        try { V v = map.get(key); if (v != null) return v; } finally { r.unlock(); }
        w.lock();
        try {
            V v = map.get(key);
            if (v == null) map.put(key, v = loader.apply(key));
            return v;
        } finally { w.unlock(); }
    }
    void invalidate(K key) { w.lock(); try { map.remove(key); } finally { w.unlock(); } }
    int size() { r.lock(); try { return map.size(); } finally { r.unlock(); } }
}`, { local: 'the tests use eight threads' }],
  ['c', 'Optimistic statistics', 'Write `class Temp` with a `StampedLock`: `void add(double v)` updates count and sum, `double average()` reads optimistically with a fallback to the read lock (0.0 without data), and `boolean resetIfCountAbove(int n)` sets both to zero if more than n values exist and tells whether it did so.', `import java.util.concurrent.locks.*;
class Temp {
    private final StampedLock sl = new StampedLock();
    private long count; private double sum;
    void add(double v) { count++; sum += v; }
    double average() { return sum / count; }
    boolean resetIfCountAbove(int n) { return false; }
}`,
  `Temp t = new Temp();
checkEq(0.0, t.average(), "no data");
t.add(10); t.add(20);
checkEq(15.0, t.average(), "average of two");
check(!t.resetIfCountAbove(2), "2 is not above 2"); checkEq(15.0, t.average(), "unchanged");
check(t.resetIfCountAbove(1), "reset"); checkEq(0.0, t.average(), "empty again");
Temp p = new Temp();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 20_000; k++) p.add(7); }); ts[i].setDaemon(true); ts[i].start(); }
int bad = 0; boolean alive = true;
while (alive) { double a = p.average(); if (a != 0.0 && a != 7.0) bad++; alive = false; for (Thread x : ts) alive |= x.isAlive(); }
checkEq(0, bad, "always a consistent pair"); checkEq(7.0, p.average(), "result");
check(p.resetIfCountAbove(79_999) && !p.resetIfCountAbove(0), "80000 values, nothing lost, then empty");`,
  `import java.util.concurrent.locks.*;
class Temp {
    private final StampedLock sl = new StampedLock();
    private long count; private double sum;
    void add(double v) {
        long s = sl.writeLock();
        try { count++; sum += v; } finally { sl.unlockWrite(s); }
    }
    double average() {
        long s = sl.tryOptimisticRead();
        long c = count; double x = sum;
        if (!sl.validate(s)) {
            s = sl.readLock();
            try { c = count; x = sum; } finally { sl.unlockRead(s); }
        }
        return c == 0 ? 0.0 : x / c;
    }
    boolean resetIfCountAbove(int n) {
        long s = sl.writeLock();
        try {
            if (count <= n) return false;
            count = 0; sum = 0;
            return true;
        } finally { sl.unlockWrite(s); }
    }
}`, { local: 'the tests use four threads' }],
  ['c', 'Snapshot registry', 'Write `class Registry` **without any lock for readers**: `java.util.Map<String, String> snapshot()` returns the current immutable map; `void put(String k, String v)` and `void replaceAll(Map<String, String> m)` publish a new version. Earlier snapshots must not change, and concurrent `put` calls must not be lost.', `import java.util.*;
class Registry {
    private final Map<String, String> m = new HashMap<>();
    Map<String, String> snapshot() { return m; }
    void put(String k, String v) { m.put(k, v); }
    void replaceAll(Map<String, String> x) { m.clear(); m.putAll(x); }
}`,
  `Registry r = new Registry();
var s0 = r.snapshot(); r.put("a", "1");
checkEq(Map.of(), s0, "old snapshot unchanged"); checkEq(Map.of("a", "1"), r.snapshot(), "new version");
try { r.snapshot().put("x", "y"); check(false, "snapshot must be immutable"); } catch (UnsupportedOperationException e) { }
check(r.snapshot() == r.snapshot(), "no copy for each read");
Map<String, String> src = new HashMap<>(Map.of("b", "2")); r.replaceAll(src); src.put("c", "3");
checkEq(Map.of("b", "2"), r.snapshot(), "replaced, and independent of the source");
Registry p = new Registry(); Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) { int b = i; ts[i] = new Thread(() -> { for (int k = 0; k < 200; k++) p.put(b + ":" + k, "v"); }); ts[i].start(); }
for (Thread t : ts) t.join();
checkEq(800, p.snapshot().size(), "no put lost");`,
  `import java.util.*;
import java.util.concurrent.atomic.*;
class Registry {
    private final AtomicReference<Map<String, String>> ref = new AtomicReference<>(Map.of());
    Map<String, String> snapshot() { return ref.get(); }
    void put(String k, String v) {
        ref.updateAndGet(old -> {
            Map<String, String> m = new HashMap<>(old);
            m.put(k, v);
            return Map.copyOf(m);
        });
    }
    void replaceAll(Map<String, String> m) { ref.set(Map.copyOf(m)); }
}`, { local: 'the tests use four threads' }],
],
'synchronizers': [
  ['m', 'What does `CountDownLatch.countDown()` do at a count of 0?', ['Nothing', 'It throws an exception', 'The count becomes -1', 'It resets the latch'], 0, 'The latch stays open for ever.'],
  ['m', 'Which tool lets five threads wait for each other after each time step of a simulation?', ['CountDownLatch', 'CyclicBarrier', 'Semaphore', 'Exchanger'], 1, 'A fixed group, repeated meetings, with an optional action per round.'],
  ['m', 'Which tool limits calls to a partner service to 10 at a time?', ['CyclicBarrier(10)', 'CountDownLatch(10)', 'Semaphore(10)', 'Phaser(10)'], 2, 'Ten permits, each call takes one.'],
  ['m', 'Can a `CountDownLatch` be used a second time?', ['Yes, with reset()', 'Yes, it starts again by itself', 'Yes, with countUp()', 'No, create a new one'], 3, 'The count only goes down.'],
  ['m', 'In which thread does the action of a `CyclicBarrier` run?', ['In the thread that arrives last', 'In main', 'In a thread of its own', 'In the first that arrives'], 0, 'The others are still waiting, so the action may work on common data.'],
  ['m', 'One of four threads waiting at a barrier is interrupted. What do the other three get?', ['They wait on', 'BrokenBarrierException', 'InterruptedException', 'They go on normally'], 1, 'The barrier is broken for all; only the interrupted one gets InterruptedException.'],
  ['m', 'Why does `semaphore.acquire()` belong in front of the `try` whose `finally` releases?', ['Style only', 'acquire cannot be in a try', 'If acquire is interrupted, finally would return a permit that was never taken', 'So that it is faster'], 2, 'The limit would grow by one each time.'],
  ['m', 'May a thread other than the one that acquired call `release()` on a `Semaphore`?', ['No, IllegalMonitorStateException', 'Only with a fair semaphore', 'Only main', 'Yes, permits have no owner'], 3, 'A difference from locks; useful for handovers.'],
  ['m', 'What does `latch.await(5, SECONDS)` return when the time is over?', ['false', 'It throws TimeoutException', 'true', '0'], 0, 'Check the result. The barrier, by contrast, throws a TimeoutException.'],
  ['m', 'When is a `Phaser` the right choice?', ['For a single event', 'If the number of participants changes while running', 'For mutual exclusion', 'Always instead of a barrier'], 1, 'register and arriveAndDeregister make this possible.'],
  ['m', 'What does an `Exchanger` do?', ['It swaps two fields of an object', 'It replaces a lock by another', 'Two threads meet and each gets the object of the other', 'It converts currencies'], 2, 'Typically full and empty buffers.'],
  ['m', 'A worker throws an exception before it reaches `countDown()`. What happens to the thread in `await()`?', ['It gets the same exception', 'It goes on', 'It gets a BrokenBarrierException', 'It waits for ever, or until its time limit'], 3, 'Therefore countDown in finally and await with a limit.'],
  ['m', 'You want to call five services and process their results. What fits best?', ['invokeAll or CompletableFuture.allOf', 'CountDownLatch and five static fields', 'Semaphore(5)', 'CyclicBarrier(5)'], 0, 'Futures carry results and exceptions.'],
  ['m', 'Why have semaphores become more important with virtual threads?', ['Virtual threads need them to start', 'The pool size no longer limits the access to scarce resources', 'Locks do not work with them', 'They replace the scheduler'], 1, 'One limits the resource explicitly instead of the threads.'],
  ['m', 'A thread calls `acquire()` twice on `new Semaphore(1)`. What happens?', ['It gets the permit twice, as it is reentrant', 'Exception', 'It blocks itself', 'The semaphore gets a second permit'], 2, 'A semaphore does not know its holder, so it cannot be reentrant.'],
  ['m', 'Which happens-before edge does the latch give?', ['None', 'await → countDown', 'Only for volatile fields', 'Actions before countDown() → actions after the return from await()'], 3, 'So results may be in plain fields.'],
  ['m', 'What is the “starting gun” in a concurrency test?', ['A latch with count 1 on which all threads wait', 'A semaphore with 0 permits that is never released', 'Thread.setPriority(10)', 'A barrier with 1 participant'], 0, 'countDown() sets all off at nearly the same time.'],
  ['m', 'Two threads are to print alternately. Which solution is right?', ['One lock without a condition', 'Two semaphores with 1 and 0 permits', 'Thread.yield()', 'A latch with 2'], 1, 'Each acquires its own and releases that of the other.'],
  ['m', 'Where must `phaser.register()` for a new task be called?', ['In the new thread', 'After its end', 'In the creating thread, before the start', 'In onAdvance'], 2, 'Otherwise the phase could advance before the new thread has registered.'],
  ['m', 'What does a fair `Semaphore` guarantee for `tryAcquire()` without a time?', ['It keeps to the queue', 'It always waits', 'It returns true', 'Nothing: it takes a free permit even if others are waiting'], 3, 'As with the fair lock. tryAcquire(0, SECONDS) respects the order.'],
  ['o', `var latch = new java.util.concurrent.CountDownLatch(2);
latch.countDown();
latch.countDown();
latch.countDown();
latch.await();
System.out.println(latch.getCount());`, ['-1', '0', '2', 'Runs for ever'], 1, 'It never goes below zero, and await returns at once.'],
  ['o', `var latch = new java.util.concurrent.CountDownLatch(1);
boolean ok = latch.await(10, java.util.concurrent.TimeUnit.MILLISECONDS);
System.out.println(ok + " " + latch.getCount());`, ['true 0', 'false 0', 'false 1', 'TimeoutException'], 2, 'Nobody counted down.'],
  ['o', `var s = new java.util.concurrent.Semaphore(2);
s.acquire();
s.release();
s.release();
System.out.println(s.availablePermits());`, ['2', '1', 'IllegalMonitorStateException', '3'], 3, 'A release too many creates a permit.'],
  ['o', `var s = new java.util.concurrent.Semaphore(3);
System.out.println(s.tryAcquire(2) + " " + s.tryAcquire(2) + " " + s.drainPermits() + " " + s.availablePermits());`, ['true false 1 0', 'true true 0 0', 'true false 3 0', 'false false 3 0'], 0, 'After two of three, two more are not available; drain takes the rest.'],
  ['o', `var log = new StringBuffer();
var barrier = new java.util.concurrent.CyclicBarrier(2, () -> log.append("|"));
Runnable r = () -> { try { for (int i = 0; i < 3; i++) { log.append("x"); barrier.await(); } } catch (Exception e) { log.append("!"); } };
Thread a = new Thread(r), b = new Thread(r);
a.start(); b.start(); a.join(); b.join();
System.out.println(log);`, ['xxxxxx|', 'xx|xx|xx|', 'x|x|x|x|x|x|', '|xx|xx|xx'], 1, 'Both have written before the action runs, and go on only after it.'],
  ['o', `var barrier = new java.util.concurrent.CyclicBarrier(2);
String r;
try { barrier.await(10, java.util.concurrent.TimeUnit.MILLISECONDS); r = "met"; }
catch (java.util.concurrent.TimeoutException e) { r = "timeout"; }
catch (java.util.concurrent.BrokenBarrierException e) { r = "broken"; }
System.out.println(r + " " + barrier.isBroken());`, ['broken true', 'timeout false', 'timeout true', 'met false'], 2, 'The one whose time is up gets the TimeoutException, and the barrier is broken.'],
  ['o', `var barrier = new java.util.concurrent.CyclicBarrier(1, () -> System.out.print("action "));
barrier.await();
barrier.await();
System.out.println(barrier.getNumberWaiting());`, ['action 0', 'Runs for ever', 'action action 2', 'action action 0'], 3, 'With one participant each await opens the barrier at once, every time with the action.'],
  ['o', `var p = new java.util.concurrent.Phaser(1);
p.register();
int a = p.arrive();
int b = p.arriveAndDeregister();
System.out.println(a + " " + b + " " + p.getPhase() + " " + p.getRegisteredParties());`, ['0 0 1 1', '0 1 2 1', '0 0 0 2', '1 1 1 2'], 0, 'Two arrivals end phase 0; one participant has left.'],
  ['o', `var p = new java.util.concurrent.Phaser(1) {
    @Override protected boolean onAdvance(int phase, int parties) { System.out.print("phase" + phase + " "); return phase == 1; }
};
while (!p.isTerminated()) p.arrive();
System.out.println("end");`, ['phase0 end', 'phase0 phase1 end', 'phase1 end', 'Runs for ever'], 1, 'onAdvance returning true ends the phaser.'],
  ['o', `var x = new java.util.concurrent.Exchanger<String>();
String[] got = new String[1];
Thread t = new Thread(() -> { try { got[0] = x.exchange("tea"); } catch (InterruptedException e) { } });
t.start();
String mine = x.exchange("coffee");
t.join();
System.out.println(mine + " " + got[0]);`, ['coffee tea', 'tea tea', 'tea coffee', 'coffee coffee'], 2, 'Each gets what the other has brought.'],
  ['o', `var a = new java.util.concurrent.Semaphore(1);
var b = new java.util.concurrent.Semaphore(0);
var sb = new StringBuilder();
Thread p = new Thread(() -> { for (int i = 0; i < 3; i++) { a.acquireUninterruptibly(); sb.append("ping "); b.release(); } });
Thread q = new Thread(() -> { for (int i = 0; i < 3; i++) { b.acquireUninterruptibly(); sb.append("pong "); a.release(); } });
q.start(); p.start(); p.join(); q.join();
System.out.println(sb.toString().strip());`, ['Not determined', 'pong ping pong ping pong ping', 'ping ping ping pong pong pong', 'ping pong ping pong ping pong'], 3, 'The permits hand the turn back and forth; q must wait at first, though it starts first.'],
  ['o', `var latch = new java.util.concurrent.CountDownLatch(3);
int[] sum = {0};
for (int i = 1; i <= 3; i++) { int n = i; new Thread(() -> { synchronized (sum) { sum[0] += n; } latch.countDown(); }).start(); }
latch.await();
System.out.println(sum[0] + " " + latch.getCount());`, ['6 0', 'Not determined', '6 3', '0 0'], 0, 'The lock protects the sum, the latch waits for all three.'],
  ['t', 'Compare `CountDownLatch` and `CyclicBarrier`.', 'With a CountDownLatch any number of threads wait for a fixed number of events. Those who report call countDown and do not block; one thread may report several times. When the count is at zero, the latch remains open and cannot be used again. Typical: wait until all services are started, or a starting gun in tests.\nWith a CyclicBarrier a fixed group of threads waits for one another: each calls await, and the last one opens it. Optionally it executes an action before. Then the barrier is ready for the next round, which fits iterative algorithms. They also differ in case of failure: if a reporter dies, the latch stays shut without a message, whereas a barrier breaks on interrupt or time-out, and all waiting threads receive an exception.'],
  ['t', 'What is a semaphore used for? Name typical errors.', 'A semaphore limits how many threads use something at the same time. It manages a number of permits; acquire takes one and waits if none is available, release returns one. I use it as a bulkhead in front of slow partner systems, for a limited number of connections, and together with virtual threads, where no pool size limits the access any more. With tryAcquire and a time limit one can refuse quickly instead of building a queue.\nTypical errors: acquire within the try, so that an interruption leads to one release too many and the limit grows; a missing release in case of an exception, so that the permits dry up; and the assumption that a binary semaphore was reentrant. Nobody checks who releases, so strict use of try and finally is needed.'],
  ['t', 'How do you write a test that puts a class under really simultaneous load?', 'I create n threads, each of which first counts down a latch ready(n) and then waits at a latch go(1). The test waits until ready has reached zero, so all threads exist and stand at the start, and then opens go. All begin within microseconds. A third latch or join waits for the end, always with a time limit, so that a deadlock lets the test fail instead of hanging.\nExceptions from the threads I collect in a concurrent queue and check afterwards; otherwise they vanish. Then I check invariants, such as the sum or the number of created objects. I repeat this over many rounds, for which a CyclicBarrier is handy. The test may find errors, but cannot prove their absence; for lock-free code I use jcstress in addition.'],
  ['t', 'An application hangs at start-up in `latch.await()`. What are possible reasons, and how do you prevent it?', 'The count has not reached zero. Either a worker threw an exception before countDown, or it is itself blocked, for example because the pool has fewer threads than tasks and the tasks wait for each other, or the count was set too high. A thread dump shows the waiting thread in CountDownLatch.await and what the workers are doing, or that they no longer exist.\nTo prevent it, I put countDown in a finally block and give await a time limit whose result is evaluated: if false, the start fails with a message saying which parts did not report. Errors of the workers are collected and logged. Often I replace the latch by futures: CompletableFuture.allOf(...).orTimeout(...) transports the exception directly to the place that waits.'],
  ['t', 'What does “broken” mean with a `CyclicBarrier`, and why is this behaviour useful?', 'A barrier becomes broken if a waiting thread is interrupted, its time limit expires, the barrier action throws, or reset is called while threads are waiting. All waiting threads leave await with a BrokenBarrierException, and each later await throws it at once.\nIt is useful since the barrier opens only if all come. If one drops out for good, the others would wait for ever. With the all-or-none rule each learns that the round has failed and can clean up or stop. With reset the barrier can be used again, but one must ensure that no thread is still working on the old round. A case is not covered: a thread that dies before calling await. Only a time limit in await helps there.'],
  ['t', 'Why should one not pool virtual threads, but use a semaphore as a limit?', 'A pool reuses expensive threads. Virtual threads are cheap, so there is nothing to save; one creates one per task. In the past, however, the pool had a second, hidden task: 50 threads also meant at most 50 simultaneous database queries. If it is dropped, 10,000 tasks can ask for a connection at the same time and overload the resource, or fail because of time-outs.\nThis limit must now be stated where it belongs, at the resource. A semaphore with 50 permits around the access does that: waiting virtual threads cost hardly anything. For each resource one can choose its own number, and with tryAcquire refuse in time. That is clearer than the old coupling, as the number of threads and the capacity of a partner are two different things.'],
  ['t', 'When would you prefer futures to a latch?', 'As soon as results or exceptions of tasks are of interest. A latch says only that n events have taken place. For results one then needs shared fields or collections, and errors must be caught and passed on by hand. invokeAll gives a list of futures in the order of the tasks; get returns the result or throws an ExecutionException with the cause. CompletableFuture.allOf additionally allows processing without a blocked thread.\nThe latch remains the better choice for events that are not the end of a task: a listener has been registered, the first message was received, a server is ready. Likewise as a starting signal in tests. A rule of thumb: waiting for work → future, waiting for a state → latch.'],
  ['t', 'Solve: two threads print the numbers 1 to 100 alternately. Which variants exist?', 'Variant one: two semaphores, odd with one permit, even with none. The first thread acquires odd, prints, and releases even; the second does it the other way round. Each step hands over the turn, the order is guaranteed, and nobody is woken for nothing. It can be extended easily to n threads in a ring.\nVariant two: a lock with wait and notifyAll, or a Condition, and a shared variable that says whose turn it is; waiting in a while loop. Variant three: a SynchronousQueue or two, by which the number itself is handed over. Wrong are solutions with sleep, yield or a plain volatile flag without thought for waste: busy waiting works, but burns a core. I would also mention that strict alternation makes parallelism pointless, so it is only an exercise.'],
  ['t', 'Explain `Phaser` in comparison with latch and barrier.', 'A Phaser is a reusable meeting point with numbered phases and a variable number of participants. With register a participant is added, with arriveAndDeregister one leaves. arriveAndAwaitAdvance corresponds to the await of a barrier, arrive to the countDown of a latch, and awaitAdvance lets a non-participant wait for the end of a phase. onAdvance is executed at each change of phase and can end the phaser.\nIt is worthwhile if the number of tasks is not fixed at the start, as when visiting a tree in which each task creates more. It is important to register in the creating thread before the start. For fixed numbers the simpler classes are easier to read. In newer code I would first think of CompletableFuture or structured concurrency.'],
  ['t', 'How are semaphore and latch implemented with AQS?', 'Both use the shared mode of AbstractQueuedSynchronizer, in which the int state has a meaning of its own. In the latch, state is the remaining count. tryAcquireShared succeeds exactly if it is 0; countDown decreases it in a CAS loop and, on reaching 0, wakes the waiting threads, where each one woken wakes the next.\nIn the semaphore, state is the number of free permits. acquire tries in a CAS loop to subtract the desired number, provided the result is not negative; otherwise the thread joins the queue and is parked. release adds and wakes the first in the queue. In the fair variant, acquiring first checks whether others are already waiting. Neither has an owner, and therefore there is no reentrancy and no check on release.'],
  ['c', 'Bulkhead', 'Write `class Bulkhead` with the constructor `Bulkhead(int max, long waitMillis)` and `<T> T call(java.util.concurrent.Callable<T> c) throws Exception`: at most `max` calls at the same time; whoever gets no place within `waitMillis` gets an `IllegalStateException("busy")`. Permits are never lost, also not with exceptions or interrupts. `int free()` returns the free places.', `import java.util.concurrent.*;
class Bulkhead {
    private final Semaphore s;
    Bulkhead(int max, long waitMillis) { s = new Semaphore(max); }
    <T> T call(Callable<T> c) throws Exception { try { s.acquire(); return c.call(); } finally { s.release(); } }
    int free() { return s.availablePermits(); }
}`,
  `Bulkhead b = new Bulkhead(2, 30);
checkEq("ok", b.call(() -> "ok"), "normal call"); checkEq(2, b.free(), "place returned");
try { b.call(() -> { throw new java.io.IOException(); }); check(false, "exception comes through"); } catch (java.io.IOException e) { }
checkEq(2, b.free(), "place returned after an exception");
var in = new java.util.concurrent.CountDownLatch(2); var out = new java.util.concurrent.CountDownLatch(1);
Thread[] ts = new Thread[2];
for (int i = 0; i < 2; i++) { ts[i] = new Thread(() -> { try { b.call(() -> { in.countDown(); out.await(); return 0; }); } catch (Exception e) { } }); ts[i].setDaemon(true); ts[i].start(); }
in.await(2, java.util.concurrent.TimeUnit.SECONDS);
String[] r = {"waited for ever"};
Thread c = new Thread(() -> { try { b.call(() -> 1); r[0] = "got in"; } catch (IllegalStateException e) { r[0] = e.getMessage(); } catch (Exception e) { r[0] = "" + e; } });
c.setDaemon(true); c.start(); c.join(2000);
checkEq("busy", r[0], "refused when full");
Thread d = new Thread(() -> { Thread.currentThread().interrupt(); try { b.call(() -> 1); } catch (Exception e) { r[0] = e.getClass().getSimpleName(); } });
d.setDaemon(true); d.start(); d.join(2000); checkEq("InterruptedException", r[0], "interrupt");
out.countDown(); for (Thread t : ts) t.join(2000);
checkEq(2, b.free(), "exactly two places at the end");`,
  `import java.util.concurrent.*;
class Bulkhead {
    private final Semaphore s;
    private final long waitMillis;
    Bulkhead(int max, long waitMillis) { s = new Semaphore(max); this.waitMillis = waitMillis; }
    <T> T call(Callable<T> c) throws Exception {
        if (!s.tryAcquire(waitMillis, TimeUnit.MILLISECONDS)) throw new IllegalStateException("busy");
        try { return c.call(); } finally { s.release(); }
    }
    int free() { return s.availablePermits(); }
}`, { local: 'it needs real threads' }],
  ['c', 'Wait for start-up', 'Write `class Startup` with `static java.util.List<String> run(java.util.Map<String, Runnable> parts, long maxMillis) throws InterruptedException`: starts each part in its own (daemon) thread and waits for all together, at most `maxMillis`. Returns a sorted list of problems: `"name: message"` for an exception and `"name: timeout"` for parts that have not finished. An empty list means success.', `import java.util.*;
class Startup {
    static List<String> run(Map<String, Runnable> parts, long maxMillis) throws InterruptedException {
        for (Runnable r : parts.values()) r.run();
        return List.of();
    }
}`,
  `checkEq(List.of(), Startup.run(Map.of("a", () -> { }, "b", () -> { }), 2000), "all fine");
checkEq(List.of("db: no route"), Startup.run(Map.of("db", () -> { throw new IllegalStateException("no route"); }, "x", () -> { }), 2000), "one fails");
Runnable slow = () -> { try { Thread.sleep(5000); } catch (InterruptedException e) { } };
long t0 = System.nanoTime();
checkEq(List.of("bad: boom", "slow: timeout"), Startup.run(Map.of("slow", slow, "bad", () -> { throw new RuntimeException("boom"); }, "ok", () -> { }), 200), "time limit");
check(System.nanoTime() - t0 < 2_000_000_000L, "does not wait for the slow one");
var meet = new java.util.concurrent.CyclicBarrier(2);
Runnable m = () -> { try { meet.await(1, java.util.concurrent.TimeUnit.SECONDS); } catch (Exception e) { throw new RuntimeException("not parallel"); } };
checkEq(List.of(), Startup.run(Map.of("p", m, "q", m), 3000), "parts run in parallel");`,
  `import java.util.*;
import java.util.concurrent.*;
class Startup {
    static List<String> run(Map<String, Runnable> parts, long maxMillis) throws InterruptedException {
        Map<String, String> state = new ConcurrentHashMap<>();
        parts.keySet().forEach(n -> state.put(n, "timeout"));
        CountDownLatch done = new CountDownLatch(parts.size());
        parts.forEach((name, part) -> {
            Thread t = new Thread(() -> {
                try { part.run(); state.remove(name); }
                catch (RuntimeException e) { state.put(name, String.valueOf(e.getMessage())); }
                finally { done.countDown(); }
            }, "startup-" + name);
            t.setDaemon(true);
            t.start();
        });
        done.await(maxMillis, TimeUnit.MILLISECONDS);
        List<String> problems = new ArrayList<>();
        new TreeMap<>(state).forEach((n, m) -> problems.add(n + ": " + m));
        return problems;
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Round robin', 'Write `class Turns` with `static String print(int threads, int upTo) throws InterruptedException`: `threads` threads write the numbers 1 to `upTo` in turn (thread 0 writes 1, thread 1 writes 2, …) in the form `"A1 B2 C3 A4"`, where the letter names the thread. Use one semaphore per thread; no `sleep`, no busy waiting.', `class Turns {
    static String print(int threads, int upTo) throws InterruptedException {
        StringBuffer sb = new StringBuffer();
        Thread[] ts = new Thread[threads];
        for (int i = 0; i < threads; i++) { int id = i; ts[i] = new Thread(() -> { for (int n = id + 1; n <= upTo; n += threads) sb.append((char) ('A' + id)).append(n).append(' '); }); ts[i].start(); ts[i].join(); }
        return sb.toString().strip();
    }
}`,
  `checkEq("A1 B2 A3 B4 A5", Turns.print(2, 5), "two threads");
checkEq("A1 B2 C3 A4 B5 C6 A7", Turns.print(3, 7), "three threads");
checkEq("A1 A2 A3", Turns.print(1, 3), "one thread");
checkEq("A1 B2", Turns.print(4, 2), "more threads than numbers");
checkEq("", Turns.print(2, 0), "nothing to do");
for (int i = 0; i < 30; i++) checkEq("A1 B2 C3 D4 A5 B6 C7 D8", Turns.print(4, 8), "always the same");`,
  `import java.util.concurrent.*;
class Turns {
    static String print(int threads, int upTo) throws InterruptedException {
        StringBuilder sb = new StringBuilder();          // only the thread whose turn it is writes
        Semaphore[] turn = new Semaphore[threads];
        for (int i = 0; i < threads; i++) turn[i] = new Semaphore(i == 0 ? 1 : 0);
        Thread[] ts = new Thread[threads];
        for (int i = 0; i < threads; i++) {
            int id = i;
            ts[i] = new Thread(() -> {
                for (int n = id + 1; n <= upTo; n += threads) {
                    turn[id].acquireUninterruptibly();
                    if (!sb.isEmpty()) sb.append(' ');
                    sb.append((char) ('A' + id)).append(n);
                    turn[(id + 1) % threads].release();
                }
            });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        return sb.toString();
    }
}`, { local: 'it needs real threads' }],
],
'concurrent-hashmap': [
  ['m', 'How does `ConcurrentHashMap` (Java 8+) insert into an **empty** bin?', ['With compare-and-set, without a lock', 'Under the lock of the whole table', 'Under the lock of a segment', 'By resizing the table'], 0, 'Only an occupied bin needs synchronized on its first node.'],
  ['m', 'What does `get` lock?', ['The bin', 'Nothing', 'The first node', 'The table during a resize'], 1, 'It relies on volatile reads of table, value and next.'],
  ['m', 'How was the map structured up to Java 7?', ['As a skip list', 'As one synchronized table', 'In segments, 16 by default, each with a lock of its own', 'As a copy-on-write array'], 2, 'So at most 16 writers at the same time by default.'],
  ['m', 'Which call counts words correctly with many threads?', ['`m.put(w, m.get(w) + 1)`', '`m.get(w)++`', '`if (m.containsKey(w)) m.put(w, m.get(w) + 1)`', '`m.merge(w, 1, Integer::sum)`'], 3, 'merge is a single atomic step per key.'],
  ['m', 'Ten threads call `computeIfAbsent("k", f)` for the same missing key. How often does `f` run?', ['Once', 'Ten times', 'Between once and ten times', 'Never'], 0, 'One computes under the lock of the bin, the others wait and get the result.'],
  ['m', 'Why should the function in `computeIfAbsent` be short?', ['It is executed several times', 'Other keys in the same bin wait in the meantime', 'It runs on the common pool', 'Lambdas have a time limit'], 1, 'The bin is locked while the function runs.'],
  ['m', 'What may happen if the function in `computeIfAbsent` changes the same map?', ['Nothing', 'A ConcurrentModificationException', 'IllegalStateException: Recursive update, or a hang', 'The entry is stored twice'], 2, 'The Javadoc forbids it expressly.'],
  ['m', 'Why are `null` values forbidden?', ['They need too much memory', 'Because of the tree bins', 'They cannot be hashed', 'get() == null must unambiguously mean “not there”'], 3, 'A second call to check would already be outdated.'],
  ['m', 'What does an iterator of `ConcurrentHashMap` guarantee?', ['Never a ConcurrentModificationException; later changes may appear or not', 'A snapshot of one instant', 'It locks the map', 'It shows later changes in any case'], 0, 'This is called weakly consistent.'],
  ['m', 'What happens if a writer meets a forwarding node during a resize?', ['It waits for the end', 'It helps to move bins', 'It throws an exception', 'It writes into the old table'], 1, 'helpTransfer: the work is shared.'],
  ['m', 'When does a bin become a red-black tree?', ['From 64 nodes on', 'Always', 'From 8 nodes on, if the table has at least 64 places', 'Only with Comparable keys'], 2, 'With smaller tables the map is enlarged instead.'],
  ['m', 'What does `size()` return while other threads are writing?', ['Always the exact number', '-1', 'It blocks until all are done', 'An estimate from several counters'], 3, 'So do not base decisions on it.'],
  ['m', 'How do you get a concurrent hash set?', ['ConcurrentHashMap.newKeySet()', 'new ConcurrentHashSet<>()', 'Collections.concurrentSet()', 'Set.copyOf(map)'], 0, 'There is no class named ConcurrentHashSet.'],
  ['m', 'What does `compute(k, (key, v) -> null)` do?', ['It stores null', 'It removes the entry', 'It throws a NullPointerException', 'Nothing in any case'], 1, 'null as a result means: no entry.'],
  ['m', '`map.get(id).setName("x")` is called by several threads on a ConcurrentHashMap. Is that safe?', ['Yes, the map is thread-safe', 'Yes, if setName is short', 'No, the map does not protect the objects stored in it', 'Only with Integer keys'], 2, 'Use immutable values and replace them with compute.'],
  ['m', 'What is the problem with `Collections.synchronizedMap` under load?', ['It loses entries', 'It is not thread-safe for reading', 'It forbids null', 'A single lock for all operations, reads included'], 3, 'And iteration must be locked by the caller.'],
  ['m', 'Which rule can `ConcurrentHashMap` **not** enforce by itself?', ['The sum over two accounts stays the same during a transfer', 'Insert only if absent', 'Replace only if the old value is as expected', 'Create a value at most once per key'], 0, 'Its atomicity covers only one key.'],
  ['m', 'What does `putIfAbsent(k, v)` return if the key was absent?', ['v', 'null', 'true', 'the old value v0'], 1, 'null means: your value has been entered.'],
  ['m', 'Why does `new ConcurrentHashMap<>(10_000)` make sense if you expect 10,000 entries?', ['It limits the size', 'It creates 10,000 locks', 'It avoids repeated resizing while filling', 'It is required for thread safety'], 2, 'The capacity is only a hint for the initial table.'],
  ['m', 'What is the risk of a `ConcurrentHashMap` as a cache?', ['Slow reading', 'Deadlock on get', 'Lost writes', 'No eviction: it grows without limit'], 3, 'Use Caffeine, or limit it yourself.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
System.out.println(m.putIfAbsent("a", 1) + " " + m.putIfAbsent("a", 2) + " " + m.get("a"));`, ['1 2 2', 'null 1 1', 'null 2 2', '1 1 1'], 1, 'The second call changes nothing and returns the present value.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
for (String w : "a b a c a".split(" ")) m.merge(w, 1, Integer::sum);
m.merge("b", 1, (x, y) -> null);
System.out.println(m);`, ['{a=3, b=1, c=1}', '{a=3, b=2, c=1}', '{a=3, c=1}', 'NullPointerException'], 2, 'A merge function that returns null removes the entry.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<String, String>();
try { m.put("k", null); System.out.println("stored"); }
catch (NullPointerException e) { System.out.println("NPE " + m.containsKey("k")); }`, ['stored', 'NPE true', 'IllegalArgumentException', 'NPE false'], 3, 'Neither keys nor values may be null.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<Integer, Integer>();
m.put(1, 10);
System.out.println(m.replace(1, 10, 20) + " " + m.replace(1, 10, 30) + " " + m.remove(1, 10) + " " + m);`, ['true false false {1=20}', 'true true false {1=30}', 'true false true {}', '10 20 false {1=20}'], 0, 'Each acts only if the present value equals the expected one.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<>(Map.of(1, "a", 2, "b", 3, "c"));
for (int k : m.keySet()) m.remove(k);
System.out.println(m.size() + " " + m.isEmpty());`, ['ConcurrentModificationException', '0 true', '2 false', '3 false'], 1, 'Removing while iterating is allowed.'],
  ['o', `var calls = new java.util.concurrent.atomic.AtomicInteger();
var m = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
for (int i = 0; i < 3; i++) m.computeIfAbsent("x", k -> { calls.incrementAndGet(); return null; });
System.out.println(calls + " " + m);`, ['1 {x=null}', '1 {}', '3 {}', 'NullPointerException'], 2, 'null enters nothing, so each call computes again.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var m = new ConcurrentHashMap<Integer, Integer>();
        Thread[] ts = new Thread[4];
        for (int t = 0; t < 4; t++) { ts[t] = new Thread(() -> { for (int i = 0; i < 5000; i++) m.merge(i % 10, 1, Integer::sum); }); ts[t].start(); }
        for (Thread t : ts) t.join();
        System.out.println(m.size() + " " + m.get(3) + " " + m.values().stream().allMatch(v -> v == 2000));
    }
}`, ['10 500 false', 'Not determined', '10 2000 false', '10 2000 true'], 3, '4 threads × 500 per key, and merge loses nothing.'],
  ['o', `Set<String> seen = java.util.concurrent.ConcurrentHashMap.newKeySet();
System.out.println(seen.add("a") + " " + seen.add("a") + " " + seen.remove("a") + " " + seen.size());`, ['true false true 0', 'true true true 0', 'false true true 1', 'true false false 1'], 0, 'add tells atomically whether the element is new.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<>(Map.of("a", 1, "b", 5, "c", 3));
int max = m.reduceValues(Long.MAX_VALUE, Math::max);
String key = m.search(Long.MAX_VALUE, (k, v) -> v == 3 ? k : null);
System.out.println(max + " " + key + " " + m.mappingCount());`, ['9 c 3', '5 c 3', '5 b 3', '5 null 3'], 1, 'reduceValues combines the values, search returns the first non-null result.'],
  ['o', `class User { String name; User(String n) { name = n; } }
public class Main {
    public static void main(String[] args) {
        var m = new java.util.concurrent.ConcurrentHashMap<Integer, User>();
        User u = new User("ana");
        m.put(1, u);
        u.name = "ben";
        m.computeIfPresent(1, (k, v) -> new User(v.name + "!"));
        System.out.println(m.get(1).name + " " + (m.get(1) == u));
    }
}`, ['ana! false', 'ben true', 'ben! false', 'ben! true'], 2, 'The map stores a reference; a change to the object is visible through it. computeIfPresent replaces the object.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<String, List<Integer>>();
for (int i = 1; i <= 4; i++) m.computeIfAbsent(i % 2 == 0 ? "even" : "odd", k -> new ArrayList<>()).add(i);
System.out.println(m.get("even") + " " + m.get("odd"));`, ['[4] [3]', '[2] [1]', '[1, 2, 3, 4] []', '[2, 4] [1, 3]'], 3, 'It works with one thread. With several, the ArrayList would be unprotected.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<Integer, Integer>();
try { m.computeIfAbsent(5, k -> m.computeIfAbsent(5, j -> 1)); System.out.println(m); }
catch (IllegalStateException e) { System.out.println("recursive " + m.size()); }`, ['recursive 0', '{5=1}', 'recursive 1', 'Runs for ever'], 0, 'The map recognises the nested call on the same bin.'],
  ['t', 'Explain how `ConcurrentHashMap` works inside since Java 8.', 'The data lie in a volatile array of bins that is created with the first insertion. A bin is empty, a linked list of nodes, or, from eight nodes on and with a table of at least 64, a red-black tree. get reads the first node and follows the links; as value and next are volatile, it needs no lock. put computes the index; if the bin is empty, it inserts the node by compare-and-set. Otherwise it synchronizes on the first node of this bin and inserts or replaces.\nThus only writers that hit the same bin collide. On resizing, several threads move sections of the table; forwarding nodes point to the new one. The number of entries is kept in distributed counters as in LongAdder. Up to Java 7 there were segments with one lock each instead.'],
  ['t', 'Compare `HashMap`, `Collections.synchronizedMap` and `ConcurrentHashMap`.', 'HashMap has no protection: simultaneous writing can lose entries and damage the structure. It suits one thread, or data that is not changed after safe publication. synchronizedMap puts a lock around each method. It is correct, but all accesses, reads too, run one after the other, and for iterating the caller has to lock on the map. null remains allowed.\nConcurrentHashMap reads without a lock, locks only one bin on writing, offers iterators that never throw an exception, and atomic operations per key such as merge. In return null is forbidden, size is an estimate, and the map as a whole cannot be locked. For shared, changing data it is the standard; for rules over several keys I use a HashMap with one lock of my own.'],
  ['t', 'Why is `if (!map.containsKey(k)) map.put(k, create());` wrong in spite of `ConcurrentHashMap`?', 'Each call is atomic on its own, but between them any other thread can act. Two threads may both learn that the key is missing, both create an object and both insert. The second overwrites the first, and whoever already works with the first has an object that is no longer in the map. With connections or sessions that is a leak or a loss of data.\nThe decision and the action must be one operation. putIfAbsent inserts only if nothing is there and returns the present value otherwise; the object, however, has been created in any case. computeIfAbsent calls the function only if the key is missing, and lets others who ask for the same key wait. For counting there is merge, for conditional changes replace and remove with an expected value.'],
  ['t', 'What must you watch for in the function passed to `computeIfAbsent`?', 'It runs while the bin is locked. First, it should be short: other threads that write to the same key or another key in the same bin wait, and a resize can be held up as well. A database query of 500 ms can thus delay apparently unrelated operations. Second, it must not change the same map; the result would be an IllegalStateException with “Recursive update” or, in older versions, an endless loop.\nThird: if it returns null, nothing is stored, and the next call computes again. Fourth: an exception reaches the caller, and nothing is stored either. For slow loading I store a CompletableFuture that is completed outside of the lock, or I use a cache library such as Caffeine, which also solves expiry and size.'],
  ['t', 'What does “weakly consistent” mean for iterators?', 'An iterator of ConcurrentHashMap walks through the structure as it is at the moment of each step. It never throws a ConcurrentModificationException. Elements that existed when it was created and have not been removed are shown exactly once. Changes made during the walk may appear, but need not.\nThis suffices for many tasks: cleaning up expired entries, sending to all sessions, approximate statistics. It does not suffice if the result must correspond to one instant, for example a sum of account balances during transfers. Then one needs a lock that also excludes writers, or an immutable snapshot. The same qualification holds for size, isEmpty, containsValue and the streams over the map.'],
  ['t', 'How does resizing work in `ConcurrentHashMap`?', 'When the number of entries exceeds three quarters of the capacity, a table of twice the size is created. The moving is divided into sections of at least sixteen bins. A thread claims a section by CAS, locks each bin in it individually, distributes its nodes to the positions i and i + n, and then puts a forwarding node in the old place.\nA thread that wants to write and finds such a node helps with the moving first, then writes into the new table. A reader simply follows the reference. So no one waits for the whole operation, and the load is spread over the threads causing it. If the expected number is known, one should pass it to the constructor and save several rounds.'],
  ['t', 'How do you implement a thread-safe frequency count with a few very hot keys?', 'The straightforward solution is merge(key, 1, Integer::sum). It is correct, but for a hot key all threads compete for the lock of the same bin, and each call creates a new Integer. If a profiler shows contention there, I use a map from the key to a LongAdder: computeIfAbsent(key, k -> new LongAdder()).increment(). The entry is created once; after that the threads find it without waiting and add to different cells.\nReading is done with sum, which is a close estimate while others are counting and exact at rest. If the result is needed only at the end, it is better still to count in a local HashMap per thread and merge these at the end, as the collector groupingBy does in a parallel stream.'],
  ['t', 'A value in the map is a mutable `ArrayList`, and several threads add to it through `computeIfAbsent(k, …).add(x)`. Assess it.', 'computeIfAbsent makes sure that only one list per key is created. The add, however, happens after the call has returned, outside of any lock. Two threads can call add on the same ArrayList at the same time, which leads to lost elements, null entries or an ArrayIndexOutOfBoundsException. The map protects the assignment key to list, not the content of the list.\nSolutions: use a thread-safe collection as value, for instance ConcurrentLinkedQueue or a synchronized list. Or do the adding within compute, which locks the key: compute(k, (key, l) -> { … l.add(x); return l; }); but then readers must not iterate over the list without protection. Cleanest are immutable lists that merge replaces by a new one, as long as they are short.'],
  ['t', 'When is `ConcurrentHashMap` the wrong choice?', 'If a rule covers several entries, such as a transfer between two keys or an upper limit on the number; its atomicity ends at the single key. There I use a HashMap and one lock for all accesses. If the content no longer changes after the start, an immutable Map.copyOf is smaller and says what is meant. If the data belongs to a single thread or request, a HashMap suffices.\nIf an order is needed, it has to be a ConcurrentSkipListMap. As a cache with an unlimited number of keys it lacks eviction and expiry; a library such as Caffeine offers both. And across several servers it does not help at all; then shared state belongs in a database or in Redis. A reflex “concurrent, to be safe” often hides an unclear distribution of responsibilities.'],
  ['t', 'Why was the segment design of Java 7 given up?', 'The segments limited the parallelism to a number fixed at construction, by default 16, whatever the size of the map. Each segment had a table, a lock and counters of its own, which cost memory, above all in applications with many small maps. Each access needed two steps, first to the segment and then to the bucket. And size() had to sum up the segments several times and in the worst case lock them all.\nThe new design uses the first node of each bin as lock, so it needs no additional lock objects, and the granularity grows with the table. Empty bins are filled by CAS. Trees limit the damage of many collisions, and resizing is shared. Besides, operations such as merge and computeIfAbsent could be made atomic per key in a natural way.'],
  ['c', 'Registration without duplicates', 'Write `class Accounts` with `boolean register(String mail, String name)` (`false` if the mail, ignoring upper and lower case, exists already; never overwrites), `boolean rename(String mail, String expected, String name)` (only if the present name is `expected`), `String name(String mail)` (null if unknown) and `int size()`. Use a `ConcurrentHashMap`, no locks.', `import java.util.*;
import java.util.concurrent.*;
class Accounts {
    private final Map<String, String> m = new ConcurrentHashMap<>();
    boolean register(String mail, String name) { if (m.containsKey(mail)) return false; m.put(mail, name); return true; }
    boolean rename(String mail, String expected, String name) { m.put(mail, name); return true; }
    String name(String mail) { return m.get(mail); }
    int size() { return m.size(); }
}`,
  `Accounts a = new Accounts();
check(a.register("Ana@x.com", "Ana"), "new"); check(!a.register("ana@X.com", "Other"), "same mail, other case");
checkEq("Ana", a.name("ANA@x.com"), "first one stays"); checkEq(null, a.name("no@x.com"), "unknown");
check(!a.rename("ana@x.com", "Bob", "Eve"), "unexpected name"); check(a.rename("ana@x.com", "Ana", "Anna"), "expected name"); checkEq("Anna", a.name("ana@x.com"), "renamed");
check(!a.rename("no@x.com", "x", "y"), "unknown mail"); checkEq(1, a.size(), "one account");
int bad = 0;
for (int r = 0; r < 200; r++) { Accounts b = new Accounts(); var wins = new java.util.concurrent.atomic.AtomicInteger(); var go = new java.util.concurrent.CyclicBarrier(4); Thread[] ts = new Thread[4];
  for (int i = 0; i < 4; i++) { int n = i; ts[i] = new Thread(() -> { try { go.await(); } catch (Exception e) { } if (b.register("m@x", "n" + n)) wins.incrementAndGet(); }); ts[i].start(); }
  for (Thread t : ts) t.join(); if (wins.get() != 1) bad++; }
checkEq(0, bad, "exactly one registration wins");`,
  `import java.util.*;
import java.util.concurrent.*;
class Accounts {
    private final ConcurrentMap<String, String> m = new ConcurrentHashMap<>();
    private static String key(String mail) { return mail.toLowerCase(Locale.ROOT); }
    boolean register(String mail, String name) { return m.putIfAbsent(key(mail), name) == null; }
    boolean rename(String mail, String expected, String name) { return m.replace(key(mail), expected, name); }
    String name(String mail) { return m.get(key(mail)); }
    int size() { return m.size(); }
}`, { local: 'the tests use many threads' }],
  ['c', 'Cache for slow loading', 'Write `class FutureCache<K, V>` with the constructor `FutureCache(java.util.function.Function<K, V> loader)` and `V get(K key)`: each key is loaded once, even with many simultaneous calls, and loading must **not** run under a lock of the map (store a `CompletableFuture`). If loading fails, the exception of the loader goes to the caller, and the next `get` tries again. `int size()`.', `import java.util.concurrent.*;
import java.util.function.*;
class FutureCache<K, V> {
    private final ConcurrentMap<K, V> m = new ConcurrentHashMap<>();
    private final Function<K, V> loader;
    FutureCache(Function<K, V> loader) { this.loader = loader; }
    V get(K key) { return loader.apply(key); }
    int size() { return m.size(); }
}`,
  `var loads = new java.util.concurrent.atomic.AtomicInteger();
FutureCache<Integer, String> c = new FutureCache<>(k -> { loads.incrementAndGet(); try { Thread.sleep(40); } catch (InterruptedException e) { } return "v" + k; });
Thread[] ts = new Thread[6]; Set<String> got = java.util.concurrent.ConcurrentHashMap.newKeySet();
for (int i = 0; i < 6; i++) { ts[i] = new Thread(() -> got.add(c.get(1))); ts[i].start(); } for (Thread t : ts) t.join();
checkEq(1, loads.get(), "loaded once"); checkEq(Set.of("v1"), got, "all get the value"); checkEq(1, c.size(), "one entry");
int[] n = {0};
FutureCache<String, Integer> f = new FutureCache<>(k -> { if (n[0]++ == 0) throw new IllegalArgumentException("down"); return 7; });
try { f.get("a"); check(false, "must fail"); } catch (IllegalArgumentException e) { checkEq("down", e.getMessage(), "original exception"); }
checkEq(0, f.size(), "failure is not kept"); checkEq(7, f.get("a"), "second attempt");
FutureCache<Integer, Integer>[] self = new FutureCache[1];
self[0] = new FutureCache<>(k -> k < 2 ? k : self[0].get(k - 1) + self[0].get(k - 2));
Integer[] r = new Integer[1]; Thread t = new Thread(() -> r[0] = self[0].get(40)); t.setDaemon(true); t.start(); t.join(5000);
checkEq(102334155, r[0], "a loader may use the cache, as no lock is held");`,
  `import java.util.concurrent.*;
import java.util.function.*;
class FutureCache<K, V> {
    private final ConcurrentMap<K, CompletableFuture<V>> m = new ConcurrentHashMap<>();
    private final Function<K, V> loader;
    FutureCache(Function<K, V> loader) { this.loader = loader; }
    V get(K key) {
        CompletableFuture<V> f = m.get(key);
        if (f == null) {
            CompletableFuture<V> mine = new CompletableFuture<>();
            f = m.putIfAbsent(key, mine);
            if (f == null) {                              // we are the one who loads
                try { mine.complete(loader.apply(key)); }
                catch (RuntimeException e) { m.remove(key, mine); mine.completeExceptionally(e); }
                f = mine;
            }
        }
        try { return f.join(); }
        catch (CompletionException e) {
            if (e.getCause() instanceof RuntimeException r) throw r;
            throw e;
        }
    }
    int size() { return m.size(); }
}`, { local: 'the tests use real threads' }],
  ['c', 'Hit statistics', 'Write `class Hits` with `void hit(String url)`, `long count(String url)` (0 if unknown) and `java.util.List<String> top(int n)`: the n most frequent URLs in the form `"url=count"`, descending by count, and by name if equal. `hit` is called by many threads; use `ConcurrentHashMap` with `LongAdder`.', `import java.util.*;
class Hits {
    private final Map<String, Integer> m = new HashMap<>();
    void hit(String url) { m.put(url, m.getOrDefault(url, 0) + 1); }
    long count(String url) { return m.get(url); }
    List<String> top(int n) { return List.of(); }
}`,
  `Hits h = new Hits();
checkEq(0L, h.count("/x"), "unknown"); checkEq(List.of(), h.top(3), "empty");
for (String u : "/a /b /a /c /b /a".split(" ")) h.hit(u);
checkEq(3L, h.count("/a"), "counted"); checkEq(List.of("/a=3", "/b=2"), h.top(2), "top two"); h.hit("/c");
checkEq(List.of("/a=3", "/b=2", "/c=2"), h.top(10), "ties by name, n larger than the number");
checkEq(0L, h.count("/zzz"), "asking does not create"); checkEq(3, h.top(10).size(), "still three");
Hits p = new Hits(); Thread[] ts = new Thread[6];
for (int i = 0; i < 6; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 30_000; k++) p.hit("/" + k % 3); }); ts[i].start(); } for (Thread t : ts) t.join();
checkEq(List.of("/0=60000", "/1=60000", "/2=60000"), p.top(3), "nothing lost");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Hits {
    private final ConcurrentMap<String, LongAdder> m = new ConcurrentHashMap<>();
    void hit(String url) { m.computeIfAbsent(url, k -> new LongAdder()).increment(); }
    long count(String url) { LongAdder a = m.get(url); return a == null ? 0 : a.sum(); }
    List<String> top(int n) {
        Map<String, Long> snapshot = new HashMap<>();              // sort stable numbers, not moving ones
        m.forEach((k, v) -> snapshot.put(k, v.sum()));
        return snapshot.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder()).thenComparing(Map.Entry.comparingByKey()))
            .limit(n).map(e -> e.getKey() + "=" + e.getValue()).toList();
    }
}`, { local: 'the tests use six threads' }],
],
'concurrent-collections': [
  ['m', 'What does `CopyOnWriteArrayList.add` do?', ['It copies the whole array and publishes the new one', 'It appends to the existing array', 'It copies only the last element', 'It waits until all iterators are finished'], 0, 'Old iterators keep the old array.'],
  ['m', 'What does an iterator of a `CopyOnWriteArrayList` show if the list is changed during the loop?', ['The state at its creation', 'The changes at once', 'It throws ConcurrentModificationException', 'Perhaps the changes'], 0, 'It is a snapshot.'],
  ['m', 'Which use fits `CopyOnWriteArrayList`?', ['1000 writes per second', 'A queue of orders', 'Ten event listeners', 'A cache with 100,000 entries'], 2, 'Small, rarely changed, often iterated.'],
  ['m', 'What does `iterator.remove()` do with a `CopyOnWriteArrayList`?', ['It removes the element', 'It removes it at the end of the loop', 'Nothing', 'It throws UnsupportedOperationException'], 3, 'The snapshot cannot be changed; use list.remove or removeIf.'],
  ['m', 'Which structure lies behind `ConcurrentSkipListMap`?', ['Sorted linked lists in several levels', 'A red-black tree with a lock', 'A hash table', 'A sorted array'], 0, 'Express lanes make the search O(log n) on average.'],
  ['m', 'When do you take `ConcurrentSkipListMap` instead of `ConcurrentHashMap`?', ['If get must be as fast as possible', 'If you need sorted keys or ranges', 'If null keys occur', 'Always with more than 8 threads'], 1, 'Order is the only reason; a single access is slower.'],
  ['m', 'What does `ConcurrentLinkedQueue.poll()` do on an empty queue?', ['It waits', 'It throws NoSuchElementException', 'It returns null at once', 'It returns Optional.empty()'], 2, 'For waiting there are blocking queues.'],
  ['m', 'What does `ConcurrentLinkedQueue.size()` cost?', ['O(1)', 'O(log n)', 'A lock on the queue', 'O(n): it counts all nodes'], 3, 'And the result may be outdated at once.'],
  ['m', 'Which iterator is **fail-fast**?', ['That of ArrayList', 'That of CopyOnWriteArrayList', 'That of ConcurrentHashMap', 'That of ConcurrentLinkedQueue'], 0, 'It notices structural changes through modCount.'],
  ['m', 'How is a loop over `Collections.synchronizedList(list)` protected?', ['Automatically', 'By `synchronized (syncList) { for … }` around it', 'By volatile', 'Not at all, it is never necessary'], 1, 'Only single calls are locked by the wrapper.'],
  ['m', 'Why is there no “ConcurrentTreeMap” in the JDK?', ['Trees are not sorted', 'It was removed in Java 9', 'Rebalancing touches many nodes at once, which is hard without a global lock', 'TreeMap is already thread-safe'], 2, 'A skip list changes only a few neighbouring references.'],
  ['m', 'How should a `CopyOnWriteArrayList` with 5,000 start values be filled?', ['With add in a loop', 'With add(0, x) in a loop', 'By several threads', 'In one step, through the constructor or addAll'], 3, 'Single adds would copy 12.5 million references in all.'],
  ['m', 'What does `CopyOnWriteArraySet.contains` cost?', ['O(n)', 'O(1)', 'O(log n)', 'A lock'], 0, 'It is based on a CopyOnWriteArrayList; only for small sets.'],
  ['m', 'What is right about “fail-safe” iterators?', ['It is an official term of the JDK', 'The documentation speaks of snapshot and weakly consistent instead', 'They lock the collection', 'They show all changes'], 1, 'The colloquial term mixes two kinds of behaviour.'],
  ['m', 'What is wrong with `if (!q.isEmpty()) use(q.poll());` with several consumers?', ['isEmpty is O(n)', 'poll throws an exception', 'poll may return null, as another was faster', 'Nothing'], 2, 'Check-then-act; let poll alone decide.'],
  ['m', 'Which call removes all entries older than `cutoff` from a `ConcurrentSkipListMap`?', ['`map.removeIf(cutoff)`', '`map.tailMap(cutoff).clear()`', '`map.clear(cutoff)`', '`map.headMap(cutoff).clear()`'], 3, 'headMap is a live view of the smaller keys.'],
  ['m', 'Two threads use `list.size()` and then `list.get(i)` on a `CopyOnWriteArrayList`. What can happen?', ['ArrayIndexOutOfBoundsException, since the list may have shrunk', 'Nothing, it is thread-safe', 'A deadlock', 'ConcurrentModificationException'], 0, 'The two calls may see different versions.'],
  ['m', 'Many threads collect error messages, and at the end they are printed once. What is suitable?', ['ArrayList', 'ConcurrentLinkedQueue', 'CopyOnWriteArrayList', 'TreeMap'], 1, 'Writing is frequent, and nobody has to wait for elements.'],
  ['m', 'Which memory risk does a `ConcurrentLinkedQueue` have between a fast producer and a slow consumer?', ['None', 'It overwrites old elements', 'It grows without limit', 'It blocks the producer'], 2, 'There is no capacity; use a bounded BlockingQueue.'],
  ['m', 'What does `addIfAbsent` of `CopyOnWriteArrayList` guarantee?', ['Sorted order', 'O(1)', 'That the list does not copy', 'That the check and the insertion are one atomic step'], 3, 'It still searches linearly.'],
  ['o', `var l = new java.util.concurrent.CopyOnWriteArrayList<>(List.of(1, 2, 3));
int n = 0;
for (int x : l) { l.add(x * 10); n++; }
System.out.println(n + " " + l.size());`, ['6 6', '3 6', 'Runs for ever', '3 3'], 1, 'The loop runs over the original three elements.'],
  ['o', `var l = new java.util.concurrent.CopyOnWriteArrayList<>(List.of("a", "b"));
var it = l.iterator();
l.clear();
System.out.println(it.next() + it.next() + " " + l);`, ['NoSuchElementException', 'ab [a, b]', 'ab []', 'ConcurrentModificationException'], 2, 'The iterator holds the old array.'],
  ['o', `var l = new java.util.concurrent.CopyOnWriteArrayList<>(List.of(1, 2));
var it = l.iterator();
it.next();
try { it.remove(); System.out.println(l); }
catch (UnsupportedOperationException e) { System.out.println("unsupported " + l); }`, ['[2]', 'unsupported [2]', '[1, 2]', 'unsupported [1, 2]'], 3, 'A snapshot iterator cannot change the list.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
try { for (int x : l) if (x == 2) l.remove(Integer.valueOf(2)); System.out.println(l); }
catch (ConcurrentModificationException e) { System.out.println("CME"); }`, ['[1, 3]', 'CME', '[1, 2, 3]', '[2, 3]'], 0, 'The classic trap: after removing the last but one, hasNext() returns false. So 3 is never visited and no exception is thrown.'],
  ['o', `var m = new java.util.concurrent.ConcurrentSkipListMap<>(Map.of(10, "a", 20, "b", 30, "c"));
System.out.println(m.floorKey(25) + " " + m.higherKey(20) + " " + m.headMap(20) + " " + m.ceilingKey(31));`, ['20 20 {10=a, 20=b} null', '20 30 {10=a} null', '30 30 {10=a} 30', '20 30 {10=a, 20=b} null'], 1, 'floor: ≤, higher: >, headMap is exclusive, and nothing is ≥ 31.'],
  ['o', `var m = new java.util.concurrent.ConcurrentSkipListMap<Integer, String>(Comparator.reverseOrder());
m.put(1, "x"); m.put(3, "y"); m.put(2, "z");
System.out.println(m.firstKey() + " " + m.pollLastEntry().getKey() + " " + m);`, ['1 3 {1=x, 2=z}', '3 3 {2=z, 1=x}', '3 1 {3=y, 2=z}', '1 1 {2=z, 3=y}'], 2, 'In descending order the last one is the smallest.'],
  ['o', `var q = new java.util.concurrent.ConcurrentLinkedQueue<Integer>();
System.out.print(q.poll() + " ");
q.add(1); q.offer(2);
System.out.println(q.peek() + " " + q.poll() + " " + q);`, ['NoSuchElementException', 'null 1 1 [1, 2]', '0 1 1 [2]', 'null 1 1 [2]'], 3, 'An empty queue returns null; peek does not remove.'],
  ['o', `var d = new java.util.concurrent.ConcurrentLinkedDeque<String>();
d.addFirst("b"); d.addFirst("a"); d.addLast("c");
System.out.println(d.pollLast() + " " + d.pollFirst() + " " + d);`, ['c a [b]', 'a c [b]', 'c b [a]', 'b a [c]'], 0, 'A deque with access from both ends.'],
  ['o', `var l = new java.util.concurrent.CopyOnWriteArrayList<String>();
System.out.println(l.addIfAbsent("x") + " " + l.addIfAbsent("x") + " " + l.add("x") + " " + l.size());`, ['true true true 3', 'true false true 2', 'true false false 1', 'false false true 1'], 1, 'Only addIfAbsent checks; add always appends.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        Queue<Integer> q = new ConcurrentLinkedQueue<>();
        Thread[] ts = new Thread[4];
        for (int i = 0; i < 4; i++) { int b = i; ts[i] = new Thread(() -> { for (int k = 1; k <= 100; k++) q.add(b * 100 + k); }); ts[i].start(); }
        for (Thread t : ts) t.join();
        int n = 0; long sum = 0; Integer x;
        while ((x = q.poll()) != null) { n++; sum += x; }
        System.out.println(n + " " + sum);
    }
}`, ['Not determined', '100 5050', '400 80200', '400 20200'], 2, 'All numbers from 1 to 400, in some order: 400 · 401 / 2.'],
  ['o', `List<Integer> s = Collections.synchronizedList(new ArrayList<>());
Thread[] ts = new Thread[3];
for (int i = 0; i < 3; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) s.add(k); }); ts[i].start(); }
for (Thread t : ts) t.join();
System.out.println(s.size());`, ['1000', 'Not determined', 'ArrayIndexOutOfBoundsException', '3000'], 3, 'Each add is locked by the wrapper, so none is lost.'],
  ['o', `var set = new java.util.concurrent.ConcurrentSkipListSet<>(List.of("pear", "fig", "apple"));
StringBuilder sb = new StringBuilder();
for (String s : set) { sb.append(s.charAt(0)); if (s.equals("apple")) set.remove("fig"); }
System.out.println(sb + " " + set.size());`, ['ap 2', 'afp 2', 'pfa 3', 'ConcurrentModificationException'], 1, 'Weakly consistent: the iterator has already fetched “fig” as its next element when it is removed. The set itself has two left.'],
  ['t', 'When do you use `CopyOnWriteArrayList`, and what does it cost?', 'It suits small lists that are read and iterated very often but seldom changed; the standard example is event listeners. Reading needs no lock, and an iterator works on a snapshot. So during a loop a listener may register or unregister without a ConcurrentModificationException, and no lock is held while foreign code runs.\nEach change takes a lock and copies the complete array, so adding n elements one by one costs O(n²) and creates much garbage. I therefore fill the list in one step, and do not use it for queues, logs or large amounts of data. Iterators do not see later changes and do not support remove. For a set with frequent changes I take ConcurrentHashMap.newKeySet.'],
  ['t', 'Distinguish fail-fast, snapshot and weakly consistent iterators.', 'Fail-fast iterators, for example of ArrayList and HashMap, compare a change counter. If the collection is structurally changed other than through the iterator, the next call of next throws a ConcurrentModificationException. That is only a best effort to expose errors, not a guarantee, and also occurs with a single thread.\nA snapshot iterator, such as that of CopyOnWriteArrayList, works on an unchangeable copy; it never throws, and does not see later changes. Weakly consistent iterators, such as those of ConcurrentHashMap, ConcurrentSkipListMap and ConcurrentLinkedQueue, walk over the living structure, never throw, show each element at most once, and may or may not show later changes. The popular term “fail-safe” covers the last two imprecisely.'],
  ['t', 'How does a skip list work, and why is it suited to concurrency?', 'The lowest level is a sorted linked list of all the elements. Above it lie further levels with ever fewer elements; a random decision at insertion determines up to which level a node reaches. A search begins at the top, runs to the right as long as the next key is not too large, and goes down one level then. On average this takes O(log n) steps.\nFor inserting, only the references of the direct predecessors have to be changed, each by compare-and-set; there is no rebalancing as with a red-black tree, where rotations touch several nodes up to the root. So many threads can read and write at different places without locks. In the JDK it is available as ConcurrentSkipListMap and ConcurrentSkipListSet, with all the navigation methods of TreeMap.'],
  ['t', 'What is the difference between `ConcurrentLinkedQueue` and `LinkedBlockingQueue`?', 'ConcurrentLinkedQueue is lock-free and unbounded. offer always succeeds, poll returns null at once if it is empty; nobody waits. It is suitable for collecting items that are processed later, without one side having to wait for the other. size has to walk through the whole queue.\nLinkedBlockingQueue works with two locks and conditions, can have a capacity, and offers put and take, which wait while it is full or empty, as well as variants with a time limit. So consumers can sleep without using a core, and a bound protects the memory, since fast producers are slowed down. For producer and consumer threads this is the right choice. Busy waiting with poll in a loop on the other queue is a typical error.'],
  ['t', 'You need a “thread-safe ArrayList”. Which questions do you ask, and what follows?', 'First: how often is it read and written? If it is small and changed rarely, CopyOnWriteArrayList. Second: is it really a list, with access by index, or do threads only collect something? In the second case a ConcurrentLinkedQueue, or one ArrayList per thread and a merge at the end, is better. Third: must several operations belong together, for example “add if fewer than 100”? Then a thread-safe class alone does not help, but a lock around the sequence.\nIf index access and frequent changes are both required, Collections.synchronizedList or a class of my own with a lock remains; I must protect iterations myself. If the list does not change after it is filled, List.copyOf is the best solution: no locks at all.'],
  ['t', 'Design an event bus in which listeners may register and unregister at any time.', 'I keep the listeners in a CopyOnWriteArrayList, or per event type in a ConcurrentHashMap from type to such a list, created by computeIfAbsent. subscribe adds, unsubscribe removes. publish iterates over the list and calls each listener. The iteration works on a snapshot, so changes during the event disturb nothing, and while foreign code is running, no lock is held that could cause a deadlock.\nWithin the loop I catch exceptions per listener, log them, and go on. I document that a listener may still receive an event that was already under way when it unregistered. If listeners are slow, I hand the events over to an executor, possibly with a bounded queue. To avoid leaks, subscribe can return a handle that implements AutoCloseable.'],
  ['t', 'Why does a set of concurrent collections not automatically give a correct program?', 'Each class guarantees only that its own operations are atomic and that its structure stays intact. Conditions that comprise several calls or several collections are not covered. Example: in a limiter, count = queue.size(), if below the limit then queue.add. Both calls are safe, yet two threads can pass the check together and exceed the limit.\nI therefore first write down the rule that always has to hold, and then look for the steps that must be indivisible. Often the collection offers a suitable atomic method, such as compute, merge or addIfAbsent, in which a plain, unprotected object can even be used inside. If not, I take one lock for all accesses, and simple collections. Stacking concurrent classes makes errors rarer, and thus harder to find.'],
  ['t', 'Where does it make sense to use `ConcurrentSkipListMap`? Give examples and costs.', 'Wherever several threads change a sorted structure and ask for order. An order book with the price as key needs the best price via firstEntry at all times. A timeline of events can return ranges with subMap, and delete old parts with headMap(cutoff).clear(). With floorEntry one finds the valid tariff for a point in time. For all of this a hash map would have to look at every entry.\nThe costs are O(log n) per operation with poor locality in the cache, which is several times slower than ConcurrentHashMap, plus additional index nodes. size walks through all the elements. Iterators and views are weakly consistent, so they do not represent one instant. Without a need for order I take the hash map, and for a single thread the TreeMap.'],
  ['t', 'What is the problem with iterating over `Collections.synchronizedList`, and how is it solved?', 'The wrapper locks each single method call, but an iteration consists of many calls of hasNext and next on an iterator that is not protected at all. If another thread adds something in between, the iterator throws a ConcurrentModificationException, or sees an inconsistent state.\nThe documentation therefore demands that the caller synchronizes on the wrapper object itself for the whole loop: synchronized (list) { for (…) }. It must be the wrapper, not the inner list, as this is the lock its methods use. During the loop, all other accesses wait, so it should be short. Often it is better to make a copy within the lock, with new ArrayList<>(list), and to iterate over the copy outside. With frequent iteration, CopyOnWriteArrayList may be the better type.'],
  ['t', 'What happens with `for (Integer x : list) if (x == 2) list.remove(x);` on an `ArrayList`?', 'remove changes the modCount of the list, and the iterator still holds the old value. On the next call of next it throws a ConcurrentModificationException. This has nothing to do with several threads; the name is misleading. If, however, the last but one element is removed, size and the position of the iterator are equal, hasNext returns false, and the loop ends without an exception, but the last element is skipped. Such an error may stay hidden for a long time.\nRight are: list.removeIf(x -> x == 2), which is also the fastest; an explicit iterator with it.remove(); or collecting the elements to be removed and calling removeAll afterwards. With CopyOnWriteArrayList or ConcurrentHashMap removing in the loop is allowed, as their iterators work differently.'],
  ['c', 'Event bus', 'Write `class Bus` with `AutoCloseable subscribe(java.util.function.Consumer<String> l)` (closing unsubscribes exactly this registration; repeated closing does no harm), `int publish(String e)` (calls all listeners in the order of registration, goes on if one throws, returns the number of those without an exception) and `int size()`. Listeners may subscribe and unsubscribe while being called.', `import java.util.*;
import java.util.function.*;
class Bus {
    private final List<Consumer<String>> ls = new ArrayList<>();
    AutoCloseable subscribe(Consumer<String> l) { ls.add(l); return () -> ls.remove(l); }
    int publish(String e) { for (var l : ls) l.accept(e); return ls.size(); }
    int size() { return ls.size(); }
}`,
  `Bus b = new Bus(); List<String> log = new ArrayList<>();
b.subscribe(e -> log.add("1" + e)); b.subscribe(e -> { throw new IllegalStateException(); }); b.subscribe(e -> log.add("3" + e));
checkEq(2, b.publish("a"), "two without an exception"); checkEq(List.of("1a", "3a"), log, "in order, in spite of the exception");
Bus c = new Bus(); List<String> l2 = new ArrayList<>(); AutoCloseable[] h = new AutoCloseable[1];
h[0] = c.subscribe(e -> { l2.add("once"); try { h[0].close(); } catch (Exception x) { } c.subscribe(q -> l2.add("new")); }); c.subscribe(e -> l2.add("stays"));
c.publish("x"); checkEq(List.of("once", "stays"), l2, "changes during the call take effect later"); l2.clear();
c.publish("y"); checkEq(List.of("stays", "new"), l2, "next event");
Bus d = new Bus(); Consumer<String> same = e -> { }; var s1 = d.subscribe(same); var s2 = d.subscribe(same);
s1.close(); s1.close(); checkEq(1, d.size(), "closing twice removes only one"); s2.close(); checkEq(0, d.size(), "empty");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Bus {
    private static final class Registration {                 // identity instead of equals: one per subscribe
        final Consumer<String> listener;
        Registration(Consumer<String> l) { listener = l; }
    }
    private final List<Registration> rs = new CopyOnWriteArrayList<>();
    AutoCloseable subscribe(Consumer<String> l) {
        Registration r = new Registration(l);
        rs.add(r);
        return () -> rs.remove(r);
    }
    int publish(String e) {
        int ok = 0;
        for (Registration r : rs) {
            try { r.listener.accept(e); ok++; } catch (RuntimeException x) { /* a real bus would log it */ }
        }
        return ok;
    }
    int size() { return rs.size(); }
}`],
  ['c', 'Tariffs by date', 'Write `class Tariffs` with `void from(java.time.LocalDate day, int cents)` (valid from this day on), `java.util.OptionalInt at(java.time.LocalDate day)` (the latest tariff that began on or before the day), `int dropBefore(java.time.LocalDate day)` (deletes all that began before it, **except** the one still valid on that day, and returns the number) and `java.util.List<Integer> all()` in order of time. Use `ConcurrentSkipListMap`.', `import java.time.*;
import java.util.*;
class Tariffs {
    private final Map<LocalDate, Integer> m = new HashMap<>();
    void from(LocalDate day, int cents) { m.put(day, cents); }
    OptionalInt at(LocalDate day) { return m.containsKey(day) ? OptionalInt.of(m.get(day)) : OptionalInt.empty(); }
    int dropBefore(LocalDate day) { return 0; }
    List<Integer> all() { return new ArrayList<>(m.values()); }
}`,
  `Tariffs t = new Tariffs(); var jan = java.time.LocalDate.of(2026, 1, 1);
t.from(jan.plusMonths(6), 300); t.from(jan, 100); t.from(jan.plusMonths(3), 200);
checkEq(List.of(100, 200, 300), t.all(), "sorted by time");
checkEq(OptionalInt.empty(), t.at(jan.minusDays(1)), "before the first"); checkEq(OptionalInt.of(100), t.at(jan), "first day");
checkEq(OptionalInt.of(200), t.at(jan.plusMonths(5)), "in between"); checkEq(OptionalInt.of(300), t.at(jan.plusYears(9)), "still valid");
checkEq(1, t.dropBefore(jan.plusMonths(5)), "january goes, april is still valid"); checkEq(List.of(200, 300), t.all(), "two left");
checkEq(0, t.dropBefore(jan), "nothing older"); checkEq(1, t.dropBefore(jan.plusMonths(6)), "valid exactly from this day"); checkEq(List.of(300), t.all(), "one left");`,
  `import java.time.*;
import java.util.*;
import java.util.concurrent.*;
class Tariffs {
    private final ConcurrentNavigableMap<LocalDate, Integer> m = new ConcurrentSkipListMap<>();
    void from(LocalDate day, int cents) { m.put(day, cents); }
    OptionalInt at(LocalDate day) {
        var e = m.floorEntry(day);
        return e == null ? OptionalInt.empty() : OptionalInt.of(e.getValue());
    }
    int dropBefore(LocalDate day) {
        LocalDate valid = m.floorKey(day);
        if (valid == null) return 0;
        int n = 0;
        for (LocalDate d : m.headMap(valid).keySet()) if (m.remove(d) != null) n++;
        return n;
    }
    List<Integer> all() { return new ArrayList<>(m.values()); }
}`],
  ['c', 'Sliding window', 'Write `class Window` with the constructor `Window(int max, long millis)` and `boolean allow(String user, long now)`: true if this user has had fewer than `max` allowed calls in the interval `(now - millis, now]`; only allowed calls count. `int users()`. It must be exact with many threads: one atomic step per user.', `import java.util.*;
import java.util.concurrent.*;
class Window {
    private final int max; private final long millis;
    private final Map<String, Queue<Long>> m = new ConcurrentHashMap<>();
    Window(int max, long millis) { this.max = max; this.millis = millis; }
    boolean allow(String user, long now) {
        Queue<Long> q = m.computeIfAbsent(user, u -> new ConcurrentLinkedQueue<>());
        if (q.size() >= max) return false;
        return q.add(now);
    }
    int users() { return m.size(); }
}`,
  `Window w = new Window(2, 100);
check(w.allow("a", 0) && w.allow("a", 50) && !w.allow("a", 99), "two, then closed");
check(w.allow("b", 99), "users are independent"); checkEq(2, w.users(), "two users");
check(w.allow("a", 100), "the call at 0 has expired"); check(!w.allow("a", 149), "50 and 100 still count"); check(w.allow("a", 150), "50 expired; the refused one did not count");
for (int r = 0; r < 30; r++) { Window x = new Window(50, 1000); var ok = new java.util.concurrent.atomic.AtomicInteger(); Thread[] ts = new Thread[6];
  for (int i = 0; i < 6; i++) { ts[i] = new Thread(() -> { for (int k = 0; k < 100; k++) if (x.allow("u", 5)) ok.incrementAndGet(); }); ts[i].start(); }
  for (Thread t : ts) t.join(); checkEq(50, ok.get(), "exactly 50 with six threads"); }`,
  `import java.util.*;
import java.util.concurrent.*;
class Window {
    private final int max; private final long millis;
    private final ConcurrentMap<String, Deque<Long>> m = new ConcurrentHashMap<>();
    Window(int max, long millis) { this.max = max; this.millis = millis; }
    boolean allow(String user, long now) {
        boolean[] ok = {false};
        m.compute(user, (u, dq) -> {
            if (dq == null) dq = new ArrayDeque<>();
            while (!dq.isEmpty() && dq.peekFirst() <= now - millis) dq.pollFirst();
            if (dq.size() < max) { dq.addLast(now); ok[0] = true; }
            return dq;
        });
        return ok[0];
    }
    int users() { return m.size(); }
}`, { local: 'the tests use six threads' }],
],
'blocking-queues': [
  ['m', 'Which pair of methods waits without a time limit?', ['put and take', 'add and remove', 'offer and poll', 'element and peek'], 0, 'Both can be interrupted.'],
  ['m', 'What does `poll()` return on an empty `BlockingQueue`?', ['It waits', 'null', 'It throws NoSuchElementException', 'false'], 1, 'For this reason null is forbidden as an element.'],
  ['m', 'What is the capacity of `new LinkedBlockingQueue<>()`?', ['16', '0', 'Integer.MAX_VALUE', 'The number of cores'], 2, 'Practically unlimited, so a memory risk.'],
  ['m', 'What does “backpressure” mean with a bounded queue?', ['The queue discards old elements', 'The consumer is slowed down', 'The queue grows', 'The producer is slowed down to the pace of the consumer'], 3, 'put waits until there is room.'],
  ['m', 'How many elements does a `SynchronousQueue` hold?', ['None', 'One', 'Two', 'Any number'], 0, 'It hands over directly from put to take.'],
  ['m', 'Which queue does `Executors.newFixedThreadPool(n)` use?', ['ArrayBlockingQueue(n)', 'An unbounded LinkedBlockingQueue', 'SynchronousQueue', 'DelayQueue'], 1, 'Under permanent overload it fills the memory.'],
  ['m', 'What does `take()` of a `PriorityBlockingQueue` return?', ['The oldest element', 'A random one', 'The smallest according to the comparator', 'The largest'], 2, 'For “most important first”, the comparator must put it first.'],
  ['m', 'Two elements with equal priority are in a `PriorityBlockingQueue`. Which comes first?', ['The older one', 'The newer one', 'An exception is thrown', 'Not defined; compare a sequence number in addition'], 3, 'The heap does not preserve the order of arrival.'],
  ['m', 'When does `DelayQueue.take()` return an element?', ['When its delay has expired', 'At once', 'When the queue is full', 'Every second'], 0, 'poll() returns null as long as nothing is due.'],
  ['m', 'What distinguishes `transfer(x)` from `put(x)` in a `LinkedTransferQueue`?', ['It is faster', 'It waits until a consumer has received the element', 'It copies the element', 'It ignores the order'], 1, 'put drops it off and goes on.'],
  ['m', 'What is a poison pill?', ['An element that throws an exception', 'A killed thread', 'A special element which tells the consumer to stop', 'A null element'], 2, 'Thanks to FIFO all earlier work is finished first.'],
  ['m', 'What is the main difference in locking between `ArrayBlockingQueue` and `LinkedBlockingQueue`?', ['Array has no lock', 'Linked is lock-free', 'Both have one lock per element', 'One lock against separate locks for put and take'], 3, 'So producers and consumers of the linked queue hinder each other less.'],
  ['m', 'What does `queue.drainTo(list, 50)` do?', ['It moves up to 50 available elements without waiting', 'It waits for 50 elements', 'It deletes 50 elements', 'It copies without removing'], 0, 'With a single acquisition of the lock.'],
  ['m', 'A consumer processes 50 elements per second, and 2 s of waiting are tolerable. Which capacity fits?', ['10', 'about 100', '10,000', 'unbounded'], 1, 'Throughput × tolerable waiting time.'],
  ['m', 'What does `add(x)` do on a full `ArrayBlockingQueue`?', ['It waits', 'It returns false', 'It throws IllegalStateException: Queue full', 'It enlarges the array'], 2, 'offer returns false, put waits.'],
  ['m', 'Several consumers read from one FIFO queue. What holds for the order?', ['Completion is in order', 'Nothing holds', 'The elements are taken out at random', 'They are taken in order, but may be finished in any order'], 3, 'For order per key use one queue per partition.'],
  ['m', 'Why may an `InterruptedException` from `take()` not be swallowed in a consumer loop?', ['The thread could no longer be stopped', 'The element would be lost', 'The queue would be closed', 'The compiler forbids it'], 0, 'Leave the loop and set the interrupt status again.'],
  ['m', 'Why does `offer(x)` on a `SynchronousQueue` usually return false?', ['It is always full', 'It succeeds only if a consumer is already waiting', 'It needs a time limit', 'It is closed'], 1, 'That is why a cached thread pool starts a new thread in this case.'],
  ['m', 'Orders must survive a restart of the server. What do you use?', ['LinkedBlockingQueue', 'DelayQueue', 'A broker or a database instead of a queue in memory', 'SynchronousQueue'], 2, 'In-memory queues are lost with the process.'],
  ['m', 'Which edge makes the fields of a plain `Order` visible to the consumer?', ['The end of the producer', 'The constructor', 'volatile in Order', 'put happens-before the take that returns the element'], 3, 'The producer must not change the object afterwards.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(2);
System.out.println(q.offer(1) + " " + q.offer(2) + " " + q.offer(3) + " " + q);`, ['true true true [1, 2, 3]', 'true true false [1, 2]', 'true true true [2, 3]', 'true true false [2, 3]'], 1, 'The third finds no room and is refused.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<String>(1);
q.add("a");
try { q.add("b"); System.out.println("ok"); }
catch (IllegalStateException e) { System.out.println(e.getMessage()); }`, ['ok', 'null', 'Queue full', 'Nothing, it waits'], 2, 'add is the variant with an exception.'],
  ['o', `var q = new java.util.concurrent.SynchronousQueue<Integer>();
System.out.println(q.offer(1) + " " + q.size() + " " + q.poll() + " " + q.isEmpty());`, ['true 1 1 true', 'true 0 1 true', 'false 1 null false', 'false 0 null true'], 3, 'Without a waiting partner neither offer nor poll succeeds.'],
  ['o', `var q = new java.util.concurrent.PriorityBlockingQueue<String>(5, Comparator.comparing(String::length));
q.put("ccc"); q.put("a"); q.put("bb"); q.put("dddd");
System.out.println(q.take() + q.take() + " " + q.size());`, ['abb 2', 'ccca 2', 'ddddccc 2', 'abb 4'], 0, 'The shortest comes first.'],
  ['o', `var q = new java.util.concurrent.LinkedBlockingQueue<Integer>(List.of(1, 2, 3, 4, 5));
List<Integer> l = new ArrayList<>();
int n = q.drainTo(l, 3);
System.out.println(n + " " + l + " " + q);`, ['5 [1, 2, 3, 4, 5] []', '3 [1, 2, 3] [4, 5]', '3 [1, 2, 3] [1, 2, 3, 4, 5]', '3 [5, 4, 3] [1, 2]'], 1, 'At most three, from the head.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        BlockingQueue<Integer> q = new ArrayBlockingQueue<>(2);
        int[] sum = {0};
        Thread c = new Thread(() -> { try { for (int x; (x = q.take()) >= 0; ) sum[0] += x; } catch (InterruptedException e) { } });
        c.start();
        for (int i = 1; i <= 10; i++) q.put(i);
        q.put(-1);
        c.join();
        System.out.println(sum[0] + " " + q.size());
    }
}`, ['45 1', 'Not determined', '55 0', '54 0'], 2, 'The negative number is the poison pill, and is not added.'],
  ['o', `var q = new java.util.concurrent.LinkedBlockingQueue<Integer>(3);
q.put(7);
System.out.println(q.remainingCapacity() + " " + q.peek() + " " + q.poll() + " " + q.poll() + " " + q.remainingCapacity());`, ['3 7 7 null 3', '2 7 null null 3', '2 7 7 0 3', '2 7 7 null 3'], 3, 'peek leaves the element in, poll takes it, then null.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(1);
Integer x = q.poll(20, java.util.concurrent.TimeUnit.MILLISECONDS);
q.put(1);
boolean b = q.offer(2, 20, java.util.concurrent.TimeUnit.MILLISECONDS);
System.out.println(x + " " + b);`, ['null false', '0 false', 'null true', 'TimeoutException'], 0, 'After the time limit there is null or false, and no exception.'],
  ['o', `record T(String n, long due) implements java.util.concurrent.Delayed {
    public long getDelay(java.util.concurrent.TimeUnit u) { return u.convert(due - System.nanoTime(), java.util.concurrent.TimeUnit.NANOSECONDS); }
    public int compareTo(java.util.concurrent.Delayed o) { return Long.compare(due, ((T) o).due()); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        long now = System.nanoTime();
        var q = new java.util.concurrent.DelayQueue<T>();
        q.add(new T("late", now + 5_000_000_000L));
        q.add(new T("soon", now + 30_000_000L));
        System.out.println(q.take().n() + " " + (q.poll() == null) + " " + q.size());
    }
}`, ['late true 1', 'soon true 1', 'soon false 0', 'soon true 0'], 1, 'take waits 30 ms for “soon”; “late” is not yet due and stays.'],
  ['o', `var q = new java.util.concurrent.LinkedBlockingDeque<Integer>();
q.putLast(1); q.putLast(2); q.putFirst(0);
System.out.println(q.takeLast() + " " + q.takeFirst() + " " + q);`, ['0 2 [1]', '2 1 [0]', '2 0 [1]', '1 0 [2]'], 2, 'Access from both ends.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(1);
q.put(1);
Thread t = new Thread(() -> { try { q.put(2); System.out.print("put "); } catch (InterruptedException e) { System.out.print("interrupted "); } });
t.start();
t.interrupt();
t.join();
System.out.println(q);`, ['put [1, 2]', 'put [2]', 'interrupted []', 'interrupted [1]'], 3, 'put reacts to the interrupt whether it comes before or during the waiting.'],
  ['o', `var q = new java.util.concurrent.LinkedTransferQueue<String>();
Thread c = new Thread(() -> { try { System.out.print("got " + q.take() + " "); } catch (InterruptedException e) { } });
c.start();
while (!q.hasWaitingConsumer()) Thread.sleep(1);
boolean ok = q.tryTransfer("x");
c.join();
System.out.println(ok + " " + q.size());`, ['got x true 0', 'false 0', 'got x false 1', 'got x true 1'], 0, 'A consumer is waiting, so the element goes directly to it.'],
  ['t', 'Explain the producer–consumer pattern with a `BlockingQueue`.', 'Producers create work and put it in a common queue; consumers take it out and process it. The two sides know only the queue, so their number and their speed can be chosen independently. put waits if the queue is full, and take if it is empty, so no one burns a core by asking repeatedly. No further synchronization is required, since the queue is thread-safe and put happens-before the corresponding take.\nImportant in practice: a limited capacity, so that an overload slows down the producer instead of filling the memory; a defined reaction to “full”; and an orderly end, for example through one poison pill per consumer. An exception while processing one element must not end the consumer thread, so there is a try/catch inside the loop.'],
  ['t', 'Why should a queue between threads always be bounded? How do you choose the size?', 'If more comes in than can be processed, an unbounded queue grows without limit. First the waiting times rise, so that the work is perhaps out of date when its turn comes, then the garbage collector suffers, and in the end comes an OutOfMemoryError that also hits everything else in the process. A bounded queue makes the overload visible early, and forces a decision: slow down, refuse, or discard.\nI derive the size from time: processing rate multiplied by the longest acceptable waiting time. With 50 per second and 2 seconds, that is 100 places. A queue is there to even out short peaks. If it is full all the time, capacity is missing, and a larger one only lengthens the waiting time. I monitor the fill level as a metric.'],
  ['t', 'Compare `ArrayBlockingQueue`, `LinkedBlockingQueue` and `SynchronousQueue`.', 'ArrayBlockingQueue has a fixed capacity that must be given, stores in a ring array, uses one lock for both sides, and creates no objects during operation. It can be created fair. LinkedBlockingQueue uses nodes and two locks, one for inserting and one for taking out, so there is often a higher throughput with many threads; its capacity is optional and otherwise practically infinite, which is dangerous.\nSynchronousQueue has no capacity: each put waits for a take and vice versa. It is a meeting point, not a buffer. It is suited if a task should be passed only to a thread that is really free, as in the cached thread pool, where a failing offer triggers the creation of a new thread. My default is ArrayBlockingQueue.'],
  ['t', 'How do you stop consumer threads in an orderly way?', 'With a poison pill: after all producers have finished, one special object per consumer is put in the queue. As it works first in, first out, all the real elements are processed before; the consumer recognises the pill by identity and leaves its loop. With a PriorityBlockingQueue the pill must sort last. With several producers someone has to know when the last has finished, for example by join or a latch.\nAlternatively one interrupts the threads. take then throws an InterruptedException, the loop ends at once, and the rest in the queue remains; one can fetch it with drainTo and save it. The exception must not be swallowed. An ExecutorService combines both: shutdown lets the queue be worked off, shutdownNow interrupts and returns the tasks that remain.'],
  ['t', 'What do the four groups of methods in `BlockingQueue` express about the design?', 'add and remove throw an exception if the queue is full or empty. That fits if this must never happen, so that it counts as a programming error. offer and poll return false or null at once; the caller decides for itself, for example to answer with 503 or to do something else. put and take wait without limit: the producer is deliberately slowed down, the consumer sleeps until there is something to do.\nThe variants with a time limit are often the best for services: a short wait evens out peaks, but a request does not hang for ever. In every case the result must be evaluated. An ignored false from offer means a lost element, and an ignored null from poll leads to a NullPointerException.'],
  ['t', 'What is `DelayQueue`, and when would you prefer something else?', 'DelayQueue holds elements that implement Delayed. take returns only an element whose delay has expired, the longest due first, and otherwise waits for exactly the time until the next is due. This can be used for expiring sessions, delayed retries or the cancelling of unpaid orders. The time should be based on System.nanoTime, and compareTo must match getDelay. The queue is unbounded.\nIf the point is simply to execute code after some time, ScheduledExecutorService is easier, since it brings threads and error handling along. If the jobs must survive a restart or are shared by several servers, I need a persistent solution: a table with a due time and SKIP LOCKED, a broker with delayed messages, or a job library such as Quartz or JobRunr.'],
  ['t', 'How can you keep the order per customer and yet process in parallel?', 'With one queue and several consumers the elements are taken out in order, but they run in parallel, and a fast later one can overtake a slow earlier one. If the events of one customer must not overtake each other, I partition: n queues, each with exactly one consumer thread. The index results from the hash of the customer number modulo n, with Math.floorMod because of negative values.\nThus all events of a customer go to the same thread, in order, and different customers run in parallel. The drawback is that a single very active customer, or a slow element, holds up all others in its partition. It is the same model as the partitions of Kafka. Alternatively one keeps a queue per key and passes it to a pool only when nobody is working on it.'],
  ['t', 'What is `drainTo` good for? Describe a consumer with batches.', 'drainTo moves several elements at once into another collection, with only one acquisition of the lock, and without waiting. This reduces the synchronization and, above all, allows batch operations such as one JDBC batch insert, which is many times faster than single statements.\nThe consumer first waits with take, or poll with a time limit, for the first element, so that it does not run idle. Then it calls drainTo(batch, max - 1) and processes the list. With low load the batches contain one element, and the delay is minimal; under load they grow by themselves up to the maximum. If the batch fails, I have to decide whether it is tried again as a whole or split up. At shutdown the remaining elements have to be processed, and the batch must not be shared between threads.'],
  ['t', 'How does the choice of the queue influence a thread pool?', 'ThreadPoolExecutor first starts threads up to the core size, then puts tasks in the queue, and only if the queue refuses does it create further threads up to the maximum. With an unbounded LinkedBlockingQueue, as in newFixedThreadPool, the queue never refuses; so the maximum size has no effect, and under overload tasks pile up in memory. With a SynchronousQueue, as in newCachedThreadPool, offer fails if no thread is free, hence a new thread is created at once, potentially without limit.\nWith a bounded queue, for instance ArrayBlockingQueue(200), there is an upper limit for both, and then the rejection policy takes effect: exception, execution in the caller, or discarding. For production I choose this variant, so that the behaviour under overload is defined and measurable.'],
  ['t', 'When is an in-memory queue no longer sufficient?', 'When the elements must survive a crash or a deployment, as a BlockingQueue lives only as long as the process. When producers and consumers run in different processes or on several machines. When several independent receivers each need all the messages, or when one wants to read older ones again. And when the amount of buffered data does not fit into memory.\nThen one uses a broker, such as RabbitMQ or Kafka, or a table in the existing database according to the outbox pattern. That costs operation, network time and more complex error handling: at-least-once delivery requires idempotent consumers. So I begin with the queue in memory where a loss is acceptable, for example for metrics, and switch as soon as a lost element would be a business problem.'],
  ['c', 'Pipeline with an end', 'Write `class Pipe` with `static <A, B> java.util.List<B> run(java.util.List<A> in, java.util.function.Function<A, B> f, int workers, int capacity) throws InterruptedException`: the caller feeds a bounded queue, `workers` threads apply `f`, and the result has the order of the **input**. An exception from `f` for an element gives `null` at this place and must not stop anything. All threads have ended on return.', `import java.util.*;
import java.util.function.*;
class Pipe {
    static <A, B> List<B> run(List<A> in, Function<A, B> f, int workers, int capacity) throws InterruptedException {
        List<B> out = new ArrayList<>();
        for (A a : in) out.add(f.apply(a));
        return out;
    }
}`,
  `List<Integer> in = new ArrayList<>(); for (int i = 0; i < 2000; i++) in.add(i);
List<Integer> want = new ArrayList<>(); for (int i = 0; i < 2000; i++) want.add(i * 2);
int before = Thread.activeCount();
checkEq(want, Pipe.run(in, x -> x * 2, 4, 5), "order of the input");
checkEq(before, Thread.activeCount(), "all threads have ended");
checkEq(Arrays.asList(10, null, 3), Pipe.run(List.of(1, 0, 3), x -> 10 / x, 2, 1), "an exception gives null");
checkEq(List.of(), Pipe.run(List.<Integer>of(), x -> x, 3, 2), "empty input");
var meet = new java.util.concurrent.CyclicBarrier(3);
checkEq(List.of("ok", "ok", "ok"), Pipe.run(List.of(1, 2, 3), x -> { try { meet.await(3, java.util.concurrent.TimeUnit.SECONDS); return "ok"; } catch (Exception e) { return "alone"; } }, 3, 1), "workers run in parallel");
check(!Pipe.run(List.of(1), x -> Thread.currentThread().getName(), 1, 1).get(0).equals(Thread.currentThread().getName()), "not in the calling thread");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Pipe {
    static <A, B> List<B> run(List<A> in, Function<A, B> f, int workers, int capacity) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(capacity);   // indices keep the order
        Object[] out = new Object[in.size()];
        Thread[] ts = new Thread[workers];
        for (int w = 0; w < workers; w++) {
            ts[w] = new Thread(() -> {
                try {
                    for (int i; (i = queue.take()) >= 0; ) {
                        try { out[i] = f.apply(in.get(i)); } catch (RuntimeException e) { out[i] = null; }
                    }
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
            ts[w].start();
        }
        for (int i = 0; i < in.size(); i++) queue.put(i);
        for (int w = 0; w < workers; w++) queue.put(-1);                     // one pill per worker
        for (Thread t : ts) t.join();                                        // makes out[] visible
        @SuppressWarnings("unchecked") List<B> result = (List<B>) Arrays.asList(out);
        return new ArrayList<>(result);
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Batch consumer', 'Write `class Batcher<T>` with the constructor `Batcher(int capacity, int maxBatch, java.util.function.Consumer<java.util.List<T>> sink)`, `boolean submit(T x)` (`false` if the queue is full or the batcher is closed, never waits) and `void close() throws InterruptedException` (everything submitted is delivered, then the thread ends). One background thread passes batches of 1 to `maxBatch` elements, in order.', `import java.util.*;
import java.util.function.*;
class Batcher<T> {
    private final Consumer<List<T>> sink;
    Batcher(int capacity, int maxBatch, Consumer<List<T>> sink) { this.sink = sink; }
    boolean submit(T x) { sink.accept(List.of(x)); return true; }
    void close() throws InterruptedException { }
}`,
  `List<List<Integer>> got = Collections.synchronizedList(new ArrayList<>()); var gate = new java.util.concurrent.Semaphore(0); var started = new java.util.concurrent.CountDownLatch(1);
Batcher<Integer> b = new Batcher<>(5, 3, l -> { started.countDown(); gate.acquireUninterruptibly(); got.add(new ArrayList<>(l)); });
check(b.submit(0), "first"); check(started.await(3, java.util.concurrent.TimeUnit.SECONDS), "delivered in the background");
for (int i = 1; i <= 5; i++) check(b.submit(i), "room for five");
check(!b.submit(99), "full: refused, not waiting");
gate.release(1000); b.close();
List<Integer> flat = new ArrayList<>(); for (var l : got) { check(l.size() >= 1 && l.size() <= 3, "batch size 1 to 3"); flat.addAll(l); }
checkEq(List.of(0, 1, 2, 3, 4, 5), flat, "all in order, rest delivered at close"); checkEq(3, got.size(), "batches were formed: 1, 3, 2");
check(!b.submit(7), "closed"); b.close();
List<String> one = Collections.synchronizedList(new ArrayList<>()); Batcher<String> c = new Batcher<>(10, 4, one::addAll); c.close(); checkEq(0, one.size(), "nothing submitted");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Batcher<T> {
    private final BlockingQueue<T> queue;
    private final Thread worker;
    private boolean closed;                                  // guarded by this
    private volatile boolean stopping;
    Batcher(int capacity, int maxBatch, Consumer<List<T>> sink) {
        queue = new ArrayBlockingQueue<>(capacity);
        worker = new Thread(() -> {
            while (true) {
                List<T> batch = new ArrayList<>();
                try {
                    T first = stopping ? queue.poll() : queue.take();
                    if (first == null) return;               // stopping and empty
                    batch.add(first);
                } catch (InterruptedException e) { continue; }   // close() woke us: look at stopping again
                queue.drainTo(batch, maxBatch - 1);
                sink.accept(batch);
            }
        }, "batcher");
        worker.start();
    }
    synchronized boolean submit(T x) { return !closed && queue.offer(x); }
    void close() throws InterruptedException {
        synchronized (this) { closed = true; }               // nothing new after this point
        stopping = true;
        worker.interrupt();
        worker.join();
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Priority with order of arrival', 'Write `class Jobs` with `void add(String name, int priority)` (a smaller number is more urgent), `String next() throws InterruptedException` (waits; with equal priority the one added **first** comes first) and `String nextNow()` (null if empty). Use a `PriorityBlockingQueue`.', `import java.util.concurrent.*;
class Jobs {
    private final BlockingQueue<String> q = new LinkedBlockingQueue<>();
    void add(String name, int priority) { q.add(name); }
    String next() throws InterruptedException { return q.take(); }
    String nextNow() { return q.poll(); }
}`,
  `Jobs j = new Jobs();
checkEq(null, j.nextNow(), "empty");
for (int i = 0; i < 50; i++) j.add("n" + i, 5);
j.add("urgent", 1); j.add("low", 9); j.add("urgent2", 1);
checkEq("urgent", j.next(), "most urgent first"); checkEq("urgent2", j.next(), "equal priority: first come first");
StringBuilder bad = new StringBuilder(); for (int i = 0; i < 50; i++) { String s = j.next(); if (!s.equals("n" + i)) bad.append(s).append(' '); }
checkEq("", bad.toString(), "50 with equal priority in order"); checkEq("low", j.nextNow(), "last"); checkEq(null, j.nextNow(), "empty again");
String[] r = new String[1]; Thread t = new Thread(() -> { try { r[0] = j.next(); } catch (InterruptedException e) { } }); t.setDaemon(true); t.start();
Thread.sleep(50); j.add("late", 3); t.join(3000); checkEq("late", r[0], "next waits");
Jobs k = new Jobs(); k.add("min", Integer.MIN_VALUE); k.add("max", Integer.MAX_VALUE); checkEq("min", k.next(), "no overflow when comparing");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Jobs {
    private record Job(String name, int priority, long seq) { }
    private final AtomicLong seq = new AtomicLong();
    private final BlockingQueue<Job> q = new PriorityBlockingQueue<>(11,
        Comparator.comparingInt(Job::priority).thenComparingLong(Job::seq));
    void add(String name, int priority) { q.add(new Job(name, priority, seq.getAndIncrement())); }
    String next() throws InterruptedException { return q.take().name(); }
    String nextNow() { Job j = q.poll(); return j == null ? null : j.name(); }
}`, { local: 'the tests use a waiting thread' }],
],
};
