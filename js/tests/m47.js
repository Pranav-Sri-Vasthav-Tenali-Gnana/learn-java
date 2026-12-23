export default {
'reactive-streams': [
  ['m', 'What does backpressure mean?', ['The server refuses requests', 'The consumer tells the producer how many elements it may send', 'Data is compressed', 'The producer raises its speed'], 1, 'The means is request(n) on the subscription.'],
  ['m', 'Which four types belong to `java.util.concurrent.Flow`?', ['Mono, Flux, Scheduler, Context', 'Source, Sink, Pipe, Filter', 'Publisher, Subscriber, Subscription, Processor', 'Future, Task, Executor, Queue'], 2, 'The same four as in org.reactivestreams.'],
  ['m', 'In which order may signals come?', ['onSubscribe, onNext*, then at most one of onError or onComplete', 'onNext, onSubscribe, onComplete', 'onComplete, then onNext', 'In any order'], 0, 'After an end signal nothing may follow.'],
  ['m', 'A subscriber never calls `request`. What happens?', ['It receives everything', 'It receives one element', 'IllegalStateException', 'It receives no element'], 3, 'No demand, no data.'],
  ['m', '`request(2)` and shortly after `request(3)`: how many elements may arrive?', ['3', '5', '2', '6'], 1, 'Demand adds up.'],
  ['m', 'What does `request(Long.MAX_VALUE)` mean?', ['An error', 'Exactly that many elements must come', 'Without limit; backpressure is switched off', 'Cancel'], 2, 'Rule 3.17 calls it effectively unbounded.'],
  ['m', 'What must happen on `request(0)`?', ['onError with IllegalArgumentException', 'Nothing', 'onComplete', 'All elements are sent'], 0, 'Rule 3.9: demand must be positive, and the violation is reported as a signal.'],
  ['m', 'Why does a naive publisher overflow the stack?', ['Too many threads', 'The buffer is too large', 'AtomicLong is recursive', 'onNext calls request(1), which calls onNext, and so on'], 3, 'A drain loop avoids the recursion.'],
  ['m', 'What is a cold publisher?', ['One without data', 'One that starts anew for each subscriber', 'One that is cancelled', 'One without backpressure'], 1, 'Two subscribers, two runs.'],
  ['m', 'Which source is hot?', ['A database query', 'A range from 1 to 10', 'Mouse movements', 'An HTTP request that starts on subscribe'], 2, 'It produces whether somebody listens or not.'],
  ['m', 'What does `SubmissionPublisher.submit` do when the buffer of a subscriber is full?', ['It blocks the caller', 'It drops the element', 'It throws at once', 'It enlarges the buffer without limit'], 0, 'offer is the method that drops.'],
  ['m', 'How large is the default buffer, `Flow.defaultBufferSize()`?', ['16', '1024', 'unlimited', '256'], 3, 'Per subscriber.'],
  ['m', 'A consumer is slower than the source on average. Does a larger buffer help?', ['Yes, always', 'No, it only delays the problem', 'Yes, if it is unbounded', 'Only with several threads'], 1, 'Buffers help only against short peaks.'],
  ['m', 'Which strategy fits a display of the current stock price?', ['Unbounded buffer', 'Error', 'Keep only the latest value', 'Block the exchange'], 2, 'Old prices are of no interest.'],
  ['m', 'A `filter` stage drops an element. What must it do?', ['request(1) from above', 'Send null below', 'Complete', 'Nothing'], 0, 'Otherwise the subscriber below waits for ever.'],
  ['m', 'In which direction does `cancel` travel?', ['From publisher to subscriber', 'Nowhere', 'In both directions', 'From subscriber up to the source'], 3, 'Like the demand.'],
  ['m', 'May elements still arrive after `cancel()`?', ['No, never', 'Yes, those that were already on the way', 'Only errors', 'Only with SubmissionPublisher'], 1, 'Rule 2.8: the subscriber must be prepared for it.'],
  ['m', 'How is “no value” expressed in a reactive stream?', ['onNext(null)', 'onError', 'onComplete without an element', 'cancel'], 2, 'null is forbidden as an element.'],
  ['m', 'Where does the JDK itself use `Flow`?', ['In HttpClient for bodies', 'In java.util.stream', 'In JDBC', 'In String.lines'], 0, 'BodyPublisher and BodySubscriber extend the Flow types.'],
  ['m', 'What do non-blocking streams improve?', ['The time of a single request', 'The speed of the database', 'The size of the bytecode', 'The number of requests that can wait with few threads'], 3, 'A single request is not faster.'],
  ['o', `import java.util.concurrent.Flow.*;
public class Main {
    public static void main(String[] args) {
        Publisher<String> p = s -> { System.out.print("run "); s.onSubscribe(new Subscription() {
            public void request(long n) { s.onNext("x"); s.onComplete(); }
            public void cancel() { } }); };
        Subscriber<String> quiet = new Subscriber<>() {
            public void onSubscribe(Subscription s) { }
            public void onNext(String t) { System.out.print(t + " "); }
            public void onError(Throwable t) { }
            public void onComplete() { System.out.print("done "); }
        };
        p.subscribe(quiet); p.subscribe(quiet);
        System.out.println("end");
    }
}`, ['run x done run x done end', 'run run end', 'end', 'run x done end'], 1, 'The cold publisher runs for each subscriber, but without request no element comes.'],
  ['o', `long demand = 0;
StringBuilder sb = new StringBuilder();
int next = 1;
for (long r : new long[] {2, 1, 3}) {
    demand += r;
    while (demand > 0 && next <= 5) { sb.append(next++); demand--; }
    sb.append('|');
}
System.out.println(sb + " left " + demand);`, ['12|3|456| left 0', '12|123|12345| left 0', '12|3|45| left 1', '12|3|45| left 0'], 2, 'Six were allowed, five exist.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        var p = new SubmissionPublisher<String>(Runnable::run, 8);
        System.out.print(p.submit("a") + " " + p.hasSubscribers() + " " + p.getMaxBufferCapacity() + " ");
        p.close();
        try { p.submit("b"); } catch (IllegalStateException e) { System.out.println("closed"); }
    }
}`, ['0 false 8 closed', '1 false 8 closed', '0 true 8 closed', '-1 false 256 closed'], 0, 'Without subscribers the element is lost; after close submit throws IllegalStateException.'],
  ['o', `System.out.println(java.util.concurrent.Flow.defaultBufferSize() + " " + new java.util.concurrent.SubmissionPublisher<String>(Runnable::run, 5).getMaxBufferCapacity());`, ['256 5', '16 8', '128 5', '256 8'], 3, 'The capacity is rounded up to a power of two.'],
  ['o', `import java.util.concurrent.Flow.*;
public class Main {
    static int depth = 0, max = 0;
    public static void main(String[] args) {
        int[] next = {0};
        Subscriber<Integer>[] s = new Subscriber[1];
        Subscription sub = new Subscription() {
            public void request(long n) { if (next[0] < 50) { depth++; max = Math.max(max, depth); s[0].onNext(next[0]++); depth--; } }
            public void cancel() { }
        };
        s[0] = new Subscriber<>() {
            public void onSubscribe(Subscription x) { x.request(1); }
            public void onNext(Integer i) { sub.request(1); }
            public void onError(Throwable t) { }
            public void onComplete() { }
        };
        s[0].onSubscribe(sub);
        System.out.println(next[0] + " " + max);
    }
}`, ['50 1', '50 50', '50 2', '1 1'], 1, 'Each onNext sits inside the previous one: with 50 elements 50 levels deep. This is the recursion that rule 3.3 forbids.'],
  ['o', `Deque<Integer> buffer = new ArrayDeque<>();
int capacity = 3;
for (int i = 1; i <= 6; i++) {
    if (buffer.size() == capacity) buffer.pollFirst();
    buffer.addLast(i);
}
System.out.println(buffer);`, ['[1, 2, 3]', '[1, 2, 3, 4, 5, 6]', '[4, 5, 6]', '[6]'], 2, '“Drop oldest”: the newest three remain.'],
  ['o', `import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] args) {
        AtomicLong d = new AtomicLong(Long.MAX_VALUE - 1);
        long n = 5;
        System.out.print((d.get() + n < 0) + " ");
        d.getAndUpdate(x -> x + n < 0 ? Long.MAX_VALUE : x + n);
        System.out.println(d.get() == Long.MAX_VALUE);
    }
}`, ['true true', 'false true', 'true false', 'false false'], 0, 'The sum overflows, so the demand is capped at Long.MAX_VALUE.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        var got = new ArrayList<Integer>();
        var p = new SubmissionPublisher<Integer>(Runnable::run, 4);
        var end = p.consume(got::add);
        for (int i = 1; i <= 3; i++) p.submit(i * i);
        System.out.print(got + " " + end.isDone() + " ");
        p.close();
        System.out.println(end.isDone());
    }
}`, ['[] false true', '[1, 4, 9] true true', '[1, 4, 9] false false', '[1, 4, 9] false true'], 3, 'consume asks without limit and returns a CompletableFuture that completes with the stream.'],
  ['o', `int[] requests = {0};
List<Integer> out = new ArrayList<>();
int next = 1, wanted = 3;
while (wanted > 0) {
    requests[0]++;
    int x = next++;
    if (x % 4 == 0) { out.add(x); wanted--; }
}
System.out.println(out + " " + requests[0]);`, ['[4, 8, 12] 3', '[4, 8, 12] 12', '[1, 2, 3] 3', '[4, 8, 12] 9'], 1, 'A filter that keeps every fourth element has to request twelve to deliver three.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        var p = new SubmissionPublisher<String>(Runnable::run, 4);
        p.subscribe(new Flow.Subscriber<>() {
            public void onSubscribe(Flow.Subscription s) { System.out.print("sub "); s.request(2); }
            public void onNext(String t) { System.out.print(t + " "); }
            public void onError(Throwable t) { System.out.print("error:" + t.getMessage() + " "); }
            public void onComplete() { System.out.print("complete "); }
        });
        p.submit("a"); p.submit("b"); p.submit("c");
        p.closeExceptionally(new RuntimeException("x"));
        System.out.println("end");
    }
}`, ['sub a b c complete end', 'sub a b c error:x end', 'sub a b error:x end', 'sub a b end'], 2, 'c was never asked for, and an error is delivered at once without waiting for demand.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        var p = new SubmissionPublisher<Integer>(Runnable::run, 2);
        p.subscribe(new Flow.Subscriber<>() {
            public void onSubscribe(Flow.Subscription s) { }
            public void onNext(Integer t) { }
            public void onError(Throwable t) { }
            public void onComplete() { }
        });
        int drops = 0;
        for (int i = 0; i < 5; i++) if (p.offer(i, null) < 0) drops++;
        System.out.println(drops + " " + p.estimateMaximumLag());
    }
}`, ['3 2', '5 0', '0 5', '2 3'], 0, 'Two elements wait in the buffer, three are dropped.'],
  ['o', `Iterator<Integer> it = Stream.iterate(1, i -> i * 2).iterator();
int sum = 0, credit = 4;
while (credit-- > 0) sum += it.next();
System.out.println(sum + " " + it.next());`, ['15 8', '30 32', '7 8', '15 16'], 3, '1 + 2 + 4 + 8; the next is 16. An endless source is harmless when the consumer decides how much it takes.'],
  ['t', 'What is backpressure and how do Reactive Streams implement it?', 'Backpressure means that a slow consumer can limit a fast producer, so that data does not pile up in memory. In Reactive Streams the subscriber receives a Subscription and calls request(n). The publisher may send at most as many elements as have been requested in total. If there is no demand, it stops, without a thread waiting.\nThis works when the source can wait, such as a query or a file. A source that cannot wait needs a strategy in addition: a bounded buffer for short peaks, dropping, keeping only the latest value, or an error. A buffer does not help if the consumer is too slow on average, it only moves the failure to a later time.'],
  ['t', 'Compare `Iterator`, observer and `Publisher`.', 'An iterator pulls: the consumer calls next and waits for the result, so its thread is occupied while data is missing. An observer is pushed to: no thread waits, but the source decides the speed and can flood the consumer. A publisher combines both. The consumer gives credit with request(n), and the source pushes up to n elements as they become available.\nIf the consumer is fast, there is always credit, and the stream behaves like push. If it is slow, it behaves like pull. In addition the protocol defines errors as a signal, the end of the stream, and cancellation, which all travel through every stage. An observer interface usually has none of these.'],
  ['t', 'Which signals exist, and which guarantees does the subscriber have?', 'First comes onSubscribe exactly once, then zero or more onNext, and at most one of onError and onComplete. After the end signal nothing more comes. There are never more onNext calls than requested; onError and onComplete need no demand.\nThe signals are serial: they never overlap, even when they come from different threads, and there is a happens-before relation between them. So the subscriber can use normal fields for its state without synchronization. null is not allowed as an element. After cancel some elements may still arrive that were already on the way, so the subscriber has to tolerate them.'],
  ['t', 'Why is it difficult to write a correct publisher yourself?', 'It has to respect the demand, which can be raised from any thread, even from inside onNext. A simple implementation that sends elements directly in request recurses: request, onNext, request and so on, until the stack overflows. It must also guarantee that signals never overlap, handle cancellation at any time, cap the sum of the demand at Long.MAX_VALUE, and answer a demand of zero or less with onError.\nThe standard solution is a drain loop: an AtomicLong holds the demand, and only the call that raises it from zero sends in a loop, while other calls only add. The specification has some forty rules and a test kit, the TCK. For production one uses Reactor, RxJava or SubmissionPublisher.'],
  ['t', 'Explain cold and hot publishers and typical mistakes with them.', 'A cold publisher begins its work on subscribe, separately for each subscriber: a query, an HTTP call, a range. A hot publisher produces independent of subscribers, for example prices or events; late subscribers have missed the earlier elements.\nTypical mistakes with cold ones: a method returns the publisher, nobody subscribes, and nothing happens, without an error message. Or it is subscribed to twice, for example for logging and for the result, and the order is saved twice. With hot ones people forget that they cannot wait: without a strategy for a slow subscriber either memory fills up or elements are lost unnoticed. A cold source can be made hot by sharing.'],
  ['t', 'How does `SubmissionPublisher` behave with a slow subscriber?', 'Every subscriber has its own bounded buffer, 256 elements by default. An executor, usually the common pool, takes elements from it and calls onNext as far as demand exists. If the buffer of one subscriber is full, submit blocks the calling thread until there is space. So a single slow subscriber slows down the producer and thereby all the others.\noffer does not wait, or only for a given time. If there is still no space, it calls a handler that may ask for one more attempt, and otherwise drops the element for this subscriber; the negative return value is the number of drops. So the producer decides between waiting and losing. On an event loop only offer is acceptable, since blocking would stop all other connections.'],
  ['t', 'Data cannot be slowed down at the source. Which options do you have?', 'I first ask whether the overload is a short peak or permanent. For peaks a bounded buffer is enough. If the consumer is too slow on average, something has to give: make the consumer faster by parallel processing or batches, or do without data. Prices and positions need only the latest value; metrics can be summed up over a second; log lines can be dropped, but the drops must be counted.\nFor payments nothing may be lost. There I write the events to a durable log such as Kafka, which serves as a very large buffer on disk, and watch the lag. Or I fail visibly with an error. The choice is a business decision and must not be hidden in the default setting of a library.'],
  ['t', 'What is the relationship between `java.util.concurrent.Flow` and `org.reactivestreams`?', 'Both contain the same four interfaces with the same methods and rules. The library came first, as a common standard for Akka, RxJava and Reactor, so that they could work together. Java 9 took over the interfaces as nested types in Flow, so that the JDK has them without a dependency; HttpClient uses them for bodies.\nFor the compiler they are different types, so a Reactor Flux is not a Flow.Publisher. Adapters convert: FlowAdapters in the reactive-streams library and JdkFlowAdapter in Reactor. Spring also accepts Flow.Publisher as a return type through its ReactiveAdapterRegistry. In application code one normally uses Mono and Flux and rarely sees either package.'],
  ['t', 'How do demand and data move through a chain with `map`, `filter` and `take`?', 'Each operator is a subscriber of the stage above and a subscription for the stage below. When somebody subscribes at the bottom, the subscription goes up to the source, and onSubscribe comes down. Demand and cancellation travel up, elements and end signals travel down.\nmap passes the demand on unchanged, since one element in gives one out. filter has to request a replacement for each element that it drops, otherwise the subscriber waits for elements that never come. take counts, and after the last wanted element it cancels above and completes below, so it can end an infinite source. Operators such as flatMap or observeOn have buffers and request in batches, independent of what is requested below.'],
  ['t', 'Does reactive code make an application faster?', 'Not for a single request. The database needs the same time, and the operators add a small overhead. What changes is the number of threads needed for waiting. With one platform thread per request, 200 threads and one second of waiting, the limit is 200 requests per second. If nothing blocks, a few event loop threads can hold thousands of waiting requests, so throughput under high waiting times increases and memory for stacks is saved.\nFor work that uses the CPU there is no gain. Since Java 21 virtual threads provide the same advantage with ordinary blocking code. Reactive Streams remain interesting for real streams of data, backpressure, combining many sources, and cancellation.'],
  ['c', 'Credit instead of flooding', 'Write `class CountDown implements java.util.concurrent.Flow.Publisher<Integer>` with constructor `CountDown(int from)`: sends `from, from-1, …, 1`, then `onComplete` directly after the last element (for `from <= 0` immediately after `onSubscribe`). Never more than requested; `request(n <= 0)` → `onError(IllegalArgumentException)` and end; nothing after `cancel()`. 100 000 times `request(1)` from `onNext` must not overflow the stack. One thread is enough.', `class CountDown implements java.util.concurrent.Flow.Publisher<Integer> {
    private final int from;
    CountDown(int from) { this.from = from; }
    public void subscribe(java.util.concurrent.Flow.Subscriber<? super Integer> s) {
        s.onSubscribe(new java.util.concurrent.Flow.Subscription() {
            int next = from;
            public void request(long n) {
                for (long i = 0; i < n && next > 0; i++) s.onNext(next--);
                if (next == 0) s.onComplete();
            }
            public void cancel() { }
        });
    }
}`, `class Probe implements java.util.concurrent.Flow.Subscriber<Integer> {
    java.util.concurrent.Flow.Subscription s; StringBuilder log = new StringBuilder(); int cancelAt = -1; boolean loop; long sum; int n;
    public void onSubscribe(java.util.concurrent.Flow.Subscription s) { this.s = s; log.append("S"); }
    public void onNext(Integer i) { n++; sum += i; if (!loop) log.append(" ").append(i); if (i == cancelAt) s.cancel(); if (loop) s.request(1); }
    public void onError(Throwable t) { log.append(" E:").append(t.getClass().getSimpleName()); }
    public void onComplete() { log.append(" C"); }
}
Probe a = new Probe();
new CountDown(3).subscribe(a);
checkEq("S", a.log.toString(), "nothing without demand");
a.s.request(2);
checkEq("S 3 2", a.log.toString(), "two");
a.s.request(1);
checkEq("S 3 2 1 C", a.log.toString(), "complete directly after the last");
a.s.request(5);
checkEq("S 3 2 1 C", a.log.toString(), "complete only once");
Probe z = new Probe();
new CountDown(0).subscribe(z);
checkEq("S C", z.log.toString(), "empty completes without demand");
Probe w = new Probe();
new CountDown(3).subscribe(w);
w.s.request(0); w.s.request(3);
checkEq("S E:IllegalArgumentException", w.log.toString(), "rule 3.9");
Probe k = new Probe(); k.cancelAt = 4;
new CountDown(5).subscribe(k);
k.s.request(Long.MAX_VALUE);
checkEq("S 5 4", k.log.toString(), "cancelled in the middle");
Probe m = new Probe();
new CountDown(4).subscribe(m);
m.s.request(1); m.s.request(Long.MAX_VALUE); m.s.request(Long.MAX_VALUE);
checkEq("S 4 3 2 1 C", m.log.toString(), "large demand");
Probe b = new Probe(); b.loop = true;
new CountDown(100000).subscribe(b);
b.s.request(1);
checkEq(5000050000L, b.sum, "100000 times request(1)");
checkEq("S C", b.log.toString(), "once complete");
CountDown twice = new CountDown(2);
Probe p = new Probe(), q = new Probe();
twice.subscribe(p); p.s.request(9); twice.subscribe(q); q.s.request(9);
checkEq(p.log.toString(), q.log.toString(), "cold: starts anew");`, `class CountDown implements java.util.concurrent.Flow.Publisher<Integer> {
    private final int from;
    CountDown(int from) { this.from = from; }
    public void subscribe(java.util.concurrent.Flow.Subscriber<? super Integer> s) {
        class Sub implements java.util.concurrent.Flow.Subscription {
            int next = from; long demand; boolean running, done;
            public void request(long n) {
                if (done) return;
                if (n <= 0) { done = true; s.onError(new IllegalArgumentException("demand " + n)); return; }
                demand = demand + n < 0 ? Long.MAX_VALUE : demand + n;
                if (running) return;
                running = true;
                while (demand > 0 && !done) {
                    demand--;
                    s.onNext(next--);
                    if (next == 0 && !done) { done = true; s.onComplete(); }
                }
                running = false;
            }
            public void cancel() { done = true; }
        }
        Sub sub = new Sub();
        s.onSubscribe(sub);
        if (from <= 0 && !sub.done) { sub.done = true; s.onComplete(); }
    }
}`],
  ['c', 'Bounded buffer with a strategy', 'Write `class Buffer<T>` with constructor `Buffer(int capacity, String strategy)` (`DROP_NEW`, `DROP_OLD`, `LATEST`, `ERROR`), `boolean push(T t)`, `java.util.List<T> pull(int n)`: up to n oldest elements, and `long dropped()`. When full: `DROP_NEW` refuses the new one (`false`), `DROP_OLD` removes the oldest and accepts, `LATEST` empties the buffer and keeps only the new one, `ERROR` throws `IllegalStateException` and leaves the buffer as it was. `dropped()` counts every lost element (not with `ERROR`). `push(null)` → `NullPointerException`.', `class Buffer<T> {
    private final java.util.ArrayDeque<T> q = new java.util.ArrayDeque<>();
    Buffer(int capacity, String strategy) { }
    boolean push(T t) { q.add(t); return true; }
    java.util.List<T> pull(int n) { return new java.util.ArrayList<>(q); }
    long dropped() { return 0; }
}`, `Buffer<Integer> a = new Buffer<>(3, "DROP_NEW");
for (int i = 1; i <= 3; i++) check(a.push(i), "space");
check(!a.push(4), "refused");
checkEq(List.of(1, 2), a.pull(2), "oldest first");
check(a.push(5), "space again");
checkEq(List.of(3, 5), a.pull(10), "rest");
checkEq(1L, a.dropped(), "one lost");
checkEq(List.of(), a.pull(1), "empty");
Buffer<Integer> b = new Buffer<>(3, "DROP_OLD");
for (int i = 1; i <= 5; i++) check(b.push(i), "always accepted");
checkEq(List.of(3, 4, 5), b.pull(3), "newest three");
checkEq(2L, b.dropped(), "two lost");
Buffer<Integer> c = new Buffer<>(3, "LATEST");
for (int i = 1; i <= 4; i++) check(c.push(i), "accepted");
checkEq(List.of(4), c.pull(3), "only the latest");
checkEq(3L, c.dropped(), "three lost");
Buffer<String> d = new Buffer<>(1, "ERROR");
d.push("x");
try { d.push("y"); check(false, "must throw"); } catch (IllegalStateException e) { check(true, "full"); }
checkEq(List.of("x"), d.pull(5), "unchanged");
checkEq(0L, d.dropped(), "nothing lost silently");
try { d.push(null); check(false, "null"); } catch (NullPointerException e) { check(true, "null is forbidden"); }
checkEq(List.of(), a.pull(0), "pull 0");`, `class Buffer<T> {
    private final java.util.ArrayDeque<T> q = new java.util.ArrayDeque<>();
    private final int capacity;
    private final String strategy;
    private long dropped;
    Buffer(int capacity, String strategy) { this.capacity = capacity; this.strategy = strategy; }
    boolean push(T t) {
        java.util.Objects.requireNonNull(t);
        if (q.size() == capacity) switch (strategy) {
            case "DROP_NEW" -> { dropped++; return false; }
            case "DROP_OLD" -> { q.pollFirst(); dropped++; }
            case "LATEST" -> { dropped += q.size(); q.clear(); }
            default -> throw new IllegalStateException("buffer full");
        }
        q.addLast(t);
        return true;
    }
    java.util.List<T> pull(int n) {
        java.util.List<T> out = new java.util.ArrayList<>();
        while (out.size() < n && !q.isEmpty()) out.add(q.pollFirst());
        return out;
    }
    long dropped() { return dropped; }
}`],
  ['c', 'A filter that does not hang', 'Write `class Keep<T> implements java.util.concurrent.Flow.Processor<T, T>` with constructor `Keep(java.util.function.Predicate<T> test, int limit)`: passes on elements that satisfy the test, at most `limit` (≥ 1) of them, then cancels above and completes below. For each dropped element it requests exactly one more above. If the test throws, cancel above and send the exception below as `onError`. Nothing is sent below after the end. One subscriber, which subscribes before the source is connected.', `class Keep<T> implements java.util.concurrent.Flow.Processor<T, T> {
    private final java.util.function.Predicate<T> test;
    private java.util.concurrent.Flow.Subscriber<? super T> down;
    Keep(java.util.function.Predicate<T> test, int limit) { this.test = test; }
    public void subscribe(java.util.concurrent.Flow.Subscriber<? super T> s) { down = s; }
    public void onSubscribe(java.util.concurrent.Flow.Subscription s) { down.onSubscribe(s); }
    public void onNext(T t) { if (test.test(t)) down.onNext(t); }
    public void onError(Throwable t) { down.onError(t); }
    public void onComplete() { down.onComplete(); }
}`, `StringBuilder log = new StringBuilder(), up = new StringBuilder();
java.util.concurrent.Flow.Subscription[] sub = new java.util.concurrent.Flow.Subscription[1];
java.util.function.Supplier<java.util.concurrent.Flow.Subscriber<Integer>> down = () -> new java.util.concurrent.Flow.Subscriber<Integer>() {
    public void onSubscribe(java.util.concurrent.Flow.Subscription s) { sub[0] = s; }
    public void onNext(Integer i) { log.append(i).append(' '); }
    public void onError(Throwable t) { log.append("E:").append(t.getMessage()); }
    public void onComplete() { log.append("C"); }
};
java.util.concurrent.Flow.Subscription source = new java.util.concurrent.Flow.Subscription() {
    public void request(long n) { up.append("r").append(n).append(' '); }
    public void cancel() { up.append("x "); }
};
Keep<Integer> k = new Keep<>(i -> i % 2 == 0, 2);
k.subscribe(down.get()); k.onSubscribe(source);
sub[0].request(1);
checkEq("r1 ", up.toString(), "demand is passed on");
k.onNext(1);
checkEq("r1 r1 ", up.toString(), "a replacement for the dropped one");
k.onNext(2);
checkEq("2 ", log.toString(), "passed on");
checkEq("r1 r1 ", up.toString(), "no extra demand");
sub[0].request(3); k.onNext(4);
checkEq("2 4 C", log.toString(), "limit reached");
checkEq("r1 r1 r3 x ", up.toString(), "cancelled above");
k.onNext(6); k.onNext(5); k.onComplete(); k.onError(new RuntimeException("late"));
checkEq("2 4 C", log.toString(), "nothing after the end");
checkEq("r1 r1 r3 x ", up.toString(), "no request after the end");
log.setLength(0); up.setLength(0);
Keep<Integer> bad = new Keep<>(i -> { if (i == 3) throw new IllegalStateException("boom"); return true; }, 9);
bad.subscribe(down.get()); bad.onSubscribe(source);
sub[0].request(5);
bad.onNext(1); bad.onNext(3); bad.onNext(4); bad.onComplete();
checkEq("1 E:boom", log.toString(), "error as a signal");
checkEq("r5 x ", up.toString(), "source cancelled");
log.setLength(0); up.setLength(0);
Keep<Integer> few = new Keep<>(i -> true, 9);
few.subscribe(down.get()); few.onSubscribe(source); few.onNext(7); few.onComplete();
checkEq("7 C", log.toString(), "normal end");
sub[0].cancel();
checkEq("x ", up.toString(), "cancel is passed on");`, `class Keep<T> implements java.util.concurrent.Flow.Processor<T, T> {
    private final java.util.function.Predicate<T> test;
    private java.util.concurrent.Flow.Subscriber<? super T> down;
    private java.util.concurrent.Flow.Subscription up;
    private int left;
    private boolean done;
    Keep(java.util.function.Predicate<T> test, int limit) { this.test = test; left = limit; }
    public void subscribe(java.util.concurrent.Flow.Subscriber<? super T> s) { down = s; }
    public void onSubscribe(java.util.concurrent.Flow.Subscription s) { up = s; down.onSubscribe(s); }
    public void onNext(T t) {
        if (done) return;
        boolean ok;
        try { ok = test.test(t); } catch (RuntimeException e) { done = true; up.cancel(); down.onError(e); return; }
        if (!ok) { up.request(1); return; }
        down.onNext(t);
        if (--left == 0) { done = true; up.cancel(); down.onComplete(); }
    }
    public void onError(Throwable t) { if (!done) { done = true; down.onError(t); } }
    public void onComplete() { if (!done) { done = true; down.onComplete(); } }
}`],
],
'reactor-operators': [
  ['m', 'What is the difference between `Mono` and `Flux`?', ['Mono is synchronous', 'Mono has at most one element, Flux any number', 'Flux knows no errors', 'Mono is hot'], 1, 'Both are publishers with the same signals.'],
  ['m', 'When does `flux.map(f).filter(g)` run?', ['When it is built', 'At the next garbage collection', 'When somebody subscribes', 'When it is assigned to a variable'], 2, 'Before that it is only a plan.'],
  ['m', '`Mono.just(load())`: when is `load()` called?', ['Immediately, when the chain is built', 'On each subscription', 'Never', 'On the first subscription'], 0, 'Java evaluates arguments first.'],
  ['m', 'Which source calls a method anew for each subscriber and turns exceptions into `onError`?', ['Mono.just', 'Mono.empty', 'Mono.never', 'Mono.fromCallable'], 3, 'For methods that return a Mono, defer does the same.'],
  ['m', 'A function returns a `Mono<Customer>`. Which operator fits?', ['map', 'flatMap', 'filter', 'doOnNext'], 1, 'map would give a Mono<Mono<Customer>>.'],
  ['m', 'How many inner publishers does `flatMap(f)` subscribe to at once by default?', ['1', '32', '256', 'without limit'], 2, 'Set the number yourself: flatMap(f, 8).'],
  ['m', 'Which operator keeps the order and runs only one call at a time?', ['concatMap', 'flatMap', 'switchMap', 'merge'], 0, 'The next inner publisher starts after the previous one completes.'],
  ['m', 'A search field sends a query for each letter. Only the last one counts. Which operator?', ['concatMap', 'flatMapSequential', 'zip', 'switchMap'], 3, 'It cancels the query that is still running.'],
  ['m', '`Mono.zip(a, b)`: `b` completes empty. What is the result?', ['A tuple with null', 'Empty', 'Only a', 'NullPointerException'], 1, 'A missing part makes the whole empty.'],
  ['m', 'What does `Mono<Void>.flatMap(v -> next())` do on success?', ['Runs next', 'Throws', 'Never runs next', 'Runs next twice'], 2, 'There is no element; use then(next()).'],
  ['m', 'Where does the fallback belong if only one of many elements may fail?', ['Inside flatMap, at the inner Mono', 'At the end of the Flux', 'In doOnError', 'In subscribe'], 0, 'An error that reaches the outer stream ends it.'],
  ['m', 'How many attempts does `retry(3)` allow in total?', ['1', '2', '3', '4'], 3, 'The first one plus three repetitions.'],
  ['m', '`call.timeout(1s).retry(2)`: what does the timeout limit?', ['All attempts together', 'Each attempt', 'Only the last one', 'The pauses'], 1, 'The retry subscribes anew to the part above, including the timeout.'],
  ['m', 'What does `doOnNext(o -> repo.save(o))` do with a reactive repository?', ['Saves and waits', 'Saves in the background', 'Saves nothing', 'Throws an exception'], 2, 'The returned Mono has no subscriber.'],
  ['m', 'Why `switchIfEmpty(Mono.defer(() -> create()))`?', ['So that create() is only called if the source is empty', 'Because create() is slow', 'For another thread', 'It is required by the compiler'], 0, 'Otherwise the argument is evaluated while the chain is built.'],
  ['m', 'What does `cache()` do with an error?', ['Repeats the call', 'Turns it into empty', 'Throws it away', 'Remembers it and gives it to all later subscribers'], 3, 'There is an overload with different times for value, error and empty.'],
  ['m', 'Which operator forms lists of 100 elements for a batch insert?', ['window(100)', 'buffer(100)', 'take(100)', 'limitRate(100)'], 1, 'window gives Flux<Flux<T>>, buffer Flux<List<T>>.'],
  ['m', 'What does `merge(a, b)` do?', ['Pairs elements', 'First a, then b', 'Subscribes to both and mixes as elements arrive', 'Takes the faster one'], 2, 'concat goes one after the other, zip pairs.'],
  ['m', 'What happens with `map(x -> null)`?', ['NullPointerException as onError', 'null is passed on', 'The element is dropped', 'The stream completes'], 0, 'mapNotNull drops such elements.'],
  ['m', 'When does `doFinally` run?', ['Only on success', 'Only on error', 'On success and error', 'On completion, error and cancel'], 3, 'Cancel is the case that is often forgotten.'],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        Flux<Integer> f = Flux.just(1, 2, 3);
        f.map(i -> i * 10);
        f.filter(i -> i > 1).subscribe(i -> System.out.print(i + " "));
        System.out.println("end");
    }
}`, ['20 30 end', '2 3 end', 'end', '10 20 30 end'], 1, 'The result of map was thrown away; operators do not change the source.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    static String load(String n) { System.out.print("load" + n + " "); return n; }
    public static void main(String[] args) {
        Mono<String> a = Mono.just(load("A")), b = Mono.fromCallable(() -> load("B"));
        System.out.print("built ");
        a.subscribe(); a.subscribe(); b.subscribe(); b.subscribe();
        System.out.println("end");
    }
}`, ['built loadA loadA loadB loadB end', 'loadA loadB built end', 'loadA built loadB loadB end', 'loadA built loadB end'], 2, 'just: once while building. fromCallable: once per subscription.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        System.out.println(Flux.zip(Flux.just("a", "b", "c"), Flux.range(1, 2)).map(t -> t.getT1() + t.getT2()).collectList().block());
        System.out.println(Flux.concat(Flux.just("a", "b"), Flux.just("c")).collectList().block());
    }
}`, ['[a1, b2]\n[a, b, c]', '[a1, b2, cnull]\n[a, b, c]', '[a1, b2]\n[a, c, b]', '[a, b, c, 1, 2]\n[a, b, c]'], 0, 'Flux.zip ends with the shorter source.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        Flux.range(1, 4).map(i -> 6 / (3 - i)).onErrorReturn(-1).subscribe(i -> System.out.print(i + " "), e -> System.out.print("error "), () -> System.out.println("complete"));
    }
}`, ['3 6 -1 -6 complete', '3 6 error', '3 6 -1 error', '3 6 -1 complete'], 3, 'The division by zero ends the stream; the fallback is the last element, 4 is never processed.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        int[] n = {0};
        String r = Mono.fromCallable(() -> { if (++n[0] < 3) throw new IllegalStateException(); return "ok" + n[0]; }).retry(1).onErrorReturn("failed" + n[0]).block();
        System.out.println(r + " " + n[0]);
    }
}`, ['failed2 2', 'failed0 2', 'ok3 3', 'failed0 1'], 1, 'Two attempts fail. The text "failed" + n[0] was put together when the chain was built, when n[0] was 0.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    static Mono<Integer> load(int i) { return i == 2 ? Mono.empty() : i == 3 ? Mono.error(new RuntimeException()) : Mono.just(i); }
    public static void main(String[] args) {
        System.out.println(Flux.range(1, 4).concatMap(i -> load(i).defaultIfEmpty(0).onErrorReturn(-1)).collectList().block());
    }
}`, ['[1, 0, -1]', '[1, -1, 4]', '[1, 0, -1, 4]', '[1, 4]'], 2, 'Inside concatMap each element has its own handling of empty and error.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        Mono<Void> save = Mono.fromRunnable(() -> System.out.print("saved "));
        save.map(v -> "A").defaultIfEmpty("B").subscribe(System.out::print);
        save.then(Mono.just(" C")).subscribe(System.out::println);
    }
}`, ['saved Bsaved  C', 'saved Asaved  C', 'B C', 'saved B C'], 0, 'Void is always empty, so map is skipped; each subscribe saves again.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        Flux.range(1, 10).doOnCancel(() -> System.out.print("cancel ")).doFinally(s -> System.out.print(s + " ")).take(2).subscribe(i -> System.out.print(i + " "), e -> { }, () -> System.out.println("done"));
    }
}`, ['1 2 done', '1 2 onComplete done', '1 2 cancel onComplete done', '1 2 cancel cancel done'], 3, 'take(2) cancels above and completes below; doFinally sees the signal CANCEL, printed as cancel.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        System.out.print(Flux.just(1, 1, 2, 2, 1).distinctUntilChanged().collectList().block() + " ");
        System.out.print(Flux.just(1, 1, 2, 2, 1).distinct().collectList().block() + " ");
        System.out.println(Flux.just(1, 2, 3).scan(10, Integer::sum).collectList().block());
    }
}`, ['[1, 2] [1, 2] [11, 13, 16]', '[1, 2, 1] [1, 2] [10, 11, 13, 16]', '[1, 2, 1] [1, 2] [16]', '[1, 2, 1] [1, 2, 1] [10, 11, 13, 16]'], 1, 'scan with a start value sends that value first.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        Mono<String> m = Mono.<String>empty().switchIfEmpty(Mono.error(() -> new IllegalArgumentException("none")));
        m.onErrorMap(e -> new IllegalStateException("404: " + e.getMessage())).onErrorResume(IllegalArgumentException.class, e -> Mono.just("A")).subscribe(System.out::println, e -> System.out.println("E " + e.getMessage()));
    }
}`, ['A', 'E none', 'E 404: none', '(nothing)'], 2, 'After onErrorMap it is an IllegalStateException, so the resume for the other type does not apply.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        int[] calls = {0};
        Mono<Integer> cold = Mono.fromCallable(() -> ++calls[0]);
        Mono<Integer> cached = cold.cache();
        System.out.println(cached.block() + " " + cached.block() + " " + cold.block() + " " + cached.block());
    }
}`, ['1 1 2 1', '1 2 3 4', '1 1 1 1', '1 1 2 2'], 0, 'The cached Mono keeps its first result; the original one still runs per subscription.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        System.out.println(Flux.range(1, 7).buffer(3).map(java.util.List::size).collectList().block() + " " + Flux.range(1, 5).reduce(0, (a, b) -> a + b).block() + " " + Flux.empty().collectList().block());
    }
}`, ['[3, 3] 15 null', '[3, 3, 1] 15 null', '[3, 3, 3] 15 []', '[3, 3, 1] 15 []'], 3, 'The last buffer may be smaller; collectList of an empty Flux gives an empty list, not an empty Mono.', {lib: 'Reactor 3.9'}],
  ['t', 'What does “nothing happens until you subscribe” mean, and which bugs come from it?', 'Operators only build a description. Each call returns a new publisher that refers to the previous one. The work begins when a subscriber subscribes, and this signal travels up to the source. In WebFlux the framework subscribes to the publisher that the controller returns.\nTypical bugs: calling a method that returns a Mono and ignoring the result, so nothing is saved; calling operators without using their return value; putting such a call into doOnNext. The opposite also happens: subscribing twice to a cold publisher runs the work twice. The solution is to connect everything into one chain with flatMap, then, zip or delayUntil and to return it.'],
  ['t', 'Compare `flatMap`, `concatMap`, `flatMapSequential` and `switchMap`.', 'All four map an element to a publisher and subscribe to it. flatMap subscribes to several at once, 256 by default, and passes on the results as they arrive; the order is not guaranteed. concatMap subscribes to the next one after the previous one has completed: order is kept, no concurrency. flatMapSequential subscribes at once but delivers in the original order, so it has to buffer results that arrive early.\nswitchMap keeps only the newest and cancels the previous one, which fits search suggestions. For calls to other systems I use flatMap with an explicit concurrency, matched to the connection pool there; for writes whose order counts, concatMap.'],
  ['t', 'How do you handle “not found” in a reactive chain?', 'A repository returns an empty Mono when there is no row. All following map and flatMap are skipped and the chain completes. Without handling, a controller would answer with 200 and an empty body. So directly after the search I decide what empty means: switchIfEmpty(Mono.error(() -> new NotFoundException(id))), which an exception handler turns into a 404, or defaultIfEmpty with a sensible value.\nTwo traps: the argument of switchIfEmpty is evaluated when the chain is built, therefore Mono.defer or the supplier variant of error. And a Mono<Void> is always empty, so switchIfEmpty after a delete would always run. If the position in the chain is wrong, a later empty result is mistaken for “not found”.'],
  ['t', 'Which operators exist for errors, and where should they be placed?', 'onErrorReturn gives a fixed value, onErrorResume another publisher, onErrorMap a different exception, onErrorComplete an empty end, retry and retryWhen subscribe again. doOnError only observes. An error always ends the stream in which it occurs, and the operator catches errors from everything above it, so the position decides.\nIf one element of many fails, the handling must be at the inner publisher inside flatMap; then the outer stream does not notice and the others go on. At the end of the chain I translate what remains into an answer for the client. I avoid onErrorContinue, because it only works with certain operators and has effects far up the chain.'],
  ['t', 'How do you configure retries correctly in Reactor?', 'With retryWhen(Retry.backoff(3, Duration.ofMillis(200))): exponential pauses with random jitter, so that many clients do not strike at the same moment. A filter restricts it to temporary errors such as timeouts and 503; a 400 or 404 will not get better. maxBackoff limits the pause. When all attempts have failed, the error is a RetryExhausted exception with the original as cause, unless I set onRetryExhaustedThrow.\nretry subscribes again, so the source must be cold. The position of timeout matters: before the retry it limits one attempt, after it the total. Only idempotent operations may be repeated, or they need an idempotency key. And retries on several layers multiply, so one layer should be responsible.'],
  ['t', 'Explain `Mono.zip` and its traps.', 'zip subscribes to all sources at once and combines their results in a tuple when each has delivered. With calls that do not block, the total time is that of the slowest. It replaces a construction of several futures and is typical for pages that are composed from several services.\nTrap one: if a source completes empty, the result is empty and the others are cancelled, so optional parts need defaultIfEmpty. Trap two: an error in one source fails the whole, so optional parts need onErrorResume and their own timeout. Trap three: if the sources block, for example JDBC on the calling thread, they run one after another in spite of zip; they need their own scheduler.'],
  ['t', 'What is the difference between assembly time and subscription time?', 'At assembly time the code of the method runs and creates the operator objects. Arguments are evaluated by Java at this moment: Mono.just(repository.load()) loads now, "x" + counter is put together now. At subscription time the signal goes up from the subscriber to the source and the lambdas run, once for each subscriber.\nIf a value is to be determined for each subscription, it belongs into a lambda: fromCallable, defer, fromSupplier. A typical bug is Mono.just(Instant.now()) in a field, or a switchIfEmpty with a method call that already does work. It also matters for exceptions: thrown while assembling, they fly directly to the caller instead of arriving as onError.'],
  ['t', 'When do you use `cache`, `share` and `Sinks`?', 'A cold publisher runs per subscriber. If several subscribers should use one result, cache helps: the first subscription starts the source, and its signals are stored and replayed, optionally for a limited time. It also stores errors, so I use the variant with separate times or handle the error before. share lets several subscribers take part in one running Flux without replay; it starts with the first and ends when the last one leaves.\nSinks are for pushing elements from outside into a stream, such as from a listener. I choose unicast, multicast or replay, and check the result of tryEmitNext, since there may be no subscriber, the buffer may be full, or two threads may emit at once.'],
  ['t', 'How do you process a very large table reactively without memory problems?', 'The repository returns a Flux with a fetch size, so the driver loads only as many rows as requested. I do not use collectList. For writing I form batches with buffer(500) and process them with concatMap, or flatMap with a small concurrency, so that at most a few batches are in memory. The demand travels back to the driver, which reads on only when a batch is finished.\nI avoid operators that remember everything, such as distinct, sort, collectMap, or groupBy with many keys. Errors are handled inside the batch, with a dead letter table for bad rows. Progress is noted by the last key, so the job can continue after a crash instead of starting again.'],
  ['t', 'A colleague calls `block()` in the middle of a WebFlux service. What do you say?', 'block subscribes and stops the current thread until the result is there. On an event loop thread Reactor forbids it and throws an IllegalStateException, since a few such threads serve all connections; if they wait, the whole server stands still, and may even wait for itself. On other threads it works, but the advantage of the reactive style is gone, and cancellation and the context are lost.\nThe solution is to continue the chain: flatMap instead of block, zip for several results, and return the Mono. block is allowed in tests, in main, and at the border to blocking code. If the team wants to write blocking code, Spring MVC with virtual threads is the more honest choice than WebFlux with block.'],
  ['c', 'Ordered results from parallel calls', 'Without a library: write `class Par` with `static <A, B> java.util.List<B> mapOrdered(java.util.List<A> in, java.util.function.Function<A, java.util.concurrent.CompletableFuture<B>> f, int max)`: like `flatMapSequential(f, max)`: at most `max` futures open at once, started in the order of the input; the result has the order of the input. If a future fails, no further calls are started, and an `IllegalStateException` with the original exception as cause is thrown. `max < 1` → `IllegalArgumentException`. The calling thread may wait.', `class Par {
    static <A, B> java.util.List<B> mapOrdered(java.util.List<A> in, java.util.function.Function<A, java.util.concurrent.CompletableFuture<B>> f, int max) {
        java.util.List<java.util.concurrent.CompletableFuture<B>> all = in.stream().map(f).toList();
        return all.stream().map(java.util.concurrent.CompletableFuture::join).toList();
    }
}`, `java.util.concurrent.atomic.AtomicInteger open = new java.util.concurrent.atomic.AtomicInteger(), peak = new java.util.concurrent.atomic.AtomicInteger(), calls = new java.util.concurrent.atomic.AtomicInteger();
java.util.function.Function<Integer, java.util.concurrent.CompletableFuture<String>> slow = i -> {
    calls.incrementAndGet();
    peak.accumulateAndGet(open.incrementAndGet(), Math::max);
    return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
        try { Thread.sleep(i % 3 == 0 ? 30 : 5); } catch (InterruptedException e) { }
        open.decrementAndGet();
        return "r" + i;
    }, r -> new Thread(r).start());
};
checkEq(List.of("r3", "r1", "r2", "r6", "r4", "r5"), Par.mapOrdered(List.of(3, 1, 2, 6, 4, 5), slow, 2), "order of the input");
check(peak.get() <= 2, "at most two open, were " + peak.get());
checkEq(6, calls.get(), "each once");
peak.set(0);
checkEq(20, Par.mapOrdered(java.util.stream.IntStream.range(0, 20).boxed().toList(), slow, 5).size(), "twenty");
check(peak.get() <= 5 && peak.get() >= 2, "parallel, but limited: " + peak.get());
checkEq(List.of(), Par.mapOrdered(List.<Integer>of(), slow, 3), "empty");
List<Integer> started = Collections.synchronizedList(new ArrayList<>());
try {
    Par.mapOrdered(List.of(1, 2, 3, 4, 5), i -> { started.add(i); return i == 2 ? java.util.concurrent.CompletableFuture.failedFuture(new java.io.IOException("x")) : java.util.concurrent.CompletableFuture.completedFuture(i); }, 1);
    check(false, "must fail");
} catch (IllegalStateException e) { check(e.getCause() instanceof java.io.IOException, "original cause, was " + e.getCause()); }
checkEq(List.of(1, 2), started, "nothing started after the failure");
try { Par.mapOrdered(List.of(1), slow, 0); check(false, "max 0"); } catch (IllegalArgumentException e) { check(true, "max 0"); }`, `class Par {
    static <A, B> java.util.List<B> mapOrdered(java.util.List<A> in, java.util.function.Function<A, java.util.concurrent.CompletableFuture<B>> f, int max) {
        if (max < 1) throw new IllegalArgumentException("max " + max);
        java.util.concurrent.Semaphore free = new java.util.concurrent.Semaphore(max);
        java.util.concurrent.atomic.AtomicReference<Throwable> failed = new java.util.concurrent.atomic.AtomicReference<>();
        java.util.List<java.util.concurrent.CompletableFuture<B>> all = new java.util.ArrayList<>();
        for (A a : in) {
            free.acquireUninterruptibly();
            if (failed.get() != null) break;
            all.add(f.apply(a).whenComplete((b, t) -> {
                if (t != null) failed.compareAndSet(null, t);
                free.release();
            }));
        }
        java.util.List<B> out = new java.util.ArrayList<>();
        try { for (var c : all) out.add(c.join()); }
        catch (java.util.concurrent.CompletionException e) { throw new IllegalStateException(e.getCause()); }
        return out;
    }
}`],
  ['c', 'A tiny Mono', 'Without a library: write `class Lazy<T>` with `static <T> Lazy<T> from(java.util.concurrent.Callable<T> c)` (a `null` result means empty), `map(Function<T, R>)`, `flatMap(Function<T, Lazy<R>>)`, `defaultIfEmpty(T)`, `onErrorResume(Function<Throwable, Lazy<T>>)`, `retry(int n)` and `T block()` (`null` if empty; exceptions are thrown, checked ones wrapped in a `RuntimeException` as cause). Nothing may run before `block()`; each `block()` runs everything anew. `map` and `flatMap` are skipped if empty.', `class Lazy<T> {
    private final T value;
    private Lazy(T value) { this.value = value; }
    static <T> Lazy<T> from(java.util.concurrent.Callable<T> c) { try { return new Lazy<>(c.call()); } catch (Exception e) { throw new RuntimeException(e); } }
    <R> Lazy<R> map(java.util.function.Function<T, R> f) { return new Lazy<>(f.apply(value)); }
    <R> Lazy<R> flatMap(java.util.function.Function<T, Lazy<R>> f) { return f.apply(value); }
    Lazy<T> defaultIfEmpty(T t) { return value == null ? new Lazy<>(t) : this; }
    Lazy<T> onErrorResume(java.util.function.Function<Throwable, Lazy<T>> f) { return this; }
    Lazy<T> retry(int n) { return this; }
    T block() { return value; }
}`, `int[] n = {0};
Lazy<Integer> a = Lazy.from(() -> ++n[0]);
Lazy<String> s = a.map(i -> "v" + i).flatMap(v -> Lazy.from(() -> v + "!"));
checkEq(0, n[0], "nothing has run");
checkEq("v1!", s.block(), "first run");
checkEq("v2!", s.block(), "second run");
int[] m = {0};
Lazy<String> empty = Lazy.from(() -> null);
checkEq(null, empty.map(x -> { m[0]++; return "x"; }).block(), "empty stays empty");
checkEq(null, empty.flatMap(x -> { m[0]++; return Lazy.from(() -> "x"); }).block(), "flatMap skipped");
checkEq(0, m[0], "functions were not called");
checkEq("d", empty.defaultIfEmpty("d").block(), "default");
checkEq(7, Lazy.from(() -> 7).defaultIfEmpty(1).block(), "default not needed");
int[] t = {0};
Lazy<String> flaky = Lazy.from(() -> { if (++t[0] < 3) throw new java.io.IOException("down" + t[0]); return "up" + t[0]; });
checkEq("up3", flaky.retry(2).block(), "third attempt");
t[0] = -10;
checkEq("sorry", flaky.retry(1).onErrorResume(e -> Lazy.from(() -> "sorry")).block(), "fallback");
checkEq(-8, t[0], "exactly two attempts");
t[0] = -10;
try { flaky.block(); check(false, "must throw"); } catch (RuntimeException e) { check(e.getCause() instanceof java.io.IOException, "checked exception as cause"); }
try { Lazy.from(() -> 1).map(i -> { if (i == 1) throw new IllegalStateException("m"); return i; }).block(); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("m", e.getMessage(), "unchecked directly"); }
Throwable[] seen = new Throwable[1];
Lazy.from(() -> { if (true) throw new java.io.IOException("raw"); return "x"; }).onErrorResume(e -> { seen[0] = e; return Lazy.from(() -> "y"); }).block();
check(seen[0] instanceof java.io.IOException, "the fallback sees the original exception");`, `class Lazy<T> {
    private final java.util.concurrent.Callable<T> work;
    private Lazy(java.util.concurrent.Callable<T> work) { this.work = work; }
    static <T> Lazy<T> from(java.util.concurrent.Callable<T> c) { return new Lazy<>(c); }
    <R> Lazy<R> map(java.util.function.Function<T, R> f) {
        return new Lazy<>(() -> { T t = work.call(); return t == null ? null : f.apply(t); });
    }
    <R> Lazy<R> flatMap(java.util.function.Function<T, Lazy<R>> f) {
        return new Lazy<>(() -> { T t = work.call(); return t == null ? null : f.apply(t).work.call(); });
    }
    Lazy<T> defaultIfEmpty(T d) { return new Lazy<>(() -> { T t = work.call(); return t == null ? d : t; }); }
    Lazy<T> onErrorResume(java.util.function.Function<Throwable, Lazy<T>> f) {
        return new Lazy<>(() -> { try { return work.call(); } catch (Exception e) { return f.apply(e).work.call(); } });
    }
    Lazy<T> retry(int n) {
        return new Lazy<>(() -> {
            for (int i = 0; ; i++) try { return work.call(); } catch (Exception e) { if (i == n) throw e; }
        });
    }
    T block() {
        try { return work.call(); }
        catch (RuntimeException e) { throw e; }
        catch (Exception e) { throw new RuntimeException(e); }
    }
}`],
  ['c', 'Batches by size or time', 'The core of `bufferTimeout(size, millis)`, with time as a parameter: write `class Batcher<T>` with constructor `Batcher(int size, long millis)`, `java.util.List<T> add(T t, long now)`: returns the batch if it became full, otherwise an empty list; `java.util.List<T> tick(long now)`: returns the open batch if its **first** element is at least `millis` old, otherwise empty; `java.util.List<T> close()`: the rest. Returned lists must not change later. If on `add` the open batch is already too old, it is returned **without** the new element, which begins the next batch.', `class Batcher<T> {
    private final java.util.List<T> open = new java.util.ArrayList<>();
    private final int size;
    Batcher(int size, long millis) { this.size = size; }
    java.util.List<T> add(T t, long now) { open.add(t); return open.size() == size ? open : java.util.List.of(); }
    java.util.List<T> tick(long now) { return java.util.List.of(); }
    java.util.List<T> close() { return open; }
}`, `Batcher<Integer> b = new Batcher<>(3, 50);
checkEq(List.of(), b.add(1, 0), "open");
checkEq(List.of(), b.add(2, 10), "open");
List<Integer> full = b.add(3, 20);
checkEq(List.of(1, 2, 3), full, "full");
checkEq(List.of(), b.tick(1000), "nothing open");
checkEq(List.of(), b.add(4, 1000), "new batch");
checkEq(List.of(1, 2, 3), full, "the old list does not change");
checkEq(List.of(), b.tick(1049), "49 ms");
checkEq(List.of(4), b.tick(1050), "50 ms are enough");
b.add(5, 2000); b.add(6, 2040);
checkEq(List.of(5, 6), b.tick(2050), "the age of the first counts");
b.add(7, 3000);
checkEq(List.of(7), b.add(8, 3100), "too old: without the new one");
checkEq(List.of(), b.tick(3149), "8 is only 49 ms old");
checkEq(List.of(8), b.close(), "rest");
checkEq(List.of(), b.close(), "nothing left");
Batcher<String> one = new Batcher<>(1, 50);
checkEq(List.of("a"), one.add("a", 0), "size 1");
Batcher<Integer> r = new Batcher<>(4, 10);
List<Integer> all = new ArrayList<>(), in = new ArrayList<>();
Random x = new Random(2);
long now = 0;
for (int i = 0; i < 1000; i++) {
    now += x.nextInt(8);
    in.add(i);
    List<Integer> got = r.add(i, now);
    if (got.size() > 4) check(false, "too large");
    all.addAll(got);
    if (x.nextBoolean()) all.addAll(r.tick(now));
}
all.addAll(r.close());
checkEq(in, all, "nothing lost, order kept");`, `class Batcher<T> {
    private java.util.List<T> open = new java.util.ArrayList<>();
    private final int size;
    private final long millis;
    private long since;
    Batcher(int size, long millis) { this.size = size; this.millis = millis; }
    java.util.List<T> add(T t, long now) {
        java.util.List<T> old = tick(now);
        if (open.isEmpty()) since = now;
        open.add(t);
        if (!old.isEmpty()) return old;
        return open.size() >= size ? close() : java.util.List.of();
    }
    java.util.List<T> tick(long now) { return !open.isEmpty() && now - since >= millis ? close() : java.util.List.of(); }
    java.util.List<T> close() {
        java.util.List<T> out = open;
        open = new java.util.ArrayList<>();
        return out;
    }
}`],
],
'schedulers-context': [
  ['m', 'On which thread does `Flux.range(1, 3).map(f).subscribe()` run in `main`?', ['On parallel-1', 'On main', 'On boundedElastic-1', 'Each element on its own thread'], 1, 'Reactor starts no threads by itself.'],
  ['m', 'Which scheduler is meant for blocking calls?', ['parallel()', 'single()', 'boundedElastic()', 'immediate()'], 2, 'It has more threads and allows block().'],
  ['m', 'What does `subscribeOn` influence?', ['The thread on which the source is started', 'Only the operators below it', 'The number of elements', 'Only the subscriber'], 0, 'The subscribe signal is handed over on its way up.'],
  ['m', 'A chain has two `subscribeOn`. Where does the source run?', ['On the scheduler of the lower one', 'On both', 'On main', 'On the scheduler of the one closest to the source'], 3, 'It is the last one that the signal passes on its way up.'],
  ['m', '`a.map(f).publishOn(s).map(g)`: what runs on `s`?', ['f and g', 'Only g and what follows', 'Only f', 'Nothing'], 1, 'publishOn acts on everything below it.'],
  ['m', 'Does `flux.publishOn(Schedulers.parallel()).map(f)` calculate the elements in parallel?', ['Yes, on all cores', 'Yes, on two', 'No, one worker handles them in order', 'Only from 256 elements'], 2, 'For parallel work there is parallel().runOn(…).'],
  ['m', 'Eight blocking calls should run at the same time. Where does `subscribeOn` belong?', ['Inside flatMap, at each inner Mono', 'At the end of the chain', 'Before the source', 'It is not needed'], 0, 'Outside, one thread executes all of them in a row.'],
  ['m', '`Mono.just(jdbc.load()).subscribeOn(boundedElastic())`: what is wrong?', ['Nothing', 'just allows no JDBC', 'subscribeOn must come first', 'load() runs on the calling thread while the chain is built'], 3, 'fromCallable is needed.'],
  ['m', 'What does `block()` do on a thread of `Schedulers.parallel()`?', ['It waits', 'It throws IllegalStateException', 'It returns null', 'It changes to another thread'], 1, 'The thread is marked as non-blocking.'],
  ['m', 'Why is `ThreadLocal` unsuitable in reactive chains?', ['It is deprecated', 'It is too slow', 'The thread changes and serves other requests in between', 'It stores only strings'], 2, 'The value would be missing or belong to someone else.'],
  ['m', 'In which direction does the Reactor Context travel?', ['From the subscriber up to the source', 'From the source down', 'In both directions', 'It is global'], 0, 'It is attached to the subscription.'],
  ['m', 'Where must `contextWrite` stand?', ['At the very top', 'In a separate chain', 'Anywhere', 'Below the operators that read'], 3, 'Usually at the end of the chain, or in a WebFilter.'],
  ['m', 'What does a `subscribe()` of your own in the middle of a service lose?', ['Nothing', 'User, transaction and trace id from the context', 'The scheduler', 'The elements'], 1, 'The new subscription has an empty context.'],
  ['m', 'What is missing in `StepVerifier.create(f).expectNext(1).expectComplete()`?', ['A scheduler', 'A Mono', 'verify()', 'block()'], 2, 'Without it nobody subscribes, and the test is green.'],
  ['m', 'How do you test a `Mono.delay` of one hour?', ['withVirtualTime with the chain created in the supplier', 'Thread.sleep', 'With block()', 'Not at all'], 0, 'thenAwait moves the virtual clock.'],
  ['m', 'The chain was built before `withVirtualTime`. What happens?', ['An exception', 'Nothing special', 'The time runs backwards', 'It uses the real clock, and the test really waits'], 3, 'delay operators take their scheduler while being built.'],
  ['m', 'What does BlockHound do?', ['It speeds up blocking calls', 'It reports blocking calls on non-blocking threads', 'It blocks IP addresses', 'It finds deadlocks in databases'], 1, 'It is an agent that is mostly used in tests.'],
  ['m', 'Which debugging aid can stay switched on in production without worry?', ['Hooks.onOperatorDebug()', 'log() on every chain', 'checkpoint("text")', 'BlockHound'], 2, 'With a description it takes no stack trace.'],
  ['m', 'What happens to an error with `mono.subscribe(v -> use(v))`?', ['It goes to Hooks.onErrorDropped, normally a log line', 'It is thrown to the caller in every case', 'The program ends', 'It is repeated'], 0, 'So give an error handler, or better return the chain.'],
  ['m', 'How many elements does `publishOn` request in advance by default?', ['1', '32', 'without limit', '256'], 3, 'Use publishOn(s, 1) if each element is expensive.'],
  ['o', `import reactor.core.publisher.*;
import reactor.core.scheduler.*;
public class Main {
    public static void main(String[] args) {
        Scheduler a = Schedulers.newSingle("a"), b = Schedulers.newSingle("b");
        String r = Mono.fromCallable(() -> Thread.currentThread().getName().charAt(0)).subscribeOn(a)
            .map(c -> "" + c + Thread.currentThread().getName().charAt(0)).publishOn(b)
            .map(s -> s + Thread.currentThread().getName().charAt(0)).block();
        System.out.println(r);
        a.dispose(); b.dispose();
    }
}`, ['abb', 'aab', 'mab', 'bbb'], 1, 'Source and first map on a; publishOn moves the second map to b.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.core.scheduler.*;
public class Main {
    public static void main(String[] args) {
        Scheduler a = Schedulers.newSingle("a"), b = Schedulers.newSingle("b");
        System.out.println(Mono.fromCallable(() -> Thread.currentThread().getName().charAt(0)).subscribeOn(a).subscribeOn(b).block());
        a.dispose(); b.dispose();
    }
}`, ['b', 'm', 'a', 'ab'], 2, 'The signal passes b first and then a; the source starts on a.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.util.context.Context;
public class Main {
    static Mono<String> who() { return Mono.deferContextual(c -> Mono.just(c.getOrDefault("user", "-"))); }
    public static void main(String[] args) {
        System.out.print(who().contextWrite(Context.of("user", "ana")).block() + " ");
        System.out.print(Mono.just(1).contextWrite(Context.of("user", "ana")).flatMap(i -> who()).block() + " ");
        System.out.println(who().contextWrite(Context.of("user", "x")).contextWrite(Context.of("user", "y")).block());
    }
}`, ['ana - x', 'ana ana y', 'ana - y', '- ana x'], 0, 'Visible only above the write; of two writes the nearer one counts.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        System.out.print("1 ");
        Flux.just("a", "b").doOnNext(x -> System.out.print(x + " ")).subscribe();
        System.out.println("2");
    }
}`, ['1 2 a b', 'a b 1 2', '1 2', '1 a b 2'], 3, 'Without a scheduler subscribe works synchronously.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.test.StepVerifier;
public class Main {
    public static void main(String[] args) {
        StepVerifier.create(Flux.just(1, 2)).expectNext(5).expectComplete();
        System.out.print("A ");
        try { StepVerifier.create(Flux.just(1, 2)).expectNext(1).verifyComplete(); System.out.println("B"); }
        catch (AssertionError e) { System.out.println("C"); }
    }
}`, ['A B', 'A C', 'C', '(AssertionError)'], 1, 'The first one lacks verify and checks nothing; the second one finds the unexpected element 2.', {lib: 'Reactor 3.9'}],
  ['o', `import java.time.Duration;
import reactor.core.publisher.*;
import reactor.test.StepVerifier;
public class Main {
    public static void main(String[] args) {
        Duration real = StepVerifier.withVirtualTime(() -> Flux.interval(Duration.ofHours(1)).take(3)).thenAwait(Duration.ofHours(3)).expectNext(0L, 1L, 2L).verifyComplete();
        System.out.println(real.toMinutes());
    }
}`, ['180', '3', '0', '60'], 2, 'verifyComplete returns the time that really passed.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.core.scheduler.*;
public class Main {
    public static void main(String[] args) {
        String r = Mono.just(1).publishOn(Schedulers.parallel()).map(i -> Mono.just(2).hide().block() + i).map(String::valueOf).onErrorResume(e -> Mono.just(e.getClass().getSimpleName())).block();
        System.out.println(r);
    }
}`, ['IllegalStateException', '3', 'TimeoutException', '12'], 0, 'block() is refused on threads of the parallel scheduler.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.util.context.Context;
public class Main {
    public static void main(String[] args) {
        String r = Flux.just("a", "b").flatMap(x -> Mono.deferContextual(c -> Mono.just(x + c.get("n"))))
            .contextWrite(c -> c.put("n", c.<Integer>get("n") + 1)).contextWrite(Context.of("n", 1)).collectList().block().toString();
        System.out.println(r);
    }
}`, ['[a1, b1]', '[a1, b2]', '[a2, b3]', '[a2, b2]'], 3, 'The lower write puts 1, the one above it makes 2, and the readers see 2.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.test.publisher.PublisherProbe;
public class Main {
    public static void main(String[] args) {
        PublisherProbe<String> p = PublisherProbe.of(Mono.just("fallback"));
        String a = Mono.just("x").switchIfEmpty(p.mono()).block();
        boolean before = p.wasSubscribed();
        String b = Mono.<String>empty().switchIfEmpty(p.mono()).block();
        System.out.println(a + " " + before + " " + b + " " + p.wasSubscribed());
    }
}`, ['x true fallback true', 'x false fallback true', 'fallback true fallback true', 'x false null false'], 1, 'The fallback is only subscribed to when the source is empty.', {lib: 'Reactor 3.9'}],
  ['o', `import reactor.core.publisher.*;
import reactor.test.StepVerifier;
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        StepVerifier.create(Flux.range(1, 9).doOnRequest(n -> sb.append("r").append(n).append(' ')).doOnNext(i -> sb.append(i).append(' ')), 0)
            .thenRequest(2).expectNext(1, 2).thenRequest(1).expectNext(3).thenCancel().verify();
        System.out.println(sb.toString().trim());
    }
}`, ['r3 1 2 3', 'r2 1 2 r1 3 4', 'r2 1 2 r1 3', '1 2 3 4 5 6 7 8 9'], 2, 'The verifier controls the demand.', {lib: 'Reactor 3.9'}],
  ['o', `import java.util.*;
import reactor.core.publisher.*;
import reactor.core.scheduler.*;
public class Main {
    static String work(String s) { return s + ":" + (Thread.currentThread().getName().equals("main") ? "main" : "pool"); }
    public static void main(String[] args) {
        System.out.println(Mono.just(work("a")).subscribeOn(Schedulers.boundedElastic()).block() + " " + Mono.fromCallable(() -> work("b")).subscribeOn(Schedulers.boundedElastic()).block());
    }
}`, ['a:main b:pool', 'a:pool b:pool', 'a:main b:main', 'a:pool b:main'], 0, 'The argument of just is evaluated on the calling thread.', {lib: 'Reactor 3.9'}],
  ['o', `ThreadLocal<String> user = new ThreadLocal<>();
user.set("ana");
String[] seen = new String[1];
Thread t = new Thread(() -> seen[0] = user.get());
t.start();
try { t.join(); } catch (InterruptedException e) { }
System.out.println(user.get() + " " + seen[0]);`, ['ana ana', 'null ana', 'null null', 'ana null'], 3, 'A thread local belongs to one thread; this is why it gets lost when a chain changes threads.'],
  ['t', 'Explain the difference between `subscribeOn` and `publishOn`.', 'subscribeOn acts on the subscribe signal, which travels from the subscriber up to the source. It hands this signal to a thread of the scheduler, so the source starts there, and its elements come from there. The position does not matter for the source; if there are several, the one closest to the source wins.\npublishOn acts on the elements travelling down. It puts them into a queue, and a worker of the scheduler passes them on, so everything below runs there and everything above is unchanged. Several publishOn each have an effect. I use subscribeOn with boundedElastic for blocking sources, and publishOn when the processing after a certain point should leave a thread, such as the event loop.'],
  ['t', 'How do you integrate a blocking library, such as JDBC, into a reactive application?', 'I wrap the call: Mono.fromCallable(() -> dao.load(id)).subscribeOn(Schedulers.boundedElastic()). fromCallable delays the call until subscription, and subscribeOn moves it away from the event loop thread. For several calls at once the wrapping happens inside flatMap with an explicit concurrency that corresponds to the size of the connection pool. A scheduler of its own with a fixed size serves as a bulkhead.\nThe disadvantages must be named: each call again occupies a thread, thread-bound transactions work only inside one callable, and cancel does not necessarily stop the query. If most of the application is like this, Spring MVC with virtual threads is simpler. For new databases access there is R2DBC.'],
  ['t', 'What is the Reactor Context, and why is `ThreadLocal` not enough?', 'In a reactive application a request is processed by different threads, and one thread works on many requests alternately. A ThreadLocal is bound to the thread, so its value would be missing after a change or belong to another user. The Context is an immutable map bound to the subscription. It is written with contextWrite and read with deferContextual.\nIt travels with the subscription from bottom to top, so a write is visible only for operators above it; normally it stands at the end or in a WebFilter. Spring Security stores the signed-in user there and the transaction manager its connection. For libraries that need thread locals, such as the MDC of loggers, context-propagation restores the values around operators.'],
  ['t', 'How do you test reactive code?', 'For simple values block() in a test is enough. For sequences, errors and timing I use StepVerifier: create, the expected signals with expectNext, expectError or expectComplete, and at the end verify, with a maximum duration so that a hanging chain does not stop the build. Without verify nobody subscribes, and the test is green without having checked anything.\nFor waiting times withVirtualTime with a supplier: the chain must be created inside, because operators take their scheduler while being built. thenAwait moves the clock, expectNoEvent proves that nothing comes too early. TestPublisher lets me send signals by hand, and PublisherProbe shows whether a fallback was subscribed to. WebTestClient tests complete endpoints.'],
  ['t', 'A WebFlux service shows high latency for all endpoints with a CPU load of 5 %. What do you suspect?', 'A blocking call on the event loop. There are only about as many threads as CPU cores; if each waits for a database, a file or a lock, no other request is processed, including the health check. That explains why everything is slow at the same time and the processor has nothing to do.\nI take several thread dumps and look at the reactor-http threads: if they stand in a socket read, in a JDBC driver, in Future.get or at a monitor, the stack shows the culprit. In tests BlockHound finds such calls automatically. The solution is a non-blocking client or moving the call to boundedElastic. Also typical: a synchronous logger with a slow disk, or DNS resolution.'],
  ['t', 'How do you find the cause of an error in a reactive chain?', 'The stack trace mostly shows operators and scheduler threads, because the chain was built elsewhere. checkpoint("description") at the borders to other systems adds its text to the trace when an error passes; with a description only, it costs almost nothing and may stay. During development Hooks.onOperatorDebug records where each operator was built, but this is expensive; ReactorDebugAgent does the same by changing the bytecode and is suitable for production.\nlog() shows all signals including request and cancel and answers questions such as “was anybody subscribed?” or “who cancelled?”. In addition, trace ids in log lines through context propagation, so that the lines of a request can be found across threads.'],
  ['t', 'How do you process CPU-intensive work in Reactor on several cores?', 'publishOn(parallel()) alone is not enough, since one worker handles all elements in order. There are two ways. flux.parallel().runOn(Schedulers.parallel()).map(work).sequential() distributes the elements to as many rails as cores; the order is lost, ordered() can restore it. Or flatMap with an inner Mono.fromCallable(work).subscribeOn(parallel()), which allows flatMapSequential for the order.\nIt only pays if the work per element is clearly larger than the cost of the handover, otherwise I group with buffer first. The parallel scheduler has as many threads as cores and is shared with the timers, so long work there delays timeouts; for heavy calculation I create my own scheduler. On the event loop such work has no place.'],
  ['t', 'What is wrong with “fire and forget” through `subscribe()` in a service, and what do you do instead?', 'The new subscription is independent of the request. It has an empty context, so user, transaction and trace id are missing. Errors do not reach the caller, but end in onErrorDropped, a log line at best. If the client breaks off, the work goes on, and nobody limits how many such subscriptions run at once. In a test there is nothing to wait for.\nNormally the work belongs into the returned chain, with then, delayUntil or zip. If the response should not wait for it, I write an event into an outbox table in the same transaction or into a queue, so that it survives a restart. If it must remain in memory, then with an error handler, a passed-on context, and a sink with bounded size.'],
  ['t', 'What does `publishOn` do with backpressure and order?', 'It decouples two threads by a queue. On subscription it requests 256 elements from above, by default, and as soon as 75 percent of them have been processed, it requests as many again. So demand from below does not pass through directly: above, up to 256 elements are produced even if only one is requested below. If each element is expensive or holds a lock, I set the prefetch smaller, publishOn(scheduler, 1).\nThe order is kept, since a single worker takes the elements from the queue one after another. An error is delayed by default until the elements in the queue have been delivered. The same mechanism is found in flatMap with its prefetch of 32 per inner source, and in limitRate, which sets the batches explicitly.'],
  ['t', 'How do trace ids get into the log lines of a reactive application?', 'Loggers read the trace id from the MDC, which is a thread local. In a chain the thread changes, so the value must be restored from the Reactor Context before the user code of an operator runs. The library context-propagation does this: for each value there is a ThreadLocalAccessor with reading, setting and clearing. Hooks.enableAutomaticContextPropagation switches the restoration on for all operators.\nIn Spring Boot the property spring.reactor.context-propagation=auto is sufficient, together with Micrometer Tracing. The web filter puts the observation into the context at the end of the chain, so all operators above see it, and WebClient passes it on as a header. It is lost wherever someone subscribes themselves or changes to a thread outside Reactor.'],
  ['c', 'Who runs where?', 'Model the two passes: write `class Trace` with `static java.util.List<String> run(String start, java.util.List<String> ops)`: `ops` from source to subscriber, e.g. `["source", "map:a", "subscribeOn:io", "publishOn:cpu", "map:b"]`; the first is always `"source"`. Result: for `source` and each `map:x`, in order, `"source@thread"` or `"x@thread"`, last `"subscriber@thread"`. `start` is the thread that subscribes. The source runs on the `subscribeOn` closest to it (or on `start`); `publishOn` changes everything below.', `class Trace {
    static java.util.List<String> run(String start, java.util.List<String> ops) {
        java.util.List<String> out = new java.util.ArrayList<>();
        String thread = start;
        for (String op : ops) {
            if (op.startsWith("subscribeOn:")) thread = op.substring(12);
            else if (op.startsWith("map:")) out.add(op.substring(4) + "@" + thread);
            else out.add(op + "@" + thread);
        }
        return out;
    }
}`, `checkEq(List.of("source@main", "a@main", "subscriber@main"), Trace.run("main", List.of("source", "map:a")), "no scheduler");
checkEq(List.of("source@io", "a@io", "subscriber@io"), Trace.run("main", List.of("source", "subscribeOn:io", "map:a")), "subscribeOn at the top");
checkEq(List.of("source@io", "a@io", "subscriber@io"), Trace.run("main", List.of("source", "map:a", "subscribeOn:io")), "subscribeOn at the bottom");
checkEq(List.of("source@main", "a@main", "b@cpu", "subscriber@cpu"), Trace.run("main", List.of("source", "map:a", "publishOn:cpu", "map:b")), "publishOn");
checkEq(List.of("source@x", "a@x", "subscriber@x"), Trace.run("main", List.of("source", "subscribeOn:x", "map:a", "subscribeOn:y")), "closest to the source wins");
checkEq(List.of("source@io", "a@io", "b@cpu", "subscriber@cpu"), Trace.run("main", List.of("source", "map:a", "publishOn:cpu", "map:b", "subscribeOn:io")), "both, subscribeOn last");
checkEq(List.of("source@io", "a@p", "b@q", "subscriber@q"), Trace.run("nio", List.of("source", "subscribeOn:io", "publishOn:p", "map:a", "publishOn:q", "map:b")), "two publishOn");
checkEq(List.of("source@nio", "subscriber@nio"), Trace.run("nio", List.of("source")), "only a source");`, `class Trace {
    static java.util.List<String> run(String start, java.util.List<String> ops) {
        String thread = start;
        for (int i = ops.size() - 1; i >= 0; i--)
            if (ops.get(i).startsWith("subscribeOn:")) thread = ops.get(i).substring(12);
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String op : ops) {
            if (op.equals("source")) out.add("source@" + thread);
            else if (op.startsWith("map:")) out.add(op.substring(4) + "@" + thread);
            else if (op.startsWith("publishOn:")) thread = op.substring(10);
        }
        out.add("subscriber@" + thread);
        return out;
    }
}`],
  ['c', 'A virtual clock', 'Write `class VirtualClock` with `long now()` (starts at 0, milliseconds), `void schedule(long delay, Runnable r)` (negative delay = 0) and `void advance(long millis)`: moves time forward and runs all tasks that become due, in the order of their time, with equal times in the order of scheduling. While a task runs, `now()` is **its** time; tasks scheduled from inside a task also run if they are due within the period. Afterwards `now()` is the target time. Nothing runs directly in `schedule`.', `class VirtualClock {
    private long now;
    private final java.util.List<Runnable> tasks = new java.util.ArrayList<>();
    long now() { return now; }
    void schedule(long delay, Runnable r) { tasks.add(r); }
    void advance(long millis) { now += millis; tasks.forEach(Runnable::run); tasks.clear(); }
}`, `VirtualClock c = new VirtualClock();
StringBuilder log = new StringBuilder();
c.schedule(100, () -> log.append("b").append(c.now()).append(' '));
c.schedule(50, () -> log.append("a").append(c.now()).append(' '));
c.schedule(100, () -> log.append("c").append(c.now()).append(' '));
c.schedule(0, () -> log.append("z").append(c.now()).append(' '));
checkEq("", log.toString(), "nothing runs when scheduling");
c.advance(0);
checkEq("z0 ", log.toString(), "due at once, but only on advance");
c.advance(99);
checkEq("z0 a50 ", log.toString(), "99 ms");
checkEq(99L, c.now(), "target time");
c.advance(1);
checkEq("z0 a50 b100 c100 ", log.toString(), "same time: order of scheduling");
VirtualClock d = new VirtualClock();
List<Long> ticks = new ArrayList<>();
Runnable[] tick = new Runnable[1];
tick[0] = () -> { ticks.add(d.now()); d.schedule(1000, tick[0]); };
d.schedule(1000, tick[0]);
d.advance(3500);
checkEq(List.of(1000L, 2000L, 3000L), ticks, "a task that schedules itself again");
checkEq(3500L, d.now(), "target time");
d.advance(500);
checkEq(4, ticks.size(), "goes on at 4000");
VirtualClock e = new VirtualClock();
int[] tries = {0};
long[] end = {-1};
Runnable[] call = new Runnable[1];
call[0] = () -> { if (++tries[0] < 4) e.schedule(60_000L << (tries[0] - 1), call[0]); else end[0] = e.now(); };
e.schedule(-5, call[0]);
e.advance(7 * 60_000 - 1);
checkEq(3, tries[0], "one millisecond too early");
e.advance(1);
checkEq(7 * 60_000L, end[0], "backoff of 1 + 2 + 4 minutes");`, `class VirtualClock {
    private record Task(long at, long no, Runnable r) {}
    private long now, no;
    private final java.util.PriorityQueue<Task> tasks = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Task::at).thenComparingLong(Task::no));
    long now() { return now; }
    void schedule(long delay, Runnable r) { tasks.add(new Task(now + Math.max(0, delay), no++, r)); }
    void advance(long millis) {
        long target = now + millis;
        while (!tasks.isEmpty() && tasks.peek().at() <= target) {
            Task t = tasks.poll();
            now = t.at();
            t.r().run();
        }
        now = target;
    }
}`],
  ['c', 'A context that travels', 'A thread local that survives a change of thread: write `class Carry` with a `static final ThreadLocal<String> USER` and `static java.util.concurrent.Executor wrap(java.util.concurrent.Executor e)`: tasks see the value of `USER` that was set when they were **handed over** (also “none”). After the task the thread has its previous value again, even if the task threw an exception or changed `USER`.', `class Carry {
    static final ThreadLocal<String> USER = new ThreadLocal<>();
    static java.util.concurrent.Executor wrap(java.util.concurrent.Executor e) {
        return task -> e.execute(() -> { USER.set(USER.get()); task.run(); });
    }
}`, `java.util.concurrent.ExecutorService one = java.util.concurrent.Executors.newSingleThreadExecutor();
try {
    java.util.concurrent.Executor ex = Carry.wrap(one);
    List<String> seen = Collections.synchronizedList(new ArrayList<>());
    java.util.function.Function<java.util.concurrent.Executor, String> ask = x -> {
        var f = new java.util.concurrent.CompletableFuture<String>();
        x.execute(() -> f.complete(String.valueOf(Carry.USER.get())));
        return f.join();
    };
    Carry.USER.set("ana");
    checkEq("ana", ask.apply(ex), "carried along");
    checkEq("null", ask.apply(one), "the pool thread is clean afterwards");
    Carry.USER.set("ben");
    checkEq("ben", ask.apply(ex), "new value");
    Carry.USER.remove();
    one.submit(() -> Carry.USER.set("pool")).get();
    checkEq("null", ask.apply(ex), "none is carried along as well");
    checkEq("pool", ask.apply(one), "previous value restored");
    Carry.USER.set("cy");
    ex.execute(() -> Carry.USER.set("changed by the task"));
    checkEq("pool", ask.apply(one), "a change by the task does not leak");
    List<Runnable> later = new ArrayList<>();
    java.util.concurrent.Executor lazy = Carry.wrap(later::add);
    lazy.execute(() -> seen.add(Carry.USER.get()));
    lazy.execute(() -> { throw new IllegalStateException("x"); });
    Carry.USER.set("dora");
    later.get(0).run();
    checkEq(List.of("cy"), seen, "value at the time of handing over");
    checkEq("dora", Carry.USER.get(), "restored");
    try { later.get(1).run(); } catch (IllegalStateException e) { }
    checkEq("dora", Carry.USER.get(), "restored after an exception");
    Carry.USER.remove();
} finally { one.shutdownNow(); }`, `class Carry {
    static final ThreadLocal<String> USER = new ThreadLocal<>();
    static java.util.concurrent.Executor wrap(java.util.concurrent.Executor e) {
        return task -> {
            String user = USER.get();
            e.execute(() -> {
                String before = USER.get();
                put(user);
                try { task.run(); } finally { put(before); }
            });
        };
    }
    private static void put(String s) { if (s == null) USER.remove(); else USER.set(s); }
}`],
],
'webflux': [
  ['m', 'How many event loop threads does Reactor Netty start by default?', ['200', 'About one per CPU core, at least 4', 'One per connection', 'Exactly 1'], 1, 'They serve all connections, so they must never wait.'],
  ['m', 'Boot finds both `spring-boot-starter-web` and `spring-boot-starter-webflux`. What starts?', ['WebFlux', 'Both on two ports', 'Spring MVC', 'An error'], 2, 'WebFlux is then only used for the WebClient, unless you set the application type.'],
  ['m', 'Who subscribes to the `Mono` that a controller returns?', ['The framework / server', 'The controller itself', 'Nobody', 'The client'], 0, 'A subscribe of your own loses context, errors and cancellation.'],
  ['m', 'A controller returns an empty `Mono<Order>`. What does the client get?', ['404', '500', '204 always', '200 without a body'], 3, 'Decide with switchIfEmpty what empty means.'],
  ['m', 'Which type replaces `HttpServletRequest` and response in WebFlux?', ['WebRequest', 'ServerWebExchange', 'HttpExchange', 'RequestContextHolder'], 1, 'It contains request, response and attributes.'],
  ['m', 'Router functions: `GET /items/{id}` is defined before `GET /items/new`. Which one answers `/items/new`?', ['The more specific one', 'Both', 'The first one, with id = "new"', 'Neither'], 2, 'Functional routes are checked in order.'],
  ['m', 'How does a `Flux<Order>` with `application/json` arrive?', ['As one array', 'As one line per element', 'As events', 'As several responses'], 0, 'To stream, use NDJSON or text/event-stream.'],
  ['m', 'Which media type fits an `EventSource` in the browser?', ['application/x-ndjson', 'application/json', 'multipart/mixed', 'text/event-stream'], 3, 'Server-sent events.'],
  ['m', 'What is the default response timeout of `WebClient` with Reactor Netty?', ['30 s', 'None', '45 s', '5 s'], 1, 'Only connecting is limited, to 30 s.'],
  ['m', 'What happens when `bodyToMono` receives a body of 1 MB without configuration?', ['It is cut off', 'It is written to disk', 'DataBufferLimitException', 'Nothing special'], 2, 'The limit in memory is 256 KB.'],
  ['m', 'Why `uri("/c/{id}", id)` instead of `uri("/c/" + id)`?', ['Values are encoded, and metrics count one URI template', 'It is faster', 'Otherwise it does not compile', 'Because of HTTP/2'], 0, 'Concatenation also allows path manipulation.'],
  ['m', 'What does `retrieve()` do with status 404 without `onStatus`?', ['Returns an empty Mono', 'Returns null', 'Ignores it', 'Gives a WebClientResponseException when the body is read'], 3, 'It is thrown for 4xx and 5xx.'],
  ['m', 'A stream has sent 5 000 lines, then an error occurs. Which status does the client see?', ['500', '200, and the connection is broken off', '404', '206'], 1, 'The status was sent before the first line.'],
  ['m', 'In a `WebFilter`, where does code belong that runs after the request?', ['Directly after chain.filter(exchange)', 'In the constructor', 'In doFinally on the returned Mono', 'In a servlet filter'], 2, 'chain.filter returns immediately, before anything has happened.'],
  ['m', 'How do you call a blocking library in a handler?', ['Mono.fromCallable(…).subscribeOn(boundedElastic())', 'Mono.just(call())', 'Directly', 'With block()'], 0, 'So the event loop thread is free.'],
  ['m', 'Which tool tests a controller without a server?', ['RestTemplate', 'curl', 'BlockHound', 'WebTestClient.bindToController'], 3, 'With routing, JSON and error handling.'],
  ['m', 'What is the size of the default connection pool per target for `WebClient` (Reactor Netty)?', ['10', '500', '50', 'unlimited'], 1, 'A further 1 000 requests may wait, at most 45 s.'],
  ['m', 'What must be done with a `Flux<DataBuffer>` that you process yourself?', ['Nothing', 'Convert it to JSON', 'Release the buffers', 'Subscribe twice'], 2, 'Netty buffers are pooled and counted by reference.'],
  ['m', 'Which class corresponds to the `DispatcherServlet` in WebFlux?', ['DispatcherHandler', 'WebFilterChain', 'HttpServer', 'RouterFunction'], 0, 'It finds the handler and processes its result.'],
  ['m', 'For which application does WebFlux pay most?', ['Batch with much calculation', 'CRUD with JPA', 'A desktop program', 'A gateway with many waiting connections'], 3, 'Much waiting, little calculation, no blocking libraries.'],
  ['o', `import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.*;
public class Main {
    @RestController static class C {
        @GetMapping("/a") Mono<String> a() { return Mono.empty(); }
        @GetMapping("/b") Mono<String> b() { return Mono.error(new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT)); }
    }
    public static void main(String[] args) {
        var client = WebTestClient.bindToController(new C()).build();
        for (String p : new String[] {"/a", "/b", "/c"}) System.out.print(client.get().uri(p).exchange().returnResult(String.class).getStatus().value() + " ");
        System.out.println();
    }
}`, ['404 409 404', '200 409 404', '204 500 404', '200 500 404'], 1, 'Empty is 200; ResponseStatusException carries its status.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.reactive.function.server.*;
public class Main {
    public static void main(String[] args) {
        RouterFunction<ServerResponse> r = RouterFunctions.route()
            .GET("/items/{id}", q -> ServerResponse.ok().bodyValue("id " + q.pathVariable("id")))
            .GET("/items/new", q -> ServerResponse.ok().bodyValue("form"))
            .build();
        System.out.println(WebTestClient.bindToRouterFunction(r).build().get().uri("/items/new").exchange().expectBody(String.class).returnResult().getResponseBody());
    }
}`, ['form', '(404)', 'id new', 'id {id}'], 2, 'The first matching route wins, not the most specific one.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.http.*;
import org.springframework.web.reactive.function.client.*;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        int[] calls = {0};
        WebClient c = WebClient.builder().exchangeFunction(r -> { calls[0]++; return Mono.just(ClientResponse.create(HttpStatus.OK).body("x").build()); }).build();
        Mono<String> m = c.get().uri("http://a/b").retrieve().bodyToMono(String.class);
        System.out.print(calls[0] + " ");
        m.block(); m.block();
        System.out.println(calls[0]);
    }
}`, ['0 2', '1 1', '1 3', '0 1'], 0, 'The request is only a plan and is sent anew for each subscription.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.http.*;
import org.springframework.web.reactive.function.client.*;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        WebClient c = WebClient.builder().exchangeFunction(r -> { System.out.print(r.url() + " "); return Mono.just(ClientResponse.create(HttpStatus.OK).build()); }).build();
        c.get().uri("http://a/c/{id}", "x/y z").retrieve().toBodilessEntity().block();
        c.get().uri("http://a/c?q={q}", "a&b").retrieve().toBodilessEntity().block();
        System.out.println();
    }
}`, ['http://a/c/x/y z http://a/c?q=a&b', 'http://a/c/x/y%20z http://a/c?q=a&b', 'http://a/c/%7Bid%7D http://a/c?q=%7Bq%7D', 'http://a/c/x%2Fy%20z http://a/c?q=a%26b'], 3, 'URI variables are encoded strictly, including slash and ampersand.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.http.*;
import org.springframework.web.reactive.function.client.*;
import reactor.core.publisher.*;
public class Main {
    static String call(int status) {
        WebClient c = WebClient.builder().exchangeFunction(r -> Mono.just(ClientResponse.create(HttpStatusCode.valueOf(status)).body("b").build())).build();
        return c.get().uri("http://a").retrieve().onStatus(s -> s.value() == 404, r -> Mono.empty()).bodyToMono(String.class)
            .onErrorResume(WebClientResponseException.class, e -> Mono.just("E" + e.getStatusCode().value())).block();
    }
    public static void main(String[] args) { System.out.println(call(200) + " " + call(404) + " " + call(500)); }
}`, ['b E404 E500', 'b b E500', 'b null E500', 'b b b'], 1, 'An empty Mono from onStatus means: do not treat this status as an error. So the body is read.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.http.MediaType;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.*;
public class Main {
    record P(int n) {}
    @RestController static class C { @GetMapping("/p") Flux<P> p() { return Flux.just(new P(1), new P(2)); } }
    public static void main(String[] args) {
        var c = WebTestClient.bindToController(new C()).build();
        for (MediaType t : new MediaType[] {MediaType.APPLICATION_JSON, MediaType.APPLICATION_NDJSON})
            System.out.print(c.get().uri("/p").accept(t).exchange().expectBody(String.class).returnResult().getResponseBody().replace("\\n", "|") + " ");
        System.out.println();
    }
}`, ['[{"n":1},{"n":2}] [{"n":1},{"n":2}]', '{"n":1}{"n":2} {"n":1}|{"n":2}|', '[{"n":1},{"n":2}] {"n":1}|{"n":2}|', '{"n":1}|{"n":2}| {"n":1}|{"n":2}|'], 2, 'JSON gives one array, NDJSON one line per element.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.*;
public class Main {
    @RestController static class C { @GetMapping("/") Mono<String> x() { return Mono.fromSupplier(() -> { System.out.print("handler "); return "ok"; }); } }
    public static void main(String[] args) {
        WebFilter f = (ex, chain) -> {
            System.out.print("before ");
            Mono<Void> m = chain.filter(ex).doFinally(s -> System.out.print("finally "));
            System.out.print("after ");
            return m;
        };
        WebTestClient.bindToController(new C()).webFilter(f).build().get().uri("/").exchange().expectStatus().isOk();
        System.out.println("end");
    }
}`, ['before after handler finally end', 'before handler after finally end', 'before handler finally after end', 'before after finally handler end'], 0, 'chain.filter only builds the chain; the handler runs on subscription.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `int cores = 8, blockedMs = 100;
int perSecond = cores * 1000 / blockedMs;
int mvc = 200 * 1000 / blockedMs;
System.out.println(perSecond + " " + mvc);`, ['8000 200', '800 2000', '80 200', '80 2000'], 3, 'With blocking handlers eight event loop threads manage far less than 200 Tomcat threads.'],
  ['o', `import org.springframework.http.*;
import org.springframework.web.reactive.function.client.*;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        WebClient c = WebClient.builder().exchangeFunction(r -> Mono.just(ClientResponse.create(HttpStatus.OK).body("x".repeat(Integer.parseInt(r.url().getPath().substring(1)))).build())).build();
        for (int size : new int[] {262144, 262145})
            System.out.print(c.get().uri("http://a/" + size).retrieve().bodyToMono(String.class).map(s -> "ok").onErrorResume(e -> Mono.just(e.getClass().getSimpleName())).block() + " ");
        System.out.println();
    }
}`, ['ok ok', 'ok DataBufferLimitException', 'ok WebClientResponseException', 'DataBufferLimitException DataBufferLimitException'], 2, 'The limit is 256 · 1024 bytes; while reading the body, the client wraps the DataBufferLimitException in a WebClientResponseException.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.http.codec.ServerSentEvent;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.*;
public class Main {
    @RestController static class C {
        @GetMapping(value = "/e", produces = "text/event-stream") Flux<ServerSentEvent<String>> e() { return Flux.just(ServerSentEvent.<String>builder().id("7").event("price").data("42").build()); }
    }
    public static void main(String[] args) {
        System.out.println(WebTestClient.bindToController(new C()).build().get().uri("/e").exchange().expectBody(String.class).returnResult().getResponseBody().strip().replace("\\n", "|"));
    }
}`, ['id:7|event:price|data: 42', 'data: 42', '{"id":"7","event":"price","data":"42"}', 'price:42'], 0, 'Each field is a line, an empty line ends the event.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.*;
public class Main {
    static int saved = 0;
    @RestController static class C {
        Mono<Void> save() { return Mono.fromRunnable(() -> saved++); }
        @PostMapping("/a") Mono<String> a() { save(); return Mono.just("ok"); }
        @PostMapping("/b") Mono<String> b() { return save().thenReturn("ok"); }
    }
    public static void main(String[] args) {
        var c = WebTestClient.bindToController(new C()).build();
        c.post().uri("/a").exchange().expectStatus().isOk(); System.out.print(saved + " ");
        c.post().uri("/b").exchange().expectStatus().isOk(); System.out.println(saved);
    }
}`, ['1 2', '0 1', '0 0', '1 1'], 1, 'In a() nobody subscribes to save(), although the client gets 200.', {lib: 'Spring WebFlux 7.1'}],
  ['o', `int elements = 3;
StringBuilder ndjson = new StringBuilder(), json = new StringBuilder("[");
for (int i = 1; i <= elements; i++) {
    ndjson.append(i).append('\\n');
    json.append(i > 1 ? "," : "").append(i);
}
json.append("]");
System.out.println(ndjson.toString().lines().count() + " " + json);`, ['1 [1,2,3]', '3 1,2,3', '4 [1,2,3]', '3 [1,2,3]'], 3, 'Each NDJSON line can be parsed alone; the array only when it is complete.'],
  ['t', 'How can WebFlux serve thousands of connections with a few threads?', 'Reactor Netty uses an event loop per CPU core. Each thread watches many connections with a selector of the operating system and only works on those with new data. A handler that needs another service sends the request and returns a chain; the thread goes on to other connections. When the answer arrives, this is a new event, and the chain is continued.\nSo a waiting request costs only a little memory, not a thread with its stack. The condition is that no step blocks: a JDBC call of 100 ms on the event loop stops all connections of this thread. For work that uses the CPU there is no advantage, since the cores are the limit there. Virtual threads reach a similar number of waiting requests with blocking code.'],
  ['t', 'Compare Spring MVC and Spring WebFlux.', 'MVC is based on the servlet API: one thread per request, blocking code, all libraries work, ThreadLocal for user and transaction. WebFlux has no servlet model; handlers return Mono or Flux, a few event loop threads serve everything, and the context is attached to the subscription. The annotations are nearly the same; WebFlux additionally offers streaming with backpressure.\nWebFlux is suitable for gateways, streaming and many waiting connections, if database, messaging and clients are also reactive. It costs: harder debugging, stack traces without your own lines, and a team that has mastered Reactor. With virtual threads MVC now also handles many waiting requests, so I would start a normal business application with MVC.'],
  ['t', 'How do you configure a `WebClient` for production?', 'One client per target system, from the injected builder, so that metrics and tracing are included, with base URL and default headers. In the HttpClient below I set a connect timeout of one to two seconds and a responseTimeout, since there is none by default. On the chain a timeout for the total, including waiting for a connection.\nThe pool gets a size that suits the target, a short pendingAcquireTimeout, and a maxIdleTime below the limit of the load balancer, to avoid connection resets. Status codes are translated with onStatus into domain exceptions. Retries only for temporary errors and idempotent calls, with backoff and jitter, in addition a circuit breaker. For large bodies I stream instead of raising the limit of 256 KB.'],
  ['t', 'How does error handling work in WebFlux?', 'Exceptions that are thrown directly and onError signals are treated equally. @ExceptionHandler methods in the controller or a @RestControllerAdvice turn them into a response, preferably a ProblemDetail. ResponseStatusException brings its status along. With router functions there is onError per route group. What remains is handled by a WebExceptionHandler; Boot registers a default one that creates the usual error JSON.\nFor an empty Mono there is no error, so not found has to be made explicit with switchIfEmpty. Errors after the first bytes cannot change the status any more: the connection is aborted, therefore long streams need a mark for the regular end. Errors from other services should be translated, not passed on unchanged with their status.'],
  ['t', 'How do you stream a large export from the database to the client?', 'The repository returns a Flux and reads with a fetch size. The controller returns it with the media type application/x-ndjson, so each row is written as a line of its own at once. Demand goes from the TCP window of the client through Netty to the driver: if the client reads slowly, the database is asked for fewer rows, and memory use stays constant. If the client breaks off, cancel closes the cursor.\nI avoid collectList and application/json, which would gather everything. At the end I send a closing line, since an error in the middle can no longer change the status. The transaction and connection remain open for the whole duration, so such exports get their own small pool or a read replica.'],
  ['t', 'What are functional endpoints, and when would you choose them?', 'Routes are defined as values: RouterFunctions.route().GET("/orders/{id}", handler::one).build(). A handler function receives an immutable ServerRequest and returns Mono<ServerResponse>. Filters and error handling can be attached to a group, and routes can be nested or generated in a loop, for example from a configuration.\nThe differences: parameters and validation must be handled by hand, and the first matching route wins, whereas annotated controllers choose the most specific pattern. I choose them for small services, gateways and dynamically created routes, and if startup without reflection is important. For usual APIs with documentation and validation I prefer annotated controllers. Both can be used in one application, and MVC offers the same style.'],
  ['t', 'How do you pass the signed-in user through a WebFlux application?', 'Not with a ThreadLocal, since a request changes threads. A WebFilter authenticates and writes the user into the Reactor Context: chain.filter(exchange).contextWrite(…). As the filter encloses the whole chain and the context travels up from the subscriber, all operators of the handler can see it. Spring Security does this with ReactiveSecurityContextHolder; controllers may simply take a Principal or @AuthenticationPrincipal as a parameter, and @PreAuthorize works on methods returning Mono.\nThe context is lost with a subscribe of one’s own and when changing to a thread outside Reactor. For outgoing calls an ExchangeFilterFunction on the WebClient reads the token from the context and sets the header. In tests mutateWith(mockUser()) sets a user.'],
  ['t', 'How do you test WebFlux controllers and `WebClient` code?', 'For controllers WebTestClient. bindToController with the controller, the advice and filters tests routing, conversion, validation and status codes without a server and without a Spring context. @WebFluxTest starts the web layer with security, and bindToServer tests against a running application. For streams I take the body as a Flux and check it with StepVerifier, ending with thenCancel for endless streams.\nI do not mock the WebClient interface itself, since its chain of calls makes such tests useless. Instead WireMock or MockWebServer simulates the other service over real HTTP, including delays and errors, so timeouts and retries are tested as well. For fast unit tests an ExchangeFunction with prepared responses is sufficient.'],
  ['t', 'Your team wants WebFlux but uses JPA. What do you advise?', 'JPA blocks and binds the persistence context and the transaction to the thread, so it cannot run on event loop threads. Each repository call would have to be moved to boundedElastic, with the transaction completely inside one callable. Then there is again one thread per call, and the application has the disadvantages of both worlds: difficult code and no savings.\nSo I advise Spring MVC with virtual threads: normal code, JPA works, and many waiting requests are possible; the connection pool is then the limit in any case. If streaming to clients or a gateway is really required, I would separate this part as a small WebFlux service without JPA. Alternatively the persistence could be changed to R2DBC, but without lazy loading and the other conveniences of JPA.'],
  ['t', 'What is a `DataBuffer`, and what can go wrong with it?', 'WebFlux moves bytes in DataBuffers, an abstraction over the buffers of the server. With Netty they are taken from a pool outside the heap and counted by reference. As long as I use types such as String or records, the codecs release them. When I process Flux<DataBuffer> myself, for example during an upload, each buffer must be released with DataBufferUtils.release, also in case of error and cancel, for which doOnDiscard exists.\nIf this is forgotten, direct memory grows, and Netty logs LEAK messages or an OutOfDirectMemoryError follows, although the heap looks healthy. It is best to use ready-made methods: DataBufferUtils.write to a file, returning a Resource, or passing the Flux on directly from WebClient to the response.'],
  ['c', 'Routes in order', 'Write `class Routes` with `Routes get(String pattern, String name)` (chainable) and `String match(String path)`: the **first** matching route wins. Result `"name"` or, with variables, `"name{id=7}"`, several as `"name{a=1, b=2}"` in the order of the pattern; no match → `"404"`. `{x}` stands for exactly one non-empty segment, `{*rest}` at the end for all remaining segments (at least one), its value begins with `/`. A slash at the end of the path makes a difference.', `class Routes {
    private final java.util.Map<String, String> routes = new java.util.HashMap<>();
    Routes get(String pattern, String name) { routes.put(pattern, name); return this; }
    String match(String path) { return routes.getOrDefault(path, "404"); }
}`, `Routes r = new Routes().get("/", "home").get("/items/{id}", "item").get("/items/new", "form").get("/a/{x}/b/{y}", "ab").get("/files/{*path}", "file").get("/health", "health");
checkEq("home", r.match("/"), "root");
checkEq("health", r.match("/health"), "plain");
checkEq("item{id=7}", r.match("/items/7"), "variable");
checkEq("item{id=new}", r.match("/items/new"), "the first route wins");
checkEq("ab{x=1, y=2}", r.match("/a/1/b/2"), "two variables");
checkEq("404", r.match("/a/1/c/2"), "a fixed part differs");
checkEq("404", r.match("/items"), "too short");
checkEq("404", r.match("/items/7/8"), "too long");
checkEq("404", r.match("/items/"), "empty segment");
checkEq("404", r.match("/health/"), "slash at the end");
checkEq("file{path=/a/b.txt}", r.match("/files/a/b.txt"), "rest");
checkEq("file{path=/x}", r.match("/files/x"), "one segment");
checkEq("404", r.match("/files"), "nothing left");
Routes other = new Routes().get("/items/new", "form").get("/items/{id}", "item");
checkEq("form", other.match("/items/new"), "special route first");
checkEq("item{id=1.5}", other.match("/items/1.5"), "a dot is only a dot");
checkEq("404", new Routes().get("/a.b", "x").match("/acb"), "no regular expressions");
checkEq("404", new Routes().match("/"), "no routes");`, `class Routes {
    private record Route(String[] parts, String name) {}
    private final java.util.List<Route> routes = new java.util.ArrayList<>();
    Routes get(String pattern, String name) { routes.add(new Route(pattern.split("/", -1), name)); return this; }
    String match(String path) {
        String[] p = path.split("/", -1);
        next:
        for (Route r : routes) {
            java.util.Map<String, String> vars = new java.util.LinkedHashMap<>();
            for (int i = 0; ; i++) {
                if (i == r.parts().length && i == p.length) return r.name() + (vars.isEmpty() ? "" : vars.toString());
                if (i >= r.parts().length || i >= p.length) continue next;
                String t = r.parts()[i];
                if (t.startsWith("{*")) {
                    vars.put(t.substring(2, t.length() - 1), "/" + String.join("/", java.util.Arrays.copyOfRange(p, i, p.length)));
                    return r.name() + vars;
                }
                if (t.startsWith("{")) {
                    if (p[i].isEmpty()) continue next;
                    vars.put(t.substring(1, t.length() - 1), p[i]);
                } else if (!t.equals(p[i])) continue next;
            }
        }
        return "404";
    }
}`],
  ['c', 'Reading server-sent events', 'Write `class Sse` with `void feed(String chunk)` and `java.util.List<String> events()`: chunks of an event stream arrive cut at **any** position. Lines end with `\\n`; an empty line ends an event. `data:` lines are collected (several joined by `\\n`), `event:` sets the type (default `message`), lines starting with `:` are comments, other fields are ignored. **One** space after the colon is removed. Each finished event with data is listed as `"type|data"`; without data nothing is listed. The type applies only to one event.', `class Sse {
    private final java.util.List<String> events = new java.util.ArrayList<>();
    void feed(String chunk) {
        for (String line : chunk.split("\\n")) if (line.startsWith("data:")) events.add("message|" + line.substring(5));
    }
    java.util.List<String> events() { return events; }
}`, `Sse s = new Sse();
s.feed("data: a\\n\\n");
checkEq(List.of("message|a"), s.events(), "simple event");
s.feed("event: price\\nda"); s.feed("ta: 4"); s.feed("2\\n");
checkEq(1, s.events().size(), "not finished yet");
s.feed("\\n");
checkEq(List.of("message|a", "price|42"), s.events(), "cut in the middle");
s.feed("data: x\\ndata: y\\n\\n");
checkEq("message|x\\ny", s.events().get(2), "several lines, type is reset");
s.feed(": keep-alive\\n\\n");
checkEq(3, s.events().size(), "a comment is no event");
s.feed("event: empty\\n\\ndata:z\\n\\n");
checkEq("message|z", s.events().get(3), "without data the type is forgotten; no space is fine");
s.feed("id: 7\\nretry: 100\\ndata:  two spaces\\n\\n");
checkEq("message| two spaces", s.events().get(4), "only one space is removed");
String all = "event: a\\ndata: 1\\n\\n: c\\n\\ndata: 2\\ndata: 3\\n\\n";
Random r = new Random(3);
for (int i = 0; i < 200; i++) {
    Sse t = new Sse();
    int at = 0;
    while (at < all.length()) { int to = Math.min(all.length(), at + 1 + r.nextInt(5)); t.feed(all.substring(at, to)); at = to; }
    if (!t.events().equals(List.of("a|1", "message|2\\n3"))) check(false, "depends on the cutting: " + t.events());
}
check(true, "any cutting");
Sse u = new Sse();
u.feed("data:\\n\\n");
checkEq(List.of("message|"), u.events(), "an empty data line is data");`, `class Sse {
    private final java.util.List<String> events = new java.util.ArrayList<>();
    private final StringBuilder line = new StringBuilder();
    private String type = "message", data;
    void feed(String chunk) {
        for (char c : chunk.toCharArray()) {
            if (c != '\\n') { line.append(c); continue; }
            handle(line.toString());
            line.setLength(0);
        }
    }
    private void handle(String l) {
        if (l.isEmpty()) {
            if (data != null) events.add(type + "|" + data);
            type = "message";
            data = null;
            return;
        }
        int colon = l.indexOf(':');
        if (colon == 0) return;
        String field = colon < 0 ? l : l.substring(0, colon), value = colon < 0 ? "" : l.substring(colon + 1);
        if (value.startsWith(" ")) value = value.substring(1);
        if (field.equals("data")) data = data == null ? value : data + "\\n" + value;
        else if (field.equals("event")) type = value;
    }
    java.util.List<String> events() { return events; }
}`],
  ['c', 'A tiny event loop', 'Write `class Loop` with `void execute(Runnable r)`, `void later(long millis, Runnable r)` and `long run()`: `run` works through everything on **one** (the calling) thread until nothing is left and returns the virtual time that has passed. Tasks run in the order in which they become due, with equal times in the order of registration; waiting costs only virtual time. A task can call `work(long millis)`, which moves the clock forward (it “blocks” the loop); tasks that were due in the meantime run late. `long now()`. Exceptions of a task do not stop the loop; `int failures()` counts them.', `class Loop {
    private final java.util.ArrayDeque<Runnable> q = new java.util.ArrayDeque<>();
    private long now;
    void execute(Runnable r) { q.add(r); }
    void later(long millis, Runnable r) { q.add(r); }
    void work(long millis) { now += millis; }
    long now() { return now; }
    int failures() { return 0; }
    long run() { while (!q.isEmpty()) q.poll().run(); return now; }
}`, `Loop l = new Loop();
List<String> log = new ArrayList<>();
for (int i = 1; i <= 1000; i++) { int id = i; l.execute(() -> l.later(200, () -> { if (id % 500 == 0) log.add(id + "@" + l.now()); })); }
checkEq(200L, l.run(), "1000 waiting requests need 200 ms together");
checkEq(List.of("500@200", "1000@200"), log, "all at the same time");
Loop b = new Loop();
int[] done = {0};
for (int i = 0; i < 10; i++) b.execute(() -> { b.work(200); done[0]++; });
checkEq(2000L, b.run(), "blocking: one after another");
checkEq(10, done[0], "all done");
Loop o = new Loop();
StringBuilder sb = new StringBuilder();
o.later(30, () -> sb.append("c").append(o.now()).append(' '));
o.later(10, () -> sb.append("a").append(o.now()).append(' '));
o.later(10, () -> sb.append("b").append(o.now()).append(' '));
o.execute(() -> sb.append("x").append(o.now()).append(' '));
o.run();
checkEq("x0 a10 b10 c30 ", sb.toString(), "by time, then by registration");
Loop late = new Loop();
StringBuilder s2 = new StringBuilder();
late.later(50, () -> s2.append("health@").append(late.now()));
late.execute(() -> late.work(500));
late.run();
checkEq("health@500", s2.toString(), "the blocked loop answers late");
Loop f = new Loop();
int[] after = {0};
f.execute(() -> { throw new IllegalStateException("x"); });
f.execute(() -> after[0]++);
f.run();
checkEq(1, after[0], "goes on after an exception");
checkEq(1, f.failures(), "counted");
Loop order = new Loop();
StringBuilder s3 = new StringBuilder();
order.execute(() -> { order.execute(() -> s3.append("3")); s3.append("1"); });
order.execute(() -> s3.append("2"));
checkEq(0L, order.run(), "no time passed");
checkEq("123", s3.toString(), "new tasks go to the back");`, `class Loop {
    private record Task(long at, long no, Runnable r) {}
    private final java.util.PriorityQueue<Task> tasks = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Task::at).thenComparingLong(Task::no));
    private long now, no;
    private int failures;
    void execute(Runnable r) { later(0, r); }
    void later(long millis, Runnable r) { tasks.add(new Task(now + millis, no++, r)); }
    void work(long millis) { now += millis; }
    long now() { return now; }
    int failures() { return failures; }
    long run() {
        long start = now;
        while (!tasks.isEmpty()) {
            Task t = tasks.poll();
            now = Math.max(now, t.at());
            try { t.r().run(); } catch (RuntimeException e) { failures++; }
        }
        return now - start;
    }
}`],
],
'r2dbc': [
  ['m', 'Why does JDBC not fit into a reactive chain?', ['It knows no transactions', 'Its methods return only when the database has answered', 'It is deprecated', 'It supports only one connection'], 1, 'The interface is blocking by design; no driver can change that.'],
  ['m', 'What does `connectionFactory.create()` return?', ['A Connection', 'A Future', 'A Publisher<Connection>', 'A pool'], 2, 'Everything that needs the network is a Publisher.'],
  ['m', 'How is a null value bound with `DatabaseClient`?', ['bindNull("note", String.class)', 'bind("note", null)', 'bind("note", "null")', 'It is not possible'], 0, 'The database needs the type.'],
  ['m', 'A query with `.one()` finds two rows. What happens?', ['The first is returned', 'Both are returned', 'Empty', 'An error signal'], 3, 'IncorrectResultSizeDataAccessException; first() takes the first.'],
  ['m', 'Which feature of JPA does Spring Data R2DBC offer?', ['Lazy loading', 'Mapping of rows to entities', 'Dirty checking', '@OneToMany'], 1, 'It is an object mapper without a persistence context.'],
  ['m', 'You change a field of a loaded entity and do nothing else. What is in the database?', ['The new value at commit', 'The new value at once', 'The old value', 'null'], 2, 'Without dirty checking you have to call save.'],
  ['m', 'How does `save` decide between INSERT and UPDATE without a version field?', ['An id that is null or 0 means new', 'By a SELECT', 'It always inserts', 'By the name of the method'], 0, 'A self-assigned id is therefore taken for an update.'],
  ['m', 'Entities with a self-assigned UUID: which way is **not** a solution?', ['R2dbcEntityTemplate.insert', 'Implementing Persistable', 'A @Version field', 'Calling save twice'], 3, 'Both calls would be updates without a hit.'],
  ['m', 'Where is the connection of a reactive transaction kept?', ['In a ThreadLocal', 'In the Reactor Context', 'In the pool', 'In the entity'], 1, 'So the thread may change.'],
  ['m', 'Inside a transaction an error is swallowed with `onErrorComplete()`. What happens?', ['Rollback', 'An exception', 'Commit of what has been done so far', 'The connection is closed'], 2, 'The transaction sees a normal end.'],
  ['m', 'What happens to a transaction when the subscriber cancels?', ['Rollback', 'Commit', 'It stays open', 'It is repeated'], 0, 'A cancel ends the transaction like an error does.'],
  ['m', '`audit.save(e).subscribe()` inside a transactional method, afterwards an error. What about the audit row?', ['It is rolled back', 'It is never written', 'It is written twice', 'It remains, in its own connection'], 3, 'The new subscription does not have the context.'],
  ['m', 'Does `Mono.zip(a, b)` run two queries in parallel inside a transaction?', ['Yes, always', 'No, there is only one connection', 'Only with PostgreSQL', 'Only for reads'], 1, 'Outside a transaction each gets its own connection.'],
  ['m', 'Pool with `max-size` 10 and 500 simultaneous requests. What happens?', ['500 connections are opened', '490 fail at once', '10 queries run, the others wait in the queue', 'The event loop blocks'], 2, 'No thread waits, but the response time grows.'],
  ['m', 'What is the default for the maximum waiting time in the R2DBC pool?', ['No limit', '1 s', '30 s', '45 s'], 0, 'So set max-acquire-time.'],
  ['m', 'Which operator groups the rows of a sorted join by order?', ['distinct', 'zipWith', 'reduce', 'bufferUntilChanged'], 3, 'Only consecutive rows belong together, so ORDER BY is needed.'],
  ['m', 'How do Flyway migrations run in a WebFlux project with R2DBC?', ['Not at all', 'Over a separate JDBC connection', 'Over R2DBC', 'Over WebClient'], 1, 'So the JDBC driver is needed as well.'],
  ['m', 'What is a correct purchase of the last item?', ['Read the stock, check, save', 'synchronized in the service', 'UPDATE … WHERE stock >= :n and check rowsUpdated', 'A SELECT before and one after'], 2, 'Check and change are one statement.'],
  ['m', 'A record entity gets its id from the database. Where do you find it?', ['In the object returned by save', 'In the object passed to save', 'In the context', 'Only with a second query'], 0, 'Records are immutable.'],
  ['m', 'What does R2DBC improve compared with JDBC?', ['The time of a query', 'The number of possible connections', 'The SQL dialect', 'No thread waits while the database is working'], 3, 'The query itself takes as long as before.'],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.core.DatabaseClient;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        DatabaseClient c = DatabaseClient.create(ConnectionFactories.get("r2dbc:h2:mem:///q1;DB_CLOSE_DELAY=-1"));
        c.sql("CREATE TABLE t(n INT)").then().block();
        Mono<Void> insert = c.sql("INSERT INTO t VALUES (1)").then();
        System.out.print(count(c) + " ");
        insert.block(); insert.block();
        System.out.println(count(c));
    }
    static Long count(DatabaseClient c) { return c.sql("SELECT COUNT(*) FROM t").map(r -> r.get(0, Long.class)).one().block(); }
}`, ['1 3', '0 2', '1 1', '0 1'], 1, 'The insert is a plan; each subscription executes it.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.core.DatabaseClient;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        DatabaseClient c = DatabaseClient.create(ConnectionFactories.get("r2dbc:h2:mem:///q2;DB_CLOSE_DELAY=-1"));
        c.sql("CREATE TABLE p(id INT, stock INT)").then().then(c.sql("INSERT INTO p VALUES (1, 3)").then()).block();
        for (int n : new int[] {2, 2, 1})
            System.out.print(c.sql("UPDATE p SET stock = stock - :n WHERE id = 1 AND stock >= :n").bind("n", n).fetch().rowsUpdated().block() + " ");
        System.out.println();
    }
}`, ['1 1 1', '3 1 0', '1 0 1', '1 0 0'], 2, 'After the first one item is left: not enough for two, enough for one.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.connection.R2dbcTransactionManager;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.transaction.reactive.TransactionalOperator;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        ConnectionFactory f = ConnectionFactories.get("r2dbc:h2:mem:///q3;DB_CLOSE_DELAY=-1");
        DatabaseClient c = DatabaseClient.create(f);
        TransactionalOperator tx = TransactionalOperator.create(new R2dbcTransactionManager(f));
        c.sql("CREATE TABLE t(n INT)").then().block();
        Mono<Void> work = c.sql("INSERT INTO t VALUES (1)").then().then(Mono.error(new IllegalStateException()));
        work.as(tx::transactional).onErrorComplete().block();
        System.out.print(count(c) + " ");
        work.onErrorComplete().as(tx::transactional).block();
        System.out.println(count(c));
    }
    static Long count(DatabaseClient c) { return c.sql("SELECT COUNT(*) FROM t").map(r -> r.get(0, Long.class)).one().block(); }
}`, ['0 1', '0 0', '1 2', '1 1'], 0, 'Outside: rollback first. Inside: the transaction sees no error and commits.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    record Row(int order, String item) {}
    public static void main(String[] args) {
        Flux<Row> rows = Flux.just(new Row(1, "a"), new Row(2, "b"), new Row(1, "c"));
        System.out.print(rows.bufferUntilChanged(Row::order).count().block() + " ");
        System.out.println(rows.sort(java.util.Comparator.comparing(Row::order)).bufferUntilChanged(Row::order).count().block());
    }
}`, ['2 2', '3 3', '1 2', '3 2'], 3, 'Without sorting order 1 is torn into two parts.', {lib: 'Reactor 3.9'}],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.core.DatabaseClient;
public class Main {
    public static void main(String[] args) {
        DatabaseClient c = DatabaseClient.create(ConnectionFactories.get("r2dbc:h2:mem:///q5"));
        try { c.sql("SELECT :a").bind("a", null); System.out.println("bound"); }
        catch (IllegalArgumentException e) { System.out.println("refused"); }
    }
}`, ['bound', 'refused', '(nothing)', 'null'], 1, 'bind refuses null immediately, while the chain is being built.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.core.DatabaseClient;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        DatabaseClient c = DatabaseClient.create(ConnectionFactories.get("r2dbc:h2:mem:///q6"));
        var q = c.sql("SELECT x FROM SYSTEM_RANGE(1, 3)").map(r -> r.get(0, Long.class));
        System.out.print(q.first().block() + " " + q.all().collectList().block() + " ");
        System.out.println(q.one().map(Object::toString).onErrorResume(e -> Mono.just("error")).block());
    }
}`, ['1 [1, 2, 3] 1', '1 [1] error', '1 [1, 2, 3] error', '[1] [1, 2, 3] null'], 2, 'one() insists on at most one row.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import org.springframework.data.annotation.Id;
import org.springframework.data.r2dbc.core.R2dbcEntityTemplate;
import io.r2dbc.spi.*;
public class Main {
    record P(@Id Integer id, String name) {}
    public static void main(String[] args) {
        var t = new R2dbcEntityTemplate(ConnectionFactories.get("r2dbc:h2:mem:///q7;DB_CLOSE_DELAY=-1"));
        t.getDatabaseClient().sql("CREATE TABLE p(id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, name VARCHAR(9))").then().block();
        P a = new P(null, "cup"), b = t.insert(a).block();
        System.out.println(a.id() + " " + b.id() + " " + (a == b));
    }
}`, ['null 1 false', '1 1 true', 'null null true', '1 1 false'], 0, 'The record is immutable; the id is in the returned object.', {lib: 'Spring Data R2DBC 4.2'}],
  ['o', `int connections = 10, millis = 20;
int perSecond = connections * 1000 / millis;
int waiting = 2000 - perSecond;
System.out.println(perSecond + " " + waiting);`, ['2000 0', '50 1950', '10 1990', '500 1500'], 3, 'Ten connections with 20 ms each manage 500 queries per second, reactive or not; the rest piles up.'],
  ['o', `import io.r2dbc.spi.*;
import org.springframework.r2dbc.connection.R2dbcTransactionManager;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.transaction.reactive.TransactionalOperator;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        ConnectionFactory f = ConnectionFactories.get("r2dbc:h2:mem:///q9;DB_CLOSE_DELAY=-1");
        DatabaseClient c = DatabaseClient.create(f);
        TransactionalOperator tx = TransactionalOperator.create(new R2dbcTransactionManager(f));
        c.sql("CREATE TABLE t(n INT)").then().block();
        String r = tx.execute(status -> { status.setRollbackOnly(); return c.sql("INSERT INTO t VALUES (1)").fetch().rowsUpdated(); }).next().map(n -> "rows " + n).block();
        System.out.println(r + ", left " + c.sql("SELECT COUNT(*) FROM t").map(x -> x.get(0, Long.class)).one().block());
    }
}`, ['rows 1, left 1', 'rows 1, left 0', 'rows 0, left 0', 'null, left 0'], 1, 'The statement works, but the transaction is rolled back at the end: useful for tests.', {lib: 'Spring R2DBC 7.1'}],
  ['o', `import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        Mono<String> open = Mono.fromCallable(() -> { sb.append("open "); return "c"; });
        Flux<Integer> f = Flux.usingWhen(open, c -> Flux.range(1, 9), c -> Mono.fromRunnable(() -> sb.append("commit ")), (c, e) -> Mono.fromRunnable(() -> sb.append("rollback ")), c -> Mono.fromRunnable(() -> sb.append("cancel ")));
        f.take(2).blockLast();
        f.map(i -> 6 / (i - 3)).onErrorComplete().blockLast();
        f.blockLast();
        System.out.println(sb.toString().trim());
    }
}`, ['open commit open rollback open commit', 'open cancel open rollback open commit', 'open cancel open cancel open commit', 'open cancel commit rollback commit'], 2, 'take cancels. An exception in the map below also reaches the source as cancel, not as an error.', {lib: 'Reactor 3.9'}],
  ['o', `Map<Integer, List<String>> items = new TreeMap<>();
String[][] rows = {{"2", "lamp"}, {"1", "cup"}, {"1", "spoon"}};
for (String[] r : rows) items.computeIfAbsent(Integer.valueOf(r[0]), k -> new ArrayList<>()).add(r[1]);
for (int id : new int[] {1, 2, 3}) System.out.print(id + items.getOrDefault(id, List.of()).toString() + " ");
System.out.println();`, ['1[cup, spoon] 2[lamp] 3[]', '1[cup] 2[lamp] 3[]', '2[lamp] 1[cup, spoon]', '1[cup, spoon] 2[lamp] 3null'], 0, 'This is what collectMultimap does after a query with IN; an order without items needs a default.'],
  ['o', `import io.r2dbc.spi.*;
public class Main {
    public static void main(String[] args) {
        ConnectionFactoryOptions o = ConnectionFactoryOptions.parse("r2dbc:pool:postgresql://ana@db:5433/shop?maxSize=5");
        System.out.println(o.getValue(ConnectionFactoryOptions.DRIVER) + " " + o.getValue(ConnectionFactoryOptions.PROTOCOL) + " " + o.getValue(ConnectionFactoryOptions.PORT) + " " + o.getValue(ConnectionFactoryOptions.DATABASE) + " " + o.getValue(Option.valueOf("maxSize")));
    }
}`, ['postgresql pool 5433 shop 5', 'pool postgresql 5432 shop 5', 'r2dbc pool 5433 shop null', 'pool postgresql 5433 shop 5'], 3, 'With “pool” as driver the real driver follows as the protocol; options stand behind the question mark.', {lib: 'Spring R2DBC 7.1'}],
  ['t', 'Why is there R2DBC when JDBC exists, and could one not simply wrap JDBC?', 'JDBC methods return the result itself, so the thread has to wait for the network. In a reactive application with a few event loop threads this would stop all other connections. JDBC can be wrapped with fromCallable and boundedElastic, but then a thread waits again for each query; it is only moved, and rows are not delivered on demand.\nR2DBC defines an interface of its own in which connecting, executing and reading rows return publishers. Drivers implement the protocol of the database without blocking, and demand from the subscriber controls how many rows are fetched. The price is a smaller ecosystem: no JPA, fewer tools, and migration tools still need JDBC.'],
  ['t', 'How do transactions work with R2DBC in Spring?', 'The R2dbcTransactionManager takes a connection, starts the transaction and puts the connection into the Reactor Context. All DatabaseClient calls and repositories in the same chain find it there, no matter which thread they run on. @Transactional works for methods returning Mono or Flux; in code TransactionalOperator is used. The commit happens when the chain completes, a rollback with an error or cancel.\nImportant: everything must be in one chain. An own subscribe has a new context and therefore its own connection. An error that is swallowed inside leads to a commit. There is only one connection, so parallel queries within the transaction are not possible. Remote calls should stay outside, because they hold the connection.'],
  ['t', 'What does Spring Data R2DBC lack compared with JPA, and how do you deal with it?', 'There is no persistence context: no first-level cache, no identity of objects, no dirty checking. Changes are only written with save. Relationships and lazy loading do not exist, neither does cascading or a query language of its own like JPQL.\nIn practice I model aggregates in a small way and load relationships explicitly: two queries with IN and collectMultimap, or a sorted join with bufferUntilChanged. For complicated queries I use DatabaseClient with a mapping function. Optimistic locking with @Version exists. The advantage is that every SQL statement is visible in the code; there is no surprising n+1 through lazy loading, though you can still build one yourself with flatMap.'],
  ['t', '`save()` with a self-assigned id returns normally, but the row is not in the table. Explain and solve it.', 'Spring Data must decide whether an entity is new. Without other information it looks at the id: null, or 0 with primitive types, means new, so INSERT; otherwise UPDATE. If the application assigns the id itself, such as a UUID or a country code, the object is taken for an existing one. The update hits no row. Older versions reported this as an error; version 4.2 only checks the number of rows for entities with a version, so the loss goes unnoticed.\nSolutions: call R2dbcEntityTemplate.insert explicitly; implement Persistable and return true from isNew for new objects; or add a @Version field, since then a missing version means new. Alternatively let the database create the id. An upsert, INSERT … ON CONFLICT, needs its own SQL with DatabaseClient. A test that reads the row again would have found the mistake.'],
  ['t', 'How do you size and monitor the connection pool of a reactive application?', 'The pool size is determined by the database, not by the number of requests: often ten to twenty connections per instance, and the sum of all instances must be below the limit of the server. With ten connections and 20 ms per query, 500 queries per second are possible. More requests wait in the queue of the pool, without occupying a thread, but with growing latency.\nTherefore I set max-acquire-time, so that requests fail quickly under overload, and limit the queue. I watch acquired, idle and pending connections as metrics through Micrometer. Many pending connections with few running queries point to long transactions, remote calls inside a transaction, or a leak through connections that were opened by hand and not closed on cancel.'],
  ['t', 'How do you load orders together with their items without the n+1 problem?', 'The bad way is flatMap over the orders with one query per order; it is quick to write and creates n queries that share the pool. For a page I load the orders first, collect their ids, and load all items with WHERE order_id IN (:ids). collectMultimap creates a map from order id to items, and I put both together; orders without items get an empty list.\nFor large amounts I use one join, sorted by order id, and bufferUntilChanged(orderId), which forms a list from consecutive rows with the same id. Only one order is in memory, so millions of rows can be streamed. The sorting is indispensable, otherwise orders are torn apart. Some databases can also deliver the items as a JSON array.'],
  ['t', 'How do you prevent lost updates with R2DBC?', 'The simplest is a conditional statement: UPDATE product SET stock = stock - :n WHERE id = :id AND stock >= :n. The database checks and changes in one step, and rowsUpdated tells me whether it worked. This fits counters and state changes, with the expected state in the WHERE clause.\nWith entities I use @Version. save adds the version to the WHERE clause and increases it; if another transaction was faster, no row is hit and an OptimisticLockingFailureException comes. Then the whole operation has to be repeated, including reading, so Mono.defer around it and retryWhen with a filter for this exception. For very frequent conflicts a SELECT … FOR UPDATE in a transaction is possible, which however holds the connection and the lock.'],
  ['t', 'How do you test R2DBC code?', 'With a real database, because dialects and drivers differ: Testcontainers with PostgreSQL and @ServiceConnection, and @DataR2dbcTest to start only this layer. H2 in memory is good for quick tests of simple statements, but does not know specialities such as ON CONFLICT in the same form. The schema comes from the same Flyway migrations as in production, over JDBC.\nThe usual @Transactional on test methods with automatic rollback does not work, since a test method that returns void has no reactive chain. I use a TransactionalOperator that calls setRollbackOnly, or empty the tables before each test. Results are checked with StepVerifier or block. For errors and cancellation I test explicitly that the connection returns to the pool.'],
  ['t', 'When would you choose R2DBC, and when JDBC or JPA?', 'R2DBC if the application is reactive from the controller to the database anyway, if large results are to be streamed with backpressure, if many clients keep connections open, or if functions such as LISTEN/NOTIFY as a stream are useful. The team must know Reactor.\nFor normal business applications I choose Spring MVC with JPA or JDBC, today with virtual threads. The number of queries per second is limited by the connections of the database in both cases, so R2DBC brings no advantage there. JPA offers relationships, caching, and many tools, and the stack traces are readable. A mixture within one service, WebFlux with JPA, is the worst variant, as it combines the disadvantages of both.'],
  ['t', 'What happens in the database when a client cancels a streaming request?', 'If the client closes the connection, Netty notices it and sends a cancel up the chain. It passes the operators and reaches the DatabaseClient, which had obtained the connection with usingWhen. The result stream is cancelled, the driver discards the remaining rows or closes the cursor, a running transaction is rolled back, and the connection is returned to the pool.\nThis works because cancellation is part of the protocol and passes through the whole chain. It is interrupted by an own subscribe in between or by a wrapped blocking call. With connections opened by hand one has to take care of cancel oneself; doOnTerminate is not sufficient, since it does not run on cancel. In a classic servlet application the query would mostly run to the end.'],
  ['c', 'Named parameters', 'What `DatabaseClient` does for PostgreSQL: write `class Named` with `static Object[] expand(String sql, java.util.Map<String, Object> p)`: returns `{String sql, java.util.List<Object> values}`. Each `:name` (letters, digits, `_`) becomes `$1`, `$2`, …; the same name used again gets the **same** number. A `Collection` becomes `$1, $2, …` (one per element). `::` (a cast) and text in `\'…\'` stay unchanged. A missing or null value and an empty collection → `IllegalArgumentException`.', `class Named {
    static Object[] expand(String sql, java.util.Map<String, Object> p) {
        java.util.List<Object> values = new java.util.ArrayList<>();
        for (var e : p.entrySet()) { values.add(e.getValue()); sql = sql.replace(":" + e.getKey(), "$" + values.size()); }
        return new Object[] {sql, values};
    }
}`, `Object[] r = Named.expand("SELECT * FROM p WHERE id = :id AND name = :name", Map.of("name", "cup", "id", 7));
checkEq("SELECT * FROM p WHERE id = $1 AND name = $2", r[0], "numbered in the order of the text");
checkEq(List.of(7, "cup"), r[1], "values in the same order");
r = Named.expand("UPDATE p SET s = s - :n WHERE id = :id AND s >= :n", Map.of("n", 2, "id", 1));
checkEq("UPDATE p SET s = s - $1 WHERE id = $2 AND s >= $1", r[0], "same name, same number");
checkEq(List.of(2, 1), r[1], "each value once");
r = Named.expand("WHERE id IN (:ids) AND x = :x", Map.of("ids", List.of(4, 5, 6), "x", true));
checkEq("WHERE id IN ($1, $2, $3) AND x = $4", r[0], "list");
checkEq(List.of(4, 5, 6, true), r[1], "values of the list");
r = Named.expand("SELECT ':id', a::text FROM t WHERE b = :id", Map.of("id", 1));
checkEq("SELECT ':id', a::text FROM t WHERE b = $1", r[0], "text and cast unchanged");
r = Named.expand("a = :id AND b = :id2", Map.of("id", 1, "id2", 2));
checkEq("a = $1 AND b = $2", r[0], "one name is the beginning of another");
r = Named.expand("SELECT 'it''s :x' WHERE y=:y", Map.of("y", 3));
checkEq("SELECT 'it''s :x' WHERE y=$1", r[0], "doubled quote");
checkEq("SELECT 1", Named.expand("SELECT 1", Map.of())[0], "no parameters");
r = Named.expand("x = :a", Map.of("a", "$1 :b"));
checkEq("x = $1", r[0], "values are never put into the SQL");
for (Map<String, Object> bad : List.of(Map.<String, Object>of(), Map.<String, Object>of("a", List.of())))
    try { Named.expand("x = :a", bad); check(false, "must be refused " + bad); } catch (IllegalArgumentException e) { check(true, "refused"); }`, `class Named {
    static Object[] expand(String sql, java.util.Map<String, Object> p) {
        StringBuilder out = new StringBuilder();
        java.util.List<Object> values = new java.util.ArrayList<>();
        java.util.Map<String, String> known = new java.util.HashMap<>();
        boolean text = false;
        for (int i = 0; i < sql.length(); i++) {
            char c = sql.charAt(i);
            if (c == '\\'') text = !text;
            if (text || c != ':') { out.append(c); continue; }
            if (i + 1 < sql.length() && sql.charAt(i + 1) == ':') { out.append("::"); i++; continue; }
            int end = i + 1;
            while (end < sql.length() && (Character.isLetterOrDigit(sql.charAt(end)) || sql.charAt(end) == '_')) end++;
            if (end == i + 1) { out.append(c); continue; }
            String name = sql.substring(i + 1, end);
            if (!known.containsKey(name)) {
                Object v = p.get(name);
                java.util.Collection<?> all = v instanceof java.util.Collection<?> l ? l : v == null ? java.util.List.of() : java.util.List.of(v);
                if (all.isEmpty()) throw new IllegalArgumentException("no value for " + name);
                java.util.StringJoiner s = new java.util.StringJoiner(", ");
                for (Object o : all) { values.add(o); s.add("$" + values.size()); }
                known.put(name, s.toString());
            }
            out.append(known.get(name));
            i = end - 1;
        }
        return new Object[] {out.toString(), values};
    }
}`],
  ['c', 'A pool that does not block', 'Write `class Pool` with constructor `Pool(int max, int maxWaiting)`, `java.util.concurrent.CompletableFuture<Integer> acquire()` (connection numbers `1..max`, created only when needed; a free one is reused, the one returned last first), `void release(int c)` and `boolean cancel(java.util.concurrent.CompletableFuture<Integer> f)`. If nothing is free, the future waits, first come first served; if `maxWaiting` are already waiting, it fails with `IllegalStateException`. `cancel` removes a waiting one (`true`), otherwise `false`. `release` of a connection that is not in use → `IllegalArgumentException`.', `class Pool {
    private final int max;
    private int created;
    Pool(int max, int maxWaiting) { this.max = max; }
    java.util.concurrent.CompletableFuture<Integer> acquire() {
        return java.util.concurrent.CompletableFuture.completedFuture(++created);
    }
    void release(int c) { }
    boolean cancel(java.util.concurrent.CompletableFuture<Integer> f) { return f.cancel(true); }
}`, `Pool p = new Pool(2, 2);
checkEq(1, p.acquire().join(), "first");
p.release(1);
checkEq(1, p.acquire().join(), "reused");
checkEq(2, p.acquire().join(), "second created");
var w1 = p.acquire(); var w2 = p.acquire();
check(!w1.isDone() && !w2.isDone(), "both wait");
var w3 = p.acquire();
check(w3.isCompletedExceptionally(), "queue full");
try { w3.join(); } catch (java.util.concurrent.CompletionException e) { check(e.getCause() instanceof IllegalStateException, "IllegalStateException"); }
p.release(2);
checkEq(2, w1.getNow(-1), "handed over directly");
check(!w2.isDone(), "the second goes on waiting");
check(p.cancel(w2), "cancelled");
check(!p.cancel(w1), "has a connection already");
check(!p.cancel(w2), "only once");
p.release(1);
checkEq(1, p.acquire().join(), "not lost to the cancelled one");
p.release(1); p.release(2);
checkEq(2, p.acquire().join(), "the one returned last");
for (int bad : new int[] {1, 3, 0}) try { p.release(bad); check(false, "release " + bad); } catch (IllegalArgumentException e) { check(true, "not in use"); }
Pool q = new Pool(1, 1000);
int[] running = {0}, peak = {0}, done = {0};
Runnable[] job = new Runnable[1];
for (int i = 0; i < 500; i++) q.acquire().thenAccept(c -> { peak[0] = Math.max(peak[0], ++running[0]); done[0]++; running[0]--; });
for (int i = 0; i < 499; i++) q.release(1);
checkEq(500, done[0], "all served");
checkEq(1, peak[0], "never two at once");
Pool none = new Pool(1, 0);
none.acquire();
check(none.acquire().isCompletedExceptionally(), "no queue");`, `class Pool {
    private final int max, maxWaiting;
    private int created;
    private final java.util.ArrayDeque<Integer> free = new java.util.ArrayDeque<>();
    private final java.util.Set<Integer> used = new java.util.HashSet<>();
    private final java.util.ArrayDeque<java.util.concurrent.CompletableFuture<Integer>> waiting = new java.util.ArrayDeque<>();
    Pool(int max, int maxWaiting) { this.max = max; this.maxWaiting = maxWaiting; }
    java.util.concurrent.CompletableFuture<Integer> acquire() {
        var f = new java.util.concurrent.CompletableFuture<Integer>();
        synchronized (this) {
            Integer c = free.pollFirst();
            if (c == null && created < max) c = ++created;
            if (c == null) {
                if (waiting.size() >= maxWaiting) f.completeExceptionally(new IllegalStateException("too many waiting"));
                else waiting.addLast(f);
                return f;
            }
            used.add(c);
            f.complete(c);
        }
        return f;
    }
    void release(int c) {
        java.util.concurrent.CompletableFuture<Integer> next;
        synchronized (this) {
            if (!used.contains(c)) throw new IllegalArgumentException("not in use: " + c);
            next = waiting.pollFirst();
            if (next == null) { used.remove(c); free.addFirst(c); return; }
        }
        next.complete(c);
    }
    synchronized boolean cancel(java.util.concurrent.CompletableFuture<Integer> f) { return waiting.remove(f); }
}`],
  ['c', 'From rows to orders', 'Write `class Rows` with `static <R, K, T> java.util.Iterator<T> group(java.util.Iterator<R> rows, java.util.function.Function<R, K> key, java.util.function.Function<java.util.List<R>, T> make)`: like `bufferUntilChanged(key).map(make)`: consecutive rows with an equal key (`Objects.equals`) form a group. **Lazy**: never read more than one row beyond the current group, and read nothing before the first `hasNext`/`next`. `next()` at the end → `NoSuchElementException`. `make` is called once per group, with a list of its own.', `class Rows {
    static <R, K, T> java.util.Iterator<T> group(java.util.Iterator<R> rows, java.util.function.Function<R, K> key, java.util.function.Function<java.util.List<R>, T> make) {
        java.util.Map<K, java.util.List<R>> all = new java.util.LinkedHashMap<>();
        rows.forEachRemaining(r -> all.computeIfAbsent(key.apply(r), k -> new java.util.ArrayList<>()).add(r));
        return all.values().stream().map(make).iterator();
    }
}`, `java.util.function.Function<String, Character> first = s -> s.charAt(0);
java.util.function.Function<List<String>, String> join = l -> String.join("+", l);
java.util.function.Function<Iterator<String>, List<String>> all = it -> { List<String> o = new ArrayList<>(); while (it.hasNext()) o.add(it.next()); return o; };
checkEq(List.of("a1+a2", "b1", "c1+c2"), all.apply(Rows.group(List.of("a1", "a2", "b1", "c1", "c2").iterator(), first, join)), "sorted");
checkEq(List.of("a1", "b1", "a2"), all.apply(Rows.group(List.of("a1", "b1", "a2").iterator(), first, join)), "only consecutive rows");
checkEq(List.of(), all.apply(Rows.group(List.<String>of().iterator(), first, join)), "empty");
int[] read = {0};
Iterator<Integer> endless = new Iterator<>() { public boolean hasNext() { return true; } public Integer next() { return read[0]++; } };
Iterator<Integer> sums = Rows.group(endless, i -> i / 3, l -> l.stream().mapToInt(i -> i).sum());
checkEq(0, read[0], "nothing read yet");
checkEq(3, sums.next(), "0 + 1 + 2");
checkEq(4, read[0], "only one row further");
check(sums.hasNext() && sums.hasNext(), "hasNext changes nothing");
checkEq(12, sums.next(), "3 + 4 + 5");
checkEq(7, read[0], "again only one further");
Iterator<Integer> nul = Rows.group(Arrays.asList("x", "x", "y").iterator(), s -> s.equals("x") ? null : s, List::size);
checkEq(2, nul.next(), "null as a key");
checkEq(1, nul.next(), "last group");
check(!nul.hasNext(), "end");
try { nul.next(); check(false, "end"); } catch (NoSuchElementException e) { check(true, "end"); }
Iterator<List<String>> lists = Rows.group(List.of("a1", "b1").iterator(), first, l -> l);
List<String> one = lists.next(); lists.next();
checkEq(List.of("a1"), one, "each group has its own list");`, `class Rows {
    static <R, K, T> java.util.Iterator<T> group(java.util.Iterator<R> rows, java.util.function.Function<R, K> key, java.util.function.Function<java.util.List<R>, T> make) {
        return new java.util.Iterator<>() {
            private R ahead;
            private boolean has;
            public boolean hasNext() { return has || rows.hasNext(); }
            public T next() {
                if (!hasNext()) throw new java.util.NoSuchElementException();
                if (!has) ahead = rows.next();
                has = false;
                java.util.List<R> group = new java.util.ArrayList<>();
                group.add(ahead);
                K k = key.apply(ahead);
                while (rows.hasNext()) {
                    ahead = rows.next();
                    if (!java.util.Objects.equals(k, key.apply(ahead))) { has = true; break; }
                    group.add(ahead);
                }
                return make.apply(group);
            }
        };
    }
}`],
],
'reactive-vs-virtual-threads': [
  ['m', 'Which problem do WebFlux and virtual threads both solve?', ['Slow calculations', 'Many requests that wait at the same time', 'Slow databases', 'Large JAR files'], 1, 'Waiting should not occupy an operating system thread.'],
  ['m', 'What does Little’s law say?', ['Threads = cores × 2', 'Latency = 1 / rate', 'Open requests = arrival rate × time in the system', 'Rate = memory / threads'], 2, 'L = λ × W, for example 1 000 per second × 0.5 s = 500 open requests.'],
  ['m', '200 platform threads, each request takes 1 s. How many requests per second at most?', ['200', '1 000', '2 000', '20'], 0, 'Threads divided by duration.'],
  ['m', 'Each request needs 4 ms of CPU time on 8 cores. What is the upper limit?', ['200 per second', '8 000 per second', 'No limit with virtual threads', '2 000 per second'], 3, '8 × 1 000 / 4; no thread model changes this.'],
  ['m', 'Who gives the thread back while waiting, in a virtual thread?', ['Your code through flatMap', 'The JVM, which unmounts it from the carrier', 'The database driver', 'The operating system scheduler alone'], 1, 'In the event loop your code does it by returning a Mono.'],
  ['m', 'How do you switch on virtual threads in Spring Boot?', ['@EnableVirtualThreads', 'server.tomcat.virtual=on', 'spring.threads.virtual.enabled=true', 'With an own Tomcat'], 2, 'It needs Java 21 or newer; Tomcat then takes a virtual thread per request.'],
  ['m', 'How should the number of calls to a weak backend be limited with virtual threads?', ['With a Semaphore or a connection pool', 'With a pool of 20 virtual threads', 'With Thread.yield', 'Not at all'], 0, 'Threads are not the scarce resource, the backend is.'],
  ['m', 'What has changed about `synchronized` and virtual threads since JDK 24?', ['It is forbidden', 'It has become faster than locks', 'Nothing', 'Waiting inside it no longer holds the carrier'], 3, 'JEP 491 removed this kind of pinning.'],
  ['m', 'Why does a `ThreadLocal` cache fail with virtual threads?', ['ThreadLocal is not supported', 'Each task has a new thread, so nothing is reused', 'It is shared by all', 'It is only readable'], 1, 'With 10 000 threads there are 10 000 copies.'],
  ['m', 'What does reactive offer that virtual threads do not have built in?', ['Exceptions', 'Loops', 'Backpressure and operators for streams', 'Access to databases'], 2, 'With threads you build it with blocking queues.'],
  ['m', 'What is a good default for a new CRUD service with JPA on JDK 25?', ['Spring MVC with virtual threads', 'WebFlux with JPA', 'WebFlux with R2DBC in any case', 'A gateway'], 0, 'Simple code, all libraries, many waiting requests.'],
  ['m', 'Which mixture is the worst?', ['MVC with WebClient', 'MVC with Flux as server-sent events', 'MVC with RestClient', 'WebFlux with JPA'], 3, 'Blocking and thread-bound on the event loop.'],
  ['m', 'What does “function colouring” mean here?', ['Syntax highlighting', 'Methods that call a Mono have to return a Mono themselves', 'Marking of tests', 'Colours in thread dumps'], 1, 'The reactive style spreads through all layers.'],
  ['m', 'A task calculates for 1 s on a virtual thread. What happens?', ['The JVM interrupts it after 10 ms', 'It is moved to the heap', 'It occupies its carrier for the whole time', 'It is distributed over the cores'], 2, 'There is no time slicing for virtual threads.'],
  ['m', 'Why must a load test use a fixed arrival rate?', ['Otherwise the load generator slows down together with the server and hides the problem', 'It is cheaper', 'Because of HTTP/2', 'So that the average is right'], 0, 'With a closed model each user waits for the answer before the next request.'],
  ['m', 'Which tool shows virtual threads in a dump?', ['jstack', 'jmap', 'Task manager', 'jcmd Thread.dump_to_file'], 3, 'In text or JSON format.'],
  ['m', 'May a Spring MVC controller return a `Flux<ServerSentEvent<T>>`?', ['No, only in WebFlux', 'Yes, through asynchronous servlets', 'Only with R2DBC', 'Only without Tomcat'], 1, 'MVC adapts reactive return types.'],
  ['m', 'What is the first step when moving from platform to virtual threads?', ['Removing all pools', 'Rewriting the services', 'Finding out which backends were protected by the size of the thread pool', 'Deleting all ThreadLocals'], 2, 'Afterwards each one gets its own limit.'],
  ['m', 'What helps to keep the change between MVC and WebFlux possible?', ['Business logic without Mono and Flux in its signatures', 'As many operators as possible', 'Everything static', 'Both frameworks in one application'], 0, 'Reactive types stay at the edges.'],
  ['m', 'What does `StructuredTaskScope` give that plain futures do not?', ['More threads', 'Backpressure', 'Faster calculation', 'Cancelling the other subtasks when one fails'], 3, 'Lifetime of the subtasks is bound to a block of code.'],
  ['o', `int rate = 2000, cpu = 2, wait = 100, threads = 200;
System.out.println(rate * (cpu + wait) / 1000 + " " + threads * 1000 / (cpu + wait));`, ['200 2000', '204 1960', '204 2000', '2040 196'], 1, '204 requests are open, but 200 threads manage only 1 960 per second: the queue grows.'],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] args) throws Exception {
        AtomicInteger created = new AtomicInteger();
        ThreadLocal<Integer> t = ThreadLocal.withInitial(created::incrementAndGet);
        try (var e = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 50; i++) e.submit(t::get); }
        System.out.print(created.getAndSet(0) + " ");
        try (var e = Executors.newSingleThreadExecutor()) { for (int i = 0; i < 50; i++) e.submit(t::get); }
        System.out.println(created.get());
    }
}`, ['1 1', '50 50', '50 1', '1 50'], 2, 'A new thread for each task means a new value for each task.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        Thread v = Thread.startVirtualThread(() -> { });
        v.join();
        System.out.print(v.isVirtual() + " " + v.isDaemon() + " [" + v.getName() + "] ");
        try { Thread.ofVirtual().unstarted(() -> { }).setDaemon(false); System.out.println("ok"); } catch (IllegalArgumentException e) { System.out.println("refused"); }
    }
}`, ['true true [] refused', 'true false [] ok', 'true true [Thread-0] ok', 'true false [virtual-1] refused'], 0, 'Virtual threads are always daemon threads and have no name by default.'],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] args) throws Exception {
        Semaphore s = new Semaphore(3);
        AtomicInteger now = new AtomicInteger(), peak = new AtomicInteger(), done = new AtomicInteger();
        try (var e = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 30; i++) e.submit(() -> {
                s.acquire();
                try { peak.accumulateAndGet(now.incrementAndGet(), Math::max); Thread.sleep(20); now.decrementAndGet(); return done.incrementAndGet(); }
                finally { s.release(); }
            });
        }
        System.out.println(peak + " " + done);
    }
}`, ['30 30', '3 3', '30 3', '3 30'], 3, 'Never more than three at once, but all are done; close() waits for them.'],
  ['o', `import reactor.core.publisher.*;
public class Main {
    static String blocking(int id) { if (id == 0) return null; return "p" + id; }
    static Mono<String> reactive(int id) { return id == 0 ? Mono.empty() : Mono.just("p" + id); }
    public static void main(String[] args) {
        String a = blocking(0);
        System.out.print((a == null ? "none" : a.toUpperCase()) + " ");
        System.out.println(reactive(0).map(String::toUpperCase).block() + " " + reactive(0).map(String::toUpperCase).defaultIfEmpty("none").block());
    }
}`, ['none none none', 'none null none', 'null null none', 'none NONE none'], 1, 'With an empty Mono map is skipped; block gives null.', {lib: 'Reactor 3.9'}],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        StringBuffer log = new StringBuffer();
        try (var e = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> a = e.submit(() -> { Thread.sleep(20); throw new IllegalStateException("a"); });
            Future<String> b = e.submit(() -> { Thread.sleep(200); log.append("b done "); return "b"; });
            try { a.get(); b.get(); } catch (ExecutionException x) { log.append("failed "); }
        }
        System.out.println(log + "end");
    }
}`, ['failed end', 'b done failed end', 'failed b done end', 'end'], 2, 'Nobody cancels b; close() waits until it has finished.'],
  ['o', `import java.time.Duration;
import java.util.concurrent.*;
import reactor.core.publisher.*;
public class Main {
    public static void main(String[] args) throws Exception {
        StringBuffer log = new StringBuffer();
        Mono<String> a = Mono.delay(Duration.ofMillis(20)).then(Mono.error(new IllegalStateException("a")));
        Mono<String> b = Mono.delay(Duration.ofMillis(200)).thenReturn("b").doOnSuccess(x -> log.append("b done ")).doOnCancel(() -> log.append("b cancelled "));
        Mono.zip(a, b).onErrorResume(e -> { log.append("failed "); return Mono.empty(); }).block();
        Thread.sleep(300);
        System.out.println(log + "end");
    }
}`, ['b cancelled failed end', 'failed b done end', 'failed end', 'b done failed end'], 0, 'zip cancels the other source before it passes on the error.', {lib: 'Reactor 3.9'}],
  ['o', `int connections = 10, queryMs = 50, requests = 10_000, timeoutMs = 30_000;
int served = connections * timeoutMs / queryMs;
System.out.println(Math.min(served, requests) + " " + Math.max(0, requests - served));`, ['10000 0', '600 9400', '200 9800', '6000 4000'], 3, 'In 30 s ten connections manage 6 000 queries; the others run into the timeout of the pool.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var q = new ArrayBlockingQueue<Integer>(2);
        System.out.print(q.offer(1) + " " + q.offer(2) + " " + q.offer(3) + " ");
        Thread t = Thread.startVirtualThread(() -> { try { q.put(4); } catch (InterruptedException e) { } });
        System.out.print(q.take() + " ");
        t.join();
        System.out.println(q);
    }
}`, ['true true true 1 [2, 3, 4]', 'true true false 1 [2, 4]', 'true true false 1 [2]', 'true false false 1 [4]'], 1, 'offer refuses when full, put waits: this is backpressure with threads.'],
  ['o', `import reactor.core.publisher.*;
import reactor.core.scheduler.*;
public class Main {
    static String call(Scheduler s) { return Mono.fromCallable(() -> Mono.just("ok").hide().block()).subscribeOn(s).onErrorResume(e -> Mono.just("refused")).block(); }
    public static void main(String[] args) throws Exception {
        System.out.print(call(Schedulers.parallel()) + " " + call(Schedulers.boundedElastic()) + " ");
        Thread t = Thread.startVirtualThread(() -> System.out.println(Mono.just("ok").hide().block()));
        t.join();
    }
}`, ['ok ok ok', 'refused refused ok', 'refused ok ok', 'refused ok refused'], 2, 'Only threads that are marked as non-blocking refuse block().', {lib: 'Reactor 3.9'}],
  ['o', `double cores = 8, cpuMs = 5;
for (int waitMs : new int[] {0, 95, 995}) {
    double pool = 200 * 1000 / (cpuMs + waitMs), limit = cores * 1000 / cpuMs;
    System.out.print((int) Math.min(pool, limit) + (pool < limit ? "t " : "c "));
}
System.out.println();`, ['1600c 1600c 200t', '40000t 2000t 200t', '1600c 2000t 200t', '1600c 1600c 1600c'], 0, 'Without waiting and with 95 ms the cores limit (c), with 995 ms the 200 threads (t). Only there do virtual threads help.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var e = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> f = e.submit(() -> { try { Thread.sleep(60_000); return "late"; } catch (InterruptedException x) { System.out.print("interrupted "); throw x; } });
            try { f.get(50, TimeUnit.MILLISECONDS); } catch (TimeoutException x) { System.out.print("timeout "); f.cancel(true); }
        }
        System.out.println("end");
    }
}`, ['timeout end', 'interrupted timeout end', '(waits for a minute)', 'timeout interrupted end'], 3, 'get with a timeout only gives up waiting. cancel(true) interrupts the task, otherwise close() would wait for a minute.'],
  ['t', 'WebFlux or virtual threads: how do you decide?', 'First I ask what the application does. If requests are answered from a database and a few services, both handle many waiting requests, and I choose Spring MVC with virtual threads: ordinary code, readable stack traces, JPA and all libraries work. If data flows for a long time, such as live prices, large exports with backpressure, event pipelines or a gateway, WebFlux is the better choice, because demand, cancellation and operators for streams are built in.\nThen come the JDK, since virtual threads need 21 and are more pleasant from 24, blocking libraries, which exclude WebFlux, and the experience of the team. I record the decision with its reasons. Speed is rarely an argument: the database usually limits both equally.'],
  ['t', 'Explain with Little’s law why a slow backend brings down a service with a thread pool.', 'The number of open requests is rate times duration. With 1 000 requests per second at 100 ms, 100 are open, and a pool of 200 threads is sufficient. If a backend slows down and each request takes one second, 1 000 are open. The pool finishes only 200 per second; 800 more per second are added to the queue. All endpoints suffer, even those which do not use the slow backend, because they share the threads.\nWith virtual threads or an event loop the 1 000 open requests cost only little memory, and the other endpoints go on. But the cause is not solved: a timeout, a limit per backend and a circuit breaker are still needed, otherwise the requests pile up at the next narrow place.'],
  ['t', 'What are the similarities and differences between an event loop and virtual threads?', 'In both, a few platform threads, about one per core, execute the work of many requests, and while a request waits, its thread does something else. In the event loop the program itself divides the task into pieces, by returning a Mono with the continuation as a lambda. With virtual threads the JVM does this: on a blocking call the stack is moved to the heap, and the carrier takes another thread.\nThis is why code for virtual threads looks ordinary and works with debugger, stack trace and ThreadLocal. The reactive form demands another style in all layers, but offers backpressure, cancellation and composition of streams. In both cases, long calculations are harmful, since they occupy one of the few carriers.'],
  ['t', 'What must be considered when switching an existing application to virtual threads?', 'The size of the thread pool was an invisible limit for all backends. Afterwards thousands of requests can reach the database pool or another service at once. So before the change I look for the backends, set semaphores or pool sizes with short timeouts, and check maximum connections. Pools of virtual threads make no sense.\nThen I search for ThreadLocal used as a cache for expensive objects, and for synchronized around I/O if the JDK is older than 24, including in libraries and drivers. Heavy calculation gets its own pool of platform threads. I test with a slow backend and a fixed arrival rate, watch p99, heap and the JFR event for pinning, and then switch on one instance first. The property itself is the smallest part.'],
  ['t', 'Are virtual threads the end of reactive programming?', 'For the most frequent reason, holding many waiting requests with few threads, largely yes: ordinary blocking code now achieves the same. New business applications no longer need to accept the harder style for that. Reactive programming solves a second problem, however: processing streams with backpressure, time windows, combination of sources and cancellation through the whole chain.\nTherefore it stays in gateways, live updates, event pipelines, and in libraries such as Netty, WebClient, R2DBC and the streaming answers of language models. Existing WebFlux applications that work well need no rebuild. For developers it means: understand Flux and be able to use it at the edges, but do not make it the default style of the domain.'],
  ['t', 'How do you get backpressure with virtual threads?', 'Blocking is itself the brake. If a producer writes into a bounded BlockingQueue with put, it waits as soon as the queue is full, and with a virtual thread this waiting costs hardly anything. The consumer determines the speed. For calls to a backend a Semaphore limits the number at the same time; a socket brakes through TCP when the receiver does not read, since write then blocks.\nWhat is missing are the comfortable operators: batches by size or time, windows, merging several sources, only the latest value. One has to write them, including error handling and stopping all threads involved. For one or two stages this is simple and easy to read; for a pipeline of many stages Reactor is worth it.'],
  ['t', 'What is pinning, and how important is it today?', 'A virtual thread is pinned if it cannot leave its carrier while waiting. Then the carrier is blocked, as in the old days. In JDK 21 to 23 this happened with waiting inside a synchronized block or method and with native code. As there are only as many carriers as cores, a few pinned threads could stop the whole application; older database drivers and libraries were a frequent cause.\nSince JDK 24, with JEP 491, monitors no longer cause pinning. What remains are native calls and a few special cases. It is found through the JFR event jdk.VirtualThreadPinned. On older versions one replaces synchronized around I/O by ReentrantLock or updates the library. This is a good reason to use JDK 25 for virtual threads.'],
  ['t', 'How do you compare the performance of the models fairly?', 'I define the question: how many requests per second at which p99, if the backend needs 50 or 500 ms? The load comes with a fixed arrival rate, an open model, from a separate machine; in a closed model the generator waits for answers and hides overload. The backend is simulated with realistic delay, and connection pools and limits are the same for all variants.\nThen a warm-up, several runs of some minutes, and I look at percentiles, errors, CPU, heap and garbage collection. The expected result: equal with little load, a collapse of the platform threads when the pool is exhausted, and only small differences between virtual threads and WebFlux. A difference of a large factor usually indicates an error in the set-up, such as a blocking call or different limits.'],
  ['t', 'A team wants to replace WebFlux by MVC with virtual threads. How do you proceed?', 'First the reason: do errors, training or debugging really cost more than the change? Are streams or a gateway involved, for which WebFlux is right? If the change makes sense, I proceed service by service, since both frameworks do not run together in one application. New services start with MVC at once.\nWithin a service, tests at the HTTP level are the safety net. The domain is freed of Mono and Flux first, if necessary; then repositories from R2DBC to JDBC, WebClient to RestClient, controllers, filters and security. Context values become method parameters or ScopedValue. Every flatMap with a concurrency was a limit and becomes a semaphore. At the end a load test with slow backends and a gradual rollout with comparison of metrics.'],
  ['t', 'Why does neither model help with CPU-bound work, and what does?', 'If a request calculates for 50 ms, eight cores manage at most 160 per second, regardless of how many threads or callbacks there are. Virtual threads and event loops only save threads that wait. Calculation even does harm in them: it occupies a carrier or an event loop thread, and all the others wait, because there is no time slicing among virtual threads.\nSo such work belongs into a fixed pool with about as many platform threads as cores and a bounded queue, so that an overload is refused early. Real improvement comes from better algorithms, caching, precalculation, parallel streams for a single large task, or more machines. For long tasks I accept the request, put it into a queue and deliver the result later.'],
  ['c', 'Virtual threads with a brake', 'Write `class Limited` with constructor `Limited(int max)` and `<T> java.util.List<T> all(java.util.List<java.util.concurrent.Callable<T>> tasks)`: runs all tasks, each on its own thread, at most `max` **inside** their `call()` at once; results in the order of the tasks. If one fails, the others are interrupted, no further one begins its `call()`, all threads are finished before the method returns, and an `IllegalStateException` with the original exception as cause is thrown. The object can be used again afterwards. (Virtual threads if possible: `Thread.ofVirtual()`; platform threads are also accepted.)', `class Limited {
    Limited(int max) { }
    <T> java.util.List<T> all(java.util.List<java.util.concurrent.Callable<T>> tasks) {
        java.util.List<T> out = new java.util.ArrayList<>();
        for (var t : tasks) try { out.add(t.call()); } catch (Exception e) { throw new IllegalStateException(e); }
        return out;
    }
}`, `java.util.concurrent.atomic.AtomicInteger now = new java.util.concurrent.atomic.AtomicInteger(), peak = new java.util.concurrent.atomic.AtomicInteger(), begun = new java.util.concurrent.atomic.AtomicInteger(), interrupted = new java.util.concurrent.atomic.AtomicInteger();
java.util.function.Function<Integer, java.util.concurrent.Callable<Integer>> job = i -> () -> {
    begun.incrementAndGet();
    peak.accumulateAndGet(now.incrementAndGet(), Math::max);
    try { Thread.sleep(20); return i * i; } catch (InterruptedException e) { interrupted.incrementAndGet(); throw e; } finally { now.decrementAndGet(); }
};
Limited l = new Limited(4);
List<java.util.concurrent.Callable<Integer>> tasks = new ArrayList<>();
List<Integer> want = new ArrayList<>();
for (int i = 0; i < 40; i++) { tasks.add(job.apply(i)); want.add(i * i); }
long t0 = System.nanoTime();
checkEq(want, l.all(tasks), "order of the tasks");
long ms = (System.nanoTime() - t0) / 1_000_000;
check(peak.get() <= 4, "at most 4, were " + peak.get());
check(peak.get() >= 2, "really at the same time");
check(ms >= 190, "the brake works: " + ms + " ms");
checkEq(List.of(), l.all(List.<java.util.concurrent.Callable<Integer>>of()), "empty");
begun.set(0);
List<java.util.concurrent.Callable<Integer>> bad = new ArrayList<>();
bad.add(() -> { Thread.sleep(30); throw new java.io.IOException("x"); });
for (int i = 0; i < 10; i++) bad.add(() -> { begun.incrementAndGet(); try { Thread.sleep(10_000); return 1; } catch (InterruptedException e) { interrupted.incrementAndGet(); throw e; } });
t0 = System.nanoTime();
try { l.all(bad); check(false, "must fail"); } catch (IllegalStateException e) { check(e.getCause() instanceof java.io.IOException, "original cause, was " + e.getCause()); }
check((System.nanoTime() - t0) / 1_000_000 < 3000, "does not wait for the sleepers");
check(begun.get() <= 4, "no new ones begun: " + begun.get());
checkEq(begun.get(), interrupted.get(), "all begun ones were interrupted before the return");
checkEq(want.subList(0, 8), l.all(tasks.subList(0, 8)), "usable again");`, `class Limited {
    private final int max;
    Limited(int max) { this.max = max; }
    <T> java.util.List<T> all(java.util.List<java.util.concurrent.Callable<T>> tasks) {
        var limit = new java.util.concurrent.Semaphore(max);
        var failed = new java.util.concurrent.atomic.AtomicReference<Throwable>();
        var wake = new java.util.concurrent.CountDownLatch(1);
        var left = new java.util.concurrent.atomic.AtomicInteger(tasks.size());
        Object[] out = new Object[tasks.size()];
        java.util.List<Thread> threads = new java.util.ArrayList<>();
        for (int i = 0; i < out.length; i++) {
            int n = i;
            threads.add(Thread.ofVirtual().unstarted(() -> {
                try {
                    limit.acquire();
                    try { if (failed.get() == null) out[n] = tasks.get(n).call(); }
                    catch (Throwable t) { if (failed.compareAndSet(null, t)) wake.countDown(); }
                    finally { limit.release(); }
                } catch (InterruptedException e) { /* cancelled while waiting for a place */ }
                finally { if (left.decrementAndGet() == 0) wake.countDown(); }
            }));
        }
        if (threads.isEmpty()) return java.util.List.of();
        threads.forEach(Thread::start);
        try {
            wake.await();
            if (failed.get() != null) threads.forEach(Thread::interrupt);
            for (Thread t : threads) t.join();
        } catch (InterruptedException e) { threads.forEach(Thread::interrupt); Thread.currentThread().interrupt(); throw new IllegalStateException(e); }
        if (failed.get() != null) throw new IllegalStateException(failed.get());
        java.util.List<T> result = new java.util.ArrayList<>();
        for (Object o : out) { @SuppressWarnings("unchecked") T t = (T) o; result.add(t); }
        return result;
    }
}`],
  ['c', 'A capacity calculator', 'Write `class Capacity` with `static long open(double rate, double cpuMs, double waitMs)`: open requests, rounded up; `static double limit(int threads, int cores, double cpuMs, double waitMs)`: greatest number of requests per second, `threads <= 0` meaning “virtual, unlimited”; `static String advice(double rate, int threads, int cores, double cpuMs, double waitMs)`: `"cpu"` if the cores are not sufficient for the rate, otherwise `"threads"` if the threads are not sufficient, otherwise `"ok"`. “Sufficient” means limit ≥ rate. If `cpuMs` is 0, the cores do not limit; without any limit the result is `Double.POSITIVE_INFINITY`.', `class Capacity {
    static long open(double rate, double cpuMs, double waitMs) { return (long) (rate * waitMs / 1000); }
    static double limit(int threads, int cores, double cpuMs, double waitMs) { return threads * 1000 / (cpuMs + waitMs); }
    static String advice(double rate, int threads, int cores, double cpuMs, double waitMs) { return limit(threads, cores, cpuMs, waitMs) >= rate ? "ok" : "threads"; }
}`, `checkEq(204L, Capacity.open(2000, 2, 100), "2 000/s at 102 ms");
checkEq(1L, Capacity.open(1, 1, 1), "rounded up");
checkEq(0L, Capacity.open(0, 5, 5), "no requests");
checkEq(200.0, Capacity.limit(200, 8, 2, 998), "threads limit");
checkEq(1600.0, Capacity.limit(200, 8, 5, 0), "cores limit");
checkEq(1600.0, Capacity.limit(0, 8, 5, 995), "virtual: only the cores");
checkEq(1000.0, Capacity.limit(100, 8, 0, 100), "no calculation");
check(Double.isInfinite(Capacity.limit(0, 8, 0, 100)), "no limit at all");
checkEq("threads", Capacity.advice(2000, 200, 8, 2, 100), "1 960 < 2 000");
checkEq("ok", Capacity.advice(2000, 0, 8, 2, 100), "virtual threads help");
checkEq("ok", Capacity.advice(1600, 0, 8, 5, 100), "exactly sufficient");
checkEq("cpu", Capacity.advice(1601, 0, 8, 5, 100), "virtual threads do not help");
checkEq("cpu", Capacity.advice(5000, 10, 8, 5, 100), "both too small: the cores first");
checkEq("ok", Capacity.advice(200, 200, 8, 2, 998), "exactly 200");`, `class Capacity {
    static long open(double rate, double cpuMs, double waitMs) { return (long) Math.ceil(rate * (cpuMs + waitMs) / 1000); }
    private static double byCpu(int cores, double cpuMs) { return cpuMs == 0 ? Double.POSITIVE_INFINITY : cores * 1000 / cpuMs; }
    static double limit(int threads, int cores, double cpuMs, double waitMs) {
        double byThreads = threads <= 0 ? Double.POSITIVE_INFINITY : threads * 1000 / (cpuMs + waitMs);
        return Math.min(byThreads, byCpu(cores, cpuMs));
    }
    static String advice(double rate, int threads, int cores, double cpuMs, double waitMs) {
        if (byCpu(cores, cpuMs) < rate) return "cpu";
        return limit(threads, cores, cpuMs, waitMs) < rate ? "threads" : "ok";
    }
}`],
  ['c', 'Coroutines by hand', 'What the JVM does with virtual threads, in small: write `class Mini` with `interface Step { long run(); }`, `void spawn(String name, Step... steps)` and `java.util.List<String> run(int carriers)`. Each step calculates for 1 ms and returns how many ms are then **waited** (0 = go on at once). Time starts at 0. A free carrier takes the task that has been ready **longest** (ties: spawned first) and executes **one** step of it; afterwards the carrier is free again. Result: one entry `"name:step@time"` for each executed step (step from 1, time = start of the step), ordered by time, then by spawn order.', `class Mini {
    interface Step { long run(); }
    private final java.util.List<String> log = new java.util.ArrayList<>();
    private long now;
    void spawn(String name, Step... steps) {
        for (int i = 0; i < steps.length; i++) { log.add(name + ":" + (i + 1) + "@" + now); now += 1 + steps[i].run(); }
    }
    java.util.List<String> run(int carriers) { return log; }
}`, `Mini a = new Mini();
a.spawn("a", () -> 10, () -> 0);
a.spawn("b", () -> 5, () -> 0);
checkEq(List.of("a:1@0", "b:1@1", "b:2@7", "a:2@11"), a.run(1), "one carrier, two waiting tasks");
Mini two = new Mini();
two.spawn("a", () -> 0, () -> 0);
two.spawn("b", () -> 0, () -> 0);
two.spawn("c", () -> 0);
checkEq(List.of("a:1@0", "b:1@0", "c:1@1", "a:2@1", "b:2@2").stream().sorted(Comparator.comparing((String s) -> s.split("@")[1])).toList().size(), two.run(2).size(), "all steps");
Mini order = new Mini();
order.spawn("a", () -> 0, () -> 0);
order.spawn("b", () -> 0, () -> 0);
order.spawn("c", () -> 0);
checkEq(List.of("a:1@0", "b:1@0", "a:2@1", "c:1@1", "b:2@2"), order.run(2), "c has been ready longest, a before b");
Mini many = new Mini();
for (int i = 0; i < 100; i++) many.spawn("t" + i, () -> 1000, () -> 0);
List<String> log = many.run(4);
checkEq(200, log.size(), "two steps each");
checkEq("t99:2@1025", log.get(199), "100 waiting tasks, 4 carriers: 25 ms + 1 s + 1 ms");
Mini cpu = new Mini();
cpu.spawn("x", () -> 0); cpu.spawn("y", () -> 0); cpu.spawn("z", () -> 0);
checkEq(List.of("x:1@0", "y:1@0", "z:1@0"), cpu.run(8), "more carriers than tasks");
checkEq(List.of(), new Mini().run(2), "nothing to do");
int[] calls = {0};
Mini lazy = new Mini();
lazy.spawn("l", () -> { calls[0]++; return 0; });
checkEq(0, calls[0], "nothing runs on spawn");
lazy.run(1);
checkEq(1, calls[0], "runs once");`, `class Mini {
    interface Step { long run(); }
    private static class Task {
        final int no; final String name; final Step[] steps; int next; long ready;
        Task(int no, String name, Step[] steps) { this.no = no; this.name = name; this.steps = steps; }
    }
    private record Entry(long time, int no, String text) {}
    private final java.util.List<Task> tasks = new java.util.ArrayList<>();
    void spawn(String name, Step... steps) { tasks.add(new Task(tasks.size(), name, steps)); }
    java.util.List<String> run(int carriers) {
        var queue = new java.util.PriorityQueue<Task>(java.util.Comparator.<Task>comparingLong(t -> t.ready).thenComparingInt(t -> t.no));
        for (Task t : tasks) if (t.steps.length > 0) queue.add(t);
        var free = new java.util.PriorityQueue<Long>();
        for (int i = 0; i < carriers; i++) free.add(0L);
        java.util.List<Entry> log = new java.util.ArrayList<>();
        while (!queue.isEmpty()) {
            Task t = queue.poll();
            long start = Math.max(free.poll(), t.ready);
            log.add(new Entry(start, t.no, t.name + ":" + (t.next + 1) + "@" + start));
            long wait = t.steps[t.next++].run();
            free.add(start + 1);
            t.ready = start + 1 + wait;
            if (t.next < t.steps.length) queue.add(t);
        }
        return log.stream().sorted(java.util.Comparator.comparingLong(Entry::time).thenComparingInt(Entry::no)).map(Entry::text).toList();
    }
}`],
],
};
