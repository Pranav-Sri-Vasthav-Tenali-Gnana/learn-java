import { lesson } from '../mk.js';
export default {
'reactive-streams': lesson({
  min: 27,
  learn: ['Say what problem Reactive Streams solve, and which they do not', 'Name the four interfaces and the order of their signals', 'Explain backpressure as demand: request(n)', 'Write a correct Publisher and Subscriber with java.util.concurrent.Flow', 'Use SubmissionPublisher, and know what happens when its buffer is full', 'Know the rules of the specification that home-made code breaks'],
  met: ['Question', 'Signal', 'Trap'],
  boxes: [['pub', 'Publisher', 'server', 'has the data'], ['subn', 'Subscription', 'key', 'request(n), cancel()'], ['proc', 'Processor', 'filter', 'both at once'], ['buf', 'Buffer', 'layers', 'bounded!'], ['sub', 'Subscriber', 'user', 'onNext, onError, …']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'SIGNALS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who decides how fast the data flows?',
      p: ['A database can deliver 50 000 rows per second. The code that turns each row into a line of a report manages 5 000. Something has to happen with the other 45 000. With a **list** we wait until all rows are in memory, and a million rows end in an `OutOfMemoryError`. With a **queue** between two threads it is the same, only later: an unbounded queue grows until the memory is full.',
        'The answer is old: the slow side must be able to slow down the fast one. A `BlockingQueue` with a limit does this by **blocking** the producer’s thread. Reactive Streams do it without blocking anybody: the consumer says how many elements it can take, and the producer sends no more than that. This feedback is called **backpressure**, and it is the reason why the whole standard exists.'],
      c: ['key', 'Backpressure: the consumer tells the producer how much it may send.'], on: ['pub', 'sub'], bad: ['buf'], note: '50 000 rows/s → 5 000 rows/s', m: ['who sets the pace?', '—', 'unbounded queue'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'Pull and push', h: 'Iterator pulls, observer pushes, Reactive Streams do both',
      p: ['With an `Iterator` the consumer **pulls**: `next()` returns the next element, or waits for it, and while it waits the thread is occupied. With an observer (a button listener, a message callback) the producer **pushes**: no thread waits, but the consumer is flooded when it is too slow.',
        'Reactive Streams combine them. The consumer asks for `n` elements and goes on with other work; the producer pushes up to `n` elements when they are there. If the consumer is faster, the stream behaves like push; if it is slower, like pull. No thread waits in either case. That is all the magic, and it needs only four small interfaces.'],
      table: [['', 'One value', 'Many values'], ['blocking', '`T`', '`Iterable<T>`, `Stream<T>`'], ['not blocking', '`CompletableFuture<T>`', '`Publisher<T>`']],
      c: ['tip', 'A Publisher is to CompletableFuture what an Iterable is to a single value.'], on: ['pub', 'sub'], f: [['sub', 'pub', 'good', 'request(n)'], ['pub', 'sub', 'good', 'onNext ≤ n']], note: 'pull: next()   push: onNext(t)   both: request(n) → onNext × n', m: ['pull or push?', 'demand + push', 'waiting thread'] },
    { tag: 'CONCEPT', n: 'Four interfaces', h: 'Publisher, Subscriber, Subscription, Processor',
      p: ['`Publisher<T>` has a single method, `subscribe(Subscriber)`. `Subscriber<T>` has four: `onSubscribe(Subscription)`, `onNext(T)`, `onError(Throwable)`, `onComplete()`. `Subscription` is the wire between exactly one publisher and one subscriber: `request(long n)` and `cancel()`. A `Processor<T, R>` is a subscriber and a publisher at the same time, a stage in the middle.',
        'The interfaces exist twice. `org.reactivestreams` is the original library from 2015, used by Reactor, RxJava, R2DBC and the MongoDB driver. Since Java 9 the same four are nested in `java.util.concurrent.Flow`, with the same methods and meaning, but other types. `FlowAdapters` in the original library (or `JdkFlowAdapter` in Reactor) converts between them. The JDK itself uses `Flow` in the `HttpClient` for request and response bodies.'],
      c: ['key', 'Four interfaces, seven methods. The rules about them are the hard part.'], on: ['pub', 'subn', 'proc', 'sub'], o: { mem: { l: 'FLOW', c: ['subscribe', 'onSubscribe', 'onNext', 'onError', 'onComplete', 'request', 'cancel'], hl: [5, 6] } }, note: 'interface Subscription { void request(long n); void cancel(); }', m: ['which types?', '4 interfaces', 'mixing the two packages'] },
    { tag: 'CONCEPT', n: 'The protocol', h: 'The order of the signals never changes',
      p: ['`onSubscribe onNext* (onError | onComplete)?`: first exactly one `onSubscribe`, then none or many `onNext`, and at most one end signal. After the end nothing follows. The end signal may be missing, since a stream can be endless or cancelled. An error is a **signal** like the others, not a thrown exception, since the caller of `subscribe` is long gone when it happens.',
        'Two more rules make life easy for the subscriber. The signals arrive **one after another**, never two at the same time, even if they come from different threads, and with a happens-before relation between them; so a subscriber may use ordinary fields. And `null` is never an element: `onNext(null)` has to throw a `NullPointerException`. “No value” is expressed by completing without an element.'],
      c: ['warn', 'After onError or onComplete nothing follows. null is never an element.'], on: ['pub', 'sub'], f: [['pub', 'sub', 'good', 'signals']], o: { mem: { l: 'SIGNALS', c: ['onSubscribe', 'onNext a', 'onNext b', 'onComplete', '✗ onNext c'], hl: [4] } }, note: 'onSubscribe onNext* (onError | onComplete)?', m: ['what comes next?', 'fixed grammar', 'null, signals after the end'] },
    { tag: 'SOLUTION', n: 'A subscriber', h: 'Demand: request(1), request(n), request(MAX)',
      p: ['Without `request` nothing arrives. That is the most frequent mistake in a first subscriber: `onSubscribe` stores the subscription and forgets to ask. The usual form asks for one element in `onSubscribe` and for the next one at the end of each `onNext`. Demand **adds up**: `request(2)` and then `request(3)` allow five elements in total.',
        'One at a time is safe but costs a round trip for each element, which is expensive over a network. So one asks for a **batch**: 64 at the start, and when 48 have been processed, another 48. This way the pipe never runs dry. `Long.MAX_VALUE` means “without limit”: it switches backpressure off, which is right when the data is small or already in memory, such as adding up numbers.'],
      c: ['tip', 'No request, no data. Demand adds up.'], on: ['sub', 'subn'], f: [['sub', 'subn', 'good', 'request(2)'], ['subn', 'pub', 'good', '']], o: { mem: { l: 'DEMAND', c: ['request(2)', 'onNext 1', 'onNext 2', '… waits', 'request(2)', 'onNext 3'], hl: [3] } }, note: 'public void onNext(T t) { work(t); subscription.request(1); }', m: ['how many?', 'request(n)', 'request forgotten'] },
    { tag: 'SOLUTION', n: 'A publisher', h: 'Writing a publisher is harder than it looks',
      p: ['A naive publisher sends its elements in a loop in `subscribe`. It ignores the demand. The next version sends `n` elements in `request(n)`. But the subscriber calls `request(1)` from inside `onNext`, which calls `onNext`, which calls `request(1)`: with 10 000 elements the stack overflows. The specification asks for bounded recursion (rule 3.3).',
        'The correct version stores the demand in an `AtomicLong`. Whoever raises it from 0 becomes the one who sends, and runs a loop; every other call only adds to the number. This pattern is called a **drain loop**, and it is found in every operator of Reactor. It also guarantees that signals never overlap. You see it in the code of this lesson. The conclusion of most people is right: use a library, but understand the loop.'],
      c: ['key', 'Drain loop: only the call that raises the demand from 0 sends.'], on: ['pub', 'subn'], bad: ['pub'], o: { mem: { l: 'RECURSION', c: ['request(1)', 'onNext', 'request(1)', 'onNext', '…', 'StackOverflowError'], hl: [5] } }, note: 'if (demand.getAndAdd(n) != 0) return;   // someone is sending already', m: ['how to send?', 'loop + AtomicLong', 'recursion'] },
    { tag: 'CONCEPT', n: 'Cold and hot', h: 'Cold: each subscriber gets its own film. Hot: live television',
      p: ['A **cold** publisher starts anew for each subscriber: a database query, an HTTP call, a range of numbers. Nobody subscribes, nothing happens; two subscribers, two queries. A **hot** publisher produces independent of subscribers: mouse movements, stock prices, messages. Whoever comes later has missed the beginning.',
        'The difference explains many bugs. If a method returns a cold publisher and nobody subscribes, the order is **not** saved, and no error appears. If it is subscribed to twice, the order is saved twice. And backpressure works well with cold sources, since a query can wait, but not with hot ones: the stock price does not wait. For those a **strategy** is needed: buffer, drop, or keep only the latest.'],
      c: ['warn', 'Cold means: without subscribe nothing happens, with two subscribes it happens twice.'], on: ['pub', 'sub'], o: { mem: { l: 'COLD | HOT', c: ['query: A 1 2 3', 'query: B 1 2 3', 'prices: A 1 2 3', 'prices: B – – 3'], hl: [3] } }, note: 'publisher.subscribe(a); publisher.subscribe(b);   // two runs?', m: ['who starts it?', 'subscribe (cold)', 'two subscribers, two orders'] },
    { tag: 'SOLUTION', n: 'SubmissionPublisher', h: 'The publisher that the JDK brings along',
      p: ['`SubmissionPublisher<T>` is hot: `submit(x)` hands an element to all current subscribers. Each has its own bounded buffer (256 by default, `Flow.defaultBufferSize()`), and an executor calls `onNext`, by default the common ForkJoinPool. `close()` sends `onComplete` after the remaining elements.',
        'What if the buffer is full? `submit` **blocks** the caller until there is room: backpressure through waiting. `offer(x, onDrop)` does not block: it calls the handler, which can say whether to try once more, and otherwise drops the element; a negative result is the number of drops. `offer` with a timeout waits for some time. So the decision “wait, drop, or retry” is made at the place where the data is created.'],
      table: [['Method', 'Buffer full'], ['`submit(x)`', 'blocks the caller'], ['`offer(x, onDrop)`', 'drops at once (or one retry)'], ['`offer(x, 100, MILLISECONDS, onDrop)`', 'waits, then drops']],
      c: ['tip', 'submit waits, offer drops. There is no third way without memory.'], on: ['pub', 'buf', 'sub'], f: [['pub', 'buf', 'good', 'submit'], ['buf', 'sub', 'good', 'on demand']], o: { mem: { l: 'CAPACITY 4, DEMAND 0', c: ['1', '2', '3', '4', '5 ✗', '6 ✗'], hl: [4, 5] } }, note: 'try (var p = new SubmissionPublisher<Integer>(executor, 4)) { … }', m: ['buffer full?', 'submit | offer', 'blocked event loop'] },
    { tag: 'CONCEPT', n: 'Strategies', h: 'When the source cannot wait: buffer, drop, latest, error',
      p: ['A sensor sends 1 000 values per second whatever we do. If the consumer is slower **for a moment**, a bounded buffer helps. If it is slower **on average**, no buffer is large enough; one must do without something. Drop new values, drop old ones, keep only the latest (right for prices and positions), or combine several into one (sum, average).',
        'Or break off with an error: better a clear failure than silent loss, for example with payments. Which one is right is a question for the **business side**, not for the library. In a system with a network, backpressure passes through TCP: whoever does not read fills the receive window, and the sender has to stop. Reactor Netty connects the demand with exactly this mechanism.'],
      table: [['Data', 'Strategy'], ['short peaks', 'bounded buffer'], ['prices, positions', 'only the latest'], ['log lines, metrics', 'drop and count'], ['payments, orders', 'error or a durable queue (Kafka)']],
      c: ['key', 'A buffer helps against peaks, never against a consumer that is too slow on average.'], on: ['pub', 'buf'], bad: ['buf'], note: 'fast source + slow sink = wait | drop | merge | fail', m: ['source cannot wait', 'a strategy', 'larger buffer'] },
    { tag: 'SOLUTION', n: 'Operators', h: 'Operators in between: map, filter, take',
      p: ['A stage in the middle is a subscriber of the one above and a publisher for the one below. `map` passes each demand on unchanged, one in, one out. `filter` is more interesting: if an element is dropped, the one below has still not got what it asked for, so the stage itself has to call `request(1)` above. If this is forgotten, the stream **hangs** without an error.',
        '`take(3)` cancels the subscription above after the third element and completes below. So it can end an infinite source. Notice the direction: data and end signals flow **down**, demand and cancellation flow **up**. The whole of Reactor consists of such stages, some hundred of them, tested and optimised. The next lesson uses them.'],
      c: ['warn', 'A filter that drops an element must ask for a replacement, or the stream hangs.'], on: ['pub', 'proc', 'sub'], f: [['sub', 'proc', 'good', 'request'], ['proc', 'pub', 'good', 'request'], ['pub', 'proc', 'good', 'onNext']], note: 'if (test.test(t)) down.onNext(t); else up.request(1);', m: ['in the middle?', 'demand up, data down', 'filter without request'] },
    { tag: 'PROBLEM', n: 'Broken rules', h: 'Six rules that home-made code breaks',
      p: ['The specification has about forty rules, numbered like 2.12 or 3.9. These are the ones that hurt in practice. A demand of zero or less has to end in `onError` with an `IllegalArgumentException` (3.9). `cancel()` may be called any number of times and from any thread (3.5, 3.7), and after it some elements that are already on the way may still arrive (2.8).',
        'A subscriber object is for **one** subscription; a second `onSubscribe` has to be cancelled (2.5). Methods of the subscriber must not throw (2.13), errors belong into `onError`. And no signal may block the calling thread for long (2.2), since it may be the thread that serves a thousand others. There is a test kit, the **TCK**, that checks a publisher against all rules. Anyone who offers one in a library should run it.'],
      table: [['Rule', 'Says'], ['1.1', 'never more `onNext` than requested'], ['1.3', 'signals one after another'], ['2.13', 'null → `NullPointerException`; do not throw otherwise'], ['3.3', 'no unbounded recursion'], ['3.9', '`request(n ≤ 0)` → `onError(IllegalArgumentException)`'], ['3.17', '`Long.MAX_VALUE` = without limit']],
      c: ['tip', 'Do not write publishers yourself for production. If you must, run the TCK.'], on: ['pub', 'subn', 'sub'], note: 'reactive-streams-tck: PublisherVerification<T>', m: ['is it correct?', 'about 40 rules, TCK', 'own implementation'] },
    { tag: 'CONCEPT', n: 'What it is not', h: 'Reactive does not mean faster',
      p: ['A single request does not become faster: the database takes as long as before, and the additional stages cost a little. What improves is the number of requests that **wait at the same time** with few threads. A thread per request with 200 threads and a service that answers after 1 s manages 200 requests per second; with non-blocking calls a handful of threads can hold ten thousand open.',
        'Since Java 21, **virtual threads** give the same with ordinary blocking code. They have no demand, but a `BlockingQueue` or a `Semaphore` does this job there. The last lesson of this module compares both. Reactive Streams remain strong where data really **flows**: streaming, server-sent events, many sources combined, cancellation through the whole chain. And they are built into libraries that you use anyway.'],
      c: ['key', 'Reactive saves threads while waiting. It does not save time for a single request.'], on: ['pub', 'sub'], o: { mem: { l: '1 s PER CALL', c: ['200 threads: 200 req/s', '8 threads, not blocking: 10 000 open', 'virtual threads: 10 000 open'], hl: [0] } }, note: 'throughput = open requests / latency', m: ['why at all?', 'few threads, much waiting', '“faster”'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Questions you should be able to answer',
      p: ['Interviewers like to start with “What is backpressure?” and go on until you no longer know. Always answer with the **mechanism** (`request(n)`), a number, and what happens if the source cannot wait. Whoever only says “the consumer can slow down the producer” has given half the answer.',
        'The second favourite is the comparison with `java.util.stream.Stream`: that is synchronous, pulls, runs once and knows no time. A publisher is asynchronous, can be subscribed to several times (if cold), can fail in the middle, and knows cancellation.'],
      table: [['Question', 'Short answer'], ['Stream or Publisher?', 'pull and synchronous | asynchronous with demand'], ['Flow or org.reactivestreams?', 'same interfaces, `FlowAdapters` between them'], ['Subscriber gets nothing. Why?', 'no `request`, or nobody subscribed'], ['Why AtomicLong for demand?', '`request` may come from any thread'], ['Does cancel stop at once?', 'no, elements on the way may still arrive'], ['Where in the JDK?', '`HttpClient` body handlers, `SubmissionPublisher`']],
      c: ['tip', 'Backpressure = request(n) + a strategy for sources that cannot wait.'], on: ['pub', 'subn', 'sub'], note: '“What if the consumer is slower forever?”', m: ['—', 'mechanism + number', 'half an answer'] },
    { tag: 'RECAP', n: 'Rules', h: 'Reactive Streams on one page',
      p: ['Four interfaces, one grammar of signals, and one idea: the consumer gives credit, the producer spends it. Data flows down, demand and cancellation flow up. Cold publishers start with `subscribe`, hot ones do not care. Buffers are always bounded.',
        'You have now seen how much work a correct `filter` is. The next lesson leaves this level: Reactor’s `Mono` and `Flux` bring the finished stages, and the art lies in choosing the right one.'],
      table: [['Need', 'Take'], ['one value later', '`CompletableFuture` or `Mono`'], ['many values with demand', '`Publisher` / `Flux`'], ['publisher in plain JDK', '`SubmissionPublisher`'], ['streamed HTTP body', '`HttpClient` + `BodySubscribers`'], ['convert', '`FlowAdapters`, `JdkFlowAdapter`']],
      c: ['key', 'Credit up, data down, buffers bounded.'], on: ['pub', 'subn', 'proc', 'buf', 'sub'], note: 'subscribe → onSubscribe → request(n) → onNext × ≤ n → onComplete', m: ['who sets the pace?', 'the subscriber', '—'] },
  ],
  code: { title: 'JAVA', name: 'RangeDemo.java', noviz: true, note: 'A correct publisher with a drain loop, watched by a subscriber that asks for two at a time; then 100 000 elements with request(1) without a stack overflow.', src: `import java.util.concurrent.Flow.*;
import java.util.concurrent.atomic.AtomicLong;

class Range implements Publisher<Integer> {
    private final int from, to;
    Range(int from, int count) { this.from = from; this.to = from + count; }
    @Override public void subscribe(Subscriber<? super Integer> s) { s.onSubscribe(new Sub(s)); }

    private class Sub implements Subscription {
        private final Subscriber<? super Integer> out;
        private final AtomicLong demand = new AtomicLong();
        private int next = from;
        private volatile boolean done;
        Sub(Subscriber<? super Integer> out) { this.out = out; }

        @Override public void request(long n) {
            if (done) return;
            if (n <= 0) { done = true; out.onError(new IllegalArgumentException("rule 3.9: demand must be positive, was " + n)); return; }
            long before = demand.getAndUpdate(d -> d + n < 0 ? Long.MAX_VALUE : d + n);
            if (before == 0) drain();                            // otherwise a loop is running already and will see the new demand
        }
        private void drain() {
            long sent = 0, allowed = demand.get();
            while (true) {
                while (sent < allowed && next < to) {
                    if (done) return;
                    out.onNext(next++);
                    sent++;
                }
                if (done) return;
                if (next == to) { done = true; out.onComplete(); return; }
                allowed = demand.get();
                if (sent == allowed) {
                    allowed = demand.addAndGet(-sent);
                    sent = 0;
                    if (allowed == 0) return;                    // no credit left: stop, no thread waits
                }
            }
        }
        @Override public void cancel() { done = true; }
    }
}

class Printer implements Subscriber<Integer> {
    private final int batch, stopAfter;
    private int seen;
    private Subscription up;
    Printer(int batch, int stopAfter) { this.batch = batch; this.stopAfter = stopAfter; }
    @Override public void onSubscribe(Subscription s) { up = s; System.out.println("onSubscribe, request " + batch); s.request(batch); }
    @Override public void onNext(Integer i) {
        System.out.println("  onNext " + i);
        seen++;
        if (seen == stopAfter) { System.out.println("cancel"); up.cancel(); }
        else if (seen % batch == 0) { System.out.println("request " + batch); up.request(batch); }
    }
    @Override public void onError(Throwable t) { System.out.println("onError " + t.getMessage()); }
    @Override public void onComplete() { System.out.println("onComplete"); }
}

public class RangeDemo {
    public static void main(String[] args) {
        new Range(1, 5).subscribe(new Printer(2, -1));
        System.out.println("-- cancelled after 3");
        new Range(1, 1_000_000).subscribe(new Printer(2, 3));
        System.out.println("-- wrong demand");
        new Range(1, 5).subscribe(new Printer(0, -1));

        long[] sum = new long[1];
        new Range(1, 100_000).subscribe(new Subscriber<>() {
            Subscription s;
            public void onSubscribe(Subscription s) { this.s = s; s.request(1); }
            public void onNext(Integer i) { sum[0] += i; s.request(1); }
            public void onError(Throwable t) { }
            public void onComplete() { System.out.println("-- 100000 times request(1): sum " + sum[0]); }
        });
    }
}
`, out: `onSubscribe, request 2
  onNext 1
  onNext 2
request 2
  onNext 3
  onNext 4
request 2
  onNext 5
onComplete
-- cancelled after 3
onSubscribe, request 2
  onNext 1
  onNext 2
request 2
  onNext 3
cancel
-- wrong demand
onSubscribe, request 0
onError rule 3.9: demand must be positive, was 0
-- 100000 times request(1): sum 5000050000` },
  codes: [
    { title: 'JAVA', name: 'Submission.java', noviz: true, note: 'SubmissionPublisher with a buffer of 4: offer drops when nobody asks, submit waits. The number of elements that arrive shows it.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.Flow.*;

class Collector implements Subscriber<Integer> {
    final List<Integer> got = Collections.synchronizedList(new ArrayList<>());
    final CountDownLatch ready = new CountDownLatch(1), end = new CountDownLatch(1);
    private final long first, again;
    volatile Subscription up;
    Collector(long first, long again) { this.first = first; this.again = again; }
    public void onSubscribe(Subscription s) { up = s; if (first > 0) s.request(first); ready.countDown(); }
    public void onNext(Integer i) { got.add(i); if (again > 0) up.request(again); }
    public void onError(Throwable t) { end.countDown(); }
    public void onComplete() { end.countDown(); }
}

public class Submission {
    public static void main(String[] args) throws Exception {
        System.out.println("default buffer: " + Flow.defaultBufferSize());

        Collector lazy = new Collector(0, 0);                         // subscribes, but asks for nothing
        List<Integer> dropped = new ArrayList<>();
        try (var p = new SubmissionPublisher<Integer>(ForkJoinPool.commonPool(), 4)) {
            p.subscribe(lazy);
            lazy.ready.await();
            for (int i = 1; i <= 10; i++) p.offer(i, (s, x) -> { dropped.add(x); return false; });
            System.out.println("offer:  dropped " + dropped + ", waiting in the buffer " + p.estimateMaximumLag());
            lazy.up.request(Long.MAX_VALUE);
        }
        lazy.end.await();
        System.out.println("        after request(MAX) arrived " + lazy.got);

        Collector steady = new Collector(1, 1);
        try (var p = new SubmissionPublisher<Integer>(ForkJoinPool.commonPool(), 4)) {
            p.subscribe(steady);
            for (int i = 1; i <= 1000; i++) p.submit(i);              // waits when four elements are not yet taken
        }
        steady.end.await();
        System.out.println("submit: arrived " + steady.got.size() + ", in order " + steady.got.equals(java.util.stream.IntStream.rangeClosed(1, 1000).boxed().toList()));

        Collector early = new Collector(Long.MAX_VALUE, 0), late = new Collector(Long.MAX_VALUE, 0);
        try (var p = new SubmissionPublisher<Integer>()) {            // hot: who comes late has missed something
            p.subscribe(early);
            p.submit(1); p.submit(2);
            p.subscribe(late);
            p.submit(3);
        }
        early.end.await(); late.end.await();
        System.out.println("hot:    early " + early.got + ", late " + late.got);
    }
}
`, out: `default buffer: 256
offer:  dropped [5, 6, 7, 8, 9, 10], waiting in the buffer 4
        after request(MAX) arrived [1, 2, 3, 4]
submit: arrived 1000, in order true
hot:    early [1, 2, 3], late [3]` },
    { title: 'JAVA', name: 'Operators.java', noviz: true, note: 'map, filter and take as stages: demand travels up, data travels down. The log shows how filter asks for replacements and take ends an infinite source.', src: `import java.util.concurrent.Flow.*;
import java.util.function.*;

abstract class Stage<A, B> implements Subscriber<A>, Subscription {
    protected final Subscriber<? super B> down;
    protected Subscription up;
    Stage(Subscriber<? super B> down) { this.down = down; }
    public void onSubscribe(Subscription s) { up = s; down.onSubscribe(this); }
    public void onError(Throwable t) { down.onError(t); }
    public void onComplete() { down.onComplete(); }
    public void request(long n) { up.request(n); }
    public void cancel() { up.cancel(); }
}

public class Operators {
    /** 1, 2, 3, … without end; logs what is asked of it. */
    static Publisher<Integer> naturals() {
        return s -> s.onSubscribe(new Subscription() {
            int next = 1; long demand; boolean running, cancelled;
            public void request(long n) {
                System.out.println("      source: request " + n);
                demand += n;
                if (running) return;
                running = true;
                while (demand > 0 && !cancelled) { demand--; s.onNext(next++); }
                running = false;
            }
            public void cancel() { cancelled = true; System.out.println("      source: cancel"); }
        });
    }
    static <A, B> Publisher<B> map(Publisher<A> p, Function<A, B> f) {
        return s -> p.subscribe(new Stage<A, B>(s) { public void onNext(A a) { down.onNext(f.apply(a)); } });
    }
    static <A> Publisher<A> filter(Publisher<A> p, Predicate<A> test) {
        return s -> p.subscribe(new Stage<A, A>(s) {
            public void onNext(A a) { if (test.test(a)) down.onNext(a); else up.request(1); }     // ask for a replacement
        });
    }
    static <A> Publisher<A> take(Publisher<A> p, int n) {
        return s -> p.subscribe(new Stage<A, A>(s) {
            int left = n;
            public void onNext(A a) {
                if (left == 0) return;
                left--;
                down.onNext(a);
                if (left == 0) { up.cancel(); down.onComplete(); }
            }
        });
    }
    public static void main(String[] args) {
        take(map(filter(naturals(), i -> i % 3 == 0), i -> "#" + i), 2).subscribe(new Subscriber<String>() {
            Subscription up;
            public void onSubscribe(Subscription s) { up = s; s.request(1); }
            public void onNext(String t) { System.out.println("got " + t); up.request(1); }
            public void onError(Throwable t) { System.out.println(t); }
            public void onComplete() { System.out.println("complete"); }
        });
    }
}
`, out: `      source: request 1
      source: request 1
      source: request 1
got #3
      source: request 1
      source: request 1
      source: request 1
got #6
      source: request 1
      source: cancel
complete` },
  ],
  quiz: [
    ['A subscriber stores the subscription in `onSubscribe` and does nothing else. What arrives?', ['Everything', 'Nothing', 'One element', 'An error'], 1, 'Without request there is no demand, so the publisher may not send.'],
    ['Which source needs a strategy such as “drop” or “latest”?', ['A database query', 'A range of numbers', 'Stock prices', 'A file'], 2, 'A hot source cannot wait for the demand.'],
    ['What must a `filter` stage do when it drops an element?', ['Nothing', 'Send null', 'Cancel', 'Request one more from above'], 3, 'The subscriber below has not received what it asked for.'],
  ],
  cheat: ['`onSubscribe onNext* (onError | onComplete)?`', 'No `request(n)`, no data; demand adds up; `Long.MAX_VALUE` = no limit.', 'Data and end flow down, demand and cancel flow up.', 'Cold: starts per subscriber. Hot: runs anyway.', '`SubmissionPublisher`: `submit` blocks, `offer` drops; buffer 256.', 'Drain loop: only who raises the demand from 0 sends.', 'A buffer helps against peaks, not against a slow consumer.', '`java.util.concurrent.Flow` = `org.reactivestreams`; convert with `FlowAdapters`.'],
}),
'reactor-operators': lesson({
  min: 29,
  learn: ['Create Mono and Flux without starting work too early', 'Choose between map, flatMap, concatMap, flatMapSequential and switchMap', 'Combine sources with zip, merge and concat', 'Handle “empty” as carefully as “error”', 'Recover from errors: resume, retry with backoff, timeout', 'Read a chain and say when it runs, and how often'],
  met: ['Need', 'Operator', 'Trap'],
  boxes: [['src', 'Source', 'db', 'Mono, Flux'], ['one', 'map', 'filter', 'T → R'], ['many', 'flatMap', 'graph', 'T → Publisher<R>'], ['join', 'zip, merge', 'layers', 'several sources'], ['err', 'onError…', 'shield', 'retry, fallback'], ['sub', 'subscribe', 'user', 'now it runs']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ON THE LINE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three calls, one page: how do you write it without waiting?',
      p: ['An order page needs the order, the customer and some recommendations. Order and customer are fetched at the same time, the recommendations may be missing, and the whole must not take longer than a second. With threads you would write futures, a timeout, two `try` blocks, and hope that nothing keeps running when the customer closes the page.',
        '**Project Reactor** is the library that Spring uses for this. It implements Reactive Streams from the previous lesson and offers two types: `Mono<T>` for zero or one element, `Flux<T>` for zero to many. The rest is a large box of operators. You do not need all of them, about thirty are enough. This lesson sorts them by the question that they answer.'],
      c: ['key', 'Mono: 0 or 1 element. Flux: 0 to n. Everything else is operators.'], on: ['src', 'join', 'sub'], note: 'Mono.zip(order, customer).timeout(ofSeconds(1))', m: ['3 calls at once?', '—', 'futures by hand'], hub: [['sys', 'backpressure']] },
    { tag: 'CONCEPT', n: 'A plan, not a result', h: 'A chain is a recipe. It runs when somebody subscribes',
      p: ['`flux.map(f).filter(g)` calculates nothing. Each operator returns a **new** object that remembers the one above. Only `subscribe()` sends a signal up to the source, and the data begins to flow. So there are two times: **assembly**, when the chain is built, and **subscription**, when it runs. In WebFlux you never call `subscribe` yourself, the framework does.',
        'From this follow the two classic mistakes. `flux.map(f); return flux;` loses the mapping, because operators do not change the object, exactly as with `String`. And `saveAudit(order);` as a line of its own does nothing at all if the method returns a `Mono`: nobody subscribes. The call has to become part of the chain, `return save(order).then(saveAudit(order))`.'],
      c: ['warn', 'A Mono that nobody subscribes to does nothing, and says nothing.'], on: ['src', 'sub'], f: [['sub', 'src', 'good', 'subscribe']], o: { mem: { l: 'TIMES', c: ['assembly: build', 'subscription: run', 'data flows'], hl: [1] } }, note: 'Nothing happens until you subscribe', m: ['when does it run?', 'subscribe', 'result ignored'] },
    { tag: 'CONCEPT', n: 'Create', h: 'just, fromCallable, defer: when is the value calculated?',
      p: ['`Mono.just(load())` calls `load()` **immediately**, while the chain is being built: Java evaluates arguments first. The value is then fixed for all subscribers. `Mono.fromCallable(() -> load())` calls it on each subscription, and turns an exception into `onError`. `Mono.defer(() -> repo.find(id))` does the same for a method that returns a `Mono` itself.',
        '`Mono.just(LocalTime.now())` in a field therefore shows the time of the start for ever. Further sources: `Flux.fromIterable`, `Flux.range`, `Flux.interval` (hot-looking, but cold: each subscriber gets its own clock), `Mono.fromFuture(() -> …)` with a supplier, `Flux.generate` for step by step with backpressure, `Flux.create` for callbacks, with a strategy for overflow. `null` is forbidden everywhere: `Mono.justOrEmpty(x)`.'],
      table: [['Source', 'Work happens'], ['`Mono.just(x())`', 'at once, one time'], ['`Mono.fromCallable(() -> x())`', 'per subscription'], ['`Mono.defer(() -> mono())`', 'per subscription'], ['`Flux.create(sink -> …)`', 'callbacks, `OverflowStrategy`'], ['`Flux.generate`', 'one element per demand']],
      c: ['warn', 'Mono.just(load()) runs load() even if nobody subscribes.'], on: ['src'], bad: ['src'], note: 'Mono.fromCallable(() -> clock.instant())', m: ['when calculated?', 'defer, fromCallable', 'just(work())'] },
    { tag: 'SOLUTION', n: 'map or flatMap', h: 'map for values, flatMap for further asynchronous calls',
      p: ['`map(f)` changes each element synchronously: price to text. If `f` itself returns a `Mono`, for example a database call, `map` gives a `Mono<Mono<Customer>>`, and the inner one is never subscribed to. `flatMap(f)` **subscribes** to the inner publisher and passes its elements on. It is the same distinction as `thenApply` and `thenCompose`.',
        'If the function may find nothing, use `mapNotNull`, or `handle` for “map, drop or fail” in one step; a `null` from `map` is a `NullPointerException`. And no blocking work in `map`: it runs on the thread that delivers the element, usually an event loop thread that serves thousands of connections. What to do instead is shown in the next lesson.'],
      c: ['key', 'Function returns a value: map. Function returns a Publisher: flatMap.'], on: ['one', 'many'], f: [['src', 'one', 'good', 'T'], ['one', 'many', 'good', 'R']], note: '.map(Order::customerId).flatMap(customers::findById)', m: ['value or call?', 'map | flatMap', 'Mono<Mono<T>>'] },
    { tag: 'CONCEPT', n: 'Four flatMaps', h: 'flatMap, concatMap, flatMapSequential, switchMap',
      p: ['A `Flux` with ids, one call for each. `flatMap` starts up to 256 calls **at once** and passes on results as they arrive, so the order is lost. `concatMap` starts the second only when the first has finished: order kept, no concurrency. `flatMapSequential` starts them together and sorts the results into the original order by holding back what is too early.',
        '`switchMap` cancels the running call as soon as a new element comes: the search field that suggests while you type, where only the last text counts. And always set the **number** of parallel calls: `flatMap(this::call, 8)`. 256 calls at once to a service with 20 database connections are an attack, not an optimisation.'],
      table: [['Operator', 'Parallel', 'Order'], ['`flatMap(f, 8)`', 'yes, up to 8', 'as they finish'], ['`concatMap(f)`', 'no', 'kept'], ['`flatMapSequential(f, 8)`', 'yes', 'kept (buffers)'], ['`switchMap(f)`', 'only the newest', 'older ones cancelled']],
      c: ['warn', 'flatMap without a number means 256 calls at the same time.'], on: ['many'], f: [['src', 'many', 'good', 'ids'], ['many', 'sub', 'good', '']], o: { mem: { l: 'A 300 ms, B 100 ms, C 250 ms', c: ['flatMap: B C A', 'concatMap: A B C', 'sequential: A B C', 'switchMap: C'], hl: [0] } }, note: 'ids.flatMap(this::load, 8)', m: ['order or speed?', 'concatMap | flatMap(f, n)', '256 at once'] },
    { tag: 'SOLUTION', n: 'Combine', h: 'zip waits for all, merge mixes, concat queues',
      p: ['`Mono.zip(a, b)` subscribes to both at once and gives a `Tuple2` when both are there: total time is the slower one, not the sum. The trap: if **one** is empty, the result is empty and the others are cancelled. An error in one cancels the others as well. So each source that may be missing gets a `defaultIfEmpty` **before** the zip.',
        'For several streams: `merge` subscribes to all and mixes as elements arrive; `concat` takes the first completely and then the second; `combineLatest` gives a new pair whenever one of them changes. `Flux.zip` pairs the first with the first, the second with the second, and ends with the shorter one. For “b only after a, and only b’s result”: `a.then(b)`.'],
      table: [['Need', 'Operator'], ['several results for one page', '`Mono.zip`'], ['mix event streams', '`Flux.merge`'], ['cache first, then database', '`Flux.concat(…).next()`'], ['latest price × latest rate', '`Flux.combineLatest`'], ['b after a', '`a.then(b)`, `a.thenMany(b)`']],
      c: ['warn', 'One empty Mono makes the whole zip empty.'], on: ['join'], f: [['src', 'join', 'good', 'a, b'], ['join', 'sub', 'good', 'Tuple2']], o: { mem: { l: 'ZIP', c: ['order ✓', 'customer ✓', 'tips: empty', '→ nothing!'], hl: [3] } }, note: 'Mono.zip(order, customer, tips.defaultIfEmpty(List.of()))', m: ['several sources?', 'zip, merge, concat', 'empty swallows all'] },
    { tag: 'PROBLEM', n: 'Empty', h: 'Empty is neither null nor an error',
      p: ['`repository.findById(7)` finds nothing: the `Mono` completes without an element. All `map` and `flatMap` below it are **skipped**, and the chain ends quietly. The controller answers 200 with an empty body, although 404 would be right. So decide at the point where you know what empty means: `switchIfEmpty(Mono.error(new NotFound(id)))` or `defaultIfEmpty(…)`.',
        'Two traps. First, the argument of `switchIfEmpty(create(order))` is **evaluated immediately**: if `create` does work before it returns its `Mono`, this happens even if an element exists. `Mono.defer(() -> create(order))` helps. Second, `Mono<Void>` is always empty: `save(x).flatMap(v -> next())` never runs `next`. After a `Mono<Void>` comes `then(next())`.'],
      c: ['warn', 'flatMap after Mono<Void> never runs. Use then.'], on: ['src', 'many'], bad: ['many'], o: { mem: { l: 'findById(7)', c: ['onComplete', 'map skipped', 'flatMap skipped', '200 without a body'], hl: [3] } }, note: '.switchIfEmpty(Mono.error(() -> new NotFound(id)))', m: ['nothing found?', 'switchIfEmpty', 'silent 200'] },
    { tag: 'SOLUTION', n: 'Errors', h: 'An error ends the stream; you can only continue with another one',
      p: ['An exception in an operator becomes `onError`, skips everything down to the next error operator, and **ends** the stream: after the third of ten elements fails, four to ten do not come. `onErrorReturn(value)` replaces the error by a value, `onErrorResume(e -> other)` by another publisher, such as a cache; `onErrorMap` translates the exception; `onErrorComplete` makes it empty.',
        'If only **one element** should fail and the others go on, the error handling belongs **inside**: `flatMap(id -> load(id).onErrorResume(e -> Mono.empty()))`. That is the most important line of this step. `onErrorContinue` looks like a shortcut, but only works with operators that support it, and changes the behaviour of operators above; the documentation advises against it. `doOnError` only observes, the error goes on.'],
      c: ['key', 'Handle the error inside flatMap, and the other elements go on.'], on: ['err', 'many'], f: [['many', 'err', 'bad', 'onError'], ['err', 'sub', 'good', 'fallback']], o: { mem: { l: 'ids 1 2 3 4, 3 fails', c: ['outside: 1 2 fallback', 'inside: 1 2 4'], hl: [1] } }, note: '.flatMap(id -> load(id).onErrorResume(e -> Mono.empty()))', m: ['what now?', 'onErrorResume', 'outside instead of inside'] },
    { tag: 'SOLUTION', n: 'Retry, timeout', h: 'Trying again means subscribing again',
      p: ['`retry(3)` subscribes to the source once more after an error, up to three times, so there are up to **four** attempts. This works only with a cold source; a `Mono.just(result())` has nothing to repeat. In practice never without a pause: `retryWhen(Retry.backoff(3, ofMillis(200)).jitter(0.5).filter(this::temporary))`. The filter matters, since a 400 stays a 400 however often you ask.',
        '`timeout(ofSeconds(1))` produces a `TimeoutException` when the next element takes too long, and **cancels** the call above. The order decides: `call.timeout(1 s).retryWhen(3×)` limits each attempt, `call.retryWhen(3×).timeout(1 s)` the whole. Usually you want both. And repeat only what is idempotent; the shop lesson has shown why.'],
      c: ['tip', 'timeout before retry: per attempt. timeout after retry: for all together.'], on: ['err', 'src'], f: [['err', 'src', 'bad', 'subscribe again']], o: { mem: { l: 'retry(3)', c: ['1. fails', '2. fails', '3. fails', '4. success or error'], hl: [3] } }, note: '.timeout(ofMillis(500)).retryWhen(Retry.backoff(3, ofMillis(100)))', m: ['once more?', 'retryWhen + backoff', 'retry of a POST'] },
    { tag: 'CONCEPT', n: 'Side effects', h: 'doOnNext to look, not to work',
      p: ['`doOnNext`, `doOnError`, `doOnSubscribe`, `doFinally` watch the stream without changing it: logs, counters, closing something. `doFinally` runs with success, error **and** cancel, which is the case people forget. What must not be in there: a call that returns a `Mono`. `doOnNext(o -> audit.save(o))` creates a `Mono` that nobody subscribes to.',
        'For resources there is `Flux.usingWhen(open, use, close)`: it closes asynchronously and also on cancel; transactions are built on it. For looking into a chain, `log()` prints every signal including `request` and `cancel`; it is the quickest way to understand what a chain does.'],
      c: ['warn', 'doOnNext(o -> repo.save(o)) saves nothing.'], on: ['one', 'sub'], bad: ['one'], note: '.delayUntil(audit::save)   // waits, and keeps the element', m: ['just look?', 'doOn…, log()', 'Mono in doOnNext'] },
    { tag: 'CONCEPT', n: 'Collect', h: 'From many to one, and into groups',
      p: ['`collectList()` turns a `Flux<T>` into a `Mono<List<T>>`: convenient, but everything is then in memory. `reduce` gives one result at the end, `scan` each intermediate one. `buffer(100)` forms lists of 100, ideal for batch inserts; `bufferTimeout(100, ofMillis(50))` in addition does not wait longer than 50 ms for a full list. `window` is the same with a `Flux` instead of a list.',
        '`groupBy(key)` splits a stream into streams per key. Attention: each group must be subscribed to, and there must be fewer groups than the concurrency of the `flatMap` that follows, otherwise the stream **hangs**. For a customer id as key, `groupBy` is therefore wrong. `distinct()` remembers all elements seen, also a memory leak with an endless stream; `distinctUntilChanged()` remembers one.'],
      table: [['Need', 'Operator'], ['all in one list', '`collectList` (bounded sources only)'], ['batch insert', '`buffer(100)`, `bufferTimeout`'], ['running total', '`scan`'], ['only changes', '`distinctUntilChanged`']],
      c: ['tip', 'buffer(100).concatMap(repo::saveBatch) is the usual form for imports.'], on: ['src', 'join'], note: 'rows.buffer(100).concatMap(repo::insertAll)', m: ['many into one?', 'collectList, buffer', 'endless + collectList'] },
    { tag: 'CONCEPT', n: 'Share', h: 'One call for several subscribers',
      p: ['Two subscribers on a cold `Mono` cause two HTTP calls. `cache()` remembers the result: the first subscriber triggers the call, all later ones get the stored signal; `cache(ofMinutes(5))` with an end. Attention: errors are remembered too, unless you use the variant with a separate time per value, error and empty. For a `Flux`, `share()` lets several take part in one running source, but late ones miss the beginning.',
        'If you want to send something into a stream yourself, for example from a message listener, take a **sink**: `Sinks.many().multicast().onBackpressureBuffer()`. `tryEmitNext` returns a result that must be checked, since the sink may be full or have no subscriber. The older `EmitterProcessor` and its siblings no longer exist.'],
      c: ['warn', 'cache() also remembers an error, for ever.'], on: ['src', 'sub'], f: [['src', 'sub', 'good', '1 × for all']], note: 'Mono<Rates> rates = client.load().cache(Duration.ofMinutes(5));', m: ['how often?', 'cache, share, Sinks', 'cached error'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Questions with chains',
      p: ['Usually you are shown a short chain and asked “What does it print?” or “What is wrong?”. Go through it with three questions: Who subscribes, and how often? What happens with **empty**? What happens with an **error**? Nine out of ten mistakes are found this way.',
        'The next favourite is `flatMap` versus `concatMap`. Name order, concurrency and the default of 256, and you have more than most candidates.'],
      table: [['Chain', 'What is wrong'], ['`repo.save(x); return ok();`', 'nobody subscribes to `save`'], ['`voidMono.flatMap(v -> b)`', '`b` never runs → `then(b)`'], ['`x.switchIfEmpty(create())`', '`create()` runs at once → `defer`'], ['`flux.flatMap(f).retry()`', 'starts everything again, results doubled'], ['`mono.block()` in a controller', '`IllegalStateException` on event loop threads'], ['`map(x -> null)`', 'NullPointerException → `mapNotNull`']],
      c: ['tip', 'Three questions: who subscribes, what if empty, what if error?'], on: ['src', 'many', 'err', 'sub'], note: '“What does this chain print?”', m: ['—', '3 questions', 'only the good case'] },
    { tag: 'RECAP', n: 'Rules', h: 'Reactor on one page',
      p: ['A chain is a plan, run by `subscribe`. Values with `map`, calls with `flatMap` and a number, order with `concatMap`. `zip` for one page from several sources, with a default for everything that may be missing. Errors are handled inside, next to the call that fails.',
        'One question we have avoided: on which **thread** does all this run? By default on the one that delivers the element. The next lesson shows how to change that, how a user name travels along without a `ThreadLocal`, and how such chains are tested.'],
      table: [['Question', 'Operator'], ['change a value', '`map`'], ['call per element', '`flatMap(f, n)` / `concatMap`'], ['nothing there', '`switchIfEmpty(defer)`'], ['fallback', '`onErrorResume`'], ['again', '`retryWhen(backoff)`'], ['several at once', '`zip`']],
      c: ['key', 'Plan, subscribe, empty, error: with these four words you can read any chain.'], on: ['src', 'one', 'many', 'join', 'err', 'sub'], note: 'source → map → flatMap(f, 8) → onErrorResume → subscribe', m: ['which operator?', '≈ 30 are enough', '—'] },
  ],
  code: { title: 'JAVA', name: 'OrderPage.java', lib: 'Reactor 3.9', note: 'An order page from three sources: loaded at once with zip, recommendations optional, “not found” as an error, and one attempt repeated.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;

public class OrderPage {
    record Order(int id, String customer, long total) {}
    record Page(Order order, String city, List<String> tips) {}
    static class NotFound extends RuntimeException { NotFound(String m) { super(m); } }

    static final AtomicInteger cityCalls = new AtomicInteger();

    static Mono<Order> order(int id) {
        return Mono.fromCallable(() -> id < 100 ? new Order(id, "ana", 1130) : null)          // null becomes empty here
            .delaySubscription(Duration.ofMillis(200));
    }
    static Mono<String> city(int id) {
        return Mono.fromCallable(() -> {
            if (cityCalls.incrementAndGet() == 1) throw new IllegalStateException("connection lost");
            return "Pune";
        }).delaySubscription(Duration.ofMillis(200));
    }
    static Mono<List<String>> tips(int id) {
        return switch (id) {
            case 1 -> Mono.just(List.of("kettle", "lamp"));
            case 2 -> Mono.empty();
            case 3 -> Mono.error(new IllegalStateException("tips are down"));
            default -> Mono.<List<String>>never();                                             // never answers
        };
    }
    static Mono<Page> page(int id) {
        return Mono.zip(
                order(id).switchIfEmpty(Mono.error(() -> new NotFound("order " + id))),
                city(id).retry(1),
                tips(id).timeout(Duration.ofMillis(150)).onErrorResume(e -> Mono.empty()).defaultIfEmpty(List.of()))
            .map(t -> new Page(t.getT1(), t.getT2(), t.getT3()));
    }
    public static void main(String[] args) {
        Mono<Page> plan = page(1);
        System.out.println("plan built, city calls: " + cityCalls);
        System.out.println(plan.block() + ", city calls: " + cityCalls);
        for (int id : new int[] {2, 3, 4}) System.out.println(page(id).block());
        System.out.println(page(400).map(Page::toString).onErrorResume(NotFound.class, e -> Mono.just("404 " + e.getMessage())).block());

        long start = System.nanoTime();
        page(1).block();
        System.out.println("two sources of 200 ms together in less than 400 ms: " + (System.nanoTime() - start < 400_000_000));
        // Without a default one missing part makes everything disappear:
        System.out.println("zip with an empty part: " + Mono.zip(Mono.just("order"), Mono.empty()).block());
    }
}
`, out: `plan built, city calls: 0
Page[order=Order[id=1, customer=ana, total=1130], city=Pune, tips=[kettle, lamp]], city calls: 2
Page[order=Order[id=2, customer=ana, total=1130], city=Pune, tips=[]]
Page[order=Order[id=3, customer=ana, total=1130], city=Pune, tips=[]]
Page[order=Order[id=4, customer=ana, total=1130], city=Pune, tips=[]]
404 order 400
two sources of 200 ms together in less than 400 ms: true
zip with an empty part: null` },
  codes: [
    { title: 'JAVA', name: 'FourMaps.java', lib: 'Reactor 3.9', note: 'The same three calls (300, 100 and 250 ms) with the four relatives of flatMap: order of the results, order of the starts, greatest number at the same time.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.atomic.*;
import java.util.function.Function;
import reactor.core.publisher.*;

public class FourMaps {
    static final Map<String, Integer> MILLIS = Map.of("A", 300, "B", 100, "C", 250);
    static final List<String> log = Collections.synchronizedList(new ArrayList<>());
    static final AtomicInteger now = new AtomicInteger(), peak = new AtomicInteger();

    static Mono<String> call(String id) {
        return Mono.just(id).delayElement(Duration.ofMillis(MILLIS.get(id)))
            .doOnSubscribe(s -> { log.add("+" + id); peak.accumulateAndGet(now.incrementAndGet(), Math::max); })
            .doOnTerminate(() -> { now.decrementAndGet(); log.add("-" + id); })
            .doOnCancel(() -> { now.decrementAndGet(); log.add("x" + id); });
    }
    static void show(String name, Function<Flux<String>, Flux<String>> f) {
        log.clear(); now.set(0); peak.set(0);
        List<String> result = f.apply(Flux.just("A", "B", "C")).collectList().block();
        System.out.printf("%-18s %-10s peak %d  %s%n", name, result, peak.get(), log);
    }
    public static void main(String[] args) {
        show("flatMap", f -> f.flatMap(FourMaps::call));
        show("flatMap(…, 2)", f -> f.flatMap(FourMaps::call, 2));
        show("concatMap", f -> f.concatMap(FourMaps::call));
        show("flatMapSequential", f -> f.flatMapSequential(FourMaps::call));
        show("switchMap", f -> f.switchMap(FourMaps::call));

        System.out.println("map instead of flatMap: " + Flux.just("A").map(FourMaps::call).blockFirst().getClass().getSimpleName().startsWith("Mono"));
    }
}
`, out: `flatMap            [B, C, A]  peak 3  [+A, +B, +C, -B, -C, -A]
flatMap(…, 2)      [B, A, C]  peak 2  [+A, +B, -B, +C, -A, -C]
concatMap          [A, B, C]  peak 1  [+A, -A, +B, -B, +C, -C]
flatMapSequential  [A, B, C]  peak 3  [+A, +B, +C, -B, -C, -A]
switchMap          [C]        peak 1  [+A, xA, +B, xB, +C, -C]
map instead of flatMap: true` },
    { title: 'JAVA', name: 'Traps.java', lib: 'Reactor 3.9', note: 'Six chains that surprise: just is eager, switchIfEmpty evaluates its argument, flatMap after Void, errors outside and inside, retry counts, cached errors.', src: `import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;

public class Traps {
    static int created = 0;
    static Mono<String> create() { created++; return Mono.just("new"); }
    static Mono<Integer> load(int id) { return id == 3 ? Mono.error(new IllegalStateException("3 is broken")) : Mono.just(id * 10); }

    public static void main(String[] args) {
        Mono<String> existing = Mono.just("old");
        existing.switchIfEmpty(create()).block();
        System.out.println("switchIfEmpty(create()):        result old, but created " + created);
        created = 0;
        existing.switchIfEmpty(Mono.defer(Traps::create)).block();
        System.out.println("switchIfEmpty(defer(create)):   created " + created);

        Mono<Void> saved = Mono.empty();
        System.out.println("Mono<Void>.flatMap(next):       " + saved.flatMap(v -> Mono.just("next")).block());
        System.out.println("Mono<Void>.then(next):          " + saved.then(Mono.just("next")).block());

        Flux<Integer> ids = Flux.range(1, 5);
        System.out.println("error handled outside:          " + ids.concatMap(Traps::load).onErrorReturn(-1).collectList().block());
        System.out.println("error handled inside:           " + ids.concatMap(i -> load(i).onErrorResume(e -> Mono.empty())).collectList().block());

        AtomicInteger tries = new AtomicInteger();
        Mono<String> flaky = Mono.fromCallable(() -> { tries.incrementAndGet(); throw new IllegalStateException("down"); });
        System.out.println("retry(3):                       " + flaky.retry(3).onErrorReturn("gave up").block() + " after " + tries + " attempts");
        System.out.println("retry of a Flux:                " + Flux.just(1, 2).concatWith(Flux.error(new IllegalStateException())).retry(1).onErrorComplete().collectList().block());

        AtomicInteger calls = new AtomicInteger();
        Mono<String> rates = Mono.fromCallable(() -> { if (calls.incrementAndGet() == 1) throw new IllegalStateException("down"); return "rates"; });
        Mono<String> cached = rates.cache();
        cached.onErrorReturn("error").block();
        System.out.println("cache() after a failure:        " + cached.onErrorReturn("still the old error").block() + ", calls " + calls);
        System.out.println("scan and reduce:                " + Flux.just(5, 7, 9).scan(Integer::sum).collectList().block() + " " + Flux.just(5, 7, 9).reduce(Integer::sum).block());
        System.out.println("buffer(2):                      " + ids.buffer(2).collectList().block());
        try { Mono.just("x").map(x -> (String) null).block(); } catch (NullPointerException e) { System.out.println("map to null:                    NullPointerException"); }
    }
}
`, out: `switchIfEmpty(create()):        result old, but created 1
switchIfEmpty(defer(create)):   created 0
Mono<Void>.flatMap(next):       null
Mono<Void>.then(next):          next
error handled outside:          [10, 20, -1]
error handled inside:           [10, 20, 40, 50]
retry(3):                       gave up after 4 attempts
retry of a Flux:                [1, 2, 1, 2]
cache() after a failure:        still the old error, calls 1
scan and reduce:                [5, 12, 21] 21
buffer(2):                      [[1, 2], [3, 4], [5]]
map to null:                    NullPointerException` },
  ],
  quiz: [
    ['A service method ends with `audit.save(e); return repo.save(order);`, and both methods return a `Mono`. What happens?', ['Both are saved', 'Only the order is saved', 'Only the audit entry is saved', 'Compile error'], 1, 'Nobody subscribes to the audit Mono.'],
    ['Results must come in the original order, and calls should run in parallel. Which operator?', ['flatMap', 'concatMap', 'flatMapSequential', 'switchMap'], 2, 'It starts eagerly and holds back results that are too early.'],
    ['`Mono.zip(order, tips)`, and `tips` is empty. What is the result?', ['An empty Mono', 'A tuple with null', 'An error', 'Only the order'], 0, 'So give everything that may be missing a defaultIfEmpty.'],
  ],
  cheat: ['Nothing happens until `subscribe`; ignoring the returned Mono loses the work.', '`just(x())` is eager; `fromCallable`, `defer` run per subscription.', '`map`: value. `flatMap(f, 8)`: call, unordered. `concatMap`: one by one.', '`flatMapSequential`: parallel + ordered. `switchMap`: cancels the older.', '`zip` is empty if one part is empty → `defaultIfEmpty`.', 'After `Mono<Void>`: `then`, not `flatMap`.', 'Errors inside flatMap: `load(id).onErrorResume(…)`.', '`retry(3)` = up to 4 attempts; use `Retry.backoff` with a filter.', '`cache()` remembers errors too.'],
}),
'schedulers-context': lesson({
  min: 28,
  learn: ['Say on which thread each part of a chain runs', 'Use subscribeOn and publishOn, and know the difference', 'Pick the right scheduler for blocking and for CPU work', 'Carry a user or trace id along with the Reactor Context', 'Test chains with StepVerifier and virtual time', 'Find the place of an error in an asynchronous chain'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['src', 'Source', 'db', 'where does it run?'], ['subon', 'subscribeOn', 'route', 'moves the start'], ['pubon', 'publishOn', 'layers', 'moves what follows'], ['ctx', 'Context', 'key', 'user, trace id'], ['sub', 'Subscriber', 'user', 'writes the context'], ['test', 'StepVerifier', 'check', 'virtual time']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'THREADS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which thread is executing my map right now?',
      p: ['Reactor is **concurrency-agnostic**: a chain does not start a thread. Without further instructions everything runs on the thread that calls `subscribe`, and what an operator passes on continues on the thread that delivered the element. `Flux.range(1, 3).map(f).subscribe()` in `main` is therefore completely synchronous: `subscribe` returns when all is done.',
        'Threads come into play through sources that have their own (the network client delivers on an event loop thread, `delayElement` on a timer thread) or through two operators, `subscribeOn` and `publishOn`. Whoever does not know this puts a JDBC call into a `map` and stops an event loop thread that serves a thousand other connections. So the question “which thread?” is not a detail but the most important one.'],
      c: ['key', 'Reactor starts no threads by itself. The one who delivers the element also runs the map.'], on: ['src', 'sub'], o: { mem: { l: 'WITHOUT SCHEDULER', c: ['main: range', 'main: map', 'main: subscriber'], hl: [0, 1, 2] } }, note: 'System.out.println(Thread.currentThread().getName())', m: ['which thread?', '—', 'JDBC on the event loop'] },
    { tag: 'CONCEPT', n: 'Schedulers', h: 'Four schedulers, two of them important',
      p: ['A `Scheduler` is Reactor’s thread pool. `Schedulers.parallel()` has as many threads as there are CPU cores and is for calculation; timers such as `delayElement` run on it too. `Schedulers.boundedElastic()` is for **blocking** calls: up to 10 × cores threads, each with a queue of 100 000 tasks, idle ones disappear after 60 s. `single()` is one thread, `immediate()` the current one.',
        'On threads of `parallel()` and `single()` `block()` is forbidden: they are marked as **non-blocking** and it throws `IllegalStateException`. Since Reactor 3.6 `boundedElastic()` can use **virtual threads** if the JVM is version 21 or newer and the property `reactor.schedulers.defaultBoundedElasticOnVirtualThreads=true` is set; then each task gets its own virtual thread, but the limit remains.'],
      table: [['Scheduler', 'Threads', 'For'], ['`parallel()`', 'CPU cores', 'calculation, timers'], ['`boundedElastic()`', '≤ 10 × cores', 'JDBC, files, old libraries'], ['`single()`', '1', 'small jobs in order'], ['`fromExecutorService(e)`', 'yours', 'own limits, own names']],
      c: ['key', 'Calculating: parallel. Blocking: boundedElastic.'], on: ['subon', 'pubon'], note: 'Schedulers.newBoundedElastic(20, 500, "jdbc")', m: ['which pool?', 'parallel | boundedElastic', 'blocking on parallel'] },
    { tag: 'SOLUTION', n: 'subscribeOn', h: 'subscribeOn: where does the source start?',
      p: ['The subscription travels **up**, from the subscriber to the source. `subscribeOn(s)` hands this signal over to a thread of `s`. So the source is started there, and everything that it delivers comes from there, up to the next change. Since it acts on the way up, its **position does not matter** for the source: at the top or at the bottom, the source runs on `s`. With two of them the one closest to the source wins.',
        'This is the tool for blocking code: `Mono.fromCallable(() -> jdbc.query(…)).subscribeOn(Schedulers.boundedElastic())`. The call runs on an elastic thread, and the event loop remains free. Both parts are necessary: `Mono.just(jdbc.query(…)).subscribeOn(…)` would still block the caller, as the query is executed while the chain is being built.'],
      c: ['tip', 'Blocking code: fromCallable + subscribeOn(boundedElastic()).'], on: ['subon', 'src'], f: [['sub', 'subon', 'good', 'subscribe'], ['subon', 'src', 'good', 'on elastic-1']], o: { mem: { l: 'SUBSCRIBE_ON', c: ['elastic-1: source', 'elastic-1: map', 'elastic-1: subscriber'], hl: [0, 1, 2] } }, note: 'Mono.fromCallable(this::blocking).subscribeOn(boundedElastic())', m: ['where does it start?', 'subscribeOn, any position', 'just(blocking())'] },
    { tag: 'SOLUTION', n: 'publishOn', h: 'publishOn: where does it go on?',
      p: ['Elements travel **down**. `publishOn(s)` takes each one and passes it on with a thread of `s`; everything **below** runs there, everything above stays where it was. Here the position matters, and several `publishOn` in a chain each have their effect: network thread → `parallel` for the calculation → something else for writing.',
        'Between the threads lies a queue: `publishOn` requests 256 elements in advance and refills when 75 % are used up. That makes it fast, but it also means that above more is fetched than is asked for below: `publishOn(s, 1)` if each element is expensive. The order of the elements is kept, because one worker handles them all; `publishOn(parallel())` alone does **not** calculate in parallel.'],
      c: ['warn', 'publishOn changes the thread for everything below it, nothing above.'], on: ['pubon', 'sub'], f: [['src', 'pubon', 'good', 'main'], ['pubon', 'sub', 'good', 'parallel-1']], o: { mem: { l: 'PUBLISH_ON', c: ['main: source', 'main: map 1', '⇣ parallel-1', 'parallel-1: map 2', 'parallel-1: subscriber'], hl: [3, 4] } }, note: '.map(a).publishOn(Schedulers.parallel()).map(b)', m: ['where does it go on?', 'publishOn, below', 'position'] },
    { tag: 'CONCEPT', n: 'In parallel', h: 'Really in parallel: flatMap with subscribeOn, or parallel()',
      p: ['For eight blocking calls at the same time each one needs its own start: `ids.flatMap(id -> Mono.fromCallable(() -> load(id)).subscribeOn(boundedElastic()), 8)`. The `subscribeOn` is **inside**. If it were outside, all calls would run one after the other on the same elastic thread; this mistake is seen in almost every code review of beginners.',
        'For calculation there is `flux.parallel().runOn(Schedulers.parallel())`: it divides the elements among as many “rails” as there are cores; `sequential()` brings them together. It pays only for real CPU work. For I/O that does not block, such as `WebClient` calls, you need none of this: `flatMap` alone is enough, since nobody waits there.'],
      table: [['Work', 'Form'], ['non-blocking calls', '`flatMap(this::call, 8)`'], ['blocking calls', '`flatMap(id -> fromCallable(…).subscribeOn(boundedElastic()), 8)`'], ['CPU work', '`parallel().runOn(parallel()).map(…).sequential()`']],
      c: ['warn', 'subscribeOn outside flatMap: all calls one after another on one thread.'], on: ['src', 'subon', 'pubon'], note: 'ids.flatMap(id -> blocking(id).subscribeOn(boundedElastic()), 8)', m: ['at the same time?', 'inside flatMap', 'outside: in a row'] },
    { tag: 'PROBLEM', n: 'Hidden blocking', h: 'Finding blocking calls: BlockHound',
      p: ['A server with four event loop threads and a hidden `Thread.sleep`, a slow DNS lookup or a `synchronized` with a file behind it: four requests are enough, and nothing goes any more, not even the health check. In a test with one user you notice nothing. The typical picture: CPU at 5 %, all response times bad at the same time.',
        '**BlockHound** is a Java agent that finds such calls: it instruments blocking methods of the JDK and throws a `BlockingOperationError` when they are called on a non-blocking thread. One installs it in tests: `BlockHound.install()`. In production a thread dump helps: if a thread named `reactor-http-nio-3` stands in `SocketInputStream.read` or in the JDBC driver, you have found the culprit.'],
      c: ['warn', 'Four event loop threads, four blocking calls: the server stands still.'], on: ['src'], bad: ['src'], o: { mem: { l: 'EVENT LOOP', c: ['nio-1 waiting for JDBC', 'nio-2 waiting for JDBC', 'nio-3 waiting for JDBC', 'nio-4 waiting for JDBC'], hl: [0, 1, 2, 3] } }, note: 'BlockHound.install();   // in tests', m: ['who blocks?', 'BlockHound, thread dump', 'test with 1 user'] },
    { tag: 'CONCEPT', n: 'Context', h: 'ThreadLocal does not work: the Reactor Context',
      p: ['Spring MVC keeps the signed-in user, the transaction and the trace id in a `ThreadLocal`. In a reactive chain the thread changes in the middle, and the same thread serves another user a millisecond later: the value is missing or, worse, belongs to someone else. So Reactor attaches a small immutable map to the **subscription**: the `Context`.',
        'You write with `contextWrite(ctx -> ctx.put("user", "ana"))` and read with `Mono.deferContextual(ctx -> … ctx.get("user"))`. What confuses everybody: the context travels from **bottom to top**, with the subscription. So a value is visible only for operators **above** the `contextWrite`. Written at the top of the chain, nobody sees it. With two writes of the same key, a reader sees the one directly below it.'],
      c: ['key', 'The context flows up. contextWrite belongs below the reader, usually at the end.'], on: ['ctx', 'sub', 'src'], f: [['sub', 'ctx', 'good', 'contextWrite'], ['ctx', 'src', 'good', 'visible above']], o: { mem: { l: 'CONTEXT', c: ['read user ↑ ana', 'contextWrite(ana)', 'read user ↑ –'], hl: [0] } }, note: 'Mono.deferContextual(c -> …).contextWrite(Context.of("user", "ana"))', m: ['where is the user?', 'contextWrite below', 'ThreadLocal'] },
    { tag: 'SOLUTION', n: 'A bridge', h: 'Bridge to ThreadLocal: context propagation',
      p: ['Loggers write the trace id from the MDC, which is a `ThreadLocal`. The library `io.micrometer:context-propagation` connects the two worlds: a `ThreadLocalAccessor` for each value says how it is read, set and cleared. With `Hooks.enableAutomaticContextPropagation()` Reactor restores the thread locals from the context around each operator; `contextCapture()` takes them over at the time of subscribing.',
        'Spring Boot switches this on with `spring.reactor.context-propagation=auto`; then trace ids appear in the log lines of WebFlux applications. Spring Security uses the context directly: `ReactiveSecurityContextHolder.getContext()` reads the user from there, and a `subscribe()` of your own in the middle of a service **loses** both, as the new subscription has an empty context.'],
      c: ['tip', 'An own subscribe() in the middle loses user, transaction and trace.'], on: ['ctx', 'sub'], note: 'spring.reactor.context-propagation=auto', m: ['log with trace id?', 'context-propagation', 'own subscribe()'] },
    { tag: 'SOLUTION', n: 'StepVerifier', h: 'Testing: StepVerifier asks signal by signal',
      p: ['`StepVerifier.create(flux).expectNext("a", "b").verifyComplete()` subscribes, compares each signal with the expectation and waits for the end. Without `verify…` at the end the test checks **nothing** and is green, since again nobody has subscribed. For errors: `expectErrorMessage("…").verify()`. Give each test an end: `verify(Duration.ofSeconds(5))`, otherwise a chain that hangs stops the whole build.',
        'It can also control demand: `create(flux, 0).thenRequest(2).expectNext(1, 2).thenCancel()`. For sources that you command yourself there is `TestPublisher`, and `PublisherProbe` shows whether a branch was subscribed to at all, for example a fallback. For a simple value `assertEquals(x, mono.block())` is perfectly fine in a test.'],
      c: ['warn', 'A StepVerifier without verify() at the end tests nothing.'], on: ['test', 'src'], f: [['test', 'src', 'good', 'subscribe']], o: { mem: { l: 'EXPECTED', c: ['onNext a ✓', 'onNext b ✓', 'onComplete ✓'], hl: [2] } }, note: 'StepVerifier.create(flux).expectNext("a").verifyComplete();', m: ['is it right?', 'StepVerifier + verify', 'verify forgotten'] },
    { tag: 'SOLUTION', n: 'Virtual time', h: 'An hour in a few milliseconds',
      p: ['How do you test a retry with pauses of 1, 2 and 4 minutes? `StepVerifier.withVirtualTime(() -> service.call())` replaces the clock of all schedulers by one that is moved by hand: `thenAwait(ofMinutes(1))` turns it forward, and due tasks run at once. `expectNoEvent(ofSeconds(59))` checks that nothing happens **too early**, which is often the more important half.',
        'The chain has to be created **inside the supplier**. If it is built before, `delayElement` has already taken the real scheduler, and the test really waits. The same happens with a scheduler of your own that you pass explicitly. And `expectNoEvent` directly after the start also counts `onSubscribe` as an event, so `expectSubscription()` comes first.'],
      c: ['warn', 'Build the chain inside the supplier, or the real clock ticks.'], on: ['test'], o: { mem: { l: 'VIRTUAL CLOCK', c: ['0:00 start', '0:59 nothing', '1:00 value', 'really: 20 ms'], hl: [3] } }, note: 'StepVerifier.withVirtualTime(() -> Mono.delay(Duration.ofHours(1)))', m: ['wait an hour?', 'withVirtualTime', 'built outside'] },
    { tag: 'CONCEPT', n: 'Debugging', h: 'The stack trace does not show your line',
      p: ['The chain is built in one place and runs in another. So the stack trace of an error shows Reactor classes and the scheduler, but not the line in your service. Three helpers: `checkpoint("load customer")` marks a place, and its text appears in the trace if an error passes. It costs almost nothing and may stay in production.',
        '`Hooks.onOperatorDebug()` records the place of construction for **every** operator: excellent while searching, but slow, since a stack trace is taken for each one. `reactor-tools` with `ReactorDebugAgent.init()` does the same by rewriting the bytecode, almost without cost; Spring Boot starts it when the library is present. And `log()` shows the signals, which is often the fastest way.'],
      table: [['Tool', 'Shows', 'Cost'], ['`log()`', 'every signal', 'small, many lines'], ['`checkpoint("text")`', 'text in the trace', 'almost nothing'], ['`Hooks.onOperatorDebug()`', 'line of each operator', 'high'], ['`ReactorDebugAgent`', 'the same', 'small']],
      c: ['tip', 'checkpoint("…") at each border to another system. It may stay in production.'], on: ['src', 'test'], note: '.checkpoint("GET /customers/{id}")', m: ['where from?', 'checkpoint, agent', 'trace without own line'] },
    { tag: 'PROBLEM', n: 'Lost errors', h: 'Errors that nobody receives',
      p: ['`mono.subscribe(this::use)` without an error handler: the exception is wrapped into `ErrorCallbackNotImplemented` and goes to `Hooks.onErrorDropped`, by default a log line. The caller learns nothing. The same happens when an error arrives **after** the end or after a cancel, for example the second of two parallel calls in a `zip` that fails when the first has already done so.',
        'So: do not subscribe yourself in application code, but return the chain. If “fire and forget” is really wanted, such as an audit entry, then with everything: `audit(e).subscribeOn(…).contextWrite(ctx).subscribe(v -> {}, err -> log.error("audit", err))`. Better still is a queue or the outbox, since with a restart everything in memory is gone.'],
      c: ['warn', 'subscribe() without an error handler: the failure ends in a log line at best.'], on: ['sub', 'src'], bad: ['sub'], f: [['src', 'sub', 'bad', 'onError ✗']], note: 'onErrorDropped: Operator called default onErrorDropped', m: ['who sees the error?', 'return the chain', 'fire and forget'], hub: [['kafka', 'outbox']] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Questions about threads and context',
      p: ['The classic is a chain with two `subscribeOn` and one `publishOn`, and the question which part runs where. Solve it in two passes. First go **up** from the subscriber: the last `subscribeOn` on the way, the one nearest to the source, decides where the source runs. Then go **down** with the elements: every `publishOn` changes the thread from there.',
        'The second classic is “How do you pass on the signed-in user?”. Say why `ThreadLocal` fails, then the direction of the context, then what Spring does for you.'],
      table: [['Question', 'Answer'], ['Two `subscribeOn`?', 'the one closest to the source wins'], ['Is `publishOn(parallel())` parallel?', 'no, one worker, order kept'], ['Where to put `contextWrite`?', 'below the readers, usually at the end'], ['JDBC in WebFlux?', '`fromCallable` + `boundedElastic`, or better MVC'], ['Test of a one-hour delay?', '`withVirtualTime`, chain inside the supplier'], ['Why does `block()` throw?', 'the thread is marked as non-blocking']],
      c: ['tip', 'First up (subscribeOn, context), then down (publishOn, elements).'], on: ['src', 'subon', 'pubon', 'ctx', 'sub'], note: '“On which thread does this map run?”', m: ['—', 'up, then down', 'guessing'] },
    { tag: 'RECAP', n: 'Rules', h: 'Threads, context and tests on one page',
      p: ['Subscription and context go up, elements and errors go down; from this alone you can derive the behaviour of all operators of this lesson. Blocking calls get `boundedElastic`, inside the `flatMap`. The user is in the context, not in the thread. Tests have a `verify` and, for waiting times, a virtual clock.',
        'With that the tools are complete. In the next lesson they get a server around them: WebFlux, in which the framework subscribes and the event loop delivers.'],
      table: [['Need', 'Tool'], ['blocking call', '`fromCallable(…).subscribeOn(boundedElastic())`'], ['other thread from here on', '`publishOn`'], ['user, trace id', '`contextWrite`, `deferContextual`'], ['test', '`StepVerifier`, `withVirtualTime`'], ['find the place', '`checkpoint`, `log`'], ['find blocking', 'BlockHound']],
      c: ['key', 'Up: subscribe, context, demand. Down: elements, errors, publishOn.'], on: ['src', 'subon', 'pubon', 'ctx', 'sub', 'test'], note: 'subscribe ↑   onNext ↓', m: ['which thread?', 'two passes', '—'] },
  ],
  code: { title: 'JAVA', name: 'Threads.java', lib: 'Reactor 3.9', note: 'Which part runs on which thread: without a scheduler, with subscribeOn at the top or bottom, with publishOn, and why subscribeOn belongs inside flatMap.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;
import reactor.core.scheduler.*;

public class Threads {
    static final Scheduler IO = Schedulers.newBoundedElastic(8, 100, "io"), CPU = Schedulers.newParallel("cpu", 2);
    static final List<String> log = Collections.synchronizedList(new ArrayList<>());

    static String thread() { return Thread.currentThread().getName().replaceAll("-.*", ""); }          // pool name without number
    static <T> T at(String place, T value) { log.add(place + "=" + thread()); return value; }
    static void show(String name, Mono<?> chain) {
        log.clear();
        chain.map(x -> at("end", x)).block();
        System.out.printf("%-34s %s%n", name, log);
    }
    static Mono<String> source() { return Mono.fromCallable(() -> at("source", "x")); }
    static final AtomicInteger open = new AtomicInteger(), peak = new AtomicInteger();
    static String blocking(int id) {
        peak.accumulateAndGet(open.incrementAndGet(), Math::max);
        try { Thread.sleep(100); } catch (InterruptedException e) { throw new IllegalStateException(e); }
        open.decrementAndGet();
        return "r" + id;
    }
    public static void main(String[] args) {
        show("no scheduler", source().map(x -> at("map", x)));
        show("subscribeOn(io) at the top", source().subscribeOn(IO).map(x -> at("map", x)));
        show("subscribeOn(io) at the bottom", source().map(x -> at("map", x)).subscribeOn(IO));
        show("two subscribeOn: io, then cpu", source().subscribeOn(IO).map(x -> at("map", x)).subscribeOn(CPU));
        show("publishOn(cpu) after the map", source().map(x -> at("map", x)).publishOn(CPU));
        show("both", source().subscribeOn(IO).map(x -> at("map", x)).publishOn(CPU).map(x -> at("map2", x)));
        Mono.just(at("work", "x")).subscribeOn(IO).block();
        System.out.printf("%-34s [%s]%n", "just(work()) with subscribeOn", log.getLast());

        Flux<Integer> ids = Flux.range(1, 8);
        ids.flatMap(i -> Mono.fromCallable(() -> blocking(i)), 8).subscribeOn(IO).blockLast();
        System.out.println("subscribeOn outside flatMap:  calls at the same time " + peak.getAndSet(0));
        ids.flatMap(i -> Mono.fromCallable(() -> blocking(i)).subscribeOn(IO), 8).blockLast();
        System.out.println("subscribeOn inside flatMap:   calls at the same time " + peak.getAndSet(0));

        Set<String> used = ConcurrentHashMap.newKeySet();
        List<Integer> order = Flux.range(1, 1000).publishOn(CPU).doOnNext(i -> used.add(Thread.currentThread().getName())).collectList().block();
        System.out.println("publishOn(cpu): threads used " + used.size() + ", order kept " + order.equals(java.util.stream.IntStream.rangeClosed(1, 1000).boxed().toList()));

        String result = Mono.just("x").publishOn(CPU).map(x -> Mono.just("y").delayElement(Duration.ofMillis(1)).block())
            .onErrorResume(e -> Mono.just(e.getClass().getSimpleName() + ": " + e.getMessage().replaceAll("cpu-\\\\d+", "cpu-N"))).block();
        System.out.println(result);
        IO.dispose(); CPU.dispose();
    }
}
`, out: `no scheduler                       [source=main, map=main, end=main]
subscribeOn(io) at the top         [source=io, map=io, end=io]
subscribeOn(io) at the bottom      [source=io, map=io, end=io]
two subscribeOn: io, then cpu      [source=io, map=io, end=io]
publishOn(cpu) after the map       [source=main, map=main, end=cpu]
both                               [source=io, map=io, map2=cpu, end=cpu]
just(work()) with subscribeOn      [work=main]
subscribeOn outside flatMap:  calls at the same time 1
subscribeOn inside flatMap:   calls at the same time 8
publishOn(cpu): threads used 1, order kept true
IllegalStateException: block()/blockFirst()/blockLast() are blocking, which is not supported in thread cpu-N` },
  codes: [
    { title: 'JAVA', name: 'ContextDemo.java', lib: 'Reactor 3.9', note: 'ThreadLocal against Context, the direction of the context, and the bridge between the two with the context-propagation library.', src: `import io.micrometer.context.ContextRegistry;
import reactor.core.publisher.*;
import reactor.core.scheduler.*;
import reactor.util.context.Context;

public class ContextDemo {
    static final ThreadLocal<String> USER = new ThreadLocal<>();

    static Mono<String> greet(String word) {
        return Mono.deferContextual(ctx -> Mono.just(word + " " + ctx.getOrDefault("user", "nobody")));
    }
    public static void main(String[] args) {
        USER.set("ana");
        Mono<String> withThreadLocal = Mono.fromCallable(() -> "hello " + USER.get()).subscribeOn(Schedulers.boundedElastic());
        System.out.println("ThreadLocal on another thread: " + withThreadLocal.block());

        System.out.println("Context on another thread:     " + greet("hello").subscribeOn(Schedulers.boundedElastic()).contextWrite(Context.of("user", "ana")).block());
        System.out.println("written above the reader:      " + Mono.just("x").contextWrite(Context.of("user", "ana")).flatMap(x -> greet("hello")).block());
        System.out.println("two writes, nearest below:     " + greet("hello").contextWrite(Context.of("user", "ben")).contextWrite(Context.of("user", "ana")).block());
        System.out.println("inner chain sees the outer:    " + Flux.just("hi", "bye").concatMap(ContextDemo::greet).contextWrite(Context.of("user", "cy")).collectList().block());

        StringBuilder lost = new StringBuilder();
        Mono.just("x").doOnNext(x -> greet("audit by").subscribe(lost::append)).contextWrite(Context.of("user", "ana")).block();
        System.out.println("own subscribe() in the middle: " + lost);

        // The bridge: a thread local that Reactor sets around the operators from the context
        ContextRegistry.getInstance().registerThreadLocalAccessor("user", USER::get, USER::set, USER::remove);
        Hooks.enableAutomaticContextPropagation();
        USER.set("dora");
        System.out.println("with automatic propagation:    " + withThreadLocal.block());
        USER.remove();
        Mono<String> fromContext = Mono.fromCallable(() -> "hello " + USER.get()).subscribeOn(Schedulers.boundedElastic()).contextWrite(Context.of("user", "eve"));
        System.out.println("thread local from the context: " + fromContext.block() + ", afterwards on main: " + USER.get());
    }
}
`, out: `ThreadLocal on another thread: hello null
Context on another thread:     hello ana
written above the reader:      hello nobody
two writes, nearest below:     hello ben
inner chain sees the outer:    [hi cy, bye cy]
own subscribe() in the middle: audit by nobody
with automatic propagation:    hello dora
thread local from the context: hello eve, afterwards on main: null` },
    { title: 'JAVA', name: 'Verify.java', lib: 'Reactor 3.9', note: 'StepVerifier: signals, demand, a failing expectation, seven minutes of retries in virtual time, a probe for the fallback, and a checkpoint in the trace.', src: `import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;
import reactor.test.StepVerifier;
import reactor.test.publisher.*;
import reactor.util.retry.Retry;

public class Verify {
    static final AtomicInteger attempts = new AtomicInteger();
    static Mono<String> call(int failures) {
        attempts.set(0);
        return Mono.fromCallable(() -> { if (attempts.incrementAndGet() <= failures) throw new IllegalStateException("down"); return "ok"; })
            .retryWhen(Retry.backoff(3, Duration.ofMinutes(1)).jitter(0));
    }
    public static void main(String[] args) {
        StepVerifier.create(Flux.just("a", "b").concatWith(Mono.error(new IllegalStateException("x"))))
            .expectNext("a", "b").expectErrorMessage("x").verify(Duration.ofSeconds(5));
        System.out.println("signals: ok");

        StepVerifier.create(Flux.range(1, 100), 0).expectSubscription()
            .thenRequest(2).expectNext(1, 2).thenRequest(1).expectNext(3).thenCancel().verify(Duration.ofSeconds(5));
        System.out.println("demand:  ok");

        try { StepVerifier.create(Flux.just(1, 2)).expectNext(1, 3).verifyComplete(); }
        catch (AssertionError e) { System.out.println("wrong:   " + e.getMessage()); }
        StepVerifier.create(Flux.just(1, 2)).expectNext(99).expectComplete();              // no verify: nothing is checked!
        System.out.println("without verify(): no complaint");

        long start = System.nanoTime();
        Duration virtual = Duration.ofMinutes(7);
        StepVerifier.withVirtualTime(() -> call(3)).expectSubscription()
            .expectNoEvent(Duration.ofMinutes(1).plus(Duration.ofMinutes(2)).plus(Duration.ofMinutes(4)).minusMillis(1))
            .thenAwait(Duration.ofMillis(1)).expectNext("ok").verifyComplete();
        System.out.println("retry:   " + attempts + " attempts, " + virtual.toMinutes() + " virtual minutes, really under 5 s: " + (System.nanoTime() - start < 5_000_000_000L));
        StepVerifier.withVirtualTime(() -> call(9)).thenAwait(Duration.ofHours(1))
            .expectErrorSatisfies(e -> System.out.println("gave up: " + e.getMessage() + ", cause " + e.getCause().getMessage())).verify(Duration.ofSeconds(5));

        PublisherProbe<String> fallback = PublisherProbe.of(Mono.just("from the cache"));
        TestPublisher<String> source = TestPublisher.create();
        StepVerifier.create(source.flux().switchIfEmpty(fallback.flux())).then(() -> source.next("live").complete()).expectNext("live").verifyComplete();
        System.out.println("probe:   fallback subscribed " + fallback.wasSubscribed());

        try { Mono.error(new IllegalStateException("404")).checkpoint("load customer 7").block(); }
        catch (IllegalStateException e) {
            String trace = java.util.Arrays.stream(e.getSuppressed()).map(Throwable::getMessage).filter(m -> m != null && m.contains("checkpoint")).findFirst().orElse("-");
            System.out.println("trace:   " + trace.lines().filter(l -> l.contains("load customer")).findFirst().orElse("-").strip());
        }
    }
}
`, out: `signals: ok
demand:  ok
wrong:   expectation "expectNext(3)" failed (expected value: 3; actual value: 2)
without verify(): no complaint
retry:   4 attempts, 7 virtual minutes, really under 5 s: true
gave up: Retries exhausted: 3/3, cause down
probe:   fallback subscribed false
trace:   *__checkpoint ⇢ load customer 7` },
  ],
  quiz: [
    ['Which part of the chain does `publishOn` move to another thread?', ['The source', 'Everything below it', 'Everything above it', 'The whole chain'], 1, 'Elements travel down, and the change takes effect from there.'],
    ['`contextWrite` stands at the top of the chain, directly behind the source; an operator below reads the key. What does it see?', ['The value', 'null', 'Nothing, the key is missing', 'The value of the thread'], 2, 'The context travels up from the subscriber.'],
    ['A test contains `StepVerifier.create(flux).expectNext(1).expectComplete();`. What is wrong?', ['`verify()` is missing, nothing is checked', 'expectComplete does not exist', 'It must be a Mono', 'Nothing'], 0, 'Only verify subscribes.'],
  ],
  cheat: ['No scheduler: everything on the subscribing / delivering thread.', '`subscribeOn`: moves the source; position does not matter; nearest to the source wins.', '`publishOn`: moves everything below; order is kept.', 'Blocking: `fromCallable(…).subscribeOn(boundedElastic())`, inside `flatMap`.', '`boundedElastic`: ≤ 10 × cores; `parallel`: cores, no `block()`.', 'Context flows up: `contextWrite` below the reader.', 'Own `subscribe()` loses context and errors.', '`StepVerifier … .verify()`; waits with `withVirtualTime(() -> chain)`.', '`checkpoint("text")` for traces, BlockHound for blocking calls.'],
}),
'webflux': lesson({
  min: 30,
  learn: ['Explain how a few event loop threads serve thousands of connections', 'Write endpoints with annotations and with router functions', 'Stream data as NDJSON or server-sent events', 'Call other services with WebClient: status codes, timeouts, pool', 'Handle errors, filters and the signed-in user without a servlet', 'Know the traps: blocking, memory limits, forgotten subscriptions'],
  met: ['Question', 'Part', 'Trap'],
  boxes: [['cli', 'Client', 'user', '10 000 open'], ['loop', 'Event loop', 'bolt', 'a few threads'], ['route', 'DispatcherHandler', 'route', 'finds the handler'], ['ctl', 'Handler', 'code', 'returns Mono, Flux'], ['wc', 'WebClient', 'globe', 'pool of 500'], ['ext', 'Other service', 'server', 'answers in 200 ms']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'REQUEST', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ten thousand open connections with eight threads',
      p: ['A gateway receives requests, asks another service and passes on the answer. It hardly calculates; it waits. With Spring MVC on Tomcat each request occupies one of 200 platform threads for the whole time. If the other service needs a second, 200 requests per second are the limit, whatever the processor does meanwhile.',
        '**Spring WebFlux** is the second web framework of Spring, next to MVC. It uses the same annotations, but no servlet model: handlers return a `Mono` or `Flux`, and nobody waits in between. By default it runs on **Reactor Netty**. In this lesson: how the few threads manage this, how endpoints and client look, and which rules you have to follow so that it does not collapse.'],
      c: ['key', 'WebFlux = Spring’s annotations + Reactor + a server that never waits.'], on: ['cli', 'loop', 'ctl', 'ext'], note: '200 threads / 1 s = 200 requests per second', m: ['many waiting?', '—', 'a thread for each'] },
    { tag: 'CONCEPT', n: 'Event loop', h: 'An event loop asks: which connection has something for me?',
      p: ['A Netty thread looks after many connections. In an endless loop it asks the operating system through a **selector** which of them have data, processes these pieces and asks again. By default there are as many such threads as CPU cores, at least four. A connection stays with **one** thread for its whole life, which saves locks.',
        'If a handler needs an answer from another service, it sends the request and returns. When the answer arrives, it is again an event, and the chain goes on. In between the thread has served hundreds of others. The price: every piece of work must be **short**. A thread that waits 100 ms for JDBC keeps all of its connections waiting, not only the one.'],
      c: ['warn', 'Whoever blocks the event loop blocks all connections of this thread.'], on: ['loop', 'cli'], f: [['cli', 'loop', 'good', 'events']], o: { mem: { l: 'nio-1', c: ['read #17', 'route #17', 'write #3', 'read #90', 'answer for #17'], hl: [0, 1, 4] } }, note: 'while (true) for (Event e : selector.select()) handle(e);', m: ['who works?', 'cores threads', 'blocking call'] },
    { tag: 'SOLUTION', n: 'Annotated controllers', h: 'Controllers look as in MVC, only the return type differs',
      p: ['`@RestController`, `@GetMapping`, `@PathVariable`, `@Valid` are the same. Return `Mono<Order>` for one, `Flux<Order>` for many, `Mono<ResponseEntity<Order>>` if status or headers depend on the result. The framework subscribes. A request body may be taken as `@RequestBody Mono<Order>`: then the method starts before the body has arrived completely.',
        'What does not exist: `HttpServletRequest`, servlet filters, `ThreadLocal` helpers such as `RequestContextHolder`. In their place is `ServerWebExchange`. If a project has both starters on the class path, Spring Boot starts **MVC**; WebFlux is then only there for the `WebClient`. An empty `Mono` gives status 200 without a body, so `switchIfEmpty` for 404 is your job.'],
      c: ['tip', 'Never subscribe in a controller. Return the chain.'], on: ['route', 'ctl'], f: [['loop', 'route', 'good', ''], ['route', 'ctl', 'good', 'invoke']], note: '@GetMapping("/orders/{id}") Mono<Order> one(@PathVariable int id)', m: ['how does it look?', 'like MVC, returns Mono', 'empty = 200'] },
    { tag: 'SOLUTION', n: 'Functional endpoints', h: 'Routes as values: RouterFunction and HandlerFunction',
      p: ['The second style does without annotations: `route().GET("/orders/{id}", handler::one).POST("/orders", handler::create).build()`. A `HandlerFunction` is `ServerRequest → Mono<ServerResponse>`; both are immutable. Routes are an ordinary object, so you can build them in a loop, nest them with `path("/api", …)`, and add `filter` or `onError` for a group.',
        'They are checked in the order in which they were written: `GET /orders/{id}` before `GET /orders/open` catches the latter too. Annotated methods, in contrast, choose the most specific pattern. The style exists in MVC as well. A matter of taste: annotations are known to all and work with documentation tools; functions are pleasant for small services and gateways.'],
      table: [['', 'Annotated', 'Functional'], ['route', '`@GetMapping`', '`route().GET(…)`'], ['input', 'parameters are bound', 'you read `ServerRequest`'], ['validation', '`@Valid`', 'call it yourself'], ['choice', 'most specific', 'first match']],
      c: ['warn', 'Router functions: the first match wins. Special routes go first.'], on: ['route', 'ctl'], note: 'ServerResponse.ok().body(repo.findAll(), Order.class)', m: ['without annotations?', 'RouterFunction', 'wrong order'] },
    { tag: 'CONCEPT', n: 'Streaming', h: 'Flux as JSON, NDJSON or server-sent events',
      p: ['What happens to a `Flux<Order>` depends on the **media type**. With `application/json` WebFlux collects everything and writes one array. With `application/x-ndjson` each element is a line of its own and is sent at once; the client can process a million rows without keeping them. With `text/event-stream` each element is an event for the `EventSource` in the browser.',
        'Demand passes through to the database: if the client reads slowly, TCP’s window fills, Netty stops asking, the `Flux` gets no `request`, and the driver fetches no more rows. If the client closes the page, a **cancel** goes up the same way. With server-sent events send a comment every 15 to 30 seconds, otherwise a proxy closes the quiet connection.'],
      table: [['`produces`', 'On the wire', 'For'], ['`application/json`', 'one array at the end', 'small lists'], ['`application/x-ndjson`', 'one line per element', 'exports, services'], ['`text/event-stream`', '`data: …` events', 'browser, live']],
      c: ['key', 'The media type decides whether a Flux really streams.'], on: ['ctl', 'cli'], f: [['ctl', 'cli', 'good', 'line by line']], note: '@GetMapping(value = "/prices", produces = "text/event-stream") Flux<Price>', m: ['a stream?', 'NDJSON, SSE', 'JSON collects'], hub: [['rest', 'websockets-sse']] },
    { tag: 'SOLUTION', n: 'WebClient', h: 'WebClient: calling without waiting',
      p: ['`client.get().uri("/customers/{id}", id).retrieve().bodyToMono(Customer.class)` describes a call. As always it runs on subscription, each time anew. Pass values as **variables** of the URI, never by `+`: they are then encoded, and the metric counts one URI instead of thousands. Build one `WebClient` per target system from the injected `WebClient.Builder`, which brings metrics and tracing.',
        '`retrieve()` turns 4xx and 5xx into a `WebClientResponseException`; `onStatus` replaces it by your own. `exchangeToMono(response -> …)` gives full control over the status. Interface clients also work: a Java interface with `@GetExchange` methods returning `Mono`, on top of the `WebClientAdapter`. For blocking applications `RestClient` is the right choice today, with the same look.'],
      c: ['tip', 'One WebClient per target, URI variables instead of string concatenation.'], on: ['ctl', 'wc', 'ext'], f: [['ctl', 'wc', 'good', ''], ['wc', 'ext', 'good', 'GET'], ['ext', 'wc', 'good', '200']], note: '.onStatus(s -> s.value() == 404, r -> Mono.error(new NoCustomer(id)))', m: ['call others?', 'WebClient.retrieve()', 'uri("/c/" + id)'] },
    { tag: 'PROBLEM', n: 'Limits', h: 'Timeouts, pool and 256 KB: the defaults you must know',
      p: ['Without configuration the client waits for an answer **without limit**; only establishing the connection ends after 30 s. Set `responseTimeout` on the Reactor Netty `HttpClient`, or `.timeout(…)` on the chain, which includes waiting for a free connection. The pool holds 500 connections per target, and up to 1 000 further requests wait at most 45 s for one of them.',
        'A body that is decoded as a whole may be at most **256 KB**; above that a `DataBufferLimitException` follows, wrapped in a `WebClientResponseException`. Raise it with `codecs().maxInMemorySize(…)`, or better, stream. If you call `exchangeToMono` and do not read the body, the connection is not returned properly, so `releaseBody()`. And idle connections that a load balancer closes silently cause “Connection reset by peer”: set `maxIdleTime` shorter than its limit.'],
      table: [['Setting', 'Default'], ['response timeout', 'none!'], ['connect timeout', '30 s'], ['connections per target', '500'], ['waiting for a connection', '1 000 requests, 45 s'], ['body in memory', '256 KB']],
      c: ['warn', 'There is no response timeout by default. Always set one.'], on: ['wc', 'ext'], bad: ['ext'], f: [['wc', 'ext', 'bad', '… ?']], note: 'HttpClient.create().responseTimeout(Duration.ofSeconds(2))', m: ['how long?', 'responseTimeout', 'waiting for ever'] },
    { tag: 'SOLUTION', n: 'Errors', h: 'From exception to status code',
      p: ['An error signal reaches the framework and becomes a response. `@ExceptionHandler` in the controller or in a `@RestControllerAdvice` works as in MVC, may return `ProblemDetail` or a `Mono`, and catches exceptions that are thrown directly as well as `onError`. `ResponseStatusException` carries its status with it. With router functions there is `.onError(NotFound.class, (e, request) -> …)`.',
        'An important border: once the first bytes have been **sent**, the status can no longer change. If a stream of 10 000 lines fails at line 5 000, the client has long seen 200; the connection is simply broken off. So for long streams an agreed last line such as `{"end": true}` is useful, so that the receiver recognises a complete transfer.'],
      c: ['warn', 'After the first byte the status is fixed. A stream needs its own end mark.'], on: ['ctl', 'route', 'cli'], f: [['ctl', 'route', 'bad', 'onError'], ['route', 'cli', 'good', '404 problem+json']], note: '@ExceptionHandler ProblemDetail notFound(OrderNotFound e)', m: ['which status?', '@RestControllerAdvice', 'error in mid-stream'] },
    { tag: 'CONCEPT', n: 'Filters, security', h: 'WebFilter: before, after, and the context',
      p: ['A `WebFilter` has one method: `filter(exchange, chain)` returning `Mono<Void>`. Before the call to `chain.filter(exchange)` you see the request; what comes after is attached with `then` or `doFinally`, since the call returns at once, when nothing has happened yet. Measuring time with two lines around the call always gives zero milliseconds.',
        'A filter is also the place for `contextWrite`, because it encloses the whole chain: user, tenant, trace id. Spring Security does precisely this: `SecurityWebFilterChain` instead of `SecurityFilterChain`, `@EnableWebFluxSecurity`, and in code `ReactiveSecurityContextHolder`. `@PreAuthorize` works on methods that return `Mono` or `Flux` with `@EnableReactiveMethodSecurity`.'],
      c: ['warn', 'chain.filter(exchange) returns at once. “After” belongs into doFinally.'], on: ['route', 'loop'], o: { mem: { l: 'FILTER', c: ['before: log request', 'chain.filter(…)', 'doFinally: time', 'contextWrite(user)'], hl: [2, 3] } }, note: 'return chain.filter(ex).contextWrite(Context.of("user", user));', m: ['before and after?', 'WebFilter', 'code after filter()'] },
    { tag: 'PROBLEM', n: 'Blocking code', h: 'What if a library blocks?',
      p: ['JDBC, JPA, many SDKs, `Files.readString`, `RestClient`: all of them wait. In a WebFlux handler they belong on another scheduler: `Mono.fromCallable(…).subscribeOn(boundedElastic())`. Since Spring 6.1 WebFlux can also run controller methods with **blocking signatures** (return type `Order` instead of `Mono<Order>`) on a separate executor, for example with virtual threads; you configure it with `configureBlockingExecution`.',
        'But if every handler does this, WebFlux has lost its purpose: you pay the price of the harder style and still have one thread per call. The honest question before the start of a project is therefore: is **everything** behind it reactive, the database, the messaging, the libraries of the other teams? If not, Spring MVC with virtual threads is simpler and equally good.'],
      c: ['key', 'WebFlux pays only when the chain does not block from beginning to end.'], on: ['ctl', 'loop'], bad: ['loop'], note: 'Mono.fromCallable(() -> jdbc.load(id)).subscribeOn(boundedElastic())', m: ['JDBC in the handler?', 'boundedElastic or MVC', 'load test with 1 user'] },
    { tag: 'SOLUTION', n: 'Testing', h: 'WebTestClient: with or without a server',
      p: ['`WebTestClient.bindToController(new Orders(…)).build()` tests a controller without server and without Spring context, in milliseconds, but with real routing, JSON and error handling. `bindToRouterFunction(…)` does it for functions, `bindToServer()` against a running address. In Boot `@WebFluxTest(Orders.class)` starts only the web layer.',
        'Expectations are chained: `.expectStatus().isNotFound().expectBody(…)`. For streams `returnResult(Price.class).getResponseBody()` gives a `Flux`, which goes into a `StepVerifier` with `thenCancel()`. For `WebClient` code you replace the other service: WireMock over real HTTP, or an `ExchangeFunction` that returns prepared responses, as in the third example.'],
      c: ['tip', 'bindToController: a complete web test without a server, in milliseconds.'], on: ['cli', 'route', 'ctl'], f: [['cli', 'route', 'good', 'test request']], note: 'WebTestClient.bindToController(c).controllerAdvice(a).build()', m: ['does it work?', 'WebTestClient', 'mocking WebClient'] },
    { tag: 'CONCEPT', n: 'Under the surface', h: 'From the socket to your method and back',
      p: ['Netty decodes HTTP. `ReactorHttpHandlerAdapter` makes a `ServerHttpRequest` of it. Then come the `WebFilter`s and the `DispatcherHandler`, the counterpart of the `DispatcherServlet`: a `HandlerMapping` finds the handler, a `HandlerAdapter` calls it, a `HandlerResultHandler` turns the result into a response with an `HttpMessageWriter`. All interfaces return `Mono<Void>`, so it is **one** chain from beginning to end, subscribed to by the server.',
        'Data moves as `DataBuffer`s, which with Netty come from a pool and are counted by reference. With `String` or records you do not notice. Whoever handles `Flux<DataBuffer>` directly, for uploads for example, has to release them (`DataBufferUtils.release`), otherwise memory outside the heap leaks. `DataBufferUtils.write(…)` to a file does it for you.'],
      c: ['tip', 'Raw DataBuffers must be released. Normal types are safe.'], on: ['loop', 'route', 'ctl'], f: [['loop', 'route', 'good', 'exchange'], ['route', 'ctl', 'good', 'Mono']], note: 'HttpHandler → WebFilter* → DispatcherHandler → handler', m: ['who calls whom?', 'DispatcherHandler', 'DataBuffer leak'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Questions about WebFlux',
      p: ['“Would you use WebFlux for a new project?” is the question that decides. A good answer names the load (many waiting connections, streaming, gateway), the state of the libraries, the experience of the team, and the alternative with virtual threads. “Because it is faster” is the wrong answer.',
        'After that come the defaults: number of event loop threads, missing response timeout, 256 KB, status after the first byte. They show whether somebody has operated such a service.'],
      table: [['Question', 'Answer'], ['MVC and WebFlux both present?', 'Boot starts MVC'], ['Why is my handler slow for all?', 'something blocks the event loop'], ['404 for an empty Mono?', '`switchIfEmpty` or `map` + `defaultIfEmpty(notFound)`'], ['`DataBufferLimitException`?', 'body > 256 KB: raise or stream'], ['How is a file streamed?', '`Flux<DataBuffer>` or return a `Resource`'], ['WebClient in an MVC project?', 'possible; `RestClient` is simpler']],
      c: ['tip', 'Name the numbers: cores, 500 connections, 256 KB, no timeout.'], on: ['cli', 'loop', 'ctl', 'wc'], note: '“Why does your gateway use WebFlux?”', m: ['—', 'load + libraries + team', '“faster”'] },
    { tag: 'RECAP', n: 'Rules', h: 'WebFlux on one page',
      p: ['A few threads, never blocked; controllers return the chain and never subscribe; the media type decides about streaming; the client gets a timeout, a pool that fits, and URI variables. Filters write the context, advice turns errors into problem details, `WebTestClient` tests the whole without a server.',
        'One link in the chain is still missing: the database. If JDBC blocks, everything was in vain. The next lesson shows R2DBC, the reactive counterpart.'],
      table: [['Need', 'Part'], ['endpoint', '`@RestController` + `Mono`/`Flux`'], ['routes as code', '`RouterFunction`'], ['live data', '`text/event-stream`, NDJSON'], ['call', '`WebClient` + `responseTimeout`'], ['before / after', '`WebFilter`'], ['test', '`WebTestClient`']],
      c: ['key', 'Never block, never subscribe, always a timeout.'], on: ['cli', 'loop', 'route', 'ctl', 'wc', 'ext'], note: 'event loop → filter → handler → WebClient → …', m: ['which part?', 'a chain end to end', '—'] },
  ],
  code: { title: 'JAVA', name: 'OrdersWeb.java', lib: 'Spring WebFlux 7.1', note: 'An annotated controller with 404, validation and three media types, a filter that writes the user into the context, tested without a server.', src: `import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.*;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.support.WebExchangeBindException;
import org.springframework.web.server.*;
import reactor.core.publisher.*;
import reactor.util.context.Context;

record Order(int id, @NotBlank String product, @Positive int quantity) {}
class OrderNotFound extends RuntimeException { OrderNotFound(int id) { super("order " + id + " does not exist"); } }

@RestController
@RequestMapping("/orders")
class Orders {
    private final Map<Integer, Order> store = new ConcurrentHashMap<>(Map.of(1, new Order(1, "cup", 2), 2, new Order(2, "lamp", 1)));
    private Mono<Order> find(int id) { return Mono.justOrEmpty(store.get(id)); }

    @GetMapping("/{id}") Mono<Order> one(@PathVariable("id") int id) { return find(id).switchIfEmpty(Mono.error(() -> new OrderNotFound(id))); }
    @GetMapping("/{id}/careless") Mono<Order> careless(@PathVariable("id") int id) { return find(id); }
    @GetMapping(produces = {"application/json", "application/x-ndjson", "text/event-stream"}) Flux<Order> all() { return Flux.fromIterable(store.values()).sort(Comparator.comparing(Order::id)); }
    @PostMapping Mono<ResponseEntity<Order>> create(@Valid @RequestBody Mono<Order> body) {
        return body.doOnNext(o -> store.put(o.id(), o)).map(o -> ResponseEntity.created(java.net.URI.create("/orders/" + o.id())).body(o));
    }
    @GetMapping("/me") Mono<String> me() { return Mono.deferContextual(c -> Mono.just("orders of " + c.get("user"))); }
}
@RestControllerAdvice
class Problems {
    @ExceptionHandler ProblemDetail notFound(OrderNotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
    @ExceptionHandler ProblemDetail invalid(WebExchangeBindException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "invalid: " + e.getFieldErrors().stream().map(f -> f.getField()).sorted().toList());
    }
}
class UserFilter implements WebFilter {
    public Mono<Void> filter(ServerWebExchange ex, WebFilterChain chain) {
        String user = Objects.requireNonNullElse(ex.getRequest().getHeaders().getFirst("X-User"), "guest");
        return chain.filter(ex).contextWrite(Context.of("user", user));
    }
}

public class OrdersWeb {
    static WebTestClient client = WebTestClient.bindToController(new Orders()).controllerAdvice(new Problems()).webFilter(new UserFilter()).build();
    static void show(String name, WebTestClient.RequestHeadersSpec<?> request) {
        var r = request.exchange().expectBody(String.class).returnResult();
        String body = Objects.requireNonNullElse(r.getResponseBody(), "(no body)").strip().replace("\\n", " ⏎ ");
        System.out.printf("%-14s %d %-24s %s%n", name, r.getStatus().value(), Objects.toString(r.getResponseHeaders().getContentType(), "-"), body);
    }
    public static void main(String[] args) {
        show("one", client.get().uri("/orders/{id}", 1));
        show("missing", client.get().uri("/orders/{id}", 9));
        show("careless", client.get().uri("/orders/9/careless"));
        show("created", client.post().uri("/orders").bodyValue(new Order(3, "kettle", 1)));
        show("invalid", client.post().uri("/orders").bodyValue(new Order(4, " ", 0)));
        show("json", client.get().uri("/orders").accept(MediaType.APPLICATION_JSON));
        show("ndjson", client.get().uri("/orders").accept(MediaType.APPLICATION_NDJSON));
        show("events", client.get().uri("/orders").accept(MediaType.TEXT_EVENT_STREAM));
        show("context", client.get().uri("/orders/me").header("X-User", "ana"));
    }
}
`, out: `one            200 application/json         {"id":1,"product":"cup","quantity":2}
missing        404 application/problem+json {"detail":"order 9 does not exist","status":404,"title":"Not Found"}
careless       200 -                        (no body)
created        201 application/json         {"id":3,"product":"kettle","quantity":1}
invalid        400 application/problem+json {"detail":"invalid: [product, quantity]","status":400,"title":"Bad Request"}
json           200 application/json         [{"id":1,"product":"cup","quantity":2},{"id":2,"product":"lamp","quantity":1},{"id":3,"product":"kettle","quantity":1}]
ndjson         200 application/x-ndjson     {"id":1,"product":"cup","quantity":2} ⏎ {"id":2,"product":"lamp","quantity":1} ⏎ {"id":3,"product":"kettle","quantity":1}
events         200 text/event-stream;charset=UTF-8 data: {"id":1,"product":"cup","quantity":2} ⏎  ⏎ data: {"id":2,"product":"lamp","quantity":1} ⏎  ⏎ data: {"id":3,"product":"kettle","quantity":1}
context        200 text/plain;charset=UTF-8 orders of ana` },
  codes: [
    { title: 'JAVA', name: 'NettyDemo.java', lib: 'Spring WebFlux 7.1', note: 'A real Reactor Netty server with router functions and a WebClient: 300 requests of 200 ms on a few threads, then the same with a handler that blocks.', src: `import java.time.Duration;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.server.reactive.ReactorHttpHandlerAdapter;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.server.*;
import reactor.core.publisher.*;
import reactor.netty.http.server.HttpServer;
import reactor.netty.resources.LoopResources;
import static org.springframework.web.reactive.function.server.RouterFunctions.route;

public class NettyDemo {
    static final Set<String> threads = ConcurrentHashMap.newKeySet();

    static Mono<ServerResponse> waiting(ServerRequest r) {                    // waits without a thread
        threads.add(Thread.currentThread().getName());
        return Mono.delay(Duration.ofMillis(200)).then(ServerResponse.ok().bodyValue("done"));
    }
    static Mono<ServerResponse> blocking(ServerRequest r) {                   // the mistake
        try { Thread.sleep(200); } catch (InterruptedException e) { throw new IllegalStateException(e); }
        return ServerResponse.ok().bodyValue("done");
    }
    static long millis(WebClient client, String path, int requests) {
        long start = System.nanoTime();
        long ok = Flux.range(0, requests).flatMap(i -> client.get().uri(path).retrieve().bodyToMono(String.class), requests).filter("done"::equals).count().block();
        if (ok != requests) throw new IllegalStateException("only " + ok);
        return (System.nanoTime() - start) / 1_000_000;
    }
    public static void main(String[] args) {
        RouterFunction<ServerResponse> routes = route()
            .GET("/waiting", NettyDemo::waiting)
            .GET("/blocking", NettyDemo::blocking)
            .GET("/items/{id}", r -> ServerResponse.ok().bodyValue("item " + r.pathVariable("id")))
            .GET("/items/new", r -> ServerResponse.ok().bodyValue("never reached"))
            .GET("/fail", r -> Mono.error(new IllegalArgumentException("bad input")))
            .onError(IllegalArgumentException.class, (e, r) -> ServerResponse.badRequest().bodyValue(e.getMessage()))
            .build();
        LoopResources loops = LoopResources.create("web", 1, 4, true);        // 4 event loop threads
        var server = HttpServer.create().port(0).runOn(loops).handle(new ReactorHttpHandlerAdapter(RouterFunctions.toHttpHandler(routes))).bindNow();
        try {
            WebClient client = WebClient.create("http://localhost:" + server.port());
            client.get().uri("/waiting").retrieve().bodyToMono(String.class).block();           // warm up
            long t = millis(client, "/waiting", 300);
            System.out.println("300 requests of 200 ms, one after another they need 60 s");
            System.out.println("not blocking: under 5 s: " + (t < 5000) + ", event loop threads: at most 4: " + (threads.size() <= 4));
            long b = millis(client, "/blocking", 40);
            System.out.println("blocking:     40 requests on 4 threads need at least 2 s: " + (b >= 1900));
            System.out.println(client.get().uri("/items/new").retrieve().bodyToMono(String.class).block());
            System.out.println(client.get().uri("/fail").exchangeToMono(r -> r.bodyToMono(String.class).map(x -> r.statusCode() + " " + x)).block());
        } finally { server.disposeNow(); loops.dispose(); }
    }
}
`, out: `300 requests of 200 ms, one after another they need 60 s
not blocking: under 5 s: true, event loop threads: at most 4: true
blocking:     40 requests on 4 threads need at least 2 s: true
item new
400 BAD_REQUEST bad input` },
    { title: 'JAVA', name: 'ClientDemo.java', lib: 'Spring WebFlux 7.1', note: 'WebClient against a scripted ExchangeFunction: status codes, own exceptions, retry only for 503, a timeout, the 256 KB limit and URI variables.', src: `import java.time.Duration;
import java.util.*;
import java.util.function.Function;
import org.springframework.http.*;
import org.springframework.web.reactive.function.client.*;
import reactor.core.publisher.*;
import reactor.util.retry.Retry;

public class ClientDemo {
    record Customer(int id, String name) {}
    static class NoCustomer extends RuntimeException { NoCustomer(String m) { super(m); } }
    static final List<String> calls = new ArrayList<>();
    static int busy = 2;

    static Mono<ClientResponse> answer(ClientRequest r) {                      // plays the other service
        String path = r.url().getRawPath();
        calls.add(r.method() + " " + path);
        return switch (path) {
            case "/customers/1" -> json(200, "{\\"id\\":1,\\"name\\":\\"Ana\\"}");
            case "/customers/2" -> busy-- > 0 ? json(503, "{}") : json(200, "{\\"id\\":2,\\"name\\":\\"Ben\\"}");
            case "/customers/3" -> Mono.never();
            case "/customers/4" -> json(400, "{\\"detail\\":\\"bad\\"}");
            case "/big" -> json(200, "\\"" + "x".repeat(300_000) + "\\"");
            default -> json(404, "{}");
        };
    }
    static Mono<ClientResponse> json(int status, String body) {
        return Mono.just(ClientResponse.create(HttpStatusCode.valueOf(status)).header("Content-Type", "application/json").body(body).build());
    }
    static final WebClient client = WebClient.builder().baseUrl("http://customers").exchangeFunction(ClientDemo::answer).build();

    static Mono<Customer> customer(Object id) {
        return client.get().uri("/customers/{id}", id).retrieve()
            .onStatus(s -> s.value() == 404, r -> Mono.error(new NoCustomer("no customer " + id)))
            .bodyToMono(Customer.class)
            .timeout(Duration.ofSeconds(2))
            .retryWhen(Retry.backoff(3, Duration.ofMillis(10)).filter(e -> e instanceof WebClientResponseException w && w.getStatusCode().value() == 503));
    }
    static void show(String name, Mono<?> m) {
        calls.clear();
        String result = m.map(Object::toString).onErrorResume(e -> Mono.just(e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()).lines().findFirst().orElse(""))).block();
        System.out.println(name + " → " + result + "   " + calls);
    }
    public static void main(String[] args) {
        show("found", customer(1));
        show("503 twice", customer(2));
        show("too slow", customer(3).onErrorMap(java.util.concurrent.TimeoutException.class, e -> new IllegalStateException("gave up after 2 s")));
        show("400", customer(4));
        show("404", customer(5));
        show("variable", customer("../admin"));
        show("300 KB", client.get().uri("/big").retrieve().bodyToMono(String.class).map(String::length));
        Mono<Customer> plan = customer(1);
        calls.clear();
        System.out.println("not subscribed: " + calls.size() + " calls; subscribed twice: " + plan.then(plan).map(c -> calls.size()).block() + " calls");
    }
}
`, out: `found → Customer[id=1, name=Ana]   [GET /customers/1]
503 twice → Customer[id=2, name=Ben]   [GET /customers/2, GET /customers/2, GET /customers/2]
too slow → IllegalStateException: gave up after 2 s   [GET /customers/3]
400 → BadRequest: 400 Bad Request from UNKNOWN    [GET /customers/4]
404 → NoCustomer: no customer 5   [GET /customers/5]
variable → NoCustomer: no customer ../admin   [GET /customers/..%2Fadmin]
300 KB → WebClientResponseException: 200 OK from UNKNOWN , but response failed with cause: org.springframework.core.io.buffer.DataBufferLimitException: Exceeded limit on max bytes to buffer : 262144   [GET /big]
not subscribed: 0 calls; subscribed twice: 2 calls` },
  ],
  quiz: [
    ['A WebFlux handler calls JDBC directly. Who waits?', ['Only this request', 'All connections of this event loop thread', 'Nobody', 'Only the database'], 1, 'A few threads serve all connections.'],
    ['A `Flux<Order>` is returned with `application/json`. What goes over the wire?', ['One line per element, at once', 'Server-sent events', 'One JSON array', 'Nothing'], 2, 'For real streaming use NDJSON or text/event-stream.'],
    ['How long does a `WebClient` wait for a response by default?', ['Without limit', '30 s', '45 s', '1 s'], 0, 'Set responseTimeout, or timeout on the chain.'],
  ],
  cheat: ['Event loop: ≈ one thread per core, at least 4; never block it.', 'Return `Mono`/`Flux`, never subscribe; both starters present → MVC runs.', 'Empty `Mono` = 200 without body → `switchIfEmpty` for 404.', 'Router functions: first match wins.', 'JSON collects; NDJSON and `text/event-stream` stream.', '`WebClient`: no response timeout, 500 connections, 256 KB in memory.', 'URI variables, one client per target.', '`WebFilter`: “after” in `doFinally`, user through `contextWrite`.', '`WebTestClient.bindToController(…)`: test without a server.'],
}),
'r2dbc': lesson({
  min: 28,
  learn: ['Say why JDBC does not fit into a reactive chain', 'Query with DatabaseClient: parameters, rows, null, generated keys', 'Use repositories, and know what Spring Data R2DBC does not do', 'Keep transactions together with TransactionalOperator and @Transactional', 'Configure the connection pool and find leaks', 'Decide between R2DBC, JDBC and JPA'],
  met: ['Need', 'Tool', 'Trap'],
  boxes: [['svc', 'Service', 'code', 'Mono, Flux'], ['cl', 'DatabaseClient', 'search', 'SQL + mapping'], ['repo', 'Repository', 'folder', 'records, @Query'], ['tx', 'Transaction', 'lock', 'in the context'], ['pool', 'ConnectionPool', 'layers', 'r2dbc-pool'], ['db', 'Database', 'db', 'rows on demand']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CONNECTION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The last blocking piece in the chain',
      p: ['The controller returns a `Mono`, the `WebClient` does not wait, and then `jdbcTemplate.query(…)` stands in the middle. JDBC is a **blocking** interface by design: `executeQuery()` returns when the database has answered, and `ResultSet.next()` waits for the network. No driver can change that, since the method has to return the result.',
        '**R2DBC** (Reactive Relational Database Connectivity) is a separate interface with the same task: connections, statements, rows, transactions, but every method that needs the network returns a `Publisher`. There are drivers for PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and H2. Spring builds on it at two levels: `DatabaseClient` for SQL and **Spring Data R2DBC** for repositories.'],
      c: ['key', 'R2DBC is not JDBC with Mono around it, but its own drivers without waiting.'], on: ['svc', 'cl', 'db'], note: 'JDBC: ResultSet rs = ps.executeQuery();   // waits', m: ['SQL without waiting?', '—', 'JDBC on the event loop'] },
    { tag: 'CONCEPT', n: 'The SPI', h: 'ConnectionFactory, Connection, Statement, Result, Row',
      p: ['The interfaces in `io.r2dbc.spi` are small. `ConnectionFactory.create()` gives a `Publisher<Connection>`, `connection.createStatement(sql).bind("$1", 7).execute()` a `Publisher<Result>`, `result.map((row, meta) -> …)` a `Publisher<T>`. The URL looks like `r2dbc:postgresql://host:5432/shop`. Nobody writes against it directly, because then you have to close the connection yourself in **all** cases: success, error, cancel.',
        'One point is worth knowing: the demand reaches the driver. The PostgreSQL driver fetches rows in portions according to the `fetchSize` as soon as elements are requested. So a slow client slows down the reading in the database, and a million rows go through the application without ever being in memory together. And placeholders differ per database: `$1`, `?`, `@name`. Spring hides this behind `:name`.'],
      c: ['tip', 'The demand of the subscriber reaches the cursor in the database.'], on: ['cl', 'pool', 'db'], f: [['cl', 'pool', 'good', 'create()'], ['pool', 'db', 'good', 'SQL'], ['db', 'cl', 'good', 'rows']], note: 'spring.r2dbc.url=r2dbc:postgresql://localhost/shop', m: ['which types?', 'ConnectionFactory …', 'closing by hand'] },
    { tag: 'SOLUTION', n: 'DatabaseClient', h: 'DatabaseClient: SQL with named parameters',
      p: ['`client.sql("SELECT name, stock FROM product WHERE id = :id").bind("id", 7).map((row, meta) -> …).one()`. At the end you say how many you expect: `one()` gives an error if there is more than one row, `first()` takes the first, `all()` a `Flux`. For changes `fetch().rowsUpdated()` returns a `Mono<Long>`. `mapProperties(Product.class)` maps columns to a record.',
        'As always, without a subscriber nothing happens, not even an `INSERT`. And `bind` accepts **no null**: `bindNull("note", String.class)` states the type, since the database needs it. A list can be bound for `IN (:ids)`. Values never by concatenation, which would be SQL injection here as everywhere.'],
      table: [['End', 'Result'], ['`.one()`', '`Mono<T>`, error if > 1'], ['`.first()`', '`Mono<T>`'], ['`.all()`', '`Flux<T>`'], ['`.fetch().rowsUpdated()`', '`Mono<Long>`'], ['`.then()`', '`Mono<Void>`']],
      c: ['warn', 'bind("note", null) is refused. Use bindNull with the type.'], on: ['svc', 'cl', 'db'], f: [['svc', 'cl', 'good', ''], ['cl', 'db', 'good', 'sql + bind']], note: 'client.sql("… WHERE id = :id").bind("id", 7).map(row -> …).one()', m: ['own SQL?', 'DatabaseClient', 'null in bind'] },
    { tag: 'SOLUTION', n: 'Repositories', h: 'Spring Data R2DBC: repositories without an ORM',
      p: ['`interface Products extends ReactiveCrudRepository<Product, Long>` works as you know it: `findById`, `save`, derived queries like `findByStockLessThan(int n)`, `@Query("… WHERE name = :name")`, `@Modifying` for the number of changed rows. All return `Mono` or `Flux`. An entity is a record or a class with `@Id` and, if necessary, `@Table` and `@Column`.',
        'What is **missing** compared with JPA is important: no persistence context, no dirty checking, no lazy loading, no relationships. Whoever changes an object has to call `save`. Whoever needs orders with their items writes two queries and connects them, or a join with its own mapping. It is therefore closer to Spring Data JDBC, and for many services that is enough and easier to understand.'],
      c: ['key', 'An object mapper, not an ORM: no session, no lazy loading, no @OneToMany.'], on: ['svc', 'repo', 'cl'], f: [['svc', 'repo', 'good', 'findBy…'], ['repo', 'cl', 'good', 'SQL']], note: 'Flux<Product> findByStockLessThan(int n);', m: ['less SQL?', 'ReactiveCrudRepository', 'relationships expected'] },
    { tag: 'PROBLEM', n: 'save()', h: 'save with an id of your own: update of a row that does not exist',
      p: ['`save(entity)` has to decide between `INSERT` and `UPDATE`. The rule: is the `@Id` null (or 0 with a primitive type), it is **new**. If you assign the id yourself, a UUID for instance, Spring Data takes the object for an existing one and sends an `UPDATE` that hits no row. Older versions reported “Failed to update table … Row with Id … does not exist”. Version 4.2 used here reports **nothing**: `save` returns the object as if all were well, and the table stays empty (see the third example).',
        'Solutions: `R2dbcEntityTemplate.insert(entity)` says clearly what you want; or the entity implements `Persistable` with its own `isNew()`; or a `@Version` field, for then the version decides. In addition, records are immutable, so the generated id is in the object that `save` **returns**. Whoever goes on working with the old one has an entity without an id.'],
      c: ['warn', 'Go on with the object that save returns, not with the old one.'], on: ['repo', 'db'], bad: ['repo'], f: [['repo', 'db', 'bad', 'UPDATE → 0 rows']], o: { mem: { l: 'save(x)', c: ['id null → INSERT', 'id set → UPDATE', 'version null → INSERT'], hl: [1] } }, note: 'template.insert(new Product(uuid, "cup", 5))', m: ['new or not?', 'id, @Version, Persistable', 'own UUID'] },
    { tag: 'SOLUTION', n: 'Transactions', h: 'The transaction is in the context, not in the thread',
      p: ['With JDBC the connection is bound to the thread by a `ThreadLocal`. Here the `R2dbcTransactionManager` puts it into the **Reactor Context**. `@Transactional` works on methods that return `Mono` or `Flux`: Spring recognises the return type and surrounds the chain with begin and commit or rollback. In code: `TransactionalOperator`, `chain.as(tx::transactional)`.',
        'An `onError` leads to a rollback, a **cancel** as well. Unlike the usual rule in JPA, checked exceptions follow the same settings: by default only runtime exceptions and errors roll back with `@Transactional`. And what you swallow inside with `onErrorResume` is not an error for the transaction, so it commits. The order matters too: `chain.as(tx::transactional).onErrorResume(…)`: first roll back, then replace.'],
      c: ['key', 'onError and cancel roll back. An error that was swallowed inside commits.'], on: ['svc', 'tx', 'pool'], f: [['svc', 'tx', 'good', 'begin'], ['tx', 'pool', 'good', '1 connection']], o: { mem: { l: 'TRANSFER', c: ['begin', '−100 from A', '+100 to B ✗', 'rollback'], hl: [3] } }, note: 'debit.then(credit).as(tx::transactional)', m: ['all or nothing?', 'TransactionalOperator', 'onErrorResume inside'] },
    { tag: 'PROBLEM', n: 'Outside', h: 'What falls out of the transaction unnoticed',
      p: ['Everything that does not belong to **the same chain**. A `repo.save(x).subscribe()` in the middle has a new, empty context: it takes another connection from the pool, commits by itself, and remains even if the transaction is rolled back. Exactly the mistake that a `ThreadLocal` would have forgiven here. The same applies to a returned `Mono` that is ignored, only that then nothing is written at all.',
        'And a transaction has **one** connection. `Mono.zip(queryA, queryB)` inside it does not bring any parallelism; the statements run one after the other, and some drivers even report an error with overlapping result streams. So use `then` and `concatMap` in transactions, and `zip` outside. Calls to other systems do not belong inside, since the connection waits as long as they do.'],
      c: ['warn', 'Own subscribe() = own transaction. zip inside a transaction is not parallel.'], on: ['svc', 'tx', 'pool'], bad: ['tx'], f: [['svc', 'pool', 'bad', 'second connection']], note: 'audit.save(e).subscribe();   // survives the rollback', m: ['does it belong to it?', 'one chain', 'own subscribe'] },
    { tag: 'SOLUTION', n: 'Pool', h: 'The pool: ten connections for ten thousand requests',
      p: ['`r2dbc-pool` keeps connections open; Boot sets it up when the library is present (`spring.r2dbc.pool.max-size`, default 10). Non-blocking does not mean that the database can do more: ten connections execute ten statements at the same time, all others **wait in the queue** of the pool. The event loop is not occupied by this, but the response time is.',
        'Two settings that you should not leave as they are: `max-acquire-time` (default: no limit), so that a request fails after a second instead of waiting for ever; and `max-life-time` for connections behind a firewall. If the pool is empty although the database is bored, there is a **leak**: a connection taken with `create()` by hand and not closed on cancel. `Mono.usingWhen` does it correctly; `DatabaseClient` as well.'],
      c: ['warn', 'Reactive does not multiply connections. The pool remains the narrowest place.'], on: ['pool', 'db'], f: [['pool', 'db', 'good', 'max 10']], o: { mem: { l: 'POOL MAX 2', c: ['c1: query', 'c2: query', 'waiting: 3', 'after 1 s: error'], hl: [2, 3] } }, note: 'spring.r2dbc.pool.max-acquire-time=1s', m: ['how many at once?', 'pool size', 'waiting without limit'] },
    { tag: 'CONCEPT', n: 'Relationships', h: 'Orders with items without @OneToMany',
      p: ['The naive form reads all orders and then the items of each with `flatMap`: 1 + n queries, the well-known problem, only at higher speed. Better are two queries: read the orders of the page, then all items with `WHERE order_id IN (:ids)`, collect with `collectMultimap(Item::orderId)` and put them together in memory.',
        'Or one join sorted by order, with `bufferUntilChanged(Row::orderId)`: consecutive rows of the same order form a list, and each list becomes an order. This also works for streams of any length, because only one order is in memory. The name says it: only **consecutive** rows are grouped, so without `ORDER BY` you get broken orders.'],
      table: [['Form', 'Queries', 'Good for'], ['`flatMap` per order', '1 + n', 'nothing'], ['`IN (:ids)` + `collectMultimap`', '2', 'pages'], ['join + `bufferUntilChanged`', '1', 'large streams']],
      c: ['tip', 'join + ORDER BY + bufferUntilChanged: one query, constant memory.'], on: ['svc', 'cl', 'db'], note: 'rows.bufferUntilChanged(Row::orderId).map(this::toOrder)', m: ['with items?', '2 queries or a join', '1 + n'] },
    { tag: 'SOLUTION', n: 'Concurrent changes', h: 'Optimistic locking and conditional updates',
      p: ['Two customers buy the last cup. “Read, check, write” fails with R2DBC as with everything else. The simplest correct form is one statement: `UPDATE product SET stock = stock - :n WHERE id = :id AND stock >= :n`, and `rowsUpdated()` says whether it worked: 1 or 0. No lock, no second query.',
        'If you work with entities, a `@Version` field helps: `save` adds `AND version = 3` to the update, and if no row is hit, an `OptimisticLockingFailureException` comes. Then read and try again: `Mono.defer(() -> readAndSave()).retryWhen(Retry.max(3).filter(OptimisticLockingFailureException.class::isInstance))`. The `defer` is needed so that the retry really **reads again**.'],
      c: ['key', 'Condition in the UPDATE, and look at rowsUpdated.'], on: ['cl', 'db'], f: [['cl', 'db', 'good', 'UPDATE … AND stock ≥ n']], o: { mem: { l: 'LAST CUP', c: ['Ana: 1 row ✓', 'Ben: 0 rows ✗'], hl: [1] } }, note: '.fetch().rowsUpdated().filter(n -> n == 1).switchIfEmpty(error(…))', m: ['both at once?', 'rowsUpdated == 1', 'read, check, write'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'Around it', h: 'Migration, tests, batches, notifications',
      p: ['Flyway and Liquibase speak **JDBC**, so a reactive application also needs the JDBC driver and a separate URL for the migration at the start; that is normal. Tests: `@DataR2dbcTest` starts only this layer, with Testcontainers and `@ServiceConnection` a real PostgreSQL. A test method cannot be `@Transactional` with automatic rollback as with JPA; clean up yourself, or use a `TransactionalOperator` with `setRollbackOnly()`.',
        'Many rows: `Statement.add()` for several sets of parameters in one round trip, or `INSERT … SELECT unnest(:ids)` with PostgreSQL; a `flatMap` with 10 000 single inserts is not a batch. Something JDBC cannot do well: `LISTEN/NOTIFY` of PostgreSQL as an endless `Flux`. With it a service learns of changes without asking all the time.'],
      c: ['tip', 'Flyway needs JDBC, also in a WebFlux project. This is intended.'], on: ['db', 'repo'], note: 'spring.flyway.url=jdbc:postgresql://…   spring.r2dbc.url=r2dbc:postgresql://…', m: ['what else?', 'JDBC for the migration', '@Transactional test'] },
    { tag: 'CONCEPT', n: 'When to use it', h: 'R2DBC, JDBC or JPA?',
      p: ['R2DBC makes sense if the application is reactive **anyway**, if large results are streamed with backpressure, or if one instance holds many open connections to clients. It does not make a query faster; measurements usually show the same or slightly more time per query and advantages only under many waiting requests.',
        'Against it: no ORM, fewer tools, fewer drivers, harder debugging, and the team has to know Reactor. With virtual threads JDBC scales nearly as far, because the database connections are the limit in both cases. So: normal business application → JPA or JDBC with MVC; gateway, streaming, reactive landscape → R2DBC. The next lesson makes this decision thoroughly.'],
      table: [['', 'R2DBC', 'JDBC / JPA + virtual threads'], ['waiting', 'no thread', 'virtual thread'], ['streaming with backpressure', 'built in', 'by hand'], ['ORM, lazy loading', 'no', 'JPA'], ['debugging', 'harder', 'usual stack trace'], ['limit', 'pool', 'pool']],
      c: ['key', 'The database remains the limit. R2DBC saves threads, not queries.'], on: ['svc', 'pool', 'db'], note: '10 connections × 20 ms = 500 queries per second, with both', m: ['which one?', 'reactive end to end?', '“faster”'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Questions about R2DBC',
      p: ['The most frequent question is why JDBC cannot simply be wrapped. Answer: you can, with `boundedElastic`, but then a thread waits again; the interface itself is blocking. Then comes the transaction: how does it survive a change of thread? Through the context.',
        'Whoever has operated it can also tell something about the pool. Say that ten connections remain ten connections, and that `max-acquire-time` has no limit by default.'],
      table: [['Question', 'Answer'], ['`save` with my own UUID stores nothing. Why?', 'is taken for an update → `insert`, `Persistable`, `@Version`'], ['Lazy loading?', 'does not exist'], ['`@Transactional` on a method that returns `void`?', 'no chain, no reactive transaction'], ['Two queries in one transaction in parallel?', 'no, one connection'], ['How to migrate the schema?', 'Flyway over JDBC'], ['Is it faster than JDBC?', 'per query no; fewer threads while waiting']],
      c: ['tip', 'Context instead of ThreadLocal: with this the transaction question is answered.'], on: ['svc', 'tx', 'pool', 'db'], note: '“How does @Transactional work without a thread?”', m: ['—', 'context, one connection', '“faster”'] },
    { tag: 'RECAP', n: 'Rules', h: 'R2DBC on one page',
      p: ['`DatabaseClient` for SQL, repositories for simple entities, conditional updates for concurrent changes. A transaction is one chain with one connection. The pool decides how much runs at once, and it needs a limit for waiting. Relationships are put together by hand, with two queries or a sorted join.',
        'Now the reactive stack is complete: Reactor, WebFlux, WebClient, R2DBC. The last lesson asks the honest question: do we need it at all, now that virtual threads exist?'],
      table: [['Need', 'Tool'], ['own SQL', '`DatabaseClient`'], ['simple CRUD', '`ReactiveCrudRepository`'], ['insert with own id', '`R2dbcEntityTemplate.insert`'], ['transaction', '`@Transactional`, `TransactionalOperator`'], ['limit waiting', '`max-acquire-time`'], ['1 : n', 'join + `bufferUntilChanged`']],
      c: ['key', 'One chain, one connection, one transaction.'], on: ['svc', 'cl', 'repo', 'tx', 'pool', 'db'], note: 'service → client → pool → database, and rows back on demand', m: ['which tool?', 'R2DBC end to end', '—'] },
  ],
  code: { title: 'JAVA', name: 'Shop.java', lib: 'Spring R2DBC 7.1', note: 'DatabaseClient with an H2 database in memory: insert with generated keys, null, conditional update, and orders with items from one sorted join.', src: `import io.r2dbc.spi.*;
import java.util.*;
import org.springframework.r2dbc.core.DatabaseClient;
import reactor.core.publisher.*;

public class Shop {
    record Row3(int orderId, String customer, String product) {}
    record Order(int id, String customer, List<String> products) {}
    static DatabaseClient client;

    static Mono<Void> sql(String... statements) { return Flux.fromArray(statements).concatMap(s -> client.sql(s).then()).then(); }
    static Mono<Integer> addProduct(String name, int stock, String note) {
        var spec = client.sql("INSERT INTO product(name, stock, note) VALUES (:name, :stock, :note)").bind("name", name).bind("stock", stock);
        spec = note == null ? spec.bindNull("note", String.class) : spec.bind("note", note);
        return spec.filter(s -> s.returnGeneratedValues("id")).map(row -> row.get("id", Integer.class)).one();
    }
    static Mono<Boolean> buy(int id, int n) {                                  // check and change in one statement
        return client.sql("UPDATE product SET stock = stock - :n WHERE id = :id AND stock >= :n").bind("n", n).bind("id", id)
            .fetch().rowsUpdated().map(rows -> rows == 1);
    }
    static Flux<Order> orders() {
        return client.sql("SELECT o.id, o.customer, i.product FROM orders o JOIN item i ON i.order_id = o.id ORDER BY o.id, i.product")
            .map(r -> new Row3(r.get("id", Integer.class), r.get("customer", String.class), r.get("product", String.class))).all()
            .bufferUntilChanged(Row3::orderId)
            .map(rows -> new Order(rows.getFirst().orderId(), rows.getFirst().customer(), rows.stream().map(Row3::product).toList()));
    }
    public static void main(String[] args) {
        ConnectionFactory factory = ConnectionFactories.get("r2dbc:h2:mem:///shop;DB_CLOSE_DELAY=-1");
        client = DatabaseClient.create(factory);
        sql("CREATE TABLE product(id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, name VARCHAR(50), stock INT, note VARCHAR(50))",
            "CREATE TABLE orders(id INT PRIMARY KEY, customer VARCHAR(50))",
            "CREATE TABLE item(order_id INT, product VARCHAR(50))",
            "INSERT INTO orders VALUES (1, 'ana'), (2, 'ben')",
            "INSERT INTO item VALUES (2, 'lamp'), (1, 'cup'), (1, 'spoon')").block();

        Mono<Integer> plan = addProduct("forgotten", 1, null);                    // never subscribed
        System.out.println("ids: " + addProduct("cup", 5, "blue").block() + ", " + addProduct("lamp", 1, null).block());
        System.out.println("rows: " + client.sql("SELECT name, stock, note FROM product ORDER BY id")
            .map(r -> r.get("name") + ":" + r.get("stock") + ":" + r.get("note")).all().collectList().block());

        List<Boolean> buyers = Flux.range(1, 8).flatMap(i -> buy(1, 1), 8).collectList().block();
        System.out.println("8 buyers at the same time, 5 cups: " + buyers.stream().filter(b -> b).count() + " bought, left "
            + client.sql("SELECT stock FROM product WHERE id = 1").map(r -> r.get(0, Integer.class)).one().block());
        System.out.println("orders: " + orders().collectList().block());
        System.out.println("IN: " + client.sql("SELECT name FROM product WHERE id IN (:ids) ORDER BY id").bind("ids", List.of(1, 2)).map(r -> r.get(0, String.class)).all().collectList().block());

        show("one() with two rows", client.sql("SELECT name FROM product").map(r -> r.get(0, String.class)).one());
        show("no row", client.sql("SELECT name FROM product WHERE id = 99").map(r -> r.get(0, String.class)).one().defaultIfEmpty("(empty)"));
        try { client.sql("SELECT :x").bind("x", null); } catch (IllegalArgumentException e) { System.out.println("bind(null): " + e.getMessage()); }
        show("wrong SQL", client.sql("SELECT nothing FROM nowhere").fetch().one());
    }
    static void show(String name, Mono<?> m) {
        System.out.println(name + ": " + m.map(Object::toString).onErrorResume(e -> Mono.just(e.getClass().getSimpleName())).block());
    }
}
`, out: `ids: 1, 2
rows: [cup:5:blue, lamp:1:null]
8 buyers at the same time, 5 cups: 5 bought, left 0
orders: [Order[id=1, customer=ana, products=[cup, spoon]], Order[id=2, customer=ben, products=[lamp]]]
IN: [cup, lamp]
one() with two rows: IncorrectResultSizeDataAccessException
no row: (empty)
bind(null): Value for parameter x must not be null. Use bindNull(…) instead.
wrong SQL: BadSqlGrammarException` },
  codes: [
    { title: 'JAVA', name: 'Transactions.java', lib: 'Spring R2DBC 7.1', note: 'What a transaction covers: rollback on error and on cancel, an error swallowed inside, an own subscribe that survives, and that zip does not run in parallel.', src: `import io.r2dbc.spi.*;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.r2dbc.connection.R2dbcTransactionManager;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.transaction.reactive.TransactionalOperator;
import reactor.core.publisher.*;

public class Transactions {
    static DatabaseClient client;
    static TransactionalOperator tx;

    static Mono<Void> change(String account, int by) {
        return client.sql("UPDATE account SET balance = balance + :by WHERE name = :name AND balance + :by >= 0").bind("by", by).bind("name", account)
            .fetch().rowsUpdated().flatMap(n -> n == 1 ? Mono.empty() : Mono.error(new IllegalStateException("no change for " + account)));
    }
    static Mono<Void> audit(String text) { return client.sql("INSERT INTO audit(text) VALUES (:t)").bind("t", text).then(); }
    static String state() {
        return client.sql("SELECT (SELECT balance FROM account WHERE name = 'A') AS a, (SELECT balance FROM account WHERE name = 'B') AS b, (SELECT COUNT(*) FROM audit) AS n")
            .map(r -> "A " + r.get("a") + ", B " + r.get("b") + ", audit " + r.get("n")).one().block();
    }
    static void run(String name, Mono<?> chain) {
        client.sql("UPDATE account SET balance = 100").then().then(client.sql("DELETE FROM audit").then()).block();
        String result = chain.thenReturn("ok").onErrorResume(e -> Mono.just(e.getMessage())).block();
        System.out.printf("%-34s %-20s %s%n", name, result, state());
    }
    static Mono<Integer> session() { return client.sql("SELECT SESSION_ID()").map(r -> r.get(0, Integer.class)).one(); }

    public static void main(String[] args) {
        ConnectionFactory factory = ConnectionFactories.get("r2dbc:h2:mem:///bank;DB_CLOSE_DELAY=-1");
        client = DatabaseClient.create(factory);
        tx = TransactionalOperator.create(new R2dbcTransactionManager(factory));
        client.sql("CREATE TABLE account(name VARCHAR(9) PRIMARY KEY, balance INT)").then()
            .then(client.sql("CREATE TABLE audit(text VARCHAR(50))").then())
            .then(client.sql("INSERT INTO account VALUES ('A', 100), ('B', 100)").then()).block();

        run("transfer 30", change("A", -30).then(change("B", 30)).as(tx::transactional));
        run("to a missing account, no tx", change("A", -30).then(change("X", 30)));
        run("to a missing account, tx", change("A", -30).then(change("X", 30)).as(tx::transactional));
        run("error swallowed inside", change("A", -30).then(change("X", 30)).onErrorComplete().as(tx::transactional));
        run("error replaced outside", change("A", -30).then(change("X", 30)).as(tx::transactional).onErrorComplete());
        run("cancelled in the middle", change("A", -30).then(Mono.never()).as(tx::transactional).timeout(java.time.Duration.ofMillis(200), Mono.empty()));
        run("audit in the chain", audit("try").then(change("X", 1)).as(tx::transactional));
        run("audit with its own subscribe", Mono.fromRunnable(() -> audit("try").subscribe()).then(change("X", 1)).as(tx::transactional));

        AtomicReference<String> inside = new AtomicReference<>();
        Mono.zip(session(), session()).map(t -> t.getT1().equals(t.getT2()) ? "one connection" : "two connections").doOnNext(inside::set).as(tx::transactional).block();
        System.out.println("zip inside a transaction:  " + inside);
        System.out.println("two chains without one:    " + Mono.zip(session(), session()).map(t -> t.getT1().equals(t.getT2()) ? "one connection" : "two connections").block());
    }
}
`, out: `transfer 30                        ok                   A 70, B 130, audit 0
to a missing account, no tx        no change for X      A 70, B 100, audit 0
to a missing account, tx           no change for X      A 100, B 100, audit 0
error swallowed inside             ok                   A 70, B 100, audit 0
error replaced outside             ok                   A 100, B 100, audit 0
cancelled in the middle            ok                   A 100, B 100, audit 0
audit in the chain                 no change for X      A 100, B 100, audit 0
audit with its own subscribe       no change for X      A 100, B 100, audit 1
zip inside a transaction:  one connection
two chains without one:    two connections` },
    { title: 'JAVA', name: 'RepositoryDemo.java', lib: 'Spring Data R2DBC 4.2', note: 'A repository over a record: derived query, save returns a new object, a save with an own id that is lost silently, optimistic locking with a retry that reads again, and a pool of two connections.', src: `import io.r2dbc.pool.*;
import io.r2dbc.spi.*;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.annotation.*;
import org.springframework.data.r2dbc.core.R2dbcEntityTemplate;
import org.springframework.data.r2dbc.repository.*;
import org.springframework.data.r2dbc.repository.support.R2dbcRepositoryFactory;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.*;
import reactor.util.retry.Retry;

record Product(@Id Integer id, String name, int stock, @Version Integer version) {
    Product take(int n) { return new Product(id, name, stock - n, version); }
}
record Country(@Id String code, String name) {}
interface Countries extends ReactiveCrudRepository<Country, String> {}
interface Products extends ReactiveCrudRepository<Product, Integer> {
    Flux<Product> findByStockLessThanOrderByName(int n);
    @Query("SELECT SUM(stock) FROM product") Mono<Long> totalStock();
}

public class RepositoryDemo {
    public static void main(String[] args) {
        ConnectionFactory h2 = ConnectionFactories.get("r2dbc:h2:mem:///data;DB_CLOSE_DELAY=-1");
        ConnectionPool pool = new ConnectionPool(ConnectionPoolConfiguration.builder(h2).initialSize(0).maxSize(2).maxAcquireTime(Duration.ofSeconds(2)).build());
        R2dbcEntityTemplate template = new R2dbcEntityTemplate(pool);
        template.getDatabaseClient().sql("CREATE TABLE product(id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, name VARCHAR(50), stock INT, version INT)").then()
            .then(template.getDatabaseClient().sql("CREATE TABLE country(code VARCHAR(2) PRIMARY KEY, name VARCHAR(50))").then()).block();
        Products products = new R2dbcRepositoryFactory(template).getRepository(Products.class);

        Product cup = new Product(null, "cup", 5, null), saved = products.save(cup).block();
        System.out.println("before " + cup + "\\nsaved  " + saved);
        products.saveAll(Flux.just(new Product(null, "lamp", 1, null), new Product(null, "bowl", 2, null))).blockLast();
        System.out.println("little stock: " + products.findByStockLessThanOrderByName(3).map(Product::name).collectList().block() + ", total " + products.totalStock().block());

        products.save(saved.take(1)).block();
        System.out.println("second save of the old object: " + products.save(saved.take(1)).map(Object::toString).onErrorResume(OptimisticLockingFailureException.class, e -> Mono.just("OptimisticLockingFailureException")).block());

        AtomicInteger reads = new AtomicInteger();
        Mono<Product> buy = Mono.defer(() -> { reads.incrementAndGet(); return products.findById(saved.id()); }).delayElement(Duration.ofMillis(20)).flatMap(p -> products.save(p.take(1)))
            .retryWhen(Retry.max(10).filter(OptimisticLockingFailureException.class::isInstance));
        Flux.range(1, 3).flatMap(i -> buy).blockLast();
        System.out.println("3 buyers with retry: " + products.findById(saved.id()).block() + ", more than 3 reads: " + (reads.get() > 3));

        Countries countries = new R2dbcRepositoryFactory(template).getRepository(Countries.class);
        System.out.println("save with own id:   " + countries.save(new Country("IN", "India")).block() + ", rows in the table: " + countries.count().block());
        System.out.println("insert with own id: " + template.insert(new Country("IN", "India")).block() + ", rows in the table: " + countries.count().block());

        Connection a = pool.create().block(), b = pool.create().block();                         // taken and not given back
        System.out.println("pool empty: " + products.count().map(Object::toString).onErrorResume(e -> Mono.just(e.getClass().getSimpleName())).block());
        Mono.from(a.close()).then(Mono.from(b.close())).block();
        System.out.println("given back: " + products.count().block() + " products");
        pool.dispose();
    }
}
`, out: `before Product[id=null, name=cup, stock=5, version=null]
saved  Product[id=1, name=cup, stock=5, version=0]
little stock: [bowl, lamp], total 8
second save of the old object: OptimisticLockingFailureException
3 buyers with retry: Product[id=1, name=cup, stock=1, version=4], more than 3 reads: true
save with own id:   Country[code=IN, name=India], rows in the table: 0
insert with own id: Country[code=IN, name=India], rows in the table: 1
pool empty: DataAccessResourceFailureException
given back: 3 products` },
  ],
  quiz: [
    ['Where does a reactive transaction keep its connection?', ['In a ThreadLocal', 'In the Reactor Context', 'In the entity', 'In a static field'], 1, 'So it survives a change of thread, and is lost with an own subscribe.'],
    ['`save(new Country("IN", "India"))` with a self-assigned id does not store a row. Why?', ['Strings cannot be ids', 'Records are not supported', 'It is taken for an update', 'The table is locked'], 2, 'Use template.insert, Persistable or @Version.'],
    ['Pool of 10 connections, 1 000 requests at once. How many queries run at the same time?', ['10', '1 000', '256', 'One per CPU core'], 0, 'Reactive does not multiply connections.'],
  ],
  cheat: ['JDBC blocks by design; R2DBC has its own drivers and `Publisher`s.', '`DatabaseClient`: `:name`, `bindNull(type)`, `one / first / all / rowsUpdated`.', 'Spring Data R2DBC: no session, no lazy loading, no relationships.', '`save`: id null → insert, id set → update (0 rows, no error!); go on with the returned object.', 'Transaction = one chain, one connection, kept in the context.', 'Rollback on error and cancel; swallowed inside → commit.', 'Pool: set `max-size` and `max-acquire-time`.', '1 : n: join + `ORDER BY` + `bufferUntilChanged`.', 'Flyway / Liquibase still need JDBC.'],
}),
'reactive-vs-virtual-threads': lesson({
  min: 26,
  learn: ['Compare three models: platform threads, event loop, virtual threads', 'Calculate the limit of each with Little’s law', 'Write the same task in both styles and compare the code', 'Know where virtual threads need limits of your own', 'Name the cases in which reactive remains the better choice', 'Defend a decision in an interview, and migrate step by step'],
  met: ['Question', 'Choice', 'Trap'],
  boxes: [['req', 'Requests', 'user', 'many, waiting'], ['mvc', 'MVC, platform', 'server', '200 threads'], ['vt', 'MVC, virtual', 'layers', 'one per request'], ['flux', 'WebFlux', 'bolt', 'event loop'], ['lim', 'Limit', 'lock', 'pool, semaphore'], ['db', 'Backend', 'db', 'the real limit']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'NUMBERS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three answers to the same problem: waiting',
      p: ['A typical request of a business application calculates for 2 ms and waits for 100 ms, for a database and two other services. As long as each waiting request occupies an operating system thread, the number of threads is the limit. Around 2015 the answer was: do not wait, write reactively. Since Java 21 there is a second one: wait, but with threads that cost almost nothing.',
        'Both solve the **same** problem, so it is worth comparing them soberly. The question “WebFlux or virtual threads?” is asked in nearly every interview for Spring positions today. In this lesson you get the calculation, the same task in both styles, and a list of cases in which one or the other is right.'],
      c: ['key', 'Both are answers to waiting. Neither makes calculating faster.'], on: ['req', 'mvc', 'vt', 'flux'], note: '2 ms calculating + 100 ms waiting', m: ['who waits, and how?', '—', 'more threads'] },
    { tag: 'CONCEPT', n: 'Little’s law', h: 'Little’s law: open requests = rate × time',
      p: ['The number of requests that are in the system at the same time is L = λ × W: rate times duration. 2 000 requests per second at 102 ms each are 204 open requests. If 200 platform threads are available, the pool is exactly full, and each additional request waits in the queue. If the other service becomes slow and answers in one second, 2 000 are open, and only 200 per second are finished.',
        'That is the moment for which all these techniques were made. With virtual threads or an event loop 2 000 open requests are no problem: they cost a few kilobytes each. But look at the other limit too: 2 ms of calculation on 8 cores allow at most 4 000 requests per second. No model changes that.'],
      table: [['', '100 ms waiting', '1 s waiting'], ['open at 2 000/s', '204', '2 004'], ['200 platform threads', 'just enough', '≈ 200/s'], ['virtual / event loop', 'enough', 'enough'], ['CPU limit, 8 cores', '4 000/s', '4 000/s']],
      c: ['key', 'L = λ × W. More waiting time means more open requests, not more work.'], on: ['req', 'mvc', 'db'], o: { mem: { l: 'OPEN = RATE × TIME', c: ['2 000/s × 0.1 s = 204', '2 000/s × 1 s = 2 004', 'threads: 200'], hl: [1] } }, note: 'open = rate × (cpu + wait)', m: ['how many open?', 'λ × W', 'cores forgotten'] },
    { tag: 'CONCEPT', n: 'Event loop', h: 'Model 1: the event loop gives the thread back by hand',
      p: ['In WebFlux you cut the task into pieces: before the call, after the call. The piece ends by returning a `Mono`, and the thread is free. The **program** describes where the waiting is; the state between the pieces lies in lambda objects on the heap. The runtime does not need to know anything, therefore it worked already with Java 8.',
        'The price is paid by the language: `if`, `for`, `try` and `return` become operators; the stack trace, the debugger and `ThreadLocal` no longer fit; and the style is contagious, since a method that calls a `Mono` must return a `Mono` itself. This is called **function colouring**. In return backpressure, cancellation and combining of streams are included.'],
      c: ['warn', 'Reactive is contagious: whoever calls a Mono has to return a Mono.'], on: ['req', 'flux', 'db'], f: [['req', 'flux', 'good', ''], ['flux', 'db', 'good', 'callback']], note: 'return repo.find(id).flatMap(this::price).map(this::view);', m: ['who gives back the thread?', 'your code', 'operators everywhere'] },
    { tag: 'CONCEPT', n: 'Virtual thread', h: 'Model 2: the JVM gives the thread back',
      p: ['A virtual thread runs on a **carrier**, a platform thread from a small ForkJoinPool with as many threads as cores. If the code calls `socket.read()`, the JVM unmounts the virtual thread: its stack is copied to the heap, and the carrier takes the next one. When the data has arrived, it continues, perhaps on another carrier. That is the same as in the event loop, only that the **JVM** cuts the pieces.',
        'The code stays ordinary: loops, `try`, stack traces, debugger, `ThreadLocal`. In Spring Boot `spring.threads.virtual.enabled=true` is enough, and Tomcat takes a new virtual thread per request. Since JDK 24 (JEP 491) waiting inside `synchronized` no longer holds the carrier; with 21 to 23 this **pinning** was the most important trap. Native code still holds it.'],
      c: ['key', 'Event loop and virtual thread do the same. One cuts by hand, the other lets the JVM cut.'], on: ['req', 'vt', 'db'], f: [['req', 'vt', 'good', '1 : 1'], ['vt', 'db', 'good', 'read(): unmount']], note: 'spring.threads.virtual.enabled=true', m: ['who gives back the thread?', 'the JVM', 'pinning (JDK 21–23)'] },
    { tag: 'SOLUTION', n: 'Side by side', h: 'The same task in both styles',
      p: ['Load an order, then customer and prices at the same time, tolerate missing recommendations. Reactive: `flatMap`, `zip`, `timeout`, `onErrorResume`. With virtual threads: call a method, two `Future`s from `newVirtualThreadPerTaskExecutor()` or **structured concurrency** (`StructuredTaskScope`, still a preview in JDK 25 and 26), `try/catch`. The code tab shows both with equal results.',
        'Count not the lines but the questions a reader has to ask. In the first version: what if empty, on which thread, who subscribes? In the second: who ends the second call if the first fails? With plain futures nobody does; that is what `StructuredTaskScope` is for. Reactor has solved cancellation from the start, and this remains one of its real strengths.'],
      table: [['', 'Reactive', 'Virtual threads'], ['one after another', '`flatMap`', '`;`'], ['at the same time', '`zip`', 'executor, `StructuredTaskScope`'], ['error', '`onErrorResume`', '`try/catch`'], ['timeout', '`.timeout(d)`', '`future.get(d)`, scope with a deadline'], ['cancel', 'built in', '`interrupt`, scope']],
      c: ['tip', 'Compare the questions that a reader has to ask, not the lines.'], on: ['vt', 'flux'], note: 'var c = scope.fork(() -> customers.find(id));', m: ['which code?', 'the one your team can read', 'counting lines'] },
    { tag: 'PROBLEM', n: 'No limit', h: 'Virtual threads remove a limit that protected you',
      p: ['A pool of 200 threads was also a **brake**: never more than 200 calls to the database at once. With virtual threads 10 000 requests arrive at the backend unbraked. The HikariCP pool with ten connections lets 9 990 wait, and after 30 seconds an exception comes for nearly all of them. The service behind that has no such pool simply breaks down.',
        'So give each scarce thing its own limit: a `Semaphore` around the call, a connection pool with a short timeout, Tomcat’s `max-connections`, or `@ConcurrencyLimit` from Spring Framework 7. **Never** a pool of virtual threads: they are not scarce and are created per task. In Reactor the same place is called `flatMap(f, 20)`; and it can be forgotten just as well.'],
      c: ['warn', 'Do not limit the threads, limit the calls: Semaphore or pool per backend.'], on: ['vt', 'lim', 'db'], bad: ['db'], f: [['vt', 'lim', 'good', '10 000'], ['lim', 'db', 'good', '20']], o: { mem: { l: '10 000 REQUESTS', c: ['10 connections busy', '9 990 waiting', '30 s → timeout'], hl: [1, 2] } }, note: 'limit.acquire(); try { return client.call(); } finally { limit.release(); }', m: ['who brakes?', 'Semaphore, pool', 'pool of virtual threads'] },
    { tag: 'PROBLEM', n: 'Traps of virtual threads', h: 'ThreadLocal caches, pinning, calculating',
      p: ['A `ThreadLocal` with an expensive object (`SimpleDateFormat`, a buffer of 1 MB) was a cache in a pool of 200 threads. With a new thread per request it is created **each time**, 10 000 times at once. Use immutable objects or a real pool. For values that are passed on, `ScopedValue` (final since JDK 25) is cheaper than `ThreadLocal`.',
        'Long calculations occupy the carrier, since virtual threads are not taken away by a time slice: eight threads that calculate for a second each stop all others on eight cores. So CPU work goes to an executor with platform threads. And look with the right tools: `jcmd <pid> Thread.dump_to_file -format=json`, the JFR event `jdk.VirtualThreadPinned`; the old `jstack` does not show virtual threads.'],
      table: [['Trap', 'Remedy'], ['`ThreadLocal` as a cache', 'immutable object, pool'], ['`synchronized` + I/O on JDK 21–23', 'JDK 24+, or `ReentrantLock`'], ['native code that waits', 'own platform threads'], ['long calculation', 'fixed pool, one thread per core']],
      c: ['warn', 'Virtual threads are for waiting. Calculations belong to platform threads.'], on: ['vt'], bad: ['vt'], note: 'jcmd <pid> Thread.dump_to_file -format=json dump.json', m: ['what still blocks?', 'calculating, native code', 'ThreadLocal cache'] },
    { tag: 'CONCEPT', n: 'What reactive keeps', h: 'What reactive can still do better',
      p: ['**Streams with backpressure.** A million rows from the database to a slow client, live prices to 20 000 browsers, a pipeline from Kafka through enrichment to a socket: with `Flux` demand, batching, time windows and cancellation are one chain. With threads you build this from `BlockingQueue`s, and it is work that Reactor has done already.',
        '**Many very long connections.** 100 000 idle WebSockets cost less in Netty than as 100 000 virtual threads with their stacks, although these also are feasible. **Gateways** such as Spring Cloud Gateway hardly do anything but pass on bytes. And where **everything** is reactive already and the team has mastered it, a rebuild brings nothing for the users.'],
      c: ['key', 'Request and answer: virtual threads. Data that flows: reactive.'], on: ['flux', 'req'], f: [['flux', 'req', 'good', 'Flux with demand']], note: 'kafka.receive().bufferTimeout(100, ofMillis(50)).concatMap(this::enrich)', m: ['when Flux?', 'streams, gateways', 'CRUD'], hub: [['rest', 'websockets-sse']] },
    { tag: 'CONCEPT', n: 'Measured', h: 'What measurements show',
      p: ['Published comparisons and your own measurements usually give the same picture: with few open requests all three are equal. If the backend becomes slow, platform threads break down at the size of the pool, while the other two continue. Between virtual threads and WebFlux there is a difference of some percent, sometimes in one direction and sometimes in the other. The **database** decides far earlier.',
        'Measure properly: with an open model, that is a fixed arrival rate (otherwise the load generator brakes together with the server), with a realistic waiting time of the backend, after warming up, and looking at p99 instead of the average. The code tab does it on a small scale: 2 000 tasks that wait for 100 ms, in the three models.'],
      c: ['tip', 'If your measurement shows a factor of ten between them, look for an error in the measurement.'], on: ['mvc', 'vt', 'flux', 'db'], o: { mem: { l: '2 000 × 100 ms WAITING', c: ['200 platform: 1.0 s', 'virtual: ≈ 0.1 s', 'event loop: ≈ 0.1 s'], hl: [0] } }, note: 'arrival rate fixed, p99, slow backend', m: ['which is faster?', 'waiting: both equal', 'closed load model'] },
    { tag: 'CONCEPT', n: 'Mixed forms', h: 'Mixing: what works and what does not',
      p: ['`WebClient` in an MVC application is fine: `Flux` and `Mono` as return types are supported by MVC through asynchronous servlets, and `block()` on a virtual thread is cheap. For simple calls take `RestClient` or an `@HttpExchange` interface. Streaming with `Flux<ServerSentEvent>` also works from an MVC controller; writing itself is then blocking.',
        'In the other direction it is difficult: blocking code in WebFlux needs `boundedElastic` for every call. Reactor can put this scheduler on virtual threads, and WebFlux can run blocking controller methods on an executor of its own. This is a bridge for **a few** old libraries, not a basis for a new project. JPA in WebFlux remains the worst combination of all.'],
      table: [['Mixture', 'Verdict'], ['MVC + `WebClient`', 'works; `RestClient` is simpler'], ['MVC + `Flux` as SSE', 'works well'], ['WebFlux + one blocking library', '`boundedElastic`'], ['WebFlux + JPA', 'do not']],
      c: ['warn', 'Reactive in MVC is harmless. Blocking in WebFlux is dangerous.'], on: ['vt', 'flux', 'lim'], note: 'reactor.schedulers.defaultBoundedElasticOnVirtualThreads=true', m: ['may I mix?', 'Flux in MVC: yes', 'JPA in WebFlux'] },
    { tag: 'SOLUTION', n: 'Migration', h: 'Migrating, in both directions, step by step',
      p: ['From platform to virtual threads: JDK 25, set the property, then the real work: find the hidden limits. Which backend was protected by the thread pool? Give each one a semaphore or pool timeout. Look for `ThreadLocal` caches, run a load test with a slow backend, watch for pinning with JFR. Switch on for one instance first.',
        'From WebFlux to MVC: only if the style costs more than it brings, such as many mistakes, long training periods, much `boundedElastic`. Go from the edge inwards: new services with MVC; within a service one endpoint at a time is hardly possible, since both frameworks do not run in one application. Business logic without `Mono` in its signatures helps with **both** directions, so keep reactive types at the edges.'],
      c: ['tip', 'Keep the domain free of Mono and Flux. Then the framework is exchangeable.'], on: ['mvc', 'vt', 'lim'], f: [['mvc', 'vt', 'good', '1 property'], ['vt', 'lim', 'good', 'add limits']], note: '1. JDK  2. limits  3. property  4. load test  5. one instance', m: ['how to change?', 'limits first', 'only the property'] },
    { tag: 'CONCEPT', n: 'Decision', h: 'A decision in five questions',
      p: ['1. Does the application **wait** much with many open requests? If not, plain threads are enough. 2. Does data **flow** for a long time, with a need for backpressure? Then reactive. 3. Is there a blocking library in the way, JPA above all? Then not WebFlux. 4. Which style does the **team** master, including debugging at night? 5. Which JDK runs in production?',
        'For a new service with request and answer, database and JDK 21 or higher the result is nearly always: Spring MVC with virtual threads. For a gateway or a streaming service: WebFlux. Write the decision down with its reasons, a page as an ADR, because in two years somebody will ask why.'],
      table: [['Situation', 'Choice'], ['CRUD with JPA', 'MVC + virtual threads'], ['aggregation of several services', 'MVC + virtual threads, or WebFlux'], ['gateway, proxy', 'WebFlux (Spring Cloud Gateway)'], ['live data to many clients', 'WebFlux'], ['much calculation', 'platform threads, fixed pool'], ['JDK 17 and slow backends', 'WebFlux, or upgrade']],
      c: ['key', 'Default today: MVC with virtual threads. Reactive for data that flows.'], on: ['vt', 'flux'], note: 'ADR 7: MVC + virtual threads, because …', m: ['which one?', '5 questions', 'fashion'] },
    { tag: 'INTERVIEW', n: 'Questions', h: '“Are virtual threads the end of reactive programming?”',
      p: ['A good answer has three parts. For request and answer: yes, the main reason to accept the harder style has gone. For streams, backpressure and event processing: no, there Reactive Streams solve a different problem. And below the surface: Netty, `WebClient`, R2DBC and Spring AI’s streaming remain reactive, so knowledge of `Flux` is still needed.',
        'Avoid the two extremes “WebFlux is dead” and “WebFlux is faster”. Give Little’s law with numbers, name the lost brake as a trap, and finish with what you would choose for the interviewer’s own product.'],
      table: [['Question', 'Answer'], ['Pool of virtual threads?', 'no, one per task; limit with a `Semaphore`'], ['Do they make a request faster?', 'no, more open at once'], ['Pinning?', 'JDK 21–23 with `synchronized`; since 24 only native code'], ['Backpressure with threads?', '`BlockingQueue`, `Semaphore`: blocking is the brake'], ['CPU-bound?', 'cores are the limit, neither helps'], ['Reactive types in the domain?', 'avoid, keep them at the edge']],
      c: ['tip', 'Law, trap, choice: L = λ × W, the lost brake, MVC or streams.'], on: ['req', 'vt', 'flux', 'lim'], note: '“WebFlux or virtual threads: what would you take for us?”', m: ['—', 'numbers + trap + choice', '“X is dead”'] },
    { tag: 'RECAP', n: 'Rules', h: 'The module on one page',
      p: ['Reactive Streams: credit up, data down. Reactor: a plan that runs on subscription. Schedulers: subscribe up, publish down. WebFlux and R2DBC: a chain without waiting from the socket to the database. Virtual threads: the same effect for ordinary code, without backpressure, but with limits that you have to set yourself.',
        'You can now read and write reactive code, and you know when to leave it alone. The next module goes from the single service to several: microservices and domain-driven design.'],
      table: [['Model', 'Strong in', 'Look out for'], ['platform threads', 'calculating, few open requests', 'pool size'], ['virtual threads', 'request and answer, much waiting', 'limits, `ThreadLocal` caches'], ['reactive', 'streams, gateways, cancellation', 'blocking calls, readability']],
      c: ['key', 'Waiting: virtual threads. Flowing: reactive. Calculating: cores.'], on: ['req', 'mvc', 'vt', 'flux', 'lim', 'db'], note: 'wait | flow | calculate', m: ['which model?', 'wait, flow, calculate', '—'] },
  ],
  code: { title: 'JAVA', name: 'ThreeModels.java', lib: 'Reactor 3.9', local: 'needs JDK 21+ with real threads and timing', note: 'The same 2 000 tasks of 100 ms waiting on 200 platform threads, on virtual threads and on Reactor’s timer; then calculating, where no model helps.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;

public class ThreeModels {
    static final int TASKS = 2000, WAIT = 100;

    static long blocking(ExecutorService pool) throws Exception {
        long start = System.nanoTime();
        try (pool) {
            List<Future<Integer>> all = new ArrayList<>();
            for (int i = 0; i < TASKS; i++) { int n = i; all.add(pool.submit(() -> { Thread.sleep(WAIT); return n; })); }
            long sum = 0;
            for (Future<Integer> f : all) sum += f.get();
            if (sum != (TASKS - 1L) * TASKS / 2) throw new IllegalStateException();
        }
        return (System.nanoTime() - start) / 1_000_000;
    }
    static long reactive() {
        long start = System.nanoTime();
        Flux.range(0, TASKS).flatMap(i -> Mono.just(i).delayElement(Duration.ofMillis(WAIT)), TASKS).blockLast();
        return (System.nanoTime() - start) / 1_000_000;
    }
    static String little(double rate, double cpuMs, double waitMs, int threads, int cores) {
        double open = rate * (cpuMs + waitMs) / 1000, byThreads = threads * 1000 / (cpuMs + waitMs), byCpu = cores * 1000 / cpuMs;
        return String.format(Locale.ROOT, "wait %4.0f ms: open %.0f, limit of %d threads %.0f/s, limit of %d cores %.0f/s", waitMs, open, threads, byThreads, cores, byCpu);
    }
    public static void main(String[] args) throws Exception {
        System.out.println(little(2000, 2, 100, 200, 8));
        System.out.println(little(2000, 2, 1000, 200, 8));

        long platform = blocking(Executors.newFixedThreadPool(200)), virtual = blocking(Executors.newVirtualThreadPerTaskExecutor()), flux = reactive();
        System.out.println("200 platform threads: at least 1000 ms: " + (platform >= 1000));
        System.out.println("virtual threads:      under 1000 ms:    " + (virtual < 1000));
        System.out.println("Reactor:              under 1000 ms:    " + (flux < 1000));

        // The lost brake: how many reach the backend at the same time?
        AtomicInteger now = new AtomicInteger(), peak = new AtomicInteger();
        Callable<Void> backend = () -> { peak.accumulateAndGet(now.incrementAndGet(), Math::max); Thread.sleep(20); now.decrementAndGet(); return null; };
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 1000; i++) pool.submit(backend); }
        System.out.println("without a limit more than 100 at once: " + (peak.getAndSet(0) > 100));
        Semaphore limit = new Semaphore(20);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 1000; i++) pool.submit(() -> { limit.acquire(); try { return backend.call(); } finally { limit.release(); } });
        }
        System.out.println("with a Semaphore(20), at most: " + peak.get());
    }
}
`, out: `wait  100 ms: open 204, limit of 200 threads 1961/s, limit of 8 cores 4000/s
wait 1000 ms: open 2004, limit of 200 threads 200/s, limit of 8 cores 4000/s
200 platform threads: at least 1000 ms: true
virtual threads:      under 1000 ms:    true
Reactor:              under 1000 ms:    true
without a limit more than 100 at once: true
with a Semaphore(20), at most: 20` },
  codes: [
    { title: 'JAVA', name: 'BothStyles.java', lib: 'Reactor 3.9', note: 'The same order page in both styles, with the same results: parallel calls, an optional part with a timeout, not found, and what happens to the second call when the first fails.', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import reactor.core.publisher.*;

public class BothStyles {
    record Page(String customer, long price, List<String> tips) {}
    static class NotFound extends RuntimeException { NotFound(String m) { super(m); } }

    // ---- blocking services and the version with virtual threads
    static class Blocking {
        final List<String> log = Collections.synchronizedList(new ArrayList<>());
        String customer(int id) throws InterruptedException { Thread.sleep(50); if (id == 9) throw new NotFound("customer " + id); return "ana"; }
        long price(int id) throws InterruptedException {
            try { Thread.sleep(300); } catch (InterruptedException e) { log.add("price interrupted"); throw e; }
            log.add("price finished"); return 1130;
        }
        List<String> tips(int id) throws InterruptedException { Thread.sleep(id == 2 ? 5000 : 10); return List.of("lamp"); }

        Page page(int id) throws Exception {
            try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
                var customer = pool.submit(() -> customer(id));
                var price = pool.submit(() -> price(id));
                var tips = pool.submit(() -> tips(id));
                try {
                    List<String> t;
                    try { t = tips.get(200, TimeUnit.MILLISECONDS); } catch (TimeoutException e) { tips.cancel(true); t = List.of(); }
                    return new Page(customer.get(), price.get(), t);
                } catch (ExecutionException e) {
                    pool.shutdownNow();                                       // without this line close() waits for the others
                    throw e.getCause() instanceof RuntimeException r ? r : e;
                }
            }
        }
    }
    // ---- the reactive version
    static class Reactive {
        final List<String> log = Collections.synchronizedList(new ArrayList<>());
        Mono<String> customer(int id) { return Mono.delay(Duration.ofMillis(50)).flatMap(x -> id == 9 ? Mono.error(new NotFound("customer " + id)) : Mono.just("ana")); }
        Mono<Long> price(int id) { return Mono.delay(Duration.ofMillis(300)).thenReturn(1130L).doOnSuccess(p -> log.add("price finished")).doOnCancel(() -> log.add("price cancelled")); }
        Mono<List<String>> tips(int id) { return Mono.delay(Duration.ofMillis(id == 2 ? 5000 : 10)).thenReturn(List.of("lamp")); }

        Mono<Page> page(int id) {
            return Mono.zip(customer(id), price(id), tips(id).timeout(Duration.ofMillis(200), Mono.just(List.of())))
                .map(t -> new Page(t.getT1(), t.getT2(), t.getT3()));
        }
    }
    public static void main(String[] args) throws Exception {
        for (int id : new int[] {1, 2, 9}) {
            Blocking b = new Blocking();
            Reactive r = new Reactive();
            String x, y;
            try { x = b.page(id).toString(); } catch (NotFound e) { x = "404 " + e.getMessage(); }
            y = r.page(id).map(Page::toString).onErrorResume(NotFound.class, e -> Mono.just("404 " + e.getMessage())).block();
            System.out.println("virtual  " + x + " " + b.log);
            System.out.println("reactive " + y + " " + r.log);
        }
    }
}
`, out: `virtual  Page[customer=ana, price=1130, tips=[lamp]] [price finished]
reactive Page[customer=ana, price=1130, tips=[lamp]] [price finished]
virtual  Page[customer=ana, price=1130, tips=[]] [price finished]
reactive Page[customer=ana, price=1130, tips=[]] [price finished]
virtual  404 customer 9 [price interrupted]
reactive 404 customer 9 [price cancelled]` },
    { title: 'JAVA', name: 'Brake.java', lib: 'Reactor 3.9', note: 'Backpressure in both worlds: a BlockingQueue brakes the producer by blocking a virtual thread, Flux through demand. Then a ThreadLocal cache that works in a pool and not with virtual threads.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.*;
import reactor.core.scheduler.Schedulers;

public class Brake {
    static final int ROWS = 500, BUFFER = 8;

    /** Producer and consumer as two virtual threads; put() waits when the queue is full. */
    static int threads() throws Exception {
        var queue = new ArrayBlockingQueue<Integer>(BUFFER);
        var ahead = new AtomicInteger();
        var peak = new AtomicInteger();
        Thread producer = Thread.startVirtualThread(() -> {
            try { for (int i = 1; i <= ROWS; i++) { queue.put(i); peak.accumulateAndGet(ahead.incrementAndGet(), Math::max); } queue.put(-1); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        long sum = 0;
        for (int row; (row = queue.take()) != -1; ) { sum += row; if (row % 10 == 0) Thread.sleep(1); ahead.decrementAndGet(); }
        producer.join();
        if (sum != ROWS * (ROWS + 1L) / 2) throw new IllegalStateException();
        return peak.get();
    }
    /** The same with demand: publishOn asks for at most BUFFER rows in advance. */
    static int reactive() {
        var ahead = new AtomicInteger();
        var peak = new AtomicInteger();
        long sum = Flux.range(1, ROWS).doOnNext(i -> peak.accumulateAndGet(ahead.incrementAndGet(), Math::max))
            .publishOn(Schedulers.boundedElastic(), BUFFER)
            .doOnNext(row -> { if (row % 10 == 0) sleep(1); ahead.decrementAndGet(); })
            .reduce(0L, (a, b) -> a + b).block();
        if (sum != ROWS * (ROWS + 1L) / 2) throw new IllegalStateException();
        return peak.get();
    }
    static void sleep(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { throw new IllegalStateException(e); } }

    public static void main(String[] args) throws Exception {
        System.out.println("BlockingQueue(8): rows ahead stay below 12: " + (threads() < 12));
        System.out.println("publishOn(…, 8):  rows ahead stay below 12: " + (reactive() < 12));

        // A ThreadLocal as a cache: useful in a pool, useless with one thread per task
        AtomicInteger created = new AtomicInteger();
        ThreadLocal<byte[]> buffer = ThreadLocal.withInitial(() -> { created.incrementAndGet(); return new byte[1024]; });
        try (var pool = Executors.newFixedThreadPool(4)) { for (int i = 0; i < 1000; i++) pool.submit(() -> buffer.get()[0]++); }
        System.out.println("ThreadLocal cache, pool of 4:       at most 4 buffers: " + (created.getAndSet(0) <= 4));
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 1000; i++) pool.submit(() -> buffer.get()[0]++); }
        System.out.println("ThreadLocal cache, virtual threads: " + created.get() + " buffers");
        System.out.println("block() on a virtual thread is allowed: " + CompletableFuture.supplyAsync(() -> Mono.just("yes").hide().block(), Executors.newVirtualThreadPerTaskExecutor()).get());
    }
}
`, out: `BlockingQueue(8): rows ahead stay below 12: true
publishOn(…, 8):  rows ahead stay below 12: true
ThreadLocal cache, pool of 4:       at most 4 buffers: true
ThreadLocal cache, virtual threads: 1000 buffers
block() on a virtual thread is allowed: yes` },
  ],
  quiz: [
    ['1 000 requests per second, each takes 500 ms. How many are open at the same time?', ['50', '500', '1 000', '2 000'], 1, 'L = λ × W = 1 000 × 0.5.'],
    ['After switching to virtual threads the database pool reports timeouts under load. Why?', ['Virtual threads cannot use JDBC', 'The thread pool had limited the number of simultaneous requests', 'The JDK is too new', 'Queries have become slower'], 1, 'The old limit has gone; give each scarce thing its own.'],
    ['A service pushes live prices to 20 000 browsers and has to brake slow ones. What fits best?', ['MVC with 200 threads', 'A batch job', 'WebFlux', 'JPA'], 2, 'Data that flows, with backpressure and long connections.'],
  ],
  cheat: ['Little: open = rate × time; platform threads limit “open”.', 'Event loop: your code cuts the task; virtual threads: the JVM does.', 'Neither helps with calculating: cores are the limit.', 'Virtual threads: one per task, never a pool; limit with `Semaphore`.', 'Pinning by `synchronized` ended with JDK 24 (JEP 491).', '`ThreadLocal` as a cache does not work with virtual threads.', 'Default: MVC + virtual threads; streams and gateways: WebFlux.', '`Flux` in MVC is fine, JPA in WebFlux is not.', 'Keep `Mono` / `Flux` out of the domain.'],
}),
};
