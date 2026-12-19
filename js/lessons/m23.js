import { lesson } from '../mk.js';
export default {
'locks': lesson({
  min: 24,
  learn: ['Use `ReentrantLock` with the one correct try/finally pattern', 'Say what it can do that `synchronized` cannot', 'Choose between `lock`, `tryLock`, timed `tryLock` and `lockInterruptibly`', 'Explain fairness and its price', 'Write a bounded buffer with two `Condition`s', 'Describe how AbstractQueuedSynchronizer works'],
  met: ['Method', 'Waits', 'On failure'],
  boxes: [['owner', 'Owner', 'user', 'holds the lock'], ['lock', 'ReentrantLock', 'lock', 'state + owner'], ['queue', 'Wait queue', 'layers', 'parked threads'], ['cond', 'Condition', 'clock', 'await / signal']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LOCK STATE', c: ['state = 0: free', 'state = 1: held', 'state = 2: held twice by the same thread', 'queue: T2 → T3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A `synchronized` block cannot give up. What if you need that?',
      p: ['A payment service transfers money between two accounts and needs two locks. Now and then two transfers block each other for ever. With `synchronized` there is no way back: whoever waits for a monitor waits until it is free, cannot be interrupted and cannot say “I try for 200 ms, then I report busy”. The thread is lost until the restart.',
        '`ReentrantLock` from `java.util.concurrent.locks` offers the same protection as an ordinary object with methods: try to get it, wait with a limit, wait so that `interrupt()` helps, several waiting conditions, a fair order. The price is that **you** must release it. This lesson shows when the exchange is worthwhile, and the pattern that must never be varied.'],
      c: ['key', 'Same mutual exclusion and visibility as synchronized, plus: give up, time limit, interruption, conditions, fairness.'], on: ['lock'], bad: ['queue'], note: 'if (lock.tryLock(200, MILLISECONDS)) try { … } finally { lock.unlock(); }', m: ['tryLock', 'limited', 'false'] },
    { tag: 'CONCEPT', n: 'The pattern', h: 'lock, try, finally unlock: always, and in this order',
      p: ['`lock.lock(); try { … } finally { lock.unlock(); }`. The `synchronized` block releases by itself at the closing brace, even after an exception. Here nobody does that for you. A single forgotten `unlock` in an early `return` or after an exception, and the lock is held for ever; all other threads wait, and the thread that caused it may have ended long ago.',
        'Why does `lock()` stand **before** `try`, not in it? If `lock()` itself fails, for instance as `lockInterruptibly()` throws, `finally` would call `unlock()` on a lock that you do not hold, and an `IllegalMonitorStateException` would cover the real error. And nothing should stand between `lock()` and `try` that could throw.'],
      c: ['key', 'lock() directly in front of try, unlock() as the first line in finally. No exceptions to this rule.'], on: ['owner', 'lock'], f: [['owner', 'lock', 'good', 'lock / unlock']], o: { mem: { hl: [0, 1] } }, note: 'lock.lock();  try { balance -= x; } finally { lock.unlock(); }', m: ['lock', 'without limit', '-'] },
    { tag: 'CONCEPT', n: 'Reentrant', h: 'The owner may come in again, and must leave as often',
      p: ['If a thread already holds the lock, another `lock()` succeeds at once and increases a counter. `transfer()` may thus call `withdraw()`, which takes the same lock. Each `lock()` needs its `unlock()`; only at zero does the lock become free. `synchronized` is reentrant in the same way. Without reentrancy a thread would wait for itself.',
        'Only the **owner** may release. Another thread that calls `unlock()` gets an `IllegalMonitorStateException`. This differs from a `Semaphore`, whose permits may be returned by anyone. For checks and tests there are `isHeldByCurrentThread()` and `getHoldCount()`. An `assert lock.isHeldByCurrentThread();` in a private helper method documents a precondition in a way that can be checked.'],
      c: ['tip', 'assert lock.isHeldByCurrentThread() in helper methods beats the comment “caller must hold the lock”.'], on: ['owner', 'lock'], o: { mem: { hl: [2] } }, note: 'lock.getHoldCount()   // 2 inside of a nested call', m: ['lock', 'owner: never', 'unlock by others ✗'] },
    { tag: 'SOLUTION', n: 'tryLock', h: 'Try, and do something else if it does not work',
      p: ['`tryLock()` returns at once: `true` if you have the lock, otherwise `false`. `tryLock(200, TimeUnit.MILLISECONDS)` waits up to the limit. With it, a deadlock over two accounts is broken: take the first lock, try the second; if that fails, **release the first**, wait for a short random time, and start again. Nobody holds one lock while waiting without limit for another.',
        'Also useful: a cleaning job every minute that skips its turn if the previous one is still running, or a button that reports “being processed” instead of keeping the thread. The result must be checked. `lock.tryLock(); try { … } finally { lock.unlock(); }` without an `if` enters without protection and then fails on `unlock`.'],
      c: ['warn', 'Always test the result of tryLock. And after a failed second lock, release the first before you try again.'], on: ['owner', 'lock'], f: [['owner', 'lock', 'good', 'tryLock']], o: { mem: { c: ['take A', 'tryLock(B) → false', 'release A, wait a random moment, again'], hl: [1, 2] } }, note: 'if (!lock.tryLock()) return Busy;', m: ['tryLock()', 'no', 'false'],
      table: [['Method', 'Waits', 'Reacts to interrupt'], ['lock()', 'without limit', 'no (status is kept)'], ['tryLock()', 'never', '-'], ['tryLock(t, unit)', 'up to t', 'yes, InterruptedException'], ['lockInterruptibly()', 'without limit', 'yes, InterruptedException']] },
    { tag: 'CONCEPT', n: 'Interruptible', h: '`lockInterruptibly`: waiting that can be cancelled',
      p: ['A thread that waits for `synchronized` or in `lock()` ignores `interrupt()`; the status is set, but it goes on waiting. If somebody cancels a task or shuts down the pool, this thread does not react. `lockInterruptibly()` ends the waiting with an `InterruptedException`. The timed `tryLock` does so as well.',
        'Use it where the lock may be held for a long time, or where tasks are to be cancelled, for example with `future.cancel(true)` or `shutdownNow()`. For the usual lock around five lines in memory, `lock()` is fine: the waiting is so short that nobody wants to cancel it, and you save yourself the treatment of the exception.'],
      c: ['key', 'lock() cannot be interrupted, lockInterruptibly() can. Choose the second if the wait may be long.'], on: ['queue'], f: [['owner', 'queue', 'good', 'interrupt']], o: { mem: { c: ['lock():              interrupt is noted, the wait goes on', 'lockInterruptibly(): InterruptedException'], hl: [1] } }, note: 'lock.lockInterruptibly();  try { … } finally { lock.unlock(); }', m: ['lockInterruptibly', 'cancellable', 'exception'] },
    { tag: 'TRADE-OFF', n: 'Fairness', h: 'Fair means first come, first served, and slow',
      p: ['`new ReentrantLock(true)` gives the lock to the thread that has waited longest. The default is **unfair**: if the lock becomes free and a running thread asks at just this moment, it gets it, though others have been waiting in the queue. This is called **barging**. It is deliberate: waking a sleeping thread takes several microseconds, in which the running one could have finished long ago.',
        'Fair locks can therefore have ten to a hundred times less throughput under heavy contention. Starvation is rarely a problem in practice with the default, as the locks are held only briefly. Choose fairness only if waiting times must be even, and measure. Note as well that the untimed `tryLock()` ignores the order even with a fair lock.'],
      c: ['warn', 'Fairness costs throughput, since each handover must wake a sleeping thread. The default is unfair on purpose.'], on: ['queue', 'lock'], o: { mem: { c: ['unfair: a running thread may overtake the queue', 'fair: T2, then T3, then the newcomer', 'tryLock() barges even with a fair lock'], hl: [0, 1] } }, note: 'new ReentrantLock(true)   // measure before you use it', m: ['fair lock', 'in order', 'less throughput'] },
    { tag: 'CONCEPT', n: 'Condition', h: 'Several waiting rooms for one lock',
      p: ['With `synchronized`, each object has one single waiting set. In a bounded buffer, producers (“not full”) and consumers (“not empty”) wait in the same room, so you must call `notifyAll` and wake all. A `ReentrantLock` can have any number of **conditions**: `Condition notFull = lock.newCondition()`, and another `notEmpty`. `put` waits on `notFull` and signals `notEmpty`; `take` the reverse.',
        'The rules are known from `wait` and `notify`. `await()` requires the lock, releases it while waiting, and gets it back before it returns. It belongs in a **`while`** loop, because of spurious wake-ups and because someone else may have been faster. `signal()` wakes one, `signalAll()` all. Caution: `Condition` also has the inherited `wait()` and `notify()`; whoever mistypes gets an `IllegalMonitorStateException`.'],
      c: ['key', 'await in a while loop, signal after the change, both with the lock held. One condition per reason to wait.'], on: ['cond', 'lock'], f: [['lock', 'cond', 'good', 'await releases'], ['cond', 'lock', 'good', 'signal']], o: { mem: { c: ['notFull:  producers wait here', 'notEmpty: consumers wait here', 'put(): … notEmpty.signal()', 'take(): … notFull.signal()'], hl: [0, 1] } }, note: 'while (count == items.length) notFull.await();', m: ['await / signal', 'for a condition', 'spurious wake-up'] },
    { tag: 'CASE', n: 'Bounded buffer', h: 'This is what `ArrayBlockingQueue` looks like inside',
      p: ['The demo contains the classic: an array as a ring, one lock, two conditions. `put` takes the lock, waits while the buffer is full, stores, signals `notEmpty`. `take` mirrors this. The source of `ArrayBlockingQueue` in the JDK reads nearly the same. With `signal()` instead of `signalAll()`, exactly one waiting thread is woken, and surely one that can do something with the news.',
        'When is `signal()` allowed? If all threads waiting on this condition wait for the **same** thing, and one change lets exactly one go on. Otherwise use `signalAll()`. In doubt, take `signalAll()`: it wakes too many, which costs time; a `signal()` that wakes the wrong one costs you the program.'],
      c: ['tip', 'signal() only if every waiting thread could use the change and one suffices; otherwise signalAll().'], on: ['owner', 'cond', 'lock', 'queue'], o: { mem: { c: ['put: lock → while full await → store → notEmpty.signal', 'take: lock → while empty await → remove → notFull.signal'], hl: [0, 1] } }, note: 'for real work: new ArrayBlockingQueue<>(100)', m: ['put / take', 'while full / empty', '-'], hub: [['sys', 'producer-consumer']] },
    { tag: 'THEORY', n: 'AQS', h: 'One number and one queue: AbstractQueuedSynchronizer',
      p: ['`ReentrantLock`, `Semaphore`, `CountDownLatch` and `ReentrantReadWriteLock` share one foundation: `AbstractQueuedSynchronizer`, **AQS**. It has an `int state`, changed by CAS, and a linked queue of waiting threads. For the lock, `state` means: 0 free, n held n times. For a semaphore it is the number of permits, for a latch the remaining count.',
        '`lock()` first tries CAS(0, 1). If this succeeds, it is done after some 20 ns, without the operating system. If not, the thread enters itself in the queue and calls `LockSupport.park()`, which puts it to sleep. `unlock()` decreases `state`, and at 0 wakes the first of the queue with `unpark`. It again tries its CAS, and may lose against a newcomer if the lock is unfair.'],
      c: ['key', 'AQS = int state + CAS + queue of parked threads. A free lock costs one CAS, a busy one costs park and unpark.'], on: ['lock', 'queue'], f: [['lock', 'queue', 'good', 'unpark first']], o: { mem: { c: ['CAS(0 → 1) ok → owner', 'fails → enqueue → park()', 'unlock: state 0 → unpark(first)', 'first: CAS again'], hl: [0, 1, 2] } }, note: 'state: lock = holds · semaphore = permits · latch = count', m: ['lock', 'parked: WAITING', '~20 ns free, µs busy'] },
    { tag: 'PROBLEM', n: 'Typical errors', h: 'Four mistakes that reviews find again and again',
      p: ['(1) `unlock()` not in `finally`: the first exception locks everybody out. (2) A lock that is replaced: `lock = new ReentrantLock()` in a method, or a lock as a local variable. Nobody shares it; declare it `private final`. (3) `synchronized (lock)` with a `ReentrantLock` object: it compiles, but uses the **monitor** of the object, not the lock. Both “protections” know nothing of each other.',
        '(4) Foreign code under the lock: an HTTP call, a listener, a logger that writes to a slow disk. The call takes 300 ms, and for that time the whole application is single-threaded at this place. Collect what is necessary under the lock, release it, then call. A deadlock by callbacks that want a further lock is avoided at the same time.'],
      c: ['warn', 'private final, finally, no synchronized on the Lock object, no I/O and no callbacks under the lock.'], bad: ['owner', 'lock'], on: ['queue'], o: { mem: { c: ['1 unlock missing in finally', '2 new lock per call', '3 synchronized (reentrantLock)', '4 HTTP call while holding the lock'], hl: [0, 1, 2, 3] } }, note: 'List<Listener> copy; lock → copy = List.copyOf(listeners) → unlock → copy.forEach(…)', m: ['-', 'all others', 'standstill'] },
    { tag: 'VERSION', n: 'With virtual threads', h: 'Java 21 to 24: why projects replaced `synchronized` by locks',
      p: ['A virtual thread leaves its carrier thread when it blocks. In Java 21 to 23 it could not do so within a `synchronized` block: it was **pinned** and occupied a carrier. Libraries such as JDBC drivers therefore changed over to `ReentrantLock`, with which a virtual thread parks normally. Since **Java 24** (JEP 491) `synchronized` no longer pins.',
        'So if you run on 21, use `ReentrantLock` around blocking operations that are executed often by virtual threads. From 24 or 25 on there is no longer any reason for it, and you choose by functions alone. Interviewers like to ask this, since many articles on the net still describe the state of 21.'],
      c: ['tip', 'Java 21–23: ReentrantLock around blocking I/O in virtual threads. Since 24 synchronized is equally good there.'], v: 'Java 24', on: ['lock', 'owner'], o: { mem: { c: ['21–23: synchronized + blocking → carrier pinned', '21–23: ReentrantLock → carrier free', '24+: both → carrier free (JEP 491)'], hl: [2] } }, note: 'next module but one: pinning in detail', m: ['-', '-', '-'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: '`synchronized` or `ReentrantLock`?',
      p: ['`synchronized` is shorter, cannot forget to release, is optimised by the JVM, and appears in every thread dump with its owner. `ReentrantLock` can do more. The recommendation of the Javadoc and of most experts: use `synchronized` as long as you do **not** need one of the extras, namely a time limit, trying, interruption, several conditions, fairness, or locking and unlocking in different methods.',
        'In terms of speed, the two are practically equal today. Tales of “ReentrantLock is much faster” come from Java 5. And before either, ask if a ready-made class will do: `ConcurrentHashMap`, `AtomicLong`, `BlockingQueue`. The best lock is the one that you do not write.'],
      c: ['key', 'Ready-made class → synchronized → ReentrantLock, if you need its extras.'], on: ['lock'], o: { mem: { c: ['release forgotten?   synchronized: impossible', 'give up / limit?     ReentrantLock', 'several conditions?  ReentrantLock'], hl: [1, 2] } }, note: '“Why not synchronized?” needs an answer in the code review', m: ['-', '-', '-'],
      table: [['', 'synchronized', 'ReentrantLock'], ['Release', 'automatic', 'finally'], ['Try / time limit', 'no', 'yes'], ['Interruptible', 'no', 'yes'], ['Conditions', 'one', 'any number'], ['Fairness', 'no', 'optional'], ['Across methods', 'no', 'yes'], ['Thread state when waiting', 'BLOCKED', 'WAITING']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What comes after “What is the difference to synchronized?”',
      p: ['“In which state is the waiting thread?” `WAITING` (parked), not `BLOCKED`. “What if an exception is thrown between `lock` and `unlock`?” With `finally`, nothing; without it, the lock stays held. “Is a fair lock a guarantee against deadlock?” No; it orders the queue of one lock, the order of several locks is your affair.',
        '“How do you find out who holds the lock?” `jstack -l` or `jcmd <pid> Thread.print -l` list “Locked ownable synchronizers” for each thread, and recognise deadlocks of `ReentrantLock`s as well. “Why `while` with `await`?” Because between signal and return another thread may have taken the element, and since spurious wake-ups are allowed.'],
      c: ['key', 'Waiting for a ReentrantLock: WAITING. Waiting for synchronized: BLOCKED. A small detail that shows practice.'], on: ['queue', 'owner'], o: { mem: { c: ['state WAITING (parking)', 'jstack -l → Locked ownable synchronizers', 'fair ≠ free of deadlocks'], hl: [0, 1] } }, note: 'jcmd <pid> Thread.print -l', m: ['-', 'WAITING', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Locks in one table',
      p: ['`ReentrantLock` is `synchronized` as an object: the same exclusion and visibility, with more ways to wait, and with the duty to release in `finally`. Conditions separate the reasons for waiting. Everything is built on one number, CAS and a queue.',
        'What remains is a waste: many readers who change nothing exclude one another. The next lesson shows read-write locks and the `StampedLock`, which lets readers pass without any lock at all.'],
      c: ['key', 'lock(); try { … } finally { unlock(); }'], on: ['owner', 'lock', 'queue', 'cond'], note: 'private final Lock lock = new ReentrantLock();', m: ['4 ways', 'as you wish', '-'],
      table: [['Need', 'Use'], ['Simple exclusion', 'synchronized'], ['Give up at once / after t', 'tryLock() / tryLock(t, unit)'], ['Cancellable waiting', 'lockInterruptibly()'], ['Two reasons to wait', 'two Conditions'], ['Even waiting times', 'new ReentrantLock(true), measured'], ['Check a precondition', 'isHeldByCurrentThread()'], ['Deadlock over two locks', 'fixed order, or tryLock with release'], ['Bounded buffer', 'ArrayBlockingQueue']] },
  ],
  code: { title: 'JAVA', name: 'Locks.java', noviz: true, local: 'it needs real threads and time limits', src: `import java.util.concurrent.*;
import java.util.concurrent.locks.*;

public class Main {
    static class Account {
        final String name;
        private final ReentrantLock lock = new ReentrantLock();
        private long cents;
        Account(String name, long cents) { this.name = name; this.cents = cents; }
    }

    // two locks without deadlock: try, give back, try again
    static boolean transfer(Account from, Account to, long cents, long maxMillis) throws InterruptedException {
        long end = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(maxMillis);
        do {
            if (from.lock.tryLock()) {
                try {
                    if (to.lock.tryLock()) {
                        try {
                            if (from.cents < cents) return false;
                            from.cents -= cents;
                            to.cents += cents;
                            return true;
                        } finally { to.lock.unlock(); }
                    }
                } finally { from.lock.unlock(); }             // released before the next attempt
            }
            TimeUnit.MICROSECONDS.sleep(ThreadLocalRandom.current().nextInt(50));
        } while (System.nanoTime() < end);
        return false;
    }

    public static void main(String[] args) throws Exception {
        Account a = new Account("ana", 100_000), b = new Account("ben", 100_000);
        Thread t1 = new Thread(() -> { try { for (int i = 0; i < 200; i++) transfer(a, b, 10, 5000); } catch (InterruptedException e) { } });
        Thread t2 = new Thread(() -> { try { for (int i = 0; i < 200; i++) transfer(b, a, 30, 5000); } catch (InterruptedException e) { } });
        t1.start(); t2.start();                               // opposite order: synchronized could deadlock here
        t1.join(); t2.join();
        System.out.println(a.name + " " + a.cents + ", " + b.name + " " + b.cents);

        ReentrantLock lock = new ReentrantLock();
        lock.lock();
        try {
            lock.lock();                                      // reentrant
            try { System.out.println("hold count " + lock.getHoldCount()); } finally { lock.unlock(); }

            Thread other = new Thread(() -> {
                System.out.println("other, tryLock: " + lock.tryLock());
                try { System.out.println("other, 50 ms: " + lock.tryLock(50, TimeUnit.MILLISECONDS)); } catch (InterruptedException e) { }
                try { lock.lockInterruptibly(); } catch (InterruptedException e) { System.out.println("other: waiting was cancelled"); }
            });
            other.start();
            while (!(lock.hasQueuedThread(other) && other.getState() == Thread.State.WAITING)) Thread.sleep(1);
            System.out.println("state of other: " + other.getState());
            other.interrupt();
            other.join();
        } finally { lock.unlock(); }

        try { lock.unlock(); } catch (IllegalMonitorStateException e) { System.out.println("unlock without lock: " + e.getClass().getSimpleName()); }
    }
}`, out: `ana 104000, ben 96000
hold count 2
other, tryLock: false
other, 50 ms: false
state of other: WAITING
other: waiting was cancelled
unlock without lock: IllegalMonitorStateException` },
  codes: [
    { title: 'JAVA', name: 'BoundedBuffer.java', noviz: true, local: 'it needs real threads', src: `import java.util.concurrent.locks.*;

public class Main {
    static class Buffer<T> {
        private final Object[] items;
        private int head, tail, count;
        private final Lock lock = new ReentrantLock();
        private final Condition notFull = lock.newCondition();
        private final Condition notEmpty = lock.newCondition();
        Buffer(int capacity) { items = new Object[capacity]; }

        void put(T item) throws InterruptedException {
            lock.lockInterruptibly();
            try {
                while (count == items.length) notFull.await();      // releases the lock while waiting
                items[tail] = item;
                tail = (tail + 1) % items.length;
                count++;
                notEmpty.signal();                                  // one new element: one consumer is enough
            } finally { lock.unlock(); }
        }

        @SuppressWarnings("unchecked")
        T take() throws InterruptedException {
            lock.lockInterruptibly();
            try {
                while (count == 0) notEmpty.await();
                T item = (T) items[head];
                items[head] = null;                                 // do not keep it alive
                head = (head + 1) % items.length;
                count--;
                notFull.signal();
                return item;
            } finally { lock.unlock(); }
        }
    }

    public static void main(String[] args) throws Exception {
        Buffer<Integer> buffer = new Buffer<>(3);
        long[] sums = new long[2];
        Thread[] producers = new Thread[2], consumers = new Thread[2];
        for (int p = 0; p < 2; p++) {
            int id = p;
            producers[p] = new Thread(() -> { try { for (int i = 1; i <= 5000; i++) buffer.put(i); } catch (InterruptedException e) { } });
            consumers[p] = new Thread(() -> {
                try { for (int i = 0; i < 5000; i++) sums[id] += buffer.take(); } catch (InterruptedException e) { }
            });
        }
        for (Thread t : producers) t.start();
        for (Thread t : consumers) t.start();
        for (Thread t : producers) t.join();
        for (Thread t : consumers) t.join();
        System.out.println("sum " + (sums[0] + sums[1]) + ", expected " + 2 * (5000L * 5001 / 2));
    }
}`, out: `sum 25005000, expected 25005000` },
  ],
  quiz: [
    ['Where does `lock.lock()` belong?', ['Inside the try block', 'Directly in front of the try block', 'In the finally block', 'It does not matter'], 1, 'If lock fails inside try, finally would release a lock that you do not hold.'],
    ['What can `ReentrantLock` do that `synchronized` cannot?', ['Guarantee visibility', 'Let the owner enter again', 'Give up waiting after a time limit', 'Release automatically'], 2, 'Reentrancy and visibility are common to both; only synchronized releases by itself.'],
    ['In which state is a thread that waits in `lock()`?', ['BLOCKED', 'RUNNABLE', 'TERMINATED', 'WAITING'], 3, 'It is parked by LockSupport.park. BLOCKED is reserved for monitors.'],
  ],
  cheat: ['`lock(); try { … } finally { unlock(); }`: nothing between lock and try.', 'tryLock: test the result. Timed tryLock and lockInterruptibly react to interrupt, lock() does not.', 'Reentrant: as many unlocks as locks, only by the owner.', 'Default is unfair (barging); fair costs throughput.', 'Conditions: await in while, one per reason to wait.', 'AQS: int state, CAS, queue of parked threads.', 'Waiting: WAITING for a Lock, BLOCKED for synchronized.', 'Never I/O or callbacks under a lock.'],
}),
'read-write-stamped': lesson({
  min: 23,
  learn: ['Use `ReentrantReadWriteLock` for data that is read often and changed rarely', 'Say why upgrading deadlocks and how downgrading works', 'Decide when a read-write lock is slower than a plain lock', 'Write the optimistic read of `StampedLock` without an error', 'Name the traps of `StampedLock`: not reentrant, no owner', 'Compare with immutable snapshots, often the better solution'],
  met: ['Mode', 'Together with', 'Cost'],
  boxes: [['readers', 'Readers', 'user', 'many at once'], ['lock', 'Read-write lock', 'lock', 'two modes'], ['writer', 'Writer', 'gear', 'alone'], ['data', 'Shared data', 'db', 'e.g. price list']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO MAY ENTER TOGETHER', c: ['read + read: yes', 'read + write: no', 'write + write: no'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A hundred threads only read. Why do they wait for one another?',
      p: ['A price list with 50,000 entries is updated once per hour and read thousands of times per second. If each access takes a `synchronized` or `ReentrantLock`, the readers stand in line, although they disturb nobody: reading at the same time is harmless as long as no one writes. If a read takes 2 ms, because a report walks through the whole list, then at most 500 of them fit into a second.',
        'A **read-write lock** distinguishes the two cases. Any number of readers may enter at the same time, a writer only alone. `StampedLock` goes further and lets readers pass without locking anything, and check afterwards whether it was all right. Both solve a real problem, but more rarely than you would think; this lesson also says when you should leave them.'],
      c: ['key', 'Readers exclude only writers. Writers exclude everybody.'], on: ['readers', 'data'], dim: ['writer'], f: [['readers', 'data', 'good', '×100']], note: 'ReadWriteLock rw = new ReentrantReadWriteLock();', m: ['read', 'other readers', '-'] },
    { tag: 'CONCEPT', n: 'Two locks', h: 'One object, two linked locks',
      p: ['`ReentrantReadWriteLock` supplies `readLock()` and `writeLock()`, both ordinary `Lock`s with the usual pattern of `try` and `finally`. If the write lock is held, every `readLock().lock()` waits, and conversely a writer waits until the last reader has left. In the memory model, releasing the write lock happens-before every later acquiring of the read lock; so readers see complete changes.',
        'Best store the two in fields of their own: `private final Lock r = rw.readLock(), w = rw.writeLock();`. The code becomes short, and every method shows at first glance whether it only reads. The compiler does not check it, though. Whoever changes something under the read lock has a data race with the other readers, and no test points it out.'],
      c: ['warn', 'Under the read lock really only read. Even a “small” cache entry or counter is a write.'], on: ['readers', 'lock'], bad: ['writer'], f: [['readers', 'lock', 'good', 'shared'], ['writer', 'lock', 'bad', 'waits']], o: { mem: { hl: [0] } }, note: 'r.lock();  try { return prices.get(sku); } finally { r.unlock(); }', m: ['read / write', 'see table', '-'],
      table: [['held \\ wanted', 'read', 'write'], ['nothing', 'yes', 'yes'], ['read, other thread', 'yes (mostly)', 'waits'], ['write, other thread', 'waits', 'waits'], ['read, same thread', 'yes', 'never succeeds!'], ['write, same thread', 'yes', 'yes']] },
    { tag: 'PROBLEM', n: 'No upgrade', h: 'From reading to writing: a thread blocks itself',
      p: ['Natural idea: take the read lock, look whether the value is there, and if not, take the write lock in addition. `writeLock().lock()` then waits until **all** readers are out, and you yourself are one of them. The thread waits for itself, for ever. It even happens with a single thread, so at least a test finds it. With `StampedLock` there is an attempt, `tryConvertToWriteLock`.',
        'The right way: release the read lock, take the write lock, and then **check again**. Between releasing and taking, another thread may have filled the gap. This is the double check from the lazy initialisation, in another dress. If you need this pattern for a cache, though, you are reinventing `ConcurrentHashMap.computeIfAbsent`.'],
      c: ['warn', 'Read lock → write lock without releasing = self-deadlock. Release, take the write lock, check once more.'], bad: ['readers', 'writer'], on: ['lock'], f: [['writer', 'readers', 'bad', 'waits for itself']], o: { mem: { c: ['T1: r.lock()', 'T1: w.lock()  → waits until all readers have left', 'T1 is a reader → waits for ever'], hl: [1, 2] } }, note: 'r.unlock(); w.lock(); try { if (map.get(k) == null) map.put(k, load(k)); } finally { w.unlock(); }', m: ['upgrade', '-', 'deadlock'] },
    { tag: 'CONCEPT', n: 'Downgrade', h: 'From writing to reading: that works',
      p: ['The reverse is allowed: whoever holds the write lock may also take the read lock, and then release the write lock. The thread goes on reading without a gap, sees exactly the state it has just written, and lets other readers in at the same time. The order is important: `w.lock(); … change …; r.lock(); w.unlock(); … read …; r.unlock();`.',
        'Why not simply release the write lock and read without protection? Another writer could strike at once, and you would read a state that is not yours. Downgrading is useful if the update is followed by a longer reading phase, for example computing a report from the new data. In most programs you do not need it: copy the result into local variables under the write lock and be done.'],
      c: ['key', 'Downgrade: take the read lock BEFORE releasing the write lock. Then no writer can slip in.'], on: ['writer', 'lock', 'readers'], f: [['writer', 'readers', 'good', 'read, then release write']], o: { mem: { c: ['w.lock() → change', 'r.lock()      (allowed: own write lock)', 'w.unlock()    → other readers may enter', 'read on → r.unlock()'], hl: [1, 2] } }, note: 'w.lock(); try { update(); r.lock(); } finally { w.unlock(); }  try { report(); } finally { r.unlock(); }', m: ['downgrade', 'readers', '-'] },
    { tag: 'THEORY', n: 'Inside', h: 'One `int` for both: 16 bits readers, 16 bits writer',
      p: ['Like all its relatives, the lock is based on AQS with **one** `int` as its state. The upper 16 bits count the read holds, the lower 16 the write holds; therefore each is limited to 65,535. Each reader that enters changes this number by CAS, and again when it leaves. Hence the surprise: readers do not wait, but they all fight for the **same cache line**.',
        'And who is next when a writer waits? If readers kept coming in, the writer would never get its turn. The default (unfair) therefore has a brake: if a writer is first in the queue, new readers queue up behind it. A single waiting writer thus stops the flow of readers until it has finished. So a long read also delays, through the waiting writer, all the new readers.'],
      c: ['key', 'Each read costs two atomic changes of one shared number. Readers do not block, but they do collide.'], on: ['lock'], bad: ['readers'], o: { mem: { c: ['state: [ readers: 16 bits | writers: 16 bits ]', 'read lock:  CAS +65536     read unlock: CAS -65536', 'writer waiting first → new readers queue up'], hl: [0, 1, 2] } }, note: 'rw.getReadLockCount()   ·   rw.getQueueLength()', m: ['read', 'readers', '2 CAS, shared line'] },
    { tag: 'TRADE-OFF', n: 'Does it pay?', h: 'For short reads the simple lock is often faster',
      p: ['If the protected section is a `map.get` of 30 ns, the administration of the read lock costs more than the work, and the CAS on the shared counter does not get faster with more cores. A `ReentrantLock` is then equally good or better, a `ConcurrentHashMap` by orders of magnitude. The read-write lock wins if **three** things come together: many more reads than writes, reads that take long (micro- to milliseconds), and really several cores at the same time.',
        'Candidates: walking through a large structure, evaluating a set of rules, reading a file-backed index. Not candidates: getters, counters, small maps. Before you build it in, look in the profiler whether there is any waiting for the present lock at all. If `jfr` shows no contention, there is nothing to win.'],
      c: ['warn', 'Short reads: ReadWriteLock is usually no gain. It needs long reads, few writes and measured contention.'], on: ['lock'], o: { mem: { c: ['read of 30 ns   → administration dominates', 'read of 1 ms    → real parallelism', 'writes > ~10 %  → readers constantly wait'], hl: [1] } }, note: 'jfr: jdk.JavaMonitorEnter · jdk.ThreadPark   // is there contention at all?', m: ['read', 'readers', 'gain only if long'] },
    { tag: 'CONCEPT', n: 'StampedLock', h: 'Three modes and a ticket instead of an owner',
      p: ['`StampedLock` (Java 8) knows writing, reading, and **optimistic reading**. Each method returns a `long`, the **stamp**, which you hand in again when unlocking: `long s = sl.writeLock(); try { … } finally { sl.unlockWrite(s); }`. A wrong stamp leads to an `IllegalMonitorStateException`. The stamp contains a version number that changes with every write.',
        'It does not implement `Lock`, and it has no owner. That makes it lean and fast, and takes away comfort: it is **not reentrant**. A thread that holds the write lock and calls a method that wants it as well blocks itself. There are no conditions either. So it belongs inside a small class whose methods do not call one another under the lock.'],
      c: ['warn', 'StampedLock is not reentrant: a nested writeLock() in the same thread waits for ever.'], v: 'Java 8', on: ['lock', 'writer'], o: { mem: { c: ['writeLock()          → stamp → unlockWrite(stamp)', 'readLock()           → stamp → unlockRead(stamp)', 'tryOptimisticRead()  → stamp → validate(stamp)'], hl: [2] } }, note: 'private final StampedLock sl = new StampedLock();', m: ['3 modes', 'see step', 'no reentrancy'] },
    { tag: 'SOLUTION', n: 'Optimistic read', h: 'Read first, then ask whether anyone interfered',
      p: ['`tryOptimisticRead()` takes no lock; it merely notes the version. Then you copy the fields you need into **local variables**. `validate(stamp)` asks: has anyone written since? If not, the copies fit together and you go on. If so, throw them away and read again, now with the real read lock. If there are hardly any writers, the second way almost never occurs.',
        'The gain: no write to shared memory. The cache line with the lock state stays in the “shared” state in all cores, and any number of readers scale almost perfectly. A failed attempt costs only the repetition. It is the same idea as CAS and as the version column in the database: assume that it goes well, and check.'],
      c: ['key', 'stamp → copy into locals → validate → only then use. If it fails: take the read lock and repeat.'], on: ['readers', 'data'], dim: ['lock'], f: [['readers', 'data', 'good', 'no lock']], o: { mem: { c: ['1  long s = sl.tryOptimisticRead();', '2  double cx = x, cy = y;', '3  if (!sl.validate(s)) → readLock, read again', '4  use cx, cy'], hl: [0, 1, 2] } }, note: 'return Math.hypot(cx, cy);   // only local copies, only after validate', m: ['optimistic', 'everyone', '~1 ns, no CAS'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'PROBLEM', n: 'Half-read state', h: 'What you may not do before `validate`',
      p: ['Between the stamp and `validate`, a writer may work at any moment. The values read may be a mixture that never existed. As long as you only copy them, that is harmless. But if you **use** them before checking, anything can happen: an index from the old state into an array of the new one throws an `ArrayIndexOutOfBoundsException`; walking through a `HashMap` that is just being rebuilt gives nonsense.',
        'So: copy only simple fields or references to immutable objects, call nothing, change nothing, and do not walk through collections. If `tryOptimisticRead()` returns 0, the write lock was held; `validate(0)` is always `false`, so the normal path catches this case without an extra check.'],
      c: ['warn', 'Before validate: only copy fields. No array access with values just read, no collections, no method calls.'], bad: ['readers', 'data'], on: ['writer'], f: [['writer', 'data', 'bad', 'in between']], o: { mem: { c: ['x from before the write, y from after it', 'use before validate → wrong result or exception', 'copy → validate → use'], hl: [0, 1] } }, note: 'int i = index; Object o = array[i];   // ✗ before validate(stamp)', m: ['optimistic', '-', 'mixture possible'] },
    { tag: 'CONCEPT', n: 'Converting', h: '`tryConvertToWriteLock`: the upgrade that does not hang',
      p: ['`long ws = sl.tryConvertToWriteLock(stamp)` tries to turn a stamp into a write stamp, without waiting. It succeeds if you are the only reader, or if an optimistic stamp is still valid and the lock is free. Otherwise it returns `0`, and you must release and take the write lock in the ordinary way, with a new check of the condition.',
        'A typical loop: read lock; `while (condition)`: try to convert; on success change and leave; otherwise `unlockRead`, `writeLock`, and once more round the loop. In `finally` there is a general `sl.unlock(stamp)`, which fits every mode. It is compact, and at the edge of what one may expect of colleagues; comment it or avoid it.'],
      c: ['tip', 'Conversion returns 0 on failure. Then: unlockRead, writeLock, test the condition again.'], on: ['lock', 'writer'], f: [['readers', 'writer', 'good', 'convert']], o: { mem: { c: ['ws = tryConvertToWriteLock(s)', 'ws != 0 → s = ws; write', 'ws == 0 → unlockRead(s); s = writeLock(); check again'], hl: [1, 2] } }, note: 'finally { sl.unlock(stamp); }   // fits read and write stamps', m: ['convert', '-', '0 = failed'] },
    { tag: 'CASE', n: 'Snapshot instead', h: 'The alternative: no lock for readers at all',
      p: ['Back to the price list. An update once per hour means: build a **new** map in peace, then `prices = Map.copyOf(fresh);` with a `volatile` field. Readers load the reference, and read for as long as they like, without a lock, without waiting, with a consistent state. A report that runs for two seconds delays nobody, and is not disturbed by an update.',
        'This solution is simpler than either lock, and faster. The limits: each change copies everything, so it is meant for small data or rare updates; and for a while two versions exist in memory. If single entries change frequently, `ConcurrentHashMap` is the answer. There remains a niche for the read-write lock: large structures, changed in place, with long reads.'],
      c: ['key', 'Read mostly, replaced as a whole: immutable object + volatile reference. Beats every read-write lock.'], on: ['readers', 'data', 'writer'], dim: ['lock'], f: [['writer', 'data', 'good', 'new version']], o: { mem: { c: ['volatile Map<String, Integer> prices', 'reader: var p = prices; p.get(…) …', 'writer: prices = Map.copyOf(fresh)'], hl: [0, 2] } }, note: 'single entries change → ConcurrentHashMap', m: ['snapshot', 'everyone', 'copy per update'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'From simple to special',
      p: ['Go from top to bottom, and stop at the first that fits: an immutable snapshot, a concurrent collection, a simple lock, a read-write lock, a `StampedLock`. The last two are tools for a problem that has been measured. `StampedLock` suits small, purely numerical states such as coordinates or statistics which are read extremely often; that is its example in the Javadoc for good reason.',
        'Two further drawbacks of `StampedLock`: waiting threads in `readLock()` and `writeLock()` react poorly to interruption (there are `…Interruptibly` variants), and after deserialisation it is always unlocked. With virtual threads all the locks mentioned work well: they park and free the carrier.'],
      c: ['tip', 'If a colleague asks “Why StampedLock?”, the answer should be a benchmark.'], on: ['lock'], o: { mem: { c: ['snapshot → concurrent collection → lock', '→ ReadWriteLock → StampedLock', 'stop at the first that fits'], hl: [0] } }, note: 'simple first', m: ['compare', '-', '-'],
      table: [['', 'ReentrantLock', 'ReadWriteLock', 'StampedLock'], ['Readers in parallel', 'no', 'yes', 'yes, even without lock'], ['Reentrant', 'yes', 'yes', 'no'], ['Conditions', 'yes', 'write lock only', 'no'], ['Upgrade', '-', 'deadlock', 'try, may fail'], ['Good for', 'nearly everything', 'long reads, few writes', 'tiny states, very many reads']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about it',
      p: ['“Can a reader take the write lock?” No, self-deadlock; release and check again. “Can a writer take the read lock?” Yes, downgrading. “Can the writer starve?” With the unfair version hardly, since new readers queue behind a waiting writer; with many threads whose holds overlap, fair mode helps. “Can you do without locks?” Snapshot or `ConcurrentHashMap`.',
        'A favourite exercise is “a thread-safe cache with a read-write lock”. Write it properly with double check, and then add: “In the project I would use `computeIfAbsent` or Caffeine.” That shows both: you understand the mechanism, and you know that you need not build it yourself.'],
      c: ['key', 'Upgrade no, downgrade yes. And always mention the simpler alternative.'], on: ['readers', 'writer', 'lock'], o: { mem: { c: ['read → write: ✗ deadlock', 'write → read: ✓ downgrade', 'optimistic → validate → fallback'], hl: [0, 1, 2] } }, note: 'cache: ConcurrentHashMap.computeIfAbsent(key, this::load)', m: ['-', '-', '-'], hub: [['sys', 'lld-lru-cache']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Read-write locks in one table',
      p: ['Read-write locks let readers in together and writers alone. They pay only for long reads, few writes and measured contention. `StampedLock` adds reading without a lock, at the price of care: copy, validate, then use, and never nested.',
        'So far threads have excluded one another. Often they should rather **coordinate**: wait until five tasks are ready, let at most ten in at a time, start together. The next lesson shows the synchronizers for this.'],
      c: ['key', 'Snapshot first, then a concurrent collection, and only then a read-write lock.'], on: ['readers', 'lock', 'writer', 'data'], note: 'r.lock() · w.lock() · tryOptimisticRead() · validate()', m: ['read / write / optimistic', '-', '-'],
      table: [['Situation', 'Solution'], ['Config or price list, replaced as a whole', 'volatile + immutable'], ['Map with changing entries', 'ConcurrentHashMap'], ['Long reads over a large structure', 'ReentrantReadWriteLock'], ['Two or three numbers, read extremely often', 'StampedLock, optimistic'], ['Read, then write if necessary', 'release, write lock, check again'], ['Write, then read on', 'downgrade'], ['Values before validate()', 'only copy, never use'], ['Nested calls', 'never with StampedLock']] },
  ],
  code: { title: 'JAVA', name: 'ReadWrite.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;
import java.util.function.*;

public class Main {
    static class Cache<K, V> {
        private final Map<K, V> map = new HashMap<>();
        private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
        private final Lock r = rw.readLock(), w = rw.writeLock();

        V get(K key, Function<K, V> load) {
            r.lock();
            try {
                V v = map.get(key);
                if (v != null) return v;
            } finally { r.unlock(); }              // release first: an upgrade would deadlock
            w.lock();
            try {
                V v = map.get(key);                // check again: somebody may have been faster
                if (v == null) map.put(key, v = load.apply(key));
                return v;
            } finally { w.unlock(); }
        }
    }

    public static void main(String[] args) throws Exception {
        // readers really are inside at the same time
        ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
        CountDownLatch inside = new CountDownLatch(3);
        Runnable reader = () -> {
            rw.readLock().lock();
            try { inside.countDown(); inside.await(); }           // works only if all three are inside together
            catch (InterruptedException e) { }
            finally { rw.readLock().unlock(); }
        };
        for (int i = 0; i < 3; i++) new Thread(reader).start();
        System.out.println("three readers together: " + inside.await(5, TimeUnit.SECONDS));
        while (rw.getReadLockCount() > 0) Thread.sleep(1);

        // upgrade is impossible, downgrade works
        rw.readLock().lock();
        System.out.println("read -> write: " + rw.writeLock().tryLock());
        rw.readLock().unlock();
        rw.writeLock().lock();
        rw.readLock().lock();
        rw.writeLock().unlock();
        System.out.println("write -> read: readers " + rw.getReadLockCount() + ", write locked " + rw.isWriteLocked());
        rw.readLock().unlock();

        Cache<String, Integer> cache = new Cache<>();
        AtomicInteger loads = new AtomicInteger();
        Thread[] ts = new Thread[8];
        for (int i = 0; i < 8; i++) {
            ts[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) cache.get("k" + k % 5, key -> { loads.incrementAndGet(); return key.length(); }); });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("loads for 5 keys and 8 threads: " + loads);
    }
}`, out: `three readers together: true
read -> write: false
write -> read: readers 1, write locked false
loads for 5 keys and 8 threads: 5` },
  codes: [
    { title: 'JAVA', name: 'Optimistic.java', noviz: true, local: 'it needs real parallelism', src: `import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Main {
    // invariant: y is always x * 2
    static class Point {
        private final StampedLock sl = new StampedLock();
        private long x, y;
        final AtomicLong fallbacks = new AtomicLong();

        void move(long v) {
            long s = sl.writeLock();
            try { x = v; y = v * 2; } finally { sl.unlockWrite(s); }
        }

        long[] read() {
            long s = sl.tryOptimisticRead();
            long cx = x, cy = y;                      // only copy
            if (!sl.validate(s)) {                    // somebody has written: take the real lock
                fallbacks.incrementAndGet();
                s = sl.readLock();
                try { cx = x; cy = y; } finally { sl.unlockRead(s); }
            }
            return new long[]{cx, cy};
        }

        boolean resetIfAbove(long limit) {            // read first, write only if necessary
            long s = sl.readLock();
            try {
                while (x > limit) {
                    long ws = sl.tryConvertToWriteLock(s);
                    if (ws != 0) { s = ws; x = 0; y = 0; return true; }
                    sl.unlockRead(s);
                    s = sl.writeLock();               // then check the condition again
                }
                return false;
            } finally { sl.unlock(s); }
        }
    }

    public static void main(String[] args) throws Exception {
        Point p = new Point();
        Thread writer = new Thread(() -> { for (long i = 1; !Thread.currentThread().isInterrupted(); i++) p.move(i); });
        writer.start();
        long broken = 0;
        long end = System.nanoTime() + 500_000_000L;
        while (System.nanoTime() < end) { long[] c = p.read(); if (c[1] != 2 * c[0]) broken++; }
        writer.interrupt();
        writer.join();
        System.out.println("inconsistent reads: " + broken);
        System.out.println("fallback was needed: " + (p.fallbacks.get() > 0));

        p.move(50);
        System.out.println("reset: " + p.resetIfAbove(10) + ", again: " + p.resetIfAbove(10) + ", x = " + p.read()[0]);

        StampedLock sl = new StampedLock();
        long s = sl.writeLock();
        System.out.println("not reentrant: second tryWriteLock = " + sl.tryWriteLock() + ", optimistic stamp while written = " + sl.tryOptimisticRead());
        sl.unlockWrite(s);
    }
}`, out: `inconsistent reads: 0
fallback was needed: true
reset: true, again: false, x = 0
not reentrant: second tryWriteLock = 0, optimistic stamp while written = 0` },
  ],
  quiz: [
    ['A thread holds the read lock and calls `writeLock().lock()` on the same `ReentrantReadWriteLock`. What happens?', ['It gets the write lock', 'It waits for ever', 'It throws IllegalMonitorStateException', 'The read lock is released automatically'], 1, 'The writer waits until all readers have left, and it is one of them.'],
    ['What must happen between `tryOptimisticRead()` and the use of the values?', ['`unlockRead(stamp)`', 'A `Thread.yield()`', '`validate(stamp)` on the copies', '`writeLock()`'], 2, 'Only validate proves that the copies belong together.'],
    ['A price list is replaced completely once per hour and read all the time. What is the simplest good solution?', ['An immutable map behind a volatile reference', 'A StampedLock', 'A fair ReadWriteLock', 'synchronized on every read'], 0, 'Readers need no lock, and always see one consistent version.'],
  ],
  cheat: ['Read lock: shared. Write lock: exclusive.', 'No upgrade: release, write lock, check again. Downgrade: read lock before releasing the write lock.', 'Each read lock costs two CAS on one shared number: no gain for short reads.', 'A waiting writer stops new readers.', 'StampedLock: stamp, copy, validate, use; otherwise readLock.', 'StampedLock is not reentrant and has no conditions.', 'Never use values before validate().', 'Often better: immutable snapshot + volatile, or ConcurrentHashMap.'],
}),
'synchronizers': lesson({
  min: 23,
  learn: ['Wait for several events with `CountDownLatch`', 'Let threads meet in rounds with `CyclicBarrier`', 'Limit simultaneous access with `Semaphore`', 'Use `Phaser` for a changing number of participants', 'Swap data with `Exchanger`', 'Choose the right one, and avoid the hanging that each of them can cause'],
  met: ['Tool', 'Waits for', 'Reusable'],
  boxes: [['workers', 'Threads', 'user', 'do the work'], ['sync', 'Synchronizer', 'shield', 'counts or permits'], ['waiter', 'Waiting thread', 'clock', 'await / acquire'], ['res', 'Resource', 'db', 'limited']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FOUR QUESTIONS', c: ['has it happened?  → latch', 'are all here?  → barrier', 'is there room?  → semaphore', 'next phase?  → phaser'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Start three services, then open the door. How do you wait?',
      p: ['At start-up, an application loads the configuration, warms the cache and connects to Kafka, each in its own thread. Only when **all three** are ready may it accept requests. `join()` does not fit: the Kafka thread goes on running. `sleep(5000)` is a bet. `wait` and `notifyAll` with a counter would work, and everybody who writes it makes one of the known mistakes.',
        'For such coordination `java.util.concurrent` has ready-made **synchronizers**. They protect no data, they control **when** threads go on. Five of them are worth knowing: `CountDownLatch`, `CyclicBarrier`, `Semaphore`, `Phaser` and `Exchanger`. In everyday work you will use the latch and the semaphore most, and the barrier in tests and simulations.'],
      c: ['key', 'Locks protect data. Synchronizers control the sequence: wait for events, meet, limit.'], on: ['workers', 'sync'], bad: ['waiter'], note: 'CountDownLatch ready = new CountDownLatch(3);', m: ['?', 'three events', '-'] },
    { tag: 'CONCEPT', n: 'CountDownLatch', h: 'A counter that only goes down, and a door that stays open',
      p: ['`new CountDownLatch(3)` starts at 3. Each `countDown()` subtracts one, and never blocks. `await()` waits until the counter is 0, and then lets **everyone** through, also all who come later. One thread may count down several times; the latch counts events, not threads. It cannot be reset; for a second time you need a new one.',
        'In the memory model, everything before `countDown()` happens-before the return from `await()`. So the loaders may write their results into plain fields. Two patterns: “wait for n tasks” and the **starting gun**: a latch with 1 on which all threads of a test wait, until `countDown()` sets them all off at the same time. Nearly every demo in this module uses it.'],
      c: ['key', 'Latch: wait for events, once. countDown never blocks, await returns for everyone as soon as the count is 0.'], on: ['workers', 'sync'], f: [['workers', 'sync', 'good', 'countDown'], ['sync', 'waiter', 'good', 'open at 0']], o: { mem: { c: ['3 → config ready → 2', '2 → cache warm → 1', '1 → Kafka connected → 0', '0: door open, for ever'], hl: [3] } }, note: 'if (!ready.await(30, TimeUnit.SECONDS)) throw new IllegalStateException("start-up timed out");', m: ['CountDownLatch', 'n events', 'no'] },
    { tag: 'PROBLEM', n: 'The forgotten countDown', h: 'An exception, and everyone waits for ever',
      p: ['`load(); latch.countDown();`: if `load()` throws, the count stays at 1, and `main` waits in `await()` without end. No error message, no CPU load, just silence. So `countDown()` belongs in a **`finally`** block, and `await` gets a **time limit**, whose result you check. It returns `false` if the time ran out.',
        'But with `finally`, the latch also opens after a failure. Then “finished” does not mean “successful”. The waiting side must look at the results, for example at a collected list of errors. If you need results and exceptions anyway, `ExecutorService.invokeAll` or `CompletableFuture.allOf` is the better tool: there the future carries the exception.'],
      c: ['warn', 'countDown() in finally, await() with a time limit, and check afterwards whether the work succeeded.'], bad: ['workers', 'waiter'], on: ['sync'], f: [['workers', 'sync', 'bad', 'exception']], o: { mem: { c: ['✗ load(); latch.countDown();', '✓ try { load(); } catch (…) { errors.add(e); } finally { latch.countDown(); }'], hl: [1] } }, note: 'boolean inTime = latch.await(10, TimeUnit.SECONDS);', m: ['CountDownLatch', 'for ever', 'no'] },
    { tag: 'CONCEPT', n: 'CyclicBarrier', h: 'Everyone waits for everyone, round after round',
      p: ['`new CyclicBarrier(4, action)` is a meeting point for exactly four threads. Each calls `await()` and waits. When the fourth arrives, its thread first runs the **barrier action**, then all go on together, and the barrier is closed again for the next round. Typical is a simulation: each thread computes its part of the grid, at the barrier the parts are joined, next time step.',
        'The difference from the latch is a classic in interviews. With the latch, some wait for **events** of others, and it is used once. With the barrier, the threads wait for **each other**, and it is reusable. The action runs while all others are still waiting; so it may read and write the common data without a lock.'],
      c: ['key', 'Latch: one waits for n events, once. Barrier: n threads wait for each other, repeatedly.'], on: ['workers', 'sync', 'waiter'], f: [['workers', 'sync', 'good', 'await']], o: { mem: { c: ['T1 await … T2 await … T3 await …', 'T4 await → action runs (in T4)', 'all four go on → barrier is new'], hl: [1, 2] } }, note: 'new CyclicBarrier(4, () -> mergeGrid())', m: ['CyclicBarrier', 'n threads', 'yes'],
      table: [['', 'CountDownLatch', 'CyclicBarrier'], ['Waits for', 'events', 'threads'], ['Who calls', 'countDown: workers, await: others', 'await: all'], ['Reusable', 'no', 'yes'], ['Action at the end', 'no', 'yes, in the last thread'], ['One fails', 'count stays', 'barrier broken, all get an exception']] },
    { tag: 'PROBLEM', n: 'Broken barrier', h: 'If one fails, all have to know',
      p: ['Three threads wait at the barrier, the fourth is interrupted or its time limit runs out. It will never come, so nobody may go on waiting. The barrier is then **broken**: the one concerned gets an `InterruptedException` or a `TimeoutException`, all others a `BrokenBarrierException`, also everyone who calls `await()` later. If the barrier action throws, the barrier breaks as well.',
        'That is deliberate, “all or none”. `reset()` makes it usable again, but first you must be sure that no thread is still in the middle of an old round; it is usually cleaner to create a new one. If a thread dies **before** it calls `await()`, however, nobody notices. Therefore here too: `await(10, SECONDS)`.'],
      c: ['warn', 'A thread that dies before await() lets the others wait for ever. Use the timed await.'], bad: ['workers', 'sync'], on: ['waiter'], f: [['sync', 'waiter', 'bad', 'BrokenBarrierException']], o: { mem: { c: ['T4: InterruptedException / TimeoutException', 'T1–T3: BrokenBarrierException', 'isBroken() == true until reset()'], hl: [0, 1] } }, note: 'barrier.await(10, TimeUnit.SECONDS);', m: ['CyclicBarrier', 'all or none', 'after reset()'] },
    { tag: 'CONCEPT', n: 'Semaphore', h: 'Ten permits for a resource that can take ten',
      p: ['A `Semaphore` manages **permits**. `acquire()` takes one, and waits if none is left; `release()` returns one. With `new Semaphore(10)`, at most ten threads at a time call the slow partner service, the rest wait or, with `tryAcquire(50, MILLISECONDS)`, give up and get a quick “busy”. This is the **bulkhead** pattern: a slow partner may not use up all the threads.',
        'With virtual threads the semaphore has become more important. Formerly the size of the pool limited the calls by the way. Now you may have 100,000 threads, and the database still has only 50 connections. The limit must then be stated explicitly, and a `Semaphore` in front of the resource is the recommended way. You do not pool virtual threads, you limit the resource.'],
      c: ['key', 'Semaphore = at most n at the same time. Limit the resource, not the number of threads.'], on: ['sync', 'res'], f: [['workers', 'sync', 'good', 'acquire'], ['sync', 'res', 'good', '≤ 10']], o: { mem: { c: ['permits: 10', 'acquire() → 9 … 0 → wait', 'release() → +1 → next one enters'], hl: [0] } }, note: 'if (!limit.tryAcquire(50, MILLISECONDS)) throw new BusyException();', m: ['Semaphore', 'a free permit', 'yes'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'PROBLEM', n: 'Permits without owner', h: 'One `release` too many, and the limit is gone',
      p: ['A semaphore does not know who holds its permits. `release()` without a previous `acquire()` simply raises the number: from 10 it becomes 11, quietly and for good. The classic: `acquire()` **inside** the `try`. If the thread is interrupted while waiting, it has no permit, yet `finally` returns one. The order is therefore as with locks: `acquire()`, then `try`, `release()` in `finally`.',
        'On the other hand, missing `release` calls dry it up slowly, until all wait. As another thread may release, a semaphore suits handovers: one thread reserves, another one frees after completion. A semaphore with one permit resembles a lock, but is **not reentrant**: whoever calls `acquire()` twice blocks itself.'],
      c: ['warn', 'acquire() before try, release() in finally. An extra release() silently raises the limit.'], bad: ['sync'], on: ['workers'], o: { mem: { c: ['✗ try { sem.acquire(); … } finally { sem.release(); }', '✓ sem.acquire(); try { … } finally { sem.release(); }', 'new Semaphore(1) ≠ reentrant lock'], hl: [1] } }, note: 'sem.availablePermits()   // 11 of 10?', m: ['Semaphore', 'a permit', 'limit drifts'] },
    { tag: 'CASE', n: 'Test with a start signal', h: 'Finding a race with two latches',
      p: ['A test is meant to show that a class survives 50 simultaneous calls. Created in a loop, the first thread is already finished when the tenth starts; hardly anything overlaps. With the **starting gun** it is better: all 50 first count down `ready`, then wait at `go`. When `ready` reaches zero, `main` opens `go`, and 50 threads start within microseconds. A third latch, or `join`, waits for the end.',
        'The same can be done with a `CyclicBarrier(50)`, where each thread waits for the others, and which you can use again for a thousand rounds. This is what the litmus test at the beginning of the last module does. It raises the probability of a bad interleaving a great deal. It proves the presence of an error, though never its absence.'],
      c: ['tip', 'ready latch + go latch: the standard recipe for concurrency tests.'], on: ['workers', 'sync', 'waiter'], f: [['workers', 'sync', 'good', 'ready'], ['waiter', 'workers', 'good', 'go!']], o: { mem: { c: ['ready: 50 → 0   (all are standing at the line)', 'go: 1 → 0       (start)', 'done: 50 → 0    (evaluate)'], hl: [1] } }, note: 'ready.countDown(); go.await(); service.call(); done.countDown();', m: ['2–3 latches', 'start and end', 'per round new'] },
    { tag: 'CONCEPT', n: 'Phaser', h: 'A barrier whose participants come and go',
      p: ['`Phaser` (Java 7) combines latch and barrier. Participants **register** with `register()` and leave with `arriveAndDeregister()`, also in the middle of the process. `arriveAndAwaitAdvance()` is the meeting point; `arrive()` reports without waiting. The phases are numbered, and `getPhase()` gives the present one. By overriding `onAdvance` you get an action per phase, and `true` ends the phaser.',
        'Good use: a directory tree in which each task creates further tasks; the number is not known at the beginning, and `register()` before each new task counts along. For fixed numbers of participants, take the simpler tools. In code reviews a `Phaser` causes questions; often `CompletableFuture` or, in future, structured concurrency says the same in a clearer way.'],
      c: ['tip', 'Phaser only if the number of participants changes while running. Register before starting the thread, not in it.'], v: 'Java 7', on: ['workers', 'sync'], o: { mem: { c: ['register()               +1 participant', 'arriveAndAwaitAdvance()  meet', 'arriveAndDeregister()    -1 participant', 'all arrived → phase + 1'], hl: [0, 2, 3] } }, note: 'phaser.register(); pool.submit(() -> { try { … } finally { phaser.arriveAndDeregister(); } });', m: ['Phaser', 'all registered', 'yes, in phases'] },
    { tag: 'CONCEPT', n: 'Exchanger', h: 'Two threads swap',
      p: ['`Exchanger<V>` is a meeting point for exactly **two** threads. Each calls `exchange(mine)`, waits for the partner, and gets what the other brought. A thread that fills a buffer, and one that empties it, can swap full against empty, without copying and without creating new buffers. That saves garbage in pipelines with large blocks of data.',
        'It is the rarest of the five, and you will probably never need it in a business application. You should recognise it, and know why it is safe: the exchange is a happens-before edge in both directions. After it, each owns the other’s buffer exclusively. For everything with more than two participants, or with an uneven pace, a `BlockingQueue` is the right choice.'],
      c: ['key', 'Exchanger: a rendezvous for two with a swap. For all else, use a BlockingQueue.'], on: ['workers', 'waiter'], f: [['workers', 'waiter', 'good', 'full'], ['waiter', 'workers', 'good', 'empty']], o: { mem: { c: ['filler:  full = exchanger.exchange(full)  → gets the empty one', 'drainer: empty = exchanger.exchange(empty) → gets the full one'], hl: [0, 1] } }, note: 'buffer = exchanger.exchange(buffer);', m: ['Exchanger', 'the partner', 'yes'] },
    { tag: 'THEORY', n: 'Underneath', h: 'AQS again: one number, shared mode',
      p: ['`CountDownLatch` and `Semaphore` are thin shells around `AbstractQueuedSynchronizer`. With the latch, `state` is the remaining count: `await` succeeds if it is 0. With the semaphore, `state` is the number of free permits: `acquire` subtracts by CAS. Both use the **shared mode**: if one thread gets through, it also wakes the next, since several may pass together.',
        '`CyclicBarrier` is simpler: a `ReentrantLock`, a `Condition` and a counter. `Phaser` packs phase, participants and arrivals into one `long`, and scales with a tree of phasers. `Semaphore` can be made fair, by `new Semaphore(10, true)`; as with locks, `tryAcquire()` without a time jumps the queue. Use fair mode for resources for which people wait noticeably long.'],
      c: ['key', 'Latch: state = remaining events. Semaphore: state = free permits. Barrier: lock + condition + counter.'], on: ['sync'], o: { mem: { c: ['CountDownLatch  AQS, shared', 'Semaphore       AQS, shared, optionally fair', 'CyclicBarrier   ReentrantLock + Condition', 'Phaser          one long + CAS'], hl: [0, 1] } }, note: 'new Semaphore(10, true)   // fair: first come, first served', m: ['AQS', 'state', '-'] },
    { tag: 'TRADE-OFF', n: 'Often simpler', h: 'Before you reach for a latch: is there a future?',
      p: ['Many latches in business code are a hand-made `invokeAll`. “Start five calls and wait for all” looks like this with an executor: `List<Future<T>> results = pool.invokeAll(tasks);`. You get results, exceptions and a time limit, and cannot forget a `countDown`. With `CompletableFuture.allOf(...)` there is no waiting thread at all. Structured concurrency (preview) brings cancelling as well.',
        'The latch remains right where there is no task that ends: “the server is ready”, “the first message has arrived”, “the callback has been called”, particularly in tests of asynchronous code. The semaphore remains right for limits. The rule: if you want **results**, take futures; if you wait for a **state**, take a synchronizer.'],
      c: ['tip', 'Results: invokeAll or CompletableFuture. Events without a result: latch. Limits: semaphore.'], on: ['waiter', 'sync'], o: { mem: { c: ['five calls, results needed   → invokeAll / allOf', 'wait for a callback in a test  → latch with time limit', 'at most 10 calls to a partner  → semaphore'], hl: [0, 1, 2] } }, note: 'assertTrue(received.await(2, TimeUnit.SECONDS));', m: ['compare', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Typical tasks', h: 'Print in turn, meet in rounds, limit the number',
      p: ['Three exercises come up again and again. “Two threads print odd and even numbers alternately”: two semaphores, one with 1 and one with 0 permits; each thread takes its own and releases the other’s. The demo does it. “Limit a method to n simultaneous calls”: a semaphore with `tryAcquire`. “Wait until all services are ready”: a latch with a time limit.',
        'On “latch or barrier?”, do not just say “reusable”. Say who waits for whom: with the latch, any threads wait for **events**; with the barrier, a fixed group waits for **each other**. And name the failure: a thread that does not arrive leaves the latch closed for ever, whereas with a barrier an interrupt or time-out breaks it for all.'],
      c: ['key', 'Alternating threads: two semaphores that hand each other the turn.'], on: ['workers', 'sync'], f: [['workers', 'sync', 'good', 'pass the turn']], o: { mem: { c: ['odd = new Semaphore(1), even = new Semaphore(0)', 'T1: odd.acquire(); print; even.release()', 'T2: even.acquire(); print; odd.release()'], hl: [1, 2] } }, note: '1 2 3 4 5 6 …', m: ['2 × Semaphore', 'the other', 'yes'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Synchronizers in one table',
      p: ['Latch for events, barrier for rounds, semaphore for limits, phaser for changing groups, exchanger for two. All of them hang if somebody does not show up. So: report in `finally`, wait with a time limit, and check the result.',
        'With locks and synchronizers you can build thread-safe structures yourself. Mostly you should not. The next lesson opens up the best of the ready-made ones: how `ConcurrentHashMap` lets hundreds of threads read and write without one big lock.'],
      c: ['key', 'finally + time limit: then no synchronizer hangs for ever.'], on: ['workers', 'sync', 'waiter', 'res'], note: 'countDown / await · acquire / release · arriveAndAwaitAdvance', m: ['5 tools', '-', '-'],
      table: [['Task', 'Tool'], ['Wait until n things have happened', 'CountDownLatch(n)'], ['Starting gun for a test', 'CountDownLatch(1)'], ['Threads meet after each round', 'CyclicBarrier(n, action)'], ['At most n at the same time', 'Semaphore(n)'], ['Strict alternation', 'two semaphores'], ['Number of participants changes', 'Phaser'], ['Two threads swap buffers', 'Exchanger'], ['Results of several tasks', 'invokeAll, CompletableFuture.allOf']] },
  ],
  code: { title: 'JAVA', name: 'Synchronizers.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. latch: wait for three events; countDown in finally
        CountDownLatch ready = new CountDownLatch(3);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        for (String part : List.of("config", "cache", "kafka")) {
            new Thread(() -> {
                try { if (part.equals("kafka")) throw new IllegalStateException(part + " unreachable"); }
                catch (RuntimeException e) { problems.add(e.getMessage()); }
                finally { ready.countDown(); }
            }).start();
        }
        System.out.println("all reported: " + ready.await(5, TimeUnit.SECONDS) + ", problems " + problems);

        // 2. barrier: three threads, two rounds, the action runs once per round
        int[] part = new int[3];
        List<Integer> totals = new ArrayList<>();
        CyclicBarrier barrier = new CyclicBarrier(3, () -> totals.add(part[0] + part[1] + part[2]));
        Thread[] ts = new Thread[3];
        for (int i = 0; i < 3; i++) {
            int id = i;
            ts[i] = new Thread(() -> {
                try { for (int round = 1; round <= 2; round++) { part[id] = round * (id + 1); barrier.await(); } }
                catch (InterruptedException | BrokenBarrierException e) { }
            });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("round totals: " + totals);

        // 3. semaphore: never more than two at the same time
        Semaphore limit = new Semaphore(2);
        AtomicInteger inside = new AtomicInteger(), max = new AtomicInteger();
        Thread[] calls = new Thread[8];
        for (int i = 0; i < 8; i++) {
            calls[i] = new Thread(() -> {
                try {
                    limit.acquire();
                    try { max.accumulateAndGet(inside.incrementAndGet(), Math::max); Thread.sleep(20); }
                    finally { inside.decrementAndGet(); limit.release(); }
                } catch (InterruptedException e) { }
            });
            calls[i].start();
        }
        for (Thread t : calls) t.join();
        System.out.println("at most at the same time: " + max + ", permits left " + limit.availablePermits());

        // 4. two semaphores pass the turn to each other
        Semaphore odd = new Semaphore(1), even = new Semaphore(0);
        StringBuilder out = new StringBuilder();
        Thread o = new Thread(() -> { for (int n = 1; n <= 9; n += 2) { odd.acquireUninterruptibly(); out.append(n).append(' '); even.release(); } });
        Thread e = new Thread(() -> { for (int n = 2; n <= 10; n += 2) { even.acquireUninterruptibly(); out.append(n).append(' '); odd.release(); } });
        o.start(); e.start(); o.join(); e.join();
        System.out.println(out.toString().strip());
    }
}`, out: `all reported: true, problems [kafka unreachable]
round totals: [6, 12]
at most at the same time: 2, permits left 2
1 2 3 4 5 6 7 8 9 10` },
  codes: [
    { title: 'JAVA', name: 'WhenItBreaks.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    // a tree of unknown size: every node registers its children with the phaser
    record Node(int value, List<Node> children) { }
    static void visit(Node n, Phaser phaser, Queue<Integer> seen) {
        try {
            seen.add(n.value());
            for (Node c : n.children()) {
                phaser.register();                                  // BEFORE the thread starts
                new Thread(() -> visit(c, phaser, seen)).start();
            }
        } finally { phaser.arriveAndDeregister(); }
    }

    public static void main(String[] args) throws Exception {
        // a barrier breaks for everybody
        CyclicBarrier barrier = new CyclicBarrier(3);
        String[] result = new String[2];
        Thread[] ts = new Thread[2];
        for (int i = 0; i < 2; i++) {
            int id = i;
            ts[i] = new Thread(() -> {
                try { barrier.await(); }
                catch (InterruptedException | BrokenBarrierException e) { result[id] = e.getClass().getSimpleName(); }
            });
            ts[i].start();
            while (barrier.getNumberWaiting() != i + 1) Thread.sleep(1);
        }
        ts[0].interrupt();
        for (Thread t : ts) t.join();
        System.out.println(result[0] + ", " + result[1] + ", broken: " + barrier.isBroken());

        // one release too many raises the limit
        Semaphore s = new Semaphore(2);
        s.release();
        System.out.println("permits: " + s.availablePermits() + ", not reentrant: " + new Semaphore(1).tryAcquire(2));

        // phaser with a changing number of participants
        Node tree = new Node(1, List.of(new Node(2, List.of(new Node(4, List.of()))), new Node(3, List.of())));
        Phaser phaser = new Phaser(2);                              // main and the root node
        Queue<Integer> seen = new ConcurrentLinkedQueue<>();
        new Thread(() -> visit(tree, phaser, seen)).start();
        phaser.arriveAndAwaitAdvance();                             // all registered visitors are done
        System.out.println("visited " + new TreeSet<>(seen) + ", phase " + phaser.getPhase());

        // exchanger: full against empty
        Exchanger<List<String>> exchanger = new Exchanger<>();
        Thread filler = new Thread(() -> {
            try {
                List<String> mine = exchanger.exchange(new ArrayList<>(List.of("a", "b")));
                System.out.println("filler got " + mine);
            } catch (InterruptedException e) { }
        });
        filler.start();
        List<String> got = exchanger.exchange(new ArrayList<>());
        filler.join();
        System.out.println("drainer got " + got);
    }
}`, out: `InterruptedException, BrokenBarrierException, broken: true
permits: 3, not reentrant: false
visited [1, 2, 3, 4], phase 1
filler got []
drainer got [a, b]` },
  ],
  quiz: [
    ['What is the essential difference between `CountDownLatch` and `CyclicBarrier`?', ['The latch is faster', 'The barrier needs no threads', 'With the latch one waits for events, once; with the barrier a group of threads waits for each other, repeatedly', 'The latch can be reset'], 2, 'Reusability follows from it: the barrier is new after each round.'],
    ['A `Semaphore(10)` shows 11 available permits. What is the probable cause?', ['release() was called without a successful acquire()', 'A thread was interrupted and lost a permit', 'The semaphore is fair', 'acquire() was called twice'], 0, 'Typically acquire() stood inside the try block and was interrupted.'],
    ['Where does `latch.countDown()` belong in a worker?', ['At the beginning of run()', 'In a finally block', 'Into the waiting thread', 'After latch.await()'], 1, 'Otherwise an exception leaves the latch closed for ever.'],
  ],
  cheat: ['CountDownLatch: events, once, countDown never blocks.', 'CyclicBarrier: n threads wait for each other, reusable, with an action.', 'Barrier breaks for all on interrupt or time-out.', 'Semaphore: at most n; acquire before try, release in finally; not reentrant; no owner.', 'Limit the resource, not the virtual threads.', 'Phaser: participants come and go; register before starting.', 'Exchanger: two threads swap.', 'Need results? Use invokeAll or CompletableFuture.'],
}),
'concurrent-hashmap': lesson({
  min: 26,
  learn: ['Say what goes wrong with `HashMap` and what `synchronizedMap` costs', 'Describe Java 7 segments and the design since Java 8', 'Trace `get`, `put` and a resize with several helpers', 'Use `computeIfAbsent`, `merge` and friends as single atomic steps', 'Name the traps: check-then-act, long or recursive functions, mutable values', 'Explain weakly consistent iterators, `size()` and the ban on null'],
  met: ['Operation', 'Locks', 'Atomic'],
  boxes: [['t1', 'Thread 1', 'user', 'put("a")'], ['table', 'Table', 'grid', 'volatile array of bins'], ['bin', 'Bin', 'layers', 'list or tree'], ['t2', 'Thread 2', 'gear', 'put("b")']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TABLE (16 BINS)', c: ['bin 1: empty → CAS', 'bin 5: a → lock the first node', 'bin 9: b → lock the first node', 'get: never locks'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Hundreds of threads, one map, no big lock. How?',
      p: ['A session store, a cache, a counter per URL: nearly every server has a map that all threads use. A plain `HashMap` breaks under this: lost entries, a wrong `size`, and in Java 6 or 7 an endless loop in a list that a concurrent resize had tied into a ring. `Collections.synchronizedMap` is correct, but has **one** lock for everything: while one thread reads, all others wait.',
        '`ConcurrentHashMap` lets readers through without any lock, and has writers collide only if they hit the same bin. “How does it work inside?” is among the most frequent Java questions from three years of experience upwards. This lesson answers it, and then shows the more important part: how to **use** it without building a race on top.'],
      c: ['key', 'Reading: no lock. Writing: a lock on one bin only. So threads rarely meet.'], on: ['t1', 't2', 'table'], note: 'Map<String, Session> sessions = new ConcurrentHashMap<>();', m: ['get / put', '0 / 1 bin', 'each call'] },
    { tag: 'CONCEPT', n: 'Three maps', h: 'HashMap, synchronizedMap, ConcurrentHashMap',
      p: ['`HashMap` has no protection, and at best reports the misuse with a `ConcurrentModificationException`. `Hashtable` and `synchronizedMap` protect each single call with one lock; iteration must be protected by you, with `synchronized (map) { for … }`, and blocks everybody for as long. `ConcurrentHashMap` works in parallel, and its iterators never throw.',
        'For that, some things are different. `null` is forbidden, as key and as value. `size()` is an estimate while others are writing. There is no way to lock the whole map. And as with every thread-safe class, only the single call is atomic. A sequence of `get` and `put` is none, whichever of the three you use, except in your own `synchronized` block.'],
      c: ['key', 'Thread-safe means: each single call is. The combination of two calls is your affair.'], on: ['table'], bad: ['bin'], o: { mem: { c: ['HashMap            no protection', 'synchronizedMap    one lock for all, reading too', 'ConcurrentHashMap  readers free, writers per bin'], hl: [2] } }, note: 'Collections.synchronizedMap(new HashMap<>())   // one queue for everyone', m: ['all', 'none / 1 / per bin', 'each call'],
      table: [['', 'HashMap', 'synchronizedMap', 'ConcurrentHashMap'], ['Thread-safe', 'no', 'yes', 'yes'], ['get locks', '-', 'the whole map', 'nothing'], ['put locks', '-', 'the whole map', 'one bin'], ['null', 'allowed', 'allowed', 'NullPointerException'], ['Iterator', 'fail-fast', 'lock it yourself', 'weakly consistent'], ['merge, computeIfAbsent', 'not atomic', 'atomic', 'atomic per key']] },
    { tag: 'VERSION', n: 'Java 7', h: 'The old design: 16 segments',
      p: ['Until Java 7 the map consisted of **segments**, by default 16. Each was a small hash table with a `ReentrantLock` of its own. The upper bits of the hash chose the segment, the lower ones the bucket within it. So up to 16 threads could write at the same time, provided they hit different segments. The number was fixed by `concurrencyLevel` in the constructor.',
        'The drawbacks: memory for 16 tables even in a small map, a fixed upper limit, and two hash steps per access. `size()` had to lock all segments if in doubt. Java 8 rewrote the class completely. In interviews you should know the segments as **history**; whoever describes them as the present state shows that the book was an old one.'],
      c: ['warn', '“ConcurrentHashMap has 16 segments” was right up to Java 7. Since Java 8 the lock is per bin.'], v: 'until Java 7', on: ['table'], dim: ['bin'], o: { mem: { c: ['segment 0: lock + table', 'segment 1: lock + table', '…', 'segment 15: lock + table'], hl: [0, 1, 3] } }, note: 'new ConcurrentHashMap<>(16, 0.75f, 16)   // the last argument is only a size hint today', m: ['put', '1 of 16 segments', 'each call'] },
    { tag: 'THEORY', n: 'Java 8 design', h: 'One table, and a lock per bin',
      p: ['Since Java 8 the basis is an array of **bins**, like in `HashMap`, created only with the first `put`, with 16 places. Each place is empty, or holds the first node of a linked list, or a tree. For `put` there are three cases. Bin **empty**: the new node is put in by **CAS**, with no lock at all. Bin **occupied**: `synchronized` on the **first node**, then insert or replace. Table is being resized: help.',
        'With 16 bins, up to 16 writers can work at the same time, with 1024 up to 1024; the number of locks grows along with the map. As with `HashMap`, a list becomes a red-black tree from 8 nodes on, if the table has at least 64 places; otherwise the table is enlarged. So many collisions lead to O(log n) and not to O(n).'],
      c: ['key', 'Empty bin: CAS. Occupied bin: synchronized on its first node. Everything else stays untouched.'], v: 'Java 8', on: ['t1', 't2', 'bin'], f: [['t1', 'table', 'good', 'CAS'], ['t2', 'bin', 'good', 'lock bin 9']], o: { mem: { hl: [0, 1, 2] } }, note: 'if (casTabAt(tab, i, null, new Node(…))) break;  else synchronized (f) { … }', m: ['put', 'CAS or 1 bin', 'yes'] },
    { tag: 'THEORY', n: 'get without lock', h: 'Why reading is right without a lock',
      p: ['`get` computes the hash, reads the first node of the bin with a **volatile** read, and follows `next`. The fields `val` and `next` in each node are `volatile`, key and hash are `final`. So a reader sees every completed `put`, and never a half-built node: this is the safe publication of the last module. It may overlook a `put` that is just running, as it would if it had come a moment earlier.',
        'The guarantee in the Javadoc is: a completed `put` for a key **happens-before** every later `get` that returns this value. So you may put in an ordinary object that has been filled before, and the reader sees its content. Changes **to the object** afterwards are not covered; `map.get(id).setName(…)` from several threads is a data race, in spite of the concurrent map.'],
      c: ['warn', 'The map protects its entries, not the objects in them. Best store immutable values.'], on: ['t1', 'bin'], f: [['t1', 'bin', 'good', 'volatile reads']], o: { mem: { c: ['Node { final hash; final key; volatile val; volatile next }', 'put(k, v) hb get(k) == v', 'map.get(k).count++  ✗ data race'], hl: [0, 2] } }, note: 'map.merge(k, 1, Integer::sum)   instead of   map.get(k).count++', m: ['get', 'none', 'yes'] },
    { tag: 'CASE', n: 'Resize together', h: 'Enlarging: everyone who comes by helps',
      p: ['If the map is three quarters full, a table twice as large is needed. With `HashMap` one thread copies everything. Here the copying is divided: each thread takes a section of at least 16 bins, moves it, and puts a **forwarding node** in its old place. Whoever comes across one while writing joins in with `helpTransfer`, and whoever is reading follows it to the new table.',
        'Each bin is locked only while it is being moved. So reading goes on throughout, and writing nearly so. As capacities are powers of two, half of the nodes of a bin stay at index i and the others go to i + n, as in `HashMap`. If you know the size, pass it on: `new ConcurrentHashMap<>(10_000)` saves ten rounds of copying.'],
      c: ['tip', 'Initial capacity: pass the expected number of entries. The class allows for the load factor itself.'], on: ['t1', 't2', 'table'], f: [['t1', 'table', 'good', 'moves 0–15'], ['t2', 'table', 'good', 'moves 16–31']], o: { mem: { c: ['old bin 3 → forwarding node → new table', 'writer meets one → helps to move', 'reader meets one → looks in the new table'], hl: [0, 1, 2] } }, note: 'index stays i or becomes i + oldCapacity', m: ['resize', 'bin by bin', '-'] },
    { tag: 'PROBLEM', n: 'Check-then-act', h: 'The thread-safe map and the double registration',
      p: ['`if (!users.containsKey(mail)) users.put(mail, user);`: two threads ask at the same time, both get `false`, both write; the first user is overwritten without a sound. Each call for itself was thread-safe. The same with a counter: `map.put(w, map.get(w) + 1)` loses increments as `count++` does. It is the most frequent error with this class, and a favourite in interviews.',
        'The remedy is always **one** call that contains the decision. `putIfAbsent(k, v)` returns the old value, or `null` if yours was entered. `computeIfAbsent(k, f)` creates only if necessary. `merge(k, 1, Integer::sum)` counts. `replace(k, old, new)` is a CAS for an entry. `remove(k, v)` removes only if the value is still the same.'],
      c: ['warn', 'containsKey + put, or get + put, is a race, even on a ConcurrentHashMap. Use one atomic call.'], bad: ['t1', 't2'], on: ['table'], f: [['t1', 'table', 'bad', 'absent? yes'], ['t2', 'table', 'bad', 'absent? yes']], o: { mem: { c: ['T1 containsKey → false', 'T2 containsKey → false', 'T1 put(ana1)   T2 put(ana2) → ana1 is gone'], hl: [2] } }, note: 'User old = users.putIfAbsent(mail, user);   if (old != null) throw new AlreadyRegistered();', m: ['get + put', '2 × briefly', 'no!'],
      table: [['Task', 'One atomic call'], ['Insert if absent', 'putIfAbsent(k, v)'], ['Create lazily', 'computeIfAbsent(k, f)'], ['Count, add up', 'merge(k, 1, Integer::sum)'], ['Change or delete', 'compute(k, (k, v) -> … or null)'], ['Only if unchanged', 'replace(k, old, new), remove(k, v)']] },
    { tag: 'SOLUTION', n: 'compute & co.', h: 'The function runs once, under the lock of the bin',
      p: ['`cache.computeIfAbsent(key, this::load)`: if ten threads ask for the same missing key, **one** loads, and the other nine wait for the result. The function is executed at most once per call, unlike with `AtomicReference.updateAndGet`. That is what you want in a cache. The price: while it runs, the bin is locked, and not only for this key, but for every other that falls into the same one, and possibly for a resize.',
        'So the function must be **short**, and must not touch this map. A recursive `computeIfAbsent`, popular for Fibonacci, may throw `IllegalStateException: Recursive update`, or seem to work for a long time, depending on the bins. For slow loading, store a `CompletableFuture` as the value, or use Caffeine: then only the creation of the future happens under the lock.'],
      c: ['warn', 'Function in compute: short, no access to the same map, no I/O if possible. Other keys may be waiting for it.'], on: ['t1', 'bin'], bad: ['t2'], f: [['t1', 'bin', 'good', 'load()'], ['t2', 'bin', 'bad', 'waits']], o: { mem: { c: ['T1 computeIfAbsent("k") → runs load()', 'T2 computeIfAbsent("k") → waits → gets the same value', 'T3 put("other key, same bin") → waits too'], hl: [1, 2] } }, note: 'Map<K, CompletableFuture<V>> cache;   // slow loading outside of the bin lock', m: ['computeIfAbsent', '1 bin, as long as f runs', 'yes'] },
    { tag: 'CONCEPT', n: 'Counting', h: 'Word frequency: merge or LongAdder',
      p: ['`counts.merge(word, 1, Integer::sum)` is right and short. Each call locks the bin for a moment and creates a new `Integer`. If there are a few very hot keys that all threads hit, `counts.computeIfAbsent(word, k -> new LongAdder()).increment()` is better: the entry is created once, then found without a lock, and the adder distributes the load over several cells.',
        'In Java 8 and later, `computeIfAbsent` first looks, in part, whether the key is the first node of its bin and returns it without a lock (since Java 9). For very hot reads the idiom `V v = map.get(k); if (v == null) v = map.computeIfAbsent(k, f);` remains useful, since `get` certainly never locks. It is right because the second call decides atomically.'],
      c: ['tip', 'get first, then computeIfAbsent: allowed, as the second step alone decides.'], on: ['t1', 't2', 'bin'], o: { mem: { c: ['merge(w, 1, Integer::sum)                  simple', 'computeIfAbsent(w, k -> new LongAdder()).increment()   hot keys'], hl: [1] } }, note: 'counts.merge(word, 1, Integer::sum);', m: ['merge', '1 bin, briefly', 'yes'] },
    { tag: 'CONCEPT', n: 'Iterating', h: 'Weakly consistent: no exception, no snapshot',
      p: ['You may change the map while iterating, also from other threads. The iterator never throws a `ConcurrentModificationException`. It shows each entry that existed at its creation and has not been removed, at most once, and **may** show later changes, or not. A report over a map in motion is thus not a picture of one instant. If you need one, lock on the writing side, or publish immutable snapshots.',
        '`size()` adds up several counters, as `LongAdder` does, and is an estimate during operation; `mappingCount()` returns a `long`. Never write `if (map.size() < MAX) map.put(…)`: it is a check-then-act, with an estimate on top. `isEmpty()` is cheaper than `size() == 0`. Three bulk operations, `forEach`, `search` and `reduce`, can work in parallel, with a threshold as their first argument.'],
      c: ['key', 'Iterators and size() describe a map in motion. Do not derive decisions from them.'], on: ['table', 'bin'], o: { mem: { c: ['entry existed and stays  → shown exactly once', 'added meanwhile           → perhaps', 'removed meanwhile         → perhaps'], hl: [1, 2] } }, note: 'long total = map.reduceValues(Long.MAX_VALUE, Integer::sum);   // sequential', m: ['iterator, size()', 'none', 'no snapshot'] },
    { tag: 'INTERVIEW', n: 'Why no null', h: '`null` would be ambiguous',
      p: ['With `HashMap`, `get(k) == null` has two meanings: not there, or there with the value `null`. You can find out with `containsKey`. In a concurrent map, another thread may insert or remove the key **between** the two calls, so the question could not be answered at all. Doug Lea, the author, therefore forbade `null` entirely: `get` returning `null` always means “not there”.',
        'In practice: `map.put(id, repo.find(id))` throws a `NullPointerException` if nothing was found. And `computeIfAbsent` with a function that returns `null` enters nothing; the next call asks the database again. Whoever wants to remember “does not exist”, stores an `Optional.empty()` or a marker object. `compute` and `merge` returning `null` **delete** the entry.'],
      c: ['key', 'null is forbidden, since “absent” and “null value” could not be told apart under concurrency.'], on: ['table'], bad: ['t1'], o: { mem: { c: ['HashMap: get → null → containsKey → known', 'CHM: between the two calls anyone may change it', 'so: null = absent, always'], hl: [1, 2] } }, note: 'cache.computeIfAbsent(id, k -> Optional.ofNullable(repo.find(k)))', m: ['get → null', '-', 'always “absent”'] },
    { tag: 'CASE', n: 'Set and friends', h: '`newKeySet`, and what does not exist',
      p: ['There is no `ConcurrentHashSet` class. `ConcurrentHashMap.newKeySet()` supplies one: a set view of a map with `Boolean.TRUE` as values. `add` returns whether the element is new, and does so atomically, so `if (seen.add(id)) process(id);` is the correct “only once”. There is no concurrent `LinkedHashMap` in the JDK either, hence no LRU cache; for that one takes Caffeine.',
        'If you need a sorted map, use `ConcurrentSkipListMap` from the next lesson. And think of growth: a `ConcurrentHashMap` as a cache without eviction is a memory leak with good throughput. Limit the size or the lifetime, or make sure that each `put` has its `remove`, also in case of an error, as with sessions or pending requests.'],
      c: ['warn', 'ConcurrentHashMap has no eviction. As a cache for an open number of keys, it grows until OutOfMemoryError.'], on: ['table'], o: { mem: { c: ['Set<String> seen = ConcurrentHashMap.newKeySet();', 'if (seen.add(id)) process(id);   // exactly one thread', 'limit size and lifetime → Caffeine'], hl: [1] } }, note: 'seen.add(id)   // true only for the first', m: ['add', '1 bin', 'yes'], hub: [['sys', 'lld-lru-cache'], ['sys', 'cache-patterns']] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Rules over several keys need something else',
      p: ['The atomicity ends at the key. “Move 10 from account A to B” touches two entries, and `ConcurrentHashMap` has nothing for this. Others will see the moment in between. “Never more than 100 entries” is a rule over the whole map. For both you need a lock of your own around **all** accesses, and then a plain `HashMap` inside is enough.',
        'If the map is filled once at the start and then only read, `Map.copyOf` is better: immutable, more compact, faster. And if the data belongs to one request or one thread, a local `HashMap` will do. “ConcurrentHashMap everywhere, to be on the safe side” hides the question of who shares what with whom, and in review that is the question that matters.'],
      c: ['tip', 'One key: ConcurrentHashMap. Several keys with a common rule: one lock and a HashMap. Read only: Map.copyOf.'], on: ['table'], bad: ['t2'], o: { mem: { c: ['a -10 … b +10: readers see the gap', 'size < 100 → put: check-then-act', 'filled once → Map.copyOf'], hl: [0, 1] } }, note: 'private final Map<String, Long> accounts = new HashMap<>();   // guarded by this', m: ['2 keys', 'your own', 'only with a lock'] },
    { tag: 'RECAP', n: 'Rule table', h: 'ConcurrentHashMap in one table',
      p: ['An array of bins; reading without a lock thanks to volatile fields; an empty bin by CAS, an occupied one under the lock of its first node; resizing as teamwork. For users the second half is more important: one atomic call per decision, short functions, immutable values, and no conclusions from `size()`.',
        'The next lesson treats its relatives: copy-on-write lists for many iterations and few changes, the skip list as a sorted concurrent map, and queues without locks.'],
      c: ['key', 'One decision, one call: putIfAbsent, computeIfAbsent, merge, replace, remove(k, v).'], on: ['t1', 'table', 'bin', 't2'], note: 'computeIfAbsent · merge · putIfAbsent · newKeySet', m: ['per key', 'one bin', 'yes'],
      table: [['Question', 'Answer'], ['Java 7', '16 segments, each with a lock'], ['Java 8+', 'lock per bin, CAS for empty bins'], ['get', 'no lock, volatile reads'], ['List → tree', 'from 8 nodes, table ≥ 64'], ['Resize', 'several threads help, forwarding nodes'], ['null', 'forbidden: would be ambiguous'], ['Iterator', 'weakly consistent, never throws CME'], ['size()', 'estimate during operation'], ['Function in compute', 'short, not recursive on the same map']] },
  ],
  code: { title: 'JAVA', name: 'AtomicSteps.java', noviz: true, local: 'it needs real parallelism', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    static void parallel(int n, Runnable r) throws InterruptedException {
        Thread[] ts = new Thread[n];
        for (int i = 0; i < n; i++) (ts[i] = new Thread(r)).start();
        for (Thread t : ts) t.join();
    }

    public static void main(String[] args) throws Exception {
        String[] words = {"java", "map", "java", "lock"};

        // ✗ get + put: two thread-safe calls, one race
        Map<String, Integer> broken = new ConcurrentHashMap<>(Map.of("java", 0, "map", 0, "lock", 0));
        parallel(4, () -> { for (int i = 0; i < 100_000; i++) { String w = words[i % 4]; broken.put(w, broken.get(w) + 1); } });
        System.out.println("get + put lost updates: " + (broken.values().stream().mapToInt(i -> i).sum() < 400_000));

        // ✓ merge: one atomic step per key
        Map<String, Integer> counts = new ConcurrentHashMap<>();
        parallel(4, () -> { for (int i = 0; i < 100_000; i++) counts.merge(words[i % 4], 1, Integer::sum); });
        System.out.println("merge: " + new TreeMap<>(counts));

        // ✓ hot keys: an adder per key
        Map<String, LongAdder> adders = new ConcurrentHashMap<>();
        parallel(4, () -> { for (int i = 0; i < 100_000; i++) adders.computeIfAbsent(words[i % 4], k -> new LongAdder()).increment(); });
        System.out.println("adder: " + new TreeMap<>(adders));

        // a cache that loads once, although eight threads ask at the same time
        AtomicInteger loads = new AtomicInteger();
        Map<String, String> cache = new ConcurrentHashMap<>();
        parallel(8, () -> cache.computeIfAbsent("config", k -> { loads.incrementAndGet(); sleep(50); return "v1"; }));
        System.out.println("loads: " + loads + ", value " + cache.get("config"));

        // “only once” with a set
        Set<Integer> seen = ConcurrentHashMap.newKeySet();
        AtomicInteger processed = new AtomicInteger();
        parallel(4, () -> { for (int id = 0; id < 1000; id++) if (seen.add(id)) processed.incrementAndGet(); });
        System.out.println("processed: " + processed);
    }
    static void sleep(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { } }
}`, out: `get + put lost updates: true
merge: {java=200000, lock=100000, map=100000}
adder: {java=200000, lock=100000, map=100000}
loads: 1, value v1
processed: 1000` },
  codes: [
    { title: 'JAVA', name: 'Traps.java', local: 'the browser JVM omits some exception messages', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        ConcurrentMap<String, Integer> m = new ConcurrentHashMap<>();

        try { m.put("a", null); } catch (NullPointerException e) { System.out.println("null value: NullPointerException"); }

        System.out.println(m.putIfAbsent("a", 1) + " " + m.putIfAbsent("a", 2) + " " + m);
        System.out.println("merge " + m.merge("a", 5, Integer::sum) + ", replace if 1: " + m.replace("a", 1, 9) + ", remove if 6: " + m.remove("a", 6));
        System.out.println("compute to null deletes: " + m.compute("b", (k, v) -> null) + " " + m);

        // the function must not touch the same map
        Map<Integer, Integer> fib = new ConcurrentHashMap<>();
        try { fib.computeIfAbsent(1, k -> fib.computeIfAbsent(1, j -> 2)); }
        catch (IllegalStateException e) { System.out.println(e.getMessage()); }

        // changing while iterating: allowed here, an exception with HashMap
        Map<Integer, String> live = new ConcurrentHashMap<>(Map.of(1, "a", 2, "b", 3, "c"));
        for (Integer k : live.keySet()) if (k == 1) live.remove(2);
        System.out.println("after the loop: " + live);
        Map<Integer, String> plain = new HashMap<>(Map.of(1, "a", 2, "b", 3, "c"));
        try { for (Integer k : plain.keySet()) if (k == 1) plain.remove(2); }
        catch (ConcurrentModificationException e) { System.out.println("HashMap: ConcurrentModificationException"); }

        // bulk operations (the threshold Long.MAX_VALUE means: sequential)
        ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>(Map.of("pen", 3, "ink", 0, "book", 7));
        System.out.println("sum " + stock.reduceValues(Long.MAX_VALUE, Integer::sum) + ", sold out: " + stock.search(Long.MAX_VALUE, (k, v) -> v == 0 ? k : null));
    }
}`, out: `null value: NullPointerException
null 1 {a=1}
merge 6, replace if 1: false, remove if 6: true
compute to null deletes: null {}
Recursive update
after the loop: {1=a, 3=c}
HashMap: ConcurrentModificationException
sum 10, sold out: ink` },
  ],
  quiz: [
    ['What does `ConcurrentHashMap` lock on a `put` into an occupied bin (Java 8+)?', ['The whole table', 'One of 16 segments', 'The first node of this bin', 'Nothing'], 2, 'An empty bin is filled by CAS; segments existed up to Java 7.'],
    ['What is wrong with `if (!map.containsKey(k)) map.put(k, v);`?', ['Another thread may insert between the two calls', 'containsKey is not thread-safe', 'put throws if the key exists', 'Nothing, the map is thread-safe'], 0, 'Use putIfAbsent or computeIfAbsent.'],
    ['Why does `ConcurrentHashMap` forbid `null` values?', ['To save memory', 'Because null has no hash', 'Because of serialization', 'Because “absent” and “null” could not be told apart reliably'], 3, 'Between get and containsKey another thread may change the entry.'],
  ],
  cheat: ['get: no lock. put: CAS into an empty bin, otherwise synchronized on the first node.', 'Segments: only up to Java 7.', 'Resize: several threads move bins, forwarding nodes lead to the new table.', 'One decision = one call: putIfAbsent, computeIfAbsent, merge, replace, remove(k, v).', 'compute functions: short, never touch the same map.', 'No null; a function returning null enters nothing or deletes.', 'Iterators weakly consistent, size() an estimate.', 'Set: ConcurrentHashMap.newKeySet().'],
}),
'concurrent-collections': lesson({
  min: 22,
  learn: ['Explain copy-on-write and say when it pays', 'Use `CopyOnWriteArrayList` for listeners, and know its costs', 'Use `ConcurrentSkipListMap` for sorted data with many threads', 'Use `ConcurrentLinkedQueue` and `ConcurrentLinkedDeque`, and avoid `size()`', 'Tell fail-fast, snapshot and weakly consistent iterators apart', 'Pick the right collection from a table'],
  met: ['Read', 'Write', 'Iterator'],
  boxes: [['readers', 'Readers', 'user', 'iterate freely'], ['old', 'Old array', 'layers', 'still in use'], ['writer', 'Writer', 'gear', 'copies'], ['new', 'New array', 'grid', 'published']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'COPY ON WRITE', c: ['array v1: [A, B]', 'add(C): copy → [A, B, C]', 'volatile array = v2', 'running iterators stay on v1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An event goes to all listeners, and one logs off in the middle',
      p: ['`for (Listener l : listeners) l.onEvent(e);` with an `ArrayList`. A listener unregisters itself while being called: `ConcurrentModificationException`. With a lock around the loop, every event blocks all registrations, and a listener that registers another one or waits for another thread leads into a deadlock. Copying the list before each event works, but costs a copy for each of a million events.',
        'Lists, sorted maps and queues need answers different from those of the hash map. The JDK has three strategies for them: **copy on write** for lists that are read far more often than changed, **skip lists** for sorted data, and **lock-free linked lists** for queues. The question is always the same: how often do you read, how often do you write, and what should an iterator show?'],
      c: ['key', 'There is no “ConcurrentArrayList”. You choose according to the ratio of reading to writing.'], on: ['readers'], bad: ['writer'], f: [['writer', 'readers', 'bad', 'remove while iterating']], note: 'for (Listener l : listeners) l.onEvent(e);   // ConcurrentModificationException', m: ['-', '-', 'fail-fast'] },
    { tag: 'CONCEPT', n: 'Copy on write', h: 'Every change creates a new array',
      p: ['`CopyOnWriteArrayList` keeps its elements in an array that is **never** changed after publication. `add` takes a lock, copies the array, adds the element to the copy, and assigns it to a volatile field. Readers simply load the reference, without a lock. It is the snapshot pattern of the last module, wrapped in a `List`.',
        'An iterator keeps the array it started with. So it never throws an exception, and shows exactly the state at its creation, even if the list is emptied in the meantime. Its `remove()` throws `UnsupportedOperationException`, as it would have nothing to change. Use `list.remove(x)` or `removeIf` instead; during a loop that is allowed here.'],
      c: ['key', 'Iterator = snapshot. No exception, no lock, but also no changes that came later.'], v: 'Java 5', on: ['readers', 'old', 'new'], f: [['readers', 'old', 'good', 'iterates'], ['writer', 'new', 'good', 'copy + add']], o: { mem: { hl: [1, 2, 3] } }, note: 'final List<Listener> listeners = new CopyOnWriteArrayList<>();', m: ['no lock', 'copy, O(n)', 'snapshot'] },
    { tag: 'TRADE-OFF', n: 'The price', h: 'Ten thousand adds copy fifty million references',
      p: ['A single `add` to a list with n elements costs O(n). Filling it with 10,000 elements one by one copies 0 + 1 + 2 + … ≈ 50 million references, and produces 10,000 arrays for the garbage collector. Fill in one go: `new CopyOnWriteArrayList<>(source)` or `addAll` copies once. And sorting by `list.sort()` is fine too, one copy.',
        'Good: listeners, plug-ins, routing rules, allowed hosts. A few dozen entries, changed now and then, read constantly. Bad: a log, a queue, an order list, everything in which writing is the normal case. As a rule of thumb, reads should be at least a hundred times more frequent than writes, and the list small, below about a thousand entries.'],
      c: ['warn', 'Never add in a loop. Build an ordinary list and hand it over in one step.'], bad: ['writer', 'new'], on: ['readers'], o: { mem: { c: ['n = 10 listeners, 1 change per hour   ✓', 'n = 10,000, 100 changes per second   ✗ 8 MB/s garbage'], hl: [1] } }, note: 'new CopyOnWriteArrayList<>(ready)   // one copy instead of n', m: ['free', 'n references', 'snapshot'] },
    { tag: 'PROBLEM', n: 'Two calls', h: 'Here, too: two calls are not one step',
      p: ['`if (list.size() > 0) list.get(0)`: between the two, another thread can empty the list, and `get` throws an `ArrayIndexOutOfBoundsException`. The loop `for (int i = 0; i < list.size(); i++) list.get(i)` has the same flaw, and each call may see another version. Iterate with the iterator, or take one snapshot: `Object[] now = list.toArray();`.',
        'For “add if not there” there is `addIfAbsent(x)`, atomic, but with a linear search. `CopyOnWriteArraySet` is built on precisely this: a set for few elements, with O(n) in `contains`. For larger sets take `ConcurrentHashMap.newKeySet()`. `equals` decides on membership; so it must be defined for the elements.'],
      c: ['warn', 'Index access and size() see different versions. Use an iterator or toArray().'], bad: ['readers'], on: ['new'], o: { mem: { c: ['size() → 1', 'another thread: remove', 'get(0) → ArrayIndexOutOfBoundsException'], hl: [2] } }, note: 'boolean added = list.addIfAbsent(listener);', m: ['2 versions', 'copy', 'one version'] },
    { tag: 'CASE', n: 'Listener pattern', h: 'The event bus from the first step, right this time',
      p: ['With a `CopyOnWriteArrayList`, `publish` consists of one loop. A listener may unregister itself or register others during the call; it takes effect with the next event. No lock is held during the foreign code, so it cannot cause a deadlock with us. That is why Swing, Spring and many libraries use it for listeners.',
        'Two decisions remain yours. If a listener throws, the others should still be informed, so there is a `try/catch` inside the loop. And someone who has just logged off may still get one last event, as an iteration was already running. A listener must be able to live with it; document it.'],
      c: ['tip', 'Catch exceptions inside the loop: one broken listener must not silence the others.'], on: ['readers', 'old', 'writer', 'new'], o: { mem: { c: ['publish: iterates over v1 = [A, B, C]', 'B.onEvent → unsubscribe(B) → v2 = [A, C]', 'C still gets this event, B not the next one'], hl: [1, 2] } }, note: 'for (var l : listeners) try { l.accept(e); } catch (RuntimeException x) { log.warn(…); }', m: ['loop', 'rare', 'snapshot'], hub: [['sys', 'lld-pubsub']] },
    { tag: 'THEORY', n: 'Skip list', h: 'Sorted and concurrent: express lanes over a linked list',
      p: ['A `TreeMap` must rotate its tree when inserting, which touches many nodes at once; this is hard to do without a lock. A **skip list** is a sorted linked list with express lanes above: about every second node also appears on the next level up, at random. The search starts at the top, jumps far, goes down when it would overshoot, and is on average O(log n), like the tree.',
        'Inserting changes only a few references next to the new node, each by CAS. So `ConcurrentSkipListMap` works **without locks** for reading and writing. It is a `ConcurrentNavigableMap`: sorted by `Comparable` or `Comparator`, with `floorKey`, `ceilingEntry`, `headMap`, `pollFirstEntry`. The counterpart for sets is `ConcurrentSkipListSet`.'],
      c: ['key', 'ConcurrentSkipListMap = the concurrent TreeMap. O(log n), lock-free, with all navigation methods.'], v: 'Java 6', on: ['readers', 'writer'], o: { mem: { c: ['level 2: 10 ───────────→ 50', 'level 1: 10 ───→ 30 ───→ 50', 'level 0: 10 → 20 → 30 → 40 → 50'], hl: [0, 1, 2] } }, note: 'NavigableMap<Long, Event> timeline = new ConcurrentSkipListMap<>();', m: ['O(log n)', 'O(log n), CAS', 'sorted, weakly consistent'] },
    { tag: 'TRADE-OFF', n: 'Skip list or hash', h: 'Order costs: use it only if you need it',
      p: ['`get` in a `ConcurrentHashMap` takes about one step, in a skip list with a million entries some twenty, each perhaps with a cache miss. In practice it is about five to ten times slower, and needs more memory. Therefore the skip list is worthwhile only if you need the **order**: ranges (“all events between 10:00 and 10:05”), the nearest key, the smallest element.',
        'Typical uses: time series in memory, order books (best price first), rate limiting with a sliding window, expiry lists. `size()` is O(n) here, as it walks through the whole list; use `isEmpty()`. Range views such as `headMap(limit)` are live: `timeline.headMap(cutoff).clear()` deletes everything older, without stopping others.'],
      c: ['warn', 'size() of a ConcurrentSkipListMap walks through all the elements. isEmpty() does not.'], on: ['readers'], o: { mem: { c: ['ConcurrentHashMap: O(1), no order', 'ConcurrentSkipListMap: O(log n), sorted, ranges', 'timeline.headMap(cutoff).clear()'], hl: [1, 2] } }, note: 'orders.firstEntry()   ·   prices.floorEntry(x)   ·   log.subMap(from, to)', m: ['~20 steps at 1 million', 'CAS', 'sorted'] },
    { tag: 'CONCEPT', n: 'Linked queue', h: '`ConcurrentLinkedQueue`: never waits, never refuses',
      p: ['This queue is unbounded and lock-free (algorithm by Michael and Scott, 1996): `offer` appends at the end by CAS, `poll` takes from the front, or returns `null` if it is empty. Nobody ever blocks. It is ideal where many threads drop something and one picks it up now and then: collected errors in a test, metrics events, released objects.',
        '`ConcurrentLinkedDeque` can do so at both ends. What both lack: waiting. Whoever wants to wait for the next element must not write `while ((x = q.poll()) == null);`, as this burns a core; that is the task of the `BlockingQueue` in the next lesson. And there is no limit: if the producers are faster, the queue grows until `OutOfMemoryError`.'],
      c: ['key', 'ConcurrentLinkedQueue: collect without waiting. BlockingQueue: hand over with waiting and a limit.'], on: ['writer', 'readers'], f: [['writer', 'readers', 'good', 'offer → poll']], o: { mem: { c: ['head → A → B → C ← tail', 'offer(D): CAS(C.next, null, D)', 'poll(): A, or null if empty'], hl: [1, 2] } }, note: 'Queue<String> errors = new ConcurrentLinkedQueue<>();', m: ['poll: CAS', 'offer: CAS', 'weakly consistent'] },
    { tag: 'PROBLEM', n: 'Size and empty', h: '`size()` is a walk, and `isEmpty()` + `poll()` a race',
      p: ['`ConcurrentLinkedQueue.size()` counts all the nodes one by one, O(n), and the result is outdated at the end. In a loop `while (q.size() > 0)` that becomes O(n²). With `isEmpty()` it is fast, but `if (!q.isEmpty()) process(q.poll());` is again check-then-act: another may be faster, and `poll` returns `null`, followed by a `NullPointerException`.',
        'Correct is to let a single call decide: `T x; while ((x = q.poll()) != null) process(x);`. That is why `null` is forbidden as an element here as well: `null` means “empty”. If you need the number often, count along with a `LongAdder`, or take a queue with a limit, which knows its size.'],
      c: ['tip', 'while ((x = q.poll()) != null) … is the only idiom you need to empty a concurrent queue.'], bad: ['readers'], o: { mem: { c: ['✗ while (q.size() > 0) process(q.poll());', '✗ if (!q.isEmpty()) process(q.poll());', '✓ while ((x = q.poll()) != null) process(x);'], hl: [2] } }, note: 'size(): O(n) for linked queue and skip list', m: ['poll', '-', '-'] },
    { tag: 'CONCEPT', n: 'Three iterators', h: 'Fail-fast, snapshot, weakly consistent',
      p: ['**Fail-fast** (`ArrayList`, `HashMap`): counts changes, and throws `ConcurrentModificationException` as soon as it notices one; a help for finding errors, not a guarantee. **Snapshot** (`CopyOnWriteArrayList`): shows the state at creation, nothing afterwards. **Weakly consistent** (`ConcurrentHashMap`, skip list, `ConcurrentLinkedQueue`): walks over the living structure, never throws, and shows later changes perhaps.',
        'The terms are asked for in interviews, often as “fail-fast vs fail-safe”. “Fail-safe” does not occur in the Java documentation; it lumps two different things together. Answer with the three terms and one class for each. And the trap: removing the last but one element of an `ArrayList` in a loop throws **no** exception, since `hasNext` then ends the loop early.'],
      c: ['key', 'Better than “fail-safe”: snapshot (copy-on-write) or weakly consistent (concurrent).'], on: ['readers', 'old'], o: { mem: { c: ['fail-fast          ArrayList, HashMap', 'snapshot           CopyOnWriteArrayList', 'weakly consistent  ConcurrentHashMap, SkipList, LinkedQueue'], hl: [0, 1, 2] } }, note: 'modCount != expectedModCount → ConcurrentModificationException', m: ['-', '-', '3 kinds'],
      table: [['Iterator', 'Change during the walk', 'remove()'], ['fail-fast', 'ConcurrentModificationException', 'yes'], ['snapshot', 'invisible', 'UnsupportedOperationException'], ['weakly consistent', 'visible perhaps', 'yes']] },
    { tag: 'CONCEPT', n: 'Old wrappers', h: '`Vector`, `Hashtable` and `synchronizedList`',
      p: ['`Collections.synchronizedList(list)` puts a lock around each method. For a list with frequent writes and reads it is still the right answer in the JDK, as there is no concurrent list with fast `add` and index access. Iteration you must protect yourself: `synchronized (list) { for (var x : list) … }`, with the wrapper as the lock. If you forget that, you get a `ConcurrentModificationException`, now and then.',
        '`Vector`, `Stack` and `Hashtable` from Java 1.0 do the same, with outdated interfaces. Do not use them in new code. And before you synchronize a list, ask whether it has to be a list: if several threads collect results, often a queue, or a `List` per thread with a merge at the end, or `stream().parallel().toList()` is the better design.'],
      c: ['warn', 'synchronizedList protects single calls. Iterating needs synchronized (list) { … } around the whole loop.'], on: ['old'], bad: ['readers'], o: { mem: { c: ['synchronizedList: each call locked', 'iteration: lock it yourself', 'Vector, Hashtable, Stack: history'], hl: [1] } }, note: 'synchronized (list) { for (String s : list) … }', m: ['lock', 'lock', 'fail-fast'] },
    { tag: 'CASE', n: 'Sliding window', h: 'A rate limiter: which collection?',
      p: ['“At most 100 requests per user and minute.” For each user you keep the times of the last requests. First idea: `ConcurrentHashMap<String, ConcurrentLinkedQueue<Long>>`. Remove old ones from the front, count, add. Three steps on the queue, so a race: two threads count 99 and both add. The collection is concurrent, the **rule** is not protected.',
        'The right way is to make it one step per user: `map.compute(user, (u, q) -> { … })` with a plain `ArrayDeque` inside, as `compute` locks the key. Short function, one key, done. The demo shows it. The lesson: first find out which steps have to belong together, then choose the collection. Several concurrent classes stacked on one another rarely make a correct whole.'],
      c: ['key', 'Concurrent collections protect themselves, not your rule. Find the step that must be atomic.'], on: ['writer', 'new'], bad: ['old'], o: { mem: { c: ['✗ queue.size() < 100 → queue.add(now)', '✓ map.compute(user, (u, dq) -> { drop old; if (dq.size() < 100) add; })'], hl: [1] } }, note: 'ArrayDeque inside compute: protected by the lock of the key', m: ['-', '1 key', '-'], hub: [['sys', 'lld-rate-limiter']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Four short questions with clear answers',
      p: ['“When `CopyOnWriteArrayList`?” Few elements, rare changes, frequent iteration: listeners. “Concurrent `TreeMap`?” `ConcurrentSkipListMap`; because rotating a tree touches too many nodes at once. “Why no `ConcurrentArrayList`?” With index access, every insertion in the middle would shift all the others; nobody knows how to do that efficiently in parallel.',
        '“Fail-fast or fail-safe?” Describe the three kinds of iterator. If you then get asked for a thread-safe `ArrayList`, do not answer with a class, but with a question: how often do you read, how often do you write, and do you need the index? The answers lead to copy-on-write, a queue, or a `synchronizedList`.'],
      c: ['key', 'Answer “which thread-safe list?” with the ratio of reads to writes.'], on: ['readers', 'writer'], o: { mem: { c: ['reads ≫ writes, small  → CopyOnWriteArrayList', 'collect, then process    → ConcurrentLinkedQueue', 'index + writes           → synchronizedList or a lock'], hl: [0, 1, 2] } }, note: 'the question behind the question: who reads, who writes?', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Concurrent collections in one table',
      p: ['Copy-on-write pays for reading with writing. Skip lists give order without locks. Linked queues never wait. None of them protects a rule that consists of several calls, and `size()` is a poor adviser with all of them.',
        'One family is missing, perhaps the most important in practice: queues that **wait**, if they are empty or full. With them you build the bridge between producers and consumers, and they are the heart of every thread pool.'],
      c: ['key', 'First the access pattern, then the class.'], on: ['readers', 'old', 'writer', 'new'], note: 'CopyOnWriteArrayList · ConcurrentSkipListMap · ConcurrentLinkedQueue', m: ['-', '-', '-'],
      table: [['Need', 'Class'], ['Listeners, small and stable', 'CopyOnWriteArrayList'], ['Small set, rarely changed', 'CopyOnWriteArraySet'], ['Set, general', 'ConcurrentHashMap.newKeySet()'], ['Sorted map, ranges', 'ConcurrentSkipListMap'], ['Collect without waiting', 'ConcurrentLinkedQueue'], ['Both ends', 'ConcurrentLinkedDeque'], ['Hand over with waiting', 'BlockingQueue'], ['List with index and many writes', 'synchronizedList or your own lock']] },
  ],
  code: { title: 'JAVA', name: 'EventBus.java', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class Main {
    static class EventBus {
        private final List<Consumer<String>> listeners = new CopyOnWriteArrayList<>();
        void subscribe(Consumer<String> l) { listeners.add(l); }
        void unsubscribe(Consumer<String> l) { listeners.remove(l); }
        void publish(String event) {
            for (Consumer<String> l : listeners) {              // works on a snapshot, no lock held
                try { l.accept(event); }
                catch (RuntimeException e) { System.out.println("  listener failed: " + e.getMessage()); }
            }
        }
    }

    public static void main(String[] args) {
        EventBus bus = new EventBus();
        Consumer<String> once = new Consumer<>() {
            public void accept(String e) { System.out.println("  once: " + e); bus.unsubscribe(this); }
        };
        bus.subscribe(once);
        bus.subscribe(e -> { throw new IllegalStateException("mail server down"); });
        bus.subscribe(e -> System.out.println("  log: " + e));
        System.out.println("first event");
        bus.publish("order 1");
        System.out.println("second event");
        bus.publish("order 2");

        // three kinds of iterators
        List<Integer> plain = new ArrayList<>(List.of(1, 2, 3));
        try { for (Integer i : plain) if (i == 1) plain.add(4); }
        catch (ConcurrentModificationException e) { System.out.println("ArrayList: fail-fast"); }

        List<Integer> cow = new CopyOnWriteArrayList<>(List.of(1, 2, 3));
        int seen = 0;
        for (Integer i : cow) { cow.add(i + 10); seen++; }
        System.out.println("copy-on-write: saw " + seen + ", now " + cow);

        Queue<Integer> queue = new ConcurrentLinkedQueue<>(List.of(1, 2, 3));
        StringBuilder sb = new StringBuilder();
        for (Integer i : queue) { sb.append(i); if (i < 3) queue.add(i + 3); }
        System.out.println("linked queue: saw " + sb);
    }
}`, out: `first event
  once: order 1
  listener failed: mail server down
  log: order 1
second event
  listener failed: mail server down
  log: order 2
ArrayList: fail-fast
copy-on-write: saw 3, now [1, 2, 3, 11, 12, 13]
linked queue: saw 12345` },
  codes: [
    { title: 'JAVA', name: 'SkipListAndLimiter.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    // at most 'max' calls per user in the last 'window' milliseconds
    static class Limiter {
        private final int max; private final long window;
        private final ConcurrentMap<String, Deque<Long>> calls = new ConcurrentHashMap<>();
        Limiter(int max, long window) { this.max = max; this.window = window; }
        boolean allow(String user, long now) {
            boolean[] ok = {false};
            calls.compute(user, (u, dq) -> {                       // one atomic step per user
                if (dq == null) dq = new ArrayDeque<>();           // plain deque: protected by the lock of the key
                while (!dq.isEmpty() && dq.peekFirst() <= now - window) dq.pollFirst();
                if (dq.size() < max) { dq.addLast(now); ok[0] = true; }
                return dq;
            });
            return ok[0];
        }
    }

    public static void main(String[] args) throws Exception {
        // a timeline: sorted, filled by three threads
        ConcurrentNavigableMap<Integer, String> timeline = new ConcurrentSkipListMap<>();
        Thread[] ts = new Thread[3];
        for (int t = 0; t < 3; t++) {
            int id = t;
            ts[t] = new Thread(() -> { for (int i = id; i < 30; i += 3) timeline.put(i, "e" + i); });
            ts[t].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("range [10, 14): " + timeline.subMap(10, 14));
        System.out.println("floor(99) " + timeline.floorKey(99) + ", first " + timeline.firstKey());
        timeline.headMap(25).clear();                              // drop everything older than 25
        System.out.println("after the clean-up: " + timeline.keySet());

        Limiter limiter = new Limiter(100, 60_000);
        AtomicInteger allowed = new AtomicInteger();
        Thread[] users = new Thread[8];
        for (int i = 0; i < 8; i++) {
            users[i] = new Thread(() -> { for (int k = 0; k < 50; k++) if (limiter.allow("ana", 1_000)) allowed.incrementAndGet(); });
            users[i].start();
        }
        for (Thread t : users) t.join();
        System.out.println("400 calls, allowed " + allowed + ", one minute later: " + limiter.allow("ana", 61_000));
    }
}`, out: `range [10, 14): {10=e10, 11=e11, 12=e12, 13=e13}
floor(99) 29, first 0
after the clean-up: [25, 26, 27, 28, 29]
400 calls, allowed 100, one minute later: true` },
  ],
  quiz: [
    ['For which use is `CopyOnWriteArrayList` made?', ['A log with many writes', 'A queue between threads', 'A small list of listeners that is iterated often and changed rarely', 'A list with a million entries'], 2, 'Each change copies the whole array; reading and iterating are free.'],
    ['What is the concurrent counterpart of `TreeMap`?', ['ConcurrentSkipListMap', 'ConcurrentTreeMap', 'ConcurrentHashMap', 'CopyOnWriteArraySet'], 0, 'Sorted, with navigation methods, O(log n), without locks.'],
    ['How do you empty a `ConcurrentLinkedQueue` correctly?', ['`while (q.size() > 0) use(q.poll());`', '`while ((x = q.poll()) != null) use(x);`', '`for (int i = 0; i < q.size(); i++) …`', '`if (!q.isEmpty()) use(q.poll());`'], 1, 'One call decides and takes; size() is O(n) and outdated at once.'],
  ],
  cheat: ['CopyOnWriteArrayList: change = copy of the array, iterator = snapshot.', 'Only for small lists with rare changes; fill in one step.', 'Iterator.remove() is not supported there.', 'ConcurrentSkipListMap: sorted, ranges, O(log n), lock-free.', 'ConcurrentLinkedQueue: unbounded, never waits, size() is O(n).', 'Empty a queue: while ((x = q.poll()) != null).', 'fail-fast · snapshot · weakly consistent.', 'synchronizedList: lock the whole iteration yourself.'],
}),
'blocking-queues': lesson({
  min: 24,
  learn: ['Connect producers and consumers with a `BlockingQueue`', 'Choose among the four groups of methods: throw, value, wait, time limit', 'Explain why a capacity is the most important parameter', 'Tell `ArrayBlockingQueue`, `LinkedBlockingQueue`, `SynchronousQueue`, `PriorityBlockingQueue`, `DelayQueue` and `LinkedTransferQueue` apart', 'End consumers cleanly with a poison pill or an interrupt', 'Recognise which queue stands behind which thread pool'],
  met: ['Queue', 'Capacity', 'If full'],
  boxes: [['prod', 'Producers', 'user', 'put'], ['queue', 'BlockingQueue', 'layers', 'bounded'], ['cons', 'Consumers', 'gear', 'take'], ['slow', 'Slow service', 'db', '50 per second']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'QUEUE (CAPACITY 4)', c: ['order 1', 'order 2', 'order 3', '(free)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Orders arrive at 200 per second, the printer manages 50. What now?',
      p: ['The web threads accept orders; printing an invoice takes 20 ms. If each request does its own printing, the customers wait. If each starts a thread, there are soon 10,000. Better is a division of labour: web threads put orders in a queue, two or three printing threads take them out. That is the **producer–consumer** pattern, the most used in all concurrent programming.',
        'A `BlockingQueue` is the ready-made building block for it. It is thread-safe, lets the consumer **wait** while it is empty, and the producer while it is full. You need neither a lock nor `wait` nor `notify`. And the handover is a happens-before edge: what the producer wrote into the order before `put` is visible to the consumer after `take`.'],
      c: ['key', 'A BlockingQueue decouples the pace of two sides, and carries data safely from thread to thread.'], on: ['prod', 'queue', 'cons'], f: [['prod', 'queue', 'good', 'put'], ['queue', 'cons', 'good', 'take']], note: 'BlockingQueue<Order> queue = new ArrayBlockingQueue<>(100);', m: ['bounded', '100', 'put waits'], hub: [['sys', 'producer-consumer']] },
    { tag: 'CONCEPT', n: 'Four groups', h: 'Full or empty: throw, tell, wait, or wait a little',
      p: ['Each operation exists in four variants. `add` and `remove` **throw** an exception (`IllegalStateException: Queue full`, `NoSuchElementException`). `offer` and `poll` return `false` or `null` **at once**. `put` and `take` **wait** for as long as necessary. `offer(x, time, unit)` and `poll(time, unit)` wait up to a limit. All waiting ones react to `interrupt()`.',
        'The choice is a statement on design. `put` means: the producer is slowed down. `offer` with `false`: I refuse, and tell the caller (“503, try again later”). `add`: full must never happen, so it is an error. A frequent mistake is to ignore the result of `offer`; the order is then lost, without a message or a log entry.'],
      c: ['warn', 'offer returns false if the queue is full. Whoever ignores it loses data silently.'], on: ['prod', 'queue'], bad: ['slow'], o: { mem: { c: ['add      → IllegalStateException', 'offer    → false', 'put      → waits', 'offer(t) → waits up to t, then false'], hl: [1, 2] } }, note: 'if (!queue.offer(order, 50, MILLISECONDS)) return ResponseEntity.status(503).build();', m: ['all', 'n', '4 ways'],
      table: [['', 'Exception', 'Value', 'Waits', 'Time limit'], ['Insert', 'add(x)', 'offer(x)', 'put(x)', 'offer(x, t, unit)'], ['Remove', 'remove()', 'poll()', 'take()', 'poll(t, unit)'], ['Look', 'element()', 'peek()', '-', '-']] },
    { tag: 'CONCEPT', n: 'Capacity', h: 'A queue without a limit is a delayed OutOfMemoryError',
      p: ['If 200 come in and 50 go out, the queue grows by 150 per second, by 540,000 per hour. The queue has not solved the problem, only hidden it: the memory fills up, the garbage collector works more and more, and the last order waits for three hours. `new LinkedBlockingQueue<>()` without an argument has the capacity `Integer.MAX_VALUE`, i.e. practically none.',
        'A bounded queue makes the overload visible where something can be done about it. With `put` the producer becomes as slow as the consumer; this is called **backpressure**. How large? Think in time, not in pieces: with 50 per second and a tolerable waiting time of 2 seconds, 100 places. A larger queue evens out short peaks, but never a permanent overload.'],
      c: ['key', 'Capacity = throughput × tolerable waiting time. Always give a limit.'], on: ['queue'], bad: ['slow', 'prod'], f: [['prod', 'queue', 'bad', '200/s'], ['queue', 'slow', 'good', '50/s']], o: { mem: { c: ['+150 per second', 'after 1 hour: 540,000 orders', 'waiting time of the last one: 3 h'], hl: [1, 2] } }, note: 'new LinkedBlockingQueue<>(100)   // never without a number', m: ['unbounded ✗', '2³¹ - 1', 'OutOfMemoryError'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'Array or linked', h: '`ArrayBlockingQueue` and `LinkedBlockingQueue`',
      p: ['`ArrayBlockingQueue` is the ring from the lesson on locks: a fixed array, **one** lock, two conditions. It creates no objects while running, and can be fair on request. `LinkedBlockingQueue` is a linked list with **two** locks, one for `put` and one for `take`, so that producers and consumers disturb each other less. In return, each element needs a node of some 24 bytes.',
        'In practice the two are close; take `ArrayBlockingQueue` as the default for a fixed, moderate limit, and `LinkedBlockingQueue(n)` for large limits that are rarely reached, as it allocates the memory only when used. There is also `LinkedBlockingDeque` with access at both ends, for example to put something back at the front, or for work stealing.'],
      c: ['tip', 'ArrayBlockingQueue: the limit is compulsory, so you cannot forget it. A good reason in itself.'], on: ['queue'], o: { mem: { c: ['ArrayBlockingQueue   1 lock, array, optional fairness', 'LinkedBlockingQueue  2 locks, nodes, limit optional (!)', 'LinkedBlockingDeque  1 lock, both ends'], hl: [0, 1] } }, note: 'new ArrayBlockingQueue<>(100)', m: ['Array / Linked', 'n', 'put waits'] },
    { tag: 'CONCEPT', n: 'SynchronousQueue', h: 'A queue with no room at all',
      p: ['`SynchronousQueue` has the capacity **zero**. `put` waits until another thread calls `take`, and then hands over directly, from hand to hand. `size()` is always 0, `peek()` always `null`, and `offer(x)` returns `false` unless somebody is already waiting. It sounds useless, but is the basis of `Executors.newCachedThreadPool()`.',
        'There it means: if a thread is idle, i.e. waiting in `take`, it gets the task directly. If not, `offer` fails, and the pool starts a new thread. No task ever waits in a queue. Use it too when you want to be sure that the receiver has really **taken** something before the sender goes on.'],
      c: ['key', 'SynchronousQueue: no buffer, only handover. offer succeeds only if a consumer is already waiting.'], on: ['prod', 'cons'], dim: ['queue'], f: [['prod', 'cons', 'good', 'hand to hand']], o: { mem: { c: ['capacity 0, size() = 0, peek() = null', 'put(x) waits for take()', 'offer(x) → false if nobody is waiting'], hl: [0, 2] } }, note: 'Executors.newCachedThreadPool()   // SynchronousQueue inside', m: ['Synchronous', '0', 'waits for take'] },
    { tag: 'CONCEPT', n: 'PriorityBlockingQueue', h: 'The most important first, and nobody waits when inserting',
      p: ['`PriorityBlockingQueue` is a heap with a lock: `take` returns the **smallest** element according to `Comparable` or `Comparator`. It is **unbounded**; `put` never blocks, so there is no backpressure here. The iteration order and `toString` are that of the heap, not sorted; only taking out gives the order.',
        'Two traps. Elements with equal priority come in an arbitrary order; if the order of arrival matters, add a sequence number from an `AtomicLong` to the comparison. And **starvation**: if urgent things keep coming in, the unimportant never gets its turn. A remedy is to let the priority rise with the waiting time, or to have separate queues with fixed shares.'],
      c: ['warn', 'Equal priorities have no guaranteed order. Compare by priority, then by sequence number.'], on: ['queue', 'cons'], o: { mem: { c: ['(1, seq 7) urgent', '(1, seq 9) urgent', '(5, seq 2) normal → may wait for ever'], hl: [2] } }, note: 'comparingInt(Job::priority).thenComparingLong(Job::seq)', m: ['Priority', '∞', 'never'] },
    { tag: 'CONCEPT', n: 'DelayQueue', h: 'Only what is due comes out',
      p: ['In a `DelayQueue`, each element implements `Delayed`: `getDelay(unit)` tells how long it still has to wait. `take()` returns the element whose time has come, and waits for the next one otherwise; `poll()` returns `null` as long as none is due. Uses: an order not paid within 15 minutes is cancelled; a retry in 30 seconds; an expired cache entry is removed.',
        'Compute with `System.nanoTime()`, not with `currentTimeMillis()`, as the wall clock can jump. `compareTo` must match `getDelay`. The queue is unbounded and lives only in memory; after a restart everything is gone. For jobs that must not be lost, you need a database or a broker. `ScheduledThreadPoolExecutor` uses the same principle internally, and is usually the more convenient choice.'],
      c: ['tip', 'For “do this in 30 seconds”, ScheduledExecutorService is usually simpler than a DelayQueue of your own.'], on: ['queue', 'cons'], o: { mem: { c: ['cancel A: due in 0 s   ← take()', 'cancel B: due in 12 s', 'retry C: due in 30 s'], hl: [0] } }, note: 'public long getDelay(TimeUnit u) { return u.convert(due - System.nanoTime(), NANOSECONDS); }', m: ['Delay', '∞', 'never'] },
    { tag: 'CONCEPT', n: 'TransferQueue', h: '`LinkedTransferQueue`: wait until it has arrived',
      p: ['`LinkedTransferQueue` (Java 7) combines buffer and handover. `put` drops the element off and goes on, as the queue is unbounded. `transfer(x)` waits until a consumer has **taken** the element. `tryTransfer(x)` hands it over only if somebody is already waiting. So the sender decides for each message whether it is content with dropping it off.',
        'It works without locks, and is often the fastest of the queues under heavy load. The `ForkJoinPool` and `SynchronousQueue` in newer JDKs build on the same algorithm. In application code you meet it rarely, as the missing limit is a drawback. Know the name and the one sentence: `transfer` = put and wait for collection.'],
      c: ['key', 'transfer waits for the receiver, put does not. Unbounded and lock-free.'], v: 'Java 7', on: ['prod', 'cons', 'queue'], f: [['prod', 'cons', 'good', 'transfer']], o: { mem: { c: ['put(x)          → dropped off, go on', 'transfer(x)     → wait until taken', 'tryTransfer(x)  → only if a consumer is waiting'], hl: [1] } }, note: 'queue.transfer(order);', m: ['Transfer', '∞', 'transfer waits'] },
    { tag: 'PROBLEM', n: 'Shutting down', h: 'How does a consumer know that nothing more will come?',
      p: ['`while (true) process(queue.take());` never ends. After the last order the thread waits in `take()` for ever, and as a non-daemon thread it keeps the JVM alive. `queue.isEmpty()` is no criterion: empty can also mean “not yet”. The consumer must be told that it is over, and there are two usual ways.',
        '**Poison pill**: a special object `STOP` is put in the queue after the last element; whoever takes it ends. As the queue is FIFO, all the work before it is done first. With several consumers you need **one pill per consumer**, or each puts it back. **Interrupt**: stops at once, the rest remains undone. In both cases, `InterruptedException` has to lead to the end of the loop, and must not be swallowed.'],
      c: ['warn', 'One pill per consumer. A swallowed InterruptedException makes a consumer unstoppable.'], bad: ['cons'], on: ['queue'], o: { mem: { c: ['order 98', 'order 99', 'STOP', 'STOP'], hl: [2, 3] } }, note: 'for (Order o; (o = queue.take()) != STOP; ) process(o);', m: ['any', '-', 'pill or interrupt'] },
    { tag: 'CASE', n: 'Batching', h: '`drainTo`: fetch fifty at once',
      p: ['A consumer writes to a database. One `INSERT` per element takes 2 ms; fifty in one batch take 4 ms. `queue.drainTo(list, 50)` moves up to 50 elements into a list **without waiting**, with a single acquisition of the lock. Typical: first `poll(1, SECONDS)` or `take()` for the first element, then `drainTo(list, 49)` for what else is there.',
        'So the batch adapts itself: with little load, one element goes through at once; with much load, the batches become large and the throughput rises. Logging libraries and metrics exporters work in this way. Do not forget to write the rest at the end, otherwise the last 30 entries are missing after the shutdown, usually precisely the interesting ones.'],
      c: ['tip', 'take() for the first, drainTo() for the rest: low latency with little load, large batches with much.'], on: ['queue', 'cons', 'slow'], f: [['queue', 'cons', 'good', 'drainTo 50'], ['cons', 'slow', 'good', '1 batch']], o: { mem: { c: ['batch.add(queue.take())', 'queue.drainTo(batch, 49)', 'insert all 50 in one go'], hl: [0, 1] } }, note: '50 × 2 ms = 100 ms   →   1 × 4 ms', m: ['drainTo', '-', 'does not wait'] },
    { tag: 'TRADE-OFF', n: 'Behind the pools', h: 'Every thread pool has a queue, and you should know which',
      p: ['A `ThreadPoolExecutor` is nothing but producer–consumer: `execute` is the producer, the worker threads are the consumers. `newFixedThreadPool(n)` uses an **unbounded** `LinkedBlockingQueue`, the reason why it fills the memory under overload. `newCachedThreadPool()` uses a `SynchronousQueue` and, instead of the queue, has an unlimited number of threads. Scheduled pools use a kind of `DelayQueue`.',
        'The choice of queue thus determines the behaviour under overload: wait, refuse, or grow. The next module takes this up with `ThreadPoolExecutor`, where you pass in the queue yourself. And if producers and consumers live in **different processes**, or if nothing may be lost, the in-memory queue ends and Kafka or RabbitMQ begins.'],
      c: ['key', 'newFixedThreadPool hides an unbounded queue. In production: ThreadPoolExecutor with a bounded one.'], on: ['queue', 'cons'], bad: ['prod'], o: { mem: { c: ['newFixedThreadPool    → LinkedBlockingQueue, unbounded', 'newCachedThreadPool   → SynchronousQueue, threads unbounded', 'newScheduledThreadPool → delay heap, unbounded'], hl: [0, 1] } }, note: 'new ThreadPoolExecutor(8, 8, 0, SECONDS, new ArrayBlockingQueue<>(200), …)', m: ['in pools', 'see step', 'policy'], hub: [['sys', 'message-queues'], ['kafka', 'kafka-vs-queues']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about blocking queues',
      p: ['“Write producer–consumer”: with a `BlockingQueue` in ten lines; after that, perhaps, by hand with a lock and two conditions. “How do you stop it?” Poison pill, one per consumer. “What happens if the queue is full?” It depends on the method; name all four groups. “Array or linked?” One lock against two, no garbage against nodes, limit compulsory against optional.',
        '“Why no `null`?” `poll()` returns `null` for “nothing there”. “Is the order kept with several consumers?” They **take** in order, but may finish in any order. If orders for the same customer must be processed one after the other, you need one queue per partition, chosen by `hash(customer) % n`: exactly the idea of Kafka’s partitions.'],
      c: ['key', 'FIFO holds for taking out, not for completion. Order per key → one queue per partition.'], on: ['queue', 'cons'], o: { mem: { c: ['C1 takes order 1 (slow)', 'C2 takes order 2 (quick) → finished first', 'order per customer: queue[hash % n]'], hl: [1, 2] } }, note: 'queues[Math.floorMod(customerId.hashCode(), n)].put(order)', m: ['FIFO', '-', '-'], hub: [['kafka', 'retries-ordering']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Blocking queues in one table',
      p: ['A `BlockingQueue` connects producers and consumers, waits for you, and transports data safely. The most important decision is the limit; the second, what happens when it is reached; the third, how the consumers end.',
        'This completes the toolbox of `java.util.concurrent`: locks, synchronizers, concurrent collections and queues. The next module uses them without your having to touch threads yourself: executors, futures and asynchronous chains.'],
      c: ['key', 'Bounded, with a deliberate answer to “full”, and with an orderly end.'], on: ['prod', 'queue', 'cons', 'slow'], note: 'put / take · offer / poll · drainTo · STOP', m: ['six types', 'set it', 'decide it'],
      table: [['Class', 'Capacity', 'Special feature'], ['ArrayBlockingQueue', 'fixed, compulsory', 'one lock, optional fairness'], ['LinkedBlockingQueue', 'optional', 'two locks'], ['SynchronousQueue', '0', 'direct handover'], ['PriorityBlockingQueue', 'unbounded', 'smallest first'], ['DelayQueue', 'unbounded', 'only what is due'], ['LinkedTransferQueue', 'unbounded', 'transfer waits for collection'], ['LinkedBlockingDeque', 'optional', 'both ends']] },
  ],
  code: { title: 'JAVA', name: 'Pipeline.java', noviz: true, local: 'it needs real threads', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    record Order(int id, int cents) { }
    static final Order STOP = new Order(-1, 0);                     // poison pill

    public static void main(String[] args) throws Exception {
        BlockingQueue<Order> queue = new ArrayBlockingQueue<>(10);
        int producers = 2, consumers = 3;
        LongAdder total = new LongAdder(), count = new LongAdder();
        AtomicInteger largest = new AtomicInteger();

        Thread[] ps = new Thread[producers], cs = new Thread[consumers];
        for (int p = 0; p < producers; p++) {
            int id = p;
            ps[p] = new Thread(() -> {
                try {
                    for (int i = 0; i < 500; i++) {
                        queue.put(new Order(id * 500 + i, 100));     // waits while the queue is full
                        largest.accumulateAndGet(queue.size(), Math::max);
                    }
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "producer-" + p);
        }
        for (int c = 0; c < consumers; c++) {
            cs[c] = new Thread(() -> {
                try {
                    for (Order o; (o = queue.take()) != STOP; ) { total.add(o.cents()); count.increment(); }
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "consumer-" + c);
        }
        for (Thread t : cs) t.start();
        for (Thread t : ps) t.start();
        for (Thread t : ps) t.join();                                // all orders are in the queue
        for (int c = 0; c < consumers; c++) queue.put(STOP);         // one pill per consumer
        for (Thread t : cs) t.join();
        System.out.println("orders " + count + ", cents " + total + ", never more than 10 queued: " + (largest.get() <= 10));

        // the four answers to “full”
        BlockingQueue<String> full = new ArrayBlockingQueue<>(1);
        full.put("a");
        System.out.println("offer: " + full.offer("b") + ", offer 20 ms: " + full.offer("b", 20, TimeUnit.MILLISECONDS));
        try { full.add("b"); } catch (IllegalStateException e) { System.out.println("add: " + e.getMessage()); }
        Thread waiting = new Thread(() -> { try { full.put("b"); } catch (InterruptedException e) { System.out.println("put: interrupted while waiting"); } });
        waiting.start();
        while (waiting.getState() != Thread.State.WAITING) Thread.sleep(1);
        waiting.interrupt();
        waiting.join();

        // batches: wait for the first, then take what is there
        BlockingQueue<Integer> events = new LinkedBlockingQueue<>(100);
        for (int i = 1; i <= 7; i++) events.put(i);
        while (!events.isEmpty()) {
            List<Integer> batch = new ArrayList<>(List.of(events.take()));
            events.drainTo(batch, 2);
            System.out.println("batch " + batch);
        }
    }
}`, out: `orders 1000, cents 100000, never more than 10 queued: true
offer: false, offer 20 ms: false
add: Queue full
put: interrupted while waiting
batch [1, 2, 3]
batch [4, 5, 6]
batch [7]` },
  codes: [
    { title: 'JAVA', name: 'SpecialQueues.java', noviz: true, local: 'it needs real threads and time limits', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    record Job(String name, int priority, long seq) { }
    record Reminder(String text, long due) implements Delayed {
        static Reminder in(String text, long millis) { return new Reminder(text, System.nanoTime() + millis * 1_000_000); }
        public long getDelay(TimeUnit unit) { return unit.convert(due - System.nanoTime(), TimeUnit.NANOSECONDS); }
        public int compareTo(Delayed o) { return Long.compare(due, ((Reminder) o).due); }
    }

    public static void main(String[] args) throws Exception {
        // no room at all: offer works only if somebody is waiting
        SynchronousQueue<String> hand = new SynchronousQueue<>();
        System.out.println("nobody waits: " + hand.offer("x"));
        Thread taker = new Thread(() -> { try { System.out.println("  taken: " + hand.take()); } catch (InterruptedException e) { } });
        taker.start();
        hand.put("parcel");                                       // returns when it has been taken
        taker.join();
        System.out.println("size " + hand.size() + ", peek " + hand.peek());

        // priority first, then order of arrival
        Comparator<Job> order = Comparator.comparingInt(Job::priority).thenComparingLong(Job::seq);
        BlockingQueue<Job> jobs = new PriorityBlockingQueue<>(11, order);
        jobs.add(new Job("report", 5, 1));
        jobs.add(new Job("alarm-1", 1, 2));
        jobs.add(new Job("mail", 3, 3));
        jobs.add(new Job("alarm-2", 1, 4));
        StringBuilder sb = new StringBuilder();
        while (!jobs.isEmpty()) sb.append(jobs.take().name()).append(' ');
        System.out.println(sb.toString().strip());

        // only what is due comes out
        DelayQueue<Reminder> reminders = new DelayQueue<>();
        reminders.add(Reminder.in("cancel order 7", 300));
        reminders.add(Reminder.in("retry mail", 100));
        System.out.println("due now: " + reminders.poll() + ", waiting: " + reminders.size());
        System.out.println(reminders.take().text() + ", then " + reminders.take().text());

        // transfer waits until the element has been collected
        LinkedTransferQueue<String> transfer = new LinkedTransferQueue<>();
        System.out.println("tryTransfer without a consumer: " + transfer.tryTransfer("a") + ", queue " + transfer);
        transfer.put("b");                                        // put only drops it off
        System.out.println("after put: " + transfer);
    }
}`, out: `nobody waits: false
  taken: parcel
size 0, peek null
alarm-1 alarm-2 mail report
due now: null, waiting: 2
retry mail, then cancel order 7
tryTransfer without a consumer: false, queue []
after put: [b]` },
  ],
  quiz: [
    ['What does `offer(x)` do with a full `ArrayBlockingQueue`?', ['It waits', 'It throws IllegalStateException', 'It overwrites the oldest element', 'It returns false at once'], 3, 'add throws, put waits. Ignoring the result of offer loses the element.'],
    ['Three consumers are to be stopped by a poison pill. How many pills are needed?', ['One', 'Three, or each puts it back', 'None, isEmpty() suffices', 'As many as there are producers'], 1, 'Each pill is taken by exactly one consumer.'],
    ['Why is `new LinkedBlockingQueue<>()` dangerous in production?', ['It is not thread-safe', 'It has the capacity 0', 'It is practically unbounded and can fill the memory', 'It loses elements'], 2, 'Always pass a capacity.'],
  ],
  cheat: ['add/remove throw · offer/poll return a value · put/take wait · with time limit.', 'Always bounded: capacity = throughput × tolerable waiting time.', 'ArrayBlockingQueue: one lock, fixed. LinkedBlockingQueue: two locks, limit optional.', 'SynchronousQueue: capacity 0, direct handover.', 'PriorityBlockingQueue and DelayQueue: unbounded, put never waits.', 'Shutdown: one poison pill per consumer, or interrupt.', 'drainTo for batches.', 'FIFO when taking, not when finishing.'],
}),
};
