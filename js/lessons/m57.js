import { lesson } from '../mk.js';
export default {
'perf-method': lesson({
  min: 24,
  learn: ['Work with a method: goal, measure, one change, measure again', 'Tell latency, throughput, utilisation and saturation apart', 'Explain why latency explodes long before 100 % load', 'Use RED for services and USE for resources', 'Apply Little’s law and Amdahl’s law in your head', 'Decide between CPU problem and waiting problem'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['goal', 'Goal', 'flag', 'p99 < 300 ms at 200/s'], ['meas', 'Measure', 'chart', 'RED, trace, profile'], ['find', 'Bottleneck', 'search', 'USE per resource'], ['chg', 'One change', 'gear', 'the smallest one'], ['chk', 'Compare', 'check', 'before / after']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'NUMBERS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“It is slow. Shall we take a bigger heap?”',
      p: ['Somebody says the shop is slow. Within minutes there are five suggestions: more memory, a cache, virtual threads, another garbage collector, more pods. All of them can help, and for this problem probably none does. In the case of this lesson the CPU is at 35 %, the database is bored, and still an order takes two seconds. More pods would even have made it worse.',
          'Performance work is therefore first of all a **method**, and only then knowledge about tuning. You need a goal, a measurement, a suspicion that can be refuted, one change, and the same measurement again. That sounds slow, and is nevertheless faster than guessing, because each round teaches something for certain.'],
      c: ['key', 'Do not tune before you know where the time goes.'], on: ['meas'], bad: ['chg'], note: 'goal → measure → suspicion → one change → measure', m: ['what to do first?', 'measure', 'guessing'] },
    { tag: 'CONCEPT', n: 'Four words', h: 'Latency, throughput, utilisation, saturation',
      p: ['**Latency** is the time for one request, **throughput** the number per second. The two are not opposites: a motorway can have many cars per hour and still each needs an hour. **Utilisation** is the share of time in which a resource is busy, **saturation** the work that is waiting for it: a queue. A pool with 10 of 10 connections in use is 100 % utilised; the 61 threads in front of it are the saturation.',
          'Users feel latency, the company pays for throughput. Utilisation alone says little: 90 % CPU in a nightly calculation is good, and 90 % in a service with response times is dangerous. Saturation is the earliest sign, since where somebody waits, latency already rises, even if no error is visible yet.'],
      table: [['Word', 'Question', 'Example'], ['latency', 'how long for one?', 'p99 = 280 ms'], ['throughput', 'how many per second?', '200 orders/s'], ['utilisation', 'how busy?', 'pool 10 of 10'], ['saturation', 'who is waiting?', '61 threads']],
      c: ['key', 'Utilisation says how busy, saturation says who is waiting.'], on: ['meas'], o: { mem: { l: 'POOL', c: ['active 10 / 10', 'waiting 61'], hl: [1] } }, note: 'hikaricp_connections_active · hikaricp_connections_pending', m: ['fast or a lot?', 'both, separately', 'only CPU %'] },
    { tag: 'CONCEPT', n: 'Goal', h: 'A goal has a number, a load and a percentile',
      p: ['“Faster” is not a goal, because you never know when you have finished. “99 % of `POST /orders` under 300 ms at 200 orders per second, with 5 million rows in the table” is one. All three parts are needed: the percentile says for whom, the load says when, and the amount of data says how realistic it is. On an empty table, everything is fast.',
          'With a goal you can also **stop**. If you reach 280 ms, the job is done, even though 150 would be possible. And you can weigh up: a search that becomes 20 ms faster interests nobody; a checkout that loses 2 % of its customers at 3 seconds interests everybody. Ask first which path is worth the effort.'],
      c: ['tip', 'Percentile + load + amount of data. Without them it is a wish.'], on: ['goal'], o: { mem: { l: 'GOAL', c: ['p99 < 300 ms', 'at 200/s', '5 M rows'], hl: [0] } }, note: 'p99(POST /orders) < 300 ms   @ 200/s   with production-like data', m: ['when finished?', 'number + load + data', '“faster”'], hub: [['sys', 'latency-percentiles']] },
    { tag: 'THEORY', n: 'Hockey stick', h: 'Why 90 % load is five times worse than 50 %',
      p: ['Requests do not arrive evenly, but in clusters. The busier the server is, the more likely it is that a new one finds somebody in front of it. For the simplest model, latency is **service time / (1 − utilisation)**. 10 ms of work take 20 ms at 50 %, 50 at 80 %, 100 at 90 % and 200 at 95 %. The simulation in the code tab confirms the formula almost exactly.',
          'The p99 is much worse: 94 ms at 50 % and **906** at 95 %. The curve looks like a hockey stick: flat for a long time, then vertical. So a service that “still has 10 % left” is not almost full, it is already ill. And small things have large effects there: 5 % more load at 90 % doubles the latency. That is why one plans for 50 to 70 %.'],
      table: [['Load', 'Mean', 'p99'], ['50 %', '20 ms', '94 ms'], ['80 %', '50 ms', '227 ms'], ['90 %', '104 ms', '452 ms'], ['95 %', '198 ms', '906 ms']],
      c: ['key', 'Latency = service time / (1 − utilisation). Plan with 60 %.'], bad: ['find'], on: ['meas'], o: { mem: { l: 'p99', c: ['50 % → 94', '80 % → 227', '95 % → 906 ms'], hl: [2] } }, note: '10 ms / (1 − 0.9) = 100 ms', m: ['how full?', '60 %', '“10 % are still free”'] },
    { tag: 'THEORY', n: 'One queue', h: 'Many servers, one queue',
      p: ['At the same utilisation of 80 %, the p99 with one server is 227 ms, but with eight that share one queue it is only 51. If one request takes long, the others simply pass it. That is why banks and airports have one line for all counters. In software: a common pool is better than eight small ones, and a queue in front of all consumers better than one per consumer.',
          'A load balancer that distributes in turn builds the bad variant: one queue per pod. `least_conn`, the fewest open requests, comes closer to the common queue. And separate pools have their justification for another reason: a **bulkhead** should prevent slow exports from blocking fast orders. So you pay with some efficiency for safety, but you should know it.'],
      c: ['tip', 'One queue for many workers beats many queues with one worker each.'], on: ['find'], note: '80 % load: p99 227 ms (1 server) → 51 ms (8 servers, one queue)', m: ['share or separate?', 'share, except for protection', 'round robin'] },
    { tag: 'CONCEPT', n: 'Little', h: 'Little’s law: the only formula you need every week',
      p: ['**Concurrency = throughput × latency.** With 200 requests per second at 0.25 seconds, 50 are in progress at any moment. This always holds, whatever the distribution, as long as the system is stable. Turned round: a pool of 10 connections with 20 ms per query manages at most 10 / 0.020 = 500 queries per second, and no setting in the world changes that.',
          'You can use it to check statements. “We need 500 threads”: at 100 requests per second and 200 ms only 20 are busy, so why? “The pool of 10 is too small”: 10 / 0.19 = 53 orders per second. Then the right question is not “how big?” but “why is a connection held for 190 ms?” That is exactly the case in the second code tab.'],
      c: ['key', 'In progress = per second × seconds.'], on: ['find'], o: { mem: { l: 'L = λ × W', c: ['200/s × 0.25 s = 50', '10 / 0.020 s = 500/s'], hl: [0] } }, note: 'threads busy = rate × latency   ·   max rate = pool / holding time', m: ['how many threads?', 'rate × time', '“500, to be safe”'], hub: [['sys', 'napkin-math']] },
    { tag: 'SOLUTION', n: 'RED, USE', h: 'From the symptom to the cause: RED, then USE',
      p: ['Start outside with **RED** for the service: rate, errors, duration per endpoint. This tells you which path is affected since when, and what changed then: more traffic? a deployment? Then a trace shows in which section the time is lost. Only afterwards comes **USE**: for each resource ask for utilisation, saturation and errors.',
          'The point of USE is the **complete list**: CPU, memory, disk, network, and in Java also thread pools, connection pools, HTTP client pools, locks. Everybody looks at the CPU; hardly anybody thinks of the client pool. In the second code tab the list finds it at once: everything is green, only the Hikari connections are at 100 % with 61 waiting.'],
      table: [['Resource', 'Utilisation', 'Saturation'], ['CPU', 'usage', 'run queue, throttling'], ['heap', 'after GC', 'GC time, pauses'], ['thread pool', 'active / max', 'queue length'], ['connection pool', 'active / max', 'pending'], ['lock', '—', 'BLOCKED threads (JFR)']],
      c: ['key', 'RED finds the path, USE the resource. Go through the whole list.'], on: ['meas', 'find'], f: [['meas', 'find', 'good', 'where?']], note: 'for each resource: busy? waiting? errors?', m: ['where to look?', 'the list', 'only the CPU'] },
    { tag: 'CONCEPT', n: 'CPU or waiting', h: 'The first fork: is it calculating or waiting?',
      p: ['If the CPU is at its limit, a **CPU profile** helps: JFR or async-profiler shows as a flame graph which methods burn it. Typical results: JSON, regular expressions, hashing, sorting in Java instead of in SQL, garbage collection due to allocation. If the CPU is low and it is slow anyway, the threads are **waiting**, and a CPU profile shows nothing of interest.',
          'Waiting is seen in the trace, in a wall-clock profile, or simply in **three thread dumps** five seconds apart: where do most of the threads stand? In `getConnection`, in `SocketRead`, or BLOCKED at a lock? In business applications waiting is the case in nine out of ten. This also explains why faster machines so often achieve nothing.'],
      table: [['Picture', 'Tool', 'Usual cause'], ['CPU 100 %', 'CPU profile (JFR)', 'algorithm, JSON, GC'], ['CPU low, slow', 'trace, thread dump', 'pool, SQL, remote call, lock'], ['CPU “low”, but throttled', 'container metric', 'CPU limit too small'], ['regular spikes', 'GC log, scheduler', 'pauses, cron jobs']],
      c: ['tip', 'CPU low and slow? Three thread dumps say what they are waiting for.'], on: ['meas'], note: 'jcmd <pid> Thread.print   ·   jcmd <pid> JFR.start duration=60s filename=rec.jfr', m: ['calculating or waiting?', 'profile or dump', 'CPU profile while waiting'] },
    { tag: 'CONCEPT', n: 'Amdahl', h: 'Amdahl: what is the improvement worth at most?',
      p: ['A part that takes 5 % of the time can be made ten times as fast: the total gains a factor of 1.05. If the part is 60 %, the same effort brings 2.17. So before every optimisation calculate the **upper limit**: if this part took zero time, how fast would the whole be? If the answer is “hardly faster”, leave it.',
          'It is astonishing how much work goes into the 5 % because it is interesting: a cleverer serializer, a hand-written loop. The large part is mostly dull: an N+1 query, a missing index, three calls one after another. The same law limits parallelism: if 10 % of the work is sequential, even a thousand cores bring at most a factor of ten.'],
      c: ['key', 'First calculate what it can bring at most, then build.'], on: ['find'], bad: ['chg'], o: { mem: { l: '10× FASTER', c: ['5 % part → 1.05×', '60 % part → 2.17×'], hl: [1] } }, note: 'gain = 1 / (1 − share + share / factor)', m: ['worth it?', 'share of the time', 'the interesting 5 %'] },
    { tag: 'PROBLEM', n: 'Tail', h: 'The tail concerns everybody',
      p: ['“p99 is one second, but that is only 1 % of the requests.” A page that sends 10 calls meets at least one of them with 10 % probability, and with 100 calls it is 63 %, as the code tab calculates. So the rare case of a single service becomes the **normal case** of the page. This is why big companies fight for the p99.9.',
          'Long tails have their own causes: GC pauses, a cold cache, a full pool, a slow replica, retries after a timeout. They respond to other remedies than the average: ask fewer services, in parallel with a time limit, show the page without the slow part, or after the p95 ask a second replica (*hedged request*) and take the first answer. The last only for reads, and with a limit, otherwise it doubles the load.'],
      c: ['warn', '100 calls per page: 63 % of the pages see a p99.'], bad: ['meas'], o: { mem: { l: 'PAGES WITH A p99', c: ['1 call: 1 %', '10: 10 %', '100: 63 %'], hl: [2] } }, note: '1 − 0.99ⁿ', m: ['only 1 %?', 'multiply by calls', 'optimising the mean'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 10 connections, 61 waiting, and a bored database',
      p: ['`POST /orders` has a p99 of 1,900 ms. CPU 35 %, heap fine, database at 14 %. The first suggestion is a pool of 100. USE says: the pool is saturated, yes. But the next question is **who holds the connections**. The breakdown shows it: 25 ms of SQL, 5 ms of mapping, and 160 ms of a call to the payment service, in the middle of the `@Transactional` method.',
          'So each connection waits 84 % of its time for a foreign service. With 10 connections, 10 / 0.19 = 53 orders per second are possible. With the call moved out of the transaction it is 10 / 0.03 = 333, without a single additional connection. A pool of 100 would have hidden the problem, until payment became slow and dragged the database along with it.'],
      c: ['key', 'A full pool is a symptom. Ask who is holding the connections and for how long.'], bad: ['find'], on: ['chg'], o: { mem: { l: 'HELD 190 MS', c: ['payment 160', 'SQL 25', 'mapping 5'], hl: [0] } }, note: '53 orders/s → 333 orders/s, pool still 10', m: ['bigger pool?', 'shorter holding', 'remote call in @Transactional'] },
    { tag: 'TRADE-OFF', n: 'Change', h: 'One change, the same measurement, and the courage to undo',
      p: ['If you change index, pool and heap at the same time and it gets faster, you do not know why, and you carry two useless settings with you for years. So one at a time, under the same load, with the same data, several runs, after warming up. If the result is within the noise, take the change **back**. Every setting you keep must be able to say what it brings.',
          'Every optimisation also has a price: a cache can be stale, a batch delays, denormalised data must be maintained. The cheapest optimisation is not doing something at all: fewer columns, fewer calls, no export that nobody reads. After that comes doing it later (asynchronously), then doing it together (batch), and only then doing it faster.'],
      table: [['Order', 'Example'], ['1 do not do it', 'delete the unused field, the double call'], ['2 do it once', 'cache'], ['3 do it together', 'batch, join'], ['4 do it later', 'queue, after the reply'], ['5 do it faster', 'index, algorithm, more machines']],
      c: ['tip', 'Not doing it beats doing it faster.'], on: ['chg', 'chk'], f: [['chk', 'goal', 'good', 'reached?']], note: 'hypothesis · one change · before / after · keep or undo', m: ['did it help?', 'compare', 'three changes at once'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The method is always the same: goal, measure, bottleneck, one change, compare. Four formulas fit on a card, and with them you can check most of the claims in a meeting in ten seconds.',
          'In interviews “the application is slow, what do you do?” is among the most frequent questions. Do not begin with a solution but with questions: which path, since when, for whom, what changed? Then RED, trace, USE, and the fork between calculating and waiting. The next lesson then goes through the individual screws.'],
      table: [['Formula', 'Says'], ['work / (1 − utilisation)', 'latency under load'], ['rate × latency', 'how much is in progress'], ['pool / holding time', 'maximum throughput'], ['1 / (1 − p + p/f)', 'what an improvement brings'], ['1 − 0.99ⁿ', 'who meets the tail']],
      c: ['key', 'Goal, measure, bottleneck, one change, compare.'], on: ['goal', 'meas', 'find', 'chg', 'chk'], note: 'RED → trace → USE → calculating or waiting?', m: ['what remains?', '5 steps, 5 formulas', 'solution first'] },
  ],
  code: { title: 'JAVA', name: 'QueueCurve.java', noviz: true, src: `import java.util.*;

public class QueueCurve {
    record Stats(double mean, double p50, double p99, double max) { }

    // One server, one queue. Requests arrive at random; each needs 10 ms on average.
    static Stats simulate(double utilisation, int servers, long seed) {
        Random random = new Random(seed);
        double service = 10, gap = service / servers / utilisation, now = 0;
        PriorityQueue<Double> free = new PriorityQueue<>(Collections.nCopies(servers, 0.0));
        int n = 200_000;
        double[] latency = new double[n];
        for (int i = 0; i < n; i++) {
            now += -Math.log(1 - random.nextDouble()) * gap;
            double start = Math.max(now, free.poll());
            double end = start - Math.log(1 - random.nextDouble()) * service;
            free.add(end);
            latency[i] = end - now;
        }
        Arrays.sort(latency);
        return new Stats(Arrays.stream(latency).average().orElse(0), latency[n / 2], latency[(int) (n * 0.99)], latency[n - 1]);
    }

    public static void main(String[] args) {
        System.out.println("load    theory  mean   p50   p99     (10 ms of work each, in ms)");
        for (double u : new double[]{0.5, 0.7, 0.8, 0.9, 0.95}) {
            Stats s = simulate(u, 1, 42);
            System.out.printf(Locale.US, "%3.0f %%  %6.0f %5.0f %5.0f %5.0f%n", u * 100, 10 / (1 - u), s.mean(), s.p50(), s.p99());
        }
        Stats one = simulate(0.8, 1, 42), eight = simulate(0.8, 8, 42);
        System.out.printf(Locale.US, "80 %% load: p99 with 1 server %.0f ms, with 8 servers and one queue %.0f ms%n", one.p99(), eight.p99());

        // Little's law: concurrency = throughput * latency
        System.out.println("200 requests/s at 0.25 s -> " + 200 * 0.25 + " in progress");
        System.out.println("pool of 10, 20 ms per query -> at most " + (int) (10 / 0.020) + " queries/s");

        // Tail latency at scale: a page asks n services and waits for the slowest.
        for (int n : new int[]{1, 10, 100})
            System.out.printf(Locale.US, "%3d calls: %.0f %% of the pages see a p99 response%n", n, 100 * (1 - Math.pow(0.99, n)));

        // Amdahl: what an improvement is worth at most
        for (double share : new double[]{0.05, 0.6})
            System.out.printf(Locale.US, "part with %.0f %% of the time made 10x faster -> total %.2fx%n", share * 100, 1 / (1 - share + share / 10));
    }
}`, out: `load    theory  mean   p50   p99     (10 ms of work each, in ms)
 50 %      20    20    14    94
 70 %      33    34    23   152
 80 %      50    50    35   227
 90 %     100   104    71   452
 95 %     200   198   140   906
80 % load: p99 with 1 server 227 ms, with 8 servers and one queue 51 ms
200 requests/s at 0.25 s -> 50.0 in progress
pool of 10, 20 ms per query -> at most 500 queries/s
  1 calls: 1 % of the pages see a p99 response
 10 calls: 10 % of the pages see a p99 response
100 calls: 63 % of the pages see a p99 response
part with 5 % of the time made 10x faster -> total 1.05x
part with 60 % of the time made 10x faster -> total 2.17x`, note: 'A queue simulated with a fixed random seed: latency explodes with utilisation, one queue for eight servers, Little’s law, tails with many calls, and Amdahl.' },
  codes: [
    { title: 'JAVA', name: 'UseCheck.java', src: `import java.util.*;

public class UseCheck {
    // USE: for every resource ask for utilisation, saturation (who is waiting?) and errors.
    record Resource(String name, double used, double capacity, int waiting, int errors) {
        double utilisation() { return used / capacity; }
        String verdict() {
            if (errors > 0) return "ERRORS " + errors;
            if (waiting > 0) return "SATURATED, " + waiting + " waiting";
            return utilisation() > 0.8 ? "nearly full" : "ok";
        }
    }

    // Where does the time of a request go? The largest part first.
    static void breakdown(Map<String, Integer> ms) {
        int total = ms.values().stream().mapToInt(i -> i).sum();
        ms.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .forEach(e -> System.out.printf("  %-22s %4d ms %3d %%%n", e.getKey(), e.getValue(), 100 * e.getValue() / total));
    }

    public static void main(String[] args) {
        System.out.println("symptom: p99 of POST /orders 1,900 ms, CPU only 35 %");
        List<Resource> all = List.of(
                new Resource("CPU (cores)", 1.4, 4, 0, 0),
                new Resource("heap after GC (MB)", 610, 1024, 0, 0),
                new Resource("Tomcat threads", 74, 200, 0, 0),
                new Resource("Hikari connections", 10, 10, 61, 0),
                new Resource("payment client pool", 6, 50, 0, 0),
                new Resource("database CPU (cores)", 1.1, 8, 0, 0));
        for (Resource r : all)
            System.out.printf("  %-22s %3.0f %%  %s%n", r.name(), 100 * r.utilisation(), r.verdict());

        System.out.println("the pool is full, but the database is bored: who holds the connections?");
        Map<String, Integer> held = new LinkedHashMap<>();
        held.put("SQL", 25); held.put("call to payment", 160); held.put("mapping", 5);
        breakdown(held);

        double before = 10 / 0.190, after = 10 / 0.030;
        System.out.printf("max. orders/s: %.0f with the call inside the transaction, %.0f with it outside%n", before, after);
    }
}`, out: `symptom: p99 of POST /orders 1,900 ms, CPU only 35 %
  CPU (cores)             35 %  ok
  heap after GC (MB)      60 %  ok
  Tomcat threads          37 %  ok
  Hikari connections     100 %  SATURATED, 61 waiting
  payment client pool     12 %  ok
  database CPU (cores)    14 %  ok
the pool is full, but the database is bored: who holds the connections?
  call to payment         160 ms  84 %
  SQL                      25 ms  13 %
  mapping                   5 ms   2 %
max. orders/s: 53 with the call inside the transaction, 333 with it outside`, note: 'The USE method as a list, and the case of the lesson: a full pool in front of a bored database, and who is really holding the connections.' },
  ],
  quiz: [
    ['A request needs 10 ms of work. Expected latency at 90 % utilisation (simple model)?', ['11 ms', '19 ms', '100 ms', '900 ms'], 2, '10 / (1 − 0.9).'],
    ['CPU 20 %, p99 3 s. Which tool first?', ['CPU flame graph', 'Trace or thread dumps', 'Bigger machine', 'GC tuning'], 1, 'The threads are waiting; find out for what.'],
    ['A pool of 10, each connection held for 50 ms. Maximum?', ['50/s', '200/s', '500/s', '20/s'], 1, '10 / 0.05 = 200 per second.'],
  ],
  cheat: ['Goal = percentile + load + data.', 'Latency ≈ work / (1 − utilisation): plan with 60 %.', 'Little: in progress = rate × time; max = pool / holding time.', 'RED for the service, trace for the section, USE for every resource.', 'CPU high → profile; CPU low → thread dump, trace.', 'Amdahl: calculate the upper limit first.', 'n calls: 1 − 0.99ⁿ of the pages see a p99.', 'One change at a time; undo what does not help.'],
}),

'tuning-the-stack': lesson({
  min: 26,
  learn: ['Tune from the database upwards, in the right order', 'Read a plan and choose an index', 'Size connection pools with a calculation instead of a feeling', 'Configure HTTP client pools and a consistent chain of timeouts', 'Use batches, caches and compression where they pay off', 'Know which JVM settings are worth touching'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['cli', 'Browser', 'user', 'compression, CDN'], ['web', 'Tomcat', 'server', 'threads'], ['app', 'Your code', 'code', 'queries, cache, batch'], ['pool', 'Hikari', 'layers', 'connections'], ['db', 'Database', 'db', 'plan, index']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'TIME', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A hundred screws. Which one first?',
      p: ['Between browser and disk there are hundreds of settings: `maximum-pool-size`, `fetch_size`, `threads.max`, `work_mem`, `-Xmx`. Blogs recommend values for each of them. But the effects differ by **orders of magnitude**: a missing index costs a factor of a thousand, an N+1 a hundred, a badly chosen pool two to five, and most JVM flags a few per cent.',
          'So we go through the stack in the order in which it usually pays off: first the **number** of queries, then the plan of each, then pools and timeouts, then caches, and at the very end JVM settings. The condition for everything is the method of the last lesson: you know from a measurement that this part is the bottleneck.'],
      table: [['Screw', 'Typical gain'], ['index, better query', '10 – 1,000 ×'], ['N+1 → join, batch', '10 – 100 ×'], ['cache', '2 – 50 ×'], ['pool sizes, parallel calls', '1.5 – 5 ×'], ['JVM flags', '1.0 – 1.2 ×']],
      c: ['key', 'Queries first, flags last.'], on: ['db', 'app'], note: 'fewer queries → better plans → pools → cache → JVM', m: ['which screw?', 'the one with the largest factor', 'flags from a blog'] },
    { tag: 'CONCEPT', n: 'Round trips', h: 'The number of round trips beats everything',
      p: ['Each query costs a trip over the network, even if the database answers in 0.1 ms: within a zone around half a millisecond to a millisecond. 101 queries for 100 orders are then 100 ms of nothing but travelling. As one join it is one trip. The code tab counts them: `101 round trips` against `1`.',
          'That is why the first number I look at is **statements per request**. A page should need fewer than ten. With Hibernate: `JOIN FETCH`, an entity graph, `default_batch_fetch_size`, or a DTO projection that only loads the needed columns. The same applies to remote services: 20 calls to `/customers/{id}` become one to `/customers?ids=…`. No setting makes 100 trips as fast as one.'],
      c: ['key', 'Count the statements per request before you look at a single plan.'], on: ['app', 'db'], bad: ['pool'], o: { mem: { l: '100 ORDERS', c: ['N+1: 101 trips', 'join: 1 trip'], hl: [1] } }, note: 'spring.jpa.properties.hibernate.default_batch_fetch_size=100', m: ['why so slow?', 'count the trips', 'faster database'], hub: [['rest', 'n-plus-one']] },
    { tag: 'CONCEPT', n: 'Plan', h: 'Read the plan, then set the index',
      p: ['The database tells you what it does: `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL, simply `EXPLAIN` in H2. In the code tab the plan of the same query changes from `tableScan` to `ORDERS_CUSTOMER: CUSTOMER_ID = 7 AND STATUS = ’NEW’`. A scan over 5 million rows for ten hits is the classic. The slow query log or `pg_stat_statements` tells you which query is worth it: the one with the largest **total time**, not the slowest single one.',
          'For a combined index: columns compared with `=` first, then the one for range or sorting. If the index contains all needed columns, the table is not even touched. The limits: a function on the column (`lower(email)`), a leading `%` in LIKE and a different type prevent its use. And each index makes writing slower, so delete those that are never read.'],
      c: ['tip', 'Order by total time: 2 ms × 1 million calls beats 3 s × 10 calls.'], on: ['db'], o: { mem: { l: 'PLAN', c: ['ORDERS.tableScan', '→ ORDERS_CUSTOMER (customer_id, status)'], hl: [1] } }, note: 'CREATE INDEX CONCURRENTLY orders_customer ON orders (customer_id, status);', m: ['which index?', 'equality, then range', 'index per column'], hub: [['sql', 'explain-plans'], ['sql', 'composite-covering']] },
    { tag: 'SOLUTION', n: 'Batching', h: 'Write together what belongs together',
      p: ['300 inserts one by one are 300 trips, in batches of 100 only three. For JDBC this is `addBatch`; for Hibernate you need `hibernate.jdbc.batch_size=50`, in addition `order_inserts=true`, and an id from a **sequence**. With `IDENTITY` Hibernate has to ask for the id after each insert, and the setting has silently no effect. With PostgreSQL also `reWriteBatchedInserts=true` in the URL.',
          'The same idea applies everywhere: Kafka producers collect with `linger.ms`, Redis has pipelining, log and trace exporters send in packets. The price is always the same: a little delay, and in case of an error several items are affected together. A size between 50 and 1,000 is nearly always right; beyond that, only the memory grows.'],
      c: ['warn', '`GenerationType.IDENTITY` switches off JDBC batching in Hibernate without a message.'], on: ['app', 'db'], o: { mem: { l: '300 INSERTS', c: ['single: 300 trips', 'batch 100: 3 trips'], hl: [1] } }, note: 'hibernate.jdbc.batch_size=50 · order_inserts=true · @SequenceGenerator(allocationSize = 50)', m: ['many inserts?', 'batch + sequence', 'IDENTITY'] },
    { tag: 'THEORY', n: 'Pool size', h: 'Connection pool: smaller than you think',
      p: ['A database with 8 cores can calculate for 8 connections at a time; some more are useful, because queries also wait for the disk. The model in the second code tab shows it: from 4 to 16 connections throughput rises from 400 to 1,600 per second. At 32 it is about 2,000, and at 200 it **falls** to 1,707, because the queries get in each other’s way. Each query then takes 117 ms instead of 10.',
          'The rule of thumb is **cores × 2 + disks**, here 17, as a sum over all instances! 12 pods with 20 connections each are 240, and the database permits 200: the last pods cannot start. So Hikari’s default of 10 per pod is mostly enough. If threads wait even so, first shorten the time for which each connection is held. With many pods, a **PgBouncer** in between bundles them.'],
      table: [['Pool', 'Query', 'Throughput'], ['4', '10 ms', '400/s'], ['16', '10 ms', '1,600/s'], ['32', '16 ms', '2,005/s'], ['200', '117 ms', '1,707/s']],
      c: ['key', 'Calculate the sum over all pods, and start with 10 each.'], on: ['pool', 'db'], bad: ['db'], o: { mem: { l: '12 PODS', c: ['× 20 = 240', 'max_connections 200'], hl: [0] } }, note: 'Σ pods × maximum-pool-size < max_connections − reserve', m: ['how many?', 'cores × 2 + disks', '200, to be safe'] },
    { tag: 'CONCEPT', n: 'HTTP pools', h: 'HTTP clients have pools too',
      p: ['Opening a TLS connection costs two to three trips before the first byte is on its way. So clients keep connections open and reuse them, in a pool with a limit. Apache HttpClient permits **5 per target** by default, which is far too little for a service that is called 200 times a second. The JDK `HttpClient` has no such limit in HTTP/1.1, and multiplexes with HTTP/2.',
          'Calculate with Little: 200 calls per second at 100 ms are 20 connections at the same time, and with a reserve 40. Create **one** client per target and reuse it; a new client per request throws the pool away each time. Set the idle time shorter than that of the other side (load balancers often close after 60 s), otherwise you occasionally get a “connection reset” on the first attempt.'],
      c: ['warn', 'Apache HttpClient: 5 connections per route by default. The sixth request waits silently.'], on: ['app'], bad: ['web'], note: 'PoolingHttpClientConnectionManagerBuilder.create().setMaxConnPerRoute(40).setMaxConnTotal(100)', m: ['why waiting?', 'rate × latency', 'default 5'] },
    { tag: 'CONCEPT', n: 'Timeouts', h: 'A chain of timeouts, from the outside to the inside',
      p: ['Without a timeout one slow partner is enough to occupy all threads. Many defaults are infinite, among them the read timeout of several clients. There are three kinds: **connection** (short, 500 ms to 1 s), **waiting for the pool** (short), and **response** (by the partner’s p99, with a reserve). In addition the database needs its own: `statement_timeout`.',
          'They must fit together: each inner one has to be shorter than the outer one, including repetitions. If the gateway gives up after 5 s, two attempts of 2.2 s fit, but three of 2 s do not; then the server works on for a customer who has long gone. The second code tab checks such a chain. Hikari’s `connection-timeout` is 30 s by default: far too long for a web request, set 1 to 2 s.'],
      table: [['Layer', 'Example'], ['gateway', '5,000 ms'], ['payment, 2 attempts', '4,400 ms'], ['connection from the pool', '1,000 ms'], ['SQL', '800 ms']],
      c: ['key', 'Inside shorter than outside, repetitions included.'], on: ['web', 'app', 'pool', 'db'], note: 'spring.datasource.hikari.connection-timeout=1000', m: ['how long to wait?', 'shorter towards the inside', '30 s default'], hub: [['rest', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Threads', h: 'Tomcat threads and virtual threads',
      p: ['Tomcat has 200 threads by default. By Little’s law they manage 200 / 0.1 s = 2,000 requests per second. Raising the number does not help if all are waiting for ten connections; it only makes the queue longer. More important is `accept-count` and a limit at which you refuse, instead of letting everybody wait 30 seconds.',
          '**Virtual threads** (`spring.threads.virtual.enabled=true`, from Java 21) remove the thread limit: thousands may wait for remote services at the same time. They make nothing **faster**, and they shift the bottleneck: now 5,000 requests stand in front of the ten connections. So limits have to be set where the scarce resource is, for example by a semaphore. For pure calculation they are useless; there the number of cores counts.'],
      c: ['warn', 'Virtual threads remove the thread limit, not the limit of the database.'], on: ['web'], bad: ['pool'], o: { mem: { l: 'VIRTUAL', c: ['5,000 requests', '10 connections', '4,990 waiting'], hl: [2] } }, note: 'server.tomcat.threads.max=200   |   spring.threads.virtual.enabled=true', m: ['more threads?', 'only if they wait elsewhere', 'queue moves on'] },
    { tag: 'SOLUTION', n: 'Cache', h: 'Cache: the hit rate decides, and staleness is the price',
      p: ['In the code tab 400 lookups become 50 queries: hit rate 87.5 %. What does a cache bring? The mean is **hit rate × fast + miss rate × slow**. At 50 % you save only half, at 99 % a hundredfold. So cache what is read often and changed rarely: product data, prices with a short lifetime, permissions. Not what is different for each request.',
          'Always with a **maximum size** and an **expiry**; a `ConcurrentHashMap` as a cache is a memory leak. If a popular entry expires, 500 threads load it at the same time (*stampede*); Caffeine’s `get(key, loader)` lets only one load, and `refreshAfterWrite` renews in the background. Local caches differ from pod to pod; if this matters, use Redis or a very short lifetime. And first repair the query: a cache over a missing index hides it until the first restart.'],
      c: ['key', 'Size, expiry, hit rate as a metric. Otherwise no cache.'], on: ['app'], o: { mem: { l: '400 LOOKUPS', c: ['350 hits', '50 misses', '87.5 %'], hl: [2] } }, note: 'Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(10, MINUTES).recordStats()', m: ['worth it?', 'hit rate', 'cache over a bad query'], hub: [['sys', 'cache-patterns']] },
    { tag: 'CONCEPT', n: 'Bytes', h: 'Fewer bytes: compression, fields, pages',
      p: ['JSON shrinks to a fifth or a tenth with gzip. On a mobile network that is the difference between one second and 200 ms. In Boot: `server.compression.enabled=true`, by default from 2 KB on; often the proxy or the CDN does it better, but only one of them should. For images and ZIP it is pointless, and between services in the same data centre the CPU time usually costs more than it brings.',
          'Better than compressing is not sending: pages instead of 10,000 rows, only the necessary fields, `ETag` with 304 for what has not changed, and a CDN for static files. With JDBC, too, there are bytes: `SELECT *` with a 2 MB text column loads it every time, and a **fetch size** that is too small (Oracle: 10) makes many trips out of one result.'],
      c: ['tip', 'Compress towards the browser, not between neighbouring services.'], on: ['cli', 'web'], note: 'server.compression.enabled=true   ·   Cache-Control: max-age=31536000, immutable', m: ['how to save bytes?', 'do not send, then compress', 'SELECT *'], hub: [['rest', 'compression-payloads'], ['rest', 'http-caching']] },
    { tag: 'CONCEPT', n: 'JVM', h: 'The JVM: few flags, set deliberately',
      p: ['Three decisions are enough for nearly every service. **Heap**: `-XX:MaxRAMPercentage=70` in a container, since the default of 25 % wastes three quarters. **Collector**: G1 is the default, but with fewer than 2 CPUs or under about 1.8 GB the JVM silently takes the Serial GC; ZGC if pauses are the problem. **CPU**: with a limit of 1 the pools for GC and the ForkJoinPool are tiny.',
          'More often the lever is **allocation**: whoever produces 2 GB of garbage per second has a GC problem that no flag solves. JFR shows where the objects come from. Then there is the start: with an AOT cache (Java 24 and later) or CDS, applications start considerably faster, which helps with scaling. Copied lists of twenty flags from 2014 belong in the bin; half of them no longer exist.'],
      c: ['warn', 'Container default: 25 % of the memory as heap, and perhaps the Serial GC.'], on: ['app'], note: '-XX:MaxRAMPercentage=70 -XX:+UseZGC -XX:+HeapDumpOnOutOfMemoryError', m: ['which flags?', 'three', 'the list from 2014'] },
    { tag: 'CASE', n: 'Case', h: 'Case: from 2.4 s to 180 ms in five steps',
      p: ['The order list needs 2.4 s. **Measurement**: 214 statements, of them 200 for customers and items. With `JOIN FETCH` and batch fetching 6 statements remain: 900 ms. The plan of the largest query shows a scan with sorting; an index on `(customer_id, created_at)`: 380 ms. Two remote calls one after another, 90 ms each, are now made in parallel: 290 ms.',
          'Then country names from the cache and gzip for 400 KB of JSON: 180 ms. What did **not** help was also noted: a pool of 50 instead of 10 (no difference, taken back), and ZGC (pauses had not been the problem). The first two steps, both in the queries, brought 91 % of the whole gain. The order was no coincidence.'],
      table: [['Step', 'After it'], ['start', '2,400 ms'], ['214 → 6 statements', '900 ms'], ['index', '380 ms'], ['parallel calls', '290 ms'], ['cache, gzip', '180 ms'], ['pool 50, ZGC', '180 ms → undone']],
      c: ['key', 'Two repairs in SQL brought more than everything else together.'], on: ['db', 'app'], o: { mem: { l: 'ms', c: ['2,400', '900', '380', '290', '180'], hl: [2] } }, note: '(2400 − 380) / (2400 − 180) = 91 % after two steps', m: ['where was the time?', 'statements, plan', 'pool and GC'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Tuning is the removal of waste from the bottom to the top: unnecessary trips, unnecessary rows, unnecessary waiting, unnecessary bytes. Only what is left after that deserves bigger machines. Write down for each setting why it has this value; in a year nobody will know it otherwise.',
          'In interviews the pool question is popular: “200 threads, how many connections?” Whoever answers with ten to twenty, gives the reason with cores, and thinks of the sum over all pods has understood it. The next lesson shows how to find the limits under load.'],
      table: [['Layer', 'Rule'], ['queries', 'count the statements, no N+1'], ['index', 'by total time; equality, then range'], ['writing', 'batch + sequence'], ['pool', 'cores × 2 + disks over all pods'], ['HTTP client', 'one per target, connections = rate × latency'], ['timeouts', 'inside < outside'], ['cache', 'size, expiry, hit rate'], ['JVM', 'heap %, collector, allocation']],
      c: ['key', 'From the bottom to the top, one screw at a time.'], on: ['db', 'pool', 'app'], note: 'trips → rows → waiting → bytes → machines', m: ['what remains?', '8 rules', 'flags first'] },
  ],
  code: { title: 'JAVA', name: 'TuneShop.java', lib: 'JDBC (H2), Hikari, Caffeine', noviz: true, src: `import com.github.benmanes.caffeine.cache.*;
import com.zaxxer.hikari.*;
import java.sql.*;
import java.time.Duration;
import java.util.*;

public class TuneShop {
    static int roundTrips;
    static final int NETWORK_MS = 1;              // what each round trip would cost in a real network

    static ResultSet query(PreparedStatement ps) throws SQLException { roundTrips++; return ps.executeQuery(); }
    static void report(String what) { System.out.printf("  %-34s %4d round trips, about %d ms%n", what, roundTrips, roundTrips * NETWORK_MS); roundTrips = 0; }

    public static void main(String[] args) throws Exception {
        var config = new HikariConfig();
        config.setJdbcUrl("jdbc:h2:mem:tune");
        config.setMaximumPoolSize(4);
        config.setConnectionTimeout(250);
        try (var pool = new HikariDataSource(config); Connection c = pool.getConnection(); Statement s = c.createStatement()) {
            s.execute("create table customer(id int primary key, name varchar(40))");
            s.execute("create table orders(id int primary key, customer_id int, status varchar(10), total int)");
            c.setAutoCommit(false);

            System.out.println("1 batching");
            try (var ps = c.prepareStatement("insert into orders values(?, ?, ?, ?)")) {
                for (int i = 1; i <= 300; i++) { fill(ps, i); ps.executeUpdate(); roundTrips++; }
                report("300 single inserts");
                for (int i = 301; i <= 600; i++) { fill(ps, i); ps.addBatch(); if (i % 100 == 0) { ps.executeBatch(); roundTrips++; } }
                report("300 inserts in batches of 100");
            }
            for (int i = 1; i <= 50; i++) s.execute("insert into customer values(" + i + ", 'c" + i + "')");
            c.commit();

            System.out.println("2 N+1 against one join");
            List<Integer> customers = new ArrayList<>();
            try (var ps = c.prepareStatement("select customer_id from orders where id <= 100"); var rs = query(ps)) { while (rs.next()) customers.add(rs.getInt(1)); }
            for (int id : customers) try (var ps = c.prepareStatement("select name from customer where id = ?")) { ps.setInt(1, id); try (var rs = query(ps)) { rs.next(); } }
            report("one query per order");
            try (var ps = c.prepareStatement("select o.id, k.name from orders o join customer k on k.id = o.customer_id where o.id <= 100"); var rs = query(ps)) { while (rs.next()) rs.getString(2); }
            report("one join");

            System.out.println("3 the plan before and after an index");
            String sql = "select * from orders where customer_id = 7 and status = 'NEW'";
            System.out.println("  " + plan(s, sql));
            s.execute("create index orders_customer on orders(customer_id, status)");
            System.out.println("  " + plan(s, sql));

            System.out.println("4 cache");
            Cache<Integer, String> names = Caffeine.newBuilder().maximumSize(100).expireAfterWrite(Duration.ofMinutes(10)).recordStats().build();
            for (int round = 0; round < 4; round++) for (int id : customers) names.get(id, k -> load(c, k));
            report("400 lookups with a cache");
            System.out.println("  hit rate " + names.stats().hitRate());

            System.out.println("5 the pool is empty");
            List<Connection> held = new ArrayList<>();
            for (int i = 0; i < 3; i++) held.add(pool.getConnection());       // together with c: all four
            try (Connection fifth = pool.getConnection()) { System.out.println("  got one"); }
            catch (SQLTransientConnectionException e) { System.out.println("  " + e.getClass().getSimpleName() + " after connectionTimeout, active " + pool.getHikariPoolMXBean().getActiveConnections()); }
            for (Connection h : held) h.close();
        }
    }

    static void fill(PreparedStatement ps, int i) throws SQLException {
        ps.setInt(1, i); ps.setInt(2, i % 50 + 1); ps.setString(3, i % 3 == 0 ? "NEW" : "PAID"); ps.setInt(4, i);
    }
    static String load(Connection c, int id) {
        try (var ps = c.prepareStatement("select name from customer where id = ?")) { ps.setInt(1, id); try (var rs = query(ps)) { rs.next(); return rs.getString(1); } }
        catch (SQLException e) { throw new IllegalStateException(e); }
    }
    static String plan(Statement s, String sql) throws SQLException {
        try (var rs = s.executeQuery("explain " + sql)) {
            rs.next();
            String p = rs.getString(1);
            return p.substring(p.indexOf("/*") + 2, p.indexOf("*/")).trim().replaceAll("\\\\s+", " ");
        }
    }
}`, out: `1 batching
  300 single inserts                  300 round trips, about 300 ms
  300 inserts in batches of 100         3 round trips, about 3 ms
2 N+1 against one join
  one query per order                 101 round trips, about 101 ms
  one join                              1 round trips, about 1 ms
3 the plan before and after an index
  PUBLIC.ORDERS.tableScan
  PUBLIC.ORDERS_CUSTOMER: CUSTOMER_ID = 7 AND STATUS = 'NEW'
4 cache
  400 lookups with a cache             50 round trips, about 50 ms
  hit rate 0.875
5 the pool is empty
  SQLTransientConnectionException after connectionTimeout, active 4`, note: 'A real pool, database and cache: batches, N+1 against a join counted in round trips, the plan before and after an index, hit rate, and what happens when the pool is empty.' },
  codes: [
    { title: 'JAVA', name: 'PoolSize.java', noviz: true, src: `import java.util.*;

public class PoolSize {
    // A database with 8 cores. A query needs 5 ms of CPU and waits 5 ms for the disk.
    // More connections than the cores can serve only make every query slower (plus a little switching).
    static double queryMs(int active) {
        double cpu = 5, disk = 5, cores = 8;
        double busy = active * cpu / (cpu + disk);              // how many want the CPU at the same time
        double slowdown = Math.max(1, busy / cores);
        double switching = 1 + Math.max(0, active - 2 * cores) * 0.004;
        return (cpu * slowdown + disk) * switching;
    }

    // 200 request threads, each needs one query. Time = waiting for a connection + query.
    static String row(int pool, int threads) {
        double q = queryMs(Math.min(pool, threads));
        double perSecond = Math.min(pool, threads) * 1000 / q;
        double latency = threads * 1000 / perSecond;            // Little's law
        return String.format(Locale.US, "%4d  %6.1f ms  %6.0f/s  %6.0f ms", pool, q, perSecond, latency);
    }

    static int hikariFormula(int cores, int disks) { return cores * 2 + disks; }

    public static void main(String[] args) {
        System.out.println("200 threads, one database with 8 cores");
        System.out.println("pool  query      throughput  latency with waiting");
        for (int pool : new int[]{4, 8, 16, 32, 100, 200}) System.out.println(row(pool, 200));
        System.out.println("rule of thumb cores * 2 + disks = " + hikariFormula(8, 1));

        int pods = 12, perPod = 20, max = 200;
        System.out.println(pods + " pods * " + perPod + " = " + pods * perPod + " connections, the database allows " + max
                + (pods * perPod > max ? " -> the last pods do not start" : ""));

        // The chain of time limits: each inner one has to be shorter than the outer one.
        Map<String, Integer> limits = new LinkedHashMap<>();
        limits.put("gateway", 5000); limits.put("payment call incl. 2 attempts", 4400); limits.put("connection from the pool", 1000); limits.put("SQL statement", 800);
        int before = Integer.MAX_VALUE;
        for (var e : limits.entrySet()) {
            System.out.println("  " + e.getKey() + " " + e.getValue() + " ms " + (e.getValue() < before ? "ok" : "LONGER THAN THE CALLER WAITS"));
            before = e.getValue();
        }
    }
}`, out: `200 threads, one database with 8 cores
pool  query      throughput  latency with waiting
   4    10.0 ms     400/s     500 ms
   8    10.0 ms     800/s     250 ms
  16    10.0 ms    1600/s     125 ms
  32    16.0 ms    2005/s     100 ms
 100    48.4 ms    2065/s      97 ms
 200   117.2 ms    1707/s     117 ms
rule of thumb cores * 2 + disks = 17
12 pods * 20 = 240 connections, the database allows 200 -> the last pods do not start
  gateway 5000 ms ok
  payment call incl. 2 attempts 4400 ms ok
  connection from the pool 1000 ms ok
  SQL statement 800 ms ok`, note: 'A small model of a database with 8 cores: why a pool of 200 is slower than one of 32, the sum over all pods, and a check of the timeout chain.' },
    { title: 'YAML', name: 'application.yaml', src: `spring:
  datasource:
    url: jdbc:postgresql://db/shop?reWriteBatchedInserts=true
    hikari:
      maximum-pool-size: 10          # × pods < max_connections
      connection-timeout: 1000       # ms; default 30000
      leak-detection-threshold: 20000
  jpa:
    open-in-view: false              # do not hold a connection while rendering
    properties:
      hibernate:
        default_batch_fetch_size: 100
        jdbc.batch_size: 50
        order_inserts: true
        order_updates: true
server:
  compression:
    enabled: true
  tomcat:
    threads:
      max: 200
    accept-count: 100`, note: 'A sensible starting point for a web service with PostgreSQL. Measure before you change any of it further.' },
  ],
  quiz: [
    ['A database with 8 cores, 10 pods. A sensible pool size per pod?', ['200', '100', '2 to 10', '50'], 2, 'The sum over all pods counts; more connections do not make the cores faster.'],
    ['`batch_size=50` is set, but Hibernate still sends single inserts. Probable cause?', ['Pool too small', 'IDENTITY ids', 'Wrong dialect', 'No index'], 1, 'The id only comes after each insert; use a sequence.'],
    ['What do virtual threads improve?', ['Speed of calculations', 'The number of requests that may wait at the same time', 'The number of database connections', 'Query plans'], 1, 'The limit moves on to the next scarce resource.'],
  ],
  cheat: ['Order: trips, plan, batch, pools, timeouts, cache, bytes, JVM.', 'Fewer than ten statements per request.', 'Index: `=` columns first, then range / sorting.', 'Pool: cores × 2 + disks as the **sum** over all pods.', 'HTTP pool = rate × latency + reserve; Apache default 5.', 'Timeouts: inside shorter than outside, with retries.', 'Cache needs size, expiry, hit rate.', '`MaxRAMPercentage`, collector, less allocation. That is all.'],
}),

'load-testing-capacity': lesson({
  min: 23,
  learn: ['Turn business numbers into requests per second', 'Choose among load, stress, spike and soak test', 'Avoid coordinated omission with an open load model', 'Find the knee and the first bottleneck', 'Calculate the number of instances with headroom and zones', 'Explain why more machines can make a system slower'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['biz', 'Business', 'dollar', '1 M orders a day'], ['gen', 'Load generator', 'bolt', 'k6, Gatling'], ['app', 'Instances', 'server', '200/s each'], ['db', 'Database', 'db', 'shared by all'], ['ext', 'Partner', 'globe', 'limit 80/s']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CAPACITY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Will it survive Black Friday?',
      p: ['Marketing plans a campaign: a million orders in one day. Today it is 150,000. Will the system cope? “We can scale automatically” is not an answer, since the database does not scale along, and the payment partner has a limit in the contract. Nobody can **think** up the answer, but you can calculate it roughly and then check it by experiment.',
          'Two activities belong together: **capacity planning** calculates from business numbers how much is needed and where the first limit is. The **load test** measures what a part can really do. Tools and syntax for load tests were the subject of the lesson on performance tests; here it is about the numbers you put in and the conclusions you draw.'],
      c: ['key', 'Calculate first, then check by experiment.'], on: ['biz', 'gen'], note: 'orders per day → peak per second → instances → first limit', m: ['is it enough?', 'calculate + test', '“it scales by itself”'] },
    { tag: 'CONCEPT', n: 'Peak', h: 'From a day to the peak second',
      p: ['A million orders a day are 12 per second on average. That number is useless, because nobody orders at four in the morning. Typically 10 to 15 % of the day falls in the busiest hour, and within the hour there are bursts, for instance when a TV spot is running. With 12 % and factor 2 the code tab gives **67 orders per second**: more than five times the average.',
          'Then the relation between business and technology: how many requests does one order cause? Search, product pictures, basket, login: here 25, which makes 1,667 requests per second. You find this factor in the metrics of an ordinary day: requests divided by orders. It is also the best lever: whoever halves it saves half of the machines.'],
      c: ['key', 'Average × 5 is closer to the truth than the average.'], on: ['biz'], o: { mem: { l: '1 M ORDERS', c: ['average 12/s', 'peak 67/s', '× 25 = 1,667 requests/s'], hl: [2] } }, note: '1,000,000 × 0.12 / 3600 × 2 = 67/s', m: ['how much load?', 'peak × factor', 'average of the day'], hub: [['sys', 'napkin-math']] },
    { tag: 'CONCEPT', n: 'Four tests', h: 'Load, stress, spike, soak',
      p: ['Each test answers a different question. **Load test**: does the system reach its goal at the expected peak? **Stress test**: where is the limit, and how does it break? **Spike test**: what happens at ten times the load within a minute, before autoscaling has reacted? **Soak test**: does it hold for eight hours, or does the memory grow, does the connection pool leak, does the disk fill up?',
          'Most teams do only the first and are surprised by the other three. If you only have time for one more, take the stress test, for knowing **how** something breaks is more valuable than a green check: does it refuse politely with 503 and recover, or does it become slower and slower and need a restart?'],
      table: [['Test', 'Load', 'Finds'], ['load', 'expected peak, 30 min', 'goal missed'], ['stress', 'rising until it breaks', 'limit and manner of failure'], ['spike', '×10 in one minute', 'slow scaling, cold caches'], ['soak', 'normal, 8 h', 'leaks, full disks']],
      c: ['tip', 'A system that breaks politely is worth more than one that breaks later.'], on: ['gen'], note: 'load · stress · spike · soak', m: ['which test?', 'by the question', 'only the load test'], hub: [['rest', 'load-testing']] },
    { tag: 'PROBLEM', n: 'Omission', h: 'Coordinated omission: the test that is too polite',
      p: ['A virtual user sends, waits for the answer, sends again. If the system stands still for two seconds, this user waits too, and asks **once** instead of a hundred times. In the statistics there is one slow request among 400. The code tab shows the same system measured twice: closed gives a p99 of 10 ms, open one of **1,960** ms. Both are “correct”, but only the second is what customers experience.',
          'Real customers do not wait for each other. So the load must come at a fixed **rate**, whatever the system does: the open model. In k6 it is called `constant-arrival-rate`, in Gatling `constantUsersPerSec`, in wrk2 `-R`. A closed model is right where the number of users really is fixed, for example with 50 clerks at 50 screens or a pool of batch workers.'],
      table: [['Same system, 2 s pause', 'p90', 'p99'], ['closed (waits politely)', '10 ms', '10 ms'], ['open (fixed rate)', '1,510 ms', '1,960 ms']],
      c: ['warn', 'A test with a fixed number of users hides exactly the pauses you are looking for.'], bad: ['gen'], on: ['app'], o: { mem: { l: 'p99', c: ['closed: 10 ms', 'open: 1,960 ms'], hl: [1] } }, note: 'executor: "constant-arrival-rate", rate: 200, timeUnit: "1s"', m: ['users or rate?', 'rate', 'one slow of 400'] },
    { tag: 'THEORY', n: 'Knee', h: 'Reading the stress test: the knee',
      p: ['Increase the load step by step, hold each one for a few minutes, and note two numbers: what comes **out**, and the p99. The code tab does this with four workers of 20 ms each, so theoretically 200 per second. Up to 150 everything follows. At 190 the p99 already rises to 216 ms. At 210 only 199 come out, and the queue grows: from now on the p99 has no value any more, it only depends on how long the test runs.',
          'The point where throughput no longer follows is the **limit**. The point where latency leaves the goal is earlier, and that is the one that counts: the **usable capacity**. Here it is about 150 per second, not 200. Do not test with a load beyond the limit and then report the latency; “29 seconds at 300/s” only says that the test was overloaded.'],
      table: [['Offered', 'Done', 'p99'], ['100/s', '97/s', '34 ms'], ['150/s', '146/s', '61 ms'], ['190/s', '186/s', '216 ms'], ['210/s', '199/s', '1,909 ms, queue grows'], ['300/s', '199/s', '28,919 ms']],
      c: ['key', 'Usable capacity is where the goal is still met, not where it breaks.'], on: ['app'], bad: ['db'], o: { mem: { l: 'LIMIT 200/s', c: ['usable ~150', '210 → queue grows'], hl: [0] } }, note: 'offered > done → queue → latency without limit', m: ['how much can it do?', 'the knee', 'latency beyond the limit'] },
    { tag: 'CONCEPT', n: 'Realistic', h: 'What makes a load test worthless',
      p: ['**Data**: 1,000 rows instead of 50 million, and every query is fast. **Variety**: always the same product, so everything comes from the cache; use real distributions, in which a few articles are very popular. **Warming up**: the first minutes measure the JIT compiler and empty pools; leave them out. **Generator**: your laptop on Wi-Fi is itself the bottleneck; look at its CPU too.',
          '**Environment**: a quarter of the machines does not mean a quarter of the result. Best is the production environment at a quiet hour with marked test orders, or a copy with the same database size. **Partners**: do not flood the payment provider’s test system; simulate it with a realistic delay **and** realistic scatter. A mock that answers in 1 ms makes your pool look better than it is.'],
      table: [['Mistake', 'Consequence'], ['small table', 'missing index not noticed'], ['one product', 'cache hit rate 100 %'], ['no warm-up', 'JIT is measured'], ['weak generator', 'its own limit is measured'], ['mock with 1 ms', 'pools look large']],
      c: ['warn', 'Load tests on an empty database only test Tomcat.'], bad: ['gen', 'db'], note: 'product ids by popularity, 50 M rows, partner mock: p50 80 ms, p99 600 ms', m: ['believable?', 'data, variety, warm-up', 'laptop on Wi-Fi'] },
    { tag: 'SOLUTION', n: 'Instances', h: 'How many instances? Headroom and zones',
      p: ['An instance manages 200 requests per second within the goal. 1,667 / 200 = 9 instances. This is the answer that brings the site down. First, **headroom**: at full utilisation the latency explodes, so plan for 60 %: 14. Second, **failure**: if one of three zones fails, the other two have to carry everything. So 7 per zone, **21** in total. The code tab calculates both.',
          'Autoscaling does not replace this, it only saves money at night. A new pod needs time: noticing, scheduling, starting, warming up, quickly two minutes. For a TV spot this is too late; there you increase **beforehand** by hand. Scale by a number that rises early, such as requests per pod or queue length, and set a maximum that the database can stand.'],
      c: ['key', 'Peak / (per instance × 0.6), then for n − 1 zones.'], on: ['app'], o: { mem: { l: 'INSTANCES', c: ['naive 9', '60 % → 14', '3 zones → 21'], hl: [2] } }, note: '⌈1667 / (200 × 0.6)⌉ = 14 → 7 per zone × 3 = 21', m: ['how many?', 'headroom + zone', 'exactly enough'], hub: [['sys', 'autoscaling-multi-dc']] },
    { tag: 'CONCEPT', n: 'Bottleneck', h: 'The chain: which link tears first?',
      p: ['21 instances could do 4,200 requests per second. But they share things. The code tab puts all stations next to each other in the same unit: connections 5,250, database CPU 2,667, the partner’s limit of 80 payments per second, converted 2,000. The smallest number is the capacity of the **whole**, whatever the others can do.',
          'We need 1,667, so it fits, with 17 % reserve at the partner. That is the finding of the plan: not the pods are the risk but a line in a contract. So: ask for a higher limit, or put a queue in front of the payment, so that a peak is worked off a little later. After each repair the next link is the weakest; make a list with the first **three**, not only the first.'],
      table: [['Station', 'Requests/s'], ['app, 21 instances', '4,200'], ['connections, 210 at 40 ms', '5,250'], ['database CPU, 16 cores at 6 ms', '2,667'], ['payment partner, 80/s', '2,000 ← first limit']],
      c: ['key', 'Convert all stations to the same unit; the smallest one is your capacity.'], bad: ['ext'], on: ['app', 'db'], o: { mem: { l: 'NEEDED 1,667', c: ['app 4,200', 'db 2,667', 'partner 2,000'], hl: [2] } }, note: 'capacity = min(all stations)', m: ['what gives way first?', 'the smallest number', 'only the pods'] },
    { tag: 'THEORY', n: 'Scaling', h: 'Twice the machines, less throughput',
      p: ['Ideally ten times as many machines do ten times the work. In fact two things cost: **contention**, since everybody wants the same lock, row or primary database, and **coordination**, since everybody has to talk to everybody: cache invalidation, cluster membership, rebalancing. Gunther’s *universal scalability law* describes it with two parameters.',
          'With 3 % contention and 0.05 % coordination the code tab gives: 16 machines 10.2 times, 32 machines 13.2, 44 machines 13.6. And 100 machines only **11.2**. So from 44 on, each further one makes it slower. If you see this in the measurement, buying does not help, only sharing less: partitions, replicas for reading, local caches, asynchronous paths.'],
      table: [['Machines', 'Gain'], ['8', '6.5 ×'], ['16', '10.2 ×'], ['44', '13.6 × (maximum)'], ['100', '11.2 ×']],
      c: ['warn', 'Coordination can make more machines slower than fewer.'], on: ['app'], bad: ['db'], o: { mem: { l: 'GAIN', c: ['16 → 10.2×', '44 → 13.6×', '100 → 11.2×'], hl: [2] } }, note: 'C(n) = n / (1 + α(n−1) + βn(n−1))', m: ['simply more?', 'share less', '100 pods'] },
    { tag: 'CONCEPT', n: 'In the pipeline', h: 'Small and often instead of big and once',
      p: ['The big test before the campaign finds problems when it is too late for repairs. In addition, a **small** one belongs in the pipeline: five minutes with a fixed rate every night, compared with the last weeks. Limits as code: `p(99)<300`, `error rate<0.1%`. If it is red, the change of yesterday is to blame, and not one of 400 since spring.',
          'Shared build machines scatter a lot, so compare with a tolerance and look at the trend instead of at single values. The most honest load test, by the way, is production: a **canary** gets 5 % of the traffic, and its p99 is compared with the old version. And keep the result of each big test together with date, version and data size, for next year’s plan begins with this number.'],
      c: ['tip', 'A small test every night beats a big one before the campaign.'], on: ['gen'], note: 'thresholds: { http_req_duration: ["p(99)<300"], http_req_failed: ["rate<0.001"] }', m: ['how often?', 'every night, small', 'once a year'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'What reserve costs, and when queueing is cheaper',
      p: ['21 instances for a peak that lasts two hours a day stand idle for the rest. Three ways out. **Scale by the clock**: 6 at night, 21 from 17:00, since the daily curve is known. **Smooth the peak**: whatever the customer does not have to wait for (mail, invoice, statistics) goes into a queue and is worked off later; this part then only has to manage the average, not the peak. **Make each request cheaper**: doubling the performance per instance halves the bill.',
          'Not every part needs the same reserve. Checkout gets headroom and a second zone; the report for the marketing department may take ten minutes longer today. Write the assumption next to the number: “21 instances for 67 orders per second, valid until the end of 2027”. If the measured peak comes within 80 % of it, an alert reminds you, months before a user would notice.'],
      table: [['Way', 'Fits when'], ['reserve all the time', 'checkout, sudden peaks'], ['scale by the clock', 'known daily curve'], ['queue', 'nobody is waiting for the result'], ['cheaper requests', 'always, with a profile']],
      c: ['tip', 'Behind a queue you need capacity for the average, in front of it for the peak.'], on: ['app', 'biz'], note: 'peak 67/s, average 12/s: a queue needs about a fifth of the machines', m: ['pay for the peak?', 'only where someone waits', 'same reserve for all'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the test was green, Black Friday was not',
      p: ['A shop tests with 2,000 virtual users: p99 80 ms, everything fine. On the day itself checkout fails at a third of this load. The review finds three causes. The test had a **closed** model: when the system slowed down, the users also sent less. All of them bought the same article, so the stock query came from the cache; in reality thousands updated the **same row** of the advertised article.',
          'And the payment provider had been replaced by a mock with 5 ms, while in reality it took 900 ms that evening. The new test sends 70 orders per second at a fixed rate, 30 % of them for one article, with a mock scattering around 600 ms. It broke after two minutes, exactly like production. After the change (reserving stock through a queue, payment outside the transaction), it held 140 per second.'],
      c: ['key', 'A good load test first reproduces the failure you had.'], bad: ['gen', 'ext'], on: ['db'], o: { mem: { l: 'TEST vs REALITY', c: ['closed / open', 'mock 5 ms / 900 ms', 'cache / one hot row'], hl: [2] } }, note: 'rate 70/s · 30 % same sku · partner p50 600 ms', m: ['why green?', 'three simplifications', '2,000 users'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Capacity is a calculation with few lines: peak from the business numbers, performance per instance from a measurement, headroom, one zone less, and the smallest station in the chain. The load test supplies the numbers and shows how it breaks. Both together take a day and save the evening on which it matters.',
          'In interviews or system design you calculate exactly this at the whiteboard: “a million orders a day” → 12/s → 67/s → 1,700 requests → 21 pods → but the partner allows 80 payments per second. Whoever finds the limit outside their own system leaves an impression.'],
      table: [['Topic', 'Rule'], ['peak', 'average × 5, measured if possible'], ['model', 'fixed rate, open'], ['data', 'production size and distribution'], ['limit', 'where the goal is missed'], ['instances', '60 % and one zone less'], ['chain', 'smallest station counts'], ['scaling', 'contention + coordination'], ['pipeline', 'small, nightly, with thresholds']],
      c: ['key', 'Peak, headroom, zone, smallest station.'], on: ['biz', 'app', 'ext'], note: 'day → peak → requests → instances → first limit', m: ['what remains?', '8 rules', 'virtual users'] },
  ],
  code: { title: 'JAVA', name: 'LoadModels.java', noviz: true, src: `import java.util.*;

public class LoadModels {
    // The system under test: one worker, 10 ms per request; from second 2 to 4 it stands still (a long GC pause).
    static double serve(double arrival, double[] freeAt) {
        double start = Math.max(arrival, freeAt[0]);
        if (start >= 2000 && start < 4000) start = 4000;
        freeAt[0] = start + 10;
        return freeAt[0];
    }

    static String percentiles(List<Double> latencies) {
        double[] a = latencies.stream().mapToDouble(d -> d).sorted().toArray();
        return String.format(Locale.US, "n=%d p50=%.0f p90=%.0f p99=%.0f max=%.0f ms", a.length, at(a, .5), at(a, .9), at(a, .99), a[a.length - 1]);
    }
    static double at(double[] sorted, double q) { return sorted[(int) Math.ceil(q * sorted.length) - 1]; }

    // Closed model: one virtual user waits for the answer before sending again. During the pause it asks once.
    static List<Double> closed() {
        List<Double> out = new ArrayList<>();
        double[] free = {0};
        for (double now = 0; now < 10_000; ) {
            double end = serve(now, free);
            out.add(end - now);
            now = Math.max(end, now + 20);                    // wants to send every 20 ms, but waits politely
        }
        return out;
    }

    // Open model: a request every 20 ms, no matter what the system does. Real customers behave like this.
    static List<Double> open() {
        List<Double> out = new ArrayList<>();
        double[] free = {0};
        for (double now = 0; now < 10_000; now += 20) out.add(serve(now, free) - now);
        return out;
    }

    // Stress test: raise the load until throughput no longer follows. 4 workers, 20 ms each = 200/s.
    static void ramp() {
        System.out.println("offered   done     p99       waiting at the end");
        for (int rate : new int[]{50, 100, 150, 190, 210, 300}) {
            Random random = new Random(7);
            PriorityQueue<Double> free = new PriorityQueue<>(Collections.nCopies(4, 0.0));
            List<Double> latencies = new ArrayList<>();
            int done = 0, sent = 0;
            for (double now = 0; now < 60_000; now += -Math.log(1 - random.nextDouble()) * 1000 / rate) {
                double end = Math.max(now, free.poll()) + 20;
                free.add(end);
                latencies.add(end - now);
                sent++;
                if (end <= 60_000) done++;
            }
            double[] a = latencies.stream().mapToDouble(d -> d).sorted().toArray();
            System.out.printf(Locale.US, "%4d/s  %4d/s  %6.0f ms   %5d%n", rate, done / 60, at(a, .99), sent - done);
        }
    }

    public static void main(String[] args) {
        System.out.println("10 seconds, 2 of them standing still");
        System.out.println("closed: " + percentiles(closed()));
        System.out.println("open:   " + percentiles(open()));
        ramp();
    }
}`, out: `10 seconds, 2 of them standing still
closed: n=401 p50=10 p90=10 p99=10 max=2010 ms
open:   n=500 p50=10 p90=1510 p99=1960 max=2010 ms
offered   done     p99       waiting at the end
  50/s    48/s      23 ms       0
 100/s    97/s      34 ms       4
 150/s   146/s      61 ms       5
 190/s   186/s     216 ms       8
 210/s   199/s    1909 ms     385
 300/s   199/s   28919 ms    5845`, note: 'The same pause measured with a closed and an open model, and a stress test in steps: throughput stays at 199/s while the queue and the p99 grow without limit.' },
  codes: [
    { title: 'JAVA', name: 'CapacityPlan.java', src: `import java.util.*;

public class CapacityPlan {
    // From business numbers to requests per second.
    static double peakPerSecond(long perDay, double shareInPeakHour, double burst) { return perDay * shareInPeakHour / 3600 * burst; }

    // How many instances? Keep headroom, and survive the loss of one zone.
    static int instances(double peak, double perInstance, double maxUtilisation, int zones) {
        int needed = (int) Math.ceil(peak / (perInstance * maxUtilisation));
        int perZone = zones == 1 ? needed : (int) Math.ceil((double) needed / (zones - 1));
        return perZone * zones;
    }

    // Universal scalability law: contention (alpha) and coordination (beta) limit the gain.
    static double usl(int n, double alpha, double beta) { return n / (1 + alpha * (n - 1) + beta * n * (n - 1)); }

    public static void main(String[] args) {
        long orders = 1_000_000;
        double peak = peakPerSecond(orders, 0.12, 2);
        System.out.printf(Locale.US, "1 million orders a day: average %.0f/s, peak %.0f/s%n", orders / 86_400.0, peak);
        double requests = peak * 25;                            // each order comes with 25 page and API calls
        System.out.printf(Locale.US, "with 25 requests per order: %.0f requests/s%n", requests);

        System.out.println("instances at 200/s each, 60 % target, 3 zones: " + instances(requests, 200, 0.6, 3));
        System.out.println("the same without headroom and zones: " + instances(requests, 200, 1.0, 1));

        System.out.println("bottleneck per station, requests/s:");
        Map<String, Double> max = new LinkedHashMap<>();
        max.put("app 21 instances", 21 * 200.0);
        max.put("db connections 21*10 at 40 ms", 210 / 0.040);
        max.put("db CPU 16 cores at 6 ms", 16 / 0.006);
        max.put("payment partner limit", 80 * 25.0);
        max.forEach((k, v) -> System.out.printf(Locale.US, "  %-32s %6.0f%s%n", k, v, v < requests ? "  < needed" : ""));
        System.out.println("  first limit: " + Collections.min(max.entrySet(), Map.Entry.comparingByValue()).getKey());

        System.out.println("adding machines (alpha 0.03, beta 0.0005):");
        for (int n : new int[]{1, 8, 16, 32, 44, 64, 100}) System.out.printf(Locale.US, "  %3d -> %.1fx%n", n, usl(n, 0.03, 0.0005));
    }
}`, out: `1 million orders a day: average 12/s, peak 67/s
with 25 requests per order: 1667 requests/s
instances at 200/s each, 60 % target, 3 zones: 21
the same without headroom and zones: 9
bottleneck per station, requests/s:
  app 21 instances                   4200
  db connections 21*10 at 40 ms      5250
  db CPU 16 cores at 6 ms            2667
  payment partner limit              2000
  first limit: payment partner limit
adding machines (alpha 0.03, beta 0.0005):
    1 -> 1.0x
    8 -> 6.5x
   16 -> 10.2x
   32 -> 13.2x
   44 -> 13.6x
   64 -> 13.0x
  100 -> 11.2x`, note: 'From a million orders to 21 instances, the station with the smallest capacity, and the scalability law: beyond 44 machines it becomes slower.' },
    { title: 'JS', name: 'checkout.k6.js', src: `import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    peak: {
      executor: 'ramping-arrival-rate',        // open model: a rate, not a number of users
      startRate: 10, timeUnit: '1s',
      preAllocatedVUs: 200, maxVUs: 1000,
      stages: [
        { target: 70, duration: '3m' },        // warm up and rise
        { target: 70, duration: '20m' },       // expected peak
        { target: 140, duration: '10m' },      // twice that: how does it break?
      ],
    },
  },
  thresholds: { http_req_duration: ['p(99)<300'], http_req_failed: ['rate<0.001'] },
};

export default function () {
  const sku = Math.random() < 0.3 ? 'HOT-1' : 'SKU-' + Math.floor(Math.random() * 50000);
  const res = http.post('https://staging.example.com/orders', JSON.stringify({ sku, qty: 1 }),
    { headers: { 'Content-Type': 'application/json', 'X-Load-Test': 'true' } });
  check(res, { created: (r) => r.status === 201 });
}`, note: 'The corrected test from the case as a k6 script: fixed rate, one hot article, thresholds. Only run it against systems that belong to you.' },
  ],
  quiz: [
    ['Why does a closed load model show too good percentiles?', ['It is too fast', 'During a pause it sends hardly any requests', 'It uses HTTP/2', 'It needs less memory'], 1, 'So the slow phase has few measurements: coordinated omission.'],
    ['Peak 1,667/s, 200/s per instance, 60 % target, 3 zones and one may fail. How many?', ['9', '14', '15', '21'], 3, '14 in two zones → 7 per zone × 3.'],
    ['In the stress test 210/s are offered, 199/s are done. What does the p99 say?', ['The real latency', 'Nothing useful: the queue grows as long as the test runs', 'That the goal is reached', 'The network latency'], 1, 'Beyond the limit, latency depends on the duration of the test.'],
  ],
  cheat: ['Peak ≈ average × 5; × requests per order.', 'Load, stress, spike, soak: four questions.', 'Fixed **rate** (open), not fixed users.', 'Usable capacity = where the goal is still met.', 'Real data size, distribution, partner delay; leave out the warm-up.', 'Instances = peak / (one × 0.6), for n − 1 zones.', 'Capacity = smallest station in the same unit.', 'Contention and coordination limit scaling.'],
}),

'production-readiness': lesson({
  min: 25,
  learn: ['Design health checks that do not cause failures', 'Shut down without losing a request', 'Combine timeouts, retries, budgets and idempotency', 'Refuse work early instead of collapsing', 'Write runbooks and lead through an incident', 'Use a checklist before going live'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['lb', 'Load balancer', 'route', 'readiness'], ['pod', 'Your service', 'server', 'starts, works, stops'], ['dep', 'Dependency', 'db', 'will fail'], ['ops', 'On call', 'user', 'runbook'], ['rel', 'Release', 'flag', 'and back again']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'It works. Is it ready for production?',
      p: ['All tests are green, and the demonstration went well. On Tuesday the service goes live. What happens if the database is away for 30 seconds? If a pod is stopped in the middle of an order? If the client sends the payment twice? If a colleague who has never seen the service is woken at three in the morning? “It works” says nothing about any of these.',
          '**Production readiness** means that the service behaves well when something goes wrong, and that people can operate it. This lesson collects the building blocks: health checks, orderly stopping, protection against slow neighbours, the way back after a bad release, and the behaviour in an incident. Most of it is configuration and discipline, little is code.'],
      c: ['key', 'Ready means: we know what happens when things fail.'], on: ['pod'], bad: ['dep'], note: 'works ≠ ready', m: ['ready?', 'checked failure cases', 'green tests'] },
    { tag: 'CONCEPT', n: 'Health', h: 'Health checks: three questions, three answers',
      p: ['**Liveness**: is the process so broken that only a restart helps? **Readiness**: should it get traffic right now? **Startup**: has it finished starting? The most important rule: liveness never checks a dependency. If it asks the database and this is away for a minute, Kubernetes restarts **all** pods, and a small failure becomes a large one with cold caches and a storm of connections.',
          'Readiness needs thought too. If all pods report “not ready” because a shared database is away, the load balancer has no target left and users get a bare 503 from the proxy, instead of your friendly message or the part that would still work. So readiness only contains what concerns **this** instance alone. In Boot, `/actuator/health/liveness` and `/readiness` are separate for this very reason.'],
      table: [['Probe', 'Asks', 'If no'], ['startup', 'finished starting?', 'keep waiting'], ['readiness', 'traffic now?', 'no traffic, no restart'], ['liveness', 'hopelessly stuck?', 'restart']],
      c: ['warn', 'Liveness with a database check: one failure restarts everything.'], on: ['lb', 'pod'], bad: ['dep'], o: { mem: { l: 'DB AWAY 1 MIN', c: ['liveness → DB ✗: all restart', 'liveness UP: errors for 1 min'], hl: [0] } }, note: 'management.endpoint.health.probes.enabled=true', m: ['alive or ready?', 'separate probes', 'DB in liveness'] },
    { tag: 'CONCEPT', n: 'Stopping', h: 'Graceful shutdown: every deployment is a small failure',
      p: ['With ten deployments a day and 20 pods, 200 processes are stopped daily. If each one loses three requests, that is 600 errors a day that you made yourself. The right order, which the code tab plays through with a real server: readiness to 503, **wait** a few seconds, accept nothing new, finish what is running, close pools, exit.',
          'Why wait? Kubernetes sends SIGTERM and informs the load balancers **at the same time**; for some seconds traffic still arrives. So a `preStop` pause of 5 to 10 seconds is needed. In Boot, `server.shutdown=graceful` has been the default since 3.4, with `spring.lifecycle.timeout-per-shutdown-phase=30s`. The platform’s grace period must be longer than both together, otherwise SIGKILL comes in the middle of it. Consumers of queues also stop fetching first and then finish.'],
      c: ['key', 'preStop pause + graceful period < terminationGracePeriodSeconds.'], on: ['pod', 'lb'], f: [['lb', 'pod', 'good', 'last requests']], o: { mem: { l: 'SIGTERM', c: ['1 readiness 503', '2 wait 5–10 s', '3 drain', '4 close pools'], hl: [1] } }, note: 'preStop 10 s + 30 s < terminationGracePeriodSeconds: 45', m: ['lose a request?', 'wait, drain, close', 'exit at once'] },
    { tag: 'CONCEPT', n: 'Deadline', h: 'Timeouts everywhere, and a deadline for the whole',
      p: ['Every call that leaves the process needs a timeout: HTTP, database, Redis, Kafka, also DNS. One missing is enough for a slow partner to occupy all threads. But single timeouts add up: three calls with 800 ms each are 2.4 s, although the customer only waits for one second.',
          'A **deadline** is better: at the entrance you determine by when the answer has to be ready, and each step gets only what is **left**. In the second code tab, after stock and price only 400 ms remain for payment; it gives up in time instead of working on for somebody who has gone. gRPC passes the deadline on automatically; with HTTP you do it yourself with a header or in the request context.'],
      c: ['key', 'Pass on the remaining time, not a new timeout per layer.'], on: ['pod', 'dep'], o: { mem: { l: '1,000 MS', c: ['stock: 800 allowed', 'price: 700 left', 'payment: 400 left'], hl: [2] } }, note: 'limit = min(wanted, deadline − now)', m: ['how long at most?', 'deadline', 'timeouts that add up'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'PROBLEM', n: 'Retry storm', h: 'Retries: medicine in small doses, poison in large ones',
      p: ['Gateway, shop and payment each try three times. If the database is overloaded, **27** queries come out of one request, exactly when it can bear the least. This is how a hiccup of ten seconds becomes an hour of failure. So: repeat in **one** layer only, preferably the one directly above the failing call, at most two or three times, with exponentially growing pauses and **jitter**.',
          'On top of that a **retry budget**: repetitions may add at most 10 % to the normal load. In the second code tab 1,000 failed requests then cause 1,100 calls instead of 3,000. Only repeat what can be cured by waiting (timeouts, 503, 429 with `Retry-After`), never a 400. A circuit breaker is the next stage: after many errors it does not even try for a while.'],
      c: ['warn', 'Three layers with three attempts are 27 calls.'], bad: ['dep'], on: ['pod'], o: { mem: { l: '1,000 FAIL', c: ['3 attempts: 3,000 calls', 'budget 10 %: 1,100'], hl: [1] } }, note: 'pause = random(0, min(cap, base × 2ⁿ))', m: ['try again?', 'one layer + budget', '3 × 3 × 3'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'SOLUTION', n: 'Idempotent', h: 'Idempotency: the condition for every retry',
      p: ['A timeout does not mean “it did not happen”, but “I do not know”. If the payment went through and only the answer was lost, a retry charges twice. So the client sends an **idempotency key**, a UUID it keeps for all attempts. The server stores key and result in the same transaction as the booking; for a known key it returns the stored result.',
          'Three details decide: the key needs a **unique constraint**, because two attempts can arrive at the same time; a hash of the content shows whether somebody uses the same key for something else (then 422); and the entries need a lifetime, for example 24 hours. The same is true of message consumers and of scheduled jobs. The question for the review is always: what happens if this runs twice?'],
      c: ['key', 'Ask of every write operation: what if it runs twice?'], on: ['pod', 'dep'], o: { mem: { l: 'KEY-1', c: ['1st: paid #900', '2nd: paid #900 (stored)', 'executed 1×'], hl: [1] } }, note: 'Idempotency-Key: 6f1c…   →   INSERT … ON CONFLICT DO NOTHING', m: ['twice?', 'key + unique', 'only PUT is safe'], hub: [['rest', 'idempotency-keys']] },
    { tag: 'CONCEPT', n: 'Shedding', h: 'Refuse early, degrade politely',
      p: ['If more comes than fits, you can make everybody wait until all fail, or serve some quickly and send the others away at once. The second is **load shedding**: a limited number of requests in progress, the rest gets 503 with `Retry-After` immediately. In the code tab 20 are accepted and 80 refused. The 20 get their answer, and the system survives.',
          'Not all requests are equal: health checks and payments before search, search before recommendations. **Graceful degradation** means that a failing part costs only itself: no recommendations instead of no page, the price from the cache with a note, the order accepted and paid later. A **bulkhead** (a limit per dependency) prevents the slow recommendation service from taking all the threads.'],
      table: [['Failing', 'Instead of an error page'], ['recommendations', 'leave the block out'], ['stock service', '“delivery time will follow”'], ['payment', 'accept the order, pay later'], ['search', 'show categories']],
      c: ['key', 'Better 20 satisfied and 80 refused than 100 timeouts.'], on: ['lb', 'pod'], bad: ['dep'], o: { mem: { l: '100 AT ONCE', c: ['20 accepted', '80 × 503 at once'], hl: [0] } }, note: 'Semaphore.tryAcquire() → otherwise 503 + Retry-After', m: ['too much?', 'refuse at once', 'let all wait'], hub: [['sys', 'graceful-degradation']] },
    { tag: 'CONCEPT', n: 'Rollback', h: 'Most incidents begin with a change',
      p: ['Around 70 % of failures follow a deployment or a configuration change, according to Google’s experience. So the most important safety device is a **fast way back**. Release gradually: 5 % canary, compare error rate and p99, then the rest. Roll back automatically if the numbers are worse. And separate **deploying** from **switching on**: a feature flag turns the new path off in seconds, without a build.',
          'The way back only works if the database permits it. If the new version has deleted a column, the old one no longer starts. Hence **expand and contract**: first add, then use both, and remove only after weeks. Try the rollback once **before** you need it. In the code tab exactly this point is the blocker: “rollback tried out: no”.'],
      c: ['warn', 'A rollback nobody has ever tried is a hope.'], on: ['rel'], f: [['rel', 'pod', 'good', 'canary 5 %']], note: 'canary 5 % → compare → 100 %   ·   flag off = seconds, rollback = minutes, repair = hours', m: ['way back?', 'flag, then rollback', 'column dropped'], hub: [['sys', 'deployments']] },
    { tag: 'CONCEPT', n: 'Runbook', h: 'A runbook for the colleague who does not know the service',
      p: ['The alert rings, and the person on call has never seen the service. A **runbook** is one page: what does this alert mean for users? where are dashboard and logs? what are the three most frequent causes, and how do I recognise them? which steps can I take without asking (roll back, switch off a flag, restart, scale up)? whom do I wake if that does not help?',
          'Write commands ready for copying, not “check the database”. Link it from the alert. The best test: let somebody from another team work through it in a drill. Anything that is done from the runbook three times by hand should be automated, and an alert whose runbook only says “wait” should be deleted.'],
      table: [['Section', 'Example'], ['meaning', 'customers cannot pay'], ['look', 'dashboard link, saved log search'], ['causes', 'partner away · pool empty · last deployment'], ['actions', 'kubectl rollout undo deploy/shop'], ['escalation', 'team payment, then database']],
      c: ['tip', 'Test: can somebody from another team work with it?'], on: ['ops'], note: 'alert → runbook → action, without searching', m: ['what do I do?', 'one page with commands', '“check the DB”'] },
    { tag: 'CONCEPT', n: 'Incident', h: 'In an incident: first stop the bleeding, then understand',
      p: ['The most common mistake is wanting to find the cause while customers cannot buy. The order is: **notice, limit the damage, inform, then search**. Limiting means undoing the last change, switching off the flag, redirecting traffic, adding capacity. For that you do not need to know why it happens. Before restarting, quickly save the evidence: a thread dump, a heap dump, the logs.',
          'With more than two people you need **roles**: one leads and decides (and does not type), one works on the system, one informs customers and management. Everything goes in **one** channel with the time, for the later review. Every half hour a message to the outside, even if it only says “we are still working on it”. Silence costs more trust than the failure.'],
      table: [['Time', 'What'], ['0–5 min', 'confirm, name a leader, open a channel'], ['5–15 min', 'what changed? undo it'], ['every 30 min', 'status to the outside'], ['afterwards', 'evidence, cause, review']],
      c: ['key', 'Restore first, understand afterwards. Save the evidence before restarting.'], on: ['ops', 'rel'], bad: ['pod'], o: { mem: { l: '14:05 ALERT', c: ['14:08 leader', '14:12 rollback', '14:15 ok', 'next day: review'], hl: [1] } }, note: 'jcmd <pid> Thread.print > dump.txt   # then restart', m: ['cause or cure?', 'cure first', 'five people typing'] },
    { tag: 'CONCEPT', n: 'Review', h: 'The review without blame',
      p: ['“Ben deleted the table” is not a cause. Why **could** Ben delete it? Because the production console looks like the test one, and nobody needs a second pair of eyes. Whoever looks for the guilty gets silence next time. A **blameless postmortem** asks what made the mistake easy and the discovery late. It contains a timeline, effects in numbers, contributing causes, what went well, and measures.',
          'Measures need a name and a date, otherwise the document is a farewell letter. Three good ones are better than fifteen. Prefer those that make the mistake **impossible** (no write permission in production) over those that ask for attention (“everyone be careful”). And share it: other teams have the same gap.'],
      c: ['key', 'Not “who?”, but “why was it so easy?”'], on: ['ops'], note: 'timeline · impact · causes · what helped · 3 measures with name and date', m: ['who was it?', 'why was it possible?', '“be more careful”'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 40 minutes of failure out of 20 seconds',
      p: ['14:00: the database switches to its replica, 20 seconds of interruption, as planned. The liveness probe of the shop asks the database, so Kubernetes restarts all 30 pods. At start each opens 20 connections and loads the product cache at once: 600 connections and 30 full scans. The database, only just back, is overloaded; the probes fail again, and the pods restart. This goes round in circles for **40 minutes**.',
          'It ended when somebody switched the traffic off and started three pods at a time. The measures: database out of liveness; `startupProbe`; pool of 10 with `minimum-idle=2`; cache warmed with jitter; retries with a budget. Three weeks later the same failover was carried out on purpose, on a Tuesday at 10 in the morning with everybody at their desks: 20 seconds of errors, then calm. Only this test proved the repair.'],
      c: ['warn', 'The restart loop did the damage, not the 20 seconds of database failure.'], bad: ['pod', 'dep'], on: ['ops'], o: { mem: { l: 'CIRCLE', c: ['DB 20 s away', 'liveness ✗ → 30 restarts', '600 connections', 'DB overloaded'], hl: [1] } }, note: 'the system stayed down after the cause was gone: metastable failure', m: ['why 40 min?', 'feedback loop', 'DB in liveness'] },
    { tag: 'RECAP', n: 'Checklist', h: 'The checklist before going live',
      p: ['Go through this table with the team before the first release and once a year. Each line is a question that has cost somebody an evening. “No” is permitted, if somebody decides it consciously; “I do not know” is the answer that has to be cleared up.',
          'In interviews for experienced people the question is: “What do you check before a service goes live?” Do not simply list tools, but give failure cases: what if it is slow, what if it runs twice, what if it is stopped, what if the release is bad, who notices? That is how someone answers who has been called at night.'],
      table: [['Question', 'Evidence'], ['does it start and stop cleanly?', 'deployment under load without errors'], ['what if a neighbour is slow?', 'timeouts, bulkhead, tried out'], ['what if it runs twice?', 'idempotency key, unique constraint'], ['too much load?', 'limit + 503, load test'], ['bad release?', 'rollback tried, flag, expand/contract'], ['who notices?', 'SLO, alert, dashboard'], ['who acts?', 'runbook, on call, escalation'], ['data lost?', 'restore tried out, not only the backup']],
      c: ['key', '“I do not know” is the only forbidden answer.'], on: ['pod', 'ops', 'rel'], note: 'slow? twice? stopped? too much? bad release? who notices?', m: ['GO?', '8 questions', '“it works”'] },
  ],
  code: { title: 'JAVA', name: 'GracefulStop.java', local: 'opens a real HTTP server on localhost', src: `import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

public class GracefulStop {
    static final AtomicBoolean ready = new AtomicBoolean(true);
    static final CountDownLatch orderStarted = new CountDownLatch(1), finishOrder = new CountDownLatch(1);
    static final HttpClient http = HttpClient.newHttpClient();

    static HttpServer start() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        route(server, "/health/liveness", () -> new Object[]{200, "UP"});
        route(server, "/health/readiness", () -> ready.get() ? new Object[]{200, "UP"} : new Object[]{503, "OUT_OF_SERVICE"});
        route(server, "/orders", () -> { orderStarted.countDown(); finishOrder.await(); return new Object[]{201, "order 4711"}; });
        server.start();
        return server;
    }
    static void route(HttpServer server, String path, Callable<Object[]> work) {
        server.createContext(path, exchange -> {
            try (exchange) {
                Object[] r = work.call();
                byte[] body = r[1].toString().getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders((int) r[0], body.length);
                exchange.getResponseBody().write(body);
            } catch (Exception e) { throw new IllegalStateException(e); }
        });
    }
    static HttpRequest get(HttpServer s, String path) { return HttpRequest.newBuilder(URI.create("http://localhost:" + s.getAddress().getPort() + path)).build(); }
    static String ask(HttpServer s, String path) {
        try { var r = http.send(get(s, path), HttpResponse.BodyHandlers.ofString()); return r.statusCode() + " " + r.body(); }
        catch (Exception e) { return "connection refused"; }
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = start();
        System.out.println("running: readiness " + ask(server, "/health/readiness"));
        var order = http.sendAsync(get(server, "/orders"), HttpResponse.BodyHandlers.ofString());
        orderStarted.await();

        System.out.println("SIGTERM arrives, one order is in progress");
        ready.set(false);                                                        // 1. tell the platform: no more traffic
        System.out.println("  1 readiness " + ask(server, "/health/readiness") + ", liveness " + ask(server, "/health/liveness"));
        System.out.println("  2 wait some seconds until every load balancer knows it");
        var stopping = CompletableFuture.runAsync(() -> server.stop(10));        // 3. finish what is running, at most 10 s
        System.out.println("  3 server stops, order done: " + order.isDone());
        finishOrder.countDown();
        System.out.println("  4 the order still gets its answer: " + order.get().statusCode() + " " + order.get().body());
        stopping.get();
        System.out.println("  5 close pools and end; new request: " + ask(server, "/health/liveness"));
        http.close();
    }
}`, out: `running: readiness 200 UP
SIGTERM arrives, one order is in progress
  1 readiness 503 OUT_OF_SERVICE, liveness 200 UP
  2 wait some seconds until every load balancer knows it
  3 server stops, order done: false
  4 the order still gets its answer: 201 order 4711
  5 close pools and end; new request: connection refused`, note: 'A real HTTP server that is stopped in the middle of an order: readiness goes to 503, liveness stays UP, the running order still gets its answer, and only then does the server end.' },
  codes: [
    { title: 'JAVA', name: 'Defences.java', noviz: true, src: `import java.util.*;
import java.util.function.*;

public class Defences {
    // A deadline is passed on, instead of a new time limit in every layer.
    record Deadline(long at) {
        long left(long now) { return Math.max(0, at - now); }
        long limitFor(long now, long wanted) { return Math.min(wanted, left(now)); }
    }

    // Retry budget: retries may add at most 10 % to the normal load.
    static class RetryBudget {
        double tokens = 1; final double ratio;
        RetryBudget(double ratio) { this.ratio = ratio; }
        void request() { tokens = Math.min(10, tokens + ratio); }
        boolean mayRetry() { if (tokens < 1) return false; tokens--; return true; }
    }

    // The same key gives the same answer; the work is done once.
    static class Idempotent<R> {
        final Map<String, R> done = new HashMap<>(); int executed;
        R run(String key, Supplier<R> work) { return done.computeIfAbsent(key, k -> { executed++; return work.get(); }); }
    }

    // Load shedding: refuse early instead of being slow for everybody.
    static class Bulkhead {
        final int limit; int running, refused;
        Bulkhead(int limit) { this.limit = limit; }
        boolean enter() { if (running == limit) { refused++; return false; } running++; return true; }
        void leave() { running--; }
    }

    record Check(String name, boolean ok, boolean mustHave) { }

    public static void main(String[] args) {
        System.out.println("1 three layers with three attempts each: " + (int) Math.pow(3, 3) + " calls at the bottom");
        var budget = new RetryBudget(0.1);
        int calls = 0;
        for (int i = 0; i < 1000; i++) { budget.request(); calls++; if (budget.mayRetry()) calls++; }       // everything fails
        System.out.println("  with a retry budget: 1000 failing requests cause " + calls + " calls instead of 3000");

        System.out.println("2 deadline 1000 ms");
        var d = new Deadline(1000);
        long now = 0;
        for (String step : List.of("stock 300", "price 300", "payment 800")) {
            String[] s = step.split(" ");
            long limit = d.limitFor(now, 800), needs = Long.parseLong(s[1]);
            System.out.println("  " + s[0] + ": may take " + limit + " ms" + (needs > limit ? ", needs " + needs + " -> timeout, 504 in time" : ""));
            now += Math.min(limit, needs);
        }

        System.out.println("3 the client repeats after a timeout");
        var payments = new Idempotent<String>();
        String a = payments.run("key-1", () -> "paid #" + 900), b = payments.run("key-1", () -> "paid #" + 901);
        System.out.println("  " + a + ", " + b + ", executed " + payments.executed + " time(s)");

        System.out.println("4 100 requests at once, 20 places");
        var bulkhead = new Bulkhead(20);
        int ok = 0;
        for (int i = 0; i < 100; i++) if (bulkhead.enter()) ok++;
        System.out.println("  accepted " + ok + ", refused at once with 503: " + bulkhead.refused);

        System.out.println("5 may we go live?");
        List<Check> list = List.of(new Check("timeouts on every call", true, true), new Check("graceful shutdown", true, true),
                new Check("rollback tried out", false, true), new Check("dashboard and alert", true, true), new Check("load test", false, false));
        list.stream().filter(c -> !c.ok()).forEach(c -> System.out.println("  " + (c.mustHave() ? "BLOCKER " : "later   ") + c.name()));
        System.out.println("  " + (list.stream().allMatch(c -> c.ok() || !c.mustHave()) ? "GO" : "NO GO"));
    }
}`, out: `1 three layers with three attempts each: 27 calls at the bottom
  with a retry budget: 1000 failing requests cause 1100 calls instead of 3000
2 deadline 1000 ms
  stock: may take 800 ms
  price: may take 700 ms
  payment: may take 400 ms, needs 800 -> timeout, 504 in time
3 the client repeats after a timeout
  paid #900, paid #900, executed 1 time(s)
4 100 requests at once, 20 places
  accepted 20, refused at once with 503: 80
5 may we go live?
  BLOCKER rollback tried out
  later   load test
  NO GO`, note: 'Retry amplification and a retry budget, a deadline that is passed on, an idempotency key, load shedding, and a go-live checklist with blockers.' },
    { title: 'YAML', name: 'deployment.yaml', src: `spec:
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    spec:
      terminationGracePeriodSeconds: 45        # > preStop + shutdown phase
      containers:
        - name: shop
          lifecycle:
            preStop:
              sleep: { seconds: 10 }           # until all load balancers know
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            periodSeconds: 5
            failureThreshold: 30               # up to 150 s for the start
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }   # no database in here
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 5
          env:
            - name: SPRING_LIFECYCLE_TIMEOUT_PER_SHUTDOWN_PHASE
              value: 30s`, note: 'The settings from the lesson for Kubernetes: three probes, a pause before stopping, and a grace period that is longer than everything together.' },
  ],
  quiz: [
    ['What must not be in the liveness check?', ['The state of the process itself', 'The database', 'A deadlock check', 'Nothing is forbidden'], 1, 'Otherwise a database failure restarts all pods.'],
    ['Why wait some seconds after SIGTERM before refusing requests?', ['For the garbage collector', 'Load balancers learn about it with a delay', 'To write logs', 'Because of TLS'], 1, 'Until then they go on sending traffic.'],
    ['Checkout fails right after a deployment. What first?', ['Look for the cause in the code', 'Roll back', 'Write a postmortem', 'Restart the database'], 1, 'Restore first, understand afterwards.'],
  ],
  cheat: ['Liveness: only the process. Readiness: traffic now? Startup: be patient.', 'SIGTERM → 503 → wait → drain → close; grace period longer than all of it.', 'Timeout on every call, deadline for the whole.', 'Retry in one layer, with jitter and budget.', 'Idempotency key + unique constraint.', 'Limit in progress; refuse at once with 503.', 'Canary, flag, expand/contract, tried rollback.', 'Incident: restore, inform, evidence; review without blame.'],
}),
};
