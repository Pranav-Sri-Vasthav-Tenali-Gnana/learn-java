import { lesson } from '../mk.js';
export default {
'hld-for-java': lesson({
  min: 34,
  learn: ['Name a concrete Java or Spring technology for each box in a system design', 'Estimate load, storage and pool sizes with a few calculations', 'Choose the protocol: HTTP, gRPC, SSE, WebSocket, messaging', 'Protect remote calls with timeout, retry, circuit breaker and bulkhead', 'Explain which state may live in the JVM and which may not', 'Lead a design interview from requirements to bottlenecks'],
  met: ['Load', 'Latency', 'Weak point'],
  boxes: [['client', 'Client', 'user', 'browser, app'], ['edge', 'Gateway, LB', 'route', 'TLS, routing, limits'], ['svc', 'Spring services', 'server', 'stateless, n instances'], ['data', 'Cache, DB, queue', 'db', 'Redis, Postgres, Kafka']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE REQUEST, FROM OUTSIDE TO INSIDE', c: ['DNS, CDN', 'gateway', 'service', 'cache', 'database', 'queue'] } },
  steps: [
    { tag: 'SETUP', n: 'The gap', h: 'You can draw the boxes. What is in them?',
      p: ['System design courses speak of load balancers, caches and queues without a language. In an interview for a Java position the next question follows immediately: “And how would you build this in your service?” Whoever says “a cache” should also be able to say: Caffeine in the process or Redis outside, `@Cacheable` with a time to live, and what happens when Redis fails.',
        'This module is the bridge. The principles themselves are in the System Design course, to which the links in each step lead. Here you learn which technology a Java team takes for each box, which default values are dangerous, and which sentence shows that you have run such a system and not only drawn one.'],
      c: ['key', 'Principle plus concrete technology plus its failure case: that is a complete answer.'], on: ['svc'], hub: [['sys', 'interview-framework']], note: '“A cache” → Caffeine or Redis → TTL, invalidation, what if it is down?', m: ['?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Numbers', h: 'Estimate first, then draw',
      p: ['Ten million daily users with 20 requests each are 200 million requests per day. A day has about 100,000 seconds, thus 2,000 per second on average and about three to five times that at the peak. Then storage: 1 million new records per day at 1 KB are 1 GB per day, 365 GB a year, times three for replicas. Such numbers decide whether one database is enough. Often it is.',
        '**Little’s law** links the rest: requests in progress = rate × duration. At 2,000 requests per second and 50 ms, 100 are in progress at any time. If each of them holds a database connection for 10 ms, on average 20 connections are busy, over all instances together. Hence a pool of 10 per instance is usually plenty, and 200 threads in Tomcat are no miracle but arithmetic.'],
      c: ['key', 'In progress = rate × duration. It sizes threads, connections and consumers.'], on: ['client', 'svc'], hub: [['sys', 'napkin-math']], o: { mem: { l: 'FROM USERS TO CONNECTIONS', c: ['10 M users × 20', '200 M / day', '2,000 / s', 'peak 8,000 / s', '× 10 ms = 80 connections'], hl: [4] } }, note: '8,000 / s × 0.010 s = 80 busy connections at the peak → 8 instances with 10 each, no reserve', m: ['8,000 / s', '50 ms', 'connections'] },
    { tag: 'CONCEPT', n: 'The edge', h: 'DNS, CDN, load balancer, gateway',
      p: ['In front of your service there are parts that the platform usually provides: DNS, a CDN for static files, a load balancer that ends TLS and distributes requests. A Java team often runs the **API gateway** itself: Spring Cloud Gateway routes by path, checks tokens, limits requests and adds a correlation id. Business rules do not belong there, otherwise a second monolith comes into being.',
        'Three settings are always forgotten. Behind a proxy the application sees the proxy’s address, so `server.forward-headers-strategy` is needed. The load balancer needs a **readiness** endpoint from Actuator, so that it only sends traffic to instances that are ready. And the keep-alive time of the server must be longer than that of the load balancer, otherwise there are sporadic 502 errors.'],
      c: ['warn', 'Set forwarded headers only if a trusted proxy overwrites them: otherwise clients can forge their address.'], on: ['edge'], hub: [['sys', 'load-balancing'], ['sys', 'cdn']], note: 'server.forward-headers-strategy=framework   ·   /actuator/health/readiness', m: ['8,000 / s', '+ 1–5 ms', 'gateway = SPOF?'] },
    { tag: 'CONCEPT', n: 'Protocols', h: 'Which protocol for which conversation',
      p: ['REST over HTTP with JSON is the default for public interfaces. **gRPC** is worthwhile between services with many small calls: binary, typed by a schema, with streaming. If the server has to report something, choose by direction: **SSE** (`SseEmitter`, or a `Flux` in WebFlux) for one-way messages such as progress or prices, **WebSocket** for chat and games. Long polling is the way out when proxies block everything else.',
        'All of these run over TCP. UDP serves where a lost packet does not matter, as in video, voice (WebRTC) and DNS; HTTP/3 builds its own reliability on UDP, and the JDK’s `HttpClient` has supported it since Java 26. E-mail is sent through SMTP and read through IMAP, in Java with Jakarta Mail, in practice mostly through a provider’s API.'],
      table: [['Need', 'Protocol', 'Java'], ['Public API', 'HTTP + JSON', 'Spring MVC, `RestClient`'], ['Service to service, fast', 'gRPC', 'Spring gRPC, grpc-java'], ['Server → client', 'SSE', '`SseEmitter`, `Flux`'], ['Both directions', 'WebSocket', 'Spring WebSocket, STOMP'], ['Decoupled, later', 'messages', 'Spring Kafka, Spring AMQP']],
      c: ['tip', 'Only one direction? Then SSE: it is plain HTTP and reconnects by itself.'], on: ['client', 'edge', 'svc'], hub: [['sys', 'api-styles'], ['sys', 'realtime-push']], note: 'request–response   ·   stream in one direction   ·   both directions   ·   asynchronous', m: ['–', 'by protocol', 'open connections'] },
    { tag: 'CONCEPT', n: 'Stateless', h: 'What may live in the JVM and what may not',
      p: ['Scaling horizontally requires that any instance can answer any request. So nothing that must survive or be shared belongs in the heap: no sessions (Spring Session with Redis, or tokens), no uploaded files (object storage), no counters for limits, no `synchronized` as protection of a shared record. A lock in the JVM protects only against the threads of **this** instance.',
        'Allowed are copies that may be lost: a Caffeine cache with a short time to live, compiled templates, connection pools. A hidden violation is `@Scheduled`: with four instances the job runs four times. ShedLock, a database lock or a Kubernetes CronJob ensures that it runs once.'],
      c: ['warn', '`@Scheduled` runs on every instance. Without a lock the invoice is sent four times.'], on: ['svc'], bad: ['svc'], hub: [['sys', 'stateless-tier']], o: { mem: { l: 'IN THE HEAP?', c: ['cache copy ✓', 'pools ✓', 'session ✗', 'file ✗', 'lock for a record ✗', 'counter ✗'], hl: [2, 3, 4, 5] } }, note: '@Scheduled(cron = "0 0 2 * * *") @SchedulerLock(name = "invoices")', m: ['÷ n', '–', 'hidden state'] },
    { tag: 'CONCEPT', n: 'Cache', h: 'Two cache levels and their traps',
      p: ['**Level 1** is Caffeine in the process: nanoseconds, but each instance has its own copy. **Level 2** is Redis: about 0.5 ms, shared. With Spring, `@Cacheable` hides both behind an annotation. The usual pattern is cache-aside: read from the cache, on a miss from the database, then write into the cache; on a change **delete** the entry after the commit instead of updating it.',
        'Prepare the four traps. Without a time to live, errors stay forever. If a popular entry expires, a thousand requests hit the database at once (`sync = true` or a lock helps). If all entries expire at the same moment, spread the times randomly. And `@Cacheable` on a method called from the same class has no effect, because the call does not go through the proxy.'],
      c: ['key', 'Cache-aside: on a change delete, not update, and only after the commit.'], on: ['svc', 'data'], hub: [['sys', 'cache-patterns'], ['sys', 'cache-stampede']], note: '@Cacheable(cacheNames = "products", key = "#id", sync = true)   ·   spring.cache.redis.time-to-live=10m', m: ['90 % hits', '0.5 ms', 'stampede'] },
    { tag: 'CONCEPT', n: 'Storage', h: 'Choosing the database, in this order',
      p: ['Begin with PostgreSQL. It manages transactions, JSON, full-text search and some thousand writes per second on one machine. Then expand in this order: right **indexes**, a cache, **read replicas** (Spring can route `@Transactional(readOnly = true)` to them, with replication lag), table partitioning, and only at the end **sharding**, for example with Citus, Vitess or ShardingSphere.',
        'A special store must have a reason: Cassandra for huge write rates with known queries, MongoDB for documents that belong together, OpenSearch for search, a time series database for metrics, S3 for files. Every further store costs consistency: how does the data get there? Never by writing twice, but through an outbox or change data capture with Debezium.'],
      table: [['Data', 'Store', 'Spring'], ['Orders, money', 'PostgreSQL', 'Data JPA, `JdbcClient`'], ['Session, counter', 'Redis', 'Data Redis'], ['Events, huge writes', 'Cassandra', 'Data Cassandra'], ['Search', 'OpenSearch, Elasticsearch', 'Data Elasticsearch'], ['Files', 'S3', 'presigned URLs']],
      c: ['key', 'Index → cache → replica → partition → shard. Give the reason for each step.'], on: ['data'], hub: [['sys', 'partitioning-strategies'], ['sys', 'replication-lag']], note: 'Flyway for schemas: expand → migrate → contract, so that old and new instances run side by side', m: ['reads × 10', '1–10 ms', 'writes'] },
    { tag: 'CONCEPT', n: 'Async', h: 'Queue or log: what need not happen now',
      p: ['The user waits for the order, not for the e-mail. Everything that may happen later goes through a broker. **Kafka** is a log: high throughput, order per partition, readable again. **RabbitMQ** is a queue: flexible routing, individual acknowledgement, priorities. Decoupling absorbs peaks, but the consumer must be able to catch up again, otherwise the delay grows without end.',
        'Delivery is **at least once**. Every consumer must therefore be idempotent, usually with a table of processed message ids in the same transaction. Between database and Kafka there is no common transaction, so the outbox pattern: write the event into a table within the transaction and publish it afterwards. Name the dead letter topic as well, for messages that never succeed.'],
      c: ['key', 'At least once + idempotent consumer = the effect happens once.'], on: ['svc', 'data'], hub: [['sys', 'delivery-semantics'], ['sys', 'sagas-outbox']], o: { mem: { l: 'ORDER WITH OUTBOX', c: ['TX: order + outbox row', 'relay reads', 'Kafka', 'consumer: id seen?', 'e-mail'], hl: [0, 3] } }, note: 'INSERT INTO processed(id) VALUES (?) ON CONFLICT DO NOTHING → 0 rows: already done', m: ['peaks absorbed', 'seconds', 'consumer lag'] },
    { tag: 'SOLUTION', n: 'Resilience', h: 'A remote call needs four protections',
      p: ['**Timeout**: many clients wait for a very long time by default, and one slow neighbour then holds all your threads. **Retry**: only for temporary errors and idempotent calls, few attempts, growing pauses with random variation. **Circuit breaker**: after many failures, stop calling for a while and answer immediately. **Bulkhead**: limit the number of parallel calls per target, so that one failure does not consume everything.',
        'In Java, Resilience4j offers all four. Spring Framework 7 has `@Retryable` and `@ConcurrencyLimit` built in. The limit is even more important with virtual threads, since the thread pool no longer slows anything down. Finally define a **fallback**: an old value from the cache, an empty recommendation list, or an honest 503. Retries on several levels multiply: 3 × 3 × 3 are 27 calls.'],
      c: ['warn', 'Three levels with three attempts each: 27 calls to a service that is already struggling.'], on: ['svc'], bad: ['data'], hub: [['sys', 'timeouts-retries'], ['sys', 'circuit-breakers']], o: { mem: { l: 'CIRCUIT BREAKER', c: ['CLOSED: calls pass', '50 % errors → OPEN', 'fail at once, 30 s', 'HALF_OPEN: a few tests', 'success → CLOSED'], hl: [2] } }, note: 'delay = random(0, min(cap, base · 2^attempt))   — “full jitter”', m: ['× retries', '≤ timeout', 'cascade'] },
    { tag: 'CONCEPT', n: 'Coordination', h: 'Leader, lock, configuration, discovery',
      p: ['If only one instance may do something, you need a **leader** or a distributed lock: etcd, ZooKeeper with Curator, or simply a row in the database with an expiry time. Such a lease can expire during a long GC pause, while the old leader believes it is still in office. A growing **fencing token**, which the storage checks, prevents damage.',
        'Services find each other in Kubernetes through DNS names; Eureka is the older way. Configuration comes from the environment, a ConfigMap or Spring Cloud Config, secrets from a vault. Feature flags separate deployment from activation. For all of this the rule is: take existing consensus instead of writing Raft yourself. Kafka itself has used it (KRaft) without ZooKeeper since version 4.'],
      c: ['key', 'A lock with an expiry time needs a fencing token, otherwise two leaders write.'], on: ['svc', 'data'], hub: [['sys', 'consensus-raft'], ['sys', 'partial-failure']], note: 'UPDATE lease SET owner = ?, token = token + 1, until = now() + 30 s WHERE until < now()', m: ['–', '30 s takeover', 'two leaders'] },
    { tag: 'CONCEPT', n: 'Operation', h: 'Measure, secure, deliver',
      p: ['**Measure**: Micrometer supplies metrics to Prometheus, OpenTelemetry the traces across service boundaries, and logs are structured JSON with the trace id. Watch percentiles (p99), not averages. Define a target, such as 99.9 % of requests below 300 ms, and raise alarms on symptoms for users, not on CPU load.',
        '**Secure**: Spring Security as OAuth2 resource server, TLS everywhere, least privilege, secrets not in the image. **Deliver**: container, rolling or canary deployment, `server.shutdown=graceful`, database migrations compatible with the previous version. State what happens if an availability zone fails, and that backups count only when a restore has been tested.'],
      c: ['tip', 'Close each design with: how do I notice that it is broken?'], on: ['edge', 'svc', 'data'], hub: [['sys', 'observability'], ['sys', 'security-at-scale']], note: 'metrics · traces · logs   ·   p50 / p95 / p99   ·   SLO 99.9 % = 43 minutes a month', m: ['measured', 'p99', 'visible'] },
    { tag: 'BRIDGE', n: 'The map', h: 'From box to Java technology',
      p: ['This table is what you should have in your head. For each row know one sentence about why, and one about what goes wrong. You do not need to have worked with all of them; it is fine to say “I know Kafka from practice and RabbitMQ only from reading”. Honest limits convince more than a list of names.',
        'Beware of the reverse mistake: whoever begins with Kafka, Kubernetes and twelve services for 50 requests per second has not understood the task. A Spring Boot application with PostgreSQL behind a load balancer carries more than most companies need. Add each part only when a number demands it.'],
      table: [['Box', 'Java / Spring', 'Typical failure'], ['Gateway', 'Spring Cloud Gateway', 'a second monolith with business rules'], ['Service', 'Spring Boot, virtual threads', 'state in the heap'], ['Local / shared cache', 'Caffeine / Redis', 'stampede, old values'], ['Database', 'PostgreSQL, HikariCP, Flyway', 'too few connections, missing index'], ['Broker', 'Spring Kafka, Spring AMQP', 'growing lag, duplicates'], ['Resilience', 'Resilience4j, Spring 7', 'retries multiply the load'], ['Stream processing', 'Kafka Streams, Flink', 'late events'], ['Observability', 'Micrometer, OpenTelemetry', 'averages hide the slow ones']],
      c: ['key', 'Simple first. Each additional box needs a number as its reason.'], on: ['client', 'edge', 'svc', 'data'], hub: [['sys', 'single-server'], ['sys', 'microservices'], ['sys', 'stream-processing']], note: '50 requests per second: one application, one database, two instances for reliability', m: ['justified', '–', 'complexity'] },
    { tag: 'INTERVIEW', n: '45 minutes', h: 'How a design conversation runs',
      p: ['**5 minutes** requirements: three to five functions, then the numbers for load, latency, availability and consistency. **5 minutes** interfaces and data model: the most important endpoints and tables. **10 minutes** overview: boxes and arrows, walking through one read and one write request. **20 minutes** depth: the two hardest points, which you propose yourself. **5 minutes** failures, monitoring and what you would do with ten times the load.',
        'Think aloud and state alternatives with a decision: “polling would be simpler, but at 5 million open clients that is a million requests per second, therefore WebSocket.” Do not wait for questions; lead. If you do not know something, say how you would find out. In Java positions the interviewer often digs at transactions, thread pools and idempotency, and those are precisely your strong points after this course.'],
      c: ['tip', 'Announce it: “The hardest parts are double bookings and the peak at the start of sales. May I begin there?”'], on: ['client', 'edge', 'svc', 'data'], hub: [['sys', 'interview-framework']], o: { mem: { l: 'TIMETABLE', c: ['5 requirements', '5 API, data', '10 overview', '20 depth', '5 failures'], hl: [3] } }, note: 'requirement → number → decision → consequence', m: ['clarified', 'clarified', 'named by you'] },
    { tag: 'RECAP', n: 'On one page', h: 'High-level design with Java',
      p: ['For each box: the principle, the technology, the dangerous default value, and the failure case. Numbers come before boxes.',
        'The next lesson implements four of these components in Java itself: the hash ring, the Bloom filter, ids without a central counter, and the token bucket.'],
      table: [['Topic', 'Sentence'], ['Estimate', 'in progress = rate × duration'], ['State', 'nothing in the heap that must survive or be shared'], ['Cache', 'TTL, delete after commit, protect against stampede'], ['Database', 'index → cache → replica → partition → shard'], ['Messages', 'at least once + idempotent, outbox'], ['Remote call', 'timeout, retry with jitter, breaker, bulkhead'], ['Lock', 'lease + fencing token'], ['Operation', 'p99, SLO, traces, graceful shutdown']],
      c: ['key', 'Start small and let numbers decide what is added.'], on: ['client', 'edge', 'svc', 'data'], note: 'requirement → number → box → technology → failure', m: ['known', 'known', 'known'] },
  ],
  code: { title: 'JAVA', name: 'CapacityPlan.java', note: 'The calculation at the beginning: load, threads, connections, storage, availability.', src: `import java.util.*;

public class CapacityPlan {
    record Load(double average, double peak) {
        static Load of(long dailyUsers, int requestsPerUser, int peakFactor) {
            double average = dailyUsers * (double) requestsPerUser / 86_400;
            return new Load(average, average * peakFactor);
        }
    }
    static double inProgress(double ratePerSecond, double millis) {     // Little's law
        return ratePerSecond * millis / 1000;
    }
    static double terabytesPerYear(long recordsPerDay, int bytes, int copies) {
        return recordsPerDay * 365.0 * bytes * copies / 1e12;
    }
    static double series(double... availability) {                      // all must work
        double a = 1;
        for (double x : availability) a *= x;
        return a;
    }
    static double parallel(double availability, int copies) {           // one is enough
        return 1 - Math.pow(1 - availability, copies);
    }
    public static void main(String[] args) {
        Load load = Load.of(10_000_000, 20, 4);
        System.out.printf(Locale.ROOT, "average %.0f/s, peak %.0f/s%n", load.average(), load.peak());
        System.out.printf(Locale.ROOT, "requests in progress at 50 ms: %.0f%n", inProgress(load.peak(), 50));
        System.out.printf(Locale.ROOT, "busy connections at 10 ms:     %.0f%n", inProgress(load.peak(), 10));
        double withCache = inProgress(load.peak() * 0.1, 10);
        System.out.printf(Locale.ROOT, "the same with 90 %% cache hits: %.0f%n", withCache);
        System.out.printf(Locale.ROOT, "storage: %.1f TB per year%n", terabytesPerYear(1_000_000, 1_000, 3));

        double chain = series(0.999, 0.999, 0.999);
        System.out.printf(Locale.ROOT, "three services in a row:  %.2f %% = %.0f min down per month%n", chain * 100, (1 - chain) * 30 * 24 * 60);
        double redundant = series(parallel(0.999, 2), parallel(0.999, 2), parallel(0.999, 2));
        System.out.printf(Locale.ROOT, "each one twice:           %.4f %% = %.1f s down per month%n", redundant * 100, (1 - redundant) * 30 * 24 * 3600);
    }
}
`, out: `average 2315/s, peak 9259/s
requests in progress at 50 ms: 463
busy connections at 10 ms:     93
the same with 90 % cache hits: 9
storage: 1.1 TB per year
three services in a row:  99.70 % = 129 min down per month
each one twice:           99.9997 % = 7.8 s down per month` },
  codes: [{ title: 'JAVA', name: 'Resilient.java', note: 'Retry with full jitter and a circuit breaker, small enough to understand; use Resilience4j or Spring 7 in production.', src: `import java.util.*;
import java.util.function.*;

public class Resilient {
    enum State { CLOSED, OPEN, HALF_OPEN }

    static class CircuitBreaker {
        private final int threshold; private final long openMillis;
        private final LongSupplier clock;
        private State state = State.CLOSED;
        private int failures; private long openedAt;
        CircuitBreaker(int threshold, long openMillis, LongSupplier clock) {
            this.threshold = threshold; this.openMillis = openMillis; this.clock = clock;
        }
        <T> T call(Supplier<T> remote, Supplier<T> fallback) {
            synchronized (this) {
                if (state == State.OPEN) {
                    if (clock.getAsLong() - openedAt < openMillis) return fallback.get();     // do not even try
                    state = State.HALF_OPEN;
                }
            }
            try {
                T result = remote.get();                          // outside the lock: remote calls are slow
                synchronized (this) { failures = 0; state = State.CLOSED; }
                return result;
            } catch (RuntimeException e) {
                synchronized (this) {
                    if (++failures >= threshold || state == State.HALF_OPEN) { state = State.OPEN; openedAt = clock.getAsLong(); }
                }
                return fallback.get();
            }
        }
        synchronized State state() { return state; }
    }
    static long delay(int attempt, long base, long cap, Random random) {        // full jitter
        long max = Math.min(cap, base << attempt);
        return random.nextLong(max + 1);
    }
    public static void main(String[] args) {
        long[] now = {0};
        int[] calls = {0};
        boolean[] healthy = {false};
        CircuitBreaker breaker = new CircuitBreaker(3, 30_000, () -> now[0]);
        Supplier<String> remote = () -> {
            calls[0]++;
            if (!healthy[0]) throw new IllegalStateException("503");
            return "fresh";
        };
        for (int i = 0; i < 10; i++) breaker.call(remote, () -> "from cache");
        System.out.println("10 requests, " + calls[0] + " real calls, " + breaker.state());
        now[0] = 31_000;
        System.out.println(breaker.call(remote, () -> "from cache") + ", " + breaker.state() + " after a failed test");
        healthy[0] = true;
        now[0] = 62_000;
        System.out.println(breaker.call(remote, () -> "from cache") + ", " + breaker.state() + ", calls " + calls[0]);

        Random random = new Random(1);
        boolean within = true;
        StringBuilder limits = new StringBuilder();
        for (int a = 0; a < 7; a++) {
            long max = Math.min(2000, 100L << a), d = delay(a, 100, 2000, random);
            within &= d >= 0 && d <= max;
            limits.append(max).append(' ');
        }
        System.out.println("upper limits " + limits + "ms, all delays within: " + within);
    }
}
`, out: `10 requests, 3 real calls, OPEN
from cache, OPEN after a failed test
fresh, CLOSED, calls 5
upper limits 100 200 400 800 1600 2000 2000 ms, all delays within: true` },
  { title: 'JAVA', name: 'Lease.java', note: 'Leader election with a lease, and why the storage must check the fencing token.', src: `import java.util.*;

public class Lease {
    record Grant(String owner, long token, long until) {}

    static class LeaseTable {                            // in practice: one row in the database, or etcd
        private Grant current = new Grant("-", 0, 0);
        synchronized Optional<Grant> tryAcquire(String who, long now, long ttl) {
            if (now < current.until() && !who.equals(current.owner())) return Optional.empty();
            boolean renew = who.equals(current.owner()) && now < current.until();
            current = new Grant(who, renew ? current.token() : current.token() + 1, now + ttl);
            return Optional.of(current);
        }
    }
    static class Storage {
        private long highest;
        final List<String> log = new ArrayList<>();
        synchronized boolean write(String text, long token) {
            if (token < highest) return false;           // an older leader: refuse
            highest = token;
            return log.add(text);
        }
    }
    public static void main(String[] args) {
        LeaseTable table = new LeaseTable();
        Storage storage = new Storage();
        Grant a = table.tryAcquire("A", 0, 30).orElseThrow();
        System.out.println("t=0  A leads with token " + a.token() + ", B gets it: " + table.tryAcquire("B", 10, 30).isPresent());
        System.out.println("t=20 A renews, token " + table.tryAcquire("A", 20, 30).orElseThrow().token());
        // A stops for 40 seconds: a long GC pause
        Grant b = table.tryAcquire("B", 60, 30).orElseThrow();
        System.out.println("t=60 B leads with token " + b.token());
        System.out.println("B writes: " + storage.write("from B", b.token()));
        System.out.println("A wakes up and writes: " + storage.write("from A", a.token()));
        System.out.println(storage.log);
    }
}
`, out: `t=0  A leads with token 1, B gets it: false
t=20 A renews, token 1
t=60 B leads with token 2
B writes: true
A wakes up and writes: false
[from B]` }],
  quiz: [['2,000 requests per second, 50 ms each: how many are in progress on average?', ['40', '100', '2,000'], 1, 'Little: 2,000 × 0.05 = 100.'], ['Four instances and a method with `@Scheduled`: how often does it run per appointment?', ['Once', 'Four times', 'At random'], 1, 'Each instance has its own scheduler; a lock is needed.'], ['Which part of a lease protects against an old leader waking up?', ['A longer TTL', 'A fencing token checked by the storage', 'A second thread'], 1, 'Only the storage can refuse a late write reliably.']],
  cheat: ['Day ≈ 10⁵ seconds; peak = 3–5 × average.', 'In progress = rate × duration (threads, connections).', 'REST outside, gRPC inside, SSE one way, WebSocket both ways.', 'No sessions, files, counters, or locks for shared data in the heap.', 'Cache-aside: TTL with variation, delete after the commit, `sync = true`.', 'Index → cache → replica → partition → shard.', 'At least once + idempotent consumer + outbox + dead letter topic.', 'Timeout, retry with jitter, circuit breaker, bulkhead, fallback.', 'Lease + fencing token; do not write consensus yourself.'],
}),
'building-blocks-java': lesson({
  min: 36,
  learn: ['Build a hash ring with virtual nodes, weights and replicas, and measure its distribution', 'Implement a Bloom filter and compute its size', 'Generate 64-bit ids that are unique and sorted by time without a central counter', 'Write a token bucket and move it to Redis atomically', 'Estimate frequencies and distinct counts with little memory', 'Decide when a library is the better choice'],
  met: ['Purpose', 'Memory', 'Error'],
  boxes: [['ring', 'Hash ring', 'route', 'where does it belong?'], ['bloom', 'Bloom filter', 'filter', 'certainly not there?'], ['ids', 'Snowflake id', 'key', 'unique without asking'], ['bucket', 'Token bucket', 'clock', 'may it pass?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FOUR SMALL CLASSES BEHIND LARGE SYSTEMS', c: ['TreeMap', 'BitSet', 'long with 3 fields', 'two numbers'] } },
  steps: [
    { tag: 'SETUP', n: 'Four classes', h: 'Large systems, small building blocks',
      p: ['Cassandra finds the node for a key, avoids useless disk reads, a service issues order numbers on 50 servers without duplicates, and a gateway limits clients. Behind these are four classes of fewer than 50 lines each: hash ring, Bloom filter, Snowflake generator, token bucket. Interviewers for Java positions like to have one of them written after the design was drawn.',
        'In all four cases it is about the same trade: a little accuracy, evenness or readability in return for no central coordination and constant memory. For each one learn the formula, the typical error in Java (sign of `hashCode`, clocks going backwards, races) and the library you would use in production.'],
      c: ['key', 'No central coordination and constant memory, paid for with a small, known error.'], on: ['ring', 'bloom', 'ids', 'bucket'], note: 'hash ring · Bloom filter · Snowflake · token bucket', m: ['4 tasks', 'constant', 'known'] },
    { tag: 'CONCEPT', n: 'Hash', h: 'First a good hash',
      p: ['Three of the four blocks need evenly distributed hash values. `String.hashCode()` is unsuitable: “node-1” and “node-2” differ by 1, and only 32 bits exist. For distribution, use Murmur3 or xxHash (in Guava `Hashing.murmur3_128()`), or take 8 bytes of an MD5 digest, as in the example, since that is in the JDK. Security plays no role here, speed and mixing do.',
        'Two Java traps: `Math.abs(hash) % n` is negative for `Integer.MIN_VALUE`, so use `Math.floorMod`. And `Object.hashCode()`, thus also that of enums and records with enums, differs between JVMs. Anything that several servers must compute alike needs a hash defined over **bytes**, with a fixed encoding.'],
      c: ['warn', 'Enum.hashCode() differs from JVM to JVM: never use it for partitioning.'], on: ['ring', 'bloom'], bad: ['ring'], o: { mem: { l: 'String.hashCode(): −1,040,172,…', c: ['"node-1" → …250', '"node-2" → …249', '"node-3" → …248'], hl: [0, 1, 2] } }, note: 'Math.abs(Integer.MIN_VALUE) = −2147483648   ·   Math.floorMod(h, n) ≥ 0', m: ['even', '–', 'clusters'] },
    { tag: 'SOLUTION', n: 'Ring', h: 'Hash ring with virtual nodes',
      p: ['Each server gets many points on the ring: `hash(name + "#" + i)`. A key belongs to the next point clockwise. With one point per server the largest share is easily twice the average; with 100 points the deviation is about 10 %, with 1,000 about 3 % (it falls with the square root). A server with twice the strength simply gets twice as many points.',
        'If a server fails, its keys are spread over **all** the others, not only over one neighbour, because its points lie everywhere. That is the second benefit of virtual nodes. The memory is small: 100 servers × 200 points are 20,000 entries. For reading without locks, build a new map with each change and replace a `volatile` reference.'],
      c: ['key', 'Deviation ≈ 1 / √(points per server): 100 points → 10 %.'], on: ['ring'], hub: [['sys', 'consistent-hashing']], o: { mem: { l: 'LARGEST SHARE / AVERAGE', c: ['1 point: about 2', '100 points: about 1.1', '1,000 points: about 1.03'], hl: [1] } }, note: 'for (int i = 0; i < points * weight; i++) ring.put(hash(node + "#" + i), node);', m: ['which node?', '20,000 entries', '± 10 %'] },
    { tag: 'CONCEPT', n: 'Replicas', h: 'Three copies: walk on to other servers',
      p: ['For replication continue clockwise until three **different** servers have been found. Skip points of a server that is already chosen, otherwise two copies are on the same machine. Real systems also look at racks or availability zones, so that a power failure does not hit all copies.',
        'Alternatives: **rendezvous hashing** calculates `hash(key + node)` for each server and takes the highest value, needs no ring and is perfectly suitable for up to a few dozen servers. **Jump hash** needs no memory at all but can only add or remove at the end. Redis Cluster takes a third way with 16,384 fixed slots, which are assigned to servers in a table: easier to control than a ring.'],
      c: ['tip', 'Few servers? Rendezvous hashing is three lines and has no virtual nodes.'], on: ['ring'], hub: [['sys', 'rebalancing-hotspots'], ['sys', 'design-kv-store']], note: 'rendezvous: nodes.stream().max(comparingLong(n -> hash(key + n)))   ·   Redis: CRC16(key) % 16384', m: ['3 copies', 'none / ring', '–'] },
    { tag: 'SOLUTION', n: 'Bloom filter', h: '“Certainly not” or “probably yes”',
      p: ['A bit array and k hash functions. Adding sets k bits, the query checks whether all k are set. If one is 0, the element is **certainly** not in it. If all are 1, it is **probably** in it; the bits may come from others. There are thus false positives, but never false negatives. Deleting is impossible, because a bit can belong to several elements.',
        'It is used as a filter in front of something expensive: Cassandra and RocksDB ask it before reading a file, a service asks it before a database query for keys that do not exist (cache penetration), a crawler for visited URLs. In case of “probably yes” you look it up, so an error costs only time. That is the condition for its use.'],
      c: ['key', 'No false negatives. A false positive must cost only an unnecessary lookup.'], on: ['bloom'], hub: [['sys', 'lsm-trees']], o: { mem: { l: 'k = 3, BITS', c: ['add "ana": bits 2, 7, 11', '"ben": 2, 5, 11 → 5 is 0: no', '"eve": 7, 11, 2 → maybe'], hl: [2] } }, note: 'BitSet bits; for (int i = 0; i < k; i++) bits.set(Math.floorMod(h1 + (long) i * h2, m));', m: ['save lookups', 'few bits each', 'false “yes”'] },
    { tag: 'CONCEPT', n: 'Its size', h: 'How many bits for how much certainty?',
      p: ['For n elements and error rate p, `m = −n · ln p / (ln 2)²` bits and `k = m / n · ln 2` functions are optimal. Remember: about **10 bits per element and 7 functions give 1 %**, and each further factor of ten costs just under 5 bits more. 100 million URLs with 1 % need 120 MB, while a `HashSet<String>` would need more than 8 GB.',
        'You do not need k different hash functions: split a 128-bit or 64-bit hash into two halves and compute `h1 + i · h2`; the quality is practically the same. If more elements arrive than planned, the error rate rises rapidly, so plan generously or rotate the filter. Guava supplies `BloomFilter.create(funnel, n, p)`, Redis has `BF.ADD` and `BF.EXISTS`.'],
      c: ['tip', '10 bits and 7 hashes per element → 1 % error. This one number is enough in an interview.'], on: ['bloom'], o: { mem: { l: 'BITS PER ELEMENT', c: ['p = 10 %: 4.8', 'p = 1 %: 9.6', 'p = 0.1 %: 14.4'], hl: [1] } }, note: 'm = −n · ln p / (ln 2)²      k = m / n · ln 2', m: ['–', '9.6 bits each', '1 %'] },
    { tag: 'SOLUTION', n: 'Snowflake', h: 'Unique ids without asking anyone',
      p: ['An id consists of three fields in a `long`: 41 bits of milliseconds since your own start date, 10 bits for the machine, 12 bits for a counter within the millisecond. The top bit stays 0, so the number is positive. That lasts 69 years, for 1,024 machines and 4,096 ids per millisecond each. Since the time is at the front, the ids are **roughly sorted by time**, and new rows are appended at the end of the B-tree index.',
        'Two cases must be handled. If the counter overflows within a millisecond, wait for the next one. If the clock goes **backwards** (NTP), ids could repeat: with small jumps wait or continue with the last time, with large ones throw an exception. Machine numbers must be unique: from the StatefulSet ordinal or a lease, never a random number.'],
      c: ['warn', 'The clock can go backwards. A generator that does not check that will issue duplicates.'], on: ['ids'], hub: [['sys', 'unique-ids'], ['sys', 'design-unique-id']], o: { mem: { l: '64 BITS', c: ['0', '41 time (69 years)', '10 machine (1,024)', '12 counter (4,096 / ms)'], hl: [1] } }, note: 'id = (now - EPOCH) << 22 | machine << 12 | sequence', m: ['ids', '8 bytes', 'clock'] },
    { tag: 'TRADE-OFF', n: 'Which id', h: 'Sequence, UUIDv4, UUIDv7 or Snowflake',
      p: ['A database sequence is the simplest solution as long as there is one database; with Hibernate and `allocationSize = 50` it is also fast. `UUID.randomUUID()` (version 4) needs no coordination but is random: new rows land everywhere in the index, which makes inserting slower and the index larger. **UUIDv7** begins with the time in milliseconds and avoids that; since Java 26 the JDK creates it with `UUID.ofEpochMillis(…)`, before that a library does it.',
        'A Snowflake id is half as large and fits into a `BIGINT`, but requires machine numbers. Caution with JavaScript: numbers above 2⁵³ lose digits, so send them as a **string** in JSON. And sorted ids reveal when something was created and how much is created; for public links use a random value in addition.'],
      table: [['Kind', 'Size', 'Sorted', 'Needs'], ['Sequence', '8 bytes', 'yes', 'one database'], ['UUIDv4', '16 bytes', 'no', 'nothing'], ['UUIDv7', '16 bytes', 'by time', 'a clock'], ['Snowflake', '8 bytes', 'by time', 'clock + machine number']],
      c: ['warn', 'A long above 2⁵³ in JSON: JavaScript rounds it. Serialise it as a string.'], on: ['ids'], note: '@JsonFormat(shape = JsonFormat.Shape.STRING) long id;', m: ['by need', '8 / 16 bytes', '2⁵³ in JS'] },
    { tag: 'SOLUTION', n: 'Token bucket', h: 'Permit bursts, limit the average',
      p: ['A bucket holds at most `capacity` tokens and is filled with `rate` tokens per second. A request takes one; if there is none, it is refused (429 with `Retry-After`). Thus a client may briefly send many requests at once, yet not more than the rate in the long run. No timer is needed: store the level and the time of the last calculation, and on each request compute how much has flowed in since then.',
        'Two details: cap the level at the capacity, and calculate with `System.nanoTime()`, which never goes backwards. If you round to whole tokens, do not lose the rest: only move the time forward by the part that was converted, or calculate with `double`. The **leaky bucket** is the counterpart: it lets requests flow out evenly, so it smooths instead of permitting bursts.'],
      c: ['key', 'tokens = min(capacity, tokens + elapsed · rate): no background thread.'], on: ['bucket'], hub: [['sys', 'design-rate-limiter'], ['sys', 'lld-rate-limiter']], o: { mem: { l: 'CAPACITY 5, 1 PER SECOND', c: ['t=0: 5 requests ✓', 't=0: the 6th ✗', 't=2: 2 tokens', 't=100: 5, not 100'], hl: [3] } }, note: 'tokens = Math.min(capacity, tokens + (now - last) / 1e9 * rate); last = now;', m: ['limit', '16 bytes / user', '–'] },
    { tag: 'CASE', n: 'In Redis', h: 'The same bucket for ten servers',
      p: ['If each of ten instances has its own bucket, a client can use ten times the limit. The state must be shared, and **reading, calculating and writing must be one step**. A `GET` followed by a `SET` is a race: two servers see the last token and both let the request pass. In Redis a **Lua script** solves this, because it runs atomically.',
        'In production take Bucket4j (with Redis or in memory) or the `RequestRateLimiter` of Spring Cloud Gateway, which contains exactly such a script. Use the time of the Redis server instead of that of the clients, and set an expiry on the key, so that inactive users disappear. Decide what applies when Redis is down: usually let requests pass (fail open), but not for login attempts.'],
      c: ['warn', 'GET, calculate, SET is a race. Use a Lua script or a library that has one.'], on: ['bucket'], bad: ['bucket'], hub: [['sys', 'rate-limiting']], o: { mem: { l: 'RACE FOR THE LAST TOKEN', c: ['A: GET → 1', 'B: GET → 1', 'A: SET 0 ✓', 'B: SET 0 ✓', 'two passed'], hl: [4] } }, note: 'EVAL script 1 bucket:ana 5 1   — read, refill, take, write, EXPIRE in one step', m: ['shared', 'per active user', 'Redis down?'] },
    { tag: 'CONCEPT', n: 'Sketches', h: 'Counting with small memory: Count-Min and HyperLogLog',
      p: ['Two relatives of the Bloom filter answer questions about streams. A **Count-Min sketch** estimates how often something occurred: a table with d rows and w counters; each row has its own hash, adding raises d counters, the query takes the **minimum**. It never estimates too low, only too high because of collisions. Together with a small heap it supplies “the ten most frequent hashtags”.',
        '**HyperLogLog** estimates how many **different** elements there were, from the longest run of leading zeros in the hash values. 12 KB are sufficient for billions with about 0.8 % error; Redis offers it with `PFADD` and `PFCOUNT`. Both can be **merged**: each server counts for itself, and the results are combined. This is why they are so useful in distributed systems.'],
      table: [['Question', 'Structure', 'Error'], ['Is x in it?', 'Bloom filter', 'false “yes”'], ['How often x?', 'Count-Min sketch', 'too high'], ['How many different?', 'HyperLogLog', '± 1 %'], ['Which are the most frequent?', 'Count-Min + heap', 'close ones may be swapped']],
      c: ['key', 'All of them can be merged: OR, sum, or maximum per cell.'], on: ['bloom'], hub: [['sys', 'design-ad-click']], note: 'Bloom: a | b   ·   Count-Min: a[i][j] + b[i][j]   ·   HyperLogLog: max(a[i], b[i])', m: ['streams', 'KB, not GB', '≈ 1 %'] },
    { tag: 'TRADE-OFF', n: 'Library', h: 'Write it yourself or take a library?',
      p: ['In an interview write it yourself, in production use what exists: Guava for Bloom filters and hashes, Bucket4j or Resilience4j for limits, Apache DataSketches for estimates, the clients of Cassandra, Kafka or Redis for distributing keys. These libraries have solved overflow, races and rare cases, and your colleagues already know them.',
        'Write your own when a dependency would be heavier than the 40 lines, or when you need behaviour that no one offers. Then test the properties, not examples: no false negatives with 100,000 random keys, the error rate close to the calculated one, no duplicates with eight threads, never more than capacity + rate × time requests.'],
      c: ['tip', 'Test properties: uniqueness, limits, error rate. Individual examples prove little here.'], on: ['ring', 'bloom', 'ids', 'bucket'], note: 'Guava · Bucket4j · Resilience4j · Apache DataSketches · Caffeine', m: ['known', 'tested', 'maintained'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'The questions that follow the code',
      p: ['After the hash ring: “What happens with a very popular key?” Virtual nodes do not help, since a single key stays on one server; what helps is a local cache or distributing the key over several copies (`key#1` to `key#10`). After the Bloom filter: “How do you delete?” With a counting filter, or by building it anew at night.',
        'After Snowflake: “How do you get the machine number in Kubernetes?” From the name of the pod in a StatefulSet, or from a table with leases. After the token bucket: “What does the client see?” Status 429, `Retry-After`, and headers with the remaining amount. If you give the answer before the question is asked, you show experience.'],
      table: [['Block', 'Follow-up', 'Answer'], ['Ring', 'hot key', 'local cache, copies of the key'], ['Ring', 'different strengths', 'more virtual nodes'], ['Bloom', 'delete', 'counting filter or rebuild'], ['Snowflake', 'clock goes back', 'wait or refuse'], ['Snowflake', '5,000 ids in 1 ms', 'wait for the next millisecond'], ['Bucket', 'several servers', 'Lua script in Redis']],
      c: ['key', 'A hot key is not solved by hashing: it needs copies or a local cache.'], on: ['ring', 'bloom', 'ids', 'bucket'], hub: [['sys', 'rebalancing-hotspots']], note: '429 Too Many Requests   ·   Retry-After: 2', m: ['named', 'named', 'named'] },
    { tag: 'RECAP', n: 'On one page', h: 'Building blocks to take along',
      p: ['Four classes, four formulas, and for each one the trap in Java.',
        'In the next lesson they appear as parts of ten complete designs: ids in the URL shortener, sketches in the trending list, buckets at the gateway.'],
      table: [['Block', 'Core', 'Trap'], ['Hash ring', '`TreeMap`, 100+ points, `ceilingEntry`', '`String.hashCode()`'], ['Bloom filter', '10 bits, 7 hashes → 1 %', 'more elements than planned'], ['Snowflake', '41 + 10 + 12 bits', 'clock goes back, JSON number'], ['Token bucket', 'level + time, compute lazily', 'GET/SET race'], ['Count-Min', 'minimum over d rows', 'too high, never too low'], ['HyperLogLog', '12 KB, 0.8 %', 'cannot list the elements']],
      c: ['key', 'Know the formula, the trap, and the library.'], on: ['ring', 'bloom', 'ids', 'bucket'], note: 'where?  ·  in it?  ·  which number?  ·  may it?', m: ['4 + 2', 'constant', 'calculated'] },
  ],
  code: { title: 'JAVA', name: 'HashRing.java', noviz: true, note: 'Virtual nodes, replicas, distribution, and the effect of a failure, measured with 100,000 keys.', src: `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

public class HashRing {
    private final NavigableMap<Long, String> ring = new TreeMap<>();
    private final int points;
    HashRing(int points) { this.points = points; }

    static long hash(String s) {                              // 8 bytes of MD5: well mixed, the same on every JVM
        try {
            return ByteBuffer.wrap(MessageDigest.getInstance("MD5").digest(s.getBytes(StandardCharsets.UTF_8))).getLong();
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    void add(String node, int weight) { for (int i = 0; i < points * weight; i++) ring.put(hash(node + "#" + i), node); }
    void remove(String node) { ring.values().removeIf(node::equals); }

    String nodeFor(String key) {
        var e = ring.ceilingEntry(hash(key));
        return (e != null ? e : ring.firstEntry()).getValue();
    }
    List<String> replicas(String key, int n) {                // walk on until n different nodes are found
        Set<String> found = new LinkedHashSet<>();
        for (var part : List.of(ring.tailMap(hash(key), true), ring.headMap(hash(key), false)))
            for (String node : part.values()) {
                found.add(node);
                if (found.size() == n) return List.copyOf(found);
            }
        return List.copyOf(found);
    }
    Map<String, Integer> count(int keys) {
        Map<String, Integer> c = new TreeMap<>();
        for (int i = 0; i < keys; i++) c.merge(nodeFor("user:" + i), 1, Integer::sum);
        return c;
    }
    public static void main(String[] args) {
        for (int points : new int[]{1, 100, 1000}) {
            HashRing r = new HashRing(points);
            for (int i = 0; i < 5; i++) r.add("n" + i, 1);
            var c = r.count(100_000).values();
            System.out.printf(Locale.ROOT, "%4d points: smallest %5d, largest %5d (average 20000)%n", points, Collections.min(c), Collections.max(c));
        }
        HashRing r = new HashRing(200);
        for (int i = 0; i < 4; i++) r.add("n" + i, 1);
        r.add("big", 2);
        System.out.println("weights " + r.count(100_000));

        List<String> three = r.replicas("order:42", 3);
        System.out.println("replicas of order:42 " + three + ", first is the owner: " + three.getFirst().equals(r.nodeFor("order:42")));

        Map<String, String> before = new HashMap<>();
        for (int i = 0; i < 100_000; i++) before.put("user:" + i, r.nodeFor("user:" + i));
        r.remove("n0");
        int wrong = 0;
        Map<String, Integer> heirs = new TreeMap<>();
        for (var e : before.entrySet()) {
            String now = r.nodeFor(e.getKey());
            if (e.getValue().equals("n0")) heirs.merge(now, 1, Integer::sum);
            else if (!now.equals(e.getValue())) wrong++;
        }
        System.out.println("n0 fails: its keys go to " + heirs.keySet() + ", others moved: " + wrong);
    }
}
`, out: `   1 points: smallest  8682, largest 41452 (average 20000)
 100 points: smallest 18475, largest 21486 (average 20000)
1000 points: smallest 19139, largest 20644 (average 20000)
weights {big=30571, n0=16232, n1=16857, n2=16976, n3=19364}
replicas of order:42 [n1, big, n0], first is the owner: true
n0 fails: its keys go to [big, n1, n2, n3], others moved: 0` },
  codes: [{ title: 'JAVA', name: 'Sketches.java', noviz: true, note: 'Bloom filter with the calculated size, and a Count-Min sketch.', src: `import java.util.*;

public class Sketches {
    static long mix(long h) {                                  // finaliser of SplitMix64
        h = (h ^ h >>> 30) * 0xbf58476d1ce4e5b9L;
        h = (h ^ h >>> 27) * 0x94d049bb133111ebL;
        return h ^ h >>> 31;
    }
    static long hash(String s) {
        long h = 1125899906842597L;
        for (int i = 0; i < s.length(); i++) h = 31 * h + s.charAt(i);
        return mix(h);
    }
    static class Bloom {
        final BitSet bits; final int m, k;
        Bloom(int expected, double p) {
            m = (int) Math.ceil(-expected * Math.log(p) / (Math.log(2) * Math.log(2)));
            k = Math.max(1, (int) Math.round((double) m / expected * Math.log(2)));
            bits = new BitSet(m);
        }
        private int index(long h, int i) {                     // two halves replace k hash functions
            int h1 = (int) h, h2 = (int) (h >>> 32);
            return Math.floorMod(h1 + (long) i * h2, m);
        }
        void add(String s) { long h = hash(s); for (int i = 0; i < k; i++) bits.set(index(h, i)); }
        boolean mightContain(String s) {
            long h = hash(s);
            for (int i = 0; i < k; i++) if (!bits.get(index(h, i))) return false;
            return true;
        }
    }
    static class CountMin {
        final int[][] table;
        CountMin(int rows, int width) { table = new int[rows][width]; }
        private int cell(String s, int row) { return Math.floorMod(mix(hash(s) + row * 0x9e3779b97f4a7c15L), table[row].length); }
        void add(String s) { for (int r = 0; r < table.length; r++) table[r][cell(s, r)]++; }
        int estimate(String s) {
            int min = Integer.MAX_VALUE;
            for (int r = 0; r < table.length; r++) min = Math.min(min, table[r][cell(s, r)]);
            return min;
        }
    }
    static double falseRate(Bloom b, int inserted) {
        for (int i = 0; i < inserted; i++) b.add("in" + i);
        int wrong = 0;
        for (int i = 0; i < 100_000; i++) if (b.mightContain("out" + i)) wrong++;
        return wrong / 1000.0;
    }
    public static void main(String[] args) {
        Bloom b = new Bloom(100_000, 0.01);
        double rate = falseRate(b, 100_000);
        int missed = 0;
        for (int i = 0; i < 100_000; i++) if (!b.mightContain("in" + i)) missed++;
        System.out.println(b.m / 8 / 1024 + " KB, k = " + b.k + ", false negatives " + missed);
        System.out.println("error rate close to 1 %: " + (rate > 0.7 && rate < 1.3));
        System.out.println("three times as many as planned: above 20 %: " + (falseRate(new Bloom(100_000, 0.01), 300_000) > 20));

        CountMin sketch = new CountMin(4, 2000);
        Map<String, Integer> exact = new HashMap<>();
        Random random = new Random(3);
        for (int i = 0; i < 200_000; i++) {
            String tag = "#" + (int) (50_000 * Math.pow(random.nextDouble(), 6));      // few are very frequent
            sketch.add(tag);
            exact.merge(tag, 1, Integer::sum);
        }
        boolean neverTooLow = true;
        for (var e : exact.entrySet()) neverTooLow &= sketch.estimate(e.getKey()) >= e.getValue();
        int real = exact.get("#0"), estimated = sketch.estimate("#0");
        System.out.println(exact.size() / 1000 + ",000 different tags in 8,000 counters");
        System.out.println("never too low: " + neverTooLow + ", most frequent within 1 %: " + (estimated - real <= real / 100));
    }
}
`, out: `117 KB, k = 7, false negatives 0
error rate close to 1 %: true
three times as many as planned: above 20 %: true
36,000 different tags in 8,000 counters
never too low: true, most frequent within 1 %: true` },
  { title: 'JAVA', name: 'IdsAndTokens.java', noviz: true, note: 'Snowflake generator with eight threads and a clock that goes backwards; token bucket with an injected clock.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.function.LongSupplier;

public class IdsAndTokens {
    static class Snowflake {
        static final long EPOCH = 1_767_225_600_000L;          // 2026-01-01T00:00:00Z
        private final long machine; private final LongSupplier clock;
        private long last = -1, sequence;
        Snowflake(long machine, LongSupplier clock) {
            if (machine < 0 || machine > 1023) throw new IllegalArgumentException("machine 0–1023");
            this.machine = machine;
            this.clock = clock;
        }
        synchronized long next() {
            long now = clock.getAsLong();
            if (now < last) {
                if (last - now > 5) throw new IllegalStateException("clock went back " + (last - now) + " ms");
                now = last;                                    // small jump: continue with the last time
            }
            if (now == last) {
                sequence = (sequence + 1) & 4095;
                if (sequence == 0) while ((now = clock.getAsLong()) <= last) Thread.onSpinWait();
            } else sequence = 0;
            last = now;
            return (now - EPOCH) << 22 | machine << 12 | sequence;
        }
        static String explain(long id) {
            return "time " + ((id >>> 22) + EPOCH) + ", machine " + (id >>> 12 & 1023) + ", sequence " + (id & 4095);
        }
    }
    static class TokenBucket {
        private final double capacity, perSecond; private final LongSupplier nanos;
        private double tokens; private long last;
        TokenBucket(double capacity, double perSecond, LongSupplier nanos) {
            this.capacity = capacity; this.perSecond = perSecond; this.nanos = nanos;
            tokens = capacity;
            last = nanos.getAsLong();
        }
        synchronized boolean tryTake() {
            long now = nanos.getAsLong();
            tokens = Math.min(capacity, tokens + (now - last) / 1e9 * perSecond);
            last = now;
            if (tokens < 1) return false;
            tokens--;
            return true;
        }
    }
    public static void main(String[] args) throws Exception {
        long[] t = {Snowflake.EPOCH + 1000};
        Snowflake s = new Snowflake(7, () -> t[0]);
        long a = s.next(), b = s.next();
        t[0] -= 3;
        long c = s.next();
        System.out.println(a + " | " + Snowflake.explain(a));
        System.out.println("still ascending after 3 ms back: " + (a < b && b < c) + " | " + Snowflake.explain(c));
        t[0] -= 1000;
        try { s.next(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }

        Snowflake real = new Snowflake(1, System::currentTimeMillis);
        Set<Long> ids = ConcurrentHashMap.newKeySet();
        try (var pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 8; i++) pool.submit(() -> { for (int k = 0; k < 10_000; k++) ids.add(real.next()); });
        }
        System.out.println("8 threads: " + ids.size() + " different ids");
        System.out.println("safe in JavaScript: " + (real.next() < 1L << 53));

        long[] n = {0};
        TokenBucket bucket = new TokenBucket(5, 1, () -> n[0]);
        StringBuilder sb = new StringBuilder();
        for (double at : new double[]{0, 0, 0, 0, 0, 0, 0.5, 1, 2.5, 2.5}) {
            n[0] = (long) (at * 1e9);
            sb.append(bucket.tryTake() ? '+' : '-');
        }
        n[0] = 100_000_000_000L;
        int burst = 0;
        while (bucket.tryTake()) burst++;
        System.out.println(sb + ", after 100 s idle a burst of " + burst);
    }
}
`, out: `4194332672 | time 1767225601000, machine 7, sequence 0
still ascending after 3 ms back: true | time 1767225601000, machine 7, sequence 2
clock went back 1003 ms
8 threads: 80000 different ids
safe in JavaScript: false
+++++--++-, after 100 s idle a burst of 5` }],
  quiz: [['A Bloom filter answers “yes”. What does that mean?', ['The element is certainly in it', 'It is probably in it', 'The filter is full'], 1, 'The bits may have been set by other elements.'], ['Why are Snowflake ids good for a B-tree index?', ['They are short strings', 'They ascend with time', 'They are random'], 1, 'New rows are appended at the end instead of anywhere.'], ['Why is GET, calculate, SET in Redis not sufficient for a token bucket?', ['Redis is too slow', 'Two servers can take the same last token', 'SET has no TTL'], 1, 'The three steps must be atomic, for example as a Lua script.']],
  cheat: ['Hash over bytes: Murmur3, xxHash; `Math.floorMod`, never `Math.abs(h) % n`.', 'Ring: `TreeMap<Long, String>`, 100–200 points × weight; deviation ≈ 1/√points.', 'Replicas: walk on until n different servers.', 'Bloom: m = −n ln p / (ln 2)², 10 bits + 7 hashes → 1 %, no deletion.', 'Snowflake: 41 time | 10 machine | 12 counter; check the clock.', 'UUIDv7 is sorted by time, UUIDv4 is not.', 'Token bucket: `min(capacity, tokens + elapsed * rate)`; Lua in Redis.', 'Count-Min: minimum, never too low. HyperLogLog: distinct in 12 KB.'],
}),
'hld-roadmap-designs': lesson({
  min: 40,
  learn: ['Name the one hard problem in each of the ten designs of the roadmap', 'Sell a seat only once and combine this with a payment', 'Choose between fanout on write and on read', 'Deliver webhooks reliably, signed and without duplicate effect', 'Count clicks and trends in real time', 'Choose the Java stack for each design and give the reason'],
  met: ['Load', 'Hard part', 'Consistency'],
  boxes: [['api', 'Spring API', 'server', 'accepts, checks'], ['store', 'PostgreSQL', 'db', 'the truth'], ['fast', 'Redis', 'bolt', 'fast, may be lost'], ['log', 'Kafka', 'layers', 'later, in order']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'EACH DESIGN HAS ONE HARD PART', c: ['no double sale', 'fast redirect', 'order', 'exactly one payment', 'fanout', 'top K'] } },
  steps: [
    { tag: 'SETUP', n: 'Ten designs', h: 'Ten tasks, but only a few hard parts',
      p: ['The roadmap names ten systems. If you learn them separately, you learn ten drawings. More useful is the question: **what is hard about this one?** For ticket booking it is the last seat, for the URL shortener the read load, for the payment the repeated request, for the feed the user with ten million followers. The rest, gateway, services, database, cache, is almost the same everywhere.',
        'Each step here has the same structure: the hard part, the solution, the Java stack. The complete designs with numbers, data model and drawings are in the System Design course; the link in each step leads there. Read one step, close the page, and explain the design aloud for five minutes. After that, open the full design and compare.'],
      c: ['key', 'Find the hard part within the first five minutes and say it aloud.'], on: ['api', 'store', 'fast', 'log'], hub: [['sys', 'interview-framework']], note: 'hard part → solution → stack → what fails first', m: ['10 designs', '1 each', 'varies'] },
    { tag: 'CASE', n: '1 Tickets', h: 'Ticket booking: the last seat is sold once',
      p: ['Two users click on the same seat. First comes a **temporary hold** for ten minutes, then the payment, then the final booking. The hold must be atomic: `UPDATE seat SET held_by = ?, held_until = ? WHERE id = ? AND status = \'FREE\'` (or the hold has expired), and the number of changed rows decides. No `SELECT` before it, otherwise there is a gap. A unique index on (show, seat) in the booking table is the last safeguard.',
        'The payment can succeed after the hold has expired. Therefore check again when confirming, and if the seat is gone, refund automatically: a **saga** with the states HELD, PAID, CONFIRMED, REFUNDED. For the rush at the start of sales, put a virtual waiting room in front, with a sorted set in Redis, which admits only as many people as the database can bear. The seat map may be a few seconds old; the booking may not.'],
      c: ['key', 'One conditional UPDATE decides who gets the seat, not a lock in the JVM.'], on: ['api', 'store', 'fast'], hub: [['sys', 'design-hotel-booking'], ['sys', 'lld-movie-booking']], o: { mem: { l: 'SEAT A7', c: ['ana: 1 row changed ✓', 'ben: 0 rows ✗', '10 min → free again', 'payment too late → refund'], hl: [0, 3] } }, note: 'int rows = jdbc.sql("UPDATE seat SET … WHERE id = :id AND (status = \'FREE\' OR held_until < now())").update();', m: ['100,000 / s at the start', 'double sale', 'strict'] },
    { tag: 'CASE', n: '2 Short URLs', h: 'URL shortener: writing rarely, reading extremely often',
      p: ['The code is a number in **base 62**: seven characters give 3.5 trillion possibilities. The number comes from a sequence or a Snowflake generator, so there are no collisions. If codes should not be guessable, scramble the number reversibly or use random codes with a unique index and a second attempt. A custom alias uses the same table and the same index: whoever inserts first gets it.',
        'Reading goes through a CDN and Redis; the hit rate is above 90 %, because few links receive most of the clicks. Answer with **302**, not 301: a permanent redirect is stored by the browser, and you see no further clicks. Statistics go to Kafka asynchronously and never slow down the redirect. Expiry: check on reading, and delete in the background.'],
      c: ['warn', '301 is cached by the browser forever: no more statistics, and no change of the target.'], on: ['api', 'fast', 'store'], hub: [['sys', 'design-url-shortener']], o: { mem: { l: '125 IN BASE 62', c: ['125 = 2 · 62 + 1', '→ "21"', '62⁷ = 3.5 · 10¹²'], hl: [1] } }, note: 'GET /aZ3k9Qx → Redis → 302 Location: https://…   ·   click event → Kafka', m: ['100 : 1 reads', 'latency < 20 ms', 'may lag'] },
    { tag: 'CASE', n: '3 Chat', h: 'Chat as in WhatsApp or Slack: deliver, order, catch up',
      p: ['Each client holds a WebSocket to one of many servers. A registry in Redis knows which user is connected where. A message is first **stored**, then confirmed to the sender, and then forwarded to the recipient’s server, by Redis Pub/Sub or Kafka. If the recipient is offline, it waits in the store, and a push notification goes out. On reconnecting the client asks: “everything after number 4711”.',
        'Order is only needed **per conversation**. A consecutive number per conversation is better than a timestamp, since clocks differ. The client gives each message its own id, so a repeated transmission is recognised. History fits well in Cassandra, partitioned by conversation and sorted by number. For groups with 100,000 members, members fetch the messages themselves instead of having them delivered individually.'],
      c: ['key', 'Store first, then confirm. Order per conversation, by number and not by time.'], on: ['api', 'fast', 'log', 'store'], hub: [['sys', 'design-chat'], ['sys', 'realtime-push']], o: { mem: { l: 'STATES OF A MESSAGE', c: ['stored → ✓', 'arrived → ✓✓', 'read → blue', 'offline: catch up from no. 4711'], hl: [0] } }, note: 'PRIMARY KEY ((conversation_id), seq)   ·   Spring WebSocket + Redis registry', m: ['millions open', 'order, offline', 'per conversation'] },
    { tag: 'CASE', n: '4 Payment', h: 'Payment gateway: exactly one debit',
      p: ['The network breaks after the request: was the money debited or not? The client repeats with the same **idempotency key**. The server stores the key with a unique index before it does anything; a second request with the same key receives the stored answer. With the same key and a different amount: an error. The call to the bank carries the same key onward.',
        'If the bank does not answer, the state is **UNKNOWN**, not FAILED. A job queries the status until it is clear, and a daily reconciliation compares the own books with the bank’s file. Book in a **ledger** with double entries: never change rows, only add. Card data does not touch your servers if possible: the provider’s form returns a token, which reduces the scope of PCI DSS. Fraud checks run with fixed rules before the debit and with models afterwards.'],
      c: ['warn', 'Timeout is not failure. Whoever tries again without a key debits twice.'], on: ['api', 'store', 'log'], hub: [['sys', 'design-payment'], ['sys', 'design-wallet']], o: { mem: { l: 'KEY k1', c: ['1st request: INSERT ✓ → debit', 'answer lost', '2nd request: key exists', 'stored answer, no debit'], hl: [3] } }, note: 'INSERT INTO payment(idempotency_key, …) … ON CONFLICT DO NOTHING   ·   amounts: long cents or BigDecimal', m: ['1,000 / s', 'exactly once', 'strict'] },
    { tag: 'CASE', n: '5 Ad clicks', h: 'Ad click aggregator: count fast, bill correctly',
      p: ['Billions of clicks per day must appear on a dashboard within a minute and be correct on the invoice. Clicks go to Kafka immediately, a stream processor (Flink or Kafka Streams) counts per ad and **minute window**, and the results go into an OLAP database such as ClickHouse. Raw data is additionally stored in S3 for recalculation.',
        'Difficult: **duplicates**, solved with a click id signed when the ad was displayed, and a store of seen ids for some minutes. **Late events**: count by event time, with a watermark that waits a little. **Hot ads**: spread the key over several partitions (`ad#0` … `ad#9`) and add up afterwards. At night a batch job recounts from the raw data, and the invoice uses this result.'],
      c: ['key', 'The stream for the display, the recount from raw data for the invoice.'], on: ['log', 'store'], hub: [['sys', 'design-ad-click'], ['sys', 'stream-processing']], o: { mem: { l: 'WINDOW 12:00', c: ['12:00:10 ✓', '12:00:55 ✓', '12:00:58, arrives 12:01:03 ✓', '12:00:59, arrives 12:09 → recount'], hl: [2, 3] } }, note: 'stream.groupByKey().windowedBy(TimeWindows.ofSizeAndGrace(ofMinutes(1), ofSeconds(30))).count()', m: ['100,000 / s', 'duplicates, late', 'exact at night'] },
    { tag: 'CASE', n: '6 Cache', h: 'Distributed cache: shards, eviction, copies',
      p: ['Here you build Redis yourself. One node is a hash table with LRU or LFU eviction and expiry times, which are checked on reading and by random sampling in the background. Many nodes share the keys through **consistent hashing** or fixed slots. Each shard has a replica that takes over in case of failure; replication is asynchronous, so the last few writes can be lost. For a cache that is acceptable.',
        'The harder half is on the side of the user: **invalidation** after changes, protection against the **stampede** when a popular entry expires, and **hot keys**, which overload one shard. Describe Redis Cluster as the example, and name Caffeine as a small layer in front. When asked for strong consistency, answer honestly that this is then no longer a cache but a database.'],
      c: ['tip', 'Separate the two halves: how the cache is built, and how an application uses it properly.'], on: ['fast'], hub: [['sys', 'design-kv-store'], ['sys', 'eviction-policies']], note: 'client → hash(key) → shard → primary, asynchronously to the replica', m: ['1 M / s', 'hot keys', 'eventual'] },
    { tag: 'CASE', n: '7 News feed', h: 'News feed: distribute on writing or on reading',
      p: ['**Push**: with each post, its id is written into the prepared feed of every follower (a Redis list of 800 ids). Reading is instantaneous, but a star with ten million followers causes ten million writes. **Pull**: when opening the feed, fetch the latest posts of all followed people and merge them. Writing is cheap, reading expensive. The usual solution is **both**: push for normal users, pull for the few very large accounts, merged when reading.',
        'Page with a **cursor** (last id seen), not with OFFSET: new posts would otherwise shift the pages and show entries twice. The feed contains only ids; the content comes from a cache in one bulk query. The ranking calculates points from age, relationship and reactions for a few hundred candidates. In Java: fanout with Kafka consumers, feeds in Redis, merging with a `PriorityQueue`, exactly like “Merge k Sorted Lists”.'],
      c: ['key', 'Push for normal users, pull for stars, merge on reading.'], on: ['log', 'fast', 'api'], hub: [['sys', 'design-news-feed']], o: { mem: { l: 'READING THE FEED', c: ['prepared: 98, 91, 77', 'star: 95, 80', 'merged: 98, 95, 91, 80, 77', 'cursor 91 → continues with 80'], hl: [2] } }, note: 'WHERE id < :cursor ORDER BY id DESC LIMIT 20', m: ['100 : 1 reads', 'stars', 'seconds late: ok'] },
    { tag: 'CASE', n: '8 Rate limiter', h: 'Rate limiter as a service',
      p: ['The algorithm, a token bucket, is known from the previous lesson. The design is about the surroundings: **where** (at the gateway, before anything expensive happens), **by what** (API key, user, IP address, endpoint, possibly several rules at once), and **where the rules come from** (a configuration that instances load periodically). The state is in Redis, the check runs as a Lua script.',
        'The answer is 429 with `Retry-After`. Decide consciously what happens if Redis is not reachable: let pass with a rough local limit, but refuse for logins and SMS. For very high rates, let each instance fetch tokens in packages. Distinguish it from **load shedding**: a rate limiter protects fairness between clients, load shedding protects the system itself, regardless of who asks.'],
      c: ['tip', 'Fail open or fail closed? Decide per endpoint and say so unprompted.'], on: ['api', 'fast'], hub: [['sys', 'design-rate-limiter']], note: 'Spring Cloud Gateway: RequestRateLimiter=replenishRate 10, burstCapacity 20', m: ['every request', '< 1 ms', 'approximate'] },
    { tag: 'CASE', n: '9 Webhooks', h: 'Webhooks: calling servers that do not belong to you',
      p: ['You report events to customers’ servers, which may be slow, wrong or offline. Therefore: write the event into an outbox within the transaction, then deliver from a queue, **with separate limits per customer**, so that one dead server does not hold up everybody. On failure, repeat with growing pauses over one to three days, then mark as failed, notify, and offer a “send again” button.',
        'The recipient must trust you and recognise repetitions. **Sign** with HMAC over timestamp and body; the recipient checks both, with a constant-time comparison (`MessageDigest.isEqual`), and refuses old timestamps. Each event has an id: delivery is at least once, the recipient ignores known ids. On your side check the target address: whoever registers `http://169.254.169.254/` wants to reach your internal network (SSRF).'],
      c: ['warn', 'A customer’s URL is untrusted input: block private addresses, otherwise SSRF.'], on: ['store', 'log', 'api'], hub: [['sys', 'design-notifications'], ['sys', 'delivery-semantics']], o: { mem: { l: 'ATTEMPTS', c: ['now', '1 min', '5 min', '30 min', '2 h', '… 3 days → failed'], hl: [5] } }, note: 'X-Signature: t=1767225600, v1=HMAC_SHA256(secret, t + "." + body)', m: ['peaks', 'foreign servers', 'at least once'] },
    { tag: 'CASE', n: '10 Trends', h: 'Trending hashtags: top K in a sliding window',
      p: ['Which ten hashtags were the most frequent in the last hour? Count per hashtag and **minute** and slide the window by adding the new minute and subtracting the oldest one. The top ten come from a min-heap of size ten. With partitioning by hashtag, each partition delivers its own top ten, and a final step merges them; that is exact, because each hashtag is counted in only one place.',
        'If there are too many different ones, a **Count-Min sketch** per minute replaces the map, and sketches can be added. “Trending” does not mean “most frequent”, by the way: #monday is always frequent. So compare with the usual value, for example (current − average) / √average. Add protection against bots by counting users instead of posts. In Java: Kafka Streams or Flink, result every few seconds as a sorted set in Redis.'],
      c: ['key', 'Trend = far above the usual value, not simply frequent.'], on: ['log', 'fast'], hub: [['sys', 'design-leaderboard'], ['sys', 'stream-processing']], o: { mem: { l: 'POINTS = (now − usual) / √usual', c: ['#monday: 1000 against 990 → 0.3', '#quake: 300 against 4 → 148'], hl: [1] } }, note: 'window += minute[now]; window -= minute[now - 60];', m: ['50,000 / s', 'sliding top K', 'approximate'] },
    { tag: 'BRIDGE', n: 'Patterns', h: 'What the ten have in common',
      p: ['After ten designs you see repetitions. **A conditional UPDATE or a unique index** decides races (seat, alias, idempotency key). **An outbox** connects the database with everything outside (tickets, payment, webhooks). **Per key in order, otherwise parallel** (conversation, ad, hashtag). **Prepare when reading is frequent** (feed, short URL). **Approximate for the display, exact for the money** (clicks, trends).',
        'With these five sentences you can also approach an unknown task. Ask: where can two people want the same thing? What must not be lost? What is read a hundred times more often than written? What may be old by a few seconds? Each answer points to one of the patterns.'],
      table: [['Pattern', 'Designs'], ['Conditional UPDATE, unique index', 'tickets, URL alias, payment'], ['Idempotency key, processed ids', 'payment, webhooks, clicks, chat'], ['Outbox + broker', 'tickets, payment, webhooks'], ['Order per key', 'chat, clicks'], ['Precompute for reading', 'feed, short URL, trends'], ['Hot key: split or cache', 'clicks, cache, feed'], ['Fast estimate + exact recount', 'clicks, trends']],
      c: ['key', 'Races, losses, read load, staleness: four questions for every new design.'], on: ['api', 'store', 'fast', 'log'], note: 'Who competes?  ·  What must not be lost?  ·  What is read often?  ·  What may be old?', m: ['–', '5 patterns', '–'] },
    { tag: 'TRADE-OFF', n: 'Stack', h: 'The Java stack for each design',
      p: ['The basis is always the same: Spring Boot, PostgreSQL, Redis, Kafka. What differs is where the emphasis lies. Say why you add something: “ClickHouse, since the dashboard aggregates billions of rows over free time ranges.” For most parts the opposite is just as valuable: “No Cassandra here, 200 bookings per second fit into one PostgreSQL.”',
        'With virtual threads (Java 21) you can write blocking code for thousands of simultaneous requests. WebFlux remains worthwhile for streaming and for gateways. State which of these technologies you have used yourself.'],
      table: [['Design', 'Centre of the stack'], ['Tickets', 'PostgreSQL, `JdbcClient`, Redis waiting room'], ['Short URL', 'Redis, CDN, Snowflake ids'], ['Chat', 'Spring WebSocket, Redis, Cassandra'], ['Payment', 'PostgreSQL ledger, outbox, Resilience4j'], ['Ad clicks', 'Kafka, Flink, ClickHouse'], ['Feed', 'Kafka consumers, Redis lists'], ['Rate limiter', 'Spring Cloud Gateway, Redis Lua'], ['Webhooks', 'outbox, Kafka, `HttpClient`, HMAC'], ['Trends', 'Kafka Streams, Redis sorted set']],
      c: ['tip', 'Also say what you leave out and which number justifies it.'], on: ['api', 'store', 'fast', 'log'], note: 'Spring Boot + PostgreSQL + Redis + Kafka, then one special part per design', m: ['by need', 'one each', 'by need'] },
    { tag: 'INTERVIEW', n: 'Typical digging', h: 'Questions that decide the interview',
      p: ['Interviewers dig where candidates become vague. For tickets: “What if the payment succeeds, but your server crashes before the confirmation?” (The provider’s webhook or the status query completes it; the state is in the database.) For the feed: “A user deletes a post, what now?” (The id remains in the feeds, and it is filtered out when the content is loaded.)',
        'For chat: “Two devices per user?” (The registry holds several connections, and the read position is stored per device.) For short URLs: “Someone shortens a malicious address?” (Check against a blocklist, on creating and later again.) For clicks: “The stream processor fails for ten minutes?” (Kafka keeps the data, the processor continues from its last checkpoint, and the dashboard shows a delay.) Always name the state and where it is stored.'],
      table: [['Question', 'Short answer'], ['Crash after the payment?', 'state PAID or UNKNOWN + status query'], ['Unfollow or delete?', 'filter on reading'], ['One customer’s webhook hangs?', 'own limit per customer'], ['Consumer processed, not committed?', 'delivered again, id known'], ['Ten times as many users?', 'read path: cache; write path: partition']],
      c: ['key', 'Every failure question: which state is stored where, and who continues from it?'], on: ['store', 'log'], hub: [['sys', 'partial-failure']], note: 'state in the database + someone who continues it = recoverable', m: ['–', 'failures', '–'] },
    { tag: 'RECAP', n: 'On one page', h: 'Ten designs in ten lines',
      p: ['Cover the right-hand column and say the core of each design. Then do the same with the stack.',
        'The last lesson leaves the individual system and looks at the whole company: architecture of applications, data and security, and how decisions are recorded.'],
      table: [['Design', 'Core'], ['Tickets', 'hold by conditional UPDATE, saga with refund'], ['Short URL', 'base 62, cache, 302'], ['Chat', 'store, confirm, number per conversation'], ['Payment', 'idempotency key, UNKNOWN, ledger'], ['Ad clicks', 'event time, dedupe, recount'], ['Cache', 'sharding, eviction, replica'], ['Feed', 'push + pull, cursor'], ['Rate limiter', 'token bucket in Redis, 429'], ['Webhooks', 'outbox, retries, HMAC, SSRF check'], ['Trends', 'minutes, heap, against the usual value']],
      c: ['key', 'If you can say the core in one sentence, you can derive the rest.'], on: ['api', 'store', 'fast', 'log'], note: 'hard part → solution → stack → failure', m: ['10', '10', '10'] },
  ],
  code: { title: 'JAVA', name: 'TicketSale.java', noviz: true, note: 'Hold, pay with an idempotency key, confirm or refund. 200 threads want the same seat.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class TicketSale {
    enum Status { FREE, HELD, SOLD }
    record Seat(Status status, String user, long until) {}

    static class Seats {                                    // stands for the table; each method is one SQL statement
        private final ConcurrentMap<String, Seat> table = new ConcurrentHashMap<>();
        Seats(String... ids) { for (String id : ids) table.put(id, new Seat(Status.FREE, null, 0)); }
        /** UPDATE … SET HELD WHERE id = ? AND (status = FREE OR status = HELD AND until <= now) */
        boolean hold(String id, String user, long now, long ttl) { return update(id, now, user, s ->
            s.status() == Status.FREE || s.status() == Status.HELD && s.until() <= now ? new Seat(Status.HELD, user, now + ttl) : null); }
        /** UPDATE … SET SOLD WHERE id = ? AND status = HELD AND user = ? AND until > now */
        boolean confirm(String id, String user, long now) { return update(id, now, user, s ->
            s.status() == Status.HELD && s.user().equals(user) && s.until() > now ? new Seat(Status.SOLD, user, 0) : null); }
        private boolean update(String id, long now, String user, java.util.function.UnaryOperator<Seat> change) {
            boolean[] changed = {false};
            table.computeIfPresent(id, (k, s) -> { Seat n = change.apply(s); changed[0] = n != null; return n != null ? n : s; });
            return changed[0];                               // = 1 row changed
        }
    }
    static class Payments {
        private final ConcurrentMap<String, String> byKey = new ConcurrentHashMap<>();
        final AtomicInteger debits = new AtomicInteger(), refunds = new AtomicInteger();
        String pay(String key, long cents) {                 // the same key: the same answer, no second debit
            return byKey.computeIfAbsent(key, k -> "payment-" + debits.incrementAndGet() + " " + cents);
        }
        void refund(String payment) { refunds.incrementAndGet(); }
    }
    static String book(Seats seats, Payments payments, String seat, String user, long paidAt) {
        String payment = payments.pay(user + ":" + seat, 4500);
        if (seats.confirm(seat, user, paidAt)) return "CONFIRMED";
        payments.refund(payment);
        return "REFUNDED";
    }
    public static void main(String[] args) throws Exception {
        Seats seats = new Seats("A7", "A8");
        AtomicInteger winners = new AtomicInteger();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 200; i++) { String u = "user" + i; pool.submit(() -> { if (seats.hold("A7", u, 0, 600)) winners.incrementAndGet(); }); }
        }
        System.out.println("200 want A7, holds given: " + winners);

        Payments payments = new Payments();
        System.out.println("ana holds A8: " + seats.hold("A8", "ana", 0, 600) + ", ben too: " + seats.hold("A8", "ben", 300, 600));
        System.out.println("ben after the expiry: " + seats.hold("A8", "ben", 600, 600));
        System.out.println("ana pays too late: " + book(seats, payments, "A8", "ana", 610));
        System.out.println("ben pays in time:  " + book(seats, payments, "A8", "ben", 700));
        payments.pay("ben:A8", 4500);                        // the network broke, the client repeats
        System.out.println("debits " + payments.debits + ", refunds " + payments.refunds);
        System.out.println(seats.table.get("A8"));
    }
}
`, out: `200 want A7, holds given: 1
ana holds A8: true, ben too: false
ben after the expiry: true
ana pays too late: REFUNDED
ben pays in time:  CONFIRMED
debits 2, refunds 1
Seat[status=SOLD, user=ben, until=0]` },
  codes: [{ title: 'JAVA', name: 'CodesAndFeeds.java', noviz: true, note: 'Base 62, a hybrid feed with a cursor, and a signed webhook.', src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.stream.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class CodesAndFeeds {
    static final String DIGITS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    static String encode(long n) {
        StringBuilder sb = new StringBuilder();
        do { sb.append(DIGITS.charAt((int) (n % 62))); n /= 62; } while (n > 0);
        return sb.reverse().toString();
    }
    static long decode(String s) {
        long n = 0;
        for (char c : s.toCharArray()) n = n * 62 + DIGITS.indexOf(c);
        return n;
    }

    static class Feed {
        static final int STAR = 3;                           // from this number of followers on: pull
        final Map<String, Set<String>> followers = new HashMap<>(), following = new HashMap<>();
        final Map<String, List<Long>> posts = new HashMap<>(), prepared = new HashMap<>();
        int writes;
        void follow(String who, String whom) {
            followers.computeIfAbsent(whom, k -> new TreeSet<>()).add(who);
            following.computeIfAbsent(who, k -> new TreeSet<>()).add(whom);
        }
        void post(String author, long id) {
            posts.computeIfAbsent(author, k -> new ArrayList<>()).addFirst(id);
            Set<String> f = followers.getOrDefault(author, Set.of());
            if (f.size() < STAR) for (String u : f) { prepared.computeIfAbsent(u, k -> new ArrayList<>()).addFirst(id); writes++; }
        }
        List<Long> page(String user, long cursor, int size) {        // merge k sorted lists
            List<List<Long>> lists = new ArrayList<>(List.of(prepared.getOrDefault(user, List.of())));
            for (String a : following.getOrDefault(user, Set.of()))
                if (followers.get(a).size() >= STAR) lists.add(posts.getOrDefault(a, List.of()));
            return lists.stream().flatMap(l -> l.stream().filter(id -> id < cursor).limit(size))
                .distinct().sorted(Comparator.reverseOrder()).limit(size).toList();
        }
    }
    static String sign(String secret, long time, String body) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal((time + "." + body).getBytes(StandardCharsets.UTF_8)));
    }
    static boolean verify(String secret, long time, String body, String signature, long now) throws Exception {
        if (Math.abs(now - time) > 300) return false;                // old: possibly recorded and replayed
        return MessageDigest.isEqual(sign(secret, time, body).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8));
    }
    public static void main(String[] args) throws Exception {
        System.out.println(encode(125) + " " + encode(3_500_000_000_000L) + " " + decode(encode(987_654_321L)));

        Feed feed = new Feed();
        for (String u : List.of("ana", "ben", "eve")) feed.follow(u, "star");
        feed.follow("ana", "tom");
        feed.post("tom", 77); feed.post("star", 80); feed.post("tom", 91); feed.post("star", 95); feed.post("tom", 98);
        List<Long> first = feed.page("ana", Long.MAX_VALUE, 3);
        feed.post("tom", 99);                                        // a new post between the two pages
        System.out.println("page 1 " + first + ", page 2 " + feed.page("ana", first.getLast(), 3) + ", feed writes " + feed.writes);

        String body = "{\\"event\\":\\"paid\\"}", s = sign("secret", 1000, body);
        System.out.println("genuine " + verify("secret", 1000, body, s, 1010)
            + ", changed " + verify("secret", 1000, body.replace("paid", "free"), s, 1010)
            + ", replayed after an hour " + verify("secret", 1000, body, s, 4600));
    }
}
`, out: `21 ZCpdjxe 987654321
page 1 [98, 95, 91], page 2 [80, 77], feed writes 4
genuine true, changed false, replayed after an hour false` },
  { title: 'JAVA', name: 'Streams.java', noviz: true, note: 'Clicks by event time with deduplication, and trends compared with the usual value.', src: `import java.util.*;
import java.util.stream.*;

public class Streams {
    record Click(String id, String ad, int eventTime) {}

    static class Aggregator {                                // window = 60 s, waits 30 s for late events
        final Map<Integer, Map<String, Integer>> open = new TreeMap<>();
        final Set<String> seen = new HashSet<>();            // in practice with expiry
        final List<String> closed = new ArrayList<>();
        int watermark, duplicates, tooLate;
        void accept(Click c) {
            int window = c.eventTime() / 60;
            if (!seen.add(c.id())) { duplicates++; return; }
            if ((window + 1) * 60 <= watermark) { tooLate++; return; }        // for the nightly recount
            open.computeIfAbsent(window, k -> new TreeMap<>()).merge(c.ad(), 1, Integer::sum);
            watermark = Math.max(watermark, c.eventTime() - 30);
            open.entrySet().removeIf(e -> {
                boolean done = (e.getKey() + 1) * 60 <= watermark;
                if (done) closed.add("minute " + e.getKey() + " " + e.getValue());
                return done;
            });
        }
    }
    static class Trends {
        final int minutes; final Deque<Map<String, Integer>> slots = new ArrayDeque<>();
        final Map<String, Integer> window = new HashMap<>();
        Trends(int minutes) { this.minutes = minutes; }
        void minute(Map<String, Integer> counts) {
            slots.addLast(counts);
            counts.forEach((t, n) -> window.merge(t, n, Integer::sum));
            if (slots.size() > minutes)
                slots.removeFirst().forEach((t, n) -> window.computeIfPresent(t, (k, v) -> v.equals(n) ? null : v - n));
        }
        List<String> top(int k, Map<String, Integer> usual) {
            Comparator<String> byScore = Comparator.comparingDouble(t -> (window.get(t) - usual.getOrDefault(t, 1)) / Math.sqrt(usual.getOrDefault(t, 1)));
            PriorityQueue<String> heap = new PriorityQueue<>(byScore);
            for (String t : window.keySet()) { heap.add(t); if (heap.size() > k) heap.poll(); }
            return heap.stream().sorted(byScore.reversed()).toList();
        }
    }
    public static void main(String[] args) {
        Aggregator a = new Aggregator();
        for (Click c : List.of(new Click("c1", "x", 10), new Click("c2", "y", 55), new Click("c1", "x", 10),
                new Click("c3", "x", 63), new Click("c4", "x", 58),          // 58 arrives after 63: still in time
                new Click("c5", "y", 95),                                    // watermark 65: minute 0 is closed
                new Click("c6", "x", 59)))                                   // now it is too late
            a.accept(c);
        System.out.println(a.closed + ", open " + a.open + ", duplicates " + a.duplicates + ", too late " + a.tooLate);

        Trends t = new Trends(3);
        Map<String, Integer> usual = Map.of("#monday", 990, "#coffee", 300, "#quake", 4);
        t.minute(Map.of("#monday", 330, "#coffee", 100, "#old", 500));
        t.minute(Map.of("#monday", 340, "#coffee", 100));
        t.minute(Map.of("#monday", 330, "#coffee", 101, "#quake", 100));
        t.minute(Map.of("#monday", 330, "#coffee", 99, "#quake", 200));      // the first minute drops out
        System.out.println("most frequent: " + t.window.entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow());
        System.out.println("trending:      " + t.top(2, usual) + ", #old still counted: " + t.window.containsKey("#old"));
    }
}
`, out: `[minute 0 {x=2, y=1}], open {1={x=1, y=1}}, duplicates 1, too late 1
most frequent: #monday=1000
trending:      [#quake, #monday], #old still counted: false` }],
  quiz: [['Two users want the last seat at once. What decides?', ['`synchronized` in the service', 'A conditional UPDATE and its number of changed rows', 'The timestamp of the browsers'], 1, 'The database is shared by all instances; exactly one UPDATE finds the row free.'], ['The bank does not answer within the timeout. Which state does the payment have?', ['FAILED', 'UNKNOWN', 'PAID'], 1, 'The debit may have taken place; a status query clarifies it.'], ['Why paging with a cursor in a feed?', ['It looks better', 'New posts do not shift the next page', 'OFFSET is not SQL'], 1, 'And the database does not have to count past skipped rows.']],
  cheat: ['Tickets: conditional UPDATE, hold with expiry, saga with refund, waiting room.', 'Short URL: base 62 (7 characters = 3.5 trillion), Redis, 302.', 'Chat: store → confirm → deliver; number per conversation; catch up.', 'Payment: idempotency key, timeout = UNKNOWN, ledger, reconciliation.', 'Clicks: click id, event time + watermark, recount for the invoice.', 'Feed: push for normal, pull for stars, cursor.', 'Webhooks: outbox, limit per customer, retries for days, HMAC + time, SSRF check.', 'Trends: minute slots, heap of k, compared with the usual value.'],
}),
'enterprise-architecture': lesson({
  min: 32,
  learn: ['Distinguish enterprise, solution and software architecture', 'Separate domains and choose the kind of integration', 'Decide who owns which data and how others get it', 'Apply zero trust, threat modelling and least privilege to a Java system', 'Record decisions as ADRs and check rules automatically', 'Modernise a legacy system step by step'],
  met: ['View', 'Question', 'Result'],
  boxes: [['biz', 'Business', 'user', 'capabilities, domains'], ['app', 'Applications', 'server', 'who does what?'], ['data', 'Data', 'db', 'who owns what?'], ['sec', 'Security', 'shield', 'who may do what?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FROM THE BUSINESS TO THE CODE', c: ['capability', 'domain', 'application', 'module', 'class'] } },
  steps: [
    { tag: 'SETUP', n: 'The larger picture', h: 'From one system to a hundred',
      p: ['So far each design had one system. A company has a hundred or more: purchased, self-written, from three decades. The questions change: which application is responsible for customer data? What happens to the old billing system? Who may decide on a new database? This is **enterprise architecture**, and from the level of senior engineer onwards you are expected to join the conversation.',
        'Three levels are distinguished. **Enterprise architecture** considers all applications and the direction over years. **Solution architecture** designs a project across several systems. **Software architecture** is the interior of one application: modules, layers, technologies. As a Java engineer you work on the third and contribute to the second; whoever knows the first makes better decisions in both.'],
      c: ['key', 'Three levels: all applications, one project, one application.'], on: ['biz', 'app', 'data', 'sec'], note: 'enterprise (years) → solution (months) → software (weeks)', m: ['all', 'who, why', 'direction'] },
    { tag: 'CONCEPT', n: 'Four views', h: 'Business, application, data, technology',
      p: ['Frameworks such as **TOGAF** arrange the topic in four views: business (what the company can do), application (which systems support that), data (which information, who owns it), and technology (on what it runs). Security cuts across all of them. You do not need to know TOGAF by heart; the four questions are useful even without the framework.',
        'For drawings the **C4 model** has become established, with four levels of zoom: context (the system and its neighbours), containers (applications and databases), components (inside one application), code. Two of them suffice in most cases, context and containers. Draw arrows with a verb and a protocol: “reads orders, HTTPS/JSON” says more than a bare line. Diagrams as text, with Structurizr or PlantUML, live in the repository and change with the code.'],
      table: [['C4 level', 'Shows', 'For whom'], ['1 Context', 'system, users, neighbours', 'everyone'], ['2 Container', 'applications, databases, brokers', 'developers, operations'], ['3 Component', 'modules in one application', 'the team'], ['4 Code', 'classes', 'rarely needed']],
      c: ['tip', 'Context and container diagram: with these two you can explain almost any system.'], on: ['biz', 'app', 'data'], note: 'C4 container ≠ Docker container: here it means any separately running part', m: ['4 views', 'C4', '2 diagrams'] },
    { tag: 'CONCEPT', n: 'Domains', h: 'Cut applications along the business',
      p: ['Good boundaries follow the business, not the technology. A **capability** is something the company must be able to do: accept orders, invoice, ship. From this come **bounded contexts**, each with its own language: “customer” means an address in shipping and a debtor in accounting. One shared customer class for all would be a compromise that suits nobody.',
        '**Conway’s law** says that systems mirror the communication structure of the organisation. So one team should own a domain completely, from the interface to the database. If a change regularly needs three teams, the boundary is in the wrong place. Distinguish as well: **core** (what sets you apart from competitors, write it yourself), **supporting** (simple), **generic** (buy: accounting, login, e-mail).'],
      c: ['key', 'Core: build. Generic: buy. Boundary: where the language changes.'], on: ['biz', 'app'], hub: [['sys', 'microservices']], o: { mem: { l: '“CUSTOMER” IN THREE CONTEXTS', c: ['sales: interests, offers', 'shipping: address', 'accounting: debtor, limit'], hl: [0, 1, 2] } }, note: 'Conway: the system looks like the organisation that builds it', m: ['business', 'whose?', 'context map'] },
    { tag: 'CONCEPT', n: 'Integration', h: 'How applications speak with each other',
      p: ['Four styles, from bad to good depending on the case: **shared database** (quick, but every change of a table breaks others), **file transfer** (robust, once a day, still common with banks), **synchronous API** (current answer, but both must be running), **events** (decoupled, with delay). Point-to-point connections between 30 systems can become 435; a broker or an API gateway keeps this in order.',
        'An old **ESB** routes messages and also contains business rules, and thus becomes a bottleneck of the whole company. Better: “smart endpoints, dumb pipes”. When connecting to a foreign or old system, build an **anti-corruption layer**: a small adapter translates its terms into yours, so its peculiarities do not spread. In Java, Spring Integration and Apache Camel help with many formats and protocols.'],
      table: [['Style', 'Coupling', 'Suitable for'], ['Shared database', 'very strong', 'avoid'], ['File', 'loose, late', 'mass data, partners'], ['API', 'both at the same time', 'queries, immediate answers'], ['Events', 'loose, seconds', 'informing several others']],
      c: ['warn', 'Two applications on the same tables: neither can change anything any more.'], on: ['app'], bad: ['data'], hub: [['sys', 'dataflow-modes']], note: 'n · (n − 1) / 2: 30 systems → 435 possible connections', m: ['between systems', 'sync or not?', 'contracts'] },
    { tag: 'CONCEPT', n: 'Contracts', h: 'Interfaces that survive years',
      p: ['An interface between teams is a **contract**: described with OpenAPI, AsyncAPI, or an Avro schema, versioned, with an owner and a promise of how long old versions continue. Compatible is what adds optional things. Incompatible is removing, renaming, making something mandatory, or changing a meaning. Readers should ignore unknown fields; in Jackson this is `FAIL_ON_UNKNOWN_PROPERTIES = false`, the default in Spring Boot.',
        'Contract tests check this before deployment: with Pact or Spring Cloud Contract the consumer states what it needs, and the provider’s build checks it. For events a **schema registry** refuses incompatible changes. When switching off an old version: announce it, measure who still uses it, send `Deprecation` and `Sunset` headers, and only then remove it.'],
      c: ['key', 'Adding something optional is compatible. Everything else needs a new version.'], on: ['app', 'data'], hub: [['sys', 'schema-evolution']], o: { mem: { l: 'COMPATIBLE?', c: ['+ optional field ✓', '− field ✗', 'rename ✗', 'optional → mandatory ✗', '+ enum value: ask the readers'], hl: [1, 2, 3] } }, note: 'expand (both) → migrate (consumers) → contract (remove the old one)', m: ['teams', 'compatible?', 'version'] },
    { tag: 'CONCEPT', n: 'Data ownership', h: 'Data architecture: one owner per kind of data',
      p: ['For each kind of data there is exactly **one leading system** (system of record). Others receive copies through events or an API but do not change them. If customer addresses are maintained in three places, **master data management** is needed to find duplicates and form one agreed record. That is expensive; clear ownership from the start is cheaper.',
        'Separate **operational** data (many small transactions, PostgreSQL) from **analytical** data (large evaluations). For the latter there is the data warehouse with a fixed structure, the data lake with raw files, and the lakehouse, which adds tables with transactions to the lake (Apache Iceberg, Delta). In a **data mesh**, domains offer their data as a product, with a schema, quality promise and contact. Data flows there through change data capture, not through nightly queries on the production database.'],
      c: ['key', 'One owner writes, all others read copies.'], on: ['data'], hub: [['sys', 'oltp-olap'], ['sys', 'cdc-event-sourcing']], o: { mem: { l: 'FLOW OF AN ADDRESS', c: ['CRM owns it', 'event AddressChanged', 'shipping: copy', 'warehouse: history'], hl: [0] } }, note: 'PostgreSQL → Debezium → Kafka → Iceberg / warehouse → report', m: ['data', 'who owns it?', 'catalogue'] },
    { tag: 'CONCEPT', n: 'Governing data', h: 'Protection, retention and origin of data',
      p: ['**Classify** first: public, internal, confidential, personal. From the class follow encryption, access and retention. Personal data is subject to laws such as the GDPR or India’s DPDP Act: purpose, consent, information, deletion. Deletion must be planned in the design, since the data is also in backups, logs, events and in the warehouse. A practical method is **crypto-shredding**: one key per person, and deleting the key makes all copies unreadable.',
        'Record **lineage**, that is, where a number in the report comes from, and define quality rules such as “no order without a customer”. In a Java application this begins small: no personal data in logs, `toString()` of an entity without e-mail and address, test data generated and not copied from production.'],
      c: ['warn', 'Logs, backups, events and test systems also contain personal data. Deletion must reach them.'], on: ['data', 'sec'], bad: ['data'], note: 'public · internal · confidential · personal   →   access, encryption, retention', m: ['data', 'how long?', 'classes'] },
    { tag: 'CONCEPT', n: 'Security', h: 'Security architecture: trust nobody automatically',
      p: ['The old idea was a wall: outside dangerous, inside safe. **Zero trust** says: every request is authenticated and authorised, even from the internal network. In concrete terms: a central identity provider (Keycloak, Entra ID, Okta) with OpenID Connect, services check the token themselves, mTLS between services, short-lived credentials, and least privilege, also for the database user of an application.',
        '**Defence in depth**: several layers, so that one error is not sufficient. The gateway checks the token, the service checks the role, the query filters by tenant, the database encrypts. The most frequent error in practice is not cryptography but missing authorisation on an object: `/orders/4711` shows the order of a different customer (OWASP: Broken Access Control).'],
      c: ['key', 'Each service checks itself: who is it, may they do this, does this object belong to them?'], on: ['sec', 'app'], hub: [['sys', 'security-at-scale']], o: { mem: { l: 'LAYERS FOR GET /orders/4711', c: ['TLS', 'token valid?', 'role?', 'own order?', 'encrypted storage'], hl: [3] } }, note: '@PostAuthorize("returnObject.customerId == authentication.name")', m: ['all levels', 'who may?', 'layers'] },
    { tag: 'CONCEPT', n: 'Threat model', h: 'Think about attacks before writing the code',
      p: ['A **threat model** needs one hour and a container diagram. Go along each arrow that crosses a trust boundary and ask with **STRIDE**: could someone pretend to be another (Spoofing), change data (Tampering), deny an action (Repudiation), read along (Information disclosure), cause an outage (Denial of service), or gain rights (Elevation of privilege)? Each realistic threat gets a measure or a conscious decision.',
        'To this belongs the **supply chain**: a Java application consists for the most part of foreign libraries, as Log4Shell showed in 2021. Create a list of components (SBOM, CycloneDX) with each build, scan it, update in small steps, sign images. Secrets belong in a vault and are changed regularly; if one ends up in Git, it counts as stolen, even if the commit is removed.'],
      table: [['STRIDE', 'Typical measure'], ['Spoofing', 'OIDC, mTLS'], ['Tampering', 'TLS, signature'], ['Repudiation', 'audit log that is only appended to'], ['Information disclosure', 'encryption, authorisation per object'], ['Denial of service', 'rate limit, timeouts, size limits'], ['Elevation of privilege', 'least privilege, checks on the server']],
      c: ['tip', 'A trust boundary is wherever data comes from somebody you do not control.'], on: ['sec'], note: 'arrow across a boundary → six questions → measure or accepted risk', m: ['design', 'STRIDE', 'measures'] },
    { tag: 'SOLUTION', n: 'ADR', h: 'Record decisions, with the reason',
      p: ['After two years nobody remembers why Kafka was chosen. An **Architecture Decision Record** is a page of text in the repository: title, status, context, decision, consequences (good **and** bad), rejected alternatives. It is never rewritten: a new decision gets a new number and replaces the old one. This is how newcomers read the history of a system.',
        'Write an ADR if the decision is expensive to reverse: database, messaging, splitting services, authentication. Not for the name of a class. In interviews this is a strong signal: “We recorded this as an ADR; the rejected alternative was RabbitMQ, since we needed the events again later.” It shows that you decide instead of following habits.'],
      c: ['key', 'Context, decision, consequences, alternatives. Without disadvantages it is advertising.'], on: ['app'], o: { mem: { l: 'ADR-007', c: ['status: accepted', 'context: 5 consumers, replay', 'decision: Kafka', 'consequence: operation, lag', 'replaces ADR-003'], hl: [1, 3] } }, note: 'docs/adr/0007-kafka-for-order-events.md', m: ['expensive decisions', 'why?', 'one page'] },
    { tag: 'SOLUTION', n: 'Governance', h: 'Rules that check themselves',
      p: ['**Governance** means: who decides what, and how is it ensured? A committee that approves each design slows everybody down. Better are few binding principles, a **paved road** (template with logging, security, pipeline, which is the easiest way), and automatic checks. Whoever leaves the road may do so but must justify and operate it. A **technology radar** shows what is recommended, on trial, or being phased out.',
        '**Fitness functions** are tests for architecture. ArchUnit checks in a JUnit test that the domain knows nothing of Spring, and Spring Modulith verifies module boundaries. The pipeline checks licences, known vulnerabilities, response times, and compatibility of interfaces. A rule that no test checks is a wish.'],
      c: ['key', 'Make the right way the easiest one, and check rules in the build.'], on: ['app', 'sec'], hub: [['sys', 'deployments']], note: 'noClasses().that().resideInAPackage("..domain..").should().dependOnClassesThat().resideInAPackage("org.springframework..")', m: ['all teams', 'who decides?', 'tests'] },
    { tag: 'CASE', n: 'Quality', h: 'Requirements on quality must be measurable',
      p: ['“The system must be fast and secure” cannot be checked. Formulate **scenarios**: “At 500 orders per second, 99 % of the confirmations take less than 300 ms.” “If one availability zone fails, orders are possible again within 60 seconds, and none that was confirmed is lost.” Such sentences decide the architecture, not the list of functions.',
        'For failures there are two numbers. **RTO**: how long may the restoration take? **RPO**: how much data, measured in time, may be lost? A nightly backup has an RPO of 24 hours; synchronous replication close to 0. Each further nine of availability costs a multiple, so the business decides, not the technicians. Also state **cost**: a second region roughly doubles the bill.'],
      table: [['Strategy', 'RTO', 'RPO', 'Cost'], ['Backup and restore', 'hours', 'up to a day', 'low'], ['Standby database only', 'about an hour', 'minutes', 'medium'], ['Warm second region', 'minutes', 'seconds', 'high'], ['Active in two regions', 'close to 0', 'close to 0', 'very high']],
      c: ['key', 'RTO: how long down? RPO: how much lost? The business decides both.'], on: ['biz', 'app'], hub: [['sys', 'availability-slos'], ['sys', 'multi-region']], note: 'source, event, environment → response, measured value', m: ['quality', 'measured how?', 'scenarios'] },
    { tag: 'CASE', n: 'Modernise', h: 'Replacing an old system without a big bang',
      p: ['A complete rewrite takes twice as long as planned, and the old system keeps changing in the meantime. The **strangler fig** pattern: put a proxy in front, build one function anew, redirect its requests, repeat. At any time everything works, and you can stop or go back. In between, both systems share data, so decide per function who is leading, and synchronise in one direction only.',
        'For cloud migration one speaks of the **Rs**: retire (switch off), retain (leave), rehost (move unchanged), replatform (small adjustments, for example a managed database), refactor (rebuild), repurchase (replace by a product). Begin with what can be switched off. Compare results in parallel operation: both calculate, the old one counts, differences are reported. For Java itself, OpenRewrite converts from Java 8 to 25 and Spring Boot 2 to 4 in large part automatically.'],
      c: ['tip', 'Parallel run: both calculate, only the old one counts, differences are examined.'], on: ['app', 'data'], o: { mem: { l: 'STRANGLER', c: ['proxy → everything old', 'invoices → new', 'invoices + customers → new', 'old system switched off'], hl: [1, 2] } }, note: 'retire · retain · rehost · replatform · refactor · repurchase', m: ['old systems', 'which step first?', 'step by step'] },
    { tag: 'INTERVIEW', n: 'Senior questions', h: 'How to answer questions about architecture',
      p: ['“How do you decide between building and buying?” – “Tell me about a decision that turned out wrong.” – “How do you convince another team?” There is no correct technology here; what is assessed is how you proceed. Pattern: situation and goal, options with their price, decision and criterion, result measured, what you would do differently today.',
        'Have two true stories ready: one design decision with a rejected alternative, and one mistake with its lesson. Avoid “best practice” as a reason; say what it was good for in this case. And show that you know the costs: “Microservices would have allowed separate releases, but we were five people, so we chose modules.”'],
      table: [['Question', 'What is meant'], ['Build or buy?', 'core or generic, cost over five years'], ['Monolith or services?', 'team size, reasons for separation'], ['How do you enforce rules?', 'template + test, not a committee'], ['How do you replace a legacy system?', 'strangler, parallel run'], ['What if a region fails?', 'RTO, RPO, tested']],
      c: ['key', 'Options with their price, a criterion, and a decision.'], on: ['biz', 'app', 'data', 'sec'], note: 'situation → options → criterion → decision → result → lesson', m: ['your story', 'why?', 'result'] },
    { tag: 'RECAP', n: 'On one page', h: 'Enterprise architecture in brief',
      p: ['Cut along the business, one owner per kind of data, each service checks for itself, decisions with reasons, rules as tests.',
        'With that the module on high-level design is complete. What follows are the case studies in low-level design, where one box of these drawings is worked out down to the class.'],
      table: [['Topic', 'Sentence'], ['Boundaries', 'where the language changes, one team per domain'], ['Integration', 'API or events, never shared tables'], ['Contracts', 'add optional things only, contract tests'], ['Data', 'one leading system, copies through events'], ['Security', 'zero trust, authorisation per object, STRIDE'], ['Decisions', 'ADR with disadvantages and alternatives'], ['Rules', 'paved road + fitness functions'], ['Quality', 'measurable scenarios, RTO and RPO'], ['Modernising', 'strangler fig, parallel run']],
      c: ['key', 'Architecture is the sum of the decisions that are expensive to change.'], on: ['biz', 'app', 'data', 'sec'], note: 'business → domains → applications → data → security → decisions', m: ['whole', 'owned', 'recorded'] },
  ],
  code: { title: 'JAVA', name: 'FitnessFunction.java', note: 'A small architecture test: layers, cycles between modules, and a compatibility check. In projects ArchUnit and Spring Modulith do this.', src: `import java.util.*;

public class FitnessFunction {
    record Dependency(String from, String to) {}

    /** The domain must know nothing outside itself; adapters may know the domain. */
    static List<String> layerViolations(List<Dependency> deps) {
        Map<String, Integer> level = Map.of("domain", 0, "application", 1, "adapter", 2);
        List<String> out = new ArrayList<>();
        for (Dependency d : deps) {
            Integer from = level.get(layer(d.from())), to = level.get(layer(d.to()));
            if (from == 0 && to == null) out.add(d.from() + " uses the framework " + d.to());
            else if (from != null && to != null && to > from) out.add(d.from() + " points outwards to " + d.to());
        }
        return out;
    }
    static String layer(String cls) { String[] p = cls.split("\\\\."); return p.length == 3 ? p[1] : "?"; }
    static String module(String cls) { return cls.substring(0, cls.indexOf('.')); }

    /** Modules that form a cycle can neither be understood nor separated individually. */
    static Optional<List<String>> cycle(List<Dependency> deps) {
        Map<String, Set<String>> graph = new TreeMap<>();
        for (Dependency d : deps)
            if (!module(d.from()).equals(module(d.to()))) graph.computeIfAbsent(module(d.from()), k -> new TreeSet<>()).add(module(d.to()));
        Set<String> done = new HashSet<>();
        for (String m : graph.keySet()) {
            var found = visit(m, graph, new ArrayList<>(), done);
            if (found.isPresent()) return found;
        }
        return Optional.empty();
    }
    private static Optional<List<String>> visit(String m, Map<String, Set<String>> graph, List<String> path, Set<String> done) {
        int at = path.indexOf(m);
        if (at >= 0) { List<String> c = new ArrayList<>(path.subList(at, path.size())); c.add(m); return Optional.of(c); }
        if (done.contains(m)) return Optional.empty();
        path.add(m);
        for (String n : graph.getOrDefault(m, Set.of())) {
            var found = visit(n, graph, path, done);
            if (found.isPresent()) return found;
        }
        path.removeLast();
        done.add(m);
        return Optional.empty();
    }
    public static void main(String[] args) {
        List<Dependency> deps = new ArrayList<>(List.of(
            new Dependency("order.adapter.OrderController", "order.application.PlaceOrder"),
            new Dependency("order.application.PlaceOrder", "order.domain.Order"),
            new Dependency("order.domain.Order", "org.springframework.data.annotation.Id"),
            new Dependency("order.application.PlaceOrder", "billing.application.CreateInvoice"),
            new Dependency("billing.application.CreateInvoice", "billing.adapter.PdfPrinter")));
        layerViolations(deps).forEach(System.out::println);
        System.out.println("cycle: " + cycle(deps).isPresent());
        deps.add(new Dependency("billing.application.CreateInvoice", "customer.application.FindCustomer"));
        deps.add(new Dependency("customer.application.FindCustomer", "order.application.PlaceOrder"));
        System.out.println("cycle: " + String.join(" → ", cycle(deps).orElseThrow()));
    }
}
`, out: `order.domain.Order uses the framework org.springframework.data.annotation.Id
billing.application.CreateInvoice points outwards to billing.adapter.PdfPrinter
cycle: false
cycle: billing → customer → order → billing` },
  codes: [{ title: 'JAVA', name: 'Contracts.java', noviz: true, note: 'Which change of an interface is compatible for existing consumers? The core of a schema registry.', src: `import java.util.*;

public class Contracts {
    record Field(String type, boolean required) {}

    /** Request: old clients send the old form to the new server. */
    static List<String> breaksRequests(Map<String, Field> old, Map<String, Field> now) {
        List<String> out = new ArrayList<>();
        now.forEach((name, f) -> {
            Field o = old.get(name);
            if (o == null && f.required()) out.add("new mandatory field " + name);
            if (o != null && !o.required() && f.required()) out.add(name + " has become mandatory");
            if (o != null && !o.type().equals(f.type())) out.add(name + ": " + o.type() + " → " + f.type());
        });
        return out;
    }
    /** Response: old clients read the new form and ignore unknown fields. */
    static List<String> breaksResponses(Map<String, Field> old, Map<String, Field> now) {
        List<String> out = new ArrayList<>();
        old.forEach((name, o) -> {
            Field f = now.get(name);
            if (f == null) out.add(name + " is missing");
            else if (o.required() && !f.required()) out.add(name + " may now be missing");
            else if (!o.type().equals(f.type())) out.add(name + ": " + o.type() + " → " + f.type());
        });
        return out;
    }
    static Map<String, Field> form(Object... x) {
        Map<String, Field> m = new TreeMap<>();
        for (int i = 0; i < x.length; i += 2) {
            String type = (String) x[i + 1];
            m.put((String) x[i], new Field(type.replace("?", ""), !type.endsWith("?")));
        }
        return m;
    }
    public static void main(String[] args) {
        var v1 = form("id", "long", "email", "string", "phone", "string?");
        Map<String, Map<String, Field>> changes = new LinkedHashMap<>();
        changes.put("optional field added", form("id", "long", "email", "string", "phone", "string?", "lang", "string?"));
        changes.put("mandatory field added", form("id", "long", "email", "string", "phone", "string?", "lang", "string"));
        changes.put("email made optional", form("id", "long", "email", "string?", "phone", "string?"));
        changes.put("email renamed", form("id", "long", "mail", "string", "phone", "string?"));
        changes.put("id becomes a string", form("id", "string", "email", "string", "phone", "string?"));
        changes.forEach((what, v2) -> {
            System.out.println(what);
            System.out.println("  as a request:  " + breaksRequests(v1, v2));
            System.out.println("  as a response: " + breaksResponses(v1, v2));
        });
    }
}
`, out: `optional field added
  as a request:  []
  as a response: []
mandatory field added
  as a request:  [new mandatory field lang]
  as a response: []
email made optional
  as a request:  []
  as a response: [email may now be missing]
email renamed
  as a request:  [new mandatory field mail]
  as a response: [email is missing]
id becomes a string
  as a request:  [id: long → string]
  as a response: [id: long → string]` },
  { title: 'JAVA', name: 'Strangler.java', note: 'Replacement step by step: a facade routes by function, and a parallel run compares old and new.', src: `import java.util.*;
import java.util.function.*;

public class Strangler {
    enum Mode { OLD, COMPARE, NEW }

    static class Facade<I, O> {
        private record Route<I, O>(Function<I, O> old, Function<I, O> fresh) {}
        private final Map<String, Route<I, O>> routes = new HashMap<>();
        private final Map<String, Mode> modes = new HashMap<>();
        final List<String> differences = new ArrayList<>();

        void register(String function, Function<I, O> old, Function<I, O> fresh) {
            routes.put(function, new Route<>(old, fresh));
            modes.put(function, Mode.OLD);
        }
        void mode(String function, Mode mode) { modes.put(function, mode); }

        O call(String function, I input) {
            Route<I, O> r = routes.get(function);
            return switch (modes.get(function)) {
                case OLD -> r.old().apply(input);
                case NEW -> r.fresh().apply(input);
                case COMPARE -> {                            // only for functions without side effects
                    O result = r.old().apply(input);
                    try {
                        O other = r.fresh().apply(input);
                        if (!Objects.equals(result, other)) differences.add(function + "(" + input + "): old " + result + ", new " + other);
                    } catch (RuntimeException e) {           // an error in the new one must not hurt anybody
                        differences.add(function + "(" + input + "): " + e.getMessage());
                    }
                    yield result;                            // the old one still counts
                }
            };
        }
    }
    public static void main(String[] args) {
        Facade<Integer, Integer> billing = new Facade<>();
        billing.register("discount",
            cents -> cents >= 10_000 ? cents / 10 : 0,                         // old: from 100.00 inclusive
            cents -> cents > 10_000 ? cents / 10 : 0);                         // new: misunderstood
        billing.register("shipping", cents -> cents >= 5_000 ? 0 : 490, cents -> cents >= 5_000 ? 0 : 490);

        billing.mode("discount", Mode.COMPARE);
        billing.mode("shipping", Mode.COMPARE);
        for (int cents : new int[]{4_999, 5_000, 9_999, 10_000, 10_001}) { billing.call("discount", cents); billing.call("shipping", cents); }
        System.out.println("differences " + billing.differences);
        System.out.println("customer still gets " + billing.call("discount", 10_000));
        for (String f : List.of("discount", "shipping"))
            billing.mode(f, billing.differences.stream().anyMatch(d -> d.startsWith(f)) ? Mode.OLD : Mode.NEW);
        System.out.println("discount " + billing.modes.get("discount") + ", shipping " + billing.modes.get("shipping"));
    }
}
`, out: `differences [discount(10000): old 1000, new 0]
customer still gets 1000
discount OLD, shipping NEW` }],
  quiz: [['Two applications write to the same tables. What is the main problem?', ['Speed', 'No one can change the schema without breaking the other', 'Licences'], 1, 'The table becomes an interface without a contract and owner.'], ['What does an RPO of 5 minutes mean?', ['The system is back after 5 minutes', 'At most the data of the last 5 minutes may be lost', 'A backup takes 5 minutes'], 1, 'The duration of the outage would be the RTO.'], ['What makes an architecture rule effective?', ['A long document', 'An automatic check in the build', 'An annual meeting'], 1, 'ArchUnit or similar reports the violation before the merge.']],
  cheat: ['Enterprise → solution → software architecture; C4: context and containers.', 'Boundaries: bounded contexts, one team per domain; core build, generic buy.', 'Integration: API for answers, events for informing, no shared tables, anti-corruption layer.', 'Compatible = add optional things; expand → migrate → contract.', 'One leading system per kind of data; OLTP → CDC → warehouse.', 'Zero trust, authorisation per object, STRIDE, SBOM.', 'ADR: context, decision, consequences, alternatives.', 'RTO = duration of the outage, RPO = loss of data.', 'Legacy: strangler fig + parallel run.'],
}),
};
