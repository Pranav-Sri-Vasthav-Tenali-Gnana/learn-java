import { lesson } from '../mk.js';

export default {
'distributed-fundamentals': lesson({
  min: 28,
  learn: ['Explain what changes when a method call becomes a network call', 'Handle the third outcome: success, failure, unknown', 'State CAP and PACELC precisely, without the “pick two” myth', 'Compare consistency models by what a reader may see', 'Order events without trusting clocks: Lamport and vector clocks', 'Say what consensus gives you, what it costs and why three or five nodes'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['cli', 'Client', 'user', 'calls, waits, retries'], ['net', 'Network', 'globe', 'loses, delays, repeats'], ['a', 'Node A', 'server', 'leader'], ['b', 'Node B', 'server', 'follower'], ['c', 'Node C', 'server', 'follower'], ['clk', 'Clocks', 'clock', 'never equal']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What changes when the method lives on another machine?',
      p: ['`stock.reserve("lamp", 1)` inside one JVM has two outcomes: it returns, or it throws. Either way you know what happened. Move `stock` to another machine and put HTTP in between, and a third outcome appears: **no answer**. The request may have been lost, the service may have crashed before the work, after the work, or it may just be slow. From the outside all four look the same.',
          'Everything in this module follows from that. Timeouts, retries, idempotency keys, sagas, quorums and leader elections are all answers to one fact: a part of the system can fail while the rest goes on, and nobody can say for certain which part. This is called **partial failure**. The lesson collects the vocabulary that interviewers expect, and shows each idea in a small Java program.'],
      c: ['key', 'A remote call has three outcomes: success, failure and unknown.'], on: ['cli', 'a'], bad: ['net'],
      note: 'reserve() → OK | exception | … silence', m: ['did it happen?', 'timeout', 'treating silence as “no”'], hub: [['sys', 'partial-failure']] },
    { tag: 'THEORY', n: 'Eight fallacies', h: 'Eight things that programmers believe about networks',
      p: ['Around 1994 engineers at Sun, first of all Peter Deutsch, wrote down assumptions that everyone new to distributed systems makes: the network is reliable, latency is zero, bandwidth is infinite, the network is secure, topology does not change, there is one administrator, transport cost is zero, the network is homogeneous. All eight are wrong, and each of them has a typical bug in Java code.',
          'The second is the most expensive. A method call takes about a nanosecond, a round trip within a data centre about half a millisecond, one between continents 100 ms and more. A loop that calls a getter 200 times is invisible in one process; as a remote call it costs 100 ms in the data centre and 20 seconds across an ocean. That is the N+1 problem, with a network in the place of the database.'],
      table: [['Fallacy', 'Bug in Java code'], ['reliable', 'no timeout, no retry'], ['latency is zero', 'remote call in a loop'], ['bandwidth is infinite', 'whole entity graph as JSON'], ['secure', 'plain HTTP “inside the cluster”'], ['topology is fixed', 'IP address in `application.yml`, DNS cached for ever']],
      c: ['warn', 'Never hide a remote call behind something that looks like a getter.'], bad: ['net'], on: ['cli'],
      note: 'for (var id : ids) client.price(id);   // 200 × 0.5 ms', m: ['what is assumed?', '8 fallacies', 'remote call in a loop'] },
    { tag: 'PROBLEM', n: 'Lost answer', h: 'The timeout does not say whether the work was done',
      p: ['A payment service books 50 euros and sends its answer; the answer is lost. The client sees a `HttpTimeoutException` after two seconds. If it does nothing, the customer has paid without an order. If it simply repeats the call, the customer pays twice. Neither is right, and no longer timeout solves it, since the information is missing and not merely late.',
          'What solves it is an operation that may be **repeated without harm**: an idempotent one. The client makes up a key per business operation (a UUID), sends it with every attempt, and the server remembers which keys it has already processed together with the answer. So “at least once” delivery plus an idempotent receiver gives an effect that looks like “exactly once”. The first code tab counts the money in all three variants.'],
      c: ['key', 'Retry needs idempotency. One without the other loses or doubles data.'], on: ['cli'], bad: ['net'], o: { mem: { l: 'ACCOUNT', c: ['start 100', 'charge 50 → 50', 'answer lost', 'retry → 0 ✗', 'retry with key → 50 ✓'], hl: [3] } },
      note: 'POST /charges   Idempotency-Key: 7f3c…', m: ['repeat it?', 'idempotency key', 'blind retry'], f: [['cli', 'net', 'good', 'request'], ['net', 'cli', 'bad', 'lost']], hub: [['rest', 'idempotency-keys'], ['kafka', 'delivery-semantics']] },
    { tag: 'CONCEPT', n: 'Slow or dead', h: 'Nobody can tell a slow node from a dead one',
      p: ['A node that does not answer for three seconds may have crashed, or its JVM may be in a long garbage collection, or a switch may be dropping packets. A failure detector can only **suspect**: it counts missed heartbeats and decides at some point. A short limit finds real crashes quickly and declares living nodes dead; a long one is right more often, and too late.',
          'The dangerous case is the node that comes back. It was the leader, paused for 15 seconds, and meanwhile another has been elected. It wakes up in the middle of a method and writes, convinced of still being in charge. The remedy is a **fencing token**: every new leader or lock holder gets a higher number, sends it with each write, and the storage rejects anything below the highest number it has seen. A check in the client before writing does not help, since the pause can come right after the check.'],
      c: ['warn', 'A lock with an expiry needs a fencing token that the storage checks.'], bad: ['a'], on: ['b'], o: { mem: { l: 'WRITES', c: ['A: token 33', 'A pauses …', 'B: token 34 ✓', 'A: token 33 ✗ rejected'], hl: [3] } },
      note: 'if (token < highestSeen) throw new StaleTokenException();', m: ['dead or slow?', 'heartbeat + token', 'two leaders'], hub: [['sys', 'redundancy-failover']] },
    { tag: 'THEORY', n: 'CAP', h: 'CAP: during a partition, choose between consistent and available',
      p: ['Three letters with precise meanings. **C** is linearizability: every read sees the latest completed write, as if there were one copy. **A** means that every node that is up answers every request without an error. **P** means that the system keeps working when messages between nodes are lost. The theorem, proved in 2002 by Gilbert and Lynch, says that all three together are impossible.',
          '“Pick two of three” is misleading, because nobody can choose to have no partitions. The real question only comes up **when** the network is cut: does the cut-off side refuse requests (CP: etcd, ZooKeeper, a bank transfer), or does it answer with data that may be old (AP: a shopping basket, DNS, Cassandra with low levels)? While the network is fine, a system may be both. And the choice is made per operation, not per company.'],
      c: ['key', 'CAP is about the moment of the partition: refuse to answer, or answer with possibly stale data.'], bad: ['net'], on: ['a', 'b'], dim: ['c'],
      note: 'partition → CP: 503   |   AP: 200 with yesterday’s value', m: ['refuse or stale?', 'per operation', '“pick two”'], hub: [['sys', 'linearizability-cap']],
      table: [['Operation', 'During a partition'], ['transfer money, last seat', 'CP: rather an error'], ['basket, likes, catalogue', 'AP: rather old data']] },
    { tag: 'CONCEPT', n: 'PACELC', h: 'PACELC: and else, latency or consistency',
      p: ['Partitions are rare; CAP says nothing about the other 99.9 % of the time. Daniel Abadi’s extension does: **if P**artition, then **A** or **C**; **E**lse **L**atency or **C**onsistency. Even in a healthy network a write that waits for a copy on another continent takes 100 ms longer than one that does not. So whoever wants strong consistency pays for it with every request, not only during a failure.',
          'You meet the choice in Java as a parameter. In Kafka it is `acks=all` against `acks=1`, in Cassandra `LOCAL_ONE` against `QUORUM` per statement, in PostgreSQL `synchronous_commit`, in Spring a read-only transaction that is routed to a replica. Each of them is a small PACELC decision. In an interview, name it together with the operation: “the balance reads from the leader, the product list from a replica”.'],
      table: [['System', 'Partition', 'Else'], ['etcd, ZooKeeper (writes)', 'C', 'C'], ['Cassandra, default levels', 'A', 'L'], ['MongoDB, majority settings', 'C', 'C'], ['PostgreSQL with asynchronous replica reads', 'depends on failover', 'L']],
      c: ['tip', 'Consistency costs latency every day, availability only on the bad day.'], on: ['a', 'b', 'clk'],
      note: 'P ? (A | C) : (L | C)', m: ['and normally?', 'latency vs copies', 'only discussing failures'] },
    { tag: 'CONCEPT', n: 'Consistency models', h: 'What may a reader see?',
      p: ['A consistency model is a promise to the reader. **Linearizable**: as if there were one copy, the newest value always. **Causal**: whoever sees the answer has also seen the question. **Eventual**: if the writes stop, all copies become equal some day; until then anything goes, even going back in time when two reads hit different replicas.',
          'Between these lie the **session guarantees**, which solve most complaints of users. *Read your writes*: after saving my profile I see the new one. *Monotonic reads*: what I have seen once does not disappear on reload. They are cheap to build: read from the leader for some seconds after a write, or give the client a version number with the write and let a replica answer only if it is at least that far. Do not mix this up with the C in ACID, which means that constraints hold.'],
      table: [['Model', 'Promise', 'Typical price'], ['linearizable', 'one copy, newest value', 'majority round trip'], ['causal', 'cause before effect', 'metadata per message'], ['read your writes', 'I see my own changes', 'leader or version check'], ['eventual', 'equal in the end', 'stale reads']],
      c: ['key', '“Eventually consistent” is no excuse: name the guarantee that the user needs.'], on: ['a'], bad: ['b'], dim: ['c'], o: { mem: { l: 'READS', c: ['A: v2', 'B: v1 (old)', 'A: v2'], hl: [1] } },
      note: 'read(minVersion = 42) → replica at 41 waits or passes it on', m: ['what is seen?', 'session guarantees', 'C of ACID ≠ C of CAP'], hub: [['sys', 'consistency-models'], ['sys', 'replication-lag']] },
    { tag: 'SOLUTION', n: 'Quorums', h: 'W + R > N: the reader meets the writer',
      p: ['With N copies a write waits for W confirmations and a read asks R copies. If W + R is greater than N, both groups share at least one node, so a read finds at least one copy with the newest confirmed write, and the version number shows which. The usual choice is N = 3, W = 2, R = 2: one node may fail and both reading and writing go on.',
          'W = 1, R = 1 is fast and may read old data. W = 3, R = 1 makes reads cheap, but a single dead node stops all writes. The second code tab tries **all** combinations of nodes. One warning for the interview: overlapping quorums alone are not linearizable. With concurrent writes, or a write that reached only one node and then failed, readers can still see a value come and go. Real databases add read repair, or a leader with a consensus protocol.'],
      c: ['tip', 'W + R > N guarantees overlap, not linearizability.'], on: ['a', 'b'], dim: ['c'], o: { mem: { l: 'N = 3, W = 2, R = 2', c: ['A: v2', 'B: v2', 'C: v1', 'read {B, C} → v2'], hl: [3] } },
      note: 'max(version) over R answers', m: ['how many copies?', 'W + R > N', 'W = N'], f: [['cli', 'a', 'good', 'W'], ['cli', 'b', 'good', 'W']], hub: [['sys', 'leaderless-quorums']] },
    { tag: 'PROBLEM', n: 'Clocks', h: 'System.currentTimeMillis() cannot order events',
      p: ['Every machine has its own quartz, and they drift apart by up to some seconds a day. NTP corrects them, usually to within milliseconds, but by **jumping** if the error is large, also backwards. So a time stamp from machine A and one from machine B may be compared only if their distance is much larger than the clock error. “Last write wins” with such stamps silently deletes the newer write.',
          'Java has two clocks for two purposes. `Instant.now()` and `currentTimeMillis()` are the **wall clock**: right for “when did the customer order”, wrong for durations. `System.nanoTime()` is **monotonic**: it never runs backwards, but its value means nothing outside this JVM. Timeouts, circuit breakers and measurements belong to `nanoTime`, and comparisons between machines to neither of the two.'],
      c: ['warn', 'Durations: nanoTime. Dates: Instant. Order across machines: neither.'], bad: ['clk'], on: ['a', 'b'], o: { mem: { l: 'LAST WRITE WINS', c: ['A 10:00:00.120 “old”', 'B 10:00:00.080 “new”', 'kept: “old” ✗'], hl: [2] } },
      note: 'long t0 = System.nanoTime(); … long ms = (System.nanoTime() - t0) / 1_000_000;', m: ['which came first?', 'nanoTime | Instant', 'last write wins'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'SOLUTION', n: 'Lamport clocks', h: 'A counter that respects cause and effect',
      p: ['Leslie Lamport’s idea from 1978: what matters is not the time but what could have **influenced** what. Each node has a counter. It adds one for each own event, sends the counter with every message, and on receipt sets it to `max(own, received) + 1`. So if event a may have caused event b, then a has the smaller number. With the node name as a tie-breaker one gets a total order on which all nodes agree.',
          'The converse does not hold: a smaller number does not prove a cause. If you need to know whether two changes are **independent**, use a vector clock: one counter per node. If one vector is at least as large in every place, it knows the other; if each is larger somewhere, the changes are concurrent, which means a real conflict that must be merged or shown. The third code tab shows both with the same history.'],
      c: ['key', 'Lamport: if a caused b, then L(a) < L(b). Vector clocks also give the converse.'], on: ['a', 'b'], o: { mem: { l: 'VECTORS', c: ['A [1,0]', 'A [2,0]', 'B [2,1] after A', 'A [3,0] ∥ B [2,1]'], hl: [3] } },
      note: 'counter = Math.max(counter, received) + 1;', m: ['cause or conflict?', 'counter | vector', 'reading causes into numbers'] },
    { tag: 'THEORY', n: 'Consensus', h: 'Raft: a majority agrees on one log',
      p: ['Electing one leader, giving a lock to one holder, committing entries in one order: all are the same problem, **consensus**. Raft solves it with a leader elected for a numbered **term**. The leader appends each command to its log and sends it to the followers; when a **majority** has stored it, it is committed. A new leader needs the votes of a majority as well, and a voter refuses a candidate whose log is behind its own. So a committed entry cannot be lost.',
          'A majority of 3 is 2, of 5 is 3. So 3 nodes survive one failure, 5 survive two. Four nodes survive only one, like three, and are more expensive: hence the odd numbers. If the majority is gone, the cluster stops writing; that is CP. In Java work you hardly ever implement it, you **use** it: etcd below Kubernetes, KRaft in Kafka, ZooKeeper with its relative Zab, quorum queues in RabbitMQ.'],
      table: [['Nodes', 'Majority', 'Failures survived'], ['3', '2', '1'], ['4', '3', '1'], ['5', '3', '2'], ['7', '4', '3']],
      c: ['key', 'Two majorities always share a node: that is why there can be only one leader per term.'], on: ['a', 'b'], dim: ['c'],
      note: 'majority = n / 2 + 1', m: ['who decides?', 'majority + term', 'even number of nodes'], hub: [['sys', 'consensus-raft'], ['kafka', 'kraft']] },
    { tag: 'TRADE-OFF', n: 'Two-phase commit', h: 'Why there is no @Transactional across services',
      p: ['Two-phase commit (2PC, in Java the JTA/XA API) does commit across several databases. The coordinator asks everybody “can you?”; whoever says yes must keep its locks until the verdict arrives. If the coordinator dies between the two phases, the participants are stuck with locked rows, for minutes or until an administrator decides by hand.',
          'Added to that are two round trips and forced disk writes, and the fact that Kafka, HTTP services and most NoSQL databases do not take part in XA. And availability multiplies: five services with 99.9 % each, all needed, give about 99.5 %. This is why microservices use **local** transactions plus a saga and an outbox, which the fifth lesson of this module builds. XA is still a legitimate choice for two databases within one application.'],
      c: ['warn', 'With 2PC every participant’s failure is everybody’s failure, while the locks are held.'], bad: ['a', 'b', 'c'], on: ['cli'], o: { mem: { l: '2PC', c: ['prepare', 'yes, yes, yes', '✗ coordinator dies', 'locks stay …'], hl: [2, 3] } },
      note: '0.999⁵ ≈ 0.995', m: ['atomic for all?', 'saga + outbox', 'locks in doubt'], hub: [['sys', 'distributed-transactions']] },
    { tag: 'CASE', n: 'Last seat', h: 'Case: two servers sell the same seat',
      p: ['A booking service runs as three instances. The code checks `if (seat.isFree())` and then saves, guarded by `synchronized`. In the test all is well; with three instances the seat is sold twice, because each JVM has its own monitor. The next attempt is a lock in Redis with an expiry of 10 seconds. It works until one instance pauses for 12 seconds and writes after all.',
          'The simple solution needs no distributed lock. The database is already **one** place that decides: a unique index on `(show_id, seat_no)`, or `UPDATE seat SET owner = ? WHERE id = ? AND owner IS NULL` and a look at the number of changed rows. Exactly one of the simultaneous updates returns 1. Before you design consensus, look for a component that already has it.'],
      c: ['tip', 'The cheapest distributed lock is a conditional write in the database you already have.'], on: ['cli'], bad: ['b', 'c'],
      note: 'if (jdbc.update(sql, user, seat) == 0) throw new SeatTaken();', m: ['who decides?', 'conditional UPDATE', 'synchronized across JVMs'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Questions that come up again and again',
      p: ['Interviewers do not want definitions recited but consequences. A good answer names the operation, the failure and what the user sees: “If the inventory cannot be reached, we accept the order as pending, because a lost order costs more than a cancellation; the payment, on the other hand, rather fails than runs twice.” That is CAP, applied, without the letters.',
          'Also useful is a number or two: round trip in the data centre 0.5 ms, between continents 100 ms or more, clock error with NTP some milliseconds, elections some hundred milliseconds up to seconds. And admit where the simple solution is sufficient. One PostgreSQL with a replica is right for more systems than any of the designs in this lesson.'],
      table: [['Question', 'Short answer'], ['Is a system CA?', 'Not if it is distributed: partitions happen.'], ['Exactly-once delivery?', 'At least once plus an idempotent receiver.'], ['Why odd clusters?', 'The fourth node adds no tolerance.'], ['Order without clocks?', 'Lamport numbers, versions, one leader’s log.'], ['Does a timeout mean failure?', 'It means unknown.']],
      c: ['key', 'Name operation, failure and what the user sees, then the abbreviation.'], on: ['cli', 'a'], note: 'operation → failure → what the user sees', m: ['what is asked?', 'consequence', 'reciting CAP'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Distribution adds a third outcome, and most patterns of the following lessons exist to handle it. Always set a timeout, make every write repeatable, let one place decide where only one may win, and compare versions instead of times.',
          'And the first rule of distributed objects, as Martin Fowler put it, is not to distribute them. The next lesson asks when splitting is worth this price at all, and shows the middle way, the modular monolith.'],
      table: [['Problem', 'Rule'], ['no answer', 'timeout → unknown → retry with a key'], ['two holders of a lock', 'fencing token, checked by the storage'], ['stale reads', 'session guarantee, or read from the leader'], ['which came first', 'version, Lamport number, one log'], ['only one may win', 'conditional write or majority'], ['several services, one operation', 'saga + outbox, not 2PC']],
      c: ['key', 'Timeout, idempotency, versions, one decider.'], on: ['cli', 'a', 'b', 'c'], note: 'timeout + idempotency key + version + single decider', m: ['what remains?', '6 rules', 'distributing without need'] },
  ],
  code: { title: 'JAVA', name: 'LostAnswer.java', note: 'A network that loses the answer of the first call. The same payment without a retry, with a blind retry and with an idempotency key; then a paused lock holder with and without a fencing token.', src: `import java.util.*;

public class LostAnswer {
    static class Timeout extends RuntimeException {}

    static class Payments {
        long balance = 100;
        final Map<String, String> done = new HashMap<>();
        String charge(long amount) { balance -= amount; return "charged " + amount; }
        /** Same key: no second booking, but the same answer. */
        String charge(String key, long amount) { return done.computeIfAbsent(key, k -> charge(amount)); }
    }

    interface Call { String run(); }

    /** Executes the call; the first answer gets lost on the way back. */
    static class Network {
        int calls;
        String send(Call c) {
            String answer = c.run();              // the server HAS done the work
            if (++calls == 1) throw new Timeout();
            return answer;
        }
    }

    static String retry(int attempts, Call c) {
        for (int i = 1; ; i++)
            try { return c.run(); }
            catch (Timeout t) { if (i == attempts) return "unknown"; }
    }

    static class Storage {
        long highest; String value = "-";
        void write(String v) { value = v; }
        boolean write(String v, long token) {
            if (token < highest) return false;
            highest = token; value = v; return true;
        }
    }

    public static void main(String[] args) {
        var a = new Payments(); var n1 = new Network();
        System.out.println("no retry:    " + retry(1, () -> n1.send(() -> a.charge(50))) + ", balance " + a.balance);

        var b = new Payments(); var n2 = new Network();
        System.out.println("blind retry: " + retry(3, () -> n2.send(() -> b.charge(50))) + ", balance " + b.balance);

        var c = new Payments(); var n3 = new Network();
        String key = "order-17";                  // one key per business operation, not per attempt
        System.out.println("with a key:  " + retry(3, () -> n3.send(() -> c.charge(key, 50))) + ", balance " + c.balance);

        var s = new Storage();
        s.write("B (new holder)");
        s.write("A (woke up late)");              // A paused, its lock has expired
        System.out.println("no token:    " + s.value);
        var f = new Storage();
        System.out.println("B, token 34: " + f.write("B (new holder)", 34));
        System.out.println("A, token 33: " + f.write("A (woke up late)", 33) + ", value " + f.value);
    }
}`, out: `no retry:    unknown, balance 50
blind retry: charged 50, balance 0
with a key:  charged 50, balance 50
no token:    A (woke up late)
B, token 34: true
A, token 33: false, value B (new holder)` },
  codes: [
    { title: 'JAVA', name: 'Quorum.java', note: 'All combinations of write and read groups with N = 3 and N = 5: how often does a read miss the newest confirmed write, and how many dead nodes stop the writes?', noviz: true, src: `import java.util.*;

public class Quorum {
    /** All groups of k nodes out of n, as bit masks. */
    static List<Integer> groups(int n, int k) {
        List<Integer> all = new ArrayList<>();
        for (int m = 0; m < 1 << n; m++) if (Integer.bitCount(m) == k) all.add(m);
        return all;
    }

    /** v2 went to w nodes, the others still have v1. The read takes the highest version of r nodes. */
    static int stale(int n, int w, int r) {
        int stale = 0;
        for (int written : groups(n, w))
            for (int asked : groups(n, r)) {
                int best = 0;
                for (int node = 0; node < n; node++)
                    if ((asked >> node & 1) == 1) best = Math.max(best, (written >> node & 1) == 1 ? 2 : 1);
                if (best < 2) stale++;
            }
        return stale;
    }

    public static void main(String[] args) {
        int[][] settings = {{3, 1, 1}, {3, 2, 1}, {3, 2, 2}, {3, 3, 1}, {5, 3, 3}, {5, 2, 3}};
        System.out.println("N W R | W+R>N | stale reads | failures: write, read");
        for (int[] s : settings) {
            int n = s[0], w = s[1], r = s[2], total = groups(n, w).size() * groups(n, r).size();
            System.out.printf("%d %d %d | %-5s | %2d of %-3d   | %d, %d%n", n, w, r, w + r > n, stale(n, w, r), total, n - w, n - r);
        }
        System.out.println();
        for (int n = 3; n <= 7; n++)
            System.out.println(n + " nodes: majority " + (n / 2 + 1) + ", survives " + (n - (n / 2 + 1)));
    }
}`, out: `N W R | W+R>N | stale reads | failures: write, read
3 1 1 | false |  6 of 9     | 2, 2
3 2 1 | false |  3 of 9     | 1, 2
3 2 2 | true  |  0 of 9     | 1, 1
3 3 1 | true  |  0 of 3     | 0, 2
5 3 3 | true  |  0 of 100   | 2, 2
5 2 3 | false | 10 of 100   | 3, 2

3 nodes: majority 2, survives 1
4 nodes: majority 3, survives 1
5 nodes: majority 3, survives 2
6 nodes: majority 4, survives 2
7 nodes: majority 4, survives 3` },
    { title: 'JAVA', name: 'Clocks.java', note: 'The same history three times: with wall clocks that differ by 40 ms, with Lamport numbers and with vector clocks.', src: `import java.util.*;

public class Clocks {
    record Stamp(String event, long wall, int lamport, Map<String, Integer> vector) {}

    static class Node {
        final String name; final long skew; int lamport; final TreeMap<String, Integer> vector = new TreeMap<>();
        Node(String name, long skew) { this.name = name; this.skew = skew; }

        Stamp event(String what, long realTime) {
            lamport++;
            vector.merge(name, 1, Integer::sum);
            return new Stamp(name + ":" + what, realTime + skew, lamport, new TreeMap<>(vector));
        }
        Stamp receive(Stamp from, String what, long realTime) {
            lamport = Math.max(lamport, from.lamport());
            from.vector().forEach((k, v) -> vector.merge(k, v, Math::max));
            return event(what, realTime);
        }
    }

    static boolean knows(Stamp later, Stamp earlier) {
        return earlier.vector().entrySet().stream().allMatch(e -> later.vector().getOrDefault(e.getKey(), 0) >= e.getValue());
    }

    static String relation(Stamp a, Stamp b) {
        if (knows(b, a)) return a.event() + " happened before " + b.event();
        if (knows(a, b)) return b.event() + " happened before " + a.event();
        return a.event() + " and " + b.event() + " are concurrent";
    }

    public static void main(String[] args) {
        Node a = new Node("A", +40), b = new Node("B", 0);      // A’s clock is 40 ms fast
        Stamp ask = a.event("question", 100);
        Stamp ans = b.receive(ask, "answer", 120);
        Stamp edit = a.event("edit", 130);

        for (Stamp s : List.of(ask, ans, edit))
            System.out.println(s.event() + "  wall " + s.wall() + "  lamport " + s.lamport() + "  vector " + s.vector());

        System.out.println("by wall clock: " + (ask.wall() < ans.wall() ? "question first" : "answer first (wrong)"));
        System.out.println("by lamport:    " + (ask.lamport() < ans.lamport() ? "question first" : "answer first (wrong)"));
        System.out.println(relation(ask, ans));
        System.out.println(relation(ans, edit));
        System.out.println("lamport of answer and edit: " + ans.lamport() + " and " + edit.lamport() + " (says nothing about a cause)");
    }
}`, out: `A:question  wall 140  lamport 1  vector {A=1}
B:answer  wall 120  lamport 2  vector {A=1, B=1}
A:edit  wall 170  lamport 2  vector {A=2}
by wall clock: answer first (wrong)
by lamport:    question first
A:question happened before B:answer
B:answer and A:edit are concurrent
lamport of answer and edit: 2 and 2 (says nothing about a cause)` },
  ],
  quiz: [
    ['A call to the payment service ends in a timeout. What do you know?', ['The payment has failed', 'The payment was made', 'Nothing about the payment', 'The service is down'], 2, 'A timeout means unknown; ask again with the same idempotency key.'],
    ['How many failures does a Raft cluster of 4 nodes survive?', ['1', '2', '3', '0'], 0, 'The majority of 4 is 3, so only one node may fail, as with 3 nodes.'],
    ['What is the right clock for a timeout?', ['System.currentTimeMillis()', 'Instant.now()', 'System.nanoTime()', 'The time of the server'], 2, 'It is monotonic; the wall clock can jump.'],
  ],
  cheat: ['Remote call: success, failure, **unknown**.', 'Retry only what is idempotent; one key per business operation.', 'CAP: only during a partition, per operation; PACELC adds latency for normal days.', '`W + R > N`: overlap, not linearizability.', '`nanoTime` for durations, `Instant` for dates, versions for order.', 'Majority = n / 2 + 1; use 3 or 5 nodes.', 'Expiring lock → fencing token checked by the storage.', 'No 2PC across services: local transactions, outbox, saga.'],
}),

'monolith-to-microservices': lesson({
  min: 27,
  learn: ['Say what a monolith is good at, and what really makes it hurt', 'Build a modular monolith and let a test guard its boundaries (Spring Modulith)', 'Name the reasons that justify a separate service, and those that do not', 'Calculate what additional network hops cost in latency and availability', 'Recognise the anti-patterns: distributed monolith, shared database, entity services', 'Extract a service step by step with the strangler fig pattern'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['ui', 'Clients', 'user', 'web, app, partners'], ['ord', 'Order', 'doc', 'module or service'], ['stk', 'Stock', 'layers', 'module or service'], ['pay', 'Payment', 'dollar', 'module or service'], ['db', 'Database', 'db', 'one, or one each'], ['ops', 'Operation', 'gear', 'deploy, watch, repair']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STRUCTURE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How large should a piece be that is deployed on its own?',
      p: ['A shop consists of orders, stock, payment and shipping. One can deliver it as **one** application with one database, as twenty services with twenty databases, or as anything in between. The functions are the same for the customer. What differs is who can change what without asking others, and what can fail on its own.',
          'Interviewers like the question “monolith or microservices?” because it separates experience from fashion. The answer is not a name but a list of forces: number of teams, different load, different release rhythm, and the price of the network from the previous lesson. This lesson goes from the monolith via the modular monolith to services, and shows how to walk this way in small steps and when to stop.'],
      c: ['key', 'Microservices solve a problem of organisation, and pay for it with problems of technology.'], on: ['ord', 'stk', 'pay'],
      note: '1 deployable | n modules | n deployables', m: ['how large?', 'forces, not fashion', 'splitting first'], hub: [['sys', 'microservices']] },
    { tag: 'CONCEPT', n: 'Monolith', h: 'What one application gives you for nothing',
      p: ['In a monolith, order and stock are in the same process. A call costs nanoseconds and cannot be lost. One `@Transactional` covers both, so there is no half order. The IDE renames a method everywhere, the compiler finds every caller, one stack trace shows the whole story, and a new colleague starts everything with one command.',
          'It can also be scaled: ten copies behind a load balancer are normal, as long as they hold no state. “Monolith” is not an insult, and large companies earn a lot of money with them. What it cannot do is let its parts be released **separately**, use different technologies or different amounts of memory for them, or prevent a memory leak in the PDF export from taking the checkout down as well.'],
      table: [['Free in a monolith', 'Must be built with services'], ['local transaction', 'saga, outbox'], ['refactoring by the IDE', 'versioned contracts'], ['one stack trace', 'distributed tracing'], ['one start command', 'containers, stubs, test data']],
      c: ['tip', 'A stateless monolith scales horizontally like any service.'], on: ['ord', 'stk', 'pay', 'db'], o: { mem: { l: 'ONE PROCESS', c: ['order', 'stock', 'payment', 'one DB'], hl: [3] } },
      note: '@Transactional void place(Order o) { stock.reserve(…); payment.charge(…); }', m: ['what is free?', 'transaction, compiler', '“monolith = old”'] },
    { tag: 'PROBLEM', n: 'Big ball of mud', h: 'What hurts is the lack of boundaries, not the single process',
      p: ['After some years everything calls everything. `OrderService` reads the table of the stock, because it was quick; the stock knows about discounts; a change to the customer entity breaks the invoice. Forty people work on one branch, the build takes an hour, and releases happen once a month since nobody dares more. This state is called **big ball of mud**.',
          'Many teams conclude: we need microservices. But if you cut a tangle into twenty processes, you get the same tangle with HTTP in between, and each call of the tangle can now time out. Whoever is not able to draw boundaries inside one process will not draw them between processes either, where moving a boundary is much more expensive. So the first step is always the same: find the modules.'],
      c: ['warn', 'Splitting a tangle gives a distributed tangle.'], bad: ['ord', 'stk', 'pay', 'db'], o: { mem: { l: 'DEPENDENCIES', c: ['order → stock', 'stock → order', 'payment → order tables', 'order → payment'], hl: [1, 2] } },
      note: 'select … from orders join stock join customer join invoice …', m: ['what hurts?', 'missing boundaries', 'blaming the process'] },
    { tag: 'SOLUTION', n: 'Modular monolith', h: 'One deployable, several modules with real walls',
      p: ['A **modular monolith** is cut by business function, not by layer: `shop.order`, `shop.stock`, `shop.payment`, each with its own controller, logic and tables. A module offers a small public interface, everything else is internal. Others may only use this interface or listen to its events. There is one build, one start, one database server.',
          'The walls must be checked by a machine, since good intentions last about three months. Java offers several levels: package-private classes (too weak as soon as there are sub-packages), separate Maven modules, the module system with `module-info.java`, or a test with ArchUnit or Spring Modulith. For the data the rule is: each table belongs to one module, no joins and no foreign keys across the border, if you may want to separate it later.'],
      c: ['key', 'Package by feature, publish little, and let the build enforce it.'], on: ['ord', 'stk', 'pay'], o: { mem: { l: 'PACKAGES', c: ['shop.order', 'shop.order.internal', 'shop.stock', 'shop.stock.internal'], hl: [1, 3] } },
      note: 'shop.order → shop.stock.Stock ✓   shop.order → shop.stock.internal.Shelf ✗', m: ['where are the walls?', 'package + test', 'cut by layer'], f: [['ord', 'stk', 'good', 'interface']] },
    { tag: 'SOLUTION', n: 'Spring Modulith', h: 'Spring Modulith: the test that fails when a wall is breached',
      p: ['Spring Modulith takes each direct sub-package of the application as a module. The types in the module’s base package are its interface, everything in deeper packages is internal. One test is sufficient: `ApplicationModules.of(ShopApplication.class).verify()`. It fails if a module uses an internal type of another one, or if modules form a cycle. `@NamedInterface` exposes a further package, `@ApplicationModule(allowedDependencies = "stock")` restricts what may be used.',
          'The second code tab runs exactly this check on three small variants and prints the messages. Beyond that, the library starts single modules in tests (`@ApplicationModuleTest`), records which listeners have processed an event, and generates diagrams from the code. In this way the modules communicate through events in the same process; if one of them becomes a service later, a broker takes the place of the event bus.'],
      v: 'Spring Modulith 2', c: ['tip', 'One line in a test: ApplicationModules.of(App.class).verify().'], on: ['ord', 'stk'], bad: ['pay'], o: { mem: { l: 'VERIFY', c: ['order → stock ✓', 'order → stock.internal ✗', 'order ⇄ stock ✗ cycle'], hl: [1, 2] } },
      note: 'ApplicationModules.of(ShopApplication.class).verify();', m: ['who watches?', 'verify()', 'conventions in a wiki'] },
    { tag: 'CONCEPT', n: 'Microservice', h: 'A service owns its data and its release',
      p: ['A microservice is not defined by its number of lines. Three properties matter. It does one **business task** (orders, not “the database layer”). It is **deployed independently**: a release needs no agreement with others. And it **owns its data**: nobody else reads or writes its tables, not even for a report.',
          'All three belong together. If two services share a table, then changing a column needs both teams, and the independence is gone. So each has its own schema or its own database, and others get data through its API or through events, often as a local copy with just the needed fields. That duplicates data on purpose. The benefit is that the order service still accepts orders while the catalogue is down.'],
      c: ['key', 'If you cannot release it alone, it is not a microservice.'], on: ['ord', 'stk', 'pay'], o: { mem: { l: 'OWNERSHIP', c: ['order-db', 'stock-db', 'payment-db', 'no shared tables'], hl: [3] } },
      note: 'order: product_copy(sku, name, price) ← event ProductChanged', m: ['what defines it?', 'own data, own release', 'counting lines'], table: [['Property', 'Test question'], ['one business task', 'Can you say it without “and”?'], ['own release', 'Can we deploy on Tuesday without telling anybody?'], ['own data', 'Who else has the database password?']] },
    { tag: 'THEORY', n: 'Price', h: 'The price in numbers: latency and availability',
      p: ['Every hop adds time, and slow answers add up. If one call is slow in 1 % of cases, then a page that needs ten such calls is slow in about 10 % of cases (1 − 0.99¹⁰). The 99th percentile of a service becomes everyday life for the page. Parallel calls help with the average, not with this effect, since the slowest one decides.',
          'Availability multiplies. Each service with 99.9 % is down for about 43 minutes a month; ten in a row give 99.0 %, more than seven hours. The remedy is to need fewer of them **synchronously**: accept the order, store it, and let payment and shipping follow through a queue. Then the availability of the order is that of the order service and its broker. The first code tab calculates these numbers.'],
      table: [['Services needed in a row (99.9 % each)', 'Together', 'Down per 30 days'], ['1', '99.90 %', '43 min'], ['5', '99.50 %', '3.6 h'], ['10', '99.00 %', '7.2 h']],
      c: ['warn', 'Synchronous chains multiply failure and add latency.'], bad: ['pay'], on: ['ord', 'stk'], f: [['ui', 'ord', 'good', ''], ['ord', 'stk', 'good', ''], ['stk', 'pay', 'bad', 'slow']],
      note: '0.999¹⁰ = 0.990   ·   1 − 0.99¹⁰ = 0.096', m: ['what does a hop cost?', 'multiply', 'chains of calls'], hub: [['sys', 'latency-percentiles'], ['sys', 'availability-slos']] },
    { tag: 'TRADE-OFF', n: 'When to split', h: 'Good and bad reasons to separate a service',
      p: ['Good reasons are concrete. Several teams get in each other’s way with releases. One part has completely different load (search 100 times that of the back office) or needs other hardware. One part must meet stricter rules, such as card data under PCI DSS, and the smaller it is, the smaller the audit. One part must survive when others fall over.',
          'Bad reasons: “it is modern”, “the code is messy”, “we want to try Kotlin”, “Netflix does it”. A rule of thumb is that a team can look after a few services, never that each developer has three. And before the first one you need automatic deployment, central logs, tracing and monitoring; Martin Fowler calls this the “microservice premium”. If you have not got it, build the modular monolith and take this work on first.'],
      table: [['Force', 'Speaks for'], ['one team, new product, unclear domain', 'monolith with modules'], ['several teams block each other', 'separate along the teams'], ['one part with different load or rules', 'extract just this one'], ['strict consistency between two parts', 'keep them together']],
      c: ['tip', 'Start with modules; extract the one part that has a reason.'], on: ['stk'], dim: ['ord', 'pay'],
      note: 'reason = team | load | rules | fault isolation', m: ['is there a reason?', 'one named force', 'splitting everything'] },
    { tag: 'PROBLEM', n: 'Distributed monolith', h: 'Anti-pattern: the distributed monolith',
      p: ['The worst of both worlds: twenty services which have to be released together. You recognise it by these signs. Releases have an order (“first customer, then order, then invoice”). One request runs through six services synchronously. A shared library contains the entities of all, so that changing a field means rebuilding everybody. Or several services share one database.',
          'The causes are nearly always wrong cuts. **Entity services** (`customer-service`, `address-service`, `price-service`) only offer reading and writing, and each business process needs all of them. Cut by **ability** instead: “checkout” contains what is needed to complete a purchase. If two services always change together, they are one. Merging them is no defeat; it is the cheapest repair there is.'],
      c: ['warn', 'Two services that always change together are one service with a network in the middle.'], bad: ['ord', 'stk', 'pay', 'db'], o: { mem: { l: 'SIGNS', c: ['release order', 'shared DB', 'shared entity JAR', '6 synchronous hops', 'CRUD services'], hl: [1, 2] } },
      note: 'order 2.3 needs customer ≥ 4.1 and invoice ≥ 1.9', m: ['released together?', 'cut by ability', 'entity services'], table: [['Anti-pattern', 'Remedy'], ['shared database', 'one owner, others by API or event'], ['shared entity library', 'each side has its own DTO'], ['chatty calls', 'coarser API, local copy'], ['nano services', 'merge']] },
    { tag: 'CONCEPT', n: 'Talking', h: 'Synchronous question, asynchronous news',
      p: ['Two kinds of communication are enough. A **question** whose answer is needed at once goes synchronously by HTTP or gRPC: “what does this basket cost?” **News** goes as an event through a broker: “order 17 was placed”. The sender does not know who listens, and does not wait. A new listener, such as a statistics service, needs no change to the sender.',
          'Do not overdo either of them. Chains of synchronous calls multiply failures; a flow made of eight events, on the other hand, is not written down anywhere, and after a year nobody knows what happens after `OrderPlaced`. For longer processes an explicit coordinator is easier to understand, the orchestrated saga of a later lesson. A common rule: within a request at most one or two synchronous hops, everything else afterwards.'],
      c: ['key', 'Question → call. News → event.'], on: ['ord', 'stk', 'pay'], f: [['ui', 'ord', 'good', 'HTTP'], ['ord', 'stk', 'good', 'event'], ['ord', 'pay', 'good', 'event']],
      note: 'events.publishEvent(new OrderPlaced(id));   // later: Kafka', m: ['answer needed now?', 'call | event', 'everything through events'], hub: [['kafka', 'event-driven']] },
    { tag: 'SOLUTION', n: 'Strangler fig', h: 'Extracting a service while the shop stays open',
      p: ['Rewriting everything in one go nearly always fails: the old system lives on and changes during the two years. The **strangler fig** pattern replaces it piece by piece. A gateway or proxy stands in front of the monolith. First it passes everything on. Then one function is built anew, and the gateway sends its route to the new service, for 5 % of the users at first. If it goes wrong, the route is switched back in seconds.',
          'Inside the monolith there is **branch by abstraction**: an interface `StockPort` with the old implementation; next to it a second one that calls the new service; a feature flag chooses. During a transition both can run and their results are compared, while the old one still counts. When all goes through the new service, the old code is **deleted**. That last step gets forgotten, and then you maintain both for ever.'],
      c: ['tip', 'Route, compare, switch, delete. In this order, with a way back at every step.'], on: ['ui', 'stk'], dim: ['ord', 'pay'], o: { mem: { l: 'ROUTES', c: ['/orders → monolith', '/payments → monolith', '/stock 5 % → new', '/stock 95 % → monolith'], hl: [2] } },
      note: 'interface StockPort { … }  class LocalStock …  class RemoteStock …', m: ['big bang?', 'strangler fig', 'old code stays'] },
    { tag: 'PROBLEM', n: 'Separating data', h: 'The hard part is the database, not the code',
      p: ['Moving Java classes takes a day. The tables take months, since a foreign key leads from `order_line` to `stock`, a report joins both, and one transaction writes to both. Go in order: first stop others from reading the tables directly, and give them a method of the module. Then replace joins by two queries or a local copy. Then drop the foreign key, and replace the common transaction by an event with an outbox.',
          'Only now move the tables: copy them, keep them up to date by events or change data capture, compare, then switch the reads, then the writes. During all of it exactly **one** side is the owner. Writing to both databases from the application is the classic mistake, since one of the two writes will fail some day, and nobody notices. All of these steps, except the last, are useful in the monolith as well.'],
      c: ['warn', 'Never write to two databases from one method: one of them will fail some day.'], bad: ['db'], on: ['stk'], o: { mem: { l: 'ORDER OF STEPS', c: ['1 no foreign reads', '2 no joins', '3 no common tx', '4 copy + compare', '5 switch'], hl: [2] } },
      note: 'order_line.sku   -- just a value now, no REFERENCES stock(sku)', m: ['what holds them together?', 'join, FK, tx', 'dual write'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'CASE', n: 'Case', h: 'Case: one shop, three team sizes',
      p: ['Five developers, new product: one Spring Boot application, five modules, a Modulith test, one PostgreSQL. They release three times a day. Services would only slow them down, since the boundaries of the modules will still move every month. Moving a class between packages costs minutes; between services it costs weeks.',
          'Thirty developers in four teams: the search has other load, and its index is a copy anyway, so it comes out first. Payment follows because of PCI DSS. Order, stock and shipping stay in one application, for they share transactions. Three hundred developers: now each team owns its services, and a platform team supplies pipeline, tracing and templates. It is the same shop in all three cases; the number of people made the difference.'],
      c: ['key', 'Architecture follows the number of teams, not the number of customers.'], on: ['ord', 'stk'], dim: ['pay'],
      table: [['Developers', 'Structure'], ['5', '1 application, 5 modules'], ['30', 'modular monolith + search + payment'], ['300', 'services per team + platform team']],
      note: '5 people: 1 deployable   ·   30: 3   ·   300: many', m: ['how many teams?', 'extract on demand', 'copying Netflix'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Draw the boundaries in one process first, and let a test guard them. Separate a part when a force can be named and the tools for operation exist. Give each service its own data and its own release, otherwise it is a distributed monolith.',
          'How to **find** good boundaries is the subject of the next two lessons: domain-driven design, first with its building blocks in Java code, then with its large-scale map of contexts.'],
      table: [['Situation', 'Rule'], ['new product', 'modular monolith'], ['messy code', 'clean modules, not services'], ['teams block each other', 'separate along the teams'], ['released together', 'merge again'], ['extraction', 'strangler fig, one owner of the data'], ['chain of calls', 'events, local copies']],
      c: ['key', 'Modules first, services for a reason.'], on: ['ord', 'stk', 'pay', 'ops'], note: 'boundaries → test → reason → tools → extract', m: ['what first?', 'boundaries', 'network first'] },
  ],
  code: { title: 'JAVA', name: 'PriceOfHops.java', note: 'The price of a chain of services: availability, the share of slow pages, and what changes if only two of the services are needed synchronously. Then the N+1 problem over the network.', src: `import java.util.*;

public class PriceOfHops {
    static double availability(double each, int services) { return Math.pow(each, services); }
    /** Share of the pages with at least one slow call. */
    static double slowPages(double slowShare, int calls) { return 1 - Math.pow(1 - slowShare, calls); }

    static String down(double availability) {
        long minutes = Math.round((1 - availability) * 30 * 24 * 60);
        return minutes / 60 + " h " + minutes % 60 + " min";
    }

    public static void main(String[] args) {
        for (int n : new int[]{1, 5, 10, 20})
            System.out.printf(Locale.ROOT, "%2d services: %.2f %% up, %s down per 30 days, %4.1f %% slow pages%n",
                    n, 100 * availability(0.999, n), down(availability(0.999, n)), 100 * slowPages(0.01, n));

        double before = availability(0.999, 6);                       // order calls five others
        double after = availability(0.999, 2);                        // order and its broker, the rest follows later
        System.out.printf(Locale.ROOT, "order, synchronous: %s   with events: %s%n", down(before), down(after));

        int lines = 40; double local = 0.0001, hop = 0.5;             // milliseconds
        System.out.printf(Locale.ROOT, "40 prices: in one process %.3f ms, 40 calls %.0f ms, one call with 40 ids %.1f ms%n",
                lines * local, lines * hop, hop);
    }
}`, out: ` 1 services: 99.90 % up, 0 h 43 min down per 30 days,  1.0 % slow pages
 5 services: 99.50 % up, 3 h 36 min down per 30 days,  4.9 % slow pages
10 services: 99.00 % up, 7 h 10 min down per 30 days,  9.6 % slow pages
20 services: 98.02 % up, 14 h 16 min down per 30 days, 18.2 % slow pages
order, synchronous: 4 h 19 min   with events: 1 h 26 min
40 prices: in one process 0.004 ms, 40 calls 20 ms, one call with 40 ids 0.5 ms` },
  codes: [
    { title: 'JAVA', name: 'RealModulith.java', lib: 'Spring Modulith 2.2 + ArchUnit 1.5', note: 'Spring Modulith at work. The program writes three small variants of a shop into a temporary folder, compiles them and lets ApplicationModules.verify() judge. In a real project the check is a single line in a test.', src: `import java.net.*;
import java.nio.file.*;
import java.util.*;
import javax.tools.ToolProvider;
import org.springframework.modulith.core.*;

public class RealModulith {
    static final String APP = "package shop; @org.springframework.modulith.Modulith public class ShopApplication {}";
    static final String STOCK = "package shop.stock; public class Stock { shop.stock.internal.Shelf shelf; }";
    static final String SHELF = "package shop.stock.internal; public class Shelf {}";

    static String check(String... sources) throws Exception {
        Path src = Files.createTempDirectory("src"), out = Files.createTempDirectory("classes");
        List<String> args = new ArrayList<>(List.of("-proc:none", "-cp", System.getProperty("java.class.path"), "-d", out.toString()));
        for (String s : sources) {
            String pkg = s.substring(8, s.indexOf(';')), name = s.replaceAll(".*public class (\\\\w+).*", "$1");
            Path file = src.resolve(pkg.replace('.', '/')).resolve(name + ".java");
            Files.createDirectories(file.getParent());
            args.add(Files.writeString(file, s).toString());
        }
        ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new));
        try (var loader = new URLClassLoader(new URL[]{out.toUri().toURL()}, RealModulith.class.getClassLoader())) {
            Thread.currentThread().setContextClassLoader(loader);
            ApplicationModules modules = ApplicationModules.of(loader.loadClass("shop.ShopApplication"));
            modules.verify();                                                    // the line for your test
            return "ok, modules: " + modules.stream().map(m -> m.getIdentifier().toString()).sorted().toList();
        } catch (Violations v) {
            return v.getMessages().getFirst().lines().findFirst().orElse("");
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println(check(APP, STOCK, SHELF, "package shop.order; public class Orders { shop.stock.Stock stock; }"));
        System.out.println(check(APP, STOCK, SHELF, "package shop.order; public class Orders { shop.stock.internal.Shelf shelf; }"));
        System.out.println(check(APP, "package shop.stock; public class Stock { shop.order.Orders orders; }",
                                      "package shop.order; public class Orders { shop.stock.Stock stock; }"));
    }
}`, out: `ok, modules: [order, stock]
Module 'order' depends on non-exposed type shop.stock.internal.Shelf within module 'stock'!
Cycle detected: Slice order ->` },
    { title: 'JAVA', name: 'Strangler.java', note: 'Branch by abstraction: the order code knows only StockPort. A router sends a fixed share of the articles to the new service, compares both in a trial run, and falls back when the new one fails.', src: `import java.util.*;

public class Strangler {
    interface StockPort { int available(String sku); }

    /** Old code inside the monolith. */
    static class LocalStock implements StockPort {
        public int available(String sku) { return sku.length(); }
    }
    /** Client of the new service; has a bug for one article and is down at the end. */
    static class RemoteStock implements StockPort {
        boolean down;
        public int available(String sku) {
            if (down) throw new IllegalStateException("connection refused");
            return sku.equals("lamp") ? 0 : sku.length();
        }
    }

    static class Router implements StockPort {
        final StockPort old, fresh; int percent; boolean compare; int toOld, toFresh, fallbacks;
        final List<String> differences = new ArrayList<>();
        Router(StockPort old, StockPort fresh) { this.old = old; this.fresh = fresh; }

        public int available(String sku) {
            boolean chosen = Math.floorMod(sku.hashCode(), 100) < percent;       // the same article always goes the same way
            if (!chosen) {
                toOld++;
                int answer = old.available(sku);
                if (compare) try { int b = fresh.available(sku); if (b != answer) differences.add(sku + ": " + answer + " / " + b); }
                             catch (RuntimeException e) { differences.add(sku + ": " + e.getMessage()); }
                return answer;                                                   // the old one still counts
            }
            try { int a = fresh.available(sku); toFresh++; return a; }
            catch (RuntimeException e) { fallbacks++; return old.available(sku); }
        }
        String report() { String s = "old " + toOld + ", new " + toFresh + ", fallbacks " + fallbacks; toOld = toFresh = fallbacks = 0; return s; }
    }

    public static void main(String[] args) {
        var remote = new RemoteStock();
        var router = new Router(new LocalStock(), remote);
        List<String> skus = List.of("lamp", "chair", "table", "sofa", "shelf", "carpet", "mirror", "clock");

        router.compare = true;
        skus.forEach(router::available);
        System.out.println("0 % + compare: " + router.report() + ", differences " + router.differences);
        router.compare = false;
        for (int p : new int[]{30, 100}) {
            router.percent = p;
            skus.forEach(router::available);
            System.out.println(p + " %: " + router.report());
        }
        remote.down = true;
        skus.forEach(router::available);
        System.out.println("new one down: " + router.report());
    }
}`, out: `0 % + compare: old 8, new 0, fallbacks 0, differences [lamp: 4 / 0]
30 %: old 7, new 1, fallbacks 0
100 %: old 0, new 8, fallbacks 0
new one down: old 0, new 0, fallbacks 8` },
  ],
  quiz: [
    ['Five developers begin a new product. What do you recommend?', ['Ten microservices from the start', 'A modular monolith with a test for its boundaries', 'One package for everything', 'A service per table'], 1, 'The boundaries will still move, and in one process that is cheap.'],
    ['Three services must always be released together. What is it?', ['A service mesh', 'A modular monolith', 'A distributed monolith', 'A saga'], 2, 'The price of distribution without its benefit; merge or cut differently.'],
    ['What does Spring Modulith’s `verify()` report?', ['Slow queries', 'Access to internals of other modules, and cycles', 'Missing tests', 'Open events'], 1, 'Both appear as violations with the exact place.'],
  ],
  cheat: ['Monolith: free transactions, refactoring, one stack trace.', 'Modular monolith: package by feature, small interface, own tables, `verify()` in a test.', 'Service = one business task + own release + own data.', 'Reasons: teams, load, rules, fault isolation. Not: messy code.', 'Chain: availabilities multiply; 10 × 99.9 % = 99.0 %.', 'Distributed monolith: released together, shared DB, entity services → merge.', 'Strangler fig: route → compare → switch → **delete**.', 'Separate data in small steps; never write to two databases.'],
}),

'ddd-tactical-java': lesson({
  min: 28,
  learn: ['Tell entities and value objects apart, and write value objects as records', 'Draw an aggregate so that it protects its own rules', 'Keep aggregates small and connect them by id', 'Write a repository that belongs to the domain, not to the database', 'Raise domain events and publish them at the right moment', 'Recognise the anemic domain model, and know when it is good enough'],
  met: ['Question', 'Building block', 'Trap'],
  boxes: [['svc', 'Application service', 'gear', 'transaction, order of steps'], ['root', 'Order (root)', 'key', 'the only way in'], ['val', 'Money, Line', 'chip', 'values without identity'], ['repo', 'Repository', 'folder', 'whole aggregates'], ['db', 'Database', 'db', 'version column'], ['ev', 'Domain events', 'bolt', 'OrderPlaced']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'AGGREGATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does the rule live?',
      p: ['“An order that has been placed cannot be changed.” “The total never exceeds the credit limit.” In many Java projects such rules are in a service of 2 000 lines, a second time in the controller, and are forgotten in the import job. The class `Order` itself has only getters and setters, so anybody can call `setTotal(-5)`.',
          '**Domain-driven design** (Eric Evans, 2003) has two halves. The strategic half draws the big borders and is the subject of the next lesson. The tactical half, this one, gives building blocks for the code inside one border: entity, value object, aggregate, repository, domain event, domain service. All of them have the same goal: a rule is in exactly one place, and an invalid object cannot exist.'],
      c: ['key', 'Make invalid states impossible, instead of checking for them everywhere.'], on: ['root'], bad: ['svc'],
      note: 'order.setTotal(-5);   // who prevents this?', m: ['where is the rule?', 'in the object', 'service with 2 000 lines'] },
    { tag: 'CONCEPT', n: 'Value object', h: 'Value objects: what counts is the content',
      p: ['A banknote of ten euros is as good as any other. `Money`, `Email`, `DateRange`, `Address` have no identity: two with the same content are equal. They do not change; whoever wants another amount creates a new object. In Java that is a **record**, and the compact constructor is the place for the check. A `Money` with a negative amount then does not exist, neither in a test nor in an import job.',
          'The gain is larger than it seems. `transfer(String, String, BigDecimal)` lets you swap the two accounts, `transfer(Iban from, Iban to, Money amount)` lets you at least not mix up amount and account. The rule “amounts of different currencies are not added” sits in `plus`. The habit of using `String` and `long` for everything is called **primitive obsession**, and it is the cheapest one to get rid of.'],
      v: 'Java 16: records', c: ['key', 'Value object = record + check in the compact constructor + methods that return new values.'], on: ['val'], o: { mem: { l: 'VALUES', c: ['Money[1000, EUR]', '= Money[1000, EUR]', '≠ Money[1000, USD]'], hl: [0, 1] } },
      note: 'record Email(String value) { Email { if (!value.contains("@")) throw …; } }', m: ['same content?', 'record', 'String for everything'] },
    { tag: 'CONCEPT', n: 'Entity', h: 'Entities: what counts is the identity',
      p: ['Order 17 remains order 17, even if address, lines and status change. An **entity** has an identity that lasts through all changes. So `equals` compares the id only, and `hashCode` must not change while the object sits in a `HashSet`. This is a reason to create the id **in the domain** (a UUID) and not to wait for the number that the database gives on insertion.',
          'Give ids their own types: `record OrderId(UUID value) {}`. Then `find(customerId)` on the order repository does not compile. And entities get methods that carry the name of the business action, `order.cancel(reason)`, instead of `setStatus(CANCELLED)`. The method checks whether that is allowed and changes everything that belongs to it. A setter knows nothing of a reason.'],
      c: ['tip', 'Methods named after business actions, not after fields.'], on: ['root'], dim: ['val'], o: { mem: { l: 'ORDER 17', c: ['Monday: DRAFT', 'Tuesday: PLACED', 'Friday: SHIPPED', 'same order'], hl: [3] } },
      note: 'order.cancel("customer called");   // not: setStatus(CANCELLED)', m: ['the same one?', 'id', 'equals over all fields'], table: [['', 'Value object', 'Entity'], ['equal if', 'same content', 'same id'], ['changes', 'never', 'through methods'], ['Java', 'record', 'class']] },
    { tag: 'CONCEPT', n: 'Aggregate', h: 'An aggregate: a group that is only valid as a whole',
      p: ['The rule “the total is the sum of the lines” concerns the order and all its lines. So they form an **aggregate** with a **root**, the `Order`. From the outside only the root can be reached. Whoever wants to change a line asks the order: `order.changeQuantity(sku, 3)`. The root checks the rules after each change, so nobody ever sees the group in an invalid state.',
          'Such a rule is called an **invariant**: it holds at any time, not just in the end. In code this means no public setter and no way of getting at the inner list: `lines()` returns `List.copyOf(lines)`. Otherwise `order.lines().clear()` goes past every check. The aggregate is also the unit for loading, for saving and for locking.'],
      c: ['key', 'Aggregate = consistency border. Outside knows only the root.'], on: ['root', 'val'], o: { mem: { l: 'INVARIANT', c: ['line 2 × 45.00', 'line 4 × 3.00', 'total 102.00'], hl: [2] } },
      note: 'List<Line> lines() { return List.copyOf(lines); }', m: ['what belongs together?', 'invariant', 'list handed out'], f: [['svc', 'root', 'good', 'add(line)'], ['root', 'val', 'good', '']] },
    { tag: 'PROBLEM', n: 'Too large', h: 'The aggregate that contains everything',
      p: ['It seems natural that the customer contains their orders, the orders the products, and the products the reviews. If you save the customer’s new telephone number, you load half the database. Worse, two users who change different orders of the same customer block each other, since both change the same aggregate version. This design works with ten rows in the test and fails with real data.',
          'Hence two rules by Vaughn Vernon. **Keep aggregates small**: only what an invariant holds together. Is there a rule over all orders of a customer? If not, they do not belong inside. And **refer to other aggregates by id**: the order has a `CustomerId`, not a `Customer`. In JPA this also gets rid of a part of the lazy loading problems, and the later step to two services becomes easier.'],
      c: ['warn', 'An object reference to another aggregate is a border that is no border.'], bad: ['root'], on: ['repo'], o: { mem: { l: 'BAD: ONE AGGREGATE', c: ['customer', '→ 900 orders', '→ 4 000 lines', '→ products'], hl: [1, 2] } },
      note: 'class Order { CustomerId customer; … }   // not: Customer customer', m: ['how large?', 'only invariants', 'customer.getOrders()'] },
    { tag: 'SOLUTION', n: 'One per transaction', h: 'One transaction changes one aggregate',
      p: ['Within an aggregate the state is consistent at once; between aggregates it is consistent **soon**. If placing an order should also raise the points of the customer, then the order is saved with an event `OrderPlaced`, and a second transaction adds the points. Ask the business: “Is it bad if the points come two seconds later?” Hardly ever, and then there is no reason for a common transaction.',
          'Two users who change the same aggregate are kept apart by a **version**: whoever saves with an old number gets an exception and has to load again. In JPA that is `@Version`. This is one lock for the whole group, and it is exactly here that size matters: small aggregates seldom meet. In a monolith, breaking the rule is sometimes right; you should then just know that these two aggregates cannot be separated later.'],
      c: ['tip', 'Consistent at once inside, soon between: ask how late is too late.'], on: ['root', 'db', 'ev'], o: { mem: { l: 'VERSION', c: ['Ana loads v3', 'Ben loads v3', 'Ana saves → v4', 'Ben saves v3 ✗'], hl: [3] } },
      note: 'update orders set … , version = 4 where id = ? and version = 3', m: ['who wins?', '@Version', 'five aggregates in one tx'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'SOLUTION', n: 'Repository', h: 'A repository looks like a collection of aggregates',
      p: ['`interface Orders { Optional<Order> byId(OrderId id); void save(Order o); }`: from the point of view of the domain, a repository is a collection which happens to survive a restart. It returns **whole** aggregates and takes whole ones, one repository per root. There is none for `OrderLine`, since then somebody could change a line without the order knowing.',
          'The interface lies in the domain and speaks its language; the implementation with JPA or JDBC lies outside. So the domain does not depend on the database but the other way round (the D of SOLID, and the core of the hexagonal architecture). For lists and reports do **not** use the repository: a read query with a projection is faster and touches no rules. Whoever loads 500 aggregates in order to show a table has mixed up two tasks.'],
      c: ['key', 'One repository per aggregate root; reading lists goes another way.'], on: ['repo', 'root'], dim: ['val'], f: [['svc', 'repo', 'good', 'byId'], ['repo', 'db', 'good', 'load whole']],
      note: 'interface Orders { Optional<Order> byId(OrderId id); void save(Order order); }', m: ['how to load?', 'collection of roots', 'LineRepository'] },
    { tag: 'SOLUTION', n: 'Domain events', h: 'Domain events: what has happened, in the past tense',
      p: ['`OrderPlaced`, `PaymentReceived`, `CustomerMoved`: an event says what has happened and cannot be rejected any more. It is an immutable record with ids and the facts that receivers need. The aggregate creates it, since only it knows that the business action has really succeeded, but does not **send** it: `Order` should not know Spring or Kafka.',
          'So the aggregate collects its events in a list, and after saving somebody fetches and publishes them. In Spring Data this is ready made: `AbstractAggregateRoot` offers `registerEvent(…)`, and each `save` of the repository publishes and clears the list. Note that this happens in `save` only: if an entity is changed within a transaction and written by dirty checking, without `save`, no event goes out. The third code tab shows it with a real database.'],
      c: ['warn', 'Spring Data publishes the events in save(…), not on dirty checking.'], on: ['root', 'ev'], o: { mem: { l: 'EVENTS IN THE ROOT', c: ['OrderPlaced(17, 102.00)', '→ save()', '→ published', 'list empty'], hl: [0] } },
      note: 'registerEvent(new OrderPlaced(id, total));', m: ['who tells the others?', 'collect, then publish', 'Kafka in the entity'], f: [['root', 'ev', 'good', 'registerEvent']] },
    { tag: 'CONCEPT', n: 'Services', h: 'Domain service, application service: do not mix them up',
      p: ['Some rules belong to no single object. “A transfer debits one account and credits another”, or “the shipping costs depend on weight, country and season”. That is a **domain service**: a class without state, whose name comes from the business, such as `ShippingCosts`. It contains rules and knows nothing of HTTP, transactions or databases.',
          'The **application service** (`PlaceOrder`, `OrderService`) contains no rules at all, only the sequence: open a transaction, load the aggregate, call **one** method, save, done. This is where `@Transactional` and the check of permissions belong. A simple test: if there is an `if` with business meaning in the application service, it wants to go into the domain. Then the rules can be tested in milliseconds, without Spring.'],
      c: ['tip', 'Application service: load, call, save. An “if” about the business belongs further in.'], on: ['svc', 'root', 'repo'],
      note: 'var o = orders.byId(id).orElseThrow(); o.place(clock); orders.save(o);', m: ['rule or sequence?', '2 kinds of service', 'rules in @Service'], table: [['', 'Domain service', 'Application service'], ['contains', 'rules over several objects', 'the sequence'], ['knows', 'only the domain', 'repositories, transaction'], ['Spring', 'not needed', '@Service, @Transactional']] },
    { tag: 'PROBLEM', n: 'Anemic model', h: 'Anemic: objects without behaviour',
      p: ['Entities with just getters and setters, next to services that hold all the rules: Martin Fowler called this the **anemic domain model**. The data and the rules about them are apart, so every new service has to know the rules again. The typical trace is `if (order.getStatus() == PLACED && !order.getLines().isEmpty() && …)` at seven places, one of them slightly different.',
          'It is often created by tools: Lombok’s `@Data` on an entity, a JPA generator, or a “clean” layering. The cure works in small steps: search for places that ask an object for its state and then decide, and move the decision into it (“tell, don’t ask”). Then delete the setters which nobody needs any more. But be honest: for a simple management of master data, where there are no rules, getters and setters are absolutely in order.'],
      c: ['warn', '@Data on an entity: a setter for every rule that somebody will break.'], bad: ['svc', 'root'], o: { mem: { l: 'BEFORE → AFTER', c: ['getStatus()', 'if (…)', 'setStatus()', '→ order.cancel()'], hl: [3] } },
      note: 'if (o.getStatus() == PLACED && …) o.setStatus(CANCELLED);', m: ['who decides?', 'tell, don’t ask', '@Data on entities'] },
    { tag: 'TRADE-OFF', n: 'JPA and domain', h: 'One model or two: domain objects and JPA entities',
      p: ['JPA wants a constructor without arguments and fields that are not final, and it brings its annotations. The pragmatic way: **one** class for both. The no-argument constructor is `protected`, access goes through fields, there are no setters, ids are UUIDs, records serve as `@Embeddable` (Hibernate 6.2 and later, Jakarta Persistence 3.2), and references to other aggregates are ids. Then hardly anything of the domain suffers.',
          'The pure way: domain classes without annotations, plus separate JPA entities and a mapper. That doubles the classes and loses dirty checking, and is worth it if the database is old and looks quite different from the domain, or if the domain is really complex. Between the two there is Spring Data JDBC, which was designed around aggregates: no lazy loading, no session, the root is saved with all its parts.'],
      c: ['tip', 'Begin with one class; separate when the table forces the model into a shape.'], on: ['root', 'db'], dim: ['ev'],
      note: '@Embeddable record Money(long cents, String currency) {}', m: ['one or two?', 'one class first', 'mapper out of principle'], table: [['Way', 'Good for'], ['JPA annotations on the domain', 'most applications'], ['separate entities + mapper', 'old schema, complex domain'], ['Spring Data JDBC', 'aggregates without JPA magic']], v: 'JPA 3.2: records' },
    { tag: 'CASE', n: 'Case', h: 'Case: the credit limit that was exceeded after all',
      p: ['A customer may have open orders of at most 1 000 euros. The service adds up the open orders with a query, compares, and saves the new one. Two orders at the same time, 600 euros each: both transactions see 0, both save, and the customer has 1 200. No `@Version` helps, because two **different** orders are created, and nobody has changed the same row.',
          'The rule covers several orders, so it needs an owner. A small aggregate `CreditAccount(customerId, limit, open)` gets `reserve(Money)`. Both transactions change it, the version stops the second one, it loads again and is refused. The order remains small, and the rule has a name and a place. This is the way to find aggregates: not from tables, but from the question “which rule must never be broken, not even for a moment?”'],
      c: ['key', 'A rule over several objects needs one object that owns it.'], on: ['root', 'db'], o: { mem: { l: 'CREDIT ACCOUNT', c: ['limit 1000', 'open 0 (v1)', '+600 → v2', '+600 with v1 ✗'], hl: [3] } },
      note: 'creditAccount.reserve(order.total());   // throws LimitExceeded', m: ['who owns the rule?', 'own small aggregate', 'sum by query, then insert'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The building blocks are simple; the art is in the borders. If you remember only two of them, let these be value objects as records, and aggregates with real methods in place of setters. They cost nearly nothing and work in every project, with or without the rest of DDD.',
          'The next lesson looks at the whole from a height. The word “customer” means something else in sales than in support, and that is where the best borders for modules and services are found.'],
      table: [['Building block', 'In Java'], ['value object', 'record, checks in the constructor'], ['entity', 'class, equals by id, no setters'], ['aggregate', 'root + parts, version, one transaction'], ['reference to others', 'id type, not an object'], ['repository', 'interface in the domain, one per root'], ['domain event', 'record in the past tense, published after saving'], ['application service', 'load → call → save']],
      c: ['key', 'Small aggregates, ids between them, rules inside.'], on: ['svc', 'root', 'val', 'repo', 'db', 'ev'], note: 'load → one method → save → events', m: ['what remains?', '7 building blocks', 'patterns without rules'] },
  ],
  code: { title: 'JAVA', name: 'OrderAggregate.java', note: 'Value objects as records, an aggregate root with rules and events, and an application service that only knows the sequence. All attempts to break a rule fail in the domain.', src: `import java.util.*;

public class OrderAggregate {
    // --- value objects
    record Money(long cents, String currency) {
        Money { if (cents < 0) throw new IllegalArgumentException("negative amount"); Objects.requireNonNull(currency); }
        static Money eur(long cents) { return new Money(cents, "EUR"); }
        Money plus(Money o) {
            if (!currency.equals(o.currency)) throw new IllegalArgumentException(currency + " + " + o.currency);
            return new Money(cents + o.cents, currency);
        }
        Money times(int n) { return new Money(cents * n, currency); }
        @Override public String toString() { return cents / 100 + "." + String.format("%02d", cents % 100) + " " + currency; }
    }
    record Line(String sku, int quantity, Money price) {
        Line { if (quantity < 1) throw new IllegalArgumentException("quantity " + quantity); }
        Money total() { return price.times(quantity); }
    }
    record OrderId(int value) {}
    record CustomerId(int value) {}

    // --- domain events
    sealed interface Event {}
    record OrderPlaced(OrderId order, CustomerId customer, Money total) implements Event {}
    record OrderCancelled(OrderId order, String reason) implements Event {}

    // --- aggregate root
    static class Order {
        enum Status { DRAFT, PLACED, CANCELLED }
        private final OrderId id; private final CustomerId customer;            // another aggregate: only its id
        private final Map<String, Line> lines = new LinkedHashMap<>();
        private final List<Event> events = new ArrayList<>();
        private Status status = Status.DRAFT;
        Order(OrderId id, CustomerId customer) { this.id = id; this.customer = customer; }

        void add(String sku, int quantity, Money price) {
            require(Status.DRAFT);
            lines.merge(sku, new Line(sku, quantity, price), (a, b) -> new Line(sku, a.quantity() + b.quantity(), b.price()));
        }
        void place() {
            require(Status.DRAFT);
            if (lines.isEmpty()) throw new IllegalStateException("an order needs a line");
            status = Status.PLACED;
            events.add(new OrderPlaced(id, customer, total()));
        }
        void cancel(String reason) {
            require(Status.PLACED);
            status = Status.CANCELLED;
            events.add(new OrderCancelled(id, reason));
        }
        private void require(Status s) { if (status != s) throw new IllegalStateException("order is " + status); }

        Money total() { return lines.values().stream().map(Line::total).reduce(Money.eur(0), Money::plus); }
        List<Line> lines() { return List.copyOf(lines.values()); }
        List<Event> pullEvents() { var e = List.copyOf(events); events.clear(); return e; }
        @Override public boolean equals(Object o) { return o instanceof Order x && x.id.equals(id); }
        @Override public int hashCode() { return id.hashCode(); }
    }

    static void attempt(String what, Runnable r) {
        try { r.run(); System.out.println(what + ": ok"); } catch (RuntimeException e) { System.out.println(what + ": " + e.getMessage()); }
    }

    public static void main(String[] args) {
        Order o = new Order(new OrderId(17), new CustomerId(4));
        attempt("place empty", o::place);
        o.add("lamp", 1, Money.eur(4500));
        o.add("lamp", 1, Money.eur(4500));
        o.add("bulb", 4, Money.eur(300));
        System.out.println(o.lines().size() + " lines, total " + o.total());
        attempt("dollars", () -> Money.eur(1).plus(new Money(1, "USD")));
        attempt("quantity 0", () -> o.add("x", 0, Money.eur(1)));
        attempt("clear the lines", () -> { try { o.lines().clear(); } catch (UnsupportedOperationException e) { throw new RuntimeException("read-only"); } });
        attempt("place", o::place);
        attempt("add later", () -> o.add("sofa", 1, Money.eur(90000)));
        attempt("cancel", () -> o.cancel("customer called"));
        o.pullEvents().forEach(System.out::println);
        System.out.println("events left: " + o.pullEvents().size());
        System.out.println("same money: " + Money.eur(5).equals(Money.eur(5)) + ", same order: " + o.equals(new Order(new OrderId(17), new CustomerId(9))));
    }
}`, out: `place empty: an order needs a line
2 lines, total 102.00 EUR
dollars: EUR + USD
quantity 0: quantity 0
clear the lines: read-only
place: ok
add later: order is PLACED
cancel: ok
OrderPlaced[order=OrderId[value=17], customer=CustomerId[value=4], total=102.00 EUR]
OrderCancelled[order=OrderId[value=17], reason=customer called]
events left: 0
same money: true, same order: true` },
  codes: [
    { title: 'JAVA', name: 'CreditLimit.java', note: 'The case of the lesson: a rule over several orders. First “sum by query, then insert” with two orders at once, then a small aggregate with a version that owns the rule.', src: `import java.util.*;

public class CreditLimit {
    /** Variant 1: the service adds up, then inserts. Both read before either writes. */
    static List<Integer> sumThenInsert(int limit, int... amounts) {
        List<Integer> orders = new ArrayList<>();
        int[] seen = new int[amounts.length];
        for (int i = 0; i < amounts.length; i++) seen[i] = orders.stream().mapToInt(x -> x).sum();   // both transactions read
        for (int i = 0; i < amounts.length; i++) if (seen[i] + amounts[i] <= limit) orders.add(amounts[i]);
        return orders;
    }

    /** Variant 2: the aggregate that owns the rule. */
    record CreditAccount(int customer, int limit, int open, long version) {
        CreditAccount reserve(int amount) {
            if (open + amount > limit) throw new IllegalStateException("limit " + limit + " exceeded: " + (open + amount));
            return new CreditAccount(customer, limit, open + amount, version);
        }
    }
    static class StaleObject extends RuntimeException {}
    static class Accounts {
        private final Map<Integer, CreditAccount> rows = new HashMap<>();
        CreditAccount byCustomer(int id) { return rows.get(id); }
        /** update … set version = version + 1 where id = ? and version = ? */
        void save(CreditAccount a) {
            CreditAccount now = rows.get(a.customer());
            if (now != null && now.version() != a.version()) throw new StaleObject();
            rows.put(a.customer(), new CreditAccount(a.customer(), a.limit(), a.open(), a.version() + 1));
        }
    }

    public static void main(String[] args) {
        System.out.println("query, then insert: " + sumThenInsert(1000, 600, 600) + " with limit 1000");

        Accounts accounts = new Accounts();
        accounts.save(new CreditAccount(4, 1000, 0, 0));
        CreditAccount ana = accounts.byCustomer(4), ben = accounts.byCustomer(4);       // two transactions, same version
        accounts.save(ana.reserve(600));
        System.out.println("first saved:  " + accounts.byCustomer(4));
        try { accounts.save(ben.reserve(600)); }
        catch (StaleObject e) {
            System.out.println("second: stale version, load again");
            try { accounts.save(accounts.byCustomer(4).reserve(600)); }
            catch (IllegalStateException x) { System.out.println("second: " + x.getMessage()); }
        }
        accounts.save(accounts.byCustomer(4).reserve(400));
        System.out.println("400 still fit: " + accounts.byCustomer(4));
    }
}`, out: `query, then insert: [600, 600] with limit 1000
first saved:  CreditAccount[customer=4, limit=1000, open=600, version=2]
second: stale version, load again
second: limit 1000 exceeded: 1200
400 still fit: CreditAccount[customer=4, limit=1000, open=1000, version=3]` },
    { title: 'JAVA', name: 'Persisted.java', lib: 'Spring Data JPA 4.2 (H2)', note: 'One class for domain and JPA: records as @Embeddable, a protected constructor, no setters, @Version, and AbstractAggregateRoot, whose events Spring Data publishes in save().', src: `package shop;

import jakarta.persistence.*;
import java.util.*;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.AbstractAggregateRoot;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.repository.Repository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.embedded.*;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.support.TransactionTemplate;

@Embeddable
record Money(long cents, String currency) {
    Money { if (cents < 0) throw new IllegalArgumentException("negative"); }
    Money plus(Money o) { return new Money(cents + o.cents, currency); }
}

@Embeddable
record Line(String sku, int quantity, @Embedded Money price) {}

record OrderPlaced(UUID order, Money total) {}
record OrderCancelled(UUID order) {}

@Entity
@Table(name = "orders")
class Order extends AbstractAggregateRoot<Order> {
    @Id private UUID id;
    @Version private long version;
    @Embedded private Money total;
    private String status = "DRAFT";
    @ElementCollection private List<Line> lines = new ArrayList<>();

    protected Order() {}                                              // only for JPA
    Order(UUID id) { this.id = id; total = new Money(0, "EUR"); }

    void add(String sku, int quantity, Money price) {
        if (!status.equals("DRAFT")) throw new IllegalStateException("order is " + status);
        lines.add(new Line(sku, quantity, price));
        total = total.plus(new Money(price.cents() * quantity, price.currency()));
    }
    void place() {
        if (lines.isEmpty()) throw new IllegalStateException("empty order");
        status = "PLACED";
        registerEvent(new OrderPlaced(id, total));                    // collected here, published by save()
    }
    void cancel() { status = "CANCELLED"; registerEvent(new OrderCancelled(id)); }
    String summary() { return status + ", " + total + ", version " + version; }
}

interface Orders extends Repository<Order, UUID> {                    // only what the domain needs: no delete, no findAll
    Order save(Order o);
    Optional<Order> findById(UUID id);
}

@Configuration
@EnableTransactionManagement
@EnableJpaRepositories
public class Persisted {
    @Bean DataSource dataSource() { return new EmbeddedDatabaseBuilder().generateUniqueName(true).setType(EmbeddedDatabaseType.H2).build(); }
    @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
        var f = new LocalContainerEntityManagerFactoryBean();
        f.setDataSource(ds);
        f.setPackagesToScan("shop");
        f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
        f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create"));
        return f;
    }
    @Bean JpaTransactionManager transactionManager(EntityManagerFactory f) { return new JpaTransactionManager(f); }
    @EventListener void on(OrderPlaced e) { System.out.println("event: placed, " + e.total()); }
    @EventListener void on(OrderCancelled e) { System.out.println("event: cancelled"); }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Persisted.class)) {
            Orders orders = ctx.getBean(Orders.class);
            UUID id = new UUID(0, 17);
            Order o = new Order(id);
            o.add("lamp", 2, new Money(4500, "EUR"));
            o.add("bulb", 4, new Money(300, "EUR"));
            o.place();
            System.out.println("placed, not saved yet");
            orders.save(o);
            System.out.println(orders.findById(id).orElseThrow().summary());

            var tx = new TransactionTemplate(ctx.getBean(JpaTransactionManager.class));
            tx.executeWithoutResult(s -> orders.findById(id).orElseThrow().cancel());         // dirty checking, no save()
            System.out.println(orders.findById(id).orElseThrow().summary() + "  <- and no event");

            var jdbc = new JdbcTemplate(ctx.getBean(DataSource.class));
            System.out.println(jdbc.queryForList("select column_name from information_schema.columns where table_name = 'ORDERS' order by 1", String.class));
        }
    }
}`, out: `placed, not saved yet
event: placed, Money[cents=10200, currency=EUR]
PLACED, Money[cents=10200, currency=EUR], version 1
CANCELLED, Money[cents=10200, currency=EUR], version 2  <- and no event
[CENTS, CURRENCY, ID, STATUS, VERSION]` },
  ],
  quiz: [
    ['How is a value object best written in Java?', ['A class with getters and setters', 'A record that checks its content in the compact constructor', 'An @Entity', 'An enum'], 1, 'Immutable, equal by content, never invalid.'],
    ['How does an order refer to its customer?', ['Customer customer', 'List<Customer>', 'By its id: CustomerId', 'Not at all'], 2, 'Other aggregates are referred to by id.'],
    ['When does Spring Data publish the events of an AbstractAggregateRoot?', ['On registerEvent', 'When the repository’s save method is called', 'On every flush', 'After the commit'], 1, 'With dirty checking alone, nothing is published.'],
  ],
  cheat: ['Value object: `record`, checked in the constructor, equal by content.', 'Entity: equal by id, methods named after business actions, no setters.', 'Aggregate: what an invariant holds together; the root is the only way in.', 'Small aggregates; others by id; one per transaction; `@Version`.', 'Repository: one per root, interface in the domain; lists by projection.', 'Event: record in the past tense; `registerEvent` + `save(…)`.', 'Application service: load → call → save, no business `if`.', 'A rule over several objects: give it an aggregate of its own.'],
}),

'ddd-strategic': lesson({
  min: 25,
  learn: ['Explain why one common model for the whole company fails', 'Find bounded contexts by language, not by tables', 'Separate core, supporting and generic subdomains, and spend effort accordingly', 'Draw a context map and name the relationships between teams', 'Build an anti-corruption layer in Java and guard it with a test', 'Use Conway’s law when cutting teams and services'],
  met: ['Question', 'Idea', 'Trap'],
  boxes: [['sales', 'Sales', 'dollar', 'customer = buyer'], ['ship', 'Shipping', 'route', 'customer = address'], ['supp', 'Support', 'chat', 'customer = ticket history'], ['acl', 'Anti-corruption layer', 'shield', 'translates'], ['old', 'Legacy ERP', 'db', 'KNDNR, STAT_CD'], ['team', 'Teams', 'user', 'who talks to whom']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'LANGUAGE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is a “customer”?',
      p: ['Ask in a company, and you get as many answers as departments. For sales it is somebody who has a credit limit and a discount. For shipping it is a name on a parcel and an address with a floor. Support thinks of open tickets, accounting of a debtor number, marketing even of people who have never bought anything.',
          'If all of them share one class `Customer`, it gets 80 fields, of which each user needs eight. Every change concerns everybody, and nobody knows whether `status = 3` means “blocked” for sales or for support. Strategic design answers the question of **where the borders** run between models, before you think of classes, modules or services. In interviews it is the best answer to “how do you cut your services?”'],
      c: ['key', 'The same word with two meanings: here runs a border.'], on: ['sales', 'ship', 'supp'],
      note: 'class Customer { /* 80 fields, 8 of them for you */ }', m: ['what does the word mean?', 'context', 'one model for all'] },
    { tag: 'CONCEPT', n: 'Ubiquitous language', h: 'One language for talking and for code',
      p: ['Within one team, experts and developers use the **same words**, in the meeting, in the ticket, in the class name and in the test. If the expert says “the policy lapses”, then there is a method `policy.lapse()`, not `updateStatus(4)`. This is called **ubiquitous language**. It sounds harmless but finds errors: if a sentence of the expert cannot be said in code, something in the model is missing.',
          'In practice this means a small glossary per area, examples as tests with the words of the experts, and renaming when a word turns out to be wrong. With the IDE that costs a minute. Do not translate back and forth: if the experts speak German, a class `Mahnbescheid` is better than an invented English word that nobody uses. And the language holds **only inside** its area; that brings us to the next idea.'],
      c: ['tip', 'If the expert cannot follow a test read aloud, the names are wrong.'], on: ['sales', 'team'], o: { mem: { l: 'SAID → CODED', c: ['“the policy lapses”', 'policy.lapse()', 'not updateStatus(4)'], hl: [1] } },
      note: 'policy.lapse(today);   // the words of the expert', m: ['which words?', 'glossary = code', 'status 4'] },
    { tag: 'CONCEPT', n: 'Bounded context', h: 'Bounded context: the area in which a word has one meaning',
      p: ['A **bounded context** is the border within which one model and one language are valid. In `sales`, `Customer` has a credit limit; in `shipping`, there is a `Recipient` with an address; both know the same `CustomerId`, and that is all they share. Two small classes instead of a big one are not duplication here, for they describe different things that change for different reasons.',
          'In Java a context is at first a package or a Maven module with its own tables. Later it can become a service; a context is a good **upper** limit for the size of a service. The other way round does not hold: a context can remain a module for ever. A service that covers two contexts speaks two languages, and one that covers half a context needs the other half for each request.'],
      c: ['key', 'Two contexts share ids and events, never their classes.'], on: ['sales', 'ship', 'supp'], o: { mem: { l: 'ID 4 IN THREE MODELS', c: ['Buyer(limit, discount)', 'Recipient(address, floor)', 'Caller(tickets)'], hl: [0, 1, 2] } },
      note: 'sales.Buyer · shipping.Recipient · support.Caller   — same CustomerId', m: ['where is it valid?', 'package → service', 'shared entity JAR'], table: [['Context', 'Name there', 'Knows'], ['sales', '`Buyer`', 'limit, discount'], ['shipping', '`Recipient`', 'address, delivery times'], ['support', '`Caller`', 'tickets, language']] },
    { tag: 'SOLUTION', n: 'Finding borders', h: 'Event storming: finding borders with sticky notes',
      p: ['Tables are a bad starting point, since they show the past. Better is a workshop called **event storming** (Alberto Brandolini). Experts and developers stick all events on a long wall, in the past tense and in the order of time: order placed, payment received, parcel handed over. Then commands and the people who trigger them are added, and red notes where there is dispute.',
          'The borders become visible by themselves. Where the words change (“order” becomes “consignment”), where another department takes over, where something waits for days, or where the experts at the wall change: these are the seams. A few hours are enough for a first draft. It will be wrong in places, and that is why you begin with modules, where a border can still be moved.'],
      c: ['tip', 'Look for the place where the language or the responsible person changes.'], on: ['team', 'sales', 'ship'], o: { mem: { l: 'EVENTS', c: ['OrderPlaced', 'PaymentReceived', '| seam |', 'ConsignmentPacked', 'ParcelHandedOver'], hl: [2] } },
      note: 'order → consignment: the word changes, so does the context', m: ['where to cut?', 'events in time', 'cut by tables'] },
    { tag: 'THEORY', n: 'Subdomains', h: 'Core, supporting, generic: not everything deserves the best code',
      p: ['A company earns its money with a few abilities. For a delivery service it is the planning of the routes: this is the **core domain**, here go the best people, the richest model and most tests. A **supporting** subdomain is needed but gives no lead over competitors, such as the management of driver’s licences: simple forms are fine. **Generic** ones are the same everywhere: login, invoices, sending mail. Buy those.',
          'The error is common in both directions. A team builds its own login for half a year and buys the route planning, that is, it gives away exactly what distinguishes it. Or it applies aggregates, events and hexagons to the list of holidays. Tactical DDD pays in the core. For the rest, CRUD with Spring Data REST or a finished product is a **good** decision, not a compromise.'],
      table: [['Subdomain', 'Example (delivery service)', 'What to do'], ['core', 'route planning', 'build it yourself, rich model'], ['supporting', 'vehicle fleet', 'simple, CRUD'], ['generic', 'login, invoices, mail', 'buy or open source']],
      c: ['key', 'Rich model in the core, CRUD beside it, bought products for the rest.'], on: ['ship'], dim: ['supp', 'sales'], note: 'Keycloak for the login, own code for the routes', m: ['what earns money?', 'core | supporting | generic', 'own login'] },
    { tag: 'CONCEPT', n: 'Context map', h: 'The context map: who depends on whom, and who decides',
      p: ['Between two contexts there is a direction. **Upstream** is the side whose decisions flow to the other; **downstream** has to live with them. If the catalogue renames a field, the order feels it, not vice versa. The arrow of the influence is not necessarily that of the call: a shipping service that receives events from sales is downstream, although it is called by nobody.',
          'DDD has names for the relationships, and they say more about people than about technology. In **customer–supplier**, the downstream team can put wishes into the planning of the other. As a **conformist** it simply takes over the foreign model, since it has no influence (try to change the API of a big bank). In a **partnership** both plan together. **Separate ways** means: the integration is not worth it, each solves it on its own.'],
      table: [['Relationship', 'Meaning'], ['partnership', 'plan and release together'], ['shared kernel', 'small common code, changed only jointly'], ['customer–supplier', 'downstream has a say'], ['conformist', 'takes the foreign model as it is'], ['anti-corruption layer', 'translates at the border'], ['open host service + published language', 'one documented API for many'], ['separate ways', 'no integration']],
      c: ['tip', 'Draw the map as it is, not as it should be.'], on: ['sales', 'ship', 'supp'], f: [['sales', 'ship', 'good', 'U → D'], ['sales', 'supp', 'good', 'U → D']], note: 'upstream decides, downstream adapts', m: ['who adapts?', 'U / D + relationship', 'arrow = HTTP call'] },
    { tag: 'SOLUTION', n: 'Anti-corruption', h: 'Anti-corruption layer: the translator at the border',
      p: ['The old ERP delivers `KNDNR="0004711 "`, `STAT_CD="G"`, a date `20261231` and amounts as text with a comma. If these things get into your model, your code soon contains `if ("G".equals(c.getStatCd()))` everywhere. An **anti-corruption layer** (ACL) stops this: one class at the border translates foreign words into yours, and behind it nobody knows the ERP.',
          'In code it consists of three parts. A **port**, an interface in the words of your domain (`CreditCheck`). An **adapter** that implements it and calls the foreign system. A **translator**, a pure function from foreign to own types, with most of the tests, since here are the surprises: unknown codes, empty fields, wrong dates. Unknown codes must be **reported**, not silently mapped to a default. The first code tab shows all three.'],
      c: ['key', 'Foreign names end at the border: port, adapter, translator.'], on: ['acl', 'sales'], bad: ['old'], f: [['old', 'acl', 'bad', 'STAT_CD=G'], ['acl', 'sales', 'good', 'BLOCKED']], o: { mem: { l: 'TRANSLATE', c: ['KNDNR “0004711 ”', '→ CustomerId 4711', 'STAT_CD “G”', '→ BLOCKED'], hl: [1, 3] } },
      note: 'interface CreditCheck { Credit of(CustomerId id); }   // no word from the ERP', m: ['foreign model?', 'port + adapter', 'STAT_CD in the domain'] },
    { tag: 'SOLUTION', n: 'Guarding it', h: 'A test that keeps the foreign words out',
      p: ['The translator only helps if nobody goes past it. One developer in a hurry uses the generated ERP class directly in a service, and the wall has a hole. An **ArchUnit** test finds that in the build: no class outside the adapter package may depend on the package of the generated client. It is one line of code and reads almost like a sentence.',
          'The same test keeps the domain free of frameworks: no class in `..domain..` depends on `org.springframework..` or `jakarta.persistence..`, if this is what the team has decided. Such rules are documentation that cannot become outdated. For borders between modules, Spring Modulith from the lesson before last does the same without writing rules, and both can be used side by side. The third code tab runs an ArchUnit rule on a good and a bad class.'],
      c: ['tip', 'An architecture rule that no test checks is a wish.'], on: ['acl'], bad: ['old'],
      note: 'noClasses().that().resideOutsideOfPackage("..erp..").should().dependOnClassesThat().resideInAPackage("..erp.client..")', m: ['who watches?', 'ArchUnit', 'rule only in the wiki'] },
    { tag: 'CONCEPT', n: 'Published language', h: 'Open host: one well-kept API for many',
      p: ['If a context has ten users, it cannot fulfil each wish individually. It offers an **open host service**: one API for all, with a **published language**, that is a documented format which deliberately differs from the inner model. OpenAPI files, Protobuf definitions and Avro schemas are such languages, or in some industries a standard, such as FHIR in health care or ISO 20022 for payments.',
          'So the event `OrderPlaced` that leaves the context is **not** the domain event from inside. The internal one may change every week; the published one is a contract. In between there is a mapping, a mirror image of the anti-corruption layer: one protects me from others, the other protects others from me. Whoever sends his JPA entities as JSON has declared his table design to be the published language.'],
      c: ['warn', 'Internal event ≠ published event: put a mapping between them.'], on: ['sales'], f: [['sales', 'ship', 'good', 'OrderPlacedV1'], ['sales', 'supp', 'good', 'OrderPlacedV1']], note: 'domain.OrderPlaced → mapper → contract OrderPlacedV1 (Avro)', m: ['one for many?', 'documented contract', 'entities as JSON'], hub: [['kafka', 'event-design']] },
    { tag: 'TRADE-OFF', n: 'Shared kernel', h: 'Shared kernel: small, or not at all',
      p: ['Sometimes two contexts share a piece of code: `Money`, `CustomerId`, a tax calculation. This is a **shared kernel**. It saves work, and it chains two teams together: any change needs the agreement of both and a new release of each. Therefore it must be small, stable and well tested, and have an owner.',
          'The typical decay looks like this: `common.jar` begins with `Money`, then comes `CustomerDto`, then `OrderStatus`, at last half the domain, and nobody can update any more without everybody else. A good test question is: “Has this class changed in the last year, and did all users want it?” If not, copy it. A record of ten lines in two places is cheaper than a coupling between two teams.'],
      c: ['warn', 'common.jar is the place where microservices grow together again.'], bad: ['sales', 'ship'], o: { mem: { l: 'COMMON.JAR', c: ['Money ✓', 'CustomerId ✓', 'CustomerDto ✗', 'OrderStatus ✗'], hl: [2, 3] } }, note: 'shared: ids and values, never entities and states', m: ['share or copy?', 'only stable values', 'common.jar'] },
    { tag: 'THEORY', n: 'Conway’s law', h: 'Conway’s law: the system looks like the organisation',
      p: ['Melvin Conway wrote in 1968 that organisations design systems which copy their communication structure. If there is a front-end team, a back-end team and a database team, you get three layers, and every feature needs three teams, three tickets and three dates. If each team has a business ability from the screen to the table, you get parts that can work on their own.',
          'So one can use the law the other way round (the **inverse Conway manoeuvre**): form the teams the way the architecture should become. The book *Team Topologies* gives the vocabulary: **stream-aligned** teams for one business ability each, a **platform** team that makes their life easier, **enabling** teams that teach for a while, and rarely a team for a **complicated subsystem**. One context should belong to one team; one team may have several contexts.'],
      table: [['Teams', 'Resulting system'], ['by technology', 'layers; each feature through all of them'], ['by business ability', 'contexts, independent releases'], ['one context, two teams', 'constant merge conflicts, unclear responsibility']],
      c: ['key', 'One context, one team. Change the teams if you want to change the architecture.'], on: ['team'], note: 'architecture ≈ org chart (Conway, 1968)', m: ['who builds it?', 'teams by ability', 'teams by layer'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the status that meant two things',
      p: ['An online shop has one table `orders` with a column `status`. Sales sets `COMPLETED` when the payment has arrived. Shipping understands it as “handed over” and does not pack these orders any more. For three days nothing leaves the warehouse. The repair in a hurry is a further status `COMPLETED_SHIPPING`, and after two years there are 23 values and a document explaining them.',
          'The cause is one column for two life cycles. An order is placed, paid, cancelled; a consignment is packed, handed over, delivered or returned. One order may even have two consignments. With two contexts there are two short state machines with four values each, connected by the event `OrderPaid`. No new software was needed for this, just the question of who says which word and what they mean by it.'],
      c: ['key', 'A status with more than eight values usually hides two life cycles.'], on: ['sales', 'ship'], o: { mem: { l: 'TWO STATE MACHINES', c: ['PLACED → PAID', '— OrderPaid →', 'OPEN → PACKED → DELIVERED'], hl: [1] } }, note: 'orders.status (23 values) → order.status (4) + consignment.status (4)', m: ['who sets it?', 'two life cycles', 'one more status'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The strategic part of DDD needs no framework and pays off even in projects that use nothing else of it. It gives you words for what everybody notices: that “customer” means different things, that some team always has to adapt, that the shared library hurts.',
          'With the borders in place, the next lesson can ask how a business process runs **across** them, without a common transaction: sagas, outbox and CQRS in Spring.'],
      table: [['Question', 'Answer'], ['how large is a service?', 'at most one bounded context'], ['same word, two meanings', 'two models, common id'], ['foreign, ugly model', 'anti-corruption layer + ArchUnit'], ['many users of my API', 'published language, own mapping'], ['shared code', 'only stable values'], ['where to invest?', 'in the core domain'], ['which teams?', 'one per context, by ability']],
      c: ['key', 'Language first, then borders, then technology.'], on: ['sales', 'ship', 'supp', 'acl', 'team'], note: 'language → context → map → team → module → service', m: ['what remains?', '7 rules', 'cutting by tables'] },
  ],
  code: { title: 'JAVA', name: 'AntiCorruption.java', note: 'Port, adapter and translator against an old ERP with strange codes. The domain never sees its names; unknown codes are reported instead of being guessed.', src: `import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class AntiCorruption {
    // ---------- foreign model: exactly as the ERP delivers it
    record ErpCustomer(String KNDNR, String STAT_CD, String LIMIT_BTR, String VALID_TO) {}
    static class ErpClient {
        private final Map<String, ErpCustomer> rows = Map.of(
            "0004711", new ErpCustomer("0004711 ", "A", "1.500,00", "20271231"),
            "0004712", new ErpCustomer("0004712 ", "G", "0,00", "00000000"),
            "0004713", new ErpCustomer("0004713 ", "A", "800,50", "20260131"),
            "0004714", new ErpCustomer("0004714 ", "X", "10,00", "20271231"));
        ErpCustomer read(String kndnr) { return rows.get(kndnr); }
    }

    // ---------- our language
    record CustomerId(int value) {}
    sealed interface Credit {}
    record Granted(long limitCents) implements Credit {}
    record Refused(String reason) implements Credit {}
    /** Port: belongs to the domain. */
    interface CreditCheck { Credit of(CustomerId id, LocalDate day); }

    // ---------- anti-corruption layer
    static class ErpCreditCheck implements CreditCheck {
        private final ErpClient erp;
        ErpCreditCheck(ErpClient erp) { this.erp = erp; }
        public Credit of(CustomerId id, LocalDate day) {
            ErpCustomer c = erp.read(String.format("%07d", id.value()));
            return c == null ? new Refused("unknown customer") : translate(c, day);
        }
        /** Pure function: most of the tests go here. */
        static Credit translate(ErpCustomer c, LocalDate day) {
            return switch (c.STAT_CD().strip()) {
                case "A" -> expired(c.VALID_TO(), day) ? new Refused("limit has expired") : new Granted(cents(c.LIMIT_BTR()));
                case "G" -> new Refused("customer is blocked");
                default -> throw new IllegalStateException("unknown STAT_CD " + c.STAT_CD() + " for " + c.KNDNR().strip());
            };
        }
        private static boolean expired(String validTo, LocalDate day) {
            return !validTo.equals("00000000") && LocalDate.parse(validTo, DateTimeFormatter.BASIC_ISO_DATE).isBefore(day);
        }
        private static long cents(String german) { return Long.parseLong(german.replace(".", "").replace(",", "")); }
    }

    /** Domain code: no word of the ERP in it. */
    static String place(CreditCheck credit, CustomerId id, long totalCents) {
        return switch (credit.of(id, LocalDate.of(2026, 12, 23))) {
            case Granted g when g.limitCents() >= totalCents -> "accepted";
            case Granted g -> "over the limit by " + (totalCents - g.limitCents()) + " cents";
            case Refused r -> "refused: " + r.reason();
        };
    }

    public static void main(String[] args) {
        CreditCheck credit = new ErpCreditCheck(new ErpClient());
        for (int id : new int[]{4711, 4712, 4713, 9999})
            System.out.println(id + ": " + place(credit, new CustomerId(id), 160_000));
        System.out.println("4711, 100.00: " + place(credit, new CustomerId(4711), 10_000));
        try { place(credit, new CustomerId(4714), 1); } catch (IllegalStateException e) { System.out.println("alarm: " + e.getMessage()); }
    }
}`, out: `4711: over the limit by 10000 cents
4712: refused: customer is blocked
4713: refused: limit has expired
9999: refused: unknown customer
4711, 100.00: accepted
alarm: unknown STAT_CD X for 0004714` },
  codes: [
    { title: 'JAVA', name: 'TwoContexts.java', note: 'Sales and shipping with their own models. They share only the id and a published event; the inner domain event is mapped before it leaves the context.', src: `import java.util.*;
import java.util.function.Consumer;

public class TwoContexts {
    /** Published language: a contract, only simple types. */
    record OrderPaidV1(int orderId, int customerId, String street, String city, List<String> skus) {}

    static class Sales {
        enum Status { PLACED, PAID }
        record Buyer(int id, int discountPercent, String street, String city) {}
        record Paid(int order, Buyer buyer, long cents) {}                       // internal event: may change every week
        private final Map<Integer, Status> orders = new TreeMap<>();
        private final Map<Integer, List<String>> lines = new HashMap<>();
        private final Consumer<OrderPaidV1> out;
        Sales(Consumer<OrderPaidV1> out) { this.out = out; }

        void place(int order, List<String> skus) { orders.put(order, Status.PLACED); lines.put(order, skus); }
        void paid(int order, Buyer buyer, long cents) {
            orders.put(order, Status.PAID);
            publish(new Paid(order, buyer, cents));
        }
        private void publish(Paid e) {                                          // open host: mapping at the border
            out.accept(new OrderPaidV1(e.order(), e.buyer().id(), e.buyer().street(), e.buyer().city(), lines.get(e.order())));
        }
        public String toString() { return "sales " + orders; }
    }

    static class Shipping {
        enum Status { OPEN, PACKED, DELIVERED }
        record Recipient(String label) {}
        record Consignment(int order, Recipient to, List<String> items, Status status) {}
        private final Map<String, Consignment> consignments = new TreeMap<>();

        void on(OrderPaidV1 e) {                                                // two parcels: large items go on their own
            Recipient r = new Recipient(e.street() + ", " + e.city());
            var small = e.skus().stream().filter(s -> !s.startsWith("XL")).toList();
            var large = e.skus().stream().filter(s -> s.startsWith("XL")).toList();
            if (!small.isEmpty()) consignments.putIfAbsent(e.orderId() + "a", new Consignment(e.orderId(), r, small, Status.OPEN));
            if (!large.isEmpty()) consignments.putIfAbsent(e.orderId() + "b", new Consignment(e.orderId(), r, large, Status.OPEN));
        }
        void pack(String no) { consignments.computeIfPresent(no, (k, c) -> new Consignment(c.order(), c.to(), c.items(), Status.PACKED)); }
        void print() { consignments.forEach((no, c) -> System.out.println("shipping " + no + " " + c.status() + " " + c.items() + " to " + c.to().label())); }
    }

    public static void main(String[] args) {
        Shipping shipping = new Shipping();
        Sales sales = new Sales(shipping::on);
        var ana = new Sales.Buyer(4, 10, "Harbour Road 1", "Cork");
        sales.place(17, List.of("lamp", "XL-sofa"));
        sales.place(18, List.of("bulb"));
        sales.paid(17, ana, 94_500);
        shipping.pack("17a");
        System.out.println(sales);
        shipping.print();
    }
}`, out: `sales {17=PAID, 18=PLACED}
shipping 17a PACKED [lamp] to Harbour Road 1, Cork
shipping 17b OPEN [XL-sofa] to Harbour Road 1, Cork` },
    { title: 'JAVA', name: 'GuardTheBorder.java', lib: 'ArchUnit 1.5', note: 'Two ArchUnit rules: ERP classes only in the adapter, and no way from shipping to sales. In a project the rules are fields with @ArchTest; here they are evaluated directly.', src: `import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

public class GuardTheBorder {
    record ErpCustomer(String kndnr, String statCd) {}
    static class ErpClient { ErpCustomer read(String no) { return new ErpCustomer(no, "A"); } }
    interface CreditCheck { boolean ok(int customer); }

    static class ErpAdapter implements CreditCheck {
        private final ErpClient erp = new ErpClient();
        public boolean ok(int customer) { return erp.read("" + customer).statCd().equals("A"); }
    }
    static class GoodOrderService { CreditCheck credit; boolean place(int c) { return credit.ok(c); } }
    static class HastyOrderService { ErpClient erp; boolean place(int c) { return erp.read("" + c).statCd().equals("A"); } }

    static void check(ArchRule rule, Class<?>... classes) {
        JavaClasses c = new ClassFileImporter().importClasses(classes);
        var result = rule.evaluate(c);
        System.out.println(result.hasViolation() ? "VIOLATED" : "ok");
        result.getFailureReport().getDetails().stream().map(d -> d.replaceAll(" in \\\\(.*", "").replace("GuardTheBorder$", ""))
              .filter(d -> d.startsWith("Field") || d.startsWith("Method")).sorted().limit(2).forEach(d -> System.out.println("  " + d));
    }

    public static void main(String[] args) {
        ArchRule rule = noClasses().that().haveSimpleNameNotStartingWith("Erp")
                .should().dependOnClassesThat().haveSimpleNameStartingWith("Erp")
                .because("foreign words end in the adapter");
        System.out.println(rule.getDescription());
        check(rule, GoodOrderService.class, CreditCheck.class, ErpAdapter.class, ErpClient.class, ErpCustomer.class);
        check(rule, HastyOrderService.class, CreditCheck.class, ErpAdapter.class, ErpClient.class, ErpCustomer.class);
    }
}`, out: `no classes that have simple name not starting with 'Erp' should depend on classes that have simple name starting with 'Erp', because foreign words end in the adapter
ok
VIOLATED
  Field <HastyOrderService.erp> has type <ErpClient>
  Method <HastyOrderService.place(int)> calls method <ErpClient.read(java.lang.String)>` },
  ],
  quiz: [
    ['Sales and support both have a “customer” with quite different data. What do you do?', ['One class with all fields', 'Inheritance: SupportCustomer extends Customer', 'Two models in two contexts with the same id', 'A map of attributes'], 2, 'The word has two meanings, so there are two contexts.'],
    ['Where does the knowledge belong that STAT_CD “G” means “blocked”?', ['In every service that needs it', 'In the anti-corruption layer', 'In the database', 'In the front end'], 1, 'Behind the border nobody knows the foreign codes.'],
    ['In which part of the software is a rich domain model most worthwhile?', ['Login', 'Sending mail', 'Core domain', 'List of holidays'], 2, 'There the company differs from others.'],
  ],
  cheat: ['Same word, two meanings → two bounded contexts.', 'Ubiquitous language: words of the experts in the code.', 'Core: build richly. Supporting: CRUD. Generic: buy.', 'Context map: upstream decides, downstream adapts; name the relationship.', 'ACL = port + adapter + translator; report unknown codes.', 'Published event ≠ domain event; map at the border.', 'Shared kernel: ids and values only.', 'Conway: one context, one team, cut by ability.'],
}),

'saga-outbox-cqrs-java': lesson({
  min: 30,
  learn: ['Replace a transaction across services by a saga of local ones', 'Choose between orchestration and choreography', 'Write compensations that work even when repeated or early', 'Send events reliably with a transactional outbox', 'Separate writing and reading (CQRS) as far as needed, and no further', 'Explain event sourcing, with its price'],
  met: ['Question', 'Pattern', 'Trap'],
  boxes: [['ord', 'Order service', 'doc', 'runs the saga'], ['stk', 'Stock service', 'layers', 'reserve / release'], ['pay', 'Payment service', 'dollar', 'charge / refund'], ['out', 'Outbox table', 'db', 'same transaction'], ['brk', 'Broker', 'route', 'at least once'], ['view', 'Read model', 'eye', 'for queries']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'SAGA', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three services, one order, no common transaction',
      p: ['In the monolith, `placeOrder` was a method with `@Transactional`: reserve the stock, charge the money, save the order. If the payment failed, the rollback also gave back the stock. Now stock, payment and order each have their own database. The payment is refused, and the lamp remains reserved for ever, unless somebody releases it.',
          'The first lesson of this module showed why two-phase commit is not the solution. This lesson builds what is used instead: the **saga** divides the operation into local transactions with a way back, the **outbox** makes sure that no message gets lost, **CQRS** gives queries across services a place, and **event sourcing** stores events in place of states. All four are often mentioned together, but each can be used without the others.'],
      c: ['key', 'No rollback across services: every step needs its own way back.'], on: ['ord', 'stk'], bad: ['pay'], o: { mem: { l: 'WITHOUT A PLAN', c: ['stock reserved ✓', 'payment refused ✗', 'who releases the stock?'], hl: [2] } },
      note: 'reserve() ✓ → charge() ✗ → ???', m: ['who tidies up?', 'saga', '@Transactional over HTTP'], hub: [['kafka', 'sagas'], ['sys', 'sagas-outbox']] },
    { tag: 'CONCEPT', n: 'Saga', h: 'A saga: local transactions, each with a compensation',
      p: ['A saga is a sequence T1, T2, T3 of local transactions. For each step that can be taken back there is a **compensation** C1, C2. If T3 fails, C2 and C1 run, in reverse order. A compensation is not a rollback: the first transaction was committed, others have seen it, and an e-mail cannot be recalled. It is a new business action which balances the effect: a refund, a cancellation, a letter of apology.',
          'This gives the order of the steps. First those that can be **compensated** (reserve stock). Then the **pivot**, the step that decides whether the whole thing succeeds (charge the card). After it only steps that are **retriable**, that must succeed sooner or later (create the consignment, send the mail); they are repeated until they work and are not taken back. Whoever sends the parcel before the payment has no compensation for it.'],
      c: ['key', 'Compensable steps first, then the pivot, then retriable ones.'], on: ['ord', 'stk', 'pay'], o: { mem: { l: 'ORDER OF STEPS', c: ['T1 reserve ↩ release', 'T2 charge (pivot)', 'T3 ship (retry)', 'T4 mail (retry)'], hl: [1] } },
      note: 'T1 T2 T3✗ C2 C1', m: ['how back?', 'compensation', 'compensation = rollback'], table: [['Kind', 'Example', 'On failure'], ['compensable', 'reserve stock', 'later steps fail: release'], ['pivot', 'charge the card', 'take back what came before'], ['retriable', 'consignment, mail', 'try again until it works']] },
    { tag: 'SOLUTION', n: 'Orchestration', h: 'Orchestration: one conductor knows the sequence',
      p: ['One class knows the steps, sends **commands** (“reserve stock”) and receives answers. Its state is stored in a table: saga 17, step 2, waiting for payment. This is important, since the process can stop between two steps; after the restart it reads the table and goes on. An orchestrator that only lives in memory leaves half orders behind with every deployment.',
          'The advantages are clear: the sequence is in one place, one can see the state of each order, timeouts can be monitored. The danger is a conductor who knows too much and turns the other services into mere databases. So it only decides the **order** of the steps; whether an article can be reserved is decided by the stock service. For longer and branched processes there are engines such as Temporal or Camunda, which take over state, timers and repetition.'],
      c: ['tip', 'Save the state of the saga before each command, otherwise a restart forgets it.'], on: ['ord'], f: [['ord', 'stk', 'good', 'ReserveStock'], ['ord', 'pay', 'good', 'ChargeCard']], o: { mem: { l: 'TABLE SAGA', c: ['id 17', 'step CHARGE', 'state RUNNING', 'updated 10:02'], hl: [1] } },
      note: 'saga(id, step, state, payload, version)', m: ['who knows the way?', 'one class + table', 'state only in memory'] },
    { tag: 'SOLUTION', n: 'Choreography', h: 'Choreography: each reacts to events',
      p: ['Without a conductor: the order service publishes `OrderPlaced`, the stock service listens and publishes `StockReserved`, the payment service listens to that and publishes `PaymentReceived` or `PaymentRefused`. On the refusal the stock service releases its reservation. Nobody knows the whole sequence; each knows only the events that it needs.',
          'With two or three steps this is wonderfully loose: a statistics service is added without any change. With six steps nobody can say any more what happens after `OrderPlaced`, cycles appear, and the question “where is order 17?” has no address. As a rule of thumb: choreography for simple reactions, orchestration as soon as there are branches, deadlines or several compensations. Both can be combined, a conductor within a context and events between contexts.'],
      table: [['', 'Orchestration', 'Choreography'], ['sequence', 'in one class', 'spread over the listeners'], ['messages', 'commands and answers', 'events'], ['new step', 'change the conductor', 'add a listener'], ['where is order 17?', 'one query', 'collect traces'], ['good for', 'branches, deadlines', '2–3 simple reactions']],
      c: ['warn', 'Choreography with many steps is a program that nobody has written down.'], on: ['brk', 'stk', 'pay'], f: [['ord', 'brk', 'good', 'OrderPlaced'], ['brk', 'stk', 'good', ''], ['brk', 'pay', 'good', '']], note: 'OrderPlaced → StockReserved → PaymentRefused → StockReleased', m: ['who knows the way?', 'nobody | everybody', '6 steps by events'] },
    { tag: 'PROBLEM', n: 'Lacking isolation', h: 'What ACID gave and the saga does not: isolation',
      p: ['Between T1 and T3 others see the half-finished state. Two customers see the last lamp as “available”, although it is already reserved. A second saga reads a balance that will be compensated a second later. In a database the isolation level prevented this; in a saga it has to be built into the **business model**.',
          'The most important measure is a **semantic lock**: a state such as `PENDING` or `RESERVED`, which tells others that something is still in progress. Reports leave these out, and the customer sees “being checked”. Further ones: operations that are commutative (`+5`, `−5` instead of `set 95`), reading the value again before the critical step, and a time limit for reservations, so that nothing remains locked after a crash. The user interface has to be honest as well: “received” is not “confirmed”.'],
      c: ['key', 'A saga is ACD without the I: give the intermediate state a name.'], bad: ['stk'], on: ['ord'], o: { mem: { l: 'VISIBLE STATES', c: ['PENDING', 'CONFIRMED', 'REJECTED', 'reserved until 10:15'], hl: [0, 3] } },
      note: 'status PENDING → CONFIRMED | REJECTED', m: ['who sees half?', 'semantic lock', '“confirmed” too early'] },
    { tag: 'PROBLEM', n: 'Bad compensations', h: 'Compensations that arrive twice, early or not at all',
      p: ['Messages arrive **at least once**, so `release(order 17)` may come twice. If the code simply adds one to the stock, there are now more lamps than on the shelf. So the reservation is stored under the order number, and releasing means: change this reservation from `RESERVED` to `RELEASED`; the second time nothing happens. Each command and each compensation must be idempotent.',
          'Second case: the call to reserve ends in a timeout, the conductor compensates, and the release arrives **before** the delayed reservation. If the service answers “unknown reservation” and forgets about it, the late reservation remains for ever. So it records the release (a tombstone), and the late reservation is refused. Third case: the compensation itself fails. It must be repeated until it works, and after some hours a person has to see it. There is no compensation for the compensation.'],
      c: ['warn', 'Test the release without a reservation, the double release and the release that comes too early.'], bad: ['stk', 'brk'], o: { mem: { l: 'ORDER OF ARRIVAL', c: ['release 17', '→ tombstone', 'reserve 17 (late)', '→ refused'], hl: [1, 3] } }, note: 'reservations: PK order_id, status RESERVED | RELEASED', m: ['twice? early?', 'key + tombstone', 'stock = stock + 1'] },
    { tag: 'PROBLEM', n: 'Dual write', h: 'Save and send: two systems, no common commit',
      p: ['`orders.save(order); kafka.send(event);` looks harmless. If the process dies between the two, the order exists and nobody knows about it: no parcel, no mail. The other way round, first send, then save, is worse: the payment is charged for an order that the rollback has removed. And sending inside `@Transactional` does not help, since the broker does not take part in the database’s transaction.',
          'Even `@TransactionalEventListener(AFTER_COMMIT)` only makes the gap smaller: between commit and sending the process can die, and the event exists nowhere any more. This is called the **dual write problem**, and it affects any combination of two systems: database and broker, database and search index, database and cache. What is needed is **one** write that contains both.'],
      c: ['key', 'Two systems, two writes: some day only one of them happens.'], bad: ['ord', 'brk'], f: [['ord', 'brk', 'bad', 'lost']], o: { mem: { l: 'CRASH', c: ['commit order ✓', '✗ process dies', 'send event –'], hl: [1] } }, note: 'orders.save(order);  /* crash here */  kafka.send(event);', m: ['both or none?', 'one write', 'AFTER_COMMIT as a guarantee'] },
    { tag: 'SOLUTION', n: 'Outbox', h: 'Transactional outbox: the event is a row in the same database',
      p: ['The order and the event are written in **one** local transaction, the event into a table `outbox(id, aggregate_id, type, payload, created_at, sent_at)`. Either both are there or neither. A **relay** reads unsent rows, sends them, waits for the confirmation of the broker, and then marks them. If it dies between sending and marking, it will send again: at least once, never zero times.',
          'So receivers must be idempotent; the `id` of the row travels along as the message id, and the receiver keeps an **inbox** table with processed ids, written in the same transaction as its own change. If several relays run, `select … for update skip locked` lets each take different rows. If the order within an aggregate matters, one relay per partition, or the aggregate id as the Kafka key, keeps it. The second code tab runs all of this against a real database.'],
      c: ['tip', 'Outbox at the sender, inbox at the receiver: together the effect is exactly once.'], on: ['ord', 'out', 'brk'], f: [['ord', 'out', 'good', 'same tx'], ['out', 'brk', 'good', 'relay']], o: { mem: { l: 'OUTBOX', c: ['1 OrderPlaced sent', '2 OrderPaid sent', '3 OrderPlaced –'], hl: [2] } },
      note: 'select … from outbox where sent_at is null order by id limit 100 for update skip locked', m: ['lost events?', 'table + relay', 'mark before sending'], hub: [['kafka', 'outbox']] },
    { tag: 'VERSION', n: 'Tools', h: 'Polling, CDC or Spring Modulith: who empties the outbox?',
      p: ['**Polling** with `@Scheduled` is some thirty lines, works with every database and adds a delay of the interval. It needs an index on unsent rows and somebody who deletes the old ones. **Change data capture** with Debezium reads the transaction log of the database, needs no query and has a delay of milliseconds, but Kafka Connect has to be operated; it brings an outbox router that turns rows into messages.',
          '**Spring Modulith** has the same built in: its event publication registry stores a row per listener in the transaction, `@ApplicationModuleListener` processes it after the commit, and with `@Externalized("orders.placed")` the event goes to Kafka, RabbitMQ or JMS. Open publications can be repeated. For an application with Spring this is the shortest way.'],
      table: [['Way', 'Delay', 'Costs'], ['`@Scheduled` polling', 'the interval', 'a little code, load by queries'], ['Debezium (CDC)', 'milliseconds', 'operate Kafka Connect'], ['Spring Modulith', 'after the commit', 'one dependency']],
      v: 'Spring Modulith 2', c: ['tip', 'Start with polling or Modulith; CDC when the volume demands it.'], on: ['out', 'brk'], note: '@Externalized("orders.placed::#{#this.orderId()}") record OrderPlaced(…)', m: ['who sends?', 'poll | CDC | Modulith', 'never deleting rows'], hub: [['kafka', 'debezium-cdc']] },
    { tag: 'CONCEPT', n: 'CQRS', h: 'CQRS: one model for changing, one for asking',
      p: ['“Show my orders with product pictures, payment status and tracking number”: the data lie in four services. A join is impossible, four calls per row are slow. **CQRS** (command query responsibility segregation) says: changing and asking may have different models. A read model listens to the events of all four and keeps **one** table that looks exactly like the page. The query is then a `select` by customer number.',
          'It comes in degrees. Level one: in the same database, aggregates for writing and SQL projections for reading; that is nearly always sensible. Level two: own read tables, updated by events. Level three: another technology for reading, such as Elasticsearch. From level two on, the read side **lags** behind. After saving, the user does not see their change for a moment; so show the result of the command directly, or wait for the version. Do not begin with level three.'],
      table: [['Level', 'Reading', 'Lag'], ['1', 'projection on the same tables', 'none'], ['2', 'own tables, fed by events', 'milliseconds to seconds'], ['3', 'other store (search, cache)', 'the same, plus operation']],
      c: ['key', 'A read model is a cache that can be rebuilt from the events.'], on: ['view', 'brk'], f: [['brk', 'view', 'good', 'events']], note: 'order_view(order_id, customer_id, picture, paid, tracking_no)', m: ['ask across services?', 'own read table', 'CQRS everywhere'] },
    { tag: 'CONCEPT', n: 'Event sourcing', h: 'Event sourcing: the history is the truth',
      p: ['Normally a table contains the state, and the way to it is lost. With **event sourcing** one stores only the events, in order and unchangeable: `Opened`, `Deposited 100`, `Withdrew 30`. The state is a fold over them: balance 70. In Java the core is one line, `events.stream().reduce(…)` or a loop over `apply`. Conflicts are prevented by a sequence number per aggregate with a unique key: two writers cannot both write event 4.',
          'This gives a complete audit, any past state, and new read models from old events. The price: queries need read models (so CQRS is mandatory), long histories need **snapshots**, events from five years ago must still be readable after changes (upcasting), and personal data have to be deletable despite “unchangeable” (for example by throwing away a key per person). It is worthwhile where the history **is** the business, such as accounts and claims, hardly ever for a whole system.'],
      c: ['warn', 'An outbox is not event sourcing: there the state remains the truth.'], on: ['out', 'view'], o: { mem: { l: 'STREAM account-4', c: ['1 Opened', '2 Deposited 100', '3 Withdrew 30', '→ balance 70'], hl: [3] } }, note: 'insert into events(stream, seq, …)   -- unique (stream, seq)', m: ['state or history?', 'fold over events', 'for the whole system'], hub: [['kafka', 'event-sourcing-cqrs']] },
    { tag: 'CASE', n: 'Case', h: 'Case: 212 orders without a parcel',
      p: ['After a deployment 212 orders are paid but never shipped. The code saved the order and then sent to Kafka; the pods were stopped by a rolling update in just this gap, some orders per restart, over months. Nobody noticed, since no error was logged: the process that should have logged it was dead.',
          'The repair had three parts. The outbox closed the gap. The missing events were created by a query (“paid, no consignment, older than an hour”) and sent once more; as the receivers were idempotent, duplicates did no harm. And this query stayed as a **reconciliation** job which runs every hour and raises an alarm. That is the real lesson: even with a saga and an outbox, a comparison between the systems belongs to it, since it finds the errors nobody has thought of.'],
      c: ['key', 'Saga and outbox prevent errors; reconciliation finds the rest.'], on: ['ord', 'out'], bad: ['brk'], note: 'select id from orders o where paid and not exists (consignment) and paid_at < now() - 1 h', m: ['who notices?', 'reconciliation', 'trusting the logs'] },
    { tag: 'TRADE-OFF', n: 'Do I need it?', h: 'The best saga is the one you do not need',
      p: ['Each saga is a piece of distributed programming with states, timeouts and compensations, which has to be tested and operated. Before writing one, ask whether the steps belong into **one** service. If order and stock reservation always have to be consistent at once, their separation is perhaps the error, and a local transaction is a hundred times simpler.',
          'Ask also how much automation is necessary. If a step after the payment fails three times a year, a task for the back office with a good message is cheaper than an elaborate compensation. And test the unpleasant cases: a crash after each single step, each message twice, each answer late. The first code tab does exactly this and stops the conductor at every possible point.'],
      c: ['tip', 'Test: crash after every step, every message twice, every answer late.'], on: ['ord', 'stk'], dim: ['brk', 'view'], note: 'for (int crash = 1; crash <= steps; crash++) { run; restart; check(consistent); }', m: ['needed at all?', 'one service?', 'saga for two tables'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The four patterns answer four different questions, and in the interview it helps to keep them apart. The saga: how do I take back? The outbox: how do I not lose any message? CQRS: how do I ask across borders? Event sourcing: what is the truth, state or history?',
          'All of them rest on idempotent receivers. If you take only one habit from this lesson, let it be this: each message has an id, and each receiver remembers it in the same transaction in which it does its work.'],
      table: [['Question', 'Pattern'], ['operation over several services', 'saga with compensations'], ['many steps, deadlines', 'orchestrator with stored state'], ['event must not be lost', 'outbox + relay'], ['event arrives twice', 'inbox (unique message id)'], ['query over several services', 'read model (CQRS)'], ['history is the business', 'event sourcing'], ['unknown errors', 'reconciliation job']],
      c: ['key', 'Outbox, inbox, stored saga state, reconciliation.'], on: ['ord', 'stk', 'pay', 'out', 'brk', 'view'], note: 'local tx + outbox → relay → inbox + local tx', m: ['which question?', '4 patterns', 'all at once'] },
  ],
  code: { title: 'JAVA', name: 'OrderSaga.java', noviz: true, note: 'An orchestrator that stores its state before each step. It is killed at every possible point and started again; the invariant (stock, money, order) always holds. A refused payment triggers the compensation.', src: `import java.util.*;

public class OrderSaga {
    static class Crash extends RuntimeException {}

    /** All commands carry the order number and may arrive any number of times. */
    static class Stock {
        int free = 5; final Map<Integer, String> reservations = new HashMap<>();
        boolean reserve(int order) {
            String s = reservations.get(order);
            if (s != null) return s.equals("RESERVED");                 // repeated, or already released (tombstone)
            if (free == 0) return false;
            free--; reservations.put(order, "RESERVED"); return true;
        }
        void release(int order) { if ("RESERVED".equals(reservations.put(order, "RELEASED"))) free++; }
    }
    static class Payment {
        int balance; final Map<Integer, Boolean> done = new HashMap<>();
        Payment(int balance) { this.balance = balance; }
        boolean charge(int order, int amount) {
            return done.computeIfAbsent(order, k -> { if (balance < amount) return false; balance -= amount; return true; });
        }
    }
    static class Shipping { final Set<Integer> parcels = new TreeSet<>(); void create(int order) { parcels.add(order); } }

    enum Step { RESERVE, CHARGE, SHIP, CONFIRMED, RELEASE, REJECTED }

    static class Orchestrator {
        final Map<Integer, Step> table = new TreeMap<>();               // survives the crash, like a database table
        final Stock stock; final Payment payment; final Shipping shipping;
        int crashAt = -1, ticks;
        Orchestrator(Stock s, Payment p, Shipping sh) { stock = s; payment = p; shipping = sh; }

        void start(int order) { table.putIfAbsent(order, Step.RESERVE); go(order); }
        void restart() { ticks = 0; crashAt = -1; List.copyOf(table.keySet()).forEach(this::go); }

        private void go(int order) {
            while (true) {
                Step now = table.get(order);
                if (now == Step.CONFIRMED || now == Step.REJECTED) return;
                tick();                                                 // crash before the call
                Step next = switch (now) {
                    case RESERVE -> stock.reserve(order) ? Step.CHARGE : Step.REJECTED;
                    case CHARGE -> payment.charge(order, 45) ? Step.SHIP : Step.RELEASE;      // the pivot
                    case SHIP -> { shipping.create(order); yield Step.CONFIRMED; }
                    case RELEASE -> { stock.release(order); yield Step.REJECTED; }            // the compensation
                    default -> now;
                };
                tick();                                                 // crash after the call, before saving
                table.put(order, next);
            }
        }
        private void tick() { if (++ticks == crashAt) throw new Crash(); }
    }

    static String run(int balance, int crashAt) {
        Stock stock = new Stock(); Payment pay = new Payment(balance); Shipping ship = new Shipping();
        Orchestrator o = new Orchestrator(stock, pay, ship);
        o.crashAt = crashAt;
        try { o.start(17); } catch (Crash e) { o.restart(); }
        return o.table.get(17) + ", free " + stock.free + ", balance " + pay.balance + ", parcels " + ship.parcels;
    }

    public static void main(String[] args) {
        System.out.println("enough money:   " + run(100, -1));
        System.out.println("too little:     " + run(20, -1));
        for (int balance : new int[]{100, 20}) {
            Set<String> results = new TreeSet<>();
            for (int crash = 1; crash <= 6; crash++) results.add(run(balance, crash));
            System.out.println("6 crash points, balance " + balance + ": " + results.size() + " different result(s)");
        }
        Stock late = new Stock();
        late.release(18);                                               // the compensation overtakes the reservation
        System.out.println("late reserve:   " + late.reserve(18) + ", free " + late.free);
        late.reserve(19); late.release(19); late.release(19);
        System.out.println("double release: free " + late.free);
    }
}`, out: `enough money:   CONFIRMED, free 4, balance 55, parcels [17]
too little:     REJECTED, free 5, balance 20, parcels []
6 crash points, balance 100: 1 different result(s)
6 crash points, balance 20: 1 different result(s)
late reserve:   false, free 5
double release: free 5` },
  codes: [
    { title: 'JAVA', name: 'Outbox.java', lib: 'Spring JDBC 7.1 (spring-tx, H2)', note: 'A transactional outbox with a real database: rollback takes the event along, the relay dies between sending and marking, and the receiver’s inbox swallows the duplicate.', src: `import java.util.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.support.TransactionTemplate;

public class Outbox {
    record Message(long id, String key, String type, String payload) {}
    /** Stands for Kafka: hands over at least once, in order. */
    static final List<Message> broker = new ArrayList<>();

    static class OrderService {
        final JdbcTemplate db; final TransactionTemplate tx;
        OrderService(JdbcTemplate db, TransactionTemplate tx) { this.db = db; this.tx = tx; }
        void place(int id, int amount) {
            tx.executeWithoutResult(s -> {
                db.update("insert into orders(id, amount) values (?, ?)", id, amount);
                db.update("insert into outbox(aggregate_id, type, payload) values (?, ?, ?)", "order-" + id, "OrderPlaced", "{\\"order\\":" + id + ",\\"amount\\":" + amount + "}");
                if (amount > 1000) throw new IllegalStateException("over the limit");      // both rows disappear
            });
        }
    }

    static class Relay {
        final JdbcTemplate db; final TransactionTemplate tx; boolean dieBeforeMarking;
        Relay(JdbcTemplate db, TransactionTemplate tx) { this.db = db; this.tx = tx; }
        int run() {                                                       // in real life: @Scheduled(fixedDelay = 500)
            return tx.execute(s -> {
                var rows = db.query("select id, aggregate_id, type, payload from outbox where sent_at is null order by id limit 100 for update skip locked",
                        (r, n) -> new Message(r.getLong(1), r.getString(2), r.getString(3), r.getString(4)));
                broker.addAll(rows);                                      // send and wait for the confirmation
                if (dieBeforeMarking) throw new IllegalStateException("relay died");
                for (Message m : rows) db.update("update outbox set sent_at = current_timestamp where id = ?", m.id());
                return rows.size();
            });
        }
    }

    static class ShippingListener {
        final JdbcTemplate db; final TransactionTemplate tx;
        ShippingListener(JdbcTemplate db, TransactionTemplate tx) { this.db = db; this.tx = tx; }
        String on(Message m) {
            try {
                tx.executeWithoutResult(s -> {
                    db.update("insert into inbox(message_id) values (?)", m.id());       // unique: the second one fails here
                    db.update("insert into parcels(order_key) values (?)", m.key());
                });
                return m.key() + " parcel";
            } catch (DuplicateKeyException e) { return m.key() + " duplicate, ignored"; }
        }
    }

    public static void main(String[] args) {
        var ds = new SingleConnectionDataSource("jdbc:h2:mem:shop", true);
        var db = new JdbcTemplate(ds); var tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
        db.execute("create table orders(id int primary key, amount int)");
        db.execute("create table outbox(id bigint generated always as identity primary key, aggregate_id varchar(50), type varchar(50), payload varchar(500), sent_at timestamp)");
        db.execute("create table inbox(message_id bigint primary key)");
        db.execute("create table parcels(order_key varchar(50))");

        var orders = new OrderService(db, tx); var relay = new Relay(db, tx); var shipping = new ShippingListener(db, tx);
        orders.place(17, 45);
        try { orders.place(18, 5000); } catch (IllegalStateException e) { System.out.println("order 18: " + e.getMessage()); }
        orders.place(19, 90);
        System.out.println("orders " + db.queryForList("select id from orders order by id", Integer.class)
                + ", outbox " + db.queryForList("select aggregate_id from outbox order by id", String.class));

        relay.dieBeforeMarking = true;
        try { relay.run(); } catch (IllegalStateException e) { System.out.println(e.getMessage() + ", broker has " + broker.size()); }
        relay.dieBeforeMarking = false;
        System.out.println("restarted, sent " + relay.run() + ", broker has " + broker.size() + ", next run sends " + relay.run());

        for (Message m : broker) System.out.println("  " + shipping.on(m));
        System.out.println("parcels: " + db.queryForObject("select count(*) from parcels", Integer.class));
        ds.destroy();
    }
}`, out: `order 18: over the limit
orders [17, 19], outbox [order-17, order-19]
relay died, broker has 2
restarted, sent 2, broker has 4, next run sends 0
  order-17 parcel
  order-19 parcel
  order-17 duplicate, ignored
  order-19 duplicate, ignored
parcels: 2` },
    { title: 'JAVA', name: 'EventSourcedAccount.java', note: 'Event sourcing in small: an append-only store with a sequence number per stream, the state as a fold, a snapshot, an old event version that is lifted, and a read model that is built later from the old events.', src: `import java.util.*;

public class EventSourcedAccount {
    sealed interface Event {}
    record Opened(String owner) implements Event {}
    record DepositedV1(int euros) implements Event {}                              // how it was written years ago
    record Deposited(long cents, String source) implements Event {}
    record Withdrew(long cents) implements Event {}

    static class Store {
        private final Map<String, List<Event>> streams = new TreeMap<>();
        /** unique (stream, seq): whoever has read an old state may not write. */
        void append(String stream, int expectedSize, Event... events) {
            var s = streams.computeIfAbsent(stream, k -> new ArrayList<>());
            if (s.size() != expectedSize) throw new ConcurrentModificationException("expected " + expectedSize + ", is " + s.size());
            s.addAll(List.of(events));
        }
        List<Event> read(String stream, int from) { return streams.get(stream).stream().skip(from).map(Store::upcast).toList(); }
        private static Event upcast(Event e) { return e instanceof DepositedV1(int euros) ? new Deposited(euros * 100L, "unknown") : e; }
    }

    record Account(int size, String owner, long cents) {
        static final Account NEW = new Account(0, null, 0);
        Account apply(Event e) {                                                   // no rules here: it has already happened
            return switch (e) {
                case Opened(String o) -> new Account(size + 1, o, 0);
                case Deposited(long c, String source) -> new Account(size + 1, owner, cents + c);
                case Withdrew(long c) -> new Account(size + 1, owner, cents - c);
                case DepositedV1 old -> throw new IllegalStateException("not upcast");
            };
        }
        static Account from(Account start, List<Event> events) { Account a = start; for (Event e : events) a = a.apply(e); return a; }
        Event withdraw(long c) {                                                   // rules are checked when deciding
            if (c > cents) throw new IllegalStateException("only " + cents + " cents");
            return new Withdrew(c);
        }
    }

    public static void main(String[] args) {
        Store store = new Store();
        store.append("account-4", 0, new Opened("Ana"), new DepositedV1(100));
        Account a = Account.from(Account.NEW, store.read("account-4", 0));
        store.append("account-4", a.size(), a.withdraw(3000), new Deposited(500, "cash"));
        Account now = Account.from(Account.NEW, store.read("account-4", 0));
        System.out.println(now);

        try { store.append("account-4", a.size(), a.withdraw(10_000)); }           // decided on the old state
        catch (ConcurrentModificationException e) { System.out.println("conflict: " + e.getMessage()); }
        try { now.withdraw(10_000); } catch (IllegalStateException e) { System.out.println("refused: " + e.getMessage()); }

        Account snapshot = now;                                                    // stored now and then
        store.append("account-4", now.size(), now.withdraw(500));
        var rest = store.read("account-4", snapshot.size());
        System.out.println("snapshot + " + rest.size() + " event: " + Account.from(snapshot, rest).cents());

        System.out.println("after 2 events: " + Account.from(Account.NEW, store.read("account-4", 0).subList(0, 2)).cents());

        Map<String, Long> bySource = new TreeMap<>();                              // a question that nobody had asked before
        for (Event e : store.read("account-4", 0)) if (e instanceof Deposited(long c, String s)) bySource.merge(s, c, Long::sum);
        System.out.println("new read model: " + bySource);
    }
}`, out: `Account[size=4, owner=Ana, cents=7500]
conflict: expected 2, is 4
refused: only 7500 cents
snapshot + 1 event: 7000
after 2 events: 10000
new read model: {cash=500, unknown=10000}` },
  ],
  quiz: [
    ['What is a compensation?', ['A rollback of the database', 'A new business action that balances an earlier step', 'A retry', 'A lock'], 1, 'The step was committed and was visible; it can only be balanced.'],
    ['Why is the event written to the outbox table instead of directly to the broker?', ['The database is faster', 'So that state and event are committed in the same transaction', 'Brokers cannot store JSON', 'To save memory'], 1, 'One write instead of two: either both are there or neither.'],
    ['The relay dies after sending and before marking. What happens?', ['The event is lost', 'The event is sent again', 'The order is rolled back', 'The table is locked'], 1, 'At least once; the receiver recognises the id in its inbox.'],
  ],
  cheat: ['Saga: compensable steps → pivot → retriable steps.', 'Orchestration for branches and deadlines, state in a table; choreography for 2–3 reactions.', 'No isolation: `PENDING`, time limits, honest user interface.', 'Compensation: idempotent, tombstone for early arrival, repeat until it works.', 'Never `save(); send();`: outbox in the same transaction, relay marks after the confirmation.', 'Receiver: inbox with unique message id, same transaction as the work.', 'CQRS level 1 (projections) nearly always, own read store only when needed.', 'Event sourcing: `unique (stream, seq)`, fold, snapshots, upcasting.', 'Reconciliation finds what the patterns missed.'],
}),

'service-contracts': lesson({
  min: 26,
  learn: ['Say what belongs to the contract of a service, beyond the URL', 'Tell backward from forward compatibility, for requests and for responses', 'Change an API without a common release: expand, migrate, contract', 'Write a tolerant reader with Jackson 3 and know its limits', 'Explain consumer-driven contracts and when they beat end-to-end tests', 'Know what a service mesh does, and what stays in your Java code'],
  met: ['Question', 'Tool', 'Trap'],
  boxes: [['con', 'Consumer', 'user', 'order service 1.8'], ['ctr', 'Contract', 'doc', 'schema + examples'], ['pro', 'Provider', 'server', 'stock service 2.3'], ['ci', 'Pipeline', 'gear', 'checks before release'], ['reg', 'Registry', 'db', 'schemas, pacts'], ['mesh', 'Sidecar / mesh', 'shield', 'mTLS, retries, metrics']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MESSAGE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Can we deploy on Tuesday without asking anybody?',
      p: ['The stock service renames the field `qty` to `quantity`. In the monolith the IDE would do that in a second, and the compiler would find every user. Here the change is compiled, tested, released, and twenty minutes later the order service reports `quantity 0` for every article, since its JSON mapper silently leaves a missing number at its default, or refuses the whole answer.',
          'Services can only be released independently if the agreement between them is respected without a meeting. This agreement is the **contract**. The lesson shows what belongs to it, which changes are safe, how to carry out unsafe ones in several steps, and how the pipeline notices a breach **before** the release. The last step looks at the network layer, where a service mesh takes over some of the work.'],
      c: ['key', 'Independent releases need compatible changes, and a machine that checks it.'], on: ['con'], bad: ['pro'], f: [['pro', 'con', 'bad', 'quantity']], o: { mem: { l: 'RENAMED', c: ['old {"qty": 5}', 'new {"quantity": 5}', 'consumer: 0 or error'], hl: [2] } },
      note: 'qty → quantity', m: ['who breaks?', 'contract + check', '“only a rename”'] },
    { tag: 'CONCEPT', n: 'What is agreed', h: 'A contract is more than fields',
      p: ['The visible part is the **structure**: paths, fields, types, status codes. It can be written down as OpenAPI, Protobuf, Avro or JSON Schema. The invisible part is the **meaning**: is the amount in cents or euros, with or without tax? Is an empty list the same as 404? Are the events ordered? May I repeat the call? And there are the **promises about operation**: response time, limits, how long an old version lives.',
          'Hyrum’s law sums it up: with enough users, somebody depends on **every** observable behaviour, whatever the documentation says. The order of a list that you never promised, the text of an error message, the millisecond speed. So write down what is guaranteed, and make deliberately visible what is not, for example by returning opaque cursors in place of page numbers.'],
      table: [['Layer', 'Example', 'Checked by'], ['structure', '`quantity` is an integer', 'schema'], ['meaning', 'amount in cents, tax included', 'examples, contract tests'], ['operation', 'p99 < 200 ms, 100 requests/s', 'monitoring']],
      c: ['tip', 'Hyrum’s law: every observable behaviour will be somebody’s contract.'], on: ['ctr'], note: 'structure + meaning + operation', m: ['what is promised?', '3 layers', 'only the URL'], hub: [['rest', 'api-first']] },
    { tag: 'THEORY', n: 'Two directions', h: 'Backward and forward: who is newer?',
      p: ['**Backward compatible**: the new reader understands old data. **Forward compatible**: the old reader understands new data. During a rolling update both occur at the same time, because old and new instances run side by side for minutes; with events in Kafka, a reader may even meet data that are months old. So for events you normally want both.',
          'With HTTP it helps to look at requests and responses separately. In a **request** the provider is the reader: it may accept more than before, but not demand more. In a **response** the consumer is the reader: the provider may send more than before, but not leave anything out. This is Postel’s old rule in modern words: be generous in what you accept, and strict in what you send.'],
      table: [['Change', 'In the request', 'In the response'], ['new optional field', 'safe', 'safe (tolerant reader)'], ['new required field', '**breaks**', 'safe'], ['remove a field', 'safe if ignored', '**breaks**'], ['wider range of values', 'safe', '**breaks**'], ['narrower range of values', '**breaks**', 'safe']],
      c: ['key', 'Request: demand no more. Response: deliver no less.'], on: ['con', 'pro'], note: 'request ⊇ before   ·   response ⊆ before (values), ⊇ before (fields)', m: ['who reads?', 'request | response', 'one rule for both'], hub: [['rest', 'backward-compat'], ['kafka', 'compatibility']] },
    { tag: 'PROBLEM', n: 'New enum value', h: 'The enum value that broke the old readers',
      p: ['A classic: the status gets a further value, `SHIPPED`. For the provider this is an extension. But the consumer has an enum with `PLACED` and `PAID`, and Jackson throws `InvalidFormatException: not one of the values accepted for Enum class`. Not just this field is lost, but the whole message; if it comes from a queue, it is delivered again and again, and all behind it wait.',
          'So a new value in a response is a breaking change unless the reader is prepared. In Java that means an `UNKNOWN` constant with `@JsonEnumDefaultValue` and the feature `READ_UNKNOWN_ENUM_VALUES_USING_DEFAULT_VALUE`, and code that does something sensible with `UNKNOWN`: display it neutrally, do **not** decide on it. If you are the provider, write into the documentation from the first day that further values may be added.'],
      c: ['warn', 'New enum value in a response = breaking, unless all readers know UNKNOWN.'], bad: ['con'], on: ['pro'], f: [['pro', 'con', 'bad', 'SHIPPED']], o: { mem: { l: 'READER 1.8', c: ['PLACED', 'PAID', 'SHIPPED → exception'], hl: [2] } }, note: 'enum Status { PLACED, PAID, @JsonEnumDefaultValue UNKNOWN }', m: ['only an extension?', 'UNKNOWN', 'poison message'] },
    { tag: 'SOLUTION', n: 'Tolerant reader', h: 'Tolerant reader: take what you need, ignore the rest',
      p: ['The consumer defines its **own** record with only the fields it uses, and ignores the others. In Jackson 3 (Spring Boot 4) unknown fields are ignored by default; in Jackson 2 the plain `ObjectMapper` failed on them, while Boot had switched that off. If the provider adds a field, nothing happens. If the consumer had generated classes for the complete schema with strict checking, each extension would hurt.',
          'Tolerance has limits. A missing field that you **need** must be an error at the border, not a `null` that causes a `NullPointerException` three services further on. Jackson 3 refuses a missing `int`, but a missing `String` or `Integer` becomes `null` without a word. So check required fields in the compact constructor of the record or with Bean Validation. The first code tab shows what goes through and what fails.'],
      v: 'Jackson 3 / Spring Boot 4', c: ['tip', 'Own small record, ignore the unknown, check what is required.'], on: ['con'], o: { mem: { l: 'JSON → RECORD', c: ['id ✓', 'status ✓', 'carrier (ignored)', 'sku missing → error'], hl: [2, 3] } }, note: 'record StockView(String sku, int quantity) { StockView { requireNonNull(sku); } }', m: ['what do I read?', 'own record', 'null travels on'] },
    { tag: 'SOLUTION', n: 'Expand and contract', h: 'Expand, migrate, contract: every breaking change in three safe steps',
      p: ['The renaming works without a common release if it takes three. **Expand**: the provider sends both fields, `qty` and `quantity`, and accepts both in requests. **Migrate**: each consumer switches when it suits it. **Contract**: when nobody uses `qty` any more, it is removed. Each single release is compatible with the state before it, and any of them can be rolled back.',
          'The same pattern holds for database columns during a rolling update, and for events. The hard part is the end: how do you know that nobody reads `qty`? From the contracts in the pipeline, or from measuring who calls what (a header with the name of the client, logs per version). Without this knowledge the old field stays for ever. Therefore set a date at the beginning and announce it, for HTTP with the headers `Deprecation` and `Sunset`.'],
      c: ['key', 'Add, wait, remove. Never rename in one step.'], on: ['pro', 'con'], o: { mem: { l: 'RELEASES', c: ['2.3: qty + quantity', 'consumers switch', '2.7: quantity'], hl: [0, 2] } }, note: '{"qty": 5, "quantity": 5}   // for a while', m: ['rename?', '3 steps', 'forgetting step 3'], hub: [['rest', 'deprecation']] },
    { tag: 'TRADE-OFF', n: 'Versions', h: 'Version 2: necessary now and then, always expensive',
      p: ['If the meaning changes (one address becomes several, net becomes gross), expanding does not help, and a second version is needed: `/v2/stock`, a header, or for events a new topic. In Spring Framework 7 the mapping has the attribute `version`, with a strategy for path, header or media type. Two versions mean two sets of tests, documentation and bug fixes, for as long as the slowest user takes.',
          'It is cheaper if the old version is just a thin **translation** onto the new model, not a second copy of the logic. And do not number each compatible change: a version is only for breaks. Rather than /v1 to /v9, a healthy API has been on v1 for years with many additions. With events, the schema registry checks compatibility on registering, so that a breaking schema does not even get in.'],
      v: 'Spring 7: version attribute', c: ['warn', 'Each living version costs like an API of its own.'], on: ['pro', 'reg'], note: '@GetMapping(path = "/stock/{sku}", version = "2")', m: ['new version?', 'only for breaks', 'v9'], hub: [['rest', 'versioning'], ['kafka', 'schema-registry']] },
    { tag: 'PROBLEM', n: 'End-to-end tests', h: 'Why the big common test environment does not solve it',
      p: ['The obvious idea: install all services in a common environment and test the whole. With three services this works. With thirty the environment is broken most of the time, since each team tests half-finished states there. A test through eight services fails in one of ten runs for reasons that have nothing to do with the change, and in the end nobody believes it.',
          'And it says too late, and to the wrong people, what is wrong: the provider learns after the deployment into the test environment that a consumer needs the field. Besides, it tests **one** combination of versions, not the one that will be in production tomorrow. What is needed is a test that each side can run alone, in seconds, and which nevertheless says something about the interplay. A few end-to-end tests for the most important paths remain useful.'],
      c: ['warn', 'An end-to-end test proves that yesterday’s versions fitted together.'], bad: ['ci'], on: ['con', 'pro'], note: '0.99²⁰ = 0.82  → every fifth run red without a cause', m: ['all together?', 'separately, by contract', '30 services in one test'], hub: [['rest', 'contract-testing']] },
    { tag: 'SOLUTION', n: 'Consumer-driven', h: 'Consumer-driven contracts: the user writes down what it needs',
      p: ['The consumer states its expectations as examples: “to `GET /stock/lamp` I need 200 with `sku` (text) and `quantity` (number)”. Two things come from this one file. At the consumer it becomes a **stub** against which its client is tested. At the provider it becomes a **test** which is run against the real service, with a prepared state (“lamp is in stock”). Both run separately, and yet both check the same agreement.',
          'The provider now knows exactly **who** uses **which** field, and may change everything else freely. That is the real gain. Only what is needed should be in it, with types and patterns instead of exact values, otherwise the contract breaks at each new product name. It is not a functional test of the provider either: whether the stock is calculated correctly is tested by the provider itself. The third code tab builds the mechanism in small.'],
      c: ['key', 'One contract, two tests: a stub for the consumer, a request for the provider.'], on: ['con', 'ctr', 'pro'], f: [['con', 'ctr', 'good', 'expects'], ['ctr', 'pro', 'good', 'verified']], o: { mem: { l: 'CONTRACT order → stock', c: ['GET /stock/lamp', '200', 'sku: string', 'quantity: integer'], hl: [2, 3] } }, note: 'expectation → stub (consumer)  +  test (provider)', m: ['who needs what?', 'example per consumer', 'exact values'] },
    { tag: 'VERSION', n: 'Tools', h: 'Pact, Spring Cloud Contract, OpenAPI, schema registry',
      p: ['**Pact** is the consumer-driven tool: the consumer’s test creates a JSON file (the pact), a **broker** stores it with the versions, the provider verifies it. The command `can-i-deploy` asks the broker whether this version fits with everything that is in production right now. **Spring Cloud Contract** puts the contract into the provider’s repository (Groovy, YAML, Java or Kotlin), generates its tests and publishes a stub JAR for the consumers; more in the next module.',
          'For many cases something simpler is enough: an OpenAPI file in the repository, plus a comparison with the last released one in the pipeline (openapi-diff, oasdiff), which reports breaking changes. Protobuf has `buf breaking`, Avro the compatibility check of the schema registry. They only see the structure, and do not know who uses what, so they are stricter than necessary, but nobody has to write contracts.'],
      table: [['Tool', 'Who writes?', 'Finds'], ['schema comparison', 'nobody (generated)', 'structural breaks'], ['schema registry', 'the producer', 'structural breaks in events'], ['Pact', 'each consumer', 'breaks that really affect someone'], ['Spring Cloud Contract', 'mostly at the provider', 'the same, plus stubs']],
      c: ['tip', 'Start with a schema comparison in the pipeline; contracts for the important pairs.'], on: ['ci', 'reg'], note: 'pact-broker can-i-deploy --pacticipant stock --version 2.3 --to-environment production', m: ['which tool?', 'compare | contract', 'a tool without a pipeline'] },
    { tag: 'CONCEPT', n: 'Service mesh', h: 'Service mesh: network concerns move out of the code',
      p: ['Thirty services in three languages all need encryption, timeouts, retries, metrics and traffic splitting. A **service mesh** puts a proxy next to each pod (sidecar, usually Envoy), through which all traffic runs, and a control plane configures them. Istio also has a variant without sidecars (ambient mode), with one proxy per node. The application calls `http://stock` and knows nothing of it.',
          'What the mesh does well: mutual TLS between all services, identity of the caller, sending 5 % of traffic to a new version, uniform metrics. What it **cannot** do: know whether a `POST` may be repeated, offer a sensible fallback, or understand the content of a message. So timeouts belong at one place only; with three retries in the code and three in the mesh, one call becomes nine. For five services a mesh is too much; Spring and the platform do the job.'],
      table: [['Concern', 'Mesh', 'Java code'], ['mTLS, caller identity', 'yes', 'only without a mesh'], ['canary, traffic split', 'yes', 'no'], ['retry of a GET', 'possible', 'possible, but only one of the two'], ['fallback, idempotency', 'no', 'yes'], ['compatibility', 'no', 'contracts']],
      c: ['warn', 'Retries in the mesh and in the code multiply: 3 × 3 = 9.'], on: ['mesh'], f: [['con', 'mesh', 'good', ''], ['mesh', 'pro', 'good', 'mTLS']], note: 'app → Envoy ⇄ mTLS ⇄ Envoy → app', m: ['network or logic?', 'mesh | code', '9 attempts'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a field that “nobody” needed',
      p: ['The customer service removes `faxNumber`. A search in all repositories finds no use. Two days later invoices to a hospital chain fail: a partner’s program, not in the company’s repositories, prints the fax number and crashes without it. The rollback takes five minutes; explaining it to the partner takes three weeks.',
          'What would have helped? Measuring in place of searching: for four weeks a log of who requests this resource. Announcing with `Deprecation` and `Sunset`. A trial switch-off (“brownout”): the field is missing for ten minutes at an agreed time; whoever needs it gets in touch, and then it comes back. And for external partners a version with a long life. Inside the company, contracts would have shown it in the pipeline.'],
      c: ['key', '“Nobody uses it” is a measurement, not an opinion.'], bad: ['con'], on: ['pro'], note: 'Deprecation: @1767225600   Sunset: Wed, 30 Jun 2027 00:00:00 GMT', m: ['who uses it?', 'measure, announce, test', 'searching your own repo'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['A compatible change needs no meeting. So most of the work is to find the compatible form of a change: add in place of rename, a new optional field in place of a new meaning, three small releases in place of one brave one. The pipeline checks it, by a schema comparison at least, by contracts for the important pairs.',
          'With this the module is complete: you know why services are separated, where, how they cooperate without a common transaction, and how they stay compatible. The next module shows the tools that Spring Cloud offers for the traffic between them.'],
      table: [['Situation', 'Rule'], ['new field', 'optional in requests, free in responses'], ['rename', 'expand → migrate → contract'], ['new enum value', 'readers need `UNKNOWN`'], ['new meaning', 'new field or new version'], ['who uses it?', 'contracts, measurement'], ['retries', 'at one level only']],
      c: ['key', 'Add, wait, remove, and let the pipeline say when.'], on: ['con', 'ctr', 'pro', 'ci'], note: 'compatible change = release without a meeting', m: ['what remains?', '6 rules', 'common release'] },
  ],
  code: { title: 'JAVA', name: 'TolerantReader.java', lib: 'Spring Boot 4.2 (Jackson 3)', note: 'What Jackson 3 accepts and refuses when the provider changes its JSON: an additional field, a new enum value, a renamed number, a missing text. The same reader without and with precautions.', src: `import com.fasterxml.jackson.annotation.*;
import java.util.*;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.cfg.EnumFeature;
import tools.jackson.databind.json.JsonMapper;

public class TolerantReader {
    enum Naive { IN_STOCK, SOLD_OUT }
    record NaiveStock(String sku, Naive state, int quantity) {}

    enum State { IN_STOCK, SOLD_OUT, @JsonEnumDefaultValue UNKNOWN }
    record Stock(String sku, State state, @JsonAlias("qty") int quantity) {           // both names during a migration
        Stock { if (sku == null) throw new IllegalArgumentException("sku is missing"); }
    }

    static void read(String what, ObjectMapper m, Class<?> type, String json) {
        try { System.out.println("  " + what + ": " + m.readValue(json, type)); }
        catch (RuntimeException e) {
            Throwable root = e; while (root.getCause() != null) root = root.getCause();
            System.out.println("  " + what + ": " + root.getClass().getSimpleName() + ", " + root.getMessage().lines().findFirst().orElse("").replaceAll(" \\\\(set .*|: not one.*", ""));
        }
    }

    public static void main(String[] args) {
        ObjectMapper plain = JsonMapper.builder().build();
        ObjectMapper tolerant = JsonMapper.builder().enable(EnumFeature.READ_UNKNOWN_ENUM_VALUES_USING_DEFAULT_VALUE).build();
        Map<String, String> changes = new LinkedHashMap<>();
        changes.put("as before    ", "{\\"sku\\":\\"lamp\\",\\"state\\":\\"IN_STOCK\\",\\"quantity\\":5}");
        changes.put("new field    ", "{\\"sku\\":\\"lamp\\",\\"state\\":\\"IN_STOCK\\",\\"quantity\\":5,\\"shelf\\":\\"B7\\"}");
        changes.put("new value    ", "{\\"sku\\":\\"lamp\\",\\"state\\":\\"RESERVED\\",\\"quantity\\":5}");
        changes.put("old name qty ", "{\\"sku\\":\\"lamp\\",\\"state\\":\\"IN_STOCK\\",\\"qty\\":5}");
        changes.put("sku is gone  ", "{\\"state\\":\\"IN_STOCK\\",\\"quantity\\":5}");
        System.out.println("naive reader");
        changes.forEach((what, json) -> read(what, plain, NaiveStock.class, json));
        System.out.println("tolerant reader");
        changes.forEach((what, json) -> read(what, tolerant, Stock.class, json));
    }
}`, out: `naive reader
  as before    : NaiveStock[sku=lamp, state=IN_STOCK, quantity=5]
  new field    : NaiveStock[sku=lamp, state=IN_STOCK, quantity=5]
  new value    : InvalidFormatException, Cannot deserialize value of type \`TolerantReader$Naive\` from String "RESERVED"
  old name qty : MismatchedInputException, Cannot map \`null\` into type \`int\`
  sku is gone  : NaiveStock[sku=null, state=IN_STOCK, quantity=5]
tolerant reader
  as before    : Stock[sku=lamp, state=IN_STOCK, quantity=5]
  new field    : Stock[sku=lamp, state=IN_STOCK, quantity=5]
  new value    : Stock[sku=lamp, state=UNKNOWN, quantity=5]
  old name qty : Stock[sku=lamp, state=IN_STOCK, quantity=5]
  sku is gone  : IllegalArgumentException, sku is missing` },
  codes: [
    { title: 'JAVA', name: 'SchemaDiff.java', noviz: true, note: 'A small version of what openapi-diff or a schema registry does: compare two versions of a message, separately for requests and responses, and report what breaks. Then the renaming in one step and in three.', src: `import java.util.*;

public class SchemaDiff {
    /** values is empty for free text and numbers. */
    record Field(String type, boolean required, Set<String> values) {
        static Field req(String type) { return new Field(type, true, Set.of()); }
        static Field opt(String type) { return new Field(type, false, Set.of()); }
    }
    enum Direction { REQUEST, RESPONSE }

    static List<String> breaks(Direction d, Map<String, Field> before, Map<String, Field> after) {
        List<String> out = new ArrayList<>();
        var names = new TreeSet<>(before.keySet()); names.addAll(after.keySet());
        for (String n : names) {
            Field a = before.get(n), b = after.get(n);
            if (a == null) { if (d == Direction.REQUEST && b.required()) out.add(n + ": new required field"); continue; }
            if (b == null) { if (d == Direction.RESPONSE) out.add(n + ": removed"); continue; }
            if (!a.type().equals(b.type())) out.add(n + ": " + a.type() + " -> " + b.type());
            if (d == Direction.REQUEST && !a.required() && b.required()) out.add(n + ": now required");
            if (d == Direction.RESPONSE && a.required() && !b.required()) out.add(n + ": may now be missing");
            var gone = new TreeSet<>(a.values()); gone.removeAll(b.values());
            var added = new TreeSet<>(b.values()); added.removeAll(a.values());
            if (d == Direction.REQUEST && !gone.isEmpty()) out.add(n + ": no longer accepted " + gone);
            if (d == Direction.RESPONSE && !added.isEmpty()) out.add(n + ": unknown to old readers " + added);
        }
        return out;
    }

    static void show(String what, Map<String, Field> a, Map<String, Field> b) {
        for (Direction d : Direction.values()) {
            var r = breaks(d, a, b);
            System.out.println(what + " | " + d.name().toLowerCase() + ": " + (r.isEmpty() ? "compatible" : r));
        }
    }

    public static void main(String[] args) {
        var v1 = Map.of("sku", Field.req("string"), "qty", Field.req("int"));
        show("add optional note ", v1, Map.of("sku", Field.req("string"), "qty", Field.req("int"), "note", Field.opt("string")));
        show("add required shelf", v1, Map.of("sku", Field.req("string"), "qty", Field.req("int"), "shelf", Field.req("string")));
        show("rename in one step", v1, Map.of("sku", Field.req("string"), "quantity", Field.req("int")));
        show("new status value  ", Map.of("state", new Field("string", true, Set.of("PLACED", "PAID"))),
                                   Map.of("state", new Field("string", true, Set.of("PLACED", "PAID", "SHIPPED"))));

        System.out.println("rename of a response field in three steps:");
        var expand = Map.of("sku", Field.req("string"), "qty", Field.req("int"), "quantity", Field.req("int"));
        var contract = Map.of("sku", Field.req("string"), "quantity", Field.req("int"));
        System.out.println("  expand:   " + breaks(Direction.RESPONSE, v1, expand));
        System.out.println("  contract: " + breaks(Direction.RESPONSE, expand, contract) + "  <- only when nobody reads qty");
    }
}`, out: `add optional note  | request: compatible
add optional note  | response: compatible
add required shelf | request: [shelf: new required field]
add required shelf | response: compatible
rename in one step | request: [quantity: new required field]
rename in one step | response: [qty: removed]
new status value   | request: compatible
new status value   | response: [state: unknown to old readers [SHIPPED]]
rename of a response field in three steps:
  expand:   []
  contract: [qty: removed]  <- only when nobody reads qty` },
    { title: 'JAVA', name: 'ConsumerDriven.java', local: 'opens local HTTP servers', note: 'Consumer-driven contracts in small, only with the JDK: one contract starts a stub for the client’s test and is then checked against three versions of the real provider.', src: `import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.*;

public class ConsumerDriven {
    /** What ONE consumer needs: patterns, not exact values, and only its own fields. */
    record Contract(String consumer, String path, int status, Map<String, String> fields, String example) {}

    static HttpServer server(String path, int status, String body) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        s.createContext(path, x -> { byte[] b = body.getBytes(StandardCharsets.UTF_8); x.sendResponseHeaders(status, b.length); x.getResponseBody().write(b); x.close(); });
        s.start();
        return s;
    }
    static HttpResponse<String> get(HttpServer s, String path) throws Exception {
        URI uri = URI.create("http://127.0.0.1:" + s.getAddress().getPort() + path);
        try (HttpClient c = HttpClient.newHttpClient()) { return c.send(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.ofString()); }
    }

    /** The consumer’s real client code. */
    static int quantity(HttpServer s) throws Exception {
        Matcher m = Pattern.compile("\\"quantity\\":(\\\\d+)").matcher(get(s, "/stock/lamp").body());
        if (!m.find()) throw new IllegalStateException("no quantity");
        return Integer.parseInt(m.group(1));
    }

    /** Runs in the pipeline of the provider, for the contracts of all consumers. */
    static List<String> verify(HttpServer provider, List<Contract> contracts) throws Exception {
        List<String> problems = new ArrayList<>();
        for (Contract c : contracts) {
            var r = get(provider, c.path());
            if (r.statusCode() != c.status()) problems.add(c.consumer() + ": status " + r.statusCode());
            for (var f : new TreeMap<>(c.fields()).entrySet())
                if (!Pattern.compile("\\"" + f.getKey() + "\\":" + f.getValue() + "[,}]").matcher(r.body()).find()) problems.add(c.consumer() + ": needs " + f.getKey());
        }
        return problems;
    }

    public static void main(String[] args) throws Exception {
        var order = new Contract("order", "/stock/lamp", 200, Map.of("quantity", "\\\\d+"), "{\\"sku\\":\\"lamp\\",\\"quantity\\":3}");
        var website = new Contract("website", "/stock/lamp", 200, Map.of("sku", "\\"[a-z-]+\\"", "shelf", "\\"\\\\w+\\""), "{\\"sku\\":\\"lamp\\",\\"shelf\\":\\"B7\\"}");

        HttpServer stub = server(order.path(), order.status(), order.example());
        System.out.println("consumer test against the stub: " + quantity(stub));
        stub.stop(0);

        Map<String, String> versions = new LinkedHashMap<>();
        versions.put("2.3 as it is      ", "{\\"sku\\":\\"lamp\\",\\"quantity\\":5,\\"shelf\\":\\"B7\\",\\"fax\\":\\"-\\"}");
        versions.put("2.4 without fax   ", "{\\"sku\\":\\"lamp\\",\\"quantity\\":5,\\"shelf\\":\\"B7\\",\\"color\\":\\"red\\"}");
        versions.put("2.5 without shelf ", "{\\"sku\\":\\"lamp\\",\\"quantity\\":\\"5\\"}");
        for (var v : versions.entrySet()) {
            HttpServer provider = server("/stock/lamp", 200, v.getValue());
            var problems = verify(provider, List.of(order, website));
            System.out.println("provider " + v.getKey() + (problems.isEmpty() ? "may be released" : "STOP " + problems));
            provider.stop(0);
        }
    }
}`, out: `consumer test against the stub: 3
provider 2.3 as it is      may be released
provider 2.4 without fax   may be released
provider 2.5 without shelf STOP [order: needs quantity, website: needs shelf]` },
  ],
  quiz: [
    ['Which change to a **request** breaks existing clients?', ['A new optional field', 'A new required field', 'A wider range of values', 'Ignoring a field'], 1, 'Old clients do not send it.'],
    ['How do you rename a field in a response without a common release?', ['In a night with all teams', 'Send both, let the consumers switch, then remove the old one', 'With a longer timeout', 'It is impossible'], 1, 'Expand, migrate, contract.'],
    ['What comes out of a consumer-driven contract?', ['A stub for the consumer and a test for the provider', 'A user interface', 'A load test', 'A database schema'], 0, 'Both sides check the same agreement separately.'],
  ],
  cheat: ['Contract = structure + meaning + operation; Hyrum’s law.', 'Request: demand no more. Response: deliver no less.', 'New enum value in a response breaks: `@JsonEnumDefaultValue UNKNOWN`.', 'Tolerant reader: own record, ignore the unknown, check what is required.', 'Rename = expand → migrate → contract; with an end date.', 'Version only for breaks; old version = thin translation.', 'Contracts per consumer; `can-i-deploy` before the release.', 'Mesh: mTLS, canary, metrics. Code: idempotency, fallback. Retries at one level.'],
}),

};
