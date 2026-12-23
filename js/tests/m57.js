export default {
'perf-method': [
  ['m', 'What is the first step when something is “slow”?', ['Enlarge the heap', 'Measure where and for whom', 'Add a cache', 'More pods'], 1, 'Without a measurement every change is a guess.'],
  ['m', 'What is saturation?', ['Work that is waiting for a resource', 'The CPU temperature', 'The number of errors', 'The response time'], 0, 'For example threads in front of a full pool.'],
  ['m', 'Which is a usable performance goal?', ['As fast as possible', 'Faster than the competition', 'p99 < 300 ms at 200/s with 5 million rows', 'Average under one second'], 2, 'Percentile, load and data size.'],
  ['m', 'In the simple queueing model, what is the latency at 80 % utilisation with 10 ms of work?', ['12 ms', '18 ms', '80 ms', '50 ms'], 3, '10 / (1 − 0.8).'],
  ['m', 'What does Little’s law say?', ['Twice the cores, half the time', 'Concurrency = throughput × latency', 'Every loop is slow', 'Latency = CPU / memory'], 1, 'It holds for every stable system.'],
  ['m', 'What does USE ask for each resource?', ['Utilisation, saturation, errors', 'Users, sessions, events', 'Uptime, speed, efficiency', 'Usage, storage, expense'], 0, 'A complete list prevents blind spots.'],
  ['m', 'CPU 15 %, latency 3 s. What are the threads probably doing?', ['Calculating', 'Collecting garbage', 'Waiting', 'Compiling'], 2, 'For a pool, a lock, a query or a remote call.'],
  ['m', 'Which tool shows quickly what waiting threads wait for?', ['CPU flame graph', 'javap', 'jar', 'Thread dump'], 3, 'Take several, a few seconds apart.'],
  ['m', 'A part takes 5 % of the time and becomes ten times faster. Gain in total?', ['10 ×', 'About 1.05 ×', '2 ×', '5 ×'], 1, 'Amdahl’s law: 1 / (0.95 + 0.005).'],
  ['m', 'A page needs 100 calls. How many pages meet at least one p99 answer?', ['About 63 %', '1 %', '10 %', '99 %'], 0, '1 − 0.99¹⁰⁰ is about 0.63.'],
  ['m', 'Why is one common queue for eight workers better than eight separate ones?', ['Less memory', 'It is easier to program', 'One slow request does not hold up those behind it', 'It is not better'], 2, 'A free worker takes the next request.'],
  ['m', 'A connection pool of 10 is full, and the database is bored. Which question comes next?', ['How big can the pool be?', 'Which GC is running?', 'How many pods are there?', 'Who holds the connections, and for how long?'], 3, 'Often a remote call within a transaction.'],
  ['m', 'Why change only one thing at a time?', ['Git demands it', 'Otherwise you do not know what helped', 'It is faster', 'Because of the cache'], 1, 'And you would keep useless settings.'],
  ['m', 'A change brings nothing measurable. What do you do with it?', ['Undo it', 'Keep it, it does no harm', 'Double it', 'Document and keep it'], 0, 'Every setting must be able to justify itself.'],
  ['m', 'What does RED describe?', ['Resources', 'Reasons for errors', 'A service: rate, errors, duration', 'Colours of a dashboard'], 2, 'It is the view from outside.'],
  ['m', 'What happens to the latency if load rises from 90 to 95 %?', ['+5 %', 'It stays the same', 'It falls', 'It roughly doubles'], 3, '1/(1−0.9) = 10, 1/(1−0.95) = 20.'],
  ['m', 'Which optimisation is the cheapest?', ['A bigger machine', 'Not doing the work at all', 'A cache', 'A better algorithm'], 1, 'What does not happen costs nothing and has no bugs.'],
  ['m', 'What is a hedged request?', ['A second request after the p95, the first answer counts', 'A request with encryption', 'A repeated write', 'A request without a timeout'], 0, 'Shortens the tail for reads; limit the additional load.'],
  ['m', 'A container shows only 40 % CPU usage but regular delays of about 100 ms. What fits?', ['Network failure', 'Full disk', 'CPU throttling by the limit', 'Too much heap'], 2, 'The quota per period is used up, and the threads have to pause.'],
  ['m', 'What is a hint of a bottleneck in a lock?', ['High network usage', 'Many 404s', 'A small heap', 'Many threads BLOCKED at the same monitor'], 3, 'JFR also shows it as Java Monitor Blocked.'],
  ['o', `System.out.printf(Locale.US, "%.0f %.0f%n", 10 / (1 - 0.5), 10 / (1 - 0.9));`, ['15 19', '20 100', '50 90', '5 1'], 1, 'Work / (1 − utilisation).'],
  ['o', `int pool = 10;
double heldSeconds = 0.05;
System.out.println(Math.round(pool / heldSeconds));`, ['200', '500', '50', '2'], 0, 'More per second is impossible with this pool.'],
  ['o', `double rate = 100, seconds = 0.2;
System.out.println(rate * seconds);`, ['500.0', '2.0', '20.0', '100.2'], 2, 'So many requests are in progress on average.'],
  ['o', `double share = 0.5;
System.out.printf(Locale.US, "%.2f %.2f%n", 1 / (1 - share + share / 10), 1 / (1 - share));`, ['5.00 10.00', '1.05 2.00', '10.00 2.00', '1.82 2.00'], 3, 'Ten times faster gives 1.82; even infinitely fast only 2.'],
  ['o', `System.out.printf(Locale.US, "%.0f%n", 100 * (1 - Math.pow(0.99, 10)));`, ['1', '10', '90', '99'], 1, 'One page in ten meets a p99 answer.'],
  ['o', `double[] ms = {10, 10, 10, 10, 10, 10, 10, 10, 10, 910};
System.out.println(Arrays.stream(ms).average().getAsDouble() + " " + ms[4]);`, ['100.0 10.0', '10.0 10.0', '910.0 10.0', '91.0 910.0'], 0, 'An average that none of the requests had.'],
  ['o', `Map<String, int[]> r = new LinkedHashMap<>();       // used, capacity, waiting
r.put("cpu", new int[]{90, 100, 0}); r.put("pool", new int[]{10, 10, 61}); r.put("threads", new int[]{74, 200, 0});
System.out.println(r.entrySet().stream().filter(e -> e.getValue()[2] > 0).map(Map.Entry::getKey).toList());`, ['[cpu]', '[cpu, pool]', '[pool]', '[]'], 2, 'Saturation is the sign, not mere utilisation.'],
  ['o', `double now = 0, free = 0;
double[] arrivals = {0, 1, 2};                       // each needs 10
StringBuilder s = new StringBuilder();
for (double a : arrivals) { double start = Math.max(a, free); free = start + 10; s.append((int) (free - a)).append(' '); }
System.out.println(s);`, ['10 10 10 ', '10 20 30 ', '10 11 12 ', '10 19 28 '], 3, 'Those behind wait for those in front.'],
  ['o', `int rows = 100, perQueryMs = 1;
int nPlusOne = (1 + rows) * perQueryMs, join = 1 * perQueryMs + 4;
System.out.println(nPlusOne + " " + join);`, ['100 1', '101 5', '1 101', '101 1'], 1, 'The number of trips dominates.'],
  ['o', `int before = 190, call = 160;                        // ms a connection is held
System.out.println(10 * 1000 / before + " " + 10 * 1000 / (before - call));`, ['52 333', '333 52', '52 62', '10 10'], 0, 'With the same pool, six times the throughput.'],
  ['o', `double utilisation = 0.9 / 2;                        // twice the servers, common model of one queue each
System.out.printf(Locale.US, "%.0f -> %.0f%n", 10 / (1 - 0.9), 10 / (1 - utilisation));`, ['100 -> 50', '100 -> 90', '100 -> 18', '10 -> 5'], 2, 'Doubling capacity at high load brings far more than half.'],
  ['o', `long start = System.nanoTime();
int[] sum = {0};
for (int i = 1; i <= 100; i++) sum[0] += i;
long took = System.nanoTime() - start;
System.out.println(sum[0] + " " + (took >= 0));`, ['5050 false', '4950 true', '100 true', '5050 true'], 3, 'nanoTime never runs backwards, so it is right for durations.'],
  ['t', '“The application is slow.” How do you proceed?', 'First I make the statement precise: which path, for whom, since when, how slow, and what changed at that time, for example a deployment, more traffic, more data. Then I look at rate, errors and p50/p99 of the endpoint, and in a trace at which section takes the time.\nNext comes the fork: is the CPU busy, then a CPU profile; is it idle, then the threads wait, and I look with thread dumps and the USE list at pools, locks, queries and remote calls. I form a suspicion, make one change, and measure again under the same load. If the goal is reached I stop, and I add a metric so that we notice it earlier next time.'],
  ['t', 'Why does latency rise so strongly when utilisation is high?', 'Because requests arrive irregularly. If a server is busy 90 % of the time, a new request almost always finds others in front of it and waits. In the simplest model the time is service time divided by one minus utilisation: double at 50 %, five times at 80 %, ten times at 90 %, twenty times at 95 %. The p99 grows even more.\nConsequences: capacity is planned for 50 to 70 %, not for 95. Small increases in load, or somewhat slower queries, can tip a system over at the limit. And with several servers one common queue is better than separate ones, since a slow request then does not block the ones behind it.'],
  ['t', 'Explain Little’s law and give two applications.', 'The average number of requests in the system is the arrival rate multiplied by the average time in it. It holds for any distribution as long as the system is stable, that is, as much goes out as comes in.\nFirst application: how many threads or connections do I need? At 200 calls per second and 100 ms it is 20, plus a reserve. Second: what is the maximum of a pool? Ten connections, each held for 190 ms, permit about 53 transactions per second. So I see that shortening the holding time helps more than a larger pool. It is also useful for checking load tests: if users, rate and latency do not fit together, the measurement is wrong.'],
  ['t', 'What are USE and RED, and when do you use which?', 'RED describes a service from outside: rate, errors and duration of the requests, per endpoint. It is what users notice, and so the start of every analysis and the basis of alerts. USE looks at every resource: utilisation, saturation and errors, for CPU, memory, disk and network, and in Java also for thread pools, connection pools and locks.\nI begin with RED to find the affected path, then a trace for the section, then USE for the reason. The value of USE lies in the completeness: one goes through the list, and does not only look at the CPU as usual. Saturation is the most important column, because a queue is visible before errors appear.'],
  ['t', 'What does Amdahl’s law teach for optimising?', 'The total gain is limited by the part that is not improved. If a section takes 5 % of the time, even an infinitely fast version brings only 5 %. If it takes 60 %, ten times faster gives a factor of 2.2. So before starting I calculate the upper limit and work on the largest share, even if it is the most boring one.\nThe same applies to parallelism: with 10 % sequential work the maximum is a factor of ten, no matter how many cores. After each improvement the shares shift, so I measure again; what was unimportant before may now be the largest part. That is why a profile is needed after each step.'],
  ['t', 'Pool full, database idle. What is behind it?', 'The connections are borrowed but not working. Either the code holds them while doing something else: a remote call within a transaction, long calculations, rendering with open-in-view, waiting for a lock. Or a connection is never given back, a leak. Or the transaction starts too early, because autocommit has to be checked.\nI look at the usage time in Hikari’s metrics, at the leak detection, and in thread dumps at what the holders are doing. The remedy is to shorten the transaction: call the partner before or after it, load data in one query, set open-in-view to false. Enlarging the pool only moves the problem to the database and hides the cause.'],
  ['t', 'Why should you care about p99 if only 1 % of the requests are affected?', 'Because users do not send just one request. A page with ten calls meets a p99 answer in about 10 % of cases, with a hundred calls in 63 %. In a chain of services the slowest one determines the total time. In addition the best customers are often those with the most data, and thus in the slow percent.\nThe tail also has other causes than the average: garbage collection, cold caches, full pools, retries, a weak node. It responds to other remedies: fewer calls, time limits with a fallback, parallel calls, hedged requests for reads. And a growing tail is an early sign of saturation, while the median still looks good.'],
  ['t', 'How do you compare two variants of a change correctly?', 'Same environment, same data, same load profile, and only one difference. I leave out the warm-up, since the JIT compiler and caches need time, and do several runs in alternating order, in order to see the scatter. I compare percentiles and throughput, not single averages, and watch whether the load generator itself is the limit.\nIf the difference is within the scatter, it counts as no improvement, and I take the change back. For tiny pieces of code I use JMH, for the whole a load test, and finally a canary in production, because real traffic has another mixture. The result with numbers belongs in the pull request, so that someone can judge it later.'],
  ['t', 'Is it calculating or waiting? How do you tell, and what follows from it?', 'I compare the CPU usage of the process with the number of cores permitted, including throttling in containers. If it is at the limit, the program is calculating: a CPU profile with JFR or async-profiler shows the methods, typically serialisation, regular expressions, sorting, or garbage collection because of too much allocation.\nIf the CPU is low and the response still slow, it is waiting. Then traces and thread dumps show for what: connection pool, database, remote service, lock. A CPU profile would be useless here. In the first case better algorithms or more cores help, in the second fewer trips, parallel calls, shorter transactions. More machines would be wasted there.'],
  ['t', 'When do you stop optimising?', 'When the goal is reached. That is why it is defined at the beginning, with percentile, load and data size, and agreed with the business side. Each further improvement costs time, makes the code more complicated and brings users nothing noticeable.\nI also stop if the upper limit of the next step is small, or if hardware would be cheaper than the working time: a larger machine for 50 euros a month against two weeks of work. On the other hand I continue if costs per request are high at large volume, or the reserve for expected growth is missing. In the end there is a test that records the state reached, so that it does not get lost unnoticed.'],
  ['c', 'USE verdict', 'Write `class Use { record Res(String name, double used, double capacity, int waiting, int errors) { }  static List<String> suspects(List<Res> all) }`: names of the suspicious resources. First those with errors, then those with waiting work (most waiting first), then those over 80 % utilisation (highest first). Inconspicuous ones are left out; each appears once.', `import java.util.*;
class Use {
    record Res(String name, double used, double capacity, int waiting, int errors) { }
    static List<String> suspects(List<Res> all) { return all.stream().map(Res::name).toList(); }
}`, `var l = List.of(new Use.Res("cpu", 85, 100, 0, 0), new Use.Res("heap", 95, 100, 0, 0), new Use.Res("pool", 10, 10, 61, 0), new Use.Res("threads", 200, 200, 90, 0), new Use.Res("net", 1, 100, 0, 3), new Use.Res("disk", 80, 100, 0, 0));
checkEq(List.of("net", "threads", "pool", "heap", "cpu"), Use.suspects(l), "order and limit");
checkEq(List.of(), Use.suspects(List.of(new Use.Res("cpu", 1, 100, 0, 0))), "nothing");
checkEq(List.of("a"), Use.suspects(List.of(new Use.Res("a", 100, 100, 5, 2))), "once only");`, `import java.util.*;
class Use {
    record Res(String name, double used, double capacity, int waiting, int errors) {
        double utilisation() { return used / capacity; }
        int group() { return errors > 0 ? 0 : waiting > 0 ? 1 : utilisation() > 0.8 ? 2 : 3; }
    }
    static List<String> suspects(List<Res> all) {
        return all.stream().filter(r -> r.group() < 3)
                .sorted(Comparator.comparingInt(Res::group)
                        .thenComparing(Comparator.comparingInt(Res::waiting).reversed())
                        .thenComparing(Comparator.comparingDouble(Res::utilisation).reversed()))
                .map(Res::name).toList();
    }
}`],
  ['c', 'A queue', 'Write `class Queue1 { static List<Integer> latencies(int[] arrivals, int workMs, int servers) }`: requests in order of arrival, one common queue, each needs `workMs`. The latency is end minus arrival.', `import java.util.*;
class Queue1 {
    static List<Integer> latencies(int[] arrivals, int workMs, int servers) {
        List<Integer> out = new ArrayList<>();
        for (int a : arrivals) out.add(workMs);
        return out;
    }
}`, `checkEq(List.of(10, 19, 28), Queue1.latencies(new int[]{0, 1, 2}, 10, 1), "one server");
checkEq(List.of(10, 10, 18), Queue1.latencies(new int[]{0, 1, 2}, 10, 2), "two servers, one queue");
checkEq(List.of(10, 10), Queue1.latencies(new int[]{0, 50}, 10, 1), "idle in between");
checkEq(List.of(), Queue1.latencies(new int[0], 10, 3), "none");`, `import java.util.*;
class Queue1 {
    static List<Integer> latencies(int[] arrivals, int workMs, int servers) {
        PriorityQueue<Integer> free = new PriorityQueue<>(Collections.nCopies(servers, 0));
        List<Integer> out = new ArrayList<>();
        for (int a : arrivals) {
            int end = Math.max(a, free.poll()) + workMs;
            free.add(end);
            out.add(end - a);
        }
        return out;
    }
}`],
  ['c', 'What is it worth?', 'Write `class Worth { static double speedup(double share, double factor) ; static String best(Map<String, double[]> options) }`. `speedup` by Amdahl; share outside 0..1 or factor ≤ 0 → `IllegalArgumentException`. `best`: name of the option `{share, factor}` with the largest total gain; on a tie the alphabetically first; `null` if empty.', `import java.util.*;
class Worth {
    static double speedup(double share, double factor) { return factor; }
    static String best(Map<String, double[]> options) { return null; }
}`, `check(Math.abs(Worth.speedup(0.6, 10) - 2.1739) < 0.001, "60 %");
check(Math.abs(Worth.speedup(0.05, 10) - 1.0471) < 0.001, "5 %");
checkEq(1.0, Worth.speedup(0, 100), "nothing");
checkEq("sql", Worth.best(Map.of("json", new double[]{0.05, 100}, "sql", new double[]{0.6, 2}, "gc", new double[]{0.1, 10})), "best");
checkEq("a", Worth.best(Map.of("b", new double[]{0.5, 2}, "a", new double[]{0.5, 2})), "tie");
checkEq(null, Worth.best(Map.of()), "empty");
int bad = 0;
for (double[] x : new double[][]{{-0.1, 2}, {1.1, 2}, {0.5, 0}}) try { Worth.speedup(x[0], x[1]); } catch (IllegalArgumentException e) { bad++; }
checkEq(3, bad, "invalid");`, `import java.util.*;
class Worth {
    static double speedup(double share, double factor) {
        if (share < 0 || share > 1 || factor <= 0) throw new IllegalArgumentException(share + ", " + factor);
        return 1 / (1 - share + share / factor);
    }
    static String best(Map<String, double[]> options) {
        String best = null;
        double gain = 0;
        for (var e : new TreeMap<>(options).entrySet()) {
            double g = speedup(e.getValue()[0], e.getValue()[1]);
            if (best == null || g > gain) { best = e.getKey(); gain = g; }
        }
        return best;
    }
}`],
],
'tuning-the-stack': [
  ['m', 'Which measure typically has the largest effect?', ['Changing a JVM flag', 'A missing index or fewer queries', 'More Tomcat threads', 'Another JSON library'], 1, 'Factors of 10 to 1,000 against a few per cent.'],
  ['m', 'What do you count first on a slow page?', ['SQL statements per request', 'Lines of code', 'Classes in the heap', 'Pods'], 0, 'Round trips dominate.'],
  ['m', 'Which columns come first in a combined index?', ['Those for sorting', 'The longest', 'Those compared with `=`', 'Alphabetically'], 2, 'Then the column for range or order.'],
  ['m', 'Which queries do you optimise first?', ['The longest text', 'The slowest single one', 'The newest', 'Those with the largest total time'], 3, 'Number times duration.'],
  ['m', 'What prevents the use of an index on `email`?', ['`email = ?`', '`lower(email) = ?`', '`ORDER BY email`', '`email IN (?, ?)`'], 1, 'The index contains email, not lower(email); create an index on the expression.'],
  ['m', 'Hibernate ignores `jdbc.batch_size` for inserts. Common cause?', ['`GenerationType.IDENTITY`', 'Too much memory', '`@Transactional`', 'HikariCP'], 0, 'The id is needed immediately after each insert.'],
  ['m', 'A sensible size for the sum of all connections to a database with 8 cores?', ['8,000', '500', 'About 20', '1'], 2, 'cores × 2 + disks as a starting point.'],
  ['m', 'What happens if the pool is much too large?', ['Nothing', 'The database saves time', 'Queries are cached', 'Queries hinder each other, and throughput falls'], 3, 'More active queries than cores only share the time.'],
  ['m', '15 pods with a pool of 20, `max_connections = 200`. What happens?', ['Everything is fine', 'Some pods get no connections', 'The database starts new cores', 'Hikari shares them'], 1, '300 are wanted, 200 are allowed.'],
  ['m', 'How many connections per route does Apache HttpClient 5 allow by default?', ['5', '200', 'Unlimited', '1'], 0, 'Further requests wait silently in the pool.'],
  ['m', 'How should timeouts be arranged?', ['All equal', 'Longer towards the inside', 'Shorter towards the inside', 'Only at the gateway'], 2, 'So the inner side gives up before the outer one has gone.'],
  ['m', 'What do virtual threads improve?', ['The speed of calculations', 'The query plan', 'The size of the pool', 'How many requests can wait at the same time'], 3, 'The scarce resource behind them remains scarce.'],
  ['m', 'Which data are good for a cache?', ['Different for each request', 'Often read, rarely changed', 'Often changed', 'Secret keys'], 1, 'The hit rate decides.'],
  ['m', 'What does a cache always need?', ['A size limit and an expiry', 'Redis', 'A database table', 'Its own thread per entry'], 0, 'Otherwise it is a memory leak with stale data.'],
  ['m', 'What is a cache stampede?', ['Too many entries', 'A deleted cache', 'Many threads load the same expired entry at once', 'A slow Redis'], 2, 'Caffeine lets only one of them load.'],
  ['m', 'Between which partners is gzip most worthwhile?', ['Two services in the same rack', 'For JPEG files', 'Application and local disk', 'Server and mobile browser'], 3, 'Little bandwidth, text content.'],
  ['m', 'What is the default maximum heap in a container?', ['All the memory', 'A quarter of the memory limit', 'Always 512 MB', 'Half'], 1, 'Hence -XX:MaxRAMPercentage.'],
  ['m', 'Why set `spring.jpa.open-in-view=false`?', ['So that the connection is not held while the response is rendered', 'To save memory in the browser', 'It enables batching', 'Because of security'], 0, 'And lazy loading in the view does not cause hidden queries.'],
  ['m', 'What does Hikari’s `connection-timeout` limit?', ['The duration of a query', 'The lifetime of a connection', 'The time spent waiting for a free connection', 'The TCP handshake only'], 2, 'Default 30 s, far too long for web requests.'],
  ['m', 'A new HTTP client is created for each request. What is wrong?', ['Nothing', 'It is not thread-safe', 'The headers are missing', 'Each time a new connection with TLS is opened'], 3, 'The pool only helps if the client is reused.'],
  ['o', `int rows = 300, batch = 100;
System.out.println(rows + " " + (rows + batch - 1) / batch);`, ['300 100', '300 3', '3 300', '300 4'], 1, 'Round trips singly and in batches.'],
  ['o', `int pods = 12, perPod = 20, max = 200;
System.out.println(pods * perPod - max);`, ['40', '-40', '240', '8'], 0, 'So many connections are missing.'],
  ['o', `double hit = 0.9, fast = 1, slow = 50;
System.out.println(Math.round(hit * fast + (1 - hit) * slow * 1.0));`, ['50', '1', '6', '45'], 2, '0.9 + 5 = 5.9 ms on average.'],
  ['o', `int[] queryMs = {2, 3000};
int[] calls = {1_000_000, 10};
int best = 0;
for (int i = 1; i < 2; i++) if ((long) queryMs[i] * calls[i] > (long) queryMs[best] * calls[best]) best = i;
System.out.println(queryMs[best] + " ms, total " + (long) queryMs[best] * calls[best] / 1000 + " s");`, ['3000 ms, total 30 s', '2 ms, total 30 s', '3000 ms, total 2000 s', '2 ms, total 2000 s'], 3, 'The fast query costs most in total.'],
  ['o', `int cores = 8, disks = 1;
System.out.println(cores * 2 + disks);`, ['9', '17', '18', '10'], 1, 'The well-known starting point for a pool.'],
  ['o', `int gateway = 5000, attempt = 2000, attempts = 3;
System.out.println(attempt * attempts <= gateway ? "fits" : "works for nobody");`, ['works for nobody', 'fits', '6000', 'false'], 0, 'The third attempt continues after the customer has gone.'],
  ['o', `Map<Integer, String> cache = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 2; }
};
cache.put(1, "a"); cache.put(2, "b"); cache.get(1); cache.put(3, "c");
System.out.println(cache.keySet());`, ['[1, 2]', '[2, 3]', '[1, 3]', '[1, 2, 3]'], 2, '2 was not used for the longest time.'],
  ['o', `int load = 0;
Map<String, Integer> cache = new HashMap<>();
for (String k : List.of("a", "b", "a", "a", "b")) { if (!cache.containsKey(k)) { load++; cache.put(k, 1); } }
System.out.println(load + " " + 100 * (5 - load) / 5 + " %");`, ['5 0 %', '2 40 %', '3 60 %', '2 60 %'], 3, 'Two misses, three hits.'],
  ['o', `import com.github.benmanes.caffeine.cache.*;
public class Main {
    static int loads;
    public static void main(String[] args) {
        LoadingCache<Integer, Integer> c = Caffeine.newBuilder().maximumSize(10).recordStats().build(k -> { loads++; return k * k; });
        for (int i = 0; i < 10; i++) c.get(i % 2);
        System.out.println(loads + " " + c.stats().hitRate());
    }
}`, ['10 0.0', '2 0.8', '2 0.2', '1 0.9'], 1, 'Two misses in ten accesses.', { lib: 'JDBC (H2), Hikari, Caffeine' }],
  ['o', `import java.sql.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var c = DriverManager.getConnection("jdbc:h2:mem:q1"); var s = c.createStatement()) {
            s.execute("create table t(id int primary key, email varchar(50))");
            s.execute("create index t_email on t(email)");
            for (String w : new String[]{"email = 'a'", "lower(email) = 'a'"})
                try (var r = s.executeQuery("explain select * from t where " + w)) { r.next(); System.out.print(r.getString(1).contains("T_EMAIL: EMAIL") + " "); }
            System.out.println();
        }
    }
}`, ['true false ', 'true true ', 'false false ', 'false true '], 0, 'The function on the column prevents the search in the index.', { lib: 'JDBC (H2), Hikari, Caffeine' }],
  ['o', `import java.sql.*;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var c = DriverManager.getConnection("jdbc:h2:mem:q2"); var s = c.createStatement()) {
            s.execute("create table t(id int primary key)");
            try (var ps = c.prepareStatement("insert into t values(?)")) {
                for (int i = 1; i <= 3; i++) { ps.setInt(1, i); ps.addBatch(); }
                try (var r = s.executeQuery("select count(*) from t")) { r.next(); System.out.print(r.getInt(1) + " "); }
                System.out.println(ps.executeBatch().length);
            }
        }
    }
}`, ['3 3', '0 1', '0 3', '3 1'], 2, 'addBatch sends nothing; executeBatch returns one number per entry.', { lib: 'JDBC (H2), Hikari, Caffeine' }],
  ['o', `import com.zaxxer.hikari.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var cfg = new HikariConfig();
        cfg.setJdbcUrl("jdbc:h2:mem:q3"); cfg.setMaximumPoolSize(2); cfg.setConnectionTimeout(250);
        try (var pool = new HikariDataSource(cfg); var a = pool.getConnection(); var b = pool.getConnection()) {
            try (var c = pool.getConnection()) { System.out.println("third"); }
            catch (java.sql.SQLTransientConnectionException e) { System.out.println("timeout, active " + pool.getHikariPoolMXBean().getActiveConnections()); }
        }
    }
}`, ['third', 'timeout, active 3', 'timeout, active 0', 'timeout, active 2'], 3, 'The third waits 250 ms and gives up.', { lib: 'JDBC (H2), Hikari, Caffeine' }],
  ['t', 'How do you choose the size of a connection pool?', 'A database can only work on about as many queries at once as it has cores, plus some that wait for the disk. More active connections share the same resources, make each query slower and at some point lower the throughput. As a starting point I take cores times two plus disks, as a sum over all instances and services using this database.\nThen I check with Little’s law what I need: queries per second times holding time. If this is more than sensible, I shorten the holding time, i.e. smaller transactions without remote calls and fewer queries. The sum of all pods at maximum scaling must stay below max_connections; with very many pods I use PgBouncer. I observe active, pending and usage time.'],
  ['t', 'A page is slow and uses JPA. In which order do you look?', 'First the number of statements per request, from Hibernate statistics or the trace. If there are hundreds, it is N+1, and I use a fetch join, an entity graph, batch fetching or a DTO projection. Then I look at the most expensive remaining queries with EXPLAIN ANALYZE: scans over many rows, wrong indexes, sorting on disk, and pagination with a large offset.\nNext the amount of data: do I really need all columns and rows? Then the transaction: is a remote call inside, is open-in-view active? Only then come caches for data that rarely change, and pool sizes. After each step I measure again with a realistic data size, because on the small test database everything is fast.'],
  ['t', 'What do you pay attention to when using a cache?', 'First, whether it is worth it: reading must be frequent compared with changing, and the original expensive. The expected mean is hit rate times fast plus miss rate times slow. Then limits: maximum size, expiry, and a metric for the hit rate. How old may the data be? This is a business question and determines the lifetime.\nThen the traps: stampede when a popular entry expires, for which one loads only once per key or renews early; different states in local caches of several pods; keys that forget the tenant or the language; storing mutable objects. And finally I first repair a bad query instead of hiding it, since after a restart the cache is empty and the full load arrives.'],
  ['t', 'What do virtual threads change about tuning a Spring application?', 'With platform threads Tomcat’s pool of 200 is a limit for waiting requests. With virtual threads this limit disappears, because a waiting virtual thread occupies no operating system thread. If a service waits a lot for remote calls, the same machine can handle far more simultaneous requests, without reactive code.\nNothing becomes faster, however, and other limits become visible: connection pool, HTTP client pool, partners. The implicit protection by the 200 threads is missing, so I set explicit limits with semaphores or bulkheads. Calculating work does not profit. ThreadLocals with large contents should be avoided, and before Java 24 synchronized blocks around blocking calls pinned the carrier thread.'],
  ['t', 'How do you configure timeouts for a chain of calls?', 'I begin outside with the time that a user or the gateway waits, and go inwards: each inner limit including its retries and pauses has to be shorter than the outer one. So the inner side gives up first and can answer with a meaningful error or a fallback, and no work is done for callers who have gone.\nI set separately the connection timeout (short, about a second), waiting for a pool connection (short), and the response timeout according to the partner’s p99 with a reserve. The database gets a statement timeout. Defaults must be checked, since many clients wait for ever or, like Hikari, for 30 seconds. Better still is a deadline that is passed on, so that each step knows the remaining time.'],
  ['t', 'Which JVM settings do you change for a service in a container?', 'Few. The heap, as the default uses only a quarter of the memory limit: MaxRAMPercentage of about 70, so that there is space for metaspace, thread stacks and direct buffers. The collector is chosen explicitly, since the JVM falls back to the Serial GC with one CPU or little memory; G1 is good in most cases, ZGC if long pauses are a proven problem.\nIn addition a heap dump on OutOfMemoryError, GC logs, and a fitting CPU limit or request, because the number of GC and ForkJoin threads depends on it. I first reduce allocation with the help of JFR before I turn anything else. Copied lists of flags I remove, because they often stem from older versions and nobody can justify them.'],
  ['t', 'How do you read an execution plan, and when do you create an index?', 'I look for the node with the largest actual time, and for large differences between estimated and actual rows, which indicate outdated statistics. A sequential scan over a large table that returns few rows is a candidate for an index; with a large share of the rows, the scan is right. Sorting on disk and nested loops with many repetitions are further signs.\nThe index follows the query: equality columns first, then range or sort column, perhaps additional columns so that the table need not be read. I check that no function or type conversion stands on the column. Afterwards I compare the plan and time again. Every index costs on writing and in memory, so unused ones are deleted.'],
  ['t', 'What can be gained with HTTP between services?', 'Reused connections: one client per target with a pool, sized by rate times latency, since the TLS handshake costs several round trips. The default of five per route in Apache HttpClient is a frequent hidden bottleneck. HTTP/2 multiplexes several requests on one connection.\nThen fewer calls: batch endpoints instead of one call per id, parallel instead of sequential calls, caching with ETag or a short lifetime. Smaller contents by selecting fields; compression mainly on slow paths, not in the same data centre. Finally robust settings: timeouts, idle time shorter than that of the load balancer, limited retries. I see the effect in the trace: the gap between client and server span.'],
  ['t', 'Someone suggests increasing Tomcat’s threads from 200 to 1,000 because requests are waiting. What do you say?', 'I ask what the 200 threads are doing. With 200 threads and 100 ms a request, 2,000 per second are possible. If they are all occupied at less, they are waiting for something, usually a connection from the pool of ten or a slow partner. Then 1,000 threads only make a longer queue in front of the same bottleneck, cost memory, and requests time out later instead of sooner.\nSo a thread dump and pool metrics first. If they wait for a partner, a timeout and a bulkhead help, perhaps virtual threads. If they wait for connections, shorter transactions. If it is really calculation, more threads than cores are harmful. Raising it is only right if the waiting is external, the partner can take more, and the memory suffices.'],
  ['t', 'Tell of a tuning measure that did not help, and how you deal with that.', 'A typical example: a service with long response times gets a pool of 50 instead of 10 connections. The measurement shows the same p99, since not waiting for connections but the number of queries was the problem. Or changing to ZGC when the pauses only made up one per cent of the time.\nIt is important that such a change is taken back. Otherwise the configuration collects values which nobody can explain and which later do harm, for example when more pods are added and the sum of the connections exceeds the limit. I note the attempt with numbers in the ticket, so that nobody repeats it. Such results are useful too: they rule out one suspicion and direct the search to the next.'],
  ['c', 'Timeout chain', 'Write `class Chain { record Layer(String name, int timeoutMs, int attempts, int pauseMs) { }  static List<String> tooLong(List<Layer> outerToInner) }`. A layer needs at most `timeoutMs × attempts + pauseMs × (attempts − 1)`. Return the names of the layers whose need is **greater than** the `timeoutMs` of the next outer layer.', `import java.util.*;
class Chain {
    record Layer(String name, int timeoutMs, int attempts, int pauseMs) { }
    static List<String> tooLong(List<Layer> outerToInner) { return List.of(); }
}`, `checkEq(List.of(), Chain.tooLong(List.of(new Chain.Layer("gateway", 5000, 1, 0), new Chain.Layer("payment", 2200, 2, 400), new Chain.Layer("sql", 800, 1, 0))), "fits");
checkEq(List.of("payment"), Chain.tooLong(List.of(new Chain.Layer("gateway", 5000, 1, 0), new Chain.Layer("payment", 2000, 3, 0))), "three attempts");
checkEq(List.of("payment", "sql"), Chain.tooLong(List.of(new Chain.Layer("gateway", 3000, 1, 0), new Chain.Layer("payment", 1400, 2, 300), new Chain.Layer("sql", 1500, 1, 100))), "pause counts; single attempt has none");
checkEq(List.of(), Chain.tooLong(List.of()), "empty");`, `import java.util.*;
class Chain {
    record Layer(String name, int timeoutMs, int attempts, int pauseMs) {
        int need() { return timeoutMs * attempts + pauseMs * (attempts - 1); }
    }
    static List<String> tooLong(List<Layer> outerToInner) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i < outerToInner.size(); i++)
            if (outerToInner.get(i).need() > outerToInner.get(i - 1).timeoutMs()) out.add(outerToInner.get(i).name());
        return out;
    }
}`],
  ['c', 'Cache with expiry', 'Write `class Ttl<K, V>` with constructor `Ttl(int maxSize, long ttlMs, LongSupplier clock)`, `V get(K key, Function<K, V> loader)` and `double hitRate()` (0 without accesses). Expired after `ttlMs` since loading (age ≥ ttl). If full, the entry **least recently used** goes. `null` from the loader is returned but not stored.', `import java.util.*;
import java.util.function.*;
class Ttl<K, V> {
    final Map<K, V> map = new HashMap<>();
    Ttl(int maxSize, long ttlMs, LongSupplier clock) { }
    V get(K key, Function<K, V> loader) { return map.computeIfAbsent(key, loader); }
    double hitRate() { return 0; }
}`, `long[] now = {0}; int[] loads = {0};
Ttl<String, String> c = new Ttl<>(2, 100, () -> now[0]);
Function<String, String> load = k -> { loads[0]++; return k.equals("none") ? null : k + loads[0]; };
checkEq(0.0, c.hitRate(), "no accesses");
checkEq("a1", c.get("a", load), "loaded"); checkEq("a1", c.get("a", load), "hit"); checkEq(0.5, c.hitRate(), "rate");
now[0] = 99; checkEq("a1", c.get("a", load), "just valid"); now[0] = 100; checkEq("a2", c.get("a", load), "expired, reading does not extend");
c.get("b", load); c.get("a", load); c.get("c", load);
int before = loads[0]; c.get("a", load); checkEq(before, loads[0], "a was used recently, stays"); c.get("b", load); checkEq(before + 1, loads[0], "b was removed");
before = loads[0]; checkEq(null, c.get("none", load), "null"); c.get("none", load); checkEq(before + 2, loads[0], "null is not stored");`, `import java.util.*;
import java.util.function.*;
class Ttl<K, V> {
    private record Cached<V>(V value, long loadedAt) { }
    private final LinkedHashMap<K, Cached<V>> map;
    private final long ttl;
    private final LongSupplier clock;
    private long hits, all;
    Ttl(int maxSize, long ttlMs, LongSupplier clock) {
        ttl = ttlMs; this.clock = clock;
        map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<K, Cached<V>> e) { return size() > maxSize; }
        };
    }
    V get(K key, Function<K, V> loader) {
        all++;
        long now = clock.getAsLong();
        Cached<V> e = map.get(key);
        if (e != null && now - e.loadedAt() < ttl) { hits++; return e.value(); }
        V v = loader.apply(key);
        if (v == null) map.remove(key); else map.put(key, new Cached<>(v, now));
        return v;
    }
    double hitRate() { return all == 0 ? 0 : (double) hits / all; }
}`],
  ['c', 'Collecting calls', 'Write `class Batcher { static <K, V> Map<K, V> load(List<K> keys, int size, Function<List<K>, Map<K, V>> query) }`: ask for each key once, at most `size` per query, in order of first appearance; result in the order of the keys; keys not found are missing. No query for an empty list.', `import java.util.*;
import java.util.function.*;
class Batcher {
    static <K, V> Map<K, V> load(List<K> keys, int size, Function<List<K>, Map<K, V>> query) {
        Map<K, V> out = new LinkedHashMap<>();
        for (K k : keys) out.putAll(query.apply(List.of(k)));
        return out;
    }
}`, `List<List<Integer>> asked = new ArrayList<>();
Function<List<Integer>, Map<Integer, String>> q = ks -> { asked.add(List.copyOf(ks)); Map<Integer, String> m = new TreeMap<>(); for (int k : ks) if (k != 9) m.put(k, "n" + k); return m; };
var r = Batcher.load(List.of(5, 3, 5, 9, 1, 3), 2, q);
checkEq(List.of(List.of(5, 3), List.of(9, 1)), asked, "distinct and in packets");
checkEq("{5=n5, 3=n3, 1=n1}", r.toString(), "order of the keys, 9 is missing");
asked.clear();
checkEq(0, Batcher.load(List.<Integer>of(), 2, q).size(), "empty"); checkEq(0, asked.size(), "no query");`, `import java.util.*;
import java.util.function.*;
class Batcher {
    static <K, V> Map<K, V> load(List<K> keys, int size, Function<List<K>, Map<K, V>> query) {
        List<K> distinct = new ArrayList<>(new LinkedHashSet<>(keys));
        Map<K, V> out = new LinkedHashMap<>();
        for (int i = 0; i < distinct.size(); i += size) {
            List<K> part = distinct.subList(i, Math.min(i + size, distinct.size()));
            Map<K, V> found = query.apply(part);
            for (K k : part) if (found.containsKey(k)) out.put(k, found.get(k));
        }
        return out;
    }
}`],
],
'load-testing-capacity': [
  ['m', 'Why is “a million orders a day = 12 per second” not enough for planning?', ['It is miscalculated', 'The peak is several times the average', 'Orders are too small', 'A day has more seconds'], 1, 'With 12 % in the peak hour and bursts it is about 67.'],
  ['m', 'Which test looks for memory leaks?', ['Soak test', 'Spike test', 'Unit test', 'Smoke test'], 0, 'Normal load over many hours.'],
  ['m', 'Which test answers “how does it break”?', ['Load test', 'Soak test', 'Stress test', 'Contract test'], 2, 'The load is raised beyond the limit.'],
  ['m', 'What does a spike test check?', ['Long operation', 'Security', 'Data quality', 'Sudden multiple load before scaling reacts'], 3, 'Autoscaling needs minutes.'],
  ['m', 'What is coordinated omission?', ['A missing assertion', 'The load generator waits along and thus does not measure the bad phase', 'A lost log line', 'An error in the clock'], 1, 'Typical for closed models.'],
  ['m', 'What characterises an open load model?', ['Requests arrive at a fixed rate, regardless of the answers', 'A fixed number of users', 'No authentication', 'Open source tools'], 0, 'As with real customers.'],
  ['m', 'When is a closed model right?', ['For every web shop', 'Never', 'With a fixed number of users, such as 50 clerks', 'For spike tests'], 2, 'There the next request really does wait for the answer.'],
  ['m', 'What is the usable capacity?', ['The largest throughput', 'The number of threads', 'Twice the average', 'The load at which the latency goal is still met'], 3, 'It lies clearly below the breaking point.'],
  ['m', '300/s are offered, 199/s are done. What does the latency say?', ['The system is fast', 'It depends mainly on how long the test runs', 'It is the p50', 'The network is slow'], 1, 'The queue grows without limit.'],
  ['m', 'Why plan for 60 % utilisation?', ['Latency rises steeply near full load, and reserve is needed', 'Because of licences', 'To save electricity', 'Because of the JIT compiler'], 0, 'Queues explode towards 100 %.'],
  ['m', '14 instances are needed, 3 zones, one may fail. How many in total?', ['14', '15', '21', '42'], 2, 'Two zones must carry 14, so 7 each.'],
  ['m', 'What determines the capacity of a chain of systems?', ['The average', 'The sum', 'The newest', 'The station with the smallest throughput'], 3, 'Converted to the same unit.'],
  ['m', 'Why can more machines lower the throughput?', ['Because of the electricity', 'Coordination between them grows faster than the gain', 'Because of the operating system', 'This is impossible'], 1, 'Universal scalability law.'],
  ['m', 'Every virtual user orders the same article. What is falsified?', ['Cache hit rate and lock contention', 'Only the log', 'The number of requests', 'Nothing'], 0, 'Reality has many articles, with a few popular ones.'],
  ['m', 'What is a problem with a mock that answers in 1 ms?', ['It costs money', 'It is too slow', 'Pools and threads look larger than they are', 'It needs TLS'], 2, 'In reality connections are held far longer.'],
  ['m', 'Why leave out the first minutes of a test?', ['The generator is asleep', 'Logs are missing', 'The network is empty', 'JIT compiler, caches and pools are still warming up'], 3, 'Otherwise the start is measured, not the operation.'],
  ['m', 'What do thresholds in k6 or assertions in Gatling do?', ['They limit the load', 'They make the test fail if a goal is missed', 'They encrypt', 'They create data'], 1, 'So the test can run in the pipeline.'],
  ['m', 'A TV spot is announced for 20:15. How do you scale?', ['Beforehand, by the clock', 'Autoscaling will do', 'Afterwards', 'With a bigger log'], 0, 'New pods need minutes until they are warm.'],
  ['m', 'Work behind a queue: for which load is it planned?', ['Peak × 2', 'Peak', 'Roughly the average, if a delay is allowed', 'Not at all'], 2, 'The queue smooths the peak.'],
  ['m', 'What does a canary with 5 % of the traffic have to do with load tests?', ['Nothing', 'It replaces unit tests', 'It creates test data', 'It compares the new version under real load'], 3, 'The most honest mixture of requests is the real one.'],
  ['o', `double perDay = 1_000_000;
System.out.println(Math.round(perDay / 86_400) + " " + Math.round(perDay * 0.12 / 3600 * 2));`, ['12 33', '12 67', '67 12', '694 67'], 1, 'Average and peak.'],
  ['o', `System.out.println((int) Math.ceil(1667 / (200 * 0.6)) + " " + (int) Math.ceil(1667 / 200.0));`, ['14 9', '9 14', '13 8', '14 8'], 0, 'With and without headroom.'],
  ['o', `int needed = 14, zones = 3;
int perZone = (int) Math.ceil(needed / (double) (zones - 1));
System.out.println(perZone * zones);`, ['14', '15', '21', '42'], 2, 'Two remaining zones carry everything.'],
  ['o', `Map<String, Integer> max = new TreeMap<>(Map.of("app", 4200, "db", 2667, "partner", 80 * 25));
System.out.println(Collections.min(max.entrySet(), Map.Entry.comparingByValue()));`, ['db=2667', 'app=4200', 'partner=80', 'partner=2000'], 3, 'The same unit, then the smallest.'],
  ['o', `double now = 0; int sent = 0;
while (now < 1000) { double took = sent == 5 ? 500 : 10; now += took; sent++; }      // closed: waits for each answer
System.out.println(sent + " " + 1000 / 10);`, ['100 100', '51 100', '50 10', '95 100'], 1, 'Half of the intended requests are never sent.'],
  ['o', `int done = 0, queue = 0;
for (int s = 0; s < 60; s++) { queue += 210; int d = Math.min(queue, 200); queue -= d; done += d; }
System.out.println(done / 60 + " " + queue);`, ['200 600', '210 0', '200 10', '210 600'], 0, '10 per second too many add up to 600 after a minute.'],
  ['o', `for (int n : new int[]{10, 100}) System.out.printf(Locale.US, "%.1f ", n / (1 + 0.1 * (n - 1)));
System.out.println();`, ['10.0 100.0 ', '9.0 90.0 ', '5.3 9.2 ', '1.0 10.0 '], 2, 'With 10 % contention the gain never exceeds ten.'],
  ['o', `java.util.function.IntToDoubleFunction c = n -> n / (1 + 0.03 * (n - 1) + 0.0005 * n * (n - 1));
int best = 1;
for (int n = 1; n <= 200; n++) if (c.applyAsDouble(n) > c.applyAsDouble(best)) best = n;
System.out.println(best);`, ['200', '100', '16', '44'], 3, 'Beyond that, coordination eats up the gain.'],
  ['o', `Random r = new Random(1);
int hot = 0;
for (int i = 0; i < 10_000; i++) if (r.nextDouble() < 0.3) hot++;
System.out.println(hot > 2_800 && hot < 3_200);`, ['true', 'false', '3000', '0.3'], 0, 'About 30 % of the orders hit the same article.'],
  ['o', `double errorRate = 0.0005, p99 = 310;
boolean pass = p99 < 300 && errorRate < 0.001;
System.out.println(pass ? "green" : "red");`, ['green', 'red', 'true', '310.0'], 1, 'One missed threshold is enough.'],
  ['o', `int users = 50;
double thinkSeconds = 9.8, answerSeconds = 0.2;
System.out.println(users / (thinkSeconds + answerSeconds));`, ['50.0', '250.0', '5.0', '0.2'], 2, 'Little: 50 users with a pause produce five requests per second.'],
  ['o', `List<Integer> ms = new ArrayList<>(Collections.nCopies(400, 10));
ms.add(2000);
Collections.sort(ms);
System.out.println(ms.get((int) Math.ceil(0.99 * ms.size()) - 1) + " " + ms.get(ms.size() - 1));`, ['2000 2000', '10 10', '2000 10', '10 2000'], 3, 'One slow measurement disappears in the p99, only the maximum shows it.'],
  ['t', 'Marketing expects a million orders in a day. How do you plan the capacity?', 'First the peak: from past days I know what share falls in the busiest hour, about 12 %, and what factor bursts have, about two; that gives 67 orders per second instead of 12 on average. With the measured 25 requests per order it is almost 1,700 requests per second.\nThen a load test shows how much one instance manages within the latency goal, say 200. With 60 % target utilisation I need 14, and with three zones of which one may fail, 21. After that I convert all shared stations to the same unit: database connections and CPU, queue, partner. The smallest number is the real capacity, here perhaps the payment partner. Finally I test the whole at the peak and at twice the peak.'],
  ['t', 'Explain coordinated omission.', 'Many load tools work with virtual users who send the next request only after the answer to the last. If the system stalls for two seconds, the user waits too, and instead of a hundred requests that would have arrived in this time, only one slow one is recorded. The percentiles look excellent although real customers would have had a bad time.\nThe generator thus coordinates itself unintentionally with the system under test and omits the bad measurements. The solution is an open model with a fixed arrival rate and latency measured from the planned sending time, as in k6 with constant-arrival-rate, Gatling with constantUsersPerSec or wrk2. In the example the same pause gives a p99 of 10 ms closed, but almost two seconds open.'],
  ['t', 'How do you find the limit of a system in a stress test?', 'I raise the rate in steps and hold each long enough for a stable state, several minutes. For each step I note offered and completed requests, p50, p99, errors, and the utilisation and saturation of the resources. As long as completed equals offered and latency is flat, all is well.\nThe first point that matters is where the p99 leaves the goal; that is the usable capacity. The second is where throughput does not grow any more; there a queue forms, and latency only depends on the duration. At this point I look for the saturated resource, repair it and repeat. Finally I observe the behaviour after the load goes down: does the system recover by itself or remain stuck?'],
  ['t', 'What makes load tests unrealistic, and how do you avoid it?', 'Too little data, so that missing indexes are not noticed. Too little variety, so that caches always hit and locks do not collide, or the opposite, evenly distributed when in reality one article is popular. A closed load model. Mocks that answer immediately, so that pools never fill. No warm-up phase, or a generator that is itself at its limit.\nI use a copy with production size and anonymised data, a mixture of requests from access logs, a fixed rate, and mocks with a measured distribution of delays including slow ones. The generator runs on separate machines and is monitored. And I verify the test by checking whether it reproduces known problems and the metrics of an ordinary day.'],
  ['t', 'Why is autoscaling no replacement for capacity planning?', 'It reacts with delay: the metric has to rise, new pods are scheduled, perhaps even new machines are started, then the application starts and warms up. That takes two to several minutes, while a TV spot has its peak after 30 seconds. So known peaks are scaled in advance.\nIt also only scales the stateless part. Database, connection limits and partners do not grow along, and more pods can even make their overload worse. So a maximum is needed that these can stand. The scaling metric must fit too: with an I/O-heavy service CPU says little; requests per pod or queue length are better. Its strength is following the daily curve and saving costs.'],
  ['t', 'What is the universal scalability law?', 'It describes how throughput grows with the number of machines or threads. Ideally it is linear. Two effects reduce it: contention, because parts of the work use a common resource one at a time, and coordination, because the participants must agree with each other. The second grows with the square of the number.\nTherefore throughput has a maximum, and beyond it additional machines make the system slower. With measurements at a few sizes one can estimate both parameters and predict the maximum. Practically it says: if scaling flattens, do not buy more but share less, with partitions, read replicas, local caches and asynchronous processing, and reduce communication such as cache invalidation among all nodes.'],
  ['t', 'How do you include performance tests in the pipeline?', 'In stages. With each pull request at most micro checks, such as the number of SQL statements per use case, which are stable and quick. Every night a short load test with a fixed rate against an environment that always has the same data and size, with thresholds for p99 and error rate, and a comparison with the last weeks because of scatter.\nBefore larger campaigns a full test with peak, double peak and several hours. In production the canary compares old and new versions under real load. Results are saved with version and data size, so a slow creeping deterioration is visible. If the nightly test is red, only a day’s changes come into question.'],
  ['t', 'Your calculation says that the payment partner is the bottleneck. What are the options?', 'First, check the number: contract, measured peak, are there several calls per payment that could be combined? Then negotiate a higher limit in good time, with our expected curve. In parallel I decouple: the order is accepted, the payment goes to a queue and is worked off at the permitted rate; the customer gets the confirmation a little later. For that the business side has to agree.\nTechnically a rate limiter on our side is needed so that we do not run into rejections, and respect for Retry-After. A second provider as a fallback increases both capacity and availability. And in the load test I simulate the limit, to see that our system waits in an orderly way instead of collapsing with full pools.'],
  ['t', 'How many instances do you need, and how do you justify the number?', 'I start with the peak in requests per second and the measured performance of one instance within the latency goal, not at its breaking point. Because latency explodes near full load, I divide by a target utilisation of about 60 %. Then I add failure: if a zone fails, the rest must carry the load, so I distribute the number over n minus one zones and add one.\nI also check that rolling deployments have enough reserve, and that the sum of connection pools fits the database. The justification with its assumptions is written down: valid for so many orders per second. An alert at 80 % of this shows when it must be recalculated. At night autoscaling reduces the number to a minimum of two or three.'],
  ['t', 'Test environment is a quarter of the size of production. What can you conclude?', 'Not simply four times the result. Shared parts such as the database do not scale linearly, caches have other hit rates, contention appears only with many participants, and the network differs. But I can compare versions relative to each other, find leaks and missing indexes if the data have production size, and measure the performance of a single instance.\nFor statements about the total I need measurements at several sizes to estimate the curve, or a test in production: at a quiet time, with marked test orders that are excluded from billing, a gradual increase and a stop switch. Alternatively, I direct more traffic to fewer real instances and see when their latency rises. That gives an honest value for each one.'],
  ['c', 'Instances', 'Write `class Plan { static int instances(double peak, double perInstance, double targetUtilisation, int zones, int minimum) }`: rounded up at the target utilisation; with more than one zone, the others must carry the load if one fails; the same number per zone; at least `minimum` in total (then rounded up to a full number per zone). Invalid (`perInstance ≤ 0`, target not in (0, 1], `zones < 1`) → `IllegalArgumentException`.', `class Plan {
    static int instances(double peak, double perInstance, double targetUtilisation, int zones, int minimum) {
        return (int) (peak / perInstance);
    }
}`, `checkEq(21, Plan.instances(1667, 200, 0.6, 3, 2), "three zones");
checkEq(14, Plan.instances(1667, 200, 0.6, 1, 2), "one zone");
checkEq(28, Plan.instances(1667, 200, 0.6, 2, 2), "two zones: each carries all");
checkEq(3, Plan.instances(1, 200, 0.6, 3, 2), "little load: one per zone");
checkEq(6, Plan.instances(1, 200, 0.6, 3, 4), "minimum rounded to zones");
checkEq(2, Plan.instances(0, 200, 0.6, 1, 2), "minimum");
int bad = 0;
for (double[] x : new double[][]{{0, 0.6, 1}, {200, 0, 1}, {200, 1.1, 1}, {200, 0.6, 0}}) try { Plan.instances(10, x[0], x[1], (int) x[2], 1); } catch (IllegalArgumentException e) { bad++; }
checkEq(4, bad, "invalid");`, `class Plan {
    static int instances(double peak, double perInstance, double targetUtilisation, int zones, int minimum) {
        if (perInstance <= 0 || targetUtilisation <= 0 || targetUtilisation > 1 || zones < 1) throw new IllegalArgumentException();
        int needed = (int) Math.ceil(peak / (perInstance * targetUtilisation));
        int perZone = zones == 1 ? needed : (int) Math.ceil(needed / (double) (zones - 1));
        int least = (int) Math.ceil(minimum / (double) zones);
        return Math.max(perZone, least) * zones;
    }
}`],
  ['c', 'Open model', 'Write `class Open { static List<Integer> latencies(int everyMs, int count, int workMs, int pauseFrom, int pauseTo) }`: requests at 0, `everyMs`, 2·`everyMs` …; one worker, `workMs` each, in order. A request whose start would fall in [`pauseFrom`, `pauseTo`) starts at `pauseTo`. Latency = end − **planned** sending time.', `import java.util.*;
class Open {
    static List<Integer> latencies(int everyMs, int count, int workMs, int pauseFrom, int pauseTo) {
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < count; i++) out.add(workMs);
        return out;
    }
}`, `checkEq(List.of(10, 10, 10), Open.latencies(20, 3, 10, 0, 0), "no pause");
checkEq(List.of(10, 90, 80, 70, 60, 50), Open.latencies(20, 6, 10, 20, 100), "everyone behind the pause waits too");
checkEq(List.of(30, 50, 70), Open.latencies(10, 3, 30, 0, 0), "overload: the queue grows");
checkEq(List.of(), Open.latencies(10, 0, 5, 0, 0), "none");`, `import java.util.*;
class Open {
    static List<Integer> latencies(int everyMs, int count, int workMs, int pauseFrom, int pauseTo) {
        List<Integer> out = new ArrayList<>();
        int free = 0;
        for (int i = 0; i < count; i++) {
            int planned = i * everyMs, start = Math.max(planned, free);
            if (start >= pauseFrom && start < pauseTo) start = pauseTo;
            free = start + workMs;
            out.add(free - planned);
        }
        return out;
    }
}`],
  ['c', 'The knee', 'Write `class Knee { record Step(int offered, int done, int p99) { }  static OptionalInt usable(List<Step> steps, int goalMs) }`: the largest `offered` at which the goal is met (`p99 ≤ goalMs`) **and** at least 95 % of the offered requests were done. Steps can come in any order; as soon as a smaller rate fails, larger ones no longer count.', `import java.util.*;
class Knee {
    record Step(int offered, int done, int p99) { }
    static OptionalInt usable(List<Step> steps, int goalMs) { return steps.stream().mapToInt(Step::done).max(); }
}`, `var l = List.of(new Knee.Step(210, 199, 1909), new Knee.Step(50, 48, 23), new Knee.Step(100, 97, 34), new Knee.Step(190, 186, 216), new Knee.Step(150, 146, 61));
checkEq(OptionalInt.of(150), Knee.usable(l, 100), "goal 100 ms");
checkEq(OptionalInt.of(190), Knee.usable(l, 300), "goal 300 ms");
checkEq(OptionalInt.empty(), Knee.usable(l, 10), "never met");
checkEq(OptionalInt.of(100), Knee.usable(List.of(new Knee.Step(100, 100, 10), new Knee.Step(200, 180, 10), new Knee.Step(300, 300, 10)), 50), "lucky larger step does not count");
checkEq(OptionalInt.empty(), Knee.usable(List.of(), 10), "empty");`, `import java.util.*;
class Knee {
    record Step(int offered, int done, int p99) { }
    static OptionalInt usable(List<Step> steps, int goalMs) {
        OptionalInt best = OptionalInt.empty();
        for (Step s : steps.stream().sorted(Comparator.comparingInt(Step::offered)).toList()) {
            if (s.p99() > goalMs || s.done() < 0.95 * s.offered()) break;
            best = OptionalInt.of(s.offered());
        }
        return best;
    }
}`],
],
'production-readiness': [
  ['m', 'What does the platform do when liveness fails?', ['It sends no traffic', 'It restarts the container', 'It only writes a log line', 'It scales up'], 1, 'So it may only fail if a restart helps.'],
  ['m', 'What does the platform do when readiness fails?', ['It sends no more traffic but does not restart', 'It restarts', 'It deletes the pod', 'It rolls back'], 0, 'As soon as it is ready again, traffic returns.'],
  ['m', 'Why does the database not belong in the liveness check?', ['It is too slow', 'Because of the password', 'If it fails, all pods would be restarted', 'It does belong there'], 2, 'A restart does not repair a database.'],
  ['m', 'What is a startup probe for?', ['Warming the cache', 'Starting the database', 'Load tests', 'Giving slow starts time before liveness counts'], 3, 'Otherwise the pod is killed while starting.'],
  ['m', 'Why does one wait a few seconds after SIGTERM?', ['For the logs', 'Load balancers learn with a delay that the pod is leaving', 'Because of the garbage collector', 'So that users notice'], 1, 'Requests still arrive during this time.'],
  ['m', 'What must the `terminationGracePeriodSeconds` be?', ['Longer than preStop pause and shutdown phase together', 'As short as possible', 'Equal to the readiness period', '0'], 0, 'Otherwise SIGKILL interrupts the draining.'],
  ['m', 'Three layers each try three times. Calls to the lowest service at worst?', ['3', '9', '27', '6'], 2, 'The attempts multiply.'],
  ['m', 'What is a retry budget?', ['Money for retries', 'The number of threads', 'A timeout', 'A limit for retries as a share of the normal load'], 3, 'So retries cannot multiply an overload.'],
  ['m', 'Which answer should not be repeated?', ['503', '400', '429 after Retry-After', 'Timeout with idempotency key'], 1, 'The request itself is wrong and stays wrong.'],
  ['m', 'What does a timeout say about a payment?', ['Nothing certain: it may have happened', 'It did not happen', 'It happened twice', 'The card is blocked'], 0, 'So a key is needed before repeating.'],
  ['m', 'What does an idempotency key need in the database?', ['A foreign key', 'An index without uniqueness', 'A unique constraint', 'A trigger'], 2, 'Two attempts can arrive at the same time.'],
  ['m', 'What is load shedding?', ['Moving the load to the night', 'Deleting data', 'Adding servers', 'Refusing excess requests at once'], 3, 'So that the accepted ones are served well.'],
  ['m', 'What is a bulkhead?', ['A firewall', 'A separate limit per dependency', 'A backup', 'A kind of cache'], 1, 'A slow neighbour cannot take all the threads.'],
  ['m', 'Recommendations fail. What is graceful degradation?', ['Show the page without them', 'Show an error page', 'Restart the shop', 'Wait 30 seconds'], 0, 'A side issue may only cost itself.'],
  ['m', 'How do most incidents begin?', ['With a hacker', 'With a hardware failure', 'With a change', 'With too much memory'], 2, 'So the first question is: what changed?'],
  ['m', 'What does “expand and contract” protect?', ['The network', 'The heap', 'The log', 'The ability to roll back when the database schema changes'], 3, 'Old and new versions both work with the intermediate state.'],
  ['m', 'What first when checkout has failed since the last deployment?', ['Read the code', 'Roll back', 'Write the review', 'Look for the culprit'], 1, 'Limit the damage, then understand.'],
  ['m', 'What should you save before restarting a hanging process?', ['A thread dump', 'The source code', 'The password', 'Nothing'], 0, 'After the restart the evidence is gone.'],
  ['m', 'What does the incident leader do?', ['Repair everything alone', 'Apologise', 'Coordinate and decide, without typing', 'Look for the guilty'], 2, 'Somebody has to keep the overview.'],
  ['m', 'Which measure from a review is the best?', ['Everybody should be more careful', 'A longer document', 'A meeting', 'Make the mistake technically impossible'], 3, 'Attention wears off, a missing permission does not.'],
  ['o', `System.out.println((int) Math.pow(3, 3) + " " + (int) Math.pow(3, 1));`, ['9 3', '27 3', '9 1', '27 1'], 1, 'Three layers against one layer that repeats.'],
  ['o', `int preStop = 10, shutdownPhase = 30, grace = 30;
System.out.println(preStop + shutdownPhase < grace ? "clean" : "SIGKILL after " + grace + " s");`, ['SIGKILL after 30 s', 'clean', 'SIGKILL after 40 s', '40'], 0, 'The default grace period is not enough here.'],
  ['o', `long deadline = 1000, now = 0;
for (int took : new int[]{300, 300}) now += took;
System.out.println(Math.min(800, deadline - now));`, ['800', '1000', '400', '200'], 2, 'Only the remainder is left for the third step.'],
  ['o', `Map<String, Integer> done = new HashMap<>();
int[] charged = {0};
for (String key : List.of("k1", "k1", "k2")) done.computeIfAbsent(key, k -> ++charged[0]);
System.out.println(charged[0] + " " + done.get("k1"));`, ['3 2', '1 1', '2 2', '2 1'], 3, 'The repeated key gives the stored result.'],
  ['o', `double tokens = 1;
int calls = 0;
for (int i = 0; i < 100; i++) { tokens = Math.min(10, tokens + 0.125); calls++; if (tokens >= 1) { tokens--; calls++; } }
System.out.println(calls);`, ['200', '113', '100', '300'], 1, 'One retry at the start, then about every eighth request.'],
  ['o', `import java.util.concurrent.Semaphore;
public class Main {
    public static void main(String[] args) {
        Semaphore places = new Semaphore(2);
        int ok = 0, refused = 0;
        for (int i = 0; i < 5; i++) if (places.tryAcquire()) ok++; else refused++;
        places.release();
        System.out.println(ok + " " + refused + " " + places.tryAcquire());
    }
}`, ['2 3 true', '5 0 true', '2 3 false', '3 2 true'], 0, 'After one has finished there is room again.'],
  ['o', `int[] base = new int[5];
for (int n = 0; n < 5; n++) base[n] = Math.min(1000, 100 * (1 << n));
System.out.println(Arrays.toString(base));`, ['[100, 200, 300, 400, 500]', '[100, 200, 400, 800, 1600]', '[100, 200, 400, 800, 1000]', '[0, 100, 200, 400, 800]'], 2, 'Exponential with a cap; jitter is still missing.'],
  ['o', `boolean process = true, database = false, cacheWarm = true;
boolean liveness = process, readiness = process && cacheWarm;
System.out.println(liveness + " " + readiness);`, ['false false', 'true false', 'false true', 'true true'], 3, 'The shared database appears in neither.'],
  ['o', `int pods = 30, connectionsAtStart = 20;
System.out.println(pods * connectionsAtStart > 200 ? "connection storm" : "ok");`, ['ok', 'connection storm', '600', 'true'], 1, '600 at once, if all restart together.'],
  ['o', `List<String> order = new ArrayList<>();
try {
    order.add("work");
    throw new IllegalStateException();
} catch (IllegalStateException e) { order.add("handle"); }
finally { order.add("close"); }
System.out.println(order);`, ['[work, handle, close]', '[work, close, handle]', '[work, close]', '[handle, close]'], 0, 'Resources are closed at the end in any case.'],
  ['o', `Map<String, boolean[]> checks = new TreeMap<>();      // ok, must
checks.put("rollback", new boolean[]{false, true}); checks.put("load test", new boolean[]{false, false}); checks.put("timeouts", new boolean[]{true, true});
System.out.println(checks.values().stream().allMatch(c -> c[0] || !c[1]) ? "GO" : "NO GO");`, ['GO', 'GO with load test', 'NO GO', 'an exception'], 2, 'A missing mandatory point blocks.'],
  ['o', `int minutesToDetect = 5, toDecide = 7, rollback = 3;
System.out.println(minutesToDetect + toDecide + rollback + " of " + Math.round(30 * 24 * 60 * 0.001));`, ['15 of 4', '15 of 432', '3 of 43', '15 of 43'], 3, 'One incident uses up a third of the monthly budget at 99.9 %.'],
  ['t', 'Which health checks does your service have, and what is in them?', 'Three. Liveness only says whether the process itself is still able to work; it contains no dependencies, because its failure triggers a restart, and a restart does not repair a database. Readiness says whether this instance should get traffic: started, warm, not shutting down. I leave shared dependencies out here as well, or decide very deliberately, since otherwise all instances disappear at once.\nThe startup probe gives a slow start time before liveness begins to count. In Spring Boot these are the health groups liveness and readiness. The state of dependencies is visible in metrics and in a separate health view for people, and the service answers with meaningful errors or fallbacks during their failure.'],
  ['t', 'Describe an orderly shutdown in Kubernetes.', 'On deletion the pod is removed from the endpoints and SIGTERM is sent, both at the same time. As load balancers and proxies learn about it late, the application should not stop immediately. So a preStop pause of about ten seconds; readiness goes to 503.\nThen the server accepts nothing new and finishes the running requests, with a limit such as 30 seconds. Queue consumers stop fetching, finish or give messages back, and scheduled jobs stop. Finally pools, producers and exporters are closed, so that buffered data are written. The grace period of the pod must be longer than all this, otherwise SIGKILL ends it. I check it by a rolling deployment under load: no error may appear.'],
  ['t', 'How do retries turn a small failure into a large one, and how do you prevent it?', 'If a service is overloaded, requests time out. If every caller then repeats three times, and this in several layers, the load multiplies exactly when capacity is lacking. Even after the original cause is gone, the system can stay down, because the retries alone keep it overloaded; this is called metastable failure.\nPrevention: retry in only one layer, few attempts, exponential pauses with jitter, only for errors that can pass, and only idempotent operations. A retry budget limits the additional load to about ten per cent. Circuit breakers stop attempts for a while, and the overloaded service refuses excess requests early with 503 and Retry-After. In addition a deadline, so that nobody works for callers who have given up.'],
  ['t', 'How do you make a payment operation safe to repeat?', 'The client creates a unique key per business operation and sends it with every attempt. The server tries to insert the key into a table with a unique constraint, in the same transaction as the booking. If it succeeds, it executes and stores the result with it. If the key exists, it returns the stored result, or 409 if the first is still running.\nI also save a hash of the content, so that the same key with a different amount is rejected. Entries expire after a day or so. If an external provider is called, I pass on a key derived from ours, since the transaction does not cover it, and reconcile open cases later by query. The same consideration applies to message consumers and jobs.'],
  ['t', 'What do you check before a new service goes live?', 'I go through failure cases. Slow or missing dependency: timeouts, bulkheads and fallbacks exist and have been tried out. Repetition: write operations are idempotent. Overload: a load test, limits, and refusal with 503. Stopping and starting: rolling deployment under load without errors.\nBad release: gradual rollout, rollback practised, schema changes compatible in both directions. Detection: SLO, alerts on symptoms, dashboard, logs with trace id, without secrets. Reaction: runbook, on-call, contacts of dependencies. Data: backup with a tested restore. Security: permissions, secrets, updated libraries. Open points are listed with a decision: blocker, or accepted by a named person. This list is repeated yearly, since services change.'],
  ['t', 'How do you behave as the leader of an incident?', 'I confirm the effect on users and declare the incident, so that everyone knows. I say that I am leading, open one channel, and distribute tasks: one person works on the system, one takes care of communication. I do not type myself but keep the overview and the timeline.\nThe first question is what changed, and the first measure is to undo it, even without certainty about the cause. If that does not help, other limiting measures: switch off the feature, redirect, scale. Every half hour a status goes outside. Before restarts we save dumps. I involve other teams early instead of late, and pay attention to fatigue and handover. Once it is stable, I end the incident formally and schedule the review.'],
  ['t', 'What belongs in a good postmortem?', 'A summary with effects in numbers: how long, how many customers, how much of the error budget. A timeline from the first cause to recovery, with the time of detection. Contributing causes, usually several: the trigger, why it spread, why it was noticed late, why repair took long. Also what went well, and where we were lucky.\nThen a few measures with an owner and date, preferring those that make the mistake impossible or the detection automatic. It is written without blame: people acted sensibly with the information they had, so we ask what made the mistake easy. The document is shared, and the implementation of the measures is tracked, otherwise the incident returns.'],
  ['t', 'What is the difference between load shedding, rate limiting, and a circuit breaker?', 'Rate limiting limits how much a certain caller may send per time, by contract or fairness, and answers 429. Load shedding protects the service itself: if it is at its limit, it refuses further work regardless of who sends it, with 503, ideally unimportant things first. Both act on incoming requests.\nA circuit breaker sits with the caller, on outgoing calls: after many errors it stops calling a sick dependency for a while, answers at once with an error or fallback, and tests with a few requests whether it is well again. A bulkhead complements this by limiting simultaneous calls per dependency. Together they ensure that an overload stays local and does not run through the entire chain.'],
  ['t', 'How do you design releases so that a mistake does little damage?', 'Small changes, often. Deployed gradually: first a canary with a few per cent of the traffic, whose error rate and latency are automatically compared with the old version, then everything. New behaviour is behind a feature flag, so switching off takes seconds and does not need a deployment.\nDatabase changes follow expand and contract: add, write both, switch reading, and remove only after a time, so that the previous version keeps working. Configuration is treated like code with review and gradual rollout, as it causes just as many failures. The rollback is practised regularly. Finally no release without somebody watching, thus rather not on Friday evening, as long as the automation is not trusted.'],
  ['t', 'The database was away for 20 seconds, but the service for 40 minutes. How can that be?', 'A feedback loop keeps the failure alive although the cause is gone. A typical course: the liveness probe checks the database, so all pods are restarted. On starting they open their full pools and load caches at once. The database is overloaded, the probes fail again, new restarts. Retries by the callers strengthen it.\nImmediately it helps to take load away: redirect or limit traffic, start pods gradually, switch retries off. Permanently: no dependencies in liveness, a startup probe, small initial pools, warming with jitter, a retry budget, load shedding. And practise the failover on purpose in working hours, since only an experiment shows whether the system recovers by itself.'],
  ['c', 'Retry budget', 'Write `class RBudget` with constructor `RBudget(int perRequestPercent, int maxTokens)` and methods `void request()` and `boolean tryRetry()`. It starts full. Each normal request adds `perRequestPercent`/100 of a token, up to `maxTokens`; a retry costs one whole token. Calculate exactly (no rounding errors).', `class RBudget {
    RBudget(int perRequestPercent, int maxTokens) { }
    void request() { }
    boolean tryRetry() { return true; }
}`, `RBudget b = new RBudget(10, 2);
checkEq("true true false", b.tryRetry() + " " + b.tryRetry() + " " + b.tryRetry(), "starts full");
for (int i = 0; i < 9; i++) b.request();
check(!b.tryRetry(), "nine requests are not enough");
b.request(); check(b.tryRetry(), "ten are"); check(!b.tryRetry(), "used up");
for (int i = 0; i < 1000; i++) b.request();
int n = 0; while (b.tryRetry()) n++;
checkEq(2, n, "never more than the maximum");`, `class RBudget {
    private final int gain, max;
    private int hundredths;
    RBudget(int perRequestPercent, int maxTokens) { gain = perRequestPercent; max = maxTokens * 100; hundredths = max; }
    void request() { hundredths = Math.min(max, hundredths + gain); }
    boolean tryRetry() {
        if (hundredths < 100) return false;
        hundredths -= 100;
        return true;
    }
}`],
  ['c', 'Idempotent payment', 'Write `class Pay` with `Pay(IntUnaryOperator charge)` (amount → receipt number) and `int pay(String key, int amount)`: the same key with the same amount returns the first receipt without charging again; the same key with **another** amount → `IllegalArgumentException`. If `charge` throws, nothing is stored, and a further attempt is allowed.', `import java.util.function.IntUnaryOperator;
class Pay {
    final IntUnaryOperator charge;
    Pay(IntUnaryOperator charge) { this.charge = charge; }
    int pay(String key, int amount) { return charge.applyAsInt(amount); }
}`, `int[] n = {0}; boolean[] broken = {false};
Pay p = new Pay(a -> { if (broken[0]) throw new IllegalStateException("partner away"); return 900 + n[0]++; });
checkEq(900, p.pay("k1", 50), "first"); checkEq(900, p.pay("k1", 50), "repeated"); checkEq(1, n[0], "charged once");
checkEq(901, p.pay("k2", 50), "other key");
boolean refused = false; try { p.pay("k1", 60); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "same key, other amount");
broken[0] = true; boolean failed = false; try { p.pay("k3", 10); } catch (IllegalStateException e) { failed = true; }
check(failed, "error is passed on");
broken[0] = false; checkEq(902, p.pay("k3", 10), "new attempt after an error");`, `import java.util.*;
import java.util.function.IntUnaryOperator;
class Pay {
    private record Done(int amount, int receipt) { }
    private final Map<String, Done> done = new HashMap<>();
    private final IntUnaryOperator charge;
    Pay(IntUnaryOperator charge) { this.charge = charge; }
    synchronized int pay(String key, int amount) {
        Done d = done.get(key);
        if (d == null) {
            d = new Done(amount, charge.applyAsInt(amount));
            done.put(key, d);
        } else if (d.amount() != amount) throw new IllegalArgumentException("key used for another amount");
        return d.receipt();
    }
}`],
  ['c', 'Life cycle', 'Write `class Life` with `void started()`, `void sigterm()`, `boolean accept()` (a request comes; true = accepted), `void finished()`, `boolean ready()` and `boolean mayExit()`. Before `started` nothing is accepted. After `sigterm`, `ready()` is false, but requests are still accepted until `drain()` is called; from then on no longer. `mayExit()` only after `drain()` and when nothing is running.', `class Life {
    void started() { }
    void sigterm() { }
    void drain() { }
    boolean accept() { return true; }
    void finished() { }
    boolean ready() { return true; }
    boolean mayExit() { return true; }
}`, `Life l = new Life();
check(!l.ready() && !l.accept() && !l.mayExit(), "not started");
l.started();
check(l.ready() && l.accept(), "running");
l.sigterm();
check(!l.ready(), "not ready"); check(l.accept(), "late requests are still served"); check(!l.mayExit(), "not yet drained");
l.drain();
check(!l.accept(), "nothing new"); check(!l.mayExit(), "two are running");
l.finished(); check(!l.mayExit(), "one is running"); l.finished();
check(l.mayExit(), "done");`, `class Life {
    private boolean started, stopping, draining;
    private int running;
    synchronized void started() { started = true; }
    synchronized void sigterm() { stopping = true; }
    synchronized void drain() { stopping = true; draining = true; }
    synchronized boolean accept() {
        if (!started || draining) return false;
        running++;
        return true;
    }
    synchronized void finished() { running--; }
    synchronized boolean ready() { return started && !stopping; }
    synchronized boolean mayExit() { return draining && running == 0; }
}`],
],
};
