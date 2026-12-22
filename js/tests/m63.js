export default {
'hld-for-java': [
  ['m', '10 million daily users, 20 requests each: roughly what average rate results?', ['200 per second', '2,000 per second', '20,000 per second', '200,000 per second'], 1, '200 million divided by about 100,000 seconds per day.'],
  ['m', 'What does Little’s law say?', ['Requests in progress = rate × average duration', 'Latency grows with the square of the load', 'Availability = 1 − failures', 'Throughput = number of threads'], 0, 'It is used for sizing threads, connections and consumers.'],
  ['m', 'Which endpoint should a load balancer query to know whether an instance may receive traffic?', ['`/actuator/env`', '`/`', '`/actuator/health/readiness`', '`/actuator/metrics`'], 2, 'Readiness says whether the instance is ready; liveness whether it should be restarted.'],
  ['m', 'What does not belong in an API gateway?', ['Routing by path', 'Limiting requests', 'Checking tokens', 'Business rules'], 3, 'Otherwise a second monolith arises that every team must change.'],
  ['m', 'The server sends progress messages to the browser, and nothing goes back on this connection. What is the simplest fit?', ['WebSocket', 'SSE', 'gRPC from the browser', 'SMTP'], 1, 'SSE is plain HTTP in one direction, with automatic reconnection.'],
  ['m', 'Which data may live only in the heap of an instance?', ['A cache copy that may be lost', 'The session of the user', 'The uploaded file', 'The counter for a global limit'], 0, 'Everything that must survive or be shared belongs outside.'],
  ['m', 'Four instances run a method with `@Scheduled(cron = …)`. What happens?', ['Spring elects a leader', 'It runs on one of them at random', 'It runs on all four', 'Startup fails'], 2, 'A lock such as ShedLock or an external CronJob is required for a single run.'],
  ['m', 'Cache-aside: what should happen to the entry when the record changes?', ['Nothing, the TTL is enough in all cases', 'Update the entry before the transaction', 'Clear the whole cache', 'Delete it after the commit'], 3, 'Deleting avoids writing an old value in a race, and before the commit others would reload the old one.'],
  ['m', 'What does `@Cacheable(sync = true)` protect against?', ['Serialisation errors', 'Many threads computing the same missing value at once', 'Full memory', 'Redis failures'], 1, 'Within the instance only one thread loads the value, the others wait.'],
  ['m', 'Reads are becoming too much for PostgreSQL. Which step comes last?', ['Sharding', 'An index', 'A cache', 'A read replica'], 0, 'It makes queries, transactions and operation much harder.'],
  ['m', 'How does an event reach Kafka reliably together with a database change?', ['`kafkaTemplate.send` before the commit', '`send` after the commit without anything else', 'Through an outbox table in the same transaction', 'With `synchronized`'], 2, 'The row is stored atomically with the change and published afterwards.'],
  ['m', 'Within which unit does Kafka guarantee order?', ['Topic', 'Cluster', 'Consumer group', 'Partition'], 3, 'Therefore messages that belong together get the same key.'],
  ['m', 'Which calls may be retried automatically without further measures?', ['All POST requests', 'Idempotent ones, on temporary errors', 'Those with status 400', 'Only calls to the database'], 1, 'Otherwise a repetition could execute the effect twice.'],
  ['m', 'Three nested levels each try three times. How many calls reach the lowest service at worst?', ['27', '9', '6', '3'], 0, '3 × 3 × 3. Therefore retry on one level only.'],
  ['m', 'What does an open circuit breaker do?', ['It waits longer for the answer', 'It lets all calls through', 'It fails immediately without calling the service', 'It restarts the service'], 2, 'It protects both sides and permits a few test calls after a while.'],
  ['m', 'What is a bulkhead?', ['A second data centre', 'A cache in front of the database', 'An encrypted channel', 'A limit of parallel calls per target'], 3, 'One slow neighbour then cannot use up all resources.'],
  ['m', 'Why do virtual threads make concurrency limits more important?', ['They are slower', 'The thread pool no longer limits how many calls run at once', 'They cannot be interrupted', 'They hold more memory'], 1, 'Without a limit, thousands of threads wait for ten connections or flood a neighbour.'],
  ['m', 'What does a fencing token protect against?', ['An old lock holder that still writes after its lease has expired', 'Brute force attacks', 'Cache stampedes', 'Duplicate messages in Kafka'], 0, 'The storage refuses tokens lower than the highest seen.'],
  ['m', '99.9 % availability allows roughly how much downtime in a month?', ['4 minutes', '7 hours', '43 minutes', '3 days'], 2, '0.1 % of 43,200 minutes.'],
  ['m', 'How should a design conversation begin?', ['With Kafka and Kubernetes', 'With the class diagram', 'With the choice of database', 'With requirements and numbers'], 3, 'They decide which parts are needed at all.'],
  ['o', `long users = 5_000_000;
int perUser = 40;
double avg = users * (double) perUser / 86_400;
System.out.println(Math.round(avg) + " " + Math.round(avg * 4));`, ['2315 9259', '231 926', '23148 92593', '2000 8000'], 0, '200 million requests over 86,400 seconds; the peak is assumed at four times that.'],
  ['o', `int ratePerSecond = 3000;
int millis = 20;
int perInstance = 10;
int busy = ratePerSecond * millis / 1000;
System.out.println(busy + " " + Math.ceilDiv(busy, perInstance));`, ['150 15', '60 6', '6 1', '60 5'], 1, '3000 × 0.02 = 60 connections are busy; with 10 per instance that takes 6 instances.'],
  ['o', `double a = 0.99;
System.out.println(Math.round(a * a * a * 100) + " " + Math.round((1 - Math.pow(1 - a, 2)) * 10_000));`, ['99 9900', '94 9999', '97 9999', '97 9801'], 2, 'In a row availability falls to about 97 %; two copies in parallel reach 99.99 %.'],
  ['o', `long base = 100, cap = 1000;
StringBuilder sb = new StringBuilder();
for (int attempt = 0; attempt < 6; attempt++) sb.append(Math.min(cap, base << attempt)).append(' ');
System.out.println(sb.toString().trim());`, ['100 200 300 400 500 600', '200 400 800 1600 3200 6400', '100 200 400 800 1600 3200', '100 200 400 800 1000 1000'], 3, 'Exponential growth, limited by the cap.'],
  ['o', `Set<String> processed = new HashSet<>();
int mails = 0;
for (String id : List.of("m1", "m2", "m1", "m3", "m2"))
  if (processed.add(id)) mails++;
System.out.println(mails);`, ['5', '3', '2', '1'], 1, 'The consumer recognises repeated deliveries: three different messages have three effects.'],
  ['o', `Map<String, Integer> cache = new HashMap<>();
int[] db = {0};
Function<String, Integer> load = k -> { db[0]++; return k.length(); };
for (String k : List.of("aa", "bbb", "aa", "aa")) cache.computeIfAbsent(k, load);
cache.remove("aa");
cache.computeIfAbsent("aa", load);
System.out.println(db[0] + " " + cache.get("aa"));`, ['3 2', '2 2', '5 2', '4 3'], 0, 'Two misses at first, and another one after the invalidation.'],
  ['o', `int failures = 0, calls = 0;
boolean open = false;
for (int i = 0; i < 10; i++) {
  if (open) continue;
  calls++;
  if (++failures == 4) open = true;
}
System.out.println(calls + " " + open);`, ['10 true', '10 false', '4 true', '5 true'], 2, 'After four failures the breaker opens, and the other six requests never reach the service.'],
  ['o', `long highest = 0;
StringBuilder sb = new StringBuilder();
for (long token : new long[]{1, 1, 2, 1, 3}) {
  if (token < highest) sb.append('x');
  else { highest = token; sb.append('w'); }
}
System.out.println(sb);`, ['wxwxw', 'wwwww', 'wwxxw', 'wwwxw'], 3, 'Only the third token 1, after token 2, comes from an old leader.'],
  ['o', `String[] nodes = {"a", "b", "c"};
int next = 0;
Set<String> down = Set.of("b");
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) {
  while (down.contains(nodes[next % 3])) next++;
  sb.append(nodes[next++ % 3]);
}
System.out.println(sb);`, ['acaca', 'abcab', 'accac', 'aacca'], 0, 'Round robin that skips an unhealthy instance.'],
  ['o', `long records = 2_000_000;
long bytesPerDay = records * 500;
System.out.println(bytesPerDay / 1_000_000_000 + " GB, " + bytesPerDay * 365 * 3 / 1_000_000_000 + " GB");`, ['10 GB, 10950 GB', '1 GB, 1095 GB', '1 GB, 365 GB', '0 GB, 1095 GB'], 1, '1 GB per day, over a year and with three copies a good terabyte.'],
  ['o', `java.util.concurrent.Semaphore bulkhead = new java.util.concurrent.Semaphore(2);
int refused = 0;
for (int i = 0; i < 5; i++) if (!bulkhead.tryAcquire()) refused++;
bulkhead.release();
System.out.println(refused + " " + bulkhead.tryAcquire() + " " + bulkhead.availablePermits());`, ['3 false 0', '2 true 1', '3 true 0', '5 false 2'], 2, 'Two may run at the same time, three are refused at once; a release frees one place, which is taken again.'],
  ['o', `List<Integer> millis = new ArrayList<>(Collections.nCopies(98, 10));
millis.add(2000);
millis.add(3000);
Collections.sort(millis);
int avg = millis.stream().mapToInt(x -> x).sum() / 100;
System.out.println(avg + " " + millis.get(49) + " " + millis.get(98));`, ['10 10 10', '59 59 2000', '2500 10 3000', '59 10 2000'], 3, 'The average fits no request; the median is 10 ms, and the 99th value shows the slow ones.'],
  ['t', 'Which Java technologies would you use for the standard boxes of a web system, and why?', 'At the edge a managed load balancer and Spring Cloud Gateway for routing, token checks, and limits. The services are stateless Spring Boot applications with virtual threads, several instances in containers. PostgreSQL with HikariCP and Flyway is the primary store, since transactions and queries cover most needs. In front of it is Caffeine for small stable data and Redis for shared data.\nFor asynchronous work I use Kafka with Spring Kafka when several consumers read or events should be replayed, and RabbitMQ for simple task queues. Remote calls are protected with Resilience4j or the Spring 7 annotations. Micrometer and OpenTelemetry provide metrics and traces. I would add these parts only when numbers require them: for 50 requests per second, two instances and one database are enough.'],
  ['t', 'How do you determine the size of a connection pool?', 'With Little’s law: the average number of busy connections equals requests per second times the time a connection is held. At 1,000 requests per second and 5 ms per transaction that is 5 busy connections in total. I add a reserve for variation and divide by the number of instances. At the same time the database sets an upper limit: only a few times the number of its cores can really work at the same time, and all pools together must stay below max_connections.\nIf the pool is exhausted, enlarging it is seldom the solution. Usually a connection is held too long, because a remote call takes place inside the transaction, open-in-view is active, or a query lacks an index. I look at Hikari’s metrics for waiting and usage time. With virtual threads the pool is the actual limiter, so its wait timeout should be short.'],
  ['t', 'Describe how you protect a call to another service.', 'First a timeout for connecting and for the answer, derived from the p99 of the target and from the time my caller waits. Then a retry only for temporary errors and idempotent operations, at most two or three attempts with exponential pauses and random variation, so that not all clients return at the same time. For a POST I send an idempotency key.\nA circuit breaker stops calls after a certain error rate and tests again later. A bulkhead limits parallel calls, so one slow target does not occupy all threads or connections. Finally the fallback: an old value, a reduced function, or a clear error. I retry only on one level, because attempts multiply across levels. All of this is measured: number of retries, breaker state, and latencies per target. In Java I use Resilience4j or the annotations of Spring Framework 7.'],
  ['t', 'Your service must scale from one to ten instances. What do you check in the code?', 'I look for state in the JVM: HTTP sessions, static maps, counters, files on the local disk, and synchronized blocks that protect shared records. Sessions move to Redis or become tokens, files go to object storage, limits to Redis, and the protection of records to the database with optimistic locking or SELECT … FOR UPDATE. Local caches need a time to live or a message for invalidation, because the instances can show different values.\nThen the jobs: @Scheduled runs on every instance, so a lock such as ShedLock is needed. Consumers of a Kafka topic scale only up to the number of partitions. The number of database connections multiplies by ten. For operation I need readiness checks, graceful shutdown, forwarded headers, and database migrations that are compatible with the old version, because during a rolling update both versions run at once.'],
  ['t', 'When do you use SSE, WebSocket, long polling, or a push notification?', 'SSE when the server only sends and the client is a browser: progress, notifications, prices. It is plain HTTP, passes through proxies, reconnects by itself, and sends the last event id. WebSocket when both sides send often with low delay: chat, collaborative editing, games. It requires sticky connections, a heartbeat, a registry of who is connected to which server, and a broker such as Redis Pub/Sub or Kafka between the servers.\nLong polling is a fallback if neither passes through the network, or for rare events. Ordinary polling is best when the data changes every few minutes: simple and easy to cache. If the app is closed, only the platform’s push service, FCM or APNs, reaches the device. In Spring these are SseEmitter or a Flux, and the WebSocket module with STOMP. With many open connections, virtual threads or WebFlux avoid one platform thread per connection.'],
  ['t', 'How do you keep cache and database consistent?', 'Not perfectly, and I say so: a cache is a copy, so the question is how old it may be. The basis is a time to live that limits every error. On a change I delete the entry after the commit; before the commit a parallel reader could load the old value again. Even so, a small race remains: a reader loads the old value, the writer commits and deletes, then the reader writes its old value. The TTL limits that, a version in the entry excludes it.\nIf the process dies between commit and deletion, the entry stays; an outbox event or change data capture deletes it reliably. With a local cache in each instance I send the invalidation to all, by Redis Pub/Sub or Kafka. Values on which decisions with money depend are read from the database. Against the stampede I use sync = true, a lock per key, or early refresh.'],
  ['t', 'What is a fencing token, and when do you need it?', 'A distributed lock must expire, otherwise a crashed holder would block everybody. But then the holder can be delayed, for example by a long GC pause or a network problem, lose the lock without noticing, and continue writing while a second one already holds it. No client-side check helps, because the pause can occur between check and write.\nThe solution is a number that increases with each grant of the lock. The holder sends it with every write, and the storage refuses writes with a number lower than the highest one seen. In SQL: UPDATE … WHERE last_token <= ?. ZooKeeper and etcd provide suitable numbers, the zxid or the revision. A plain Redis lock does not. If the lock only saves duplicate work, such as a report, a rare double run does no harm and no token is needed; if correctness depends on it, it is.'],
  ['t', 'Monolith or microservices for a new product with six developers?', 'I would start with a modular monolith: one Spring Boot application with clearly separated modules, each with its own package and its own tables, checked with Spring Modulith or ArchUnit. Calls are method calls, a transaction covers everything, deployment and debugging are simple, and boundaries can be shifted while the domain is still being understood. It is scaled with several instances behind a load balancer.\nI split off a service when there is a concrete reason: a part needs to be scaled quite differently, needs another technology or higher security, or several teams block each other in releases. Microservices cost network errors, sagas instead of transactions, versioned interfaces, tracing, and operation of many pipelines. With six people that would take up a good part of the working time. Events between the modules prepare the later separation.'],
  ['t', 'How would you make a Java service observable?', 'Three signals. Metrics with Micrometer: rate, errors and duration per endpoint, plus the saturation of pools, queues and heap, and business numbers such as orders per minute. Durations as histograms, so that p95 and p99 can be computed across instances; averages hide the slow requests. Traces with OpenTelemetry show in which service and in which query time was spent; the context is passed on in HTTP headers and Kafka headers.\nLogs are structured as JSON, contain the trace id, and no personal data. On this I build service level objectives, for example 99.9 % of requests successful and 99 % below 300 ms, and alert when the error budget is being consumed quickly, not on each CPU peak. For the JVM itself, JFR runs continuously with little overhead. Every alert should contain a link to a runbook.'],
  ['t', 'An interviewer asks: “What breaks first at ten times the load?” How do you answer?', 'I follow a request and compare the numbers for each part. The services are stateless and scale by adding instances. Usually the database comes first: its connections, its writes, or a hot row such as a counter or the stock of a popular article. I calculate: with 5,000 writes per second one PostgreSQL server becomes tight, so reads go to replicas and the cache, writes are batched or partitioned, and after that sharding by customer.\nNext come external limits, such as the payment provider with 100 requests per second: there a queue helps, with a limited consumer. Then Kafka partitions as the upper limit of parallelism, and Redis keys that are read extremely often, which a small local cache relieves. I close with how I would verify it: a load test with Gatling or k6 on a production-like system, watching the saturation of each resource.'],
  ['c', 'Circuit breaker', 'Write `class Breaker` with `Breaker(int threshold, long openMillis)`, `boolean allow(long now)`: may a call be made now? and `void record(boolean success, long now)`: result of an allowed call. CLOSED: everything allowed; after `threshold` **consecutive** failures it opens. OPEN: refuse until `openMillis` have passed since opening, then HALF_OPEN: exactly **one** test call is allowed; success closes, failure opens again from `now`. `String state()` returns `CLOSED`, `OPEN` or `HALF_OPEN`.', `class Breaker {
    private final int threshold; private final long openMillis;
    private int failures; private long openedAt; private String state = "CLOSED";
    Breaker(int threshold, long openMillis) { this.threshold = threshold; this.openMillis = openMillis; }
    boolean allow(long now) { return state.equals("CLOSED"); }
    void record(boolean success, long now) { if (!success && ++failures >= threshold) state = "OPEN"; }
    String state() { return state; }
}`, `Breaker b = new Breaker(3, 100);
for (int i = 0; i < 2; i++) { checkEq(true, b.allow(i), "closed"); b.record(false, i); }
b.allow(2); b.record(true, 2);
b.allow(3); b.record(false, 3);
b.allow(4); b.record(false, 4);
checkEq("CLOSED", b.state(), "a success resets the counter");
b.allow(5); b.record(false, 5);
checkEq("OPEN", b.state(), "three in a row");
checkEq(false, b.allow(6), "refused");
checkEq(false, b.allow(104), "still refused");
checkEq(true, b.allow(105), "one test call");
checkEq("HALF_OPEN", b.state(), "half open");
checkEq(false, b.allow(105), "only one test call");
b.record(false, 110);
checkEq("OPEN", b.state(), "test failed");
checkEq(false, b.allow(209), "time counts from the new opening");
checkEq(true, b.allow(210), "second test");
b.record(true, 211);
checkEq("CLOSED", b.state(), "recovered");
b.allow(212); b.record(false, 212);
checkEq("CLOSED", b.state(), "the counter starts from 0 again");
checkEq(true, b.allow(213), "closed again");`, `class Breaker {
    private final int threshold;
    private final long openMillis;
    private int failures;
    private long openedAt;
    private String state = "CLOSED";
    Breaker(int threshold, long openMillis) { this.threshold = threshold; this.openMillis = openMillis; }
    synchronized boolean allow(long now) {
        switch (state) {
            case "CLOSED": return true;
            case "OPEN":
                if (now - openedAt < openMillis) return false;
                state = "HALF_OPEN";
                return true;
            default: return false;
        }
    }
    synchronized void record(boolean success, long now) {
        if (success) { failures = 0; state = "CLOSED"; return; }
        failures++;
        if (state.equals("HALF_OPEN") || failures >= threshold) {
            state = "OPEN";
            openedAt = now;
        }
    }
    synchronized String state() { return state; }
}`],
  ['c', 'Smooth weighted round robin', 'Write `class Balancer` with `void add(String node, int weight)`, `void setHealthy(String node, boolean healthy)` and `String next()`: the next node, or null if none is healthy. Method (as in nginx): each healthy node adds its weight to its current value; the node with the highest value is chosen (on a tie the one added first), and the **sum of the healthy weights** is subtracted from it. With weights a = 5, b = 1, c = 1 this yields a a b a c a a.', `class Balancer {
    private final java.util.List<String> nodes = new java.util.ArrayList<>();
    private int i;
    void add(String node, int weight) { for (int k = 0; k < weight; k++) nodes.add(node); }
    void setHealthy(String node, boolean healthy) { }
    String next() { return nodes.get(i++ % nodes.size()); }
}`, `Balancer b = new Balancer();
checkEq(null, b.next(), "no nodes");
b.add("a", 5); b.add("b", 1); b.add("c", 1);
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 14; i++) sb.append(b.next());
checkEq("aabacaa" + "aabacaa", sb.toString(), "smooth distribution, repeated");
b.setHealthy("a", false);
sb.setLength(0);
for (int i = 0; i < 4; i++) sb.append(b.next());
checkEq("bcbc", sb.toString(), "without a");
b.setHealthy("b", false); b.setHealthy("c", false);
checkEq(null, b.next(), "none healthy");
b.setHealthy("c", true);
checkEq("c", b.next(), "c is back");
Balancer e = new Balancer();
for (String s : List.of("x", "y", "z")) e.add(s, 1);
sb.setLength(0);
for (int i = 0; i < 6; i++) sb.append(e.next());
checkEq("xyzxyz", sb.toString(), "equal weights: round robin");
Balancer w = new Balancer();
w.add("p", 3); w.add("q", 7);
int q = 0;
for (int i = 0; i < 1000; i++) if (w.next().equals("q")) q++;
checkEq(700, q, "shares");`, `class Balancer {
    private static class Node {
        final String name; final int weight; int current; boolean healthy = true;
        Node(String name, int weight) { this.name = name; this.weight = weight; }
    }
    private final java.util.List<Node> nodes = new java.util.ArrayList<>();
    synchronized void add(String node, int weight) { nodes.add(new Node(node, weight)); }
    synchronized void setHealthy(String node, boolean healthy) {
        for (Node n : nodes) if (n.name.equals(node)) { n.healthy = healthy; n.current = 0; }
    }
    synchronized String next() {
        Node best = null;
        int total = 0;
        for (Node n : nodes) {
            if (!n.healthy) continue;
            n.current += n.weight;
            total += n.weight;
            if (best == null || n.current > best.current) best = n;
        }
        if (best == null) return null;
        best.current -= total;
        return best.name;
    }
}`],
  ['c', 'Retry with a budget', 'Write in `class Retry` the method `static <T> T retry(java.util.concurrent.Callable<T> call, int attempts, long base, long cap, long deadline, java.util.function.Predicate<Exception> temporary, java.util.function.LongConsumer sleep) throws Exception`. Execute the call at most `attempts` times. After failure number k (k = 0, 1, …) the pause is `min(cap, base · 2^k)`, passed to `sleep`. Not temporary: throw at once. If the sum of the pauses including the next one would exceed `deadline`, throw the last exception without a pause; likewise after the last attempt. No randomness, so that it can be tested.', `class Retry {
    static <T> T retry(java.util.concurrent.Callable<T> call, int attempts, long base, long cap, long deadline, java.util.function.Predicate<Exception> temporary, java.util.function.LongConsumer sleep) throws Exception {
        while (true) {
            try { return call.call(); } catch (Exception e) { sleep.accept(base); }
        }
    }
}`, `List<Long> pauses = new ArrayList<>();
int[] n = {0};
String r = Retry.retry(() -> { if (++n[0] < 4) throw new java.io.IOException("t" + n[0]); return "ok"; }, 5, 100, 300, 10_000, e -> true, pauses::add);
checkEq("ok", r, "fourth attempt succeeds");
checkEq(List.of(100L, 200L, 300L), pauses, "exponential with cap");
pauses.clear(); n[0] = 0;
String msg = "";
try { Retry.retry(() -> { throw new java.io.IOException("t" + ++n[0]); }, 3, 10, 1000, 10_000, e -> true, pauses::add); } catch (Exception e) { msg = e.getMessage(); }
checkEq("t3", msg, "the last exception");
checkEq(List.of(10L, 20L), pauses, "no pause after the last attempt");
pauses.clear(); n[0] = 0;
try { Retry.retry(() -> { n[0]++; throw new IllegalArgumentException("bad"); }, 5, 10, 1000, 10_000, e -> e instanceof java.io.IOException, pauses::add); msg = "none"; } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("bad", msg, "not temporary");
checkEq(1, n[0], "only one attempt");
checkEq(List.of(), pauses, "no pause");
n[0] = 0;
try { Retry.retry(() -> { n[0]++; throw new java.io.IOException("x"); }, 10, 100, 1000, 350, e -> true, pauses::add); } catch (java.io.IOException e) { msg = e.getMessage(); }
checkEq(List.of(100L, 200L), pauses, "100 + 200 + 400 would exceed 350");
checkEq(3, n[0], "three attempts within the budget");
pauses.clear(); n[0] = 0;
try { Retry.retry(() -> { n[0]++; throw new java.io.IOException("x"); }, 80, 1, 5, 100_000, e -> true, pauses::add); } catch (java.io.IOException e) { }
checkEq(true, pauses.stream().allMatch(p -> p >= 1 && p <= 5) && pauses.size() == 79, "no overflow with many attempts");`, `class Retry {
    static <T> T retry(java.util.concurrent.Callable<T> call, int attempts, long base, long cap, long deadline, java.util.function.Predicate<Exception> temporary, java.util.function.LongConsumer sleep) throws Exception {
        long waited = 0, pause = Math.min(cap, base);
        for (int k = 0; ; k++) {
            try {
                return call.call();
            } catch (Exception e) {
                if (!temporary.test(e) || k == attempts - 1 || waited + pause > deadline) throw e;
                sleep.accept(pause);
                waited += pause;
                pause = Math.min(cap, pause * 2);
            }
        }
    }
}`],
],
'building-blocks-java': [
  ['m', 'Why is `String.hashCode()` a poor choice for a hash ring?', ['It is random', 'Similar strings get neighbouring values', 'It is always positive', 'It differs between JVMs'], 1, '“node-1” and “node-2” would lie side by side; it is specified and stable, but mixes badly.'],
  ['m', 'What does `Math.abs(Integer.MIN_VALUE)` return?', ['`Integer.MIN_VALUE`', '0', '`Integer.MAX_VALUE`', 'An exception'], 0, 'The positive value does not fit into int; therefore floorMod.'],
  ['m', 'What are virtual nodes good for, besides an even distribution?', ['They encrypt keys', 'They save memory', 'The keys of a failed server spread over all others', 'They make the hash faster'], 2, 'Its points lie everywhere on the ring, so each piece has another successor.'],
  ['m', 'With 100 points per server, roughly how large is the deviation of the shares?', ['50 %', '1 %', '0.1 %', '10 %'], 3, 'It behaves approximately like 1/√points.'],
  ['m', 'How do you find three replicas on a ring with virtual nodes?', ['The next three points', 'Walk on until three different servers are found', 'Three random servers', 'Three different hash functions without a check'], 1, 'Neighbouring points may belong to the same server.'],
  ['m', 'What does rendezvous hashing do?', ['It takes the server with the highest hash(key + server)', 'It sorts the keys', 'It uses 16,384 slots', 'It asks a central table'], 0, 'No ring is needed; the cost is one hash per server.'],
  ['m', 'What can a Bloom filter NOT do wrong?', ['Report an element that was never added', 'Become less accurate when overfilled', 'Report “no” for an element that was added', 'Have bits shared by several elements'], 2, 'Bits are only ever set, so there are no false negatives.'],
  ['m', 'Roughly how many bits per element does a Bloom filter need for 1 % errors?', ['1', '64', '100', '10'], 3, 'About 9.6 bits with 7 hash functions.'],
  ['m', 'Why can you not delete from a simple Bloom filter?', ['BitSet has no clear', 'A bit may belong to several elements', 'The hashes are lost', 'It would be too slow'], 1, 'Clearing it would create false negatives for others; counters instead of bits help.'],
  ['m', 'For which use is a Bloom filter suitable?', ['To avoid disk reads for keys that do not exist', 'To check whether a payment was already made, without looking further', 'To list all users', 'To count elements exactly'], 0, 'A false “yes” costs only an unnecessary read there.'],
  ['m', 'Which field of a Snowflake id is at the front?', ['The machine', 'The counter', 'The time', 'A checksum'], 2, 'That is why the ids are sorted by time.'],
  ['m', 'How many ids per millisecond can one Snowflake machine create with 12 bits?', ['12', '1,024', '1,000,000', '4,096'], 3, '2¹² values of the counter; then it waits for the next millisecond.'],
  ['m', 'The clock jumps back by 10 seconds. What must a Snowflake generator do?', ['Continue as usual', 'Refuse or wait until the old time is reached', 'Reset the counter to 0', 'Change the epoch'], 1, 'Otherwise it could issue ids a second time.'],
  ['m', 'Why should you send a 64-bit id as a string in JSON to a browser?', ['JavaScript numbers are exact only up to 2⁵³', 'JSON does not permit large numbers', 'Strings are shorter', 'For security'], 0, 'The last digits would be rounded.'],
  ['m', 'What is the advantage of UUIDv7 over UUIDv4 as a primary key?', ['It is shorter', 'It is secret', 'It is sorted by time', 'It needs a server'], 2, 'New rows are placed at the end of the index.'],
  ['m', 'What does the capacity of a token bucket determine?', ['The long-term rate', 'The number of users', 'The memory in Redis', 'The size of a possible burst'], 3, 'The rate determines the average, the capacity the peak.'],
  ['m', 'Does a token bucket need a background thread for refilling?', ['Yes, one per user', 'No, the inflow is computed on each request', 'Yes, one for all', 'Only in Redis'], 1, 'Level and time of the last calculation are enough.'],
  ['m', 'How does a token bucket in Redis become atomic?', ['With a Lua script', 'With GET and SET', 'With a longer TTL', 'With several databases'], 0, 'The script runs without being interrupted by other commands.'],
  ['m', 'What does a Count-Min sketch return as its estimate?', ['The sum over the rows', 'The average', 'The minimum over the rows', 'The maximum'], 2, 'Each cell is too high at most, so the smallest one is closest.'],
  ['m', 'Which question does HyperLogLog answer?', ['Is x contained?', 'How often did x occur?', 'What is the median?', 'How many different elements were there?'], 3, 'With about 12 KB and 0.8 % error.'],
  ['o', `System.out.println(Math.abs(Integer.MIN_VALUE) % 10 + " " + Math.floorMod(Integer.MIN_VALUE, 10));`, ['8 8', '-8 2', '8 2', '-8 8'], 1, 'abs stays negative; floorMod always gives a value from 0 to 9.'],
  ['o', `System.out.println("node-2".hashCode() - "node-1".hashCode());`, ['1', '0', '31', '961'], 0, 'Only the last character differs, and it is added with factor 1.'],
  ['o', `java.util.BitSet bits = new java.util.BitSet(16);
for (int i : new int[]{2, 7, 11}) bits.set(i);
for (int i : new int[]{3, 7, 14}) bits.set(i);
System.out.println(bits.cardinality() + " " + (bits.get(2) && bits.get(3) && bits.get(14)));`, ['6 false', '5 false', '5 true', '6 true'], 2, 'Bit 7 is shared; the third query was never added and still gets “yes”.'],
  ['o', `int n = 1_000_000;
double p = 0.01;
double m = -n * Math.log(p) / (Math.log(2) * Math.log(2));
System.out.println(Math.round(m / n) + " " + Math.round(m / n * Math.log(2)));`, ['7 10', '14 10', '5 3', '10 7'], 3, '9.6 bits per element and 6.6 hash functions, rounded.'],
  ['o', `long id = 1000L << 22 | 7L << 12 | 3;
System.out.println((id >>> 22) + " " + (id >>> 12 & 1023) + " " + (id & 4095));`, ['1000 7 3', '3 7 1000', '1000 3 7', '1007 0 3'], 0, 'Shifting and masking return the three fields.'],
  ['o', `long a = 5L << 22 | 1023L << 12 | 4095;
long b = 6L << 22;
System.out.println((a < b) + " " + (b - a));`, ['false -1', 'true 1', 'true 4194304', 'true 0'], 1, 'The largest id of millisecond 5 is directly before the smallest one of millisecond 6.'],
  ['o', `long big = (1L << 53) + 1;
System.out.println((long) (double) big - (1L << 53));`, ['1', '2', '0', '-1'], 2, 'A double has only 53 bits of precision, as do JavaScript numbers: the last digit is lost.'],
  ['o', `double tokens = 3, capacity = 5, rate = 2;
double last = 0;
StringBuilder sb = new StringBuilder();
for (double t : new double[]{0, 0, 0, 0, 0.5, 0.5, 10}) {
  tokens = Math.min(capacity, tokens + (t - last) * rate);
  last = t;
  if (tokens >= 1) { tokens--; sb.append('+'); } else sb.append('-');
}
System.out.println(sb + " " + tokens);`, ['+++-+-+ 19.0', '++++--+ 4.0', '+++--++ 4.0', '+++-+-+ 4.0'], 3, 'Three at the start, one after half a second, and after the pause the capacity 5 applies, minus one.'],
  ['o', `int[][] t = new int[2][3];
int[][] cells = {{0, 1}, {0, 2}, {1, 1}, {0, 1}};
for (int[] c : cells) { t[0][c[0]]++; t[1][c[1]]++; }
System.out.println(Math.min(t[0][0], t[1][1]) + " " + Math.min(t[0][1], t[1][1]));`, ['2 1', '3 1', '3 3', '2 3'], 1, 'The first element occurred twice but shares both cells: 3 is too high. The second one is exact.'],
  ['o', `java.util.TreeMap<Integer, String> ring = new java.util.TreeMap<>(Map.of(10, "A", 20, "A", 30, "B", 40, "C", 50, "B"));
Set<String> found = new LinkedHashSet<>();
for (var part : List.of(ring.tailMap(15, true), ring.headMap(15, false)))
  for (String n : part.values()) if (found.size() < 3) found.add(n);
System.out.println(found);`, ['[A, B, C]', '[A, A, B]', '[B, C, A]', '[A, C, B]'], 0, 'From 15 clockwise: A, B, C; repeated servers are ignored by the set.'],
  ['o', `long sequence = 4094;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) {
  sequence = (sequence + 1) & 4095;
  sb.append(sequence).append(' ');
}
System.out.println(sb.toString().trim());`, ['4095 4096 4097', '4095 0 0', '4095 0 1', '0 1 2'], 2, 'The mask lets the counter wrap to 0: the signal to wait for the next millisecond.'],
  ['o', `java.util.BitSet a = new java.util.BitSet(), b = new java.util.BitSet();
a.set(1); a.set(5);
b.set(5); b.set(9);
a.or(b);
System.out.println(a + " " + a.cardinality());`, ['{5} 1', '{1, 5, 5, 9} 4', '{1, 9} 2', '{1, 5, 9} 3'], 3, 'Two Bloom filters of the same size are merged with OR.'],
  ['t', 'How does a Bloom filter work, and where would you use it?', 'It consists of m bits and k hash functions. Adding sets k bits; the query checks these bits. If one is 0, the element was certainly never added; if all are 1, it is probably contained, because others may have set the bits. The error rate follows from the number of bits per element: about 10 bits and 7 hashes for 1 %. In practice one computes two hash values and derives the others as h1 + i · h2.\nI use it in front of an expensive lookup when most queries end without a result: before reading an SSTable, before a database query for unknown ids, for already visited URLs. A false “yes” costs only one lookup too many. It is not suitable if “yes” is directly decisive, or if elements must be deleted; for that there are counting or cuckoo filters. If it gets more elements than planned, the error rises quickly, so I monitor the fill level.'],
  ['t', 'Design a generator for unique ids across 100 servers.', 'I use the Snowflake scheme: 41 bits of time since a custom epoch, 10 bits for the machine, 12 bits for a counter. Each server generates locally, without a network, up to 4,096 ids per millisecond. The ids fit in a long, are positive, and roughly sorted by time, so they are good for the index and for cursor paging.\nThree points need care. The machine number must be unique, from a StatefulSet ordinal or a table with leases. The clock can go back: the generator remembers the last time, waits for small jumps, and refuses for large ones; a restart after a jump is dangerous too. If the counter overflows, it waits for the next millisecond. In JSON I send the id as a string because of JavaScript’s 53 bits. If 128 bits are acceptable, UUIDv7 is simpler, since it needs no machine numbers.'],
  ['t', 'How do you implement a rate limiter for several gateway instances?', 'As a token bucket with its state in Redis: per client the number of tokens and the time of the last calculation. On each request a Lua script calculates the inflow, caps it at the capacity, takes a token if one is there, writes back, and sets an expiry. Everything in one script, because otherwise two instances could spend the same token. As time I use that of the Redis server.\nThe answer to a refused request is 429 with Retry-After. The limit is applied per API key or user, not only per IP address, since many users can share one. When Redis fails I let requests pass for normal endpoints and use a rough local limit, but for logins I refuse. If the extra 0.5 ms matter, each instance can fetch tokens in small packages and distribute them locally, a little less exact. Bucket4j and Spring Cloud Gateway bring this ready-made.'],
  ['t', 'Compare a hash ring, rendezvous hashing, and fixed slots.', 'The ring places servers with many virtual points on a circle; a lookup costs O(log points), and when a server is added, only about 1/n of the keys move. It needs memory for the points, and the evenness depends on their number. Rendezvous hashing calculates a value for each server from key and server name and takes the largest: no structure, very even, also minimal movement, and the second-largest value directly gives the replica. The cost is O(n) per lookup, fine for a few dozen servers.\nFixed slots, as in Redis Cluster with 16,384, assign a key by hash modulo the slot count, and a table assigns slots to servers. Nothing is random: one can move individual slots deliberately, for example away from an overloaded server, and data is moved slot by slot. In return the table must be distributed to all clients. Kafka partitions and Elasticsearch shards are similar.'],
  ['t', 'What is the difference between a token bucket and a leaky bucket?', 'A token bucket collects permission: it is filled at a constant rate up to its capacity, and each request takes a token. After a quiet phase a burst up to the capacity can pass immediately, while in the long run the average stays limited. This fits interfaces for people and programs whose requests come in waves.\nThe leaky bucket collects requests: they come into a queue of limited length and are processed at a constant rate; what does not fit is refused. The output is perfectly even, which protects a sensitive target such as a payment provider with a fixed limit. In return, requests wait, so latency grows. As a pure counter without a queue, the leaky bucket is mathematically the mirror image of the token bucket. In Java, Resilience4j and Bucket4j offer the first, and the second is easily built with a queue and a scheduled consumer.'],
  ['t', 'How would you find the ten most frequent elements in a stream of billions?', 'Exact counting needs a map with all elements, which may be too large. I use a Count-Min sketch: a few rows with some thousand counters, one hash per row. For each element I raise one counter per row; the minimum is the estimate, never too low, a little too high because of collisions. Beside it I keep a min-heap or a small sorted set with the ten largest estimates and update it with each element.\nBecause sketches of equal size can be added, each server counts its part, and a central place merges them. For “in the last hour” I keep a sketch per minute and add up the last sixty. Errors affect mainly places close together at the border of the list, which is irrelevant for trends. If the elements can be partitioned by key and the memory is enough, an exact count per partition with Kafka Streams or Flink is simpler and correct.'],
  ['t', 'A single key is extremely popular. Why does consistent hashing not help, and what does?', 'Hashing distributes many keys evenly, but one key always lands on the same server, no matter how many servers or virtual nodes there are. If an article or a star’s profile is responsible for 30 % of the requests, that server is overloaded while the others are idle. Adding servers does not change this.\nFor reading, a small local cache in each instance with a life of a few seconds helps most: from 100,000 requests per second there remain one per instance and interval. Or I store the value under several keys, key#0 to key#9, on different servers, and read a random one. For writing, for example a counter, I split it into parts, each writer increases a random one, and reading adds them up. First you must recognise it: Redis has the option hotkeys, or one counts samples in the client. Then the rule can be applied only to these keys.'],
  ['t', 'How do you test such building blocks sensibly?', 'I test properties rather than individual values. Hash ring: with 100,000 keys no server deviates by more than 15 %; when one is added, keys move only to the new one; when one is removed, only its keys move; replicas are always different servers. Bloom filter: no false negative for all added keys, and the error rate for others is near the calculated one, with a fixed seed so that the test is stable.\nSnowflake: eight threads create 80,000 ids without duplicates; with an injected clock I test the overflow of the counter, a small and a large jump back. Token bucket: also with an injected clock, for random request times the number permitted is never above capacity + rate × duration, and after a long pause it is exactly the capacity. For the Redis version I start Redis with Testcontainers and let several threads compete. Nothing in these tests uses sleep.'],
  ['t', 'When do you use UUIDv4, UUIDv7, a sequence, or a Snowflake id?', 'With one relational database I take a sequence, in Hibernate with an allocation size of 50, because it is small, sorted and simple. If the client or several services should create ids before saving, for example for idempotency, I take UUIDv7: 128 bits, no coordination, sorted by time, thus good for the index. UUIDv4 I use when the id should not be guessable or reveal its creation time, such as for tokens in links, and accept the worse index behaviour.\nSnowflake is worthwhile with very many rows, where 8 instead of 16 bytes count in every index and foreign key, and when the organisation can assign machine numbers. In PostgreSQL I store UUIDs in the uuid type, not as text. Internally a number and externally an additional random id is also a good combination. An id never replaces the authorisation check, no matter how random it is.'],
  ['t', 'What is a HyperLogLog, and why does it need so little memory?', 'It estimates the number of different elements. Each element is hashed to random-looking bits. Among n different values the longest run of leading zeros is about log₂ n, so one only needs to remember this maximum, a number below 64. Since a single maximum varies widely, the first bits of the hash choose one of, for example, 16,384 registers, each with its own maximum, and a corrected harmonic mean gives the result.\n16,384 registers of 6 bits are 12 KB, with a standard error of about 0.8 %, regardless of whether a million or a billion elements come. Repeated elements change nothing, since their hash is the same. Two sketches are merged by the maximum per register, so daily visitors can be combined into weekly ones without counting twice. In Redis these are PFADD, PFCOUNT and PFMERGE. You cannot query whether a particular element was in it, or list the elements.'],
  ['c', 'Token bucket', 'Write `class Bucket` with `Bucket(long capacity, long tokensPerSecond)` (starts full at time 0), `boolean take(int n, long nowNanos)`: takes n tokens if there are enough, otherwise none, and `long waitNanos(int n, long nowNanos)`: how many nanoseconds until n tokens are there (0 if already; −1 if n > capacity), **without** taking any. `nowNanos` may go backwards: then nothing flows in. Calculate exactly with integers: no token may be lost through rounding (hint: count in billionths of a token).', `class Bucket {
    private final long capacity, rate;
    private long tokens, last;
    Bucket(long capacity, long tokensPerSecond) { this.capacity = capacity; this.rate = tokensPerSecond; tokens = capacity; }
    boolean take(int n, long nowNanos) {
        tokens += (nowNanos - last) / 1_000_000_000 * rate;
        last = nowNanos;
        if (tokens < n) return false;
        tokens -= n;
        return true;
    }
    long waitNanos(int n, long nowNanos) { return 0; }
}`, `long s = 1_000_000_000L;
Bucket b = new Bucket(5, 1);
for (int i = 0; i < 5; i++) checkEq(true, b.take(1, 0), "burst " + i);
checkEq(false, b.take(1, 0), "empty");
checkEq(s, b.waitNanos(1, 0), "one second");
checkEq(false, b.take(1, s / 2), "half a token");
checkEq(s / 2, b.waitNanos(1, s / 2), "half a second");
checkEq(true, b.take(1, s), "the half ones are added up");
checkEq(false, b.take(3, 3 * s), "only 2 there");
checkEq(true, b.take(2, 3 * s), "a refused request takes nothing");
checkEq(0L, b.waitNanos(5, 100 * s), "full again");
checkEq(-1L, b.waitNanos(6, 100 * s), "never possible");
checkEq(true, b.take(5, 100 * s), "capacity");
checkEq(false, b.take(1, 100 * s), "no more than the capacity");
checkEq(false, b.take(1, 50 * s), "clock went back");
checkEq(true, b.take(1, 101 * s), "one second after 100");
Bucket f = new Bucket(10, 3);
f.take(10, 0);
int ok = 0;
for (long t = 1; t <= 10_000; t++) if (f.take(1, t * 1_000_000)) ok++;
checkEq(30, ok, "3 per second for 10 seconds, asked every millisecond");`, `class Bucket {
    private static final long UNIT = 1_000_000_000L;
    private final long capacity, rate;
    private long level, last;
    Bucket(long capacity, long tokensPerSecond) {
        this.capacity = capacity;
        this.rate = tokensPerSecond;
        level = capacity * UNIT;
    }
    private void refill(long now) {
        if (now <= last) return;
        long missing = capacity * UNIT - level;
        long elapsed = now - last;
        level = elapsed >= Math.ceilDiv(missing, rate) ? capacity * UNIT : level + elapsed * rate;
        last = now;
    }
    synchronized boolean take(int n, long nowNanos) {
        refill(nowNanos);
        if (level < n * UNIT) return false;
        level -= n * UNIT;
        return true;
    }
    synchronized long waitNanos(int n, long nowNanos) {
        if (n > capacity) return -1;
        refill(nowNanos);
        return Math.max(0, Math.ceilDiv(n * UNIT - level, rate));
    }
}`],
  ['c', 'Id generator', 'Write `class Ids` with `Ids(int machine, java.util.function.LongSupplier clock)` (machine 0–1023, otherwise `IllegalArgumentException`) and `long next()`: `time << 22 | machine << 12 | sequence`, where time is the value of the clock. Several ids in the same millisecond differ in the sequence (from 0). After 4,096 ids in one millisecond, query the clock until it goes on. If the clock goes back, continue with the last time (the ids must always increase). Thread-safe.', `class Ids {
    private final int machine; private final java.util.function.LongSupplier clock;
    private long last, sequence;
    Ids(int machine, java.util.function.LongSupplier clock) { this.machine = machine; this.clock = clock; }
    long next() {
        long now = clock.getAsLong();
        if (now == last) sequence++; else sequence = 0;
        last = now;
        return now << 22 | machine << 12 | sequence;
    }
}`, `long[] t = {1000};
Ids g = new Ids(5, () -> t[0]);
long a = g.next(), b = g.next();
checkEq(1000L << 22 | 5L << 12, a, "layout");
checkEq(a + 1, b, "sequence");
t[0] = 1001;
checkEq(1001L << 22 | 5L << 12, g.next(), "a new millisecond starts at 0");
t[0] = 990;
long c = g.next();
checkEq(1001L << 22 | 5L << 12 | 1, c, "clock went back: continue with the last time");
int[] asked = {0};
Ids h = new Ids(1023, () -> 5 + asked[0]++ / 5000);
long prev = -1;
Set<Long> seen = new HashSet<>();
boolean up = true;
for (int i = 0; i < 20_000; i++) { long id = h.next(); up &= id > prev; prev = id; seen.add(id); }
checkEq(true, up, "always increasing, also when the sequence overflows");
checkEq(20_000, seen.size(), "no duplicates");
checkEq(true, seen.stream().allMatch(x -> (x >>> 12 & 1023) == 1023), "the machine is never damaged by the sequence");
int errors = 0;
for (int m : new int[]{-1, 1024}) try { new Ids(m, () -> 0); } catch (IllegalArgumentException e) { errors++; }
checkEq(2, errors, "machine 0–1023");`, `class Ids {
    private final long machine;
    private final java.util.function.LongSupplier clock;
    private long last = -1, sequence;
    Ids(int machine, java.util.function.LongSupplier clock) {
        if (machine < 0 || machine > 1023) throw new IllegalArgumentException("machine " + machine);
        this.machine = machine;
        this.clock = clock;
    }
    synchronized long next() {
        long now = Math.max(last, clock.getAsLong());
        if (now == last) {
            sequence = (sequence + 1) & 4095;
            if (sequence == 0) while ((now = clock.getAsLong()) <= last) Thread.onSpinWait();
        } else sequence = 0;
        last = now;
        return now << 22 | machine << 12 | sequence;
    }
}`],
  ['c', 'Bloom filter', 'Write `class Bloom` with `Bloom(int bits, int hashes)`, `void add(String s)`, `boolean mightContain(String s)`, `Bloom merge(Bloom other)`: a **new** filter that contains both (different sizes → `IllegalArgumentException`), and `static int bitsFor(int n, double p)`: `ceil(−n · ln p / (ln 2)²)`. No false negatives; with the calculated size and 7 hashes the error rate must be near 1 %. `String.hashCode()` alone is not enough: mix it.', `class Bloom {
    private final boolean[] bits; private final int hashes;
    Bloom(int bits, int hashes) { this.bits = new boolean[bits]; this.hashes = hashes; }
    void add(String s) { bits[Math.abs(s.hashCode()) % bits.length] = true; }
    boolean mightContain(String s) { return bits[Math.abs(s.hashCode()) % bits.length]; }
    Bloom merge(Bloom other) { return this; }
    static int bitsFor(int n, double p) { return n; }
}`, `checkEq(9586, Bloom.bitsFor(1000, 0.01), "size for 1 %");
checkEq(143776, Bloom.bitsFor(10_000, 0.001), "size for 0.1 %");
Bloom b = new Bloom(Bloom.bitsFor(20_000, 0.01), 7);
checkEq(false, b.mightContain("x"), "empty");
for (int i = 0; i < 20_000; i++) b.add("key" + i);
int missed = 0, wrong = 0;
for (int i = 0; i < 20_000; i++) { if (!b.mightContain("key" + i)) missed++; if (b.mightContain("other" + i)) wrong++; }
checkEq(0, missed, "no false negatives");
check(wrong > 60 && wrong < 400, "error rate near 1 %, was " + wrong / 200.0 + " %");
b.add("polygenelubricants");
checkEq(true, b.mightContain("polygenelubricants"), "hashCode is Integer.MIN_VALUE");
Bloom x = new Bloom(1000, 3), y = new Bloom(1000, 3);
x.add("ana"); y.add("ben");
Bloom z = x.merge(y);
checkEq(true, z.mightContain("ana") && z.mightContain("ben"), "merged");
checkEq(false, x.mightContain("ben"), "the original is unchanged");
boolean refused = false;
try { x.merge(new Bloom(999, 3)); } catch (IllegalArgumentException e) { refused = true; }
checkEq(true, refused, "different sizes");`, `class Bloom {
    private final java.util.BitSet bits;
    private final int size, hashes;
    Bloom(int bits, int hashes) {
        this.size = bits;
        this.hashes = hashes;
        this.bits = new java.util.BitSet(bits);
    }
    private static long mix(String s) {
        long h = 7;
        for (int i = 0; i < s.length(); i++) h = h * 1_000_003 + s.charAt(i);
        h = (h ^ h >>> 30) * 0xbf58476d1ce4e5b9L;
        h = (h ^ h >>> 27) * 0x94d049bb133111ebL;
        return h ^ h >>> 31;
    }
    private int index(long h, int i) { return Math.floorMod((int) h + (long) i * (int) (h >>> 32), size); }
    void add(String s) {
        long h = mix(s);
        for (int i = 0; i < hashes; i++) bits.set(index(h, i));
    }
    boolean mightContain(String s) {
        long h = mix(s);
        for (int i = 0; i < hashes; i++) if (!bits.get(index(h, i))) return false;
        return true;
    }
    Bloom merge(Bloom other) {
        if (size != other.size || hashes != other.hashes) throw new IllegalArgumentException("different filters");
        Bloom out = new Bloom(size, hashes);
        out.bits.or(bits);
        out.bits.or(other.bits);
        return out;
    }
    static int bitsFor(int n, double p) { return (int) Math.ceil(-n * Math.log(p) / (Math.log(2) * Math.log(2))); }
}`],
],
'hld-roadmap-designs': [
  ['m', 'What is the hard part of ticket booking?', ['Storing the images', 'Selling a seat only once and combining it with the payment', 'The login', 'Sorting the events'], 1, 'Many people compete for the same row, and the payment is an external system.'],
  ['m', 'How is a seat held safely with several application instances?', ['With a conditional UPDATE that checks the status', 'With `synchronized`', 'With SELECT, then UPDATE without a condition', 'With a static map'], 0, 'The number of changed rows says who was first.'],
  ['m', 'The payment succeeds, but the hold has expired and the seat is sold. What happens?', ['The seat is sold twice', 'Nothing', 'An automatic refund', 'The other customer loses the seat'], 2, 'The compensation step of the saga.'],
  ['m', 'What does a virtual waiting room achieve?', ['It shows advertising', 'It encrypts the queue', 'It reserves seats', 'It admits only as many people as the system can bear'], 3, 'The rush at the start of sales is thus kept away from the database.'],
  ['m', 'How many codes do seven base-62 characters allow?', ['About 3.5 million', 'About 3.5 trillion', 'About 62 million', 'Unlimited'], 1, '62⁷ ≈ 3.5 · 10¹².'],
  ['m', 'Why does a URL shortener that wants statistics answer with 302 rather than 301?', ['Browsers store 301 permanently and no longer ask', '302 is faster', '301 is not allowed for GET', '302 hides the address'], 0, 'Further clicks would no longer reach the server.'],
  ['m', 'What orders messages within a conversation most reliably?', ['The clock of the sender', 'The clock of the recipient', 'A consecutive number per conversation', 'The length of the message'], 2, 'Clocks of different devices differ.'],
  ['m', 'When may a chat server confirm a message to the sender?', ['Immediately on arrival', 'After the push notification', 'When the recipient has read it', 'After it has been stored'], 3, 'Otherwise a crash could lose a confirmed message.'],
  ['m', 'A debit request runs into a timeout. Which state is right?', ['FAILED', 'UNKNOWN, clarified by a status query', 'PAID', 'CANCELLED'], 1, 'The bank may have executed it.'],
  ['m', 'What does an idempotency key bring about?', ['A repeated request has no second effect', 'Encryption of the amount', 'Faster payments', 'A shorter address'], 0, 'The stored answer of the first request is returned.'],
  ['m', 'Same idempotency key, but a different amount: what should the server do?', ['Debit the new amount', 'Debit both', 'Refuse with an error', 'Ignore the key'], 2, 'It is evidently a programming error of the client; a hash of the request reveals it.'],
  ['m', 'Why does the ad click pipeline additionally store the raw data?', ['For the backup of Kafka', 'Because Flink requires it', 'For faster dashboards', 'For an exact recount, for example for the invoice'], 3, 'Late events and errors in the stream can thus be corrected.'],
  ['m', 'What is a watermark in stream processing?', ['A protection of images', 'An assumption up to which event time everything has arrived', 'The maximum memory', 'An id per event'], 1, 'It decides when a window is closed.'],
  ['m', 'News feed: why not push for an account with ten million followers?', ['One post would cause ten million writes', 'It is not permitted', 'The followers do not read it', 'Redis cannot store lists'], 0, 'Such posts are fetched and merged when reading.'],
  ['m', 'Which disadvantage does OFFSET have for paging through a feed?', ['It is not supported', 'It returns random rows', 'New posts shift the pages, and skipped rows are still read', 'It requires a lock'], 2, 'A cursor with the last id avoids both.'],
  ['m', 'Where does a rate limiter best sit?', ['In the database', 'In the browser', 'Behind the business logic', 'At the gateway, before expensive work'], 3, 'Refused requests should cost as little as possible.'],
  ['m', 'How does the recipient check that a webhook is genuine?', ['By the User-Agent', 'By an HMAC signature over timestamp and body', 'By the IP address alone', 'By the order'], 1, 'Only someone with the shared secret can calculate it; the timestamp prevents replay.'],
  ['m', 'Which attack threatens a service that calls URLs registered by customers?', ['SSRF', 'SQL injection', 'XSS', 'Clickjacking'], 0, 'The customer could register an internal address; private ranges must be blocked.'],
  ['m', 'Why does each webhook customer need a separate limit or queue?', ['For billing', 'Because of the signature', 'So that a slow server does not hold up the others', 'For the order across all customers'], 2, 'The bulkhead principle.'],
  ['m', '“#monday” is frequent each week. How do you recognise real trends?', ['By the absolute number', 'Alphabetically', 'By the length', 'By comparing with the usual value'], 3, 'What counts is the deviation from what is expected.'],
  ['o', `String d = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
long n = 3844 + 62 * 10 + 61;
String s = "";
while (n > 0) { s = d.charAt((int) (n % 62)) + s; n /= 62; }
System.out.println(s);`, ['1aZ', 'Za1', '1az', '10Z'], 0, '3844 = 62²: the digits are 1, 10 = a and 61 = Z.'],
  ['o', `Map<String, String> byKey = new HashMap<>();
int[] debits = {0};
for (String key : List.of("k1", "k1", "k2", "k1"))
  byKey.computeIfAbsent(key, k -> "p" + ++debits[0]);
System.out.println(debits[0] + " " + byKey.get("k1"));`, ['4 p4', '2 p1', '2 p2', '1 p1'], 1, 'Repeated keys return the stored result; only two debits are made.'],
  ['o', `java.util.concurrent.ConcurrentHashMap<String, String> seat = new java.util.concurrent.ConcurrentHashMap<>(Map.of("A7", "FREE"));
System.out.println(seat.replace("A7", "FREE", "ana") + " " + seat.replace("A7", "FREE", "ben") + " " + seat);`, ['true true {A7=ben}', 'false false {A7=FREE}', 'true false {A7=ana}', 'true false {A7=ben}'], 2, 'replace with an expected value is the counterpart of UPDATE … WHERE status = FREE.'],
  ['o', `List<Long> feed = new ArrayList<>(List.of(50L, 40L, 30L, 20L, 10L));
List<Long> p1 = feed.stream().limit(2).toList();
feed.addFirst(60L);
List<Long> offset = feed.stream().skip(2).limit(2).toList();
List<Long> cursor = feed.stream().filter(id -> id < p1.getLast()).limit(2).toList();
System.out.println(offset + " " + cursor);`, ['[30, 20] [30, 20]', '[30, 20] [40, 30]', '[40, 30] [20, 10]', '[40, 30] [30, 20]'], 3, 'With an offset, 40 appears twice because of the new post; the cursor is stable.'],
  ['o', `Set<String> seen = new HashSet<>();
Map<Integer, Integer> perMinute = new TreeMap<>();
String[][] clicks = {{"a", "10"}, {"b", "61"}, {"a", "10"}, {"c", "59"}, {"d", "119"}};
for (String[] c : clicks)
  if (seen.add(c[0])) perMinute.merge(Integer.parseInt(c[1]) / 60, 1, Integer::sum);
System.out.println(perMinute);`, ['{0=2, 1=2}', '{0=3, 1=2}', '{0=2, 1=1}', '{0=1, 1=3}'], 0, 'The duplicate a is ignored, and c counts by its event time, although it arrives after b.'],
  ['o', `Deque<Integer> slots = new ArrayDeque<>();
int sum = 0;
StringBuilder sb = new StringBuilder();
for (int n : new int[]{5, 1, 1, 1, 9}) {
  slots.add(n); sum += n;
  if (slots.size() > 3) sum -= slots.poll();
  sb.append(sum).append(' ');
}
System.out.println(sb.toString().trim());`, ['5 6 7 8 17', '5 6 7 3 11', '5 6 7 2 10', '5 1 1 1 9'], 1, 'The oldest slot leaves the window of three each time.'],
  ['o', `double monday = (1000 - 900) / Math.sqrt(900);
double quake = (50 - 4) / Math.sqrt(4);
System.out.println((monday > quake) + " " + Math.round(quake));`, ['true 23', 'true 46', 'false 23', 'false 12'], 2, 'Measured against the usual value, 50 instead of 4 is far more unusual than 1000 instead of 900.'],
  ['o', `long delay = 60, total = 0;
int attempts = 0;
while (total + delay <= 24 * 3600) { total += delay; delay = Math.min(delay * 5, 4 * 3600); attempts++; }
System.out.println(attempts + " " + total / 3600);`, ['24 24', '5 14', '4 2', '9 22'], 3, 'The pauses are 1, 5, 25 and 125 minutes, then 4 hours five times: 156 + 1200 minutes are 22.6 hours.'],
  ['o', `PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(b[0], a[0]));
long[][] lists = {{98, 77}, {95, 80}, {60}};
for (int i = 0; i < 3; i++) pq.add(new long[]{lists[i][0], i, 0});
StringBuilder sb = new StringBuilder();
while (sb.length() < 9) {
  long[] t = pq.poll();
  sb.append(t[0]).append(' ');
  int l = (int) t[1], next = (int) t[2] + 1;
  if (next < lists[l].length) pq.add(new long[]{lists[l][next], l, next});
}
System.out.println(sb.toString().trim());`, ['98 95 80', '98 77 95', '98 95 60', '60 77 80'], 0, 'Merging sorted lists with a heap: the feed of a user from several sources.'],
  ['o', `long held = 600, now = 600;
boolean free = held <= now;
boolean confirm = held > now;
System.out.println(free + " " + confirm);`, ['true true', 'true false', 'false true', 'false false'], 1, 'At the limit exactly one of the two may hold, otherwise two people get the seat.'],
  ['o', `Map<String, Long> ledger = new TreeMap<>();
Object[][] entries = {{"customer", -4500L}, {"merchant", 4400L}, {"fees", 100L}, {"merchant", -4400L}, {"bank", 4400L}};
long sum = 0;
for (Object[] e : entries) { ledger.merge((String) e[0], (Long) e[1], Long::sum); sum += (Long) e[1]; }
System.out.println(sum + " " + ledger.get("merchant") + " " + ledger.get("fees"));`, ['100 4400 100', '4500 0 100', '0 0 100', '0 4400 0'], 2, 'In double-entry bookkeeping the sum of all entries is always 0.'],
  ['o', `long last = 4711;
List<Long> stored = List.of(4709L, 4710L, 4711L, 4712L, 4713L);
System.out.println(stored.stream().filter(s -> s > last).toList());`, ['[4709, 4710]', '[4711, 4712, 4713]', '[]', '[4712, 4713]'], 3, 'After reconnecting, the client fetches everything after the last number it knows.'],
  ['t', 'Design a ticket booking system. What are the main points?', 'Functions: show events and seat map, hold a seat, pay, cancel. Load: normally small, at the start of sales a hundred thousand requests per second for one event. The hard part is that a seat is sold only once, together with an external payment. I hold a seat with a conditional UPDATE that only succeeds if it is free or its hold has expired; the number of changed rows decides. With several seats, in one transaction and in fixed order against deadlocks.\nThe booking is a saga: HELD, PAID, CONFIRMED; if the payment comes too late, an automatic refund. The payment runs with an idempotency key, and the result also arrives as a webhook, so a crash is recoverable. A waiting room in Redis limits the influx, the seat map comes from a cache a few seconds old. Expired holds become free through the condition itself, a job only tidies up. One PostgreSQL is enough, sharded by event if necessary.'],
  ['t', 'How does a URL shortener work, and how do you scale it?', 'Creating: I check the address, get a unique number from a Snowflake generator or from ranges of a sequence, and encode it in base 62; seven characters are enough for 3.5 trillion. Custom aliases use the same column with a unique index; on conflict the user gets a message. If codes must not be guessable, I scramble the number or use random codes with a retry.\nReading is a hundred times more frequent: first Redis, then the database by primary key, answer 302 so that each click is counted and the target remains changeable. Code and target hardly ever change, so replicas and caches in several regions are simple. Click events go to Kafka and are aggregated there. The expiry date is checked on reading. In addition: protection against misuse with a rate limit, a blocklist for malicious targets, and negative results in the cache for unknown codes.'],
  ['t', 'Design a chat for millions of simultaneous users.', 'Each device holds a WebSocket to one of many gateway servers; a registry in Redis stores user, device and server with a heartbeat. The sender transmits a message with its own id. The chat service stores it, assigns the next number in the conversation, confirms, and forwards it through Kafka or Pub/Sub to the gateways of the recipients. Offline devices receive a push notification and on reconnecting fetch everything after their last known number.\nHistory lies in Cassandra, partitioned by conversation and time bucket. Order applies only within a conversation. Delivery is at least once; the device removes duplicates by message id. Read positions are stored per device and conversation, as one number. Large groups are not distributed individually, members load the messages. If a gateway server fails, thousands of clients reconnect, so they wait a random time. Presence is approximate and expires by TTL.'],
  ['t', 'How do you guarantee that a customer is not debited twice?', 'The client creates an idempotency key per payment intent, not per attempt. The server first inserts it with a unique index into the payment table, together with a hash of the request. If the row already exists, it returns the stored result; if the first request is still running, it answers 409 or lets the client wait; if the hash differs, it is an error. The same key goes to the bank, which protects the next section.\nA timeout from the bank leads to the state UNKNOWN. A job then queries the status, and only a clear answer changes the state. State transitions are conditional updates, for example from PENDING to PAID only once, even if webhook and query arrive simultaneously. All movements are in a ledger with double entries that is only added to. Every day I compare it with the bank’s statement, because this is the only check that also finds errors in my own logic.'],
  ['t', 'Push or pull for a news feed?', 'With push, a post is written into the prepared lists of all followers. Opening the feed is then a single read from Redis, which fits, since reading is about a hundred times more frequent than writing. But an account with millions of followers causes enormous amounts of writing, and much of it is for people who never look. With pull, the feed is put together on opening: no waste, but slow with many followed accounts.\nI combine: push for normal authors, pull for the few very large ones, and merging on reading. Inactive users get no prepared feed; it is built on their return. Only ids are stored, limited to several hundred; contents come in a bulk query from the cache, and deleted or blocked posts are filtered out there. Paging uses a cursor. A ranking stage scores the candidates. A delay of a few seconds is acceptable, only one’s own post should appear immediately.'],
  ['t', 'How do you deliver webhooks reliably?', 'The event is written to an outbox in the same transaction as the change and published from there to a queue. Workers send it with a short timeout; only 2xx counts as success. Failures are repeated with growing pauses and random variation over one to three days; after that the event is marked as failed, the customer is informed, and can trigger it again. Each customer has a limit of parallel deliveries, and an endpoint that fails permanently is paused, so the others are not delayed.\nDelivery is at least once and not strictly in order, and the documentation says so: each event has an id and a creation time, and the receiver ignores known ids. The request is signed with HMAC over timestamp and body, and secrets can be changed with an overlap. Because the URLs come from customers, I resolve the name, block private and local addresses, allow no redirects to them, and send from a separate network.'],
  ['t', 'Design a system that shows the top ten hashtags of the last hour.', 'Posts go to Kafka, partitioned by hashtag. A stream processor counts per hashtag and minute and keeps the sum of the last 60 minutes by adding the new minute and subtracting the oldest. Each partition determines its ten best with a min-heap, a final step merges them; this is exact, since each hashtag is counted in only one partition. Very frequent hashtags would overload one partition, so I count locally in advance and send only partial sums. The result goes to Redis every few seconds, and all clients read it from there.\nIf there are too many different ones, I use a Count-Min sketch per minute plus a heap. For “trending” I compare with the usual value at this time of the week, otherwise the same words are always at the top. Against manipulation I count different users with HyperLogLog and leave out suspicious accounts. A delay of ten seconds is acceptable.'],
  ['t', 'Why does an ad click system need both stream processing and a batch recount?', 'The dashboard should show clicks within a minute; for this the stream counts by event time in minute windows, removes duplicates by click id, and closes a window as soon as the watermark has passed. Events that come later, for example from phones that were offline, are missing, and the store for known ids covers only a limited period. The numbers are therefore very good but not final.\nInvoices, however, need exact and traceable numbers. So all raw events are stored unchanged in object storage, and at night a batch job counts again, with all late events, complete deduplication, and the results of fraud detection. Differences are corrected and monitored; a large deviation indicates an error. The same raw data permits a recount after a bug. With a Kappa architecture the recount uses the same stream code on the stored log, which avoids two implementations.'],
  ['t', 'Which patterns recur across these ten designs?', 'First, races are decided by the database, with a conditional UPDATE or a unique index: seat, URL alias, idempotency key. Second, everything that leaves the database goes through an outbox and is delivered at least once, so receivers must be idempotent: payment, webhooks, clicks, chat. Third, order is needed only per key: per conversation, per payment, per ad; everything else runs in parallel, which partitions provide.\nFourth, what is read often is prepared: feed lists, redirects, top lists. Fifth, one distinguishes between fast and approximate for the display and slow and exact for money. Sixth, a single very popular key breaks every distribution and must be split or cached. With these patterns I ask in a new task: where is there competition, what must not be lost, what is the ratio of reading to writing, and how old may data be? The answers lead to the design.'],
  ['t', 'How do you choose the technology stack in such an interview without it sounding like a list of names?', 'I start with what is sufficient: Spring Boot, PostgreSQL, Redis, and Kafka if something must happen asynchronously. Each further technology I tie to a number or a property: ClickHouse because the dashboard aggregates billions of rows; Cassandra because the chat writes hundreds of thousands of messages per second and always reads by conversation; Flink because event time and state are needed. And I name the price: another system to operate, no joins, another consistency.\nI also say what I leave out: for 200 bookings per second no sharding is needed. For the choice between similar ones I give one reason, for example Kafka rather than RabbitMQ since several consumers read the same events and should be able to replay them. I say honestly which of them I have used. If the interviewer’s company uses something else, the pattern remains the same, and only the name is exchanged.'],
  ['c', 'Seats with a hold', 'Write `class Seats` with `Seats(java.util.List<String> ids, long ttl)`; `boolean hold(String user, java.util.List<String> wanted, long now)`: hold **all or none** (free, expired, or already held by the same user, which renews; unknown seat → false); `boolean confirm(String user, java.util.List<String> wanted, long now)`: SOLD if the user holds all of them and none has expired, otherwise change nothing; `long free(long now)`: number of seats that can be held. A hold applies while `now < start + ttl`. Thread-safe.', `class Seats {
    private final java.util.Map<String, String> heldBy = new java.util.HashMap<>();
    private final java.util.List<String> ids;
    Seats(java.util.List<String> ids, long ttl) { this.ids = ids; }
    boolean hold(String user, java.util.List<String> wanted, long now) {
        for (String s : wanted) { if (heldBy.containsKey(s)) return false; heldBy.put(s, user); }
        return true;
    }
    boolean confirm(String user, java.util.List<String> wanted, long now) { return true; }
    long free(long now) { return ids.size() - heldBy.size(); }
}`, `Seats s = new Seats(List.of("A1", "A2", "A3", "A4"), 100);
checkEq(4L, s.free(0), "all free");
checkEq(true, s.hold("ana", List.of("A1", "A2"), 0), "ana");
checkEq(false, s.hold("ben", List.of("A3", "A2"), 10), "A2 is taken");
checkEq(2L, s.free(10), "all or none: A3 must stay free");
checkEq(false, s.hold("ben", List.of("A3", "Z9"), 10), "unknown seat");
checkEq(2L, s.free(10), "nothing held");
checkEq(false, s.confirm("ben", List.of("A1"), 20), "not his seat");
checkEq(true, s.hold("ana", List.of("A2"), 50), "renew");
checkEq(true, s.hold("ben", List.of("A1"), 100), "A1 has expired");
checkEq(false, s.hold("ben", List.of("A2"), 100), "A2 was renewed");
checkEq(false, s.confirm("ana", List.of("A2", "A1"), 101), "A1 no longer belongs to ana");
checkEq(true, s.confirm("ana", List.of("A2"), 149), "in time");
checkEq(false, s.confirm("ben", List.of("A1"), 200), "expired exactly now");
checkEq(false, s.hold("eve", List.of("A2"), 9999), "sold stays sold");
checkEq(3L, s.free(9999), "A2 is sold");
Seats r = new Seats(List.of("X", "Y"), 1000);
java.util.concurrent.atomic.AtomicInteger won = new java.util.concurrent.atomic.AtomicInteger();
Thread[] ts = new Thread[8];
for (int i = 0; i < 8; i++) { String u = "u" + i; List<String> w = i % 2 == 0 ? List.of("X", "Y") : List.of("Y", "X"); ts[i] = new Thread(() -> { for (int k = 0; k < 200; k++) if (r.hold(u, w, 0)) { won.incrementAndGet(); break; } }); }
for (Thread t : ts) t.start();
for (Thread t : ts) t.join();
checkEq(1, won.get(), "one winner under contention");`, `class Seats {
    private record State(String user, long until, boolean sold) {}
    private static final State FREE = new State("", Long.MIN_VALUE, false);
    private final java.util.Map<String, State> seats = new java.util.HashMap<>();
    private final long ttl;
    Seats(java.util.List<String> ids, long ttl) {
        this.ttl = ttl;
        for (String id : ids) seats.put(id, FREE);
    }
    synchronized boolean hold(String user, java.util.List<String> wanted, long now) {
        for (String id : wanted) {
            State s = seats.get(id);
            if (s == null || s.sold() || s.until() > now && !s.user().equals(user)) return false;
        }
        for (String id : wanted) seats.put(id, new State(user, now + ttl, false));
        return true;
    }
    synchronized boolean confirm(String user, java.util.List<String> wanted, long now) {
        for (String id : wanted) {
            State s = seats.get(id);
            if (s == null || s.sold() || s.until() <= now || !s.user().equals(user)) return false;
        }
        for (String id : wanted) seats.put(id, new State(user, 0, true));
        return true;
    }
    synchronized long free(long now) {
        return seats.values().stream().filter(s -> !s.sold() && s.until() <= now).count();
    }
}`],
  ['c', 'Short codes', 'Write `class Shortener` with `String shorten(String url)`: codes are consecutive numbers from 1 in base 62 (digits `0-9a-zA-Z`); the same URL gets the same code again; `boolean alias(String alias, String url)`: a custom code, false if it is taken; `String resolve(String code)`: URL or null. An automatically assigned code must never overwrite an alias: skip taken numbers. Example: after the alias `2`, the second URL gets code `3`.', `class Shortener {
    private final java.util.Map<String, String> urls = new java.util.HashMap<>();
    private long next = 1;
    String shorten(String url) { String code = Long.toString(next++, 36); urls.put(code, url); return code; }
    boolean alias(String alias, String url) { urls.put(alias, url); return true; }
    String resolve(String code) { return urls.get(code); }
}`, `Shortener s = new Shortener();
checkEq("1", s.shorten("http://a"), "first code");
checkEq(true, s.alias("2", "http://b"), "alias");
checkEq("3", s.shorten("http://c"), "2 is taken by an alias");
checkEq("http://b", s.resolve("2"), "alias not overwritten");
checkEq("1", s.shorten("http://a"), "the same URL, the same code");
checkEq("4", s.shorten("http://d"), "no number wasted");
checkEq(false, s.alias("3", "http://x"), "taken by an automatic code");
checkEq("http://c", s.resolve("3"), "unchanged");
checkEq(false, s.alias("2", "http://y"), "alias taken");
checkEq(null, s.resolve("nope"), "unknown");
String code = "";
for (int i = 5; i <= 62; i++) code = s.shorten("http://n/" + i);
checkEq("10", code, "62 in base 62");
Shortener t = new Shortener();
Set<String> codes = new HashSet<>();
for (int i = 1; i <= 5000; i++) { code = t.shorten("u" + i); codes.add(code); if (i == 61) checkEq("Z", code, "61"); if (i == 36) checkEq("A", code, "36"); }
checkEq(5000, codes.size(), "unique, upper and lower case differ");
checkEq("1iE", code, "5000 = 1·3844 + 18·62 + 40");
checkEq("u5000", t.resolve("1iE"), "resolved");`, `class Shortener {
    private static final String DIGITS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private final java.util.Map<String, String> urlOf = new java.util.HashMap<>(), codeOf = new java.util.HashMap<>();
    private long next = 1;
    private static String encode(long n) {
        StringBuilder sb = new StringBuilder();
        do { sb.append(DIGITS.charAt((int) (n % 62))); n /= 62; } while (n > 0);
        return sb.reverse().toString();
    }
    synchronized String shorten(String url) {
        String known = codeOf.get(url);
        if (known != null) return known;
        String code;
        do code = encode(next++); while (urlOf.putIfAbsent(code, url) != null);
        codeOf.put(url, code);
        return code;
    }
    synchronized boolean alias(String alias, String url) { return urlOf.putIfAbsent(alias, url) == null; }
    synchronized String resolve(String code) { return urlOf.get(code); }
}`],
  ['c', 'Payments with an idempotency key', 'Write `class Gateway` with `Gateway(java.util.function.LongFunction<Boolean> bank)`: the bank receives the amount and returns true (debited), false (declined), or throws a `RuntimeException` (timeout). `String pay(String key, long cents)`: `PAID`, `DECLINED` or `UNKNOWN`. The same key: return the stored state **without** calling the bank; the same key with a different amount: `IllegalArgumentException`. `void resolve(String key, boolean debited)`: turns UNKNOWN into PAID or DECLINED, and changes nothing in any other state.', `class Gateway {
    private final java.util.function.LongFunction<Boolean> bank;
    Gateway(java.util.function.LongFunction<Boolean> bank) { this.bank = bank; }
    String pay(String key, long cents) {
        try { return bank.apply(cents) ? "PAID" : "DECLINED"; }
        catch (RuntimeException e) { return pay(key, cents); }
    }
    void resolve(String key, boolean debited) { }
}`, `int[] calls = {0};
Gateway g = new Gateway(c -> {
  calls[0]++;
  if (c == 13 && calls[0] < 50) throw new IllegalStateException("timeout");
  return c < 1000;
});
checkEq("PAID", g.pay("k1", 500), "paid");
checkEq("PAID", g.pay("k1", 500), "repeated");
checkEq(1, calls[0], "only one debit");
checkEq("DECLINED", g.pay("k2", 5000), "declined");
checkEq("DECLINED", g.pay("k2", 5000), "declined stays declined");
checkEq(2, calls[0], "two calls");
checkEq("UNKNOWN", g.pay("k3", 13), "timeout is not a failure");
checkEq("UNKNOWN", g.pay("k3", 13), "do not try again blindly");
checkEq(3, calls[0], "three calls");
g.resolve("k3", true);
checkEq("PAID", g.pay("k3", 13), "clarified");
g.resolve("k3", false);
checkEq("PAID", g.pay("k3", 13), "a final state does not change");
g.resolve("k2", true);
checkEq("DECLINED", g.pay("k2", 5000), "nor does this one");
g.resolve("none", true);
boolean refused = false;
try { g.pay("k1", 501); } catch (IllegalArgumentException e) { refused = true; }
checkEq(true, refused, "same key, different amount");
checkEq(3, calls[0], "without calling the bank");
checkEq("PAID", g.pay("k1", 500), "k1 is unharmed");`, `class Gateway {
    private static class Payment {
        final long cents;
        String state = "UNKNOWN";
        Payment(long cents) { this.cents = cents; }
    }
    private final java.util.function.LongFunction<Boolean> bank;
    private final java.util.Map<String, Payment> payments = new java.util.concurrent.ConcurrentHashMap<>();
    Gateway(java.util.function.LongFunction<Boolean> bank) { this.bank = bank; }
    String pay(String key, long cents) {
        Payment fresh = new Payment(cents);
        Payment known = payments.putIfAbsent(key, fresh);
        if (known != null) {
            if (known.cents != cents) throw new IllegalArgumentException("key used for another amount");
            return known.state;
        }
        try {
            fresh.state = bank.apply(cents) ? "PAID" : "DECLINED";
        } catch (RuntimeException e) {
            fresh.state = "UNKNOWN";
        }
        return fresh.state;
    }
    void resolve(String key, boolean debited) {
        Payment p = payments.get(key);
        if (p != null && p.state.equals("UNKNOWN")) p.state = debited ? "PAID" : "DECLINED";
    }
}`],
],
'enterprise-architecture': [
  ['m', 'What does enterprise architecture look at?', ['The classes of an application', 'All applications of a company and their direction', 'One project', 'The network cables'], 1, 'Solution architecture covers one project, software architecture one application.'],
  ['m', 'Which two C4 diagrams are sufficient in most cases?', ['Context and container', 'Component and code', 'Code and context', 'Class and sequence'], 0, 'They show neighbours and separately running parts.'],
  ['m', 'What does Conway’s law say?', ['Load doubles every two years', 'Every system tends to disorder', 'Systems mirror the communication structure of the organisation', 'Nine women do not make a baby in one month'], 2, 'So team boundaries and system boundaries should fit together.'],
  ['m', 'A company needs an accounting system. It sells furniture. What is the usual advice?', ['Write it as microservices', 'Write it in Java', 'Extend the shop with it', 'Buy it: a generic domain'], 3, 'Effort of your own is worthwhile where you differ from competitors.'],
  ['m', 'What does an anti-corruption layer do?', ['It scans for viruses', 'It translates the model of a foreign system into your own', 'It encrypts data', 'It checks invoices for fraud'], 1, 'The peculiarities of the old system remain in the adapter.'],
  ['m', 'Which integration couples two applications most strongly?', ['A shared database', 'Events through Kafka', 'A nightly file', 'A versioned REST API'], 0, 'Every change to a table concerns both, without a contract.'],
  ['m', 'Which change to a response is compatible if clients ignore unknown fields?', ['Removing a field', 'Renaming a field', 'Adding an optional field', 'Changing long to string'], 2, 'Old readers simply do not look at it.'],
  ['m', 'What is a system of record?', ['A music archive', 'The oldest system', 'The backup server', 'The one leading source for a kind of data'], 3, 'Only it changes the data, others receive copies.'],
  ['m', 'How does data best reach the data warehouse from the production database?', ['Through large queries at noon', 'By change data capture', 'Through a shared connection pool', 'By manual export'], 1, 'It reads the transaction log and hardly burdens the database.'],
  ['m', 'What is crypto-shredding?', ['Deleting the key of a person so all copies become unreadable', 'Destroying hard disks', 'Hashing passwords', 'Compressing backups'], 0, 'This way deletion also reaches backups and event logs.'],
  ['m', 'What does zero trust demand?', ['No passwords', 'No external access at all', 'Every request is authenticated and authorised, even internally', 'One firewall per employee'], 2, 'The location in the network is not proof.'],
  ['m', 'User A opens `/orders/4711`, an order of user B, and sees it. Which check is missing?', ['TLS', 'The token check', 'Input validation', 'Authorisation on the object'], 3, 'Broken access control: the role is right, but the order belongs to another.'],
  ['m', 'What does the R in STRIDE stand for?', ['Replication', 'Repudiation', 'Recovery', 'Rate limiting'], 1, 'Someone denies having carried out an action; an audit log helps.'],
  ['m', 'What belongs in every ADR besides the decision?', ['Context, consequences and rejected alternatives', 'The complete source code', 'Names of the culprits', 'The hourly rates'], 0, 'Without them nobody can later judge whether the reason still applies.'],
  ['m', 'An accepted ADR is no longer valid. What do you do?', ['Delete it', 'Rewrite it', 'Write a new one that replaces the old one', 'Nothing'], 2, 'The history remains readable.'],
  ['m', 'What is a fitness function in architecture?', ['A load test for people', 'A formula for costs', 'A Java interface', 'An automatic test for an architectural property'], 3, 'For example that the domain does not depend on Spring.'],
  ['m', 'What does RTO describe?', ['How much data may be lost', 'How long the restoration may take', 'How often backups are made', 'How expensive the outage is'], 1, 'The loss of data is the RPO.'],
  ['m', 'A nightly backup is the only protection. What is the RPO in the worst case?', ['About 24 hours', '0', '5 minutes', 'One week'], 0, 'Everything since the last backup is lost.'],
  ['m', 'How does the strangler fig pattern replace an old system?', ['By a complete rewrite and a cut-over date', 'By copying the database', 'Function by function behind a proxy', 'By switching it off'], 2, 'Everything works at any time, and each step can be reversed.'],
  ['m', 'For what is OpenRewrite used in Java?', ['Monitoring', 'Deployment', 'Load tests', 'Automatic source code migration, such as to newer Java and Spring versions'], 3, 'Recipes change the code repeatably.'],
  ['o', `int systems = 30;
System.out.println(systems * (systems - 1) / 2 + " " + systems);`, ['435 30', '900 30', '870 30', '465 30'], 0, 'Point to point there can be 435 connections; through a broker, 30.'],
  ['o', `import java.util.*;
record Field(String type, boolean required) {}
public class Main {
  public static void main(String[] args) {
    var old = Map.of("id", new Field("long", true));
    var now = Map.of("id", new Field("long", true), "lang", new Field("string", false));
    boolean ok = now.entrySet().stream().allMatch(e -> old.containsKey(e.getKey()) || !e.getValue().required());
    System.out.println(ok);
  }
}`, ['false', 'true', 'It does not compile', 'NullPointerException'], 1, 'The new field is optional, so old requests remain valid.'],
  ['o', `List<String> layers = List.of("domain", "application", "adapter");
String[][] deps = {{"adapter", "application"}, {"domain", "adapter"}, {"application", "domain"}};
int bad = 0;
for (String[] d : deps) if (layers.indexOf(d[1]) > layers.indexOf(d[0])) bad++;
System.out.println(bad);`, ['0', '2', '1', '3'], 2, 'Only domain → adapter points outwards.'],
  ['o', `Map<String, String> owner = new TreeMap<>(Map.of("customer", "crm", "order", "shop"));
String[][] writes = {{"crm", "customer"}, {"shipping", "customer"}, {"shop", "order"}};
for (String[] w : writes) if (!owner.get(w[1]).equals(w[0])) System.out.println(w[0] + " must not write " + w[1]);`, ['crm must not write customer', 'shop must not write order', 'nothing is printed', 'shipping must not write customer'], 3, 'The CRM is the leading system for customers.'],
  ['o', `double perYear = 365.0 * 24;
System.out.println(Math.round(perYear * 0.001 * 10) / 10.0 + " " + Math.round(perYear * 0.0001 * 60));`, ['87.6 53', '8.8 53', '8.8 5', '0.9 526'], 1, '99.9 % allows 8.8 hours per year, 99.99 % only 53 minutes.'],
  ['o', `Function<Integer, Integer> old = c -> c >= 100 ? 10 : 0;
Function<Integer, Integer> fresh = c -> c > 100 ? 10 : 0;
List<Integer> diff = new ArrayList<>();
for (int c : new int[]{99, 100, 101}) if (!old.apply(c).equals(fresh.apply(c))) diff.add(c);
System.out.println(diff);`, ['[100]', '[]', '[99, 100]', '[100, 101]'], 0, 'A parallel run finds the difference exactly at the border.'],
  ['o', `Map<String, Set<String>> needs = new TreeMap<>();
needs.put("web", Set.of("name", "price"));
needs.put("app", Set.of("name", "stock"));
Set<String> offered = Set.of("name", "price", "id");
needs.forEach((who, f) -> System.out.print(who + "=" + offered.containsAll(f) + " "));`, ['app=true web=true', 'web=true app=false', 'app=false web=true', 'app=false web=false'], 2, 'A consumer contract: the app needs stock, which the provider no longer offers. TreeMap sorts by name.'],
  ['o', `import java.util.*;
enum Level { PUBLIC, INTERNAL, CONFIDENTIAL, PERSONAL }
public class Main {
  public static void main(String[] args) {
    List<Level> parts = List.of(Level.INTERNAL, Level.PERSONAL, Level.PUBLIC);
    System.out.println(Collections.max(parts) + " " + (Level.INTERNAL.compareTo(Level.CONFIDENTIAL) < 0));
  }
}`, ['PUBLIC true', 'PERSONAL false', 'INTERNAL true', 'PERSONAL true'], 3, 'A record takes the strictest class of its parts; enums compare by order of declaration.'],
  ['o', `String[] log = {"login ana", "pay ana 4111111111111111", "logout ana"};
for (String s : log) System.out.println(s.replaceAll("\\\\b\\\\d{12}(\\\\d{4})\\\\b", "****$1"));`, ['login ana\npay ana 4111111111111111\nlogout ana', 'login ana\npay ana ****1111\nlogout ana', 'login ana\npay ana ****\nlogout ana', 'pay ana ****1111'], 1, 'Card numbers are masked before they reach the log; group 1 keeps the last four digits.'],
  ['o', `int lastBackup = 2, failure = 17, restored = 20;
System.out.println("RPO " + (failure - lastBackup) + ", RTO " + (restored - failure));`, ['RPO 15, RTO 3', 'RPO 3, RTO 15', 'RPO 18, RTO 3', 'RPO 15, RTO 18'], 0, 'Loss since the backup at 2 o’clock: 15 hours; outage from 17 to 20 o’clock: 3 hours.'],
  ['o', `Map<String, String> routes = new HashMap<>(Map.of("/invoices", "new"));
StringBuilder sb = new StringBuilder();
for (String p : List.of("/orders", "/invoices", "/customers")) sb.append(routes.getOrDefault(p, "old")).append(' ');
routes.put("/customers", "new");
sb.append(routes.getOrDefault("/customers", "old"));
System.out.println(sb);`, ['old old old new', 'new new new new', 'old new old new', 'old new new new'], 2, 'The proxy sends everything to the old system that has not yet been replaced.'],
  ['o', `String[][] checks = {{"token", "ok"}, {"role", "ok"}, {"owner", "no"}, {"output", "ok"}};
String result = "200";
for (String[] c : checks) if (c[1].equals("no")) { result = c[0].equals("token") ? "401" : "403"; break; }
System.out.println(result);`, ['200', '401', '500', '403'], 3, 'Known but not permitted: 403. Without a valid token it would be 401.'],
  ['t', 'What is the difference between enterprise, solution, and software architecture?', 'Enterprise architecture considers the whole company: which capabilities it needs, which applications support them, where data is duplicated, what is to be replaced over the years. Its results are a target picture, principles, and a roadmap. Solution architecture designs one project across several systems: which are involved, how they communicate, how security and operation look, what it costs.\nSoftware architecture is the interior of an application: modules, layers, technologies, handling of transactions and errors. The levels influence each other: a company decision for a central login determines how each service checks tokens; and experience from the teams should flow back into the principles. In practice one person often covers two levels. Architects should stay close to the code, since otherwise their designs become detached from reality. As a senior engineer I am responsible for the third and contribute to the second.'],
  ['t', 'How do you determine boundaries between services or modules?', 'I start from the business: which capabilities exist, which processes, and where does the meaning of terms change? If “product” means description and images in the catalogue but weight and storage location in the warehouse, these are two bounded contexts. An event storming session with specialists shows the events and the natural breaks. Things that must change together in one transaction stay together.\nThen I check the boundaries: can one team implement a typical requirement alone? How many calls does a use case need across the border? Does each kind of data have exactly one owner? If changes regularly affect several modules, the cut is wrong. I first draw these boundaries as modules in one application and verify them with Spring Modulith or ArchUnit, because shifting them there is cheap. Separate services follow only when scaling, security, or independent releases demand it.'],
  ['t', 'How do you change an interface that ten other teams use?', 'If possible, compatibly: I only add optional fields and never change the meaning of existing ones. Then nothing needs coordination, provided that consumers ignore unknown fields. If a break is unavoidable, I use expand, migrate, contract: the new form is offered beside the old one, as a new field or a new version; consumers move over at their own pace; and when nobody uses the old one any longer, it is removed.\nFor that I need to know who the consumers are: identification by client id, metrics per version, and an owner for each contract. I announce the end with a date, set Deprecation and Sunset headers, and approach the remaining ones directly. Contract tests with Pact or Spring Cloud Contract show in my build which consumer a change would break. For events, a schema registry checks the compatibility, and since old events remain in the log, new consumers must be able to read them too.'],
  ['t', 'Who should own data in a company with many applications, and how do others get it?', 'For each kind of data there is one leading system, which alone changes it and guarantees its rules: customers in the CRM, orders in the shop. Others either query it through an API, if they need the current state, or keep a read-only copy that they maintain from events, if they need it often or should also work during a failure of the source. Copies are a little behind, and that must be acceptable for the use.\nWhat I avoid: several applications writing to the same tables, and writing the same information into two systems at once. Events are published reliably through an outbox or change data capture. For analyses, data flows into a warehouse or lakehouse, with a described schema and a contact in the domain. If there are already several sources, a master data process is needed that finds duplicates and determines which attribute comes from which system.'],
  ['t', 'Explain zero trust using a Java microservice as an example.', 'The service does not assume that a request is harmless because it comes from the internal network. It is an OAuth2 resource server with Spring Security: it checks signature, issuer, audience, and expiry of the token itself, even if the gateway has already done so. Between services, mTLS runs, so both sides know each other, and each has its own identity with the rights it needs.\nThen it authorises: may this role perform the operation, and does this object belong to the user or tenant? The database account can only access its own schema and cannot change tables; the schema migration uses a different one. Credentials come from a vault and are short-lived. Network policies allow only the necessary connections. All decisions are logged without secrets. So if one service is taken over, the attacker cannot simply move on. The price is more configuration, which a common template should relieve.'],
  ['t', 'What does a good Architecture Decision Record look like, and when do you write one?', 'One page in the repository, with a number and title in the form of a statement: “We use Kafka for order events”. Then the status, the context with the forces at work (five consumers, need for replay, team knows RabbitMQ), the decision, the consequences including the negative ones (operation is more demanding, only order per partition), and the alternatives with the reason for rejecting them. It is discussed in a pull request, so those affected can object.\nI write one when a decision is hard to reverse or affects several teams: storage, communication, authentication, splitting. Not for matters that a refactoring settles in an hour. An accepted ADR is not altered; if circumstances change, a new one replaces it. The benefit appears after a year: new colleagues understand why something is as it is, and one can check whether the reasons still hold instead of repeating the same discussion.'],
  ['t', 'How do you ensure that 20 teams follow architectural rules without slowing them down?', 'Few rules with a reason, and the way that follows them must be the easiest. So a platform team offers a template: a Spring Boot project with logging, metrics, security, pipeline, and deployment. Whoever uses it fulfils most requirements without thinking. Deviations are allowed if a team gives reasons and takes over operation.\nWhat can be tested, a test checks: ArchUnit for layers and forbidden dependencies, Spring Modulith for modules, scanners for vulnerabilities and licences, a compatibility check for schemas, and budgets for response times. New rules start as a warning, with a period for old code; ArchUnit can freeze existing violations. For real decisions there is a regular round open to all, which discusses ADRs, and which advises rather than approves. I measure the success by lead time and failure rates, not by the number of documents.'],
  ['t', 'How would you replace a 15-year-old Java monolith?', 'First the question of why: is it security, speed of change, or operation? Often it is sufficient to modernise it: newer Java and Spring versions with OpenRewrite, tests around the critical parts, modules with clear boundaries. If parts must be replaced, I do it with the strangler pattern: a proxy in front, then one function after the other, starting with one that is useful but not the riskiest. Unused functions, recognisable from access logs, are switched off.\nBefore replacing, characterisation tests record the current behaviour, including its peculiarities. In a parallel run both calculate, the old one counts, and differences are examined. Data is the hardest part: for each area one system is leading, and changes flow in one direction through change data capture. Every step can be switched back by a flag. I would avoid the big rewrite with a cut-over date, since for a long time it delivers nothing and must catch up with a moving target.'],
  ['t', 'What do RTO and RPO mean, and how do they influence the architecture?', 'The recovery time objective says how long a restoration may take; the recovery point objective how much data, measured as a period, may be lost. With nightly backups the RPO is up to 24 hours and the RTO the duration of restoring, perhaps several hours. With continuous archiving of the transaction log the RPO drops to minutes. With synchronous replication into a second zone it is practically zero, but each write waits for the second confirmation.\nThe values come from the business: what does an hour of downtime cost, and which data can be entered again? They may differ per system: the payment ledger needs a zero RPO, the recommendation engine can be recalculated. According to them I choose backup and restore, a standby database, a warm second region, or active operation in both. What matters is that restoration and switchover are practised regularly, since an untested backup is only a hope. The costs belong in the same table.'],
  ['t', 'Describe how you run a threat modelling session.', 'I invite the team and draw a container diagram with all data flows. On it we mark the trust boundaries: internet to gateway, our service to the payment provider, application to database, build server to production. Then we go through each flow across a boundary using STRIDE: could someone pretend to be another, change data, deny an action, read along, paralyse the system, or gain rights?\nFor each realistic threat we estimate likelihood and damage and choose: reduce with a measure, avoid by a different design, transfer, or consciously accept, with a name and date. Measures become normal tasks in the backlog, best with a test, for example that a foreign order yields 403. The result is a short table beside the diagram. I repeat it with larger changes, not annually by calendar. An hour is enough at the beginning, and mostly it is missing authorisation and logged secrets that come to light, not exotic attacks.'],
  ['c', 'Architecture test', 'Write `class Rules` with `static java.util.List<String> violations(java.util.Map<String, java.util.Set<String>> uses, java.util.List<String> layers)`. `uses`: package → packages it uses; the layer is the last part of the name after the dot (`order.domain` → `domain`), the module the first part. `layers` runs from the inside to the outside. Violations: (1) a layer uses one further out; (2) a **different module** is used and the target is not its `api` package. `api` is in no layer; whoever uses `x.api` is always allowed to, and `api` itself has no layer rule. Result `from -> to`, sorted, each once.', `class Rules {
    static java.util.List<String> violations(java.util.Map<String, java.util.Set<String>> uses, java.util.List<String> layers) {
        java.util.List<String> out = new java.util.ArrayList<>();
        uses.forEach((from, set) -> { for (String to : set) if (from.contains("domain")) out.add(from + " -> " + to); });
        return out;
    }
}`, `List<String> layers = List.of("domain", "application", "adapter");
checkEq(List.of(), Rules.violations(Map.of(), layers), "empty");
checkEq(List.of(), Rules.violations(Map.of("order.adapter", Set.of("order.application", "order.domain"), "order.application", Set.of("order.domain")), layers), "inwards is fine");
checkEq(List.of("order.domain -> order.adapter"), Rules.violations(Map.of("order.domain", Set.of("order.adapter")), layers), "outwards");
checkEq(List.of("order.application -> billing.domain"), Rules.violations(Map.of("order.application", Set.of("billing.domain", "billing.api")), layers), "foreign module only through its api");
checkEq(List.of(), Rules.violations(Map.of("order.domain", Set.of("order.api", "billing.api")), layers), "api is always allowed");
checkEq(List.of(), Rules.violations(Map.of("order.api", Set.of("order.adapter")), layers), "api has no layer rule");
checkEq(List.of("a.api -> b.domain"), Rules.violations(Map.of("a.api", Set.of("b.domain")), layers), "the module rule also applies to api");
checkEq(List.of("a.application -> a.adapter", "a.domain -> b.adapter", "b.domain -> b.application"),
  Rules.violations(Map.of("b.domain", Set.of("b.application", "b.domain"), "a.domain", Set.of("b.adapter"), "a.application", Set.of("a.adapter")), layers), "sorted, each once");`, `class Rules {
    static java.util.List<String> violations(java.util.Map<String, java.util.Set<String>> uses, java.util.List<String> layers) {
        java.util.TreeSet<String> out = new java.util.TreeSet<>();
        uses.forEach((from, targets) -> {
            for (String to : targets) {
                if (part(to).equals("api")) continue;
                int inner = layers.indexOf(part(from)), outer = layers.indexOf(part(to));
                boolean foreign = !module(from).equals(module(to));
                if (foreign || inner >= 0 && outer > inner) out.add(from + " -> " + to);
            }
        });
        return new java.util.ArrayList<>(out);
    }
    private static String part(String p) { return p.substring(p.lastIndexOf('.') + 1); }
    private static String module(String p) { return p.substring(0, p.indexOf('.')); }
}`],
  ['c', 'Compatibility check', 'Write `class Schema` with `static String check(java.util.Map<String, String> old, java.util.Map<String, String> now)`. A type ending in `?` is optional. Returns `FULL` (both directions), `BACKWARD` (new readers can read old data), `FORWARD` (old readers can read new data) or `NONE`. A reader can read data if every **mandatory** field of the reader is mandatory in the data, and each field present in both has the same basic type (without `?`). Unknown fields are ignored.', `class Schema {
    static String check(java.util.Map<String, String> old, java.util.Map<String, String> now) {
        return now.keySet().containsAll(old.keySet()) ? "FULL" : "NONE";
    }
}`, `var v1 = Map.of("id", "long", "mail", "string", "tel", "string?");
checkEq("FULL", Schema.check(v1, v1), "unchanged");
checkEq("FULL", Schema.check(v1, Map.of("id", "long", "mail", "string", "tel", "string?", "lang", "string?")), "optional field added");
checkEq("FULL", Schema.check(v1, Map.of("id", "long", "mail", "string")), "optional field removed");
checkEq("FORWARD", Schema.check(v1, Map.of("id", "long", "mail", "string", "tel", "string?", "lang", "string")), "mandatory field added: old data lack it");
checkEq("BACKWARD", Schema.check(v1, Map.of("id", "long", "tel", "string?")), "mandatory field removed: old readers miss it");
checkEq("BACKWARD", Schema.check(v1, Map.of("id", "long", "mail", "string?", "tel", "string?")), "mandatory → optional");
checkEq("FORWARD", Schema.check(v1, Map.of("id", "long", "mail", "string", "tel", "string")), "optional → mandatory");
checkEq("NONE", Schema.check(v1, Map.of("id", "string", "mail", "string", "tel", "string?")), "type changed");
checkEq("NONE", Schema.check(v1, Map.of("id", "long", "mail", "string", "tel", "long?")), "type of an optional field changed");
checkEq("NONE", Schema.check(v1, Map.of("id", "long", "email", "string", "tel", "string?")), "renamed");
checkEq("FULL", Schema.check(Map.of(), Map.of("x", "int?")), "from nothing");`, `class Schema {
    static String check(java.util.Map<String, String> old, java.util.Map<String, String> now) {
        boolean backward = canRead(now, old), forward = canRead(old, now);
        return backward ? forward ? "FULL" : "BACKWARD" : forward ? "FORWARD" : "NONE";
    }
    private static boolean canRead(java.util.Map<String, String> reader, java.util.Map<String, String> data) {
        for (var e : reader.entrySet()) {
            String want = e.getValue(), have = data.get(e.getKey());
            boolean mandatory = !want.endsWith("?");
            if (have == null) {
                if (mandatory) return false;
                continue;
            }
            if (mandatory && have.endsWith("?")) return false;
            if (!want.replace("?", "").equals(have.replace("?", ""))) return false;
        }
        return true;
    }
}`],
  ['c', 'Strangler facade', 'Write `class Facade` with `Facade(java.util.function.UnaryOperator<String> old, java.util.function.UnaryOperator<String> fresh)`; `void migrate(String prefix, int percent)`: that share of the users uses the new system for paths beginning with the prefix (the **longest** matching prefix counts; without a rule 0 %); `String call(String user, String path)`: a user belongs to the new system if `Math.floorMod(user.hashCode(), 100) < percent`; if the new system throws a `RuntimeException`, the old one answers, and `int fallbacks()` counts this. An exception of the old system is passed on.', `class Facade {
    private final java.util.function.UnaryOperator<String> old, fresh;
    private final java.util.Map<String, Integer> rules = new java.util.HashMap<>();
    Facade(java.util.function.UnaryOperator<String> old, java.util.function.UnaryOperator<String> fresh) { this.old = old; this.fresh = fresh; }
    void migrate(String prefix, int percent) { rules.put(prefix, percent); }
    String call(String user, String path) { return rules.containsKey(path) ? fresh.apply(path) : old.apply(path); }
    int fallbacks() { return 0; }
}`, `Facade f = new Facade(p -> { if (p.equals("/boom")) throw new IllegalStateException("old"); return "old" + p; }, p -> { if (p.contains("bad")) throw new IllegalStateException("new"); return "new" + p; });
checkEq("old/orders", f.call("ana", "/orders"), "without a rule: old");
f.migrate("/orders", 100);
checkEq("new/orders/7", f.call("ana", "/orders/7"), "migrated");
checkEq("old/customers", f.call("ana", "/customers"), "another path");
f.migrate("/orders/export", 0);
checkEq("old/orders/export/x", f.call("ana", "/orders/export/x"), "the longest prefix counts");
checkEq("new/orders/7", f.call("ana", "/orders/7"), "the shorter one still applies elsewhere");
checkEq("old/orders/bad", f.call("ana", "/orders/bad"), "error in the new one: the old one answers");
checkEq(1, f.fallbacks(), "counted");
f.migrate("/orders", 30);
int fresh = 0;
boolean stable = true;
for (int i = 0; i < 2000; i++) {
  String u = "user-" + i * 7919, r = f.call(u, "/orders");
  boolean want = Math.floorMod(u.hashCode(), 100) < 30;
  if (r.startsWith("new")) fresh++;
  stable &= r.startsWith("new") == want && r.equals(f.call(u, "/orders"));
}
check(fresh > 400 && fresh < 800, "about 30 %, was " + fresh);
checkEq(true, stable, "the same user always gets the same system");
f.migrate("/orders", 0);
checkEq("old/orders", f.call("ana", "/orders"), "switched back");
boolean thrown = false;
try { f.call("ana", "/boom"); } catch (IllegalStateException e) { thrown = e.getMessage().equals("old"); }
checkEq(true, thrown, "errors of the old system are passed on");
checkEq(1, f.fallbacks(), "and do not count as a fallback");`, `class Facade {
    private final java.util.function.UnaryOperator<String> old, fresh;
    private final java.util.Map<String, Integer> rules = new java.util.concurrent.ConcurrentHashMap<>();
    private final java.util.concurrent.atomic.AtomicInteger fallbacks = new java.util.concurrent.atomic.AtomicInteger();
    Facade(java.util.function.UnaryOperator<String> old, java.util.function.UnaryOperator<String> fresh) {
        this.old = old;
        this.fresh = fresh;
    }
    void migrate(String prefix, int percent) { rules.put(prefix, percent); }
    private int percentFor(String path) {
        String best = null;
        for (String p : rules.keySet())
            if (path.startsWith(p) && (best == null || p.length() > best.length())) best = p;
        return best == null ? 0 : rules.get(best);
    }
    String call(String user, String path) {
        if (Math.floorMod(user.hashCode(), 100) < percentFor(path)) {
            try {
                return fresh.apply(path);
            } catch (RuntimeException e) {
                fallbacks.incrementAndGet();
            }
        }
        return old.apply(path);
    }
    int fallbacks() { return fallbacks.get(); }
}`],
],
};
